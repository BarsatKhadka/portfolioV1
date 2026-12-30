import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, existsSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'

// Bake the prerendered pages into the build.
//
// The site is a client-rendered SPA, so a plain build ships an empty #root:
// eight characters of text for anything that does not run JavaScript, which is
// most of the crawlers that now sit between a reader and a page. The pages are
// rendered ahead of time by `npm run prerender` — which drives a real browser —
// and committed under prerendered/. This plugin only reads those files, so the
// deploy build needs no browser and runs anywhere.
//
// If prerendered/ is missing or stale the build still succeeds; it just ships
// the SPA, and says so.
function prerendered() {
  const DIR = 'prerendered'
  const load = () => {
    if (process.env.PRERENDER_CAPTURE || !existsSync(DIR)) return []
    return readdirSync(DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(readFileSync(join(DIR, f), 'utf8')))
  }

  let pages = []
  let shell = null // the untouched index.html, before the home page is baked in

  return {
    name: 'prerendered',
    apply: 'build',
    buildStart() {
      pages = load()
      if (!pages.length && !process.env.PRERENDER_CAPTURE) {
        this.warn('no prerendered/ pages found — shipping the SPA shell. Run `npm run prerender`.')
      }
    },
    transformIndexHtml(html) {
      // Keep the empty shell: the per-route files below bake into this, not
      // into the home page's output. Trying to strip the home content back out
      // with a regex cannot work — #root holds nested divs, so a non-greedy
      // match closes on the wrong one and the essay ships the home page.
      shell = html
      const home = pages.find((p) => p.path === '/')
      return home ? bake(html, home) : html
    },
    closeBundle() {
      for (const page of pages) {
        if (page.path === '/' || !shell) continue
        const html = bake(shell, page)
        const slug = page.path.replace(/^\/|\/$/g, '')
        for (const rel of [`${slug}/index.html`, `${slug}.html`]) {
          const out = join('dist', rel)
          mkdirSync(dirname(out), { recursive: true })
          writeFileSync(out, html)
        }
        if (page.markdown) writeFileSync(join('dist', `${slug}.md`), page.markdown)
      }
      if (!pages.length) return

      // Generated here rather than kept by hand in public/, so they cannot
      // drift from what is actually published.
      const ORIGIN = 'https://www.barsat.dev'
      const today = new Date().toISOString().slice(0, 10)
      const essays = pages.filter((p) => p.path.startsWith('/blogs/'))
      const xml = (s) =>
        String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

      // A feed. Writing with no feed is writing with one discovery channel
      // missing: aggregators, readers and several crawlers look for it first.
      const entries = essays
        .map(
          (p) => `  <entry>
    <title>${xml(p.title.replace(/ · Barsat Khadka$/, ''))}</title>
    <link href="${p.canonical}" />
    <id>${p.canonical}</id>
    <updated>${today}T00:00:00Z</updated>
    <summary>${xml(p.description || '')}</summary>
    <author><name>Barsat Khadka</name><uri>${ORIGIN}/</uri></author>
  </entry>`
        )
        .join('\n')
      writeFileSync(
        'dist/feed.xml',
        `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Barsat Khadka</title>
  <subtitle>Essays and technical notes on machine learning for chip design, EDA, and interpretability.</subtitle>
  <link href="${ORIGIN}/feed.xml" rel="self" />
  <link href="${ORIGIN}/" />
  <id>${ORIGIN}/</id>
  <updated>${today}T00:00:00Z</updated>
  <author><name>Barsat Khadka</name><uri>${ORIGIN}/</uri></author>
${entries}
</feed>
`
      )

      // The sitemap follows the routes that exist, with a real lastmod.
      const urls = pages
        .map(
          (p) => `  <url>
    <loc>${p.canonical}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.path === '/' ? 'weekly' : 'yearly'}</changefreq>
    <priority>${p.path === '/' ? '1.0' : '0.8'}</priority>
  </url>`
        )
        .join('\n')
      writeFileSync(
        'dist/sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
      )

      // llms-full.txt: the whole corpus in one file, for a retriever that
      // would rather take one fetch than five.
      const summary = existsSync('public/llms.txt') ? readFileSync('public/llms.txt', 'utf8') : ''
      writeFileSync(
        'dist/llms-full.txt',
        [summary, ...essays.map((p) => (p.markdown || '').replace(/^<!--.*-->\n\n/, ''))].join('\n\n---\n\n')
      )

      console.log(`  prerendered ${pages.length} pages · feed.xml · sitemap.xml · llms-full.txt`)
    },
  }
}

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function bake(html, page) {
  let out = html
    .replace(/<div id="root"><\/div>/, `<div id="root">${page.root}</div>`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${page.canonical}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${page.canonical}$2`)

  const metas = [
    ['name', 'description', page.description],
    ['property', 'og:image', page.ogImage],
    ['name', 'twitter:image', page.ogImage],
    ['property', 'og:title', page.ogTitle],
    ['property', 'og:description', page.ogDescription],
    ['property', 'og:type', page.ogType],
  ]
  for (const [attr, key, value] of metas) {
    if (!value) continue
    const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
    out = re.test(out) ? out.replace(re, `$1${esc(value)}$2`) : out
  }

  // Per-page tags the shell has no slot for, plus the runtime-built entity
  // graph, which is generated from the same arrays the page renders and so
  // would otherwise never reach the file.
  const extra = [
    ...(page.head || []),
    ...(page.jsonld || []).map(
      (j) => `<script type="application/ld+json" data-generated="research">${j}</script>`
    ),
  ]
  if (extra.length) out = out.replace('</head>', `    ${extra.join('\n    ')}\n  </head>`)
  return out
}

export default defineConfig({
  plugins: [react(), prerendered()],
})
