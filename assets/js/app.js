/* =============================================================================
   PLUME & CRUMB — V2 "THE DAWN BAKE" — app.js
   Base behaviour (Phase 1): render config → DOM, scroll-reveal, crumb-trail nav,
   topbar state, mobile menu, the order form (endpoint + mailto fallback), and a
   lightweight warmth-on-scroll updater. The cinematic hero canvas + scrollytelling
   land in later phases and layer on top of this.
   ============================================================================= */
const PNC = window.PNC || {};
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* small safe DOM helpers ---------------------------------------------------- */
function setText(sel, txt) { const el = $(sel); if (el && txt != null) el.textContent = txt; }
function el(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
function fillOptions(sel, arr) {
  const s = $(sel); if (!s || !Array.isArray(arr)) return;
  arr.forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; s.appendChild(o); });
}

/* ============================ Render: hero ============================ */
function renderHero() {
  const h = PNC.hero || {}, b = PNC.brand || {};
  setText('#heroEyebrow', h.eyebrow);
  const title = $('#hero-title');
  if (title && h.title) {
    title.textContent = '';
    h.title.split('\n').forEach((line, i) => { if (i) title.appendChild(document.createElement('br')); title.appendChild(document.createTextNode(line)); });
  }
  setText('#heroSub', h.sub);
  setText('#scrollCue', h.scrollCue);
  if (h.cta) { const c = $('#heroCta'); if (c) { c.textContent = h.cta.label; c.href = h.cta.href; } }
  if (h.ctaGhost) { const c = $('#heroCtaGhost'); if (c) { c.textContent = h.ctaGhost.label; c.href = h.ctaGhost.href; } }
  if (b.name) { $$('.wordmark').forEach(w => w.textContent = b.name); document.title = `${b.name} — ${b.descriptor || 'The Dawn Bake'}`; }
  if (h.fallbackImage) { const fb = $('.atmosphere-fallback'); if (fb) fb.src = h.fallbackImage; }
}

/* ============================ Render: the ritual ============================ */
function renderRitual() {
  const r = PNC.ritual || {};
  setText('#ritualEyebrow', r.eyebrow);
  setText('#ritual-title', r.heading);
  setText('#ritualNote', r.note);
  const ol = $('#ritualSteps'); if (!ol || !Array.isArray(r.steps)) return;
  r.steps.forEach(step => {
    const li = el('li', 'ritual-step reveal');
    li.dataset.scene = String(step.scene ?? '');
    li.appendChild(el('p', 'ritual-step-label', step.label));
    li.appendChild(el('p', 'ritual-step-line', step.line));
    li.appendChild(el('p', 'ritual-step-body', step.body));
    ol.appendChild(li);
  });
}

/* ============================ Render: the case (menu) ============================ */
function priceNode(price) {
  if (price === 'request') { const s = el('span', 'case-price request', 'On request'); return s; }
  const wrap = el('span', 'case-price');
  const n = price ? price.length : 0;
  for (let i = 0; i < 3; i++) { const d = el('span', 'lvl' + (i < n ? ' on' : ''), '$'); wrap.appendChild(d); }
  wrap.setAttribute('aria-label', ['', 'budget-friendly', 'mid-range', 'premium'][n] || 'pricing');
  return wrap;
}
function renderCase() {
  const m = PNC.menu || {};
  setText('#caseEyebrow', m.eyebrow);
  setText('#case-title', m.heading);
  setText('#caseNote', m.note);
  const root = $('#caseCats'); if (!root || !Array.isArray(m.categories)) return;
  m.categories.forEach(cat => {
    const wrap = el('div', 'case-cat reveal');
    wrap.appendChild(el('h3', 'case-cat-name', cat.name));
    const items = el('div', 'case-items');
    (cat.items || []).forEach(it => {
      const card = el('article', 'case-card' + (it.featured ? ' is-featured' : ''));
      const top = el('div', 'case-card-top');
      top.appendChild(el('h4', 'case-card-name', it.name));
      if (it.badge) top.appendChild(el('span', 'case-badge', it.badge));
      card.appendChild(top);
      card.appendChild(el('p', 'case-card-desc', it.desc));
      const foot = el('div', 'case-card-foot');
      foot.appendChild(priceNode(it.price));
      const req = el('a', 'case-request', 'Request this →');
      req.href = '#order'; req.dataset.prefill = it.name;
      foot.appendChild(req);
      card.appendChild(foot);
      items.appendChild(card);
    });
    wrap.appendChild(items);
    root.appendChild(wrap);
  });
}

