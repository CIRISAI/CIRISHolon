// Scratch: try a script given as JSON on the command line; books after every tick, the largest store by array, coverage.
import { bootSheet, coverage, CV } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel } from './flow_model.mjs';
import { run, cube, ATM } from '../../../../../../../engine/kernel/scripts5f.mjs';
const ph = bootSheet(SHEET);
const steps = JSON.parse(process.argv[2]); const n = +(process.argv[3] || 5); const script = [['box', ...cube(n)], ['pool', 300.0, 0.5 * n], ['settle', 300, 1700.0], ...steps];
CV.fill(0); const K = new FlowModel(ph); let first = null; const big = { M: 0, E: 0, PX: 0, PY: 0, PZ: 0 };
const chk = (label) => { const F = K.F; for (const k of Object.keys(big)) for (const x of F[k]) { const a = Math.abs(x); if (a > big[k]) big[k] = a; }
  if (first) return; const b = [0, 1, 2, 3, 4].map((i) => K.f_book(i)); if (b.some((v) => v !== 0n)) first = `${label} tick ${F.ticks}: ${b.join(' ')}`; };
run(K, script, (l) => { chk(l); if (process.env.ROWS) { const F = K.F; let tl = 1e9, th = 0; const c = [0, 0, 0]; for (let q = 0; q < F.NC; q++) { c[F.ST[q]]++; if (F.ST[q]) { if (F.T[q] < tl) tl = F.T[q]; if (F.T[q] > th) th = F.T[q]; } } console.log(`  ${l} t ${F.time.toFixed(2)} p ${F.pamb.toPrecision(4)} T ${tl.toFixed(1)}..${th.toFixed(1)} E/S/F ${c.join('/')} off ${F.off} guards ${F.guards} out ${(Number(F.acc.outM.v) / Number(F.sums().m) * 100).toFixed(3)}%`); } }, () => chk('each'));
const F = K.F; console.log(`${first || 'every book 0 after every tick'}; ticks ${F.ticks} off ${F.off} isoFail ${F.isoFail} guards ${F.guards} bad ${F.bad}; largest ` + Object.entries(big).map(([k, v]) => `${k} 2^${Math.log2(v || 1).toFixed(1)}`).join(' '));
const want = (process.argv[4] || '').split(',').filter(Boolean); const cov = coverage();
for (const [nm, v] of cov) if (v > 0 && (want.length === 0 ? false : want.some((w) => nm.includes(w)))) console.log(`   ${v}  ${nm}`);
if (process.env.ALLCOV) for (const [nm, v] of cov) if (v > 0) console.log(`   ${v}  ${nm}`);
process.exit(0);
