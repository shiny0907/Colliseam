"use client";
// Announcements: news for the whole team, newest first. The owner and admins can post them;
// whoever posted one (or an admin) can edit or delete it.
import { useState } from "react";
import { toast } from "sonner";
import { formatDistanceToNowStrict } from "date-fns";
import { Copy, Megaphone, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import type { Member } from "@/lib/workspace";
import { Avatar, avatarUrl, EmptyState } from "@/ui/ds";
import Menu from "@/ui/ds/Menu";
import Dialog from "@/ui/ds/Dialog";
import { can } from "@/lib/projectRoles";
import UserHoverCard from "@/ui/ds/UserHoverCard";

type Post = { id: string; user_id: string; content: string; created_at: string };
const ago = (d: string) => (Date.now() - +new Date(d) < 60_000 ? "just now" : formatDistanceToNowStrict(new Date(d), { addSuffix: true }));
const ROLE = { owner: "Owner", admin: "Admin", member: "" } as const;
const MAX = 1000;

export default function Announcements({ projectId, items, members }: { projectId: number; items: Post[]; members: Member[] }) {
  const supabase = createClient();
  const me = useUser((s) => s.user);
  const [posts, setPosts] = useState(() => [...items].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)));
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [draft, setDraft] = useState("");
  const [deleting, setDeleting] = useState<Post | null>(null);
  const M = new Map(members.map((m) => [m.id, m]));
  const canPost = can(members.find((m) => m.id === me?.id)?.roleInfo, "announcements");

  const post = async () => {
    const content = text.trim();
    if (!content || busy || !me?.id) return;
    setBusy(true);
    const { data, error } = await supabase.from("announcements").insert({ project_id: projectId, user_id: me.id, content, created_at: new Date().toISOString() } as any).select().single();
    setBusy(false);
    if (error || !data) return toast.error("Couldn't post it. Try again.");
    setPosts((p) => [data as Post, ...p]);
    setText("");
  };

  const save = async () => {
    const p = editing!;
    const content = draft.trim();
    if (!content) return;
    setEditing(null);
    setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, content } : x)));
    const { error } = await supabase.from("announcements").update({ content } as any).eq("id", p.id);
    if (error) toast.error("Couldn't save the change");
  };

  const remove = async () => {
    const p = deleting!;
    setDeleting(null);
    setPosts((ps) => ps.filter((x) => x.id !== p.id));
    const { error } = await supabase.from("announcements").delete().eq("id", p.id);
    if (error) toast.error("Couldn't delete it");
    else toast("Announcement deleted");
  };

  return (
    <div className="scroll min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 py-6 md:px-6">
        {canPost && (
          <div className="ds-card ds-card-pad flex flex-col gap-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX))}
              onKeyDown={(e) => e.key === "Enter" && (e.ctrlKey || e.metaKey) && post()}
              rows={3}
              placeholder="Share news with the whole team"
              aria-label="New announcement"
              className="ds-textarea"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-white/40">Everyone on the team gets this. {text.length > MAX - 100 && `${MAX - text.length} left`}</span>
              <button type="button" onClick={post} disabled={!text.trim() || busy} className="ds-btn ds-btn-primary">
                {busy ? "Posting…" : "Post"}
              </button>
            </div>
          </div>
        )}

        {posts.length ? (
          posts.map((p) => {
            const who = M.get(p.user_id);
            const mine = p.user_id === me?.id;
            const role = who ? ROLE[who.role] : "";
            return (
              <article key={p.id} className="ds-card ds-card-pad flex flex-col gap-3">
                <header className="flex items-center gap-3">
                  <Avatar src={avatarUrl(who?.avatar_url)} size="md" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="flex min-w-0 items-center gap-2">
                      {who ? (
                        <UserHoverCard username={who.username}>
                          <a href={`/profile/${who.username}`} className="truncate text-sm font-semibold text-white hover:underline">
                            {who.full_name || who.username}
                          </a>
                        </UserHoverCard>
                      ) : (
                        <span className="text-sm font-semibold text-white">Former member</span>
                      )}
                      {role && <span className="ds-chip">{role}</span>}
                    </span>
                    <span className="text-xs text-white/50" title={new Date(p.created_at).toLocaleString()}>
                      {ago(p.created_at)}
                    </span>
                  </div>
                  <Menu
                    label="Announcement options"
                    items={[
                      {
                        label: "Copy text",
                        icon: Copy,
                        onSelect: () => {
                          navigator.clipboard?.writeText(p.content);
                          toast.success("Copied");
                        },
                      },
                      mine && "separator",
                      mine && { label: "Edit", icon: Pencil, onSelect: () => (setDraft(p.content), setEditing(p)) },
                      (mine || canPost) && { label: "Delete", icon: Trash2, danger: true, onSelect: () => setDeleting(p) },
                    ]}
                  />
                </header>
                <p className="whitespace-pre-wrap break-words text-[15px] leading-6 text-white/85">{p.content}</p>
              </article>
            );
          })
        ) : (
          <div className="pt-10">
            <EmptyState
              icon={<Megaphone size={22} strokeWidth={1.75} />}
              title="No announcements yet"
              body={canPost ? "Post news, deadlines or wins the whole team should see." : "The owner and admins post news for the team here."}
            />
          </div>
        )}
      </div>

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title="Edit announcement"
        width={560}
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={save} disabled={!draft.trim() || draft.trim() === editing?.content} className="ds-btn ds-btn-primary">
              Save
            </button>
          </>
        }
      >
        <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value.slice(0, MAX))} rows={5} className="ds-textarea" aria-label="Announcement" />
      </Dialog>
      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete this announcement?"
        footer={
          <>
            <button type="button" onClick={() => setDeleting(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={remove} className="ds-btn ds-btn-danger">
              Delete
            </button>
          </>
        }
      >
        <p className="ds-meta">It disappears for the whole team. This can&apos;t be undone.</p>
      </Dialog>
    </div>
  );
}
