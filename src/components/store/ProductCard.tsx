"use client";

import { Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";
import { useStore } from "./StoreProvider";
import { WishButton } from "./WishButton";

type Props = { product: Product; sizes?: string; priority?: boolean };

export function ProductCard({ product: p, sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw", priority }: Props) {
  const [picking, setPicking] = useState(false);
  const [colour, setColour] = useState(p.colours[0]?.name ?? "");
  const { add } = useStore();
  const soldOut = p.stock === 0;
  const simple = p.sizes.length === 1 && p.colours.length === 1;
  const off = p.compareAt ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  const badge = soldOut ? "Sold out" : off ? `${off}% off` : p.isNew ? "New" : null;

  const quickAdd = () => (simple ? add(p, p.sizes[0].size, colour) : setPicking(true));

  return (
    <article className="group relative flex min-w-0 flex-col" onKeyDown={(e) => { if (e.key === "Escape") setPicking(false); }}>
      <div className="relative aspect-4/5 overflow-hidden bg-bone">
        <Link href={`/product/${p.slug}`} aria-label={p.name} className="absolute inset-0 -outline-offset-4">
          <ProductImage src={p.images[0]} alt={p.name} sizes={sizes} priority={priority}
            className="transition-transform duration-900 ease-out motion-safe:group-hover:scale-[1.03]" />
          {p.images[1] && (
            <span className="hidden [@media(hover:hover)]:block" aria-hidden>
              <ProductImage src={p.images[1]} alt="" sizes={sizes} className="opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
            </span>
          )}
        </Link>
        {badge && <span className={`pointer-events-none absolute top-0 left-0 px-2.5 py-1 text-[13px] font-semibold ${off && !soldOut ? "bg-alert text-white" : "bg-white text-ink"}`}>{badge}</span>}
        <WishButton product={p} className="icon-btn absolute top-0 right-0 bg-white hover:bg-ink hover:text-white" />
        {!soldOut && !picking && (
          <button type="button" onClick={quickAdd} aria-label={`Quick add ${p.name}`} className="icon-btn absolute right-0 bottom-0 bg-white hover:bg-ink hover:text-white">
            <Plus size={20} strokeWidth={1.5} aria-hidden />
          </button>
        )}
        {picking && (
          <div className="enter absolute inset-x-0 bottom-0 bg-white p-3" role="group" aria-label={`Choose options for ${p.name}`}>
            <div className="mb-2 flex items-center justify-between text-sm">
              {p.colours.length > 1 ? (
                <div className="flex gap-1">
                  {p.colours.map((c) => (
                    <button key={c.name} type="button" aria-label={c.name} aria-pressed={colour === c.name} onClick={() => setColour(c.name)}
                      className={`grid size-7 place-items-center rounded-full border ${colour === c.name ? "border-ink" : "border-transparent"}`}>
                      <span className="swatch size-4.5" style={{ background: c.hex }} />
                    </button>
                  ))}
                </div>
              ) : <span className="font-semibold">Select size</span>}
              <button type="button" onClick={() => setPicking(false)} aria-label="Close size selection" className="-m-2 p-2"><X size={16} aria-hidden /></button>
            </div>
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-4">
              {p.sizes.map((s) => (
                <button key={s.size} type="button" disabled={!s.stock} autoFocus={s === p.sizes.find((x) => x.stock)}
                  onClick={() => { add(p, s.size, colour); setPicking(false); }}
                  className="min-h-10 border border-line text-sm transition-colors hover:border-ink hover:bg-ink hover:text-white disabled:border-transparent disabled:bg-transparent disabled:text-ash/60 disabled:line-through">
                  {s.size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <h3 className="leading-snug font-semibold"><Link href={`/product/${p.slug}`} tabIndex={-1}>{p.name}</Link></h3>
        <p className="text-sm text-ash">{p.categoryName}</p>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Price price={p.price} compareAt={p.compareAt} />
          <ul className="flex gap-1.5" aria-label="Colours">
            {p.colours.map((c) => <li key={c.name} title={c.name} className="swatch size-3" style={{ background: c.hex }}><span className="sr-only">{c.name}</span></li>)}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function Price({ price, compareAt, className = "" }: { price: number; compareAt: number | null; className?: string }) {
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 tabular-nums ${className}`}>
      <span className={compareAt ? "text-alert" : ""}><span className="sr-only">{compareAt ? "Now " : ""}</span>{money(price)}</span>
      {compareAt && <s className="text-[0.88em] text-ash"><span className="sr-only">Was </span>{money(compareAt)}</s>}
    </p>
  );
}
