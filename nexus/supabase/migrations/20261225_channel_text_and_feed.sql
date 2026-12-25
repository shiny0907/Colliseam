-- A channel's own description, shown next to its name (empty = the usual "Chat", "Task board"...).
alter table public.project_channels add column if not exists description text;
-- The project feed's pinned and removed posts: { pinned: [post ids], removed: [post ids] } (see TeamFeed.tsx).
alter table public.projects add column if not exists feed jsonb not null default '{}'::jsonb;
