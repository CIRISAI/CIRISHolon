// Gate G-D4 (SPEC_HAND1_DRIVE_AMEND6.md section 2), before any staked integral with the read on.
//
//   G-D4   without --read the fourth driver prints the third's line (cases (ii), (iii), (v) of gate G-D3's twin list).
//   G-D4t  the twin: driver on 1 and 4 threads and twin on 4, bit for bit, five cases with --read 0.03 eps2.
//   G-D4a  the scalar field at q = 0 with the read on: |f(k; 0)| <= 1e-12 at 4,096 points of beat_list, each weight.
//   G-D4b  the read off through the read's own path (--read 0 <bits of 1.0>): the control on the frame, and
//          beat_list blind against the third driver (only differences are printed).
//   P-D4   the keep applied along n as well (--rplants 4): the control must leave 0.5 by more than 10 tol.
//   P-D4b  the gate's own 64-point rule with its last point dropped must differ.
//
// usage: node gate_hand1_drive4.mjs --beat-i0 <file holding the --i0 line of list 0, field 2 at tol 1.875e-8>
//          [--ref-bin path] [--threads n] [--skip-beat]
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const threads = opt('--threads', process.env.HAND1_THREADS || '8');
const targetDir = process.env.CARGO_TARGET_DIR || join(here, '..', 'target');
const refBin = opt('--ref-bin', join(targetDir, 'release', 'examples', 'hand1_drive4_ref'));
const beatI0File = opt('--beat-i0', '');
const skipBeat = args.includes('--skip-beat');
const driver3 = join(here, 'hand1_drive3.mjs');
const driver4 = join(here, 'hand1_drive4.mjs');
const wasmOff = join(here, 'kernel.wasm');
const wasmRead = join(here, 'kernel_read.wasm');
const MAX_EVALS = '2000000000';
const pins = JSON.parse(readFileSync(join(here, 'pins_hand1_read.json'), 'utf8'));
const EPS2 = pins.eps['0.02'];
const ONE = '0x3ff0000000000000';
const ZERO = '0x0000000000000000';

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const fromHex = (s) => { bb[0] = BigInt(s); return ff[0]; };
function run(cmd, cmdArgs, limit = '6000') {
  return execFileSync('timeout', [limit, 'nice', '-n', '19', cmd, ...cmdArgs], { encoding: 'utf8', maxBuffer: 1 << 24 });
}
function parseText(line) {
  const parts = line.trim().split(/\s+/);
  const rec = { status: parts[0], raw: line.trim() };
  for (const p of parts.slice(1)) {
    const eq = p.indexOf('=');
    if (eq > 0) rec[p.slice(0, eq)] = p.slice(eq + 1);
  }
  if (rec.status !== 'OK') throw new Error(`run did not finish OK: ${rec.status} ${parts.slice(1, 7).join(' ')}`);
  rec.re = fromHex(rec.re_bits);
  rec.im = fromHex(rec.im_bits);
  return rec;
}
const parseLine = (out) => parseText(out.trim().split('\n').pop());
const mjs3 = (a, extra = []) => parseLine(run('node', [driver3, ...a, MAX_EVALS, '--wasm', wasmOff, ...extra]));
const mjs4 = (a, extra = []) => parseLine(run('node', [driver4, ...a, MAX_EVALS, ...extra]));
const ref4 = (a, extra = []) => parseLine(run(refBin, [...a, MAX_EVALS, ...extra]));
const core = (r) => r.raw.replace(/ threads=\d+/, '').replace(/ secs=[0-9.]+/, '');
const val = (r) => `(re ${r.re.toExponential(9)}, im ${r.im.toExponential(9)})`;

