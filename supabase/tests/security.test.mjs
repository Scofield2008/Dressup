// Attack tests for the database rules. Each test plays an attacker and checks the attack fails.
//
// Runs against a LOCAL Supabase (never your real project):
//   npx supabase start
//   psql "$DB_URL" -f supabase/setup.sql
//   SUPABASE_URL=http://127.0.0.1:54321 SUPABASE_ANON_KEY=... node --test supabase/tests/
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';

const URL = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_ANON_KEY;
if (!URL || !/127\.0\.0\.1|localhost/.test(URL)) throw new Error('Run these tests against a local Supabase only.');

const run = Date.now().toString(36);
const PASSWORD = 'Correct-Horse-42!';
const users = {};

async function makeUser(name) {
  const client = createClient(URL, KEY, { auth: { persistSession: false } });
  const username = `${name}${run}`.slice(0, 20);
  const { data, error } = await client.auth.signUp({ email: `${username}@test.local`, password: PASSWORD, options: { data: { username } } });
  if (error) throw error;
  return { client, id: data.user.id, username };
}

async function befriend(a, b) {
  const { data, error } = await a.client.from('friendships').insert({ requester: a.id, addressee: b.id }).select().single();
  if (error) throw error;
  const r = await b.client.from('friendships').update({ status: 'accepted' }).eq('id', data.id);
  if (r.error) throw r.error;
}

before(async () => {
  for (const n of ['victim', 'vfriend', 'vfriend2', 'mallory', 'mule']) users[n] = await makeUser(n);
  const { victim } = users;
  await befriend(victim, users.vfriend);
  await befriend(victim, users.vfriend2);
  const png = new Blob([Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))], { type: 'image/png' });
  const up = await victim.client.storage.from('closet').upload(`${victim.id}/secret.png`, png, { contentType: 'image/png' });
  if (up.error) throw up.error;
  const it = await victim.client.from('items').insert({ image_path: `${victim.id}/secret.png`, category: 'tops' });
  if (it.error) throw it.error;
});

test('baseline: a real friend can see the closet', async () => {
  const { data } = await users.vfriend.client.from('items').select('id').eq('user_id', users.victim.id);
  assert.equal(data.length, 1);
});

test('a stranger cannot see the closet or the photo', async () => {
  const { mallory, victim } = users;
  const { data } = await mallory.client.from('items').select('id').eq('user_id', victim.id);
  assert.equal(data.length, 0);
  const s = await mallory.client.storage.from('closet').createSignedUrl(`${victim.id}/secret.png`, 60);
  assert.ok(s.error, 'signed link must be refused');
});

test('accepting a request cannot swap in someone else (forced friendship)', async () => {
  const { mallory, mule, victim } = users;
  const { data: req } = await mule.client.from('friendships').insert({ requester: mule.id, addressee: mallory.id }).select().single();
  await mallory.client.from('friendships').update({ requester: victim.id, status: 'accepted' }).eq('id', req.id);
  const { data } = await mallory.client.from('items').select('id').eq('user_id', victim.id);
  assert.equal(data.length, 0, 'mallory must still not see the victim closet');
  const { data: rows } = await mallory.client.from('friendships').select('requester').eq('id', req.id);
  assert.notEqual(rows[0]?.requester, victim.id);
});

test('a request cannot be created already accepted', async () => {
  const { mallory, victim } = users;
  const r = await mallory.client.from('friendships').insert({ requester: mallory.id, addressee: victim.id, status: 'accepted' });
  assert.ok(r.error);
});

test('you cannot check who other people are friends with', async () => {
  const { mallory, victim, vfriend } = users;
  const { data } = await mallory.client.rpc('are_friends', { a: victim.id, b: vfriend.id });
  assert.equal(data, false);
});

test('the user list cannot be browsed', async () => {
  const { mallory } = users;
  const { data } = await mallory.client.from('profiles').select('id');
  const ids = new Set(data.map((r) => r.id));
  assert.ok(!ids.has(users.victim.id) && !ids.has(users.vfriend.id), 'strangers must not be listed');
});

test('search finds an exact username only', async () => {
  const { mallory, victim } = users;
  const exact = await mallory.client.rpc('find_profile', { uname: victim.username });
  assert.equal(exact.data.length, 1);
  const prefix = await mallory.client.rpc('find_profile', { uname: victim.username.slice(0, 4) });
  assert.equal(prefix.data.length, 0);
});

test('a stranger cannot message you', async () => {
  const { mallory, victim } = users;
  const r = await mallory.client.from('messages').insert({ recipient: victim.id, body: 'hi' });
  assert.ok(r.error);
});

test('lookalike or oversized profile data is refused', async () => {
  const { mallory } = users;
  assert.ok((await mallory.client.from('profiles').update({ username: 'vіctim' }).eq('id', mallory.id)).error, 'cyrillic lookalike');
  assert.ok((await mallory.client.from('profiles').update({ bio: 'x'.repeat(500) }).eq('id', mallory.id)).error, 'huge bio');
});

test('only images can be uploaded', async () => {
  const { mallory } = users;
  const html = new Blob(['<script>alert(1)</script>'], { type: 'text/html' });
  const r = await mallory.client.storage.from('closet').upload(`${mallory.id}/x.html`, html, { contentType: 'text/html' });
  assert.ok(r.error);
});

test('you cannot upload into someone else\'s folder', async () => {
  const { mallory, victim } = users;
  const png = new Blob([new Uint8Array([137, 80, 78, 71])], { type: 'image/png' });
  const r = await mallory.client.storage.from('closet').upload(`${victim.id}/planted.png`, png, { contentType: 'image/png' });
  assert.ok(r.error);
});

