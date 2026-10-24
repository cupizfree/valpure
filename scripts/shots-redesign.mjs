// Redesign proof shots: every route at 1440px, homepage section-by-section,
// plus overflow + keyboard-focus checks. Writes into docs/screenshots/redesign/.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

// astro preview binds ::1 only here, so 127.0.0.1 refuses — default to localhost.
const BASE = process.env.BASE_URL ?? 'http://localhost:4321';
const OUT = new URL('../docs/screenshots/redesign/', import.meta.url).pathname.replace(/^\//, '');

const routes = [
  ['home', '/'],
  ['tentang', '/tentang/'],
  ['layanan', '/layanan/'],
  ['layanan-slimming', '/layanan/slimming/'],
  ['layanan-contouring', '/layanan/contouring/'],
  ['layanan-kulit', '/layanan/kulit/'],
  ['layanan-hair-beauty', '/layanan/hair-beauty/'],
  ['produk', '/produk/'],
  ['cabang', '/cabang/'],
  ['artikel', '/artikel/'],
  ['artikel-treatment', '/artikel/treatment-yang-tersedia/'],
  ['artikel-produk', '/artikel/cek-produk-sebelum-beli/'],
  ['artikel-cabang', '/artikel/lima-cabang/'],
  ['tim', '/tim/'],
  ['kontak', '/kontak/'],
  ['reservasi', '/reservasi/'],
  ['404', '/404/'],
];

// Homepage sections in mockup order — these are the 9 blocks the board compared against.
const sections = [
  ['s1-header', 'header.hdr'],
  ['s2-hero', 'section.hero'],
  ['s3-about', 'section.about'],
  ['s4-treatments', '#treatments'],
  ['s5-skincare-band', '#skincare-band'],
  ['s6-clinics', '#clinics'],
  ['s7-testimonials', '#testimonials'],
  ['s8-cta', 'section.cta'],
  ['s9-footer', 'footer.ftr'],
];

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });
const failures = [];

// fullPage screenshots don't trigger lazy loading — and lazy images inside off-screen
// carousels never load at all. Force every <img> eager, then wait for decode.
const settle = async (page) => {
  await page.evaluate(async () => {
    document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
    // decode() is what actually forces the paint; onload alone left blanks.
    await Promise.all([...document.images].map((i) =>
      i.decode ? i.decode().catch(() => {}) : null));
  });
  await page.waitForTimeout(300);
};

// 1. full pages at 1440
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const [name, path] of routes) {
    const res = await page.goto(BASE + path, { waitUntil: 'networkidle' });
    if (!res || res.status() !== 200) failures.push(`1440 ${path} -> ${res?.status()}`);
    await settle(page);
    await page.screenshot({ path: `${OUT}${name}-1440.png`, fullPage: true });
    console.log(`saved ${name}-1440.png (${res?.status()})`);
  }

  // 2. homepage sections
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await settle(page);
  for (const [name, sel] of sections) {
    const el = page.locator(sel).first();
    if ((await el.count()) === 0) { failures.push(`section missing: ${sel}`); continue; }
    await el.screenshot({ path: `${OUT}home-${name}.png` });
    console.log(`saved home-${name}.png`);
  }
  await ctx.close();
}

// 3. mobile overflow at 375
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();
  for (const [name, path] of routes) {
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) failures.push(`375 overflow ${path} = ${over}px`);
    console.log(`375 ${path} overflow=${over}px`);
  }
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await settle(page);
  await page.screenshot({ path: `${OUT}home-375.png`, fullPage: true });
  await ctx.close();
}

// 4. keyboard focus must be visible on the first tab stops
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  const seen = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el) return null;
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || '').trim().slice(0, 28),
        outline: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor}`,
        shadow: cs.boxShadow.slice(0, 40),
      };
    });
    seen.push(info);
    if (!info || (info.outline.startsWith('none') && info.shadow === 'none')) {
      failures.push(`focus not visible on tab ${i + 1}: ${JSON.stringify(info)}`);
    }
  }
  console.log('focus ring samples:', JSON.stringify(seen.slice(0, 4)));
  await ctx.close();
}

await browser.close();
console.log(failures.length ? `FAIL\n  ${failures.join('\n  ')}` : 'all redesign shots ok');
process.exit(failures.length ? 1 : 0);