let fails = 0;
const say = (ok, name, detail) => {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${detail}`);
};
console.log(`# eps2 = exp(-0.02), bits ${EPS2}; threads ${threads}`);

// ---- G-D4: without --read, the third driver's line
const i0C = mjs3(['4', '2', '0', '0', '1.875e-8', '1', threads], ['--i0']);
const withC = ['--i0', i0C.re_bits, i0C.im_bits];
console.log(`frame_list I0(C): ${i0C.evals} points, capped ${i0C.capped}`);
for (const [name, a, extra] of [
  ['(ii) field 0, q 0.05', ['4', '0', '0', '0.05', '7.5e-6', '0', threads], []],
  ['(iii) C at q 0.05', ['4', '2', '0', '0.05', '5.625e-6', '1', threads], withC],
  ['(v) C at q 0.4', ['4', '2', '0', '0.4', '3.6e-4', '1', threads], withC],
]) {
  const a3 = mjs3(a, extra), a4 = mjs4(a, ['--wasm', wasmOff, ...extra]);
  say(core(a3) === core(a4), `G-D4 ${name}`, `the fourth driver without --read prints the third's line; evals ${a4.evals} kcalls ${a4.kcalls}`);
}

// ---- G-D4t: the twin, with the read on
const rd = (w) => ['--read', '0.03', EPS2, String(w)];
const zero = ['--i0', ZERO, ZERO];
const twinCases = [
  ['(i) weight 0, field 0, q 0.05', ['4', '0', '0', '0.05', '7.5e-6', '0'], rd(0)],
  ['(ii) weight 1, field 0, q 0.05', ['4', '0', '0', '0.05', '7.5e-6', '0'], rd(1)],
  ['(iii) weight 0, field 2, q 0.05, I0 given as zero', ['4', '2', '0', '0.05', '7.5e-6', '0'], [...rd(0), ...zero]],
  ['(iv) weight 1, --i0, field 2', ['4', '2', '0', '0', '1.875e-5', '0'], [...rd(1), '--i0']],
  ['(v) weight 1, field 2, q 0.4, I0 given as zero', ['4', '2', '0', '0.4', '4.8e-4', '0'], [...rd(1), ...zero]],
];
for (const [name, a, extra] of twinCases) {
  const d1 = mjs4([...a, '1'], extra), d4 = mjs4([...a, '4'], extra), t4 = ref4([...a, '4'], extra);
  const ok = core(d1) === core(d4) && core(d4) === core(t4);
  say(ok, `G-D4t ${name}`, `driver 1t, driver 4t, twin 4t equal on every bit pattern and count; re_bits ${d4.re_bits} im_bits ${d4.im_bits} evals ${d4.evals} kcalls ${d4.kcalls} nested ${d4.nested}`);
}

// ---- G-D4a: the scalar field at q = 0 with the read on (pointwise, the kernel)
{
  const X = (await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(wasmRead)), {})).exports;
  X.h1_init();
  const dv = new DataView(X.memory.buffer);
  const OUT = X.h1_out_ptr();
  let s = 0x48312030n;
  const next = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; return Number(s >> 11n) / 9007199254740992; };
  const pts = [];
  for (let i = 0; i < 4096; i++) pts.push([(2 * next() - 1) * Math.PI, (2 * next() - 1) * Math.PI, (2 * next() - 1) * Math.PI]);
  for (const w of [0, 1]) {
    let worst = 0, bad = 0;
    for (const k of pts) {
      const rc = X.h1_read_eval_args(0, 0, 0, 0, 0, 0, k[0], k[1], k[2], 0.03, fromHex(EPS2), w, 0);
      if (rc !== 1) { bad++; continue; }
      worst = Math.max(worst, Math.hypot(dv.getFloat64(OUT, true), dv.getFloat64(OUT + 8, true)));
    }
    say(bad === 0 && worst <= 1e-12, `G-D4a weight ${w}`, `the scalar field's |f(k; 0)| with the read on, 4,096 points of beat_list: at most ${worst.toExponential(3)} (bar 1e-12), ${bad} not returned`);
  }

  // ---- P-D4b: the 64-point rule with its last point dropped, on the first top box of the exterior, read on, scalar, frame
  const GX = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
  const GW = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];
  const rule = (dropLast) => {
    const hh = Math.PI / 8, c = [-Math.PI + hh, -Math.PI + hh, -Math.PI + hh];
    let r0 = 0, r1 = 0, sz = 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
      if (dropLast && i === 3 && j === 3 && k === 3) continue;
      const w = ((((GW[i] * GW[j]) * GW[k]) * hh) * hh) * hh;
      const rc = X.h1_read_eval_args(4, 0, 0, 0.05, 0, 0, c[0] + hh * GX[i], c[1] + hh * GX[j], c[2] + hh * GX[k], 0.03, fromHex(EPS2), 0, 0);
      if (rc !== 1) throw new Error('P-D4b: the point did not return');
      const [v0, v1] = [dv.getFloat64(OUT, true), dv.getFloat64(OUT + 8, true)];
      r0 += w * v0; r1 += w * v1; sz += w * Math.hypot(v0, v1);
    }
    return [r0, r1, sz];
  };
  const a = rule(false), b = rule(true);
  const d = Math.hypot(a[0] - b[0], a[1] - b[1]) / a[2];
  say(d > 1e-12, 'P-D4b', `the 64-point rule with its last point dropped, on the exterior's first box: moves by ${d.toExponential(3)} of the box's size (must exceed 1e-12)`);
}

