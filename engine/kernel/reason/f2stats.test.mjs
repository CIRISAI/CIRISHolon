// Tests of f2stats.mjs: made logs whose differences are whole numbers of ten-thousandths; every mean, deviation and
// standard error is formed again here from those whole numbers.
// usage: node f2stats.test.mjs        (F2STATS=path runs another copy of the script; f2stats.plants.mjs does)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const SCRIPT = process.env.F2STATS ?? path.join(HERE, 'f2stats.mjs');

// every folder a test makes is removed when the tests end
const made = [];
process.on('exit', () => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });
const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'f2stats-')); made.push(d); return d; };
// a score of 1.6000 + w ten-thousandths, printed as the run prints it
const sc = (w) => (16000 + w) / 1e4;
const txt = (w) => sc(w).toFixed(4);

// a run log as f2 train writes it; opts.end = false stops before the weights and score lines,
// opts.weightsOnly = true writes the weights line and no score
function log(dir, name, arm, seed, N, w, opts = {}) {
  const recipe = opts.recipe ?? (N === 1500 ? '1500' : `r${N}`);
  const L = [`F2 arm ${arm} s${seed}: 1100035 numbers, ${N} steps of ${N}`];
  for (let s = 0; s <= 50; s += 25) L.push(`arm ${arm} s${seed} step ${s} ${(8 - s / 25).toFixed(3)} bits/byte |g| 1.000 ${s * 3}s`);
  if (opts.end !== false) {
    L.push(`trained ${N} steps in ${(N * 3.2).toFixed(1)} s: ${opts.perStep ?? '3.200'} s a step`);
    L.push(`weights: /runs/f2/arm_${arm}.s${seed}.${recipe}.bin`);
    if (!opts.weightsOnly) L.push(`F2 arm ${arm} s${seed} step ${N}: ${txt(w)} bits a character on ORIGIN-1's scoring text`);
  }
  fs.writeFileSync(path.join(dir, `${name}.log`), L.join('\n') + '\n');
}
const run = (...args) => execFileSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
const num = (out, label) => {
  const m = new RegExp(`${label.replace(/[()]/g, '\\$&')} = (-?[0-9.e+-]+|NaN)`).exec(out);
  assert.ok(m, `no "${label}" in\n${out}`);
  return Number(m[1]);
};
// toPrecision(10) rounds to 5e-10 relative; f64 sums of differences of numbers near 1.6 err under 1e-12 absolute
const near = (got, want, what) => assert.ok(Math.abs(got - want) <= 1e-9 * Math.abs(want) + 1e-12, `${what}: ${got} against ${want}`);

// formed here from whole ten-thousandths
function formed(ws) {
  const n = ws.length, S = ws.reduce((s, w) => s + w, 0), SS = ws.reduce((s, w) => s + w * w, 0);
  const Q = n * SS - S * S; // n (n - 1) var, in (1e-4)^2
  const mean = S / n / 1e4, sd = Math.sqrt(Q / (n * (n - 1))) / 1e4, se = sd / Math.sqrt(n);
  return { n, mean, sd, se };
}
function pairedLogs(xs, ds, armX = 'a', armY = 'b') {
  const dir = tmp();
  xs.forEach((x, i) => {
    if (x !== null) log(dir, `x${i + 1}`, armX, i + 1, 1500, x);
    if (ds[i] !== null) log(dir, `y${i + 1}`, armY, i + 1, 1500, x + ds[i]);
  });
  return dir;
}
function checkNumbers(out, ws) {
  const f = formed(ws);
  near(num(out, 'mean d'), f.mean, 'mean');
  near(num(out, 'standard deviation (n - 1)'), f.sd, 'deviation');
  near(num(out, `standard error = deviation / sqrt(${f.n})`), f.se, 'standard error');
  near(num(out, 'twice the standard error'), 2 * f.se, 'twice the standard error');
  assert.match(out, new RegExp(`n = ${f.n} \\(${f.n} of 5 seeds\\)`));
}

test('under: (a) is under (b), five seeds, the numbers formed again', () => {
  const xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, 380];
  const out = run('paired', '--logs', pairedLogs(xs, ds), '--x', 'a', '--y', 'b');
  checkNumbers(out, ds);
  assert.match(out, /^answer: \(a\) at 1500 is under \(b\) at 1500$/m);
  assert.doesNotMatch(out, /n of 5 seeds/);
  for (let i = 0; i < 5; i++) assert.match(out, new RegExp(`seed ${i + 1}: b_X = ${txt(xs[i]).replace('.', '\\.')}, b_Y = ${txt(xs[i] + ds[i]).replace('.', '\\.')}`));
});

test('over: (a) is over (b)', () => {
  const xs = [500, 520, 480, 510, 495], ds = [-120, -95, -140, -101, -88];
  const out = run('paired', '--logs', pairedLogs(xs, ds), '--x', 'a', '--y', 'b');
  checkNumbers(out, ds);
  assert.match(out, /^answer: \(a\) at 1500 is over \(b\) at 1500$/m);
});

