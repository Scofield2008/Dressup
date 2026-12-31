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
  -- only answers questions about yourself, so nobody can map out other people's friends
  select auth.uid() in (a, b) and exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a))
  );
$$;

-- ───────────── blocking ─────────────
-- A block ends any friendship and stops new friend requests, search and messages either way.
create table if not exists public.blocks (
  blocker uuid not null references public.profiles (id) on delete cascade,
  blocked uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);

-- only answers about yourself, so nobody can find out who blocked whom
create or replace function public.is_blocked(a uuid, b uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() in (a, b) and exists (
    select 1 from public.blocks k where (k.blocker = a and k.blocked = b) or (k.blocker = b and k.blocked = a)
  );
$$;

-- can the logged-in user see stuff owned by `owner`?
create or replace function public.can_see(owner uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select owner = auth.uid() or public.are_friends(auth.uid(), owner);
$$;

-- can the logged-in user see `other`'s profile? Yourself, anyone you have a request or friendship
-- with, and friends of your friends (so a mutual friend's comment shows a name). Nobody else.
create or replace function public.knows(other uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select other = auth.uid()
    or exists (
      select 1 from public.friendships f
      where (f.requester = auth.uid() and f.addressee = other) or (f.addressee = auth.uid() and f.requester = other)
    )
    or exists (
      select 1 from public.friendships a join public.friendships b
        on b.status = 'accepted'
       and (case when a.requester = auth.uid() then a.addressee else a.requester end) in (b.requester, b.addressee)
      where a.status = 'accepted' and auth.uid() in (a.requester, a.addressee)
        and other in (b.requester, b.addressee) and other <> auth.uid()
    );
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
alter table public.posts add column if not exists challenge text;
create index if not exists posts_challenge_idx on public.posts (challenge) where challenge is not null;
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

-- "Style My Friend": outfits you put together for a friend, from their closet
create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  to_user uuid not null references public.profiles (id) on delete cascade,
  item_ids text[] not null default '{}',
  note text not null default '' check (char_length(note) <= 140),
  created_at timestamptz not null default now()
);
create index if not exists suggestions_to_idx on public.suggestions (to_user, created_at desc);

-- DresUp Messenger: one-to-one chats between friends
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  recipient uuid not null references public.profiles (id) on delete cascade,
  body text not null default '' check (char_length(body) <= 1000),
  item_ids text[] not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now(),
  check (sender <> recipient),
  check (char_length(body) > 0 or cardinality(item_ids) > 0)
);
create index if not exists messages_pair_idx on public.messages (least(sender, recipient), greatest(sender, recipient), created_at desc);
create index if not exists messages_unread_idx on public.messages (recipient) where read_at is null;

-- in-app notifications (written by triggers below, never directly by the app)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('reaction', 'comment', 'friend_request', 'friend_accept', 'styled')),
  post_id uuid references public.posts (id) on delete cascade,
  suggestion_id uuid references public.suggestions (id) on delete cascade,
  emoji text,
  body text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

-- ───────────── security rules ─────────────
alter table public.profiles enable row level security;
alter table public.friendships enable row level security;
alter table public.items enable row level security;
alter table public.outfits enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.comments enable row level security;
alter table public.suggestions enable row level security;
alter table public.notifications enable row level security;
alter table public.messages enable row level security;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename in ('profiles','friendships','items','outfits','posts','reactions','comments','suggestions','notifications','messages')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create policy "profiles readable" on public.profiles for select to authenticated using (public.knows(id));
create policy "profiles own insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles own update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "friendships mine" on public.friendships for select to authenticated using (auth.uid() in (requester, addressee));
create policy "friendships request" on public.friendships for insert to authenticated with check (requester = auth.uid() and status = 'pending' and not public.is_blocked(requester, addressee));
create policy "friendships accept" on public.friendships for update to authenticated using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted' and not public.is_blocked(requester, addressee));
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

create policy "suggestions mine" on public.suggestions for select to authenticated using (auth.uid() in (from_user, to_user));
create policy "suggestions send" on public.suggestions for insert to authenticated with check (from_user = auth.uid() and public.are_friends(from_user, to_user));
create policy "suggestions remove" on public.suggestions for delete to authenticated using (auth.uid() in (from_user, to_user));

create policy "notifications mine" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "notifications mark read" on public.notifications for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications clear" on public.notifications for delete to authenticated using (user_id = auth.uid());

-- Messages: only the two people in a chat can read it; you can only message friends;
-- the only thing a recipient can change is the "read" time; senders can unsend.
create policy "messages mine" on public.messages for select to authenticated using (auth.uid() in (sender, recipient));
create policy "messages send" on public.messages for insert to authenticated with check (sender = auth.uid() and public.are_friends(sender, recipient));
create policy "messages mark read" on public.messages for update to authenticated using (recipient = auth.uid()) with check (recipient = auth.uid());
create policy "messages unsend" on public.messages for delete to authenticated using (sender = auth.uid());
revoke update on public.messages from authenticated;
grant update (read_at) on public.messages to authenticated;

-- live delivery (Supabase Realtime)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;

-- ───────────── notification triggers ─────────────
create or replace function public.notify_reaction() returns trigger language plpgsql security definer set search_path = '' as $$
declare owner uuid;
begin
  select user_id into owner from public.posts where id = new.post_id;
  if owner is not null and owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, kind, post_id, emoji) values (owner, new.user_id, 'reaction', new.post_id, new.emoji);
  end if;
  return new;
end $$;
drop trigger if exists on_reaction on public.reactions;
create trigger on_reaction after insert on public.reactions for each row execute function public.notify_reaction();

create or replace function public.notify_comment() returns trigger language plpgsql security definer set search_path = '' as $$
declare owner uuid;
begin
  select user_id into owner from public.posts where id = new.post_id;
  if owner is not null and owner <> new.user_id then
    insert into public.notifications (user_id, actor_id, kind, post_id, body) values (owner, new.user_id, 'comment', new.post_id, left(new.body, 80));
  end if;
  return new;
end $$;
drop trigger if exists on_comment on public.comments;
create trigger on_comment after insert on public.comments for each row execute function public.notify_comment();

create or replace function public.notify_friendship() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications (user_id, actor_id, kind) values (new.addressee, new.requester, 'friend_request');
  elsif tg_op = 'UPDATE' and new.status = 'accepted' and old.status <> 'accepted' then
    insert into public.notifications (user_id, actor_id, kind) values (new.requester, new.addressee, 'friend_accept');
  end if;
  return new;
end $$;
drop trigger if exists on_friendship on public.friendships;
create trigger on_friendship after insert or update on public.friendships for each row execute function public.notify_friendship();

create or replace function public.notify_suggestion() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifications (user_id, actor_id, kind, suggestion_id, body) values (new.to_user, new.from_user, 'styled', new.id, left(new.note, 80));
  return new;
end $$;
drop trigger if exists on_suggestion on public.suggestions;
create trigger on_suggestion after insert on public.suggestions for each row execute function public.notify_suggestion();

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
  -- the sign-up form asks "I'm 13 or older and agree to the Terms and Privacy Policy"
  if to_regclass('public.consents') is not null
     and coalesce(new.raw_user_meta_data ->> 'age_ok', '') = 'true'
     and coalesce(new.raw_user_meta_data ->> 'terms', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    insert into public.consents (user_id, terms_version, age_ok)
    values (new.id, new.raw_user_meta_data ->> 'terms', true)
    on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────── photo storage (PRIVATE) ─────────────
-- Photos can only be loaded by you and your accepted friends (the app asks for short-lived signed links).
insert into storage.buckets (id, name, public)
values ('closet', 'closet', false)
on conflict (id) do update set public = false;

drop policy if exists "closet own upload" on storage.objects;
drop policy if exists "closet own delete" on storage.objects;
drop policy if exists "closet visible to friends" on storage.objects;
create policy "closet own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "closet own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "closet visible to friends" on storage.objects for select to authenticated
  using (bucket_id = 'closet' and public.can_see(((storage.foldername(name))[1])::uuid));

-- ───────────── hardening ─────────────
-- Accepting a request may change the status only, never who the request is between.
revoke update on public.friendships from authenticated;
grant update (status) on public.friendships to authenticated;

-- Find someone by their exact @username (no browsing or prefix search of the user list).
create or replace function public.find_profile(uname text)
returns table (id uuid, username text, avatar jsonb)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.username, p.avatar from public.profiles p
  where auth.uid() is not null and lower(p.username) = lower(trim(leading '@' from trim(uname))) and p.id <> auth.uid()
    and not public.is_blocked(auth.uid(), p.id)
  limit 1;
$$;
revoke execute on function public.find_profile(text) from public, anon;
grant execute on function public.find_profile(text) to authenticated;

-- These only make sense for a signed-in user.
revoke execute on function public.are_friends(uuid, uuid), public.can_see(uuid), public.can_see_post(uuid), public.knows(uuid) from public, anon;
revoke execute on function public.is_blocked(uuid, uuid) from public, anon;
grant execute on function public.is_blocked(uuid, uuid) to authenticated;
grant execute on function public.are_friends(uuid, uuid), public.can_see(uuid), public.can_see_post(uuid), public.knows(uuid) to authenticated;

-- Size limits, so nobody can fill the free database or impersonate with lookalike names.
-- NOT VALID: applies to new and changed rows, without failing on anything already saved.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_username_format') then
    alter table public.profiles add constraint profiles_username_format check (username ~ '^[a-z0-9_.]{3,20}$') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_sizes') then
    alter table public.profiles add constraint profiles_sizes check (char_length(bio) <= 160 and char_length(mood) <= 40 and pg_column_size(avatar) <= 16384) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'items_sizes') then
    alter table public.items add constraint items_sizes check (char_length(category) <= 30 and coalesce(char_length(shape), 0) <= 30 and coalesce(char_length(color), 0) <= 30 and coalesce(char_length(color_name), 0) <= 40 and cardinality(tags) <= 20) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'outfits_sizes') then
    alter table public.outfits add constraint outfits_sizes check (coalesce(char_length(name), 0) <= 60 and cardinality(item_ids) <= 40 and pg_column_size(layout) <= 16384) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'posts_items_size') then
    alter table public.posts add constraint posts_items_size check (cardinality(item_ids) <= 40) not valid;
  end if;
