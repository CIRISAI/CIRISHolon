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
  assert.match(line(out, 'cost'), /\(a\) 3\.2550, \(b\) 3\.1000; on each seed: s1 \(a\) 3\.255 \(b\) 3\.100;.* s5 \(a\) 3\.255 \(b\) 3\.100; seconds taken under: three trainings at once/);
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

// two made output directories as the readers write them: one line a kind, a time line in each
function readerOuts(edit = (o) => o) {
  const files = {
    planted: [{ kind: 'synth', sha: 'p' }], null1: [{ kind: 'synth', sha: 'n1' }], null2: [{ kind: 'synth', sha: 'n2' }],
    t6: [{ kind: 't6', S12: 'CLOSED', m4a: 'BEAT-LAW', word: 'GREEN' }, { kind: 'summary', inputs: [{ file: 'stage_00.f32' }], madds: 5 }],
    t8_charts_null1: [{ kind: 'chart', name: 'S12' }], t8_charts_null2: [{ kind: 'chart', name: 'S12' }],
    t8_m1: [{ kind: 'm1', name: 'S12', word: 'OPEN' }, { kind: 'm1', name: 'K12', word: 'OPEN' }],
    t8_m4a: [{ kind: 'verdict', word: 'NOT-THE-LAW' }],
  };
  const dirs = [tmp(), tmp()];
  dirs.forEach((d, i) => {
    for (const [f, rows] of Object.entries(files)) {
      const all = [...rows.map((o) => (i === 1 ? edit(structuredClone(o), f) : o)), { kind: 'time', seconds: 10 + i }];
      fs.writeFileSync(path.join(d, `${f}.jsonl`), all.map((o) => JSON.stringify(o)).join('\n') + '\n');
    }
  });
  return dirs.join(':');
}
test('the reader\'s outputs: equal but for the time lines GREEN; a summary line apart RED naming it; a planted set not named RED', () => {
  let out = card(['--only', 'reader-outputs'], { SCORECARD_READER_OUTS: readerOuts() });
  assert.equal(status(out, 'reader-outputs'), 'GREEN');
  assert.match(line(out, 'reader-outputs'), /10 of 10 lines equal by bytes/);
  out = card(['--only', 'reader-outputs'], { SCORECARD_READER_OUTS: readerOuts((o) => { if (o.kind === 'summary') o.madds = 6; return o; }) });
  assert.equal(status(out, 'reader-outputs'), 'RED');
  assert.match(line(out, 'reader-outputs'), /NOT equal: t6\.jsonl line 2 \(kind summary\) differs in madds \(reader_a 5; reader_b 6\)/);
  assert.match(line(out, 'reader-outputs'), /equal: planted\.jsonl, null1\.jsonl, null2\.jsonl, t8_charts_null1\.jsonl/);
  const both = (o) => { if (o.kind === 't6') o.word = 'RED'; return o; };
  const dirs = readerOuts(both).split(':');
  fs.copyFileSync(path.join(dirs[1], 't6.jsonl'), path.join(dirs[0], 't6.jsonl'));
  out = card(['--only', 'reader-outputs'], { SCORECARD_READER_OUTS: dirs.join(':') });
  assert.equal(status(out, 'reader-outputs'), 'RED');
  assert.match(line(out, 'reader-outputs'), /the planted set named NOT by both/);
  out = card(['--only', 'reader-outputs'], { SCORECARD_READER_OUTS: readerOuts((o) => { if (o.kind === 'm1' && o.name === 'K12') o.word = 'CLOSED'; return o; }) });
  assert.match(line(out, 'reader-outputs'), /the null refused NOT by both/);
});

