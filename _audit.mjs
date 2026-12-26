import { chromium } from 'playwright';
import fs from 'fs';

const OUT = '/tmp/audit';
fs.mkdirSync(OUT, { recursive: true });

async function reveal(page) {
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += 400) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(90);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
}

const browser = await chromium.launch();

async function shoot(path, width, theme, offsets, tag) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4301' + path, { waitUntil: 'networkidle' });
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
  await page.waitForTimeout(400);
  await reveal(page);
  for (const y of offsets) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${OUT}/${tag}-${width}-${theme}-${y}.png` });
  }
  await ctx.close();
}

// ---- measurements ----
async function measure(width, theme) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4301/', { waitUntil: 'networkidle' });
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
  await reveal(page);
  const data = await page.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { t: Math.round(b.top + window.scrollY), b: Math.round(b.bottom + window.scrollY), l: Math.round(b.left), r: Math.round(b.right), w: Math.round(b.width), h: Math.round(b.height) }; };
    const out = {};
    out.docW = document.documentElement.scrollWidth;
    out.winW = window.innerWidth;
    out.docH = document.documentElement.scrollHeight;
    // sections
    out.sections = [...document.querySelectorAll('main section, main > div')].map(s => ({ id: s.id || s.className.slice(0,40), ...r(s) }));
    // heading -> next content gaps
    out.heads = [...document.querySelectorAll('main h2')].map(h => ({ txt: h.textContent.trim(), ...r(h), fs: getComputedStyle(h).fontSize, lh: getComputedStyle(h).lineHeight }));
    // sidebar
    const sb = document.querySelector('.sidebar'); const sbi = document.querySelector('.sidebar-inner');
    out.sidebar = sb ? r(sb) : null; out.sidebarInner = sbi ? r(sbi) : null;
    if (sbi) { const cs = getComputedStyle(sbi); out.sidebarInnerCS = { pos: cs.position, maxH: cs.maxHeight, oflow: cs.overflow, h: sbi.scrollHeight }; }
    const mc = document.querySelector('.main-content'); out.main = mc ? r(mc) : null;
    // measure of prose
    out.prose = [...document.querySelectorAll('main p')].slice(0, 30).map(p => { const cs = getComputedStyle(p); return { txt: p.textContent.trim().slice(0, 36), w: Math.round(p.getBoundingClientRect().width), fs: cs.fontSize, lh: cs.lineHeight, color: cs.color }; });
    // papers
    out.papers = [...document.querySelectorAll('.paper')].map(p => ({ ...r(p), title: p.querySelector('.paper-title')?.textContent.trim().slice(0,30) }));
    // figures
    out.figures = [...document.querySelectorAll('main figure')].map(f => ({ ...r(f), cap: f.querySelector('figcaption')?.textContent.trim().slice(0,60) }));
    // news
    const news = document.querySelector('.news-list'); out.news = news ? r(news) : null;
    out.newsEntries = [...document.querySelectorAll('.news-entry')].map(n => ({ ...r(n) }));
    // hero
    const hero = document.querySelector('.hero'); out.hero = hero ? r(hero) : null;
    const h1 = document.querySelector('h1'); out.h1 = h1 ? { ...r(h1), fs: getComputedStyle(h1).fontSize } : null;
    // labels
    out.labels = [...document.querySelectorAll('.label')].map(l => { const cs = getComputedStyle(l); return { txt: l.textContent.trim().slice(0,30), fs: cs.fontSize, ff: cs.fontFamily.split(',')[0], ls: cs.letterSpacing, fvc: cs.fontVariantCaps, color: cs.color }; });
    // any horizontal overflow culprits
    out.overflow = [...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > window.innerWidth + 1 && getComputedStyle(e).position !== 'fixed').slice(0,10).map(e => ({ tag: e.tagName, cls: String(e.className).slice(0,50), r: Math.round(e.getBoundingClientRect().right) }));
    return out;
  });
  await ctx.close();
  return data;
}

const m1440 = await measure(1440, 'light');
fs.writeFileSync(`${OUT}/m1440.json`, JSON.stringify(m1440, null, 2));
const m1024 = await measure(1024, 'light');
fs.writeFileSync(`${OUT}/m1024.json`, JSON.stringify(m1024, null, 2));
const m390 = await measure(390, 'light');
fs.writeFileSync(`${OUT}/m390.json`, JSON.stringify(m390, null, 2));
const m768 = await measure(768, 'light');
fs.writeFileSync(`${OUT}/m768.json`, JSON.stringify(m768, null, 2));

// blog measurements
async function measureBlog(width, theme, slug) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4301/blogs/' + slug, { waitUntil: 'networkidle' });
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
  await reveal(page);
  const d = await page.evaluate(() => {
    const out = {};
    const ci = document.querySelector('.code-inline');
    if (ci) { const cs = getComputedStyle(ci); out.codeInline = { ff: cs.fontFamily, fs: cs.fontSize, txt: ci.textContent }; }
    const pre = document.querySelector('.code-block');
    if (pre) { const cs = getComputedStyle(pre); out.codeBlock = { ff: cs.fontFamily, fs: cs.fontSize, w: Math.round(pre.getBoundingClientRect().width), sw: pre.scrollWidth }; }
    out.prose = [...document.querySelectorAll('article p, main p')].slice(0,8).map(p => ({ w: Math.round(p.getBoundingClientRect().width), fs: getComputedStyle(p).fontSize, txt: p.textContent.trim().slice(0,40) }));
    out.h2 = [...document.querySelectorAll('h2')].map(h => { const cs = getComputedStyle(h); return { txt: h.textContent.trim().slice(0,30), fs: cs.fontSize, mt: cs.marginTop, mb: cs.marginBottom }; });
    out.docH = document.documentElement.scrollHeight;
    out.docW = document.documentElement.scrollWidth;
    out.winW = window.innerWidth;
    const main = document.querySelector('main') || document.querySelector('article');
    if (main) { const b = main.getBoundingClientRect(); out.main = { l: Math.round(b.left), w: Math.round(b.width) }; }
    return out;
  });
  await ctx.close();
  return d;
}
const blog = await measureBlog(1440, 'light', 'reverse-engineering-an-asic-from-its-layout');
fs.writeFileSync(`${OUT}/blog1440.json`, JSON.stringify(blog, null, 2));

console.log('docW/winW 390:', m390.docW, m390.winW, 'overflow:', JSON.stringify(m390.overflow));
console.log('docW/winW 768:', m768.docW, m768.winW, JSON.stringify(m768.overflow));
console.log('docW/winW 1024:', m1024.docW, m1024.winW, JSON.stringify(m1024.overflow));
console.log('codeInline ff:', JSON.stringify(blog.codeInline));
console.log('codeBlock:', JSON.stringify(blog.codeBlock));
console.log('blog main:', JSON.stringify(blog.main), 'prose widths', blog.prose.map(p=>p.w).join(','));
console.log('sidebarInnerCS 1440:', JSON.stringify(m1440.sidebarInnerCS), 'sidebar', JSON.stringify(m1440.sidebar));
console.log('main 1440:', JSON.stringify(m1440.main));
console.log('1024 sidebarInnerCS:', JSON.stringify(m1024.sidebarInnerCS), JSON.stringify(m1024.sidebar));

await browser.close();
