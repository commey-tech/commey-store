import type { NextRequest } from "next/server";
import { COLLECTIONS } from "@/lib/config";
import { countProducts, getCategories, listProducts } from "@/lib/products";

export function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return Response.json({ products: [], links: [], total: 0 });
  const needle = q.toLowerCase().replace(/s$/, "");
  const links = [...getCategories(), ...COLLECTIONS]
    .filter((c) => c.name.toLowerCase().includes(needle))
    .slice(0, 5)
    .map((c) => ({ name: c.name, href: `/shop/${c.slug}` }));
  return Response.json({ products: listProducts({ q }, 6), links, total: countProducts({ q }) });
}
