// Line spread B, task B5: each molecule's own widths beside the count's widths on the same walk of law 7's ice.
// The start, the baths and the spread are walk5g.mjs's, copied: this host changes none of the tier's files.
// usage: node b_count.mjs NAME KELVIN PS HOT --side A [--mode spread|classical] [--seed n] [--out DIR]
//   The ice of 600 molecules at --side is warmed over a fifth of HOT ps, then walks PS ps at 5 fs under the four
//   baths with each molecule's own widths, coins. The count (S5n's, in the module) hears every step of it in parts
//   of 5 ps, 1,000 takes: u_start names the molecules whose oxygens stand in the middle three fifths of the slab's
//   height, u_steps walks, u_count weighs at the bath's temperature. Past the first 10 ps a line a part stands in
//   DIR/NAME.txt: the count's four widths (the roots of u_read(4, k): travel a direction in angstrom, the three
//   turnings in radian), the named molecules' mean own widths, the same over all molecules, and the roots of the
//   named molecules' mean squares. The last lines give each ratio's mean over the parts and its error, the spread
//   of the parts' ratios over the root of their count.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../../grow5s.mjs';
import * as S from '../../scripts5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const [name, kelvin, ps, hot] = [argv[0], ...argv.slice(1, 4).map(Number)];
const out = flag('--out', join(here, 'b', 'count')), side = Number(flag('--side', 22.1));
const mode = flag('--mode', 'classical'), seed = Number(flag('--seed', 1001)), tau = 0.005, PART = 1000, SKIP = 10;
const kernel = join(here, '..', '..'), wasm = join(kernel, 'kernel_s5g.wasm');
const m = G.start(new WebAssembly.Module(readFileSync(wasm)), 7), { X } = m;
G.column(m, 5, side, G.rise(side));
const bathed = (t, time, { tau: step, m: beat, j }) => {
  S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m);
  X.m_set_bath(1, t, G.TAU); X.k_hold(1);
  S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m);
};
bathed(kelvin, 0.2 * hot, G.HOT);
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
X.m_set_bath(1, kelvin, G.TAU); X.k_hold(1);
// the baths' noise, a ps, travel's and the turnings': 10,40 under the spread walk and none under the classical one
const bath = flag('--bath', mode === 'spread' ? '10,40' : '0,0').split(',').map(Number);
S.spread(m, { kind: 1, seed, widths: 'own', kelvin, keep: 200, hold: 1, every: 20, mode: mode === 'spread' ? 1 : 2,
  bath });
const n = X.m_n(), file = join(out, `${name}.txt`), rows = [];
mkdirSync(out, { recursive: true });
writeFileSync(file, `${n} waters, law 7 on kernel_s5g.wasm, ${mode}, ${kelvin} K, side ${side}, 5.0 fs, coins, seed `
  + `${seed}, widths own over 200 steps, four baths held over 1 ps, noise ${bath.join(" and ")} a ps, the count heard at every step in parts of `
  + `${PART} takes\n`);
for (let part = 1; part <= Math.round(ps / (PART * tau)); part++) {
  const z = Array.from({ length: n }, (_, q) => m.d.getFloat64(S.R5 + (72 * q) + 16, true));
  const sorted = [...z].sort((a, b) => a - b), lo = sorted[Math.floor(n / 5)], hi = sorted[Math.floor((4 * n) / 5)];
  const named = X.u_start(1, lo, hi);
  S.need(named > 0, `u_start (code ${X.u_why()})`, m);
  // the own widths are summed at every 50th step over the part, for the named molecules and for all
  const own = [0, 0, 0, 0], all = [0, 0, 0, 0], sq = [0, 0, 0, 0];
  let looks = 0;
  for (let i = 0; i < PART / 50; i++) {
    S.need(X.u_steps(50) === 0, `u_steps (code ${X.u_why()})`, m);
    looks++;
    for (let q = 0; q < n; q++) {
      for (let k = 0; k < 4; k++) {
        const w = X.g_width(q, k);
        all[k] += w / n;
        if (z[q] >= lo && z[q] <= hi) { own[k] += w / named; sq[k] += (w * w) / named; }
      }
    }
  }
  S.need(X.u_count(kelvin) === 0, `u_count (code ${X.u_why()})`, m);
  const count = [0, 1, 2, 3].map((k) => Math.sqrt(X.u_read(4, k)));
  const row = { count, own: own.map((x) => x / looks), all: all.map((x) => x / looks),
    root: sq.map((x) => Math.sqrt(x / looks)) };
  const f = (v) => v.map((x) => x.toFixed(4)).join(' ');
  if (part * PART * tau > SKIP) rows.push(row);
  appendFileSync(file, `${(part * PART * tau).toFixed(1).padStart(6)} ps  ${named} named  count ${f(row.count)}  own `
    + `${f(row.own)}  all ${f(row.all)}  root of squares ${f(row.root)}  ${X.m_temp().toFixed(1)} K\n`);
}
const told = (of) => [0, 1, 2, 3].map((k) => {
  const v = rows.map(of(k));
  return `${mean(v).toFixed(4)} ± ${sem(v).toFixed(4)}`;
}).join(', ');
appendFileSync(file, `over ${rows.length} parts past ${SKIP} ps, travel and the turnings about x, y, z:\n`
  + `the count's widths: ${told((k) => (r) => r.count[k])}\n`
  + `the named molecules' mean own widths: ${told((k) => (r) => r.own[k])}\n`
  + `the mean own width over the count's: ${told((k) => (r) => r.own[k] / r.count[k])}\n`
  + `the root of the mean square of the own widths over the count's: ${told((k) => (r) => r.root[k] / r.count[k])}\n`
  + `all molecules' mean own width over the count's: ${told((k) => (r) => r.all[k] / r.count[k])}\nended\n`);
