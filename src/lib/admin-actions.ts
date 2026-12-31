"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "./auth";
import { COLLECTIONS, GENDERS } from "./config";
import { all, get, run, transaction } from "./db";
import { slugify } from "./format";
import { OrderError, setOrderStatus, setPaymentStatus } from "./orders";
import type { FormState, OrderStatus, PaymentStatus } from "./types";

const refresh = () => revalidatePath("/", "layout");

const cedis = (message: string) =>
  z.union([z.string(), z.number()]).transform((v, ctx) => {
    const n = Number(v);
    if (String(v).trim() === "" || !Number.isFinite(n) || n < 0 || n > 1_000_000) {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    }
    return Math.round(n * 100);
  });

const imageUrl = z.string().max(600).refine(
  (u) => /^\/uploads\/[\w-]+\.(jpg|png|webp|avif)$/.test(u) || /^https:\/\/[^\s"'<>]+$/.test(u),
  "Images must be uploaded here or start with https://");

const productSchema = z.object({
  name: z.string().trim().min(2, "Enter a product name.").max(120),
  description: z.string().trim().min(10, "Write at least a sentence of description.").max(3000),
  details: z.array(z.string().trim().max(200)).max(20).transform((d) => d.filter(Boolean)),
  category: z.string().min(1, "Choose a category."),
  collection: z.string().nullable(),
  gender: z.enum(GENDERS),
  price: cedis("Enter a price in cedis."),
  compareAt: z.union([z.literal(""), cedis("Enter a valid original price.")]).transform((v) => (v === "" ? null : v)),
  colours: z.array(z.object({ name: z.string().trim().min(1).max(40), hex: z.string().regex(/^(#[0-9a-f]{6}|conic-gradient\([#\w,]+\))$/i) }))
    .min(1, "Add at least one colour.").max(12),
  images: z.array(imageUrl).min(1, "Add at least one image.").max(10),
  sizes: z.array(z.object({ size: z.string().trim().min(1, "Every size needs a name.").max(40), stock: z.number().int().min(0).max(100_000) }))
    .min(1, "Add at least one size. Use “One Size” if it does not vary.").max(30),
  featured: z.boolean(), isNew: z.boolean(), bestSeller: z.boolean(), active: z.boolean(),
});
export type ProductInput = z.input<typeof productSchema>;

export async function saveProduct(id: string | null, input: ProductInput): Promise<FormState> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return { fields, error: "Please fix the highlighted fields." };
  }
  const p = parsed.data;
  if (p.compareAt !== null && p.compareAt <= p.price) return { fields: { compareAt: "The original price must be higher than the current price." }, error: "Please fix the highlighted fields." };
  if (new Set(p.sizes.map((s) => s.size)).size !== p.sizes.length) return { fields: { sizes: "Two sizes have the same name." }, error: "Please fix the highlighted fields." };
  if (new Set(p.colours.map((c) => c.name)).size !== p.colours.length) return { fields: { colours: "Two colours have the same name." }, error: "Please fix the highlighted fields." };
  if (!get("SELECT 1 FROM categories WHERE slug = ?", p.category)) return { fields: { category: "Choose a category." } };
  if (p.collection && !COLLECTIONS.some((c) => c.slug === p.collection)) return { fields: { collection: "Choose a collection from the list." } };

  transaction(() => {
    const now = new Date().toISOString();
    const productId = id ?? nextProductId();
    const values = [
      p.name, p.description, JSON.stringify(p.details), p.category, p.collection || null, p.gender, p.price, p.compareAt,
      JSON.stringify(p.colours), JSON.stringify(p.images), +p.featured, +p.isNew, +p.bestSeller, +p.active, now,
    ];
    if (id) {
      // The web address stays the same when a product is renamed, so shared links keep working.
      run(`UPDATE products SET name=?, description=?, details=?, category=?, collection=?, gender=?, price=?, compare_at=?,
            colours=?, images=?, featured=?, is_new=?, best_seller=?, active=?, updated_at=? WHERE id=?`, ...values, id);
      run("DELETE FROM product_sizes WHERE product_id = ?", id);
    } else {
      run(`INSERT INTO products (name, description, details, category, collection, gender, price, compare_at, colours, images,
            featured, is_new, best_seller, active, updated_at, created_at, slug, id) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        ...values, now, uniqueSlug(p.name), productId);
    }
    p.sizes.forEach((s, i) => run("INSERT INTO product_sizes (product_id, size, stock, position) VALUES (?, ?, ?, ?)", productId, s.size, s.stock, i));
  });
  refresh();
  redirect("/admin/products?saved=1");
}

function nextProductId(): string {
  const max = get<{ n: number | null }>("SELECT MAX(CAST(substr(id, 4) AS INTEGER)) AS n FROM products")?.n ?? 0;
  // Order history keeps old ids, so never hand out one that has already been sold.
  const sold = get<{ n: number | null }>("SELECT MAX(CAST(substr(product_id, 4) AS INTEGER)) AS n FROM order_items")?.n ?? 0;
  return `CS-${String(Math.max(max, sold) + 1).padStart(4, "0")}`;
}
function uniqueSlug(name: string): string {
  const base = slugify(name) || "product";
  let slug = base;
  for (let i = 2; get("SELECT 1 FROM products WHERE slug = ?", slug); i++) slug = `${base}-${i}`;
  return slug;
}

export async function deleteProduct(form: FormData) {
  await requireAdmin();
  run("DELETE FROM products WHERE id = ?", String(form.get("id")));
  refresh();
  redirect("/admin/products?deleted=1");
}

/* ---------- Categories ---------- */

const RESERVED = new Set(["men", "women", "new-arrivals", "best-sellers", "sale", ...COLLECTIONS.map((c) => c.slug)]);

export async function saveCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "");
  const name = String(form.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 60) return { error: "Category names need 2 to 60 characters." };
  if (slug) {
    run("UPDATE categories SET name = ? WHERE slug = ?", name, slug);
  } else {
    const parent = String(form.get("parent") ?? "") || null;
    const next = slugify(name);
    if (!next || RESERVED.has(next) || get("SELECT 1 FROM categories WHERE slug = ?", next)) return { error: "That name is already in use." };
    if (parent) {
      const row = get<{ parent: string | null }>("SELECT parent FROM categories WHERE slug = ?", parent);
      if (!row) return { error: "Choose where the category belongs." };
      if (row.parent && get("SELECT 1 FROM categories WHERE slug = ? AND parent IS NOT NULL", row.parent)) return { error: "Categories can be three levels deep at most." };
    }
    const pos = get<{ n: number }>("SELECT COALESCE(MAX(position), 0) + 1 AS n FROM categories WHERE parent IS ?", parent)!.n;
    run("INSERT INTO categories (slug, name, parent, position) VALUES (?, ?, ?, ?)", next, name, parent, pos);
  }
  refresh();
  return { ok: true };
}

export async function deleteCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = String(form.get("slug"));
  if (get("SELECT 1 FROM products WHERE category = ?", slug)) return { error: "Move or delete the products in this category first." };
  if (get("SELECT 1 FROM categories WHERE parent = ?", slug)) return { error: "Delete the categories inside this one first." };
  run("DELETE FROM categories WHERE slug = ?", slug);
  refresh();
  return { ok: true };
}

/* ---------- Orders ---------- */

const STATUSES: OrderStatus[] = ["new", "processing", "shipped", "delivered", "cancelled"];
const PAYMENTS: PaymentStatus[] = ["unpaid", "paid", "refunded"];

export async function updateOrder(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id"));
  const status = form.get("status") as OrderStatus;
  const payment = form.get("payment_status") as PaymentStatus;
  if (!STATUSES.includes(status) || !PAYMENTS.includes(payment)) return { error: "Choose a valid status." };
  try {
    setOrderStatus(id, status);
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    throw error;
  }
  setPaymentStatus(id, payment);
  refresh();
  return { ok: true };
}

/* ---------- Settings ---------- */

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const free = Number(form.get("free_delivery_over") || 0);
  if (!Number.isFinite(free) || free < 0) return { error: "Enter a valid free-delivery amount, or 0 to turn it off." };
  const mail = String(form.get("contact_email") ?? "").trim();
  if (mail && !z.email().safeParse(mail).success) return { error: "Enter a valid contact email, or leave it blank." };

  const zones = all<{ id: string }>("SELECT id FROM delivery_zones");
  const updates: [number, string, number, string][] = [];
  for (const { id } of zones) {
    const fee = Number(form.get(`fee_${id}`));
    const estimate = String(form.get(`estimate_${id}`) ?? "").trim().slice(0, 60);
    if (!Number.isFinite(fee) || fee < 0 || String(form.get(`fee_${id}`)).trim() === "") return { error: "Every region needs a delivery fee (0 is fine)." };
    updates.push([Math.round(fee * 100), estimate, form.get(`active_${id}`) ? 1 : 0, id]);
  }
  transaction(() => {
    const set = (key: string, value: string) => run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", key, value);
    set("free_delivery_over", String(Math.round(free * 100)));
    set("announcement", String(form.get("announcement") ?? "").trim().slice(0, 160));
    set("contact_email", mail);
    set("contact_phone", String(form.get("contact_phone") ?? "").trim().slice(0, 40));
    set("returns_policy", String(form.get("returns_policy") ?? "").trim().slice(0, 4000));
    for (const u of updates) run("UPDATE delivery_zones SET fee = ?, estimate = ?, active = ? WHERE id = ?", ...u);
  });
  refresh();
  return { ok: true };
}

export async function toggleMessage(form: FormData) {
  await requireAdmin();
  run("UPDATE messages SET handled = 1 - handled WHERE id = ?", Number(form.get("id")));
  refresh();
}
