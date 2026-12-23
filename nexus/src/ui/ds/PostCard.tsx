"use client";
// The one post card used everywhere: Community, Explore, profiles and project feeds.
import Link from "next/link";
import { useState } from "react";
import ReactTimeago from "react-timeago";
import { ArrowBigUp, Bookmark, MessageSquare, Forward, MoreHorizontal } from "lucide-react";
import { Modal, ModalContent, useDisclosure } from "@heroui/react";
import { twMerge } from "tailwind-merge";
import { togglePostLike, togglePostBookmark } from "@/lib/api/posts/interactions";
import { useUser } from "@/lib/store/zustand/user";
import CommentsModal from "@/app/(main)/community/components/comments/CommentsModal";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Avatar, Tag, avatarUrl } from "@/ui/ds";
import PhotoGrid from "@/ui/ds/PhotoGrid";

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

export default function PostCard({ post, className }: { post: PostCardData; className?: string }) {
  const { user } = useUser();
  const [liked, setLiked] = useState(!!post.liked);
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [bookmarked, setBookmarked] = useState(!!post.bookmarked);
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const blocks = [...(post.blocks?.length ? post.blocks : post.body ? [{ type: "text" as const, content: post.body, position: 0 }] : [])].sort(
    (a, b) => (a.position || 0) - (b.position || 0),
  );
  const text = blocks.filter((b) => b.type === "text").map((b) => b.content).join("\n\n");
  const images = [...blocks.filter((b) => b.type === "image").map((b) => b.content), ...(post.images || [])];
  const long = text.length > 320 || text.split("\n").length > 5;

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
      <article className={twMerge("ds-card ds-card-pad flex flex-col gap-4", className)}>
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
        <div className="flex flex-col gap-2">
          <h3 className="ds-h2">{post.title}</h3>
          {text && (
            <div
              className={twMerge(
                "ds-md ds-body break-words",
                !expanded && long && "max-h-[7.5rem] overflow-hidden [mask-image:linear-gradient(to_bottom,#000_60%,transparent)]",
              )}
            >
              {/* posts are Markdown: bold, italic, strikethrough, code and links (no raw HTML) */}
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                allowedElements={["p", "strong", "em", "del", "code", "a", "br"]}
                unwrapDisallowed
                components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}
              >
                {text}
              </ReactMarkdown>
            </div>
          )}
          {long && (
            <button onClick={() => setExpanded((e) => !e)} className="ds-link self-start text-sm">
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </div>

        <PhotoGrid photos={images} />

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
            <button onClick={onOpen} className="ds-action" aria-label="Comments">
              <MessageSquare size={18} strokeWidth={1.75} />
              {fmt(post.commentCount)}
            </button>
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

      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        size="2xl"
        hideCloseButton
        isDismissable={false}
        scrollBehavior="inside"
        classNames={{ backdrop: "bg-black/60 backdrop-blur-sm", base: "bg-transparent shadow-none" }}
      >
        <ModalContent>{(onClose) => <CommentsModal onClose={onClose} postId={post.id} />}</ModalContent>
      </Modal>
    </>
  );
}
