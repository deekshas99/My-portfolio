-- Sign-ups and thread comments from the ideation mind map.
-- Run in the Supabase SQL editor. Safe to run again: it only adds what's missing.

-- ---------------------------------------------------------------
-- subscribers: visitors can add themselves but never read, change
-- or delete the list. View it from the Supabase dashboard.
-- ---------------------------------------------------------------

create table if not exists public.subscribers (
  id         uuid primary key default gen_random_uuid(),
  email      text not null unique check (char_length(email) <= 254 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  created_at timestamptz not null default now()
);

alter table public.subscribers add column if not exists name text check (char_length(name) <= 80);
alter table public.subscribers add column if not exists role text check (char_length(role) <= 40);

alter table public.subscribers enable row level security;

drop policy if exists "anyone can subscribe" on public.subscribers;
create policy "anyone can subscribe"
  on public.subscribers for insert
  to anon, authenticated
  with check (true);

-- ---------------------------------------------------------------
-- thread_comments: anyone can post and read. To take a comment
-- down, set hidden = true on its row in the dashboard.
-- ---------------------------------------------------------------

create table if not exists public.thread_comments (
  id         uuid primary key default gen_random_uuid(),
  thread_id  text not null check (char_length(thread_id) <= 80),
  name       text not null check (char_length(name) between 1 and 80),
  body       text not null check (char_length(body) between 1 and 1000),
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists thread_comments_thread_idx on public.thread_comments (thread_id, created_at desc);

alter table public.thread_comments enable row level security;

drop policy if exists "anyone can comment" on public.thread_comments;
create policy "anyone can comment"
  on public.thread_comments for insert
  to anon, authenticated
  with check (hidden = false);

drop policy if exists "anyone can read visible comments" on public.thread_comments;
create policy "anyone can read visible comments"
  on public.thread_comments for select
  to anon, authenticated
  using (hidden = false);
