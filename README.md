# Plume &amp; Crumb — V2 · *The Dawn Bake*

An immersive, cinematic pastry-atelier website. Scrolling is time and heat: you
enter a dark 4am kitchen, move through the pastry-making ritual
(mix → fold → rest → bake → finish), watch the oven glow rise, and arrive as the
display case opens into golden-hour light.

This is **V2** — a standalone, ground-up rebuild. V1 (the "weightless patisserie"
floating-cake site) lives in its own repo and is untouched.

> Concept **"The Dawn Bake."** Every immersive moment supports the brand story —
> butter, flour, lamination, warmth, oven glow, craft — never effects for their
> own sake.

**Six signature moments:** the cinematic dawn hero · the sticky lamination reveal ·
the oven-glow transition · pastries behind glass · the occasion request card ·
the editorial moodboard.

---

## Make it yours — edit ONE file

Everything you need to change lives in
[`assets/js/content.config.js`](assets/js/content.config.js). No build step, no
framework, no coding — just edit the text inside the quotes.

| # | Edit | What it does |
|---|------|--------------|
| 1 | `brand.name` / `tagline` / `descriptor` | your shop's name + line |
| 2 | `hero.*` | the opening copy + CTAs |
| 3 | `ritual.steps` | your own "how it's made" story (5 beats reads best; `scene` = warmth 0→1) |
| 4 | `menu.categories` | your real items — `price: "$"/"$$"/"$$$"` or `"request"` (→ *On request*); `badge`, `featured` |
| 5 | `gallery.items` | real photos — see **Adding photos** below |
| 6 | `social` | Instagram + TikTok handles/URLs (or `enabled: false` to remove the section) |
| 7 | `order.endpoint` | where the request form sends — see **Wiring the order form** |
| 8 | `visit` | address, `mapsQuery`, phone, hours |

### Adding real photos
1. Drop image files into `assets/img/` (e.g. `croissant.jpg`).
2. In `gallery.items`, set the item's `src` to that path — that's the **only**
   change needed. `alt` text is **required** (accessibility + SEO).
3. A placeholder plate becomes a real photo in the same frame (no layout shift),
   gets a subtle warm duotone so mismatched photos unify to the palette, and opens
   in an accessible lightbox on click.
   - Optional: `srcFull` for a larger lightbox image; the grid `src` can stay small.
   - To turn the duotone **off** entirely, set `--photo-duotone: 0` on `:root` in
     `assets/css/styles.css` (§6).
   - Placeholder caption label ("Coming soon") is configurable via
     `gallery.comingSoonLabel`.

### Wiring the order form
The request form works **with no setup** — with `order.endpoint` empty it opens
the visitor's email app addressed to `order.email`. To receive submissions as
proper emails, paste a form-backend URL into `order.endpoint`:
- [Formspree](https://formspree.io) or [Web3Forms](https://web3forms.com) —
  create a form, copy its POST URL, paste it in.
The dropdown options (`products`, `occasions`, `budgets`, `contactMethods`) are
plain arrays you can edit. As the visitor fills the form, a warm one-line
summary of their request assembles live above the fields.

---

## Tech

- **Static, no build step.** Plain HTML + CSS + ES-module JS, zero dependencies,
  no import map, no CDN. Open `index.html` or serve the folder.
- **Self-hosted fonts** (Fraunces display + Inter body, `assets/fonts/`).
- **The warmth engine:** one CSS variable, `--warmth` (0 = cold dawn → 1 = golden
  hour), driven by scroll (and by the ritual beats), grades the whole page — the
  fixed oven glow, the hero canvas, the case, and the moodboard all read from it.
- **One managed canvas** (`dawn.js`) for the hero: a warm light shaft + flour
  motes. Deferred past first paint, paused when hidden or scrolled offscreen,
  auto-downgrades on low frame-rate, and falls back to a pure-CSS dawn sky if
  WebGL/Canvas or JS is unavailable.
- **Accessible & resilient:** Lighthouse 100 Accessibility / Best-Practices / SEO.
  Full keyboard support, focus-managed menu + lightbox, honours
  `prefers-reduced-motion` (all decorative motion off, everything still readable),
  and the order form still submits with JavaScript disabled.

> **Note on JavaScript:** section content (menu, gallery, etc.) is rendered from
> `content.config.js`, so with JS disabled those sections are empty and the page
> shows the `<noscript>` summary (name, how to order, phone). The order form
> itself still submits via email with JS off. This is the deliberate tradeoff of
> the one-file-rebrand design.

## Local preview

Any static server works:

```
npx serve .
# or
python -m http.server 8123
```

Then open the printed URL.

## Deploy (GitHub Pages)

Push to a GitHub repo and enable Pages (branch `main`, root). The included
`.nojekyll` keeps Pages from touching `assets/`, and all paths are relative so it
works from a project subpath. (Any static host — Netlify, Cloudflare Pages,
Vercel — works the same way; just point it at the folder.)

## Structure

```
index.html                  # page skeleton + all sections (order form is real HTML)
assets/
  css/
    fonts.css               # @font-face (self-hosted Fraunces + Inter)
    styles.css              # design tokens + the dawn→gold visual system (§1–§8)
  js/
    content.config.js       # ← the ONLY file you edit to rebrand
    app.js                  # render config → DOM + all behaviour (nav, form, gallery, warmth…)
    dawn.js                 # the cinematic hero canvas (light shaft + flour motes)
  fonts/ …                  # Fraunces + Inter woff2
  img/ …                    # favicon, plume mark, dawn fallback / OG image
```

## Built in phases

1. Concept skeleton — structure, typography, dawn→gold visual system ✅
2. Cinematic dawn-kitchen hero (Canvas2D light shaft + flour motes) ✅
3. Process scrollytelling (sticky lamination reveal + oven-glow transition) ✅
4. Signature case (pastries behind glass) ✅
5. Custom-order experience (the occasion request card) ✅
6. Gallery / moodboard + social + visit polish (editorial plates + lightbox) ✅
7. Mobile, reduced-motion, accessibility & performance audit ✅
