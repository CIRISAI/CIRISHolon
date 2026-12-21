// test/d1.mjs: the development test of package D1 (README section 12, row D1; section 1). Named sections, one per
// file under test; the tests of timing/node.mjs, timing/page.mjs and gates/g10.mjs join as sections of their own.
//
// No engine runs here and no time is taken (stake section 18 item 2; Amendment 1, item 5): the timing core is driven
// on stand-in adapters this file writes, under a counting clock that replaces globalThis.performance for the
// section's span, so no reading of a real clock is made; the seal's lines and the tie's files are written by hand.
// Output: one line per check, `ok ...` or `FAIL ...`, then `d1: <n> ok, <m> FAIL`; exit 0 only when m is 0.
// Everything it writes lies under $S/dev/d1/, but the one git ref of the bank check, refs/dev/gw-infer1-test/...,
// which it deletes before it returns, and that ref's loose objects. Its DEV_SEEN file $S/dev/seen/d1.tsv is
// truncated at the start and holds no row: this test prints no figure of an engine and no staked quantity (README 11).

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as core from '../timing/core.mjs';
import * as seal from '../timing/seal.mjs';
import * as tie from '../lib/tie.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SCR = paths.S();
const DEV = join(SCR, 'dev', 'd1');
const SEEN = join(SCR, 'dev', 'seen', 'd1.tsv');

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const throws = (fn, re = null) => {
  try { fn(); return false; } catch (e) { return re == null || re.test(e.message); }
};
const throwsAsync = async (fn, re = null) => {
  try { await fn(); return false; } catch (e) { return re == null || re.test(e.message); }
};
const errorOf = (fn) => { try { fn(); return null; } catch (e) { return e; } };
const sha = (b) => createHash('sha256').update(b).digest('hex');
const eqJ = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const count = (xs, f) => xs.filter(f).length;
const readLines = (f) => readFileSync(f, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l));

// Development output (README 11, 12): $S/dev/d1/ made afresh; the DEV_SEEN file truncated at the start.
if (!DEV.endsWith(join('dev', 'd1'))) throw new Error('test: the development directory is not $S/dev/d1');
rmSync(DEV, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

// A child Node process running an ES module text, its output captured (the programs' printing is read from it).
function child(code) {
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { env: process.env, encoding: 'utf8' });
  return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}
const urlOf = (rel) => pathToFileURL(join(ROOT, rel)).href;

// Every file under `dir`, recursively.
function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) out.push(...walk(p)); else out.push(p);
  }
  return out;
}

