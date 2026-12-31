import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { slugify } from "./format.ts";
import { SCHEMA } from "./schema.ts";
import { CATEGORY_TREE, colourList, DEFAULT_STOCK, PRODUCTS, SETTINGS, ZONES } from "./seed-data.ts";

export function databasePath(): string {
  return path.resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH || "data/commey.db");
}

/** Opens the database, creating tables and the starter catalogue the first time. */
export function openDatabase(file = databasePath()): DatabaseSync {
  if (file !== ":memory:") mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  // Not WAL: if anything else in the server process opens and closes the file, its locks drop, and a script such as
  // create-admin can then delete the live log, silently losing later orders. A rollback journal has no such log.
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = DELETE; PRAGMA foreign_keys = ON;");
  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec(SCHEMA);
    const seeded = db.prepare("SELECT value FROM settings WHERE key = 'seeded_at'").get();
    if (!seeded) seed(db);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return db;
}

function seed(db: DatabaseSync) {
  const category = db.prepare("INSERT INTO categories (slug, name, parent, position) VALUES (?, ?, ?, ?)");
  Object.entries(CATEGORY_TREE).forEach(([department, groups], d) => {
    category.run(slugify(department), department, null, d);
    Object.entries(groups).forEach(([group, leaves], g) => {
      category.run(slugify(group), group, slugify(department), g);
      leaves.forEach((leaf, l) => category.run(slugify(leaf), leaf, slugify(group), l));
    });
  });

  const product = db.prepare(`INSERT INTO products
    (id, slug, name, description, details, category, collection, gender, price, compare_at, colours, images,
     featured, is_new, best_seller, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const size = db.prepare("INSERT INTO product_sizes (product_id, size, stock, position) VALUES (?, ?, ?, ?)");
  const now = Date.now();
  PRODUCTS.forEach((p, i) => {
    const id = `CS-${String(i + 1).padStart(4, "0")}`;
    const has = (flag: string) => (p.flags?.includes(flag as never) ? 1 : 0);
    // New arrivals get the most recent dates so "Newest" sorts sensibly.
    const created = new Date(now - (i + (has("new") ? 0 : PRODUCTS.length)) * 3_600_000).toISOString();
    product.run(
      id, slugify(p.name), p.name, p.text, JSON.stringify(p.details), p.category, p.collection ?? null, p.gender,
      p.price * 100, p.was ? p.was * 100 : null, JSON.stringify(colourList(p.colours)), JSON.stringify(p.images),
      has("featured"), has("new"), has("best"), created, created,
    );
    const stock = p.stock ?? DEFAULT_STOCK;
    p.sizes.forEach((s, n) => size.run(id, s, stock[n % stock.length], n));
  });

  const zone = db.prepare("INSERT INTO delivery_zones (id, name, fee, estimate, position) VALUES (?, ?, ?, ?, ?)");
  ZONES.forEach(([id, name, fee, estimate], i) => zone.run(id, name, fee * 100, estimate, i));

  const setting = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?)");
  Object.entries(SETTINGS).forEach(([key, value]) => setting.run(key, value));
  setting.run("seeded_at", new Date(now).toISOString());
}