test("a mutual friend's name still shows on comments", async () => {
  const { victim, vfriend, vfriend2 } = users;
  const { data: post } = await victim.client.from('posts').insert({ image_path: `${victim.id}/secret.png`, caption: 'fit' }).select().single();
  await vfriend2.client.from('comments').insert({ post_id: post.id, body: 'ate' });
  const { data } = await vfriend.client.from('comments').select('body, author:profiles!comments_user_id_fkey(username)').eq('post_id', post.id);
  assert.equal(data[0]?.author?.username, vfriend2.username);
});

// ── fit battles ──
const PNG = () => new Blob([Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))], { type: 'image/png' });
async function entry(u) {
  const path = `${u.id}/battles/${crypto.randomUUID()}.png`;
  const r = await u.client.storage.from('closet').upload(path, PNG(), { contentType: 'image/png' });
  if (r.error) throw r.error;
  return path;
}
const battle = {};

test('a stranger cannot challenge you to a battle', async () => {
  const { mallory, victim } = users;
  const r = await mallory.client.rpc('start_battle', { opp: victim.id, theme: 'Owambe guest', img: await entry(mallory) });
  assert.ok(r.error);
});

test("a battle entry cannot be someone else's private photo", async () => {
  const { vfriend, victim } = users;
  const stolen = await vfriend.client.rpc('start_battle', { opp: victim.id, theme: 'Owambe guest', img: `${victim.id}/secret.png` });
  assert.ok(stolen.error, 'pointing at the victim photo must fail');
  const missing = await vfriend.client.rpc('start_battle', { opp: victim.id, theme: 'Owambe guest', img: `${vfriend.id}/battles/${crypto.randomUUID()}.png` });
  assert.ok(missing.error, 'a picture that was never uploaded must fail');
});

test('battles cannot be written directly, skipping the rules', async () => {
  const { vfriend, victim } = users;
  const r = await vfriend.client.from('battles').insert({ challenger: vfriend.id, opponent: victim.id, theme: 'x', challenger_image: 'x', status: 'live', ends_at: new Date().toISOString() });
  assert.ok(r.error);
});

test('baseline: friends can start and answer a battle', async () => {
  const { victim, vfriend } = users;
  const s = await victim.client.rpc('start_battle', { opp: vfriend.id, theme: 'Owambe guest', img: await entry(victim) });
  assert.ifError(s.error);
  battle.id = s.data;
  const a = await vfriend.client.rpc('answer_battle', { bid: battle.id, img: await entry(vfriend) });
  assert.ifError(a.error);
  const { data } = await victim.client.from('battles').select('status, opponent_image').eq('id', battle.id).single();
  assert.equal(data.status, 'live');
  battle.opponentImage = data.opponent_image;
});

test('a live battle cannot be edited to end early or change entries', async () => {
  const { victim } = users;
  await victim.client.from('battles').update({ ends_at: new Date(0).toISOString(), opponent_image: `${victim.id}/secret.png` }).eq('id', battle.id);
  const { data } = await victim.client.from('battles').select('ends_at, opponent_image').eq('id', battle.id).single();
  assert.ok(new Date(data.ends_at) > new Date());
  assert.equal(data.opponent_image, battle.opponentImage);
});

test("a stranger cannot see, open the pictures of, or vote in a friends' battle", async () => {
  const { mallory } = users;
  const { data } = await mallory.client.from('battles').select('id').eq('id', battle.id);
  assert.equal(data.length, 0);
  const s = await mallory.client.storage.from('closet').createSignedUrl(battle.opponentImage, 60);
  assert.ok(s.error);
  const v = await mallory.client.rpc('vote_battle', { bid: battle.id, pick: 'a' });
  assert.ok(v.error);
});

test('players cannot vote in their own battle', async () => {
  const r = await users.vfriend.client.rpc('vote_battle', { bid: battle.id, pick: 'b' });
  assert.ok(r.error);
});

test('one vote per person, secret until the battle ends', async () => {
  const { vfriend2, victim } = users;
  assert.ifError((await vfriend2.client.rpc('vote_battle', { bid: battle.id, pick: 'a' })).error);
  assert.ifError((await vfriend2.client.rpc('vote_battle', { bid: battle.id, pick: 'b' })).error); // changes the vote, doesn't add one
  const mine = await vfriend2.client.rpc('battle_tallies', { ids: [battle.id] });
  assert.equal(mine.data[0].my_vote, 'b');
  assert.equal(mine.data[0].votes_a, null, 'totals stay hidden while voting is open');
  const peek = await victim.client.from('battle_votes').select('voter, side').eq('battle_id', battle.id);
  assert.equal(peek.data.length, 0, 'a player cannot see who voted for whom');
});

test('share links: only for a live battle you can see, and they never leak the pictures', async () => {
  const { victim, vfriend2, mallory, mule } = users;
  // a stranger cannot make a link to a battle they can't see
  assert.ok((await mallory.client.rpc('share_battle', { bid: battle.id })).error);
  // nobody logged out can make or open links
  const anon = createClient(URL, KEY, { auth: { persistSession: false } });
  assert.ok((await anon.rpc('share_battle', { bid: battle.id })).error);
  // the player makes a link; asking again gives the same code
  const t1 = await victim.client.rpc('share_battle', { bid: battle.id });
  assert.ifError(t1.error);
  assert.match(t1.data, /^[0-9a-f]{20}$/);
  assert.equal((await victim.client.rpc('share_battle', { bid: battle.id })).data, t1.data);
  // a voting friend can share too, with their own code
  const t2 = await vfriend2.client.rpc('share_battle', { bid: battle.id });
  assert.ifError(t2.error);
  assert.notEqual(t2.data, t1.data);
  // the share list itself can't be read or written
  assert.equal(((await victim.client.from('battle_shares').select('*')).data || []).length, 0);
  assert.ok((await mallory.client.from('battle_shares').insert({ token: 'a'.repeat(20), battle_id: battle.id, sharer: mallory.id })).error);
  // a stranger with the link learns the theme and who shared it, but can't see the battle or its pictures
  const inv = await mallory.client.rpc('battle_invite', { tok: t1.data });
  assert.ifError(inv.error);
  assert.equal(inv.data.length, 1);
  assert.equal(inv.data[0].sharer_name, victim.username);
  assert.equal(inv.data[0].can_see, false);
  assert.equal(inv.data[0].is_friend, false);
  assert.equal(inv.data[0].state, 'live');
  assert.ok(!('challenger_image' in inv.data[0]) && !('opponent_image' in inv.data[0]));
  assert.equal(((await mallory.client.from('battles').select('id').eq('id', battle.id)).data || []).length, 0);
  assert.ok((await mallory.client.rpc('vote_battle', { bid: battle.id, pick: 'a' })).error, 'a link is not a ticket to vote');
  // logged out, made-up and malformed codes get nothing
  assert.equal(((await anon.rpc('battle_invite', { tok: t1.data })).data || []).length, 0);
  assert.equal((await mallory.client.rpc('battle_invite', { tok: '0'.repeat(20) })).data.length, 0);
  assert.equal((await mallory.client.rpc('battle_invite', { tok: "x' or 1=1 --" })).data.length, 0);
  // a friend of the player opening the link can see the battle
  const f = await vfriend2.client.rpc('battle_invite', { tok: t1.data });
  assert.equal(f.data[0].can_see, true);
  // after a block, the link stops working for the blocked person
  assert.ifError((await victim.client.rpc('block_user', { target: mule.id })).error);
  assert.equal((await mule.client.rpc('battle_invite', { tok: t1.data })).data.length, 0);
});

