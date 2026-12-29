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
  limit 1;
$$;
revoke execute on function public.find_profile(text) from public, anon;
grant execute on function public.find_profile(text) to authenticated;

-- These only make sense for a signed-in user.
revoke execute on function public.are_friends(uuid, uuid), public.can_see(uuid), public.can_see_post(uuid), public.knows(uuid) from public, anon;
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
  check (kind in ('reaction', 'comment', 'friend_request', 'friend_accept', 'styled', 'battle', 'battle_live'));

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

-- ───────────── live updates (Supabase Realtime) ─────────────
-- Inserts and updates reach each listener only if their own access rules let them read the row.
-- Deletes are sent to every listener with just the row's key, so only tables keyed by a random id
-- are published. Reactions (keyed by post + person + emoji) are left out on purpose: publishing
-- them would tell anyone listening who took back which reaction. Friendships are left out too.
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['notifications', 'posts', 'comments', 'battles'] loop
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
