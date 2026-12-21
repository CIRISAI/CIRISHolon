// node/produce.mjs: the Node producer of K-S, K-J and R-W (README 5.1; stake section 3, lines 189, 190, 194), with the
// thirteen-state dump of G2's sector (README 9.5).
//   node node/produce.mjs --arm K-S|K-J|R-W --session <n> --out <dir>
//        [--cores <NAME,...>|all] [--seqs <T,...>|all] [--wasm <file>] [--states <step> | --states-all]
//        [--first-run-only] [--data <dir>]
// Writes <dir>/<CORE>/<SEQ>.logits and .json (README 3.2, 3.3), .states.<s> or .states with the state flags. Every
// engine run passes the guard first (README 12). `seconds` is written only when the guard is open (README 3.3); while
// it is closed no time is taken at all. Exit 0, or 2 on an error (a guard refusal among them).
// `--data` (default $S/data) names the directory holding cores/ and seq/ (README 11's $S/data layout); README 5.1 has
// no such flag, and it is added so that a development run reads the cores the generator wrote under $S/dev/
// (README 12, row A1), never $S/data.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORES, ENGINE_KEYS, SEQS, core as coreRow, producer, seq as seqRow } from '../lib/names.mjs';
import { sha256hex } from '../lib/sha.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed, timedRecord } from '../lib/guard.mjs';

const ARMS = Object.freeze({ 'K-S': '../arms/kernel.mjs', 'K-J': '../arms/kernel.mjs', 'R-W': '../arms/rw.mjs' });
const LOGITS_BYTES = 1024;
const STATE_BYTES = 13 * 192 * 4; // gw_state(0 .. 12), README 5.1

// The file of an engine key (README 2.4): repository-relative, or `$S/...` under GW_INFER1_SCRATCH.
function keyFile(key) {
  const k = ENGINE_KEYS.find((r) => r.key === key);
  if (!k) throw new Error(`produce: no engine key ${key}`);
  return k.where === 'scratch' ? join(paths.S(), k.file.slice(3)) : join(paths.repo(), k.file);
}

const refusedWhy = (e) => {
  const m = /^refused: why (\d+)$/.exec(e.message);
  return m ? Number(m[1]) : null;
};

// run one core on one sequence; returns {written, refused: [{step, why}], logits: Uint8Array, states}
function runSeq(inst, coreWhy, bytes, resetAt, statesAt, statesAll) {
  const steps = bytes.length;
  if (coreWhy != null) {
    // README 5.1: a refused gw_core is a record with every step refused and why n for each.
    return { written: 0, refused: Array.from({ length: steps }, (_, t) => ({ step: t, why: coreWhy })),
      logits: new Uint8Array(0), states: statesAll ? new Uint8Array(0) : null, statesWritten: false };
  }
  const out = new Uint8Array(steps * LOGITS_BYTES);
  if (statesAt == null && !statesAll) {
    const r = inst.pass(bytes, { resetAt, out, offset: 0 });
    return { written: r.written, refused: r.refused, logits: out.subarray(0, r.written * LOGITS_BYTES), states: null };
  }
  // README 5.1: with a state flag the run goes step by step through inst.step and reads inst.states() right after
  // the step, then runs on to the sequence's end, so its logits equal a run without the flag.
  const refused = [];
  let written = 0;
  let states = null;
  let statesWritten = false;
  const all = statesAll ? new Uint8Array(steps * STATE_BYTES) : null;
  inst.reset();
  for (let t = 0; t < steps; t++) {
    if (t === resetAt) inst.reset();
    const r = inst.step(bytes[t]);
    if (!r.ok) { refused.push({ step: t, why: r.why }); continue; }
    out.set(new Uint8Array(r.logits.buffer, r.logits.byteOffset, LOGITS_BYTES), written * LOGITS_BYTES);
    const st = (t === statesAt || statesAll) ? inst.states() : null;
    if (statesAll) all.set(new Uint8Array(st.buffer, st.byteOffset, STATE_BYTES), written * STATE_BYTES);
    if (t === statesAt) { states = new Uint8Array(st.buffer.slice(st.byteOffset, st.byteOffset + STATE_BYTES)); statesWritten = true; }
    written++;
  }
  if (statesAll) states = all.subarray(0, written * STATE_BYTES);
  return { written, refused, logits: out.subarray(0, written * LOGITS_BYTES), states, statesWritten };
}

