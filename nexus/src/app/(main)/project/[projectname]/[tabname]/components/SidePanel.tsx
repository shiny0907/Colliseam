"use client";
// The panel on the right of a channel (wide screens only): tabs such as Members, Pins and Links.
// Whether it's open is remembered across channels.
import { useEffect, useState, type ReactNode } from "react";
import { PanelRight } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { UnderlineTabs } from "@/ui/ds";

const KEY = "colliseam:side-panel";

export function useSidePanel() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const v = localStorage.getItem(KEY);
    if (v) setOpen(v === "1");
  }, []);
  const toggle = (next?: boolean) =>
    setOpen((o) => {
      const v = next ?? !o;
      localStorage.setItem(KEY, v ? "1" : "0");
      return v;
    });
  return { open, toggle };
}

export function SidePanelButton({ open, onClick }: { open: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={twMerge("ds-icon-btn ds-icon-btn-md hidden xl:inline-flex", open && "bg-blackLight text-white")}
      aria-label={open ? "Hide side panel" : "Show side panel"}
      aria-pressed={open}
      title={open ? "Hide side panel" : "Show side panel"}
    >
      <PanelRight size={18} strokeWidth={1.75} />
    </button>
  );
}

export default function SidePanel<T extends string>({ open, tabs, tab, onTab }: { open: boolean; tabs: { label: T; content: ReactNode }[]; tab: T; onTab: (t: T) => void }) {
  const current = tabs.find((t) => t.label === tab) || tabs[0];
  return (
    <aside className={twMerge("ds-side-panel", !open && "xl:hidden")} aria-label="Side panel">
      <UnderlineTabs tabs={tabs.map((t) => t.label)} value={current.label} onChange={onTab} className="shrink-0 px-5 pt-4" />
      <div className="scroll min-h-0 flex-1 overflow-y-auto px-3 py-4">{current.content}</div>
    </aside>
  );
}
