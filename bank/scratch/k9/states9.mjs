// the level of summed pulls by ten states (r_answer) and by twenty (t_state), kJ/mol: node states9.mjs LEVELQ.jsonl
import { readFileSync } from 'node:fs';
import * as R from './scripts4r.mjs';
import * as V from './scripts4s.mjs';
const m = V.opened(), KJ = R.KJ, L = readFileSync(process.argv[2], 'utf8').trim().split('\n').map((l) => JSON.parse(l)), out = {};
for (const l of L) { m.X.t_open(); const a = m.X.r_answer(...l.sum) * KJ, b = m.X.t_state(...l.sum) * KJ, o = (out[l.name] ??= new Map()), k = `${l.frame} ${l.w}`; if (!o.has(k)) o.set(k, {}); o.get(k)[l.ln] = [a, b, l.level * KJ]; }
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
for (const [n, o] of Object.entries(out)) { const all = [...o.values()], lns = Object.keys(all[0]).map(Number).sort((x, y) => x - y); const d = lns.map((q) => mean(all.map((e) => e[q][0] - e[q][1]))), lv = lns.map((q) => mean(all.map((e) => e[q][2])));
  console.log(n, all.length, 'waters at ln', lns.join(' '), '| ten less twenty', d.map((x) => x.toFixed(4)).join(' '), '| slope in ln V', ((d[d.length - 1] - d[0]) / (3 * (lns[lns.length - 1] - lns[0]))).toFixed(3), '| level by twenty', lv.map((x) => x.toFixed(3)).join(' ')); }
