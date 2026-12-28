// The readings of the kept sheet's pass, in the shape that the sheet's builder takes (examples/sheet5v.rs), and the
// record of every row: its K, its widths, its springs and S7's ratio (briefs/KEPT.md, task 6).
// usage: node readings5e.mjs [--row DIR] [--out DIR] [--B FILE] [--classical FILE] [--plant classical_B]
//   --row DIR        the pass's folder, water_runs/sheet/pass
//   --out DIR        water_runs/sheet/out: readings.json, rows.json and rows.txt
//   --B FILE         virial5e.mjs's rows, water_runs/sheet/B.json
//   --classical FILE law 7's classical readings, s5s_runs/press/readings.json: the flow's three conductivities are
//                    taken from it, and its rows stand beside this pass's in rows.txt
// What is read here and how:
//   the walk's own temperature of a row is the places' own, the mean over the read's blocks of its unit's `kept`;
//   `cool`, the walk's own temperature over the bath's, is formed from the liquid's rows and the hottest box of this
//   pass and written to <row>/warm.json, where row5j.mjs's reading takes it for R2, R3 and R6;
//   an energy is the unit's E(), which holds K, less 6 k (t - T'), as row5j.mjs takes it from a row's energy;
//   R1 is the warm ice's, R1w.json; W4's share is 1 less the slope of its cells' rise by its side, R1w's;
//   R2 and W4 hand their rows under the melting; R7 is the fronts' where their bar is met, else the free energies';
//   B is the own widths' and the flow is the classical pass's, and `flow_from` says so.
// No number of this file is read from water, and real water is set beside none.
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { melting } from './melt5e.mjs';
import { KB } from './kept5e.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const SHEET = join(here, 'water_runs', 'sheet'), ROW = resolve(flag('--row', join(SHEET, 'pass')));
const OUT = resolve(flag('--out', join(SHEET, 'out'))), PLANT = flag('--plant', null);
const classical = JSON.parse(fs.readFileSync(resolve(flag('--classical', join(here, 's5s_runs', 'press',
  'readings.json'))), 'utf8'));
const P = JSON.parse(fs.readFileSync(join(SHEET, 'places5e.json'), 'utf8'));
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const sem = (v) => (v.length < 2 ? NaN : Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0)
  / (v.length * (v.length - 1))));
const parts = (v) => (v.length < 10 ? v : Array.from({ length: Math.floor(v.length / 5) },
  (_, i) => mean(v.slice(5 * i, (5 * i) + 5))));
const fileOf = (u) => join(ROW, `${u.replaceAll(':', '_')}.json`), fx = (x, k = 3) => (Number.isFinite(x) ? x.toFixed(k) : 'none');
const done = (u) => !u.startsWith('W') || fs.existsSync(fileOf(u).replace(/json$/, 'done'));
const get = (u) => (fs.existsSync(fileOf(u)) && done(u) ? JSON.parse(fs.readFileSync(fileOf(u), 'utf8')) : null);
const out = [], say = (s) => { out.push(s); console.log(s); };

// ---- a row's record from its unit's `kept` ------------------------------------------------------------------------
// the blocks of the read at a bath: the last `nb` of the last bath at T
function keptOf(j, T, nb) {
  const seg = j.kept.segments.filter((s) => s.T === T).at(-1), B = seg.blocks.slice(-nb), four = [0, 1, 2, 3];
  const of = (f) => mean(B.map(f)), by = (key) => four.map((q) => of((b) => b[key][q]));
  return { t: of((b) => b.t), t_err: sem(parts(B.map((b) => b.t))), K: of((b) => b.K), K_err: sem(parts(B.map((b) => b.K))),
    springs: by('k'), widths: by('a'), heats: by('heats'), still: by('still'), phi: of((b) => b.phi),
    own: of((b) => b.own), ratio: seg.ratio, blocks: B.length };
}
const rows = [];   // every row's record
const note = (unit, of, T, k, more = {}) => rows.push({ unit, of, T, ...k, ...more });

