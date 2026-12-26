import { chromium } from 'playwright';
import fs from 'fs';
const OUT = '/tmp/audit';
fs.mkdirSync(OUT, { recursive: true });
async function reveal(page) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 400) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(80); }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
}
const browser = await chromium.launch();
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const j of jobs) {
  const ctx = await browser.newContext({ viewport: { width: j.w, height: j.h || 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4301' + j.path, { waitUntil: 'networkidle' });
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), j.theme);
  await page.waitForTimeout(300);
  await reveal(page);
  for (const y of j.offsets) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${OUT}/${j.tag}-${j.w}-${j.theme}-${y}.png` });
  }
  await ctx.close();
}
await browser.close();
console.log('done');
