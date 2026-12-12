-- Waitlist for early access. The public (anon) role may insert, never read.
create extension if not exists citext with schema extensions;

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email extensions.citext not null unique,
  path text check (path is null or path ~ '^[a-z-]{2,32}$'),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

drop policy if exists "anon can join waitlist" on public.waitlist;
create policy "anon can join waitlist"
  on public.waitlist
  for insert
  to anon
  with check (
    char_length(email::text) between 3 and 254
    and position('@' in email::text) > 1
  );

revoke all on public.waitlist from anon, authenticated;
grant insert (email, path) on public.waitlist to anon;
