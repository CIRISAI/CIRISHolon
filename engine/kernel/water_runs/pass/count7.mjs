// The count formed from the kept spectra two ways (water_runs/notes/PASS.md, tasks 3 and 5; issue #546).
//
//   node water_runs/pass/count7.mjs test     T1 to T4, a line a test; it ends with 1 where one is red
//   node water_runs/pass/count7.mjs faults   the two planted faults, each read by the whole test
//   node water_runs/pass/count7.mjs print    every row: the free energy, the energy, the heat and the push, as read,
//                                            right, and right over read; rows.tsv beside this file
//   node water_runs/pass/count7.mjs sheet    the table of COUNTED_RESULTS.md: on main, with the step right, the difference
//   node water_runs/pass/count7.mjs rows --out DIR   the tree's units with every counted row stated with the step
//                                            right: DIR/press and DIR/row, for `count5v.mjs readings`
// options:
//   --spectra DIR   the kept spectra; water_runs/pass/spectra
//   --tree DIR      the tree's units; s5s_runs
//   --more          the six boxes of task 4: spectra_more/ and more/, which the tree does not hold
//
// As main does: bin j stands at pi j / (1024 gap tau). With the step right: y = pi j / (2048 gap), the bin stands at
// (2 / tau) sin y and holds its heard share times y cos y / sin y, each motion made whole again (spectrum.mjs).
// Both are weighed at the walk's own temperature of the part, the mean of m_temp over its takes, as hear5v.mjs does.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bins, count, righted, PLANT, SUMS_BYTES, KB, BINS } from './spectrum.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), KERNEL = resolve(HERE, '..', '..'), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const MORE = argv.includes('--more');
const SPECTRA = resolve(flag('--spectra', join(HERE, MORE ? 'spectra_more' : 'spectra')));
const TREE = resolve(flag('--tree', join(KERNEL, 's5s_runs')));
PLANT.name = flag('--fault', null);
const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length;
const sem = (v) => { if (v.length < 2) return null; const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0.0) / (v.length - 1) / v.length); };
const pair = (v) => [mean(v), sem(v)], KEYS = ['a', 'e', 'c', 'first'];
const MPA = 1000.0, MASS = 18.015, NA = 0.602214076;               // kJ/cm³ in MPa; g/mol; Å³·g/cm³ in g/mol

// ---- the kept units ---------------------------------------------------------------------------------------------
// a unit: its readings in order, each { row, parts }, a part { q, shares }; q is the part's line of the .jsonl
function unitOf(name) {
  const bin = fs.readFileSync(join(SPECTRA, `${name}.bin`)), readings = [];
  for (const l of fs.readFileSync(join(SPECTRA, `${name}.jsonl`), 'utf8').split('\n').filter(Boolean)) {
    const q = JSON.parse(l);
    (readings[q.reading] ??= { parts: [], row: null });
    if (q.row) readings[q.reading].row = q.row;
    else readings[q.reading].parts.push({ q, shares: bins(bin.subarray(q.part * SUMS_BYTES, (q.part + 1) * SUMS_BYTES)) });
  }
  return readings.filter((r) => r?.row);
}
const units = () => fs.readdirSync(SPECTRA).filter((f) => f.endsWith('.jsonl')).map((f) => f.replace(/\.jsonl$/, '')).sort();
// a part's four numbers at its own temperature and its `also`, by one way
function partBy(p, way) {
  const at = count(p.shares, p.q, p.q.t, way);
  return { ...at, also: p.q.kernel.also.map((k) => { const x = count(p.shares, p.q, k.T, way); return { T: k.T, a: x.a, e: x.e }; }) };
}
// a reading's row as hear5v.mjs's `end` forms it from the parts
function rowBy(r, way) {
  const parts = r.parts.map((p) => partBy(p, way)), row = Object.fromEntries(KEYS.map((k) => [k, pair(parts.map((p) => p[k]))]));
  if (parts[0].also.length) row.also = parts[0].also.map((_, i) => ({ T: mean(parts.map((p) => p.also[i].T)), a: pair(parts.map((p) => p.also[i].a)), e: pair(parts.map((p) => p.also[i].e)) }));
  row.travel = pair(parts.map((p) => p.travel[0])); row.turning = pair(parts.map((p) => p.turning[0]));
  return { row, parts };
}
// what the heard shares keep of the walk's temperature, the mean over a reading's parts
const placesOf = (r) => mean(r.parts.map((p) => righted(p.shares, p.q.gap).all * p.q.t));

