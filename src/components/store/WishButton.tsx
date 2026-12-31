"use client";

import { Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function WishButton({ product, className = "", withText }: { product: Product; className?: string; withText?: boolean }) {
  const { wishlist, toggleWish } = useStore();
  const on = wishlist.includes(product.id);
  return (
    <button type="button" className={className} onClick={() => toggleWish(product)} aria-pressed={on} aria-label={withText ? undefined : `Save ${product.name} to wishlist`}>
      <Heart key={String(on)} size={19} strokeWidth={1.5} fill={on ? "currentColor" : "none"} className={on ? "bump" : ""} aria-hidden />
      {withText && (on ? "Saved to wishlist" : "Save to wishlist")}
    </button>
  );
}
