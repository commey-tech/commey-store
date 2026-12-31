import type { Metadata } from "next";
import Link from "next/link";
import { DeleteProduct } from "@/components/admin/DeleteProduct";
import { PageHead, Tag, td, th } from "@/components/admin/ui";
import { ProductImage } from "@/components/store/ProductImage";
import { requireAdmin } from "@/lib/auth";
import { money } from "@/lib/format";
import { adminListProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Products" };
export default async function Products({ searchParams }: PageProps<"/admin/products">) {
  await requireAdmin();
  const s = await searchParams;
  const q = String(s.q ?? "");
  const products = adminListProducts(q);
  return (
    <>
      <PageHead title={`Products (${products.length})`}><Link href="/admin/products/new" className="btn btn-sm">Add product</Link></PageHead>
      {(s.saved || s.deleted) && <p role="status" className="mb-4 bg-white p-4 font-semibold">{s.saved ? "Product saved." : "Product deleted."}</p>}
      <form className="mb-4 flex max-w-md gap-2"><input name="q" type="search" defaultValue={q} aria-label="Search products" placeholder="Search name, code or category" className="field min-h-10" /><button className="btn btn-sm btn-line">Search</button></form>
      <div className="overflow-x-auto bg-white">
        <table className="w-full min-w-[46rem]">
          <thead><tr className="border-b border-line"><th className={th}>Product</th><th className={th}>Category</th><th className={`${th} text-right!`}>Price</th><th className={`${th} text-right!`}>Stock</th><th className={th}>Shown as</th><th className={th}><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className={td}><Link href={`/admin/products/${p.id}`} className="flex items-center gap-3"><span className="relative aspect-4/5 w-10 shrink-0 overflow-hidden bg-bone"><ProductImage src={p.images[0]} alt="" sizes="40px" /></span><span><span className="font-semibold underline-offset-4 hover:underline">{p.name}</span><span className="block text-sm text-ash">{p.id}</span></span></Link></td>
                <td className={td}>{p.categoryName}</td>
                <td className={`${td} text-right tabular-nums`}>{money(p.price)}{p.compareAt && <s className="block text-sm text-ash">{money(p.compareAt)}</s>}</td>
                <td className={`${td} text-right tabular-nums ${p.stock ? "" : "text-alert"}`}>{p.stock}</td>
                <td className={td}><span className="flex flex-wrap gap-1">{!p.active && <Tag strong>Hidden</Tag>}{p.featured && <Tag>Featured</Tag>}{p.isNew && <Tag>New</Tag>}{p.bestSeller && <Tag>Best seller</Tag>}</span></td>
                <td className={`${td} text-right whitespace-nowrap`}><Link href={`/admin/products/${p.id}`} className="mr-4 text-sm underline underline-offset-4">Edit</Link><DeleteProduct id={p.id} name={p.name} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!products.length && <p className="p-6 text-ash">No products match “{q}”.</p>}
      </div>
    </>
  );
}
