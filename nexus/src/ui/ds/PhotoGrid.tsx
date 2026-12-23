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
  const drag = useRef<{ id: number; x: number; left: number; moved: boolean; samples: { x: number; t: number }[] } | null>(null);
  const anim = useRef(0);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);
  const justDragged = useRef(false);
  const [dragging, setDragging] = useState(false);
  const scrollable = !(edges.start && edges.end);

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

  // where each photo starts (the last stop is the very end, so the last photo is fully in view)
  const stops = () => {
    const el = track.current!;
    const max = el.scrollWidth - el.clientWidth;
    const list = (Array.from(el.children) as HTMLElement[]).map((c) => Math.min(c.offsetLeft, max));
    return [...new Set([...list, max])].sort((a, b) => a - b);
  };
  // our own eased glide: quick start, soft landing, same feel every time
  const glide = (left: number) => {
    const el = track.current;
    if (!el) return;
    cancelAnimationFrame(anim.current);
    el.style.scrollSnapType = "none"; // snapping would fight the glide; back on when it lands
    const from = el.scrollLeft;
    const dist = left - from;
    const dur = Math.min(520, Math.max(280, Math.abs(dist) * 0.7));
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / dur);
      el.scrollLeft = from + dist * (1 - Math.pow(1 - p, 3));
      if (p < 1) anim.current = requestAnimationFrame(tick);
      else {
        el.style.scrollSnapType = "";
        setDragging(false);
      }
    };
    anim.current = requestAnimationFrame(tick);
  };

  // arrows: one photo at a time
  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const s = stops();
    const next = dir === 1 ? s.find((x) => x > el.scrollLeft + 4) : [...s].reverse().find((x) => x < el.scrollLeft - 4);
    if (next !== undefined) glide(next);
  };

  // let go: a flick (or a drag past a third of a photo) moves on one photo, otherwise back to the nearest
  const release = () => {
    const el = track.current;
    const d = drag.current;
    if (!el || !d) return;
    const moved = el.scrollLeft - d.left;
    // speed over the last 100ms, so a quick flick at the end counts even after a slow drag
    const now = performance.now();
    const recent = d.samples.filter((s) => now - s.t < 100);
    const first = recent[0] || d.samples[d.samples.length - 1];
    const lastS = d.samples[d.samples.length - 1];
    const speed = first && lastS && lastS.t > first.t ? Math.abs(lastS.x - first.x) / (lastS.t - first.t) : 0;
    const s = stops();
    let target = s.reduce((best, x) => (Math.abs(x - el.scrollLeft) < Math.abs(best - el.scrollLeft) ? x : best), s[0]);
    if (speed > 0.35 || Math.abs(moved) > 80) {
      const from = s.reduce((best, x) => (Math.abs(x - d.left) < Math.abs(best - d.left) ? x : best), s[0]);
      const i = s.indexOf(from) + (moved > 0 ? 1 : -1);
      if (s[i] !== undefined && Math.sign(s[i] - from) === Math.sign(moved)) target = moved > 0 ? Math.max(target, s[i]) : Math.min(target, s[i]);
    }
    glide(target);
  };

  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.moved) {
      if (track.current?.hasPointerCapture(e.pointerId)) track.current.releasePointerCapture(e.pointerId);
      justDragged.current = true;
      window.setTimeout(() => (justDragged.current = false), 0);
      release();
    }
    drag.current = null;
  };

  const arrow = "absolute top-1/2 z-10 hidden size-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#1C1C1C] text-white shadow-lg ring-1 ring-white/10 transition-opacity hover:bg-blackLighter md:flex";

  return (
    <div className={twMerge("group relative", className)}>
      <div
        ref={track}
        onScroll={measure}
        onPointerDown={(e) => {
          // touch and pens swipe natively; the mouse drags
          if (e.pointerType !== "mouse" || e.button !== 0 || !scrollable) return;
          e.preventDefault(); // no text selection or image ghost
          cancelAnimationFrame(anim.current); // grab it mid-glide
          drag.current = { id: e.pointerId, x: e.clientX, left: track.current!.scrollLeft, moved: false, samples: [{ x: e.clientX, t: performance.now() }] };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          const el = track.current;
          if (!d || !el) return;
          const dx = e.clientX - d.x;
          if (!d.moved) {
            if (Math.abs(dx) < 4) return;
            d.moved = true;
            el.style.scrollSnapType = "none"; // right away, or the browser snaps back while you drag
            el.setPointerCapture(d.id); // keep following outside the row
            setDragging(true);
          }
          el.scrollLeft = d.left - dx;
          d.samples.push({ x: e.clientX, t: performance.now() });
          if (d.samples.length > 12) d.samples.shift();
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={(e) => drag.current?.moved && endDrag(e)}
        onClickCapture={(e) => {
          if (justDragged.current) (e.preventDefault(), e.stopPropagation());
        }}
        className={`no-scrollbar relative flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain ${scrollable ? (dragging ? "cursor-grabbing select-none" : "cursor-grab") : ""}`}
      >
        {photos.map((src, i) => (
          <button
            key={i}
            type="button"
            draggable={false}
            onClick={() => onOpen(i)}
            className={`relative h-[260px] shrink-0 snap-start overflow-hidden rounded-xl border border-blackLighter bg-blackLight outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-[340px] ${scrollable ? "cursor-[inherit]" : "cursor-zoom-in"}`}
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
              className="pointer-events-none size-full select-none object-cover"
            />
          </button>
        ))}
      </div>
      <button type="button" onClick={() => step(-1)} className={twMerge(arrow, "left-2", edges.start ? "pointer-events-none opacity-0" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100")} aria-label="Previous photo" tabIndex={edges.start ? -1 : 0}>
        <ChevronLeft className="size-5" strokeWidth={1.75} />
      </button>
      <button type="button" onClick={() => step(1)} className={twMerge(arrow, "right-2", edges.end ? "pointer-events-none opacity-0" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100")} aria-label="Next photo" tabIndex={edges.end ? -1 : 0}>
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
      <img src={photos[i]} alt="" className="max-h-[88vh] max-w-[92vw] rounded-xl border border-blackLighter bg-[#111] object-contain shadow-2xl" />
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
