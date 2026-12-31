"use client";

import { startTransition, useActionState } from "react";
import { sendMessage } from "@/lib/actions";
import { Field } from "./Field";

export function ContactForm() {
  const [state, dispatch, pending] = useActionState(sendMessage, null);
  if (state?.ok) return <p className="title enter self-center text-2xl" role="status">Message received. We will reply by email.</p>;
  return (
    <form action={dispatch} noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); startTransition(() => dispatch(f)); }}>
      <Field name="name" label="Your name" autoComplete="name" error={state?.fields?.name} />
      <Field name="email" label="Email" type="email" autoComplete="email" error={state?.fields?.email} />
      <Field name="order_number" label="Order number (optional)" placeholder="CS-" error={state?.fields?.order_number} />
      <Field name="body" label="Message" textarea error={state?.fields?.body} />
      {state?.error && <p className="error" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
