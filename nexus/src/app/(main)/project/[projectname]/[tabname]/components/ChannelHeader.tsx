"use client";
// The bar on top of every workspace page and channel: its icon, its name, a short note on what it
// is, and that page's own buttons on the right. Always 56px tall, so switching channels never jumps.
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, PanelLeft, type LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export default function ChannelHeader({ icon: Icon, name, note, back, children, className }: { icon: LucideIcon; name: ReactNode; note?: ReactNode; back?: { href: string; label: string }; children?: ReactNode; className?: string }) {
  return (
    <header className={twMerge("flex h-14 shrink-0 items-center gap-2.5 border-b border-blackLighter px-4 md:px-5", className)}>
      {/* phones: the channel list is a drawer */}
      <button type="button" onClick={() => window.dispatchEvent(new Event("colliseam:channels"))} className="ds-icon-btn ds-icon-btn-sm -ml-1.5 md:hidden" aria-label="Channels" title="Channels">
        <PanelLeft size={18} strokeWidth={1.75} />
      </button>
      {back && (
        <Link href={back.href} className="ds-icon-btn ds-icon-btn-sm -ml-1.5" aria-label={back.label} title={back.label}>
          <ArrowLeft size={18} strokeWidth={1.75} />
        </Link>
      )}
      <Icon size={18} strokeWidth={1.75} className="shrink-0 text-white/50" aria-hidden />
      <h1 className="min-w-0 truncate text-base font-semibold text-white">{name}</h1>
      {note && (
        <>
          <span className="hidden h-4 w-px shrink-0 bg-white/15 sm:block" aria-hidden />
          <p className="hidden min-w-0 truncate text-sm text-white/50 sm:block">{note}</p>
        </>
      )}
      {children && <div className="ml-auto flex shrink-0 items-center gap-1">{children}</div>}
    </header>
  );
}
