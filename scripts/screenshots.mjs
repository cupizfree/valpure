// Renders every route at desktop + mobile and saves PNGs to docs/screenshots/.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const OUT = new URL('../docs/screenshots/', import.meta.url).pathname.replace(/^\//, '');

const routes = [
  ['home', '/'],
  ['tentang', '/tentang'],
  ['layanan', '/layanan'],
  ['layanan-slimming', '/layanan/slimming'],
  ['layanan-contouring', '/layanan/contouring'],
  ['layanan-kulit', '/layanan/kulit'],
  ['layanan-hair-beauty', '/layanan/hair-beauty'],
  ['produk', '/produk'],
  ['tim', '/tim'],
  ['kontak', '/kontak'],
  ['reservasi', '/reservasi'],
];

const viewports = [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 375, height: 812 }],
];

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const failures = [];

for (const [vpName, viewport] of viewports) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const [name, path] of routes) {
    const res = await page.goto(BASE + path, { waitUntil: 'networkidle' });
    if (!res || res.status() !== 200) failures.push(`${vpName} ${path} -> ${res?.status()}`);
    await page.screenshot({ path: `${OUT}${name}-${vpName}.png`, fullPage: true });
    console.log(`saved ${name}-${vpName}.png  (${res?.status()})`);
  }
  await ctx.close();
}

// QA: 768 (tablet) has no screenshots, but must not overflow horizontally.
{
  const ctx = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  const page = await ctx.newPage();
  for (const [name, path] of routes) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) failures.push(`768 ${path} overflow ${over}px`);
    console.log(`768 ${path} overflow=${over}px`);
  }
  await ctx.close();
}

await browser.close();
console.log(failures.length ? `FAIL ${failures.join(', ')}` : 'all screenshots ok');
process.exit(failures.length ? 1 : 0);
