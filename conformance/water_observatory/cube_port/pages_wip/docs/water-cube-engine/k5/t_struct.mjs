// Scratch: the sheet's own structure, from its packed bytes, and what a read gives back (estimates for briefs/PHASES.md).
import { readFileSync } from 'node:fs';
import { pack, Phases, lg } from './phases_model.mjs';
const path = process.argv[2] || 'sheet5.json'; const S = JSON.parse(readFileSync(path, 'utf8'));
const bytes = pack(S), M = new Phases(); if (M.boot(bytes) < 0) throw new Error("refused " + M.why); const { nn, ne, NV, NU, NT, NP, EN, EK, EA, EB, EC, OUT } = M;
const k_ = (e) => EN[4 * e + 3] < 0 ? 3 : 4;
console.log(`${path.split('/').pop()}: ${nn} nodes, ${ne} elements (${EK.filter((x) => x === 0).length} one-phase, ${EK.filter((x) => x === 1).length} two-phase, ${EK.filter((x) => x === 2).length} triple), ${bytes.length} bytes`);
// 1. the distinct corners of an element, its signed area in (v, u) scaled by its box, tie-lines
let inverted = 0, flat = 0, tie = 0, tri = 0, minArea = 1e9, degen = 0;
const edges = new Map();
for (let e = 0; e < ne; e++) {
  const k = k_(e), ns = []; for (let j = 0; j < k; j++) { const n = EN[4 * e + j]; if (ns.length === 0 || (n !== ns[ns.length - 1])) ns.push(n); } if (ns.length > 1 && ns[0] === ns[ns.length - 1]) ns.pop();
  if (ns.length < k) degen++;
  let vlo = 1e300, vhi = -1e300, ulo = 1e300, uhi = -1e300; for (const n of ns) { vlo = Math.min(vlo, NV[n]); vhi = Math.max(vhi, NV[n]); ulo = Math.min(ulo, NU[n]); uhi = Math.max(uhi, NU[n]); }
  let a2 = 0; for (let j = 0; j < ns.length; j++) { const p = ns[j], q = ns[(j + 1) % ns.length]; a2 += ((NV[p] - vlo) / (vhi - vlo)) * ((NU[q] - ulo) / (uhi - ulo)) - ((NV[q] - vlo) / (vhi - vlo)) * ((NU[p] - ulo) / (uhi - ulo)); }
  if (a2 < 0) inverted++; if (a2 === 0) flat++; if (Math.abs(a2) < minArea) minArea = Math.abs(a2);
  for (let j = 0; j < ns.length; j++) { const p = ns[j], q = ns[(j + 1) % ns.length], key = p < q ? p * 65536 * 16 + q : q * 65536 * 16 + p; edges.set(key, (edges.get(key) || 0) + 1); }
  if (EK[e] === 1) { const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3]; if (!(NT[a] === NT[d] && NP[a] === NP[d] && NT[b] === NT[c] && NP[b] === NP[c])) tie++; }
  if (EK[e] === 2) { const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2]; if (!(NT[a] === NT[b] && NT[a] === NT[c] && NP[a] === NP[b] && NP[a] === NP[c])) tri++; }
}
let once = 0, twice = 0, more = 0; for (const c of edges.values()) { if (c === 1) once++; else if (c === 2) twice++; else more++; }
console.log(`elements turned the other way ${inverted}, of no area ${flat}, with a corner repeated ${degen}; smallest area as a share of its box ${(minArea / 2).toExponential(2)}`);
console.log(`edges: ${twice} shared by two elements, ${once} on the outline, ${more} shared by more than two; lenses whose ends differ in T or p ${tie}; triples whose corners differ ${tri}`);
// nodes with the same (v, u) under different indices: do they agree in T and p?
{ const m = new Map(); let dup = 0, dis = 0, disT = 0, wp = 0; for (let i = 0; i < nn; i++) { const key = NV[i] + ',' + NU[i]; if (m.has(key)) { dup++; const j = m.get(key); if (NT[i] !== NT[j]) disT++; if (NP[i] !== NP[j]) { dis++; wp = Math.max(wp, Math.abs(NP[i] - NP[j]) / NP[j]); } } else m.set(key, i); }
  console.log(`nodes that repeat another's (v, u): ${dup}; of them differing in T ${disT}, in p ${dis} (worst share ${wp.toExponential(2)})`); }