// ===============================================================================================================
// Section: timing/core.mjs, the block design (README 7.2; stake section 7, "Within a session, per cell"; G10)
// ===============================================================================================================
{
  const posCount = (blocks, inst, pair = null) =>
    blocks.reduce((n, b) => n + (pair && b.pair !== pair ? 0 : b.order.filter((x) => x === inst).length), 0);
  const pairsOf = (blocks) => [...new Set(blocks.map((b) => b.pair))];
  const T = (s, odd) => ((s === 3) !== odd ? 'T2' : 'T5');

  for (const session of [1, 2, 3]) {
    const s = core.schedule({ kind: 'cell', session });
    check(`schedule cell s${session}: 18 blocks numbered 1 to 18 in order`, s.length === 18 && s.every((b, i) => b.block === i + 1));
    check(`schedule cell s${session}: six rounds of three blocks`,
      [1, 2, 3, 4, 5, 6].every((r) => count(s, (b) => b.round === r) === 3) && s.every((b) => b.round === Math.ceil(b.block / 3)));
    const rot = [['R', 'NA', 'NB'], ['NA', 'NB', 'R'], ['NB', 'R', 'NA']];
    check(`schedule cell s${session}: round r runs rotation (r - 1) mod 3 of R NA NB`,
      s.every((b) => b.type === rot[(b.round - 1) % 3][(b.block - 1) % 3]));
    check(`schedule cell s${session}: block b on T2 when odd, T5 when even${session === 3 ? ' (session 3: the other way)' : ''}`,
      s.every((b) => b.seq === T(session, b.block % 2 === 1)));
    const real = session === 2 ? ['B', 'A', 'A', 'B'] : ['A', 'B', 'B', 'A'];
    check(`schedule cell s${session}: real blocks ${real.join(' ')}, labels equal`,
      s.filter((b) => b.pair === 'real').every((b) => eqJ(b.order, real) && eqJ(b.labels, real)));
    check(`schedule cell s${session}: null blocks A A2 A2 A and B B2 B2 B`,
      s.filter((b) => b.pair === 'nullA').every((b) => eqJ(b.order, ['A', 'A2', 'A2', 'A']) && eqJ(b.labels, b.order))
      && s.filter((b) => b.pair === 'nullB').every((b) => eqJ(b.order, ['B', 'B2', 'B2', 'B']) && eqJ(b.labels, b.order)));
    check(`schedule cell s${session}: pairs real, nullA, nullB (one real and two null ratios a cell and session)`,
      eqJ(pairsOf(s).sort(), ['nullA', 'nullB', 'real']));
    check(`schedule cell s${session}: each pair 6 blocks, three on each sequence`,
      ['real', 'nullA', 'nullB'].every((p) => count(s, (b) => b.pair === p) === 6
        && count(s, (b) => b.pair === p && b.seq === 'T2') === 3 && count(s, (b) => b.pair === p && b.seq === 'T5') === 3));
    check(`schedule cell s${session}: 12 timed passes of each instance in each pair`,
      posCount(s, 'A', 'real') === 12 && posCount(s, 'B', 'real') === 12 && posCount(s, 'A', 'nullA') === 12
      && posCount(s, 'A2', 'nullA') === 12 && posCount(s, 'B', 'nullB') === 12 && posCount(s, 'B2', 'nullB') === 12);
    check(`schedule cell s${session}: timed passes A 24, A2 12, B 24, B2 12 (README 7.8's n_timed)`,
      posCount(s, 'A') === 24 && posCount(s, 'A2') === 12 && posCount(s, 'B') === 24 && posCount(s, 'B2') === 12);
    check(`schedule cell s${session}: every variant pass`, s.every((b) => eqJ(b.variants, ['pass', 'pass', 'pass', 'pass'])));
  }

  for (const session of [1, 2, 3]) {
    const g = core.schedule({ kind: 'gate', session });
    const types = ['NA', 'NB', 'P2', 'P14', 'P10b'];
    check(`schedule gate s${session}: 30 blocks, six rounds of five`, g.length === 30
      && g.every((b, i) => b.block === i + 1 && b.round === Math.ceil(b.block / 5)));
    check(`schedule gate s${session}: round r runs rotation (r - 1) mod 5`,
      g.every((b) => b.type === types[((b.block - 1) % 5 + (b.round - 1)) % 5]));
    check(`schedule gate s${session}: no real pair; nullA, nullB and the three plant pairs, 6 blocks each`,
      count(g, (b) => b.pair === 'real') === 0
      && ['nullA', 'nullB', 'plant:P2-doubled', 'plant:P14', 'plant:P10b'].every((p) => count(g, (b) => b.pair === p) === 6));
    check(`schedule gate s${session}: nullB is A A3 A3 A labelled B B2 B2 B`,
      g.filter((b) => b.pair === 'nullB').every((b) => eqJ(b.order, ['A', 'A3', 'A3', 'A']) && eqJ(b.labels, ['B', 'B2', 'B2', 'B'])));
    check(`schedule gate s${session}: plant blocks A P P A, the plant's variant at P`,
      ['P2-doubled', 'P14', 'P10b'].every((p) => g.filter((b) => b.pair === `plant:${p}`).every((b) =>
        eqJ(b.order, ['A', p, p, 'A']) && eqJ(b.labels, ['A', 'P', 'P', 'A']) && eqJ(b.variants, ['pass', p, p, 'pass']))));
    check(`schedule gate s${session}: timed passes A 60, A2 12, A3 12, each plant 12 (README 7.8)`,
      posCount(g, 'A') === 60 && posCount(g, 'A2') === 12 && posCount(g, 'A3') === 12
      && ['P2-doubled', 'P14', 'P10b'].every((p) => posCount(g, p) === 12));
    check(`schedule gate s${session}: the sequence by block parity`, g.every((b) => b.seq === T(session, b.block % 2 === 1)));
  }
  check('schedule gate: session 2 equals session 1 (the reversal applies to real blocks only)',
    eqJ(core.schedule({ kind: 'gate', session: 1 }), core.schedule({ kind: 'gate', session: 2 })));
  const gateCells = names.GROUPS.filter((x) => x.rule === 'G10').map((x) => x.cells.length);
  check("GATE groups: 4 cores x 2 null pairs = 8 null ratios a session (G10's L_G)",
    eqJ(gateCells, [4, 4]) && 4 * count(['nullA', 'nullB'], () => true) === 8);

  for (const session of [1, 2, 3]) {
    const c = core.schedule({ kind: 'cold', session });
    check(`schedule cold s${session}: 6 rounds x 3 blocks x 4 trials = 72 trials`,
      c.length === 18 && c.reduce((n, b) => n + b.order.length, 0) === 72);
    check(`schedule cold s${session}: every trial on T2`, c.every((b) => b.seq === 'T2'));
    check(`schedule cold s${session}: trials A 24, A2 12, B 24, B2 12; 12 a pair and instance`,
      posCount(c, 'A') === 24 && posCount(c, 'A2') === 12 && posCount(c, 'B') === 24 && posCount(c, 'B2') === 12
      && posCount(c, 'A', 'real') === 12 && posCount(c, 'A', 'nullA') === 12);
    check(`schedule cold s${session}: real blocks ${session === 2 ? 'B A A B' : 'A B B A'}; no variants`,
      c.filter((b) => b.pair === 'real').every((b) => eqJ(b.order, session === 2 ? ['B', 'A', 'A', 'B'] : ['A', 'B', 'B', 'A']))
      && c.every((b) => b.variants === null));
  }

  const d1 = core.schedule({ kind: 'cell', session: 1, seqs: ['T2', 'T3'] });
  const d3 = core.schedule({ kind: 'cell', session: 3, seqs: ['T2', 'T3'] });
  check("schedule dev seqs ['T2', 'T3']: T3 takes T5's place", d1.every((b) => b.seq === (b.block % 2 ? 'T2' : 'T3')));
  check("schedule dev seqs, session 3: T3 on odd blocks", d3.every((b) => b.seq === (b.block % 2 ? 'T3' : 'T2')));
  check("schedule dev seqs, cold: T2's place", core.schedule({ kind: 'cold', session: 3, seqs: ['T1', 'T3'] }).every((b) => b.seq === 'T1'));
  check('schedule refuses T5 among development seqs', throws(() => core.schedule({ kind: 'cell', session: 1, seqs: ['T2', 'T5'] })));
  check('schedule refuses one seq, a repeated seq, T6', throws(() => core.schedule({ kind: 'cell', session: 1, seqs: ['T2'] }))
    && throws(() => core.schedule({ kind: 'cell', session: 1, seqs: ['T2', 'T2'] }))
    && throws(() => core.schedule({ kind: 'gate', session: 1, seqs: ['T1', 'T6'] })));
  check('schedule refuses an unknown kind and session 4', throws(() => core.schedule({ kind: 'warm', session: 1 }))
    && throws(() => core.schedule({ kind: 'cell', session: 4 })));

  const wc = core.warmupPlan(['A', 'A2', 'B', 'B2']);
  check('warm-up cell: 3 passes each, round robin A A2 B B2 three times', wc.length === 12
    && eqJ(wc.map((p) => p.inst), ['A', 'A2', 'B', 'B2', 'A', 'A2', 'B', 'B2', 'A', 'A2', 'B', 'B2'])
    && eqJ(wc.map((p) => p.pass), [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]));
  check('warm-up cell: labels nullA (A, A2), nullB (B, B2)', eqJ(wc.slice(0, 4).map((p) => [p.pair, p.arm]),
    [['nullA', 'A'], ['nullA', 'A2'], ['nullB', 'B'], ['nullB', 'B2']]));
  const wg = core.warmupPlan(['A', 'A2', 'A3', 'P2-doubled', 'P14', 'P10b']);
  check('warm-up gate: 18 passes; A3 nullB arm B2; each plant plant:<name> arm P', wg.length === 18
    && eqJ(wg.slice(0, 6).map((p) => [p.pair, p.arm]), [['nullA', 'A'], ['nullA', 'A2'], ['nullB', 'B2'],
      ['plant:P2-doubled', 'P'], ['plant:P14', 'P'], ['plant:P10b', 'P']]));
  check('warm-up refuses an unknown or repeated instance', throws(() => core.warmupPlan(['A', 'C']))
    && throws(() => core.warmupPlan(['A', 'A'])));
}

// ===============================================================================================================
// Section: timing/core.mjs, the pass variants and the timed window (README 7.3, 7.4), on stand-in adapters
// ===============================================================================================================
// The counting clock: globalThis.performance replaced for this section's span; each reading is logged as an event
// and returns the next of 100, 200, 300, ... (no real clock is read).
const realPerformance = Object.getOwnPropertyDescriptor(globalThis, 'performance');
const events = [];
let tick = 0;
const restart = () => { events.length = 0; tick = 0; };
Object.defineProperty(globalThis, 'performance', { configurable: true, enumerable: true, writable: true,
  value: { now: () => { tick += 100; events.push(`now:${tick}`); return tick; } } });

