-- Custom project roles (see nexus/src/lib/projectRoles.ts).
-- projects.roles: [{ id, name, color, perms: ["settings" | "channels" | "requests" | "members" | "announcements"] }]
-- project_members.custom_role: the id of the member's custom role; their access level in role stays 'member'.
alter table public.projects add column if not exists roles jsonb not null default '[]'::jsonb;
alter table public.project_members add column if not exists custom_role text;
