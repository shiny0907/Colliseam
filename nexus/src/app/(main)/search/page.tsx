"use client";
// Search everything: tags, people, projects and posts. Tags in the box narrow every list
// (posts with all of them, people with those skills, projects with those topics or roles).
// One tag and no words: that tag's page, with what it is about, its counts and a Follow button.
import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Hash, SearchX, UsersRound } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { followedTags, loadIndex, match, words, searchHref, searchPosts, tagHref, toggleTagFollow, type SearchPerson, type SearchProject, type SearchTag } from "@/lib/search";
import { Avatar, avatarUrl } from "@/ui/ds";
import PostCard, { type PostCardData } from "@/ui/ds/PostCard";
import SearchBox, { ProjectIcon } from "@/ui/ds/SearchBox";
import UserHoverCard from "@/ui/ds/UserHoverCard";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import { useBlocked } from "@/lib/useBlocked";

const TABS = ["All", "Posts", "People", "Projects", "Tags"] as const;
type Tab = (typeof TABS)[number];

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchView />
    </Suspense>
  );
}

function SearchView() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useUser();
  const urlQ = params.get("q") || "";
  const urlTags = useMemo(() => (params.get("t") || "").split(",").map((s) => s.trim()).filter(Boolean), [params]);
  const tab = (TABS.find((t) => t.toLowerCase() === params.get("tab")) || "All") as Tab;

  const [text, setText] = useState(urlQ);
  const [chips, setChips] = useState<string[]>(urlTags);
  const [index, setIndex] = useState<Awaited<ReturnType<typeof loadIndex>> | null>(null);
  const [foundPosts, setPosts] = useState<PostCardData[] | null>(null);
  const [mine, setMine] = useState<string[] | null>(null);
  const [graph, setGraph] = useState<{ following: Set<string>; fans: Set<string> }>({ following: new Set(), fans: new Set() });

  // the box follows the address (back and forward buttons)
  useEffect(() => {
    setText(urlQ);
    setChips(urlTags);
  }, [urlQ, urlTags]);

  useEffect(() => {
    loadIndex().then(setIndex);
    followedTags().then(setMine);
  }, []);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    Promise.all([
      supabase.from("user_follows").select("followed_id").eq("follower_id", user.id),
      supabase.from("user_follows").select("follower_id").eq("followed_id", user.id),
    ]).then(([a, b]) =>
      setGraph({ following: new Set(((a.data as any[]) || []).map((r) => r.followed_id)), fans: new Set(((b.data as any[]) || []).map((r) => r.follower_id)) }),
    );
  }, [user]);

  const searching = !!urlQ.trim() || urlTags.length > 0;
  useEffect(() => {
    if (!searching) return setPosts(null);
    let live = true;
    setPosts(null);
    searchPosts(urlQ, urlTags, user?.id).then((p) => live && setPosts(p));
    return () => {
      live = false;
    };
  }, [urlQ, urlTags, user?.id, searching]);

  const blocked = useBlocked();
  // posts only carry a username, so blocked people are matched by name for those
  const blockedNames = useMemo(() => new Set((index?.people || []).filter((p) => blocked.has(p.id)).map((p) => p.username.toLowerCase())), [index, blocked]);
  const posts = useMemo(() => foundPosts && foundPosts.filter((p) => !blockedNames.has((p.author?.username || "").toLowerCase())), [foundPosts, blockedNames]);
  const matched = useMemo(() => {
    if (!index) return null;
    const m = match(index, urlQ, urlTags);
    // you are in the results too, but last; people on either side of a block aren't
    return { ...m, people: m.people.filter((p) => !blocked.has(p.id)).sort((a, b) => Number(a.id === user?.id) - Number(b.id === user?.id)) };
  }, [index, urlQ, urlTags, user?.id, blocked]);
  const tagPage = !urlQ.trim() && urlTags.length === 1 ? index?.tags.find((t) => t.name.toLowerCase() === urlTags[0].toLowerCase()) : undefined;
  // tags often used with the chosen ones
  const related = useMemo(() => {
    if (!posts || !urlTags.length) return [];
    const n = new Map<string, number>();
    posts.forEach((p) => (p.tags || []).forEach((t) => !urlTags.some((u) => u.toLowerCase() === t.toLowerCase()) && n.set(t, (n.get(t) || 0) + 1)));
    return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [posts, urlTags]);
  // only tags and no words: the Tags tab shows the tags used alongside them
  const found = useMemo(() => {
    if (!matched || !index) return matched;
    if (urlQ.trim()) return matched;
    const tags = related.map((name) => index.tags.find((t) => t.name === name)).filter(Boolean) as SearchTag[];
    return { ...matched, tags };
  }, [matched, index, urlQ, related]);

  const go = (q: string, t: string[], nextTab: Tab = tab) => {
    const href = searchHref(q, t);
    const tabPart = nextTab === "All" ? "" : `${href.includes("?") ? "&" : "?"}tab=${nextTab.toLowerCase()}`;
    router.replace(href + tabPart, { scroll: false });
  };

  const counts: Record<Tab, number | null> = {
    All: null,
    Posts: posts?.length ?? null,
    People: found?.people.length ?? null,
    Projects: found?.projects.length ?? null,
    Tags: found?.tags.length ?? null,
  };
  const followsTag = (name: string) => !!mine?.some((m) => m.toLowerCase() === name.toLowerCase());

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col px-4 pb-24 pt-4 text-white md:px-6 md:pt-6">
      <div className="flex items-start gap-2">
        <button type="button" onClick={() => (window.history.length > 1 ? router.back() : router.push("/projects/discover"))} className="ds-icon-btn -ml-2 mt-0.5 shrink-0" aria-label="Back">
          <ArrowLeft className="size-5" strokeWidth={1.75} />
        </button>
        <SearchBox value={text} onValueChange={setText} tags={chips} onTagsChange={setChips} onSubmit={(q, t) => go(q, t)} autoFocus={!searching} />
      </div>

      {!searching ? (
        <Start index={index} mine={mine} onPick={(name) => go("", [name], "All")} />
      ) : (
        <>
          {tagPage && (
            <TagHeader
              key={`${tagPage.id}-${mine !== null}`}
              tag={tagPage}
              following={followsTag(tagPage.name)}
              loaded={mine !== null}
              onToggle={(on) => setMine((m) => (on ? [...(m || []), tagPage.name] : (m || []).filter((x) => x.toLowerCase() !== tagPage.name.toLowerCase())))}
            />
          )}

          <nav className="ds-utabs scrollbar-none mt-5 gap-5 overflow-x-auto sm:gap-6" aria-label="Results">
            {TABS.map((t) => (
              <button key={t} type="button" onClick={() => go(urlQ, urlTags, t)} className={twMerge("ds-utab shrink-0 whitespace-nowrap", tab === t && "ds-utab-active")} aria-current={tab === t ? "page" : undefined}>
                {t}
                {counts[t] !== null && <span className="ml-1.5 text-white/40">{counts[t]}</span>}
              </button>
            ))}
          </nav>

          {related.length > 0 && (tab === "All" || tab === "Posts") && (
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-white/45">Also used with</span>
              {related.slice(0, 6).map((t) => (
                <button key={t} type="button" onClick={() => go(urlQ, [...urlTags, t].slice(0, 5))} className="ds-chip gap-1" title={`Add #${t}`}>
                  <Hash size={12} strokeWidth={2} className="text-white/45" />
                  {t}
                </button>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-col gap-4">
            {tab === "All" && found && (
              <>
                {found.tags.length > 0 && !!urlQ.trim() && (
                  <Section title="Tags" more={found.tags.length > 3 ? () => go(urlQ, urlTags, "Tags") : undefined}>
                    {found.tags.slice(0, 3).map((t) => (
                      <TagRow key={`${t.id}-${mine !== null}`} tag={t} following={followsTag(t.name)} onOpen={() => go("", [t.name], "All")} onToggle={(on) => setMine((m) => (on ? [...(m || []), t.name] : (m || []).filter((x) => x !== t.name)))} />
                    ))}
                  </Section>
                )}
                {found.people.length > 0 && (
                  <Section title="People" more={found.people.length > 3 ? () => go(urlQ, urlTags, "People") : undefined}>
                    {found.people.slice(0, 3).map((p) => (
                      <PersonRow key={p.id} person={p} me={user?.id} graph={graph} chosen={urlTags} q={urlQ} />
                    ))}
                  </Section>
                )}
                {found.projects.length > 0 && (
                  <Section title="Projects" more={found.projects.length > 3 ? () => go(urlQ, urlTags, "Projects") : undefined}>
                    {found.projects.slice(0, 3).map((p) => (
                      <ProjectRow key={p.id} project={p} />
                    ))}
                  </Section>
                )}
                <h2 className="ds-h3 mt-2">{posts?.length ? "Posts" : ""}</h2>
              </>
            )}

            {(tab === "All" || tab === "Posts") &&
              (posts === null ? (
                <PostSkeleton />
              ) : posts.length ? (
                posts.map((p) => <PostCard key={p.id} post={p} />)
              ) : (
                tab === "Posts" || !(found && (found.tags.length || found.people.length || found.projects.length)) ? (
                  <Empty q={urlQ} tags={urlTags} what="posts" />
                ) : null
              ))}

            {tab === "People" &&
              found &&
              (found.people.length ? (
                <div className="ds-card divide-y divide-blackLighter">
                  {found.people.map((p) => (
                    <PersonRow key={p.id} person={p} me={user?.id} graph={graph} chosen={urlTags} q={urlQ} />
                  ))}
                </div>
              ) : (
                <Empty q={urlQ} tags={urlTags} what="people" />
              ))}

            {tab === "Projects" &&
              found &&
              (found.projects.length ? (
                <div className="ds-card divide-y divide-blackLighter">
                  {found.projects.map((p) => (
                    <ProjectRow key={p.id} project={p} />
                  ))}
                </div>
              ) : (
                <Empty q={urlQ} tags={urlTags} what="projects" />
              ))}

            {tab === "Tags" &&
              found &&
              (found.tags.length ? (
                <div className="ds-card divide-y divide-blackLighter">
                  {found.tags.map((t) => (
                    <TagRow key={`${t.id}-${mine !== null}`} tag={t} following={followsTag(t.name)} onOpen={() => go("", [t.name], "All")} onToggle={(on) => setMine((m) => (on ? [...(m || []), t.name] : (m || []).filter((x) => x !== t.name)))} />
                  ))}
                </div>
              ) : (
                <Empty q={urlQ} tags={urlTags} what="tags" />
              ))}
          </div>
        </>
      )}
    </div>
  );
}

// ---------- pieces ----------

function Section({ title, more, children }: { title: string; more?: () => void; children: React.ReactNode }) {
  return (
    <section className="ds-card overflow-hidden">
      <div className="flex items-center justify-between px-5 pb-1 pt-4">
        <h2 className="ds-h3">{title}</h2>
        {more && (
          <button type="button" onClick={more} className="flex items-center gap-1 text-sm font-semibold text-[#8FB4FF] hover:underline">
            See all <ArrowRight size={14} />
          </button>
        )}
      </div>
      <div className="divide-y divide-blackLighter">{children}</div>
    </section>
  );
}

function TagFollow({ name, following, onToggle, size = "sm" }: { name: string; following: boolean; onToggle: (on: boolean) => void; size?: "sm" | "md" }) {
  const [busy, setBusy] = useState(false);
  const [hover, setHover] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={async (e) => {
        e.stopPropagation();
        setBusy(true);
        onToggle(!following); // right away; put back if it fails
        const r = await toggleTagFollow(name);
        setBusy(false);
        if (r === null || r === following) onToggle(following);
      }}
      className={twMerge(
        "ds-btn shrink-0",
        size === "sm" ? "ds-btn-sm min-w-[84px]" : "min-w-[104px]",
        following ? "ds-btn-outline hover:border-danger/70 hover:bg-danger/10 hover:text-[#FF8080]" : "ds-btn-primary",
      )}
      aria-pressed={following}
      aria-label={`${following ? "Unfollow" : "Follow"} ${name}`}
    >
      {following ? (hover ? "Unfollow" : "Following") : "Follow"}
    </button>
  );
}

function TagHeader({ tag, following, loaded, onToggle }: { tag: SearchTag; following: boolean; loaded: boolean; onToggle: (on: boolean) => void }) {
  // the count moves with your own follow (the page remounts this once your tags have loaded)
  const [start] = useState(following);
  const followers = Math.max(0, tag.followers + Number(following) - Number(start));
  return (
    <section className="ds-card ds-card-pad mt-5 flex flex-col gap-3">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#4178E6]/15 text-[#8FB4FF] sm:size-14">
          <Hash className="size-6 sm:size-7" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="ds-h2 line-clamp-2 break-words">{tag.name}</h1>
          <p className="mt-0.5 text-sm text-white/55">
            <span className="font-semibold text-white">{tag.posts}</span> {tag.posts === 1 ? "post" : "posts"} · <span className="font-semibold text-white">{followers}</span>{" "}
            {followers === 1 ? "follower" : "followers"}
          </p>
        </div>
        {loaded && (
          <span className="hidden sm:block">
            <TagFollow name={tag.name} following={following} onToggle={onToggle} size="md" />
          </span>
        )}
      </div>
      <p className="text-[15px] leading-6 text-white/80">{tag.description || `Posts, people and projects about ${tag.name}.`}</p>
      {loaded && (
        <span className="flex sm:hidden [&>button]:w-full">
          <TagFollow name={tag.name} following={following} onToggle={onToggle} size="md" />
        </span>
      )}
    </section>
  );
}

function TagRow({ tag, following, onOpen, onToggle }: { tag: SearchTag; following: boolean; onOpen: () => void; onToggle: (on: boolean) => void }) {
  const [start] = useState(following);
  const followers = Math.max(0, tag.followers + Number(following) - Number(start));
  return (
    <div className="flex items-center gap-3 px-5 py-3">
      <button type="button" onClick={onOpen} className="group flex min-w-0 flex-1 items-center gap-3 text-left">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blackLight text-white/60 transition-colors group-hover:bg-blackLighter group-hover:text-white">
          <Hash size={18} strokeWidth={1.75} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold text-white group-hover:underline">{tag.name}</span>
          <span className="block truncate text-sm text-white/50">
            {tag.posts} {tag.posts === 1 ? "post" : "posts"} · {followers} {followers === 1 ? "follower" : "followers"}
          </span>
        </span>
      </button>
      <TagFollow name={tag.name} following={following} onToggle={onToggle} />
    </div>
  );
}

function PersonRow({ person, me, graph, chosen, q = "" }: { person: SearchPerson; me?: string; graph: { following: Set<string>; fans: Set<string> }; chosen: string[]; q?: string }) {
  const self = person.id === me;
  // the skills you searched for first, and lit up, so you can see why they are here
  const ws = words(q);
  const lit = (s: string) => chosen.some((c) => c.toLowerCase() === s.toLowerCase()) || ws.some((w) => s.toLowerCase().split(/[^a-z0-9]+/).some((part) => part.startsWith(w)));
  const skills = [...person.skills].sort((a, b) => Number(lit(b)) - Number(lit(a)));
  return (
    <div className="flex items-start gap-3 px-5 py-3.5">
      <UserHoverCard username={person.username} className="shrink-0">
        <Link href={`/profile/${person.username}`}>
          <Avatar src={avatarUrl(person.avatar_url)} alt={person.full_name || person.username} size="md" />
        </Link>
      </UserHoverCard>
      <div className="min-w-0 flex-1">
        <UserHoverCard username={person.username}>
          <Link href={`/profile/${person.username}`} className="truncate text-[15px] font-semibold text-white hover:underline">
            {person.full_name || person.username}
          </Link>
        </UserHoverCard>
        <p className="truncate text-sm text-white/50">
          @{person.username}
          {person.title ? ` · ${person.title}` : ""}
          {graph.fans.has(person.id) && !self ? " · Follows you" : ""}
        </p>
        {skills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.slice(0, 4).map((s) => (
              <span key={s} className={twMerge("ds-chip", lit(s) && "bg-[#4178E6]/15 text-[#8FB4FF]")}>
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
      {!self && me && (
        <UserFollowButton
          key={`${person.id}-${graph.following.has(person.id)}`}
          targetUsername={person.username}
          initialIsFollowing={graph.following.has(person.id)}
          initialIsFollowed={graph.fans.has(person.id)}
          classNames={{ base: "ds-btn-sm min-w-[96px] shrink-0" }}
        />
      )}
    </div>
  );
}

function ProjectRow({ project }: { project: SearchProject }) {
  const href = `/project/${encodeURIComponent(project.name)}`;
  return (
    <Link href={href} className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-white/[0.02]">
      <ProjectIcon project={project} size="size-11" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-semibold text-white">{project.name}</p>
        <p className="truncate text-sm text-white/50">by @{project.owner_username}</p>
        <p className="mt-1 line-clamp-2 text-sm leading-5 text-white/75">{project.description}</p>
        {project.looking_for.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <UsersRound size={14} className="text-white/40" aria-hidden />
            {project.looking_for.slice(0, 3).map((r) => (
              <span key={r} className="ds-chip">
                {r}
              </span>
            ))}
          </div>
        )}
      </div>
      <ArrowRight size={16} className="mt-1 shrink-0 text-white/30" />
    </Link>
  );
}

function Empty({ q, tags, what }: { q: string; tags: string[]; what: string }) {
  const terms = [q.trim() && `“${q.trim()}”`, ...tags.map((t) => `#${t}`)].filter(Boolean).join(" ");
  return (
    <div className="ds-card flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blackLight text-white/60">
        <SearchX className="size-5" strokeWidth={1.75} />
      </span>
      <p className="font-semibold">No {what} for {terms}</p>
      <p className="mt-1 max-w-sm text-sm text-white/60">{tags.length > 1 ? "Try fewer tags, or other words." : "Check the spelling, or try a broader word."}</p>
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className="ds-card ds-card-pad flex animate-pulse flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="size-12 rounded-full bg-blackLight" />
        <span className="flex flex-col gap-2">
          <span className="h-3 w-36 rounded bg-blackLight" />
          <span className="h-3 w-24 rounded bg-blackLight" />
        </span>
      </div>
      <span className="h-5 w-2/3 rounded bg-blackLight" />
      <span className="h-3 w-full rounded bg-blackLight" />
    </div>
  );
}

// nothing typed yet: the tags you follow and the popular ones
function Start({ index, mine, onPick }: { index: Awaited<ReturnType<typeof loadIndex>> | null; mine: string[] | null; onPick: (name: string) => void }) {
  if (!index) return null;
  const popular = [...index.tags].sort((a, b) => b.posts - a.posts || b.followers - a.followers).slice(0, 12);
  return (
    <div className="mt-6 flex flex-col gap-6">
      {!!mine?.length && (
        <section>
          <h2 className="ds-h3 mb-3">Tags you follow</h2>
          <div className="flex flex-wrap gap-2">
            {mine.map((t) => (
              <Link key={t} href={tagHref(t)} className="ds-tag">
                #{t}
              </Link>
            ))}
          </div>
        </section>
      )}
      <section>
        <h2 className="ds-h3 mb-3">Popular tags</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {popular.map((t) => (
            <button key={t.id} type="button" onClick={() => onPick(t.name)} className="ds-card flex flex-col items-start gap-0.5 px-4 py-3.5 text-left transition-colors hover:border-[#3D3D3D]">
              <span className="flex items-center gap-1 text-[15px] font-semibold text-white">
                <Hash size={15} strokeWidth={2} className="text-white/45" />
                {t.name}
              </span>
              <span className="text-xs text-white/50">
                {t.posts} {t.posts === 1 ? "post" : "posts"} · {t.followers} followers
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