test('level: the mean inside twice the standard error', () => {
  const xs = [400, 410, 420, 430, 440], ds = [10, -20, 5, 15, -12];
  const out = run('paired', '--logs', pairedLogs(xs, ds), '--x', 'a', '--y', 'b');
  checkNumbers(out, ds);
  assert.match(out, /^answer: \(a\) at 1500 is level with \(b\) at 1500$/m);
});

test('a tie at exactly twice the standard error is level; four seeds say "n of 5 seeds"', () => {
  // d = 3, 3, 3, -1 ten-thousandths: mean 2, deviation 2, standard error 1, twice it 2
  const xs = [400, 400, 400, 400, null], ds = [3, 3, 3, -1, null];
  const out = run('paired', '--logs', pairedLogs(xs, ds), '--x', 'a', '--y', 'b');
  checkNumbers(out, [3, 3, 3, -1]);
  near(num(out, 'mean d'), 2e-4, 'mean');
  near(num(out, 'twice the standard error'), 2e-4, 'twice the standard error');
  assert.match(out, /^answer: \(a\) at 1500 is level with \(b\) at 1500; n of 5 seeds: 4 of 5 seeds$/m);
  // the same tie turned over: still level
  const out2 = run('paired', '--logs', pairedLogs(xs, ds.map((d) => (d === null ? null : -d))), '--x', 'a', '--y', 'b');
  assert.match(out2, /^answer: \(a\) at 1500 is level with \(b\) at 1500;/m);
  // one ten-thousandth more on one seed puts it over the edge: under
  const out3 = run('paired', '--logs', pairedLogs([400, 400, 400, 400, null], [4, 3, 3, -1, null]), '--x', 'a', '--y', 'b');
  const f = formed([4, 3, 3, -1]);
  assert.ok(f.mean > 2 * f.se);
  assert.match(out3, /^answer: \(a\) at 1500 is under \(b\) at 1500;/m);
});

test('an unfinished log is listed and not counted', () => {
  const xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, null];
  const dir = pairedLogs(xs, ds);
  log(dir, 'y5', 'b', 5, 1500, 0, { end: false });
  log(dir, 'y5b', 'b', 5, 1500, 0, { weightsOnly: true });
  const out = run('paired', '--logs', dir, '--x', 'a', '--y', 'b');
  assert.match(out, /not ended: .*y5\.log \(arm b s5, 1500 steps of 1500, last step line 50\): has not ended/);
  assert.match(out, /not ended: .*y5b\.log \(arm b s5, 1500 steps of 1500, last step line 50, weights written, no score\): has not ended/);
  checkNumbers(out, [469, 300, 512, 410]);
  assert.match(out, /n of 5 seeds: 4 of 5 seeds/);
});

test('a seed present in one arm only is not paired', () => {
  const xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, null];
  const out = run('paired', '--logs', pairedLogs(xs, ds), '--x', 'a', '--y', 'b');
  assert.match(out, /not paired: seed 5: \(a\) at 1500 only/);
  checkNumbers(out, [469, 300, 512, 410]);
});

test('the exploring seed 9 is not read, and a stopped run is not a recipe-end score', () => {
  const xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, 380];
  const dir = pairedLogs(xs, ds);
  log(dir, 'x9', 'a', 9, 1500, 0);
  log(dir, 'y9', 'b', 9, 1500, 9000);
  fs.writeFileSync(path.join(dir, 'eq.log'), [
    'F2 arm a s1: 1100035 numbers, 25 steps of 1500', 'trained 25 steps in 84.4 s: 3.378 s a step',
    'weights: native/arm_a.s1.25.bin', "F2 arm a s1 step 25: 4.3441 bits a character on ORIGIN-1's scoring text"].join('\n'));
  const out = run('paired', '--logs', dir, '--x', 'a', '--y', 'b');
  checkNumbers(out, ds);
  assert.match(out, /not counted: .*eq\.log: arm a s1 stopped at step 25 of a 1500-step recipe/);
});

test('spread: the arm\'s sigma divides by n - 1', () => {
  const dir = tmp(), ws = [291, 250, 330, 270, 310];
  ws.forEach((w, i) => log(dir, `a${i}`, 'a', i + 1, 1500, w));
  const out = run('spread', '--logs', dir, '--arm', 'a');
  const n = 5, S = ws.reduce((s, w) => s + w, 0), Q = n * ws.reduce((s, w) => s + w * w, 0) - S * S;
  near(Number(/^sigma: (\S+) \(5 of 5 seeds\)$/m.exec(out)[1]), Math.sqrt(Q / (n * (n - 1))) / 1e4, 'sigma');
});

