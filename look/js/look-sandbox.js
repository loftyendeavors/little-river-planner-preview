/* The look preview: what keeps it apart from the live planner. Loaded before every planner script.
 *
 * The preview is served from the same site as the live planner, so the two share one browser store. This file makes the
 * page read that store and never write it:
 *   1. Text storage (localStorage) is, for this page, a list held in memory. It starts as a copy of the live planner's plan,
 *      its count and a few choices of view. Nothing the page writes reaches the real storage, but the look lab's four dials
 *      (one key, "lrf-look:lab"). A reload starts again from the live plan as it then stands.
 *   2. Every database, lock and channel the page opens gets a name of its own ("lrf-look:…"): the live planner's are never
 *      opened for writing, its window is never asked to hand the plan over, and no plan folder is remembered here.
 *   3. The farm photo and the variety photographs are copied, read-only, from the live planner's database into the preview's.
 *   4. The network is off but for this site's own files: no cloud sync, no supplier pages, no controllers. Pictures still load.
 *   5. No folder can be chosen and no offline copy of the page is kept.
 */
(function (root) {
  'use strict';
  const P = 'lrf-look:', LIVE_DB = 'lrf-next', BLOBS = ['mapimage', 'thumbs', 'attic', 'attic-new'];
  // what is read from the live planner's text storage: the plan, its count, and choices of view. Not cloud sync's settings,
  // not this device's name, not the address of any service.
  const TAKE = ['lrf-next:plan', 'lrf-next:plan-n', 'lrf-next:timeline', 'lrf-next:tasks', 'lrf-next:openings', 'lrf-next:yield-way', 'lrf-next:lib-shut',
    'lrf.map.lens', 'lrf.map.labels', 'lrf.map.dimPhoto', 'lrf.tryCard', 'lrf.water', 'lrf.seedCardRows', 'lrf.changes.seen'];
  const LAB = 'lrf.look.lab';
  const own = name => (String(name).startsWith(P) ? String(name) : P + name);
  const said = { plan: false, blobs: [], at: new Date().toISOString() };

  // 1. text storage, in memory
  const SP = root.Storage && root.Storage.prototype, mem = new Map();
  let ls = null;
  try { ls = root.localStorage; } catch (_) { ls = null; }
  if (SP && ls) {
    const real = { get: SP.getItem, set: SP.setItem, remove: SP.removeItem, clear: SP.clear, key: SP.key };
    for (const key of TAKE) { let v = null; try { v = real.get.call(ls, key); } catch (_) { v = null; } if (typeof v === 'string') mem.set(key, v); }
    try { const lab = real.get.call(ls, P + 'lab'); if (typeof lab === 'string') mem.set(LAB, lab); } catch (_) { /* the dials start where they start */ }
    said.plan = (mem.get('lrf-next:plan') || '').length > 2;
    const mine = self => self === ls;
    SP.getItem = function (key) { return mine(this) ? (mem.has(String(key)) ? mem.get(String(key)) : null) : real.get.call(this, key); };
    SP.setItem = function (key, value) {
      if (!mine(this)) return real.set.call(this, key, value);
      mem.set(String(key), String(value));
      if (String(key) === LAB) { try { real.set.call(this, P + 'lab', String(value)); } catch (_) { /* the dials are not kept */ } }
      return undefined;
    };
    SP.removeItem = function (key) { if (!mine(this)) return real.remove.call(this, key); mem.delete(String(key)); return undefined; };
    SP.clear = function () { if (!mine(this)) return real.clear.call(this); mem.clear(); return undefined; };
    SP.key = function (i) { if (!mine(this)) return real.key.call(this, i); const keys = [...mem.keys()]; return i >= 0 && i < keys.length ? keys[i] : null; };
  }
  // the live planner's writes are no news to this page: it holds its own copy
  const listen = root.addEventListener;
  root.addEventListener = function (type) { if (type === 'storage') return undefined; return listen.apply(this, arguments); };

  // 2. databases, locks and channels under names of their own
  const idb = root.indexedDB || null, open0 = idb && idb.open ? idb.open.bind(idb) : null, drop0 = idb && idb.deleteDatabase ? idb.deleteDatabase.bind(idb) : null;
  if (open0) idb.open = function (name, version) { return version === undefined ? open0(own(name)) : open0(own(name), version); };
  if (drop0) idb.deleteDatabase = function (name) { return drop0(own(name)); };
  const locks = root.navigator && root.navigator.locks;
  if (locks && typeof locks.request === 'function') { const ask = locks.request.bind(locks); locks.request = function (name, ...rest) { return ask(own(name), ...rest); }; }
  if (typeof root.BroadcastChannel === 'function') {
    const Channel = root.BroadcastChannel;
    root.BroadcastChannel = function (name) { return new Channel(own(name)); };
    root.BroadcastChannel.prototype = Channel.prototype;
  }

  // 3. the photographs: read from the live planner's database, which is never made here and never written
  function liveBlob(name) {
    if (!open0) return Promise.resolve(null);
    return new Promise(resolve => {
      let none = false, req;
      try { req = open0(LIVE_DB, 1); } catch (_) { resolve(null); return; }
      req.onupgradeneeded = () => { none = true; try { req.transaction.abort(); } catch (_) { /* nothing was made */ } };
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
      req.onsuccess = () => {
        const db = req.result;
        if (none || !db.objectStoreNames.contains('blobs')) { db.close(); resolve(null); return; }
        try {
          const get = db.transaction('blobs', 'readonly').objectStore('blobs').get(name);
          get.onsuccess = () => { const v = typeof get.result === 'string' ? get.result : null; db.close(); resolve(v); };
          get.onerror = () => { db.close(); resolve(null); };
        } catch (_) { db.close(); resolve(null); }
      };
    });
  }
  function ownBlobs(work) {
    return new Promise((resolve, reject) => {
      const req = open0(P + LIVE_DB, 1);
      req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('blobs')) req.result.createObjectStore('blobs'); };
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const db = req.result, tx = db.transaction('blobs', 'readwrite');
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
        work(tx.objectStore('blobs'));
      };
    });
  }
  const ready = !open0 ? Promise.resolve() : (async () => {
    for (const name of BLOBS) {
      const text = await liveBlob(name);
      await ownBlobs(store => { if (typeof text === 'string') store.put(text, name); else store.delete(name); });
      if (typeof text === 'string') said.blobs.push(name);
    }
  })().catch(() => { /* the plan still opens, without its photographs */ });
  // the planner connects to its storage only once the photographs are in place
  let store = null;
  Object.defineProperty(root, 'LRFStore', {
    configurable: true, enumerable: true,
    get() { return store; },
    set(real) {
      if (!real || typeof real.create !== 'function') { store = real; return; }
      store = Object.assign({}, real, { create(onStatus) { const s = real.create(onStatus), connect = s.connect; s.connect = async () => { await ready; return connect(); }; return s; } });
    }
  });

  // 4. the network: this site's own files, and nothing else
  if (typeof root.fetch === 'function') {
    const fetch0 = root.fetch.bind(root), off = () => Promise.reject(new TypeError('The look preview is off the network.'));
    root.fetch = function (input, init) {
      let url;
      try { url = new URL(typeof input === 'string' ? input : input && input.url, root.location.href); } catch (_) { return off(); }
      return url.origin === root.location.origin ? fetch0(input, init) : off();
    };
  }

  // 5. no folder, no offline copy
  try { root.showDirectoryPicker = undefined; } catch (_) { /* then the planner's own check decides */ }
  const sw = root.navigator && root.navigator.serviceWorker;
  if (sw) { try { sw.register = () => Promise.reject(new Error('The look preview keeps no offline copy.')); } catch (_) { /* js/pwa.js is not served here either */ } }

  root.LRFLookPreview = { prefix: P, said, ready };
})(window);
