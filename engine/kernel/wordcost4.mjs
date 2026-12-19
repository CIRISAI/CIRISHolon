// WORD-COST-4 (conformance/unify/WORD_COST4_STAKE.md) on the WC kernel, carrier 0 (HALF16): the eight parts of the zone,
// every word held over its corner's part. Gates G2 to G12, the plants, lines A to D and COMPARE-4, and the reports of section 7.
// usage: node wordcost4.mjs [kernel.wasm] --referee <word_cost4_held binary> [--point delta h a] [--plants] [--out dir]
//   --point runs the same code at another point; the gates that quote the record's own numbers (G2, G7) are then
//   printed and not judged, and no line of the stake is read.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { instantiate, WC, rentRun, fallTo } from './wclib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const optAt = (k) => argv.indexOf(k);
const mainPath = argv[0] && !argv[0].startsWith('--') ? argv[0] : join(here, 'kernel.wasm');
const refBin = optAt('--referee') >= 0 ? argv[optAt('--referee') + 1] : null;
const pointArg = optAt('--point') >= 0 ? argv.slice(optAt('--point') + 1, optAt('--point') + 4) : ['0.02', '0.02', '0.01'];
const PT = { delta: Number(pointArg[0]), h: Number(pointArg[1]), a: Number(pointArg[2]) };
const staked = PT.delta === 0.02 && PT.h === 0.02 && PT.a === 0.01;
const doPlants = argv.includes('--plants') || staked; // the staked invocation runs every plant
const outDir = optAt('--out') >= 0 ? argv[optAt('--out') + 1] : join(here, '../../conformance/unify/word_cost4');
const LOG = [];
const log = (s = '') => { LOG.push(s); console.log(s); };
const J = { point: PT, staked };
const W = new WC(instantiate(mainPath));

// ---------------------------------------------------------------- the parts
const NS = 4096;
const S3 = (1 << 0) | (1 << 5) | (1 << 10);
const OWN_PLACE = { 0: 0, 1: 0, 2: 5, 4: 10, 3: 10, 5: 5, 6: 0, 7: 0 };
const mOf = (i) => [i & 15, (i >> 4) & 15, (i >> 8) & 15];
const partByM = (i, lo = 4, hi = 11) => mOf(i).reduce((c, m, j) => c | ((m >= lo && m <= hi ? 1 : 0) << j), 0);
const GT = 0x1FB9000;
const gt = (idx) => W.dv().getFloat64(GT + 8 * idx, true);
// from the carried table: bit j set when g > 1 at a size-1 sub-step of axis j (HALF16's g of size 1 at mode m is entry m)
const partByG = (i) => mOf(i).reduce((c, m, j) => c | ((gt(m) > 1 ? 1 : 0) << j), 0);
const partsFrom = (f) => { const p = Array.from({ length: 8 }, () => []); for (let i = 0; i < NS; i++) p[f(i)].push(i); return p; };
const PARTS = partsFrom((i) => partByM(i));
const TIP = Array.from({ length: NS }, (_, i) => i).filter((i) => mOf(i).every((m) => m === 0 || m === 15));

const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const pct3 = (s) => (Math.round(s * 1e5) / 1e3).toFixed(3);
const spread = (v) => (Math.max(...v) - Math.min(...v)) / (v.reduce((a, b) => a + b, 0) / v.length);
const setup = (kind, mask, pt = PT) => W.setup(kind, mask, { delta: pt.delta, h: pt.h, a: pt.a });

