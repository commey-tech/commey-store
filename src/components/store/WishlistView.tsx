"use client";

import { LoadFailed } from "./Bag";
import { EmptyState } from "./EmptyState";
import { ProductCard } from "./ProductCard";
import { useStore } from "./StoreProvider";

export function WishlistView() {
  const { wishlist, wished, ready, failed } = useStore();
  if (!wishlist.length || (ready && !wished.length)) {
    return <EmptyState title="Nothing saved yet." text="Tap the heart on anything you want to think about. It stays here on this device until you decide." image="https://images.unsplash.com/photo-1708220040856-131e4f86a1aa" alt="Gold curb chain draped over white blocks" links={[["Shop best sellers", "/shop/best-sellers"]]} />;
  }
  return (
    <div className="shell pt-10 pb-24">
      <h1 className="display text-4xl sm:text-6xl">Wishlist <span className="text-ash">({ready ? wished.length : wishlist.length})</span></h1>
      {failed && !ready ? <LoadFailed /> : (
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {ready ? wished.map((p) => <li key={p.id}><ProductCard product={p} /></li>) : wishlist.map((id) => <li key={id} className="skeleton aspect-4/5" />)}
        </ul>
      )}
    </div>
  );
}
