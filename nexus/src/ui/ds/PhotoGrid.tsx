"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { twMerge } from "tailwind-merge";

// Photos in a post. One photo: full width. More: a row you swipe, drag or step through with the arrows
// (each photo keeps its shape, the next one peeks in). Click any photo to see them all full size.
export default function PhotoGrid({ photos, className }: { photos: string[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!photos.length) return null;
  return (
    <>
      {photos.length === 1 ? (
        <button
          type="button"
          onClick={() => setOpen(0)}
          className={twMerge("block w-full overflow-hidden rounded-xl border border-blackLighter bg-blackLight outline-none focus-visible:ring-2 focus-visible:ring-primary", className)}
          aria-label="Open photo"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[0]} alt="" loading="lazy" className="max-h-[560px] w-full object-cover" />
        </button>
      ) : (
        <Carousel photos={photos} onOpen={setOpen} className={className} />
      )}
      {open !== null && <Lightbox photos={photos} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Carousel({ photos, onOpen, className }: { photos: string[]; onOpen: (i: number) => void; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const [edges, setEdges] = useState({ start: true, end: false });
  const drag = useRef<{ id: number; x: number; left: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const [dragging, setDragging] = useState(false);

  // after a drag, settle on the nearest photo, then turn snapping back on
  const settle = () => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const items = Array.from(el.children) as HTMLElement[];
    const nearest = items.reduce((best, c) => (Math.abs(c.offsetLeft - el.scrollLeft) < Math.abs(best - el.scrollLeft) ? c.offsetLeft : best), 0);
    const left = Math.abs(max - el.scrollLeft) < Math.abs(nearest - el.scrollLeft) ? max : Math.min(nearest, max);
    el.scrollTo({ left, behavior: "smooth" });
    setTimeout(() => setDragging(false), 320);
  };
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    track.current?.releasePointerCapture?.(e.pointerId);
    justDragged.current = true;
    setTimeout(() => (justDragged.current = false), 0);
    settle();
  };

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, ratios]);

  // step to the next photo that is not fully in view
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const view = { l: el.scrollLeft, r: el.scrollLeft + el.clientWidth };
    const target =
      dir === 1 ? items.find((c) => c.offsetLeft + c.offsetWidth > view.r + 2) : [...items].reverse().find((c) => c.offsetLeft < view.l - 2);
    if (!target) return;
    el.scrollTo({ left: dir === 1 ? target.offsetLeft : target.offsetLeft + target.offsetWidth - el.clientWidth, behavior: "smooth" });
  };

  const arrow = "absolute top-1/2 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1C1C1C] text-white shadow-lg ring-1 ring-white/10 transition-opacity hover:bg-blackLighter md:flex";

  return (
    <div className={twMerge("group relative", className)}>
      <div
        ref={track}
        onScroll={measure}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0 || (edges.start && edges.end)) return; // touch swipes natively; nothing to drag if it all fits
          e.preventDefault(); // no text selection or image ghost while dragging
          drag.current = { id: e.pointerId, x: e.clientX, left: track.current!.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (!d.moved && Math.abs(dx) > 4) {
            d.moved = true;
            setDragging(true);
            track.current!.setPointerCapture(d.id); // keep following the mouse outside the row
          }
          if (d.moved) track.current!.scrollLeft = d.left - dx;
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (justDragged.current) (e.preventDefault(), e.stopPropagation());
        }}
        className={`no-scrollbar flex select-none gap-2 overflow-x-auto overscroll-x-contain ${edges.start && edges.end ? "" : dragging ? "cursor-grabbing" : "cursor-grab"} ${dragging ? "" : "snap-x snap-mandatory"}`}
      >
        {photos.map((src, i) => (
          <button
            key={i}
            type="button"
            draggable={false}
            onClick={() => onOpen(i)}
            className="relative h-[260px] cursor-[inherit] shrink-0 snap-start overflow-hidden rounded-xl border border-blackLighter bg-blackLight outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-[340px]"
            style={{ aspectRatio: String(Math.min(1.5, Math.max(0.56, ratios[i] || 0.8))) }}
            aria-label={`Open photo ${i + 1} of ${photos.length}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt=""
              loading="lazy"
              draggable={false}
              onLoad={(e) => {
                const im = e.currentTarget;
                if (im.naturalWidth && im.naturalHeight) setRatios((r) => ({ ...r, [i]: im.naturalWidth / im.naturalHeight }));
              }}
              className="pointer-events-none size-full object-cover"
            />
          </button>
        ))}
      </div>
      <button type="button" onClick={() => step(-1)} className={twMerge(arrow, "left-2", edges.start ? "pointer-events-none opacity-0" : "opacity-0 group-hover:opacity-100")} aria-label="Previous photos" tabIndex={edges.start ? -1 : 0}>
        <ChevronLeft className="size-5" strokeWidth={1.75} />
      </button>
      <button type="button" onClick={() => step(1)} className={twMerge(arrow, "right-2", edges.end ? "pointer-events-none opacity-0" : "opacity-0 group-hover:opacity-100")} aria-label="Next photos" tabIndex={edges.end ? -1 : 0}>
        <ChevronRight className="size-5" strokeWidth={1.75} />
      </button>
    </div>
  );
}

function Lightbox({ photos, start, onClose }: { photos: string[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setI((n) => (n + d + photos.length) % photos.length), [photos.length]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  const nav = "absolute top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#1C1C1C] text-white ring-1 ring-white/10 transition-colors hover:bg-blackLighter sm:flex";
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95"
      role="dialog"
      aria-modal="true"
      aria-label="Photo"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50 && photos.length > 1) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photos[i]} alt="" className="max-h-[88vh] max-w-[92vw] rounded-lg object-contain" />
      <button type="button" onClick={onClose} className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-[#1C1C1C] text-white ring-1 ring-white/10 hover:bg-blackLighter" aria-label="Close">
        <X className="size-5" strokeWidth={1.75} />
      </button>
      {photos.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} className={twMerge(nav, "left-4")} aria-label="Previous photo">
            <ChevronLeft className="size-5" strokeWidth={1.75} />
          </button>
          <button type="button" onClick={() => go(1)} className={twMerge(nav, "right-4")} aria-label="Next photo">
            <ChevronRight className="size-5" strokeWidth={1.75} />
          </button>
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-[#1C1C1C] px-3 py-1 text-sm font-semibold text-white ring-1 ring-white/10">
            {i + 1} / {photos.length}
          </span>
        </>
      )}
    </div>
  );
}
