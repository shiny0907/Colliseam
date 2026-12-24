// Tasks in the design system: priority chip, due date and the task list used on Home and in projects.
import Link from "next/link";
import { CalendarDays, CircleCheck } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type Priority = "low" | "medium" | "high" | string;

const PRIORITY: Record<string, { label: string; cls: string; dot: string }> = {
  high: { label: "High", cls: "bg-danger/15 text-[#FF8080]", dot: "bg-[#FF5C5C]" },
  medium: { label: "Medium", cls: "bg-[#F59E0B]/15 text-[#FCD34D]", dot: "bg-[#F59E0B]" },
  mid: { label: "Medium", cls: "bg-[#F59E0B]/15 text-[#FCD34D]", dot: "bg-[#F59E0B]" },
  low: { label: "Low", cls: "bg-[#16A34A]/15 text-[#6EE7A0]", dot: "bg-[#22C55E]" },
};

export function PriorityChip({ priority = "low", className }: { priority?: Priority; className?: string }) {
  const p = PRIORITY[String(priority).toLowerCase()] || { label: String(priority), cls: "bg-blackLight text-white/80", dot: "bg-white/50" };
  return (
    <span className={twMerge("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium leading-4", p.cls, className)}>
      <span className={twMerge("size-1.5 rounded-full", p.dot)} />
      {p.label}
    </span>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Dec 25", plus how far away it is: "Today", "Tomorrow", "In 3 days", "2 days late". */
export function dueParts(value?: string | null) {
  if (!value || value === "No due date") return null;
  const d = new Date(value);
  if (isNaN(d.getTime())) return null;
  const start = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(d) - start(new Date())) / 86400000);
  const when =
    days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : days > 1 ? `In ${days} days` : `${-days} days late`;
  return { date: `${MONTHS[d.getMonth()]} ${d.getDate()}`, when, late: days < 0, soon: days >= 0 && days <= 2 };
}

export function DueDate({ value, className }: { value?: string | null; className?: string }) {
  const due = dueParts(value);
  if (!due) return <span className={twMerge("text-sm text-white/40", className)}>No due date</span>;
  return (
    <span className={twMerge("inline-flex items-center gap-1.5 whitespace-nowrap text-sm", className)}>
      <CalendarDays size={15} strokeWidth={1.75} className="text-white/50" />
      <span className="font-medium text-white">{due.date}</span>
      <span className={twMerge("text-white/50", due.late && "text-[#FF8080]", due.soon && "text-[#FCD34D]")}>· {due.when}</span>
    </span>
  );
}

export type TaskRow = { id: number | string; name: string; time?: string; priority?: Priority; project?: string };

/** A table where there is room for one, a list where there isn't. It goes by its own width, not the screen's. */
export function TaskList({ tasks, showProject = true, empty = "No tasks yet" }: { tasks: TaskRow[]; showProject?: boolean; empty?: string }) {
  if (!tasks?.length)
    return (
      <div className="ds-empty">
        <CircleCheck size={28} strokeWidth={1.5} className="text-white/40" />
        <p className="text-sm font-semibold text-white">{empty}</p>
        <p className="text-sm text-white/60">Tasks assigned to you show up here.</p>
      </div>
    );

  return (
    <div className={twMerge("ds-card ds-tasks overflow-hidden", showProject && "ds-tasks-wide")}>
      <table className="w-full">
        <thead>
          <tr className="text-left">
            <th className="ds-th pl-6">Task</th>
            {showProject && <th className="ds-th">Project</th>}
            <th className="ds-th">Due</th>
            <th className="ds-th pr-6">Priority</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((t) => (
            <tr key={t.id} className="transition-colors hover:bg-blackLight/50">
              <td className="ds-td pl-6">{t.name}</td>
              {showProject && (
                <td className="ds-td">
                  {t.project ? (
                    <Link href={`/project/${t.project}`} className="text-white/70 transition-colors hover:text-white">
                      {t.project}
                    </Link>
                  ) : (
                    <span className="text-white/40">-</span>
                  )}
                </td>
              )}
              <td className="ds-td">
                <DueDate value={t.time} />
              </td>
              <td className="ds-td pr-6">
                <PriorityChip priority={t.priority} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-blackLighter">
        {tasks.map((t) => (
          <li key={t.id} className="flex flex-col gap-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium text-white">{t.name}</p>
              <PriorityChip priority={t.priority} />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {showProject && t.project && <span className="text-sm text-white/60">{t.project}</span>}
              <DueDate value={t.time} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
