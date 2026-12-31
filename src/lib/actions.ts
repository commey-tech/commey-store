"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clientIp, createSession, destroySession, getUser, newId, rateLimit } from "./auth";
import { get, run } from "./db";
import { normaliseGhanaPhone } from "./format";
import { createOrder, getOrderByNumber, OrderError, startOnlinePayment } from "./orders";
import { hashPassword, verifyPassword } from "./password";
import { availableMethods } from "./payments";
import type { FormState, PaymentMethod } from "./types";

const email = z.string().trim().toLowerCase().max(200).pipe(z.email("Enter a valid email address."));
const text = (label: string, min: number, max: number) =>
  z.string().trim().min(min, `Enter ${label}.`).max(max, `That is too long (${max} characters at most).`);

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}
const MINUTE = 60_000;

/** Only ever redirect to a path on this site. */
const safeNext = (value: FormDataEntryValue | null) => {
  const path = String(value ?? "");
  return /^\/(?![/\\])[\w\-/?=&.%]*$/.test(path) ? path : "/account";
};

/* ---------- Accounts ---------- */

const DUMMY_HASH = hashPassword("timing-equaliser");

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const address = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!rateLimit(`login:${await clientIp()}`, 20, 15 * MINUTE) || !rateLimit(`login:${address}`, 8, 15 * MINUTE)) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }
  const user = get<{ id: string; password_hash: string; role: string }>("SELECT id, password_hash, role FROM users WHERE email = ?", address);
  // Always run the hash so response time does not reveal which emails have accounts.
  const ok = verifyPassword(password.slice(0, 200), user?.password_hash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "That email and password do not match." };
  await createSession(user.id);
  const next = safeNext(form.get("next"));
  redirect(user.role === "admin" && next === "/account" ? "/admin" : next);
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({
    name: text("your name", 2, 100),
    email,
    password: z.string().min(10, "Use at least 10 characters.").max(200),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };
  if (!rateLimit(`register:${await clientIp()}`, 10, 60 * MINUTE)) return { error: "Too many attempts. Please try again later." };
  const { data } = parsed;
  if (get("SELECT 1 FROM users WHERE email = ?", data.email)) return { fields: { email: "There is already an account with this email. Sign in instead." } };
  const id = newId();
  run("INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
    id, data.email, data.name, hashPassword(data.password), new Date().toISOString());
  await createSession(id);
  redirect(safeNext(form.get("next")));
}

export async function signOut() {
  await destroySession();
  redirect("/account");
}

/* ---------- Checkout ---------- */

const checkoutSchema = z.object({
  name: text("your full name", 2, 100),
  email,
  phone: z.string().transform((value, ctx) => {
    const phone = normaliseGhanaPhone(value);
    if (!phone) ctx.addIssue({ code: "custom", message: "Enter a Ghanaian number, such as 024 123 4567 or +233 24 123 4567." });
    return phone ?? "";
  }),
  address: text("a street address, landmark or GhanaPost GPS address", 5, 300),
  city: text("your town or city", 2, 100),
  zoneId: z.string("Choose your region.").min(1, "Choose your region."),
  note: z.string().trim().max(500, "Please keep notes under 500 characters.").default(""),
  paymentMethod: z.string("Choose a payment method."),
  expectedTotal: z.coerce.number().int(),
  lines: z.string().transform((value, ctx) => {
    try { return JSON.parse(value); } catch { ctx.addIssue({ code: "custom", message: "Your bag could not be read." }); return z.NEVER; }
  }).pipe(z.array(z.object({
    productId: z.string().max(80), size: z.string().max(40), colour: z.string().max(40), quantity: z.number().int().min(1).max(10),
  })).min(1, "Your bag is empty.").max(50)),
});

export type CheckoutState = { error?: string; fields?: Record<string, string>; redirectTo?: string; external?: boolean } | null;

export async function placeOrder(_: CheckoutState, form: FormData): Promise<CheckoutState> {
  const parsed = checkoutSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const fields = fieldErrors(parsed.error);
    return { fields, error: fields.lines ?? "Please check the highlighted fields." };
  }
  const { data } = parsed;
  if (!availableMethods().some((m) => m.id === data.paymentMethod)) return { error: "Choose a payment method." };
  if (!rateLimit(`order:${await clientIp()}`, 15, 60 * MINUTE)) return { error: "Too many orders from this connection. Please try again later." };

  let order;
  try {
    order = createOrder({ ...data, paymentMethod: data.paymentMethod as PaymentMethod, userId: (await getUser())?.id ?? null });
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    console.error("Order failed", error);
    return { error: "We could not place your order. Nothing has been charged. Please try again." };
  }

  const orderPage = `/order/${order.number}?token=${order.access_token}`;
  if (order.payment_method === "paystack") {
    try {
      return { redirectTo: await startOnlinePayment(order), external: true };
    } catch (error) {
      console.error("Payment could not start", error);
      return { redirectTo: `${orderPage}&payment=failed` };
    }
  }
  return { redirectTo: orderPage };
}

/** Lets a customer finish paying for an online order they left unpaid. */
export async function retryPayment(form: FormData) {
  const order = getOrderByNumber(String(form.get("number")));
  if (!order || order.access_token !== form.get("token") || order.payment_method !== "paystack") redirect("/");
  const page = `/order/${order.number}?token=${order.access_token}`;
  if (order.payment_status !== "unpaid" || order.status === "cancelled") redirect(page);
  let url: string;
  try {
    url = await startOnlinePayment(order);
  } catch (error) {
    console.error("Payment could not start", error);
    url = `${page}&payment=failed`;
  }
  redirect(url);
}

/* ---------- Newsletter and contact ---------- */

export async function subscribe(_: FormState, form: FormData): Promise<FormState> {
  const parsed = email.safeParse(form.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!rateLimit(`subscribe:${await clientIp()}`, 10, 60 * MINUTE)) return { error: "Too many attempts. Please try again later." };
  run("INSERT INTO subscribers (email, created_at) VALUES (?, ?) ON CONFLICT(email) DO NOTHING", parsed.data, new Date().toISOString());
  return { ok: true };
}

export async function sendMessage(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({
    name: text("your name", 2, 100),
    email,
    order_number: z.string().trim().max(20).default(""),
    body: text("a message", 10, 3000),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };
  if (!rateLimit(`contact:${await clientIp()}`, 5, 60 * MINUTE)) return { error: "Too many messages. Please try again later." };
  const m = parsed.data;
  run("INSERT INTO messages (name, email, order_number, body, created_at) VALUES (?, ?, ?, ?, ?)", m.name, m.email, m.order_number, m.body, new Date().toISOString());
  return { ok: true };
}
