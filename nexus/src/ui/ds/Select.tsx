"use client";
// The one dropdown for picking a value (instead of the browser's own <select>, which can't be styled).
// It looks like a ds-input and opens a ds-menu list; arrow keys, Enter and Esc work. The list renders in a
// portal at the button's position, so a dialog's or card's overflow never cuts it off; it opens upward when
// there's no room below.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { twMerge } from "tailwind-merge";

type Option = { value: string; label: string };
type Pos = { left: number; width: number; top?: number; bottom?: number };

export default function Select({ value, onChange, options, label, className }: { value: string; onChange: (v: string) => void; options: Option[]; label: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [pos, setPos] = useState<Pos | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);

  const place = () => {
    const r = button.current?.getBoundingClientRect();
    if (!r) return;
    const below = window.innerHeight - r.bottom;
    const need = Math.min(options.length * 40 + 16, 320);
    const up = below < need + 8 && r.top > below;
    setPos(up ? { left: r.left, width: r.width, bottom: window.innerHeight - r.top + 6 } : { left: r.left, width: r.width, top: r.bottom + 6 });
  };

  useLayoutEffect(() => {
    if (open) place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setHi(Math.max(0, options.findIndex((o) => o.value === value)));
    const away = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!button.current?.contains(t) && !list.current?.contains(t)) setOpen(false);
    };
    // scrolling anything but the list itself closes it (it would drift from its button)
    const scrolled = (e: Event) => !list.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", away);
    window.addEventListener("scroll", scrolled, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("scroll", scrolled, true);
      window.removeEventListener("resize", place);
    };
    // only when it opens: options is often a new array each render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
    button.current?.focus();
  };

  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      setHi((h) => (h + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (open) pick(options[hi].value);
      else setOpen(true);
    } else if (e.key === "Escape" && open) {
      // keep a dialog around it open
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      setOpen(false);
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div className={twMerge("relative", className)}>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={key}
        className={twMerge("ds-input flex w-full cursor-pointer items-center justify-between gap-3 text-left", open && "border-primary/60")}
      >
        <span className={twMerge("truncate", !current && "text-white/45")}>{current?.label ?? label}</span>
        <ChevronDown size={16} className={twMerge("shrink-0 text-white/50 transition-transform", open && "rotate-180")} />
      </button>
      {open &&
        pos &&
        createPortal(
          <div
            ref={list}
            role="listbox"
            aria-label={label}
            className="ds-menu ds-pop-in scroll fixed z-[100] max-h-[320px] overflow-y-auto"
            style={{ left: pos.left, minWidth: pos.width, top: pos.top, bottom: pos.bottom }}
          >
            {options.map((o, i) => (
              <button
                key={o.value}
                type="button"
                role="option"
                aria-selected={o.value === value}
                onMouseEnter={() => setHi(i)}
                onClick={() => pick(o.value)}
                className={twMerge("ds-menu-item whitespace-nowrap", i === hi && "bg-blackLight text-white")}
              >
                <span className="flex-1">{o.label}</span>
                {o.value === value && <Check size={16} className="shrink-0 text-[#8FB4FF]" />}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
