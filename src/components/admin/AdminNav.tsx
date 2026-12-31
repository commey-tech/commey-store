"use client";

import { FolderTree, LayoutDashboard, Mail, Package, Settings, Shirt } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", Icon: Package },
  { href: "/admin/products", label: "Products", Icon: Shirt },
  { href: "/admin/categories", label: "Categories", Icon: FolderTree },
  { href: "/admin/messages", label: "Messages", Icon: Mail },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];
export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="rail auto-cols-max pb-2 lg:grid-flow-row lg:auto-cols-auto">
      {LINKS.map(({ href, label, Icon }) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 px-5 text-[15px] transition-colors ${on ? "bg-white font-semibold text-ink" : "text-white/75 hover:text-white"}`}><Icon size={17} strokeWidth={1.6} aria-hidden />{label}</Link>;
      })}
    </nav>
  );
}