// the gradient test's output as cargo prints it with --nocapture (the lines the card reads, from a run on this machine)
function gradOut(worstA = '1.31e-3', rel = '6.67e-10', result = 'ok. 4 passed; 0 failed') {
  return [
    'running 4 tests',
    'test arm_gradients ... arm a direction 0: gradient . u = -2.636985e-1; central differences -2.6e-1; relative error 5.27e-4 (h 0.004)',
    `arm a: worst relative error at h = 0.004 over three directions: ${worstA}`,
    'arm b: worst relative error at h = 0.004 over three directions: 6.09e-4',
    'ok',
    'test f1_engine_gradient ... F1 engine direction 0: gradient . u = +2.9e-1',
    'F1 engine: worst relative error at h = 0.004 over three directions: 9.65e-4',
    'ok',
    `test v6_shape_equals_ratchet_engine ... loss: RATCHET's engine 5.583249249, the beat's engine 5.583249252, relative difference ${rel}`,
    "gradient: largest difference over a tensor's largest entry 8.59e-7 (set3.mlp.ln.weight)",
    'ok', '', `test result: ${result}; 0 ignored; 0 measured; 0 filtered out; finished in 31.38s`].join('\n') + '\n';
}
test('the gradient: every worst under 0.01 GREEN with the worst printed; one at 0.01 RED; v6\'s shape over 2^-12 RED', () => {
  const dir = tmp(), f = path.join(dir, 'g.out');
  fs.writeFileSync(f, gradOut());
  let out = card(['--only', 'gradient,v6-shape'], { SCORECARD_GRADIENT_OUT: `${f}:0` });
  assert.equal(status(out, 'gradient'), 'GREEN');
  assert.match(line(out, 'gradient'), /3 checks .*worst 1\.31e-3 arm a/);
  assert.equal(status(out, 'v6-shape'), 'GREEN');
  assert.match(line(out, 'v6-shape'), /relative difference 6\.67e-10/);
  fs.writeFileSync(f, gradOut('1.00e-2'));
  out = card(['--only', 'gradient'], { SCORECARD_GRADIENT_OUT: `${f}:0` });
  assert.equal(status(out, 'gradient'), 'RED');
  fs.writeFileSync(f, gradOut('1.31e-3', '2.45e-4'));
  out = card(['--only', 'v6-shape'], { SCORECARD_GRADIENT_OUT: `${f}:0` });
  assert.equal(status(out, 'v6-shape'), 'RED');
  fs.writeFileSync(f, gradOut('1.31e-3', '6.67e-10', 'FAILED. 3 passed; 1 failed'));
  out = card(['--only', 'gradient,v6-shape'], { SCORECARD_GRADIENT_OUT: `${f}:101` });
  assert.equal(status(out, 'gradient'), 'RED');
  assert.equal(status(out, 'v6-shape'), 'RED');
});

// ---- the kernel's lines on a made engine/kernel: a gate and a plantsrsn.mjs that answer as the real ones print
// FAKE_CALLS sets the control's T1 count of calls equal (of 6). A fault named *_missed turns nothing red; a fault named
// byte_* is a one-byte fault (no module, read --from its directory); the others turn T1 or T3 red as named.
function fakeKernel(names) {
  const k = tmp(), reason = path.join(k, 'reason');
  fs.mkdirSync(reason);
  fs.writeFileSync(path.join(k, 'plantsrsn.mjs'), [
    'import fs from "node:fs";',
    'const RS = 0, x = 0;',
    'const plants = [',
    ...names.map((n) => `  ['${n}', 'a fault', [[RS, x]]],`),
    '];',
    'const a = process.argv.slice(2); const n = a[a.length - 1];',
    'if (!a.includes("--build-only")) { console.log("the scorecard runs one fault at a time"); process.exit(3); }',
    'fs.mkdirSync(`build/plantrsn_${n}`, { recursive: true });',
    'fs.writeFileSync(n.startsWith("byte_") ? `build/plantrsn_${n}/pins.json` : `build/plantrsn_${n}/kernel_rsn.wasm`, n);',
    'console.log("planted faults built: 1/1");'].join('\n'));
  fs.writeFileSync(path.join(k, 'gatersn.mjs'), [
    'const a = process.argv.slice(2), arg = a.join(" ");',
    'const calls = a.length ? 6 : Number(process.env.FAKE_CALLS ?? 6);',
    'let t1 = "PASS", t3 = "PASS";',
    'if (a.length && !/_missed/.test(arg)) { if (/t3/.test(arg)) t3 = "FAIL (t3)"; else t1 = "FAIL (t1)"; }',
    'console.log(`T1 bits: ${t1}\\n  T1 read: ${calls} of 6 calls of 2 scripts equal the pins\\nT3 the counter: ${t3}`);',
    'const red = [t1, t3].filter((t) => t !== "PASS").length;',
    'console.log(`rsn kernel gates: ${3 - red}/3`);',
    'process.exit(red ? 1 : 0);'].join('\n'));
  return reason;
}
// a PATH dir with node and, when given, a wasm-tools whose --version prints the given text
function binWith(wasmVersion) {
  const bin = tmp();
  fs.symlinkSync(process.execPath, path.join(bin, 'node'));
  if (wasmVersion) { fs.writeFileSync(path.join(bin, 'wasm-tools'), `#!/bin/sh\necho "${wasmVersion}"\n`); fs.chmodSync(path.join(bin, 'wasm-tools'), 0o755); }
  return bin;
}
// a slot wrapper that writes each command it is given to a file, then runs it
function fakeSlot() {
  const d = tmp(), f = path.join(d, 'slot'), calls = path.join(d, 'calls');
  fs.writeFileSync(f, `#!/bin/sh\necho "$*" >> "${calls}"\nexec "$@"\n`);
  fs.chmodSync(f, 0o755);
  return { f, calls: () => (fs.existsSync(calls) ? fs.readFileSync(calls, 'utf8').trim().split('\n') : []) };
}
function kcard(args, reason, { standin = true, real = false, extra = {} } = {}) {
  const bin = binWith(real ? 'wasm-tools 1.219.1' : null);
  const e = { SCORECARD_REASON_DIR: reason, PATH: `${bin}:/usr/bin:/bin`, ...extra };
  if (standin) e.SCORECARD_WASM_STANDIN = binWith('wasm-tools shim 0 (jco 1.44.0)');
  return card(args, e);
}

