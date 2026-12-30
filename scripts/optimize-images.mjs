#!/usr/bin/env node
/**
 * GG Visualz image pipeline
 * ─────────────────────────
 * Reads every JPG / PNG / WebP / TIFF / HEIC-exported JPEG in /photos and writes
 * web-ready versions to /public/photography:
 *
 *   <name>-480.webp, -960.webp, -1600.webp, -2400.webp   (responsive sizes)
 *   <name>-share.jpg                                      (1200px, for social previews)
 *
 * All metadata (EXIF, GPS location, camera serial numbers) is removed from the
 * web versions. Colour is converted to sRGB. Originals are never published.
 *
 * Also writes src/generated/image-manifest.json (sizes + tiny blur previews).
 * Unchanged photos are skipped, so re-runs are fast.
 */
import { readdir, stat, mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import exifReader from 'exif-reader'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(root, 'photos')
const OUT = path.join(root, 'public', 'photography')
const MANIFEST = path.join(root, 'src', 'generated', 'image-manifest.json')
const WIDTHS = [480, 960, 1600, 2400]
const EXT = /\.(jpe?g|png|webp|tiff?|avif)$/i
const RAW = /\.(cr2|cr3|nef|arw|raf|orf|rw2|dng|psd)$/i

sharp.cache(false)

async function walk(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await walk(full)))
    else out.push(full)
  }
  return out
}

const toKey = (file) => path.relative(SRC, file).split(path.sep).join('/')
const toBase = (key) => 'photography/' + key.replace(EXT, '').replace(/[^a-zA-Z0-9/_-]+/g, '-').toLowerCase()

async function main() {
  const started = Date.now()
  const files = await walk(SRC)
  const raws = files.filter((f) => RAW.test(f))
  for (const r of raws) {
    console.warn(`::warning file=photos/${toKey(r)}::RAW/PSD files are never published. Export a JPEG instead and remove this file from the repository.`)
  }
  const photos = files.filter((f) => EXT.test(f))

  let previous = {}
  try {
    previous = JSON.parse(await readFile(MANIFEST, 'utf8'))
  } catch {}

  const manifest = {}
  let processed = 0
  let gpsWarnings = 0

  for (const file of photos) {
    const key = toKey(file)
    const base = toBase(key)
    const outDir = path.join(root, 'public', path.dirname(base))
    const name = path.basename(base)
    const srcStat = await stat(file)
    const prev = previous[key]
    const marker = path.join(outDir, `${name}-share.jpg`)

    if (prev && prev.mtime === Math.round(srcStat.mtimeMs) && existsSync(marker)) {
      manifest[key] = prev
      continue
    }

    const img = sharp(file, { failOn: 'none' }).rotate() // apply camera orientation
    const meta = await img.metadata()

    if (meta.exif) {
      try {
        const exif = exifReader(meta.exif)
        if (exif?.GPSInfo && Object.keys(exif.GPSInfo).length > 0) {
          gpsWarnings++
          console.warn(
            `::warning file=photos/${key}::This original contains GPS location data. The website copy is cleaned automatically, but the original in the repository is public. Run "npm run photos:strip" or re-export with location removed.`,
          )
        }
      } catch {}
    }

    // Dimensions after EXIF rotation
    const rotated = (meta.orientation ?? 1) >= 5
    const w = rotated ? meta.height : meta.width
    const h = rotated ? meta.width : meta.height
    if (!w || !h) {
      console.warn(`Skipping unreadable image: photos/${key}`)
      continue
    }

    await mkdir(outDir, { recursive: true })
    const widths = WIDTHS.filter((x) => x < w)
    if (widths.length === 0 || widths[widths.length - 1] < w) widths.push(Math.min(w, 2400))
    const uniqueWidths = [...new Set(widths.filter((x) => x <= 2400))].sort((a, b) => a - b)

    for (const width of uniqueWidths) {
      await sharp(file, { failOn: 'none' })
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .toColorspace('srgb')
        .webp({ quality: width <= 960 ? 80 : 84, effort: 5, smartSubsample: true })
        .toFile(path.join(outDir, `${name}-${width}.webp`)) // metadata is stripped by default
    }

    await sharp(file, { failOn: 'none' })
      .rotate()
      .resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' })
      .toColorspace('srgb')
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(marker)

    const blurBuf = await sharp(file, { failOn: 'none' }).rotate().resize({ width: 24 }).webp({ quality: 40 }).toBuffer()

    manifest[key] = {
      w,
      h,
      base,
      widths: uniqueWidths,
      blur: `data:image/webp;base64,${blurBuf.toString('base64')}`,
      mtime: Math.round(srcStat.mtimeMs),
    }
    processed++
    console.log(`  ✓ ${key}  (${w}×${h})`)
  }

  // Remove web copies of photos that were deleted from /photos
  for (const [key, entry] of Object.entries(previous)) {
    if (!manifest[key] && entry?.base) {
      for (const wd of entry.widths ?? []) await rm(path.join(root, 'public', `${entry.base}-${wd}.webp`), { force: true })
      await rm(path.join(root, 'public', `${entry.base}-share.jpg`), { force: true })
      console.log(`  – removed web copies of ${key}`)
    }
  }

  await mkdir(path.dirname(MANIFEST), { recursive: true })
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 0))
  const total = Object.keys(manifest).length
  console.log(
    `Images: ${total} total, ${processed} optimized${gpsWarnings ? `, ${gpsWarnings} with GPS in the original` : ''} (${((Date.now() - started) / 1000).toFixed(1)}s)`,
  )
  if (!existsSync(OUT)) await mkdir(OUT, { recursive: true })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
