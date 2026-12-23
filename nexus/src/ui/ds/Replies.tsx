"use client";
// Replies under a post, on the post page (no pop-up). A box at the top replies to the post;
// "Reply" on any reply opens a box right under it. Threads: replies to a reply sit under it with a line.
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ReactTimeago from "react-timeago";
import { toast } from "sonner";
import { Flag, Link2, Loader2, MessageSquare, Pencil, Trash2 } from "lucide-react";
import { twMerge } from "tailwind-merge";
import { useProfile, useUser } from "@/lib/store/zustand/user";
import { createComment, deleteComment, getPostComments, updateComment, type Comment } from "@/lib/api/posts/comments-client";
import { Avatar, avatarUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import Menu from "@/ui/ds/Menu";
import UserHoverCard from "@/ui/ds/UserHoverCard";
import { useTextareaMentions, withMentions } from "@/ui/ds/Mentions";
import { notifyMentions } from "@/lib/social";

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
  const { profile: me } = useProfile() as any;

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

  // a link to one reply (#reply-<id>) scrolls to it and lights it up once
  const jumped = useRef(false);
  useEffect(() => {
    if (!list || jumped.current) return;
    const m = window.location.hash.match(/^#reply-(.+)$/);
    if (!m) return;
    jumped.current = true;
    const id = decodeURIComponent(m[1]);
    setTimeout(() => {
      document.getElementById(`reply-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setFresh(id);
    }, 80);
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
    if (me?.id) notifyMentions(text, { id: me.id, username: me.username, avatar_url: me.avatar_url }, `a reply on ${postAuthor}'s post`, `/post/${postId}#reply-${saved.id}`).catch(() => 0);
    return true;
  };

  const drop = async (c: Comment) => {
    const before = list;
    setList((l) => remove(l || [], c.id));
    if (!(await deleteComment(c.id))) {
      setList(before);
      setError("That reply could not be deleted.");
    } else toast.success("Reply deleted");
  };

  const edit = async (c: Comment, text: string) => {
    if (text === c.content) return true;
    const ok = await updateComment(c.id, text);
    if (!ok) return (toast.error("Your change did not save. Please try again."), false);
    setList((l) => swap(l || [], c.id, { ...c, content: text, edited: true } as Comment));
    return true;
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
            <ReplyItem key={c.id} postId={postId} reply={c} replyingTo={replyingTo} setReplyingTo={setReplyingTo} onSend={send} onDelete={drop} onEdit={edit} fresh={fresh} />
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
  postId,
  reply,
  replyingTo,
  setReplyingTo,
  onSend,
  onDelete,
  onEdit,
  fresh,
}: {
  postId: string;
  reply: Comment;
  replyingTo: Comment | null;
  setReplyingTo: (c: Comment | null) => void;
  onSend: (text: string, parent: Comment | null) => Promise<boolean>;
  onDelete: (c: Comment) => void;
  onEdit: (c: Comment, text: string) => Promise<boolean>;
  fresh: string | null;
}) {
  const { user } = useUser();
  const { profile } = useProfile() as any;
  const [asking, setAsking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [reported, setReported] = useState(false);
  const pending = reply.id.startsWith("temp-");
  const mine = pending || (!!user && reply.user_id === user.id);
  const author = reply.author || (mine ? { username: profile?.username, full_name: profile?.full_name, avatar_url: profile?.avatar_url } : undefined);
  const name = author?.full_name || author?.username || "Someone";
  const kids = reply.replies || [];
  const open = replyingTo?.id === reply.id;
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${encodeURIComponent(postId)}#reply-${reply.id}`);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  };
  const menu = mine
    ? [
        { label: "Copy link", icon: Link2, onSelect: copyLink },
        { label: "Edit reply", icon: Pencil, onSelect: () => (setReplyingTo(null), setEditing(true)) },
        "separator" as const,
        { label: "Delete reply", icon: Trash2, danger: true, onSelect: () => setAsking(true) },
      ]
    : [
        { label: "Copy link", icon: Link2, onSelect: copyLink },
        "separator" as const,
        {
          label: "Report reply",
          icon: Flag,
          onSelect: () => (setReported(true), toast.success("Thanks for reporting. We'll take a look.")),
        },
      ];

  return (
    <li className={twMerge("py-3", fresh === reply.id && "ds-flash rounded-xl")} id={`reply-${reply.id}`}>
      <div className="flex gap-3">
        <div className="flex flex-col items-center">
          <UserHoverCard username={author?.username || ""} className="shrink-0">
            <Link href={`/profile/${author?.username || ""}`} className="shrink-0">
              <Avatar src={avatarUrl(author?.avatar_url)} alt={name} size="md" />
            </Link>
          </UserHoverCard>
          {/* the thread line down to the replies under this one */}
          {(kids.length > 0 || open) && <span className="mt-2 w-0.5 flex-1 rounded-full bg-blackLighter" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <p className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 text-sm">
              <UserHoverCard username={author?.username || ""}>
                <Link href={`/profile/${author?.username || ""}`} className="truncate font-semibold text-white hover:underline">
                  {name}
                </Link>
              </UserHoverCard>
              <span className="text-white/45">
                {pending ? "Posting..." : <ReactTimeago date={reply.created_at} />}
                {(reply as Comment & { edited?: boolean }).edited && " · Edited"}
              </span>
            </p>
            {!pending && !editing && !reported && <Menu items={menu} label="Reply options" width={200} triggerClassName="ds-icon-btn-sm -my-1 -mr-1.5" />}
          </div>
          {reported ? (
            <p className="mt-0.5 text-sm text-white/50">You reported this reply. You won&apos;t see it again.</p>
          ) : editing ? (
            <div className="mt-2">
              <ReplyBox
                autoFocus
                compact
                initial={reply.content}
                submitLabel="Save"
                placeholder="Edit your reply..."
                onSend={async (t) => {
                  const ok = await onEdit(reply, t);
                  if (ok) setEditing(false);
                  return ok;
                }}
                onCancel={() => setEditing(false)}
              />
            </div>
          ) : (
            <p className="mt-0.5 whitespace-pre-wrap break-words text-[15px] leading-6 text-white/90">{withMentions(reply.content)}</p>
          )}
          {!pending && !editing && !reported && (
            <div className="-ml-2 mt-1 flex items-center gap-1">
              <button type="button" onClick={() => setReplyingTo(open ? null : reply)} className={twMerge("rounded-full px-2 py-1 text-sm font-semibold text-white/55 transition-colors hover:bg-blackLight hover:text-white", open && "text-white")}>
                Reply
              </button>
            </div>
          )}
          <Dialog
            open={asking}
            onClose={() => setAsking(false)}
            title="Delete this reply?"
            footer={
              <>
                <button type="button" onClick={() => setAsking(false)} className="ds-btn ds-btn-tertiary">
                  Keep it
                </button>
                <button type="button" onClick={() => (setAsking(false), onDelete(reply))} className="ds-btn ds-btn-danger">
                  Delete
                </button>
              </>
            }
          >
            {kids.length ? `It will be gone for good, with the ${count(kids)} ${count(kids) === 1 ? "reply" : "replies"} under it.` : "It will be gone for good. This can't be undone."}
          </Dialog>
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
            <ReplyItem key={k.id} postId={postId} reply={k} replyingTo={replyingTo} setReplyingTo={setReplyingTo} onSend={onSend} onDelete={onDelete} onEdit={onEdit} fresh={fresh} />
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
  initial = "",
  submitLabel = "Reply",
}: {
  initial?: string;
  submitLabel?: string;
  id?: string;
  placeholder: string;
  onSend: (text: string) => Promise<boolean>;
  onCancel?: () => void;
  autoFocus?: boolean;
  compact?: boolean;
}) {
  const { user } = useUser();
  const { profile } = useProfile() as any;
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const ready = !!text.trim() && !busy;
  const mentions = useTextareaMentions(text, setText, ref);

  useEffect(() => {
    if (!autoFocus || !ref.current) return;
    ref.current.focus();
    ref.current.setSelectionRange(ref.current.value.length, ref.current.value.length);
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
          onSelect={mentions.onSelect}
          onBlur={mentions.onBlur}
          onKeyDown={(e) => {
            if (mentions.onKeyDown(e)) return;
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) (e.preventDefault(), submit());
            if (e.key === "Escape" && onCancel) (e.preventDefault(), onCancel());
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className={twMerge("scroll block w-full resize-none overflow-hidden bg-transparent py-2 text-[15px] leading-6 text-white outline-none placeholder:text-white/40", compact && "rounded-xl border border-blackLighter bg-blackLight px-3")}
        />
        {mentions.menu}
        {(text || compact) && (
          <div className="mt-2 flex items-center justify-end gap-2">
            <span className="mr-auto hidden text-xs text-white/40 sm:inline">Ctrl + Enter to {submitLabel === "Save" ? "save" : "send"}</span>
            {onCancel && (
              <button type="button" onClick={onCancel} className="ds-btn ds-btn-ghost">
                Cancel
              </button>
            )}
            <button type="button" onClick={submit} disabled={!ready} className={twMerge("ds-btn min-w-[84px]", ready ? "ds-btn-primary" : "cursor-default bg-[#262626] text-[#737373] hover:bg-[#262626]")}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : submitLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
