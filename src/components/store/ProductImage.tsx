"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { useState } from "react";

const UNSPLASH = "https://images.unsplash.com/";
const FALLBACK = "/images/fallback.svg";

/** Unsplash resizes and converts at its own CDN, so those images skip our optimiser entirely. */
function unsplashLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  if (!url.searchParams.has("fit")) url.searchParams.set("fit", "crop");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  const ratio = url.searchParams.get("ar");
  if (!ratio && url.searchParams.get("crop") === "focalpoint") url.searchParams.set("ar", "4:5");
  return url.toString();
}

type Props = {
  src: string | undefined;
  alt: string;
  sizes: string;
  className?: string;
  /** Set for the main image at the top of a page. */
  priority?: boolean;
  position?: string;
};

/** Fills its (positioned) parent. Swaps in a neutral placeholder if the photograph cannot load. */
export function ProductImage({ src, alt, sizes, className = "", priority, position }: Props) {
  const [failed, setFailed] = useState<string | null>(null);
  const source = !src || failed === src ? FALLBACK : src;
  const remote = source.startsWith(UNSPLASH);
  return (
    <Image
      src={source}
      alt={alt}
      fill
      sizes={sizes}
      loader={remote ? unsplashLoader : undefined}
      unoptimized={!remote && !source.startsWith("/uploads/")}
      preload={priority}
      fetchPriority={priority ? "high" : undefined}
      className={`object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
      onError={() => setFailed(source)}
    />
  );
}
