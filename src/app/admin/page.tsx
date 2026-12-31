import Link from "next/link";
import { Card, PageHead, td, th } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/format";
import { getStats } from "@/lib/orders";
import { onlineProvider } from "@/lib/payments";

export default async function Overview() {
  await requireAdmin();
  const s = getStats();
  const numbers: [string, string][] = [
    ["Orders, last 30 days", String(s.orders30)], ["Order value, last 30 days", money(s.value30)],
    ["Payments received, all time", money(s.paidAll)], ["Orders to fulfil", String(s.toProcess)],
  ];
  return (
    <>
      <PageHead title="Overview"><Link href="/admin/products/new" className="btn btn-sm">Add product</Link></PageHead>
      {!onlineProvider.isConfigured() && (
        <p className="mb-4 border-l-2 border-ink bg-white p-4">Online payment is off. Customers can pay on delivery. To accept cards and mobile money online, add your Paystack secret key as described in the README.</p>
      )}
      <dl className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
        {numbers.map(([k, v]) => <div key={k} className="bg-white p-5"><dt className="text-sm text-ash">{k}</dt><dd className="title mt-2 text-2xl tabular-nums">{v}</dd></div>)}
      </dl>
      <p className="mt-2 text-sm text-ash">Cancelled orders are left out. Order value includes orders not yet paid.</p>
      <div className="mt-6 grid items-start gap-4 xl:grid-cols-2">
        <Card title="Top products">
          {s.top.length ? (
            <table className="w-full"><thead><tr className="border-b border-line"><th className={th}>Product</th><th className={`${th} text-right!`}>Units</th><th className={`${th} text-right!`}>Value</th></tr></thead>
              <tbody>{s.top.map((t) => <tr key={t.name} className="border-b border-line last:border-0"><td className={td}>{t.name}</td><td className={`${td} text-right tabular-nums`}>{t.units}</td><td className={`${td} text-right tabular-nums`}>{money(t.value)}</td></tr>)}</tbody></table>
          ) : <p className="text-ash">Your top products will show here after the first order.</p>}
        </Card>
        <Card title="Orders by day, last 14 days">
          {s.daily.length ? (
            <table className="w-full"><thead><tr className="border-b border-line"><th className={th}>Day</th><th className={`${th} text-right!`}>Orders</th><th className={`${th} text-right!`}>Value</th></tr></thead>
              <tbody>{[...s.daily].reverse().map((d) => <tr key={d.day} className="border-b border-line last:border-0"><td className={td}>{new Date(d.day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}</td><td className={`${td} text-right tabular-nums`}>{d.orders}</td><td className={`${td} text-right tabular-nums`}>{money(d.total)}</td></tr>)}</tbody></table>
          ) : <p className="text-ash">No orders in the last 14 days.</p>}
        </Card>
        <Card title="Running low" className="xl:col-span-2">
          {s.low.length ? (
            <ul className="grid gap-x-8 sm:grid-cols-2">{s.low.map((l) => <li key={l.id + l.size} className="flex justify-between gap-4 border-b border-line py-2"><Link href={`/admin/products/${l.id}`} className="underline underline-offset-4">{l.name}, {l.size}</Link><span className={l.stock ? "" : "text-alert"}>{l.stock ? `${l.stock} left` : "Sold out"}</span></li>)}</ul>
          ) : <p className="text-ash">Every size has stock.</p>}
        </Card>
      </div>
    </>
  );
}
