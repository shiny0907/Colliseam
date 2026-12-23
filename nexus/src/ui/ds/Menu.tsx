"use client";
// The one dropdown menu: the "…" More menus on posts, replies, messages and cards.
// It opens under its button (or above when there is no room), and closes on Esc, a click outside,
// scrolling or choosing an item. Arrow keys move between items. It renders in a portal, so a card's
// overflow never cuts it off.
// Right-click works too: a … menu also opens at the pointer when you right-click the row or card it belongs to
// (the nearest [data-menu-host], else the nearest article or li). Shift + right-click, text fields and selected text
// keep the browser's own menu.
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, MoreHorizontal, type LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type MenuItem =
  | {
      label: string;
      icon?: LucideIcon;
      onSelect?: () => void;
      href?: string;
      danger?: boolean;
      hint?: string; // a short note under the label
      disabled?: boolean;
      checked?: boolean; // the current choice in a pick-one list: a check at the end
    }
  | "separator"
  | null
  | false
  | undefined;

type Props = {
  items: MenuItem[];
  label?: string; // the button's accessible name
  align?: "start" | "end";
  trigger?: ReactNode; // what the button shows (defaults to "…")
  triggerClassName?: string;
  width?: number;
  onOpenChange?: (open: boolean) => void;
  context?: boolean; // open on right-click of its row or card (default: on for … menus, off for menus with their own trigger)
};

export default function Menu({ items, label = "More options", align = "end", trigger, triggerClassName, width = 224, onOpenChange, context = trigger === undefined }: Props) {
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const at = useRef<{ x: number; y: number } | null>(null); // where a right-click opened it
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  // no separator at the start or end, and never two in a row
  const list = (items.filter(Boolean) as Exclude<MenuItem, null | false | undefined>[]).filter((it, i, all) => it !== "separator" || (i > 0 && i < all.length - 1 && all[i + 1] !== "separator"));

  const set = useCallback(
    (v: boolean) => {
      setOpen(v);
      onOpenChange?.(v);
    },
    [onOpenChange],
  );

  // place it under the button, flip above when it would run off the bottom, keep it on screen
  useLayoutEffect(() => {
    if (!open || !btn.current) return;
    const h = menu.current?.offsetHeight || 0;
    if (at.current) {
      const { x, y } = at.current;
      const top = y + h > window.innerHeight - 8 ? Math.max(8, y - h) : y;
      setPos({ top, left: Math.max(8, Math.min(x, window.innerWidth - width - 8)) });
      return;
    }
    const r = btn.current.getBoundingClientRect();
    const below = r.bottom + 6;
    const top = below + h > window.innerHeight - 8 && r.top - 6 - h > 8 ? r.top - 6 - h : below;
    let left = align === "end" ? r.right - width : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - width - 8));
    setPos({ top, left });
  }, [open, align, width]);

  useEffect(() => {
    if (!open) return;
    const items = () => [...(menu.current?.querySelectorAll<HTMLElement>("[role=menuitem]:not([aria-disabled=true])") || [])];
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        set(false);
        btn.current?.focus();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const all = items();
        const i = all.indexOf(document.activeElement as HTMLElement);
        all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1 + (i < 0 ? 1 : 0))) % all.length]?.focus();
      } else if (e.key === "Tab") set(false);
    };
    const down = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !btn.current?.contains(t)) set(false);
    };
    const away = (e: Event) => {
      if (menu.current?.contains(e.target as Node)) return;
      set(false);
    };
    document.addEventListener("keydown", key, true);
    document.addEventListener("mousedown", down);
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", away);
    return () => {
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("mousedown", down);
      window.removeEventListener("scroll", away, true);
      window.removeEventListener("resize", away);
    };
  }, [open, set]);

  // right-click on the row or card this menu belongs to
  useEffect(() => {
    if (!context || !btn.current) return;
    const host = btn.current.closest<HTMLElement>("[data-menu-host]") || btn.current.parentElement?.closest<HTMLElement>("article, li");
    if (!host) return;
    const right = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (e.shiftKey || (e as any).dsMenu || t.closest("input, textarea, [contenteditable=true]") || String(window.getSelection() || "").trim()) return;
      (e as any).dsMenu = true; // the innermost menu wins (a reply inside a post)
      e.preventDefault();
      at.current = { x: e.clientX, y: e.clientY };
      setPos(null);
      set(true);
      setTimeout(() => menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus({ preventScroll: true }), 0);
    };
    host.addEventListener("contextmenu", right);
    return () => host.removeEventListener("contextmenu", right);
  }, [context, set]);

  const choose = (fn?: () => void) => {
    set(false);
    fn?.();
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          at.current = null;
          set(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            at.current = null;
            set(true);
            setTimeout(() => menu.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus(), 0);
          }
        }}
        className={twMerge("ds-icon-btn ds-icon-btn-sm", open && "bg-blackLight text-white", triggerClassName)}
      >
        {trigger ?? <MoreHorizontal size={18} />}
      </button>
      {open &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            aria-label={label}
            onClick={(e) => e.stopPropagation()}
            className="ds-menu ds-panel-in fixed z-[80]"
            style={{ width, top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
          >
            {list.map((it, i) =>
              it === "separator" ? (
                <div key={i} role="separator" className="ds-menu-sep" />
              ) : it.href ? (
                <Link key={i} role="menuitem" href={it.href} onClick={() => choose(it.onSelect)} className={twMerge("ds-menu-item", it.danger && "ds-menu-item-danger")}>
                  <Row it={it} />
                </Link>
              ) : (
                <button
                  key={i}
                  type="button"
                  role="menuitem"
                  aria-disabled={it.disabled || undefined}
                  disabled={it.disabled}
                  onClick={() => choose(it.onSelect)}
                  className={twMerge("ds-menu-item", it.danger && "ds-menu-item-danger")}
                >
                  <Row it={it} />
                </button>
              ),
            )}
          </div>,
          document.body,
        )}
    </>
  );
}

function Row({ it }: { it: Exclude<MenuItem, "separator" | null | false | undefined> }) {
  const Icon = it.icon;
  return (
    <>
      {Icon && <Icon size={18} strokeWidth={1.75} className="shrink-0" />}
      <span className="min-w-0 flex-1">
        <span className="block">{it.label}</span>
        {it.hint && <span className="block text-xs font-normal text-white/45">{it.hint}</span>}
      </span>
      {it.checked && <Check size={16} strokeWidth={2.25} className="shrink-0 text-[#8FB4FF]" />}
    </>
  );
}
