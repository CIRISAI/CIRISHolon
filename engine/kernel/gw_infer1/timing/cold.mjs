// timing/cold.mjs: part H, rule 7's cold trials (README 7.2, 7.4, 7.5, 7.6, 7.8, 9.13, 6.1 to 6.4; stake section 6,
// rule 7; stake section 7, "The seal"; stake section 8, G9). Node only, run under `taskset -c 0,1 nice -n 19`.
//
//   node timing/cold.mjs --session <n> --part H --attempt <k> --out $R
//
// One server for the attempt (store $RUN, logs $RUN/sealed/page/H.a<k>.{fetch,put}.jsonl). Each trial is a new browser
// process with a new empty profile, one context and one page, the cache switch on, every URL carrying the trial's own
// `t=`; its `open` mark before the launch and its `close` mark after the browser has closed (README 7.4, 9.13). The page
// imports the five adapters before t0 and the `cold` command goes only after the page reports them loaded. Each trial is
// tied from its stored logits $RUN/cold/<trial>.logits (lib/tie.mjs `cold`, README 7.6); its process keys are taken while
// its page is open. Every line goes through timing/seal.mjs's openLines (README 7.5); the sealed cells' lines, the side
// lines whole, the keys, the sealed probe times and every error text lie under $RUN/sealed/ only (README 3.6, 8).
// It prints, per cell, the count of trials done; `digest tie (sealed lines): EXACT` or the count; `keys distinct: EXACT`
// or the count; `probe: ORT <ms> ms` and `probe: RT <ms> ms`; and the hour verdict only (README 7.8, 8 table).
//
// The development options (README 12: every `dev:` option is refused while the guard is open): `dev: {dir}` takes the
// pin files for the tie; `rounds` runs the first rounds of the schedule only; `routes` is the server's routes object in
// place of the committed lists'. `cells` and `arms` are the command line's staked lists (lib/names.mjs); a development
// run passes cells of part H's names with arms the closed guard admits (README 12, row D2).

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import * as driver from '../page/driver.mjs';
import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as procfs from '../lib/procfs.mjs';
import * as tie from '../lib/tie.mjs';
import { state } from '../lib/guard.mjs';
import { parseSums } from '../provenance.mjs';
import * as neutral from '../arms/neutral.mjs';
import { digestOut, schedule } from './core.mjs';
import { openLines } from './seal.mjs';

const usage = 'usage: node timing/cold.mjs --session <n> --part H --attempt <k> --out <$R>';
const PROGRAM = 'timing/cold.mjs';
const PART = 'H';
const BYTE = 0x41;                 // README 7.2: every cold trial on T2's first byte
const SEQ = 'T2';
const ROUNDS = 6;                  // README 7.2: 6 rounds x 3 blocks x 4 trials = 72 trials a cell
const HOUR_S = 3600;               // stake section 7: a part whose estimate passes one hour stops before its read
const PLANT_TRIALS = 6;            // README 7.8: on each plant arm, P9's two runs of two trials and P9b's two trials
const PRINTED_PROBES = new Set(['ORT', 'RT']);   // README 7.8: part H prints these two probes only
const LISTS = 'conformance/omega/gw_infer1_runs/lists';
const NEUTRAL_ADAPTER = '/arms/neutral.mjs';
const ADAPTERS = Object.freeze(Object.fromEntries(names.ARMS.map((a) => [a.id, `/${a.adapter}`])));
const STEP_BYTES = 1024;

const sha = (b) => createHash('sha256').update(b).digest('hex');

// README 9.13: a trial id of part H, `H.a<k>.<its ordinal in the attempt, four digits>`.
export const trialId = (attempt, ordinal) => `H.a${attempt}.${String(ordinal).padStart(4, '0')}`;

