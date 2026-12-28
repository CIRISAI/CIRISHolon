// on trial: the own pull of water 0 of a triple by S4m's columns and the field's parts: own9(file)(m, q, x) -> six numbers, hartree
import { readFileSync } from 'node:fs';
import * as R from './scripts4r.mjs';
import * as W from './scripts4m.mjs';
import { parts } from './field4.mjs';
const targets = (p) => [(p[0] + p[1]) / 2, p[2], (p[3] + p[4]) / 2, p[5], (p[0] - p[1]) / 2, (p[3] - p[4]) / 2];
export function own9(file) {
  const F = JSON.parse(readFileSync(file)), N = F.numbers.map((v) => Float64Array.from(v));
  return (m, q, x) => {
    const { even, odd } = W.columnsOf(m, q), P = parts(x), T = {}; for (const k of Object.keys(P)) T[k] = targets(P[k]);
    const y = N.map((v, t) => { const z = t < 4 ? even : odd; let s = 0; for (let j = 0; j < v.length; j++) s += v[j] * z[j]; for (const [k, u, c] of F.parts[t]) s += c * T[k][u]; return s; });
    return R.pullBy(y);
  };
}