// A stand-in adapter (README 4's pass): for each byte t of seq at position p (from 0 at the pass's reset), 1,024
// bytes (p * 7 + seq[t] * 3 + j) & 255 at offset + written * 1024. mode 'sync' returns the result; 'thenable' does
// the work in a timer and resolves a thenable (no Promise); 'memo' writes only on its first call; 'micro' queues a
// microtask inside pass.
function standIn(mode = 'sync', tag = '') {
  let calls = 0;
  const work = (seq, out, offset) => {
    for (let p = 0; p < seq.length; p++) {
      const base = offset + p * 1024;
      for (let j = 0; j < 1024; j++) out[base + j] = (p * 7 + seq[p] * 3 + j) & 255;
    }
    return { steps: seq.length, written: seq.length, refused: [] };
  };
  return {
    calls: () => calls,
    pass(seq, { out, offset = 0 }) {
      calls++;
      events.push(`pass:start${tag}`);
      if (mode === 'thenable') {
        return { then(res) { setTimeout(() => { const r = work(seq, out, offset); events.push(`resolved${tag}`); res(r); }, 1); } };
      }
      if (mode === 'micro') queueMicrotask(() => events.push('micro'));
      const r = mode === 'memo' && calls > 1 ? { steps: seq.length, written: seq.length, refused: [] } : work(seq, out, offset);
      events.push(`pass:end${tag}`);
      return r;
    },
    release() { events.push('release'); },
  };
}
const seqA = Uint8Array.from({ length: 256 }, (_, i) => (i * 37 + 11) & 255);
const seqB = Uint8Array.from({ length: 256 }, (_, i) => (i * 101 + 5) & 255);
{
  check('variantSteps: pass 256, P2-doubled 512, P14 358, P10b 264', core.variantSteps('pass') === 256
    && core.variantSteps('P2-doubled') === 512 && core.variantSteps('P14') === 358 && core.variantSteps('P10b') === 264);
  check('variantSteps refuses an unknown variant', throws(() => core.variantSteps('P10c')));

  // E: one pass of the stand-in on seqA, for the plant variants' expected bytes (stake section 7, "What ties a plant
  // pass to its work": E || E, E || E[0 .. 101], E || E[0 .. 7]).
  const E = new Uint8Array(256 * 1024);
  standIn().pass(seqA, { out: E });
  for (const [variant, n] of [['pass', 0], ['P2-doubled', 256], ['P14', 102], ['P10b', 8]]) {
    const out = new Uint8Array(core.variantSteps(variant) * 1024);
    const r = await core.timedPass(standIn(), variant, seqA, out);
    const want = new Uint8Array(out.length);
    want.set(E, 0);
    want.set(E.subarray(0, n * 1024), 256 * 1024);
    check(`timedPass ${variant}: steps and written ${256 + n}`, r.steps === 256 + n && r.written === 256 + n);
    check(`timedPass ${variant}: out is E followed by E's first ${n} steps`, sha(out) === sha(want));
  }

  restart();
  const out = new Uint8Array(256 * 1024);
  const r = await core.timedPass(standIn('micro'), 'pass', seqA, out);
  check('window, synchronous pass: t0, the pass, t1, then release; no microtask turn before t1',
    eqJ(events, ['now:100', 'pass:start', 'pass:end', 'now:200', 'release', 'micro']), events.join(' '));
  check('window: ms = t1 - t0 and t_start = t0', r.ms === 100 && r.t_start === 100);

  restart();
  await core.timedPass(standIn('thenable'), 'pass', seqA, out);
  check('window, thenable pass: awaited inside the window, t1 after it resolves',
    eqJ(events, ['now:100', 'pass:start', 'resolved', 'now:200', 'release']), events.join(' '));

  restart();
  const out2 = new Uint8Array(512 * 1024);
  await core.timedPass(standIn('thenable'), 'P2-doubled', seqA, out2);
  check('window, P2-doubled thenable: both passes inside one window',
    eqJ(events, ['now:100', 'pass:start', 'resolved', 'pass:start', 'resolved', 'now:200', 'release']), events.join(' '));
  const want2 = new Uint8Array(512 * 1024);
  want2.set(E, 0);
  want2.set(E, 256 * 1024);
  check('window, P2-doubled thenable: out is E || E', sha(out2) === sha(want2));

  restart();
  const noRelease = { pass: (seq, o) => { events.push('pass'); return { steps: 256, written: 256 }; } };
  await core.timedPass(noRelease, 'pass', seqA, out);
  check('window: an adapter with no release()', eqJ(events, ['now:100', 'pass', 'now:200']), events.join(' '));

  check('timedPass refuses an out short of the variant\'s steps',
    await throwsAsync(() => core.timedPass(standIn(), 'P14', seqA, new Uint8Array(357 * 1024)), /fewer than 358/));
  check('timedPass refuses a sequence of 255 bytes', await throwsAsync(() => core.timedPass(standIn(), 'pass', seqA.subarray(1), out)));
  check('timedPass refuses an unknown variant and an instance with no pass()',
    await throwsAsync(() => core.timedPass(standIn(), 'P9', seqA, out)) && await throwsAsync(() => core.timedPass({}, 'pass', seqA, out)));
}

// ===============================================================================================================
// Section: timing/core.mjs, warm-up and blocks with their hooks (README 7.2, 7.4), on stand-in adapters
// ===============================================================================================================
{
  const E = { T2: new Uint8Array(256 * 1024), T5: new Uint8Array(256 * 1024) };
  standIn().pass(seqA, { out: E.T2 });
  standIn().pass(seqB, { out: E.T5 });
  const digests = { T2: sha(E.T2), T5: sha(E.T5) };
  const seqs = { T2: seqA, T5: seqB };
  const insts = { A: standIn('sync', 'A'), A2: standIn('thenable', 'A2'), B: standIn('sync', 'B'), B2: standIn('sync', 'B2') };
  const order = [];
  const hooks = {
    before(rec) { order.push(`before ${rec.inst} ${rec.pass}`); return { steal_before: rec.pass }; },
    async after(rec, out) {
      order.push(`after ${rec.inst} ${rec.pass}`);
      return { sha256: await core.digestOut(out, rec.written), steal_after: rec.pass + 1 };
    },
  };
  const sched = core.schedule({ kind: 'cell', session: 2 });
  const realBlock = sched.find((b) => b.pair === 'real');
  restart();
  const passes = await core.runBlock(realBlock, insts, seqs, hooks);
  check('runBlock session 2 real: B A A B, labels B A A B, pass 1 to 4',
    eqJ(passes.map((p) => [p.inst, p.arm, p.pass]), [['B', 'B', 1], ['A', 'A', 2], ['A', 'A', 3], ['B', 'B', 4]]));
  check('runBlock: before, the pass, after, each pass in turn', eqJ(order,
    ['before B 1', 'after B 1', 'before A 2', 'after A 2', 'before A 3', 'after A 3', 'before B 4', 'after B 4']));
  check('runBlock: every record has block, round, pair, seq, warmup false, 256 written', passes.every((p) =>
    p.block === realBlock.block && p.round === realBlock.round && p.pair === 'real' && p.seq === realBlock.seq
    && p.warmup === false && p.written === 256 && p.variant === 'pass'));
  check("runBlock: the hooks' fields merged; each pass's digest equals E of its sequence",
    passes.every((p) => p.sha256 === digests[realBlock.seq] && p.steal_after === p.steal_before + 1));

  const nullA = sched.find((b) => b.pair === 'nullA');
  const pa = await core.runBlock(nullA, insts, seqs, hooks);
  check('runBlock nullA with a thenable A2: four passes tied to E', pa.length === 4 && pa.every((p) => p.sha256 === digests[nullA.seq]));

  const memo = { A: standIn('memo'), A2: standIn() };
  const pm = await core.runBlock(nullA, memo, seqs, { after: async (rec, out) => ({ sha256: await core.digestOut(out, rec.written) }) });
  check('runBlock: out zeroed before each pass, so a memoising arm\'s repeat shows zeros and no digest of E',
    pm[0].sha256 === digests[nullA.seq] && pm[3].sha256 !== digests[nullA.seq] && pm[3].sha256 === sha(new Uint8Array(256 * 1024)));

  const gi = new Map([['A', standIn()], ['A2', standIn()], ['A3', standIn()], ['P2-doubled', standIn()],
    ['P14', standIn()], ['P10b', standIn()]]);
  const gs = core.schedule({ kind: 'gate', session: 1 });
  const p14 = gs.find((b) => b.pair === 'plant:P14');
  const pp = await core.runBlock(p14, gi, seqs, {});
  check('runBlock plant:P14: A P P A, P runs P14 (358 written), A runs pass (256)',
    eqJ(pp.map((p) => [p.inst, p.arm, p.variant, p.written]),
      [['A', 'A', 'pass', 256], ['P14', 'P', 'P14', 358], ['P14', 'P', 'P14', 358], ['A', 'A', 'pass', 256]]));
  const cmdForm = { pair: 'plant:P10b', block: 5, order: ['A', 'P10b', 'P10b', 'A'], labels: ['A', 'P', 'P', 'A'],
    variants: { A: 'pass', P10b: 'P10b' }, seq: 'T2' };
  const pc = await core.runBlock(cmdForm, gi, seqs, {});
  check('runBlock, the page command form (variants keyed by instance, no round)',
    eqJ(pc.map((p) => p.written), [256, 264, 264, 256]) && pc.every((p) => p.round === null));
  check('runBlock refuses an instance it was not given and a sequence it has no bytes of',
    await throwsAsync(() => core.runBlock(realBlock, { A: standIn() }, seqs, {}))
    && await throwsAsync(() => core.runBlock({ ...realBlock, seq: 'T3' }, insts, seqs, {})));

  const wu = await core.warmup(gi, seqA, { after: async (rec, out) => ({ sha256: await core.digestOut(out, rec.written) }) });
  check('warmup gate: 18 passes, block 0, round 0, warmup true, pass 1 to 3', wu.length === 18
    && wu.every((p) => p.block === 0 && p.round === 0 && p.warmup === true) && eqJ(wu.map((p) => p.pass),
      [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3]));
  check('warmup gate: each plant runs its variant (512, 358, 264 written)',
    eqJ(wu.slice(0, 6).map((p) => p.written), [256, 256, 256, 512, 358, 264]));
  check('warmup gate: labels by instance', eqJ(wu.slice(0, 6).map((p) => `${p.pair}/${p.arm}`),
    ['nullA/A', 'nullA/A2', 'nullB/B2', 'plant:P2-doubled/P', 'plant:P14/P', 'plant:P10b/P']));
  const wc = await core.warmup([['A', standIn()], ['A2', standIn()], ['B', standIn()], ['B2', standIn()]], seqA, {});
  check('warmup cell from an array of pairs: 12 passes in round robin', wc.length === 12
    && eqJ(wc.slice(0, 4).map((p) => p.inst), ['A', 'A2', 'B', 'B2']));
}

