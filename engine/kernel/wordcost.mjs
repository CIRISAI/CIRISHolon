// WORD-COST-1, -2 and -3 (conformance/unify/WORD_COST{1,2,3}_STAKE.md, frozen) on the WC kernel: every gate, every
// plant, the branch of each stake, and the shared COMPARE. Writes conformance/unify/word_cost/run.txt and run.json.
// usage: node wordcost.mjs [kernel_wc.wasm]
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { instantiate, WC, hex, rentRun, fallTo } from './wclib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '../../conformance/unify/word_cost');
mkdirSync(outDir, { recursive: true });
const LOG = [];
const log = (s = '') => { LOG.push(s); console.log(s); };
const J = {};

const mainPath = process.argv[2] ?? join(here, 'kernel_wc.wasm');
const K = (p) => new WC(instantiate(p));
const W = K(mainPath);
const held = JSON.parse(readFileSync(join(outDir, 'held_values.json'), 'utf8'));

// ---------------------------------------------------------------- plant kernels (copies of src/, one edit each)
function plantKernel(name, oldS, newS, within) {
  const dir = join(here, 'build', 'plant_' + name);
  const wasm = join(dir, 'kernel.wasm');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(here, 'src_wc'), join(dir, 'src'), { recursive: true });
  const p = join(dir, 'src', 'c0_words.wat');
  let s = readFileSync(p, 'utf8');
  const lo = within ? s.indexOf(within) : 0;
  const i = s.indexOf(oldS, lo);
  if (lo < 0 || i < 0) throw new Error('plant edit found nothing: ' + name);
  s = s.slice(0, i) + newS + s.slice(i + oldS.length);
  writeFileSync(p, s);
  execFileSync(join(here, 'build.sh'), [join(dir, 'src'), wasm], { stdio: 'pipe' });
  return wasm;
}
const plantPath = (name) => { const p = join(here, 'build', 'plant_' + name, 'kernel.wasm'); if (!existsSync(p)) throw new Error('missing ' + p + ' (run plantswc.mjs first)'); return p; };

// ---------------------------------------------------------------- the words
const OWN_PLACE = { 0: 0, 1: 0, 2: 5, 4: 10, 3: 10, 5: 5, 6: 0, 7: 0 };
const S3 = (1 << 0) | (1 << 5) | (1 << 10);
const maskA = Array.from({ length: 16 }, (_, i) => 1 << OWN_PLACE[i >> 1]);
const maskS = Array.from({ length: 16 }, () => S3);
// the host's corner map (bit j set when k_j = pi): proton u on 3, u on 5, d on 6; neutron u on 3, d on 5, d on 6
const setsOf = (comp) => {
  const cc = (c) => (comp ? 7 - c : c);
  return {
    p: [2 * cc(3) + 1, 2 * cc(5) + 1, 2 * cc(6) + 0].sort((a, b) => a - b),
    n: [2 * cc(3) + 1, 2 * cc(5) + 0, 2 * cc(6) + 0].sort((a, b) => a - b),
    all: Array.from({ length: 16 }, (_, i) => i),
  };
};
const bitsOf = (set) => set.reduce((b, i) => b | (1 << i), 0);
const GT = 0x1FB9000;
const gt = (w, idx) => w.dv().getFloat64(GT + 8 * idx, true);
// the sub-steps (SPEC_WC: frame f = s/5, axis order (f, f+1, f+2) as a b c b a, size 2 in the middle)
const SUB = Array.from({ length: 15 }, (_, s) => { const q = s % 5; return [(Math.floor(s / 5) + Math.min(q, 4 - q)) % 3, q === 2 ? 2 : 1]; });
// the carried g of corner c at sub-step s, from WC's table copy
const gCorner = (w, c, s) => { const [a, size] = SUB[s]; return gt(w, 32 + 2 * (size - 1) + ((c >> a) & 1)); };
// |n| from the carried table: axes a with g = 2 at a size-1 sub-step of axis a
const nFromTable = (w, c) => [0, 1, 2].filter((a) => SUB.some(([ax, size], s) => ax === a && size === 1 && gCorner(w, c, s) === 2)).length;

function wordMap(w, comp) {
  const sets = setsOf(comp);
  const q9 = (i) => 9 * (i & 1) + 3 * nFromTable(w, i >> 1) - 9; // 9 Q
  const sum = (set, f) => set.reduce((a, i) => a + f(i), 0);
  const r = {
    sumQ_all: sum(sets.all, q9), sumQ2_all: sum(sets.all, (i) => q9(i) ** 2),
    sumQ_p: sum(sets.p, q9), sumQ2_p: sum(sets.p, (i) => q9(i) ** 2),
    sumQ_n: sum(sets.n, q9), sumQ2_n: sum(sets.n, (i) => q9(i) ** 2),
  };
  // one |n| = 2 corner of each colour axis (the axis with no turn) in each of the proton's and neutron's sets
  const zeroAxis = (c) => [0, 1, 2].find((a) => ((c >> a) & 1) === 0);
  const colourOk = (set) => set.every((i) => nFromTable(w, i >> 1) === 2) && new Set(set.map((i) => zeroAxis(i >> 1))).size === 3;
  r.ok = r.sumQ_all === 0 && r.sumQ2_all === 432 && r.sumQ_p === 9 && r.sumQ2_p === 81 && r.sumQ_n === 0 && r.sumQ2_n === 54 && colourOk(sets.p) && colourOk(sets.n);
  return r;
}

