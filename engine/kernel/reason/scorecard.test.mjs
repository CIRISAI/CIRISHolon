// Tests of scorecard.sh on made logs and made files, on the lines that need no kernel, cargo or reader run.
// usage: node scorecard.test.mjs        (SCORECARD=path runs another copy; scorecard.plants.mjs does)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const SCRIPT = process.env.SCORECARD ?? path.join(HERE, 'scorecard.sh');
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'scorecard-'));

function log(dir, name, arm, seed, w, perStep = '3.200', numbers = arm === 'a' ? 1100035 : 3201024) {
  const b = ((16000 + w) / 1e4).toFixed(4);
  fs.writeFileSync(path.join(dir, `${name}.log`), [
    `F2 arm ${arm} s${seed}: ${numbers} numbers, 1500 steps of 1500`,
    `arm ${arm} s${seed} step 0 8.103 bits/byte |g| 12.103 3s`,
    `arm ${arm} s${seed} step 25 4.281 bits/byte |g| 1.352 76s`,
    `trained 1500 steps in 4800.0 s: ${perStep} s a step`,
    `weights: /runs/f2/arm_${arm}.s${seed}.1500.bin`,
    `F2 arm ${arm} s${seed} step 1500: ${b} bits a character on ORIGIN-1's scoring text`].join('\n') + '\n');
}
function logs(n, ds, opts = {}) {
  const dir = tmp();
  for (let s = 1; s <= n; s++) {
    log(dir, `a${s}`, 'a', s, 300, opts.pa ?? '3.200');
    log(dir, `b${s}`, 'b', s, 300 + ds[s - 1], opts.pb ?? '3.100');
  }
  return dir;
}
// the PATH holds node and the shell's tools, and no wasm-tools and no cargo
function env(extra = {}) {
  const bin = tmp();
  for (const t of ['node']) fs.symlinkSync(process.execPath, path.join(bin, t));
  const e = { ...process.env, PATH: `${bin}:/usr/bin:/bin`, ...extra };
  delete e.SCORECARD_SLOT; delete e.SCORECARD_WASM_STANDIN;
  for (const [k, v] of Object.entries(extra)) if (v === undefined) delete e[k]; else e[k] = v;
  return e;
}
function card(args, extra) {
  const r = spawnSync('bash', [SCRIPT, '--scratch', tmp(), ...args], { encoding: 'utf8', env: env(extra) });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout;
}
const line = (out, id) => {
  const l = out.split('\n').find((x) => x.split(' | ')[1] === id);
  assert.ok(l, `no line ${id} in\n${out}`);
  return l;
};
const status = (out, id) => line(out, id).split(' | ')[0];
const counts = (out) => /^green (\d+), red (\d+), not run (\d+)$/m.exec(out).slice(1).map(Number);

test('a kernel check with no wasm-tools is NOT RUN, never GREEN, with the reason', () => {
  const out = card(['--only', 'kernel-gate,kernel-rebuild,plants', '--plants']);
  for (const id of ['kernel-gate', 'kernel-rebuild', 'plants']) {
    assert.equal(status(out, id), 'NOT RUN');
    assert.match(line(out, id), /wasm-tools is not on PATH/);
  }
  const empty = tmp();
  const out2 = card(['--only', 'kernel-gate'], { SCORECARD_WASM_STANDIN: empty });
  assert.equal(status(out2, 'kernel-gate'), 'NOT RUN');
  assert.match(line(out2, 'kernel-gate'), /holds no executable wasm-tools/);
  assert.deepEqual(counts(out2), [0, 0, 1]);
});

test('the gradient with no cargo is NOT RUN; the planted faults without --plants are NOT RUN', () => {
  const out = card(['--only', 'gradient,v6-shape,plants']);
  assert.equal(status(out, 'gradient'), 'NOT RUN');
  assert.match(line(out, 'gradient'), /cargo is not on PATH/);
  assert.equal(status(out, 'v6-shape'), 'NOT RUN');
  assert.match(line(out, 'plants'), /run with --plants/);
});

test('the beat pays: four seeds NOT RUN with "n of 5 seeds", five under GREEN, five over RED', () => {
  const ds = [469, 300, 512, 410, 380];
  let out = card(['--only', 'beat', '--logs', logs(4, ds)]);
  assert.equal(status(out, 'beat'), 'NOT RUN');
  assert.match(line(out, 'beat'), /n of 5 seeds: 4 of 5 seeds paired/);
  assert.match(line(out, 'beat'), /s1 a 1\.6300 b 1\.6769/);
  out = card(['--only', 'beat', '--logs', logs(5, ds)]);
  assert.equal(status(out, 'beat'), 'GREEN');
  assert.match(line(out, 'beat'), /\(a\) at 1500 is under \(b\) at 1500/);
  out = card(['--only', 'beat', '--logs', logs(5, ds.map((d) => -d))]);
  assert.equal(status(out, 'beat'), 'RED');
  out = card(['--only', 'beat', '--logs', logs(5, [10, -20, 5, 15, -12])]);
  assert.equal(status(out, 'beat'), 'RED');
  assert.match(line(out, 'beat'), /is level with/);
  out = card(['--only', 'beat']);
  assert.equal(status(out, 'beat'), 'NOT RUN');
});

