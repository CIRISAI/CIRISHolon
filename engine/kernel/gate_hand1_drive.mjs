// Gate G-D1 (SPEC_HAND1_DRIVE.md + SPEC_HAND1_DRIVE_AMEND1.md):
// On frame_list (list_id = 4), for the scalar field (field = 0) and link A_1 (field = 2),
// q = 0.4 along axis 0, tol = 4.8e-4, plants = 0, cap = 2_000_000_000:
//   1. hand1_drive.mjs (1 thread) equals hand1_drive.mjs (4 threads) bit for bit on
//      re_bits, im_bits, evals, boxes, capped.
//   2. hand1_drive.mjs equals hand1_drive_ref (1 thread and 4 threads) bit for bit on
//      re_bits, im_bits, evals, boxes, capped.
//   3. |E2| <= 3e-3 * q^2 = 4.8e-4 (G-H1c at stage 1).
//
// usage: node gate_hand1_drive.mjs [--ref-bin path] [--wasm path]
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const wasmPath = opt('--wasm', join(here, 'kernel.wasm'));
const defaultRefBin = process.env.HAND1_REF_BIN
  || (process.env.CARGO_TARGET_DIR
    ? join(process.env.CARGO_TARGET_DIR, 'release', 'examples', 'hand1_drive_ref')
    : join(here, '..', 'target', 'release', 'examples', 'hand1_drive_ref'));
const refBin = opt('--ref-bin', defaultRefBin);
const driverPath = join(here, 'hand1_drive.mjs');
const MAX_EVALS = '2000000000';

function parseLine(line) {
  const parts = line.trim().split(/\s+/);
  const rec = { status: parts[0], raw: line.trim() };
  for (const p of parts.slice(1)) {
    const eq = p.indexOf('=');
    if (eq > 0) rec[p.slice(0, eq)] = p.slice(eq + 1);
  }
  return rec;
}

function runCmd(cmd, cmdArgs) {
  const out = execFileSync('timeout', ['3000', 'nice', '-n', '19', cmd, ...cmdArgs], {
    encoding: 'utf8',
    maxBuffer: 1 << 20,
  });
  const lines = out.trim().split('\n').filter(Boolean);
  return parseLine(lines[lines.length - 1]);
}

const CASES = [
  { name: 'Phi', listId: '4', field: '0', axis: '0', q: '0.4', tol: '4.8e-4', bar: 4.8e-4 },
  { name: 'A_1', listId: '4', field: '2', axis: '0', q: '0.4', tol: '4.8e-4', bar: 4.8e-4 },
];

let allOk = true;
for (const c of CASES) {
  const d1 = runCmd('node', [driverPath, c.listId, c.field, c.axis, c.q, c.tol, '0', '1', MAX_EVALS, '--wasm', wasmPath]);
  const d4 = runCmd('node', [driverPath, c.listId, c.field, c.axis, c.q, c.tol, '0', '4', MAX_EVALS, '--wasm', wasmPath]);
  const r1 = runCmd(refBin, [c.listId, c.field, c.axis, c.q, c.tol, '0', '1', MAX_EVALS]);
  const r4 = runCmd(refBin, [c.listId, c.field, c.axis, c.q, c.tol, '0', '4', MAX_EVALS]);

  const keys = ['status', 're_bits', 'im_bits', 'evals', 'boxes', 'capped'];
  const same = (a, b) => keys.every((k) => a[k] === b[k]);
  const okStatus = d1.status === 'OK' && d4.status === 'OK' && r1.status === 'OK' && r4.status === 'OK';
  const okThreads = same(d1, d4) && same(r1, r4);
  const okTwin = same(d1, r1) && same(d4, r4);
  const absE2 = Math.abs(Number(d4.re));
  const okZero = absE2 <= c.bar;
  const ok = okStatus && okThreads && okTwin && okZero;
  if (!ok) allOk = false;

  console.log(`G-D1 ${c.name} (list=${c.listId} field=${c.field} axis=${c.axis} q=${c.q} tol=${c.tol}): ${ok ? 'PASS' : 'FAIL'}`);
  console.log(`  wasm 1t: ${d1.raw}`);
  console.log(`  wasm 4t: ${d4.raw}`);
  console.log(`  ref  1t: ${r1.raw}`);
  console.log(`  ref  4t: ${r4.raw}`);
  console.log(`  bit_equal_1t_4t=${okThreads} bit_equal_wasm_ref=${okTwin} |E2|=${absE2.toExponential(6)} bar=${c.bar.toExponential(2)} zero_ok=${okZero}`);
}

console.log(`GATE G-D1 ${allOk ? 'PASS' : 'FAIL'}`);
process.exit(allOk ? 0 : 1);
