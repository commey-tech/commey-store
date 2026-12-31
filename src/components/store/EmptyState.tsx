import Link from "next/link";
import { ProductImage } from "./ProductImage";

export function EmptyState({ title, text, image, alt, links }: { title: string; text: string; image: string; alt: string; links: [string, string][] }) {
  return (
    <div className="grid md:min-h-[38rem] md:grid-cols-2">
      <div className="flex flex-col justify-center gap-6 px-[clamp(1rem,3.2vw,3rem)] py-16">
        <h1 className="display text-5xl lg:text-7xl">{title}</h1>
        <p className="max-w-sm text-lg text-ash">{text}</p>
        <div className="flex flex-wrap gap-2">{links.map(([label, href], i) => <Link key={href} href={href} className={`btn ${i ? "btn-line" : ""}`}>{label}</Link>)}</div>
      </div>
      <div className="relative aspect-square bg-bone md:aspect-auto"><ProductImage src={image} alt={alt} sizes="(min-width: 768px) 50vw, 100vw" priority /></div>
    </div>
  );
}
