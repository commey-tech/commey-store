"use client";

import { startTransition, useActionState } from "react";
import { register, signIn } from "@/lib/actions";
import type { FormState } from "@/lib/types";
import { Field } from "./Field";

export function AuthForms({ next }: { next: string }) {
  return (
    <div className="shell grid max-w-6xl gap-16 py-14 md:grid-cols-2 lg:gap-24 lg:py-24">
      <AuthForm title="Sign in" button="Sign in" busy="Signing in…" action={signIn} next={next} />
      <AuthForm title="Create an account" button="Create account" busy="Creating account…" action={register} next={next} isNew />
    </div>
  );
}

function AuthForm({ title, button, busy, action, next, isNew }: { title: string; button: string; busy: string; action: (s: FormState, f: FormData) => Promise<FormState>; next: string; isNew?: boolean }) {
  const [state, dispatch, pending] = useActionState(action, null);
  return (
    <section>
      {isNew ? <h2 className="display text-4xl">{title}</h2> : <h1 className="display text-4xl">{title}</h1>}
      <p className="mt-3 text-ash">{isNew ? "Keep your order history in one place and check out faster." : "See your orders and pick up where you left off."}</p>
      <form action={dispatch} noValidate className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => dispatch(f)); }}>
        <input type="hidden" name="next" value={next} />
        {/* Ids differ between the two forms so labels stay correct. */}
        {isNew && <Field idPrefix="new" name="name" label="Full name" autoComplete="name" error={state?.fields?.name} />}
        <Field idPrefix={isNew ? "new" : "in"} name="email" label="Email" type="email" autoComplete="email" error={state?.fields?.email} />
        <Field idPrefix={isNew ? "new" : "in"} name="password" label="Password" type="password" autoComplete={isNew ? "new-password" : "current-password"} hint={isNew ? "At least 10 characters." : undefined} error={state?.fields?.password} />
        {state?.error && <p className="error" role="alert">{state.error}</p>}
        <button className="btn w-full" disabled={pending}>{pending ? busy : button}</button>
      </form>
    </section>
  );
}
