// Scratch: a script on the reference, the five books after every tick; stops at the first that is not 0 and says which.
import { bootSheet } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel } from './flow_model.mjs';
import { SCRIPTS, run } from '../../../../../../../engine/kernel/scripts5f.mjs';
const ph = bootSheet(SHEET);
for (const name of process.argv.slice(2)) {
  const K = new FlowModel(ph); let first = null, big = 0;
  const chk = (label) => { if (first) return; const F = K.F; for (const A of [F.M, F.E, F.PX, F.PY, F.PZ]) for (const x of A) { const a = Math.abs(x); if (a > big) big = a; }
    const b = [0, 1, 2, 3, 4].map((i) => K.f_book(i)); if (b.some((v) => v !== 0n)) first = `${label} tick ${F.ticks}: ${b.join(' ')} (off ${F.off}, bad ${F.bad}, the largest store so far ${big.toExponential(3)} = 2^${Math.log2(big).toFixed(1)})`; };
  run(K, SCRIPTS[name], (l) => chk(l), () => chk('each'));
  console.log(`${name}: ${first || 'every book 0 after every tick'}; the largest store 2^${Math.log2(big).toFixed(1)}; off ${K.F.off} bad ${K.F.bad}`);
}
process.exit(0);
