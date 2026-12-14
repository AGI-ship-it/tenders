// Component behaviours (tabs, modal, drawer, toast, OTP, upload, dropdown).
// Framework-free. Call init(root) after markup is in the DOM.
// Icons: Lucide (https://lucide.dev). <i data-lucide="name"> becomes an <svg>.
// Class prefix is injected by the generator: ag-
import { createIcons, icons } from 'lucide';
import { createDataTable } from './datatable.js';
import { missionOptions, cellTypeTables } from './datatable-samples.js';

const PFX = 'ag-';
let docBound = false;

export function init(root = document) {
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  createIcons({ icons });

  // bind document handlers once per page, even if this module is loaded twice
  if (!docBound && !globalThis.__dsDocBound) {
    docBound = true; globalThis.__dsDocBound = true;
    document.addEventListener('click', (e) => {
      const rv = e.target.closest('[data-reveal]');
      if (rv) { const i = rv.parentElement.querySelector('input'); const show = i.type === 'password'; i.type = show ? 'text' : 'password';
        rv.setAttribute('aria-pressed', String(show)); rv.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        rv.innerHTML = `<svg class="lucide" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${show ? '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="m2 2 20 20"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/>' : '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'}</svg>`; }
      const cl = e.target.closest('[data-clear]');
      if (cl) { const i = cl.parentElement.querySelector('input'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.focus(); }
      const ch = e.target.closest('[data-chip-toggle]:not(:disabled)');
      if (ch) { const on = ch.getAttribute('aria-pressed') !== 'true'; ch.setAttribute('aria-pressed', String(on));
        if (!ch.querySelector('svg:not(.lucide-check)') || ch.querySelector('.lucide-check')) { const c = ch.querySelector('.lucide-check'); if (on && !c && !ch.querySelector('svg')) ch.insertAdjacentHTML('afterbegin', '<svg class="lucide lucide-check" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'); if (!on && c) c.remove(); } }
      const rm = e.target.closest('[data-chip-remove]:not(:disabled)');
      if (rm) { const chip = rm.closest(`.${PFX}chip`); const next = chip?.nextElementSibling?.querySelector('[data-chip-remove]') || chip?.previousElementSibling?.querySelector('[data-chip-remove]'); chip?.remove(); next?.focus(); }
      const t = e.target.closest('[data-open],[data-close],[data-toast]');
      if (t) {
        if (t.dataset.open !== undefined) document.getElementById(t.dataset.open)?.showModal();
        if (t.dataset.close !== undefined) t.closest('dialog')?.close();
        if (t.dataset.toast) toast(t.dataset.toast);
      }
      document.querySelectorAll(`details.${PFX}dropdown[open], details.${PFX}popover[open]`).forEach((d) => {
        if (!d.contains(e.target)) d.open = false;
      });
    });
  }

  $$('dialog').forEach((d) => {
    if (d.dataset.bound) return;
    d.dataset.bound = '1';
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });

  $$('[data-tabs]').forEach((w) => {
    if (w.dataset.bound) return;
    w.dataset.bound = '1';
    const tabs = [...w.querySelectorAll('[role=tab]')];
    const panels = [...w.querySelectorAll('[role=tabpanel]')];
    const sel = (i) => {
      tabs.forEach((t, j) => {
        t.setAttribute('aria-selected', i === j);
        t.tabIndex = i === j ? 0 : -1;
        if (panels[j]) panels[j].hidden = i !== j;
      });
      tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.onclick = () => sel(i);
      t.onkeydown = (e) => {
        const rtl = (w.closest('[dir]')?.getAttribute('dir') || document.documentElement.dir) === 'rtl';
        const n = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
        if (n) sel((i + n + tabs.length) % tabs.length);
      };
    });
  });

  $$('[data-otp]').forEach((g) => {
    const ins = [...g.querySelectorAll('input')];
    ins.forEach((inp, i) => {
      inp.oninput = () => { if (inp.value && ins[i + 1]) ins[i + 1].focus(); };
      inp.onkeydown = (e) => { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); };
      inp.onpaste = (e) => {
        const v = (e.clipboardData.getData('text') || '').replace(/\D/g, '');
        if (v.length > 1) {
          e.preventDefault();
          ins.forEach((x, j) => (x.value = v[j] || ''));
          ins[Math.min(v.length, ins.length) - 1].focus();
        }
      };
    });
  });

  $$('[data-upload]').forEach((i) => {
    i.onchange = () => {
      const list = i.parentElement.querySelector('[data-upload-list]');
      if (list) list.textContent = [...i.files].map((f) => f.name).join(', ');
    };
  });

  $$('[data-count]').forEach((t) => {
    if (t.dataset.bound) return; t.dataset.bound = '1';
    const out = document.getElementById(t.getAttribute('aria-describedby')?.split(' ').pop());
    const upd = () => { if (out) out.textContent = `${t.value.length} / ${t.maxLength}`; };
    t.addEventListener('input', upd); upd();
  });

  $$('[data-datepicker]').forEach((w) => {
    if (w.dataset.bound) return;
    w.dataset.bound = '1';
    datepicker(w);
  });

  $$('[data-select]').forEach((w) => {
    if (w.dataset.bound) return;
    w.dataset.bound = '1';
    selectbox(w);
  });

  $$('[data-datatable]').forEach((w) => {
    if (w.dataset.bound) return;
    w.dataset.bound = '1';
    mountDataTable(w);
  });
}

