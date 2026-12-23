-- Group chats in Messages: a chat with you and up to 19 people, with an optional name.
-- (project_chat stays for project channels.)
alter type public.chat_type add value if not exists 'group';
alter table public.chats add column if not exists name text;
