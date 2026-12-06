/* =============================================================================
   PLUME & CRUMB — V2 "THE DAWN BAKE" — dawn.js
   The cinematic hero: a dark 4am kitchen with ONE soft warm shaft of light and
   fine flour motes that drift on a lazy convection current, near-invisible in
   the dark but flaring gently as they cross the beam. Pure Canvas2D, zero
   dependencies, one managed canvas.

   Design (from the design-panel spec): the "wow" is light behaviour, not an
   object. Motes are only visible BECAUSE of the light (beamGain), real
   foreground bokeh drifts at a different parallax rate (the most filmic cue),
   and everything warms with --warmth as you scroll ("the first light of the
   morning growing over the headline").

   Resilience: imports nothing (a broken CDN can't touch it). getContext + sprite
   pre-render + first frame must all succeed before app.js removes `.is-static`,
   so every unhappy path lands on the CSS ember-sky. Honors reduced-motion (live),
   pauses when hidden or scrolled offscreen, caps DPR, auto-downgrades on low FPS,
   and tears every listener down on destroy().

   API:  export default initDawn(canvas, { getWarmth }) → { destroy, pause, resume } | null
   ============================================================================= */

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
function smooth(edge0, edge1, x) { const t = clamp((x - edge0) / (edge1 - edge0), 0, 1); return t * t * (3 - 2 * t); }
function mix3(c0, c1, c2, t) {          // two-segment colour lerp → [r,g,b]
  const m = t < 0.5 ? [c0, c1, t / 0.5] : [c1, c2, (t - 0.5) / 0.5];
  const [a, b, k] = m;
  return [Math.round(lerp(a[0], b[0], k)), Math.round(lerp(a[1], b[1], k)), Math.round(lerp(a[2], b[2], k))];
}
const DAWN_CREAM = [255, 243, 214], GOLD = [255, 222, 150], HONEY = [255, 207, 122];

