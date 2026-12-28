// the kernel's form of one neighbour's pull on water 0's arms, by parts, at the rest place of rings17.json: node pairpull.mjs 1,2,3,4
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from '../../scripts4r.mjs';
const here = dirname(fileURLToPath(import.meta.url)), K = resolve(here, '..', '..'), { places } = JSON.parse(readFileSync(join(here, 'springv', 'rings17.json'), 'utf8')), p = places.find((q) => q.water === 0 && q.strain === 0 && q.move === 'rest');
const f = (a) => a.map((x) => x.toFixed(1).padStart(7)).join(' ');
for (const [name, from] of [['second order', 10], ['with the step', 16], ['all', 22]]) {
  const m = R.FRESH(new WebAssembly.Module(readFileSync(join(K, 'kernel_s4r.wasm')))); m.X.m_boot(); m.X.k_reset();
  if (from < 22) { const [a] = R.numbersOf(from); for (let i = a; i < 9124; i++) m.d.setFloat64(R.RNUM4 + 8 * i, 0.0, true); }
  for (const j of (process.argv[2] ?? '1,2,3,4').split(',').map(Number)) { R.layRows(m, [{ x: [...p.x.slice(0, 9), ...p.x.slice(9 * j, 9 * j + 9)] }]); m.X.r_pull(0, 0, 0); console.log(name.padEnd(14), j, f(Array.from({ length: 6 }, (_, k) => m.X.r_said(k) * R.KJ))); }
}
