/* Isolated Preview Sandbox for NE Veg Waves preview deployment ONLY.
 * Loaded BEFORE any planner script so all browser storage, IndexedDB databases,
 * Web Locks, and BroadcastChannels live under "lrf-preview:*".
 *
 * Guarantees:
 *   1. Never writes to live "lrf-next:*" localStorage or IndexedDB databases.
 *   2. Never reads or writes "lrf-next:sync", and hard-disables Cloud Sync & folder sync.
 *   3. Stores preview plans in isolated IndexedDB ("lrf-preview:lrf-next") so preview
 *      copies never eat into the shared 5 MB localStorage quota of the live app.
 *   4. On first visit in the same browser as the live app, automatically makes a
 *      read-only copy of the owner's live plan ("lrf-next:plan" + map/thumbs blobs)
 *      strictly into "lrf-preview:*", with 1-click refresh, backup upload, and reset.
 */
(function (root) {
  'use strict';
  const PREFIX = 'lrf-preview:';
  const LIVE_PLAN_KEY = 'lrf-next:plan';
  const LIVE_SYNC_KEY = 'lrf-next:sync';
  const IDB_MARKER = '{"__lrfIdbPlan":true}';
  const CLEARED_KEY = PREFIX + 'cleared';

  // ── 1. Capture raw browser primitives before isolating ──
  const SP = root.Storage && root.Storage.prototype;
  const origGet = SP && SP.getItem;
  const origSet = SP && SP.setItem;
  const origRemove = SP && SP.removeItem;
  const origClear = SP && SP.clear;
  const origKey = SP && SP.key;

  const idb = root.indexedDB;
  const origIdbOpen = idb && idb.open ? idb.open.bind(idb) : null;
  const origIdbDelete = idb && idb.deleteDatabase ? idb.deleteDatabase.bind(idb) : null;

  const rawGet = k => { try { return origGet.call(root.localStorage, k); } catch (_) { return null; } };
  const rawSet = (k, v) => origSet.call(root.localStorage, k, v);
  const rawRemove = k => { try { origRemove.call(root.localStorage, k); } catch (_) { /* ignore */ } };

  // ── 2. Isolate localStorage strictly to lrf-preview:* (block lrf-next:sync) ──
  if (SP && origGet && origSet && origRemove) {
    const isLS = self => { try { return self === root.localStorage; } catch (_) { return false; } };
    SP.getItem = function (key) {
      if (!isLS(this)) return origGet.call(this, key);
      const k = String(key);
      if (k === LIVE_SYNC_KEY) return null;
      return origGet.call(this, PREFIX + k);
    };
    SP.setItem = function (key, value) {
      if (!isLS(this)) return origSet.call(this, key, value);
      const k = String(key);
      if (k === LIVE_SYNC_KEY) return;
      const str = String(value);
      // Route preview plan payloads into isolated IndexedDB via store.js spillDevice()
      // so preview never consumes shared localStorage quota on the origin.
      if (k === LIVE_PLAN_KEY && str !== IDB_MARKER && origIdbOpen) {
        const err = new Error('Preview stores plans in isolated IndexedDB');
        err.name = 'QuotaExceededError';
        throw err;
      }
      return origSet.call(this, PREFIX + k, str);
    };
    SP.removeItem = function (key) {
      if (!isLS(this)) return origRemove.call(this, key);
      const k = String(key);
      if (k === LIVE_SYNC_KEY) return;
      return origRemove.call(this, PREFIX + k);
    };
    if (origClear && origKey) {
      SP.clear = function () {
        if (!isLS(this)) return origClear.call(this);
        const drop = [];
        for (let i = 0; i < this.length; i++) {
          const k = origKey.call(this, i);
          if (k && k.startsWith(PREFIX)) drop.push(k);
        }
        for (const k of drop) origRemove.call(this, k);
      };
    }
  }

  // Filter cross-tab storage events so edits in a live planner tab never lock or interrupt preview
  if (root.addEventListener) {
    const origAdd = root.addEventListener.bind(root);
    root.addEventListener = function (type, listener, options) {
      if (type !== 'storage' || typeof listener !== 'function') return origAdd(type, listener, options);
      const wrapped = function (ev) {
        if (!ev || ev.key == null || !String(ev.key).startsWith(PREFIX)) return;
        const proxied = {
          key: String(ev.key).slice(PREFIX.length),
          oldValue: ev.oldValue,
          newValue: ev.newValue,
          storageArea: ev.storageArea,
          url: ev.url
        };
        return listener.call(this, proxied);
      };
      return origAdd(type, wrapped, options);
    };
  }

  // ── 3. Isolate IndexedDB, Web Locks, and BroadcastChannel ──
  if (idb && origIdbOpen) {
    idb.open = function (name, version) {
      const target = String(name).startsWith(PREFIX) ? String(name) : PREFIX + String(name);
      return version !== undefined ? origIdbOpen(target, version) : origIdbOpen(target);
    };
  }
  if (idb && origIdbDelete) {
    idb.deleteDatabase = function (name) {
      const target = String(name).startsWith(PREFIX) ? String(name) : PREFIX + String(name);
      return origIdbDelete(target);
    };
  }
  if (root.navigator && root.navigator.locks && typeof root.navigator.locks.request === 'function') {
    const locks = root.navigator.locks;
    const origReq = locks.request.bind(locks);
    locks.request = function (name, ...rest) {
      const target = String(name).startsWith(PREFIX) ? String(name) : PREFIX + String(name);
      return origReq(target, ...rest);
    };
  }
  if (typeof root.BroadcastChannel === 'function') {
    const OrigBC = root.BroadcastChannel;
    root.BroadcastChannel = function PreviewBroadcastChannel(name) {
      const target = String(name).startsWith(PREFIX) ? String(name) : PREFIX + String(name);
      return new OrigBC(target);
    };
    root.BroadcastChannel.prototype = OrigBC.prototype;
  }

  // ── 4. Unregister any stale service worker on the preview path ONLY ──
  if (root.navigator && root.navigator.serviceWorker && root.navigator.serviceWorker.getRegistrations) {
    root.navigator.serviceWorker.getRegistrations().then(regs => {
      for (const r of regs) {
        if (r.scope && r.scope.includes('little-river-planner-preview')) r.unregister().catch(() => {});
      }
    }).catch(() => {});
  }

  // ── 5. Hard-disable Cloud Sync so preview never touches the sync worker ──
  let syncStub = null;
  Object.defineProperty(root, 'LRFSync', {
    configurable: true,
    enumerable: true,
    get() { return syncStub; },
    set(real) {
      if (!real || typeof real !== 'object') { syncStub = real; return; }
      syncStub = Object.assign({}, real, {
        supported: () => false,
        create: () => ({
          info: () => ({ supported: false, configured: false, url: '', label: '', status: 'off', cloud: null, first: false, error: '', until: null, savedAt: null, busy: false, checkedAt: 0, offer: false, photoNote: '', kept: false, keptNote: '', join: false, canJoin: false, joinNote: '', cloudJoined: false }),
          on: () => () => {},
          start: () => {},
          stop: () => {},
          touch: () => {},
          noteChanged: () => {},
          noteSaved: () => {},
          saveNow: () => Promise.resolve(),
          checkNow: () => Promise.resolve(),
          connect: () => Promise.reject(new Error('Cloud sync is disabled in preview mode.')),
          disconnect: () => {},
          linkService: () => null
        })
      });
    }
  });

  // ── 6. Strict read-only helpers for copying the user's live browser plan ──
  function readLiveBlob(key) {
    if (!origIdbOpen) return Promise.resolve(null);
    return new Promise(resolve => {
      let aborted = false;
      try {
        const req = origIdbOpen('lrf-next', 1);
        // Never create or alter the live DB if it doesn't already exist
        req.onupgradeneeded = () => { aborted = true; try { req.transaction.abort(); } catch (_) { /* ignore */ } };
        req.onerror = () => resolve(null);
        req.onsuccess = () => {
          const db = req.result;
          if (aborted || !db.objectStoreNames.contains('blobs')) { db.close(); resolve(null); return; }
          try {
            const tx = db.transaction('blobs', 'readonly');
            const g = tx.objectStore('blobs').get(key);
            g.onsuccess = () => { const v = typeof g.result === 'string' ? g.result : null; db.close(); resolve(v); };
            g.onerror = () => { db.close(); resolve(null); };
          } catch (_) { db.close(); resolve(null); }
        };
      } catch (_) { resolve(null); }
    });
  }
  function writePreviewBlob(key, value) {
    if (!origIdbOpen) return Promise.resolve(false);
    return new Promise((resolve, reject) => {
      const req = origIdbOpen(PREFIX + 'lrf-next', 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('blobs')) req.result.createObjectStore('blobs'); };
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('blobs', 'readwrite');
        tx.objectStore('blobs').put(value, key);
        tx.oncomplete = () => { db.close(); resolve(true); };
        tx.onerror = () => { db.close(); reject(tx.error); };
      };
    });
  }
  async function writePreviewPlanText(text) {
    const countKey = PREFIX + 'lrf-next:plan-n';
    const planKey = PREFIX + LIVE_PLAN_KEY;
    const nextCount = String((Number(rawGet(countKey)) || 0) + 1);
    if (origIdbOpen) {
      await writePreviewBlob('plan', text);
      rawSet(countKey, nextCount);
      rawSet(planKey, IDB_MARKER);
      return;
    }
    rawSet(countKey, nextCount);
    rawSet(planKey, text);
  }
  function hasLivePlan() {
    const v = rawGet(LIVE_PLAN_KEY);
    return !!(v && v.length > 2);
  }
  function getMeta() {
    try { return JSON.parse(rawGet(PREFIX + 'meta') || 'null'); } catch (_) { return null; }
  }
  function setMeta(m) {
    try { rawSet(PREFIX + 'meta', JSON.stringify(m)); } catch (_) { /* ignore */ }
  }
  async function copyLivePlanData() {
    let text = rawGet(LIVE_PLAN_KEY);
    if (text === IDB_MARKER) text = await readLiveBlob('plan');
    if (!text) throw new Error('No live plan was found in this browser.');
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.plantings)) throw new Error('The live plan in this browser could not be read.');
    // Copy optional media/records strictly read-only into preview IndexedDB
    for (const blobKey of ['thumbs', 'mapimage', 'attic', 'attic-new']) {
      const val = await readLiveBlob(blobKey);
      if (val) await writePreviewBlob(blobKey, val);
    }
    await writePreviewPlanText(text);
    rawRemove(CLEARED_KEY);
    const meta = { source: 'live', at: new Date().toISOString(), plantings: parsed.plantings.length, farm: (parsed.settings && parsed.settings.farm) || '' };
    setMeta(meta);
    return meta;
  }

  // Auto-bootstrap: on first open in the same browser as the live planner,
  // copy the user's live plan read-only before LRFStore.connect() loads it.
  // Also migrate any pre-existing bulky preview plan from localStorage into IndexedDB.
  let autoBootstrap = null;
  const existingPreview = rawGet(PREFIX + LIVE_PLAN_KEY);
  if (!existingPreview && rawGet(CLEARED_KEY) !== '1' && hasLivePlan()) {
    autoBootstrap = copyLivePlanData().then(() => {
      updateBarText();
      const b = document.getElementById('pvCopyLive');
      if (b) b.textContent = 'Refresh copy from live plan';
    }).catch(() => {});
  } else if (existingPreview && existingPreview !== IDB_MARKER && origIdbOpen) {
    autoBootstrap = writePreviewPlanText(existingPreview).catch(() => {});
  }

  // Ensure LRFStore.connect() waits for auto-bootstrap before app.js loads the plan
  let storeApi = null;
  Object.defineProperty(root, 'LRFStore', {
    configurable: true,
    enumerable: true,
    get() { return storeApi; },
    set(real) {
      if (!real || typeof real !== 'object' || typeof real.create !== 'function') { storeApi = real; return; }
      storeApi = Object.assign({}, real, {
        create(onStatus) {
          const s = real.create(onStatus);
          const origConnect = s.connect;
          s.connect = async () => {
            if (autoBootstrap) await autoBootstrap;
            return origConnect();
          };
          return s;
        }
      });
    }
  });

  async function copyLivePlan(btn) {
    const prev = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Copying live plan…';
    try {
      await copyLivePlanData();
      root.location.reload();
    } catch (err) {
      btn.disabled = false;
      btn.textContent = prev;
      if (root.LRFUI && root.LRFUI.toast) root.LRFUI.toast(err.message || 'Could not copy live plan.');
    }
  }
  async function loadExampleFarm(btn) {
    const prev = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Loading Example Farm…';
    try {
      const [planRes, invRes, thumbsRes, mapRes] = await Promise.all([
        fetch('preview-farm/backup-plan.json'),
        fetch('preview-farm/inventory.json'),
        fetch('preview-farm/thumbs.json'),
        fetch('preview-farm/farm-map.jpg')
      ]);
      if (!planRes.ok) throw new Error('Example Farm files could not be fetched.');
      const plan = await planRes.json();
      if (invRes.ok) plan.seedInventory = await invRes.json();
      const thumbsText = thumbsRes.ok ? await thumbsRes.text() : null;
      const mapBytes = mapRes.ok ? new Uint8Array(await mapRes.arrayBuffer()) : null;
      const file = new File([JSON.stringify(plan)], 'Example Farm (preview).json', { type: 'application/json' });
      const ok = await root.LRFApp.importBackup(file, {
        image: mapBytes ? { bytes: mapBytes, mime: 'image/jpeg', sha256: null } : null,
        thumbs: thumbsText,
        asked: true,
        exact: true
      });
      if (ok) {
        rawRemove(CLEARED_KEY);
        setMeta({ source: 'example', at: new Date().toISOString(), plantings: (plan.plantings || []).length, farm: 'Example Farm' });
        updateBarText();
      }
    } catch (err) {
      if (root.LRFUI && root.LRFUI.toast) root.LRFUI.toast(err.message || 'Could not load Example Farm.');
    } finally {
      btn.disabled = false;
      btn.textContent = prev;
    }
  }
  async function resetPreview() {
    const ok = root.LRFUI && root.LRFUI.confirm
      ? await root.LRFUI.confirm({ title: 'Reset preview sandbox?', body: 'Clears ONLY the isolated preview copy (lrf-preview:*). Your live planner and Cloud Sync are completely untouched.', confirmLabel: 'Reset preview', danger: true })
      : root.confirm('Clear ONLY the isolated preview sandbox? Your live plan is untouched.');
    if (!ok) return;
    if (SP && origKey && origRemove) {
      const drop = [];
      for (let i = 0; i < root.localStorage.length; i++) {
        const k = origKey.call(root.localStorage, i);
        if (k && k.startsWith(PREFIX)) drop.push(k);
      }
      for (const k of drop) rawRemove(k);
    }
    if (origIdbDelete) {
      for (const dbName of ['lrf-next', 'lrf-next-snaps', 'lrf-next-kept', 'lrf-next-folder']) {
        try { origIdbDelete(PREFIX + dbName); } catch (_) { /* ignore */ }
      }
    }
    try { rawSet(CLEARED_KEY, '1'); } catch (_) { /* ignore */ }
    root.location.reload();
  }

  // ── 7. Mount slim, collapsible Preview Sandbox Bar ──
  let statusEl = null;
  function updateBarText() {
    if (!statusEl) return;
    const meta = getMeta();
    if (meta && meta.source === 'live') {
      statusEl.textContent = `Isolated copy of your live plan (${meta.plantings} plantings) · live data & sync untouched`;
    } else if (meta && meta.source === 'backup') {
      statusEl.textContent = `Isolated copy from backup (${meta.plantings} plantings) · live data & sync untouched`;
    } else if (meta && meta.source === 'example') {
      statusEl.textContent = `Example Farm loaded (${meta.plantings} plantings) · isolated preview (live data & sync untouched)`;
    } else if (!hasLivePlan()) {
      statusEl.textContent = 'No live plan found in this browser — open in your live planner browser, or click "Load backup (.zip/.json)…"';
    } else {
      statusEl.textContent = 'NE Veg Waves Preview (PR 1–10) · Isolated sandbox (live plan & sync untouched)';
    }
  }
  function mountBar() {
    const style = document.createElement('style');
    style.textContent = [
      'body { display: flex !important; flex-direction: column !important; }',
      'body > .pv-bar, body > .top, body > .first-run { flex: 0 0 auto !important; }',
      'body > .work { flex: 1 1 0 !important; min-height: 0 !important; }',
      '#syncBtn, #firstCloud, #syncStrip, #firstFolder, #folderMenu { display: none !important; }',
      '.pv-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; padding: 6px 12px; background: #13241c; color: #f6f4ee; font: 500 12px/1.35 system-ui, -apple-system, sans-serif; border-bottom: 1px solid rgba(255,255,255,0.14); z-index: 90; }',
      '.pv-bar[hidden] { display: none !important; }',
      '.pv-pill { display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px; border-radius: 999px; background: #e4521b; color: #fff; font-weight: 700; font-size: 11px; letter-spacing: 0.03em; text-transform: uppercase; }',
      '.pv-msg { flex: 1 1 220px; color: rgba(246,244,238,0.92); }',
      '.pv-acts { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }',
      '.pv-btn { appearance: none; border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.09); color: #fff; border-radius: 6px; padding: 4px 10px; font: 600 12px/1.2 system-ui, -apple-system, sans-serif; cursor: pointer; white-space: nowrap; }',
      '.pv-btn:hover { background: rgba(255,255,255,0.18); }',
      '.pv-btn.primary { background: #2c8a56; border-color: #2c8a56; }',
      '.pv-btn.primary:hover { background: #237446; }',
      '.pv-btn:disabled { opacity: 0.6; cursor: wait; }',
      '.pv-x { appearance: none; border: 0; background: none; color: rgba(255,255,255,0.72); font-size: 16px; line-height: 1; padding: 2px 6px; cursor: pointer; }',
      '.pv-x:hover { color: #fff; }',
      '.pv-fab { position: fixed; right: 12px; bottom: 12px; z-index: 95; appearance: none; border: 1px solid rgba(255,255,255,0.2); background: #13241c; color: #fff; border-radius: 999px; padding: 6px 12px; font: 700 11px/1 system-ui, -apple-system, sans-serif; letter-spacing: 0.03em; cursor: pointer; box-shadow: 0 4px 14px rgba(0,0,0,0.25); }',
      '.pv-fab[hidden] { display: none !important; }',
      '@media print { .pv-bar, .pv-fab { display: none !important; } }'
    ].join('\n');
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.className = 'pv-bar';
    bar.id = 'previewSandboxBar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Preview sandbox controls');

    const pill = document.createElement('span');
    pill.className = 'pv-pill';
    pill.textContent = 'Preview';

    statusEl = document.createElement('span');
    statusEl.className = 'pv-msg';
    updateBarText();

    const acts = document.createElement('div');
    acts.className = 'pv-acts';

    const liveFound = hasLivePlan();
    const meta = getMeta();
    if (liveFound) {
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'pv-btn primary';
      copyBtn.id = 'pvCopyLive';
      copyBtn.textContent = meta && meta.source === 'live' ? 'Refresh copy from live plan' : 'Copy my live plan into preview';
      copyBtn.title = 'Reads your live browser plan read-only and saves a separate copy strictly in preview storage';
      copyBtn.addEventListener('click', () => copyLivePlan(copyBtn));
      acts.appendChild(copyBtn);
    }

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = liveFound ? 'pv-btn' : 'pv-btn primary';
    loadBtn.id = 'pvLoadBackup';
    loadBtn.textContent = 'Load backup (.zip/.json)…';
    loadBtn.title = 'Import a backup file into the isolated preview copy';
    loadBtn.addEventListener('click', () => { const f = document.getElementById('importFile'); if (f) f.click(); });
    acts.appendChild(loadBtn);

    const exBtn = document.createElement('button');
    exBtn.type = 'button';
    exBtn.className = 'pv-btn';
    exBtn.id = 'pvLoadExample';
    exBtn.textContent = 'Load Example Farm';
    exBtn.title = 'Load the public 623-planting made-up Example Farm';
    exBtn.addEventListener('click', () => loadExampleFarm(exBtn));
    acts.appendChild(exBtn);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'pv-btn';
    resetBtn.id = 'pvReset';
    resetBtn.textContent = 'Reset preview';
    resetBtn.title = 'Clear only preview storage (live plan untouched)';
    resetBtn.addEventListener('click', resetPreview);
    acts.appendChild(resetBtn);

    const hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'pv-x';
    hideBtn.setAttribute('aria-label', 'Hide preview bar');
    hideBtn.title = 'Collapse preview bar';
    hideBtn.textContent = '×';

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'pv-fab';
    fab.id = 'pvRestoreBar';
    fab.textContent = 'Preview sandbox';
    fab.hidden = true;

    hideBtn.addEventListener('click', () => { bar.hidden = true; fab.hidden = false; });
    fab.addEventListener('click', () => { bar.hidden = false; fab.hidden = true; });

    bar.append(pill, statusEl, acts, hideBtn);
    document.body.prepend(bar);
    document.body.appendChild(fab);

    // Track manual backup imports so status reflects the loaded farm copy
    const imp = document.getElementById('importFile');
    if (imp) {
      imp.addEventListener('change', () => {
        setTimeout(() => {
          const st = root.LRFApp && root.LRFApp.state && root.LRFApp.state();
          if (st && st.plan && Array.isArray(st.plan.plantings)) {
            rawRemove(CLEARED_KEY);
            setMeta({ source: 'backup', at: new Date().toISOString(), plantings: st.plan.plantings.length, farm: (st.plan.settings && st.plan.settings.farm) || '' });
            updateBarText();
          }
        }, 800);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar);
  else mountBar();
})(window);
