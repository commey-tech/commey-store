import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentProvider } from "./index";

const API = "https://api.paystack.co";
const key = () => process.env.PAYSTACK_SECRET_KEY?.trim() || "";

async function call(path: string, init?: RequestInit) {
  const res = await fetch(API + path, {
    ...init,
    headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.status) throw new Error(`Paystack: ${body?.message ?? `HTTP ${res.status}`}`);
  return body.data;
}

export const paystack: PaymentProvider = {
  isConfigured: () => key().startsWith("sk_"),

  async start({ reference, email, amount, currency, returnUrl, orderNumber }) {
    const data = await call("/transaction/initialize", {
      method: "POST",
      body: JSON.stringify({
        reference, email, amount, currency, callback_url: returnUrl,
        channels: ["card", "mobile_money"], metadata: { order_number: orderNumber },
      }),
    });
    return data.authorization_url as string;
  },

  async verify(reference) {
    const data = await call(`/transaction/verify/${encodeURIComponent(reference)}`);
    return { paid: data.status === "success", amount: data.amount, currency: data.currency, reference: data.reference };
  },
};

export function validPaystackSignature(rawBody: string, signature: string | null): boolean {
  if (!signature || !key()) return false;
  const expected = Buffer.from(createHmac("sha512", key()).update(rawBody).digest("hex"));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
