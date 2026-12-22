#!/usr/bin/env node
/**
 * Harvest task Manus yang sudah selesai (tanpa membuat task baru).
 *
 * Asal: D:/Project/Valpure/scripts/manus-harvest.mjs (daftar task di-hardcode).
 * Versi ini membaca task id dari:
 *   1. --task <name>=<id> (boleh berulang)
 *   2. --from <manifest.json>  (default: assets/gen/manifest.json)
 *   3. --pending               (semua entri manifest yang belum ok)
 * lalu mengunduh attachment gambar terakhir ke assets/gen/<name>.png dan
 * memasangnya ke jalur `install` menurut manus/jobs.json bila dikonversi.
 *
 * Contoh:
 *   node scripts/manus-harvest.mjs
 *   node scripts/manus-harvest.mjs --task hero-korean=jQMT83ycMnjKop2hYrLHXy
 *   node scripts/manus-harvest.mjs --fresh --only v3-hero
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://api.manus.im';

const argv = process.argv.slice(2);
const has = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const next = argv[i + 1];
  return next && !next.startsWith('--') ? next : true;
};

const OUT_DIR = join(ROOT, String(opt('out', 'assets/gen') || 'assets/gen'));
const MANIFEST = join(ROOT, String(opt('from', join('assets', 'gen', 'manifest.json')) || ''));
const CONFIG_FILE = join(ROOT, 'manus', 'jobs.json');
const ONLY = (() => {
  const v = opt('only', '');
  if (!v || v === true) return null;
  return new Set(String(v).split(',').map((s) => s.trim()).filter(Boolean));
})();
const CONVERT = !has('no-convert');

// --- env (sama seperti manus-gen.mjs) ----------------------------------------
function parseEnvFile(file) {
  const out = {};
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    out[m[1]] = value;
  }
  return out;
}
const ENV_FILE = opt('env', null);
const fileEnv = {};
for (const f of [ENV_FILE, '.env.local', '.env'].filter(Boolean)) {
  const p = join(ROOT, f);
  if (existsSync(p)) Object.assign(fileEnv, parseEnvFile(p));
}
const readVar = (k) => (process.env[k] ?? fileEnv[k] ?? '').trim();
const KEYS = [...new Set(
  [readVar('MANUS_API_KEYS'), readVar('MANUS_KEYS'), readVar('MANUS_API_KEY'), readVar('MANUS_KEY')]
    .filter(Boolean)
    .flatMap((b) => b.split(/[\s,;]+/))
    .map((s) => s.trim())
    .filter(Boolean),
)];
if (!KEYS.length) {
  console.error('Tidak ada API key (MANUS_API_KEYS / MANUS_API_KEY di .env / environment).');
  process.exit(1);
}
const mask = (k) => (k.length <= 8 ? '***' : `${k.slice(0, 4)}…${k.slice(-3)}`);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (name, ...a) => console.log(`[${name}]`, ...a);

/**
 * Task di Manus ter-scope per API key (tiap key = akun sendiri), jadi saat
 * harvest id task harus dibaca dengan key pemiliknya. `keyHint` = index key
 * (1-based) dari manifest; bila tidak ada, semua key dicoba sampai satu
 * membalas 200. 404 berarti "bukan milik key ini", bukan task hilang.
 */
async function api(path, keyHint) {
  const order = keyHint ? [keyHint - 1, ...KEYS.map((_, i) => i).filter((i) => i !== keyHint - 1)] : KEYS.map((_, i) => i);
  let lastError = null;
  for (const idx of order) {
    const key = KEYS[idx];
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const res = await fetch(BASE + path, {
        headers: { 'x-manus-api-key': key },
        signal: AbortSignal.timeout(60_000),
      });
      const text = await res.text();
      if (res.ok) {
        if (keyHint && idx !== keyHint - 1) log('api', `task milik key #${idx + 1}, bukan key manifest #${keyHint}`);
        return JSON.parse(text);
      }
      if (res.status === 404) break; // coba key berikutnya
      if ([401, 402, 403, 429].includes(res.status)) {
        log('api', `key ${mask(key)} ditolak (${res.status}), coba key lain`);
        break;
      }
      if (res.status >= 500 && attempt < 1) {
        await sleep(3_000);
        continue;
      }
      lastError = `${path} -> ${res.status} ${text.slice(0, 240)}`;
      break;
    }
    if (lastError) break;
  }
  if (lastError) throw new Error(lastError);
  throw new Error(`${path} -> 404 di semua key (task tidak ditemukan atau milik akun lain)`);
}

function imageAttachments(messages) {
  const found = [];
  for (const m of messages?.messages || []) {
    for (const a of m?.assistant_message?.attachments || []) {
      if (a?.type === 'image' || String(a?.content_type || '').startsWith('image/')) found.push(a);
    }
  }
  return found;
}

async function download(url, attempts = 3) {
  let lastErr;
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1024) throw new Error(`file terlalu kecil (${buf.length} bytes)`);
      return buf;
    } catch (e) {
      lastErr = e;
      await sleep(2_000 * (i + 1));
    }
  }
  throw new Error(`unduh gagal: ${lastErr?.message || 'unknown'}`);
}

let sharpModule;
function tool() {
  try {
    if (sharpModule === undefined) {
      try {
        sharpModule = require('sharp');
      } catch {
        sharpModule = null;
      }
    }
    if (sharpModule) return 'sharp';
  } catch {
    /* lanjut */
  }
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return 'ffmpeg';
  } catch {
    return null;
  }
}

