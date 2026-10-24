// QA parity harness (CUP-13). Measures build sections at 881px, crops mockup
// by the y-bands verified from the PNG, and writes side-by-side proof pairs.
// Not part of the site build. Output: docs/screenshots/parity/*.png + qa-parity.json
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://localhost:4322';
const W = 881;
const MOCK = 'docs/mockups/mockup-homepage.png';
const OUT = 'docs/screenshots/parity';

// y-bands read off docs/mockups/mockup-homepage.png (881x1786) — verified by
// cropping each boundary and looking at it. mockup-spec.md's map is shifted.
const bands = [
  ['01-header', 0, 71, 'header.hdr'],
  ['02-hero', 71, 450, 'section.hero'],
  ['03-about', 450, 660, 'section.about'],
  ['04-treatments', 660, 960, '#treatments'],
  ['05-skincare-band', 960, 1196, '#skincare-band'],
  ['06-clinics', 1196, 1414, '#clinics'],
  ['07-testimonials', 1414, 1578, '#testimonials'],
  ['08-cta', 1578, 1641, 'section.cta'],
  ['09-footer', 1641, 1786, 'footer.ftr'],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge' });
const report = { base: BASE, viewport: W, sections: [], overflow: {}, focus: {}, contrast: {} };

const settle = async (page) => {
  await page.evaluate(async () => {
    document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
    await Promise.all([...document.images].map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
    await document.fonts.ready;
  });
  await page.waitForTimeout(400);
};

// ---- 1. build measurements + full-page shot at 881 ----
const page = await browser.newPage({ viewport: { width: W, height: 900 }, deviceScaleFactor: 1 });
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await settle(page);
// sticky header repeats on fullPage capture; pin it so the shot is one clean page
await page.addStyleTag({ content: '.hdr{position:static !important}' });
await settle(page);

const rects = await page.evaluate((sels) => {
  const out = {};
  for (const [name, sel] of sels) {
    const el = document.querySelector(sel);
    if (!el) { out[name] = null; continue; }
    const r = el.getBoundingClientRect();
    out[name] = { y: Math.round(r.top + window.scrollY), h: Math.round(r.height) };
  }
  out.__doc = { scrollH: document.documentElement.scrollHeight, innerW: window.innerWidth, scrollW: document.documentElement.scrollWidth };
  return out;
}, bands.map(([n, , , s]) => [n, s]));

const shot = await page.screenshot({ fullPage: true });
await writeFile('C:/Users/Cupiz/AppData/Local/hermes/cache/scratch/home-881.png', shot);
const shotMeta = await sharp(shot).metadata();

// what the header actually renders at 881 (nav visibility is the parity question)
const headerProbe = await page.evaluate(() => {
  const vis = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return 'absent';
    const cs = getComputedStyle(el);
    return cs.display === 'none' || cs.visibility === 'hidden' ? 'hidden' : 'visible';
  };
  return {
    desktopNav: vis('.hdr__nav'),
    rightCluster: vis('.hdr__right'),
    mobileMenu: vis('.hdr__mobile'),
    hasSearchIcon: !!document.querySelector('.hdr svg[class*="search"], .hdr [aria-label*="Cari"], .hdr [aria-label*="search"]'),
    hasAccountIcon: !!document.querySelector('.hdr [aria-label*="Akun"], .hdr [aria-label*="account"], .hdr a[href*="/akun"]'),
    navItems: [...document.querySelectorAll('.hdr__nav a')].map((a) => a.textContent.trim()),
    headerH: Math.round(document.querySelector('.hdr').getBoundingClientRect().height),
  };
});
report.header = headerProbe;

// ---- 2. crop + compose 9 pairs ----
for (const [name, y0, y1, sel] of bands) {
  const mockH = y1 - y0;
  const r = rects[name];
  if (!r) { report.sections.push({ name, mock: [y0, y1], build: null, note: 'selector not found' }); continue; }
  const buildH = r.h;
  const diffPct = ((buildH - mockH) / mockH) * 100;

  const mockCrop = await sharp(MOCK).extract({ left: 0, top: y0, width: W, height: mockH }).png().toBuffer();
  const top = Math.max(0, Math.min(r.y, shotMeta.height - 1));
  const h = Math.max(1, Math.min(buildH, shotMeta.height - top));
  const buildCrop = await sharp(shot).extract({ left: 0, top, width: W, height: h }).png().toBuffer();

  const pad = 24, bar = 34;
  const canvasH = Math.max(mockH, h) + bar + pad;
  const canvasW = W * 2 + pad * 3;
  const label = (x, text) => Buffer.from(
    `<svg width="${W}" height="${bar}"><rect width="100%" height="100%" fill="#f2ece6"/>` +
    `<text x="10" y="23" font-family="Segoe UI, sans-serif" font-size="15" fill="#392A1E">${text}</text></svg>`
  );
  await sharp({ create: { width: canvasW, height: canvasH, channels: 4, background: '#ffffff' } })
    .composite([
      { input: label(pad, `MOCKUP (acuan) — ${name}  y ${y0}-${y1} (${mockH}px)`), left: pad, top: 0 },
      { input: label(pad * 2 + W, `BUILD — ${name}  y ${r.y}-${r.y + buildH} (${buildH}px)`), left: pad * 2 + W, top: 0 },
      { input: mockCrop, left: pad, top: bar },
      { input: buildCrop, left: pad * 2 + W, top: bar },
      { input: Buffer.from(`<svg width="${canvasW}" height="${canvasH}"><rect x="${pad * 2 + W - 12}" y="0" width="24" height="${canvasH}" fill="#392A1E"/></svg>`), left: 0, top: 0 },
    ])
    .png({ compressionLevel: 9 })
    .toFile(`${OUT}/${name}.png`);

  const { size } = await sharp(`${OUT}/${name}.png`).metadata().then(() => import('node:fs/promises')).then(async (fs) => fs.stat(`${OUT}/${name}.png`));
  report.sections.push({ name, sel, mockY: [y0, y1], mockH, buildY: r.y, buildH, diffPct: +diffPct.toFixed(1), file: `${OUT}/${name}.png`, bytes: size });
}
report.buildDoc = rects.__doc;
report.shotHeight = shotMeta.height;

// ---- 3. horizontal overflow at 375 ----
const m = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1 });
await m.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await settle(m);
report.overflow = await m.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  clientWidth: document.documentElement.clientWidth,
  innerWidth: window.innerWidth,
  ok: document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  widest: (() => {
    const list = [...document.querySelectorAll('body *')]
      .map((el) => ({ el: el.tagName.toLowerCase() + '.' + (el.className || '-'), right: Math.round(el.getBoundingClientRect().right) }))
      .filter((o) => o.right > document.documentElement.clientWidth + 1)
      .sort((a, b) => b.right - a.right);
    return list.slice(0, 5);
  })(),
}));
await m.screenshot({ path: `${OUT}/../../screenshots/parity/overflow-375.png`, fullPage: false });

