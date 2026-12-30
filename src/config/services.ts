/**
 * ─────────────────────────────────────────────────────────────
 *  PHOTOGRAPHY SERVICES — "YOUR GAME. MY LENS."
 * ─────────────────────────────────────────────────────────────
 *  enabled: false        → hides the service everywhere
 *  startingPrice: ''     → hides the price (e.g. 'Starting at $150')
 *  duration: ''          → hides the duration (e.g. 'Full game')
 *  deliverables: []      → hides the list (e.g. ['Edited online gallery'])
 *  photo: ''             → path inside /photos for the service image
 *
 *  Only list prices and deliverables you actually offer.
 *  Reorder services by moving the blocks up or down.
 * ─────────────────────────────────────────────────────────────
 */
import type { Service } from '../lib/types.ts'

export const services: Service[] = [
  {
    id: 'athlete',
    enabled: true,
    title: 'Individual Athlete Coverage',
    short: 'Your athlete, start to finish.',
    description:
      'Photography focused on one athlete throughout a game or competition — the effort, the big plays, and the moments in between.',
    photo: '',
    startingPrice: '',
    duration: '',
    deliverables: [],
    form: 'athlete',
  },
  {
    id: 'game',
    enabled: true,
    title: 'Full Game Coverage',
    short: 'The whole story of the game.',
    description:
      'Photography capturing the action, atmosphere, emotion, and key moments of an entire sporting event.',
    photo: '',
    startingPrice: '',
    duration: '',
    deliverables: [],
    form: 'game',
  },
  {
    id: 'team',
    enabled: true,
    title: 'Team Coverage',
    short: 'Every player. One team.',
    description:
      'Photography focused on an entire team, including action photographs and the team moments that matter.',
    photo: '',
    startingPrice: '',
    duration: '',
    deliverables: [],
    form: 'team',
  },
  {
    id: 'tournament',
    enabled: true,
    title: 'Tournament Coverage',
    short: 'Multi-game events, covered.',
    description: 'Photography for tournaments, competitions, and multi-game sporting events.',
    photo: '',
    startingPrice: '',
    duration: '',
    deliverables: [],
    form: 'tournament',
  },
  {
    id: 'portraits',
    enabled: true,
    title: 'Athlete Portraits',
    short: 'Media day. Branding. Signature shots.',
    description: 'Creative sports portraits, media-day photography, and athlete branding photographs.',
    photo: '',
    startingPrice: '',
    duration: '',
    deliverables: [],
    form: 'portraits',
  },
  {
    id: 'organization',
    enabled: true,
    title: 'School & Organization Coverage',
    short: 'For schools, clubs, and leagues.',
    description: 'Photography for schools, clubs, leagues, and athletic organizations.',
    photo: '',
    startingPrice: '',
    duration: '',
    deliverables: [],
    form: 'organization',
  },
  {
    id: 'custom',
    enabled: true,
    title: 'Custom Request',
    short: "Something else in mind? Let's talk.",
    description: 'Have a different sports-related photography idea? Tell me about it.',
    photo: '',
    startingPrice: '',
    duration: '',
    deliverables: [],
    form: 'custom',
  },
]
