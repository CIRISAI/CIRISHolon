// The clock of tier Q1 (briefs/CHARGE.md part 6). One process: q_reset(32), the laying, then the timed unit seven
// times, which is all W = 28 allows, and the mean of the seven. Nothing is run before the clock but the laying.
//   node step_timeq1.mjs [path/to/kernel_q1.wasm] --set demo|pair|sixteen [--gauss]
//     demo: the demo's set, laid by its five calls. pair: charges 3 and -3 at (16,16,16), c = 0, on q_rand(41).
//     sixteen: the sixteen states at the same site, on q_rand(41). The unit is q_frame(0); with --gauss it is
//     q_frame(0) and one q_gauss(), which is the unit of FQ1 and of examples/pinq1.rs --time.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_q1.wasm');
const which = args[args.indexOf('--set') + 1], gauss = args.includes('--gauss');
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasmPath)), {}).exports;
const at = (x, y, z) => x + 32 * (y + 32 * z), c = at(16, 16, 16);
const N3 = [-3, -2, -2, -1, -2, -1, -1, 0, 0, 1, 1, 2, 1, 2, 2, 3];
const SETS = {
  demo: () => [X.q_reset(32), X.q_lay(0, 3, at(15, 16, 16), 0), X.q_lay(1, -3, at(18, 16, 16), 0), X.q_string(0, at(15, 16, 16), 3, 3), X.q_flux(0, 2, 1)],
  pair: () => [X.q_reset(32), X.q_lay(0, 3, c, 0), X.q_lay(1, -3, c, 0), X.q_rand(41n)],
  sixteen: () => [X.q_reset(32), ...N3.map((n, s) => X.q_lay(s, n, c, 0)), X.q_rand(41n)],
};
if (!SETS[which]) throw new Error('--set demo, pair or sixteen');
if (SETS[which]().some((r) => r !== 0)) throw new Error(`${which}: a laying call is refused`);
let bad = 0;
const each = [];
for (let t = 0; t < 7; t++) {
  const t0 = performance.now();
  bad |= X.q_frame(0);
  if (gauss) bad |= X.q_gauss();
  each.push(performance.now() - t0);
}
if (bad !== 0 || X.q_gauss() !== 0 || X.q_w() !== 28) throw new Error(`${which}: a frame is refused or a site is open`);
console.log(`ms=${(each.reduce((a, b) => a + b) / 7).toFixed(4)} each=${each.map((v) => v.toFixed(2)).join(',')}`);
