"use client";
// A person's profile, after the User Profile frames in Figma: a header (banner, picture, name, short bio,
// actions), one row of tabs (Posts, Projects, and for yourself Upvoted and Saved), and beside them one info
// card (role, counts, NexPoints, skills, availability, connections, joined).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, ExternalLink, HeartHandshake, FolderOpen, Github, Globe, Link2, Linkedin, Loader2, MessageCircle, MoreHorizontal, PenSquare, Share2, Twitter } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { Avatar, avatarUrl, storageUrl } from "@/ui/ds";
import { usePresence } from "@/lib/store/usePresenceStore";
import { useUser } from "@/lib/store/zustand/user";
import { openDirectChat } from "@/lib/openChat";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import PostItem from "@/app/(main)/community/components/post/PostItem";
import Menu from "@/ui/ds/Menu";
import { useBlock } from "@/ui/ds/Block";
import { VouchDialog, Vouches } from "@/ui/ds/Vouch";

type Profile = {
  id: string;
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  banner_url?: string | null;
  points?: number | null;
  created_at?: string | null;
  website?: string | null;
  availability?: { status?: string; hours?: string } | null;
};
type Props = {
  profile: Profile;
  about: { title?: string; subtitle?: string; bio?: string };
  skills: string[];
  links: { name: string; url: string }[];
  isSelf: boolean;
  following: boolean;
  followsYou: boolean;
  followers: number;
  followingCount: number;
  posts: { posted: any[]; upvoted: any[]; saved: any[] };
  projects: any[];
};

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : n.toLocaleString());