/* ---------- data table: mounts the sample presets used in the docs and stories ---------- */
export function mountDataTable(el) {
  let cfg = {};
  try { cfg = JSON.parse(el.getAttribute('data-datatable') || '{}'); } catch (e) { cfg = {}; }
  const { preset, index, rows, editing, remark, scrollX, scrollToEnd, ...rest } = cfg;
  const opts = preset === 'cell' ? cellTypeTables()[index || 0].options : missionOptions();
  if (preset !== 'cell') opts.selectable = true;
  if (rows === 'none') opts.rows = [];
  if (remark && opts.rows[0]) opts.rows[0].remarks = remark;
  if (editing === 'first' && opts.rows[0]) opts.editing = { row: opts.rows[0].id, col: 'remarks' };
  Object.assign(opts, rest);
  if (opts.pinnedUntil === 'none') opts.pinnedUntil = null;
  el._dt = createDataTable(el, opts);
  const sc = el.querySelector('[class$="dt__scroll"]');
  if (sc && (scrollX || scrollToEnd)) requestAnimationFrame(() => { sc.scrollLeft = scrollToEnd ? sc.scrollWidth : scrollX; });
  if (editing && el.contains(document.activeElement) === false) { /* keep page focus where it is in docs */ }
  return el._dt;
}

