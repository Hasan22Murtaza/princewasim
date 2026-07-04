# Momentum — Responsive Landing Page Clone

An educational, **pixel-inspired** recreation of a modern personal-development / events
landing page (structure and section order inspired by tonyrobbins.com), rebuilt from
scratch with **HTML5**, **Tailwind CSS**, and a little **vanilla JavaScript**.

> ⚠️ **For learning purposes only.** All brand names, logos, people and copy have been
> replaced with generic placeholders ("Momentum"). Images are royalty-free placeholders
> from [Picsum Photos](https://picsum.photos) and [Pravatar](https://pravatar.cc).
> This project is **not affiliated with or endorsed by any real brand.**

---

## ✨ Features

- **12+ sections**: sticky navigation, hero banner, featured events, services/programs,
  categories grid, testimonials, statistics, coaching, upcoming events, products,
  podcast, CTA/newsletter and footer.
- **Fully responsive** — mobile (320px+), tablet, laptop and desktop (1920px+).
- **Multi-page** — `index`, `about`, `events`, `programs`, `coaching`.
- **No build step** — Tailwind runs via the Play CDN, so you can open the files directly.
- **Interactions in vanilla JS**: mobile drawer, glass sticky nav, scroll-reveal
  animations, animated count-up stats, product filter tabs, testimonial slider,
  FAQ accordion and a back-to-top button.
- **Accessible & SEO-friendly**: semantic landmarks, ARIA where useful, skip link,
  meta tags, `prefers-reduced-motion` support and lazy-loaded images.

---

## 📁 Folder structure

```
project/
├── index.html            # Home (all sections)
├── about.html            # Our story, values, results
├── events.html           # Filterable events listing
├── programs.html         # Pillars + shop with category tabs
├── coaching.html         # Coaching tracks, process, FAQ
│
├── assets/
│   ├── css/style.css     # Minimal custom CSS (animations, utilities)
│   ├── js/main.js        # All interactions (vanilla JS, no deps)
│   ├── images/           # (uses remote placeholder images by default)
│   │   ├── hero/  events/  testimonials/  icons/  logos/
│   └── fonts/            # (uses Google Fonts by default)
│
├── components/           # Reusable HTML fragments (copy-paste partials)
│   ├── navbar.html   hero.html   features.html   events.html
│   ├── testimonials.html   podcast.html   newsletter.html   footer.html
│
└── README.md
```

The files in `components/` are standalone, documented HTML snippets. The full pages
inline these sections directly so the site works with **zero build tooling** (no
server-side includes or `fetch`, which browsers block on the `file://` protocol).

---

## 🚀 Getting started

### Option 1 — Just open it

Double-click **`index.html`** (or drag it into your browser). An internet connection is
required so the CDN assets — Tailwind, Google Fonts, Font Awesome and placeholder
images — can load.

### Option 2 — Run a local server (recommended)

A static server avoids any `file://` quirks and mirrors production:

```bash
# Node (any one of these)
npx serve .
npx http-server -p 5500

# Python 3
python -m http.server 5500
```

Then visit <http://localhost:5500>.

---

## 🎨 Tech & design tokens

| Concern      | Choice                                             |
| ------------ | -------------------------------------------------- |
| CSS          | Tailwind CSS (Play CDN) + a small `style.css`      |
| Fonts        | `Sora` (display) + `Inter` (body) via Google Fonts |
| Icons        | Font Awesome 6 (free)                              |
| JS           | Vanilla ES5-safe, no frameworks or dependencies    |
| Accent color | Gold `#e0a83e` → Ember `#e4572e` gradient          |
| Base         | Ink `#0b0b0f` / Charcoal `#15151d` dark theme      |

The Tailwind theme is configured inline in each page's `<head>` (identical across pages)
and adds numeric font-weight utilities (`font-500`–`font-800`), the brand colors, the
display/sans font families and an `8xl` max-width.

### Going to production (optional)

The Play CDN is great for prototyping but shows a console note and ships the full engine.
For a production build, install Tailwind and compile a purged stylesheet:

```bash
npm install -D tailwindcss
npx tailwindcss -i ./assets/css/tailwind.src.css -o ./assets/css/tailwind.build.css --minify
```

Then replace the CDN `<script>` + inline config with a link to the built CSS.

---

## 🧩 Using the components

Each `components/*.html` file is a self-contained section. To build a new page, copy the
`navbar.html` fragment, the sections you want, then `footer.html`, into a page that loads
`assets/css/style.css`, `assets/js/main.js` and the shared Tailwind config.

## 🖼️ Swapping in your own images

Replace the `https://picsum.photos/...` / `https://i.pravatar.cc/...` URLs with local
files under `assets/images/**`. Keep the `width`/`height` attributes and
`loading="lazy"` for good layout stability and performance.

---

## 📜 License / attribution

Educational recreation only. Placeholder media is provided by Picsum Photos and Pravatar
under their respective terms. Replace all placeholders before any real-world use.