// ---- the walk's own temperature over the bath's -------------------------------------------------------------------
const liquid = ['R3:5:0', 'R3:5:1', 'R3:10:0', 'R3:10:1'].map(get).filter(Boolean);
function cooled() {
  const at = new Map();
  for (const j of liquid) for (const x of j.temps) {
    const k = keptOf(j, x.T, x.read.length);
    at.set(x.T, [...(at.get(x.T) ?? []), k.t / x.t]);
  }
  const hot = get('W1:0.03');
  if (hot) { const r = hot.rows[0], k = keptOf(hot, r.T, r.blocks.length); at.set(r.T, [k.t / r.t]); }
  return [...at].sort((a, b) => a[0] - b[0]).map(([t, c]) => ({ name: `the walk at ${t} K`, t, c: mean(c),
    c_err: c.length > 1 ? sem(c) : 0.0 }));
}
const places = cooled();
if (places.length >= 3) fs.writeFileSync(join(ROW, 'warm.json'), `${JSON.stringify({ unit: 'warm', scale: 1,
  how: 'the places\' own temperature over the bath\'s, from the pass\'s own rows (readings5e.mjs)', places })}\n`);
const cool = places.map((p) => [p.t, p.c, p.c_err]);
say(`the walk's own temperature over the bath's: ${cool.map(([t, c]) => `${t} K ${fx(c, 4)}`).join(', ')}`);

// ---- the melting --------------------------------------------------------------------------------------------------
const free = melting(ROW);
if (free.T !== null) {
  fs.writeFileSync(join(ROW, 'melt.json'), `${JSON.stringify({ unit: 'melt', scale: 1, T: free.T, err: free.err,
    how: 'the free energies: what the spread adds to ice less what it adds to the liquid, on law 7\'s classical 284 '
      + '± 4 K; the error is that of the spread\'s move', moved: free.moved,
    rows: free.rows.map((r) => ({ T: r.t, d: r.d, err: r.err })) })}\n`);
  for (const r of free.rows) {
    say(`F ${r.T} K: the spread adds ${fx(r.ice.add)} ± ${fx(r.ice.err)} kJ/mol to a molecule of ice and `
      + `${fx(r.liq.add)} ± ${fx(r.liq.err)} to one of the liquid`);
  }
  say(`by the free energies the ice melts at ${fx(free.T, 1)} ± ${fx(free.err, 1)} K, ${fx(free.moved, 1)} K from the `
    + `classical 284 K; bar: the error of the move at most 3 K, ${free.err <= 3.0 ? 'met' : 'MISSED'}`);
}

// ---- the row's reading, row5j.mjs's -------------------------------------------------------------------------------
process.argv.push('--row', ROW);
const R5 = await import('./row5e.mjs'), { quieter } = await import('./press5v.mjs');
const fronts = fs.readdirSync(ROW).map((f) => /^R6_([\d.]+)\.json$/.exec(f)?.[1]).filter(Boolean).map(Number);
const R = R5.reading(get, fronts);
for (const b of R.bars) say(`${b.part} ${b.ok ? 'met' : 'MISSED'}: ${b.what}. ${b.text}`);
const frontsMet = R.bars.some((b) => b.part === 'R7' && b.ok);
const melt = frontsMet ? [R.T_m.mean, R.T_m.err, 'the fronts'] : free.T !== null && free.err <= 3.0
  ? [free.T, Math.hypot(free.err, 4.0), 'the free energies'] : [284.0, 4.0, 'law 7\'s classical one: no bar of this pass is met'];
say(`R7, where the ice melts: ${fx(melt[0], 1)} ± ${fx(melt[1], 1)} K, by ${melt[2]}`);
const walks = (t) => {
  if (!cool.length) return t;
  const k = cool.findIndex((q) => t <= q[0]), [a, b] = k < 0 ? [cool.at(-1), cool.at(-1)] : [cool[Math.max(0, k - 1)], cool[k]];
  return t * (a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1])));
};

