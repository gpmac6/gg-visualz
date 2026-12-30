# Managing your GG Visualz website

Every change below can be made in your web browser on GitHub. Open a file, click the ✏️ pencil icon, edit it, and click **Commit changes**. The site rebuilds itself and goes live in about 2–4 minutes. You can watch progress in the repository's **Actions** tab.

> **Golden rules**
> - Only edit text **between quotes**: `'like this'`. Keep the quotes and the comma at the end of the line.
> - An empty value `''` or `[]` means "hide this".
> - If a build fails (a red ❌ in **Actions**), the live site stays as it was. Open the failed run to see which line has a typo, fix it, and commit again.

---

## 1. Upload photos

1. **Export JPEGs** from Lightroom or your editor:
   - Long edge **2400–3000 px**, quality 85–90%, sRGB.
   - **Turn on "Remove location info"** (Lightroom: Export → Metadata → *Remove Location Info*).
   - Never upload RAW files, PSDs, or private client galleries.
2. On GitHub, open the `photos` folder, then the sport folder (e.g. `photos/soccer`).
3. Click **Add file → Upload files**. To make a folder for a game, drag in a folder named like `2026-09-12-home-opener`. You can also type the folder name into the path box after clicking **Add file → Create new file**: type `2026-09-12-home-opener/` and GitHub creates it.
4. Commit.

The website automatically makes fast, sharp, resized copies and **removes all hidden data (including GPS)** from those copies.

> ⚠️ **Privacy note:** The repository is public, so the original files you upload can be downloaded from GitHub. That's why exporting with location removed matters. If you work from a computer with this project, `npm run photos:strip` cleans the originals for you. The build log warns you about any photo that still has GPS data.

## 2. Add a new game gallery (collection)

Open `src/config/collections.ts`. Copy the template at the top of the file into the list and fill it in:

```ts
export const collections: Collection[] = [
  {
    id: '2026-09-12-home-opener',
    title: 'Home Opener',
    sport: 'soccer',
    type: 'game',
    event: 'Regular Season',
    teams: ['Home Team', 'Away Team'],
    date: '2026-09-12',
    venue: 'Stadium Name',
    cover: 'soccer/2026-09-12-home-opener/001.jpg',
    photos: [
      { src: 'soccer/2026-09-12-home-opener/001.jpg', alt: 'Striker celebrates a goal', caption: '' },
      'soccer/2026-09-12-home-opener/002.jpg',
      'soccer/2026-09-12-home-opener/003.jpg',
    ],
    featured: true,
    order: 1,
    bookService: 'game',
  },
]
```

- `id` becomes the shareable link: `…/portfolio/2026-09-12-home-opener`. Use lowercase letters, numbers and dashes only.
- Photo paths are **inside** the `photos/` folder. Don't include `photos/` itself.
- `alt` describes the photo for blind visitors and Google. It's worth writing for your best shots.
- Teams, venue, date, description and caption are all optional.
- `bookService` sets which service the **Book similar coverage** button pre-selects (`athlete`, `game`, `team`, `tournament`, `portraits`, `organization`, `custom`).

**Tip:** To list many photos quickly, use the short form: just the path in quotes, one per line.

## 3. Add a new sport

1. In `src/config/sports.ts`, add a line, e.g. `{ id: 'wrestling', label: 'Wrestling' },`
2. Create a matching folder: `photos/wrestling/`.
3. Use `sport: 'wrestling'` in your collections.

A sport appears in the Portfolio filters only once it has at least one published collection.

## 4. Change featured & hero photos

In `src/config/site.ts`:

```ts
hero: {
  …
  photos: [
    { src: 'featured/hero-01.jpg', alt: 'Wide receiver makes a diving catch' },
    { src: 'featured/hero-02.jpg', alt: 'Goalkeeper full-stretch save' },
  ],
},

featured: [
  { src: 'soccer/2026-09-12-home-opener/014.jpg', alt: 'Team celebrates', label: 'Soccer', collection: '2026-09-12-home-opener' },
  { src: 'basketball/…/007.jpg', alt: 'Dunk', label: 'Basketball' },
],
```

- One hero photo is shown as a still image. Two or more become a slow, cinematic slideshow. Landscape action shots work best.
- `featured` drives the **THROUGH MY LENS.** section. Aim for 6–10 photos and mix wide, vertical and emotional shots. The layout adapts to each photo's shape automatically, and nothing gets cropped.
- The first featured photo is also the one the 3D lens "opens" onto.
- `collection` (optional) makes the photo link to that gallery.

## 5. Remove a photo or collection

- **Hide a collection** without deleting it: add `published: false,`.
- **Remove a photo**: delete its line from the collection, then delete the file from `photos/` (open the file on GitHub → ••• → **Delete file**).

## 6. Reorder collections

Featured collections show first, then by `order` (1, 2, 3…), then newest date.

## 7. Update your biography

`src/config/about.ts`. Write in the first person. Each item in a list is one paragraph:

```ts
background: [
  "I picked up my first camera …",
  "Since then …",
],
passion: ["…"],
approach: ["…"],
```

Your **name**, **portrait** (`photographer.portrait`), **service area** and **behind-the-scenes photos** (`sidelinePhotos`) are in `site.ts`.

## 8. Update services and prices

`src/config/services.ts`:

- `enabled: false` hides a service everywhere, including the booking form.
- `startingPrice: 'Starting at $150'` shows a price, and `''` hides it.
- `duration: 'Full game'` and `deliverables: ['Edited online gallery', '…']` are optional.
- `photo: 'soccer/…/010.jpg'` adds a representative image.
- Change the order by moving whole `{ … },` blocks up or down.

Only list prices, turnaround times and deliverables you actually offer.

## 9. Answer FAQ questions

`src/config/faq.ts`. A question stays hidden until it has an answer.

## 10. Update contact info and socials

In `src/config/site.ts`, fill in `contact.email`, `contact.phone`, `social.instagram` (the full URL), `socialHandle: '@ggvisualz'`, and so on. Empty ones are hidden.

## 11. Replace the temporary logo

The current GG Visualz wordmark is a **temporary** design generated from the Barlow Condensed font.

1. Upload your logo (SVG is best, or a PNG with a transparent background) to `public/branding/`, e.g. `public/branding/official-logo.svg`.
2. In `site.ts`, set `officialLogo: 'branding/official-logo.svg'`.
3. Also replace `public/favicon.svg`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png` and `public/og-default.jpg` (1200×630) with your official versions.

## 12. Change colors or fonts

- **Colors:** edit the hex codes in `src/config/theme.ts`.
- **Fonts:** this needs a computer with the project. Run `npm install @fontsource/<font-name>`, swap the imports at the top of `src/main.tsx`, and update `theme.fonts`.

## 13. Legal pages

The Privacy Policy and Terms of Use pull your name, state and contact details from `site.ts` → `legal`. Update `lastUpdated` whenever you change them. See [LEGAL-CHECKLIST.md](LEGAL-CHECKLIST.md).
