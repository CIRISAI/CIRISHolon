// CROSS-RATE-1 host check on the converged solve: cross_form.mjs (9479cbb0..) with the levels of form_levels_conv.mjs (TURN-ONE-2's solver, c1bf1178); all else unchanged.
// CROSS-RATE-1 (conformance/unify/CROSS_RATE1_STAKE.md, sections 2 and 4): the computed part. The form's crossing per mode,
// by bisection in the read's strength t in [1/8, 7/8] to relative 1e-9, with the names recomputed at each t by amendment 1's
// rule (margin theta^2, theta the cell's median pair-1 angle); and G-VAR, P-VAR. No table of the kernel is read.
//   node cross_form.mjs cross <turns.txt> <out dir> [L=<box>] [carrier=1]    one file per box and turn: cross_L<L>_j<j>.txt
//   node cross_form.mjs var <out file>                                       G-VAR and P-VAR at box 21, turn 1/512, t = 1/2
// carrier=1: box 27 at RANK-RATIO-1's turns 21 2^j / (1024 x 27) (P-BOX-CARRIER), files cross_L27c_j<j>.txt.
// A row: `key theta1 theta2 D2 | X1 status t_x Gamma_x r_o(1/8) r_e(1/8) r_o(7/8) r_e(7/8) | X2 ...`, status B (bracketed) or U (not) or N (a name lost).
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { copies, mirrorModes, namedRate } from '../../six_spin/form_core.mjs';
import { levels } from './form_levels_conv.mjs';
const TOK = 54, TLO = 1 / 8, THI = 7 / 8;
const Gb = (t, L) => { const c = 1 - Math.sqrt(1 - t); return -Math.log((1 - 3 * c / L) ** 2 + 3 * t / (L * L)); };
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const LINES = [['X1', 'p1o', 'p2e'], ['X2', 'p2o', 'p2e']];
const crossAt = (L, key, eps, m, odd, even) => {
  // returns [status, t_x, Gamma_x, r_odd(1/8), r_even(1/8), r_odd(7/8), r_even(7/8)] (the end rates for P-BRACKET)
  const rr = (t) => { const lv = levels(L, TOK, key, eps, eps, t); return [namedRate(lv, odd, m), namedRate(lv, even, m)]; };
  const f = (t) => { const [a, b] = rr(t); return a === null || b === null ? null : a - b; };
  const [olo, elo] = rr(TLO), [ohi, ehi] = rr(THI); const ends = [olo, elo, ohi, ehi].map((x) => (x === null ? NaN : x));
  if (olo === null || elo === null || ohi === null || ehi === null) return ['N', NaN, NaN, ...ends];
  let lo = TLO, hi = THI, flo = olo - elo; const fhi = ohi - ehi;
  if (Math.sign(flo) === Math.sign(fhi)) return ['U', NaN, NaN, ...ends];
  for (let i = 0; i < 80 && hi - lo > 1e-9 * lo; i++) { const mid = 0.5 * (lo + hi), fm = f(mid); if (fm === null) return ['N', NaN, NaN, ...ends]; if (Math.sign(fm) === Math.sign(flo)) { lo = mid; flo = fm; } else { hi = mid; } }
  const tx = 0.5 * (lo + hi); return ['B', tx, Gb(tx, L), ...ends];
};
if (!isMainThread) {
  const { L, eps, m, keys } = workerData; const out = [];
  for (const key of keys) { const cp = copies(L, key, eps); const parts = LINES.map(([, o, e]) => crossAt(L, key, eps, m, o, e)); out.push(`${key} ${cp.theta1} ${cp.theta2} ${cp.D2} | ${parts.map((p) => p.join(' ')).join(' | ')}`); }
  parentPort.postMessage(out);
} else if (process.argv[2] === 'cross') {
  const turns = readFileSync(process.argv[3], 'utf8').split('\n').filter(Boolean).map((l) => l.split(' '));
  const OUTD = process.argv[4], onlyL = process.argv.find((a) => a.startsWith('L='))?.slice(2), carrier = process.argv.includes('carrier=1');
  const jobs = carrier ? [0, 1, 2].map((j) => [27, j, (21 * 2 ** j) / (1024 * 27), 'c']) : turns.filter((w) => !onlyL || w[0] === onlyL).map((w) => [Number(w[0]), Number(w[1]), Number(w[3]), '']);
  for (const [L, j, eps, sfx] of jobs) {
    const keys = mirrorModes(L), m = median(keys.map((k) => copies(L, k, eps).theta1)) ** 2;
    const half = [keys.filter((_, i) => i % 2 === 0), keys.filter((_, i) => i % 2 === 1)];
    const parts = await Promise.all(half.map((ks) => new Promise((res, rej) => { const w = new Worker(new URL(import.meta.url), { workerData: { L, eps, m, keys: ks } }); w.on('message', res); w.on('error', rej); })));
    const rows = parts.flat().sort((a, b) => Number(a.split(' ')[0]) - Number(b.split(' ')[0]));
    writeFileSync(`${OUTD}/cross_L${L}${sfx}_j${j}.txt`, rows.join('\n') + '\n');
    const col = (i) => rows.map((r) => r.split(' | ')[i].split(' '));
    const summ = LINES.map(([nm], q) => { const c = col(q + 1); const b = c.filter((x) => x[0] === 'B'); return `${nm} bracketed ${b.length} of ${rows.length} (lost names ${c.filter((x) => x[0] === 'N').length}), median Gamma_x ${median(b.map((x) => Number(x[2]))).toExponential(6)}`; });
    console.log(`cross box ${L}${sfx} j ${j} eps ${eps.toExponential(9)} margin ${m.toExponential(4)}: ${summ.join('; ')}`);
  }
  console.log('DONE cross');
} else if (process.argv[2] === 'var') {
  // G-VAR: the odd level (pair 1 odd) and the even level (pair 2 even) at box 21, t = 1/2, with spin vectors and levels from
  // different turns; P-VAR: the levels-change evaluation replaced by both changed
  const L = 21, e1 = 1 / 512, e0 = 1 / 1024, keys = mirrorModes(L), m = median(keys.map((k) => copies(L, k, e1).theta1)) ** 2;
  const rows = [];
  for (const key of keys) {
    const r = (es, el) => { const lv = levels(L, TOK, key, es, el, 0.5); return [namedRate(lv, 'p1o', m), namedRate(lv, 'p2e', m)]; };
    const base = r(e1, e1), spin = r(e0, e1), lev = r(e1, e0), both = r(e0, e0);
    rows.push({ key, base, spin, lev, both });
  }
  const ok = (x) => x.every((v) => v.every((y) => y !== null));
  const use = rows.filter((x) => ok([x.base, x.spin, x.lev, x.both]));
  const med = (f) => median(use.map(f));
  const oddSpin = med((x) => x.base[0] / x.spin[0]), oddLev = med((x) => x.base[0] / x.lev[0]), evenLev = med((x) => x.base[1] / x.lev[1]), evenSpin = med((x) => x.base[1] / x.spin[1]);
  const pOddLev = med((x) => x.base[0] / x.both[0]);
  const within = (x, w) => Math.abs(x / w - 1) <= 0.125;
  const green = within(oddSpin, 4) && within(oddLev, 1) && within(evenLev, 16);
  const conv = !(within(pOddLev, 1));
  const lines = [
    `G-VAR box 21, turn 1/512 against 1/1024, t = 1/2, ${use.length} of ${rows.length} modes with both names at all four evaluations:`,
    `  odd (pair 1 odd) when the spin vectors' turn halves: rate falls by ${oddSpin.toFixed(5)} (rule 4 within 0.125)`,
    `  odd when the levels' turn halves: ${oddLev.toFixed(5)} (rule 1 within 0.125)`,
    `  even (pair 2 even) when the levels' turn halves: ${evenLev.toFixed(5)} (rule 16 within 0.125); when the spin vectors' turn halves: ${evenSpin.toFixed(5)} (printed beside)`,
    `G-VAR ${green ? 'GREEN' : 'RED'}`,
    `P-VAR (the levels-change evaluation replaced by both changed): odd moves by ${pOddLev.toFixed(5)} where G-VAR asks 1 within 0.125: ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`,
  ];
  writeFileSync(process.argv[3], lines.join('\n') + '\n'); console.log(lines.join('\n')); console.log('DONE var');
}
