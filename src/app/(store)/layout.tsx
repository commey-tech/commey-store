import { Suspense } from "react";
import { Footer } from "@/components/store/Footer";
import { Header } from "@/components/store/Header";
import { StoreProvider } from "@/components/store/StoreProvider";
import { getUser } from "@/lib/auth";
import { getMenuPreviews } from "@/lib/menu";
import { getCategoryTree } from "@/lib/products";
import { getSettings, getZones } from "@/lib/settings";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, tree, settings, zones] = [await getUser(), getCategoryTree(), getSettings(), getZones()];
  return (
    <StoreProvider zones={zones} freeOver={settings.freeDeliveryOver}>
      <a href="#main" className="sr-only z-50 bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to content</a>
      <Suspense><Header tree={tree} previews={getMenuPreviews(tree)} signedIn={!!user} announcement={settings.announcement} /></Suspense>
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer tree={tree} />
    </StoreProvider>
  );
}
