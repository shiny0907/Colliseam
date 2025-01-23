-- Create enum for AI interaction types
create type ai_interaction_type as enum ('chat', 'image_analysis', 'code_generation', 'file_analysis');

-- Create table for AI sessions
create table ai_sessions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete cascade,
    title text,
    created_at timestamp with time zone default now(),
    last_accessed timestamp with time zone default now(),
    configuration jsonb default '{}'::jsonb,
    is_archived boolean default false
);

-- Create table for AI interactions
create table ai_interactions (
    id uuid primary key default gen_random_uuid(),
    session_id uuid references ai_sessions(id) on delete cascade,
    type ai_interaction_type not null,
    input jsonb not null,
    output jsonb,
    tokens_used integer,
    created_at timestamp with time zone default now(),
    model_used text,
    cost numeric(10,6),
    error text,
    status text default 'pending'
);

-- Create table for AI files
create table ai_files (
    id uuid primary key default gen_random_uuid(),
    interaction_id uuid references ai_interactions(id) on delete cascade,
    storage_path text not null,
    file_type text not null,
    original_name text,
    size_bytes bigint,
    processed_at timestamp with time zone,
    metadata jsonb default '{}'::jsonb,
    created_at timestamp with time zone default now()
);

-- Create indexes for better query performance
create index idx_ai_sessions_user_id on ai_sessions(user_id);
create index idx_ai_sessions_created_at on ai_sessions(created_at);
create index idx_ai_interactions_session_id on ai_interactions(session_id);
create index idx_ai_interactions_created_at on ai_interactions(created_at);
create index idx_ai_files_interaction_id on ai_files(interaction_id);

-- Create RLS policies
alter table ai_sessions enable row level security;
alter table ai_interactions enable row level security;
alter table ai_files enable row level security;

-- Sessions policies
create policy "Users can view their own AI sessions"
    on ai_sessions for select
    using (auth.uid() = user_id);

create policy "Users can insert their own AI sessions"
    on ai_sessions for insert
    with check (auth.uid() = user_id);

create policy "Users can update their own AI sessions"
    on ai_sessions for update
    using (auth.uid() = user_id);

-- Interactions policies
create policy "Users can view their own AI interactions"
    on ai_interactions for select
    using (
        exists (
            select 1 from ai_sessions
            where ai_sessions.id = ai_interactions.session_id
            and ai_sessions.user_id = auth.uid()
        )
    );

create policy "Users can insert their own AI interactions"
    on ai_interactions for insert
    with check (
        exists (
            select 1 from ai_sessions
            where ai_sessions.id = ai_interactions.session_id
            and ai_sessions.user_id = auth.uid()
        )
    );

-- Files policies
create policy "Users can view their own AI files"
    on ai_files for select
    using (
        exists (
            select 1 from ai_interactions
            join ai_sessions on ai_sessions.id = ai_interactions.session_id
            where ai_interactions.id = ai_files.interaction_id
            and ai_sessions.user_id = auth.uid()
        )
    );

create policy "Users can insert their own AI files"
    on ai_files for insert
    with check (
        exists (
            select 1 from ai_interactions
            join ai_sessions on ai_sessions.id = ai_interactions.session_id
            where ai_interactions.id = ai_files.interaction_id
            and ai_sessions.user_id = auth.uid()
        )
    );
