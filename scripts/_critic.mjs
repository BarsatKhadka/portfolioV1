import { chromium } from 'playwright';
import fs from 'fs';

const OUT = '/tmp/critic';
fs.mkdirSync(OUT, { recursive: true });

const CSS = `[data-reveal]{opacity:1!important;transform:none!important;}
*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;}`;

const sections = ['#about', '#research', '#projects', '#publications', '#philosophy'];

async function shoot(scheme) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 1512, height: 950 },
    colorScheme: scheme,
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: CSS });
  await page.waitForTimeout(2500);

  // hero / first screen
  await page.screenshot({ path: `${OUT}/${scheme}-01-hero.png` });

  // full page
  await page.screenshot({ path: `${OUT}/${scheme}-00-full.png`, fullPage: true });

  for (const sel of sections) {
    const name = sel.replace('#', '');
    const el = await page.$(sel);
    if (!el) { console.log(`MISSING ${scheme} ${sel}`); continue; }
    await el.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -40));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/${scheme}-sec-${name}.png` });
  }

  // footer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${scheme}-09-footer.png` });

  await browser.close();
}

async function mobile(scheme) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    colorScheme: scheme,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: CSS });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${OUT}/${scheme}-m-01-top.png` });
  await page.screenshot({ path: `${OUT}/${scheme}-m-00-full.png`, fullPage: true });
  for (const sel of ['#research', '#projects']) {
    const el = await page.$(sel);
    if (!el) continue;
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/${scheme}-m-sec-${sel.replace('#', '')}.png` });
  }
  // horizontal overflow check
  const over = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    offenders: [...document.querySelectorAll('*')]
      .filter(e => e.getBoundingClientRect().right > window.innerWidth + 1)
      .slice(0, 12)
      .map(e => e.tagName + '.' + (e.className?.toString?.().slice(0, 80) || '')),
  }));
  console.log(scheme, 'mobile overflow', JSON.stringify(over, null, 1));
  await browser.close();
}

for (const s of ['light', 'dark']) { await shoot(s); await mobile(s); }
console.log('done');