// The role of an arm's file in the `cold` command (README 6.4: `files` {wasm, glue, mjs}, and the core, graph or dense
// URL), by its section 2.4 key. ORT's runtime module is the `mjs` the host hands over as a URL (README 4); a NEUTRAL
// trial's one file is its sequence.
function roleOf(key) {
  if (key.startsWith('core/')) return 'core';
  if (key.startsWith('dense/')) return 'dense';
  if (key.startsWith('graph/')) return 'graph';
  if (key.startsWith('seq/')) return 'seq';
  if (key === 'ort/ort-wasm-simd-threaded.mjs') return 'mjs';
  if (key.endsWith('.wasm')) return 'wasm';
  if (/\.m?js$/.test(key)) return 'glue';
  throw new Error(`cold: file ${key} has no role in a cold command`);
}

// README 6.5: in part H every URL carries `t=<trial>`.
const fileUrl = (key, t) => `/f/${key}?t=${encodeURIComponent(t)}`;

// The core named by an arm's files (README 2.4: core/<NAME>, dense/<NAME>, graph/<NAME>.batch), for the side line.
export function coreOf(arm) {
  for (const f of arm.files) {
    const m = /^(?:core|dense)\/([A-Za-z0-9_]+)$|^graph\/([A-Za-z0-9_]+)\.batch$/.exec(f);
    if (m) return m[1] ?? m[2];
  }
  return 'none';
}

// coldCommand(arm, {t, trial}) -> the `cold` command of README 6.4 for a staked arm, every URL with `t=`.
export function coldCommand(arm, { t, trial }) {
  const adapter = ADAPTERS[arm.id];
  if (adapter == null) throw new Error(`cold: arm ${arm.id} has no adapter`);
  const cmd = { op: 'cold', arm: arm.id, adapter, files: {}, byte: BYTE, trial };
  for (const key of arm.files) {
    const role = roleOf(key);
    if (role === 'seq') throw new Error(`cold: arm ${arm.id}: a sequence file in a cold command`);
    if (role === 'core' || role === 'dense' || role === 'graph') {
      if (cmd[role] != null) throw new Error(`cold: arm ${arm.id}: two ${role} files`);
      cmd[role] = fileUrl(key, t);
    } else {
      if (cmd.files[role] != null) throw new Error(`cold: arm ${arm.id}: two ${role} files`);
      cmd.files[role] = fileUrl(key, t);
    }
  }
  return cmd;
}

// The neutral module's expected digest: one untimed pass in Node, its first 1,024 bytes (README 7.6 has no NEUTRAL tie;
// the pass's result is the module's one i32, the same on every call; test/a2.mjs takes it the same way).
let neutralRef = null;
async function neutralDigest() {
  if (neutralRef == null) {
    const inst = await neutral.create({ id: 'NEUTRAL', wasm: neutral.wasmBytes() });
    const out = new Uint8Array(256 * STEP_BYTES);
    inst.pass(new Uint8Array(0), { out });
    inst.dispose();
    neutralRef = await digestOut(out, 1);
  }
  return neutralRef;
}

// trialOnPage(tab, arm, {t, trial, cell}) -> {ms, sha256, written, info, steal_before, steal_after, t_start}: the
// trial's work on an open page. A staked arm takes the `cold` command (README 6.4, 7.4); the page PUTs its 1,024 bytes
// to cold/<trial>.logits. The neutral module has no `first` and the host's `cold` names a core, graph or dense file, so
// a NEUTRAL trial loads the module with T2 under the trial's `t=` and runs one `block` pass (README 12, row D2: cold
// trials on the neutral module); its digest is the page's. Steal is read in Node before and after the command, outside
// the page's window (README 3.6's steal fields; the `cold` op reads none). A result that is not ok throws.
export async function trialOnPage(tab, arm, { t, trial, cell }) {
  if (arm.id === 'NEUTRAL') {
    const seqKey = arm.files.find((f) => roleOf(f) === 'seq');
    if (seqKey == null || arm.files.length !== 1) throw new Error('cold: the NEUTRAL arm names one sequence file');
    const load = await driver.call(tab, { op: 'load', inst: 'X', arm: 'NEUTRAL', adapter: NEUTRAL_ADAPTER, files: {},
      seqs: [{ name: seqKey.slice(4), url: fileUrl(seqKey, t), reset: null }] });
    if (load.ok !== true) throw new Error(`cold: NEUTRAL load of ${trial}: ${load.error}`);
    const r = await driver.call(tab, { op: 'block', cell, pair: 'real', block: 1, round: 1, order: ['X'], labels: ['A'],
      variants: ['pass'], seq: seqKey.slice(4) });
    if (r.ok !== true) throw new Error(`cold: NEUTRAL block of ${trial}: ${r.error}`);
    const p = r.passes[0];
    return { ms: p.ms, sha256: p.sha256, written: p.written, info: load.info, steal_before: p.steal_before,
      steal_after: p.steal_after, t_start: p.t_start };
  }
  const before = procfs.steal();
  const r = await driver.call(tab, coldCommand(arm, { t, trial }));
  const after = procfs.steal();
  if (r.ok !== true) throw new Error(`cold: ${arm.id} trial ${trial}: ${r.error}`);
  return { ms: r.ms, sha256: r.sha256, written: r.steps, info: r.info, steal_before: before, steal_after: after,
    t_start: null };
}

