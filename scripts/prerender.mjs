// Render every route ahead of time and write the result to prerendered/.
//
// This drives a real browser, so it runs here and not on the deploy host —
// Vercel's build image has no Chromium, and making `npm run build` depend on
// one is what broke the deploy. The output is committed; vite.config.js reads
// it at build time and needs nothing but the files.
//
// Run `npm run prerender` after changing any content, then commit prerendered/.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { extname, join } from 'node:path';

const DIST = 'dist';
const OUT = 'prerendered';
const ORIGIN = 'https://www.barsat.dev';
const PORT = 4399;

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/research', name: 'research' },
  { path: '/projects', name: 'projects' },
  { path: '/writing', name: 'writing' },
  { path: '/philosophy', name: 'philosophy' },
  { path: '/blogs/reverse-engineering-an-asic-from-its-layout', name: 'blog-asic' },
  { path: '/blogs/why-traditional-rl-will-not-yield-agi', name: 'blog-rl' },
  { path: '/blogs/converting-netlist-to-vcd-and-vcd-to-saif', name: 'blog-vcd' },
];

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml',
  '.md': 'text/markdown',
};

const shell = await readFile(join(DIST, 'index.html'), 'utf8');

const server = createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  try {
    const file = url === '/' ? 'index.html' : url;
    const body = await readFile(join(DIST, file));
    // extname('/') is '', which served the shell as octet-stream and made the
    // browser download it instead of rendering it.
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'text/html' });
    res.end(body);
  } catch {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(shell);
  }
});
await new Promise((r) => server.listen(PORT, r));

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

// Nothing outside this machine: the analytics beacon 404s locally and the
// GitHub call is rate-limited, and waiting on either is what hangs the render.
await page.route('**://api.github.com/**', (r) =>
  r.fulfill({ status: 200, contentType: 'application/json', body: '{"stargazers_count":173,"forks_count":12}' })
);
await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());

for (const route of ROUTES) {
  await page.goto(`http://localhost:${PORT}${route.path}`, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load').catch(() => {});
  await page.waitForTimeout(700);
  // settle the reveal observers so nothing is captured at opacity 0
  await page.evaluate(() => {
    document.documentElement.classList.remove('reveal-ready');
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  });
  await page.waitForTimeout(400);

  const captured = await page.evaluate(() => {
    const head = document.head;
    const pick = (sel, attr) => head.querySelector(sel)?.getAttribute(attr) || null;
    const main = document.querySelector('main') || document.body;
    const md = [];
    for (const el of main.querySelectorAll('h1, h2, h3, p, li, pre')) {
      if (el.tagName !== 'PRE' && el.closest('pre')) continue;
      const t = (el.innerText || '').replace(/\s+/g, ' ').trim();
      if (!t) continue;
      if (el.tagName === 'H1') md.push(`# ${t}`);
      else if (el.tagName === 'H2') md.push(`## ${t}`);
      else if (el.tagName === 'H3') md.push(`### ${t}`);
      else if (el.tagName === 'PRE') md.push('```\n' + el.innerText.trim() + '\n```');
      else if (el.tagName === 'LI') md.push(`- ${t}`);
      else md.push(t);
    }
    return {
      root: document.getElementById('root').innerHTML,
      title: document.title,
      description: pick('meta[name="description"]', 'content'),
      ogTitle: pick('meta[property="og:title"]', 'content'),
      ogDescription: pick('meta[property="og:description"]', 'content'),
      ogType: pick('meta[property="og:type"]', 'content'),
      jsonld: [...head.querySelectorAll('script[type="application/ld+json"][data-generated]')].map((n) => n.textContent),
      // Per-page tags with no slot in the shell: the Highwire citation set
      // Google Scholar indexes on, written from what the page actually shows.
      head: [...head.querySelectorAll('meta[data-generated="citation"]')].map((n) => n.outerHTML),
      markdown: md.join('\n\n'),
    };
  });

  const canonical = ORIGIN + (route.path === '/' ? '/' : route.path);
  const payload = { path: route.path, canonical, ...captured };
  if (!route.path.startsWith('/blogs/')) delete payload.markdown;
  else payload.markdown = `<!-- ${canonical} -->\n\n${captured.markdown}\n`;


  // A share card per route, set in the page's own type on the page's own
  // ground. One static og.jpg meant all eight pages previewed identically in
  // a chat or a timeline — the preview said nothing about which page it was.
  const ogTitle = captured.title.replace(/ · Barsat Khadka$/, '');
  const card = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await card.goto(`http://localhost:${PORT}/`, { waitUntil: 'domcontentloaded' });
  await card.evaluate(({ title, sub }) => {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.body.innerHTML = `
      <div style="position:fixed;inset:0;background:var(--bg);padding:84px 96px;
                  display:flex;flex-direction:column;justify-content:space-between;box-sizing:border-box">
        <div style="font:500 13px/1 'Archivo',sans-serif;letter-spacing:.14em;
                    text-transform:uppercase;color:var(--accent)">barsat.dev</div>
        <div>
          <div style="font:600 ${title.length > 46 ? 58 : 72}px/1.08 'Source Serif 4',serif;
                      letter-spacing:-.025em;color:var(--text);max-width:960px">${title}</div>
          <div style="margin-top:28px;font:400 24px/1.4 'Source Serif 4',serif;color:var(--faint)">${sub}</div>
        </div>
        <div style="font:600 22px/1 'Source Serif 4',serif;color:var(--text)">
          Barsat Khadka <span style="font-family:'Noto Serif Devanagari',serif;font-weight:400;
          font-size:15px;color:var(--gilt);margin-left:10px">बर्सत खड्का</span></div>
      </div>`;
  }, { title: ogTitle, sub: clamp(captured.description || '', 116) });
  await card.waitForTimeout(500);
  await mkdir('public/og', { recursive: true });
  await card.screenshot({ path: `public/og/${route.name}.jpg`, type: 'jpeg', quality: 88 });
  await card.close();
  payload.ogImage = `${ORIGIN}/og/${route.name}.jpg`;

  await writeFile(join(OUT, `${route.name}.json`), JSON.stringify(payload, null, 1));

  const chars = captured.root.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length;
  console.log(`  ${route.path.padEnd(52)} ${String(chars).padStart(6)} chars · ${captured.jsonld.length} ld+json · ${captured.head.length} citation tags`);
}

await browser.close();
server.close();
console.log(`\n  wrote ${ROUTES.length} pages to ${OUT}/ — commit it; the deploy build reads it without a browser.`);

// Cut on a word, not mid-syllable: a share card that ends "circuit discovery
// for" reads as broken rather than abbreviated.
function clamp(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
}