// 2. the sound speed squared at nine places of every four-node element
{ let neg = 0, nan = 0, zero = 0, n = 0, worst = 0, we = -1; const byPh = {};
  for (let e = 0; e < ne; e++) { if (k_(e) === 3) continue;
    for (const s of [0.1, 0.5, 0.9]) for (const t of [0.1, 0.5, 0.9]) { M.fill(e, s, t); M.last = e; const c = M.c2(); n++; if (!(c === c)) nan++; else if (c < 0) { neg++; if (c < worst) { worst = c; we = e; } } else if (c === 0) zero++;
      if (EK[e] === 0 && c > 0) { const a = EA[e], w = Math.sqrt(c); const r = byPh[a] || (byPh[a] = [1e9, 0]); if (w < r[0]) r[0] = w; if (w > r[1]) r[1] = w; } } }
  console.log(`sound speed squared at ${n} places: below zero ${neg}${neg ? ' (worst ' + worst.toExponential(3) + ' in element ' + we + ', kind ' + EK[we] + ', phases ' + EA[we] + ',' + EB[we] + ')' : ''}, zero ${zero}, not a number ${nan}`);
  console.log('  one-phase sound speeds, m/s: ' + Object.keys(byPh).map((a) => `${S.phases[a]} ${byPh[a][0].toFixed(0)}..${byPh[a][1].toFixed(0)}`).join('; ')); }
// 3. what a read gives back: the asked point against the phases' shares, as a share of the element's box
{ let seed = 777; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  let wv = 0, wu = 0, wh = 0, wp = 0, n = 0, n2 = 0, off = 0, wsum = 0, wT = 0, outside = 0;
  for (let it = 0; it < 400000; it++) {
    const e = Math.floor(rnd() * ne), k = k_(e); let w = [], sum = 0; for (let j = 0; j < k; j++) { const x = it % 11 === 0 ? (rnd() < 0.5 ? 0 : rnd()) : rnd(); w.push(x); sum += x; } if (sum === 0) continue;
    let v = 0, u = 0, vlo = 1e300, vhi = -1e300, ulo = 1e300, uhi = -1e300, Tlo = 1e300, Thi = -1e300, plo = 1e300, phi = -1e300;
    for (let j = 0; j < k; j++) { const i = EN[4 * e + j]; v += w[j] / sum * NV[i]; u += w[j] / sum * NU[i]; }
    const q = M.vu(v, u, -1); if (q < 0) { off++; continue; } n++;
    const kq = k_(q); for (let j = 0; j < kq; j++) { const i = EN[4 * q + j]; vlo = Math.min(vlo, NV[i]); vhi = Math.max(vhi, NV[i]); ulo = Math.min(ulo, NU[i]); uhi = Math.max(uhi, NU[i]); Tlo = Math.min(Tlo, NT[i]); Thi = Math.max(Thi, NT[i]); plo = Math.min(plo, NP[i]); phi = Math.max(phi, NP[i]); }
    const vv = OUT[5] * OUT[8] + OUT[6] * OUT[9] + OUT[7] * OUT[10], uu = OUT[5] * OUT[11] + OUT[6] * OUT[12] + OUT[7] * OUT[13];
    wv = Math.max(wv, Math.abs(vv - v) / (vhi - vlo)); wu = Math.max(wu, Math.abs(uu - u) / (uhi - ulo)); wsum = Math.max(wsum, Math.abs(OUT[5] + OUT[6] + OUT[7] - 1));
    if (OUT[0] < Tlo - 1e-12 * Thi || OUT[0] > Thi * (1 + 1e-12) || OUT[1] < plo * (1 - 1e-12) || OUT[1] > phi * (1 + 1e-12) || OUT[5] < 0 || OUT[6] < 0 || OUT[7] < 0) outside++;
    const T = OUT[0], p = OUT[1], h = u + p * v;
    const r = M.ph(p, h, -1); if (r < 0) { off++; continue; } n2++;
    const hh = OUT[5] * (OUT[11] + p * OUT[8]) + OUT[6] * (OUT[12] + p * OUT[9]) + OUT[7] * (OUT[13] + p * OUT[10]);
    wh = Math.max(wh, Math.abs(hh - h) / (Math.abs(h) + p * v + 1e3)); wp = Math.max(wp, Math.abs(OUT[1] - p) / p); wT = Math.max(wT, Math.abs(OUT[0] - T));
  }
  console.log(`${n} reads by (v, u): the shares give the asked volume back within ${wv.toExponential(2)} of the element's width and the energy within ${wu.toExponential(2)} of its height; shares sum to 1 within ${wsum.toExponential(2)}; T, p or a share outside its element's range ${outside}; off ${off}`);
  console.log(`${n2} of them read again by (p, h): enthalpy back within ${wh.toExponential(2)}, pressure within ${wp.toExponential(2)}, temperature within ${wT.toExponential(2)} K`); }
