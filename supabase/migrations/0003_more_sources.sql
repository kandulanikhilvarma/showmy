-- More free sources: LibriVox audiobooks (via the Internet Archive) and
-- open-access papers (via OpenAlex), plus a per-person choice of which kinds
-- of item may appear in their daily five.

alter table public.items drop constraint if exists items_source_check;
alter table public.items add constraint items_source_check
  check (source in ('youtube', 'podcast', 'book', 'librivox', 'openalex'));

alter table public.items drop constraint if exists items_kind_check;
alter table public.items add constraint items_kind_check
  check (kind in ('video', 'episode', 'book', 'audiobook', 'paper'));

alter table public.profiles
  add column if not exists kinds text[] not null
    default array['video', 'episode', 'book', 'audiobook', 'paper'];

alter table public.profiles drop constraint if exists profiles_kinds_check;
alter table public.profiles add constraint profiles_kinds_check
  check (
    cardinality(kinds) between 1 and 5
    and kinds <@ array['video', 'episode', 'book', 'audiobook', 'paper']
  );

-- Explore lists a path's catalogue by kind; this keeps that filter cheap.
create index if not exists items_kind_idx on public.items (kind);
