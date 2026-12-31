import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/store/InfoPage";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Returns", alternates: { canonical: "/returns" } };
export default function ReturnsPage() {
  return (
    <InfoPage title="Returns">
      <p className="whitespace-pre-line">{getSettings().returnsPolicy || "Contact us with your order number and we will help."}</p>
      <p><Link href="/contact" className="btn">Contact us</Link></p>
    </InfoPage>
  );
}
