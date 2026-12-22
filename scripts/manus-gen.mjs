#!/usr/bin/env node
/**
 * Manus API v2 image generation for Valpure — multi-key pool edition.
 *
 * Asal: D:/Project/Valpure/scripts/manus-{gen,harvest,awwwards}.mjs (digabung).
 * Perbaikan dibanding asal:
 *   - Banyak API key sekaligus (MANUS_API_KEYS / MANUS_KEYS / MANUS_API_KEY),
 *     round-robin + cooldown per key saat kena 401/402/429/5xx.
 *   - Job & prompt dipisah ke manus/jobs.json (bisa diedit tanpa menyentuh kode).
 *   - Resume: job yang hasilnya sudah ada dilewati (pakai --force untuk ulang).
 *   - Unduh attachment bisa di-retry per-file (fetch attachment gagal tidak
 *     menggagalkan seluruh task yang sudah selesai di server).
 *   - Manifest menyimpan riwayat semua percobaan, bukan menimpa.
 *   - Opsional konversi PNG -> JPG/WebP siap pasang lewat `sharp` (fallback ffmpeg).
 *
 * Kunci hanya dibaca dari environment / file .env — tidak pernah dicetak utuh
 * dan tidak pernah ditulis ke repo.
 *
 * Contoh:
 *   node scripts/manus-gen.mjs --list
 *   node scripts/manus-gen.mjs --only hero-korean,consultation
 *   node scripts/manus-gen.mjs --style quiet-luxury --concurrency 2
 *   node scripts/manus-gen.mjs --force --only v3-hero
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://api.manus.im';
let CONFIG_FILE = join(ROOT, 'manus', 'jobs.json');

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
const argv = process.argv.slice(2);
const has = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const next = argv[i + 1];
  return next && !next.startsWith('--') ? next : true;
};

if (has('help') || has('h')) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('*/')[0].replace(/^\/\*\*?/, '').trim());
  process.exit(0);
}

const CONCURRENCY = Math.max(1, Number(opt('concurrency', 2)) || 2);
const ATTEMPTS = Math.max(1, Number(opt('attempts', 3)) || 3);
const TIMEOUT_MIN = Math.max(1, Number(opt('timeout', 20)) || 20);
const ONLY = (() => {
  const v = opt('only', '');
  if (!v || v === true) return null;
  return new Set(String(v).split(',').map((s) => s.trim()).filter(Boolean));
})();
const STYLE_OVERRIDE = opt('style', null);
const RATIO_OVERRIDE = opt('ratio', null);
const MODEL_OVERRIDE = opt('model', null);
const CONFIG_OVERRIDE = opt('config', null);
if (CONFIG_OVERRIDE && CONFIG_OVERRIDE !== true) CONFIG_FILE = join(ROOT, String(CONFIG_OVERRIDE));
const OUT_DIR = join(ROOT, String(opt('out', 'assets/gen') || 'assets/gen'));
const ENV_FILE = opt('env', null);
const DRY_RUN = has('dry-run');
const FORCE = has('force');
const LIST = has('list');
const CONVERT = !has('no-convert');

// ---------------------------------------------------------------------------
// Env: process.env > --env file > .env.local > .env
// ---------------------------------------------------------------------------
function parseEnvFile(file) {
  const out = {};
  for (const raw of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out[m[1]] = value;
  }
  return out;
}

const envFiles = [ENV_FILE, '.env.local', '.env'].filter(Boolean).map((f) => join(ROOT, f));
const fileEnv = {};
for (const f of envFiles) if (existsSync(f)) Object.assign(fileEnv, parseEnvFile(f));
const readVar = (key) => (process.env[key] ?? fileEnv[key] ?? '').trim();

function collectKeys() {
  const raw = [
    readVar('MANUS_API_KEYS'),
    readVar('MANUS_KEYS'),
    readVar('MANUS_API_KEY'),
    readVar('MANUS_KEY'),
  ].filter(Boolean);
  const keys = [];
  for (const block of raw) {
    for (const piece of block.split(/[\s,;]+/)) {
      const k = piece.trim();
      if (k && !keys.includes(k)) keys.push(k);
    }
  }
  return keys;
}

const KEYS = collectKeys();
const mask = (k) => (k.length <= 8 ? '***' : `${k.slice(0, 4)}…${k.slice(-3)} (len ${k.length})`);

