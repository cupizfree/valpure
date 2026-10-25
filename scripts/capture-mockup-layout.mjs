import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4420';
const OUT = '.scratch';
const OVERLAY_SELECTORS = [
  '.hdr__brand', '.hdr__nav > ul > li > a', '.hdr__right > a', '.hdr__right > span',
  '.hero__eyebrow', '.hero h1', '.hero__lede', '.hero__pill', '.hero__explore',
  '.hero__script', '.hero__strip > li', '.about__story', '.band__eyebrow',
  '.band h2', '.band__p', '.band__pill', '.band__badges > li', '.titem__chip',
];
const SECTIONS = [
  ['about', '.about', 457, 661], ['treat', '.treat', 661, 961],
  ['clinics', '.clinics', 1197, 1411], ['testi', '.testi', 1411, 1579],
  ['cta', '.cta', 1579, 1642], ['footer', '.ftr', 1642, 1786],
];
const SURFACES = ['.about__storyplay', '.tcard__arrow', '.ccard__arrow', '.clinics__next', '.ftr__form'];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 881, height: 1000 }, deviceScaleFactor: 1 });
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
  await Promise.all([...document.images].map((i) => i.decode?.().catch(() => {})));
  await document.fonts.ready;
});

const slots = await page.evaluate(() => {
  const rect = (r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height });
  const imgs = [...document.querySelectorAll('main img, header img, footer img')].map((img, idx) => ({
    idx, src: img.getAttribute('src'), alt: img.getAttribute('alt'), ...rect(img.getBoundingClientRect()),
  }));
  return { imgs };
});

const overlays = await page.evaluate((selectors) => selectors.flatMap((sel) => [...document.querySelectorAll(sel)].map((el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const box = (r) => ({ x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height });
  return {
    sel, ...box(el.getBoundingClientRect()),
    rangeRects: [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5).map(box),
  };
})), OVERLAY_SELECTORS);

const plates = await page.evaluate(({ sections, surfaces }) => sections.map(([name, sel, y0, y1]) => {
  const root = document.querySelector(sel);
  const rects = [];
  const describe = (el) => {
    let value = el.tagName.toLowerCase();
    if (el.className && typeof el.className === 'string') value += '.' + el.className.trim().split(/\s+/).join('.');
    return value;
  };
  const add = (el, kind, full = false) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const source = full ? [el.getBoundingClientRect()] : [...range.getClientRects()];
    for (const r of source) {
      if (r.width <= 0 || r.height <= 0) continue;
      rects.push({ sel: describe(el), kind, text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 70), x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height });
    }
  };
  for (const el of root.querySelectorAll('*')) {
    if (el.matches('img,svg,input,button')) { add(el, el.tagName.toLowerCase(), true); continue; }
    if (surfaces.some((s) => el.matches(s))) { add(el, 'surface', true); continue; }
    const direct = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!direct) continue;
    const bg = getComputedStyle(el).backgroundColor;
    const opaque = bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg);
    add(el, opaque ? 'surface' : 'text', opaque && !el.matches('.tcard,.ccard,.titem'));
  }
  return { name, y0, y1, rects };
}), { sections: SECTIONS, surfaces: SURFACES });

await writeFile(`${OUT}/slots.json`, JSON.stringify(slots, null, 2));
await writeFile(`${OUT}/overlays.json`, JSON.stringify(overlays, null, 2));
await writeFile(`${OUT}/plate-overlays.json`, JSON.stringify(plates, null, 2));
console.log(`captured ${slots.imgs.length} slots, ${overlays.length} overlays, ${plates.length} plates from ${BASE}`);
await browser.close();
