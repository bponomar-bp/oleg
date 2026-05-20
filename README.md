# PMT Biotech — landing site

Static landing site for PMT Biotech: peptide-based MCED for women's cancers. Plain HTML/CSS/JS, bilingual (UA / EN), with a markdown-driven blog.

## Run locally

The site uses `fetch()` for posts, so opening `index.html` directly via `file://` will not load the blog. Serve it over HTTP:

```sh
cd ~/projects/pmt-biotech
python3 -m http.server 8000
# then open http://localhost:8000
```

Or any other static server (e.g. `npx serve .`).

## Structure

```
pmt-biotech/
├── index.html              Landing page (hero, about, science, Volkov, blog teaser, contact)
├── blog.html               Blog index
├── post.html               Individual post viewer (uses ?slug=)
├── assets/
│   ├── css/styles.css
│   └── js/
│       ├── i18n.js         Translations (UA/EN) + lang switcher
│       ├── main.js         Mobile nav, footer year
│       └── blog.js         Loads posts/index.json, renders cards, renders posts via marked.js
└── posts/
    ├── index.json          Post metadata (slug, date, title/excerpt per lang)
    ├── <slug>.uk.md
    └── <slug>.en.md
```

## Adding a new blog post

1. Create `posts/<slug>.uk.md` and `posts/<slug>.en.md`.
2. Add an entry to `posts/index.json`:
   ```json
   {
     "slug": "<slug>",
     "date": "YYYY-MM-DD",
     "title":   { "uk": "...", "en": "..." },
     "excerpt": { "uk": "...", "en": "..." }
   }
   ```
3. Refresh the site — newest post appears first (sorted by date desc).

## Editing translations

All UI strings live in `assets/js/i18n.js` under `I18N.uk` / `I18N.en`. Each translatable DOM node carries `data-i18n="key"`. Adding a new key:

```html
<p data-i18n="hero.lede">Default UA text shown if JS fails</p>
```

```js
I18N.uk["hero.lede"] = "...";
I18N.en["hero.lede"] = "...";
```

The default language is detected from `navigator.language`, falls back to UA, and the user's choice is stored in `localStorage` under `pmt.lang`.

## Deploy

Any static host works — GitHub Pages, Netlify, Vercel, Cloudflare Pages. No build step.

## Brand

- Palette: warm off-white background, soft rose accent (#B84A66), warm neutrals.
- Type: Fraunces (display serif) + Inter (UI sans).
- Tone: clinical, restrained, professional.
