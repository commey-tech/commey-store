import Link from "next/link";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductImage } from "@/components/store/ProductImage";
import { COLLECTIONS } from "@/lib/config";
import { getFeatured, listProducts } from "@/lib/products";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export default function Home() {
  const arrivals = listProducts({ scope: { kind: "new", slug: "", title: "" }, sort: "newest" }, 10);
  const best = listProducts({ scope: { kind: "best", slug: "", title: "" }, sort: "popular" }, 8);
  const trending = getFeatured(3, [...arrivals, ...best].map((p) => p.id));
  const [harmattan, ...collections] = COLLECTIONS;

  return (
    <>
      {/* Campaign: the headline inverts where it crosses the coat. */}
      <section className="relative isolate h-[calc(100svh-6.25rem)] max-h-[60rem] min-h-[34rem] overflow-hidden bg-white lg:h-[calc(100svh-9rem)]">
        <div className="hero-image absolute inset-0 origin-top">
          <ProductImage src={u("1603189343302-e603f7add05a")} alt="Model in a sweeping black wide-sleeved coat against white" sizes="100vw" priority position="42% 0%" />
        </div>
        <h1 className="display absolute inset-x-0 bottom-28 px-[clamp(1rem,3.2vw,3rem)] text-[clamp(3.4rem,13.6vw,15rem)] leading-[0.84]! text-white mix-blend-difference sm:bottom-24">
          Dressed on purpose
        </h1>
        <p className="absolute top-[16%] right-[clamp(1rem,3.2vw,3rem)] hidden w-64 text-lg lg:block">Black, cut wide. The new season is in, delivered anywhere in Ghana.</p>
        <div className="shell absolute inset-x-0 bottom-0 flex justify-end pb-6">
          <Link href="/shop/new-arrivals" className="btn btn-paper max-sm:w-full sm:min-w-60">Shop now</Link>
        </div>
      </section>

      <section aria-labelledby="departments" className="shell pt-20 lg:pt-28">
        <h2 id="departments" className="sr-only">Shop by department</h2>
        <div className="grid gap-3 md:grid-cols-6">
          <Tile href="/shop/men" title="Men" image={u("1602346693719-c1c05078679e")} className="aspect-4/5 md:col-span-3" big />
          <Tile href="/shop/women" title="Women" image={u("1645561305502-63a9ba09ab09")} className="aspect-4/5 md:col-span-3" big position="50% 30%" />
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3 md:col-span-6">
            <Tile href="/shop/shoes" title="Shoes" image={u("1616406432452-07bc5938759d")} className="aspect-4/3 min-[420px]:aspect-3/4 lg:aspect-4/3" />
            <Tile href="/shop/clothing" title="Clothing" image={u("1641642231157-0849081598a2")} className="aspect-4/3 min-[420px]:aspect-3/4 lg:aspect-4/3" position="50% 75%" />
            <Tile href="/shop/accessories" title="Accessories" image={u("1524592094714-0f0654e20314")} className="aspect-4/3 min-[420px]:aspect-3/4 lg:aspect-4/3" />
          </div>
        </div>
      </section>

      <section aria-labelledby="new" className="pt-24 lg:pt-36">
        <SectionHead id="new" title="New Arrivals" href="/shop/new-arrivals" link="See all new" />
        <ul className="rail mt-8 auto-cols-[72%] gap-3 scroll-px-[clamp(1rem,3.2vw,3rem)] px-[clamp(1rem,3.2vw,3rem)] pb-2 min-[480px]:auto-cols-[44%] md:auto-cols-[31%] xl:auto-cols-[23%]" tabIndex={0} aria-label="New arrivals, scrollable">
          {arrivals.map((p) => <li key={p.id}><ProductCard product={p} sizes="(min-width: 1280px) 23vw, (min-width: 768px) 31vw, 72vw" /></li>)}
        </ul>
      </section>

      <section aria-labelledby="harmattan" className="mt-24 grid bg-coal text-white lg:mt-36 lg:grid-cols-2">
        <div className="relative aspect-4/5 lg:aspect-auto lg:min-h-[46rem]">
          <ProductImage src={harmattan.image} alt="Man wearing a dark quilted jacket" sizes="(min-width: 1024px) 50vw, 100vw" position={harmattan.focus} />
        </div>
        <div className="on-dark flex flex-col justify-end gap-6 px-[clamp(1rem,3.2vw,3rem)] py-12 lg:py-16">
          <h2 id="harmattan" className="display text-[clamp(2.75rem,7vw,7rem)]">{harmattan.name}</h2>
          <p className="max-w-md text-lg text-white/80">When the wind turns dry and the mornings go white, the wardrobe changes too. {harmattan.line}</p>
          <Link href="/shop/harmattan" className="btn btn-light self-start">Shop Harmattan</Link>
        </div>
      </section>

      <section aria-labelledby="best" className="pt-24 lg:pt-36">
        <SectionHead id="best" title="Best Sellers" href="/shop/best-sellers" link="See all best sellers" />
        <ul className="shell mt-8 grid grid-cols-2 gap-x-3 gap-y-10 lg:grid-cols-4">
          {best.map((p) => <li key={p.id}><ProductCard product={p} sizes="(min-width: 1024px) 25vw, 50vw" /></li>)}
        </ul>
      </section>

      <section aria-labelledby="collections" className="shell pt-24 lg:pt-36">
        <h2 id="collections" className="display text-4xl sm:text-5xl">Collections</h2>
        <ul className="mt-8 border-t border-ink">
          {collections.map((c, i) => (
            <li key={c.slug} className="border-b border-line">
              <Link href={`/shop/${c.slug}`} className="group grid items-center gap-x-8 gap-y-4 py-5 md:grid-cols-[1fr_1fr_minmax(12rem,18rem)]">
                <h3 className="display text-[clamp(2.25rem,4.6vw,4.25rem)] transition-transform duration-500 ease-out motion-safe:group-hover:translate-x-3">{c.name}</h3>
                <p className="max-w-sm text-ash max-md:order-last">{c.line}</p>
                <span className="relative block aspect-3/2 overflow-hidden bg-bone max-md:-order-1">
                  <ProductImage src={i === 2 ? u("1759572095384-1a7e646d0d4f") : c.image} alt="" sizes="(min-width: 768px) 18rem, 100vw" position={c.focus} className="transition-transform duration-900 ease-out motion-safe:group-hover:scale-[1.04]" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {trending.length > 0 && (
        <section aria-labelledby="trending" className="pt-24 lg:pt-36">
          <SectionHead id="trending" title="Trending now" href="/shop?sort=popular" link="Shop everything" />
          <ul className="shell mt-8 grid gap-x-3 gap-y-10 sm:grid-cols-3">
            {trending.map((p) => <li key={p.id}><ProductCard product={p} sizes="(min-width: 640px) 33vw, 100vw" /></li>)}
          </ul>
        </section>
      )}

      <section aria-labelledby="story" className="on-dark relative isolate mt-24 overflow-hidden bg-ink text-white lg:mt-36">
        <div className="relative aspect-square md:absolute md:inset-y-0 md:right-0 md:-z-10 md:aspect-auto md:w-3/5">
          <ProductImage src={u("1530904655194-92d55d4a006b")} alt="Woman in a wide-brimmed hat, in profile" sizes="(min-width: 768px) 60vw, 100vw" position="60% 30%" />
          <div className="absolute inset-0 hidden bg-linear-to-r from-ink to-transparent to-45% md:block" />
        </div>
        <div className="shell flex flex-col justify-center gap-6 py-14 md:min-h-[44rem] md:max-w-[58%] lg:pr-24">
          <h2 id="story" className="display text-[clamp(2.25rem,4.8vw,4.75rem)]">Made for how Ghana gets dressed.</h2>
          <p className="max-w-md text-lg text-white/80">Church at nine, football at four, somewhere nice by eight. We choose pieces that hold up to all of it, in colours that get along.</p>
          <Link href="/about" className="btn btn-light self-start">Read our story</Link>
        </div>
      </section>
    </>
  );
}

function SectionHead({ id, title, href, link }: { id: string; title: string; href: string; link: string }) {
  return (
    <div className="shell flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <h2 id={id} className="display text-4xl sm:text-5xl">{title}</h2>
      <Link href={href} className="link font-semibold">{link}</Link>
    </div>
  );
}

function Tile({ href, title, image, className, big, position }: { href: string; title: string; image: string; className: string; big?: boolean; position?: string }) {
  return (
    <Link href={href} className={`on-dark group relative block overflow-hidden bg-coal text-white ${className}`}>
      <ProductImage src={image} alt="" sizes={big ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 420px) 33vw, 100vw"} position={position} className="transition-transform duration-900 ease-out motion-safe:group-hover:scale-[1.03]" />
      <span className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent to-50%" />
      <span className={`absolute bottom-4 left-4 lg:bottom-6 lg:left-6 ${big ? "display text-5xl lg:text-7xl" : "title text-xl min-[420px]:text-base sm:text-2xl lg:text-3xl"}`}>{title}</span>
    </Link>
  );
}
