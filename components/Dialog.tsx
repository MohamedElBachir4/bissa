"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void; className: string; label: string; children: ReactNode };

export function Dialog({ open, onClose, className, label, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      // A click on the backdrop, or on any link inside, closes the panel.
      onClick={(e) => {
        if (e.target === ref.current || (e.target as HTMLElement).closest("a")) onClose();
      }}
      className={`bg-ivory p-6 text-ink backdrop:bg-ink/40 ${className}`}
    >
      {children}
    </dialog>
  );
}
