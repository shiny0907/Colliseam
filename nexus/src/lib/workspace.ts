// Server helpers for a project's workspace: one channel's details, and the project's members with
// their profiles, owner first, then admins, then everyone else.
import { createClient } from "@/utils/supabase/server";

export type Member = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  title: string | null;
  role: "owner" | "admin" | "member";
  joined: string | null;
};

const RANK = { owner: 0, admin: 1, member: 2 } as const;

export async function channelInfo(id: number) {
  const supabase = await createClient();
  const { data } = await supabase.from("project_channels").select("id, channel_name, channel_type, channel_id, channel_parent, project_id, project_name").eq("id", id).maybeSingle();
  return data as { id: number; channel_name: string; channel_type: string; channel_id: string | null; channel_parent: number; project_id: number; project_name: string } | null;
}

export async function projectMembers(projectId: number): Promise<Member[]> {
  const supabase = await createClient();
  const { data: rows } = await supabase.from("project_members").select("user_id, role, created_at").eq("project_id", projectId);
  const ids = (rows || []).map((r: any) => r.user_id);
  if (!ids.length) return [];
  const { data: profiles } = await supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme").in("id", ids);
  const byId = new Map((profiles || []).map((p: any) => [p.id, p]));
  return (rows || [])
    .map((r: any) => {
      const p: any = byId.get(r.user_id);
      if (!p) return null;
      const role = (["owner", "admin"].includes(r.role) ? r.role : "member") as Member["role"];
      return { id: p.id, username: p.username, full_name: p.full_name, avatar_url: p.avatar_url, title: p.aboutme?.title || null, role, joined: r.created_at || null };
    })
    .filter(Boolean)
    .sort((a: any, b: any) => RANK[a.role as Member["role"]] - RANK[b.role as Member["role"]] || (a.full_name || a.username).localeCompare(b.full_name || b.username)) as Member[];
}
