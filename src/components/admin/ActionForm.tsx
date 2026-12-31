"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/lib/types";

/** A form that keeps its values, reports errors and confirms when saved. */
export function ActionForm({ action, children, button, saved = "Saved.", className, danger, confirm }: {
  action: (s: FormState, f: FormData) => Promise<FormState>; children?: React.ReactNode; button: string; saved?: string; className?: string; danger?: boolean; confirm?: string;
}) {
  const [state, dispatch, pending] = useActionState(action, null);
  return (
    <form action={dispatch} className={className} onSubmit={(e) => {
      e.preventDefault();
      if (confirm && !window.confirm(confirm)) return;
      const f = new FormData(e.currentTarget);
      startTransition(() => dispatch(f));
    }}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <button className={danger ? "text-sm text-alert underline underline-offset-4" : "btn btn-sm"} disabled={pending}>{pending ? "Working…" : button}</button>
        <span role="status" className="text-sm">{state?.ok && !pending ? saved : ""}</span>
      </div>
      {state?.error && <p className="error" role="alert">{state.error}</p>}
    </form>
  );
}
