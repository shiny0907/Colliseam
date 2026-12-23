"use client";
// Explore > Discover. Browse Colliseam projects (list on the left, the chosen one on the right)
// or search GitHub repositories. Filters are chips: by topic and by the role a team is looking for.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Github, Search, SlidersHorizontal, UsersRound, X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser, useProfile } from "@/lib/store/zustand/user";
import { fetchRecommendedRepositories } from "@/lib/algorithms/recommendations";
import { ProjectAvatar, RepositoryCard } from "@/ui/standards/Cards";
import { avatarUrl } from "@/ui/ds";
import SearchBox from "@/ui/ds/SearchBox";

export const dynamic = "force-dynamic";

type Source = "colliseam" | "github";
type Project = {
  id: number;
  name: string;
  description?: string;
  owner?: string;
  owner_username?: string;
  tags?: string[];
  looking_for?: { role: string; count?: number }[];
  on_github?: boolean;
  private?: boolean;
  is_private?: boolean;
  avatar_url?: string;
  created_at?: string;
};
type Member = { project_id: number; user_id: string; profiles?: { username: string; avatar_url?: string } | null };

export default function Discover() {
  const supabase = createClient();
  const params = useSearchParams();
  const { user } = useUser();
  const { profile } = useProfile();

  const [source, setSource] = useState<Source>("colliseam");
  const [query, setQuery] = useState(params?.get("q") || "");
  const [pickedTags, setPickedTags] = useState<string[]>([]);
  const [topic, setTopic] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // GitHub
  const [repos, setRepos] = useState<any[]>([]);
  const [repoLoading, setRepoLoading] = useState(false);
  const [showRepoFilters, setShowRepoFilters] = useState(false);
  const [language, setLanguage] = useState("");
  const [repoTags, setRepoTags] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [{ data: p }, { data: m }] = await Promise.all([
        supabase.from("projects").select("*"),
        supabase.from("project_members").select("project_id, user_id, profiles(username, avatar_url)"),
      ]);
      setProjects((p as unknown as Project[]) || []);
      setMembers((m as Member[]) || []);
      setLoading(false);
    })();
  }, []);

  const membersOf = (id: number) => members.filter((m) => m.project_id === id);

  const topics = useMemo(() => countValues(projects.flatMap((p) => p.tags || [])), [projects]);
  const roles = useMemo(() => countValues(projects.flatMap((p) => (p.looking_for || []).map((r) => r.role))), [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (topic && !(p.tags || []).includes(topic)) return false;
      if (role && !(p.looking_for || []).some((r) => r.role === role)) return false;
      if (!q) return true;
      return [p.name, p.description, p.owner_username, ...(p.tags || []), ...(p.looking_for || []).map((r) => r.role)]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [projects, query, topic, role]);

  const selected = filtered.find((p) => p.id === selectedId) || filtered[0];

  // ---------- GitHub ----------
  async function loadRecommendedRepos() {
    if (!user?.id) return;
    setRepoLoading(true);
    try {
      const { data } = await supabase.from("github_installations").select("installation_id").eq("user_id", user.id).single();
      if (data?.installation_id) {
        const list = await fetchRecommendedRepositories(user.id, data.installation_id, profile ? JSON.stringify(profile) : null);
        setRepos(list || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRepoLoading(false);
    }
  }

  async function searchRepos() {
    if (!user?.id) return toast.error("Log in to search GitHub");
    setRepoLoading(true);
    try {
      const { data } = await supabase.from("github_installations").select("installation_id").eq("user_id", user.id).single();
      const q = [query, repoTags && `tags:${repoTags}`, language && `language:${language}`].filter(Boolean).join(" ");
      const res = await fetch(`/api/github/search-repos?query=${encodeURIComponent(q)}&user_id=${user.id}&installation_id=${data?.installation_id}`);
      const json = await res.json();
      setRepos(Array.isArray(json) ? json : []);
    } catch (e) {
      console.error(e);
      toast.error("GitHub search did not work. Is the GitHub app connected?");
    } finally {
      setRepoLoading(false);
    }
  }

  useEffect(() => {
    if (source === "github" && repos.length === 0) loadRecommendedRepos();
  }, [source, user]);

  const shownRepos = repos.filter((r) => {
    const q = query.trim().toLowerCase();
    return !q || [r.name, r.description, r.owner?.login].filter(Boolean).some((v: string) => v.toLowerCase().includes(q));
  });

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-5 px-4 py-6 md:px-8">
      {/* Search and source */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* Colliseam: one search for everything (suggestions as you type; Enter opens all results).
            The project list below also narrows as you type. */}
        {source === "colliseam" ? (
          <SearchBox value={query} onValueChange={setQuery} tags={pickedTags} onTagsChange={setPickedTags} className="flex-1" placeholder="Search projects, people, skills and #tags" />
        ) : (
        <label className="ds-search flex-1">
          <Search size={18} strokeWidth={1.75} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && source === "github" && searchRepos()}
            placeholder={source === "github" ? "Search GitHub repositories" : "Search by name, skill, role or person"}
            aria-label="Search"
          />
          {query && (
            <button onClick={() => setQuery("")} className="text-white/50 hover:text-white" aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </label>
        )}
        <div className="ds-tabs shrink-0" role="tablist" aria-label="Where to search">
          {(["colliseam", "github"] as Source[]).map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={source === s}
              onClick={() => setSource(s)}
              className={twMerge("ds-tab", source === s && "ds-tab-active")}
            >
              {s === "github" && <Github size={15} strokeWidth={2} />}
              {s === "colliseam" ? "Colliseam" : "GitHub"}
            </button>
          ))}
        </div>
      </div>

      {source === "colliseam" ? (
        <>
          {/* Filter chips */}
          <div className="flex flex-col gap-2">
            <ChipRow label="Topic" values={topics} value={topic} onChange={setTopic} />
            <ChipRow label="Looking for" values={roles} value={role} onChange={setRole} />
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-white/60">
              <span className="font-semibold text-white">{filtered.length}</span> {filtered.length === 1 ? "project" : "projects"}
              {(topic || role || query) && (
                <button
                  onClick={() => {
                    setTopic(null);
                    setRole(null);
                    setQuery("");
                  }}
                  className="ds-link ml-3"
                >
                  Clear filters
                </button>
              )}
            </p>
            <Link href="/projects/create" className="text-sm text-white/60 transition-colors hover:text-white">
              Can't find the right one? <span className="ds-link">Start your own</span>
            </Link>
          </div>

          {loading ? (
            <ListSkeleton />
          ) : filtered.length === 0 ? (
            <div className="ds-empty">
              <p className="text-sm font-semibold text-white">No projects match</p>
              <p className="text-sm text-white/60">Try another word, or clear the filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
              <ul className="flex flex-col gap-3">
                {filtered.map((p) => (
                  <li key={p.id}>
                    <ProjectRow
                      project={p}
                      memberCount={membersOf(p.id).length}
                      active={selected?.id === p.id}
                      onSelect={() => setSelectedId(p.id)}
                    />
                  </li>
                ))}
              </ul>
              {selected && (
                <div className="hidden xl:block">
                  <ProjectDetail project={selected} members={membersOf(selected.id)} />
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setShowRepoFilters((v) => !v)} className={twMerge("ds-chip", showRepoFilters && "ds-chip-active")}>
              <SlidersHorizontal size={13} strokeWidth={2} /> Filters
            </button>
            <button onClick={searchRepos} className="ds-btn ds-btn-primary ds-btn-sm ml-auto" disabled={repoLoading}>
              {repoLoading ? "Searching..." : "Search GitHub"}
            </button>
          </div>
          {showRepoFilters && (
            <div className="ds-card grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
              <label className="flex flex-col gap-2">
                <span className="ds-field-label">Language</span>
                <input className="ds-input" placeholder="javascript, python" value={language} maxLength={15} onChange={(e) => setLanguage(e.target.value)} />
              </label>
              <label className="flex flex-col gap-2">
                <span className="ds-field-label">Topics (comma between)</span>
                <input className="ds-input" placeholder="web, api, machine-learning" value={repoTags} maxLength={50} onChange={(e) => setRepoTags(e.target.value)} />
              </label>
            </div>
          )}
          {repoLoading ? (
            <ListSkeleton grid />
          ) : shownRepos.length === 0 ? (
            <div className="ds-empty">
              <Github size={28} strokeWidth={1.5} className="text-white/40" />
              <p className="text-sm font-semibold text-white">No repositories yet</p>
              <p className="max-w-sm text-sm text-white/60">Connect the Colliseam GitHub app, then search for repositories that need help.</p>
              <Link href="/projects/discover/compatibility" className="ds-btn ds-btn-tertiary ds-btn-sm mt-2">
                Connect GitHub
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shownRepos.map((repo: any) => (
                <RepositoryCard
                  key={repo.id}
                  name={repo.name}
                  description={repo.description || "No description"}
                  isPrivate={repo.private}
                  link={repo.html_url}
                  stars={String(repo.stargazers_count ?? 0)}
                  owner={repo.owner?.login}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function countValues(list: string[]) {
  const m = new Map<string, number>();
  list.forEach((v) => m.set(v, (m.get(v) || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([v]) => v);
}

function ChipRow({ label, values, value, onChange }: { label: string; values: string[]; value: string | null; onChange: (v: string | null) => void }) {
  const [open, setOpen] = useState(false);
  if (!values.length) return null;
  const LIMIT = 8;
  let shown = open ? values : values.slice(0, LIMIT);
  if (value && !shown.includes(value)) shown = [...shown, value];
  const hidden = values.length - shown.length;
  return (
    <div className="flex items-start gap-3">
      <span className="ds-overline w-24 shrink-0 pt-1.5">{label}</span>
      <div className="no-scrollbar -mr-4 flex gap-2 overflow-x-auto pr-4 md:mr-0 md:flex-wrap md:pr-0">
        {shown.map((v) => (
          <button
            key={v}
            onClick={() => onChange(value === v ? null : v)}
            aria-pressed={value === v}
            className={twMerge("ds-chip shrink-0", value === v && "ds-chip-active")}
          >
            {v}
          </button>
        ))}
        {(hidden > 0 || open) && values.length > LIMIT && (
          <button onClick={() => setOpen((o) => !o)} className="shrink-0 px-2 text-xs font-semibold text-[#8FB4FF] hover:text-white">
            {open ? "Show less" : `+${hidden} more`}
          </button>
        )}
      </div>
    </div>
  );
}

function ProjectRow({ project: p, memberCount, active, onSelect }: { project: Project; memberCount: number; active: boolean; onSelect: () => void }) {
  const body = (
    <>
      <ProjectAvatar name={p.name} size={52} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-white">{p.name}</p>
            <p className="truncate text-sm text-white/50">
              {p.owner_username ? `by @${p.owner_username}` : "Public project"} · {memberCount} {memberCount === 1 ? "member" : "members"}
            </p>
          </div>
          {p.on_github && <Github size={16} strokeWidth={1.75} className="mt-1 shrink-0 text-white/40" aria-label="On GitHub" />}
        </div>
        {p.description && <p className="line-clamp-2 text-sm leading-6 text-white/70">{p.description}</p>}
        <div className="flex flex-wrap gap-1.5">
          {(p.looking_for || []).map((r) => (
            <span key={r.role} className="ds-chip">
              <UsersRound size={12} strokeWidth={2} /> {r.role}
            </span>
          ))}
          {(p.tags || []).slice(0, 3).map((t) => (
            <span key={t} className="ds-tag">
              {t}
            </span>
          ))}
        </div>
      </div>
    </>
  );
  const cls = twMerge("ds-card flex w-full gap-4 p-4 text-left transition-colors md:p-5", active ? "xl:border-primary/60 xl:bg-blackLight/40" : "hover:border-white/20");
  return (
    <>
      {/* Wide screens: choose it to see it on the right */}
      <button onClick={onSelect} className={twMerge(cls, "hidden xl:flex")}>
        {body}
      </button>
      {/* Smaller screens: go straight to the project */}
      <Link href={`/project/${p.name}`} className={twMerge(cls, "xl:hidden")}>
        {body}
      </Link>
    </>
  );
}

function ProjectDetail({ project: p, members }: { project: Project; members: Member[] }) {
  return (
    <aside className="ds-card sticky top-6 flex flex-col overflow-hidden">
      <div className="h-24 bg-gradient-to-br from-primary/40 via-[#8FB4FF]/10 to-transparent" />
      <div className="-mt-10 flex flex-col gap-5 p-6">
        <div className="w-fit rounded-2xl border-4 border-[#151515]">
          <ProjectAvatar name={p.name} size={64} />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="ds-h2">{p.name}</h2>
          <p className="ds-meta">{p.owner_username ? `Started by @${p.owner_username}` : "Public project"}</p>
        </div>
        {p.description && <p className="text-sm leading-6 text-white/80">{p.description}</p>}

        {(p.looking_for || []).length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="ds-overline">Looking for</h3>
            <ul className="flex flex-col gap-2">
              {(p.looking_for || []).map((r) => (
                <li key={r.role} className="ds-inset flex items-center justify-between px-4 py-3">
                  <span className="text-sm font-medium text-white">{r.role}</span>
                  <span className="text-xs text-white/50">{r.count || 1} open</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(p.tags || []).length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="ds-overline">Topics</h3>
            <div className="flex flex-wrap gap-1.5">
              {(p.tags || []).map((t) => (
                <span key={t} className="ds-tag">
                  {t}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <h3 className="ds-overline">Team · {members.length}</h3>
          <div className="flex items-center">
            {members.slice(0, 6).map((m, i) => (
              <img
                key={m.user_id}
                src={avatarUrl(m.profiles?.avatar_url)}
                alt={m.profiles?.username || ""}
                title={m.profiles?.username}
                className="size-9 rounded-full border-2 border-[#151515] bg-blackLight object-cover"
                style={{ marginLeft: i ? -10 : 0 }}
              />
            ))}
            {members.length > 6 && <span className="ml-2 text-sm text-white/60">+{members.length - 6}</span>}
          </div>
        </div>

        <Link href={`/project/${p.name}`} className="ds-btn ds-btn-primary ds-btn-block">
          View project <ArrowRight size={16} strokeWidth={2} />
        </Link>
      </div>
    </aside>
  );
}

function ListSkeleton({ grid }: { grid?: boolean }) {
  return (
    <div className={grid ? "grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3" : "flex flex-col gap-3"}>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="ds-card flex animate-pulse gap-4 p-5">
          <div className="size-12 rounded-xl bg-blackLight" />
          <div className="flex flex-1 flex-col gap-2 pt-1">
            <div className="h-4 w-1/3 rounded-full bg-blackLight" />
            <div className="h-3 w-2/3 rounded-full bg-blackLight" />
            <div className="h-3 w-1/2 rounded-full bg-blackLight" />
          </div>
        </div>
      ))}
    </div>
  );
}