// ---- the tree's units ---------------------------------------------------------------------------------------------
const dirOf = (name) => (/^W/.test(name) ? 'press' : 'row');
const treeFile = (name) => join(MORE ? join(HERE, 'more') : join(TREE, dirOf(name)), `${name}.json`);
const countedOf = (j) => (j.row?.counted ? [j.row.counted] : (j.counted ?? []).filter(Boolean));

// ---- the test -----------------------------------------------------------------------------------------------------
const BAR = 1e-9;   // the kernel's own exponent and logarithm against this host's, over 1,023 bins: a part of the number
function test() {
  const lines = [], say = (ok, name, text) => { lines.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${text}`); };
  const all = units().map((name) => ({ name, readings: unitOf(name) }));
  const rel = (x, y) => Math.abs(x - y) / Math.max(Math.abs(y), 1e-300);
  // T1 the bins of the sums are the bins that the kernel held
  let off = 0.0, parts = 0;
  for (const u of all) for (const r of u.readings) for (const p of r.parts) { off = Math.max(off, p.q.off); parts++; }
  say(parts > 0 && off <= BAR, 'T1 the bins', `${parts} parts of ${all.length} units: the bins formed from the kept sums stand within ${off.toExponential(1)} of the largest bin of the kernel's own (bar ${BAR})`);
  // T2 as main does, a part: the kernel's own results at the walk's temperature and at every other one it was asked
  let worst = 0.0, n = 0;
  for (const u of all) for (const r of u.readings) for (const p of r.parts) {
    const mine = partBy(p, 'read');
    for (const k of KEYS) { worst = Math.max(worst, rel(mine[k], p.q.kernel[k])); n++; }
    p.q.kernel.also.forEach((k, i) => { worst = Math.max(worst, rel(mine.also[i].a, k.a), rel(mine.also[i].e, k.e)); n += 2; });
  }
  say(n > 0 && worst <= BAR, 'T2 as main, a part', `${n} numbers of the kernel's u_count: the count formed from the kept spectrum stands within ${worst.toExponential(1)} of each (bar ${BAR})`);
  // T3 as main does, the tree's counted rows
  let rows = 0, numbers = 0, far = 0.0; const absent = [];
  for (const u of all) {
    if (!fs.existsSync(treeFile(u.name))) { absent.push(u.name); continue; }
    const old = countedOf(JSON.parse(fs.readFileSync(treeFile(u.name), 'utf8')));
    if (old.length !== u.readings.length) { far = Infinity; continue; }
    u.readings.forEach((r, i) => {
      const { row } = rowBy(r, 'read'); rows++;
      for (const k of KEYS) { far = Math.max(far, rel(row[k][0], old[i][k][0])); numbers++; if (old[i][k][1] !== null) far = Math.max(far, Math.abs(row[k][1] - old[i][k][1]) / Math.abs(old[i][k][0])); }
      (old[i].also ?? []).forEach((o, m) => { far = Math.max(far, rel(row.also[m].a[0], o.a[0]), rel(row.also[m].e[0], o.e[0])); numbers += 2; });
      far = Math.max(far, rel(r.row.t, old[i].t));
    });
  }
  say(rows > 0 && far <= BAR, `T3 as main, the ${MORE ? "units'" : "tree's"} rows`, `${rows} counted rows, ${numbers} numbers: within ${far.toExponential(1)} of the files' (bar ${BAR})${absent.length ? `; no file for ${absent.join(' ')}` : ''}`);
  // T4 with the step right, on spectra that are made here: one line a motion, and two lines of one motion
  const q = { gap: 1, tau: 0.005, between: 0.005, action: 0.0635078, moments: [0.6, 1.2, 1.8] }, T = 300.0, kT = KB * T;
  const spring = (om) => { const h = (q.action * om) / (2.0 * kT); return [h + Math.log((1.0 - Math.exp(-2.0 * h)) / (2.0 * h)), (h / Math.tanh(h)) - 1.0]; };
  const own = (j, gap) => (2.0 / q.tau) * Math.sin((Math.PI * j) / (2048 * gap)), g = (j, gap) => { const y = (Math.PI * j) / (2048 * gap); return (y * Math.cos(y)) / Math.sin(y); };
  const lineAt = (...js) => [3.0, 1.0, 1.0, 1.0].map((w, m) => { const s = new Float64Array(BINS); for (const [j, part] of js[m]) s[j] = w * part; return s; });
  const [ix, iy, iz] = q.moments, part = (((q.action ** 2) * 100.0) / 24.0) * ((ix / (iy * iz)) + (iy / (iz * ix)) + (iz / (ix * iy)));
  let d4 = 0.0;
  for (const gap of [1, 2]) {
    const qq = { ...q, gap, between: gap * q.tau };
    // one line a motion: the count is the spring's own at (2 / tau) sin y, whatever the weight
    const js = [200, 400, 620, 810], one = count(lineAt(...js.map((j) => [[j, 1.0]])), qq, T, 'right');
    const want = js.reduce((s, j, m) => s + ((m === 0 ? 3.0 : 1.0) * spring(own(j, gap))[0]), 0.0) * kT;
    d4 = Math.max(d4, rel(one.a, want - part));
    // two lines of travel that are heard alike: they stand as g1 to g2
    const [j1, j2] = [150, 900], two = count(lineAt([[j1, 0.5], [j2, 0.5]], [[300, 1.0]], [[300, 1.0]], [[300, 1.0]]), qq, T, 'right');
    const w1 = g(j1, gap) / (g(j1, gap) + g(j2, gap)), wantE = ((3.0 * ((w1 * spring(own(j1, gap))[1]) + ((1.0 - w1) * spring(own(j2, gap))[1]))) + (3.0 * spring(own(300, gap))[1])) * kT;
    d4 = Math.max(d4, rel(two.e, wantE - part));
  }
  say(d4 <= 1e-12, 'T4 the step right', `lines at gaps of 1 and 2: a spring's own count at (2/τ) sin y and two lines' shares as y cos y / sin y, within ${d4.toExponential(1)} (bar 1e-12)`);
  const green = lines.filter(Boolean).length;
  console.log(`count7: ${green} of ${lines.length}`);
  if (green !== lines.length) process.exitCode = 1;
}
function faults() {
  let caught = 0; const names = ['weight_out', 'gap'];
  for (const f of names) {
    const r = spawnSync(process.execPath, [me, 'test', '--fault', f, ...argv.slice(1)], { encoding: 'utf8' });
    const red = r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).map((l) => l.split(':')[0].slice(5));
    console.log(`${f}: ${red.length ? `caught by ${red.join(', ')}` : 'NOT CAUGHT'}`); if (red.length) caught++;
  }
  console.log(`count7 faults: ${caught} of ${names.length} caught`);
  if (caught !== names.length) process.exitCode = 1;
}

