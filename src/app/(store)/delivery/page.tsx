import type { Metadata } from "next";
import { InfoPage } from "@/components/store/InfoPage";
import { money } from "@/lib/format";
import { getSettings, getZones } from "@/lib/settings";

export const metadata: Metadata = { title: "Delivery in Accra and across Ghana", description: "Delivery fees and times for every region of Ghana.", alternates: { canonical: "/delivery" } };
export default function DeliveryPage() {
  const zones = getZones();
  const { freeDeliveryOver } = getSettings();
  const accra = zones.find((z) => z.id === "greater-accra");
  return (
    <InfoPage title="Delivery" intro={accra ? `In Accra and Tema, delivery is ${accra.fee ? money(accra.fee) : "free"}${accra.estimate ? ` and usually takes ${accra.estimate}` : ""}. Everywhere else in Ghana is listed below.` : "Fees and times for each region."}>
      {freeDeliveryOver > 0 && <p className="bg-bone p-5 font-semibold text-ink">Orders of {money(freeDeliveryOver)} or more are delivered free.</p>}
      <table className="w-full text-left">
        <thead><tr className="border-b border-ink"><th className="py-3 pr-4">Region</th><th className="py-3 pr-4">Usual time</th><th className="py-3 text-right">Fee</th></tr></thead>
        <tbody>{zones.map((z) => <tr key={z.id} className="border-b border-line"><th scope="row" className="py-3 pr-4 font-normal">{z.name}</th><td className="py-3 pr-4">{z.estimate}</td><td className="py-3 text-right tabular-nums">{z.fee ? money(z.fee) : "Free"}</td></tr>)}</tbody>
      </table>
      <h2>Your address</h2>
      <p>Give a street and house number, a well-known landmark, or your GhanaPost GPS address. The rider will call the phone number on the order, so please use one that will be answered.</p>
      <h2>Outside Ghana</h2>
      <p>We deliver within Ghana only for now.</p>
    </InfoPage>
  );
}