// held values only: 4,000 held beats, then every state's rent and the whole carrier's by the kernel's own sum
function held(mask, pt = PT, parts = PARTS) {
  setup(0, mask, pt);
  for (let b = 0; b < 4000; b++) W.x.wc_beat(1);
  const rent = Array.from({ length: NS }, (_, i) => W.rent(i));
  const whole = W.x.wc_rent(0, NS) / NS;
  const masks = Array.from({ length: NS }, (_, i) => W.dv().getInt32(0x1F30100 + 8 * i + 4, true));
  const r = parts.map((g) => { let s = 0; for (const i of g) s += rent[i]; return s / g.length; });
  const rho = parts.map((g) => { let s = 0; for (const i of g) s += W.rho1(i); return s / g.length; });
  return { rent, whole, r, rho, masks };
}
const ratios = (r) => {
  const Cp = r[3] + r[5] + r[6];
  const C16 = 2 * r.reduce((a, b) => a + b, 0);
  const Cn = r[3] + r[5] + r[6]; // the neutron: u on 3, d on 5, d on 6
  return { Cp, Cn, C16, R: C16 / Cp, N: Cn / Cp, x: r[0] / (Cp / 3), s: spread(r) };
};
const showParts = (name, h) => {
  if (!staked) { log(`${name}: rents and ratios hidden off the staked point`); return ratios(h.r); }
  log(`${name}: part  r_c                      rho_ss`);
  h.r.forEach((v, c) => log(`${name}:  ${c}    ${v.toExponential(15)}   ${h.rho[c].toPrecision(10)}`));
  const q = ratios(h.r);
  log(`${name}: C_p ${q.Cp.toExponential(12)}  C_16 ${q.C16.toExponential(12)}  R ${q.R.toFixed(4)}  x ${pct3(q.x)} %  spread ${pct3(q.s)} %` +
    `  orbit {1,2,4} ${spread([h.r[1], h.r[2], h.r[4]]).toExponential(2)}  orbit {3,5,6} ${spread([h.r[3], h.r[5], h.r[6]]).toExponential(2)}`);
  return q;
};
const referee = (pt, ls) => JSON.parse(execFileSync(refBin, [String(pt.delta), String(pt.h), String(pt.a), ...ls.map(String)], { encoding: 'utf8', maxBuffer: 1 << 24 }));

const gates = {};
const gate = (name, ok, text) => { gates[name] = ok; log(`${name} ${ok === null ? 'not judged off the staked point' : ok ? 'PASS' : 'FAIL'}: ${text}`); };
log(`# WORD-COST-4 on ${mainPath}; point delta ${PT.delta} h ${PT.h} a ${PT.a}${staked ? ' (the staked point)' : ' (NOT the staked point: no line is read)'}`);

// ---------------------------------------------------------------- G2: RENT-CUT-1 on the carrier
function g2(mask) {
  setup(0, mask);
  const [rc] = rentRun(W, [Array.from({ length: NS }, (_, i) => i)], { a: PT.a, aPred: PT.a });
  const frac = rc.rent / rc.rho_ss;
  const ok = Math.abs(rc.rho_ss - 0.113704892949) < 1e-12 && Math.abs(frac - 0.07873) < 5e-6 && rc.h1 < 1e-12 && rc.h2 < 1e-12 && rc.h3 < 1e-10 && rc.h4 < 1e-12 && fallTo(rc, 0.5) === 41;
  return { ok, rho_ss: rc.rho_ss, frac, text: `rho_ss ${rc.rho_ss.toPrecision(13)} rent/rho_ss ${frac.toPrecision(8)} H1 ${rc.h1.toExponential(2)} H2 ${rc.h2.toExponential(2)} H3 ${rc.h3.toExponential(2)} H4 ${rc.h4.toExponential(2)} half ${fallTo(rc, 0.5)}` };
}
const G2run = g2(1);
gate('G2', staked ? G2run.ok : null, G2run.text);

// ---------------------------------------------------------------- G3, G4: the parts
const exact = PARTS.every((g) => g.length === 512) && PARTS.reduce((a, g) => a + g.length, 0) === NS;
setup(0, S3);
let g4bad = 0; for (let i = 0; i < NS; i++) if (partByG(i) !== partByM(i)) g4bad++;
gate('G4', g4bad === 0, `the part from the carried g table against the part from m: ${g4bad} of ${NS} states differ`);

