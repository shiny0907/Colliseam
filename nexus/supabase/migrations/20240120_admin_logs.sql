-- Create admin_logs table
create table if not exists public.admin_logs (
    id uuid primary key default uuid_generate_v4(),
    user_id uuid references auth.users(id) not null,
    action text not null,
    details jsonb not null default '{}'::jsonb,
    ip_address text,
    user_agent text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Add RLS policies
alter table public.admin_logs enable row level security;

-- Only admins can view logs
create policy "Admin logs are viewable by admin users only"
    on public.admin_logs for select
    to authenticated
    using (
        exists (
            select 1
            from public.users
            where id = auth.uid()
            and role_id = 'admin'
        )
    );

-- Only the system can insert logs
create policy "Admin logs are insertable by the system only"
    on public.admin_logs for insert
    to authenticated
    with check (
        exists (
            select 1
            from public.users
            where id = auth.uid()
            and role_id = 'admin'
        )
    );

-- Create indices for better query performance
create index admin_logs_user_id_idx on public.admin_logs(user_id);
create index admin_logs_created_at_idx on public.admin_logs(created_at);
create index admin_logs_action_idx on public.admin_logs(action);

-- Create a function to automatically log certain admin actions
create or replace function public.log_admin_action()
returns trigger as $$
declare
    action_type text;
    details jsonb;
begin
    -- Determine the action type
    if TG_OP = 'INSERT' then
        action_type := 'create_' || TG_TABLE_NAME;
        details := row_to_json(NEW)::jsonb;
    elsif TG_OP = 'UPDATE' then
        action_type := 'update_' || TG_TABLE_NAME;
        details := jsonb_build_object(
            'old', row_to_json(OLD)::jsonb,
            'new', row_to_json(NEW)::jsonb,
            'changed_fields', (
                select jsonb_object_agg(key, value)
                from jsonb_each(row_to_json(NEW)::jsonb)
                where NEW.* is distinct from OLD.* 
                and key != 'updated_at'
            )
        );
    elsif TG_OP = 'DELETE' then
        action_type := 'delete_' || TG_TABLE_NAME;
        details := row_to_json(OLD)::jsonb;
    end if;

    -- Insert the log entry
    insert into public.admin_logs (user_id, action, details)
    values (auth.uid(), action_type, details);

    return null;
end;
$$ language plpgsql security definer;

-- Add triggers for tables that should be logged
create trigger log_roles_changes
    after insert or update or delete on public.roles
    for each row execute function public.log_admin_action();

create trigger log_users_changes
    after insert or update or delete on public.users
    for each row execute function public.log_admin_action();

-- Create a view for easy access to admin logs with user details
create or replace view public.admin_logs_view as
select 
    al.id,
    al.action,
    al.details,
    al.ip_address,
    al.user_agent,
    al.created_at,
    p.full_name as admin_name,
    p.email as admin_email
from public.admin_logs al
join public.profiles p on al.user_id = p.id;
