// WORD-COST-4 (conformance/unify/WORD_COST4_STAKE.md) on the WC kernel, carrier 0 (HALF16): the eight parts of the zone,
// every word held at the set's place. Gates G2 to G9, the plants, lines A, B and C, and the reports of section 7.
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
const doPlants = argv.includes('--plants');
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
  const r = parts.map((g) => { let s = 0; for (const i of g) s += rent[i]; return s / g.length; });
  const rho = parts.map((g) => { let s = 0; for (const i of g) s += W.rho1(i); return s / g.length; });
  return { rent, whole, r, rho };
}
const ratios = (r) => {
  const Cp = r[3] + r[5] + r[6];
  const C16 = 2 * r.reduce((a, b) => a + b, 0);
  return { Cp, Cn: r[3] + r[5] + r[6], C16, R: C16 / Cp, N: 1, x: r[0] / (Cp / 3), s: spread(r) };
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
  return { ok, text: `rho_ss ${rc.rho_ss.toPrecision(13)} rent/rho_ss ${frac.toPrecision(8)} H1 ${rc.h1.toExponential(2)} H2 ${rc.h2.toExponential(2)} H3 ${rc.h3.toExponential(2)} H4 ${rc.h4.toExponential(2)} half ${fallTo(rc, 0.5)}` };
}
{ const g = g2(1); gate('G2', staked ? g.ok : null, g.text); }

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
    P = { rent, whole: W.x.wc_rent(0, NS) / NS, r: null, rho: null };
  },
});
P.r = runsP.map((x) => x.rent);
P.rho = runsP.map((x) => x.rho_ss);
const qP = showParts('run P ', P);
const PA = held(Array.from({ length: NS }, (_, i) => 1 << OWN_PLACE[partByM(i)]));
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
  return { ok: rent.every((v) => v > 0) && TIP.every((i) => low8.has(i)), min: rent[order[0]], tipMax: Math.max(...TIP.map((i) => rent[i])), next: rent[order[8]] };
};
{ const t = g8(P.rent); gate('G8', t.ok, staked ? `every state's rent above 0 (least ${t.min.toExponential(4)}); the 8 tip states hold the 8 smallest (their largest ${t.tipMax.toExponential(4)}, the next state ${t.next.toExponential(4)})` : 'every state\'s rent above 0 and the 8 tip states the 8 smallest (values hidden off the staked point)'); }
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
  gate('G9', uK / qP.R < 1e-9, `kernel against held_reads.rs on the eight parts: largest relative difference ${worst.toExponential(2)} (bar 1e-9)`);
  if (staked) log(`the referee's R at 16, 32 and 64 modes an axis: ${R(16).toFixed(6)}, ${R(32).toFixed(6)}, ${R(64).toFixed(6)}; x: ${[16, 32, 64].map((l) => pct3(ratios(ref['l' + l].map((x) => x[0])).x)).join(', ')} %`);
} else {
  gate('G9', false, 'no referee given (--referee)');
}
const u = Math.sqrt(uK * uK + uG * uG);

// ---------------------------------------------------------------- reported: the regime of the pump
for (const pt of [{ delta: PT.delta, h: PT.h, a: PT.a / 2 }, { delta: PT.delta, h: PT.h, a: PT.a * 2 }, { delta: 1.5 * PT.delta, h: 1.5 * PT.h, a: 1.5 * PT.a }]) {
  const q = ratios(held(S3, pt).r);
  log(!staked ? `reported, the pump's regime: delta ${pt.delta} h ${pt.h} a ${pt.a}: run, hidden off the staked point` : `reported, the pump's regime: delta ${pt.delta} h ${pt.h} a ${pt.a}: R ${q.R.toFixed(4)}  x ${pct3(q.x)} %  spread ${pct3(q.s)} %`);
}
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
  if (refBin) { const rp = referee({ ...PT, h: PT.h * 1.05 }, [16]).l16.map((x) => x[0]); const worst = Math.max(...P.r.map((v, c) => Math.abs(v - rp[c]) / v)); caught('(viii) the referee at h 5 % off', !(worst < 1e-9), `G9 reads ${worst.toExponential(2)}`); }
}

// ---------------------------------------------------------------- the lines
J.gates = gates; J.P = { r: P.r, rho: P.rho, ...qP }; J.PA = { r: PA.r, rho: PA.rho, ...qPA }; J.u = { uK, uG, u }; J.referee = ref; J.cornersA = cA; J.cornersS = cS;
const red = Object.entries(gates).filter(([, v]) => v === false).map(([k]) => k);
if (!staked) {
  log('\nNOT the staked point: lines A, B and C are not read.');
} else if (red.length) {
  log(`\nA gate is red (${red.join(', ')}): no line is read.`);
} else {
  const A = Math.abs(qP.x - 1) <= 0.012 ? 'A1, paid alike' : P.r[0] >= 1e-12 ? 'A2, paid, not alike' : 'A3, free';
  const z = (qP.R - 5.364) / Math.sqrt(0.065 ** 2 + u * u);
  const ratioOk = Math.abs(z) <= 2, neutronOk = Math.abs(qP.N - 1.0014) < 1 / 6;
  const B = ratioOk && neutronOk ? 'B1, both' : neutronOk ? 'B2, the neutron alone' : ratioOk ? 'B3, the ratio alone' : 'B4, neither';
  const C = Math.abs(qP.R - 16 / 3) <= 0.064 ? 'C1, the count' : 'C2, the walk\'s own ratio';
  log(`\nLINE A: ${A}. x = ${pct3(qP.x)} %, r_0 = ${P.r[0].toExponential(6)}, a quark's word ${(qP.Cp / 3).toExponential(6)}`);
  log(`LINE B: ${B}. R4 = ${qP.R.toFixed(4)}, z = ${z.toFixed(2)} (u_k ${uK.toExponential(2)}, u_g ${uG.toExponential(2)}); N4 = 1, |N4 - 1.0014| = 0.0014`);
  log(`LINE C: ${C}. |R4 - 16/3| = ${Math.abs(qP.R - 16 / 3).toFixed(4)} against 0.064; R4 - 14/3 = ${(qP.R - 14 / 3).toFixed(4)}`);
  log(`run PA, reported: R ${qPA.R.toFixed(4)}, x ${pct3(qPA.x)} %, spread ${pct3(qPA.s)} %; run P's spread over the sixteen ${pct3(qP.s)} %`);
  J.lines = { A, B, C, z };
}
mkdirSync(outDir, { recursive: true });
const tag = (staked ? 'run' : 'offpoint') + (doPlants ? '_plants' : '');
writeFileSync(join(outDir, tag + '.txt'), LOG.join('\n') + '\n');
if (staked) writeFileSync(join(outDir, tag + '.json'), JSON.stringify(J, null, 1));
