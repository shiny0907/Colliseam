"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarCheck } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { dueParts, PriorityChip } from "@/ui/ds/Tasks";
import PeopleToMeet from "@/ui/ds/PeopleToMeet";

type Task = { id: number | string; name: string; time?: string; priority?: string; project?: string };

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

// Right side of Home on wide screens: a calendar with due days marked (pick a day to see what's due),
// then people you could build something with.
export default function ActivitySideNav({ tasks = [] }: { tasks?: Task[] }) {
  const [date, setDate] = useState<Date>(new Date());
  const dated = useMemo(() => tasks.filter((t) => t.time && !isNaN(new Date(t.time).getTime())), [tasks]);
  const due = dated.filter((t) => sameDay(new Date(t.time!), date));
  const today = sameDay(date, new Date());
  const label = today ? "Due today" : `Due ${date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}`;
  // nothing today? say when the next thing is due
  const next = today && !due.length ? dated.filter((t) => new Date(t.time!) > new Date()).sort((a, b) => +new Date(a.time!) - +new Date(b.time!))[0] : undefined;

  return (
    <aside className="ds-side-panel scroll sticky top-0 h-[100dvh] overflow-y-auto text-white">
      <div className="flex justify-center border-b border-blackLighter px-4 py-4">
        <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} modifiers={{ due: dated.map((t) => new Date(t.time!)) }} modifiersClassNames={{ due: "ds-day-due" }} />
      </div>
      <section className="border-b border-blackLighter p-6">
        <h2 className="ds-h3 mb-3">{label}</h2>
        {due.length ? (
          <ul className="flex flex-col gap-2">
            {due.map((t) => (
              <li key={t.id}>
                <Link href={t.project ? `/project/${encodeURIComponent(t.project)}/dashboard` : "#"} className="ds-inset flex flex-col gap-1.5 p-3 transition-colors hover:bg-blackLighter">
                  <span className="flex items-start justify-between gap-2">
                    <span className="text-sm font-medium text-white">{t.name}</span>
                    <PriorityChip priority={t.priority} />
                  </span>
                  {t.project && <span className="truncate text-xs text-white/50">{t.project}</span>}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-start gap-3 text-sm text-white/60">
            <CalendarCheck size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-white/40" />
            <p>
              Nothing due{today ? " today" : " that day"}.
              {next && (
                <>
                  {" "}
                  Next up: <span className="text-white">{next.name}</span>, {dueParts(next.time)?.date} ({dueParts(next.time)?.when.toLowerCase()}).
                </>
              )}
            </p>
          </div>
        )}
      </section>
      <PeopleToMeet title="People to build with" className="p-6" />
    </aside>
  );
}