test('the kernel\'s planted faults: --quick skips them as NOT RUN; with the stand-in GREEN labelled as the stand-in', () => {
  const reason = fakeKernel(['p_t1', 'p_t3', 'byte_one']);
  let out = kcard(['--only', 'plants', '--quick', '--plants'], reason);
  assert.equal(status(out, 'plants'), 'NOT RUN');
  assert.match(line(out, 'plants'), /skipped by --quick/);
  out = kcard(['--only', 'kernel-gate,plants', '--plants'], reason);
  assert.equal(status(out, 'plants'), 'GREEN with the stand-in (parse and print through jco; validate without the feature list)');
  assert.match(line(out, 'plants'), /3\/3 caught/);
  assert.equal(status(out, 'kernel-gate'), 'GREEN with the stand-in (parse and print through jco; validate without the feature list)');
  assert.match(line(out, 'kernel-gate'), /6 of 6 pinned calls equal; rsn kernel gates 3\/3/);
});

test('the kernel\'s lines with a wasm-tools that is not the stand-in print plain GREEN', () => {
  const reason = fakeKernel(['p_t1', 'p_t3']);
  const out = kcard(['--only', 'kernel-gate,plants', '--plants'], reason, { standin: false, real: true });
  assert.equal(status(out, 'kernel-gate'), 'GREEN');
  assert.equal(status(out, 'plants'), 'GREEN');
});

test('the kernel\'s planted faults: a fault nothing catches RED and named; a test no fault turns red RED; each fault its own slot commands', () => {
  let out = kcard(['--only', 'plants', '--plants'], fakeKernel(['p_t1', 'p_t3', 'q_missed']));
  assert.equal(status(out, 'plants'), 'RED');
  assert.match(line(out, 'plants'), /2\/3 caught.*missed: q_missed \(exit 0, red none\)/);
  out = kcard(['--only', 'plants', '--plants'], fakeKernel(['p_t1', 'p_t1b']));
  assert.equal(status(out, 'plants'), 'RED');
  assert.match(line(out, 'plants'), /2\/2 caught.*no fault turns T3 red/);
  const slot = fakeSlot();
  out = kcard(['--only', 'plants', '--plants'], fakeKernel(['p_t1', 'p_t3', 'byte_one']), { extra: { SCORECARD_SLOT: slot.f } });
  assert.equal(status(out, 'plants').startsWith('GREEN'), true);
  const calls = slot.calls();
  // the control, then a build and a gate for each fault: seven commands, none of them the whole suite
  assert.equal(calls.length, 7, calls.join('\n'));
  assert.equal(calls.filter((c) => /plantsrsn\.mjs --build-only \S+$/.test(c)).length, 3);
  assert.ok(calls.includes('node gatersn.mjs --from build/plantrsn_byte_one'), calls.join('\n'));
  assert.ok(calls.includes('node gatersn.mjs build/plantrsn_p_t1/kernel_rsn.wasm'), calls.join('\n'));
});

