// N2's walks (water_runs/notes/BATHS2.md): the heats of 120 waters under the baths' noise alone, and the velocities'
// fourth moments, in this file's own arithmetic. The gate calls it (gate5g.mjs).
// usage: node heats5g.mjs [kernel_s5g.wasm]              four walks side by side, and a line of JSON
//        node heats5g.mjs [kernel_s5g.wasm] --one seed   one walk and its line
// A walk is 120 waters of law 7 at 300 K, coins, widths of zero, no steer, the rates that N5 has, a step of 5 fs:
// 1 ps from the lattice as S5s walks, 2 ps under the noise unread, then 70 ps in 14 blocks. The heats are g_read's,
// the mean of a kind's heats before the draw and after it. The moments are of the velocities at every 10th step.
// The errors are of the 56 blocks of 5 ps. The first text walked 20 ps by one seed, where a turning's own error is
// 1.4 K beside a bar of 1.5 K; the length was changed after that reading, and the bar was not.
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5g.mjs';
import { RATES } from './step_time5g.mjs';

const me = fileURLToPath(import.meta.url), args = process.argv.slice(2);
export const SEEDS = [9, 21, 33, 45], PS = 70, BLOCKS = 14, TAU = 0.005, GAP = 10;
const sum = (v) => v.reduce((a, b) => a + b, 0.0), mean = (v) => sum(v) / v.length;
const sem = (v) => Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length * (v.length - 1)));
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), less = (a, b) => a.map((x, i) => x - b[i]);
const over = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
const sites = (r, q) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => r[(9 * q) + (3 * s) + x]));
const centre = (p, w) => [0, 1, 2].map((x) => ((w[0] * p[0][x]) + (w[1] * p[1][x]) + (w[2] * p[2][x])) / sum(w));
// a molecule's travel and its turnings about its own axes from its sites' places and velocities:
// [Vx, Vy, Vz, wx, wy, wz]
const motionOf = (p, v, w, inertia) => {
  const c = centre(p, w), vc = centre(v, w), unit = (a) => a.map((x) => x / Math.sqrt(dot(a, a)));
  const ex = unit(less(p[1], p[2])), ez = unit(less(p[1].map((x, i) => 0.5 * (x + p[2][i])), p[0]));
  const own = [ex, over(ez, ex), ez], l = [0, 0, 0];
  for (let a = 0; a < 3; a++) over(less(p[a], c), less(v[a], vc)).forEach((x, i) => { l[i] += w[a] * x; });
  return [...vc, ...own.map((e, k) => dot(l, e) / inertia[k])];
};

function one(wasm, seed) {
  const m = S.column(S.seven(new WebAssembly.Module(readFileSync(wasm))), 1, 300.0), { X } = m, n = X.m_n();
  S.need(X.o_beat(TAU, 1, 1) === 0 && X.k_steps(200) === 0, 'the start', m);
  S.spread(m, { kind: 1, seed, widths: [0, 0, 0, 0], hold: 0.0, every: 0, mode: 1, bath: RATES });
  S.need(X.k_steps(Math.round(2.0 / TAU)) === 0, 'k_steps', m);
  const w = [0, 1, 2].map((s) => m.d.getFloat64(0x1E8F900 + 32 + (8 * s), true));
  const inertia = S.READ.moments.map((k) => X.g_read(k)), heats = [], fourth = [];
  for (let b = 0; b < BLOCKS; b++) {
    const from = S.marks(m), s2 = [0, 0, 0, 0], s4 = [0, 0, 0, 0], count = [0, 0, 0, 0];
    for (let i = 0; i < Math.round(PS / (BLOCKS * TAU * GAP)); i++) {
      S.need(X.k_steps(GAP) === 0, 'k_steps', m);
      const [r, v] = [S.nine(m, S.R5), S.nine(m, S.V5)];
      for (let q = 0; q < n; q++) {
        motionOf(sites(r, q), sites(v, q), w, inertia).forEach((x, j) => {
          const k = j < 3 ? 0 : j - 2;
          s2[k] += x * x; s4[k] += x ** 4; count[k]++;
        });
      }
    }
    heats.push(S.heats(m, from));
    fourth.push([0, 1, 2, 3].map((k) => (s4[k] / count[k]) / ((s2[k] / count[k]) ** 2)));
  }
  return { heats, fourth };
}
if (process.argv[1] === me) {
  const at = args.indexOf('--one'), wasm = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--one')
    ?? join(dirname(me), 'kernel_s5g.wasm'));
  if (at >= 0) console.log(JSON.stringify(one(wasm, Number(args[at + 1]))));
  else {
    const walks = await Promise.all(SEEDS.map((seed) => new Promise((done, stop) => {
      const c = spawn(process.execPath, [me, wasm, '--one', String(seed)], { stdio: ['ignore', 'pipe', 'inherit'] });
      let text = '';
      c.stdout.on('data', (x) => { text += x; });
      c.on('close', (code) => (code === 0 ? done(JSON.parse(text)) : stop(new Error(`seed ${seed} ended ${code}`))));
    })));
    const told = (name) => [0, 1, 2, 3].map((k) => {
      const v = walks.flatMap((x) => x[name].map((b) => b[k]));
      return [mean(v), sem(v)];
    });
    console.log(JSON.stringify({ heats: told('heats'), fourth: told('fourth') }));
  }
}
