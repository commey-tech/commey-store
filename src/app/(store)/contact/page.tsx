import type { Metadata } from "next";
import { ContactForm } from "@/components/store/ContactForm";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };
export default function ContactPage() {
  const { contactEmail, contactPhone } = getSettings();
  return (
    <div className="shell grid max-w-6xl gap-12 py-12 lg:grid-cols-2 lg:gap-24 lg:py-20">
      <div>
        <h1 className="display text-5xl sm:text-7xl">Talk to us.</h1>
        <p className="mt-6 max-w-md text-lg text-ash">Questions about sizing, an order or a return. Include your order number if you have one.</p>
        {(contactEmail || contactPhone) && (
          <dl className="mt-8 space-y-3">
            {contactEmail && <div><dt className="font-semibold">Email</dt><dd><a className="link" href={`mailto:${contactEmail}`}>{contactEmail}</a></dd></div>}
            {contactPhone && <div><dt className="font-semibold">Phone</dt><dd><a className="link" href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}>{contactPhone}</a></dd></div>}
          </dl>
        )}
      </div>
      <ContactForm />
    </div>
  );
}
