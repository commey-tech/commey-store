"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Quantity, RegionSelect } from "./Bag";
import { Price } from "./ProductCard";
import { useStore } from "./StoreProvider";
import { WishButton } from "./WishButton";

export function PurchasePanel({ product: p, returnsPolicy }: { product: Product; returnsPolicy: string }) {
  const { add, zone, freeOver } = useStore();
  const [colour, setColour] = useState(p.colours[0]?.name ?? "");
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0].size : "");
  const [quantity, setQuantity] = useState(1);
  const [nudge, setNudge] = useState(false);
  const stock = p.sizes.find((s) => s.size === size)?.stock ?? 0;
  const soldOut = p.stock === 0;
  const oneSize = p.sizes.length === 1;

  const status = soldOut ? "Sold out" : !size ? "In stock. Choose a size to see availability." : stock === 0 ? "Sold out in this size" : stock <= 3 ? `Only ${stock} left${oneSize ? "" : ` in ${size}`}` : "In stock";

  return (
    <div>
      <h1 className="title text-3xl xl:text-4xl">{p.name}</h1>
      <Price price={p.price} compareAt={p.compareAt} className="mt-3 text-xl" />
      <p className="mt-5 max-w-prose text-coal">{p.description}</p>

      {/* Its own form, so these radio groups never clash with another copy on a page that is still streaming in. */}
      <form onSubmit={(e) => e.preventDefault()}>
      <fieldset className="mt-8">
        <legend className="mb-2"><span className="font-semibold">Colour:</span> {colour}</legend>
        <div className="flex flex-wrap gap-2">
          {p.colours.map((c) => (
            <label key={c.name} title={c.name} className="relative grid size-11 place-items-center rounded-full border border-transparent transition-colors hover:border-line has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <input type="radio" name="colour" value={c.name} checked={colour === c.name} onChange={() => setColour(c.name)} className="absolute inset-0 opacity-0" />
              <span className="swatch size-8" style={{ background: c.hex }} /><span className="sr-only">{c.name}</span>
            </label>
          ))}
        </div>
        {p.colours.length > 1 && colour !== p.colours[0].name && <p className="mt-2 text-sm text-ash">Main photograph shows {p.colours[0].name.toLowerCase()}.</p>}
      </fieldset>

      {!oneSize && (
        <fieldset className="mt-6" aria-describedby={nudge ? "size-error" : undefined}>
          <legend className="sr-only">Size</legend>
          <div className="mb-2 flex justify-between"><span><span className="font-semibold">Size:</span> {size || "choose one"}</span><Link href="/size-guide" className="link text-sm">Size guide</Link></div>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6 lg:grid-cols-4 xl:grid-cols-6">
            {p.sizes.map((s) => (
              <label key={s.size} className={`relative grid min-h-12 place-items-center border text-[15px] transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${s.stock ? "border-[#a9a498] hover:border-ink" : "cursor-not-allowed! border-line text-ash line-through"}`}>
                <input type="radio" name="size" value={s.size} disabled={!s.stock} checked={size === s.size} onChange={() => { setSize(s.size); setNudge(false); setQuantity((q) => Math.min(q, s.stock)); }} className="absolute inset-0 opacity-0" />
                {s.size}{!s.stock && <span className="sr-only"> (sold out)</span>}
              </label>
            ))}
          </div>
          {nudge && <p id="size-error" className="error" role="alert">Please choose a size first.</p>}
        </fieldset>
      )}
      </form>

      <p className={`mt-5 flex items-center gap-2 text-sm ${stock > 0 && stock <= 3 ? "text-alert" : ""}`} role="status">
        <span aria-hidden className={`size-2 rounded-full ${soldOut || (size && !stock) ? "bg-ash" : stock > 0 && stock <= 3 ? "bg-alert" : "bg-ink"}`} />{status}
      </p>

      <div className="mt-5 flex gap-2">
        <div className="[&_button]:h-13 [&>div]:border-[#a9a498]"><Quantity value={quantity} max={size ? Math.max(1, Math.min(10, stock)) : 1} onChange={setQuantity} label="Quantity" /></div>
        <button type="button" className="btn flex-1 px-4!" disabled={soldOut} onClick={() => (size ? add(p, size, colour, quantity) : setNudge(true))}>{soldOut ? "Sold out" : `Add to cart, ${money(p.price * quantity)}`}</button>
      </div>
      <WishButton product={p} withText className="btn btn-line mt-2 w-full" />

      <div className="mt-8 border-t border-line">
        <Section title="Details"><ul className="list-disc space-y-1 pl-5">{p.details.map((d) => <li key={d}>{d}</li>)}<li>Product code {p.id}</li></ul></Section>
        <Section title="Delivery" open>
          <label htmlFor="pdp-region" className="mb-1.5 block text-sm">See the delivery fee and time for your region</label>
          <RegionSelect id="pdp-region" />
          <div role="status">
            {zone && <p className="mt-3">{freeOver > 0 && p.price * quantity >= freeOver ? "Free delivery" : `${money(zone.fee)} delivery`} to {zone.name}{zone.estimate ? `, usually ${zone.estimate}` : ""}.</p>}
          </div>
          {freeOver > 0 && <p className="mt-2 text-sm text-ash">Free delivery on orders of {money(freeOver)} or more.</p>}
        </Section>
        {returnsPolicy && <Section title="Returns"><p className="whitespace-pre-line">{returnsPolicy}</p></Section>}
      </div>
    </div>
  );
}

function Section({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group/s border-b border-line">
      <summary className="flex items-center justify-between py-4 font-semibold">{title}<Plus size={18} strokeWidth={1.5} className="transition-transform duration-300 group-open/s:rotate-45" aria-hidden /></summary>
      <div className="pb-5 text-coal">{children}</div>
    </details>
  );
}