// ---------------------------------------------------------------- upkeep runs (WORD-COST-1 runs A and S)
function upkeep(w, masks, { aPred = 0.01 } = {}) {
  w.setup(1, masks);
  const groups = Array.from({ length: 16 }, (_, i) => [i]);
  const H = {};
  const runs = rentRun(w, groups, {
    aPred,
    onHeld: () => {
      H.rent = Array.from({ length: 16 }, (_, i) => w.rent(i));
      H.rho = Array.from({ length: 16 }, (_, i) => w.rho1(i));
      H.meta = Array.from({ length: 16 }, (_, i) => w.dv().getInt32(0x1F30100 + 8 * i + 4, true));
      H.rentBits = H.rent.map(hex);
      H.set = {};
      for (const [k, set] of Object.entries(setsOf(false))) {
        const viaSet = w.x.wc_rent_set(bitsOf(set));
        let one = 0; for (const i of set) one += w.rent(i);
        H.set[k] = { viaSet, one, mean: viaSet / set.length };
      }
    },
  });
  return { runs, H };
}
const g4ok = (H) => [0, 1, 2, 3, 4, 5, 6, 7].every((c) => H.rentBits[2 * c] === H.rentBits[2 * c + 1]);
const g5ok = (H) => [0, 1].every((i) => Math.abs(H.rent[i]) < 1e-15 && Math.abs(H.rho[i] - 1) < 1e-14);
const g3ok = (runs) => { const paid = runs.map((r, i) => i).filter((i) => i > 1); return paid.every((i) => runs[i].h2 < 1e-12 && runs[i].h3 < 1e-10); };
const g7ok = (H, mean = false) => Object.values(H.set).every((s) => (mean ? s.mean : s.viaSet) === s.one);
const g8ok = (H, want) => H.meta.every((m, i) => m === want[i]);
const pct3 = (s) => Math.round(s * 1e5) / 1e3; // percent to three decimals
const spread = (v) => (Math.max(...v) - Math.min(...v)) / (v.reduce((a, b) => a + b, 0) / v.length);

// ---------------------------------------------------------------- G2 (all three stakes): RENT-CUT-1 on HALF16
log('=== G2, RENT-CUT-1 on the uncoupled limit (WC HALF16, mask {0}, this driver)');
W.setup(0, 1);
const [rc] = rentRun(W, [Array.from({ length: 4096 }, (_, i) => i)]);
const rcFrac = rc.rent / rc.rho_ss;
const G2 = Math.abs(rc.rho_ss - 0.113704892949) < 1e-12 && Math.abs(rcFrac - 0.07873) < 5e-6 && rc.h1 < 1e-12 && rc.h2 < 1e-12 && rc.h3 < 1e-10 && rc.h4 < 1e-12 && fallTo(rc, 0.5) === 41;
log(`rho_ss ${rc.rho_ss.toPrecision(13)}  rent/rho_ss ${rcFrac.toPrecision(8)}  H1 ${rc.h1.toExponential(2)} H2 ${rc.h2.toExponential(2)} H3 ${rc.h3.toExponential(2)} H4 ${rc.h4.toExponential(2)}  half ${fallTo(rc, 0.5)}  -> G2 ${G2 ? 'PASS' : 'FAIL'}`);

// ---------------------------------------------------------------- WORD-COST-1
log('\n=== WORD-COST-1: upkeep, runs A (own place) and S (shared read {0,5,10}), CORNERS, kernel');
const A = upkeep(W, maskA);
const S = upkeep(W, maskS);
const rA = A.H.rent, rS = S.H.rent;
const sets = setsOf(false);
const C = { p: S.H.set.p.viaSet, n: S.H.set.n.viaSet, all: S.H.set.all.viaSet };
const sumA = (set) => set.reduce((a, i) => a + rA[i], 0);
const X = { p: C.p - sumA(sets.p), n: C.n - sumA(sets.n), all: C.all - sumA(sets.all) };
const R1 = C.all / C.p, N1 = C.n / C.p;
const wm = wordMap(W, false);
const wc1G = {
  G1: 'see SPEC_WC outcome (WC_RESULTS.md)', G2,
  G3: g3ok(A.runs) && g3ok(S.runs), G4: g4ok(A.H) && g4ok(S.H), G5: g5ok(A.H) && g5ok(S.H), G6: wm.ok,
  G7: g7ok(A.H) && g7ok(S.H), G8: g8ok(A.H, maskA) && g8ok(S.H, maskS),
};
log('state c b |n| Q    r^A (own place)           r^S (shared)              rho_ss^S        H2^S      H3^S      half^S  held_reads r^S');
const Qof = (i) => (i & 1) + nFromTable(W, i >> 1) / 3 - 1;
for (let i = 0; i < 16; i++) {
  const c = i >> 1;
  const hr = held.corners_s[c][0];
  log(`${String(i).padStart(2)}   ${c} ${i & 1}  ${nFromTable(W, c)}  ${Qof(i).toFixed(3).padStart(6)}  ${rA[i].toExponential(15).padStart(23)}  ${rS[i].toExponential(15).padStart(23)}  ${S.runs[i].rho_ss.toFixed(12)}  ${S.runs[i].h2.toExponential(1)}  ${S.runs[i].h3.toExponential(1)}  ${String(fallTo(S.runs[i], 0.5)).padStart(5)}  ${hr.toExponential(15)}`);
}
const free = rS.map((r, i) => i).filter((i) => rS[i] < 1e-12);
const paid = rS.map((r, i) => i).filter((i) => !(rS[i] < 1e-12));
const sPaid = spread(paid.map((i) => rS[i]));
log(`C_p ${C.p.toExponential(15)}  C_n ${C.n.toExponential(15)}  C_16 ${C.all.toExponential(15)}`);
log(`R1 = C_16/C_p = ${R1.toFixed(4)} (${R1})   N1 = C_n/C_p = ${N1}   |R1 - 14/3| = ${Math.abs(R1 - 14 / 3).toFixed(4)}   R1 in run A = ${(sumA(sets.all) / sumA(sets.p)).toFixed(4)}`);
log(`cross terms X_p ${X.p.toExponential(4)}  X_n ${X.n.toExponential(4)}  X_16 ${X.all.toExponential(4)}  (per paid word in the proton: ${(X.p / 3).toExponential(3)}, ${(100 * X.p / sumA(sets.p)).toFixed(3)} %)`);
log(`free words: [${free.join(', ')}]   spread of the 14 paid words: ${pct3(sPaid).toFixed(3)} %`);
log(`gates: ${Object.entries(wc1G).map(([g, v]) => `${g} ${v === true ? 'PASS' : v === false ? 'FAIL' : v}`).join('; ')}`);
log(`word map (ninths): sum Q ${wm.sumQ_all}/9, sum Q^2 ${wm.sumQ2_all}/81, proton ${wm.sumQ_p}/9 and ${wm.sumQ2_p}/81, neutron ${wm.sumQ_n}/9 and ${wm.sumQ2_n}/81`);

