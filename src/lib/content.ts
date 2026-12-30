/**
 * Derived content: combines the config files, removes anything empty or
 * unpublished, and swaps in labelled placeholders only in preview mode.
 */
import { site } from '../config/site.ts'
import { collections as rawCollections } from '../config/collections.ts'
import { sports } from '../config/sports.ts'
import { services as rawServices } from '../config/services.ts'
import { faq as rawFaq } from '../config/faq.ts'
import { about } from '../config/about.ts'
import type { Collection, PhotoEntry } from './types.ts'
import { isPreview } from './preview.ts'
import { hasImage } from './images.ts'
import { exampleCollections, exampleFeatured, exampleHero, examplePortrait, exampleSideline } from './examples.ts'

export const sportLabel = (id: string) => sports.find((s) => s.id === id)?.label ?? id

export function normalizePhoto(p: PhotoEntry, c?: Collection): { src: string; alt: string; caption?: string } {
  if (typeof p === 'string') {
    return { src: p, alt: c ? `${sportLabel(c.sport)} photograph from ${c.title}` : 'Sports photograph by GG Visualz' }
  }
  return {
    src: p.src,
    alt: p.alt || (c ? `${sportLabel(c.sport)} photograph from ${c.title}` : 'Sports photograph by GG Visualz'),
    caption: p.caption || undefined,
  }
}

const realCollections = rawCollections
  .filter((c) => c.published !== false)
  .map((c) => ({ ...c, photos: c.photos.filter((p) => hasImage(normalizePhoto(p).src)) }))
  .filter((c) => c.photos.length > 0)

export const collections: Collection[] = (realCollections.length ? realCollections : isPreview ? exampleCollections : [])
  .slice()
  .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || (a.order ?? 999) - (b.order ?? 999) || (b.date ?? '').localeCompare(a.date ?? ''))

export const activeSports = sports.filter((s) => collections.some((c) => c.sport === s.id))

export const getCollection = (id: string) => collections.find((c) => c.id === id)

const realFeatured = site.featured.filter((f) => hasImage(f.src))
export const featured = realFeatured.length ? realFeatured : isPreview ? exampleFeatured : []

const realHero = site.hero.photos.filter((p) => hasImage(p.src))
export const heroPhotos = realHero.length ? realHero : isPreview ? exampleHero : []

export const portrait = hasImage(site.photographer.portrait) ? site.photographer.portrait : isPreview ? examplePortrait : ''

const realSideline = site.sidelinePhotos.filter((p) => hasImage(p.src))
export const sidelinePhotos = realSideline.length ? realSideline : isPreview ? exampleSideline : []

export const services = rawServices.filter((s) => s.enabled)
export const getService = (id?: string | null) => services.find((s) => s.id === id)

export const faq = rawFaq.filter((f) => f.answer.trim().length > 0)

export const socials = (
  [
    ['instagram', 'Instagram'],
    ['tiktok', 'TikTok'],
    ['facebook', 'Facebook'],
    ['youtube', 'YouTube'],
    ['x', 'X'],
    ['threads', 'Threads'],
  ] as const
)
  .map(([key, label]) => ({ key, label, url: site.social[key] }))
  .filter((s) => s.url.trim().length > 0)

const ejs = site.forms.emailjs
export const emailjsReady = [ejs.publicKey, ejs.serviceId, ejs.bookingTemplateId, ejs.contactTemplateId].every((v) => v.trim().length > 0)
export const formspreeReady = site.forms.formspreeId.trim().length > 0
export const formsReady = emailjsReady || formspreeReady

export const hasAboutDetail = about.background.length + about.passion.length + about.approach.length > 0

export const photographerCredit = site.photographer.name || site.brand.name
