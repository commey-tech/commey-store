import type { Metadata } from "next";
import Link from "next/link";
import { PageHead, PAYMENT_LABEL, STATUS_LABEL, Tag, td, th } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";
import { listOrders } from "@/lib/orders";

export const metadata: Metadata = { title: "Orders" };
export default async function Orders({ searchParams }: PageProps<"/admin/orders">) {
  await requireAdmin();
  const s = await searchParams;
  const status = String(s.status ?? "") in STATUS_LABEL ? String(s.status) : "";
  const q = String(s.q ?? "");
  const orders = listOrders(status, q);
  return (
    <>
      <PageHead title="Orders" />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-1">{[["", "All"], ...Object.entries(STATUS_LABEL)].map(([k, label]) => <Link key={k} href={k ? `/admin/orders?status=${k}` : "/admin/orders"} aria-current={k === status ? "page" : undefined} className="bg-white px-3 py-2 text-sm aria-[current=page]:bg-ink aria-[current=page]:text-white">{label}</Link>)}</nav>
        <form className="flex gap-2">{status && <input type="hidden" name="status" value={status} />}<input name="q" type="search" defaultValue={q} aria-label="Search orders" placeholder="Number, name, email, phone" className="field min-h-10" /><button className="btn btn-sm btn-line">Search</button></form>
      </div>
      <div className="overflow-x-auto bg-white">
        {orders.length ? (
          <table className="w-full min-w-[46rem]">
            <thead><tr className="border-b border-line"><th className={th}>Order</th><th className={th}>Placed</th><th className={th}>Customer</th><th className={`${th} text-right!`}>Items</th><th className={`${th} text-right!`}>Total</th><th className={th}>Payment</th><th className={th}>Status</th></tr></thead>
            <tbody>{orders.map((o) => (
              <tr key={o.id} className="border-b border-line last:border-0">
                <td className={td}><Link href={`/admin/orders/${o.id}`} className="font-semibold underline underline-offset-4">{o.number}</Link></td><td className={`${td} whitespace-nowrap`}>{formatDate(o.created_at)}</td><td className={td}>{o.name}<span className="block text-sm text-ash">{o.city}, {o.region}</span></td>
                <td className={`${td} text-right tabular-nums`}>{o.units}</td><td className={`${td} text-right tabular-nums`}>{money(o.total)}</td><td className={td}><Tag strong={o.payment_status === "paid"}>{PAYMENT_LABEL[o.payment_status]}</Tag></td><td className={td}><Tag strong={o.status === "new"}>{STATUS_LABEL[o.status]}</Tag></td>
              </tr>))}</tbody>
          </table>
        ) : <p className="p-6 text-ash">{q || status ? "No orders match." : "Orders will appear here as customers check out."}</p>}
      </div>
    </>
  );
}