// ---- every row ------------------------------------------------------------------------------------------------------
// The push: the slope of the free energy added with the volume's logarithm, over the volume. For the rows of one kind
// at one bath it is the least-squares line through them, where they stand at two volumes or more and 0.3% apart
function table() {
  const rows = [];
  for (const name of units()) {
    const tree = fs.existsSync(treeFile(name)) ? countedOf(JSON.parse(fs.readFileSync(treeFile(name), 'utf8'))) : [];
    unitOf(name).forEach((r, i) => {
      const read = rowBy(r, 'read').row, right = rowBy(r, 'right').row, w = r.row;
      const v = w.of === 'ice' ? w.v : MASS / (NA * w.rho[0]);   // Å³ a molecule
      rows.push({ unit: name.replace('_', ':').replaceAll('_', ':'), of: w.of, T: w.T, t: w.t, places: placesOf(r), rho: MASS / (NA * v), v, read, right, parts: r.parts.length, tree: tree[i] ?? null });
    });
  }
  const groups = new Map();
  for (const q of rows) { const k = `${q.of} ${Math.round(q.T)} ${q.of === 'ice' ? q.unit.split(':')[0] + (q.unit.split(':')[2] ?? '') : ''}`; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(q); }
  for (const g of groups.values()) {
    const x = g.map((q) => Math.log(q.v)), mx = mean(x), sxx = x.reduce((s, a) => s + ((a - mx) ** 2), 0.0);
    if (g.length < 2 || Math.max(...x) - Math.min(...x) < 0.003) continue;
    for (const way of ['read', 'right']) {
      const y = g.map((q) => q[way].a[0]), my = mean(y), slope = x.reduce((s, a, i) => s + ((a - mx) * (y[i] - my)), 0.0) / sxx;
      // −∂a/∂v = −slope / v; kJ/mol/Å³ is 1e24/N_A kJ/cm³
      for (const q of g) q[`push_${way}`] = ((-slope / q.v) / NA) * MPA;
    }
    for (const q of g) q.pushed = g.length;
  }
  return rows;
}
function print() {
  const rows = table(), f = (x, k = 4) => (x === undefined || x === null ? '' : x.toFixed(k)), pc = (a, b) => (b ? `${(100.0 * ((a / b) - 1.0)).toFixed(2)}%` : '');
  const head = ['unit', 'of', 'bath K', 'walk K', 'places K', 'g/cm3', 'parts',
    'a read', 'a right', 'right/read', 'e read', 'e right', 'right/read', 'c read', 'c right', 'right/read',
    'first read', 'first right', 'push read MPa', 'push right MPa', 'right/read', 'rows of the push'];
  const out = [head.join('\t')];
  for (const q of rows) {
    out.push([q.unit, q.of, f(q.T, 1), f(q.t, 2), f(q.places, 2), f(q.rho, 4), q.parts,
      f(q.read.a[0]), f(q.right.a[0]), pc(q.right.a[0], q.read.a[0]), f(q.read.e[0]), f(q.right.e[0]), pc(q.right.e[0], q.read.e[0]),
      f(q.read.c[0], 5), f(q.right.c[0], 5), pc(q.right.c[0], q.read.c[0]), f(q.read.first[0]), f(q.right.first[0]),
      f(q.push_read, 1), f(q.push_right, 1), q.push_read ? pc(q.push_right, q.push_read) : '', q.pushed ?? ''].join('\t'));
  }
  const to = join(HERE, MORE ? 'rows_more.tsv' : 'rows.tsv');
  fs.writeFileSync(to, `${out.join('\n')}\n`);
  console.log(out.join('\n'));
  const fluid = rows.filter((q) => q.of === 'fluid'), ice = rows.filter((q) => q.of === 'ice');
  const span = (v) => `${(100 * Math.min(...v)).toFixed(2)} to ${(100 * Math.max(...v)).toFixed(2)}%`;
  for (const [what, g] of [['fluid', fluid], ['ice', ice]]) {
    if (!g.length) continue;
    console.log(`${g.length} rows of ${what}: right over read less one, the free energy ${span(g.map((q) => (q.right.a[0] / q.read.a[0]) - 1))}, the energy ${span(g.map((q) => (q.right.e[0] / q.read.e[0]) - 1))}, the heat ${span(g.map((q) => (q.right.c[0] / q.read.c[0]) - 1))}`);
  }
  console.log(`${to}: ${rows.length} rows; kJ/mol a molecule, the heat kJ/mol/K`);
}

