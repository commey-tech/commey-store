import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { SITE } from "./config";
import { all, get, run, transaction } from "./db";
import { newId } from "./auth";
import { onlineProvider } from "./payments";
import { getProductsByIds } from "./products";
import { deliveryFee, getSettings } from "./settings";
import type { CartLine, Order, OrderItem, OrderStatus, PaymentMethod, PaymentStatus, Zone } from "./types";

/** An error whose message is safe and useful to show the customer. */
export class OrderError extends Error {}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const code = (n: number) => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export type NewOrder = {
  userId: string | null;
  name: string; email: string; phone: string; address: string; city: string; zoneId: string; note: string;
  paymentMethod: PaymentMethod;
  /** The total the customer saw. If prices moved since, we stop rather than charge a surprise. */
  expectedTotal: number;
  lines: CartLine[];
};

/** Prices, stock and fees are always recalculated here; nothing from the browser is trusted. */
export function createOrder(input: NewOrder): Order {
  return transaction(() => {
    if (!input.lines.length) throw new OrderError("Your bag is empty.");
    const products = new Map(getProductsByIds([...new Set(input.lines.map((l) => l.productId))]).map((p) => [p.id, p]));

    const items = input.lines.map((line) => {
      const product = products.get(line.productId);
      if (!product) throw new OrderError("Something in your bag is no longer available. Please review your bag.");
      if (!product.sizes.some((s) => s.size === line.size) || !product.colours.some((c) => c.name === line.colour)) {
        throw new OrderError(`${product.name} is no longer available in that size or colour.`);
      }
      const taken = run(
        "UPDATE product_sizes SET stock = stock - ? WHERE product_id = ? AND size = ? AND stock >= ?",
        line.quantity, product.id, line.size, line.quantity);
      if (!taken.changes) throw new OrderError(`We do not have enough of ${product.name} in size ${line.size}. Please reduce the quantity or remove it.`);
      return { product, line };
    });

    const zone = get<Zone>("SELECT * FROM delivery_zones WHERE id = ? AND active = 1", input.zoneId);
    if (!zone) throw new OrderError("Choose a delivery region.");
    const subtotal = items.reduce((n, { product, line }) => n + product.price * line.quantity, 0);
    const fee = deliveryFee(subtotal, zone, getSettings().freeDeliveryOver);
    const total = subtotal + fee;
    if (total !== input.expectedTotal) throw new OrderError("A price or delivery fee changed while you were checking out. Please check the new total and try again.");

    const id = newId();
    const now = new Date().toISOString();
    run(`INSERT INTO orders (id, number, access_token, user_id, name, email, phone, address, city, region, country, note,
          currency, subtotal, delivery_fee, total, payment_method, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, `CS-${code(7)}`, randomBytes(24).toString("base64url"), input.userId, input.name, input.email, input.phone,
      input.address, input.city, zone.name, zone.country, input.note, SITE.currency, subtotal, fee, total, input.paymentMethod, now, now);
    for (const { product, line } of items) {
      run("INSERT INTO order_items (order_id, product_id, name, image, size, colour, price, quantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        id, product.id, product.name, product.images[0] ?? "", line.size, line.colour, product.price, line.quantity);
    }
    return getOrder(id)!;
  });
}

function withItems(row: Omit<Order, "items"> | undefined): Order | null {
  if (!row) return null;
  return { ...row, items: all<OrderItem>("SELECT * FROM order_items WHERE order_id = ? ORDER BY id", row.id) };
}
export const getOrder = (id: string) => withItems(get("SELECT * FROM orders WHERE id = ?", id));
export const getOrderByNumber = (number: string) => withItems(get("SELECT * FROM orders WHERE number = ?", number));
export const getOrdersForUser = (userId: string) =>
  all<Omit<Order, "items">>("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC", userId).map((o) => withItems(o)!);

export function listOrders(status?: string, q = ""): (Omit<Order, "items"> & { units: number })[] {
  const like = `%${q.toLowerCase()}%`;
  return all(`SELECT o.*, (SELECT SUM(quantity) FROM order_items WHERE order_id = o.id) AS units FROM orders o
    WHERE (? = '' OR o.status = ?) AND lower(o.number || ' ' || o.name || ' ' || o.email || ' ' || o.phone) LIKE ?
    ORDER BY o.created_at DESC LIMIT 300`, status ?? "", status ?? "", like);
}

/** Cancelling puts stock back on sale; reopening a cancelled order takes it again. */
export function setOrderStatus(id: string, status: OrderStatus) {
  transaction(() => {
    const order = getOrder(id);
    if (!order || order.status === status) return;
    const cancelling = status === "cancelled";
    if (cancelling || order.status === "cancelled") {
      for (const item of order.items) {
        if (!item.product_id) continue;
        const res = cancelling
          ? run("UPDATE product_sizes SET stock = stock + ? WHERE product_id = ? AND size = ?", item.quantity, item.product_id, item.size)
          : run("UPDATE product_sizes SET stock = stock - ? WHERE product_id = ? AND size = ? AND stock >= ?", item.quantity, item.product_id, item.size, item.quantity);
        if (!cancelling && !res.changes) throw new OrderError(`Cannot reopen: ${item.name} (${item.size}) is out of stock.`);
      }
    }
    run("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?", status, new Date().toISOString(), id);
  });
}

export function setPaymentStatus(id: string, status: PaymentStatus) {
  run("UPDATE orders SET payment_status = ?, updated_at = ? WHERE id = ?", status, new Date().toISOString(), id);
}

/* ---------- Online payment ---------- */

export async function startOnlinePayment(order: Order): Promise<string> {
  // A fresh reference per attempt: providers reject reused ones.
  const reference = `${order.number}-${code(6)}`;
  const returnUrl = `${SITE.url}/checkout/return?order=${order.number}&token=${order.access_token}`;
  const url = await onlineProvider.start({
    reference, email: order.email, amount: order.total, currency: order.currency, returnUrl, orderNumber: order.number,
  });
  run("UPDATE orders SET payment_reference = ? WHERE id = ? AND payment_status = 'unpaid'", reference, order.id);
  return url;
}

/**
 * The only path that marks an online order paid. It asks the provider directly, then checks that the
 * reference belongs to a known order and that the amount and currency match exactly.
 */
export async function confirmOnlinePayment(reference: string): Promise<boolean> {
  const order = findByReference(reference);
  if (!order || !onlineProvider.isConfigured()) return false;
  if (order.payment_status === "paid") return true;
  const result = await onlineProvider.verify(reference);
  if (!result.paid || result.amount !== order.total || result.currency !== order.currency) return false;
  run("UPDATE orders SET payment_status = 'paid', payment_reference = ?, updated_at = ? WHERE id = ? AND payment_status = 'unpaid'",
    reference, new Date().toISOString(), order.id);
  return true;
}

/** References look like CS-ABC1234-XYZ789, so an earlier attempt that completes late still finds its order. */
function findByReference(reference: string): Order | null {
  const number = /^(CS-[A-Z0-9]{7})-[A-Z0-9]{6}$/.exec(reference)?.[1];
  const order = number ? getOrderByNumber(number) : null;
  return order?.payment_method === "paystack" ? order : null;
}

/* ---------- Dashboard ---------- */

export function getStats() {
  const since = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
  const live = "status <> 'cancelled'";
  const one = (sql: string, ...p: string[]) => get<{ n: number | null }>(sql, ...p)?.n ?? 0;
  return {
    orders30: one(`SELECT COUNT(*) AS n FROM orders WHERE ${live} AND created_at >= ?`, since(30)),
    value30: one(`SELECT SUM(total) AS n FROM orders WHERE ${live} AND created_at >= ?`, since(30)),
    paidAll: one(`SELECT SUM(total) AS n FROM orders WHERE payment_status = 'paid' AND ${live}`),
    toProcess: one(`SELECT COUNT(*) AS n FROM orders WHERE status IN ('new','processing')`),
    products: one("SELECT COUNT(*) AS n FROM products WHERE active = 1"),
    daily: all<{ day: string; total: number; orders: number }>(
      `SELECT substr(created_at, 1, 10) AS day, SUM(total) AS total, COUNT(*) AS orders FROM orders
       WHERE ${live} AND created_at >= ? GROUP BY day`, since(13).slice(0, 10)),
    top: all<{ name: string; units: number; value: number }>(
      `SELECT i.name, SUM(i.quantity) AS units, SUM(i.quantity * i.price) AS value FROM order_items i
       JOIN orders o ON o.id = i.order_id WHERE o.${live} GROUP BY COALESCE(i.product_id, i.name) ORDER BY units DESC LIMIT 5`),
    low: all<{ id: string; name: string; size: string; stock: number }>(
      `SELECT p.id, p.name, s.size, s.stock FROM product_sizes s JOIN products p ON p.id = s.product_id
       WHERE p.active = 1 AND s.stock <= 1 ORDER BY s.stock, p.name LIMIT 8`),
  };
}
