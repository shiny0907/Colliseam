"use client";
// Explore > People. Find designers and developers to build with: search, filter by role and skill,
// and see who fits a role your projects are looking for. Follow, message or invite them from the card.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Briefcase, MessageCircle, Search, Sparkles, UserPlus, UsersRound, X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { aboutOf, fits } from "@/lib/fits";
import { openDirectChat } from "@/lib/openChat";
import { avatarUrl } from "@/ui/ds";
import Menu from "@/ui/ds/Menu";
import UserHoverCard from "@/ui/ds/UserHoverCard";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import ChipRow, { countValues } from "@/app/(main)/projects/discover/components/ChipRow";
import { hoursRank } from "@/lib/hours";
import { useBlocked } from "@/lib/useBlocked";
import { allowed, readPrefs } from "@/lib/prefs";

type Person = {
  id: string;
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  aboutme?: { title?: string; subtitle?: string; bio?: string } | null;
  skills?: string[] | null;
  availability?: { status?: string; hours?: string } | null;
  settings?: unknown;
};
type Opening = { project: string; role: string }; // an open role in one of your projects
type Fit = Opening;

const open = (p: Person) => p.availability?.status === "available";
// time filter: chip label -> lowest hours band that counts (see lib/hours)
const TIME: Record<string, number> = { "5+ hrs a week": 1, "10+ hrs a week": 2, "20+ hrs a week": 3, "30+ hrs a week": 4 };