test('the kernel\'s gate: fewer pinned calls equal than pinned is RED, and the planted faults read no verdict on it', () => {
  const out = kcard(['--only', 'kernel-gate,plants', '--plants'], fakeKernel(['p_t1', 'p_t3']), { extra: { FAKE_CALLS: '5' } });
  assert.equal(status(out, 'kernel-gate'), 'RED');
  assert.match(line(out, 'kernel-gate'), /5 of 6 pinned calls equal/);
  assert.equal(status(out, 'plants'), 'RED');
  assert.match(line(out, 'plants'), /the control is not green/);
});

test('the beat counts only the unended runs of (a) and (b) on seeds 1 to 5 at 1,500 steps, in the singular for one', () => {
  const ds = [469, 300, 512, 410, 380];
  const dir = logs(4, ds);
  const head = (arm, seed, n) => `F2 arm ${arm} s${seed}: 1100035 numbers, ${n} steps of ${n}\narm ${arm} s${seed} step 0 8.103 bits/byte |g| 1.0 3s\n`;
  fs.writeFileSync(path.join(dir, 'b5.log'), head('b', 5, 1500));
  fs.writeFileSync(path.join(dir, 'x9-f.log'), head('f', 9, 500));
  fs.writeFileSync(path.join(dir, 'x9-a.log'), head('a', 9, 1500));
  let out = card(['--only', 'beat', '--logs', dir]);
  assert.match(line(out, 'beat'), /4 of 5 seeds paired \(1 run of \(a\) or \(b\) on seeds 1 to 5 not ended\)/);
  fs.writeFileSync(path.join(dir, 'a5.log'), head('a', 5, 1500));
  out = card(['--only', 'beat', '--logs', dir]);
  assert.match(line(out, 'beat'), /\(2 runs of \(a\) or \(b\) on seeds 1 to 5 not ended\)/);
});

test('per weight and per second: the seconds a step printed for each seed beside the mean', () => {
  const dir = tmp(), ds = [469, 300, 512, 410, 380];
  for (let s = 1; s <= 5; s++) { log(dir, `a${s}`, 'a', s, 300, `3.${s}00`); log(dir, `b${s}`, 'b', s, 300 + ds[s - 1], `3.${s}50`); }
  const out = card(['--only', 'cost', '--logs', dir]);
  assert.match(line(out, 'cost'), /on each seed: s1 \(a\) 3\.100 \(b\) 3\.150; s2 \(a\) 3\.200 \(b\) 3\.250; s3 .* s5 \(a\) 3\.500 \(b\) 3\.550; bits/);
});

test('the same seed: a log that has not ended is NOT RUN when its step lines so far agree, RED when they differ', () => {
  const dir = tmp();
  log(dir, 'r1', 'a', 1, 300);
  const p = (n) => path.join(dir, `${n}.log`);
  const full = fs.readFileSync(p('r1'), 'utf8');
  fs.writeFileSync(p('u1'), full.split('\n').slice(0, 3).join('\n') + '\n');
  let out = card(['--only', 'same-logs', '--same', p('r1'), p('u1')]);
  assert.equal(status(out, 'same-logs'), 'NOT RUN');
  assert.match(line(out, 'same-logs'), /a run has not ended .*first 2 step lines equal/);
  fs.writeFileSync(p('u2'), full.split('\n').slice(0, 3).join('\n').replace('step 25 4.281', 'step 25 4.282') + '\n');
  out = card(['--only', 'same-logs', '--same', p('r1'), p('u2')]);
  assert.equal(status(out, 'same-logs'), 'RED');
});
