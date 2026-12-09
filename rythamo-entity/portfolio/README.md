# Rythamo portfolio — Route B

A static, dependency-free portfolio and build log. Brand system: **AI SYSTEMS · CODE · MOTION**.

## Preview locally

From this folder:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

## Deploy

This is plain HTML/CSS. No build step.

- **Vercel:** import the repo, set the output directory to `portfolio`.
- **Netlify:** publish directory `portfolio`.
- **Cloudflare Pages:** build command empty, output directory `portfolio`.
- **GitHub Pages:** push the contents to the Pages branch.

## Before going live

- [ ] Confirm the domain in `index.html` canonical/OG tags (`https://rythamo.qzz.io/`).
- [ ] Replace `assets/og.jpg` if the social image changes.
- [ ] Add a newsletter provider (Buttondown / Substack / beehiiv) and wire the follow box.
- [ ] Add analytics (Plausible or Umami; no cookie banner needed).
- [ ] Add the `/about` page or point `/about` to this homepage.
- [ ] Add the `llms.txt` and `person-schema.json` from the parent folder.
- [ ] Check all external links.
- [ ] Run Lighthouse on mobile.

## Structure

```text
portfolio/
├── index.html
├── about.html
├── llms.txt
├── robots.txt
├── sitemap.xml
├── vercel.json
├── _redirects
├── assets/
│   ├── style.css
│   ├── Anton-Regular.woff2
│   ├── Anton-Regular.ttf
│   ├── Archivo-Variable.woff2
│   ├── Archivo-Variable.ttf
│   ├── ry_stamp_gold.svg
│   └── og.jpg
├── blog/
│   ├── why-100-games-fit-in-848kb.html
│   ├── the-eval-gate.html
│   └── motion-is-part-of-the-system.html
└── README.md
```

Canonical URLs assume deployment at `https://rythamo.qzz.io/`. Update them if the domain changes.

## Adding a build log

1. Copy one file in `blog/` as the template.
2. Update the title, description, canonical URL, and meta tags.
3. Add a row to the `.log-list` in `index.html`.
4. Keep the format: number, claim, one-line description, pillar, month, read time.
5. Publish, then cross-post the first two paragraphs to LinkedIn and X with a link back.

## Design notes

- Background `#090B15`; gold `#FFE08A`; cream `#FFF7E8`.
- Display: **Anton**. Body: **Archivo** variable.
- Grain is a fixed SVG turbulence overlay at 5.5% opacity.
- Motion respects `prefers-reduced-motion`.
- No JavaScript is required for the page to work.
