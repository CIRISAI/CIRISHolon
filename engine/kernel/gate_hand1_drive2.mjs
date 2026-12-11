// Gate G-D2 (SPEC_HAND1_DRIVE_AMEND3.md section 7), before any staked read with hand1_drive2.mjs.
//
//   G-D2a  the singular set: --centres from driver and twin byte for byte (lists 0, 1, 4; each axis; q = 0.4 and
//          0.0125); the twin's --check-nodes on lists 0, 1, 4; plant P-D2a (N(0) on beat_rev_list) must fail.
//   G-D2   the twin: frame_list, field 0 and 2, q = 0.4 on axis 0, tol = 4.8e-4: driver on 1 and 4 threads and
//          twin on 1 and 4 threads bit for bit on re_bits, im_bits and the six counts; |E2| <= 1e-12.
//   G-D2b  the partition changes nothing: (a) those two integrals within tol of the plain driver's; (b) the
//          control integral C (frame_list, field 2, axis 0, q = 0.4, plants = 1) at tol = 4.8e-4 and 4.8e-6:
//          A_MAX = 0.25 and 0.18 within tol of each other and each within tol of the plain driver's.
//   P-D2   C at tol = 4.8e-6 with --drop-cube 0 must miss the plain driver's value by more than 10 tol.
//
// No staked list's integral is taken: lists 0 and 1 appear only in --centres and --check-nodes.
//
// usage: node gate_hand1_drive2.mjs [--ref-bin path] [--wasm path] [--threads n]
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const wasmPath = opt('--wasm', join(here, 'kernel.wasm'));
const threads = opt('--threads', process.env.HAND1_THREADS || '8');
const defaultRefBin = process.env.HAND1_REF2_BIN
  || (process.env.CARGO_TARGET_DIR
    ? join(process.env.CARGO_TARGET_DIR, 'release', 'examples', 'hand1_drive2_ref')
    : join(here, '..', 'target', 'release', 'examples', 'hand1_drive2_ref'));
const refBin = opt('--ref-bin', defaultRefBin);
const driver2 = join(here, 'hand1_drive2.mjs');
const driver1 = join(here, 'hand1_drive.mjs');
const MAX_EVALS = '2000000000';

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const fromHex = (s) => { bb[0] = BigInt(s); return ff[0]; };

function run(cmd, cmdArgs) {
  return execFileSync('timeout', ['3000', 'nice', '-n', '19', cmd, ...cmdArgs], { encoding: 'utf8', maxBuffer: 1 << 24 });
}
function parseLine(out) {
  const line = out.trim().split('\n').pop().trim();
  const parts = line.split(/\s+/);
  const rec = { status: parts[0], raw: line };
  for (const p of parts.slice(1)) {
    const eq = p.indexOf('=');
    if (eq > 0) rec[p.slice(0, eq)] = p.slice(eq + 1);
  }
  if (rec.status !== 'OK') throw new Error(`run did not finish OK: ${line}`);
  rec.re = fromHex(rec.re_bits);
  rec.im = fromHex(rec.im_bits);
  return rec;
}
const mjs2 = (a, extra = []) => parseLine(run('node', [driver2, ...a, MAX_EVALS, '--wasm', wasmPath, ...extra]));
const ref2 = (a, extra = []) => parseLine(run(refBin, [...a, MAX_EVALS, ...extra]));
const mjs1 = (a) => parseLine(run('node', [driver1, ...a, MAX_EVALS, '--wasm', wasmPath]));
const dist = (x, y) => Math.max(Math.abs(x.re - y.re), Math.abs(x.im - y.im));
const val = (r) => `(re ${r.re.toExponential(9)}, im ${r.im.toExponential(9)})`;

