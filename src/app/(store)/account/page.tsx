import type { Metadata } from "next";
import Link from "next/link";
import { AuthForms } from "@/components/store/AuthForms";
import { signOut } from "@/lib/actions";
import { getUser } from "@/lib/auth";
import { formatDate, money } from "@/lib/format";
import { getOrdersForUser } from "@/lib/orders";

export const metadata: Metadata = { title: "Account", robots: { index: false } };
const LABEL = { new: "Received", processing: "Being packed", shipped: "On its way", delivered: "Delivered", cancelled: "Cancelled" };

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const user = await getUser();
  if (!user) return <AuthForms next={String((await searchParams).next ?? "")} />;
  const orders = getOrdersForUser(user.id);
  return (
    <div className="shell max-w-5xl py-12 lg:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div><h1 className="display text-4xl sm:text-6xl">{user.name}</h1><p className="mt-3 text-ash">{user.email}</p></div>
        <div className="flex gap-2">
          {user.role === "admin" && <Link href="/admin" className="btn btn-sm">Open dashboard</Link>}
          <form action={signOut}><button className="btn btn-line btn-sm">Sign out</button></form>
        </div>
      </div>
      <h2 className="title mt-14 text-2xl">Orders</h2>
      {orders.length ? (
        <ul className="mt-5 border-t border-line">
          {orders.map((o) => (
            <li key={o.id} className="border-b border-line">
              <Link href={`/order/${o.number}`} className="grid grid-cols-2 gap-x-6 gap-y-1 py-5 transition-colors hover:bg-bone sm:grid-cols-4 sm:px-3">
                <span className="font-semibold underline underline-offset-4">{o.number}</span><span className="max-sm:text-right">{formatDate(o.created_at)}</span><span>{LABEL[o.status]}</span><span className="text-right tabular-nums">{money(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <div className="mt-5 bg-bone p-8"><p>No orders yet. When you place one while signed in, it will show here.</p><Link href="/shop/new-arrivals" className="btn mt-5">Shop new arrivals</Link></div>}
    </div>
  );
}
