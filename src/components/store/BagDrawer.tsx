"use client";

import Link from "next/link";
import { useCallback } from "react";
import { money } from "@/lib/format";
import { BagLine, LoadFailed } from "./Bag";
import { Sheet, SheetHeader } from "./Sheet";
import { useStore } from "./StoreProvider";

export function BagDrawer() {
  const { bagOpen, setBagOpen, lines, count, subtotal, ready, failed, valid } = useStore();
  const close = useCallback(() => setBagOpen(false), [setBagOpen]);
  return (
    <Sheet open={bagOpen} onClose={close} side="right" label="Shopping bag" className="open:flex flex-col">
      <SheetHeader title={count ? `Your bag (${count})` : "Your bag"} onClose={close} />
      <div className="flex-1 overflow-y-auto px-5">
        {lines.length === 0 ? (
          <div className="flex h-full flex-col items-start justify-center gap-5 pb-20">
            <p className="display text-4xl">Nothing in here yet.</p>
            <p className="text-ash">Add something you like and it will wait for you, even if you close the page.</p>
            <Link href="/shop/new-arrivals" onClick={close} className="btn">Shop new arrivals</Link>
          </div>
        ) : failed && !ready ? <LoadFailed /> : !ready ? (
          <div className="space-y-5 py-5" role="status"><span className="sr-only">Loading your bag…</span>{lines.map((l) => <div key={l.key} className="skeleton h-30" />)}</div>
        ) : (
          <ul>{lines.map((l) => <BagLine key={l.key} line={l} />)}</ul>
        )}
      </div>
      {lines.length > 0 && ready && (
        <div className="border-t border-line p-5">
          <p className="title flex justify-between text-lg tabular-nums"><span>Subtotal</span><span>{money(subtotal)}</span></p>
          <p className="mt-1 text-sm text-ash">Delivery is worked out by region at checkout.</p>
          <div className="mt-4 grid gap-2">
            {valid ? <Link href="/checkout" onClick={close} className="btn">Checkout</Link> : <button type="button" className="btn" disabled>Fix the items above to continue</button>}
            <Link href="/cart" onClick={close} className="btn btn-line">View bag</Link>
          </div>
        </div>
      )}
    </Sheet>
  );
}
