// equality.mjs: part E in Node and parts J1 to J3 (README 1, 5.5, 3.5, 7.5, 7.8, 9.1, 11.1; stake sections 6 and 11).
//   node equality.mjs --session <n> --part E|J1|J2|J3 --attempt <k> --out $R [--first-run-only]
//   node equality.mjs --rerun --session <n> --out $R
//   node equality.mjs --sessions --out conformance/omega/gw_infer1_runs
// It launches every Node and native producer of the part as a child process, in the session's order (README 2.3,
// 5.5): node/produce.mjs once per Node producer, node/rn.mjs once, gwrun once per core and sequence, B-JS's eval.mjs
// once per core and sequence (parts J). It makes every $RUN/eq/<PRODUCER_DIR>/<CORE>/ first, normalises every file
// (normalise.mjs), runs both comparers (the instrument's cmp.mjs and the blind author's) on every pair, and writes
// $R/eq/records.tsv, rule1.tsv, differs.tsv, counts.tsv and the part record $R/parts/<part>.a<k>.json.
// compareRule2 (exported) does the same for rule 2's pairs once the page producers have run (equality_page.mjs).
// --rerun runs every Node and native producer of each differing pair again into $RUN/eq-rerun/ (README 9.1);
// --sessions writes final/sessions.tsv. Exit 0 done, 2 an error, 3 a DIFFERS (or a repeating or unequal file of
// --rerun and --sessions), 4 stopped by the hour bound (README 11.1).
//
// Children run with GW_INFER1_SCRATCH set to the scratch root of the run directory: runDir is <X>/runs/s<n>, and X is
// $S in every staked run. node/rn.mjs takes its run directory only from paths.run(session) (its tails lie under
// $RUN/rn_tail/), so this is the one way a run directory other than $S/runs/s<n> reaches it; the argv stays README
// 11.1's.
//
// No time is taken while the guard is closed (stake section 18 item 2; README 3.3, 7.8): the first-run sweep runs only
// when the guard is open, and --first-run-only asks the guard for recorded_time, which the closed guard refuses.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORES, ENGINE_KEYS, EQ_ORDER, PRODUCERS, SEQS, core as coreRow, part as partRow, producer as producerRow,
  seq as seqRow, SHEET_MAP } from './lib/names.mjs';
import * as paths from './lib/paths.mjs';
import { assertAllowed, timedRecord } from './lib/guard.mjs';
import { sha256hex } from './lib/sha.mjs';
import { normaliseFiles, recordToStep, refusalText } from './normalise.mjs';

const PKG = dirname(fileURLToPath(import.meta.url));
const STEP_BYTES = 1024;               // README 3.2
const HOUR_S = 3600;                   // README 7.8: a part whose estimate passes one hour stops
const NODE_SIX = ['K-S', 'K-J', 'H-R', 'R-N', 'R-W', 'B-JS'];   // README 2.3: rule 1's producers, B-JS in session 3
const RULE2_PAIRS = [['K-S/C', 'K-S'], ['K-J/C', 'K-J'], ['R-W/C', 'R-W']];   // README 3.5
const CMP_KEYS = ['bytes_compared', 'logits_compared', 'differing_logits', 'differing_bits', 'per_step', 'cells'];

// README 3.5's columns, written as each table's first line.
export const COLUMNS = Object.freeze({
  records: ['session', 'producer', 'core', 'seq', 'steps', 'written', 'first_refused', 'refusals', 'why_counts',
    'logits_sha256', 'norm_steps', 'norm_sha256', 'anomalies'],
  rule: ['session', 'core', 'seq', 'a', 'b', 'refusal_a', 'refusal_b', 'norm_steps_a', 'norm_steps_b', 'sha_a', 'sha_b',
    'inst_logits', 'inst_bits', 'blind_logits', 'blind_bits', 'comparers', 'verdict'],
  differs: ['rule', 'session', 'core', 'seq', 'a', 'b', 'step', 'index', 'a_hex', 'b_hex'],
  counts: ['rule', 'session', 'core', 'a', 'b', 'logits', 'bits'],
  rerun: ['rule', 'session', 'producer', 'core', 'seq', 'norm_sha_first', 'norm_sha_rerun', 'bytes_equal', 'repeats'],
  sessions: ['producer', 'core', 'seq', 'norm_sha_s1', 'norm_sha_s2', 'norm_sha_s3', 'bytes_equal'],
});

const producerIndex = (id) => PRODUCERS.findIndex((p) => p.id === id);
const seqIndex = (s) => SEQS.findIndex((x) => x.name === s);
const coreIndex = (c) => coreRow(c).row;
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const writeText = (f, t) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, t); };

// ----- Paths -----

// The scratch root X of a run directory X/runs/s<session> (header comment).
export function scratchOf(runDir, session) {
  const r = normalize(runDir).replace(/\/+$/, '');
  const tail = `${sep}runs${sep}s${session}`;
  if (!r.endsWith(tail)) throw new Error(`equality: the run directory ${paths.rel(r)} is not <scratch>/runs/s${session}`);
  return r.slice(0, -tail.length);
}

// The file of an engine key (README 2.4) under scratch root X: `$S/...` keys lie under X, the others in the worktree.
function keyFile(X, key) {
  const k = ENGINE_KEYS.find((r) => r.key === key);
  if (!k) throw new Error(`equality: no engine key ${key}`);
  return k.where === 'scratch' ? join(X, k.file.slice(3)) : join(paths.repo(), k.file);
}

