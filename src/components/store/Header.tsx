"use client";

import { ChevronDown, Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import type { CategoryNode, MenuPreview } from "@/lib/types";
import { BagDrawer } from "./BagDrawer";
import { Price } from "./ProductCard";
import { ProductImage } from "./ProductImage";
import { SearchSheet } from "./SearchSheet";
import { Sheet, SheetHeader } from "./Sheet";
import { useStore } from "./StoreProvider";

type Promo = { image: string; label: string; href: string };
const PROMOS: Record<string, Promo> = {
  shoes: { image: "https://images.unsplash.com/photo-1615979474401-8a6a344de5bd", label: "Loafers", href: "/shop/loafers" },
  clothing: { image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea", label: "Outerwear", href: "/shop/outerwear" },
  accessories: { image: "https://images.unsplash.com/photo-1624687943971-e86af76d57de", label: "Bags", href: "/shop/bags" },
};
const CORE = ["shoes", "clothing", "accessories"];

export function Header({ tree, previews, signedIn, announcement }: { tree: CategoryNode[]; previews: Record<string, MenuPreview>; signedIn: boolean; announcement: string }) {
  const pathname = usePathname();
  const { count, wishlist, setBagOpen } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  // Panels are filled the first time they open, so their photographs never slow down a page load.
  const [seen, setSeen] = useState<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const closeMenu = useCallback(() => setMenu(false), []);
  const closeSearch = useCallback(() => setSearch(false), []);

  // Short delays stop the panel flickering as the pointer crosses the bar.
  const show = (href: string) => { setOpen(href); setSeen((s) => (s.includes(href) ? s : [...s, href])); };
  const hover = (href: string | null) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => (href ? show(href) : setOpen(null)), href ? 90 : 160);
  };
  const close = () => { clearTimeout(timer.current); setOpen(null); };

  const departments = tree.filter((d) => d.children.length);
  const extra = tree.filter((d) => !CORE.includes(d.slug));
  const links: { href: string; label: string; node?: CategoryNode }[] = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/shop/men", label: "Men" },
    { href: "/shop/women", label: "Women" },
    ...tree.map((d) => ({ href: `/shop/${d.slug}`, label: d.name, node: departments.includes(d) ? d : undefined })),
    { href: "/shop/new-arrivals", label: "New Arrivals" },
    { href: "/shop/best-sellers", label: "Best Sellers" },
    { href: "/shop/sale", label: "Sale" },
  ];

  return (
    <>
      {announcement && <p className="on-dark bg-ink px-4 py-2 text-center text-[13px] text-white">{announcement}</p>}
      <header className="sticky top-0 z-40 border-b border-line bg-white" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
        <div className="shell grid h-16 grid-cols-[1fr_auto_1fr] items-center">
          <div className="-ml-3 flex items-center">
            <button type="button" className="icon-btn hover:opacity-60 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu size={22} strokeWidth={1.5} aria-hidden /></button>
            <button type="button" className="icon-btn hover:opacity-60 lg:flex lg:w-auto lg:items-center lg:gap-2 lg:px-3" onClick={() => setSearch(true)}>
              <Search size={20} strokeWidth={1.5} aria-hidden /><span className="sr-only text-sm lg:not-sr-only">Search</span>
            </button>
          </div>
          <Link href="/" className="wordmark text-[15px] min-[400px]:text-lg sm:text-[22px]" aria-label="COMMEY STORE, home">Commey Store</Link>
          <div className="-mr-3 flex items-center justify-end">
            <Link href="/account" className="icon-btn max-sm:hidden hover:opacity-60" aria-label={signedIn ? "Your account" : "Sign in"}><User size={20} strokeWidth={1.5} fill={signedIn ? "currentColor" : "none"} aria-hidden /></Link>
            <Link href="/wishlist" className="icon-btn relative hover:opacity-60" aria-label={`Wishlist, ${wishlist.length} saved`}>
              <Heart size={20} strokeWidth={1.5} aria-hidden /><Count n={wishlist.length} />
            </Link>
            <button type="button" className="icon-btn relative hover:opacity-60" onClick={() => setBagOpen(true)} aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}>
              <ShoppingBag size={20} strokeWidth={1.5} aria-hidden /><Count n={count} />
            </button>
          </div>
        </div>

        <nav aria-label="Main" className="hidden lg:block" onMouseLeave={() => hover(null)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}>
          <ul className="shell flex justify-center gap-7 xl:gap-9">
            {links.map(({ href, label, node }) => (
              <li key={href} onMouseEnter={() => hover(href)}>
                <Link href={href} onClick={close} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) show(href); }}
                  aria-current={pathname === href ? "page" : undefined} aria-expanded={open === href}
                  className={`flex h-11 items-center text-sm font-medium ${label === "Sale" ? "text-alert" : ""}`}>
                  <span className="link-grow" aria-current={pathname === href ? "page" : undefined}>{label}</span>
                </Link>
                <div className={`absolute inset-x-0 top-full max-h-[calc(100svh-9rem)] overflow-y-auto border-y border-line bg-white transition-[opacity,visibility,translate] duration-250 ease-out ${open === href ? "visible opacity-100" : "invisible -translate-y-1.5 opacity-0"}`}>
                  {seen.includes(href) && (node
                    ? <DepartmentPanel node={node} promo={PROMOS[node.slug] ?? promoFrom(previews[href])} onNavigate={close} />
                    : <PreviewPanel href={href} label={label} preview={previews[href]} onNavigate={close} />)}
                </div>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <Sheet open={menu} onClose={closeMenu} side="left" label="Menu" className="open:flex flex-col">
        <SheetHeader title={<span className="wordmark text-base">Commey Store</span>} onClose={closeMenu} />
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-4">
          <ul>
            {[...links.slice(0, 4), ...links.slice(-3)].map((l) => (
              <li key={l.href}><Link href={l.href} onClick={closeMenu} aria-current={pathname === l.href ? "page" : undefined} className={`title block py-2.5 text-2xl aria-[current=page]:underline aria-[current=page]:decoration-1 aria-[current=page]:underline-offset-8 ${l.label === "Sale" ? "text-alert" : ""}`}>{l.label}</Link></li>
            ))}
          </ul>
          <div className="mt-4 border-t border-line">
            {departments.map((d) => (
              <details key={d.slug} name="menu" className="group/d border-b border-line">
                <summary className="flex items-center justify-between py-4 text-lg font-semibold">{d.name}<ChevronDown size={18} strokeWidth={1.5} className="transition-transform group-open/d:rotate-180" aria-hidden /></summary>
                <div className="pb-5">
                  <Link href={`/shop/${d.slug}`} onClick={closeMenu} className="block py-2 font-medium underline underline-offset-4">All {d.name.toLowerCase()}</Link>
                  {d.children.map((g) => (
                    <div key={g.slug} className="mt-3">
                      <Link href={`/shop/${g.slug}`} onClick={closeMenu} className="block py-1.5 font-semibold">{g.name}</Link>
                      <ul className="grid grid-cols-2 gap-x-4">
                        {g.children.map((c) => <li key={c.slug}><Link href={`/shop/${c.slug}`} onClick={closeMenu} className="block py-2 text-ash">{c.name}</Link></li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
            ))}
            {extra.filter((d) => !d.children.length).map((d) => <Link key={d.slug} href={`/shop/${d.slug}`} onClick={closeMenu} className="block border-b border-line py-4 text-lg font-semibold">{d.name}</Link>)}
          </div>
          <ul className="mt-6 space-y-1">
            {[["/account", signedIn ? "Your account" : "Sign in or register"], ["/wishlist", "Wishlist"], ["/delivery", "Delivery"], ["/contact", "Contact"]].map(([href, label]) => (
              <li key={href}><Link href={href} onClick={closeMenu} className="block py-2">{label}</Link></li>
            ))}
          </ul>
        </nav>
      </Sheet>
      <SearchSheet open={search} onClose={closeSearch} />
      <BagDrawer />
    </>
  );
}

function Count({ n }: { n: number }) {
  if (!n) return null;
  return <span key={n} aria-hidden className="bump absolute top-1 right-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-ink px-1 text-[11px] leading-none font-semibold text-white tabular-nums">{n}</span>;
}

function promoFrom(preview?: MenuPreview): Promo | undefined {
  const card = preview?.cards[0];
  return card?.image ? { image: card.image, label: card.name, href: card.href } : undefined;
}

function DepartmentPanel({ node, promo, onNavigate }: { node: CategoryNode; promo?: Promo; onNavigate: () => void }) {
  return (
    <div className="shell flex justify-between gap-12 py-10">
      <div className="flex flex-1 flex-wrap gap-x-14 gap-y-8">
        {node.children.map((group) => (
          <div key={group.slug}>
            <Link href={`/shop/${group.slug}`} onClick={onNavigate} className="title link-grow text-base">{group.name}</Link>
            <ul className={`mt-3 gap-x-10 ${group.children.length > 7 ? "columns-2" : ""}`}>
              {group.children.map((leaf) => (
                <li key={leaf.slug}><Link href={`/shop/${leaf.slug}`} onClick={onNavigate} className="inline-block py-1 text-ash transition-colors hover:text-ink">{leaf.name}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <Link href={`/shop/${node.slug}`} onClick={onNavigate} className="link self-start font-semibold">All {node.name.toLowerCase()}</Link>
      </div>
      {promo && (
        <Link href={promo.href} onClick={onNavigate} className="group w-52 shrink-0 xl:w-60">
          <span className="relative block aspect-4/5 overflow-hidden bg-bone">
            <ProductImage src={promo.image} alt="" sizes="240px" className="transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
          </span>
          <span className="mt-2 inline-block font-semibold"><span className="link-grow">{promo.label}</span></span>
        </Link>
      )}
    </div>
  );
}

function PreviewPanel({ href, label, preview, onNavigate }: { href: string; label: string; preview?: MenuPreview; onNavigate: () => void }) {
  const { links, cards } = preview ?? { links: [], cards: [] };
  const all = href === "/" ? { href: "/shop", label: "Shop everything" } : { href, label: href === "/shop" ? "Shop everything" : `See all ${label.toLowerCase()}` };
  return (
    <div className="shell flex justify-between gap-12 py-10">
      <div className="w-52 shrink-0">
        <Link href={href} onClick={onNavigate} className="title link-grow text-base">{label}</Link>
        <ul className="mt-3 mb-5">
          {links.map((l) => <li key={l.href}><Link href={l.href} onClick={onNavigate} className="inline-block py-1 text-ash transition-colors hover:text-ink">{l.label}</Link></li>)}
        </ul>
        <Link href={all.href} onClick={onNavigate} className="link font-semibold">{all.label}</Link>
      </div>
      {cards.length ? (
        <ul className="grid max-w-5xl flex-1 grid-cols-4 gap-3">
          {cards.map((c) => (
            <li key={c.href}>
              <Link href={c.href} onClick={onNavigate} className="group block">
                <span className="relative block aspect-4/5 overflow-hidden bg-bone">
                  <ProductImage src={c.image} alt="" sizes="250px" position={c.position} className="transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                </span>
                <span className="mt-2 inline-block font-semibold"><span className="link-grow">{c.name}</span></span>
                {c.price != null && <Price price={c.price} compareAt={c.compareAt ?? null} className="text-sm" />}
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="flex-1 text-ash">Nothing here just now. New pieces are added often.</p>}
    </div>
  );
}
