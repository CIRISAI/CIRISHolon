// diffusion.mjs -- mean square displacement of one walker under the paper's read, exact mode channel.
// usage: node diffusion.mjs <N points per 2 pi per axis> <T beats> [case,case,...] [gamma]
// A walker starts on one cell with a mixed spin. N is the k-grid per 2 pi of each k_a: the lead's "k-grid G" is G = 2 N.
// Equivalent statement of the grid: paths that end a multiple of N cells apart interfere (a box of N cells, twisted by pi
// on the midpoint grid, periodic on the gamma grid).
import { SCHED, moments } from './rw_lib.mjs';
const N = Number(process.argv[2] ?? 8), T = Number(process.argv[3] ?? 40);
const which = (process.argv[4] ?? 'engine,fresh60,kept12,fresh12,bit').split(',');
const gamma = process.argv[5] === 'gamma';
const offs = process.env.OFF ? process.env.OFF.split(',').map(Number) : null;
const picks = [1, 2, 3, 5, 10, 15, 20, 30, 40, 60, 80, 120, 160].filter((t) => t <= T);
console.log(`# grid N=${N} per 2pi per axis (${offs ? 'offsets ' + offs.join(' ') : gamma ? 'gamma-centred' : 'midpoint'}), lead's G=${2 * N}; T=${T} beats; start: one cell, mixed spin; h=5e-4`);
for (const name of which) {
  const sch = SCHED[name]();
  const t0 = Date.now();
  const r = moments({ sch, N, T, gamma, offs });
  console.log(`\n## ${name}: ${sch.name}   [${((Date.now() - t0) / 1000).toFixed(1)} s]`);
  console.log('beat  norm-1      <x>      <y>      <z>      <x^2>      <y^2>      <z^2>     <xy>     <yz>     <zx>   D_slope(x,y,z; mean) cells^2/frame   D_avg   alpha');
  for (const t of picks) {
    const x = r[t], p = r[t - 1];
    const ds = [0, 1, 2].map((a) => (x.m2[a] - p.m2[a]) / 6);
    const mean = (x.m2[0] + x.m2[1] + x.m2[2]) / 3, meanP = (p.m2[0] + p.m2[1] + p.m2[2]) / 3;
    // local exponent: d ln<r^2> / d ln t, centred where possible
    let alpha = NaN;
    if (t > 1 && t < T) { const nx = r[t + 1]; const mN = (nx.m2[0] + nx.m2[1] + nx.m2[2]) / 3; alpha = Math.log(mN / meanP) / Math.log((t + 1) / (t - 1)); }
    else if (t > 1) alpha = Math.log(mean / meanP) / Math.log(t / (t - 1));
    console.log(`${String(t).padStart(4)} ${(x.norm - 1).toExponential(1).padStart(8)} ${x.m1.map((v) => v.toFixed(4).padStart(8)).join(' ')} ${x.m2.map((v) => v.toFixed(4).padStart(10)).join(' ')} ${x.cross.map((v) => v.toFixed(4).padStart(8)).join(' ')}   ${ds.map((v) => v.toFixed(5)).join(' ')}; ${((mean - meanP) / 6).toFixed(5)}   ${(mean / (6 * t)).toFixed(5)}  ${alpha.toFixed(4)}`);
  }
}
