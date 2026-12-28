// The springs of an ice's molecules under the spread walk with own widths, and the four squares that they lay at other
// temperatures by the module's own g_wide. The module takes own widths down to 109.44 K; below it a walk is given four.
// usage, from engine/kernel: node water_runs/crowd/props/springs5g.mjs KELVIN PS HOT SIDE SEED WASM TO [TO ...]
//   A spring is the ratio of a molecule's two sums, kJ/mol/angstrom^2 or kJ/mol/rad^2. Looks of 0.25 ps past 5 ps.
//   A square at TO is the mean over molecules and looks of g_wide(the molecule's own spring, its mass, TO), so it is
//   the mean of the squares that own widths would lay there with these springs. No file is written.
import { readFileSync } from 'node:fs';
import * as G from '../../../grow5s.mjs';
import * as S from '../../../scripts5g.mjs';

const [kelvin, ps, hot, side, seed] = process.argv.slice(2, 7).map(Number), [wasm, ...to] = process.argv.slice(7);
const OWN = 0x13CD0000, PAST = 5.0, mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const m = G.start(new WebAssembly.Module(readFileSync(wasm)), 7), { X } = m;
G.column(m, 5, side, G.rise(side));
S.need(X.o_beat(G.HOT.tau, G.HOT.m, G.HOT.j) === 0, 'o_beat', m);
X.m_set_bath(1, kelvin, G.TAU); X.k_hold(1);
S.need(X.k_steps(G.HOT.m * Math.round((0.2 * hot) / (G.HOT.m * G.HOT.tau))) === 0, 'k_steps', m);
S.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m);
X.m_set_bath(1, kelvin, G.TAU); X.k_hold(1);
S.spread(m, { kind: 1, seed, widths: 'own', kelvin, keep: 200, hold: 1, every: 20, mode: 1, bath: [10, 40] });
const n = X.m_n(), mass = [X.g_read(S.READ.mass), ...S.READ.moments.map((k) => X.g_read(k))];
const ks = [[], [], [], []], at = [kelvin, ...to.map(Number)], sq = at.map(() => [[], [], [], []]);
const laid = [[], [], [], []]; let least = Infinity;
for (let look = 1; look <= Math.round(ps / 0.25); look++) {
  S.need(X.k_steps(50) === 0, 'k_steps', m);
  if (look * 0.25 <= PAST) continue;
  const v = new DataView(X.memory ? X.memory.buffer : m.u8.buffer);
  for (let k = 0; k < 4; k++) {
    const own = Array.from({ length: n }, (_, q) => {
      const o = OWN + (64 * q) + (8 * k), den = v.getFloat64(o + 32, true);
      return den > 0 ? v.getFloat64(o, true) / den : 0;
    });
    least = Math.min(least, ...own);
    ks[k].push(mean(own));
    at.forEach((t, i) => sq[i][k].push(mean(own.map((x) => X.g_wide(x, mass[k], t)))));
    laid[k].push(mean(own.map((_, q) => X.g_width(q, k) ** 2)));
  }
}
const say = (v, d) => v.map((x) => mean(x).toFixed(d)).join(' ');
console.log(`${n} waters of ice on ${wasm}, ${kelvin} K, side ${side}, own widths, seed ${seed}, ${ps} ps, read past 5 ps`);
console.log(`springs, travel kJ/mol/A^2 and the turnings kJ/mol/rad^2: ${say(ks, 2)}; the least of any molecule ${least.toFixed(2)}`);
console.log(`the squares that the walk lays: ${say(laid, 7)}`);
at.forEach((t, i) => console.log(`${t} K: the squares ${sq[i].map((x) => mean(x).toFixed(7)).join(',')}; widths `
  + `${sq[i].map((x) => Math.sqrt(mean(x)).toFixed(4)).join(' ')}; by the mean spring `
  + `${ks.map((x, k) => X.g_wide(mean(x), mass[k], t).toFixed(7)).join(',')}`));
