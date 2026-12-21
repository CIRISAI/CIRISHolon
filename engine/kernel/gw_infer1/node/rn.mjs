// node/rn.mjs: the R-N producer (README 5.2; stake section 3, line 193, and section 5, lines 290 to 293): RATCHET's
// native `trace` binary on its own command line, `trace <core> <q> <atoms> <seqfile> <n> <out.f32>`.
//   node node/rn.mjs --session <n> --out <dir> [--cores ...|all] [--seqs ...|all] [--first-run-only] [--data <dir>]
// A sequence with a reset runs as two processes (lib.rs's binary has no reset): the first on the sequence file with
// n = reset, the second on the tail file $RUN/rn_tail/<SEQ>.tail with n = steps - reset; the outputs concatenated in
// that order. `trace` prints its time on standard error; that stream is always a pipe, never inherited. While the guard
// is closed the pipe is drained and dropped unread (no byte decoded, kept or written), the record holds
// `"stderr": null` and `"seconds": null`, and no time is taken (README 5.2; Amendment 1, item 5).
// `--data` as in node/produce.mjs (default $S/data; README 5.2 has no such flag).

import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORES, ENGINE_KEYS, SEQS, core as coreRow, producer, seq as seqRow } from '../lib/names.mjs';
import { sha256hex } from '../lib/sha.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed, timedRecord } from '../lib/guard.mjs';

const ARM = producer('R-N');
const LOGITS_BYTES = 1024;

function traceFile() {
  const k = ENGINE_KEYS.find((r) => r.key === ARM.engineKey);
  return join(paths.S(), k.file.slice(3));
}

// One process of `trace`. stdin and stdout are closed off; stderr is a pipe. With `keep` false the pipe is put in
// flowing mode with no reader (`resume()`), so its bytes are discarded as they arrive and never decoded.
function runTrace(bin, args, keep) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    const chunks = [];
    if (keep) child.stderr.on('data', (c) => chunks.push(c));
    else child.stderr.resume();
    child.on('error', reject);
    child.on('close', (code, signal) => {
      if (code !== 0) { reject(new Error(`rn: trace exited ${code ?? signal}`)); return; }
      resolve(keep ? Buffer.concat(chunks).toString('utf8').trim() : null);
    });
  });
}

const listOf = (v, all) => (v == null || v === 'all' ? all : Array.isArray(v) ? v : String(v).split(','));

