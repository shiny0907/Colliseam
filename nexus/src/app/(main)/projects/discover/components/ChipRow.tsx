"use client";
// A row of filter chips with a label (Explore: topics, roles, skills). Shows 8, then "+N more".
import { useState } from "react";
import { twMerge } from "tailwind-merge";

// values, most common first
export function countValues(list: string[]) {
  const m = new Map<string, number>();
  list.forEach((v) => m.set(v, (m.get(v) || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
}

export default function ChipRow({ label, values, value, onChange }: { label: string; values: string[]; value: string | null; onChange: (v: string | null) => void }) {
  const [open, setOpen] = useState(false);
  if (!values.length) return null;
  const LIMIT = 8;
  let shown = open ? values : values.slice(0, LIMIT);
  if (value && !shown.includes(value)) shown = [...shown, value];
  const hidden = values.length - shown.length;
  return (
    <div className="flex items-start gap-3">
      <span className="ds-overline w-24 shrink-0 pt-1.5">{label}</span>
      <div className="no-scrollbar -mr-4 flex gap-2 overflow-x-auto pr-4 md:mr-0 md:flex-wrap md:pr-0">
        {shown.map((v) => (
          <button
            key={v}
            onClick={() => onChange(value === v ? null : v)}
            aria-pressed={value === v}
            className={twMerge("ds-chip shrink-0", value === v && "ds-chip-active")}
          >
            {v}
          </button>
        ))}
        {(hidden > 0 || open) && values.length > LIMIT && (
          <button onClick={() => setOpen((o) => !o)} className="shrink-0 px-2 text-xs font-semibold text-[#8FB4FF] hover:text-white">
            {open ? "Show less" : `+${hidden} more`}
          </button>
        )}
      </div>
    </div>
  );
}

