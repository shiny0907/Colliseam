"use client";
// Shows the short version (first child) with a "Show all N" button that swaps in the full one (second child).
import { Children, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export default function ShowMore({ children, count, limit, label }: { children: ReactNode; count: number; limit: number; label: string }) {
  const [all, setAll] = useState(false);
  const [short, full] = Children.toArray(children);
  if (count <= limit) return <>{full}</>;
  return (
    <>
      {all ? full : short}
      <button type="button" onClick={() => setAll((a) => !a)} className="ds-btn ds-btn-ghost ds-btn-sm self-start text-white/70">
        {all ? "Show less" : `Show all ${count} ${label}`}
        <ChevronDown size={16} className={all ? "rotate-180" : ""} />
      </button>
    </>
  );
}
