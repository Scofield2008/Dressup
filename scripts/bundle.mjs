// After `vite build`: zip the app into dist/bundles/<build>.zip so installed Android apps can update
// themselves, and record where it is (with its SHA-256) in dist/version.json.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { zipSync } from 'fflate';

const dist = 'dist';
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const info = JSON.parse(readFileSync(join(dist, 'version.json'), 'utf8'));

const files = {};
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(dist, full).split('\\').join('/');
    if (rel === 'bundles' || rel.startsWith('bundles/')) continue;
    // onnxruntime's engine is emitted by the build but never used: the cut-out loads its own from staticimgly
    if (name.endsWith('.wasm')) continue;
    if (statSync(full).isDirectory()) walk(full);
    else files[rel] = [readFileSync(full), { level: /\.(png|jpe?g|webp|woff2?|zip|wasm)$/.test(name) ? 0 : 9 }];
  }
})(dist);

const zip = zipSync(files);
const sha256 = createHash('sha256').update(zip).digest('hex');
const name = `${info.build.replace(/[^A-Za-z0-9.+-]/g, '_').replace('+', '-')}.zip`;
mkdirSync(join(dist, 'bundles'), { recursive: true });
writeFileSync(join(dist, 'bundles', name), zip);
writeFileSync(join(dist, 'version.json'), JSON.stringify({ ...info, bundle: `/bundles/${name}`, sha256, minNative: pkg.dressup?.minNative || '0' }));
console.log(`app bundle: bundles/${name} (${(zip.length / 1048576).toFixed(1)} MB, sha256 ${sha256.slice(0, 12)}…)`);
