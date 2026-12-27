// The seven sums of a pair's places that W15's rules are made of, a molecule of the middle half, at three spreads.
//   node hear_w15.mjs [FILE.json NAME]     with no file: every frame of every box, to heard/w15.jsonl
// A pair under 9 A of the oxygens gives its four contacts O...H, c, and its oxygens' distance R, angstrom:
//   c2, c3, c4 = sum exp(-k (c - 2)); R2, R3, R4 = exp(-k (R - 3)); r6 = (3 / R)^6; and how many pairs stand under 3.3 A.
// A line: { box, q, rho, F: the eight sums, half a pair to each water, D: their slope in a spread of every oxygen's line, s }
import * as L from './lib.mjs';
const NAMES = ['c2', 'c3', 'c4', 'R2', 'R3', 'R4', 'r6', 'n33'];
export function sums(f) {
  const { mid, rho } = L.middleOf(f), out = [-L.DS, 0, L.DS].map(() => new Float64Array(8));
  for (const i of mid) {
    const A = L.bodyOf(f, i);
    for (const { j, d, r } of L.nearOf(f, i, 9.0)) {
      const Bw = L.bodyOf(f, j);
      [-L.DS, 0, L.DS].forEach((s, q) => {
        const o = d.map((x) => x * (1 + s)), R = r * (1 + s), F = out[q];
        const c = [1, 2].flatMap((k) => [Math.hypot(o[0] + Bw[k][0], o[1] + Bw[k][1], o[2] + Bw[k][2]), Math.hypot(A[k][0] - o[0], A[k][1] - o[1], A[k][2] - o[2])]);
        for (const x of c) { F[0] += Math.exp(-2 * (x - 2)); F[1] += Math.exp(-3 * (x - 2)); F[2] += Math.exp(-4 * (x - 2)); }
        F[3] += Math.exp(-2 * (R - 3)); F[4] += Math.exp(-3 * (R - 3)); F[5] += Math.exp(-4 * (R - 3)); F[6] += (3 / R) ** 6; F[7] += R < 3.3 ? 1 : 0;
      });
    }
  }
  const k = 0.5 / mid.length;
  return { rho, F: Array.from(out[1], (x) => x * k), D: Array.from(out[2], (x, a) => ((x - out[0][a]) * k) / (2 * L.DS)) };
}
if (process.argv[1].endsWith('/hear_w15.mjs')) {
  const one = process.argv[2];
  if (one) {
    const fs = L.framesOf(one), rule = JSON.parse((await import('node:fs')).readFileSync(`${L.HERE}../../electrons/rules.json`, 'utf8'));
    const all = fs.map(sums), say = (x) => { const [nm, c] = rule[x]; const u = all.map((a) => nm.reduce((s, n, k) => s + (c[k] * a.F[NAMES.indexOf(n)]), 0)), p = all.map((a) => nm.reduce((s, n, k) => s + (c[k] * a.D[NAMES.indexOf(n)]), 0)); return [L.mean(u), L.mean(p)]; };
    const rho = L.mean(fs.map((f) => f.rho));
    console.log(`${process.argv[3] ?? one}: ${fs.length} frames, ${rho.toFixed(4)} g/cm3; ` + ['inner', 'light', 'both'].map((x) => { const [u, p] = say(x); return `${x} ${u.toFixed(4)} kJ/mol, ${(-(rho / L.MOLAR) * (1000 / 3) * p).toFixed(1)} MPa at still places`; }).join('; ') + `; ${L.mean(all.map((a) => a.F[7])).toFixed(3)} pairs under 3.3 A; ${L.cpu().toFixed(2)} s of processor`);
  } else {
    L.begin('w15'); const t0 = L.cpu(); let n = 0;
    for (const b of L.boxes()) L.framesOf(b).forEach((f, q) => { const s = sums(f); L.hear('w15', { box: b.name, q, rho: s.rho, F: s.F, D: s.D }); n++; });
    console.log(`${n} frames heard, ${(L.cpu() - t0).toFixed(0)} s; the sums are ${NAMES.join(', ')}`);
  }
}
