"use client";
import { usePathname } from "next/navigation";
import { TaskList } from "@/ui/ds/Tasks";

// Kept for the screens that import it; the list itself lives in the design system.
export default function TaskTable({ tasks, isProject = false }: { tasks?: any[]; isProject?: boolean }) {
  const pathname = usePathname() || "";
  const projectname = decodeURIComponent(pathname.split("/")[2] || "");
  const rows = (tasks || []).map((t) => ({ ...t, project: t.project || (isProject ? projectname : undefined) }));
  return <TaskList tasks={rows} showProject={!isProject} />;
}
