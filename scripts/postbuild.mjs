#!/usr/bin/env node
/**
 * Runs after `vite build`:
 *  - Writes a real HTML file for every page (dist/about/index.html, …) so
 *    page refreshes and shared links work on GitHub Pages (no 404s), each
 *    with its own title, description and social-preview tags.
 *  - Writes 404.html, sitemap.xml and robots.txt.
 *
 * Needs SITE_URL (set automatically by the GitHub Actions workflow) or
 * site.url in src/config/site.ts for absolute links.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { site } from '../src/config/site.ts'
import { collections } from '../src/config/collections.ts'
import { sports } from '../src/config/sports.ts'
import { about } from '../src/config/about.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const manifest = JSON.parse(await readFile(path.join(root, 'src/generated/image-manifest.json'), 'utf8'))

const siteUrl = (site.url || process.env.SITE_URL || '').replace(/\/+$/, '')
const abs = (p = '') => (siteUrl ? `${siteUrl}/${p.replace(/^\/+/, '')}` : `/${p.replace(/^\/+/, '')}`)
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const key = (src) => (src || '').replace(/^\/+/, '').replace(/^photos\//, '')
const shareOf = (src) => (manifest[key(src)] ? `${manifest[key(src)].base}-share.jpg` : null)
const sportLabel = (id) => sports.find((s) => s.id === id)?.label ?? id
const photoSrc = (p) => (typeof p === 'string' ? p : p.src)

const defaultImage = shareOf(site.seo.shareImage) || shareOf(site.hero.photos[0]?.src) || 'og-default.jpg'

const org = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.brand.name,
  url: abs(''),
  logo: abs('icon-512.png'),
  description: site.seo.description,
  ...(site.serviceArea ? { areaServed: site.serviceArea } : {}),
  ...(site.contact.email ? { email: site.contact.email } : {}),
  ...(site.photographer.name ? { founder: { '@type': 'Person', name: site.photographer.name, jobTitle: 'Sports Photographer' } } : {}),
  sameAs: Object.values(site.social).filter(Boolean),
}

const publishedCollections = collections.filter((c) => c.published !== false && c.photos.some((p) => manifest[key(photoSrc(p))]))

const routes = [
  { path: '', title: site.seo.title, description: site.seo.description, jsonld: [org, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.brand.name, url: abs('') }] },
  { path: 'portfolio', title: `Portfolio — ${site.brand.name}`, description: 'Browse GG Visualz sports photography by sport, game, team, and tournament.' },
  { path: 'about', title: `About Me — ${site.brand.name}`, description: `Meet the photographer behind GG Visualz. ${about.intro}`, image: shareOf(site.photographer.portrait) },
  {
    path: 'services',
    title: `Services — ${site.brand.name}`,
    description: 'Individual athlete, full game, team, tournament, portrait, and organization sports photography coverage from GG Visualz.',
  },
  { path: 'book', title: `Book a Shoot — ${site.brand.name}`, description: 'Request GG Visualz sports photography coverage. Takes about a minute — no account needed.' },
  { path: 'contact', title: `Contact — ${site.brand.name}`, description: 'Get in touch with GG Visualz sports photography.' },
  { path: 'privacy', title: `Privacy Policy — ${site.brand.name}`, description: 'How GG Visualz collects, uses, and protects your information.' },
  { path: 'terms', title: `Terms of Use — ${site.brand.name}`, description: 'Terms for using the GG Visualz website and its photographs.' },
  ...publishedCollections.map((c) => ({
    path: `portfolio/${c.id}`,
    title: `${c.title} — ${sportLabel(c.sport)} Photography — ${site.brand.name}`,
    description: c.description || `${sportLabel(c.sport)} photography from ${c.title}${c.teams?.length ? ` (${c.teams.join(' vs. ')})` : ''} by GG Visualz.`,
    image: shareOf(c.cover),
    lastmod: c.date,
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'ImageGallery',
        name: c.title,
        url: abs(`portfolio/${c.id}`),
        description: c.description || undefined,
        creator: { '@type': 'Organization', name: site.brand.name, url: abs('') },
        copyrightHolder: site.photographer.name || site.brand.name,
      },
    ],
  })),
]

const template = await readFile(path.join(dist, 'index.html'), 'utf8')

function render(route, { noindex = false } = {}) {
  const url = abs(route.path ? `${route.path}/` : '')
  const image = abs(route.image || defaultImage)
  const tags = [
    siteUrl && !noindex ? `<link rel="canonical" href="${esc(url)}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.brand.name)}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    siteUrl ? `<meta property="og:url" content="${esc(url)}" />` : '',
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(site.brand.name + ' — ' + site.brand.slogan)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    ...(route.jsonld || []).map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ]
    .filter(Boolean)
    .join('\n    ')
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(route.description)}" />`)
    .replace('<!--GG_SEO-->', tags)
  if (noindex) html = html.replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex" />')
  return html
}

for (const r of routes) {
  const dir = path.join(dist, r.path)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.html'), render(r))
}
await writeFile(path.join(dist, '404.html'), render({ path: '404', title: `Page not found — ${site.brand.name}`, description: site.seo.description }, { noindex: true }))

// sitemap.xml
const today = new Date().toISOString().slice(0, 10)
if (siteUrl) {
  const urls = routes
    .map((r) => `  <url><loc>${esc(abs(r.path ? `${r.path}/` : ''))}</loc><lastmod>${/^\d{4}-\d{2}-\d{2}$/.test(r.lastmod || '') ? r.lastmod : today}</lastmod></url>`)
    .join('\n')
  await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
}

// robots.txt
const aiBots = [
  'GPTBot',
  'ChatGPT-User',
  'CCBot',
  'Google-Extended',
  'anthropic-ai',
  'ClaudeBot',
  'Claude-Web',
  'PerplexityBot',
  'Bytespider',
  'Applebot-Extended',
  'meta-externalagent',
  'cohere-ai',
  'Diffbot',
  'ImagesiftBot',
  'Omgilibot',
  'Timpibot',
]
const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  ...(site.legal.blockAiCrawlers ? ['# Photographs on this site may not be used to train AI systems.', ...aiBots.flatMap((b) => [`User-agent: ${b}`, 'Disallow: /', ''])] : []),
  siteUrl ? `Sitemap: ${abs('sitemap.xml')}` : '',
].join('\n')
await writeFile(path.join(dist, 'robots.txt'), robots + '\n')

console.log(`Post-build: ${routes.length} pages, 404.html${siteUrl ? ', sitemap.xml' : ''}, robots.txt  (site URL: ${siteUrl || 'not set'})`)
