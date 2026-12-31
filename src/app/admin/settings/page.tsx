import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageHead } from "@/components/admin/ui";
import { saveSettings } from "@/lib/admin-actions";
import { requireAdmin } from "@/lib/auth";
import { getSettings, getZones } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };
export default async function SettingsPage() {
  await requireAdmin();
  const s = getSettings();
  return (
    <>
      <PageHead title="Settings" />
      <ActionForm action={saveSettings} button="Save settings" className="max-w-4xl space-y-4">
        <Card title="Store">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="announcement">Announcement bar (leave blank to hide)</label><input id="announcement" name="announcement" defaultValue={s.announcement} maxLength={160} className="field" /></div>
            <div><label className="label" htmlFor="contact_email">Contact email shown to customers</label><input id="contact_email" name="contact_email" type="email" defaultValue={s.contactEmail} className="field" /></div>
            <div><label className="label" htmlFor="contact_phone">Contact phone shown to customers</label><input id="contact_phone" name="contact_phone" type="tel" defaultValue={s.contactPhone} className="field" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="returns_policy">Returns policy</label><textarea id="returns_policy" name="returns_policy" rows={4} defaultValue={s.returnsPolicy} className="field" /></div>
          </div>
        </Card>
        <Card title="Delivery">
          <div className="mb-5 max-w-xs"><label className="label" htmlFor="free_delivery_over">Free delivery from (GH₵, 0 turns it off)</label><input id="free_delivery_over" name="free_delivery_over" type="number" min={0} step="0.01" defaultValue={s.freeDeliveryOver / 100} className="field" /></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem]"><thead><tr className="border-b border-line text-left text-sm"><th className="py-2">Region</th><th>Fee (GH₵)</th><th>Usual time</th><th>Delivering</th></tr></thead>
              <tbody>{getZones(true).map((z) => (
                <tr key={z.id} className="border-b border-line last:border-0"><th scope="row" className="py-2 pr-4 text-left font-normal">{z.name}</th>
                  <td className="pr-3"><input name={`fee_${z.id}`} type="number" min={0} step="0.01" required defaultValue={z.fee / 100} aria-label={`Fee for ${z.name}`} className="field min-h-10 w-28!" /></td>
                  <td className="pr-3"><input name={`estimate_${z.id}`} defaultValue={z.estimate} maxLength={60} aria-label={`Delivery time for ${z.name}`} className="field min-h-10" /></td>
                  <td><input name={`active_${z.id}`} type="checkbox" defaultChecked={!!z.active} aria-label={`Deliver to ${z.name}`} className="size-5 accent-ink" /></td></tr>))}</tbody></table>
          </div>
        </Card>
      </ActionForm>
    </>
  );
}
