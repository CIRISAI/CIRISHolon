// L2G3, the record (SPEC_L2.md section 9): every row a source made (l2_runs/L2G3_<source>_<row>.json, written by
// l2run.mjs or the lane) against the printed values of route R and Part 1, at the bars derived from their printed
// precision: X_j within 1e-10, PV_j within 1e-8, the volume of F within 1e-8 of 4.95968318, the dropped core within 1e-9
// of its three printed digits as frozen (also read under SPEC_L2_AMEND_R7: half the printed third-digit unit + 5e-10), the quadrupole integrals below 1e-10, and the counts the directions returned.
// usage: node gatel2_record.mjs <source> [--plant lp10|lp11|lp11green|lp18] [--frozen]
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = process.argv[2] ?? 'kernel';
const pi = process.argv.indexOf('--plant');
const plant = pi >= 0 ? process.argv[pi + 1] : null;
const frozen = process.argv.includes('--frozen');
// SPEC_L2_AMEND_R7: the core bar of a value printed as d.dd x 10^e
const coreBar = (v) => (frozen ? 1e-9 : 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 2) + 5e-10);

// printed values: conformance/unify/lorentz3c_runs/route_r/routeR_L{2,3,4}.txt (P) and beat_survey2/part1/<w>_L{2,3}.txt
const REC = {
  P_L2: { x: [0.0204695950, 0.0204696000, 0.0204695958], pv: [-6.1246849596, -6.1246861892, -6.1246851683], core: [-2.95e-7, -5.29e-7, -3.54e-7], points: 11400000 },
  P_L3: { x: [0.0205132497, 0.0205132448, 0.0205132440], pv: [-6.1355135115, -6.1355123082, -6.1355120920], core: [-8.03e-7, -6.54e-7, -5.98e-7], points: 60450624 },
  P_L4: { x: [0.0205137979, 0.0205137930, 0.0205137922], pv: [-6.1356494973, -6.1356482939, -6.1356480778], core: [-8.03e-7, -6.54e-7, -5.98e-7], points: 95551488 },
  d6_L2: { x: [0.0186185419, 0.0186185408, 0.0186185414], pv: [-5.6655308358, -5.6655305767, -5.6655307187], core: [-5.17e-7, -5.16e-7, -5.18e-7], points: 11400000 },
  d6_L3: { x: [0.0186592860, 0.0186592852, 0.0186592855], pv: [-5.6756374158, -5.6756372191, -5.6756372988], core: [-1.02e-6, -1.03e-6, -1.02e-6], points: 60450624 },
  d7_L2: { x: [0.0184027312, 0.0184027358, 0.0184027294], pv: [-5.6119989650, -5.6120001060, -5.6119985162], core: [-1.08e-6, -1.31e-6, -1.03e-6], points: 11400000 },
  d7_L3: { x: [0.0184431305, 0.0184431246, 0.0184431231], pv: [-5.6220200174, -5.6220185365, -5.6220181631], core: [-1.33e-6, -1.14e-6, -1.06e-6], points: 60450624 },
  d9_L2: { x: [0.0181753168, 0.0181752959, 0.0181753049], pv: [-5.5555887622, -5.5555835698, -5.5555858076], core: [-2.75e-6, -1.97e-6, -2.30e-6], points: 11400000 },
  d9_L3: { x: [0.0182151547, 0.0182151523, 0.0182151420], pv: [-5.5654705612, -5.5654699609, -5.5654674226], core: [-1.59e-6, -1.54e-6, -1.12e-6], points: 60450624 },
};
const VOL = 4.95968318;
const rows = src === 'kernel' ? ['P_L2', 'P_L3', 'P_L4', 'd6_L2', 'd7_L2', 'd9_L2'] : Object.keys(REC);

let ok = true, missing = 0;
for (const row of rows) {
  const f = join(here, 'l2_runs', `L2G3_${src}_${row}.json`);
  if (!existsSync(f)) { console.log(`  ${row}: not run`); missing++; continue; }
  let r = JSON.parse(readFileSync(f, 'utf8'));
  if (plant === 'lp10' && row === 'P_L2') r = JSON.parse(readFileSync(join(here, 'l2_runs', `L2G3_${src}_P_L3.json`), 'utf8'));
  const x = [...r.x];
  if (plant === 'lp11') x[1] += 2e-10;
  if (plant === 'lp11green') x[1] += 2e-11;
  const want = REC[row];
  const dx = x.map((v, j) => Math.abs(v - want.x[j]));
  const dpv = r.pv.map((v, j) => Math.abs(v - want.pv[j]));
  const core = [...r.core];
  if (plant === 'lp18') core[0] += 10 ** (Math.floor(Math.log10(Math.abs(want.core[0]))) - 2);
  const dcore = core.map((v, j) => Math.abs(v - want.core[j]));
  const coreOk = dcore.every((d, j) => d <= coreBar(want.core[j]));
  const dvol = Math.abs(r.vol - VOL);
  const quad = Math.max(...r.quad.map(Math.abs));
  const counts = r.points === want.points && r.dirs === r.ndir && r.dirs_with_wrong_count === 0;
  const good = Math.max(...dx) <= 1e-10 && Math.max(...dpv) <= 1e-8 && coreOk && dvol <= 1e-8 && quad < 1e-10 && counts;
  ok &&= good;
  console.log(`  ${row.padEnd(6)} ${good ? 'PASS' : 'FAIL'}  X ${x.map((v) => v.toFixed(13)).join(' ')}  |dX| ${Math.max(...dx).toExponential(2)} (1e-10)` +
    `  |dPV| ${Math.max(...dpv).toExponential(2)} (1e-8)  vol ${r.vol.toFixed(10)} (|d| ${dvol.toExponential(2)})` +
    `  core |d| ${Math.max(...dcore).toExponential(2)} (${frozen ? '1e-9 frozen' : 'R7: ' + want.core.map(coreBar).map((b) => b.toExponential(1)).join(',')})  quad ${quad.toExponential(2)}  points ${r.points}${counts ? '' : ' COUNT WRONG'}`);
}
if (missing) ok = false;
console.log(`GATE L2G3 ${src}${frozen ? ' (as frozen)' : ' (under SPEC_L2_AMEND_R7)'}${plant ? ` (plant ${plant})` : ''} ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
