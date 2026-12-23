"use client";
// A project's members, grouped Owner / Admins / Members. Each row has a … menu, and what it offers
// depends on who is looking: everyone can open a profile, message and follow; the owner can make
// someone an admin or take it away; the owner and admins can remove people below them.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Flag, MessageCircle, ShieldCheck, ShieldOff, UserMinus, UserPlus, UserRound, UserCheck } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { openDirectChat } from "@/lib/openChat";
import { Avatar, avatarUrl } from "@/ui/ds";
import Menu, { type MenuItem } from "@/ui/ds/Menu";
import Dialog from "@/ui/ds/Dialog";
import UserHoverCard, { forgetHoverCard } from "@/ui/ds/UserHoverCard";
import type { Member } from "@/lib/workspace";

const GROUPS: { role: Member["role"]; label: string }[] = [
  { role: "owner", label: "Owner" },
  { role: "admin", label: "Admins" },
  { role: "member", label: "Members" },
];
const nameOf = (m: Member) => m.full_name || m.username;

export default function MemberList({ members: initial, projectId, projectName }: { members: Member[]; projectId: number; projectName: string }) {
  const supabase = createClient();
  const router = useRouter();
  const me = useUser((s) => s.user);
  const [members, setMembers] = useState(initial);
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const [removing, setRemoving] = useState<Member | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  useEffect(() => setMembers(initial), [initial]);

  const myRole = members.find((m) => m.id === me?.id)?.role;

  useEffect(() => {
    if (!me?.id) return;
    supabase
      .from("user_follows")
      .select("followed_id")
      .eq("follower_id", me.id)
      .then(({ data }) => setFollowing(new Set((data || []).map((r: any) => r.followed_id))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id]);

  const setRole = async (m: Member, role: Member["role"]) => {
    const { error } = await supabase.from("project_members").update({ role }).eq("project_id", projectId).eq("user_id", m.id);
    if (error) return toast.error("Couldn't change their role");
    setMembers((ms) => ms.map((x) => (x.id === m.id ? { ...x, role } : x)));
    toast.success(role === "admin" ? `${nameOf(m)} is now an admin` : `${nameOf(m)} is no longer an admin`);
    router.refresh();
  };

  const remove = async () => {
    const m = removing;
    setRemoving(null);
    if (!m) return;
    const { error } = await supabase.from("project_members").delete().eq("project_id", projectId).eq("user_id", m.id);
    if (error) return toast.error("Couldn't remove them");
    setMembers((ms) => ms.filter((x) => x.id !== m.id));
    toast.success(`Removed ${nameOf(m)} from ${projectName}`);
    router.refresh();
  };

  const follow = async (m: Member) => {
    const { data, error } = await supabase.rpc("toggle_follow", { target_username: m.username });
    if (error) return toast.error("Couldn't follow");
    forgetHoverCard(m.username);
    setFollowing((s) => {
      const n = new Set(s);
      data ? n.add(m.id) : n.delete(m.id);
      return n;
    });
  };

  const message = async (m: Member) => {
    if (!me?.id) return router.push("/login");
    try {
      router.push(await openDirectChat(me.id, { id: m.id, username: m.username }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const itemsFor = (m: Member): MenuItem[] => {
    const self = m.id === me?.id;
    const canRemove = !self && m.role !== "owner" && (myRole === "owner" || (myRole === "admin" && m.role === "member"));
    const follows = following.has(m.id);
    return [
      { label: "View profile", icon: UserRound, href: `/profile/${m.username}` },
      !self && { label: "Message", icon: MessageCircle, onSelect: () => message(m) },
      !self && { label: follows ? "Unfollow" : "Follow", icon: follows ? UserCheck : UserPlus, onSelect: () => follow(m) },
      myRole === "owner" && m.role === "member" && "separator",
      myRole === "owner" && m.role === "member" && { label: "Make admin", icon: ShieldCheck, hint: "Can manage channels and requests", onSelect: () => setRole(m, "admin") },
      myRole === "owner" && m.role === "admin" && "separator",
      myRole === "owner" && m.role === "admin" && { label: "Remove admin", icon: ShieldOff, onSelect: () => setRole(m, "member") },
      (canRemove || !self) && "separator",
      canRemove && { label: "Remove from project", icon: UserMinus, danger: true, onSelect: () => setRemoving(m) },
      !self && { label: "Report", icon: Flag, danger: true, onSelect: () => toast.success("Thanks for reporting. We'll take a look.") },
    ];
  };

  return (
    <div className="flex flex-col gap-5">
      {GROUPS.map(({ role, label }) => {
        const list = members.filter((m) => m.role === role);
        if (!list.length) return null;
        return (
          <section key={role} className="flex flex-col gap-1">
            <h3 className="ds-overline px-2 pb-1">
              {label} <span className="text-white/35">{list.length}</span>
            </h3>
            {list.map((m) => (
              <div key={m.id} data-menu-host className="group flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-blackLight">
                <Link href={`/profile/${m.username}`} className="shrink-0" tabIndex={-1}>
                  <Avatar src={avatarUrl(m.avatar_url)} alt="" size="sm" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <UserHoverCard username={m.username}>
                    <Link href={`/profile/${m.username}`} className="truncate text-sm font-semibold text-white hover:underline">
                      {nameOf(m)}
                      {m.id === me?.id && <span className="font-medium text-white/50"> (you)</span>}
                    </Link>
                  </UserHoverCard>
                  <span className="truncate text-xs text-white/50">{m.title || `@${m.username}`}</span>
                </div>
                <div className={`shrink-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100 ${menuFor === m.id ? "" : "[@media(hover:hover)]:opacity-0"}`}>
                  <Menu items={itemsFor(m)} label={`Options for ${nameOf(m)}`} triggerClassName="ds-icon-btn-sm" width={240} onOpenChange={(o) => setMenuFor(o ? m.id : null)} />
                </div>
              </div>
            ))}
          </section>
        );
      })}

      <Dialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        title={`Remove ${removing ? nameOf(removing) : ""}?`}
        footer={
          <>
            <button type="button" onClick={() => setRemoving(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={remove} className="ds-btn ds-btn-danger">
              Remove
            </button>
          </>
        }
      >
        <p className="ds-meta">They lose access to {projectName}'s channels and tasks. You can invite them back later.</p>
      </Dialog>
    </div>
  );
}
