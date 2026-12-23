"use client";
// The one dialog: a centered card over a dim backdrop (a sheet from the bottom on phones).
// Esc and the backdrop close it, Tab stays inside it, and focus goes back where it was.
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { twMerge } from "tailwind-merge";

type Props = {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  width?: number;
  className?: string;
};

export default function Dialog({ open, onClose, title, children, footer, width = 420, className }: Props) {
  const box = useRef<HTMLDivElement>(null);
  // the latest onClose, so a new function each render doesn't re-run the effect (and steal focus from a field)
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const first = box.current?.querySelector<HTMLElement>("[autofocus], input, textarea, button:not([data-close])");
    (first || box.current)?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close.current();
      } else if (e.key === "Tab" && box.current) {
        const all = [...box.current.querySelectorAll<HTMLElement>("button, a[href], input, textarea, select, [tabindex]:not([tabindex='-1'])")].filter((x) => !x.hasAttribute("disabled"));
        if (!all.length) return;
        const i = all.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) (e.preventDefault(), all[all.length - 1].focus());
        else if (!e.shiftKey && i === all.length - 1) (e.preventDefault(), all[0].focus());
      }
    };
    document.addEventListener("keydown", key, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key, true);
      document.body.style.overflow = overflow;
      back?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="ds-fade-in fixed inset-0 z-[90] flex items-end justify-center bg-black/60 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onClick={(e) => e.stopPropagation()}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        className={twMerge("ds-dialog ds-pop-in flex max-h-[90vh] w-full flex-col rounded-b-none outline-none sm:rounded-b-2xl", className)}
        style={{ maxWidth: width }}
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-2 pt-5">
          <h2 className="ds-h3 text-lg">{title}</h2>
          <button type="button" data-close onClick={onClose} className="ds-icon-btn ds-icon-btn-sm -mr-1.5 -mt-1" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children && <div className="scroll overflow-y-auto px-5 pb-2 text-[15px] leading-6 text-white/70">{children}</div>}
        {footer && <div className="flex justify-end gap-2 px-5 pb-5 pt-4">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
