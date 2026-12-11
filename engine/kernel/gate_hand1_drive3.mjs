// Gate G-D3 (SPEC_HAND1_DRIVE_AMEND5.md section 3), before any staked read with hand1_drive3.mjs.
//
//   G-D3   the twin: driver on 1 and 4 threads and twin on 1 and 4 threads, bit for bit on every bit pattern and
//          count of the line, in five cases on frame_list ((i) to (v) of the amendment).
//   G-D3a  zero by T1: |E2| <= 1e-12 on (ii) and (iv).
//   G-D3b  the same integral three ways: the control C (frame_list, field 2, axis 0, plants = 1) at q = 0.4, 0.05,
//          0.0125 and tol = 3e-3 q^2 from this driver, the second and the plain one, each pair within tol; and C at
//          q = 0.05 at the long tolerance 7.5e-8 from this driver and the second, within it.
//   G-D3c  the partition changes nothing: C at q = 0.05, --abig 0.3 and 0.24 within tol.
//   G-D3d  the beat, blind: beat_list, q = 0.1 on axis 0, tol = 3e-5, the scalar field and the link A_2, this driver
//          against the second driver's stage-1 lines; only the differences are printed.
//   P-D3, P-D3b, P-D3d  the plants (a shell dropped; I0 left out; a shell dropped on the beat).
//
// usage: node gate_hand1_drive3.mjs --stage1 <the second driver's stage-1 trans file for list 0>
//          --beat-i0 <file holding (or to receive) the --i0 line of list 0, field 2 at tol 1.875e-8>
//          [--ref-bin path] [--wasm path] [--threads n] [--skip-beat]
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const wasmPath = opt('--wasm', join(here, 'kernel.wasm'));
const threads = opt('--threads', process.env.HAND1_THREADS || '16');
const targetDir = process.env.CARGO_TARGET_DIR || join(here, '..', 'target');
const refBin = opt('--ref-bin', process.env.HAND1_REF3_BIN || join(targetDir, 'release', 'examples', 'hand1_drive3_ref'));
const stage1File = opt('--stage1', '');
const beatI0File = opt('--beat-i0', '');
const skipBeat = args.includes('--skip-beat');
const driver3 = join(here, 'hand1_drive3.mjs');
const driver2 = join(here, 'hand1_drive2.mjs');
const driver1 = join(here, 'hand1_drive.mjs');
const MAX_EVALS = '2000000000';
const I0_MAX_EVALS = '10000000000';
const I0_TOL = '1.875e-8';

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const fromHex = (s) => { bb[0] = BigInt(s); return ff[0]; };

