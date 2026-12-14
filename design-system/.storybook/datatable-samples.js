/* Sample data for the DataTable stories: spacecraft parts for an orbital programme.
 * Invented data, for the docs only. Replace with your own rows in real screens. */

const PRIORITY = { 0: 'Critical path', 1: 'Mission support', 2: 'Long lead', 3: 'Supplied by a partner', 4: 'Retired, no future need' };
const PROGRAMMES = [['Orbit Station', 'ORB'], ['Lunar Base', 'LUN'], ['Deep Space', 'DSP'], ['Launch Ops', 'LCH'], ['Ground Network', 'GND']];
const MISSIONS = [{ code: 'MSN-ORB-07', name: 'Orbit Relay 7' }, { code: 'MSN-LUN-02', name: 'Lunar Lander 2' }, { code: 'MSN-DSP-11', name: 'Deep Probe 11' }, { code: 'MSN-HAB-04', name: 'Habitat Module 4' }];
const N = null;

// priority, programme, type, part number, description, uom, mission, stock, days of cover, lead time, moq, batch, unit cost
const RAW = [
  [1, 0, 'Propulsion', 'PRP-HAL-THR-022', 'Hall-effect thruster, 22 mN', 'ea', N, 48, 35, 90, 10, 5, 18400],
  [1, 2, 'Avionics', 'AVN-STR-TRK-002', 'Star tracker, dual head', 'ea', N, 12, 45, 120, 2, 1, 96500],
  [0, 1, 'Power', 'PWR-LIB-CEL-050', 'Lithium-ion cell, 50 Ah', 'ea', 1, 1180, 16, 60, 200, 50, 420],
  [1, 0, 'Thermal', 'THM-MLI-BLK-002', 'Multi-layer insulation blanket, 2 m²', 'm²', N, 310, 40, 45, 50, 25, 265.5],
  [0, 0, 'Avionics', 'AVN-RXN-WHL-012', 'Reaction wheel, 12 Nms', 'ea', 0, 9, 20, 150, 2, 1, 74200],
  [4, 3, 'Structure', 'STR-FRG-LTC-001', 'Payload fairing latch, first generation', 'ea', N, 0, N, 30, 20, 10, 980],
  [0, 0, 'Power', 'PWR-SOL-HNG-004', 'Solar array hinge assembly', 'set', 0, 26, 18, 75, 4, 2, 12650],
  [1, 1, 'Life support', 'LSS-OXY-CRT-020', 'Oxygen generator cartridge', 'ea', N, 640, 22, 30, 100, 50, 310],
  [3, 2, 'Structure', 'STR-DCK-SEL-016', 'Docking port seal ring (partner supplied)', 'ea', N, 44, N, 14, 0, 4, N],
  [0, 3, 'Thermal', 'THM-RAD-PNL-012', 'Radiator panel, 1.2 m', 'ea', 3, 14, 30, 90, 4, 2, 22800],
  [1, 2, 'Propulsion', 'PRP-XEN-REG-001', 'Xenon pressure regulator', 'ea', N, 16, 60, 110, 4, 2, 38600],
  [0, 4, 'Avionics', 'AVN-SUN-SNS-004', 'Sun sensor, coarse, four-head', 'set', 0, 22, 12, 45, 10, 5, 4150],
  [0, 1, 'Power', 'PWR-HRN-PLD-150', 'Cable harness, payload bus, 1.5 m', 'ea', 1, 85, 25, 21, 20, N, 1320],
  [1, 0, 'Structure', 'STR-MMS-TIL-030', 'Micrometeoroid shield tile, 30 cm', 'ea', N, 420, 50, 60, 100, 50, 186],
  [0, 2, 'Thermal', 'THM-HTP-600-001', 'Heat pipe, 600 mm, ammonia', 'ea', 2, 64, 28, 80, 20, 10, 2240],
  [1, 3, 'Avionics', 'AVN-GYR-FOG-003', 'Gyroscope, fibre optic, three-axis', 'ea', N, 8, 42, 130, 2, 1, 61800],
  [4, 0, 'Power', 'PWR-BAT-HTR-001', 'Battery heater strip, first generation', 'ea', N, 120, N, 14, 50, 25, 42],
  [0, 0, 'Propulsion', 'PRP-HYD-VLV-008', 'Hydrazine valve, latching', 'ea', 0, 36, 15, 95, 10, 5, 8900],
  [1, 4, 'Avionics', 'AVN-ANT-KAB-001', 'Antenna feed horn, Ka-band', 'ea', N, 6, 70, 140, 2, 1, 15400],
  [0, 3, 'Structure', 'STR-CFR-STR-150', 'Carbon fibre strut, 1.5 m', 'ea', 3, 140, 26, 40, 20, 10, 735],
  [1, 1, 'Life support', 'LSS-WTR-FLT-010', 'Water recovery filter', 'ea', N, 210, 33, 25, 50, 25, 128],
  [0, 0, 'Thermal', 'THM-LVR-ASM-002', 'Thermal louvre assembly', 'set', 0, 18, 24, 70, 4, N, 6350],
  [1, 3, 'Structure', 'STR-BLT-TI6-100', 'Bolt kit, titanium M6 (100)', 'kit', N, 380, 55, 20, 50, 25, 96],
  [3, 2, 'Propulsion', 'PRP-MDV-PRT-002', 'Momentum dump valve (partner supplied)', 'ea', N, 12, N, 14, 0, 2, N],
];

