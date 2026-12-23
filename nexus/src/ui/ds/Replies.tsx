"use client";
// Replies under a post, on the post page (no pop-up). A box at the top replies to the post;
// "Reply" on any reply opens a box right under it. Threads: replies to a reply sit under it with a line.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ReactTimeago from "react-timeago";
import { Loader2, MessageSquare } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useProfile, useUser } from "@/lib/store/zustand/user";
import { createComment, deleteComment, getPostComments, type Comment } from "@/lib/api/posts/comments-client";
import { Avatar, avatarUrl } from "@/ui/ds";

const MAX_LEN = 2000;
const count = (list: Comment[]): number => list.reduce((n, c) => n + 1 + count(c.replies || []), 0);

// put a reply under its parent (or at the end), or take one out
function insert(list: Comment[], reply: Comment): Comment[] {
  if (!reply.parent_id) return [...list, reply];
  return list.map((c) => (c.id === reply.parent_id ? { ...c, replies: [...(c.replies || []), reply] } : { ...c, replies: insert(c.replies || [], reply) }));
}
function remove(list: Comment[], id: string): Comment[] {
  return list.filter((c) => c.id !== id).map((c) => ({ ...c, replies: remove(c.replies || [], id) }));
}
function swap(list: Comment[], id: string, next: Comment): Comment[] {
  return list.map((c) => (c.id === id ? { ...next, replies: c.replies } : { ...c, replies: swap(c.replies || [], id, next) }));
}