/* ============================ Render: craft / gallery / social ============================ */
function renderCraft() {
  const c = PNC.craft || {};
  setText('#craftEyebrow', c.eyebrow);
  setText('#craft-title', c.heading);
  const grid = $('#craftGrid'); if (!grid || !Array.isArray(c.items)) return;
  c.items.forEach(it => {
    const li = el('li', 'craft-item reveal');
    li.appendChild(el('h3', 'craft-title', it.title));
    li.appendChild(el('p', null, it.body));
    grid.appendChild(li);
  });
}
function renderGallery() {
  const g = PNC.gallery || {};
  setText('#galleryEyebrow', g.eyebrow);
  setText('#gallery-title', g.heading);
  setText('#galleryNote', g.note);
  const grid = $('#galleryGrid'); if (!grid || !Array.isArray(g.items)) return;
  const comingSoon = g.comingSoonLabel || 'Coming soon';
  g.items.forEach(item => {
    const fig = el('figure', 'gallery-card reveal');
    if (item.src) {
      // real photo → focusable "view" trigger for the lightbox
      fig.classList.add('gallery-card--photo');
      fig.tabIndex = 0; fig.setAttribute('role', 'button');
      fig.setAttribute('aria-label', 'View photo: ' + (item.alt || item.caption || 'photo'));
      fig.dataset.full = item.srcFull || item.src;
      fig.dataset.cap = item.caption || item.alt || '';
      const img = el('img'); img.src = item.src; img.alt = item.alt || ''; img.loading = 'lazy'; img.decoding = 'async';
      fig.appendChild(img);
      if (item.caption) fig.appendChild(el('figcaption', 'gallery-caption', item.caption));
    } else {
      // placeholder → a composed plate with a "Coming soon" title (never an empty box)
      fig.classList.add('is-placeholder'); fig.setAttribute('role', 'img');
      fig.setAttribute('aria-label', item.alt || 'Photo coming soon');
      const meta = el('div', 'plate-meta');
      meta.appendChild(el('span', 'plate-eyebrow', comingSoon));
      if (item.caption) meta.appendChild(el('span', 'gallery-caption', item.caption));
      fig.appendChild(meta);
    }
    grid.appendChild(fig);
  });
}
function renderSocial() {
  const s = PNC.social || {};
  const section = $('#social');
  // Footer links resolve regardless of the section toggle: real URL → keep, otherwise remove
  // (never ship a dead href="#" that just jumps to the top).
  [['#footIg', s.instagram], ['#footTt', s.tiktok]].forEach(([sel, data]) => {
    const a = $(sel); if (!a) return;
    if (s.enabled && data && data.url) a.href = data.url; else a.remove();
  });
  if (!s.enabled) { $$('[data-social]').forEach(a => a.remove()); return; }
  if (section) section.hidden = false;
  setText('#socialEyebrow', s.eyebrow);
  setText('#social-title', s.heading);
  setText('#socialBlurb', s.blurb);
  const grid = $('#socialGrid'); if (!grid) return;
  [['Instagram', s.instagram], ['TikTok', s.tiktok]].forEach(([name, data]) => {
    if (!data) return;
    const a = el('a', 'social-card'); a.href = data.url || '#'; a.target = '_blank'; a.rel = 'noopener';
    a.appendChild(el('span', 'platform', name));
    a.appendChild(el('span', 'handle', data.handle || ''));
    const go = el('span', 'go'); go.appendChild(document.createTextNode(`Watch on ${name} `)); go.appendChild(el('span', 'arr', '→'));
    a.appendChild(go);
    grid.appendChild(a);
  });
}