end $$;

-- At most 30 friend requests waiting at once, so nobody can spam everyone.
create or replace function public.limit_friend_requests() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.friendships where requester = new.requester and status = 'pending') >= 30 then
    raise exception 'Too many friend requests waiting. Wait for some to be answered.';
  end if;
  return new;
end $$;
drop trigger if exists limit_requests on public.friendships;
create trigger limit_requests before insert on public.friendships for each row execute function public.limit_friend_requests();

-- Photos only: images up to 10 MB.
update storage.buckets set file_size_limit = 10485760, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'] where id = 'closet';

-- ───────────── fit battles ─────────────
-- Two friends each enter a look for a theme; their friends vote for 24 hours.
-- Every write goes through the functions below. Votes are secret: you only ever see your own,
-- and the totals appear once the battle has ended.
create table if not exists public.battles (
  id uuid primary key default gen_random_uuid(),
  challenger uuid not null references public.profiles (id) on delete cascade,
  opponent uuid not null references public.profiles (id) on delete cascade,
  theme text not null check (char_length(theme) between 1 and 60),
  challenger_image text not null,
  opponent_image text,
  status text not null default 'pending' check (status in ('pending', 'live', 'declined')),
  created_at timestamptz not null default now(),
  ends_at timestamptz,
  check (challenger <> opponent)
);
create index if not exists battles_challenger_idx on public.battles (challenger, created_at desc);
create index if not exists battles_opponent_idx on public.battles (opponent, created_at desc);

create table if not exists public.battle_votes (
  battle_id uuid not null references public.battles (id) on delete cascade,
  voter uuid not null references public.profiles (id) on delete cascade,
  side text not null check (side in ('a', 'b')),
  created_at timestamptz not null default now(),
  primary key (battle_id, voter)
);
create index if not exists battle_votes_voter_idx on public.battle_votes (voter);

alter table public.battles enable row level security;
alter table public.battle_votes enable row level security;
revoke insert, update, delete on public.battles from anon, authenticated;
revoke insert, update, delete on public.battle_votes from anon, authenticated;

-- A waiting or declined battle is seen by the two players only. A live one also by friends of either.
create or replace function public.can_see_battle(bid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.battles b
    where b.id = bid
      and (auth.uid() in (b.challenger, b.opponent)
           or (b.status = 'live' and (public.can_see(b.challenger) or public.can_see(b.opponent))))
  );
$$;

drop policy if exists "battles visible" on public.battles;
create policy "battles visible" on public.battles for select to authenticated using (public.can_see_battle(id));
drop policy if exists "battle votes mine" on public.battle_votes;
create policy "battle votes mine" on public.battle_votes for select to authenticated using (voter = auth.uid());

