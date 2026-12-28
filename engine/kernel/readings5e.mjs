// The readings of the kept sheet's pass, in the shape that the sheet's builder takes (examples/sheet5v.rs), and the
// record of every row: its K, its widths, its springs and S7's ratio (briefs/KEPT.md, task 6).
// usage: node readings5e.mjs [--row DIR] [--out DIR] [--root DIR] [--plant classical_B]
//   --row DIR    the law's folder, water_runs/sheet/pass: every unit of its list, read
//   --out DIR    <row>/out: readings.json, rows.json and rows.txt
//   --root DIR   law 7's units F, water_runs/sheet/root7 (melt5e.mjs)
// What is read here and how. Every number is walked under the folder's own law, but for law 7's classical melting and
// its units F, where the path of the free energies starts, and the spans, the boxes and the slabs of places5e.json:
//   a record of another law, edition or scale than the folder's is refused (pass5e.mjs, getter);
//   a row stands at its bath's temperature, where the baths of the fourth edition hold the places; its energy is the
//   unit's E(), which holds K, less 3 k (t - T), what the looks' heat of the travel stands over the bath's;
//   R1 is the warm ice's, R1w.json; W4's share is 1 less the slope of its cells' rise by its side, R1w's;
//   R2 and W4 hand their rows under the melting; R7 is the fronts' where their bar is met, else the free energies';
//   B is the unit B's, own widths; the flow's three conductivities are the units R5, R4 and W3, walks of this law with no
//   spread, at the classical walk's own temperature, which its unit `warm` reads.
// No number of this file is read from water, and real water is set beside none.
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M5 from './melt5e.mjs';
import * as P5 from './pass5e.mjs';
import { KB } from './kept5e.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const SHEET = join(here, 'water_runs', 'sheet'), ROW = resolve(flag('--row', join(SHEET, 'pass')));
const OUT = resolve(flag('--out', join(ROW, 'out'))), PLANT = flag('--plant', null), FOLDER = P5.folderOf(ROW);
if (!FOLDER) throw new Error(`${ROW} holds no law.json: begin.sh makes a law's folder`);
const TRIAL = FOLDER.scale !== 1 ? `a trial at ${FOLDER.scale} of the spans: no number of it is a reading` : null;
const P = JSON.parse(fs.readFileSync(join(SHEET, 'places5e.json'), 'utf8'));
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const sem = (v) => (v.length < 2 ? NaN : Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0)
  / (v.length * (v.length - 1))));
const parts = (v) => (v.length < 10 ? v : Array.from({ length: Math.floor(v.length / 5) },
  (_, i) => mean(v.slice(5 * i, (5 * i) + 5))));
const fx = (x, k = 3) => (Number.isFinite(x) ? x.toFixed(k) : 'none');
const get = P5.getter(ROW);
const out = [], say = (s) => { out.push(s); console.log(s); };
say(`the folder's law ${FOLDER.digest}, edition ${FOLDER.edition}, module ${FOLDER.sha256.slice(0, 12)}${TRIAL ? `; ${TRIAL}` : ''}`);

// ---- a row's record from its unit's `kept` ------------------------------------------------------------------------
// the blocks of the read at a bath: the last `nb` of the last bath at T
function keptOf(j, T, nb) {
  const seg = j.kept.segments.filter((s) => s.T === T).at(-1), B = seg.blocks.slice(-nb), four = [0, 1, 2, 3];
  const of = (f) => mean(B.map(f)), by = (key) => four.map((q) => of((b) => b[key][q]));
  return { t: T, leap: of((b) => b.leap), K: of((b) => b.K), K_err: sem(parts(B.map((b) => b.K))),
    springs: by('k'), widths: by('a'), heats: by('heats'), still: by('still'), phi: of((b) => b.phi),
    own: of((b) => b.own), ratio: seg.ratio, blocks: B.length };
}
const rows = [];   // every row's record
const note = (unit, of, T, k, more = {}) => rows.push({ unit, of, T, ...k, ...more });

// ---- how much cooler than its bath the classical walk stands -----------------------------------------------------------
const warm = get('warm'), cool = (warm?.places ?? []).map((p) => [p.t, p.c, p.c_err]);
if (cool.length) say(`the classical walk's own temperature over its bath's: ${cool.map(([t, c]) => `${fx(t, 0)} K ${fx(c, 4)}`).join(', ')}`);

// ---- the melting --------------------------------------------------------------------------------------------------
const free = M5.melting(ROW, resolve(flag('--root', P5.ROOT)));
M5.lines(free).forEach((l) => say(l));
if (free.T !== null) {
  M5.write(ROW, free, FOLDER.scale);
  say(`the bar on the free energies: the error of the move at most 3 K, ${free.err <= 3.0 ? 'met' : 'MISSED'}`);
}