// stakedRoutes() -> the server's routes from the committed lists (README 3.8, 6.2: routesFor over cores.sha256 and
// build.tsv). gates/g9.mjs starts its plant servers with the same routes.
export function stakedRoutes() {
  const dir = join(paths.repo(), LISTS);
  const cores = parseSums(readFileSync(join(dir, 'cores.sha256'), 'utf8'));
  const [head, ...rows] = readFileSync(join(dir, 'build.tsv'), 'utf8').split('\n').filter((l) => l !== '');
  const cols = head.split('\t');
  const build = rows.map((l) => Object.fromEntries(l.split('\t').map((v, i) => [cols[i], v])));
  return driver.routesFor(names, { cores, build });
}

// plan({session, cells, rounds}) -> trials in running order (README 7.2): rounds outermost, cells inside in the order
// given (session 2 reversed), each cell's blocks of that round from schedule(), four trials a block.
export function plan({ session, cells, rounds = ROUNDS }) {
  const blocks = schedule({ kind: 'cold', session });
  const order = session === 2 ? [...cells].reverse() : [...cells];
  const out = [];
  for (let r = 1; r <= rounds; r++) {
    for (const c of order) {
      for (const b of blocks.filter((x) => x.round === r)) {
        for (let i = 0; i < b.order.length; i++) {
          out.push({ cell: c, round: r, block: b.block, pair: b.pair, pass: i + 1, inst: b.order[i], label: b.labels[i],
            side: b.order[i].startsWith('A') ? 'a' : 'b', seq: b.seq });
        }
      }
    }
  }
  return out;
}

// The set of a trial's process keys, browser and every renderer, as strings (README 9.13, row (ii)).
export const keySet = (k) => [k.browser, ...k.renderers].map((x) => `${x[0]}:${x[1]}`);

// keysRepeat(list) -> per trial true when one of its keys is a key of an earlier trial of the list.
export function keysRepeat(list) {
  const seen = new Set();
  return list.map((k) => {
    const ks = keySet(k);
    const rep = ks.some((x) => seen.has(x));
    for (const x of ks) seen.add(x);
    return rep;
  });
}

const countOr = (n) => (n === 0 ? 'EXACT' : String(n));

// One trial or probe, README 7.4's sequence: mark open, launch with a new empty profile, check, open, the adapters'
// report, the processor, the work, the keys, close, mark close. Returns the work's record with keys, processor and the
// placement; `wall` is the Node-side time from launch to close (the probe's measure, README 7.8). With `config` (the
// first probe) the page's `config` is read after the work, for the part record's regime (README 7.5).
async function oneTrial({ srv, arm, key, t, cell, session, profileDir, config = false }) {
  await driver.mark(srv.url, key, 'open');
  let sess = null;
  let rec;
  let wall;
  const t0 = performance.now();
  try {
    sess = await driver.launch({ mode: 'persistent', profileDir, cacheDisabled: true });
    const placed = await driver.check(sess);
    await driver.open(sess, `${srv.url}/page/host.html?s=${session}&p=${PART}&t=${encodeURIComponent(t)}`);
    const ad = await sess.page.evaluate(() => window.GW.adapters);
    if (!Array.isArray(ad) || ad.length !== 5 || !ad.every((a) => a.ok === true)) {
      throw new Error(`cold: trial ${key}: the page did not report the five adapters loaded`);
    }
    const proc = await driver.rendererProcessor(sess);
    rec = await trialOnPage(sess, arm, { t, trial: key, cell });
    rec.keys = await driver.keys(sess);
    rec.processor = proc.processor;
    rec.placement_ok = placed.ok;
    if (config) {
      const c = await driver.call(sess, { op: 'config' });
      if (c.ok !== true) throw new Error(`cold: config on ${key}: ${c.error}`);
      rec.regime = { chromium: sess.browser.version(), crossOriginIsolated: c.crossOriginIsolated, tick_ms: c.tick_ms };
    }
    await driver.close(sess);
    sess = null;
    wall = performance.now() - t0;
  } finally {
    if (sess != null) await driver.close(sess);
  }
  await driver.mark(srv.url, key, 'close');
  rec.wall = wall;
  return rec;
}

