/**
 * ─────────────────────────────────────────────────────────────
 *  ABOUT ME — "THE FACE BEHIND GG VISUALZ."
 * ─────────────────────────────────────────────────────────────
 *  Write in first person ("I", "my"). Each list item is a paragraph.
 *  Empty sections ([] or '') are hidden automatically.
 *  Your name, portrait and service area live in site.ts.
 * ─────────────────────────────────────────────────────────────
 */
import type { EquipmentItem } from '../lib/types.ts'

export const about = {
  heading: 'THE FACE BEHIND GG VISUALZ.',

  /** Starter copy — edit freely. */
  intro:
    "I'm the photographer behind GG Visualz. My goal is to capture more than just the game — the intensity, the emotion, the celebrations, and the moments that make sports unforgettable.",

  /** How you got into photography. */
  background: [] as string[],

  /** Why sports — your passion for the game. */
  passion: [] as string[],

  /** How you approach shooting a game. */
  approach: [] as string[],

  /**
   * What working with you looks like. These starter steps describe how the
   * booking form works — edit them to match how you actually work.
   */
  expectations: [
    { title: 'Send a request', text: 'Tell me about the game, the team, or the athlete. It takes about a minute.' },
    { title: 'I confirm the details', text: "I'll reply personally to confirm availability and talk through what you're looking for." },
    { title: 'Game day', text: 'I focus on the action, the emotion, and the moments you will want to remember.' },
    { title: 'Your photos', text: "I'll edit and deliver your photos the way we agreed when confirming the booking." },
  ],

  /** Shown as a short pull quote. '' hides it. */
  quote: 'Your game. My lens.',
}

/**
 * PHOTOGRAPHY EQUIPMENT (optional — set showEquipment to false to hide)
 */
export const showEquipment = true

export const equipment: EquipmentItem[] = [
  { name: 'Sony Alpha a7 IV', category: 'Camera' },
  { name: 'Sony FE 100–400mm f/4.5–5.6 GM OSS', category: 'Lens' },
  { name: 'Sony FE 28–70mm f/3.5–5.6 OSS', category: 'Lens' },
]
