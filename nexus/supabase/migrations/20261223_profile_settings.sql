-- Notification and privacy choices for each person (see nexus/src/lib/prefs.ts)
alter table public.profiles add column if not exists settings jsonb not null default '{}'::jsonb;
