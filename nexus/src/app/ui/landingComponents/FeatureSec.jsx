"use client";
// What you can do: a tab for each thing, and the app's real page for it. The pages sit side by side from edge to
// edge; the chosen one is in the middle, the ones beside it show dimmed. Click a tab or a page, use the arrows or
// the arrow keys, or swipe. Phones get the app's phone pages.
// Pictures: public/images/landing/app (<name>.webp 1920x1200, -sm 960x600, -phone 780x1280).
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Compass,
  LayoutDashboard,
  MessageSquare,
  MessagesSquare,
  SquareKanban,
  UsersRound,
} from "lucide-react";
import { asset } from "@/lib/asset";

const PAGES = [
  {
    id: "projects",
    tab: "Find a project",
    Icon: Compass,
    text: "Filter by topic, by role, or by how many hours a week you have. Open one to see who’s on the team and who they still need.",
    alt: "The Explore page: filters by topic, role and time, a list of projects, and one open beside it",
  },
  {
    id: "people",
    tab: "Find people",
    Icon: UsersRound,
    text: "See who’s open to projects, what they’re good at and how much time they have. Then follow them or invite them to yours.",
    alt: "People who are open to projects, with their role, skills and hours a week",
  },
  {
    id: "dashboard",
    tab: "Run a project",
    Icon: LayoutDashboard,
    text: "Every project gets its own workspace. This is its front page: what’s done, what’s due, and what the team has been up to.",
    alt: "A project’s dashboard: progress, your tasks with due dates, and members by role",
  },
  {
    id: "board",
    tab: "Split up the work",
    Icon: SquareKanban,
    text: "Give a task to someone, set a priority and a date, and drag it across the board as it gets done.",
    alt: "A task board with To Do and In Progress columns",
  },
  {
    id: "chat",
    tab: "Talk to your team",
    Icon: MessageSquare,
    text: "Each project has chat channels, so the design talk stays out of the dev talk. You can message people one to one too.",
    alt: "A project’s chat channel",
  },
  {
    id: "calendar",
    tab: "Plan the month",
    Icon: CalendarDays,
    text: "Anything with a due date shows up here, so a busy week doesn’t catch you by surprise.",
    alt: "A project’s calendar with its tasks on their due dates",
  },
  {
    id: "community",
    tab: "Ask for feedback",
    Icon: MessagesSquare,
    text: "Post what you’re making, with pictures or code, and ask people what they think. Or help someone who’s stuck.",
    alt: "The Community page: posts from other people, with tags and replies",
  },
  {
    id: "profile",
    tab: "Show your work",
    Icon: CircleUserRound,
    text: "Your profile keeps the projects you’ve been on, your skills, and what your teammates say about you.",
    alt: "A profile: role, bio, posts, projects and skills",
  },
];

const src = (id, size = "") => asset(`/images/landing/app/${id}${size}.webp`);

const FeatureSec = () => {
  const [at, setAt] = useState(0);
  const row = useRef(null);
  const tabs = useRef(null);
  const going = useRef(null); // the page a click is on its way to: the ones it passes don't light up

  const go = useCallback((i) => {
    const el = row.current;
    const page = el?.children[i];
    if (!page) return;
    going.current = i;
    setAt(i);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: page.offsetLeft - (el.clientWidth - page.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
  }, []);

  // Swiping: the page nearest the middle is the chosen one
  useEffect(() => {
    const el = row.current;
    let frame = 0;
    const nearest = () => {
      frame = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      const off = [...el.children].map((c) => Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid));
      const i = off.indexOf(Math.min(...off));
      if (going.current !== null) {
        if (i === going.current) going.current = null;
        return;
      }
      setAt(i);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(nearest));
    const byHand = () => (going.current = null);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", byHand);
    el.addEventListener("wheel", byHand, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", byHand);
      el.removeEventListener("wheel", byHand);
    };
  }, []);

  // Keep the chosen tab in view where the tabs don't all fit
  useEffect(() => {
    const el = tabs.current;
    const tab = el?.children[at];
    if (tab) el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [at]);

  const onKey = (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: PAGES.length - 1 }[e.key];
    if (to === undefined || !PAGES[to]) return;
    e.preventDefault();
    go(to);
    tabs.current.children[to].focus({ preventScroll: true });
  };

  return (
    <section id="features" className="lp-section !px-0">
      <div className="lp-x mb-6 flex items-end justify-between gap-6 lg:mb-8">
        <h2 className="lp-h2">What you can do here</h2>
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button
            type="button"
            onClick={() => go(at - 1)}
            disabled={at === 0}
            aria-label="Previous page"
            className="ds-icon-btn bg-blackLight disabled:opacity-30"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => go(at + 1)}
            disabled={at === PAGES.length - 1}
            aria-label="Next page"
            className="ds-icon-btn bg-blackLight disabled:opacity-30"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div
        ref={tabs}
        role="tablist"
        aria-label="What you can do"
        onKeyDown={onKey}
        className="lp-x no-scrollbar relative flex gap-2 overflow-x-auto pb-6 [scrollbar-width:none] lg:pb-8"
      >
        {PAGES.map(({ id, tab, Icon }, i) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={"tab-" + id}
            aria-selected={i === at}
            aria-controls={"page-" + id}
            tabIndex={i === at ? 0 : -1}
            onClick={() => go(i)}
            className={`flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 3xl:text-base ${
              i === at ? "bg-white text-black" : "bg-white/[0.06] text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon size={17} strokeWidth={2} aria-hidden="true" /> {tab}
          </button>
        ))}
      </div>

      {/* A page is as wide as fits, but never so tall that the title, tabs and words don’t fit on the screen with it
          (1.6 and 0.609 are the pictures’ shapes). The padding lets the first and last page reach the middle. */}
      <div
        ref={row}
        className="no-scrollbar relative flex snap-x snap-mandatory gap-4 overflow-x-auto px-[calc((100%-var(--page))/2)] [--page:clamp(58vw,(100svh_-_330px)_*_0.609,78vw)] [scrollbar-width:none] sm:[--page:clamp(36vw,(100svh_-_376px)_*_1.6,82vw)] md:gap-6 lg:[--page:clamp(36vw,(100svh_-_376px)_*_1.6,68vw)]"
      >
        {PAGES.map(({ id, tab, text, alt }, i) => (
          <div key={id} role="tabpanel" id={"page-" + id} aria-labelledby={"tab-" + id} className="w-[var(--page)] shrink-0 snap-center">
            <button
              type="button"
              tabIndex={-1}
              onClick={() => i !== at && go(i)}
              aria-label={i === at ? undefined : "Show " + tab}
              className={`block w-full overflow-hidden rounded-xl border border-white/15 bg-[#151515] transition-opacity duration-300 sm:rounded-2xl ${
                i === at ? "cursor-default" : "opacity-40 hover:opacity-70"
              }`}
            >
              <picture>
                <source media="(max-width: 639px)" srcSet={src(id, "-phone")} width={780} height={1280} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src(id)}
                  srcSet={`${src(id, "-sm")} 960w, ${src(id)} 1920w`}
                  sizes="(min-width: 1024px) min(68vw, (100vh - 376px) * 1.6), 82vw"
                  width={1920}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  alt={alt}
                  className="block h-auto w-full"
                />
              </picture>
            </button>
            <p className={`lp-body pointer-events-none relative left-1/2 mt-5 w-[max(100%,min(88vw,42rem))] -translate-x-1/2 px-[max(0px,(100%-46rem)/2)] text-center transition-opacity duration-300 lg:mt-6 ${i === at ? "" : "opacity-0"}`}>
              {text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FeatureSec;
