"use client";
// The pieces every settings page is built from, for you (/settings) and for a project (/project/<name>/settings):
// the frame with its list of pages, a card per topic, a row per setting, labelled fields and the bar that saves changes.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type SettingsLink = { href: string; label: string; icon: LucideIcon; danger?: boolean };
export type SettingsGroup = { label?: string; links: SettingsLink[] };

export function SettingsShell({ back, title, groups, children }: { back: { href: string; label: string }; title: string; groups: SettingsGroup[]; children: ReactNode }) {
  const path = decodeURIComponent(usePathname() || "");
  const all = groups.flatMap((g) => g.links);
  // the longest matching link wins, so /settings/profile is not also "under" /settings
  const active = all
    .filter((l) => path === decodeURIComponent(l.href) || path.startsWith(decodeURIComponent(l.href) + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  // on phones the page list scrolls sideways: keep the current page in view
  const strip = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // each page starts at the top (the app scrolls an inner box, which keeps its place otherwise)
    top.current?.closest(".custom-scrollbar")?.scrollTo(0, 0);
    strip.current?.querySelector<HTMLElement>("[aria-current='page']")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active]);

  return (
    <div ref={top} className="mx-auto flex w-full max-w-[1040px] gap-10 px-4 pb-24 pt-5 text-white md:px-8 md:pt-8">
      <nav aria-label={title} className="sticky top-8 hidden w-56 shrink-0 self-start md:block">
        <Link href={back.href} className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-white/60 transition-colors hover:text-white">
          <ArrowLeft size={16} className="shrink-0" /> <span className="truncate">{back.label}</span>
        </Link>
        <h1 className="ds-h1 mb-5 mt-3 text-2xl md:text-2xl">{title}</h1>
        <div className="flex flex-col gap-5">
          {groups.map((g, i) => (
            <div key={g.label || i} className="flex flex-col gap-0.5">
              {g.label && <p className="ds-overline mb-1.5 px-3">{g.label}</p>}
              {g.links.map((l) => {
                const on = l.href === active;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={on ? "page" : undefined}
                    className={twMerge(
                      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-blackLight hover:text-white",
                      on && "bg-blackLight text-white",
                      l.danger && "text-[#FF8080] hover:text-[#FF8080]",
                    )}
                  >
                    <l.icon size={18} strokeWidth={1.75} className="shrink-0" />
                    {l.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </nav>

      <div className="min-w-0 max-w-[720px] flex-1">
        {/* phones: back, title and the pages as a row of tabs */}
        <div className="md:hidden">
          <Link href={back.href} className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-white/60 transition-colors hover:text-white">
            <ArrowLeft size={16} className="shrink-0" /> <span className="truncate">{back.label}</span>
          </Link>
          <h1 className="ds-h1 mt-2">{title}</h1>
          <div ref={strip} className="no-scrollbar -mx-4 mb-6 mt-4 flex gap-2 overflow-x-auto px-4">
            {all.map((l) => (
              <Link key={l.href} href={l.href} aria-current={l.href === active ? "page" : undefined} className={twMerge("ds-tab ds-btn-sm h-8 gap-1.5", l.href === active && "ds-tab-active")}>
                <l.icon size={14} strokeWidth={2} />
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}

/** The heading at the top of one settings page. */
export function SettingsHeader({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="ds-h2">{title}</h2>
        {description && <p className="ds-meta mt-1">{description}</p>}
      </div>
      {action}
    </header>
  );
}

/** A card holding one topic's settings. */
export function SettingsSection({ title, description, action, children, className, danger }: { title?: string; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; danger?: boolean }) {
  return (
    <section className={twMerge("ds-card mb-4 p-4 md:p-5", danger && "border-danger/30", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h3 className={twMerge("ds-h3", danger && "text-[#FF8080]")}>{title}</h3>}
            {description && <p className="ds-meta mt-0.5">{description}</p>}
          </div>
          {action}
        </div>
      )}
      <div>{children}</div>
    </section>
  );
}

/** One setting: what it is on the left, its control on the right. Rows in a section get a line between them. */
export function SettingRow({ title, description, children, className }: { title: ReactNode; description?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={twMerge("flex items-center justify-between gap-4 border-t border-blackLighter py-3.5 first:border-t-0 first:pt-0 last:pb-0", className)}>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">{title}</p>
        {description && <p className="mt-0.5 text-[13px] leading-5 text-white/55">{description}</p>}
      </div>
      {children}
    </div>
  );
}

/** A labelled field, with a character count and an error line when given. */
export function Field({ label = "", hint, count, max, error, children, className }: { label?: string; hint?: ReactNode; count?: number; max?: number; error?: string; children: ReactNode; className?: string }) {
  const counter = max !== undefined && <span className={twMerge("ml-auto shrink-0 ds-caption", (count || 0) > max && "text-[#FF8080]")}>{count || 0}/{max}</span>;
  return (
    <label className={twMerge("flex flex-col gap-2", className)}>
      {label && (
        <span className="flex items-baseline justify-between gap-3">
          <span className="ds-field-label">{label}</span>
          {counter}
        </span>
      )}
      {children}
      {/* with no label, the count sits under the field, on the right */}
      {(error || hint || (!label && counter)) && (
        <span className="flex items-baseline justify-between gap-3">
          {error ? <span className="text-[13px] text-[#FF8080]">{error}</span> : hint ? <span className="text-[13px] leading-5 text-white/50">{hint}</span> : <span />}
          {!label && counter}
        </span>
      )}
    </label>
  );
}

/** Shows once something changed: keep the changes or put everything back. */
export function SaveBar({ dirty, saving, onSave, onReset, label = "You have changes you haven't saved" }: { dirty: boolean; saving?: boolean; onSave: () => void; onReset: () => void; label?: string }) {
  // Ctrl/Cmd+S saves while there is something to save
  const save = useRef(onSave);
  save.current = onSave;
  useEffect(() => {
    if (!dirty) return;
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") (e.preventDefault(), save.current());
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [dirty]);

  if (!dirty) return null;
  return (
    <div className="ds-pop-in sticky bottom-4 z-30 mt-6 flex items-center justify-between gap-3 rounded-2xl border border-blackLighter bg-[#1c1c1c] py-2.5 pl-4 pr-2.5 shadow-2xl">
      <p className="min-w-0 text-sm font-medium text-white/80">{label}</p>
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={onReset} disabled={saving} className="ds-btn ds-btn-ghost">
          Reset
        </button>
        <button type="button" onClick={onSave} disabled={saving} className="ds-btn ds-btn-primary">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}
