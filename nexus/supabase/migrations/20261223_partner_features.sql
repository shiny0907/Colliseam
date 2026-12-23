-- Finding partners: project status and time needed, invite links, blocking, "worked with" vouches,
-- and two new notification kinds (project alerts, vouches). See REDESIGN-HANDOFF.md.

-- Project status: recruiting shows in Discover and takes requests; full and finished don't.
alter table public.projects add column if not exists status text not null default 'recruiting'
  check (status in ('recruiting', 'full', 'finished'));
-- Time the project asks of each person, on the same scale as profiles.availability.hours
alter table public.projects add column if not exists hours_needed text;
-- Invite links: /invite/<code> opens the join form. Resetting the code kills old links.
alter table public.projects add column if not exists invite_code text unique;

-- Blocking: the blocked person can't message, mention, invite or ask to join the blocker's projects,
-- and each stops seeing the other in lists.
create table if not exists public.user_blocks (
  id bigint generated always as identity primary key,
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
alter table public.user_blocks enable row level security;
create policy "see blocks you made or that involve you" on public.user_blocks for select using (auth.uid() = blocker_id or auth.uid() = blocked_id);
create policy "block someone" on public.user_blocks for insert with check (auth.uid() = blocker_id);
create policy "unblock" on public.user_blocks for delete using (auth.uid() = blocker_id);

-- Vouches: a teammate's note about working with you, shown on your profile as "Worked with".
create table if not exists public.endorsements (
  id bigint generated always as identity primary key,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  project_id bigint references public.projects(id) on delete set null,
  project_name text,
  note text not null check (char_length(note) between 1 and 280),
  created_at timestamptz not null default now(),
  unique (from_id, to_id, project_id),
  check (from_id <> to_id)
);
alter table public.endorsements enable row level security;
create policy "vouches are public" on public.endorsements for select using (true);
create policy "vouch as yourself" on public.endorsements for insert with check (auth.uid() = from_id);
create policy "edit your own vouch" on public.endorsements for update using (auth.uid() = from_id);
create policy "author or subject can remove a vouch" on public.endorsements for delete using (auth.uid() = from_id or auth.uid() = to_id);

alter type public.notification_type add value if not exists 'project_match';
alter type public.notification_type add value if not exists 'endorsement';
