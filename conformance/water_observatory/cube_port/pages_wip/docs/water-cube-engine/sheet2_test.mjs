import { loadSheet } from './sheet2.mjs';
const sh = loadSheet(new URL('./' + (process.argv[2] || 'sheet4.json'), import.meta.url).pathname);
const { OUT } = sh; const PH = sh.S.phases;
const lab = (e) => e < 0 ? 'OFF THE SHEET' : `kind ${sh.EK[e]} [${[sh.EA[e], sh.EB[e], sh.EC[e]].filter((x) => x >= 0).map((x) => PH[x]).join(' + ')}] T ${OUT[0].toFixed(3)} K p ${OUT[1].toPrecision(6)} Pa v ${OUT[2].toPrecision(6)} x ${OUT[5].toFixed(4)} ${OUT[6].toFixed(4)} ${OUT[7].toFixed(4)}`;
console.log(`nodes ${sh.nn}, elements ${sh.ne}`);
const tp = (name, T, p) => { const q = sh.stateTP(T, p); if (!q) { console.log(name.padEnd(30), 'no state'); return; } const e = sh.readVU(q.v, q.u, -1); console.log(name.padEnd(30), `rho ${(1 / q.v).toFixed(3)} u ${q.u.toFixed(0)} | back by (v,u): ${lab(e)}`); };
tp('liquid 300 K 1 atm', 300, 101325);
tp('liquid 277 K 1 atm', 277, 101325);
tp('liquid 300 K 1000 MPa', 300, 1e9);
tp('ice VI 305 K 1216 MPa', 305, 1.216e9);
tp('liquid 330 K 1216 MPa', 330, 1.216e9);
tp('ice VII 440 K 5066 MPa', 440, 5.066e9);
tp('liquid 560 K 5066 MPa', 560, 5.066e9);
tp('steam 400 K 1 atm', 400, 101325);
tp('ice Ih 260 K 1 atm', 260, 101325);
tp('ice Ih 210 K 100 Pa', 210, 100);
tp('supercritical 665 K 26.3 MPa', 665, 26.3e6);
tp('ice V 265 K 500 MPa', 265, 5e8);
// along the 1 atm isobar: where it boils and freezes
for (const u of [-400e3, -200e3, 0, 200e3, 419e3, 1500e3, 2506e3, 2600e3]) { const e = sh.readPU(101325, u, -1); console.log(`1 atm, u ${String(u).padStart(8)}:`, lab(e)); }
// coverage: random points; each must lie in exactly one element (count overlaps by brute force on a sample)
let rnd = 12345; const R = () => (rnd = (rnd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
let n = 0, zero = 0, multi = 0, back = 0, worstT = 0, worstP = 0;
for (let i = 0; i < 4000; i++) {
  const e0 = Math.floor(R() * sh.ne); const a = sh.EN[4 * e0], b = sh.EN[4 * e0 + 1], c = sh.EN[4 * e0 + 2], d = sh.EN[4 * e0 + 3];
  let v, u; const s = R(), t = R();
  if (d < 0) { let w1 = R(), w2 = R(); if (w1 + w2 > 1) { w1 = 1 - w1; w2 = 1 - w2; } v = sh.NV[a] + w1 * (sh.NV[b] - sh.NV[a]) + w2 * (sh.NV[c] - sh.NV[a]); u = sh.NU[a] + w1 * (sh.NU[b] - sh.NU[a]) + w2 * (sh.NU[c] - sh.NU[a]); }
  else { const w0 = (1 - s) * (1 - t), w1 = s * (1 - t), w2 = s * t, w3 = (1 - s) * t; v = w0 * sh.NV[a] + w1 * sh.NV[b] + w2 * sh.NV[c] + w3 * sh.NV[d]; u = w0 * sh.NU[a] + w1 * sh.NU[b] + w2 * sh.NU[c] + w3 * sh.NU[d]; }
  let cnt = 0; for (let e = 0; e < sh.ne; e++) if (sh.inVU(e, v, u)) cnt++;
  n++; if (cnt === 0) zero++; if (cnt > 1) multi++;
  const e1 = sh.readVU(v, u, -1); if (e1 < 0) continue; const T1 = OUT[0], p1 = OUT[1];
  if (d >= 0) { const e2 = sh.readPU(p1, u, -1); if (e2 >= 0) { back++; worstT = Math.max(worstT, Math.abs(OUT[0] - T1)); worstP = Math.max(worstP, Math.abs(OUT[2] / v - 1)); } }
}
console.log(`${n} random states: in no element ${zero}, in more than one ${multi}; read back along the isobar ${back}, worst T gap ${worstT.toExponential(2)} K, worst v gap ${worstP.toExponential(2)}`);
let hint = -1; const t0 = performance.now(); let off = 0; const N = 2e6;
for (let i = 0; i < N; i++) { const v = 1 / (990 + 15 * Math.sin(i * 1e-5)), u = 2e4 + 1e5 * (0.5 + 0.5 * Math.sin(i * 1.3e-5)); hint = sh.readVU(v, u, hint); if (hint < 0) off++; }
const t1 = performance.now(); hint = -1;
for (let i = 0; i < N; i++) { const u = 2e4 + 1e5 * (0.5 + 0.5 * Math.sin(i * 1.3e-5)); hint = sh.readPU(101325 * (1 + 0.5 * Math.sin(i * 1e-5)), u, hint); if (hint < 0) off++; }
const t2 = performance.now();
console.log(`${((t1 - t0) / N * 1e6).toFixed(0)} ns a read by (v,u); ${((t2 - t1) / N * 1e6).toFixed(0)} ns a read by (p,u); off ${off}`);
