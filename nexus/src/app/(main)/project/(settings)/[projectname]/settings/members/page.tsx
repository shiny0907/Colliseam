"use client";
// Members: everyone on the project and what they can do. The owner makes people admins; owners and admins
// can remove members, and banning keeps someone from asking to join again.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Ban, MessageCircle, Search, ShieldCheck, ShieldOff, UserMinus, UserPlus, UserRound } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { openDirectChat } from "@/lib/openChat";
import { Avatar, avatarUrl } from "@/ui/ds";
import Dialog from "@/ui/ds/Dialog";
import Menu, { type MenuItem } from "@/ui/ds/Menu";
import { SettingsHeader, SettingsSection } from "@/ui/ds/Settings";
import InviteDialog from "@/app/(main)/project/[projectname]/[tabname]/components/InviteDialog";
import { useProjectSettings } from "../Shell";

type Person = { id: string; username: string; full_name: string | null; avatar_url: string | null };
type Member = Person & { role: string; joined: string };
const nameOf = (p: Person) => p.full_name || p.username;
const ROLE: Record<string, string> = { owner: "Owner", admin: "Admin", member: "Member" };
const since = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function MembersSettings() {
  const router = useRouter();
  const { project, role: myRole, me, setProject } = useProjectSettings();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [banned, setBanned] = useState<Person[]>([]);
  const [q, setQ] = useState("");
  const [inviting, setInviting] = useState(false);
  const [removing, setRemoving] = useState<{ m: Member; ban: boolean } | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: rows } = await supabase.from("project_members").select("user_id, role, created_at").eq("project_id", project.id);
    const bannedIds = (project.bannedUsers || []) as string[];
    const ids = [...((rows as any[]) || []).map((r) => r.user_id), ...bannedIds];
    const { data: people } = ids.length ? await supabase.from("profiles").select("id, username, full_name, avatar_url").in("id", ids) : { data: [] };
    const byId = new Map(((people as any[]) || []).map((p) => [p.id, p as Person]));
    const order: Record<string, number> = { owner: 0, admin: 1 };
    setMembers(
      ((rows as any[]) || [])
        .filter((r) => byId.has(r.user_id))
        .map((r) => ({ ...(byId.get(r.user_id) as Person), role: project.owner === r.user_id ? "owner" : r.role === "admin" ? "admin" : "member", joined: r.created_at }))
        .sort((a, b) => (order[a.role] ?? 2) - (order[b.role] ?? 2) || nameOf(a).localeCompare(nameOf(b))),
    );
    setBanned(bannedIds.map((id) => byId.get(id)).filter(Boolean) as Person[]);
  }, [project]);

  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (members || []).filter((m) => !t || nameOf(m).toLowerCase().includes(t) || m.username.toLowerCase().includes(t));
  }, [members, q]);

  const setRole = async (m: Member, role: "admin" | "member") => {
    const { error } = await createClient().from("project_members").update({ role } as any).eq("project_id", project.id).eq("user_id", m.id);
    if (error) return toast.error("Couldn't change their role");
    setMembers((ms) => ms && ms.map((x) => (x.id === m.id ? { ...x, role } : x)));
    toast.success(role === "admin" ? `${nameOf(m)} is now an admin` : `${nameOf(m)} is a member again`);
  };

  const remove = async () => {
    if (!removing) return;
    const { m, ban } = removing;
    setRemoving(null);
    const supabase = createClient();
    const { error } = await supabase.from("project_members").delete().eq("project_id", project.id).eq("user_id", m.id);
    if (error) return toast.error("Couldn't remove them");
    if (ban) {
      const next = [...new Set([...((project.bannedUsers || []) as string[]), m.id])];
      const { error: e2 } = await supabase.from("projects").update({ bannedUsers: next } as any).eq("id", project.id);
      if (e2) toast.error("Removed, but couldn't ban them");
      else setProject({ ...project, bannedUsers: next });
    }
    setMembers((ms) => ms && ms.filter((x) => x.id !== m.id));
    toast.success(ban ? `Removed and banned ${nameOf(m)}` : `Removed ${nameOf(m)} from ${project.name}`);
    router.refresh();
  };

  const unban = async (p: Person) => {
    const next = ((project.bannedUsers || []) as string[]).filter((id) => id !== p.id);
    const { error } = await createClient().from("projects").update({ bannedUsers: next } as any).eq("id", project.id);
    if (error) return toast.error("Couldn't unban them");
    setProject({ ...project, bannedUsers: next });
    toast.success(`${nameOf(p)} can ask to join again`);
  };

  const message = async (m: Member) => {
    try {
      router.push(await openDirectChat(me, { id: m.id, username: m.username }));
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const itemsFor = (m: Member): MenuItem[] => {
    const isMe = m.id === me;
    // admins can't act on the owner or other admins; nobody acts on themselves here
    const canAct = !isMe && m.role !== "owner" && (myRole === "owner" || m.role === "member");
    return [
      { label: "View profile", icon: UserRound, href: `/profile/${m.username}` },
      !isMe && { label: "Message", icon: MessageCircle, onSelect: () => message(m) },
      myRole === "owner" && !isMe && m.role !== "owner" && "separator",
      myRole === "owner" && !isMe && m.role === "member" && { label: "Make admin", icon: ShieldCheck, onSelect: () => setRole(m, "admin") },
      myRole === "owner" && !isMe && m.role === "admin" && { label: "Remove admin", icon: ShieldOff, onSelect: () => setRole(m, "member") },
      canAct && "separator",
      canAct && { label: "Remove from project", icon: UserMinus, danger: true, onSelect: () => setRemoving({ m, ban: false }) },
      canAct && { label: "Remove and ban", icon: Ban, danger: true, onSelect: () => setRemoving({ m, ban: true }) },
    ].filter(Boolean) as MenuItem[];
  };

  return (
    <>
      <SettingsHeader
        title="Members"
        description="Admins can change settings, manage channels and review requests. Only the owner can make admins."
      />

      <SettingsSection
        title={members ? `${members.length} ${members.length === 1 ? "member" : "members"}` : "Members"}
        action={
          <button type="button" onClick={() => setInviting(true)} className="ds-btn ds-btn-tertiary ds-btn-sm">
            <UserPlus size={14} strokeWidth={2.25} /> Invite people
          </button>
        }
      >
        {(members?.length || 0) > 6 && (
          <label className="ds-search mb-3">
            <Search size={16} className="shrink-0 text-white/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find someone on the team" aria-label="Find a member" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </label>
        )}
        {!members ? (
          <div className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-blackLight" />
            ))}
          </div>
        ) : (
          <ul className="-mx-2 flex flex-col">
            {shown.map((m) => (
              <li key={m.id} data-menu-host className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/[0.04]">
                <Link href={`/profile/${m.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar src={avatarUrl(m.avatar_url)} alt="" size="md" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">
                      {nameOf(m)}
                      {m.id === me && <span className="font-normal text-white/50"> (you)</span>}
                    </span>
                    <span className="ds-meta block truncate">
                      @{m.username} · joined {since(m.joined)}
                    </span>
                  </span>
                </Link>
                {m.role !== "member" && <span className="ds-tag bg-primary/15 text-[#8FB4FF]">{ROLE[m.role]}</span>}
                <Menu items={itemsFor(m)} label={`Options for ${nameOf(m)}`} triggerClassName="ds-icon-btn-sm" width={220} />
              </li>
            ))}
            {!shown.length && <li className="ds-meta px-2 py-6 text-center">Nobody called &quot;{q}&quot; on the team.</li>}
          </ul>
        )}
      </SettingsSection>

      {banned.length > 0 && (
        <SettingsSection title="Banned" description="They can't ask to join or be invited until you unban them.">
          <ul className="-mx-2 flex flex-col">
            {banned.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl px-2 py-2">
                <Avatar src={avatarUrl(p.avatar_url)} alt="" size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{nameOf(p)}</span>
                  <span className="ds-meta block truncate">@{p.username}</span>
                </span>
                <button type="button" onClick={() => unban(p)} className="ds-btn ds-btn-secondary ds-btn-sm">
                  Unban
                </button>
              </li>
            ))}
          </ul>
        </SettingsSection>
      )}

      <InviteDialog open={inviting} onClose={() => (setInviting(false), load())} projectId={project.id} project={project.name} />
      <Dialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        title={removing ? `${removing.ban ? "Remove and ban" : "Remove"} ${nameOf(removing.m)}?` : ""}
        footer={
          <>
            <button type="button" onClick={() => setRemoving(null)} className="ds-btn ds-btn-tertiary">
              Cancel
            </button>
            <button type="button" onClick={remove} className="ds-btn ds-btn-danger">
              {removing?.ban ? "Remove and ban" : "Remove"}
            </button>
          </>
        }
      >
        {removing?.ban
          ? `They lose access to ${project.name} and can't ask to join again. You can unban them here later.`
          : `They lose access to ${project.name}'s channels, tasks and files. They can ask to join again.`}
      </Dialog>
    </>
  );
}
