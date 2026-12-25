"use client";
// Accepting and declining people who ask to join a project: the requests page and the notifications panel both use this.
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";
import { assignment, customRoles } from "@/lib/projectRoles";
import { postToGeneral } from "@/lib/social";

export type RequestStatus = "pending" | "accepted" | "declined";
export type JoinRequest = { id: number; user_id: string; status: string; created_at: string; updatedAt?: string; answers: string[]; person?: { username: string; full_name?: string | null } };
type ProjectRef = { id: number; name: string };
type Update = (status: RequestStatus) => void; // tells the page what the request is now

/** The role they applied for (it rides along as a "Role: ..." answer). */
export const requestedRole = (r: JoinRequest) => (r.answers || []).map((a) => /^Role: (.+)$/.exec(a)?.[1]).find(Boolean) || "";
const nameOf = (r: JoinRequest) => r.person?.full_name || r.person?.username;

export async function setRequestStatus(r: JoinRequest, status: RequestStatus) {
  const { error } = await createClient().from("project_questionaire_responses").update({ status, updatedAt: new Date().toISOString() } as any).eq("id", r.id);
  return !error;
}

const tell = (project: ProjectRef, r: JoinRequest, me: string, content: string) => {
  const now = new Date().toISOString();
  return createClient()
    .from("notifications")
    .insert({
      type: "project_update",
      receiver_id: r.user_id,
      creator_id: me,
      title: project.name,
      content,
      entity_id: String(project.id),
      entity_type: "project",
      action_url: `/project/${encodeURIComponent(project.name)}`,
      is_read: false,
      is_archived: false,
      priority: "medium",
      created_at: now,
      updated_at: now,
    } as any);
};

/** Adds them to the team, fills the opening they applied for, tells them, and says hello in #general. */
export async function acceptRequest(project: ProjectRef, r: JoinRequest, me: string, onChange: Update) {
  const supabase = createClient();
  // the opening they applied for may give a team role
  const role = requestedRole(r);
  const { data: pr } = await supabase.from("projects").select("looking_for, roles").eq("id", project.id).maybeSingle();
  const openings = ((pr as any)?.looking_for as { role: string; team_role?: string; count?: number }[]) || [];
  const opening = openings.find((x) => x.role === role);
  const team = opening?.team_role ? customRoles(pr).find((t) => t.id === opening.team_role) : undefined;
  const give = team ? assignment(team.id) : { role: "member", custom_role: null };
  const { data: there } = await supabase.from("project_members").select("id").eq("project_id", project.id).eq("user_id", r.user_id).maybeSingle();
  if (!there) {
    const { error } = await supabase.from("project_members").insert({ project_id: project.id, project_name: project.name, user_id: r.user_id, ...give, created_at: new Date().toISOString() } as any);
    if (error) return void toast.error("Couldn't add them to the project. Try again.");
  } else if (team) await supabase.from("project_members").update({ custom_role: team.id } as any).eq("id", (there as any).id);
  // the role they were taken on for has one spot fewer
  if (opening) {
    const open = openings.map((x) => (x.role === role ? { ...x, count: (x.count || 1) - 1 } : x)).filter((x) => (x.count ?? 1) > 0);
    await supabase.from("projects").update({ looking_for: open } as any).eq("id", project.id);
  }
  await setRequestStatus(r, "accepted");
  onChange("accepted");
  toast.success(`${nameOf(r) || "They"} joined ${project.name}`);
  await tell(project, r, me, `You're in! You joined ${project.name}${role ? ` as ${role}` : ""}.`);
  // say hello to the team in #general
  if (!there)
    await postToGeneral(
      project.id,
      me,
      `Everyone, say hi to ${nameOf(r) || "someone new"}${r.person?.username ? ` (@${r.person.username})` : ""}! They're joining${role ? ` as ${role}` : ""}${team ? ` with the ${team.name} role` : ""}. 👋`,
    );
}

/** Declines, with a moment to undo. They hear about it only once that moment has passed. */
export async function declineRequest(project: ProjectRef, r: JoinRequest, me: string, onChange: Update) {
  if (!(await setRequestStatus(r, "declined"))) return void toast.error("Couldn't decline the request. Try again.");
  onChange("declined");
  toast(`Declined ${nameOf(r) || "the request"}`, {
    action: { label: "Undo", onClick: async () => (await setRequestStatus(r, "pending")) && onChange("pending") },
    onAutoClose: () => tell(project, r, me, `${project.name} isn't taking you on right now. Thanks for asking.`),
  });
}