/* ============================ Render: order + visit + footer ============================ */
function renderOrder() {
  const o = PNC.order || {};
  setText('#orderEyebrow', o.eyebrow);
  setText('#order-title', o.heading);
  setText('#orderBlurb', o.blurb);
  fillOptions('#f-product', o.products);
  fillOptions('#f-occasion', o.occasions);
  fillOptions('#f-budget', o.budgets);
  fillOptions('#f-contact', o.contactMethods);
  const form = $('#orderForm');
  if (form && o.email) form.action = 'mailto:' + o.email;
}
function renderVisit() {
  const v = PNC.visit || {};
  setText('#visitEyebrow', v.eyebrow);
  setText('#visit-title', v.heading);
  setText('#visitBlurb', v.blurb);
  const tb = $('#hoursTable tbody');
  const today = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];
  if (tb && Array.isArray(v.hours)) v.hours.forEach(row => {
    const tr = document.createElement('tr');
    if (row.d === today) tr.setAttribute('data-today', '');   // subtle highlight of today's hours (decorative)
    tr.appendChild(el('td', null, row.d));
    tr.appendChild(el('td', null, row.h));
    tb.appendChild(tr);
  });
  setText('#visitAddress', v.address);
  const maps = $('#mapsLink');
  if (maps) maps.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(v.mapsQuery || v.address || '');
  const phone = $('#phoneLink');
  if (phone && v.phone) { phone.href = 'tel:' + v.phone.replace(/[^0-9+]/g, ''); phone.textContent = 'Call ' + v.phone; }
}
function renderFooter() {
  setText('#footCredit', (PNC.footer || {}).credit);
  const y = $('#footYear'); if (y) y.textContent = new Date().getFullYear();
}

/* ============================ Behaviour: reveal ============================ */
function wireReveal() {
  const items = $$('.reveal');
  if (REDUCED || !('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  items.forEach(i => io.observe(i));
}

/* ============================ Behaviour: crumb-trail nav + topbar ============================ */
function wireNavState() {
  const sections = $$('main > section[id]');
  const links = new Map($$('.crumbnav a').map(a => [a.getAttribute('href').slice(1), a]));
  const topbar = $('#topbar');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id;
        links.forEach(a => a.classList.remove('active'));
        const active = links.get(id); if (active) active.classList.add('active');
        if (topbar) topbar.classList.toggle('is-solid', id !== 'hero');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    sections.forEach(s => io.observe(s));
  }
}

/* ============================ Behaviour: mobile menu ============================ */
/* Make everything behind an open overlay (menu, lightbox) inert + hidden from AT.
   Preserves any element's own baked-in aria-hidden (e.g. .atmosphere) on restore. */
function setBackgroundInert(except, on) {
  Array.from(document.body.children).forEach(c => {
    if (c === except) return;
    if (on) {
      if (c.hasAttribute('aria-hidden')) c.dataset.pncOwnHidden = '1';
      c.inert = true; c.setAttribute('aria-hidden', 'true');
    } else {
      c.inert = false;
      if (c.dataset.pncOwnHidden) delete c.dataset.pncOwnHidden;   // it was theirs — keep it
      else c.removeAttribute('aria-hidden');
    }
  });
}

function wireMenu() {
  const toggle = $('#navToggle'), menu = $('#navMenu');
  if (!toggle || !menu) return;
  // Explicit close affordance: the hamburger sits UNDER the full-screen overlay,
  // so touch users need a visible way out that isn't picking a destination.
  const closeBtn = el('button', 'nav-menu-close', '✕');
  closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Close menu');
  menu.appendChild(closeBtn);
  const open = (on) => {
    menu.hidden = !on; menu.classList.toggle('is-open', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    document.body.style.overflow = on ? 'hidden' : '';
    setBackgroundInert(menu, on);                                  // trap focus + hide background from AT
    if (on) { const first = menu.querySelector('a'); if (first) first.focus(); }
    else toggle.focus();                                           // restore focus to the trigger
  };
  toggle.addEventListener('click', () => open(menu.hidden));
  menu.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' || e.target === closeBtn || e.target === menu) open(false);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) open(false); });
}

/* ============================ Behaviour: "Request this" prefill ============================ */
function wirePrefill() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-prefill]'); if (!a) return;
    const product = $('#f-product');
    if (product) {
      const want = a.dataset.prefill.toLowerCase();
      const match = Array.from(product.options).find(o => o.value.toLowerCase().includes('cake') && want.includes('cake'))
        || Array.from(product.options).find(o => want.includes(o.value.toLowerCase()));
      if (match) product.value = match.value;
    }
    const notes = $('#f-message');
    if (notes && !notes.value) notes.value = `I'd love to ask about: ${a.dataset.prefill}.`;
    // refresh the affirmation so the card already reflects the prefilled product
    if (typeof window.__pncAffirm === 'function') window.__pncAffirm();
    // land keyboard/SR users inside the card (after the native #order anchor jump) without
    // yanking a <select> open — focus the heading, one frame late.
    const title = document.getElementById('order-title');
    if (title) requestAnimationFrame(() => { try { title.focus({ preventScroll: true }); } catch (err) { title.focus(); } });
  });
}

