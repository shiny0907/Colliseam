-- Create announcements table
create table if not exists public.announcements (
    id uuid default uuid_generate_v4() primary key,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    content text not null,
    user_id uuid references auth.users not null,
    project_id integer references public.projects(id)
);

-- Enable Row Level Security
alter table public.announcements enable row level security;

-- Policies for announcements table
create policy "Anyone can view announcements"
    on public.announcements
    for select
    using (true);

create policy "Project admins and owners can create announcements"
    on public.announcements
    for insert
    with check (
        -- Check if user is a project admin/owner
        exists (
            select 1
            from public.project_members
            where project_members.user_id = auth.uid()
            and project_members.project_id = announcements.project_id
            and project_members.role in ('admin', 'owner')
        )
        -- Or if they are a site admin
        or exists (
            select 1
            from public.profiles
            where profiles.id = auth.uid()
            and profiles.admin = true
        )
    );

-- Add indexes for better performance
create index if not exists announcements_user_id_idx
    on public.announcements(user_id);

create index if not exists announcements_created_at_idx
    on public.announcements(created_at desc);

create index if not exists announcements_project_id_idx
    on public.announcements(project_id);

-- Grant necessary permissions
grant all on public.announcements to authenticated;
grant all on public.announcements to service_role;