// WORD-COST-1 plants
const wc1P = {};
wc1P['(i) complement map -> G6'] = !wordMap(W, true).ok;
{ const w4 = K(plantPath('WP4')); const s4 = upkeep(w4, maskS); const a4 = upkeep(w4, maskA); wc1P['(ii) b=1 width 2h (WP4) -> G4'] = !(g4ok(s4.H) && g4ok(a4.H)); }
{ const s3 = upkeep(W, maskS, { aPred: 0.011 }); wc1P['(iii) a_pred 0.011 -> G3'] = !g3ok(s3.runs); wc1P['(iii) worst H3'] = Math.max(...s3.runs.slice(2).map((r) => r.h3)).toExponential(2); }
wc1P['(iv) set cost as mean -> G7'] = !g7ok(S.H, true);
{ const m5 = maskS.slice(); m5[12] = 1; const s5 = upkeep(W, m5); wc1P['(v) state 12 at {0} in run S -> G8'] = !g8ok(s5.H, maskS); }
{ const w6 = K(plantPath('WP5')); const s6 = upkeep(w6, maskS); wc1P['(vi) half-offset corner table (WP5) -> G5'] = !g5ok(s6.H); wc1P['(vi) r_0'] = s6.H.rent[0].toExponential(3); }
log(`plants: ${Object.entries(wc1P).map(([k, v]) => `${k}: ${v === true ? 'RED (caught)' : v === false ? 'NOT CAUGHT' : v}`).join('; ')}`);
const wc1Plants = Object.entries(wc1P).filter(([k, v]) => typeof v === 'boolean').every(([k, v]) => v);
let B1;
const gatesWC1 = Object.entries(wc1G).filter(([k, v]) => typeof v === 'boolean').every(([k, v]) => v);
const eqSet = (a, b) => a.length === b.length && a.every((x, j) => x === b[j]);
if (!gatesWC1 || !wc1Plants) B1 = 'B0';
else if (eqSet(free, [1, 14]) && pct3(spread(paid.map((i) => rS[i] / Qof(i) ** 2))) <= 1.2) B1 = 'B1';
else if (free.length === 0 && pct3(spread(rS)) <= 1.2) B1 = 'B2';
else if (eqSet(free, [0, 1])) B1 = 'B3';
else B1 = 'B4';
log(`WORD-COST-1 branch: ${B1}`);
// u_1: R1 x max over paid states |r_kernel - r_instrument| / r (instrument: held_reads.rs, run S schedule)
const u1rel = Math.max(...paid.map((i) => Math.abs(rS[i] - held.corners_s[i >> 1][0]) / rS[i]));
const u1 = R1 * u1rel;
J.wc1 = { rA, rS, C, X, R1, N1, free, sPaid, gates: wc1G, plants: wc1P, branch: B1, u1, u1rel, rho_ss: S.runs.map((r) => r.rho_ss), half: S.runs.map((r) => fallTo(r, 0.5)) };

// ---------------------------------------------------------------- the moving mode (WORD-COST-2 and -3)
function moving(w, kind, mask, T, { stationaryPlant = false } = {}) {
  if (stationaryPlant) w.setup(kind, mask, { delta: 2 / T, h: 3 / T, a: 0.0, flags: 0, T: 1 });
  else w.setup(kind, mask, { flags: 1, T });
  for (let t = 0; t < T; t++) w.x.wc_beat(0);
  return w;
}
const within = (x, want, bar) => Number.isFinite(x) && Number.isFinite(bar) && Math.abs(x - want) <= bar;
const rich3 = (v) => v[0] / 3 - 2 * v[1] + 8 / 3 * v[2];
const rich2 = (v) => 2 * v[1] - v[0];
// P per state (CORNERS) or the lattice mean (HALF16) at place p, for each T of a ladder
const cache = new Map();
function Pvals(w, kind, p, T, opt = {}) {
  const key = `${w === W ? 'main' : 'x'}|${kind}|${p}|${T}|${opt.stationaryPlant ? 1 : 0}`;
  if (w === W && cache.has(key)) return cache.get(key);
  moving(w, kind, 1 << p, T, opt);
  const r = kind === 0 ? { mean: w.x.wc_rho(0, 4096) }
    : { st: Array.from({ length: 16 }, (_, i) => w.rho1(i)), O1: w.x.wc_rho_set(0x114), O2: w.x.wc_rho_set(0x1440), f: Array.from({ length: 16 }, (_, i) => w.f(i)) };
  if (w === W) cache.set(key, r);
  return r;
}
const D = (Pp, P0, T) => T * (Pp - P0);
function shareLadder(w, kind, sel, T0, places, opt = {}) {
  // sel(Pvals) -> number; returns per place {F3, F2, rem, D15_3, Dp3}
  const Ts = [T0, 2 * T0, 4 * T0];
  const Dt = (p) => Ts.map((T) => D(sel(Pvals(w, kind, p, T, opt)), sel(Pvals(w, kind, 0, T, opt)), T));
  const D15 = Dt(15);
  const out = {};
  for (const p of places) {
    const Dp = Dt(p);
    const F3 = rich3(Dp) / rich3(D15), F2 = rich2(Dp.slice(0, 2)) / rich2(D15.slice(0, 2));
    out[p] = { F3, F2, rem: Math.abs(F2 - F3), D15_3: rich3(D15), Dp3: rich3(Dp), Draw: Dp, D15raw: D15 };
  }
  return out;
}

