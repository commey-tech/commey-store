"use client";

import { deleteProduct } from "@/lib/admin-actions";

export function DeleteProduct({ id, name }: { id: string; name: string }) {
  return (
    <form action={deleteProduct} className="inline" onSubmit={(e) => { if (!window.confirm(`Delete ${name}? This cannot be undone. Past orders are kept.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="text-sm text-alert underline underline-offset-4" aria-label={`Delete ${name}`}>Delete</button>
    </form>
  );
}
