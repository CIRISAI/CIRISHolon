// on trial: the level of a water's arms in a pull, its mean arms and its stretch.  node levels17.mjs PULLS.json    a list of { name, p: [3 slopes, 3 curves] } in kJ/mol, bohr and radian
import { readFileSync } from 'node:fs';
import * as L from '../arms/lone6.mjs';
import * as W from '../arms/whole6.mjs';
const KJ = 2625.499639479163, lone = L.loneStates(), rest = W.opened().rest, out = [];
for (const { name, p } of JSON.parse(readFileSync(process.argv[2], 'utf8'))) {
  const s = L.pulled(lone, p.map((x) => x / KJ), rest, 120), zero = new Float64Array(343), d = [0, 0, 0], q = [0, 0, 0];
  for (let m = 0; m < 120; m++) { const c = s.states[0][m], u = lone.states[m]; for (let g = 0; g < 343; g++) zero[g] += c * u[g]; }
  for (let g = 0; g < 343; g++) for (let k = 0; k < 3; k++) { const x = lone.x[g][k] + rest[k]; d[k] += zero[g] * zero[g] * x; q[k] += zero[g] * zero[g] * x * x; }
  const c = L.coloursOf(lone, s); out.push({ name, level: KJ * s.a, d, q, c });
}
console.log(JSON.stringify(out));