// exact shares from the carried table
const cumC = (w, c, p) => { let s = 0; for (let j = 0; j < Math.min(p, 15); j++) s += gCorner(w, c, j); return s; };
const exactF = (w, c, p, firstFrame = false) => { const Phi = firstFrame ? cumC(w, c, 5) : cumC(w, c, 15); return cumC(w, c, p) / Phi; };
const PW = (c) => 15 - 5 * nFromTable(W, c); // the word's charge place

log('\n=== G3 (WORD-COST-2 and -3), the thirds lattice-wide (HALF16, moving mode, T = 256, 512, 1024, three-point)');
const L16 = shareLadder(W, 0, (P) => P.mean, 256, [5, 10]);
const G3 = Math.abs(L16[5].F3 - 0.333334) < 2e-6 && Math.abs(L16[10].F3 - 0.666666) < 2e-6;
log(`F(5) ${L16[5].F3.toFixed(9)}  F(10) ${L16[10].F3.toFixed(9)}  (two-point ${L16[5].F2.toFixed(6)}, ${L16[10].F2.toFixed(6)})  -> G3 ${G3 ? 'PASS' : 'FAIL'}`);

log('\n=== WORD-COST-2: each corner\'s own share (CORNERS b = 0 states, moving mode)');
let T0 = 256, ladder, deltaF;
const usedPlaces = (c) => [PW(c)];
const corners = [1, 2, 3, 4, 5, 6, 7];
for (;;) {
  ladder = {};
  for (const c of [0, ...corners]) ladder[c] = shareLadder(W, 1, (P) => P.st[2 * c], T0, [0, 5, 10, 15]);
  deltaF = Math.max(...corners.flatMap((c) => usedPlaces(c).map((p) => Math.abs(ladder[c][p].F3 - exactF(W, c, p)))));
  log(`ladder T = ${T0}, ${2 * T0}, ${4 * T0}: delta_F = ${deltaF.toExponential(3)}`);
  if (deltaF <= 1e-4 || 4 * T0 >= 65536) break;
  T0 *= 4;
}
const resolved = deltaF <= 1e-4;
const barF = (c, p) => Math.max(2e-6, 10 * ladder[c][p].rem);
log('c |n| p   F_c(p) measured   cum/Phi     |diff|      bar_F      D_c(15)');
let G4w2 = true;
for (const c of corners) for (const p of [0, 5, 10, 15]) {
  const L = ladder[c][p], ex = exactF(W, c, p), d = Math.abs(L.F3 - ex);
  if (!within(L.F3, ex, barF(c, p))) G4w2 = false;
  log(`${c} ${nFromTable(W, c)}  ${String(p).padStart(2)}  ${L.F3.toFixed(9).padStart(13)}  ${ex.toFixed(6).padStart(9)}  ${d.toExponential(2)}  ${barF(c, p).toExponential(2)}  ${L.D15_3.toExponential(4)}`);
}
const G5w2 = corners.every((c) => Math.abs(ladder[c][15].D15_3) > 1e-6) && [0, 5, 10, 15].every((p) => ladder[0][p].Draw.every((d) => Math.abs(d) < 1e-12)) && ladder[0][15].D15raw.every((d) => Math.abs(d) < 1e-12);
const g7m2 = (cs, p, want) => { const m = cs.reduce((a, c) => a + ladder[c][p].F3, 0) / 3; return { m, ok: within(m, want, Math.max(...cs.map((c) => barF(c, p)))) }; };
const G7w2a = g7m2([3, 5, 6], 5, 1 / 3), G7w2b = g7m2([1, 2, 4], 10, 2 / 3);
// the held squared charge, from the exact shares (read once G4 is green)
const Fx = (c) => (c === 0 ? 1 : exactF(W, c, PW(c)));
const Q2 = (i) => (i & 1) - Fx(i >> 1);
const S16 = Array.from({ length: 16 }, (_, i) => Q2(i) ** 2).reduce((a, b) => a + b, 0);
const S16noO = S16 - Q2(0) ** 2 - Q2(1) ** 2;
const placements = [6, 5, 3].map((dC) => { const others = [3, 5, 6].filter((c) => c !== dC); return [2 * others[0] + 1, 2 * others[1] + 1, 2 * dC]; });
const placementsN = [3, 5, 6].map((uC) => { const others = [3, 5, 6].filter((c) => c !== uC); return [2 * uC + 1, 2 * others[0], 2 * others[1]]; });
const Sset = (set) => set.reduce((a, i) => a + Q2(i) ** 2, 0);
const Sp = placements.map(Sset), Sn = placementsN.map(Sset);
const SpMean = Sp.reduce((a, b) => a + b) / 3, SnMean = Sn.reduce((a, b) => a + b) / 3;
const R2 = S16 / SpMean, N2 = SnMean / SpMean, u2 = 27.4 * deltaF;
log(`S_16 ${S16} (without the origin ${S16noO})  S_p by placement of the d (on 6, 5, 3): ${Sp.join(', ')}  mean ${SpMean}  S_n by placement of the u (on 3, 5, 6): ${Sn.join(', ')}  mean ${SnMean}`);
log(`R2 = ${R2} (${R2.toFixed(4)})  by placement ${Sp.map((s) => (S16 / s).toFixed(4)).join(', ')}  mean of ratios ${(Sp.map((s) => S16 / s).reduce((a, b) => a + b) / 3).toFixed(4)}  without the origin ${(S16noO / SpMean).toFixed(4)}  N2 = ${N2}  u_2 = 27.4 delta_F = ${u2.toExponential(3)}  ${resolved ? '' : 'UNRESOLVED at 65536'}`);
// the beat sector in motion (reported): T (P_(2c+1)(p) - P_(2c)(p)) / D_c(15), three-point
const bMotion = {};
for (const c of corners) for (const p of [0, 5, 10, 15]) {
  const Ts = [T0, 2 * T0, 4 * T0];
  const v = Ts.map((T) => { const P = Pvals(W, 1, p, T); return T * (P.st[2 * c + 1] - P.st[2 * c]); });
  bMotion[`${c},${p}`] = rich3(v) / ladder[c][15].D15_3;
}
log(`the beat sector in motion (reported): ${Object.entries(bMotion).map(([k, v]) => `${k}: ${v.toFixed(4)}`).join('  ')}`);
const wc2G = { G1: 'see SPEC_WC outcome', G2, G3, G4: G4w2, G5: G5w2, G6: wm.ok, G7: G7w2a.ok && G7w2b.ok };
log(`group means (G7): |n|=2 at 5: ${G7w2a.m.toFixed(9)}; |n|=1 at 10: ${G7w2b.m.toFixed(9)}`);
log(`gates: ${Object.entries(wc2G).map(([g, v]) => `${g} ${v === true ? 'PASS' : v === false ? 'FAIL' : v}`).join('; ')}`);
// WORD-COST-2 plants
const wc2P = {};
{ const L = shareLadder(W, 0, (P) => P.mean, 256, [6]); wc2P['(i) read before p+1 -> G3'] = !(Math.abs(L[6].F3 - 0.333334) < 2e-6); wc2P['(i) F'] = L[6].F3.toFixed(6); }
{
  const w2 = K(mainPath);
  const L = shareLadder(w2, 0, (P) => P.mean, 256, [5, 10], { stationaryPlant: true });
  const g3red = !(Math.abs(L[5].F3 - 0.333334) < 2e-6 && Math.abs(L[10].F3 - 0.666666) < 2e-6);
  const Lc = {}; for (const c of [0, ...corners]) Lc[c] = shareLadder(w2, 1, (P) => P.st[2 * c], 256, [0, 5, 10, 15], { stationaryPlant: true });
  const g5red = !(corners.every((c) => Math.abs(Lc[c][15].D15_3) > 1e-6) && [0, 5, 10, 15].every((p) => Lc[0][p].Draw.every((d) => Math.abs(d) < 1e-12)));
  wc2P['(ii) history held still -> G3'] = g3red; wc2P['(ii) history held still -> G5'] = g5red;
  wc2P['(ii) F(5)'] = L[5].F3.toExponential(4);
}
wc2P['(iii) two-point as three-point -> G3'] = !(Math.abs(L16[5].F2 - 0.333334) < 2e-6);
wc2P['(iv) Phi over the first frame -> G4'] = !corners.every((c) => [0, 5, 10, 15].every((p) => within(ladder[c][p].F3, exactF(W, c, p, true), barF(c, p))));
wc2P['(v) complement map -> G6'] = !wordMap(W, true).ok;
{
  const w10 = K(plantPath('WP10'));
  const Lc = {}; for (const c of corners) Lc[c] = shareLadder(w10, 1, (P) => P.st[2 * c], 256, [5]);
  wc2P['(vi) WP10 -> G4'] = !corners.every((c) => within(Lc[c][5].F3, exactF(W, c, 5), Math.max(2e-6, 10 * Lc[c][5].rem)));
}
log(`plants: ${Object.entries(wc2P).map(([k, v]) => `${k}: ${v === true ? 'RED (caught)' : v === false ? 'NOT CAUGHT' : v}`).join('; ')}`);
const gatesWC2 = Object.entries(wc2G).filter(([k, v]) => typeof v === 'boolean').every(([k, v]) => v);
const plantsWC2 = Object.entries(wc2P).filter(([k, v]) => typeof v === 'boolean').every(([k, v]) => v);
let B2;
const thirdsPerWord = corners.every((c) => within(ladder[c][PW(c)].F3, 1 - nFromTable(W, c) / 3, barF(c, PW(c))));
if (!gatesWC2 || !plantsWC2) B2 = 'B0';
else if (thirdsPerWord && Math.abs(R2 - 16 / 3) <= u2) B2 = 'B1';
else if (Math.abs(R2 - 16 / 3) <= u2 + 0.064) B2 = 'B2';
else B2 = 'B3';
log(`WORD-COST-2 branch: ${B2}${resolved ? '' : ' (UNRESOLVED)'}`);
J.wc2 = { T0, deltaF, R2, N2, u2, S16, S16noO, Sp, Sn, gates: wc2G, plants: wc2P, branch: B2, bMotion };

