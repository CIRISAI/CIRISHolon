// What the hearers and the reader share: the kept places, the middle half, a spread, the densities.
import { readFileSync, readdirSync, existsSync, appendFileSync, writeFileSync } from 'node:fs';
export const HERE = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces/', FRAMES = `${HERE}frames/`, HEARD = `${HERE}heard/`;
export const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/';
export const BOHR = 0.529177210903, KJ = 2625.499639479163, HEAVY = 18.015 * 1.66053907, MOLAR = 18.015;
export const SETS = ['zero', 'mid', 'hi'], DS = 0.004;
// the boxes that stand whole: a box's file is whole when boxes.log holds its line. { name, set, seed, file }
export const boxes = () => { const log = existsSync(`${HERE}boxes.log`) ? readFileSync(`${HERE}boxes.log`, 'utf8') : ''; return readdirSync(FRAMES).filter((f) => /^box_(zero|mid|hi)_\d+\.json$/.test(f)).sort()
  .map((f) => { const [, set, seed] = /^box_(\w+)_(\d+)\.json$/.exec(f); return { name: `${set}_${seed}`, set, seed: Number(seed), file: `${FRAMES}${f}` }; }).filter((b) => log.includes(`\n${b.name}: `) || log.startsWith(`${b.name}: `)); };
export const framesOf = (box) => JSON.parse(readFileSync(typeof box === 'string' ? box : box.file, 'utf8'));
// the middle half of a frame by the oxygens' heights: n / 2 molecules, and the density of the layer that holds them, g/cm3
export function middleOf(f) {
  const n = f.r.length / 9, z = Array.from({ length: n }, (_, i) => f.r[(9 * i) + 2]), zs = z.slice().sort((a, b) => a - b);
  const lo = zs[Math.floor(n / 4)], hi = zs[Math.floor((3 * n) / 4)], mid = [];
  for (let i = 0; i < n; i++) if (z[i] >= lo && z[i] < hi) mid.push(i);
  return { mid, lo, hi, rho: (mid.length * HEAVY) / (f.side * f.side * (hi - lo)) };
}
// the neighbours of molecule i whose oxygens stand under `reach` angstrom, images along x and y: { j, d, r }, d from i's oxygen to j's
export function nearOf(f, i, reach) {
  const n = f.r.length / 9, L = f.side, out = [], x = f.r[9 * i], y = f.r[(9 * i) + 1], z = f.r[(9 * i) + 2];
  for (let j = 0; j < n; j++) {
    if (j === i) continue;
    let dx = f.r[9 * j] - x, dy = f.r[(9 * j) + 1] - y; const dz = f.r[(9 * j) + 2] - z;
    if (dz > reach || dz < -reach) continue;
    dx -= L * Math.round(dx / L); dy -= L * Math.round(dy / L);
    const r = Math.hypot(dx, dy, dz);
    if (r < reach) out.push({ j, d: [dx, dy, dz], r });
  }
  return out.sort((a, b) => a.r - b.r);
}
// a water's three atoms about its own oxygen, angstrom
export const bodyOf = (f, i) => { const o = 9 * i, r = f.r; return [[0, 0, 0], [r[o + 3] - r[o], r[o + 4] - r[o + 1], r[o + 5] - r[o + 2]], [r[o + 6] - r[o], r[o + 7] - r[o + 1], r[o + 8] - r[o + 2]]]; };
// lines of a heard file: one a frame
export const heardFile = (piece) => `${HEARD}${piece}.jsonl`;
export const heardOf = (piece) => (existsSync(heardFile(piece)) ? readFileSync(heardFile(piece), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
export const hear = (piece, line) => appendFileSync(heardFile(piece), `${JSON.stringify(line)}\n`);
export const begin = (piece) => writeFileSync(heardFile(piece), '');
export const cpu = () => { const q = process.cpuUsage(); return (q.user + q.system) / 1e6; };
export const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
export const sem = (v) => (v.length > 1 ? Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1))) : NaN);
// the jackknife's doubt of a reading from its values with each of g groups left out in turn: sqrt((g - 1) / g sum (t_k - mean)^2)
export const jack = (t, f = (t.length - 1) / t.length) => Math.sqrt(f * t.reduce((s, x) => s + ((x - mean(t)) ** 2), 0));