// The real clock back, before any other section.
Object.defineProperty(globalThis, 'performance', realPerformance);

// ===============================================================================================================
// Section: timing/core.mjs, the raw and side line objects (README 3.6; the sheet's section 9)
// ===============================================================================================================
const SEALED_MS = 777.123456;     // hand-written: a figure that must appear only under sealed/
const OPEN_T_START = 4242.5;      // hand-written: an absolute clock of an unsealed pass of part B or H
const rawOf = (o) => ({ session: 1, cell: 'TRACE/Node/S32', pair: 'real', arm: 'A', block: 1, pass: 1, warmup: false,
  ms: 812.345, digest_ok: true, ...o });
const sideOf = (raw, o = {}) => ({ session: raw.session, cell: raw.cell, pair: raw.pair, arm: raw.arm, block: raw.block,
  pass: raw.pass, inst: 'A', arm_id: 'K-S', core: 'S32', regime: 'pass', seq: 'T2', round: 1, steps: 256,
  logits_sha256: 'ab'.repeat(32), tie: 'E', tie_distance: null, digest_ok: raw.digest_ok, host: 'node', processor: 2,
  processor_source: 'self-after-pass', steal_before: 10, steal_after: 13, threads: 1, simd: false, pages: 126,
  info_source: { threads: 'build', simd: 'build', pages: 'memory' }, cpu_user_us: 5, cpu_system_us: 1,
  t_start: OPEN_T_START, trial: null, keys: null, placement_ok: true, ...o });
{
  const shuffled = { digest_ok: true, ms: 1.5, warmup: false, pass: 2, block: 3, arm: 'B', pair: 'real', cell: 'TRACE/Node/S32', session: 1 };
  check('rawLine: exactly the nine keys in the sheet\'s order', eqJ(Object.keys(core.rawLine(shuffled)), core.RAW_KEYS)
    && eqJ(core.RAW_KEYS, ['session', 'cell', 'pair', 'arm', 'block', 'pass', 'warmup', 'ms', 'digest_ok']));
  check('rawLine refuses an extra key and a missing key', throws(() => core.rawLine({ ...rawOf({}), t_start: 1 }))
    && throws(() => { const r = rawOf({}); delete r.digest_ok; core.rawLine(r); }));
  const e = errorOf(() => core.rawLine(rawOf({ ms: SEALED_MS, digest_ok: 'yes' })));
  check('rawLine: an error names the key and quotes no value', e && /digest_ok/.test(e.message) && !e.message.includes('777'));
  check('rawLine refuses a warm-up line off block 0 and a timed line on block 0',
    throws(() => core.rawLine(rawOf({ warmup: true }))) && throws(() => core.rawLine(rawOf({ block: 0 }))));
  check('rawLine refuses an arm outside its pair (nullA holds A and A2; a plant pair P and A)',
    throws(() => core.rawLine(rawOf({ pair: 'nullA', arm: 'B' }))) && !throws(() => core.rawLine(rawOf({ pair: 'plant:P14', arm: 'P', cell: 'GATE/Node/S32' })))
    && throws(() => core.rawLine(rawOf({ pair: 'plant:P14', arm: 'B2', cell: 'GATE/Node/S32' }))));
  check('rawLine refuses an unknown cell and a non-finite ms', throws(() => core.rawLine(rawOf({ cell: 'TRACE/Node/S8' })))
    && throws(() => core.rawLine(rawOf({ ms: Infinity }))));
  const s = core.sideLine(sideOf(rawOf({})));
  check('sideLine: README 3.6\'s keys in its order', eqJ(Object.keys(s), core.SIDE_KEYS) && core.SIDE_KEYS.length === 32);
  check('sideLine refuses a missing key, an unknown inst, tie and processor_source',
    throws(() => { const x = sideOf(rawOf({})); delete x.cpu_user_us; core.sideLine(x); })
    && throws(() => core.sideLine(sideOf(rawOf({}), { inst: 'C' }))) && throws(() => core.sideLine(sideOf(rawOf({}), { tie: 'X' })))
    && throws(() => core.sideLine(sideOf(rawOf({}), { processor_source: 'cpu' }))));
  check('sameKey: (session, cell, pair, arm, block, pass)', core.sameKey(rawOf({}), sideOf(rawOf({})))
    && !core.sameKey(rawOf({}), sideOf(rawOf({ pass: 2 }))));
}

