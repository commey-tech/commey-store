"use client";

import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useId, useState, useTransition } from "react";
import { Sheet, SheetHeader } from "./Sheet";

type Facets = {
  categories: { slug: string; name: string; n: number }[];
  sizes: string[];
  colours: { name: string; hex: string }[];
  price: { min: number | null; max: number | null };
};
type Props = { facets: Facets; total: number; sort: string; sorts: Record<string, string>; active: number };

export function Filters({ facets, total, sort, sorts, active }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const sortId = useId();

  const go = (change: Record<string, string>) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [k, v] of Object.entries(change)) if (v) next.set(k, v); else next.delete(k);
    start(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
  };
  const list = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
  const toggle = (key: string, value: string) => {
    const now = list(key);
    go({ [key]: (now.includes(value) ? now.filter((x) => x !== value) : [...now, value]).join(",") });
  };
  const count = `${total} ${total === 1 ? "piece" : "pieces"}`;

  const panel = (
    <div className={pending ? "opacity-60 transition-opacity" : "transition-opacity"} aria-busy={pending}>
      {facets.categories.length > 1 && (
        <Group title="Category">
          <ul className="max-h-72 overflow-y-auto pr-2">
            {facets.categories.map((c) => (
              <li key={c.slug}><Tick checked={list("category").includes(c.slug)} onChange={() => toggle("category", c.slug)}>{c.name}<span className="ml-auto text-sm text-ash tabular-nums">{c.n}</span></Tick></li>
            ))}
          </ul>
        </Group>
      )}
      {facets.sizes.length > 1 && (
        <Group title="Size">
          <div className="grid grid-cols-4 gap-1 lg:grid-cols-3">
            {facets.sizes.map((s) => {
              const on = list("size").includes(s);
              return <button key={s} type="button" aria-pressed={on} onClick={() => toggle("size", s)} className={`min-h-10 border px-1 text-sm transition-colors ${on ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}>{s}</button>;
            })}
          </div>
        </Group>
      )}
      {facets.colours.length > 1 && (
        <Group title="Colour">
          <ul>
            {facets.colours.map((c) => (
              <li key={c.name}><Tick checked={list("colour").includes(c.name)} onChange={() => toggle("colour", c.name)}><span className="swatch size-4" style={{ background: c.hex }} />{c.name}</Tick></li>
            ))}
          </ul>
        </Group>
      )}
      {facets.price.max != null && (
        <Group title="Price">
          <form key={`${params.get("min")}-${params.get("max")}`} className="flex items-end gap-2" onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            let [min, max] = [String(f.get("min")).trim(), String(f.get("max")).trim()];
            if (min && max && Number(min) > Number(max)) [min, max] = [max, min];
            go({ min, max });
          }}>
            {(["min", "max"] as const).map((k) => (
              <label key={k} className="min-w-0 flex-1 text-sm">{k === "min" ? "From" : "To"} (GH₵)
                <input name={k} inputMode="numeric" pattern="[0-9]{1,7}" title="Whole cedis, numbers only" defaultValue={params.get(k) ?? ""} placeholder={String(k === "min" ? Math.floor(facets.price.min! / 100) : Math.ceil(facets.price.max! / 100))} className="field mt-1 min-h-10 px-2" />
              </label>
            ))}
            <button className="btn btn-sm px-3!">Go</button>
          </form>
        </Group>
      )}
      <div className="py-4"><Tick checked={params.get("stock") === "1"} onChange={() => go({ stock: params.get("stock") === "1" ? "" : "1" })}>In stock only</Tick></div>
    </div>
  );

  const sorter = (
    <div className="relative">
      <label htmlFor={sortId} className="sr-only">Sort by</label>
      <select id={sortId} value={sort} onChange={(e) => go({ sort: e.target.value })} className="h-11 w-full appearance-none border border-line bg-white pr-9 pl-3 text-sm font-medium hover:border-ink">
        {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute top-3.5 right-3" aria-hidden />
    </div>
  );

  return (
    <>
      <div className="sticky top-16 z-20 -mx-[clamp(1rem,3.2vw,3rem)] mb-6 grid grid-cols-2 gap-2 border-b border-line bg-white px-[clamp(1rem,3.2vw,3rem)] py-3 lg:hidden">
        <button type="button" className="flex h-11 items-center justify-center gap-2 border border-line text-sm font-medium hover:border-ink" onClick={() => setOpen(true)}><SlidersHorizontal size={16} aria-hidden />Filter{active ? ` (${active})` : ""}</button>
        {sorter}
      </div>
      <Sheet open={open} onClose={close} side="left" label="Filters" closeOnNavigate={false} className="open:flex flex-col">
        <SheetHeader title="Filter" onClose={close} />
        <div className="flex-1 overflow-y-auto px-5">{open && panel}</div>
        <div className="border-t border-line p-5"><button type="button" className="btn w-full" onClick={close}>Show {count}</button></div>
      </Sheet>
      <aside aria-label="Filters" className="max-lg:hidden">
        <p className="mb-3 text-sm text-ash" role="status">{count}</p>
        {sorter}
        <div className="mt-4">{panel}</div>
      </aside>
      <p className="mb-4 text-sm text-ash lg:hidden">{count}</p>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group/f border-b border-line">
      <summary className="flex items-center justify-between py-4 font-semibold">{title}<ChevronDown size={16} strokeWidth={1.5} className="transition-transform group-open/f:rotate-180" aria-hidden /></summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

function Tick({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-9 items-center gap-2.5 hover:underline hover:underline-offset-4">
      <span className="relative grid size-4.5 shrink-0 place-items-center">
        <input type="checkbox" checked={checked} onChange={onChange} className="peer size-full appearance-none border border-[#a9a498] checked:border-ink checked:bg-ink" />
        <Check size={13} strokeWidth={2.5} className="pointer-events-none absolute text-white opacity-0 peer-checked:opacity-100" aria-hidden />
      </span>
      {children}
    </label>
  );
}
