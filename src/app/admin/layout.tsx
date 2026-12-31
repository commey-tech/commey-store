import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { signOut } from "@/lib/actions";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | COMMEY STORE admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="min-h-screen bg-bone lg:grid lg:grid-cols-[14rem_1fr]">
      <aside className="on-dark bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between px-5 pt-5 pb-3 lg:pb-8">
          <Link href="/admin" className="wordmark text-[15px]">Commey Store</Link>
          <Link href="/" className="text-sm text-white/70 underline underline-offset-4 hover:text-white lg:hidden">View store</Link>
        </div>
        <AdminNav />
        <div className="mt-auto hidden space-y-3 p-5 text-sm text-white/70 lg:block">
          <Link href="/" className="block hover:text-white">View store</Link>
          <p className="truncate" title={user.email}>{user.email}</p>
          <form action={signOut}><button className="underline underline-offset-4 hover:text-white">Sign out</button></form>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