// ===============================================================================================================
// Section: timing/seal.mjs, openLines (README 2.7, 3.6, 7.5, 8)
// ===============================================================================================================
const SEAL = join(DEV, 'seal');
const RUN1 = join(SEAL, 'RUN', 's1');
const R1 = join(SEAL, 'R', 's1');
{
  // The writer runs in a child process so that everything it prints is read: nothing.
  const lines = {
    B: [
      [rawOf({ cell: 'KS/S32Z', pair: 'nullB', arm: 'B', block: 0, pass: 1, warmup: true, ms: SEALED_MS }), { inst: 'B', arm_id: 'KS', core: 'S32Z', regime: 'window', host: 'chromium', round: 0, processor_source: 'renderer-at-block-start' }],
      [rawOf({ cell: 'KS/S32Z', pair: 'real', arm: 'B', block: 4, pass: 2, ms: SEALED_MS }), { inst: 'B', arm_id: 'KS', core: 'S32Z', regime: 'window', host: 'chromium', round: 2, processor_source: 'renderer-at-block-start' }],
      [rawOf({ cell: 'TRACE/Chromium/S32', block: 1, pass: 1, ms: 333.5 }), { arm_id: 'K-S/C', host: 'chromium', processor_source: 'renderer-at-block-start', keys: { browser: [100, 5], renderers: [[101, 6]] } }],
    ],
    H: [
      [rawOf({ cell: 'COLDSTART/RW', pair: 'real', arm: 'B', block: 1, pass: 2, ms: SEALED_MS }), { inst: 'B', arm_id: 'R-W/C', core: 'S32Z', regime: 'cold', host: 'chromium', tie: 'E-step0', steps: 1, processor_source: 'renderer-at-trial-start', trial: 'H.a1.0002', keys: { browser: [200, 7], renderers: [[201, 8]] } }],
      [rawOf({ cell: 'COLDSTART/ORT', pair: 'real', arm: 'B', block: 1, pass: 2, ms: 444.25 }), { inst: 'B', arm_id: 'ORT', core: 'S32Z', regime: 'cold', host: 'chromium', tie: 'TRUE-onebyte', steps: 1, processor_source: 'renderer-at-trial-start', trial: 'H.a1.0006', keys: { browser: [300, 9], renderers: [[301, 10]] } }],
    ],
    A: [
      [rawOf({ cell: 'TRACE/Node/S32', block: 1, pass: 1, ms: 555.75 }), { t_start: 1111.25 }],
    ],
  };
  const code = `
    import { openLines } from ${JSON.stringify(urlOf('timing/seal.mjs'))};
    const lines = ${JSON.stringify(lines)};
    const sideOf = ${sideOf.toString()};
    const OPEN_T_START = ${OPEN_T_START};
    for (const part of ['B', 'H', 'A']) {
      const w = openLines({ session: 1, part, attempt: 1, runDir: ${JSON.stringify(RUN1)}, out: ${JSON.stringify(R1)} });
      for (const [raw, extra] of lines[part]) w.write(raw, sideOf(raw, extra));
      await w.close();
    }`;
  const c = child(code);
  check('openLines: the writer exits 0 and prints nothing (no figure on standard output or standard error)',
    c.status === 0 && c.stdout === '' && c.stderr === '', `${c.status} ${c.stdout}${c.stderr}`.slice(0, 300));

  const sealedRaw = (p) => join(RUN1, 'sealed', 'timing', `${p}.a1.raw.jsonl`);
  const sealedSide = (p) => join(RUN1, 'sealed', 'timing', `${p}.a1.side.jsonl`);
  const openRaw = (p) => join(R1, 'timing', `${p}.a1.raw.jsonl`);
  const openSide = (p) => join(R1, 'timing', `${p}.a1.side.jsonl`);
  check('openLines B: the sealed cell\'s raw and side lines under $RUN/sealed/timing/',
    eqJ(readLines(sealedRaw('B')).map((l) => l.cell), ['KS/S32Z', 'KS/S32Z'])
    && eqJ(readLines(sealedRaw('B'))[0], core.rawLine(lines.B[0][0])));
  check('openLines B: the unsealed cell\'s raw line under $R/timing/, whole',
    eqJ(readLines(openRaw('B')), [core.rawLine(lines.B[2][0])]));
  const ob = readLines(openSide('B'));
  check('openLines B: the committed side line stripped: t_start, keys, steal_before, steal_after null; steal_delta 3, last',
    ob.length === 1 && ob[0].t_start === null && ob[0].keys === null && ob[0].steal_before === null
    && ob[0].steal_after === null && ob[0].steal_delta === 3 && Object.keys(ob[0]).at(-1) === 'steal_delta'
    && eqJ(Object.keys(ob[0]).slice(0, -1), core.SIDE_KEYS));
  const sb = readLines(sealedSide('B'));
  check('openLines B: under sealed/, the sealed cell\'s side lines and the unsealed cell\'s side line whole',
    eqJ(sb.map((l) => l.cell), ['KS/S32Z', 'KS/S32Z', 'TRACE/Chromium/S32']) && sb[2].t_start === OPEN_T_START
    && eqJ(sb[2].keys, { browser: [100, 5], renderers: [[101, 6]] }) && !('steal_delta' in sb[2]));
  check('openLines H: COLDSTART/RW only under sealed/; COLDSTART/ORT raw committed, side stripped and whole under sealed/',
    eqJ(readLines(sealedRaw('H')).map((l) => l.cell), ['COLDSTART/RW']) && eqJ(readLines(openRaw('H')).map((l) => l.cell), ['COLDSTART/ORT'])
    && readLines(openSide('H'))[0].keys === null && readLines(openSide('H'))[0].trial === 'H.a1.0006'
    && eqJ(readLines(sealedSide('H')).map((l) => l.cell), ['COLDSTART/RW', 'COLDSTART/ORT']));
  check('openLines A: raw and side whole under $R/timing/, nothing under sealed/',
    readLines(openSide('A'))[0].t_start === 1111.25 && readLines(openSide('A'))[0].steal_before === 10
    && readLines(openRaw('A')).length === 1 && !existsSync(sealedRaw('A')) && !existsSync(sealedSide('A')));

  const outside = walk(SEAL).filter((f) => !f.split('/').includes('sealed'));
  const leaks = outside.filter((f) => {
    const t = readFileSync(f, 'utf8');
    return t.includes(String(SEALED_MS)) || t.includes('KS/S32Z') || t.includes('COLDSTART/RW') || t.includes(String(OPEN_T_START))
      || t.includes('H.a1.0002') || t.includes('[100,5]');
  });
  check('openLines: nothing of a sealed cell and no absolute clock of parts B and H outside sealed/',
    outside.length === 6 && leaks.length === 0, leaks.map((f) => paths.rel(f)).join(' '));

  const W = (part, attempt = 2) => seal.openLines({ session: 1, part, attempt, runDir: RUN1, out: R1 });
  const w2 = W('B');
  check('openLines refuses a cell of another part', throws(() => w2.write(rawOf({}), sideOf(rawOf({}))), /not of part B/));
  check('openLines refuses part F1, which writes no timing line', throws(() => W('F1'), /F1/));
  const eKey = errorOf(() => w2.write(rawOf({ cell: 'KS/S32Z', pair: 'real', arm: 'B', ms: SEALED_MS }),
    sideOf(rawOf({ cell: 'KS/S32Z', pair: 'real', arm: 'B', pass: 2 }), { arm_id: 'KS', regime: 'window', host: 'chromium' })));
  check('openLines refuses a side line keyed otherwise than its raw line, quoting no value',
    eKey && /keyed/.test(eKey.message) && !eKey.message.includes('777'));
  const eExist = errorOf(() => W('A', 1).write(rawOf({}), sideOf(rawOf({}))));
  check('openLines refuses to write into an attempt\'s file that exists', eExist && /exists/.test(eExist.message));
  await w2.close();
}

// ===============================================================================================================
// Section: timing/seal.mjs, pack (README 8)
// ===============================================================================================================
const packMain = (opts) => child(`
  import { main } from ${JSON.stringify(urlOf('timing/seal.mjs'))};
  process.exitCode = await main(${JSON.stringify(opts)});`);