export default function initDawn(canvas, opts = {}) {
  const getWarmth = typeof opts.getWarmth === 'function' ? opts.getWarmth : () => 0;
  let ctx;
  try { ctx = canvas.getContext('2d'); } catch (e) { return null; }
  if (!ctx) return null;

  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileMQ = matchMedia('(max-width: 760px), (pointer: coarse)');

  /* ---- state ---- */
  let W = 0, H = 0, dpr = 1, diag = 0, isMobile = mobileMQ.matches;
  let running = false, rafId = 0, last = 0, t = 0;
  let uWarmth = 0;                                   // eased internal warmth
  const cam = { x: 0, y: 0 }, targetCam = { x: 0, y: 0 };
  let scrollP = 0;
  let destroyed = false;
  let heroEl = null;                                 // resolved once at init (not per frame)

  /* ---- perf tiers (0 high · 1 mid · 2 low). first-to-drop: shimmer→fgBlur→godrays→motes ---- */
  const TIERS = [
    { mote: 1.0, godrays: 6, shimmer: true, fgBlur: true },
    { mote: 0.7, godrays: 3, shimmer: false, fgBlur: false },
    { mote: 0.45, godrays: 0, shimmer: false, fgBlur: false },
  ];
  let tier = isMobile ? 2 : 0;
  const fpsWin = []; let downWindows = 0;

  /* ---- beam geometry (source off-canvas upper-right, aimed at the floor) ---- */
  let S = { x: 0, y: 0 }, floor = { x: 0, y: 0 }, dir = { x: 0, y: 0 }, beamAngle = 0, beamLen = 0, beamW = 0;
  function computeBeam() {
    S = { x: 0.86 * W, y: -0.12 * H };
    floor = { x: 0.34 * W, y: 0.92 * H };
    const dx = floor.x - S.x, dy = floor.y - S.y, len = Math.hypot(dx, dy) || 1;
    dir = { x: dx / len, y: dy / len };
    beamAngle = Math.atan2(dir.y, dir.x);
    beamLen = 1.5 * diag;
    beamW = 0.16 * W;
  }

  /* ---- pre-rendered soft mote sprites (3 blur mips) — no per-frame shadowBlur ---- */
  let sprites = [];
  function makeSprite(spread) {
    const s = 64, c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d'), r = s / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, 'rgba(255,235,196,1)');
    grad.addColorStop(0.32 + spread * 0.12, 'rgba(255,240,214,0.5)');
    grad.addColorStop(1, 'rgba(255,240,214,0)');
    g.fillStyle = grad; g.fillRect(0, 0, s, s);
    return c;
  }
  function createSprites() { sprites = [makeSprite(0), makeSprite(0.5), makeSprite(1.1)]; }  // crisp/soft/very-soft

  /* ---- beam cache: bake cross×length light into one offscreen (rebuilt rarely) ---- */
  let beamCanvas = null, beamW_cache = 0, cachedWarmthBucket = -1;
  function buildBeamCache(warmth) {
    const scale = 0.5;                                  // soft upscale later = free blur
    const WID = beamW * 2.6, LEN = beamLen;
    const cw = Math.max(2, Math.ceil(LEN * scale)), ch = Math.max(2, Math.ceil(WID * scale));
    if (!beamCanvas) beamCanvas = document.createElement('canvas');
    beamCanvas.width = cw; beamCanvas.height = ch; beamW_cache = WID;
    const g = beamCanvas.getContext('2d');
    g.clearRect(0, 0, cw, ch);
    const [r, gg, b] = mix3(DAWN_CREAM, GOLD, HONEY, warmth);
    const rgba = (a) => `rgba(${r},${gg},${b},${a})`;
    const yc = ch / 2;
    g.globalCompositeOperation = 'lighter';
    // three stacked cross-gradient passes → volumetric width falloff (alphas kept 0.04–0.22)
    const passes = [
      { half: (beamW * 2.6 / 2) * scale, stops: [[0, 0], [0.5, 0.05], [1, 0]] },   // halo
      { half: (beamW * 1.35 / 2) * scale, stops: [[0, 0], [0.42, 0.10], [0.5, 0.15], [0.58, 0.10], [1, 0]] }, // body
      { half: (beamW * 0.55 / 2) * scale, stops: [[0, 0], [0.5, 0.22], [1, 0]] },   // core
    ];
    passes.forEach(p => {
      const grad = g.createLinearGradient(0, yc - p.half, 0, yc + p.half);
      p.stops.forEach(([o, a]) => grad.addColorStop(o, rgba(a)));
      g.fillStyle = grad; g.fillRect(0, yc - p.half, cw, p.half * 2);
    });
    // god-ray streaks (window-slat hint) — jittered, tier-gated, cheap additive lines
    const nRays = TIERS[tier].godrays;
    for (let i = 0; i < nRays; i++) {
      const off = (i / Math.max(1, nRays - 1) - 0.5) * beamW * 0.9 * scale;
      const seed = Math.sin(i * 91.7) * 0.5;            // fixed per-streak jitter (organic, not a comb)
      g.fillStyle = rgba(0.03);
      g.fillRect(0, yc + off + seed * 6 * scale, cw, Math.max(1, beamW * 0.03 * scale));
    }
    // lengthwise falloff: fade in first 12%, hold, fade out last 30% (multiply alpha)
    g.globalCompositeOperation = 'destination-in';
    const lg = g.createLinearGradient(0, 0, cw, 0);
    lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.12, 'rgba(0,0,0,1)');
    lg.addColorStop(0.7, 'rgba(0,0,0,1)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = lg; g.fillRect(0, 0, cw, ch);
    g.globalCompositeOperation = 'source-over';
    cachedWarmthBucket = Math.round(warmth / 0.02);
  }

  /* ---- floor hot-spot sprite (marries canvas beam into the CSS oven glow) ---- */
  let hotspot = null;
  function makeHotspot() {
    const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d'), r = s / 2, grad = g.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, 'rgba(255,222,150,0.9)'); grad.addColorStop(0.5, 'rgba(233,162,59,0.28)'); grad.addColorStop(1, 'rgba(233,162,59,0)');
    g.fillStyle = grad; g.fillRect(0, 0, s, s); hotspot = c;
  }

  /* ---- flour motes ---- */
  let motes = [];
  function baseCount() { return isMobile ? 26 : Math.min(90, Math.round((W * H) / 26000)); }
  function makeMote(fresh) {
    const fg = Math.random() < 0.22;
    const z = fg ? Math.random() * 0.32 : 0.5 + Math.random() * 0.5;   // 0 near/large/soft … 1 far/small/sharp
    return {
      x: Math.random() * W, y: Math.random() * H, z, fg,
      r: lerp(7, 1.1, z), baseA: lerp(0.10, 0.5, z),
      dx: (Math.random() - 0.5) * 6, dy: lerp(13, 5, z),   // near motes sink a little faster (depth cue)
      phase: Math.random() * Math.PI * 2,
      fade: fresh ? 0 : 1,            // ease respawns in
      mip: z < 0.33 ? 2 : z < 0.66 ? 1 : 0,
    };
  }
  function spawnMotes() {
    const n = Math.round(baseCount() * TIERS[tier].mote);
    motes = []; for (let i = 0; i < n; i++) motes.push(makeMote(false));
  }
  function updateMotes(dt) {
    for (const m of motes) {
      // a lazy shared convection current so motion reads as warm air, not linear snow
      const windX = 7 * Math.sin(m.y * 0.006 + t * 0.18);
      const windY = -5 * Math.cos(m.x * 0.005 + t * 0.13);
      m.x += (m.dx + windX) * dt;
      m.y += (m.dy + windY) * dt;
      m.phase += dt * 0.6;
      if (m.fade < 1) m.fade = Math.min(1, m.fade + dt / 0.8);
      if (m.y > H + 20) { Object.assign(m, makeMote(true), { y: -20, x: Math.random() * W }); }
      else if (m.x < -20) m.x = W + 20; else if (m.x > W + 20) m.x = -20;
    }
  }

  /* ---- draw ---- */
  function drawBeam(shaftAlpha) {
    if (!beamCanvas) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = shaftAlpha;
    ctx.translate(S.x + cam.x * 8, S.y + cam.y * 8);
    ctx.rotate(beamAngle + cam.x * 0.0087);           // ~0.5° lean toward cursor
    ctx.drawImage(beamCanvas, 0, -beamW_cache / 2, beamLen, beamW_cache);
    ctx.restore();
    // floor hot-spot (glued to CSS glow), grows with warmth
    if (hotspot) {
      const hs = W * (0.55 + 0.35 * uWarmth);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (0.35 + uWarmth * 0.5) * 0.6;
      ctx.drawImage(hotspot, floor.x - hs / 2 + cam.x * 6, floor.y - hs / 2 + cam.y * 6, hs, hs);
      ctx.restore();
    }
  }
  function drawMotes(sceneAlpha) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const halfW = beamW * 0.9;
    for (const m of motes) {
      // lighting from the mote's true position vs the shared beam line
      const rx = m.x - S.x, ry = m.y - S.y;
      const d = Math.abs(rx * dir.y - ry * dir.x);          // perpendicular distance (dir is unit)
      const proj = rx * dir.x + ry * dir.y, tLen = proj / beamLen;
      const inBeam = smooth(halfW, halfW * 0.35, d);
      const lenFall = smooth(0, 0.12, tLen) * (1 - smooth(0.7, 1.0, tLen));
      const gain = 0.06 + inBeam * lenFall * (0.9 + 0.25 * Math.sin(m.phase + t));
      const a = clamp(m.baseA * gain * m.fade * (1 + 0.15 * uWarmth), 0, 1) * sceneAlpha;
      if (a < 0.004) continue;
      const size = m.r * (0.85 + 0.3 * inBeam);
      const px = m.fg ? cam.x * 30 : cam.x * 14, py = m.fg ? cam.y * 30 : cam.y * 14;
      ctx.globalAlpha = a;
      const spr = sprites[m.mip];
      ctx.drawImage(spr, m.x + px - size, m.y + py - size, size * 2, size * 2);
    }
    ctx.restore();
  }

  /* ---- heat-shimmer (priciest, first to drop; reads an offscreen copy to avoid feedback) ---- */
  let shimBuf = null;
  function drawShimmer() {
    if (!TIERS[tier].shimmer) return;
    const bandY = H * 0.72, bandH = H * 0.2;
    if (bandH < 8) return;
    if (!shimBuf) shimBuf = document.createElement('canvas');
    const bw = Math.ceil(W * dpr), bh = Math.ceil(bandH * dpr);
    if (shimBuf.width !== bw || shimBuf.height !== bh) { shimBuf.width = bw; shimBuf.height = bh; }  // only realloc on size change
    const bg = shimBuf.getContext('2d');
    bg.setTransform(dpr, 0, 0, dpr, 0, 0);
    bg.clearRect(0, 0, W, bandH);
    bg.drawImage(canvas, 0, bandY * dpr, W * dpr, bandH * dpr, 0, 0, W, bandH);   // copy the floor band out
    const slices = 18, sh = bandH / slices, amp = (1.2 + uWarmth * 1.8);
    ctx.save();
    ctx.clearRect(0, bandY, W, bandH);
    for (let i = 0; i < slices; i++) {
      const sy = i * sh, off = Math.sin(t * 1.3 + i * 0.6) * amp;
      ctx.drawImage(shimBuf, 0, sy * dpr, W * dpr, sh * dpr, off, bandY + sy, W, sh);
    }
    ctx.restore();
  }

  /* ---- one composited frame ---- */
  function render(dt) {
    // ease camera + warmth
    cam.x += (targetCam.x - cam.x) * 0.05; cam.y += (targetCam.y - cam.y) * 0.05;
    let target = 0; try { target = +getWarmth() || 0; } catch (e) {}
    uWarmth += (target - uWarmth) * 0.08;
    if (Math.round(uWarmth / 0.02) !== cachedWarmthBucket) buildBeamCache(uWarmth);

    // scroll progress from the hero's own rect (loop is paused when fully offscreen)
    if (heroEl) { const top = heroEl.getBoundingClientRect().top; scrollP = clamp(-top / (H || 1), 0, 1); }
    targetCam.y = scrollP * 0.6;
    // dissolve fully to 0 BEFORE the IO pauses at scrollP≈1, so no faint beam is
    // left frozen on the fixed canvas to bleed through the next (translucent) section.
    const sceneAlpha = 1 - smooth(0.0, 0.7, scrollP);

    ctx.clearRect(0, 0, W, H);
    if (sceneAlpha <= 0.01) return;
    const breath = 0.92 + 0.08 * Math.sin(t * 0.5);
    const shaftAlpha = (0.5 + 0.5 * uWarmth) * breath * sceneAlpha;
    drawBeam(shaftAlpha);
    drawMotes(sceneAlpha);
    drawShimmer();
  }

  /* ---- fps sampler → tier downgrade (hysteresis) ---- */
  function sampleFps(dtMs) {
    fpsWin.push(dtMs); if (fpsWin.length > 45) fpsWin.shift();
    if (fpsWin.length < 45) return;
    const avg = fpsWin.reduce((s, v) => s + v, 0) / fpsWin.length;
    if (avg > 22 && tier < 2) { if (++downWindows >= 2) { tier++; downWindows = 0; fpsWin.length = 0; retier(); } }
    else if (avg < 14 && tier > 0) { tier--; fpsWin.length = 0; retier(); }
    else downWindows = 0;
  }
  function retier() { spawnMotes(); buildBeamCache(uWarmth); }   // god-ray count lives in the beam cache

  /* ---- loop ---- */
  function frame(now) {
    if (!running) return;
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.05) dt = 0.05;                          // clamp so tab-return / scroll-back never teleports motes
    t += dt;
    updateMotes(dt);
    render(dt);
    sampleFps(dt * 1000);
    rafId = requestAnimationFrame(frame);
  }
  function start() { if (running || destroyed) return; running = true; last = performance.now(); rafId = requestAnimationFrame(frame); }
  function stop() { running = false; if (rafId) cancelAnimationFrame(rafId), rafId = 0; }

  /* ---- reduced-motion: one static lit pose, no loop ---- */
  function paintStatic() {
    stop(); t = 0; uWarmth = clamp(+getWarmth() || 0, 0, 1);
    buildBeamCache(uWarmth);
    // freeze ~14 motes inside the beam
    motes = []; for (let i = 0; i < 14; i++) { const m = makeMote(false); m.fade = 1; motes.push(m); }
    ctx.clearRect(0, 0, W, H);
    drawBeam(0.5 + 0.5 * uWarmth); drawMotes(1);
  }

  /* ---- sizing ---- */
  function resize() {
    W = innerWidth; H = innerHeight || document.documentElement.clientHeight;
    diag = Math.hypot(W, H);
    isMobile = mobileMQ.matches;
    dpr = Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 2);
    canvas.width = Math.ceil(W * dpr); canvas.height = Math.ceil(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    computeBeam(); buildBeamCache(uWarmth); spawnMotes();
  }

  /* ---- gates + listeners ---- */
  let resizeT = 0;
  const onResize = () => {
    if (destroyed) return;
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (destroyed) return; resize(); if (reduceMQ.matches) paintStatic(); }, 150);
  };
  const onPointer = (e) => { targetCam.x = clamp(e.clientX / W - 0.5, -0.5, 0.5) * 2; targetCam.y = clamp(e.clientY / H - 0.5, -0.5, 0.5) * 2; };
  const onVis = () => {
    if (document.visibilityState === 'hidden') { stop(); ctx.clearRect(0, 0, W, H); }
    else if (!reduceMQ.matches && onscreen) { last = performance.now(); start(); }
  };
  const onReduce = () => { if (reduceMQ.matches) paintStatic(); else if (onscreen && document.visibilityState === 'visible') { last = performance.now(); start(); } };

  let onscreen = true, io = null;

  /* ---- init (must fully succeed before app.js removes .is-static) ---- */
  try {
    heroEl = document.getElementById('hero');
    createSprites(); makeHotspot(); resize();
    // first frame — if this throws, clean up and return null so the CSS sky stays
    if (reduceMQ.matches) paintStatic(); else { render(0); }
  } catch (e) { destroyed = true; stop(); clearTimeout(resizeT); return null; }

  // Observers + listeners attach ONLY after a successful init, so the failure
  // path above leaks nothing (no stray observer can start a loop post-return).
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((ents) => {
      for (const e of ents) {
        onscreen = e.isIntersecting && e.intersectionRatio > 0;
        if (!onscreen) { stop(); ctx.clearRect(0, 0, W, H); }   // leave no frozen frame on the fixed canvas
        else if (!reduceMQ.matches && document.visibilityState === 'visible') { last = performance.now(); start(); }
      }
    }, { threshold: 0, rootMargin: '0px' });
    if (heroEl) io.observe(heroEl);
  }

  addEventListener('resize', onResize, { passive: true });
  addEventListener('orientationchange', onResize, { passive: true });
  // The atmosphere is pointer-events:none, so listen on window (removed in destroy()).
  addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  reduceMQ.addEventListener ? reduceMQ.addEventListener('change', onReduce) : reduceMQ.addListener(onReduce);

  if (!reduceMQ.matches && document.visibilityState === 'visible') start();

  return {
    pause: stop,
    resume: () => { if (!reduceMQ.matches && onscreen && document.visibilityState === 'visible') { last = performance.now(); start(); } },
    destroy() {
      destroyed = true; stop(); clearTimeout(resizeT);   // cancel any pending debounced resize
      removeEventListener('resize', onResize); removeEventListener('orientationchange', onResize);
      removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
      reduceMQ.removeEventListener ? reduceMQ.removeEventListener('change', onReduce) : reduceMQ.removeListener(onReduce);
      if (io) io.disconnect();
      const atmo = canvas.closest('.atmosphere'); if (atmo) atmo.classList.add('is-static');
    },
  };
}
