// How many of the lone water's states the answer to a summed pull needs (briefs/SUMMED.md, choice 2): on every fifth
// molecule of whole6.mjs's lines, the answer on 10, 20, 30, 40 and 60 states and by the states past the first few
// folded in at second order, each less the answer on all 343. usage: node states6.mjs
import { readFileSync } from 'node:fs';
import * as L from './lone6.mjs';
import * as R from '../../scripts4r.mjs';
const KJ = R.KJ, lone = L.loneStates();
const m = R.FRESH(new WebAssembly.Module(readFileSync('../../kernel_s4r.wasm'))); m.X.m_boot(); m.X.k_reset();
const rec = R.recordOf(m), rest = [28, 29, 30].map((i) => rec.word(i));
const rows = (f) => readFileSync(f, 'utf8').trim().split('\n').map(JSON.parse).filter((r) => r.ln === 0);
function fold(p, keep, shift) {
  const w = new Float64Array(343);
  for (let g = 0; g < 343; g++) for (let k = 0; k < 3; k++) { const x = lone.x[g][k];
    w[g] += ((p[k] + (p[3 + k] * rest[k])) * x) + (0.5 * p[3 + k] * x * x); }
  const el = (a, b) => { let s = 0; const u = lone.states[a], v = lone.states[b];
    for (let g = 0; g < 343; g++) s += u[g] * v[g] * w[g]; return s; };
  const A = new Float64Array(keep * keep), W = [];
  for (let i = 0; i < keep; i++) { W.push(new Float64Array(343)); for (let n = keep; n < 343; n++) W[i][n] = el(i, n); }
  for (let i = 0; i < keep; i++) for (let j = 0; j <= i; j++) {
    let s = (i === j ? lone.levels[i] : 0) + el(i, j);
    for (let n = keep; n < 343; n++) s -= (W[i][n] * W[j][n]) / (lone.levels[n] - lone.levels[0] - shift);
    A[(i * keep) + j] = s; A[(j * keep) + i] = s; }
  let k0 = 0; for (let k = 0; k < 3; k++) k0 += (p[k] * rest[k]) + (0.5 * p[3 + k] * rest[k] ** 2);
  return (L.levelsOf(A, keep).levels[0] - lone.levels[0]) + k0;
}
for (const name of ['liq300', 'ice240']) {
  const all = [...rows(`runs/${name}_1of2.jsonl`), ...rows(`runs/${name}_2of2.jsonl`)].filter((_, i) => i % 5 === 0);
  const acc = {}; const add = (k, v) => { (acc[k] ??= []).push(v); };
  for (const r of all) {
    const p = r.P.map((v, i) => (v + r.O[i]) / KJ);
    const full = L.pulled(lone, p, rest, 343).a * KJ;
    for (const n of [10, 20, 30, 40, 60]) add(`n${n}`, (L.pulled(lone, p, rest, n).a * KJ) - full);
    const a10 = L.pulled(lone, p, rest, 10).a;
    add('fold10', (fold(p, 10, 0) * KJ) - full); add('fold10s', (fold(p, 10, a10) * KJ) - full);
    add('fold1', (fold(p, 1, 0) * KJ) - full); add('fold4', (fold(p, 4, 0) * KJ) - full);
  }
  console.log(name, all.length, Object.entries(acc).map(([k, v]) => { const mu = v.reduce((a, b) => a + b) / v.length;
    return `${k} ${mu.toFixed(4)} rms ${Math.sqrt(v.reduce((a, b) => a + ((b - mu) ** 2), 0) / v.length).toFixed(4)}`; }).join('; '));
}