// ---- 4. keyboard focus shots (desktop 1440, where nav is visible) ----
const d = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await d.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await settle(d);
const focusSeq = [];
for (let i = 0; i < 6; i++) {
  await d.keyboard.press('Tab');
  focusSeq.push(await d.evaluate(() => {
    const el = document.activeElement;
    if (!el) return null;
    const cs = getComputedStyle(el);
    return {
      tag: el.tagName.toLowerCase(),
      text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40),
      outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`,
      boxShadow: cs.boxShadow.slice(0, 60),
      visible: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0,
    };
  }));
}
report.focus.sequence = focusSeq;
// park focus on a nav item and on the primary CTA, shoot both
await d.evaluate(() => document.querySelector('.hdr__nav a')?.focus());
await d.waitForTimeout(200);
await d.screenshot({ path: `${OUT}/../../screenshots/parity/focus-nav.png`, clip: { x: 0, y: 0, width: 1440, height: 120 } });
await d.evaluate(() => document.querySelector('.hero .btn, .hero a.btn')?.focus());
await d.waitForTimeout(200);
const heroBtn = await d.evaluate(() => {
  const el = document.activeElement;
  const cs = getComputedStyle(el);
  return { text: (el.textContent || '').trim().slice(0, 40), outline: `${cs.outlineStyle} ${cs.outlineWidth}`, boxShadow: cs.boxShadow.slice(0, 60) };
});
report.focus.heroButton = heroBtn;
await d.screenshot({ path: `${OUT}/../../screenshots/parity/focus-cta.png`, clip: { x: 0, y: 0, width: 1440, height: 640 } });

// ---- 5. lowest contrast element at 881 ----
const contrast = async (pg) => pg.evaluate(() => {
  const lin = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const bgOf = (el) => {
    let n = el;
    while (n) {
      const c = getComputedStyle(n).backgroundColor;
      const m = c.match(/rgba?\([^)]*\)/);
      if (m && !/, 0\)$/.test(m[0]) && c !== 'transparent') return rgb(c);
      n = n.parentElement;
    }
    return [255, 255, 255];
  };
  const rows = [];
  for (const el of document.querySelectorAll('p, span, a, li, h1, h2, h3, h4, h5, label, button, small, strong, em, td, th, summary, figcaption, cite, blockquote')) {
    const text = (el.innerText || '').trim();
    if (!text || el.children.length > 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const l1 = lum(rgb(cs.color)), l2 = lum(bgOf(el));
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(cs.fontSize);
    const large = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700);
    rows.push({
      ratio: +ratio.toFixed(2), need: large ? 3 : 4.5, size: px,
      el: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''),
      color: cs.color, bg: bgOf(el).join(','), text: text.slice(0, 50),
    });
  }
  rows.sort((a, b) => a.ratio - b.ratio);
  return { lowest: rows.slice(0, 5), failures: rows.filter((r) => r.ratio < r.need).length, checked: rows.length };
});
report.contrast.w881 = await contrast(page);
report.contrast.w375 = await contrast(m);

await browser.close();
await writeFile('C:/Users/Cupiz/AppData/Local/hermes/cache/scratch/qa-parity.json', JSON.stringify(report, null, 2));

console.log('sections:');
for (const s of report.sections) console.log(` ${s.name.padEnd(18)} mock ${s.mockH}px  build ${s.buildH}px  diff ${s.diffPct}%  ${s.file} ${(s.bytes / 1024).toFixed(0)}KB`);
console.log('header@881:', JSON.stringify(report.header));
console.log('overflow375:', JSON.stringify(report.overflow));
console.log('focus:', JSON.stringify(report.focus.sequence.map((f) => f && `${f.tag} ${f.text} outline=${f.outline} vis=${f.visible}`)));
console.log('contrast881 lowest:', JSON.stringify(report.contrast.w881.lowest.slice(0, 3)));
console.log('contrast881 failures:', report.contrast.w881.failures, 'checked', report.contrast.w881.checked);
console.log('contrast375 lowest:', JSON.stringify(report.contrast.w375.lowest.slice(0, 2)));
console.log('contrast375 failures:', report.contrast.w375.failures);
