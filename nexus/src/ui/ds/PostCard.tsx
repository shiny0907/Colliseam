"use client";
// The one post card used everywhere: Community, Explore, profiles and project feeds.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ReactTimeago from "react-timeago";
import { toast } from "sonner";
import { ArrowBigUp, ArrowRight, Bookmark, EyeOff, Flag, Forward, Link2, MessageSquare, Pencil, Pin, Trash2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { togglePostLike, togglePostBookmark } from "@/lib/api/posts/interactions";
import { deletePost } from "@/lib/api/posts/post";
import { useProfile, useUser } from "@/lib/store/zustand/user";
import { Avatar, Tag, avatarUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import Menu, { type MenuItem } from "@/ui/ds/Menu";
import UserHoverCard from "@/ui/ds/UserHoverCard";
import PhotoGrid from "@/ui/ds/PhotoGrid";
import PostBody, { Markdown, toParts } from "@/ui/ds/PostBody";
import { tagHref } from "@/lib/search";

export const postHref = (id: string) => `/post/${encodeURIComponent(id)}`;

export type PostCardData = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt?: string | null; // shows "Edited" when it is later than createdAt
  author: { username: string; fullName?: string | null; avatar?: string | null };
  blocks?: { id?: string; type: "text" | "image"; content: string; position?: number }[];
  body?: string;
  images?: string[];
  type?: string | null;
  tags?: string[];
  likeCount?: number;
  commentCount?: number;
  shareCount?: number;
  liked?: boolean;
  bookmarked?: boolean;
};

const fmt = (n?: number) => (n ? (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : n.toLocaleString()) : "0");

// In feeds: a preview (title, the first text, the first row of photos) and "Read all" when there is more.
// On the post page (full): everything in the order it was written.
const REPORT_REASONS = ["Spam or self-promotion", "Harassment or hate", "Misleading or off-topic", "Something else"] as const;

// Posts you hid or reported stay out of your feeds (kept in this browser)
const HIDDEN_KEY = "colliseam:hidden-posts";
const readHidden = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(HIDDEN_KEY) || "[]");
  } catch {
    return [];
  }
};
const writeHidden = (id: string, on: boolean) => {
  const set = new Set(readHidden());
  if (on) set.add(id);
  else set.delete(id);
  localStorage.setItem(HIDDEN_KEY, JSON.stringify([...set].slice(-500)));
};

// copy a post's link (or open the phone's share sheet)
export async function sharePost(id: string, title: string) {
  const url = `${window.location.origin}${postHref(id)}`;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch {
      return; // closed the share sheet
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  } catch {
    toast.error("Could not copy the link");
  }
}

type Props = {
  post: PostCardData;
  className?: string;
  full?: boolean;
  onRemoved?: () => void;
  pinned?: boolean; // shows "Pinned" on top
  extra?: MenuItem[]; // more for the … menu, such as what a project's admins can do with it
};

