// Crawls built HTML in dist/ and fails on any internal href/src that has no file.
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Adapter Node/Vercel menaruh HTML statis di dist/client; build lama di dist/ langsung.
const OUT = fileURLToPath(new URL('../dist/', import.meta.url));
const DIST = existsSync(join(OUT, 'client')) ? join(OUT, 'client') : OUT;

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p));
    else out.push(p);
  }
  return out;
}

const files = await walk(DIST);
const pages = files.filter((f) => extname(f) === '.html');

const exists = async (target) => {
  const clean = target.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return true;
  const candidates = [
    join(DIST, clean),
    join(DIST, clean, 'index.html'),
    join(DIST, `${clean}.html`),
  ];
  for (const c of candidates) {
    try { if ((await stat(c)).isFile()) return true; } catch {}
  }
  return false;
};

const bad = [];
let checked = 0;

for (const file of pages) {
  const html = await readFile(file, 'utf8');
  const route = '/' + file.slice(DIST.length).replace(/\\/g, '/').replace(/index\.html$/, '').replace(/\.html$/, '');
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const ref of refs) {
    if (!ref.startsWith('/') || ref.startsWith('//')) continue;
    checked++;
    if (!(await exists(ref))) bad.push(`${route} -> ${ref}`);
  }
}

console.log(`pages: ${pages.length}, internal refs checked: ${checked}`);
if (bad.length) {
  console.log('BROKEN:');
  bad.forEach((b) => console.log('  ' + b));
  process.exit(1);
}
console.log('no broken internal links');
