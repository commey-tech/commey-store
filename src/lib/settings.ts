import "server-only";
import { all } from "./db";
import type { Zone } from "./types";

export type Settings = {
  freeDeliveryOver: number;
  announcement: string;
  contactEmail: string;
  contactPhone: string;
  returnsPolicy: string;
};

export function getSettings(): Settings {
  const s = Object.fromEntries(all<{ key: string; value: string }>("SELECT key, value FROM settings").map((r) => [r.key, r.value]));
  return {
    freeDeliveryOver: Number(s.free_delivery_over) || 0,
    announcement: s.announcement ?? "",
    contactEmail: s.contact_email ?? "",
    contactPhone: s.contact_phone ?? "",
    returnsPolicy: s.returns_policy ?? "",
  };
}

export function getZones(includeInactive = false): Zone[] {
  return all<Zone>(`SELECT * FROM delivery_zones ${includeInactive ? "" : "WHERE active = 1"} ORDER BY position, name`);
}

export function deliveryFee(subtotal: number, zone: Pick<Zone, "fee">, freeOver: number): number {
  return freeOver > 0 && subtotal >= freeOver ? 0 : zone.fee;
}