// $RUN/<eqDir>/<PRODUCER_DIR>/<CORE>/<SEQ> (README 11): eqDir 'eq' for a part, 'eq-rerun' for --rerun.
const prefixOf = (runDir, eqDir, id, core, seq) => join(paths.at(runDir).root(), eqDir, producerRow(id).dir, core, seq);
// B-JS's record is its wrapper <prefix>.bjs.json (README 3.3); every other producer's is <prefix>.json.
const recordFile = (prefix, id) => `${prefix}${producerRow(id).refusalBy === 'record' ? '.bjs.json' : '.json'}`;

// README 2.6: J1 holds cores 1 to 9, J2 10 to 18, J3 19 to 27; part E every core.
export function partCores(part) {
  const all = CORES.map((c) => c.name);
  if (part === 'E') return all;
  const j = { J1: 0, J2: 9, J3: 18 }[part];
  if (j === undefined) throw new Error(`equality: part ${part} is not E, J1, J2 or J3`);
  return all.slice(j, j + 9);
}

// ----- The hour bound (README 7.8) -----

// hourEstimate([{what, seconds, runs}]) -> the sum over producers of (runs left) x (its first run's seconds); the
// first run is one of `runs`.
export function hourEstimate(firstRun) {
  return firstRun.reduce((s, f) => s + (f.runs - 1) * f.seconds, 0);
}
export const hourVerdict = (estimate) => (estimate > HOUR_S ? 'stopped by the hour bound' : 'within the bound');
// README 7.8's lines: one `first run:` line a producer, then the bound's line.
export function hourLines(part, firstRun, estimate) {
  return [...firstRun.map((f) => `first run: ${f.what} ${f.seconds} s`),
    `hour bound: part ${part} estimate ${estimate} s: ${hourVerdict(estimate)}`];
}

// ----- Children -----

