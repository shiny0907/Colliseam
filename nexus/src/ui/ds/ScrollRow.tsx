"use client";
// A row that scrolls sideways with no scrollbar: round arrow buttons sit on the edges where there's more to see,
// over a soft fade, and the mouse wheel scrolls it sideways too.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { twMerge } from "tailwind-merge";

export default function ScrollRow({ children, className, fade = "from-black" }: { children: ReactNode; className?: string; fade?: string }) {
  const row = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 2, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || el.scrollWidth <= el.clientWidth) return;
      const max = el.scrollWidth - el.clientWidth;
      if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", wheel);
    };
  }, [measure]);

  const go = (d: -1 | 1) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.75, behavior: "smooth" });

  const arrow = (d: -1 | 1) => (
    <div className={twMerge("pointer-events-none absolute inset-y-0 flex w-14 items-center bg-gradient-to-r to-transparent", d < 0 ? "left-0 justify-start pl-2" : "right-0 flex-row-reverse justify-start bg-gradient-to-l pr-2", fade)}>
      <button
        type="button"
        onClick={() => go(d)}
        className="pointer-events-auto grid size-7 place-items-center rounded-full border border-white/10 bg-blackLight text-white/80 shadow-lg transition-colors hover:bg-blackLighter hover:text-white"
        aria-label={d < 0 ? "Scroll left" : "Scroll right"}
      >
        {d < 0 ? <ChevronLeft className="size-4" strokeWidth={2} /> : <ChevronRight className="size-4" strokeWidth={2} />}
      </button>
    </div>
  );

  return (
    <div className="relative">
      <div ref={row} onScroll={measure} className={twMerge("no-scrollbar flex overflow-x-auto", className)}>
        {children}
      </div>
      {edge.left && arrow(-1)}
      {edge.right && arrow(1)}
    </div>
  );
}
