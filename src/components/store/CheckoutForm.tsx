"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { type CheckoutState, placeOrder } from "@/lib/actions";
import { money } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";
import { LoadFailed, RegionSelect, Totals } from "./Bag";
import { Field } from "./Field";
import { ProductImage } from "./ProductImage";
import { useStore } from "./StoreProvider";

type Props = { methods: { id: PaymentMethod; label: string; hint: string }[]; user: { name: string; email: string } | null };

export function CheckoutForm({ methods, user }: Props) {
  const { lines, ready, failed, valid, subtotal, fee, zone, clear, refresh } = useStore();
  const router = useRouter();
  const [state, dispatch, pending] = useActionState<CheckoutState, FormData>(placeOrder, null);
  const [method, setMethod] = useState(methods[0].id);
  const form = useRef<HTMLFormElement>(null);
  const done = !!state?.redirectTo;

  useEffect(() => {
    if (!state) return;
    if (state.redirectTo) {
      clear();
      if (state.external) window.location.assign(state.redirectTo);
      else router.replace(state.redirectTo);
    } else if (state.fields) {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    } else {
      refresh(); // Stock or prices may have moved: show the customer the current numbers.
    }
    // Runs once per server response.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (done) return <div className="shell py-32" role="status"><p className="display text-4xl">{state.external ? "Taking you to secure payment…" : "Order placed. One moment…"}</p></div>;
  if (!lines.length) {
    return <div className="shell py-28"><h1 className="display text-5xl">There is nothing to check out.</h1><p className="mt-5 text-ash">Your bag is empty.</p><Link href="/shop" className="btn mt-8">Shop everything</Link></div>;
  }
  if (!ready && !state) return <div className="shell py-16">{failed ? <LoadFailed /> : <div className="skeleton h-96" role="status"><span className="sr-only">Loading checkout…</span></div>}</div>;

  const errors = state?.fields ?? {};
  return (
    <form ref={form} action={dispatch} noValidate onSubmit={(e) => {
      e.preventDefault(); // Keeps what was typed if the server finds a problem.
      const data = new FormData(e.currentTarget);
      startTransition(() => dispatch(data));
    }}>
      <input type="hidden" name="lines" value={JSON.stringify(lines.map(({ productId, size, colour, quantity }) => ({ productId, size, colour, quantity })))} />
      <input type="hidden" name="expectedTotal" value={subtotal + (fee ?? 0)} />
      <div className="lg:grid lg:grid-cols-[1.35fr_1fr]">
        <div className="px-[clamp(1rem,3.2vw,3rem)] pt-10 pb-12 lg:justify-self-end lg:pb-24 lg:pr-16 xl:pr-24">
          <div className="max-w-2xl lg:w-[42vw] xl:w-[40rem]">
            <h1 className="display text-4xl sm:text-6xl">Checkout</h1>
            {!user && <p className="mt-4 text-ash">Have an account? <Link href="/account?next=/checkout" className="link text-ink">Sign in</Link> to keep this order in your history. You can also order as a guest.</p>}

            <h2 className="title mt-10 mb-4 text-xl">Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="name" label="Full name" autoComplete="name" defaultValue={user?.name} error={errors.name} className="sm:col-span-2" />
              <Field name="email" label="Email" type="email" autoComplete="email" defaultValue={user?.email} error={errors.email} />
              <Field name="phone" label="Phone number" type="tel" autoComplete="tel" placeholder="024 123 4567" hint="The rider will call this number." error={errors.phone} />
            </div>

            <h2 className="title mt-10 mb-4 text-xl">Delivery</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="address" label="Delivery address" autoComplete="street-address" hint="Street and house number, a landmark, or a GhanaPost GPS address." error={errors.address} className="sm:col-span-2" />
              <Field name="city" label="Town or city" autoComplete="address-level2" error={errors.city} />
              <div>
                <label htmlFor="zoneId" className="label">Region</label>
                <RegionSelect id="zoneId" name="zoneId" invalid={!!errors.zoneId} />
                {errors.zoneId ? <p id="zoneId-error" className="error">{errors.zoneId}</p> : zone?.estimate && <p className="mt-1.5 text-sm text-ash">Usually {zone.estimate}</p>}
              </div>
              <Field name="note" label="Delivery note (optional)" textarea error={errors.note} className="sm:col-span-2" />
            </div>

            <fieldset className="mt-10">
              <legend className="title mb-4 text-xl">Payment</legend>
              <div className="border border-[#a9a498]">
                {methods.map((m) => (
                  <label key={m.id} className="flex items-start gap-3 border-b border-line p-4 last:border-0 has-checked:bg-bone">
                    <input type="radio" name="paymentMethod" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="mt-1 size-4 shrink-0 accent-ink" />
                    <span><span className="block font-semibold">{m.label}</span><span className="text-sm text-ash">{m.hint}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>

        <aside aria-label="Order summary" className="bg-bone px-[clamp(1rem,3.2vw,3rem)] py-10 lg:pl-12">
          <div className="max-w-lg lg:sticky lg:top-32">
            <h2 className="title text-xl">Order summary</h2>
            <ul className="mt-5 space-y-4">
              {lines.map((l) => l.product && (
                <li key={l.key} className="flex gap-4">
                  <span className="relative aspect-4/5 w-16 shrink-0 overflow-hidden bg-sand"><ProductImage src={l.product.images[0]} alt="" sizes="64px" /></span>
                  <div className="min-w-0 flex-1"><p className="leading-snug font-semibold">{l.product.name}</p><p className="text-sm text-ash">{l.colour}, {l.size === "One Size" ? "one size" : `size ${l.size}`}, quantity {l.quantity}</p>
                    {l.available < l.quantity && <p className="error">{l.available ? `Only ${l.available} left` : "Sold out"}</p>}</div>
                  <p className="tabular-nums">{money(l.product.price * l.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-line pt-5"><Totals /></div>
            {state?.error && <p className="mt-5 border-l-2 border-alert bg-white p-4 text-alert" role="alert">{state.error}</p>}
            {ready && !valid && <p className="error mt-4">Some items are unavailable. <Link href="/cart" className="underline">Review your bag</Link>.</p>}
            <button className="btn mt-6 w-full" disabled={pending || !valid}>{pending ? "Placing your order…" : method === "paystack" ? "Continue to secure payment" : "Place order"}</button>
            <p className="mt-3 text-sm text-ash">We use these details only to deliver this order. See our <Link href="/privacy" className="underline">privacy notice</Link>.</p>
          </div>
        </aside>
      </div>
    </form>
  );
}