const r1 = (x) => Math.round(x * 10) / 10;
export function missionRows() {
  return RAW.map(([pri, pg, type, part, desc, uom, mi, stock, cover, lead, moq, batch, cost], i) => {
    const off = pri >= 3;
    const daily = off || !cover ? null : r1(stock / cover);
    const wobble = (k) => 1 + (((i * 7 + k * 3) % 9) - 4) / 100; // stable, small differences between cycles
    const cyc = daily === null ? 0 : Math.round(daily * 30);
    const safety = daily === null ? null : Math.round(daily * lead * 0.5);
    const open = i % 4 === 0 && !off ? Math.round(cyc * 0.4) : 0;
    const mission = mi === null || mi === undefined ? null : MISSIONS[mi];
    const fc = mission ? [1, 1.03, 1.06].map((m) => Math.round(cyc * m)) : [N, N, N];
    const need = daily === null ? 0 : safety + daily * lead - stock - open;
    const unit = batch || 1;
    const qty = off ? null : need > 0 ? Math.max(moq, Math.ceil(need / unit) * unit) : 0;
    return {
      id: part, priority: pri, programme: PROGRAMMES[pg][0], station: PROGRAMMES[pg][1], plan: off ? null : (mission ? 1 : 2),
      type, part, desc, uom, mission, stock, daily, last: Math.round(cyc * wobble(1)), avg: cyc, c3: Math.round(cyc * wobble(2)), c6: Math.round(cyc * wobble(3)),
      cover: off ? null : cover, lead, safety, open, fc: fc[0], fc1: fc[1], fc2: fc[2], perLaunch: mission ? r1(stock / 40) / 10 : null,
      moq, batch, order: qty, cost, value: qty && cost ? qty * cost : null, remarks: '',
    };
  });
}

const num = (id, label, width, extra = {}) => ({ id, label, type: 'number', width, ...extra });
export const missionColumns = () => [
  { id: 'priority', label: 'Priority', type: 'select-compact', width: 96, sortable: true, options: [0, 1, 2, 3, 4] },
  { id: 'programme', label: 'Programme', type: 'text', width: 140, sortable: true, muted: true },
  { id: 'station', label: 'Station', type: 'code', width: 96, sortable: true },
  { id: 'plan', label: 'Supply plan', type: 'select-pill', width: 292, sortable: true, disabledLabel: 'not planned',
    options: [{ value: 1, label: 'Plan A — from the flight model' }, { value: 2, label: 'Plan B — from past missions' }] },
  { id: 'type', label: 'Part type', type: 'text', width: 132, sortable: true, muted: true },
  { id: 'part', label: 'Part number', type: 'code', width: 172, sortable: true },
  { id: 'desc', label: 'Description', type: 'text', width: 240, sortable: true },
  { id: 'uom', label: 'Unit', type: 'text', width: 76, sortable: true },
  { id: 'mission', label: 'Mission', type: 'two-line', width: 180, sortable: true },
  num('stock', 'In stock', 104, { sortable: true }),
  num('daily', 'Daily use', 104, { format: { decimals: 1 } }),
  num('last', 'Last cycle', 112), num('avg', 'Avg. cycle', 112), num('c3', '3-cycle use', 116), num('c6', '6-cycle use', 116),
  num('cover', 'Days of cover', 124, { sortable: true }),
  { id: 'lead', label: 'Lead time (d)', type: 'input', width: 124, align: 'end', sortable: true, format: { inputMode: 'numeric' } },
  num('safety', 'Safety stock', 120), num('open', 'On order', 104, { sortable: true }),
  num('fc', 'Forecast C', 112), num('fc1', 'Forecast C+1', 120), num('fc2', 'Forecast C+2', 120),
  num('perLaunch', 'Use per launch', 132, { format: { decimals: 2 } }),
  num('moq', 'Min. order', 108, { sortable: true }),
  { id: 'batch', label: 'Batch size', type: 'input', width: 116, align: 'end', sortable: true, required: true, format: { inputMode: 'numeric', grouping: false } },
  num('order', 'New order', 112, { sortable: true }),
  { id: 'cost', label: 'Unit cost', type: 'currency', width: 132, sortable: true },
  { id: 'value', label: 'Order value', type: 'currency', width: 156, sortable: true, format: { currency: 'AED' } },
  { id: 'action', label: 'Actions', type: 'action', width: 100, actions: [{ id: 'open', icon: 'eye', label: 'Open' }, { id: 'history', icon: 'history', label: 'History' }] },
  { id: 'remarks', label: 'Remarks', type: 'input', width: 220, placeholder: 'Add a note' },
];