// ---- the boxes, the slabs, the ice --------------------------------------------------------------------------------
const W1 = [], W2 = [], missing = [];
let sha = null, mass = null, law = null;
for (const key of Object.keys(P.places)) {
  const j = get(`W1:${key}`);
  if (!j) { missing.push(`W1:${key}`); continue; }
  sha ??= j.kernel_sha256; mass ??= j.mass; law ??= j.law;
  for (const r of j.rows) {
    const k = keptOf(j, r.T, r.blocks.length), p = quieter(r);
    const e = (r.e.mean / j.n) - (6.0 * KB * (r.t - k.t)), bar = P.bars.filter(([from]) => Number(key) >= from)
      .map(([, mpa, part]) => mpa ?? part * Math.abs(p.mean)).at(-1);
    W1.push({ T: k.t, rho: [r.rho.mean, r.rho.err], p: [p.mean, p.err], e: [e, r.e.err / j.n] });
    note(j.unit, 'W1', r.T, k, { rho: [r.rho.mean, r.rho.err], p: [p.mean, p.err], e: [e, r.e.err / j.n],
      bar: `the push's error ${fx(p.err)} MPa, its bar ${fx(bar)}: ${p.err <= bar ? 'met' : 'MISSED'}` });
  }
}
for (const at of P.slabs) {
  const j = get(`W2:${at}`);
  if (!j) { missing.push(`W2:${at}`); continue; }
  const [r] = j.rows, p = quieter(r), k = keptOf(j, r.T, r.blocks.length);
  const n = r.blocks.map((b) => b.n.slice(16, 24).reduce((a, x) => a + x, 0)), err = r.middle * (sem(parts(n)) / mean(n));
  W2.push({ T: k.t, p: [p.mean, p.err], rhoL: [r.middle, err], join: false });
  note(j.unit, 'W2', r.T, k, { p: [p.mean, p.err], rhoL: [r.middle, err] });
}
const ices = [get('W4'), get('W4:warm')];
const W4rows = ices.filter(Boolean).flatMap((j) => j.rows.map((q) => {
  const nb = j.kept.segments.filter((s) => s.T === q.T).at(-1).blocks.length - Math.round(P.ice.wait / 2);
  const k = keptOf(j, q.T, Math.max(1, nb));
  note(j.unit, 'W4', q.T, k, { rise: [q.gap, q.gap_err] });
  return { T: k.t, rise: [q.gap, q.gap_err] };
}));
ices.forEach((j, i) => { if (!j) missing.push(i ? 'W4:warm' : 'W4'); });
// R2 and R3, for the record: the columns of five cells
for (const [u, of] of [['R2:5:0', 'R2'], ['R3:5:0', 'R3']]) {
  const j = get(u);
  if (j) for (const x of j.temps) note(u, of, x.T, keptOf(j, x.T, x.read.length), { e: [(x.e / j.n), x.e_err / j.n] });
}
// the warm ice: R1w.json, and the share that a held side's rise takes of a free growth
const loose = get('R1w');
let R1 = null, share = null;
if (loose) {
  const all = [...loose.sides, ...loose.talls], x = loose.sides.map((q) => Math.log(q.side));
  const y = loose.sides.map((q, i) => { const t = loose.talls[i], w = [q.gap[1] ** -2, t.gap[1] ** -2];
    return Math.log(((w[0] * q.gap[0]) + (w[1] * t.gap[0])) / (w[0] + w[1])); });
  const mx = mean(x), my = mean(y), slope = x.reduce((a, v, i) => a + ((v - mx) * (y[i] - my)), 0)
    / x.reduce((a, v) => a + ((v - mx) ** 2), 0);
  share = 1.0 - slope;
  R1 = { T: loose.T, rho: loose.rho, K: loose.K };
  say(`R1, the warm ice: at ${fx(loose.T, 1)} K nothing pushes on its sides at ${fx(loose.side[0])} ± `
    + `${fx(loose.side[1])} Å; ${fx(loose.rho[0], 4)} ± ${fx(loose.rho[1], 4)} g/cm³, ${fx(loose.K[0], 2)} ± `
    + `${fx(loose.K[1], 2)} GPa; a held side's rise takes ${fx(share)} of a free growth; ${all.length} columns`);
} else missing.push('R1w');

// ---- the second virial --------------------------------------------------------------------------------------------
const Bfile = resolve(flag('--B', join(SHEET, 'B.json')));
const Brows = fs.existsSync(Bfile) ? JSON.parse(fs.readFileSync(Bfile, 'utf8')).filter((q) => q.T <= 750) : [];
const B = PLANT === 'classical_B' ? classical.B.map((q) => ({ T: q.T, B: q.B })) : Brows.map((q) => ({ T: q.T, B: q.B }));
// S5 on the pass: the thinnest box's push stands on rho R T (1 + B rho) with the B handed
const thin = get('W1:0.03');
if (thin && B.length) {
  let worst = 0.0;
  const lines = thin.rows.map((r) => {
    const k = keptOf(thin, r.T, r.blocks.length), p = quieter(r), rho = r.rho.mean / (mass * 1e-6);   // mol/m3
    const i = Math.max(1, B.findIndex((q) => q.T >= k.t)), [a, b] = [B[i - 1], B[i] ?? B[i - 1]];
    const w = a === b ? 0 : (k.t - a.T) / (b.T - a.T), Bt = (a.B[0] + (w * (b.B[0] - a.B[0]))) * 1e-6;   // m3/mol
    const ideal = rho * 8.3144626 * k.t * 1e-6, want = ideal * (1.0 + (Bt * rho));
    // the joint error: the push's, the density's on both terms, and B's
    const err = Math.hypot(p.err, want * (r.rho.err / r.rho.mean) * 2.0, ideal * rho * Math.max(a.B[1], b.B[1]) * 1e-6);
    worst = Math.max(worst, Math.abs(p.mean - want) / err);
    return `${fx(k.t, 0)} K: ${fx(p.mean)} ± ${fx(p.err)} MPa against ${fx(want)}`;
  });
  say(`S5 on the pass ${worst <= 3.0 ? 'met' : 'MISSED'}: W1:0.03's push on rho R T (1 + B rho) with the B handed, `
    + `within three joint errors: ${lines.join('; ')}; ${fx(worst, 2)} errors at most`);
  if (worst > 3.0) process.exitCode = 1;
}