// ---------------------------------------------------------------- run P, with the books per part (G5)
setup(0, S3);
let P = null;
const runsP = rentRun(W, PARTS, {
  a: PT.a, aPred: PT.a,
  onHeld: () => {
    const rent = Array.from({ length: NS }, (_, i) => W.rent(i));
    P = { rent, whole: W.x.wc_rent(0, NS) / NS, r: null, rho: null, rhoAll: W.x.wc_rho(0, NS), rho1: Array.from({ length: NS }, (_, i) => W.rho1(i)),
      masks: Array.from({ length: NS }, (_, i) => W.dv().getInt32(0x1F30100 + 8 * i + 4, true)) };
  },
});
P.r = runsP.map((x) => x.rent);
P.rho = runsP.map((x) => x.rho_ss);
const qP = showParts('run P ', P);
const maskPA = Array.from({ length: NS }, (_, i) => 1 << OWN_PLACE[partByM(i)]);
const PA = held(maskPA);
const qPA = showParts('run PA', PA);
const mean8 = (r) => r.reduce((a, b) => a + b, 0) / 8;
gate('G3', exact && rel(mean8(P.r), P.whole) < 1e-12 && rel(mean8(PA.r), PA.whole) < 1e-12,
  `8 parts of 512, each state once: ${exact}; the parts' mean against the whole carrier's: run P ${rel(mean8(P.r), P.whole).toExponential(2)}, run PA ${rel(mean8(PA.r), PA.whole).toExponential(2)} (bar 1e-12)`);
const g5 = (runs) => runs.every((x) => x.h1 < 1e-12 && x.h2 < 1e-12 && x.h3 < 1e-10 && x.h4 < 1e-12);
gate('G5', g5(runsP), `the books per part: largest H1 ${Math.max(...runsP.map((x) => x.h1)).toExponential(2)} H2 ${Math.max(...runsP.map((x) => x.h2)).toExponential(2)} H3 ${Math.max(...runsP.map((x) => x.h3)).toExponential(2)} H4 ${Math.max(...runsP.map((x) => x.h4)).toExponential(2)}`);
if (staked) log(`run P : half of each part falls at beats ${runsP.map((x) => fallTo(x, 0.5)).join(', ')}`);

// ---------------------------------------------------------------- G8: the tip
const g8 = (rent) => {
  const order = Array.from({ length: NS }, (_, i) => i).sort((a, b) => rent[a] - rent[b]);
  const low8 = new Set(order.slice(0, 8));
  return { ok: TIP.every((i) => low8.has(i)), min: rent[order[0]], tipMax: Math.max(...TIP.map((i) => rent[i])), next: rent[order[8]] };
};
{ const t = g8(P.rent); gate('G8', t.ok, staked ? `the 8 tip states hold the 8 smallest rents (least ${t.min.toExponential(4)}, their largest ${t.tipMax.toExponential(4)}, the next state ${t.next.toExponential(4)})` : 'the 8 tip states hold the 8 smallest rents (values hidden off the staked point)'); }
const g10 = (rho, frac) => Math.abs(rho - 0.070255828) < 5e-10 && Math.abs(frac - 0.133674) < 5e-7;
gate('G10', staked ? g10(P.rhoAll, P.whole / P.rhoAll) : null, staked ? `run P's whole carrier: rho_ss ${P.rhoAll.toPrecision(10)} against 0.070255828, rent / rho_ss ${(P.whole / P.rhoAll).toPrecision(8)} against 0.133674` : 'quotes the record');
const g11 = (got, want) => got.filter((m, i) => m !== (Array.isArray(want) ? want[i] : want)).length;
gate('G11', g11(P.masks, S3) === 0 && g11(PA.masks, maskPA) === 0, `the masks read back: ${g11(P.masks, S3)} of ${NS} differ in run P, ${g11(PA.masks, maskPA)} in run PA`);
const g12 = (a) => Math.max(...P.rent.map((v, i) => Math.abs(v * (1 - a) / (a * (1 - P.rho1[i])) - 1)));
gate('G12', g12(PT.a) < 1e-10, `the identity RENT = a (1 - rho) / (1 - a), every state of run P: largest departure ${g12(PT.a).toExponential(2)} (bar 1e-10)`);
const lowShare = PARTS[0].filter((i) => P.rent[i] < 0.5 * (qP.Cp / 3)).length / 512;

