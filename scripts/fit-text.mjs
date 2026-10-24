// Derive font-size + letter-spacing from a measured ink box.
//
// Input (argv[2], JSON array): {text, family, weight, cap?, width?}
//   cap   = measured cap height in mockup px (height of an uppercase letter)
//   width = measured ink width of the whole run in mockup px
// Output: size (solved from cap when given, else from width with LS=0),
//   widthAtSize, letterSpacing = (measured width - widthAtSize)/(len-1).
//
// Why cap first: letter-spacing inflates width but not cap height, so solving
// size from cap and spacing from the residual keeps the two separable.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const items = JSON.parse(process.argv[2]);
const fams = ['fraunces', 'inter', 'caveat'];
const css = fams.map(f => {
  const dir = `node_modules/@fontsource-variable/${f}/files`;
  const file = fs.readdirSync(dir)
    .filter(n => n.endsWith('.woff2') && n.includes('latin') && !n.includes('ext') && n.includes('wght-normal'))
    .sort()[0];
  const b64 = fs.readFileSync(path.resolve(dir, file)).toString('base64');
  return `@font-face{font-family:'${f}';src:url(data:font/woff2;base64,${b64}) format('woff2');font-weight:100 900;}`;
}).join('\n');

const exe = [
  process.env.LOCALAPPDATA + '/ms-playwright/chromium-1243/chrome-win/chrome.exe',
  process.env.LOCALAPPDATA + '/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe',
].find(p => fs.existsSync(p));
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage();
await page.setContent(`<style>${css}</style><canvas id="c" width="10" height="10"></canvas>`);
await page.evaluate(() => document.fonts.ready);

const out = await page.evaluate((items) => {
  const ctx = document.getElementById('c').getContext('2d');
  const ink = (text, family, weight, size) => {
    ctx.font = `${weight} ${size}px '${family}'`;
    const m = ctx.measureText(text);
    return { w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft, asc: m.actualBoundingBoxAscent };
  };
  const capOf = (family, weight, size) => {
    ctx.font = `${weight} ${size}px '${family}'`;
    return ctx.measureText('H').actualBoundingBoxAscent;
  };
  return items.map(it => {
    const fam = it.family, wt = it.weight ?? 400;
    let size;
    if (it.cap) {
      let lo = 2, hi = 400;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (capOf(fam, wt, mid) < it.cap) lo = mid; else hi = mid;
      }
      size = (lo + hi) / 2;
    } else {
      let lo = 2, hi = 400;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (ink(it.text, fam, wt, mid).w < it.width) lo = mid; else hi = mid;
      }
      size = (lo + hi) / 2;
    }
    const m = ink(it.text, fam, wt, size);
    const n = Math.max(1, it.text.length - 1);
    return {
      text: it.text, family: fam, weight: wt,
      cap: it.cap ?? null, width: it.width ?? null,
      size: Math.round(size * 100) / 100,
      capAtSize: Math.round(capOf(fam, wt, size) * 10) / 10,
      widthAtSize: Math.round(m.w * 10) / 10,
      letterSpacing: it.width ? Math.round((it.width - m.w) / n * 100) / 100 : null,
    };
  });
}, items);
for (const r of out) console.log(JSON.stringify(r));
await browser.close();
