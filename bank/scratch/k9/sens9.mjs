// what the level moves by when parts of the pairs' pulls are scaled: node sens9.mjs LEVELQ.jsonl a/b  (kJ/mol a molecule, slope in ln V)
import { readFileSync } from 'node:fs';
import * as R from './scripts4r.mjs';
import * as V from './scripts4s.mjs';
import { listsOf } from './run4m.mjs';
const m = V.opened(), KJ = R.KJ, B0 = 0.529177210903, mo = 15.9949146196, mh = 1.00782503223, rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l)), [a, b] = (process.argv[3] ?? '1/1').split('/').map(Number);
const F = Object.fromEntries(['ice240', 'liq300'].map((n) => [n, JSON.parse(readFileSync(`s4s_runs/frames_${n}q.json`))])), keep = new Map();
const lists = (n, f, ln) => { const k = `${n} ${f} ${ln}`; if (!keep.has(k)) { keep.clear(); const { side, frames } = F[n], s = Math.exp(ln), r0 = frames[f].r, r = new Float64Array(r0.length);
  for (let i = 0; i < r.length; i += 9) for (let c = 0; c < 3; c++) { const mid = ((mo * r0[i + c]) + (mh * (r0[i + 3 + c] + r0[i + 6 + c]))) / (mo + (2 * mh)); for (const q of [0, 3, 6]) r[i + q + c] = (r0[i + q + c] + ((s - 1) * mid)) / B0; }
  keep.set(k, listsOf(r, side * s / B0)); } return keep.get(k); };
const len = (x, i, j) => Math.hypot(x[3 * i] - x[3 * j], x[(3 * i) + 1] - x[(3 * j) + 1], x[(3 * i) + 2] - x[(3 * j) + 2]) * B0;
const VAR = { 'bonded arm 1.02 under 2.95': (p, bond, R0) => (bond >= 0 && R0 < 2.95 ? p.map((v, k) => (k === bond ? 0.02 * v : 0)) : null), 'bonded arm 1.02 at all': (p, bond) => (bond >= 0 ? p.map((v, k) => (k === bond ? 0.02 * v : 0)) : null),
  'angle 1.10': (p) => p.map((v, k) => (k === 2 ? 0.1 * v : 0)), 'other arms 1.05': (p, bond) => p.map((v, k) => (k < 2 && k !== bond ? 0.05 * v : 0)), 'curves of arms not bonded 1.3': (p, bond) => p.map((v, k) => ((k === 3 || k === 4) && k !== bond + 3 ? 0.3 * v : 0)), 'curve of the angle 1.3': (p) => p.map((v, k) => (k === 5 ? 0.3 * v : 0)) };
const out = {}; rows.filter((r) => (r.w % b) === a - 1).sort((p, q) => (p.name + p.frame + p.ln < q.name + q.frame + q.ln ? -1 : 1)).forEach((l) => { const { pairs } = lists(l.name, l.frame, l.ln)(l.w), D = Object.fromEntries(Object.keys(VAR).map((k) => [k, [0, 0, 0, 0, 0, 0]]));
  R.layRows(m, pairs.map((x) => ({ x }))); pairs.forEach((x, i) => { m.X.r_pull(i, 0, 0); const p = [0, 1, 2, 3, 4, 5].map((k) => m.X.r_said(k)), R0 = len(x, 0, 3), h = [len(x, 1, 3), len(x, 2, 3)], q = h[0] < h[1] ? 0 : 1, bond = h[q] < 2.45 && R0 < 3.5 ? q : -1; for (const [k, f] of Object.entries(VAR)) { const d = f(p, bond, R0); if (d) d.forEach((v, c) => { D[k][c] += v; }); } });
  m.X.t_open(); const at = m.X.t_state(...l.sum); for (const [k, d] of Object.entries(D)) { const e = (m.X.t_state(...l.sum.map((v, c) => v + d[c])) - at) * KJ; (((out[l.name] ??= {})[k] ??= {})[l.ln] ??= []).push(e); } });
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length; for (const [n, o] of Object.entries(out)) for (const [k, v] of Object.entries(o)) console.log(n, k.padEnd(32), v[0].length, 'waters', mean(v[0]).toFixed(4), '| slope', ((mean(v[0.015]) - mean(v[-0.015])) / 0.09).toFixed(3));
