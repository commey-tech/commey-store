"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { Price } from "./ProductCard";
import { ProductImage } from "./ProductImage";
import { Sheet } from "./Sheet";

type Results = { products: Product[]; links: { name: string; href: string }[]; total: number };
const IDEAS = [["Sneakers", "/shop/sneakers"], ["Hoodies", "/shop/hoodies"], ["Linen", "/shop?q=linen"], ["Loafers", "/shop/loafers"], ["Harmattan collection", "/shop/harmattan"]];

export function SearchSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; data: Results | null } | null>(null);
  const term = q.trim();
  const active = term.length >= 2;

  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => {
    if (term.length < 2) return;
    const abort = new AbortController();
    const wait = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: abort.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("search failed"))))
        .then((data: Results) => setFound({ q: term, data }))
        .catch(() => { if (!abort.signal.aborted) setFound({ q: term, data: null }); });
    }, 180);
    return () => { clearTimeout(wait); abort.abort(); };
  }, [term]);

  const loading = active && found?.q !== term;
  const data = active ? found?.data : null;
  const all = `/shop?q=${encodeURIComponent(term)}`;

  return (
    <Sheet open={open} onClose={onClose} side="top" label="Search">
      <div className="shell py-4 lg:py-6">
        <form role="search" action="/shop" onSubmit={(e) => { e.preventDefault(); if (term) { onClose(); router.push(all); } }} className="flex items-center gap-3 border-b border-ink">
          <Search size={22} strokeWidth={1.5} className="shrink-0" aria-hidden />
          <input ref={input} name="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products, categories, collections" aria-label="Search the store" autoComplete="off" maxLength={80}
            className="title h-16 w-full min-w-0 bg-transparent text-lg outline-none placeholder:font-normal placeholder:text-ash sm:text-2xl [&::-webkit-search-cancel-button]:hidden" />
          <button type="button" className="icon-btn shrink-0 hover:opacity-60" onClick={onClose} aria-label="Close search"><X size={22} strokeWidth={1.5} aria-hidden /></button>
        </form>
        <div className="min-h-56 py-6" aria-live="polite" aria-busy={loading}>
          {!active && (
            <>
              <p className="font-semibold">Popular searches</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {IDEAS.map(([name, href]) => <li key={href}><Link href={href} onClick={onClose} className="btn btn-line btn-sm">{name}</Link></li>)}
              </ul>
            </>
          )}
          {loading && !data && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6" role="status"><span className="sr-only">Searching…</span>
              {Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton aspect-4/5" />)}
            </div>
          )}
          {active && !loading && found && !found.data && <p>Search is not responding. Please check your connection and try again.</p>}
          {data && !loading && data.total === 0 && !data.links.length && <p className="max-w-lg">Nothing matches “{term}”. Try a product type such as “sneakers”, or a colour such as “black”.</p>}
          {data && (data.total > 0 || data.links.length > 0) && (
            <div className={loading ? "opacity-50 transition-opacity" : "transition-opacity"}>
              {data.links.length > 0 && (
                <ul className="mb-6 flex flex-wrap gap-2" aria-label="Matching categories">
                  {data.links.map((l) => <li key={l.href}><Link href={l.href} onClick={onClose} className="btn btn-line btn-sm">{l.name}</Link></li>)}
                </ul>
              )}
              <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
                {data.products.map((p) => (
                  <li key={p.id}>
                    <Link href={`/product/${p.slug}`} onClick={onClose} className="group block">
                      <span className="relative block aspect-4/5 overflow-hidden bg-bone"><ProductImage src={p.images[0]} alt="" sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw" /></span>
                      <span className="mt-2 block leading-snug font-semibold">{p.name}</span>
                    </Link>
                    <Price price={p.price} compareAt={p.compareAt} className="text-sm" />
                  </li>
                ))}
              </ul>
              {data.total > data.products.length && <Link href={all} onClick={onClose} className="btn mt-8">View all {data.total} results</Link>}
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}
