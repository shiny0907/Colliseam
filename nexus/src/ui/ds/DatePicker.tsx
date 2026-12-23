"use client";
// The one date field (instead of the browser's own date input, which can't be styled). It looks like a
// ds-input and opens a month calendar in a portal, so a dialog's overflow never cuts it off. Arrow keys
// move a day or a week, Page Up/Down a month, Enter picks, Esc closes. "Clear" empties it.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import { twMerge } from "tailwind-merge";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const W = 296;
const day0 = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const same = (a: Date | null, b: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => {
  const x = new Date(d.getFullYear(), d.getMonth() + n, 1);
  return new Date(x.getFullYear(), x.getMonth(), Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate()));
};
export const formatDay = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric" });

/** value and onChange use Date (midday local, so time zones never shift the day) or null.
 *  compact: a small chip-sized button (for quick add), cleared from the calendar's Clear. */
export default function DatePicker({ value, onChange, label, placeholder = "Pick a date", className, compact }: { value: Date | null; onChange: (d: Date | null) => void; label: string; placeholder?: string; className?: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => day0(value || new Date()));
  const [focus, setFocus] = useState(() => day0(value || new Date()));
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const today = day0(new Date());

  const place = () => {
    const r = button.current?.getBoundingClientRect();
    if (!r) return;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - W - 8));
    const up = window.innerHeight - r.bottom < 360 && r.top > window.innerHeight - r.bottom;
    setPos(up ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 });
  };
  useLayoutEffect(() => {
    if (!open) return;
    const start = day0(value || new Date());
    setView(start);
    setFocus(start);
    place();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !button.current?.contains(e.target as Node) && !pop.current?.contains(e.target as Node) && setOpen(false);
    const scrolled = (e: Event) => !pop.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", away);
    window.addEventListener("scroll", scrolled, true);
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("scroll", scrolled, true);
      window.removeEventListener("resize", place);
    };
  }, [open]);

  const pick = (d: Date | null) => {
    onChange(d ? new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12) : null);
    setOpen(false);
    button.current?.focus();
  };
  const go = (d: Date) => {
    setFocus(d);
    if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) setView(d);
  };
  const key = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") (e.preventDefault(), setOpen(true));
      return;
    }
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
    };
    if (moves[e.key]) return e.preventDefault(), go(moves[e.key]());
    if (e.key === "Enter" || e.key === " ") return e.preventDefault(), pick(focus);
    if (e.key === "Escape") {
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      setOpen(false);
    }
    if (e.key === "Tab") setOpen(false);
  };

  const first = new Date(view.getFullYear(), view.getMonth(), 1);
  const start = addDays(first, -first.getDay());
  const cells = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const weeks = cells[35].getMonth() === view.getMonth() ? 6 : 5;

  return (
    <div className={twMerge("relative", className)}>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={key}
        className={
          compact
            ? twMerge("ds-chip h-7 cursor-pointer gap-1.5 px-2.5 outline-none transition-colors hover:bg-blackLighter hover:text-white focus-visible:ring-2 focus-visible:ring-primary/60", open && "bg-blackLighter text-white", value && "text-white")
            : twMerge("ds-input flex w-full cursor-pointer items-center gap-2.5 text-left", open && "border-primary/60", value && "pr-10")
        }
      >
        <CalendarDays size={compact ? 13 : 16} strokeWidth={1.75} className={twMerge("shrink-0", compact ? "text-white/60" : "text-white/50")} />
        <span className={twMerge("truncate", !value && !compact && "text-white/40")}>{value ? formatDay(value) : placeholder}</span>
      </button>
      {value && !compact && (
        <button type="button" onClick={() => onChange(null)} className="ds-icon-btn absolute right-1.5 top-1/2 size-7 -translate-y-1/2" aria-label={`Clear ${label.toLowerCase()}`} title="Clear">
          <X size={14} />
        </button>
      )}
      {open &&
        pos &&
        createPortal(
          <div ref={pop} role="dialog" aria-label={label} onKeyDown={key} className="ds-popover ds-pop-in fixed z-[100] p-3" style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: W }}>
            <div className="mb-2 flex items-center justify-between">
              <button type="button" onClick={() => go(addMonths(focus, -1))} className="ds-icon-btn ds-icon-btn-sm" aria-label="Previous month">
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm font-semibold text-white" aria-live="polite">
                {MONTHS[view.getMonth()]} {view.getFullYear()}
              </span>
              <button type="button" onClick={() => go(addMonths(focus, 1))} className="ds-icon-btn ds-icon-btn-sm" aria-label="Next month">
                <ChevronRight size={16} />
              </button>
            </div>
            <div className="grid grid-cols-7 text-center">
              {DAYS.map((d) => (
                <span key={d} className="pb-1 text-[11px] font-semibold text-white/40">
                  {d}
                </span>
              ))}
              {cells.slice(0, weeks * 7).map((d) => {
                const out = d.getMonth() !== view.getMonth();
                const chosen = same(d, value);
                const isToday = same(d, today);
                const focused = same(d, focus);
                return (
                  <button
                    key={+d}
                    type="button"
                    tabIndex={-1}
                    onClick={() => pick(d)}
                    aria-label={d.toDateString()}
                    aria-pressed={chosen}
                    className={twMerge(
                      "mx-auto flex size-9 items-center justify-center rounded-full text-sm font-medium transition-colors",
                      out ? "text-white/25" : "text-white/85",
                      !chosen && "hover:bg-blackLight hover:text-white",
                      focused && !chosen && "ring-1 ring-inset ring-white/25",
                      isToday && !chosen && "font-bold text-[#8FB4FF]",
                      chosen && "bg-primary text-white",
                    )}
                  >
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-blackLighter pt-2">
              <button type="button" onClick={() => pick(null)} className="ds-btn ds-btn-sm ds-btn-tertiary">
                Clear
              </button>
              <button type="button" onClick={() => pick(today)} className="ds-btn ds-btn-sm ds-btn-tertiary">
                Today
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
