// one look: the new hearer says the trial's own line, and its per-water lines sum to the pieces
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
const A = await import(process.argv[2]), E = `${L.HERE}../../electrons/`;
const lines = readFileSync(`${E}arms.jsonl`, 'utf8').split('\n').filter(Boolean).map((t) => JSON.parse(t)); let hit = null;
for (const [nm, file] of [['zero', 'box_zero.json'], ['hi', 'box_hi.json']]) { const fs = L.framesOf(`${E}${file}`); for (const l of lines) if (!hit && l.name === nm && fs[l.q] && Math.abs(fs[l.q].rho - l.rho) < 1e-13) hit = { l, f: fs[l.q], file }; }
const M = A.machine(), sc = A.scene(hit.f), per = [], u = A.words(M, sc, 0, per), worst = Math.max(...['P1', 'W3', 'R3', 'D', 'O'].map((k) => Math.abs(u[k] - hit.l[k])));
const k = 2625.4996394799 / sc.mid.length, sums = [0, 1, 2, 3].map((c) => k * per.reduce((t, p) => t + p[c], 0));
console.log(`the furthest of the five from the trial's line ${worst.toExponential(1)} kJ/mol; per-water sums less the pieces: ${[sums[0] - u.P1, sums[1] - u.W3, sums[2] - u.R3, sums[3] - u.O].map((x) => x.toExponential(1)).join(' ')}; ${per.length} waters`);
