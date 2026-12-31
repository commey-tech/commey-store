import type { NextRequest } from "next/server";
import { getProductsByIds } from "@/lib/products";

/** Current details for products held in a visitor's bag or wishlist. */
export function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean).slice(0, 100);
  return Response.json(getProductsByIds(ids), { headers: { "Cache-Control": "no-store" } });
}