/* ---------- custom select: listbox popover, single or multiple, search, groups, type-ahead ---------- */
function selectbox(w) {
  const multi = 'multiple' in w.dataset;
  const btn = w.querySelector(`.${PFX}cselect__trigger`), val = w.querySelector(`.${PFX}cselect__value`);
  const pop = w.querySelector(`.${PFX}cselect__pop`), list = w.querySelector('[role=listbox]');
  const search = w.querySelector(`.${PFX}cselect__search input`);
  const opts = () => [...list.querySelectorAll('[role=option]')];
  const live = () => opts().filter((o) => !o.hidden && o.getAttribute('aria-disabled') !== 'true');
  const chosen = () => opts().filter((o) => o.getAttribute('aria-selected') === 'true');
  const ph = w.dataset.placeholder || 'Select';
  let active = -1, typed = '', typedAt = 0, foot = null;
  opts().forEach((o, i) => { o.id ||= `${list.id || (list.id = 'lb' + Math.random().toString(36).slice(2, 7))}-o${i}`; });

  const paint = () => {
    const c = chosen();
    val.classList.toggle('is-placeholder', !c.length);
    if (!c.length) { val.textContent = ph; }
    else if (!multi) { const lead = c[0].querySelector(`svg.lucide, .${PFX}cselect__dot`); val.innerHTML = (lead ? lead.outerHTML : '') + `<span>${c[0].querySelector(`.${PFX}cselect__label>span`).textContent}</span>`; }
    else { const names = c.map((o) => o.querySelector(`.${PFX}cselect__label>span`).textContent); val.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis">${names[0]}</span>${names.length > 1 ? `<span class="${PFX}cselect__more">+${names.length - 1}</span>` : ''}`; }
    if (foot) foot.firstChild.textContent = `${c.length} selected`;
  };
  const setActive = (i) => {
    const l = live(); if (!l.length) { active = -1; list.removeAttribute('aria-activedescendant'); return; }
    active = Math.max(0, Math.min(i, l.length - 1));
    opts().forEach((o) => o.classList.remove('is-active'));
    const o = l[active]; o.classList.add('is-active'); list.setAttribute('aria-activedescendant', o.id);
    o.scrollIntoView({ block: 'nearest' });
  };
  const onDoc = (e) => { if (!w.contains(e.target)) close(false); };
  const open = () => {
    if (btn.disabled || !pop.hidden) return;
    pop.hidden = false; btn.setAttribute('aria-expanded', 'true');
    const r = btn.getBoundingClientRect();
    pop.classList.toggle('is-up', innerHeight - r.bottom < 300 && r.top > innerHeight - r.bottom);
    const c = chosen()[0]; setActive(c ? live().indexOf(c) : 0);
    (search || list).focus({ preventScroll: true });
    document.addEventListener('pointerdown', onDoc, true);
  };
  const close = (focus = true) => {
    if (pop.hidden) return;
    pop.hidden = true; btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onDoc, true);
    if (search && search.value) { search.value = ''; filter(); }
    if (focus) btn.focus();
  };
  const pick = (o) => {
    if (!o || o.getAttribute('aria-disabled') === 'true') return;
    if (multi) o.setAttribute('aria-selected', String(o.getAttribute('aria-selected') !== 'true'));
    else { opts().forEach((x) => x.setAttribute('aria-selected', String(x === o))); }
    paint();
    w.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: multi ? chosen().map((x) => x.dataset.value) : o.dataset.value } }));
    if (!multi) close();
  };
  const filter = () => {
    const q = (search?.value || '').trim().toLowerCase();
    opts().forEach((o) => { o.hidden = !!q && !o.textContent.toLowerCase().includes(q); });
    list.querySelectorAll(`.${PFX}cselect__group`).forEach((g) => {
      let n = g.nextElementSibling, any = false;
      while (n && !n.classList.contains(`${PFX}cselect__group`)) { if (!n.hidden) any = true; n = n.nextElementSibling; }
      g.hidden = !any;
    });
    let empty = list.querySelector(`.${PFX}cselect__empty`);
    if (!live().length) { if (!empty) { empty = document.createElement('li'); empty.className = `${PFX}cselect__empty`; empty.setAttribute('role', 'presentation'); empty.textContent = 'No results'; list.append(empty); } }
    else empty?.remove();
    setActive(0);
  };
  if (multi) {
    foot = document.createElement('div'); foot.className = `${PFX}cselect__foot`;
    foot.innerHTML = `<span></span><button type="button">Clear</button>`;
    foot.querySelector('button').addEventListener('click', () => { opts().forEach((o) => o.setAttribute('aria-selected', 'false')); paint(); w.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { value: [] } })); });
    pop.append(foot);
  }
  btn.addEventListener('click', () => (pop.hidden ? open() : close()));
  btn.addEventListener('keydown', (e) => { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); } });
  list.addEventListener('click', (e) => pick(e.target.closest('[role=option]')));
  list.addEventListener('pointermove', (e) => { const o = e.target.closest('[role=option]'); if (o && live().includes(o)) setActive(live().indexOf(o)); });
  search?.addEventListener('input', filter);
  pop.addEventListener('keydown', (e) => {
    const l = live();
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Home' && e.target === list) { e.preventDefault(); setActive(0); }
    else if (e.key === 'End' && e.target === list) { e.preventDefault(); setActive(l.length - 1); }
    else if (e.key === 'Enter' || (e.key === ' ' && e.target === list)) { e.preventDefault(); pick(l[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') close(false);
    else if (e.target === list && e.key.length === 1) {
      typed = (Date.now() - typedAt > 600 ? '' : typed) + e.key.toLowerCase(); typedAt = Date.now();
      const i = l.findIndex((o) => o.textContent.trim().toLowerCase().startsWith(typed)); if (i > -1) setActive(i);
    }
  });
  paint();
}

/* ---------- date picker: single date or range, presets, compact calendar ---------- */
const DP_PRESETS = [['today', 'Today'], ['yesterday', 'Yesterday'], ['last7', 'Last 7 days'], ['last30', 'Last 30 days'],
  ['thisMonth', 'This month'], ['lastMonth', 'Last month'], ['custom', 'Custom range']];
const dIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dParse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const dAdd = (s, n) => { const d = dParse(s); d.setDate(d.getDate() + n); return dIso(d); };
const dLang = () => { const l = document.documentElement.lang || 'en'; return l.startsWith('en') ? 'en-GB' : l; };
// "4–10 Dec", "28 Nov – 4 Dec", "9 Dec"; the year only when it is not this year
function dSpan(f, t) {
  const a = dParse(f), b = dParse(t), thisYear = new Date().getFullYear();
  const yr = (d) => (d.getFullYear() !== thisYear ? { year: 'numeric' } : {});
  const o = (d, withMonth = true) => d.toLocaleDateString(dLang(), { day: 'numeric', ...(withMonth ? { month: 'short' } : {}), ...yr(d) });
  if (f === t) return o(a);
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear() && dLang().startsWith('en')) return `${a.getDate()}–${o(b)}`;
  return `${o(a)} – ${o(b)}`;
}
const dFmt = (s, year = true) => (s ? dParse(s).toLocaleDateString(dLang(), { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }) : '');
function dPreset(k) {
  const t = dIso(new Date()), n = new Date();
  if (k === 'today') return [t, t];
  if (k === 'yesterday') { const y = dAdd(t, -1); return [y, y]; }
  if (k === 'last7') return [dAdd(t, -6), t];
  if (k === 'last30') return [dAdd(t, -29), t];
  if (k === 'thisMonth') return [dIso(new Date(n.getFullYear(), n.getMonth(), 1)), t];
  if (k === 'lastMonth') return [dIso(new Date(n.getFullYear(), n.getMonth() - 1, 1)), dIso(new Date(n.getFullYear(), n.getMonth(), 0))];
  return ['', ''];
}

function datepicker(w) {
  const range = w.dataset.mode === 'range';
  const btn = w.querySelector(`.${PFX}dp-trigger`), out = w.querySelector(`.${PFX}dp-value`);
  let val = { preset: '', from: '', to: '' };
  if (range) { const k = w.dataset.preset || 'last7'; const [f, t] = dPreset(k); val = { preset: k, from: f, to: t }; }
  else if (w.dataset.value) val.from = w.dataset.value;
  let pop = null, draft = null, onDoc = null;
  const label = () => {
    if (!range) return val.from ? dFmt(val.from) : 'Pick a date';
    const name = DP_PRESETS.find(([k]) => k === val.preset && k !== 'custom')?.[1];
    if (!val.from) return 'Pick dates';
    const span = dSpan(val.from, val.to || val.from);
    return name ? `${name} <small>· ${span}</small>` : span;
  };
  const sync = () => {
    out.innerHTML = label();
    w.dataset.from = val.from; w.dataset.to = range ? val.to : val.from; w.dataset.preset = val.preset || '';
  };
  sync();
  const close = (focus = true) => {
    if (!pop) return;
    pop.remove(); pop = null; btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onDoc, true);
    if (focus) btn.focus();
  };
  const commit = () => {
    val = { preset: draft.preset, from: draft.from, to: draft.to || draft.from };
    sync(); close();
    w.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: { from: val.from, to: range ? val.to : val.from, preset: val.preset } }));
  };
  const render = (focusDay) => {
    const { y, m } = draft;
    const first = new Date(y, m, 1), start = (first.getDay() + 6) % 7, t = dIso(new Date());
    const days = [];
    for (let i = -start; i < 42 - start; i++) days.push(dIso(new Date(y, m, 1 + i)));
    const sel = (d) => d === draft.from || d === (draft.to || '');
    const inn = (d) => range && draft.from && draft.to && d > draft.from && d < draft.to;
    const month = first.toLocaleDateString(dLang(), { month: 'long', year: 'numeric' });
    const dow = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(dLang(), { weekday: 'short' }).slice(0, 2));
    const presets = range && w.dataset.presets !== 'false' ? `<div class="${PFX}dp-presets" role="group" aria-label="Presets">${DP_PRESETS.map(([k, l]) => `<button type="button" class="${PFX}dp-preset" data-preset="${k}" aria-pressed="${draft.preset === k}">${l}</button>`).join('')}</div>` : '';
    const quick = range ? '' : `<div class="${PFX}dp-quick">${[['today', 'Today'], ['yesterday', 'Yesterday']].map(([k, l]) => `<button type="button" class="${PFX}dp-chip" data-quick="${k}" aria-pressed="${draft.from === dPreset(k)[0]}">${l}</button>`).join('')}</div>`;
    const sum = draft.from ? (draft.to && draft.to !== draft.from ? dSpan(draft.from, draft.to) : draft.to || !range ? dFmt(draft.from) : `${dFmt(draft.from)} – pick an end date`) : 'Pick a start date';
    const foot = range ? `<div class="${PFX}dp-foot"><span aria-live="polite">${sum}</span><div><button type="button" class="${PFX}btn ${PFX}btn--ghost ${PFX}btn--sm" data-dp="cancel">Cancel</button><button type="button" class="${PFX}btn ${PFX}btn--sm" data-dp="apply"${draft.from ? '' : ' disabled'}>Apply</button></div></div>` : '';
    pop.innerHTML = `${presets}<div class="${PFX}dp-main">${quick}<div class="${PFX}dp-head"><button type="button" class="${PFX}dp-nav" data-mon="-1" aria-label="Previous month"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button><span aria-live="polite">${month}</span><button type="button" class="${PFX}dp-nav" data-mon="1" aria-label="Next month"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div>
      <div class="${PFX}dp-grid" role="grid" aria-label="${month}">${dow.map((d) => `<span class="${PFX}dp-dow" aria-hidden="true">${d}</span>`).join('')}${days.map((d) => {
        const c = [`${PFX}dp-day`, dParse(d).getMonth() !== m && 'is-out', d === t && 'is-today', inn(d) && 'is-in', sel(d) && 'is-sel'].filter(Boolean).join(' ');
        return `<button type="button" class="${c}" data-day="${d}" tabindex="${d === (focusDay || draft.focus) ? 0 : -1}" aria-pressed="${sel(d)}" aria-label="${dParse(d).toLocaleDateString(dLang(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}">${dParse(d).getDate()}</button>`;
      }).join('')}</div>${foot}</div>`;
    if (focusDay) pop.querySelector(`[data-day="${focusDay}"]`)?.focus();
  };
  const open = () => {
    const t = dIso(new Date());
    const focus = val.from || t, d = dParse(focus);
    draft = { ...val, y: d.getFullYear(), m: d.getMonth(), focus };
    pop = document.createElement('div');
    pop.className = `${PFX}dp-pop`; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', range ? 'Choose a date range' : 'Choose a date');
    w.append(pop); btn.setAttribute('aria-expanded', 'true');
    render(focus);
    const r = pop.getBoundingClientRect();
    if (r.right > window.innerWidth - 8 || r.left < 8) pop.classList.add('is-end');
    onDoc = (e) => { if (!w.contains(e.target)) close(false); };
    document.addEventListener('pointerdown', onDoc, true);
    pop.addEventListener('click', onPop);
    pop.addEventListener('keydown', onKey);
  };
  const go = (d) => { draft.focus = d; const x = dParse(d); draft.y = x.getFullYear(); draft.m = x.getMonth(); render(d); };
  function onPop(e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mon) { const x = new Date(draft.y, draft.m + Number(b.dataset.mon), 1); draft.y = x.getFullYear(); draft.m = x.getMonth(); render(); pop.querySelector(`[data-mon="${b.dataset.mon}"]`)?.focus(); return; }
    if (b.dataset.quick) { const [f] = dPreset(b.dataset.quick); draft.from = f; draft.preset = b.dataset.quick; return commit(); }
    if (b.dataset.preset) {
      const k = b.dataset.preset; draft.preset = k;
      if (k !== 'custom') { const [f, t] = dPreset(k); draft.from = f; draft.to = t; go(t); }
      else { draft.to = ''; render(); pop.querySelector(`[data-preset="custom"]`)?.focus(); }
      return;
    }
    if (b.dataset.day) {
      const d = b.dataset.day;
      if (!range) { draft.from = d; draft.preset = ''; return commit(); }
      if (!draft.from || draft.to || draft.preset !== 'custom') { draft.from = d; draft.to = ''; }
      else if (d < draft.from) { draft.to = draft.from; draft.from = d; }
      else draft.to = d;
      draft.preset = 'custom'; draft.focus = d; return render(d);
    }
    if (b.dataset.dp === 'cancel') return close();
    if (b.dataset.dp === 'apply') return commit();
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); return close(); }
    const day = e.target.closest('[data-day]'); if (!day) return;
    const rtl = getComputedStyle(w).direction === 'rtl';
    const step = { ArrowLeft: rtl ? 1 : -1, ArrowRight: rtl ? -1 : 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (step) { e.preventDefault(); return go(dAdd(day.dataset.day, step)); }
    if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); const x = dParse(day.dataset.day); x.setMonth(x.getMonth() + (e.key === 'PageUp' ? -1 : 1)); return go(dIso(x)); }
  }
  btn.addEventListener('click', () => (pop ? close() : open()));
}

export function toast(message) {
  let region = document.querySelector(`.${PFX}toast-region`);
  if (!region) {
    region = document.createElement('div');
    region.className = `${PFX}toast-region`;
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }
  const el = document.createElement('div');
  el.className = `${PFX}toast ${PFX}toast--success`;
  el.textContent = message;
  region.append(el);
  setTimeout(() => el.remove(), 5000);
}
