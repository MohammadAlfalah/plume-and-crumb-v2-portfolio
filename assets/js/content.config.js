/* =============================================================================
   PLUME & CRUMB — V2 "THE DAWN BAKE" — CONTENT CONFIG
   -----------------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT TO MAKE THE SITE YOURS.
   Change the text, the ritual story, the menu, photos, hours, socials, and the
   order-form endpoint below. No coding required — just edit the values inside
   the quotes.

   Quick start:
     1. brand.name / tagline      → your shop's name + line
     2. ritual.steps              → your own "how it's made" story (kept to 5 beats)
     3. menu.categories           → your real items (price "request" → "On request")
     4. gallery                   → your real photos (drop files in assets/img/)
     5. social                    → your Instagram + TikTok (or set enabled:false)
     6. order.endpoint            → paste a Formspree/Web3Forms URL so the request
                                    form emails you (see README). Empty = mailto.
     7. visit                     → address, phone, hours
   ============================================================================= */
window.PNC = {
  brand: {
    name: "Plume & Crumb",
    descriptor: "Small-batch patisserie",
    tagline: "Layered by hand. Baked at dawn.",
  },

  hero: {
    // The dark-dawn opening. Copy is intentionally cinematic and sensory.
    eyebrow: "Before the city wakes",
    // Use \n for the line break in the big display title.
    title: "Layered by hand.\nBaked at dawn.",
    sub: "A small-batch pastry atelier. We start in the dark — folding cold butter into dough until it's more air than flour — and we open the case the moment it's warm.",
    cta: { label: "Request a custom order", href: "#order" },
    ctaGhost: { label: "Explore the case", href: "#case" },
    // Shown to anyone whose device can't run the cinematic hero (and used as the OG image).
    fallbackImage: "assets/img/hero-fallback.svg",
    scrollCue: "Scroll into the morning",
  },

  // ===== THE RITUAL — the scroll-through "how it's made" story. =====
  // Exactly five beats read best (mix → fold → rest → bake → finish). Each beat
  // has an eyebrow (the step), a short line, and a sensory paragraph. `scene`
  // drives the background warmth (0 = cold dawn … 1 = golden hour) — leave as-is
  // unless you're comfortable tuning the light.
  ritual: {
    eyebrow: "The ritual",
    heading: "From the first fold to the final crumb",
    note: "Nothing here is rushed. Good pastry is mostly patience — and a little obsession.",
    steps: [
      { key: "mix",    label: "01 · Mix",    scene: 0.05, line: "Flour, water, a little salt.",        body: "Before five, the first dough comes together by hand. No mixer does the last of it — you learn the feel of a good dough only with your palms." },
      { key: "fold",   label: "02 · Fold",   scene: 0.30, line: "Butter, folded in. Again, and again.", body: "A cold block of butter is laminated into the dough — folded, rested, rolled, folded — until twenty-seven whisper-thin layers hide inside a single sheet." },
      { key: "rest",   label: "03 · Rest",   scene: 0.50, line: "Now we wait. The dough does the work.", body: "Covered and cool, the dough rests for hours. This is the part no one photographs and the part that matters most — the layers relax, the flavour deepens." },
      { key: "bake",   label: "04 · Bake",   scene: 0.78, line: "The oven glow.",                       body: "Into a hot oven, and the kitchen changes temperature and colour all at once. Butter steams between the layers and lifts them — the shatter you hear later starts here." },
      { key: "finish", label: "05 · Finish", scene: 1.00, line: "The first golden pastries.",           body: "Out they come — uneven, honest, gold at the ridges and pale in the folds. We let them cool just enough to hold, and then the case opens." },
    ],
  },

  // ===== THE SIGNATURE CASE (menu) =====
  // `price`: "$" / "$$" / "$$$" shows a discreet price-level dot. Use "request"
  //  for custom items so the card reads "On request" instead. `badge` adds a
  //  small label (Signature / Seasonal / Best seller / Custom / Limited …).
  //  `featured: true` gives the card a warm highlight in the case.
  menu: {
    eyebrow: "The case",
    heading: "Signature case",
    note: "Everything is made fresh, in small batches — most mornings sell out. Pricing is on request, so tell us what you have in mind.",
    categories: [
      {
        name: "Viennoiserie",
        items: [
          { id: "croissant", name: "Butter Croissant", desc: "Forty-eight hours, twenty-seven layers, one perfect shatter.", price: "$", badge: "Signature", featured: true },
          { id: "pain-au-chocolat", name: "Pain au Chocolat", desc: "Two batons of dark chocolate in laminated dough.", price: "$" },
          { id: "kouign-amann", name: "Kouign-Amann", desc: "Caramelized, crackly, faintly salty. The baker's favourite.", price: "$", badge: "Best seller" },
        ],
      },
      {
        name: "Cakes",
        items: [
          { id: "celebration-cake", name: "Celebration Cake", desc: "Custom layers for birthdays, weddings, and good news.", price: "request", badge: "Custom", featured: true },
          { id: "olive-oil-cake", name: "Olive Oil & Citrus", desc: "Tender, fragrant, not too sweet. Keeps beautifully.", price: "$$" },
        ],
      },
      {
        name: "Tarts",
        items: [
          { id: "fruit-tart", name: "Seasonal Fruit Tart", desc: "Vanilla custard and whatever's ripe this week.", price: "$$", badge: "Seasonal" },
          { id: "lemon-tart", name: "Lemon Tart", desc: "Sharp, silky curd in a sablé shell.", price: "$$" },
          { id: "ganache-tart", name: "Dark Chocolate Ganache", desc: "Single-origin chocolate, flaky sea salt.", price: "$$" },
        ],
      },
      {
        name: "Seasonal",
        items: [
          { id: "morning-bun", name: "Morning Bun", desc: "Croissant dough, orange sugar, made for coffee.", price: "$", badge: "Weekends" },
          { id: "galette", name: "Stone-Fruit Galette", desc: "Rustic, jammy, only when the fruit is right.", price: "$$", badge: "Limited" },
        ],
      },
    ],
  },

  // A few craftsmanship cues. Honest, brand-voice placeholders — edit freely.
  craft: {
    eyebrow: "The craft",
    heading: "Why it tastes like more than flour",
    items: [
      { title: "Laminated by hand", body: "Every croissant is folded, rested, and shaped by hand — never machine-rolled, never frozen." },
      { title: "Baked each morning", body: "We bake in small numbers daily. When a tray's gone, it's gone — so what's in the case is always fresh." },
      { title: "Seasonal by nature", body: "The case changes with the market. If the fruit isn't right, it isn't on the board that week." },
      { title: "Made to order", body: "Cakes and larger orders are custom. Tell us the occasion and we build it around you." },
    ],
  },

  // Drop real photos in assets/img/ and point src at them (e.g. "assets/img/croissant.jpg").
  // Leave src empty ("") to show a tasteful on-brand placeholder plate. alt text is REQUIRED.
  // Optional per item: srcFull ("assets/img/croissant-large.jpg") for a bigger lightbox image.
  // Optional: comingSoonLabel ("Coming soon") — the small label on placeholder plates.
  gallery: {
    eyebrow: "The moodboard",
    heading: "From the oven",
    note: "Real photography is on its way — here's the mood of what comes out of the kitchen.",
    items: [
      { src: "", alt: "A tray of golden, freshly baked butter croissants.", caption: "The morning tray" },
      { src: "", alt: "A seasonal fruit tart topped with glazed berries.", caption: "Whatever's ripe" },
      { src: "", alt: "A baker laminating dough on a marble counter.", caption: "The fold" },
      { src: "", alt: "A dark chocolate ganache tart with flaky sea salt.", caption: "Single-origin" },
      { src: "", alt: "A custom celebration cake with soft buttercream.", caption: "Made to order" },
      { src: "", alt: "Morning buns dusted in orange sugar, fresh from the oven.", caption: "Made for coffee" },
    ],
  },

  social: {
    enabled: true,                 // set to false to remove the whole "Watch us bake" section (footer links too)
    eyebrow: "Behind the glass",
    heading: "Watch us bake",
    blurb: "We film the good parts — the slow fold of the lamination, the rise, the first warm cut. Follow along to watch each batch come together.",
    instagram: { handle: "@plumeandcrumb", url: "https://instagram.com/" },
    tiktok: { handle: "@plumeandcrumb", url: "https://www.tiktok.com/" },
  },

  order: {
    eyebrow: "Custom orders",
    heading: "Tell us what we're celebrating",
    blurb: "Tell us about your occasion and we'll come back with options and pricing. This is a request, not a checkout — nothing is charged here.",
    // PASTE YOUR FORM ENDPOINT to receive submissions by email (see README — Formspree/Web3Forms).
    // Leave empty ("") and the form will open the visitor's email app to send you the details instead.
    endpoint: "",
    // NOTE: if you change this email, also update it in the <noscript> block at the bottom of index.html.
    email: "hello@plumeandcrumb.example",
    products: ["Cake", "Tart or dessert", "Pastry box / assortment", "Croissants & viennoiserie", "Wedding / event", "Other"],
    occasions: ["Birthday", "Wedding", "Anniversary", "Celebration", "Corporate", "Just because", "Other"],
    budgets: ["Under $50", "$50–$100", "$100–$250", "$250–$500", "$500+", "Not sure yet"],
    contactMethods: ["Email", "Phone call", "Text message"],
  },

  visit: {
    eyebrow: "Come by",
    heading: "Visit the atelier",
    blurb: "Find us, or just say hi. The good stuff goes early.",
    address: "123 Baker Street, Your City, ST 00000",
    mapsQuery: "artisan pastry shop", // used for the "Open in Maps" link + the embedded map
    // NOTE: if you change this phone, also update the <noscript> block in index.html + the static
    // href on #phoneLink / #mapsLink there (they're the JS-off fallbacks).
    phone: "(555) 123-4567",
    hours: [
      { d: "Monday", h: "Closed" },
      { d: "Tuesday", h: "7am – 2pm" },
      { d: "Wednesday", h: "7am – 2pm" },
      { d: "Thursday", h: "7am – 2pm" },
      { d: "Friday", h: "7am – 3pm" },
      { d: "Saturday", h: "8am – 3pm" },
      { d: "Sunday", h: "8am – 1pm" },
    ],
  },

  footer: {
    credit: "Baked with care, before sunrise.",
  },
};
