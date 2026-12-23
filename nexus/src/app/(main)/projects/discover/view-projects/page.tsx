"use client";
// Explore > Your projects: everything you own or are part of, with your role on each.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FolderPlus, Github, Plus, Search } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { ProjectsCard } from "@/ui/standards/Cards";

export const dynamic = "force-dynamic";

type Row = { project: any; role: string; members: number };

export default function YourProjects() {
  const supabase = createClient();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "owner" | "member">("all");

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      const me = auth?.user?.id;
      if (!me) return setLoading(false);
      const [{ data: mine }, { data: memberRows }, { data: all }] = await Promise.all([
        supabase.from("projects").select("*").eq("owner", me),
        supabase.from("project_members").select("project_id, role").eq("user_id", me),
        supabase.from("project_members").select("project_id"),
      ]);
      const count = (id: number) => ((all as any[]) || []).filter((m) => m.project_id === id).length;
      const ids = ((memberRows as any[]) || []).map((m) => m.project_id);
      const { data: joined } = ids.length ? await supabase.from("projects").select("*").in("id", ids) : { data: [] as any[] };
      const map = new Map<number, Row>();
      ((mine as any[]) || []).forEach((p) => map.set(p.id, { project: p, role: "Owner", members: count(p.id) }));
      ((joined as any[]) || []).forEach((p) => {
        if (map.has(p.id)) return;
        const r = ((memberRows as any[]) || []).find((m) => m.project_id === p.id)?.role || "member";
        map.set(p.id, { project: p, role: r === "admin" ? "Admin" : r === "owner" ? "Owner" : "Member", members: count(p.id) });
      });
      setRows([...map.values()]);
      setLoading(false);
    })();
  }, []);

  const shown = useMemo(
    () =>
      rows.filter(
        (r) =>
          (filter === "all" || (filter === "owner" ? r.role === "Owner" : r.role !== "Owner")) &&
          (!query || r.project.name.toLowerCase().includes(query.toLowerCase())),
      ),
    [rows, query, filter],
  );

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-5 px-4 py-6 md:px-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="ds-search flex-1">
          <Search size={18} strokeWidth={1.75} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your projects" aria-label="Search your projects" />
        </label>
        <div className="ds-tabs shrink-0">
          {(
            [
              ["all", "All"],
              ["owner", "You own"],
              ["member", "You joined"],
            ] as const
          ).map(([k, label]) => (
            <button key={k} onClick={() => setFilter(k)} className={`ds-tab ${filter === k ? "ds-tab-active" : ""}`}>
              {label}
            </button>
          ))}
        </div>
        <Link href="/projects/create" className="ds-btn ds-btn-primary shrink-0">
          <Plus size={16} strokeWidth={2.25} /> New project
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="ds-card h-48 animate-pulse" />
          ))}
        </div>
      ) : shown.length === 0 ? (
        <div className="ds-empty">
          <FolderPlus size={28} strokeWidth={1.5} className="text-white/40" />
          <p className="text-sm font-semibold text-white">{rows.length ? "Nothing matches" : "No projects yet"}</p>
          <p className="text-sm text-white/60">Start a new project, or bring one over from GitHub.</p>
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Link href="/projects/create" className="ds-btn ds-btn-primary ds-btn-sm">
              Create a project
            </Link>
            <Link href="/projects/discover/repositories" className="ds-btn ds-btn-tertiary ds-btn-sm">
              <Github size={14} strokeWidth={2} /> Add from GitHub
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map(({ project, role, members }) => (
            <ProjectsCard
                key={project.id}
                badge={role}
                name={project.name}
                description={project.description || ""}
                isPrivate={project.private || project.is_private}
                onGithub={project.on_github}
                tags={project.tags}
                members={members}
              />
          ))}
        </div>
      )}
    </div>
  );
}
