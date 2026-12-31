// One place for all saving/loading.
// If /config.js has Supabase keys → everything goes to Supabase (shared with friends).
// If not → everything stays on this phone (IndexedDB).
import { TERMS_VERSION } from './legal.js';
import { createClient } from '@supabase/supabase-js';

const cfg = window.DRESUP_CONFIG || {};
export const isCloud = Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_KEY);
export const supabase = isCloud ? createClient(cfg.SUPABASE_URL.trim(), cfg.SUPABASE_KEY.trim()) : null;

const BUCKET = 'closet';
const uuid = () =>
  crypto.randomUUID
    ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));

export const REACTIONS = ['fire', 'check', 'ate', 'crown', 'love'];
const emptyReactions = () => Object.fromEntries(REACTIONS.map((r) => [r, { count: 0, mine: false }]));
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* ───────────────────────── local (phone only) ───────────────────────── */

let dbPromise;
function idb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open('dresup', 2);
      req.onupgradeneeded = () => {
        const d = req.result;
        const add = (name, opts) => !d.objectStoreNames.contains(name) && d.createObjectStore(name, opts);
        add('items', { keyPath: 'id' });
        add('outfits', { keyPath: 'id' });
        add('kv');
        add('posts', { keyPath: 'id' });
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
  // ── safety (solo mode has nobody to block or report) ──
  async blockUser() {}, async unblockUser() {}, async myBlocks() { return []; },
  async report() { throw new Error('Reporting needs an account.'); },
  async myConsent() { return { version: TERMS_VERSION }; }, async acceptTerms() {},
  async getUser() {
    return { id: 'local', email: null };
  },
  onAuthChange() {
    return () => {};
  },
  async deleteAccount() {
    indexedDB.deleteDatabase('dresup');
    dbPromise = null;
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
  // ── social (solo mode: your own posts only) ──
  async searchUsers() {
    return [];
  },
  async getFriendships() {
    return { friends: [], incoming: [], outgoing: [] };
  },
  async sendFriendRequest() {
    throw new Error('Friends need the cloud closet (Supabase).');
  },
  async acceptFriend() {},
  async removeFriendship() {},
  async listFeed({ userId } = {}) {
    const me = await local.getProfile();
    const all = (await run('posts', 'readonly', (s) => s.getAll())) || [];
    return all
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((r) => localPost(r, me));
  },
  // ── coins, the Mall and rooms (offline copy of the database rules, for this device only) ──
  async wallet() { return localEconomy.wallet(); },
  async claimDaily() { return localEconomy.claimDaily(); },
  async claimWelcome() { return localEconomy.claimWelcome(); },
  async earn(src, ref, score) { return localEconomy.earn(src, ref, score); },
  async buy(item) { return localEconomy.buy(item); },
  async todaysDeal() { return localEconomy.deal(); },
  async owned() { return localEconomy.state().owned; },
  async room() { return localEconomy.state().room || null; },
  async saveRoom(layout) { localEconomy.saveRoom(layout); },
  async giftCoins() { throw new Error('Sending coins needs friends, so it only works online.'); },
  async createPost({ blob, caption, kind, itemIds, checkDate, challenge }) {
    if (kind === 'check') {
      const all = (await run('posts', 'readonly', (s) => s.getAll())) || [];
      if (all.some((p) => p.kind === 'check' && p.checkDate === checkDate)) throw new Error("You already posted today's Fit Check!");
    }
    const rec = { id: uuid(), blob, caption, kind, itemIds: itemIds || [], checkDate: kind === 'check' ? checkDate : null, challenge: challenge || null, createdAt: Date.now(), reactions: {}, comments: [] };
    await run('posts', 'readwrite', (s) => s.put(rec));
    return localPost(rec, await local.getProfile());
  },
  async deletePost(post) {
    await run('posts', 'readwrite', (s) => s.delete(post.id));
    urlCache.delete(post.id);
  },
  async react(postId, emoji, on) {
    const rec = await run('posts', 'readonly', (s) => s.get(postId));
    rec.reactions = { ...(rec.reactions || {}), [emoji]: on };
    await run('posts', 'readwrite', (s) => s.put(rec));
  },
  async listComments(postId) {
    const rec = await run('posts', 'readonly', (s) => s.get(postId));
    const me = await local.getProfile();
    return (rec?.comments || []).map((c) => ({ ...c, author: { id: 'local', username: me?.username || 'me', avatar: me?.avatar || {} } }));
  },
  async addComment(postId, body) {
    const rec = await run('posts', 'readonly', (s) => s.get(postId));
    const c = { id: uuid(), body, userId: 'local', createdAt: Date.now() };
    rec.comments = [...(rec.comments || []), c];
    await run('posts', 'readwrite', (s) => s.put(rec));
    return c;
  },
  async deleteComment(postId, id) {
    const rec = await run('posts', 'readonly', (s) => s.get(postId));
    rec.comments = (rec.comments || []).filter((c) => c.id !== id);
    await run('posts', 'readwrite', (s) => s.put(rec));
  },
  async myCheckDates() {
    const all = (await run('posts', 'readonly', (s) => s.getAll())) || [];
    return all.filter((p) => p.kind === 'check').map((p) => p.checkDate);
  },
  async listBattles() {
    return [];
  },
  async battleRecord() {
    return { wins: 0, losses: 0, draws: 0 };
  },
  async startBattle() {
    throw new Error('Fit battles need friends: connect Supabase first.');
  },
  async answerBattle() {
    throw new Error('Fit battles need friends: connect Supabase first.');
  },
  async dropBattle() {},
  async voteBattle() {},
  async listParties() {
    return [];
  },
  // designs live on this phone only when there's no Supabase; the market needs friends
  async myDesigns() {
    try { return { mine: JSON.parse(localStorage.getItem('dresup.designs') || '[]'), bought: [] }; } catch { return { mine: [], bought: [] }; }
  },
  async saveDesign(d) {
    const { mine } = await local.myDesigns();
    const id = d.id || uuid();
    const row = { id, name: d.name, category: d.category, shape: d.shape, spec: d.spec, price: null, sold: 0, createdAt: Date.now() };
    localStorage.setItem('dresup.designs', JSON.stringify([row, ...mine.filter((x) => x.id !== id)].slice(0, 40)));
    return id;
  },
  async deleteDesign(id) {
    const { mine } = await local.myDesigns();
    localStorage.setItem('dresup.designs', JSON.stringify(mine.filter((x) => x.id !== id)));
  },
  async listDesign() { throw new Error('The Friends Market needs friends: connect Supabase first.'); },
  async market() { return []; },
  async buyDesign() { throw new Error('The Friends Market needs friends: connect Supabase first.'); },
  async hostParty() {
    throw new Error('Parties need friends: connect Supabase first.');
  },
  async arriveParty() {},
  async voteParty() {},
  async endParty() {},
  async listChallenge(key) {
    return (await local.listFeed()).filter((p) => p.challenge === key);
  },
  async listNotifications() {
    return [];
  },
  async listConversations() {
    return [];
  },
  async listMessages() {
    return [];
  },
  async sendMessage() {
    throw new Error('Chat needs the cloud closet (Supabase).');
  },
  async markChatRead() {},
  async unreadMessageCount() {
    return 0;
  },
  async deleteMessage() {},
  subscribeMessages() {
    return () => {};
  },
  subscribeLive() {
    return () => {};
  },
  joinPresence() {
    return () => {};
  },
  async markNotificationsRead() {},
  async sendSuggestion() {
    throw new Error('Styling friends needs the cloud closet (Supabase).');
  },
  async getSuggestion() {
    return null;
  },
  async deleteSuggestion() {},
};

function localPost(r, me) {
  const reactions = emptyReactions();
  for (const [k, on] of Object.entries(r.reactions || {})) if (on && reactions[k]) reactions[k] = { count: 1, mine: true };
  const { blob, comments, ...rest } = r;
  return {
    ...rest,
    userId: 'local',
    url: localUrl(r),
    author: { id: 'local', username: me?.username || 'me', avatar: me?.avatar || {} },
    reactions,
    commentCount: (comments || []).length,
  };
}


/* ───────────────────────── cloud (Supabase) ───────────────────────── */

// Photos live in a PRIVATE bucket. The app asks Supabase for signed links that expire,
// and Supabase only hands them out for your own photos and your friends' photos.
const signed = new Map(); // path -> { url, exp }
const SIGN_FOR = 60 * 60 * 24 * 7; // seconds
const publicUrl = (path) => signed.get(path)?.url || '';
async function signPaths(paths) {
  const now = Date.now();
  const need = [...new Set(paths)].filter((p) => p && !(signed.get(p)?.exp > now + 3600 * 1000));
  for (let i = 0; i < need.length; i += 100) {
    const chunk = need.slice(i, i + 100);
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(chunk, SIGN_FOR);
    if (error) throw new Error(error.message);
    for (const d of data || []) if (d.signedUrl) signed.set(d.path, { url: d.signedUrl, exp: now + SIGN_FOR * 1000 });
  }
}
async function withUrls(list) {
  await signPaths(list.map((x) => x.imagePath));
  return list.map((x) => ({ ...x, url: publicUrl(x.imagePath) }));
}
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
const fromDesignRow = (r) => ({
  id: r.id, owner: r.owner, name: r.name, category: r.category, shape: r.shape, spec: r.spec || {},
  price: r.price ?? null, sold: r.sold || 0, createdAt: new Date(r.created_at).getTime(), updatedAt: r.updated_at || null,
  designer: r.o ? { id: r.o.id, username: r.o.username, avatar: r.o.avatar || {} } : null,
});
const fromProfileRow = (r) => (r ? { id: r.id, username: r.username, avatar: r.avatar || {}, bio: r.bio || '', mood: r.mood || '' } : null);

function check({ data, error }) {
  if (error) throw new Error(error.message);
  return data;
}

async function myId() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Please log in again.');
  return data.session.user.id;
}