const LINE = /^([0-9a-f]{64}) {2}([0-9]+)\n$/;
const TAR1 = join(SEAL, 'RUN', 'seal-s1.tar');
{
  const p = packMain({ command: 'pack', session: 1, runDir: RUN1, out: R1 });
  const m = LINE.exec(p.stdout);
  check('pack: exit 0 and exactly one line "<sha256>  <bytes>"', p.status === 0 && m !== null && p.stderr === '', p.stdout + p.stderr);
  check('pack: the default pack seal-s1.tar beside the run directory', existsSync(TAR1));
  const tb = readFileSync(TAR1);
  check('pack: the printed sha256 and bytes are the pack\'s', m && m[1] === sha(tb) && Number(m[2]) === tb.length);
  check('pack: $R/seal.json {"file", "sha256", "bytes"}', m && eqJ(JSON.parse(readFileSync(join(R1, 'seal.json'), 'utf8')),
    { file: 'seal-s1.tar', sha256: m[1], bytes: tb.length }));
  const list = spawnSync('tar', ['-tf', TAR1], { encoding: 'utf8' }).stdout.split('\n').filter((x) => x !== '').sort();
  check('pack: the pack holds the sealed folder', eqJ(list, ['./', './timing/', './timing/B.a1.raw.jsonl', './timing/B.a1.side.jsonl',
    './timing/H.a1.raw.jsonl', './timing/H.a1.side.jsonl']), list.join(' '));
  const verbose = spawnSync('tar', ['--numeric-owner', '-tvf', TAR1], { encoding: 'utf8' }).stdout;
  check('pack: owner 0/0, every mtime the epoch', verbose.split('\n').filter((x) => x).every((l) => / 0\/0 /.test(l) && /1970-01-01 00:00/.test(l)));

  const other = join(SEAL, 'again');
  mkdirSync(other, { recursive: true });
  const p2 = packMain({ command: 'pack', session: 1, runDir: RUN1, out: join(other, 'R'), tar: join(other, 'seal-s1.tar') });
  check('pack: the same folder packs to the same sha256 (sorted, epoch mtime, numeric owner)', m && p2.stdout === p.stdout);

  const g9 = packMain({ command: 'pack', session: 1, runDir: RUN1, out: R1, tag: 'g9' });
  const g92 = packMain({ command: 'pack', session: 1, runDir: RUN1, out: R1, tag: 'g9.2' });
  check('pack --tag g9: seal-s1-g9.tar and $R/seal.g9.json', g9.status === 0 && LINE.test(g9.stdout)
    && existsSync(join(SEAL, 'RUN', 'seal-s1-g9.tar'))
    && JSON.parse(readFileSync(join(R1, 'seal.g9.json'), 'utf8')).file === 'seal-s1-g9.tar');
  check('pack --tag g9.2: seal-s1-g9.2.tar and $R/seal.g9.2.json', g92.status === 0 && LINE.test(g92.stdout)
    && existsSync(join(SEAL, 'RUN', 'seal-s1-g9.2.tar'))
    && JSON.parse(readFileSync(join(R1, 'seal.g9.2.json'), 'utf8')).file === 'seal-s1-g9.2.tar');

  const again = packMain({ command: 'pack', session: 1, runDir: RUN1, out: R1 });
  check('pack refuses, exit 2, to write over a pack that exists; prints no line on standard output',
    again.status === 2 && again.stdout === '' && /pack .* exists/.test(again.stderr) && sha(readFileSync(TAR1)) === sha(tb));
  const recOnly = packMain({ command: 'pack', session: 1, runDir: RUN1, out: R1, tar: join(SEAL, 'other-s1.tar') });
  check('pack refuses, exit 2, to write over a record that exists', recOnly.status === 2 && /record .* exists/.test(recOnly.stderr)
    && !existsSync(join(SEAL, 'other-s1.tar')));
  check('pack refuses the tags g9.1, g9.0, void1, g10 (exit 2)', ['g9.1', 'g9.0', 'void1', 'g10'].every((tag) =>
    packMain({ command: 'pack', session: 1, runDir: RUN1, out: join(SEAL, 'R-tag'), tag }).status === 2));

  // README 8, "Errors": an error met over the folder (here the pack's directory does not exist, so tar fails).
  const errOut = join(SEAL, 'R-err');
  const bad = packMain({ command: 'pack', session: 1, runDir: RUN1, out: errOut, tar: join(SEAL, 'no', 'such', 'seal-s1.tar') });
  const errFile = join(RUN1, 'sealed', 'errors', 'seal.pack.txt');
  check('pack error: exit 2; standard error holds only its class and the folder as rel() gives it',
    bad.status === 2 && bad.stdout === '' && bad.stderr === `seal: error: TarError: ${paths.rel(join(RUN1, 'sealed'))}\n`, bad.stderr);
  check('pack error: its message, the tar\'s standard error and the stack only in $RUN/sealed/errors/seal.pack.txt',
    existsSync(errFile) && /TarError: tar exited/.test(readFileSync(errFile, 'utf8')) && !existsSync(join(errOut, 'seal.json')));
  const bad2 = packMain({ command: 'pack', session: 1, runDir: RUN1, out: errOut, tar: join(SEAL, 'no', 'such', 'seal-s1.tar') });
  check('pack error again: the next file is seal.pack.1.txt', bad2.status === 2
    && existsSync(join(RUN1, 'sealed', 'errors', 'seal.pack.1.txt')));
  check('pack error: nothing of the error outside sealed/', walk(SEAL).filter((f) => !f.split('/').includes('sealed'))
    .every((f) => !readFileSync(f).includes('tar exited')));

  const po = seal.argsToOpts(['pack', '--session', '1', '--out', 'conformance/omega/gw_infer1_runs/s1']);
  check('argsToOpts pack: the staked runDir run(session) and --out', eqJ(po, { command: 'pack', tag: null, session: 1,
    out: 'conformance/omega/gw_infer1_runs/s1', runDir: paths.run(1) }));
  const bo = seal.argsToOpts(['bank', '--session', '2', '--date', '2026-12-21', '--tag', 'g9']);
  check('argsToOpts bank: --session, --date, --tag', eqJ(bo, { command: 'bank', tag: 'g9', session: 2, date: '2026-12-21' }));
  check('argsToOpts refuses an unknown command, a pack with no --out, an unknown flag',
    throws(() => seal.argsToOpts(['unpack', '--session', '1'])) && throws(() => seal.argsToOpts(['pack', '--session', '1']))
    && throws(() => seal.argsToOpts(['bank', '--session', '1', '--date', '2026-12-21', '--out', 'x'])));
}

