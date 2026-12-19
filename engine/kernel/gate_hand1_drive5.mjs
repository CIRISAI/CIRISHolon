// Gate G-D5 (SPEC_HAND1_DRIVE_AMEND7.md section 2), before any integral is taken with the fifth driver for a stake.
//
//   G-D5   with --part all the fifth driver prints the fourth's line and ` part=all` after it (two cases).
//   G-D5t  the twin: for ext and for near, driver on 1 and 4 threads and twin on 4, bit for bit (two cases).
//   G-D5s  the parts add up (amendment 8): in each part of the difference integral
//          |all - (ext + near)| <= (n_c + n_n) eps M, M = |ext| + |near| in complex size, n_c the centres and
//          n_n = n_c / 3; and the counts of rule points, kernel calls and boxes add exactly.
//   P-D5   near with one shell left out (--drop-shell 1): the miss must be more than 1e-9 M.
//
// Frame integrals with --read 0.03 eps2. usage: node gate_hand1_drive5.mjs [--ref-bin path]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const targetDir = process.env.CARGO_TARGET_DIR || join(here, '..', 'target');
const refBin = opt('--ref-bin', join(targetDir, 'release', 'examples', 'hand1_drive5_ref'));
const driver4 = join(here, 'hand1_drive4.mjs');
const driver5 = join(here, 'hand1_drive5.mjs');
const MAX_EVALS = '2000000000';
const pins = JSON.parse(readFileSync(join(here, 'pins_hand1_read.json'), 'utf8'));
const EPS2 = pins.eps['0.02'];
const ZERO = '0x0000000000000000';
const EPS = 2 ** -52;

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const fromHex = (s) => { bb[0] = BigInt(s); return ff[0]; };
const run = (cmd, a) => execFileSync('timeout', ['6000', 'nice', '-n', '19', cmd, ...a], { encoding: 'utf8', maxBuffer: 1 << 24 });
function parseLine(out) {
  const line = out.trim().split('\n').pop().trim(), parts = line.split(/\s+/), rec = { status: parts[0], raw: line };
  for (const p of parts.slice(1)) { const eq = p.indexOf('='); if (eq > 0) rec[p.slice(0, eq)] = p.slice(eq + 1); }
  if (rec.status !== 'OK') throw new Error(`run did not finish OK: ${rec.status} ${parts.slice(1, 7).join(' ')}`);
  rec.d = [fromHex(rec.d_re_bits), fromHex(rec.d_im_bits)];
  return rec;
}
const mjs4 = (a, extra) => parseLine(run('node', [driver4, ...a, MAX_EVALS, ...extra]));
const mjs5 = (a, extra) => parseLine(run('node', [driver5, ...a, MAX_EVALS, ...extra]));
const ref5 = (a, extra) => parseLine(run(refBin, [...a, MAX_EVALS, ...extra]));
const core = (r) => r.raw.replace(/ threads=\d+/, '').replace(/ secs=[0-9.]+/, '');
let pass = 0, fail = 0;
const say = (ok, name, text) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${text}`); if (ok) pass++; else fail++; };

const rd = ['--read', '0.03', EPS2, '0'];
const cases = [
  ['(i) weight 0, field 0, q 0.05', ['4', '0', '0', '0.05', '7.5e-6', '0'], rd],
  ['(iii) weight 0, field 2, q 0.05, I0 given as zero', ['4', '2', '0', '0.05', '7.5e-6', '0'], [...rd, '--i0', ZERO, ZERO]],
];
for (const [ci, [name, a, extra]] of cases.entries()) {
  const four = mjs4([...a, '4'], extra), all = mjs5([...a, '4'], [...extra, '--part', 'all']);
  say(core(all) === `${core(four)} part=all`, `G-D5 ${name}`, `the fifth driver with --part all prints the fourth's line and part=all; evals ${all.evals} nested ${all.nested}`);
  const part = {};
  for (const p of ['ext', 'near']) {
    const d1 = mjs5([...a, '1'], [...extra, '--part', p]), d4 = mjs5([...a, '4'], [...extra, '--part', p]), t4 = ref5([...a, '4'], [...extra, '--part', p]);
    say(core(d1) === core(d4) && core(d4) === core(t4), `G-D5t ${name}, ${p}`, `driver 1t, driver 4t, twin 4t equal on every bit pattern and count; evals ${d4.evals} kcalls ${d4.kcalls}`);
    part[p] = d4;
  }
  const sums = (near) => {
    const M = Math.hypot(part.ext.d[0], part.ext.d[1]) + Math.hypot(near.d[0], near.d[1]);
    const miss = [0, 1].map((i) => Math.abs(all.d[i] - (part.ext.d[i] + near.d[i])) / M);
    const counts = ['evals', 'kcalls', 'boxes'].every((k) => BigInt(part.ext[k]) + BigInt(near[k]) === BigInt(all[k]));
    const nc = Number(all.centres);
    return { miss: Math.max(...miss), counts, bar: (nc + nc / 3) * EPS };
  };
  const s = sums(part.near);
  say(s.miss <= s.bar && s.counts, `G-D5s ${name}`, `|all - (ext + near)| is ${s.miss.toExponential(2)} of M = |ext| + |near| (bar ${s.bar.toExponential(2)}); counts add exactly: ${s.counts}; the exterior takes ${part.ext.evals} of ${all.evals} rule points`);
  if (ci === 0) {
    const dropped = mjs5([...a, '4'], [...extra, '--part', 'near', '--drop-shell', '1']);
    const p = sums(dropped);
    say(p.miss > 1e-9, 'P-D5 (a shell left out of near)', `G-D5s misses by ${p.miss.toExponential(2)} of M (must be over 1e-9): ${p.miss > 1e-9 ? 'CONVICTED' : 'NOT CONVICTED'}`);
  }
}
console.log(`GATE G-D5 ${fail === 0 ? 'GREEN' : 'RED'}: ${pass} PASS, ${fail} FAIL`);
process.exit(fail === 0 ? 0 : 1);
