// Kontras WCAG 2.1 untuk teks yang benar-benar dirender, pada 881 dan 375.
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge' });

for (const width of [881, 375]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; });
  const res = await page.evaluate(() => {
    const lin = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
    const bgOf = (el) => {
      let n = el;
      while (n) {
        const c = getComputedStyle(n).backgroundColor;
        if (c && c !== 'transparent' && !/, 0\)$/.test(c)) return rgb(c);
        n = n.parentElement;
      }
      return [255, 255, 255];
    };
    const rows = [];
    for (const el of document.querySelectorAll('p, span, a, li, h1, h2, h3, blockquote, strong, label, button, summary')) {
      const text = (el.innerText || '').trim();
      if (!text || el.children.length > 0) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      // lewati teks di atas foto: latar sesungguhnya tidak bisa dibaca dari CSS
      if (el.closest('.hero__script, .about__story, .titem__chip, .band__badgetext')) continue;
      const l1 = lum(rgb(cs.color));
      const l2 = lum(bgOf(el));
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const px = parseFloat(cs.fontSize);
      const large = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700);
      rows.push({ ratio: +ratio.toFixed(2), need: large ? 3 : 4.5, size: px, el: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''), color: cs.color, bg: bgOf(el).join(','), text: text.slice(0, 44) });
    }
    rows.sort((a, b) => a.ratio - b.ratio);
    return { checked: rows.length, failures: rows.filter((r) => r.ratio < r.need), lowest: rows.slice(0, 6) };
  });
  console.log(`\n== ${width}px — ${res.checked} elemen teks, ${res.failures.length} gagal AA`);
  for (const f of res.failures) console.log(`  GAGAL ${f.ratio}:1 (butuh ${f.need}) ${f.el} ${f.color} di ${f.bg} — "${f.text}"`);
  for (const l of res.lowest.slice(0, 4)) console.log(`  terendah ${l.ratio}:1 ${l.el} "${l.text}"`);
  await page.close();
}

await browser.close();