// ---------------------------------------------------------------------------
// Key pool: round-robin berat ke key yang sedang paling sehat
// ---------------------------------------------------------------------------
const pool = KEYS.map((key, i) => ({ key, i, cooldownUntil: 0, uses: 0, failures: 0, lastError: '' }));

function nextKey() {
  const now = Date.now();
  const ready = pool.filter((k) => k.cooldownUntil <= now);
  if (!ready.length) return null;
  ready.sort((a, b) => a.failures - b.failures || a.uses - b.uses || a.i - b.i);
  const chosen = ready[0];
  chosen.uses += 1;
  return chosen;
}

function penalize(k, ms, reason) {
  k.failures += 1;
  k.lastError = reason;
  k.cooldownUntil = Math.max(k.cooldownUntil, Date.now() + ms);
}

/** Lama waktu sampai key pertama tersedia lagi (ms), untuk pesan tunggu. */
function waitForKeyMs() {
  const now = Date.now();
  const soonest = Math.min(...pool.map((k) => k.cooldownUntil));
  return Math.max(0, soonest - now);
}

class ApiError extends Error {
  constructor(message, { status = 0, retryable = true, keyCooldownMs = 0, retryAfterMs = 0 } = {}) {
    super(message);
    this.status = status;
    this.retryable = retryable;
    this.keyCooldownMs = keyCooldownMs;
    this.retryAfterMs = retryAfterMs;
  }
}

/**
 * Panggil API Manus.
 *
 * PENTING: task di Manus ter-scope per API key (tiap key = akun sendiri).
 * `pin` mengunci key selama siklus satu task; tanpa pin, key dipilih dari pool
 * (round-robin, dipakai saat membuat task baru). Memakai key lain untuk
 * task.detail/listMessages milik key sebelumnya akan membalas 404.
 */