/* ============================ Behaviour: order affirmation (warm live paraphrase) ============================ */
function wireAffirm() {
  const out = $('#orderAffirm'), form = $('#orderForm');
  if (!out || !form) return;
  const get = (id) => { const e = $(id); return e ? e.value.trim() : ''; };
  const fmtDate = (v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); if (!m) return v;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);            // parse as LOCAL parts (no UTC day-drift)
    // JS silently rolls impossible dates (2026-02-30 → Mar 2); reject those → show the raw string
    if (isNaN(d) || d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) return v;
    return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const artA = (w) => /^[aeiou]/i.test(w) ? 'an' : 'a';    // choose a / an by initial sound
  const compose = () => {
    const occasion = get('#f-occasion'), product = get('#f-product');
    const servings = get('#f-servings'), flavors = get('#f-flavors'), dateRaw = get('#f-date');
    if (!(occasion || product || servings || flavors || dateRaw)) return "Tell us the occasion and we'll shape the rest.";
    const occ = (occasion && occasion !== 'Other') ? occasion.toLowerCase() : '';
    const prod = (product && product !== 'Other') ? product.toLowerCase() : '';
    const jb = occ === 'just because';                     // not an adjective — read it as a trailing phrase
    let s;
    if (occ && prod) s = jb ? `A ${prod}, just because` : `${artA(occ) === 'an' ? 'An' : 'A'} ${occ} ${prod}`;
    else if (prod)   s = `${artA(prod) === 'an' ? 'An' : 'A'} ${prod}`;
    else if (occ)    s = jb ? 'Something, just because' : `Something for ${artA(occ)} ${occ}`;
    else             s = 'Your order';
    if (servings) s += /^serves\b/i.test(servings) ? ` — ${servings}` : ` for ${servings}`;   // avoid "for serves 12"
    if (flavors)  s += ` — ${flavors}`;
    if (dateRaw)  s += ` — around ${fmtDate(dateRaw)}`;
    return s.replace(/\s+/g, ' ').trim() + '.';
  };
  let t = 0;
  const recompute = () => { clearTimeout(t); t = setTimeout(() => { const next = compose(); if (out.textContent !== next) out.textContent = next; }, 400); };
  form.addEventListener('input', recompute);
  form.addEventListener('change', recompute);
  window.__pncAffirm = () => { clearTimeout(t); out.textContent = compose(); };   // immediate refresh (used by prefill)
}

/* ============================ Behaviour: gallery lightbox (real photos only) ============================ */
function wireLightbox() {
  const grid = $('#galleryGrid'); if (!grid) return;
  // build the modal once; nothing extra exists for no-JS users
  const lb = el('div', 'lightbox'); lb.id = 'lightbox'; lb.hidden = true;
  lb.innerHTML =
    '<div class="lightbox-backdrop" data-close></div>' +
    '<figure class="lightbox-figure" role="dialog" aria-modal="true" aria-label="Photo viewer" tabindex="-1">' +
      '<img class="lightbox-img" alt="" />' +
      '<figcaption class="lightbox-cap"></figcaption>' +
    '</figure>' +
    '<button class="lightbox-close" type="button" aria-label="Close photo viewer">✕</button>';
  document.body.appendChild(lb);
  const img = lb.querySelector('.lightbox-img'), cap = lb.querySelector('.lightbox-cap'), closeBtn = lb.querySelector('.lightbox-close');
  let lastTrigger = null;

  const open = (card) => {
    lastTrigger = card;
    const inner = card.querySelector('img');
    img.src = card.dataset.full || (inner && inner.src) || '';
    img.alt = inner ? inner.alt : '';
    cap.textContent = card.dataset.cap || '';
    setBackgroundInert(lb, true);                 // shared helper preserves baked-in aria-hidden (.atmosphere)
    lb.hidden = false; document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };
  const close = () => {
    if (lb.hidden) return;
    lb.hidden = true; document.body.style.overflow = ''; img.src = '';
    setBackgroundInert(lb, false);
    if (lastTrigger) { lastTrigger.focus(); lastTrigger = null; }
  };
  grid.addEventListener('click', (e) => { const c = e.target.closest('.gallery-card--photo'); if (c) open(c); });
  grid.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const c = e.target.closest('.gallery-card--photo'); if (c) { e.preventDefault(); open(c); }
  });
  lb.addEventListener('click', (e) => { if (e.target.closest('[data-close]') || e.target === closeBtn) close(); });
  // keydown on document (not lb) so Esc/Tab work even if a stray click dropped focus to <body>
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'Tab') { e.preventDefault(); closeBtn.focus(); }   // background is inert → only the close button
  });
  // if focus ever lands outside the open modal (e.g. click on the figure gap), pull it back
  document.addEventListener('focusin', (e) => { if (!lb.hidden && !lb.contains(e.target)) closeBtn.focus(); });
}

