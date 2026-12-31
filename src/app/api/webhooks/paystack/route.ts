import { confirmOnlinePayment } from "@/lib/orders";
import { validPaystackSignature } from "@/lib/payments/paystack";

export async function POST(request: Request) {
  const raw = await request.text();
  if (!validPaystackSignature(raw, request.headers.get("x-paystack-signature"))) return new Response("Invalid signature", { status: 401 });
  const event = JSON.parse(raw);
  try {
    if (event.event === "charge.success") await confirmOnlinePayment(String(event.data?.reference ?? ""));
  } catch (error) {
    console.error("Webhook could not confirm payment", error);
    return new Response("Try again", { status: 500 }); // Paystack retries on failure
  }
  return new Response("ok");
}