// ===============================================================================================================
// Section: timing/seal.mjs, bank (README 8). The one development ref, created and deleted here.
// ===============================================================================================================
{
  const DEV_ROOT = 'refs/dev/gw-infer1-test';
  check('bankRef: refs/bank/<date>/kernel.gw.infer1/seal-s<n>, and -<tag>',
    seal.bankRef({ session: 1, date: '2026-12-21' }) === 'refs/bank/2026-12-21/kernel.gw.infer1/seal-s1'
    && seal.bankRef({ session: 3, date: '2026-12-21', tag: 'g9' }) === 'refs/bank/2026-12-21/kernel.gw.infer1/seal-s3-g9'
    && seal.bankRef({ session: 2, date: '2026-12-21', tag: 'g9.3' }) === 'refs/bank/2026-12-21/kernel.gw.infer1/seal-s2-g9.3');
  check('bankRef refuses a date not YYYY-MM-DD, a tag outside g9[.<j>], another ref root',
    throws(() => seal.bankRef({ session: 1, date: '21-12-2026' })) && throws(() => seal.bankRef({ session: 1, date: '2026-12-21', tag: 'x' }))
    && throws(() => seal.bankRef({ session: 1, date: '2026-12-21', refRoot: 'refs/heads' })));
  const ref = seal.bankRef({ session: 1, date: '2026-12-21', refRoot: DEV_ROOT });
  const git = (args) => spawnSync('git', args, { cwd: paths.repo(), encoding: 'utf8' });
  const present = () => git(['rev-parse', '--verify', '--quiet', ref]).status === 0;
  if (present()) git(['update-ref', '-d', ref]);
  const bankMain = (opts) => child(`
    import { main } from ${JSON.stringify(urlOf('timing/seal.mjs'))};
    process.exitCode = await main(${JSON.stringify(opts)});`);
  try {
    const b = bankMain({ command: 'bank', session: 1, date: '2026-12-21', tar: TAR1, refRoot: DEV_ROOT });
    const mm = /^(\S+) ([0-9a-f]{40})\n$/.exec(b.stdout);
    check('bank: exit 0, prints the ref name and the commit id only', b.status === 0 && mm !== null && mm[1] === ref && b.stderr === '',
      b.stdout + b.stderr);
    const commit = mm ? mm[2] : '';
    const blob = git(['hash-object', TAR1]).stdout.trim();
    check('bank: the ref names the commit', git(['rev-parse', ref]).stdout.trim() === commit);
    check('bank: the commit\'s tree is one entry seal-s1.tar, the pack\'s blob',
      git(['ls-tree', commit]).stdout === `100644 blob ${blob}\tseal-s1.tar\n`);
    check('bank: the commit message', git(['log', '-1', '--format=%s', commit]).stdout.trim() === 'GW-INFER-1 seal, session 1'
      && git(['rev-list', '--parents', '-1', commit]).stdout.trim() === commit);
    const b2 = bankMain({ command: 'bank', session: 1, date: '2026-12-21', tar: TAR1, refRoot: DEV_ROOT });
    check('bank refuses, exit 2, a ref that exists, and leaves it', b2.status === 2 && b2.stdout === ''
      && /exists/.test(b2.stderr) && git(['rev-parse', ref]).stdout.trim() === commit);
    check('bank refuses a pack that does not exist (exit 2)', bankMain({ command: 'bank', session: 1, date: '2026-12-21',
      tar: join(SEAL, 'none.tar'), refRoot: DEV_ROOT }).status === 2);
  } finally {
    if (present()) git(['update-ref', '-d', ref]);
  }
  check('bank: the development ref is deleted', !present());
}