// ---------------------------------------------------------------- WORD-COST-3
log('\n=== WORD-COST-3 (a): each closed set read as one group');
const sig = (c) => ((c >> 2) & 1) | ((c & 1) << 1) | (((c >> 1) & 1) << 2); // (k1,k2,k3) -> (k3,k1,k2)
const swap = (c) => ((c >> 1) & 1) | ((c & 1) << 1) | (c & 4);
const orbitsOf = (f) => { const seen = new Set(), orbs = []; for (let c = 0; c < 8; c++) { if (seen.has(c)) continue; const o = [c]; seen.add(c); let x = f(c); while (!seen.has(x)) { o.push(x); seen.add(x); x = f(x); } orbs.push(o.sort((a, b) => a - b)); } return orbs; };
const orbitOk = (f) => { const o = orbitsOf(f).map((x) => x.join(',')).sort(); const want = ['0', '1,2,4', '3,5,6', '7'].sort(); const cube = [0, 1, 2, 3, 4, 5, 6, 7].every((c) => f(f(f(c))) === c); const gs = [0, 1, 2, 3, 4, 5, 6, 7].every((c) => Array.from({ length: 15 }, (_, s) => gCorner(W, f(c), s) === gCorner(W, c, (s + 10) % 15)).every(Boolean)); return cube && gs && JSON.stringify(o) === JSON.stringify(want); };
const G4w3 = orbitOk(sig);
let T0O = 256, LO1, LO2, deltaO;
for (;;) {
  LO2 = shareLadder(W, 1, (P) => P.O2, T0O, [0, 5, 10, 15]);
  LO1 = shareLadder(W, 1, (P) => P.O1, T0O, [0, 5, 10, 15]);
  deltaO = Math.max(Math.abs(LO2[5].F3 - 1 / 3), Math.abs(LO1[10].F3 - 2 / 3));
  log(`ladder T = ${T0O}, ${2 * T0O}, ${4 * T0O}: F_O2(5) ${LO2[5].F3.toFixed(9)}  F_O1(10) ${LO1[10].F3.toFixed(9)}  delta_O ${deltaO.toExponential(3)}`);
  if (deltaO <= 1e-4 || 4 * T0O >= 65536) break;
  T0O *= 4;
}
const barO2 = Math.max(2e-6, 10 * LO2[5].rem), barO1 = Math.max(2e-6, 10 * LO1[10].rem);
const G5w3 = within(LO2[5].F3, 1 / 3, barO2) && within(LO1[10].F3, 2 / 3, barO1);
// G6: D_O(p) from the set equals the sum of members' D_c(p) one by one, T = 256
let G6w3 = true, g6worst = 0;
for (const [bits, cs] of [[0x114, [1, 2, 4]], [0x1440, [3, 5, 6]]]) for (const p of [0, 5, 10, 15]) {
  const T = 256; const Pp = Pvals(W, 1, p, T), P0 = Pvals(W, 1, 0, T);
  const key = bits === 0x114 ? 'O1' : 'O2';
  const dSet = D(Pp[key], P0[key], T);
  const dSum = cs.reduce((a, c) => a + D(Pp.st[2 * c], P0.st[2 * c], T), 0);
  const rel = dSum === 0 ? Math.abs(dSet) : Math.abs(dSet - dSum) / Math.abs(dSum);
  g6worst = Math.max(g6worst, rel);
  if (!(dSum === 0 ? dSet === 0 : rel <= 1e-13)) G6w3 = false;
}
const G8w3 = within(ladder[7][0].F3, 0, Math.max(2e-6, 10 * ladder[7][0].rem)) && [0, 5, 10, 15].every((p) => ladder[0][p].Draw.every((d) => Math.abs(d) < 1e-12));
// R_A from the exact orbit shares (1/3, 2/3), the origin at F = 1
const FO = (c) => (c === 0 ? 1 : c === 7 ? 0 : nFromTable(W, c) === 1 ? 2 / 3 : 1 / 3);
const QA = (i) => (i & 1) - FO(i >> 1);
const Gset = (set) => set.reduce((a, i) => a + QA(i) ** 2, 0);
const G16 = Gset(sets.all), Gp = Gset(sets.p), Gn = Gset(sets.n);
const RA = G16 / Gp, NA = Gn / Gp;
const uG = (set) => set.reduce((a, i) => a + 2 * Math.abs(QA(i)) * ((i >> 1) === 0 || (i >> 1) === 7 ? 0 : deltaO), 0);
const uA = RA * (uG(sets.all) / G16 + uG(sets.p) / Gp);
log(`G_p ${Gp}  G_n ${Gn}  G_16 ${G16}  R_A ${RA} (${RA.toFixed(4)})  N_A ${NA}  u_A ${uA.toExponential(3)}  G6 worst relative ${g6worst.toExponential(2)}`);
const lineA = (() => { if (!(G5w3)) return null; return Math.abs(RA - 16 / 3) <= uA ? 'A1' : 'A2'; })();