// README 8, "Errors": the message and stack only in $RUN/sealed/errors/cold.H.a<k>.txt (`.<j>` before `.txt` when it
// exists); elsewhere the class and the file only.
function writeError(runDir, attempt, e) {
  const base = join(paths.at(runDir).sealed(), 'errors', `cold.${PART}.a${attempt}.txt`);
  let target = base;
  for (let j = 1; existsSync(target); j++) target = base.replace(/\.txt$/, `.${j}.txt`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${e?.name ?? 'Error'}: ${e?.message ?? e}\n${e?.stack ?? ''}\n`);
  let file = '-';
  if (typeof e?.file === 'string') { try { file = paths.rel(e.file); } catch { file = '-'; } }
  console.log(`cold: error: ${e?.name ?? 'Error'}: ${file}`);
}

// The sealed hour record $RUN/sealed/hour/H.json (README 7.8): each attempt's estimate and every probe time under its
// `a<k>` (README 7.8 names one file for the part; a restarted attempt adds its own entry).
function writeHour(runDir, attempt, rec) {
  const f = join(paths.at(runDir).sealed(), 'hour', `${PART}.json`);
  const all = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
  all[`a${attempt}`] = rec;
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(all, null, 1) + '\n');
}

function check(opts) {
  const { session, part, attempt, runDir, out, cells, arms } = opts;
  if (part !== PART) throw new Error(`cold: part ${part} is not H`);
  if (![1, 2, 3].includes(session)) throw new Error(`cold: session ${session}`);
  if (!Number.isInteger(attempt) || attempt < 1) throw new Error(`cold: attempt ${attempt}`);
  if (typeof runDir !== 'string' || typeof out !== 'string') throw new Error('cold: runDir and out');
  const devAsked = opts.dev != null || opts.rounds != null || opts.routes != null;
  if (devAsked && state().open) throw new Error('cold: a development option while the guard is open (README 12)');
  if (opts.rounds != null && (!Number.isInteger(opts.rounds) || opts.rounds < 1 || opts.rounds > ROUNDS)) {
    throw new Error(`cold: rounds ${opts.rounds}`);
  }
  if (!Array.isArray(cells) || cells.length === 0) throw new Error('cold: no cells');
  for (const c of cells) {
    if (names.cell(c.name).part !== PART) throw new Error(`cold: cell ${c.name} is not of part H`);
    for (const s of ['a', 'b']) if (!arms.some((a) => a.id === c[s]?.arm)) throw new Error(`cold: cell ${c.name} arm ${s} has no files`);
  }
}

// main(opts) -> exit code. opts: {session, part, attempt, runDir, out, cells, arms, plantArms, dev?, rounds?, routes?}.
export async function main(opts) {
  try { check(opts); } catch (e) { console.log(e.message); return 2; }
  const { session, attempt, runDir, out, cells, arms } = opts;
  const plantArms = opts.plantArms ?? [];
  const where = paths.at(runDir);
  const armOf = (id) => arms.find((a) => a.id === id);
  const fetchLog = join(where.sealed(), 'page', `${PART}.a${attempt}.fetch.jsonl`);
  const record = { part: PART, session, attempt, program: PROGRAM,
    hour: { estimate_s: null, verdict: null }, first_run: [], warmup_medians: null, status: 'error',
    regime: null, cells: cells.map((c) => ({ cell: c.name, loaded: true, status: 'unread', reason: 'error' })), arms: [] };
  const writeRecord = () => {
    const f = paths.partFile(out, PART, attempt, 'program');
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, JSON.stringify(record, null, 1) + '\n');
  };
  let srv = null;
  let lines = null;
  try {
    if (existsSync(fetchLog)) throw Object.assign(new Error('cold: the attempt\'s fetch log exists'), { file: fetchLog });
    const routes = opts.routes ?? stakedRoutes();
    srv = await driver.startServer({ routes, store: where.root(), log: fetchLog,
      putlog: join(where.sealed(), 'page', `${PART}.a${attempt}.put.jsonl`) });
    const trials = plan({ session, cells, rounds: opts.rounds ?? ROUNDS });
    const profile = (key) => join(where.root(), 'profiles', key);

    // README 7.8: one probe trial per arm before the reads, whole wall time launch to close.
    const probeArms = [];
    for (const tr of trials) { const id = tr.cell[tr.side].arm; if (!probeArms.includes(id)) probeArms.push(id); }
    const probes = {};
    let regime = null;
    for (const id of probeArms) {
      const arm = armOf(id);
      const key = `probe-${arm.dir}`;
      const r = await oneTrial({ srv, arm, key, t: key, cell: cells[0].name, session, profileDir: profile(key),
        config: regime == null });
      probes[id] = r.wall;
      if (regime == null) regime = r.regime;
    }
    // README 7.8: the estimate is each arm's probe times its trials, plus the plant trials on each plant arm.
    let estimateMs = 0;
    for (const tr of trials) estimateMs += probes[tr.cell[tr.side].arm];
    for (const id of plantArms) {
      if (probes[id] == null) throw new Error(`cold: plant arm ${id} has no probe`);
      estimateMs += PLANT_TRIALS * probes[id];
    }
    const estimate = estimateMs / 1000;
    const within = estimate <= HOUR_S;
    const verdict = within ? 'within the bound' : 'stopped by the hour bound';
    writeHour(runDir, attempt, { estimate_s: estimate, verdict, probes: probeArms.map((id) => ({ arm: id, ms: probes[id] })) });
    for (const id of probeArms) {
      if (PRINTED_PROBES.has(id)) {
        console.log(`probe: ${id} ${probes[id].toFixed(1)} ms`);
        record.first_run.push({ what: `probe ${id}`, seconds: probes[id] / 1000 });
      }
    }
    console.log(`hour bound: part ${PART}: ${verdict}`);
    record.hour.verdict = verdict;
    if (!within) {
      record.status = 'stopped-hour';
      record.cells = cells.map((c) => ({ cell: c.name, loaded: true, status: 'unread', reason: 'stopped by the hour bound' }));
      writeRecord();
      return 4;
    }

    lines = openLines({ session, part: PART, attempt, runDir, out });
    const expected = new Map();
    const expectOf = async (arm) => {
      if (!expected.has(arm.id)) {
        expected.set(arm.id, arm.id === 'NEUTRAL' ? { kind: null, steps: 1, sha256: await neutralDigest() }
          : await tie.cold({ session, arm: arm.id, dev: opts.dev ?? null, runDir }));
      }
      return expected.get(arm.id);
    };
    const done = new Map(cells.map((c) => [c.name, 0]));
    const keyList = [];
    let sealedBad = 0;
    let placedOff = 0;
    const armInfo = new Map();
    for (let i = 0; i < trials.length; i++) {
      const tr = trials[i];
      const key = trialId(attempt, i + 1);
      const ab = tr.cell[tr.side];
      const arm = armOf(ab.arm);
      const r = await oneTrial({ srv, arm, key, t: key, cell: tr.cell.name, session, profileDir: profile(key) });
      // README 7.6: the tie reads the stored file; the NEUTRAL pass's digest is the page's (it PUTs nothing).
      const exp = await expectOf(arm);
      let tied;
      let digest;
      if (arm.id === 'NEUTRAL') {
        digest = r.sha256;
        tied = { digest_ok: r.written === 1 && digest === exp.sha256, tie: null, tie_distance: null };
      } else {
        const stored = readFileSync(join(where.root(), 'cold', `${key}.logits`));
        digest = sha(stored);
        tied = tie.check(exp, { written: r.written, sha256: digest, logits: new Uint8Array(stored) });
      }
      const raw = { session, cell: tr.cell.name, pair: tr.pair, arm: tr.label, block: tr.block, pass: tr.pass,
        warmup: false, ms: r.ms, digest_ok: tied.digest_ok };
      const side = { session, cell: tr.cell.name, pair: tr.pair, arm: tr.label, block: tr.block, pass: tr.pass,
        inst: tr.inst, arm_id: arm.id, core: ab.core ?? coreOf(arm), regime: 'cold', seq: tr.seq, round: tr.round, steps: 1,
        logits_sha256: digest, tie: tied.tie, tie_distance: tied.tie_distance, digest_ok: tied.digest_ok, host: 'chromium',
        processor: r.processor, processor_source: 'renderer-at-trial-start', steal_before: r.steal_before,
        steal_after: r.steal_after, threads: r.info?.threads ?? null, simd: r.info?.simd ?? null,
        pages: r.info?.pages ?? null, info_source: r.info?.info_source ?? null, cpu_user_us: null, cpu_system_us: null,
        t_start: r.t_start, trial: key, keys: r.keys, placement_ok: r.placement_ok };
      lines.write(raw, side);
      done.set(tr.cell.name, done.get(tr.cell.name) + 1);
      keyList.push(r.keys);
      if (!r.placement_ok) placedOff++;
      if (names.cell(tr.cell.name).sealed && !tied.digest_ok) sealedBad++;
      const ik = `${tr.cell.name} ${tr.inst}`;
      if (!armInfo.has(ik)) armInfo.set(ik, { cell: tr.cell.name, inst: tr.inst, arm_id: arm.id, info: r.info });
    }
    await lines.close();
    lines = null;
    const repeats = keysRepeat(keyList).filter((x) => x).length;
    for (const c of cells) console.log(`cell ${c.name}: ${done.get(c.name)} trials done`);
    console.log(`digest tie (sealed lines): ${countOr(sealedBad)}`);
    console.log(`keys distinct: ${countOr(repeats)}`);
    record.status = 'complete';
    record.cells = cells.map((c) => ({ cell: c.name, loaded: true, status: 'read', reason: null }));
    record.arms = [...armInfo.values()];
    // README 7.5's regime; the placement as a count of trials found off their processors at the trial's start (the
    // pids are process keys, which lie under sealed/ only, README 3.6).
    record.regime = { node: process.version, chromium: regime.chromium, crossOriginIsolated: regime.crossOriginIsolated,
      tick_ms: regime.tick_ms, placement: [{ trials: trials.length, off: placedOff }], server_cpus: '0,1' };
    writeRecord();
    return 0;
  } catch (e) {
    writeError(runDir, attempt, e);
    try { writeRecord(); } catch (w) { writeError(runDir, attempt, w); }
    return 2;
  } finally {
    if (lines != null) await lines.close();
    if (srv != null) await srv.stop();
  }
}

export function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = argv[i + 1];
    if (a === '--session' && v != null) { o.session = Number(argv[++i]); continue; }
    if (a === '--part' && v != null) { o.part = argv[++i]; continue; }
    if (a === '--attempt' && v != null) { o.attempt = Number(argv[++i]); continue; }
    if (a === '--out' && v != null) { o.out = argv[++i]; continue; }
    throw new Error(`${usage} (at ${a})`);
  }
  if (o.session == null || o.part == null || o.attempt == null || o.out == null) throw new Error(usage);
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let o;
  try { o = parse(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  process.exitCode = await main({ ...o, runDir: paths.run(o.session), out: o.out,
    cells: names.CELLS.filter((c) => c.part === PART), arms: names.COLD_ARMS, plantArms: ['ORT', 'K-S/C'] });
}
