import { crew, ruled, BEAT } from './crew.mjs';
import { compare } from './crew_ref.mjs';
import { randomState, lcg } from './crew_model.mjs';
const turn = (c, h, j, s) => { const r = lcg(1000 * h + 100 * j + s + 7)() * 3, k = lcg(h + 31 * j + 17 * s + 5)() * 3, [a] = BEAT[h], P = [[Math.cos(r), Math.sin(r)], [Math.cos(k), Math.sin(k)]], S = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2], D = [(P[0][0] - P[1][0]) / 2, (P[0][1] - P[1][1]) / 2]; return a === 0 ? [[S, D], [D, S]] : a === 1 ? [[S, [D[1], -D[0]]], [[-D[1], D[0]], S]] : [[P[0], [0, 0]], [[0, 0], P[1]]]; };
let all = 0, bad = 0, ops = 0;
for (const c of [{ N: 1, L: 3 }, { N: 1, L: 6, evenSector: true }, { N: 2, L: 3, marks: [0, 1] }, { N: 2, L: 4, q: [2 / 3, -1 / 3] }, { N: 2, L: 3, field: true }, { N: 2, L: 6, evenSector: true, marks: [1, 1] }, { N: 3, L: 2, q: [1, -1, 2 / 3] }, { N: 3, L: 3, relative: true, marks: [0, 1, 1] }, { N: 3, L: 6, evenSector: true, relative: true }, { N: 3, L: 4, evenSector: true, field: true }, { N: 4, L: 2, marks: [0, 1, 0, 1] }, { N: 5, L: 2, evenSector: true }, { N: 6, L: 2, evenSector: true }, { N: 6, L: 2, relative: true, evenSector: true }, { N: 3, L: 3, marks: [0, 0, 1] }]) {
  const q = c.q ?? Array(c.N).fill(1), K = await crew({ ...c, law: ruled(q), field: c.field ? (h, j, s) => turn(c, h, j, s) : null }), [a, b] = randomState(K.count * K.lanes, 41 + c.N); const s = K.state; for (let k = 0; k < a.length; k++) { s[2 * k] = a[k]; s[2 * k + 1] = b[k]; }
  const f = await compare(K), g = await compare(K, true); all += f.doubles + g.doubles; bad += f.bad + g.bad; ops += f.ops + g.ops;
  console.log(`N=${c.N} L=${c.L}${c.evenSector ? ' class' : ''}${c.relative ? ' relative' : ''}${c.field ? ' links' : ''}: ${f.ops} + ${g.ops} operations there and back, doubles that differ ${f.bad + g.bad} of ${f.doubles + g.doubles}`); }
console.log(`in all ${ops} operations, ${bad} of ${all} doubles differ in any bit`);
