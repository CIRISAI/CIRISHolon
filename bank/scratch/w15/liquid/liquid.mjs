// The pair's word on law 7's own kept places, at three densities (on trial, outside the tree):
//   node liquid.mjs RULE.json [OUT.json]
// RULE.json holds "numbers": the word of a pair, kJ/mol, is numbers[0] times the sum over its four contacts of
// exp(-3 (r - 2)) and numbers[1] times exp(-3 (R - 3)), angstrom (run4i.mjs rule --out). A frame is 600 waters
// between walls or in a slab; a molecule of its middle half takes half of each pair within 9 angstrom. The push at
// places that stand still is read by drawing every pair in and out by 0.4%.
import { readFileSync, writeFileSync } from 'node:fs';
const S = '/tmp/claude-0/s/584917408965/scratchpad/', E = `${S}tmp/gap/electrons/`;
const [ruleFile, out] = process.argv.slice(2), { numbers } = JSON.parse(readFileSync(ruleFile, 'utf8'));
const K = 2330.0, N = (1.0119 / 18.015) * 1000.0;   // MPa; MPa a kJ/mol at 1.0119 g/cm3
const quantile = (v, q) => { const s = [...v].sort((a, b) => a - b), h = (s.length - 1) * q, i = Math.floor(h);
  return s[i] + ((h - i) * ((s[Math.min(i + 1, s.length - 1)]) - s[i])); };
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => { const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0) / (v.length - 1) / v.length); };
// a frame's word a molecule of the middle half at three spreads, kJ/mol, and its pairs under 3.3 angstrom
function frame(f) {
  const n = f.r.length / 9, L = f.side, at = (i, a, k) => f.r[(9 * i) + (3 * a) + k];
  const z = Array.from({ length: n }, (_, i) => at(i, 0, 2)), lo = quantile(z, 0.25), hi = quantile(z, 0.75);
  const I = z.map((v, i) => i).filter((i) => z[i] >= lo && z[i] <= hi), sum = [0, 0, 0];
  let near = 0;
  for (const i of I) {
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const d = [0, 1, 2].map((k) => at(j, 0, k) - at(i, 0, k));
      d[0] -= L * Math.round(d[0] / L); d[1] -= L * Math.round(d[1] / L);
      const D = Math.hypot(...d);
      if (!(D < 9.0 && D > 0.1)) continue;
      near += +(D < 3.3);
      [-0.004, 0.0, 0.004].forEach((s, q) => {
        // water i about its own oxygen, water j about its own, set off by the oxygens' way drawn by 1 + s
        const o = d.map((v) => v * (1.0 + s)), hA = [1, 2].map((a) => [0, 1, 2].map((k) => at(i, a, k) - at(i, 0, k)));
        const hB = [1, 2].map((a) => [0, 1, 2].map((k) => (at(j, a, k) - at(j, 0, k)) + o[k]));
        const c = [...hB.map((h) => Math.hypot(...h)), ...hA.map((h) => Math.hypot(...h.map((v, k) => v - o[k])))];
        sum[q] += (numbers[0] * c.reduce((t, r) => t + Math.exp(-3.0 * (r - 2.0)), 0))
          + (numbers[1] * Math.exp(-3.0 * (Math.hypot(...o) - 3.0)));
      });
    }
  }
  const w = sum.map((x) => (0.5 * x) / I.length);
  return { word: w[1], still: -(w[2] - w[0]) / 0.008, near: (0.5 * near) / I.length };
}
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
// a density's readings: at least three blocks, each a mean of frames
function density(name, blocks, rho) {
  const got = blocks.map((frames) => frames.map(frame)), of = (k) => got.map((b) => mean(b.map((x) => x[k])));
  const r = { name, rho, blocks: blocks.length, frames: got.flat().length, word: mean(of('word')), error: sem(of('word')),
    still: (rho / 18.015) * (1000.0 / 3.0) * mean(of('still')), stillError: (rho / 18.015) * (1000.0 / 3.0) * sem(of('still')),
    near: mean(of('near')) };
  console.log(`${name.padEnd(28)} ${rho.toFixed(4)} g/cm3, ${r.frames} frames in ${r.blocks} blocks: the word ${r.word.toFixed(4)} +- `
    + `${r.error.toFixed(4)} kJ/mol a molecule; its push at places that stand still ${r.still.toFixed(1)} +- ${r.stillError.toFixed(1)} MPa; `
    + `${r.near.toFixed(3)} pairs under 3.3 A`);
  return r;
}
const box = (file, name) => { const f = read(file), n = f.length >> 2;
  return density(name, [0, 1, 2, 3].map((b) => f.slice(b * n, (b + 1) * n)), mean(f.map((g) => g.rho))); };
const slabs = [1, 2, 3, 4, 5, 6, 7, 8].map((k) => read(`${S}tmp/walk7/out/fr_q7_${k}.json`));
const P = [box(`${E}box_zero.json`, 'between walls, the lower'), density('the thin slab, eight walks', slabs, 1.0066),
  box(`${E}box_hi.json`, 'between walls, the higher')];
// the line in the density's logarithm, each density weighed by its error
const x = P.map((p) => Math.log(p.rho)), w = P.map((p) => 1 / (p.error ** 2)), sw = w.reduce((s, v) => s + v, 0);
const xm = w.reduce((s, v, i) => s + (v * x[i]), 0) / sw, sx = w.reduce((s, v, i) => s + (v * ((x[i] - xm) ** 2)), 0);
const slope = w.reduce((s, v, i) => s + (v * (x[i] - xm) * P[i].word), 0) / sx, error = 1 / Math.sqrt(sx);
const ym = w.reduce((s, v, i) => s + (v * P[i].word), 0) / sw, off = P.map((p, i) => p.word - ym - (slope * (x[i] - xm)));
console.log(`the word's slope in the density's logarithm ${slope.toFixed(4)} +- ${error.toFixed(4)} kJ/mol; the push it adds at one `
  + `density ${(N * slope).toFixed(1)} +- ${(N * error).toFixed(1)} MPa; the density at one pressure `
  + `${((-100 * N * slope) / K).toFixed(3)} +- ${((100 * N * error) / K).toFixed(3)} %; off the line ${off.map((v) => v.toFixed(4)).join(', ')}`);
if (out) writeFileSync(out, `${JSON.stringify({ numbers, densities: P, slope, error, density: (-100 * N * slope) / K,
  densityError: (100 * N * error) / K, off })}\n`);