function run(cmd, cmdArgs, limit = '3000') {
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
const mjs3 = (a, extra = [], cap = MAX_EVALS, limit = '3000') =>
  parseLine(run('node', [driver3, ...a, cap, '--wasm', wasmPath, ...extra], limit));
const ref3 = (a, extra = [], cap = MAX_EVALS) => parseLine(run(refBin, [...a, cap, ...extra]));
const mjs2 = (a) => parseLine(run('node', [driver2, ...a, MAX_EVALS, '--wasm', wasmPath]));
const mjs1 = (a) => parseLine(run('node', [driver1, ...a, MAX_EVALS, '--wasm', wasmPath]));
const dist = (x, y) => Math.max(Math.abs(x.re - y.re), Math.abs(x.im - y.im));
const val = (r) => `(re ${r.re.toExponential(9)}, im ${r.im.toExponential(9)})`;
// the line without the thread count and the seconds: every bit pattern and count
const core = (r) => r.raw.replace(/ threads=\d+/, '').replace(/ secs=[0-9.]+/, '');
const tolStr = (x) => x.toExponential(6);

let fails = 0;
const say = (ok, name, detail) => {
  if (!ok) fails++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${detail}`);
};

// ---- the frame's two I0 (plants = 1 for C, plants = 0 for T1)
const i0C = mjs3(['4', '2', '0', '0', I0_TOL, '1', threads], ['--i0'], I0_MAX_EVALS, '7200');
const i00 = mjs3(['4', '2', '0', '0', I0_TOL, '0', threads], ['--i0'], I0_MAX_EVALS, '7200');
console.log(`frame_list I0(C) = ${val(i0C)}, ${i0C.evals} points, capped ${i0C.capped}; I0(0) = ${val(i00)}, ${i00.evals} points, capped ${i00.capped}`);
const withC = ['--i0', i0C.re_bits, i0C.im_bits];
const with0 = ['--i0', i00.re_bits, i00.im_bits];

// ---- G-D3: the twin, bit for bit
const cases = [
  ['(i) --i0, field 2, plants 1', ['4', '2', '0', '0', '1.875e-6', '1'], ['--i0']],
  ['(ii) field 0, q = 0.05, plants 0', ['4', '0', '0', '0.05', '7.5e-6', '0'], []],
  ['(iii) C, q = 0.05', ['4', '2', '0', '0.05', '5.625e-6', '1'], withC],
  ['(iv) field 2, plants 0, q = 0.05', ['4', '2', '0', '0.05', '5.625e-6', '0'], with0],
  ['(v) C, q = 0.4', ['4', '2', '0', '0.4', '3.6e-4', '1'], withC],
];
const kept = {};
for (const [name, a, extra] of cases) {
  const d1 = mjs3([...a, '1'], extra);
  const d4 = mjs3([...a, '4'], extra);
  const r1 = ref3([...a, '1'], extra);
  const r4 = ref3([...a, '4'], extra);
  const same = core(d1) === core(d4) && core(d1) === core(r1) && core(d1) === core(r4);
  kept[name.slice(0, name.indexOf(')') + 1)] = d1;
  say(same, `G-D3 twin ${name}`, `driver 1t, driver 4t, twin 1t, twin 4t ${same ? 'equal on every bit pattern and count' : 'DIFFER'}; re_bits ${d1.re_bits} im_bits ${d1.im_bits} evals ${d1.evals} kcalls ${d1.kcalls} nested ${d1.nested}`);
}

// ---- G-D3a: zero by T1
for (const k of ['(ii)', '(iv)']) {
  const m = Math.max(Math.abs(kept[k].re), Math.abs(kept[k].im));
  say(m <= 1e-12, `G-D3a zero by T1 ${k}`, `|E2| = ${m.toExponential(3)} (bar 1e-12)`);
}

// ---- G-D3b: the same integral three ways
let third05 = null;
for (const q of [0.4, 0.05, 0.0125]) {
  const tol = 3e-3 * q * q;
  const a = ['4', '2', '0', String(q)];
  const t3 = mjs3([...a, tolStr(0.75 * tol), '1', threads], withC);
  const t2 = mjs2([...a, tolStr(tol), '1', threads]);
  const t1 = mjs1([...a, tolStr(tol), '1', threads]);
  if (q === 0.05) third05 = t3;
  const d32 = dist(t3, t2), d31 = dist(t3, t1), d21 = dist(t2, t1);
  say(d32 <= tol && d31 <= tol && d21 <= tol, `G-D3b C at q = ${q}, tol = ${tolStr(tol)}`,
    `third ${val(t3)} (${t3.evals} points, capped ${t3.capped}); third - second ${d32.toExponential(3)}, third - plain ${d31.toExponential(3)}, second - plain ${d21.toExponential(3)}; capped boxes second ${t2.capped}, plain ${t1.capped}`);
}
const TOL_L = 7.5e-8;
const longA = ['4', '2', '0', '0.05'];
const third05L = mjs3([...longA, tolStr(0.75 * TOL_L), '1', threads], withC);
const second05L = mjs2([...longA, tolStr(TOL_L), '1', threads]);
{
  const d = dist(third05L, second05L);
  say(d <= TOL_L, 'G-D3b C at q = 0.05, the long tolerance 7.5e-8',
    `third ${val(third05L)} (${third05L.evals} points, capped ${third05L.capped}); third - second ${d.toExponential(3)} = ${(d / TOL_L).toFixed(3)} tol; second: ${second05L.evals} points, capped ${second05L.capped}`);
}

// ---- G-D3c: the partition changes nothing
{
  const tol = 7.5e-6;
  const a = ['4', '2', '0', '0.05', tolStr(0.75 * tol), '1', threads];
  const b24 = mjs3(a, [...withC, '--abig', '0.24']);
  const d = dist(third05, b24);
  say(d <= tol, 'G-D3c --abig 0.3 against 0.24', `difference ${d.toExponential(3)} (tol ${tolStr(tol)}); points ${third05.evals} and ${b24.evals}`);
}

// ---- P-D3, P-D3b: the plants at the long tolerance
{
  const a = [...longA, tolStr(0.75 * TOL_L), '1', threads];
  const dropped = mjs3(a, [...withC, '--drop-shell', '0']);
  const d = dist(dropped, second05L);
  say(d > 10 * TOL_L, 'P-D3 plant convicted', `shell 0 dropped misses the second driver's value by ${d.toExponential(3)} = ${(d / TOL_L).toFixed(1)} tol (bar: more than 10 tol)`);
  const noI0 = mjs3(a, []);
  const d2 = dist(noI0, second05L);
  say(d2 > 10 * TOL_L, 'P-D3b plant convicted', `I0 left out misses the second driver's value by ${d2.toExponential(3)} = ${(d2 / TOL_L).toExponential(2)} tol (bar: more than 10 tol)`);
}

// ---- G-D3d, P-D3d: the beat, blind (differences only)
if (skipBeat) {
  say(false, 'G-D3d the beat, blind', 'skipped by --skip-beat: the gate is not complete');
} else {
  if (!stage1File || !existsSync(stage1File)) throw new Error('--stage1 <file> is required for G-D3d');
  if (!beatI0File) throw new Error('--beat-i0 <file> is required for G-D3d');
  const tol = 3e-5;
  const secondLine = (field) => {
    const key = `OK list=0 field=${field} axis=0 q=0.1 tol=3.000000e-5 plants=0 `;
    const l = readFileSync(stage1File, 'utf8').split('\n').find((x) => x.startsWith(key));
    if (!l) throw new Error(`the second driver's line is absent: ${key}`);
    return parseText(l);
  };
  const i0Key = `OK list=0 field=2 axis=0 q=0 tol=${I0_TOL} plants=0 `;
  let i0Line = existsSync(beatI0File) ? readFileSync(beatI0File, 'utf8').split('\n').find((x) => x.startsWith(i0Key) && x.includes(' i0_mode=1 ')) : null;
  if (!i0Line) {
    const out = run('node', [driver3, '0', '2', '0', '0', I0_TOL, '0', threads, I0_MAX_EVALS, '--wasm', wasmPath, '--i0'], '7200');
    i0Line = out.trim().split('\n').pop().trim();
    appendFileSync(beatI0File, i0Line + '\n');
  }
  const i0B = parseText(i0Line);
  console.log(`beat_list I0 of A_2: ${i0B.evals} points, capped ${i0B.capped} (value in ${beatI0File}, not printed)`);
  const s0 = secondLine(0), s2 = secondLine(2);
  const t0 = mjs3(['0', '0', '0', '0.1', tolStr(tol), '0', threads], []);
  const d0 = dist(t0, s0);
  say(d0 <= tol && t0.capped === '0', 'G-D3d the beat, scalar field, q = 0.1',
    `|E2(third) - E2(second)| = ${d0.toExponential(3)} = ${(d0 / tol).toFixed(4)} tol; points third ${t0.evals} (kernel calls ${t0.kcalls}, capped ${t0.capped}), second ${s0.evals}`);
  const t2 = mjs3(['0', '2', '0', '0.1', tolStr(0.75 * tol), '0', threads], ['--i0', i0B.re_bits, i0B.im_bits]);
  const d2 = dist(t2, s2);
  say(d2 <= tol && t2.capped === '0', 'G-D3d the beat, link A_2, q = 0.1',
    `|E2(third) - E2(second)| = ${d2.toExponential(3)} = ${(d2 / tol).toFixed(4)} tol; points third ${t2.evals} (kernel calls ${t2.kcalls}, capped ${t2.capped}), second ${s2.evals}`);
  const p = mjs3(['0', '0', '0', '0.1', tolStr(tol), '0', threads], ['--drop-shell', '1']);
  const dp = dist(p, s0);
  say(dp > tol, 'P-D3d plant convicted', `shell 1 dropped on the beat differs from the second driver by ${dp.toExponential(3)} = ${(dp / tol).toFixed(1)} tol (bar: more than tol, G-D3d's own)`);
}

console.log(fails === 0 ? 'GATE G-D3: GREEN' : `GATE G-D3: RED (${fails} failed)`);
process.exit(fails === 0 ? 0 : 1);
