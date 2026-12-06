create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  body text not null default '',
  tags text[] not null default '{}',
  favorite boolean not null default false,
  bgm text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  draft boolean not null default true,
  published boolean not null default true
);

alter table public.diary_entries drop column if exists mood;
alter table public.diary_entries add column if not exists published boolean not null default true;
update public.diary_entries set published = false where draft = true;
alter table public.diary_entries enable row level security;
alter table public.diary_entries force row level security;

-- Remove earlier policies so permissive legacy rules cannot override this access model.
do $$
declare existing_policy record;
begin
  for existing_policy in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public' and tablename in ('diary_entries', 'diary_comments')
  loop
    execute format('drop policy %I on %I.%I', existing_policy.policyname, existing_policy.schemaname, existing_policy.tablename);
  end loop;
end
$$;

revoke all on public.diary_entries from anon;
grant select on public.diary_entries to anon;
grant select, insert, update, delete on public.diary_entries to authenticated;

create policy "diary_public_read" on public.diary_entries
  for select to anon, authenticated
  using (published = true);

create policy "diary_owner_select" on public.diary_entries
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );

create policy "diary_owner_insert" on public.diary_entries
  for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );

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

create policy "diary_owner_delete" on public.diary_entries
  for delete to authenticated
  using (
    owner_id = (select auth.uid())
    and lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );

create table if not exists public.diary_comments (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.diary_entries(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(btrim(author_name)) between 1 and 40),
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now(),
  is_visible boolean not null default true
);

alter table public.diary_comments enable row level security;
alter table public.diary_comments force row level security;
revoke all on public.diary_comments from anon;
grant select on public.diary_comments to anon;
grant select, insert, delete on public.diary_comments to authenticated;

create policy "comments_public_read" on public.diary_comments
  for select to anon, authenticated
  using (
    is_visible = true
    and exists (
      select 1 from public.diary_entries e
      where e.id = diary_comments.entry_id and e.published = true
    )
  );

create policy "comments_signed_in_insert" on public.diary_comments
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and is_visible = true
    and char_length(btrim(body)) between 1 and 1000
    and exists (
      select 1 from public.diary_entries e
      where e.id = diary_comments.entry_id and e.published = true
    )
  );

create policy "comments_author_or_owner_delete" on public.diary_comments
  for delete to authenticated
  using (
    author_id = (select auth.uid())
    or lower((select auth.jwt() ->> 'email')) = 'ptp2709@gmail.com'
  );
