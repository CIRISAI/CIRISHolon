// The bonded pair at its rest (water_runs/notes/ARMS.md, task 1a): two rigid waters let down law 7's own energy of a
// pair (s_two of kernel_s5s.wasm) from one bond of S4l's ring, and each water's bend and stretches under the other's
// pull by S4r's forms. usage: node pair6.mjs
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as G from '../../grow5s.mjs';
import * as R from '../../scripts4r.mjs';
import { RING } from '../../scripts4l.mjs';
import * as O from './own6.mjs';
import * as L from './lone6.mjs';

const { KJ, BOHR, upTo } = R;
const law = G.opened(new WebAssembly.Module(readFileSync(join(O.KERNEL, 'kernel_s5s.wasm'))));
const energy = (c) => KJ * G.pairsBy(law, [{ c }])[0];
// the second water turned about its oxygen by a small turning v and carried by t
function moved(c, [tx, ty, tz, vx, vy, vz]) {
  const o = c.slice(9, 12), a = Math.hypot(vx, vy, vz), n = a ? [vx / a, vy / a, vz / a] : [0, 0, 1];
  const turn = (p) => { const d = p.map((x, k) => x - o[k]), cs = Math.cos(a), sn = Math.sin(a);
    const nd = (n[0] * d[0]) + (n[1] * d[1]) + (n[2] * d[2]);
    const cr = [(n[1] * d[2]) - (n[2] * d[1]), (n[2] * d[0]) - (n[0] * d[2]), (n[0] * d[1]) - (n[1] * d[0])];
    return d.map((x, k) => (x * cs) + (cr[k] * sn) + (n[k] * nd * (1.0 - cs)) + o[k] + [tx, ty, tz][k]); };
  return [...c.slice(0, 9), ...turn(c.slice(9, 12)), ...turn(c.slice(12, 15)), ...turn(c.slice(15, 18))];
}
let c = RING.slice(0, 18), e = energy(c);
for (let step = 0.2; step > 1e-6; step *= 0.5) {
  for (let again = true; again;) {
    again = false;
    for (let k = 0; k < 6; k++) for (const s of [-step, step]) {
      const t = moved(c, upTo(6, (q) => (q === k ? s : 0.0))), et = energy(t);
      if (et < e) { c = t; e = et; again = true; }
    }
  }
}
const m = R.FRESH(new WebAssembly.Module(readFileSync(join(O.KERNEL, 'kernel_s4r.wasm'))));
m.X.m_boot(); m.X.k_reset();
const record = R.recordOf(m), rest = [28, 29, 30].map((i) => record.word(i)), lone = L.loneStates();
const f1 = (v) => v.map((x) => x.toFixed(1)).join(', ');
console.log(`the bonded pair at law 7's rest: ${e.toFixed(3)} kJ/mol, its oxygens ${(BOHR * R.oxygens(c)).toFixed(4)} `
  + 'angstrom apart');
console.log(`the lone water by this reading: ${f1(L.coloursOf(lone, L.pulled(lone, [0, 0, 0, 0, 0, 0], rest)))} a cm; `
  + `by its levels' own steps ${f1([1, 3, 4].map((n) => L.CM * (lone.levels[n] - lone.levels[0])))}`);
[c, [...c.slice(9), ...c.slice(0, 9)]].forEach((x, w) => {
  const { g, c: cu, means, a } = R.saidOf(m, x, 0), p = [...g, ...cu].map((y) => y / KJ);
  const state = L.pulled(lone, p, rest, 120);
  // which arm is given: the hydrogen nearest the other oxygen
  const d = (h) => Math.hypot(...[0, 1, 2].map((k) => x[(3 * h) + k] - x[9 + k]));
  console.log(`water ${w + 1}, ${Math.min(d(1), d(2)) < 4.2 ? 'which gives an arm' : 'which takes it'}: slopes `
    + `${f1(g)} kJ/mol a bohr and a radian, its arms at ${means.slice(0, 2).map((y) => (1000 * BOHR * y).toFixed(1))
      .join(' and ')} mA past the rigid ones, it answers ${a.toFixed(3)} kJ/mol on ten states and `
    + `${(KJ * state.a).toFixed(3)} on 120; bend ${f1(L.coloursOf(lone, state))} a cm`);
});