// ---- the tree's units with the step right -------------------------------------------------------------------------
function write() {
  const out = resolve(flag('--out')), done = [];
  const fix = (old, r) => {
    const { row, parts } = rowBy(r, 'right'), next = { ...old };
    for (const k of KEYS) next[k] = row[k];
    if (old.also) next.also = old.also.map((o, i) => ({ ...o, a: row.also[i].a, e: row.also[i].e }));
    next.parts = old.parts.map((p, i) => ({ ...p, ...Object.fromEntries(KEYS.map((k) => [k, parts[i][k]])), ...(p.also ? { also: parts[i].also } : {}) }));
    return next;
  };
  const sides = new Map();
  for (const name of units()) {
    const j = JSON.parse(fs.readFileSync(treeFile(name), 'utf8')), rs = unitOf(name);
    if (j.row?.counted) { j.row.counted = fix(j.row.counted, rs[0]); sides.set(name, j.row.counted); } else { let i = 0; j.counted = j.counted.map((q) => (q ? fix(q, rs[i++]) : q)); }
    j.step = 'right';
    const to = join(out, dirOf(name)); fs.mkdirSync(to, { recursive: true }); fs.writeFileSync(join(to, `${name}.json`), `${JSON.stringify(j)}\n`); done.push(name);
  }
  // R1.json and R1w.json hold their sides' rows again
  for (const [name, key] of [['R1', (q) => `R1_${q.side.toFixed(1)}`], ['R1w', (q) => `R1w_${q.side.toFixed(1)}${q.rise && q.parts[0].named > 400 ? '_10' : ''}`]]) {
    const f = join(TREE, 'row', `${name}.json`);
    if (!fs.existsSync(f)) continue;
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    j.counted = j.counted.map((q) => { const s = sides.get(key(q)); if (!s) throw new Error(`${name}.json: no kept side for ${key(q)}`); if (Math.abs(s.t - q.t) > 1e-9) throw new Error(`${name}.json: ${key(q)} is another walk`); return s; });
    for (const list of [j.sides, j.talls, j.at_star ? [j.at_star] : []]) for (const s of list ?? []) if (s.counted) { const k = sides.get(key(s.counted)); if (k) s.counted = k; }
    j.step = 'right';
    fs.writeFileSync(join(out, 'row', `${name}.json`), `${JSON.stringify(j)}\n`); done.push(name);
  }
  console.log(`${out}: ${done.length} units with the step right: ${done.join(' ')}`);
}

