"use client";
// Project settings: the frame, and the project every page edits. Only the owner and admins get in;
// the Danger zone (transfer, delete) is the owner's.
import Link from "next/link";
import { useParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ClipboardList, Inbox, Lock, Settings2, TriangleAlert, UsersRound, UserRoundSearch } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { SettingsShell, type SettingsGroup } from "@/ui/ds/Settings";

export type Role = { role: string; count?: number };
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
};
type Ctx = { project: Project; role: "owner" | "admin"; me: string; setProject: (p: Project) => void; reload: () => Promise<void> };

const ProjectSettingsCtx = createContext<Ctx | null>(null);
export const useProjectSettings = () => useContext(ProjectSettingsCtx)!;

export default function Shell({ children }: { children: React.ReactNode }) {
  const name = decodeURIComponent(String(useParams().projectname || ""));
  const { user } = useUser();
  const me = user?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [role, setRole] = useState<"owner" | "admin" | "none" | null>(null);

  const reload = useCallback(async () => {
    if (!me) return;
    const supabase = createClient();
    const { data: p } = await supabase.from("projects").select("id, name, description, tags, looking_for, private, avatar_url, thumbnail_url, owner, owner_username, bannedUsers").eq("name", name).maybeSingle();
    if (!p) return setRole("none");
    const { data: m } = await supabase.from("project_members").select("role").eq("project_id", (p as any).id).eq("user_id", me).maybeSingle();
    setProject(p as any);
    setRole((p as any).owner === me ? "owner" : (m as any)?.role === "admin" ? "admin" : "none");
  }, [name, me]);

  useEffect(() => {
    reload();
  }, [reload]);

  const base = `/project/${encodeURIComponent(name)}/settings`;
  const groups: SettingsGroup[] = [
    {
      label: "Project",
      links: [
        { href: base, label: "General", icon: Settings2 },
        { href: `${base}/roles`, label: "Open roles", icon: UserRoundSearch },
        { href: `${base}/joining`, label: "Joining", icon: ClipboardList },
      ],
    },
    {
      label: "People",
      links: [
        { href: `${base}/members`, label: "Members", icon: UsersRound },
        { href: `/project/${encodeURIComponent(name)}/requests`, label: "Requests to join", icon: Inbox },
      ],
    },
    ...(role === "owner" ? [{ links: [{ href: `${base}/danger`, label: "Danger zone", icon: TriangleAlert, danger: true }] }] : []),
  ];

  const back = { href: `/project/${encodeURIComponent(name)}`, label: name };

  if (role === "none") {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
        <Lock size={32} className="mb-3 text-white/30" />
        <p className="ds-h3">Only the owner and admins can change {name}&apos;s settings</p>
        <Link href={back.href} className="ds-btn ds-btn-secondary mt-5">
          Back to {name}
        </Link>
      </div>
    );
  }

  return (
    <SettingsShell back={back} title="Project settings" groups={groups}>
      {project && role ? (
        <ProjectSettingsCtx.Provider value={{ project, role, me: me!, setProject, reload }}>{children}</ProjectSettingsCtx.Provider>
      ) : (
        [200, 320].map((h) => <div key={h} className="ds-card mb-4 animate-pulse" style={{ height: h }} />)
      )}
    </SettingsShell>
  );
}
