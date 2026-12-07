/* The map's words (issue #184): interactive preview of 35 spatial & paradigm concepts + Claude 0.125 call-outs
 * and a true 2.6× Optical Magnifier Loupe at whole-farm zoom.
 *
 * Round 7 (SHIFT — Complete Paradigm Rethink):
 *   ask       — Zero-Label Conversational Spatial Query Engine ("Don't label the farm — ask it!")
 *   morph     — True Continuous Semantic-Zoom Altitude Morphing (Strategic Farm Cards → Crop Zones → Horizontal Bed Sheet)
 *   board     — Spatial-List Unity: Live Farm Operating Canvas (By Garden / By Urgency / By Family) + Geographic Minimap
 *   crew      — Job-Driven Field-Crew Route Briefing (numbered walking-route pins on photo + interactive checklist)
 *   lens      — Xerox PARC Direct-Manipulation X-Ray Magic Lens (slide a translucent decoding frame over any beds)
 *
 * Round 6 (NOVA):     axon, halo, profile, quilt, score
 * Round 5 (APEX):     unfold, canopy, signal, chrono, prism
 * Round 4 (FRONTIER): compass, tilt, metro, loom, walk
 * Round 3 (LAB):      fisheye, rails, bands, slice, packets
 * Round 2 (R2):       photos, riffle, level, spotlight, index
 * Round 1 (R1):       flags, pills, chips, strip, along, claude
 *
 * Plus independent `Loupe` toggle: true 2.6× optical magnifying glass at whole-farm zoom.
 * Read-only: reads the map as drawn and the plan as it is, and writes nothing to either.
 */
