"use client";
// A project's public page: what you see before you join. It says what the project is, who is on it and
// which roles are open, and lets you ask to join (pick a role, answer the owner's questions).
// Members and the owner see the same page with a way into the workspace instead.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, CalendarDays, Check, Clock, Flag, Inbox, Link2, LogOut, MessageCircle, Pencil, Settings, Sparkles, UsersRound, X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { searchHref, searchPosts } from "@/lib/search";
import { openDirectChat } from "@/lib/openChat";
import { Avatar, avatarUrl, storageUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import Menu from "@/ui/ds/Menu";
import PostCard, { type PostCardData } from "@/ui/ds/PostCard";
import { ProjectIcon } from "@/ui/ds/SearchBox";
import UserHoverCard from "@/ui/ds/UserHoverCard";
import { aboutOf, fits } from "@/lib/fits";
import { fitsTime, hoursRank } from "@/lib/hours";
import { useBlocked } from "@/lib/useBlocked";
import { VouchDialog, VOUCHES_EVENT } from "@/ui/ds/Vouch";
import { can, canOpenSettings, roleOf, type RoleInfo } from "@/lib/projectRoles";

type Person = { id: string; username: string; full_name?: string | null; avatar_url?: string | null; aboutme?: any; skills?: string[] | null };
type Member = Person & { role: string; info: RoleInfo; joined: string };
type Role = { role: string; count?: number };
type Project = {
  id: number;
  name: string;
  description?: string | null;
  owner: string;
  tags?: string[] | null;
  looking_for?: Role[] | null;
  avatar_url?: string | null;
  thumbnail_url?: string | null;
  created_at: string;
  repo_name?: string | null;
  status?: "recruiting" | "full" | "finished" | null;
  hours_needed?: string | null;
  invite_code?: string | null;
};
type Questionnaire = { id: number; msg_from_owner?: string | null; questions?: string[] | null };
type Request = { id: number; user_id: string; status: string; created_at: string; answers?: string[] };

const REPORT_REASONS = ["Spam or a scam", "Not a real project", "Hateful or harassing", "Something else"];


const roleLabel = (m: Member) => (m.info.id === "member" ? "" : m.info.name);
const titleOf = (p?: Person | null) => (p?.aboutme && typeof p.aboutme === "object" ? (p.aboutme.title as string) || "" : "");
const since = (d: string) => new Date(d).toLocaleDateString(undefined, { month: "long", year: "numeric" });

export default function ProjectPublic({ name }: { name: string }) {
  const router = useRouter();
  const { user } = useUser();
  const me = user?.id;
  const inviteCode = useSearchParams()?.get("invite") || "";
  const blocked = useBlocked();
  const [vouchFor, setVouchFor] = useState<Person | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  // who you have already vouched for on this project (the finished card shows it like Following)
  const [vouched, setVouched] = useState<Set<string>>(new Set());
  useEffect(() => {
    const pid = project?.id;
    if (!me || !pid || project?.status !== "finished") return;
    const load = () =>
      createClient()
        .from("endorsements")
        .select("to_id")
        .eq("from_id", me)
        .eq("project_id", pid)
        .then(({ data }) => setVouched(new Set(((data as any[]) || []).map((v) => v.to_id))));
    load();
    window.addEventListener(VOUCHES_EVENT, load);
    return () => window.removeEventListener(VOUCHES_EVENT, load);
  }, [me, project?.id, project?.status]);
  const [members, setMembers] = useState<Member[]>([]);
  const [form, setForm] = useState<Questionnaire | null>(null);
  const [mine, setMine] = useState<Request | null>(null);
  const [requests, setRequests] = useState<(Request & { person?: Person })[]>([]);
  const [myProfile, setMyProfile] = useState<Person | null>(null);
  const [posts, setPosts] = useState<PostCardData[] | null>(null);
  const [missing, setMissing] = useState(false);

  const [joining, setJoining] = useState(false);
  const [role, setRole] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0]);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: p } = await supabase.from("projects").select("*").eq("name", name).maybeSingle();
    if (!p) return setMissing(true);
    const proj = p as unknown as Project;
    setProject(proj);
    const [{ data: pm }, { data: q }] = await Promise.all([
      supabase.from("project_members").select("user_id, role, custom_role, created_at").eq("project_id", proj.id),
      supabase.from("project_questionaire").select("id, msg_from_owner, questions").eq("project_id", proj.id).maybeSingle(),
    ]);
    const rows = (pm as any[]) || [];
    const ids = rows.map((r) => r.user_id).concat(me ? [me] : []);
    const { data: people } = await supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, skills, availability").in("id", ids);
    const byId = new Map(((people as any[]) || []).map((x) => [x.id, x as Person]));
    setMembers(
      rows
        .filter((r) => byId.has(r.user_id))
        .map((r) => ({ ...(byId.get(r.user_id) as Person), role: r.role, info: roleOf(proj, proj.owner === r.user_id ? { role: "owner" } : r)!, joined: r.created_at }))
        .sort((a, b) => a.info.rank - b.info.rank || a.joined.localeCompare(b.joined)),
    );
    if (me) setMyProfile(byId.get(me) || null);
    setForm((q as Questionnaire) || null);

    if (me) {
      const mineRow = rows.find((r) => r.user_id === me);
      const isOwner = can(roleOf(proj, proj.owner === me ? { role: "owner" } : mineRow), "requests"); // can review requests
      const { data: reqs } = isOwner
        ? await supabase.from("project_questionaire_responses").select("id, user_id, status, created_at").eq("project_id", proj.id).eq("status", "pending")
        : await supabase.from("project_questionaire_responses").select("id, user_id, status, created_at, answers").eq("project_id", proj.id).eq("user_id", me).eq("status", "pending");
      const list = ((reqs as any[]) || []) as Request[];
      if (isOwner) {
        const { data: who } = list.length ? await supabase.from("profiles").select("id, username, full_name, avatar_url").in("id", list.map((r) => r.user_id)) : { data: [] };
        const w = new Map(((who as any[]) || []).map((x) => [x.id, x]));
        setRequests(list.map((r) => ({ ...r, person: w.get(r.user_id) })));
      } else setMine(list[0] || null);
    }

    // posts by the team, newest first; ones that name the project come first
    const team = rows.map((r) => r.user_id);
    const found = await searchPosts("", [], me, team);
    const named = (x: PostCardData) => Number(JSON.stringify([x.title, x.blocks]).toLowerCase().includes(proj.name.toLowerCase()));
    setPosts(found.sort((a, b) => named(b) - named(a)).slice(0, 3));
  }, [name, me]);

  useEffect(() => {
    load();
  }, [load]);

  const owner = members.find((m) => m.role === "owner");
  const isMember = !!me && members.some((m) => m.id === me);
  const isOwner = !!me && project?.owner === me;
  // an invite link from the team works even when the project isn't recruiting
  const invited = !!inviteCode && !!project?.invite_code && project.invite_code === inviteCode && !isMember;
  const open = (project?.status || "recruiting") === "recruiting" || invited;
  // whether the project's time ask fits the hours on your profile (null when either side doesn't say)
  const myHours = (myProfile as any)?.availability?.status === "available" ? (myProfile as any)?.availability?.hours : null;
  const timeFit = !isMember && myHours && project?.hours_needed && hoursRank(project.hours_needed) >= 0 ? fitsTime(myHours, project.hours_needed) : null;
  const myInfo = members.find((m) => m.id === me)?.info;
  const canManage = can(myInfo, "settings"); // edit the project's details, roles and join questions
  const canReview = can(myInfo, "requests");
  const roles = useMemo(() => (project?.looking_for || []).filter((r) => r?.role), [project]);
  const about = useMemo(() => aboutOf(myProfile), [myProfile]);
  const questions = form?.questions || [];
  const ready = (!roles.length || !!role) && questions.every((_, i) => (answers[i] || "").trim());

  const copyLink = () => {
    navigator.clipboard?.writeText(`${location.origin}/project/${encodeURIComponent(name)}`);
    toast.success("Link copied");
  };

  const startJoin = (pick?: string) => {
    if (!me) return router.push(`/login?next=${encodeURIComponent(`/project/${name}${inviteCode ? `?invite=${inviteCode}` : ""}`)}`);
    if (!open) return toast.error(`${name} isn't taking new people right now`);
    if (((project as any)?.bannedUsers || []).includes(me) || (project && blocked.has(project.owner))) return toast.error(`You can't ask to join ${name}`);
    if (pick) setRole(pick);
    else if (!role && roles.length === 1) setRole(roles[0].role);
    setJoining(true);
  };

  // an invite link opens the join form once everything has loaded (posts load last)
  const autoOpened = useRef(false);
  useEffect(() => {
    if (!invited || !me || mine || posts === null || autoOpened.current) return;
    autoOpened.current = true;
    startJoin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invited, me, mine, posts]);

  const send = async () => {
    if (!project || !me || !ready) return;
    setSending(true);
    const supabase = createClient();
    const now = new Date().toISOString();
    // each answer carries its question, so it still reads right if the owner changes the questions later
    const body = [...questions.map((q, i) => `Q: ${q}\nA: ${answers[i].trim()}`), ...(role ? [`Role: ${role}`] : []), ...(invited ? ["Via: invite link"] : [])];
    const { data, error } = await supabase
      .from("project_questionaire_responses")
      .insert({ questionaire_id: form?.id ?? null, project_id: project.id, project_name: project.name, user_id: me, answers: body, status: "pending", created_at: now, updatedAt: now } as any)
      .select("id, user_id, status, created_at, answers")
      .single();
    if (error || !data) {
      setSending(false);
      return toast.error("Couldn't send your request. Try again.");
    }
    const who = myProfile?.username || "Someone";
    await supabase
      .from("notifications")
      .insert({
        type: "project_request",
        receiver_id: project.owner,
        creator_id: me,
        title: "Project request",
        content: `${who} asked to join ${project.name}${role ? ` as ${role}` : ""}`,
        entity_id: String(project.id),
        entity_type: "project",
        action_url: `/project/${project.name}/requests`,
        image_url: avatarUrl(myProfile?.avatar_url),
        metadata: { username: who, avatar_url: myProfile?.avatar_url },
        is_read: false,
        is_archived: false,
        priority: "medium",
        created_at: now,
        updated_at: now,
      } as any);
    setSending(false);
    setJoining(false);
    setMine(data as Request);
    toast.success(`Request sent. ${owner?.username || "The owner"} will get back to you.`);
  };

  const withdraw = async () => {
    if (!mine) return;
    await createClient().from("project_questionaire_responses").delete().eq("id", mine.id);
    setMine(null);
    toast("Request withdrawn");
  };

  const leave = async () => {
    if (!project || !me) return;
    await createClient().from("project_members").delete().eq("project_id", project.id).eq("user_id", me);
    setLeaving(false);
    setMembers((ms) => ms.filter((m) => m.id !== me));
    toast(`You left ${project.name}`);
    router.refresh();
  };

  const message = async () => {
    if (!me) return router.push("/login");
    if (!owner) return;
    try {
      router.push(await openDirectChat(me, { id: owner.id, username: owner.username }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  if (missing)
    return (
      <div className="flex w-full flex-col items-center justify-center px-6 py-24 text-center">
        <UsersRound size={40} className="mb-4 text-white/30" />
        <h1 className="ds-h2">There&apos;s no project called &ldquo;{name}&rdquo;</h1>
        <p className="mt-2 max-w-md text-sm text-white/60">It may have been renamed or deleted. Look for projects to join, or start your own.</p>
        <div className="mt-6 flex gap-2">
          <Link href="/projects/discover" className="ds-btn ds-btn-secondary">
            Find projects
          </Link>
          <Link href="/projects/create" className="ds-btn ds-btn-primary">
            Start a project
          </Link>
        </div>
      </div>
    );

  if (!project) return <Skeleton />;

  const workspace = `/project/${encodeURIComponent(project.name)}/dashboard`;
  const requestsHref = `/project/${encodeURIComponent(project.name)}/requests`;
  const settingsHref = `/project/${encodeURIComponent(project.name)}/settings`;
  const menu = [
    { label: "Copy link", icon: Link2, onSelect: copyLink },
    canOpenSettings(myInfo) && { label: "Project settings", icon: Settings, href: settingsHref },
    canManage && { label: "Edit join questions", icon: Pencil, href: `${settingsHref}/joining` },
    canReview && requests.length > 0 && { label: "Review requests", icon: Inbox, href: requestsHref },
    mine && "separator",
    mine && { label: "Withdraw request", icon: X, onSelect: withdraw, danger: true },
    isMember && !isOwner && "separator",
    isMember && !isOwner && { label: "Leave project", icon: LogOut, onSelect: () => setLeaving(true), danger: true },
    !isMember && !mine && me && "separator",
    !isMember && me && { label: "Report project", icon: Flag, onSelect: () => setReporting(true), danger: true },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <main className="flex min-w-0 flex-col gap-6">
          {invited && (
            <div className="ds-card flex items-center gap-3 border-primary/40 bg-primary/10 px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/20 text-[#8FB4FF]">
                <Link2 size={17} />
              </span>
              <p className="min-w-0 flex-1 text-sm text-white/80">
                <span className="font-semibold text-white">You&apos;re invited to join {project.name}.</span>{" "}
                {mine ? "Your request is with the team." : "Ask to join below and answer a few questions. The team adds you from there."}
              </p>
            </div>
          )}
          {!!inviteCode && !invited && !isMember && project.invite_code !== inviteCode && (
            <p className="ds-card px-4 py-3 text-sm text-white/60">This invite link is out of date. Ask the team for a new one{open ? ", or ask to join below" : ""}.</p>
          )}
          {/* header */}
          <section className="ds-card overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={storageUrl("projects", `${project.name}/${project.thumbnail_url}`)} alt="" className="h-32 w-full bg-blackLight object-cover sm:h-44" />
            <div className="px-4 pb-5 md:px-6 md:pb-6">
              <div className="-mt-8 mb-3 flex items-end justify-between gap-3 sm:-mt-10">
                <span className="rounded-[14px] bg-[#151515] p-1">
                  <ProjectIcon project={project} size="size-16 sm:size-[72px] rounded-[11px]" />
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h1 className="text-2xl font-bold leading-8 text-white sm:text-[28px] sm:leading-9">{project.name}</h1>
                {project.status === "full" && <span className="ds-tag">Team is full</span>}
                {project.status === "finished" && <span className="ds-tag">Finished</span>}
              </div>
              {owner && (
                <p className="mt-1 text-sm text-white/60">
                  by{" "}
                  <UserHoverCard username={owner.username}>
                    <Link href={`/profile/${owner.username}`} className="font-medium text-white/80 hover:text-white hover:underline">
                      {owner.full_name || owner.username}
                    </Link>
                  </UserHoverCard>
                  <span className="mx-1.5 text-white/30">·</span>
                  {members.length} {members.length === 1 ? "member" : "members"}
                </p>
              )}
              {project.description && <p className="mt-3 max-w-[62ch] text-[15px] leading-6 text-white/80">{project.description}</p>}
              {!!project.tags?.length && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.tags.map((t) => (
                    <Link key={t} href={`${searchHref("", [t])}&tab=projects`} className="ds-tag">
                      {t}
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-5 flex items-center gap-2">
                {isMember ? (
                  <Link href={workspace} className="ds-btn ds-btn-primary">
                    Open workspace <ArrowRight size={16} />
                  </Link>
                ) : mine ? (
                  <span className="ds-btn ds-btn-tertiary pointer-events-none">
                    <Clock size={16} /> Request sent
                  </span>
                ) : !open ? (
                  <span className="ds-btn ds-btn-tertiary pointer-events-none opacity-70">{project.status === "finished" ? "This project is finished" : "Not taking new people"}</span>
                ) : (
                  <button type="button" onClick={() => startJoin()} className="ds-btn ds-btn-primary">
                    {me ? "Ask to join" : "Log in to join"}
                  </button>
                )}
                {!isOwner && owner && (
                  <button type="button" onClick={message} className="ds-icon-btn ds-icon-btn-md ds-icon-btn-filled" aria-label={`Message ${owner.username}`} title={`Message ${owner.username}`}>
                    <MessageCircle size={18} />
                  </button>
                )}
                <Menu label="Project options" items={menu as any} triggerClassName="ds-icon-btn-md ds-icon-btn-filled" />
              </div>
              {mine && (
                <p className="mt-3 text-sm text-white/50">
                  You asked to join{appliedAs(mine) ? ` as ${appliedAs(mine)}` : ""} {timeAgo(mine.created_at)}. {owner?.username || "The owner"} will see your answers and get back to you.
                </p>
              )}
            </div>
          </section>

          {/* the owner's view: people waiting */}
          {canReview && requests.length > 0 && (
            <Link href={requestsHref} className="ds-card ds-card-hover flex items-center gap-4 px-4 py-4 md:px-6">
              <span className="flex -space-x-2">
                {requests.slice(0, 3).map((r) => (
                  <Avatar key={r.id} src={avatarUrl(r.person?.avatar_url)} alt="" size="sm" className="ring-2 ring-[#151515]" />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-white">
                  {requests.length} {requests.length === 1 ? "person wants" : "people want"} to join
                </span>
                <span className="block truncate text-sm text-white/50">{requests.map((r) => r.person?.username).filter(Boolean).join(", ")}</span>
              </span>
              <span className="ds-btn ds-btn-secondary ds-btn-sm shrink-0">Review</span>
            </Link>
          )}

          {/* a finished project asks its team to vouch for each other */}
          {project.status === "finished" && isMember && members.length > 1 && (
            <section className="ds-card p-4 md:p-5">
              <h2 className="ds-h3">{project.name} is finished</h2>
              <p className="mt-1 text-sm text-white/60">Vouch for the people you built it with. It shows on their profile and helps them find their next team.</p>
              <div className="mt-4 flex flex-col gap-1">
                {members
                  .filter((m) => m.id !== me && !blocked.has(m.id))
                  .map((m) => (
                    <div key={m.id} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5">
                      <Avatar src={avatarUrl(m.avatar_url)} alt="" size="sm" />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">{m.full_name || m.username}</span>
                      <button type="button" onClick={() => setVouchFor(m)} className="ds-btn ds-btn-tertiary ds-btn-sm shrink-0" aria-label={vouched.has(m.id) ? `Edit your vouch for ${m.full_name || m.username}` : `Vouch for ${m.full_name || m.username}`}>
                        {vouched.has(m.id) ? (
                          <>
                            <Check size={14} strokeWidth={2.5} /> Vouched
                          </>
                        ) : (
                          "Vouch"
                        )}
                      </button>
                    </div>
                  ))}
              </div>
              {vouchFor && <VouchDialog person={vouchFor} open onClose={() => setVouchFor(null)} project={{ id: project.id, name: project.name }} />}
            </section>
          )}

          {/* open roles: hidden from visitors while the team isn't recruiting */}
          {(open || canManage) && (
          <section>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="ds-h2">Looking for</h2>
              <div className="flex items-center gap-3">
                {!!roles.length && <span className="text-sm text-white/50">{roles.length} open {roles.length === 1 ? "role" : "roles"}</span>}
                {canManage && (
                  <Link href={`${settingsHref}/roles`} className="ds-btn ds-btn-ghost ds-btn-sm">
                    <Pencil size={14} /> Edit
                  </Link>
                )}
              </div>
            </div>
            {!open && (
              <p className="mb-3 text-sm text-white/60">
                Visitors don&apos;t see these while {project.name} is {project.status === "finished" ? "finished" : "full"}.{" "}
                <Link href={settingsHref} className="font-medium text-[#8FB4FF] hover:underline">
                  Change the status
                </Link>
              </p>
            )}
            {roles.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {roles.map((r) => {
                  const fit = open && !isMember && fits(r.role, about);
                  return (
                    <div key={r.role} className="ds-card flex flex-col gap-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="ds-h3">{r.role}</h3>
                          <p className="text-sm text-white/50">{(r.count || 1) === 1 ? "1 spot" : `${r.count} spots`}</p>
                        </div>
                        {fit && (
                          <span className="ds-tag shrink-0 hover:bg-primary/15" title="Matches the skills on your profile">
                            <Sparkles size={12} /> Fits you
                          </span>
                        )}
                      </div>
                      {!isMember && !mine && open && (
                        <button type="button" onClick={() => startJoin(r.role)} className="ds-btn ds-btn-tertiary ds-btn-sm self-start">
                          Apply as {r.role}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="ds-card p-4 text-sm text-white/60">
                {canManage ? (
                  <>
                    You aren&apos;t looking for anyone right now.{" "}
                    <Link href={`${settingsHref}/roles`} className="font-medium text-[#8FB4FF] hover:underline">
                      Add open roles
                    </Link>{" "}
                    so the right people find {project.name}.
                  </>
                ) : (
                  "No open roles right now. You can still ask to join, or follow the team to see what they post."
                )}
              </p>
            )}
          </section>
          )}

          {/* posts */}
          <section>
            <h2 className="ds-h2 mb-3">From the team</h2>
            {posts === null ? (
              <div className="ds-card h-40 animate-pulse" />
            ) : posts.length ? (
              <div className="flex flex-col gap-3">
                {posts.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            ) : (
              <p className="ds-card p-4 text-sm text-white/60">The team hasn&apos;t posted yet.</p>
            )}
          </section>
        </main>

        {/* side */}
        <aside className="flex flex-col gap-6 lg:sticky lg:top-6 lg:self-start">
          <section className="ds-card p-4">
            <h2 className="ds-h3 mb-3">
              Team <span className="font-normal text-white/40">{members.length}</span>
            </h2>
            <ul className="flex flex-col gap-1">
              {members.map((m) => (
                <li key={m.id}>
                  <UserHoverCard username={m.username} className="block">
                    <Link href={`/profile/${m.username}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-blackLight">
                      <Avatar src={avatarUrl(m.avatar_url)} alt="" size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white">
                          {m.full_name || m.username}
                          {m.id === me && <span className="font-normal text-white/40"> (you)</span>}
                        </span>
                        <span className="block truncate text-xs text-white/50">{titleOf(m) || `@${m.username}`}</span>
                      </span>
                      {roleLabel(m) && (
                        <span className="ds-chip shrink-0" style={m.info.builtIn ? undefined : { color: m.info.color, background: `${m.info.color}1f` }}>
                          {roleLabel(m)}
                        </span>
                      )}
                    </Link>
                  </UserHoverCard>
                </li>
              ))}
            </ul>
          </section>

          <section className="ds-card p-4">
            <h2 className="ds-h3 mb-3">Details</h2>
            <dl className="flex flex-col gap-2.5 text-sm">
              <Row icon={CalendarDays} label="Started" value={since(project.created_at)} />
              <Row icon={UsersRound} label="Members" value={String(members.length)} />
              <Row icon={Sparkles} label="Open roles" value={open ? (roles.length ? String(roles.length) : "None") : "Not recruiting"} />
              {project.hours_needed && (
                <Row
                  icon={Clock}
                  label="Time"
                  value={`${project.hours_needed.replace(" hrs/week", "h a week")}${timeFit === true ? " · fits you" : timeFit === false ? " · more than you have" : ""}`}
                />
              )}
              {project.repo_name && <Row icon={Link2} label="Code" value={project.repo_name} />}
            </dl>
          </section>
        </aside>
      </div>

      {/* ask to join */}
      <Dialog
        open={joining}
        onClose={() => setJoining(false)}
        title={`Ask to join ${project.name}`}
        width={520}
        footer={
          <>
            <button type="button" onClick={() => setJoining(false)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={send} disabled={!ready || sending} className="ds-btn ds-btn-primary disabled:opacity-40">
              {sending ? "Sending…" : "Send request"}
            </button>
          </>
        }
      >
        {form?.msg_from_owner && (
          <div className="mb-4 flex gap-3 rounded-2xl bg-blackLight p-3">
            {owner && <Avatar src={avatarUrl(owner.avatar_url)} alt="" size="sm" />}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white">{owner?.full_name || owner?.username}</p>
              <p className="text-sm leading-5 text-white/70">{form.msg_from_owner}</p>
            </div>
          </div>
        )}
        {!!roles.length && (
          <fieldset className="mb-4">
            <legend className="mb-2 text-sm font-semibold text-white">Which role?</legend>
            <div role="radiogroup" className="flex flex-col gap-1.5">
              {roles.map((r) => (
                <label
                  key={r.role}
                  className={twMerge(
                    "flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                    role === r.role ? "border-[#4178E6]/60 bg-[#4178E6]/10 text-white" : "border-blackLighter text-white/80 hover:border-white/20 hover:bg-blackLight",
                  )}
                >
                  <input type="radio" name="join-role" checked={role === r.role} onChange={() => setRole(r.role)} className="ds-radio" />
                  <span className="flex-1">{r.role}</span>
                  {fits(r.role, about) && (
                    <span className="flex items-center gap-1 text-xs text-[#8FB4FF]">
                      <Sparkles size={12} /> Fits you
                    </span>
                  )}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {questions.map((q, i) => (
          <label key={i} className="mb-4 block">
            <span className="mb-2 block text-sm font-semibold text-white">{q}</span>
            <textarea
              rows={3}
              value={answers[i] || ""}
              onChange={(e) => setAnswers((a) => Object.assign([...a], { [i]: e.target.value }))}
              className="ds-textarea"
              placeholder="Your answer"
              maxLength={600}
            />
          </label>
        ))}
        {!questions.length && (
          <label className="mb-4 block">
            <span className="mb-2 block text-sm font-semibold text-white">Anything you want {owner?.username || "the owner"} to know?</span>
            <textarea rows={3} value={answers[0] || ""} onChange={(e) => setAnswers([e.target.value])} className="ds-textarea" placeholder="Optional" maxLength={600} />
          </label>
        )}
        <p className="mb-1 flex items-center gap-1.5 text-xs text-white/40">
          <Check size={12} /> {owner?.username || "The owner"} sees your profile and these answers.
        </p>
      </Dialog>

      <Dialog
        open={leaving}
        onClose={() => setLeaving(false)}
        title={`Leave ${project.name}?`}
        footer={
          <>
            <button type="button" onClick={() => setLeaving(false)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={leave} className="ds-btn ds-btn-danger">
              Leave
            </button>
          </>
        }
      >
        You&apos;ll lose access to its channels, tasks and files. To come back, you&apos;ll need to ask again.
      </Dialog>

      <Dialog
        open={reporting}
        onClose={() => setReporting(false)}
        title="Report this project"
        footer={
          <>
            <button type="button" onClick={() => setReporting(false)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setReporting(false);
                toast.success("Thanks for reporting. We'll take a look.");
              }}
              className="ds-btn ds-btn-primary"
            >
              Report
            </button>
          </>
        }
      >
        <p className="mb-3">What&apos;s wrong with it? The team won&apos;t see who reported it.</p>
        <div role="radiogroup" aria-label="Reason" className="flex flex-col gap-1.5">
          {REPORT_REASONS.map((r) => (
            <label
              key={r}
              className={twMerge(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors",
                reason === r ? "border-[#4178E6]/60 bg-[#4178E6]/10 text-white" : "border-blackLighter text-white/80 hover:border-white/20 hover:bg-blackLight",
              )}
            >
              <input type="radio" name="project-report" checked={reason === r} onChange={() => setReason(r)} className="ds-radio" />
              {r}
            </label>
          ))}
        </div>
      </Dialog>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Icon size={16} className="shrink-0 text-white/40" />
      <dt className="text-white/50">{label}</dt>
      <dd className="ml-auto truncate font-medium text-white/90">{value}</dd>
    </div>
  );
}

const appliedAs = (r: Request) => (r.answers || []).map((a) => /^Role: (.+)$/.exec(a)?.[1]).find(Boolean) || "";

function timeAgo(d: string) {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 60) return "just now";
  const m = s / 60, h = m / 60, days = h / 24;
  if (m < 60) return `${Math.round(m)} min ago`;
  if (h < 24) return `${Math.round(h)} h ago`;
  if (days < 2) return "yesterday";
  return `${Math.round(days)} days ago`;
}

function Skeleton() {
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 pt-4 sm:px-6 sm:pt-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-6">
          <div className="ds-card h-[340px] animate-pulse" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="ds-card h-28 animate-pulse" />
            <div className="ds-card h-28 animate-pulse" />
          </div>
        </div>
        <div className="ds-card h-72 animate-pulse" />
      </div>
    </div>
  );
}
