// timing/beside.mjs: the lines reported beside, deciding nothing (README 7.9, 11.1; stake section 7, "Reported
// beside"), part C1 after its read. Node, under `taskset -c 0,1 nice -n 19`.
//
//   node timing/beside.mjs --session <n> --part C1 --attempt <k> --out $R
//
// ORT with threads 2 on the isolated page, the batch graph on S32, 12 passes on T2 and on T5, through the page host's
// `block` command; then onnxruntime-node (node/ortnode.mjs, --core S32 --graph batch --seq T2|T5 --passes 12 --kernel
// E(S32, <seq>)) in a Node child under taskset -c 2,3. Every line is appended to $R/timing/beside.jsonl, which this
// program never truncates; each carries its part and attempt (README 7.9). No comparer reads the file.

import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as paths from '../lib/paths.mjs';
import * as driver from '../page/driver.mjs';
import { distance } from '../node/ortnode.mjs';
import { loadCmd, routesOf } from './page.mjs';
import { schedule } from './core.mjs';

// README 7.9: the line's keys in its order.
export const BESIDE_KEYS = Object.freeze(['session', 'part', 'attempt', 'what', 'arm', 'core', 'seq', 'threads', 'pass',
  'ms', 'distance_from_TRUE', 'run']);
// README 7.9: S32, the batch graph, 12 passes on each of T2 and T5; ORT on the page at threads 2.
export const CORE = 'S32';
export const PASSES = 12;
export const SEQS = Object.freeze(['T2', 'T5']);
export const PAGE_THREADS = 2;

const numOrNull = (x) => x === null || (typeof x === 'number' && Number.isFinite(x));

// besideLine(o) -> the line object, README 7.9's keys in its order; `run` null but on G9's P9 second-load lines.
export function besideLine(o) {
  if (o == null || typeof o !== 'object') throw new Error('beside: a line is an object');
  for (const k of Object.keys(o)) if (!BESIDE_KEYS.includes(k)) throw new Error(`beside: extra key ${k}`);
  const r = {};
  for (const k of BESIDE_KEYS) {
    if (!(k in o)) throw new Error(`beside: missing key ${k}`);
    r[k] = o[k];
  }
  if (![1, 2, 3].includes(r.session)) throw new Error('beside: session');
  if (typeof r.part !== 'string' || r.part === '') throw new Error('beside: part');
  if (!Number.isInteger(r.attempt) || r.attempt < 1) throw new Error('beside: attempt');
  for (const k of ['what', 'arm', 'core', 'seq']) if (typeof r[k] !== 'string' || r[k] === '') throw new Error(`beside: ${k}`);
  if (!Number.isInteger(r.threads) || r.threads < 1) throw new Error('beside: threads');
  if (!Number.isInteger(r.pass) || r.pass < 1) throw new Error('beside: pass');
  if (!numOrNull(r.ms)) throw new Error('beside: ms');
  if (!numOrNull(r.distance_from_TRUE)) throw new Error('beside: distance_from_TRUE');
  if (r.run !== null && r.run !== 'worded' && r.run !== 'replacement') throw new Error('beside: run');
  return r;
}

// ortNodeLines(stdout, {session, part, attempt}) -> lines: node/ortnode.mjs's JSON lines, each with the session, part
// and attempt added (README 7.9).
export function ortNodeLines(stdout, ctx) {
  return String(stdout).split('\n').filter((l) => l.trim() !== '').map((l) => {
    const o = JSON.parse(l);
    return besideLine({ session: ctx.session, part: ctx.part, attempt: ctx.attempt, what: o.what, arm: o.arm, core: o.core,
      seq: o.seq, threads: o.threads, pass: o.pass, ms: o.ms, distance_from_TRUE: o.distance_from_TRUE, run: null });
  });
}

// webLines(passes, {session, part, attempt, seq, threads, ref}) -> lines of the page's passes: `ref` the untimed run's
// {sha256, distance}; a pass whose digest is the run's carries its distance, any other pass null.
export function webLines(passes, ctx) {
  return passes.map((p, i) => besideLine({ session: ctx.session, part: ctx.part, attempt: ctx.attempt,
    what: 'onnxruntime-web', arm: 'ORT', core: CORE, seq: ctx.seq, threads: ctx.threads, pass: i + 1, ms: p.ms,
    distance_from_TRUE: p.sha256 != null && p.sha256 === ctx.ref.sha256 ? ctx.ref.distance : null, run: null }));
}

// appendBeside(file, lines): appends, never truncates (README 7.9).
export function appendBeside(file, lines) {
  mkdirSync(dirname(file), { recursive: true });
  if (lines.length > 0) appendFileSync(file, lines.map((l) => JSON.stringify(besideLine(l)) + '\n').join(''));
}

