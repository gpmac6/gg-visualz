/**
 * ─────────────────────────────────────────────────────────────
 *  PORTFOLIO COLLECTIONS (games, teams, tournaments, projects)
 * ─────────────────────────────────────────────────────────────
 *  1. Upload photos to a folder inside /photos, e.g.
 *       photos/soccer/2026-09-12-home-opener/001.jpg
 *  2. Copy the template below, remove the // marks, and fill it in.
 *  3. Commit. The site rebuilds automatically in a few minutes.
 *
 *  Only add photos you have the right to publish. Never add private
 *  client galleries. Full guide: docs/MANAGING-CONTENT.md
 * ─────────────────────────────────────────────────────────────
 *
 *  TEMPLATE — copy everything between the dashed lines:
 *  ---------------------------------------------------------
 *  {
 *    id: '2026-09-12-home-opener',          // used in the link: /portfolio/2026-09-12-home-opener
 *    title: 'Home Opener',
 *    sport: 'soccer',                        // must match an id in sports.ts
 *    type: 'game',                           // game | team | tournament | portraits | event | project
 *    event: 'Regular Season',
 *    teams: ['Home Team', 'Away Team'],
 *    date: '2026-09-12',
 *    venue: 'Stadium Name',
 *    cover: 'soccer/2026-09-12-home-opener/001.jpg',
 *    photos: [
 *      { src: 'soccer/2026-09-12-home-opener/001.jpg', alt: 'Striker shoots past a defender', caption: '' },
 *      'soccer/2026-09-12-home-opener/002.jpg',  // short form (alt text auto-generated)
 *    ],
 *    description: '',
 *    featured: true,
 *    order: 1,
 *    bookService: 'game',                     // service for the "Book similar coverage" button
 *  },
 *  ---------------------------------------------------------
 */
import type { Collection } from '../lib/types.ts'

export const collections: Collection[] = [
  // Paste your collections here.
]