log('\n=== WORD-COST-3 (b) and (c): the group-held upkeep, counted per word');
const H = C; // G7: a group's rent is the sum of its members' (wc_rent_set at held beat 4000, run S)
const Hsum_rr = (set) => set.reduce((a, i) => a + S.H.rent[i] / S.runs[i].rho_ss, 0);
const Fr = { one: 1, p: 3, n: 3, all: 16 }, Msum = { one: 2, p: 6, n: 6, all: 24 };
const Hrows = { one: rA[12], p: H.p, n: H.n, all: H.all };
const perWord = Object.fromEntries(Object.entries(Hrows).map(([k, v]) => [k, v / Fr[k]]));
const sC = spread(Object.values(perWord));
log(`rows (H_X, Fr, H_X/Fr, paper 5's sum m, sum rent/rho_ss):`);
for (const k of ['one', 'p', 'n', 'all']) log(`  ${k.padEnd(4)} ${Hrows[k].toExponential(10)}  ${String(Fr[k]).padStart(2)}  ${perWord[k].toExponential(6)}  ${Msum[k]}  ${k === 'one' ? (rA[12] / A.runs[12].rho_ss).toExponential(6) : Hsum_rr(k === 'p' ? sets.p : k === 'n' ? sets.n : sets.all).toExponential(6)}`);
log(`spread of H_X/Fr over the four rows: ${pct3(sC).toFixed(3)} %   H_16/H_p ${(H.all / H.p).toFixed(4)}  H_n/H_p ${H.n / H.p}`);
// G11: the origin, and the approach on AXIS32
const axisRows = {};
for (const [name, m] of [['p0', 1], ['s', S3]]) {
  W.setup(2, m);
  const runs = rentRun(W, Array.from({ length: 12 }, (_, i) => [i]));
  axisRows[name] = runs.map((r, i) => ({ a: Math.floor(i / 4), m: i % 4 + 1, rent: r.abs_rent, rho: r.rho_ss }));
}
const thetaAx = (m) => { let s = 0; for (let j = 0; j < 15; j++) { const [a, size] = SUB[j]; if (a === 0) s += gt(W, 36 + 5 * (size - 1) + m); } return 0.02 * s; };
for (const name of ['p0', 's']) log(`AXIS32 ${name}: ` + axisRows[name].map((r) => `a${r.a} m${r.m} r=${r.rent.toExponential(4)} rho=${r.rho.toFixed(6)}`).join('  '));
log(`turn per beat theta(m), axis 0: ${[1, 2, 3, 4].map((m) => thetaAx(m).toExponential(4)).join(', ')}; ratios r(m)/r(1) (s): ${[0, 1, 2].map((a) => [1, 2, 3, 4].map((m) => (axisRows.s[4 * a + m - 1].rent / axisRows.s[4 * a].rent).toFixed(3)).join('/')).join('  ')}`);
const falling = (rows) => [0, 1, 2].every((a) => { const r = rows.slice(4 * a, 4 * a + 4).map((x) => x.rent); return r[0] < r[1] && r[1] < r[2] && r[2] < r[3]; });
const G11i = g5ok(A.H) && g5ok(S.H);
const G11ii_s = falling(axisRows.s), G11ii_p0 = falling(axisRows.p0);
// G10: the cover from the sigma orbit
const orb = orbitsOf(sig);
const startFrame = (c) => { const o = orb.find((x) => x.includes(c)); if (o.length === 1) return null; let x = o[0], j = 0; while (x !== c) { x = sig(x); j++; } return j; };
const coverOf = (set) => set.map((i) => startFrame(i >> 1));
const frCount = (set, loneAs = 1) => set.reduce((a, i) => a + (startFrame(i >> 1) === null ? loneAs : 1), 0);
const G10 = new Set(coverOf(sets.p)).size === 3 && eqSet([...coverOf(sets.p)].sort(), [0, 1, 2]) && eqSet([...coverOf(sets.n)].sort(), [0, 1, 2]) && frCount(sets.all) === 16 && [0, 1, 2].every((f) => sets.all.filter((i) => startFrame(i >> 1) === f).length === 4);
const wc3G = { G1: 'see SPEC_WC outcome', G2, G3, G4: G4w3, G5: G5w3, G6: G6w3, G7: wc1G.G7, G8: G8w3, G9: wm.ok, G10, 'G11 (i)': G11i, 'G11 (ii) reported, falling {0,5,10}': G11ii_s, 'G11 (ii) reported, falling {0}': G11ii_p0 };
log(`gates: ${Object.entries(wc3G).map(([g, v]) => `${g} ${v === true ? 'PASS' : v === false ? 'FAIL' : v}`).join('; ')}`);
// WORD-COST-3 plants
const wc3P = {};
{ const L = shareLadder(W, 1, (P) => P.st[12], T0O, [5]); wc3P['(i) one member alone -> G5'] = !within(L[5].F3, 1 / 3, Math.max(2e-6, 10 * L[5].rem)); wc3P['(i) F'] = L[5].F3.toFixed(6); }
wc3P['(ii) swap for the cycle -> G4'] = !orbitOk(swap);
{ const T = 256; let red = false; for (const p of [5, 10]) { const Pp = Pvals(W, 1, p, T), P0 = Pvals(W, 1, 0, T); const dSet = D(Pp.O2, P0.O2, T); const ds = [3, 5, 6].map((c) => D(Pp.st[2 * c], P0.st[2 * c], T)); const wsum = (ds[0] + ds[1] + 2 * ds[2]) * 3 / 4; if (Math.abs(dSet - wsum) > 1e-13 * Math.abs(wsum)) red = true; } wc3P['(iii) weighted 1,1,2 -> G6'] = red; }
wc3P['(iv) hold as mean RENT -> G7'] = !g7ok(S.H, true);
{ const w2 = K(mainPath); const L = shareLadder(w2, 1, (P) => P.O2, 256, [5], { stationaryPlant: true }); const L16s = shareLadder(w2, 0, (P) => P.mean, 256, [5, 10], { stationaryPlant: true }); wc3P['(v) history held still -> G3'] = !(Math.abs(L16s[5].F3 - 0.333334) < 2e-6); wc3P['(v) history held still -> G5'] = !within(L[5].F3, 1 / 3, Math.max(2e-6, 10 * L[5].rem)); wc3P['(v) F_O2(5), rem'] = `${L[5].F3}, ${L[5].rem}`; }
wc3P['(vi) complement map -> G9'] = !wordMap(W, true).ok;
{ const frPlant = orb.filter((o) => o.some((c) => sets.p.map((i) => i >> 1).includes(c))).length; wc3P['(vii) a group counted as one frame -> G10'] = frPlant !== new Set(coverOf(sets.p)).size; wc3P['(vii) Fr(p)'] = frPlant; }
wc3P['(viii) lone corner as three frames -> G10'] = frCount(sets.all, 3) !== 16;
{ const w9 = K(plantKernel('WC3_ix', '(i32.shr_u (i32.shr_u (local.get $i) (i32.const 1)) (local.get $a))', '(i32.shr_u (select (i32.const 1) (i32.shr_u (local.get $i) (i32.const 1)) (i32.lt_u (local.get $i) (i32.const 2))) (local.get $a))', '(func $wc_g')); const s9 = upkeep(w9, maskS); wc3P['(ix) a turn at the origin -> G11 (i)'] = !g5ok(s9.H); wc3P['(ix) r_0'] = s9.H.rent[0].toExponential(3); }
{ const w10 = K(plantKernel('WC3_x', '(i32.add (i32.rem_u (local.get $i) (i32.const 4)) (i32.const 1))', '(i32.sub (i32.const 4) (i32.rem_u (local.get $i) (i32.const 4)))', '(func $wc_g')); w10.setup(2, S3); const runs = rentRun(w10, Array.from({ length: 12 }, (_, i) => [i])); const rows = runs.map((r, i) => ({ rent: r.abs_rent })); wc3P['(x) AXIS32 m reversed -> G11 (ii)'] = !falling(rows); }
log(`plants: ${Object.entries(wc3P).map(([k, v]) => `${k}: ${v === true ? 'RED (caught)' : v === false ? 'NOT CAUGHT' : v}`).join('; ')}`);
const gatesWC3 = Object.entries(wc3G).filter(([k, v]) => typeof v === 'boolean' && !k.startsWith('G11 (ii)')).every(([k, v]) => v);
const plantsWC3 = Object.entries(wc3P).filter(([k, v]) => typeof v === 'boolean').every(([k, v]) => v);
const A3 = !gatesWC3 || !plantsWC3 ? 'A0' : lineA;
const Bl = !gatesWC3 || !plantsWC3 ? 'B0' : B1;
let Cl;
if (!gatesWC3 || !plantsWC3 || !G10 || !G11i) Cl = 'C0';
else if (pct3(sC) <= 1.2) Cl = 'C1';
else if (eqSet(free, [0, 1]) && G11i && G11ii_s) Cl = 'C2';
else Cl = 'C3';
log(`WORD-COST-3 lines: A ${A3}; B ${Bl}; C ${Cl}`);
J.wc3 = { RA, NA, uA, deltaO, T0O, Gp, Gn, G16, H, perWord, sC, axisRows, gates: wc3G, plants: wc3P, lines: { A: A3, B: Bl, C: Cl } };

