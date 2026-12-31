import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mock, test } from "node:test";
import { get, run } from "../src/lib/db.ts";
import { confirmOnlinePayment, createOrder, getOrder, OrderError, setOrderStatus, startOnlinePayment } from "../src/lib/orders.ts";
import { validPaystackSignature } from "../src/lib/payments/paystack.ts";
import { listProducts } from "../src/lib/products.ts";
import { deliveryFee, getSettings } from "../src/lib/settings.ts";

const [product] = listProducts({}, 1);
const size = product.sizes.find((s) => s.stock >= 3)!.size;
const stock = () => get<{ stock: number }>("SELECT stock FROM product_sizes WHERE product_id = ? AND size = ?", product.id, size)!.stock;
const fee = get<{ fee: number }>("SELECT fee FROM delivery_zones WHERE id = 'greater-accra'")!.fee;
const totalFor = (n: number) => product.price * n + deliveryFee(product.price * n, { fee }, getSettings().freeDeliveryOver);
const place = (quantity = 1, change: Partial<Parameters<typeof createOrder>[0]> = {}) => createOrder({
  name: "Test", email: "t@example.test", phone: "+233241234567", address: "1 Test St", city: "Accra", zoneId: "greater-accra", note: "", userId: null,
  paymentMethod: "cash_on_delivery", expectedTotal: totalFor(quantity), lines: [{ productId: product.id, size, colour: product.colours[0].name, quantity }], ...change,
});

test("an order takes stock, and cancelling returns it once", () => {
  const before = stock();
  const order = place(2);
  assert.equal(order.total, totalFor(2));
  assert.equal(order.payment_status, "unpaid");
  assert.equal(stock(), before - 2);
  setOrderStatus(order.id, "cancelled");
  setOrderStatus(order.id, "cancelled");
  assert.equal(stock(), before);
  setOrderStatus(order.id, "processing");
  assert.equal(stock(), before - 2);
  setOrderStatus(order.id, "cancelled");
});
test("a tampered total is refused and stock is untouched", () => {
  const before = stock();
  assert.throws(() => place(1, { expectedTotal: 100 }), OrderError);
  assert.equal(stock(), before);
});
test("more than the stock cannot be sold, even split over two lines", () => {
  run("UPDATE product_sizes SET stock = 3 WHERE product_id = ? AND size = ?", product.id, size);
  const line = { productId: product.id, size, colour: product.colours[0].name, quantity: 2 };
  assert.throws(() => place(4), OrderError);
  assert.throws(() => place(4, { lines: [line, line] }), OrderError);
  assert.equal(stock(), 3);
});
test("unknown regions, sizes and colours are refused", () => {
  assert.throws(() => place(1, { zoneId: "atlantis" }), OrderError);
  for (const bad of [{ size: "999" }, { colour: "Invisible" }, { productId: "nope" }])
    assert.throws(() => place(1, { lines: [{ productId: product.id, size, colour: product.colours[0].name, quantity: 1, ...bad }] }), OrderError);
});
test("an online order is paid only when the provider confirms the exact amount", async () => {
  const order = place(1, { paymentMethod: "paystack" });
  let reply: object = { authorization_url: "https://checkout.example.test" };
  const fetchMock = mock.method(globalThis, "fetch", async () => Response.json({ status: true, data: reply }));
  await startOnlinePayment(order);
  const reference = getOrder(order.id)!.payment_reference!;
  const paid = () => getOrder(order.id)!.payment_status;
  for (const wrong of [{ status: "failed" }, { status: "success", amount: order.total - 1 }, { status: "success", currency: "NGN" }]) {
    reply = { amount: order.total, currency: "GHS", reference, ...wrong };
    assert.equal(await confirmOnlinePayment(reference), false);
    assert.equal(paid(), "unpaid");
  }
  assert.equal(await confirmOnlinePayment("CS-AAAAAAA-BBBBBB"), false);
  reply = { status: "success", amount: order.total, currency: "GHS", reference };
  assert.equal(await confirmOnlinePayment(reference), true);
  assert.equal(paid(), "paid");
  fetchMock.mock.restore();
});
test("forged payment notices are rejected", () => {
  const body = '{"event":"charge.success"}';
  const good = createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!).update(body).digest("hex");
  assert.ok(validPaystackSignature(body, good));
  assert.ok(!validPaystackSignature(body + " ", good));
  assert.ok(!validPaystackSignature(body, "abc"));
  assert.ok(!validPaystackSignature(body, null));
});
