#!/usr/bin/env node
/**
 * Generates the TEMPORARY GG Visualz wordmark, monogram, favicon, app icons and
 * default social-share card from the bundled Barlow Condensed font.
 *
 *   npm run brand
 *
 * Outputs (committed to the repo):
 *   public/branding/*.svg          wordmark + monogram, light & dark variations
 *   public/branding/email-wordmark.png   PNG wordmark for the notification emails
 *   public/favicon.svg, public/icon-*.png, public/apple-touch-icon.png
 *   public/og-default.jpg          1200×630 share card
 *   src/components/brand/brandPaths.ts   path data used by the <Logo> component
 *
 * Colours come from src/config/theme.ts. Re-run after changing brand colours.
 * To use an official logo instead, see docs/MANAGING-CONTENT.md → "Replace the logo".
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'
import { decompress } from 'wawoff2'
import sharp from 'sharp'
import { theme } from '../src/config/theme.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const C = theme.colors
const fontFile = (w, s = 'normal') =>
  path.join(root, `node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-${w}-${s}.woff2`)

async function loadFont(w, s) {
  const buf = await decompress(await readFile(fontFile(w, s)))
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength))
}

const heavy = await loadFont(800, 'italic')
const bold = await loadFont(700, 'normal')

const SIZE = 100
const r = (n) => Math.round(n * 100) / 100

function text(font, str, x, y, size = SIZE, letterSpacing = 0) {
  const p = font.getPath(str, x, y, size, { letterSpacing: letterSpacing / size })
  return { d: p.toPathData(2), box: p.getBoundingBox(), adv: font.getAdvanceWidth(str, size, { letterSpacing: letterSpacing / size }) }
}

// Italic slant of Barlow Condensed Italic ≈ 12°
const SLANT = Math.tan((12 * Math.PI) / 180)
function slash(x, top, bottom, width) {
  // Parallelogram leaning with the italics
  const dx = (bottom - top) * SLANT
  return `M${r(x + dx)} ${r(top)}H${r(x + dx + width)}L${r(x + width)} ${r(bottom)}H${r(x)}Z`
}

/* ── Wordmark: GG / VISUALZ ─────────────────────────────── */
const base = 100
const gg = text(heavy, 'GG', 0, base, SIZE, -2)
const capTop = gg.box.y1
const gap = 10
const slashW = 9
const slashX = gg.box.x2 + gap - 4
const accent = slash(slashX, capTop, base, slashW)
const vis = text(heavy, 'VISUALZ', slashX + slashW + gap + 9, base, SIZE, 1)
const wmBox = { x1: Math.min(gg.box.x1, 0), y1: capTop, x2: vis.box.x2, y2: base }
const pad = 2
const wmView = `${r(wmBox.x1 - pad)} ${r(wmBox.y1 - pad)} ${r(wmBox.x2 - wmBox.x1 + pad * 2)} ${r(wmBox.y2 - wmBox.y1 + pad * 2)}`

/* ── Monogram: GG with accent bar ───────────────────────── */
const mg = text(heavy, 'GG', 0, base, SIZE, -4)
const barH = 9
const bar = slash(mg.box.x1 - 2, base + 8, base + 8 + barH, (mg.box.x2 - mg.box.x1) * 0.42)
const mgBox = { x1: mg.box.x1 - 4, y1: mg.box.y1, x2: mg.box.x2 + 2, y2: base + 8 + barH }
const mgW = mgBox.x2 - mgBox.x1
const mgH = mgBox.y2 - mgBox.y1
const mgView = `${r(mgBox.x1 - pad)} ${r(mgBox.y1 - pad)} ${r(mgW + pad * 2)} ${r(mgH + pad * 2)}`

