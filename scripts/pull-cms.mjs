// Ambil konten dari Supabase -> content/cms.json sebelum `astro build`.
// Kalau env Supabase tidak ada / Supabase tidak bisa dihubungi, file lokal dipakai apa adanya
// supaya build tidak pernah gagal karena CMS.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const CMS_FILE = path.join(ROOT, 'content', 'cms.json');

// idField per koleksi (null = id internal). Samakan dengan src/lib/cms/config.ts.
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
      const key = m[1];
      let value = m[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (process.env[key] === undefined) process.env[key] = value;
    }
  } catch {
    // .env opsional
  }
}

await loadDotEnv();

const url = (process.env.SUPABASE_URL ?? '').trim();
const key = (process.env.SUPABASE_ANON_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY ?? '').trim();

if (!url || !key) {
  console.log('[cms] SUPABASE_URL / SUPABASE_ANON_KEY tidak diset - memakai content/cms.json lokal.');
  process.exit(0);
}

let base;
try {
  base = JSON.parse(await readFile(CMS_FILE, 'utf8'));
} catch {
  base = { version: 1 };
}

try {
  const endpoint = `${url.replace(/\/$/, '')}/rest/v1/cms_content?select=collection,id,data,sort&order=collection.asc,sort.asc`;
  const res = await fetch(endpoint, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    console.warn('[cms] Supabase mengembalikan 0 baris - memakai content/cms.json lokal.');
    process.exit(0);
  }

  const doc = { ...base };
  for (const [collection, idField] of Object.entries(ID_FIELDS)) {
    const items = rows
      .filter((r) => r.collection === collection)
      .map((r) => ({ id: r.id, data: r.data ?? {}, sort: r.sort ?? 0 }))
      .sort((a, b) => a.sort - b.sort);
    if (collection === 'site') {
      if (items.length > 0) doc.site = { ...items[0].data };
      continue;
    }
    if (items.length === 0 && Array.isArray(doc[collection]) && doc[collection].length > 0) continue;
    doc[collection] = items.map((it) => {
      const data = { ...it.data };
      if (idField) data[idField] = it.id;
      else data._id = it.id;
      return data;
    });
  }

  await writeFile(CMS_FILE, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  console.log(`[cms] content/cms.json diperbarui dari Supabase (${rows.length} baris).`);
} catch (err) {
  console.warn(
    `[cms] Gagal menarik konten dari Supabase (${err instanceof Error ? err.message : err}). Memakai content/cms.json lokal.`,
  );
}
