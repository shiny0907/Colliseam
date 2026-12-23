"use client";
// The owner's (and admins') list of people asking to join: who they are, the role they want and their
// answers to the project's questions. Accept adds them to the team; Decline can be undone for a moment.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Check, Inbox, Lock, MessageCircle } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { openDirectChat } from "@/lib/openChat";
import { Avatar, avatarUrl } from "@/ui/ds";
import UserHoverCard from "@/ui/ds/UserHoverCard";
import { assignment, can, customRoles, roleOf as projectRoleOf } from "@/lib/projectRoles";
import { postToGeneral } from "@/lib/social";

type Person = { id: string; username: string; full_name?: string | null; avatar_url?: string | null; aboutme?: any; skills?: string[] | null };
type Req = { id: number; user_id: string; status: string; created_at: string; updatedAt?: string; answers: string[]; person?: Person };
type Tab = "pending" | "accepted" | "declined";
const TABS: [Tab, string][] = [
  ["pending", "Waiting"],
  ["accepted", "Accepted"],
  ["declined", "Declined"],
];

const roleOf = (r: Req) => r.answers.map((a) => /^Role: (.+)$/.exec(a)?.[1]).find(Boolean) || "";
const replies = (r: Req) => r.answers.filter((a) => !/^(Role|Via): /.test(a));
const viaInvite = (r: Req) => r.answers.includes("Via: invite link");
// answers sent since questions could change carry their question ("Q: ...\nA: ..."); older ones go by position
const qa = (a: string, i: number, questions: string[]) => {
  const m = /^Q: (.*)\nA: ([\s\S]*)$/.exec(a);
  return m ? { q: m[1], a: m[2] } : { q: questions[i] || "", a };
};

