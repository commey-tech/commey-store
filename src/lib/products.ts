import "server-only";
import type { SQLInputValue } from "node:sqlite";
import { COLLECTIONS, type Gender } from "./config";
import { all, get } from "./db";
import type { Category, CategoryNode, Product } from "./types";

type Row = {
  id: string; slug: string; name: string; description: string; details: string; category: string;
  category_name: string; collection: string | null; gender: Gender; price: number; compare_at: number | null;
  colours: string; images: string; sizes: string; featured: number; is_new: number; best_seller: number;
  active: number; created_at: string;
};

const SELECT = `
  SELECT p.*, c.name AS category_name,
    (SELECT json_group_array(json_object('size', s.size, 'stock', s.stock))
       FROM (SELECT size, stock FROM product_sizes WHERE product_id = p.id ORDER BY position) s) AS sizes
  FROM products p JOIN categories c ON c.slug = p.category`;

function toProduct(r: Row): Product {
  const sizes = JSON.parse(r.sizes) as Product["sizes"];
  return {
    id: r.id, slug: r.slug, name: r.name, description: r.description, details: JSON.parse(r.details),
    category: r.category, categoryName: r.category_name, collection: r.collection, gender: r.gender,
    price: r.price, compareAt: r.compare_at, colours: JSON.parse(r.colours), images: JSON.parse(r.images),
    sizes, stock: sizes.reduce((n, s) => n + s.stock, 0), featured: !!r.featured, isNew: !!r.is_new,
    bestSeller: !!r.best_seller, active: !!r.active, createdAt: r.created_at,
  };
}

/* ---------- Categories ---------- */

export function getCategories(): Category[] {
  return all<Category>("SELECT * FROM categories ORDER BY position, name");
}

export function getCategoryTree(): CategoryNode[] {
  const rows = getCategories();
  const build = (parent: string | null): CategoryNode[] =>
    rows.filter((c) => c.parent === parent).map((c) => ({ ...c, children: build(c.slug) }));
  return build(null);
}

/** A category plus everything beneath it. */
const DESCENDANTS = `WITH RECURSIVE tree(slug) AS (
  SELECT slug FROM categories WHERE slug = ?
  UNION SELECT c.slug FROM categories c JOIN tree t ON c.parent = t.slug) SELECT slug FROM tree`;

/* ---------- Product listing ---------- */

export const SORTS = {
  popular: "Most popular",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
} as const;
export type Sort = keyof typeof SORTS;

/** Popularity is real units ordered; hand-picked best sellers break ties while the store is young. */
const SOLD = `(SELECT COALESCE(SUM(i.quantity), 0) FROM order_items i JOIN orders o ON o.id = i.order_id
  WHERE i.product_id = p.id AND o.status <> 'cancelled')`;
const ORDER: Record<Sort, string> = {
  popular: `${SOLD} DESC, p.best_seller DESC, p.featured DESC, p.created_at DESC`,
  newest: "p.is_new DESC, p.created_at DESC",
  "price-asc": "p.price ASC, p.name",
  "price-desc": "p.price DESC, p.name",
};

export type Query = {
  scope?: Scope;
  q?: string;
  categories?: string[];
  sizes?: string[];
  colours?: string[];
  min?: number;
  max?: number;
  inStock?: boolean;
  sort?: Sort;
};

function where(query: Query): { sql: string; params: SQLInputValue[] } {
  const clauses = ["p.active = 1"];
  const params: SQLInputValue[] = [];
  const list = (values: string[]) => values.map(() => "?").join(",");
  const { scope } = query;

  if (scope?.kind === "category") {
    clauses.push(`p.category IN (${DESCENDANTS})`);
    params.push(scope.slug);
  } else if (scope?.kind === "gender") {
    clauses.push("p.gender IN (?, 'unisex')");
    params.push(scope.slug);
  } else if (scope?.kind === "collection") {
    clauses.push("p.collection = ?");
    params.push(scope.slug);
  } else if (scope?.kind === "new") clauses.push("p.is_new = 1");
  else if (scope?.kind === "best") clauses.push("p.best_seller = 1");
  else if (scope?.kind === "sale") clauses.push("p.compare_at IS NOT NULL");

  for (const word of (query.q ?? "").toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6)) {
    // Match singular and plural alike ("hoodies" finds "hoodie").
    const stem = word.length > 3 ? word.replace(/s$/, "") : word;
    const like = `%${stem.replace(/[\\%_]/g, "\\$&")}%`;
    clauses.push(`(lower(p.name || ' ' || c.name || ' ' || COALESCE(p.collection, '') || ' ' || p.colours || ' '
      || COALESCE((SELECT g.name || ' ' || COALESCE(g.parent, '') FROM categories g WHERE g.slug = c.parent), ''))
      LIKE ? ESCAPE '\\')`);
    params.push(like);
  }
  if (query.categories?.length) {
    clauses.push(`p.category IN (${list(query.categories)})`);
    params.push(...query.categories);
  }
  if (query.sizes?.length) {
    clauses.push(`EXISTS (SELECT 1 FROM product_sizes s WHERE s.product_id = p.id AND s.stock > 0 AND s.size IN (${list(query.sizes)}))`);
    params.push(...query.sizes);
  }
  if (query.colours?.length) {
    clauses.push(`EXISTS (SELECT 1 FROM json_each(p.colours) j WHERE json_extract(j.value, '$.name') IN (${list(query.colours)}))`);
    params.push(...query.colours);
  }
  if (query.min != null) { clauses.push("p.price >= ?"); params.push(query.min); }
  if (query.max != null) { clauses.push("p.price <= ?"); params.push(query.max); }
  if (query.inStock) clauses.push("EXISTS (SELECT 1 FROM product_sizes s WHERE s.product_id = p.id AND s.stock > 0)");
  return { sql: `WHERE ${clauses.join(" AND ")}`, params };
}

