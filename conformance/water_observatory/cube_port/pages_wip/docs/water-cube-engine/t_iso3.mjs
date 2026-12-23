// Scratch: the constant-pressure solve against states known to be on the sheet.
import { Flow, sheet, A, AZ } from './flow2.mjs';
const F = new Flow(3, 3, A, AZ, {}); const O = sheet.OUT, B = sheet.bounds;
let n = 0, bad = 0, far = 0, worstRes = 0, shown = 0, farShown = 0; const NPR = 260, NUU = 400;
for (let i = 0; i <= NPR; i++) {
  const PLO = +(process.argv[2] || 10); const p = PLO * Math.pow(B.pmax / PLO, (i + 0.61) / (NPR + 1)); F.pamb = p;
  for (let j = 0; j <= NUU; j++) {
    const u = B.umin + (B.umax - B.umin) * (j + 0.23) / (NUU + 1); const e0 = sheet.readPU(p, u, -1); if (e0 < 0) continue;
    const v = O[2], T = O[0], h = u + p * v, k0 = sheet.EK[e0], a0 = sheet.EA[e0];
    for (const vg of [v, 1e-3, 7e-4, 2.845e-3, 50, v * 1.3, v * 0.7]) {
      n++; const e = F.isobar(h, vg, -1);
      if (e < 0) { bad++; if (shown++ < 8) console.log(`fail p ${p.toExponential(4)} u ${u.toFixed(0)} T ${T.toFixed(2)} v ${v.toExponential(4)} kind ${k0}:${a0} guess ${vg.toExponential(3)}`); continue; }
      const res = Math.abs(F.uSol + p * O[2] - h); if (res > worstRes) worstRes = res;
      if (Math.abs(F.uSol - u) > 1e-6 * (Math.abs(u) + 1e3) || Math.abs(O[2] / v - 1) > 1e-6) { far++; if (farShown++ < 8) console.log(`other root p ${p.toExponential(4)} u ${u.toFixed(1)} -> ${F.uSol.toFixed(1)} v ${v.toExponential(5)} -> ${O[2].toExponential(5)} T ${T.toFixed(2)} -> ${O[0].toFixed(2)} kind ${k0}:${a0} -> ${sheet.EK[e]}:${sheet.EA[e]} res ${res.toExponential(2)}`); }
    }
  }
}
console.log(`${n} solves: ${bad} failed, ${far} ended on another state; worst miss ${worstRes.toExponential(2)} J/kg; reads a solve ${(F.reads / n).toFixed(2)}; ladders ${F.ladders}`);
