// L2G6 bits, the integrals (SPEC_L2_AMEND1 section 5): every L2G3 row the WASM kernel made (l2_runs/L2G3_kernel_<row>.json:
// P at levels 2, 3, 4; d6, d7, d9 at level 2) has its 24 totals equal, bit for bit, to the GPU's
// (l2_runs/L2G3_gpu_<row>.json, written by l2gpu_run.mjs). The GPU's rows are also read against L2G3's bars as amended
// by R7 by ../gatel2_record.mjs gpu. A row either side has not made is reported as not run.
// usage: node gate6_rows.mjs
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { KDIR } from './l2gpu_lib.mjs';

const rows = ['P_L2', 'd6_L2', 'd7_L2', 'd9_L2', 'P_L3', 'P_L4', 'd6_L3', 'd7_L3', 'd9_L3'];
const kernelRows = new Set(['P_L2', 'P_L3', 'P_L4', 'd6_L2', 'd7_L2', 'd9_L2']);
let ok = true, compared = 0, missingKernel = [];
for (const row of rows) {
  const g = join(KDIR, 'l2_runs', `L2G3_gpu_${row}.json`), k = join(KDIR, 'l2_runs', `L2G3_kernel_${row}.json`);
  if (!existsSync(g)) { console.log(`  ${row}: the GPU has not made this row`); if (kernelRows.has(row)) ok = false; continue; }
  const G = JSON.parse(readFileSync(g, 'utf8'));
  const audit = G.audit ? (G.audit.ok ? 'audit green' : 'AUDIT RED') : 'no audit';
  if (G.void) ok = false;
  if (!kernelRows.has(row)) { console.log(`  ${row}: GPU only (${audit}); read by gatel2_record.mjs gpu`); continue; }
  if (!existsSync(k)) { console.log(`  ${row}: the WASM kernel's row is not on disk yet (${audit})`); missingKernel.push(row); continue; }
  const K = JSON.parse(readFileSync(k, 'utf8'));
  const eq = G.tot.filter((h, i) => h === K.tot[i]).length;
  compared++;
  const rowOk = eq === 24 && G.points === K.points && G.dirs === K.dirs;
  ok &&= rowOk;
  console.log(`  ${row}: ${eq} of 24 totals bit-equal to the WASM kernel's, points ${G.points} (kernel ${K.points}), ${audit} -> ${rowOk ? 'PASS' : 'FAIL'}`);
}
console.log(`GATE L2G6 (integrals) ${ok && missingKernel.length === 0 ? 'PASS' : ok ? 'PASS so far (' + missingKernel.join(', ') + ' not yet made by the WASM kernel)' : 'FAIL'}  ${compared} rows compared`);
process.exit(ok ? 0 : 1);