let fails = 0;
const say = (ok, name, detail) => {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${detail}`);
};

// ---- G-D2a (i): the centres, byte for byte
{
  let same = 0, n = 0;
  for (const l of ['0', '1', '4']) for (const ax of ['0', '1', '2']) for (const q of ['0.4', '0.0125']) {
    const a = [l, '0', ax, q, '1e-4', '0', '1', '--centres'];
    const d = run('node', [driver2, ...a]);
    const r = run(refBin, a);
    n++;
    if (d === r && d.trim().split('\n').length === (l === '4' ? 25 : 109)) same++;
  }
  say(same === n, 'G-D2a(i) centres', `${same} of ${n} tables equal byte for byte`);
}
// ---- G-D2a (ii): the nodes, and plant P-D2a
{
  let ok = 0;
  const lines = [];
  for (const l of ['0', '1', '4']) {
    const r = spawnSync(refBin, [l, '0', '0', '0.4', '1e-4', '0', '1', '--check-nodes'], { encoding: 'utf8' });
    lines.push(r.stdout.trim());
    if (r.status === 0 && r.stdout.startsWith('OK ')) ok++;
  }
  say(ok === 3, 'G-D2a(ii) nodes', lines.join(' | '));
  const p = spawnSync(refBin, ['1', '0', '0', '0.4', '1e-4', '0', '1', '--check-nodes', '--plant-nodes0'], { encoding: 'utf8' });
  say(p.status !== 0 && p.stdout.startsWith('FAIL '), 'P-D2a plant convicted', p.stdout.trim());
}

// ---- G-D2: the twin, bit for bit
const KEYS = ['re_bits', 'im_bits', 'evals', 'boxes', 'capped', 'ext_evals', 'ext_boxes', 'ext_capped', 'cube_evals', 'cube_boxes', 'cube_capped'];
const frame = {};
for (const field of ['0', '2']) {
  const a = (t) => ['4', field, '0', '0.4', '4.8e-4', '0', t];
  const runs = [mjs2(a('1')), mjs2(a('4')), ref2(a('1')), ref2(a('4'))];
  const same = runs.every((r) => KEYS.every((k) => r[k] === runs[0][k]));
  const mag = Math.max(Math.abs(runs[0].re), Math.abs(runs[0].im));
  say(same, `G-D2 twin field=${field}`, `driver 1t, 4t and twin 1t, 4t: re_bits=${runs[0].re_bits} im_bits=${runs[0].im_bits} evals=${runs[0].evals} cube_evals=${runs[0].cube_evals}`);
  say(mag <= 1e-12, `G-D2 |E2| field=${field}`, `${mag.toExponential(3)} against 1e-12`);
  frame[field] = runs[0];
}

// ---- G-D2b (a): against the plain driver on the single frame
for (const field of ['0', '2']) {
  const plain = mjs1(['4', field, '0', '0.4', '4.8e-4', '0', threads]);
  const d = dist(frame[field], plain);
  say(d <= 4.8e-4, `G-D2b(a) field=${field}`, `|partitioned - plain| = ${d.toExponential(3)} against tol 4.8e-4`);
}

// ---- G-D2b (b): the control integral C, two tolerances, two A_MAX, against the plain driver
let plainTight = null;
for (const tolStr of ['4.8e-4', '4.8e-6']) {
  const tol = Number(tolStr);
  const a = ['4', '2', '0', '0.4', tolStr, '1', threads];
  const plain = mjs1(a);
  const p25 = mjs2(a, ['--amax', '0.25']);
  const p18 = mjs2(a, ['--amax', '0.18']);
  const d1 = dist(p25, p18), d2 = dist(p25, plain), d3 = dist(p18, plain);
  say(d1 <= tol && d2 <= tol && d3 <= tol, `G-D2b(b) C tol=${tolStr}`,
    `plain ${val(plain)} (evals ${plain.evals}, capped ${plain.capped}); A_MAX 0.25 ${val(p25)} (evals ${p25.evals}, capped ${p25.capped}); ` +
    `A_MAX 0.18 ${val(p18)} (evals ${p18.evals}, capped ${p18.capped}); |0.25 - 0.18| = ${d1.toExponential(3)}, |0.25 - plain| = ${d2.toExponential(3)}, |0.18 - plain| = ${d3.toExponential(3)}`);
  if (tolStr === '4.8e-6') plainTight = plain;
}

// ---- P-D2: the origin's cube dropped
{
  const tol = 4.8e-6;
  const dropped = mjs2(['4', '2', '0', '0.4', '4.8e-6', '1', threads], ['--drop-cube', '0']);
  const d = dist(dropped, plainTight);
  say(d > 10 * tol, 'P-D2 plant convicted', `cube 0 dropped ${val(dropped)} misses the plain value by ${d.toExponential(3)} = ${(d / tol).toFixed(1)} tol (bar: more than 10 tol)`);
}

console.log(fails === 0 ? 'GATE G-D2: GREEN' : `GATE G-D2: RED (${fails} failed)`);
process.exit(fails === 0 ? 0 : 1);
