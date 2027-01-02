// HAND-9 amendment 3, item 13: the masses of the two carriers read beside, added to the generators' table of masses
// (SPEC_HAND9_MASS.md, forms 10 and 11). K10 turns the kept reader by each hop's size, lambda (pi/4) w / 18 after a hop of size w; K11 is
// -ln(1 - L) of the staked carrier's leak L. Imported by layout.mjs and rays.mjs for that alone.
// usage: node beside.mjs <kernel_h9.wasm>     the three kept masses against the certified kernel's, at the 36 nodes and at 1,400 modes:
//        each within 1e-12; planted: each form's mass against the next form's in the kernel, which must miss.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MASS, NODES } from '../hand_ladder1_runs/cone_law.mjs';
import { leak } from '../kept_hand/kept_nodes.mjs';
MASS.K10 = (lam, k) => leak(k, 0, 'SIZE', lam);
MASS.K11 = (lam, k) => -Math.log(1 - leak(k, 0, 'STEP', lam));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(process.argv[2])), {}).exports;
  X.h5_init();
  const dv = new DataView(X.memory.buffer), MS = X.h5_in_ptr() + 0x2F40; // the masses the kernel holds after a point, the point's own first
  const held = (form, lam, k) => { if (X.h5_form(form) !== 1 || X.h5_eval_args(0, 0, lam, 1e-3, 0, 0, ...k) !== 1) throw new Error('refused'); return dv.getFloat64(MS, true); };
  const at = NODES.slice(1).map(([, k]) => k), g = [0.5545497, 0.308517, 0.1713]; // 1,400 modes of a lattice rule over the zone
  for (let i = 1; i <= 1400; i++) at.push(g.map((x) => 2 * Math.PI * ((i * x) % 1) - Math.PI));
  const worst = (form, as) => at.reduce((w, k) => Math.max(w, ...[0.5, 1].map((lam) => Math.abs(MASS['K' + form](lam, k) - held(as, lam, k)))), 0);
  let ok = true;
  for (const [form, next] of [[9, 10], [10, 11], [11, 9]]) { const a = worst(form, form), p = worst(form, next); ok &&= a <= 1e-12 && p > 1e-12;
    console.log(`form ${form}: ${at.length} places at strengths 0.5 and 1, most ${a.toExponential(2)} from the kernel's mass, bar 1e-12: ${a <= 1e-12 ? 'green' : 'RED'}; planted, form ${next}'s in its place: ${p.toExponential(2)}, ${p > 1e-12 ? 'caught' : 'NOT CAUGHT'}`); }
  const g0 = [9, 10, 11].map((f) => { const m = MASS['K' + f], v = at.map((k) => m(1, k)); return `form ${f}: largest mass ${Math.max(...v).toFixed(4)} over those places, at (pi, pi, pi) ${m(1, [Math.PI, Math.PI, Math.PI]).toExponential(3)}`; });
  console.log(g0.join('\n'));
  process.exit(ok ? 0 : 1);
}
