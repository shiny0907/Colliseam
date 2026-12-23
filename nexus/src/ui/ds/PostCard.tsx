"use client";
// The one post card used everywhere: Community, Explore, profiles and project feeds.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ReactTimeago from "react-timeago";
import { ArrowBigUp, ArrowRight, Bookmark, MessageSquare, Forward, MoreHorizontal } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { togglePostLike, togglePostBookmark } from "@/lib/api/posts/interactions";
import { useUser } from "@/lib/store/zustand/user";
import { Avatar, Tag, avatarUrl } from "@/ui/ds";
import PhotoGrid from "@/ui/ds/PhotoGrid";
import PostBody, { Markdown, toParts } from "@/ui/ds/PostBody";

export const postHref = (id: string) => `/post/${encodeURIComponent(id)}`;

export type PostCardData = {
  id: string;
  title: string;
  createdAt: string;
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
export default function PostCard({ post, className, full = false }: { post: PostCardData; className?: string; full?: boolean }) {
  const router = useRouter();
  const { user } = useUser();
  const [liked, setLiked] = useState(!!post.liked);
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [bookmarked, setBookmarked] = useState(!!post.bookmarked);
  const [busy, setBusy] = useState(false);
  const href = postHref(post.id);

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

  const profile = `/profile/${post.author.username}`;
  const name = post.author.fullName || post.author.username;

  return (
    <>
      <article onClick={openPost} className={twMerge("ds-card ds-card-pad flex flex-col gap-4", !full && "cursor-pointer transition-colors hover:border-[#3D3D3D]", className)}>
        {/* Author */}
        <header className="flex items-start gap-3">
          <Link href={profile} className="shrink-0">
            <Avatar src={avatarUrl(post.author.avatar)} alt={name} size="lg" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <Link href={profile} className="truncate text-base font-semibold text-white hover:underline">
                {name}
              </Link>
              {post.type && <span className="ds-chip">{post.type}</span>}
            </div>
            <p className="ds-meta truncate">
              @{post.author.username} · <ReactTimeago date={post.createdAt} />
            </p>
          </div>
          <button className="ds-icon-btn ds-icon-btn-sm -mr-1 -mt-1" aria-label="More options">
            <MoreHorizontal size={18} />
          </button>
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
              <Tag key={t} href={`/explore?tag=${encodeURIComponent(t)}`}>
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
            <button className="ds-action" aria-label="Share">
              <Forward size={18} strokeWidth={1.75} />
              {fmt(post.shareCount)}
            </button>
          </div>
          <button onClick={save} disabled={!user} className={twMerge("ds-icon-btn ds-icon-btn-filled", bookmarked && "text-[#8FB4FF]")} aria-pressed={bookmarked} aria-label="Save">
            <Bookmark size={18} strokeWidth={1.75} className={bookmarked ? "fill-[#8FB4FF]" : ""} />
          </button>
        </footer>
      </article>
    </>
  );
}