// ---------------------------------------------------------------- COMPARE
log('\n=== COMPARE');
const F3R = Cl === 'C1' ? 16 / 3 : H.all / H.p, F3N = Cl === 'C1' ? 1 : H.n / H.p;
const rows = [
  ['U1', R1, N1, u1], ['Q2', R2, N2, u2], ['Q3', RA, NA, uA], ['U3', H.all / H.p, H.n / H.p, u1], ['F3', F3R, F3N, u1],
];
const cmp = rows.map(([id, R, N, u]) => { const z = (R - 5.364) / Math.sqrt(0.065 ** 2 + u ** 2); return { id, R, N, u, z, ratioOk: Math.abs(z) <= 2, nDist: Math.abs(N - 1.0014), neutronOk: Math.abs(N - 1.0014) < 1 / 6 }; });
for (const r of cmp) log(`${r.id}  R ${r.R.toFixed(4)}  u ${r.u.toExponential(2)}  z ${r.z.toFixed(2)}  ratio ${r.ratioOk ? 'consistent' : 'not consistent'}  N ${r.N.toFixed(4)}  |N - 1.0014| ${r.nDist.toFixed(4)}  neutron ${r.neutronOk ? 'consistent' : 'not consistent'}`);
// one observable counted once: U1, U3 and F3 (when F3 = U3) are one reading
const groupsCMP = [['U1', 'U3', ...(Cl === 'C1' ? [] : ['F3'])], ['Q2'], ['Q3'], ...(Cl === 'C1' ? [['F3']] : [])];
const read = groupsCMP.map((g) => ({ ids: g, ratio: g.some((id) => cmp.find((r) => r.id === id).ratioOk), neutron: g.some((id) => cmp.find((r) => r.id === id).neutronOk) }));
let outcome;
if (read.some((r) => r.ratio && r.neutron)) outcome = 'CMP-FULL';
else if (read.some((r) => r.ratio) && read.some((r) => r.neutron)) outcome = 'CMP-SPLIT';
else if (read.some((r) => r.ratio)) outcome = 'CMP-RATIO';
else if (read.some((r) => r.neutron)) outcome = 'CMP-NEUTRON';
else outcome = 'CMP-NEITHER';
log(`readings (one observable counted once): ${read.map((r) => `[${r.ids.join('=')}: ratio ${r.ratio ? 'yes' : 'no'}, neutron ${r.neutron ? 'yes' : 'no'}]`).join(' ')}`);
log(`COMPARE outcome: ${outcome}`);
J.compare = { rows: cmp, read, outcome };
writeFileSync(join(outDir, 'run.txt'), LOG.join('\n') + '\n');
writeFileSync(join(outDir, 'run.json'), JSON.stringify(J, (k, v) => (typeof v === 'number' && !Number.isFinite(v) ? String(v) : v), 1));
