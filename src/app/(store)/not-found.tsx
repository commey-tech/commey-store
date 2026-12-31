import Link from "next/link";

export const metadata = { title: "Page not found" };
export default function NotFound() {
  return (
    <div className="shell flex min-h-[60vh] flex-col items-start justify-center gap-6 py-24">
      <h1 className="display text-5xl sm:text-8xl">Not on the rail.</h1>
      <p className="max-w-md text-lg text-ash">This page has moved, sold out or never existed. The rest of the store is right here.</p>
      <div className="flex flex-wrap gap-2"><Link href="/shop" className="btn">Shop everything</Link><Link href="/" className="btn btn-line">Home</Link></div>
    </div>
  );
}