async function api(path, { method = 'GET', body, timeoutMs = 60_000, pin = null } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    let slot = pin;
    if (!slot) {
      slot = nextKey();
      if (!slot) {
        const wait = waitForKeyMs();
        if (wait > 90_000) {
          throw new ApiError(`semua API key sedang cooldown (~${Math.ceil(wait / 1000)}s lagi)`, { retryable: false });
        }
        await sleep(wait + 500);
        continue;
      }
    } else if (pin.failures > 0 && pin.cooldownUntil > Date.now()) {
      throw new ApiError(`key pemilik task sedang cooldown: ${pin.lastError || '-'}`, { retryable: false });
    }

    let res;
    try {
      res = await fetch(BASE + path, {
        method,
        headers: { 'x-manus-api-key': slot.key, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (e) {
      const reason = e.name === 'TimeoutError' ? 'timeout' : `network: ${e.message}`;
      penalize(slot, 15_000, reason);
      if (attempt >= ATTEMPTS) throw new ApiError(`${path} -> ${reason}`, { retryable: false });
      await sleep(2_000 * (attempt + 1));
      continue;
    }

    const text = await res.text();
    if (res.ok) {
      try {
        return JSON.parse(text);
      } catch {
        throw new ApiError(`${path} -> respons bukan JSON: ${text.slice(0, 200)}`, { retryable: false });
      }
    }

    const snippet = `${res.status} ${text.slice(0, 240)}`;
    const retryAfter = Number(res.headers.get('retry-after') || 0) * 1000;

    if (res.status === 401 || res.status === 403) {
      penalize(slot, 10 * 60_000, snippet);
      if (attempt >= ATTEMPTS * KEYS.length) throw new ApiError(`${path} -> ${snippet}`, { retryable: false });
      continue; // langsung coba key lain
    }
    if (res.status === 402 || res.status === 429) {
      penalize(slot, retryAfter || 60_000, snippet);
      if (attempt >= ATTEMPTS * KEYS.length) throw new ApiError(`${path} -> ${snippet}`, { retryable: false });
      continue;
    }
    if (res.status >= 500) {
      penalize(slot, 30_000, snippet);
      if (attempt >= ATTEMPTS) throw new ApiError(`${path} -> ${snippet}`, { retryable: false });
      await sleep(3_000 * (attempt + 1));
      continue;
    }
    throw new ApiError(`${path} -> ${snippet}`, { status: res.status, retryable: false });
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const stamp = () => new Date().toISOString();
const log = (job, ...a) => console.log(`[${stamp()}] [${job}]`, ...a);

function readConfig() {
  if (!existsSync(CONFIG_FILE)) {
    console.error(`Config tidak ditemukan: ${CONFIG_FILE}`);
    process.exit(1);
  }
  const cfg = JSON.parse(readFileSync(CONFIG_FILE, 'utf8'));
  if (!Array.isArray(cfg.jobs) || !cfg.jobs.length) {
    console.error('jobs.json tidak punya array "jobs".');
    process.exit(1);
  }
  return cfg;
}

function resolveModel(job, cfg) {
  const raw = MODEL_OVERRIDE || job.model || cfg.defaults?.model || '';
  if (!raw) return '';
  const alias = cfg.models?.[raw];
  if (raw in (cfg.models || {}) && raw.startsWith('_')) {
    throw new Error(`"${raw}" adalah kunci catatan di jobs.json#models, bukan model`);
  }
  // Alias pendek (gpt-image-2.5) -> nama yang dipakai di prompt (GPT Image 2.5)
  return alias || raw;
}

function buildPrompt(job, cfg) {
  const styleKey = STYLE_OVERRIDE || job.style || cfg.defaults?.style;
  const style = cfg.styles?.[styleKey];
  if (!style) throw new Error(`style "${styleKey}" tidak ada di jobs.json#styles`);
  const ratio = RATIO_OVERRIDE || job.ratio || 'horizontal 3:2, about 1600x1067 px';
  const model = resolveModel(job, cfg);
  // Manus memilih model gambar dari teks prompt — tidak ada parameter API.
  const modelLine = model ? `Generate with ${model}. ` : '';
  return (
    `${modelLine}Generate exactly ONE image, ${ratio}.\n\n${job.prompt}\n\n${style}\n\n` +
    'When the image is finished, attach the PNG file to your reply and state its pixel dimensions. Do not create anything else.'
  );
}

function findTaskId(created) {
  return created?.task?.id || created?.id || created?.task_id || created?.data?.id || null;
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

function hasConverter() {
  try {
    requireResolveSharp();
    return 'sharp';
  } catch {
    /* lanjut ke ffmpeg */
  }
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return 'ffmpeg';
  } catch {
    return null;
  }
}

let sharpModule;
function requireResolveSharp() {
  if (sharpModule === undefined) {
    try {
      sharpModule = require('sharp');
    } catch {
      sharpModule = null;
    }
  }
  if (!sharpModule) throw new Error('sharp tidak tersedia');
  return sharpModule;
}

/** Konversi PNG hasil Manus ke format `install` (jpg/webp). Mengembalikan path atau null. */
async function convertTo(pngBuf, target, tool) {
  const ext = extname(target).toLowerCase();
  mkdirSync(dirname(target), { recursive: true });
  if (!tool || ext === '.png') {
    writeFileSync(target, pngBuf);
    return target;
  }
  if (tool === 'sharp') {
    const sharp = requireResolveSharp();
    let img = sharp(pngBuf);
    if (ext === '.jpg' || ext === '.jpeg') img = img.jpeg({ quality: 86, mozjpeg: true });
    else if (ext === '.webp') img = img.webp({ quality: 86 });
    else if (ext === '.avif') img = img.avif({ quality: 60 });
    else throw new Error(`ekstensi tujuan tidak didukung: ${ext}`);
    await img.toFile(target);
    return target;
  }
  // ffmpeg fallback (magick/convert tidak dipakai: `convert` di Windows = DISKPART)
  const tmp = join(OUT_DIR, `.tmp-${basename(target)}.png`);
  writeFileSync(tmp, pngBuf);
  const args = ['-y', '-loglevel', 'error', '-i', tmp];
  if (ext === '.jpg' || ext === '.jpeg') args.push('-q:v', '3');
  else if (ext === '.webp') args.push('-quality', '85');
  else if (ext === '.avif') args.push('-c:v', 'libaom-av1', '-crf', '30');
  else throw new Error(`ekstensi tujuan tidak didukung: ${ext}`);
  args.push(target);
  try {
    execFileSync('ffmpeg', args, { stdio: 'inherit' });
  } finally {
    try {
      unlinkSync(tmp);
    } catch {
      /* abaikan */
    }
  }
  return target;
}

// ---------------------------------------------------------------------------
// Job runner
// ---------------------------------------------------------------------------
function targetPath(job) {
  if (!job.install) return null;
  return join(ROOT, job.install);
}

function existingResult(job) {
  const p = targetPath(job);
  if (p && existsSync(p)) return p;
  for (const ext of ['.png', '.jpg', '.jpeg', '.webp']) {
    const q = join(OUT_DIR, `${job.name}${ext}`);
    if (existsSync(q)) return q;
  }
  return null;
}

async function runJob(job, cfg, results) {
  const prompt = buildPrompt(job, cfg);
  const startedAt = Date.now();
  results.byName[job.name] = results.byName[job.name] || { name: job.name };
  const record = (patch) => Object.assign(results.byName[job.name], patch);

  if (DRY_RUN) {
    log(job.name, 'DRY RUN — prompt:');
    console.log(prompt);
    return { name: job.name, ok: true, dryRun: true };
  }

  let lastError = null;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    let ownerSlot = null;
    try {
      ownerSlot = nextKey();
      if (!ownerSlot) {
        const wait = waitForKeyMs();
        throw new ApiError(`semua API key sedang cooldown (~${Math.ceil(wait / 1000)}s lagi)`, { retryable: false });
      }
      log(job.name, `membuat task (percobaan ${attempt}/${ATTEMPTS}, key #${ownerSlot.i + 1})`);
      const created = await api('/v2/task.create', {
        method: 'POST',
        body: { message: { content: prompt }, title: `Valpure: ${job.name}` },
        pin: ownerSlot,
      });
      const id = findTaskId(created);
      if (!id) throw new ApiError(`respons create tanpa task id: ${JSON.stringify(created).slice(0, 200)}`, { retryable: false });
      // Task ter-scope per key: kunci key pembuatnya sampai task selesai.
      const pin = ownerSlot;
      log(job.name, 'task', id, `(key #${pin.i + 1})`);
      record({ name: job.name, id, status: 'created', ok: false, attempts: attempt, keyIndex: pin.i + 1 });

      const deadline = Date.now() + TIMEOUT_MIN * 60_000;
      let status = 'pending';
      while (Date.now() < deadline) {
        await sleep(10_000 + Math.floor(Math.random() * 3_000));
        const detail = await api(`/v2/task.detail?task_id=${id}`, { pin });
        status = detail?.task?.status || detail?.status || 'unknown';
        record({ status });
        if (!['running', 'waiting', 'pending', 'queued', 'created'].includes(status)) break;
      }
      if (['running', 'waiting', 'pending', 'queued', 'created'].includes(status)) {
        throw new ApiError(`timeout ${TIMEOUT_MIN} menit (status terakhir: ${status}); task ${id} tetap jalan di server, pakai --harvest untuk mengambil nanti`, { retryable: false });
      }
      log(job.name, 'status akhir', status);

      const msgs = await api(`/v2/task.listMessages?task_id=${id}`, { pin });
      const atts = imageAttachments(msgs);
      if (!atts.length) throw new ApiError(`tidak ada attachment gambar (status ${status})`);

      const att = atts[atts.length - 1];
      const buf = await download(att.url);
      const rawPath = join(OUT_DIR, `${job.name}.png`);
      mkdirSync(OUT_DIR, { recursive: true });
      writeFileSync(rawPath, buf);
      log(job.name, 'PNG mentah', rawPath, `${(buf.length / 1024 / 1024).toFixed(1)} MB`);

      let installed = null;
      if (job.install) {
        const tool = CONVERT ? hasConverter() : null;
        if (CONVERT && !tool) log(job.name, 'PERINGATAN: sharp/ffmpeg tidak ada — PNG disalin apa adanya');
        installed = await convertTo(buf, targetPath(job), tool);
        log(job.name, 'dipasang', installed);
      }

      const out = {
        name: job.name,
        ok: true,
        id,
        status,
        attempts: attempt,
        model: resolveModel(job, cfg) || null,
        style: STYLE_OVERRIDE || job.style || cfg.defaults?.style || null,
        bytes: buf.length,
        png: rawPath,
        install: installed,
        finishedAt: stamp(),
        ms: Date.now() - startedAt,
      };
      record({ ...out, error: null });
      return out;
    } catch (e) {
      lastError = e;
      log(job.name, 'GAGAL', e.message);
      record({ ok: false, error: e.message, id: results.byName[job.name]?.id });
      if (!e.retryable || attempt === ATTEMPTS) break;
      await sleep(5_000 * attempt);
    }
  }
  return { name: job.name, ok: false, error: lastError?.message || 'unknown' };
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
const cfg = readConfig();
const allJobs = cfg.jobs;
const jobs = allJobs.filter((j) => !ONLY || ONLY.has(j.name));

if (LIST) {
  const tool = hasConverter();
  console.log(`Konverter gambar: ${tool || 'tidak ada (sharp/ffmpeg) — PNG disalin apa adanya'}`);
  console.log(`API key: ${KEYS.length}${KEYS.length ? ` -> ${KEYS.map(mask).join(', ')}` : ' (tidak ada)'}`);
  console.log('');
  for (const j of allJobs) {
    const done = existingResult(j);
    console.log(`${done ? '✓' : ' '} ${j.name.padEnd(22)} ${String(j.style || cfg.defaults?.style).padEnd(14)} ${j.install || '-'}${done ? `  (${basename(done)})` : ''}`);
  }
  process.exit(0);
}

if (!KEYS.length && !DRY_RUN) {
  console.error('Tidak ada API key. Isi salah satu di .env / .env.local / environment:');
  console.error('  MANUS_API_KEYS=key1,key2,key3   (disarankan, banyak key)');
  console.error('  MANUS_API_KEY=key1              (satu key, nama lama)');
  process.exit(1);
}

if (!jobs.length) {
  console.error(`Tidak ada job cocok dengan --only. Tersedia: ${allJobs.map((j) => j.name).join(', ')}`);
  process.exit(1);
}

const skipped = jobs.filter((j) => !FORCE && existingResult(j));
const queue = jobs.filter((j) => FORCE || !existingResult(j));
for (const j of skipped) log(j.name, `dilewati, hasil sudah ada: ${existingResult(j)} (pakai --force untuk regenerasi)`);

const manifestPath = join(OUT_DIR, 'manifest.json');
const results = { generatedAt: stamp(), apiBase: BASE, keys: KEYS.length, jobs: [] };
try {
  if (existsSync(manifestPath)) {
    const prev = JSON.parse(readFileSync(manifestPath, 'utf8'));
    results.jobs = Array.isArray(prev.jobs) ? prev.jobs : [];
  }
} catch {
  /* manifest rusak — mulai baru */
}
results.byName = {};

const startedAt = Date.now();
const outputs = new Array(queue.length);

async function worker(items) {
  let next = 0;
  const runners = Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
    while (next < items.length) {
      const idx = next;
      next += 1;
      outputs[idx] = await runJob(items[idx], cfg, results);
    }
  });
  await Promise.all(runners);
}

await worker(queue);

// Tulis manifest: riwayat lama tetap ada, entri per nama diganti yang terbaru.
const byName = results.byName;
const merged = results.jobs
  .filter((r) => r && r.name && !byName[r.name])
  .concat(Object.values(byName).filter((r) => r && r.name));
const finalManifest = {
  generatedAt: stamp(),
  apiBase: BASE,
  keysUsed: KEYS.length,
  jobs: merged.sort((a, b) => String(a.name).localeCompare(String(b.name))),
};
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(manifestPath, JSON.stringify(finalManifest, null, 2));

const okCount = outputs.filter((o) => o?.ok).length;
const failed = outputs.filter((o) => o && !o.ok);
const keySummary = pool.map((k) => `#${k.i + 1}${KEYS.length > 1 ? `(${mask(k.key)})` : ''}: ${k.uses} panggilan, ${k.failures} gagal${k.lastError ? ` — ${k.lastError.slice(0, 80)}` : ''}`);

console.log('');
console.log(`SELESAI dalam ${((Date.now() - startedAt) / 1000).toFixed(0)}s — ${okCount}/${queue.length} berhasil, ${skipped.length} dilewati`);
for (const k of keySummary) console.log(`  key ${k}`);
console.log(`  manifest: ${manifestPath}`);
if (failed.length) {
  for (const f of failed) console.log(`  GAGAL ${f.name}: ${f.error}`);
  process.exitCode = 1;
}
