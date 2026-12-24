"use client";
// Under the hero: the app itself, a recording of someone using it (home, requests to join, a project's workspace
// and board, messages, community, discover), in a browser window that rises out of a blue glow.
// The still is the video's own first frame, so nothing jumps when the video starts over it. The video loads only
// once the window is near the screen, plays while it's on screen and pauses off it, and never loads with reduced
// motion, data saving, a 2G/3G connection or a low-memory device: those keep the still. Smaller screens get the
// 960x540 copy. The button in the window bar pauses and plays it (anything that moves for more than 5 seconds needs one).
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { asset } from "@/lib/asset";

const STILL = asset("/images/landing/app-tour.webp");
const STILL_SM = asset("/images/landing/app-tour-sm.webp");
const VIDEO = asset("/images/landing/app-tour.webm");
const VIDEO_SM = asset("/images/landing/app-tour-sm.webm");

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

  // The window rises and settles as the section scrolls in
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "start 0.65"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [32, 0]);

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
    <section ref={section} aria-label="The Colliseam app" className="relative mx-6 overflow-hidden rounded-3xl border border-white/10 bg-[#111] px-3 pt-8 sm:px-8 sm:pt-14 md:mx-10 lg:px-16 lg:pt-20">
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

      <motion.div ref={frame} style={reduce ? undefined : { scale, y }} className="relative mx-auto max-w-6xl origin-bottom">
        <div className="overflow-hidden rounded-t-xl border border-b-0 border-white/15 bg-[#111] shadow-[0_-24px_90px_-30px_rgba(65,120,230,0.55)] sm:rounded-t-2xl">
          {/* Window bar */}
          <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-1 sm:px-4 sm:py-1.5">
            <span className="size-2 rounded-full bg-white/15 sm:size-2.5" />
            <span className="size-2 rounded-full bg-white/15 sm:size-2.5" />
            <span className="size-2 rounded-full bg-white/15 sm:size-2.5" />
            <span aria-hidden="true" className="mx-auto hidden rounded-full bg-white/[0.06] px-3 py-0.5 text-xs text-white/45 sm:block">colliseam.com/home</span>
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
              srcSet={`${STILL_SM} 960w, ${STILL} 1600w`}
              sizes="(min-width: 1280px) 1152px, 92vw"
              alt="The Colliseam app: home, a project's workspace and task board, messages, community and discover"
              width={1600}
              height={900}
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