async function install(buf, target) {
  const ext = extname(target).toLowerCase();
  mkdirSync(dirname(target), { recursive: true });
  if (ext === '.png') {
    writeFileSync(target, buf);
    return target;
  }
  const t = CONVERT ? tool() : null;
  if (!t) {
    writeFileSync(target, buf);
    log('install', 'tidak ada sharp/ffmpeg — PNG disalin dengan ekstensi tujuan');
    return target;
  }
  if (t === 'sharp') {
    let img = sharpModule(buf);
    if (ext === '.jpg' || ext === '.jpeg') img = img.jpeg({ quality: 86, mozjpeg: true });
    else if (ext === '.webp') img = img.webp({ quality: 86 });
    else if (ext === '.avif') img = img.avif({ quality: 60 });
    else throw new Error(`ekstensi tidak didukung: ${ext}`);
    await img.toFile(target);
    return target;
  }
  const tmp = join(OUT_DIR, `.tmp-${basename(target)}.png`);
  writeFileSync(tmp, buf);
  const args = ['-y', '-loglevel', 'error', '-i', tmp];
  if (ext === '.jpg' || ext === '.jpeg') args.push('-q:v', '3');
  else if (ext === '.webp') args.push('-quality', '85');
  else if (ext === '.avif') args.push('-c:v', 'libaom-av1', '-crf', '30');
  else throw new Error(`ekstensi tidak didukung: ${ext}`);
  args.push(target);
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
  return target;
}

// --- kumpulkan task yang akan di-harvest --------------------------------------
const cfg = existsSync(CONFIG_FILE) ? JSON.parse(readFileSync(CONFIG_FILE, 'utf8')) : { jobs: [] };
const jobByKey = new Map();
for (const j of cfg.jobs || []) {
  jobByKey.set(j.name, j);
  if (j.install) jobByKey.set(basename(j.install, extname(j.install)), j);
}

const targets = new Map(); // name -> { id, install }

const taskArgs = [];
argv.forEach((a, i) => {
  if (a === '--task' && argv[i + 1] && !argv[i + 1].startsWith('--')) taskArgs.push(argv[i + 1]);
});
for (const pair of taskArgs) {
  const [name, id] = pair.split('=');
  if (!name || !id) {
    console.error(`Format --task salah: "${pair}" (harus name=id)`);
    process.exit(1);
  }
  targets.set(name.trim(), { id: id.trim(), install: jobByKey.get(name.trim())?.install });
}

if (!taskArgs.length || has('fresh')) {
  if (!existsSync(MANIFEST)) {
    if (!targets.size) {
      console.error(`Manifest tidak ada: ${MANIFEST}. Pakai --task name=id.`);
      process.exit(1);
    }
  } else {
    const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
    for (const r of manifest.jobs || []) {
      if (!r?.id) continue;
      if (has('pending') && r.ok) continue;
      if (ONLY && !ONLY.has(r.name)) continue;
      if (!taskArgs.length || has('fresh')) targets.set(r.name, { id: r.id, install: jobByKey.get(r.name)?.install, keyIndex: r.keyIndex });
    }
  }
}

if (!targets.size) {
  console.error('Tidak ada task untuk di-harvest. Tersedia: --task name=id, --pending, --from manifest.json');
  process.exit(1);
}

console.log(`Mengharvest ${targets.size} task dengan ${KEYS.length} key: ${[...targets.keys()].join(', ')}`);

const results = { harvestedAt: new Date().toISOString(), jobs: [] };
for (const [name, { id, install: installPath, keyIndex }] of targets) {
  try {
    log(name, `task ${id}${keyIndex ? ` (key #${keyIndex})` : ''}`);
    const detail = await api(`/v2/task.detail?task_id=${id}`, keyIndex);
    const status = detail?.task?.status || detail?.status || 'unknown';
    const msgs = await api(`/v2/task.listMessages?task_id=${id}`, keyIndex);
    const atts = imageAttachments(msgs);
    if (!atts.length) {
      log(name, `tidak ada attachment gambar (status ${status})`);
      results.jobs.push({ name, id, status, ok: false, error: 'no attachment' });
      continue;
    }
    const att = atts[atts.length - 1];
    const buf = await download(att.url);
    mkdirSync(OUT_DIR, { recursive: true });
    const rawPath = join(OUT_DIR, `${name}.png`);
    writeFileSync(rawPath, buf);
    let installed = null;
    if (installPath) {
      installed = await install(buf, join(ROOT, installPath));
      log(name, 'dipasang', installed);
    }
    log(name, 'ok', `${(buf.length / 1024 / 1024).toFixed(1)} MB`, att.filename || '');
    results.jobs.push({ name, id, status, ok: true, bytes: buf.length, png: rawPath, install: installed, filename: att.filename });
  } catch (e) {
    log(name, 'GAGAL', e.message);
    results.jobs.push({ name, id, ok: false, error: e.message });
  }
}

mkdirSync(dirname(MANIFEST), { recursive: true });
const harvestPath = join(OUT_DIR, 'harvest.json');
writeFileSync(harvestPath, JSON.stringify(results, null, 2));
const okCount = results.jobs.filter((r) => r.ok).length;
console.log(`SELESAI — ${okCount}/${results.jobs.length} berhasil. Log: ${harvestPath}`);
if (okCount !== results.jobs.length) process.exitCode = 1;
