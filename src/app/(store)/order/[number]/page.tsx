import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductImage } from "@/components/store/ProductImage";
import { retryPayment } from "@/lib/actions";
import { getUser } from "@/lib/auth";
import { displayPhone, formatDate, money } from "@/lib/format";
import { getOrderByNumber } from "@/lib/orders";
import { METHOD_LABELS } from "@/lib/payments";
import type { OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

const STAGES: [OrderStatus, string][] = [["new", "Received"], ["processing", "Being packed"], ["shipped", "On its way"], ["delivered", "Delivered"]];

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[number]">) {
  const [{ number }, search, user] = [await params, await searchParams, await getUser()];
  const order = getOrderByNumber(number);
  // Only the person who placed it (via their private link or account) may see an order.
  if (!order || !(order.access_token === search.token || (user && order.user_id === user.id))) notFound();

  const paid = order.payment_status === "paid";
  const cancelled = order.status === "cancelled";
  const owing = order.payment_method === "paystack" && order.payment_status === "unpaid" && !cancelled;
  const stage = STAGES.findIndex(([s]) => s === order.status);

  const title = cancelled ? "This order was cancelled." : owing ? "Your order is waiting for payment." : order.status === "delivered" ? "Delivered. Enjoy it." : "Thank you. We have your order.";
  const payment = order.payment_status === "refunded" ? "Refunded." : paid ? "Payment received." : cancelled ? "No payment is due." : owing
    ? search.payment === "failed" ? "We could not reach the payment page. You have not been charged." : "We have not received confirmation of payment yet. If you have just paid, refresh this page in a minute before trying again."
    : `Not paid yet. Have ${money(order.total)} ready when it arrives.`;

  return (
    <div className="shell max-w-5xl py-12 lg:py-20">
      <p className="text-ash">Order {order.number}, {formatDate(order.created_at)}</p>
      <h1 className="display mt-3 text-4xl sm:text-6xl">{title}</h1>
      {!user && <p className="mt-5 max-w-xl text-ash">Bookmark this page to check progress. It is private to anyone with the link.</p>}

      {owing && (
        <div className="mt-8 bg-bone p-6">
          <p role="status">{payment}</p>
          <form action={retryPayment} className="mt-4">
            <input type="hidden" name="number" value={order.number} /><input type="hidden" name="token" value={order.access_token} />
            <button className="btn">Pay {money(order.total)}</button>
          </form>
        </div>
      )}

      {!cancelled && (
        <ol className="mt-10 grid grid-cols-4 gap-1" aria-label="Order progress">
          {STAGES.map(([s, label], i) => <li key={s} aria-current={i === stage ? "step" : undefined} className={`border-t-3 pt-2 text-[13px] leading-snug sm:text-sm ${i <= stage ? "border-ink font-semibold" : "border-line text-ash"}`}>{label}</li>)}
        </ol>
      )}

      <div className="mt-12 grid gap-12 md:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="items">
          <h2 id="items" className="title text-xl">Items</h2>
          <ul className="mt-4 border-t border-line">
            {order.items.map((i) => (
              <li key={i.id} className="flex gap-4 border-b border-line py-4">
                <span className="relative aspect-4/5 w-20 shrink-0 overflow-hidden bg-bone"><ProductImage src={i.image} alt="" sizes="80px" /></span>
                <div className="flex-1"><p className="font-semibold">{i.name}</p><p className="text-sm text-ash">{i.colour}, {i.size === "One Size" ? "one size" : `size ${i.size}`}, quantity {i.quantity}</p></div>
                <p className="tabular-nums">{money(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 tabular-nums">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd>{order.delivery_fee ? money(order.delivery_fee) : "Free"}</dd></div>
            <div className="title flex justify-between pt-2 text-lg"><dt>Total</dt><dd>{money(order.total)}</dd></div>
          </dl>
        </section>
        <div className="space-y-8">
          <section><h2 className="title text-xl">Payment</h2><p className="mt-3">{METHOD_LABELS[order.payment_method]}</p>{!owing && <p className="text-ash">{payment}</p>}</section>
          <section><h2 className="title text-xl">Delivering to</h2>
            <address className="mt-3 not-italic">{order.name}<br />{order.address}<br />{order.city}, {order.region}<br />{displayPhone(order.phone)}<br />{order.email}</address>
            {order.note && <p className="mt-2 text-ash">Note: {order.note}</p>}
          </section>
          <Link href="/contact" className="link inline-block">Need help with this order?</Link>
        </div>
      </div>
    </div>
  );
}
