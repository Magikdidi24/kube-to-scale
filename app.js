(() => {
  'use strict';
  const { MODULES, LESSONS } = window.COURSE;

  // ---------- small helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fmt = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b class="term">$1</b>');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('k8s:' + k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('k8s:' + k, JSON.stringify(v)); } catch {} },
  };

  // lucide-style 24×24 stroke icons
  const ICON = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    server: '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 7h.01M6 17h.01"/>',
    db: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>',
    box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M10 13l-2 2 2 2M14 13l2 2-2 2"/>',
    terminal: '<path d="m4 17 6-6-6-6M12 19h8"/>',
    wheel: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 2v7.8M12 14.2V22M2 12h7.8M14.2 12H22M4.9 4.9l5.5 5.5M13.6 13.6l5.5 5.5M4.9 19.1l5.5-5.5M13.6 10.4l5.5-5.5"/>',
    cpu: '<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    loop: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    network: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    split: '<path d="M16 3h5v5M8 3H3v5M12 22v-8.3a4 4 0 0 0-1.2-2.8L3 3M15 9l6-6"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    hammer: '<path d="m15 12-8.4 8.4a2.1 2.1 0 0 1-3-3L12 9"/><path d="M17.6 6.4 15 4l-3 3 5 5 3-3zM18 15l4-4"/>',
    disk: '<path d="M22 12H2M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1zM6 16h.01M10 16h.01"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r=".5"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.8-1.6l9.9-10.2a.5.5 0 0 1 .9.5l-1.9 6A1 1 0 0 0 13 10h7a1 1 0 0 1 .8 1.6l-9.9 10.2a.5.5 0 0 1-.9-.5l1.9-6A1 1 0 0 0 11 14z"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    play: '<path d="m6 3 14 9-14 9z"/>',
    book: '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    window: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
    chevD: '<path d="m6 9 6 6 6-6"/>',
    chevR: '<path d="m9 18 6-6-6-6"/>',
    arrowL: '<path d="m12 19-7-7 7-7M19 12H5"/>',
    arrowR: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    replay: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    page: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    keyboard: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M8 12h.01M12 12h.01M16 12h.01M7 16h10"/>',
    sparkles: '<path d="M9.9 15.5A2 2 0 0 0 8.5 14.1l-6.1-1.6a.5.5 0 0 1 0-1l6.1-1.6A2 2 0 0 0 9.9 8.5l1.6-6.1a.5.5 0 0 1 1 0l1.6 6.1a2 2 0 0 0 1.4 1.4l6.1 1.6a.5.5 0 0 1 0 1l-6.1 1.6a2 2 0 0 0-1.4 1.4l-1.6 6.1a.5.5 0 0 1-1 0z"/><path d="M20 3v4M22 5h-4"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
    warn: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3M12 9v4M12 17h.01"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    list: '<path d="M3 6h.01M3 12h.01M3 18h.01M8 6h13M8 12h13M8 18h13"/>',
    signal: '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 4v16"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    laptop: '<path d="M4 16V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10M2 20h20"/>',
  };
  const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ''}</svg>`;
  const fillIcons = (root = document) => $$('i[data-ic]', root).forEach((i) => (i.outerHTML = ic(i.dataset.ic)));

  // ---------- course index ----------
  const ORDER = MODULES.flatMap((m, mi) => m.lessons.map((id, li) => ({ id, mod: m, mi, li })));
  const info = (id) => ORDER.find((o) => o.id === id);

  // ---------- svg scene ----------
  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('#stage-svg');
  const PALETTE = {
    light: {
      orange: ['#fee6cc', '#fcd4ad', '#f9c697', '#f3b47f'], green: ['#e2f2d7', '#d1e9c2', '#c3e1b2', '#b3d79f'],
      blue: ['#dfebf9', '#cde0f5', '#bcd3ef', '#a9c5e8'], yellow: ['#fff3d6', '#fee7b8', '#fcdb9c', '#f6cd82'],
      purple: ['#f2eaf9', '#e6dbf4', '#d9cbef', '#cbbae6'], slab: ['#f7f0e7', '#f0e7dc', '#ece2d5', '#e3d7c8'],
      teal: ['#dcf3ef', '#c8ebe4', '#b5e0d8', '#a0d5cb'], red: ['#fde4df', '#fbd2ca', '#f7bdb1', '#f0a899'],
      grey: ['#efebe6', '#e4dfd8', '#d8d2ca', '#cbc4bb'], screen: ['#E3D6F3', '#C9B5E6'],
    },
    dark: {
      orange: ['#6a4a30', '#5e412a', '#4d3524', '#432e1f'], green: ['#4a5c38', '#415232', '#36452a', '#2f3c25'],
      blue: ['#3a4f6d', '#334763', '#2a3a52', '#243248'], yellow: ['#6b5a35', '#5f502f', '#4f4226', '#453a21'],
      purple: ['#55406f', '#4c3964', '#3e2f52', '#362948'], slab: ['#3a342d', '#342f29', '#2c2823', '#26231f'],
      teal: ['#2f5852', '#2a4f4a', '#21403c', '#1c3834'], red: ['#6b3a33', '#60342e', '#4f2a25', '#452520'],
      grey: ['#3c3833', '#36322e', '#2b2825', '#252320'], screen: ['#4d3f63', '#3b3050'],
    },
  };
  function defs() {
    const P = PALETTE[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];
    let g = '';
    for (const [k, c] of Object.entries(P)) {
      if (k === 'screen') continue;
      g += `<linearGradient id="g-${k}-top" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`;
      g += `<linearGradient id="g-${k}-side" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[2]}"/><stop offset="1" stop-color="${c[3]}"/></linearGradient>`;
    }
    return `<defs>${g}
      <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.screen[0]}"/><stop offset="1" stop-color="${P.screen[1]}"/></linearGradient>
      <linearGradient id="cyl-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#4b2f6b" stop-opacity=".08"/></linearGradient>
      <filter id="blur-sm" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
      <filter id="blur-md" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
      <filter id="blur-lg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6.5"/></filter>
      <marker id="arrow" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse" markerUnits="strokeWidth"><path class="arrow" d="M1,1.2 L9,5 L1,8.8 Z" stroke-width="1" stroke-linejoin="round"/></marker>
      <marker id="arrow-muted" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse" markerUnits="strokeWidth"><path class="arrow-muted" d="M1,1.2 L9,5 L1,8.8 Z" stroke-width="1" stroke-linejoin="round"/></marker>
      <pattern id="iso-grid" patternUnits="userSpaceOnUse" x="0" y="-7" width="28" height="14"><path class="grid-lines" d="M0 7 L14 0 L28 7 L14 14 Z" fill="none" stroke-width=".8"/></pattern>
      <radialGradient id="grid-fade" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity=".9"/><stop offset=".8" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="grid-mask" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#grid-fade)"/></mask>
    </defs>`;
  }

  const n2 = (v) => +v.toFixed(2);
  const pstr = (p) => n2(p[0]) + ',' + n2(p[1]);
  // polygon (or open polyline) with rounded corners, drawn as L + Q like hand-made iso shapes
  function rpath(pts, r, close = true) {
    const n = pts.length;
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const corner = (i) => {
      const p = pts[(i - 1 + n) % n], c = pts[i], q = pts[(i + 1) % n];
      const l1 = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1, l2 = Math.hypot(q[0] - c[0], q[1] - c[1]) || 1;
      return [lerp(c, p, Math.min(r / l1, 0.5)), c, lerp(c, q, Math.min(r / l2, 0.5))];
    };
    if (close) {
      let d = '';
      for (let i = 0; i < n; i++) { const [a, c, b] = corner(i); d += (i ? 'L' : 'M') + pstr(a) + 'Q' + pstr(c) + ' ' + pstr(b); }
      return d + 'Z';
    }
    let d = 'M' + pstr(pts[0]);
    for (let i = 1; i < n - 1; i++) { const [a, c, b] = corner(i); d += 'L' + pstr(a) + 'Q' + pstr(c) + ' ' + pstr(b); }
    return d + 'L' + pstr(pts[n - 1]);
  }
  const glyph = (name, x, y, sz) => `<g class="glyph" transform="translate(${n2(x - sz / 2)} ${n2(y - sz / 2)}) scale(${n2(sz / 24)})" stroke-width="${n2(1.9 * 24 / sz)}">${ICON[name] || ''}</g>`;

  // an iso prism with a rounded-hexagon outline; at = centre of the top face
  function prism(x, y, W, D, c) {
    const H = W / 2, r = Math.min(9, W * 0.16);
    const T = [x, y - H], R = [x + W, y], B = [x, y + H], L = [x - W, y], dn = (p) => [p[0], p[1] + D];
    const outline = rpath([T, R, dn(R), dn(B), dn(L), L], r);
    return `<path class="shadow" d="${outline}" transform="translate(0 ${D > 20 ? 9 : 5})" filter="url(#blur-lg)"/>
      <path d="${outline}" fill="url(#g-${c}-side)"/>
      <path class="shade" d="${rpath([B, R, dn(R), dn(B)], r)}"/>
      <path d="${rpath([T, R, B, L], r)}" fill="url(#g-${c}-top)"/>
      <path d="${rpath([L, B, R], r, false)}" class="hi" transform="translate(0 1.4)"/>
      <path class="edge" d="${outline}"/>`;
  }
  function drawBlock(e) {
    const [x, y] = e.at, W = e.w || 56, D = e.d ?? 46, H = W / 2;
    const big = e.t === 'floor';
    let s = e.pulse ? `<ellipse class="halo${e.pulse === 'bad' ? ' halo--bad' : ''}" cx="${x}" cy="${y + D / 2 + (big ? 0 : 4)}" rx="${W * (big ? 1.08 : 1.25)}" ry="${W * (big ? 0.58 : 0.8)}"/>` : '';
    s += prism(x, y, W, D, e.c || 'slab');
    if (e.icon) s += glyph(e.icon, x, y - 1, e.isz || Math.min(24, W * 0.5));
    const lines = [].concat(e.label || []);
    if (lines.length || e.sub) {
      const fs = e.fs || (W < 44 ? 10.5 : 13);
      let ty = e.icon ? y + H + fs * 0.25 : y + H + D / 2 - (lines.length - 1) * fs * 0.55 + fs * 0.35;
      for (const l of lines) { s += `<text class="ent-text" x="${x}" y="${n2(ty)}" font-size="${fs}">${esc(l)}</text>`; ty += fs * 1.15; }
      if (e.sub) s += `<text class="ent-text" x="${x}" y="${n2(ty - fs * 0.1)}" font-size="${Math.max(9, fs - 3)}" font-weight="600">${esc(e.sub)}</text>`;
    }
    return s;
  }
  function drawCyl(e) {
    const [x, y] = e.at, rx = e.rx || 34, ry = rx / 2, h = e.h ?? 38, c = e.c || 'purple';
    const side = `M${x - rx},${y} V${y + h} A${rx},${ry} 0 0 0 ${x + rx},${y + h} V${y}`;
    let s = e.pulse ? `<ellipse class="halo" cx="${x}" cy="${y + h / 2}" rx="${rx * 1.5}" ry="${rx}"/>` : '';
    s += `<ellipse class="shadow" cx="${x}" cy="${y + h + 5}" rx="${rx + 3}" ry="${ry + 1}" filter="url(#blur-md)"/>
      <path d="${side} Z" fill="url(#g-${c}-side)"/><path d="${side} Z" fill="url(#cyl-sheen)"/>
      <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#g-${c}-top)"/>
      <path class="hi" d="M${x - rx + 3},${y + 2.5} A${rx - 3},${ry - 2} 0 0 0 ${x + rx - 3},${y + 2.5}"/>
      <path class="edge" d="${side}"/><ellipse class="edge" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
    if (e.icon) s += glyph(e.icon, x, y + h * 0.55 + 4, Math.min(20, rx * 0.6));
    return s;
  }
  function drawDevice(e) {
    const [x, y] = e.at, W = e.w || 80;
    let s = prism(x, y, W, 8, 'slab');
    const bw = W * 0.56, by = y - 3;
    s += prism(x + 4, by, bw, 4, 'slab');
    const Lp = [x + 4 - bw, by], Tp = [x + 4, by - bw / 2], hS = bw * 0.95, v = [-hS * 0.12, -hS];
    const quad = [Lp, Tp, [Tp[0] + v[0], Tp[1] + v[1]], [Lp[0] + v[0], Lp[1] + v[1]]];
    const cx = quad.reduce((a, p) => a + p[0], 0) / 4, cy = quad.reduce((a, p) => a + p[1], 0) / 4;
    const inner = quad.map((p) => [p[0] + (cx - p[0]) * 0.16, p[1] + (cy - p[1]) * 0.2]);
    s += `<path d="${rpath(quad, 3)}" fill="#3d3833" class="edge" style="fill:#3d3833"/>
      <path d="${rpath(inner, 2)}" fill="url(#screen)"/>
      <path d="M${pstr(inner[3])} L${pstr([inner[3][0] + (inner[2][0] - inner[3][0]) * 0.7, inner[3][1] + (inner[2][1] - inner[3][1]) * 0.7])}" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" transform="translate(3 6)"/>
      <path d="${rpath([[x + 4 + bw * 0.12, by - bw * 0.2], [x + 4 + bw * 0.62, by + bw * 0.05], [x + 4 + bw * 0.2, by + bw * 0.26], [x + 4 - bw * 0.3, by + bw * 0.01]], 2)}" class="kbd"/>
      <path d="${rpath([[x + 4 + bw * 0.04, by + bw * 0.24], [x + 4 + bw * 0.24, by + bw * 0.34], [x + 4 + bw * 0.08, by + bw * 0.42], [x + 4 - bw * 0.12, by + bw * 0.32]], 1.5)}" class="kbd"/>`;
    return s;
  }
  const textW = (t, fs = 11) => [...t].length * fs * 0.6;
  const pillText = (e) => e.text || (e.meter != null ? e.meter + ' %' : '');
  function pillSize(e) {
    const fs = e.fs || 11;
    let w = textW(pillText(e), fs) + 20 + (e.icon ? 17 : 0);
    if (e.meter != null) w += 40;
    return { w, h: e.h || 22, fs };
  }
  function drawPill(e) {
    const { w, h, fs } = pillSize(e);
    const x0 = e.align === 'start' ? e.at[0] : e.at[0] - w / 2, y0 = e.at[1] - h / 2;
    let s = `<g class="pill${e.tone ? ' pill--' + e.tone : ''}">
      <rect class="pill-drop" x="${n2(x0 + 1.5)}" y="${n2(y0 + 2.5)}" width="${n2(w)}" height="${h}" rx="${h / 2}"/>
      <rect class="pill-bg" x="${n2(x0)}" y="${n2(y0)}" width="${n2(w)}" height="${h}" rx="${h / 2}"/>`;
    let cx = x0 + 10;
    if (e.icon) { s += glyph(e.icon, cx + 6, e.at[1], 12.5); cx += 17; }
    if (e.meter != null) {
      const v = Math.max(0, Math.min(100, e.meter));
      s += `<rect class="meter-track" x="${n2(cx)}" y="${e.at[1] - 3}" width="30" height="6" rx="3"/><rect class="meter-fill${v >= 80 ? ' is-high' : v >= 65 ? ' is-mid' : ''}" x="${n2(cx)}" y="${e.at[1] - 3}" width="${n2(30 * v / 100)}" height="6" rx="3"/>`;
      cx += 40;
    }
    s += `<text class="pill-text" x="${n2(cx)}" y="${n2(e.at[1] + fs * 0.36)}" font-size="${fs}">${esc(pillText(e))}</text></g>`;
    return s;
  }

  // anchor point and radius of an entity, used to aim links at it
  function anchorOf(e) {
    if (!e) return [[0, 0], 0];
    const [x, y] = e.at;
    switch (e.t) {
      case 'block': { const W = e.w || 56, D = e.d ?? 46; return [[x, y + D / 2], e.rad ?? W * 0.9 + D * 0.15]; }
      case 'floor': return [[x, y], e.rad ?? (e.w || 120) * 0.8];
      case 'cyl': { const rx = e.rx || 34, h = e.h ?? 38; return [[x, y + h / 2], e.rad ?? rx + 10]; }
      case 'device': return [[x, y - 10], e.rad ?? (e.w || 80) * 0.75];
      case 'pill': { const { w } = pillSize(e); return [[e.align === 'start' ? x + w / 2 : x, y], e.rad ?? 14]; }
      default: return [[x, y], 0];
    }
  }
  function linkPoints(e, getDef) {
    const end = (ref) => (Array.isArray(ref) ? [ref, 0] : anchorOf(getDef(ref)));
    const [A, ra] = end(e.a), [B, rb] = end(e.b);
    const pts = [A, ...(e.via || []), B];
    const trim = (p, q, r) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = Math.min(r / l, 0.45); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    pts[0] = trim(pts[0], pts[1], (e.ta ?? ra) + 6);
    pts[pts.length - 1] = trim(pts[pts.length - 1], pts[pts.length - 2], (e.tb ?? rb) + 6);
    return pts;
  }
  function drawLink(e, getDef) {
    const pts = linkPoints(e, getDef);
    const muted = e.style === 'muted';
    const m = `url(#${muted ? 'arrow-muted' : 'arrow'})`;
    const arrow = e.arrow || 'end';
    const marks = (arrow === 'end' || arrow === 'both' ? ` marker-end="${m}"` : '') + (arrow === 'start' || arrow === 'both' ? ` marker-start="${m}"` : '');
    return `<path class="link${e.style ? ' link--' + e.style : ''}" d="${rpath(pts, 8, false)}"${marks}/>`;
  }
  const LAYER = { floor: 'floor', link: 'links', pill: 'labels' };

  function bounds(e) {
    const [x, y] = e.at || [0, 0];
    switch (e.t) {
      case 'block': case 'floor': { const W = e.w || (e.t === 'floor' ? 120 : 56), D = e.d ?? (e.t === 'floor' ? 10 : 46); return [x - W, y - W / 2, x + W, y + W / 2 + D]; }
      case 'cyl': { const rx = e.rx || 34, h = e.h ?? 38; return [x - rx, y - rx / 2, x + rx, y + h + rx / 2]; }
      case 'device': { const W = e.w || 80; return [x - W, y - W * 0.95, x + W, y + W / 2 + 10]; }
      case 'pill': { const { w } = pillSize(e); const x0 = e.align === 'start' ? x : x - w / 2; return [x0, y - 13, x0 + w + 2, y + 14]; }
      default: return null;
    }
  }

  const scene = { lesson: null, step: -1, nodes: new Map(), layers: {} };

  function resetScene(lesson) {
    scene.lesson = lesson; scene.step = -1; scene.nodes.clear();
    // camera: fit everything the lesson ever shows, so it never jumps between steps
    let b = [Infinity, Infinity, -Infinity, -Infinity];
    const grow = (e) => { const r = bounds(e); if (r) b = [Math.min(b[0], r[0]), Math.min(b[1], r[1]), Math.max(b[2], r[2]), Math.max(b[3], r[3])]; };
    for (const [id, e] of Object.entries(lesson.ents)) { grow(e); for (const st of lesson.steps) if (st.set && st.set[id]) grow({ ...e, ...st.set[id] }); }
    const pad = 36;
    let [x0, y0, x1, y1] = [b[0] - pad, b[1] - pad - 40, b[2] + pad, b[3] + pad + 18];
    const minW = 740, minH = 480;
    if (x1 - x0 < minW) { const c = (x0 + x1) / 2; x0 = c - minW / 2; x1 = c + minW / 2; }
    if (y1 - y0 < minH) { const c = (y0 + y1) / 2; y0 = c - minH / 2; y1 = c + minH / 2; }
    svg.setAttribute('viewBox', `${n2(x0)} ${n2(y0)} ${n2(x1 - x0)} ${n2(y1 - y0)}`);
    svg.setAttribute('aria-label', lesson.title);
    svg.innerHTML = `<g id="defs-host">${defs()}</g>
      <rect x="${n2(x0 - 400)}" y="${n2(y0 - 300)}" width="${n2(x1 - x0 + 800)}" height="${n2(y1 - y0 + 600)}" fill="url(#iso-grid)" mask="url(#grid-mask)"/>
      <g class="layer-floor"></g><g class="layer-links"></g><g class="layer-pkts"></g><g class="layer-ents"></g><g class="layer-labels"></g>`;
    for (const k of ['floor', 'links', 'pkts', 'ents', 'labels']) scene.layers[k] = $('.layer-' + k, svg);
  }

  function renderStep(i, replay = false) {
    const L = scene.lesson, st = L.steps[i];
    const vis = new Set(st.show);
    const getDef = (id) => ({ ...L.ents[id], ...(st.set?.[id] || {}) });
    const entries = Object.keys(L.ents);
    for (const id of entries) {
      const def = getDef(id);
      let g = scene.nodes.get(id);
      if (!vis.has(id)) {
        if (g && !g.classList.contains('leaving')) {
          g.classList.add('leaving');
          setTimeout(() => { if (g.classList.contains('leaving')) { g.remove(); scene.nodes.delete(id); } }, 320);
        }
        continue;
      }
      const html = def.t === 'block' || def.t === 'floor' ? drawBlock({ ...def, d: def.d ?? (def.t === 'floor' ? 10 : 46), w: def.w || (def.t === 'floor' ? 120 : 56) })
        : def.t === 'cyl' ? drawCyl(def) : def.t === 'device' ? drawDevice(def) : def.t === 'pill' ? drawPill(def) : def.t === 'link' ? drawLink(def, getDef) : '';
      // on replay, entities this step introduced enter again
      if (g && replay && (i === 0 || !L.steps[i - 1].show.includes(id))) { g.remove(); g = null; }
      if (!g) {
        g = document.createElementNS(NS, 'g');
        g.dataset.id = id;
        g.classList.add('ent', 'enter');
        scene.layers[LAYER[def.t] || 'ents'].appendChild(g);
        scene.nodes.set(id, g);
        requestAnimationFrame(() => requestAnimationFrame(() => g.classList.remove('enter')));
      }
      g.classList.remove('leaving');
      g.classList.toggle('is-dim', !!def.dim);
      g.classList.toggle('is-ghost', !!def.ghost);
      if (g.dataset.html !== html) { g.innerHTML = html; g.dataset.html = html; }
      g.dataset.sort = (def.at ? def.at[1] : 0) + (def.z || 0);
    }
    // painter's order: lower on screen = closer = drawn later
    const ents = scene.layers.ents;
    [...ents.children].sort((a, b) => a.dataset.sort - b.dataset.sort).forEach((n) => ents.appendChild(n));
    scene.step = i;
    setFlows(st.flows || []);
  }

  // ---------- packets ----------
  const anim = { t0: performance.now(), paused: false, pausedAt: 0, flows: [], cycle: 3 };
  function setFlows(list) {
    const layer = scene.layers.pkts;
    layer.innerHTML = '';
    anim.flows = list.map((f) => {
      const [l, k = 'req', at = 0, dur = 0.9, rev = false] = Array.isArray(f) ? f : [f.l, f.k, f.at, f.dur, f.rev];
      const el = document.createElementNS(NS, 'g');
      el.setAttribute('class', 'pkt pkt--' + k); el.style.opacity = 0;
      el.innerHTML = '<circle r="4.3"/>';
      const fx = document.createElementNS(NS, 'g');
      fx.setAttribute('class', 'fx'); fx.style.opacity = 0;
      fx.innerHTML = '<circle r="4.3"/>';
      layer.append(el, fx);
      return { l, k, at, dur, rev, el, fx };
    });
    anim.cycle = Math.max(2.2, ...anim.flows.map((f) => f.at + f.dur + 1));
    anim.t0 = performance.now();
    if (anim.paused) anim.pausedAt = anim.t0;
  }
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
  function drawFlows(now) {
    const t = (((anim.paused ? anim.pausedAt : now) - anim.t0) / 1000) % anim.cycle;
    for (const f of anim.flows) {
      const g = scene.nodes.get(f.l);
      const path = g && !g.classList.contains('leaving') ? g.querySelector('.link') : null;
      if (!path) { f.el.style.opacity = 0; f.fx.style.opacity = 0; continue; }
      const len = path.getTotalLength();
      const u = (t - f.at) / f.dur;
      if (u >= 0 && u <= 1) {
        const p = path.getPointAtLength((f.rev ? 1 - ease(u) : ease(u)) * len);
        f.el.setAttribute('transform', `translate(${n2(p.x)} ${n2(p.y)})`); f.el.style.opacity = 1;
      } else f.el.style.opacity = 0;
      const v = (t - f.at - f.dur) / 0.45;
      if (v >= 0 && v <= 1) {
        const p = path.getPointAtLength(f.rev ? 0 : len);
        f.fx.setAttribute('transform', `translate(${n2(p.x)} ${n2(p.y)}) scale(${n2(1 + v * 1.8)})`); f.fx.style.opacity = 1 - v;
      } else f.fx.style.opacity = 0;
    }
  }
  function loop(now) { drawFlows(now); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);

  function setPaused(p) {
    if (p === anim.paused) return;
    const now = performance.now();
    if (p) anim.pausedAt = now; else anim.t0 += now - anim.pausedAt;
    anim.paused = p;
    $('#pause').innerHTML = p ? ic('play') + 'Lecture' : ic('pause') + 'Pause';
  }

  // ---------- page state ----------
  const state = { id: null, step: 0 };
  const done = new Set(store.get('done', []));
  const openMods = new Set();

  function renderNav() {
    const items = [['Apprendre', 'book'], ["S'entraîner", 'cog'], ['Labo', 'window'], ['Fiches', 'grid']];
    const html = items.map(([n, i], k) => `<button class="nav__item${k === 0 ? ' btn-pop is-active' : ''}" type="button" data-nav="${esc(n)}">${ic(i)}<span>${esc(n)}</span></button>`).join('');
    $('#nav').innerHTML = html; $('#drawer-nav').innerHTML = html;
  }

  function renderCourse() {
    const total = ORDER.length;
    $('#lesson-count').textContent = `${total} leçons`;
    $('#course').innerHTML = MODULES.map((m, mi) => {
      const n = m.lessons.filter((id) => done.has(id)).length;
      const open = openMods.has(m.id);
      return `<section class="mod${open ? ' is-open' : ''}" data-mod="${m.id}">
        <button class="mod__head" type="button" data-mod="${m.id}" aria-expanded="${open}">${ic('chevR', 'ic mod__chev')}<svg class="ic mod__folder" viewBox="0 0 24 24" style="fill:${m.color}" aria-hidden="true">${ICON.folder}</svg>
          <span class="mod__title" title="${esc(m.title)}">${String(mi + 1).padStart(2, '0')}. ${esc(m.title)}</span><span class="mod__count">${n}/${m.lessons.length}</span></button>
        <div class="mod__body"><div class="mod__clip"><ul class="mod__lessons">${m.lessons.map((id) => {
          const L = LESSONS[id];
          return `<li class="lesson${id === state.id ? ' is-current' : ''}" data-done="${done.has(id)}"><a href="#/${id}/1"${id === state.id ? ' aria-current="page"' : ''}><span class="lesson__markbox">${ic(done.has(id) ? 'check' : 'page')}</span><span class="lesson__title" title="${esc(L.title)}">${esc(L.title)}</span></a></li>`;
        }).join('')}</ul></div></div></section>`;
    }).join('');
    $('#progress-n').textContent = `${done.size} / ${total}`;
    $('#progress-bar').style.width = (100 * done.size / total) + '%';
  }

  function renderLesson() {
    const L = LESSONS[state.id], o = info(state.id);
    document.title = `${L.title} · Kubernetes & Docker`;
    $('#lesson-head').innerHTML = `<div class="crumbs"><span>${String(o.mi + 1).padStart(2, '0')}. ${esc(o.mod.title)}</span><span>/</span><span>Leçon ${o.li + 1} sur ${o.mod.lessons.length}</span></div>
      <h1>${esc(L.title)}</h1>
      <div class="chips"><span class="chip chip--time">${ic('clock')}${esc(L.time)}</span><span class="chip chip--level">${ic('signal')}${esc(L.level)}</span><span class="chip chip--steps">${ic('list')}${L.steps.length} étapes</span></div>
      <p>${fmt(L.subtitle)}</p>`;
    $('#legend').innerHTML = (L.legend || [['req', 'requête'], ['res', 'réponse']]).map(([k, t]) => `<span><i class="lg--${k}"></i>${esc(t)}</span>`).join('');
    $('#timeline').style.setProperty('--n', L.steps.length);
    $('#timeline').innerHTML = `<div class="timeline__rail"><span></span></div><ol class="timeline__steps">${L.steps.map((s, i) =>
      `<li><button type="button" data-step="${i}" aria-label="Étape ${i + 1} : ${esc(s.s)}"><span class="timeline__dot">${i + 1}</span><span class="timeline__label">${esc(s.s)}</span></button></li>`).join('')}</ol>`;
    $('#learn').innerHTML = L.learn.map(([t]) => `<li><i>${ic('check')}</i><span>${esc(t)}</span></li>`).join('');
    resetScene(L);
  }

  const TAGS = { problem: 'Problème', technique: 'Technique', concept: 'Concept', pitfall: 'Piège', recap: 'Récap' };
  const CALLOUT = { idea: ['Idée clé', 'sparkles'], know: ['Bon à savoir', 'bulb'], warn: ['Attention', 'warn'] };

  function renderStepUI() {
    const L = LESSONS[state.id], i = state.step, st = L.steps[i], N = L.steps.length;
    $('#step-n').textContent = `Étape ${i + 1} / ${N}`;
    const tag = $('#step-tag');
    tag.className = 'tag tag--' + st.tag; tag.textContent = TAGS[st.tag] || st.tag;
    let body = `<h2>${fmt(st.title)}</h2>` + st.body.map((p) => `<p>${fmt(p)}</p>`).join('');
    if (st.code) body += `<pre class="codeblock">${esc(st.code)}</pre>`;
    if (st.callout) { const [lab, icn] = CALLOUT[st.callout.k]; body += `<div class="callout callout--${st.callout.k}"><span class="callout__icon">${ic(icn)}</span><div><b>${lab}</b>${fmt(st.callout.t)}</div></div>`; }
    if (st.changed?.length) body += `<div class="changed"><b>Ce qui change</b><ul>${st.changed.map((c) => { const minus = c.startsWith('-'); return `<li><i class="${minus ? 'minus' : ''}">${minus ? '−' : '+'}</i>${fmt(c.replace(/^[+-]\s*/, ''))}</li>`; }).join('')}</ul></div>`;
    const sb = $('#step-body');
    sb.innerHTML = `<div class="fresh">${body}</div>`;
    sb.scrollTop = 0;

    $('#back').disabled = i === 0;
    const k = ORDER.findIndex((o) => o.id === state.id);
    const nextLesson = ORDER[k + 1];
    const nb = $('#next');
    nb.disabled = i === N - 1 && !nextLesson;
    $('#next-label').textContent = i < N - 1 ? `Suivant : ${L.steps[i + 1].s}` : nextLesson ? `Leçon suivante : ${LESSONS[nextLesson.id].title}` : 'Cours terminé ✓';

    // HUD: values carry over from earlier steps; the ones set in this step glow
    const vals = {};
    for (let j = 0; j <= i; j++) Object.assign(vals, L.steps[j].hud || {});
    const hot = new Set(Object.keys(st.hud || {}));
    $('#hud').innerHTML = (L.hud || []).map((h) => `<div class="hud${hot.has(h.k) ? ' is-hot' : ''}"><div class="hud__label">${ic(h.icon || 'gauge')}${esc(h.label)}</div><div class="hud__value">${esc(vals[h.k] ?? '—')}</div></div>`).join('');

    $('#timeline-count').textContent = `Étape ${i + 1} sur ${N}`;
    $$('#timeline li').forEach((li, j) => { li.classList.toggle('is-done', j < i); li.classList.toggle('is-current', j === i); });
    $('.timeline__rail span').style.width = N > 1 ? (100 * i / (N - 1)) + '%' : '0';
    $$('#learn li').forEach((li, j) => li.classList.toggle('is-on', i + 1 >= L.learn[j][1]));

    if (i === N - 1 && !done.has(state.id)) { done.add(state.id); store.set('done', [...done]); renderCourse(); }
  }

  function go(id, step) {
    if (!LESSONS[id]) id = ORDER[0].id;
    const L = LESSONS[id];
    step = Math.max(0, Math.min(L.steps.length - 1, step | 0));
    const lessonChanged = id !== state.id;
    state.id = id; state.step = step;
    if (lessonChanged) {
      openMods.add(info(id).mod.id);
      renderCourse();
      renderLesson();
    }
    renderStepUI();
    renderStep(step);
    const h = `#/${id}/${step + 1}`;
    if (location.hash !== h) history.replaceState(null, '', h);
    $('#sidebar').classList.remove('is-open');
  }
  const fromHash = () => { const m = location.hash.match(/^#\/([\w-]+)(?:\/(\d+))?/); return m ? [m[1], (+m[2] || 1) - 1] : [ORDER[0].id, 0]; };
  const nav = (id, step) => { location.hash = `#/${id}/${step + 1}`; };

  function next() {
    const L = LESSONS[state.id];
    if (state.step < L.steps.length - 1) return nav(state.id, state.step + 1);
    const k = ORDER.findIndex((o) => o.id === state.id);
    if (ORDER[k + 1]) nav(ORDER[k + 1].id, 0);
  }
  const back = () => { if (state.step > 0) nav(state.id, state.step - 1); };
  const replay = () => { const i = state.step; renderStep(i, true); renderStepUI(); };

  // ---------- toast & search ----------
  let toastTimer;
  function toast(msg, icon = 'sparkles') {
    const t = $('#toast');
    t.innerHTML = ic(icon) + esc(msg);
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2400);
  }
  const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const INDEX = ORDER.flatMap(({ id, mod }) => {
    const L = LESSONS[id];
    return [{ id, step: 0, title: L.title, where: mod.title, icon: 'book', text: norm(L.title + ' ' + L.subtitle) },
      ...L.steps.map((s, i) => ({ id, step: i, title: s.title.replace(/`/g, ''), where: L.title, icon: 'page', text: norm(s.title + ' ' + s.s + ' ' + s.body.join(' ')) }))];
  });
  const pal = { open: false, hits: [], on: 0 };
  function palRender() {
    const q = norm($('#palette-input').value.trim());
    pal.hits = (q ? INDEX.filter((r) => q.split(/\s+/).every((w) => r.text.includes(w))) : INDEX.filter((r) => r.step === 0)).slice(0, 30);
    pal.on = Math.min(pal.on, Math.max(0, pal.hits.length - 1));
    $('#palette-list').innerHTML = pal.hits.length
      ? pal.hits.map((r, k) => `<li class="${k === pal.on ? 'is-on' : ''}" data-k="${k}">${ic(r.icon)}<span>${esc(r.title)}</span><small>${esc(r.where)}</small></li>`).join('')
      : '<div class="palette__empty">Rien trouvé.</div>';
  }
  function palOpen(v) {
    pal.open = v;
    $('#palette').hidden = !v;
    if (v) { $('#palette-input').value = ''; pal.on = 0; palRender(); $('#palette-input').focus(); }
    else $('#palette-input').blur(); // else arrow keys would stay captured by the hidden input
  }
  function palPick(k) { const r = pal.hits[k]; if (!r) return; palOpen(false); nav(r.id, r.step); }

  // ---------- layout ----------
  function fit() {
    const w = innerWidth, h = innerHeight;
    const mode = w >= 1200 && h >= 560 ? 'desktop' : 'stack';
    document.documentElement.dataset.layout = mode;
    const win = $('#window');
    if (mode === 'desktop') {
      const z = Math.min(w / 1672, h / 1045);
      win.style.zoom = z; win.style.width = w / z + 'px'; win.style.height = h / z + 'px';
    } else { win.style.zoom = ''; win.style.width = ''; win.style.height = ''; }
  }

  function setTheme(t) {
    if (t === 'dark') document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
    store.set('theme', t);
    $('#theme-btn').innerHTML = ic(t === 'dark' ? 'sun' : 'moon');
    $('#theme-btn').setAttribute('aria-label', t === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre');
    $('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#211e1a' : '#f4ebe0');
    const host = $('#defs-host', svg);
    if (host) host.innerHTML = defs();
  }

  // ---------- wiring ----------
  fillIcons();
  renderNav();
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  fit();
  addEventListener('resize', fit);
  addEventListener('hashchange', () => go(...fromHash()));

  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a, li[data-k]');
    if (!t) return;
    if (t.matches('.mod__head')) {
      const id = t.dataset.mod;
      openMods.has(id) ? openMods.delete(id) : openMods.add(id);
      t.parentElement.classList.toggle('is-open', openMods.has(id));
      t.setAttribute('aria-expanded', openMods.has(id));
    } else if (t.matches('[data-nav]')) {
      if (t.dataset.nav !== 'Apprendre') toast(`${t.dataset.nav} arrive bientôt`, t.dataset.nav === 'Labo' ? 'window' : 'sparkles');
    } else if (t.matches('[data-step]')) nav(state.id, +t.dataset.step);
    else if (t.matches('li[data-k]')) palPick(+t.dataset.k);
  });
  $('#next').addEventListener('click', next);
  $('#back').addEventListener('click', back);
  $('#replay').addEventListener('click', replay);
  $('#pause').addEventListener('click', () => setPaused(!anim.paused));
  $('#theme-btn').addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
  $('#lang-btn').addEventListener('click', () => toast("Le cours n'existe qu'en français pour l'instant", 'globe'));
  $('#search-open').addEventListener('click', () => palOpen(true));
  $('#progress').addEventListener('click', () => toast(done.size ? `${done.size} leçon${done.size > 1 ? 's' : ''} terminée${done.size > 1 ? 's' : ''} sur ${ORDER.length}` : 'Va au bout d’une leçon pour la cocher', 'check'));
  $('#menu-btn').addEventListener('click', () => $('#sidebar').classList.add('is-open'));
  $('#drawer-close').addEventListener('click', () => $('#sidebar').classList.remove('is-open'));
  $('#palette').addEventListener('mousedown', (e) => { if (e.target.id === 'palette') palOpen(false); });
  $('#palette-input').addEventListener('input', () => { pal.on = 0; palRender(); });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); palOpen(!pal.open); return; }
    if (pal.open) {
      if (e.key === 'Escape') palOpen(false);
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pal.on = (pal.on + (e.key === 'ArrowDown' ? 1 : -1) + pal.hits.length) % Math.max(1, pal.hits.length); palRender(); }
      else if (e.key === 'Enter') palPick(pal.on);
      return;
    }
    if (e.target.closest?.('input, textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') next();
    else if (e.key === 'ArrowLeft') back();
    else if (e.key === 'r' || e.key === 'R') replay();
    else if (e.key === ' ' && !e.target.closest?.('button, a')) { e.preventDefault(); setPaused(!anim.paused); }
    else if (e.key === 'Escape') $('#sidebar').classList.remove('is-open');
  });

  go(...fromHash());
})();
