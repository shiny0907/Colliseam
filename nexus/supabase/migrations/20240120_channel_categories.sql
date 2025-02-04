create table if not exists public.channel_categories (
    id text primary key,
    name text not null,
    description text,
    types jsonb not null default '[]'::jsonb,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add RLS policies
alter table public.channel_categories enable row level security;

create policy "Channel categories are viewable by authenticated users"
    on public.channel_categories for select
    to authenticated
    using (true);

create policy "Channel categories are insertable by authenticated users with admin role"
    on public.channel_categories for insert
    to authenticated
    with check (auth.jwt() ->> 'role' = 'admin');

create policy "Channel categories are updatable by authenticated users with admin role"
    on public.channel_categories for update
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

-- Create trigger for updated_at
create trigger handle_updated_at
    before update
    on public.channel_categories
    for each row
    execute function public.handle_updated_at();
