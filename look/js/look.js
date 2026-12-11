/* The look, proposed: what a style sheet cannot do by itself. Preview only; it keeps nothing but its own four dials.
   1. A change of page runs as a view transition (the frame holds still, the chosen tab slides).
   2. The look lab: flip between today's look and this one ( ` ), and turn four dials. */
(function (root) {
  'use strict';
  const doc = root.document, KEY = 'lrf.look.lab';
  const sheet = () => doc.querySelector('link[href$="css/look.css"]');
  const calm = () => root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const on = () => { const s = sheet(); return !!s && !s.disabled; };

  // 1. a press on a tab changes the page as one movement. Only that press: anything in the planner that changes the page
  //    itself goes on at once, as it always has, because what follows it may measure the new page straight away.
  function wrapViews() {
    if (doc.documentElement.dataset.lookTabs) return;
    doc.documentElement.dataset.lookTabs = '1';
    doc.addEventListener('click', e => {
      const tab = e.target && e.target.closest && e.target.closest('[data-view-btn]'), App = root.LRFApp;
      if (!tab || !App || !doc.startViewTransition || calm() || !on() || tab.dataset.viewBtn === App.state.view) return;
      e.stopPropagation();
      const move = doc.startViewTransition(() => { App.setView(tab.dataset.viewBtn); });
      for (const p of [move.ready, move.finished, move.updateCallbackDone]) if (p && p.catch) p.catch(() => {});
    }, true);
  }

  // 2. the look lab
  const DIALS = [
    { id: 'tone', label: 'Ground tone', min: 60, max: 250, step: 1, start: 135, word: v => (v < 100 ? 'warm' : v > 180 ? 'cool' : 'neutral') },
    { id: 'light', label: 'Ground light', min: 0.92, max: 0.985, step: 0.005, start: 0.955, word: v => Math.round(v * 100) + '%' },
    { id: 'round', label: 'Roundness', min: 0.5, max: 1.5, step: 0.05, start: 1, word: v => Math.round(v * 100) + '%' },
    { id: 'depth', label: 'Depth', min: 0.3, max: 1.8, step: 0.05, start: 1, word: v => Math.round(v * 100) + '%' },
  ];
  let kept = {};
  try { kept = JSON.parse(root.localStorage.getItem(KEY) || '{}') || {}; } catch (_) { kept = {}; }
  const val = d => (typeof kept[d.id] === 'number' ? kept[d.id] : d.start);
  function apply() {
    const st = doc.documentElement.style, tone = val(DIALS[0]), light = val(DIALS[1]);
    st.setProperty('--look-ground', `oklch(${light} 0.004 ${tone})`);
    st.setProperty('--look-ground-deep', `oklch(${Math.max(0.86, light - 0.04)} 0.008 ${tone})`);
    st.setProperty('--round', String(val(DIALS[2])));
    st.setProperty('--depth', String(val(DIALS[3])));
  }
  function keep() { try { root.localStorage.setItem(KEY, JSON.stringify(kept)); } catch (_) { /* a preview: nothing is lost */ } }
  function flip(to) {
    const s = sheet(); if (!s) return;
    s.disabled = typeof to === 'boolean' ? !to : !s.disabled;
    doc.documentElement.dataset.look = s.disabled ? 'today' : 'proposed';
    for (const b of doc.querySelectorAll('.lab-flip button')) b.setAttribute('aria-pressed', String((b.dataset.look === 'proposed') === !s.disabled));
    root.dispatchEvent(new Event('resize'));   // the map measures itself again
  }
  function build() {
    if (doc.querySelector('.lab-btn')) return;
    const btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'lab-btn'; btn.innerHTML = '<i></i>Look lab';
    const lab = doc.createElement('div'); lab.className = 'lab'; lab.id = 'lookLab'; lab.setAttribute('aria-label', 'Look lab');
    const native = 'popover' in HTMLElement.prototype;
    if (native) { lab.setAttribute('popover', 'auto'); btn.setAttribute('popovertarget', 'lookLab'); } else { lab.hidden = true; btn.addEventListener('click', () => { lab.hidden = !lab.hidden; }); }
    lab.innerHTML = '<h4>Look lab</h4><p>A preview. Nothing here touches your plan. Press <kbd>`</kbd> to flip.</p>'
      + '<div class="lab-flip" role="group" aria-label="Which look"><button type="button" data-look="today" aria-pressed="false">Today’s look</button><button type="button" data-look="proposed" aria-pressed="true">Proposed</button></div>'
      + DIALS.map(d => `<label>${d.label}<input type="range" data-dial="${d.id}" min="${d.min}" max="${d.max}" step="${d.step}" value="${val(d)}"><output>${d.word(val(d))}</output></label>`).join('')
      + '<div class="lab-foot"><button type="button" data-lab="reset">Reset</button><button type="button" class="main" data-lab="copy">Copy settings</button></div>';
    lab.addEventListener('input', e => {
      const d = DIALS.find(x => x.id === e.target.dataset.dial); if (!d) return;
      kept[d.id] = +e.target.value; e.target.nextElementSibling.textContent = d.word(kept[d.id]); apply(); keep();
    });
    lab.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.look) flip(b.dataset.look === 'proposed');
      if (b.dataset.lab === 'reset') { kept = {}; keep(); apply(); for (const i of lab.querySelectorAll('input[type=range]')) { const d = DIALS.find(x => x.id === i.dataset.dial); i.value = d.start; i.nextElementSibling.textContent = d.word(d.start); } }
      if (b.dataset.lab === 'copy') { const text = 'look: ' + JSON.stringify(Object.fromEntries(DIALS.map(d => [d.id, val(d)]))); (root.navigator.clipboard ? root.navigator.clipboard.writeText(text) : Promise.reject()).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = text; }); }
    });
    doc.body.append(btn, lab);
    doc.addEventListener('keydown', e => { if (e.key === '`' && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) flip(); });
  }
  apply();
  const start = () => { build(); wrapViews(); };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})(window);