// ---------------------------------------------------------------- G6, G7: the word map and WORD-COST-1's runs on CORNERS
const SUB = Array.from({ length: 15 }, (_, s) => { const q = s % 5; return [(Math.floor(s / 5) + Math.min(q, 4 - q)) % 3, q === 2 ? 2 : 1]; });
const gCorner = (c, s) => { const [a, size] = SUB[s]; return gt(32 + 2 * (size - 1) + ((c >> a) & 1)); };
const nFromTable = (c) => [0, 1, 2].filter((a) => SUB.some(([ax, size], s) => ax === a && size === 1 && gCorner(c, s) === 2)).length;
const setsOf = (comp) => { const cc = (c) => (comp ? 7 - c : c); return { p: [2 * cc(3) + 1, 2 * cc(5) + 1, 2 * cc(6)], n: [2 * cc(3) + 1, 2 * cc(5), 2 * cc(6)], all: Array.from({ length: 16 }, (_, i) => i) }; };
function wordMap(comp) {
  const sets = setsOf(comp);
  const q9 = (i) => 9 * (i & 1) + 3 * nFromTable(i >> 1) - 9;
  const sum = (set, f) => set.reduce((a, i) => a + f(i), 0);
  const v = [sum(sets.all, q9), sum(sets.all, (i) => q9(i) ** 2), sum(sets.p, q9), sum(sets.p, (i) => q9(i) ** 2), sum(sets.n, q9), sum(sets.n, (i) => q9(i) ** 2)];
  return { v, ok: v[0] === 0 && v[1] === 432 && v[2] === 9 && v[3] === 81 && v[4] === 0 && v[5] === 54 };
}
const corners = (masks, pt = PT) => { setup(1, masks, pt); for (let b = 0; b < 4000; b++) W.x.wc_beat(1); return Array.from({ length: 16 }, (_, i) => W.rent(i)); };
const maskA = Array.from({ length: 16 }, (_, i) => 1 << OWN_PLACE[i >> 1]);
const maskS = Array.from({ length: 16 }, () => S3);
const cA = corners(maskA), cS = corners(maskS);
{ const wm = wordMap(false); gate('G6', wm.ok, `in ninths: sum Q ${wm.v[0]}, sum Q^2 ${wm.v[1]}/81; proton ${wm.v[2]}/9, ${wm.v[3]}/81; neutron ${wm.v[4]}/9, ${wm.v[5]}/81`); }
const rec = JSON.parse(readFileSync(join(here, '../../conformance/unify/word_cost/run.json'), 'utf8')).wc1;
const g7diff = (a, s) => a.filter((v, i) => v !== rec.rA[i]).length + s.filter((v, i) => v !== rec.rS[i]).length;
gate('G7', staked ? g7diff(cA, cS) === 0 : null, `this driver's runs A and S on CORNERS against WORD-COST-1's record: ${g7diff(cA, cS)} of 32 rents differ`);

// ---------------------------------------------------------------- G9 and the place's resolution: the referee
let uK = NaN, uG = NaN, ref = null;
if (refBin) {
  ref = referee(PT, [16, 32, 64]);
  const r16 = ref.l16.map((x) => x[0]);
  const worst = Math.max(...P.r.map((v, c) => Math.abs(v - r16[c]) / v));
  const R = (l) => ratios(ref['l' + l].map((x) => x[0])).R;
  uK = qP.R * worst;
  uG = Math.abs(R(32) - R(16));
  gate('G9', uK / qP.R <= 9.1e-13, `kernel against held_reads.rs on the eight parts: largest relative difference ${worst.toExponential(2)} (bar 9.1e-13)`);
  if (staked) log(`the referee's R at 16, 32 and 64 modes an axis: ${R(16).toFixed(6)}, ${R(32).toFixed(6)}, ${R(64).toFixed(6)}; x: ${[16, 32, 64].map((l) => pct3(ratios(ref['l' + l].map((x) => x[0])).x)).join(', ')} %`);
} else {
  gate('G9', false, 'no referee given (--referee)');
}
const u = Math.sqrt(uK * uK + uG * uG);

