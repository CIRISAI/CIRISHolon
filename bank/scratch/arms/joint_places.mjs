// thermal places for the arms' joint state: a molecule of a kept frame, its sixteen nearest, and how far each one's
// arms stand from the rigid ones in the formed pull of all its neighbours, the neighbours at rest
// usage: node joint_places.mjs FRAMES.json OUT.json --many n [--from k]     n molecules, one a frame, each at two spreads
import { readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import * as R from '../../scripts4r.mjs';
import * as O from './own6.mjs';
import * as L from './lone6.mjs';
import * as W from './whole6.mjs';
const { KJ, BOHR, upTo } = R, argv = process.argv.slice(2), flag = (n, or) => (argv.includes(n) ? Number(argv[argv.indexOf(n) + 1]) : or), many = flag('--many', 12), from = flag('--from', 0);
const { side, n, ice, frames } = JSON.parse(readFileSync(argv[0], 'utf8')), name = basename(argv[0], '.json'), LN = 0.03, tool = W.opened(), lone = L.loneStates();
Object.assign(tool, { said: O.reader(O.readForm()), lone });
const stateOf = (p) => { const s = L.pulled(lone, p.map((x) => x / KJ), tool.rest, 120), z = new Float64Array(343), d = [0, 0, 0], q = [0, 0, 0];
  for (let m = 0; m < 120; m++) { const c = s.states[0][m], u = lone.states[m]; for (let g = 0; g < 343; g++) z[g] += c * u[g]; }
  for (let g = 0; g < 343; g++) for (let k = 0; k < 3; k++) { const x = lone.x[g][k] + tool.rest[k]; d[k] += z[g] * z[g] * x; q[k] += z[g] * z[g] * x * x; }
  return { level: KJ * s.a, d, q, c: L.coloursOf(lone, s) }; };
function spread(r, s) { const mo = 15.9949146196, mh = 1.00782503223, to = Float64Array.from(r);
  for (let i = 0; i < r.length; i += 9) for (let c = 0; c < 3; c++) { const mid = ((mo * r[i + c]) + (mh * (r[i + 3 + c] + r[i + 6 + c]))) / (mo + (2.0 * mh)); for (const a of [0, 3, 6]) to[i + a + c] += (s - 1.0) * mid; } return to; }
function middle(r) { if (ice) return upTo(n, (i) => i).filter((i) => i >= 120 && i < n - 120);
  const z = Float64Array.from({ length: n }, (_, i) => r[(9 * i) + 2]).sort(), q = (t) => z[Math.round(t * (n - 1))], tall = (q(0.95) - q(0.05)) / 0.9, mid = 0.5 * (q(0.95) + q(0.05)); return upTo(n, (i) => i).filter((i) => Math.abs(r[(9 * i) + 2] - mid) < 0.25 * tall); }
const out = [];
for (let q = 0; q < many; q++) {
  const f = Math.floor(((q + from + 0.5) * frames.length) / many) % frames.length, r0 = Float64Array.from(frames[f].r, (x) => x / BOHR), list = middle(r0), w = list[(((q + from) * 7919) + 1237) % list.length];
  for (const ln of [-0.5 * LN, 0.5 * LN]) {
    const s = Math.exp(ln), r = spread(r0, s), box = (side * s) / BOHR, image = (d) => d - (box * Math.round(d / box)), o = [0, 1, 2].map((c) => r[(9 * w) + c]);
    const by = (j) => [image(r[9 * j] - o[0]), image(r[(9 * j) + 1] - o[1]), r[(9 * j) + 2] - o[2]], far = (j) => Math.hypot(...by(j));
    const near = [w, ...upTo(n, (i) => i).filter((j) => j !== w).sort((a, b) => far(a) - far(b)).slice(0, 16)], got = W.frameOf(tool, r, box, near);
    const x = near.flatMap((j) => { const d = by(j); return upTo(9, (c) => (r[(9 * j) + c] - r[(9 * j) + (c % 3)]) + d[c % 3]); });
    const states = got.map((g) => stateOf(g.P.map((p, i) => p + g.O[i])));
    out.push({ name, frame: f, w, ln, x, arms: states.map((t) => t.d), squares: states.map((t) => t.q), levels: states.map((t) => t.level), P: got[0].P, O: got[0].O });
    console.log(name, f, w, ln, 'level', states[0].level.toFixed(3), 'arms', states[0].d.slice(0, 2).map((v) => v.toFixed(3)).join(' '), 'its sixteen', (states.slice(1).reduce((a, t) => a + t.d[0] + t.d[1], 0) / 32).toFixed(4));
  }
}
writeFileSync(argv[1], JSON.stringify({ what: 'one molecule and its sixteen nearest, bohr, O H H a water, and their mean arms over the rigid ones', places: out }));
