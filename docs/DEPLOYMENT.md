# Deployment (GitHub Pages)

## How it works
Every push to the `main` branch runs `.github/workflows/deploy.yml`, which:
1. installs dependencies,
2. optimizes any new photos (cached between runs),
3. builds the site with the right paths for GitHub Pages,
4. publishes it.

Your site address is **`https://<your-github-username>.github.io/gg-visualz/`**.

## First-time setup
1. Create a **public** repository named `gg-visualz` (the free GitHub plan requires public repos for Pages).
2. Push this project to the `main` branch.
3. Go to the repo's **Settings → Pages** and, under **Build and deployment → Source**, choose **GitHub Actions**.
4. Open the **Actions** tab and wait for **Deploy to GitHub Pages** to turn green (about 2 minutes). The site link appears in the run summary and in **Settings → Pages**.

## Updating
Edit files on GitHub (or push from your computer). The site updates in 2–4 minutes. If a run fails, the previous version stays live.

## Custom domain (later)
When you buy a domain (e.g. `ggvisualz.com`; check availability with any registrar such as Cloudflare, Namecheap or Porkbun):

1. In **Settings → Pages → Custom domain**, enter `www.yourdomain.com` and save.
2. At your domain registrar, add DNS records:
   - `CNAME` record: `www` → `<your-github-username>.github.io`
   - For the bare domain (`yourdomain.com`), add `A` records pointing to GitHub's Pages IPs: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
3. Wait for DNS to update (minutes to hours), then tick **Enforce HTTPS** in Settings → Pages.
4. In `src/config/site.ts`, set `url: 'https://www.yourdomain.com'` and commit. Links, the sitemap and social previews then use your domain. Paths switch to the domain root automatically.

GitHub's guide: https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site

## Search engines
- With a custom domain, `robots.txt` and `sitemap.xml` are served from the domain root and search engines find them automatically.
- On a `github.io/gg-visualz/` address, `robots.txt` isn't at the domain root, so crawlers ignore it. The `noai` meta tag is still in every page. Submit the sitemap (`…/gg-visualz/sitemap.xml`) manually in **Google Search Console** to speed up indexing.
- Fill in `serviceArea` in `site.ts` to help with local searches like "sports photographer in [your area]".

## Running locally (optional)
Requires Node 22.18+:
```bash
npm install
npm run dev
```