test('lead: Delta = L(375) - L(1500), narrows, widens and level each reached', () => {
  const mk = (deltas) => {
    const dir = tmp(), L15 = [469, 300, 512, 410, 380];
    for (let s = 1; s <= 5; s++) {
      log(dir, `a15_${s}`, 'a', s, 1500, 300);
      log(dir, `b15_${s}`, 'b', s, 1500, 300 + L15[s - 1]);
      log(dir, `a375_${s}`, 'a', s, 375, 5000);
      log(dir, `b375_${s}`, 'b', s, 375, 5000 + L15[s - 1] + deltas[s - 1]);
    }
    log(dir, 'a6000', 'a', 1, 6000, -1000);
    log(dir, 'b6000', 'b', 1, 6000, -1000 + 200);
    return dir;
  };
  const cases = [[[300, 250, 280, 310, 260], 'narrows'], [[-300, -250, -280, -310, -260], 'widens'], [[30, -25, 10, -5, -12], 'is level']];
  for (const [deltas, word] of cases) {
    const out = run('lead', '--logs', mk(deltas));
    const f = formed(deltas);
    near(num(out, 'mean Delta'), f.mean, 'mean Delta');
    near(num(out, 'standard deviation (n - 1)'), f.sd, 'deviation');
    near(num(out, 'standard error'), f.se, 'standard error');
    assert.match(out, new RegExp(`^answer: the lead ${word}$`, 'm'));
    const l15 = formed([469, 300, 512, 410, 380]);
    assert.match(out, /6,000 steps, seed 1 \(one seed\): L = 0\.02000000000/);
    near(Number(/beside the lead at 1,500 on 5 seeds: mean (\S+),/.exec(out)[1]), l15.mean, 'lead at 1500');
    near(Number(/standard deviation (\S+), the 6,000/.exec(out)[1]), l15.sd, 'lead deviation');
  }
});

test('all: F2 and RF read; the bar met only on five seeds', () => {
  const dir = pairedLogs([291, 250, 330, 270, 310], [469, 300, 512, 410, 380]);
  for (let s = 1; s <= 5; s++) log(dir, `f15_${s}`, 'f', s, 1500, 100 + s);
  const out = run('all', '--logs', dir);
  assert.match(out, /== F2 on a second machine[^\n]*\n(?:[^\n]*\n)*?answer: \(a\) at 1500 is under \(b\) at 1500\nbar: met/);
  assert.match(out, /answer: \(f\) at 1500 is under \(a\) at 1500\nbar: met/);
  const dir4 = pairedLogs([291, 250, 330, 270, null], [469, 300, 512, 410, null]);
  assert.match(run('all', '--logs', dir4), /bar: owed, n of 5 seeds \(4 of 5 seeds\)/);
});

// a made log of one run whose score is printed as given (opts.text) or as 1.6000 + w ten-thousandths
function logText(dir, name, arm, seed, N, text, extra = []) {
  const recipe = N === 1500 ? '1500' : `r${N}`;
  fs.writeFileSync(path.join(dir, `${name}.log`), [
    `F2 arm ${arm} s${seed}: 1100035 numbers, ${N} steps of ${N === 1500 ? 1500 : N}`,
    `arm ${arm} s${seed} step 0 8.000 bits/byte |g| 1.000 0s`,
    `trained ${N} steps in ${N * 3} s: 3.000 s a step`,
    `weights: /runs/f2/arm_${arm}.s${seed}.${recipe}.bin`,
    ...extra,
    `F2 arm ${arm} s${seed} step ${N}: ${text} bits a character on ORIGIN-1's scoring text`].join('\n') + '\n');
}
const section = (out, head) => {
  const i = out.indexOf(`== ${head}`);
  assert.ok(i >= 0, `no section ${head} in\n${out}`);
  const j = out.indexOf('\n== ', i + 1);
  return out.slice(i, j < 0 ? out.length : j);
};

test('RF at equal bytes: (f) at 500 level with (a) at 1500 meets the bar; (f) at 500 over (a) misses it', () => {
  const mk = (ds) => {
    const dir = tmp(), xs = [291, 250, 330, 270, 310];
    for (let s = 1; s <= 5; s++) {
      log(dir, `a${s}`, 'a', s, 1500, xs[s - 1]);
      log(dir, `f${s}`, 'f', s, 500, xs[s - 1] - ds[s - 1]);
    }
    return dir;
  };
  // d = b_a - b_f: level
  let sec = section(run('all', '--logs', mk([10, -20, 5, 15, -12])), 'RF at equal bytes');
  assert.match(sec, /answer: \(f\) at 500 is level with \(a\) at 1500\nbar: met/);
  // (f) at 500 under (a): met
  sec = section(run('all', '--logs', mk([300, 250, 280, 310, 260])), 'RF at equal bytes');
  assert.match(sec, /answer: \(f\) at 500 is under \(a\) at 1500\nbar: met/);
  // (f) at 500 over (a): missed
  sec = section(run('all', '--logs', mk([-300, -250, -280, -310, -260])), 'RF at equal bytes');
  assert.match(sec, /answer: \(f\) at 500 is over \(a\) at 1500\nbar: missed/);
});

test('QQ: an arm at 1,500 against itself at 375, X = 1500 and Y = 375; under meets the bar, over misses it', () => {
  const mk = (sign) => {
    const dir = tmp(), xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, 380];
    for (let s = 1; s <= 5; s++) {
      log(dir, `b15_${s}`, 'b', s, 1500, xs[s - 1]);
      log(dir, `b375_${s}`, 'b', s, 375, xs[s - 1] + sign * ds[s - 1]);
    }
    return dir;
  };
  let sec = section(run('all', '--logs', mk(1)), 'QQ quantity');
  assert.match(sec, /paired: X = \(b\) at 1500, Y = \(b\) at 375/);
  assert.match(sec, /answer: \(b\) at 1500 is under \(b\) at 375\nbar: met/);
  sec = section(run('all', '--logs', mk(-1)), 'QQ quantity');
  assert.match(sec, /answer: \(b\) at 1500 is over \(b\) at 375\nbar: missed/);
});

