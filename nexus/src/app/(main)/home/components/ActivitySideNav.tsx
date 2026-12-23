"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar } from "@/components/ui/calendar";
import { DueDate, PriorityChip } from "@/ui/ds/Tasks";

type Task = { id: number | string; name: string; time?: string; priority?: string; project?: string };

// Right side of Home on wide screens: a calendar with due days marked, and what is coming up next.
export default function ActivitySideNav({ tasks = [] }: { tasks?: Task[] }) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const today = new Date(new Date().toDateString()).getTime();
  const upcoming = tasks
    .filter((t) => t.time && new Date(t.time).getTime() >= today)
    .sort((a, b) => new Date(a.time!).getTime() - new Date(b.time!).getTime())
    .slice(0, 5);
  const dueDays = tasks.filter((t) => t.time).map((t) => new Date(t.time!));

  return (
    <aside className="ds-side-panel sticky top-0 h-[100dvh] overflow-y-auto text-white">
      <div className="flex justify-center border-b border-blackLighter px-4 py-4">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          modifiers={{ due: dueDays }}
          modifiersClassNames={{ due: "ds-day-due" }}
        />
      </div>
      <div className="flex flex-col gap-4 p-6">
        <h2 className="ds-h3">Coming up</h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-white/60">Nothing due soon.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {upcoming.map((t) => (
              <li key={t.id}>
                <Link href={t.project ? `/project/${t.project}` : "#"} className="ds-inset flex flex-col gap-2 p-3 transition-colors hover:bg-blackLighter">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-white">{t.name}</p>
                    <PriorityChip priority={t.priority} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <DueDate value={t.time} className="text-xs" />
                    {t.project && <span className="truncate text-xs text-white/50">{t.project}</span>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