test("a voter sees both entries, but still none of the other player's private photos", async () => {
  const { vfriend2, vfriend } = users;
  const ok = await vfriend2.client.storage.from('closet').createSignedUrl(battle.opponentImage, 60);
  assert.ifError(ok.error);
  const up = await vfriend.client.storage.from('closet').upload(`${vfriend.id}/private.png`, PNG(), { contentType: 'image/png' });
  assert.ifError(up.error);
  const no = await vfriend2.client.storage.from('closet').createSignedUrl(`${vfriend.id}/private.png`, 60);
  assert.ok(no.error);
});

// ── live updates (Realtime) ──
// Listening on the live connection must follow the same rules as reading the table.
async function listen(user, table, filter) {
  const got = [];
  const { data: { session } } = await user.client.auth.getSession();
  user.client.realtime.setAuth(session.access_token);
  const ch = user.client
    .channel(`t-${table}-${user.username}-${Math.random()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table, ...(filter ? { filter } : {}) }, (p) => got.push(p));
  await new Promise((ok, fail) => {
    const t = setTimeout(() => fail(new Error('realtime did not connect')), 10000);
    ch.subscribe((s) => { if (s === 'SUBSCRIBED') { clearTimeout(t); ok(); } });
  });
  return { got, stop: () => user.client.removeChannel(ch) };
}

// A fresh local stack can take several seconds before changes start streaming, so keep trying
// until the rightful listener hears one, then check the eavesdropper heard none of them.
async function until(fn, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await fn()) return true; await new Promise((r) => setTimeout(r, 1500)); }
  return false;
}

test('live: a friend hears a new post, a stranger listening to everything hears nothing', async () => {
  const { victim, vfriend, mallory } = users;
  const friend = await listen(vfriend, 'posts');
  const spy = await listen(mallory, 'posts');
  const sent = [];
  const heard = await until(async () => {
    const caption = `live secret ${sent.length}`;
    const { error } = await victim.client.from('posts').insert({ image_path: `${victim.id}/secret.png`, caption });
    assert.ifError(error);
    sent.push(caption);
    await new Promise((r) => setTimeout(r, 1500));
    return friend.got.some((p) => sent.includes(p.new?.caption));
  });
  await new Promise((r) => setTimeout(r, 1500));
  friend.stop(); spy.stop();
  assert.ok(heard, 'the friend should get the post live');
  assert.equal(spy.got.filter((p) => sent.includes(p.new?.caption)).length, 0, 'the stranger must not');
});

test("live: listening to someone else's notifications gets nothing", async () => {
  const { victim, vfriend, mallory } = users;
  const owner = await listen(victim, 'notifications', `user_id=eq.${victim.id}`);
  const spy = await listen(mallory, 'notifications', `user_id=eq.${victim.id}`);
  const heard = await until(async () => {
    const { data: post } = await victim.client.from('posts').insert({ image_path: `${victim.id}/secret.png`, caption: 'react to me' }).select().single();
    await vfriend.client.from('reactions').insert({ post_id: post.id, emoji: 'fire' });
    await new Promise((r) => setTimeout(r, 1500));
    return owner.got.length > 0;
  });
  await new Promise((r) => setTimeout(r, 1500));
  owner.stop(); spy.stop();
  assert.ok(heard, 'the owner should get their notification live');
  assert.equal(spy.got.length, 0, 'the spy must not receive it');
});

/* ───────── coins, the Mall and rooms ───────── */
const rpc = async (u, fn, args) => u.client.rpc(fn, args);
const coins = async (u) => (await rpc(u, 'my_wallet')).data.coins;

test('coins cannot be written directly: not your own, not anyone else\'s', async () => {
  const { mallory, victim } = users;
  await rpc(mallory, 'my_wallet');
  const before = await coins(mallory);
  await mallory.client.from('wallets').update({ coins: 999999 }).eq('user_id', mallory.id);
  const ins = await mallory.client.from('wallets').upsert({ user_id: mallory.id, coins: 999999 });
  assert.ok(ins.error, 'inserting a wallet must be refused');
  const log = await mallory.client.from('coin_log').insert({ user_id: mallory.id, source: 'walk', amount: 999999 });
  assert.ok(log.error, 'writing the coin log must be refused');
  assert.equal(await coins(mallory), before, 'the balance must not change');
  await mallory.client.from('wallets').update({ coins: 0 }).eq('user_id', victim.id);
  const { data } = await mallory.client.from('wallets').select('coins').eq('user_id', victim.id);
  assert.equal(data.length, 0, 'other people\'s wallets are private');
});

test('the daily bonus pays once a day', async () => {
  const { mallory } = users;
  const first = await rpc(mallory, 'claim_daily');
  assert.equal(first.error, null);
  assert.equal(first.data.amount, 30);
  const again = await rpc(mallory, 'claim_daily');
  assert.ok(again.error, 'a second claim the same day must be refused');
});

test('earning is capped per day and the amounts are set by the database', async () => {
  const { mallory } = users;
  const got = [];
  for (let i = 0; i < 8; i++) got.push((await rpc(mallory, 'earn', { src: 'walk' })).data.amount);
  assert.deepEqual(got, [10, 10, 10, 10, 10, 0, 0, 0], 'only 5 paid walks a day');
  const rush = await rpc(mallory, 'earn', { src: 'rush', score: 100000 });
  assert.equal(rush.data.amount, 20, 'a huge score is clamped');
  const fake = await rpc(mallory, 'earn', { src: 'jackpot' });
  assert.ok(fake.error, 'made-up activities pay nothing');
  const q1 = await rpc(mallory, 'earn', { src: 'quest', ref: 'walk-carpet' });
  const q2 = await rpc(mallory, 'earn', { src: 'quest', ref: 'walk-carpet' });
  assert.equal(q1.data.amount, 25);
  assert.equal(q2.data.amount, 0, 'the same quest only pays once');
});

test("you can't earn from someone else's post, or the same post twice", async () => {
  const { mallory, victim } = users;
  const { data: vp } = await victim.client.from('posts').insert({ image_path: `${victim.id}/secret.png`, caption: 'mine' }).select().single();
  const steal = await rpc(mallory, 'earn', { src: 'post', ref: vp.id });
  assert.ok(steal.error, "someone else's post must not pay you");
  const { data: mp } = await mallory.client.from('posts').insert({ image_path: `${mallory.id}/x.png`, caption: 'me' }).select().single();
  const a = await rpc(mallory, 'earn', { src: 'post', ref: mp.id });
  const b = await rpc(mallory, 'earn', { src: 'post', ref: mp.id });
  assert.equal(a.data.amount, 5);
  assert.equal(b.data.amount, 0);
});

test('battle coins only for a finished battle you won', async () => {
  const { victim, vfriend } = users;
  const { data: list } = await victim.client.from('battles').select('id').limit(1);
  const r = await rpc(victim, 'earn', { src: 'battle', ref: list[0].id });
  assert.ok(r.error, 'a battle still running must not pay out');
  const vote = await rpc(vfriend, 'earn', { src: 'vote', ref: list[0].id });
  assert.ok(vote.error, 'no vote, no vote coins');
});

test('the Mall charges its own prices and you cannot buy what you cannot afford', async () => {
  const { mule } = users;
  const broke = await rpc(mule, 'buy', { item: 'starter-lumiere-pearl-gown' });
  assert.match(broke.error?.message || '', /Not enough coins/);
  const own = await mule.client.from('owned').insert({ user_id: mule.id, item_id: 'starter-lumiere-pearl-gown' });
  assert.ok(own.error, 'items cannot be added to your collection directly');
  const price = await mule.client.from('shop_items').update({ price: 1 }).eq('id', 'starter-lumiere-pearl-gown');
  const { data: still } = await mule.client.from('shop_items').select('price').eq('id', 'starter-lumiere-pearl-gown').single();
  assert.ok(price.error || still.price === 900, 'prices cannot be changed');
});

test('baseline: buying takes the right coins once, then the room can use it', async () => {
  const { mallory, vfriend } = users;
  const before = await coins(mallory);
  const { data: deal } = await rpc(mallory, 'todays_deal');
  const cost = deal[0].item_id === 'decor-poster-star' ? deal[0].deal_price : 60;
  const r = await rpc(mallory, 'buy', { item: 'decor-poster-star' });
  assert.equal(r.error, null);
  assert.equal(await coins(mallory), before - cost);
  const twice = await rpc(mallory, 'buy', { item: 'decor-poster-star' });
  assert.ok(twice.error, 'buying it again must be refused');
  const save = await rpc(mallory, 'save_room', { layout: { wall: 'decor-wall-lilac', floor: 'decor-floor-wood', items: [{ id: 'decor-poster-star', x: 50, y: 30 }, { id: 'decor-bed', x: 20, y: 80 }] } });
  assert.equal(save.error, null);
  // mallory isn't vfriend's friend, so vfriend can't see mallory's room
  const { data } = await vfriend.client.from('rooms').select('layout').eq('user_id', mallory.id);
  assert.equal(data.length, 0, "strangers can't look into your room");
});

test("a room can't show decor you don't own, or junk", async () => {
  const { mallory } = users;
  const r1 = await rpc(mallory, 'save_room', { layout: { wall: 'decor-wall-ankara', items: [] } });
  assert.match(r1.error?.message || '', /don't own/);
  const r2 = await rpc(mallory, 'save_room', { layout: { items: [{ id: 'decor-canopy-bed', x: 10, y: 10 }] } });
  assert.ok(r2.error);
  const r3 = await rpc(mallory, 'save_room', { layout: { items: Array.from({ length: 41 }, () => ({ id: 'decor-bed', x: 1, y: 1 })) } });
  assert.ok(r3.error, 'too many things');
  const r4 = await rpc(mallory, 'save_room', { layout: { items: [{ id: 'decor-bed', x: 500, y: 1 }] } });
  assert.ok(r4.error, 'off the map');
  const r5 = await rpc(mallory, 'save_room', { layout: { items: [{ id: 'starter-lumiere-pearl-gown', x: 5, y: 5 }] } });
  assert.ok(r5.error, 'clothes are not furniture');
});

test('friends can visit your room', async () => {
  const { victim, vfriend } = users;
  const s = await rpc(victim, 'save_room', { layout: { wall: 'decor-wall-cream', floor: 'decor-floor-grey', items: [{ id: 'decor-plant', x: 40, y: 80 }] } });
  assert.equal(s.error, null);
  const { data } = await vfriend.client.from('rooms').select('layout').eq('user_id', victim.id);
  assert.equal(data[0]?.layout.wall, 'decor-wall-cream');
});

test('phone games pay a little, a few times a day; the quiz pays once ever', async () => {
  const { mallory } = users;
  const runs = [];
  for (const ref of ['expert', 'legendary-mode', 'easy', 'expert', 'expert']) runs.push((await rpc(mallory, 'earn', { src: 'runway', ref, score: 999 })).data.amount);
  assert.deepEqual(runs, [40, 20, 10, 0, 0], 'runway: clamped score, made-up levels pay normal, 3 paid runs a day');
  const jobs = [];
  for (const score of [999, -50, 12, 30, 30, 30]) jobs.push((await rpc(mallory, 'earn', { src: 'job', score })).data.amount);
  assert.deepEqual(jobs, [30, 0, 12, 30, 30, 0], 'job: pay clamped to 0-30, 5 paid gigs a day');
  const wins = [];
  for (let i = 0; i < 5; i++) wins.push((await rpc(mallory, 'earn', { src: 'rival', score: 9999 })).data.amount);
  assert.deepEqual(wins, [30, 30, 30, 0, 0], 'rival: fixed amount whatever the app says, 3 a day');
  const q1 = await rpc(mallory, 'earn', { src: 'quiz', ref: 'dna' });
  const q2 = await rpc(mallory, 'earn', { src: 'quiz', ref: 'something-else' });
  assert.equal(q1.data.amount, 50);
  assert.equal(q2.data.amount, 0, 'a different ref must not pay the quiz again');
});

test("coins can only be gifted to friends, within limits, and never taken", async () => {
  const { mallory, victim, vfriend } = users;
  for (let i = 0; i < 5; i++) await rpc(victim, 'earn', { src: 'walk' });
  const coins = async (u) => (await u.client.from('wallets').select('coins').eq('user_id', u.id)).data[0]?.coins ?? 0;
  const v0 = await coins(victim);
  const f0 = await coins(vfriend);
  assert.ok((await rpc(mallory, 'gift_coins', { to_user: victim.id, amount: 10 })).error, 'strangers cannot send coins');
  assert.ok((await rpc(victim, 'gift_coins', { to_user: victim.id, amount: 10 })).error, 'no gifts to yourself');
  assert.ok((await rpc(vfriend, 'gift_coins', { to_user: victim.id, amount: -50 })).error, 'a negative gift must not take coins');
  assert.ok((await rpc(victim, 'gift_coins', { to_user: vfriend.id, amount: 1000 })).error, 'over the per-gift limit');
  assert.ok((await rpc(victim, 'gift_coins', { to_user: vfriend.id, amount: 200 })).error, 'more than you have');
  const ok = await rpc(victim, 'gift_coins', { to_user: vfriend.id, amount: 30, note: 'for the mall' });
  assert.equal(ok.error, null);
  assert.equal(await coins(victim), v0 - 30);
  assert.equal(await coins(vfriend), f0 + 30);
  const { data: n } = await vfriend.client.from('notifications').select('kind, body').eq('kind', 'gift');
  assert.equal(n[0]?.body, '30 · for the mall', 'the friend is told');
  await rpc(victim, 'gift_coins', { to_user: vfriend.id, amount: 5 });
  await rpc(victim, 'gift_coins', { to_user: vfriend.id, amount: 5 });
  assert.ok((await rpc(victim, 'gift_coins', { to_user: vfriend.id, amount: 5 })).error, 'only 3 gifts a day');
});

test('parties: friends only, private to guests, honest votes, no early coins', async () => {
  const { victim, vfriend, vfriend2, mallory } = users;
  const png = new Blob([Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg=='), (c) => c.charCodeAt(0))], { type: 'image/png' });
  const look = async (u) => {
    const path = `${u.id}/parties/${crypto.randomUUID()}.png`;
    const r = await u.client.storage.from('closet').upload(path, png, { contentType: 'image/png' });
    if (r.error) throw r.error;
    return path;
  };
  assert.ok((await rpc(victim, 'host_party', { title: 'x', theme: 'owambe', venue: 'hall', hours: 2, guests: [mallory.id] })).error, 'strangers cannot be invited');
  assert.ok((await rpc(victim, 'host_party', { title: 'x', theme: 'owambe', venue: 'hall', hours: 9999, guests: [vfriend.id] })).error, 'made-up lengths are refused');
  assert.ok((await rpc(victim, 'host_party', { title: '', theme: 'owambe', venue: 'hall', hours: 2, guests: [vfriend.id] })).error, 'a party needs a name');
  const { data: pid, error } = await rpc(victim, 'host_party', { title: 'Owambe at mine', theme: 'owambe', venue: 'hall', hours: 2, guests: [vfriend.id, vfriend2.id, vfriend.id] });
  assert.equal(error, null);

  // only the guests can see it
  assert.equal((await mallory.client.from('parties').select('id').eq('id', pid)).data.length, 0, 'a stranger cannot see the party');
  assert.equal((await mallory.client.from('party_guests').select('user_id').eq('party_id', pid)).data.length, 0, 'or who is invited');
  assert.equal((await vfriend.client.from('parties').select('id').eq('id', pid)).data.length, 1, 'a guest can');
  assert.equal((await vfriend.client.from('party_guests').select('user_id').eq('party_id', pid)).data.length, 3, 'host + 2 guests (duplicates dropped)');
  await vfriend.client.from('parties').update({ ends_at: new Date(0).toISOString() }).eq('id', pid);
  assert.ok(new Date((await vfriend.client.from('parties').select('ends_at').eq('id', pid).single()).data.ends_at) > new Date(), 'guests cannot end the party by editing it');
  assert.ok((await vfriend.client.from('party_guests').insert({ party_id: pid, user_id: mallory.id })).error, 'guests cannot add people by hand');

  // arriving needs your own picture
  const stolen = await look(vfriend);
  assert.ok((await rpc(mallory, 'arrive_party', { pid, img: await look(mallory) })).error, 'a stranger cannot arrive');
  assert.ok((await rpc(vfriend2, 'arrive_party', { pid, img: stolen })).error, "someone else's picture is refused");
  assert.ok((await rpc(vfriend2, 'arrive_party', { pid, img: `${victim.id}/secret.png` })).error, 'a private closet photo is refused');
  assert.ok((await rpc(vfriend2, 'vote_party', { pid, who: vfriend.id })).error, 'cannot vote before arriving');
  assert.equal((await rpc(vfriend, 'arrive_party', { pid, img: stolen })).error, null);
  assert.equal((await rpc(vfriend2, 'arrive_party', { pid, img: await look(vfriend2) })).error, null);
  assert.equal((await rpc(victim, 'arrive_party', { pid, img: await look(victim) })).error, null);
  const seen = await mallory.client.storage.from('closet').download(stolen);
  assert.ok(seen.error, "strangers cannot load a guest's picture");
  assert.equal((await vfriend2.client.storage.from('closet').download(stolen)).error, null, 'other guests can');

  // votes
  assert.ok((await rpc(vfriend, 'vote_party', { pid, who: vfriend.id })).error, 'no voting for yourself');
  assert.ok((await rpc(vfriend, 'vote_party', { pid, who: mallory.id })).error, 'only for guests who arrived');
  assert.equal((await rpc(vfriend, 'vote_party', { pid, who: vfriend2.id })).error, null);
  assert.equal((await rpc(victim, 'vote_party', { pid, who: vfriend2.id })).error, null);
  assert.ok((await vfriend.client.from('party_votes').insert({ party_id: pid, voter: vfriend.id, pick: vfriend.id })).error, 'no voting by hand');
  const { data: t } = await rpc(vfriend2, 'party_tallies', { ids: [pid] });
  assert.ok(t.every((r) => r.votes === null), 'votes stay secret while the party is on');
  assert.equal((await vfriend2.client.from('party_votes').select('*').eq('party_id', pid)).data.length, 0, "and you can't read other people's votes");

  // coins: not before it ends, and not for a party ended early
  assert.ok((await rpc(vfriend2, 'earn', { src: 'party', ref: pid })).error, 'no coins while the party is on');
  assert.ok((await rpc(vfriend, 'end_party', { pid })).error, 'only the host can end it');
  assert.equal((await rpc(victim, 'end_party', { pid })).error, null);
  assert.ok((await rpc(vfriend2, 'earn', { src: 'party', ref: pid })).error, 'a party ended within the hour pays nothing');
  assert.ok((await rpc(mallory, 'earn', { src: 'party', ref: pid })).error, 'strangers cannot claim party coins');
  assert.ok((await rpc(vfriend, 'vote_party', { pid, who: victim.id })).error, 'voting closes when it ends');
  const { data: t2 } = await rpc(vfriend2, 'party_tallies', { ids: [pid] });
  assert.equal(t2.find((r) => r.user_id === vfriend2.id).votes, 2, 'totals appear once it ends');
  assert.ok((await rpc(victim, 'arrive_party', { pid, img: await look(victim) })).error, 'no arriving after it ends');
});

test('blocking and reporting: real, private, and cannot frame anyone', async () => {
  const a = await makeUser('blka'); const b = await makeUser('blkb'); const c = await makeUser('blkc');
  await befriend(a, b);
  // a message from b, so a has something real to report
  const { data: msg, error: me } = await b.client.from('messages').insert({ recipient: a.id, body: 'mean words' }).select().single();
  assert.equal(me, null);
  // reports must point at something that is really theirs
  assert.ok((await rpc(a, 'report_content', { target: c.id, kind: 'message', ref: msg.id, reason: 'harassment' })).error, "can't pin b's message on c");
  assert.ok((await rpc(c, 'report_content', { target: b.id, kind: 'message', ref: msg.id, reason: 'harassment' })).error, "can't report a message you never got");
  assert.ok((await rpc(a, 'report_content', { target: b.id, kind: 'message', ref: msg.id, reason: 'made-up' })).error, 'only listed reasons');
  assert.ok((await rpc(a, 'report_content', { target: a.id, kind: 'user', ref: null, reason: 'spam' })).error, 'not yourself');
  assert.ok((await a.client.from('reports').insert({ reporter: a.id, target: b.id, kind: 'user', reason: 'spam' })).error, 'no direct inserts');
  // a real report keeps a copy of the words, and blocks in one go
  assert.equal((await rpc(a, 'report_content', { target: b.id, kind: 'message', ref: msg.id, reason: 'harassment', note: 'pls look', also_block: true })).error, null);
  const mine = (await a.client.from('reports').select('*')).data;
  assert.equal(mine.length, 1);
  assert.equal(mine[0].snapshot, 'mean words', 'evidence kept even if they unsend it');
  assert.equal((await b.client.from('reports').select('*')).data.length, 0, 'the reported person never sees the report');
  // the block ended the friendship and stops everything coming back
  assert.equal((await a.client.from('friendships').select('*').or(`requester.eq.${b.id},addressee.eq.${b.id}`)).data.length, 0, 'friendship gone');
  assert.ok((await b.client.from('friendships').insert({ requester: b.id, addressee: a.id })).error, "blocked person can't re-request");
  assert.ok((await a.client.from('friendships').insert({ requester: a.id, addressee: b.id })).error, 'blocker must unblock first');
  assert.ok((await b.client.from('messages').insert({ recipient: a.id, body: 'hey' })).error, "blocked person can't message");
  assert.equal((await rpc(b, 'find_profile', { uname: a.username })).data.length, 0, "blocked person can't find you");
  assert.equal((await b.client.from('blocks').select('*')).data.length, 0, "blocked person can't see the block list");
  assert.equal((await rpc(c, 'is_blocked', { a: a.id, b: b.id })).data, false, 'outsiders learn nothing about blocks');
  assert.ok((await b.client.from('blocks').delete().eq('blocker', a.id)).error || (await a.client.from('blocks').select('*')).data.length === 1, "can't remove someone else's block");
  // unblocking lets you be friends again
  assert.equal((await rpc(a, 'unblock_user', { target: b.id })).error, null);
  assert.equal((await rpc(b, 'find_profile', { uname: a.username })).data.length, 1);
  assert.equal((await b.client.from('friendships').insert({ requester: b.id, addressee: a.id })).error, null);
});

test('age and terms: recorded at sign-up, can only be honestly accepted', async () => {
  const client = createClient(URL, KEY, { auth: { persistSession: false } });
  const username = `agok${run}`.slice(0, 20);
  const { data } = await client.auth.signUp({ email: `${username}@test.local`, password: PASSWORD, options: { data: { username, age_ok: true, terms: '2027-01-01' } } });
  const got = (await client.from('consents').select('*')).data;
  assert.equal(got.length, 1); assert.equal(got[0].user_id, data.user.id); assert.equal(got[0].terms_version, '2027-01-01');
  const u = await makeUser('agno');
  assert.equal((await u.client.from('consents').select('*')).data.length, 0, 'no tick, no consent');
  assert.ok((await rpc(u, 'accept_terms', { version: '2027-01-01', age_ok: false })).error, 'under 13 is refused');
  assert.ok((await u.client.from('consents').insert({ user_id: u.id, terms_version: '2027-01-01', age_ok: true })).error, 'no direct inserts');
  assert.equal((await rpc(u, 'accept_terms', { version: '2027-01-01', age_ok: true })).error, null);
  assert.equal((await u.client.from('consents').select('*')).data.length, 1);
});

test('designs and the friends market: honest specs, friends only, fair coins', async () => {
  const { victim, vfriend, vfriend2, mallory } = users;
  const spec = { color: '#ff8fbf', c2: '#ffffff', c3: '#1b1b1f', pattern: 'stripes', graphic: 'star', tags: ['y2k'] };
  const save = (u, s, extra = {}) => rpc(u, 'save_design', { did: null, name: 'Pink stripe tee', category: 'tops', shape: 'tee', spec: s, ...extra });
  // junk is refused
  assert.ok((await save(victim, { ...spec, color: '"><script>alert(1)</script>' })).error, 'colours must be hex');
  assert.ok((await save(victim, { ...spec, onload: 'x' })).error, 'no extra keys');
  assert.ok((await save(victim, { ...spec, pattern: 'url(javascript:alert(1))' })).error, 'patterns are plain words');
  assert.ok((await save(victim, { ...spec, tags: ['a', 'b', 'c', 'd'] })).error, 'at most 3 vibe tags');
  assert.ok((await save(victim, spec, { category: 'costumes' })).error, 'only real categories');
  assert.ok((await save(victim, spec, { name: 'x'.repeat(31) })).error, 'name up to 30');
  assert.ok((await victim.client.from('designs').insert({ owner: victim.id, name: 'x', category: 'tops', shape: 'tee', spec })).error, 'no direct inserts');
  const { data: did, error } = await save(victim, spec);
  assert.equal(error, null);

  // not on sale: only the owner sees it
  assert.equal((await vfriend.client.from('designs').select('id').eq('id', did)).data.length, 0, 'unlisted designs are private');
  assert.ok((await rpc(vfriend, 'buy_design', { did })).error, 'cannot buy an unlisted design');
  assert.ok((await rpc(vfriend, 'list_design', { did, price: 20 })).error, "cannot list someone else's design");
  assert.ok((await rpc(victim, 'list_design', { did, price: 5 })).error, 'price at least 20');
  assert.ok((await rpc(victim, 'list_design', { did, price: 9999 })).error, 'price at most 500');
  assert.equal((await rpc(victim, 'list_design', { did, price: 50 })).error, null);
  assert.equal((await vfriend.client.from('designs').select('id').eq('id', did)).data.length, 1, 'friends see it on sale');
  assert.equal((await mallory.client.from('designs').select('id').eq('id', did)).data.length, 0, 'strangers do not');
  assert.ok((await rpc(mallory, 'buy_design', { did })).error, 'strangers cannot buy');
  assert.ok((await rpc(victim, 'buy_design', { did })).error, 'cannot buy your own design');

  // a fair sale
  for (let i = 0; i < 5; i++) await rpc(vfriend, 'earn', { src: 'walk' });
  const coins = async (u) => (await u.client.from('wallets').select('coins').eq('user_id', u.id)).data[0]?.coins ?? 0;
  const b0 = await coins(vfriend), s0 = await coins(victim);
  assert.ok(b0 >= 50, `the buyer needs coins for this test (has ${b0})`);
  {
    assert.equal((await rpc(vfriend, 'buy_design', { did })).error, null);
    assert.equal(await coins(vfriend), b0 - 50, 'buyer pays the price');
    assert.equal(await coins(victim), s0 + 45, 'seller gets 90%');
    assert.ok((await rpc(vfriend, 'buy_design', { did })).error, 'no buying twice');
    assert.equal((await vfriend.client.from('design_copies').select('design_id').eq('design_id', did)).data.length, 1, 'the buyer has a copy');
    // a sold design is locked, and the buyer keeps it even if it comes off sale
    assert.ok((await rpc(victim, 'save_design', { did, name: 'bait', category: 'tops', shape: 'tee', spec: { ...spec, color: '#000000' } })).error, 'a sold design cannot change');
    assert.ok((await rpc(victim, 'delete_design', { did })).error, 'or be deleted');
    await rpc(victim, 'list_design', { did, price: null });
    assert.equal((await vfriend.client.from('designs').select('id').eq('id', did)).data.length, 1, 'the buyer still sees their copy');
    assert.equal((await vfriend2.client.from('designs').select('id').eq('id', did)).data.length, 0, 'others no longer do');
  }
  // no bait-and-switch: the buyer pays only the price (and design) they saw
  {
    const { data: d3 } = await save(victim, spec);
    await rpc(victim, 'list_design', { did: d3, price: 20 });
    const seen = (await vfriend.client.from('designs').select('price, updated_at').eq('id', d3)).data[0];
    await new Promise((r) => setTimeout(r, 1200));
    await rpc(victim, 'list_design', { did: d3, price: 40 });
    const before = await coins(vfriend);
    const r1 = await rpc(vfriend, 'buy_design', { did: d3, seen_price: seen.price, seen_at: seen.updated_at });
    assert.match(r1.error?.message || '', /just changed/, 'a re-priced design is not sold at the new price');
    assert.equal(await coins(vfriend), before, 'and nothing is taken');
    await rpc(victim, 'list_design', { did: d3, price: 20 });
    await new Promise((r) => setTimeout(r, 1200));
    await rpc(victim, 'save_design', { did: d3, name: 'Swapped', category: 'tops', shape: 'tee', spec: { ...spec, color: '#000000' } });
    const r2 = await rpc(vfriend, 'buy_design', { did: d3, seen_price: 20, seen_at: seen.updated_at });
    assert.match(r2.error?.message || '', /just changed/, 'an edited design is not sold as the old one');
    // a second account can't drain coins into a main one through the market (2 a day per designer)
    pair: {
      const fresh = (await vfriend.client.from('designs').select('price, updated_at').eq('id', d3)).data[0];
      if ((await coins(vfriend)) < 20) break pair;
      assert.equal((await rpc(vfriend, 'buy_design', { did: d3, seen_price: fresh.price, seen_at: fresh.updated_at })).error, null, 'a fresh look can buy');
      const { data: d4 } = await save(victim, spec);
      await rpc(victim, 'list_design', { did: d4, price: 20 });
      const r3 = await rpc(vfriend, 'buy_design', { did: d4 });
      assert.match(r3.error?.message || '', /2 designs a day/, 'third purchase from the same designer in a day is refused');
      await rpc(victim, 'delete_design', { did: d4 });
    }
  }
  const poor = await coins(vfriend2);
  const { data: d2 } = await save(victim, spec);
  await rpc(victim, 'list_design', { did: d2, price: 500 });
  if (poor < 500) assert.ok((await rpc(vfriend2, 'buy_design', { did: d2 })).error, 'cannot buy without the coins');
  assert.equal(await coins(vfriend2), poor, 'and nothing is taken');
});

test('mystery box: the server picks, once a day, and rares are never for sale', async () => {
  const { vfriend2, mallory } = users;
  const first = await rpc(mallory, 'open_box');
  assert.equal(first.error, null);
  assert.ok(first.data.item === null || typeof first.data.item === 'string', 'the box returns a piece');
  assert.ok((await rpc(mallory, 'open_box')).error, 'only one box a day');
  const owned = (await mallory.client.from('owned').select('item_id')).data.map((r) => r.item_id);
  if (first.data.item) assert.ok(owned.includes(first.data.item), 'the prize is really owned');
  assert.ok((await mallory.client.from('box_opens').delete().eq('user_id', mallory.id)).error || (await rpc(mallory, 'open_box')).error, 'cannot reset the daily box');
  assert.ok((await mallory.client.from('box_opens').insert({ user_id: vfriend2.id, day: '2000-01-01' })).error, 'no direct writes');
  assert.ok((await mallory.client.from('owned').insert({ user_id: mallory.id, item_id: 'starter-rare-x', paid: 0 })).error, 'cannot give yourself pieces');
  const { data: rares } = await mallory.client.from('shop_items').select('id').in('kind', ['rare', 'legendary']).limit(1);
  if (rares?.length) assert.match((await rpc(vfriend2, 'buy', { item: rares[0].id })).error?.message || '', /isn.t for sale/, 'rares cannot be bought');
});

test('welcome bonus: the database checks the steps, and pays once', async () => {
  const n = await makeUser('newbie');
  const early = await n.client.rpc('claim_welcome');
  assert.ok(early.error && /still to do/i.test(early.error.message), 'cannot claim before doing anything');
  const anon = createClient(URL, KEY, { auth: { persistSession: false } });
  assert.ok((await anon.rpc('claim_welcome')).error);
  // faking the steps from the app is not possible: coin_log, owned and rooms refuse direct writes
  assert.ok((await n.client.from('coin_log').insert({ user_id: n.id, source: 'job', amount: 1 })).error);
  assert.ok((await n.client.from('owned').insert({ user_id: n.id, item_id: 'decor-poster-star', paid: 60 })).error);
  // do the real steps
  assert.ifError((await n.client.from('outfits').insert({ name: 'first', item_ids: [] })).error);
  assert.ifError((await n.client.rpc('earn', { src: 'job', ref: null, score: 80 })).error);
  assert.ifError((await n.client.rpc('claim_daily')).error); // coins to shop with
  assert.ifError((await n.client.rpc('buy', { item: 'decor-poster-star' })).error);
  assert.ifError((await n.client.rpc('save_room', { layout: { items: [] } })).error);
  assert.ifError((await n.client.from('friendships').insert({ requester: n.id, addressee: users.victim.id })).error);
  const before = (await n.client.from('wallets').select('coins').single()).data.coins;
  const ok = await n.client.rpc('claim_welcome');
  assert.ifError(ok.error);
  assert.equal(ok.data, 200);
  assert.equal((await n.client.from('wallets').select('coins').single()).data.coins, before + 200);
  // twice, or twice at the same time, pays nothing more
  const again = await Promise.all([n.client.rpc('claim_welcome'), n.client.rpc('claim_welcome')]);
  assert.ok(again.every((r) => r.error));
  assert.equal((await n.client.from('wallets').select('coins').single()).data.coins, before + 200);
});

