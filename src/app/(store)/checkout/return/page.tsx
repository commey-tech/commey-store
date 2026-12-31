import { redirect } from "next/navigation";
import { confirmOnlinePayment, getOrderByNumber } from "@/lib/orders";

/** Where the payment provider sends customers back to. The provider, not this address, decides whether they paid. */
export default async function PaymentReturn({ searchParams }: PageProps<"/checkout/return">) {
  const search = await searchParams;
  const order = getOrderByNumber(String(search.order ?? ""));
  if (!order || order.access_token !== search.token) redirect("/");
  let outcome = "pending";
  try {
    const reference = String(search.reference ?? order.payment_reference ?? "");
    if (reference.startsWith(`${order.number}-`) && (await confirmOnlinePayment(reference))) outcome = "confirmed";
  } catch (error) {
    console.error("Could not verify payment", error);
  }
  redirect(`/order/${order.number}?token=${order.access_token}&payment=${outcome}`);
}
