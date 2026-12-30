/**
 * Cuts the camera-lens image used by the home page's "through the lens" scroll section
 * out of its white background, and exports transparent WebP copies.
 *
 *   npm run lens
 *
 * Source:  design/lens-source.png  (front-on lens on a plain background)
 * Output:  public/media/lens-{632,948}.webp
 *
 * To swap in a different lens image, replace the source file and update the CIRCLE
 * and PUPIL numbers below (pixel positions in the source image), then run the script.
 * The component reads the pupil position from src/config/site.ts → lens.
 */
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

const SRC = 'design/lens-source.png'
const OUT = 'public/media'
// Outer edge of the lens barrel in the source image (center x, center y, radius), in px.
const CIRCLE = { cx: 193, cy: 156.5, r: 157 }
// Inset of the cut line so no white fringe survives the anti-aliased edge.
const INSET = 1.5

const size = Math.ceil(CIRCLE.r * 2) + 2
const half = size / 2
const PAD = 40
const left = Math.round(CIRCLE.cx + PAD - half)
const top = Math.round(CIRCLE.cy + PAD - half)
const c = { x: CIRCLE.cx + PAD - left, y: CIRCLE.cy + PAD - top }
const r = CIRCLE.r - INSET

const meta = await sharp(SRC).metadata()
// Pad the source with transparency (the lens touches the top edge), then crop a square centered on the lens.
const padded = await sharp(SRC)
  .ensureAlpha()
  .extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer()
const placed = await sharp(padded).extract({ left, top, width: size, height: size }).png().toBuffer()

// Circular alpha mask with a ~1px feathered edge.
const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
     <defs><radialGradient id="g" cx="${c.x}" cy="${c.y}" r="${r + 0.6}" gradientUnits="userSpaceOnUse">
       <stop offset="${((r - 0.6) / (r + 0.6)).toFixed(4)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
     </radialGradient></defs>
     <rect width="100%" height="100%" fill="url(#g)"/>
   </svg>`,
)
const cut = await sharp(placed).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()

mkdirSync(OUT, { recursive: true })
for (const scale of [2, 3]) {
  const w = size * scale
  await sharp(cut)
    .resize(w, w, { kernel: 'lanczos3' })
    .sharpen({ sigma: 0.6 })
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(`${OUT}/lens-${w}.webp`)
  console.log(`✓ ${OUT}/lens-${w}.webp`)
}
console.log(`source ${meta.width}×${meta.height}; lens center in output = (${(c.x / size).toFixed(4)}, ${(c.y / size).toFixed(4)})`)