const svg = (view, inner, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="${label}"><title>${label}</title>${inner}</svg>\n`

const wordmarkSvg = (ink, acc) =>
  svg(wmView, `<path fill="${ink}" d="${gg.d}"/><path fill="${acc}" d="${accent}"/><path fill="${ink}" d="${vis.d}"/>`, 'GG Visualz')
const monogramSvg = (ink, acc) => svg(mgView, `<path fill="${ink}" d="${mg.d}"/><path fill="${acc}" d="${bar}"/>`, 'GG Visualz')

const DARK_ACCENT = '#4F6400' // accent tuned for light backgrounds (contrast)

await mkdir(path.join(root, 'public/branding'), { recursive: true })
const files = {
  'public/branding/gg-visualz-wordmark-light.svg': wordmarkSvg(C.white, C.accent),
  'public/branding/gg-visualz-wordmark-dark.svg': wordmarkSvg(C.black, DARK_ACCENT),
  'public/branding/gg-monogram-light.svg': monogramSvg(C.white, C.accent),
  'public/branding/gg-monogram-dark.svg': monogramSvg(C.black, DARK_ACCENT),
}

/* ── Favicon / app icons (square, black field) ───────────── */
function iconSvg(sizePx, inset = 0.18) {
  const s = Math.max(mgW, mgH) / (1 - inset * 2)
  const ox = mgBox.x1 - (s - mgW) / 2
  const oy = mgBox.y1 - (s - mgH) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${sizePx}" height="${sizePx}" viewBox="${r(ox)} ${r(oy)} ${r(s)} ${r(s)}"><rect x="${r(ox)}" y="${r(oy)}" width="${r(s)}" height="${r(s)}" fill="${C.black}"/><path fill="${C.white}" d="${mg.d}"/><path fill="${C.accent}" d="${bar}"/></svg>\n`
}
files['public/favicon.svg'] = iconSvg(64, 0.14)

for (const [rel, content] of Object.entries(files)) await writeFile(path.join(root, rel), content)

for (const [name, px, inset] of [
  ['public/icon-192.png', 192, 0.2],
  ['public/icon-512.png', 512, 0.2],
  ['public/apple-touch-icon.png', 180, 0.2],
]) {
  await sharp(Buffer.from(iconSvg(px, inset))).png().toFile(path.join(root, name))
}

/* ── Default share card 1200×630 ─────────────────────────── */
{
  const W = 1200,
    H = 630
  const big = 200
  const head = text(heavy, 'BEYOND THE GAME', 0, 0, big, 0)
  const headW = head.box.x2 - head.box.x1
  const scale = Math.min(1, (W - 160) / (headW + 60))
  const hx = 80
  const hy = 430
  const headPath = text(heavy, 'BEYOND THE GAME', hx, hy, big * scale, 0)
  const dot = slash(headPath.box.x2 + 10, hy - 30 * scale, hy, 30 * scale)
  const label = text(bold, 'SPORTS PHOTOGRAPHY', hx + 34, 178, 30, 6)
  const sub = text(bold, 'EVERY PLAY. EVERY EMOTION. EVERY MOMENT.', hx, 520, 30, 3)
  const wmScale = 0.42
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="g" cx="78%" cy="20%" r="80%"><stop offset="0" stop-color="${C.charcoal}"/><stop offset="1" stop-color="${C.black}"/></radialGradient>
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0"/></filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" filter="url(#n)"/>
  <rect x="80" y="156" width="18" height="18" fill="${C.accent}"/>
  <path fill="${C.muted}" d="${label.d}"/>
  <path fill="${C.white}" d="${headPath.d}"/>
  <path fill="${C.accent}" d="${dot}"/>
  <path fill="${C.muted}" d="${sub.d}"/>
  <g transform="translate(${W - 80 - (wmBox.x2 - wmBox.x1) * wmScale} 70) scale(${wmScale}) translate(${-wmBox.x1} ${-wmBox.y1})"><path fill="${C.white}" d="${gg.d}"/><path fill="${C.accent}" d="${accent}"/><path fill="${C.white}" d="${vis.d}"/></g>
  <rect x="0" y="${H - 8}" width="${W}" height="8" fill="${C.accent}"/>
</svg>`
  await writeFile(path.join(root, 'public/branding/og-default.svg'), og)
  await sharp(Buffer.from(og)).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(root, 'public/og-default.jpg'))
}

/* ── Path data for the React <Logo> component ────────────── */
await mkdir(path.join(root, 'src/components/brand'), { recursive: true })
await writeFile(
  path.join(root, 'src/components/brand/brandPaths.ts'),
  `// AUTO-GENERATED by scripts/build-brand.mjs — do not edit by hand.\n` +
    `export const wordmark = ${JSON.stringify({ viewBox: wmView, gg: gg.d, accent, visualz: vis.d })}\n` +
    `export const monogram = ${JSON.stringify({ viewBox: mgView, gg: mg.d, accent: bar })}\n`,
)

await writeFile(
  path.join(root, 'public/site.webmanifest'),
  JSON.stringify(
    {
      name: 'GG Visualz',
      short_name: 'GG Visualz',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: C.black,
      background_color: C.black,
      display: 'standalone',
      start_url: '.',
    },
    null,
    2,
  ),
)
// PNG wordmark for emails (most email apps, Gmail included, don't show SVG images).
await sharp(Buffer.from(wordmarkSvg(C.white, C.accent)), { density: 600 })
  .resize({ width: 480 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(root, 'public/branding/email-wordmark.png'))

console.log('Brand assets generated.')
