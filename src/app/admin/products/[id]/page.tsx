import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { adminGetProduct, getCategoryTree } from "@/lib/products";

export const metadata: Metadata = { title: "Edit product" };
export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const product = adminGetProduct((await params).id);
  if (!product) notFound();
  return (
    <>
      <PageHead title={product.name}>{product.active && <Link href={`/product/${product.slug}`} className="btn btn-line btn-sm">View in store</Link>}</PageHead>
      <ProductForm product={product} tree={getCategoryTree()} />
    </>
  );
}
