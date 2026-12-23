import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Compass, House } from "lucide-react";
import ColliseamLogo from "public/brand/c_logo-withtext.svg";
import BackButton from "./not-found-back";

// 404, drawn like a corner of a project board: the dotted canvas from Sticky notes, a big 404,
// a sticky note and a task card that lost its page.
export default function NotFound() {
  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-black text-white">
      {/* dotted canvas, fading out toward the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.13) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]" />

      <header className="relative z-10 px-5 py-5 md:px-8">
        <Link href="/home" aria-label="Colliseam home" className="inline-flex">
          <Image src={ColliseamLogo} alt="Colliseam" height={28} priority className="h-7 w-auto" />
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <div className="relative select-none">
          <p aria-hidden className="ds-gradient-text text-[120px] font-bold leading-none tracking-[-0.04em] sm:text-[180px]">
            404
          </p>

          {/* a sticky note stuck on the 4 */}
          <div aria-hidden className="absolute -left-12 -top-12 w-28 -rotate-[8deg] rounded-md bg-[rgb(var(--sticky-yellow-bg))] p-2.5 sm:-left-16 sm:-top-6 sm:w-40 sm:p-3 text-left text-black shadow-[0_14px_30px_rgba(0,0,0,0.5)]">
            <p className="text-xs font-semibold leading-snug sm:text-[13px]">Where did this page go?</p>
            <p className="mt-1.5 text-[11px] font-medium text-black/55">Moodboard · just now</p>
          </div>

          {/* a task card that slipped off the board */}
          <div aria-hidden className="absolute -bottom-16 -right-12 w-40 rotate-[6deg] rounded-2xl border border-blackLighter bg-[#151515] p-2.5 text-left shadow-[0_18px_40px_rgba(0,0,0,0.6)] sm:-bottom-10 sm:-right-20 sm:w-56 sm:p-3">
            <span className="ds-chip h-5 px-2 text-[11px]">
              <span className="size-1.5 rounded-full bg-[#FF5C5C]" /> Bug
            </span>
            <p className="mt-2 text-sm font-semibold text-white">Find this page</p>
            <div className="mt-2 flex items-center gap-2 text-[11px] font-medium text-white/50">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F04848]/15 px-2 py-0.5 text-[#FF8080]">
                <span className="size-1.5 rounded-full bg-[#FF5C5C]" /> High
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={11} /> Today
              </span>
            </div>
          </div>
        </div>

        <h1 className="ds-h1 mt-24 sm:mt-16">This page doesn&apos;t exist</h1>
        <p className="ds-meta mt-2 max-w-sm">The link may be old, or the page was moved or deleted. Let&apos;s get you back to your team.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link href="/home" className="ds-btn ds-btn-primary">
            <House size={16} /> Go home
          </Link>
          <Link href="/explore" className="ds-btn ds-btn-tertiary">
            <Compass size={16} /> Explore
          </Link>
          <BackButton />
        </div>
      </main>
    </div>
  );
}
