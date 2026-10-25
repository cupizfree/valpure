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

await writeFile(`${OUT}/slots.json`, JSON.stringify(slots, null, 2));
await writeFile(`${OUT}/overlays.json`, JSON.stringify(overlays, null, 2));
console.log(`captured ${slots.imgs.length} slots and ${overlays.length} overlays from ${BASE}`);
await browser.close();