export default function People() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useUser();
  const me = user?.id;
  const [people, setPeople] = useState<Person[] | null>(null);
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [followers, setFollowers] = useState<Set<string>>(new Set());
  const [openings, setOpenings] = useState<Opening[]>([]);
  const [teams, setTeams] = useState<Map<string, Set<string>>>(new Map()); // project name -> member ids
  const [query, setQuery] = useState(params?.get("q") || "");
  const [role, setRole] = useState<string | null>(null);
  const [skill, setSkill] = useState<string | null>(null);
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [time, setTime] = useState<string | null>(null);
  const [invited, setInvited] = useState<Set<string>>(new Set()); // `${userId}:${project}`

  useEffect(() => {
    const supabase = createClient();
    (async () => {
      const { data } = await supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, skills, availability, settings").limit(500);
      // people who turned off "Show me in Explore > People" stay out
      setPeople(((data as Person[]) || []).filter((p) => p.username && readPrefs(p.settings).discoverable));
      if (!me) return;
      const [{ data: fo }, { data: fe }, { data: mine }] = await Promise.all([
        supabase.from("user_follows").select("followed_id").eq("follower_id", me),
        supabase.from("user_follows").select("follower_id").eq("followed_id", me),
        supabase.from("project_members").select("project_id, role").eq("user_id", me),
      ]);
      setFollowing(new Set(((fo as any[]) || []).map((f) => f.followed_id)));
      setFollowers(new Set(((fe as any[]) || []).map((f) => f.follower_id)));
      // projects you can invite to: the ones you own or run
      const ids = ((mine as any[]) || []).filter((m) => ["owner", "admin"].includes(m.role)).map((m) => m.project_id);
      if (!ids.length) return;
      const [{ data: ps }, { data: pm }] = await Promise.all([
        supabase.from("projects").select("id, name, looking_for").in("id", ids),
        supabase.from("project_members").select("project_id, user_id").in("project_id", ids),
      ]);
      const list = (ps as any[]) || [];
      setOpenings(list.flatMap((p) => ((p.looking_for || []) as { role: string }[]).filter((r) => r?.role).map((r) => ({ project: p.name as string, role: r.role }))).concat(list.filter((p) => !(p.looking_for || []).length).map((p) => ({ project: p.name, role: "" }))));
      setTeams(new Map(list.map((p) => [p.name as string, new Set(((pm as any[]) || []).filter((m) => m.project_id === p.id).map((m) => m.user_id as string))])));
    })();
  }, [me]);

  const blocked = useBlocked();
  const others = useMemo(() => (people || []).filter((p) => p.id !== me && !blocked.has(p.id)), [people, me, blocked]);
  const roles = useMemo(() => countValues(others.map((p) => p.aboutme?.title || "").filter(Boolean)), [others]);
  const skills = useMemo(() => countValues(others.flatMap((p) => p.skills || [])), [others]);

  // which of your open roles each person fits (not counting projects they're already on)
  const fitsOf = (p: Person): Fit[] => {
    const about = aboutOf(p);
    return openings.filter((o) => o.role && !teams.get(o.project)?.has(p.id) && fits(o.role, about));
  };

  const shown = useMemo(() => {
    const ws = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return others
      .filter((p) => {
        if (onlyOpen && !open(p)) return false;
        if (role && p.aboutme?.title !== role) return false;
        if (skill && !(p.skills || []).includes(skill)) return false;
        if (time && !(open(p) && hoursRank(p.availability?.hours) >= TIME[time])) return false;
        if (!ws.length) return true;
        const hay = [p.full_name, p.username, p.aboutme?.title, p.aboutme?.subtitle, p.aboutme?.bio, ...(p.skills || [])].filter(Boolean).join(" ").toLowerCase();
        return ws.every((w) => hay.includes(w));
      })
      .map((p) => ({ p, fit: fitsOf(p) }))
      .sort((a, b) => Number(!!b.fit.length) - Number(!!a.fit.length) || Number(open(b.p)) - Number(open(a.p)) || (a.p.full_name || a.p.username).localeCompare(b.p.full_name || b.p.username));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [others, query, role, skill, time, onlyOpen, openings, teams]);

  // only offer time bands someone actually fills
  const times = useMemo(() => Object.keys(TIME).filter((t) => others.some((p) => open(p) && hoursRank(p.availability?.hours) >= TIME[t])), [others]);
  const filtering = !!(query || role || skill || time || onlyOpen);
  const clear = () => {
    setQuery("");
    setRole(null);
    setSkill(null);
    setTime(null);
    setOnlyOpen(false);
  };

  const invite = async (p: Person, o: Opening) => {
    if (!me) return;
    const key = `${p.id}:${o.project}`;
    const now = new Date().toISOString();
    const { error } = await createClient()
      .from("notifications")
      .insert({
        type: "project_invite",
        receiver_id: p.id,
        creator_id: me,
        title: "Project invite",
        content: `You're invited to join ${o.project}${o.role ? ` as ${o.role}` : ""}`,
        entity_type: "project",
        action_url: `/project/${encodeURIComponent(o.project)}`,
        is_read: false,
        is_archived: false,
        priority: "medium",
        created_at: now,
        updated_at: now,
      } as any);
    if (error) return toast.error("Couldn't send the invite");
    setInvited((s) => new Set(s).add(key));
    toast.success(`Invited ${p.full_name || p.username} to ${o.project}`);
  };

  const message = async (p: Person) => {
    if (!me) return router.push("/login");
    try {
      router.push(await openDirectChat(me, { id: p.id, username: p.username }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-5 px-4 pb-16 pt-6 md:px-8">
      <label className="ds-search">
        <Search size={18} strokeWidth={1.75} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search people by name, role or skill" aria-label="Search people" />
        {query && (
          <button onClick={() => setQuery("")} className="text-white/50 hover:text-white" aria-label="Clear search">
            <X size={16} />
          </button>
        )}
      </label>

      <div className="flex flex-col gap-2">
        <ChipRow label="Role" values={roles} value={role} onChange={setRole} />
        <ChipRow label="Skill" values={skills} value={skill} onChange={setSkill} />
        <ChipRow label="Time" values={times} value={time} onChange={setTime} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/60">
          <span className="font-semibold text-white">{shown.length}</span> {shown.length === 1 ? "person" : "people"}
          {filtering && (
            <button onClick={clear} className="ds-link ml-3">
              Clear filters
            </button>
          )}
        </p>
        <button type="button" onClick={() => setOnlyOpen((o) => !o)} aria-pressed={onlyOpen} className={twMerge("ds-chip h-8 px-3 text-sm", onlyOpen && "ds-chip-active")}>
          <span className={twMerge("size-2 rounded-full", onlyOpen ? "bg-white" : "bg-[#22C55E]")} /> Open to projects
        </button>
      </div>

      {people === null ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="ds-card h-[232px] animate-pulse" />
          ))}
        </div>
      ) : shown.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map(({ p, fit }) => (
            <PersonCard
              key={p.id}
              p={p}
              fit={fit}
              skill={skill}
              query={query}
              isFollowing={following.has(p.id)}
              followsYou={followers.has(p.id)}
              openings={openings.filter((o) => !teams.get(o.project)?.has(p.id))}
              invited={invited}
              takesInvites={allowed(readPrefs(p.settings).invites, followers.has(p.id))}
              onInvite={(o) => invite(p, o)}
              onMessage={() => message(p)}
              signedIn={!!me}
            />
          ))}
        </div>
      ) : (
        <div className="ds-empty">
          <UsersRound size={28} strokeWidth={1.5} className="text-white/40" />
          <p className="text-sm font-semibold text-white">No one matches</p>
          <p className="text-sm text-white/60">Try another role, skill or time, or clear the filters.</p>
          <button onClick={clear} className="ds-btn ds-btn-tertiary ds-btn-sm mt-2">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

function PersonCard({
  p,
  fit,
  skill,
  query,
  isFollowing,
  followsYou,
  openings,
  invited,
  takesInvites,
  onInvite,
  onMessage,
  signedIn,
}: {
  p: Person;
  fit: Fit[];
  skill: string | null;
  query: string;
  isFollowing: boolean;
  followsYou: boolean;
  openings: Opening[];
  invited: Set<string>;
  takesInvites: boolean;
  onInvite: (o: Opening) => void;
  onMessage: () => void;
  signedIn: boolean;
}) {
  const name = p.full_name || p.username;
  const ws = query.toLowerCase().split(/\s+/).filter(Boolean);
  const lit = (s: string) => s === skill || ws.some((w) => s.toLowerCase().includes(w));
  // matched skills first
  const skills = [...(p.skills || [])].sort((a, b) => Number(lit(b)) - Number(lit(a)));
  const fitFirst = (o: Opening) => Number(!fit.some((f) => f.project === o.project && f.role === o.role));
  const inviteItems = [...openings]
    .sort((a, b) => fitFirst(a) - fitFirst(b))
    .slice(0, 8)
    .map((o) => {
      const done = invited.has(`${p.id}:${o.project}`);
      return {
        label: o.role ? `${o.project} · ${o.role}` : o.project,
        hint: !takesInvites ? "Not taking invites" : done ? "Invited" : fit.some((f) => f.project === o.project && f.role === o.role) ? "Fits their profile" : undefined,
        icon: fit.some((f) => f.project === o.project && f.role === o.role) ? Sparkles : Briefcase,
        disabled: done || !takesInvites,
        onSelect: () => onInvite(o),
      };
    });

  return (
    <article className="ds-card flex flex-col gap-3 p-4">
      <header className="flex items-start gap-3">
        <UserHoverCard username={p.username}>
          <Link href={`/profile/${p.username}`} className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatarUrl(p.avatar_url)} alt="" className="size-12 rounded-full bg-blackLight object-cover" />
          </Link>
        </UserHoverCard>
        <div className="min-w-0 flex-1">
          <UserHoverCard username={p.username}>
            <Link href={`/profile/${p.username}`} className="block truncate font-semibold text-white hover:underline">
              {name}
            </Link>
          </UserHoverCard>
          <p className="truncate text-sm text-white/50">{[p.aboutme?.title, `@${p.username}`].filter(Boolean).join(" · ")}</p>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-white/50">
            <span className={twMerge("size-2 shrink-0 rounded-full", open(p) ? "bg-[#22C55E]" : "bg-white/25")} />
            <span className="truncate">{open(p) ? `Open to projects${p.availability?.hours ? ` · ${p.availability.hours}` : ""}` : "Busy for now"}</span>
          </p>
        </div>
      </header>

      {fit.length > 0 && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-[#8FB4FF]">
          <Sparkles size={13} className="shrink-0" />
          <span className="truncate">
            Fits {fit[0].project} · {fit[0].role}
            {fit.length > 1 && <span className="text-white/40"> +{fit.length - 1}</span>}
          </span>
        </p>
      )}

      {p.aboutme?.bio && <p className="line-clamp-2 text-sm leading-5 text-white/70">{p.aboutme.bio}</p>}

      {!!skills.length && (
        <div className="flex flex-wrap gap-1.5">
          {skills.slice(0, 4).map((s) => (
            <span key={s} className={lit(s) ? "ds-tag hover:bg-primary/15" : "ds-chip"}>
              {s}
            </span>
          ))}
          {skills.length > 4 && <span className="ds-chip text-white/50">+{skills.length - 4}</span>}
        </div>
      )}

      <footer className="mt-auto flex items-center justify-end gap-2 pt-1">
        {signedIn && (
          <>
            <button type="button" onClick={onMessage} className="ds-icon-btn ds-icon-btn-md" aria-label={`Message ${name}`} title={`Message ${name}`}>
              <MessageCircle size={18} />
            </button>
            {inviteItems.length > 0 && (
              <Menu label={`Invite ${name} to a project`} items={[...inviteItems]} width={300} trigger={<UserPlus size={18} />} triggerClassName="ds-icon-btn-md" />
            )}
          </>
        )}
        <UserFollowButton targetUsername={p.username} initialIsFollowing={isFollowing} initialIsFollowed={followsYou} classNames={{ base: "shrink-0 min-w-[96px]" }} />
      </footer>
    </article>
  );
}
