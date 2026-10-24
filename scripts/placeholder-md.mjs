// Regenerates docs/placeholder-assets.md from docs/placeholder-assets.json.
// Usage column is derived from where each `photos.<key>` is referenced in src/.
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const assets = JSON.parse(await readFile(join(root, 'docs/placeholder-assets.json'), 'utf8'));

// src/data/images.ts: key -> /img/<file>
const manifest = await readFile(join(root, 'src/data/images.ts'), 'utf8');
const keyBySrc = new Map();
for (const m of manifest.matchAll(/^\s{2}(\w+):\s*\{[\s\S]*?src:\s*'([^']+)'/gm)) keyBySrc.set(m[2], m[1]);

const files = [];
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else if (p.endsWith('.astro')) files.push(p);
  }
}
await walk(join(root, 'src'));

const usage = new Map(); // key -> Set(page)
const addUse = (key, page) => {
  if (!usage.has(key)) usage.set(key, new Set());
  usage.get(key).add(page);
};
for (const f of files) {
  const text = await readFile(f, 'utf8');
  const page = '/' + f.split(/[\\/]src[\\/]/)[1].replace(/\\/g, '/').replace(/^pages\//, '').replace(/\.astro$/, '').replace(/\/index$/, '/');
  for (const m of text.matchAll(/<Photo\s+name="(\w+)"/g)) addUse(m[1], page);
  if (/name=\{c\.img\}/.test(text)) addUse('__datacards__', page);
}
// Keys fed from data objects (treatment/branch cards) live in page-level data arrays.
const dataKeys = new Map();
for (const f of files) {
  const text = await readFile(f, 'utf8');
  const page = '/' + f.split(/[\\/]src[\\/]/)[1].replace(/\\/g, '/').replace(/^pages\//, '').replace(/\.astro$/, '').replace(/\/index$/, '/');
  for (const m of text.matchAll(/\b\w+:\s*'(\w+)'/g)) {
    if (keyBySrc.size && [...keyBySrc.values()].includes(m[1])) addUse(m[1], page);
  }
}

const rows = assets.map((a) => {
  const key = keyBySrc.get(a.file) ?? a.slug;
  // Entries that declare their own `usage` (e.g. parity assets not yet wired
  // into a page) keep that text instead of showing "(tidak terpakai)".
  const pages = a.usage ?? ([...(usage.get(key) ?? [])].sort().join(', ') || '(tidak terpakai)');
  const artist = a.artist.replace(/<[^>]+>/g, '');
  return `| \`${a.file}\` | ${a.w}×${a.h} px, ${(a.bytes / 1024).toFixed(0)} KB | ${pages} | ${artist} | ${a.license} | ${a.page} |`;
});

const md = `# Placeholder assets

Semua foto di situs ini **placeholder berlisensi**, bukan fotografi brand VALPURE.
Tidak ada wajah hasil AI. Tidak ada foto before/after yang mengaku pasien asli.

Tukar gambar: ganti file di \`public/img/\`, perbarui entri di \`src/data/images.ts\`.
Layout tidak perlu disentuh — manifest itu satu-satunya tempat path gambar hidup.
Regenerate tabel ini: \`node scripts/placeholder-md.mjs\`.

Baris \`/img/parity/*\` adalah set aset CUP-11: sudah dipotong ke rasio slot mockup
881 px (lihat \`docs/mockups/parity-map.md\` §12). Pasangan before/after di set itu
berasal dari **satu frame yang sama** (crop rapat vs crop longgar), bukan hasil
treatment — jangan dipakai untuk klaim hasil.

| File | Ukuran | Dipakai di | Pemilik | Lisensi | Sumber |
|---|---|---|---|---|---|
${rows.join('\n')}

## Aturan yang mengikat

- Setiap entri di \`src/data/images.ts\` wajib \`placeholder: true\` dan punya \`credit\` yang tampil di halaman.
- Kredit wajib tetap tampil selama fotonya masih stok. Hapus kredit hanya saat diganti foto brand sendiri.
- Foto before/after: dilarang menampilkan dua wajah berbeda seolah satu pasien. Placeholder sekarang tidak dipakai untuk klaim hasil.
`;
await writeFile(join(root, 'docs/placeholder-assets.md'), md);
console.log(`wrote docs/placeholder-assets.md (${assets.length} entries)`);