const listOf = (v, all) => (v == null || v === 'all' ? all : Array.isArray(v) ? v : String(v).split(','));

// main(opts) -> exit code. opts: {arm, session, out, cores, seqs, wasm, states, statesAll, firstRunOnly, data, runDir}.
export async function main(opts) {
  const { arm, session, wasm = null, states = null, statesAll = false, firstRunOnly = false } = opts;
  const p = producer(arm);
  if (!(arm in ARMS) || p.host !== 'node') throw new Error(`produce: --arm ${arm} is not K-S, K-J or R-W`);
  if (!Number.isInteger(session) || session < 1) throw new Error('produce: --session is not a session number');
  if (typeof opts.out !== 'string' || opts.out === '') throw new Error('produce: --out is required');
  const outDir = paths.record(opts.out);
  const data = opts.data != null ? paths.record(opts.data) : join(paths.S(), 'data');
  let coreNames = listOf(opts.cores, CORES.map((c) => c.name)).map((n) => coreRow(n).name);
  let seqNames = listOf(opts.seqs, SEQS.map((s) => s.name)).map((n) => seqRow(n).name);
  if (firstRunOnly) { coreNames = coreNames.slice(0, 1); seqNames = seqNames.slice(0, 1); }
  const stateFlag = states != null || statesAll;
  if (states != null && statesAll) throw new Error('produce: --states and --states-all together');
  if (stateFlag && (arm === 'R-W' || coreNames.length !== 1 || seqNames.length !== 1)) {
    throw new Error('produce: a state flag takes exactly one core and one sequence, on K-S or K-J (README 5.1)');
  }
  if (states != null && !(Number.isInteger(states) && states >= 0)) throw new Error('produce: --states is not a step');

  // Every file this run opens, read and digested first (README 3.3, inputs).
  const modFile = wasm != null ? paths.record(wasm) : keyFile(p.engineKey);
  const modBytes = new Uint8Array(readFileSync(modFile));
  const mod = { role: 'module', key: p.engineKey, sha256: await sha256hex(modBytes), bytes: modBytes.length };
  const cores = [];
  for (const name of coreNames) {
    const file = join(data, 'cores', `${name}.core`);
    const bytes = new Uint8Array(readFileSync(file));
    cores.push({ row: coreRow(name), file, bytes, sha256: await sha256hex(bytes) });
  }
  const seqs = [];
  for (const name of seqNames) {
    const s = seqRow(name);
    const bytes = new Uint8Array(readFileSync(join(data, 'seq', `${name}.seq`)));
    if (bytes.length !== s.steps) throw new Error(`produce: ${name}.seq holds ${bytes.length} bytes, not ${s.steps}`);
    let reset = null;
    if (s.reset != null) {
      const rb = new Uint8Array(readFileSync(join(data, 'seq', `${name}.reset`)));
      const v = Number.parseInt(new TextDecoder().decode(rb), 10);
      if (v !== s.reset) throw new Error(`produce: ${name}.reset holds ${v}, not ${s.reset}`);
      reset = { role: 'reset', key: `reset/${name}`, sha256: await sha256hex(rb), bytes: rb.length };
    }
    seqs.push({ row: s, bytes, sha256: await sha256hex(bytes), reset });
  }

  // README 12: the guard before any core is opened in an engine. A time is recorded only when the guard is open, and
  // --first-run-only exists to take one, so it asks for recorded_time and is refused while the guard is closed.
  const timed = timedRecord();
  assertAllowed({
    engines: [arm],
    modules: [{ key: mod.key, sha256: mod.sha256 }],
    cores: cores.map((c) => ({ name: c.row.name, sha256: c.sha256, file: c.file })),
    seqs: seqs.map((s) => ({ name: s.row.name, sha256: s.sha256, reset: s.row.reset })),
    timing: null,
    cold: false,
    recorded_time: timed || firstRunOnly,
    pageEngine: false,
    session,
  });

  const adapter = await import(new URL(ARMS[arm], import.meta.url).href);
  const compiled = await WebAssembly.compile(modBytes);
  for (const c of cores) {
    let inst = null;
    let coreWhy = null;
    try {
      inst = await adapter.create({ id: arm, source_core: { name: c.row.name, sha256: c.sha256 }, wasm: compiled, glue: null,
        runtimeUrls: null, core: { name: c.row.name, q: c.row.q, atoms: c.row.atoms, bytes: c.bytes }, graph: null,
        dense: null, regime: 'pass' });
    } catch (e) {
      coreWhy = refusedWhy(e);
      if (coreWhy == null) throw e;
    }
    mkdirSync(join(outDir, c.row.name), { recursive: true });
    for (const s of seqs) {
      const t0 = timed ? performance.now() : null;
      const r = runSeq(inst, coreWhy, s.bytes, s.row.reset, states, statesAll);
      const seconds = timed ? (performance.now() - t0) / 1000 : null;
      const prefix = join(outDir, c.row.name, s.row.name);
      const logitsSha = await sha256hex(r.logits);
      const steps = s.bytes.length;
      const rec = {
        producer: arm, core: c.row.name, seq: s.row.name, session,
        steps, reset_step: s.row.reset,
        written: r.written,
        // README 3.3: null for R-W, which does not refuse; the steps are sequence steps.
        refused: p.refusalBy === 'why' ? r.refused.map((x) => x.step) : null,
        why: p.refusalBy === 'why' ? Object.fromEntries(r.refused.map((x) => [String(x.step), x.why])) : null,
        first_refused: r.refused.length ? r.refused[0].step : null,
        logits_sha256: logitsSha, logits_bytes: r.logits.length,
        inputs: [mod, { role: 'core', key: `core/${c.row.name}`, sha256: c.sha256, bytes: c.bytes.length },
          { role: 'seq', key: `seq/${s.row.name}`, sha256: s.sha256, bytes: s.bytes.length }, ...(s.reset ? [s.reset] : [])],
        host: 'node', page_sha256: null,
        seconds,
      };
      // README 5.1: `"states_written": false` when step s was refused (and no file); otherwise the .json equals a run
      // without the flag.
      if (states != null && !r.statesWritten) rec.states_written = false;
      writeFileSync(`${prefix}.logits`, r.logits);
      writeFileSync(`${prefix}.json`, JSON.stringify(rec) + '\n');
      if (states != null && r.statesWritten) writeFileSync(`${prefix}.states.${states}`, r.states);
      if (statesAll) writeFileSync(`${prefix}.states`, r.states);
      const ref = r.refused.length ? `${r.refused.length} from ${r.refused[0].step}` : '-';
      console.log(`${arm} ${c.row.name} ${s.row.name} steps ${steps} written ${r.written} refused ${ref} sha256 ${logitsSha}`);
    }
    if (inst) inst.dispose();
  }
  return 0;
}

