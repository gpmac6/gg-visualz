/**
 * GG VISUALZ — BRAND COLORS & FONTS
 * Change a hex code here and the whole website updates.
 */
export const theme = {
  colors: {
    /** Main background */
    black: '#101010',
    /** Panels, cards, alternate sections */
    charcoal: '#242424',
    /** Main text */
    white: '#F5F5F5',
    /** Accent — buttons, highlights, active states */
    accent: '#D8FA36',
    /** Secondary text (keep it light enough to read on black) */
    muted: '#A6A6A6',
  },
  fonts: {
    /**
     * Headline font. Barlow Condensed is bundled. To switch fonts, see
     * docs/MANAGING-CONTENT.md → "Change fonts".
     */
    display: "'Barlow Condensed', 'Arial Narrow', 'Helvetica Neue', sans-serif",
    /** Body text font (Inter is bundled). */
    body: "'Inter Variable', 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
  },
  /** Subtle film grain over the whole site (0 = off, 0.06 = subtle). */
  grain: 0.05,
}
