// Dorong isi content/cms.json ke Supabase (butuh SUPABASE_SERVICE_ROLE_KEY).
// Jalankan sekali setelah membuat project Supabase: `npm run cms:push`.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CMS_FILE = path.join(ROOT, 'content', 'cms.json');

const ID_FIELDS = {
  site: null,
  branches: 'slug',
  services: 'slug',
  catalog: 'slug',
  products: null,
  team: null,
  testimonials: null,
  articles: 'slug',
  promos: 'slug',
};

async function loadDotEnv() {
  try {
    const raw = await readFile(path.join(ROOT, '.env'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      let value = m[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (process.env[m[1]] === undefined) process.env[m[1]] = value;
    }
  } catch {}
}

await loadDotEnv();

const url = (process.env.SUPABASE_URL ?? '').trim().replace(/\/$/, '');
const key = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();

if (!url || !key) {
  console.error('Butuh SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY (di .env atau environment).');
  process.exit(1);
}

const doc = JSON.parse(await readFile(CMS_FILE, 'utf8'));
const rows = [];

for (const [collection, idField] of Object.entries(ID_FIELDS)) {
  if (collection === 'site') {
    rows.push({ collection, id: 'main', data: doc.site ?? {}, sort: 0 });
    continue;
  }
  const arr = Array.isArray(doc[collection]) ? doc[collection] : [];
  arr.forEach((raw, index) => {
    const data = { ...raw };
    let id;
    if (idField) {
      id = String(data[idField] ?? '');
      delete data._id;
    } else {
      id = String(data._id ?? `item-${index + 1}`);
      delete data._id;
    }
    if (!id) return;
    rows.push({ collection, id, data, sort: index });
  });
}

const res = await fetch(`${url}/rest/v1/cms_content?on_conflict=collection,id`, {
  method: 'POST',
  headers: {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Prefer: 'resolution=merge-duplicates,return=minimal',
  },
  body: JSON.stringify(rows.map((r) => ({ ...r, updated_at: new Date().toISOString() }))),
});

if (!res.ok) {
  const text = await res.text();
  console.error(`Push gagal: HTTP ${res.status} ${text}`);
  process.exit(1);
}
console.log(`[cms] ${rows.length} baris terkirim ke Supabase.`);
