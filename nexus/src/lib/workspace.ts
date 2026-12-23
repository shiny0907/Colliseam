// Server helpers for a project's workspace: one channel's details, and the project's members with
// their profiles and roles: owner first, then admins, then custom roles (lib/projectRoles), then everyone else.
import { createClient } from "@/utils/supabase/server";
import { roleOf, type RoleInfo } from "@/lib/projectRoles";

export type Member = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  title: string | null;
  role: "owner" | "admin" | "member"; // access level
  roleInfo: RoleInfo; // what they show as and can do: Owner, Admin, a custom role, or Member
  joined: string | null;
};

export async function channelInfo(id: number) {
  const supabase = await createClient();
  const { data } = await supabase.from("project_channels").select("id, channel_name, channel_type, channel_id, channel_parent, project_id, project_name").eq("id", id).maybeSingle();
  return data as { id: number; channel_name: string; channel_type: string; channel_id: string | null; channel_parent: number; project_id: number; project_name: string } | null;
}

export async function projectMembers(projectId: number): Promise<Member[]> {
  const supabase = await createClient();
  const [{ data: rows }, { data: project }] = await Promise.all([
    supabase.from("project_members").select("user_id, role, custom_role, created_at").eq("project_id", projectId),
    supabase.from("projects").select("owner, roles").eq("id", projectId).maybeSingle(),
  ]);
  const ids = (rows || []).map((r: any) => r.user_id);
  if (!ids.length) return [];
  const { data: profiles } = await supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme").in("id", ids);
  const byId = new Map((profiles || []).map((p: any) => [p.id, p]));
  return (rows || [])
    .map((r: any) => {
      const p: any = byId.get(r.user_id);
      if (!p) return null;
      const role = ((project as any)?.owner === r.user_id ? "owner" : ["owner", "admin"].includes(r.role) ? r.role : "member") as Member["role"];
      const roleInfo = roleOf(project, { role, custom_role: r.custom_role })!;
      return { id: p.id, username: p.username, full_name: p.full_name, avatar_url: p.avatar_url, title: p.aboutme?.title || null, role, roleInfo, joined: r.created_at || null };
    })
    .filter(Boolean)
    .sort((a: any, b: any) => a.roleInfo.rank - b.roleInfo.rank || a.roleInfo.name.localeCompare(b.roleInfo.name) || (a.full_name || a.username).localeCompare(b.full_name || b.username)) as Member[];
}

export type ProjectTask = {
  id: number;
  title: string;
  priority: string;
  due: string | null;
  column: string;
  columnPos: number;
  columnColor: string;
  done: boolean;
  people: string[];
  channelId: number | null;
  createdAt: string;
};

// every task on every board in the project; a task in a board's last column counts as done
export async function projectTasks(projectId: number): Promise<ProjectTask[]> {
  const supabase = await createClient();
  const { data: boards } = await supabase.from("kanban_board").select("id, channel_id").eq("project_id", projectId);
  const ids = (boards || []).map((b: any) => b.id);
  if (!ids.length) return [];
  const [{ data: cols }, { data: tasks }] = await Promise.all([
    supabase.from("kanban_column").select("id, board_id, title, position, color").in("board_id", ids),
    supabase.from("kanban_task").select("id, board_id, column_id, title, priority, due_date, created_at").in("board_id", ids),
  ]);
  const taskIds = (tasks || []).map((t: any) => t.id);
  const { data: people } = taskIds.length ? await supabase.from("kanban_task_assignee").select("task_id, user_id").in("task_id", taskIds) : { data: [] as any[] };
  const last = new Map<number, number>();
  for (const c of (cols || []) as any[]) if (!last.has(c.board_id) || c.position > ((cols || []) as any[]).find((x: any) => x.id === last.get(c.board_id))!.position) last.set(c.board_id, c.id);
  const colById = new Map(((cols || []) as any[]).map((c) => [c.id, c]));
  const channel = new Map(((boards || []) as any[]).map((b) => [b.id, b.channel_id]));
  return ((tasks || []) as any[]).map((t) => ({
    id: t.id,
    title: t.title,
    priority: t.priority || "medium",
    due: t.due_date || null,
    column: colById.get(t.column_id)?.title || "",
    columnPos: colById.get(t.column_id)?.position ?? 0,
    columnColor: colById.get(t.column_id)?.color || "#6B7280",
    done: last.get(t.board_id) === t.column_id,
    people: (people || []).filter((p: any) => p.task_id === t.id).map((p: any) => p.user_id),
    channelId: channel.get(t.board_id) ?? null,
    createdAt: t.created_at,
  }));
}

// links to the project's channels by id, the same way the sidebar builds them
export async function channelLinks(project: string, projectId: number) {
  const supabase = await createClient();
  const [{ data: chans }, { data: cats }] = await Promise.all([
    supabase.from("project_channels").select("id, channel_name, channel_type, channel_id, channel_parent").eq("project_id", projectId),
    supabase.from("project_categories").select("id, category_name").eq("project_id", projectId),
  ]);
  const cat = new Map(((cats || []) as any[]).map((c) => [c.id, c.category_name]));
  const href = (c: any) =>
    `/project/${encodeURIComponent(project)}/${encodeURIComponent(cat.get(c.channel_parent) || "General")}/${encodeURIComponent(c.channel_name)}/?type=${encodeURIComponent(c.channel_type)}&id=${btoa(String(c.id))}`;
  const all = ((chans || []) as any[]).map((c) => ({ ...c, href: href(c) }));
  return { byId: new Map(all.map((c) => [c.id, c])), byKey: new Map(all.filter((c) => c.channel_id).map((c) => [c.channel_id, c])) };
}
