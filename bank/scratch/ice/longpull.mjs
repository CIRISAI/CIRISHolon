// the formed pulls read at the neighbours' longer arms, less the same at rest: node longpull.mjs WATER STRAIN DELTA
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as O from '../arms/own6.mjs';
import * as R from '../../scripts4r.mjs';
const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), { places } = JSON.parse(readFileSync(join(here, 'springv', 'rings17.json'), 'utf8')), [w, s, d] = process.argv.slice(2).map(Number);
const p = places.find((q) => q.water === w && q.strain === s && q.move === 'rest'), at = (k) => p.x.slice(9 * k, 9 * k + 9);
const longer = (x) => { const o = x.slice(0, 3), out = [...o]; for (const a of [1, 2]) { const u = [0, 1, 2].map((i) => x[3 * a + i] - o[i]), r = Math.hypot(...u); out.push(...u.map((v, i) => o[i] + v * (1 + d / r))); } return out; };
const law = R.lawOf(R.readRows().json), said = O.reader(O.readForm(join(O.here, 'own6.json'))), f = (a) => a.map((x) => x.toFixed(2).padStart(7)).join(' '), out = { pairs: {}, triples: {} };
const own = (a, b) => said(O.gathers(law, Float64Array.from([...at(0), ...a, ...b]), 0).of, 0, 1, 2).map((x) => x * R.KJ);
const sum = [0, 0, 0, 0, 0, 0];
for (let j = 1; j < 17; j++) for (let k = j + 1; k < 17; k++) { const a = own(at(j), at(k)), b = own(longer(at(j)), longer(at(k))), c = b.map((x, i) => x - a[i]); out.triples[`${j},${k}`] = c; c.forEach((x, i) => { sum[i] += x; }); }
console.log('triples, formed at the longer arms less at rest', f(sum));
for (const [name, from] of [['second order', 10], ['with the step', 16], ['all', 22]]) {
  const m = R.FRESH(new WebAssembly.Module(readFileSync(join(K, 'kernel_s4r.wasm')))); m.X.m_boot(); m.X.k_reset();
  if (from < 22) { const [a] = R.numbersOf(from); for (let i = a; i < 9124; i++) m.d.setFloat64(R.RNUM4 + 8 * i, 0.0, true); }
  const read = (x) => { R.layRows(m, [{ x: [...at(0), ...x] }]); m.X.r_pull(0, 0, 0); return Array.from({ length: 6 }, (_, k) => m.X.r_said(k) * R.KJ); }, t = [0, 0, 0, 0, 0, 0];
  for (let j = 1; j < 17; j++) { const a = read(at(j)), b = read(longer(at(j))), c = b.map((x, i) => x - a[i]); (out.pairs[name] ??= {})[j] = c; c.forEach((x, i) => { t[i] += x; }); }
  console.log('pairs,', name.padEnd(14), f(t), ' bonded:', [1, 2, 3, 4].map((j) => out.pairs[name][j].slice(0, 2).map((x) => x.toFixed(2)).join(' ')).join(' | '));
}
writeFileSync(join(here, 'springv', `longform_${w}_${s}.json`), JSON.stringify(out));
