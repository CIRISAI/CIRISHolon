// The scripts of engine/kernel/briefs/PHASES.md B12, run on the model. Each script runs on a reader made for it.
//   node scripts5p.mjs [sheet5.bin]
// Beside each script's counts it reads the identities that the brief's tests P0 (b) and P4 (a) to (c) put bars on, at
// every answered read by volume and energy and by pressure and enthalpy (the audit below).
import { readFileSync } from 'node:fs';
import { Phases } from './phases_model.mjs';
const bytes = new Uint8Array(readFileSync(process.argv[2] || 'sheet5.bin'));
const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.length), nn = dv.getUint32(8, true), ne = dv.getUint32(12, true);
const NV = new Float64Array(nn), NU = new Float64Array(nn), NT = new Float64Array(nn), NP = new Float64Array(nn);
for (let i = 0; i < nn; i++) { const o = 16 + 32 * i; NV[i] = dv.getFloat64(o, true); NU[i] = dv.getFloat64(o + 8, true); NT[i] = dv.getFloat64(o + 16, true); NP[i] = dv.getFloat64(o + 24, true); }
const E0 = 16 + 32 * nn, EN = (e, j) => dv.getInt32(E0 + 36 * e + 4 * j, true), EKIND = (e) => dv.getUint8(E0 + 36 * e + 16), ENB = (e, j) => dv.getInt32(E0 + 36 * e + 20 + 4 * j, true);
const four = (e) => EN(e, 3) >= 0;
// the repository's generator (Knuth's MMIX)
function gen(seed) { let x = BigInt(seed); const step = () => { x = (x * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; };
  return { frac: () => { step(); return Number(x >> 11n) * 1.1102230246251565e-16; }, below: (n) => { step(); return Number((x >> 33n) % BigInt(n)); } }; }
const bil = (e, s, t, A) => { const w0 = (1 - s) * (1 - t), w1 = s * (1 - t), w2 = s * t, w3 = (1 - s) * t; return w0 * A[EN(e, 0)] + w1 * A[EN(e, 1)] + w2 * A[EN(e, 2)] + w3 * A[EN(e, 3)]; };
const tri3 = (e, w0, w1, w2, A) => w0 * A[EN(e, 0)] + w1 * A[EN(e, 1)] + w2 * A[EN(e, 2)];
// the audit: what an answered read gives back, as shares of the element's own box
const AUD = { n: 0, rv: 0, ru: 0, rh: 0, rp: 0, sum: 0, sum3: 0, range: 0, tout: 0 };
const boxOf = (e, A) => { const k = four(e) ? 4 : 3; let lo = A[EN(e, 0)], hi = lo; for (let j = 1; j < k; j++) { const x = A[EN(e, j)]; if (x < lo) lo = x; if (x > hi) hi = x; } return [lo, hi]; };
function audit(M, grid, x, y, q) {
  if (q < 0) return; AUD.n++; const O = M.OUT, e = q;
  let sv = 0, su = 0, sh = 0, ss = 0; for (let k = 0; k < 3; k++) { sv += O[5 + k] * O[8 + k]; su += O[5 + k] * O[11 + k]; sh += O[5 + k] * (O[11 + k] + x * O[8 + k]); ss += O[5 + k]; if (!(O[5 + k] >= 0 && O[5 + k] <= 1)) AUD.range++; }
  const flat = !four(e) && O[5] === 0, ds = Math.abs(ss - 1); if (flat) { if (ds > AUD.sum3) AUD.sum3 = ds; } else if (ds > AUD.sum) AUD.sum = ds;
  const [tl, th] = boxOf(e, NT), o = O[0] < tl ? (tl - O[0]) / tl : O[0] > th ? (O[0] - th) / th : 0; if (o > AUD.tout) AUD.tout = o;
  if (grid === 0) { const [vl, vh] = boxOf(e, NV), [ul, uh] = boxOf(e, NU), a = Math.abs(sv - x) / (vh - vl), b = Math.abs(su - y) / (uh - ul); if (a > AUD.rv) AUD.rv = a; if (b > AUD.ru) AUD.ru = b; }
  else { const a = Math.abs(sh - y) / (M.HHI[e] - M.HLO[e]); if (a > AUD.rh) AUD.rh = a; const [pl, ph] = boxOf(e, NP); if (ph > pl) { const b = Math.abs(O[1] - x) / (ph - pl); if (b > AUD.rp) AUD.rp = b; } }
}
const boot = () => { const M = new Phases(); const r = M.boot(bytes); if (r !== ne) throw new Error('boot ' + r);
  const vu0 = M.vu.bind(M), ph0 = M.ph.bind(M); M.vu = (v, u, h) => { const q = vu0(v, u, h); audit(M, 0, v, u, q); return q; }; M.ph = (p, h, hint) => { const q = ph0(p, h, hint); audit(M, 1, p, h, q); return q; }; return M; };
// a running FNV-1a 64 over each call's return, plast, tph and the fourteen numbers
function rec() { let h = 0xcbf29ce484222325n, calls = 0; const P = 0x100000001b3n, K = 0xffffffffffffffffn, f = new Float64Array(1), b = new Uint8Array(f.buffer), marks = [];
  const byte = (x) => { h = ((h ^ BigInt(x)) * P) & K; }, f64 = (x) => { f[0] = x; for (let i = 0; i < 8; i++) byte(b[i]); }, i32 = (x) => { for (let i = 0; i < 4; i++) byte((x >>> (8 * i)) & 255); };
  return { call(M, ret, isF) { if (isF) f64(ret); else i32(ret); i32(M.booted ? M.last : -1); f64(M.tph); for (let i = 0; i < 14; i++) f64(M.OUT[i]); calls++; }, mark() { marks.push('0x' + h.toString(16).padStart(16, '0')); }, get calls() { return calls; }, marks }; }
const out = {};
const counts = (M) => [M.nHint, M.nNb, M.nSearch, M.nPass2, M.nMiss];
const PHN = ['steam', 'liquid', 'ice Ih', 'ice V', 'ice VI', 'ice VII', 'ice II', 'ice III'];
const name = (M) => { const k = M.kind(); return k < 0 ? 'off' : [0, 1, 2].slice(0, k + 1).map((i) => PHN[M.phase(i)]).join(' + '); };

{ // heat
  const M = boot(), R = rec(), p = 101325.0; let e = -1, miss = 0, fall = 0, prev = -1, cur = '', runs = [], c2min = 1 / 0, c2zero = 0;
  for (let i = 0; i <= 4096; i++) { const h = -459000.0 + i * 921.0; e = M.ph(p, h, e); R.call(M, e); if (e < 0) miss++; else { if (prev >= 0 && M.OUT[0] < prev && prev - M.OUT[0] > fall) fall = prev - M.OUT[0]; prev = M.OUT[0]; const nm = name(M); if (nm !== cur) { runs.push([nm, i, M.OUT[0], M.OUT[0]]); cur = nm; } const r = runs[runs.length - 1]; if (M.OUT[0] < r[2]) r[2] = M.OUT[0]; if (M.OUT[0] > r[3]) r[3] = M.OUT[0]; r[4] = i; }
    const c = M.c2(); R.call(M, c, true); if (e >= 0 && M.kind() === 0) { if (c < c2min) c2min = c; if (!(c > 0)) c2zero++; } }
  R.mark(); out.heat = { calls: R.calls, marks: R.marks, counts: counts(M), refusals: M.refusals };
  console.log(`heat: ${R.calls} calls; reads off the sheet ${miss}; largest fall of T ${fall.toExponential(2)} K; one-phase c2 least ${c2min.toFixed(1)}, not above 0 at ${c2zero}; counts ${counts(M)}`);
  for (const r of runs) console.log(`   ${r[0].padEnd(18)} reads ${r[1]}..${r[4]}: T ${r[2].toFixed(6)} .. ${r[3].toFixed(6)} K (spread ${(r[3] - r[2]).toExponential(2)})`); }
{ // press
  const M = boot(), R = rec(); let cur = '', lastRho = 0, mono = true, s = [];
  for (let k = 0; k <= 150; k++) { const p = 1.0e5 + k * 4.0e7, q = M.tp(300.0, p); R.call(M, q); const nm = name(M); if (nm !== cur) { s.push(`${nm} from k ${k} (${(p / 1e6).toFixed(1)} MPa)`); cur = nm; } if (q >= 0) { const rho = 1 / M.OUT[2]; if (!(rho > lastRho)) mono = false; lastRho = rho; } }
  R.mark(); out.press = { calls: R.calls, marks: R.marks, counts: counts(M) }; console.log(`press: ${R.calls} calls: ${s.join('; ')}; the density rises at every step: ${mono}; counts ${counts(M)}`); }
{ // scenes
  const M = boot(), R = rec(), L = [[300.0, 1.0], [213.0, 1.0], [466.0, 1.0], [273.16, 0.006], [305.0, 12000.0], [440.0, 50000.0], [665.0, 260.0], [205.0, 0.001], [690.0, 0.001], [205.0, 60000.0], [690.0, 60000.0], [150.0, 1.0], [900.0, 1.0], [300.0, 100000.0], [300.0, 1.0e-9]]; const s = [];
  for (const [T, a] of L) { const q = M.tp(T, a * 101325.0); R.call(M, q); const nm = name(M), T1 = M.OUT[0], rho = q >= 0 ? 1 / M.OUT[2] : 0; const c = M.c2(); R.call(M, c, true); s.push(`(${T}, ${a}): ${q < 0 ? 'off' : nm + ' ' + T1.toFixed(4) + ' K ' + rho.toPrecision(6) + ' kg/m3 c ' + Math.sqrt(c).toFixed(1)}`); }
  for (const mode of [0, 1]) { const q = M.lens(101325.0, mode); R.call(M, q); const O = M.OUT, dh = (O[12] + 101325.0 * O[9]) - (O[11] + 101325.0 * O[8]); s.push(`lens(1 atm, ${mode}): ${q < 0 ? 'none' : name(M) + ' ' + O[0].toFixed(6) + ' K, heat ' + (Math.abs(dh) / 1e3).toFixed(3) + ' kJ/kg'}`); }
  R.mark(); out.scenes = { calls: R.calls, marks: R.marks, counts: counts(M) }; console.log(`scenes: ${R.calls} calls\n   ` + s.join('\n   ')); }
{ // lines
  const M = boot(), R = rec(); let p = 0.5, s0 = 0, s1 = 0; const s = [];
  for (let k = 0; k < 64; k++) { const a = M.lens(p, 0); R.call(M, a); const ta = a >= 0 ? name(M) + ' ' + M.OUT[0].toFixed(3) : 'none'; if (a >= 0) s0++; const b = M.lens(p, 1); R.call(M, b); const tb = b >= 0 ? name(M) + ' ' + M.OUT[0].toFixed(3) : 'none'; if (b >= 0) s1++; if (k % 9 === 0) s.push(`${p.toExponential(3)} Pa: ${ta}; ${tb}`); p = p * 1.4375; }
  R.mark(); out.lines = { calls: R.calls, marks: R.marks, counts: counts(M) }; console.log(`lines: ${R.calls} calls; steam's line found at ${s0} of 64 pressures, the melting line at ${s1}; last p ${(p / 1.4375).toExponential(4)}\n   ` + s.join('\n   ')); }
{ // each
  const M = boot(), R = rec(), PL = [0.125, 0.5, 0.875], W3 = [[0.5, 0.25, 0.25], [0.25, 0.5, 0.25], [0.25, 0.25, 0.5]]; let notHint = 0, notSelf = 0, phMiss = 0, phOther = 0, c2bad = 0, twoT = 0, twoV = 0, stBack = 0;
  const C = (ret, isF) => { R.call(M, ret, isF); if (R.calls % 4096 === 0) R.mark(); };
  for (let e = 0; e < ne; e++) {
    if (!four(e)) { for (let k = 0; k < 3; k++) { const [w0, w1, w2] = W3[k], v = tri3(e, w0, w1, w2, NV), u = tri3(e, w0, w1, w2, NU); const q = M.vu(v, u, e); C(q); if (q !== e) notHint++; if (k === 0) { const q2 = M.vu(v, u, -1); C(q2); if (q2 !== e) notSelf++; C(M.c2(), true); } } continue; }
    for (const s of PL) for (const t of PL) { const v = bil(e, s, t, NV), u = bil(e, s, t, NU); const q = M.vu(v, u, e); C(q); if (q !== e) notHint++;
      if (q >= 0) { if (M.SH[e] === 0) { const g = Math.max(Math.abs(M.OUT[3] - s), Math.abs(M.OUT[4] - t)); if (g > stBack) stBack = g; }
        const p = M.OUT[1], T1 = M.OUT[0], v1 = M.OUT[2], q3 = M.ph(p, u + p * v, q); C(q3); if (q3 < 0) phMiss++; else { if (q3 !== e) phOther++; const [tl, th] = boxOf(e, NT), [vl, vh] = boxOf(e, NV), a = Math.abs(M.OUT[0] - T1) / (th - tl), b = Math.abs(M.OUT[2] - v1) / (vh - vl); if (a > twoT) twoT = a; if (b > twoV) twoV = b; } }
      if (s === 0.5 && t === 0.5) { const q2 = M.vu(v, u, -1); C(q2); if (q2 !== e) notSelf++; const c = M.c2(); C(c, true); if (EKIND(e) === 0 && !(c > 0)) c2bad++; } } }
  R.mark(); out.each = { calls: R.calls, marks: R.marks.length, last: R.marks[R.marks.length - 1], counts: counts(M) };
  console.log(`each: ${R.calls} calls, ${R.marks.length} marks; hinted reads not answered by the hint ${notHint}; searched reads at a middle not answered by their element ${notSelf}; reads by (p, h) off the sheet ${phMiss}, answered by another element ${phOther}; one-phase c2 not above 0 at ${c2bad}; counts ${counts(M)}`);
  console.log(`   the place given back within ${stBack.toExponential(2)} in elements of shape 0; the state read again by its own pressure and enthalpy: temperature within ${twoT.toExponential(2)} of the element's range of temperature, volume within ${twoV.toExponential(2)} of its range of volume`); }
{ // search
  const M = boot(), R = rec(), g = gen(5); let on = 0, off = 0, onp = 0, offp = 0;
  for (let i = 0; i < 20000; i++) { const e = g.below(ne), a = g.frac(), b = g.frac(), s = -0.125 + 1.25 * a, t = -0.125 + 1.25 * b; let v, u;
    if (four(e)) { v = bil(e, s, t, NV); u = bil(e, s, t, NU); } else { const w1 = s, w2 = t * (1 - s), w0 = 1 - w1 - w2; v = tri3(e, w0, w1, w2, NV); u = tri3(e, w0, w1, w2, NU); }
    const q = M.vu(v, u, -1); R.call(M, q); if (q >= 0) on++; else off++; if (R.calls % 4096 === 0) R.mark();
    if (four(e)) { const p = bil(e, s, t, NP), q2 = M.ph(p, u + p * v, -1); R.call(M, q2); if (q2 >= 0) onp++; else offp++; if (R.calls % 4096 === 0) R.mark(); } }
  R.mark(); out.search = { calls: R.calls, marks: R.marks.length, last: R.marks[R.marks.length - 1], counts: counts(M) }; console.log(`search: ${R.calls} calls; by (v, u) on the sheet ${on}, off ${off}; by (p, h) on ${onp}, off ${offp}; counts ${counts(M)}`); }
{ // corners
  const M = boot(), R = rec(); let off = 0;
  for (let i = 0; i < nn; i++) { const q = M.vu(NV[i], NU[i], -1); R.call(M, q); if (q < 0) off++; if (R.calls % 4096 === 0) R.mark(); }
  R.mark(); out.corners = { calls: R.calls, marks: R.marks.length, last: R.marks[R.marks.length - 1], counts: counts(M) }; console.log(`corners: ${R.calls} calls; off the sheet ${off}; counts ${counts(M)}`); }
{ // edge
  const M = boot(), R = rec(), ST = [[0.5, 0, 0, -1], [1, 0.5, 1, 0], [0.5, 1, 0, 1], [0, 0.5, -1, 0]]; let n = 0, second = 0, off1 = 0, off2 = 0, other = 0;
  for (let e = 0; e < ne && n < 64; e++) { if (!four(e)) continue; const sh = M.SH[e]; if (sh !== 0) continue; let k = -1; for (let j = 0; j < 4; j++) if (ENB(e, j) < 0) { k = j; break; } if (k < 0) continue; n++;
    for (const d of [1.0e-11, 1.0e-7]) { const s = ST[k][0] + ST[k][2] * d, t = ST[k][1] + ST[k][3] * d, v = bil(e, s, t, NV), u = bil(e, s, t, NU); const before = M.nPass2, q = M.vu(v, u, -1); R.call(M, q);
      if (d === 1.0e-11) { if (M.nPass2 > before) second++; else if (q < 0) off1++; else other++; } else if (q < 0) off2++; } }
  R.mark(); out.edge = { calls: R.calls, marks: R.marks, counts: counts(M) }; console.log(`edge: ${n} elements, ${R.calls} calls; pushed out by 1e-11: answered at the second width ${second}, at the first ${other}, off ${off1}; pushed out by 1e-7: off the sheet ${off2}; counts ${counts(M)}`); }
{ // chain
  const M = boot(), R = rec(), g = gen(7); let e = g.below(ne); while (!four(e)) e = g.below(ne); let moved = 0, phMiss = 0;
  for (let i = 0; i < 200000; i++) { const k = g.below(4), n = ENB(e, k), prev = e; if (n >= 0 && four(n)) { e = n; moved++; }
    const s = 0.25 + 0.5 * g.frac(), t = 0.25 + 0.5 * g.frac(), v = bil(e, s, t, NV), u = bil(e, s, t, NU); const q = M.vu(v, u, prev); R.call(M, q); if (R.calls % 4096 === 0) R.mark();
    if (q >= 0) { const p = M.OUT[1], q2 = M.ph(p, u + p * v, prev); R.call(M, q2); if (q2 < 0) phMiss++; if (R.calls % 4096 === 0) R.mark(); } }
  R.mark(); out.chain = { calls: R.calls, marks: R.marks.length, last: R.marks[R.marks.length - 1], counts: counts(M) }; console.log(`chain: ${R.calls} calls; steps that moved to a neighbour ${moved}; reads by (p, h) off the sheet ${phMiss}; counts ${counts(M)}`); }
{ // triple
  const M = boot(), R = rec(), W3 = [[0.5, 0.25, 0.25], [0.25, 0.5, 0.25], [0.25, 0.25, 0.5]]; const s = [];
  for (let e = 0; e < ne; e++) { if (four(e)) continue; for (const [w0, w1, w2] of W3) { const v = tri3(e, w0, w1, w2, NV), u = tri3(e, w0, w1, w2, NU); const q = M.vu(v, u, -1); R.call(M, q); const sh = [M.OUT[5], M.OUT[6], M.OUT[7]], T = M.OUT[0], p = M.OUT[1]; const c = M.c2(); R.call(M, c, true); const q2 = M.ph(p, u + p * v, -1); R.call(M, q2);
      if (w0 === 0.5) s.push(`element ${e}: ${q === e ? 'its own' : q}, ${T.toFixed(4)} K ${p.toPrecision(9)} Pa, shares off by ${Math.max(Math.abs(sh[0] - w0), Math.abs(sh[1] - w1), Math.abs(sh[2] - w2)).toExponential(1)}, c2 ${c}; by (p, h): ${q2} ${q2 >= 0 ? name(M) : ''}`); } }
  R.mark(); out.triple = { calls: R.calls, marks: R.marks, counts: counts(M) }; console.log(`triple: ${R.calls} calls\n   ` + s.join('\n   ')); }
{ // refuse
  const M = new Phases(), log = []; const NaN_ = NaN, INF = Infinity; const B = (b) => M.boot(b);
  const L = (what, ret) => log.push(`${what}: ${ret} (why ${M.why}, refusals ${M.refusals})`);
  L('p_vu before boot', M.vu(1.0e-3, 0.0, -1)); L('p_ph before boot', M.ph(101325.0, 0.0, -1)); L('p_tp before boot', M.tp(300.0, 101325.0)); L('p_lens before boot', M.lens(101325.0, 0)); L('p_c2 before boot', M.c2()); L('p_digest before boot', M.digest());
  L('boot(15)', B(bytes.subarray(0, 15))); L('boot(len - 1)', B(bytes.subarray(0, bytes.length - 1)));
  const mod = (f) => { const c = bytes.slice(); f(new DataView(c.buffer)); return c; };
  L('name', B(mod((d) => d.setUint8(0, 88)))); L('nn 65537', B(mod((d) => d.setUint32(8, 65537, true))));
  const N7 = 16 + 32 * 7; L('node 7 v NaN', B(mod((d) => d.setFloat64(N7, NaN, true)))); L('node 7 v -1', B(mod((d) => d.setFloat64(N7, -1.0, true)))); L('node 7 p 0', B(mod((d) => d.setFloat64(N7 + 24, 0.0, true))));
  L('element 0 kind 3', B(mod((d) => d.setUint8(E0 + 16, 3)))); L('element 0 n1 = nn', B(mod((d) => d.setInt32(E0 + 4, nn, true)))); L('element 0 A = 8', B(mod((d) => d.setInt8(E0 + 17, 8)))); L('element 0 neighbour = ne', B(mod((d) => d.setInt32(E0 + 20, ne, true))));
  L('element 0 n1 = n0', B(mod((d) => d.setInt32(E0 + 4, d.getInt32(E0, true), true))));
  { const b = new Uint8Array(16 + 96 + 36), d = new DataView(b.buffer); for (let i = 0; i < 8; i++) d.setUint8(i, 'HSHEET05'.charCodeAt(i)); d.setUint32(8, 3, true); d.setUint32(12, 1, true);
    [[1.0e-3, 0.0], [1.5e-3, 0.0], [1.0e-3, 1.0e3]].forEach(([v, u], i) => { const o = 16 + 32 * i; d.setFloat64(o, v, true); d.setFloat64(o + 8, u, true); d.setFloat64(o + 16, 300.0, true); d.setFloat64(o + 24, 1.0e5, true); });
    const o = 16 + 96; d.setInt32(o, 0, true); d.setInt32(o + 4, 1, true); d.setInt32(o + 8, 2, true); d.setInt32(o + 12, -1, true); d.setUint8(o + 16, 2); d.setInt8(o + 17, 0); d.setInt8(o + 18, 1); d.setInt8(o + 19, 2); for (let j = 0; j < 4; j++) d.setInt32(o + 20 + 4 * j, -1, true);
    L('a sheet with no volume above V0', B(b)); }
  { const NE = 300, b = new Uint8Array(16 + 128 + 36 * NE), d = new DataView(b.buffer); for (let i = 0; i < 8; i++) d.setUint8(i, 'HSHEET05'.charCodeAt(i)); d.setUint32(8, 4, true); d.setUint32(12, NE, true);
    [[1.0e-3, 0.0, 300.0, 1.0e5], [1.0e-3, 1.0e6, 310.0, 2.0e5], [1.0, 1.0e6, 310.0, 2.0e5], [1.0, 0.0, 300.0, 1.0e5]].forEach((n, i) => { for (let j = 0; j < 4; j++) d.setFloat64(16 + 32 * i + 8 * j, n[j], true); });
    for (let e = 0; e < NE; e++) { const o = 16 + 128 + 36 * e; for (let j = 0; j < 4; j++) d.setInt32(o + 4 * j, j, true); d.setUint8(o + 16, 0); d.setInt8(o + 17, 1); d.setInt8(o + 18, -1); d.setInt8(o + 19, -1); for (let j = 0; j < 4; j++) d.setInt32(o + 20 + 4 * j, -1, true); }
    L('300 elements over the whole grid', B(b)); log.push(`   words after it: nn ${M.nn} ne ${M.ne} vmin ${M.vmin} hd ${M.hd}`); }
  L('the sheet', B(bytes)); L('the sheet again', B(bytes));
  L('p_vu(NaN, 0)', M.vu(NaN_, 0.0, -1)); L('p_vu(1e-3, +Inf)', M.vu(1.0e-3, INF, -1)); L('p_ph(NaN, 0)', M.ph(NaN_, 0.0, -1)); L('p_tp(NaN, 1 atm)', M.tp(NaN_, 101325.0)); L('p_tp(300, -Inf)', M.tp(300.0, -INF)); L('p_lens(NaN, 0)', M.lens(NaN_, 0)); L('p_lens(1 atm, 2)', M.lens(101325.0, 2));
  const a1 = M.vu(1.0e-3, 0.0, -1); L('p_vu(1e-3, 0, -1) ' + name(M) + ' ' + M.OUT[0].toFixed(4) + ' K ' + M.OUT[1].toExponential(4) + ' Pa', a1); L('the same with hint 99999', M.vu(1.0e-3, 0.0, 99999)); L('the same with hint -7', M.vu(1.0e-3, 0.0, -7));
  L('p_vu(1e9, 0, -1)', M.vu(1.0e9, 0.0, -1)); L('p_c2 after a miss', M.c2()); L('p_ph(1e11, 0, -1)', M.ph(1.0e11, 0.0, -1));
  console.log('refuse:\n   ' + log.join('\n   ')); console.log('   p_refusals ' + M.refusals + '; counts ' + counts(M)); }
console.log(`audit: ${AUD.n} answered reads of the scripts. By volume and energy: the shares give the volume back within ${AUD.rv.toExponential(2)} of the element's box and the energy within ${AUD.ru.toExponential(2)}. By pressure and enthalpy: the enthalpy within ${AUD.rh.toExponential(2)} of the element's HHI - HLO, the pressure within ${AUD.rp.toExponential(2)} of its range of pressure. Shares outside 0..1: ${AUD.range}; their sum off 1 by ${AUD.sum.toExponential(2)} at most (${AUD.sum3.toExponential(2)} in a triangle whose first share is 0); T outside its nodes' range by ${AUD.tout.toExponential(2)} of itself at most`);
console.log(JSON.stringify(out));
