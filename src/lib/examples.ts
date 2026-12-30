/**
 * PREVIEW-ONLY placeholder content. These are NOT photographs and are never
 * shown to public visitors — they exist so you can see the layout before
 * adding real work. Real content always replaces them automatically.
 *
 * Placeholder src format:  "placeholder:<label>:<aspect ratio>"
 */
import type { Collection, FeaturedPhoto } from './types.ts'

const ph = (label: string, ratio: number) => `placeholder:${label}:${ratio}`

function makeCollection(
  id: string,
  title: string,
  sport: string,
  type: Collection['type'],
  ratios: number[],
  featured = false,
): Collection {
  const photos = ratios.map((r, i) => ({ src: ph(`${sport} ${String(i + 1).padStart(2, '0')}`, r), alt: 'Placeholder frame' }))
  return {
    id,
    title,
    sport,
    type,
    event: 'Example collection',
    teams: ['Team A', 'Team B'],
    date: '',
    venue: 'Venue name',
    cover: photos[0].src,
    photos,
    description: 'Example collection shown in preview mode only. Add your real collections in src/config/collections.ts.',
    featured,
    order: 1,
    bookService: type === 'tournament' ? 'tournament' : 'game',
    placeholder: true,
  }
}

export const exampleCollections: Collection[] = [
  makeCollection('example-soccer-game', 'Example Game', 'soccer', 'game', [1.5, 0.67, 1.5, 1.5, 0.8, 1.78, 0.67, 1.5, 1.5], true),
  makeCollection('example-basketball', 'Example Team', 'basketball', 'team', [0.67, 1.5, 1.5, 0.8, 1.5, 0.67]),
  makeCollection('example-tournament', 'Example Tournament', 'volleyball', 'tournament', [1.78, 1.5, 0.67, 1.5, 0.8]),
  makeCollection('example-portraits', 'Example Portraits', 'football', 'portraits', [0.67, 0.8, 0.67, 0.8]),
]

export const exampleFeatured: FeaturedPhoto[] = [
  { src: ph('Action', 1.5), alt: 'Placeholder', label: 'Action', collection: 'example-soccer-game' },
  { src: ph('Portrait', 0.67), alt: 'Placeholder', label: 'Portrait' },
  { src: ph('Stadium', 2.2), alt: 'Placeholder', label: 'Stadium' },
  { src: ph('Emotion', 0.8), alt: 'Placeholder', label: 'Emotion' },
  { src: ph('Celebration', 1.5), alt: 'Placeholder', label: 'Celebration' },
  { src: ph('Action', 1.5), alt: 'Placeholder', label: 'Action' },
  { src: ph('Detail', 0.67), alt: 'Placeholder', label: 'Detail' },
]

export const exampleHero = [{ src: ph('Hero action photo', 1.78), alt: 'Placeholder' }]
export const examplePortrait = ph('Your portrait', 0.8)
export const exampleSideline = [
  { src: ph('Sideline', 1.5), alt: 'Placeholder' },
  { src: ph('Behind the scenes', 0.8), alt: 'Placeholder' },
  { src: ph('On the field', 1.5), alt: 'Placeholder' },
]