export default function PostCard({ post, className, full = false, onRemoved, pinned = false, extra = [] }: Props) {
  const router = useRouter();
  const { user } = useUser();
  const { profile } = useProfile();
  const mine = !!profile?.username && profile.username === post.author.username;
  const [hidden, setHidden] = useState<false | "hidden" | "reported">(false);
  const [gone, setGone] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [liked, setLiked] = useState(!!post.liked);
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [bookmarked, setBookmarked] = useState(!!post.bookmarked);
  const [busy, setBusy] = useState(false);
  const href = postHref(post.id);

  // a post you hid earlier stays gone in feeds; the post page still opens it
  useEffect(() => {
    if (!full && readHidden().includes(post.id)) setGone(true);
  }, [full, post.id]);
  const hide = (how: false | "hidden" | "reported") => {
    setHidden(how);
    writeHidden(post.id, !!how);
  };

  const blocks = post.blocks?.length ? post.blocks : post.body ? [{ type: "text" as const, content: post.body, position: 0 }] : [];
  const parts = toParts(blocks, post.images || []);
  // preview: the first text and the first photo row, in their order
  const firstText = parts.find((p) => p.kind === "text") as { kind: "text"; text: string } | undefined;
  const firstPhotos = parts.find((p) => p.kind === "photos") as { kind: "photos"; photos: string[] } | undefined;
  const longText = !!firstText && (firstText.text.length > 280 || firstText.text.split("\n").length > 4);
  const hasMore = parts.length > Number(!!firstText) + Number(!!firstPhotos) || longText;
  const preview = parts.filter((p) => p === firstText || p === firstPhotos);

  // the whole card opens the post, except its links, buttons and photos
  const openPost = (e: React.MouseEvent) => {
    if (full) return;
    const t = e.target as HTMLElement;
    if (t.closest("a, button, input, textarea, [role=dialog]") || window.getSelection()?.toString()) return;
    router.push(href);
  };

  const like = async () => {
    if (!user || busy) return;
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => (next ? c + 1 : Math.max(0, c - 1)));
    setBusy(true);
    try {
      const r = await togglePostLike(post.id, user.id, next);
      if (!r.success) {
        setLiked(!next);
        setLikeCount((c) => (next ? Math.max(0, c - 1) : c + 1));
      } else if (typeof r.likeCount === "number") setLikeCount(r.likeCount);
    } catch {
      setLiked(!next);
    } finally {
      setBusy(false);
    }
  };
  const save = async () => {
    if (!user) return;
    const next = !bookmarked;
    setBookmarked(next);
    try {
      const r = await togglePostBookmark(post.id, user.id, next);
      if (!r.success) setBookmarked(!next);
    } catch {
      setBookmarked(!next);
    }
  };

  const profileHref = `/profile/${post.author.username}`;
  const name = post.author.fullName || post.author.username;
  const edited = !!post.updatedAt && new Date(post.updatedAt).getTime() - new Date(post.createdAt).getTime() > 60_000;

  const remove = async () => {
    if (!user || deleting) return;
    setDeleting(true);
    const ok = await deletePost(post.id, user.id).catch(() => false);
    setDeleting(false);
    if (!ok) return void toast.error("Could not delete the post. Please try again.");
    setConfirmDelete(false);
    toast.success("Post deleted");
    if (full) router.push("/community");
    else (setGone(true), onRemoved?.());
  };

  const menu = mine
    ? [
        { label: "Copy link", icon: Link2, onSelect: () => sharePost(post.id, post.title) },
        { label: "Edit post", icon: Pencil, href: `${href}?edit=1` },
        "separator" as const,
        ...extra,
        !!extra.length && ("separator" as const),
        { label: "Delete post", icon: Trash2, danger: true, onSelect: () => setConfirmDelete(true) },
      ]
    : [
        { label: "Copy link", icon: Link2, onSelect: () => sharePost(post.id, post.title) },
        !full && { label: "Not interested", hint: "Show fewer posts like this", icon: EyeOff, onSelect: () => hide("hidden") },
        "separator" as const,
        { label: "Report post", icon: Flag, onSelect: () => setReporting(true) },
        !!extra.length && ("separator" as const),
        ...extra,
      ];

  if (gone) return null;
  if (hidden)
    return (
      <div className={twMerge("ds-card flex items-center justify-between gap-4 px-5 py-4", className)}>
        <p className="text-sm text-white/70">{hidden === "reported" ? "Thanks for reporting. We'll take a look, and you won't see this post again." : "Post hidden. You'll see fewer posts like this."}</p>
        {hidden === "hidden" && (
          <button type="button" onClick={() => hide(false)} className="ds-btn ds-btn-outline ds-btn-sm shrink-0">
            Undo
          </button>
        )}
      </div>
    );

  return (
    <>
      <article onClick={openPost} className={twMerge("ds-card ds-card-pad flex flex-col gap-4", !full && "cursor-pointer transition-colors hover:border-[#3D3D3D]", className)}>
        {pinned && (
          <p className="-mb-1 flex items-center gap-1.5 text-xs font-semibold text-white/60">
            <Pin size={14} strokeWidth={1.75} /> Pinned
          </p>
        )}
        {/* Author */}
        <header className="flex items-start gap-3">
          <UserHoverCard username={post.author.username} className="shrink-0">
            <Link href={profileHref}>
              <Avatar src={avatarUrl(post.author.avatar)} alt={name} size="lg" />
            </Link>
          </UserHoverCard>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <UserHoverCard username={post.author.username}>
                <Link href={profileHref} className="truncate text-base font-semibold text-white hover:underline">
                  {name}
                </Link>
              </UserHoverCard>
              {post.type && <span className="ds-chip">{post.type}</span>}
            </div>
            <p className="ds-meta truncate">
              @{post.author.username} · <ReactTimeago date={post.createdAt} />
              {edited && (
                <span title={`Edited ${new Date(post.updatedAt!).toLocaleString()}`}> · Edited</span>
              )}
            </p>
          </div>
          <Menu items={menu} label="Post options" triggerClassName="-mr-1 -mt-1" />
        </header>

        {/* Content */}
        {full ? (
          <>
            <h1 className="ds-h1">{post.title}</h1>
            <PostBody parts={parts} />
          </>
        ) : (
          <>
            <h3 className="ds-h2">
              <Link href={href} className="hover:underline">
                {post.title}
              </Link>
            </h3>
            {preview.map((p, i) =>
              p.kind === "text" ? (
                <Markdown key={i} text={p.text} className={longText ? "max-h-[6.25rem] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" : ""} />
              ) : (
                <PhotoGrid key={i} photos={p.photos} />
              ),
            )}
            {hasMore && (
              <Link href={href} className="ds-btn ds-btn-outline ds-btn-block">
                Read all
                <ArrowRight size={16} strokeWidth={2} />
              </Link>
            )}
          </>
        )}

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <Tag key={t} href={tagHref(t)}>
                {t}
              </Tag>
            ))}
          </div>
        )}

        {/* Actions */}
        <footer className="flex items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2">
            <button onClick={like} disabled={!user} className={twMerge("ds-action", liked && "ds-action-active")} aria-pressed={liked} aria-label="Upvote">
              <ArrowBigUp size={20} strokeWidth={1.75} className={liked ? "fill-[#8FB4FF]" : ""} />
              {fmt(likeCount)}
            </button>
            <Link href={`${href}#replies`} onClick={(e) => full && (e.preventDefault(), document.getElementById("reply-box")?.focus())} className="ds-action" aria-label="Replies">
              <MessageSquare size={18} strokeWidth={1.75} />
              {fmt(post.commentCount)}
            </Link>
            <button type="button" onClick={() => sharePost(post.id, post.title)} className="ds-action" aria-label="Share" title="Copy link">
              <Forward size={18} strokeWidth={1.75} />
              {post.shareCount ? fmt(post.shareCount) : "Share"}
            </button>
          </div>
          <button onClick={save} disabled={!user} className={twMerge("ds-icon-btn ds-icon-btn-filled", bookmarked && "text-[#8FB4FF]")} aria-pressed={bookmarked} aria-label="Save">
            <Bookmark size={18} strokeWidth={1.75} className={bookmarked ? "fill-[#8FB4FF]" : ""} />
          </button>
        </footer>
      </article>

      <Dialog
        open={confirmDelete}
        onClose={() => !deleting && setConfirmDelete(false)}
        title="Delete this post?"
        footer={
          <>
            <button type="button" onClick={() => setConfirmDelete(false)} disabled={deleting} className="ds-btn ds-btn-tertiary">
              Keep it
            </button>
            <button type="button" onClick={remove} disabled={deleting} className="ds-btn ds-btn-danger min-w-[96px]">
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </>
        }
      >
        &ldquo;{post.title}&rdquo; and its replies will be gone for good. This can&apos;t be undone.
      </Dialog>

      <Dialog
        open={reporting}
        onClose={() => setReporting(false)}
        title="Report this post"
        footer={
          <>
            <button type="button" onClick={() => setReporting(false)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                setReporting(false);
                hide("reported");
              }}
              className="ds-btn ds-btn-primary"
            >
              Report
            </button>
          </>
        }
      >
        <p className="mb-3">What&apos;s wrong with it? {name} won&apos;t see who reported it.</p>
        <div role="radiogroup" aria-label="Reason" className="flex flex-col gap-1.5">
          {REPORT_REASONS.map((r) => (
            <label
              key={r}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                reason === r ? "border-[#4178E6]/60 bg-[#4178E6]/10 text-white" : "border-blackLighter text-white/80 hover:border-white/20 hover:bg-blackLight"
              }`}
            >
              <input type="radio" name="report-reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="ds-radio" />
              {r}
            </label>
          ))}
        </div>
      </Dialog>
    </>
  );
}