// ---- G-D4b on the frame, and P-D4: the control C at q = 0.05, tol = 7.5e-6
const TOLC = 7.5e-6;
const aC = ['4', '2', '0', '0.05', '7.5e-6', '1', threads];
const c3 = mjs3(aC, withC);
for (const w of [0, 1]) {
  // the read's own I0 for C, by --i0 through the read's path at a quarter of the tolerance
  const i0r = mjs4(['4', '2', '0', '0', '1.875e-6', '1', threads], ['--read', '0', ONE, String(w), '--i0']);
  const c4 = mjs4(['4', '2', '0', '0.05', '5.625e-6', '1', threads], ['--read', '0', ONE, String(w), '--i0', i0r.re_bits, i0r.im_bits]);
  const d05 = Math.max(Math.abs(c4.re), Math.abs(c4.im - 0.5));
  const d3 = Math.max(Math.abs(c4.re - c3.re), Math.abs(c4.im - c3.im));
  say(d05 <= 2 * TOLC && d3 <= 2 * TOLC, `G-D4b frame, weight ${w}`, `C with every sum 1 / (1 - z): ${val(c4)}, ${d05.toExponential(3)} from 0.5 and ${d3.toExponential(3)} from the third driver's (bar ${(2 * TOLC).toExponential(2)}); evals ${c4.evals}`);
  const i0p = mjs4(['4', '2', '0', '0', '1.875e-6', '1', threads], ['--read', '0', EPS2, String(w), '--rplants', '4', '--i0']);
  const cp = mjs4(['4', '2', '0', '0.05', '5.625e-6', '1', threads], ['--read', '0', EPS2, String(w), '--rplants', '4', '--i0', i0p.re_bits, i0p.im_bits]);
  const dp = Math.max(Math.abs(cp.re), Math.abs(cp.im - 0.5));
  say(dp > 10 * TOLC, `P-D4 weight ${w}`, `C with the keep applied along n as well: ${val(cp)}, ${dp.toExponential(3)} from 0.5 = ${(dp / TOLC).toFixed(1)} tol (must exceed 10 tol)`);
}

// ---- G-D4b on the beat, blind: q = 0.4 on axis 0, tol = 4.8e-4
if (!skipBeat) {
  if (!beatI0File || !existsSync(beatI0File)) throw new Error('--beat-i0 <file> is required for G-D4b on the beat');
  const i0Line = readFileSync(beatI0File, 'utf8').split('\n').find((x) => x.startsWith('OK list=0 field=2 ') && x.includes(' plants=0 ') && x.includes(' i0_mode=1 '));
  if (!i0Line) throw new Error('no --i0 line of list 0, field 2 in the file');
  const i0B = parseText(i0Line);
  const withB = ['--i0', i0B.re_bits, i0B.im_bits];
  const TOLB = 4.8e-4;
  const s3 = mjs3(['0', '0', '0', '0.4', '4.8e-4', '0', threads]);
  const l3 = mjs3(['0', '2', '0', '0.4', '3.6e-4', '0', threads], withB);
  for (const w of [0, 1]) {
    const s4 = mjs4(['0', '0', '0', '0.4', '4.8e-4', '0', threads], ['--read', '0', ONE, String(w)]);
    const ds = Math.max(Math.abs(s4.re - s3.re), Math.abs(s4.im - s3.im));
    say(ds <= 2 * TOLB, `G-D4b beat, scalar, weight ${w}`, `the difference from the third driver's E2 is ${ds.toExponential(3)} = ${(ds / TOLB).toFixed(4)} tol (bar 2 tol); evals ${s4.evals} against ${s3.evals}`);
    const l4 = mjs4(['0', '2', '0', '0.4', '3.6e-4', '0', threads], ['--read', '0', ONE, String(w), ...withB]);
    const dl = Math.max(Math.abs(l4.re - l3.re), Math.abs(l4.im - l3.im));
    say(dl <= 2 * TOLB, `G-D4b beat, link A_2, weight ${w}`, `the difference from the third driver's E2 is ${dl.toExponential(3)} = ${(dl / TOLB).toFixed(4)} tol (bar 2 tol); evals ${l4.evals} against ${l3.evals}`);
  }
}

console.log(fails === 0 ? 'GATE G-D4: GREEN' : `GATE G-D4: RED (${fails} failing)`);
process.exit(fails === 0 ? 0 : 1);
