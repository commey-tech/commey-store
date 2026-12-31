import { X } from "lucide-react";
import Link from "next/link";
import { money } from "@/lib/format";
import { countProducts, getCategories, getFacets, listProducts, type Query, type Scope, type Sort, SORTS } from "@/lib/products";
import { Filters } from "./Filters";
import { ProductCard } from "./ProductCard";

const PER_PAGE = 24;
export type Search = Record<string, string | string[] | undefined>;

const many = (v: string | string[] | undefined) => [v].flat().filter((x): x is string => !!x).flatMap((x) => x.split(",")).filter(Boolean).slice(0, 40);
const one = (v: string | string[] | undefined) => ([v].flat()[0] ?? "").trim();
const cedis = (v: string) => (/^\d{1,7}$/.test(v) ? Number(v) * 100 : undefined);

export function Catalogue({ scope, search }: { scope?: Scope; search: Search }) {
  const q = one(search.q).slice(0, 80);
  const sort = (one(search.sort) in SORTS ? one(search.sort) : scope?.kind === "new" ? "newest" : "popular") as Sort;
  const query: Query = {
    scope, q, sort, categories: many(search.category), sizes: many(search.size), colours: many(search.colour),
    min: cedis(one(search.min)), max: cedis(one(search.max)), inStock: one(search.stock) === "1",
  };
  const total = countProducts(query);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, parseInt(one(search.page)) || 1));
  const products = listProducts(query, PER_PAGE, (page - 1) * PER_PAGE);
  const facets = getFacets({ scope, q });
  const base = scope ? `/shop/${scope.slug}` : "/shop";

  const href = (change: Record<string, string | null>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(search)) if (one(v)) params.set(k, many(v).join(","));
    if (q) params.set("q", q);
    params.delete("page");
    for (const [k, v] of Object.entries(change)) if (v) params.set(k, v); else params.delete(k);
    const s = params.toString();
    return s ? `${base}?${s}` : base;
  };
  const without = (key: string, list: string[], value: string) => href({ [key]: list.filter((x) => x !== value).join(",") || null });

  const chips = [
    ...query.categories!.map((c) => ({ label: facets.categories.find((x) => x.slug === c)?.name ?? c, href: without("category", query.categories!, c) })),
    ...query.sizes!.map((s) => ({ label: `Size ${s}`, href: without("size", query.sizes!, s) })),
    ...query.colours!.map((c) => ({ label: c, href: without("colour", query.colours!, c) })),
    ...(query.min != null ? [{ label: `From ${money(query.min)}`, href: href({ min: null }) }] : []),
    ...(query.max != null ? [{ label: `Up to ${money(query.max)}`, href: href({ max: null }) }] : []),
    ...(query.inStock ? [{ label: "In stock", href: href({ stock: null }) }] : []),
  ];

  // Breadcrumbs up the category tree, and links down into it.
  const categories = getCategories();
  const trail: { name: string; slug: string }[] = [];
  if (scope?.kind === "category") {
    for (let c = categories.find((x) => x.slug === scope.parent); c; c = categories.find((x) => x.slug === c!.parent)) trail.unshift(c);
  }
  const children = scope?.kind === "category" ? categories.filter((c) => c.parent === scope.slug) : !scope && !q ? categories.filter((c) => !c.parent) : [];
  const siblings = scope?.kind === "category" && !children.length ? categories.filter((c) => c.parent === scope.parent) : [];
  const title = q ? `Results for “${q}”` : (scope?.title ?? "Shop all");

  return (
    <div className="shell pt-6 pb-24">
      <nav aria-label="Breadcrumb" className="text-sm text-ash">
        <ol className="flex flex-wrap gap-x-2">
          <li><Link href="/" className="hover:text-ink">Home</Link></li>
          {scope && <li className="before:mr-2 before:content-['/']"><Link href="/shop" className="hover:text-ink">Shop</Link></li>}
          {trail.map((c) => <li key={c.slug} className="before:mr-2 before:content-['/']"><Link href={`/shop/${c.slug}`} className="hover:text-ink">{c.name}</Link></li>)}
          <li className="before:mr-2 before:content-['/']" aria-current="page">{scope?.title ?? (q ? "Search" : "Shop")}</li>
        </ol>
      </nav>
      <h1 className="display mt-6 text-[clamp(2.4rem,6.4vw,5.75rem)] break-words">{title}</h1>
      {scope?.line && <p className="mt-4 max-w-lg text-lg text-ash">{scope.line}</p>}
      {(children.length > 0 || siblings.length > 1) && (
        <ul className="rail -mx-[clamp(1rem,3.2vw,3rem)] mt-8 auto-cols-max gap-2 scroll-px-[clamp(1rem,3.2vw,3rem)] px-[clamp(1rem,3.2vw,3rem)] sm:mx-0 sm:flex sm:flex-wrap sm:px-0" aria-label="Categories">
          {(children.length ? children : siblings).map((c) => (
            <li key={c.slug}><Link href={`/shop/${c.slug}`} aria-current={c.slug === scope?.slug ? "page" : undefined} className="btn btn-line btn-sm aria-[current=page]:bg-ink aria-[current=page]:text-white">{c.name}</Link></li>
          ))}
        </ul>
      )}

      <div className="mt-10 lg:grid lg:grid-cols-[13.5rem_1fr] lg:gap-10">
        <Filters key={base} facets={facets} total={total} sort={sort} sorts={SORTS} active={chips.length} />
        <div>
          {chips.length > 0 && (
            <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label="Active filters">
              {chips.map((c) => (
                <li key={c.label}><Link href={c.href} scroll={false} className="inline-flex min-h-9 items-center gap-1.5 bg-bone px-3 text-sm hover:bg-sand"><span className="sr-only">Remove filter: </span>{c.label}<X size={14} aria-hidden /></Link></li>
              ))}
              <li><Link href={q ? `${base}?q=${encodeURIComponent(q)}` : base} scroll={false} className="link ml-2 text-sm">Clear all</Link></li>
            </ul>
          )}
          {products.length ? (
            <ul className="grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 2xl:grid-cols-4">
              {products.map((p, i) => <li key={p.id}><ProductCard product={p} priority={i < 3} sizes="(min-width: 1536px) 21vw, (min-width: 1024px) 27vw, (min-width: 768px) 33vw, 50vw" /></li>)}
            </ul>
          ) : (
            <div className="bg-bone px-6 py-16 sm:px-12">
              <h2 className="title text-2xl">{chips.length ? "Nothing matches those filters" : "Nothing here right now"}</h2>
              <p className="mt-3 max-w-md text-ash">{chips.length ? "Remove a filter or two, or start again with everything in this section." : "Try another section, or search by product type or colour."}</p>
              <Link href={chips.length ? (q ? `${base}?q=${encodeURIComponent(q)}` : base) : "/shop"} className="btn mt-6">{chips.length ? "Clear filters" : "Shop everything"}</Link>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Pages" className="mt-16 flex items-center justify-center gap-2">
              {page > 1 && <Link href={href({ page: page > 2 ? String(page - 1) : null })} className="btn btn-line btn-sm" rel="prev">Previous</Link>}
              <span className="px-4 tabular-nums">Page {page} of {pages}</span>
              {page < pages && <Link href={href({ page: String(page + 1) })} className="btn btn-sm" rel="next">Next</Link>}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