export function listProducts(query: Query = {}, limit = 24, offset = 0): Product[] {
  const w = where(query);
  return all<Row>(`${SELECT} ${w.sql} ORDER BY ${ORDER[query.sort ?? "popular"]} LIMIT ? OFFSET ?`, ...w.params, limit, offset).map(toProduct);
}

export function countProducts(query: Query = {}): number {
  const w = where(query);
  return get<{ n: number }>(`SELECT COUNT(*) AS n FROM products p JOIN categories c ON c.slug = p.category ${w.sql}`, ...w.params)!.n;
}

/** Filter options that actually exist within the current page's products. */
export function getFacets(query: Pick<Query, "scope" | "q">) {
  const w = where(query);
  const from = `FROM products p JOIN categories c ON c.slug = p.category`;
  const sizes = all<{ size: string }>(
    `SELECT s.size, MIN(s.position) AS pos ${from} JOIN product_sizes s ON s.product_id = p.id ${w.sql} GROUP BY s.size`, ...w.params,
  ).map((r) => r.size);
  const letters = ["XS", "S", "M", "L", "XL", "XXL"];
  const rank = (s: string) => (letters.includes(s) ? letters.indexOf(s) : s === "One Size" ? 999 : 10 + (parseInt(s) || 900));
  return {
    categories: all<{ slug: string; name: string; n: number }>(
      `SELECT c.slug, c.name, COUNT(*) AS n ${from} ${w.sql} GROUP BY c.slug ORDER BY c.name`, ...w.params),
    sizes: sizes.sort((a, b) => rank(a) - rank(b)),
    colours: all<{ name: string; hex: string }>(
      `SELECT json_extract(j.value, '$.name') AS name, json_extract(j.value, '$.hex') AS hex
       ${from}, json_each(p.colours) j ${w.sql} GROUP BY 1 ORDER BY 1`, ...w.params),
    price: get<{ min: number | null; max: number | null }>(`SELECT MIN(p.price) AS min, MAX(p.price) AS max ${from} ${w.sql}`, ...w.params)!,
  };
}

/* ---------- Scopes: what a /shop/<slug> address means ---------- */

export type Scope =
  | { kind: "category" | "collection"; slug: string; title: string; line?: string; parent?: string | null }
  | { kind: "gender"; slug: "men" | "women"; title: string; line?: string }
  | { kind: "new" | "best" | "sale"; slug: string; title: string; line?: string };

export function resolveScope(slug: string): Scope | null {
  switch (slug) {
    case "men": return { kind: "gender", slug, title: "Men" };
    case "women": return { kind: "gender", slug, title: "Women" };
    case "new-arrivals": return { kind: "new", slug, title: "New Arrivals", line: "The latest pieces to land in the store." };
    case "best-sellers": return { kind: "best", slug, title: "Best Sellers", line: "The ones we keep having to refold." };
    case "sale": return { kind: "sale", slug, title: "Sale", line: "Marked down while sizes last." };
  }
  const collection = COLLECTIONS.find((c) => c.slug === slug);
  if (collection) return { kind: "collection", slug, title: collection.name, line: collection.line };
  const category = get<Category>("SELECT * FROM categories WHERE slug = ?", slug);
  return category ? { kind: "category", slug, title: category.name, parent: category.parent } : null;
}

/* ---------- Single products ---------- */

export function getProductBySlug(slug: string): Product | null {
  const row = get<Row>(`${SELECT} WHERE p.slug = ? AND p.active = 1`, slug);
  return row ? toProduct(row) : null;
}

export function getProductsByIds(ids: string[]): Product[] {
  if (!ids.length) return [];
  return all<Row>(`${SELECT} WHERE p.active = 1 AND p.id IN (${ids.map(() => "?").join(",")})`, ...ids).map(toProduct);
}

export function getRelated(product: Product, limit = 4): Product[] {
  return all<Row>(
    `${SELECT} WHERE p.active = 1 AND p.id <> ? AND (p.gender = ? OR p.gender = 'unisex' OR ? = 'unisex')
     ORDER BY (p.category = ?) DESC, (p.collection IS NOT NULL AND p.collection = ?) DESC,
       (c.parent = (SELECT parent FROM categories WHERE slug = ?)) DESC, p.featured DESC, p.created_at DESC LIMIT ?`,
    product.id, product.gender, product.gender, product.category, product.collection, product.category, limit,
  ).map(toProduct);
}

/** Featured pieces, then popular ones; `exclude` avoids repeating items already on the page. */
export function getFeatured(limit: number, exclude: string[] = []): Product[] {
  const not = exclude.length ? `AND p.id NOT IN (${exclude.map(() => "?").join(",")})` : "";
  return all<Row>(
    `${SELECT} WHERE p.active = 1 ${not} ORDER BY ${SOLD} DESC, p.featured DESC, p.created_at DESC LIMIT ?`, ...exclude, limit,
  ).map(toProduct);
}

/* ---------- Admin ---------- */

export function adminListProducts(q = ""): Product[] {
  const like = `%${q.toLowerCase()}%`;
  return all<Row>(`${SELECT} WHERE lower(p.name || ' ' || p.id || ' ' || c.name) LIKE ? ORDER BY p.created_at DESC`, like).map(toProduct);
}
export function adminGetProduct(id: string): Product | null {
  const row = get<Row>(`${SELECT} WHERE p.id = ?`, id);
  return row ? toProduct(row) : null;
}
