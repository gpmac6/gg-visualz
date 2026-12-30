/**
 * SPORTS CATEGORIES
 * A sport only appears in the Portfolio filters once it has at least one
 * published collection. To add a new sport, add a line below and create a
 * matching folder in /photos.
 */
import type { Sport } from '../lib/types.ts'

export const sports: Sport[] = [
  { id: 'soccer', label: 'Soccer' },
  { id: 'football', label: 'Football' },
  { id: 'basketball', label: 'Basketball' },
  { id: 'baseball', label: 'Baseball' },
  { id: 'hockey', label: 'Hockey' },
  { id: 'lacrosse', label: 'Lacrosse' },
  { id: 'volleyball', label: 'Volleyball' },
  { id: 'track-and-field', label: 'Track & Field' },
  { id: 'other', label: 'Other Sports' },
]
