import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: ["/admin", "/api", "/account", "/cart", "/checkout", "/order", "/wishlist"] }, sitemap: `${SITE.url}/sitemap.xml` };
}
