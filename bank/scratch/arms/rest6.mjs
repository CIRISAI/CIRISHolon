// Ice's offset (water_runs/notes/ARMS.md, task 3): the arms' words of law 7's rows with the arms' rest energy alone.
// usage: node rest6.mjs --out FILE [--file map5s.json]
// S4r's word of a row is what the lowest level of each water's two arms and angle gains under its neighbours' pulls.
// The rest energy alone is what the least of the same surface gains: A_r(p), the least over the arms and the angle
// of the lone water's energy with the pull, less the lone water's own least. The surface is the kernel's own 343
// places of S4d, joined by the one polynomial of degree six a coordinate that passes through all of them; the pull
// acts about the moved rest as in PULLS.md B6. The zero-point part of an answer is A(p) - A_r(p), A on S4r's ten
// states. A row's word with the rest energy alone is S4r's word less the zero-point part of each of its answers: of
// a pair the two waters' to each other, of a triple each water's to both others and to the own pull that own6.mjs
// forms, less its answers to each other alone. FILE is what map5s.mjs --arms takes; the head stays the file's.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as M from '../../map5s.mjs';
import * as R from '../../scripts4r.mjs';
import * as O from './own6.mjs';
import * as L from './lone6.mjs';

const { KJ, upTo, sum } = R;
// ---- the surface --------------------------------------------------------------------------------------------------
// the numbers of the polynomial through seven places a coordinate: c[i][j][k] of x0^i x1^j x2^k, hartree
export function surface(lone) {
  const d = new DataView(lone.V.memory.buffer), PV = 6704, BASE = 0x5F280000;
  const arm = upTo(7, (a) => lone.x[49 * a][0]), turn = upTo(7, (t) => lone.x[t][2]);
  const both = (a, b) => { const [p, q] = a <= b ? [a, b] : [b, a]; return ((7 * p) - ((p * (p + 1)) / 2)) + q; };
  const V = (a, b, t) => d.getFloat64(BASE + (8 * (PV + (7 * both(a, b)) + t)), true);
  // the inverse of the square of the powers of seven places: row i of the answer has the numbers of the polynomial
  // that is 1 at place i and 0 at the others
  const basis = (x) => upTo(7, (i) => { let c = [1.0]; let den = 1.0;
    x.forEach((y, j) => { if (j === i) return; den *= x[i] - y;
      c = upTo(c.length + 1, (n) => (n ? c[n - 1] : 0.0) - (n < c.length ? y * c[n] : 0.0)); });
    return c.map((v) => v / den); });
  const A = basis(arm), T = basis(turn), c = upTo(7, () => upTo(7, () => new Float64Array(7)));
  for (let a = 0; a < 7; a++) for (let b = 0; b < 7; b++) for (let t = 0; t < 7; t++) {
    const v = V(a, b, t);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const w = v * A[a][i] * A[b][j];
      for (let k = 0; k < 7; k++) c[i][j][k] += w * T[t][k]; }
  }
  return c;
}
// the energy, its three slopes and its six curves at a place
function at(c, x) {
  const pw = x.map((y) => { const p = [1.0]; for (let n = 1; n < 7; n++) p.push(p[n - 1] * y); return p; });
  const d1 = pw.map((p) => p.map((_, n) => (n ? n * p[n - 1] : 0.0)));
  const d2 = pw.map((p) => p.map((_, n) => (n > 1 ? n * (n - 1) * p[n - 2] : 0.0)));
  let e = 0.0; const g = [0, 0, 0], h = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) for (let k = 0; k < 7; k++) {
    const w = c[i][j][k], n = [i, j, k], P = [pw[0][i], pw[1][j], pw[2][k]], D = [d1[0][i], d1[1][j], d1[2][k]];
    const DD = [d2[0][i], d2[1][j], d2[2][k]];
    e += w * P[0] * P[1] * P[2];
    for (let a = 0; a < 3; a++) {
      const o = [0, 1, 2].filter((q) => q !== a);
      g[a] += w * D[a] * P[o[0]] * P[o[1]];
      h[a][a] += w * DD[a] * P[o[0]] * P[o[1]];
      for (let b = a + 1; b < 3; b++) { const q = 3 - a - b; h[a][b] += w * D[a] * D[b] * P[q]; }
    }
    void n;
  }
  h[1][0] = h[0][1]; h[2][0] = h[0][2]; h[2][1] = h[1][2];
  return { e, g, h };
}
const solve3 = (h, g) => {
  const det = (m) => (m[0][0] * ((m[1][1] * m[2][2]) - (m[1][2] * m[2][1]))) - (m[0][1] * ((m[1][0] * m[2][2])
    - (m[1][2] * m[2][0]))) + (m[0][2] * ((m[1][0] * m[2][1]) - (m[1][1] * m[2][0]))), D = det(h);
  return [0, 1, 2].map((k) => det(h.map((r, i) => r.map((v, j) => (j === k ? g[i] : v)))) / D);
};
// the least of the surface under a pull about the moved rest, from a start: { x, e }
export function leastOf(c, p, rest, from = [0, 0, 0]) {
  let x = [...from];
  for (let turn = 0; turn < 50; turn++) {
    const { g, h } = at(c, x);
    for (let k = 0; k < 3; k++) { g[k] += p[k] + (p[3 + k] * (x[k] + rest[k])); h[k][k] += p[3 + k]; }
    const s = solve3(h, g);
    x = x.map((v, k) => v - s[k]);
    if (Math.hypot(...s) < 1e-13) break;
  }
  return { x, e: at(c, x).e + sum([0, 1, 2].map((k) => (p[k] * (x[k] + rest[k])) + (0.5 * p[3 + k]
    * ((x[k] + rest[k]) ** 2)))) };
}
// a reader of the rest energy alone: A_r(p), hartree
export function rester(lone, rest) {
  const c = surface(lone), zero = leastOf(c, [0, 0, 0, 0, 0, 0], rest);
  return Object.assign((p) => leastOf(c, p, rest, zero.x).e - zero.e, { zero, c });
}
// ---- the rows -----------------------------------------------------------------------------------------------------
function main(argv) {
  const flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or), out = flag('--out');
  const file = M.readRows(flag('--file', join(O.KERNEL, 'map5s.json')));
  const m = R.FRESH(new WebAssembly.Module(readFileSync(join(O.KERNEL, 'kernel_s4r.wasm'))));
  m.X.m_boot(); m.X.k_reset();
  const record = R.recordOf(m), rest = [28, 29, 30].map((i) => record.word(i)), lone = L.loneStates();
  const still = rester(lone, rest), law = R.lawOf(R.readRows().json), said = O.reader(O.readForm());
  console.log(`the lone water's least stands ${still.zero.x.map((v) => v.toFixed(5)).join(', ')} bohr, bohr and `
    + 'radians from the rigid one');
  const answer = (p) => m.X.r_answer(p[0], p[1], p[2], p[3], p[4], p[5]), zp = (p) => answer(p) - still(p);
  const plus = (a, b) => a.map((v, i) => v + b[i]), words = {}, parts = {};
  for (const which of M.KINDS) {
    const list = upTo(file.counts[which], (i) => M.rowOf(file, which, i)), w3 = which === 'thirds';
    const part = new Float64Array(list.length);
    for (let from = 0; from < list.length; from += R.ROOM) {
      const some = list.slice(from, from + R.ROOM);
      R.layRows(m, some.map((p) => ({ x: p.c })));
      const pulls = some.map((_, i) => upTo(w3 ? 3 : 2, (w) => upTo(w3 ? 2 : 1, (j) => { m.X.r_pull(i, w, j);
        return upTo(6, (k) => m.X.r_said(k)); })));
      some.forEach((p, i) => {
        if (!w3) {
          if (p.solve + p.limit >= 30.0 || R.oxygens(p.c) >= 14.0) return;
          part[from + i] = KJ * (zp(pulls[i][0][0]) + zp(pulls[i][1][0]));
          return;
        }
        const { of } = O.gathers(law, p.c);
        for (let w = 0; w < 3; w++) {
          const [j, k] = [0, 1, 2].filter((q) => q !== w), [a, b] = pulls[i][w];
          part[from + i] += KJ * ((zp(plus(plus(a, b), said(of, w, j, k))) - zp(a)) - zp(b));
        }
      });
    }
    parts[which] = part;
    words[which] = list.map((p, i) => p.arms - part[i]);
    const draws = M.drawsOf(file, which), share = M.sharesOf(file, which);
    draws.forEach((d, k) => {
      const one = list.flatMap((p, i) => (p.draw === k && p.flag === 1 ? [[p.meets, i]] : []));
      if (!one.length) return;
      const told = (v) => { const e = share[k].share * sum(one.map(([c, i]) => 0.5 * c * (v[i] + v[i + 1])));
        const push = (-19.6 * share[k].share * sum(one.map(([c, i]) => c * (v[i + 1] - v[i])))) / d.ln;
        return `${e.toFixed(3)} kJ/mol a molecule, ${push.toFixed(0)} MPa`; };
      console.log(`  the ${which} of "${d.name}", ${one.length} twins: S4r's words ${told(list.map((p) => p.arms))}; `
        + `their zero-point part ${told(part)}; the rest energy alone ${told(words[which])}`);
    });
  }
  if (!out) return;
  writeFileSync(out, `${JSON.stringify({ rows: file.json.sha256, by: 'kernel_s4r.wasm, less the zero-point part by '
    + 'water_runs/arms/rest6.mjs', head: { q: file.head.q, bend: file.head.bend }, ...words })}\n`);
  console.log(`the words of ${words.pairs.length} pairs and ${words.thirds.length} triples are in ${out}`);
}
if (process.argv[1].endsWith('rest6.mjs')) main(process.argv.slice(2));
