import type { Metadata } from "next";
import { Catalogue } from "@/components/store/Catalogue";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const { q } = await searchParams;
  return q
    ? { title: `Search: ${[q].flat()[0]}`, robots: { index: false } }
    : { title: "Shop all", description: "Every shoe, garment and accessory at COMMEY STORE.", alternates: { canonical: "/shop" } };
}
export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  return <Catalogue search={await searchParams} />;
}
