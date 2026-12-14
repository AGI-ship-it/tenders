/* DataTable (dynamic): a dense, keyboard-first data grid.
 * Framework-free ES module: works in Storybook, plain HTML, React (see DataTable.tsx), Vue or Angular.
 * Styles: the ag-dt classes in the component CSS. Every colour, size and space comes from tokens,
 * and the table reuses the system's own components: buttons, chips, checkboxes and pagination.
 *
 *   const table = createDataTable(el, { title, columns, rows, pinnedUntil, sort, search, filters, pageSize, ... });
 *   table.update({ rows });  table.getState();  table.destroy();
 *
 * Types and props: data-table.d.ts. Docs: Components / Data display / Data table.
 */

const P = 'ag';
/* Lucide icons (lucide.dev), inlined so the module has no dependency. */
const I = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  'pin-off': '<path d="M12 17v5"/><path d="M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89"/><path d="m2 2 20 20"/><path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"/>',
  funnel: '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>',
  download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'arrow-up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  'arrow-down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  'arrow-up-down': '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
  'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  ellipsis: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  orbit: '<path d="M20.341 6.484A10 10 0 0 1 10.266 21.85"/><path d="M3.659 17.516A10 10 0 0 1 13.74 2.152"/><circle cx="12" cy="12" r="3"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/>',
  'search-x': '<path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'circle-slash': '<circle cx="12" cy="12" r="10"/><line x1="9" x2="15" y1="15" y2="9"/>',
};
export const DT_ICONS = I;
const icon = (n, cls = '') => `<svg class="${P}-dt-i lucide-${n}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${I[n] || I.ellipsis}</svg>`;

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isEmpty = (v) => v === null || v === undefined || v === '' || (typeof v === 'number' && Number.isNaN(v));
const WIDTH = { text: 200, code: 156, number: 112, currency: 132, empty: 90, 'select-compact': 92, 'select-pill': 244, 'status-pill': 136, 'two-line': 204, input: 180, action: 96 };
const ALIGN = { number: 'end', currency: 'end' };

/* ------------------------------------------------------------------ formatting */
const nfCache = new Map();
function fmtNumber(v, f = {}, locale) {
  if (isEmpty(v)) return null;
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  const d = f.decimals;
  const key = [locale, d, f.grouping !== false].join('|');
  if (!nfCache.has(key)) nfCache.set(key, new Intl.NumberFormat(locale, { minimumFractionDigits: d ?? 0, maximumFractionDigits: d ?? 6, useGrouping: f.grouping !== false }));
  return nfCache.get(key).format(n);
}
const optsOf = (col) => (col.options || []).map((o) => (typeof o === 'object' ? o : { value: o, label: String(o) }));
const labelOf = (col, v) => (optsOf(col).find((o) => String(o.value) === String(v)) || { label: isEmpty(v) ? '' : String(v) }).label;

/* ------------------------------------------------------------------ cell sub-components
 * Each one: (value, ctx) => HTML. ctx = { row, col, state, rowLabel, editing, missing, locale, disabledReason }.
 * Add your own: CELLS['my-type'] = (value, ctx) => '...'.
 */
export const CELLS = {
  empty: () => `<span class="${P}-dt-empty" aria-label="No value">—</span>`,
  text: (v, c) => (isEmpty(v) ? CELLS.empty() : `<span class="${P}-dt-text${c.col.muted ? ' is-muted' : ''}">${esc(v)}</span>`),
  code: (v) => (isEmpty(v) ? CELLS.empty() : `<span class="${P}-dt-code">${esc(v)}</span>`),
  number: (v, c) => {
    const f = c.col.format || {};
    const s = fmtNumber(v, f, c.locale);
    return s === null ? CELLS.empty() : `<span class="${P}-dt-num">${esc(f.prefix || '')}${esc(s)}${esc(f.suffix || '')}</span>`;
  },
  currency: (v, c) => {
    const f = { decimals: 2, ...(c.col.format || {}) };
    const s = fmtNumber(v, f, c.locale);
    if (s === null) return CELLS.empty();
    return `<span class="${P}-dt-num">${f.currency ? `<span class="${P}-dt-cur">${esc(f.currency)}</span>` : ''}${esc(s)}</span>`;
  },
  'select-compact': (v, c) => selectHTML(v, c, 'compact'),
  'select-pill': (v, c) => (c.state.has('disabled') && c.col.disabledLabel !== false
    ? CELLS['status-pill'](c.col.disabledLabel || 'not planned', { ...c, title: c.disabledReason })
    : selectHTML(v, c, 'pill')),
  'status-pill': (v, c) => (isEmpty(v) ? CELLS.empty() : `<span class="${P}-dt-pill"${c.title ? ` title="${esc(c.title)}"` : ''}>${icon('circle-slash')}${esc(v)}</span>`),
  'two-line': (v) => {
    if (isEmpty(v) || (typeof v === 'object' && isEmpty(v.code))) return CELLS.empty();
    const o = typeof v === 'object' ? v : { code: v };
    return `<span class="${P}-dt-2l"><span class="${P}-dt-code">${esc(o.code)}</span>${o.name ? `<span class="${P}-dt-2l__sub">${esc(o.name)}</span>` : ''}</span>`;
  },
  input: (v, c) => {
    const f = c.col.format || {};
    if (c.editing) {
      return `<input class="${P}-dt-field" value="${esc(v ?? '')}" aria-label="${esc(c.col.label)} for ${esc(c.rowLabel)}"${f.inputMode ? ` inputmode="${f.inputMode}"` : ''}${c.state.has('disabled') ? ' disabled' : ''} data-field>`;
    }
    const shown = isEmpty(v) ? '' : (f.inputMode === 'numeric' ? fmtNumber(v, { decimals: f.decimals, grouping: f.grouping }, c.locale) : v);
    const miss = c.missing ? `${icon('triangle-alert', `${P}-dt-miss-i`)}<span>Missing</span>` : '';
    return `<span class="${P}-dt-edit${f.inputMode === 'numeric' ? ' is-num' : ''}${c.missing ? ' is-missing' : ''}" data-edit>${miss || esc(shown) || `<span class="${P}-dt-empty">${esc(c.col.placeholder || '—')}</span>`}</span>`;
  },
  action: (v, c) => `<span class="${P}-dt-actions">${(c.col.actions || [{ id: 'open', icon: 'eye', label: 'Open' }]).map((a) =>
    `<button type="button" class="${P}-dt-icobtn" tabindex="-1" data-action="${esc(a.id)}" aria-label="${esc(a.label)} ${esc(c.rowLabel)}" title="${esc(a.label)}"${c.state.has('disabled') && !a.always ? ' disabled' : ''}>${icon(a.icon || 'ellipsis')}</button>`).join('')}</span>`,
};

