import Link from "next/link";
import type { CategoryNode } from "@/lib/types";
import { COLLECTIONS } from "@/lib/config";
import { Newsletter } from "./Newsletter";

export function Footer({ tree }: { tree: CategoryNode[] }) {
  const columns: [string, [string, string][]][] = [
    ["Shop", [["New Arrivals", "/shop/new-arrivals"], ["Best Sellers", "/shop/best-sellers"], ["Men", "/shop/men"], ["Women", "/shop/women"], ...tree.map((d): [string, string] => [d.name, `/shop/${d.slug}`]), ["Sale", "/shop/sale"]]],
    ["Collections", COLLECTIONS.map((c): [string, string] => [c.name, `/shop/${c.slug}`])],
    ["Help", [["Delivery", "/delivery"], ["Returns", "/returns"], ["Size guide", "/size-guide"], ["Contact", "/contact"]]],
    ["Commey Store", [["Our story", "/about"], ["Your account", "/account"], ["Wishlist", "/wishlist"], ["Privacy", "/privacy"]]],
  ];
  return (
    <footer>
      <section className="bg-bone" aria-labelledby="newsletter-title">
        <div className="shell grid items-end gap-8 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h2 id="newsletter-title" className="display text-4xl sm:text-5xl">First to know.</h2>
            <p className="mt-4 max-w-md text-ash">New arrivals and restocks, sent when there is something worth opening.</p>
          </div>
          <Newsletter />
        </div>
      </section>
      <div className="on-dark overflow-hidden bg-ink text-white">
        <div className="shell pt-16">
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {columns.map(([title, links]) => (
              <nav key={title} aria-label={title}>
                <h3 className="font-semibold">{title}</h3>
                <ul className="mt-3">
                  {links.map(([label, href]) => <li key={href}><Link href={href} className="inline-block py-1.5 text-white/70 transition-colors hover:text-white">{label}</Link></li>)}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mt-16 flex flex-wrap justify-between gap-2 border-t border-white/20 pt-5 text-sm text-white/70">
            <p>© {new Date().getFullYear()} COMMEY STORE</p>
            <p>Prices in Ghanaian cedis (GH₵)</p>
          </div>
        </div>
        <p aria-hidden className="wordmark mt-6 -mb-[0.16em] text-center text-[9vw] leading-none tracking-[-0.01em]">Commey Store</p>
      </div>
    </footer>
  );
}
