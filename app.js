/* El Salvador y el Bitcoin — motor de presentación.
   Una sola app: audiencia (index.html), presentador (?presenter), miniatura (?embed).
   Parámetros: ?slide=N&beat=M (1-based, slide también acepta el id), ?static (sin animaciones). */
(() => {
  'use strict';

  const DECK = window.DECK;
  const Q = new URLSearchParams(location.search);
  const MODE = Q.has('presenter') ? 'presenter' : Q.has('embed') ? 'embed' : 'audience';
  const STATIC = Q.has('static');
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const W = 1920, H = 1080;
  const body = document.body;

  // ───────────────────────── helpers
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mod = (a, n) => ((a % n) + n) % n;
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // **bold**, *em* and line breaks (after escaping)
  const md = s => esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\n/g, '<br>');
  // Spanish number format: 7.825 · 1.400 · 91,8
  const fmtNum = (v, dec = 0) => {
    let [i, f] = Math.abs(v).toFixed(dec).split('.');
    if (i.length >= 4) i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (v < 0 ? '−' : '') + i + (f ? ',' + f : '');
  };
  const mmss = ms => {
    const t = Math.max(0, Math.floor(ms / 1000));
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutExpo = t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const ACCENTS = ['blue', 'orange', 'green', 'red', 'ink'];
  const acc = (a, dflt) => 'acc-' + (ACCENTS.includes(a) ? a : dflt);

  if (!DECK || !Array.isArray(DECK.slides) || !DECK.slides.length) {
    body.innerHTML = '<p style="font:24px sans-serif;padding:48px">No se encontró <code>content.js</code> (window.DECK).</p>';
    return;
  }

  // ───────────────────────── deck model
  const META = DECK.meta || {};
  const TL = DECK.timeline || {};
  const TY = TL.y != null ? TL.y : 930;
  const EVENTS = Array.isArray(TL.events) ? TL.events : [];
  const ERAS = Array.isArray(TL.eras) ? TL.eras : [];
  const EVX = new Map(EVENTS.map(e => [e.id, e.x]));
  const SLIDES = DECK.slides;
  SLIDES.forEach(sl => {
    if (!Array.isArray(sl.beats) || !sl.beats.length) sl.beats = [{}];
    if (!Array.isArray(sl.elements)) sl.elements = [];
    if (!Array.isArray(sl.anchor)) sl.anchor = [0, 0];
  });
  const FLAT = [];
  const FIRST = [];
  SLIDES.forEach((sl, s) => { FIRST[s] = FLAT.length; sl.beats.forEach((_, b) => FLAT.push({ s, b })); });
  const LAST = FLAT.length - 1;
  const gOf = (s, b) => {
    s = clamp(s, 0, SLIDES.length - 1);
    return FIRST[s] + clamp(b, 0, SLIDES[s].beats.length - 1);
  };
  const gFromURL = () => {
    const sp = Q.get('slide');
    if (sp == null) return 0;
    let s = /^\d+$/.test(sp) ? parseInt(sp, 10) - 1 : SLIDES.findIndex(x => x.id === sp);
    if (s < 0) s = 0;
    const b = Math.max(0, (parseInt(Q.get('beat'), 10) || 1) - 1);
    return gOf(s, b);
  };

  // Deterministic state at global beat g: replay every show/hide/rail/cam op from the start.
  function replay(g) {
    const vis = new Map();
    let order = 0, rail = null, cam = null, preview = false;
    const dim = new Set();
    for (let i = 0; i <= g; i++) {
      const { s, b } = FLAT[i];
      const bt = SLIDES[s].beats[b] || {};
      if (b === 0) { cam = null; dim.clear(); }
      for (const id of bt.hide || []) vis.delete(id);
      for (const id of bt.dim || []) dim.add(id); // pushed to the background (still visible, faded)
      for (const id of bt.show || []) { vis.delete(id); vis.set(id, ++order); dim.delete(id); }
      if (bt.rail && EVX.has(bt.rail)) rail = bt.rail;
      if (bt.cam != null) cam = bt.cam;
      preview = i === g && !!bt.preview; // only the beat that asks for it
    }
    return { g, s: FLAT[g].s, b: FLAT[g].b, vis, rail, cam, preview, dim };
  }

  // ───────────────────────── sync between windows (works from file://)
  // primary: direct window references (opener / window.open handle / iframe) + postMessage
  // fallbacks: BroadcastChannel, localStorage 'storage' event
  const SID = Math.random().toString(36).slice(2, 10);
  let seq = 0;
  const peers = new Set();
  const seen = new Set();
  let onSync = () => {};
  let bc = null;
  try { bc = new BroadcastChannel('deck-sync'); bc.onmessage = e => recv(e.data); } catch (_) { bc = null; }
  function send(m) {
    if (MODE === 'embed') return;
    const msg = Object.assign({}, m, { __deck: 1, sid: SID, role: MODE, id: SID + ':' + (++seq) });
    for (const w of peers) {
      try { if (w.closed) peers.delete(w); else w.postMessage(msg, '*'); } catch (_) { peers.delete(w); }
    }
    try { if (window.opener && !window.opener.closed) window.opener.postMessage(msg, '*'); } catch (_) { /* cross-context */ }
    try { if (bc) bc.postMessage(msg); } catch (_) { /* closed */ }
    try { localStorage.setItem('deck-sync', JSON.stringify(Object.assign({ t: Date.now() }, msg))); } catch (_) { /* storage off */ }
  }
  function recv(m) {
    if (!m || !m.__deck || m.sid === SID || seen.has(m.id)) return;
    seen.add(m.id);
    if (seen.size > 400) seen.delete(seen.values().next().value);
    onSync(m);
  }
  window.addEventListener('message', e => {
    const m = e.data;
    if (!m || !m.__deck) return;
    if (MODE === 'audience' && e.source && e.source !== window && m.role === 'presenter') peers.add(e.source);
    recv(m);
  });
  window.addEventListener('storage', e => {
    if (e.key !== 'deck-sync' || !e.newValue) return;
    try { recv(JSON.parse(e.newValue)); } catch (_) { /* malformed */ }
  });

  const baseURL = () => location.href.split('#')[0].split('?')[0];
  const posQuery = g => `slide=${FLAT[g].s + 1}&beat=${FLAT[g].b + 1}`;
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  };
  const NEXT_KEYS = ['ArrowRight', 'ArrowDown', ' ', 'Spacebar', 'PageDown', 'Enter'];
  const PREV_KEYS = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'];

  // ═════════════════════════════════════════ AUDIENCE / EMBED
  function buildAudience() {
    body.classList.add(MODE);
    if (STATIC) body.classList.add('static');
    if (REDUCED) body.classList.add('reduced');
    document.title = META.title || document.title;

    const NS = 'http://www.w3.org/2000/svg';
    const viewport = el('div'); viewport.id = 'viewport';
    const grid = el('div'); grid.id = 'grid';
    const stage = el('div'); stage.id = 'stage';
    const world = el('div'); world.id = 'world';
    const hud = el('div'); hud.id = 'hud';
    stage.append(world, hud);
    viewport.append(grid, stage);
    body.append(viewport);

    const GRAIN = "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.75' numOctaves='2' seed='7'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.4 2.65'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>";
    document.documentElement.style.setProperty('--grain', `url("data:image/svg+xml,${encodeURIComponent(GRAIN)}")`);
    const DOT = "<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><circle cx='24' cy='24' r='1.6' fill='#FAF5EC' fill-opacity='.11'/></svg>";
    grid.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(DOT)}")`;

    // ── rail (signature): green dollar line + orange bitcoin line (solid → dashed)
    const railXs = ERAS.flatMap(e => [e.from, e.to]).concat(EVENTS.map(e => e.x));
    const RX0 = railXs.length ? Math.min(...railXs) : 0;
    const RX1 = railXs.length ? Math.max(...railXs) : 0;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'rail-svg');
    svg.setAttribute('width', RX1 + 400);
    svg.setAttribute('height', TY + 200);
    const lines = () => ERAS.map(e => {
      const btc = e.currency === 'bitcoin';
      const y = btc ? TY + 9 : TY - 9;
      const cls = btc ? 'r-btc' + (e.style === 'dashed' ? ' dashed' : '') : 'r-dollar';
      return `<line class="${cls}" x1="${e.from}" x2="${e.to}" y1="${y}" y2="${y}"/>`;
    }).join('');
    svg.innerHTML =
      `<defs><clipPath id="rail-clip"><rect id="rail-clip-r" x="${RX0 - 20}" y="${TY - 80}" width="0" height="160"/></clipPath></defs>` +
      `<g class="rail-ghost">${lines()}</g><g clip-path="url(#rail-clip)">${lines()}</g>` +
      EVENTS.map(e => `<g class="ev-g" data-ev="${esc(e.id)}"><circle class="r-halo" cx="${e.x}" cy="${TY}" r="22"/>` +
        `<circle class="r-node" cx="${e.x}" cy="${TY}" r="20"/><circle class="r-node-in" cx="${e.x}" cy="${TY}" r="7"/></g>`).join('');
    world.append(svg);
    const clipRect = svg.querySelector('#rail-clip-r');
    const evDom = new Map();
    for (const e of EVENTS) {
      const d = el('div', 'ev', `<div class="ev-date">${esc(e.date)}</div><div class="ev-label">${esc(e.label)}</div>`);
      d.style.left = e.x + 'px';
      d.style.top = TY + 'px';
      world.append(d);
      evDom.set(e.id, { div: d, g: svg.querySelector(`.ev-g[data-ev="${e.id}"]`), x: e.x });
    }

    // ── elements
    const FX = {
      title: 'rise', photo: 'zoom', card: 'pop', stat: 'zoom', definition: 'slideL', stamp: 'slam', list: 'slideR',
      donut: 'pop', split: 'slideL', sparkline: 'zoom', vote: 'pop', compare: 'slideL', phone: 'slideR', social: 'pop',
      quote: 'slideL', article: 'pop', question: 'pop', chip: 'pop', sources: 'rise', kahoot: 'fade', puzzle: 'pop',
      qrmenu: 'slideR', invoice: 'zoom', ardoise: 'slideL', tablecard: 'slideR', chart_ca: 'slideL', chart_cash: 'slideR', scenariostrip: 'rise', ganttboard: 'zoom'
    };
    const ELS = new Map();
    SLIDES.forEach((sl, s) => sl.elements.forEach(d => {
      const R = RENDER[d.type];
      if (!R || !d.id) { console.warn('[deck] elemento ignorado:', d.id, d.type); return; }
      const at = Array.isArray(d.at) ? d.at : [0, 0];
      const node = el('div', `el t-${d.type} fx-${FX[d.type] || 'pop'}`);
      node.dataset.id = d.id;
      node.style.left = (sl.anchor[0] + at[0]) + 'px';
      node.style.top = (sl.anchor[1] + at[1]) + 'px';
      if (d.w) node.style.width = d.w + 'px';
      const inner = el('div', 'el-in', R(d, sl));
      if (d.tilt) inner.style.setProperty('--tilt', d.tilt + 'deg');
      node.append(inner);
      world.append(node);
      ELS.set(d.id, { node, d, s });
    }));
    for (const sl of SLIDES) for (const bt of sl.beats) for (const id of [...(bt.show || []), ...(bt.hide || [])]) {
      if (!ELS.has(id)) console.warn('[deck] id desconocido en beats:', id);
    }

    // ── HUD
    hud.innerHTML =
      '<div class="hud-brand"><b></b>CHEF SIGNATURE IA · CENTRALE LILLE</div>' +
      '<div class="hud-chip"><span class="cur"><i class="usd"></i><i class="btc"></i></span><span class="lbl"></span></div>' +
      '<div class="hud-legend"><span><i class="usd"></i>Diagnostic & Marché</span><span><i class="btc"></i>Produit & Plan</span>' +
      '<span><i class="vol"></i>Crash-test & Décision</span></div>' +
      '<div class="hud-progress"><i></i></div>';
    const hudChip = hud.querySelector('.hud-chip');
    const hudBtc = hud.querySelector('.hud-chip .btc');
    const hudLbl = hud.querySelector('.hud-chip .lbl');
    const hudProg = hud.querySelector('.hud-progress i');

    // ── text fitting (after fonts load): shrink display text that would overflow its box
    function fitAll() {
      world.querySelectorAll('.s-num, .sp-big, .ti-text, .kh-title, .stamp span, .vt-score, .dn-center, .ph-bal, .card h3, .qn h3').forEach(n => {
        n.style.fontSize = '';
        let fs = parseFloat(getComputedStyle(n).fontSize);
        for (let i = 0; i < 6 && n.scrollWidth > n.clientWidth + 1; i++) {
          fs *= Math.max(.55, n.clientWidth / n.scrollWidth) * .985;
          n.style.fontSize = fs.toFixed(1) + 'px';
        }
      });
      dateW.clear();
    }
    const dateW = new Map();
    const dateWidth = id => {
      if (!dateW.has(id)) dateW.set(id, evDom.get(id).div.querySelector('.ev-date').offsetWidth || 1200);
      return dateW.get(id);
    };

    // ── camera
    let S = 1, gw = 0, gh = 0;
    const cam = { x: W / 2, y: H / 2, z: 1, r: 0 };
    let flight = null, railTw = null, looping = false, railProg = RX0 - 20;
    const camEq = (a, b) => Math.abs(a.x - b.x) < .5 && Math.abs(a.y - b.y) < .5 && Math.abs(a.z - b.z) < 1e-4 && Math.abs(a.r - b.r) < 1e-3;

    function applyCam() {
      world.style.transform = `translate(${W / 2}px,${H / 2}px) rotate(${cam.r}deg) scale(${cam.z}) translate(${-cam.x}px,${-cam.y}px)`;
      const k = S * cam.z, tile = 48 * k;
      grid.style.backgroundSize = `${tile}px ${tile}px`;
      grid.style.backgroundPosition = `${mod(gw / 2 - cam.x * k, tile)}px ${mod(gh / 2 - cam.y * k, tile)}px`;
      grid.style.transform = `rotate(${cam.r}deg)`;
      grid.style.opacity = clamp((tile - 7) / 16, 0, 1).toFixed(3);
    }
    function fitStage() {
      S = Math.min(innerWidth / W, innerHeight / H);
      // the grid is a square centred on the viewport (= camera centre), large enough to cover it at any rotation
      const D = Math.ceil(Math.hypot(innerWidth, innerHeight)) + 200;
      gw = gh = D;
      Object.assign(grid.style, { width: D + 'px', height: D + 'px', left: (innerWidth - D) / 2 + 'px', top: (innerHeight - D) / 2 + 'px' });
      stage.style.transform = `translate(-50%,-50%) scale(${S})`;
      applyCam();
    }
    function fitBox(x0, y0, x1, y1, pad) {
      const w = (x1 - x0) * pad, hh = (y1 - y0) * pad;
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: Math.min(W / w, H / hh), r: 0 };
    }
    function overviewCam() { // all timeline events + intro frame
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const add = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
      SLIDES.filter(sl => sl.kind === 'intro').forEach(sl => add(sl.anchor[0], sl.anchor[1], sl.anchor[0] + W, sl.anchor[1] + H));
      for (const e of EVENTS) add(e.x - 60, TY - 230, e.x + dateWidth(e.id) + 40, TY + 90);
      if (!isFinite(x0)) add(0, 0, W, H);
      return fitBox(x0, y0, x1, y1, 1.06);
    }
    // Teaser shot: the timeline band only (dates + rail), framed big enough to read every date.
    function storyCam() {
      if (!EVENTS.length) return overviewCam();
      const a = EVENTS[0], b = EVENTS[EVENTS.length - 1];
      return fitBox(a.x - 80, TY - 260, b.x + dateWidth(b.id) + 80, TY + 140, 1.04);
    }
    function worldCam() { // every frame of the deck (O key)
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const sl of SLIDES) {
        x0 = Math.min(x0, sl.anchor[0]); y0 = Math.min(y0, sl.anchor[1]);
        x1 = Math.max(x1, sl.anchor[0] + W); y1 = Math.max(y1, sl.anchor[1] + H);
      }
      for (const e of EVENTS) x1 = Math.max(x1, e.x + dateWidth(e.id));
      return fitBox(x0, y0, x1, y1, 1.05);
    }

    function flyTo(t, instant) {
      if (instant || STATIC || REDUCED) {
        flight = null;
        Object.assign(cam, t);
        world.style.willChange = '';
        applyCam();
        return 0;
      }
      const from = Object.assign({}, cam);
      if (camEq(from, t)) return 0;
      const d = Math.hypot(t.x - from.x, t.y - from.y);
      const zmin = Math.min(from.z, t.z);
      const dv = d * zmin / W;                         // distance in screen widths
      const zr = Math.abs(Math.log(t.z / from.z));
      const long = dv > .75 || zr > 1;
      const dur = long ? 1800 : 1100;
      // Prezi-like arc: zoom out mid-flight proportionally to distance
      const dip = dv > .4 ? clamp(1 / (1 + (dv - .4) * 1.1), .3, 1) : 1;
      const l0 = Math.log(from.z), l1 = Math.log(t.z);
      const lc = dip < 1 ? 2 * Math.log(zmin * dip) - (l0 + l1) / 2 : (l0 + l1) / 2;
      flight = { from, to: Object.assign({}, t), l0, l1, lc, dur, t0: performance.now() };
      world.style.willChange = 'transform';
      kick();
      return dur;
    }
    function tweenRail(x, instant) {
      if (instant || STATIC || REDUCED) {
        railTw = null; railProg = x;
        clipRect.setAttribute('width', Math.max(0, railProg - (RX0 - 20)));
        return;
      }
      railTw = { a: railProg, b: x, t0: performance.now() + 150, dur: 1500 };
      kick();
    }
    function kick() { if (!looping) { looping = true; requestAnimationFrame(frame); } }
    function frame(now) {
      let active = false;
      if (flight) {
        const t = clamp((now - flight.t0) / flight.dur, 0, 1);
        const e = easeInOut(t), f = flight;
        const u = 1 - e;
        cam.x = f.from.x + (f.to.x - f.from.x) * e;
        cam.y = f.from.y + (f.to.y - f.from.y) * e;
        cam.r = f.from.r + (f.to.r - f.from.r) * e;
        cam.z = Math.exp(u * u * f.l0 + 2 * e * u * f.lc + e * e * f.l1);
        if (t >= 1) { Object.assign(cam, f.to); flight = null; world.style.willChange = ''; } else active = true;
        applyCam();
      }
      if (railTw) {
        const t = clamp((now - railTw.t0) / railTw.dur, 0, 1);
        railProg = railTw.a + (railTw.b - railTw.a) * easeInOut(t);
        clipRect.setAttribute('width', Math.max(0, railProg - (RX0 - 20)));
        if (t >= 1) railTw = null; else active = true;
      }
      if (active) requestAnimationFrame(frame); else looping = false;
    }

    // ── enter animations
    function countUp(root, delay) {
      root.querySelectorAll('[data-count]').forEach(n => {
        const v = parseFloat(n.dataset.count), dec = parseInt(n.dataset.dec || '0', 10);
        n.textContent = fmtNum(0, dec);
        const t0 = performance.now() + delay, dur = 1500;
        const step = now => {
          const t = clamp((now - t0) / dur, 0, 1);
          n.textContent = fmtNum(v * easeOutExpo(t), dec);
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }
    function enter(item, delay) {
      const n = item.node;
      n.classList.remove('anim');
      n.style.setProperty('--d', Math.round(delay) + 'ms');
      void n.offsetWidth; // restart CSS animations
      n.classList.add('anim');
      countUp(n, delay + 200);
    }

    // ── render state
    let cur = null, overviewOn = false;
    // Event slides: the date + rail band must always stay in frame and no content may sit on it.
    // Zoom is capped so [top of the slide's content … bottom of the rail label] fits between the HUD bars.
    const EV_ZMAX = 1.06, BAND_BOTTOM = TY + 90, HUD_SAFE = 65;
    const contentTop = sl => Math.min(...sl.elements.map(d => (Array.isArray(d.at) ? d.at[1] : 0)), 200);
    function targetCam(st) {
      if (overviewOn) return worldCam();
      if (st.cam === 'overview') return overviewCam();
      if (st.cam === 'story') return storyCam();
      const sl = SLIDES[st.s];
      const c = Object.assign({ x: W / 2, y: H / 2, z: 1, r: 0 }, st.cam && typeof st.cam === 'object' ? st.cam : {});
      let z = c.z > 0 ? c.z : 1, x = sl.anchor[0] + c.x, y = sl.anchor[1] + c.y;
      if (sl.kind === 'event' && EVX.has(sl.event)) {
        const top = sl.anchor[1] + contentTop(sl);
        z = Math.min(z, EV_ZMAX, H / (BAND_BOTTOM - top + HUD_SAFE));
        const hw = W / 2 / z, hh = H / 2 / z;
        const yMin = BAND_BOTTOM - hh, yMax = top - HUD_SAFE / z + hh;
        y = clamp(y, yMin, Math.max(yMin, yMax));
        if (z > 1.01) {
          const ex = EVX.get(sl.event), dw = dateWidth(sl.event);
          const xMin = ex + dw + 40 - hw, xMax = ex - 80 + hw;
          x = clamp(x, xMin, Math.max(xMin, xMax));
        }
      }
      return { x, y, z, r: c.r || 0 };
    }
    function render(g, { animate = false, instant = false } = {}) {
      g = clamp(g, 0, LAST);
      const prev = cur;
      const st = replay(g);
      cur = st;
      overviewOn = false;
      const step = animate && prev && g === prev.g + 1 && !STATIC && !REDUCED;
      const dur = flyTo(targetCam(st), instant || !prev || !animate);

      const beat = SLIDES[st.s].beats[st.b];
      const fresh = step ? (beat.show || []) : [];
      const base = dur > 0 ? Math.min(dur * .45, 780) : 60;
      for (const [id, item] of ELS) {
        const order = st.vis.get(id);
        const n = item.node;
        if (order != null) {
          n.style.zIndex = 10 + order;
          n.classList.add('on');
          n.classList.toggle('dim', st.dim.has(id));
          const k = fresh.indexOf(id);
          if (k >= 0) enter(item, base + k * 160);
        } else {
          n.classList.remove('on', 'anim');
        }
      }

      // rail + event nodes. A `preview` beat lights every date in sequence (teaser of the story)
      // without moving the real progress.
      const railX = st.rail ? EVX.get(st.rail) : RX0 - 20;
      tweenRail(st.preview ? RX1 : railX, instant || !prev || !animate);
      body.classList.toggle('tl-preview', st.preview);
      let k = 0;
      for (const [id, ev] of evDom) {
        const lit = st.preview || (st.rail != null && ev.x <= railX);
        const wasLit = ev.div.classList.contains('lit');
        ev.div.classList.toggle('lit', lit);
        ev.g.classList.toggle('lit', lit);
        ev.div.classList.toggle('cur', !st.preview && id === st.rail);
        ev.g.classList.toggle('cur', !st.preview && id === st.rail);
        ev.div.style.setProperty('--ed', st.preview && step ? (450 + k++ * 260) + 'ms' : '250ms');
        if (lit && !wasLit && step) {
          ev.div.classList.remove('anim'); void ev.div.offsetWidth; ev.div.classList.add('anim');
        } else if (!lit) ev.div.classList.remove('anim');
      }

      // HUD
      const sl = SLIDES[st.s];
      hudLbl.textContent = (sl.label || '').toUpperCase();
      const btcEra = st.rail ? ERAS.find(e => e.currency === 'bitcoin' && e.from <= railX && railX < e.to) ||
        ERAS.find(e => e.currency === 'bitcoin' && railX === e.to) : null;
      hudBtc.style.display = btcEra ? '' : 'none';
      hudBtc.classList.toggle('vol', !!btcEra && btcEra.style === 'dashed');
      hudChip.style.opacity = sl.label ? '' : '0';
      hudProg.style.width = ((g + 1) / FLAT.length * 100).toFixed(2) + '%';
      body.classList.toggle('k-dark', sl.kind === 'kahoot');
    }
    function setOverview(on, broadcast) {
      overviewOn = on;
      flyTo(targetCam(cur), false);
      if (broadcast) send({ type: 'overview', on });
    }
    function go(g, broadcast) {
      g = clamp(g, 0, LAST);
      if (cur && g === cur.g) { if (overviewOn) setOverview(false, broadcast); return; }
      render(g, { animate: true });
      if (broadcast) send({ type: 'goto', g });
    }

    // ── init
    fitStage();
    addEventListener('resize', fitStage);
    render(gFromURL(), { instant: true });
    const refit = () => {
      fitAll();
      if (cur.cam === 'overview' || cur.cam === 'story' || overviewOn) flyTo(targetCam(cur), true);
      body.classList.add('fonts-ready');
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit); else refit();

    onSync = m => {
      if (m.type === 'goto') go(m.g | 0, false);
      else if (m.type === 'overview') setOverview(!!m.on, false);
      else if (m.type === 'hello' && m.role === 'presenter' && MODE === 'audience') send({ type: 'goto', g: cur.g });
    };

    window.__deck = {
      get g() { return cur.g; }, get pos() { return { slide: cur.s + 1, beat: cur.b + 1 }; },
      go: g => go(g, true), get overview() { return overviewOn; }, total: FLAT.length,
      get cam() { return Object.assign({}, cam); }
    };

    if (MODE === 'embed') return;

    send({ type: 'hello' });
    function openPresenter() {
      const w = window.open(`${baseURL()}?presenter&${posQuery(cur.g)}`, 'deck-presenter', 'popup,width=1440,height=900');
      if (w) { peers.add(w); try { w.focus(); } catch (_) { /* ignore */ } }
    }
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      let handled = true;
      if (NEXT_KEYS.includes(k)) go(cur.g + 1, true);
      else if (PREV_KEYS.includes(k)) go(cur.g - 1, true);
      else if (k === 'Home') go(0, true);
      else if (k === 'End') go(LAST, true);
      else if (k === 'f' || k === 'F') toggleFullscreen();
      else if (k === 'p' || k === 'P') openPresenter();
      else if (k === 'o' || k === 'O') setOverview(!overviewOn, true);
      else handled = false;
      if (handled) e.preventDefault();
    });
    addEventListener('click', e => {
      if (e.target && e.target.closest('.qrmenu-tab, .qrmenu-wrap')) return;
      if (e.button === 0) go(cur.g + 1, true);
    });
    // hide the cursor while presenting
    let idle;
    addEventListener('mousemove', () => {
      body.style.cursor = '';
      clearTimeout(idle);
      idle = setTimeout(() => { body.style.cursor = 'none'; }, 2000);
    });
  }

  // ═════════════════════════════════════════ ELEMENT RENDERERS
  function RENDER_photo(d) {
    const fixed = d.h ? ` fixed" style="height:${+d.h}px` : '';
    return `<figure class="surface photo"><div class="ph-img${fixed}"><img src="${esc(d.src)}" alt="${esc(d.caption || '')}" draggable="false"></div>` +
      (d.caption ? `<figcaption>${md(d.caption)}</figcaption>` : '') + '</figure>';
  }
  function RENDER_sparkline(d) {
    const pts = (d.points || []).map(p => (Array.isArray(p) ? p : [p.label, p.value])).filter(p => isFinite(+p[1]));
    if (!pts.length) return '';
    const w = Math.max(200, (d.w || 600) - 60), hh = d.h || 220;
    const top = 44, bot = 80, left = 40, right = 50; // bot leaves room for trough labels above the x-axis labels
    const vals = pts.map(p => +p[1]);
    const vmax = Math.max(...vals) * 1.04 || 1;
    const n = pts.length;
    const X = i => (n > 1 ? left + i * (w - left - right) / (n - 1) : w / 2);
    const Y = v => top + (1 - v / vmax) * (hh - top - bot);
    const base = hh - bot;
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(+p[1]).toFixed(1)}`).join(' ');
    const area = `${line} L${X(n - 1).toFixed(1)} ${base} L${X(0).toFixed(1)} ${base} Z`;
    const hi = Math.max(...vals);
    const label = v => `${d.prefix || ''}${fmtNum(v, d.decimals || 0)}${d.suffix || ''}`;
    let marks = '';
    pts.forEach((p, i) => {
      const v = +p[1], pv = i ? vals[i - 1] : null, nv = i < n - 1 ? vals[i + 1] : null;
      const trough = (pv == null || v < pv) && (nv == null || v < nv) && n > 2;
      const peak = (pv == null || v > pv) && (nv == null || v > nv);
      const show = i === 0 || i === n - 1 || peak || trough;
      const pd = `--pd:${Math.round(n > 1 ? i / (n - 1) * 1500 : 0)}ms`;
      marks += `<g class="sk-pt" style="${pd}"><circle class="sk-dot${v === hi ? ' hi' : ''}" cx="${X(i)}" cy="${Y(v)}" r="7"/>` +
        (show ? `<text class="sk-val" x="${X(i)}" y="${trough && i !== 0 ? Y(v) + 36 : Y(v) - 18}" text-anchor="middle">${esc(label(v))}</text>` : '') +
        `<text class="sk-x" x="${X(i)}" y="${hh - 6}" text-anchor="middle">${esc(p[0])}</text></g>`;
    });
    return `<div class="surface spark"><svg viewBox="0 0 ${w} ${hh}" width="100%" height="${hh}">` +
      `<line class="sk-base" x1="0" x2="${w}" y1="${base}" y2="${base}"/>` +
      `<path class="sk-area" d="${area}"/><path class="sk-line" d="${line}" pathLength="1"/>${marks}</svg>` +
      (d.caption ? `<div class="sk-cap">${md(d.caption)}</div>` : '') + '</div>';
  }
  function RENDER_vote(d) {
    const yes = Math.max(0, d.yes | 0), no = Math.max(0, d.no | 0), N = yes + no || 1;
    const rows = clamp(Math.round(Math.sqrt(N) / 1.6), 2, 8);
    const R = 190, r0 = R * .42;
    const radii = Array.from({ length: rows }, (_, i) => r0 + (R - r0) * i / (rows - 1));
    const sum = radii.reduce((a, b) => a + b, 0);
    const counts = radii.map(r => Math.max(1, Math.round(N * r / sum)));
    counts[rows - 1] += N - counts.reduce((a, b) => a + b, 0);
    const dots = [];
    radii.forEach((r, i) => {
      const c = counts[i];
      for (let j = 0; j < c; j++) dots.push({ r, a: c === 1 ? Math.PI / 2 : Math.PI * (1 - j / (c - 1)) });
    });
    dots.sort((p, q) => q.a - p.a || p.r - q.r);
    const dr = (R - r0) / (rows - 1) * .36;
    const cx = R + 14, cy = R + 14;
    const circles = dots.slice(0, N).map((p, i) =>
      `<circle class="vt-dot ${i < yes ? 'y' : 'n'}" style="--i:${i}" cx="${(cx + p.r * Math.cos(p.a)).toFixed(1)}" cy="${(cy - p.r * Math.sin(p.a)).toFixed(1)}" r="${dr.toFixed(1)}"/>`).join('');
    return `<div class="surface vote"><svg viewBox="0 0 ${2 * R + 28} ${R + 28}">${circles}</svg>` +
      `<div class="vt-score"><span class="y"><span data-count="${yes}">${yes}</span><span class="mk">oui</span></span>` +
      `<span class="sep">/</span><span class="n"><span data-count="${no}">${no}</span><span class="mk">non</span></span></div>` +
      (d.label ? `<div class="vt-label">${md(d.label)}</div>` : '') + '</div>';
  }
  function RENDER_kahoot(d) {
    const SH = [
      { k: 0, kind: 'square', c: '#26890C', x: 110, b: 0, s: 250, rot: -5 },
      { k: 1, kind: 'diamond', c: '#1368CE', x: 1560, b: 0, s: 250, rot: 0 },
      { k: 2, kind: 'circle', c: '#FFA602', x: 400, b: 0, s: 150, rot: 0 },
      { k: 3, kind: 'triangle', c: '#E21B3C', x: 1370, b: 0, s: 170, rot: 6 },
      { k: 4, kind: 'triangle', c: '#E21B3C', x: 128, b: 238, s: 210, rot: 4 },
      { k: 5, kind: 'circle', c: '#FFA602', x: 1590, b: 246, s: 190, rot: 0 },
      { k: 6, kind: 'square', c: '#26890C', x: 420, b: 146, s: 105, rot: 14 },
      { k: 7, kind: 'diamond', c: '#1368CE', x: 1395, b: 166, s: 120, rot: 0 }
    ];
    const shape = (kind, c) => ({
      square: `<rect x="4" y="4" width="92" height="92" rx="9" fill="${c}"/>`,
      diamond: `<polygon points="50,2 98,50 50,98 2,50" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
      circle: `<circle cx="50" cy="50" r="47" fill="${c}"/>`,
      triangle: `<polygon points="50,6 97,94 3,94" fill="${c}" stroke="${c}" stroke-width="6" stroke-linejoin="round"/>`
    })[kind];
    const pin = String(META.kahootPin || '').trim();
    return `<div class="kh">` + SH.map(p =>
      `<div class="kh-shape" style="left:${p.x}px;bottom:${p.b}px;width:${p.s}px;height:${p.s}px;--k:${p.k};--rot:${p.rot}deg">` +
      `<div class="ks"><svg viewBox="0 0 100 100">${shape(p.kind, p.c)}</svg></div></div>`).join('') +
      `<div class="kh-center"><h2 class="kh-title">${md(d.text || '¡Ahora, Kahoot!')}</h2>` +
      (d.sub ? `<p class="kh-sub">${md(d.sub)}</p>` : '') +
      (pin ? `<div class="kh-pin"><small>PIN</small>${esc(pin)}</div>` : '') + '</div></div>';
  }

  const ICON_POS = '<svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_NEG = '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  const BADGE = '<svg viewBox="0 0 24 24"><path fill="#1D9BF0" d="M12 1.5l2.6 1.9 3.2-.1 1 3.1 2.6 1.9-1 3.1 1 3.1-2.6 1.9-1 3.1-3.2-.1L12 22.5l-2.6-1.9-3.2.1-1-3.1-2.6-1.9 1-3.1-1-3.1 2.6-1.9 1-3.1 3.2.1z"/><path d="M7.5 12.2l3 3 6-6.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const RENDER = {
    title: d => `<div class="ti${d.text ? '' : ' ti-only'}">` +
      (d.eyebrow ? `<div class="ti-eyebrow">${md(d.eyebrow)}</div>` : '') +
      (d.text ? `<h1 class="ti-text">${String(d.text).split('\n').map(md).join('<br>')}</h1>` : '') +
      (d.sub ? `<p class="ti-sub">${md(d.sub)}</p>` : '') + '</div>',
    // "how?" moment: a short question surrounded by floating question marks
    puzzle: d => `<div class="puz"><span class="pz-q q1">?</span><span class="pz-q q2">¿</span><span class="pz-q q3">?</span>` +
      `<span class="pz-q q4">?</span><span class="pz-q q5">¿</span><h2 class="pz-text">${md(d.text)}</h2>` +
      (d.sub ? `<p class="pz-sub">${md(d.sub)}</p>` : '') + '</div>',
    photo: RENDER_photo,
    card: d => `<article class="surface card ${acc(d.accent, 'ink')}${d.img ? ' has-img' : ''}${(d.w || 400) < 380 ? ' narrow' : ''}">` +
      (d.img ? `<div class="c-img"${d.imgH ? ` style="height:${+d.imgH}px"` : ''}><img src="${esc(d.img)}" alt="" draggable="false"></div>` : '') +
      `<div class="c-body">${d.eyebrow ? `<div class="eyebrow">${md(d.eyebrow)}</div>` : ''}` +
      `<h3>${md(d.title)}</h3>${d.body ? `<p>${md(d.body)}</p>` : ''}</div></article>`,
    stat: d => {
      const dec = d.decimals | 0;
      return `<div class="stat ${acc(d.accent, 'blue')}"><div class="s-num">` +
        (d.prefix ? `<span class="aff">${esc(d.prefix)}</span>` : '') +
        `<span data-count="${+d.value || 0}" data-dec="${dec}">${fmtNum(+d.value || 0, dec)}</span>` +
        (d.suffix ? `<span class="aff">${esc(d.suffix)}</span>` : '') + '</div>' +
        (d.label ? `<div class="s-label">${md(d.label)}</div>` : '') +
        (d.sub ? `<div class="s-sub">${md(d.sub)}</div>` : '') + '</div>';
    },
    definition: d => `<div class="surface def"><div class="d-term">${md(d.term)}</div><div class="d-rule"></div>` +
      `<p class="d-def"><span class="d-n">1.</span><span>${md(d.def)}</span></p></div>`,
    stamp: d => `<div class="stamp ${acc(d.accent, 'red')}"><span>${md(d.text)}</span></div>`,
    list: d => `<div class="surface list">${d.title ? `<h3>${md(d.title)}</h3>` : ''}<ul>` +
      (d.items || []).map(it => `<li><span class="li-ic">${esc(it.icon || '•')}</span><span>${md(it.text)}</span></li>`).join('') + '</ul></div>',
    donut: d => {
      const v = clamp(+d.value || 0, 0, 100);
      const dec = d.decimals != null ? d.decimals | 0 : (Number.isInteger(v) ? 0 : 1);
      return `<div class="surface donut ${acc(d.accent, 'red')}"><div class="dn-wrap"><svg viewBox="0 0 120 120">` +
        `<circle class="dn-bg" cx="60" cy="60" r="48"/><circle class="dn-val" cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="${v} 100"/></svg>` +
        `<div class="dn-center"><span data-count="${v}" data-dec="${dec}">${fmtNum(v, dec)}</span><small>%</small></div></div>` +
        (d.label ? `<div class="dn-label">${md(d.label)}</div>` : '') + (d.sub ? `<div class="dn-sub">${md(d.sub)}</div>` : '') + '</div>';
    },
    split: d => {
      const v = clamp(+d.value || 0, 0, 100);
      const dec = d.decimals != null ? d.decimals | 0 : (Number.isInteger(v) ? 0 : 1);
      return `<div class="surface split"><div class="sp-big"><span data-count="${v}" data-dec="${dec}">${fmtNum(v, dec)}</span><small> %</small></div>` +
        (d.label ? `<div class="sp-label">${md(d.label)}</div>` : '') +
        `<div class="sp-bar"><div class="sp-fill" style="width:${v}%"></div></div>` +
        (d.rest ? `<div class="sp-rest"><i></i><span>${md(d.rest)}</span></div>` : '') + '</div>';
    },
    sparkline: RENDER_sparkline,
    vote: RENDER_vote,
    compare: d => {
      const col = (c, k) => c ? `<div class="cmp-col ${k}"><div class="cmp-lab">${md(c.label)}</div><p>${md(c.text)}</p></div>` : '';
      return `<div class="surface cmp">${col(d.before, 'before')}<div class="cmp-arrow"></div>${col(d.after, 'after')}</div>`;
    },
    phone: d => `<div class="phone ${d.state === 'off' ? 'off' : 'on'}"><div class="ph-screen">` +
      `<div class="ph-app"><img src="img/btc.png" alt="" draggable="false">${esc(d.app || '')}</div>` +
      `<div class="ph-bal">${esc(d.balance || '')}</div>${d.note ? `<div class="ph-note">${md(d.note)}</div>` : ''}` +
      '<div class="ph-btns"><i></i><i></i><i></i></div><div class="ph-rows"><i></i><i></i><i></i></div></div></div>',
    social: d => {
      const txt = String(d.text || '');
      const long = txt.replace(/[.…\s]/g, '').length > 0;
      return `<div class="surface post"><div class="po-head">${d.avatar ? `<img src="${esc(d.avatar)}" alt="" draggable="false">` : ''}` +
        `<div><div class="po-name">${esc(d.name)}${BADGE}</div><div class="po-handle">${esc(d.handle)}</div></div></div>` +
        `<p class="po-text${long ? ' long' : ''}">${md(txt)}</p>${d.meta ? `<div class="po-meta">${md(d.meta)}</div>` : ''}</div>`;
    },
    quote: d => `<blockquote class="surface quote"><span class="q-mark">“</span><p>${md(d.text)}</p>` +
      `<footer>${d.img ? `<img src="${esc(d.img)}" alt="" draggable="false">` : ''}<span>${md(d.source || '')}</span></footer></blockquote>`,
    article: d => `<div class="clip"><div class="cl-top"><span class="cl-outlet">${esc(d.outlet)}</span><span class="cl-date">${esc(d.date)}</span></div>` +
      `<h3>${md(d.headline)}</h3>${d.url ? `<div class="cl-url">${esc(d.url)}</div>` : ''}</div>`,
    question: d => `<div class="surface qn">${d.n != null ? `<div class="qn-n">${esc(d.n)}</div>` : ''}<div><h3>${md(d.text)}</h3>` +
      (d.hint ? `<p class="qn-hint">${md(d.hint)}</p>` : '') + '</div></div>',
    chip: d => `<div class="chip ${d.tone === 'neg' ? 'neg' : 'pos'}"><span class="ch-ic">${d.tone === 'neg' ? ICON_NEG : ICON_POS}</span><span>${md(d.text)}</span></div>`,
    sources: d => `<div class="surface src"><div class="eyebrow">Sources vérifiées</div><ol>` +
      (d.items || []).map(it => `<li><span class="src-meta">${esc(it.outlet)}${it.date ? ' · ' + esc(it.date) : ''}</span>` +
        `<span class="src-t">${md(it.title)}</span>${it.url ? `<a class="src-u" href="${esc(it.url)}" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="color:#1B4D3E;text-decoration:underline">${esc(it.urlLabel || it.url)}</a>` : ''}</li>`).join('') +
      '</ol>' + (d.credits ? `<p class="src-cr">${md(d.credits)}</p>` : '') + '</div>',
    qrmenu: d => `<div class="qrmenu-wrap"><div class="qrmenu-screen">` +
      `<div class="qrmenu-status"><span>19:42</span><span>5G · Wi-Fi</span></div>` +
      `<div class="qrmenu-head"><span class="qrmenu-brand">${esc(d.resto || 'Carte Digitale')}</span><span class="qrmenu-badge">QR Temps Réel</span></div>` +
      `<div class="qrmenu-tabs">` +
      `<button type="button" class="qrmenu-tab active" data-qrf="all" onclick="event.stopPropagation();window.__qrFilter(this,'all')">Tout</button>` +
      `<button type="button" class="qrmenu-tab" data-qrf="vege" onclick="event.stopPropagation();window.__qrFilter(this,'vege')">Végétarien</button>` +
      `<button type="button" class="qrmenu-tab" data-qrf="enfant" onclick="event.stopPropagation();window.__qrFilter(this,'enfant')">Enfant</button>` +
      `</div>` +
      (d.items || []).map(it => `<div class="qrmenu-item${it.off ? ' off' : ''}" data-tags="${esc((it.tags || ['all']).join(' '))}">` +
        (it.img ? `<img src="${esc(it.img)}" alt="" draggable="false">` : '') +
        `<div><h4>${esc(it.name)}</h4><p>${esc(it.meta || '')}</p></div>` +
        `<div class="qrmenu-price">${esc(it.price)}</div></div>`).join('') +
      `<div class="qrmenu-home"></div></div></div>`,
    invoice: d => `<div class="surface inv-box"><div class="inv-top"><strong>${esc(d.vendor)}</strong><span>${esc(d.num)}</span></div>` +
      (d.lines || []).map(l => `<div class="inv-line"><span>${esc(l.name)}</span><span class="inv-ocr${l.warn ? ' warn' : ''}">${esc(l.price)}</span></div>`).join('') +
      `</div>`,
    ardoise: d => `<div class="ardoise-box"><div class="ardoise-k">${esc(d.kicker || 'Suggestion du Jour')}</div>` +
      `<div class="ardoise-t">${md(d.title)}</div><div class="ardoise-s">${md(d.sub)}</div></div>`,
    tablecard: d => `<div class="surface tbl-card">${d.title ? `<h3>${md(d.title)}</h3>` : ''}<table><thead><tr>` +
      (d.headers || []).map(h => `<th>${esc(h)}</th>`).join('') + `</tr></thead><tbody>` +
      (d.rows || []).map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('') + `</tbody></table></div>`,
    scenariostrip: d => `
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px;font-family:inherit;">
        <div class="surface" style="background:#FEF2F2;border:1.5px solid #FECACA;border-radius:12px;padding:11px 15px;line-height:1.35;">
          <div style="font-size:16px;font-weight:800;color:#991B1B;margin-bottom:3px;">■ Pessimiste <span style="font-weight:600;font-size:13px;color:#7F1D1D;">(ratio 1,1x · jamais rentable)</span></div>
          <div style="font-size:13.5px;color:#374151;"><strong>Clients actifs :</strong> 83 (An 1) → 218 (An 2) → <strong>361 (An 3)</strong></div>
          <div style="font-size:12.5px;color:#6B7280;margin-top:2px;">49→65 €/m · acq. 500 € · arrêts 6,5→5,5 % · −30 % vol.</div>
        </div>
        <div class="surface" style="background:#ECFDF5;border:2px solid #1B4D3E;border-radius:12px;padding:11px 15px;line-height:1.35;">
          <div style="font-size:16px;font-weight:800;color:#1B4D3E;margin-bottom:3px;">■ Réaliste / Base <span style="font-weight:600;font-size:13px;color:#065F46;">(ratio 3,6x · équilibre M31)</span></div>
          <div style="font-size:13.5px;color:#1F2937;"><strong>Clients actifs :</strong> 128 (An 1) → 362 (An 2) → <strong>633 (An 3)</strong></div>
          <div style="font-size:12.5px;color:#4B5563;margin-top:2px;">69→85 €/m · acq. 350 € · arrêts 4,5→3,5 % · rythme base</div>
        </div>
        <div class="surface" style="background:#FFFBEB;border:1.5px solid #FDE68A;border-radius:12px;padding:11px 15px;line-height:1.35;">
          <div style="font-size:16px;font-weight:800;color:#B45309;margin-bottom:3px;">■ Optimiste <span style="font-weight:600;font-size:13px;color:#92400E;">(ratio 8,9x · équilibre M18)</span></div>
          <div style="font-size:13.5px;color:#374151;"><strong>Clients actifs :</strong> 169 (An 1) → 492 (An 2) → <strong>887 (An 3)</strong></div>
          <div style="font-size:12.5px;color:#6B7280;margin-top:2px;">79→99 €/m · acq. 250 € · arrêts 3,0→2,5 % · +25 % vol.</div>
        </div>
      </div>`,
    chart_ca: d => `
      <div class="surface" style="padding:14px 16px 10px;background:#fff;border-radius:14px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
          <strong style="font-size:17px;color:#1F2937;">Chiffre d'affaires annuel (en k€)</strong>
          <span style="font-size:12px;color:#6B7280;">CA An 3 : 237 / 529 / 850 k€</span>
        </div>
        <svg viewBox="0 0 440 220" style="width:100%;height:245px;display:block;font-family:inherit;">
          <g stroke="#E5E7EB" stroke-dasharray="4 3" stroke-width="1">
            <line x1="46" y1="184" x2="424" y2="184"/><line x1="46" y1="138" x2="424" y2="138"/>
            <line x1="46" y1="92" x2="424" y2="92"/><line x1="46" y1="46" x2="424" y2="46"/>
          </g>
          <g font-size="11" fill="#6B7280" text-anchor="end">
            <text x="40" y="188">0</text><text x="40" y="142">250</text>
            <text x="40" y="96">500</text><text x="40" y="50">750</text><text x="40" y="18">k€</text>
          </g>
          <line x1="46" y1="184" x2="424" y2="184" stroke="#1F2937" stroke-width="1.5"/>
          <line x1="46" y1="184" x2="46" y2="22" stroke="#1F2937" stroke-width="1.5"/>
          <!-- An 1: 22 / 47 / 71 -->
          <rect x="68" y="180" width="28" height="4" fill="#B91C1C" rx="2"/>
          <text x="82" y="174" font-size="11" fill="#991B1B" text-anchor="middle">22</text>
          <rect x="100" y="175.4" width="28" height="8.6" fill="#1B4D3E" rx="2"/>
          <text x="114" y="169" font-size="11" font-weight="700" fill="#1B4D3E" text-anchor="middle">47</text>
          <rect x="132" y="170.9" width="28" height="13.1" fill="#B45309" rx="2"/>
          <text x="146" y="165" font-size="11" fill="#B45309" text-anchor="middle">71</text>
          <text x="114" y="206" font-size="13" font-weight="700" fill="#1F2937" text-anchor="middle">An 1</text>
          <!-- An 2: 116 / 249 / 376 -->
          <rect x="192" y="162.7" width="28" height="21.3" fill="#B91C1C" rx="2"/>
          <text x="206" y="157" font-size="11" fill="#991B1B" text-anchor="middle">116</text>
          <rect x="224" y="138.2" width="28" height="45.8" fill="#1B4D3E" rx="2"/>
          <text x="238" y="132" font-size="11" font-weight="700" fill="#1B4D3E" text-anchor="middle">249</text>
          <rect x="256" y="114.8" width="28" height="69.2" fill="#B45309" rx="2"/>
          <text x="270" y="109" font-size="11" fill="#B45309" text-anchor="middle">376</text>
          <text x="238" y="206" font-size="13" font-weight="700" fill="#1F2937" text-anchor="middle">An 2</text>
          <!-- An 3: 237 / 529 / 850 -->
          <rect x="316" y="140.4" width="28" height="43.6" fill="#B91C1C" rx="2"/>
          <text x="330" y="135" font-size="11" fill="#991B1B" text-anchor="middle">237</text>
          <rect x="348" y="86.7" width="28" height="97.3" fill="#1B4D3E" rx="2"/>
          <text x="362" y="81" font-size="11" font-weight="700" fill="#1B4D3E" text-anchor="middle">529</text>
          <rect x="380" y="27.6" width="28" height="156.4" fill="#B45309" rx="2"/>
          <text x="394" y="22" font-size="11" fill="#B45309" text-anchor="middle">850</text>
          <text x="362" y="206" font-size="13" font-weight="700" fill="#1F2937" text-anchor="middle">An 3</text>
        </svg>
      </div>`,
    chart_cash: d => `
      <div class="surface" style="padding:14px 16px 10px;background:#fff;border-radius:14px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px;">
          <strong style="font-size:17px;color:#1F2937;">Trésorerie cumulée M0 → M36 (en k€)</strong>
          <span style="font-size:12px;color:#6B7280;">Solde M36 : −660 / −258 / +207 k€</span>
        </div>
        <svg viewBox="0 0 460 220" style="width:100%;height:245px;display:block;font-family:inherit;">
          <g stroke="#E5E7EB" stroke-dasharray="4 3" stroke-width="1">
            <line x1="54" y1="30" x2="434" y2="30"/><line x1="54" y1="109" x2="434" y2="109"/>
            <line x1="54" y1="153" x2="434" y2="153"/>
          </g>
          <line x1="54" y1="65" x2="434" y2="65" stroke="#6B7280" stroke-dasharray="5 3" stroke-width="1.4"/>
          <g font-size="11" fill="#6B7280" text-anchor="end">
            <text x="48" y="34">+200</text><text x="48" y="69">0</text>
            <text x="48" y="113">-250</text><text x="48" y="157">-500</text><text x="48" y="17">k€</text>
          </g>
          <line x1="54" y1="190" x2="436" y2="190" stroke="#1F2937" stroke-width="1.5"/>
          <line x1="54" y1="190" x2="54" y2="20" stroke="#1F2937" stroke-width="1.5"/>
          <g font-size="12" font-weight="600" fill="#1F2937" text-anchor="middle">
            <text x="54" y="208">M0</text><text x="174" y="208">M12</text>
            <text x="294" y="208">M24</text><text x="414" y="208">M36</text>
          </g>
          <!-- Optimiste -->
          <polyline fill="none" stroke="#B45309" stroke-width="3" stroke-linejoin="round"
            points="54,71.1 114,81.1 174,88.0 224,92.1 234,91.8 294,82.9 354,64.6 414,28.8"/>
          <circle cx="224" cy="92.1" r="4" fill="#B45309"/>
          <text x="224" y="83" font-size="11" font-weight="600" fill="#B45309" text-anchor="middle">-155 (M17)</text>
          <circle cx="414" cy="28.8" r="4.5" fill="#B45309"/>
          <text x="412" y="19" font-size="12" font-weight="700" fill="#B45309" text-anchor="end">+207 k€</text>
          <!-- Réaliste -->
          <polyline fill="none" stroke="#1B4D3E" stroke-width="3.8" stroke-linejoin="round"
            points="54,71.1 114,82.2 174,92.5 234,105.3 294,109.8 354,115.1 414,110.2"/>
          <circle cx="354" cy="115.1" r="4.5" fill="#1B4D3E"/>
          <text x="342" y="132" font-size="11" font-weight="700" fill="#1B4D3E" text-anchor="middle">-286 k€ (M30)</text>
          <circle cx="414" cy="110.2" r="4.5" fill="#1B4D3E"/>
          <text x="412" y="101" font-size="12" font-weight="700" fill="#1B4D3E" text-anchor="end">-258 k€</text>
          <!-- Pessimiste -->
          <polyline fill="none" stroke="#B91C1C" stroke-width="2.8" stroke-dasharray="6 4" stroke-linejoin="round"
            points="54,71.1 114,82.9 174,96.5 234,117.3 294,135.2 354,160.2 414,180.5"/>
          <circle cx="414" cy="180.5" r="4" fill="#B91C1C"/>
          <text x="424" y="162" font-size="12" font-weight="700" fill="#991B1B" text-anchor="end">-660 k€</text>
        </svg>
      </div>`,
    ganttboard: d => {
      const cols = ['S1-3','S4-6','M1','M2','M3','M4','M5','M6','M7','M8','M9','M10','M11','M12','M13','M14','M15','M16','M17','M18'];
      const x0 = 265, cw = 43, y0 = 72, rh = 44;
      const rows = [
        { code: 'C0', name: 'Pré-MVP terrain',    s: 0,  e: 2,  col: '#B45309', note: '25 entretiens + 10 tests (< 5 k€)' },
        { code: 'J0', name: 'Jalon GO / NO GO',   s: 1,  e: 2,  col: '#B45309', mile: true, note: 'Décision à S+6 avant tout code' },
        { code: 'C1', name: 'Dev V1 Socle',       s: 2,  e: 5,  col: '#1B4D3E', note: '10–12 sem., 35 k€' },
        { code: 'C2', name: 'Pilotes fondateur',  s: 4,  e: 6,  col: '#1B4D3E', note: '10–15 restos' },
        { code: 'C3', name: 'Partenaires B2B',    s: 6,  e: 14, col: '#1B4D3E', note: 'Comptables & grossistes (→ 150 cl.)' },
        { code: 'C4', name: 'Dev V2 Options',     s: 6,  e: 11, col: '#4B5563', note: 'Caisse, QR, Trésorerie, Gmail' },
        { code: 'C5', name: 'Lancement V2',       s: 10, e: 15, col: '#4B5563', note: 'Too Good To Go & prévisions achats' },
        { code: 'C6', name: 'V3 Multi-sites',     s: 12, e: 20, col: '#D97706', note: 'Groupes 2–15+ sites & API (600+ cl.)' }
      ];
      const Wg = x0 + 20 * cw + 25;
      const Hg = y0 + rows.length * rh + 24;
      let svg = `<svg viewBox="0 0 ${Wg} ${Hg}" style="width:100%;height:auto;display:block;font-family:inherit;">`;
      // Group headers
      const grp = [
        { l: 'TEST (6 sem.)', a: 0, b: 2, bg: '#FEF3C7', fg: '#92400E' },
        { l: 'ANNÉE 1 (Mois 1 à 12)', a: 2, b: 14, bg: '#ECFDF5', fg: '#1B4D3E' },
        { l: 'ANNÉE 2 (Mois 13 à 18)', a: 14, b: 20, bg: '#F3F4F6', fg: '#1F2937' }
      ];
      for (const g of grp) {
        const gx = x0 + g.a * cw, gw = (g.b - g.a) * cw;
        svg += `<rect x="${gx}" y="10" width="${gw}" height="28" fill="${g.bg}" stroke="#D1D5DB" stroke-width="1"/>`;
        svg += `<text x="${gx + gw / 2}" y="29" text-anchor="middle" font-size="13" font-weight="700" fill="${g.fg}">${g.l}</text>`;
      }
      // Column headers + vertical grid
      cols.forEach((c, i) => {
        const cx = x0 + i * cw;
        svg += `<rect x="${cx}" y="38" width="${cw}" height="30" fill="#F9FAFB" stroke="#D1D5DB" stroke-width="1"/>`;
        svg += `<text x="${cx + cw / 2}" y="58" text-anchor="middle" font-size="11.5" font-weight="700" fill="#374151">${c}</text>`;
        svg += `<line x1="${cx}" y1="${y0}" x2="${cx}" y2="${y0 + rows.length * rh}" stroke="#E5E7EB" stroke-dasharray="3 3" stroke-width="1"/>`;
      });
      svg += `<line x1="${x0 + 20 * cw}" y1="${y0}" x2="${x0 + 20 * cw}" y2="${y0 + rows.length * rh}" stroke="#D1D5DB" stroke-width="1"/>`;
      // Rows + bars
      rows.forEach((r, idx) => {
        const ry = y0 + idx * rh;
        if (idx % 2 === 1) svg += `<rect x="10" y="${ry}" width="${Wg - 35}" height="${rh}" fill="#F9FAFB"/>`;
        svg += `<line x1="10" y1="${ry + rh}" x2="${x0 + 20 * cw}" y2="${ry + rh}" stroke="#E5E7EB" stroke-width="1"/>`;
        svg += `<text x="20" y="${ry + 27}" font-size="14" font-weight="800" fill="${r.col}">${r.code}</text>`;
        svg += `<text x="54" y="${ry + 27}" font-size="13.5" font-weight="600" fill="#1F2937">${r.name}</text>`;
        const bx = x0 + r.s * cw, bw = (r.e - r.s) * cw;
        if (r.mile) {
          const mx = x0 + r.e * cw - cw / 2, my = ry + rh / 2;
          svg += `<polygon points="${mx},${my - 11} ${mx + 11},${my} ${mx},${my + 11} ${mx - 11},${my}" fill="${r.col}"/>`;
          svg += `<text x="${mx + 18}" y="${my + 5}" font-size="12.5" font-weight="700" fill="${r.col}">${r.note}</text>`;
        } else {
          svg += `<rect x="${bx + 2}" y="${ry + 9}" width="${bw - 4}" height="${rh - 18}" rx="6" fill="${r.col}"/>`;
          const inside = bw >= 260;
          if (inside) {
            svg += `<text x="${bx + 12}" y="${ry + 27}" font-size="12" font-weight="600" fill="#fff">${r.note}</text>`;
          } else {
            svg += `<text x="${bx + bw + 8}" y="${ry + 27}" font-size="12" font-weight="600" fill="#374151">${r.note}</text>`;
          }
        }
      });
      svg += `</svg>`;
      return `<div class="surface" style="padding:20px 24px;background:#fff;border-radius:16px;box-shadow:0 24px 60px rgba(15,23,42,.14);">${svg}</div>`;
    },
    kahoot: RENDER_kahoot
  };

  // ═════════════════════════════════════════ PRESENTER
  function buildPresenter() {
    body.classList.add('presenter');
    document.title = 'Présentateur · ' + (META.title || '');
    const target = (+META.targetSeconds || 0) * 1000;
    body.innerHTML = `
<div class="pr">
  <header class="pr-top">
    <div class="pr-chrono idle"><div class="pr-k">Chrono total</div><div class="pr-big">00:00</div><div class="pr-target"></div></div>
    <div class="pr-btns"><button type="button" class="primary" data-act="start">Démarrer</button><button type="button" data-act="reset">Remise à zéro</button></div>
    <div class="pr-slidet"><div class="pr-k">Temps sur cette diapo</div><div class="pr-mid">00:00</div><div class="pr-bar"><i></i></div><div class="pr-delta"></div></div>
    <div class="pr-pos"><div class="pr-k">Position</div><div class="pr-mid"></div></div>
    <div><div class="pr-k">Heure</div><div class="pr-clock">--:--</div></div>
  </header>
  <main class="pr-main">
    <section class="pr-script"></section>
    <aside class="pr-side">
      <div class="pr-preview"><iframe title="Vue public" tabindex="-1"></iframe></div>
      <div class="pr-sync"><i></i><span></span></div>
      <div class="pr-navs"><button type="button" data-act="prev">← Précédent</button><button type="button" class="primary" data-act="next">Suivant →</button></div>
      <div class="pr-next"></div>
      <div class="pr-tips"></div>
      <div class="pr-keys"><kbd>→</kbd> <kbd>Espace</kbd> <kbd>PgDn</kbd> suivant · <kbd>←</kbd> <kbd>PgUp</kbd> précédent ·
        <kbd>S</kbd> chrono · <kbd>R</kbd> remise à zéro · <kbd>O</kbd> vue d’ensemble · <kbd>F</kbd> plein écran</div>
    </aside>
  </main>
</div>`;
    const $ = s => body.querySelector(s);
    const pr = $('.pr'), script = $('.pr-script'), frame = $('.pr-preview iframe');
    const chronoBox = $('.pr-chrono'), chronoBig = $('.pr-big'), startBtn = $('[data-act="start"]');
    const slideBox = $('.pr-slidet'), slideMid = $('.pr-slidet .pr-mid'), slideBar = $('.pr-bar i'), slideDelta = $('.pr-delta');
    const posBox = $('.pr-pos .pr-mid'), clock = $('.pr-clock'), nextBox = $('.pr-next'), tipsBox = $('.pr-tips');
    const syncBox = $('.pr-sync'), syncTxt = $('.pr-sync span');
    $('.pr-target').textContent = target ? 'objectif ' + mmss(target) : '';

    let g = gFromURL();
    let fr = localStorage.getItem('deck-fr') !== '0';
    let ov = false, lastAudience = 0;
    pr.classList.toggle('no-fr', !fr);

    // ── stopwatch (persisted so a reload of this window keeps time)
    const CK = 'deck-chrono';
    let ch;
    try { ch = JSON.parse(localStorage.getItem(CK) || 'null'); } catch (_) { ch = null; }
    if (!ch || typeof ch.acc !== 'number') ch = { acc: 0, since: null, slideStart: 0, slide: -1 };
    const save = () => { try { localStorage.setItem(CK, JSON.stringify(ch)); } catch (_) { /* storage off */ } };
    const elapsed = () => ch.acc + (ch.since ? Date.now() - ch.since : 0);
    const started = () => ch.since != null || ch.acc > 0;
    const startPause = () => {
      if (ch.since) { ch.acc += Date.now() - ch.since; ch.since = null; } else ch.since = Date.now();
      save(); tick();
    };
    const reset = () => { ch = { acc: 0, since: null, slideStart: 0, slide: FLAT[g].s }; save(); tick(); };
    if (ch.slide !== FLAT[g].s) { ch.slide = FLAT[g].s; ch.slideStart = elapsed(); save(); }
    const budgetUpTo = s => SLIDES.slice(0, s + 1).reduce((a, sl) => a + (+sl.minutes || 0) * 60000, 0);
    const state = (v, max) => (!max ? 'ok' : v > max ? 'over' : v > max * .85 ? 'near' : 'ok');

    function tick() {
      const e = elapsed();
      chronoBig.textContent = mmss(e);
      chronoBox.className = 'pr-chrono ' + (!started() ? 'idle' : state(e, target));
      startBtn.textContent = ch.since ? 'Pause' : started() ? 'Reprendre' : 'Démarrer';
      const s = FLAT[g].s, budget = (+SLIDES[s].minutes || 0) * 60000;
      const st = Math.max(0, e - ch.slideStart);
      slideMid.textContent = mmss(st) + (budget ? ' / ' + mmss(budget) : '');
      slideBox.className = 'pr-slidet ' + (started() ? state(st, budget) : '');
      slideBar.style.width = budget ? Math.min(100, st / budget * 100) + '%' : '0';
      if (started()) {
        const plan = budgetUpTo(s - 1) + Math.min(st, budget);
        const delta = e - plan;
        slideDelta.textContent = Math.abs(delta) < 5000 ? 'dans les temps' :
          (delta > 0 ? 'retard ' : 'avance ') + mmss(Math.abs(delta)) + ' sur le plan';
      } else slideDelta.textContent = 'plan cumulé : ' + mmss(budgetUpTo(s));
      const now = new Date();
      clock.textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
      const linked = (window.opener && !window.opener.closed) || Date.now() - lastAudience < 600000;
      syncBox.classList.toggle('live', !!linked);
      syncTxt.textContent = linked ? 'Fenêtre public liée' : 'Fenêtre public non détectée — ouvrez index.html et appuyez sur P';
    }

    // ── script
    let builtSlide = -1;
    function buildScript(s) {
      const sl = SLIDES[s];
      let html = `<div class="pr-slide-h"><h2>${esc(sl.label || sl.id || '')}</h2><span>diapo ${s + 1}/${SLIDES.length} · ${(+sl.minutes || 0).toLocaleString('fr-FR')} min</span></div>`;
      sl.beats.forEach((bt, b) => {
        if (b > 0 || s > 0) html += `<div class="pr-mark" data-m="${b}"><b>▸ CLIC</b></div>`;
        html += `<div class="pr-beat" data-b="${b}"><span class="tag"></span><p class="say">${md(bt.say || '')}</p>` +
          (bt.fr ? `<p class="fr">${md(bt.fr)}</p>` : '') + '</div>';
      });
      const nx = SLIDES[s + 1];
      html += nx ? `<div class="pr-end">▸ CLIC → <b>${esc(nx.label || nx.id)}</b></div>` : '<div class="pr-end">Fin de la présentation.</div>';
      script.innerHTML = html;
      builtSlide = s;
      tipsBox.innerHTML = '<div class="pr-k">Notes</div>' + (sl.tips ? md(sl.tips) : '—');
      if (nx) {
        const first = (nx.beats[0] && nx.beats[0].say) || '';
        nextBox.innerHTML = `<div class="pr-k">Diapo suivante</div><b>${esc(nx.label || nx.id)}</b><span class="first">${md(first)}</span>`;
      } else nextBox.innerHTML = '<div class="pr-k">Diapo suivante</div><b>— fin —</b>';
    }
    function renderScript(smooth) {
      const { s, b } = FLAT[g];
      if (builtSlide !== s) { buildScript(s); smooth = false; }
      script.querySelectorAll('.pr-beat').forEach(n => {
        const i = +n.dataset.b;
        n.classList.toggle('past', i < b);
        n.classList.toggle('cur', i === b);
        n.classList.toggle('next', i === b + 1);
        n.querySelector('.tag').textContent = i === b ? 'maintenant' : i === b + 1 ? 'clic suivant' : '';
      });
      script.querySelectorAll('.pr-mark').forEach(n => n.classList.toggle('past', +n.dataset.m <= b));
      posBox.innerHTML = `diapo <b>${s + 1}</b>/${SLIDES.length} · clic <b>${b + 1}</b>/${SLIDES[s].beats.length}`;
      const c = script.querySelector('.pr-beat.cur');
      if (c) script.scrollTo({ top: Math.max(0, c.offsetTop - script.clientHeight * .24), behavior: smooth && !STATIC ? 'smooth' : 'auto' });
    }

    // ── preview iframe
    frame.src = `${baseURL()}?embed&${posQuery(g)}${STATIC ? '&static' : ''}`;
    frame.addEventListener('load', () => { try { peers.add(frame.contentWindow); } catch (_) { /* ignore */ } send({ type: 'goto', g }); });

    function setG(ng, local) {
      ng = clamp(ng, 0, LAST);
      if (ng === g) return;
      const forward = ng > g;
      g = ng;
      ov = false;
      if (forward && !started()) ch.since = Date.now();
      if (FLAT[g].s !== ch.slide) { ch.slide = FLAT[g].s; ch.slideStart = elapsed(); }
      save();
      renderScript(true);
      tick();
      if (local) send({ type: 'goto', g });
    }

    onSync = m => {
      if (m.role === 'audience') lastAudience = Date.now();
      if (m.type === 'goto') setG(m.g | 0, false);
      else if (m.type === 'overview') ov = !!m.on;
      else if (m.type === 'hello' && m.role === 'audience') send({ type: 'goto', g });
    };

    body.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (btn) {
        const a = btn.dataset.act;
        if (a === 'start') startPause();
        else if (a === 'reset') reset();
        else if (a === 'next') setG(g + 1, true);
        else if (a === 'prev') setG(g - 1, true);
        btn.blur();
        return;
      }
      const beat = e.target.closest('.pr-beat');
      if (beat) setG(FIRST[FLAT[g].s] + (+beat.dataset.b), true);
    });
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key;
      let handled = true;
      if (NEXT_KEYS.includes(k)) setG(g + 1, true);
      else if (PREV_KEYS.includes(k)) setG(g - 1, true);
      else if (k === 'Home') setG(0, true);
      else if (k === 'End') setG(LAST, true);
      else if (k === 's' || k === 'S') startPause();
      else if (k === 'r' || k === 'R') reset();
      else if (k === 't' || k === 'T') { fr = !fr; pr.classList.toggle('no-fr', !fr); localStorage.setItem('deck-fr', fr ? '1' : '0'); renderScript(false); }
      else if (k === 'o' || k === 'O') { ov = !ov; send({ type: 'overview', on: ov }); }
      else if (k === 'f' || k === 'F') toggleFullscreen();
      else handled = false;
      if (handled) e.preventDefault();
    });

    window.__deck = { get g() { return g; }, get pos() { return { slide: FLAT[g].s + 1, beat: FLAT[g].b + 1 }; }, go: n => setG(n, true), get chrono() { return elapsed(); }, total: FLAT.length };

    renderScript(false);
    tick();
    setInterval(tick, 250);
    send({ type: 'hello' });
  }

  window.__qrFilter = function (btn, tag) {
    const wrap = btn.closest('.qrmenu-screen');
    if (!wrap) return;
    wrap.querySelectorAll('.qrmenu-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    wrap.querySelectorAll('.qrmenu-item').forEach(item => {
      const tags = (item.dataset.tags || 'all').split(' ');
      item.style.display = tags.includes(tag) ? 'flex' : 'none';
    });
  };

  if (MODE === 'presenter') buildPresenter();
  else buildAudience();
})();
