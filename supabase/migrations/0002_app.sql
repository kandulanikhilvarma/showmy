-- Web app MVP: paths catalogue, content items, and per-person state.
-- Catalogue tables are readable by everyone and written only by the
-- ingestion job (secret key). Personal tables are keyed on auth.uid().

-- Catalogue -----------------------------------------------------------------

create table if not exists public.paths (
  slug text primary key check (slug ~ '^[a-z-]{2,32}$'),
  title text not null,
  line text not null,
  sort smallint not null default 0
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('youtube', 'podcast', 'book')),
  external_id text not null,
  kind text not null check (kind in ('video', 'episode', 'book')),
  title text not null check (char_length(title) between 1 and 300),
  creator text,
  url text not null check (url ~ '^https://'),
  image_url text check (image_url is null or image_url ~ '^https://'),
  duration_s integer check (duration_s is null or duration_s > 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (source, external_id)
);

create table if not exists public.path_items (
  path_slug text not null references public.paths (slug) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  stage smallint not null check (stage between 1 and 3),
  score real not null default 0,
  added_at timestamptz not null default now(),
  primary key (path_slug, item_id)
);

create index if not exists path_items_path_stage on public.path_items (path_slug, stage);

-- Personal ------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) <= 60),
  time_zone text not null default 'UTC' check (char_length(time_zone) <= 64),
  created_at timestamptz not null default now()
);

create table if not exists public.user_paths (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  path_slug text not null references public.paths (slug),
  level text not null check (level in ('new', 'some', 'deep')),
  minutes_per_day smallint not null check (minutes_per_day in (15, 30, 60)),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (user_id, path_slug)
);

create unique index if not exists user_paths_one_active on public.user_paths (user_id) where active;

create table if not exists public.daily_sets (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  path_slug text not null references public.paths (slug),
  item_ids uuid[] not null check (cardinality(item_ids) between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (user_id, day, path_slug)
);

create table if not exists public.shelf_items (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists public.progress_events (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  path_slug text references public.paths (slug),
  event text not null check (event in ('started', 'finished', 'skipped')),
  at timestamptz not null default now()
);

create index if not exists progress_events_user_at on public.progress_events (user_id, at desc);

-- Row-level security ---------------------------------------------------------

alter table public.paths enable row level security;
alter table public.items enable row level security;
alter table public.path_items enable row level security;
alter table public.profiles enable row level security;
alter table public.user_paths enable row level security;
alter table public.daily_sets enable row level security;
alter table public.shelf_items enable row level security;
alter table public.progress_events enable row level security;

drop policy if exists "catalogue is public" on public.paths;
create policy "catalogue is public" on public.paths for select to anon, authenticated using (true);
drop policy if exists "catalogue is public" on public.items;
create policy "catalogue is public" on public.items for select to anon, authenticated using (true);
drop policy if exists "catalogue is public" on public.path_items;
create policy "catalogue is public" on public.path_items for select to anon, authenticated using (true);

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "own rows" on public.user_paths;
create policy "own rows" on public.user_paths for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "own rows" on public.daily_sets;
create policy "own rows" on public.daily_sets for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "own rows" on public.shelf_items;
create policy "own rows" on public.shelf_items for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "own rows" on public.progress_events;
create policy "own rows" on public.progress_events for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Grants: only what the app uses. RLS still filters every row.

revoke all on public.paths, public.items, public.path_items from anon, authenticated;
grant select on public.paths, public.items, public.path_items to anon, authenticated;

revoke all on public.profiles, public.user_paths, public.daily_sets, public.shelf_items, public.progress_events
  from anon, authenticated;
grant select, insert, update, delete on public.profiles, public.user_paths, public.daily_sets, public.shelf_items
  to authenticated;
grant select, insert, delete on public.progress_events to authenticated;

-- Account deletion: a person may remove their own auth user; personal rows
-- go with it through the cascades above.

create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- Seed paths (kept in step with src/lib/site.ts).

insert into public.paths (slug, title, line, sort) values
  ('founder', 'Founder', 'Ideas, customers, the first hundred users.', 1),
  ('doctor', 'Doctor', 'Medicine explained by people who practise it.', 2),
  ('habits', 'Daily habits', 'Small routines, kept long enough to matter.', 3),
  ('reading', 'Better reading', 'Books worth your evenings, and how to read them.', 4),
  ('psychology', 'Psychology', 'Why people do what they do, in long conversations.', 5),
  ('wildlife', 'Wildlife photography', 'Fieldcraft, light, patience, and the animals.', 6),
  ('design', 'Design', 'Taste, craft, and the reasons behind good work.', 7),
  ('fitness', 'Fitness', 'Strength and stamina without the noise.', 8),
  ('investing', 'Investing', 'Money basics before money opinions.', 9),
  ('writing', 'Writing', 'Clear sentences, then a voice of your own.', 10)
on conflict (slug) do update set title = excluded.title, line = excluded.line, sort = excluded.sort;
