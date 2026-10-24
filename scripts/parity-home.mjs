// Parity harness CUP-12 — mengukur build homepage pada 881 px terhadap
// docs/mockups/parity-map.md. Bukan bagian dari build; output ke stdout + JSON.
//
//   node scripts/parity-home.mjs            (butuh preview di :4321)
//   BASE_URL=http://127.0.0.1:4331 node scripts/parity-home.mjs
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const OUT = 'docs/screenshots/parity';
const W = 881;

// [nama, selector, y0, y1] — angka dari parity-map §2
const SECTIONS = [
  ['header', 'header.hdr', 0, 71],
  ['hero', 'section.hero', 71, 457],
  ['about', 'section.about', 457, 661],
  ['treatments', 'section.treat', 661, 961],
  ['skincare', 'section.band', 961, 1197],
  ['clinics', 'section.clinics', 1197, 1411],
  ['testimonials', 'section.testi', 1411, 1579],
  ['cta', 'section.cta', 1579, 1642],
  ['footer', 'footer.ftr', 1642, 1786],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const report = { base: BASE, viewport: W, sections: [], doc: {}, images: {}, overflow: {}, text: {} };

const settle = async (page) => {
  await page.evaluate(async () => {
    document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
    await Promise.all([...document.images].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
    await document.fonts.ready;
  });
  await page.waitForTimeout(350);
};

const page = await browser.newPage({ viewport: { width: W, height: 1000 }, deviceScaleFactor: 1 });
const res = await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
report.status = res?.status();
await settle(page);

const doc = await page.evaluate(() => ({
  scrollH: document.documentElement.scrollHeight,
  innerW: window.innerWidth,
  clientW: document.documentElement.clientWidth,
  scrollW: document.documentElement.scrollWidth,
}));
report.doc = doc;

for (const [name, sel, y0, y1] of SECTIONS) {
  const m = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { y: Math.round(r.top + window.scrollY), h: Math.round(r.height), bottom: Math.round(r.bottom + window.scrollY) };
  }, sel);
  const mockH = y1 - y0;
  report.sections.push({
    name, sel, mockY: [y0, y1], mockH,
    buildY: m?.y ?? null, buildH: m?.h ?? null,
    diffYPx: m ? m.y - y0 : null,
    diffPct: m ? +(((m.h - mockH) / mockH) * 100).toFixed(1) : null,
  });
}

// Teks per section (innerText, baris dirapatkan) — bukti AC #5
for (const [name, sel] of SECTIONS) {
  report.text[name] = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    return el.innerText.split('\n').map((l) => l.trim()).filter(Boolean);
  }, sel);
}

// Slot gambar: semua harus dari /img/parity/, terisi, dan punya ukuran render
report.images = await page.evaluate(() => {
  const imgs = [...document.querySelectorAll('main img, footer img, header img')];
  const rows = imgs.map((i) => {
    const r = i.getBoundingClientRect();
    return {
      src: i.getAttribute('src'),
      alt: i.getAttribute('alt'),
      natural: [i.naturalWidth, i.naturalHeight],
      box: [Math.round(r.width), Math.round(r.height)],
      complete: i.complete,
    };
  });
  return {
    count: rows.length,
    fromParity: rows.filter((r) => r.src?.startsWith('/img/parity/')).length,
    broken: rows.filter((r) => !r.complete || r.natural[0] === 0).map((r) => r.src),
    zeroBox: rows.filter((r) => r.box[0] < 2 || r.box[1] < 2).map((r) => r.src),
    rows,
  };
});

// Screenshot 881 penuh (header dipin supaya tidak menutupi dua kali)
await page.addStyleTag({ content: '.hdr{position:absolute !important}' });
await settle(page);
await page.screenshot({ path: `${OUT}/home-881.png`, fullPage: true });

// Overflow horizontal 375 dan 768
for (const w of [375, 768]) {
  const p = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
  await p.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await settle(p);
  report.overflow[w] = await p.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    widest: [...document.querySelectorAll('body *')]
      .map((el) => ({ el: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''), right: Math.round(el.getBoundingClientRect().right) }))
      .filter((o) => o.right > document.documentElement.clientWidth + 1)
      .sort((a, b) => b.right - a.right)
      .slice(0, 4),
  }));
  await p.screenshot({ path: `${OUT}/home-${w}.png`, fullPage: true });
  await p.close();
}

await browser.close();
await writeFile(`${OUT}/parity-home.json`, JSON.stringify(report, null, 2));

console.log(`status ${report.status}  doc ${doc.scrollH}px  (target 1786)`);
console.log('section           mock y     build y   mockH  buildH  diffH%');
for (const s of report.sections) {
  console.log(
    `${s.name.padEnd(16)} ${String(s.mockY[0]).padStart(4)}-${String(s.mockY[1]).padEnd(5)} ` +
    `${String(s.buildY).padStart(5)}-${String(s.buildY + s.buildH).padEnd(6)} ` +
    `${String(s.mockH).padStart(5)} ${String(s.buildH).padStart(6)} ${String(s.diffPct).padStart(6)}`
  );
}
console.log(`images: ${report.images.count} total, ${report.images.fromParity} dari /img/parity/, broken ${report.images.broken.length}, zero-box ${report.images.zeroBox.length}`);
console.log(`overflow 375: ${report.overflow[375].over}px  |  768: ${report.overflow[768].over}px`);
if (report.overflow[375].widest.length) console.log('  375 widest:', JSON.stringify(report.overflow[375].widest));
