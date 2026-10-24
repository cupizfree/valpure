// Diff boks tinta build vs PNG dengan jendela sempit (dari tabel parity-map),
// sisi build memakai union rect Range = tinta teks sebenarnya.
import { chromium } from 'playwright';
import sharp from 'sharp';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const MOCK = 'docs/mockups/mockup-homepage.png';
const BUILD = 'docs/screenshots/parity/home-881.png';
const W = 881;

// [nama, selector, mock window x0,x1,y0,y1, mode]
const regions = [
  ['hero_h1', '.hero h1', 80, 348, 104, 246, 'dark'],
  ['hero_lede', '.hero__lede', 80, 392, 252, 302, 'dark'],
  ['about_h2', '.about h2', 428, 700, 498, 558, 'dark'],
  ['about_p', '.about__p', 428, 695, 562, 616, 'dark'],
  ['treat_h2', '.treat h2', 38, 312, 692, 748, 'dark'],
  ['treat_side', '.treat__side p', 552, 852, 694, 724, 'dark'],
  ['band_h2', '.band h2', 38, 480, 1008, 1072, 'light'],
  ['band_p', '.band__p', 38, 478, 1076, 1124, 'light'],
  ['clinics_h2', '.clinics h2', 38, 340, 1228, 1280, 'dark'],
  ['testi_h2', '.testi h2', 38, 190, 1444, 1508, 'dark'],
  ['testi_p', '.testi__p', 38, 242, 1506, 1538, 'dark'],
  ['cta_h2', '.cta h2', 74, 420, 1586, 1614, 'dark'],
  ['cta_p', '.cta__copy p', 74, 560, 1612, 1630, 'dark'],
];

const mockImg = await sharp(MOCK).greyscale().raw().toBuffer({ resolveWithObject: true });
const buildImg = await sharp(BUILD).greyscale().raw().toBuffer({ resolveWithObject: true });

const median = (a) => { const s = Float64Array.from(a).sort(); return s[Math.floor(s.length / 2)]; };

function ink(img, x0, x1, y0, y1, mode) {
  const vals = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) vals.push(img.data[y * W + x]);
  const bg = median(vals);
  const thr = mode === 'light' ? bg + 30 : bg - 30;
  let minX = Infinity, maxX = -1, minY = Infinity, maxY = -1;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const v = img.data[y * W + x];
      if (mode === 'light' ? v > thr : v < thr) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: [minX, maxX + 1], y: [minY, maxY + 1], w: maxX - minX + 1, h: maxY - minY + 1 };
}

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const page = await browser.newPage({ viewport: { width: 881, height: 1000 }, deviceScaleFactor: 1 });
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.evaluate(async () => { await document.fonts.ready; });
await page.waitForTimeout(250);

console.log('region        build x,y,w,h         mock x,y,w,h          w ratio  h ratio  fs -> saran');
for (const [name, sel, mx0, mx1, my0, my1, mode] of regions) {
  const dom = await page.evaluate((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1);
    if (!rects.length) return null;
    const x0 = Math.min(...rects.map((r) => r.left));
    const x1 = Math.max(...rects.map((r) => r.right));
    const y0 = Math.min(...rects.map((r) => r.top + scrollY));
    const y1 = Math.max(...rects.map((r) => r.bottom + scrollY));
    return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0), fs: parseFloat(getComputedStyle(el).fontSize), lines: rects.length };
  }, sel);
  if (!dom) { console.log(name.padEnd(13), 'selector missing'); continue; }
  const pad = 5;
  const b = ink(buildImg, Math.max(0, dom.x - pad), Math.min(W, dom.x + dom.w + pad), Math.max(0, dom.y - pad), dom.y + dom.h + pad, mode);
  const m = ink(mockImg, mx0, mx1, my0, my1, mode);
  if (!b || !m) { console.log(name.padEnd(13), 'no ink', JSON.stringify({ b, m })); continue; }
  const r = m.w / b.w;
  console.log(
    name.padEnd(13),
    `${String(b.x[0]).padStart(3)} ${String(b.y[0]).padStart(4)} ${String(b.w).padStart(3)} ${String(b.h).padStart(2)}`.padEnd(21),
    `${String(m.x[0]).padStart(3)} ${String(m.y[0]).padStart(4)} ${String(m.w).padStart(3)} ${String(m.h).padStart(2)}`.padEnd(21),
    `${r.toFixed(3)}    ${(m.h / b.h).toFixed(3)}   ${dom.fs.toFixed(1)} -> ${(dom.fs * r).toFixed(1)}  (${dom.lines} baris)`
  );
}

await browser.close();
