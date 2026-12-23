import { readFileSync, writeFileSync } from 'node:fs';
const p = process.argv[2];
let s = readFileSync(p, 'utf8');
const reps = [
  [
    "// modes, q = (2 pi / 9) n. The walk at its own cell moves these at one cell a frame to (k cell_0)^2 ~ 1e-75.",
    "// modes, q = (2 pi / 9) n. The walk at its own cell moves the same waves short of one cell a frame by\n// (S/6)(k cell)^2, with k cell = |q| 3^-77 (one_walk.tex:1402).",
  ],
  [
    "  V[`b.sp.${nm}`] = w / mag;\n",
    "  V[`b.sp.${nm}`] = w / mag;\n  V[`b.lam.${nm}`] = mag ? 2 * Math.PI / mag * c77 : Infinity;      // the mode's wavelength, m\n  V[`b.walk.${nm}`] = dirS(nrm) / 6 * (mag * P3(-77)) ** 2;      // the walk's own shortfall from c on that wave\n",
  ],
  [
    "where the walk moves an 884 m wave at one cell a frame to (k cell)^2 ~ 1e-75.",
    "where the walk at its own cell moves the same waves (${f(V['b.lam.(1,1,0)'], 4)} m and ${f(V['b.lam.(1,1,1)'], 4)} m) short of c by (S/6)(k cell)^2 = ${f(V['b.walk.(1,1,0)'], 3)} and ${f(V['b.walk.(1,1,1)'], 3)} (one_walk.tex:1402).",
  ],
];
for (const [a, b] of reps) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected 1 match, found ${n}: ${a.slice(0, 80)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
writeFileSync(p, s);
console.log('ok', reps.length);
