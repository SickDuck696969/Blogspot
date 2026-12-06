create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  body text not null default '',
  tags text[] not null default '{}',
  favorite boolean not null default false,
  mood text not null default '',
  bgm text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  draft boolean not null default true
);

alter table public.diary_entries enable row level security;
alter table public.diary_entries force row level security;

revoke all on public.diary_entries from anon;
grant select, insert, update, delete on public.diary_entries to authenticated;

drop policy if exists "diary_owner_select" on public.diary_entries;
create policy "diary_owner_select" on public.diary_entries
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );

drop policy if exists "diary_owner_insert" on public.diary_entries;
create policy "diary_owner_insert" on public.diary_entries
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );

drop policy if exists "diary_owner_update" on public.diary_entries;
create policy "diary_owner_update" on public.diary_entries
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  )
  with check (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );

drop policy if exists "diary_owner_delete" on public.diary_entries;
create policy "diary_owner_delete" on public.diary_entries
  for delete to authenticated
  using (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );
