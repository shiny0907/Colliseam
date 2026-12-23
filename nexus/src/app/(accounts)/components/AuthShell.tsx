"use client";
// The frame for signing in and signing up (after the Sign Up frame in Figma): a moving gradient panel with
// the headline on the left, the form on the right. Below lg the panel goes and the form takes the screen.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, Check, Eye, EyeOff, FolderKanban, UsersRound, Search } from "lucide-react";
import ColliseamLogo from "public/brand/c_logo-withtext.svg";

const POINTS = [
  { icon: Search, text: "Find projects that need what you do" },
  { icon: UsersRound, text: "Find the designer or developer you're missing" },
  { icon: FolderKanban, text: "Build it together: chat, tasks and files in one place" },
];

export default function AuthShell({
  headline,
  back = "/",
  nav,
  wide = false,
  children,
}: {
  headline: ReactNode;
  back?: string;
  /** Replaces the Back link (setup has Sign out there instead). */
  nav?: ReactNode;
  /** A wider column that starts at the top, for steps whose height changes (setup). */
  wide?: boolean;
  children: ReactNode;
}) {
  // the bright spot drifts toward the pointer
  const bubble = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bubble.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame = 0;
    const move = () => {
      x += (tx - x) / 20;
      y += (ty - y) / 20;
      el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      frame = requestAnimationFrame(move);
    };
    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    window.addEventListener("mousemove", onMove);
    frame = requestAnimationFrame(move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <main className="flex min-h-dvh bg-black text-white">
      <aside className="sticky top-0 hidden h-dvh w-[42%] max-w-[720px] shrink-0 p-3 lg:block" aria-hidden="true">
        <div className="relative h-full overflow-hidden rounded-3xl">
          {/* the moving gradient sits behind, in its own absolute layer: .gradient-bg sets position: relative and
              hides every svg inside it, so the words and icons live in a sibling layer on top */}
          <div className="absolute inset-0">
          <div className="gradient-bg">
          <svg xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="goo">
                <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
                <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8" result="goo" />
                <feBlend in="SourceGraphic" in2="goo" />
              </filter>
            </defs>
          </svg>
          <div className="gradients-container">
            <div className="g1" />
            <div className="g2" />
            <div className="g3" />
            <div className="g4" />
            <div className="g5" />
            <div className="interactive" ref={bubble} />
          </div>
          </div>
          </div>
          <div className="relative z-10 flex h-full flex-col justify-between p-10 xl:p-12">
            <h2 className="max-w-md text-5xl font-bold leading-[1.08] tracking-tight text-black xl:text-6xl">{headline}</h2>
            <ul className="flex max-w-md flex-col gap-3.5 rounded-2xl bg-black/60 p-5 backdrop-blur-md">
              {POINTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-sm font-medium leading-5 text-white/90">
                  <Icon size={18} strokeWidth={1.75} className="mt-px shrink-0 text-[#8FB4FF]" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col px-5 py-4 sm:px-10 sm:py-6">
        <nav className="flex items-center justify-between">
          {nav ?? (
            <Link href={back} className="ds-btn ds-btn-ghost -ml-3 px-3">
              <ArrowLeft size={16} strokeWidth={2} /> Back
            </Link>
          )}
          <Link href="/" aria-label="Colliseam home">
            <Image src={ColliseamLogo} width={140} alt="Colliseam" priority />
          </Link>
        </nav>
        <div className={wide ? "mx-auto flex w-full max-w-[560px] flex-1 flex-col py-8 lg:pt-[9vh]" : "mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10"}>{children}</div>
      </section>
    </main>
  );
}

/** A labelled field with its error under it. */
export function AuthField({ id, label, error, aside, children }: { id: string; label: string; error?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-white/80">
          {label}
        </label>
        {aside}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[13px] leading-5 text-[#FF8080]">
          {error}
        </p>
      )}
    </div>
  );
}

/** "or" between the form and the Google and GitHub buttons. */
export function OrLine() {
  return (
    <div className="my-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-wider text-white/40">
      <span className="h-px flex-1 bg-white/15" />
      or
      <span className="h-px flex-1 bg-white/15" />
    </div>
  );
}

// one set of password rules for signing up and resetting
export const PASSWORD_RULES = [
  { label: "6 or more characters", ok: (p: string) => p.length >= 6 },
  { label: "A number", ok: (p: string) => /\d/.test(p) },
  { label: "An uppercase letter", ok: (p: string) => /[A-Z]/.test(p) },
];
export const strongPassword = (p: string) => PASSWORD_RULES.every((r) => r.ok(p));

/** The rules under a new-password field, each ticking green as it's met. */
export function PasswordRules({ id, password }: { id: string; password: string }) {
  return (
    <ul id={id} className="mt-1 flex flex-wrap gap-x-4 gap-y-1.5">
      {PASSWORD_RULES.map((r) => {
        const ok = r.ok(password);
        return (
          <li key={r.label} className={`flex items-center gap-1.5 text-[13px] leading-5 transition-colors ${ok ? "text-[#4ADE80]" : "text-white/45"}`}>
            <span className={`grid size-4 place-items-center rounded-full border transition-colors ${ok ? "border-transparent bg-[#16A34A] text-white" : "border-white/25"}`}>
              {ok && <Check size={10} strokeWidth={3} />}
            </span>
            {r.label}
          </li>
        );
      })}
    </ul>
  );
}

/** A password input with a show/hide button. */
export function PasswordInput({ show, onToggle, className = "", ...props }: React.InputHTMLAttributes<HTMLInputElement> & { show: boolean; onToggle: () => void }) {
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`ds-input h-11 pl-5 pr-12 ${className}`} />
      <button
        type="button"
        onClick={onToggle}
        className="ds-icon-btn ds-icon-btn-sm absolute right-1.5 top-1/2 -translate-y-1/2"
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
      >
        {show ? <EyeOff size={17} strokeWidth={1.75} /> : <Eye size={17} strokeWidth={1.75} />}
      </button>
    </div>
  );
}
