"use client";
// The project calendar: every task with a due date, on a month grid. Pick a day to list what's due;
// a task opens its board. "Only mine" narrows it to tasks you're on.
import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useUser } from "@/lib/store/zustand/user";
import { PriorityChip } from "@/ui/ds/Tasks";

export type CalTask = { id: number; title: string; priority: string; due: string; done: boolean; column: string; people: string[]; href?: string };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOT: Record<string, string> = { high: "#FF5C5C", medium: "#F59E0B", mid: "#F59E0B", low: "#22C55E" };
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export default function ProjectCalendar({ tasks }: { tasks: CalTask[] }) {
  const me = useUser((s) => s.user);
  const today = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [picked, setPicked] = useState(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const [mine, setMine] = useState(false);

  const byDay = useMemo(() => {
    const m = new Map<string, CalTask[]>();
    for (const t of tasks) {
      if (mine && !(me?.id && t.people.includes(me.id))) continue;
      const k = key(new Date(t.due));
      m.set(k, [...(m.get(k) || []), t]);
    }
    for (const list of m.values()) list.sort((a, b) => Number(a.done) - Number(b.done) || ["high", "medium", "low"].indexOf(a.priority) - ["high", "medium", "low"].indexOf(b.priority));
    return m;
  }, [tasks, mine, me?.id]);

  const start = addDays(month, -month.getDay());
  const weeks = Math.ceil((month.getDay() + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7);
  const cells = Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const dayList = byDay.get(key(picked)) || [];
  const inMonth = cells.filter((d) => d.getMonth() === month.getMonth()).reduce((n, d) => n + (byDay.get(key(d))?.length || 0), 0);

  return (
    <div className="scroll min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-4 py-6 md:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="ds-h2 min-w-[190px]">
            {MONTHS[month.getMonth()]} {month.getFullYear()}
          </h2>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => shift(-1)} className="ds-icon-btn ds-icon-btn-md" aria-label="Previous month">
              <ChevronLeft size={18} />
            </button>
            <button type="button" onClick={() => shift(1)} className="ds-icon-btn ds-icon-btn-md" aria-label="Next month">
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              onClick={() => (setMonth(new Date(today.getFullYear(), today.getMonth(), 1)), setPicked(new Date(today.getFullYear(), today.getMonth(), today.getDate())))}
              className="ds-btn ds-btn-sm ds-btn-tertiary ml-1"
            >
              Today
            </button>
          </div>
          <span className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-white/45 sm:inline">
              {inMonth} {inMonth === 1 ? "task" : "tasks"} due this month
            </span>
            <button type="button" onClick={() => setMine((v) => !v)} aria-pressed={mine} className={twMerge("ds-chip h-9 px-3.5 text-sm", mine && "ds-chip-active")}>
              Only mine
            </button>
          </span>
        </div>

        <div className="ds-card overflow-hidden">
          <div className="grid grid-cols-7 border-b border-blackLighter">
            {DAYS.map((d) => (
              <span key={d} className="py-2.5 text-center text-xs font-semibold text-white/45">
                <span className="hidden sm:inline">{d}</span>
                <span className="sm:hidden">{d[0]}</span>
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((d, i) => {
              const list = byDay.get(key(d)) || [];
              const out = d.getMonth() !== month.getMonth();
              const isToday = key(d) === key(today);
              const isPicked = key(d) === key(picked);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPicked(d)}
                  aria-pressed={isPicked}
                  aria-label={`${d.toDateString()}, ${list.length} ${list.length === 1 ? "task" : "tasks"}`}
                  className={twMerge(
                    "flex min-h-[64px] flex-col gap-1 border-b border-r border-blackLighter p-1.5 text-left transition-colors hover:bg-white/[0.03] sm:min-h-[112px] sm:p-2",
                    i % 7 === 6 && "border-r-0",
                    i >= cells.length - 7 && "border-b-0",
                    out && "bg-black/30",
                    isPicked && "bg-primary/[0.08] hover:bg-primary/[0.12]",
                  )}
                >
                  <span
                    className={twMerge(
                      "flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                      out ? "text-white/25" : "text-white/75",
                      isToday && "bg-primary text-white",
                    )}
                  >
                    {d.getDate()}
                  </span>
                  {/* phones: dots */}
                  {list.length > 0 && (
                    <span className="flex flex-wrap gap-1 px-1 sm:hidden">
                      {list.slice(0, 4).map((t) => (
                        <span key={t.id} className={twMerge("size-1.5 rounded-full", t.done && "opacity-40")} style={{ background: DOT[t.priority] || "#9CA3AF" }} />
                      ))}
                    </span>
                  )}
                  {/* wide: names */}
                  <span className="hidden min-w-0 flex-col gap-1 sm:flex">
                    {list.slice(0, 3).map((t) => (
                      <span key={t.id} className={twMerge("flex min-w-0 items-center gap-1.5 rounded-md bg-white/[0.05] px-1.5 py-0.5 text-[11px] font-medium leading-4 text-white/85", t.done && "text-white/40 line-through")}>
                        <span className="size-1.5 shrink-0 rounded-full" style={{ background: DOT[t.priority] || "#9CA3AF" }} />
                        <span className="truncate">{t.title}</span>
                      </span>
                    ))}
                    {list.length > 3 && <span className="px-1.5 text-[11px] font-medium text-white/45">+{list.length - 3} more</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="ds-h3">{picked.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h3>
          {dayList.length ? (
            <div className="ds-card divide-y divide-blackLighter">
              {dayList.map((t) => {
                const row = (
                  <>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className={twMerge("truncate text-sm font-semibold text-white", t.done && "text-white/50 line-through")}>{t.title}</span>
                      <span className="text-xs text-white/45">{t.column}</span>
                    </span>
                    <PriorityChip priority={t.priority} />
                  </>
                );
                return t.href ? (
                  <Link key={t.id} href={t.href} className="flex items-center gap-3 px-4 py-3 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-white/[0.03]">
                    {row}
                  </Link>
                ) : (
                  <div key={t.id} className="flex items-center gap-3 px-4 py-3">
                    {row}
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="ds-card ds-card-pad flex items-center gap-3 text-sm text-white/50">
              <CalendarDays size={18} strokeWidth={1.75} className="text-white/35" /> Nothing due this day.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
