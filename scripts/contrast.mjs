import { chromium } from 'playwright';

const routes = ['/', '/tentang/', '/layanan/', '/layanan/slimming/', '/layanan/contouring/', '/produk/', '/tim/', '/reservasi/', '/kontak/', '/cabang/', '/artikel/', '/artikel/lima-cabang/'];
const b = await chromium.launch({ channel: 'msedge' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
let bad = 0;

for (const r of routes) {
  await p.goto(`http://localhost:4321${r}`, { waitUntil: 'networkidle' });
  const fails = await p.evaluate(() => {
    const lin = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const rgb = (s) => (s.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
    const bgOf = (el) => {
      let n = el;
      while (n) {
        const c = getComputedStyle(n).backgroundColor;
        const a = c.match(/rgba?\([^)]*\)/);
        if (a && !/, 0\)$/.test(a[0]) && c !== 'transparent') return rgb(c);
        n = n.parentElement;
      }
      return [255, 255, 255];
    };
    const out = [];
    for (const el of document.querySelectorAll('p, span, a, li, h1, h2, h3, h4, label, button, small, strong, em')) {
      const text = el.textContent?.trim();
      if (!text || el.children.length > 0) continue;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      const fg = rgb(cs.color);
      const bg = bgOf(el);
      const l1 = lum(fg), l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const px = parseFloat(cs.fontSize);
      const bold = +cs.fontWeight >= 700;
      const large = px >= 24 || (px >= 18.66 && bold);
      const need = large ? 3 : 4.5;
      if (ratio < need) out.push(`${el.tagName.toLowerCase()}.${el.className || '-'} ${ratio.toFixed(2)}<${need} "${text.slice(0, 30)}"`);
    }
    return out;
  });
  if (fails.length) { bad += fails.length; console.log(`${r} FAIL ${fails.length}`); fails.slice(0, 5).forEach((f) => console.log('   ' + f)); }
  else console.log(`${r} ok`);
}
await b.close();
console.log(bad ? `TOTAL CONTRAST FAILURES: ${bad}` : 'TOTAL CONTRAST FAILURES: 0');
process.exit(bad ? 1 : 0);