test('per weight and per second: GREEN at (b)\'s seconds times 1.05, RED over it, the counts and the load note printed', () => {
  const ds = [469, 300, 512, 410, 380];
  let out = card(['--only', 'cost', '--logs', logs(5, ds, { pa: '3.255', pb: '3.100' }), '--load-note', 'three trainings at once']);
  assert.equal(status(out, 'cost'), 'GREEN');
  assert.match(line(out, 'cost'), /\(a\) 1100035 numbers, \(b\) 3201024/);
  assert.match(line(out, 'cost'), /\(a\) 3\.2550, \(b\) 3\.1000; seconds taken under: three trainings at once/);
  out = card(['--only', 'cost', '--logs', logs(5, ds, { pa: '3.256', pb: '3.100' })]);
  assert.equal(status(out, 'cost'), 'RED');
  out = card(['--only', 'cost', '--logs', logs(5, ds.map((d) => -d), { pa: '3.000', pb: '3.100' })]);
  assert.equal(status(out, 'cost'), 'RED');
  out = card(['--only', 'cost', '--logs', logs(3, ds)]);
  assert.equal(status(out, 'cost'), 'NOT RUN');
  assert.match(line(out, 'cost'), /n of 5 seeds: 3 of 5 seeds/);
});

test('F1: within 0.030 of 1.6539 GREEN, outside RED, no log NOT RUN', () => {
  const dir = tmp(), f = path.join(dir, 'f1.log');
  fs.writeFileSync(f, "F1 s1 step 1500: 1.6839 bits a character on ORIGIN-1's scoring text; bar 1.6539 +- 0.03: met\n");
  assert.equal(status(card(['--only', 'f1', '--f1-log', f]), 'f1'), 'GREEN');
  fs.writeFileSync(f, "F1 s1 step 1500: 1.6840 bits a character on ORIGIN-1's scoring text; bar 1.6539 +- 0.03: missed\n");
  assert.equal(status(card(['--only', 'f1', '--f1-log', f]), 'f1'), 'RED');
  fs.writeFileSync(f, "F2 arm v6 s1 step 1500: 1.6610 bits a character on ORIGIN-1's scoring text\n");
  assert.match(line(card(['--only', 'f1', '--f1-log', f]), 'f1'), /^GREEN .*1\.6610 \(\|B - 1\.6539\| = 0\.0071\)/);
  assert.equal(status(card(['--only', 'f1']), 'f1'), 'NOT RUN');
});

test('reproducible: equal logs and weights GREEN; a step line or the score apart RED; the data digests', () => {
  const dir = tmp();
  log(dir, 'r1', 'a', 1, 300); log(dir, 'r2', 'a', 1, 300);
  const p = (n) => path.join(dir, `${n}.log`);
  assert.equal(status(card(['--only', 'same-logs', '--same', p('r1'), p('r2')]), 'same-logs'), 'GREEN');
  fs.writeFileSync(p('r3'), fs.readFileSync(p('r1'), 'utf8').replace('step 25 4.281', 'step 25 4.282'));
  assert.equal(status(card(['--only', 'same-logs', '--same', p('r1'), p('r3')]), 'same-logs'), 'RED');
  fs.writeFileSync(p('r4'), fs.readFileSync(p('r1'), 'utf8').replace('1.6300 bits a character', '1.6301 bits a character'));
  assert.equal(status(card(['--only', 'same-logs', '--same', p('r1'), p('r4')]), 'same-logs'), 'RED');
  const w1 = path.join(dir, 'w1.bin'), w2 = path.join(dir, 'w2.bin'), w3 = path.join(dir, 'w3.bin');
  fs.writeFileSync(w1, 'HRT1abc'); fs.writeFileSync(w2, 'HRT1abc'); fs.writeFileSync(w3, 'HRT1abd');
  assert.equal(status(card(['--only', 'same-weights', '--same-weights', w1, w2]), 'same-weights'), 'GREEN');
  assert.equal(status(card(['--only', 'same-weights', '--same-weights', w1, w3]), 'same-weights'), 'RED');
  assert.equal(status(card(['--only', 'same-logs,same-weights,data']), 'data'), 'NOT RUN');
  assert.equal(status(card(['--only', 'data', '--valid', w1, '--score', w2]), 'data'), 'RED');
});

test('the kernel process alone is NOT RUN, M6 owed', () => {
  assert.match(line(card(['--only', 'kernel-alone']), 'kernel-alone'), /^NOT RUN .*M6 is owed/);
});

test('ships: GREEN only when every line above is green; the three counts', () => {
  const ds = [469, 300, 512, 410, 380];
  let out = card(['--only', 'beat,ships', '--logs', logs(5, ds)]);
  assert.equal(status(out, 'ships'), 'GREEN');
  assert.deepEqual(counts(out), [2, 0, 0]);
  out = card(['--only', 'beat,kernel-alone,ships', '--logs', logs(5, ds)]);
  assert.equal(status(out, 'ships'), 'RED');
  assert.match(line(out, 'ships'), /1 green \(0 with the stand-in\), 0 red, 1 not run/);
  assert.deepEqual(counts(out), [1, 1, 1]);
  out = card(['--only', 'beat,ships', '--logs', logs(5, ds.map((d) => -d))]);
  assert.equal(status(out, 'ships'), 'RED');
});
