import manifest from '../generated/image-manifest.json'
import { isPreview } from './preview.ts'

export interface ManifestEntry {
  w: number
  h: number
  base: string
  widths: number[]
  blur: string
}

const images = manifest as Record<string, ManifestEntry>

export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\/+/, '')}`

export type ResolvedImage =
  | { kind: 'photo'; ratio: number; src: string; srcSet: string; blur: string; full: string; share: string }
  | { kind: 'placeholder'; ratio: number; label: string; missing?: string }

/** Turn a photo path from the config into something renderable (or null when it should be hidden). */
export function resolveImage(src: string | undefined | null): ResolvedImage | null {
  if (!src) return null
  if (src.startsWith('placeholder:')) {
    if (!isPreview) return null
    const [, label, ratio] = src.split(':')
    return { kind: 'placeholder', label, ratio: Number(ratio) || 1.5 }
  }
  const key = src.replace(/^\/+/, '').replace(/^photos\//, '')
  const entry = images[key]
  if (!entry) {
    if (isPreview) return { kind: 'placeholder', label: 'Missing photo', ratio: 1.5, missing: key }
    return null
  }
  const largest = entry.widths[entry.widths.length - 1]
  return {
    kind: 'photo',
    ratio: entry.w / entry.h,
    src: asset(`${entry.base}-${entry.widths[Math.min(1, entry.widths.length - 1)]}.webp`),
    srcSet: entry.widths.map((w) => `${asset(`${entry.base}-${w}.webp`)} ${w}w`).join(', '),
    full: asset(`${entry.base}-${largest}.webp`),
    share: asset(`${entry.base}-share.jpg`),
    blur: entry.blur,
  }
}

export const hasImage = (src?: string | null) => resolveImage(src) !== null