// ---- the row's reading, row5j.mjs's -------------------------------------------------------------------------------
process.argv.push('--row', ROW);
const R5 = await import('./row5e.mjs'), { quieter } = await import('./press5v.mjs');
const fronts = fs.readdirSync(ROW).map((f) => /^R6_([\d.]+)\.json$/.exec(f)?.[1]).filter(Boolean).map(Number);
const R = R5.reading((u) => (u === 'warm' ? null : u === 'melt' ? (free.T !== null ? JSON.parse(fs.readFileSync(join(ROW, 'melt.json'), 'utf8')) : null)
  : P5.atBath(get(u))), fronts);
for (const b of R.bars) say(`${b.part} ${b.ok ? 'met' : 'MISSED'}: ${b.what}. ${b.text}`);
const frontsMet = R.bars.some((b) => b.part === 'R7' && b.ok);
let melt = frontsMet ? [R.T_m.mean, R.T_m.err, 'the fronts'] : free.T !== null && free.err <= 3.0
  ? [free.T, Math.hypot(free.err, M5.CLASSICAL.err), 'the free energies'] : null;
// Where neither bar is met no other law's melting takes the place. A trial goes on with what the free energies say
if (!melt && !TRIAL) { say('R7 MISSED: neither the fronts nor the free energies meet their bar, and no sheet is formed'); process.exitCode = 1; }
if (!melt) melt = free.T !== null && free.T > 200 && free.T < 330 ? [free.T, 5.0, 'the free energies, their bar missed'] : [270.0, 5.0, 'the middle of the temperatures walked: a trial\'s'];
say(`R7, where the ice melts: ${fx(melt[0], 1)} ± ${fx(melt[1], 1)} K, by ${melt[2]}`);
// the classical walk's temperature over its bath's at t
const cooler = (t) => {
  if (!cool.length) return 1.0;
  const k = cool.findIndex((q) => t <= q[0]), [a, b] = k < 0 ? [cool.at(-1), cool.at(-1)] : [cool[Math.max(0, k - 1)], cool[k]];
  return (a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1])));
};

