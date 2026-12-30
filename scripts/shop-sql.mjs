// Writes the Mall's price list into supabase/setup.sql, so the database charges exactly what the
// app shows. Run after changing prices: `node scripts/shop-sql.mjs`. CI runs it with --check.
import { readFileSync, writeFileSync } from 'node:fs';
import { BUILTINS } from '../src/lib/builtins.js';

const decorSrc = readFileSync('src/lib/decor.jsx', 'utf8');
const decor = [...decorSrc.matchAll(/id: '(decor-[a-z0-9-]+)', name: '[^']*', price: (\d+)/g)].map((m) => [m[1], Number(m[2]), 'decor']);
const wear = BUILTINS.filter((b) => b.shop).map((b) => [b.id, b.price, 'wear']);
const rares = BUILTINS.filter((b) => b.rare).map((b) => [b.id, 0, b.rare === 'legendary' ? 'legendary' : 'rare']);
const rows = [...wear, ...decor, ...rares];
const ids = rows.map((r) => r[0]);
if (new Set(ids).size !== ids.length) throw new Error('duplicate shop id');
if (wear.some((r) => !(r[1] > 0))) throw new Error('every Mall piece needs a price');

const block = [
  '-- @shop-prices-start',
  'insert into public.shop_items (id, price, kind) values',
  rows.map(([id, price, kind]) => `  ('${id}', ${price}, '${kind}')`).join(',\n'),
  'on conflict (id) do update set price = excluded.price, kind = excluded.kind;',
  '-- @shop-prices-end',
].join('\n');

const path = 'supabase/setup.sql';
const sql = readFileSync(path, 'utf8');
const next = sql.replace(/-- @shop-prices-start[\s\S]*?-- @shop-prices-end/, block);
if (process.argv.includes('--check')) {
  if (next !== sql) { console.error('setup.sql prices are out of date: run node scripts/shop-sql.mjs'); process.exit(1); }
  console.log(`shop prices up to date (${wear.length} pieces, ${decor.length} decor, ${rares.length} box rares)`);
} else {
  writeFileSync(path, next);
  console.log(`wrote ${wear.length} pieces, ${decor.length} decor and ${rares.length} box rares`);
}
