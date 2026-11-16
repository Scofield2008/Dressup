-- Dres Up database. Run in Supabase → SQL Editor → New query → paste ALL → Run.
-- Safe to run again (it updates things in place).
--
-- Privacy rules:
--   • Anyone logged in can find you by username (profile = username + character only).
--   • Your closet, fits and posts are visible to you and your accepted friends only.
--   • You can only change your own stuff.

create extension if not exists pgcrypto;

-- ───────────── profiles ─────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  avatar jsonb not null default '{}'::jsonb,
  bio text not null default '',
  mood text not null default '',
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists bio text not null default '';
alter table public.profiles add column if not exists mood text not null default '';
create unique index if not exists profiles_username_key on public.profiles (lower(username));

-- ───────────── friends ─────────────
create table if not exists public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester uuid not null references public.profiles (id) on delete cascade,
  addressee uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester <> addressee)
);
create unique index if not exists friendships_pair_key
  on public.friendships (least(requester, addressee), greatest(requester, addressee));

create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a))
  );
$$;

-- can the logged-in user see stuff owned by `owner`?
create or replace function public.can_see(owner uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select owner = auth.uid() or public.are_friends(auth.uid(), owner);
$$;

-- ───────────── closet ─────────────
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  image_path text not null,
  category text not null,
  shape text,
  color text,
  color_name text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists items_user_idx on public.items (user_id, created_at desc);

create table if not exists public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text,
  item_ids text[] not null default '{}',
  layout jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.outfits add column if not exists layout jsonb not null default '{}'::jsonb;
-- fits can include built-in "starter-…" pieces, so ids are text
alter table public.outfits alter column item_ids drop default;
alter table public.outfits alter column item_ids type text[] using item_ids::text[];
alter table public.outfits alter column item_ids set default '{}';
create index if not exists outfits_user_idx on public.outfits (user_id, created_at desc);

-- ───────────── social ─────────────
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  kind text not null default 'fit' check (kind in ('fit', 'check')),
  image_path text not null,
  caption text not null default '' check (char_length(caption) <= 280),
  item_ids text[] not null default '{}',
  check_date date,
  created_at timestamptz not null default now()
);
alter table public.posts alter column item_ids drop default;
alter table public.posts alter column item_ids type text[] using item_ids::text[];
alter table public.posts alter column item_ids set default '{}';
create index if not exists posts_feed_idx on public.posts (created_at desc);
create index if not exists posts_user_idx on public.posts (user_id, created_at desc);
create unique index if not exists posts_one_check_per_day on public.posts (user_id, check_date) where kind = 'check';

create table if not exists public.reactions (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  emoji text not null check (emoji in ('fire', 'check', 'ate', 'crown', 'love')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id, emoji)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);
create index if not exists comments_post_idx on public.comments (post_id, created_at);

create or replace function public.can_see_post(pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.posts p where p.id = pid and public.can_see(p.user_id));
$$;

-- ───────────── security rules ─────────────
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.items enable row level security;
alter table public.outfits enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename in ('profiles','friendships','items','outfits','posts','reactions','comments')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "profiles own insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles own update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "friendships mine" on public.friendships for select to authenticated using (auth.uid() in (requester, addressee));
create policy "friendships request" on public.friendships for insert to authenticated with check (requester = auth.uid() and status = 'pending');
create policy "friendships accept" on public.friendships for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted');
create policy "friendships remove" on public.friendships for delete to authenticated using (auth.uid() in (requester, addressee));

create policy "items visible" on public.items for select to authenticated using (public.can_see(user_id));
create policy "items own insert" on public.items for insert to authenticated with check (user_id = auth.uid());
create policy "items own update" on public.items for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "items own delete" on public.items for delete to authenticated using (user_id = auth.uid());

create policy "outfits visible" on public.outfits for select to authenticated using (public.can_see(user_id));
create policy "outfits own insert" on public.outfits for insert to authenticated with check (user_id = auth.uid());
create policy "outfits own delete" on public.outfits for delete to authenticated using (user_id = auth.uid());

create policy "posts visible" on public.posts for select to authenticated using (public.can_see(user_id));
create policy "posts own insert" on public.posts for insert to authenticated with check (user_id = auth.uid());
create policy "posts own delete" on public.posts for delete to authenticated using (user_id = auth.uid());

create policy "reactions visible" on public.reactions for select to authenticated using (public.can_see_post(post_id));
create policy "reactions own insert" on public.reactions for insert to authenticated with check (user_id = auth.uid() and public.can_see_post(post_id));
create policy "reactions own delete" on public.reactions for delete to authenticated using (user_id = auth.uid());

create policy "comments visible" on public.comments for select to authenticated using (public.can_see_post(post_id));
create policy "comments own insert" on public.comments for insert to authenticated with check (user_id = auth.uid() and public.can_see_post(post_id));
create policy "comments delete" on public.comments for delete to authenticated
  using (user_id = auth.uid() or exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid()));

-- ───────────── new user → profile (username made unique if taken) ─────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  base text := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)), '[^a-zA-Z0-9_.]', '', 'g'));
  uname text;
begin
  if char_length(base) < 3 then base := base || 'user'; end if;
  uname := left(base, 20);
  if exists (select 1 from public.profiles where lower(username) = uname) then
    uname := left(base, 15) || floor(random() * 9000 + 1000)::int;
  end if;
  insert into public.profiles (id, username, avatar)
  values (new.id, uname, jsonb_build_object('name', coalesce(new.raw_user_meta_data ->> 'username', uname)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────── photo storage ─────────────
-- Photos are viewable by link (random, unguessable names); uploads only into your own folder.
insert into storage.buckets (id, name, public)
values ('closet', 'closet', true)
on conflict (id) do nothing;

drop policy if exists "closet own upload" on storage.objects;
drop policy if exists "closet own delete" on storage.objects;
create policy "closet own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "closet own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