function selectHTML(v, c, kind) {
  const dis = c.state.has('disabled') ? ' disabled' : '';
  const lbl = labelOf(c.col, v);
  return `<button type="button" class="${P}-dt-select ${P}-dt-select--${kind}" tabindex="-1" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(c.col.label)} for ${esc(c.rowLabel)}: ${esc(lbl || 'not set')}" data-dt-select${dis}><span class="${P}-dt-select__v">${esc(lbl) || `<span class="${P}-dt-empty">—</span>`}</span>${icon('chevron-down', `${P}-dt-select__chev`)}</button>`;
}

/* ------------------------------------------------------------------ the table */
export function createDataTable(root, options = {}) {
  let o = { ...defaults(), ...options };
  const st = {
    sort: o.sort || null,
    search: o.search || '',
    active: new Set(o.activeFilters || []),
    pinned: 0,
    selected: new Set(o.selected || []),
    focus: { r: 1, c: 0 },
    editing: o.editing || null, // { row: key, col: id }
    editStart: null,
    focusField: false,
    page: o.page || 1,
    pageSize: o.pageSize || 0,
  };
  st.pinned = pinIndex(o.pinnedUntil);
  if (st.editing) { const r0 = o.rows.find((r) => keyOf(r) === st.editing.row); st.editStart = r0 ? r0[st.editing.col] : null; }
  const uid = 'dt' + Math.random().toString(36).slice(2, 8);
  let menu = null;
  let lastView = [];
  let pageRows = [];
  let cols = []; // rendered columns: optional checkbox column + o.columns

  function defaults() {
    return { title: '', columns: [], rows: [], rowKey: 'id', density: 'default', locale: undefined, toolbar: true, footer: true,
      searchPlaceholder: 'Search', searchKeys: null, filters: [], loading: false, height: null, selectable: false,
      pageSize: 0, pageSizeOptions: [10, 25, 50],
      emptyState: { title: 'No rows yet', text: 'Rows appear here once data is added.' },
      noResultsState: { title: 'No rows match', text: 'Try another search, or clear the filters.' },
      rowState: () => null, rowLabel: null, exportFileName: 'table.csv' };
  }
  function pinIndex(p) {
    if (p === undefined || p === null || p === false || p === 'none') return 0;
    if (typeof p === 'number') return Math.max(0, Math.min(p, o.columns.length));
    const i = o.columns.findIndex((c) => c.id === p);
    return i < 0 ? 0 : i + 1;
  }
  function keyOf(r) { return String(typeof o.rowKey === 'function' ? o.rowKey(r) : r[o.rowKey]); }
  const rowLabelOf = (r) => (o.rowLabel ? o.rowLabel(r) : keyOf(r));
  const stateOf = (r) => {
    const s = o.rowState(r);
    const set = new Set(Array.isArray(s) ? s : s ? [s] : []);
    if (st.selected.has(keyOf(r))) set.add('selected');
    return set;
  };
  const SEL = { id: '__sel', label: 'Select', type: '__sel', width: 48, pinnable: false };
  /* A column is never narrower than its header: label (uppercase, semi-bold, tracked) + padding + sort arrow + pin. */
  const headMin = new Map();
  let measure = null;
  function headerWidth(c) {
    if (c.id === '__sel') return 0;
    if (headMin.has(c.id)) return headMin.get(c.id);
    if (!measure) {
      measure = document.createElement('canvas').getContext('2d');
      const cs = getComputedStyle(root);
      const fs = parseFloat(cs.fontSize) || 14;
      measure.font = `600 ${fs * 0.857}px ${cs.fontFamily || 'sans-serif'}`;
      measure._track = fs * 0.857 * 0.04;
      measure._unit = fs;
    }
    const t = String(c.label || '').toUpperCase();
    const u = measure._unit; // 1rem-ish: padding, gaps and icons scale with the text
    const w = measure.measureText(t).width + t.length * measure._track + u * 2.3 /* cell padding */
      + (c.sortable ? u * 1.3 : 0) + (c.pinnable !== false ? u * 1.9 : 0);
    headMin.set(c.id, Math.ceil(w));
    return headMin.get(c.id);
  }
  const widthOf = (c) => Math.max(c.width || WIDTH[c.type] || 160, headerWidth(c));
  const alignOf = (c) => c.align || ALIGN[c.type] || 'start';

  /* ---------- derived rows: search, filters, sort ---------- */
  function view() {
    let rows = o.rows.slice();
    const q = st.search.trim().toLowerCase();
    if (q) {
      const keys = o.searchKeys || o.columns.filter((c) => ['text', 'code', 'two-line'].includes(c.type || 'text')).map((c) => c.id);
      rows = rows.filter((r) => keys.some((k) => {
        const v = r[k];
        return String(v && typeof v === 'object' ? `${v.code || ''} ${v.name || ''}` : v ?? '').toLowerCase().includes(q);
      }));
    }
    for (const f of o.filters) if (st.active.has(f.id)) rows = rows.filter((r) => f.test(r));
    if (st.sort && st.sort.id) {
      const col = o.columns.find((c) => c.id === st.sort.id);
      const dir = st.sort.dir === 'desc' ? -1 : 1;
      const val = (r) => {
        const v = r[st.sort.id];
        if (v && typeof v === 'object') return v.code ?? '';
        if (col && /select/.test(col.type || '')) return labelOf(col, v);
        return v;
      };
      rows.sort((a, b) => {
        const x = val(a), y = val(b);
        if (isEmpty(x) && isEmpty(y)) return 0;
        if (isEmpty(x)) return 1; // empty values always last
        if (isEmpty(y)) return -1;
        return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), o.locale, { numeric: true, sensitivity: 'base' })) * dir;
      });
    }
    return rows;
  }
  const pages = () => (st.pageSize ? Math.max(1, Math.ceil(lastView.length / st.pageSize)) : 1);

  /* ---------- render ---------- */
  function render() {
    const sel = !!o.selectable;
    cols = sel ? [SEL, ...o.columns] : o.columns.slice();
    const pinN = st.pinned + (sel ? 1 : 0); // the checkbox column is always pinned
    const all = view();
    lastView = all;
    st.page = Math.max(1, Math.min(st.page, pages()));
    const start = st.pageSize ? (st.page - 1) * st.pageSize : 0;
    const rows = st.pageSize ? all.slice(start, start + st.pageSize) : all;
    pageRows = rows;

    const offsets = [];
    let acc = 0;
    cols.forEach((c, i) => { offsets[i] = acc; if (i < pinN) acc += widthOf(c); });
    const pinStyle = (i) => (i < pinN ? ` style="inset-inline-start:${offsets[i]}px"` : '');
    const pinCls = (i) => (i < pinN ? ` is-pinned${i === pinN - 1 ? ' is-pin-edge' : ''}` : '');

    const total = o.rows.length;
    const chips = o.filters.map((f) => {
      const n = o.rows.filter((r) => f.test(r)).length;
      return `<button type="button" class="${P}-chip ${P}-dt-chip${f.tone ? ` ${P}-dt-chip--${f.tone}` : ''}" aria-pressed="${st.active.has(f.id)}" data-filter="${esc(f.id)}">${icon(f.icon || (f.tone === 'warning' ? 'triangle-alert' : 'funnel'))}${esc(f.label)}<span class="${P}-dt-chip__n">${n}</span></button>`;
    }).join('');
    const toolbar = o.toolbar ? `<div class="${P}-dt__bar">
      <h3 class="${P}-dt__title" id="${uid}-t">${o.titleIcon !== false ? icon(o.titleIcon || 'orbit', `${P}-dt__title-i`) : ''}<span>${esc(o.title)}</span>${o.title ? ` <span class="${P}-dt__count">${total}</span>` : ''}</h3>
      <div class="${P}-dt__tools">
        <label class="${P}-dt-search">${icon('search')}<span class="${P}-dt-sr">Search ${esc(o.title || 'the table')}</span><input type="search" value="${esc(st.search)}" placeholder="${esc(o.searchPlaceholder)}" data-search autocomplete="off"></label>
        ${chips}
        ${o.onFilterClick !== false ? `<button type="button" class="${P}-btn ${P}-btn--outline ${P}-btn--sm" data-tool="filter">${icon('funnel')}Filter</button>` : ''}
        ${o.onExport !== false ? `<button type="button" class="${P}-btn ${P}-btn--sm" data-tool="export">${icon('download')}Export</button>` : ''}
      </div></div>` : '';

    const selectable = rows.filter((r) => !stateOf(r).has('disabled'));
    const nSel = selectable.filter((r) => st.selected.has(keyOf(r))).length;
    const head = cols.map((c, i) => {
      if (c.id === '__sel') {
        return `<th scope="col" role="columnheader" class="${P}-dt-th is-sel${pinCls(i)}" aria-colindex="${i + 1}"${pinStyle(i)} tabindex="-1" data-r="0" data-c="${i}"><label class="${P}-check ${P}-dt-check"><input type="checkbox" tabindex="-1" data-selall aria-label="Select all rows on this page"${selectable.length && nSel === selectable.length ? ' checked' : ''}${!selectable.length ? ' disabled' : ''}></label></th>`;
      }
      const ui = sel ? i - 1 : i; // index in o.columns
      const sorted = st.sort && st.sort.id === c.id ? st.sort.dir : null;
      const ariaSort = c.sortable ? ` aria-sort="${sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}"` : '';
      const arrow = sorted === 'asc' ? 'arrow-up' : sorted === 'desc' ? 'arrow-down' : 'arrow-up-down';
      const label = c.sortable
        ? `<button type="button" class="${P}-dt-sort${sorted ? ' is-sorted' : ''}" tabindex="-1" data-sort aria-label="Sort by ${esc(c.label)}"><span class="${P}-dt-hl">${esc(c.label)}</span>${icon(arrow, `${P}-dt-arrow`)}</button>`
        : `<span class="${P}-dt-hl">${esc(c.label)}</span>`;
      const isEdge = ui === st.pinned - 1;
      const tip = isEdge ? 'Unpin this column' : `Pin columns 1 to ${ui + 1}`;
      const pin = c.pinnable !== false ? `<button type="button" class="${P}-dt-pin" tabindex="-1" data-pin="${ui}" aria-pressed="${ui < st.pinned}" aria-label="${tip}" title="${tip}">${icon(isEdge ? 'pin-off' : 'pin', `${P}-dt-pin-i`)}</button>` : '';
      return `<th scope="col" role="columnheader" class="${P}-dt-th is-${alignOf(c)}${pinCls(i)}" aria-colindex="${i + 1}"${ariaSort}${pinStyle(i)} tabindex="-1" data-r="0" data-c="${i}"><div class="${P}-dt-th__in">${label}${pin}</div></th>`;
    }).join('');

    let body;
    if (o.loading) {
      body = Array.from({ length: o.skeletonRows || Math.min(st.pageSize || 6, 8) }, (_, r) => `<tr class="is-skeleton" aria-hidden="true">${cols.map((c, i) => `<td class="${P}-dt-td is-${alignOf(c)}${pinCls(i)}"${pinStyle(i)}><span class="${P}-dt-skel" style="width:${c.id === '__sel' ? 40 : [70, 54, 82, 64][(r + i) % 4]}%"></span></td>`).join('')}</tr>`).join('');
    } else if (!rows.length) {
      const filtered = total > 0;
      const s = filtered ? o.noResultsState : o.emptyState;
      const btn = filtered ? `<button type="button" class="${P}-btn ${P}-btn--outline ${P}-btn--sm" data-clear>${icon('x')}Clear search and filters</button>` : (s.action ? `<button type="button" class="${P}-btn ${P}-btn--sm" data-empty-action>${esc(s.action)}</button>` : '');
      body = `<tr><td class="${P}-dt-statecell" colspan="${cols.length}"><div class="${P}-dt-state" role="status"><span class="${P}-dt-state__ic">${icon(filtered ? 'search-x' : 'orbit')}</span><b>${esc(s.title)}${filtered && st.search ? ` “${esc(st.search)}”` : ''}</b><span>${esc(s.text)}</span>${btn}</div></td></tr>`;
    } else {
      body = rows.map((r, ri) => {
        const state = stateOf(r);
        const key = keyOf(r);
        const cls = [...state].map((x) => `is-${x}`).join(' ');
        const reason = o.disabledReason ? o.disabledReason(r) : '';
        const cells = cols.map((c, i) => {
          if (c.id === '__sel') {
            const dis = state.has('disabled');
            return `<td role="gridcell" class="${P}-dt-td is-sel${pinCls(i)}" aria-colindex="${i + 1}"${pinStyle(i)} tabindex="-1" data-r="${ri + 1}" data-c="${i}"><label class="${P}-check ${P}-dt-check"><input type="checkbox" tabindex="-1" data-selrow aria-label="Select ${esc(rowLabelOf(r))}"${st.selected.has(key) ? ' checked' : ''}${dis ? ' disabled' : ''}></label></td>`;
          }
          const type = c.type || 'text';
          const editing = st.editing && st.editing.row === key && st.editing.col === c.id;
          const v = r[c.id];
          const missing = state.has('warning') && c.required && isEmpty(v);
          const html = (CELLS[type] || CELLS.text)(v, { row: r, col: c, state, rowLabel: rowLabelOf(r), editing, missing, locale: o.locale, disabledReason: reason });
          return `<td role="gridcell" class="${P}-dt-td is-${alignOf(c)} t-${type}${pinCls(i)}${editing ? ' is-editing' : ''}${missing ? ' is-missing' : ''}" aria-colindex="${i + 1}"${pinStyle(i)} tabindex="-1" data-r="${ri + 1}" data-c="${i}"${state.has('disabled') && /select|input|action/.test(type) ? ' aria-disabled="true"' : ''}>${html}</td>`;
        }).join('');
        return `<tr role="row" class="${cls}" aria-rowindex="${start + ri + 2}"${sel ? ` aria-selected="${state.has('selected')}"` : ''}${state.has('disabled') ? ' aria-disabled="true"' : ''} data-key="${esc(key)}">${cells}</tr>`;
      }).join('');
    }

    const cg = cols.map((c) => `<col style="width:${widthOf(c)}px">`).join('');
    const tipId = `${uid}-tip`;
    const pinnedTxt = st.pinned
      ? `${st.pinned} column${st.pinned > 1 ? 's' : ''} pinned. Scroll sideways for the rest. The pin on any heading pins every column up to it.`
      : 'No columns pinned. Use the pin on any heading to keep columns in view while you scroll sideways.';
    const n = all.length;
    const range = o.loading ? 'Loading…' : n === 0 ? `0 of ${total}` : st.pageSize ? `${start + 1}–${start + rows.length} of ${n}` : `${n} of ${total}`;
    const footer = o.footer ? `<div class="${P}-dt__foot">
      <div class="${P}-dt__foot-l">${st.pinned ? `<button type="button" class="${P}-btn ${P}-btn--ghost ${P}-btn--sm ${P}-dt-ghost" data-unfreeze>${icon('pin-off')}Unfreeze</button>` : `<span class="${P}-dt__muted">No columns pinned</span>`}
        <span class="${P}-dt-tip"><button type="button" class="${P}-dt-info" aria-describedby="${tipId}" aria-label="About pinned columns">${icon('info')}</button><span role="tooltip" id="${tipId}">${esc(pinnedTxt)}</span></span>
        ${sel && st.selected.size ? `<span class="${P}-dt__muted">${st.selected.size} selected</span>` : ''}</div>
      <div class="${P}-dt__foot-r">
        ${st.pageSize ? `<span class="${P}-dt__muted ${P}-dt__pp">Rows per page</span><button type="button" class="${P}-dt-select ${P}-dt-select--compact ${P}-dt-ppsel" aria-haspopup="listbox" aria-expanded="false" aria-label="Rows per page: ${st.pageSize}" data-pagesize><span class="${P}-dt-select__v">${st.pageSize}</span>${icon('chevron-down', `${P}-dt-select__chev`)}</button>` : ''}
        <span class="${P}-dt__muted" aria-live="polite">${range}</span>
        ${st.pageSize && pages() > 1 ? pagerHTML() : ''}
      </div></div>` : '';

    const keepScroll = root.querySelector(`.${P}-dt__scroll`);
    const sx = keepScroll ? keepScroll.scrollLeft : 0, sy = keepScroll ? keepScroll.scrollTop : 0;
    const searchHad = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-search]') && root.contains(document.activeElement);
    const caret = searchHad ? document.activeElement.selectionStart : 0;

    root.className = `${P}-dt${o.density === 'compact' ? ` ${P}-dt--compact` : ''}${o.className ? ' ' + o.className : ''}`;
    root.innerHTML = `${toolbar}
      <div class="${P}-dt__scroll" role="region" aria-label="${esc(o.title || 'Table')}, scrolls sideways" tabindex="-1"${o.height ? ` style="max-height:${typeof o.height === 'number' ? o.height + 'px' : o.height}"` : ''}>
        <table class="${P}-dt__grid" style="width:${cols.reduce((a, c) => a + widthOf(c), 0)}px" role="grid" aria-labelledby="${uid}-t" aria-rowcount="${(o.loading ? 0 : n) + 1}" aria-colcount="${cols.length}" aria-busy="${!!o.loading}"${sel ? ' aria-multiselectable="true"' : ''}>
          <colgroup>${cg}</colgroup>
          <thead><tr role="row" aria-rowindex="1">${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>${footer}`;
    const sa = root.querySelector('[data-selall]');
    if (sa) sa.indeterminate = nSel > 0 && nSel < selectable.length;
    const sc = root.querySelector(`.${P}-dt__scroll`);
    sc.scrollLeft = sx; sc.scrollTop = sy;
    // keep focused cells clear of the sticky header and the pinned columns
    const th = sc.querySelector('thead');
    sc.style.scrollPaddingTop = `${th ? th.offsetHeight : 0}px`;
    sc.style.scrollPaddingInlineStart = `${cols.slice(0, pinN).reduce((a, c) => a + widthOf(c), 0)}px`;
    sc.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (searchHad) { const i = root.querySelector('[data-search]'); i.focus(); i.setSelectionRange(caret, caret); }
    setRoving(false);
    const f = root.querySelector('[data-field]');
    if (f && st.focusField) { f.focus(); f.select(); st.focusField = false; }
  }
  function pagerHTML() {
    const n = pages(), p = st.page;
    const list = [];
    for (let i = 1; i <= n; i++) if (i === 1 || i === n || Math.abs(i - p) <= 1) list.push(i); else if (list[list.length - 1] !== '…') list.push('…');
    const item = (i) => (i === '…' ? `<li><span class="${P}-dt-gap" aria-hidden="true">…</span></li>`
      : `<li><button type="button" data-page="${i}"${i === p ? ' aria-current="page"' : ''} aria-label="Page ${i}">${i}</button></li>`);
    return `<nav class="${P}-pagination ${P}-dt-pager" aria-label="Pages of ${esc(o.title || 'the table')}"><ul>
      <li><button type="button" data-page="${p - 1}" aria-label="Previous page"${p <= 1 ? ' disabled' : ''}>${icon('chevron-left', `${P}-flip`)}</button></li>
      ${list.map(item).join('')}
      <li><button type="button" data-page="${p + 1}" aria-label="Next page"${p >= n ? ' disabled' : ''}>${icon('chevron-right', `${P}-flip`)}</button></li></ul></nav>`;
  }
  function onScroll() {
    const sc = root.querySelector(`.${P}-dt__scroll`);
    if (!sc) return;
    root.classList.toggle('is-scrolled-x', Math.abs(sc.scrollLeft) > 0);
    root.classList.toggle('is-scrolled-y', sc.scrollTop > 0);
  }
  function goPage(p) {
    st.page = Math.max(1, Math.min(pages(), p));
    if (o.onPageChange) o.onPageChange(st.page, st.pageSize);
    const sc = root.querySelector(`.${P}-dt__scroll`);
    if (sc) sc.scrollTop = 0;
    render();
  }

  /* ---------- keyboard grid (roving tabindex) ---------- */
  const cellAt = (r, c) => root.querySelector(`[data-r="${r}"][data-c="${c}"]`);
  function setRoving(focus) {
    const rows = root.querySelectorAll('tbody tr[data-key]').length;
    st.focus.r = Math.max(0, Math.min(st.focus.r, rows));
    st.focus.c = Math.max(0, Math.min(st.focus.c, cols.length - 1));
    root.querySelectorAll('[data-r][tabindex="0"]').forEach((el) => el.setAttribute('tabindex', '-1'));
    const el = cellAt(st.focus.r, st.focus.c) || cellAt(0, 0);
    if (!el) return;
    el.setAttribute('tabindex', '0');
    if (focus) { el.focus({ preventScroll: false }); el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
  function onKey(e) {
    if (menu) return;
    const cell = e.target.closest('[data-r]');
    if (!cell || e.target.matches('input:not([type=checkbox])')) return;
    const r = +cell.dataset.r, c = +cell.dataset.c;
    const rows = root.querySelectorAll('tbody tr[data-key]').length;
    const moves = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] };
    const rtl = getComputedStyle(root).direction === 'rtl';
    if (moves[e.key]) {
      e.preventDefault();
      let [dr, dc] = moves[e.key];
      if (rtl) dc = -dc;
      st.focus = { r: Math.max(0, Math.min(rows, r + dr)), c: Math.max(0, Math.min(cols.length - 1, c + dc)) };
      return setRoving(true);
    }
    if (e.key === 'Home') { e.preventDefault(); st.focus = { r: e.ctrlKey ? 1 : r, c: 0 }; return setRoving(true); }
    if (e.key === 'End') { e.preventDefault(); st.focus = { r: e.ctrlKey ? rows : r, c: cols.length - 1 }; return setRoving(true); }
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      if (st.pageSize) { st.focus = { r: 1, c }; goPage(st.page + (e.key === 'PageDown' ? 1 : -1)); return setRoving(true); }
      st.focus = { r: Math.max(1, Math.min(rows, r + (e.key === 'PageDown' ? 10 : -10))), c }; return setRoving(true);
    }
    if (e.key === 'Enter' || e.key === 'F2' || (e.key === ' ' && cell.classList.contains('is-sel'))) {
      e.preventDefault();
      st.focus = { r, c };
      const box = cell.querySelector('input[type=checkbox]:not([disabled])');
      if (box) { box.click(); return; }
      if (r === 0) { const b = cell.querySelector('[data-sort]'); if (b) b.click(); return; }
      if (cell.getAttribute('aria-disabled') === 'true') return;
      const s = cell.querySelector('[data-dt-select]:not([disabled])');
      if (s) return openCellMenu(s);
      if (cell.querySelector('[data-edit]')) return startEdit(cell);
      const btn = cell.querySelector('button:not([disabled])');
      if (btn) btn.click();
      return;
    }
    if (e.key === ' ' && r > 0 && o.selectable) {
      e.preventDefault();
      const box = cell.closest('tr').querySelector('[data-selrow]:not([disabled])');
      if (box) box.click();
    }
  }

  /* ---------- editing ---------- */
  function startEdit(cell) {
    const tr = cell.closest('tr');
    const col = cols[+cell.dataset.c];
    st.editing = { row: tr.dataset.key, col: col.id };
    st.editStart = rowByKey(tr.dataset.key)[col.id];
    st.focusField = true;
    st.focus = { r: +cell.dataset.r, c: +cell.dataset.c };
    render();
  }
  function endEdit(commit) {
    if (!st.editing) return;
    const f = root.querySelector('[data-field]');
    const { row: key, col: id } = st.editing;
    const col = o.columns.find((c) => c.id === id);
    st.editing = null;
    if (commit && f) {
      let v = f.value.trim();
      if ((col.format || {}).inputMode === 'numeric') v = v === '' ? null : Number(v.replace(/[,\s]/g, ''));
      if (Number.isNaN(v)) v = st.editStart;
      setValue(key, id, v);
    }
    render();
    setRoving(true);
  }
  function rowByKey(k) { return o.rows.find((r) => keyOf(r) === k); }
  function setValue(key, id, v) {
    const row = rowByKey(key);
    if (!row || row[id] === v) return;
    const prev = row[id];
    row[id] = v;
    if (o.onRowChange) o.onRowChange({ row, rowKey: key, columnId: id, value: v, previous: prev });
  }

  /* ---------- listbox menu: one at a time, fixed so the scroll area never clips it ---------- */
  function openCellMenu(btn) {
    const cell = btn.closest('[data-r]');
    const tr = cell.closest('tr');
    const col = cols[+cell.dataset.c];
    const pos = { r: +cell.dataset.r, c: +cell.dataset.c };
    openMenu(btn, col.label, optsOf(col), rowByKey(tr.dataset.key)[col.id], (op) => {
      setValue(tr.dataset.key, col.id, op.value);
      st.focus = pos;
      render(); setRoving(true);
    }, pos);
  }
  function openMenu(btn, label, options, current, onPick, pos) {
    closeMenu(false);
    menu = document.createElement('ul');
    menu.className = `${P}-dt-menu`;
    menu.setAttribute('role', 'listbox');
    menu.id = `${uid}-menu`;
    menu.tabIndex = -1;
    menu.setAttribute('aria-label', label);
    menu.innerHTML = options.map((op, i) => `<li role="option" id="${uid}-o${i}" data-i="${i}" aria-selected="${String(op.value) === String(current)}">${icon('check', `${P}-dt-menu__tick`)}<span>${esc(op.label)}</span></li>`).join('');
    root.appendChild(menu);
    const rc = btn.getBoundingClientRect();
    menu.style.minWidth = `${Math.max(rc.width, 120)}px`;
    const below = innerHeight - rc.bottom > menu.offsetHeight + 8;
    menu.style.top = `${below ? rc.bottom + 4 : rc.top - menu.offsetHeight - 4}px`;
    menu.style.left = `${Math.max(8, Math.min(rc.left, innerWidth - menu.offsetWidth - 8))}px`;
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-controls', menu.id);
    menu._btn = btn; menu._pos = pos;
    const items = [...menu.children];
    const pick = (li) => { const op = options[+li.dataset.i]; closeMenu(false); onPick(op); };
    let act = Math.max(0, items.findIndex((li) => li.getAttribute('aria-selected') === 'true'));
    const mark = () => { items.forEach((li, i) => li.classList.toggle('is-active', i === act)); menu.setAttribute('aria-activedescendant', items[act].id); items[act].scrollIntoView({ block: 'nearest' }); };
    mark();
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); act = Math.min(items.length - 1, act + 1); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); act = Math.max(0, act - 1); mark(); }
      else if (e.key === 'Home') { e.preventDefault(); act = 0; mark(); }
      else if (e.key === 'End') { e.preventDefault(); act = items.length - 1; mark(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(items[act]); }
      else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenu(true); }
    });
    menu.addEventListener('click', (e) => { const li = e.target.closest('[role=option]'); if (li) pick(li); });
    menu.addEventListener('pointermove', (e) => { const li = e.target.closest('[role=option]'); if (li) { act = items.indexOf(li); mark(); } });
    menu.focus({ preventScroll: true });
    setTimeout(() => document.addEventListener('pointerdown', outside, true));
    window.addEventListener('scroll', onAnyScroll, true);
    window.addEventListener('resize', onAnyScroll);
  }
  function onAnyScroll(e) { if (menu && !(e && e.target && e.target.nodeType === 1 && menu.contains(e.target))) closeMenu(false); }
  function outside(e) { if (menu && !menu.contains(e.target) && !menu._btn.contains(e.target)) closeMenu(false); }
  function closeMenu(refocus) {
    document.removeEventListener('pointerdown', outside, true);
    window.removeEventListener('scroll', onAnyScroll, true);
    window.removeEventListener('resize', onAnyScroll);
    if (!menu) return;
    const b = menu._btn, pos = menu._pos;
    if (b && b.isConnected) b.setAttribute('aria-expanded', 'false');
    menu.remove();
    menu = null;
    if (refocus) { if (pos) { st.focus = pos; setRoving(true); } else if (b && b.isConnected) b.focus(); }
  }

  /* ---------- events ---------- */
  function setSelected(key, on) {
    on ? st.selected.add(key) : st.selected.delete(key);
    if (o.onSelectionChange) o.onSelectionChange([...st.selected]);
  }
  function onChange(e) {
    const t = e.target;
    if (t.matches('[data-selrow]')) {
      const tr = t.closest('tr');
      setSelected(tr.dataset.key, t.checked);
      st.focus = { r: +t.closest('[data-r]').dataset.r, c: +t.closest('[data-c]').dataset.c };
      render(); setRoving(true);
    } else if (t.matches('[data-selall]')) {
      pageRows.filter((r) => !stateOf(r).has('disabled')).forEach((r) => setSelected(keyOf(r), t.checked));
      st.focus = { r: 0, c: 0 };
      render(); setRoving(true);
    }
  }
  function onClick(e) {
    const t = e.target;
    const pin = t.closest('[data-pin]');
    if (pin) {
      const i = +pin.dataset.pin;
      st.pinned = i === st.pinned - 1 ? i : i + 1;
      if (o.onPinChange) o.onPinChange(st.pinned ? o.columns[st.pinned - 1].id : null);
      st.focus = { r: 0, c: +pin.closest('[data-c]').dataset.c };
      render(); setRoving(true); return;
    }
    const sort = t.closest('[data-sort]');
    if (sort) {
      const ci = +sort.closest('[data-c]').dataset.c;
      const id = cols[ci].id;
      const cur = st.sort && st.sort.id === id ? st.sort.dir : null;
      st.sort = cur === 'asc' ? { id, dir: 'desc' } : cur === 'desc' ? null : { id, dir: 'asc' };
      st.page = 1;
      if (o.onSortChange) o.onSortChange(st.sort);
      st.focus = { r: 0, c: ci };
      render(); setRoving(true); return;
    }
    const chip = t.closest('[data-filter]');
    if (chip) {
      const id = chip.dataset.filter;
      st.active.has(id) ? st.active.delete(id) : st.active.add(id);
      st.page = 1;
      if (o.onFilterChange) o.onFilterChange([...st.active]);
      render(); return;
    }
    const pg = t.closest('[data-page]');
    if (pg && !pg.disabled) { goPage(+pg.dataset.page); const cur = root.querySelector('[aria-current="page"]'); if (cur) cur.focus(); return; }
    const ps = t.closest('[data-pagesize]');
    if (ps) {
      if (menu && menu._btn === ps) return closeMenu(true);
      return openMenu(ps, 'Rows per page', o.pageSizeOptions.map((v) => ({ value: v, label: String(v) })), st.pageSize, (op) => {
        st.pageSize = op.value; st.page = 1;
        if (o.onPageChange) o.onPageChange(1, st.pageSize);
        render(); const b = root.querySelector('[data-pagesize]'); if (b) b.focus();
      }, null);
    }
    if (t.closest('[data-clear]')) {
      st.search = ''; st.active.clear(); st.page = 1;
      if (o.onSearchChange) o.onSearchChange('');
      if (o.onFilterChange) o.onFilterChange([]);
      render(); return;
    }
    if (t.closest('[data-unfreeze]')) { st.pinned = 0; if (o.onPinChange) o.onPinChange(null); render(); return; }
    const tool = t.closest('[data-tool]');
    if (tool) {
      if (tool.dataset.tool === 'export') (typeof o.onExport === 'function' ? o.onExport(lastView) : exportCSV());
      else if (typeof o.onFilterClick === 'function') o.onFilterClick();
      return;
    }
    if (t.closest('[data-empty-action]') && o.emptyState.onAction) { o.emptyState.onAction(); return; }
    const s = t.closest('[data-dt-select]');
    if (s && !s.disabled) { e.stopPropagation(); return menu && menu._btn === s ? closeMenu(true) : openCellMenu(s); }
    const act = t.closest('[data-action]');
    if (act) { const tr = act.closest('tr'); if (o.onAction) o.onAction({ action: act.dataset.action, row: rowByKey(tr.dataset.key), rowKey: tr.dataset.key }); return; }
    const cell = t.closest('td[data-r]');
    if (cell && !t.closest('input, label')) {
      st.focus = { r: +cell.dataset.r, c: +cell.dataset.c };
      setRoving(false);
      cell.focus({ preventScroll: true });
    }
  }
  function onInput(e) {
    if (e.target.matches('[data-search]')) {
      st.search = e.target.value;
      st.page = 1;
      if (o.onSearchChange) o.onSearchChange(st.search);
      render();
    }
  }
  function onFieldKey(e) {
    if (!e.target.matches('[data-field]')) return;
    if (e.key === 'Enter') { e.preventDefault(); endEdit(true); }
    else if (e.key === 'Escape') { e.preventDefault(); endEdit(false); }
    else if (e.key === 'Tab') endEdit(true);
  }
  function onFocusOut(e) {
    if (e.target.matches && e.target.matches('[data-field]') && st.editing) setTimeout(() => { if (st.editing && !root.contains(document.activeElement)) endEdit(true); });
  }
  function onDblClick(e) {
    const cell = e.target.closest('td[data-r]');
    if (cell && cell.querySelector('[data-edit]') && cell.getAttribute('aria-disabled') !== 'true') startEdit(cell);
  }
  function exportCSV() {
    const q = (v) => `"${String(v && typeof v === 'object' ? v.code ?? '' : v ?? '').replace(/"/g, '""')}"`;
    const lines = [o.columns.map((c) => q(c.label)).join(','), ...lastView.map((r) => o.columns.map((c) => q(/select/.test(c.type || '') ? labelOf(c, r[c.id]) : r[c.id])).join(','))];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    a.download = o.exportFileName;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  root.addEventListener('dblclick', onDblClick);
  root.addEventListener('input', onInput);
  root.addEventListener('keydown', onKey);
  root.addEventListener('keydown', onFieldKey);
  root.addEventListener('focusout', onFocusOut);
  render();

  return {
    update(next = {}) {
      o = { ...o, ...next };
      if ('pinnedUntil' in next) st.pinned = pinIndex(next.pinnedUntil);
      if ('sort' in next) st.sort = next.sort;
      if ('search' in next) st.search = next.search || '';
      if ('activeFilters' in next) st.active = new Set(next.activeFilters || []);
      if ('selected' in next) st.selected = new Set(next.selected || []);
      if ('editing' in next) st.editing = next.editing;
      if ('page' in next) st.page = next.page || 1;
      if ('pageSize' in next) st.pageSize = next.pageSize || 0;
      render();
    },
    getState: () => ({ sort: st.sort, search: st.search, activeFilters: [...st.active], pinnedUntil: st.pinned ? o.columns[st.pinned - 1].id : null,
      selected: [...st.selected], page: st.page, pageSize: st.pageSize, visibleRows: lastView.length }),
    destroy() {
      closeMenu(false);
      root.removeEventListener('click', onClick);
      root.removeEventListener('change', onChange);
      root.removeEventListener('dblclick', onDblClick);
      root.removeEventListener('input', onInput);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('keydown', onFieldKey);
      root.removeEventListener('focusout', onFocusOut);
      root.innerHTML = '';
    },
  };
}
