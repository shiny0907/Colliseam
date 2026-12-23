"use client";
// The Community composer. It is laid out exactly like a finished post (see ui/ds/PostCard),
// so what you write sits where it will show: name and post type on top, a bold title,
// the body, blue tags, then the bottom row.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Hash, Plus, X } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { PostInput, ContentBlock } from "@/ui/standards/Inputs";
import { avatarUrl } from "@/ui/ds";
import { createPost } from "@/lib/api/posts/post";

const TYPES = ["Discussion", "Tips & Tricks", "Critique Help", "Showcase", "Question"];

export default function QuickPost({
  user_id,
  username,
  avatar_url,
  full_name,
}: {
  user_id: string;
  username: string;
  avatar_url: string;
  full_name?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState(TYPES[0]);
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [isTagInputVisible, setIsTagInputVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ready = title.trim().length > 0 && tags.length > 0;

  const addTag = () => {
    const t = tagInput.trim().replace(/^#/, "");
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput("");
  };

  const reset = () => {
    setTitle("");
    setContentBlocks([]);
    setTags([]);
    setTagInput("");
    setIsTagInputVisible(false);
    setError(null);
    setOpen(false);
  };

  const handleSubmit = async () => {
    if (!title.trim()) return setError("Give your post a title.");
    if (!tags.length) return setError("Add at least one tag so people can find it.");
    setIsSubmitting(true);
    setError(null);
    try {
      const blocks = [...contentBlocks]
        .sort((a, b) => a.position - b.position)
        .map((b) => ({ type: b.type, content: b.content, position: b.position }));
      const postId = await createPost({ title: title.trim(), type, userId: user_id, tagIds: tags, contentBlocks: blocks });
      if (!postId) return setError("The post did not go through. Try again.");
      reset();
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Something went wrong while posting.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ds-card ds-card-pad flex flex-col gap-4">
      {/* Author, like the post header */}
      <header className="flex items-start gap-3">
        <img src={avatarUrl(avatar_url)} alt="" className="size-12 shrink-0 rounded-full bg-blackLight object-cover" />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-base font-semibold text-white">{full_name || username}</span>
            {open && (
              <label className="relative inline-flex">
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="ds-chip cursor-pointer appearance-none pr-6 outline-none hover:bg-blackLighter"
                  aria-label="Post type"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t} className="bg-black">
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown size={12} strokeWidth={2} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-white/60" />
              </label>
            )}
          </div>
          <p className="ds-meta truncate">@{username} · {open ? "posting to Community" : "share what you are building"}</p>
        </div>
        {open && (
          <button onClick={reset} className="ds-icon-btn ds-icon-btn-sm -mr-1 -mt-1" aria-label="Discard post" title="Discard">
            <X size={18} />
          </button>
        )}
      </header>

      {/* Title and body, like the post content */}
      <div className="flex flex-col gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setOpen(true)}
          maxLength={140}
          placeholder="Give your post a title"
          className="w-full border-none bg-transparent p-0 text-xl font-semibold leading-7 text-white outline-none placeholder:text-white/35"
          aria-label="Post title"
        />
        {open && (
          <PostInput
            value={contentBlocks}
            onChange={setContentBlocks}
            placeholder="Say more: what you made, what you need help with, links..."
            variant="bare"
            className="w-full"
            maxHeight="320px"
          />
        )}
      </div>

      {open && (
        <div className="flex flex-wrap items-center gap-2">
          {tags.map((tag) => (
            <span key={tag} className="ds-tag pr-1">
              {tag}
              <button onClick={() => setTags(tags.filter((t) => t !== tag))} className="rounded-full p-0.5 hover:bg-primary/30" aria-label={`Remove ${tag}`}>
                <X size={12} strokeWidth={2.5} />
              </button>
            </span>
          ))}
          {isTagInputVisible ? (
            <span className="ds-tag pl-2">
              <Hash size={12} strokeWidth={2} />
              <input
                autoFocus
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag();
                  }
                  if (e.key === "Escape") setIsTagInputVisible(false);
                  if (e.key === "Backspace" && !tagInput && tags.length) setTags(tags.slice(0, -1));
                }}
                onBlur={() => {
                  addTag();
                  setIsTagInputVisible(false);
                }}
                placeholder="tag"
                className="w-20 border-none bg-transparent p-0 text-xs text-[#8FB4FF] outline-none placeholder:text-[#8FB4FF]/50"
              />
            </span>
          ) : (
            <button
              onClick={() => setIsTagInputVisible(true)}
              className="inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-[#8FB4FF]/40 px-2.5 text-xs font-medium text-[#8FB4FF] transition-colors hover:border-[#8FB4FF] hover:bg-primary/10"
            >
              <Plus size={12} strokeWidth={2.5} /> {tags.length ? "Tag" : "Add a tag"}
            </button>
          )}
          {!tags.length && <span className="text-xs text-white/40">At least one</span>}
        </div>
      )}

      {error && <p className="text-sm text-[#FF8080]">{error}</p>}

      {open && (
        <footer className="flex items-center justify-end gap-2 border-t border-blackLighter pt-4">
          <button onClick={reset} className="ds-btn ds-btn-ghost">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={isSubmitting} className={twMerge("ds-btn px-6", ready ? "ds-btn-primary" : "ds-btn-tertiary text-white/50")}>
            {isSubmitting ? "Posting..." : "Post"}
          </button>
        </footer>
      )}
    </div>
  );
}