test('TB: (a) under (e) meets the bar, (a) over (e) misses it', () => {
  const mk = (sign) => {
    const dir = tmp(), xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, 380];
    for (let s = 1; s <= 5; s++) {
      log(dir, `a${s}`, 'a', s, 1500, xs[s - 1]);
      log(dir, `e${s}`, 'e', s, 1500, xs[s - 1] + sign * ds[s - 1]);
    }
    return dir;
  };
  let sec = section(run('all', '--logs', mk(1)), 'TB the turn');
  assert.match(sec, /answer: \(a\) at 1500 is under \(e\) at 1500\nbar: met/);
  sec = section(run('all', '--logs', mk(-1)), 'TB the turn');
  assert.match(sec, /answer: \(a\) at 1500 is over \(e\) at 1500\nbar: missed/);
});

test('two logs with different scores for one (arm, seed, length) are refused, neither counted; equal ones count once', () => {
  const xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, 380];
  const dir = pairedLogs(xs, ds);
  log(dir, 'y5again', 'b', 5, 1500, xs[4] + ds[4] + 1);
  let out = run('paired', '--logs', dir, '--x', 'a', '--y', 'b');
  assert.match(out, /not counted: .*two scores for one key, neither counted/);
  assert.match(out, /not paired: seed 5: \(a\) at 1500 only/);
  checkNumbers(out, ds.slice(0, 4));
  const dir2 = pairedLogs(xs, ds);
  log(dir2, 'y5same', 'b', 5, 1500, xs[4] + ds[4]);
  out = run('paired', '--logs', dir2, '--x', 'a', '--y', 'b');
  checkNumbers(out, ds);
});

test('the score is the last "bits a character" line of a log', () => {
  const xs = [291, 250, 330, 270, 310], ds = [469, 300, 512, 410, 380];
  const dir = pairedLogs(xs, ds.map((d, i) => (i === 0 ? null : d)));
  // seed 1 of (b): an earlier score line of the same run, then the last
  logText(dir, 'y1', 'b', 1, 1500, txt(xs[0] + ds[0]), [`F2 arm b s1 step 1500: ${txt(9000)} bits a character on ORIGIN-1's scoring text`]);
  const out = run('paired', '--logs', dir, '--x', 'a', '--y', 'b');
  checkNumbers(out, ds);
});

test('lead: Delta decided in one unit when one seed prints five decimals', () => {
  // Delta = 100 hundred-thousandths on every seed: narrows (no spread). Seeds 1 to 4 print four decimals, seed 5 five.
  const dir = tmp();
  const t4 = (u) => (u / 1e5).toFixed(4), t5 = (u) => (u / 1e5).toFixed(5);
  for (let s = 1; s <= 5; s++) {
    const t = s === 5 ? t5 : t4;
    logText(dir, `a15_${s}`, 'a', s, 1500, t(160000));
    logText(dir, `b15_${s}`, 'b', s, 1500, t(164000));
    logText(dir, `a375_${s}`, 'a', s, 375, t(180000));
    logText(dir, `b375_${s}`, 'b', s, 375, t(184100));
  }
  const out = run('lead', '--logs', dir);
  assert.match(out, /decided in whole units of 1e-5: S = 500, n = 5/);
  assert.match(out, /^answer: the lead narrows$/m);
});

