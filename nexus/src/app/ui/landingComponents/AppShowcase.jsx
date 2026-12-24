"use client";
// Under the hero: the app itself, a 60 fps recording of someone using it (home, a project's workspace and board,
// messages, community, explore, and back home, so it loops), in a browser window over a blue glow. About half of it shows when the
// page opens on a computer; scrolling down grows the window until it fills the whole blue box.
// The still is the video's own first frame, so nothing jumps when the video starts over it. The video loads only
// once the window is near the screen, plays while it's on screen and pauses off it, and never loads with reduced
// motion, data saving, a 2G/3G connection or a low-memory device: those keep the still. Smaller screens get the
// 960x540 copy. The button in the window bar pauses and plays it (anything that moves for more than 5 seconds needs one).
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { asset } from "@/lib/asset";

const STILL = asset("/images/landing/app-tour-60.webp");
const STILL_SM = asset("/images/landing/app-tour-60-sm.webp");
const VIDEO = asset("/images/landing/app-tour-60.webm");
const VIDEO_SM = asset("/images/landing/app-tour-60-sm.webm");

const START = 0.9; // the window's size when the page opens, next to the box's full width

function videoAllowed() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const net = navigator.connection || {};
  if (net.saveData || /(^|-)(2g|3g)$/.test(net.effectiveType || "")) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false;
  try {
    return !!document.createElement("video").canPlayType('video/webm; codecs="vp9"');
  } catch {
    return false;
  }
}

const AppShowcase = () => {
  const section = useRef(null);
  const frame = useRef(null);
  const video = useRef(null);
  const reduce = useReducedMotion();
  const [allowed, setAllowed] = useState(false);
  const [started, setStarted] = useState(false); // the video has played: it shows (still or moving) over the still
  const [paused, setPaused] = useState(false); // paused with the button: stays paused

  // From the top of the page to where the box sits in the middle of the screen (or reaches the top, if it's
  // taller), the window grows from START to the full box. It's laid out at full size and only scaled, from its
  // bottom edge, so nothing on the page moves. With reduced motion it stays as it is.
  const full = useRef(0); // how far down the page the window is full size
  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, (at) => (reduce || !full.current ? START : START + (1 - START) * Math.min(1, Math.max(0, at / full.current))));
  useEffect(() => {
    const measure = () => {
      const r = section.current.getBoundingClientRect();
      full.current = Math.max(1, r.top + window.scrollY - Math.max(0, (window.innerHeight - r.height) / 2));
    };
    measure();
    const ro = new ResizeObserver(measure); // the hero's height changes as fonts load and the window resizes
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => setAllowed(videoAllowed()), []);

  // Load near the screen, play on it, pause off it (and while the tab is hidden)
  useEffect(() => {
    const v = video.current;
    if (!allowed || paused || !v) return;
    let seen = false;
    const sync = () => {
      if (seen && !document.hidden) {
        if (!v.getAttribute("src")) {
          const small = (frame.current?.clientWidth || 0) * Math.min(window.devicePixelRatio || 1, 2) <= 1000;
          v.src = small ? VIDEO_SM : VIDEO;
        }
        v.play().catch(() => {}); // autoplay refused: the still stays
      } else if (!v.paused) v.pause();
    };
    const io = new IntersectionObserver(([e]) => ((seen = e.isIntersecting), sync()), { rootMargin: "200px 0px" });
    io.observe(v);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      v.pause();
    };
  }, [allowed, paused]);

  return (
    <section ref={section} aria-label="The Colliseam app" className="relative mx-6 overflow-hidden rounded-3xl border border-white/10 bg-[#111] md:mx-10">
      {/* The glow: the brand blue rising from the bottom, a faint grid fading out around the window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(120% 100% at 50% 110%, #4178E6 0%, rgba(65,120,230,0.6) 42%, rgba(65,120,230,0.16) 76%, transparent 100%)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000, transparent)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 40%, #000, transparent)",
        }}
      />

      <motion.div ref={frame} style={{ scale, transformOrigin: "50% 100%" }} className="relative">
        <div className="overflow-hidden rounded-t-xl border border-b-0 border-white/15 bg-[#111] shadow-[0_-24px_90px_-30px_rgba(65,120,230,0.55)] sm:rounded-t-2xl">
          {/* Window bar */}
          <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-1 sm:px-4 sm:py-1.5">
            <span className="size-2 rounded-full bg-white/15 sm:size-2.5" />
            <span className="size-2 rounded-full bg-white/15 sm:size-2.5" />
            <span className="size-2 rounded-full bg-white/15 sm:size-2.5" />
            <span aria-hidden="true" className="mx-auto hidden rounded-full bg-white/[0.06] px-3 py-0.5 text-xs text-white/60 sm:block">colliseam.com/home</span>
            {/* as wide as the dots, so the address stays centered */}
            <span className="ml-auto flex w-[42px] justify-end sm:ml-0">
              {allowed && (
                <button
                  type="button"
                  onClick={() => {
                    if (!paused) video.current?.pause();
                    setPaused(!paused); // back on, the effect starts it again
                  }}
                  aria-label={paused ? "Play the video" : "Pause the video"}
                  title={paused ? "Play" : "Pause"}
                  className="ds-icon-btn ds-icon-btn-sm"
                >
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              )}
            </span>
          </div>

          <div className="relative aspect-video bg-[#111]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={STILL}
              srcSet={`${STILL_SM} 960w, ${STILL} 1920w`}
              sizes="(min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)"
              alt="The Colliseam app: home, a project's workspace and task board, messages, community and discover"
              width={1920}
              height={1080}
              className="absolute inset-0 size-full object-cover object-top"
            />
            {allowed && (
              <video
                ref={video}
                muted
                loop
                playsInline
                preload="none"
                aria-hidden="true"
                tabIndex={-1}
                onPlaying={() => setStarted(true)}
                className={`absolute inset-0 size-full object-cover object-top ${started ? "opacity-100" : "opacity-0"}`}
              />
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default AppShowcase;
