"use client";

import { X } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  side: "left" | "right" | "top";
  label: string;
  children: React.ReactNode;
  /** Closes when the visitor moves to another page. Off for filters, which change the address themselves. */
  closeOnNavigate?: boolean;
  className?: string;
};

export function Sheet({ open, onClose, side, label, children, closeOnNavigate = true, className = "" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const place = `${usePathname()}?${useSearchParams()}`;
  const lastPlace = useRef(place);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (lastPlace.current === place) return;
    lastPlace.current = place;
    if (closeOnNavigate) onClose();
  }, [place, closeOnNavigate, onClose]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={`sheet sheet-${side} ${className}`}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {children}
    </dialog>
  );
}

export function SheetHeader({ title, onClose }: { title: React.ReactNode; onClose: () => void }) {
  return (
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pr-2 pl-5">
      <h2 className="title text-lg">{title}</h2>
      <button type="button" className="icon-btn hover:opacity-60" onClick={onClose} aria-label="Close"><X size={20} strokeWidth={1.5} /></button>
    </div>
  );
}
