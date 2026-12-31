import type { OrderStatus, PaymentStatus } from "@/lib/types";

export function PageHead({ title, children }: { title: React.ReactNode; children?: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="title text-3xl">{title}</h1>{children}</div>;
}
export function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return <section className={`bg-white p-5 ${className}`}>{title && <h2 className="mb-4 text-lg font-semibold">{title}</h2>}{children}</section>;
}
export const STATUS_LABEL: Record<OrderStatus, string> = { new: "New", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
export const PAYMENT_LABEL: Record<PaymentStatus, string> = { unpaid: "Unpaid", paid: "Paid", refunded: "Refunded" };
export function Tag({ children, strong }: { children: React.ReactNode; strong?: boolean }) {
  return <span className={`inline-block px-2 py-0.5 text-[13px] whitespace-nowrap ${strong ? "bg-ink text-white" : "bg-bone"}`}>{children}</span>;
}
export const th = "px-3 py-3 text-left text-sm font-semibold whitespace-nowrap";
export const td = "px-3 py-3 align-middle";
