import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHead } from "@/components/admin/ui";
import { deleteCategory, saveCategory } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { countProducts, getCategoryTree } from "@/lib/products";
import type { CategoryNode } from "@/lib/types";

export const metadata: Metadata = { title: "Categories" };
export default async function Categories() {
  await requireAdmin();
  const tree = getCategoryTree();
  return (
    <>
      <PageHead title="Categories" />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="space-y-4">{tree.map((d) => <Card key={d.slug}><Row node={d} depth={0} /></Card>)}</div>
        <Card title="Add a category" className="xl:sticky xl:top-6">
          <ActionForm action={saveCategory} button="Add category" saved="Added.">
            <label className="label" htmlFor="new-name">Name</label><input id="new-name" name="name" className="field mb-4" />
            <label className="label" htmlFor="new-parent">Inside</label>
            <select id="new-parent" name="parent" className="field mb-4" defaultValue=""><option value="">Top level (shows in the main menu)</option>{tree.map((d) => <optgroup key={d.slug} label={d.name}><option value={d.slug}>{d.name}</option>{d.children.map((g) => <option key={g.slug} value={g.slug}>{d.name} / {g.name}</option>)}</optgroup>)}</select>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}

function Row({ node, depth }: { node: CategoryNode; depth: number }) {
  const n = countProducts({ scope: { kind: "category", slug: node.slug, title: "" } });
  return (
    <div className={depth ? "border-l border-line pl-4 sm:pl-6" : ""}>
      <details className="py-1.5">
        <summary className="flex items-baseline justify-between gap-4 hover:underline hover:underline-offset-4"><span className={depth === 0 ? "title text-xl" : depth === 1 ? "font-semibold" : ""}>{node.name}</span><span className="text-sm text-ash">{n} {n === 1 ? "product" : "products"}. Edit</span></summary>
        <div className="my-2 flex flex-wrap items-start gap-4 bg-bone p-3">
          <ActionForm action={saveCategory} button="Rename" className="flex flex-wrap items-center gap-2"><input type="hidden" name="slug" value={node.slug} /><input name="name" defaultValue={node.name} aria-label={`Name of ${node.name}`} className="field min-h-10 w-56!" /></ActionForm>
          {!node.children.length && <ActionForm action={deleteCategory} button="Delete" danger confirm={`Delete the category ${node.name}?`} className="pt-2"><input type="hidden" name="slug" value={node.slug} /></ActionForm>}
        </div>
      </details>
      {node.children.map((c) => <Row key={c.slug} node={c} depth={depth + 1} />)}
    </div>
  );
}
