"use client";
// From asking to join to being vouched for, in four steps, each with the piece of the app where it happens. The
// pieces are built from the design system (not pictures), so they stay sharp and fit any width. One person's story:
// Ethan joins StudySync. The line over each step fills in as you scroll past.
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Check, UsersRound } from "lucide-react";
import { asset } from "@/lib/asset";

const pic = (f) => asset(`/images/landing/app/${f}`);
const Face = ({ who }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={pic(who + ".svg")} alt="" width={32} height={32} loading="lazy" className="ds-avatar size-8" />
);
const Fake = ({ children, className = "ds-btn-primary" }) => <span className={"ds-btn pointer-events-none " + className}>{children}</span>;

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
    <p className="ds-overline mt-5">Looking for</p>
    <div className="ds-inset mt-2 flex items-center justify-between gap-2 px-3.5 py-3">
      <span className="flex items-center gap-2 text-sm font-medium text-white">
        <UsersRound size={14} /> Frontend Developer
      </span>
      <span className="ds-caption shrink-0">1 open</span>
    </div>
    <Fake className="ds-btn-primary mt-3 w-full">Ask to join</Fake>
  </>
);

const Answer = () => (
  <>
    <div className="flex items-center gap-3">
      <Face who="ethan" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">Ethan Park</p>
        <p className="ds-caption">Mobile Developer</p>
      </div>
    </div>
    <div className="ds-inset mt-4 p-3.5">
      <p className="ds-caption">What would you like to work on, and why StudySync?</p>
      <p className="mt-1.5 text-sm leading-5 text-white">The mobile layouts. I build iOS apps and want to make StudySync great on phones.</p>
    </div>
    <div className="mt-3 flex gap-2">
      <Fake>
        <Check size={15} strokeWidth={2.5} /> Accept
      </Fake>
      <Fake className="ds-btn-tertiary">Decline</Fake>
    </div>
  </>
);

const Bubble = ({ who, name, children }) => (
  <div className="flex items-start gap-2.5">
    <Face who={who} />
    <div className="min-w-0">
      <p className="ds-caption mb-1">{name}</p>
      <p className="rounded-2xl rounded-tl-md bg-blackLight px-3.5 py-2 text-sm leading-5 text-white">{children}</p>
    </div>
  </div>
);
const Build = () => (
  <div className="flex flex-col gap-4">
    <Bubble who="maya" name="Maya Chen">
      Welcome to the team, Ethan! Pick anything in To Do.
    </Bubble>
    <Bubble who="ethan" name="Ethan Park">
      Thanks! I’ll take invite links.
    </Bubble>
    <Bubble who="maya" name="Maya Chen">
      Great, it’s yours.
    </Bubble>
  </div>
);

const Vouch = () => (
  <>
    <p className="text-sm font-semibold text-white">
      Worked with Ethan <span className="ml-1 font-medium text-white/40">1</span>
    </p>
    <div className="mt-3 rounded-xl border border-blackLighter p-3.5">
      <div className="flex items-center gap-2.5">
        <Face who="maya" />
        <span className="min-w-0 leading-tight">
          <span className="block text-sm font-semibold text-white">Maya Chen</span>
          <span className="block text-xs text-white/50">on StudySync</span>
        </span>
      </div>
      <p className="mt-2.5 text-sm leading-5 text-white/75">
        Ethan fixed our phone layouts in his first two weeks. He asks good questions, and he finishes what he picks up.
      </p>
    </div>
  </>
);

const STEPS = [
  { title: "Ask to join", text: "Pick the role you want. The project page tells you what they need and how much time it takes.", Piece: Ask },
  {
    title: "Answer a few questions",
    text: "The owner writes them. They read your answers, look at your profile, then accept or decline.",
    Piece: Answer,
  },
  { title: "Start building", text: "Once you’re in, the project’s chat and task board open up. Take a task and go.", Piece: Build },
  {
    title: "Get vouched for",
    text: "Teammates can write what you were like to work with. It stays on your profile for the next team to read.",
    Piece: Vouch,
  },
];

const Step = ({ title, text, Piece, i, progress, reduce }) => {
  const fill = useTransform(progress, [i / STEPS.length, (i + 1) / STEPS.length], [0, 1]);
  return (
    // two rows shared with the steps beside it (subgrid), so the words and the cards line up across them
    <li className="row-span-2 grid gap-y-6 [grid-template-rows:subgrid]">
      <div>
        <div aria-hidden="true" className="h-0.5 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full origin-left bg-primary" style={{ scaleX: reduce ? 1 : fill }} />
        </div>
        <h3 className="lp-h3 mt-5">
          <span className="mr-2 text-white/40">{i + 1}</span>
          {title}
        </h3>
        <p className="lp-body mt-2">{text}</p>
      </div>
      <div aria-hidden="true" className="rounded-2xl border border-white/10 bg-[#151515] p-5">
        <Piece />
      </div>
    </li>
  );
};

const HowItGoes = () => {
  const list = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 0.85", "end 0.75"] });
  return (
    <section id="how" className="lp-section">
      <div className="mb-10 flex flex-col gap-4 lg:mb-14 lg:flex-row lg:justify-between lg:gap-10">
        <h2 className="lp-h2">From stranger to teammate</h2>
        <p className="lp-lead max-w-2xl lg:w-1/2 lg:max-w-none">Asking is the part most people put off. Here’s what happens after you do.</p>
      </div>
      <ol ref={list} className="grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-4">
        {STEPS.map((s, i) => (
          <Step key={s.title} {...s} i={i} progress={scrollYProgress} reduce={reduce} />
        ))}
      </ol>
    </section>
  );
};

export default HowItGoes;