// distance of a stored logits file from E(S32, seq) (node/ortnode.mjs's distance, README 9.9's d).
function distanceFrom(file, kernelFile) {
  const a = readFileSync(file);
  const b = readFileSync(kernelFile);
  if (a.byteLength !== b.byteLength) return null;
  const d = distance(new Float32Array(a.buffer.slice(a.byteOffset, a.byteOffset + a.byteLength)),
    new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
  return Number.isFinite(d) ? d : null;
}

// main(opts) -> exit code. opts: {session, part: 'C1', attempt, runDir, out, routes?, lists?}.
export async function main(opts) {
  let sess = null;
  let srv = null;
  try {
    paths.S();
    const { session, part, attempt, runDir, out } = opts;
    if (part !== 'C1') throw new Error('beside: part C1 only (README 7.9)');
    if (![1, 2, 3].includes(session) || !Number.isInteger(attempt) || attempt < 1) throw new Error('beside: session and attempt');
    const at = paths.at(runDir);
    const file = join(paths.record(out), 'timing', 'beside.jsonl');
    const ctx = { session, part, attempt };
    const kernelFile = (seq) => at.eqFile('K-S', CORE, seq, 'norm.logits');
    const routes = opts.routes ?? routesOf(opts.lists ?? join(paths.repo(), 'conformance/omega/gw_infer1_runs/lists'));

    // The page: one ORT instance at threads 2, 12 passes on each sequence in one block each, then one untimed run
    // whose logits the page stores for the distance (README 6.4 `run`).
    srv = await driver.startServer({ routes, store: at.root(), log: join(at.root(), 'page', `${part}.a${attempt}.beside.fetch.jsonl`),
      putlog: join(at.root(), 'page', `${part}.a${attempt}.beside.put.jsonl`) });
    sess = await driver.launch({ mode: 'persistent', profileDir: join(at.root(), 'profiles', `${part}.a${attempt}.beside`) });
    await driver.open(sess, `${srv.url}/page/host.html?s=${session}&p=${part}`);
    const row = { arm: 'ORT', core: CORE, regime: 'score' };
    const seqNames = [...new Set(schedule({ kind: 'cell', session }).map((b) => b.seq))];
    const ld = await driver.call(sess, loadCmd(row, 'B', seqNames, PAGE_THREADS));
    if (!ld.ok) throw new Error(`beside: load: ${ld.error}`);
    for (const seq of SEQS) {
      const order = Array(PASSES).fill('B');
      const r = await driver.call(sess, { op: 'block', cell: `ORT/score/${CORE}`, pair: 'beside', block: 1, round: 1, order,
        labels: order, variants: order.map(() => 'pass'), seq });
      if (!r.ok) throw new Error(`beside: block: ${r.error}`);
      const put = `beside/${part}.a${attempt}/ORT.threads${PAGE_THREADS}.${seq}`;
      const run = await driver.call(sess, { op: 'run', inst: 'B', seq, put });
      if (!run.ok) throw new Error(`beside: run: ${run.error}`);
      const ref = { sha256: run.page_sha256, distance: distanceFrom(join(at.root(), `${put}.logits`), kernelFile(seq)) };
      appendBeside(file, webLines(r.passes, { ...ctx, seq, threads: PAGE_THREADS, ref }));
    }
    await driver.call(sess, { op: 'dispose', inst: 'B' });
    await driver.close(sess);
    sess = null;
    await srv.stop();
    srv = null;

    // onnxruntime-node in a Node child on processors 2 and 3 (README 7.7, 7.9).
    for (const seq of SEQS) {
      const r = spawnSync('taskset', ['-c', '2,3', 'nice', '-n', '19', process.execPath, join(paths.repo(), 'engine/kernel/gw_infer1/node/ortnode.mjs'),
        '--core', CORE, '--graph', 'batch', '--seq', seq, '--passes', String(PASSES), '--kernel', kernelFile(seq)],
      { encoding: 'utf8', env: process.env });
      if (r.status !== 0) throw new Error(`beside: node/ortnode.mjs on ${seq} exited ${r.status}`);
      appendBeside(file, ortNodeLines(r.stdout, ctx));
    }
    console.log(`beside: ${paths.rel(file)} appended`);
    return 0;
  } catch (e) {
    console.error(`beside: error: ${e.message}`);
    return 2;
  } finally {
    if (sess) { try { await driver.close(sess); } catch { /* the error above is the run's */ } }
    if (srv) await srv.stop();
  }
}

// parseArgs(argv) -> opts with the staked runDir run(session) (README 11.1).
export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const m = /^--(session|part|attempt|out)$/.exec(argv[i]);
    if (!m || i + 1 >= argv.length) throw new Error('usage: node timing/beside.mjs --session <n> --part C1 --attempt <k> --out $R');
    o[m[1]] = argv[++i];
  }
  for (const k of ['session', 'part', 'attempt', 'out']) if (o[k] == null) throw new Error(`timing/beside.mjs: --${k} is required`);
  const session = Number(o.session);
  return { session, part: o.part, attempt: Number(o.attempt), out: o.out, runDir: paths.run(session) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let code;
  try { code = await main(parseArgs(process.argv.slice(2))); } catch (e) { console.error(e.message); code = 2; }
  process.exitCode = code;
}
