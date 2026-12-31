import type { Metadata } from "next";
import { InfoPage } from "@/components/store/InfoPage";

export const metadata: Metadata = { title: "Size guide", description: "Shoe, clothing and belt sizes with measurements in centimetres.", alternates: { canonical: "/size-guide" } };
const TABLES: { title: string; note: string; head: string[]; rows: string[][] }[] = [
  { title: "Shoes", note: "Stand on paper, mark your heel and longest toe, and measure between them. Go up if you fall between sizes.", head: ["EU", "UK", "Foot length"],
    rows: [["36", "3.5", "22.5 cm"], ["37", "4", "23.5 cm"], ["38", "5", "24 cm"], ["39", "6", "25 cm"], ["40", "6.5", "25.5 cm"], ["41", "7.5", "26 cm"], ["42", "8", "27 cm"], ["43", "9", "27.5 cm"], ["44", "9.5", "28 cm"], ["45", "10.5", "29 cm"]] },
  { title: "Clothing", note: "Measure around the fullest part of the chest and the narrowest part of the waist.", head: ["Size", "Men: chest", "Women: bust", "Women: waist"],
    rows: [["XS", "–", "80–84 cm", "62–66 cm"], ["S", "88–94 cm", "84–88 cm", "66–70 cm"], ["M", "95–101 cm", "89–94 cm", "71–76 cm"], ["L", "102–108 cm", "95–101 cm", "77–83 cm"], ["XL", "109–116 cm", "102–109 cm", "84–91 cm"], ["XXL", "117–124 cm", "–", "–"]] },
  { title: "Trousers and jeans", note: "Sizes are the waist in inches.", head: ["Size", "Waist"], rows: [["28", "71 cm"], ["30", "76 cm"], ["32", "81 cm"], ["34", "86 cm"], ["36", "91 cm"], ["38", "97 cm"]] },
];
export default function SizeGuide() {
  return (
    <InfoPage title="Size guide" intro="General measurements for most pieces. Where something fits large or small, its own page says so.">
      {TABLES.map((t) => (
        <section key={t.title} className="space-y-3">
          <h2>{t.title}</h2><p>{t.note}</p>
          <div className="overflow-x-auto"><table className="w-full text-left tabular-nums"><thead><tr className="border-b border-ink">{t.head.map((h) => <th key={h} className="py-3 pr-4">{h}</th>)}</tr></thead>
            <tbody>{t.rows.map((r) => <tr key={r[0]} className="border-b border-line">{r.map((c, i) => <td key={i} className="py-2.5 pr-4 whitespace-nowrap">{c}</td>)}</tr>)}</tbody></table></div>
        </section>
      ))}
    </InfoPage>
  );
}