-- An entry must be a picture the player uploaded into their own battles folder.
-- Otherwise someone could point a battle at a stranger's private photo and expose it.
create or replace function public.own_battle_image(img text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null
     and img ~ ('^' || auth.uid()::text || '/battles/[0-9a-f-]{36}\.(png|jpg)$')
     and exists (select 1 from storage.objects o where o.bucket_id = 'closet' and o.name = img);
$$;

alter table public.notifications add column if not exists battle_id uuid references public.battles (id) on delete cascade;
alter table public.notifications drop constraint if exists notifications_kind_check;
alter table public.notifications add constraint notifications_kind_check
  check (kind in ('reaction', 'comment', 'friend_request', 'friend_accept', 'styled', 'battle', 'battle_live', 'gift', 'party', 'sale', 'listing'));

create or replace function public.start_battle(opp uuid, theme text, img text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  bid uuid;
begin
  if me is null then raise exception 'Not signed in'; end if;
  if not public.are_friends(me, opp) then raise exception 'You can only battle your friends'; end if;
  if char_length(coalesce(theme, '')) not between 1 and 60 then raise exception 'Pick a theme'; end if;
  if not public.own_battle_image(img) then raise exception 'That entry picture is not yours'; end if;
  if (select count(*) from public.battles where challenger = me and status = 'pending') >= 5 then
    raise exception 'You have 5 battles waiting already. Wait for some answers first.';
  end if;
  if exists (select 1 from public.battles where status = 'pending'
             and ((challenger = me and opponent = opp) or (challenger = opp and opponent = me))) then
    raise exception 'You already have a battle waiting with them';
  end if;
  insert into public.battles (challenger, opponent, theme, challenger_image) values (me, opp, theme, img) returning id into bid;
  insert into public.notifications (user_id, actor_id, kind, battle_id, body) values (opp, me, 'battle', bid, theme);
  return bid;
end $$;

create or replace function public.answer_battle(bid uuid, img text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  b public.battles;
begin
  select * into b from public.battles where id = bid for update;
  if b.id is null or b.opponent is distinct from auth.uid() then raise exception 'Battle not found'; end if;
  if b.status <> 'pending' then raise exception 'This battle was already answered'; end if;
  if not public.own_battle_image(img) then raise exception 'That entry picture is not yours'; end if;
  update public.battles set opponent_image = img, status = 'live', ends_at = now() + interval '24 hours' where id = bid;
  insert into public.notifications (user_id, actor_id, kind, battle_id, body) values (b.challenger, b.opponent, 'battle_live', bid, b.theme);
end $$;

-- The opponent can decline a waiting battle; the challenger can take it back.
create or replace function public.drop_battle(bid uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  b public.battles;
begin
  select * into b from public.battles where id = bid for update;
  if b.id is null or auth.uid() not in (b.challenger, b.opponent) then raise exception 'Battle not found'; end if;
  if b.status <> 'pending' then raise exception 'Only a waiting battle can be dropped'; end if;
  if auth.uid() = b.challenger then
    delete from public.battles where id = bid;
  else
    update public.battles set status = 'declined' where id = bid;
  end if;
end $$;

-- Vote, or change your vote, while the battle is live. Players can't vote in their own battle.
create or replace function public.vote_battle(bid uuid, pick text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  b public.battles;
begin
  select * into b from public.battles where id = bid;
  if b.id is null or not public.can_see_battle(bid) then raise exception 'Battle not found'; end if;
  if auth.uid() in (b.challenger, b.opponent) then raise exception 'You cannot vote in your own battle'; end if;
  if b.status <> 'live' or now() >= b.ends_at then raise exception 'Voting has closed'; end if;
  if pick not in ('a', 'b') then raise exception 'Pick a side'; end if;
  insert into public.battle_votes (battle_id, voter, side) values (bid, auth.uid(), pick)
    on conflict (battle_id, voter) do update set side = excluded.side, created_at = now();
end $$;

-- Your own vote, and the totals once voting has closed (null until then).
create or replace function public.battle_tallies(ids uuid[])
returns table (battle_id uuid, votes_a int, votes_b int, my_vote text)
language sql stable security definer set search_path = ''
as $$
  select b.id,
         case when b.status = 'live' and now() >= b.ends_at then (select count(*)::int from public.battle_votes v where v.battle_id = b.id and v.side = 'a') end,
         case when b.status = 'live' and now() >= b.ends_at then (select count(*)::int from public.battle_votes v where v.battle_id = b.id and v.side = 'b') end,
         (select v.side from public.battle_votes v where v.battle_id = b.id and v.voter = auth.uid())
  from public.battles b
  where b.id = any (ids[1:100]) and public.can_see_battle(b.id);
$$;

-- Your win / loss / draw record, counted by the database, so it can't be faked.
create or replace function public.my_battle_record()
returns table (wins int, losses int, draws int)
language sql stable security definer set search_path = ''
as $$
  with done as (
    select b.challenger = auth.uid() as mine_a,
           (select count(*) from public.battle_votes v where v.battle_id = b.id and v.side = 'a') as a,
           (select count(*) from public.battle_votes v where v.battle_id = b.id and v.side = 'b') as b
    from public.battles b
    where b.status = 'live' and now() >= b.ends_at and auth.uid() in (b.challenger, b.opponent)
  )
  select count(*) filter (where (mine_a and a > b) or (not mine_a and b > a))::int,
         count(*) filter (where (mine_a and a < b) or (not mine_a and b < a))::int,
         count(*) filter (where a = b)::int
  from done;
$$;

-- Entry pictures are visible to whoever can see the battle.
create or replace function public.battle_image_visible(img text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.battles b where img in (b.challenger_image, b.opponent_image) and public.can_see_battle(b.id));
$$;
drop policy if exists "battle pictures visible" on storage.objects;
create policy "battle pictures visible" on storage.objects for select to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[2] = 'battles' and public.battle_image_visible(name));

do $$
declare f text;
begin
  foreach f in array array['can_see_battle(uuid)', 'own_battle_image(text)', 'start_battle(uuid, text, text)', 'answer_battle(uuid, text)',
                           'drop_battle(uuid)', 'vote_battle(uuid, text)', 'battle_tallies(uuid[])', 'my_battle_record()', 'battle_image_visible(text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ───────────── first steps: the welcome bonus ─────────────
-- New people get a one-time 200 coins for trying the core of DressUp. The database checks
-- what it can see for itself (a saved fit, a styling job, something bought, a saved room, a friend
-- request either way) instead of trusting the app, and coin_log's unique index pays it only once.
create or replace function public.claim_welcome()
returns int
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  missing text[] := '{}';
begin
  if me is null then raise exception 'Log in first'; end if;
  if exists (select 1 from public.coin_log where user_id = me and source = 'welcome') then
    raise exception 'You already got your welcome bonus';
  end if;
  if not exists (select 1 from public.outfits where user_id = me) then missing := array_append(missing, 'save a fit'); end if;
  if not exists (select 1 from public.coin_log where user_id = me and source = 'job') then missing := array_append(missing, 'do a styling job'); end if;
  if not exists (select 1 from public.owned where user_id = me and paid > 0) then missing := array_append(missing, 'buy something at the Mall'); end if;
  if not exists (select 1 from public.rooms where user_id = me) then missing := array_append(missing, 'save your room'); end if;
  if not exists (select 1 from public.friendships where me in (requester, addressee)) then missing := array_append(missing, 'add a friend'); end if;
  if cardinality(missing) > 0 then
    raise exception 'Almost! Still to do: %', array_to_string(missing, ', ');
  end if;
  perform 1 from public.wallets where user_id = me for update;
  insert into public.wallets (user_id, coins) values (me, 0) on conflict (user_id) do nothing;
  insert into public.coin_log (user_id, source, ref, amount) values (me, 'welcome', 'once', 200);
  update public.wallets set coins = coins + 200, updated_at = now() where user_id = me;
  return 200;
end $$;
revoke execute on function public.claim_welcome() from public, anon;
grant execute on function public.claim_welcome() to authenticated;

-- ───────────── battle share links ─────────────
-- Anyone who can see a live battle can make a link to it ("vote for me!") and post it anywhere.
-- The link holds a random code, not the battle id. Opening it, a logged-in person learns only the
-- theme, who shared it and whether it's still on. The pictures stay friends-only: someone who
-- isn't friends with either player gets an "add them as a friend" button, nothing more.
create table if not exists public.battle_shares (
  token text primary key check (token ~ '^[0-9a-f]{20}$'),
  battle_id uuid not null references public.battles (id) on delete cascade,
  sharer uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (battle_id, sharer)
);
alter table public.battle_shares enable row level security;
revoke all on public.battle_shares from anon, authenticated;

create or replace function public.share_battle(bid uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  b public.battles;
  t text;
begin
  if me is null then raise exception 'Log in first'; end if;
  select * into b from public.battles where id = bid;
  if b.id is null or not public.can_see_battle(bid) then raise exception 'Battle not found'; end if;
  if b.status <> 'live' or now() >= b.ends_at then raise exception 'Only a live battle can be shared'; end if;
  select token into t from public.battle_shares where battle_id = bid and sharer = me;
  if t is not null then return t; end if;
  t := substr(replace(gen_random_uuid()::text, '-', ''), 1, 20);
  insert into public.battle_shares (token, battle_id, sharer) values (t, bid, me);
  return t;
end $$;

create or replace function public.battle_invite(tok text)
returns table (battle_id uuid, theme text, state text, ends_at timestamptz, sharer_id uuid, sharer_name text,
               can_see boolean, is_friend boolean, request_sent boolean, is_me boolean)
language sql stable security definer set search_path = ''
as $$
  select b.id, b.theme,
         case when b.status <> 'live' then 'gone' when now() >= b.ends_at then 'ended' else 'live' end,
         b.ends_at, s.sharer, p.username,
         public.can_see_battle(b.id),
         public.are_friends(auth.uid(), s.sharer),
         exists (select 1 from public.friendships f where f.status = 'pending'
                 and ((f.requester = auth.uid() and f.addressee = s.sharer) or (f.requester = s.sharer and f.addressee = auth.uid()))),
         auth.uid() = s.sharer
  from public.battle_shares s
  join public.battles b on b.id = s.battle_id
  join public.profiles p on p.id = s.sharer
  where auth.uid() is not null and tok ~ '^[0-9a-f]{20}$' and s.token = tok
    and not public.is_blocked(auth.uid(), s.sharer);
$$;

do $$
declare f text;
begin
  foreach f in array array['share_battle(uuid)', 'battle_invite(text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ───────────── coins, the Mall and rooms ─────────────
-- A small economy. Coins live here, not in your profile, and only change through the functions
-- below: they decide how much each activity pays, cap it per day, check what they can
-- (that your post exists, that you really won the battle), look up prices themselves, and take
-- coins and hand over the item in one step. Nobody can write to these tables directly.
create table if not exists public.wallets (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  coins int not null default 0 check (coins >= 0),
  streak int not null default 0,
  last_daily date,
  updated_at timestamptz not null default now()
);
create table if not exists public.coin_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null,
  ref text,
  amount int not null,
  day date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now()
);
create index if not exists coin_log_day_idx on public.coin_log (user_id, day, source);
-- the same thing (a battle, a post, a quest, a purchase) can only pay out once
create unique index if not exists coin_log_once on public.coin_log (user_id, source, ref) where ref is not null;

-- what the Mall sells. Prices are generated from the app's catalogue (scripts/shop-sql.mjs).
create table if not exists public.shop_items (
  id text primary key,
  price int not null check (price >= 0),
  kind text not null check (kind in ('wear', 'decor'))
);
-- 'rare' / 'legendary': Mystery Box pieces. Never sold, only given out by open_box().
alter table public.shop_items drop constraint if exists shop_items_kind_check;
alter table public.shop_items add constraint shop_items_kind_check check (kind in ('wear', 'decor', 'rare', 'legendary'));
create table if not exists public.owned (
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_id text not null references public.shop_items (id) on delete cascade,
  paid int not null default 0,
  bought_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
create table if not exists public.rooms (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  layout jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.wallets enable row level security;
alter table public.coin_log enable row level security;
alter table public.shop_items enable row level security;
alter table public.owned enable row level security;
alter table public.rooms enable row level security;
drop policy if exists "own wallet" on public.wallets;
create policy "own wallet" on public.wallets for select to authenticated using (user_id = auth.uid());
drop policy if exists "own coin log" on public.coin_log;
create policy "own coin log" on public.coin_log for select to authenticated using (user_id = auth.uid());
drop policy if exists "shop readable" on public.shop_items;
create policy "shop readable" on public.shop_items for select to authenticated using (true);
-- friends can see what you own (so they can style you in it) and visit your room
drop policy if exists "owned visible" on public.owned;
create policy "owned visible" on public.owned for select to authenticated using (public.can_see(user_id));
drop policy if exists "rooms visible" on public.rooms;
create policy "rooms visible" on public.rooms for select to authenticated using (public.can_see(user_id));

-- the deal of the day: one paid item, 30% off, the same for everyone, changes at midnight UTC
create or replace function public.todays_deal()
returns table (item_id text, price int, deal_price int)
language sql stable security definer set search_path = ''
as $$
  select s.id, s.price, (s.price * 7 / 10)::int
  from public.shop_items s
  where s.price > 0
  order by md5(s.id || (now() at time zone 'utc')::date::text)
  limit 1;
$$;

-- your coins, streak, and what you've earned today (per activity)
create or replace function public.my_wallet()
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  w public.wallets;
  today date := (now() at time zone 'utc')::date;
begin
  if me is null then raise exception 'Not signed in'; end if;
  insert into public.wallets (user_id) values (me) on conflict do nothing;
  select * into w from public.wallets where user_id = me;
  return jsonb_build_object(
    'coins', w.coins,
    'streak', case when w.last_daily >= today - 1 then w.streak else 0 end,
    'dailyClaimed', w.last_daily = today,
    'today', coalesce((select jsonb_object_agg(source, n) from (
       select source, count(*) as n from public.coin_log where user_id = me and day = today and amount > 0 group by source) t), '{}'::jsonb)
  );
end $$;

-- the daily bonus: 30 coins, +10 for each day in a row (up to 90), and +50 on every 7th day
create or replace function public.claim_daily()
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  w public.wallets;
  today date := (now() at time zone 'utc')::date;
  st int;
  amt int;
begin
  if me is null then raise exception 'Not signed in'; end if;
  insert into public.wallets (user_id) values (me) on conflict do nothing;
  select * into w from public.wallets where user_id = me for update;
  if w.last_daily = today then raise exception 'You already got today''s bonus. Come back tomorrow!'; end if;
  st := case when w.last_daily = today - 1 then w.streak + 1 else 1 end;
  amt := 20 + 10 * least(st, 7) + case when st % 7 = 0 then 50 else 0 end;
  update public.wallets set coins = coins + amt, streak = st, last_daily = today, updated_at = now() where user_id = me;
  insert into public.coin_log (user_id, source, ref, amount) values (me, 'daily', today::text, amt);
  return jsonb_build_object('amount', amt, 'streak', st, 'coins', w.coins + amt);
end $$;

-- Coins for doing things. What each pays and how often is decided here, not by the app.
--   walk      a Red Carpet walk               10        5 a day
--   rush      a Style Rush round (score 0-100) score/5   3 a day
--   quest     a daily quest                   25        3 a day, each quest once
--   post      a post you just made            5 / Fit Check 15 / challenge entry 25   6 a day, each post once
--   battle    a battle you won (or drew)      60 / 20   each battle once
--   vote      voting in a friend's battle     3         5 a day, each battle once
--   party     after a party you went to       15 (+40 best dressed, +20 host)  3 a day, each party once
create or replace function public.earn(src text, ref text default null, score int default 0)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  amt int;
  cap int;
  done int;
  p public.posts;
  b public.battles;
  a int; bv int;
  bal int;
  ph uuid; pc timestamptz; pe timestamptz;
begin
  if me is null then raise exception 'Not signed in'; end if;
  insert into public.wallets (user_id) values (me) on conflict do nothing;
  perform 1 from public.wallets where user_id = me for update; -- one at a time per person, so caps can't be raced

  if src = 'walk' then
    amt := 10; cap := 5; ref := null;
  elsif src = 'rush' then
    amt := greatest(0, least(coalesce(score, 0), 100)) / 5; cap := 3; ref := null;
  -- games played on the phone (the runway walk, the rival) can't be checked here,
  -- so they pay little and only a few times a day
  elsif src = 'runway' then
    -- harder levels pay more: easy ½×, normal 1×, hard 1½×, expert 2× (so 10 to 40 for a perfect walk)
    amt := (greatest(0, least(coalesce(score, 0), 100)) / 5)
      * (case ref when 'easy' then 2 when 'hard' then 6 when 'expert' then 8 else 4 end) / 4;
    cap := 3; ref := null;
  elsif src = 'rival' then
    amt := 30; cap := 3; ref := null;
  elsif src = 'party' then
    -- after a party: 15 for being there, +40 for best dressed (most votes, ties share), +20 for a
    -- host whose party had at least 2 other guests. Once per party, 3 parties a day, and only for
    -- parties that stayed open for at least an hour.
    if ref is null or ref !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then raise exception 'Party not found'; end if;
    select pt.host, pt.created_at, pt.ends_at into ph, pc, pe from public.parties pt where pt.id = ref::uuid;
    if ph is null or not exists (select 1 from public.party_guests g where g.party_id = ref::uuid and g.user_id = me and g.image is not null) then
      raise exception 'You weren''t at that party';
    end if;
    if now() < pe then raise exception 'The party isn''t over yet'; end if;
    if pe - pc < interval '1 hour' then raise exception 'That party was too short for coins'; end if;
    amt := 15;
    select coalesce(max(n), 0) into a from (select count(*) as n from public.party_votes v where v.party_id = ref::uuid group by v.pick) x;
    if a > 0 and (select count(*) from public.party_votes v where v.party_id = ref::uuid and v.pick = me) = a then amt := amt + 40; end if;
    if ph = me and (select count(*) from public.party_guests g where g.party_id = ref::uuid and g.image is not null and g.user_id <> me) >= 2 then amt := amt + 20; end if;
    cap := 3;
  elsif src = 'job' then
    -- Jobs: the judges' total (out of 30) plus the wish bonus, capped at 30, five paid gigs a day
    amt := greatest(0, least(coalesce(score, 0), 30)); cap := 5; ref := null;
  elsif src = 'quiz' then
    amt := 50; cap := null; ref := 'dna'; -- once ever
  elsif src = 'quest' then
    if ref is null or ref !~ '^[a-z0-9-]{1,30}$' then raise exception 'Unknown quest'; end if;
    ref := today::text || ':' || ref; amt := 25; cap := 3;
  elsif src = 'post' then
    select * into p from public.posts where id = ref::uuid and user_id = me;
    if not found then raise exception 'That post isn''t yours'; end if;
    if p.created_at < now() - interval '1 hour' then raise exception 'Coins are for new posts'; end if;
    amt := case when p.challenge is not null then 25 when p.kind = 'check' then 15 else 5 end; cap := 6;
  elsif src = 'battle' then
    select * into b from public.battles where id = ref::uuid and me in (challenger, opponent);
    if not found or b.status <> 'live' or now() < b.ends_at then raise exception 'That battle isn''t over'; end if;
    select count(*) filter (where side = 'a'), count(*) filter (where side = 'b') into a, bv from public.battle_votes where battle_id = b.id;
    if a = bv then amt := 20;
    elsif (a > bv) = (b.challenger = me) then amt := 60;
    else raise exception 'Only winners get battle coins'; end if;
    cap := null;
  elsif src = 'vote' then
    if not exists (select 1 from public.battle_votes where battle_id = ref::uuid and voter = me) then raise exception 'Vote first'; end if;
    amt := 3; cap := 5;
  else
    raise exception 'Unknown activity';
  end if;

  if cap is not null then
    select count(*) into done from public.coin_log where user_id = me and source = src and day = today;
    if done >= cap then
      return jsonb_build_object('amount', 0, 'capped', true, 'coins', (select coins from public.wallets where user_id = me));
    end if;
  end if;
  if ref is not null and exists (select 1 from public.coin_log where user_id = me and source = src and coin_log.ref = earn.ref) then
    return jsonb_build_object('amount', 0, 'already', true, 'coins', (select coins from public.wallets where user_id = me));
  end if;

  insert into public.coin_log (user_id, source, ref, amount) values (me, src, ref, amt);
  update public.wallets set coins = coins + amt, updated_at = now() where user_id = me returning coins into bal;
  return jsonb_build_object('amount', amt, 'coins', bal);
end $$;

-- Buy something from the Mall. The price comes from shop_items (and today's deal), never the app.
create or replace function public.buy(item text)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  cost int;
  deal record;
  bal int;
begin
  if me is null then raise exception 'Not signed in'; end if;
  select price into cost from public.shop_items where id = item and kind in ('wear', 'decor');
  if cost is null then raise exception 'That isn''t for sale'; end if;
  if cost = 0 then raise exception 'That one is free, it''s already yours'; end if;
  select * into deal from public.todays_deal();
  if deal.item_id = item then cost := deal.deal_price; end if;
  insert into public.wallets (user_id) values (me) on conflict do nothing;
  select coins into bal from public.wallets where user_id = me for update;
  if exists (select 1 from public.owned where user_id = me and item_id = item) then raise exception 'You already own this'; end if;
  if bal < cost then raise exception 'Not enough coins yet (% more needed)', cost - bal; end if;
  update public.wallets set coins = coins - cost, updated_at = now() where user_id = me returning coins into bal;
  insert into public.owned (user_id, item_id, paid) values (me, item, cost);
  insert into public.coin_log (user_id, source, ref, amount) values (me, 'buy', item, -cost);
  return jsonb_build_object('coins', bal, 'paid', cost);
end $$;

-- Save your room. Only decor you own (or free decor) can go in it, and the layout is size-limited.
create or replace function public.save_room(layout jsonb)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  ids text[];
  bad text;
begin
  if me is null then raise exception 'Not signed in'; end if;
  if jsonb_typeof(layout) <> 'object' or jsonb_typeof(coalesce(layout -> 'items', '[]'::jsonb)) <> 'array' then raise exception 'That room doesn''t look right'; end if;
  if pg_column_size(layout) > 8000 or jsonb_array_length(coalesce(layout -> 'items', '[]'::jsonb)) > 40 then raise exception 'Too much in one room (40 things max)'; end if;
  if exists (select 1 from jsonb_array_elements(coalesce(layout -> 'items', '[]'::jsonb)) e
             where jsonb_typeof(e) <> 'object' or jsonb_typeof(e -> 'id') <> 'string'
                or jsonb_typeof(e -> 'x') <> 'number' or jsonb_typeof(e -> 'y') <> 'number'
                or (e ->> 'x')::numeric not between 0 and 100 or (e ->> 'y')::numeric not between 0 and 100) then
    raise exception 'That room doesn''t look right';
  end if;
  ids := array(select e ->> 'id' from jsonb_array_elements(coalesce(layout -> 'items', '[]'::jsonb)) e)
         || array_remove(array[layout ->> 'wall', layout ->> 'floor'], null);
  select i into bad from unnest(ids) i
  where not exists (select 1 from public.shop_items s where s.id = i and s.kind = 'decor'
                    and (s.price = 0 or exists (select 1 from public.owned o where o.user_id = me and o.item_id = i)))
  limit 1;
  if bad is not null then raise exception 'You don''t own %', bad; end if;
  insert into public.rooms (user_id, layout, updated_at) values (me, layout, now())
  on conflict (user_id) do update set layout = excluded.layout, updated_at = now();
end $$;

-- Send coins to a friend. Limits stop a second account from farming coins for a main one:
-- 5–200 a gift, 3 gifts and 300 coins a day out, 500 a day in, and only between friends.
create or replace function public.gift_coins(to_user uuid, amount int, note text default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  sent_n int; sent_sum int; got_sum int;
  bal int;
begin
  if me is null then raise exception 'Not signed in'; end if;
  if to_user is null or to_user = me then raise exception 'Pick a friend to send coins to'; end if;
  if not public.are_friends(me, to_user) then raise exception 'You can only send coins to friends'; end if;
  if amount is null or amount < 5 or amount > 200 then raise exception 'Send between 5 and 200 coins'; end if;
  if note is not null and char_length(note) > 60 then raise exception 'Keep the note under 60 characters'; end if;
  insert into public.wallets (user_id) values (me), (to_user) on conflict do nothing;
  -- lock both wallets, always in the same order, so two gifts can't race or deadlock
  perform 1 from public.wallets where user_id in (me, to_user) order by user_id for update;
  select count(*), coalesce(-sum(c.amount), 0) into sent_n, sent_sum from public.coin_log c where c.user_id = me and c.source = 'gift-out' and c.day = today;
  if sent_n >= 3 then raise exception 'You can send 3 gifts a day. Try again tomorrow'; end if;
  if sent_sum + amount > 300 then raise exception 'You can send up to 300 coins a day (% left today)', 300 - sent_sum; end if;
  select coalesce(sum(c.amount), 0) into got_sum from public.coin_log c where c.user_id = to_user and c.source = 'gift-in' and c.day = today;
  if got_sum + amount > 500 then raise exception 'Your friend has had enough gifts for today. Try tomorrow'; end if;
  select coins into bal from public.wallets where user_id = me;
  if bal < amount then raise exception 'Not enough coins (you have %)', bal; end if;
  update public.wallets set coins = coins - amount, updated_at = now() where user_id = me returning coins into bal;
  update public.wallets set coins = coins + amount, updated_at = now() where user_id = to_user;
  insert into public.coin_log (user_id, source, ref, amount) values (me, 'gift-out', null, -amount), (to_user, 'gift-in', null, amount);
  insert into public.notifications (user_id, actor_id, kind, body) values (to_user, me, 'gift', amount::text || coalesce(' · ' || nullif(trim(note), ''), ''));
  return jsonb_build_object('coins', bal, 'sent', amount);
end $$;

do $$
declare f text;
begin
  foreach f in array array['todays_deal()', 'my_wallet()', 'claim_daily()', 'earn(text, text, int)', 'buy(text)', 'save_room(jsonb)', 'gift_coins(uuid, int, text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- shop prices (generated by scripts/shop-sql.mjs: don't edit by hand)
-- @shop-prices-start
insert into public.shop_items (id, price, kind) values
  ('starter-lumiere-pearl-gown', 900, 'wear'),
  ('starter-lumiere-boucle-jacket', 650, 'wear'),
  ('starter-lumiere-boucle-mini', 380, 'wear'),
  ('starter-lumiere-quilted-bag', 520, 'wear'),
  ('starter-lumiere-ballet-flats', 240, 'wear'),
  ('starter-lumiere-pearl-choker', 300, 'wear'),
  ('starter-oyin-gold-agbada', 850, 'wear'),
  ('starter-oyin-ruby-gele', 420, 'wear'),
  ('starter-oyin-adire-kaftan', 480, 'wear'),
  ('starter-oyin-lace-gown', 780, 'wear'),
  ('starter-oyin-coral-beads', 360, 'wear'),
  ('starter-oyin-beaded-clutch', 300, 'wear'),
  ('starter-kiki-holo-puffer', 700, 'wear'),
  ('starter-kiki-candy-platforms', 450, 'wear'),
  ('starter-kiki-pixel-tee', 260, 'wear'),
  ('starter-kiki-vinyl-skirt', 320, 'wear'),
  ('starter-kiki-cyber-shades', 220, 'wear'),
  ('starter-kiki-star-clips', 150, 'wear'),
  ('starter-velour-suit-jacket', 600, 'wear'),
  ('starter-velour-suit-flares', 360, 'wear'),
  ('starter-velour-paisley-shirt', 320, 'wear'),
  ('starter-velour-cream-fur', 950, 'wear'),
  ('starter-velour-gold-heels', 400, 'wear'),
  ('starter-draft-biker-jacket', 640, 'wear'),
  ('starter-draft-studded-boots', 420, 'wear'),
  ('starter-draft-mohair-cardi', 380, 'wear'),
  ('starter-draft-tartan-kilt', 300, 'wear'),
  ('starter-draft-skull-tee', 220, 'wear'),
  ('starter-draft-heavy-chain', 350, 'wear'),
  ('starter-obliq-giant-hoodie', 620, 'wear'),
  ('starter-obliq-shrug-puffer', 880, 'wear'),
  ('starter-obliq-runners', 560, 'wear'),
  ('starter-obliq-sock-boots', 520, 'wear'),
  ('starter-obliq-puddle-jeans', 420, 'wear'),
  ('starter-obliq-track-jacket', 480, 'wear'),
  ('starter-obliq-shield-shades', 300, 'wear'),
  ('starter-obliq-bin-bag-tote', 390, 'wear'),
  ('starter-obliq-utility-maxi', 380, 'wear'),
  ('starter-obliq-00-tee', 280, 'wear'),
  ('starter-obliq-worn-cap', 200, 'wear'),
  ('starter-fiorelli-floral-blazer', 760, 'wear'),
  ('starter-fiorelli-baroque-shirt', 420, 'wear'),
  ('starter-fiorelli-mono-tote', 640, 'wear'),
  ('starter-fiorelli-mono-flares', 520, 'wear'),
  ('starter-fiorelli-velvet-loafers', 460, 'wear'),
  ('starter-fiorelli-jacquard-gown', 980, 'wear'),
  ('starter-fiorelli-pearl-hoops', 280, 'wear'),
  ('starter-fiorelli-paisley-scarf', 300, 'wear'),
  ('starter-fiorelli-round-shades', 260, 'wear'),
  ('starter-fiorelli-pastel-blazer', 600, 'wear'),
  ('starter-riff-electric-guitar', 650, 'wear'),
  ('starter-riff-acoustic-guitar', 480, 'wear'),
  ('starter-riff-keytar', 520, 'wear'),
  ('starter-riff-gold-mic', 260, 'wear'),
  ('starter-riff-boombox', 340, 'wear'),
  ('starter-riff-film-camera', 300, 'wear'),
  ('starter-riff-pro-deck', 360, 'wear'),
  ('starter-riff-racket', 220, 'wear'),
  ('starter-oyin-aso-ebi-fan', 240, 'wear'),
  ('starter-frames-black-cateye', 260, 'wear'),
  ('starter-frames-tort-cateye', 280, 'wear'),
  ('starter-frames-red-cateye', 300, 'wear'),
  ('starter-frames-rose-oval', 220, 'wear'),
  ('starter-frames-espresso-oval', 220, 'wear'),
  ('starter-frames-clear-square', 200, 'wear'),
  ('starter-frames-chrome-shield', 380, 'wear'),
  ('starter-frames-rainbow-shield', 360, 'wear'),
  ('starter-frames-olive-aviator', 320, 'wear'),
  ('starter-frames-blue-aviator', 320, 'wear'),
  ('starter-velour-butter-slip', 480, 'wear'),
  ('starter-velour-faux-fur', 860, 'wear'),
  ('starter-fiorelli-knit-polo', 360, 'wear'),
  ('starter-fiorelli-napoleon', 720, 'wear'),
  ('starter-obliq-leather-wide', 540, 'wear'),
  ('starter-draft-plaid-henley', 260, 'wear'),
  ('starter-lumiere-butter-blazer', 640, 'wear'),
  ('starter-lumiere-snake-maxi', 420, 'wear'),
  ('starter-lumiere-gem-belt', 360, 'wear'),
  ('starter-lumiere-tailored-coat', 780, 'wear'),
  ('starter-oyin-adire-polo', 300, 'wear'),
  ('starter-oyin-kente-belt', 260, 'wear'),
  ('starter-oyin-asooke-maxi', 440, 'wear'),
  ('starter-oyin-lace-shirt', 340, 'wear'),
  ('starter-kiki-holo-belt', 240, 'wear'),
  ('starter-kiki-pixel-polo', 220, 'wear'),
  ('starter-kiki-candy-chain', 200, 'wear'),
  ('starter-velour-western-belt', 300, 'wear'),
  ('starter-velour-paisley-silk', 360, 'wear'),
  ('starter-velour-velvet-coat', 680, 'wear'),
  ('starter-draft-studded-belt', 220, 'wear'),
  ('starter-draft-tartan-maxi', 300, 'wear'),
  ('starter-draft-skull-polo', 240, 'wear'),
  ('starter-obliq-stone-belt', 340, 'wear'),
  ('starter-obliq-sheer-shirt', 380, 'wear'),
  ('starter-obliq-croc-trousers', 520, 'wear'),
  ('starter-obliq-utility-jacket', 560, 'wear'),
  ('starter-fiorelli-tipped-polo', 340, 'wear'),
  ('starter-fiorelli-sorbet-polo', 300, 'wear'),
  ('starter-fiorelli-croc-belt', 380, 'wear'),
  ('starter-fiorelli-silk-tie', 260, 'wear'),
  ('starter-riff-aqua-polo', 240, 'wear'),
  ('starter-riff-track-shorts', 200, 'wear'),
  ('starter-riff-utility-belt', 180, 'wear'),
  ('starter-frames-snake-cateye', 300, 'wear'),
  ('starter-frames-gold-oval', 260, 'wear'),
  ('starter-frames-sorbet-shield', 340, 'wear'),
  ('starter-lumiere-croc-padlock', 950, 'wear'),
  ('starter-lumiere-pearl-clutch', 520, 'wear'),
  ('starter-velour-black-padlock', 780, 'wear'),
  ('starter-velour-gold-micro', 420, 'wear'),
  ('starter-fiorelli-mono-saddle', 680, 'wear'),
  ('starter-kiki-holo-micro', 360, 'wear'),
  ('starter-oyin-ankara-clutch', 400, 'wear'),
  ('starter-obliq-croc-duffel', 640, 'wear'),
  ('starter-kiki-glitter-clogs', 300, 'wear'),
  ('starter-obliq-platform-clogs', 420, 'wear'),
  ('decor-wall-lilac', 0, 'decor'),
  ('decor-wall-cream', 0, 'decor'),
  ('decor-wall-candy', 120, 'decor'),
  ('decor-wall-mint', 120, 'decor'),
  ('decor-wall-graffiti', 260, 'decor'),
  ('decor-wall-damask', 280, 'decor'),
  ('decor-wall-hearts', 160, 'decor'),
  ('decor-wall-stars', 180, 'decor'),
  ('decor-wall-butterfly', 220, 'decor'),
  ('decor-wall-checker', 150, 'decor'),
  ('decor-wall-brick', 160, 'decor'),
  ('decor-wall-wood', 140, 'decor'),
  ('decor-wall-clouds', 200, 'decor'),
  ('decor-wall-ankara', 240, 'decor'),
  ('decor-floor-wood', 0, 'decor'),
  ('decor-floor-grey', 0, 'decor'),
  ('decor-floor-neon', 240, 'decor'),
  ('decor-floor-herringbone', 200, 'decor'),
  ('decor-floor-terrazzo', 180, 'decor'),
  ('decor-floor-cloud', 220, 'decor'),
  ('decor-floor-turf', 160, 'decor'),
  ('decor-floor-rainbow', 200, 'decor'),
  ('decor-floor-ankara', 240, 'decor'),
  ('decor-floor-velvet', 260, 'decor'),
  ('decor-floor-pink', 100, 'decor'),
  ('decor-floor-checker', 140, 'decor'),
  ('decor-floor-dark', 120, 'decor'),
  ('decor-floor-marble', 220, 'decor'),
  ('decor-bed', 0, 'decor'),
  ('decor-plant', 0, 'decor'),
  ('decor-rug', 0, 'decor'),
  ('decor-fluffy-rug', 140, 'decor'),
  ('decor-beanbag', 150, 'decor'),
  ('decor-lamp', 120, 'decor'),
  ('decor-rack', 260, 'decor'),
  ('decor-vanity', 320, 'decor'),
  ('decor-armchair', 240, 'decor'),
  ('decor-butterfly-chair', 280, 'decor'),
  ('decor-side-table', 90, 'decor'),
  ('decor-record-player', 200, 'decor'),
  ('decor-crt', 240, 'decor'),
  ('decor-cat-bed', 130, 'decor'),
  ('decor-monstera', 90, 'decor'),
  ('decor-shoe-shelf', 220, 'decor'),
  ('decor-canopy-bed', 480, 'decor'),
  ('decor-window', 140, 'decor'),
  ('decor-mirror', 180, 'decor'),
  ('decor-poster-star', 60, 'decor'),
  ('decor-poster-heart', 60, 'decor'),
  ('decor-neon', 300, 'decor'),
  ('decor-shelf', 110, 'decor'),
  ('decor-clock', 70, 'decor'),
  ('decor-frames', 80, 'decor'),
  ('decor-records', 150, 'decor'),
  ('decor-fairy-lights', 110, 'decor'),
  ('decor-disco', 260, 'decor'),
  ('decor-guitar-wall', 220, 'decor'),
  ('decor-skate-rack', 180, 'decor'),
  ('decor-dj-decks', 420, 'decor'),
  ('decor-gaming-desk', 480, 'decor'),
  ('decor-drum-kit', 520, 'decor'),
  ('decor-keyboard', 360, 'decor'),
  ('decor-lava-lamp', 90, 'decor'),
  ('decor-aquarium', 300, 'decor'),
  ('decor-bookshelf', 210, 'decor'),
  ('decor-teddy', 160, 'decor'),
  ('decor-dog-bed', 190, 'decor'),
  ('decor-cloud-lamp', 150, 'decor'),
  ('decor-lanterns', 120, 'decor'),
  ('decor-neon-heart', 200, 'decor'),
  ('decor-hoop', 170, 'decor'),
  ('decor-sofa', 340, 'decor'),
  ('decor-arcade', 560, 'decor'),
  ('decor-mini-fridge', 140, 'decor'),
  ('decor-surfboard', 160, 'decor'),
  ('decor-polaroids', 90, 'decor'),
  ('starter-pixel-shades', 0, 'rare'),
  ('starter-galaxy-hoodie', 0, 'rare'),
  ('starter-holo-puffer', 0, 'rare'),
  ('starter-flame-jeans', 0, 'rare'),
  ('starter-snow-ushanka', 0, 'rare'),
  ('starter-angel-halo', 0, 'rare'),
  ('starter-holo-sneakers', 0, 'rare'),
  ('starter-leopard-ushanka', 0, 'rare'),
  ('starter-diamond-crown', 0, 'legendary'),
  ('starter-diamond-grillz', 0, 'legendary'),
  ('starter-holo-gown', 0, 'legendary'),
  ('starter-galaxy-tux', 0, 'legendary'),
  ('starter-liquid-metal-dress', 0, 'rare'),
  ('starter-croc-bag', 0, 'rare'),
  ('starter-crystal-jumpsuit', 0, 'rare'),
  ('starter-gold-sequin-agbada', 0, 'legendary')
on conflict (id) do update set price = excluded.price, kind = excluded.kind;
-- @shop-prices-end

-- ───────────── live updates (Supabase Realtime) ─────────────
-- ───────────── parties ─────────────
-- A host invites up to 12 friends to a themed party that lasts 2, 6 or 24 hours. Guests arrive by
-- posting a picture of their look, and everyone who arrived votes for best dressed (votes are secret
-- until the party ends). Only the host and the people invited can see a party or its pictures.
-- Every write goes through the functions below.
create table if not exists public.parties (
  id uuid primary key default gen_random_uuid(),
  host uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  theme text not null check (theme ~ '^[a-z0-9-]{1,30}$'),
  venue text not null check (venue ~ '^[a-z0-9-]{1,30}$'),
  created_at timestamptz not null default now(),
  ends_at timestamptz not null,
  updated_at timestamptz not null default now()
);
create index if not exists parties_host_idx on public.parties (host, created_at desc);

create table if not exists public.party_guests (
  party_id uuid not null references public.parties (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  image text,
  arrived_at timestamptz,
  primary key (party_id, user_id)
);
create index if not exists party_guests_user_idx on public.party_guests (user_id);

create table if not exists public.party_votes (
  party_id uuid not null references public.parties (id) on delete cascade,
  voter uuid not null references public.profiles (id) on delete cascade,
  pick uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (party_id, voter)
);

alter table public.parties enable row level security;
alter table public.party_guests enable row level security;
alter table public.party_votes enable row level security;
revoke insert, update, delete on public.parties from anon, authenticated;
revoke insert, update, delete on public.party_guests from anon, authenticated;
revoke insert, update, delete on public.party_votes from anon, authenticated;

create or replace function public.can_see_party(pid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null and exists (select 1 from public.party_guests g where g.party_id = pid and g.user_id = auth.uid());
$$;

drop policy if exists "parties visible to guests" on public.parties;
create policy "parties visible to guests" on public.parties for select to authenticated using (public.can_see_party(id));
drop policy if exists "party guests visible to guests" on public.party_guests;
create policy "party guests visible to guests" on public.party_guests for select to authenticated using (public.can_see_party(party_id));
drop policy if exists "party votes mine" on public.party_votes;
create policy "party votes mine" on public.party_votes for select to authenticated using (voter = auth.uid());

alter table public.notifications add column if not exists party_id uuid references public.parties (id) on delete cascade;
-- (the 'party' notification kind is allowed in the notifications_kind_check above)

create or replace function public.host_party(title text, theme text, venue text, hours int, guests uuid[])
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  pid uuid;
  g uuid;
  invited uuid[];
begin
  if me is null then raise exception 'Not signed in'; end if;
  if char_length(coalesce(btrim(title), '')) not between 1 and 40 then raise exception 'Give your party a name (up to 40 letters)'; end if;
  if coalesce(theme, '') !~ '^[a-z0-9-]{1,30}$' or coalesce(venue, '') !~ '^[a-z0-9-]{1,30}$' then raise exception 'Pick a theme and a venue'; end if;
  if hours is null or hours not in (2, 6, 24) then raise exception 'A party lasts 2, 6 or 24 hours'; end if;
  select array_agg(distinct x) into invited from unnest(coalesce(guests, '{}')) x where x is not null and x <> me;
  if invited is null or cardinality(invited) < 1 then raise exception 'Invite at least one friend'; end if;
  if cardinality(invited) > 12 then raise exception 'You can invite up to 12 friends'; end if;
  foreach g in array invited loop
    if not public.are_friends(me, g) then raise exception 'You can only invite your friends'; end if;
  end loop;
  if (select count(*) from public.parties where host = me and ends_at > now()) >= 2 then
    raise exception 'You already have 2 parties going. Let one finish first.';
  end if;
  if (select count(*) from public.parties where host = me and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'You can host 3 parties a day. Rest those feet!';
  end if;
  insert into public.parties (host, title, theme, venue, ends_at)
    values (me, btrim(title), theme, venue, now() + make_interval(hours => hours)) returning id into pid;
  insert into public.party_guests (party_id, user_id) values (pid, me);
  insert into public.party_guests (party_id, user_id) select pid, x from unnest(invited) x;
  insert into public.notifications (user_id, actor_id, kind, party_id, body) select x, me, 'party', pid, btrim(title) from unnest(invited) x;
  return pid;
end $$;

-- A guest's look must be a picture they uploaded into their own parties folder.
create or replace function public.own_party_image(img text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select auth.uid() is not null
     and img ~ ('^' || auth.uid()::text || '/parties/[0-9a-f-]{36}\.(png|jpg)$')
     and exists (select 1 from storage.objects o where o.bucket_id = 'closet' and o.name = img);
$$;

-- Arrive, or change outfit (it's a party). Returns the picture it replaced, for the app to delete.
create or replace function public.arrive_party(pid uuid, img text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  old text;
  ends timestamptz;
begin
  select p.ends_at into ends from public.parties p where p.id = pid;
  if ends is null or not exists (select 1 from public.party_guests where party_id = pid and user_id = me) then raise exception 'Party not found'; end if;
  if now() >= ends then raise exception 'This party is over'; end if;
  if not public.own_party_image(img) then raise exception 'That picture is not yours'; end if;
  select image into old from public.party_guests where party_id = pid and user_id = me for update;
  update public.party_guests set image = img, arrived_at = coalesce(arrived_at, now()) where party_id = pid and user_id = me;
  update public.parties set updated_at = now() where id = pid; -- wakes up everyone looking at the party
  return old;
end $$;

-- Vote, or change your vote, for best dressed. You must have arrived, and can't vote for yourself.
create or replace function public.vote_party(pid uuid, who uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  ends timestamptz;
begin
  select p.ends_at into ends from public.parties p where p.id = pid;
  if ends is null or not public.can_see_party(pid) then raise exception 'Party not found'; end if;
  if now() >= ends then raise exception 'Voting has closed'; end if;
  if who = me then raise exception 'You cannot vote for yourself'; end if;
  if not exists (select 1 from public.party_guests where party_id = pid and user_id = me and image is not null) then raise exception 'Arrive at the party before you vote'; end if;
  if not exists (select 1 from public.party_guests where party_id = pid and user_id = who and image is not null) then raise exception 'They are not at the party'; end if;
  insert into public.party_votes (party_id, voter, pick) values (pid, me, who)
    on conflict (party_id, voter) do update set pick = excluded.pick, created_at = now();
end $$;

-- The host can turn the lights off early. (A party shorter than an hour pays no coins.)
create or replace function public.end_party(pid uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.parties set ends_at = least(ends_at, now()), updated_at = now() where id = pid and host = auth.uid();
  if not found then raise exception 'Only the host can end the party'; end if;
end $$;

-- Your own vote, and everyone's votes once the party is over (null until then).
create or replace function public.party_tallies(ids uuid[])
returns table (party_id uuid, user_id uuid, votes int, my_pick uuid)
language sql stable security definer set search_path = ''
as $$
  select g.party_id, g.user_id,
         case when now() >= p.ends_at then (select count(*)::int from public.party_votes v where v.party_id = g.party_id and v.pick = g.user_id) end,
         (select v.pick from public.party_votes v where v.party_id = g.party_id and v.voter = auth.uid())
  from public.party_guests g join public.parties p on p.id = g.party_id
  where g.party_id = any (ids[1:50]) and public.can_see_party(g.party_id);
$$;

create or replace function public.party_image_visible(img text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.party_guests g where g.image = img and public.can_see_party(g.party_id));
$$;
drop policy if exists "party pictures visible" on storage.objects;
create policy "party pictures visible" on storage.objects for select to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[2] = 'parties' and public.party_image_visible(name));

do $$
declare f text;
begin
  foreach f in array array['can_see_party(uuid)', 'host_party(text, text, text, int, uuid[])', 'own_party_image(text)', 'arrive_party(uuid, text)',
                           'vote_party(uuid, uuid)', 'end_party(uuid)', 'party_tallies(uuid[])', 'party_image_visible(text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ───────────── design studio & friends market ─────────────
-- A design is a small description of a piece (shape, colours, print, graphic, vibe tags), never a
-- picture, so nothing anyone uploads is shown to anyone else. You can list a design for 20-500
-- coins; friends who buy it get their own copy. The seller gets 90% (10% goes nowhere, so the
-- market can't be used to move unlimited coins between accounts), and a seller can earn at most
-- 1000 coins a day from sales. A design someone has bought can't be changed or deleted.
create table if not exists public.designs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  category text not null check (category in ('tops', 'bottoms', 'dresses', 'outerwear', 'legwear', 'belts', 'shoes', 'bags', 'accessories', 'jewelry')),
  shape text not null check (shape ~ '^[a-z0-9-]{1,20}$'),
  spec jsonb not null,
  price int check (price between 20 and 500),
  listed_at timestamptz,
  sold int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists designs_owner_idx on public.designs (owner, created_at desc);
create index if not exists designs_listed_idx on public.designs (listed_at desc) where price is not null;

create table if not exists public.design_copies (
  design_id uuid not null references public.designs (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  paid int not null,
  bought_at timestamptz not null default now(),
  primary key (design_id, user_id)
);
create index if not exists design_copies_user_idx on public.design_copies (user_id);

alter table public.designs enable row level security;
alter table public.design_copies enable row level security;
revoke insert, update, delete on public.designs from anon, authenticated;
revoke insert, update, delete on public.design_copies from anon, authenticated;

-- The designer sees their designs; friends see the ones on sale; buyers keep seeing what they bought.
drop policy if exists "designs visible" on public.designs;
create policy "designs visible" on public.designs for select to authenticated using (
  owner = auth.uid()
  or (price is not null and public.are_friends(owner, auth.uid()))
  or exists (select 1 from public.design_copies c where c.design_id = id and c.user_id = auth.uid())
);
drop policy if exists "design copies mine" on public.design_copies;
create policy "design copies mine" on public.design_copies for select to authenticated using (user_id = auth.uid());

-- Only these keys, with hex colours and short lower-case words.
create or replace function public.valid_design_spec(spec jsonb)
returns boolean
language sql immutable set search_path = ''
as $$
  select jsonb_typeof(spec) = 'object'
     and pg_column_size(spec) < 600
     and not exists (select 1 from jsonb_object_keys(spec) k where k not in ('color', 'c2', 'c3', 'pattern', 'graphic', 'tags'))
     and coalesce(spec->>'color', '') ~ '^#[0-9a-f]{6}$'
     and coalesce(spec->>'c2', '#000000') ~ '^#[0-9a-f]{6}$'
     and coalesce(spec->>'c3', '#000000') ~ '^#[0-9a-f]{6}$'
     and (spec->'pattern' is null or jsonb_typeof(spec->'pattern') = 'null' or coalesce(spec->>'pattern', '') ~ '^[a-z0-9-]{1,20}$')
     and (spec->'graphic' is null or jsonb_typeof(spec->'graphic') = 'null' or coalesce(spec->>'graphic', '') ~ '^[a-z0-9-]{1,20}$')
     and (spec->'tags' is null or (jsonb_typeof(spec->'tags') = 'array' and jsonb_array_length(spec->'tags') <= 3
          and not exists (select 1 from jsonb_array_elements(spec->'tags') t where jsonb_typeof(t) <> 'string' or (t #>> '{}') !~ '^[a-z0-9 ]{1,16}$')));
$$;

-- Save a new design (id null) or change one of yours that nobody has bought yet.
create or replace function public.save_design(did uuid, name text, category text, shape text, spec jsonb)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  d public.designs;
  out_id uuid;
begin
  if me is null then raise exception 'Not signed in'; end if;
  if char_length(coalesce(btrim(name), '')) not between 1 and 30 then raise exception 'Name your design (up to 30 letters)'; end if;
  if category is null or category not in ('tops', 'bottoms', 'dresses', 'outerwear', 'legwear', 'belts', 'shoes', 'bags', 'accessories', 'jewelry') then raise exception 'Pick a category'; end if;
  if coalesce(shape, '') !~ '^[a-z0-9-]{1,20}$' then raise exception 'Pick a shape'; end if;
  if spec is null or not public.valid_design_spec(spec) then raise exception 'That design has something odd in it'; end if;
  if did is null then
    if (select count(*) from public.designs where owner = me) >= 40 then raise exception 'You have 40 designs. Delete one to make room.'; end if;
    if (select count(*) from public.designs where owner = me and created_at > now() - interval '24 hours') >= 20 then raise exception 'You made 20 designs today. Your sewing machine needs a rest!'; end if;
    insert into public.designs (owner, name, category, shape, spec) values (me, btrim(name), category, shape, spec) returning id into out_id;
    return out_id;
  end if;
  select * into d from public.designs where id = did and owner = me for update;
  if d.id is null then raise exception 'Design not found'; end if;
  if d.sold > 0 then raise exception 'Someone bought this design, so it can''t change. Save it as a new one.'; end if;
  update public.designs set name = btrim(save_design.name), category = save_design.category, shape = save_design.shape, spec = save_design.spec, updated_at = now() where id = did;
  return did;
end $$;

create or replace function public.delete_design(did uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare d public.designs;
begin
  select * into d from public.designs where id = did and owner = auth.uid() for update;
  if d.id is null then raise exception 'Design not found'; end if;
  if d.sold > 0 then raise exception 'Someone bought this design, so it stays. You can take it off sale instead.'; end if;
  delete from public.designs where id = did;
end $$;

-- Put a design on sale (price 20-500) or take it off (price null).
create or replace function public.list_design(did uuid, price int)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  was_listed boolean;
  dname text;
begin
  if price is not null and (price < 20 or price > 500) then raise exception 'Price it between 20 and 500 coins'; end if;
  select listed_at is not null, name into was_listed, dname from public.designs where id = did and owner = auth.uid();
  if not found then raise exception 'Design not found'; end if;
  update public.designs set price = list_design.price, listed_at = case when list_design.price is null then null else coalesce(listed_at, now()) end, updated_at = now()
    where id = did and owner = auth.uid();
  -- tell friends something new is in the Friends Market (at most once every 12 hours each, so it never spams)
  if price is not null and not was_listed then
    insert into public.notifications (user_id, actor_id, kind, body)
    select f.friend, auth.uid(), 'listing', price::text || ' · ' || dname
    from (
      select case when requester = auth.uid() then addressee else requester end as friend
      from public.friendships where status = 'accepted' and auth.uid() in (requester, addressee)
    ) f
    where not exists (
      select 1 from public.notifications n
      where n.user_id = f.friend and n.actor_id = auth.uid() and n.kind = 'listing' and n.created_at > now() - interval '12 hours'
    );
  end if;
end $$;

-- seen_price / seen_at: what the buyer was looking at. If the designer changed the price or the
-- design since, the purchase stops so nobody pays for something they didn't see.
drop function if exists public.buy_design(uuid);
create or replace function public.buy_design(did uuid, seen_price int default null, seen_at timestamptz default null)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  d public.designs;
  gain int;
  earned int;
  bal int;
begin
  if me is null then raise exception 'Not signed in'; end if;
  select * into d from public.designs where id = did for update;
  if d.id is null or d.price is null or not public.are_friends(d.owner, me) then raise exception 'That design isn''t for sale'; end if;
  if d.owner = me then raise exception 'That''s your own design'; end if;
  if exists (select 1 from public.design_copies where design_id = did and user_id = me) then raise exception 'You already have this design'; end if;
  if (seen_price is not null and seen_price <> d.price) or (seen_at is not null and d.updated_at > seen_at + interval '1 second') then
    raise exception 'This design just changed (now % coins). Have another look before you buy.', d.price;
  end if;
  -- a second account buying everything from a main one would get round the gift limits
  if (select count(*) from public.design_copies c join public.designs x on x.id = c.design_id
      where c.user_id = me and x.owner = d.owner and c.bought_at > now() - interval '24 hours') >= 2 then
    raise exception 'You can buy 2 designs a day from each friend. Come back tomorrow!';
  end if;
  insert into public.wallets (user_id) values (me), (d.owner) on conflict do nothing;
  perform 1 from public.wallets where user_id in (me, d.owner) order by user_id for update;
  select coins into bal from public.wallets where user_id = me;
  if bal < d.price then raise exception 'Not enough coins (you have %)', bal; end if;
  gain := d.price - greatest(2, d.price / 10);
  select coalesce(sum(c.amount), 0) into earned from public.coin_log c where c.user_id = d.owner and c.source = 'sale' and c.day = today;
  if earned + gain > 1000 then raise exception 'This designer has sold out for today. Try tomorrow!'; end if;
  update public.wallets set coins = coins - d.price, updated_at = now() where user_id = me returning coins into bal;
  update public.wallets set coins = coins + gain, updated_at = now() where user_id = d.owner;
  insert into public.coin_log (user_id, source, ref, amount) values (me, 'market', did::text, -d.price), (d.owner, 'sale', did::text || ':' || me::text, gain);
  insert into public.design_copies (design_id, user_id, paid) values (did, me, d.price);
  update public.designs set sold = sold + 1 where id = did;
  insert into public.notifications (user_id, actor_id, kind, body) values (d.owner, me, 'sale', gain::text || ' · ' || d.name);
  return jsonb_build_object('coins', bal, 'paid', d.price);
end $$;

do $$
declare f text;
begin
  foreach f in array array['valid_design_spec(jsonb)', 'save_design(uuid, text, text, text, jsonb)', 'delete_design(uuid)', 'list_design(uuid, int)', 'buy_design(uuid, int, timestamptz)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ───────────── Mystery Box ─────────────
-- One box a day (UTC), opened by the server so the prize and the daily limit can't be faked.
create table if not exists public.box_opens (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  item_id text references public.shop_items (id) on delete set null,
  opened_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.box_opens enable row level security;
drop policy if exists "box opens mine" on public.box_opens;
create policy "box opens mine" on public.box_opens for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.box_opens from anon, authenticated;

create or replace function public.open_box()
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  today date := (now() at time zone 'utc')::date;
  pick text;
  tier text;
  n_rare int;
  n_legend int;
begin
  if me is null then raise exception 'Not signed in'; end if;
  insert into public.box_opens (user_id, day) values (me, today) on conflict do nothing;
  if not found then raise exception 'You opened today''s box already. A new one comes at midnight UTC.'; end if;
  select count(*) filter (where s.kind = 'rare'), count(*) filter (where s.kind = 'legendary') into n_rare, n_legend
    from public.shop_items s
    where s.kind in ('rare', 'legendary') and not exists (select 1 from public.owned o where o.user_id = me and o.item_id = s.id);
  if n_rare + n_legend = 0 then return jsonb_build_object('item', null, 'left', 0); end if;
  tier := case when n_legend > 0 and (n_rare = 0 or random() < 0.2) then 'legendary' else 'rare' end;
  select s.id into pick from public.shop_items s
    where s.kind = tier and not exists (select 1 from public.owned o where o.user_id = me and o.item_id = s.id)
    order by random() limit 1;
  insert into public.owned (user_id, item_id, paid) values (me, pick, 0);
  update public.box_opens set item_id = pick where user_id = me and day = today;
  return jsonb_build_object('item', pick, 'tier', tier, 'left', n_rare + n_legend - 1);
end $$;
revoke execute on function public.open_box() from public, anon;
grant execute on function public.open_box() to authenticated;

-- one-off move: rares unlocked before the box moved to the server (kept in the profile) become owned
create table if not exists public.migrations (id text primary key, ran_at timestamptz not null default now());
alter table public.migrations enable row level security;
revoke all on public.migrations from anon, authenticated;
do $$
begin
  if not exists (select 1 from public.migrations where id = 'box-unlocked-to-owned') then
    insert into public.owned (user_id, item_id, paid)
    select p.id, u.v, 0
    from public.profiles p
    cross join lateral jsonb_array_elements_text(case when jsonb_typeof(p.avatar -> 'unlocked') = 'array' then p.avatar -> 'unlocked' else '[]'::jsonb end) u(v)
    join public.shop_items s on s.id = u.v and s.kind in ('rare', 'legendary')
    on conflict do nothing;
    insert into public.migrations (id) values ('box-unlocked-to-owned');
  end if;
end $$;

-- ───────────── safety: block, report, consent ─────────────
alter table public.blocks enable row level security;
drop policy if exists "blocks mine" on public.blocks;
create policy "blocks mine" on public.blocks for select to authenticated using (blocker = auth.uid());
revoke insert, update, delete on public.blocks from anon, authenticated;

-- Reports are only ever read by the app owner (Supabase dashboard). Reporters see their own.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid not null references public.profiles (id) on delete cascade,
  target uuid references public.profiles (id) on delete set null,
  kind text not null check (kind in ('user', 'post', 'comment', 'message', 'design')),
  ref text check (char_length(ref) <= 80),
  reason text not null check (reason in ('harassment', 'hate', 'sexual', 'violence', 'self_harm', 'spam', 'impersonation', 'underage', 'other')),
  note text not null default '' check (char_length(note) <= 500),
  snapshot text not null default '' check (char_length(snapshot) <= 1000),
  status text not null default 'open' check (status in ('open', 'reviewed', 'actioned', 'dismissed')),
  created_at timestamptz not null default now()
);
create unique index if not exists reports_once on public.reports (reporter, kind, coalesce(ref, target::text));
create index if not exists reports_open on public.reports (status, created_at);
alter table public.reports enable row level security;
drop policy if exists "reports mine" on public.reports;
create policy "reports mine" on public.reports for select to authenticated using (reporter = auth.uid());
revoke insert, update, delete on public.reports from anon, authenticated;

create table if not exists public.consents (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  terms_version text not null check (terms_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  age_ok boolean not null check (age_ok),
  accepted_at timestamptz not null default now()
);
alter table public.consents enable row level security;
drop policy if exists "consents mine" on public.consents;
create policy "consents mine" on public.consents for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.consents from anon, authenticated;

create or replace function public.block_user(target uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'Log in first'; end if;
  if target is null or target = me then raise exception 'You can''t block yourself'; end if;
  if not exists (select 1 from public.profiles where id = target) then raise exception 'No such user'; end if;
  if (select count(*) from public.blocks where blocker = me) >= 500 then raise exception 'Your block list is full'; end if;
  insert into public.blocks (blocker, blocked) values (me, target) on conflict do nothing;
  delete from public.friendships where (requester = me and addressee = target) or (requester = target and addressee = me);
  delete from public.notifications where user_id = me and actor_id = target;
end;
$$;

create or replace function public.unblock_user(target uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  delete from public.blocks where blocker = auth.uid() and blocked = target;
end;
$$;

-- The server checks that the reported thing really belongs to the reported person (so nobody
-- can be framed) and keeps a copy of the words, in case they are deleted before review.
create or replace function public.report_content(target uuid, kind text, ref text, reason text, note text default '', also_block boolean default false)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  snap text := '';
  rid uuid;
begin
  if me is null then raise exception 'Log in first'; end if;
  if target is null or target = me then raise exception 'You can''t report yourself'; end if;
  if not exists (select 1 from public.profiles where id = target) then raise exception 'No such user'; end if;
  if (select count(*) from public.reports r where r.reporter = me and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'That''s a lot of reports today. Try again tomorrow';
  end if;
  if kind <> 'user' then
    begin rid := ref::uuid; exception when others then raise exception 'Can''t find that'; end;
  end if;
  if kind = 'user' then
    ref := null;
    snap := coalesce((select left(p.username || ' · ' || p.bio, 1000) from public.profiles p where p.id = target), '');
  elsif kind = 'post' then
    select left(p.caption, 1000) into snap from public.posts p where p.id = rid and p.user_id = target and public.can_see_post(p.id);
  elsif kind = 'comment' then
    select left(c.body, 1000) into snap from public.comments c where c.id = rid and c.user_id = target and public.can_see_post(c.post_id);
  elsif kind = 'message' then
    select left(m.body, 1000) into snap from public.messages m where m.id = rid and m.sender = target and m.recipient = me;
  elsif kind = 'design' then
    select left(d.name, 1000) into snap from public.designs d where d.id = rid and d.owner = target
      and ((d.price is not null and public.are_friends(me, target)) or exists (select 1 from public.design_copies c where c.design_id = d.id and c.user_id = me));
  else
    raise exception 'Can''t report that';
  end if;
  if snap is null then raise exception 'Can''t find that'; end if;
  insert into public.reports (reporter, target, kind, ref, reason, note, snapshot)
  values (me, target, kind, ref, reason, left(coalesce(note, ''), 500), snap)
  on conflict do nothing;
  if also_block then perform public.block_user(target); end if;
end;
$$;

-- your block list, with names (blocked people's profiles are otherwise hidden from you)
create or replace function public.my_blocks()
returns table (id uuid, username text, blocked_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select p.id, p.username, k.created_at from public.blocks k join public.profiles p on p.id = k.blocked
  where k.blocker = auth.uid() order by k.created_at desc;
$$;

create or replace function public.accept_terms(version text, age_ok boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Log in first'; end if;
  if age_ok is not true then raise exception 'DressUp is for ages 13 and up'; end if;
  if version !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception 'Unknown terms version'; end if;
  insert into public.consents (user_id, terms_version, age_ok) values (auth.uid(), version, true)
  on conflict (user_id) do update set terms_version = excluded.terms_version, age_ok = true, accepted_at = now();
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['public.block_user(uuid)', 'public.unblock_user(uuid)', 'public.report_content(uuid, text, text, text, text, boolean)', 'public.accept_terms(text, boolean)', 'public.my_blocks()'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- Inserts and updates reach each listener only if their own access rules let them read the row.
-- Deletes are sent to every listener with just the row's key, so only tables keyed by a random id
-- are published. Reactions (keyed by post + person + emoji) are left out on purpose: publishing
-- them would tell anyone listening who took back which reaction. Friendships are left out too.
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['notifications', 'posts', 'comments', 'battles', 'parties'] loop
      if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;

-- ───────────── delete my account ─────────────
-- Removes the login and (via cascades) profile, closet, fits, posts, comments, reactions, friendships.
-- The app deletes your photo files first.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
