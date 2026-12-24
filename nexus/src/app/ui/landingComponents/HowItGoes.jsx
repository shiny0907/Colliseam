"use client";
// From asking to join to being vouched for: four steps down one line, left and right in turn (phones and tablets: all
// to the right of it), each joined to the line by a branch. The line is gray and fills in blue down to the same point
// of the screen as you scroll, and each number and branch as it passes. Nothing else moves.
// The pieces are the app's own parts, built from the design system (not pictures), so they stay sharp at any width.
// One person's story: Ethan joins StudySync.
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Check } from "lucide-react";
import { asset } from "@/lib/asset";

const pic = (f) => asset(`/images/landing/app/${f}`);
const Face = ({ who, size = "size-8" }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={pic(who + ".svg")} alt="" width={44} height={44} loading="lazy" className={"ds-avatar shrink-0 " + size} />
);
const Fake = ({ children, className = "" }) => <span className={"ds-btn pointer-events-none " + className}>{children}</span>;

const Ask = () => (
  <>
    <div className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pic("studysync.webp")} alt="" width={44} height={44} loading="lazy" className="size-11 rounded-xl" />
      <div className="min-w-0">
        <p className="ds-h3">StudySync</p>
        <p className="ds-caption">by @Shiny0907 · 6 members</p>
      </div>
    </div>
    <p className="mt-4 text-sm leading-6 text-white/80">
      A study-group planner for college students: match schedules, book rooms and keep notes in one place.
    </p>
    <p className="ds-overline mt-5">Looking for</p>
    <div className="mt-2 flex flex-col gap-2">
      {["Frontend Developer", "UX Researcher"].map((role) => (
        <div key={role} className="ds-inset flex items-center justify-between gap-2 px-4 py-3">
          <span className="text-sm font-medium text-white">{role}</span>
          <span className="shrink-0 text-xs text-white/50">1 open</span>
        </div>
      ))}
    </div>
    <Fake className="ds-btn-primary mt-4">Ask to join</Fake>
  </>
);

const Answer = () => (
  <>
    <div className="flex items-center gap-3">
      <Face who="ethan" size="size-11" />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold leading-6 text-white">
          Ethan Park <span className="ds-tag">Frontend Developer</span>
        </p>
        <p className="text-sm text-white/50">Mobile Developer · @ethanpark</p>
      </div>
    </div>
    <div className="mt-4 rounded-2xl bg-blackLight p-4">
      <p className="text-xs font-semibold text-white/50">What would you like to work on here, and why StudySync?</p>
      <p className="mt-0.5 text-sm leading-6 text-white/90">The mobile layouts. I build iOS apps and want to make StudySync great on phones.</p>
    </div>
    <div className="mt-4 flex gap-2">
      <Fake className="ds-btn-primary ds-btn-sm">
        <Check size={16} /> Accept
      </Fake>
      <Fake className="ds-btn-tertiary ds-btn-sm">Decline</Fake>
    </div>
  </>
);

// The app's message bubbles (ListMessages): a few in a row from one person join up, nearly square where they meet
const Said = ({ who, name, at, lines, mine }) => (
  <div className={`flex gap-3 ${mine ? "flex-row-reverse" : ""}`}>
    <Face who={who} size="mt-7 size-9" />
    <div className={`flex min-w-0 flex-col gap-0.5 ${mine ? "items-end" : "items-start"}`}>
      <p className={`mb-0.5 flex items-baseline gap-2 px-1 ${mine ? "flex-row-reverse" : ""}`}>
        <span className="text-sm font-semibold text-white/85">{name}</span>
        <span className="text-xs text-white/45">{at}</span>
      </p>
      {lines.map((line, i) => {
        const above = i > 0;
        const below = i < lines.length - 1;
        const corners = mine
          ? `${above ? "rounded-tr-[4px]" : ""} ${below ? "rounded-br-[4px]" : ""}`
          : `${above ? "rounded-tl-[4px]" : ""} ${below ? "rounded-bl-[4px]" : ""}`;
        return (
          <p key={line} className={`rounded-[20px] px-4 py-2.5 text-[15px] leading-6 text-white ${mine ? "bg-primary" : "bg-blackLight"} ${corners}`}>
            {line}
          </p>
        );
      })}
    </div>
  </div>
);
const Build = () => (
  <div className="flex flex-col gap-4">
    <Said who="maya" name="Maya Chen" at="1:24pm" lines={["Welcome to the team!", "Pick anything in To Do."]} />
    <Said who="ethan" name="You" at="1:26pm" mine lines={["Thanks!", "I’ll take invite links."]} />
    <Said who="maya" name="Maya Chen" at="1:27pm" lines={["Great, it’s yours."]} />
  </div>
);

