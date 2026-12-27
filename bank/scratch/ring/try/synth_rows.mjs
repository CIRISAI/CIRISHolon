// a dry test of ring5i.mjs's readers on made rows (scratch only; no reading of a walk)
import { writeFileSync } from 'node:fs';
import * as RI from '/tmp/claude-0/s/584917408965/scratchpad/wt/b_ring/engine/kernel/ring5i.mjs';
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed / 2147483648) - 0.5; };
const ser = (m, w, n = 30) => Array.from({ length: n }, () => m + (w * rnd()));
const ring = (name, side, rho, push, P = 8, law = 'q', T = 240, liquid = false) => {
  const series = { rho: ser(rho, 0.01), push: ser(push, 80), U: ser(-55, 0.2), K: ser(9.4, 0.1) };
  const b = (v) => RI.blocks(RI.kept(v));
  return { name, law, P, T, side, rise: 1, liquid, count: 600, ps: 30, dt: 0.005, rho: b(series.rho), U: b(series.U),
    K: b(series.K), push: b(series.push), series, ring: 'HASH' };
};
const classical = (name, side, rho, push, law = 'q', T = 240, liquid = false) => ({ ...ring(name, side, rho, push, 1, law, T,
  liquid), classical: true, K: [3 * 0.0083144626 * T, 0],
  heard: { parts: 5, span: 5, a: [4.9 + (side - 22) * 0.3, 0.02], e: [8.7, 0.03], a4: [4.2, 0.02], e4: [6.8, 0.03],
    a8: [4.7, 0.02], e8: [8.1, 0.03], lack4: [[0.7 + (side - 22) * 0.1, 0.01], [1.9, 0.02]], lack8: [[0.2 + (side - 22) * 0.03, 0.005], [0.6, 0.01]] } });
const rows = [ring('q8_220_dense', 22, 0.9375, 62), ring('q8_220_light', 22, 0.9372, 58), ring('q8_223_dense', 22.3, 0.9222, -76),
  ring('q8_223_light', 22.3, 0.9225, -80), classical('cq_220', 22, 0.9600, -20), classical('cq_223', 22.3, 0.9450, -150),
  ring('q4_220', 22, 0.9400, 70, 4), ring('q4_223', 22.3, 0.9260, -60, 4),
  ring('s4_liq', 29.5, 0.98, -20, 4, '7', 300, true), classical('c7_liq', 29.5, 1.007, 5, '7', 300, true)];
const out = RI.ice(rows, 'HASH');
console.log(JSON.stringify({ fails: out.fails, rest: out.rest, s22: out.sides['22'].push, s223: out.sides['22.3'].push }));
writeFileSync(process.argv[2], rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