const notPlanned = (r) => Number(r.priority) >= 3;
const missing = (r) => !notPlanned(r) && (r.batch === null || r.batch === undefined || r.batch === '');
export const missionOptions = () => ({
  title: 'Mission parameters',
  columns: missionColumns(),
  rows: missionRows(),
  rowKey: 'id',
  rowLabel: (r) => r.part,
  pinnedUntil: 'station',
  pageSize: 10,
  height: 460,
  searchPlaceholder: 'Search part number or description',
  searchKeys: ['part', 'desc', 'mission'],
  filters: [{ id: 'missing', label: 'Missing data', tone: 'warning', test: missing }],
  rowState: (r) => (notPlanned(r) ? 'disabled' : missing(r) ? 'warning' : null),
  disabledReason: (r) => `Priority ${r.priority} — ${PRIORITY[r.priority]}`,
  onFilterClick: () => {},
  exportFileName: 'mission-parameters.csv',
});
/* kept for older stories */
export const planningOptions = missionOptions;

export const CELL_EXAMPLES = [
  ['text', { type: 'text' }, 'Multi-layer insulation blanket for the radiator side, wraps to two lines at most', 'Wraps to 2 lines max'],
  ['code', { type: 'code' }, 'PRP-HAL-THR-022', 'Tabular figures, no wrap'],
  ['number', { type: 'number', align: 'end', format: { decimals: 1 } }, 33874.4, 'End-aligned, separators, set decimals'],
  ['currency', { type: 'currency', align: 'end', format: { currency: 'AED' } }, 714000, '2 decimals, optional currency'],
  ['empty', { type: 'empty' }, null, 'Muted em dash'],
  ['select-compact', { type: 'select-compact', options: [0, 1, 2, 3, 4] }, 1, 'Short codes (priority 0–4)'],
  ['select-pill', { type: 'select-pill', options: [{ value: 1, label: 'Plan A — from the flight model' }, { value: 2, label: 'Plan B — from past missions' }] }, 1, 'Longer choices (supply plan)'],
  ['status-pill', { type: 'status-pill' }, 'not planned', 'Read-only state'],
  ['two-line', { type: 'two-line' }, { code: 'MSN-ORB-07', name: 'Orbit Relay 7' }, 'Code, then name'],
  ['input', { type: 'input', placeholder: 'Add a note' }, 'Confirm thruster test slot', 'Inline edit: Enter, Esc'],
  ['action', { type: 'action', actions: [{ id: 'open', icon: 'eye', label: 'Open' }, { id: 'history', icon: 'history', label: 'History' }] }, null, 'Icon buttons'],
];

/* Each cell type alone: a one-column table per type. */
export function cellTypeTables() {
  return CELL_EXAMPLES.map(([name, col, value, use]) => ({
    name, use,
    options: { toolbar: false, footer: false, selectable: false, rowKey: 'id', rowLabel: () => name,
      columns: [{ id: 'v', label: name, width: col.type === 'select-pill' ? 260 : col.type === 'text' ? 280 : 200, pinnable: false, ...col }],
      rows: [{ id: name, v: value }] },
  }));
}

export const PRESETS = { mission: missionOptions, planning: missionOptions };
