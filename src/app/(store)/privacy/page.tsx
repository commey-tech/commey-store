import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/store/InfoPage";

export const metadata: Metadata = { title: "Privacy", alternates: { canonical: "/privacy" } };
export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy" intro="What this website keeps about you, and why.">
      <h2>When you order</h2>
      <p>We store your name, email, phone number, delivery address and what you bought, so we can deliver the order and help if something goes wrong.</p>
      <h2>When you pay online</h2>
      <p>Card and mobile money details are entered on the payment provider’s own page. They never reach this website. We receive only confirmation that a payment was made.</p>
      <h2>When you create an account</h2>
      <p>We store your name, email and a scrambled form of your password that cannot be read back.</p>
      <h2>On your device</h2>
      <p>Your bag, wishlist and chosen region are saved in your own browser. One cookie keeps you signed in. We do not use advertising or tracking cookies.</p>
      <h2>Photographs</h2>
      <p>Some pictures are loaded from Unsplash, which will see the request for the image from your browser.</p>
      <h2>Your choices</h2>
      <p>To see, correct or delete what we hold about you, or to leave the newsletter, <Link href="/contact" className="underline underline-offset-4">send us a message</Link>.</p>
    </InfoPage>
  );
}