// ---------------------------------------------------------------- line D: the pump's regime
const LADDER = [0.25, 0.5, 1, 2].map((f) => ({ delta: PT.delta, h: PT.h, a: PT.a * f }));
const D = LADDER.map((pt) => (pt.a === PT.a ? { pt, ...qP } : { pt, ...ratios(held(S3, pt).r) }));
const dSpan = Math.max(...D.map((d) => d.R)) - Math.min(...D.map((d) => d.R));
// the exponent of 16/3 - R4 in a: a least-squares line through the four, in logarithms
const lx = D.map((d) => Math.log(d.pt.a)), ly = D.map((d) => Math.log(16 / 3 - d.R));
const mx = lx.reduce((a, b) => a + b, 0) / 4, my = ly.reduce((a, b) => a + b, 0) / 4;
const expo = lx.reduce((a, v, i) => a + (v - mx) * (ly[i] - my), 0) / lx.reduce((a, v) => a + (v - mx) ** 2, 0);
const SAME = [0.5, 1.5, 2].map((f) => { const pt = { delta: PT.delta * f, h: PT.h * f, a: PT.a * f }; return { pt, ...ratios(held(S3, pt).r) }; });
if (staked) {
  for (const d of D) log(`line D: a ${d.pt.a}: R4 ${d.R.toFixed(4)}  x ${pct3(d.x)} %  spread ${pct3(d.s)} %  16/3 - R4 ${(16 / 3 - d.R).toFixed(4)}`);
  log(`line D: R4 spans ${dSpan.toFixed(4)} over the four (tolerance 0.0646); the exponent of 16/3 - R4 in a is ${expo.toFixed(3)}`);
  for (const d of SAME) log(`reported, the same a / delta = ${(d.pt.a / d.pt.delta).toFixed(2)}: delta = h = ${d.pt.delta}, a = ${d.pt.a}: R4 ${d.R.toFixed(4)}  x ${pct3(d.x)} %`);
} else log('line D and the same a / delta: run, hidden off the staked point');
if (staked) log(`reported: the share of the origin's part with rent below half a quark's word: ${(100 * lowShare).toFixed(2)} %`);

// ---------------------------------------------------------------- plants
if (doPlants) {
  const caught = (name, red, text) => log(`plant ${name}: ${red ? 'caught' : 'NOT CAUGHT'} (${text})`);
  if (staked) { const g = g2(1 << 5); caught('(i) the read at place 5 in G2', !g.ok, g.text); } else log('plant (i): G2 quotes the record; not run off the staked point');
  { const m7 = P.r.slice(1).reduce((a, b) => a + b, 0) / 8; caught('(ii) the origin\'s part left out', !(rel(m7, P.whole) < 1e-12), `G3 reads ${rel(m7, P.whole).toExponential(2)}`); }
  { let bad = 0; for (let i = 0; i < NS; i++) if (partByG(i) !== partByM(i, 5, 12)) bad++; caught('(iii) the parts cut at 5..12', bad > 0, `G4: ${bad} states differ`); }
  { setup(0, S3); const rr = rentRun(W, PARTS, { a: PT.a, aPred: PT.a * 1.1 }); caught('(iv) the prediction with a 10 % off', !g5(rr), `G5 H3 ${Math.max(...rr.map((x) => x.h3)).toExponential(2)}`); }
  { setup(1, maskS); const wm = wordMap(true); caught('(v) the complement map', !wm.ok, `G6: proton ${wm.v[2]}/9, ${wm.v[3]}/81`); }
  if (staked) { const a = corners(maskA, { ...PT, delta: 0.021 }), s = corners(maskS, { ...PT, delta: 0.021 }); caught('(vi) delta = 0.021 on CORNERS', g7diff(a, s) > 0, `G7: ${g7diff(a, s)} of 32 differ`); } else log('plant (vi): G7 quotes the record; not run off the staked point');
  { const far = Array.from({ length: NS }, (_, i) => i).filter((i) => mOf(i).every((m) => m === 7 || m === 8));
    const order = Array.from({ length: NS }, (_, i) => i).sort((a, b) => P.rent[a] - P.rent[b]); const low8 = new Set(order.slice(0, 8));
    caught('(vii) the tip taken at the all-pi corner', !far.every((i) => low8.has(i)), `G8: ${far.filter((i) => low8.has(i)).length} of its 8 states are among the 8 smallest`); }
  caught('(ix) G10 judged on G2\'s run', !g10(G2run.rho_ss, G2run.frac), staked ? `rho_ss ${G2run.rho_ss.toPrecision(6)}` : 'hidden');
  { const want = P.masks.slice(); want[PARTS[3][0]] = 1; caught('(x) one state of Z_3 left at {0}', g11(want, S3) > 0, `G11: ${g11(want, S3)} differ`); }
  caught('(xi) the identity judged with a 10 % high', !(g12(PT.a * 1.1) < 1e-10), `G12 reads ${g12(PT.a * 1.1).toExponential(2)}`);
  if (refBin) { const rp = referee({ ...PT, h: PT.h * 1.05 }, [16]).l16.map((x) => x[0]); const worst = Math.max(...P.r.map((v, c) => Math.abs(v - rp[c]) / v)); caught('(viii) the referee at h 5 % off', !(worst <= 9.1e-13), `G9 reads ${worst.toExponential(2)}`); }
}

