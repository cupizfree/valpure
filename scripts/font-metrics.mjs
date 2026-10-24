// Calibrate ink ratios for the three installed families (Fraunces / Inter / Caveat).
// Why: the mockup PNG only gives pixel ink boxes. To turn a measured cap height
// into a font-size we need the same glyph rendered by the same font at a known
// size. This script renders calibration strings at 100px, screenshots them, and
// writes docs/mockups/measure/font-metrics.json with the measured ink boxes.
// Re-run: node scripts/font-metrics.mjs   (then python scripts/font-ink.py)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const outDir = 'docs/mockups/measure';
fs.mkdirSync(outDir, { recursive: true });

const fams = ['fraunces', 'inter', 'caveat'];
const css = fams.map(f => {
  const dir = `node_modules/@fontsource-variable/${f}/files`;
  const file = fs.readdirSync(dir)
    .filter(n => n.endsWith('.woff2') && n.includes('latin') && !n.includes('ext') && n.includes('wght-normal'))
    .sort()[0];
  // base64 data URL: file:// inside setContent() is blocked by Chromium's origin rules
  const b64 = fs.readFileSync(path.resolve(dir, file)).toString('base64');
  return `@font-face{font-family:'cal-${f}';src:url(data:font/woff2;base64,${b64}) format('woff2');font-weight:100 900;font-style:normal;}`;
}).join('\n');

const rows = [];
for (const f of fams) {
  rows.push(`<div class="row" style="font-family:'cal-${f}'"><span>H</span><span>C</span><span>d</span><span>x</span><span>o</span><span>y</span><span>4</span><span>Ag</span></div>`);
}
const html = `<!doctype html><meta charset="utf-8"><style>${css}
 html,body{margin:0;background:#fff}
 .row{font-size:100px;line-height:1.4;color:#000;white-space:nowrap;padding:0 20px}
 .row span{display:inline-block;margin-right:40px}
</style>${rows.join('')}`;

fs.writeFileSync(path.join(outDir, 'font-calibration.html'), html);

const exe = [
  process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win/chrome.exe',
  process.env.LOCALAPPDATA + '/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe',
].find(p => fs.existsSync(p));
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 600 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(outDir, 'font-calibration.png'), fullPage: true });
const boxes = await page.evaluate(() => [...document.querySelectorAll('.row span')].map(el => {
  const r = el.getBoundingClientRect();
  return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), t: el.textContent };
}));
fs.writeFileSync(path.join(outDir, 'font-calibration.json'), JSON.stringify(boxes, null, 1));
console.log('rows', boxes.length);
await browser.close();
