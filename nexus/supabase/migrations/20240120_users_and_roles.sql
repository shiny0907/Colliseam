-- Create roles table
create table if not exists public.roles (
    id text primary key,
    name text not null,
    description text,
    permissions jsonb not null default '[]'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create users table that extends profiles
create table if not exists public.users (
    id uuid primary key references auth.users(id),
    role_id text references public.roles(id),
    status text not null default 'active' check (status in ('active', 'suspended', 'banned')),
    last_active timestamp with time zone,
    metadata jsonb default '{}'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add RLS policies
alter table public.roles enable row level security;
alter table public.users enable row level security;

-- Roles policies
create policy "Roles are viewable by authenticated users"
    on public.roles for select
    to authenticated
    using (true);

create policy "Roles are manageable by admin users"
    on public.roles for all
    to authenticated
    using (auth.jwt() ->> 'role' = 'admin')
    with check (auth.jwt() ->> 'role' = 'admin');

-- Users policies
create policy "Users are viewable by authenticated users"
    on public.users for select
    to authenticated
    using (true);

create policy "Users are manageable by admin users"
    on public.users for all
    to authenticated
    using (auth.jwt() ->> 'role' = 'admin')
    with check (auth.jwt() ->> 'role' = 'admin');

-- Add function to automatically update updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
    new.updated_at = timezone('utc'::text, now());
    return new;
end;
$$;

-- Create triggers for updated_at
create trigger handle_roles_updated_at
    before update on public.roles
    for each row
    execute function public.handle_updated_at();

create trigger handle_users_updated_at
    before update on public.users
    for each row
    execute function public.handle_updated_at();

-- Insert default roles
insert into public.roles (id, name, description, permissions) values
    ('admin', 'Administrator', 'Full system access', '["*"]'),
    ('moderator', 'Moderator', 'Can manage content and users', '["read:*", "write:content", "manage:users"]'),
    ('user', 'User', 'Standard user access', '["read:content", "write:own_content"]'),
    ('guest', 'Guest', 'Limited access', '["read:public_content"]')
on conflict (id) do nothing;
