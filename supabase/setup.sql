-- Dres Up: run this ONCE in Supabase → SQL Editor → New query → paste → Run.
-- Rules: anyone logged in can SEE everyone's closet (it's a friends app),
-- but you can only add / change / delete your OWN stuff.

-- 1) Profiles (username + character look)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  avatar jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 2) Clothing items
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

-- 3) Saved outfits ("fits")
create table if not exists public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text,
  item_ids uuid[] not null default '{}',
  layout jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.outfits add column if not exists layout jsonb not null default '{}'::jsonb;
create index if not exists outfits_user_idx on public.outfits (user_id, created_at desc);

-- 4) Security rules
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.outfits enable row level security;

drop policy if exists "profiles readable" on public.profiles;
drop policy if exists "profiles own insert" on public.profiles;
drop policy if exists "profiles own update" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "profiles own insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles own update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "items readable" on public.items;
drop policy if exists "items own insert" on public.items;
drop policy if exists "items own update" on public.items;
drop policy if exists "items own delete" on public.items;
create policy "items readable" on public.items for select to authenticated using (true);
create policy "items own insert" on public.items for insert to authenticated with check (user_id = auth.uid());
create policy "items own update" on public.items for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "items own delete" on public.items for delete to authenticated using (user_id = auth.uid());

drop policy if exists "outfits readable" on public.outfits;
drop policy if exists "outfits own insert" on public.outfits;
drop policy if exists "outfits own delete" on public.outfits;
create policy "outfits readable" on public.outfits for select to authenticated using (true);
create policy "outfits own insert" on public.outfits for insert to authenticated with check (user_id = auth.uid());
create policy "outfits own delete" on public.outfits for delete to authenticated using (user_id = auth.uid());

-- 5) Auto-create a profile when someone signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)),
    jsonb_build_object('name', coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6) Photo storage. Photos are viewable by link; uploads go in your own folder only.
insert into storage.buckets (id, name, public)
values ('closet', 'closet', true)
on conflict (id) do nothing;

drop policy if exists "closet own upload" on storage.objects;
drop policy if exists "closet own delete" on storage.objects;
create policy "closet own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "closet own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
