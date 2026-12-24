// Scratch: the scripts on the JavaScript reference; a record's digest and books at every record.
//   node t_scripts.mjs <reader: model|wasm> <script> [<script> ...]
import { bootSheet, EMPTY, SHARED, FULL } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel } from './flow_model.mjs';
import { SCRIPTS, run } from '../../../../../../../engine/kernel/scripts5f.mjs';
const [reader, ...names] = process.argv.slice(2);
let ph; if (reader === 'wasm') { const { wasmReader } = await import('./reader_wasm.mjs'); ph = await wasmReader(); } else ph = bootSheet(SHEET);
const R40 = 2 ** -40;
for (const name of names) {
  const K = new FlowModel(ph); const t0 = performance.now(); let worst = 0n, kc = 0; const ab = (x) => x < 0n ? -x : x;
  const books = () => { let w = 0n; for (let i = 0; i < 5; i++) { const v = ab(K.f_book(i)); if (v > w) w = v; } if (w > worst) worst = w; return w; };
  const summary = () => { const F = K.F; let m = 0, mi = 0, mv = 0, tl = 1e9, th = 0; const n = [0, 0, 0], ice = new Set();
    for (let c = 0; c < F.NC; c++) { n[F.ST[c]]++; if (F.ST[c] === EMPTY) continue; const mm = F.M[c] * R40; m += mm; mi += mm * F.XI[c]; mv += mm * F.XV[c]; if (F.T[c] < tl) tl = F.T[c]; if (F.T[c] > th) th = F.T[c]; if (F.XI[c] > 0.01) ice.add(F.ICE[c]); }
    return `ice ${(100 * mi / m).toFixed(1)}% steam ${(100 * mv / m).toFixed(2)}% T ${tl.toFixed(1)}..${th.toFixed(1)} K E/S/F ${n.join('/')} ices [${[...ice].sort().join(',')}] p ${F.pamb.toPrecision(6)}`; };
  console.log(`== ${name}`);
  run(K, SCRIPTS[name], (label) => { const F = K.F; console.log(`${label.padEnd(12)} ${K.f_digest().toString(16).padStart(16, '0')} t ${F.time.toFixed(3)} ticks ${F.ticks} books ${books()} | ${F.ticks || label === 'settle' ? summary() : ''}`); }, () => { if (++kc % 32 === 0) books(); });
  const F = K.F; console.log(`   ${name}: ticks ${F.ticks}, off ${F.off}, isobar fails ${F.isoFail}, guards ${F.guards}, bad ${F.bad}, the worst book ${worst}, lid ${(Number(F.acc.lidM.v) / Number(F.sums().m) * 100).toFixed(2)}%, out ${(Number(F.acc.outM.v) / Number(F.sums().m) * 100).toFixed(3)}%, ${((performance.now() - t0) / 1e3).toFixed(1)} s of the host`);
}
process.exit(0);
