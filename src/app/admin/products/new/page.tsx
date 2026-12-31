import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/ProductForm";
import { PageHead } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { getCategoryTree } from "@/lib/products";

export const metadata: Metadata = { title: "Add product" };
export default async function NewProduct() {
  await requireAdmin();
  return <><PageHead title="Add product" /><ProductForm product={null} tree={getCategoryTree()} /></>;
}
