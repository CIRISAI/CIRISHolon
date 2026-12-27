// a made cluster for trying the programs: one water and four at the corners of a tetrahedron, 2.75 A away
import { writeFileSync } from 'node:fs';
const body = { x: 0.7612930263722678, zo: -0.06664149509903294, zh: 0.5288244443211291 };
const n3 = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, D = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(n3), R = 2.75;
const water = (O, u, v) => { const z = n3(u.map((x, k) => x + v[k])), x = n3(u.map((q, k) => q - v[k])), c = O.map((q, k) => q - body.zo * z[k]), r = []; for (let y = 0; y < 3; y++) r[y] = c[y] + body.zo * z[y]; for (let y = 0; y < 3; y++) { r[3 + y] = c[y] + body.zh * z[y] + body.x * x[y]; r[6 + y] = c[y] + body.zh * z[y] - body.x * x[y]; } return r; };
const neg = (v) => v.map((x) => -x), at = (k) => D[k].map((x) => x * R);
const waters = [water([0, 0, 0], D[0], D[1]), water(at(0), neg(D[1]), neg(D[2])), water(at(2), neg(D[2]), neg(D[0])), water(at(1), neg(D[0]), neg(D[2])), water(at(3), neg(D[3]), neg(D[1]))];
writeFileSync(process.argv[2], JSON.stringify({ side: 0, waters, R: [R, R, R, R], kind: ['takes 0\'s hydrogen', 'gives 0 a hydrogen', 'takes 0\'s hydrogen', 'gives 0 a hydrogen'] }));
