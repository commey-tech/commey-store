"use client";

import { useActionState } from "react";
import { subscribe } from "@/lib/actions";

export function Newsletter() {
  const [state, action, pending] = useActionState(subscribe, null);
  if (state?.ok) return <p className="title enter text-xl" role="status">You are on the list. Thank you.</p>;
  return (
    <form action={action} className="w-full max-w-xl" noValidate>
      <label htmlFor="newsletter" className="label">Email address</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="newsletter" name="email" type="email" autoComplete="email" required className="field sm:min-h-13" aria-invalid={!!state?.error} aria-describedby={state?.error ? "newsletter-error" : undefined} />
        <button className="btn shrink-0" disabled={pending}>{pending ? "Signing up…" : "Sign up"}</button>
      </div>
      {state?.error && <p id="newsletter-error" className="error" role="alert">{state.error}</p>}
    </form>
  );
}
