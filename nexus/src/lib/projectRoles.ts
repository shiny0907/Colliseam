// Project roles. Everyone on a project has one: Owner, Admin, Member, or a custom role the project made
// ("Design lead", "Recruiter"...). Custom roles live on the project (projects.roles) and give a member
// some of the admin powers; a member's custom role is project_members.custom_role (their access level
// in project_members.role stays "member"). Owners and admins can do everything below.

export const PERMS = [
  { key: "settings", label: "Edit project details", hint: "Name, picture, description, topics, open roles and join questions" },
  { key: "channels", label: "Manage channels", hint: "Create, rename and delete channels and categories" },
  { key: "requests", label: "Review requests to join", hint: "Accept or decline people who ask to join" },
  { key: "members", label: "Manage members", hint: "Remove members and give them roles (not Admin)" },
  { key: "announcements", label: "Post announcements", hint: "Write in Announcements for the whole team" },
  { key: "feed", label: "Manage the project feed", hint: "Pin posts and remove posts from the project feed" },
] as const;
export type Perm = (typeof PERMS)[number]["key"];

export type CustomRole = { id: string; name: string; color: string; perms: Perm[] };
export type RoleInfo = { id: string; name: string; color: string; perms: Perm[]; builtIn: boolean; rank: number };

// role colors, picked to read on the dark UI (the last, gray, is Member's)
export const ROLE_COLORS = ["#8FB4FF", "#B794F6", "#F687B3", "#FF8080", "#F6AD55", "#F6E05E", "#68D391", "#4FD1C5", "#A0AEC0"];

const ALL = PERMS.map((p) => p.key) as Perm[];
export type BuiltInId = "owner" | "admin" | "member";
export const BUILT_IN_IDS: BuiltInId[] = ["owner", "admin", "member"];
// every project has these; their powers are fixed, their colors can be changed (Settings > Roles)
export const BUILT_IN: Record<BuiltInId, RoleInfo> = {
  owner: { id: "owner", name: "Owner", color: "#F6E05E", perms: ALL, builtIn: true, rank: 0 },
  admin: { id: "admin", name: "Admin", color: "#FF8080", perms: ALL, builtIn: true, rank: 1 },
  member: { id: "member", name: "Member", color: "#A0AEC0", perms: [], builtIn: true, rank: 3 },
};

const rolesList = (project: unknown) => {
  const roles = (project as { roles?: unknown } | null | undefined)?.roles;
  return Array.isArray(roles) ? (roles as any[]) : [];
};
const isBuiltInId = (id: unknown): id is BuiltInId => BUILT_IN_IDS.includes(id as BuiltInId);

/** The built-in roles with the project's own colors for them (saved in projects.roles as { id: "owner", color }). */
export function builtInRoles(project: unknown): Record<BuiltInId, RoleInfo> {
  const out = { ...BUILT_IN };
  for (const r of rolesList(project)) if (r && isBuiltInId(r.id) && typeof r.color === "string") out[r.id as BuiltInId] = { ...BUILT_IN[r.id as BuiltInId], color: r.color };
  return out;
}
/** What projects.roles saves for the built-in colors: only the ones changed from the default. */
export const builtInColorEntries = (colors: Record<BuiltInId, string>) => BUILT_IN_IDS.filter((id) => colors[id] !== BUILT_IN[id].color).map((id) => ({ id, color: colors[id] }));

/** The project's custom roles, cleaned up (the column is free-form JSON). */
export function customRoles(project: unknown): CustomRole[] {
  return rolesList(project)
    .filter((r) => r && typeof r.id === "string" && typeof r.name === "string" && !isBuiltInId(r.id))
    .map((r) => ({ id: r.id, name: r.name, color: typeof r.color === "string" ? r.color : ROLE_COLORS[0], perms: (Array.isArray(r.perms) ? r.perms : []).filter((p: string) => ALL.includes(p as Perm)) }));
}

/** Someone's role on a project, from their membership row (role + custom_role). */
export function roleOf(project: unknown, m: { role?: string | null; custom_role?: string | null } | null | undefined): RoleInfo | null {
  if (!m) return null;
  const built = builtInRoles(project);
  if (m.role === "owner") return built.owner;
  if (m.role === "admin") return built.admin;
  const c = m.custom_role ? customRoles(project).find((r) => r.id === m.custom_role) : null;
  return c ? { ...c, builtIn: false, rank: 2 } : built.member;
}

export const can = (role: RoleInfo | null | undefined, perm: Perm) => !!role?.perms.includes(perm);
/** Can see project settings at all: any power over the project's setup or people. */
export const canOpenSettings = (role: RoleInfo | null | undefined) => can(role, "settings") || can(role, "members") || can(role, "requests");

/** What picking a role writes to project_members. */
export const assignment = (roleId: string) =>
  roleId === "admin" ? { role: "admin", custom_role: null } : roleId === "member" ? { role: "member", custom_role: null } : { role: "member", custom_role: roleId };

export const newRoleId = () => `r-${Math.random().toString(36).slice(2, 8)}`;
