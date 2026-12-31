"use client";

import Link from "next/link";
import { BagLine, LoadFailed, RegionSelect, Totals } from "./Bag";
import { EmptyState } from "./EmptyState";
import { useStore } from "./StoreProvider";

export function CartView() {
  const { lines, ready, failed, valid, count } = useStore();
  if (!lines.length) {
    return <EmptyState title="Your bag is empty." text="Add something you like and it will wait for you, even if you close the page." image="https://images.unsplash.com/photo-1624687943971-e86af76d57de" alt="Tan leather tote hanging on a door" links={[["Shop new arrivals", "/shop/new-arrivals"], ["View wishlist", "/wishlist"]]} />;
  }
  return (
    <div className="shell pt-10 pb-24">
      <h1 className="display text-4xl sm:text-6xl">Your bag{count ? <span className="text-ash"> ({count})</span> : ""}</h1>
      {failed && !ready ? <LoadFailed /> : !ready ? (
        <div className="mt-10 max-w-3xl space-y-5" role="status"><span className="sr-only">Loading your bag…</span>{lines.map((l) => <div key={l.key} className="skeleton h-40" />)}</div>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_24rem] xl:gap-20">
          <ul className="border-t border-line">{lines.map((l) => <BagLine key={l.key} line={l} large />)}</ul>
          <section aria-labelledby="summary" className="bg-bone p-6 lg:sticky lg:top-32">
            <h2 id="summary" className="title text-xl">Summary</h2>
            <div className="my-5"><label htmlFor="cart-region" className="label">Deliver to</label><RegionSelect id="cart-region" /></div>
            <Totals />
            <div className="mt-6 grid gap-2">
              {valid ? <Link href="/checkout" className="btn">Checkout</Link> : <button type="button" className="btn" disabled>Fix the items marked above to continue</button>}
              <Link href="/shop" className="btn btn-line">Keep shopping</Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
