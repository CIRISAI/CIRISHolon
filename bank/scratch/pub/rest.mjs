// the same places with each water put back to its rest shape, oxygen, bisector and plane kept: node rest.mjs LIST.json OUT.json
import { readFileSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const D = await import(join(process.env.KR, 'scripts4d.mjs')), arm = 1.826444257670242, A = [arm * 0.78766998466527, arm * 0.6160973910490234], [IN, OUT] = process.argv.slice(2);
const L = JSON.parse(readFileSync(IN)), out = L.map(({ i, x }) => ({ i, x: D.waters(x).map((w) => D.moved(w, A, [0, 0, 0])).flat(2).map((v) => +v.toFixed(9)) }));
writeFileSync(OUT, JSON.stringify(out)); const d = (x, a, b) => Math.hypot(...[0, 1, 2].map((k) => x[3 * a + k] - x[3 * b + k])); console.log(out.length, 'arms at rest', d(out[0].x, 0, 1).toFixed(6), d(out[0].x, 3, 5).toFixed(6), 'oxygens as before', Math.max(...out.map((r, n) => Math.abs(d(r.x, 0, 3) - d(L[n].x, 0, 3)))).toExponential(1));
