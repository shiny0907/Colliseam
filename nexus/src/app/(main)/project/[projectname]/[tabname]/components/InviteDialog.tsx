"use client";
// Invite people to a project: search anyone on Colliseam by name or username and send them an
// invite (it lands in their notifications). People already on the team are left out, and people who
// don't take invites from you (Settings > Privacy) say so instead of showing the button.
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, Link2, Search } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { Avatar, avatarUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import { allowed, readPrefs } from "@/lib/prefs";
import { copyInviteLink } from "@/lib/invites";
import { useBlocked } from "@/lib/useBlocked";

type Person = { id: string; username: string; full_name: string | null; avatar_url: string | null; aboutme: any; settings?: unknown };

export default function InviteDialog({
  open,
  onClose,
  projectId,
  project,
}: {
  open: boolean;
  onClose: () => void;
  projectId: number;
  project: string;
}) {
  const me = useUser((s) => s.user);
  const [people, setPeople] = useState<Person[]>([]);
  const [members, setMembers] = useState<Set<string>>(new Set());
  const [invited, setInvited] = useState<Set<string>>(new Set());
  const [fans, setFans] = useState<Set<string>>(new Set()); // people who follow you
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!open) return;
    setQ("");
    const supabase = createClient();
    Promise.all([
      supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, settings").limit(500),
      supabase.from("project_members").select("user_id").eq("project_id", projectId),
      supabase
        .from("user_follows")
        .select("follower_id")
        .eq("followed_id", me?.id || ""),
      supabase.from("projects").select("bannedUsers").eq("id", projectId).maybeSingle(),
    ]).then(([p, m, f, b]) => {
      setPeople((p.data || []) as Person[]);
      // banned people are left out like members are: they can't be invited back until unbanned
      setMembers(new Set([...(m.data || []).map((r: any) => r.user_id), ...(((b.data as any)?.bannedUsers as string[]) || [])]));
      setFans(new Set((f.data || []).map((r: any) => r.follower_id)));
    });
  }, [open, projectId, me?.id]);

  const blocked = useBlocked();
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return people
      .filter((p) => !members.has(p.id) && p.id !== me?.id && !blocked.has(p.id))
      .filter(
        (p) => !t || p.username?.toLowerCase().includes(t) || p.full_name?.toLowerCase().includes(t) || p.aboutme?.title?.toLowerCase().includes(t),
      )
      .slice(0, 30);
  }, [people, members, q, me?.id, blocked]);

  const invite = async (p: Person) => {
    const now = new Date().toISOString();
    const { error } = await createClient()
      .from("notifications")
      .insert({
        type: "project_invite",
        receiver_id: p.id,
        creator_id: me?.id,
        title: "Project invite",
        content: `You're invited to join ${project}`,
        entity_type: "project",
        action_url: `/project/${encodeURIComponent(project)}`,
        is_read: false,
        is_archived: false,
        priority: "medium",
        created_at: now,
        updated_at: now,
      } as any);
    if (error) return toast.error("Couldn't send the invite");
    setInvited((s) => new Set(s).add(p.id));
  };

  const copy = () => copyInviteLink(projectId, project, toast);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Invite people to ${project}`}
      width={480}
      footer={
        <>
          <button type="button" onClick={copy} className="ds-btn ds-btn-tertiary mr-auto">
            <Link2 size={16} /> Copy invite link
          </button>
          <button type="button" onClick={onClose} className="ds-btn ds-btn-primary">
            Done
          </button>
        </>
      }
    >
      <label className="ds-search">
        <Search size={16} strokeWidth={1.75} />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, username or role" aria-label="Search people" />
      </label>
      <div className="-mx-2 mt-3 flex min-h-[240px] flex-col">
        {list.length ? (
          list.map((p) => {
            const sent = invited.has(p.id);
            const takes = allowed(readPrefs(p.settings).invites, fans.has(p.id));
            return (
              <div key={p.id} className="flex items-center gap-3 rounded-xl px-2 py-2">
                <Avatar src={avatarUrl(p.avatar_url)} size="md" />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold text-white">{p.full_name || p.username}</span>
                  <span className="truncate text-xs text-white/50">{p.aboutme?.title || `@${p.username}`}</span>
                </div>
                {!takes ? (
                  <span className="shrink-0 text-xs font-medium text-white/40">Not taking invites</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => invite(p)}
                    disabled={sent}
                    className={sent ? "ds-btn ds-btn-sm ds-btn-tertiary" : "ds-btn ds-btn-sm ds-btn-secondary"}
                  >
                    {sent ? (
                      <>
                        <Check size={15} /> Invited
                      </>
                    ) : (
                      "Invite"
                    )}
                  </button>
                )}
              </div>
            );
          })
        ) : (
          <p className="ds-meta px-2 py-10 text-center">{q ? `No one matches "${q}"` : "Everyone's already on the team."}</p>
        )}
      </div>
    </Dialog>
  );
}
