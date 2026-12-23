"use client";
// Project settings: the frame, and the project every page edits. Who gets in, and to which pages, comes
// from their role (lib/projectRoles): owners and admins see everything but only the owner gets the
// Danger zone; a custom role sees the pages its permissions cover.
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ClipboardList, Inbox, Lock, Settings2, Shield, TriangleAlert, UsersRound, UserRoundSearch } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { can, canOpenSettings, roleOf, type Perm, type RoleInfo } from "@/lib/projectRoles";
import { SettingsShell, type SettingsGroup } from "@/ui/ds/Settings";

// team_role: the custom role (projects.roles id) someone gets when they're accepted for this opening
export type Role = { role: string; count?: number; team_role?: string };
export type Project = {
  id: number;
  name: string;
  description: string | null;
  tags: string[] | null;
  looking_for: Role[] | null;
  private: boolean | null;
  avatar_url: string | null;
  thumbnail_url: string | null;
  owner: string;
  owner_username: string | null;
  bannedUsers: string[] | null;
  roles: unknown;
  status: "recruiting" | "full" | "finished" | null;
  hours_needed: string | null;
  invite_code: string | null;
};
type Ctx = { project: Project; role: RoleInfo; me: string; setProject: (p: Project) => void; reload: () => Promise<void> };

const ProjectSettingsCtx = createContext<Ctx | null>(null);
export const useProjectSettings = () => useContext(ProjectSettingsCtx)!;

export default function Shell({ children }: { children: React.ReactNode }) {
  const name = decodeURIComponent(String(useParams().projectname || ""));
  const path = decodeURIComponent(usePathname() || "");
  const { user } = useUser();
  const me = user?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [role, setRole] = useState<RoleInfo | "none" | null>(null);

  const reload = useCallback(async () => {
    if (!me) return;
    const supabase = createClient();
    const { data: p } = await supabase.from("projects").select("id, name, description, tags, looking_for, private, avatar_url, thumbnail_url, owner, owner_username, bannedUsers, roles, status, hours_needed, invite_code").eq("name", name).maybeSingle();
    if (!p) return setRole("none");
    const { data: m } = await supabase.from("project_members").select("role, custom_role").eq("project_id", (p as any).id).eq("user_id", me).maybeSingle();
    const mine = (p as any).owner === me ? roleOf(p, { role: "owner" }) : roleOf(p, m as any);
    setProject(p as any);
    setRole(mine && canOpenSettings(mine) ? mine : "none");
  }, [name, me]);

  useEffect(() => {
    reload();
  }, [reload]);

  const r = role && role !== "none" ? role : null;
  const boss = r?.id === "owner" || r?.id === "admin";
  const base = `/project/${encodeURIComponent(name)}/settings`;
  const groups: SettingsGroup[] = [
    {
      label: "Project",
      links: can(r, "settings")
        ? [
            { href: base, label: "General", icon: Settings2 },
            { href: `${base}/roles`, label: "Open roles", icon: UserRoundSearch },
            { href: `${base}/joining`, label: "Joining", icon: ClipboardList },
          ]
        : [],
    },
    {
      label: "People",
      links: [
        { href: `${base}/members`, label: "Members", icon: UsersRound },
        ...(boss ? [{ href: `${base}/permissions`, label: "Roles", icon: Shield }] : []),
        ...(can(r, "requests") ? [{ href: `/project/${encodeURIComponent(name)}/requests`, label: "Requests to join", icon: Inbox }] : []),
      ],
    },
    ...(r?.id === "owner" ? [{ links: [{ href: `${base}/danger`, label: "Danger zone", icon: TriangleAlert, danger: true }] }] : []),
  ].filter((g) => g.links.length);

  // each page needs a permission; the pages your role doesn't cover say so instead
  const page = path.slice(decodeURIComponent(base).length).split("/")[1] || "";
  const needs: Record<string, Perm | "boss" | "owner" | null> = { "": "settings", roles: "settings", joining: "settings", members: null, permissions: "boss", danger: "owner" };
  const need = needs[page] ?? null;
  const allowed = !r ? false : need === null ? true : need === "boss" ? boss : need === "owner" ? r.id === "owner" : can(r, need);

  const back = { href: `/project/${encodeURIComponent(name)}`, label: name };

  // a role that can't edit the project but can manage people opens settings on Members
  const router = useRouter();
  useEffect(() => {
    if (r && page === "" && !can(r, "settings")) router.replace(`${base}/members`);
  }, [r, page, base, router]);

  if (role === "none") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center text-white">
        <Lock size={32} className="mb-3 text-white/30" />
        <p className="ds-h3">Your role can&apos;t change {name}&apos;s settings</p>
        <p className="ds-meta mt-1">The owner or an admin can give you a role that can.</p>
        <Link href={back.href} className="ds-btn ds-btn-secondary mt-5">
          Back to {name}
        </Link>
      </div>
    );
  }

  return (
    <SettingsShell back={back} title="Project settings" groups={groups}>
      {project && r ? (
        allowed ? (
          <ProjectSettingsCtx.Provider value={{ project, role: r, me: me!, setProject, reload }}>{children}</ProjectSettingsCtx.Provider>
        ) : (
          <div className="ds-card flex flex-col items-center px-6 py-12 text-center">
            <Lock size={26} className="mb-2 text-white/30" />
            <p className="text-sm font-semibold">Your role ({r.name}) can&apos;t change this</p>
            <p className="ds-meta mt-0.5">Pick another page on the left, or ask the owner or an admin.</p>
          </div>
        )
      ) : (
        [200, 320].map((h) => <div key={h} className="ds-card mb-4 animate-pulse" style={{ height: h }} />)
      )}
    </SettingsShell>
  );
}
