// One place for all saving/loading.
// If /config.js has Supabase keys → everything goes to Supabase (shared with friends).
// If not → everything stays on this phone (IndexedDB).
import { createClient } from '@supabase/supabase-js';

const cfg = window.DRESUP_CONFIG || {};
export const isCloud = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_KEY);
export const supabase = isCloud ? createClient(cfg.SUPABASE_URL.trim(), cfg.SUPABASE_KEY.trim()) : null;

const BUCKET = 'closet';
const uuid = () =>
  crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

/* ───────────────────────── local (phone only) ───────────────────────── */

let dbPromise;
function idb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open('dresup', 1);
      req.onupgradeneeded = () => {
        const d = req.result;
        d.createObjectStore('items', { keyPath: 'id' });
        d.createObjectStore('outfits', { keyPath: 'id' });
        d.createObjectStore('kv');
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}

async function run(store, mode, fn) {
  const d = await idb();
  return new Promise((resolve, reject) => {
    const t = d.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req ? req.result : undefined);
    t.onerror = () => reject(t.error);
  });
}

const urlCache = new Map();
function localUrl(rec) {
  if (!urlCache.has(rec.id)) urlCache.set(rec.id, URL.createObjectURL(rec.blob));
  return urlCache.get(rec.id);
}
const localItem = (rec) => {
  const { blob, ...rest } = rec;
  return { ...rest, url: localUrl(rec) };
};

const local = {
  async getUser() {
    return { id: 'local', email: null };
  },
  onAuthChange() {
    return () => {};
  },
  async listItems() {
    const all = (await run('items', 'readonly', (s) => s.getAll())) || [];
    return all.sort((a, b) => b.createdAt - a.createdAt).map(localItem);
  },
  async addItem({ blob, ...meta }) {
    const rec = { id: uuid(), blob, ...meta, userId: 'local', createdAt: Date.now() };
    await run('items', 'readwrite', (s) => s.put(rec));
    return localItem(rec);
  },
  async updateItem(item, patch) {
    const rec = await run('items', 'readonly', (s) => s.get(item.id));
    const next = { ...rec, ...patch };
    await run('items', 'readwrite', (s) => s.put(next));
    return localItem(next);
  },
  async deleteItem(item) {
    await run('items', 'readwrite', (s) => s.delete(item.id));
    urlCache.delete(item.id);
  },
  async listOutfits() {
    const all = (await run('outfits', 'readonly', (s) => s.getAll())) || [];
    return all.sort((a, b) => b.createdAt - a.createdAt);
  },
  async saveOutfit({ name, itemIds, layout }) {
    const rec = { id: uuid(), name, itemIds, layout: layout || {}, userId: 'local', createdAt: Date.now() };
    await run('outfits', 'readwrite', (s) => s.put(rec));
    return rec;
  },
  async deleteOutfit(id) {
    await run('outfits', 'readwrite', (s) => s.delete(id));
  },
  async getProfile() {
    return (await run('kv', 'readonly', (s) => s.get('profile'))) || null;
  },
  async saveProfile(profile) {
    await run('kv', 'readwrite', (s) => s.put(profile, 'profile'));
    return profile;
  },
  async listFriends() {
    return [];
  },
};

/* ───────────────────────── cloud (Supabase) ───────────────────────── */

const publicUrl = (path) => supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
const fromItemRow = (r) => ({
  id: r.id,
  userId: r.user_id,
  imagePath: r.image_path,
  url: publicUrl(r.image_path),
  category: r.category,
  shape: r.shape,
  color: r.color,
  colorName: r.color_name,
  tags: r.tags || [],
  createdAt: new Date(r.created_at).getTime(),
});
const fromOutfitRow = (r) => ({
  id: r.id,
  userId: r.user_id,
  name: r.name,
  itemIds: r.item_ids || [],
  layout: r.layout || {},
  createdAt: new Date(r.created_at).getTime(),
});
const fromProfileRow = (r) => (r ? { id: r.id, username: r.username, avatar: r.avatar || {} } : null);

function check({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

async function myId() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Please log in again.');
  return data.session.user.id;
}

const cloud = {
  async getUser() {
    const { data } = await supabase.auth.getSession();
    return data.session ? { id: data.session.user.id, email: data.session.user.email } : null;
  },
  onAuthChange(cb) {
    const { data } = supabase.auth.onAuthStateChange((_e, session) =>
      cb(session ? { id: session.user.id, email: session.user.email } : null)
    );
    return () => data.subscription.unsubscribe();
  },
  async signUp({ email, password, username }) {
    const data = check(
      await supabase.auth.signUp({ email, password, options: { data: { username } } })
    );
    if (!data.session) {
      throw new Error(
        'Account made, but Supabase wants you to confirm your email first. Check your inbox (or turn off "Confirm email" in Supabase — see SETUP.md).'
      );
    }
    await cloud.saveProfile({ username, avatar: { name: username } });
  },
  async signIn({ email, password }) {
    check(await supabase.auth.signInWithPassword({ email, password }));
  },
  async signOut() {
    await supabase.auth.signOut();
  },
  async listItems(userId) {
    const uid = userId || (await myId());
    const rows = check(
      await supabase.from('items').select('*').eq('user_id', uid).order('created_at', { ascending: false })
    );
    return rows.map(fromItemRow);
  },
  async addItem({ blob, category, shape, color, colorName, tags }) {
    const uid = await myId();
    const path = `${uid}/${uuid()}.png`;
    check(
      await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/png', upsert: false })
    );
    const row = check(
      await supabase
        .from('items')
        .insert({ user_id: uid, image_path: path, category, shape, color, color_name: colorName, tags })
        .select()
        .single()
    );
    return fromItemRow(row);
  },
  async updateItem(item, { category, shape, color, colorName, tags }) {
    const row = check(
      await supabase
        .from('items')
        .update({ category, shape, color, color_name: colorName, tags })
        .eq('id', item.id)
        .select()
        .single()
    );
    return fromItemRow(row);
  },
  async deleteItem(item) {
    check(await supabase.from('items').delete().eq('id', item.id));
    if (item.imagePath) await supabase.storage.from(BUCKET).remove([item.imagePath]);
  },
  async listOutfits(userId) {
    const uid = userId || (await myId());
    const rows = check(
      await supabase.from('outfits').select('*').eq('user_id', uid).order('created_at', { ascending: false })
    );
    return rows.map(fromOutfitRow);
  },
  async saveOutfit({ name, itemIds, layout }) {
    const uid = await myId();
    const row = check(
      await supabase.from('outfits').insert({ user_id: uid, name, item_ids: itemIds, layout: layout || {} }).select().single()
    );
    return fromOutfitRow(row);
  },
  async deleteOutfit(id) {
    check(await supabase.from('outfits').delete().eq('id', id));
  },
  async getProfile(userId) {
    const uid = userId || (await myId());
    const row = check(await supabase.from('profiles').select('*').eq('id', uid).maybeSingle());
    return fromProfileRow(row);
  },
  async saveProfile({ username, avatar }) {
    const uid = await myId();
    const row = check(
      await supabase.from('profiles').upsert({ id: uid, username, avatar }).select().single()
    );
    return fromProfileRow(row);
  },
  async listFriends() {
    const uid = await myId();
    const rows = check(await supabase.from('profiles').select('*').neq('id', uid).order('username'));
    return rows.map(fromProfileRow);
  },
};

export const db = isCloud ? cloud : local;