export default function ProjectRequests() {
  const router = useRouter();
  const name = decodeURIComponent(String(useParams().projectname || ""));
  const { user } = useUser();
  const me = user?.id;
  const [project, setProject] = useState<{ id: number; name: string; owner: string } | null>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [list, setList] = useState<Req[] | null>(null);
  const [tab, setTab] = useState<Tab>("pending");
  const [busy, setBusy] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!me) return;
    const supabase = createClient();
    const { data: p } = await supabase.from("projects").select("id, name, owner, roles").eq("name", name).maybeSingle();
    if (!p) return setAllowed(false);
    setProject(p as any);
    const { data: mine } = await supabase.from("project_members").select("role, custom_role").eq("project_id", (p as any).id).eq("user_id", me).maybeSingle();
    const ok = can(projectRoleOf(p, (p as any).owner === me ? { role: "owner" } : (mine as any)), "requests");
    setAllowed(ok);
    if (!ok) return;
    const [{ data: q }, { data: rs }] = await Promise.all([
      supabase.from("project_questionaire").select("questions").eq("project_id", (p as any).id).maybeSingle(),
      supabase.from("project_questionaire_responses").select("*").eq("project_id", (p as any).id),
    ]);
    setQuestions(((q as any)?.questions as string[]) || []);
    const rows = ((rs as any[]) || []) as Req[];
    const { data: people } = rows.length
      ? await supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, skills").in("id", rows.map((r) => r.user_id))
      : { data: [] };
    const byId = new Map(((people as any[]) || []).map((x) => [x.id, x as Person]));
    setList(rows.map((r) => ({ ...r, answers: r.answers || [], person: byId.get(r.user_id) })).sort((a, b) => b.created_at.localeCompare(a.created_at)));
  }, [name, me]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => Object.fromEntries(TABS.map(([t]) => [t, (list || []).filter((r) => r.status === t).length])) as Record<Tab, number>, [list]);
  const shown = (list || []).filter((r) => r.status === tab);

  const setStatus = async (r: Req, status: Tab) => {
    const now = new Date().toISOString();
    await createClient().from("project_questionaire_responses").update({ status, updatedAt: now } as any).eq("id", r.id);
    setList((l) => (l || []).map((x) => (x.id === r.id ? { ...x, status, updatedAt: now } : x)));
  };

  const tell = (r: Req, content: string) =>
    createClient()
      .from("notifications")
      .insert({
        type: "project_update",
        receiver_id: r.user_id,
        creator_id: me,
        title: project?.name,
        content,
        entity_id: String(project?.id),
        entity_type: "project",
        action_url: `/project/${project?.name}`,
        is_read: false,
        is_archived: false,
        priority: "medium",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as any);

  const accept = async (r: Req) => {
    if (!project) return;
    setBusy(r.id);
    const supabase = createClient();
    // the opening they applied for may give a team role
    const role = roleOf(r);
    const { data: pr } = await supabase.from("projects").select("looking_for, roles").eq("id", project.id).maybeSingle();
    const opening = (((pr as any)?.looking_for as { role: string; team_role?: string }[]) || []).find((x) => x.role === role);
    const team = opening?.team_role ? customRoles(pr).find((t) => t.id === opening.team_role) : undefined;
    const give = team ? assignment(team.id) : { role: "member", custom_role: null };
    const { data: there } = await supabase.from("project_members").select("id").eq("project_id", project.id).eq("user_id", r.user_id).maybeSingle();
    if (!there)
      await supabase.from("project_members").insert({ project_id: project.id, project_name: project.name, user_id: r.user_id, ...give, created_at: new Date().toISOString() } as any);
    else if (team) await supabase.from("project_members").update({ custom_role: team.id } as any).eq("id", (there as any).id);
    // the role they were taken on for has one spot fewer
    if (role) {
      const open = (((pr as any)?.looking_for as { role: string; count?: number }[]) || [])
        .map((x) => (x.role === role ? { ...x, count: (x.count || 1) - 1 } : x))
        .filter((x) => (x.count ?? 1) > 0);
      await supabase.from("projects").update({ looking_for: open } as any).eq("id", project.id);
    }
    await setStatus(r, "accepted");
    await tell(r, `You're in! You joined ${project.name}${roleOf(r) ? ` as ${roleOf(r)}` : ""}.`);
    // say hello to the team in #general
    if (me && !there) {
      const who = r.person?.full_name || r.person?.username || "someone new";
      await postToGeneral(project.id, me, `Everyone, say hi to ${who}${r.person?.username ? ` (@${r.person.username})` : ""}! They're joining${role ? ` as ${role}` : ""}${team ? ` with the ${team.name} role` : ""}. 👋`);
    }
    setBusy(null);
    toast.success(`${r.person?.full_name || r.person?.username || "They"} joined ${project.name}`);
  };

  const decline = async (r: Req) => {
    setBusy(r.id);
    await setStatus(r, "declined");
    setBusy(null);
    toast(`Declined ${r.person?.full_name || r.person?.username || "the request"}`, {
      action: { label: "Undo", onClick: () => setStatus(r, "pending") },
      // they hear about it only once the undo window has passed
      onAutoClose: () => tell(r, `${project?.name} isn't taking you on right now. Thanks for asking.`),
    });
  };

  const message = async (r: Req) => {
    if (!me || !r.person) return;
    try {
      router.push(await openDirectChat(me, { id: r.person.id, username: r.person.username }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const back = `/project/${encodeURIComponent(name)}`;

  return (
    <div className="mx-auto w-full max-w-[880px] px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
      <Link href={back} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-white/60 transition-colors hover:text-white">
        <ArrowLeft size={16} /> {name}
      </Link>
      <h1 className="ds-h1 text-2xl sm:text-[28px]">Requests to join</h1>
      <p className="mt-1 text-sm text-white/60">People who want to work on {name}. Read their answers, look at their profile, then accept or decline.</p>

      {allowed === false ? (
        <div className="ds-card mt-6 flex flex-col items-center px-6 py-14 text-center">
          <Lock size={32} className="mb-3 text-white/30" />
          <p className="ds-h3">Only the owner and admins can see requests</p>
          <Link href={back} className="ds-btn ds-btn-secondary mt-5">
            Back to {name}
          </Link>
        </div>
      ) : (
        <>
          <div className="ds-utabs mt-6" role="tablist">
            {TABS.map(([t, label]) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={twMerge("ds-utab", tab === t && "ds-utab-active")}>
                {label}
                {list && <span className="ml-1.5 text-white/40">{counts[t]}</span>}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {list === null ? (
              [0, 1].map((i) => <div key={i} className="ds-card h-56 animate-pulse" />)
            ) : shown.length ? (
              shown.map((r) => (
                <RequestCard key={r.id} r={r} questions={questions} busy={busy === r.id} onAccept={() => accept(r)} onDecline={() => decline(r)} onMessage={() => message(r)} onUndo={() => setStatus(r, "pending")} />
              ))
            ) : (
              <div className="ds-card flex flex-col items-center px-6 py-14 text-center">
                <Inbox size={32} className="mb-3 text-white/30" />
                <p className="ds-h3">{tab === "pending" ? "No one is waiting" : tab === "accepted" ? "No one accepted yet" : "No declined requests"}</p>
                {tab === "pending" && <p className="mt-1 max-w-sm text-sm text-white/50">When someone asks to join, they show up here and you get a notification.</p>}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function RequestCard({ r, questions, busy, onAccept, onDecline, onMessage, onUndo }: { r: Req; questions: string[]; busy: boolean; onAccept: () => void; onDecline: () => void; onMessage: () => void; onUndo: () => void }) {
  const p = r.person;
  const role = roleOf(r);
  const title = p?.aboutme && typeof p.aboutme === "object" ? p.aboutme.title : "";
  const said = replies(r);
  return (
    <article className="ds-card p-4 md:p-5">
      <header className="flex items-start gap-3">
        {p ? (
          <UserHoverCard username={p.username}>
            <Link href={`/profile/${p.username}`} className="shrink-0">
              <Avatar src={avatarUrl(p.avatar_url)} alt="" size="lg" />
            </Link>
          </UserHoverCard>
        ) : (
          <Avatar src={avatarUrl(null)} alt="" size="lg" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {p ? (
              <UserHoverCard username={p.username}>
                <Link href={`/profile/${p.username}`} className="font-semibold text-white hover:underline">
                  {p.full_name || p.username}
                </Link>
              </UserHoverCard>
            ) : (
              <span className="font-semibold text-white">Someone</span>
            )}
            {role && <span className="ds-tag hover:bg-primary/15">{role}</span>}
            {viaInvite(r) && <span className="ds-meta">via invite link</span>}
          </div>
          <p className="truncate text-sm text-white/50">
            {title ? `${title} · ` : ""}@{p?.username} · {ago(r.created_at)}
          </p>
          {!!p?.skills?.length && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {p.skills.slice(0, 5).map((s) => (
                <span key={s} className="ds-chip">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {!!said.length && (
        <dl className="mt-4 flex flex-col gap-3 rounded-2xl bg-blackLight p-4">
          {said.map((raw, i) => {
            const { q, a } = qa(raw, i, questions);
            return (
              <div key={i}>
                {q && <dt className="text-xs font-semibold text-white/50">{q}</dt>}
                <dd className="mt-0.5 whitespace-pre-line text-sm leading-6 text-white/90">{a}</dd>
              </div>
            );
          })}
        </dl>
      )}

      <footer className="mt-4 flex items-center gap-2">
        {r.status === "pending" ? (
          <>
            <button type="button" onClick={onAccept} disabled={busy} className="ds-btn ds-btn-primary ds-btn-sm">
              <Check size={16} /> Accept
            </button>
            <button type="button" onClick={onDecline} disabled={busy} className="ds-btn ds-btn-tertiary ds-btn-sm">
              Decline
            </button>
          </>
        ) : r.status === "accepted" ? (
          <span className="text-sm text-white/50">Joined {ago(r.updatedAt || r.created_at)}</span>
        ) : (
          <>
            <span className="text-sm text-white/50">Declined {ago(r.updatedAt || r.created_at)}</span>
            <button type="button" onClick={onUndo} className="ds-btn ds-btn-ghost ds-btn-sm">
              Move back to waiting
            </button>
          </>
        )}
        <button type="button" onClick={onMessage} className="ds-icon-btn ds-icon-btn-sm ml-auto" aria-label={`Message ${p?.username}`} title={`Message ${p?.username}`}>
          <MessageCircle size={18} />
        </button>
      </footer>
    </article>
  );
}

function ago(d: string) {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  const m = s / 60, h = m / 60, days = h / 24;
  if (m < 60) return `${Math.round(m)} min ago`;
  if (h < 24) return `${Math.round(h)} h ago`;
  if (days < 2) return "yesterday";
  return `${Math.round(days)} days ago`;
}
