# GG VISUALZ — Beyond the Game.

The website for **GG Visualz**, a sports photography brand. It has a portfolio, an "About me" page, services, a booking form that emails requests straight to your inbox, and a signature 3D camera lens.

Built with React, TypeScript, Vite, Tailwind CSS, Motion and Three.js. It's hosted free on **GitHub Pages**, and every push to `main` rebuilds and publishes it automatically.

---

## Everyday updates (no coding)

Everything you'll want to change lives in **`src/config/`**, and the photos live in **`photos/`**:

| What | Where |
|---|---|
| Your name, service area, contact info, socials, hero and featured photos, EmailJS keys + Formspree ID | `src/config/site.ts` |
| Biography, "what to expect", equipment | `src/config/about.ts` |
| Portfolio collections (games, teams, tournaments) | `src/config/collections.ts` |
| Services and prices | `src/config/services.ts` |
| FAQ (unanswered questions stay hidden) | `src/config/faq.ts` |
| Sports categories | `src/config/sports.ts` |
| Brand colors, fonts, film grain | `src/config/theme.ts` |
| Photos | `photos/<sport>/<collection>/…` |

**Step-by-step guide:** [docs/MANAGING-CONTENT.md](docs/MANAGING-CONTENT.md). It covers uploading photos, adding a game gallery, a new sport, featured photos, reordering, your bio, services and prices, contact info, and swapping in your logo.

Anything left empty (`''` or `[]`) is hidden automatically, so unfinished sections never show to visitors.

### See placeholders on the live site
Add `?preview=1` to any page address (e.g. `…/gg-visualz/?preview=1`). Clearly labelled placeholder frames then show wherever photos or details are still missing. Only you see them, and `?preview=0` turns it off.

---

## Setup checklist

1. **Booking email:** [docs/FORMSPREE-SETUP.md](docs/FORMSPREE-SETUP.md). The booking form won't send until this is done; it shows visitors an error instead of pretending it worked.
2. **Deployment / custom domain:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
3. **Legal and privacy:** [docs/LEGAL-CHECKLIST.md](docs/LEGAL-CHECKLIST.md)

---

## For developers

Requires Node 22.18+.

```bash
npm install
npm run dev          # local dev server (preview mode always on)
npm run build        # optimize photos → type-check → build → per-page HTML, sitemap, robots
npm run preview      # serve the production build
npm run photos       # optimize photos only
npm run photos:strip # remove metadata/GPS from ORIGINAL photos in /photos (run before committing)
npm run brand        # regenerate the temporary logo, favicon, icons, share card
```

### How it fits together
- `photos/` holds the source images, which are never served directly. `scripts/optimize-images.mjs` writes WebP files at 480/960/1600/2400px plus a 1200×630 share image to `public/photography/`, strips all metadata (including GPS), and records sizes and blur previews in `src/generated/image-manifest.json`. Both outputs are git-ignored and rebuilt in CI, which caches them.
- `src/lib/content.ts` merges the config files, hides anything empty or unpublished, and only swaps in labelled placeholders in preview mode.
- `scripts/postbuild.mjs` writes a real `index.html` for every route (so refreshes and shared links work on GitHub Pages without 404s), each with its own title, description, Open Graph and JSON-LD. It also writes `404.html`, `sitemap.xml` and `robots.txt` (which blocks AI crawlers if enabled).
- The homepage lens section (`src/components/home/LensReveal.tsx`) uses the lens photo in `public/media/`, cut out from `design/lens-source.png` by `npm run lens` (`scripts/build-lens.mjs`). It runs on plain CSS transforms, so it works on phones too; visitors with reduced motion turned on get a still version.
- Forms send branded emails through EmailJS from the browser (only its public key is in the code, which is designed for that), with Formspree as an automatic backup. No private keys or passwords are in this repo. See docs/EMAILJS-SETUP.md.

### Project structure
```
photos/                 Source photos (by sport/collection)
public/branding/        Logo + monogram SVGs (light/dark), share card
src/config/             ← all editable content
src/components/         UI (layout, home, media, booking, brand)
src/pages/              Routes
scripts/                Image pipeline, brand generator, post-build
.github/workflows/      GitHub Pages deployment
docs/                   Guides
```
