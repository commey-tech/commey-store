import type { Metadata } from "next";
import Link from "next/link";
import { ProductImage } from "@/components/store/ProductImage";

export const metadata: Metadata = { title: "Our story", description: "COMMEY STORE is a Ghanaian fashion store with a short list of rules.", alternates: { canonical: "/about" } };
const u = (id: string) => `https://images.unsplash.com/photo-${id}`;
export default function AboutPage() {
  return (
    <article>
      <div className="shell pt-12 lg:pt-20"><h1 className="display text-[clamp(2.8rem,9.4vw,10rem)]">Fewer things, chosen harder.</h1></div>
      <div className="relative mt-10 aspect-4/5 bg-bone sm:aspect-2/1"><ProductImage src={u("1732214272350-1253a8a04b39")} alt="Model in black trousers sitting against a sunlit stone wall" sizes="100vw" priority position="50% 60%" /></div>
      <div className="shell grid gap-10 py-20 lg:grid-cols-2 lg:gap-24 lg:py-32">
        <h2 className="display text-4xl sm:text-5xl">A store from Ghana, for getting dressed properly.</h2>
        <div className="max-w-xl space-y-5 text-lg text-coal">
          <p>COMMEY STORE sells shoes, clothing and accessories that work together. The palette is narrow on purpose: black, white, cream, and the browns and greens that sit well beside them.</p>
          <p>We think about heat, dust, long Sundays and late nights. A shirt has to breathe. A shoe has to survive the pavement. If a piece only looks good in the photograph, it does not make the list.</p>
          <p>Prices are in cedis, with no conversion at the end, and we deliver to every region of the country.</p>
          <p className="flex flex-wrap gap-2 pt-4"><Link href="/shop" className="btn">Shop everything</Link><Link href="/contact" className="btn btn-line">Get in touch</Link></p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2">
        <div className="relative aspect-4/5"><ProductImage src={u("1614253429340-98120bd6d753")} alt="Brown leather brogues in their box" sizes="(min-width: 640px) 50vw, 100vw" /></div>
        <div className="relative aspect-4/5"><ProductImage src={u("1643015862949-5c8d15a4242e")} alt="Cream and grey knitwear folded side by side" sizes="(min-width: 640px) 50vw, 100vw" /></div>
      </div>
    </article>
  );
}
