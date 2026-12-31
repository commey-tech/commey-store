import type { MetadataRoute } from "next";
import { COLLECTIONS, SITE } from "@/lib/config";
import { getCategories, listProducts } from "@/lib/products";

export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/shop", "/shop/men", "/shop/women", "/shop/new-arrivals", "/shop/best-sellers", "/shop/sale", "/about", "/delivery", "/returns", "/size-guide", "/contact"];
  return [
    ...pages, ...[...getCategories(), ...COLLECTIONS].map((c) => `/shop/${c.slug}`),
    ...listProducts({}, 5000).map((p) => `/product/${p.slug}`),
  ].map((path) => ({ url: SITE.url + path }));
}
