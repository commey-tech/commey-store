"use client";

import { ArrowLeft, ArrowRight, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ProductImage } from "@/components/store/ProductImage";
import { type ProductInput, saveProduct } from "@/lib/admin-actions";
import { COLLECTIONS, COLOURS, GENDERS } from "@/lib/config";
import type { CategoryNode, Colour, FormState, Product } from "@/lib/types";
import { Card } from "./ui";

type SizeRow = { key: number; size: string; stock: string };
const PRESETS: Record<string, string[]> = {
  "S to XXL": ["S", "M", "L", "XL", "XXL"], "XS to XL": ["XS", "S", "M", "L", "XL"], "Shoes 36–41": ["36", "37", "38", "39", "40", "41"],
  "Shoes 40–45": ["40", "41", "42", "43", "44", "45"], "Waist 28–38": ["28", "30", "32", "34", "36", "38"], "One size": ["One Size"],
};

export function ProductForm({ product: p, tree }: { product: Product | null; tree: CategoryNode[] }) {
  const nextKey = useRef(p?.sizes.length ?? 0);
  const [images, setImages] = useState<string[]>(p?.images ?? []);
  const [sizes, setSizes] = useState<SizeRow[]>(p?.sizes.map((s, key) => ({ key, size: s.size, stock: String(s.stock) })) ?? []);
  const [colours, setColours] = useState<Colour[]>(p?.colours ?? []);
  const [custom, setCustom] = useState({ name: "", hex: "#8b7d6b" });
  const [link, setLink] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [state, setState] = useState<FormState>(null);
  const [pending, start] = useTransition();
  const errors = state?.fields ?? {};

  async function upload(files: FileList) {
    setUploading(true);
    setUploadError("");
    for (const file of files) {
      try {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/admin/upload", { method: "POST", body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setImages((all) => [...all, data.url]);
      } catch (e) {
        setUploadError(`${file.name}: ${e instanceof Error && e.message ? e.message : "upload failed."}`);
      }
    }
    setUploading(false);
  }
  const move = (i: number, by: number) => setImages((all) => { const next = [...all]; [next[i], next[i + by]] = [next[i + by], next[i]]; return next; });
  const addSizes = (names: string[]) => setSizes((rows) => [...rows, ...names.filter((n) => !rows.some((r) => r.size === n)).map((size) => ({ key: nextKey.current++, size, stock: "0" }))]);
  const toggleColour = (c: Colour) => setColours((all) => (all.some((x) => x.name === c.name) ? all.filter((x) => x.name !== c.name) : [...all, c]));

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    const input: ProductInput = {
      name: text("name"), description: text("description"), details: text("details").split("\n"), category: text("category"),
      collection: text("collection") || null, gender: text("gender") as Product["gender"], price: text("price"), compareAt: text("compareAt"),
      colours, images, sizes: sizes.map((s) => ({ size: s.size, stock: Math.max(0, parseInt(s.stock) || 0) })),
      featured: !!f.get("featured"), isNew: !!f.get("isNew"), bestSeller: !!f.get("bestSeller"), active: !!f.get("active"),
    };
    start(async () => {
      const result = await saveProduct(p?.id ?? null, input);
      setState(result);
      if (result?.fields) document.getElementById(`${Object.keys(result.fields)[0]}-error`)?.scrollIntoView({ block: "center" });
    });
  }
  const err = (k: string) => errors[k] && <p id={`${k}-error`} className="error" role="alert">{errors[k]}</p>;
  const small = "grid size-9 place-items-center bg-white/95 hover:bg-ink hover:text-white disabled:invisible";

  return (
    <form onSubmit={submit} noValidate className="grid items-start gap-4 xl:grid-cols-[1fr_20rem]">
      <div className="space-y-4">
        <Card title="Description">
          <div className="space-y-4">
            <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" defaultValue={p?.name} className="field" aria-invalid={!!errors.name} />{err("name")}</div>
            <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={4} defaultValue={p?.description} className="field" aria-invalid={!!errors.description} />{err("description")}</div>
            <div><label className="label" htmlFor="details">Details, one per line</label><textarea id="details" name="details" rows={4} defaultValue={p?.details.join("\n")} className="field" />{err("details")}</div>
          </div>
        </Card>
        <Card title="Images">
          <p className="mb-4 text-sm text-ash">The first image is the main one; the second appears when a shopper hovers. Portrait photographs (4:5) of at least 1200 × 1500 pixels look best.</p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((src, i) => (
              <li key={src} className="relative aspect-4/5 overflow-hidden bg-bone">
                <ProductImage src={src} alt={`Image ${i + 1}`} sizes="200px" />
                <span className="absolute inset-x-0 bottom-0 flex justify-between">
                  <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move image ${i + 1} earlier`}><ArrowLeft size={16} /></button>
                  <button type="button" className={`${small} text-alert`} onClick={() => setImages((all) => all.filter((x) => x !== src))} aria-label={`Remove image ${i + 1}`}><Trash2 size={16} /></button>
                  <button type="button" className={small} disabled={i === images.length - 1} onClick={() => move(i, 1)} aria-label={`Move image ${i + 1} later`}><ArrowRight size={16} /></button>
                </span>
              </li>
            ))}
            <li className="aspect-4/5">
              <label className="grid h-full place-content-center justify-items-center gap-2 border border-dashed border-[#a9a498] p-3 text-center text-sm hover:border-ink has-focus-visible:outline-2">
                <Upload size={20} strokeWidth={1.5} aria-hidden />{uploading ? "Uploading…" : "Upload images"}
                <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" disabled={uploading} onChange={(e) => { if (e.target.files?.length) void upload(e.target.files); e.target.value = ""; }} />
              </label>
            </li>
          </ul>
          {uploadError && <p className="error" role="alert">{uploadError}</p>}
          <div className="mt-4 flex gap-2">
            <input value={link} onChange={(e) => setLink(e.target.value)} type="url" aria-label="Image address" placeholder="Or paste an image address (https://…)" className="field min-h-10" />
            <button type="button" className="btn btn-line btn-sm" onClick={() => { const v = link.trim(); if (v && !images.includes(v)) setImages([...images, v]); setLink(""); }}>Add</button>
          </div>
          {err("images")}
        </Card>
        <Card title="Sizes and stock">
          <div className="mb-4 flex flex-wrap gap-2">{Object.entries(PRESETS).map(([label, names]) => <button key={label} type="button" className="btn btn-line btn-sm" onClick={() => addSizes(names)}>{label}</button>)}</div>
          {sizes.length > 0 && (
            <ul className="max-w-md space-y-2">
              <li className="grid grid-cols-[1fr_1fr_2.5rem] gap-2 text-sm font-semibold"><span>Size</span><span>In stock</span></li>
              {sizes.map((s) => {
                const set = (change: Partial<SizeRow>) => setSizes((rows) => rows.map((r) => (r.key === s.key ? { ...r, ...change } : r)));
                return (
                  <li key={s.key} className="grid grid-cols-[1fr_1fr_2.5rem] gap-2">
                    <input value={s.size} onChange={(e) => set({ size: e.target.value })} aria-label="Size name" className="field min-h-10" />
                    <input value={s.stock} onChange={(e) => set({ stock: e.target.value })} type="number" min={0} inputMode="numeric" aria-label={`Stock for ${s.size || "size"}`} className="field min-h-10" />
                    <button type="button" className="grid place-items-center text-alert" onClick={() => setSizes((rows) => rows.filter((r) => r.key !== s.key))} aria-label={`Remove size ${s.size}`}><Trash2 size={16} /></button>
                  </li>
                );
              })}
            </ul>
          )}
          <button type="button" className="mt-3 text-sm underline underline-offset-4" onClick={() => setSizes((rows) => [...rows, { key: nextKey.current++, size: "", stock: "0" }])}>Add another size</button>
          {err("sizes")}
        </Card>
        <Card title="Colours">
          <div className="flex flex-wrap gap-2">
            {[...Object.entries(COLOURS).map(([name, hex]) => ({ name, hex })), ...colours.filter((c) => !COLOURS[c.name])].map((c) => {
              const on = colours.some((x) => x.name === c.name);
              return <button key={c.name} type="button" aria-pressed={on} onClick={() => toggleColour(c)} className={`flex min-h-10 items-center gap-2 border px-3 text-sm ${on ? "border-ink bg-ink text-white" : "border-line"}`}><span className="swatch size-4" style={{ background: c.hex }} />{c.name}</button>;
            })}
          </div>
          <div className="mt-4 flex max-w-md gap-2">
            <input type="color" value={custom.hex} onChange={(e) => setCustom({ ...custom, hex: e.target.value })} aria-label="Custom colour" className="h-10 w-12 shrink-0 border border-line bg-white p-1" />
            <input value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} aria-label="Custom colour name" placeholder="Another colour name" className="field min-h-10" />
            <button type="button" className="btn btn-line btn-sm" onClick={() => { const name = custom.name.trim(); if (name && !colours.some((c) => c.name === name)) setColours([...colours, { name, hex: custom.hex }]); setCustom({ ...custom, name: "" }); }}>Add</button>
          </div>
          {err("colours")}
        </Card>
      </div>

      <div className="space-y-4 xl:sticky xl:top-6">
        <Card title="Price">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="price">Price (GH₵)</label><input id="price" name="price" inputMode="decimal" defaultValue={p ? p.price / 100 : ""} className="field" aria-invalid={!!errors.price} /></div>
            <div><label className="label" htmlFor="compareAt">Original (GH₵)</label><input id="compareAt" name="compareAt" inputMode="decimal" defaultValue={p?.compareAt ? p.compareAt / 100 : ""} className="field" aria-invalid={!!errors.compareAt} /></div>
          </div>
          <p className="mt-2 text-sm text-ash">Fill in the original price only for a genuine reduction. It puts the piece in Sale.</p>
          {err("price")}{err("compareAt")}
        </Card>
        <Card title="Where it appears">
          <div className="space-y-4">
            <div><label className="label" htmlFor="category">Category</label>
              <select id="category" name="category" defaultValue={p?.category ?? ""} className="field" aria-invalid={!!errors.category}>
                <option value="" disabled>Choose…</option>
                {tree.map((d) => <optgroup key={d.slug} label={d.name}>{flatten(d).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</optgroup>)}
              </select>{err("category")}</div>
            <div><label className="label" htmlFor="gender">For</label><select id="gender" name="gender" defaultValue={p?.gender ?? "unisex"} className="field">{GENDERS.map((g) => <option key={g} value={g}>{g === "unisex" ? "Men and women" : g === "men" ? "Men" : "Women"}</option>)}</select></div>
            <div><label className="label" htmlFor="collection">Collection</label><select id="collection" name="collection" defaultValue={p?.collection ?? ""} className="field"><option value="">None</option>{COLLECTIONS.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>{err("collection")}</div>
            <div className="space-y-2">
              {([["active", "Visible in the store", p?.active ?? true], ["isNew", "New arrival", p?.isNew ?? true], ["bestSeller", "Best seller", p?.bestSeller], ["featured", "Featured", p?.featured]] as const).map(([k, label, on]) => (
                <label key={k} className="flex items-center gap-2.5"><input type="checkbox" name={k} defaultChecked={!!on} className="size-4.5 accent-ink" />{label}</label>
              ))}
            </div>
          </div>
        </Card>
        {state?.error && <p className="bg-white p-4 text-alert" role="alert">{state.error}</p>}
        <div className="grid gap-2"><button className="btn" disabled={pending || uploading}>{pending ? "Saving…" : "Save product"}</button><Link href="/admin/products" className="btn btn-line">Cancel</Link></div>
      </div>
    </form>
  );
}

/** Products belong to the deepest categories; branches are only listed when they have nothing beneath them. */
function flatten(node: CategoryNode): CategoryNode[] {
  return node.children.length ? node.children.flatMap(flatten) : [node];
}
