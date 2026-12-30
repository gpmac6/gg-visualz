#!/usr/bin/env node
/**
 * Removes ALL metadata (including GPS location) from the ORIGINAL photos in
 * /photos, in place. Run this on your computer before committing photos:
 *
 *   npm run photos:strip
 *
 * JPEGs are re-saved at very high quality (95) so there is no visible change.
 * Colour profiles are converted to sRGB.
 */
import { readdir, rename } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.join(root, 'photos')
sharp.cache(false)

async function walk(dir) {
  const out = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue
    const full = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...(await walk(full)))
    else if (/\.(jpe?g|png|webp)$/i.test(e.name)) out.push(full)
  }
  return out
}

let n = 0
for (const file of await walk(SRC)) {
  const meta = await sharp(file).metadata()
  if (!meta.exif && !meta.xmp && !meta.iptc) continue
  const tmp = file + '.tmp'
  const pipeline = sharp(file).rotate().toColorspace('srgb')
  if (/\.jpe?g$/i.test(file)) await pipeline.jpeg({ quality: 95, mozjpeg: true }).toFile(tmp)
  else if (/\.png$/i.test(file)) await pipeline.png().toFile(tmp)
  else await pipeline.webp({ quality: 95 }).toFile(tmp)
  await rename(tmp, file)
  n++
  console.log('  cleaned', path.relative(root, file))
}
console.log(`Done. ${n} file(s) cleaned.`)