// ===============================================================================================================
// Section: lib/tie.mjs (README 2.7, 7.6), on hand-made files
// ===============================================================================================================
{
  const TIE = join(DEV, 'tie');
  const RUN = join(TIE, 'RUN', 's1');
  const PINS = join(TIE, 'pins');
  // Hand-made f32 logits: step s, index i holds (s * 256 + i + salt) / 1024.
  const logits = (steps, salt) => {
    const f = new Float32Array(steps * 256);
    for (let k = 0; k < f.length; k++) f[k] = (k + salt) / 1024;
    return new Uint8Array(f.buffer);
  };
  const put = (file, bytes) => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, bytes); };
  const at = paths.at(RUN);
  const E = logits(256, 1);
  put(at.eqFile('K-S', 'S32', 'T2', 'norm.logits'), E);
  put(at.eqFile('K-S', 'S32', 'T2', 'norm.json'), JSON.stringify({ norm_steps: 256, norm_sha256: sha(E) }));
  const EZ = logits(256, 7);
  put(at.eqFile('K-S', 'S32Z', 'T2', 'norm.logits'), EZ);
  put(at.eqFile('K-S', 'S32Z', 'T2', 'norm.json'), JSON.stringify({ norm_steps: 256, norm_sha256: sha(EZ) }));
  put(at.eqFile('K-S', 'S64', 'T5', 'norm.logits'), E);
  put(at.eqFile('K-S', 'S64', 'T5', 'norm.json'), JSON.stringify({ norm_steps: 256, norm_sha256: sha(logits(256, 2)) }));

  const base = { session: 1, runDir: RUN, core: 'S32', seq: 'T2', regime: 'pass' };
  const ex = await tie.expected({ ...base, arm: 'K-S' });
  check('tie expected K-S pass: E, 256 steps, the norm file\'s sha256', ex.kind === 'E' && ex.steps === 256 && ex.sha256 === sha(E)
    && ex.trueFile === null && ex.t1 === null);
  check('tie check: written 256 and the digest of E: digest_ok', eqJ(tie.check(ex, { written: 256, sha256: sha(E) }),
    { digest_ok: true, tie: 'E', tie_distance: null }));
  check('tie check: 255 written, another digest, no digest: digest_ok false',
    !tie.check(ex, { written: 255, sha256: sha(E) }).digest_ok && !tie.check(ex, { written: 256, sha256: sha(EZ) }).digest_ok
    && !tie.check(ex, { written: 256, sha256: null }).digest_ok);
  for (const arm of ['R-W', 'K-S/C', 'R-W/C']) {
    check(`tie expected ${arm} pass: E of K-S's Node file`, (await tie.expected({ ...base, arm })).sha256 === sha(E));
  }
  for (const [variant, n] of [['P2-doubled', 256], ['P14', 102], ['P10b', 8]]) {
    const want = sha(Buffer.concat([E, E.subarray(0, n * 1024)]));
    const xp = await tie.expected({ ...base, arm: 'K-S', variant });
    const xc = await tie.expected({ ...base, arm: 'K-S/C', variant });
    check(`tie expected ${variant}: E-plant, ${256 + n} steps, sha256 of E || E[0 .. ${n - 1}]`,
      xp.kind === 'E-plant' && xp.steps === 256 + n && xp.sha256 === want && eqJ(xp, xc));
    check(`tie check ${variant}: green on its record, red on E's`, tie.check(xp, { written: 256 + n, sha256: want }).digest_ok
      && !tie.check(xp, { written: 256, sha256: sha(E) }).digest_ok);
  }
  check('tie expected refuses a plant variant on R-W, a regime the arm has not, an unknown arm',
    await throwsAsync(() => tie.expected({ ...base, arm: 'R-W', variant: 'P14' }))
    && await throwsAsync(() => tie.expected({ ...base, arm: 'K-S', regime: 'window' }))
    && await throwsAsync(() => tie.expected({ ...base, arm: 'NEUTRAL' })));
  check('tie expected refuses an E that differs from its .norm.json',
    await throwsAsync(() => tie.expected({ ...base, arm: 'K-S', core: 'S64', seq: 'T5' }), /does not equal/));

  put(join(PINS, 'S32', 'T3.logits'), logits(256, 3));
  put(join(PINS, 'S32', 'T2.logits'), logits(256, 4));
  put(join(PINS, 'S16', 'T4.logits'), logits(200, 5));
  const xd = await tie.expected({ ...base, seq: 'T3', arm: 'K-S', dev: { dir: PINS } });
  check('tie expected dev: E is the pin file <dir>/<core>/<seq>.logits', xd.kind === 'E' && xd.steps === 256
    && xd.sha256 === sha(logits(256, 3)));
  check('tie expected dev: the pin of T4, 200 steps', (await tie.expected({ ...base, core: 'S16', seq: 'T4', arm: 'K-S', dev: { dir: PINS } })).steps === 200);
  check('tie expected dev: a plant variant from the pin file', (await tie.expected({ ...base, seq: 'T3', arm: 'K-S',
    variant: 'P10b', dev: { dir: PINS } })).sha256 === sha(Buffer.concat([logits(256, 3), logits(256, 3).subarray(0, 8 * 1024)])));
  check('tie expected dev: a plant variant on a pin of 200 steps is refused',
    await throwsAsync(() => tie.expected({ ...base, core: 'S16', seq: 'T4', arm: 'K-S', variant: 'P14', dev: { dir: PINS } }), /not 256/));
  check('tie expected dev refuses a relative dir and a tolerance arm',
    await throwsAsync(() => tie.expected({ ...base, arm: 'K-S', dev: { dir: 'pins' } }))
    && await throwsAsync(() => tie.expected({ ...base, arm: 'ORT', regime: 'score', dev: { dir: PINS } }), /Amendment 1/));

  // G8's TRUE records (README 9.9): $RUN/g8/<ARM>/<CORE>/<graph>/tie.json.
  const T1L = logits(256, 9);
  put(at.g8File('ORT', 'S32', 'batch', 'T5.true1.logits'), T1L);
  put(at.g8File('ORT', 'S32', 'batch', 'tie.json'), JSON.stringify({ T2: { sha256: sha(E), steps: 256, t1: 0, file: 'T2.true1.logits' },
    T5: { sha256: sha(T1L), steps: 256, t1: 0.0625, file: 'T5.true1.logits' } }));
  put(at.g8File('RT', 'S32', 'past', 'tie.json'), JSON.stringify({ T5: { sha256: sha(T1L), steps: 256, t1: 0.0625,
    file: paths.rel(at.g8File('ORT', 'S32', 'batch', 'T5.true1.logits')) } }));
  put(at.g8File('KS', 'S32Z', 'window', 'tie.json'), JSON.stringify({ T2: { sha256: sha(EZ), steps: 256, t1: 0, file: 'x' } }));
  const xb = await tie.expected({ ...base, arm: 'ORT', regime: 'score' });
  check('tie expected ORT score at t1 0: TRUE-bits, its sha256', xb.kind === 'TRUE-bits' && xb.sha256 === sha(E) && xb.steps === 256
    && tie.check(xb, { written: 256, sha256: sha(E) }).digest_ok && !tie.check(xb, { written: 256, sha256: sha(T1L) }).digest_ok);
  const xt = await tie.expected({ ...base, seq: 'T5', arm: 'ORT', regime: 'score' });
  check('tie expected ORT score at t1 > 0: TRUE-distance, the TRUE file relative to tie.json, t1',
    xt.kind === 'TRUE-distance' && xt.t1 === 0.0625 && xt.trueFile === at.g8File('ORT', 'S32', 'batch', 'T5.true1.logits'));
  const near = new Float32Array(T1L.buffer.slice(0));
  near[1000] += 0.03125;
  const far = new Float32Array(T1L.buffer.slice(0));
  far[60000] -= 0.125;
  const nan = new Float32Array(T1L.buffer.slice(0));
  nan[5] = NaN;
  const u8 = (f) => new Uint8Array(f.buffer);
  check('tie check distance: within t1, the distance in tie_distance', eqJ(tie.check(xt, { written: 256, sha256: null, logits: u8(near) }),
    { digest_ok: true, tie: 'TRUE-distance', tie_distance: 0.03125 }));
  check('tie check distance: beyond t1 is digest_ok false with its distance', eqJ(tie.check(xt, { written: 256, sha256: null, logits: u8(far) }),
    { digest_ok: false, tie: 'TRUE-distance', tie_distance: 0.125 }));
  check('tie check distance: a NaN logit, no logits, 255 written: digest_ok false',
    !tie.check(xt, { written: 256, logits: u8(nan) }).digest_ok && tie.check(xt, { written: 256, logits: u8(nan) }).tie_distance === null
    && !tie.check(xt, { written: 256, sha256: sha(T1L) }).digest_ok && !tie.check(xt, { written: 255, logits: T1L }).digest_ok);
  const xr = await tie.expected({ ...base, seq: 'T5', arm: 'RT', regime: 'step' });
  check('tie expected RT step: the with-past record, a $S/ path resolved', xr.kind === 'TRUE-distance'
    && xr.trueFile === at.g8File('ORT', 'S32', 'batch', 'T5.true1.logits'));
  check('tie expected KS window: graph directory window', (await tie.expected({ ...base, core: 'S32Z', arm: 'KS', regime: 'window' })).sha256 === sha(EZ)
    && tie.g8Graph('KS', 'window') === 'window' && tie.g8Graph('ORT', 'score') === 'batch' && tie.g8Graph('RT', 'step') === 'past');
  check('tie expected refuses a sequence G8 holds no record of', await throwsAsync(() => tie.expected({ ...base, seq: 'T5', arm: 'KS', core: 'S32Z', regime: 'window' })));

  const c1 = await tie.cold({ session: 1, runDir: RUN, arm: 'K-S/C' });
  check('tie cold K-S/C: E-step0, the sha256 of E(S32Z, T2)\'s first 1,024 bytes', c1.kind === 'E-step0' && c1.steps === 1
    && c1.sha256 === sha(EZ.subarray(0, 1024)) && tie.check(c1, { written: 1, sha256: sha(EZ.subarray(0, 1024)) }).digest_ok);
  check('tie cold R-W/C: the same record', eqJ(await tie.cold({ session: 1, runDir: RUN, arm: 'R-W/C' }), c1));
  const cd = await tie.cold({ session: 1, arm: 'K-S/C', dev: { dir: PINS } });
  check('tie cold dev: S32\'s pin file on T2', cd.sha256 === sha(logits(256, 4).subarray(0, 1024)));
  const ONE = logits(1, 11);
  put(at.g8File('ORT', 'S32Z', null, 'onebyte.json'), JSON.stringify({ sha256_run1: sha(ONE), sha256_run2: sha(ONE), distance: 0, logits1: 'onebyte.1.logits' }));
  put(at.g8File('RT', 'S32Z', null, 'onebyte.1.logits'), ONE);
  put(at.g8File('RT', 'S32Z', null, 'onebyte.json'), JSON.stringify({ sha256_run1: sha(ONE), sha256_run2: 'cd'.repeat(32), distance: 0.0078125, logits1: 'onebyte.1.logits' }));
  const co = await tie.cold({ session: 1, runDir: RUN, arm: 'ORT' });
  check('tie cold ORT at distance 0: TRUE-onebyte by sha256', co.kind === 'TRUE-onebyte' && co.steps === 1 && co.trueFile === null
    && tie.check(co, { written: 1, sha256: sha(ONE) }).digest_ok);
  const cr = await tie.cold({ session: 1, runDir: RUN, arm: 'RT' });
  const oneNear = new Float32Array(ONE.buffer.slice(0));
  oneNear[255] += 0.0078125;
  check('tie cold RT at distance > 0: within the one-byte twice-run distance', cr.kind === 'TRUE-onebyte' && cr.t1 === 0.0078125
    && tie.check(cr, { written: 1, logits: u8(oneNear) }).digest_ok && !tie.check(cr, { written: 2, logits: u8(oneNear) }).digest_ok);
  check('tie cold refuses K-S (a Node arm) and a tolerance arm in a development run',
    await throwsAsync(() => tie.cold({ session: 1, runDir: RUN, arm: 'K-S' }))
    && await throwsAsync(() => tie.cold({ session: 1, arm: 'KS', dev: { dir: PINS } })));
}

// ===============================================================================================================
// Section: timing/core.mjs is universal (README conventions, 7.1): its imports and its clock, read from its text
// ===============================================================================================================
{
  const text = readFileSync(join(ROOT, 'timing', 'core.mjs'), 'utf8');
  const imports = [...text.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1]);
  check('core.mjs imports only lib/names.mjs and lib/sha.mjs', eqJ(imports.sort(), ['../lib/names.mjs', '../lib/sha.mjs']));
  const code = text.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  check('core.mjs reads no Node global and no clock but performance.now()', !/\bprocess\.|\bBuffer\b|\brequire\(|node:|Date\.now|new Date|hrtime/.test(code)
    && /globalThis\.performance/.test(code));
}

console.log(`d1: ${nOk} ok, ${nFail} FAIL`);
process.exit(nFail === 0 ? 0 : 1);
