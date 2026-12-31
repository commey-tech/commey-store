"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { money } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { type ResolvedLine, useStore } from "./StoreProvider";

export function Quantity({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  const b = "grid size-10 place-items-center transition-colors enabled:hover:bg-bone disabled:text-ash/50";
  return (
    <div className="inline-flex items-center border border-line" role="group" aria-label={label}>
      <button type="button" className={b} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity"><Minus size={14} aria-hidden /></button>
      <output className="w-8 text-center tabular-nums">{value}</output>
      <button type="button" className={b} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity"><Plus size={14} aria-hidden /></button>
    </div>
  );
}

export function BagLine({ line, large }: { line: ResolvedLine; large?: boolean }) {
  const { setQuantity, remove } = useStore();
  const { product: p, available, quantity } = line;
  if (!p) {
    return (
      <li className="flex items-center justify-between gap-4 border-b border-line py-5">
        <p>An item in your bag is no longer sold.</p>
        <button type="button" className="link shrink-0 text-sm" onClick={() => remove(line.key)}>Remove</button>
      </li>
    );
  }
  const issue = available === 0 ? "Sold out in this option. Remove it to continue." : available < quantity ? `Only ${available} left. Please lower the quantity.` : null;
  return (
    <li className="flex gap-4 border-b border-line py-5">
      <Link href={`/product/${p.slug}`} className={`relative aspect-4/5 shrink-0 self-start overflow-hidden bg-bone ${large ? "w-24 sm:w-36" : "w-24"}`}>
        <ProductImage src={p.images[0]} alt={p.name} sizes="150px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <Link href={`/product/${p.slug}`} className="leading-snug font-semibold">{p.name}</Link>
          <p className="shrink-0 font-semibold tabular-nums">{money(p.price * quantity)}</p>
        </div>
        <p className="mt-0.5 text-sm text-ash">{line.colour}, {line.size === "One Size" ? "one size" : `size ${line.size}`}</p>
        {quantity > 1 && <p className="text-sm text-ash tabular-nums">{money(p.price)} each</p>}
        {issue && <p className="error" role="alert">{issue}</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <Quantity value={quantity} max={Math.min(10, available)} onChange={(n) => setQuantity(line.key, n)} label={`Quantity of ${p.name}`} />
          <button type="button" className="link text-sm" onClick={() => remove(line.key)} aria-label={`Remove ${p.name}`}>Remove</button>
        </div>
      </div>
    </li>
  );
}

export function RegionSelect({ id = "region", name, invalid }: { id?: string; name?: string; invalid?: boolean }) {
  const { zones, zone, setZone } = useStore();
  return (
    <select id={id} name={name} className="field" value={zone?.id ?? ""} onChange={(e) => setZone(e.target.value)} aria-invalid={invalid} aria-describedby={invalid ? `${id}-error` : undefined}>
      <option value="" disabled>Choose your region</option>
      {zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
    </select>
  );
}

export function Totals() {
  const { subtotal, fee, zone, freeOver } = useStore();
  return (
    <dl className="space-y-2 tabular-nums">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
      <div className="flex justify-between gap-4"><dt>Delivery{zone ? ` to ${zone.name}` : ""}</dt><dd>{fee === null ? "Choose a region" : fee === 0 ? "Free" : money(fee)}</dd></div>
      <div className="title flex justify-between border-t border-line pt-3 text-lg"><dt>Total</dt><dd>{money(subtotal + (fee ?? 0))}</dd></div>
      {freeOver > 0 && subtotal > 0 && subtotal < freeOver && <p className="text-sm text-ash">Spend {money(freeOver - subtotal)} more for free delivery.</p>}
    </dl>
  );
}

export function LoadFailed() {
  const { retry } = useStore();
  return (
    <div className="py-10" role="alert">
      <p>We could not load your saved items. Check your connection and try again.</p>
      <button type="button" className="btn btn-line btn-sm mt-4" onClick={retry}>Try again</button>
    </div>
  );
}
