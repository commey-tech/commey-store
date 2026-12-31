"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPersisted } from "@/lib/persisted";
import type { CartLine, Product, Zone } from "@/lib/types";

const MAX_QTY = 10;
const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const isLines = (v: unknown): v is CartLine[] =>
  Array.isArray(v) && v.every((l) => l && typeof l.productId === "string" && typeof l.size === "string" && typeof l.colour === "string" && Number.isInteger(l.quantity) && l.quantity > 0);
const isString = (v: unknown): v is string => typeof v === "string";

const bagStore = createPersisted<CartLine[]>("commey.bag", [], isLines);
const wishStore = createPersisted<string[]>("commey.wishlist", [], isStrings);
const zoneStore = createPersisted<string>("commey.region", "", isString);

export type ResolvedLine = CartLine & {
  key: string;
  product: Product | null;
  /** Units of this size available right now. */
  available: number;
};
export const lineKey = (l: Omit<CartLine, "quantity">) => `${l.productId}|${l.size}|${l.colour}`;

type Store = {
  /** False until the browser's saved bag has been read and priced. */
  ready: boolean;
  failed: boolean;
  retry: () => void;
  lines: ResolvedLine[];
  count: number;
  subtotal: number;
  /** True when every line can be bought as it stands. */
  valid: boolean;
  add: (product: Product, size: string, colour: string, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  refresh: () => void;
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  wishlist: string[];
  wished: Product[];
  toggleWish: (product: Product) => void;
  zones: Zone[];
  zone: Zone | undefined;
  setZone: (id: string) => void;
  freeOver: number;
  /** Null until a region is chosen. */
  fee: number | null;
};

const Context = createContext<Store | null>(null);
export function useStore(): Store {
  const store = useContext(Context);
  // Streamed sections hydrate after the provider has read the saved bag, so each one starts from the server's empty view.
  const hydrated = useSyncExternalStore(subscribeNever, () => true, () => false);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return hydrated ? store : { ...store, ...EMPTY };
}
const subscribeNever = () => () => {};
const EMPTY = { ready: false, failed: false, lines: [], count: 0, subtotal: 0, valid: false, wishlist: [], wished: [], zone: undefined, fee: null, bagOpen: false } satisfies Partial<Store>;

export function StoreProvider({ zones, freeOver, children }: { zones: Zone[]; freeOver: number; children: React.ReactNode }) {
  const bag = bagStore.use();
  const wishlist = wishStore.use();
  const zoneId = zoneStore.use();
  const mounted = useSyncExternalStore(subscribeNever, () => true, () => false);
  const [products, setProducts] = useState<Record<string, Product | null>>({});
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const known = useRef<Record<string, Product | null>>({});

  const merge = useCallback((next: Record<string, Product | null>) => {
    known.current = { ...known.current, ...next };
    setProducts(known.current);
  }, []);

  // The browser stores only ids; names, prices and stock always come from the server.
  const ids = useMemo(() => [...new Set([...bag.map((l) => l.productId), ...wishlist])].sort().join(","), [bag, wishlist]);
  useEffect(() => {
    const wanted = ids.split(",").filter(Boolean);
    const missing = wanted.filter((id) => !(id in known.current));
    if (!missing.length) return;
    const abort = new AbortController();
    fetch(`/api/products?ids=${missing.join(",")}`, { signal: abort.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Product[]>) : Promise.reject(new Error("unavailable"))))
      .then((list) => {
        setFailed(false);
        merge({ ...Object.fromEntries(missing.map((id) => [id, null])), ...Object.fromEntries(list.map((p) => [p.id, p])) });
      })
      .catch(() => { if (!abort.signal.aborted) setFailed(true); });
    return () => abort.abort();
  }, [ids, version, merge]);

  const refresh = useCallback(() => { known.current = {}; setVersion((v) => v + 1); }, []);

  const store = useMemo<Store>(() => {
    const ready = mounted && ids.split(",").filter(Boolean).every((id) => id in products);
    const lines = bag.map((l): ResolvedLine => {
      const product = products[l.productId] ?? null;
      const colourOk = product?.colours.some((c) => c.name === l.colour);
      return { ...l, key: lineKey(l), product, available: colourOk ? (product?.sizes.find((s) => s.size === l.size)?.stock ?? 0) : 0 };
    });
    const subtotal = lines.reduce((n, l) => n + (l.product && l.available ? l.product.price * l.quantity : 0), 0);
    const zone = zones.find((z) => z.id === zoneId);
    return {
      ready, failed, lines, subtotal, zones, zone, freeOver, bagOpen, setBagOpen, wishlist, refresh, retry: refresh,
      valid: ready && lines.length > 0 && lines.every((l) => l.product && l.available >= l.quantity),
      count: bag.reduce((n, l) => n + l.quantity, 0),
      fee: zone ? (freeOver > 0 && subtotal >= freeOver ? 0 : zone.fee) : null,
      setZone: (id) => zoneStore.set(id),
      wished: wishlist.map((id) => products[id]).filter((p): p is Product => !!p),
      toggleWish(product) {
        merge({ [product.id]: product });
        wishStore.set((w) => (w.includes(product.id) ? w.filter((id) => id !== product.id) : [product.id, ...w]));
      },
      add(product, size, colour, quantity = 1) {
        merge({ [product.id]: product });
        const key = lineKey({ productId: product.id, size, colour });
        const cap = Math.min(MAX_QTY, product.sizes.find((s) => s.size === size)?.stock ?? 0);
        if (!cap) return;
        bagStore.set((current) =>
          current.some((l) => lineKey(l) === key)
            ? current.map((l) => (lineKey(l) === key ? { ...l, quantity: Math.min(cap, l.quantity + quantity) } : l))
            : [...current, { productId: product.id, size, colour, quantity: Math.min(cap, quantity) }]);
        setBagOpen(true);
      },
      setQuantity(key, quantity) {
        bagStore.set((current) => current.map((l) => (lineKey(l) === key ? { ...l, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : l)));
      },
      remove: (key) => bagStore.set((current) => current.filter((l) => lineKey(l) !== key)),
      clear: () => bagStore.set([]),
    };
  }, [bag, wishlist, products, ids, mounted, failed, zones, zoneId, freeOver, bagOpen, refresh, merge]);

  return <Context value={store}>{children}</Context>;
}