export default function Replies({ postId, postAuthor, onCount }: { postId: string; postAuthor: string; onCount?: (n: number) => void }) {
  const [list, setList] = useState<Comment[] | null>(null);
  const [error, setError] = useState("");
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    getPostComments(postId).then((c) => live && setList(c));
    return () => {
      live = false;
    };
  }, [postId]);

  useEffect(() => {
    if (list) onCount?.(count(list));
  }, [list]);

  const send = async (text: string, parent: Comment | null) => {
    const temp: Comment = {
      id: `temp-${Date.now()}`,
      content: text,
      created_at: new Date().toISOString(),
      user_id: "",
      post_id: postId,
      parent_id: parent?.id || null,
      reply_level: parent ? Math.min(parent.reply_level + 1, 3) : 0,
      replies: [],
    };
    setList((l) => insert(l || [], temp));
    setReplyingTo(null);
    setError("");
    const saved = await createComment(postId, text, parent?.id || null);
    if (!saved) {
      setList((l) => remove(l || [], temp.id));
      setError("Your reply did not post. Please try again.");
      return false;
    }
    setList((l) => swap(l || [], temp.id, { ...saved, replies: [] }));
    setFresh(saved.id);
    return true;
  };

  const drop = async (c: Comment) => {
    const before = list;
    setList((l) => remove(l || [], c.id));
    if (!(await deleteComment(c.id))) {
      setList(before);
      setError("That reply could not be deleted.");
    }
  };

  const total = list ? count(list) : 0;

  return (
    <section id="replies" className="ds-card scroll-mt-6" aria-label="Replies">
      <div className="flex items-center gap-2 border-b border-blackLighter px-5 py-4 md:px-6">
        <h2 className="ds-h3">Replies</h2>
        {total > 0 && <span className="text-sm font-medium text-white/45">{total}</span>}
      </div>

      <div className="border-b border-blackLighter px-5 py-4 md:px-6">
        <ReplyBox id="reply-box" placeholder={`Reply to ${postAuthor}...`} onSend={(t) => send(t, null)} />
      </div>

      {error && (
        <p role="alert" className="border-b border-blackLighter px-6 py-3 text-sm font-medium text-[#FF8080]">
          {error}
        </p>
      )}

      {list === null ? (
        <div className="flex flex-col gap-5 px-6 py-5">
          {[0, 1].map((i) => (
            <div key={i} className="flex animate-pulse gap-3">
              <span className="size-10 shrink-0 rounded-full bg-blackLight" />
              <span className="flex flex-1 flex-col gap-2 pt-1">
                <span className="h-3 w-32 rounded bg-blackLight" />
                <span className="h-3 w-3/4 rounded bg-blackLight" />
              </span>
            </div>
          ))}
        </div>
      ) : list.length ? (
        <ul className="flex flex-col px-5 py-2 md:px-6">
          {list.map((c) => (
            <ReplyItem key={c.id} reply={c} replyingTo={replyingTo} setReplyingTo={setReplyingTo} onSend={send} onDelete={drop} fresh={fresh} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blackLight text-white/60">
            <MessageSquare className="size-5" strokeWidth={1.75} />
          </span>
          <p className="font-semibold">No replies yet</p>
          <p className="mt-1 text-sm text-white/60">Be the first to reply to {postAuthor}.</p>
        </div>
      )}
    </section>
  );
}

function ReplyItem({
  reply,
  replyingTo,
  setReplyingTo,
  onSend,
  onDelete,
  fresh,
}: {
  reply: Comment;
  replyingTo: Comment | null;
  setReplyingTo: (c: Comment | null) => void;
  onSend: (text: string, parent: Comment | null) => Promise<boolean>;
  onDelete: (c: Comment) => void;
  fresh: string | null;
}) {
  const { user } = useUser();
  const { profile } = useProfile() as any;
  const [asking, setAsking] = useState(false);
  const pending = reply.id.startsWith("temp-");
  const mine = pending || (!!user && reply.user_id === user.id);
  const author = reply.author || (mine ? { username: profile?.username, full_name: profile?.full_name, avatar_url: profile?.avatar_url } : undefined);
  const name = author?.full_name || author?.username || "Someone";
  const kids = reply.replies || [];
  const open = replyingTo?.id === reply.id;

  return (
    <li className={twMerge("py-3", fresh === reply.id && "ds-flash rounded-xl")} id={`reply-${reply.id}`}>
      <div className="flex gap-3">
        <div className="flex flex-col items-center">
          <Link href={`/profile/${author?.username || ""}`} className="shrink-0">
            <Avatar src={avatarUrl(author?.avatar_url)} alt={name} size="md" />
          </Link>
          {/* the thread line down to the replies under this one */}
          {(kids.length > 0 || open) && <span className="mt-2 w-0.5 flex-1 rounded-full bg-blackLighter" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
            <Link href={`/profile/${author?.username || ""}`} className="font-semibold text-white hover:underline">
              {name}
            </Link>
            <span className="text-white/45">{pending ? "Posting..." : <ReactTimeago date={reply.created_at} />}</span>
          </p>
          <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] leading-6 text-white/90">{reply.content}</p>
          {!pending && (
            <div className="-ml-2 mt-1 flex items-center gap-1">
              <button type="button" onClick={() => setReplyingTo(open ? null : reply)} className={twMerge("rounded-full px-2 py-1 text-sm font-semibold text-white/55 transition-colors hover:bg-blackLight hover:text-white", open && "text-white")}>
                Reply
              </button>
              {mine &&
                (asking ? (
                  <span className="flex items-center gap-1 text-sm">
                    <span className="px-1 text-white/60">Delete this reply?</span>
                    <button type="button" onClick={() => onDelete(reply)} className="rounded-full px-2 py-1 font-semibold text-[#FF8080] hover:bg-danger/10">
                      Delete
                    </button>
                    <button type="button" onClick={() => setAsking(false)} className="rounded-full px-2 py-1 font-semibold text-white/55 hover:bg-blackLight hover:text-white">
                      Keep
                    </button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setAsking(true)} className="rounded-full px-2 py-1 text-sm font-semibold text-white/55 transition-colors hover:bg-blackLight hover:text-white">
                    Delete
                  </button>
                ))}
            </div>
          )}
          {open && (
            <div className="mt-2">
              <ReplyBox autoFocus compact placeholder={`Reply to ${name}...`} onSend={(t) => onSend(t, reply)} onCancel={() => setReplyingTo(null)} />
            </div>
          )}
        </div>
      </div>
      {kids.length > 0 && (
        <ul className="ml-5 flex flex-col pl-[30px]">
          {kids.map((k) => (
            <ReplyItem key={k.id} reply={k} replyingTo={replyingTo} setReplyingTo={setReplyingTo} onSend={onSend} onDelete={onDelete} fresh={fresh} />
          ))}
        </ul>
      )}
    </li>
  );
}

// The box you write a reply in: grows as you type, Ctrl/Cmd + Enter sends, Esc cancels
function ReplyBox({
  id,
  placeholder,
  onSend,
  onCancel,
  autoFocus,
  compact,
}: {
  id?: string;
  placeholder: string;
  onSend: (text: string) => Promise<boolean>;
  onCancel?: () => void;
  autoFocus?: boolean;
  compact?: boolean;
}) {
  const { user } = useUser();
  const { profile } = useProfile() as any;
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const ready = !!text.trim() && !busy;

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    const border = el.offsetHeight - el.clientHeight; // count the border, or a scrollbar appears
    const h = el.scrollHeight + border;
    el.style.height = `${Math.min(h, 240)}px`;
    el.style.overflowY = h > 240 ? "auto" : "hidden";
  }, [text]);

  const submit = async () => {
    if (!ready) return;
    setBusy(true);
    const ok = await onSend(text.trim());
    setBusy(false);
    if (ok) setText("");
  };

  if (!user)
    return (
      <p className="text-sm text-white/60">
        <Link href="/login" className="ds-link">
          Log in
        </Link>{" "}
        to reply.
      </p>
    );

  return (
    <div className="flex items-start gap-3">
      {!compact && <Avatar src={avatarUrl(profile?.avatar_url)} alt="" size="md" />}
      <div className="min-w-0 flex-1">
        <textarea
          id={id}
          ref={ref}
          rows={1}
          value={text}
          maxLength={MAX_LEN}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) (e.preventDefault(), submit());
            if (e.key === "Escape" && onCancel) (e.preventDefault(), onCancel());
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className={twMerge("scroll block w-full resize-none overflow-hidden bg-transparent py-2 text-[15px] leading-6 text-white outline-none placeholder:text-white/40", compact && "rounded-xl border border-blackLighter bg-blackLight px-3")}
        />
        {(text || compact) && (
          <div className="mt-2 flex items-center justify-end gap-2">
            <span className="mr-auto hidden text-xs text-white/40 sm:inline">Ctrl + Enter to send</span>
            {onCancel && (
              <button type="button" onClick={onCancel} className="ds-btn ds-btn-ghost">
                Cancel
              </button>
            )}
            <button type="button" onClick={submit} disabled={!ready} className={twMerge("ds-btn min-w-[84px]", ready ? "ds-btn-primary" : "cursor-default bg-[#262626] text-[#737373] hover:bg-[#262626]")}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : "Reply"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