// ---------------------------------------------------------------- the lines
J.gates = gates; J.P = { r: P.r, rho: P.rho, rhoAll: P.rhoAll, ...qP }; J.PA = { r: PA.r, rho: PA.rho, ...qPA }; J.u = { uK, uG, u }; J.referee = ref; J.cornersA = cA; J.cornersS = cS;
J.D = D.map((d) => ({ a: d.pt.a, R: d.R, x: d.x, s: d.s })); J.dSpan = dSpan; J.exponent = expo; J.sameRatio = SAME.map((d) => ({ ...d.pt, R: d.R, x: d.x }));
const red = Object.entries(gates).filter(([, v]) => v === false).map(([k]) => k);
const notCaught = LOG.filter((l) => l.includes('NOT CAUGHT')).length;
if (!staked) {
  log('\nNOT the staked point: no line is read.');
} else if (red.length || notCaught) {
  log(`\nLINE A: A0. LINE B: B0. LINE C: C0. LINE D: D0. COMPARE-4: CMP4-NOT-READ (red gates: ${red.join(', ') || 'none'}; plants not caught: ${notCaught}).`);
  J.lines = { A: 'A0', B: 'B0', C: 'C0', D: 'D0', cmp: 'CMP4-NOT-READ' };
} else {
  const rhoUd = (P.rho[3] + P.rho[5] + P.rho[6]) / 3;
  const A = Math.abs(qP.x - 1) <= 0.01212 ? 'A1, paid alike' : P.r[0] >= 1e-12 ? 'A2, paid, not alike' : 'A3, free';
  const z = (qP.R - 5.364) / Math.sqrt(0.065 ** 2 + u * u);
  const B = Math.abs(z) <= 2 ? 'B1, consistent' : 'B2, not consistent';
  const C = Math.abs(qP.R - 16 / 3) <= 0.0646 ? 'C1, the count at the borrowed tolerance' : 'C2';
  const Dl = dSpan <= 0.0646 ? 'D1, one number' : 'D2, a price';
  const cmp = B.startsWith('B1') ? (Dl.startsWith('D1') ? 'CMP4-BOTH-ONE-NUMBER' : 'CMP4-BOTH-AT-A-PRICE') : 'CMP4-NEUTRON';
  log(`\nLINE A: ${A}. x = ${pct3(qP.x)} %, r_0 = ${P.r[0].toExponential(6)}, a quark's word ${(qP.Cp / 3).toExponential(6)}`);
  log(`LINE B: ${B}. R4 = ${qP.R.toFixed(4)}, z = ${z.toFixed(2)} (u_k ${uK.toExponential(2)}, u_g ${uG.toExponential(2)}); N4 = ${qP.N}, |N4 - 1.0014| = ${Math.abs(qP.N - 1.0014).toFixed(4)}`);
  log(`LINE C: ${C}. |R4 - 16/3| = ${Math.abs(qP.R - 16 / 3).toFixed(4)} against 0.0646; R4 = (16/3) (1 - ${P.rhoAll.toPrecision(8)}) / (1 - ${rhoUd.toPrecision(8)}) = ${((16 / 3) * (1 - P.rhoAll) / (1 - rhoUd)).toFixed(4)}; R4 - 14/3 = ${(qP.R - 14 / 3).toFixed(4)}`);
  log(`LINE D: ${Dl}. R4 spans ${dSpan.toFixed(4)} over a = ${LADDER.map((p) => p.a).join(', ')}`);
  log(`COMPARE-4: ${cmp}`);
  log(`run PA, reported: R ${qPA.R.toFixed(4)}, x ${pct3(qPA.x)} %, spread ${pct3(qPA.s)} %; run P's spread over the sixteen ${pct3(qP.s)} %`);
  J.lines = { A, B, C, D: Dl, cmp, z };
}
mkdirSync(outDir, { recursive: true });
const tag = (staked ? 'run' : 'offpoint') + (doPlants ? '_plants' : '');
writeFileSync(join(outDir, tag + '.txt'), LOG.join('\n') + '\n');
if (staked) writeFileSync(join(outDir, tag + '.json'), JSON.stringify(J, null, 1));
