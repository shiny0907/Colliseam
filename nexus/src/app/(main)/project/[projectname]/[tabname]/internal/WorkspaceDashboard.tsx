// The project's dashboard: where the project stands (open, due this week, late, done), your own
// tasks, how the board is spread across its columns, the latest announcement, and what the team
// did lately. All of it from real data; nothing here is made up.
import Link from "next/link";
import { ArrowRight, CircleCheck, Megaphone, MessagesSquare, Plus, UserPlus } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/server";
import { channelLinks, projectTasks, type Member } from "@/lib/workspace";
import { Avatar, avatarUrl } from "@/ui/ds";
import { TaskList, dueParts } from "@/ui/ds/Tasks";
import { slug } from "@/lib/slug";

const ago = (d: string) => (Date.now() - +new Date(d) < 60_000 ? "just now" : formatDistanceToNowStrict(new Date(d), { addSuffix: true }));
const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
const ROLE = { owner: "Owner", admin: "Admin", member: "Member" } as const;

type Activity = { at: string; who?: Member; text: React.ReactNode; href?: string; icon: React.ReactNode };

export default async function WorkspaceDashboard({ project, members }: { project: { id: number; name: string }; members: Member[] }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const me = members.find((m) => m.id === user?.id);
  const base = `/project/${encodeURIComponent(project.name)}`;
  const [tasks, links, { data: news }, { data: discussions }] = await Promise.all([
    projectTasks(project.id),
    channelLinks(project.name, project.id),
    supabase.from("announcements").select("id, user_id, content, created_at").eq("project_id", project.id),
    supabase.from("project_discussions").select("id, discussion_name, creator_id, channel_parent, chat_relation, created_at").eq("project_id", project.id),
  ]);
  const M = new Map(members.map((m) => [m.id, m]));
  const nameOf = (m?: Member) => (m ? m.full_name || m.username : "Someone");

  const open = tasks.filter((t) => !t.done);
  const late = open.filter((t) => dueParts(t.due)?.late);
  const week = open.filter((t) => {
    const d = t.due ? (+new Date(t.due) - Date.now()) / 86400000 : -1;
    return d >= -1 && d <= 7 && !dueParts(t.due)?.late;
  });
  const done = tasks.length - open.length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const mine = open
    .filter((t) => user?.id && t.people.includes(user.id))
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .map((t) => ({ id: t.id, name: t.title, time: t.due || undefined, priority: t.priority }));

  // tasks by column, in board order
  const columns = new Map<string, { n: number; color: string }>();
  for (const t of [...tasks].sort((a, b) => a.columnPos - b.columnPos)) columns.set(t.column, { n: (columns.get(t.column)?.n || 0) + 1, color: t.columnColor });
  const board = tasks.find((t) => t.channelId)?.channelId;
  const boardHref = board ? links.byId.get(board)?.href : undefined;

  const latest = [...((news || []) as any[])].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))[0];
  const feed: Activity[] = [
    ...members.filter((m) => m.joined && m.role !== "owner").map((m) => ({ at: m.joined!, who: m, text: <>joined the team</>, icon: <UserPlus size={14} /> })),
    ...((news || []) as any[]).map((a) => ({ at: a.created_at, who: M.get(a.user_id), text: <>posted an announcement</>, href: `${base}/Announcement`, icon: <Megaphone size={14} /> })),
    ...((discussions || []) as any[]).map((d) => {
      const ch = links.byKey.get(d.channel_parent);
      return {
        at: d.created_at,
        who: M.get(d.creator_id),
        text: (
          <>
            started <b className="font-semibold text-white">{d.discussion_name}</b>
          </>
        ),
        href: ch ? `${ch.href.replace(/\/\?type=.*$/, "")}/${slug(d.discussion_name)}?type=discussion&id=${btoa(String(d.chat_relation))}&c=${btoa(String(ch.id))}` : undefined,
        icon: <MessagesSquare size={14} />,
      };
    }),
    ...tasks.map((t) => ({
      at: t.createdAt,
      text: (
        <>
          New task <b className="font-semibold text-white">{t.title}</b>
        </>
      ),
      href: t.channelId ? links.byId.get(t.channelId)?.href : undefined,
      icon: <Plus size={14} />,
    })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 8);

  const first = (me?.full_name || me?.username || "").split(" ")[0];

  return (
    <div className="scroll min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 px-4 py-6 md:px-6">
        <div className="flex flex-col gap-1">
          <h2 className="ds-h1">
            {greeting()}
            {first && `, ${first}`}
          </h2>
          <p className="ds-meta">
            {project.name} · {members.length} {members.length === 1 ? "person" : "people"}
            {me && ` · You're ${me.role === "member" ? "a member" : `the ${ROLE[me.role].toLowerCase()}`}`}
          </p>
        </div>

        {/* where it stands */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Open tasks" value={open.length} note={open.length ? `${tasks.length} in all` : "Nothing open"} />
          <Stat label="Due this week" value={week.length} note={week.length ? `Next: ${week.sort((a, b) => (a.due! < b.due! ? -1 : 1))[0].title}` : "Nothing due soon"} />
          <Stat label="Late" value={late.length} note={late.length ? "Past their due date" : "Nothing late"} tone={late.length ? "danger" : undefined} />
          <div className="ds-card ds-card-pad flex flex-col gap-2">
            <span className="ds-meta">Done</span>
            <span className="text-3xl font-bold leading-9 text-white">{pct}%</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <span className="block h-full rounded-full bg-[#22C55E]" style={{ width: `${pct}%` }} />
            </span>
            <span className="truncate text-xs text-white/50">
              {done} of {tasks.length} tasks
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className="flex min-w-0 flex-col gap-3">
            <Head title="Your tasks" count={mine.length} href={boardHref} link="Open board" />
            <TaskList tasks={mine} showProject={false} empty="Nothing on your plate" />
          </section>
          <section className="flex min-w-0 flex-col gap-3">
            <Head title="Board" href={boardHref} link="Open" />
            <div className="ds-card ds-card-pad flex flex-col gap-4">
              {tasks.length ? (
                <>
                  <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10">
                    {[...columns].map(([col, { n, color }], i) => (
                      <span key={col} className={twMerge("h-full", i && "border-l-2 border-[#151515]")} style={{ width: `${(n / tasks.length) * 100}%`, background: color }} />
                    ))}
                  </div>
                  <ul className="flex flex-col gap-2.5">
                    {[...columns].map(([col, { n, color }]) => (
                      <li key={col} className="flex items-center gap-2.5 text-sm">
                        <span className="size-2 rounded-full" style={{ background: color }} />
                        <span className="flex-1 text-white/80">{col}</span>
                        <span className="font-semibold tabular-nums text-white">{n}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="ds-meta">No tasks yet. Add some on a task board.</p>
              )}
            </div>
          </section>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className="flex min-w-0 flex-col gap-3">
            <Head title="Recent activity" />
            <div className="ds-card divide-y divide-blackLighter">
              {feed.length ? (
                feed.map((a, i) => {
                  const row = (
                    <>
                      {a.who ? (
                        <Avatar src={avatarUrl(a.who.avatar_url)} size="sm" />
                      ) : (
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-blackLight text-white/60">{a.icon}</span>
                      )}
                      <p className="min-w-0 flex-1 truncate text-sm text-white/70">
                        {a.who && <b className="font-semibold text-white">{nameOf(a.who)} </b>}
                        {a.text}
                      </p>
                      <span className="shrink-0 text-xs text-white/40">{ago(a.at)}</span>
                    </>
                  );
                  return a.href ? (
                    <Link key={i} href={a.href} className="flex items-center gap-3 px-4 py-3 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-white/[0.03]">
                      {row}
                    </Link>
                  ) : (
                    <div key={i} className="flex items-center gap-3 px-4 py-3">
                      {row}
                    </div>
                  );
                })
              ) : (
                <p className="ds-meta p-5">Nothing yet. Activity from the team shows up here.</p>
              )}
            </div>
          </section>
          <section className="flex min-w-0 flex-col gap-3">
            <Head title="Latest announcement" href={`${base}/Announcement`} link="All" />
            {latest ? (
              <Link href={`${base}/Announcement`} className="ds-card ds-card-pad ds-card-hover flex flex-col gap-3">
                <span className="flex items-center gap-2.5">
                  <Avatar src={avatarUrl(M.get(latest.user_id)?.avatar_url)} size="sm" />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold text-white">{nameOf(M.get(latest.user_id))}</span>
                    <span className="text-xs text-white/50">{ago(latest.created_at)}</span>
                  </span>
                </span>
                <p className="line-clamp-4 text-sm leading-6 text-white/80">{latest.content}</p>
              </Link>
            ) : (
              <div className="ds-card ds-card-pad flex flex-col items-start gap-2">
                <CircleCheck size={20} className="text-white/40" />
                <p className="ds-meta">No announcements yet.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, note, tone }: { label: string; value: number; note: string; tone?: "danger" }) {
  return (
    <div className="ds-card ds-card-pad flex min-w-0 flex-col gap-2">
      <span className="ds-meta">{label}</span>
      <span className={twMerge("text-3xl font-bold leading-9 text-white", tone === "danger" && "text-[#FF8080]")}>{value}</span>
      <span className="truncate text-xs text-white/50">{note}</span>
    </div>
  );
}

function Head({ title, count, href, link }: { title: string; count?: number; href?: string; link?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h3 className="ds-h3 flex items-baseline gap-2">
        {title}
        {count !== undefined && <span className="text-sm font-medium text-white/45">{count}</span>}
      </h3>
      {href && link && (
        <Link href={href} className="flex items-center gap-1 text-sm font-semibold text-[#8FB4FF] hover:underline">
          {link} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}