// Offline mode keeps coins on this device, following the same amounts and caps as the database.
const localEconomy = (() => {
  const KEY = 'dresup.local.economy';
  const day = () => new Date().toISOString().slice(0, 10);
  const state = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (st) => localStorage.setItem(KEY, JSON.stringify(st));
  const base = (st) => ({ coins: 0, streak: 0, lastDaily: null, log: [], owned: [], ...st });
  const prices = async () => {
    const [{ BUILTINS }, { DECOR }] = await Promise.all([import('./builtins.js'), import('./decor.jsx')]);
    return Object.fromEntries([...BUILTINS.filter((b) => b.shop).map((b) => [b.id, b.price]), ...DECOR.map((d) => [d.id, d.price])]);
  };
  const dealOf = (p) => {
    const ids = Object.keys(p).filter((id) => p[id] > 0).sort();
    if (!ids.length) return null;
    let h = 0;
    for (const c of day()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const id = ids[h % ids.length];
    return { item_id: id, price: p[id], deal_price: Math.floor((p[id] * 7) / 10) };
  };
  const RULES = { walk: [10, 5], rush: [0, 3], runway: [0, 3], rival: [30, 3], job: [0, 5], quiz: [50, null], quest: [25, 3], post: [5, 6], vote: [3, 5], battle: [60, null] };
  return {
    state: () => base(state()),
    wallet() {
      const st = base(state());
      const t = day();
      const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      const today = {};
      for (const l of st.log) if (l.day === t && l.amount > 0) today[l.source] = (today[l.source] || 0) + 1;
      return { coins: st.coins, streak: st.lastDaily === t || st.lastDaily === yest ? st.streak : 0, dailyClaimed: st.lastDaily === t, today };
    },
    claimDaily() {
      const st = base(state());
      const t = day();
      if (st.lastDaily === t) throw new Error("You already got today's bonus. Come back tomorrow!");
      const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      const streak = st.lastDaily === yest ? st.streak + 1 : 1;
      const amount = 20 + 10 * Math.min(streak, 7) + (streak % 7 === 0 ? 50 : 0);
      save({ ...st, coins: st.coins + amount, streak, lastDaily: t, log: [...st.log, { source: 'daily', day: t, amount }].slice(-300) });
      return { amount, streak, coins: st.coins + amount };
    },
    claimWelcome() {
      const st = base(state());
      if (st.log.some((l) => l.source === 'welcome')) throw new Error('You already got your welcome bonus');
      save({ ...st, coins: st.coins + 200, log: [...st.log, { source: 'welcome', day: day(), amount: 200 }].slice(-300) });
      return 200;
    },
    earn(src, ref, score) {
      const st = base(state());
      const rule = RULES[src];
      if (!rule) throw new Error('Unknown activity');
      const t = day();
      const r = src === 'quest' ? `${t}:${ref}` : src === 'quiz' ? 'dna' : ['walk', 'rush', 'runway', 'rival', 'job'].includes(src) ? null : ref;
      const runwayMult = { easy: 2, hard: 6, expert: 8 }[ref] || 4;
      const amount = src === 'runway' ? Math.floor((Math.floor(Math.max(0, Math.min(score || 0, 100)) / 5) * runwayMult) / 4) : src === 'rush' ? Math.floor(Math.max(0, Math.min(score || 0, 100)) / 5) : src === 'job' ? Math.max(0, Math.min(Math.floor(score) || 0, 30)) : rule[0];
      const n = st.log.filter((l) => l.source === src && l.day === t).length;
      if ((rule[1] != null && n >= rule[1]) || (r && st.log.some((l) => l.source === src && l.ref === r))) return { amount: 0, coins: st.coins };
      save({ ...st, coins: st.coins + amount, log: [...st.log, { source: src, ref: r, day: t, amount }].slice(-300) });
      return { amount, coins: st.coins + amount };
    },
    async deal() { return dealOf(await prices()); },
    async buy(item) {
      const p = await prices();
      let cost = p[item];
      if (cost == null) throw new Error("That isn't for sale");
      if (cost === 0) throw new Error("That one is free, it's already yours");
      const d = dealOf(p);
      if (d?.item_id === item) cost = d.deal_price;
      const st = base(state());
      if (st.owned.includes(item)) throw new Error('You already own this');
      if (st.coins < cost) throw new Error(`Not enough coins yet (${cost - st.coins} more needed)`);
      save({ ...st, coins: st.coins - cost, owned: [...st.owned, item] });
      return { coins: st.coins - cost, paid: cost };
    },
    saveRoom(layout) { save({ ...base(state()), room: layout }); },
  };
})();

const cloud = {
  // ── safety ──
  async blockUser(id) { check(await supabase.rpc('block_user', { target: id })); },
  async unblockUser(id) { check(await supabase.rpc('unblock_user', { target: id })); },
  async myBlocks() { return (check(await supabase.rpc('my_blocks')) || []).map((r) => ({ id: r.id, username: r.username, blockedAt: r.blocked_at })); },
  async report({ target, kind, ref = null, reason, note = '', block = false }) {
    check(await supabase.rpc('report_content', { target, kind, ref, reason, note, also_block: block }));
  },
  async myConsent() {
    const row = check(await supabase.from('consents').select('terms_version, accepted_at').maybeSingle());
    return row ? { version: row.terms_version, at: row.accepted_at } : null;
  },
  async acceptTerms() { check(await supabase.rpc('accept_terms', { version: TERMS_VERSION, age_ok: true })); },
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
  // Sign-up sends a 6-digit code by email; the account works once the code is entered.
  async signUp({ email, password, username }) {
    const data = check(
      await supabase.auth.signUp({ email, password, options: { data: { username, age_ok: true, terms: TERMS_VERSION } } })
    );
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('That email already has an account. Log in instead (or use "Forgot password").');
    }
    return { needsCode: !data.session };
  },
  async signIn({ email, password }) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      const e = new Error(error.code === 'email_not_confirmed' ? 'Confirm your email first. We sent you a code.' : error.code === 'invalid_credentials' ? 'Wrong email or password.' : error.message);
      e.code = error.code;
      throw e;
    }
  },
  async verifyCode(email, code, purpose = 'signup') {
    const token = code.replace(/\s/g, '');
    if (purpose === 'recovery') {
      check(await supabase.auth.verifyOtp({ email, token, type: 'recovery' }));
      return;
    }
    let r = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    if (r.error) r = await supabase.auth.verifyOtp({ email, token, type: 'signup' });
    if (r.error) throw new Error(/expired|invalid/i.test(r.error.message) ? 'That code is wrong or expired. Tap "Send a new code".' : r.error.message);
  },
  async resendCode(email) {
    check(await supabase.auth.resend({ type: 'signup', email }));
  },
  async sendPasswordReset(email) {
    check(await supabase.auth.resetPasswordForEmail(email));
  },
  async setNewPassword(password) {
    check(await supabase.auth.updateUser({ password }));
  },
  async signOut(everywhere = false) {
    await supabase.auth.signOut({ scope: everywhere ? 'global' : 'local' });
  },
  // Deletes your photos, then your account + all rows (database cascades).
  async deleteAccount() {
    const uid = await myId();
    for (const folder of [`${uid}/posts`, `${uid}/battles`, `${uid}/parties`, uid]) {
      const { data } = await supabase.storage.from(BUCKET).list(folder, { limit: 1000 });
      const files = (data || []).filter((f) => f.id).map((f) => `${folder}/${f.name}`);
      for (let i = 0; i < files.length; i += 100) await supabase.storage.from(BUCKET).remove(files.slice(i, i + 100));
    }
    check(await supabase.rpc('delete_my_account'));
    await supabase.auth.signOut({ scope: 'local' });
  },
  async listItems(userId) {
    const uid = userId || (await myId());
    const rows = check(
      await supabase.from('items').select('*').eq('user_id', uid).order('created_at', { ascending: false })
    );
    return withUrls(rows.map(fromItemRow));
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
    return (await withUrls([fromItemRow(row)]))[0];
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
    return (await withUrls([fromItemRow(row)]))[0];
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
  // Username (your @handle) is set at sign-up; this saves your character, bio and mood.
  async saveProfile({ avatar, bio, mood }) {
    const uid = await myId();
    const patch = { avatar };
    if (bio !== undefined) patch.bio = bio;
    if (mood !== undefined) patch.mood = mood;
    const row = check(await supabase.from('profiles').update(patch).eq('id', uid).select().maybeSingle());
    return fromProfileRow(row);
  },
  async listFriends() {
    return (await cloud.getFriendships()).friends.map((f) => f.profile);
  },
  // ── messenger ──
  async listConversations() {
    const uid = await myId();
    const [{ friends }, rows] = await Promise.all([
      cloud.getFriendships(),
      supabase.from('messages').select('id, sender, recipient, body, item_ids, read_at, created_at').order('created_at', { ascending: false }).limit(400).then(check),
    ]);
    const last = {};
    const unread = {};
    for (const m of rows) {
      const other = m.sender === uid ? m.recipient : m.sender;
      if (!last[other]) last[other] = fromMessageRow(m);
      if (m.recipient === uid && !m.read_at) unread[other] = (unread[other] || 0) + 1;
    }
    return friends
      .map((f) => ({ friend: f.profile, last: last[f.profile.id] || null, unread: unread[f.profile.id] || 0 }))
      .sort((a, b) => (b.last?.createdAt || 0) - (a.last?.createdAt || 0) || a.friend.username.localeCompare(b.friend.username));
  },
  async listMessages(friendId) {
    const uid = await myId();
    const rows = check(
      await supabase
        .from('messages')
        .select('id, sender, recipient, body, item_ids, read_at, created_at')
        .or(`and(sender.eq.${uid},recipient.eq.${friendId}),and(sender.eq.${friendId},recipient.eq.${uid})`)
        .order('created_at', { ascending: false })
        .limit(150)
    );
    return rows.map(fromMessageRow).reverse();
  },
  async sendMessage(to, { body = '', itemIds = [] }) {
    const uid = await myId();
    const row = check(
      await supabase.from('messages').insert({ sender: uid, recipient: to, body, item_ids: itemIds }).select().single()
    );
    return fromMessageRow(row);
  },
  async markChatRead(friendId) {
    const uid = await myId();
    await supabase.from('messages').update({ read_at: new Date().toISOString() }).eq('sender', friendId).eq('recipient', uid).is('read_at', null);
  },
  async unreadMessageCount() {
    const uid = await myId();
    const { count } = await supabase.from('messages').select('id', { count: 'exact', head: true }).eq('recipient', uid).is('read_at', null);
    return count || 0;
  },
  async deleteMessage(id) {
    check(await supabase.from('messages').delete().eq('id', id));
  },
  // Live: calls cb(message) whenever someone sends you a message.
  subscribeMessages(uid, cb) {
    const ch = supabase
      .channel(`dm-${uid}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `recipient=eq.${uid}` }, (p) => cb(fromMessageRow(p.new)))
      .subscribe();
    return () => supabase.removeChannel(ch);
  },
  // Live: new notifications for me, new posts/comments I'm allowed to see, battle changes.
  // The server checks my access rules for every row before sending it.
  subscribeLive(uid, cb) {
    const ch = supabase
      .channel(`live-${uid}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${uid}` }, (p) => cb({ kind: 'notification', note: p.new.kind, row: p.new }))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, (p) => cb({ kind: 'feed', mine: p.new.user_id === uid }))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'comments' }, () => cb({ kind: 'feed' }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'battles' }, () => cb({ kind: 'battle' }))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'parties' }, () => cb({ kind: 'party' }))
      .subscribe();
    return () => supabase.removeChannel(ch);
  },
  // "Online now" dots: everyone logged in shares their id on a presence channel.
  joinPresence(uid, onChange) {
    const ch = supabase.channel('online', { config: { presence: { key: uid } } });
    ch.on('presence', { event: 'sync' }, () => onChange(new Set(Object.keys(ch.presenceState()))))
      .subscribe((status) => { if (status === 'SUBSCRIBED') ch.track({ at: Date.now() }); });
    return () => supabase.removeChannel(ch);
  },
  // ── friends ──
  async searchUsers(q) {
    // exact @username only: the server never lets anyone browse the user list
    const term = q.trim().replace(/^@/, '').toLowerCase();
    if (!/^[a-z0-9_.]{3,20}$/.test(term)) return [];
    const rows = check(await supabase.rpc('find_profile', { uname: term }));
    return (rows || []).map(fromProfileRow);
  },
  async getFriendships() {
    const uid = await myId();
    const cols = 'id, username, avatar, bio, mood';
    const rows = check(
      await supabase
        .from('friendships')
        .select(`id, status, requester, addressee, req:profiles!friendships_requester_fkey(${cols}), adr:profiles!friendships_addressee_fkey(${cols})`)
        .or(`requester.eq.${uid},addressee.eq.${uid}`)
    );
    const out = { friends: [], incoming: [], outgoing: [] };
    for (const r of rows) {
      const other = fromProfileRow(r.requester === uid ? r.adr : r.req);
      const entry = { fid: r.id, profile: other };
      if (r.status === 'accepted') out.friends.push(entry);
      else if (r.addressee === uid) out.incoming.push(entry);
      else out.outgoing.push(entry);
    }
    out.friends.sort((a, b) => a.profile.username.localeCompare(b.profile.username));
    return out;
  },
  async sendFriendRequest(userId) {
    const uid = await myId();
    check(await supabase.from('friendships').insert({ requester: uid, addressee: userId }));
  },
  async acceptFriend(fid) {
    check(await supabase.from('friendships').update({ status: 'accepted' }).eq('id', fid));
  },
  async removeFriendship(fid) {
    check(await supabase.from('friendships').delete().eq('id', fid));
  },
  // ── feed ──
  // ── fit battles (all rules are enforced by the database functions in setup.sql) ──
  async listBattles() {
    const uid = await myId();
    const rows = check(
      await supabase
        .from('battles')
        .select('*, pa:profiles!battles_challenger_fkey(id, username, avatar), pb:profiles!battles_opponent_fkey(id, username, avatar)')
        .neq('status', 'declined')
        .order('created_at', { ascending: false })
        .limit(60)
    );
    const ids = rows.map((r) => r.id);
    const tallies = ids.length ? check(await supabase.rpc('battle_tallies', { ids })) : [];
    const t = Object.fromEntries((tallies || []).map((x) => [x.battle_id, x]));
    await signPaths(rows.flatMap((r) => [r.challenger_image, r.opponent_image]).filter(Boolean));
    return rows.map((r) => ({
      id: r.id,
      theme: r.theme,
      status: r.status,
      createdAt: new Date(r.created_at).getTime(),
      endsAt: r.ends_at ? new Date(r.ends_at).getTime() : null,
      a: { ...fromProfileRow(r.pa), image: r.challenger_image, url: publicUrl(r.challenger_image) },
      b: { ...fromProfileRow(r.pb), image: r.opponent_image, url: r.opponent_image ? publicUrl(r.opponent_image) : '' },
      votesA: t[r.id]?.votes_a ?? null,
      votesB: t[r.id]?.votes_b ?? null,
      myVote: t[r.id]?.my_vote || null,
      mySide: r.challenger === uid ? 'a' : r.opponent === uid ? 'b' : null,
    }));
  },
  async shareBattle(id) { return check(await supabase.rpc('share_battle', { bid: id })); },
  async battleInvite(token) {
    const rows = check(await supabase.rpc('battle_invite', { tok: token }));
    const r = rows?.[0];
    if (!r) return null;
    return { battleId: r.battle_id, theme: r.theme, state: r.state, endsAt: r.ends_at ? new Date(r.ends_at).getTime() : null, sharerId: r.sharer_id, sharer: r.sharer_name, canSee: r.can_see, isFriend: r.is_friend, requestSent: r.request_sent, isMe: r.is_me };
  },
  async battleRecord() {
    const rows = check(await supabase.rpc('my_battle_record'));
    return rows?.[0] || { wins: 0, losses: 0, draws: 0 };
  },
  async _battleImage(blob) {
    const uid = await myId();
    const path = `${uid}/battles/${uuid()}.png`;
    check(await supabase.storage.from(BUCKET).upload(path, blob, { contentType: 'image/png', upsert: false }));
    return path;
  },
  async startBattle(opponentId, theme, blob) {
    const img = await cloud._battleImage(blob);
    const { error } = await supabase.rpc('start_battle', { opp: opponentId, theme, img });
    if (error) {
      await supabase.storage.from(BUCKET).remove([img]);
      throw new Error(error.message);
    }
  },
  async answerBattle(id, blob) {
    const img = await cloud._battleImage(blob);
    const { error } = await supabase.rpc('answer_battle', { bid: id, img });
    if (error) {
      await supabase.storage.from(BUCKET).remove([img]);
      throw new Error(error.message);
    }
  },
  async dropBattle(battle) {
    check(await supabase.rpc('drop_battle', { bid: battle.id }));
    const mine = battle.mySide === 'a' ? battle.a.image : null;
    if (mine) await supabase.storage.from(BUCKET).remove([mine]);
  },
  async voteBattle(id, side) {
    check(await supabase.rpc('vote_battle', { bid: id, pick: side }));
  },
  // ── design studio & friends market (rules in setup.sql) ──
  async myDesigns() {
    const uid = await myId();
    const [mine, copies] = await Promise.all([
      supabase.from('designs').select('*').eq('owner', uid).order('created_at', { ascending: false }),
      supabase.from('design_copies').select('paid, bought_at, d:designs(*, o:profiles!designs_owner_fkey(id, username, avatar))').eq('user_id', uid).order('bought_at', { ascending: false }),
    ]);
    return {
      mine: check(mine).map(fromDesignRow),
      bought: check(copies).filter((c) => c.d).map((c) => ({ ...fromDesignRow(c.d), paid: c.paid })),
    };
  },
  async saveDesign(d) {
    return check(await supabase.rpc('save_design', { did: d.id || null, name: d.name, category: d.category, shape: d.shape, spec: d.spec }));
  },
  async deleteDesign(id) { check(await supabase.rpc('delete_design', { did: id })); },
  async listDesign(id, price) { check(await supabase.rpc('list_design', { did: id, price })); },
  async market() {
    const uid = await myId();
    const rows = check(
      await supabase
        .from('designs')
        .select('*, o:profiles!designs_owner_fkey(id, username, avatar)')
        .not('price', 'is', null)
        .neq('owner', uid)
        .order('listed_at', { ascending: false })
        .limit(60)
    );
    return rows.map(fromDesignRow);
  },
  async buyDesign(d) { return check(await supabase.rpc('buy_design', { did: d.id, seen_price: d.price, seen_at: d.updatedAt })); },
  // ── parties (all rules are enforced by the database functions in setup.sql) ──
  async listParties() {
    const uid = await myId();
    const since = new Date(Date.now() - 3 * 864e5).toISOString();
    const rows = check(
      await supabase
        .from('parties')
        .select('*, party_guests(user_id, image, arrived_at, p:profiles!party_guests_user_id_fkey(id, username, avatar))')
        .gt('ends_at', since)
        .order('ends_at', { ascending: false })
        .limit(30)
    );
    const ids = rows.map((r) => r.id);
    const tallies = ids.length ? check(await supabase.rpc('party_tallies', { ids })) : [];
    await signPaths(rows.flatMap((r) => r.party_guests.map((g) => g.image)).filter(Boolean));
    return rows.map((r) => {
      const t = (tallies || []).filter((x) => x.party_id === r.id);
      return {
        id: r.id,
        title: r.title,
        theme: r.theme,
        venue: r.venue,
        hostId: r.host,
        createdAt: new Date(r.created_at).getTime(),
        endsAt: new Date(r.ends_at).getTime(),
        myPick: t[0]?.my_pick || null,
        guests: r.party_guests.map((g) => ({
          ...fromProfileRow(g.p),
          image: g.image,
          url: g.image ? publicUrl(g.image) : '',
          arrivedAt: g.arrived_at ? new Date(g.arrived_at).getTime() : null,
          votes: t.find((x) => x.user_id === g.user_id)?.votes ?? null,
          me: g.user_id === uid,
        })),
      };
    });
  },
  async hostParty({ title, theme, venue, hours, guests }) {
    return check(await supabase.rpc('host_party', { title, theme, venue, hours, guests }));
  },
  async arriveParty(id, blob) {
    const uid = await myId();
    const img = `${uid}/parties/${uuid()}.png`;
    check(await supabase.storage.from(BUCKET).upload(img, blob, { contentType: 'image/png', upsert: false }));
    const { data: old, error } = await supabase.rpc('arrive_party', { pid: id, img });
    if (error) {
      await supabase.storage.from(BUCKET).remove([img]);
      throw new Error(error.message);
    }
    if (old) await supabase.storage.from(BUCKET).remove([old]);
  },
  async voteParty(id, who) {
    check(await supabase.rpc('vote_party', { pid: id, who }));
  },
  async endParty(id) {
    check(await supabase.rpc('end_party', { pid: id }));
  },
  async listChallenge(key) {
    return cloud.listFeed({ challenge: key, limit: 100 });
  },
  async listNotifications() {
    const rows = check(
      await supabase
        .from('notifications')
        .select('*, actor:profiles!notifications_actor_id_fkey(id, username, avatar)')
        .order('created_at', { ascending: false })
        .limit(50)
    );
    return rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      read: r.read,
      emoji: r.emoji,
      body: r.body,
      postId: r.post_id,
      suggestionId: r.suggestion_id,
      battleId: r.battle_id,
      partyId: r.party_id,
      createdAt: new Date(r.created_at).getTime(),
      actor: fromProfileRow(r.actor),
    }));
  },
  async markNotificationsRead() {
    const uid = await myId();
    await supabase.from('notifications').update({ read: true }).eq('user_id', uid).eq('read', false);
  },
  async sendSuggestion(toUser, itemIds, note) {
    check(await supabase.from('suggestions').insert({ to_user: toUser, item_ids: itemIds, note: note || '' }));
  },
  async getSuggestion(id) {
    const r = check(await supabase.from('suggestions').select('*').eq('id', id).maybeSingle());
    return r ? { id: r.id, fromUser: r.from_user, itemIds: r.item_ids || [], note: r.note } : null;
  },
  async deleteSuggestion(id) {
    await supabase.from('suggestions').delete().eq('id', id);
  },
  async listFeed({ before, userId, challenge, limit = 20 } = {}) {
    const uid = await myId();
    let q = supabase
      .from('posts')
      .select('*, author:profiles!posts_user_id_fkey(id, username, avatar), reactions(emoji, user_id), comments(count)')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (before) q = q.lt('created_at', new Date(before).toISOString());
    if (userId) q = q.eq('user_id', userId);
    if (challenge) q = q.eq('challenge', challenge);
    return withUrls(check(await q).map((r) => fromPostRow(r, uid)));
  },
  // ── coins, the Mall and rooms (rules live in the database) ──
  async wallet() { return check(await supabase.rpc('my_wallet')); },
  async claimDaily() { return check(await supabase.rpc('claim_daily')); },
  async claimWelcome() { return check(await supabase.rpc('claim_welcome')); },
  async earn(src, ref = null, score = 0) { return check(await supabase.rpc('earn', { src, ref, score })); },
  async buy(item) { return check(await supabase.rpc('buy', { item })); },
  async todaysDeal() { return (check(await supabase.rpc('todays_deal')) || [])[0] || null; },
  async owned(userId) {
    const uid = userId || (await myId());
    return check(await supabase.from('owned').select('item_id').eq('user_id', uid)).map((r) => r.item_id);
  },
  async room(userId) {
    const uid = userId || (await myId());
    return check(await supabase.from('rooms').select('layout').eq('user_id', uid).maybeSingle())?.layout || null;
  },
  async saveRoom(layout) { check(await supabase.rpc('save_room', { layout })); },
  // Mystery Box: the server picks the prize and keeps the once-a-day (UTC) limit
  async openBox() { return check(await supabase.rpc('open_box')); },
  async boxOpenedToday() {
    const uid = await myId();
    const day = new Date().toISOString().slice(0, 10);
    return check(await supabase.from('box_opens').select('day').eq('user_id', uid).eq('day', day)).length > 0;
  },
  async giftCoins(toUser, amount, note) { return check(await supabase.rpc('gift_coins', { to_user: toUser, amount, note: note || null })); },
  async createPost({ blob, caption, kind, itemIds, checkDate, challenge }) {
    const uid = await myId();
    const ext = blob.type === 'image/png' ? 'png' : 'jpg';
    const path = `${uid}/posts/${uuid()}.${ext}`;
    check(await supabase.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || 'image/jpeg' }));
    const { data, error } = await supabase
      .from('posts')
      .insert({ user_id: uid, image_path: path, caption, kind, item_ids: itemIds || [], check_date: kind === 'check' ? checkDate : null, challenge: challenge || null })
      .select('*, author:profiles!posts_user_id_fkey(id, username, avatar)')
      .single();
    if (error) {
      await supabase.storage.from(BUCKET).remove([path]);
      throw new Error(error.code === '23505' ? "You already posted today's Fit Check!" : error.message);
    }
    return (await withUrls([fromPostRow({ ...data, reactions: [], comments: [{ count: 0 }] }, uid)]))[0];
  },
  async deletePost(post) {
    check(await supabase.from('posts').delete().eq('id', post.id));
    if (post.imagePath) await supabase.storage.from(BUCKET).remove([post.imagePath]);
  },
  async react(postId, emoji, on) {
    const uid = await myId();
    if (on) {
      const { error } = await supabase.from('reactions').insert({ post_id: postId, user_id: uid, emoji });
      if (error && error.code !== '23505') throw new Error(error.message);
    } else {
      check(await supabase.from('reactions').delete().match({ post_id: postId, user_id: uid, emoji }));
    }
  },
  async listComments(postId) {
    const rows = check(
      await supabase.from('comments').select('id, body, user_id, created_at, author:profiles!comments_user_id_fkey(id, username, avatar)').eq('post_id', postId).order('created_at')
    );
    return rows.map((r) => ({ id: r.id, body: r.body, userId: r.user_id, createdAt: new Date(r.created_at).getTime(), author: fromProfileRow(r.author) }));
  },
  async addComment(postId, body) {
    const uid = await myId();
    const r = check(await supabase.from('comments').insert({ post_id: postId, user_id: uid, body }).select().single());
    return { id: r.id, body: r.body, userId: uid, createdAt: new Date(r.created_at).getTime() };
  },
  async deleteComment(_postId, id) {
    check(await supabase.from('comments').delete().eq('id', id));
  },
  async myCheckDates() {
    const uid = await myId();
    const rows = check(
      await supabase.from('posts').select('check_date').eq('user_id', uid).eq('kind', 'check').order('check_date', { ascending: false }).limit(400)
    );
    return rows.map((r) => r.check_date);
  },
};

function fromMessageRow(r) {
  return {
    id: r.id,
    sender: r.sender,
    recipient: r.recipient,
    body: r.body || '',
    itemIds: r.item_ids || [],
    read: !!r.read_at,
    createdAt: new Date(r.created_at).getTime(),
  };
}

function fromPostRow(r, me) {
  const reactions = emptyReactions();
  for (const x of r.reactions || []) {
    if (!reactions[x.emoji]) continue;
    reactions[x.emoji].count++;
    if (x.user_id === me) reactions[x.emoji].mine = true;
  }
  return {
    id: r.id,
    userId: r.user_id,
    kind: r.kind,
    imagePath: r.image_path,
    url: publicUrl(r.image_path),
    caption: r.caption,
    itemIds: r.item_ids || [],
    checkDate: r.check_date,
    challenge: r.challenge || null,
    createdAt: new Date(r.created_at).getTime(),
    author: fromProfileRow(r.author),
    reactions,
    commentCount: r.comments?.[0]?.count || 0,
  };
}


export const db = isCloud ? cloud : local;
