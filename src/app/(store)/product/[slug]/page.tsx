import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductImage } from "@/components/store/ProductImage";
import { PurchasePanel } from "@/components/store/PurchasePanel";
import { SITE } from "@/lib/config";
import { getCategories, getProductBySlug, getRelated } from "@/lib/products";
import { getSettings } from "@/lib/settings";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = getProductBySlug((await params).slug);
  if (!p) return {};
  const image = p.images[0]?.startsWith("https://images.unsplash.com") ? `${p.images[0]}${p.images[0].includes("?") ? "&" : "?"}w=1200&q=75` : p.images[0];
  return {
    title: p.name, description: p.description.slice(0, 160), alternates: { canonical: `/product/${p.slug}` },
    openGraph: { title: p.name, description: p.description, images: image ? [{ url: image, alt: p.name }] : [] },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = getProductBySlug((await params).slug);
  if (!p) notFound();
  const related = getRelated(p);
  const parent = getCategories().find((c) => c.slug === p.category)?.parent;
  const department = getCategories().find((c) => c.slug === parent);
  const settings = getSettings();

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, sku: p.id,
    image: p.images.map((i) => (i.startsWith("/") ? SITE.url + i : i)), category: p.categoryName,
    offers: {
      "@type": "Offer", url: `${SITE.url}/product/${p.slug}`, priceCurrency: SITE.currency, price: (p.price / 100).toFixed(2),
      availability: `https://schema.org/${p.stock ? "InStock" : "OutOfStock"}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="lg:px-[clamp(1rem,3.2vw,3rem)]">
        <nav aria-label="Breadcrumb" className="px-[clamp(1rem,3.2vw,3rem)] py-5 text-sm text-ash lg:px-0">
          <ol className="flex flex-wrap gap-x-2">
            <li><Link href="/shop" className="hover:text-ink">Shop</Link></li>
            {department && <li className="before:mr-2 before:content-['/']"><Link href={`/shop/${department.slug}`} className="hover:text-ink">{department.name}</Link></li>}
            <li className="before:mr-2 before:content-['/']"><Link href={`/shop/${p.category}`} className="hover:text-ink">{p.categoryName}</Link></li>
          </ol>
        </nav>
        <div className="lg:grid lg:grid-cols-[1.45fr_1fr] lg:gap-12 xl:gap-20">
          <ul className="rail auto-cols-[88%] gap-1 min-[600px]:auto-cols-[60%] lg:grid-flow-row lg:auto-cols-auto lg:grid-cols-2 lg:gap-3 lg:overflow-visible" aria-label={`Photographs of ${p.name}`} tabIndex={p.images.length > 1 ? 0 : undefined}>
            {(p.images.length ? p.images : [""]).map((src, i, all) => (
              <li key={src} className={`relative aspect-4/5 overflow-hidden bg-bone ${i === 0 || (all.length % 2 === 0 && i === all.length - 1) ? "lg:col-span-2" : ""}`}>
                <ProductImage src={src} alt={i === 0 ? p.name : `${p.name}, view ${i + 1}`} sizes="(min-width: 1024px) 57vw, 88vw" priority={i === 0} />
              </li>
            ))}
          </ul>
          <div className="shell pt-6 lg:px-0 lg:pt-0">
            <div className="lg:sticky lg:top-32">
              <PurchasePanel product={p} returnsPolicy={settings.returnsPolicy} />
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section aria-labelledby="related" className="shell py-24 lg:py-32">
          <h2 id="related" className="display text-3xl sm:text-4xl">You may also like</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4">
            {related.map((r) => <li key={r.id}><ProductCard product={r} sizes="(min-width: 1024px) 25vw, 50vw" /></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
