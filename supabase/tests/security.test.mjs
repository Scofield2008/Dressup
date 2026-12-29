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