// ---- the readings -------------------------------------------------------------------------------------------------
const under = (q) => q.T < melt[0];
const readings = { law: `law ${law?.k ?? 7} of the module ${(sha ?? '').slice(0, 12)}, the spread walk`, T0: P.t0, mass,
  W1, B, R3: (R.el ?? []).map((q, i) => ({ T: q.t, rho: [R.rho[i].mean, R.rho[i].err], e: [q.mean, q.err] })), W2, R1,
  R2: (R.es ?? []).map((q) => ({ T: q.t, e: [q.mean, q.err] })).filter(under),
  W4: { share, rows: W4rows.filter(under) }, R7: [melt[0], melt[1]],
  flow: classical.flow, flow_from: 'law 7\'s classical pass, s5s_runs/press/readings.json: the three conductivities '
    + 'are not walked under the spread',
  region: { Tmin: 225, Tmax: 750, pmax: 100, ...P.region }, cool, melting_by: melt[2] };
if (free.T !== null) readings.ice_over = free.rows.map((r) => ({ T: r.t, d: r.d, err: r.err }));
fs.mkdirSync(OUT, { recursive: true });
if (!R.el) missing.push('R3'); if (!R.es) missing.push('R2');
// the record: a row a line
const head = 'unit           bath K  own K    K kJ/mol        springs kJ/mol/A2, /rad2     widths\' squares A2, rad2'
  + '              S7\'s ratio               heats K';
say(head);
for (const r of rows) {
  say(`${r.unit.padEnd(12)} ${String(r.T).padStart(6)} ${fx(r.t, 1).padStart(7)}  ${fx(r.K)} ± ${fx(r.K_err)}  `
    + `${r.springs.map((x) => fx(x, 0).padStart(4)).join(' ')}   ${r.widths.map((x) => x.toFixed(5)).join(' ')}   `
    + `${r.still.map((x) => fx(x)).join(' ')}   ${r.heats.map((x) => fx(x, 1)).join(' ')}`);
}
const bad = rows.filter((r) => r.still.some((x) => Number.isFinite(x) && Math.abs(x - 1.0) > 0.05));
say(`S7 on the pass: ${rows.length - bad.length} of ${rows.length} rows hold every kind's ratio within 0.05 of 1`
  + `${bad.length ? `; past it: ${bad.map((r) => `${r.unit} ${r.T} K`).join(', ')}` : ''}`);
const warm = rows.filter((r) => r.heats.some((x, q) => Math.abs(x - r.T) > 1.0));
say(`the heats: ${rows.length - warm.length} of ${rows.length} rows hold every kind's mean heat within 1 K of the bath's`
  + `${warm.length ? `; past it: ${warm.map((r) => `${r.unit} ${r.T} K`).join(', ')}` : ''}`);
fs.writeFileSync(join(OUT, 'rows.json'), `${JSON.stringify(rows)}\n`);
fs.writeFileSync(join(OUT, 'rows.txt'), `${out.join('\n')}\n`);
if (missing.length) { console.log(`readings5e: no readings yet, none of ${missing.join(' ')}`); process.exit(2); }
fs.writeFileSync(join(OUT, 'readings.json'), `${JSON.stringify(readings, null, 1)}\n`);
console.log(`readings5e: ${join(OUT, 'readings.json')}; the sheet: cargo run --release -p holon-kernel-ref --example `
  + `sheet5v -- ${join(OUT, 'readings.json')} --out ${OUT}`);
