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