const Vouch = () => (
  <>
    <p className="text-sm font-semibold text-white">
      Worked with Ethan <span className="ml-1 font-medium text-white/40">1</span>
    </p>
    <div className="mt-3 rounded-xl border border-blackLighter p-3">
      <div className="flex items-center gap-2.5">
        <Face who="maya" />
        <span className="min-w-0 leading-tight">
          <span className="block text-sm font-semibold text-white">Maya Chen</span>
          <span className="block text-xs text-white/50">on StudySync</span>
        </span>
      </div>
      <p className="mt-2 text-sm leading-5 text-white/75">
        Ethan fixed our phone layouts in his first two weeks. He asks good questions, and he finishes what he picks up.
      </p>
    </div>
  </>
);

const STEPS = [
  {
    title: "Ask for a role",
    text: "A project’s page shows what the team is making, who’s on it and which roles are open. Pick one and ask.",
    Piece: Ask,
    place: "row-start-1 lg:row-end-3",
  },
  {
    title: "Answer their questions",
    text: "The owner writes a question or two. They read what you say, look at your profile, then accept or decline.",
    Piece: Answer,
    place: "row-start-2 lg:row-end-4",
  },
  {
    title: "Pick up a task",
    text: "Once you’re in, you can see the team’s chat and task board. Say hi, take something from To Do and start.",
    Piece: Build,
    place: "row-start-3 lg:row-end-5",
  },
  {
    title: "Get vouched for",
    text: "Teammates can write what you were like to work with. It stays on your profile, where the next team will read it.",
    Piece: Vouch,
    place: "row-start-4 lg:row-end-6",
  },
];

const FILL_TO = 0.6; // how far down the screen the blue reaches

const Step = ({ title, text, Piece, place, i, reduce }) => {
  const dot = useRef(null);
  const { scrollYProgress } = useScroll({ target: dot, offset: [`center ${FILL_TO}`, `center ${FILL_TO - 0.08}`] });
  const lit = useTransform(scrollYProgress, [0, 0.25], [0, 1]);
  const branch = useTransform(scrollYProgress, [0.15, 1], [0, 1]);
  const left = i % 2 === 0;
  return (
    <li className={`relative col-start-2 ${place} ${left ? "lg:col-start-1" : "lg:col-start-3"}`}>
      {/* the branch: from the line to the card */}
      <span
        aria-hidden="true"
        className={`absolute right-full top-[--t] -mt-px h-0.5 w-9 bg-[#3A3A3A] lg:w-14 ${left ? "lg:left-full lg:right-auto" : ""}`}
      >
        <motion.span className={`block h-full origin-left bg-primary ${left ? "lg:origin-right" : ""}`} style={{ scaleX: reduce ? 1 : branch }} />
      </span>
      {/* the number, on the line */}
      <span
        ref={dot}
        aria-hidden="true"
        className={`absolute -left-9 top-[--t] flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#3A3A3A] bg-[#151515] text-sm font-semibold text-white lg:size-11 lg:text-lg ${left ? "lg:left-[calc(100%_+_3.5rem)]" : "lg:-left-14"}`}
      >
        <motion.span className="absolute -inset-0.5 rounded-full bg-primary" style={{ opacity: reduce ? 1 : lit }} />
        <span className="relative">{i + 1}</span>
      </span>
      <div className="rounded-2xl border border-white/10 bg-[#151515] p-5 sm:p-6 lg:p-8">
        <h3 className="lp-h3">{title}</h3>
        <p className="lp-body mt-2">{text}</p>
        <div aria-hidden="true" className="mt-6 border-t border-white/10 pt-6">
          <Piece />
        </div>
      </div>
    </li>
  );
};

const HowItGoes = () => {
  const line = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: line, offset: [`start ${FILL_TO}`, `end ${FILL_TO}`] });
  return (
    <section id="how" className="lp-section">
      <div className="mb-10 flex flex-col gap-4 lg:mb-16 lg:flex-row lg:justify-between lg:gap-10">
        <h2 className="lp-h2">From stranger to teammate</h2>
        <p className="lp-lead max-w-2xl lg:w-1/2 lg:max-w-none">Asking is the part most people put off. Here’s what happens after you do.</p>
      </div>
      {/* --t: how far down a card its number and branch sit, level with the title. Wide: every card spans two rows and
          starts one row after the one before, so the two sides overlap. */}
      <ol className="relative mx-auto grid max-w-[1240px] grid-cols-[2rem_minmax(0,1fr)] gap-x-5 gap-y-8 [--t:34px] sm:[--t:38px] lg:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)] lg:gap-x-0 lg:[--t:49px] 3xl:max-w-[1440px]">
        {/* the line, from the first number to the last */}
        <li
          ref={line}
          role="presentation"
          aria-hidden="true"
          className="col-start-1 row-start-1 row-end-4 mb-[calc(-2rem_-_var(--t))] mt-[--t] w-0.5 justify-self-center bg-[#3A3A3A] lg:col-start-2"
        >
          <motion.div className="h-full origin-top bg-primary" style={{ scaleY: reduce ? 1 : scrollYProgress }} />
        </li>
        {STEPS.map((s, i) => (
          <Step key={s.title} {...s} i={i} reduce={reduce} />
        ))}
      </ol>
    </section>
  );
};

export default HowItGoes;