// main(opts) -> exit code. opts: {session, out, cores, seqs, firstRunOnly, data, runDir}.
export async function main(opts) {
  const { session, firstRunOnly = false } = opts;
  if (!Number.isInteger(session) || session < 1) throw new Error('rn: --session is not a session number');
  if (typeof opts.out !== 'string' || opts.out === '') throw new Error('rn: --out is required');
  if (typeof opts.runDir !== 'string') throw new Error('rn: runDir is required (the tail files lie under $RUN/rn_tail/)');
  const outDir = paths.record(opts.out);
  const tailDir = join(paths.at(opts.runDir).root(), 'rn_tail');
  const data = opts.data != null ? paths.record(opts.data) : join(paths.S(), 'data');
  let coreNames = listOf(opts.cores, CORES.map((c) => c.name)).map((n) => coreRow(n).name);
  let seqNames = listOf(opts.seqs, SEQS.map((s) => s.name)).map((n) => seqRow(n).name);
  if (firstRunOnly) { coreNames = coreNames.slice(0, 1); seqNames = seqNames.slice(0, 1); }

  const bin = traceFile();
  const binBytes = new Uint8Array(readFileSync(bin));
  const binInput = { role: 'binary', key: ARM.engineKey, sha256: await sha256hex(binBytes), bytes: binBytes.length };
  const cores = [];
  for (const name of coreNames) {
    const file = join(data, 'cores', `${name}.core`);
    const bytes = new Uint8Array(readFileSync(file));
    cores.push({ row: coreRow(name), file, size: bytes.length, sha256: await sha256hex(bytes) });
  }
  const seqs = [];
  for (const name of seqNames) {
    const s = seqRow(name);
    const file = join(data, 'seq', `${name}.seq`);
    const bytes = new Uint8Array(readFileSync(file));
    if (bytes.length !== s.steps) throw new Error(`rn: ${name}.seq holds ${bytes.length} bytes, not ${s.steps}`);
    let reset = null;
    if (s.reset != null) {
      const rb = new Uint8Array(readFileSync(join(data, 'seq', `${name}.reset`)));
      const v = Number.parseInt(new TextDecoder().decode(rb), 10);
      if (v !== s.reset) throw new Error(`rn: ${name}.reset holds ${v}, not ${s.reset}`);
      reset = { role: 'reset', key: `reset/${name}`, sha256: await sha256hex(rb), bytes: rb.length };
    }
    seqs.push({ row: s, file, bytes, sha256: await sha256hex(bytes), reset });
  }

  // README 12: the guard before the binary opens any core. --first-run-only exists to take a time and is refused
  // while the guard is closed.
  const timed = timedRecord();
  assertAllowed({
    engines: [ARM.id],
    modules: [{ key: binInput.key, sha256: binInput.sha256 }],
    cores: cores.map((c) => ({ name: c.row.name, sha256: c.sha256, file: c.file })),
    seqs: seqs.map((s) => ({ name: s.row.name, sha256: s.sha256, reset: s.row.reset })),
    timing: null,
    cold: false,
    recorded_time: timed || firstRunOnly,
    pageEngine: false,
    session,
  });

  // The tail files (README 5.2): the bytes from the reset on, one per sequence with a reset.
  const tails = new Map();
  for (const s of seqs) {
    if (s.row.reset == null) continue;
    mkdirSync(tailDir, { recursive: true });
    const file = join(tailDir, `${s.row.name}.tail`);
    writeFileSync(file, s.bytes.subarray(s.row.reset));
    const back = new Uint8Array(readFileSync(file));
    const want = s.bytes.subarray(s.row.reset);
    tails.set(s.row.name, { file, sha256: await sha256hex(back),
      equal: back.length === want.length && back.every((b, i) => b === want[i]) });
  }

  for (const c of cores) {
    mkdirSync(join(outDir, c.row.name), { recursive: true });
    for (const s of seqs) {
      const prefix = join(outDir, c.row.name, s.row.name);
      const steps = s.bytes.length;
      const r = s.row.reset;
      const runs = r == null
        ? [{ seqFile: s.file, n: steps, out: `${prefix}.logits` }]
        : [{ seqFile: s.file, n: r, out: `${prefix}.logits.0` }, { seqFile: tails.get(s.row.name).file, n: steps - r, out: `${prefix}.logits.1` }];
      const processes = [];
      const t0 = timed ? performance.now() : null;
      for (const run of runs) {
        const args = [c.file, String(c.row.q), String(c.row.atoms), run.seqFile, String(run.n), run.out];
        const err = await runTrace(bin, args, timed);
        if (statSync(run.out).size !== run.n * LOGITS_BYTES) throw new Error(`rn: ${run.out} is not ${run.n} steps`);
        processes.push({ argv: [paths.rel(bin), ...args.map((a, i) => ([0, 3, 5].includes(i) ? paths.rel(a) : a))],
          steps: run.n, stderr: timed ? err : null });
      }
      const seconds = timed ? (performance.now() - t0) / 1000 : null;
      if (runs.length === 2) {
        const joined = Buffer.concat(runs.map((x) => readFileSync(x.out)));
        writeFileSync(`${prefix}.logits`, joined);
        for (const x of runs) rmSync(x.out);
      }
      const logits = new Uint8Array(readFileSync(`${prefix}.logits`));
      const logitsSha = await sha256hex(logits);
      const rec = {
        producer: ARM.id, core: c.row.name, seq: s.row.name, session,
        steps, reset_step: r,
        written: steps,
        refused: null, why: null, first_refused: null, // README 3.3: R-N does not refuse
        logits_sha256: logitsSha, logits_bytes: logits.length,
        inputs: [binInput, { role: 'core', key: `core/${c.row.name}`, sha256: c.sha256, bytes: c.size },
          { role: 'seq', key: `seq/${s.row.name}`, sha256: s.sha256, bytes: s.bytes.length }, ...(s.reset ? [s.reset] : [])],
        host: 'native', page_sha256: null,
        seconds,
        processes,
        split: r == null ? null : { reset_step: r, tail_sha256: tails.get(s.row.name).sha256,
          tail_equals_seq_from_reset: tails.get(s.row.name).equal },
      };
      writeFileSync(`${prefix}.json`, JSON.stringify(rec) + '\n');
      console.log(`${ARM.id} ${c.row.name} ${s.row.name} steps ${steps} written ${steps} refused - sha256 ${logitsSha}`);
    }
  }
  return 0;
}

const usage = 'usage: node node/rn.mjs --session <n> --out <dir> [--cores ...|all] [--seqs ...|all] [--first-run-only] [--data <dir>]';

export function parse(argv) {
  const o = { session: null, out: null, cores: 'all', seqs: 'all', firstRunOnly: false, data: null };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error(usage); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--session') o.session = Number(val(i++));
    else if (a === '--out') o.out = val(i++);
    else if (a === '--cores') o.cores = val(i++);
    else if (a === '--seqs') o.seqs = val(i++);
    else if (a === '--first-run-only') o.firstRunOnly = true;
    else if (a === '--data') o.data = val(i++);
    else throw new Error(`${usage} (at ${a})`);
  }
  if (o.session == null || o.out == null) throw new Error(usage);
  o.cores = o.cores === 'all' ? CORES.map((c) => c.name) : o.cores.split(',');
  o.seqs = o.seqs === 'all' ? SEQS.map((s) => s.name) : o.seqs.split(',');
  o.runDir = paths.run(o.session);
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exitCode = await main(parse(process.argv.slice(2)));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
