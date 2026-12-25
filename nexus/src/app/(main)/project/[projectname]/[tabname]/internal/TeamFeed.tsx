"use client";
// Project feed: what the people on this team post on Colliseam, pinned posts first, then newest first.
// People who can manage the feed (the owner, admins, some custom roles) pin posts and take posts out of it. A post
// taken out stays on its author's profile and in Community: it's still theirs. Kept in projects.feed.
import { useEffect, useState } from "react";
import { EyeOff, Newspaper, Pin, PinOff } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { searchPosts } from "@/lib/search";
import { can } from "@/lib/projectRoles";
import type { Member } from "@/lib/workspace";
import PostCard from "@/ui/ds/PostCard";
import Dialog from "@/ui/ds/Dialog";
import { Avatar, avatarUrl, EmptyState } from "@/ui/ds";

type Posts = Awaited<ReturnType<typeof searchPosts>>;
type Feed = { pinned: string[]; removed: string[] };
const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : []) as string[];
const readFeed = (v: any): Feed => ({ pinned: strings(v?.pinned), removed: strings(v?.removed) });
const without = (list: string[], id: string) => list.filter((x) => x !== id);

export default function TeamFeed({ projectId, feed: saved, members }: { projectId: number; feed: unknown; members: Member[] }) {
  const me = useUser((s) => s.user);
  const [posts, setPosts] = useState<Posts | null>(null);
  const [feed, setFeed] = useState(() => readFeed(saved));
  const [restoring, setRestoring] = useState(false);
  const manage = can(members.find((m) => m.id === me?.id)?.roleInfo, "feed");
  const memberIds = members.map((m) => m.id);
  useEffect(() => {
    searchPosts("", [], me?.id, memberIds).then(setPosts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id, memberIds.join()]);

  // shows the change right away, then applies it to the newest saved version (someone else may have changed it too)
  const change = async (how: (f: Feed) => Feed) => {
    const before = feed;
    setFeed(how(feed));
    const projects = () => createClient().from("projects");
    const { data } = await projects().select("*").eq("id", projectId).maybeSingle();
    const { error } = await projects().update({ feed: how(readFeed((data as any)?.feed)) } as any).eq("id", projectId);
    if (!error) return true;
    setFeed(before);
    toast.error("Couldn't change the feed. Try again.");
    return false;
  };
  const pin = async (id: string, on: boolean) => {
    if (await change((f) => ({ ...f, pinned: on ? [id, ...without(f.pinned, id)] : without(f.pinned, id) }))) toast.success(on ? "Pinned to the top of the project feed" : "Unpinned");
  };
  const restore = (id: string) => change((f) => ({ ...f, removed: without(f.removed, id) }));
  const takeOut = async (id: string) => {
    const wasPinned = feed.pinned.includes(id);
    if (!(await change((f) => ({ pinned: without(f.pinned, id), removed: [id, ...without(f.removed, id)] })))) return;
    toast("Removed from the project feed", {
      action: { label: "Undo", onClick: () => change((f) => ({ pinned: wasPinned ? [id, ...without(f.pinned, id)] : f.pinned, removed: without(f.removed, id) })) },
    });
  };

  const inFeed = (posts || []).filter((p) => !feed.removed.includes(p.id));
  const shown = [...feed.pinned.flatMap((id) => inFeed.find((p) => p.id === id) || []), ...inFeed.filter((p) => !feed.pinned.includes(p.id))];
  const removed = feed.removed.flatMap((id) => (posts || []).find((p) => p.id === id) || []);

  return (
    <div className="scroll min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 py-6 md:px-6">
        {manage && !!removed.length && (
          <button type="button" onClick={() => setRestoring(true)} className="ds-btn ds-btn-ghost ds-btn-sm self-end">
            <EyeOff size={16} strokeWidth={1.75} /> {removed.length} removed {removed.length === 1 ? "post" : "posts"}
          </button>
        )}
        {posts === null ? (
          [0, 1, 2].map((i) => <div key={i} className="ds-card h-40 animate-pulse" />)
        ) : shown.length ? (
          shown.map((p) => {
            const pinned = feed.pinned.includes(p.id);
            return (
              <PostCard
                key={p.id}
                post={p}
                pinned={pinned}
                onRemoved={() => setPosts((ps) => ps!.filter((x) => x.id !== p.id))}
                extra={
                  manage
                    ? [
                        { label: pinned ? "Unpin" : "Pin to the top", icon: pinned ? PinOff : Pin, onSelect: () => pin(p.id, !pinned) },
                        { label: "Remove from feed", hint: "It stays on their profile", icon: EyeOff, danger: true, onSelect: () => takeOut(p.id) },
                      ]
                    : []
                }
              />
            );
          })
        ) : (
          <div className="pt-10">
            <EmptyState icon={<Newspaper size={22} strokeWidth={1.75} />} title="Nothing from the team yet" body="When someone on the team posts on Colliseam, it shows up here." />
          </div>
        )}
      </div>

      <Dialog open={restoring && !!removed.length} onClose={() => setRestoring(false)} title="Removed posts" width={480}>
        <p className="mb-3">Only people who manage the feed see this list.</p>
        <ul className="flex flex-col gap-1">
          {removed.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-2">
              <Avatar src={avatarUrl(p.author.avatar)} alt="" size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{p.title}</p>
                <p className="truncate text-xs text-white/50">{p.author.fullName || p.author.username}</p>
              </div>
              <button type="button" onClick={() => restore(p.id)} className="ds-btn ds-btn-tertiary ds-btn-sm">
                Put back
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  );
}