// One child process; its standard output and error go through `print` line by line. Returns the spawnSync result.
function child(cmd, args, { X, print }) {
  const r = spawnSync(cmd, args, { cwd: paths.repo(), env: { ...process.env, GW_INFER1_SCRATCH: X },
    encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  if (r.error) throw r.error;
  for (const s of [r.stdout, r.stderr]) for (const line of (s ?? '').split('\n')) if (line !== '') print(line);
  return r;
}
const failed = (what, r) => new Error(`${what} exited ${r.status ?? r.signal}`);

async function fileSha(f) { return sha256hex(new Uint8Array(readFileSync(f))); }

// The inputs of one core and one sequence under X/data (README 11: $S/data/cores/, seq/).
async function inputsOf(X, core, seq, cache) {
  const key = `${core}/${seq}`;
  if (cache.has(key)) return cache.get(key);
  const c = coreRow(core);
  const s = seqRow(seq);
  const coreFile = join(X, 'data', 'cores', `${c.name}.core`);
  const seqFile = join(X, 'data', 'seq', `${s.name}.seq`);
  const resetFile = s.reset == null ? null : join(X, 'data', 'seq', `${s.name}.reset`);
  const v = { c, s, coreFile, seqFile, resetFile, coreSha: await fileSha(coreFile), seqSha: await fileSha(seqFile) };
  cache.set(key, v);
  return v;
}

// One producer over a core list and a sequence list (README 5.5): Node producers and rn.mjs as one child each (one
// child per core with `perCore`), gwrun and B-JS as one child per core and sequence. Returns the first run's
// seconds when `timeFirst` (the guard open; README 7.8), else null.
async function runProducer(id, { X, runDir, eqDir, session, cores, seqs, firstOnly = false, timeFirst = false,
  perCore = false, blindEval, print }) {
  const p = producerRow(id);
  const outDir = join(paths.at(runDir).root(), eqDir, p.dir);
  for (const c of cores) mkdirSync(join(outDir, c), { recursive: true });
  const cs = firstOnly ? cores.slice(0, 1) : cores;
  const ss = firstOnly ? seqs.slice(0, 1) : seqs;
  if (id === 'K-S' || id === 'K-J' || id === 'R-W' || id === 'R-N') {
    const prog = id === 'R-N' ? join(PKG, 'node', 'rn.mjs') : join(PKG, 'node', 'produce.mjs');
    const lists = perCore ? cs.map((c) => [c]) : [cs];
    for (const list of lists) {
      const args = [prog, ...(id === 'R-N' ? [] : ['--arm', id]), '--session', String(session), '--out', outDir,
        '--cores', list.join(','), '--seqs', ss.join(','), ...(firstOnly ? ['--first-run-only'] : [])];
      const r = child(process.execPath, args, { X, print });
      if (r.status !== 0) throw failed(`${id} (${paths.rel(prog)})`, r);
    }
    if (!timeFirst) return null;
    return readJson(recordFile(prefixOf(runDir, eqDir, id, cs[0], ss[0]), id)).seconds;
  }
  const cache = new Map();
  if (id === 'H-R') {
    const bin = keyFile(X, 'gwrun');
    const binSha = await fileSha(bin);
    let first = null;
    for (const core of cs) {
      for (const seq of ss) {
        const v = await inputsOf(X, core, seq, cache);
        // README 12 and the session lead's note: the guard before each gwrun process (a Rust binary; its caller asks).
        assertAllowed({ engines: ['H-R'], modules: [{ key: 'gwrun', sha256: binSha }],
          cores: [{ name: v.c.name, sha256: v.coreSha, file: v.coreFile }],
          seqs: [{ name: v.s.name, sha256: v.seqSha, reset: v.s.reset }],
          timing: null, cold: false, recorded_time: timeFirst && first === null, pageEngine: false, session });
        const args = [v.coreFile, String(v.c.q), String(v.c.atoms), v.seqFile, ...(v.resetFile ? [v.resetFile] : []),
          prefixOf(runDir, eqDir, id, core, seq)];
        // README 5.3, 7.8: H-R's estimate is the wall time around its first gwrun call, taken only when open.
        const t0 = timeFirst && first === null ? performance.now() : null;
        const r = child(bin, args, { X, print });
        if (t0 !== null) first = (performance.now() - t0) / 1000;
        if (r.status !== 0) throw failed(`gwrun on ${core}/${seq}`, r);
      }
    }
    return first;
  }
  if (id === 'B-JS') {
    const evalFile = blindEval ?? keyFile(X, 'blind/eval.mjs');
    const evalBytes = new Uint8Array(readFileSync(evalFile));
    const evalSha = await sha256hex(evalBytes);
    const gen = join(X, 'blind', 'gen');
    let first = null;
    for (const core of cs) {
      for (const seq of ss) {
        const c = coreRow(core);
        const s = seqRow(seq);
        // README 5.4: the blind generator's own files, $S/blind/gen/<sheet>.core and <sheet>.seq (sheet section 5).
        const coreFile = join(gen, `${SHEET_MAP[core]}.core`);
        const seqFile = join(gen, `${SHEET_MAP[seq]}.seq`);
        const resetFile = s.reset == null ? null : join(gen, `${SHEET_MAP[seq]}.reset`);
        const coreB = new Uint8Array(readFileSync(coreFile));
        const seqB = new Uint8Array(readFileSync(seqFile));
        const resetB = resetFile ? new Uint8Array(readFileSync(resetFile)) : null;
        const coreSha = await sha256hex(coreB);
        const seqSha = await sha256hex(seqB);
        assertAllowed({ engines: ['B-JS'], modules: [{ key: 'blind/eval.mjs', sha256: evalSha }],
          cores: [{ name: c.name, sha256: coreSha, file: coreFile }], seqs: [{ name: s.name, sha256: seqSha, reset: s.reset }],
          timing: null, cold: false, recorded_time: timeFirst, pageEngine: false, session });
        const prefix = prefixOf(runDir, eqDir, id, core, seq);
        const args = [evalFile, '--core', coreFile, '--q', String(c.q), '--atoms', String(c.atoms), '--seq', seqFile,
          ...(resetFile ? ['--reset', resetFile] : []), '--out', prefix];
        const r = child(process.execPath, args, { X, print });
        if (r.status !== 0) throw failed(`B-JS on ${core}/${seq}`, r);
        const own = readJson(`${prefix}.json`);
        const logits = new Uint8Array(readFileSync(`${prefix}.logits`));
        // README 3.3: the wrapper record in the producer record's form, `why` null, from B-JS's own .json and this
        // program's own sha256 of eval.mjs, the core, the sequence and the logits.
        const wrapper = {
          producer: 'B-JS', core: c.name, seq: s.name, session, steps: own.steps, reset_step: s.reset,
          written: own.written, refused: own.refused, why: null, first_refused: own.first_refused,
          logits_sha256: await sha256hex(logits), logits_bytes: logits.length,
          inputs: [{ role: 'module', key: 'blind/eval.mjs', sha256: evalSha, bytes: evalBytes.length },
            { role: 'core', key: `core/${c.name}`, sha256: coreSha, bytes: coreB.length },
            { role: 'seq', key: `seq/${s.name}`, sha256: seqSha, bytes: seqB.length },
            ...(resetB ? [{ role: 'reset', key: `reset/${s.name}`, sha256: await sha256hex(resetB), bytes: resetB.length }] : [])],
          host: 'node', page_sha256: null,
          seconds: timeFirst && typeof own.seconds === 'number' ? own.seconds : null,
        };
        writeFileSync(`${prefix}.bjs.json`, JSON.stringify(wrapper) + '\n');
        if (timeFirst && first === null) first = wrapper.seconds;
      }
    }
    return first;
  }
  throw new Error(`equality: ${id} is not a Node or native producer`);
}

// ----- The comparers -----

// runComparer(cmpFile, a, b, outFile) -> {code, result, err}: one `node <cmp> logits a b --out f` (sheet section 8).
export function runComparer(cmpFile, a, b, outFile) {
  rmSync(outFile, { force: true });
  mkdirSync(dirname(outFile), { recursive: true });
  const r = spawnSync(process.execPath, [cmpFile, 'logits', a, b, '--out', outFile], { cwd: paths.repo(),
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
  if (r.error) throw r.error;
  const code = r.status ?? 2;
  const result = code === 0 && existsSync(outFile) ? readJson(outFile) : null;
  return { code, result, err: (r.stderr ?? '').trim() };
}

// classify(inst, blind, lenA, lenB) -> 'EXACT' | 'BOTH-REFUSE' | 'DIFFER' (README 3.5; stake G4 (b)). EXACT: both
// wrote an output and the outputs agree on every field of sheet section 8. BOTH-REFUSE: both exited with an error on a
// pair the sheet makes an error (an empty file, unequal lengths, a length not a multiple of 1,024). Anything else
// (one comparer counting where the other refuses, two different counts, an error on a pair the sheet counts) is
// DIFFER, which turns G4 red.
export function classify(inst, blind, lenA, lenB) {
  const sheetError = lenA === 0 || lenB === 0 || lenA !== lenB || lenA % STEP_BYTES !== 0;
  const ok = (x) => x.code === 0 && x.result != null;
  if (ok(inst) && ok(blind)) {
    return CMP_KEYS.every((k) => JSON.stringify(inst.result[k]) === JSON.stringify(blind.result[k])) && !sheetError
      ? 'EXACT' : 'DIFFER';
  }
  if (inst.code !== 0 && blind.code !== 0 && sheetError) return 'BOTH-REFUSE';
  return 'DIFFER';
}

// The first unequal refusal step of two normalised files' segments (README 3.5, differs.tsv), or null.
export function firstUnequalRefusal(segA, segB) {
  for (let i = 0; i < Math.max(segA.length, segB.length); i++) {
    const x = segA[i]?.refusal ?? null;
    const y = segB[i]?.refusal ?? null;
    if (x !== y) return Math.min(x ?? Infinity, y ?? Infinity);
  }
  return null;
}

// verdict (README 3.5; stake section 6): DIFFERS-REFUSAL when a segment's refusal step differs; EQUAL when the
// normalised files are equal by sha256 and every comparer that counted gave 0 differing logits; DIFFERS otherwise.
export function verdictOf(normA, normB, inst, blind) {
  if (refusalText(normA.segments) !== refusalText(normB.segments)) return 'DIFFERS-REFUSAL';
  const counts = [inst, blind].filter((x) => x.code === 0 && x.result != null).map((x) => x.result.differing_logits);
  return normA.norm_sha256 === normB.norm_sha256 && counts.every((n) => n === 0) ? 'EQUAL' : 'DIFFERS';
}

// ----- Tables -----

const cell = (v) => (v === null || v === undefined || v === '' ? '-' : String(v).replace(/[\t\n\r]/g, ' '));

function readTable(file, columns) {
  if (!existsSync(file)) return [];
  const lines = readFileSync(file, 'utf8').split('\n').filter((l) => l !== '');
  if (lines.length === 0) return [];
  if (lines[0] !== columns.join('\t')) throw new Error(`equality: ${paths.rel(file)} does not start with its columns`);
  return lines.slice(1).map((l) => {
    const v = l.split('\t');
    if (v.length !== columns.length) throw new Error(`equality: a row of ${paths.rel(file)} has ${v.length} fields`);
    return Object.fromEntries(columns.map((c, i) => [c, v[i]]));
  });
}

// Writes a table with its columns as the first line. Rows of the file whose key (the `key` columns) is a key of a new
// row, or that `drop` names, are replaced; the rest are kept, so the program can be called part by part and again.
function mergeTable(file, columns, key, rows, order, drop = () => false) {
  const k = (r) => key.map((c) => r[c]).join('\t');
  const fresh = rows.map((r) => Object.fromEntries(columns.map((c) => [c, cell(r[c])])));
  const keys = new Set(fresh.map(k));
  const kept = readTable(file, columns).filter((r) => !keys.has(k(r)) && !drop(r));
  const all = [...kept, ...fresh].sort(order);
  writeText(file, [columns.join('\t'), ...all.map((r) => columns.map((c) => r[c]).join('\t'))].join('\n') + '\n');
  return all;
}

const byNum = (x, y) => (x === y ? 0 : x === '-' ? -1 : y === '-' ? 1 : Number(x) - Number(y));
const tableOrder = {
  records: (x, y) => byNum(x.session, y.session) || coreIndex(x.core) - coreIndex(y.core)
    || seqIndex(x.seq) - seqIndex(y.seq) || producerIndex(x.producer) - producerIndex(y.producer),
  rule: (x, y) => byNum(x.session, y.session) || coreIndex(x.core) - coreIndex(y.core) || seqIndex(x.seq) - seqIndex(y.seq)
    || producerIndex(x.a) - producerIndex(y.a) || producerIndex(x.b) - producerIndex(y.b),
  differs: (x, y) => byNum(x.rule, y.rule) || tableOrder.rule(x, y) || byNum(x.step, y.step) || byNum(x.index, y.index),
  counts: (x, y) => byNum(x.rule, y.rule) || byNum(x.session, y.session) || coreIndex(x.core) - coreIndex(y.core)
    || producerIndex(x.a) - producerIndex(y.a) || producerIndex(x.b) - producerIndex(y.b),
  rerun: (x, y) => byNum(x.session, y.session) || coreIndex(x.core) - coreIndex(y.core) || seqIndex(x.seq) - seqIndex(y.seq)
    || producerIndex(x.producer) - producerIndex(y.producer),
};

// why_counts: the record's why codes counted, `code:count` by code ('-' for a producer with none).
function whyCounts(why) {
  if (why == null) return '-';
  const n = new Map();
  for (const c of Object.values(why)) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n.keys()].sort((a, b) => a - b).map((c) => `${c}:${n.get(c)}`).join(',') || '-';
}

// One records.tsv row from a producer record and its normalised JSON.
function recordRow(session, id, rec, own, nj) {
  return { session, producer: id, core: nj.core, seq: nj.seq, steps: rec.steps, written: rec.written,
    first_refused: (own ?? rec).first_refused, refusals: refusalText(nj.segments), why_counts: whyCounts(rec.why),
    logits_sha256: rec.logits_sha256, norm_steps: nj.norm_steps, norm_sha256: nj.norm_sha256,
    anomalies: nj.anomalies.length ? nj.anomalies.join('; ') : '-' };
}

// counts.tsv from rule1.tsv and rule2.tsv whole: per rule, session, core and pair, the differing logits and bits
// summed over the sequences, from the instrument comparer's counts (the two are equal on every EXACT row).
function writeCounts(eqDir) {
  const rows = [];
  for (const rule of [1, 2]) {
    const sums = new Map();
    for (const r of readTable(join(eqDir, `rule${rule}.tsv`), COLUMNS.rule)) {
      const k = [r.session, r.core, r.a, r.b].join('\t');
      const s = sums.get(k) ?? { rule, session: r.session, core: r.core, a: r.a, b: r.b, logits: 0, bits: 0 };
      if (r.inst_logits !== '-') { s.logits += Number(r.inst_logits); s.bits += Number(r.inst_bits); }
      sums.set(k, s);
    }
    rows.push(...sums.values());
  }
  const file = join(eqDir, 'counts.tsv');
  rmSync(file, { force: true });
  mergeTable(file, COLUMNS.counts, ['rule', 'session', 'core', 'a', 'b'], rows, tableOrder.counts);
}

// ----- Normalising and comparing -----

async function normaliseOne(runDir, eqDir, id, core, seq, session) {
  const prefix = prefixOf(runDir, eqDir, id, core, seq);
  const nj = await normaliseFiles({ prefix, producer: id, session });
  const rec = readJson(recordFile(prefix, id));
  const own = producerRow(id).refusalBy === 'record' ? readJson(`${prefix}.json`) : null;
  return { prefix, nj, rec, own };
}

// compareRule({rule, runDir, out, session, normalise, pairs, cores, seqs, instCmp?, blindCmp?, print?}) -> exit code
// (0 every pair EQUAL, 3 a DIFFERS). `normalise` lists the producers whose files are normalised here (their rows of
// records.tsv written); every producer of `pairs` must have its normalised files. Each pair is [a, b].
export async function compareRule({ rule, runDir, out, session, normalise = [], pairs, cores, seqs,
  instCmp = join(PKG, 'cmp.mjs'), blindCmp = null, print = (l) => console.log(l) }) {
  const blind = blindCmp ?? join(paths.repo(), ENGINE_KEYS.find((k) => k.key === 'blind/cmp.mjs').file);
  const eqOut = join(paths.record(out), 'eq');
  const records = [];
  for (const id of normalise) {
    for (const core of cores) {
      for (const seq of seqs) {
        const { nj, rec, own } = await normaliseOne(runDir, 'eq', id, core, seq, session);
        records.push(recordRow(session, id, rec, own, nj));
      }
    }
  }
  if (records.length) mergeTable(join(eqOut, 'records.tsv'), COLUMNS.records, ['session', 'producer', 'core', 'seq'], records, tableOrder.records);

  const rows = [];
  const differs = [];
  for (const core of cores) {
    for (const seq of seqs) {
      for (const [a, b] of pairs) {
        const pa = prefixOf(runDir, 'eq', a, core, seq);
        const pb = prefixOf(runDir, 'eq', b, core, seq);
        const na = readJson(`${pa}.norm.json`);
        const nb = readJson(`${pb}.norm.json`);
        const base = join(paths.at(runDir).root(), 'cmp', `rule${rule}`, core, seq, `${producerRow(a).dir}__${producerRow(b).dir}`);
        const inst = runComparer(instCmp, `${pa}.norm.logits`, `${pb}.norm.logits`, `${base}.inst.json`);
        const bl = runComparer(blind, `${pa}.norm.logits`, `${pb}.norm.logits`, `${base}.blind.json`);
        const comparers = classify(inst, bl, na.norm_bytes, nb.norm_bytes);
        const verdict = verdictOf(na, nb, inst, bl);
        const n = (x, k) => (x.code === 0 && x.result ? x.result[k] : '-');
        const row = { session, core, seq, a, b, refusal_a: refusalText(na.segments), refusal_b: refusalText(nb.segments),
          norm_steps_a: na.norm_steps, norm_steps_b: nb.norm_steps, sha_a: na.norm_sha256, sha_b: nb.norm_sha256,
          inst_logits: n(inst, 'differing_logits'), inst_bits: n(inst, 'differing_bits'),
          blind_logits: n(bl, 'differing_logits'), blind_bits: n(bl, 'differing_bits'), comparers, verdict };
        rows.push(row);
        const head = { rule, session, core, seq, a, b };
        if (verdict === 'DIFFERS-REFUSAL') {
          differs.push({ ...head, step: firstUnequalRefusal(na.segments, nb.segments), index: '-', a_hex: '-', b_hex: '-' });
        } else if (verdict === 'DIFFERS') {
          const cells = (inst.result ?? bl.result)?.cells ?? [];
          for (const c of cells) differs.push({ ...head, step: recordToStep(na.map, c.step), index: c.index, a_hex: c.a_hex, b_hex: c.b_hex });
        }
        print(`rule ${rule} ${core} ${seq} ${a}:${b} ${comparers} ${verdict}`);
      }
    }
  }
  const pairKey = ['session', 'core', 'seq', 'a', 'b'];
  mergeTable(join(eqOut, `rule${rule}.tsv`), COLUMNS.rule, pairKey, rows, tableOrder.rule);
  // differs.tsv: every row of a pair compared here is replaced by this comparison's rows.
  const compared = new Set(rows.map((r) => [rule, ...pairKey.map((k) => r[k])].join('\t')));
  mergeTable(join(eqOut, 'differs.tsv'), COLUMNS.differs, [...COLUMNS.differs], differs, tableOrder.differs,
    (r) => compared.has([r.rule, ...pairKey.map((k) => r[k])].join('\t')));
  writeCounts(eqOut);
  return rows.every((r) => r.verdict === 'EQUAL') ? 0 : 3;
}

// The pairs of rule 1 among `ids`, each [a, b] with a before b in README 2.3's table order.
export function rule1Pairs(ids) {
  const s = [...ids].sort((x, y) => producerIndex(x) - producerIndex(y));
  return s.flatMap((a, i) => s.slice(i + 1).map((b) => [a, b]));
}

// compareRule2({runDir, out, session, cores?, seqs?, instCmp?, blindCmp?, print?}) -> exit code (0 or 3): rule 2's
// pairs K-S/C:K-S, K-J/C:K-J, R-W/C:R-W (README 3.5), the page producers' files normalised here, the Node producers'
// read as part E left them. Called by equality_page.mjs once the page producers have run.
export async function compareRule2(opts) {
  const { cores = CORES.map((c) => c.name), seqs = SEQS.map((s) => s.name) } = opts;
  return compareRule({ ...opts, rule: 2, normalise: RULE2_PAIRS.map(([a]) => a), pairs: RULE2_PAIRS, cores, seqs });
}

// ----- The part record (README 7.5) -----

// The programs that wrote the record, comma separated, equality.mjs among them once.
const programs = (p) => (p == null || p === '' ? 'equality.mjs'
  : p.split(', ').includes('equality.mjs') ? p : `${p}, equality.mjs`);

function writePartRecord(out, part, session, attempt, fields, mine) {
  const file = paths.partFile(out, part, attempt, 'program');
  const old = existsSync(file) ? readJson(file) : null;
  // equality_page.mjs writes its producers' lines into the same file: theirs are kept.
  const keep = (list, key) => (old?.[list] ?? []).filter((x) => !mine.includes(x[key]));
  const rec = {
    part, session, attempt, program: programs(old?.program),
    hour: fields.hour, first_run: fields.first_run, warmup_medians: null, status: fields.status,
    regime: { ...(old?.regime ?? {}), node: process.version }, cells: old?.cells ?? [],
    runs: [...keep('runs', 'producer'), ...fields.runs], producers: [...keep('producers', 'id'), ...fields.producers],
    arms: old?.arms ?? [],
  };
  writeText(file, JSON.stringify(rec, null, 1) + '\n');
  return rec;
}

// ----- A part: E or J1 to J3 -----

// runPart(opts) -> exit code. opts: {session, part, attempt, out, runDir, cores?, seqs?, firstRunOnly?, blindEval?,
// instCmp?, blindCmp?, print?}. cores and seqs default to the part's (README 2.6) and T1 .. T7.
export async function runPart(opts) {
  const { session, part, attempt, out, runDir, firstRunOnly = false, print = (l) => console.log(l) } = opts;
  const pr = partRow(part);
  if (!['E', 'J1', 'J2', 'J3'].includes(part)) throw new Error(`equality: part ${part} is not E, J1, J2 or J3`);
  if (!pr.sessions.includes(session)) throw new Error(`equality: part ${part} runs in session ${pr.sessions.join(', ')} only`);
  if (!Number.isInteger(attempt) || attempt < 1) throw new Error('equality: --attempt is not an attempt number');
  const X = scratchOf(runDir, session);
  const cores = (opts.cores ?? partCores(part)).map((c) => coreRow(c).name);
  const seqs = (opts.seqs ?? SEQS.map((s) => s.name)).map((s) => seqRow(s).name);
  const ids = part === 'E' ? [...EQ_ORDER[session]] : ['B-JS'];
  const common = { X, runDir, eqDir: 'eq', session, cores, seqs, blindEval: opts.blindEval, print };

  // README 5.5: every $RUN/eq/<PRODUCER_DIR>/<CORE>/ first.
  for (const id of ids) for (const c of cores) mkdirSync(join(paths.at(runDir).root(), 'eq', producerRow(id).dir, c), { recursive: true });

  // README 7.8: the first-run sweep and the estimate, only with the guard open. --first-run-only asks the guard for
  // a recorded time, so it is refused (exit 2) while the guard is closed.
  const open = timedRecord();
  if (firstRunOnly) {
    assertAllowed({ engines: ids, modules: [], cores: [], seqs: [], timing: null, cold: false, recorded_time: true,
      pageEngine: false, session });
  }
  let firstRun = null;
  let hour = { estimate_s: null, verdict: null };
  if (open) {
    firstRun = [];
    for (const id of ids) {
      const seconds = await runProducer(id, { ...common, firstOnly: true, timeFirst: true });
      firstRun.push({ what: id, seconds, runs: cores.length * seqs.length });
    }
    const estimate = hourEstimate(firstRun);
    hour = { estimate_s: estimate, verdict: hourVerdict(estimate) };
    for (const line of hourLines(part, firstRun, estimate)) print(line);
    firstRun = firstRun.map(({ what, seconds }) => ({ what, seconds }));
  }
  // README 7.5: `built` is whether the producer's engine file is there (rule 1: a producer not built or not run).
  const engineFile = (id) => (id === 'B-JS' && opts.blindEval ? opts.blindEval : keyFile(X, producerRow(id).engineKey));
  const producers = ids.map((id) => ({ id, built: existsSync(engineFile(id)), ran: false, reason: '' }));
  const base = { hour, first_run: firstRun };
  if (hour.verdict === 'stopped by the hour bound' || firstRunOnly) {
    const status = hour.verdict === 'stopped by the hour bound' ? 'stopped-hour' : 'complete';
    writePartRecord(out, part, session, attempt, { ...base, status, runs: [], producers }, ids);
    return status === 'stopped-hour' ? 4 : 0;
  }

  // The runs, in the session's order (README 2.3, 5.5).
  const runs = [];
  for (const pe of producers) {
    try {
      if (!pe.built) throw new Error(`no engine file ${paths.rel(engineFile(pe.id))}`);
      await runProducer(pe.id, common);
      pe.ran = true;
    } catch (e) {
      pe.reason = e.message;
      print(`equality: ${pe.id}: ${e.message}`);
      writePartRecord(out, part, session, attempt, { ...base, status: 'error', runs, producers }, ids);
      return 2;
    }
    for (const core of cores) {
      for (const seq of seqs) {
        runs.push({ producer: pe.id, core, seq, ok: true, record: paths.rel(recordFile(prefixOf(runDir, 'eq', pe.id, core, seq), pe.id)) });
      }
    }
  }
  writePartRecord(out, part, session, attempt, { ...base, status: 'complete', runs, producers }, ids);

  // Rule 1's tables: part E every pair of the session's five; parts J the pairs of B-JS with each of the five.
  const pairs = part === 'E' ? rule1Pairs(ids) : rule1Pairs(NODE_SIX).filter(([a, b]) => a === 'B-JS' || b === 'B-JS');
  return compareRule({ rule: 1, runDir, out, session, normalise: ids, pairs, cores, seqs, instCmp: opts.instCmp,
    blindCmp: opts.blindCmp, print });
}

// ----- --rerun (README 9.1, 3.5 rerun.tsv; stake section 11) -----

const sameInputs = (x, y) => JSON.stringify((x ?? []).map((i) => [i.key, i.sha256]).sort())
  === JSON.stringify((y ?? []).map((i) => [i.key, i.sha256]).sort());

// pairStillDiffers(normA, normB): two normalised JSONs differ in a refusal step or by sha256.
export const pairStillDiffers = (na, nb) => refusalText(na.segments) !== refusalText(nb.segments) || na.norm_sha256 !== nb.norm_sha256;

// rerun({session, out, runDir, blindEval?, print?}) -> exit code: 0 no differing pair repeats on the rerun files, 3 one
// does. Every Node and native producer of each pair of this session's rule1.tsv and rule2.tsv whose verdict is not
// EQUAL runs again, in the session's order, one child per producer and core, into $RUN/eq-rerun/.
export async function rerun({ session, out, runDir, blindEval, print = (l) => console.log(l) }) {
  const X = scratchOf(runDir, session);
  const eqOut = join(paths.record(out), 'eq');
  const differing = [];
  for (const rule of [1, 2]) {
    for (const r of readTable(join(eqOut, `rule${rule}.tsv`), COLUMNS.rule)) {
      if (Number(r.session) === session && r.verdict !== 'EQUAL') differing.push({ rule, ...r });
    }
  }
  if (differing.length === 0) { print('rerun: no differing pair in this session'); return 0; }
  const order = [...EQ_ORDER[session], 'B-JS'];
  const want = new Map();   // producer -> core -> Set(seq)
  for (const d of differing) {
    for (const id of [d.a, d.b]) {
      if (producerRow(id).host === 'chromium') continue;   // equality_page.mjs --rerun runs the page producers
      if (!want.has(id)) want.set(id, new Map());
      const m = want.get(id);
      if (!m.has(d.core)) m.set(d.core, new Set());
      m.get(d.core).add(d.seq);
    }
  }
  const rerunNorm = new Map();   // `${id}\t${core}\t${seq}` -> {nj, bytes}
  for (const id of order.filter((x) => want.has(x))) {
    for (const [core, seqSet] of want.get(id)) {
      const seqs = [...seqSet].sort((x, y) => seqIndex(x) - seqIndex(y));
      await runProducer(id, { X, runDir, eqDir: 'eq-rerun', session, cores: [core], seqs, perCore: true, blindEval, print });
      for (const seq of seqs) {
        const first = prefixOf(runDir, 'eq', id, core, seq);
        const again = prefixOf(runDir, 'eq-rerun', id, core, seq);
        // README 9.1: on the same bytes, the same core, sequence and engine files by sha256.
        if (!sameInputs(readJson(recordFile(first, id)).inputs, readJson(recordFile(again, id)).inputs)) {
          throw new Error(`rerun: ${id} ${core}/${seq} ran on other bytes than its first run`);
        }
        const nj = await normaliseFiles({ prefix: again, producer: id, session });
        rerunNorm.set(`${id}\t${core}\t${seq}`, { nj, prefix: again });
      }
    }
  }
  const normOf = (id, core, seq) => {
    const r = rerunNorm.get(`${id}\t${core}\t${seq}`);
    if (r) return r.nj;
    const page = prefixOf(runDir, 'eq-rerun', id, core, seq);
    return readJson(existsSync(`${page}.norm.json`) ? `${page}.norm.json` : `${prefixOf(runDir, 'eq', id, core, seq)}.norm.json`);
  };
  const rows = [];
  for (const [key, { nj, prefix }] of rerunNorm) {
    const [id, core, seq] = key.split('\t');
    const mine = differing.filter((d) => d.core === core && d.seq === seq && (d.a === id || d.b === id));
    const firstPrefix = prefixOf(runDir, 'eq', id, core, seq);
    const firstNorm = readJson(`${firstPrefix}.norm.json`);
    const bytesEqual = readFileSync(`${firstPrefix}.norm.logits`).equals(readFileSync(`${prefix}.norm.logits`));
    const repeats = mine.some((d) => pairStillDiffers(normOf(d.a, core, seq), normOf(d.b, core, seq)));
    rows.push({ rule: [...new Set(mine.map((d) => d.rule))].sort().join(','), session, producer: id, core, seq,
      norm_sha_first: firstNorm.norm_sha256, norm_sha_rerun: nj.norm_sha256, bytes_equal: bytesEqual ? 'yes' : 'no',
      repeats: repeats ? 'yes' : 'no' });
    print(`rerun: ${id} ${core} ${seq} bytes equal ${bytesEqual ? 'yes' : 'no'} repeats ${repeats ? 'yes' : 'no'}`);
  }
  mergeTable(join(eqOut, 'rerun.tsv'), COLUMNS.rerun, ['session', 'producer', 'core', 'seq'], rows, tableOrder.rerun);
  return rows.some((r) => r.repeats === 'yes') ? 3 : 0;
}

// ----- --sessions (README 3.5 sessions.tsv; stake section 10: three sessions) -----

// sessions({out, runDirs: {1, 2, 3}, producers?, cores?, seqs?, print?}) -> exit code: 0 every normalised file equal
// byte for byte in the three sessions, 3 one is not. Producers: rule 1's five and rule 2's three page producers, the
// producers of every session; a producer with no file in any session (a part not run) has no row.
export async function sessions({ out, runDirs, producers = ['K-S', 'K-J', 'H-R', 'R-N', 'R-W', 'K-S/C', 'K-J/C', 'R-W/C'],
  cores = CORES.map((c) => c.name), seqs = SEQS.map((s) => s.name), print = (l) => console.log(l) }) {
  const rows = [];
  for (const id of producers) {
    for (const core of cores) {
      for (const seq of seqs) {
        const files = [1, 2, 3].map((n) => prefixOf(runDirs[n], 'eq', id, core, seq));
        const there = files.map((p) => existsSync(`${p}.norm.json`) && existsSync(`${p}.norm.logits`));
        if (!there.some(Boolean)) continue;
        const shas = files.map((p, i) => (there[i] ? readJson(`${p}.norm.json`).norm_sha256 : '-'));
        let equal = there.every(Boolean);
        if (equal) {
          const b0 = readFileSync(`${files[0]}.norm.logits`);
          equal = files.slice(1).every((p) => b0.equals(readFileSync(`${p}.norm.logits`)));
        }
        rows.push({ producer: id, core, seq, norm_sha_s1: shas[0], norm_sha_s2: shas[1], norm_sha_s3: shas[2],
          bytes_equal: equal ? 'yes' : 'no' });
      }
    }
  }
  const file = join(paths.record(out), 'final', 'sessions.tsv');
  rmSync(file, { force: true });
  mergeTable(file, COLUMNS.sessions, ['producer', 'core', 'seq'], rows,
    (x, y) => producerIndex(x.producer) - producerIndex(y.producer) || coreIndex(x.core) - coreIndex(y.core) || seqIndex(x.seq) - seqIndex(y.seq));
  const unequal = rows.filter((r) => r.bytes_equal !== 'yes').length;
  print(`sessions: ${rows.length} files, ${unequal} not equal in the three sessions`);
  return unequal === 0 ? 0 : 3;
}

// ----- main and the command line (README 11.1) -----

// main(opts) -> exit code. opts: {session, part, attempt, out, runDir, firstRunOnly, rerun, sessions, runDirs, cores,
// seqs, blindEval, instCmp, blindCmp, print}.
export async function main(opts) {
  try {
    paths.S();
    if (typeof opts.out !== 'string' || opts.out === '') throw new Error('equality: --out is required');
    if (opts.sessions) return await sessions(opts);
    if (!Number.isInteger(opts.session) || opts.session < 1) throw new Error('equality: --session is not a session number');
    if (typeof opts.runDir !== 'string') throw new Error('equality: runDir is required');
    if (opts.rerun) return await rerun(opts);
    return await runPart(opts);
  } catch (e) {
    console.error(`equality: ${e.message}`);
    return 2;
  }
}

const usage = 'usage: node equality.mjs --session <n> --part E|J1|J2|J3 --attempt <k> --out $R [--first-run-only] | '
  + '--rerun --session <n> --out $R | --sessions --out <record root>';

export function parse(argv) {
  const o = { session: null, part: null, attempt: null, out: null, firstRunOnly: false, rerun: false, sessions: false };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error(usage); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--session') o.session = Number(val(i++));
    else if (a === '--part') o.part = val(i++);
    else if (a === '--attempt') o.attempt = Number(val(i++));
    else if (a === '--out') o.out = val(i++);
    else if (a === '--first-run-only') o.firstRunOnly = true;
    else if (a === '--rerun') o.rerun = true;
    else if (a === '--sessions') o.sessions = true;
    else throw new Error(`${usage} (at ${a})`);
  }
  if (o.out == null) throw new Error(usage);
  if (o.sessions) {
    o.runDirs = { 1: paths.run(1), 2: paths.run(2), 3: paths.run(3) };
    return o;
  }
  if (o.session == null || (!o.rerun && (o.part == null || o.attempt == null))) throw new Error(usage);
  o.runDir = paths.run(o.session);
  // The staked lists from lib/names.mjs (README program form).
  if (!o.rerun) { o.cores = partCores(o.part); o.seqs = SEQS.map((s) => s.name); }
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
