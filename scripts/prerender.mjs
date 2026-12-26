// Bake the rendered HTML into each route's file.
//
// This is a Vite SPA, so a build ships <div id="root"></div> and nothing else:
// eight characters of text for anything that does not run JavaScript. Google
// renders JS; most of the crawlers that now sit between a reader and a page —
// GPTBot, ClaudeBot, PerplexityBot, Bingbot's AI fetchers — largely do not. To
// them the site was blank.
//
// So after `vite build` we serve dist, visit each route in a real browser, and
// write the rendered markup back into the file. React re-renders over it on
// load, so the behaviour is unchanged; a crawler that reads the raw response
// now gets the whole page. Each route also gets its own <title>, description
// and canonical baked in, which the SPA was only setting at runtime.
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, dirname } from 'node:path';

const DIST = 'dist';
const ORIGIN = 'https://barsatkhadka.com';
const PORT = 4399;

const ROUTES = [
  { path: '/', file: 'index.html' },
  { path: '/blogs/reverse-engineering-an-asic-from-its-layout', file: 'blogs/reverse-engineering-an-asic-from-its-layout/index.html' },
  { path: '/blogs/why-traditional-rl-will-not-yield-agi', file: 'blogs/why-traditional-rl-will-not-yield-agi/index.html' },
  { path: '/blogs/converting-netlist-to-vcd-and-vcd-to-saif', file: 'blogs/converting-netlist-to-vcd-and-vcd-to-saif/index.html' },
];

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
  '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml',
};

const shell = await readFile(join(DIST, 'index.html'), 'utf8');

const server = createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = join(DIST, url === '/' ? 'index.html' : url);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    // SPA fallback, so client routes resolve to the shell
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end(shell);
  }
});
await new Promise((r) => server.listen(PORT, r));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
// The build is what a crawler reads, so it is baked in the light theme: an
// un-themed document is the one a reader without our localStorage would be
// served, and the pre-paint script flips it before anything is shown.
await page.addInitScript(() => {
  try { localStorage.setItem('theme', 'light'); } catch { /* private mode */ }
});

for (const route of ROUTES) {
  await page.goto(`http://localhost:${PORT}${route.path}`, { waitUntil: 'networkidle' });
  // let the reveal observers settle so nothing is baked at opacity 0
  await page.evaluate(() => {
    document.documentElement.classList.remove('reveal-ready');
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible'));
  });
  await page.waitForTimeout(400);

  const baked = await page.evaluate(() => {
    const head = document.head;
    const pick = (sel, attr) => head.querySelector(sel)?.getAttribute(attr) || null;
    return {
      root: document.getElementById('root').innerHTML,
      title: document.title,
      description: pick('meta[name="description"]', 'content'),
      canonical: pick('link[rel="canonical"]', 'href'),
      ogTitle: pick('meta[property="og:title"]', 'content'),
      ogDescription: pick('meta[property="og:description"]', 'content'),
      ogType: pick('meta[property="og:type"]', 'content'),
      // The papers' ScholarlyArticle graph is injected at runtime from the
      // same array the page renders, so it has to be baked in too or a crawler
      // reading the raw file would see the Person block and no publications.
      jsonld: [...head.querySelectorAll('script[type="application/ld+json"][data-generated]')]
        .map((n) => n.textContent),
    };
  });

  const canonical = ORIGIN + (route.path === '/' ? '/' : route.path);
  let html = shell
    .replace(/<div id="root"><\/div>/, `<div id="root">${baked.root}</div>`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(baked.title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${canonical}$2`);

  if (baked.description) html = html.replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(baked.description)}$2`);
  if (baked.ogTitle) html = html.replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(baked.ogTitle)}$2`);
  if (baked.ogDescription) html = html.replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(baked.ogDescription)}$2`);
  if (baked.ogType) html = html.replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${esc(baked.ogType)}$2`);
  html = html.replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${canonical}$2`);

  if (baked.jsonld.length) {
    const blocks = baked.jsonld
      .map((j) => `    <script type="application/ld+json" data-generated="research">${j}</script>`)
      .join('\n');
    html = html.replace('</head>', `${blocks}\n  </head>`);
  }

  // Written twice: as <slug>/index.html for a host that resolves directories,
  // and as <slug>.html for one that serves clean URLs. Whichever the host
  // prefers, the crawler gets the baked page rather than the SPA fallback.
  for (const rel of [route.file, route.file.replace(/\/index\.html$/, '.html')]) {
    const out = join(DIST, rel);
    if (!existsSync(dirname(out))) await mkdir(dirname(out), { recursive: true });
    await writeFile(out, html);
  }

  const text = baked.root.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  console.log(`  ${route.path.padEnd(52)} ${String(text.length).padStart(6)} chars of text`);
}

await browser.close();
server.close();

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
