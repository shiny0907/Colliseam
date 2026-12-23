"use client";
// A person's profile: header (banner, picture, name, role, bio, counts, actions), then one row of tabs
// (Posts, Projects, and for yourself Upvoted and Saved) beside an About column (skills, links, joined).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Check, FolderOpen, Link2, Loader2, MessageCircle, MoreHorizontal, PenSquare, Share2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { Avatar, avatarUrl, storageUrl } from "@/ui/ds";
import { usePresence } from "@/lib/store/usePresenceStore";
import { useUser } from "@/lib/store/zustand/user";
import { createChat, handleMessageRequestNotification } from "@/lib/api/messages";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import PostItem from "@/app/(main)/community/components/post/PostItem";

type Profile = {
  id: string;
  username: string;
  full_name?: string | null;
  avatar_url?: string | null;
  banner_url?: string | null;
  points?: number | null;
  created_at?: string | null;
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
  const [tab, setTab] = useState<"posts" | "projects" | "upvoted" | "saved">("posts");
  const [opening, setOpening] = useState(false);
  const [copied, setCopied] = useState(false);
  const name = p.profile.full_name || p.profile.username;
  const role = [p.about.title, p.about.subtitle].filter(Boolean).join(" · ");
  const banner = storageUrl("banner", p.profile.banner_url);
  const joined = p.profile.created_at ? new Date(p.profile.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "";

  const tabs = [
    { id: "posts", label: "Posts", count: p.posts.posted.length },
    { id: "projects", label: "Projects", count: p.projects.length },
    ...(p.isSelf
      ? [
          { id: "upvoted", label: "Upvoted", count: p.posts.upvoted.length },
          { id: "saved", label: "Saved", count: p.posts.saved.length },
        ]
      : []),
  ] as const;

  // open your chat with them, or start one
  const message = async () => {
    if (!me || opening) return;
    setOpening(true);
    try {
      const chats = await fetch(`/api/messages?userId=${me.id}`).then((r) => r.json());
      const existing = (chats.chats || []).find((c: any) => c.type === "direct_message" && c.participants?.some((x: any) => x.id === p.profile.id));
      let id = existing?.id;
      if (!id) {
        const made = await createChat([me.id, p.profile.id], "direct_message");
        id = made?.chat?.id;
        if (id) handleMessageRequestNotification(me.id, p.profile.id).catch(() => {});
      }
      if (!id) throw new Error("no chat");
      router.push(`/messages/u/${p.profile.username}?type=direct_message&id=${btoa(String(id))}`);
    } catch {
      toast.error("Could not open the chat. Please try again.");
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
  const empty = {
    posts: p.isSelf ? ["You have not posted yet", "Share what you are building in Community."] : [`${name.split(" ")[0]} has not posted yet`, ""],
    upvoted: ["Nothing upvoted yet", "Posts you upvote show up here."],
    saved: ["Nothing saved yet", "Save posts with the bookmark to find them here."],
    projects: p.isSelf ? ["No projects yet", "Start one and find people to build it with."] : [`${name.split(" ")[0]} has no projects yet`, ""],
  }[tab];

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
                  <Link href="/profile/edit" className="ds-btn ds-btn-secondary">
                    <PenSquare size={16} strokeWidth={1.75} />
                    Edit profile
                  </Link>
                  <button type="button" onClick={share} className="ds-icon-btn ds-icon-btn-filled" aria-label="Copy link to profile" title={copied ? "Link copied" : "Copy link"}>
                    {copied ? <Check size={18} strokeWidth={2} className="text-[#8FB4FF]" /> : <Share2 size={18} strokeWidth={1.75} />}
                  </button>
                </>
              ) : (
                <>
                  <UserFollowButton targetUsername={p.profile.username} initialIsFollowing={p.following} initialIsFollowed={p.followsYou} />
                  <button type="button" onClick={message} disabled={opening} className="ds-icon-btn ds-icon-btn-filled" aria-label={`Message ${name}`} title="Message">
                    {opening ? <Loader2 size={18} className="animate-spin" /> : <MessageCircle size={18} strokeWidth={1.75} />}
                  </button>
                  <button type="button" onClick={share} className="ds-icon-btn ds-icon-btn-filled" aria-label="Copy link to profile" title={copied ? "Link copied" : "Copy link"}>
                    {copied ? <Check size={18} strokeWidth={2} className="text-[#8FB4FF]" /> : <MoreHorizontal size={18} strokeWidth={1.75} />}
                  </button>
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
          {role && <p className="mt-3 text-[15px] font-semibold text-white">{role}</p>}
          {p.about.bio && <p className="mt-1.5 max-w-2xl whitespace-pre-line text-[15px] leading-6 text-white/75">{p.about.bio}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span>
              <b className="font-semibold text-white">{fmt(p.followers)}</b> <span className="text-white/55">followers</span>
            </span>
            <span>
              <b className="font-semibold text-white">{fmt(p.followingCount)}</b> <span className="text-white/55">following</span>
            </span>
            <span>
              <b className="font-semibold text-white">{fmt(p.profile.points || 0)}</b> <span className="text-white/55">NexPoints</span>
            </span>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* ---------- tabs and content ---------- */}
        <section className="flex min-w-0 flex-col gap-4">
          <div className="ds-card px-5 pt-4 md:px-6" role="tablist" aria-label="Profile">
            <div className="ds-utabs scrollbar-none -mb-px gap-4 overflow-x-auto border-0 sm:gap-6">
              {tabs.map((t) => (
                <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id as typeof tab)} className={twMerge("ds-utab mb-0 shrink-0 whitespace-nowrap pb-4", tab === t.id && "ds-utab-active")}>
                  {t.label}
                  {t.count > 0 && <span className="ml-1.5 font-medium text-white/40">{t.count}</span>}
                </button>
              ))}
            </div>
          </div>

          {tab === "projects" ? (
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

        {/* ---------- about ---------- */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start">
          {p.skills.length > 0 && (
            <section className="ds-card ds-card-pad">
              <h2 className="ds-h3 mb-3">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {p.skills.map((s) => (
                  <span key={s} className="ds-chip">
                    {s}
                  </span>
                ))}
              </div>
            </section>
          )}
          {(p.links.length > 0 || joined) && (
            <section className="ds-card ds-card-pad flex flex-col gap-3">
              <h2 className="ds-h3">About</h2>
              {p.links.map((l) => (
                <a key={l.url} href={/^https?:/.test(l.url) ? l.url : `https://${l.url}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-sm text-[#8FB4FF] hover:underline">
                  <Link2 size={16} strokeWidth={1.75} className="shrink-0 text-white/50" />
                  <span className="truncate">{l.name || l.url.replace(/^https?:\/\//, "")}</span>
                </a>
              ))}
              {joined && (
                <p className="flex items-center gap-2.5 text-sm text-white/60">
                  <CalendarDays size={16} strokeWidth={1.75} className="shrink-0 text-white/50" />
                  Joined {joined}
                </p>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function PresenceStatusDot({ status }: { status: string }) {
  if (status === "offline") return null;
  const color = { active: "bg-[#22C55E]", away: "bg-[#F5A524]", dnd: "bg-[#F04848]" }[status];
  return <span className={twMerge("absolute bottom-1.5 right-1.5 size-5 rounded-full border-4 border-[#151515] md:bottom-2 md:right-2 md:size-6", color)} title={status} />;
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
