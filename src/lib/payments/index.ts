import "server-only";
import type { PaymentMethod } from "../types";
import { paystack } from "./paystack";

export type VerifiedPayment = { paid: boolean; amount: number; currency: string; reference: string };

/** Implement this interface to add another provider (Hubtel, Flutterwave, Stripe…). */
export interface PaymentProvider {
  isConfigured(): boolean;
  /** Creates a payment and returns the provider's hosted checkout address. */
  start(input: { reference: string; email: string; amount: number; currency: string; returnUrl: string; orderNumber: string }): Promise<string>;
  /** Asks the provider directly whether a payment went through. Never trust the browser for this. */
  verify(reference: string): Promise<VerifiedPayment>;
}

export const onlineProvider: PaymentProvider = paystack;

export function availableMethods(): { id: PaymentMethod; label: string; hint: string }[] {
  const methods: { id: PaymentMethod; label: string; hint: string }[] = [
    { id: "cash_on_delivery", label: "Cash on delivery", hint: "Pay in cash when your order arrives." },
    { id: "momo_on_delivery", label: "Mobile money on delivery", hint: "Send mobile money when your order arrives." },
  ];
  if (onlineProvider.isConfigured()) {
    methods.unshift({ id: "paystack", label: "Pay online now", hint: "Card or mobile money, on Paystack’s secure page." });
  }
  return methods;
}

export const METHOD_LABELS: Record<PaymentMethod, string> = {
  cash_on_delivery: "Cash on delivery",
  momo_on_delivery: "Mobile money on delivery",
  paystack: "Online (Paystack)",
};
