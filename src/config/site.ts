/**
 * ─────────────────────────────────────────────────────────────
 *  GG VISUALZ — MAIN WEBSITE SETTINGS
 * ─────────────────────────────────────────────────────────────
 *  Edit the text between the quotes. Leave a value as '' (empty)
 *  and the website automatically hides it.
 *
 *  Photos are paths inside the /photos folder, e.g.
 *  'featured/hero-01.jpg'. See docs/MANAGING-CONTENT.md.
 * ─────────────────────────────────────────────────────────────
 */
import type { FeaturedPhoto } from '../lib/types.ts'

export const site = {
  brand: {
    name: 'GG Visualz',
    display: 'GG VISUALZ',
    slogan: 'BEYOND THE GAME.',
    secondarySlogan: 'Every play. Every emotion. Every moment.',
    /**
     * Official logo: put your logo file in /public/branding/ and write its
     * file name here, e.g. 'branding/official-logo.svg'.
     * Leave '' to use the temporary GG Visualz wordmark.
     */
    officialLogo: '',
  },

  /**
   * Full website address. Leave '' while using GitHub Pages — it's filled in
   * automatically. Set it once you connect a custom domain, e.g.
   * 'https://www.ggvisualz.com'
   */
  url: '',

  photographer: {
    /** Your name as you want it shown, e.g. 'Alex Smith'. '' hides it. */
    name: '',
    /** Professional photo of you (path inside /photos), e.g. 'about/portrait.jpg' */
    portrait: '',
    portraitAlt: 'The photographer behind GG Visualz',
  },

  /** General area you cover, e.g. 'Greater Boston, MA'. Used on the site and for local search. */
  serviceArea: '',

  contact: {
    /** Public email shown on the Contact page. '' hides it. Consider a dedicated brand email. */
    email: 'theggvisualz@gmail.com',
    /** Public phone number. '' hides it. */
    phone: '',
  },

  /**
   * How the booking + contact forms reach your inbox.
   *
   * EmailJS (https://www.emailjs.com) sends the branded emails designed in /email-templates.
   * Its *public* key is made to be used in websites, so it's safe here. Never paste the
   * EmailJS *private* key, or any password, into this file.
   *
   * Formspree (https://formspree.io) is the backup: if EmailJS is down or out of quota,
   * the form is sent through Formspree instead (plain-style email, same inbox).
   * Paste ONLY the form ID: endpoint https://formspree.io/f/xyzabcd  →  formspreeId: 'xyzabcd'
   */
  forms: {
    emailjs: {
      publicKey: 'qI5IGnoNodYra-3zl',
      serviceId: 'service_e3npcly',
      bookingTemplateId: 'template_dvg98wx',
      contactTemplateId: 'template_ojiwkgf',
    },
    formspreeId: 'meaknbay',
  },

  /** Social links. Paste full URLs. Empty ones are hidden. */
  social: {
    instagram: '',
    tiktok: '',
    facebook: '',
    youtube: '',
    x: '',
    threads: '',
  },
  /** Your public handle, e.g. '@ggvisualz' — used for photo credit requests. */
  socialHandle: '',

  hero: {
    label: 'SPORTS PHOTOGRAPHY',
    headline: 'BEYOND THE GAME.',
    supporting: 'Capturing the intensity, emotion, and unforgettable moments of sports.',
    primaryCta: 'BOOK A SHOOT',
    secondaryCta: 'EXPLORE MY WORK',
    /**
     * Hero background photo(s). One photo = still image. Two or more = slow
     * cinematic slideshow. Use your strongest action shots (landscape works best).
     */
    photos: [] as { src: string; alt: string }[],
  },

  /**
   * The camera lens in the homepage scroll section. Scrolling flies into its glass and opens onto
   * your first featured photo. To use a different lens image, see scripts/build-lens.mjs.
   */
  lens: {
    src: 'media/lens-632.webp',
    srcSet: 'media/lens-632.webp 632w, media/lens-948.webp 948w',
    /** Radius of the front glass as a fraction of the image width; the photo opens out of this circle. */
    glassRadius: 0.19,
  },

  /** Photos for the "THROUGH MY LENS." section on the homepage (6–10 is ideal). */
  featured: [] as FeaturedPhoto[],

  /** Behind-the-scenes photos of you working (paths inside /photos). */
  sidelinePhotos: [] as { src: string; alt: string }[],

  seo: {
    title: 'GG Visualz — Sports Photography',
    description:
      'GG Visualz is a sports photography brand capturing the action, emotion, and unforgettable moments of the game. Book game, athlete, team, and tournament coverage.',
    /** Image shown when your site is shared (path inside /photos). '' uses the branded card. */
    shareImage: '',
  },

  legal: {
    /** Legal name of the person or business that runs GG Visualz (for the privacy policy). */
    operatorName: '',
    /** U.S. state whose laws govern the Terms of Use, e.g. 'Massachusetts'. */
    governingState: '',
    /** Update this date whenever you change the privacy policy or terms. */
    lastUpdated: '2026-12-30',
    /** Ask AI companies not to crawl your photos (robots.txt). Recommended. */
    blockAiCrawlers: true,
  },
}

export type Site = typeof site
