import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHead, PAYMENT_LABEL, STATUS_LABEL } from "@/components/admin/ui";
import { ProductImage } from "@/components/store/ProductImage";
import { updateOrder } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { displayPhone, formatDate, money } from "@/lib/format";
import { getOrder } from "@/lib/orders";
import { METHOD_LABELS } from "@/lib/payments";

export const metadata: Metadata = { title: "Order" };
export default async function OrderDetail({ params }: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const o = getOrder((await params).id);
  if (!o) notFound();
  return (
    <>
      <PageHead title={`Order ${o.number}`}><p className="text-ash">Placed {formatDate(o.created_at)}</p></PageHead>
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_20rem]">
        <Card title="Items">
          <ul>{o.items.map((i) => <li key={i.id} className="flex gap-4 border-b border-line py-3"><span className="relative aspect-4/5 w-14 shrink-0 overflow-hidden bg-bone"><ProductImage src={i.image} alt="" sizes="56px" /></span><div className="flex-1"><p className="font-semibold">{i.name}</p><p className="text-sm text-ash">{i.product_id}, {i.colour}, {i.size}</p></div><p className="tabular-nums">{i.quantity} × {money(i.price)}</p></li>)}</ul>
          <dl className="ml-auto mt-4 max-w-xs space-y-1 tabular-nums"><div className="flex justify-between"><dt>Subtotal</dt><dd>{money(o.subtotal)}</dd></div><div className="flex justify-between"><dt>Delivery</dt><dd>{money(o.delivery_fee)}</dd></div><div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{money(o.total)}</dd></div></dl>
        </Card>
        <div className="space-y-4">
          <Card title="Update">
            {/* Keyed so the fields follow the saved values. */}
            <ActionForm key={o.updated_at} action={updateOrder} button="Save changes">
              <input type="hidden" name="id" value={o.id} />
              <label className="label" htmlFor="status">Order status</label><select id="status" name="status" defaultValue={o.status} className="field mb-4">{Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <label className="label" htmlFor="payment_status">Payment</label><select id="payment_status" name="payment_status" defaultValue={o.payment_status} className="field mb-2">{Object.entries(PAYMENT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              <p className="mb-4 text-sm text-ash">Cancelling returns the items to stock. “Refunded” records a refund; it does not send money.</p>
            </ActionForm>
          </Card>
          <Card title="Customer"><address className="not-italic">{o.name}<br /><a className="underline underline-offset-4" href={`tel:${o.phone}`}>{displayPhone(o.phone)}</a><br /><a className="break-all underline underline-offset-4" href={`mailto:${o.email}`}>{o.email}</a><br /><br />{o.address}<br />{o.city}, {o.region}</address>{o.note && <p className="mt-3 bg-bone p-3">{o.note}</p>}</Card>
          <Card title="Payment"><p>{METHOD_LABELS[o.payment_method]}</p>{o.payment_reference && <p className="text-sm break-all text-ash">Reference {o.payment_reference}</p>}</Card>
        </div>
      </div>
    </>
  );
}