export default function ProfileView(p: Props) {
  const router = useRouter();
  const me = useUser((s) => s.user);
  const { status, text: presence } = usePresence(p.profile.id);
  const [tab, setTab] = useState<"posts" | "projects" | "upvoted" | "saved" | "about">("posts");
  const [opening, setOpening] = useState(false);
  const [copied, setCopied] = useState(false);
  const block = useBlock(p.profile);
  const [vouching, setVouching] = useState(false);
  const name = p.profile.full_name || p.profile.username;
  const first = name.split(" ")[0];
  const hire = p.profile.availability?.status === "available" ? p.profile.availability : null;
  const portfolio = p.profile.website ? (/^https?:/.test(p.profile.website) ? p.profile.website : `https://${p.profile.website}`) : "";
  const banner = storageUrl("banner", p.profile.banner_url);
  const joined = p.profile.created_at ? new Date(p.profile.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "";

  const tabs = [
    { id: "posts", label: "Posts", count: p.posts.posted.length },
    { id: "projects", label: "Projects", count: p.projects.length },
    { id: "about", label: "About", count: 0, narrow: true },
    ...(p.isSelf
      ? [
          { id: "upvoted", label: "Upvoted", count: p.posts.upvoted.length },
          { id: "saved", label: "Saved", count: p.posts.saved.length },
        ]
      : []),
  ] as { id: string; label: string; count: number; narrow?: boolean }[];

  // the About tab exists only below lg; if the window grows past it, go back to Posts
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => mq.matches && setTab((t) => (t === "about" ? "posts" : t));
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // open your chat with them, or start one
  const message = async () => {
    if (!me || opening) return;
    setOpening(true);
    try {
      router.push(await openDirectChat(me.id, p.profile));
    } catch (e) {
      toast.error((e as Error).message);
      setOpening(false);
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy the link");
    }
  };

  const list = tab === "posts" ? p.posts.posted : tab === "upvoted" ? p.posts.upvoted : tab === "saved" ? p.posts.saved : [];
  const empty = ({
    posts: p.isSelf ? ["You have not posted yet", "Share what you are building in Community."] : [`${name.split(" ")[0]} has not posted yet`, ""],
    upvoted: ["Nothing upvoted yet", "Posts you upvote show up here."],
    saved: ["Nothing saved yet", "Save posts with the bookmark to find them here."],
    projects: p.isSelf ? ["No projects yet", "Start one and find people to build it with."] : [`${name.split(" ")[0]} has no projects yet`, ""],
  } as Record<string, string[]>)[tab] || ["", ""];

  const info = (cls: string) => (
    <aside className={twMerge("ds-card flex-col", cls)}>
      <div className="px-5 pb-5 pt-5">
        {p.about.title && <h2 className="ds-h2 leading-tight">{p.about.title}</h2>}
        {p.about.subtitle && <p className="mt-1 text-sm text-white/55">{p.about.subtitle}</p>}
        <div className={twMerge("flex flex-wrap gap-x-4 gap-y-1 text-sm", (p.about.title || p.about.subtitle) && "mt-3")}>
          <span>
            <b className="font-semibold text-white">{fmt(p.followers)}</b> <span className="text-white/55">{p.followers === 1 ? "follower" : "followers"}</span>
          </span>
          <span>
            <b className="font-semibold text-white">{fmt(p.followingCount)}</b> <span className="text-white/55">following</span>
          </span>
        </div>
      </div>

      <dl className="flex flex-col gap-2.5 border-t border-blackLighter px-5 py-4 text-sm">
        {[
          ["NexPoints", (p.profile.points || 0).toLocaleString()],
          ["Posts", p.posts.posted.length.toLocaleString()],
          ["Projects", p.projects.length.toLocaleString()],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between">
            <dt className="font-medium text-white/80">{k}</dt>
            <dd className="font-semibold tabular-nums text-white">{v}</dd>
          </div>
        ))}
      </dl>

      {p.skills.length > 0 && (
        <section className="border-t border-blackLighter px-5 py-4">
          <h3 className="mb-3 text-sm font-semibold text-white">Skills</h3>
          <div className="flex flex-wrap gap-2">
            {p.skills.map((s) => (
              <span key={s} className="ds-chip">
                {s}
              </span>
            ))}
          </div>
        </section>
      )}

      {hire && (
        <section className="border-t border-blackLighter px-5 py-4">
          <h3 className="mb-3 text-sm font-semibold text-white">{p.isSelf ? "Availability" : `Work with ${first}`}</h3>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-blackLighter px-3.5 py-3">
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-sm font-medium text-white">
                <span className="size-2 shrink-0 rounded-full bg-[#22C55E]" />
                Open to projects
              </span>
              {hire.hours && <span className="mt-0.5 block pl-4 text-xs text-white/55">{hire.hours}</span>}
            </span>
            {!p.isSelf && !block.state && (
              <button type="button" onClick={message} disabled={opening} className="ds-btn ds-btn-secondary ds-btn-sm shrink-0">
                Message
              </button>
            )}
          </div>
        </section>
      )}

      <Vouches person={p.profile} isSelf={p.isSelf} onVouch={me && !block.state ? () => setVouching(true) : undefined} />

      {p.links.length > 0 && (
        <section className="border-t border-blackLighter px-5 py-4">
          <h3 className="mb-3 text-sm font-semibold text-white">Connections</h3>
          <div className="flex flex-col gap-2">
            {p.links.map((l) => {
              const Icon = linkIcon(l.name, l.url);
              return (
                <a
                  key={l.url}
                  href={/^https?:/.test(l.url) ? l.url : `https://${l.url}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-xl border border-blackLighter px-3.5 py-2.5 text-sm transition-colors hover:border-[#3D3D3D] hover:bg-white/[0.03]"
                >
                  <Icon size={16} strokeWidth={1.75} className="shrink-0 text-white/70" />
                  <span className="min-w-0 flex-1 truncate font-medium text-white">{l.name || l.url.replace(/^https?:\/\//, "")}</span>
                  <ExternalLink size={14} strokeWidth={1.75} className="shrink-0 text-white/40 transition-colors group-hover:text-white/80" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {joined && <p className="border-t border-blackLighter px-5 py-3.5 text-center text-xs text-white/50">Joined {joined}</p>}
    </aside>
  );

  return (
    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-5 px-4 pb-24 pt-4 text-white md:px-8 md:pt-6">
      {/* ---------- header ---------- */}
      <section className="ds-card overflow-hidden">
        <div className="relative h-32 bg-[#151515] md:h-48">
          {banner ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={banner} alt="" className="size-full object-cover" />
          ) : (
            <div className="size-full bg-[radial-gradient(120%_140%_at_0%_0%,#23345A_0%,#18223A_35%,#151515_75%)]" />
          )}
        </div>

        <div className="px-5 pb-6 md:px-8">
          <div className="flex items-end justify-between gap-3">
            <span className="relative -mt-12 shrink-0 rounded-full ring-4 ring-[#151515] md:-mt-16">
              <Avatar src={avatarUrl(p.profile.avatar_url)} alt={name} size="2xl" className="md:size-32" />
              <PresenceStatusDot status={status} />
            </span>
            <div className="flex items-center gap-2 pt-3">
              {p.isSelf ? (
                <>
                  {portfolio && (
                    <a href={portfolio} target="_blank" rel="noopener noreferrer" className="ds-btn ds-btn-outline max-sm:hidden">
                      <Globe size={16} strokeWidth={1.75} />
                      Your portfolio
                    </a>
                  )}
                  <Link href="/settings/profile" className="ds-btn ds-btn-secondary">
                    <PenSquare size={16} strokeWidth={1.75} />
                    Edit profile
                  </Link>
                  <button type="button" onClick={share} className="ds-icon-btn ds-icon-btn-filled" aria-label="Copy link to profile" title={copied ? "Link copied" : "Copy link"}>
                    {copied ? <Check size={18} strokeWidth={2} className="text-[#8FB4FF]" /> : <Share2 size={18} strokeWidth={1.75} />}
                  </button>
                </>
              ) : (
                <>
                  {!block.state && (
                    <>
                      <UserFollowButton targetUsername={p.profile.username} initialIsFollowing={p.following} initialIsFollowed={p.followsYou} />
                      <button type="button" onClick={message} disabled={opening} className="ds-icon-btn ds-icon-btn-filled" aria-label={`Message ${name}`} title="Message">
                        {opening ? <Loader2 size={18} className="animate-spin" /> : <MessageCircle size={18} strokeWidth={1.75} />}
                      </button>
                    </>
                  )}
                  <Menu
                    label={`More for ${name}`}
                    triggerClassName="ds-icon-btn ds-icon-btn-filled size-10"
                    trigger={<MoreHorizontal size={18} strokeWidth={1.75} />}
                    items={[
                      !block.state && { label: `Vouch for ${first}`, icon: HeartHandshake, onSelect: () => setVouching(true) },
                      { label: copied ? "Link copied" : "Copy link to profile", icon: copied ? Check : Link2, onSelect: share },
                      "separator",
                      block.item,
                    ]}
                  />
                  {block.dialog}
                  <VouchDialog person={p.profile} open={vouching} onClose={() => setVouching(false)} />
                </>
              )}
            </div>
          </div>

          <div className="mt-3">
            <h1 className="ds-h1 leading-tight">{name}</h1>
            <p className="mt-0.5 text-sm text-white/55">
              @{p.profile.username}
              {presence && <span> · {presence}</span>}
              {p.followsYou && !p.isSelf && <span className="ml-2 rounded-md bg-blackLight px-1.5 py-0.5 text-xs font-medium text-white/70">Follows you</span>}
            </p>
          </div>
          {p.about.title && <p className="mt-3 text-sm font-semibold text-white lg:hidden">{[p.about.title, p.about.subtitle].filter(Boolean).join(" · ")}</p>}
          {block.state === "you" && (
            <p className="mt-3 flex flex-wrap items-center gap-x-2 rounded-xl bg-blackLight px-3.5 py-2.5 text-sm text-white/70">
              You blocked {first}. You won&apos;t see each other&apos;s posts, and neither of you can message the other.
              <button type="button" onClick={block.unblock} className="ds-link font-medium">
                Unblock
              </button>
            </p>
          )}
          {block.state === "them" && <p className="mt-3 rounded-xl bg-blackLight px-3.5 py-2.5 text-sm text-white/70">You can&apos;t follow or message {first}.</p>}
          {p.about.bio && <p className="mt-3 max-w-2xl whitespace-pre-line text-[15px] leading-6 text-white/75">{p.about.bio}</p>}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* ---------- tabs and content ---------- */}
        <section className="flex min-w-0 flex-col gap-4">
          <div className="ds-card px-5 pt-4 md:px-6" role="tablist" aria-label="Profile">
            <div className="ds-utabs scrollbar-none -mb-px gap-4 overflow-x-auto border-0 sm:gap-6">
              {tabs.map((t) => (
                <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id as typeof tab)} className={twMerge("ds-utab mb-0 shrink-0 whitespace-nowrap pb-4", tab === t.id && "ds-utab-active", t.narrow && "lg:hidden")}>
                  {t.label}
                  {t.count > 0 && <span className="ml-1.5 font-medium text-white/40">{t.count}</span>}
                </button>
              ))}
            </div>
          </div>

          {tab === "about" ? (
            info("flex lg:hidden")
          ) : tab === "projects" ? (
            p.projects.length ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {p.projects.map((pr) => (
                  <Link key={pr.id} href={`/project/${encodeURIComponent(pr.name)}`} className="ds-card ds-card-pad flex flex-col gap-3 transition-colors hover:border-[#3D3D3D]">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={pr.avatar_url ? storageUrl("projects", `${pr.name}/${pr.avatar_url}`) : storageUrl("projects", `${pr.name}/avatar.png`)} alt="" className="size-11 rounded-xl bg-blackLight object-cover" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-white">{pr.name}</span>
                        <span className="block text-xs text-white/50">{pr.owner === p.profile.id ? "Owner" : "Member"}</span>
                      </span>
                    </div>
                    {pr.description && <p className="line-clamp-2 text-sm leading-5 text-white/65">{pr.description}</p>}
                    {Array.isArray(pr.tags) && pr.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {pr.tags.slice(0, 4).map((t: string) => (
                          <span key={t} className="ds-tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <Empty icon={<FolderOpen className="size-5" strokeWidth={1.75} />} title={empty[0]} text={empty[1]} action={p.isSelf ? { href: "/projects/create", label: "Start a project" } : undefined} />
            )
          ) : list.length ? (
            list.map((post) => <PostItem key={post.id} post={post} />)
          ) : (
            <Empty icon={<PenSquare className="size-5" strokeWidth={1.75} />} title={empty[0]} text={empty[1]} action={p.isSelf && tab === "posts" ? { href: "/community", label: "Go to Community" } : undefined} />
          )}
        </section>

        {/* ---------- info card (beside the tabs on wide screens; its own About tab on smaller ones) ---------- */}
        {info("hidden self-start lg:sticky lg:top-6 lg:flex")}
      </div>
    </div>
  );
}

function PresenceStatusDot({ status }: { status: string }) {
  if (status === "offline") return null;
  const color = { active: "bg-[#22C55E]", away: "bg-[#F5A524]", dnd: "bg-[#F04848]" }[status];
  return <span className={twMerge("absolute bottom-1.5 right-1.5 size-5 rounded-full border-4 border-[#151515] md:bottom-2 md:right-2 md:size-6", color)} title={status} />;
}

function linkIcon(name: string, url: string) {
  const k = (name + " " + url).toLowerCase();
  if (k.includes("github")) return Github;
  if (k.includes("linkedin")) return Linkedin;
  if (k.includes("twitter") || /\bx\.com/.test(k)) return Twitter;
  if (k.includes("portfolio") || k.includes("website")) return Globe;
  return Link2;
}

function Empty({ icon, title, text, action }: { icon: React.ReactNode; title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <div className="ds-card flex flex-col items-center px-6 py-14 text-center">
      <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blackLight text-white/60">{icon}</span>
      <p className="font-semibold">{title}</p>
      {text && <p className="mt-1 text-sm text-white/60">{text}</p>}
      {action && (
        <Link href={action.href} className="ds-btn ds-btn-primary mt-5">
          {action.label}
        </Link>
      )}
    </div>
  );
}
