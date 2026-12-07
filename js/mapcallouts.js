/* The map's words (issue #184): interactive preview of 5 cartographic label concepts + Claude 0.125 call-outs
 * and a true 2.5× Optical Magnifier Loupe at whole-farm zoom.
 *
 * Modes (switchable live on the Map toolbar when Labels is on):
 *   flags  — 45° Architectural Blueprint Flags + horizontal run brackets above vertical gardens, level in E–W beds
 *   pills  — Staggered In-Garden Horizontal Pills packed cleanly inside each garden footprint (zero wires, zero collisions)
 *   chips  — Compact horizontal 3-letter crop badges inside every bed & split-bed half (full details on hover)
 *   strip  — 100% pure aerial map + synchronized left-to-right bottom Bed Strip (cross-highlights 1:1 on hover)
 *   along  — Crisp -90° along-bed labels inside vertical beds & split halves + level in E–W beds
 *   claude — Original 0.125 call-outs preserved for instant side-by-side comparison on your own farm
 *
 * Plus independent `Loupe` toggle: true 2.6× optical magnifying glass at whole-farm zoom (replaces the wire circle).
 * Read-only: reads the map as drawn and the plan as it is, and writes nothing to either.
 */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', $ = id => document.getElementById(id);
  const RAIL = 4, MOST = 12, LENS = 44, LENS_MOST = 7, FAR = 2.4, LOUPE_FAR = 3.4, LOUPE_R = 102, LOUPE_Z = 2.6;
  const STYLE_KEY = 'lrf.map.labelStyle', LOUPE_KEY = 'lrf.map.loupe';
  const MODES = [
    ['flags', 'Flags', '45° architectural header flags + run brackets above beds'],
    ['pills', 'Pills', 'Staggered horizontal pills packed inside each garden'],
    ['chips', 'Chips', 'Compact horizontal crop-code badges in every bed & split half'],
    ['strip', 'Strip', 'Pure aerial map + synchronized bottom Bed Strip'],
    ['along', 'Along', 'Rotated along-bed crop names inside vertical beds & split halves'],
    ['claude', 'Claude', 'Original 0.125 leader-line call-outs for comparison']
  ];
  let mode = 'flags', loupeOn = true;
  try {
    const savedMode = root.localStorage.getItem(STYLE_KEY);
    if (MODES.some(([k]) => k === savedMode)) mode = savedMode;
    const savedLoupe = root.localStorage.getItem(LOUPE_KEY);
    if (savedLoupe === '0' || savedLoupe === '1') loupeOn = savedLoupe === '1';
  } catch (_) { /* a browser that keeps nothing uses defaults */ }

  let map, host, layer, list, lens, switcher, stripEl, loupeEl, words, wordsSm, App;
  let pointer = null, raf = 0, ROW = 24, pressed = false;
  let stripHover = false, stripGardenId = null, stripHotBedId = null, stripHotCrop = null;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hit = (a, b, m = 2) => a.l < b.r + m && b.l < a.r + m && a.t < b.b + m && b.t < a.b + m;
  const lum = hex => {
    const m = /#?([0-9a-f]{6})/i.exec(hex || '');
    if (!m) return 1;
    const n = parseInt(m[1], 16);
    const f = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f((n >> 16) & 255) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
  };
  const scale = () => { const m = /scale\(([-\d.e]+)\)/.exec(($('mapWorld') && $('mapWorld').getAttribute('transform')) || ''); return m ? +m[1] : 1; };
  const ftPx = () => scale() / (((App.state.plan || {}).map || {}).ftPerPx || 0.1);
  const measured = new Map();
  function width(text, cls) {
    const k = cls + '|' + text;
    if (!measured.has(k)) {
      const target = cls === 'co-in-sm' || cls === 'co-flag-text' || cls === 'co-pill-text' || cls === 'co-gpill' ? wordsSm : words;
      target.setAttribute('class', cls === 'co-gpill' ? 'co-measure-sm' : cls);
      target.textContent = text;
      measured.set(k, target.getComputedTextLength());
    }
    return measured.get(k);
  }

  // Deterministic 3-letter code for Chips mode (smart multi-word initials or clean 3-char prefix)
  const CODE_OVERRIDES = {
    'bush bean': 'BBN', 'pole bean': 'PBN', 'snap pea': 'SNP', 'cherry tomato': 'CTM',
    'summer squash': 'SSQ', 'winter squash': 'WSQ', 'swiss chard': 'SCH', 'sweet corn': 'SWC',
    'salad mix': 'SMX', 'head lettuce': 'HLT', 'salanova lettuce': 'SAL', 'little gem lettuce': 'GEM',
    'asian eggplant': 'AEG', 'pickling cucumber': 'PKC', 'rainbow carrots': 'RCR',
    'hakurei turnip': 'HAK', 'brussels sprouts': 'BRU', 'pak choi': 'PAK', 'bok choy': 'BOK'
  };
  function cropCode(name) {
    const clean = String(name || '').replace(/\([^)]*\)/g, '').replace(/^micro\s*·\s*/i, '').trim();
    if (!clean) return '—';
    const low = clean.toLowerCase();
    if (CODE_OVERRIDES[low]) return CODE_OVERRIDES[low];
    const parts = clean.split(/[\s/-]+/).filter(Boolean);
    if (parts.length >= 2) {
      const first = parts[0][0] || '', rest = parts[1].slice(0, 2);
      if (/^cover:?$/i.test(parts[0])) return 'COV';
      return (first + rest).toUpperCase();
    }
    return clean.slice(0, 3).toUpperCase();
  }

  // Safe UI obstacle rects inside #map so titles and cards never collide with toolbars, scale, or bottom legend
  function uiObstacles(M) {
    const out = [];
    for (const sel of ['.map-tools', '.co-switcher', '.map-scale', '#mapBar', '.co-strip']) {
      const el = document.querySelector(sel);
      if (!el || el.hidden || (!el.offsetWidth && !el.offsetHeight)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      out.push({ l: r.left - M.left, t: r.top - M.top, r: r.right - M.left, b: r.bottom - M.top });
    }
    return out;
  }

  // ── the map as drawn, in the map's own screen space ──
  function read() {
    const plan = App.state.plan, eng = App.state.engine, M = map.getBoundingClientRect();
    const rel = r => ({ l: r.left - M.left, t: r.top - M.top, r: r.right - M.left, b: r.bottom - M.top, w: r.width, h: r.height, cx: r.left - M.left + r.width / 2, cy: r.top - M.top + r.height / 2 });
    const bedOf = new Map(plan.beds.map(b => [String(b.id), b])), plOf = new Map(plan.plantings.map(p => [String(p.id), p]));
    const gardens = new Map();
    for (const el of document.querySelectorAll('#mapPlates .plate')) {
      const g = plan.gardens.find(x => String(x.id) === el.dataset.garden);
      if (g) gardens.set(String(g.id), { g, name: g.name, box: rel(el.getBoundingClientRect()), beds: [] });
    }
    const beds = [];
    for (const el of document.querySelectorAll('#mapBeds g.bed')) {
      const bed = bedOf.get(el.dataset.bed);
      if (!bed || el.style.display === 'none') continue;
      const fills = [...el.querySelectorAll('.bed-fill')].map(f => {
        if (f.dataset.planting) {
          const p = plOf.get(String(f.dataset.planting)), r = p && eng.calc(p);
          return r ? { box: rel(f.getBoundingClientRect()), fill: f.getAttribute('fill') || '', crop: r.c.name, variety: r.c.vname || '' } : null;
        }
        if (f.dataset.crop) {
          const c = eng.crop(f.dataset.crop);
          return c ? { box: rel(f.getBoundingClientRect()), fill: f.getAttribute('fill') || '', crop: c.name, variety: '' } : null;
        }
        return null;
      }).filter(Boolean);
      const b = { bed, id: String(bed.id), n: String(bed.bed), box: rel((el.querySelector('.bed-base') || el).getBoundingClientRect()), fills, garden: String(bed.gardenId) };
      b.cells = fills.length > new Set(fills.map(f => f.crop + '|' + f.variety)).size && new Set(fills.map(f => f.crop)).size > 1;
      b.up = b.box.h >= b.box.w;
      beds.push(b);
      const G = gardens.get(b.garden);
      if (G) G.beds.push(b);
    }
    return { gardens, beds };
  }

  // A garden's grouped lines: runs of neighbouring beds holding the same thing, in physical order; containers once per crop.
  function lines(G) {
    const out = [];
    for (const b of G.beds.filter(x => x.cells)) {
      const by = new Map();
      for (const f of b.fills) (by.get(f.crop) || by.set(f.crop, []).get(f.crop)).push(f);
      for (const [crop, fs] of by) {
        const vs = new Set(fs.map(f => f.variety).filter(Boolean));
        out.push({ kind: 'cells', crop, variety: vs.size === 1 ? [...vs][0] : vs.size > 1 ? `${vs.size} varieties` : '', count: fs.length, fill: fs[0].fill, pts: fs.map(f => [f.box.cx, f.box.cy]), boxes: fs.map(f => f.box), beds: [b] });
      }
    }
    const plain = G.beds.filter(x => !x.cells), up = plain.filter(b => b.up).length >= plain.length / 2;
    plain.sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    const sig = b => [...new Set(b.fills.map(f => f.crop + '|' + f.variety))].join('+');
    let cur = null;
    for (const b of plain) {
      const last = cur && cur.beds[cur.beds.length - 1];
      const near = last && (up ? b.box.l - last.box.r < last.box.w * 1.6 && Math.abs(b.box.cy - last.box.cy) < last.box.h * 0.3
        : b.box.t - last.box.b < last.box.h * 1.6 && Math.abs(b.box.cx - last.box.cx) < last.box.w * 0.3);
      if (cur && cur.k === sig(b) && near) { cur.beds.push(b); continue; }
      const crops = [...new Set(b.fills.map(f => f.crop))], vs = [...new Set(b.fills.map(f => f.variety).filter(Boolean))];
      cur = { kind: 'beds', k: sig(b), beds: [b], up, empty: !crops.length, crop: crops.length ? crops.join(' / ') : 'Empty', variety: crops.length === 1 ? vs.join(', ') : '', fill: b.fills[0] ? b.fills[0].fill : '' };
      out.push(cur);
    }
    for (const it of out) {
      if (it.kind !== 'beds') continue;
      const ns = it.beds.map(b => b.n), nn = ns.map(Number), long = ns.some(x => x.length > 4);
      it.num = long ? '' : ns.length === 1 ? ns[0] : nn.every((x, i) => Number.isFinite(x) && (!i || x === nn[i - 1] + 1)) ? `${ns[0]}–${ns[ns.length - 1]}` : ns.join(', ');
      it.title = long && ns.length === 1 ? ns[0] : '';
      if (it.title && it.variety && it.title.includes(it.variety)) it.variety = '';
    }
    return out;
  }

  // Median spacing between adjacent beds in a garden (px)
  function gardenPitch(G) {
    const plain = G.beds.filter(b => !b.cells);
    if (!plain.length) return 0;
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const sorted = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx : a.box.cy - b.box.cy);
    if (sorted.length === 1) return up ? sorted[0].box.w : sorted[0].box.h;
    const diffs = [];
    for (let i = 1; i < sorted.length; i++) {
      const d = up ? sorted[i].box.cx - sorted[i - 1].box.cx : sorted[i].box.cy - sorted[i - 1].box.cy;
      if (d > 2) diffs.push(d);
    }
    if (!diffs.length) return up ? sorted[0].box.w : sorted[0].box.h;
    diffs.sort((a, b) => a - b);
    return diffs[Math.floor(diffs.length / 2)];
  }
  const union = bs => ({ l: Math.min(...bs.map(b => b.box.l)), t: Math.min(...bs.map(b => b.box.t)), r: Math.max(...bs.map(b => b.box.r)), b: Math.max(...bs.map(b => b.box.b)) });

  function rowHtml(it, lit) {
    const sw = `<i class="co-sw${it.fill ? '' : ' co-none'}"${it.fill ? ` style="background:${esc(it.fill)}"` : ''}></i>`;
    const num = `<span class="co-num">${esc(it.kind === 'cells' ? '' : it.num || '')}</span>`;
    const name = it.kind === 'cells' ? `${esc(it.crop)} ×${it.count}` : `${it.title ? `<span class="co-var">${esc(it.title)}</span> ` : ''}${esc(it.crop)}`;
    return `<li class="co-row${lit ? ' on' : ''}${it.empty ? ' co-blank' : ''}">${sw}${num}<span class="co-crop">${name}</span><span class="co-var">${esc(it.variety || '')}</span></li>`;
  }

  // Group contiguous beds sharing the same crop (for clean Flags brackets & Pills summaries even when varieties differ)
  function cropRuns(G) {
    const plain = G.beds.filter(x => !x.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    plain.sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    const keyOf = b => [...new Set(b.fills.map(f => f.crop))].join(' / ');
    const out = [];
    let cur = null;
    for (const b of plain) {
      const k = keyOf(b), last = cur && cur.beds[cur.beds.length - 1];
      const near = last && (up ? b.box.l - last.box.r < last.box.w * 1.6 && Math.abs(b.box.cy - last.box.cy) < last.box.h * 0.3
        : b.box.t - last.box.b < last.box.h * 1.6 && Math.abs(b.box.cx - last.box.cx) < last.box.w * 0.3);
      if (cur && cur.k === k && near) { cur.beds.push(b); continue; }
      cur = { kind: 'beds', k, beds: [b], up, empty: !k, crop: k || 'Empty', fill: b.fills[0] ? b.fills[0].fill : '' };
      out.push(cur);
    }
    for (const it of out) {
      const ns = it.beds.map(b => b.n), nn = ns.map(Number), long = ns.some(x => x.length > 4);
      it.num = long ? '' : ns.length === 1 ? ns[0] : nn.every((x, i) => Number.isFinite(x) && (!i || x === nn[i - 1] + 1)) ? `${ns[0]}–${ns[ns.length - 1]}` : ns.join(', ');
    }
    return out;
  }

  // Draw crisp horizontal labels inside horizontal (E–W) planting segments (including split-bed halves)
  function drawHorizontalSegments(G, deep) {
    let s = '';
    for (const b of G.beds) {
      if (b.cells || b.up) continue;
      for (const f of b.fills) {
        const w = f.box.w, h = f.box.h;
        if (w < 36 || h < 15) continue;
        const cls = h >= 22 ? 'co-in' : 'co-in-sm';
        const full = f.variety ? `${f.crop} · ${f.variety}` : f.crop;
        const fits = t => width(t, cls) + 12 <= w;
        const txt = deep && fits(full) ? full : fits(f.crop) ? f.crop : null;
        if (!txt) continue;
        s += `<text class="${cls}${lum(f.fill) > 0.21 ? '' : ' light'}" x="${f.box.cx.toFixed(1)}" y="${f.box.cy.toFixed(1)}">${esc(txt)}</text>`;
      }
    }
    return s;
  }

  // Draw blueprint bed-number strip along the clear plate margin of a soil garden (clipped out of UI obstacles)
  function drawBedNumbers(G, hot, obstacles, W, Hh) {
    if (ftPx() < LOUPE_FAR) return '';
    const plain = G.beds.filter(b => !b.cells && b.n && b.n.length <= 4);
    if (!plain.length) return '';
    const pitch = gardenPitch(G);
    if (pitch < 14) return '';
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    let s = '';
    for (const b of plain) {
      const isHot = (hot && hot.b === b) || (stripHotBedId && stripHotBedId === b.id);
      const x = up ? b.box.cx : b.box.l - 9;
      const y = up ? b.box.t - 6.5 : b.box.cy;
      const nb = { l: x - 9, r: x + 9, t: y - 7, b: y + 7 };
      if (nb.l < 4 || nb.r > W - 4 || nb.t < 4 || nb.b > Hh - 4 || obstacles.some(o => hit(nb, o, 2))) continue;
      if (isHot) s += `<rect class="co-bednum-bg" x="${nb.l.toFixed(1)}" y="${nb.t.toFixed(1)}" width="18" height="14" rx="4"/>`;
      s += `<text class="co-bednum${isHot ? ' hot' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${esc(b.n)}</text>`;
    }
    return s;
  }

  // Draw wide contiguous run labels at whole-farm zoom (e.g., Basil ×6 across 6 identical adjacent beds)
  function drawWideRunBlocks(G) {
    let s = '';
    for (const it of cropRuns(G)) {
      if (it.empty || it.beds.length < 3) continue;
      const u = union(it.beds), w = u.r - u.l, h = u.b - u.t;
      const txt = `${it.crop} ×${it.beds.length}`;
      if (width(txt, 'co-in-sm') + 14 <= w && h >= 20) {
        s += `<text class="co-in-sm${lum(it.fill) > 0.21 ? '' : ' light'}" x="${((u.l + u.r) / 2).toFixed(1)}" y="${((u.t + u.b) / 2).toFixed(1)}">${esc(txt)}</text>`;
      }
    }
    return s;
  }

  // ── IDEA 1: 45° Architectural Blueprint Flags + horizontal run brackets ──
  function drawFlags(G, hot, others, obstacles, W, Hh, deep) {
    let s = drawHorizontalSegments(G, deep);
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.length && plain.filter(b => b.up).length >= plain.length / 2;
    const pitch = gardenPitch(G);
    s += drawBedNumbers(G, hot, obstacles, W, Hh);
    if (!up) return { s, sideUsed: null };
    if (ftPx() < LOUPE_FAR || pitch < 14) {
      s += drawWideRunBlocks(G);
      return { s, sideUsed: null };
    }
    const b = G.box;
    // Skip flags for gardens peeking mostly off-screen or behind the bottom legend
    if (b.t > Hh - 90 || b.b < 70) return { s, sideUsed: null };
    const bandBlocked = (y0, y1) => {
      if (y0 < 6 || y1 > Hh - 56) return true;
      const box = { l: b.l, r: b.r, t: y0, b: y1 };
      return others.some(o => hit(box, o.box, 4));
    };
    const canAbove = !bandBlocked(b.t - 58, b.t - 4);
    const canBelow = !bandBlocked(b.b + 4, b.b + 58);
    if (!canAbove && !canBelow) {
      s += drawWideRunBlocks(G);
      return { s, sideUsed: null };
    }
    const above = canAbove;
    const edge = above ? b.t - 2 : b.b + 2;
    const dir = above ? -1 : 1;

    for (const it of cropRuns(G)) {
      if (it.empty) continue;
      const u = union(it.beds), midX = (u.l + u.r) / 2, uW = u.r - u.l;
      const isHot = !!hot && it.beds.includes(hot.b);
      const label = it.crop + (it.beds.length > 1 ? ` ×${it.beds.length}` : '');
      const tw = width(label, 'co-flag-text') + 18;
      if (it.beds.length >= 3 || uW >= tw + 6) {
        const by = edge + dir * 11;
        const px = Math.max(8, Math.min(W - tw - 8, midX - tw / 2));
        const py = above ? by - 18 : by + 2;
        const fb = { l: px, r: px + tw, t: py, b: py + 18 };
        if (obstacles.some(o => hit(fb, o, 3))) continue;
        s += `<path class="co-flag-tick${isHot ? ' hot' : ''}" d="M${(u.l + 3).toFixed(1)} ${edge.toFixed(1)}V${by.toFixed(1)}H${(u.r - 3).toFixed(1)}V${edge.toFixed(1)}"/>`;
        s += `<rect class="co-flag-box${isHot ? ' hot' : ''}" x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${tw.toFixed(1)}" height="18" rx="4"/>`;
        s += `<circle cx="${(px + 7).toFixed(1)}" cy="${(py + 9).toFixed(1)}" r="3.2" fill="${isHot ? '#ffffff' : esc(it.fill || '#999')}"/>`;
        s += `<text class="co-flag-text${isHot ? ' hot' : ''}" x="${(px + 14).toFixed(1)}" y="${(py + 9).toFixed(1)}">${esc(label)}</text>`;
      } else {
        const ax = midX, ay = edge + dir * 6;
        const ang = above ? -42 : 42;
        const boxW = Math.min(tw + 4, 122);
        const short = tw + 4 > 122 ? it.crop.slice(0, 14) + '…' : label;
        const reachX = boxW * 0.74, reachY = boxW * 0.67 + 12;
        const fb = above
          ? { l: ax - 4, r: ax + reachX, t: ay - reachY, b: ay }
          : { l: ax - 4, r: ax + reachX, t: ay, b: ay + reachY };
        if (fb.l < 4 || fb.r > W - 4 || fb.t < 4 || fb.b > Hh - 4 || obstacles.some(o => hit(fb, o, 3))) continue;
        s += `<line class="co-flag-tick${isHot ? ' hot' : ''}" x1="${ax.toFixed(1)}" y1="${edge.toFixed(1)}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}"/>`;
        s += `<g transform="translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${ang})">`;
        s += `<rect class="co-flag-box${isHot ? ' hot' : ''}" x="0" y="-9" width="${boxW.toFixed(1)}" height="18" rx="4"/>`;
        s += `<circle cx="7" cy="0" r="3.2" fill="${isHot ? '#ffffff' : esc(it.fill || '#999')}"/>`;
        s += `<text class="co-flag-text${isHot ? ' hot' : ''}" x="14" y="0">${esc(short)}</text>`;
        s += `</g>`;
      }
    }
    return { s, sideUsed: above ? 'above' : 'below' };
  }

  // ── IDEA 2: Staggered In-Garden Horizontal Pills (100% inside garden footprint, zero wires) ──
  function drawStaggeredPills(G, hot, obstacles, W, Hh, deep) {
    let s = drawHorizontalSegments(G, deep);
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.length && plain.filter(b => b.up).length >= plain.length / 2;
    s += drawBedNumbers(G, hot, obstacles, W, Hh);
    if (!up) return s;
    const b = G.box, bedH = plain.reduce((m, x) => Math.max(m, x.box.h), 0);
    if (bedH < 68 || b.w < 78) return s + drawWideRunBlocks(G);

    const bedTop = Math.min(...plain.map(x => x.box.t));
    const bedBot = Math.max(...plain.map(x => x.box.b));
    const laneStep = 26, maxLanes = Math.max(1, Math.floor((bedBot - bedTop - 20) / laneStep));
    const laneRight = new Array(maxLanes).fill(-1e9);
    const its = cropRuns(G).filter(it => !it.empty);

    for (const it of its) {
      const u = union(it.beds), cx = (u.l + u.r) / 2;
      const isHot = !!hot && it.beds.includes(hot.b);
      const prefix = it.num ? `${it.num} · ` : '';
      const label = prefix + it.crop + (it.beds.length > 1 ? ` ×${it.beds.length}` : '');
      const tw = Math.min(width(label, 'co-pill-text') + 20, Math.max(76, b.w - 8));
      const px = Math.max(b.l + 4, Math.min(b.r - tw - 4, cx - tw / 2));

      let lane = -1;
      for (let k = 0; k < maxLanes; k++) {
        if (px >= laneRight[k] + 5) { lane = k; break; }
      }
      if (lane < 0) continue;
      laneRight[lane] = px + tw;
      const py = bedTop + 16 + lane * laneStep;
      const pb = { l: px, r: px + tw, t: py - 9, b: py + 10 };
      if (obstacles.some(o => hit(pb, o, 2))) continue;
      s += `<circle cx="${cx.toFixed(1)}" cy="${(py + 12).toFixed(1)}" r="2.8" fill="${isHot ? '#e4521b' : '#ffffff'}" stroke="#13241c" stroke-width="1"/>`;
      s += `<rect class="co-pill-box${isHot ? ' hot' : ''}" x="${px.toFixed(1)}" y="${(py - 9).toFixed(1)}" width="${tw.toFixed(1)}" height="19" rx="4"/>`;
      s += `<circle cx="${(px + 8).toFixed(1)}" cy="${(py + 0.5).toFixed(1)}" r="3.4" fill="${esc(it.fill || '#999')}"/>`;
      s += `<text class="co-pill-text${isHot ? ' hot' : ''}" x="${(px + 15).toFixed(1)}" y="${(py + 0.5).toFixed(1)}">${esc(label)}</text>`;
    }
    return s;
  }

  // ── IDEA 3: Compact Horizontal 3-Letter Crop Chips inside every bed & split-bed half ──
  function drawChips(G, hot, obstacles, W, Hh, deep) {
    let s = drawBedNumbers(G, hot, obstacles, W, Hh);
    for (const b of G.beds) {
      for (const f of b.fills) {
        const w = f.box.w, h = f.box.h;
        if (w < 16 || h < 16) continue;
        const cls = h >= 22 ? 'co-in' : 'co-in-sm';
        const full = f.variety ? `${f.crop} · ${f.variety}` : f.crop;
        if (!b.up && width(full, cls) + 12 <= w && deep) {
          s += `<text class="${cls}${lum(f.fill) > 0.21 ? '' : ' light'}" x="${f.box.cx.toFixed(1)}" y="${f.box.cy.toFixed(1)}">${esc(full)}</text>`;
          continue;
        }
        if (!b.up && width(f.crop, cls) + 12 <= w) {
          s += `<text class="${cls}${lum(f.fill) > 0.21 ? '' : ' light'}" x="${f.box.cx.toFixed(1)}" y="${f.box.cy.toFixed(1)}">${esc(f.crop)}</text>`;
          continue;
        }
        const code = cropCode(f.crop);
        const lightInk = lum(f.fill) <= 0.21;
        const cw = Math.min(28, Math.max(18, w - 2)), ch = 15;
        s += `<rect class="co-chip-bg${lightInk ? ' dark' : ''}" x="${(f.box.cx - cw / 2).toFixed(1)}" y="${(f.box.cy - ch / 2).toFixed(1)}" width="${cw.toFixed(1)}" height="${ch}" rx="4"/>`;
        s += `<text class="co-chip-text${lightInk ? ' light' : ''}" x="${f.box.cx.toFixed(1)}" y="${f.box.cy.toFixed(1)}">${esc(code)}</text>`;
      }
    }
    return s;
  }

  // ── CONCEPT A: Clean -90° Along-Bed Labels inside vertical beds + split-bed halves ──
  function drawAlong(G, hot, obstacles, W, Hh, deep) {
    let s = drawBedNumbers(G, hot, obstacles, W, Hh);
    for (const b of G.beds) {
      if (b.cells) continue;
      for (const f of b.fills) {
        const w = f.box.w, h = f.box.h;
        const light = lum(f.fill) <= 0.21;
        if (!b.up) {
          if (w < 36 || h < 15) continue;
          const cls = h >= 22 ? 'co-in' : 'co-in-sm';
          const full = f.variety ? `${f.crop} · ${f.variety}` : f.crop;
          const t = deep && width(full, cls) + 12 <= w ? full : width(f.crop, cls) + 12 <= w ? f.crop : null;
          if (t) s += `<text class="${cls}${light ? ' light' : ''}" x="${f.box.cx.toFixed(1)}" y="${f.box.cy.toFixed(1)}">${esc(t)}</text>`;
        } else {
          if (w < 14 || h < 34) continue;
          const cls = w >= 22 ? 'co-in' : 'co-in-sm';
          const full = f.variety ? `${f.crop} · ${f.variety}` : f.crop;
          const t = deep && width(full, cls) + 14 <= h ? full : width(f.crop, cls) + 14 <= h ? f.crop : null;
          if (t) {
            s += `<text class="${cls}${light ? ' light' : ''}" x="${f.box.cx.toFixed(1)}" y="${f.box.cy.toFixed(1)}" transform="rotate(-90 ${f.box.cx.toFixed(1)} ${f.box.cy.toFixed(1)})">${esc(t)}</text>`;
          }
        }
      }
    }
    if (gardenPitch(G) < 14) s += drawWideRunBlocks(G);
    return s;
  }

  // ── Wire-free clamped summary card for dense container / crate / tower yards ──
  function showContainerCard(G, hot, W, Hh, obstacles) {
    const its = lines(G).filter(it => it.kind === 'cells');
    if (!its.length) { list.hidden = true; return ''; }
    const total = its.reduce((a, it) => a + it.count, 0);
    const litCrop = (hot && hot.crop) || stripHotCrop || '';
    list.className = 'co-list co-interactive';
    list.innerHTML = `<p class="co-head">${esc(G.name)} · ${total} spaces</p><ol>${its.slice(0, MOST).map(it => rowHtml(it, litCrop === it.crop)).join('')}</ol>${its.length > MOST ? `<p class="co-more">and ${its.length - MOST} more</p>` : ''}`;
    list.hidden = false;
    const lw = list.offsetWidth, lh = list.offsetHeight;
    const M = map.getBoundingClientRect(), Hs = host.getBoundingClientRect();
    const topMin = obstacles.reduce((y, o) => (o.t < 110 && o.r > W / 2 ? Math.max(y, o.b + 8) : y), 10);
    const botMax = Hh - 60;
    const preferRight = G.box.r + 12 + lw <= W - 10;
    const left = preferRight ? G.box.r + 12 : Math.max(10, G.box.l - lw - 12);
    const top = Math.max(topMin, Math.min(botMax - lh, G.box.t));
    list.style.left = (M.left - Hs.left + left) + 'px';
    list.style.top = (M.top - Hs.top + top) + 'px';

    // Orange highlight outline around matching containers (zero wires!)
    let ring = '';
    if (litCrop) {
      const hitItem = its.find(it => it.crop === litCrop);
      if (hitItem && hitItem.boxes) {
        for (const bx of hitItem.boxes) {
          ring += `<rect class="co-hot-ring" x="${(bx.l - 1).toFixed(1)}" y="${(bx.t - 1).toFixed(1)}" width="${(bx.w + 2).toFixed(1)}" height="${(bx.h + 2).toFixed(1)}" rx="2"/>`;
        }
      }
    }
    return ring;
  }

  // ── IDEA 4: Docked Synchronized Bottom Bed Strip ──
  function renderStrip(G, hot) {
    if (!G) { stripEl.hidden = true; return ''; }
    stripGardenId = String(G.g.id);
    const isCells = G.beds.some(b => b.cells);
    const items = isCells ? lines(G).filter(it => it.kind === 'cells') : [...G.beds].sort((a, b) => (a.up ? a.box.cx - b.box.cx : a.box.cy - b.box.cy));
    let cellsHtml = '';
    if (isCells) {
      const litCrop = stripHotCrop || (hot && hot.crop) || '';
      cellsHtml = items.map(it => `<button type="button" class="co-strip-cell${litCrop === it.crop ? ' hot' : ''}" data-strip-crop="${esc(it.crop)}"><div class="co-strip-top"><span class="co-strip-num">×${it.count}</span><i class="co-sw" style="background:${esc(it.fill || '#ccc')}"></i></div><span class="co-strip-crop">${esc(it.crop)}</span><span class="co-strip-var">${esc(it.variety || '—')}</span></button>`).join('');
    } else {
      const litId = stripHotBedId || (hot && hot.b && hot.b.id) || '';
      cellsHtml = items.map(b => {
        const crops = [...new Set(b.fills.map(f => f.crop))], vars = [...new Set(b.fills.map(f => f.variety).filter(Boolean))];
        const cropTxt = crops.length ? crops.join(' / ') : 'Empty';
        const varTxt = crops.length === 1 && vars.length ? vars.join(', ') : (crops.length > 1 ? 'split bed' : '—');
        const fill = b.fills[0] ? b.fills[0].fill : '';
        return `<button type="button" class="co-strip-cell${litId === b.id ? ' hot' : ''}" data-strip-bed="${esc(b.id)}"><div class="co-strip-top"><span class="co-strip-num">${esc(b.n)}</span><i class="co-sw${fill ? '' : ' co-none'}"${fill ? ` style="background:${esc(fill)}"` : ''}></i></div><span class="co-strip-crop">${esc(cropTxt)}</span><span class="co-strip-var">${esc(varTxt)}</span></button>`;
      }).join('');
    }
    stripEl.innerHTML = `<div class="co-strip-head"><b>${esc(G.name)}</b><small>${items.length} ${isCells ? 'crops' : 'beds'} · hover to highlight, click to inspect</small></div><div class="co-strip-row">${cellsHtml}</div>`;
    stripEl.hidden = false;

    // Cross-highlight hovered bed or container group directly on the map!
    let ring = '';
    if (stripHotBedId) {
      const target = G.beds.find(b => b.id === stripHotBedId);
      if (target) ring += `<rect class="co-hot-ring" x="${(target.box.l - 1.5).toFixed(1)}" y="${(target.box.t - 1.5).toFixed(1)}" width="${(target.box.w + 3).toFixed(1)}" height="${(target.box.h + 3).toFixed(1)}" rx="3"/>`;
    } else if (stripHotCrop && isCells) {
      const target = items.find(it => it.crop === stripHotCrop);
      if (target && target.boxes) {
        for (const bx of target.boxes) ring += `<rect class="co-hot-ring" x="${(bx.l - 1).toFixed(1)}" y="${(bx.t - 1).toFixed(1)}" width="${(bx.w + 2).toFixed(1)}" height="${(bx.h + 2).toFixed(1)}" rx="2"/>`;
      }
    }
    return ring;
  }

  // ── IDEA 5: True 2.6× Optical Magnifier Loupe at whole-farm zoom ──
  function renderLoupe(gardens, beds, hot, W, Hh) {
    if (!pointer || pressed || !loupeOn || mode === 'claude' || ftPx() >= LOUPE_FAR || map.classList.contains('lens-on')) {
      loupeEl.hidden = true;
      document.body.classList.remove('co-loupe-on');
      return;
    }
    const P = pointer, rad = LOUPE_R / LOUPE_Z;
    const nearby = beds.filter(b => b.box.r >= P.x - rad - 8 && b.box.l <= P.x + rad + 8 && b.box.b >= P.y - rad - 8 && b.box.t <= P.y + rad + 8);
    if (!nearby.length) {
      loupeEl.hidden = true;
      document.body.classList.remove('co-loupe-on');
      return;
    }
    const tx = x => LOUPE_R + (x - P.x) * LOUPE_Z;
    const ty = y => LOUPE_R + (y - P.y) * LOUPE_Z;
    let inner = `<rect x="0" y="0" width="${LOUPE_R * 2}" height="${LOUPE_R * 2}" fill="${map.classList.contains('on-photo') ? '#496641' : '#e6ece8'}"/>`;
    for (const G of gardens.values()) {
      if (G.box.r < P.x - rad - 10 || G.box.l > P.x + rad + 10 || G.box.b < P.y - rad - 10 || G.box.t > P.y + rad + 10) continue;
      inner += `<rect x="${tx(G.box.l).toFixed(1)}" y="${ty(G.box.t).toFixed(1)}" width="${(G.box.w * LOUPE_Z).toFixed(1)}" height="${(G.box.h * LOUPE_Z).toFixed(1)}" rx="6" fill="rgba(220,228,222,0.96)" stroke="rgba(19,36,28,0.28)" stroke-width="1"/>`;
    }
    for (const b of nearby) {
      const bx = tx(b.box.l), by = ty(b.box.t), bw = b.box.w * LOUPE_Z, bh = b.box.h * LOUPE_Z;
      const isHot = hot && hot.b === b;
      inner += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="2" fill="#fbfcfb" stroke="${isHot ? '#e4521b' : 'rgba(19,36,28,0.45)'}" stroke-width="${isHot ? 2.2 : 1}"/>`;
      for (const f of b.fills) {
        const fx = tx(f.box.l), fy = ty(f.box.t), fw = f.box.w * LOUPE_Z, fh = f.box.h * LOUPE_Z;
        const fill = f.fill || '#8aa08e', light = lum(fill) <= 0.21;
        inner += `<rect x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" width="${fw.toFixed(1)}" height="${fh.toFixed(1)}" fill="${esc(fill)}" stroke="rgba(19,36,28,0.18)" stroke-width="0.6"/>`;
        if (!b.cells) {
          const cx = fx + fw / 2, cy = fy + fh / 2;
          if (!b.up && fw >= 30 && fh >= 13) {
            const txt = fw >= 95 && f.variety ? `${f.crop} · ${f.variety}` : f.crop;
            inner += `<text class="co-loupe-crop" x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" fill="${light ? '#ffffff' : '#13241c'}">${esc(txt.slice(0, Math.max(4, Math.floor(fw / 6.5))))}</text>`;
          } else if (b.up && fw >= 12 && fh >= 32) {
            const txt = fh >= 105 && f.variety ? `${f.crop} · ${f.variety}` : f.crop;
            inner += `<text class="co-loupe-crop" x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" transform="rotate(-90 ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="${light ? '#ffffff' : '#13241c'}">${esc(txt.slice(0, Math.max(4, Math.floor(fh / 6.5))))}</text>`;
          }
        }
      }
      if (!b.cells && b.n && b.n.length <= 4 && (b.up ? bw >= 12 : bh >= 12)) {
        const nx = b.up ? bx + bw / 2 : bx - 9, ny = b.up ? by - 7 : by + bh / 2;
        inner += `<text class="co-loupe-bednum" x="${nx.toFixed(1)}" y="${ny.toFixed(1)}">${esc(b.n)}</text>`;
      }
    }
    // Subtle center crosshair
    inner += `<circle class="co-loupe-cross" cx="${LOUPE_R}" cy="${LOUPE_R}" r="4"/>`;
    loupeEl.innerHTML = `<svg viewBox="0 0 ${LOUPE_R * 2} ${LOUPE_R * 2}" aria-hidden="true">${inner}</svg>`;
    const M = map.getBoundingClientRect(), Hs = host.getBoundingClientRect();
    const lx = Math.max(8, Math.min(W - LOUPE_R * 2 - 8, P.x - LOUPE_R));
    const ly = Math.max(8, Math.min(Hh - LOUPE_R * 2 - 54, P.y - LOUPE_R));
    loupeEl.style.left = (M.left - Hs.left + lx) + 'px';
    loupeEl.style.top = (M.top - Hs.top + ly) + 'px';
    loupeEl.hidden = false;
    document.body.classList.add('co-loupe-on');
  }

  // ── Original Claude 0.125 Call-Outs (preserved verbatim under "Claude" mode for side-by-side comparison) ──
  function paintClaude(gardens, beds, over, hot, W, Hh) {
    const kept = [], bedBoxes = beds.map(b => b.box);
    const far = ftPx() < FAR, focus = far || pressed ? null : over;
    document.body.classList.toggle('co-focus', !!focus);
    let s = '';
    for (const G of [...gardens.values()].sort((a, b) => b.beds.length - a.beds.length)) {
      const b = G.box;
      if (G === focus || b.r < 0 || b.l > W || b.b < 0 || b.t > Hh) continue;
      const w = width(G.name, 'co-garden');
      for (const [x, y] of [[b.l + 2, b.t - 10], [b.l + 2, b.b + 11]]) {
        const bx = { l: x - 2, r: x + w + 2, t: y - 8, b: y + 8 };
        if (bx.l < 2 || bx.r > W - 2 || bx.t < 2 || bx.b > Hh - 2 || bedBoxes.some(o => hit(bx, o, 1)) || kept.some(o => hit(bx, o, 6))) continue;
        kept.push(bx); s += `<text class="co-garden" data-garden="${esc(G.g.id)}" x="${x.toFixed(1)}" y="${y.toFixed(1)}"><title>Zoom to ${esc(G.name)}</title>${esc(G.name)}</text>`; break;
      }
    }
    const inside = new Set(), deep = ftPx() >= 9;
    for (const G of gardens.values()) for (const it of lines(G)) {
      if (it.kind !== 'beds' || it.empty || it.beds.some(b => b.box.w < 4)) continue;
      const u = union(it.beds), w = u.r - u.l, h = u.b - u.t, name = it.crop + (it.beds.length > 1 ? ` ×${it.beds.length}` : ''), full = it.variety ? `${name} · ${it.variety}` : name;
      const fits = t => width(t, 'co-in') + 16 <= w && h >= 22, t = (deep || G === focus) && fits(full) ? full : fits(name) ? name : null;
      if (!t) continue;
      s += `<text class="co-in${lum(it.fill) > 0.3 ? '' : ' light'}" x="${((u.l + u.r) / 2).toFixed(1)}" y="${((u.t + u.b) / 2).toFixed(1)}">${esc(t)}</text>`;
      it.beds.forEach(b => inside.add(b));
    }
    layer.querySelector('.co-ink').innerHTML = s;
    if (focus) besideGarden(focus, inside, hot, W, Hh); else list.hidden = true;
    if (far && pointer) underPointer(gardens, W, Hh); else lens.hidden = true;
  }

  function besideGarden(G, inside, hot, W, Hh) {
    const its = lines(G).filter(it => it.kind === 'cells' || it.beds.some(b => !inside.has(b)));
    if (!its.length) { list.hidden = true; return; }
    list.className = 'co-list';
    const b = G.box, ups = its.filter(it => it.kind === 'beds' && it.up), side = its.filter(it => !(it.kind === 'beds' && it.up));
    const others = [...gardensNow.values()].filter(o => o !== G);
    const clear = (y0, y1) => y0 > 0 && y1 < Hh && !others.some(o => o.box.r > b.l && o.box.l < b.r && o.box.b > y0 && o.box.t < y1);
    const n0 = Math.min(ups.length, MOST), above = clear(b.t - n0 * RAIL - 16, b.t - 1) || !clear(b.b + 1, b.b + n0 * RAIL + 16);
    const lit = it => !!hot && (it.kind === 'cells' ? hot.crop === it.crop && it.beds.includes(hot.b) : it.beds.includes(hot.b));
    let right = true;
    const routes = [];
    const place = () => {
      routes.length = 0;
      const colX = right ? b.r + 14 + n0 * RAIL + 10 : b.l - 14 - n0 * RAIL - 10;
      if (n0) {
        const ord = ups.slice(0, n0).map(it => { const ends = it.beds.map(x => [x.box.cx, above ? x.box.t : x.box.b]); return { it, ends, x: ends.reduce((a, p) => a + p[0], 0) / ends.length }; })
          .sort((p, q) => right ? q.x - p.x : p.x - q.x);
        const edge = above ? b.t : b.b, dir = above ? -1 : 1, y0 = edge + dir * (8 + (n0 - 1) * RAIL);
        ord.forEach((o, k) => {
          const ry = edge + dir * (8 + k * RAIL), tx = right ? b.r + 14 + k * RAIL : b.l - 14 - k * RAIL, ly = above ? y0 + (n0 - 1 - k) * ROW : y0 - (n0 - 1 - k) * ROW, xs = o.ends.map(p => p[0]);
          let d = '';
          for (const p of o.ends) d += `M${p[0].toFixed(1)} ${(p[1] + dir).toFixed(1)}V${ry.toFixed(1)}`;
          d += `M${(right ? Math.min(...xs) : Math.max(...xs)).toFixed(1)} ${ry.toFixed(1)}H${tx.toFixed(1)}V${ly.toFixed(1)}H${colX.toFixed(1)}`;
          routes.push({ it: o.it, y: ly, d });
        });
        routes.sort((p, q) => p.y - q.y);
      }
      const room = MOST - routes.length, rest = side.slice(0, Math.max(0, room)).map(it => {
        const pts = it.kind === 'cells' ? [it.pts.slice().sort((p, q) => right ? q[0] - p[0] : p[0] - q[0])[0]] : it.beds.map(x => [right ? x.box.r : x.box.l, x.box.cy]);
        return { it, pts, y: pts.reduce((a, p) => a + p[1], 0) / pts.length, dot: it.kind === 'cells' };
      }).sort((p, q) => p.y - q.y);
      if (rest.length) {
        const mid = rest.reduce((a, r) => a + r.y, 0) / rest.length, start = routes.length ? routes[routes.length - 1].y + ROW : mid - (rest.length - 1) * ROW / 2;
        const ex = right ? b.r + 8 : b.l - 8;
        rest.forEach((r, k) => {
          const ly = start + k * ROW, my = r.pts.reduce((a, p) => a + p[1], 0) / r.pts.length;
          let d = '';
          for (const p of r.pts) d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}H${ex.toFixed(1)}`;
          d += `M${ex.toFixed(1)} ${my.toFixed(1)}L${(right ? colX - 10 : colX + 10).toFixed(1)} ${ly.toFixed(1)}H${colX.toFixed(1)}`;
          routes.push({ it: r.it, y: ly, d, dot: r.dot && r.pts[0] });
        });
      }
      return colX;
    };
    list.innerHTML = `<p class="co-head">${esc(G.name)}</p><ol>${its.slice(0, MOST).map(it => rowHtml(it, lit(it))).join('')}</ol>`;
    list.hidden = false;
    const lw = list.offsetWidth;
    right = W - b.r >= lw + 40 + n0 * RAIL || W - b.r >= b.l;
    if (!above && b.l >= lw + 40 + n0 * RAIL) right = false;
    const colX = place();
    const more = its.length - routes.length;
    list.innerHTML = `<p class="co-head">${esc(G.name)}</p><ol>${routes.map(r => rowHtml(r.it, lit(r.it))).join('')}</ol>${more > 0 ? `<p class="co-more">and ${more} more: pick a bed to see it</p>` : ''}`;
    const head = list.querySelector('.co-head').offsetHeight, padTop = list.querySelector('ol').offsetTop - head;
    let top = routes[0].y - ROW / 2 - head - padTop;
    const tall = list.offsetHeight, shift = top + tall > Hh - 56 ? Math.max(8 - top, Hh - 56 - tall - top) : top < 8 ? 8 - top : 0;
    top += shift;
    const left = right ? colX - 4 : colX - list.offsetWidth + 4;
    const M = map.getBoundingClientRect(), Hs = host.getBoundingClientRect();
    list.style.left = (M.left - Hs.left + left) + 'px'; list.style.top = (M.top - Hs.top + top) + 'px';
    let s = '';
    for (const r of routes) {
      const d = shift ? r.d.replace(/V([-\d.]+)H([-\d.]+)$/, (m, v, h) => `V${(+v + shift).toFixed(1)}H${h}`).replace(/L([-\d.]+) ([-\d.]+)H([-\d.]+)$/, (m, x, y, h) => `L${x} ${(+y + shift).toFixed(1)}H${h}`) : r.d;
      s += `<path class="co-lead-under" d="${d}"/><path class="co-lead" d="${d}"/>`;
      if (r.dot) s += `<circle class="co-dot" cx="${r.dot[0].toFixed(1)}" cy="${r.dot[1].toFixed(1)}" r="2"/>`;
    }
    layer.querySelector('.co-ink').insertAdjacentHTML('beforeend', s);
  }

  function underPointer(gardens, W, Hh) {
    const P = pointer, found = [];
    for (const G of gardens.values()) for (const it of lines(G)) {
      if (it.kind !== 'cells' && it.empty) continue;
      const pts = it.kind === 'cells' ? it.pts.filter(p => Math.hypot(p[0] - P.x, p[1] - P.y) <= LENS)
        : it.beds.map(b => [Math.max(b.box.l, Math.min(P.x, b.box.r)), Math.max(b.box.t, Math.min(P.y, b.box.b))]).filter(p => Math.hypot(p[0] - P.x, p[1] - P.y) <= LENS);
      if (pts.length) found.push({ it: it.kind === 'beds' ? { ...it, num: `${G.name} ${it.num}`.trim() === G.name ? '' : it.num } : it, at: pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]) });
    }
    let s = `<circle class="co-lens" cx="${P.x}" cy="${P.y}" r="${LENS}"/>`;
    lens.hidden = !found.length;
    if (found.length) {
      const L = found.filter(f => f.at[0] < P.x).sort((a, b) => a.at[1] - b.at[1]).slice(0, LENS_MOST), R = found.filter(f => f.at[0] >= P.x).sort((a, b) => a.at[1] - b.at[1]).slice(0, LENS_MOST);
      lens.innerHTML = `<ol class="co-l">${L.map(f => rowHtml(f.it)).join('')}</ol><ol class="co-r">${R.map(f => rowHtml(f.it)).join('')}</ol>`;
      const M = map.getBoundingClientRect(), Hs = host.getBoundingClientRect(), ox = M.left - Hs.left, oy = M.top - Hs.top;
      const lo = lens.querySelector('.co-l'), ro = lens.querySelector('.co-r');
      const put = (el, list0, right) => {
        if (!list0.length) { el.hidden = true; return; }
        el.hidden = false;
        const w = el.offsetWidth, h = el.offsetHeight, x = right ? P.x + LENS + 18 : P.x - LENS - 18 - w, y = P.y - h / 2;
        el.style.left = (ox + x) + 'px'; el.style.top = (oy + y) + 'px';
        const first = y + (h - list0.length * ROW) / 2;
        list0.forEach((f, k) => { const ly = first + k * ROW + ROW / 2, ex = right ? x : x + w; s += `<path class="co-lead-under" d="M${f.at[0].toFixed(1)} ${f.at[1].toFixed(1)}L${ex.toFixed(1)} ${ly.toFixed(1)}"/><path class="co-lead" d="M${f.at[0].toFixed(1)} ${f.at[1].toFixed(1)}L${ex.toFixed(1)} ${ly.toFixed(1)}"/><circle class="co-dot" cx="${f.at[0].toFixed(1)}" cy="${f.at[1].toFixed(1)}" r="2"/>`; });
      };
      put(lo, L, false); put(ro, R, true);
    }
    layer.querySelector('.co-ink').insertAdjacentHTML('beforeend', s);
  }

  // ── Master paint routine ──
  let gardensNow = new Map();
  function paint() {
    raf = 0;
    const M = map.getBoundingClientRect(), H = host.getBoundingClientRect();
    layer.style.left = (M.left - H.left) + 'px'; layer.style.top = (M.top - H.top) + 'px';
    layer.setAttribute('width', M.width); layer.setAttribute('height', M.height);
    const on = $('mapLabelToggle') ? $('mapLabelToggle').getAttribute('aria-pressed') !== 'false' : true;
    const active = on && !document.body.dataset.layout && App.state.view === 'map' && !!App.state.plan;
    if (switcher) switcher.hidden = !active;
    const clearAll = () => {
      layer.querySelector('.co-ink').innerHTML = '';
      list.hidden = true; lens.hidden = true; stripEl.hidden = true; loupeEl.hidden = true;
      document.body.classList.remove('co-focus', 'co-loupe-on', 'co-strip-open');
    };
    if (!active) return clearAll();

    const { gardens, beds } = read();
    gardensNow = gardens;
    const W = M.width, Hh = M.height;
    let over = null, hot = null;
    if (pointer) {
      for (const G of gardens.values()) { const b = G.box; if (pointer.x >= b.l && pointer.x <= b.r && pointer.y >= b.t && pointer.y <= b.b && (!over || b.w * b.h < over.box.w * over.box.h)) over = G; }
      for (const b of beds) if (pointer.x >= b.box.l && pointer.x <= b.box.r && pointer.y >= b.box.t && pointer.y <= b.box.b) { const f = b.fills.find(f => pointer.x >= f.box.l && pointer.x <= f.box.r && pointer.y >= f.box.t && pointer.y <= f.box.b); hot = { b, crop: f && f.crop }; }
    }

    if (mode === 'claude') {
      stripEl.hidden = true; loupeEl.hidden = true;
      document.body.classList.remove('co-loupe-on', 'co-strip-open');
      paintClaude(gardens, beds, over, hot, W, Hh);
      return;
    }

    // All 5 new modes: never use Claude's wire lens; keep #tip unless Strip or Loupe replaces it
    lens.hidden = true;
    const lensOn = map.classList.contains('lens-on');
    const deep = ftPx() >= 5.5;
    const obstacles = uiObstacles(M);
    const kept = [];
    const flagSideByGarden = new Map();
    let s = '';

    // 1. Per-garden bed labels according to active mode (skipped when Revenue / In use / Family lens owns the bed fill)
    if (!lensOn) {
      for (const G of gardens.values()) {
        if (G.box.r < 0 || G.box.l > W || G.box.b < 0 || G.box.t > Hh) continue;
        const others = [...gardens.values()].filter(o => o !== G);
        if (mode === 'flags') {
          const res = drawFlags(G, hot, others, obstacles, W, Hh, deep);
          s += res.s;
          if (res.sideUsed) flagSideByGarden.set(G.g.id, res.sideUsed);
        } else if (mode === 'pills') {
          s += drawStaggeredPills(G, hot, obstacles, W, Hh, deep);
        } else if (mode === 'chips') {
          s += drawChips(G, hot, obstacles, W, Hh, deep);
        } else if (mode === 'along') {
          s += drawAlong(G, hot, obstacles, W, Hh, deep);
        } else if (mode === 'strip') {
          s += drawBedNumbers(G, hot, obstacles, W, Hh);
          if (gardenPitch(G) < 14) s += drawWideRunBlocks(G);
        }
      }
    } else {
      for (const G of gardens.values()) s += drawBedNumbers(G, hot, obstacles, W, Hh);
    }

    // 2. Clamped dark-pill garden titles (never collide with beds, flags, toolbars, or #mapBar!)
    const bedBoxes = beds.map(b => b.box);
    for (const G of [...gardens.values()].sort((a, b) => b.beds.length - a.beds.length)) {
      const b = G.box;
      if (b.r < 0 || b.l > W || b.b < 0 || b.t > Hh) continue;
      const w = width(G.name.toUpperCase(), 'co-gpill') + 14, h = 18;
      const usedSide = flagSideByGarden.get(G.g.id);
      const candidates = usedSide === 'above'
        ? [[b.l, b.b + 5], [b.l, b.t - h - 70]]
        : usedSide === 'below'
          ? [[b.l, b.t - h - 5], [b.l, b.b + 70]]
          : [[b.l, b.t - h - 5], [b.l, b.b + 5]];
      for (const [cx, cy] of candidates) {
        const bx = { l: cx, r: cx + w, t: cy, b: cy + h };
        if (bx.l < 4 || bx.r > W - 4 || bx.t < 4 || bx.b > Hh - 4) continue;
        if (bedBoxes.some(o => hit(bx, o, 1)) || kept.some(o => hit(bx, o, 4)) || obstacles.some(o => hit(bx, o, 3))) continue;
        kept.push(bx);
        s += `<g class="co-gpill" data-garden="${esc(G.g.id)}"><title>Zoom to ${esc(G.name)}</title><rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="4"/><text x="${(cx + 7).toFixed(1)}" y="${(cy + h / 2).toFixed(1)}">${esc(G.name)}</text></g>`;
        break;
      }
    }

    // 3. Docked Strip (Idea 4) OR wire-free container card on crate/tower yards
    if (mode === 'strip' && !lensOn) {
      list.hidden = true;
      let stripG = over || (stripHover && stripGardenId ? gardens.get(stripGardenId) : null);
      if (!stripG) {
        const visible = [...gardens.values()].filter(g => g.box.r > 0 && g.box.l < W && g.box.b > 0 && g.box.t < Hh);
        if (visible.length === 1) stripG = visible[0];
        else {
          const big = visible.find(g => g.box.w > W * 0.32 || g.box.h > Hh * 0.45);
          if (big) stripG = big;
        }
      }
      document.body.classList.toggle('co-focus', !!stripG);
      document.body.classList.toggle('co-strip-open', !!stripG);
      s += renderStrip(stripG, hot);
    } else {
      stripEl.hidden = true;
      document.body.classList.remove('co-strip-open');
      const isContainerFocus = !lensOn && !pressed && over && over.beds.some(b => b.cells);
      document.body.classList.toggle('co-focus', !!isContainerFocus);
      if (isContainerFocus) s += showContainerCard(over, hot, W, Hh, obstacles);
      else list.hidden = true;
    }

    layer.querySelector('.co-ink').innerHTML = s;

    // 4. Optional Optical Magnifier Loupe at whole-farm zoom (Idea 5)
    renderLoupe(gardens, beds, hot, W, Hh);
  }

  function setMode(next) {
    if (!MODES.some(([k]) => k === next)) return;
    mode = next;
    try { root.localStorage.setItem(STYLE_KEY, mode); } catch (_) { /* ignore */ }
    if (switcher) {
      for (const b of switcher.querySelectorAll('[data-co-mode]')) b.setAttribute('aria-pressed', String(b.dataset.coMode === mode));
    }
    later();
  }
  function setLoupe(next) {
    loupeOn = !!next;
    try { root.localStorage.setItem(LOUPE_KEY, loupeOn ? '1' : '0'); } catch (_) { /* ignore */ }
    const lb = switcher && switcher.querySelector('[data-co-loupe]');
    if (lb) lb.setAttribute('aria-pressed', String(loupeOn));
    later();
  }

  function later() { if (!raf) raf = requestAnimationFrame(paint); }

  function buildSwitcher() {
    const bar = document.createElement('div');
    bar.className = 'co-switcher';
    bar.id = 'mapLabelStyleBar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Bed label style');
    const lab = document.createElement('span');
    lab.className = 'co-sw-lab';
    lab.textContent = 'Labels';
    const seg = document.createElement('div');
    seg.className = 'co-sw-seg';
    for (const [key, label, tip] of MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'co-sw-btn';
      btn.dataset.coMode = key;
      btn.setAttribute('aria-pressed', String(key === mode));
      btn.title = tip;
      btn.textContent = label;
      btn.addEventListener('click', () => setMode(key));
      seg.append(btn);
    }
    const sep = document.createElement('span');
    sep.className = 'co-sw-sep';
    const lbtn = document.createElement('button');
    lbtn.type = 'button';
    lbtn.className = 'co-sw-btn co-sw-loupe';
    lbtn.dataset.coLoupe = '1';
    lbtn.setAttribute('aria-pressed', String(loupeOn));
    lbtn.title = 'True 2.6× magnifying loupe at whole-farm zoom';
    lbtn.textContent = 'Loupe';
    lbtn.addEventListener('click', () => setLoupe(!loupeOn));
    bar.append(lab, seg, sep, lbtn);
    return bar;
  }

  function start() {
    App = root.LRFApp || root.App; map = $('map'); host = $('mapView');
    if (!App || !map || !host || layer) return;
    layer = document.createElementNS(NS, 'svg');
    layer.setAttribute('class', 'co-layer'); layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<g class="co-ink"></g><text class="co-measure" visibility="hidden"></text><text class="co-measure-sm" visibility="hidden"></text>';
    words = layer.querySelector('.co-measure');
    wordsSm = layer.querySelector('.co-measure-sm');
    list = document.createElement('div'); list.className = 'co-list'; list.hidden = true; list.setAttribute('aria-hidden', 'true');
    lens = document.createElement('div'); lens.className = 'co-lensrows'; lens.hidden = true; lens.setAttribute('aria-hidden', 'true');
    stripEl = document.createElement('div'); stripEl.className = 'co-strip'; stripEl.hidden = true; stripEl.setAttribute('aria-label', 'Garden bed strip');
    loupeEl = document.createElement('div'); loupeEl.className = 'co-loupe'; loupeEl.hidden = true; loupeEl.setAttribute('aria-hidden', 'true');
    switcher = buildSwitcher();
    host.append(layer, list, lens, stripEl, loupeEl, switcher);

    // Clicking a garden name zooms into that garden
    layer.addEventListener('click', e => {
      const t = e.target.closest && e.target.closest('.co-garden, .co-gpill');
      if (t && root.LRFMap && root.LRFMap.fitGarden) root.LRFMap.fitGarden(t.dataset.garden, true);
    });

    // Bidirectional sync on Docked Bed Strip (Idea 4)
    stripEl.addEventListener('pointerenter', () => { stripHover = true; });
    stripEl.addEventListener('pointerleave', () => { stripHover = false; stripHotBedId = null; stripHotCrop = null; later(); });
    stripEl.addEventListener('pointerover', e => {
      const cell = e.target.closest && e.target.closest('.co-strip-cell');
      if (!cell) return;
      const bid = cell.dataset.stripBed || null, cr = cell.dataset.stripCrop || null;
      if (bid !== stripHotBedId || cr !== stripHotCrop) { stripHotBedId = bid; stripHotCrop = cr; later(); }
    });
    stripEl.addEventListener('click', e => {
      const cell = e.target.closest && e.target.closest('.co-strip-cell');
      if (!cell || !cell.dataset.stripBed) return;
      App.select({ type: 'bed', id: cell.dataset.stripBed });
    });

    document.body.classList.add('callouts');
    map.addEventListener('pointermove', e => { const M = map.getBoundingClientRect(); pointer = { x: e.clientX - M.left, y: e.clientY - M.top }; pressed = e.pointerType !== 'touch' && e.buttons > 0; later(); });
    root.addEventListener('pointerup', () => { if (pressed) { pressed = false; later(); } });
    map.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { pointer = null; later(); } });
    let down = null;
    map.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') down = [e.clientX, e.clientY]; });
    map.addEventListener('pointerup', e => {
      if (e.pointerType !== 'touch' || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
      const M = map.getBoundingClientRect(); pointer = { x: e.clientX - M.left, y: e.clientY - M.top }; down = null; later();
    });
    const mo = new MutationObserver(later);
    mo.observe($('mapWorld'), { attributes: true, attributeFilter: ['transform'] });
    mo.observe($('mapBeds'), { childList: true, subtree: true, attributes: true, attributeFilter: ['fill'] });
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-layout', 'data-view'] });
    mo.observe(map, { attributes: true, attributeFilter: ['class'] });
    if ($('mapLabelToggle')) mo.observe($('mapLabelToggle'), { attributes: true, attributeFilter: ['aria-pressed'] });
    root.addEventListener('resize', later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measured.clear(); later(); });
    later();
  }
  root.LRFCallouts = { start, paint: later, setMode, setLoupe, mode: () => mode, loupe: () => loupeOn };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
