import { chromium } from 'playwright';
import fs from 'fs';

const OUT = '/tmp/pshots';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function shoot(path, name, width, height) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4302' + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const total = await page.evaluate(() => document.body.scrollHeight);
  // Scroll through in steps to trigger reveal-on-scroll
  for (let y = 0; y < total; y += Math.floor(height * 0.6)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(110);
  }
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);

  const steps = Math.ceil(total / height);
  const shots = [];
  for (let i = 0; i < Math.min(steps, 14); i++) {
    const y = i * height;
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(350);
    const f = `${OUT}/${name}-${String(i).padStart(2, '0')}.png`;
    await page.screenshot({ path: f });
    shots.push(f);
  }
  console.log(name, 'total height', total, 'shots', shots.length);
  await ctx.close();
}

await shoot('/', 'home', 1440, 900);
await shoot('/', 'home-mobile', 390, 844);
await browser.close();