// 4. the pressure's step across the dense side of a vapour lens, at the middle of the side
{ let worst = 0, we = -1, wT = 0;
  for (let e = 0; e < ne; e++) { if (EK[e] !== 1 || EA[e] !== 0) continue; const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3]; if (b === c || NP[a] === NP[b]) continue;
    const pl = (0.5 * NP[a] * NV[a] + 0.5 * NP[b] * NV[b]) / (0.5 * NV[a] + 0.5 * NV[b]), pd = 0.5 * (NP[d] + NP[c]); const r = Math.abs(pd - pl) / pl; if (r > worst) { worst = r; we = e; wT = 0.5 * (NT[a] + NT[b]); } }
  console.log(`the pressure's step across the dense side of a vapour lens, at the side's middle: worst ${worst.toExponential(2)} of the pressure (element ${we}, ${wT.toFixed(2)} K)`); }
// 5. cost in this model
{ const N = 2e6, vs = new Float64Array(4096), us = new Float64Array(4096), hs = new Int32Array(4096), ps = new Float64Array(4096), hh = new Float64Array(4096); let seed = 5; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < 4096; i++) { for (;;) { const e = Math.floor(rnd() * ne); if (k_(e) === 3) continue; M.fill(e, rnd(), rnd()); const v = OUT[5] * OUT[8] + OUT[6] * OUT[9], u = OUT[5] * OUT[11] + OUT[6] * OUT[12]; const q = M.vu(v, u, -1); if (q < 0) continue; vs[i] = v; us[i] = u; hs[i] = q; ps[i] = OUT[1]; hh[i] = u + OUT[1] * v; break; } }
  for (let rep = 0; rep < 2; rep++) {
    let t0 = performance.now(), x = 0; for (let i = 0; i < N; i++) x += M.vu(vs[i & 4095], us[i & 4095], hs[i & 4095]); const a = (performance.now() - t0) * 1e6 / N;
    t0 = performance.now(); for (let i = 0; i < N; i++) x += M.vu(vs[i & 4095], us[i & 4095], -1); const b = (performance.now() - t0) * 1e6 / N;
    t0 = performance.now(); for (let i = 0; i < N; i++) x += M.ph(ps[i & 4095], hh[i & 4095], -1); const c = (performance.now() - t0) * 1e6 / N;
    t0 = performance.now(); for (let i = 0; i < 2000; i++) x += M.tp(300 + (i % 200), 101325 * (1 + i % 7)); const d = (performance.now() - t0) * 1e3 / 2000;
    if (rep) console.log(`this model, a read: by (v, u) with the right hint ${a.toFixed(0)} ns, searched ${b.toFixed(0)} ns; by (p, h) searched ${c.toFixed(0)} ns; the state at a temperature and a pressure ${d.toFixed(0)} us`); } }
