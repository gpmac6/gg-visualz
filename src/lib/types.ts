/**
 * Shared shapes for the website's content.
 * You normally never need to edit this file — edit the files in src/config/ instead.
 */

/** A photo is either a path (relative to the /photos folder) or an object with extra details. */
export type PhotoEntry =
  | string
  | {
      /** Path inside the /photos folder, e.g. "soccer/2026-09-12-home-opener/001.jpg" */
      src: string
      /** Describe what's in the photo for screen readers and search engines. */
      alt?: string
      /** Optional caption shown in the full-screen viewer. */
      caption?: string
    }

export interface Sport {
  /** Short id used in links and in collections, e.g. "soccer". Lowercase, no spaces. */
  id: string
  /** The name visitors see, e.g. "Soccer". */
  label: string
}

export type CollectionType = 'game' | 'team' | 'tournament' | 'portraits' | 'event' | 'project'

export interface Collection {
  /** Unique id used in the shareable link: /portfolio/<id>. Lowercase letters, numbers and dashes only. */
  id: string
  title: string
  /** Must match an id in src/config/sports.ts */
  sport: string
  type?: CollectionType
  /** Event or game name, e.g. "Spring Showcase" */
  event?: string
  /** Team names, e.g. ["Home Team", "Away Team"] */
  teams?: string[]
  /** YYYY-MM-DD */
  date?: string
  venue?: string
  /** Cover photo (path inside /photos). */
  cover: string
  photos: PhotoEntry[]
  description?: string
  /** Featured collections appear first on the Portfolio page. */
  featured?: boolean
  /** Lower numbers show first. */
  order?: number
  /** Set to false to hide this collection without deleting it. */
  published?: boolean
  /** Service id used by the "Book similar coverage" button (see src/config/services.ts). */
  bookService?: string
  /** INTERNAL: marks example placeholder content (never set this yourself). */
  placeholder?: boolean
}

export interface Service {
  id: string
  /** Set to false to hide the service everywhere (including the booking form). */
  enabled: boolean
  title: string
  /** One line used in lists and the booking form. */
  short: string
  description: string
  /** Representative photo (path inside /photos). Leave '' for none. */
  photo?: string
  /** e.g. "Starting at $___". Leave '' to hide. */
  startingPrice?: string
  /** e.g. "Full game". Leave '' to hide. */
  duration?: string
  /** e.g. ["Edited gallery"]. Leave [] to hide. */
  deliverables?: string[]
  /** Which extra questions the booking form asks for this service. */
  form: 'athlete' | 'game' | 'team' | 'tournament' | 'portraits' | 'organization' | 'custom'
}

export interface FaqItem {
  question: string
  /** Leave '' and the question stays hidden until you write the answer. */
  answer: string
}

export interface EquipmentItem {
  name: string
  category: 'Camera' | 'Lens' | 'Lighting' | 'Accessory' | 'Other'
  note?: string
}

export interface FeaturedPhoto {
  /** Path inside /photos */
  src: string
  alt: string
  /** Optional: link this photo to a collection id. */
  collection?: string
  /** Optional small label, e.g. "Soccer" */
  label?: string
}
