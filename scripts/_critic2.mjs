import { chromium } from 'playwright';

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1512, height: 950 }, colorScheme: 'light' });
const page = await ctx.newPage();
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
await page.addStyleTag({ content: '[data-reveal]{opacity:1!important;transform:none!important;}' });
await page.waitForTimeout(2000);

const r = await page.evaluate(() => {
  const out = {};
  const box = (sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { sel, x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height), pos: cs.position, top: cs.top }; };
  out.sidebar = box('.sidebar') || box('aside');
  out.asides = [...document.querySelectorAll('aside')].map(e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { cls: e.className.slice(0,60), x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height), pos: cs.position, top: cs.top }; });
  out.main = box('main') || box('#main');
  out.sections = ['#about','#research','#projects','#publications','#philosophy'].map(s => box(s));
  out.docH = document.documentElement.scrollHeight;
  // type scale sample
  const samp = {};
  const grab = (name, sel) => { const e = document.querySelector(sel); if (!e) return; const cs = getComputedStyle(e); samp[name] = `${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight} ${cs.fontFamily.split(',')[0]} ls=${cs.letterSpacing} color=${cs.color}`; };
  grab('h1-hero', '.hero-name');
  document.querySelectorAll('h2').forEach((e,i)=>{ const cs=getComputedStyle(e); samp['h2_'+i+'_'+e.textContent.trim().slice(0,14)] = `${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}`; });
  document.querySelectorAll('.paper-title').forEach((e,i)=>{ const cs=getComputedStyle(e); samp['paperTitle_'+i]=`${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}`; });
  out.type = samp;
  // measure main text column width
  const p = [...document.querySelectorAll('p')].filter(e=>e.textContent.length>120)[0];
  if (p) { const b=p.getBoundingClientRect(); const cs=getComputedStyle(p); out.measure = { w: Math.round(b.width), fs: cs.fontSize, approxCPL: Math.round(b.width / (parseFloat(cs.fontSize)*0.5)) }; }
  // figures
  out.figures = [...document.querySelectorAll('figure')].map(f=>{ const b=f.getBoundingClientRect(); const img=f.querySelector('img'); return { w: Math.round(b.width), imgW: img?img.naturalWidth:null, imgH: img?img.naturalHeight:null, cap: (f.querySelector('figcaption')?.textContent||'').trim().slice(0,30) }; });
  // repeated name
  out.nameOccurrences = [...document.querySelectorAll('*')].filter(e=>e.children.length===0 && /^Barsat$/.test(e.textContent.trim())).map(e=>{const cs=getComputedStyle(e);return cs.fontSize;});
  // nav count
  out.navs = [...document.querySelectorAll('nav')].map(n=>({cls:n.className.slice(0,50), links:n.querySelectorAll('a').length, w:Math.round(n.getBoundingClientRect().width)}));
  return out;
});
console.log(JSON.stringify(r, null, 1));

// sticky sidebar overflow check: scroll to research and measure sidebar bottom
await page.evaluate(() => document.querySelector('#research')?.scrollIntoView());
await page.waitForTimeout(500);
const sticky = await page.evaluate(() => {
  const els = [...document.querySelectorAll('*')].filter(e => getComputedStyle(e).position === 'sticky');
  return els.map(e => { const b = e.getBoundingClientRect(); return { cls: e.className.toString().slice(0,70), top: Math.round(b.top), bottom: Math.round(b.bottom), h: Math.round(b.height), vh: window.innerHeight, clipped: b.bottom > window.innerHeight }; });
});
console.log('STICKY', JSON.stringify(sticky, null, 1));
await browser.close();
