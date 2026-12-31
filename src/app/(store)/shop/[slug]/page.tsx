import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalogue } from "@/components/store/Catalogue";
import { resolveScope } from "@/lib/products";

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const scope = resolveScope((await params).slug);
  if (!scope) return {};
  return { title: scope.title, description: scope.line ?? `Shop ${scope.title.toLowerCase()} at COMMEY STORE. Prices in cedis, delivered across Ghana.`, alternates: { canonical: `/shop/${scope.slug}` } };
}
export default async function ScopedShopPage({ params, searchParams }: PageProps<"/shop/[slug]">) {
  const scope = resolveScope((await params).slug);
  if (!scope) notFound();
  return <Catalogue scope={scope} search={await searchParams} />;
}
