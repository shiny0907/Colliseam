"use client";
// A discussion channel's threads: search, sort, and a card per thread with who started it, how many
// replies, who's in it and when it last moved. "New discussion" opens a dialog and goes to the thread.
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { formatDistanceToNowStrict } from "date-fns";
import { MessagesSquare, MessageSquare, Plus, Search } from "lucide-react";
import { useUser } from "@/lib/store/zustand/user";
import { Avatar, AvatarStack, avatarUrl, EmptyState } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import Select from "@/ui/ds/Select";
import { slug } from "@/lib/slug";

export type Thread = {
  id: number;
  name: string;
  description: string | null;
  href: string;
  createdAt: string;
  lastAt: string;
  replies: number;
  creator: { name: string; username: string; avatar: string | null } | null;
  people: { name: string; avatar: string | null }[];
};

const SORTS = [
  { value: "active", label: "Latest activity" },
  { value: "new", label: "Newest" },
  { value: "replies", label: "Most replies" },
];
const ago = (d: string) => (Date.now() - +new Date(d) < 60_000 ? "just now" : formatDistanceToNowStrict(new Date(d), { addSuffix: true }));

export default function DiscussionList({
  threads,
  channel,
}: {
  threads: Thread[];
  channel: { id: number; key: string; categoryId: number; projectId: number; base: string };
}) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("active");
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const found = threads.filter((d) => !t || d.name.toLowerCase().includes(t) || d.description?.toLowerCase().includes(t));
    const by = sort === "new" ? (d: Thread) => +new Date(d.createdAt) : sort === "replies" ? (d: Thread) => d.replies : (d: Thread) => +new Date(d.lastAt);
    return [...found].sort((a, b) => by(b) - by(a));
  }, [threads, q, sort]);

  return (
    <div className="scroll min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[880px] flex-col gap-4 px-4 py-5 md:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="ds-search flex-1">
            <Search size={16} strokeWidth={1.75} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search discussions" aria-label="Search discussions" />
          </label>
          <div className="flex gap-3">
            <Select value={sort} onChange={setSort} options={SORTS} label="Sort" className="flex-1 sm:w-[180px] sm:flex-none" />
            <button type="button" onClick={() => setCreating(true)} className="ds-btn ds-btn-primary shrink-0">
              <Plus size={16} /> New discussion
            </button>
          </div>
        </div>

        {list.length ? (
          <div className="flex flex-col gap-3">
            {list.map((d) => (
              <Link key={d.id} href={d.href} className="ds-card ds-card-pad ds-card-hover flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h2 className="ds-h3">{d.name}</h2>
                  {d.description && <p className="line-clamp-2 text-sm leading-6 text-white/70">{d.description}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/50">
                  {d.creator && (
                    <span className="flex min-w-0 items-center gap-2">
                      <Avatar src={avatarUrl(d.creator.avatar)} size="xs" />
                      <span className="truncate">
                        <b className="font-semibold text-white/80">{d.creator.name}</b> started this {ago(d.createdAt)}
                      </span>
                    </span>
                  )}
                  <span className="ml-auto flex items-center gap-4">
                    {d.people.length > 0 && <AvatarStack people={d.people.map((p) => ({ src: avatarUrl(p.avatar), alt: p.name }))} max={4} size="xs" />}
                    <span className="flex items-center gap-1.5">
                      <MessageSquare size={14} strokeWidth={1.75} />
                      {d.replies} {d.replies === 1 ? "reply" : "replies"}
                    </span>
                    {d.replies > 0 && <span className="hidden sm:inline">Last reply {ago(d.lastAt)}</span>}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="pt-10">
            <EmptyState
              icon={<MessagesSquare size={22} strokeWidth={1.75} />}
              title={q ? `No discussions match "${q}"` : "No discussions yet"}
              body={q ? "Try other words." : "Start one for an idea or a decision that needs more room than chat."}
              action={
                !q && (
                  <button type="button" onClick={() => setCreating(true)} className="ds-btn ds-btn-primary">
                    <Plus size={16} /> New discussion
                  </button>
                )
              }
            />
          </div>
        )}
      </div>
      <NewDiscussionDialog open={creating} onClose={() => setCreating(false)} channel={channel} />
    </div>
  );
}

function NewDiscussionDialog({ open, onClose, channel }: { open: boolean; onClose: () => void; channel: { id: number; key: string; categoryId: number; projectId: number; base: string } }) {
  const router = useRouter();
  const me = useUser((s) => s.user);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const ok = title.trim().length >= 3;

  const create = async () => {
    if (!ok || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectID: channel.projectId, discussionName: title.trim(), description: body.trim(), channelID: channel.id, channelUUID: channel.key, categoryID: channel.categoryId, userID: me?.id }),
      });
      if (!res.ok) throw new Error();
      const d = await res.json();
      setTitle("");
      setBody("");
      onClose();
      router.push(`${channel.base}/${slug(d.discussion_name)}?type=discussion&id=${btoa(String(d.chat_relation))}&c=${btoa(String(channel.id))}`);
      router.refresh();
    } catch {
      toast.error("Couldn't start the discussion. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New discussion"
      width={520}
      footer={
        <>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-tertiary">
            Cancel
          </button>
          <button type="button" onClick={create} disabled={!ok || busy} className="ds-btn ds-btn-primary">
            {busy ? "Starting…" : "Start discussion"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4 pb-2">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-white">Title</span>
          <input autoFocus value={title} onChange={(e) => setTitle(e.target.value.slice(0, 80))} placeholder="e.g. Onboarding: 3 steps or 5?" className="ds-input" />
        </label>
        <label className="block">
          <span className="mb-2 flex items-baseline justify-between text-sm font-semibold text-white">
            What do you want to talk about?
            <span className="text-xs font-medium text-white/40">{body.length}/500</span>
          </span>
          <textarea value={body} onChange={(e) => setBody(e.target.value.slice(0, 500))} rows={5} placeholder="Give the team the context: what you tried, what you're unsure about." className="ds-textarea" />
        </label>
      </div>
    </Dialog>
  );
}
