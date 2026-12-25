// E6: a planted contrast. The velocities of the molecules below the slab's mean height are multiplied by FACTOR at
// the start (the bath off); then E5's comparison. The price arm should leave the cold half coarse.
// usage: node e6_contrast.mjs RULE GUARD BUDGET FACTOR
import { fresh, fnv1, B, f64, pos, vel, mol, composites, meanZ, oxy, snapshot, restore, image, rms, MASS } from './lib.mjs';
import { makePricer, allocate } from './alloc2_lib.mjs';

const RULE = Number(process.argv[2] ?? 1), GUARD = Number(process.argv[3] ?? 0), BUDGET = Number(process.argv[4] ?? 216);
const FACTOR = Number(process.argv[5] ?? 0.5);
const READS = [1, 2, 4, 8, 16, 32, 64], H = 64;
const car = RULE === 3 ? 'rest' : 'object';
const ARMS = [
  ['one', 1, { kind: 'one' }],
  ['vel', 1, { kind: 'vel', carriage: car }],
  ['disp1', 1, { kind: 'disp', carriage: car, win: 1 }],
  ['g', 1, { kind: 'g' }],
];
function boot(W, P) {
  const s = fresh();
  s.X.m_boot(); s.X.m_init(1, fnv1);
  if (RULE) s.X.m_set_rule(RULE);
  if (GUARD > 0) s.X.m_set_guard(GUARD);
  s.X.m_set_bath(0, 300.0, 0.5);
  const L = s.X.m_side(), cz = meanZ(s), n = s.X.m_n();
  s.cold = new Set();
  for (let m = 0; m < n; m++) if (pos(s, 3 * m)[2] < cz) {
    s.cold.add(m);
    for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) { const o = B.V5 + 24 * (3 * m + k) + 8 * a; s.d.setFloat64(o, f64(s, o) * FACTOR, true); }
  }
  const c = P === 1 ? [0.5 * L, 0.5 * L, cz] : [0.25 * L, 0.75 * L, cz];
  s.X.m_set_focus(c[0], c[1], c[2]);
  s.focus = c; s.L = L; s.hist = [oxy(s)];
  for (let f = 0; f < W; f++) { s.X.m_frame(1); s.X.m_drain(); s.hist.unshift(oxy(s)); if (s.hist.length > 9) s.hist.pop(); }
  return s;
}
// the kinetic energy a molecule of the cooled set over that of the others
function coldOverWarm(s) {
  const n = s.X.m_n(); let c = 0, w = 0, nc = 0, nw = 0;
  for (let m = 0; m < n; m++) {
    let e = 0; for (let k = 0; k < 3; k++) { const v = vel(s, 3 * m + k); e += 0.5 * MASS[k] * (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); }
    if (s.cold.has(m)) { c += e; nc++; } else { w += e; nw++; }
  }
  return (c / nc) / (w / nw);
}
const KREADS = [0, 8, 16, 32, 64];
const starts = [];
for (const W of [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]) for (const P of [1, 2]) starts.push({ W, P });
const res = [];
for (const st of starts) {
  const s = boot(st.W, st.P), n = s.X.m_n();
  const T0 = snapshot(s), hist0 = s.hist.map((h) => h.slice()), o0 = oxy(s);
  const Sall = [...Array(n).keys()];
  const U = [];
  const cw = [coldOverWarm(s)];
  for (let h = 1; h <= H; h++) { s.X.m_frame(1); s.X.m_drain(); U[h] = oxy(s); if (KREADS.includes(h)) cw.push(coldOverWarm(s)); }
  const out = { uu: READS.map((h) => rms(U[h], o0, Sall)), T: s.X.m_temp(), cw, arms: {} };
  for (const [label, kindA, spec] of ARMS) {
    restore(s, T0); s.hist = hist0.map((h) => h.slice());
    const pricer = makePricer(spec); pricer.reset(s);
    allocate(s, kindA, pricer, BUDGET, !(RULE >= 2 && GUARD > 0));
    s.X.m_use_alloc();
    const r = { fu: [], coldCoarse: 0, coarse: 0 };
    for (let h = 1; h <= H; h++) {
      try { s.X.m_frame(1); s.X.m_drain(); } catch (e) { r.trap = h; break; }
      s.hist.unshift(oxy(s)); if (s.hist.length > 9) s.hist.pop();
      for (let m = 0; m < n; m++) if (mol(s, m).coarse) { r.coarse++; if (s.cold.has(m)) r.coldCoarse++; }
      if (READS.includes(h)) r.fu.push(rms(s.hist[0], U[h], Sall));
      allocate(s, kindA, pricer, BUDGET, !(RULE >= 2 && GUARD > 0));
    }
    r.trans = Number(s.X.m_transitions());
    out.arms[label] = r;
  }
  out.ncold = s.cold.size;
  res.push(out);
}
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : 0.5 * (b[b.length / 2 - 1] + b[b.length / 2]); };
console.log(`planted contrast: velocities of the ${res[0].ncold} molecules below the mean height times ${FACTOR}; rule ${RULE} guard ${GUARD} budget ${BUDGET}; ${starts.length} starts`);
console.log(`unframed uu over all, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => r.uu[i])).toFixed(3)}`).join(' ')}; temperature at the end of the unframed run ${med(res.map((r) => r.T)).toFixed(1)} K`);
console.log(`kinetic energy a molecule, the cooled set over the others, in the unframed run: at frames after the start ${KREADS.map((h, i) => `${h}:${med(res.map((r) => r.cw[i])).toFixed(3)}`).join(' ')} (median); at the starts of 3 and of 30 frames ${med(res.filter((r, i) => starts[i].W === 3).map((r) => r.cw[0])).toFixed(3)} and ${med(res.filter((r, i) => starts[i].W === 30).map((r) => r.cw[0])).toFixed(3)}; ${FACTOR * FACTOR} when planted`);
console.log(`read = 1: fu over all, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => r.arms.one.fu[i])).toFixed(3)}`).join(' ')}; cold share of its coarse molecules ${med(res.map((r) => r.arms.one.coldCoarse / r.arms.one.coarse)).toFixed(3)}`);
console.log(`fu(arm)/fu(read = 1) over all: median [starts below 1 of ${starts.length}] at frames ${READS.join(', ')}`);
for (const [label] of ARMS) {
  if (label === 'one') continue;
  const cols = READS.map((h, i) => { const q = res.map((r) => r.arms[label].fu[i] / r.arms.one.fu[i]); return `${med(q).toFixed(3)} [${String(q.filter((x) => x < 1).length).padStart(2)}]`; });
  console.log(`  ${label.padEnd(8)} ${cols.join('  ')}  cold share of coarse ${med(res.map((r) => r.arms[label].coldCoarse / r.arms[label].coarse)).toFixed(3)} trans ${med(res.map((r) => r.arms[label].trans))}`);
}
process.exit(0);
