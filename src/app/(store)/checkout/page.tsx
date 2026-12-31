import type { Metadata } from "next";
import { CheckoutForm } from "@/components/store/CheckoutForm";
import { getUser } from "@/lib/auth";
import { availableMethods } from "@/lib/payments";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default async function CheckoutPage() {
  const user = await getUser();
  return <CheckoutForm methods={availableMethods()} user={user && { name: user.name, email: user.email }} />;
}