// ---- line TL: the 6,000-step logs of arms a, b and f, each with its four checkpoint lines
const TLS = [1500, 3000, 4500, 6000];
// a 6,000-step log as the workers' native builds write it; ws are the four checkpoints in ten-thousandths over 1.6000.
// o changes one thing: the header's arm, seed, steps, of or numbers; a checkpoint dropped; the last line's score,
// arm or seed; the weights line's arm or seed; the seconds a step (the text alone). o.wR names the weights file's
// steps (r6000), o.lStep the last line's step, o.dec5 prints every score with a fifth decimal 0, o.cutLast drops the
// last line, o.cutBytes cuts that many bytes off the end, o.crlf ends every line with CR LF
function tlLog(dir, name, arm, seed, ws, o = {}) {
  const t = (w) => `${txt(w)}${o.dec5 ? '0' : ''}`;
  const N = o.numbers ?? (arm === 'b' ? 3201024 : 1100035);
  const L = [`F2 arm ${o.hArm ?? arm} s${o.hSeed ?? seed}: ${N} numbers, ${o.steps ?? 6000} steps of ${o.of ?? 6000}`];
  L.push(`arm ${arm} s${seed} step 0 8.000 bits/byte |g| 1.000 0s`);
  TLS.forEach((S, i) => { if (o.drop !== S) L.push(`score at step ${S}: ${t(ws[i])} bits a character`); });
  L.push(`trained 6000 steps in 12000.0 s: ${o.perStep ?? '2.000'} s a step`);
  L.push(`weights: /root/runs/f2n/arm_${o.wArm ?? arm}.s${o.wSeed ?? seed}.${o.wR ?? 'r6000'}.bin`);
  L.push(`F2 arm ${o.lArm ?? arm} s${o.lSeed ?? seed} step ${o.lStep ?? 6000}: ${t(o.last ?? ws[3])} bits a character on ORIGIN-1's scoring text`);
  if (o.cutLast) L.pop();
  const eol = o.crlf ? '\r\n' : '\n';
  const text = L.join(eol) + eol;
  fs.writeFileSync(path.join(dir, `${name}.log`), o.cutBytes ? text.slice(0, -o.cutBytes) : text);
}
// arm (a) of seed s at the four checkpoints; arm (b) = (a) + L at each; Ls[s - 1] is a number (the same L at every
// checkpoint) or four numbers, or null (no seed); nine is seed 9's; fd[s - 1] is b_a - b_f at 6000 (null: no f);
// f9 is seed 9's b_a - b_f at 6000 (null: no f log on seed 9)
const aw = (s) => [1500 + 10 * s, 700 + 10 * s, 300 + 10 * s, 10 * s];
const four = (L) => (Array.isArray(L) ? L : [L, L, L, L]);
function tlDir(Ls, { nine = [270, -302, -473, -516], fd = [], f9 = null } = {}) {
  const dir = tmp();
  const put = (s, L) => {
    const a = aw(s), l = four(L);
    tlLog(dir, `f2-a-s${s}-r6000`, 'a', s, a);
    tlLog(dir, `f2-b-s${s}-r6000`, 'b', s, a.map((x, i) => x + l[i]));
  };
  Ls.forEach((L, i) => { if (L !== null) put(i + 1, L); });
  if (nine) put(9, nine);
  const putF = (s, d) => { const a = aw(s); tlLog(dir, `f2n-f-s${s}-r6000`, 'f', s, [a[0] - 100, a[1] - 50, a[2] - d, a[3] - d]); };
  fd.forEach((d, i) => { if (d !== null) putF(i + 1, d); });
  if (f9 !== null) putF(9, f9);
  return dir;
}
const tlRun = (dir) => {
  const r = spawnSync(process.execPath, [SCRIPT, 'tl', '--logs', dir], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const barLine = (out) => { const m = /^TL bar: .*$/m.exec(out); assert.ok(m, `no bar line in\n${out}`); return m[0]; };
// the bar line's two numbers against the ones formed here
function checkBar(out, ws) {
  const b = barLine(out), F = formed(ws);
  const m = /mean L (\S+) twice the standard error (\S+); n (\d) of 5;/.exec(b);
  assert.ok(m, b);
  near(Number(m[1]), F.mean, 'mean L');
  near(Number(m[2]), 2 * F.se, 'twice the standard error');
  assert.equal(Number(m[3]), ws.length);
  return b;
}

test('TL met: (a) under (b) on five seeds; the checkpoint lines in their form; seed 9 apart', () => {
  const ds = [469, 300, 512, 410, 380];
  const r = tlRun(tlDir(ds));
  assert.equal(r.code, 0, r.err);
  const b = checkBar(r.out, ds);
  assert.match(b, /^TL bar: \(a\) under \(b\) at 6,000 steps, seeds 1 to 5: .*; answer: \(a\) is under \(b\); bar: MET$/);
  // the checkpoint lines of seeds 1 to 5, in the order the brief fixes: seed by seed, S = 1500, 3000, 4500, 6000
  const want = [];
  for (let s = 1; s <= 5; s++) {
    const a = aw(s);
    TLS.forEach((S, i) => {
      want.push(`TL seed ${s} step ${S}: a ${txt(a[i])} b ${txt(a[i] + ds[s - 1])} L +${(ds[s - 1] / 1e4).toFixed(4)}${S < 6000 ? ' (checkpoint inside the recipe, no bar)' : ''}`);
    });
  }
  assert.deepEqual(r.out.split('\n').filter((l) => /^TL seed [1-5] step /.test(l)), want);
  assert.match(r.out, /^TL seed 9 \(the exploring seed, in no statistic\):$/m);
  assert.match(r.out, /^ {2}TL seed 9 step 6000: a 1\.6090 b 1\.5574 L -0\.0516$/m);
});

test('TL level: the mean inside twice the standard error; bar: MISSED', () => {
  const ds = [10, -20, 5, 15, -12];
  const r = tlRun(tlDir(ds));
  assert.equal(r.code, 0, r.err);
  assert.match(checkBar(r.out, ds), /; answer: level; bar: MISSED$/);
});

test('TL over: (a) over (b); bar: MISSED', () => {
  const ds = [-330, -339, -564, -591, -490];
  const r = tlRun(tlDir(ds));
  assert.equal(r.code, 0, r.err);
  assert.match(checkBar(r.out, ds), /; answer: \(a\) is over \(b\); bar: MISSED$/);
});

test('TL a tie at exactly twice the standard error is level; one ten-thousandth more is under', () => {
  // d = 3, 3, 3, 3, -2: S = 10, Q = 5 * 40 - 100 = 100, S^2 (n - 1) = 400 = 4 Q
  let r = tlRun(tlDir([3, 3, 3, 3, -2]));
  assert.match(checkBar(r.out, [3, 3, 3, 3, -2]), /; answer: level; bar: MISSED$/);
  const F = formed([4, 3, 3, 3, -2]);
  assert.ok(F.mean > 2 * F.se);
  r = tlRun(tlDir([4, 3, 3, 3, -2]));
  assert.match(checkBar(r.out, [4, 3, 3, 3, -2]), /; answer: \(a\) is under \(b\); bar: MET$/);
});

test('TL four of five seeds: bar NOT READ and exit 1', () => {
  const r = tlRun(tlDir([469, 300, 512, 410, null]));
  assert.equal(r.code, 1);
  assert.match(checkBar(r.out, [469, 300, 512, 410]), /; bar: NOT READ \(4 of 5 seeds\)$/);
  assert.doesNotMatch(r.out, /^TL seed 5 /m);
});

test('TL refuses, naming the file, each broken 6,000-step log and two texts for one run', () => {
  const ds = [469, 300, 512, 410, 380];
  const cases = [
    [{ drop: 3000 }, /f2-a-s2-r6000\.log: no "score at step 3000" line/],
    [{ of: 24000 }, /f2-a-s2-r6000\.log: the header is not "6000 steps of 6000"/],
    [{ steps: 1500 }, /f2-a-s2-r6000\.log: the header is not "6000 steps of 6000" \(1500 steps of 6000\)/],
    [{ wR: '6000' }, /f2-a-s2-r6000\.log: the weights line names \S*arm_a\.s2\.6000\.bin, not arm_<tag>\.s<seed>\.r6000\.bin/],
    [{ wR: 'r24000' }, /f2-a-s2-r6000\.log: the weights line names \S*arm_a\.s2\.r24000\.bin, not arm_<tag>\.s<seed>\.r6000\.bin/],
    [{ lStep: 4500 }, /f2-a-s2-r6000\.log: the last "F2 arm" line is at step 4500, not 6000/],
    [{ cutBytes: 20 }, /f2-a-s2-r6000\.log: the last line is not whole/],
    [{ cutBytes: 1 }, /f2-a-s2-r6000\.log: the last line is not whole/],
    [{ last: aw(2)[3] + 1 }, /f2-a-s2-r6000\.log: "score at step 6000" reads 1\.6020 and the last line reads 1\.6021/],
    [{ wArm: 'e' }, /f2-a-s2-r6000\.log: the arm differs: header a, weights line e, last line a/],
    [{ lSeed: 7 }, /f2-a-s2-r6000\.log: the seed differs: header 2, weights line 2, last line 7/],
    [{ numbers: 1100036 }, /f2-a-s\d-r6000\.log: arm a holds \d+ numbers by its header, and .*f2-a-s\d-r6000\.log says \d+/],
  ];
  for (const [o, re] of cases) {
    const dir = tlDir(ds);
    tlLog(dir, 'f2-a-s2-r6000', 'a', 2, aw(2), o);
    const r = tlRun(dir);
    assert.equal(r.code, 2, `${JSON.stringify(o)}: exit ${r.code}\n${r.out}`);
    assert.match(r.err, re);
  }
  // two logs of arm a seed 2 with the same scores and different text: refused; the same text twice: read once
  let dir = tlDir(ds);
  tlLog(dir, 'again-a-s2', 'a', 2, aw(2), { perStep: '2.001' });
  let r = tlRun(dir);
  assert.equal(r.code, 2);
  assert.match(r.err, /again-a-s2\.log: arm a s2 at 6000 is also .*f2-a-s2-r6000\.log, with different text|f2-a-s2-r6000\.log: arm a s2 at 6000 is also .*again-a-s2\.log, with different text/);
  dir = tlDir(ds);
  tlLog(dir, 'again-a-s2', 'a', 2, aw(2));
  r = tlRun(dir);
  assert.equal(r.code, 0, r.err);
  checkBar(r.out, ds);
});

test('TL seed 9 changed: its lines change, the bar line does not', () => {
  const ds = [469, 300, 512, 410, 380];
  const r1 = tlRun(tlDir(ds)), r2 = tlRun(tlDir(ds, { nine: [-900, -800, 700, 600] }));
  assert.equal(barLine(r1.out), barLine(r2.out));
  assert.match(r2.out, /^ {2}TL seed 9 step 6000: a 1\.6090 b 1\.6690 L \+0\.0600$/m);
  assert.match(r2.out, /^ {2}TL seed 9: the lead changes sign between steps 3000 and 4500 \(from under 0 to over 0\)$/m);
  assert.notEqual(r1.out, r2.out);
});

test('TL the step at which the lead changes sign: at each of the three places, and none either way', () => {
  const r = tlRun(tlDir([[5, -5, -6, -7], [5, 6, -5, -6], [5, 6, 7, -5], [-5, -6, -7, -8], [5, 6, 7, 8]]));
  assert.match(r.out, /^TL seed 1: the lead changes sign between steps 1500 and 3000$/m);
  assert.match(r.out, /^TL seed 2: the lead changes sign between steps 3000 and 4500$/m);
  assert.match(r.out, /^TL seed 3: the lead changes sign between steps 4500 and 6000$/m);
  assert.match(r.out, /^TL seed 4: L is under 0 from step 1500$/m);
  assert.match(r.out, /^TL seed 5: L is over 0 at every checkpoint$/m);
  for (let s = 1; s <= 5; s++) assert.equal(r.out.split('\n').filter((l) => l.startsWith(`TL seed ${s}: `)).length, 1, `seed ${s}`);
});

test('TL an L of exactly 0 is printed as 0 and is neither side', () => {
  const r = tlRun(tlDir([[5, 0, -3, -4], [0, -2, -3, -4], 300, 300, 300]));
  assert.match(r.out, /^TL seed 1 step 3000: a 1\.6710 b 1\.6710 L 0\.0000 \(checkpoint inside the recipe, no bar\)$/m);
  assert.match(r.out, /^TL seed 1: L is 0 at step 3000$/m);
  assert.match(r.out, /^TL seed 1: the lead changes sign between steps 1500 and 4500$/m);
  assert.match(r.out, /^TL seed 2: L is 0 at step 1500$/m);
  assert.match(r.out, /^TL seed 2: L is not over 0 at any checkpoint$/m);
  assert.doesNotMatch(r.out, /^TL seed 2: L is under 0 from step 1500$/m);
});

test('TL arm (f) against (a) and against (b) at 6,000 on the seeds that have it, by the paired arithmetic', () => {
  const ds = [-330, -339, -564, -591, -490], fd = [263, 216, 165, null, null];
  const r = tlRun(tlDir(ds, { fd }));
  assert.equal(r.code, 0, r.err);
  const fa = /^TL \(f\) against \(a\): mean d (\S+) twice the standard error (\S+); n 3 of 5; answer: (.*) \(the row's clause for \(a\) over \(b\); read complete at n = 5\)$/m.exec(r.out);
  assert.ok(fa, r.out);
  const Fa = formed([263, 216, 165]);
  near(Number(fa[1]), Fa.mean, 'f against a mean');
  near(Number(fa[2]), 2 * Fa.se, 'f against a twice se');
  assert.equal(fa[3], '(f) is under (a)');
  // b_b - b_f = (b_a - b_f) + (b_b - b_a)
  const fbw = [263 - 330, 216 - 339, 165 - 564];
  const fb = /^TL \(f\) against \(b\): mean d (\S+) twice the standard error (\S+); n 3 of 5; answer: (.*) \(the row's clause/m.exec(r.out);
  assert.ok(fb, r.out);
  const Fb = formed(fbw);
  near(Number(fb[1]), Fb.mean, 'f against b mean');
  near(Number(fb[2]), 2 * Fb.se, 'f against b twice se');
  assert.equal(fb[3], Fb.mean < -2 * Fb.se ? '(f) is over (b)' : Fb.mean > 2 * Fb.se ? '(f) is under (b)' : 'level');
  assert.equal(fb[3], 'level');
  // (f) over (a) when its scores are higher
  const r2 = tlRun(tlDir(ds, { fd: [-263, -216, -165, null, null] }));
  assert.match(r2.out, /^TL \(f\) against \(a\): .*; answer: \(f\) is over \(a\) \(the row's/m);
});

test('TL seed 9\'s (f) log enters neither (f) read: n, means and answers are the ones of seeds 1 to 3', () => {
  const ds = [-330, -339, -564, -591, -490], fd = [263, 216, 165, null, null];
  // on seed 9, b_a - b_f = -900 and b_b - b_f = -900 - 516: counted, either would move its read's mean and answer
  const r0 = tlRun(tlDir(ds, { fd })), r9 = tlRun(tlDir(ds, { fd, f9: -900 }));
  assert.equal(r9.code, 0, r9.err);
  const fl = (out) => out.split('\n').filter((l) => /^TL \(f\) against/.test(l));
  assert.equal(fl(r9.out).length, 2);
  assert.deepEqual(fl(r9.out), fl(r0.out));
  const fa = /^TL \(f\) against \(a\): mean d (\S+) twice the standard error (\S+); n 3 of 5; answer: \(f\) is under \(a\) /m.exec(r9.out);
  assert.ok(fa, r9.out);
  near(Number(fa[1]), formed([263, 216, 165]).mean, 'f against a mean');
  assert.match(r9.out, /^TL \(f\) against \(b\): .*; n 3 of 5; answer: level /m);
});

test('TL a score printed with five decimals on (b)\'s side: L in the unit of the longer score, its sign kept', () => {
  const ds = [469, 300, 512, 410, 380];
  const r4 = tlRun(tlDir(ds));
  const dir = tlDir(ds);
  const a = aw(2);
  tlLog(dir, 'f2-b-s2-r6000', 'b', 2, [a[0] - 177, a[1] + 173, a[2] + 326, a[3] + 300], { dec5: true });
  const r = tlRun(dir);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /^TL seed 2 step 1500: a 1\.7520 b 1\.73430 L -0\.01770 \(checkpoint inside the recipe, no bar\)$/m);
  assert.match(r.out, /^TL seed 2 step 3000: a 1\.6720 b 1\.68930 L \+0\.01730 \(checkpoint inside the recipe, no bar\)$/m);
  assert.match(r.out, /^TL seed 2 step 6000: a 1\.6020 b 1\.63200 L \+0\.03000$/m);
  assert.match(r.out, /^TL seed 2: the lead changes sign between steps 1500 and 3000 \(from under 0 to over 0\)$/m);
  // the step-6000 scores are those of r4, one printed with a fifth decimal 0: the bar line is the same
  assert.equal(barLine(r.out), barLine(r4.out));
});

test('TL a cut copy of a log beside its whole copy is refused as two texts for one run; a cut copy alone is passed over', () => {
  const ds = [469, 300, 512, 410, 380];
  let dir = tlDir(ds);
  fs.mkdirSync(path.join(dir, 'extra'));
  tlLog(path.join(dir, 'extra'), 'f2-a-s2-r6000', 'a', 2, aw(2), { cutLast: true });
  let r = tlRun(dir);
  assert.equal(r.code, 2, r.out);
  assert.match(r.err, /extra\/f2-a-s2-r6000\.log: arm a s2 at 6000 is also .*f2-a-s2-r6000\.log, with different text \(this copy has not ended\)/);
  // the cut copy first in the listing (aa- sorts before f2-): refused the same way
  dir = tlDir(ds);
  tlLog(dir, 'aa-a-s2', 'a', 2, aw(2), { cutLast: true });
  r = tlRun(dir);
  assert.equal(r.code, 2, r.out);
  assert.match(r.err, /aa-a-s2\.log: arm a s2 at 6000 is also .*f2-a-s2-r6000\.log, with different text/);
  // alone (a run in training): passed over, seed 2 unpaired, the bar not read
  dir = tlDir(ds);
  tlLog(dir, 'f2-a-s2-r6000', 'a', 2, aw(2), { cutLast: true });
  r = tlRun(dir);
  assert.equal(r.code, 1, r.err);
  assert.match(checkBar(r.out, [469, 512, 410, 380]), /; bar: NOT READ \(4 of 5 seeds\)$/);
});

test('TL a log written with CR LF line ends is read as the same log with LF: the same TL lines, exit 0', () => {
  const ds = [469, 300, 512, 410, 380];
  const tlLines = (out) => out.split('\n').filter((l) => /^ *TL /.test(l));
  const lf = tlRun(tlDir(ds));
  assert.equal(lf.code, 0, lf.err);
  // one log of seed 2's arm (a) with CR LF, the others with LF
  let dir = tlDir(ds);
  tlLog(dir, 'f2-a-s2-r6000', 'a', 2, aw(2), { crlf: true });
  assert.ok(fs.readFileSync(path.join(dir, 'f2-a-s2-r6000.log'), 'utf8').endsWith("scoring text\r\n"));
  let r = tlRun(dir);
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(tlLines(r.out), tlLines(lf.out));
  checkBar(r.out, ds);
  // every log of seeds 1 to 5 with CR LF
  dir = tlDir(ds);
  for (let s = 1; s <= 5; s++) {
    const a = aw(s);
    tlLog(dir, `f2-a-s${s}-r6000`, 'a', s, a, { crlf: true });
    tlLog(dir, `f2-b-s${s}-r6000`, 'b', s, a.map((x) => x + ds[s - 1]), { crlf: true });
  }
  r = tlRun(dir);
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(tlLines(r.out), tlLines(lf.out));
});

test('TL takes no --seeds: refused, exit 2', () => {
  const dir = tlDir([469, 300, 512, 410, 380]);
  const r = spawnSync(process.execPath, [SCRIPT, 'tl', '--logs', dir, '--seeds', '1,2,3,4,5,9'], { encoding: 'utf8' });
  assert.equal(r.status, 2, r.stdout);
  assert.match(r.stderr, /tl reads seeds 1 to 5 and seed 9 apart; it takes no --seeds/);
  assert.equal(r.stdout, '');
});

// the eighteen logs of the 6,000-step recipe kept in the repository, byte for byte (TL_LOGS reads another copy)
test('the kept 6,000-step logs equal SHA256SUMS, and SOURCES.tsv names the same eighteen files', () => {
  const dir = process.env.TL_LOGS ?? path.join(HERE, 'logs', 'f2r6000');
  const sums = fs.readFileSync(path.join(dir, 'SHA256SUMS'), 'utf8').trimEnd().split('\n').map((l) => {
    const m = /^([0-9a-f]{64}) {2}(\S+)$/.exec(l);
    assert.ok(m, `not sha256sum's form: ${l}`);
    return [m[2], m[1]];
  });
  assert.equal(sums.length, 18);
  const logs = fs.readdirSync(dir).filter((n) => n.endsWith('.log')).sort();
  assert.deepEqual(sums.map(([n]) => n).sort(), logs);
  for (const [n, h] of sums) assert.equal(createHash('sha256').update(fs.readFileSync(path.join(dir, n))).digest('hex'), h, n);
  const src = fs.readFileSync(path.join(dir, 'SOURCES.tsv'), 'utf8').trimEnd().split('\n').filter((l) => !l.startsWith('#'));
  assert.deepEqual(src.map((l) => l.split('\t')[0]).sort(), logs);
  for (const l of src) assert.match(l, /^\S+\.log\tW[123]\t[0-9a-f]{40}$/);
});
