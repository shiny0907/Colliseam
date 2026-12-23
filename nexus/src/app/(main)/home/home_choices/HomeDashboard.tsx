// Home: your day at a glance. What needs you, your projects and tasks, and projects that could use you.
// The right panel (wide screens) has a calendar of due dates and people to build with.
import Link from "next/link";
import { AlarmClock, ArrowRight, ChevronRight, Plus, Sparkles, UsersRound } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import ActivitySideNav from "@/app/(main)/home/components/ActivitySideNav";
import { getTasksByUserID } from "@/lib/api/kanban-direct";
import { aboutOf, fits } from "@/lib/fits";
import { avatarUrl } from "@/ui/ds";
import { dueParts, TaskList } from "@/ui/ds/Tasks";
import { ProjectIcon } from "@/ui/ds/SearchBox";
import ShowMore from "@/app/(main)/home/components/ShowMore";
import { can, roleOf } from "@/lib/projectRoles";

export const dynamic = "force-dynamic";

type Task = { id: number | string; name: string; time?: string; priority?: string; project?: string };
type Project = { id: number; name: string; description?: string | null; owner: string; owner_username?: string; avatar_url?: string | null; looking_for?: { role: string; count?: number }[] | null; private?: boolean };

const enc = encodeURIComponent;

export default async function HomeDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = user?.id || "";

  const [{ data: profile }, { data: mine }, { tasks }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", me).maybeSingle(),
    supabase.from("project_members").select("project_id, role, custom_role").eq("user_id", me),
    getTasksByUserID(me),
  ]);
  const roleIn = new Map(((mine as any[]) || []).map((m) => [m.project_id, m as { role: string; custom_role: string | null }]));
  const ids = [...roleIn.keys()];

  const [{ data: all }, { data: teams }, { data: waiting }] = await Promise.all([
    supabase.from("projects").select("*").limit(500),
    ids.length ? supabase.from("project_members").select("project_id, user_id").in("project_id", ids) : Promise.resolve({ data: [] as any[] }),
    ids.length ? supabase.from("project_questionaire_responses").select("project_id, user_id").in("project_id", ids).eq("status", "pending") : Promise.resolve({ data: [] as any[] }),
  ]);
  const projects = ((all as unknown as Project[]) || []).filter((p) => roleIn.has(p.id));
  const teamIds = [...new Set(((teams as any[]) || []).map((t) => t.user_id))];
  const { data: faces } = teamIds.length ? await supabase.from("profiles").select("id, avatar_url").in("id", teamIds) : { data: [] };
  const face = new Map(((faces as any[]) || []).map((f) => [f.id, f.avatar_url]));
  const teamOf = (id: number) => ((teams as any[]) || []).filter((t) => t.project_id === id).map((t) => t.user_id as string);

  // tasks: soonest first, no date last
  const open: Task[] = (((tasks as Task[]) || []).slice()).sort((a, b) => (dueTime(a) ?? Infinity) - (dueTime(b) ?? Infinity));
  const late = open.filter((t) => dueParts(t.time)?.late);
  const nextFor = (name: string) => open.find((t) => t.project === name && !dueParts(t.time)?.late) || open.find((t) => t.project === name);
  const countFor = (name: string) => open.filter((t) => t.project === name).length;

  // requests waiting in projects you own or run
  const infoIn = (p: Project) => roleOf(p, (p as any).owner === me ? { role: "owner" } : roleIn.get(p.id));
  const canReview = projects.filter((p) => can(infoIn(p), "requests"));
  const requests = canReview.map((p) => ({ p, n: ((waiting as any[]) || []).filter((w) => w.project_id === p.id).length })).filter((r) => r.n > 0);

  // projects you're not on, roles that fit you first
  const about = aboutOf(profile as any);
  const others = ((all as unknown as Project[]) || [])
    .filter((p) => !roleIn.has(p.id) && !p.private && p.owner !== me)
    .map((p) => {
      const roles = (p.looking_for || []).filter((r) => r?.role);
      return { p, roles, fit: roles.filter((r) => fits(r.role, about)) };
    })
    .filter((x) => x.roles.length)
    .sort((a, b) => b.fit.length - a.fit.length)
    .slice(0, 4);
  const anyFit = others.some((o) => o.fit.length);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 || hour >= 18 ? "Good evening" : hour < 12 ? "Good morning" : "Good afternoon";
  const name = ((profile as any)?.full_name || (profile as any)?.username || "").split(" ")[0];
  const thisWeek = open.filter((t) => {
    const d = dueParts(t.time);
    return d && !d.late && dueTime(t)! - now.getTime() < 7 * 86400000;
  }).length;
  const summary = [
    now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
    thisWeek ? `${thisWeek} ${thisWeek === 1 ? "task" : "tasks"} due this week` : open.length ? `${open.length} open ${open.length === 1 ? "task" : "tasks"}` : "",
  ].filter(Boolean);

  return (
    <div className="flex min-h-full w-full">
      <div className="mx-auto flex w-full min-w-0 max-w-[960px] flex-col gap-10 px-4 pb-16 pt-6 md:px-8 md:pt-8">
        <header>
          <h1 className="ds-display">
            {greeting}, <span className="ds-gradient-text">{name}</span>
          </h1>
          <p className="ds-meta mt-1">
            {summary.join(" · ")}
            {late.length > 0 && <span className="text-[#FF8080]"> · {late.length} late</span>}
          </p>
        </header>

        {/* things waiting on you */}
        {(late.length > 0 || requests.length > 0) && (
          <section className="ds-section">
            <h2 className="ds-h2 whitespace-nowrap">Needs you</h2>
            <ul className="ds-card divide-y divide-blackLighter overflow-hidden">
              {requests.map(({ p, n }) => (
                <li key={`r${p.id}`}>
                  <Link href={`/project/${enc(p.name)}/requests`} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-blackLight md:px-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6]/15 text-[#C4B5FD]">
                      <UsersRound size={18} strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-white">
                        {n} {n === 1 ? "person wants" : "people want"} to join {p.name}
                      </span>
                      <span className="block text-sm text-white/50">Read their answers, then accept or decline.</span>
                    </span>
                    <span className="ds-btn ds-btn-secondary ds-btn-sm shrink-0">Review</span>
                  </Link>
                </li>
              ))}
              {late.slice(0, 3).map((t) => (
                <li key={`t${t.id}`}>
                  <Link href={t.project ? `/project/${enc(t.project)}/dashboard` : "#"} className="flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-blackLight md:px-5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-danger/15 text-[#FF8080]">
                      <AlarmClock size={18} strokeWidth={1.75} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-white">{t.name}</span>
                      <span className="block text-sm text-white/50">
                        {t.project} · <span className="text-[#FF8080]">{dueParts(t.time)?.when}</span>
                      </span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-white/30" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* your projects */}
        <section className="ds-section">
          <Title title="Your projects" count={projects.length} href="/projects/discover" link="Find a team" phoneHidesLink>
            {projects.length > 0 && (
              <Link href="/projects/create" className="ds-link flex items-center gap-1 whitespace-nowrap text-sm">
                <Plus size={15} /> New project
              </Link>
            )}
          </Title>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => {
              const team = teamOf(p.id);
              const next = nextFor(p.name);
              const d = dueParts(next?.time);
              const n = countFor(p.name);
              return (
                <Link key={p.id} href={`/project/${enc(p.name)}/dashboard`} className="ds-card ds-card-hover flex flex-col gap-4 p-4">
                  <span className="flex items-center gap-3">
                    <ProjectIcon project={p} size="size-10" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-white">{p.name}</span>
                      <span className="block text-xs text-white/50">
                        {infoIn(p)?.name || "Member"} · {n} {n === 1 ? "task" : "tasks"} for you
                      </span>
                    </span>
                  </span>
                  <span className="flex min-h-[52px] flex-col justify-center rounded-xl bg-white/[0.04] px-3 py-2">
                    {next ? (
                      <>
                        <span className="block truncate text-sm text-white">{next.name}</span>
                        <span className={`block text-xs ${d?.late ? "text-[#FF8080]" : d?.soon ? "text-[#FCD34D]" : "text-white/50"}`}>{d ? `${d.date} · ${d.when}` : "No due date"}</span>
                      </>
                    ) : (
                      <span className="text-sm text-white/50">Nothing assigned to you</span>
                    )}
                  </span>
                  <span className="flex items-center justify-between">
                    <span className="flex -space-x-2">
                      {team.slice(0, 5).map((u) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={u} src={avatarUrl(face.get(u))} alt="" className="size-7 rounded-full bg-blackLight object-cover ring-2 ring-[#151515]" />
                      ))}
                      {team.length > 5 && <span className="flex size-7 items-center justify-center rounded-full bg-blackLighter text-[11px] font-semibold text-white/70 ring-2 ring-[#151515]">+{team.length - 5}</span>}
                    </span>
                    <ArrowRight size={16} className="text-white/30" />
                  </span>
                </Link>
              );
            })}
            {!projects.length && (
            <Link href="/projects/create" className="flex min-h-[188px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-blackLighter p-4 text-center transition-colors hover:border-white/25 hover:bg-blackLight/40">
              <span className="flex size-10 items-center justify-center rounded-full bg-blackLight text-white/70">
                <Plus size={20} />
              </span>
              <span className="text-sm font-semibold text-white">Start a project</span>
              <span className="max-w-[200px] text-xs text-white/50">Say what you&apos;re building and who you need.</span>
            </Link>
            )}
          </div>
        </section>

        {/* tasks */}
        <section className="ds-section">
          <Title title="Your tasks" count={open.length} />
          <ShowMore count={open.length} limit={5} label="tasks">
            <TaskList tasks={open.slice(0, 5)} empty="Nothing assigned to you" />
            <TaskList tasks={open} empty="Nothing assigned to you" />
          </ShowMore>
        </section>

        {/* projects looking for people */}
        {others.length > 0 && (
          <section className="ds-section">
            <Title title={anyFit ? "Projects that fit you" : "Projects looking for people"} href="/projects/discover" link="Explore" />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {others.map(({ p, roles, fit }) => (
                <Link key={p.id} href={`/project/${enc(p.name)}`} className="ds-card ds-card-hover flex flex-col gap-3 p-4">
                  <span className="flex items-center gap-3">
                    <ProjectIcon project={p} size="size-10" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-white">{p.name}</span>
                      {p.owner_username && <span className="block truncate text-xs text-white/50">by @{p.owner_username}</span>}
                    </span>
                  </span>
                  {p.description && <span className="line-clamp-2 text-sm leading-5 text-white/70">{p.description}</span>}
                  <span className="mt-auto flex flex-wrap gap-1.5">
                    {roles.map((r) =>
                      fit.includes(r) ? (
                        <span key={r.role} className="ds-tag hover:bg-primary/15">
                          <Sparkles size={12} /> {r.role}
                        </span>
                      ) : (
                        <span key={r.role} className="ds-chip">
                          {r.role}
                        </span>
                      ),
                    )}
                  </span>
                </Link>
              ))}
            </div>
            {anyFit && (
              <p className="flex items-center gap-1.5 text-xs text-white/40">
                <Sparkles size={12} className="text-[#8FB4FF]" /> Roles that match the skills on your profile
              </p>
            )}
          </section>
        )}
      </div>
      <ActivitySideNav tasks={open} />
    </div>
  );
}

function dueTime(t: Task) {
  const d = t.time ? new Date(t.time).getTime() : NaN;
  return isNaN(d) ? undefined : d;
}

function Title({ title, count, href, link, children, phoneHidesLink }: { title: string; count?: number; href?: string; link?: string; children?: React.ReactNode; phoneHidesLink?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="ds-h2">
        {title}
        {count !== undefined && <span className="ml-2 text-base font-medium text-white/50">{count}</span>}
      </h2>
      <div className="flex items-center gap-5">
        {children}
        {href && (
          <Link href={href} className={`ds-link whitespace-nowrap text-sm ${phoneHidesLink ? "hidden sm:inline" : ""}`}>
            {link}
          </Link>
        )}
      </div>
    </div>
  );
}