/* ============================ Behaviour: map facade ============================ */
function wireMap() {
  const btn = $('#mapFacade'); if (!btn) return;
  btn.addEventListener('click', () => {
    const q = encodeURIComponent((PNC.visit || {}).mapsQuery || (PNC.visit || {}).address || '');
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.google.com/maps?q=${q}&output=embed`;
    iframe.title = 'Map to Plume & Crumb'; iframe.loading = 'lazy';
    iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    btn.replaceWith(iframe);
  });
}

/* ============================ Behaviour: order form ============================ */
function wireForm() {
  const form = $('#orderForm'); if (!form) return;
  const status = $('#formStatus'), submit = $('#formSubmit');
  const endpoint = (PNC.order || {}).endpoint || '';
  const email = (PNC.order || {}).email || '';
  let sending = false;

  form.addEventListener('submit', async (e) => {
    if (form._gotcha && form._gotcha.value) { e.preventDefault(); return; }        // bot trap
    if (!form.reportValidity()) { e.preventDefault(); return; }

    if (!endpoint) {
      // No endpoint configured → let the native mailto submit proceed.
      setStatus('Opening your email app to send the request…', 'ok');
      return;
    }
    e.preventDefault();
    if (sending) return;
    sending = true; submit.disabled = true; submit.textContent = 'Sending…';
    setStatus('', '');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('bad status ' + res.status);
      form.reset();
      setStatus("Thank you — your request is in. We'll reply by email soon.", 'ok');
    } catch (err) {
      setStatus(`Something went wrong. Please email us directly at ${email}.`, 'err');
    } finally {
      sending = false; submit.disabled = false; submit.textContent = 'Send request';
    }
  });

  function setStatus(msg, kind) {
    if (!status) return;
    status.textContent = msg;
    status.classList.toggle('is-ok', kind === 'ok');
    status.classList.toggle('is-err', kind === 'err');
  }
}

/* ============================ Behaviour: the global warmth engine ============================
   One value, --warmth (0 cold dawn → 1 golden hour), anchored to the ritual's position: cold
   above it, fully golden below it. Inside the ritual the beat writer (wireRitual) owns the value
   via html[data-ritualActive]. The hero canvas (dawn.js) reads the window.__pncWarmth mirror. */
function wireWarmth() {
  const root = document.documentElement;
  let ticking = false;
  const update = () => {
    // While the ritual owns --warmth (beat-driven), the global scroll model steps aside.
    if (document.documentElement.dataset.ritualActive === '1') { ticking = false; return; }
    // Warmth is anchored to the RITUAL, not raw page-scroll: cold in the pre-dawn hero above it,
    // fully golden once you're past it (the oven is on). This agrees with the ritual's beats at
    // both seams by construction — 0→0.05 entering, 1.0→1.0 leaving — so there is no jump.
    let w;
    const ritual = document.getElementById('ritual');
    if (ritual) {
      const r = ritual.getBoundingClientRect();
      if (r.bottom <= 1) w = 1;                                        // past the ritual → stay golden
      else {                                                           // before it → cold dawn, warming faintly as it nears
        const approach = Math.min(1, Math.max(0, 1 - r.top / (innerHeight || 1)));
        w = approach * approach * 0.08;
      }
    } else {
      const max = document.body.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      w = p * p * (3 - 2 * p);
    }
    w = +w.toFixed(3);
    root.style.setProperty('--warmth', w);
    window.__pncWarmth = w;              // shared value → dawn.js reads this, not getComputedStyle (no jank)
    ticking = false;
  };
  window.__pncSyncWarmth = update;       // the ritual calls this on exit to resync warmth immediately
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  update();
}

/* ============================ boot ============================ */
/* ============================ Behaviour: the ritual scrollytelling ============================
   A sticky SVG dough cross-section (desktop) that splits into folded golden layers as the
   mix→fold→rest→bake→finish beats scroll past, driving --warmth so the oven glow swells into
   the gold case. Skipped on mobile / reduced-motion / no-IO → the elegant static timeline stays. */
function buildStageSVG() {
  const N = 14, cy = 104;
  let layers = '';
  for (let i = 0; i < N; i++) {
    const y = (cy - 4.6 + Math.sin(i * 1.7) * 0.9).toFixed(2);   // subtle uneven = hand-laminated
    const h = (9 + Math.sin(i * 2.3) * 0.6).toFixed(2);
    layers += `<rect class="lam ${i % 2 ? 'dough' : 'butter'}" style="--i:${i}" x="4" y="${y}" width="232" height="${h}" rx="1.5"/>`;
  }
  return `<svg viewBox="0 0 240 210" class="ritual-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="pncSlab"><rect x="10" y="44" width="220" height="120" rx="14"/></clipPath>
      <radialGradient id="pncOven" cx="50%" cy="54%" r="62%">
        <stop offset="0%" stop-color="#FFDE96" stop-opacity="0.95"/>
        <stop offset="45%" stop-color="#E9A23B" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#E9A23B" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="pncCrust" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#C97E33"/><stop offset="100%" stop-color="#8A3B12"/>
      </linearGradient>
      <filter id="pncBlur" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
    </defs>
    <ellipse class="lam-glow" cx="120" cy="150" rx="150" ry="84" fill="url(#pncOven)" filter="url(#pncBlur)"/>
    <g clip-path="url(#pncSlab)">
      <rect class="slab-base" x="10" y="44" width="220" height="120"/>
      <g class="layers">${layers}</g>
      <rect class="lam-crust" x="10" y="44" width="220" height="13" fill="url(#pncCrust)"/>
      <rect class="lam-crust" x="10" y="151" width="220" height="13" fill="url(#pncCrust)"/>
      <path class="lam-ridge" d="M10,55 q11,-9 22,0 t22,0 t22,0 t22,0 t22,0 t22,0 t22,0 t22,0 t22,0 t22,0 L230,44 L10,44 Z" fill="url(#pncCrust)"/>
      <rect class="lam-mass" x="10" y="44" width="220" height="120" rx="14" fill="#E7D2A8"/>
    </g>
    <rect class="slab-edge" x="10" y="44" width="220" height="120" rx="14" fill="none" stroke="rgba(201,126,51,.45)" stroke-width="1.2"/>
  </svg>`;
}

function wireRitual() {
  const section = $('#ritual'), stageHost = $('#ritualStage'), steps = $$('.ritual-step');
  if (!section || !stageHost || !steps.length || !('IntersectionObserver' in window)) return;
  const root = document.documentElement;

  // --- eased, self-terminating warmth writer (owns --warmth while the ritual is active) ---
  let target = null, u = 0, easing = false, rafId = 0;
  const ramp = () => {
    u += (target - u) * 0.12;
    const done = Math.abs(target - u) < 0.002;
    if (done) u = target;
    const v = +u.toFixed(3);
    root.style.setProperty('--warmth', v);
    window.__pncWarmth = v;                 // dawn.js reads this mirror, not getComputedStyle
    if (done) { easing = false; return; }
    rafId = requestAnimationFrame(ramp);
  };
  const setWarmth = (val) => {
    target = val;
    if (!easing) { easing = true; u = (typeof window.__pncWarmth === 'number' ? window.__pncWarmth : u); rafId = requestAnimationFrame(ramp); }
  };

  // Release warmth ownership back to the global scroll model — one writer at the seam.
  const releaseWarmth = () => {
    if (rafId) cancelAnimationFrame(rafId); easing = false;
    delete root.dataset.ritualActive; section.classList.remove('is-live');
    // recompute the position-correct global warmth NOW (not only on the next scroll) so warmth
    // is never stranded at the ritual's terminal value in the section below.
    if (typeof window.__pncSyncWarmth === 'function') window.__pncSyncWarmth();
  };

  // --- desktop stage (SVG + beat scrubbing + warmth ownership); armed only when wide + motion
  //     allowed. On mobile / reduced-motion / no-IO nothing arms → the global scroll model keeps
  //     owning --warmth and the base single-column timeline is the fallback. ---
  const wideMQ = matchMedia('(min-width: 861px)');
  let beatIO = null, guardIO = null, armed = false, lastBeat = 0;
  const arm = () => {
    if (armed || REDUCED || !wideMQ.matches) return;
    stageHost.innerHTML = buildStageSVG();
    section.classList.add('has-stage');
    stageHost.dataset.active = String(lastBeat);   // restore the last beat on re-arm (not always MIX)
    // beat scrubbing: latch the active step (never clear on empty band → no flicker to a default pose)
    beatIO = new IntersectionObserver((ents) => {
      ents.forEach(e => {
        if (!e.isIntersecting) return;
        const i = steps.indexOf(e.target);
        if (i < 0) return;
        lastBeat = i;
        stageHost.dataset.active = String(i);
        const sc = +e.target.dataset.scene;
        if (!isNaN(sc)) setWarmth(sc);
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    steps.forEach(li => beatIO.observe(li));
    // warmth ownership lock — lives ONLY while the stage is armed. The -10% inset keeps the
    // engage/disengage away from the exact hero/ritual boundary (a zero-area edge touch at
    // scrollY 0 otherwise leaves the flag stuck on) and only locks on meaningful overlap.
    guardIO = new IntersectionObserver((ents) => {
      ents.forEach(e => {
        if (e.isIntersecting) { root.dataset.ritualActive = '1'; section.classList.add('is-live'); }
        else releaseWarmth();
      });
    }, { threshold: 0, rootMargin: '-10% 0px -10% 0px' });
    guardIO.observe(section);
    armed = true;
  };
  const disarm = () => {
    if (!armed) return;
    if (beatIO) { beatIO.disconnect(); beatIO = null; }
    if (guardIO) { guardIO.disconnect(); guardIO = null; }
    releaseWarmth();                                  // never let the lock survive teardown
    section.classList.remove('has-stage'); stageHost.innerHTML = ''; stageHost.removeAttribute('data-active');
    armed = false;
  };
  arm();
  const onMQ = () => { wideMQ.matches ? arm() : disarm(); };
  wideMQ.addEventListener ? wideMQ.addEventListener('change', onMQ) : wideMQ.addListener(onMQ);
}

function wireDawnHero() {
  const canvas = $('#dawnCanvas'); if (!canvas) return;
  const start = () => import('./dawn.js')
    .then(m => {
      const ctrl = m.default(canvas, {
        getWarmth: () => (typeof window.__pncWarmth === 'number' ? window.__pncWarmth
          : (+getComputedStyle(document.documentElement).getPropertyValue('--warmth') || 0)),
      });
      // Canvas took over successfully → hand the beam off from the CSS sky.
      if (ctrl) { const atmo = $('.atmosphere'); if (atmo) atmo.classList.remove('is-static'); }
    })
    .catch(() => { /* any failure → leave .is-static so the CSS ember-sky shows */ });
  // Defer past first paint so the canvas never blocks LCP.
  ('requestIdleCallback' in window) ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 1200);
}

function boot() {
  // Keep the CSS fallback sky during load; the canvas removes this once it inits.
  const atmo = $('.atmosphere'); if (atmo) atmo.classList.add('is-static');

  renderHero(); renderRitual(); renderCase(); renderOrder();
  renderCraft(); renderGallery(); renderSocial(); renderVisit(); renderFooter();

  wireReveal(); wireNavState(); wireMenu(); wirePrefill(); wireMap(); wireForm(); wireAffirm(); wireWarmth();
  wireLightbox(); wireRitual(); wireDawnHero();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
