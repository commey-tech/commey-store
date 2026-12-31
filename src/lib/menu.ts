import "server-only";
import { COLLECTIONS } from "./config";
import { getFacets, listProducts, resolveScope } from "./products";
import type { CategoryNode, MenuCard, MenuPreview } from "./types";

const CARDS = 4;
const LINKS = 9;

/** Picture previews for the main menu, keyed by the address each menu item points to. */
export function getMenuPreviews(tree: CategoryNode[]): Record<string, MenuPreview> {
  const previews: Record<string, MenuPreview> = {
    "/": {
      links: [["/about", "Our story"], ["/delivery", "Delivery"], ["/returns", "Returns"], ["/size-guide", "Size guide"], ["/contact", "Contact"]].map(([href, label]) => ({ href, label })),
      cards: COLLECTIONS.slice(0, CARDS).map((c) => ({ href: `/shop/${c.slug}`, name: c.name, image: c.image, position: c.focus })),
    },
    "/shop": {
      links: [...tree, ...COLLECTIONS].map((c) => ({ href: `/shop/${c.slug}`, label: c.name })),
      cards: pick(null),
    },
  };
  for (const slug of ["men", "women", "new-arrivals", "best-sellers", "sale", ...tree.map((d) => d.slug)]) previews[`/shop/${slug}`] = { links: linksFor(slug), cards: pick(slug) };
  return previews;
}

function linksFor(slug: string): MenuPreview["links"] {
  return getFacets({ scope: resolveScope(slug) ?? undefined }).categories
    .toSorted((a, b) => b.n - a.n).slice(0, LINKS)
    .map((c) => ({ href: `/shop/${slug}?category=${c.slug}`, label: c.name }));
}

/** The page's leading products, one per category where possible, with pieces cut for that shopper before unisex ones. */
function pick(slug: string | null): MenuCard[] {
  const scope = slug ? (resolveScope(slug) ?? undefined) : undefined;
  let products = listProducts({ scope, sort: scope?.kind === "new" ? "newest" : "popular" }, 60);
  if (scope?.kind === "gender") products = [...products.filter((p) => p.gender === scope.slug), ...products.filter((p) => p.gender !== scope.slug)];
  const firsts = products.filter((p, i) => products.findIndex((x) => x.category === p.category) === i);
  return [...new Set([...firsts, ...products])].slice(0, CARDS)
    .map((p) => ({ href: `/product/${p.slug}`, name: p.name, image: p.images[0], price: p.price, compareAt: p.compareAt }));
}