(function (root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg', $ = id => document.getElementById(id);
  const RAIL = 4, MOST = 12, LENS = 44, LENS_MOST = 7, FAR = 2.4, LOUPE_FAR = 3.4, LOUPE_R = 102, LOUPE_Z = 2.6;
  const STYLE_KEY = 'lrf.map.labelStyle', LOUPE_KEY = 'lrf.map.loupe';
  const SHIFT_MODES = [
    ['ask', 'Ask', 'Zero-label conversational spatial query: ask the farm a question and only matching beds illuminate & answer'],
    ['morph', 'Morph', 'True semantic-zoom altitude morphing: Strategic Farm Cards → Block Crop Zones → Close-Up Bed Sheet'],
    ['board', 'Board', 'Flip the 80/20 inversion: full-screen live Farm Operating Canvas (Garden / Urgency / Family) + aerial minimap'],
    ['crew', 'Crew', 'Job-driven crew route briefing: numbered walking-route pins on the photo + interactive clipboard checklist'],
    ['lens', 'Lens', 'Xerox PARC Magic Lens: keep the farm pure and slide a translucent X-Ray decoder window over any beds']
  ];
  const NOVA_MODES = [
    ['axon', 'Axon', 'True 3D isometric extruded raised-bed sculpture with Euclidean zero-collision dual horizontal facades'],
    ['halo', 'Halo', '360° Swiss survey compass bezel orbiting the untouched aerial garden with radial non-crossing labels'],
    ['profile', 'Profile', 'Above-ground & underground botanical soil cross-section showing living foliage above and roots/bulbs below'],
    ['quilt', 'Quilt', 'In-place squarified botanical crop quilt inside every garden footprint simultaneously, zero overflow'],
    ['score', 'Score', 'Synchronized aerial map + 12-bed interactive full-season phenology score with draggable season playhead']
  ];
  const APEX_MODES = [
    ['unfold', 'Unfold', 'Continuous accordion unfold (1×–3.4× slider) expanding vertical beds into full horizontal cards right over the aerial map'],
    ['canopy', 'Canopy', 'Living procedural botanical foliage inside every bed scaled by growth stage, with visual key & specimen lens'],
    ['signal', 'Signal', 'Agronomic field-action triage: silences quietly growing beds and labels only Pick Now, Soon, and Open'],
    ['chrono', 'Chrono', 'Live draggable vertical time-shutter wiping Today ↔ +45d/+60d/+90d directly across the real aerial garden'],
    ['prism', 'Prism', 'Exploded translucent crop-family glass strata aligned bed-for-bed so horizontal labels never collide']
  ];
  const FRONTIER_MODES = [
    ['compass', 'Compass', 'True 90° rotated aerial map: turns the real satellite photo & vertical beds horizontal'],
    ['tilt', 'Tilt', '2.5D perspective garden diorama with upright 3D botanical field stakes'],
    ['metro', 'Metro', 'Whole-farm Harry Beck topological subway schematic with glowing crop transit lines'],
    ['loom', 'Loom', 'Translucent watercolor Bézier silk ribbons fanning up to a photo-medallion gallery'],
    ['walk', 'Walk', 'Guided bed-by-bed headland walk (←/→ keys) with full-season past → now → next relay']
  ];
  const LAB_MODES = [
    ['fisheye', 'Fisheye', '1D horizontal Mac-Dock optical lens that widens beds in place while keeping neighbors visible'],
    ['rails', 'Rails', '0° dead-level alternating Top/Bottom CAD dimension rails (North halves up, South halves down)'],
    ['bands', 'Bands', 'Dissolved geographic crop-territory zones (Apple Maps / NatGeo cartography)'],
    ['slice', 'Slice', 'Live horizontal laser cross-section & harvest-stage scanner across split beds'],
    ['packets', 'Packets', 'Barn-wall Seed Packet photo board synced 1:1 down to individual varieties']
  ];
  const R2_MODES = [
    ['photos', 'Photos', 'Circular crop photo medallions on beds & contiguous runs'],
    ['riffle', 'Riffle', 'Tactile vinyl-crate bed fan-out on hover'],
    ['level', 'Level', '90° leveled horizontal garden blueprint sheet with compass'],
    ['spotlight', 'Spotlight', 'Cross-farm crop spotlight veil on bed or Crop library hover'],
    ['index', 'Index', 'Monocle editorial right-rail field index synced 1:1 with the map']
  ];
  const R1_MODES = [
    ['flags', 'Flags', '45° architectural header flags + run brackets above beds'],
    ['pills', 'Pills', 'Staggered horizontal pills packed inside each garden'],
    ['chips', 'Chips', 'Compact horizontal crop-code badges in every bed & split half'],
    ['strip', 'Strip', 'Pure aerial map + synchronized bottom Bed Strip'],
    ['along', 'Along', 'Rotated along-bed crop names inside vertical beds & split halves'],
    ['claude', 'Claude', 'Original 0.125 leader-line call-outs for comparison']
  ];
  const WAVES = [
    ['shift', 'Shift', SHIFT_MODES],
    ['nova', 'Nova', NOVA_MODES],
    ['apex', 'Apex', APEX_MODES],
    ['frontier', 'Front', FRONTIER_MODES],
    ['lab', 'Lab', LAB_MODES],
    ['r2', 'R2', R2_MODES],
    ['r1', 'R1', R1_MODES]
  ];
  const ALL_MODES = [...SHIFT_MODES, ...NOVA_MODES, ...APEX_MODES, ...FRONTIER_MODES, ...LAB_MODES, ...R2_MODES, ...R1_MODES];
  const waveOf = k => (WAVES.find(([, , list0]) => list0.some(([m]) => m === k)) || WAVES[0])[0];
  let mode = 'ask', activeWave = 'shift', loupeOn = true;
  try {
    const savedMode = root.localStorage.getItem(STYLE_KEY);
    if (ALL_MODES.some(([k]) => k === savedMode)) { mode = savedMode; activeWave = waveOf(mode); }
    const savedLoupe = root.localStorage.getItem(LOUPE_KEY);
    if (savedLoupe === '0' || savedLoupe === '1') loupeOn = savedLoupe === '1';
  } catch (_) { /* a browser that keeps nothing uses defaults */ }

  let map, host, layer, list, lens, switcher, stripEl, loupeEl, medallionsEl, riffleEl, levelEl, spotHintEl, indexEl, fisheyeEl, sliceEl, packetsEl, compassEl, tiltEl, metroEl, loomBarEl, walkEl, unfoldEl, canopyKeyEl, canopyLensEl, sigBarEl, chronoTopEl, chronoHandleEl, chronoHudEl, prismEl, axonEl, profileEl, quiltEl, scoreEl, askEl, morphHudEl, morphCardsEl, boardEl, crewEl, magicEl, words, wordsSm, App;
  let pointer = null, raf = 0, ROW = 24, pressed = false;
  let stripHover = false, stripGardenId = null, stripHotBedId = null, stripHotCrop = null, lastStripKey = '';
  let levelHover = false, levelGardenId = null, levelHotBedId = null, levelDismissedId = null, lastLvlKey = '';
  let idxHotBeds = new Set(), idxHotGardenId = null, idxHotCrop = null, lastIdxKey = '';
  let feHover = false, feGardenId = null, feNorm = 0.5;
  let sliceHover = false, sliceGardenId = null, sliceHotBedId = null, sliceFrac = 0.30, lastSliceKey = '';
  let pktHotBeds = new Set(), pktHotCropId = null, pktHotVarKey = null, lastPktKey = '';
  let compassAngle = 90, compassDx = 0, compassDy = 0, compassZoom = 1, compassDrag = null, lastCompassWorldKey = '';
  let tiltHover = false, tiltGardenId = null, tiltHotBedId = null, tiltFlat = false, lastTiltKey = '';
  let metroHotCropId = null, lastMetroKey = '';
  let loomHover = false, loomGardenId = null, loomHotCrop = null, lastLoomKey = '';
  let walkHover = false, walkGardenId = null, walkIdx = 4, lastWalkKey = '';
  let unfoldHover = false, unfoldGardenId = null, unfoldScale = 2.8, lastUnfoldKey = '';
  let canopyHover = false, canopyGardenId = null, canopyHotCrop = null, lastCanopyKey = '';
  let sigFilter = 'all', lastSigBarKey = '';
  let chronoHover = false, chronoGardenId = null, chronoDays = 45, chronoFrac = 0.46, chronoDrag = null, lastChronoKey = '';
  let prismHover = false, prismGardenId = null, prismSoloGroup = null, prismHotGroup = null, lastPrismKey = '';
  let axonHover = false, axonGardenId = null, axonHotBedId = null, lastAxonKey = '';
  let haloHotBedId = null;
  let profileHover = false, profileGardenId = null, profileHotBedId = null, profileNorth = false, lastProfileKey = '';
  let quiltHotCrop = null, quiltHotGardenId = null, lastQuiltKey = '';
  let scoreHover = false, scoreGardenId = null, scoreHotBedId = null, scoreFrac = null, scoreDrag = null, lastScoreKey = '';
  let askQuery = 'harvest', askBuilt = false, lastAskKey = '';
  let morphLock = 'auto', lastMorphKey = '', lastMorphSvg = '';
  let boardGroup = 'garden', boardHotBedId = null, boardHotGardenId = null, lastBoardKey = '';
  let crewJob = 'harvest', crewHotId = null, crewDone = new Set(), lastCrewKey = '';
  let magicX = null, magicY = null, magicTab = 'names', magicDrag = null, lastMagicKey = '';
  let libSpot = null, lastMedKey = '';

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

  // Deterministic 3-letter code for Chips & Fisheye modes (smart multi-word initials or clean 3-char prefix)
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

  // Safe UI obstacle rects inside #map so titles, medallions, flags, rails, and cards never collide with UI chrome
  function uiObstacles(M) {
    const out = [];
    for (const sel of ['.map-tools', '.co-switcher', '.map-scale', '#mapBar', '.co-strip', '.co-slice', '.co-walk', '.co-index', '.co-level', '.co-packets', '.co-loom-bar', '.co-compass-hud', '.co-unfold', '.co-canopy-key', '.co-sig-bar', '.co-chrono-top', '.co-chrono-hud', '.co-prism', '.co-axon', '.co-profile', '.co-score', '.co-ask', '.co-morph-hud', '.co-board', '.co-crew', '.co-magic']) {
      const el = document.querySelector(sel);
      if (!el || el.hidden || (!el.offsetWidth && !el.offsetHeight)) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      out.push({ l: r.left - M.left, t: r.top - M.top, r: r.right - M.left, b: r.bottom - M.top });
    }
    return out;
  }

  // Resolve local or remote thumbnail photo for a variety / crop via LRFThumbs
  function thumbUrl(cropId, varietyId) {
    const T = root.LRFThumbs;
    if (!T) return '';
    if (varietyId) {
      const u = T.get(varietyId) || T.remoteOf(varietyId);
      if (u) return u;
    }
    if (cropId) {
      const u = T.forCrop(cropId);
      if (u) return u;
      const plan = App.state.plan;
      if (plan && plan.varieties) {
        const v = plan.varieties.find(x => String(x.cropId) === String(cropId) && x.active !== false && !x.deleted && T.has(x.id));
        if (v) return T.get(v.id) || T.remoteOf(v.id) || '';
      }
    }
    return '';
  }

  // Growth / harvest stage summary on the active map date (for Slice, Walk, Unfold, Canopy, Signal, Chrono)
  function stageOf(r, curDay) {
    if (!r || !curDay || !r.field || !r.first) return { stage: '', stagePick: false, stagePct: 0, toFirst: 999, toLast: 999, isTurnover: false };
    const msDay = 86400000;
    const toFirst = Math.round((r.first - curDay) / msDay);
    const toLast = r.last ? Math.round((r.last - curDay) / msDay) : 0;
    if (toFirst > 0) {
      const growSpan = Math.max(1, Math.round((r.first - r.field) / msDay));
      const pct = Math.max(8, Math.min(96, Math.round(((growSpan - toFirst) / growSpan) * 100)));
      return { stage: `in ${toFirst}d`, stagePick: false, stagePct: pct, toFirst, toLast, isTurnover: false };
    }
    if (toLast >= 0) {
      const pickSpan = Math.max(1, Math.round((r.last - r.first) / msDay) + 1);
      const pct = Math.max(12, Math.min(100, Math.round(((pickSpan - toLast) / pickSpan) * 100)));
      return { stage: toLast === 0 ? 'Last pick' : `Pick ${toLast}d`, stagePick: true, stagePct: pct, toFirst, toLast, isTurnover: false };
    }
    return { stage: 'Turnover', stagePick: false, stagePct: 100, toFirst, toLast, isTurnover: true };
  }

  // Proportional filled + empty segments along a bed's primary axis (for Riffle, Level, Fisheye, Unfold, Prism)
  function bedSegments(b) {
    const up = b.up;
    const start = up ? b.box.t : b.box.l;
    const total = Math.max(1, up ? b.box.h : b.box.w);
    const blank = frac => ({ empty: true, frac, crop: b.resting ? 'Turnover' : 'Open', variety: '', fill: '', cropId: '', varietyId: '', plantingId: '', stage: b.resting ? 'Turnover' : 'Open', stagePick: false, stagePct: 0, toFirst: 999, toLast: 999, groupId: '', groupName: '', groupColor: '' });
    if (!b.fills.length) return [blank(1)];
    const sorted = [...b.fills].sort((a, c) => up ? a.box.t - c.box.t : a.box.l - c.box.l);
    const segs = [];
    let cursor = start;
    for (const f of sorted) {
      const s0 = Math.max(cursor, up ? f.box.t : f.box.l);
      const s1 = Math.min(start + total, up ? f.box.b : f.box.r);
      if (s0 - cursor > total * 0.06) segs.push(blank((s0 - cursor) / total));
      const len = Math.max(total * 0.06, s1 - s0);
      segs.push({ empty: false, frac: len / total, crop: f.crop, variety: f.variety, fill: f.fill, cropId: f.cropId, varietyId: f.varietyId, plantingId: f.plantingId, stage: f.stage, stagePick: f.stagePick, stagePct: f.stagePct, toFirst: f.toFirst, toLast: f.toLast, groupId: f.groupId, groupName: f.groupName, groupColor: f.groupColor });
      cursor = Math.max(cursor, s1);
    }
    if (start + total - cursor > total * 0.06) segs.push(blank((start + total - cursor) / total));
    return segs;
  }

  // ── the map as drawn, in the map's own screen space ──
  function read() {
    const plan = App.state.plan, eng = App.state.engine, M = map.getBoundingClientRect();
    const curDay = App.state.date instanceof Date ? App.state.date : (App.state.date ? new Date(App.state.date + 'T00:00:00') : null);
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
          const st = r ? stageOf(r, curDay) : { stage: '', stagePick: false, stagePct: 0, toFirst: 999, toLast: 999, isTurnover: false };
          const grp = r && eng.colorGroup ? eng.colorGroup(r.c) : { id: 'other', name: 'Other crops', color: '#7c8279' };
          return r ? {
            box: rel(f.getBoundingClientRect()),
            fill: f.getAttribute('fill') || '',
            crop: r.c.name,
            cropId: String(p.cropId || r.c.id || ''),
            variety: r.c.vname || '',
            varietyId: String(p.varietyId || ''),
            plantingId: String(p.id),
            stage: st.stage,
            stagePick: st.stagePick,
            stagePct: st.stagePct,
            toFirst: st.toFirst,
            toLast: st.toLast,
            isTurnover: st.isTurnover,
            groupId: String(grp.id || 'other'),
            groupName: String(grp.name || 'Other crops'),
            groupColor: String(grp.color || f.getAttribute('fill') || '#7c8279')
          } : null;
        }
        if (f.dataset.crop) {
          const c = eng.crop(f.dataset.crop);
          const grp = c && eng.colorGroup ? eng.colorGroup(c) : { id: 'other', name: 'Other crops', color: '#7c8279' };
          return c ? {
            box: rel(f.getBoundingClientRect()),
            fill: f.getAttribute('fill') || '',
            crop: c.name,
            cropId: String(c.id),
            variety: '',
            varietyId: '',
            plantingId: '',
            stage: '',
            stagePick: false,
            stagePct: 0,
            toFirst: 999,
            toLast: 999,
            isTurnover: false,
            groupId: String(grp.id || 'other'),
            groupName: String(grp.name || 'Other crops'),
            groupColor: String(grp.color || f.getAttribute('fill') || '#7c8279')
          } : null;
        }
        return null;
      }).filter(Boolean);
      const b = { bed, id: String(bed.id), n: String(bed.bed), box: rel((el.querySelector('.bed-base') || el).getBoundingClientRect()), fills, garden: String(bed.gardenId), resting: el.classList.contains('is-resting') };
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

  // Group contiguous beds sharing the same crop (for clean Flags brackets, Pills, and Photos runs)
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
      const f0 = b.fills[0];
      cur = { kind: 'beds', k, beds: [b], up, empty: !k, crop: k || 'Empty', cropId: f0 ? f0.cropId : '', varietyId: f0 ? f0.varietyId : '', fill: f0 ? f0.fill : '' };
      out.push(cur);
    }
    for (const it of out) {
      const ns = it.beds.map(b => b.n), nn = ns.map(Number), long = ns.some(x => x.length > 4);
      it.num = long ? '' : ns.length === 1 ? ns[0] : nn.every((x, i) => Number.isFinite(x) && (!i || x === nn[i - 1] + 1)) ? `${ns[0]}–${ns[ns.length - 1]}` : ns.join(', ');
    }
    return out;
  }

  // Pick dominant visible garden (for Strip & Level modes)
  function pickFocusedGarden(gardens, over, stickyHover, stickyId, W, Hh, soilOnly) {
    const valid = g => g && (!soilOnly || !g.beds.some(b => b.cells));
    if (over && valid(over)) return over;
    if (stickyHover && stickyId && valid(gardens.get(stickyId))) return gardens.get(stickyId);
    const visible = [...gardens.values()].filter(g => valid(g) && g.box.r > 0 && g.box.l < W && g.box.b > 0 && g.box.t < Hh);
    if (visible.length === 1) return visible[0];
    const big = visible
      .filter(g => g.box.w > W * 0.28 || g.box.h > Hh * 0.42)
      .sort((a, b) => (b.box.w * b.box.h) - (a.box.w * a.box.h));
    return big[0] || null;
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
      const isHot = (hot && hot.b === b) || stripHotBedId === b.id || levelHotBedId === b.id || sliceHotBedId === b.id || idxHotBeds.has(b.id) || pktHotBeds.has(b.id);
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

  // ── IDEA 17 (FRONTIER): True Live 90° Rotated Aerial Map (Compass) ──
  function renderCompass(obstacles, W, Hh) {
    const plan = App.state.plan, eng = App.state.engine;
    const worldSrc = $('mapWorld');
    if (!plan || !eng || !worldSrc) { compassEl.hidden = true; return; }

    let svg = compassEl.querySelector('.co-compass-svg');
    let hud = compassEl.querySelector('.co-compass-hud');
    if (!svg) {
      compassEl.innerHTML = '<svg class="co-compass-svg" aria-label="Rotated farm map"><g class="co-compass-world"></g><g class="co-compass-ink"></g></svg><div class="co-compass-hud"></div>';
      svg = compassEl.querySelector('.co-compass-svg');
      hud = compassEl.querySelector('.co-compass-hud');
    }
    svg.setAttribute('width', W);
    svg.setAttribute('height', Hh);
    const hasPhoto = map.classList.contains('on-photo');
    compassEl.classList.toggle('on-photo', hasPhoto);
    svg.classList.toggle('on-photo', hasPhoto);
    svg.classList.toggle('photo-dim', map.classList.contains('photo-dim'));

    const tf = worldSrc.getAttribute('transform') || '';
    const tm = /translate\(([-\d.e]+)[,\s]+([-\d.e]+)\)/.exec(tf);
    const sm = /scale\(([-\d.e]+)\)/.exec(tf);
    const vx = tm ? +tm[1] : 0, vy = tm ? +tm[2] : 0, vz = sm ? +sm[1] : 1;
    const worldCx = (W / 2 - vx) / Math.max(0.01, vz), worldCy = (Hh / 2 - vy) / Math.max(0.01, vz);

    const photoSrc = $('mapPhoto'), platesSrc = $('mapPlates'), bedsSrc = $('mapBeds');
    const photoVisible = photoSrc && photoSrc.style.display !== 'none' && map.classList.contains('on-photo');
    const firstFill = bedsSrc && bedsSrc.querySelector('.bed-fill');
    const srcKey = `${App.state.date ? App.state.date.valueOf() : ''}|${photoVisible ? 1 : 0}|${bedsSrc ? bedsSrc.childElementCount : 0}|${firstFill ? firstFill.getAttribute('fill') : ''}|${tf}`;
    const worldG = svg.querySelector('.co-compass-world');

    if (srcKey !== lastCompassWorldKey) {
      lastCompassWorldKey = srcKey;
      worldG.innerHTML = '';
      for (const node of [photoSrc, platesSrc, bedsSrc]) {
        if (!node) continue;
        const cl = node.cloneNode(true);
        cl.removeAttribute('id');
        if (node === photoSrc && !photoVisible) cl.style.display = 'none';
        for (const rm of cl.querySelectorAll('.bed-label, .bed-tag')) rm.remove();
        worldG.appendChild(cl);
      }
    }

    const zEff = vz * compassZoom;
    worldG.setAttribute('transform', `translate(${(W / 2 + compassDx).toFixed(1)} ${(Hh / 2 + compassDy).toFixed(1)}) rotate(${compassAngle}) scale(${zEff.toFixed(4)}) translate(${(-worldCx).toFixed(1)} ${(-worldCy).toFixed(1)})`);
    compassEl.hidden = false;

    // Measure actual post-rotation screen bounding boxes and write dead-level 0° horizontal typography directly inside beds!
    const C = compassEl.getBoundingClientRect();
    const rel = r => ({ l: r.left - C.left, t: r.top - C.top, r: r.right - C.left, b: r.bottom - C.top, w: r.width, h: r.height, cx: r.left - C.left + r.width / 2, cy: r.top - C.top + r.height / 2 });
    const plOf = new Map(plan.plantings.map(p => [String(p.id), p]));
    const bedOf = new Map(plan.beds.map(b => [String(b.id), b]));
    const gardenOf = new Map(plan.gardens.map(g => [String(g.id), g]));
    let ink = '';

    for (const gBed of worldG.querySelectorAll('g.bed')) {
      const bed = bedOf.get(gBed.dataset.bed);
      if (!bed || gBed.style.display === 'none') continue;
      const baseEl = gBed.querySelector('.bed-base') || gBed;
      const bb = rel(baseEl.getBoundingClientRect());
      if (bb.r < 0 || bb.l > W || bb.b < 0 || bb.t > Hh) continue;
      const fills = [...gBed.querySelectorAll('.bed-fill')];
      const isCells = fills.length > 5 && bb.w < 160 && bb.h < 160 && new Set(fills.map(x => x.dataset.planting || x.dataset.crop)).size > 1;
      if (isCells) continue;

      const horiz = bb.w >= bb.h;
      // Blueprint bed number along the clear left (or top) margin of each rotated bed
      if (bed.bed && String(bed.bed).length <= 4 && (horiz ? bb.h >= 13 : bb.w >= 13)) {
        const nx = horiz ? bb.l - 9 : bb.cx, ny = horiz ? bb.cy : bb.t - 7;
        const nb = { l: nx - 9, r: nx + 9, t: ny - 7, b: ny + 7 };
        if (nb.l > 4 && nb.r < W - 4 && nb.t > 4 && nb.b < Hh - 70 && !obstacles.some(o => hit(nb, o, 2))) {
          ink += `<text class="co-bednum" x="${nx.toFixed(1)}" y="${ny.toFixed(1)}">${esc(bed.bed)}</text>`;
        }
      }

      for (const f of fills) {
        const fb = rel(f.getBoundingClientRect());
        if (fb.r < 0 || fb.l > W || fb.b < 0 || fb.t > Hh) continue;
        let crop = '', variety = '';
        if (f.dataset.planting) {
          const p = plOf.get(String(f.dataset.planting)), r = p && eng.calc(p);
          if (r) { crop = r.c.name; variety = r.c.vname || ''; }
        } else if (f.dataset.crop) {
          const c = eng.crop(f.dataset.crop);
          if (c) crop = c.name;
        }
        if (!crop) continue;
        const fill = f.getAttribute('fill') || '';
        const light = lum(fill) <= 0.21;
        if (fb.w >= 32 && fb.h >= 13) {
          const cls = fb.h >= 21 ? 'co-in' : 'co-in-sm';
          const full = variety ? `${crop} · ${variety}` : crop;
          const t = width(full, cls) + 12 <= fb.w ? full : width(crop, cls) + 12 <= fb.w ? crop : null;
          if (t) ink += `<text class="${cls}${light ? ' light' : ''}" x="${fb.cx.toFixed(1)}" y="${fb.cy.toFixed(1)}">${esc(t)}</text>`;
        } else if (fb.w >= 16 && fb.h >= 16) {
          const code = cropCode(crop);
          const cw = Math.min(28, Math.max(18, fb.w - 2));
          ink += `<rect class="co-chip-bg${light ? ' dark' : ''}" x="${(fb.cx - cw / 2).toFixed(1)}" y="${(fb.cy - 7.5).toFixed(1)}" width="${cw.toFixed(1)}" height="15" rx="4"/>`;
          ink += `<text class="co-chip-text${light ? ' light' : ''}" x="${fb.cx.toFixed(1)}" y="${fb.cy.toFixed(1)}">${esc(code)}</text>`;
        }
      }
    }

    // Dark-pill garden titles on rotated plates
    const keptG = [];
    for (const pl of worldG.querySelectorAll('.plate')) {
      const g = gardenOf.get(pl.dataset.garden);
      if (!g) continue;
      const pb = rel(pl.getBoundingClientRect());
      if (pb.r < 0 || pb.l > W || pb.b < 0 || pb.t > Hh) continue;
      const w = width(g.name.toUpperCase(), 'co-gpill') + 14, h = 18;
      for (const [cx, cy] of [[pb.l, pb.t - h - 5], [pb.l, pb.b + 5]]) {
        const bx = { l: cx, r: cx + w, t: cy, b: cy + h };
        if (bx.l < 4 || bx.r > W - 4 || bx.t < 4 || bx.b > Hh - 70) continue;
        if (keptG.some(o => hit(bx, o, 4)) || obstacles.some(o => hit(bx, o, 3))) continue;
        keptG.push(bx);
        ink += `<g class="co-gpill"><rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="4"/><text x="${(cx + 7).toFixed(1)}" y="${(cy + h / 2).toFixed(1)}">${esc(g.name)}</text></g>`;
        break;
      }
    }
    svg.querySelector('.co-compass-ink').innerHTML = ink;

    const arrow = compassAngle === 90 ? 'N →' : compassAngle === -90 ? '← N' : 'N ↑';
    hud.innerHTML = `<span class="co-compass-rose">${arrow} · ${compassAngle}°</span><button type="button" class="co-compass-btn" data-cmp-ang="90" aria-pressed="${compassAngle === 90}">90° CW</button><button type="button" class="co-compass-btn" data-cmp-ang="-90" aria-pressed="${compassAngle === -90}">90° CCW</button><button type="button" class="co-compass-btn" data-cmp-ang="0" aria-pressed="${compassAngle === 0}">0° N</button><button type="button" class="co-compass-btn" data-cmp-reset="1">Reset</button>`;
  }

  // ── IDEA 18 (FRONTIER): 2.5D Perspective Diorama with Upright 3D Botanical Field Stakes (Tilt) ──
  function renderTilt(G, hot) {
    if (!G || G.beds.some(b => b.cells)) {
      tiltEl.hidden = true;
      lastTiltKey = '';
      return;
    }
    tiltGardenId = String(G.g.id);
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    const litId = tiltHotBedId || (hot && hot.b && hot.b.id) || '';

    const key = tiltGardenId + '|' + (tiltFlat ? 'F' : 'D') + '|' + ordered.map(b => b.id + ':' + b.fills.map(f => f.plantingId + f.crop).join(',')).join(';');
    if (key !== lastTiltKey) {
      lastTiltKey = key;
      let singleStagger = 0;
      const colsHtml = ordered.map((b, colIdx) => {
        const segs = bedSegments(b);
        const segsHtml = segs.map(seg => `<div class="co-tilt-seg" style="flex:${Math.max(0.12, seg.frac).toFixed(3)};background:${seg.empty ? 'var(--surface)' : esc(seg.fill)}"></div>`).join('');
        // Place upright counter-rotated 3D botanical stakes staggered in depth AND pin height so zero stakes collide!
        const filled = segs.filter(x => !x.empty);
        let acc = 0;
        const stakes = [];
        for (const seg of segs) {
          const mid = acc + seg.frac / 2;
          acc += seg.frac;
          if (seg.empty) continue;
          const isTall = (colIdx % 2 === 1);
          let topPct;
          if (filled.length >= 2) {
            const isNorth = mid < 0.5;
            topPct = isNorth ? (isTall ? 15 : 34) : (isTall ? 65 : 88);
          } else if (seg.frac < 0.72) {
            topPct = mid < 0.5 ? 24 : 78;
          } else {
            topPct = [18, 42, 66, 88][singleStagger++ % 4];
          }
          const sameCropSplit = filled.length >= 2 && filled.every(x => x.crop === seg.crop);
          const tagTxt = sameCropSplit && seg.variety
            ? `<b>${esc(seg.variety)}</b>`
            : `<b>${esc(seg.crop)}</b>${seg.variety && filled.length === 1 && seg.frac >= 0.72 ? `<span>${esc(seg.variety)}</span>` : ''}`;
          stakes.push(`<div class="co-stake${isTall ? ' tall' : ''}${litId === b.id ? ' hot' : ''}" data-tilt-bed="${esc(b.id)}" data-tilt-planting="${esc(seg.plantingId)}" style="top:${topPct}%"><div class="co-stake-tag"><i class="co-idx-sw" style="background:${esc(seg.fill || '#6d8a74')}"></i>${tagTxt}</div><div class="co-stake-pin"></div><div class="co-stake-dot"></div></div>`);
        }
        return `<div class="co-tilt-col${litId === b.id ? ' hot' : ''}" data-tilt-bed="${esc(b.id)}">${segsHtml}${stakes.join('')}<span class="co-tilt-num">${esc(b.n)}</span></div>`;
      }).join('');
      tiltEl.innerHTML = `<div class="co-tilt-hud"><b>${esc(G.name)}</b><span>2.5D Field Stakes · S (front) → N (back)</span><button type="button" class="co-compass-btn" data-tilt-angle="0" aria-pressed="${!tiltFlat}">48° Diorama</button><button type="button" class="co-compass-btn" data-tilt-angle="1" aria-pressed="${tiltFlat}">26° Low</button></div><div class="co-tilt-scene"><div class="co-tilt-board${tiltFlat ? ' flat' : ''}">${colsHtml}</div></div>`;
    } else {
      for (const col of tiltEl.querySelectorAll('.co-tilt-col')) col.classList.toggle('hot', col.dataset.tiltBed === litId);
      for (const st of tiltEl.querySelectorAll('.co-stake')) st.classList.toggle('hot', st.dataset.tiltBed === litId);
    }
    tiltEl.hidden = false;
  }

  // ── IDEA 19 (FRONTIER): Harry Beck / Vignelli Topological Farm Subway Map (Metro) ──
  function renderMetro(gardens) {
    const allG = [...gardens.values()].filter(g => g.beds.length > 0);
    if (!allG.length) { metroEl.hidden = true; lastMetroKey = ''; return; }
    // Preserve approximate real geographic bands (North to South, then West to East) while collapsing empty lawn
    const minY = Math.min(...allG.map(g => g.box.cy)), maxY = Math.max(...allG.map(g => g.box.cy));
    const spanY = Math.max(1, maxY - minY);
    const bandOf = g => Math.floor(((g.box.cy - minY) / spanY) * 3.2);
    allG.sort((a, b) => bandOf(a) - bandOf(b) || a.box.cx - b.box.cx);

    const activeCropId = (libSpot && libSpot.cropId) || metroHotCropId || '';
    const key = allG.map(G => G.g.id + ':' + G.beds.map(b => b.id + b.fills.map(f => f.cropId).join(',')).join('|')).join(';');

    if (key !== lastMetroKey) {
      lastMetroKey = key;
      const stationsHtml = allG.map(G => {
        const isCells = G.beds.some(b => b.cells);
        let body = '';
        if (isCells) {
          const byC = new Map();
          for (const b of G.beds) {
            for (const f of b.fills) {
              if (!byC.has(f.cropId)) byC.set(f.cropId, { cropId: f.cropId, crop: f.crop, fill: f.fill, count: 0, bedId: b.id });
              byC.get(f.cropId).count++;
            }
          }
          const pills = [...byC.values()].sort((a, b) => b.count - a.count).slice(0, 12).map(x => `<button type="button" class="co-met-pill" data-met-crop="${esc(x.cropId)}" data-met-bed="${esc(x.bedId)}" data-met-fill="${esc(x.fill)}" data-met-name="${esc(x.crop)}"><i class="co-idx-sw" style="background:${esc(x.fill || '#6d8a74')}"></i><span>${esc(x.crop)}</span><small>×${x.count}</small></button>`).join('');
          body = `<div class="co-met-pills">${pills}</div>`;
        } else {
          const up = G.beds.filter(b => b.up).length >= G.beds.length / 2;
          const ordered = [...G.beds].sort((a, b) => up ? a.box.cx - b.box.cx : a.box.cy - b.box.cy);
          body = ordered.map(b => {
            const segs = up ? bedSegments(b).reverse() : bedSegments(b);
            const cropIds = [...new Set(b.fills.map(f => f.cropId).filter(Boolean))].join(',');
            const bar = segs.map(seg => {
              const fl = Math.max(0.14, seg.frac).toFixed(3);
              if (seg.empty) return `<span class="co-met-seg" style="flex:${fl};color:var(--muted)">—</span>`;
              const ink = lum(seg.fill) > 0.21 ? '#13241c' : '#ffffff';
              return `<span class="co-met-seg" data-met-crop="${esc(seg.cropId)}" data-met-planting="${esc(seg.plantingId)}" data-met-fill="${esc(seg.fill)}" data-met-name="${esc(seg.crop)}" style="flex:${fl};background:${esc(seg.fill)};color:${ink}">${esc(seg.crop)}</span>`;
            }).join('');
            return `<button type="button" class="co-met-row" data-met-bed="${esc(b.id)}" data-met-crops="${esc(cropIds)}"><span class="co-met-num">${esc(b.n)}</span><span class="co-met-bar">${bar}</span></button>`;
          }).join('');
        }
        return `<section class="co-met-st" data-met-station="${esc(G.g.id)}"><header class="co-met-st-head"><span>${esc(G.name)}</span><span>${G.beds.length}</span></header><div class="co-met-st-body">${body}</div></section>`;
      }).join('');
      metroEl.innerHTML = `<div class="co-met-head"><b data-met-title>Farm Transit Map · All ${allG.length} Gardens Horizontal</b><small>Hover any crop to trace its subway line across the whole farm · click any bed to inspect</small></div><div class="co-met-stage"><svg class="co-met-lines" aria-hidden="true"></svg><div class="co-met-grid">${stationsHtml}</div></div>`;
    }

    metroEl.hidden = false;

    // Update transit-line highlight + draw glowing 45°/90° Vignelli subway connections across matching stations
    const stage = metroEl.querySelector('.co-met-stage');
    const linesSvg = metroEl.querySelector('.co-met-lines');
    const titleEl = metroEl.querySelector('[data-met-title]');
    const stPts = [];
    let matchCount = 0, lineColor = '#e4521b', lineName = '';

    for (const st of metroEl.querySelectorAll('.co-met-st')) {
      let stMatch = false;
      for (const row of st.querySelectorAll('.co-met-row')) {
        const ids = (row.dataset.metCrops || '').split(',').filter(Boolean);
        const on = !!activeCropId && ids.includes(activeCropId);
        row.classList.toggle('lit', on);
        row.classList.toggle('dim', !!activeCropId && !on);
        if (on) {
          stMatch = true; matchCount++;
          const seg = row.querySelector(`[data-met-crop="${CSS.escape(activeCropId)}"]`);
          if (seg && !lineName) { lineName = seg.dataset.metName || ''; lineColor = seg.dataset.metFill || lineColor; }
        }
      }
      for (const pill of st.querySelectorAll('.co-met-pill')) {
        const on = !!activeCropId && pill.dataset.metCrop === activeCropId;
        pill.classList.toggle('lit', on);
        pill.classList.toggle('dim', !!activeCropId && !on);
        if (on) {
          stMatch = true; matchCount++;
          if (!lineName) { lineName = pill.dataset.metName || ''; lineColor = pill.dataset.metFill || lineColor; }
        }
      }
      st.classList.toggle('lit', stMatch);
      if (stMatch && stage) {
        const sr = stage.getBoundingClientRect(), r = st.getBoundingClientRect();
        stPts.push({ x: r.left - sr.left + stage.scrollLeft + r.width / 2, y: r.top - sr.top + stage.scrollTop + 13 });
      }
    }

    if (titleEl) {
      titleEl.textContent = activeCropId && stPts.length
        ? `${(lineName || 'Crop').toUpperCase()} LINE · ${stPts.length} ${stPts.length === 1 ? 'STATION' : 'STATIONS'} · ${matchCount} STOPS`
        : `Farm Transit Map · All ${allG.length} Gardens Horizontal`;
    }
    if (linesSvg && stage) {
      linesSvg.setAttribute('width', stage.scrollWidth);
      linesSvg.setAttribute('height', stage.scrollHeight);
      if (stPts.length >= 2) {
        stPts.sort((a, b) => a.y - b.y || a.x - b.x);
        let d = `M${stPts[0].x.toFixed(1)} ${stPts[0].y.toFixed(1)}`;
        for (let i = 1; i < stPts.length; i++) {
          const p0 = stPts[i - 1], p1 = stPts[i], dx = p1.x - p0.x, dy = p1.y - p0.y;
          // Crisp 45°/90° Harry Beck octilinear elbow!
          const diag = Math.min(Math.abs(dx), Math.abs(dy));
          const mx = p0.x + Math.sign(dx) * diag, my = p0.y + Math.sign(dy) * diag;
          d += `L${mx.toFixed(1)} ${my.toFixed(1)}L${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
        }
        const stops = stPts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#ffffff" stroke="${esc(lineColor)}" stroke-width="3.5"/>`).join('');
        linesSvg.innerHTML = `<path d="${d}" fill="none" stroke="rgba(255,255,255,0.92)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${esc(lineColor)}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>${stops}`;
      } else {
        linesSvg.innerHTML = '';
      }
    }
  }

  // ── IDEA 20 (FRONTIER): Organic Translucent Watercolor Bézier Silk Ribbons (Loom) ──
  function renderLoom(G, hot, obstacles, W, Hh, ox, oy) {
    if (!G || G.beds.some(b => b.cells)) {
      loomBarEl.hidden = true;
      lastLoomKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    if (!up) { loomBarEl.hidden = true; return ''; }
    loomGardenId = String(G.g.id);

    const runs = cropRuns(G).filter(r => !r.empty);
    if (!runs.length) { loomBarEl.hidden = true; return ''; }
    const activeCrop = loomHotCrop || (hot && hot.b && hot.b.garden === loomGardenId && hot.crop) || '';

    const key = loomGardenId + '|' + runs.map(r => `${r.crop}:${r.beds.length}`).join(',');
    if (key !== lastLoomKey) {
      lastLoomKey = key;
      loomBarEl.innerHTML = runs.map(r => {
        const url = thumbUrl(r.cropId, r.varietyId);
        const init = (r.crop || '?').trim().slice(0, 1).toUpperCase();
        const dark = lum(r.fill) > 0.21;
        const pic = url
          ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(r.fill || '#5b7f64')}" data-dark="${dark ? '1' : '0'}">`
          : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(r.fill || '#5b7f64')}">${esc(init)}</span>`;
        const vars = [...new Set(r.beds.flatMap(b => b.fills.map(f => f.variety)).filter(Boolean))];
        const subTxt = `${r.num ? 'Beds ' + r.num : r.beds.length + ' beds'}${vars.length ? ' · ' + vars.slice(0, 3).join(', ') + (vars.length > 3 ? ` +${vars.length - 3}` : '') : ''}`;
        const firstBed = r.beds[0] ? r.beds[0].id : '';
        return `<button type="button" class="co-loom-card${activeCrop === r.crop ? ' hot' : ''}" data-loom-crop="${esc(r.crop)}" data-loom-bed="${esc(firstBed)}"><span class="co-loom-pic">${pic}</span><b>${esc(r.crop)}</b>${r.beds.length > 1 ? `<small>×${r.beds.length}</small>` : ''}<span class="co-loom-sub" hidden>${esc(subTxt)}</span></button>`;
      }).join('');
    }
    for (const card of loomBarEl.querySelectorAll('.co-loom-card')) {
      const isOn = !!activeCrop && card.dataset.loomCrop === activeCrop;
      card.classList.toggle('hot', isOn);
      const sub = card.querySelector('.co-loom-sub');
      if (sub) sub.hidden = !isOn;
    }

    loomBarEl.hidden = false;
    const bw = loomBarEl.offsetWidth || 420;
    const swRect = switcher && !switcher.hidden ? switcher.getBoundingClientRect() : null;
    const M = map.getBoundingClientRect();
    const ly = Math.max(76, Math.min(Hh - 120, G.box.t - 76));
    const minLeft = swRect && ly < (swRect.bottom - M.top + 8) ? (swRect.right - M.left + 12) : 12;
    const lx = Math.max(minLeft, Math.min(W - bw - 12, G.box.cx - bw / 2));
    loomBarEl.style.left = (ox + lx).toFixed(1) + 'px';
    loomBarEl.style.top = (oy + ly).toFixed(1) + 'px';

    // Measure actual card positions and weave sweeping translucent watercolor Bézier ribbons down into each bed!
    let svg = '';
    const cards = [...loomBarEl.querySelectorAll('.co-loom-card')];
    runs.forEach((r, idx) => {
      const card = cards[idx];
      if (!card) return;
      const cr = card.getBoundingClientRect();
      const mx = cr.left - M.left + cr.width / 2, my = cr.bottom - M.top - 1;
      const isOn = !!activeCrop && activeCrop === r.crop;
      const op = activeCrop ? (isOn ? 0.78 : 0.14) : 0.44;
      const strokeOp = activeCrop ? (isOn ? 0.95 : 0.20) : 0.65;
      const fill = r.fill || '#6d8a74';
      for (const b of r.beds) {
        const y0 = my, y1 = b.box.t, midY = y0 + (y1 - y0) * 0.52;
        const d = `M${(mx - 5.5).toFixed(1)} ${y0.toFixed(1)}C${(mx - 5.5).toFixed(1)} ${midY.toFixed(1)} ${(b.box.l + 1).toFixed(1)} ${midY.toFixed(1)} ${(b.box.l + 1).toFixed(1)} ${y1.toFixed(1)}L${(b.box.r - 1).toFixed(1)} ${y1.toFixed(1)}C${(b.box.r - 1).toFixed(1)} ${midY.toFixed(1)} ${(mx + 5.5).toFixed(1)} ${midY.toFixed(1)} ${(mx + 5.5).toFixed(1)} ${y0.toFixed(1)}Z`;
        svg += `<path class="co-loom-ribbon" d="${d}" fill="${esc(fill)}" fill-opacity="${op}" stroke="${isOn ? '#ffffff' : esc(fill)}" stroke-width="${isOn ? 1.5 : 1}" stroke-opacity="${strokeOp}"/>`;
        if (isOn) svg += `<rect class="co-hot-ring" x="${(b.box.l - 1.5).toFixed(1)}" y="${(b.box.t - 1.5).toFixed(1)}" width="${(b.box.w + 3).toFixed(1)}" height="${(b.box.h + 3).toFixed(1)}" rx="3"/>`;
      }
    });
    return svg;
  }

  // ── IDEA 21 (FRONTIER): Guided First-Person Headland Field Walk HUD (Walk) ──
  function renderWalk(G, W, Hh) {
    if (!G || G.beds.some(b => b.cells)) {
      walkEl.hidden = true;
      lastWalkKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) { walkEl.hidden = true; return ''; }

    if (walkGardenId !== String(G.g.id)) {
      walkGardenId = String(G.g.id);
      const firstPlanted = ordered.findIndex(b => b.fills.length > 0);
      walkIdx = Math.min(ordered.length - 1, firstPlanted >= 0 ? Math.min(ordered.length - 1, firstPlanted + 3) : 0);
    }
    walkIdx = ((walkIdx % ordered.length) + ordered.length) % ordered.length;
    const b = ordered[walkIdx];
    const prevB = ordered[(walkIdx - 1 + ordered.length) % ordered.length];
    const nextB = ordered[(walkIdx + 1) % ordered.length];

    // Full-season chronological succession relay for this exact bed (Past → Now → Next!)
    const plan = App.state.plan, eng = App.state.engine;
    const curDay = App.state.date instanceof Date ? App.state.date : new Date();
    const fmtShort = d => d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
    const yearPlantings = (plan.plantings || [])
      .filter(p => String(p.bedId) === b.id)
      .map(p => ({ p, r: eng.calc(p) }))
      .filter(x => x.r && x.r.field)
      .sort((a, c) => a.r.field - c.r.field);
    const activeIds = new Set(b.fills.map(f => f.plantingId).filter(Boolean));

    const key = `${walkGardenId}|${b.id}|${curDay.valueOf()}|${b.fills.map(f => f.plantingId + f.stage).join(',')}`;
    if (key !== lastWalkKey) {
      lastWalkKey = key;
      const segs = bedSegments(b).filter(x => !x.empty);
      const nowHtml = segs.length
        ? segs.map((seg, i) => {
          const url = thumbUrl(seg.cropId, seg.varietyId);
          const init = (seg.crop || '?').trim().slice(0, 1).toUpperCase();
          const dark = lum(seg.fill) > 0.21;
          const thumb = url
            ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer">`
            : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(seg.fill || '#5b7f64')}">${esc(init)}</span>`;
          const fillMatch = b.fills.find(f => f.plantingId === seg.plantingId) || b.fills[i];
          const halfLbl = segs.length > 1 ? (i === 0 ? (up ? 'N · ' : 'W · ') : (up ? 'S · ' : 'E · ')) : '';
          const stageTxt = fillMatch && fillMatch.stage ? ` · ${fillMatch.stage}` : '';
          return `<button type="button" class="co-wk-seg" data-wk-planting="${esc(seg.plantingId)}" data-wk-bed="${esc(b.id)}"><span class="co-wk-thumb">${thumb}</span><span class="co-wk-info"><b>${esc(seg.crop)}</b><span>${esc(halfLbl + (seg.variety || 'Standard') + stageTxt)}</span></span></button>`;
        }).join('')
        : `<button type="button" class="co-wk-seg" data-wk-bed="${esc(b.id)}"><span class="co-wk-info"><b>Empty bed</b><span>Open on ${esc(fmtShort(curDay))}</span></span></button>`;

      // Group same-day same-crop split waves cleanly in the relay strip
      const relayGroups = [];
      for (const { p, r } of yearPlantings) {
        const dt = fmtShort(r.field), gKey = `${r.c.name}|${dt}`;
        const prev = relayGroups.find(x => x.k === gKey);
        if (prev) { prev.n++; if (activeIds.has(String(p.id))) prev.isNow = true; continue; }
        relayGroups.push({ k: gKey, id: String(p.id), name: r.c.name, dt, fill: eng.cropColor(r.c), n: 1, isNow: activeIds.has(String(p.id)) });
      }
      const relayChips = relayGroups.slice(0, 6).map(x => `<button type="button" class="co-wk-rchip${x.isNow ? ' now' : ''}" data-wk-planting="${esc(x.id)}"><i class="co-idx-sw" style="background:${esc(x.fill)}"></i><span>${esc(x.name)}${x.n > 1 ? ` ×${x.n}` : ''}</span><small>${esc(x.dt)}</small></button>`).join('') || '<span class="co-wk-relay-lab">No other plantings scheduled this year</span>';

      walkEl.innerHTML = `<div class="co-wk-nav"><button type="button" class="co-wk-step" data-wk-dir="-1">← Bed ${esc(prevB.n)}</button><div class="co-wk-title"><b>Bed ${esc(b.n)}</b><small>${esc(G.name)} · ${walkIdx + 1}/${ordered.length} · ← →</small></div><button type="button" class="co-wk-step" data-wk-dir="1">Bed ${esc(nextB.n)} →</button></div><div class="co-wk-now">${nowHtml}</div><div class="co-wk-relay"><span class="co-wk-relay-lab">Full-Season Relay on Bed ${esc(b.n)}</span><div class="co-wk-relay-row">${relayChips}</div></div>`;
    }
    walkEl.hidden = false;

    // Soft spotlight veil highlighting ONLY the active walked bed (+ gentle neighbor context!)
    const pad = 4;
    const cutout = `<rect x="${(b.box.l - pad).toFixed(1)}" y="${(b.box.t - pad).toFixed(1)}" width="${(b.box.w + pad * 2).toFixed(1)}" height="${(b.box.h + pad * 2).toFixed(1)}" rx="4" fill="#000000"/>`;
    const neigh = [ordered[walkIdx - 1], ordered[walkIdx + 1]].filter(Boolean).map(nb => `<rect x="${(nb.box.l - 2).toFixed(1)}" y="${(nb.box.t - 2).toFixed(1)}" width="${(nb.box.w + 4).toFixed(1)}" height="${(nb.box.h + 4).toFixed(1)}" rx="4" fill="#666666"/>`).join('');
    const badgeW = 54, bx = Math.max(8, Math.min(W - badgeW - 8, b.box.cx - badgeW / 2)), by = Math.min(Hh - 96, b.box.b + 6);
    const beacon = `<rect class="co-hot-ring" x="${(b.box.l - 2).toFixed(1)}" y="${(b.box.t - 2).toFixed(1)}" width="${(b.box.w + 4).toFixed(1)}" height="${(b.box.h + 4).toFixed(1)}" rx="4"/><rect class="co-slice-cap" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${badgeW}" height="18" rx="4"/><text class="co-slice-cap-txt" x="${(bx + badgeW / 2).toFixed(1)}" y="${(by + 9).toFixed(1)}">Bed ${esc(b.n)}</text>`;
    return `<defs><mask id="coWalkMask"><rect x="0" y="0" width="${W}" height="${Hh}" fill="#ffffff"/>${neigh}${cutout}</mask></defs><rect class="co-spot-veil" x="0" y="0" width="${W}" height="${Hh}" mask="url(#coWalkMask)"/>${beacon}`;
  }

  // ── IDEA 22 (APEX): Continuous Cartographic Accordion Unfold (live 1.0×–3.4× horizontal drafting plate) ──
  function renderUnfold(G, hot, W, Hh, ox, oy) {
    if (!G || G.beds.some(b => b.cells)) {
      unfoldEl.hidden = true;
      lastUnfoldKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) { unfoldEl.hidden = true; return ''; }

    unfoldGardenId = String(G.g.id);
    const spotCropId = (libSpot && libSpot.cropId) || '';
    const hotBedId = hot && hot.b ? hot.b.id : null;
    const key = `${unfoldGardenId}|${ordered.map(b => b.id + ':' + b.fills.map(f => f.plantingId + f.stage).join('.')).join(',')}`;

    if (key !== lastUnfoldKey) {
      lastUnfoldKey = key;
      const colsHtml = ordered.map(b => {
        const segs = bedSegments(b);
        const segsHtml = segs.map(seg => {
          const flexGrow = Math.max(10, Math.round(seg.frac * 100));
          if (seg.empty) {
            return `<button type="button" class="co-uf-seg empty" style="flex-grow:${flexGrow}" data-uf-bed="${esc(b.id)}"><span class="co-uf-var">${esc(seg.crop)}</span></button>`;
          }
          const lightInk = lum(seg.fill) <= 0.21;
          const inkStyle = lightInk ? 'color:#ffffff' : 'color:#13241c';
          const url = thumbUrl(seg.cropId, seg.varietyId);
          const init = (seg.crop || '?').trim().slice(0, 1).toUpperCase();
          const pic = url
            ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(seg.fill || '#5b7f64')}" data-dark="${lightInk ? '0' : '1'}">`
            : `<span class="co-med-init${lightInk ? '' : ' dark'}" style="background:${esc(seg.fill || '#5b7f64')}">${esc(init)}</span>`;
          const stageBadge = seg.stage ? `<span class="co-uf-stage${seg.stagePick ? ' pick' : ''}">${esc(seg.stage)}</span>` : '';
          return `<button type="button" class="co-uf-seg" style="flex-grow:${flexGrow};background:${esc(seg.fill || '#9fb69a')};${inkStyle}" data-uf-bed="${esc(b.id)}" data-uf-planting="${esc(seg.plantingId)}" data-uf-crop="${esc(seg.cropId)}"><span class="co-uf-pic">${pic}</span><span class="co-uf-crop">${esc(seg.crop)}</span>${seg.variety ? `<span class="co-uf-var">${esc(seg.variety)}</span>` : ''}${stageBadge}</button>`;
        }).join('');
        return `<div class="co-uf-col" data-uf-col="${esc(b.id)}"><span class="co-uf-num">${esc(b.n)}</span><div class="co-uf-track">${segsHtml}</div></div>`;
      }).join('');
      unfoldEl.innerHTML = `<div class="co-uf-head"><div class="co-uf-title"><b>${esc(G.name)}</b><small>${ordered.length} beds · North-up accordion plate</small></div><label class="co-uf-ctrl"><span>Fold</span><input type="range" class="co-uf-slider" min="1.0" max="3.4" step="0.1" value="${unfoldScale.toFixed(1)}" aria-label="Accordion unfold width"><span>Unfold</span><span class="co-uf-scale">${unfoldScale.toFixed(1)}×</span></label></div><div class="co-uf-grid">${colsHtml}</div>`;
    }

    // Live continuous accordion width & spotlight state without resetting slider drag
    const t = Math.max(0, Math.min(1, (unfoldScale - 1.0) / 2.4));
    const maxW = Math.min(W - 28, Math.max(G.box.w * 2.8, ordered.length * 84));
    const minW = Math.max(260, Math.min(maxW, G.box.w + 24));
    const panelW = Math.round(minW + (maxW - minW) * t);
    const panelH = Math.min(Hh - 178, Math.max(300, Math.round(G.box.h + 54)));
    const px = Math.max(16, Math.min(W - panelW - 16, Math.round(G.box.cx - panelW / 2)));
    const py = Math.max(100, Math.min(Hh - panelH - 70, Math.round(G.box.cy - panelH / 2)));

    unfoldEl.style.left = (ox + px) + 'px';
    unfoldEl.style.top = (oy + py) + 'px';
    unfoldEl.style.width = panelW + 'px';
    unfoldEl.style.height = panelH + 'px';
    unfoldEl.hidden = false;

    const scLab = unfoldEl.querySelector('.co-uf-scale');
    if (scLab) scLab.textContent = unfoldScale.toFixed(1) + '×';
    const compact = panelW / Math.max(1, ordered.length) < 48;
    for (const col of unfoldEl.querySelectorAll('.co-uf-col')) {
      const cid = col.dataset.ufCol;
      const matchesLib = !spotCropId || [...col.querySelectorAll('[data-uf-crop]')].some(el => el.dataset.ufCrop === spotCropId);
      col.classList.toggle('hot', cid === hotBedId || (!!spotCropId && matchesLib));
      col.classList.toggle('dim', !!spotCropId && !matchesLib);
      for (const v of col.querySelectorAll('.co-uf-var, .co-uf-stage')) v.hidden = compact;
    }

    // Draw translucent architectural projection wings tethering the unfolded drafting plate back to the real aerial garden footprint
    const lWing = `<polygon class="co-uf-wing" points="${G.box.l.toFixed(1)},${G.box.t.toFixed(1)} ${px.toFixed(1)},${py.toFixed(1)} ${px.toFixed(1)},${(py + panelH).toFixed(1)} ${G.box.l.toFixed(1)},${G.box.b.toFixed(1)}"/>`;
    const rWing = `<polygon class="co-uf-wing" points="${G.box.r.toFixed(1)},${G.box.t.toFixed(1)} ${(px + panelW).toFixed(1)},${py.toFixed(1)} ${(px + panelW).toFixed(1)},${(py + panelH).toFixed(1)} ${G.box.r.toFixed(1)},${G.box.b.toFixed(1)}"/>`;
    return `${lWing}${rWing}`;
  }

  // ── IDEA 23 (APEX): Procedural Living-Botanical Foliage Canopy + Frosted Field Specimen Lens ──
  function botanicalKind(crop, groupId) {
    const nm = String(crop || '').toLowerCase();
    if (groupId === 'flowers' || /zinnia|dahlia|cosmos|anemone|sunflower|celosia|snapdragon|marigold|lisianthus|ranunculus|sweet pea|crocosmia|yarrow|strawflower/.test(nm)) return 'flower';
    if (groupId === 'alliums' || /scallion|onion|shallot|leek|garlic|chive/.test(nm)) return 'allium';
    if (/carrot|fennel|parsnip|dill|cilantro|celeriac|celery/.test(nm)) return 'root';
    if (/beet|radish|turnip|kohlrabi|rutabaga/.test(nm)) return 'beet';
    if (groupId === 'brassicas' || /kale|cabbage|broccoli|pak choi|bok choy|cauliflower|brussels|collard|mustard|arugula/.test(nm)) return 'brassica';
    if (groupId === 'legumes' || /bean|pea|edamame/.test(nm)) return 'legume';
    if (groupId === 'nightshades' || /tomato|pepper|eggplant|potato|ground cherry|tomatillo/.test(nm)) return 'nightshade';
    if (groupId === 'cucurbits' || /cucumber|squash|melon|zucchini|pumpkin|gourd/.test(nm)) return 'cucurbit';
    if (groupId === 'herbs' || /basil|parsley|mint|thyme|oregano|sage|rosemary/.test(nm)) return 'herb';
    if (groupId === 'berries' || /berry|strawberry|raspberry|blackberry|blueberry/.test(nm)) return 'berry';
    return 'rosette';
  }

  function botanicalGlyph(kind, cx, cy, r, fill, ripe) {
    const c = fill || '#6ea162', x = cx.toFixed(1), y = cy.toFixed(1), rr = r.toFixed(1);
    const halo = ripe ? `<circle cx="${x}" cy="${y}" r="${(r * 1.18).toFixed(1)}" fill="none" stroke="#f7d154" stroke-width="1.35" stroke-opacity="0.92"/>` : '';
    if (kind === 'flower') {
      let petals = '';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const px = cx + Math.cos(a) * r * 0.62, py = cy + Math.sin(a) * r * 0.62;
        petals += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.40).toFixed(1)}" fill="${esc(c)}" stroke="rgba(255,255,255,0.45)" stroke-width="0.5"/>`;
      }
      return `${halo}<circle cx="${x}" cy="${y}" r="${(r * 0.88).toFixed(1)}" fill="#3e623f" fill-opacity="0.72"/>${petals}<circle cx="${x}" cy="${y}" r="${(r * 0.34).toFixed(1)}" fill="#f6c945" stroke="#8a520a" stroke-width="0.6"/>`;
    }
    if (kind === 'allium') {
      let spikes = '';
      for (let i = 0; i < 7; i++) {
        const a = (i * Math.PI * 2) / 7 - 0.3;
        const x1 = cx + Math.cos(a) * r * 1.05, y1 = cy + Math.sin(a) * r * 1.05;
        spikes += `<line x1="${x}" y1="${y}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="${esc(c)}" stroke-width="${Math.max(1.2, r * 0.24).toFixed(1)}" stroke-linecap="round"/>`;
      }
      return `${halo}${spikes}<circle cx="${x}" cy="${y}" r="${(r * 0.28).toFixed(1)}" fill="#f3f8ef" stroke="#2c4a35" stroke-width="0.6"/>`;
    }
    if (kind === 'root') {
      let fronds = '';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.2;
        const x1 = cx + Math.cos(a) * r * 1.02, y1 = cy + Math.sin(a) * r * 1.02;
        const mx = cx + Math.cos(a) * r * 0.56, my = cy + Math.sin(a) * r * 0.56;
        const nx = -Math.sin(a) * r * 0.28, ny = Math.cos(a) * r * 0.28;
        fronds += `<path d="M${x} ${y}L${x1.toFixed(1)} ${y1.toFixed(1)}M${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)}L${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)}" stroke="#79b860" stroke-width="1.15" stroke-linecap="round"/>`;
      }
      return `${halo}${fronds}<circle cx="${x}" cy="${y}" r="${(r * 0.34).toFixed(1)}" fill="${esc(c)}" stroke="#ffffff" stroke-width="0.6"/>`;
    }
    if (kind === 'beet') {
      let leaves = '';
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        const lx = cx + Math.cos(a) * r * 0.62, ly = cy + Math.sin(a) * r * 0.62;
        leaves += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="${(r * 0.44).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" transform="rotate(${Math.round((a * 180) / Math.PI)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="#5b9c54" stroke="#234828" stroke-width="0.5"/>`;
      }
      return `${halo}${leaves}<circle cx="${x}" cy="${y}" r="${(r * 0.36).toFixed(1)}" fill="${esc(c)}" stroke="#ffffff" stroke-width="0.7"/>`;
    }
    if (kind === 'brassica') {
      let cups = '';
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 - 0.5;
        const lx = cx + Math.cos(a) * r * 0.52, ly = cy + Math.sin(a) * r * 0.52;
        const vx = cx + Math.cos(a) * r * 0.85, vy = cy + Math.sin(a) * r * 0.85;
        cups += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${esc(c)}" stroke="rgba(255,255,255,0.42)" stroke-width="0.6"/><line x1="${x}" y1="${y}" x2="${vx.toFixed(1)}" y2="${vy.toFixed(1)}" stroke="rgba(244,250,242,0.78)" stroke-width="0.85" stroke-linecap="round"/>`;
      }
      return `${halo}${cups}<circle cx="${x}" cy="${y}" r="${(r * 0.28).toFixed(1)}" fill="#e3f1df"/>`;
    }
    if (kind === 'legume') {
      let trif = '';
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
        const lx = cx + Math.cos(a) * r * 0.56, ly = cy + Math.sin(a) * r * 0.56;
        trif += `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="${(r * 0.48).toFixed(1)}" ry="${(r * 0.32).toFixed(1)}" transform="rotate(${Math.round((a * 180) / Math.PI)} ${lx.toFixed(1)} ${ly.toFixed(1)})" fill="${esc(c)}" stroke="rgba(19,36,28,0.45)" stroke-width="0.5"/>`;
      }
      return `${halo}${trif}<path d="M${(cx - r * 0.45).toFixed(1)} ${(cy + r * 0.35).toFixed(1)}Q${x} ${(cy + r * 0.82).toFixed(1)} ${(cx + r * 0.55).toFixed(1)} ${(cy + r * 0.25).toFixed(1)}" fill="none" stroke="#d8f5bc" stroke-width="1.5" stroke-linecap="round"/>`;
    }
    if (kind === 'nightshade' || kind === 'berry') {
      const fCol = kind === 'berry' ? '#9e2a5c' : '#e64d2e';
      return `${halo}<circle cx="${x}" cy="${y}" r="${rr}" fill="#4a7b4a" stroke="#254428" stroke-width="0.6"/><circle cx="${(cx - r * 0.38).toFixed(1)}" cy="${(cy - r * 0.22).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="${fCol}" stroke="#ffffff" stroke-width="0.5"/><circle cx="${(cx + r * 0.36).toFixed(1)}" cy="${(cy + r * 0.14).toFixed(1)}" r="${(r * 0.26).toFixed(1)}" fill="${fCol}" stroke="#ffffff" stroke-width="0.5"/><circle cx="${(cx - r * 0.05).toFixed(1)}" cy="${(cy + r * 0.42).toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="${esc(c)}"/>`;
    }
    if (kind === 'cucurbit') {
      return `${halo}<polygon points="${x},${(cy - r).toFixed(1)} ${(cx + r * 0.92).toFixed(1)},${(cy - r * 0.22).toFixed(1)} ${(cx + r * 0.58).toFixed(1)},${(cy + r * 0.88).toFixed(1)} ${(cx - r * 0.58).toFixed(1)},${(cy + r * 0.88).toFixed(1)} ${(cx - r * 0.92).toFixed(1)},${(cy - r * 0.22).toFixed(1)}" fill="${esc(c)}" stroke="#1f4226" stroke-width="0.7"/><circle cx="${x}" cy="${y}" r="${(r * 0.24).toFixed(1)}" fill="#f2d45c"/>`;
    }
    if (kind === 'herb') {
      return `${halo}<ellipse cx="${(cx - r * 0.42).toFixed(1)}" cy="${(cy - r * 0.32).toFixed(1)}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" transform="rotate(-30 ${(cx - r * 0.42).toFixed(1)} ${(cy - r * 0.32).toFixed(1)})" fill="${esc(c)}" stroke="#ffffff" stroke-width="0.5"/><ellipse cx="${(cx + r * 0.42).toFixed(1)}" cy="${(cy - r * 0.32).toFixed(1)}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" transform="rotate(30 ${(cx + r * 0.42).toFixed(1)} ${(cy - r * 0.32).toFixed(1)})" fill="${esc(c)}" stroke="#ffffff" stroke-width="0.5"/><ellipse cx="${(cx - r * 0.38).toFixed(1)}" cy="${(cy + r * 0.36).toFixed(1)}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" transform="rotate(30 ${(cx - r * 0.38).toFixed(1)} ${(cy + r * 0.36).toFixed(1)})" fill="${esc(c)}" stroke="#ffffff" stroke-width="0.5"/><ellipse cx="${(cx + r * 0.38).toFixed(1)}" cy="${(cy + r * 0.36).toFixed(1)}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" transform="rotate(-30 ${(cx + r * 0.38).toFixed(1)} ${(cy + r * 0.36).toFixed(1)})" fill="${esc(c)}" stroke="#ffffff" stroke-width="0.5"/>`;
    }
    // Layered lettuce / greens rosette
    let outer = '';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const lx = cx + Math.cos(a) * r * 0.54, ly = cy + Math.sin(a) * r * 0.54;
      outer += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${(r * 0.46).toFixed(1)}" fill="${esc(c)}" stroke="rgba(19,36,28,0.28)" stroke-width="0.5"/>`;
    }
    return `${halo}${outer}<circle cx="${x}" cy="${y}" r="${(r * 0.44).toFixed(1)}" fill="#e9f5d8" fill-opacity="0.72"/><circle cx="${x}" cy="${y}" r="${(r * 0.20).toFixed(1)}" fill="#ffffff" fill-opacity="0.88"/>`;
  }

  function renderCanopy(gardens, over, hot, W, Hh, ox, oy) {
    const focusG = pickFocusedGarden(gardens, over, canopyHover, canopyGardenId, W, Hh, true);
    const activeCrop = canopyHotCrop || (libSpot && libSpot.crop) || null;
    let svg = '';

    // 1. Render procedural botanical canopies directly inside every visible planted bed!
    for (const G of gardens.values()) {
      if (G.box.r < 0 || G.box.l > W || G.box.b < 0 || G.box.t > Hh) continue;
      for (const b of G.beds) {
        if (b.cells || b.box.w < 9 || b.box.h < 12) continue;
        for (const f of b.fills) {
          const fw = f.box.w, fh = f.box.h;
          if (fw < 8 || fh < 10) continue;
          const dim = activeCrop && f.crop !== activeCrop;
          svg += `<rect x="${(f.box.l + 0.5).toFixed(1)}" y="${(f.box.t + 0.5).toFixed(1)}" width="${Math.max(1, fw - 1).toFixed(1)}" height="${Math.max(1, fh - 1).toFixed(1)}" rx="2" fill="#3a3228" fill-opacity="${dim ? '0.28' : '0.82'}"/>`;
          const kind = botanicalKind(f.crop, f.groupId);
          const growRatio = 0.58 + 0.42 * (Math.max(15, f.stagePct || 68) / 100);
          const minor = Math.min(fw, fh), major = Math.max(fw, fh);
          const cols = minor >= 26 ? 2 : 1;
          const cellSpan = minor / cols;
          const baseR = Math.max(3.2, Math.min(8.2, cellSpan * 0.44 * growRatio));
          const step = Math.max(baseR * 2.05, Math.min(18, cellSpan * 1.05));
          const count = Math.max(1, Math.min(28, Math.floor((major - 4) / step)));
          const padMaj = (major - (count - 1) * step) / 2;
          let plants = '';
          for (let i = 0; i < count; i++) {
            for (let c = 0; c < cols; c++) {
              const stag = cols === 2 && c === 1 ? step * 0.35 : 0;
              const majPos = padMaj + i * step + stag;
              if (majPos > major - baseR * 0.7) continue;
              const minPos = (c + 0.5) * cellSpan;
              const px = b.up ? f.box.l + minPos : f.box.l + majPos;
              const py = b.up ? f.box.t + majPos : f.box.t + minPos;
              plants += botanicalGlyph(kind, px, py, baseR, f.fill, f.stagePick);
            }
          }
          svg += `<g opacity="${dim ? '0.20' : '1'}">${plants}</g>`;
          if (activeCrop && f.crop === activeCrop) {
            svg += `<rect class="co-hot-ring" x="${(f.box.l - 1).toFixed(1)}" y="${(f.box.t - 1).toFixed(1)}" width="${(f.box.w + 2).toFixed(1)}" height="${(f.box.h + 2).toFixed(1)}" rx="2"/>`;
          }
        }
      }
    }

    // 2. Compact floating Visual Botanical Key Ribbon above the focused garden
    if (focusG) {
      canopyGardenId = String(focusG.g.id);
      const byCrop = new Map();
      for (const b of focusG.beds) {
        for (const f of b.fills) {
          if (!byCrop.has(f.crop)) byCrop.set(f.crop, { crop: f.crop, fill: f.fill, kind: botanicalKind(f.crop, f.groupId), beds: new Set() });
          byCrop.get(f.crop).beds.add(b.id);
        }
      }
      const items = [...byCrop.values()].sort((a, b) => b.beds.size - a.beds.size || a.crop.localeCompare(b.crop));
      const keyStr = `${canopyGardenId}|${items.map(x => x.crop + x.beds.size).join(',')}`;
      if (keyStr !== lastCanopyKey) {
        lastCanopyKey = keyStr;
        canopyKeyEl.innerHTML = items.map(it => `<button type="button" class="co-ck-item" data-ck-crop="${esc(it.crop)}"><svg class="co-ck-glyph" viewBox="0 0 20 20" aria-hidden="true">${botanicalGlyph(it.kind, 10, 10, 7.2, it.fill, false)}</svg><span>${esc(it.crop)}</span>${it.beds.size > 1 ? `<small>×${it.beds.size}</small>` : ''}</button>`).join('');
      }
      for (const btn of canopyKeyEl.querySelectorAll('.co-ck-item')) {
        btn.classList.toggle('hot', !!activeCrop && btn.dataset.ckCrop === activeCrop);
      }
      canopyKeyEl.hidden = !items.length;
      if (items.length) {
        const kw = canopyKeyEl.offsetWidth || 380;
        const swRect = switcher && !switcher.hidden ? switcher.getBoundingClientRect() : null;
        const M = map.getBoundingClientRect();
        const ky = Math.max(54, Math.min(Hh - 120, focusG.box.t - 44));
        const minL = swRect && ky < (swRect.bottom - M.top + 8) ? (swRect.right - M.left + 12) : 12;
        const kx = Math.max(minL, Math.min(W - kw - 12, focusG.box.cx - kw / 2));
        canopyKeyEl.style.left = (ox + kx).toFixed(1) + 'px';
        canopyKeyEl.style.top = (oy + ky).toFixed(1) + 'px';
      }
    } else {
      canopyKeyEl.hidden = true;
      lastCanopyKey = '';
    }

    // 3. Frosted Botanical Field-Guide Specimen Card beside hovered bed
    if (hot && hot.b && !hot.b.cells) {
      const b = hot.b, G = gardens.get(b.garden);
      const segs = bedSegments(b).filter(x => !x.empty);
      const rowsHtml = segs.length
        ? segs.map((seg, idx) => {
          const url = thumbUrl(seg.cropId, seg.varietyId);
          const init = (seg.crop || '?').trim().slice(0, 1).toUpperCase();
          const dark = lum(seg.fill) > 0.21;
          const pic = url
            ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(seg.fill || '#5b7f64')}" data-dark="${dark ? '1' : '0'}">`
            : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(seg.fill || '#5b7f64')}">${esc(init)}</span>`;
          const half = segs.length > 1 ? (idx === 0 ? (b.up ? 'North · ' : 'West · ') : (b.up ? 'South · ' : 'East · ')) : '';
          const pct = Math.max(8, seg.stagePct || 50);
          return `<div class="co-cl-row"><span class="co-cl-pic">${pic}</span><div class="co-cl-meta"><div class="co-cl-top"><b>${esc(seg.crop)}</b><span class="${seg.stagePick ? 'pick' : ''}">${esc(seg.stage || 'Growing')}</span></div><span class="co-cl-var">${esc(half + (seg.variety || 'Standard'))}</span><span class="co-cl-bar"><i style="width:${pct}%;background:${esc(seg.fill || '#5b7f64')}"></i></span></div></div>`;
        }).join('')
        : `<div class="co-cl-var">${b.resting ? 'In bed turnover / rest' : 'Open ground — ready to plant'}</div>`;
      canopyLensEl.innerHTML = `<div class="co-cl-head"><b>Bed ${esc(b.n)}</b><small>${esc(G ? G.name : '')}</small></div>${rowsHtml}`;
      canopyLensEl.hidden = false;
      const lw = 244, lh = canopyLensEl.offsetHeight || 120;
      const rightX = b.box.r + 14, leftX = b.box.l - lw - 14;
      const lx = rightX + lw < W - 12 ? rightX : Math.max(12, leftX);
      const ly = Math.max(96, Math.min(Hh - lh - 74, (pointer ? pointer.y : b.box.cy) - lh / 2));
      canopyLensEl.style.left = (ox + lx).toFixed(1) + 'px';
      canopyLensEl.style.top = (oy + ly).toFixed(1) + 'px';
      svg += `<rect class="co-hot-ring" x="${(b.box.l - 1.5).toFixed(1)}" y="${(b.box.t - 1.5).toFixed(1)}" width="${(b.box.w + 3).toFixed(1)}" height="${(b.box.h + 3).toFixed(1)}" rx="3"/>`;
    } else {
      canopyLensEl.hidden = true;
    }

    return { svg, focusedGardenId: focusG ? focusG.g.id : null, hasLens: !canopyLensEl.hidden };
  }

  // ── IDEA 24 (APEX): Agronomic Field-Action Triage Map ("Only Label What Needs Your Hands") ──
  function renderSignal(beds, hot, obstacles, W, Hh) {
    const visible = beds.filter(b => !b.cells && b.box.r >= 0 && b.box.l <= W && b.box.b >= 0 && b.box.t <= Hh);
    const items = [];
    const counts = { pick: 0, soon: 0, open: 0, grow: 0 };

    for (const b of visible) {
      if (!b.fills.length) {
        counts.open++;
        items.push({ kind: 'open', b, f: null, tag: b.resting ? 'REST' : 'OPEN', txt: `Bed ${b.n}`, x: b.box.cx, y: b.box.cy, plantingId: '' });
        continue;
      }
      // Also flag a meaningfully empty half on a split bed as an open slot
      const segs = bedSegments(b);
      if (segs.some(s => s.empty && s.frac >= 0.35)) {
        const emptyHalf = segs.find(s => s.empty && s.frac >= 0.35);
        counts.open++;
        const isFirst = segs[0] === emptyHalf;
        items.push({ kind: 'open', b, f: null, tag: 'OPEN', txt: `Bed ${b.n} ${b.up ? (isFirst ? 'N' : 'S') : (isFirst ? 'W' : 'E')}`, x: b.box.cx, y: b.up ? (isFirst ? b.box.t + b.box.h * 0.25 : b.box.t + b.box.h * 0.75) : b.box.cy, plantingId: '' });
      }
      for (const f of b.fills) {
        if (f.stagePick) {
          counts.pick++;
          items.push({ kind: 'pick', b, f, tag: 'PICK', txt: `${f.crop}${f.toLast > 0 ? ` · ${f.toLast}d` : ''}`, x: f.box.cx, y: f.box.cy, plantingId: f.plantingId });
        } else if (f.toFirst > 0 && f.toFirst <= 21) {
          counts.soon++;
          items.push({ kind: 'soon', b, f, tag: `${f.toFirst}d`, txt: f.crop, x: f.box.cx, y: f.box.cy, plantingId: f.plantingId });
        } else {
          counts.grow++;
        }
      }
    }

    const barKey = `${sigFilter}|${counts.pick}|${counts.soon}|${counts.open}|${counts.grow}`;
    if (barKey !== lastSigBarKey) {
      lastSigBarKey = barKey;
      const totAction = counts.pick + counts.soon + counts.open;
      const defs = [
        ['all', 'All Signals', totAction, ''],
        ['pick', 'Pick Now', counts.pick, 'pick'],
        ['soon', 'Soon ≤21d', counts.soon, 'soon'],
        ['open', 'Open', counts.open, 'open']
      ];
      sigBarEl.innerHTML = defs.map(([k, lbl, n, dot]) => `<button type="button" class="co-sig-btn" data-sig-filter="${k}" aria-pressed="${sigFilter === k}">${dot ? `<i class="co-sig-dot ${dot}"></i>` : ''}<span>${esc(lbl)}</span><small>${n}</small></button>`).join('');
    }
    sigBarEl.hidden = false;

    const shown = items.filter(it => sigFilter === 'all' ? (it.kind === 'pick' || it.kind === 'soon' || it.kind === 'open') : it.kind === sigFilter);
    const activeBoxes = shown.map(it => it.f ? it.f.box : it.b.box);
    const hotId = hot && hot.b ? hot.b.id : null;

    // Soft dimming mask silencing quietly growing beds so ONLY actionable beds leap off the aerial map!
    let svg = '';
    if (activeBoxes.length) {
      const cutouts = activeBoxes.map(bx => `<rect x="${(bx.l - 2).toFixed(1)}" y="${(bx.t - 2).toFixed(1)}" width="${(bx.w + 4).toFixed(1)}" height="${(bx.h + 4).toFixed(1)}" rx="3" fill="#000000"/>`).join('');
      svg += `<defs><mask id="coSigMask"><rect x="0" y="0" width="${W}" height="${Hh}" fill="#ffffff"/>${cutouts}</mask></defs><rect x="0" y="0" width="${W}" height="${Hh}" fill="rgba(22, 36, 29, 0.50)" mask="url(#coSigMask)"/>`;
    }

    // Highlight rings on actionable beds
    const badgeColor = { pick: '#c84010', soon: '#c57a17', open: '#5a7267' };
    for (const it of shown) {
      const bx = it.f ? it.f.box : it.b.box;
      svg += `<rect x="${(bx.l - 1).toFixed(1)}" y="${(bx.t - 1).toFixed(1)}" width="${(bx.w + 2).toFixed(1)}" height="${(bx.h + 2).toFixed(1)}" rx="3" fill="none" stroke="${badgeColor[it.kind]}" stroke-width="${it.kind === 'pick' ? 2.2 : 1.6}"${it.kind === 'open' ? ' stroke-dasharray="4 2"' : ''}/>`;
    }

    // Smart collision-free horizontal pill placement (priority: Pick Now -> Soon -> Open, sorted cleanly top-to-bottom)
    const prio = { pick: 0, soon: 1, open: 2 };
    const sorted = [...shown].sort((a, b) => prio[a.kind] - prio[b.kind] || a.y - b.y || a.x - b.x);
    const placed = [];
    const pillH = 20;
    const allObs = [...obstacles];
    const barRect = sigBarEl.getBoundingClientRect(), M = map.getBoundingClientRect();
    if (barRect.width > 0) allObs.push({ l: barRect.left - M.left, t: barRect.top - M.top, r: barRect.right - M.left, b: barRect.bottom - M.top });

    let leaderSvg = '', pillSvg = '';
    for (const it of sorted) {
      if (placed.length >= 26) break;
      const tagW = Math.max(30, width(it.tag, 'co-flag-text') + 10);
      const txtW = width(it.txt, 'co-pill-text');
      const pw = Math.ceil(tagW + txtW + 12);
      const col = badgeColor[it.kind];
      const offsets = [[0, 0], [0, -24], [0, 24], [0, -48], [0, 48], [pw * 0.45, -24], [-pw * 0.45, 24], [0, -72], [0, 72]];
      let chosen = null;
      for (const [dx, dy] of offsets) {
        const px = Math.max(8, Math.min(W - pw - 8, it.x - pw / 2 + dx));
        const py = Math.max(54, Math.min(Hh - pillH - 72, it.y - pillH / 2 + dy));
        const box = { l: px, t: py, r: px + pw, b: py + pillH };
        if (allObs.some(o => hit(box, o, 4))) continue;
        if (placed.some(p => hit(box, p, 4))) continue;
        chosen = box;
        break;
      }
      if (!chosen) continue;
      placed.push(chosen);
      const cx = chosen.l + pw / 2, cy = chosen.t + pillH / 2;
      if (Math.hypot(cx - it.x, cy - it.y) > 14) {
        leaderSvg += `<line x1="${it.x.toFixed(1)}" y1="${it.y.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="${col}" stroke-width="1.25" stroke-opacity="0.72"/><circle cx="${it.x.toFixed(1)}" cy="${it.y.toFixed(1)}" r="3" fill="${col}" stroke="#ffffff" stroke-width="1"/>`;
      }
      pillSvg += `<g class="co-sig-pill ${it.kind}${it.b.id === hotId ? ' hot' : ''}" data-sig-bed="${esc(it.b.id)}" data-sig-planting="${esc(it.plantingId)}"><rect class="co-sig-pill-bg" x="${chosen.l.toFixed(1)}" y="${chosen.t.toFixed(1)}" width="${pw}" height="${pillH}" rx="10"/><rect x="${(chosen.l + 2).toFixed(1)}" y="${(chosen.t + 2).toFixed(1)}" width="${tagW}" height="${pillH - 4}" rx="8" fill="${col}"/><text class="co-sig-tag" x="${(chosen.l + 2 + tagW / 2).toFixed(1)}" y="${cy.toFixed(1)}">${esc(it.tag)}</text><text class="co-sig-txt" x="${(chosen.l + tagW + 7).toFixed(1)}" y="${cy.toFixed(1)}">${esc(it.txt)}</text></g>`;
    }

    return svg + leaderSvg + pillSvg;
  }

  // ── IDEA 25 (APEX): Live Draggable Split-Time Curtain (Today ↔ +45d/+60d/+90d right on the aerial map!) ──
  function futureBedSegments(b, futDate, eng) {
    const st = eng.bedStatus ? eng.bedStatus(b.bed, futDate) : null;
    if (!st) return { resting: false, segs: [] };
    const cap = st.cap || b.bed.lengthFt || 1;
    const here = [...(st.crops || [])].sort((a, c) => a.field - c.field || String(a.planting.id).localeCompare(String(c.planting.id)));
    const segs = [];
    let used = 0;
    for (const r of here) {
      const fp = eng.footprint ? (eng.footprint(r.planting, r) || { a0: used, a1: Math.min(cap, used + (r.len || cap)), x0: 0, x1: 1 }) : { a0: 0, a1: cap, x0: 0, x1: 1 };
      used = fp.a1;
      const topFrac = Math.max(0, Math.min(1, 1 - Math.min(cap, fp.a1) / cap));
      const botFrac = Math.max(topFrac + 0.04, Math.min(1, 1 - Math.max(0, fp.a0) / cap));
      const baseCol = eng.cropColor(r.c);
      const ripe = eng.pickingOn ? eng.pickingOn(r.planting, r, futDate) : false;
      const stage = stageOf(r, futDate);
      segs.push({
        topFrac, botFrac, x0: fp.x0 || 0, x1: fp.x1 || 1,
        crop: r.c.name, cropId: String(r.planting.cropId || r.c.id || ''),
        variety: r.c.vname || '', varietyId: String(r.planting.varietyId || ''),
        plantingId: String(r.planting.id),
        fill: baseCol, ripe, stage: stage.stage, stagePick: ripe || stage.stagePick
      });
    }
    return { resting: !!st.resting, segs };
  }

  function renderChrono(G, W, Hh, ox, oy) {
    if (!G || G.beds.some(b => b.cells)) {
      chronoTopEl.hidden = true; chronoHandleEl.hidden = true; chronoHudEl.hidden = true;
      lastChronoKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) { chronoTopEl.hidden = true; chronoHandleEl.hidden = true; chronoHudEl.hidden = true; return ''; }

    chronoGardenId = String(G.g.id);
    const eng = App.state.engine;
    const curDay = App.state.date instanceof Date ? App.state.date : new Date();
    const futDay = new Date(curDay.getTime() + chronoDays * 86400000);
    const fmt = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const todayStr = fmt(curDay), futStr = fmt(futDay);

    const frac = Math.max(0.04, Math.min(0.96, chronoFrac));
    const bladeX = G.box.l + frac * G.box.w;

    // Compute exact future state for every bed in this garden
    const states = ordered.map(b => {
      const fut = futureBedSegments(b, futDay, eng);
      const nowSig = b.fills.map(f => `${f.crop}:${f.plantingId}`).join('|') || (b.resting ? 'REST' : 'OPEN');
      const futSig = fut.segs.map(f => `${f.crop}:${f.plantingId}`).join('|') || (fut.resting ? 'REST' : 'OPEN');
      return { b, fut, changed: nowSig !== futSig };
    });
    const changedCount = states.filter(x => x.changed).length;

    // Find the bed closest to the vertical time blade
    let activeIdx = 0, bestD = Infinity;
    states.forEach((st, i) => {
      const d = Math.abs(st.b.box.cx - bladeX);
      if (d < bestD) { bestD = d; activeIdx = i; }
    });
    const curSt = states[activeIdx];

    // 1. Top floating time-offset control bar above the garden
    const topKey = `${chronoGardenId}|${chronoDays}|${todayStr}|${changedCount}`;
    if (topKey !== lastChronoKey.split('#')[0]) {
      const offs = [30, 45, 60, 90].map(d => `<button type="button" class="co-ch-off" data-ch-days="${d}" aria-pressed="${chronoDays === d}">+${d}d</button>`).join('');
      chronoTopEl.innerHTML = `<span class="co-ch-side">◀ Today · ${esc(todayStr)}</span><div class="co-ch-offs">${offs}</div><span class="co-ch-side fut">${esc(futStr)} (+${chronoDays}d) ▶ · ${changedCount}/${ordered.length} change</span>`;
    }
    chronoTopEl.hidden = false;
    const tw = chronoTopEl.offsetWidth || 430;
    const swRect = switcher && !switcher.hidden ? switcher.getBoundingClientRect() : null;
    const M = map.getBoundingClientRect();
    const ty = Math.max(54, Math.min(Hh - 160, G.box.t - 44));
    const minL = swRect && ty < (swRect.bottom - M.top + 8) ? (swRect.right - M.left + 12) : 12;
    const tx = Math.max(minL, Math.min(W - tw - 12, G.box.cx - tw / 2));
    chronoTopEl.style.left = (ox + tx).toFixed(1) + 'px';
    chronoTopEl.style.top = (oy + ty).toFixed(1) + 'px';

    // 2. Draggable brushed-coral scrub handle sitting directly on the vertical blade
    chronoHandleEl.textContent = '‹ ›';
    chronoHandleEl.hidden = false;
    chronoHandleEl.style.left = (ox + bladeX).toFixed(1) + 'px';
    chronoHandleEl.style.top = (oy + G.box.cy).toFixed(1) + 'px';

    // 3. Bottom handoff telemetry HUD for the exact bed currently sliced by the blade
    const hudKey = `${topKey}#${curSt.b.id}`;
    if (hudKey !== lastChronoKey) {
      lastChronoKey = hudKey;
      const cardHtml = (label, segs, resting, isFut) => {
        if (!segs.length) {
          return `<button type="button" class="co-ch-card${isFut ? ' fut' : ''}" data-ch-bed="${esc(curSt.b.id)}"><span class="co-ch-info"><small>${esc(label)}</small><b>${resting ? 'Turnover / Rest' : 'Open ground'}</b><span>${resting ? 'Bed resetting between crops' : 'Ready to plant'}</span></span></button>`;
        }
        const first = segs[0];
        const url = thumbUrl(first.cropId, first.varietyId);
        const init = (first.crop || '?').trim().slice(0, 1).toUpperCase();
        const dark = lum(first.fill) > 0.21;
        const pic = url
          ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(first.fill || '#5b7f64')}" data-dark="${dark ? '1' : '0'}">`
          : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(first.fill || '#5b7f64')}">${esc(init)}</span>`;
        const crops = [...new Set(segs.map(s => s.crop))].join(' + ');
        const vars = segs.map(s => s.variety).filter(Boolean);
        const sub = [vars.length ? vars.slice(0, 2).join(' / ') : '', first.stage || ''].filter(Boolean).join(' · ') || 'In ground';
        return `<button type="button" class="co-ch-card${isFut ? ' fut' : ''}" data-ch-planting="${esc(first.plantingId)}" data-ch-bed="${esc(curSt.b.id)}"><span class="co-wk-thumb">${pic}</span><span class="co-ch-info"><small>${esc(label)}</small><b>${esc(crops)}</b><span>${esc(sub)}</span></span></button>`;
      };
      const jumps = states.map((st, idx) => `<button type="button" class="co-ch-jbtn${st.changed ? ' chg' : ''}${idx === activeIdx ? ' now' : ''}" data-ch-jump="${idx}" title="Jump curtain to Bed ${esc(st.b.n)}">${esc(st.b.n)}</button>`).join('');
      chronoHudEl.innerHTML = `<div class="co-ch-bed"><b>Bed ${esc(curSt.b.n)}</b><small>${esc(G.name)} · ${curSt.changed ? 'Changes' : 'Continues'}</small></div>${cardHtml(`Today · ${todayStr}`, curSt.b.fills, curSt.b.resting, false)}<span class="co-ch-arrow">→</span>${cardHtml(`Future · ${futStr} (+${chronoDays}d)`, curSt.fut.segs, curSt.fut.resting, true)}<div class="co-ch-jumps">${jumps}</div>`;
    }
    chronoHudEl.hidden = false;

    // 4. SVG right-side future overlay clipped cleanly at bladeX + luminous time blade!
    let futSvg = `<rect x="${G.box.l.toFixed(1)}" y="${G.box.t.toFixed(1)}" width="${G.box.w.toFixed(1)}" height="${G.box.h.toFixed(1)}" rx="6" fill="#e9ece8" stroke="#6f7a73" stroke-width="1.2"/>`;
    for (const { b, fut } of states) {
      const bx = b.box;
      if (!fut.segs.length && fut.resting) {
        futSvg += `<rect x="${bx.l.toFixed(1)}" y="${bx.t.toFixed(1)}" width="${bx.w.toFixed(1)}" height="${bx.h.toFixed(1)}" rx="2" fill="url(#coChHatch)" stroke="#6c7871" stroke-width="0.9"/>`;
      } else {
        futSvg += `<rect x="${bx.l.toFixed(1)}" y="${bx.t.toFixed(1)}" width="${bx.w.toFixed(1)}" height="${bx.h.toFixed(1)}" rx="2" fill="#ffffff" stroke="#6c7871" stroke-width="0.9"/>`;
      }
      for (const seg of fut.segs) {
        const sy = bx.t + seg.topFrac * bx.h, sh = Math.max(2, (seg.botFrac - seg.topFrac) * bx.h);
        const sx = bx.l + seg.x0 * bx.w, sw = Math.max(2, (seg.x1 - seg.x0) * bx.w);
        futSvg += `<rect x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" width="${sw.toFixed(1)}" height="${sh.toFixed(1)}" fill="${esc(seg.fill)}" fill-opacity="${seg.ripe ? '1' : '0.82'}" stroke="rgba(19,36,28,0.28)" stroke-width="0.6"/>`;
        if (seg.ripe && sw >= 10 && sh >= 18) {
          futSvg += `<circle cx="${(sx + sw / 2).toFixed(1)}" cy="${(sy + sh / 2).toFixed(1)}" r="3.2" fill="#f7d154" stroke="#13241c" stroke-width="0.8"/>`;
        }
      }
      futSvg += `<text class="co-bednum" x="${bx.cx.toFixed(1)}" y="${(bx.t - 5).toFixed(1)}">${esc(b.n)}</text>`;
    }
    const clipW = Math.max(0, G.box.r - bladeX + 8);
    const defs = `<defs><clipPath id="coChronoClip"><rect x="${bladeX.toFixed(1)}" y="${(G.box.t - 6).toFixed(1)}" width="${clipW.toFixed(1)}" height="${(G.box.h + 12).toFixed(1)}"/></clipPath><pattern id="coChHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#f4f6f4"/><line x1="0" y1="0" x2="0" y2="8" stroke="#9ea8a2" stroke-width="2.5"/></pattern></defs>`;
    const blade = `<line x1="${bladeX.toFixed(1)}" y1="${(G.box.t - 10).toFixed(1)}" x2="${bladeX.toFixed(1)}" y2="${(G.box.b + 10).toFixed(1)}" stroke="#ffffff" stroke-width="5" stroke-opacity="0.85"/><line x1="${bladeX.toFixed(1)}" y1="${(G.box.t - 10).toFixed(1)}" x2="${bladeX.toFixed(1)}" y2="${(G.box.b + 10).toFixed(1)}" stroke="#c84010" stroke-width="2.2"/>`;
    const activeRing = `<rect class="co-hot-ring" x="${(curSt.b.box.l - 1.5).toFixed(1)}" y="${(curSt.b.box.t - 1.5).toFixed(1)}" width="${(curSt.b.box.w + 3).toFixed(1)}" height="${(curSt.b.box.h + 3).toFixed(1)}" rx="3"/>`;
    return `${defs}<g clip-path="url(#coChronoClip)">${futSvg}</g>${activeRing}${blade}`;
  }

  // ── IDEA 26 (APEX): Exploded 2.5D Translucent Botanical Glass Layers (Prism) ──
  function renderPrism(G, hot, W, Hh) {
    if (!G || G.beds.some(b => b.cells)) {
      prismEl.hidden = true;
      lastPrismKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) { prismEl.hidden = true; return ''; }

    if (prismGardenId !== String(G.g.id)) {
      prismGardenId = String(G.g.id);
      prismSoloGroup = null;
      prismHotGroup = null;
    }

    // Group active plantings by agronomic colorGroup, keeping 3–4 crisp sparse glass strata
    const rawMap = new Map();
    for (const b of ordered) {
      for (const f of b.fills) {
        const gid = f.groupId || 'other';
        if (!rawMap.has(gid)) rawMap.set(gid, { id: gid, name: f.groupName || 'Other crops', color: f.groupColor || f.fill || '#5b7f64', beds: new Map(), fills: [] });
        const grp = rawMap.get(gid);
        grp.beds.set(b.id, b);
        grp.fills.push({ b, f });
      }
    }
    const sortedGroups = [...rawMap.values()].sort((a, b) => b.beds.size - a.beds.size || a.name.localeCompare(b.name));
    if (!sortedGroups.length) { prismEl.hidden = true; return ''; }

    const layers = [];
    if (sortedGroups.length <= 4) {
      for (const g of sortedGroups) layers.push({ id: g.id, name: g.name, color: g.color, memberIds: new Set([g.id]), beds: g.beds, fills: g.fills });
    } else {
      for (const g of sortedGroups.slice(0, 3)) layers.push({ id: g.id, name: g.name, color: g.color, memberIds: new Set([g.id]), beds: g.beds, fills: g.fills });
      const rest = sortedGroups.slice(3);
      const merged = { id: 'mixed', name: rest.slice(0, 3).map(x => x.name.split(' ')[0]).join(' · '), color: rest[0].color, memberIds: new Set(rest.map(x => x.id)), beds: new Map(), fills: [] };
      for (const r of rest) {
        for (const [bid, b] of r.beds) merged.beds.set(bid, b);
        merged.fills.push(...r.fills);
      }
      layers.push(merged);
    }

    // SOLO ON MAP MODE: project ONLY the selected crop-group stratum directly onto the real aerial photo with collision-free 0° horizontal labels!
    const soloLayer = prismSoloGroup ? layers.find(l => l.id === prismSoloGroup) : null;
    if (soloLayer) {
      const soloKey = `solo|${prismGardenId}|${soloLayer.id}`;
      if (soloKey !== lastPrismKey) {
        lastPrismKey = soloKey;
        prismEl.innerHTML = `<div class="co-pr-head"><i class="co-idx-sw" style="background:${esc(soloLayer.color)}"></i><b>${esc(G.name)} · ${esc(soloLayer.name)}</b><small>${soloLayer.beds.size} ${soloLayer.beds.size === 1 ? 'bed' : 'beds'} soloed on photo</small><button type="button" class="co-pr-back" data-pr-back="1">All Layers</button></div>`;
      }
      prismEl.hidden = false;
      const activeBoxes = soloLayer.fills.map(x => x.f.box);
      const cutouts = activeBoxes.map(bx => `<rect x="${(bx.l - 2).toFixed(1)}" y="${(bx.t - 2).toFixed(1)}" width="${(bx.w + 4).toFixed(1)}" height="${(bx.h + 4).toFixed(1)}" rx="3" fill="#000000"/>`).join('');
      let svg = `<defs><mask id="coPrMask"><rect x="0" y="0" width="${W}" height="${Hh}" fill="#ffffff"/>${cutouts}</mask></defs><rect class="co-spot-veil" x="0" y="0" width="${W}" height="${Hh}" mask="url(#coPrMask)"/>`;
      const placed = [];
      for (const { f } of soloLayer.fills) {
        const lbl = f.variety ? `${f.crop} · ${f.variety}` : f.crop;
        const pw = Math.ceil(width(lbl, 'co-pill-text') + 24), ph = 20;
        const tries = [[0, 0], [0, -24], [0, 24], [pw * 0.55, 0], [-pw * 0.55, 0], [0, -48], [0, 48]];
        let box = null;
        for (const [dx, dy] of tries) {
          const px = Math.max(10, Math.min(W - pw - 10, f.box.cx - pw / 2 + dx));
          const py = Math.max(104, Math.min(Hh - ph - 74, f.box.cy - ph / 2 + dy));
          const cand = { l: px, t: py, r: px + pw, b: py + ph };
          if (!placed.some(p => hit(cand, p, 4))) { box = cand; break; }
        }
        if (!box) continue;
        placed.push(box);
        svg += `<rect class="co-hot-ring" x="${(f.box.l - 1).toFixed(1)}" y="${(f.box.t - 1).toFixed(1)}" width="${(f.box.w + 2).toFixed(1)}" height="${(f.box.h + 2).toFixed(1)}" rx="2"/><rect class="co-pill-box" x="${box.l.toFixed(1)}" y="${box.t.toFixed(1)}" width="${pw}" height="${ph}" rx="6"/><circle cx="${(box.l + 9).toFixed(1)}" cy="${(box.t + ph / 2).toFixed(1)}" r="3.6" fill="${esc(f.fill)}"/><text class="co-pill-text" x="${(box.l + 17).toFixed(1)}" y="${(box.t + ph / 2).toFixed(1)}">${esc(lbl)}</text>`;
      }
      return svg;
    }

    // EXPLODED GLASS STACK MODE: vertically aligned translucent botanical acetate plates!
    const stackKey = `stack|${prismGardenId}|${layers.map(l => l.id + ':' + l.beds.size).join(',')}`;
    if (stackKey !== lastPrismKey) {
      lastPrismKey = stackKey;
      const sheetsHtml = layers.map(lay => {
        const colsHtml = ordered.map(b => {
          const mine = b.fills.filter(f => lay.memberIds.has(f.groupId || 'other'));
          const isOn = mine.length > 0;
          const segsHtml = isOn
            ? bedSegments(b).map(seg => {
              const belongs = !seg.empty && lay.memberIds.has(seg.groupId || 'other');
              const grow = Math.max(12, Math.round(seg.frac * 100));
              if (!belongs) return `<span class="co-pr-seg" style="flex-grow:${grow};background:transparent"></span>`;
              return `<button type="button" class="co-pr-seg" style="flex-grow:${grow};background:${esc(seg.fill)}" data-pr-planting="${esc(seg.plantingId)}" data-pr-bed="${esc(b.id)}" title="${esc(seg.crop + (seg.variety ? ' · ' + seg.variety : ''))}"></button>`;
            }).join('')
            : '';
          return `<div class="co-pr-col${isOn ? ' on' : ''}"><span class="co-pr-num">${esc(b.n)}</span><div class="co-pr-slot">${segsHtml}</div></div>`;
        }).join('');

        // Build clean horizontal floating labels placed directly over the open sparse glass of this layer!
        const nCols = ordered.length;
        const groupedRuns = [];
        ordered.forEach((b, idx) => {
          const mine = b.fills.filter(f => lay.memberIds.has(f.groupId || 'other'));
          if (!mine.length) return;
          const first = mine[0];
          const prev = groupedRuns[groupedRuns.length - 1];
          if (prev && prev.crop === first.crop && prev.endIdx === idx - 1) {
            prev.endIdx = idx;
            for (const m of mine) if (m.variety) prev.vars.add(m.variety);
          } else {
            groupedRuns.push({ startIdx: idx, endIdx: idx, crop: first.crop, fill: first.fill, plantingId: first.plantingId, bedId: b.id, vars: new Set(mine.map(m => m.variety).filter(Boolean)) });
          }
        });
        const labelsHtml = groupedRuns.map((run, rIdx) => {
          const midPct = (((run.startIdx + run.endIdx + 1) / 2) / nCols) * 100;
          const clampedPct = Math.max(12, Math.min(88, midPct));
          const topPct = groupedRuns.length === 1 ? 50 : (rIdx % 2 === 0 ? 28 : 74);
          const vList = [...run.vars];
          const varStr = vList.length === 1 ? vList[0] : vList.length > 1 ? `${vList[0]} +${vList.length - 1}` : '';
          const bRange = run.startIdx === run.endIdx ? `B${ordered[run.startIdx].n}` : `B${ordered[run.startIdx].n}–${ordered[run.endIdx].n}`;
          return `<button type="button" class="co-pr-tag" style="left:${clampedPct.toFixed(1)}%;top:${topPct}%;transform:translate(-50%,-50%)" data-pr-planting="${esc(run.plantingId)}" data-pr-bed="${esc(run.bedId)}"><i style="background:${esc(run.fill)}"></i><b>${esc(run.crop)}</b><span>${esc(varStr ? `${varStr} · ${bRange}` : bRange)}</span></button>`;
        }).join('');

        const bedNums = [...lay.beds.values()].map(x => x.n).sort((a, b) => (Number(a) || 0) - (Number(b) || 0) || a.localeCompare(b)).join(', ');
        return `<section class="co-pr-sheet" data-pr-group="${esc(lay.id)}"><div class="co-pr-meta"><div class="co-pr-title"><span class="co-pr-sw" style="background:${esc(lay.color)}"></span><div><b>${esc(lay.name)}</b><small>${lay.beds.size} ${lay.beds.size === 1 ? 'bed' : 'beds'} · Beds ${esc(bedNums)}</small></div></div><button type="button" class="co-pr-solo" data-pr-solo="${esc(lay.id)}">Solo on Map →</button></div><div class="co-pr-beds">${colsHtml}<div class="co-pr-labels">${labelsHtml}</div></div></section>`;
      }).join('');

      prismEl.innerHTML = `<div class="co-pr-head"><b>${esc(G.name)}</b><small>${layers.length} Exploded Botanical Glass Strata · aligned beds 1–${ordered.length} · hover to focus</small></div><div class="co-pr-stack">${sheetsHtml}</div>`;
    }

    const focusGrp = prismHotGroup || (hot && hot.f && hot.f.groupId) || null;
    for (const sh of prismEl.querySelectorAll('.co-pr-sheet')) {
      const gid = sh.dataset.prGroup;
      sh.classList.toggle('hot', !!focusGrp && gid === focusGrp);
      sh.classList.toggle('dim', !!focusGrp && gid !== focusGrp);
    }
    prismEl.hidden = false;
    return '';
  }

  // Lighten (+delta) or darken (-delta) a 6-digit hex color for 3D isometric shading
  function tintHex(hex, delta) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return hex || '#7b997a';
    const n = parseInt(m[1], 16);
    const ch = shift => {
      const v = (n >> shift) & 255;
      const out = delta >= 0 ? Math.round(v + (255 - v) * delta) : Math.round(v * (1 + delta));
      return Math.max(0, Math.min(255, out)).toString(16).padStart(2, '0');
    };
    return '#' + ch(16) + ch(8) + ch(0);
  }

  // ── IDEA 27 (NOVA): True 3D Isometric Extruded Raised-Bed Sculpture + Euclidean Dual Facades (Axon) ──
  function renderAxon(G, hot) {
    if (!G || G.beds.some(b => b.cells)) {
      axonEl.hidden = true;
      lastAxonKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) { axonEl.hidden = true; return ''; }

    axonGardenId = String(G.g.id);
    const activeBedId = axonHotBedId || (hot && hot.b ? hot.b.id : null);
    const key = `${axonGardenId}|${ordered.map(b => b.id + ':' + b.fills.map(f => f.plantingId + f.stage).join('.')).join(',')}`;

    if (key !== lastAxonKey) {
      lastAxonKey = key;
      const n = ordered.length;
      const VW = 920, VH = 440;
      const cx = 460, cy = 236;
      const pitch = Math.min(24, Math.max(13, 248 / Math.max(4, n)));
      const bedW = pitch * 0.72;
      const bedL = 196;
      const cos30 = 0.866, sin30 = 0.50;
      const iso = (u, v, z) => ({
        x: cx + u * cos30 - v * cos30,
        y: cy + u * sin30 + v * sin30 - z
      });
      const pts = arr => arr.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      const box3d = (u0, u1, v0, v1, z0, z1, col, ripe) => {
        const t0 = iso(u0, v0, z1), t1 = iso(u1, v0, z1), t2 = iso(u1, v1, z1), t3 = iso(u0, v1, z1);
        const b1 = iso(u1, v0, z0), b2 = iso(u1, v1, z0), b3 = iso(u0, v1, z0);
        const topCol = tintHex(col, 0.14), leftCol = tintHex(col, -0.18), rightCol = tintHex(col, -0.32);
        const rim = ripe ? ' stroke="#f7d154" stroke-width="1.4"' : ' stroke="rgba(19,36,28,0.28)" stroke-width="0.65"';
        return `<polygon points="${pts([t3, t2, b2, b3])}" fill="${leftCol}" stroke="rgba(19,36,28,0.22)" stroke-width="0.5"/><polygon points="${pts([t2, t1, b1, b2])}" fill="${rightCol}" stroke="rgba(19,36,28,0.22)" stroke-width="0.5"/><polygon points="${pts([t0, t1, t2, t3])}" fill="${topCol}"${rim}/>`;
      };

      const statureOf = seg => {
        const k = botanicalKind(seg.crop, seg.groupId);
        const base = k === 'flower' ? 40 : k === 'legume' || k === 'nightshade' || k === 'allium' ? 32 : k === 'brassica' || k === 'root' ? 24 : 18;
        const grow = 0.48 + 0.52 * (Math.max(12, seg.stagePct || 65) / 100);
        return Math.round(base * grow);
      };

      // Ground plinth underneath the whole garden
      const uMin = -(n * pitch) / 2 - 12, uMax = (n * pitch) / 2 + 12;
      const vMin = -bedL / 2 - 12, vMax = bedL / 2 + 12;
      let plinthSvg = `<polygon points="${pts([iso(uMin, vMin, -6), iso(uMax, vMin, -6), iso(uMax, vMax, -6), iso(uMin, vMax, -6)])}" fill="rgba(19,36,28,0.08)"/>`;
      plinthSvg += box3d(uMin, uMax, vMin, vMax, -4, 0, '#d8dfd4', false);

      // Draw beds back-to-front (Bed 1 -> Bed N) so 3D painter's occlusion is exact!
      let bedsSvg = '';
      const rightLabels = [], leftLabels = [];

      ordered.forEach((b, idx) => {
        const uC = (idx - (n - 1) / 2) * pitch;
        const u0 = uC - bedW / 2, u1 = uC + bedW / 2;
        const segs = bedSegments(b);
        let bedInner = box3d(u0, u1, -bedL / 2, bedL / 2, 0, 7, '#7c5f43', false);
        let cursor = -bedL / 2 + 2;
        const usableL = bedL - 4;
        for (const seg of segs) {
          const len = Math.max(8, seg.frac * usableL);
          const s0 = cursor, s1 = Math.min(bedL / 2 - 2, cursor + len - 2);
          cursor += len;
          if (seg.empty) {
            bedInner += box3d(u0 + 1.2, u1 - 1.2, s0, s1, 7, 9, b.resting ? '#9aa39d' : '#5f5040', false);
          } else {
            const h = statureOf(seg);
            bedInner += `<g data-ax-planting="${esc(seg.plantingId)}">${box3d(u0 + 1.2, u1 - 1.2, s0, s1, 7, 7 + h, seg.fill || '#6f9b63', seg.stagePick)}</g>`;
          }
        }
        const numPt = iso(uC, bedL / 2 + 10, 0);
        bedInner += `<text class="co-ax-lbl-num" x="${numPt.x.toFixed(1)}" y="${numPt.y.toFixed(1)}" text-anchor="middle">${esc(b.n)}</text>`;
        bedsSvg += `<g class="co-ax-bed" data-ax-bed="${esc(b.id)}">${bedInner}</g>`;

        // Euclidean dual-facade anchors: North/primary projects RIGHT, South split half projects LEFT!
        const nonEmpty = segs.filter(s => !s.empty);
        const primary = nonEmpty[0] || segs[0];
        const rAnchor = iso(uC, -bedL / 2, primary && !primary.empty ? 7 + statureOf(primary) : 8);
        rightLabels.push({ b, seg: primary, anchor: rAnchor, half: nonEmpty.length > 1 ? 'N' : '' });
        if (nonEmpty.length > 1) {
          const second = nonEmpty[nonEmpty.length - 1];
          const lAnchor = iso(uC, bedL / 2, 7 + statureOf(second));
          leftLabels.push({ b, seg: second, anchor: lAnchor, half: 'S' });
        }
      });

      // Right staircase (all beds' North/primary — strictly monotonic Y, guaranteed zero overlap!)
      const cardH = 21;
      const rStep = Math.min(28, (VH - 48) / Math.max(1, rightLabels.length));
      const rStart = Math.max(24, (VH - rightLabels.length * rStep) / 2 + rStep / 2);
      const rX = 688;
      let leadersSvg = '', cardsSvg = '';

      rightLabels.forEach((it, idx) => {
        const ly = rStart + idx * rStep;
        const col = it.seg && !it.seg.empty ? (it.seg.fill || '#6f9b63') : '#9aa39d';
        const cropTxt = it.seg ? it.seg.crop : 'Open';
        const rawVar = it.seg && it.seg.variety ? it.seg.variety : (it.seg && it.seg.stage ? it.seg.stage : '');
        const varTxt = rawVar && rawVar !== cropTxt ? rawVar : '';
        const elbowX = Math.max(it.anchor.x + 14, rX - 24);
        leadersSvg += `<polyline points="${it.anchor.x.toFixed(1)},${it.anchor.y.toFixed(1)} ${elbowX.toFixed(1)},${ly.toFixed(1)} ${rX},${ly.toFixed(1)}" fill="none" stroke="${esc(col)}" stroke-width="1.2" stroke-opacity="0.72"/><circle cx="${it.anchor.x.toFixed(1)}" cy="${it.anchor.y.toFixed(1)}" r="2.6" fill="${esc(col)}" stroke="#ffffff" stroke-width="0.9"/>`;
        const tagW = 214;
        const bTxt = `${it.b.n}${it.half}`;
        cardsSvg += `<g class="co-ax-lbl" data-ax-bed="${esc(it.b.id)}" data-ax-planting="${esc(it.seg ? it.seg.plantingId : '')}"><rect class="co-ax-lbl-bg" x="${rX}" y="${(ly - cardH / 2).toFixed(1)}" width="${tagW}" height="${cardH}" rx="6"/><circle cx="${rX + 11}" cy="${ly.toFixed(1)}" r="4" fill="${esc(col)}"/><text class="co-ax-lbl-num" x="${rX + 20}" y="${ly.toFixed(1)}">${esc(bTxt)}</text><text class="co-ax-lbl-crop" x="${rX + 42}" y="${ly.toFixed(1)}">${esc(cropTxt)}</text>${varTxt ? `<text class="co-ax-lbl-var" x="${rX + 112}" y="${ly.toFixed(1)}">${esc(varTxt.slice(0, 14))}</text>` : ''}</g>`;
      });

      // Left staircase (South split halves!)
      const lStep = Math.min(30, (VH - 80) / Math.max(1, leftLabels.length));
      const lStart = Math.max(60, (VH - leftLabels.length * lStep) / 2 + lStep / 2);
      const lRightX = 224, lTagW = 208;
      leftLabels.forEach((it, idx) => {
        const ly = lStart + idx * lStep;
        const col = it.seg.fill || '#6f9b63';
        const elbowX = Math.min(it.anchor.x - 14, lRightX + 24);
        leadersSvg += `<polyline points="${it.anchor.x.toFixed(1)},${it.anchor.y.toFixed(1)} ${elbowX.toFixed(1)},${ly.toFixed(1)} ${lRightX},${ly.toFixed(1)}" fill="none" stroke="${esc(col)}" stroke-width="1.2" stroke-opacity="0.72"/><circle cx="${it.anchor.x.toFixed(1)}" cy="${it.anchor.y.toFixed(1)}" r="2.6" fill="${esc(col)}" stroke="#ffffff" stroke-width="0.9"/>`;
        const lx = lRightX - lTagW;
        cardsSvg += `<g class="co-ax-lbl" data-ax-bed="${esc(it.b.id)}" data-ax-planting="${esc(it.seg.plantingId)}"><rect class="co-ax-lbl-bg" x="${lx}" y="${(ly - cardH / 2).toFixed(1)}" width="${lTagW}" height="${cardH}" rx="6"/><circle cx="${lx + 11}" cy="${ly.toFixed(1)}" r="4" fill="${esc(col)}"/><text class="co-ax-lbl-num" x="${lx + 20}" y="${ly.toFixed(1)}">${esc(it.b.n + 'S')}</text><text class="co-ax-lbl-crop" x="${lx + 42}" y="${ly.toFixed(1)}">${esc(it.seg.crop)}</text><text class="co-ax-lbl-var" x="${lx + 108}" y="${ly.toFixed(1)}">${esc((it.seg.variety || it.seg.stage || '').slice(0, 14))}</text></g>`;
      });

      const legendL = leftLabels.length ? '<text class="co-ax-lbl-num" x="120" y="24" text-anchor="middle">SOUTH SPLIT HALVES</text>' : '';
      const legendR = '<text class="co-ax-lbl-num" x="795" y="16" text-anchor="middle">NORTH / FULL BEDS (1–' + esc(ordered[n - 1].n) + ')</text>';
      axonEl.innerHTML = `<div class="co-ax-stage"><div class="co-ax-head"><b>${esc(G.name)} · 3D Isometric Elevation</b><small>Height = maturity & stature · golden rim = Pick Now · click any block to inspect</small></div><svg class="co-ax-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet">${plinthSvg}${bedsSvg}${leadersSvg}${cardsSvg}${legendL}${legendR}</svg></div>`;
    }

    for (const el of axonEl.querySelectorAll('.co-ax-bed')) {
      el.classList.toggle('dim', !!activeBedId && el.dataset.axBed !== activeBedId);
    }
    for (const el of axonEl.querySelectorAll('.co-ax-lbl')) {
      el.classList.toggle('hot', !!activeBedId && el.dataset.axBed === activeBedId);
    }
    axonEl.hidden = false;
    return '';
  }

  // ── IDEA 28 (NOVA): 360° Swiss Survey Compass Bezel Ring around untouched Aerial Garden (Halo) ──
  function renderHalo(G, hot, obstacles, W, Hh) {
    if (!G || G.beds.some(b => b.cells)) return '';
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) return '';

    const cx = G.box.cx, cy = G.box.cy;
    const diag = Math.hypot(G.box.w, G.box.h) / 2;
    const R = Math.min(Math.min(W * 0.34, Hh * 0.44), Math.max(diag + 18, 130));
    const hotId = haloHotBedId || (hot && hot.b ? hot.b.id : null);

    // 1. Compass bezel circles + 36 surveyor ticks + cardinal badges (N E S W)
    let ticks = '';
    for (let deg = 0; deg < 360; deg += 10) {
      const a = (deg * Math.PI) / 180;
      const major = deg % 90 === 0, med = deg % 30 === 0;
      const r0 = R - (major ? 9 : med ? 6 : 3.5), r1 = R;
      ticks += `<line x1="${(cx + Math.cos(a) * r0).toFixed(1)}" y1="${(cy + Math.sin(a) * r0).toFixed(1)}" x2="${(cx + Math.cos(a) * r1).toFixed(1)}" y2="${(cy + Math.sin(a) * r1).toFixed(1)}" stroke="rgba(255,255,255,${major ? '0.95' : '0.55'})" stroke-width="${major ? 1.8 : 1}"/>`;
    }
    let bezel = `<circle class="co-halo-ring" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${R.toFixed(1)}"/><circle class="co-halo-ring-in" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(R - 8).toFixed(1)}"/>${ticks}`;
    const cardinals = [['N', 0, -R - 12], ['S', 0, R + 12]];
    for (const [ch, dx, dy] of cardinals) {
      const px = cx + dx, py = cy + dy;
      if (px > 12 && px < W - 12 && py > 12 && py < Hh - 12) {
        bezel += `<text class="co-halo-card" x="${px.toFixed(1)}" y="${py.toFixed(1)}">${ch}</text>`;
      }
    }

    // 2. Build Left-Semicircle (Beds 1..mid) & Right-Semicircle (Beds mid+1..N) tag items — zero crossing, wide open meadow!
    const mid = Math.ceil(ordered.length / 2);
    const leftItems = [], rightItems = [];
    ordered.forEach((b, idx) => {
      const segs = bedSegments(b).filter(s => !s.empty);
      const listSide = idx < mid ? leftItems : rightItems;
      if (!segs.length) {
        listSide.push({ b, seg: null, ax: b.box.cx, ay: b.box.cy, half: '' });
      } else if (segs.length === 1) {
        listSide.push({ b, seg: segs[0], ax: b.box.cx, ay: b.box.cy, half: '' });
      } else {
        listSide.push({ b, seg: segs[0], ax: b.box.cx, ay: b.box.t + b.box.h * 0.25, half: up ? 'N' : 'W' });
        listSide.push({ b, seg: segs[segs.length - 1], ax: b.box.cx, ay: b.box.t + b.box.h * 0.75, half: up ? 'S' : 'E' });
      }
    });

    const swObs = obstacles.find(o => o.l < 30 && o.t > 36 && o.t < 70);
    const minLeftY = swObs ? Math.max(66, swObs.b + 14) : 66;
    const minRightY = 66;
    const maxY = Hh - 84;

    let threadsSvg = '', tagsSvg = '';
    const placeArc = (items, side, yMin) => {
      if (!items.length) return;
      const isLeft = side === 'left';
      // Sort naturally top-to-bottom by anchor Y then bed order so threads NEVER cross!
      const sorted = [...items].sort((a, b) => a.ay - b.ay || (isLeft ? a.ax - b.ax : b.ax - a.ax));
      const n = sorted.length;
      const span = Math.max(60, maxY - yMin);
      const step = Math.min(27, span / Math.max(1, n));
      const startY = yMin + Math.max(0, (span - (n - 1) * step) / 2);

      sorted.forEach((it, i) => {
        const ty = startY + i * step;
        const dy = Math.max(-R * 0.94, Math.min(R * 0.94, ty - cy));
        const dx = Math.sqrt(Math.max(0, R * R - dy * dy));
        const ringX = cx + (isLeft ? -dx : dx);
        const ringY = cy + dy;
        const isHot = it.b.id === hotId;
        const col = it.seg ? (it.seg.fill || '#5b7f64') : '#8d9690';
        const bLbl = `${it.b.n}${it.half}`;
        const crop = it.seg ? it.seg.crop : (it.b.resting ? 'Turnover' : 'Open');
        const sub = it.seg && it.seg.variety ? it.seg.variety : '';
        const mainStr = `${bLbl} · ${crop}`;
        const mainW = width(mainStr, 'co-pill-text');
        const tw = Math.ceil(mainW + (sub ? width(sub, 'co-flag-text') + 10 : 0) + 24);
        const th = 20;
        const tx = isLeft ? Math.max(8, ringX - 12 - tw) : Math.min(W - tw - 8, ringX + 12);
        const edgeX = isLeft ? tx + tw : tx;

        threadsSvg += `<path class="co-halo-thread${isHot ? ' hot' : ''}" d="M${it.ax.toFixed(1)} ${it.ay.toFixed(1)}Q${((it.ax + ringX) / 2).toFixed(1)} ${ringY.toFixed(1)} ${ringX.toFixed(1)} ${ringY.toFixed(1)}L${edgeX.toFixed(1)} ${ty.toFixed(1)}"/><circle cx="${ringX.toFixed(1)}" cy="${ringY.toFixed(1)}" r="${isHot ? 4 : 3}" fill="${esc(col)}" stroke="#ffffff" stroke-width="1"/>`;
        tagsSvg += `<g class="co-halo-tag${isHot ? ' hot' : ''}" data-halo-bed="${esc(it.b.id)}" data-halo-planting="${esc(it.seg ? it.seg.plantingId : '')}"><rect class="co-halo-tag-bg" x="${tx.toFixed(1)}" y="${(ty - th / 2).toFixed(1)}" width="${tw}" height="${th}" rx="10"/><circle cx="${(tx + 9).toFixed(1)}" cy="${ty.toFixed(1)}" r="3.6" fill="${esc(col)}"/><text class="co-halo-tag-txt" x="${(tx + 17).toFixed(1)}" y="${ty.toFixed(1)}">${esc(mainStr)}</text>${sub ? `<text class="co-halo-tag-sub" x="${(tx + 24 + mainW).toFixed(1)}" y="${ty.toFixed(1)}">${esc(sub)}</text>` : ''}</g>`;
      });
    };

    placeArc(leftItems, 'left', minLeftY);
    placeArc(rightItems, 'right', minRightY);
    return bezel + threadsSvg + tagsSvg;
  }

  // ── IDEA 29 (NOVA): Architectural Above-Ground & Underground Botanical Soil Cross-Section (Profile) ──
  function elevationPlantSvg(kind, cx, soilY, fill, ripe, pct) {
    const col = fill || '#6ea162', x = cx.toFixed(1), sy = soilY.toFixed(1);
    const s = 0.55 + 0.45 * (Math.max(15, pct || 68) / 100);
    let above = '', below = '';
    const glow = ripe ? `<circle cx="${x}" cy="${(soilY - 26 * s).toFixed(1)}" r="${(14 * s).toFixed(1)}" fill="#f7d154" fill-opacity="0.24"/>` : '';

    if (kind === 'root') {
      // Feathery carrot frond plumes above + deep vivid orange taproots plunging into subsoil!
      for (const dx of [-8, 0, 8]) {
        const bx = cx + dx;
        above += `<path d="M${bx.toFixed(1)} ${sy}Q${(bx + dx * 0.7).toFixed(1)} ${(soilY - 18 * s).toFixed(1)} ${(bx + dx * 1.4).toFixed(1)} ${(soilY - 26 * s).toFixed(1)}M${bx.toFixed(1)} ${sy}L${(bx + dx * 0.3).toFixed(1)} ${(soilY - 30 * s).toFixed(1)}" fill="none" stroke="#5b9b49" stroke-width="1.6" stroke-linecap="round"/>`;
        below += `<polygon points="${(bx - 3.6).toFixed(1)},${(soilY + 1).toFixed(1)} ${(bx + 3.6).toFixed(1)},${(soilY + 1).toFixed(1)} ${bx.toFixed(1)},${(soilY + 34 * s).toFixed(1)}" fill="#df7b36" stroke="#994b16" stroke-width="0.6"/>`;
      }
    } else if (kind === 'beet') {
      for (const dx of [-7, 7]) {
        const bx = cx + dx;
        above += `<path d="M${bx.toFixed(1)} ${sy}Q${(bx - 6).toFixed(1)} ${(soilY - 18 * s).toFixed(1)} ${(bx - 9).toFixed(1)} ${(soilY - 26 * s).toFixed(1)}M${bx.toFixed(1)} ${sy}Q${(bx + 6).toFixed(1)} ${(soilY - 18 * s).toFixed(1)} ${(bx + 9).toFixed(1)} ${(soilY - 26 * s).toFixed(1)}" fill="none" stroke="#4f8b46" stroke-width="2.4" stroke-linecap="round"/>`;
        below += `<circle cx="${bx.toFixed(1)}" cy="${(soilY + 9).toFixed(1)}" r="${(6.5 * s).toFixed(1)}" fill="${esc(col)}" stroke="#5c1b2c" stroke-width="0.7"/><line x1="${bx.toFixed(1)}" y1="${(soilY + 15).toFixed(1)}" x2="${bx.toFixed(1)}" y2="${(soilY + 28 * s).toFixed(1)}" stroke="#d9c6a8" stroke-width="0.9"/>`;
      }
    } else if (kind === 'allium') {
      // Tall upright scallion spears + crisp white bulbs & white root whiskers below!
      for (const dx of [-9, -3, 3, 9]) {
        const bx = cx + dx;
        above += `<path d="M${bx.toFixed(1)} ${sy}Q${(bx + dx * 0.2).toFixed(1)} ${(soilY - 24 * s).toFixed(1)} ${(bx + dx * 0.45).toFixed(1)} ${(soilY - 40 * s).toFixed(1)}" fill="none" stroke="#5aa15c" stroke-width="2.2" stroke-linecap="round"/>`;
        below += `<ellipse cx="${bx.toFixed(1)}" cy="${(soilY + 9).toFixed(1)}" rx="2.8" ry="6.5" fill="#f5f8f2" stroke="#b5c2b2" stroke-width="0.6"/><path d="M${bx.toFixed(1)} ${(soilY + 15).toFixed(1)}L${(bx - 3).toFixed(1)} ${(soilY + 27).toFixed(1)}M${bx.toFixed(1)} ${(soilY + 15).toFixed(1)}L${(bx + 3).toFixed(1)} ${(soilY + 27).toFixed(1)}" stroke="#e3d8c5" stroke-width="0.8"/>`;
      }
    } else if (kind === 'flower') {
      // Tall blooming Zinnia / cut-flower stems rising proudly into the sky!
      for (const [dx, h] of [[-10, 36], [0, 48], [10, 39]]) {
        const bx = cx + dx, ty = soilY - h * s;
        above += `<line x1="${bx.toFixed(1)}" y1="${sy}" x2="${bx.toFixed(1)}" y2="${ty.toFixed(1)}" stroke="#4a7c45" stroke-width="2"/><ellipse cx="${(bx - 4).toFixed(1)}" cy="${(soilY - h * s * 0.45).toFixed(1)}" rx="4.5" ry="2.2" transform="rotate(-25 ${(bx - 4).toFixed(1)} ${(soilY - h * s * 0.45).toFixed(1)})" fill="#5e9452"/><circle cx="${bx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(7 * s).toFixed(1)}" fill="${esc(col)}" stroke="#ffffff" stroke-width="0.7"/><circle cx="${bx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${(2.6 * s).toFixed(1)}" fill="#f6c945"/>`;
      }
      below = `<path d="M${x} ${sy}Q${(cx - 8).toFixed(1)} ${(soilY + 14).toFixed(1)} ${(cx - 14).toFixed(1)} ${(soilY + 26).toFixed(1)}M${x} ${sy}L${x} ${(soilY + 29).toFixed(1)}M${x} ${sy}Q${(cx + 8).toFixed(1)} ${(soilY + 14).toFixed(1)} ${(cx + 14).toFixed(1)} ${(soilY + 26).toFixed(1)}" fill="none" stroke="#d8c7ab" stroke-width="1"/>`;
    } else if (kind === 'legume') {
      // Bushy bean mound with dangling green pods + nitrogen-nodule root web below!
      above = `<ellipse cx="${x}" cy="${(soilY - 14 * s).toFixed(1)}" rx="${(16 * s).toFixed(1)}" ry="${(13 * s).toFixed(1)}" fill="${esc(col)}" stroke="#22442d" stroke-width="0.8"/><path d="M${(cx - 7).toFixed(1)} ${(soilY - 12 * s).toFixed(1)}Q${(cx - 10).toFixed(1)} ${(soilY - 4 * s).toFixed(1)} ${(cx - 5).toFixed(1)} ${(soilY - 2 * s).toFixed(1)}M${(cx + 6).toFixed(1)} ${(soilY - 13 * s).toFixed(1)}Q${(cx + 9).toFixed(1)} ${(soilY - 5 * s).toFixed(1)} ${(cx + 4).toFixed(1)} ${(soilY - 2 * s).toFixed(1)}" fill="none" stroke="#d8f6be" stroke-width="1.8" stroke-linecap="round"/>`;
      below = `<path d="M${x} ${sy}Q${(cx - 9).toFixed(1)} ${(soilY + 12).toFixed(1)} ${(cx - 13).toFixed(1)} ${(soilY + 25).toFixed(1)}M${x} ${sy}Q${(cx + 9).toFixed(1)} ${(soilY + 12).toFixed(1)} ${(cx + 13).toFixed(1)} ${(soilY + 25).toFixed(1)}" fill="none" stroke="#dfd0b8" stroke-width="1"/><circle cx="${(cx - 7).toFixed(1)}" cy="${(soilY + 14).toFixed(1)}" r="1.8" fill="#f0d9a8"/><circle cx="${(cx + 8).toFixed(1)}" cy="${(soilY + 16).toFixed(1)}" r="1.8" fill="#f0d9a8"/>`;
    } else if (kind === 'brassica') {
      // Sculpted upright vase-rosette Pak Choi / Kale with pale crisp central stalks
      above = `<path d="M${x} ${sy}Q${(cx - 14 * s).toFixed(1)} ${(soilY - 12 * s).toFixed(1)} ${(cx - 13 * s).toFixed(1)} ${(soilY - 26 * s).toFixed(1)}Q${(cx - 4 * s).toFixed(1)} ${(soilY - 20 * s).toFixed(1)} ${x} ${sy}Z" fill="${esc(col)}" stroke="#ffffff" stroke-width="0.6"/><path d="M${x} ${sy}Q${(cx + 14 * s).toFixed(1)} ${(soilY - 12 * s).toFixed(1)} ${(cx + 13 * s).toFixed(1)} ${(soilY - 26 * s).toFixed(1)}Q${(cx + 4 * s).toFixed(1)} ${(soilY - 20 * s).toFixed(1)} ${x} ${sy}Z" fill="${esc(col)}" stroke="#ffffff" stroke-width="0.6"/><ellipse cx="${x}" cy="${(soilY - 16 * s).toFixed(1)}" rx="${(6.5 * s).toFixed(1)}" ry="${(14 * s).toFixed(1)}" fill="${tintHex(col, 0.14)}" stroke="#e4f0e2" stroke-width="0.8"/>`;
      below = `<path d="M${x} ${sy}L${x} ${(soilY + 26 * s).toFixed(1)}M${x} ${(soilY + 6).toFixed(1)}L${(cx - 10).toFixed(1)} ${(soilY + 20).toFixed(1)}M${x} ${(soilY + 6).toFixed(1)}L${(cx + 10).toFixed(1)} ${(soilY + 20).toFixed(1)}" fill="none" stroke="#dccbb0" stroke-width="1.1"/>`;
    } else {
      // Layered ruffled lettuce / spinach heads hugging the soil with fine shallow fibrous roots
      above = `<ellipse cx="${(cx - 8 * s).toFixed(1)}" cy="${(soilY - 9 * s).toFixed(1)}" rx="${(9 * s).toFixed(1)}" ry="${(8 * s).toFixed(1)}" fill="${tintHex(col, -0.08)}" stroke="rgba(19,36,28,0.28)" stroke-width="0.6"/><ellipse cx="${(cx + 8 * s).toFixed(1)}" cy="${(soilY - 9 * s).toFixed(1)}" rx="${(9 * s).toFixed(1)}" ry="${(8 * s).toFixed(1)}" fill="${tintHex(col, -0.08)}" stroke="rgba(19,36,28,0.28)" stroke-width="0.6"/><ellipse cx="${x}" cy="${(soilY - 12 * s).toFixed(1)}" rx="${(11 * s).toFixed(1)}" ry="${(10 * s).toFixed(1)}" fill="${esc(col)}" stroke="rgba(255,255,255,0.55)" stroke-width="0.7"/><ellipse cx="${x}" cy="${(soilY - 12 * s).toFixed(1)}" rx="${(4.5 * s).toFixed(1)}" ry="${(4.5 * s).toFixed(1)}" fill="#ecf6dd" fill-opacity="0.7"/>`;
      below = `<path d="M${x} ${sy}Q${(cx - 6).toFixed(1)} ${(soilY + 10).toFixed(1)} ${(cx - 11).toFixed(1)} ${(soilY + 18).toFixed(1)}M${x} ${sy}L${x} ${(soilY + 20).toFixed(1)}M${x} ${sy}Q${(cx + 6).toFixed(1)} ${(soilY + 10).toFixed(1)} ${(cx + 11).toFixed(1)} ${(soilY + 18).toFixed(1)}" fill="none" stroke="#dfd0b8" stroke-width="0.9"/>`;
    }
    return glow + below + above;
  }

  function renderProfile(G, hot, W, Hh) {
    if (!G || G.beds.some(b => b.cells)) {
      profileEl.hidden = true;
      lastProfileKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) { profileEl.hidden = true; return ''; }

    profileGardenId = String(G.g.id);
    const activeBedId = profileHotBedId || (hot && hot.b ? hot.b.id : null);
    const key = `${profileGardenId}|${profileNorth ? 'N' : 'S'}|${ordered.map(b => b.id + ':' + b.fills.map(f => f.plantingId + f.stage).join('.')).join(',')}`;

    if (key !== lastProfileKey) {
      lastProfileKey = key;
      const VW = 1000, VH = 186, soilY = 112;
      const padX = 24, colW = (VW - padX * 2) / ordered.length;
      const bg = `<defs><linearGradient id="coPfSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7faf5"/><stop offset="100%" stop-color="#ebf2e7"/></linearGradient><linearGradient id="coPfSoil" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6b543d"/><stop offset="45%" stop-color="#564331"/><stop offset="100%" stop-color="#413224"/></linearGradient></defs><rect x="0" y="0" width="${VW}" height="${soilY}" fill="url(#coPfSky)"/><rect x="0" y="${soilY}" width="${VW}" height="${VH - soilY}" fill="url(#coPfSoil)"/><line x1="0" y1="${soilY}" x2="${VW}" y2="${soilY}" stroke="#392b1e" stroke-width="2"/><text x="12" y="${soilY - 6}" font-size="9" font-family="var(--mono)" fill="#707d73" font-weight="700">CANOPY</text><text x="12" y="${soilY + 13}" font-size="9" font-family="var(--mono)" fill="#c9baa5" font-weight="700">ROOTS</text>`;

      let cols = '';
      ordered.forEach((b, idx) => {
        const x0 = padX + idx * colW, cx = x0 + colW / 2;
        const segs = bedSegments(b);
        const seg = profileNorth ? segs[0] : segs[segs.length - 1];
        const planted = seg && !seg.empty;
        const kind = planted ? botanicalKind(seg.crop, seg.groupId) : '';
        const plantSvg = planted
          ? elevationPlantSvg(kind, cx, soilY, seg.fill, seg.stagePick, seg.stagePct)
          : `<line x1="${(cx - 12).toFixed(1)}" y1="${soilY - 2}" x2="${(cx + 12).toFixed(1)}" y2="${soilY - 2}" stroke="#8f7a64" stroke-width="1.5" stroke-dasharray="3 3"/>`;

        const cropLbl = planted ? seg.crop : (b.resting ? 'Turnover' : 'Open');
        const varLbl = planted && seg.variety ? seg.variety : '';
        const stLbl = planted && seg.stage ? seg.stage : '';
        const lblY = idx % 2 === 0 ? 16 : 38;
        const stemLine = `<line x1="${cx.toFixed(1)}" y1="${lblY + 12}" x2="${cx.toFixed(1)}" y2="${soilY - 30}" stroke="rgba(19,36,28,0.16)" stroke-width="1" stroke-dasharray="2 2"/>`;
        const hi = `<rect class="co-pf-hi" x="${(x0 + 2).toFixed(1)}" y="4" width="${Math.max(4, colW - 4).toFixed(1)}" height="${VH - 8}" rx="6" fill="rgba(228,82,27,0.10)" stroke="#e4521b" stroke-width="1.5"/>`;
        const stagePill = stLbl
          ? `<rect x="${(cx - 24).toFixed(1)}" y="${(soilY + 38).toFixed(1)}" width="48" height="14" rx="7" fill="${seg.stagePick ? '#c84010' : 'rgba(255,255,255,0.20)'}"/><text x="${cx.toFixed(1)}" y="${(soilY + 45).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="9" font-family="var(--mono)" font-weight="700" fill="#ffffff">${esc(stLbl)}</text>`
          : '';
        cols += `<g class="co-pf-col" data-pf-bed="${esc(b.id)}" data-pf-planting="${esc(planted ? seg.plantingId : '')}">${hi}${stemLine}${plantSvg}<text x="${cx.toFixed(1)}" y="${lblY}" text-anchor="middle" font-size="11" font-family="var(--body)" font-weight="700" fill="#13241c">${esc(cropLbl)}</text>${varLbl ? `<text x="${cx.toFixed(1)}" y="${lblY + 12}" text-anchor="middle" font-size="9.5" font-family="var(--body)" fill="#55665c">${esc(varLbl.slice(0, 14))}</text>` : ''}${stagePill}<text x="${cx.toFixed(1)}" y="${VH - 7}" text-anchor="middle" font-size="10" font-family="var(--mono)" font-weight="700" fill="#e8dfd2">B${esc(b.n)}</text></g>`;
      });

      profileEl.innerHTML = `<div class="co-pf-head"><div><b>${esc(G.name)} · Soil &amp; Canopy Cross-Section</b> <small>Above-ground foliage + underground roots · click any bed</small></div><div class="co-pf-face"><button type="button" data-pf-face="S" aria-pressed="${!profileNorth}">South Face</button><button type="button" data-pf-face="N" aria-pressed="${profileNorth}">North Face</button></div></div><svg class="co-pf-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="none">${bg}${cols}</svg>`;
    }

    for (const col of profileEl.querySelectorAll('.co-pf-col')) {
      col.classList.toggle('hot', !!activeBedId && col.dataset.pfBed === activeBedId);
    }
    profileEl.hidden = false;

    // Delicate vertical surveyor plumb lines dropping from the real aerial beds down into the cross-section!
    const topOfPanel = Hh - 234;
    let svg = '';
    const padScreenX = 24;
    const screenSpan = Math.max(100, W - 20 - padScreenX * 2);
    ordered.forEach((b, idx) => {
      const isHot = b.id === activeBedId;
      const tx = 10 + padScreenX + ((idx + 0.5) / ordered.length) * screenSpan;
      const by = profileNorth ? b.box.t : b.box.b;
      if (isHot) {
        svg += `<rect class="co-hot-ring" x="${(b.box.l - 1.5).toFixed(1)}" y="${(b.box.t - 1.5).toFixed(1)}" width="${(b.box.w + 3).toFixed(1)}" height="${(b.box.h + 3).toFixed(1)}" rx="3"/>`;
      }
      if (topOfPanel > b.box.b - 6) {
        svg += `<path d="M${b.box.cx.toFixed(1)} ${by.toFixed(1)}C${b.box.cx.toFixed(1)} ${((by + topOfPanel) / 2).toFixed(1)} ${tx.toFixed(1)} ${((by + topOfPanel) / 2).toFixed(1)} ${tx.toFixed(1)} ${topOfPanel.toFixed(1)}" fill="none" stroke="${isHot ? '#e4521b' : 'rgba(255,255,255,0.42)'}" stroke-width="${isHot ? 2 : 1}" stroke-dasharray="${isHot ? '' : '3 3'}"/>`;
      }
    });
    return svg;
  }

  // Exact Bruls-Huizing-van Wijk Squarified Treemap for Quilt mode
  function squarify(items, x, y, w, h) {
    const out = [];
    const total = items.reduce((s, it) => s + it.val, 0);
    if (!total || w <= 1 || h <= 1) return out;
    const scaleA = (w * h) / total;
    const rem = items.map(it => ({ ...it, a: it.val * scaleA }));
    let rx = x, ry = y, rw = w, rh = h;
    const worst = (row, side) => {
      const s = row.reduce((acc, r) => acc + r.a, 0);
      const s2 = s * s, w2 = side * side;
      let mx = 0;
      for (const r of row) {
        const ratio = Math.max((w2 * r.a) / s2, s2 / (w2 * r.a));
        if (ratio > mx) mx = ratio;
      }
      return mx;
    };
    const layoutRow = row => {
      const s = row.reduce((acc, r) => acc + r.a, 0);
      if (rw >= rh) {
        const colW = s / rh;
        let cy = ry;
        for (const r of row) {
          const ch = r.a / colW;
          out.push({ ...r, x: rx, y: cy, w: colW, h: ch });
          cy += ch;
        }
        rx += colW; rw -= colW;
      } else {
        const rowH = s / rw;
        let cx = rx;
        for (const r of row) {
          const cw = r.a / rowH;
          out.push({ ...r, x: cx, y: ry, w: cw, h: rowH });
          cx += cw;
        }
        ry += rowH; rh -= rowH;
      }
    };
    let row = [];
    for (const item of rem) {
      const side = Math.min(rw, rh);
      if (!row.length || worst([...row, item], side) <= worst(row, side)) {
        row.push(item);
      } else {
        layoutRow(row);
        row = [item];
      }
    }
    if (row.length) layoutRow(row);
    return out;
  }

  // ── IDEA 30 (NOVA): In-Place Proportional Squarified Botanical Crop Quilt (works Whole-Farm!) ──
  function renderQuilt(gardens, W, Hh, ox, oy) {
    const visible = [...gardens.values()].filter(G => G.box.r >= 0 && G.box.l <= W && G.box.b >= 0 && G.box.t <= Hh && G.box.w >= 46 && G.box.h >= 46 && !G.beds.some(b => b.cells));
    if (!visible.length) {
      quiltEl.hidden = true;
      lastQuiltKey = '';
      return '';
    }
    const activeCrop = quiltHotCrop || (libSpot && libSpot.crop) || null;
    const key = visible.map(G => `${G.g.id}:${Math.round(G.box.l)},${Math.round(G.box.t)},${Math.round(G.box.w)},${Math.round(G.box.h)}:${G.beds.map(b => b.fills.map(f => f.crop).join('.')).join(',')}`).join('|');

    if (key !== lastQuiltKey) {
      lastQuiltKey = key;
      let html = '';
      for (const G of visible) {
        const byCrop = new Map();
        let emptyArea = 0, emptyBeds = [];
        for (const b of G.beds) {
          const segs = bedSegments(b);
          for (const seg of segs) {
            if (seg.empty) {
              emptyArea += seg.frac;
              emptyBeds.push(b);
            } else {
              if (!byCrop.has(seg.crop)) {
                byCrop.set(seg.crop, { crop: seg.crop, cropId: seg.cropId, varietyId: seg.varietyId, fill: seg.fill, plantingId: seg.plantingId, val: 0, beds: new Map(), vars: new Set(), empty: false });
              }
              const grp = byCrop.get(seg.crop);
              grp.val += seg.frac;
              grp.beds.set(b.id, b);
              if (seg.variety) grp.vars.add(seg.variety);
            }
          }
        }
        const items = [...byCrop.values()].sort((a, b) => b.val - a.val);
        if (emptyArea > 0.15) {
          items.push({ crop: 'Open', cropId: '', varietyId: '', fill: '', plantingId: '', val: emptyArea, beds: new Map(emptyBeds.map(b => [b.id, b])), vars: new Set(), empty: true });
        }
        const tiles = squarify(items, 0, 0, G.box.w, G.box.h);
        const tilesHtml = tiles.map(t => {
          const bList = [...t.beds.values()].map(b => b.n).sort((a, b) => (Number(a) || 0) - (Number(b) || 0));
          const bRange = bList.length === 1 ? `B${bList[0]}` : bList.length > 1 ? `B${bList[0]}–${bList[bList.length - 1]}` : '';
          const vars = [...t.vars];
          const varStr = vars.length ? `${vars[0]}${vars.length > 1 ? ` +${vars.length - 1}` : ''}` : '';
          const stylePos = `left:${t.x.toFixed(1)}px;top:${t.y.toFixed(1)}px;width:${t.w.toFixed(1)}px;height:${t.h.toFixed(1)}px;`;
          if (t.empty) {
            return `<div class="co-qt-tile empty" style="${stylePos}" data-qt-garden="${esc(G.g.id)}" data-qt-crop=""><span class="co-qt-sub">${t.w >= 38 ? 'Open' : ''}</span></div>`;
          }
          const lightInk = lum(t.fill) <= 0.21;
          const ink = lightInk ? 'color:#ffffff;' : 'color:#13241c;';
          const showPic = t.w >= 56 && t.h >= 56;
          let picHtml = '';
          if (showPic) {
            const url = thumbUrl(t.cropId, t.varietyId);
            const init = (t.crop || '?').trim().slice(0, 1).toUpperCase();
            const inner = url
              ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(t.fill || '#5b7f64')}" data-dark="${lightInk ? '0' : '1'}">`
              : `<span class="co-med-init${lightInk ? '' : ' dark'}" style="background:${esc(t.fill || '#5b7f64')}">${esc(init)}</span>`;
            picHtml = `<span class="co-qt-pic">${inner}</span>`;
          }
          const lbl = t.w >= 40 ? t.crop : cropCode(t.crop);
          const subLine = t.w >= 132 && varStr ? `${bRange} · ${varStr}` : bRange;
          const extraVar = t.w >= 72 && t.w < 132 && t.h >= 72 && varStr ? `<span class="co-qt-sub">${esc(varStr)}</span>` : '';
          return `<button type="button" class="co-qt-tile" style="${stylePos}background:${esc(t.fill || '#7aa06e')};${ink}" data-qt-garden="${esc(G.g.id)}" data-qt-crop="${esc(t.crop)}" data-qt-planting="${esc(t.plantingId)}">${picHtml}${t.h >= 20 ? `<span class="co-qt-crop">${esc(lbl)}</span>` : ''}${t.h >= 38 && subLine ? `<span class="co-qt-sub">${esc(subLine)}</span>` : ''}${extraVar}</button>`;
        }).join('');
        html += `<div class="co-qt-garden" style="left:${(ox + G.box.l).toFixed(1)}px;top:${(oy + G.box.t).toFixed(1)}px;width:${G.box.w.toFixed(1)}px;height:${G.box.h.toFixed(1)}px">${tilesHtml}</div>`;
      }
      quiltEl.innerHTML = html;
    }

    for (const tile of quiltEl.querySelectorAll('.co-qt-tile')) {
      const sameG = !quiltHotGardenId || tile.dataset.qtGarden === quiltHotGardenId;
      const isMatch = !!activeCrop && tile.dataset.qtCrop === activeCrop && sameG;
      tile.classList.toggle('hot', isMatch);
      tile.classList.toggle('dim', !!activeCrop && !isMatch);
    }
    quiltEl.hidden = false;

    // When hovering a quilt tile, draw subtle crisp bed-outline bars on the map showing the EXACT physical bed locations!
    let svg = '';
    if (activeCrop) {
      for (const G of visible) {
        if (quiltHotGardenId && String(G.g.id) !== quiltHotGardenId) continue;
        for (const b of G.beds) {
          for (const f of b.fills) {
            if (f.crop === activeCrop) {
              svg += `<rect x="${f.box.l.toFixed(1)}" y="${f.box.t.toFixed(1)}" width="${f.box.w.toFixed(1)}" height="${f.box.h.toFixed(1)}" rx="2" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 2"/>`;
            }
          }
        }
      }
    }
    return svg;
  }

  // ── IDEA 31 (NOVA): Synchronized Aerial Map + 12-Bed Interactive Full-Season Phenology Score (Score) ──
  function renderScore(G, hot) {
    if (!G || G.beds.some(b => b.cells)) {
      scoreEl.hidden = true;
      lastScoreKey = '';
      return '';
    }
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    if (!ordered.length) { scoreEl.hidden = true; return ''; }

    scoreGardenId = String(G.g.id);
    const plan = App.state.plan, eng = App.state.engine;
    const curDay = App.state.date instanceof Date ? App.state.date : new Date();
    const yr = curDay.getFullYear();
    const winStart = new Date(yr, 2, 1), winEnd = new Date(yr, 10, 1); // Mar 1 -> Nov 1 (8 months)
    const spanMs = winEnd - winStart;
    const defaultFrac = Math.max(0.01, Math.min(0.99, (curDay - winStart) / spanMs));
    const frac = scoreFrac == null ? defaultFrac : Math.max(0.01, Math.min(0.99, scoreFrac));
    const playDate = new Date(winStart.getTime() + frac * spanMs);
    const playStr = playDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const activeBedId = scoreHotBedId || (hot && hot.b ? hot.b.id : null);

    // Count beds active at playhead
    let activeOnPlay = 0;
    const rowsData = ordered.map(b => {
      const pls = (plan.plantings || [])
        .filter(p => String(p.bedId) === b.id)
        .map(p => ({ p, r: eng.calc(p) }))
        .filter(x => x.r && x.r.field && (x.r.last || x.r.first))
        .sort((a, c) => a.r.field - c.r.field);
      if (pls.some(({ r }) => r.field <= playDate && (r.last || r.first) >= playDate)) activeOnPlay++;
      return { b, pls };
    });

    const key = `${scoreGardenId}|${yr}|${ordered.map(b => b.id).join(',')}|${(plan.plantings || []).length}`;
    if (key !== lastScoreKey) {
      lastScoreKey = key;
      const months = ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'].map(m => `<span>${m}</span>`).join('');
      const rowsHtml = rowsData.map(({ b, pls }) => {
        const barsHtml = pls.map(({ p, r }, pIdx) => {
          const sMs = r.field.getTime(), eMs = (r.last || r.first).getTime(), pickMs = r.first ? r.first.getTime() : eMs;
          const lPct = Math.max(0, Math.min(99, ((sMs - winStart.getTime()) / spanMs) * 100));
          const rPct = Math.max(lPct + 2.5, Math.min(100, ((eMs - winStart.getTime()) / spanMs) * 100));
          const wPct = rPct - lPct;
          const pLeft = Math.max(0, Math.min(100, ((pickMs - sMs) / Math.max(1, eMs - sMs)) * 100));
          const col = eng.cropColor(r.c);
          const light = lum(col) <= 0.21;
          const overlapPrev = pIdx > 0 && (pls[pIdx - 1].r.last || pls[pIdx - 1].r.first) > r.field;
          const overlapNext = pIdx < pls.length - 1 && (r.last || r.first) > pls[pIdx + 1].r.field;
          const splitStyle = overlapPrev ? 'top:11px;height:10px;' : overlapNext ? 'top:1px;height:10px;' : '';
          return `<button type="button" class="co-sc-bar" style="left:${lPct.toFixed(2)}%;width:${wPct.toFixed(2)}%;background:${esc(col)};color:${light ? '#ffffff' : '#13241c'};${splitStyle}" data-sc-bed="${esc(b.id)}" data-sc-planting="${esc(p.id)}" title="${esc(r.c.name + (r.c.vname ? ' · ' + r.c.vname : ''))}"><span class="co-sc-pick" style="left:${pLeft.toFixed(1)}%;width:${(100 - pLeft).toFixed(1)}%"></span><b>${esc(r.c.name)}</b>${wPct > 24 && r.c.vname ? `<span>${esc(r.c.vname)}</span>` : ''}</button>`;
        }).join('');
        return `<div class="co-sc-row" data-sc-row="${esc(b.id)}"><span class="co-sc-num">${esc(b.n)}</span><div class="co-sc-lane">${barsHtml}</div></div>`;
      }).join('');
      scoreEl.innerHTML = `<div class="co-sc-head"><b>${esc(G.name)} · Full-Season Score</b><small data-sc-stat="1">${esc(playStr)} · ${activeOnPlay}/${ordered.length} beds active · drag needle</small></div><div class="co-sc-months"><span>Bed</span>${months}</div><div class="co-sc-body" data-sc-body="1">${rowsHtml}<div class="co-sc-needle" data-sc-needle="1"><span class="co-sc-knob" data-sc-knob="1">${esc(playStr)}</span></div></div>`;
    }

    // Live playhead & hovered row sync without rebuilding DOM
    const statEl = scoreEl.querySelector('[data-sc-stat]');
    if (statEl) statEl.textContent = `${playStr} · ${activeOnPlay}/${ordered.length} beds active · drag needle`;
    const needleEl = scoreEl.querySelector('[data-sc-needle]');
    const knobEl = scoreEl.querySelector('[data-sc-knob]');
    if (needleEl) needleEl.style.left = `calc(42px + (100% - 50px) * ${frac.toFixed(4)})`;
    if (knobEl) knobEl.textContent = playStr;
    for (const row of scoreEl.querySelectorAll('.co-sc-row')) {
      row.classList.toggle('hot', !!activeBedId && row.dataset.scRow === activeBedId);
    }
    scoreEl.hidden = false;

    // Highlight hovered Score bed right on the live aerial map!
    if (activeBedId) {
      const target = ordered.find(b => b.id === activeBedId);
      if (target) {
        return `<rect class="co-hot-ring" x="${(target.box.l - 2).toFixed(1)}" y="${(target.box.t - 2).toFixed(1)}" width="${(target.box.w + 4).toFixed(1)}" height="${(target.box.h + 4).toFixed(1)}" rx="3"/>`;
      }
    }
    return '';
  }

  // ── IDEA 32 (SHIFT): Zero-Label Conversational Spatial Query Engine ("Don't label the farm — ask it!") ──
  const ASK_PRESETS = [
    ['harvest', 'Ready to harvest'],
    ['open', 'Open ground'],
    ['soon', 'Coming up ≤21d'],
    ['split', 'Split beds'],
    ['lettuce', 'Lettuce'],
    ['brassicas', 'Brassicas'],
    ['flowers', 'Cut flowers']
  ];

  function queryMatches(qRaw, gardens, beds) {
    const q = String(qRaw || '').trim().toLowerCase();
    if (!q) return [];
    const out = [];
    const isPickQ = /\b(pick|harvest|ready|ripe)\b/.test(q);
    const isOpenQ = /\b(open|empty|free|blank|available)\b/.test(q);
    const isSoonQ = /\b(soon|next|coming|upcoming|14|21|week)\b/.test(q);
    const isSplitQ = /\b(split|half|halves|shared)\b/.test(q);
    const isTurnQ = /\b(turn|turnover|rest|resting)\b/.test(q);
    const bedNumMatch = /^bed\s*#?\s*(\d+[a-z]?)$/i.exec(q);

    for (const b of beds) {
      if (b.cells) continue;
      const G = gardens.get(b.garden);
      const gName = G ? G.name : '';
      if (isTurnQ) {
        if (b.resting) out.push({ b, f: null, gName, title: `Bed ${b.n} · Turnover`, sub: gName, stage: 'Rest', pick: false, fill: '#9aa39d', box: b.box });
        continue;
      }
      if (isOpenQ) {
        const segs = bedSegments(b);
        if (!b.fills.length && !b.resting) {
          out.push({ b, f: null, gName, title: `Bed ${b.n} · Open`, sub: `${gName} · full bed`, stage: 'Open', pick: false, fill: '#5a7267', box: b.box });
        } else if (segs.some(s => s.empty && s.frac >= 0.35)) {
          const isFirst = segs[0].empty;
          out.push({ b, f: null, gName, title: `Bed ${b.n} ${b.up ? (isFirst ? 'N' : 'S') : (isFirst ? 'W' : 'E')} · Open`, sub: `${gName} · half bed`, stage: 'Open', pick: false, fill: '#5a7267', box: b.box });
        }
        continue;
      }
      if (isSplitQ) {
        if (b.fills.length >= 2 || (b.fills.length === 1 && bedSegments(b).some(s => s.empty && s.frac >= 0.35))) {
          const names = b.fills.map(f => `${f.crop}${f.variety ? ' · ' + f.variety : ''}`).join(' + ');
          out.push({ b, f: b.fills[0] || null, gName, title: `Bed ${b.n} · ${b.fills[0] ? b.fills[0].crop : 'Split'}`, sub: `${gName} · ${names}`, stage: `${b.fills.length} crops`, pick: b.fills.some(f => f.stagePick), fill: b.fills[0] ? b.fills[0].fill : '#6d8a74', box: b.box });
        }
        continue;
      }
      if (bedNumMatch) {
        if (String(b.n).toLowerCase() === bedNumMatch[1].toLowerCase()) {
          const first = b.fills[0] || null;
          out.push({ b, f: first, gName, title: `Bed ${b.n}${first ? ' · ' + first.crop : ' · Empty'}`, sub: `${gName}${first && first.variety ? ' · ' + first.variety : ''}`, stage: first ? (first.stage || 'Growing') : 'Open', pick: !!(first && first.stagePick), fill: first ? first.fill : '#6d8a74', box: b.box });
        }
        continue;
      }
      for (const f of b.fills) {
        let ok = false;
        if (isPickQ) ok = !!f.stagePick;
        else if (isSoonQ) ok = !f.stagePick && f.toFirst > 0 && f.toFirst <= 21;
        else {
          const hay = `${f.crop} ${f.variety} ${f.groupName} ${gName} bed ${b.n}`.toLowerCase();
          ok = hay.includes(q);
        }
        if (ok) {
          out.push({ b, f, gName, title: `${f.crop}${f.variety ? ' · ' + f.variety : ''}`, sub: `${gName} · Bed ${b.n}`, stage: f.stage || 'Growing', pick: !!f.stagePick, fill: f.fill || '#6d8a74', box: f.box });
        }
      }
    }
    return out;
  }

  function renderAsk(gardens, beds, obstacles, W, Hh) {
    if (!askBuilt) {
      askBuilt = true;
      const pillsHtml = ASK_PRESETS.map(([k, lbl]) => `<button type="button" class="co-ask-chip" data-ask-preset="${esc(k)}">${esc(lbl)}</button>`).join('');
      askEl.innerHTML = `<div class="co-ask-box"><span class="co-ask-ico" aria-hidden="true">⌕</span><input type="text" data-ask-input="1" placeholder="Ask the farm… (harvest, open, lettuce, bed 5)" value="${esc(askQuery)}" aria-label="Ask the farm"><button type="button" class="co-ask-clear" data-ask-clear="1" title="Clear query (zero labels)">×</button></div><div class="co-ask-pills">${pillsHtml}</div><div class="co-ask-ans" data-ask-ans="1" hidden></div>`;
    }
    askEl.hidden = false;

    const inp = askEl.querySelector('[data-ask-input]');
    if (inp && document.activeElement !== inp && inp.value !== askQuery) inp.value = askQuery;
    const clr = askEl.querySelector('[data-ask-clear]');
    if (clr) clr.hidden = !askQuery.trim();
    for (const chip of askEl.querySelectorAll('.co-ask-chip')) {
      chip.setAttribute('aria-pressed', String(askQuery.trim().toLowerCase() === chip.dataset.askPreset));
    }

    const q = askQuery.trim();
    const ansEl = askEl.querySelector('[data-ask-ans]');
    if (!q) {
      if (ansEl) ansEl.hidden = true;
      lastAskKey = '';
      return '';
    }

    const hits = queryMatches(q, gardens, beds);
    const visHits = hits.filter(h => h.box.cx >= 4 && h.box.cx <= W - 4 && h.box.cy >= 52 && h.box.cy <= Hh - 72);
    const uniqueGardens = new Set(hits.map(h => h.b.garden)).size;
    const ansKey = `${q}|${hits.length}|${hits.slice(0, 12).map(h => h.b.id + (h.f ? h.f.plantingId : '')).join(',')}`;

    if (ansEl) {
      if (ansKey !== lastAskKey) {
        lastAskKey = ansKey;
        const rowsHtml = hits.slice(0, 18).map(h => {
          const url = h.f ? thumbUrl(h.f.cropId, h.f.varietyId) : '';
          const init = (h.f ? h.f.crop : h.title).trim().slice(0, 1).toUpperCase();
          const dark = lum(h.fill) > 0.21;
          const pic = url
            ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(h.fill)}" data-dark="${dark ? '1' : '0'}">`
            : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(h.fill)}">${esc(init)}</span>`;
          return `<button type="button" class="co-ask-row" data-ask-bed="${esc(h.b.id)}" data-ask-planting="${esc(h.f ? h.f.plantingId : '')}" data-ask-garden="${esc(h.b.garden)}"><span class="co-ask-pic">${pic}</span><span class="co-ask-meta"><b>${esc(h.title)}</b><span>${esc(h.sub)}</span></span><span class="co-ask-st${h.pick ? ' pick' : ''}">${esc(h.stage)}</span></button>`;
        }).join('') || '<div class="co-mg-empty">No beds match that query on the current date.</div>';
        ansEl.innerHTML = `<div class="co-ask-ans-head"><b>"${esc(q)}"</b><small>${hits.length} ${hits.length === 1 ? 'match' : 'matches'} · ${uniqueGardens} ${uniqueGardens === 1 ? 'garden' : 'gardens'}</small></div><div class="co-ask-ans-list">${rowsHtml}</div>`;
      }
      ansEl.hidden = false;
    }

    // Dim everything that does NOT answer the question; ignite ONLY matching beds + non-colliding inline badges!
    if (!visHits.length) return '';
    const cutouts = visHits.map(h => `<rect x="${(h.box.l - 2).toFixed(1)}" y="${(h.box.t - 2).toFixed(1)}" width="${(h.box.w + 4).toFixed(1)}" height="${(h.box.h + 4).toFixed(1)}" rx="3" fill="#000000"/>`).join('');
    let svg = `<defs><mask id="coAskMask"><rect x="0" y="0" width="${W}" height="${Hh}" fill="#ffffff"/>${cutouts}</mask></defs><rect x="0" y="0" width="${W}" height="${Hh}" fill="rgba(18, 30, 24, 0.56)" mask="url(#coAskMask)"/>`;

    const allObs = [...obstacles];
    const askRect = askEl.getBoundingClientRect(), M = map.getBoundingClientRect();
    if (askRect.width > 0) allObs.push({ l: askRect.left - M.left, t: askRect.top - M.top, r: askRect.right - M.left, b: askRect.bottom - M.top });
    const placed = [];
    let leaders = '', pills = '';
    const pillH = 20;

    for (const h of visHits.slice(0, 18)) {
      svg += `<rect class="co-hot-ring" x="${(h.box.l - 1.5).toFixed(1)}" y="${(h.box.t - 1.5).toFixed(1)}" width="${(h.box.w + 3).toFixed(1)}" height="${(h.box.h + 3).toFixed(1)}" rx="3"/>`;
      const tag = `B${h.b.n}`;
      const txt = h.f ? `${h.f.crop}${h.stage ? ' · ' + h.stage : ''}` : h.stage;
      const tagW = Math.max(24, width(tag, 'co-flag-text') + 8);
      const pw = Math.ceil(tagW + width(txt, 'co-pill-text') + 14);
      const tries = [[0, 0], [0, -24], [0, 24], [-pw * 0.5, 0], [pw * 0.5, 0], [0, -48], [0, 48], [-pw * 0.5, -24], [-pw * 0.5, 24], [-pw * 0.65, -44], [-pw * 0.65, 44]];
      let chosen = null;
      for (const [dx, dy] of tries) {
        const px = Math.max(8, Math.min(W - pw - 8, h.box.cx - pw / 2 + dx));
        const py = Math.max(54, Math.min(Hh - pillH - 72, h.box.cy - pillH / 2 + dy));
        const box = { l: px, t: py, r: px + pw, b: py + pillH };
        if (allObs.some(o => hit(box, o, 4)) || placed.some(p => hit(box, p, 4))) continue;
        chosen = box;
        break;
      }
      if (!chosen) continue;
      placed.push(chosen);
      const cx = chosen.l + pw / 2, cy = chosen.t + pillH / 2;
      const col = h.pick ? '#c84010' : '#13241c';
      if (Math.hypot(cx - h.box.cx, cy - h.box.cy) > 14) {
        leaders += `<line x1="${h.box.cx.toFixed(1)}" y1="${h.box.cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#ffffff" stroke-width="1.3" stroke-opacity="0.85"/><circle cx="${h.box.cx.toFixed(1)}" cy="${h.box.cy.toFixed(1)}" r="3" fill="${col}" stroke="#ffffff" stroke-width="1"/>`;
      }
      pills += `<g class="co-sig-pill ${h.pick ? 'pick' : ''}" data-sig-bed="${esc(h.b.id)}" data-sig-planting="${esc(h.f ? h.f.plantingId : '')}"><rect class="co-sig-pill-bg" x="${chosen.l.toFixed(1)}" y="${chosen.t.toFixed(1)}" width="${pw}" height="${pillH}" rx="10"/><rect x="${(chosen.l + 2).toFixed(1)}" y="${(chosen.t + 2).toFixed(1)}" width="${tagW}" height="${pillH - 4}" rx="8" fill="${col}"/><text class="co-sig-tag" x="${(chosen.l + 2 + tagW / 2).toFixed(1)}" y="${cy.toFixed(1)}">${esc(tag)}</text><text class="co-sig-txt" x="${(chosen.l + tagW + 7).toFixed(1)}" y="${cy.toFixed(1)}">${esc(txt)}</text></g>`;
    }
    return svg + leaders + pills;
  }

  // ── IDEA 33 (SHIFT): True Continuous Semantic-Zoom Altitude Morphing (Morph) ──
  function renderMorph(gardens, over, hot, obstacles, W, Hh, ox, oy) {
    const pxFt = ftPx();
    const autoTier = pxFt < 2.2 ? 'farm' : pxFt < 4.8 ? 'block' : 'beds';
    const tier = morphLock === 'auto' ? autoTier : morphLock;

    const hudKey = `${morphLock}|${tier}`;
    if (hudKey !== lastMorphKey.split('#')[0]) {
      const btns = [
        ['auto', 'Auto'],
        ['farm', '1 · Farm'],
        ['block', '2 · Block'],
        ['beds', '3 · Beds']
      ].map(([k, lbl]) => `<button type="button" class="co-mo-btn" data-mo-tier="${k}" aria-pressed="${morphLock === k}">${esc(lbl)}</button>`).join('');
      const altName = tier === 'farm' ? 'Strategic Garden Cards' : tier === 'block' ? 'Dissolved Crop Zones' : 'Close-Up Bed Sheet';
      morphHudEl.innerHTML = `${btns}<span class="co-mo-alt">${esc(altName)}</span>`;
    }
    morphHudEl.hidden = false;

    // Tier 3 (Beds): smoothly morphs the focused garden into the wide horizontal readable field sheet!
    if (tier === 'beds') {
      morphCardsEl.hidden = true;
      lastMorphSvg = '';
      const ufG = pickFocusedGarden(gardens, over, unfoldHover, unfoldGardenId, W, Hh, true);
      if (ufG) return renderUnfold(ufG, hot, W, Hh, ox, oy);
      unfoldEl.hidden = true;
      return '';
    }
    unfoldEl.hidden = true;

    // Tier 2 (Block): dissolves contiguous same-crop beds into crisp geographic crop zones!
    if (tier === 'block') {
      morphCardsEl.hidden = true;
      lastMorphSvg = '';
      let s = '';
      for (const G of gardens.values()) {
        if (G.box.r < 0 || G.box.l > W || G.box.b < 0 || G.box.t > Hh) continue;
        s += drawBands(G, hot, obstacles, W, Hh, true);
      }
      return s;
    }

    // Tier 1 (Farm): replaces bed clutter with zero-collision Strategic Garden Cards over every visible garden!
    const vis = [...gardens.values()].filter(G => G.box.r >= 0 && G.box.l <= W && G.box.b >= 0 && G.box.t <= Hh && G.beds.length)
      .sort((a, b) => a.box.t - b.box.t || a.box.l - b.box.l);
    const cardsKey = `${hudKey}#${vis.map(G => `${G.g.id}:${Math.round(G.box.cx)},${Math.round(G.box.cy)}:${G.beds.length}`).join('|')}`;
    if (cardsKey !== lastMorphKey) {
      lastMorphKey = cardsKey;
      const allObs = [...obstacles];
      const hudRect = morphHudEl.getBoundingClientRect(), M = map.getBoundingClientRect();
      if (hudRect.width > 0) allObs.push({ l: hudRect.left - M.left, t: hudRect.top - M.top, r: hudRect.right - M.left, b: hudRect.bottom - M.top });
      const placed = [];
      let html = '', tethers = '';
      const tries = [
        [0, 0], [0, -34], [0, 34], [48, 0], [-48, 0],
        [0, -64], [0, 64], [96, 0], [-96, 0],
        [72, -46], [-72, -46], [72, 46], [-72, 46],
        [140, -32], [-140, -32], [140, 32], [-140, 32],
        [0, -98], [0, 98], [160, -70], [-160, -70], [160, 70], [-160, 70]
      ];
      for (const G of vis) {
        const total = G.beds.length;
        const planted = G.beds.filter(b => b.fills.length > 0).length;
        const pct = Math.round((planted / Math.max(1, total)) * 100);
        const byCrop = new Map();
        let readyN = 0;
        for (const b of G.beds) {
          for (const f of b.fills) {
            if (f.stagePick) readyN++;
            if (!byCrop.has(f.crop)) byCrop.set(f.crop, { crop: f.crop, fill: f.fill || '#6d8a74', n: 0 });
            byCrop.get(f.crop).n++;
          }
        }
        const top = [...byCrop.values()].sort((a, b) => b.n - a.n);
        const totFills = Math.max(1, top.reduce((a, c) => a + c.n, 0));
        const barSegs = top.slice(0, 6).map(c => `<i style="flex:${c.n};background:${esc(c.fill)}"></i>`).join('') || '<i style="flex:1;background:var(--line)"></i>';
        const topNames = top.slice(0, 2).map(c => c.crop).join(', ') || 'Open ground';
        const cw = Math.max(138, Math.min(168, Math.round(G.box.w + 26))), ch = 56;
        let best = null;
        for (const [dx, dy] of tries) {
          const lx = Math.max(8, Math.min(W - cw - 8, G.box.cx - cw / 2 + dx));
          const ly = Math.max(54, Math.min(Hh - ch - 76, G.box.cy - ch / 2 + dy));
          const cand = { l: lx, t: ly, r: lx + cw, b: ly + ch };
          if (allObs.some(o => hit(cand, o, 4)) || placed.some(p => hit(cand, p, 5))) continue;
          best = cand;
          break;
        }
        if (!best) {
          const lx = Math.max(8, Math.min(W - cw - 8, G.box.cx - cw / 2));
          const ly = Math.max(54, Math.min(Hh - ch - 76, G.box.cy - ch / 2));
          best = { l: lx, t: ly, r: lx + cw, b: ly + ch };
        }
        placed.push(best);
        const ccx = best.l + cw / 2, ccy = best.t + ch / 2;
        if (Math.hypot(ccx - G.box.cx, ccy - G.box.cy) > 18) {
          tethers += `<line x1="${G.box.cx.toFixed(1)}" y1="${G.box.cy.toFixed(1)}" x2="${ccx.toFixed(1)}" y2="${ccy.toFixed(1)}" stroke="#ffffff" stroke-width="2.6" stroke-opacity="0.82"/><line x1="${G.box.cx.toFixed(1)}" y1="${G.box.cy.toFixed(1)}" x2="${ccx.toFixed(1)}" y2="${ccy.toFixed(1)}" stroke="#13241c" stroke-width="1.2" stroke-opacity="0.8"/><circle cx="${G.box.cx.toFixed(1)}" cy="${G.box.cy.toFixed(1)}" r="3.5" fill="#c84010" stroke="#ffffff" stroke-width="1.2"/>`;
        }
        html += `<button type="button" class="co-mo-card" style="left:${(ox + best.l).toFixed(1)}px;top:${(oy + best.t).toFixed(1)}px;width:${cw}px" data-mo-garden="${esc(G.g.id)}"><div class="co-mo-ch"><b>${esc(G.name)}</b><small>${pct}% · ${total}b</small></div><div class="co-mo-bar">${barSegs}</div><div class="co-mo-meta"><span>${esc(topNames)}${totFills > 0 && top.length > 2 ? ` +${top.length - 2}` : ''}</span>${readyN ? `<span class="co-mo-pick">${readyN} ready</span>` : ''}</div></button>`;
      }
      morphCardsEl.innerHTML = html;
      lastMorphSvg = tethers;
    }
    morphCardsEl.hidden = false;
    return lastMorphSvg;
  }

  // ── IDEA 34 (SHIFT): Spatial-List Unity — Full-Screen Live Farm Operating Canvas + Aerial Minimap (Board) ──
  function renderBoard(gardens, beds) {
    const plan = App.state.plan;
    const allBeds = beds.filter(b => !b.cells);
    const key = `${boardGroup}|${allBeds.length}|${allBeds.slice(0, 14).map(b => b.id + (b.fills[0] ? b.fills[0].plantingId : 'E')).join(',')}`;

    if (key !== lastBoardKey) {
      lastBoardKey = key;
      const groups = [];
      if (boardGroup === 'garden') {
        const gs = [...gardens.values()].filter(G => G.beds.some(b => !b.cells)).sort((a, b) => a.box.t - b.box.t || a.box.l - b.box.l);
        for (const G of gs) {
          const ordered = [...G.beds].filter(b => !b.cells).sort((a, b) => (Number(a.n) || 0) - (Number(b.n) || 0) || a.n.localeCompare(b.n));
          groups.push({ id: String(G.g.id), title: G.name, items: ordered.map(b => ({ b, G, f: b.fills[0] || null })) });
        }
      } else if (boardGroup === 'urgency') {
        const buckets = [
          { id: 'pick', title: 'Harvest Now', items: [] },
          { id: 'soon', title: 'Coming Up ≤21d', items: [] },
          { id: 'grow', title: 'Growing', items: [] },
          { id: 'open', title: 'Open Ground', items: [] }
        ];
        for (const b of allBeds) {
          const G = gardens.get(b.garden);
          if (!b.fills.length) { buckets[3].items.push({ b, G, f: null }); continue; }
          const pickF = b.fills.find(f => f.stagePick);
          const soonF = b.fills.find(f => !f.stagePick && f.toFirst > 0 && f.toFirst <= 21);
          if (pickF) buckets[0].items.push({ b, G, f: pickF });
          else if (soonF) buckets[1].items.push({ b, G, f: soonF });
          else buckets[2].items.push({ b, G, f: b.fills[0] });
        }
        groups.push(...buckets);
      } else {
        const byFam = new Map();
        for (const b of allBeds) {
          const G = gardens.get(b.garden);
          if (!b.fills.length) continue;
          const f = b.fills[0];
          const gid = f.groupId || 'other';
          if (!byFam.has(gid)) byFam.set(gid, { id: gid, title: f.groupName || 'Other crops', items: [] });
          byFam.get(gid).items.push({ b, G, f });
        }
        groups.push(...[...byFam.values()].sort((a, b) => b.items.length - a.items.length));
      }

      const rowHtml = ({ b, G, f }) => {
        const gShort = G ? G.name.split(/\s+/)[0] : '';
        const numTxt = boardGroup === 'garden' ? b.n : `${gShort.slice(0, 2)}${b.n}`;
        if (!f) {
          return `<button type="button" class="co-bd-row" data-bd-bed="${esc(b.id)}" data-bd-garden="${esc(b.garden)}"><span class="co-bd-num">${esc(numTxt)}</span><span class="co-bd-dot" style="background:var(--line-soft)"></span><span class="co-bd-info"><b>${b.resting ? 'Turnover' : 'Open bed'}</b><span>${esc(G ? G.name : '')}</span></span><span class="co-bd-tag">${b.resting ? 'Rest' : 'Open'}</span></button>`;
        }
        const url = thumbUrl(f.cropId, f.varietyId);
        const init = (f.crop || '?').trim().slice(0, 1).toUpperCase();
        const dark = lum(f.fill) > 0.21;
        const dot = url
          ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(f.fill || '#5b7f64')}" data-dark="${dark ? '1' : '0'}">`
          : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(f.fill || '#5b7f64')}">${esc(init)}</span>`;
        const splitExtra = b.fills.length > 1 ? ` +${b.fills.length - 1}` : '';
        const sub = boardGroup === 'garden' ? (f.variety || 'Standard') : `${G ? G.name : ''} · Bed ${b.n}${f.variety ? ' · ' + f.variety : ''}`;
        return `<button type="button" class="co-bd-row" data-bd-bed="${esc(b.id)}" data-bd-garden="${esc(b.garden)}" data-bd-planting="${esc(f.plantingId)}"><span class="co-bd-num">${esc(numTxt)}</span><span class="co-bd-dot">${dot}</span><span class="co-bd-info"><b>${esc(f.crop + splitExtra)}</b><span>${esc(sub)}</span></span><span class="co-bd-tag${f.stagePick ? ' pick' : ''}">${esc(f.stage || 'Grow')}</span></button>`;
      };

      const colsHtml = groups.map(grp => `<section class="co-bd-col" data-bd-col="${esc(grp.id)}"><div class="co-bd-col-h"><b>${esc(grp.title)}</b><small>${grp.items.length}</small></div><div class="co-bd-list">${grp.items.map(rowHtml).join('')}</div></section>`).join('');

      // Live SVG Geographic Minimap of the entire farm's true spatial layout!
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const b of allBeds) {
        if (b.box.l < minX) minX = b.box.l;
        if (b.box.t < minY) minY = b.box.t;
        if (b.box.r > maxX) maxX = b.box.r;
        if (b.box.b > maxY) maxY = b.box.b;
      }
      if (!Number.isFinite(minX)) { minX = 0; minY = 0; maxX = 100; maxY = 100; }
      const pad = Math.max(12, Math.min(maxX - minX, maxY - minY) * 0.06);
      const vb = `${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${(maxX - minX + pad * 2).toFixed(1)} ${(maxY - minY + pad * 2).toFixed(1)}`;
      let miniSvg = '';
      for (const G of gardens.values()) {
        if (!G.beds.some(b => !b.cells)) continue;
        miniSvg += `<rect x="${G.box.l.toFixed(1)}" y="${G.box.t.toFixed(1)}" width="${G.box.w.toFixed(1)}" height="${G.box.h.toFixed(1)}" rx="3" fill="rgba(255,255,255,0.22)" stroke="rgba(255,255,255,0.65)" stroke-width="2" data-bd-minigarden="${esc(G.g.id)}"><title>${esc(G.name)}</title></rect>`;
      }
      for (const b of allBeds) {
        const col = b.fills[0] ? (b.fills[0].fill || '#8cb27c') : '#eef1ec';
        miniSvg += `<rect x="${b.box.l.toFixed(1)}" y="${b.box.t.toFixed(1)}" width="${Math.max(2, b.box.w).toFixed(1)}" height="${Math.max(2, b.box.h).toFixed(1)}" fill="${esc(col)}" data-bd-minibed="${esc(b.id)}" data-bd-minig="${esc(b.garden)}"/>`;
      }

      const pickN = allBeds.filter(b => b.fills.some(f => f.stagePick)).length;
      const openN = allBeds.filter(b => !b.fills.length).length;
      const segs = [
        ['garden', 'By Garden'],
        ['urgency', 'By Harvest Urgency'],
        ['family', 'By Crop Family']
      ].map(([k, lbl]) => `<button type="button" data-bd-group="${k}" aria-pressed="${boardGroup === k}">${esc(lbl)}</button>`).join('');

      boardEl.innerHTML = `<div class="co-bd-head"><b>${esc((plan && plan.name) || 'Farm')} · Operating Canvas</b><div class="co-bd-seg">${segs}</div></div><div class="co-bd-main"><div class="co-bd-cols">${colsHtml}</div><aside class="co-bd-side"><b>Geographic Minimap</b><svg class="co-bd-mini" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${miniSvg}</svg><div class="co-bd-stat"><span>Total beds: ${allBeds.length}</span><span>Harvest now: ${pickN}</span><span>Open ground: ${openN}</span></div></aside></div>`;
    }

    for (const r of boardEl.querySelectorAll('[data-bd-minibed]')) {
      const isHot = !!boardHotBedId && r.dataset.bdMinibed === boardHotBedId;
      r.setAttribute('stroke', isHot ? '#e4521b' : 'none');
      r.setAttribute('stroke-width', isHot ? '6' : '0');
    }
    for (const g of boardEl.querySelectorAll('[data-bd-minigarden]')) {
      const isHot = !!boardHotGardenId && g.dataset.bdMinigarden === boardHotGardenId;
      g.setAttribute('stroke', isHot ? '#f7d154' : 'rgba(255,255,255,0.65)');
      g.setAttribute('stroke-width', isHot ? '5' : '2');
    }
    boardEl.hidden = false;
    return '';
  }

  // ── IDEA 35 (SHIFT): Job-Driven Printable / iPad Field-Crew Route Briefing (Crew) ──
  function renderCrew(gardens, beds, W, Hh) {
    const clearRight = Math.max(240, W - Math.min(336, Math.round(W * 0.34)));
    const clearBeds = beds.filter(b => !b.cells && b.box.cx >= 10 && b.box.cx <= clearRight && b.box.cy >= 56 && b.box.cy <= Hh - 78);
    const visBeds = clearBeds.length ? clearBeds : beds.filter(b => !b.cells && b.box.r >= 0 && b.box.l <= W && b.box.b >= 0 && b.box.t <= Hh);
    const pool = visBeds.length ? visBeds : beds.filter(b => !b.cells);
    const stops = [];

    for (const b of pool) {
      const G = gardens.get(b.garden);
      const gName = G ? G.name : '';
      if (crewJob === 'harvest') {
        for (const f of b.fills) {
          if (f.stagePick) stops.push({ id: `${b.id}:${f.plantingId}`, b, f, gName, crop: f.crop, sub: `${f.variety || 'Standard'} · ${f.stage || 'Pick'}`, fill: f.fill || '#6d8a74', x: f.box.cx, y: f.box.cy });
        }
      } else if (crewJob === 'open') {
        if (!b.fills.length && !b.resting) {
          stops.push({ id: `${b.id}:open`, b, f: null, gName, crop: 'Open bed', sub: 'Ready to plant', fill: '#5a7267', x: b.box.cx, y: b.box.cy });
        } else {
          const segs = bedSegments(b);
          if (segs.some(s => s.empty && s.frac >= 0.35)) {
            const isFirst = segs[0].empty;
            stops.push({ id: `${b.id}:half`, b, f: null, gName, crop: `Open ${b.up ? (isFirst ? 'North' : 'South') : (isFirst ? 'West' : 'East')} half`, sub: 'Half-bed slot ready', fill: '#5a7267', x: b.box.cx, y: b.up ? (isFirst ? b.box.t + b.box.h * 0.25 : b.box.t + b.box.h * 0.75) : b.box.cy });
          }
        }
      } else if (crewJob === 'soon') {
        for (const f of b.fills) {
          if (!f.stagePick && f.toFirst > 0 && f.toFirst <= 21) stops.push({ id: `${b.id}:${f.plantingId}`, b, f, gName, crop: f.crop, sub: `${f.variety || 'Standard'} · ${f.stage}`, fill: f.fill || '#c57a17', x: f.box.cx, y: f.box.cy });
        }
      } else {
        const f = b.fills[0] || null;
        stops.push({ id: `${b.id}:walk`, b, f, gName, crop: f ? f.crop : (b.resting ? 'Turnover' : 'Open'), sub: f ? `${f.variety || 'Standard'}${f.stage ? ' · ' + f.stage : ''}` : 'Empty bed', fill: f ? f.fill : '#8d9690', x: b.box.cx, y: b.box.cy });
      }
    }

    // Order stops into a smooth physical walking route (garden by garden, West -> East, North -> South)
    stops.sort((a, b) => a.gName.localeCompare(b.gName) || Math.round(a.x / 18) - Math.round(b.x / 18) || a.y - b.y);
    const route = stops.slice(0, 16);
    const doneN = route.filter(s => crewDone.has(s.id)).length;
    const key = `${crewJob}|${doneN}|${route.map(s => s.id).join(',')}`;

    if (key !== lastCrewKey) {
      lastCrewKey = key;
      const jobs = [
        ['harvest', 'Harvest Run'],
        ['open', 'Plant Open'],
        ['soon', 'Prep ≤21d'],
        ['walk', 'Block Walk']
      ].map(([k, lbl]) => `<button type="button" class="co-cr-job" data-cr-job="${k}" aria-pressed="${crewJob === k}">${esc(lbl)}</button>`).join('');

      const listHtml = route.map((st, idx) => {
        const isDone = crewDone.has(st.id);
        const url = st.f ? thumbUrl(st.f.cropId, st.f.varietyId) : '';
        const init = (st.crop || '?').trim().slice(0, 1).toUpperCase();
        const dark = lum(st.fill) > 0.21;
        const pic = url
          ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(st.fill)}" data-dark="${dark ? '1' : '0'}">`
          : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(st.fill)}">${esc(init)}</span>`;
        return `<div class="co-cr-stop${isDone ? ' done' : ''}" data-cr-stop="${esc(st.id)}" data-cr-bed="${esc(st.b.id)}" data-cr-planting="${esc(st.f ? st.f.plantingId : '')}"><span class="co-cr-num">${idx + 1}</span><span class="co-ask-pic">${pic}</span><span class="co-ask-meta"><b>${esc(st.crop)} · B${esc(st.b.n)}</b><span>${esc(st.gName)} · ${esc(st.sub)}</span></span><button type="button" class="co-cr-chk" data-cr-check="${esc(st.id)}" aria-label="Mark stop ${idx + 1} done">${isDone ? '✓' : ''}</button></div>`;
      }).join('') || '<div class="co-mg-empty">No stops in view for this job.</div>';

      crewEl.innerHTML = `<div class="co-cr-head"><div class="co-cr-top"><b>Crew Route Briefing</b><small>${doneN} / ${route.length} done</small></div><div class="co-cr-jobs">${jobs}</div></div><div class="co-cr-list">${listHtml}</div>`;
    }
    for (const row of crewEl.querySelectorAll('.co-cr-stop')) {
      row.classList.toggle('hot', !!crewHotId && row.dataset.crStop === crewHotId);
    }
    crewEl.hidden = false;

    // Draw clean numbered walking-route pins & dashed trail on the real aerial photo (ZERO text over beds!)
    if (!route.length) return '';
    const pts = route.map(s => `${s.x.toFixed(1)},${s.y.toFixed(1)}`).join(' ');
    let svg = `<polyline points="${pts}" fill="none" stroke="#ffffff" stroke-width="3.5" stroke-opacity="0.72" stroke-dasharray="5 5"/><polyline points="${pts}" fill="none" stroke="#c84010" stroke-width="1.8" stroke-dasharray="5 5"/>`;
    route.forEach((st, idx) => {
      const isDone = crewDone.has(st.id), isHot = crewHotId === st.id;
      const bx = st.f ? st.f.box : st.b.box;
      if (isHot) svg += `<rect class="co-hot-ring" x="${(bx.l - 2).toFixed(1)}" y="${(bx.t - 2).toFixed(1)}" width="${(bx.w + 4).toFixed(1)}" height="${(bx.h + 4).toFixed(1)}" rx="3"/>`;
      svg += `<g class="co-cr-pin${isDone ? ' done' : ''}${isHot ? ' hot' : ''}" data-cr-pin="${esc(st.id)}" data-cr-bed="${esc(st.b.id)}" data-cr-planting="${esc(st.f ? st.f.plantingId : '')}"><circle class="co-cr-pin-c" cx="${st.x.toFixed(1)}" cy="${st.y.toFixed(1)}" r="${isHot ? 12 : 10}"/><text class="co-cr-pin-t" x="${st.x.toFixed(1)}" y="${st.y.toFixed(1)}">${isDone ? '✓' : idx + 1}</text></g>`;
    });
    return svg;
  }

  // ── IDEA 36 (SHIFT): Xerox PARC Direct-Manipulation X-Ray Magic Lens (Lens) ──
  function renderMagicLens(gardens, beds, W, Hh, ox, oy) {
    const lw = 356, lh = 276;
    if (magicX == null || magicY == null) {
      const focusG = pickFocusedGarden(gardens, null, false, null, W, Hh, true);
      magicX = focusG ? Math.max(16, Math.min(W - lw - 16, Math.round(focusG.box.cx - lw / 2 + 108))) : Math.round(W / 2 - lw / 2);
      magicY = focusG ? Math.max(106, Math.min(Hh - lh - 78, Math.round(focusG.box.cy - lh / 2))) : Math.round(Hh / 2 - lh / 2);
    }
    magicX = Math.max(8, Math.min(W - lw - 8, magicX));
    magicY = Math.max(54, Math.min(Hh - lh - 72, magicY));
    magicEl.style.left = (ox + magicX) + 'px';
    magicEl.style.top = (oy + magicY) + 'px';
    magicEl.style.width = lw + 'px';
    magicEl.style.height = lh + 'px';

    const box = { l: magicX, t: magicY, r: magicX + lw, b: magicY + lh };
    const caught = beds.filter(b => !b.cells && hit(b.box, box, -2)).sort((a, b) => a.box.cx - b.box.cx || a.box.cy - b.box.cy);
    const plan = App.state.plan, eng = App.state.engine;
    const key = `${magicTab}|${caught.map(b => b.id).join(',')}`;

    if (key !== lastMagicKey) {
      lastMagicKey = key;
      const tabs = [
        ['names', 'Names'],
        ['harvest', 'Harvest'],
        ['season', 'Season']
      ].map(([k, lbl]) => `<button type="button" class="co-mg-tab" data-mg-tab="${k}" aria-pressed="${magicTab === k}">${esc(lbl)}</button>`).join('');

      const rowsHtml = caught.slice(0, 10).map(b => {
        const G = gardens.get(b.garden);
        const first = b.fills[0] || null;
        if (magicTab === 'season') {
          const yearP = (plan.plantings || []).filter(p => String(p.bedId) === b.id).map(p => ({ p, r: eng.calc(p) })).filter(x => x.r && x.r.field).sort((a, c) => a.r.field - c.r.field);
          const seen = new Set();
          const chips = [];
          for (const { r } of yearP) {
            const dt = r.field.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            const k = `${r.c.name}|${dt}`;
            if (seen.has(k)) continue;
            seen.add(k);
            const col = eng.cropColor(r.c);
            chips.push(`<span class="co-mg-r" style="background:${esc(col)};color:${lum(col) > 0.21 ? '#13241c' : '#ffffff'}">${esc(r.c.name)} ${esc(dt)}</span>`);
          }
          return `<button type="button" class="co-mg-row" data-mg-bed="${esc(b.id)}"><span class="co-bd-num">B${esc(b.n)}</span><span class="co-bd-dot" style="background:${esc(first ? first.fill : '#9aa39d')}"></span><span class="co-mg-relays">${chips.slice(0, 4).join('') || '<span class="co-ask-meta"><span>No plantings</span></span>'}</span><span class="co-bd-tag">${chips.length}×</span></button>`;
        }
        if (!first) {
          return `<button type="button" class="co-mg-row" data-mg-bed="${esc(b.id)}"><span class="co-bd-num">B${esc(b.n)}</span><span class="co-bd-dot" style="background:var(--line-soft)"></span><span class="co-ask-meta"><b>${b.resting ? 'Turnover' : 'Open ground'}</b><span>${esc(G ? G.name : '')}</span></span><span class="co-bd-tag">${b.resting ? 'Rest' : 'Open'}</span></button>`;
        }
        const url = thumbUrl(first.cropId, first.varietyId);
        const init = (first.crop || '?').trim().slice(0, 1).toUpperCase();
        const dark = lum(first.fill) > 0.21;
        const pic = url
          ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(first.fill)}" data-dark="${dark ? '1' : '0'}">`
          : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(first.fill)}">${esc(init)}</span>`;
        const vars = b.fills.map(f => f.variety).filter(Boolean);
        const sub = magicTab === 'harvest'
          ? `${first.stagePick ? 'Harvest window open now' : 'Maturing · ' + (first.stagePct || 50) + '% grown'}`
          : (vars.length ? vars.join(' / ') : (G ? G.name : 'Standard'));
        return `<button type="button" class="co-mg-row" data-mg-bed="${esc(b.id)}" data-mg-planting="${esc(first.plantingId)}"><span class="co-bd-num">B${esc(b.n)}</span><span class="co-bd-dot">${pic}</span><span class="co-ask-meta"><b>${esc(first.crop)}${b.fills.length > 1 ? ` (${b.fills.length} halves)` : ''}</b><span>${esc(sub)}</span></span><span class="co-bd-tag${first.stagePick ? ' pick' : ''}">${esc(first.stage || 'Grow')}</span></button>`;
      }).join('') || '<div class="co-mg-empty">Drag this X-Ray Lens over any beds on the aerial map to decode them live.</div>';

      magicEl.innerHTML = `<div class="co-mg-bar" data-mg-drag="1"><b>⋮⋮ X-Ray · ${caught.length} ${caught.length === 1 ? 'bed' : 'beds'}</b><div class="co-mg-tabs">${tabs}</div></div><div class="co-mg-body">${rowsHtml}</div>`;
    }
    magicEl.hidden = false;

    // Subtle coral outline on the exact beds caught inside the Magic Lens aperture!
    let svg = '';
    for (const b of caught) {
      svg += `<rect class="co-hot-ring" x="${(b.box.l - 1.5).toFixed(1)}" y="${(b.box.t - 1.5).toFixed(1)}" width="${(b.box.w + 3).toFixed(1)}" height="${(b.box.h + 3).toFixed(1)}" rx="3"/>`;
    }
    return svg;
  }

  // ── IDEA 12 (LAB): 1D Horizontal Mac-Dock Fisheye Optical Accordion inside the garden plate ──
  function renderFisheye(gardens, over, obstacles, W, Hh, ox, oy) {
    const valid = g => g && !g.beds.some(b => b.cells) && g.beds.length >= 2;
    let G = null;
    if (feHover && feGardenId && valid(gardens.get(feGardenId))) {
      G = gardens.get(feGardenId);
    } else if (!pressed && over && valid(over)) {
      G = over;
      feGardenId = String(G.g.id);
      const plain0 = G.beds.filter(b => !b.cells);
      const up0 = plain0.filter(b => b.up).length >= plain0.length / 2;
      if (pointer) {
        const raw = up0 ? (pointer.x - G.box.l) / Math.max(1, G.box.w) : (pointer.y - G.box.t) / Math.max(1, G.box.h);
        feNorm = Math.max(0, Math.min(1, raw));
      }
    }
    if (!G || pressed) {
      fisheyeEl.hidden = true;
      return false;
    }

    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    const N = ordered.length;
    const focusF = feNorm * (N - 1), focusIdx = Math.round(focusF);

    let fw, fh, fx, fy;
    if (up) {
      fw = Math.min(W - 24, Math.max(G.box.w + 110, 420));
      fx = Math.max(10, Math.min(W - fw - 10, G.box.cx - fw / 2));
      const topMin = obstacles.reduce((y, o) => (o.r > fx - 4 && o.l < fx + fw + 4 && o.t < 150 ? Math.max(y, o.b + 6) : y), 10);
      fh = Math.max(132, Math.min(Hh - topMin - 76, G.box.h + 22));
      fy = Math.max(topMin, Math.min(Hh - fh - 74, G.box.cy - fh / 2));
    } else {
      fw = Math.min(W - 24, Math.max(G.box.w + 40, 340));
      fx = Math.max(10, Math.min(W - fw - 10, G.box.cx - fw / 2));
      const topMin = obstacles.reduce((y, o) => (o.r > fx - 4 && o.l < fx + fw + 4 && o.t < 150 ? Math.max(y, o.b + 6) : y), 10);
      fh = Math.max(180, Math.min(Hh - topMin - 76, G.box.h + 110));
      fy = Math.max(topMin, Math.min(Hh - fh - 74, G.box.cy - fh / 2));
    }

    const weights = ordered.map((_, i) => 1 + 10.5 * Math.exp(-((i - focusF) ** 2) / 1.55));
    const sumW = weights.reduce((a, w) => a + w, 0);
    const usable = Math.max(80, (up ? fw : fh) - 10 - (N - 1) * 2);

    const colsHtml = ordered.map((b, i) => {
      const w = weights[i], px = (w / sumW) * usable;
      const segs = bedSegments(b);
      const isFocus = i === focusIdx;
      const segsHtml = segs.map(seg => {
        const fl = Math.max(0.14, seg.frac).toFixed(3);
        const ink = seg.empty ? '' : `;background:${esc(seg.fill)};color:${lum(seg.fill) > 0.21 ? '#13241c' : '#ffffff'}`;
        let txt = '';
        if (up) {
          if (px >= 82) txt = seg.empty ? '<span>Empty</span>' : `<b>${esc(seg.crop)}</b>${seg.variety ? `<span>${esc(seg.variety)}</span>` : ''}`;
          else if (px >= 58) txt = seg.empty ? '<span>—</span>' : `<b>${esc(seg.crop)}</b>`;
          else if (px >= 20) txt = seg.empty ? '' : `<span class="co-fe-code">${esc(cropCode(seg.crop))}</span>`;
        } else {
          if (px >= 28) txt = seg.empty ? '<span>Empty</span>' : `<b>${esc(seg.crop)}</b>${seg.variety ? `<span>${esc(seg.variety)}</span>` : ''}`;
          else if (px >= 18) txt = seg.empty ? '' : `<b>${esc(seg.crop)}</b>`;
        }
        return `<div class="co-fe-seg${seg.empty ? ' empty' : ''}" data-fe-planting="${esc(seg.plantingId)}" style="flex:${fl}${ink}">${txt}</div>`;
      }).join('');
      const numTxt = px >= 13 || !up ? b.n : '';
      return `<div class="co-fe-col${isFocus ? ' focus' : ''}" data-fe-bed="${esc(b.id)}" style="flex:${w.toFixed(3)} 1 0"><div class="co-fe-num">${esc(numTxt)}</div><div class="co-fe-body">${segsHtml}</div></div>`;
    }).join('');

    fisheyeEl.className = 'co-fisheye' + (up ? '' : ' horiz');
    fisheyeEl.dataset.feHoriz = up ? '0' : '1';
    fisheyeEl.innerHTML = colsHtml;
    fisheyeEl.style.left = (ox + fx).toFixed(1) + 'px';
    fisheyeEl.style.top = (oy + fy).toFixed(1) + 'px';
    fisheyeEl.style.width = Math.round(fw) + 'px';
    fisheyeEl.style.height = Math.round(fh) + 'px';
    fisheyeEl.hidden = false;
    return true;
  }

  // ── IDEA 13 (LAB): Alternating Top & Bottom 0° Architectural CAD Dimension Rails ──
  function drawRails(G, hot, others, obstacles, W, Hh, deep) {
    let s = drawHorizontalSegments(G, deep);
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.length && plain.filter(b => b.up).length >= plain.length / 2;
    const pitch = gardenPitch(G);
    s += drawBedNumbers(G, hot, obstacles, W, Hh);
    if (!up) return { s, railsUsed: false };
    if (ftPx() < LOUPE_FAR || pitch < 14) {
      s += drawWideRunBlocks(G);
      return { s, railsUsed: false };
    }
    const gb = G.box;
    if (gb.t > Hh - 90 || gb.b < 70) return { s, railsUsed: false };

    const ordered = [...plain].sort((a, b) => a.box.cx - b.box.cx || a.box.cy - b.box.cy);
    const topItems = [], botItems = [];
    let parity = 0;

    // Group contiguous full-height single-fill beds of identical crop when >= 3 wide; otherwise split-bed aware Top/Bottom routing
    let i = 0;
    while (i < ordered.length) {
      const b = ordered[i];
      if (!b.fills.length) { i++; continue; }
      const isFullSingle = x => x.fills.length === 1 && Math.abs(x.fills[0].box.cy - x.box.cy) <= x.box.h * 0.12 && x.fills[0].box.h >= x.box.h * 0.72;
      if (isFullSingle(b)) {
        let j = i + 1;
        while (j < ordered.length && isFullSingle(ordered[j]) && ordered[j].fills[0].crop === b.fills[0].crop && ordered[j].box.l - ordered[j - 1].box.r < ordered[j - 1].box.w * 1.6) j++;
        const run = ordered.slice(i, j);
        if (run.length >= 3) {
          const u = union(run), f0 = run[0].fills[0];
          topItems.push({ x: (u.l + u.r) / 2, span: u, beds: run, label: `${f0.crop} ×${run.length}`, fill: f0.fill, bracket: true });
          i = j;
          continue;
        }
      }
      if (b.fills.length >= 2) {
        const sortedF = [...b.fills].sort((a, c) => a.box.t - c.box.t);
        const fTop = sortedF[0], fBot = sortedF[sortedF.length - 1];
        const sameCrop = fTop.crop === fBot.crop;
        const lblTop = sameCrop && fTop.variety ? fTop.variety : fTop.crop;
        const lblBot = sameCrop && fBot.variety ? fBot.variety : fBot.crop;
        topItems.push({ x: b.box.cx, beds: [b], label: `${b.n} · ${lblTop}`, fill: fTop.fill });
        botItems.push({ x: b.box.cx, beds: [b], label: `${b.n} · ${lblBot}`, fill: fBot.fill });
      } else {
        const f = b.fills[0];
        const lbl = f.variety && f.box.h < b.box.h * 0.75 ? f.variety : f.crop;
        const item = { x: b.box.cx, beds: [b], label: `${b.n} · ${lbl}`, fill: f.fill };
        if (f.box.cy < b.box.cy - b.box.h * 0.12) topItems.push(item);
        else if (f.box.cy > b.box.cy + b.box.h * 0.12) botItems.push(item);
        else (parity++ % 2 === 0 ? topItems : botItems).push(item);
      }
      i++;
    }

    const packRail = (items, above) => {
      const tierRight = [-1e9, -1e9, -1e9];
      const edgeY = above ? gb.t - 1 : gb.b + 1;
      const dir = above ? -1 : 1;
      for (const it of items.sort((a, b) => a.x - b.x)) {
        const isHot = !!hot && it.beds.includes(hot.b);
        const short = it.label.length > 20 ? it.label.slice(0, 19) + '…' : it.label;
        const tw = width(short, 'co-flag-text') + 18;
        const px = Math.max(8, Math.min(W - tw - 8, it.x - tw / 2));
        let chosen = -1, py = 0;
        for (let k = 0; k < 3; k++) {
          if (px < tierRight[k] + 5) continue;
          const cy = above ? (gb.t - 22 - k * 20) : (gb.b + 6 + k * 20);
          const pb = { l: px, r: px + tw, t: cy, b: cy + 18 };
          if (pb.t < 6 || pb.b > Hh - 68) continue;
          if (obstacles.some(o => hit(pb, o, 3)) || others.some(o => hit(pb, o.box, 3))) continue;
          chosen = k; py = cy; break;
        }
        if (chosen < 0) continue;
        tierRight[chosen] = px + tw;
        const stemEnd = above ? py + 18 : py;
        if (it.bracket && it.span) {
          const by = edgeY + dir * 7;
          s += `<path class="co-rail-stem${isHot ? ' hot' : ''}" d="M${(it.span.l + 3).toFixed(1)} ${edgeY.toFixed(1)}V${by.toFixed(1)}H${(it.span.r - 3).toFixed(1)}V${edgeY.toFixed(1)}M${it.x.toFixed(1)} ${by.toFixed(1)}V${stemEnd.toFixed(1)}"/>`;
        } else {
          s += `<line class="co-rail-stem${isHot ? ' hot' : ''}" x1="${it.x.toFixed(1)}" y1="${edgeY.toFixed(1)}" x2="${it.x.toFixed(1)}" y2="${stemEnd.toFixed(1)}"/>`;
          s += `<circle class="co-rail-anchor${isHot ? ' hot' : ''}" cx="${it.x.toFixed(1)}" cy="${edgeY.toFixed(1)}" r="2.4"/>`;
        }
        s += `<rect class="co-flag-box${isHot ? ' hot' : ''}" x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${tw.toFixed(1)}" height="18" rx="4"/>`;
        s += `<circle cx="${(px + 7).toFixed(1)}" cy="${(py + 9).toFixed(1)}" r="3.2" fill="${isHot ? '#ffffff' : esc(it.fill || '#999')}"/>`;
        s += `<text class="co-flag-text${isHot ? ' hot' : ''}" x="${(px + 14).toFixed(1)}" y="${(py + 9).toFixed(1)}">${esc(short)}</text>`;
      }
    };
    packRail(topItems, true);
    packRail(botItems, false);
    return { s, railsUsed: topItems.length > 0 || botItems.length > 0 };
  }

  // ── IDEA 14 (LAB): Apple Maps / National Geographic Dissolved Crop-Territory Cartography ──
  function drawBands(G, hot, obstacles, W, Hh, deep) {
    let s = drawHorizontalSegments(G, deep);
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.length && plain.filter(b => b.up).length >= plain.length / 2;
    s += drawBedNumbers(G, hot, obstacles, W, Hh);
    if (!up) return s;

    const runs = cropRuns(G).filter(it => !it.empty);
    if (!runs.length) return s;

    // Whole-farm zoom: show one crisp dominant territory summary across the garden
    if (ftPx() < LOUPE_FAR) {
      const biggest = [...runs].sort((a, b) => b.beds.length - a.beds.length)[0];
      const u = union(biggest.beds), uw = u.r - u.l, uh = u.b - u.t;
      const txt = biggest.beds.length > 1 ? `${biggest.crop.toUpperCase()} ×${biggest.beds.length}` : biggest.crop.toUpperCase();
      if (uw >= 34 && uh >= 24) {
        const light = lum(biggest.fill) <= 0.21;
        s += `<text class="co-band-sub${light ? ' light' : ''}" x="${((u.l + u.r) / 2).toFixed(1)}" y="${((u.t + u.b) / 2).toFixed(1)}">${esc(txt)}</text>`;
      }
      return s;
    }

    const soloRuns = [];
    for (const it of runs) {
      const u = union(it.beds), uw = u.r - u.l, uh = u.b - u.t;
      const isHot = !!hot && it.beds.includes(hot.b);
      if (it.beds.length >= 2 && uw >= 48 && uh >= 46) {
        const cx = (u.l + u.r) / 2, cy = (u.t + u.b) / 2;
        const vars = [...new Set(it.beds.flatMap(b => b.fills.map(f => f.variety)).filter(Boolean))];
        const sub = `${it.beds.length} BEDS` + (vars.length > 1 ? ` · ${vars.length} VAR` : vars.length === 1 ? ` · ${vars[0].slice(0, 12)}` : '');
        const light = lum(it.fill) <= 0.21;
        s += `<rect class="co-band-frame${isHot ? ' hot' : ''}" x="${(u.l + 1.5).toFixed(1)}" y="${(u.t + 1.5).toFixed(1)}" width="${(uw - 3).toFixed(1)}" height="${(uh - 3).toFixed(1)}" rx="5"/>`;
        s += `<text class="co-band-title${light ? ' light' : ''}" x="${cx.toFixed(1)}" y="${(cy - 8).toFixed(1)}">${esc(it.crop.toUpperCase())}</text>`;
        s += `<text class="co-band-sub${light ? ' light' : ''}" x="${cx.toFixed(1)}" y="${(cy + 10).toFixed(1)}">${esc(sub)}</text>`;
      } else {
        soloRuns.push(it);
      }
    }

    // Solo 1-bed territories: pack cleanly across calm horizontal strata with zero collisions
    if (soloRuns.length) {
      const bedTop = Math.min(...plain.map(x => x.box.t)), bedBot = Math.max(...plain.map(x => x.box.b));
      const strata = [0.16, 0.33, 0.50, 0.67, 0.84].map(fr => bedTop + (bedBot - bedTop) * fr);
      const laneRight = strata.map(() => -1e9);
      for (const it of soloRuns) {
        const u = union(it.beds), cx = (u.l + u.r) / 2;
        const isHot = !!hot && it.beds.includes(hot.b);
        const tw = Math.min(width(it.crop, 'co-pill-text') + 18, Math.max(66, G.box.w - 8));
        const px = Math.max(G.box.l + 4, Math.min(G.box.r - tw - 4, cx - tw / 2));
        let lane = -1;
        for (let k = 0; k < strata.length; k++) {
          if (px >= laneRight[k] + 5) { lane = k; break; }
        }
        if (lane < 0) continue;
        laneRight[lane] = px + tw;
        const py = strata[lane];
        const pb = { l: px, r: px + tw, t: py - 9, b: py + 10 };
        if (obstacles.some(o => hit(pb, o, 2))) continue;
        s += `<circle cx="${cx.toFixed(1)}" cy="${(py + 12).toFixed(1)}" r="2.6" fill="${isHot ? '#e4521b' : '#ffffff'}" stroke="#13241c" stroke-width="1"/>`;
        s += `<rect class="co-pill-box${isHot ? ' hot' : ''}" x="${px.toFixed(1)}" y="${(py - 9).toFixed(1)}" width="${tw.toFixed(1)}" height="19" rx="4"/>`;
        s += `<circle cx="${(px + 8).toFixed(1)}" cy="${(py + 0.5).toFixed(1)}" r="3.4" fill="${esc(it.fill || '#999')}"/>`;
        s += `<text class="co-pill-text${isHot ? ' hot' : ''}" x="${(px + 15).toFixed(1)}" y="${(py + 0.5).toFixed(1)}">${esc(it.crop)}</text>`;
      }
    }
    return s;
  }

  // ── IDEA 15 (LAB): Live Horizontal Laser Cross-Section & Harvest-Stage Scanner ──
  function renderSlice(G, hot) {
    if (!G || G.beds.some(b => b.cells)) {
      sliceEl.hidden = true;
      lastSliceKey = '';
      return '';
    }
    sliceGardenId = String(G.g.id);
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);

    // Track pointer smoothly along the garden length when hovering inside G
    if (pointer && pointer.x >= G.box.l && pointer.x <= G.box.r && pointer.y >= G.box.t && pointer.y <= G.box.b) {
      const raw = up ? (pointer.y - G.box.t) / Math.max(1, G.box.h) : (pointer.x - G.box.l) / Math.max(1, G.box.w);
      sliceFrac = Math.max(0.06, Math.min(0.94, raw));
    }

    const cut = up ? G.box.t + G.box.h * sliceFrac : G.box.l + G.box.w * sliceFrac;
    const litId = sliceHotBedId || (hot && hot.b && hot.b.id) || '';
    const sliced = ordered.map(b => {
      const f = b.fills.find(x => up ? (cut >= x.box.t - 1 && cut <= x.box.b + 1) : (cut >= x.box.l - 1 && cut <= x.box.r + 1)) || null;
      return { b, f };
    });

    const pctPos = Math.round(sliceFrac * 100);
    const posLabel = up ? `${pctPos}% from North` : `${pctPos}% from West`;
    const key = sliceGardenId + '|' + pctPos + '|' + sliced.map(x => x.b.id + ':' + (x.f ? x.f.plantingId + x.f.stage : 'E')).join(',');
    if (key !== lastSliceKey) {
      lastSliceKey = key;
      const cellsHtml = sliced.map(({ b, f }) => {
        const cropTxt = f ? f.crop : 'Empty';
        const varTxt = f ? (f.variety || '—') : 'open at cut';
        const stTxt = f ? (f.stage || 'In ground') : 'Open';
        const barCol = f ? (f.fill || '#6d8a74') : 'transparent';
        const barW = f ? Math.max(10, f.stagePct || 50) : 0;
        return `<button type="button" class="co-sl-cell${litId === b.id ? ' hot' : ''}" data-slice-bed="${esc(b.id)}" data-slice-planting="${esc(f ? f.plantingId : '')}"><div class="co-sl-top"><span class="co-sl-num">${esc(b.n)}</span><span class="co-sl-stage${f && f.stagePick ? ' pick' : ''}">${esc(stTxt)}</span></div><span class="co-sl-crop">${esc(cropTxt)}</span><span class="co-sl-var">${esc(varTxt)}</span><span class="co-sl-bar"><i style="width:${barW}%;background:${esc(barCol)}"></i></span></button>`;
      }).join('');
      sliceEl.innerHTML = `<div class="co-sl-head"><div class="co-sl-title"><b>${esc(G.name)}</b><span class="co-sl-pos">Section A–A′ · ${esc(posLabel)}</span></div><small>Glide ${up ? 'North ↔ South' : 'West ↔ East'} over the garden to slice split beds · click to inspect</small></div><div class="co-sl-row">${cellsHtml}</div>`;
    } else {
      for (const cell of sliceEl.querySelectorAll('.co-sl-cell')) {
        cell.classList.toggle('hot', cell.dataset.sliceBed === litId);
      }
    }
    sliceEl.hidden = false;

    // Draw crisp laser section line + A / A' end-caps + hovered bed highlight ring
    let svg = '';
    if (up) {
      const x0 = G.box.l - 12, x1 = G.box.r + 12;
      svg += `<line class="co-slice-under" x1="${x0.toFixed(1)}" y1="${cut.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${cut.toFixed(1)}"/>`;
      svg += `<line class="co-slice-line" x1="${x0.toFixed(1)}" y1="${cut.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${cut.toFixed(1)}"/>`;
      svg += `<rect class="co-slice-cap" x="${(x0 - 16).toFixed(1)}" y="${(cut - 8).toFixed(1)}" width="16" height="16" rx="4"/><text class="co-slice-cap-txt" x="${(x0 - 8).toFixed(1)}" y="${cut.toFixed(1)}">A</text>`;
      svg += `<rect class="co-slice-cap" x="${x1.toFixed(1)}" y="${(cut - 8).toFixed(1)}" width="18" height="16" rx="4"/><text class="co-slice-cap-txt" x="${(x1 + 9).toFixed(1)}" y="${cut.toFixed(1)}">A′</text>`;
    } else {
      const y0 = G.box.t - 12, y1 = G.box.b + 12;
      svg += `<line class="co-slice-under" x1="${cut.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${cut.toFixed(1)}" y2="${y1.toFixed(1)}"/>`;
      svg += `<line class="co-slice-line" x1="${cut.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${cut.toFixed(1)}" y2="${y1.toFixed(1)}"/>`;
      svg += `<rect class="co-slice-cap" x="${(cut - 8).toFixed(1)}" y="${(y0 - 16).toFixed(1)}" width="16" height="16" rx="4"/><text class="co-slice-cap-txt" x="${cut.toFixed(1)}" y="${(y0 - 8).toFixed(1)}">A</text>`;
      svg += `<rect class="co-slice-cap" x="${(cut - 9).toFixed(1)}" y="${y1.toFixed(1)}" width="18" height="16" rx="4"/><text class="co-slice-cap-txt" x="${cut.toFixed(1)}" y="${(y1 + 8).toFixed(1)}">A′</text>`;
    }
    if (sliceHotBedId) {
      const target = ordered.find(b => b.id === sliceHotBedId);
      if (target) svg += `<rect class="co-hot-ring" x="${(target.box.l - 1.5).toFixed(1)}" y="${(target.box.t - 1.5).toFixed(1)}" width="${(target.box.w + 3).toFixed(1)}" height="${(target.box.h + 3).toFixed(1)}" rx="3"/>`;
    }
    return svg;
  }

  // ── IDEA 16 (LAB): Barn-Wall Seed Packet Visual Photo Board ──
  function renderPackets(gardens, hot, W, Hh) {
    const visArea = g => {
      const x0 = Math.max(0, g.box.l), x1 = Math.min(W, g.box.r);
      const y0 = Math.max(0, g.box.t), y1 = Math.min(Hh, g.box.b);
      return Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
    };
    const visible = [...gardens.values()].filter(g => g.beds.length && visArea(g) > 100).sort((a, b) => visArea(b) - visArea(a));
    if (!visible.length) { packetsEl.hidden = true; lastPktKey = ''; return ''; }

    const focused = visible.length === 1 || (visible[0].box.w > W * 0.28 || visible[0].box.h > Hh * 0.42) ? [visible[0]] : visible;
    const scopeTitle = focused.length === 1 ? focused[0].name : `${focused.length} gardens in view`;

    const byCrop = new Map();
    for (const G of focused) {
      for (const b of G.beds) {
        for (const f of b.fills) {
          const cid = f.cropId || f.crop;
          if (!byCrop.has(cid)) {
            byCrop.set(cid, { cropId: cid, crop: f.crop, fill: f.fill, firstVarId: f.varietyId, beds: new Map(), vars: new Map() });
          }
          const grp = byCrop.get(cid);
          grp.beds.set(b.id, b);
          if (!grp.firstVarId && f.varietyId) grp.firstVarId = f.varietyId;
          const vname = f.variety || 'Standard';
          if (!grp.vars.has(vname)) grp.vars.set(vname, { name: vname, varietyId: f.varietyId, plantingId: f.plantingId, bedIds: new Set() });
          grp.vars.get(vname).bedIds.add(b.id);
        }
      }
    }

    const cards = [...byCrop.values()].sort((a, b) => b.beds.size - a.beds.size || a.crop.localeCompare(b.crop));
    if (!cards.length) { packetsEl.hidden = true; lastPktKey = ''; return ''; }

    const hotCropId = pktHotCropId || (hot && hot.cropId) || '';
    const key = scopeTitle + '|' + cards.map(c => `${c.cropId}:${c.beds.size}:${[...c.vars.keys()].join(',')}`).join(';');

    if (key !== lastPktKey) {
      lastPktKey = key;
      const gridHtml = cards.map(c => {
        const bedList = [...c.beds.values()];
        const ns = bedList.map(b => b.n).filter(x => x && x.length <= 4);
        const nn = ns.map(Number).filter(Number.isFinite).sort((a, b) => a - b);
        let bedBadge = `${bedList.length} ${bedList.length === 1 ? 'bed' : 'beds'}`;
        if (ns.length === bedList.length && nn.length === ns.length && nn.length > 0) {
          const consec = nn.every((x, idx) => !idx || x === nn[idx - 1] + 1);
          bedBadge = nn.length === 1 ? `Bed ${nn[0]}` : consec ? `Beds ${nn[0]}–${nn[nn.length - 1]}` : `${nn.length} beds`;
        }
        const url = thumbUrl(c.cropId, c.firstVarId);
        const init = (c.crop || '?').trim().slice(0, 1).toUpperCase();
        const dark = lum(c.fill) > 0.21;
        const media = url
          ? `<img src="${esc(url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(c.fill || '#5b7f64')}" data-dark="${dark ? '1' : '0'}">`
          : `<span class="co-pkt-init${dark ? ' dark' : ''}" style="background:${esc(c.fill || '#5b7f64')}">${esc(init)}</span>`;
        const allBedIds = bedList.map(b => b.id).join(',');
        const varList = [...c.vars.values()];
        const chips = varList.slice(0, 4).map(v => {
          const vBeds = [...v.bedIds].join(',');
          const vKey = `${c.cropId}|${v.name}`;
          return `<button type="button" class="co-pkt-chip${pktHotVarKey === vKey ? ' hot' : ''}" data-pkt-var="${esc(vKey)}" data-pkt-beds="${esc(vBeds)}" data-pkt-planting="${esc(v.plantingId)}" data-pkt-crop="${esc(c.cropId)}">${esc(v.name)}</button>`;
        }).join('') + (varList.length > 4 ? `<span class="co-pkt-chip">+${varList.length - 4} more</span>` : '');
        return `<div class="co-pkt${hotCropId === c.cropId ? ' hot' : ''}" data-pkt-crop="${esc(c.cropId)}" data-pkt-beds="${esc(allBedIds)}"><div class="co-pkt-media">${media}<span class="co-pkt-beds">${esc(bedBadge)}</span></div><div class="co-pkt-body"><div class="co-pkt-name"><i class="co-idx-sw" style="background:${esc(c.fill || '#6d8a74')}"></i><span>${esc(c.crop)}</span></div><div class="co-pkt-vars">${chips}</div></div></div>`;
      }).join('');
      const prevGrid = packetsEl.querySelector('.co-pkt-grid');
      const prevScroll = prevGrid ? prevGrid.scrollTop : 0;
      packetsEl.innerHTML = `<div class="co-pkt-head"><b>Seed Packets</b><small>${esc(scopeTitle)} · ${cards.length} crops</small></div><div class="co-pkt-grid">${gridHtml}</div>`;
      const newGrid = packetsEl.querySelector('.co-pkt-grid');
      if (newGrid && prevScroll) newGrid.scrollTop = prevScroll;
    } else {
      for (const card of packetsEl.querySelectorAll('.co-pkt')) {
        card.classList.toggle('hot', card.dataset.pktCrop === hotCropId);
      }
      for (const chip of packetsEl.querySelectorAll('.co-pkt-chip[data-pkt-var]')) {
        chip.classList.toggle('hot', chip.dataset.pktVar === pktHotVarKey);
      }
    }
    packetsEl.hidden = false;

    let ring = '';
    if (pktHotBeds.size) {
      for (const G of focused) {
        for (const b of G.beds) {
          if (!pktHotBeds.has(b.id)) continue;
          ring += `<rect class="co-hot-ring" x="${(b.box.l - 1.5).toFixed(1)}" y="${(b.box.t - 1.5).toFixed(1)}" width="${(b.box.w + 3).toFixed(1)}" height="${(b.box.h + 3).toFixed(1)}" rx="3"/>`;
        }
      }
    }
    return ring;
  }

  // ── IDEA 6 (NEW): Circular Crop Photo Medallions on beds & contiguous runs ──
  function renderPhotos(gardens, hot, obstacles, W, Hh, ox, oy) {
    const candidates = [];
    for (const G of gardens.values()) {
      if (G.box.r < 0 || G.box.l > W || G.box.b < 0 || G.box.t > Hh) continue;
      const pitch = gardenPitch(G);
      // 1. Split beds (2+ fills inside one bed): give each half/segment its own medallion
      for (const b of G.beds) {
        if (b.cells || b.fills.length <= 1) continue;
        for (const f of b.fills) {
          if (f.box.w < 13 || f.box.h < 20) continue;
          candidates.push({
            id: `f:${b.id}:${f.plantingId || f.cropId}`,
            x: f.box.cx, y: f.box.cy,
            crop: f.crop, cropId: f.cropId, varietyId: f.varietyId, fill: f.fill,
            count: 1,
            hot: !!(hot && hot.b === b && (!hot.f || hot.f === f))
          });
        }
      }
      // 2. Single-fill soil beds grouped into contiguous same-crop runs
      const singles = G.beds.filter(b => !b.cells && b.fills.length === 1);
      const up = singles.filter(b => b.up).length >= singles.length / 2;
      singles.sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
      const runs = [];
      let cur = null;
      for (const b of singles) {
        const f = b.fills[0], k = f.cropId || f.crop;
        const last = cur && cur.beds[cur.beds.length - 1];
        const near = last && (up ? b.box.l - last.box.r < last.box.w * 1.6 && Math.abs(b.box.cy - last.box.cy) < last.box.h * 0.3
          : b.box.t - last.box.b < last.box.h * 1.6 && Math.abs(b.box.cx - last.box.cx) < last.box.w * 0.3);
        if (cur && cur.k === k && near) { cur.beds.push(b); continue; }
        cur = { k, f, beds: [b] };
        runs.push(cur);
      }
      let stagger = 0;
      for (const run of runs) {
        const u = union(run.beds), uw = u.r - u.l, uh = u.b - u.t;
        if (run.beds.length >= 2) {
          if (uw < 20 && uh < 20) continue;
          candidates.push({
            id: `r:${run.beds[0].id}:${run.beds.length}`,
            x: (u.l + u.r) / 2, y: (u.t + u.b) / 2,
            crop: run.f.crop, cropId: run.f.cropId, varietyId: run.f.varietyId, fill: run.f.fill,
            count: run.beds.length,
            hot: !!(hot && run.beds.includes(hot.b))
          });
        } else {
          const b = run.beds[0], f = run.f;
          if (f.box.w < 12 || f.box.h < 20) continue;
          let y = f.box.cy, x = f.box.cx;
          if (b.up && pitch < 30 && f.box.h >= 78) {
            const frac = [0.28, 0.50, 0.72][stagger % 3];
            y = Math.max(f.box.t + 15, Math.min(f.box.b - 15, f.box.t + f.box.h * frac));
            stagger++;
          } else if (!b.up && pitch < 30 && f.box.w >= 78) {
            const frac = [0.28, 0.50, 0.72][stagger % 3];
            x = Math.max(f.box.l + 15, Math.min(f.box.r - 15, f.box.l + f.box.w * frac));
            stagger++;
          }
          candidates.push({
            id: `b:${b.id}`,
            x, y,
            crop: f.crop, cropId: f.cropId, varietyId: f.varietyId, fill: f.fill,
            count: 1,
            hot: !!(hot && hot.b === b)
          });
        }
      }
    }

    // Prioritize multi-bed runs first, then reject overlaps and UI chrome collisions
    candidates.sort((a, b) => b.count - a.count);
    const placed = [], kept = [];
    for (const c of candidates) {
      const mb = { l: c.x - 13, r: c.x + 13, t: c.y - 13, b: c.y + 13 };
      if (mb.l < 6 || mb.r > W - 6 || mb.t < 6 || mb.b > Hh - 54) continue;
      if (obstacles.some(o => hit(mb, o, 2)) || placed.some(p => hit(mb, p, 2))) continue;
      placed.push(mb);
      kept.push({ ...c, url: thumbUrl(c.cropId, c.varietyId) });
    }

    const key = kept.map(k => `${k.id}@${Math.round(ox + k.x)},${Math.round(oy + k.y)},${k.count},${k.url ? k.url.length : 0}`).join('|');
    if (key !== lastMedKey) {
      lastMedKey = key;
      medallionsEl.innerHTML = kept.map(m => {
        const init = (m.crop || '?').trim().slice(0, 1).toUpperCase();
        const dark = lum(m.fill) > 0.21;
        const inner = m.url
          ? `<img class="co-med-img" src="${esc(m.url)}" alt="" draggable="false" referrerpolicy="no-referrer" data-init="${esc(init)}" data-fill="${esc(m.fill || '#5b7f64')}" data-dark="${dark ? '1' : '0'}">`
          : `<span class="co-med-init${dark ? ' dark' : ''}" style="background:${esc(m.fill || '#5b7f64')}">${esc(init)}</span>`;
        const cnt = m.count > 1 ? `<span class="co-med-cnt">×${m.count}</span>` : '';
        return `<div class="co-med${m.hot ? ' hot' : ''}" data-med-id="${esc(m.id)}" style="left:${(ox + m.x).toFixed(1)}px;top:${(oy + m.y).toFixed(1)}px">${inner}${cnt}</div>`;
      }).join('');
    } else {
      const hotSet = new Set(kept.filter(k => k.hot).map(k => k.id));
      for (const node of medallionsEl.querySelectorAll('.co-med')) {
        node.classList.toggle('hot', hotSet.has(node.dataset.medId));
      }
    }
    medallionsEl.hidden = !kept.length;
  }

  // ── IDEA 7 (NEW): Tactile Vinyl-Crate Riffle (in-place bed fan-out on hover) ──
  function renderRiffle(hot, gardens, obstacles, W, Hh, ox, oy) {
    if (!hot || !hot.b || hot.b.cells || !hot.b.up || pressed) {
      riffleEl.hidden = true;
      return false;
    }
    const b = hot.b, G = gardens.get(b.garden), segs = bedSegments(b);
    const rw = 156, headH = 23;
    const rx = Math.max(8, Math.min(W - rw - 8, b.box.cx - rw / 2));
    const topMin = obstacles.reduce((y, o) => (o.r > rx - 4 && o.l < rx + rw + 4 && o.t < 130 ? Math.max(y, o.b + 6) : y), 10);
    const maxH = Math.max(96, Hh - topMin - 72);
    const bodyH = Math.max(b.box.h, segs.length * 40, 68);
    const rh = Math.min(maxH, bodyH + headH);
    const idealTop = b.box.h >= bodyH ? b.box.t - headH : b.box.cy - rh / 2;
    const ry = Math.max(topMin, Math.min(Hh - rh - 72, idealTop));

    const segHtml = segs.map(seg => {
      const fl = Math.max(0.18, seg.frac).toFixed(3);
      if (seg.empty) return `<div class="co-rif-seg empty" style="flex:${fl}"><b>Empty</b><span>open bed</span></div>`;
      const ink = lum(seg.fill) > 0.21 ? '#13241c' : '#ffffff';
      return `<div class="co-rif-seg" style="flex:${fl};background:${esc(seg.fill)};color:${ink}"><b>${esc(seg.crop)}</b>${seg.variety ? `<span>${esc(seg.variety)}</span>` : ''}</div>`;
    }).join('');
    riffleEl.innerHTML = `<div class="co-rif-head"><span>Bed ${esc(b.n)}</span><small>${esc(G ? G.name : '')}</small></div><div class="co-rif-body">${segHtml}</div>`;
    riffleEl.style.left = (ox + rx).toFixed(1) + 'px';
    riffleEl.style.top = (oy + ry).toFixed(1) + 'px';
    riffleEl.style.height = Math.round(rh) + 'px';
    riffleEl.hidden = false;
    return true;
  }

  // ── IDEA 9 (NEW): 90° Leveled Horizontal Garden Blueprint Sheet ──
  function renderLevel(G, hot) {
    if (!G || G.beds.some(b => b.cells)) {
      levelEl.hidden = true;
      lastLvlKey = '';
      return '';
    }
    levelGardenId = String(G.g.id);
    const plain = G.beds.filter(b => !b.cells);
    const up = plain.filter(b => b.up).length >= plain.length / 2;
    const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
    const litId = levelHotBedId || (hot && hot.b && hot.b.id) || '';

    const key = levelGardenId + '|' + (up ? 'U' : 'H') + '|' + ordered.map(b => b.id + ':' + b.fills.map(f => f.cropId + f.variety + f.fill).join(',')).join(';');
    if (key !== lastLvlKey) {
      lastLvlKey = key;
      const compass = up ? 'S ← · → N · 90° leveled' : 'W ← · → E · level';
      const rowsHtml = ordered.map(b => {
        // 90° clockwise rotation of a North-up vertical garden places Bed 1 (West) at top and North at right (S → N)
        const segs = up ? bedSegments(b).reverse() : bedSegments(b);
        const bar = segs.map(seg => {
          const fl = Math.max(0.12, seg.frac).toFixed(3);
          if (seg.empty) return `<span class="co-lvl-seg empty" style="flex:${fl}">Empty</span>`;
          const ink = lum(seg.fill) > 0.21 ? '#13241c' : '#ffffff';
          const lbl = seg.variety ? `${seg.crop} · ${seg.variety}` : seg.crop;
          return `<span class="co-lvl-seg" data-lvl-planting="${esc(seg.plantingId)}" style="flex:${fl};background:${esc(seg.fill)};color:${ink}">${esc(lbl)}</span>`;
        }).join('');
        return `<button type="button" class="co-lvl-row${litId === b.id ? ' hot' : ''}" data-lvl-bed="${esc(b.id)}"><span class="co-lvl-num">${esc(b.n)}</span><span class="co-lvl-bar">${bar}</span></button>`;
      }).join('');
      levelEl.innerHTML = `<div class="co-lvl-head"><div class="co-lvl-title"><b>${esc(G.name)}</b><span class="co-lvl-compass">${compass}</span></div><button type="button" class="co-lvl-close" data-lvl-close="1" title="Close leveled sheet" aria-label="Close">×</button></div><div class="co-lvl-rows">${rowsHtml}</div>`;
    } else {
      for (const row of levelEl.querySelectorAll('.co-lvl-row')) {
        row.classList.toggle('hot', row.dataset.lvlBed === litId);
      }
    }
    levelEl.hidden = false;

    let ring = '';
    if (levelHotBedId) {
      const target = ordered.find(b => b.id === levelHotBedId);
      if (target) ring += `<rect class="co-hot-ring" x="${(target.box.l - 1.5).toFixed(1)}" y="${(target.box.t - 1.5).toFixed(1)}" width="${(target.box.w + 3).toFixed(1)}" height="${(target.box.h + 3).toFixed(1)}" rx="3"/>`;
    }
    return ring;
  }

  // ── IDEA 10 (NEW): Cross-Farm Crop Spotlight Veil & Horizontal Pills ──
  function drawSpotlight(gardens, beds, hot, obstacles, W, Hh) {
    const target = libSpot && libSpot.cropId
      ? { cropId: libSpot.cropId, varietyId: libSpot.varietyId || '' }
      : (hot && hot.cropId ? { cropId: hot.cropId, varietyId: '' } : null);

    if (!target) {
      spotHintEl.innerHTML = '<span>Hover any bed or Crop library row to spotlight a crop across the farm</span>';
      spotHintEl.hidden = false;
      return '';
    }

    const eng = App.state.engine;
    const matchedFills = [], matchedBeds = new Set(), matchedGardens = new Set();
    let cropName = '', varietyName = '', color = '';

    for (const b of beds) {
      for (const f of b.fills) {
        if (f.cropId !== target.cropId) continue;
        if (target.varietyId && f.varietyId !== target.varietyId) continue;
        matchedFills.push({ b, f });
        matchedBeds.add(b.id);
        matchedGardens.add(b.garden);
        if (!cropName) cropName = f.crop;
        if (!varietyName && target.varietyId && f.variety) varietyName = f.variety;
        if (!color && f.fill) color = f.fill;
      }
    }

    if (!cropName && eng) {
      const c = eng.crop(target.cropId);
      if (c) { cropName = c.name; color = color || eng.cropColor(c); }
      if (target.varietyId && App.state.plan && App.state.plan.varieties) {
        const v = App.state.plan.varieties.find(x => String(x.id) === String(target.varietyId));
        if (v) varietyName = v.name;
      }
    }
    const labelTitle = varietyName ? `${cropName} · ${varietyName}` : (cropName || 'Crop');

    if (!matchedFills.length) {
      spotHintEl.innerHTML = `<i class="co-spot-dot" style="background:${esc(color || '#6d8a74')}"></i><span>${esc(labelTitle)} · not in the ground on this date</span>`;
      spotHintEl.hidden = false;
      return `<rect class="co-spot-veil" x="0" y="0" width="${W}" height="${Hh}"/>`;
    }

    let cutouts = '', rings = '';
    for (const { b, f } of matchedFills) {
      const pad = b.cells ? 1.5 : 2.5;
      cutouts += `<rect x="${(f.box.l - pad).toFixed(1)}" y="${(f.box.t - pad).toFixed(1)}" width="${(f.box.w + pad * 2).toFixed(1)}" height="${(f.box.h + pad * 2).toFixed(1)}" rx="3" fill="#000000"/>`;
      rings += `<rect class="co-hot-ring" x="${(f.box.l - 1.5).toFixed(1)}" y="${(f.box.t - 1.5).toFixed(1)}" width="${(f.box.w + 3).toFixed(1)}" height="${(f.box.h + 3).toFixed(1)}" rx="3"/>`;
    }

    // Place greedy non-overlapping horizontal callout pills for each matching cluster per garden
    let pills = '';
    const placedPills = [];
    for (const gid of matchedGardens) {
      const G = gardens.get(gid);
      if (!G || G.box.r < 0 || G.box.l > W || G.box.b < 0 || G.box.t > Hh) continue;
      const gBeds = G.beds.filter(b => matchedBeds.has(b.id));
      if (!gBeds.length) continue;
      // Split into contiguous clusters within the garden
      const up = gBeds.filter(b => b.up).length >= gBeds.length / 2;
      const sorted = [...gBeds].sort((a, b) => up ? a.box.cx - b.box.cx : a.box.cy - b.box.cy);
      const clusters = [];
      let cur = null;
      for (const b of sorted) {
        const last = cur && cur[cur.length - 1];
        const near = last && (up ? b.box.l - last.box.r < Math.max(last.box.w * 2, 18) : b.box.t - last.box.b < Math.max(last.box.h * 2, 18));
        if (cur && near) cur.push(b); else { cur = [b]; clusters.push(cur); }
      }
      for (const cl of clusters) {
        const u = union(cl), cx = (u.l + u.r) / 2, cy = (u.t + u.b) / 2;
        const ns = cl.map(b => b.n).filter(x => x && x.length <= 4);
        const nn = ns.map(Number);
        const numTxt = !ns.length ? '' : ns.length === 1 ? ns[0] : nn.every((x, i) => Number.isFinite(x) && (!i || x === nn[i - 1] + 1)) ? `${ns[0]}–${ns[ns.length - 1]}` : '';
        const vars = [...new Set(cl.flatMap(b => b.fills.filter(f => f.cropId === target.cropId).map(f => f.variety)).filter(Boolean))];
        const detail = matchedGardens.size > 1
          ? `${G.name}${numTxt ? ' · ' + numTxt : ''}`
          : (vars.length === 1 ? `${numTxt ? numTxt + ' · ' : ''}${vars[0]}` : `${G.name}${numTxt ? ' · ' + numTxt : ''}`);
        const txt = cl.length > 1 ? `${detail} ×${cl.length}` : detail;
        const tw = Math.min(width(txt, 'co-pill-text') + 20, 210);
        const tries = [
          [cx - tw / 2, u.t - 24],
          [cx - tw / 2, u.b + 6],
          [u.r + 8, cy - 9.5],
          [u.l - tw - 8, cy - 9.5],
          [cx - tw / 2, cy - 9.5]
        ];
        for (const [rawX, rawY] of tries) {
          const px = Math.max(8, Math.min(W - tw - 8, rawX));
          const py = Math.max(8, Math.min(Hh - 96, rawY));
          const pb = { l: px, r: px + tw, t: py, b: py + 19 };
          if (obstacles.some(o => hit(pb, o, 3)) || placedPills.some(o => hit(pb, o, 3))) continue;
          placedPills.push(pb);
          pills += `<rect class="co-pill-box" x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${tw.toFixed(1)}" height="19" rx="4"/>`;
          pills += `<circle cx="${(px + 8).toFixed(1)}" cy="${(py + 9.5).toFixed(1)}" r="3.4" fill="${esc(color || '#6d8a74')}"/>`;
          pills += `<text class="co-pill-text" x="${(px + 15).toFixed(1)}" y="${(py + 9.5).toFixed(1)}">${esc(txt)}</text>`;
          break;
        }
      }
    }

    spotHintEl.innerHTML = `<i class="co-spot-dot" style="background:${esc(color || '#6d8a74')}"></i><span>${esc(labelTitle)} · ${matchedBeds.size} ${matchedBeds.size === 1 ? 'bed' : 'beds'} across ${matchedGardens.size} ${matchedGardens.size === 1 ? 'garden' : 'gardens'}</span>`;
    spotHintEl.hidden = false;
    return `<defs><mask id="coSpotMask"><rect x="0" y="0" width="${W}" height="${Hh}" fill="#ffffff"/>${cutouts}</mask></defs><rect class="co-spot-veil" x="0" y="0" width="${W}" height="${Hh}" mask="url(#coSpotMask)"/>${rings}${pills}`;
  }

  // ── IDEA 11 (NEW): Monocle / Editorial Right-Rail Field Index ──
  function renderIndex(gardens, hot, W, Hh) {
    const visArea = g => {
      const x0 = Math.max(0, g.box.l), x1 = Math.min(W, g.box.r);
      const y0 = Math.max(0, g.box.t), y1 = Math.min(Hh, g.box.b);
      return Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
    };
    const visible = [...gardens.values()]
      .filter(g => g.beds.length && visArea(g) > 100)
      .sort((a, b) => visArea(b) - visArea(a));

    if (!visible.length) {
      indexEl.hidden = true;
      lastIdxKey = '';
      return '';
    }

    const sections = visible.map(G => ({ G, items: lines(G) }));
    const key = sections.map(sec => sec.G.g.id + ':' + sec.items.map(it => `${it.kind}|${it.num || it.count}|${it.crop}|${it.variety}`).join(',')).join(';');
    const hotBedId = hot && hot.b ? hot.b.id : '';
    const hotCrop = hot && hot.crop ? hot.crop : '';

    if (key !== lastIdxKey) {
      lastIdxKey = key;
      const totalBeds = visible.reduce((a, G) => a + G.beds.length, 0);
      const bodyHtml = sections.map(({ G, items }) => {
        const isCells = G.beds.some(b => b.cells);
        const rows = items.map(it => {
          const bedIds = it.beds.map(b => b.id).join(',');
          const sw = `<i class="co-idx-sw${it.fill ? '' : ' none'}"${it.fill ? ` style="background:${esc(it.fill)}"` : ''}></i>`;
          const num = it.kind === 'cells' ? `×${it.count}` : (it.num || '·');
          const txt = it.variety ? `<b>${esc(it.crop)}</b> <span>${esc(it.variety)}</span>` : `<b>${esc(it.crop)}</b>`;
          const lit = (hotBedId && it.beds.some(b => b.id === hotBedId) && (it.kind !== 'cells' || hotCrop === it.crop)) ||
            (idxHotBeds.size && it.beds.some(b => idxHotBeds.has(b.id)) && (it.kind !== 'cells' || idxHotCrop === it.crop));
          return `<button type="button" class="co-idx-row${lit ? ' hot' : ''}" data-idx-beds="${esc(bedIds)}" data-idx-garden="${esc(G.g.id)}"${it.kind === 'cells' ? ` data-idx-crop="${esc(it.crop)}"` : ''}>${sw}<span class="co-idx-num">${esc(num)}</span><span class="co-idx-txt">${txt}</span></button>`;
        }).join('');
        return `<button type="button" class="co-idx-g" data-idx-zoom="${esc(G.g.id)}" title="Zoom to ${esc(G.name)}"><span>${esc(G.name)}</span><span>${isCells ? `${items.reduce((a, x) => a + (x.count || 0), 0)} spaces` : `${G.beds.length} beds`}</span></button>${rows}`;
      }).join('');
      const prevBody = indexEl.querySelector('.co-idx-body');
      const prevScroll = prevBody ? prevBody.scrollTop : 0;
      indexEl.innerHTML = `<div class="co-idx-head"><b>Field Index</b><small>${visible.length} ${visible.length === 1 ? 'garden' : 'gardens'} · ${totalBeds} beds</small></div><div class="co-idx-body">${bodyHtml}</div>`;
      const newBody = indexEl.querySelector('.co-idx-body');
      if (newBody && prevScroll) newBody.scrollTop = prevScroll;
    } else {
      for (const row of indexEl.querySelectorAll('.co-idx-row')) {
        const ids = (row.dataset.idxBeds || '').split(',').filter(Boolean);
        const rc = row.dataset.idxCrop || '';
        const byMap = !!hotBedId && ids.includes(hotBedId) && (!rc || rc === hotCrop);
        const byIdx = idxHotBeds.size > 0 && ids.some(id => idxHotBeds.has(id)) && (!rc || rc === idxHotCrop);
        row.classList.toggle('hot', byMap || byIdx);
      }
    }
    indexEl.hidden = false;

    // Cross-highlight hovered Field Index row directly on the aerial map
    let ring = '';
    if (idxHotBeds.size) {
      if (idxHotCrop && idxHotGardenId) {
        const G = gardens.get(idxHotGardenId);
        const hitItem = G && lines(G).find(it => it.kind === 'cells' && it.crop === idxHotCrop);
        if (hitItem && hitItem.boxes) {
          for (const bx of hitItem.boxes) ring += `<rect class="co-hot-ring" x="${(bx.l - 1).toFixed(1)}" y="${(bx.t - 1).toFixed(1)}" width="${(bx.w + 2).toFixed(1)}" height="${(bx.h + 2).toFixed(1)}" rx="2"/>`;
        }
      } else {
        for (const G of visible) {
          for (const b of G.beds) {
            if (!idxHotBeds.has(b.id)) continue;
            ring += `<rect class="co-hot-ring" x="${(b.box.l - 1.5).toFixed(1)}" y="${(b.box.t - 1.5).toFixed(1)}" width="${(b.box.w + 3).toFixed(1)}" height="${(b.box.h + 3).toFixed(1)}" rx="3"/>`;
          }
        }
      }
    }
    return ring;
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
    if (!G) { stripEl.hidden = true; lastStripKey = ''; return ''; }
    stripGardenId = String(G.g.id);
    const isCells = G.beds.some(b => b.cells);
    const items = isCells ? lines(G).filter(it => it.kind === 'cells') : [...G.beds].sort((a, b) => (a.up ? a.box.cx - b.box.cx : a.box.cy - b.box.cy));
    const litCrop = stripHotCrop || (hot && hot.crop) || '';
    const litId = stripHotBedId || (hot && hot.b && hot.b.id) || '';
    const key = stripGardenId + '|' + (isCells ? items.map(it => it.crop + it.count).join(',') : items.map(b => b.id + ':' + b.fills.map(f => f.crop + f.variety).join('/')).join(','));

    if (key !== lastStripKey) {
      lastStripKey = key;
      let cellsHtml = '';
      if (isCells) {
        cellsHtml = items.map(it => `<button type="button" class="co-strip-cell${litCrop === it.crop ? ' hot' : ''}" data-strip-crop="${esc(it.crop)}"><div class="co-strip-top"><span class="co-strip-num">×${it.count}</span><i class="co-sw" style="background:${esc(it.fill || '#ccc')}"></i></div><span class="co-strip-crop">${esc(it.crop)}</span><span class="co-strip-var">${esc(it.variety || '—')}</span></button>`).join('');
      } else {
        cellsHtml = items.map(b => {
          const crops = [...new Set(b.fills.map(f => f.crop))], vars = [...new Set(b.fills.map(f => f.variety).filter(Boolean))];
          const cropTxt = crops.length ? crops.join(' / ') : 'Empty';
          const varTxt = crops.length === 1 && vars.length ? vars.join(', ') : (crops.length > 1 ? 'split bed' : '—');
          const fill = b.fills[0] ? b.fills[0].fill : '';
          return `<button type="button" class="co-strip-cell${litId === b.id ? ' hot' : ''}" data-strip-bed="${esc(b.id)}"><div class="co-strip-top"><span class="co-strip-num">${esc(b.n)}</span><i class="co-sw${fill ? '' : ' co-none'}"${fill ? ` style="background:${esc(fill)}"` : ''}></i></div><span class="co-strip-crop">${esc(cropTxt)}</span><span class="co-strip-var">${esc(varTxt)}</span></button>`;
        }).join('');
      }
      stripEl.innerHTML = `<div class="co-strip-head"><b>${esc(G.name)}</b><small>${items.length} ${isCells ? 'crops' : 'beds'} · hover to highlight, click to inspect</small></div><div class="co-strip-row">${cellsHtml}</div>`;
    } else {
      for (const cell of stripEl.querySelectorAll('.co-strip-cell')) {
        const isOn = isCells ? cell.dataset.stripCrop === litCrop : cell.dataset.stripBed === litId;
        cell.classList.toggle('hot', isOn);
      }
    }
    stripEl.hidden = false;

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
    if (!pointer || pressed || !loupeOn || mode === 'claude' || mode === 'spotlight' || mode === 'compass' || mode === 'tilt' || mode === 'metro' || mode === 'walk' || (fisheyeEl && !fisheyeEl.hidden) || ftPx() >= LOUPE_FAR || map.classList.contains('lens-on')) {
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
    const ox = M.left - H.left, oy = M.top - H.top;
    layer.style.left = ox + 'px'; layer.style.top = oy + 'px';
    layer.setAttribute('width', M.width); layer.setAttribute('height', M.height);
    const on = $('mapLabelToggle') ? $('mapLabelToggle').getAttribute('aria-pressed') !== 'false' : true;
    const active = on && !document.body.dataset.layout && App.state.view === 'map' && !!App.state.plan;
    if (switcher) switcher.hidden = !active;
    const clearAll = () => {
      layer.querySelector('.co-ink').innerHTML = '';
      list.hidden = true; lens.hidden = true; stripEl.hidden = true; loupeEl.hidden = true;
      medallionsEl.hidden = true; riffleEl.hidden = true; levelEl.hidden = true; spotHintEl.hidden = true; indexEl.hidden = true;
      fisheyeEl.hidden = true; sliceEl.hidden = true; packetsEl.hidden = true;
      compassEl.hidden = true; tiltEl.hidden = true; metroEl.hidden = true; loomBarEl.hidden = true; walkEl.hidden = true;
      unfoldEl.hidden = true; canopyKeyEl.hidden = true; canopyLensEl.hidden = true; sigBarEl.hidden = true;
      chronoTopEl.hidden = true; chronoHandleEl.hidden = true; chronoHudEl.hidden = true; prismEl.hidden = true;
      axonEl.hidden = true; profileEl.hidden = true; quiltEl.hidden = true; scoreEl.hidden = true;
      askEl.hidden = true; morphHudEl.hidden = true; morphCardsEl.hidden = true; boardEl.hidden = true; crewEl.hidden = true; magicEl.hidden = true;
      document.body.classList.remove('co-focus', 'co-loupe-on', 'co-strip-open', 'co-slice-open', 'co-walk-open', 'co-chrono-open', 'co-profile-open');
    };
    if (!active) return clearAll();

    const { gardens, beds } = read();
    gardensNow = gardens;
    const W = M.width, Hh = M.height;
    let over = null, hot = null;
    if (pointer) {
      for (const G of gardens.values()) { const b = G.box; if (pointer.x >= b.l && pointer.x <= b.r && pointer.y >= b.t && pointer.y <= b.b && (!over || b.w * b.h < over.box.w * over.box.h)) over = G; }
      for (const b of beds) {
        if (pointer.x >= b.box.l && pointer.x <= b.box.r && pointer.y >= b.box.t && pointer.y <= b.box.b) {
          const f = b.fills.find(x => pointer.x >= x.box.l && pointer.x <= x.box.r && pointer.y >= x.box.t && pointer.y <= x.box.b);
          hot = { b, f: f || null, crop: f && f.crop, cropId: f && f.cropId, varietyId: f && f.varietyId };
        }
      }
    }

    if (mode === 'claude') {
      stripEl.hidden = true; loupeEl.hidden = true; medallionsEl.hidden = true; riffleEl.hidden = true; levelEl.hidden = true; spotHintEl.hidden = true; indexEl.hidden = true;
      fisheyeEl.hidden = true; sliceEl.hidden = true; packetsEl.hidden = true;
      compassEl.hidden = true; tiltEl.hidden = true; metroEl.hidden = true; loomBarEl.hidden = true; walkEl.hidden = true;
      unfoldEl.hidden = true; canopyKeyEl.hidden = true; canopyLensEl.hidden = true; sigBarEl.hidden = true;
      chronoTopEl.hidden = true; chronoHandleEl.hidden = true; chronoHudEl.hidden = true; prismEl.hidden = true;
      axonEl.hidden = true; profileEl.hidden = true; quiltEl.hidden = true; scoreEl.hidden = true;
      askEl.hidden = true; morphHudEl.hidden = true; morphCardsEl.hidden = true; boardEl.hidden = true; crewEl.hidden = true; magicEl.hidden = true;
      document.body.classList.remove('co-loupe-on', 'co-strip-open', 'co-slice-open', 'co-walk-open', 'co-chrono-open', 'co-profile-open');
      paintClaude(gardens, beds, over, hot, W, Hh);
      return;
    }

    // Hide overlays belonging to other modes up front so uiObstacles(M) sees exact active docked panels
    lens.hidden = true;
    if (mode !== 'photos') { medallionsEl.hidden = true; lastMedKey = ''; }
    if (mode !== 'riffle') riffleEl.hidden = true;
    if (mode !== 'fisheye') { fisheyeEl.hidden = true; feHover = false; }
    if (mode !== 'level') { levelEl.hidden = true; lastLvlKey = ''; }
    if (mode !== 'strip') { stripEl.hidden = true; lastStripKey = ''; document.body.classList.remove('co-strip-open'); }
    if (mode !== 'slice') { sliceEl.hidden = true; lastSliceKey = ''; document.body.classList.remove('co-slice-open'); }
    if (mode !== 'walk') { walkEl.hidden = true; lastWalkKey = ''; document.body.classList.remove('co-walk-open'); }
    if (mode !== 'index') { indexEl.hidden = true; lastIdxKey = ''; }
    if (mode !== 'packets') { packetsEl.hidden = true; lastPktKey = ''; }
    if (mode !== 'compass') { compassEl.hidden = true; lastCompassWorldKey = ''; }
    if (mode !== 'tilt') { tiltEl.hidden = true; lastTiltKey = ''; }
    if (mode !== 'metro') { metroEl.hidden = true; lastMetroKey = ''; }
    if (mode !== 'loom') { loomBarEl.hidden = true; lastLoomKey = ''; }
    if (mode !== 'unfold' && mode !== 'morph') { unfoldEl.hidden = true; lastUnfoldKey = ''; }
    if (mode !== 'canopy') { canopyKeyEl.hidden = true; canopyLensEl.hidden = true; lastCanopyKey = ''; }
    if (mode !== 'signal') { sigBarEl.hidden = true; lastSigBarKey = ''; }
    if (mode !== 'chrono') { chronoTopEl.hidden = true; chronoHandleEl.hidden = true; chronoHudEl.hidden = true; lastChronoKey = ''; document.body.classList.remove('co-chrono-open'); }
    if (mode !== 'prism') { prismEl.hidden = true; lastPrismKey = ''; }
    if (mode !== 'axon') { axonEl.hidden = true; lastAxonKey = ''; }
    if (mode !== 'profile') { profileEl.hidden = true; lastProfileKey = ''; document.body.classList.remove('co-profile-open'); }
    if (mode !== 'quilt') { quiltEl.hidden = true; lastQuiltKey = ''; }
    if (mode !== 'score') { scoreEl.hidden = true; lastScoreKey = ''; }
    if (mode !== 'ask') { askEl.hidden = true; lastAskKey = ''; }
    if (mode !== 'morph') { morphHudEl.hidden = true; morphCardsEl.hidden = true; lastMorphKey = ''; }
    if (mode !== 'board') { boardEl.hidden = true; lastBoardKey = ''; }
    if (mode !== 'crew') { crewEl.hidden = true; lastCrewKey = ''; }
    if (mode !== 'lens') { magicEl.hidden = true; lastMagicKey = ''; }
    if (mode !== 'spotlight' && mode !== 'riffle' && mode !== 'level' && mode !== 'fisheye' && mode !== 'slice' && mode !== 'tilt' && mode !== 'loom' && mode !== 'walk' && mode !== 'unfold' && mode !== 'chrono' && mode !== 'prism' && mode !== 'axon' && mode !== 'halo' && mode !== 'profile' && mode !== 'score') spotHintEl.hidden = true;

    const lensOn = map.classList.contains('lens-on');
    const deep = ftPx() >= 5.5;
    let ringSvg = '', hideTip = false;

    // Full-stage views (Compass 90° aerial map, Metro topological subway map, Board Operating Canvas)
    if (!lensOn && mode === 'compass') {
      list.hidden = true;
      document.body.classList.add('co-focus');
      layer.querySelector('.co-ink').innerHTML = '';
      renderCompass(uiObstacles(M), W, Hh);
      renderLoupe(gardens, beds, hot, W, Hh);
      return;
    }
    if (!lensOn && mode === 'metro') {
      list.hidden = true;
      document.body.classList.add('co-focus');
      layer.querySelector('.co-ink').innerHTML = '';
      renderMetro(gardens);
      renderLoupe(gardens, beds, hot, W, Hh);
      return;
    }
    if (!lensOn && mode === 'board') {
      list.hidden = true;
      document.body.classList.add('co-focus');
      layer.querySelector('.co-ink').innerHTML = '';
      renderBoard(gardens, beds);
      renderLoupe(gardens, beds, hot, W, Hh);
      return;
    }

    // 1. Render docked panels FIRST so uiObstacles(M) knows their exact bounds
    const flagSideByGarden = new Map();
    if (!lensOn && mode === 'axon') {
      const axG = pickFocusedGarden(gardens, over, axonHover, axonGardenId, W, Hh, true);
      hideTip = !!axG;
      ringSvg += renderAxon(axG, hot);
      if (!axG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to view its 3D isometric raised-bed sculpture</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'profile') {
      const pfG = pickFocusedGarden(gardens, over, profileHover, profileGardenId, W, Hh, true);
      hideTip = !!pfG;
      document.body.classList.toggle('co-profile-open', !!pfG);
      ringSvg += renderProfile(pfG, hot, W, Hh);
      if (!pfG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to view its above-ground &amp; underground soil cross-section</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'score') {
      const scG = pickFocusedGarden(gardens, over, scoreHover || !!scoreDrag, scoreGardenId, W, Hh, true);
      hideTip = !!scG;
      ringSvg += renderScore(scG, hot);
      if (!scG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to view its full-season phenology score</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'unfold') {
      const ufG = pickFocusedGarden(gardens, over, unfoldHover, unfoldGardenId, W, Hh, true);
      hideTip = !!ufG;
      ringSvg += renderUnfold(ufG, hot, W, Hh, ox, oy);
      if (!ufG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to unfold its horizontal accordion drafting plate</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'chrono') {
      const chG = pickFocusedGarden(gardens, over, chronoHover || !!chronoDrag, chronoGardenId, W, Hh, true);
      hideTip = !!chG;
      document.body.classList.toggle('co-chrono-open', !!chG);
      if (chG) flagSideByGarden.set(chG.g.id, 'above');
      ringSvg += renderChrono(chG, W, Hh, ox, oy);
      if (!chG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to wipe Today ↔ Future across beds</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'prism') {
      const prG = pickFocusedGarden(gardens, over, prismHover, prismGardenId, W, Hh, true);
      hideTip = !!prG;
      ringSvg += renderPrism(prG, hot, W, Hh);
      if (!prG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to explode its crop families into translucent glass layers</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'strip') {
      const stripG = pickFocusedGarden(gardens, over, stripHover, stripGardenId, W, Hh, false);
      hideTip = !!stripG;
      document.body.classList.toggle('co-strip-open', !!stripG);
      ringSvg += renderStrip(stripG, hot);
    } else if (!lensOn && mode === 'slice') {
      const sliceG = pickFocusedGarden(gardens, over, sliceHover, sliceGardenId, W, Hh, true);
      hideTip = !!sliceG;
      document.body.classList.toggle('co-slice-open', !!sliceG);
      ringSvg += renderSlice(sliceG, hot);
      if (!sliceG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to slice across beds & harvest stages</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'walk') {
      const walkG = pickFocusedGarden(gardens, over, walkHover, walkGardenId, W, Hh, true);
      hideTip = !!walkG;
      document.body.classList.toggle('co-walk-open', !!walkG);
      ringSvg += renderWalk(walkG, W, Hh);
      if (!walkG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to start a guided bed-by-bed field walk</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'tilt') {
      const tiltG = pickFocusedGarden(gardens, over, tiltHover, tiltGardenId, W, Hh, true);
      hideTip = !!tiltG;
      renderTilt(tiltG, hot);
      if (!tiltG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to view its 2.5D upright field-stake diorama</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'level') {
      if (over && String(over.g.id) !== levelDismissedId) levelDismissedId = null;
      let levelG = pickFocusedGarden(gardens, over, levelHover, levelGardenId, W, Hh, true);
      if (levelG && String(levelG.g.id) === levelDismissedId) levelG = null;
      ringSvg += renderLevel(levelG, hot);
      if (!levelG) {
        spotHintEl.innerHTML = '<span>Hover or zoom into any garden to open its 90° leveled blueprint sheet</span>';
        spotHintEl.hidden = false;
      } else {
        spotHintEl.hidden = true;
      }
    } else if (!lensOn && mode === 'index') {
      ringSvg += renderIndex(gardens, hot, W, Hh);
    } else if (!lensOn && mode === 'packets') {
      ringSvg += renderPackets(gardens, hot, W, Hh);
    } else if (!lensOn && mode === 'crew') {
      ringSvg += renderCrew(gardens, beds, W, Hh);
    } else {
      stripEl.hidden = true; sliceEl.hidden = true; walkEl.hidden = true; tiltEl.hidden = true; levelEl.hidden = true; indexEl.hidden = true; packetsEl.hidden = true;
      const morphInBeds = mode === 'morph' && (morphLock === 'beds' || (morphLock === 'auto' && ftPx() >= 4.8));
      if (!morphInBeds) unfoldEl.hidden = true;
      chronoTopEl.hidden = true; chronoHandleEl.hidden = true; chronoHudEl.hidden = true; prismEl.hidden = true;
      axonEl.hidden = true; profileEl.hidden = true; scoreEl.hidden = true; crewEl.hidden = true;
      document.body.classList.remove('co-strip-open', 'co-slice-open', 'co-walk-open', 'co-chrono-open', 'co-profile-open');
    }

    const obstacles = uiObstacles(M);
    const kept = [];
    let s = '';

    // 2. Per-garden bed labels according to active mode
    if (!lensOn) {
      for (const G of gardens.values()) {
        if (G.box.r < 0 || G.box.l > W || G.box.b < 0 || G.box.t > Hh) continue;
        const others = [...gardens.values()].filter(o => o !== G);
        if (mode === 'flags') {
          const res = drawFlags(G, hot, others, obstacles, W, Hh, deep);
          s += res.s;
          if (res.sideUsed) flagSideByGarden.set(G.g.id, res.sideUsed);
        } else if (mode === 'rails') {
          const res = drawRails(G, hot, others, obstacles, W, Hh, deep);
          s += res.s;
          if (res.railsUsed) flagSideByGarden.set(G.g.id, 'both');
        } else if (mode === 'bands') {
          s += drawBands(G, hot, obstacles, W, Hh, deep);
        } else if (mode === 'pills') {
          s += drawStaggeredPills(G, hot, obstacles, W, Hh, deep);
        } else if (mode === 'chips') {
          s += drawChips(G, hot, obstacles, W, Hh, deep);
        } else if (mode === 'along') {
          s += drawAlong(G, hot, obstacles, W, Hh, deep);
        } else if (mode === 'strip' || mode === 'slice' || mode === 'walk' || mode === 'tilt' || mode === 'loom' || mode === 'index' || mode === 'level' || mode === 'photos' || mode === 'packets' || mode === 'unfold' || mode === 'canopy' || mode === 'signal' || mode === 'chrono' || mode === 'prism' || mode === 'axon' || mode === 'halo' || mode === 'profile' || mode === 'score' || mode === 'ask' || mode === 'crew' || mode === 'lens') {
          s += drawBedNumbers(G, hot, obstacles, W, Hh);
          if ((mode === 'strip' || mode === 'slice') && gardenPitch(G) < 14) s += drawWideRunBlocks(G);
        } else if (mode === 'riffle' || mode === 'fisheye') {
          s += drawHorizontalSegments(G, deep);
          s += drawBedNumbers(G, hot, obstacles, W, Hh);
          if (gardenPitch(G) < 14) s += drawWideRunBlocks(G);
        } else if (mode === 'spotlight') {
          s += drawHorizontalSegments(G, deep);
          s += drawBedNumbers(G, hot, obstacles, W, Hh);
          if (gardenPitch(G) < 14) s += drawWideRunBlocks(G);
        }
      }
      if (mode === 'morph') {
        s += renderMorph(gardens, over, hot, obstacles, W, Hh, ox, oy);
      } else if (mode === 'lens') {
        s += renderMagicLens(gardens, beds, W, Hh, ox, oy);
      } else if (mode === 'halo') {
        const haloG = pickFocusedGarden(gardens, over, !!haloHotBedId, null, W, Hh, true);
        if (haloG) {
          s += renderHalo(haloG, hot, obstacles, W, Hh);
          spotHintEl.hidden = true;
        } else {
          spotHintEl.innerHTML = '<span>Hover or zoom into any garden to orbit its 360° compass bezel</span>';
          spotHintEl.hidden = false;
        }
      } else if (mode === 'quilt') {
        s += renderQuilt(gardens, W, Hh, ox, oy);
      } else if (mode === 'canopy') {
        const res = renderCanopy(gardens, over, hot, W, Hh, ox, oy);
        s += res.svg;
        if (res.focusedGardenId) flagSideByGarden.set(res.focusedGardenId, 'above');
        if (res.hasLens) hideTip = true;
      } else if (mode === 'signal') {
        s += renderSignal(beds, hot, obstacles, W, Hh);
      } else if (mode === 'photos') {
        renderPhotos(gardens, hot, obstacles, W, Hh, ox, oy);
      } else if (mode === 'loom') {
        const loomG = pickFocusedGarden(gardens, over, loomHover, loomGardenId, W, Hh, true);
        if (loomG) {
          flagSideByGarden.set(loomG.g.id, 'above');
          s += renderLoom(loomG, hot, obstacles, W, Hh, ox, oy);
          spotHintEl.hidden = true;
        } else {
          loomBarEl.hidden = true;
          spotHintEl.innerHTML = '<span>Hover or zoom into a vertical garden to weave its crop silk ribbons</span>';
          spotHintEl.hidden = false;
        }
      } else if (mode === 'riffle') {
        const opened = renderRiffle(hot, gardens, obstacles, W, Hh, ox, oy);
        if (opened) hideTip = true;
        if (!opened) {
          spotHintEl.innerHTML = '<span>Glide across any vertical bed to riffle it open — click to inspect</span>';
          spotHintEl.hidden = false;
        } else {
          spotHintEl.hidden = true;
        }
      } else if (mode === 'fisheye') {
        const opened = renderFisheye(gardens, over, obstacles, W, Hh, ox, oy);
        if (opened) hideTip = true;
        if (!opened) {
          spotHintEl.innerHTML = '<span>Hover any garden to stretch beds open like a Dock — click any bed to inspect</span>';
          spotHintEl.hidden = false;
        } else {
          spotHintEl.hidden = true;
        }
      }
    } else {
      for (const G of gardens.values()) s += drawBedNumbers(G, hot, obstacles, W, Hh);
      medallionsEl.hidden = true; riffleEl.hidden = true; fisheyeEl.hidden = true; loomBarEl.hidden = true; spotHintEl.hidden = true;
      canopyKeyEl.hidden = true; canopyLensEl.hidden = true; sigBarEl.hidden = true; quiltEl.hidden = true;
      askEl.hidden = true; morphHudEl.hidden = true; morphCardsEl.hidden = true; boardEl.hidden = true; crewEl.hidden = true; magicEl.hidden = true;
    }

    // 3. Clamped dark-pill garden titles (never collide with beds, flags, rails, loom, toolbars, panels, or #mapBar)
    const showGardenPills = !(mode === 'morph' && !morphCardsEl.hidden);
    const bedBoxes = beds.map(b => b.box);
    if (showGardenPills) {
      for (const G of [...gardens.values()].sort((a, b) => b.beds.length - a.beds.length)) {
        const b = G.box;
        if (b.r < 0 || b.l > W || b.b < 0 || b.t > Hh) continue;
        const w = width(G.name.toUpperCase(), 'co-gpill') + 14, h = 18;
        const usedSide = flagSideByGarden.get(G.g.id);
        const candidates = usedSide === 'both'
          ? [[b.l - w - 8, b.t], [b.r + 8, b.t], [b.l, b.b + 74], [b.l, b.t - h - 74]]
          : usedSide === 'above'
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
    }

    // 4. Spotlight veil & Ask Spatial Query veil (drawn over bed numbers/titles so non-matching areas dim smoothly)
    if (!lensOn && mode === 'spotlight') {
      s += drawSpotlight(gardens, beds, hot, obstacles, W, Hh);
    } else if (!lensOn && mode === 'ask') {
      s += renderAsk(gardens, beds, obstacles, W, Hh);
    }

    // 5. Wire-free container card on crate/tower yards (except Strip / Index / Packets / Spotlight / Tilt / Walk / Shift modes)
    const allowContainerCard = !lensOn && !pressed && mode !== 'strip' && mode !== 'index' && mode !== 'packets' && mode !== 'spotlight' && mode !== 'tilt' && mode !== 'walk' && mode !== 'ask' && mode !== 'morph' && mode !== 'crew' && mode !== 'lens';
    const isContainerFocus = allowContainerCard && over && over.beds.some(b => b.cells);
    if (isContainerFocus) {
      hideTip = true;
      ringSvg += showContainerCard(over, hot, W, Hh, obstacles);
    } else {
      list.hidden = true;
    }

    document.body.classList.toggle('co-focus', hideTip);
    layer.querySelector('.co-ink').innerHTML = s + ringSvg;

    // 6. Optional Optical Magnifier Loupe at whole-farm zoom (Idea 5)
    renderLoupe(gardens, beds, hot, W, Hh);
  }

  function syncSwitcherUI() {
    if (!switcher) return;
    for (const t of switcher.querySelectorAll('[data-co-wave]')) {
      t.setAttribute('aria-selected', String(t.dataset.coWave === activeWave));
    }
    const row2 = switcher.querySelector('[data-co-modes]');
    if (row2) {
      const wave = WAVES.find(([k]) => k === activeWave) || WAVES[0];
      row2.replaceChildren(makeModeButtons(wave[2]));
    }
  }

  function setMode(next) {
    if (!ALL_MODES.some(([k]) => k === next)) return;
    mode = next;
    activeWave = waveOf(mode);
    levelDismissedId = null;
    feHover = false;
    compassDx = 0; compassDy = 0; compassZoom = 1;
    try { root.localStorage.setItem(STYLE_KEY, mode); } catch (_) { /* ignore */ }
    syncSwitcherUI();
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

  function makeModeButtons(list0) {
    const seg = document.createElement('div');
    seg.className = 'co-sw-seg';
    for (const [key, label, tip] of list0) {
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
    return seg;
  }

  function buildSwitcher() {
    const bar = document.createElement('div');
    bar.className = 'co-switcher';
    bar.id = 'mapLabelStyleBar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Bed label style');

    // Row 1: Compact 4-wave category tabs (Frontier | Lab | R2 | R1) + Loupe toggle
    const row1 = document.createElement('div');
    row1.className = 'co-sw-row';
    const tabs = document.createElement('div');
    tabs.className = 'co-sw-seg';
    tabs.setAttribute('role', 'tablist');
    for (const [key, label, list0] of WAVES) {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'co-sw-tab';
      tab.role = 'tab';
      tab.dataset.coWave = key;
      tab.setAttribute('aria-selected', String(key === activeWave));
      tab.textContent = label;
      tab.addEventListener('click', () => {
        activeWave = key;
        if (!list0.some(([k]) => k === mode)) setMode(list0[0][0]);
        else syncSwitcherUI();
      });
      tabs.append(tab);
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
    row1.append(tabs, sep, lbtn);

    // Row 2: Active wave's 5–6 concept buttons
    const row2 = document.createElement('div');
    row2.className = 'co-sw-row';
    row2.dataset.coModes = '1';
    const wave = WAVES.find(([k]) => k === activeWave) || WAVES[0];
    row2.append(makeModeButtons(wave[2]));

    bar.append(row1, row2);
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
    medallionsEl = document.createElement('div'); medallionsEl.className = 'co-medallions'; medallionsEl.hidden = true; medallionsEl.setAttribute('aria-hidden', 'true');
    riffleEl = document.createElement('div'); riffleEl.className = 'co-riffle'; riffleEl.hidden = true; riffleEl.setAttribute('aria-hidden', 'true');
    levelEl = document.createElement('div'); levelEl.className = 'co-level'; levelEl.hidden = true; levelEl.setAttribute('aria-label', 'Leveled garden blueprint');
    spotHintEl = document.createElement('div'); spotHintEl.className = 'co-spot-hint'; spotHintEl.hidden = true; spotHintEl.setAttribute('aria-hidden', 'true');
    indexEl = document.createElement('div'); indexEl.className = 'co-index'; indexEl.hidden = true; indexEl.setAttribute('aria-label', 'Field index');
    fisheyeEl = document.createElement('div'); fisheyeEl.className = 'co-fisheye'; fisheyeEl.hidden = true; fisheyeEl.setAttribute('aria-label', 'Fisheye bed lens');
    sliceEl = document.createElement('div'); sliceEl.className = 'co-slice'; sliceEl.hidden = true; sliceEl.setAttribute('aria-label', 'Cross-section scanner');
    packetsEl = document.createElement('div'); packetsEl.className = 'co-packets'; packetsEl.hidden = true; packetsEl.setAttribute('aria-label', 'Seed packet board');
    compassEl = document.createElement('div'); compassEl.className = 'co-compass'; compassEl.hidden = true; compassEl.setAttribute('aria-label', 'Rotated map canvas');
    tiltEl = document.createElement('div'); tiltEl.className = 'co-tilt'; tiltEl.hidden = true; tiltEl.setAttribute('aria-label', '2.5D garden diorama');
    metroEl = document.createElement('div'); metroEl.className = 'co-metro'; metroEl.hidden = true; metroEl.setAttribute('aria-label', 'Farm transit map');
    loomBarEl = document.createElement('div'); loomBarEl.className = 'co-loom-bar'; loomBarEl.hidden = true; loomBarEl.setAttribute('aria-label', 'Crop loom gallery');
    walkEl = document.createElement('div'); walkEl.className = 'co-walk'; walkEl.hidden = true; walkEl.setAttribute('aria-label', 'Field walk controls');
    unfoldEl = document.createElement('div'); unfoldEl.className = 'co-unfold'; unfoldEl.hidden = true; unfoldEl.setAttribute('aria-label', 'Accordion unfolded garden');
    canopyKeyEl = document.createElement('div'); canopyKeyEl.className = 'co-canopy-key'; canopyKeyEl.hidden = true; canopyKeyEl.setAttribute('aria-label', 'Botanical canopy key');
    canopyLensEl = document.createElement('div'); canopyLensEl.className = 'co-canopy-lens'; canopyLensEl.hidden = true; canopyLensEl.setAttribute('aria-hidden', 'true');
    sigBarEl = document.createElement('div'); sigBarEl.className = 'co-sig-bar'; sigBarEl.hidden = true; sigBarEl.setAttribute('aria-label', 'Field-action triage filter');
    chronoTopEl = document.createElement('div'); chronoTopEl.className = 'co-chrono-top'; chronoTopEl.hidden = true; chronoTopEl.setAttribute('aria-label', 'Split-time horizon selector');
    chronoHandleEl = document.createElement('div'); chronoHandleEl.className = 'co-chrono-handle'; chronoHandleEl.hidden = true; chronoHandleEl.setAttribute('role', 'slider'); chronoHandleEl.setAttribute('aria-label', 'Drag time shutter left or right');
    chronoHudEl = document.createElement('div'); chronoHudEl.className = 'co-chrono-hud'; chronoHudEl.hidden = true; chronoHudEl.setAttribute('aria-label', 'Today to future bed transition');
    prismEl = document.createElement('div'); prismEl.className = 'co-prism'; prismEl.hidden = true; prismEl.setAttribute('aria-label', 'Exploded crop-family glass layers');
    axonEl = document.createElement('div'); axonEl.className = 'co-axon'; axonEl.hidden = true; axonEl.setAttribute('aria-label', '3D isometric garden beds');
    profileEl = document.createElement('div'); profileEl.className = 'co-profile'; profileEl.hidden = true; profileEl.setAttribute('aria-label', 'Soil and canopy cross-section');
    quiltEl = document.createElement('div'); quiltEl.className = 'co-quilt'; quiltEl.hidden = true; quiltEl.setAttribute('aria-label', 'Proportional crop quilt');
    scoreEl = document.createElement('div'); scoreEl.className = 'co-score'; scoreEl.hidden = true; scoreEl.setAttribute('aria-label', 'Full-season phenology score');
    askEl = document.createElement('div'); askEl.className = 'co-ask'; askEl.hidden = true; askEl.setAttribute('aria-label', 'Ask the farm spatial query');
    morphHudEl = document.createElement('div'); morphHudEl.className = 'co-morph-hud'; morphHudEl.hidden = true; morphHudEl.setAttribute('aria-label', 'Semantic zoom altitude control');
    morphCardsEl = document.createElement('div'); morphCardsEl.className = 'co-morph-cards'; morphCardsEl.hidden = true; morphCardsEl.setAttribute('aria-label', 'Strategic garden cards');
    boardEl = document.createElement('div'); boardEl.className = 'co-board'; boardEl.hidden = true; boardEl.setAttribute('aria-label', 'Farm operating canvas');
    crewEl = document.createElement('div'); crewEl.className = 'co-crew'; crewEl.hidden = true; crewEl.setAttribute('aria-label', 'Field crew route briefing');
    magicEl = document.createElement('div'); magicEl.className = 'co-magic'; magicEl.hidden = true; magicEl.setAttribute('aria-label', 'X-Ray magic lens');
    switcher = buildSwitcher();
    host.append(compassEl, quiltEl, layer, medallionsEl, morphCardsEl, tiltEl, metroEl, boardEl, unfoldEl, prismEl, axonEl, loomBarEl, canopyKeyEl, canopyLensEl, sigBarEl, chronoTopEl, chronoHandleEl, chronoHudEl, profileEl, scoreEl, crewEl, askEl, morphHudEl, magicEl, list, lens, stripEl, sliceEl, walkEl, riffleEl, fisheyeEl, levelEl, spotHintEl, indexEl, packetsEl, loupeEl, switcher);

    // Graceful photo fallbacks across Medallions, Packets, Loom, Walk, Unfold, Canopy, Chrono, Quilt, and Shift views
    const photoFallback = cls => e => {
      const img = e.target;
      if (!img || img.tagName !== 'IMG') return;
      const span = document.createElement('span');
      span.className = cls + (img.dataset.dark === '1' ? ' dark' : '');
      span.style.background = img.dataset.fill || '#5b7f64';
      span.textContent = img.dataset.init || '?';
      img.replaceWith(span);
    };
    medallionsEl.addEventListener('error', photoFallback('co-med-init'), true);
    loomBarEl.addEventListener('error', photoFallback('co-med-init'), true);
    unfoldEl.addEventListener('error', photoFallback('co-med-init'), true);
    canopyLensEl.addEventListener('error', photoFallback('co-med-init'), true);
    chronoHudEl.addEventListener('error', photoFallback('co-med-init'), true);
    quiltEl.addEventListener('error', photoFallback('co-med-init'), true);
    askEl.addEventListener('error', photoFallback('co-med-init'), true);
    boardEl.addEventListener('error', photoFallback('co-med-init'), true);
    crewEl.addEventListener('error', photoFallback('co-med-init'), true);
    magicEl.addEventListener('error', photoFallback('co-med-init'), true);
    packetsEl.addEventListener('error', photoFallback('co-pkt-init'), true);

    // Clicking a garden name zooms in; clicking a Signal/Ask pill, Halo tag, or Crew route pin opens its planting/bed directly
    layer.addEventListener('click', e => {
      const sig = e.target.closest && e.target.closest('.co-sig-pill');
      if (sig) {
        if (sig.dataset.sigPlanting) App.select({ type: 'planting', id: sig.dataset.sigPlanting });
        else if (sig.dataset.sigBed) App.select({ type: 'bed', id: sig.dataset.sigBed });
        return;
      }
      const pin = e.target.closest && e.target.closest('.co-cr-pin');
      if (pin) {
        if (pin.dataset.crPlanting) App.select({ type: 'planting', id: pin.dataset.crPlanting });
        else if (pin.dataset.crBed) App.select({ type: 'bed', id: pin.dataset.crBed });
        return;
      }
      const halo = e.target.closest && e.target.closest('.co-halo-tag');
      if (halo) {
        if (halo.dataset.haloPlanting) App.select({ type: 'planting', id: halo.dataset.haloPlanting });
        else if (halo.dataset.haloBed) App.select({ type: 'bed', id: halo.dataset.haloBed });
        return;
      }
      const t = e.target.closest && e.target.closest('.co-garden, .co-gpill');
      if (t && root.LRFMap && root.LRFMap.fitGarden) root.LRFMap.fitGarden(t.dataset.garden, true);
    });
    layer.addEventListener('pointerover', e => {
      if (mode === 'halo') {
        const halo = e.target.closest && e.target.closest('.co-halo-tag');
        const bid = halo ? halo.dataset.haloBed || null : null;
        if (bid !== haloHotBedId) { haloHotBedId = bid; later(); }
      } else if (mode === 'crew') {
        const pin = e.target.closest && e.target.closest('.co-cr-pin');
        const cid = pin ? pin.dataset.crPin || null : null;
        if (cid !== crewHotId) { crewHotId = cid; later(); }
      }
    });
    layer.addEventListener('pointerout', e => {
      if (mode === 'halo' && haloHotBedId && e.target.closest && e.target.closest('.co-halo-tag')) { haloHotBedId = null; later(); }
      if (mode === 'crew' && crewHotId && e.target.closest && e.target.closest('.co-cr-pin')) { crewHotId = null; later(); }
    });

    // Idea 32 (SHIFT): Zero-Label Conversational Spatial Query Engine (Ask)
    askEl.addEventListener('input', e => {
      if (e.target && e.target.matches('[data-ask-input]')) {
        askQuery = e.target.value;
        lastAskKey = '';
        later();
      }
    });
    askEl.addEventListener('click', e => {
      if (e.target.closest && e.target.closest('[data-ask-clear]')) {
        askQuery = '';
        lastAskKey = '';
        const inp = askEl.querySelector('[data-ask-input]');
        if (inp) inp.value = '';
        later();
        return;
      }
      const chip = e.target.closest && e.target.closest('[data-ask-preset]');
      if (chip) {
        const val = chip.dataset.askPreset || '';
        askQuery = askQuery.trim().toLowerCase() === val ? '' : val;
        lastAskKey = '';
        const inp = askEl.querySelector('[data-ask-input]');
        if (inp) inp.value = askQuery;
        later();
        return;
      }
      const row = e.target.closest && e.target.closest('[data-ask-bed]');
      if (row) {
        const gid = row.dataset.askGarden;
        const G = gid && gardensNow.get(gid);
        const M = map.getBoundingClientRect();
        if (G && (G.box.r < 0 || G.box.l > M.width || G.box.b < 0 || G.box.t > M.height) && root.LRFMap && root.LRFMap.fitGarden) {
          root.LRFMap.fitGarden(gid, true);
        }
        if (row.dataset.askPlanting) App.select({ type: 'planting', id: row.dataset.askPlanting });
        else if (row.dataset.askBed) App.select({ type: 'bed', id: row.dataset.askBed });
      }
    });

    // Idea 33 (SHIFT): True Continuous Semantic-Zoom Altitude Morphing (Morph)
    morphHudEl.addEventListener('click', e => {
      const btn = e.target.closest && e.target.closest('[data-mo-tier]');
      if (!btn) return;
      morphLock = btn.dataset.moTier || 'auto';
      lastMorphKey = '';
      if (morphLock === 'farm' && root.LRFMap && root.LRFMap.fit) {
        root.LRFMap.fit();
      } else if (morphLock === 'beds' && ftPx() < 3.5 && gardensNow.size && root.LRFMap && root.LRFMap.fitGarden) {
        const best = [...gardensNow.values()].filter(g => !g.beds.some(b => b.cells) && g.beds.length).sort((a, b) => b.beds.length - a.beds.length)[0];
        if (best) root.LRFMap.fitGarden(best.g.id, true);
      }
      later();
    });
    morphCardsEl.addEventListener('click', e => {
      const card = e.target.closest && e.target.closest('[data-mo-garden]');
      if (card && card.dataset.moGarden && root.LRFMap && root.LRFMap.fitGarden) {
        morphLock = 'auto';
        lastMorphKey = '';
        root.LRFMap.fitGarden(card.dataset.moGarden, true);
      }
    });

    // Idea 34 (SHIFT): Spatial-List Unity — Farm Operating Canvas + Aerial Minimap (Board)
    boardEl.addEventListener('pointerover', e => {
      const row = e.target.closest && e.target.closest('[data-bd-bed]');
      const bid = row ? row.dataset.bdBed || null : null;
      const gid = row ? row.dataset.bdGarden || null : null;
      if (bid !== boardHotBedId || gid !== boardHotGardenId) {
        boardHotBedId = bid;
        boardHotGardenId = gid;
        later();
      }
    });
    boardEl.addEventListener('pointerleave', () => {
      if (boardHotBedId || boardHotGardenId) { boardHotBedId = null; boardHotGardenId = null; later(); }
    });
    boardEl.addEventListener('click', e => {
      const grp = e.target.closest && e.target.closest('[data-bd-group]');
      if (grp) {
        boardGroup = grp.dataset.bdGroup || 'garden';
        lastBoardKey = '';
        later();
        return;
      }
      const mini = e.target.closest && e.target.closest('[data-bd-minigarden], [data-bd-minig]');
      if (mini) {
        const gid = mini.dataset.bdMinigarden || mini.dataset.bdMinig;
        const col = gid && boardEl.querySelector(`[data-bd-col="${gid}"]`);
        if (col && col.scrollIntoView) col.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        return;
      }
      const row = e.target.closest && e.target.closest('[data-bd-bed]');
      if (row) {
        if (row.dataset.bdPlanting) App.select({ type: 'planting', id: row.dataset.bdPlanting });
        else if (row.dataset.bdBed) App.select({ type: 'bed', id: row.dataset.bdBed });
      }
    });

    // Idea 35 (SHIFT): Job-Driven Field-Crew Route Briefing (Crew)
    crewEl.addEventListener('pointerover', e => {
      const st = e.target.closest && e.target.closest('[data-cr-stop]');
      const cid = st ? st.dataset.crStop || null : null;
      if (cid !== crewHotId) { crewHotId = cid; later(); }
    });
    crewEl.addEventListener('pointerleave', () => {
      if (crewHotId) { crewHotId = null; later(); }
    });
    crewEl.addEventListener('click', e => {
      const job = e.target.closest && e.target.closest('[data-cr-job]');
      if (job) {
        crewJob = job.dataset.crJob || 'harvest';
        lastCrewKey = '';
        later();
        return;
      }
      const chk = e.target.closest && e.target.closest('[data-cr-check]');
      if (chk) {
        e.stopPropagation();
        const sid = chk.dataset.crCheck;
        if (crewDone.has(sid)) crewDone.delete(sid);
        else crewDone.add(sid);
        lastCrewKey = '';
        later();
        return;
      }
      const st = e.target.closest && e.target.closest('[data-cr-stop]');
      if (st) {
        if (st.dataset.crPlanting) App.select({ type: 'planting', id: st.dataset.crPlanting });
        else if (st.dataset.crBed) App.select({ type: 'bed', id: st.dataset.crBed });
      }
    });

    // Idea 36 (SHIFT): Xerox PARC Direct-Manipulation X-Ray Magic Lens (Lens)
    magicEl.addEventListener('pointerdown', e => {
      if (e.target.closest && e.target.closest('.co-mg-tab')) return;
      const bar = e.target.closest && e.target.closest('[data-mg-drag]');
      if (!bar) return;
      e.preventDefault();
      magicDrag = { sx: e.clientX, sy: e.clientY, x0: magicX || 0, y0: magicY || 0 };
    });
    root.addEventListener('pointermove', e => {
      if (!magicDrag) return;
      magicX = magicDrag.x0 + (e.clientX - magicDrag.sx);
      magicY = magicDrag.y0 + (e.clientY - magicDrag.sy);
      later();
    });
    root.addEventListener('pointerup', () => { if (magicDrag) magicDrag = null; });
    magicEl.addEventListener('click', e => {
      const tab = e.target.closest && e.target.closest('[data-mg-tab]');
      if (tab) {
        magicTab = tab.dataset.mgTab || 'names';
        lastMagicKey = '';
        later();
        return;
      }
      const row = e.target.closest && e.target.closest('[data-mg-bed]');
      if (row) {
        if (row.dataset.mgPlanting) App.select({ type: 'planting', id: row.dataset.mgPlanting });
        else if (row.dataset.mgBed) App.select({ type: 'bed', id: row.dataset.mgBed });
      }
    });

    // Idea 27 (NOVA): 3D Isometric Extruded Raised-Bed Sculpture (Axon)
    axonEl.addEventListener('pointerenter', () => { axonHover = true; });
    axonEl.addEventListener('pointerleave', () => { axonHover = false; axonHotBedId = null; later(); });
    axonEl.addEventListener('pointerover', e => {
      const el = e.target.closest && e.target.closest('[data-ax-bed]');
      const bid = el ? el.dataset.axBed || null : null;
      if (bid !== axonHotBedId) { axonHotBedId = bid; later(); }
    });
    axonEl.addEventListener('click', e => {
      const pl = e.target.closest && e.target.closest('[data-ax-planting]');
      if (pl && pl.dataset.axPlanting) { App.select({ type: 'planting', id: pl.dataset.axPlanting }); return; }
      const bd = e.target.closest && e.target.closest('[data-ax-bed]');
      if (bd && bd.dataset.axBed) App.select({ type: 'bed', id: bd.dataset.axBed });
    });

    // Idea 29 (NOVA): Botanical Soil & Canopy Cross-Section (Profile)
    profileEl.addEventListener('pointerenter', () => { profileHover = true; });
    profileEl.addEventListener('pointerleave', () => { profileHover = false; profileHotBedId = null; later(); });
    profileEl.addEventListener('pointerover', e => {
      const el = e.target.closest && e.target.closest('[data-pf-bed]');
      const bid = el ? el.dataset.pfBed || null : null;
      if (bid !== profileHotBedId) { profileHotBedId = bid; later(); }
    });
    profileEl.addEventListener('click', e => {
      const face = e.target.closest && e.target.closest('[data-pf-face]');
      if (face) { profileNorth = face.dataset.pfFace === 'N'; lastProfileKey = ''; later(); return; }
      const pl = e.target.closest && e.target.closest('[data-pf-planting]');
      if (pl && pl.dataset.pfPlanting) { App.select({ type: 'planting', id: pl.dataset.pfPlanting }); return; }
      const bd = e.target.closest && e.target.closest('[data-pf-bed]');
      if (bd && bd.dataset.pfBed) App.select({ type: 'bed', id: bd.dataset.pfBed });
    });

    // Idea 30 (NOVA): In-Place Proportional Squarified Botanical Crop Quilt (Quilt)
    quiltEl.addEventListener('pointerover', e => {
      const tile = e.target.closest && e.target.closest('.co-qt-tile');
      const cr = tile ? tile.dataset.qtCrop || null : null;
      const gid = tile ? tile.dataset.qtGarden || null : null;
      if (cr !== quiltHotCrop || gid !== quiltHotGardenId) { quiltHotCrop = cr; quiltHotGardenId = gid; later(); }
    });
    quiltEl.addEventListener('pointerleave', () => {
      if (quiltHotCrop || quiltHotGardenId) { quiltHotCrop = null; quiltHotGardenId = null; later(); }
    });
    quiltEl.addEventListener('click', e => {
      const tile = e.target.closest && e.target.closest('[data-qt-planting]');
      if (tile && tile.dataset.qtPlanting) App.select({ type: 'planting', id: tile.dataset.qtPlanting });
    });

    // Idea 31 (NOVA): Synchronized Aerial Map + 12-Bed Full-Season Phenology Score (Score)
    scoreEl.addEventListener('pointerenter', () => { scoreHover = true; });
    scoreEl.addEventListener('pointerleave', () => { scoreHover = false; scoreHotBedId = null; later(); });
    scoreEl.addEventListener('pointerover', e => {
      const row = e.target.closest && e.target.closest('[data-sc-row]');
      const bid = row ? row.dataset.scRow || null : null;
      if (bid !== scoreHotBedId) { scoreHotBedId = bid; later(); }
    });
    scoreEl.addEventListener('pointerdown', e => {
      const knob = e.target.closest && e.target.closest('[data-sc-knob]');
      if (!knob) return;
      e.preventDefault();
      const body = scoreEl.querySelector('[data-sc-body]');
      if (!body) return;
      const r = body.getBoundingClientRect();
      scoreDrag = { left: r.left + 42, width: Math.max(1, r.width - 50) };
    });
    root.addEventListener('pointermove', e => {
      if (!scoreDrag) return;
      scoreFrac = Math.max(0.01, Math.min(0.99, (e.clientX - scoreDrag.left) / scoreDrag.width));
      later();
    });
    root.addEventListener('pointerup', () => { if (scoreDrag) scoreDrag = null; });
    scoreEl.addEventListener('click', e => {
      const bar = e.target.closest && e.target.closest('[data-sc-planting]');
      if (bar && bar.dataset.scPlanting) App.select({ type: 'planting', id: bar.dataset.scPlanting });
    });

    // Idea 22 (APEX): Continuous Cartographic Accordion Unfold (live slider + click-to-inspect)
    unfoldEl.addEventListener('pointerenter', () => { unfoldHover = true; });
    unfoldEl.addEventListener('pointerleave', () => { unfoldHover = false; });
    unfoldEl.addEventListener('input', e => {
      if (e.target && e.target.classList.contains('co-uf-slider')) {
        unfoldScale = Math.max(1.0, Math.min(3.4, +e.target.value || 2.8));
        later();
      }
    });
    unfoldEl.addEventListener('click', e => {
      const seg = e.target.closest && e.target.closest('[data-uf-planting]');
      if (seg && seg.dataset.ufPlanting) { App.select({ type: 'planting', id: seg.dataset.ufPlanting }); return; }
      const bed = e.target.closest && e.target.closest('[data-uf-bed]');
      if (bed && bed.dataset.ufBed) App.select({ type: 'bed', id: bed.dataset.ufBed });
    });

    // Idea 23 (APEX): Living Botanical Foliage Key hover spotlight
    canopyKeyEl.addEventListener('pointerenter', () => { canopyHover = true; });
    canopyKeyEl.addEventListener('pointerleave', () => { canopyHover = false; canopyHotCrop = null; later(); });
    canopyKeyEl.addEventListener('pointerover', e => {
      const item = e.target.closest && e.target.closest('.co-ck-item');
      const cr = item ? item.dataset.ckCrop || null : null;
      if (cr !== canopyHotCrop) { canopyHotCrop = cr; later(); }
    });
    canopyKeyEl.addEventListener('click', e => {
      const item = e.target.closest && e.target.closest('.co-ck-item');
      if (!item) return;
      canopyHotCrop = canopyHotCrop === item.dataset.ckCrop ? null : item.dataset.ckCrop;
      later();
    });

    // Idea 24 (APEX): Agronomic Field-Action Triage filter pills
    sigBarEl.addEventListener('click', e => {
      const btn = e.target.closest && e.target.closest('[data-sig-filter]');
      if (!btn) return;
      sigFilter = btn.dataset.sigFilter || 'all';
      lastSigBarKey = '';
      later();
    });

    // Idea 25 (APEX): Live Draggable Split-Time Curtain (Chrono)
    chronoTopEl.addEventListener('pointerenter', () => { chronoHover = true; });
    chronoTopEl.addEventListener('pointerleave', () => { chronoHover = false; });
    chronoTopEl.addEventListener('click', e => {
      const btn = e.target.closest && e.target.closest('[data-ch-days]');
      if (!btn) return;
      chronoDays = +btn.dataset.chDays || 45;
      lastChronoKey = '';
      later();
    });
    chronoHandleEl.addEventListener('pointerdown', e => {
      e.preventDefault();
      const G = chronoGardenId ? gardensNow.get(chronoGardenId) : null;
      if (!G) return;
      const M = map.getBoundingClientRect();
      chronoDrag = { left: M.left + G.box.l, width: Math.max(1, G.box.w) };
    });
    root.addEventListener('pointermove', e => {
      if (!chronoDrag) return;
      chronoFrac = Math.max(0.04, Math.min(0.96, (e.clientX - chronoDrag.left) / chronoDrag.width));
      later();
    });
    root.addEventListener('pointerup', () => { if (chronoDrag) chronoDrag = null; });
    chronoHudEl.addEventListener('pointerenter', () => { chronoHover = true; });
    chronoHudEl.addEventListener('pointerleave', () => { chronoHover = false; });
    chronoHudEl.addEventListener('click', e => {
      const j = e.target.closest && e.target.closest('[data-ch-jump]');
      if (j) {
        const G = chronoGardenId ? gardensNow.get(chronoGardenId) : null;
        if (G) {
          const plain = G.beds.filter(b => !b.cells);
          const up = plain.filter(b => b.up).length >= plain.length / 2;
          const ordered = [...plain].sort((a, b) => up ? a.box.cx - b.box.cx || a.box.cy - b.box.cy : a.box.cy - b.box.cy || a.box.cx - b.box.cx);
          const target = ordered[+j.dataset.chJump];
          if (target) {
            chronoFrac = Math.max(0.04, Math.min(0.96, (target.box.cx - G.box.l) / Math.max(1, G.box.w)));
            later();
          }
        }
        return;
      }
      const pl = e.target.closest && e.target.closest('[data-ch-planting]');
      if (pl && pl.dataset.chPlanting) { App.select({ type: 'planting', id: pl.dataset.chPlanting }); return; }
      const bd = e.target.closest && e.target.closest('[data-ch-bed]');
      if (bd && bd.dataset.chBed) App.select({ type: 'bed', id: bd.dataset.chBed });
    });

    // Idea 26 (APEX): Exploded Translucent Botanical Glass Layers (Prism)
    prismEl.addEventListener('pointerenter', () => { prismHover = true; });
    prismEl.addEventListener('pointerleave', () => { prismHover = false; prismHotGroup = null; later(); });
    prismEl.addEventListener('pointerover', e => {
      const sh = e.target.closest && e.target.closest('.co-pr-sheet');
      const gid = sh ? sh.dataset.prGroup || null : null;
      if (gid !== prismHotGroup) { prismHotGroup = gid; later(); }
    });
    prismEl.addEventListener('click', e => {
      if (e.target.closest && e.target.closest('[data-pr-back]')) { prismSoloGroup = null; lastPrismKey = ''; later(); return; }
      const solo = e.target.closest && e.target.closest('[data-pr-solo]');
      if (solo) { prismSoloGroup = solo.dataset.prSolo || null; lastPrismKey = ''; later(); return; }
      const pl = e.target.closest && e.target.closest('[data-pr-planting]');
      if (pl && pl.dataset.prPlanting) { App.select({ type: 'planting', id: pl.dataset.prPlanting }); return; }
      const bd = e.target.closest && e.target.closest('[data-pr-bed]');
      if (bd && bd.dataset.prBed) App.select({ type: 'bed', id: bd.dataset.prBed });
    });

    // Idea 17: Interactive Compass 90° rotated aerial map (drag, zoom, angle buttons, click-to-inspect)
    compassEl.addEventListener('click', e => {
      const angBtn = e.target.closest && e.target.closest('[data-cmp-ang]');
      if (angBtn) { compassAngle = +angBtn.dataset.cmpAng; later(); return; }
      if (e.target.closest && e.target.closest('[data-cmp-reset]')) { compassAngle = 90; compassDx = 0; compassDy = 0; compassZoom = 1; later(); return; }
      if (compassDrag && compassDrag.moved) return;
      const fill = e.target.closest && e.target.closest('[data-planting]');
      if (fill && fill.dataset.planting) { App.select({ type: 'planting', id: fill.dataset.planting }); return; }
      const bed = e.target.closest && e.target.closest('g.bed[data-bed]');
      if (bed && bed.dataset.bed) App.select({ type: 'bed', id: bed.dataset.bed });
    });
    compassEl.addEventListener('pointerdown', e => {
      if (e.target.closest && e.target.closest('.co-compass-hud')) return;
      compassDrag = { x0: e.clientX, y0: e.clientY, dx0: compassDx, dy0: compassDy, moved: false };
      compassEl.classList.add('dragging');
    });
    root.addEventListener('pointermove', e => {
      if (!compassDrag) return;
      const dx = e.clientX - compassDrag.x0, dy = e.clientY - compassDrag.y0;
      if (Math.hypot(dx, dy) > 4) compassDrag.moved = true;
      compassDx = compassDrag.dx0 + dx; compassDy = compassDrag.dy0 + dy;
      later();
    });
    root.addEventListener('pointerup', () => {
      if (compassDrag) {
        compassEl.classList.remove('dragging');
        const was = compassDrag;
        setTimeout(() => { if (compassDrag === was) compassDrag = null; }, 0);
      }
    });
    compassEl.addEventListener('wheel', e => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      compassZoom = Math.max(0.25, Math.min(8, compassZoom * factor));
      later();
    }, { passive: false });

    // Idea 18: 2.5D Perspective Diorama (Tilt)
    tiltEl.addEventListener('pointerenter', () => { tiltHover = true; });
    tiltEl.addEventListener('pointerleave', () => { tiltHover = false; tiltHotBedId = null; later(); });
    tiltEl.addEventListener('pointerover', e => {
      const node = e.target.closest && e.target.closest('[data-tilt-bed]');
      const bid = node ? node.dataset.tiltBed || null : null;
      if (bid !== tiltHotBedId) { tiltHotBedId = bid; later(); }
    });
    tiltEl.addEventListener('click', e => {
      const ang = e.target.closest && e.target.closest('[data-tilt-angle]');
      if (ang) { tiltFlat = ang.dataset.tiltAngle === '1'; lastTiltKey = ''; later(); return; }
      const st = e.target.closest && e.target.closest('[data-tilt-planting]');
      if (st && st.dataset.tiltPlanting) { App.select({ type: 'planting', id: st.dataset.tiltPlanting }); return; }
      const col = e.target.closest && e.target.closest('[data-tilt-bed]');
      if (col && col.dataset.tiltBed) App.select({ type: 'bed', id: col.dataset.tiltBed });
    });

    // Idea 19: Harry Beck / Vignelli Farm Subway Map (Metro)
    metroEl.addEventListener('pointerleave', () => { if (metroHotCropId) { metroHotCropId = null; later(); } });
    metroEl.addEventListener('pointerover', e => {
      const el = e.target.closest && e.target.closest('[data-met-crop]');
      const cid = el ? el.dataset.metCrop || null : null;
      if (cid !== metroHotCropId) { metroHotCropId = cid; later(); }
    });
    metroEl.addEventListener('click', e => {
      const seg = e.target.closest && e.target.closest('[data-met-planting]');
      if (seg && seg.dataset.metPlanting) { App.select({ type: 'planting', id: seg.dataset.metPlanting }); return; }
      const row = e.target.closest && e.target.closest('[data-met-bed]');
      if (row && row.dataset.metBed) App.select({ type: 'bed', id: row.dataset.metBed });
    });

    // Idea 20: Watercolor Bézier Silk Ribbons (Loom)
    loomBarEl.addEventListener('pointerenter', () => { loomHover = true; });
    loomBarEl.addEventListener('pointerleave', () => { loomHover = false; loomHotCrop = null; later(); });
    loomBarEl.addEventListener('pointerover', e => {
      const card = e.target.closest && e.target.closest('.co-loom-card');
      const cr = card ? card.dataset.loomCrop || null : null;
      if (cr !== loomHotCrop) { loomHotCrop = cr; later(); }
    });
    loomBarEl.addEventListener('click', e => {
      const card = e.target.closest && e.target.closest('.co-loom-card');
      if (card && card.dataset.loomBed) App.select({ type: 'bed', id: card.dataset.loomBed });
    });

    // Idea 21: Guided First-Person Headland Field Walk (Walk + ←/→ arrow keys)
    walkEl.addEventListener('pointerenter', () => { walkHover = true; });
    walkEl.addEventListener('pointerleave', () => { walkHover = false; });
    walkEl.addEventListener('click', e => {
      const step = e.target.closest && e.target.closest('[data-wk-dir]');
      if (step) { walkIdx += +step.dataset.wkDir; lastWalkKey = ''; later(); return; }
      const pl = e.target.closest && e.target.closest('[data-wk-planting]');
      if (pl && pl.dataset.wkPlanting) { App.select({ type: 'planting', id: pl.dataset.wkPlanting }); return; }
      const bd = e.target.closest && e.target.closest('[data-wk-bed]');
      if (bd && bd.dataset.wkBed) App.select({ type: 'bed', id: bd.dataset.wkBed });
    });
    root.addEventListener('keydown', e => {
      if (mode !== 'walk' || walkEl.hidden) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); walkIdx--; lastWalkKey = ''; later(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); walkIdx++; lastWalkKey = ''; later(); }
    });

    // Live interactive Mac-Dock Fisheye accordion (Idea 12)
    fisheyeEl.addEventListener('pointerenter', () => { feHover = true; });
    fisheyeEl.addEventListener('pointermove', e => {
      const r = fisheyeEl.getBoundingClientRect();
      const horiz = fisheyeEl.dataset.feHoriz === '1';
      const raw = horiz ? (e.clientY - r.top) / Math.max(1, r.height) : (e.clientX - r.left) / Math.max(1, r.width);
      feNorm = Math.max(0, Math.min(1, raw));
      later();
    });
    fisheyeEl.addEventListener('pointerleave', () => { feHover = false; feGardenId = null; later(); });
    fisheyeEl.addEventListener('click', e => {
      const seg = e.target.closest && e.target.closest('[data-fe-planting]');
      if (seg && seg.dataset.fePlanting) { App.select({ type: 'planting', id: seg.dataset.fePlanting }); return; }
      const col = e.target.closest && e.target.closest('[data-fe-bed]');
      if (col && col.dataset.feBed) App.select({ type: 'bed', id: col.dataset.feBed });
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

    // Bidirectional sync on Live Horizontal Laser Cross-Section Scanner (Idea 15)
    sliceEl.addEventListener('pointerenter', () => { sliceHover = true; });
    sliceEl.addEventListener('pointerleave', () => { sliceHover = false; sliceHotBedId = null; later(); });
    sliceEl.addEventListener('pointerover', e => {
      const cell = e.target.closest && e.target.closest('.co-sl-cell');
      const bid = cell ? cell.dataset.sliceBed || null : null;
      if (bid !== sliceHotBedId) { sliceHotBedId = bid; later(); }
    });
    sliceEl.addEventListener('click', e => {
      const cell = e.target.closest && e.target.closest('.co-sl-cell');
      if (!cell) return;
      if (cell.dataset.slicePlanting) { App.select({ type: 'planting', id: cell.dataset.slicePlanting }); return; }
      if (cell.dataset.sliceBed) App.select({ type: 'bed', id: cell.dataset.sliceBed });
    });

    // Bidirectional sync on 90° Leveled Blueprint Sheet (Idea 9)
    levelEl.addEventListener('pointerenter', () => { levelHover = true; });
    levelEl.addEventListener('pointerleave', () => { levelHover = false; levelHotBedId = null; later(); });
    levelEl.addEventListener('pointerover', e => {
      const row = e.target.closest && e.target.closest('.co-lvl-row');
      const bid = row ? row.dataset.lvlBed || null : null;
      if (bid !== levelHotBedId) { levelHotBedId = bid; later(); }
    });
    levelEl.addEventListener('click', e => {
      if (e.target.closest && e.target.closest('[data-lvl-close]')) {
        levelDismissedId = levelGardenId;
        levelHover = false; levelHotBedId = null;
        later();
        return;
      }
      const seg = e.target.closest && e.target.closest('[data-lvl-planting]');
      if (seg && seg.dataset.lvlPlanting) {
        App.select({ type: 'planting', id: seg.dataset.lvlPlanting });
        return;
      }
      const row = e.target.closest && e.target.closest('.co-lvl-row');
      if (row && row.dataset.lvlBed) App.select({ type: 'bed', id: row.dataset.lvlBed });
    });

    // Bidirectional sync on Monocle Editorial Field Index (Idea 11)
    indexEl.addEventListener('pointerleave', () => { idxHotBeds = new Set(); idxHotGardenId = null; idxHotCrop = null; later(); });
    indexEl.addEventListener('pointerover', e => {
      const row = e.target.closest && e.target.closest('.co-idx-row');
      if (!row) return;
      const ids = new Set((row.dataset.idxBeds || '').split(',').filter(Boolean));
      const gid = row.dataset.idxGarden || null, cr = row.dataset.idxCrop || null;
      const same = ids.size === idxHotBeds.size && [...ids].every(id => idxHotBeds.has(id)) && gid === idxHotGardenId && cr === idxHotCrop;
      if (!same) { idxHotBeds = ids; idxHotGardenId = gid; idxHotCrop = cr; later(); }
    });
    indexEl.addEventListener('click', e => {
      const zoomBtn = e.target.closest && e.target.closest('[data-idx-zoom]');
      if (zoomBtn && root.LRFMap && root.LRFMap.fitGarden) {
        root.LRFMap.fitGarden(zoomBtn.dataset.idxZoom, true);
        return;
      }
      const row = e.target.closest && e.target.closest('.co-idx-row');
      if (!row) return;
      const firstBed = (row.dataset.idxBeds || '').split(',').filter(Boolean)[0];
      if (firstBed) App.select({ type: 'bed', id: firstBed });
    });

    // Bidirectional sync on Barn-Wall Seed Packet Board (Idea 16)
    packetsEl.addEventListener('pointerleave', () => { pktHotBeds = new Set(); pktHotCropId = null; pktHotVarKey = null; later(); });
    packetsEl.addEventListener('pointerover', e => {
      const chip = e.target.closest && e.target.closest('.co-pkt-chip[data-pkt-var]');
      const card = e.target.closest && e.target.closest('.co-pkt');
      const src = chip || card;
      if (!src) return;
      const ids = new Set((src.dataset.pktBeds || '').split(',').filter(Boolean));
      const cid = src.dataset.pktCrop || null;
      const vk = chip ? chip.dataset.pktVar || null : null;
      const same = ids.size === pktHotBeds.size && [...ids].every(id => pktHotBeds.has(id)) && cid === pktHotCropId && vk === pktHotVarKey;
      if (!same) { pktHotBeds = ids; pktHotCropId = cid; pktHotVarKey = vk; later(); }
    });
    packetsEl.addEventListener('click', e => {
      const chip = e.target.closest && e.target.closest('.co-pkt-chip[data-pkt-planting]');
      if (chip && chip.dataset.pktPlanting) { App.select({ type: 'planting', id: chip.dataset.pktPlanting }); return; }
      const card = e.target.closest && e.target.closest('.co-pkt');
      if (!card) return;
      const firstBed = (card.dataset.pktBeds || '').split(',').filter(Boolean)[0];
      if (firstBed) App.select({ type: 'bed', id: firstBed });
    });

    // Cross-Farm Spotlight & Metro Subway Line trigger from Crop library hover
    const lib = $('libList');
    if (lib) {
      lib.addEventListener('pointerover', e => {
        if (mode !== 'spotlight' && mode !== 'metro') return;
        const row = e.target.closest && e.target.closest('.lib-row[data-crop]');
        const next = row ? { cropId: row.dataset.crop, varietyId: row.dataset.variety || '' } : null;
        const same = (!next && !libSpot) || (next && libSpot && next.cropId === libSpot.cropId && next.varietyId === libSpot.varietyId);
        if (!same) { libSpot = next; later(); }
      });
      lib.addEventListener('pointerleave', () => {
        if (libSpot) { libSpot = null; later(); }
      });
    }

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
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-layout', 'data-view', 'data-sel'] });
    mo.observe(map, { attributes: true, attributeFilter: ['class'] });
    if ($('mapLabelToggle')) mo.observe($('mapLabelToggle'), { attributes: true, attributeFilter: ['aria-pressed'] });
    if (root.LRFThumbs && root.LRFThumbs.on) root.LRFThumbs.on(() => { lastMedKey = ''; lastPktKey = ''; lastLoomKey = ''; lastWalkKey = ''; lastAskKey = ''; lastBoardKey = ''; lastCrewKey = ''; lastMagicKey = ''; later(); });
    root.addEventListener('resize', later);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measured.clear(); later(); });
    later();
  }
  root.LRFCallouts = { start, paint: later, setMode, setLoupe, mode: () => mode, loupe: () => loupeOn };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(typeof window !== 'undefined' ? window : globalThis);