const usage = 'usage: node node/produce.mjs --arm K-S|K-J|R-W --session <n> --out <dir> [--cores <NAME,...>|all] '
  + '[--seqs <T,...>|all] [--wasm <file>] [--states <step> | --states-all] [--first-run-only] [--data <dir>]';

export function parse(argv) {
  const o = { arm: null, session: null, out: null, cores: 'all', seqs: 'all', wasm: null, states: null, statesAll: false,
    firstRunOnly: false, data: null };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error(usage); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--arm') o.arm = val(i++);
    else if (a === '--session') o.session = Number(val(i++));
    else if (a === '--out') o.out = val(i++);
    else if (a === '--cores') o.cores = val(i++);
    else if (a === '--seqs') o.seqs = val(i++);
    else if (a === '--wasm') o.wasm = val(i++);
    else if (a === '--states') o.states = Number(val(i++));
    else if (a === '--states-all') o.statesAll = true;
    else if (a === '--first-run-only') o.firstRunOnly = true;
    else if (a === '--data') o.data = val(i++);
    else throw new Error(`${usage} (at ${a})`);
  }
  if (o.arm == null || o.session == null || o.out == null) throw new Error(usage);
  // The staked lists from lib/names.mjs (README program form): `all` is every core in table order and T1 .. T7.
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