// ---- the counted sheet, on main and with the step right ----------------------------------------------------------
// The rows of the table in COUNTED_RESULTS.md. Real water's column is copied from that table and steers nothing
const TABLE = [['the liquid at 280 K and one atmosphere, g/cm³', 'liquid at 280 K and 1 atm: density', 1, 4, '1.000'],
  ['at 300 K', 'liquid at 300 K and 1 atm: density', 1, 4, '0.997'], ['at 350 K', 'liquid at 350 K and 1 atm: density', 1, 4, '0.9737'],
  ['at 300 K and 600 atm', 'liquid at 300 K and 600 atm: density', 1, 4, '1.022'], ['it boils at one atmosphere, K', 'the liquid boils at 1 atm', 1, 1, '373.1'],
  ['its heat of boiling at 300 K, kJ/mol', 'line at 300 K: heat', 1, 2, '43.91'], ['the same where it boils at one atmosphere', 'heat of boiling at 1 atm', 1, 2, '40.65'],
  ['its steam at 300 K, kPa', 'line at 300 K: pressure', 1000, 2, '3.54'], ['its heat at 300 K, J/kg/K', 'liquid at 300 K and 1 atm: heat at constant pressure', 1, 0, '4,181'],
  ['its expansion at 300 K, 1e-4 a K', 'liquid at 300 K and 1 atm: expansion', 1e4, 2, '2.7'], ['its stiffness at 300 K, GPa', 'liquid at 300 K and 1 atm: stiffness', 1, 2, '2.22'],
  ['the critical point, K', 'critical temperature', 1, 0, '647.1'], ['its pressure, MPa', 'critical pressure', 1, 1, '22.1'], ['ice melts, K', 'triple temperature', 1, 1, '273.2'],
  ['the heat of melting, kJ/mol', 'heat of melting', 1, 2, '6.01'], ['ice where it melts, g/cm³', 'ice at the triple point', 1, 4, '0.917'],
  ["ice's heat, J/kg/K", "ice's heat", 1, 0, '1,476'], ["ice's expansion, 1e-4 a K", "ice's expansion", 1e4, 2, '0.99']];
function sheet() {
  const get = (f) => JSON.parse(fs.readFileSync(f, 'utf8')).numbers, right = get(join(resolve(flag('--counted', join(HERE, 'counted'))), 'sheet5v.json'));
  const main = get(join(TREE, 'press', 'counted', 'sheet5v.json')), classical = get(join(TREE, 'press', 'sheet5v.json'));
  const out = ['| | classical | counted on main | counted, the step right | right less main | real water |', '|---|---|---|---|---|---|'];
  const pm = (q, by, k) => (q && q.value !== null ? `${(by * q.value).toFixed(k)} ± ${(by * q.error).toFixed(k)}` : 'none');
  for (const [name, key, by, k, real] of TABLE) {
    const d = right[key]?.value !== null && main[key]?.value !== null ? `${(by * (right[key].value - main[key].value)).toFixed(k)}` : 'none';
    out.push(`| ${name} | ${pm(classical[key], by, k)} | ${pm(main[key], by, k)} | ${pm(right[key], by, k)} | ${d} | ${real} |`);
  }
  const all = ['number\tunit\tclassical\tits error\tcounted on main\tits error\tcounted, the step right\tits error\tright less main'];
  for (const key of Object.keys(main)) { const v = (q) => `${q?.value ?? ''}\t${q?.error ?? ''}`; all.push(`${key}\t${main[key].unit}\t${v(classical[key])}\t${v(main[key])}\t${v(right[key])}\t${right[key]?.value != null && main[key].value != null ? right[key].value - main[key].value : ''}`); }
  fs.writeFileSync(join(HERE, 'sheet.tsv'), `${all.join('\n')}\n`); fs.writeFileSync(join(HERE, 'sheet.md'), `${out.join('\n')}\n`);
  console.log(out.join('\n')); console.log(`${join(HERE, 'sheet.tsv')}: ${all.length - 1} numbers of the two counted sheets`);
}

const what = argv[0];
if (what === 'test') test(); else if (what === 'faults') faults(); else if (what === 'print') print(); else if (what === 'rows') write(); else if (what === 'sheet') sheet();
else console.log('usage: node water_runs/pass/count7.mjs <test | faults | print | rows --out DIR> [--spectra DIR] [--tree DIR] [--more]');