// ---- the boxes, the slabs, the ice --------------------------------------------------------------------------------
const W1 = [], W2 = [], missing = [];
let sha = null, mass = null;
for (const key of Object.keys(P.places)) {
  const j = get(`W1:${key}`);
  if (!j) { missing.push(`W1:${key}`); continue; }
  sha ??= j.kernel_sha256; mass ??= j.mass;
  for (const r of j.rows) {
    const k = keptOf(j, r.T, r.blocks.length), p = quieter(r);
    const e = (r.e.mean / j.n) - (3.0 * KB * (r.t - k.t)), bar = P.bars.filter(([from]) => Number(key) >= from)
      .map(([, mpa, part]) => mpa ?? part * Math.abs(p.mean)).at(-1);
    // a box's energy is over all its molecules, and those at the walls lack neighbours: at 300 K it stands 0.5 kJ/mol over
    // the columns', whose ends fall out. It goes into the record and not to the builder, as in law 7's classical pass
    W1.push({ T: k.t, rho: [r.rho.mean, r.rho.err], p: [p.mean, p.err] });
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
const loose = fs.existsSync(P5.fileOf(ROW, 'R1w')) ? JSON.parse(fs.readFileSync(P5.fileOf(ROW, 'R1w'), 'utf8')) : null;
if (loose) P5.mayWalk(FOLDER, { unit: 'R1w', digest: loose.digest, edition: loose.edition, scale: loose.scale });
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
const Brows = (get('B')?.rows ?? []).filter((q) => q.T <= 750);
if (!Brows.length) missing.push('B');
const B = Brows.map((q) => ({ T: q.T, B: PLANT === 'classical_B' ? q.classical : q.B }));
if (B.length) {
  const past = Brows.filter((q) => q.T >= 400 && q.B[1] > 0.02 * Math.abs(q.B[0]));
  say(`B, own widths: ${Brows.map((q) => `${q.T} K ${fx(q.B[0], 1)} ± ${fx(q.B[1], 1)}`).join(', ')} cm3/mol; the bar, 2% from 400 K on: `
    + `${past.length ? `MISSED at ${past.map((q) => q.T).join(' ')} K` : 'met'}`);
}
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
  if (worst > 3.0 && !TRIAL) process.exitCode = 1;
}

// ---- the flow's three conductivities, walks of this law with no spread ------------------------------------------------------
const WMK = 16.6054, gas = get('W3');
for (const [u, x] of [['R5', R.alpha_s], ['R4', R.alpha_l], ['W3', gas]]) if (!x) missing.push(u);
if (!cool.length) missing.push('warm');
const held = (a) => { const c = cooler(a.T); return [(a.kappa * WMK) / c, ((a.kappa * WMK) / c) * a.rel_err]; };
const flow = R.alpha_s && R.alpha_l && gas ? { kIce: held(R.alpha_s), kLiq: held(R.alpha_l),
  kVap: [gas.conduct.kappa / cooler(gas.conduct.t), gas.conduct.err / cooler(gas.conduct.t)], cIce: null, cLiq: null, cVap: null } : null;
if (flow) {
  const told = ([k, e]) => `${fx(k)} ± ${fx(e)} (${fx((100 * e) / k, 0)}%, ${e <= 0.1 * k ? 'its bar of 10% met' : 'its bar of 10% MISSED'})`;
  say(`the conductivities, W/m/K: ice ${told(flow.kIce)}, the liquid ${told(flow.kLiq)}, steam ${told(flow.kVap)}`);
}

// ---- the readings -------------------------------------------------------------------------------------------------
const under = (q) => q.T < melt[0];
const readings = { law: `the law ${FOLDER.digest} on the module ${(sha ?? '').slice(0, 12)}, the spread walk${TRIAL ? `, ${TRIAL}` : ''}`, T0: P.t0, mass,
  W1, B, R3: (R.el ?? []).map((q, i) => ({ T: q.t, rho: [R.rho[i].mean, R.rho[i].err], e: [q.mean, q.err] })), W2, R1,
  R2: (R.es ?? []).map((q) => ({ T: q.t, e: [q.mean, q.err] })).filter(under),
  W4: { share, rows: W4rows.filter(under) }, R7: [melt[0], melt[1]],
  flow, flow_from: 'the units R5, R4 and W3 of this pass: walks of this law with no spread',
  region: { Tmin: 200, Tmax: 750, pmax: 100, ...P.region }, melting_by: melt[2], edition: FOLDER.edition, digest: FOLDER.digest };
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
const hot = rows.filter((r) => r.heats.some((x, q) => Math.abs(x - r.T) > 1.0));
say(`the heats: ${rows.length - hot.length} of ${rows.length} rows hold every kind's mean heat within 1 K of the bath's`
  + `${hot.length ? `; past it: ${hot.map((r) => `${r.unit} ${r.T} K`).join(', ')}` : ''}`);
fs.writeFileSync(join(OUT, 'rows.json'), `${JSON.stringify(rows)}\n`);
fs.writeFileSync(join(OUT, 'rows.txt'), `${out.join('\n')}\n`);
if (missing.length) { console.log(`readings5e: no readings yet, none of ${missing.join(' ')}`); process.exit(2); }
// every value and every error is a number, or there are no readings. A trial's spans hold a block or two, which give no
// error, and a conductivity of the wrong sign: there a stand-in of its own takes the place, and is told
const gone = [];
const sound = (v, at) => {
  if (Array.isArray(v) && v.length === 2 && v.every((x) => x === null || typeof x === 'number') && v.some((x) => x !== null)) {
    const flow_ = at.startsWith('flow.');
    if (Number.isFinite(v[0]) && v[1] > 0 && Number.isFinite(v[1]) && !(flow_ && v[0] <= 0)) return v;
    gone.push(at);
    return flow_ && !(v[0] > 0) ? [1.0, 0.5] : [v[0], 0.02 * Math.abs(v[0])];
  }
  if (Array.isArray(v)) return v.map((x, i) => sound(x, `${at}${i}.`));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sound(x, `${at}${k}.`)]));
  if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`no number stands at ${at}`);
  return v;
};
const whole = sound(readings, '');
// a trial's block of 2 ps scatters by some 30 MPa, 0.5 kJ/mol and 3% of a density, and three blocks do not say so:
// its errors are held to these at the least, or no function passes by its places
if (TRIAL) for (const q of [...whole.W1, ...whole.W2, ...whole.R3]) for (const [k, least] of [['p', 30.0], ['e', 0.5], ['rho', 0.03], ['rhoL', 0.03]]) {
  if (q[k]) q[k][1] = Math.max(q[k][1], k.startsWith('rho') ? least * q[k][0] : least);
}
if (gone.length && !TRIAL) { console.log(`readings5e: no readings, no number stands at ${gone.join(' ')}`); process.exit(2); }
if (gone.length) console.log(`readings5e: the trial's spans give no error or no value at ${gone.length} places, and a stand-in stands there; no error stands under 30 MPa, 0.5 kJ/mol, 3% of a density`);
fs.writeFileSync(join(OUT, 'readings.json'), `${JSON.stringify(whole, null, 1)}\n`);
console.log(`readings5e: ${join(OUT, 'readings.json')}; the sheet: cargo run --release -p holon-kernel-ref --example `
  + `sheet5v -- ${join(OUT, 'readings.json')} --out ${OUT}`);
