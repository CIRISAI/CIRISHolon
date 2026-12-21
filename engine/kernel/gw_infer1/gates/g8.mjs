// gates/g8.mjs: G8, the function gate, and the program of parts F1 and F2 (stake section 8, G8; stake section 6,
// rule 6 and rule 7's tie; README 2.4, 3.7, 4, 6.4, 7.6, 7.8, 8, 9.9, 11.1, 12; section 14, items 11, 12, 35).
//   node gates/g8.mjs --session <n> --part F1|F2 --attempt <k> --out $R [--first-run-only] [--data <dir>]
//   node gates/g8.mjs --dev --core S32 [--part F1|F2] [--out <dir>] [--data <dir>] [--pins <dir>]
// Part F1: ORT on the batch and with-past graphs of S16, S32, S64, S32P, COLD, V6Q32, S32Z and KS on the dense files of
// S16Z, S32Z, S64Z, S32PZ. Part F2: RT as ORT, the unoptimised RT build once on S32, the pairwise distances. Every run
// of a tolerance arm goes through the page (README 6.4: load, run, first) with the guard applied by the driver before
// each command. KS is a sealed arm (README 8): in F1 the page logs, KS's first-run times, the part's hour estimate and
// the text of every error go under $RUN/sealed/ only.
//
// The development form (README 12; Amendment 1, item 5, point 3): --dev runs the kernel's page arm K-S/C where the
// tolerance arm goes, on one pinned core, on T1 and T3 in place of T2 and T5, with the pin files as the kernel's
// logits, and runs no plant: every distance it prints is zero, or the run is red. It is refused while the guard is
// open, and the staked form stops at the guard while it is closed.

import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as names from '../lib/names.mjs';
import { CELLS, DENSE_CORES, ENGINE_KEYS, GRAPH_CORES, core as coreRow, layout } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { at, rel } from '../lib/paths.mjs';
import { assertAllowed, state as guardState, timedRecord } from '../lib/guard.mjs';
import { gate } from '../lib/gate.mjs';

const STEP_BYTES = 1024;
const LOGITS = 256;
// Stake G8: "VOID when d(plant, TRUE) is at or below ten times the floor"; "up to 8 replacements" (nine tries).
export const VOID_FACTOR = 10;
export const TRIES = 9;
// Stake G8, printed beside: "a ladder of plant (a) over units 0 .. 2^k - 1 for k = 1 .. 8".
export const LADDER_K = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
// Stake G8, printed beside: "the bound of the kernel's own EXP polynomial, relative 7.3e-9 a call".
export const EXP_BOUND = '7.3e-9';
// Stake section 7, "Sessions and parts": a part whose time recomputed from its first runs passes one hour stops.
export const HOUR_S = 3600;
// Stake G8 and README 9.9 name these places of the gate by name (the rule is specific to them): the two sequences, the
// one-byte runs' core and byte (T2's first byte), P8's cores, the unoptimised RT run's core; the development form's
// sequences and its one-byte byte (README 12).
export const STAKED_SEQS = Object.freeze(['T2', 'T5']);
export const DEV_SEQS = Object.freeze(['T1', 'T3']);
export const ONEBYTE_CORE = 'S32Z';
export const ONEBYTE_BYTE = 0x41;
const P8_GRAPH_CORE = 'S32';
const P8_DENSE_CORE = 'S32Z';
const UNOPT_CORE = 'S32';
const DEV_ARM = 'K-S/C';

const sha = (b) => createHash('sha256').update(b).digest('hex');
const armDir = (arm) => arm.replaceAll('/', '_');

// An error raised while a file is read carries the file (README 2.7, 8 "Errors": a gate over sealed lines prints of
// an error only its class and that file, as rel() gives it).
function fileError(file, message) {
  const e = new Error(message);
  e.file = file;
  return e;
}
function readFile(file) {
  try { return readFileSync(file); } catch (e) { e.file = file; throw e; }
}

// ---------------------------------------------------------------------------------------------------------------
// The plan: arms, cores and graphs of each part (README 9.9; stake G8, "On every core that arm is timed on").
// ---------------------------------------------------------------------------------------------------------------

// planOf(part) -> [{arm, cores, graphs}].
export function planOf(part) {
  if (part === 'F1') {
    return [{ arm: 'ORT', cores: [...GRAPH_CORES], graphs: ['batch', 'past'] },
      { arm: 'KS', cores: [...DENSE_CORES], graphs: ['window'] }];
  }
  if (part === 'F2') return [{ arm: 'RT', cores: [...GRAPH_CORES], graphs: ['batch', 'past'] }];
  throw new Error(`g8: part ${part} is not F1 or F2`);
}

// devPlan(core) -> the development plan: K-S/C stands where the tolerance arm goes, in the two graphs' places, so the
// batch-against-with-past term is taken as for ORT and RT (README 12; Amendment 1, item 5, point 3).
export function devPlan(core) {
  return [{ arm: DEV_ARM, cores: [core], graphs: ['batch', 'past'] }];
}

// The adapter, regime and files of an arm (README 2.4, 2.5, 4, 6.4, 6.5: one glue import per instance, `?i=<inst>`).
export function regimeOf(arm, graph) {
  if (arm === 'ORT' || arm === 'RT') {
    if (graph === 'batch') return 'score';
    if (graph === 'past') return 'step';
  }
  if (arm === 'KS' && graph === 'window') return 'window';
  if (arm === DEV_ARM && (graph === 'batch' || graph === 'past')) return 'pass';
  throw new Error(`g8: arm ${arm} has no graph ${graph}`);
}
const ADAPTER = Object.freeze({ ORT: '/arms/ort.mjs', RT: '/arms/rt.mjs', KS: '/arms/ks.mjs', [DEV_ARM]: '/arms/kernel.mjs' });
function filesOf(arm, inst, unopt = false) {
  const q = `?i=${encodeURIComponent(inst)}`;
  if (arm === 'ORT') {
    return { wasm: `/f/ort/ort-wasm-simd-threaded.wasm${q}`, glue: `/f/ort/ort.wasm.min.mjs${q}`, mjs: `/f/ort/ort-wasm-simd-threaded.mjs${q}` };
  }
  if (arm === 'RT') return { wasm: `/f/${unopt ? 'rt-unopt' : 'rt'}/rten_bg.wasm${q}`, glue: `/f/rt/rten.js${q}` };
  if (arm === 'KS') return { wasm: `/f/ks/engine.wasm${q}`, glue: `/f/ks/engine.js${q}` };
  if (arm === DEV_ARM) return { wasm: `/f/gw.wasm${q}` };
  throw new Error(`g8: no files for arm ${arm}`);
}
// The engine keys of an arm's module and glue files (README 2.4), for the guard and the routes.
export function moduleKeys(arm) {
  if (arm === 'ORT') return ['ort/ort.wasm.min.mjs', 'ort/ort-wasm-simd-threaded.mjs', 'ort/ort-wasm-simd-threaded.wasm'];
  if (arm === 'RT') return ['rt/rten.js', 'rt/rten_bg.wasm', 'rt-unopt/rten_bg.wasm'];
  if (arm === 'KS') return ['ks/engine.js', 'ks/engine.wasm'];
  if (arm === DEV_ARM) return ['gw.wasm'];
  throw new Error(`g8: no modules for arm ${arm}`);
}
// The TRUE file's key of an arm on a core and graph (README 2.4).
export function trueKey(arm, core, graph) {
  if (arm === 'ORT' || arm === 'RT') return `graph/${core}.${graph}`;
  if (arm === 'KS') return `dense/${core}`;
  if (arm === DEV_ARM) return `core/${core}`;
  throw new Error(`g8: no TRUE file for arm ${arm}`);
}

// The plants an entry tries (stake G8): (a) and (b) always, (c) always, (d) on gated cores only and not for KS ("there
// is no plant (d) for KS, whose cores are ungated", stake section 3).
export function plantKinds(arm, core) {
  const k = ['a', 'b', 'c'];
  if (arm !== 'KS' && coreRow(core).gated) k.push('d');
  return k;
}

// cellsOf(arm, core, graph) -> the cells a red entry leaves unread (stake G8: "A red G8 leaves that arm's cells on that
// core (and regime) unread and listed"; rule 7: "An arm whose G8 on S32Z (for ORT and RT, the batch graph) is red").
export function cellsOf(arm, core, graph) {
  return CELLS.filter((c) => {
    const b = c.b;
    if (b == null || b.arm !== arm || b.core !== core) return false;
    if (b.regime === 'cold') return graph === (arm === 'KS' ? 'window' : 'batch');
    return regimeOf(arm, graph) === b.regime;
  }).map((c) => c.name);
}

// ---------------------------------------------------------------------------------------------------------------
// The arithmetic (stake G8). Logits are f32 little-endian bytes, 1,024 a step, one buffer a sequence.
// ---------------------------------------------------------------------------------------------------------------

// f32hex(v) -> the 8 lowercase hex digits of the f32 nearest v (README conventions: f32 values in hex).
export function f32hex(v) {
  const dv = new DataView(new ArrayBuffer(4));
  dv.setFloat32(0, v, true);
  return dv.getUint32(0, true).toString(16).padStart(8, '0');
}
// num(v) -> decimal to 9 significant digits (README conventions); `inf` for a non-finite distance.
export function num(v) {
  if (v == null) return '-';
  if (!Number.isFinite(v)) return 'inf';
  return v === 0 ? '0' : v.toExponential(8);
}

// distance(x, y, seqs) -> {d, seq, step, index, a, b}: README 9.9's d(X, Y), the largest absolute difference of a
// logit over every step of the sequences, with the sequence, step and index of its first place and the two logits
// there in hex. A non-finite difference (a NaN or an infinity in either) counts as Infinity, at its first place, as
// lib/tie.mjs counts it. The two runs of a sequence must hold equal byte counts, a whole number of steps.
export function distance(x, y, seqs) {
  let best = null;
  for (const s of seqs) {
    const a = x[s];
    const b = y[s];
    if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) throw new Error(`g8: distance: no logits of ${s}`);
    if (a.byteLength !== b.byteLength || a.byteLength % STEP_BYTES !== 0) {
      throw new Error(`g8: distance: ${s} holds ${a.byteLength} and ${b.byteLength} bytes, not equal whole steps`);
    }
    const da = new DataView(a.buffer, a.byteOffset, a.byteLength);
    const db = new DataView(b.buffer, b.byteOffset, b.byteLength);
    for (let i = 0; i < a.byteLength; i += 4) {
      const va = da.getFloat32(i, true);
      const vb = db.getFloat32(i, true);
      let d = Math.abs(va - vb);
      if (!Number.isFinite(d)) d = Infinity;
      if (best == null || d > best.d) {
        best = { d, seq: s, step: Math.floor(i / STEP_BYTES), index: (i % STEP_BYTES) / 4,
          a: da.getUint32(i, true).toString(16).padStart(8, '0'), b: db.getUint32(i, true).toString(16).padStart(8, '0') };
      }
      if (d === Infinity && best.d === Infinity) break;
    }
  }
  if (best == null) throw new Error('g8: distance over no logit');
  return best;
}

// dText(r) -> the printed form of a distance (README 9.9: "printed with its sequence, step and index and in hex").
export function dText(r) {
  return `${num(r.d)} (${f32hex(r.d)}) at ${r.seq} step ${r.step} index ${r.index} (${r.a} against ${r.b})`;
}

// floorOf(t1, t2, t3) -> max of the terms read (stake G8: "the floor is max(t1, t2, t3)"; t2 is null for KS, which
// has one form). A term not read (null) does not enter.
export function floorOf(t1, t2, t3) {
  const xs = [t1, t2, t3].filter((v) => v != null);
  if (xs.length === 0) throw new Error('g8: a floor of no term');
  return Math.max(...xs);
}

// isVoid(d, floor) -> stake G8: VOID when d(plant, TRUE) is at or below ten times the floor.
export function isVoid(d, floor) {
  return !(d > VOID_FACTOR * floor);
}

// conditionI(plants) -> stake G8 (i): at least one plant (a) and one plant (b) non-void within their nine tries.
export function conditionI(plants) {
  return plants.some((p) => p.plant === 'a' && !p.void) && plants.some((p) => p.plant === 'b' && !p.void);
}

// conditionII(plants, t3) -> stake G8 (ii): for every non-void plant d(plant, kernel) > d(TRUE, kernel). A check of
// the arithmetic (it follows from the VOID rule), printed, and part of green.
export function conditionII(plants, t3) {
  return plants.filter((p) => !p.void).every((p) => p.d_kernel != null && p.d_kernel > t3);
}

// ladderSmallest(rungs) -> the smallest k whose rung is non-void, or null (stake G8, printed beside).
export function ladderSmallest(rungs) {
  const r = rungs.find((x) => !x.void);
  return r == null ? null : r.k;
}

const plantText = (p) => {
  if (p.kind === 'a') return p.units != null ? `plant (a) block 0 side 0 units 0 .. ${p.units - 1}` : `plant (a) block 0 side 0 unit ${p.unit}`;
  if (p.kind === 'b') return `plant (b) block 0 side 0 unit ${p.unit} term 0`;
  return `plant (${p.kind})`;
};

// evaluateEntry({...}) -> {entry, rows, notes, refusals}: one (arm, core, graph) of stake G8, from runs the caller's
// runner gives. `mode` 'gate' applies the gate's rule; 'dev' is the development form (no plant: every distance must be
// 0, README 12); 'p8' is plant P8's run (TRUE replaced, no ladder, no plant of the TRUE's own kind).
//   trueRuns: {ok: true, runs: [run1, run2]} | {ok: false, stage, message}; a run is {logits: {seq: bytes}, ...}
//   other1: the other graph's TRUE run 1 (ORT, RT, the development stand-in) or null (KS, or the other not read)
//   kernel: {seq: bytes}, E(core, seq)
//   plantRun(spec) -> Promise<{ok: true, logits, file_sha256} | {ok: false, stage, message, file_sha256}>
export async function evaluateEntry({ arm, core, graph, seqs, trueRuns, other1 = null, hasOther = false, kernel,
  plantRun = null, kinds = [], ladder = false, mode = 'gate' }) {
  const label = `${arm} ${core} ${graph}`;
  const rows = [];
  const notes = [];
  const refusals = [];
  const entry = { arm, core, graph, green: false, t1: null, t2: null, t3: null, floor: null, plants: [] };
  const row = (id, ok, what) => rows.push({ id: `${label} ${id}`, ok, what: `${label} ${what}` });
  if (!trueRuns.ok) {
    // README 14 item 12; stake rule 6: a runtime that refuses a graph (or a zero-length past) turns G8 red for that
    // graph; its cells are unread and listed.
    entry.refused = { stage: trueRuns.stage };
    refusals.push({ arm, core, graph, plant: 'TRUE', stage: trueRuns.stage, message: trueRuns.message ?? null });
    row('TRUE', false, `TRUE: the runtime refused the graph (${trueRuns.stage})`);
    return { entry, rows, notes, refusals };
  }
  const [r1, r2] = trueRuns.runs;
  const t1 = distance(r1.logits, r2.logits, seqs);
  const t3 = distance(r1.logits, kernel, seqs);
  const t2 = other1 != null ? distance(graph === 'batch' ? r1.logits : other1.logits, graph === 'batch' ? other1.logits : r1.logits, seqs) : null;
  entry.t1 = t1.d;
  entry.t2 = t2 == null ? null : t2.d;
  entry.t3 = t3.d;
  const floor = floorOf(entry.t1, entry.t2, entry.t3);
  entry.floor = floor;
  const zero = (v) => mode !== 'dev' || v === 0;
  row('t1', zero(t1.d), `t1 = d(TRUE run 1, TRUE run 2) = ${dText(t1)}`);
  if (t2 != null) row('t2', zero(t2.d), `t2 = d(batch, with-past) = ${dText(t2)}`);
  else if (hasOther) row('t2', mode !== 'dev', 't2 = d(batch, with-past): not read (the other graph was refused)');
  row('t3', zero(t3.d), `t3 = d(TRUE, kernel) = ${dText(t3)}`);
  row('floor', zero(floor), `floor = max(t1, t2, t3) = ${num(floor)} (${f32hex(floor)}); a plant is VOID at or below ${num(VOID_FACTOR * floor)}`);
  if (mode === 'dev') {
    entry.green = rows.every((r) => r.ok);
    return { entry, rows, notes, refusals };
  }

  const tryOne = async (spec) => {
    const r = await plantRun(spec);
    const rec = { plant: spec.kind, unit: spec.unit ?? null, d_true: null, d_kernel: null, void: true, file_sha256: r.file_sha256 ?? null };
    if (!r.ok) {
      // A plant the runtime refuses has no distance: it is read as VOID (no plant shown resolved), and (a) or (b) is
      // replaced as a VOID one is (README silent; the stake's VOID is "no difference resolved").
      rec.refused = r.stage;
      refusals.push({ arm, core, graph, plant: plantText(spec), stage: r.stage, message: r.message ?? null });
      return { rec, line: `${plantText(spec)}: the runtime refused the planted file (${r.stage}): VOID` };
    }
    const dt = distance(r.logits, r1.logits, seqs);
    const dk = distance(r.logits, kernel, seqs);
    rec.d_true = dt.d;
    rec.d_kernel = dk.d;
    rec.void = isVoid(dt.d, floor);
    return { rec, line: `${plantText(spec)}: d(plant, TRUE) = ${dText(dt)}; d(plant, kernel) = ${dText(dk)}: ${rec.void ? 'VOID' : 'non-void'}` };
  };

  for (const kind of kinds) {
    if (kind === 'a' || kind === 'b') {
      // Stake G8: a VOID plant (a) or (b) is replaced by the same plant at unit n + 1, up to 8 replacements.
      for (let n = 0; n < TRIES; n++) {
        const { rec, line } = await tryOne({ kind, unit: n });
        entry.plants.push(rec);
        row(`plant ${kind} unit ${n}`, true, `${line}${rec.file_sha256 ? `; file ${rec.file_sha256}` : ''}`);
        if (!rec.void) break;
      }
    } else {
      const { rec, line } = await tryOne({ kind });
      entry.plants.push(rec);
      row(`plant ${kind}`, true, `${line}${rec.file_sha256 ? `; file ${rec.file_sha256}` : ''}`);
    }
  }
  const okI = conditionI(entry.plants);
  const firstNonVoid = (k) => entry.plants.find((p) => p.plant === k && !p.void);
  const iText = ['a', 'b'].map((k) => {
    const p = firstNonVoid(k);
    return p ? `plant (${k}) non-void at unit ${p.unit}` : `plant (${k}) VOID in all ${entry.plants.filter((x) => x.plant === k).length} tries`;
  }).join(', ');
  row('(i)', okI, `(i) ${iText}`);
  const okII = conditionII(entry.plants, entry.t3);
  row('(ii)', okII, `(ii) every non-void plant has d(plant, kernel) > t3 = ${num(entry.t3)}: ${okII ? 'holds' : 'fails'}`);
  entry.green = okI && okII;

  if (ladder) {
    // Stake G8, printed beside, deciding nothing: the ladder of (a) over units 0 .. 2^k - 1, k = 1 .. 8.
    const rungs = [];
    for (const k of LADDER_K) {
      const { rec, line } = await tryOne({ kind: 'a', units: 2 ** k });
      rungs.push({ k, units: 2 ** k, d_true: rec.d_true, void: rec.void, file_sha256: rec.file_sha256, ...(rec.refused ? { refused: rec.refused } : {}) });
      notes.push(`G8 beside: ${label} ladder k ${k}, ${line}`);
    }
    entry.ladder = rungs;
    entry.ladder_smallest = ladderSmallest(rungs);
    notes.push(`G8 beside: ${label} ladder: smallest non-void rung ${entry.ladder_smallest == null ? 'none' : `k ${entry.ladder_smallest}`}`);
  }
  return { entry, rows, notes, refusals };
}

// ---------------------------------------------------------------------------------------------------------------
// The hour bound (README 7.8): F's estimate is the first TRUE run of each arm and graph times the run count G8 plans
// at most (nine tries of (a) and (b), (c), (d), the ladder, two TRUE runs, both sequences).
// ---------------------------------------------------------------------------------------------------------------

// maxRuns({arm, graph, cores, seqs}) -> the most run commands G8 sends for that arm and graph: per core two TRUE runs,
// nine tries of (a) and of (b), (c), (d) on gated cores, eight ladder rungs, each on every sequence; two one-byte runs
// on S32Z's TRUE (batch or window); P8's TRUE twice, (a) and (b) nine tries and (c) again on its core; for RT's batch
// graph the unoptimised run on S32.
export function maxRuns({ arm, graph, cores, seqs = STAKED_SEQS }) {
  let n = 0;
  for (const c of cores) {
    const kinds = plantKinds(arm, c);
    const runs = 2 + 2 * TRIES + (kinds.length - 2) + LADDER_K.length;
    n += runs * seqs.length;
    if (c === ONEBYTE_CORE && (graph === 'batch' || graph === 'window')) n += 2;
    if ((arm === 'KS' && c === P8_DENSE_CORE) || (arm !== 'KS' && c === P8_GRAPH_CORE)) n += (2 + 2 * TRIES + 1) * seqs.length;
    if (arm === 'RT' && graph === 'batch' && c === UNOPT_CORE) n += seqs.length;
  }
  return n;
}

// hourEstimate(firstRuns, plan) -> seconds: the sum over arms and graphs of the first run's seconds times maxRuns.
export function hourEstimate(firstRuns, plan, seqs = STAKED_SEQS) {
  let s = 0;
  for (const p of plan) {
    for (const graph of p.graphs) {
      const f = firstRuns.find((x) => x.arm === p.arm && x.graph === graph);
      if (f == null || typeof f.seconds !== 'number') throw new Error(`g8: no first run of ${p.arm} ${graph}`);
      s += f.seconds * maxRuns({ arm: p.arm, graph, cores: p.cores, seqs });
    }
  }
  return s;
}

// hourReport({part, firstRuns, estimate}) -> {printed, record, sealed, stopped} (README 7.8, 8): the lines the part
// prints itself (never through lib/gate.mjs, README 3.7), the part record's hour and first_run, and the sealed hour
// file's content. F1 holds KS, a sealed arm: it prints only ORT's lines and the bound's verdict with no estimate; KS's
// lines and the estimate go only to sealed/hour/F1.json.
export function hourReport({ part, firstRuns, estimate }) {
  const stopped = estimate > HOUR_S;
  const verdict = stopped ? 'stopped by the hour bound' : 'within the bound';
  const sealedArm = (r) => r.arm === 'KS';
  const open = firstRuns.filter((r) => !sealedArm(r));
  const printed = open.map((r) => `first run: ${r.what} ${r.seconds} s`);
  const holdsSealed = part === 'F1';
  printed.push(holdsSealed ? `hour bound: part ${part}: ${verdict}` : `hour bound: part ${part} estimate ${estimate} s: ${verdict}`);
  const record = { hour: { estimate_s: holdsSealed ? null : estimate, verdict },
    first_run: open.map((r) => ({ what: r.what, seconds: r.seconds })) };
  const sealed = holdsSealed ? { part, estimate_s: estimate, verdict,
    first_run: firstRuns.filter(sealedArm).map((r) => ({ what: r.what, seconds: r.seconds })) } : null;
  return { printed, record, sealed, stopped };
}

// ---------------------------------------------------------------------------------------------------------------
// The records G8 writes (README 7.6, 9.9): tie.json and onebyte.json twice, under $RUN/g8/ with the logits files and
// under $R/g8/ with digests, step counts and distances only.
// ---------------------------------------------------------------------------------------------------------------

function writeJson(file, obj) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(obj, null, 1) + '\n');
}

// tieRecords({seqs, run1, t1}) -> {run, committed}. run1 is TRUE run 1: {sha256: {seq}, steps: {seq}, files: {seq}}.
// A non-finite t1 is written null (JSON has no infinity); lib/tie.mjs then refuses the tie and the entry is red.
export function tieRecords({ seqs, run1, t1 }) {
  const run = {};
  const committed = {};
  for (const s of seqs) {
    const base = { sha256: run1.sha256[s], steps: run1.steps[s], t1: Number.isFinite(t1) ? t1 : null };
    run[s] = { ...base, file: rel(run1.files[s]) };
    committed[s] = base;
  }
  return { run, committed };
}
// onebyteRecords({first1, first2, dist}) -> {run, committed} (README 9.9).
export function onebyteRecords({ first1, first2, dist }) {
  const base = { sha256_run1: first1.sha256, sha256_run2: first2.sha256, steps: 1, distance: Number.isFinite(dist) ? dist : null };
  return { run: { ...base, logits1: rel(first1.file) }, committed: base };
}
const committedG8 = (out, ...p) => join(paths.record(out), 'g8', ...p);

// ---------------------------------------------------------------------------------------------------------------
// The gate's flow over a runner (the page's in a session; a stand-in in the development test).
//   runner.trueRuns({arm, core, graph, firsts}) -> {ok, runs: [run1, run2], firsts: [f1, f2]} | {ok: false, stage, message}
//   runner.plantRun({arm, core, graph, plant}) -> {ok, logits, file_sha256} | {ok: false, stage, message, file_sha256}
//   runner.p8True({arm, core, graph, plant}) -> as trueRuns
//   runner.unopt({core}) -> {ok, logits} | {ok: false, stage, message}  (F2)
// A run is {logits: {seq: bytes}, sha256: {seq: hex}, steps: {seq: int}, files: {seq: abs path}}; a first is
// {bytes, sha256, file}.
// ---------------------------------------------------------------------------------------------------------------

// g8Flow({...}) -> {entries, unread, refusals}. It prints through `g` only: sectors first, then every row.
export async function g8Flow({ g, part, runDir, out, plan, seqs, kernelOf, runner, mode = 'gate', p8 = [],
  pairwise = false, unopt = false, onebyteCore = ONEBYTE_CORE, refusalSink = null }) {
  const entries = [];
  const unread = [];
  const refusals = [];
  const red = [];
  const where = at(runDir);
  const row = (id, ok, what) => { if (!ok) red.push(id); g.row(id, ok, what); };
  const take = (r) => {
    for (const x of r.rows) row(x.id, x.ok, x.what);
    for (const n of r.notes) g.note(n);
    for (const f of r.refusals) { refusals.push(f); if (refusalSink) refusalSink(f); }
  };

  // Stake section 8, head; README 9.9: P8's sectors printed first, before G8 runs.
  for (const p of p8) g.sector(p.label, p.sector.what, p.sector.count);
  if (mode === 'gate') g.note(`G8 beside: the kernel's EXP polynomial, relative error at most ${EXP_BOUND} a call`);

  const firstRuns1 = new Map(); // `${arm}|${core}|${graph}` -> TRUE run 1, for P8's plants and the pairwise distances
  for (const p of plan) {
    const kinds = (core) => (mode === 'dev' ? [] : plantKinds(p.arm, core));
    for (const core of p.cores) {
      const kernel = await kernelOf(core);
      const two = p.graphs.length === 2;
      const truth = {};
      for (const graph of p.graphs) {
        const firsts = core === onebyteCore && (graph === 'batch' || graph === 'window') ? 2 : 0;
        truth[graph] = await runner.trueRuns({ arm: p.arm, core, graph, firsts });
      }
      for (const graph of p.graphs) {
        const other = two ? truth[p.graphs.find((x) => x !== graph)] : null;
        const r = await evaluateEntry({ arm: p.arm, core, graph, seqs, trueRuns: truth[graph],
          other1: other && other.ok ? other.runs[0] : null, hasOther: two, kernel,
          plantRun: (plant) => runner.plantRun({ arm: p.arm, core, graph, plant }), kinds: kinds(core),
          ladder: mode === 'gate', mode });
        take(r);
        g.entry(r.entry);
        entries.push(r.entry);
        if (!r.entry.green) for (const c of cellsOf(p.arm, core, graph)) unread.push({ cell: c, reason: 'G8 red' });
        if (truth[graph].ok) {
          const run1 = truth[graph].runs[0];
          firstRuns1.set(`${p.arm}|${core}|${graph}`, run1);
          const tie = tieRecords({ seqs, run1, t1: r.entry.t1 });
          writeJson(where.g8File(armDir(p.arm), core, graph, 'tie.json'), tie.run);
          writeJson(committedG8(out, armDir(p.arm), core, graph, 'tie.json'), tie.committed);
          const f = truth[graph].firsts ?? [];
          if (f.length === 2) {
            // Stake G8 and rule 7: the TRUE graph twice on the window of T2's first byte (T = 1); the one-byte
            // twice-run distance and the 256 logits' sha256 printed.
            const dist = distance({ one: f[0].bytes }, { one: f[1].bytes }, ['one']);
            const ob = onebyteRecords({ first1: f[0], first2: f[1], dist: dist.d });
            writeJson(where.g8File(armDir(p.arm), core, null, 'onebyte.json'), ob.run);
            writeJson(committedG8(out, armDir(p.arm), core, 'onebyte.json'), ob.committed);
            row(`${p.arm} ${core} onebyte`, mode !== 'dev' || dist.d === 0, `${p.arm} ${core} ${graph} one byte 0x${ONEBYTE_BYTE.toString(16)} (T = 1) twice: `
              + `distance ${num(dist.d)} (${f32hex(dist.d)}) at index ${dist.index}; sha256 run 1 ${f[0].sha256}, run 2 ${f[1].sha256}`);
          }
        }
      }
    }
  }

  // Plant P8 (stake G8): ORT and RT with TRUE replaced by plant (d) on S32, KS with TRUE replaced by plant (c)'s file
  // on S32Z; G8 FAILS when that core stays green. Each graph is gated on its own (stake G8), so the plant is convicted
  // when no graph of the arm stays green on that core. Its rows are the plant's own (g.plantRow), not the gate's.
  for (const p of p8) {
    const pl = plan.find((x) => x.arm === p.arm);
    const kernel = await kernelOf(p.core);
    const truth = {};
    for (const graph of pl.graphs) truth[graph] = await runner.p8True({ arm: p.arm, core: p.core, graph, plant: { kind: p.kind } });
    const got = [];
    for (const graph of pl.graphs) {
      const two = pl.graphs.length === 2;
      const other = two ? truth[pl.graphs.find((x) => x !== graph)] : null;
      const r = await evaluateEntry({ arm: p.arm, core: p.core, graph, seqs, trueRuns: truth[graph],
        other1: other && other.ok ? other.runs[0] : null, hasOther: two, kernel,
        plantRun: (plant) => runner.plantRun({ arm: p.arm, core: p.core, graph, plant }),
        kinds: plantKinds(p.arm, p.core).filter((k) => k !== p.kind && k !== 'd'), ladder: false, mode: 'p8' });
      for (const x of r.rows) g.plantRow(p.label, x.id, x.ok, x.what);
      for (const f of r.refusals) { refusals.push(f); if (refusalSink) refusalSink(f); }
      got.push(r.entry);
      g.plantRow(p.label, `${p.arm} ${p.core} ${graph} with TRUE replaced by plant (${p.kind})`, !r.entry.green,
        `${p.arm} ${p.core} ${graph} with TRUE replaced by plant (${p.kind}): ${r.entry.green ? 'stays green' : 'red'}`);
    }
    g.plant(p.label, got.every((e) => !e.green), { core: p.core, replaced_by: p.kind, entries: got });
  }

  if (unopt) {
    // Stake section 3 and G8, printed beside, deciding nothing: RT's TRUE batch graph on S32 on the unoptimised build,
    // its largest logit distance from the optimised build.
    const u = await runner.unopt({ core: UNOPT_CORE });
    const opt = firstRuns1.get(`RT|${UNOPT_CORE}|batch`);
    if (!u.ok) {
      const f = { arm: 'RT', core: UNOPT_CORE, graph: 'batch', plant: 'unoptimised build', stage: u.stage, message: u.message ?? null };
      refusals.push(f);
      if (refusalSink) refusalSink(f);
    }
    g.note(!u.ok ? `G8 beside: RT ${UNOPT_CORE} batch on the unoptimised build: not read (the runtime refused it, ${u.stage})`
      : opt == null ? `G8 beside: RT ${UNOPT_CORE} batch on the unoptimised build: not read (no optimised TRUE run)`
        : `G8 beside: RT ${UNOPT_CORE} batch, unoptimised against optimised build: ${dText(distance(u.logits, opt.logits, seqs))}`);
  }

  if (pairwise) {
    // Stake section 3, reported beside: the three pairwise distances among K-S, ORT and RT on each core (F2, reading
    // F1's TRUE files of this session through their tie.json under $RUN/g8/ORT/).
    for (const p of plan) {
      for (const core of p.cores) {
        const kernel = await kernelOf(core);
        for (const graph of p.graphs) {
          const rt = firstRuns1.get(`${p.arm}|${core}|${graph}`);
          const ort = readOrt(where, core, graph, seqs);
          const parts = [
            `d(K-S, ORT) ${ort ? num(distance(kernel, ort, seqs).d) : 'not read'}`,
            `d(K-S, ${p.arm}) ${rt ? num(distance(kernel, rt.logits, seqs).d) : 'not read'}`,
            `d(ORT, ${p.arm}) ${ort && rt ? num(distance(ort, rt.logits, seqs).d) : 'not read'}`];
          g.note(`G8 beside: pairwise ${core} ${graph}: ${parts.join('; ')}`);
        }
      }
    }
  }
  return { entries, unread, refusals, red };
}

// ORT's TRUE run 1 of a core and graph from F1's tie.json under $RUN/g8/ORT/, or null when F1 wrote none.
function readOrt(where, core, graph, seqs) {
  const file = where.g8File('ORT', core, graph, 'tie.json');
  if (!existsSync(file)) return null;
  const t = JSON.parse(readFile(file).toString('utf8'));
  const out = {};
  for (const s of seqs) {
    if (!t[s] || typeof t[s].file !== 'string') return null;
    const f = t[s].file.startsWith('$S/') ? join(paths.S(), t[s].file.slice(3)) : isAbsolute(t[s].file) ? t[s].file : join(dirname(file), t[s].file);
    const b = readFile(f);
    if (sha(b) !== t[s].sha256) throw fileError(f, 'g8: ORT TRUE file does not equal its tie.json digest');
    out[s] = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The kernel's logits E(core, seq) (README 7.6, 9.9): this session's K-S normalised equality file held to its
// .norm.json; in the development form the pin file of README 12.
// ---------------------------------------------------------------------------------------------------------------
export function kernelLogits({ runDir, core, seqs, pins = null }) {
  const out = {};
  for (const s of seqs) {
    let b;
    if (pins != null) {
      b = readFile(join(pins, core, `${s}.logits`));
    } else {
      const where = at(runDir);
      const file = where.eqFile('K-S', core, s, 'norm.logits');
      const metaFile = where.eqFile('K-S', core, s, 'norm.json');
      const meta = JSON.parse(readFile(metaFile).toString('utf8'));
      b = readFile(file);
      if (sha(b) !== meta.norm_sha256 || b.byteLength !== meta.norm_steps * STEP_BYTES) throw fileError(file, 'g8: E does not equal its .norm.json');
    }
    if (b.byteLength !== LOGITS * STEP_BYTES) throw fileError(pins != null ? join(pins, core, `${s}.logits`) : at(runDir).eqFile('K-S', core, s, 'norm.logits'), `g8: E(${core}, ${s}) is not 256 steps`);
    out[s] = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The plant files (README 9.9: onnx_gen.mjs and ks_write.mjs, served as /f/plant/<sha256>). Every file G8 can ask for
// is written before the page's server starts (its routes are read once at its start): nine tries of (a) and (b), (c),
// (d) on gated cores, the eight ladder rungs, for each graph core and graph (shared by ORT and RT) or dense core.
// They lie under <data>/plants/g8/ ($S/data/plants/, README 2.4).
// ---------------------------------------------------------------------------------------------------------------

// plantSpecs(arm, core) -> [{kind, unit?, units?}] in the order G8 asks for them.
export function plantSpecs(arm, core) {
  const out = [];
  for (const kind of plantKinds(arm, core)) {
    if (kind === 'a' || kind === 'b') for (let n = 0; n < TRIES; n++) out.push({ kind, unit: n });
    else out.push({ kind });
  }
  for (const k of LADDER_K) out.push({ kind: 'a', units: 2 ** k });
  return out;
}
export const plantId = (p) => (p.units != null ? `ladder.k${Math.log2(p.units)}` : p.unit != null ? `${p.kind}.u${p.unit}` : p.kind);
const plantMapKey = (form, core, graph, p) => `${form}|${core}|${graph}|${plantId(p)}`;
const formOf = (arm) => (arm === 'KS' ? 'dense' : 'graph');

// writePlants({plan, data, onnx, ksw}) -> {files: Map(key -> {file, sha256, count}), extra: {plant/<sha>: path}}.
// `onnx` and `ksw` are onnx_gen.mjs's and ks_write.mjs's modules (their writeOne).
export function writePlants({ plan, data, onnx, ksw }) {
  const files = new Map();
  const extra = {};
  const dir = join(data, 'plants', 'g8');
  for (const p of plan) {
    const form = formOf(p.arm);
    for (const core of p.cores) {
      const c = coreRow(core);
      const coreFile = join(data, 'cores', `${core}.core`);
      for (const graph of p.graphs) {
        for (const spec of plantSpecs(p.arm, core)) {
          const key = plantMapKey(form, core, graph, spec);
          if (files.has(key)) continue;
          const flags = { plant: spec.kind, ...(spec.kind === 'a' || spec.kind === 'b' ? { block: 0, side: 0 } : {}),
            ...(spec.unit != null ? { unit: spec.unit } : {}), ...(spec.kind === 'b' ? { term: 0 } : {}),
            ...(spec.units != null ? { units: spec.units, plant: 'a', block: 0, side: 0 } : {}) };
          const countIt = (form === 'graph' && spec.kind === 'd' && core === P8_GRAPH_CORE && graph === 'batch')
            || (form === 'dense' && spec.kind === 'c' && core === P8_DENSE_CORE);
          let rec;
          if (form === 'graph') {
            const out = join(dir, 'graphs', `${core}.${graph}.${plantId(spec)}.onnx`);
            rec = onnx.writeOne({ coreFile, q: c.q, atoms: c.atoms, graph, out, plant: onnx.plantSpec(flags), count: countIt });
          } else {
            const out = join(dir, 'dense', `${core}.${plantId(spec)}.safetensors`);
            rec = ksw.writeOne({ coreFile, q: c.q, atoms: c.atoms, out, plant: ksw.plantSpec(flags), count: countIt });
          }
          if (rec.roundtrip_equal !== true) throw fileError(rec.out, 'g8: a plant file whose round trip is not equal');
          files.set(key, { file: rec.out, sha256: rec.sha256, count: rec.count });
          extra[`plant/${rec.sha256}`] = rec.out;
        }
      }
    }
  }
  return { files, extra };
}

// p8Of(part, files) -> P8's labels, kinds and sectors (stake G8: "sectors printed first: the count of s and s2 entries
// exactly 0 (onnx_gen.mjs --count) and the count of entries differing between wpe rows 0 and 1 (ks_write.mjs
// --count)"). The sector a plant acts on is a count of what it changes (lib/gate.mjs reads a 0 as an empty sector): for
// (d) the s and s2 entries that are not exactly 0, printed with the count of those that are; for KS's (c) the wpe
// entries that differ between rows 0 and 1.
export function p8Of(part, files) {
  const out = [];
  for (const p of planOf(part)) {
    if (p.arm === 'KS') {
      const f = files.get(plantMapKey('dense', P8_DENSE_CORE, 'window', { kind: 'c' }));
      out.push({ label: 'P8 KS', arm: 'KS', core: P8_DENSE_CORE, kind: 'c',
        sector: { what: `entries differing between wpe rows 0 and 1 of ${P8_DENSE_CORE} (ks_write.mjs --count)`, count: f.count } });
    } else {
      const f = files.get(plantMapKey('graph', P8_GRAPH_CORE, 'batch', { kind: 'd' }));
      const c = coreRow(P8_GRAPH_CORE);
      out.push(p8GraphSector(p.arm, c.q, c.atoms, f.count));
    }
  }
  return out;
}
// p8GraphSector(arm, q, atoms, zeros) -> P8's entry for ORT or RT: the s and s2 entries of S32 (README 2.1's layout)
// that plant (d) changes, with the count exactly 0 (onnx_gen.mjs --count) in the line.
export function p8GraphSector(arm, q, atoms, zeros) {
  const total = layout(q, atoms).filter((t) => t.name === 's' || t.name === 's2').reduce((n, t) => n + t.n, 0);
  return { label: `P8 ${arm}`, arm, core: P8_GRAPH_CORE, kind: 'd',
    sector: { what: `s and s2 entries of ${P8_GRAPH_CORE} read as zero by plant (d), of ${total}, less ${zeros} exactly 0 (onnx_gen.mjs --count)`,
      count: total - zeros } };
}

// ---------------------------------------------------------------------------------------------------------------
// The page runner: the load, run, first and dispose commands of README 6.4 through page/driver.mjs's call, which
// applies the guard before each. Every logits file lands under the server's store, $RUN, at the command's put path.
// ---------------------------------------------------------------------------------------------------------------
export function pageRunner({ driver, tab, runDir, seqs, seqLen, coreSha, plantFiles = new Map(), records }) {
  let n = 0;
  const cache = new Map();
  const load = async ({ arm, core, graph, key, unopt = false }) => {
    const inst = `g${++n}`;
    const q = `?i=${encodeURIComponent(inst)}`;
    const c = coreRow(core);
    const cmd = { op: 'load', inst, arm, adapter: ADAPTER[arm], files: filesOf(arm, inst, unopt), regime: regimeOf(arm, graph),
      seqs: seqs.map((s) => ({ name: s, url: `/f/seq/${s}${q}`, reset: null })) };
    if (arm === DEV_ARM) cmd.core = { name: core, url: `/f/${key}${q}`, q: c.q, atoms: c.atoms };
    else cmd.core = { name: core, sha256: coreSha(core) };
    if (arm === 'ORT' || arm === 'RT') cmd.graph = `/f/${key}${q}`;
    if (arm === 'KS') cmd.dense = `/f/${key}${q}`;
    const r = await driver.call(tab, cmd);
    if (r.ok !== true) return { ok: false, stage: 'load', message: r.error ?? null };
    records.arms.push({ cell: null, inst, arm_id: arm, core, graph, key, info: r.info ?? null });
    return { ok: true, inst };
  };
  const dispose = async (inst) => { await driver.call(tab, { op: 'dispose', inst }); };
  const putOf = (arm, core, graph, name) => (graph == null ? `g8/${armDir(arm)}/${core}/${name}` : `g8/${armDir(arm)}/${core}/${graph}/${name}`);
  const runOnce = async ({ arm, core, graph, inst, tag }) => {
    const run = { logits: {}, sha256: {}, steps: {}, files: {} };
    for (const s of seqs) {
      const put = putOf(arm, core, graph, `${s}.${tag}`);
      const r = await driver.call(tab, { op: 'run', inst, seq: s, put });
      const file = join(runDir, `${put}.logits`);
      const ok = r.ok === true && r.written === seqLen(s) && existsSync(file);
      records.runs.push({ arm, core, graph, seq: s, what: tag, ok, record: ok ? rel(file) : null });
      if (r.ok !== true) return { ok: false, stage: 'run', message: r.error ?? null };
      if (r.written !== seqLen(s)) return { ok: false, stage: 'run', message: `wrote ${r.written} steps of ${seqLen(s)}` };
      const b = readFile(file);
      if (sha(b) !== r.page_sha256) throw fileError(file, 'g8: the stored logits differ from the page digest');
      run.logits[s] = new Uint8Array(b.buffer, b.byteOffset, b.byteLength);
      run.sha256[s] = r.page_sha256;
      run.steps[s] = r.written;
      run.files[s] = file;
    }
    return { ok: true, run };
  };
  const firstOnce = async ({ arm, core, inst, j }) => {
    const put = putOf(arm, core, null, `onebyte.${j}`);
    const r = await driver.call(tab, { op: 'first', inst, byte: ONEBYTE_BYTE, put });
    const file = join(runDir, `${put}.logits`);
    records.runs.push({ arm, core, graph: null, seq: null, what: `onebyte.${j}`, ok: r.ok === true, record: r.ok === true ? rel(file) : null });
    if (r.ok !== true) return { ok: false, stage: 'first', message: r.error ?? null };
    const b = readFile(file);
    if (sha(b) !== r.page_sha256 || b.byteLength !== STEP_BYTES) throw fileError(file, 'g8: the stored one-byte logits differ from the page digest');
    return { ok: true, first: { bytes: new Uint8Array(b.buffer, b.byteOffset, b.byteLength), sha256: r.page_sha256, file } };
  };
  // A graph loaded once and run `times` times on every sequence, with `firsts` one-byte runs, then disposed.
  const runGraph = async ({ arm, core, graph, key, tags, firsts = 0, unopt = false }) => {
    const l = await load({ arm, core, graph, key, unopt });
    if (!l.ok) return l;
    try {
      const runs = [];
      for (const tag of tags) {
        const r = await runOnce({ arm, core, graph, inst: l.inst, tag });
        if (!r.ok) return r;
        runs.push(r.run);
      }
      const fs = [];
      for (let j = 1; j <= firsts; j++) {
        const f = await firstOnce({ arm, core, inst: l.inst, j });
        if (!f.ok) return f;
        fs.push(f.first);
      }
      return { ok: true, runs, firsts: fs };
    } finally {
      await dispose(l.inst);
    }
  };
  const plantKey = (arm, core, graph, plant) => {
    const f = plantFiles.get(plantMapKey(formOf(arm), core, graph, plant));
    if (f == null) throw new Error(`g8: no plant file ${plantId(plant)} for ${arm} ${core} ${graph}`);
    return f;
  };
  return {
    trueRuns: ({ arm, core, graph, firsts = 0 }) => runGraph({ arm, core, graph, key: trueKey(arm, core, graph), tags: ['true1', 'true2'], firsts }),
    plantRun: async ({ arm, core, graph, plant }) => {
      const f = plantKey(arm, core, graph, plant);
      const k = `${arm}|${core}|${graph}|${plantId(plant)}`;
      if (!cache.has(k)) {
        const r = await runGraph({ arm, core, graph, key: `plant/${f.sha256}`, tags: [plantId(plant)] });
        cache.set(k, r.ok ? { ok: true, logits: r.runs[0].logits, file_sha256: f.sha256 } : { ...r, file_sha256: f.sha256 });
      }
      return cache.get(k);
    },
    p8True: async ({ arm, core, graph, plant }) => {
      const f = plantKey(arm, core, graph, plant);
      return runGraph({ arm, core, graph, key: `plant/${f.sha256}`, tags: ['p8.true1', 'p8.true2'] });
    },
    unopt: async ({ core }) => {
      const r = await runGraph({ arm: 'RT', core, graph: 'batch', key: trueKey('RT', core, 'batch'), tags: ['unopt'], unopt: true });
      return r.ok ? { ok: true, logits: r.runs[0].logits } : r;
    },
    // The first-run sweep (README 7.8): one TRUE run on the first sequence, timed by Node's wall clock around the
    // page's `run` command (host.js's `run` returns no time of its own). Only while the guard is open.
    timeFirst: async ({ arm, core, graph }) => {
      const l = await load({ arm, core, graph, key: trueKey(arm, core, graph) });
      if (!l.ok) return l;
      try {
        const s = seqs[0];
        const put = putOf(arm, core, graph, `${s}.firstrun`);
        const t0 = performance.now();
        const r = await driver.call(tab, { op: 'run', inst: l.inst, seq: s, put });
        const t1 = performance.now();
        if (r.ok !== true) return { ok: false, stage: 'run', message: r.error ?? null };
        return { ok: true, seconds: (t1 - t0) / 1000 };
      } finally {
        await dispose(l.inst);
      }
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The lists a staked run reads (README 3.8, 6.2 routesFor): lists/cores.sha256 and lists/build.tsv.
// ---------------------------------------------------------------------------------------------------------------
export function readLists(dir) {
  const coresFile = join(dir, 'cores.sha256');
  const cores = new Map();
  for (const line of readFile(coresFile).toString('utf8').split('\n')) {
    if (line === '') continue;
    const m = /^([0-9a-f]{64}) {2}(\S+)$/.exec(line);
    if (!m) throw fileError(coresFile, 'g8: a line of cores.sha256 not in sha256sum form');
    cores.set(m[2], m[1]);
  }
  const buildFile = join(dir, 'build.tsv');
  const lines = readFile(buildFile).toString('utf8').split('\n').filter((l) => l !== '');
  const head = (lines.shift() ?? '').split('\t');
  if (head.join(' ') !== 'kind key file bytes sha256 note') throw fileError(buildFile, 'g8: build.tsv has another header');
  const build = lines.map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
  return { cores, build };
}

// ---------------------------------------------------------------------------------------------------------------
// main(opts) -> exit code (README conventions; 11.1). opts: {session, part, attempt, out, runDir, firstRunOnly, dev,
// core, data, pins, lists}. The staked form: runDir paths.run(session), out --out, data $S/data, lists the committed
// lists directory. The development form: --dev --core <pinned core>; runDir and out default to $S/dev/g8/<part>/run
// and /rec, data to $S/data, pins to $S/dev/pins (README 12).
// ---------------------------------------------------------------------------------------------------------------
const usage = 'usage: node gates/g8.mjs --session <n> --part F1|F2 --attempt <k> --out <$R> [--first-run-only] [--data <dir>]\n'
  + '       node gates/g8.mjs --dev --core <pinned core> [--part F1|F2] [--out <dir>] [--data <dir>] [--pins <dir>]';

export async function main(opts) {
  const dev = opts.dev === true;
  const part = opts.part ?? (dev ? 'F1' : null);
  const session = opts.session ?? (dev ? 1 : null);
  const attempt = opts.attempt ?? 1;
  if (!['F1', 'F2'].includes(part) || !Number.isInteger(session) || session < 1 || !Number.isInteger(attempt) || attempt < 1) {
    process.stderr.write(usage + '\n');
    return 2;
  }
  let runDir; let out;
  try {
    runDir = opts.runDir ?? (dev ? join(paths.S(), 'dev', 'g8', part, 'run') : paths.run(session));
    out = opts.out ?? (dev ? join(paths.S(), 'dev', 'g8', part, 'rec') : null);
  } catch (e) {
    process.stderr.write(`g8: ${e.message}\n`);
    return 2;
  }
  if (typeof out !== 'string' || out === '') { process.stderr.write(usage + '\n'); return 2; }
  const where = at(runDir);
  const sealedPart = part === 'F1';
  // README 8 "Errors": in F1 the gate is over a sealed arm: sealed: true, runDir, errorFile
  // $RUN/sealed/errors/g8.F1.a<k>.txt (lib/gate.mjs adds .<j> before .txt when that file exists).
  const errorFile = sealedPart ? join(where.sealed(), 'errors', `g8.${part}.a${attempt}.txt`) : null;
  const g = gate({ name: 'G8', session, part, out, sealed: sealedPart, runDir, errorFile, exit: false });
  let srv = null;
  let sess = null;
  let driver = null;
  try {
    if (dev) {
      // README 12: every --dev flag is refused while the guard is open; the development form runs no plant and takes
      // no time.
      if (guardState().open) throw new Error('g8: --dev is refused while the guard is open (README 12)');
      if (opts.firstRunOnly) throw new Error('g8: --first-run-only takes a time; the development form takes none');
      if (typeof opts.core !== 'string' || !coreRow(opts.core).pinned) throw new Error('g8: --dev takes --core, one of the four pinned cores');
    } else if (opts.core != null || opts.pins != null) {
      throw new Error('g8: --core and --pins go with --dev');
    }
    // README 12: the guard before any file is opened; a staked run while the guard is closed stops here.
    if (!dev) assertAllowed({ engines: planOf(part).map((p) => p.arm), recorded_time: true, pageEngine: part === 'F1', session });
    const data = opts.data ?? join(paths.S(), 'data');
    const seqs = dev ? [...DEV_SEQS] : [...STAKED_SEQS];
    const plan = dev ? devPlan(opts.core) : planOf(part);
    const seqFile = (s) => join(data, 'seq', `${s}.seq`);
    const seqBytes = new Map(seqs.map((s) => [s, readFile(seqFile(s))]));
    const coreFile = (c) => join(data, 'cores', `${c}.core`);
    const coreShas = new Map();
    const coreSha = (c) => {
      if (!coreShas.has(c)) coreShas.set(c, sha(readFile(coreFile(c))));
      return coreShas.get(c);
    };
    const cores = [...new Set(plan.flatMap((p) => p.cores))];
    const engineFile = (key) => {
      const row = ENGINE_KEYS.find((r) => r.key === key);
      return row.file.startsWith('$S/') ? join(paths.S(), row.file.slice(3)) : join(paths.repo(), row.file);
    };
    const arms = plan.map((p) => p.arm);
    const modules = arms.flatMap((a) => moduleKeys(a)).map((key) => ({ key, sha256: sha(readFile(engineFile(key))) }));
    // README 12: the guard before any core, graph or dense file is opened. The staked form records a time (the
    // first-run sweep) and, in F1, starts RATCHET's page engine; while the guard is closed it stops here.
    assertAllowed({ engines: dev ? [DEV_ARM] : arms, modules, cores: cores.map((c) => ({ name: c, sha256: coreSha(c), file: coreFile(c) })),
      seqs: seqs.map((s) => ({ name: s, sha256: sha(seqBytes.get(s)) })), timing: null, cold: false,
      recorded_time: !dev, pageEngine: !dev && arms.includes('KS'), ...(dev ? {} : { session }) });

    // The plant files and P8's sectors (written before the server starts; printed before G8 runs).
    let plantFiles = new Map();
    let extra = {};
    let p8 = [];
    if (!dev) {
      const onnx = await import('../onnx_gen.mjs');
      const ksw = await import('../ks_write.mjs');
      ({ files: plantFiles, extra } = writePlants({ plan, data, onnx, ksw }));
      p8 = p8Of(part, plantFiles);
    }

    // Routes: the committed lists in a staked run (README 6.2 routesFor, G8's plant files as extra routes); the
    // development form's own files.
    let routes;
    if (dev) {
      routes = { 'gw.wasm': ENGINE_KEYS.find((r) => r.key === 'gw.wasm').file, [`core/${opts.core}`]: rel(coreFile(opts.core)),
        ...Object.fromEntries(seqs.map((s) => [`seq/${s}`, rel(seqFile(s))])) };
    } else {
      driver = await import('../page/driver.mjs');
      const lists = readLists(opts.lists ?? join(paths.repo(), 'conformance', 'omega', 'gw_infer1_runs', 'lists'));
      routes = driver.routesFor(names, lists, extra);
    }
    driver = driver ?? await import('../page/driver.mjs');
    // README 6.1: F1's logs under $RUN/sealed/page/, F2's under $RUN/page/; the store is $RUN.
    const logDir = sealedPart ? join(where.sealed(), 'page') : join(where.root(), 'page');
    srv = await driver.startServer({ routes, store: where.root(), log: join(logDir, `${part}.a${attempt}.fetch.jsonl`),
      putlog: join(logDir, `${part}.a${attempt}.put.jsonl`) });
    sess = await driver.launch({ mode: 'persistent', profileDir: join(where.root(), 'profiles', `g8.${part}.a${attempt}`) });
    await driver.open(sess, `${srv.url}/page/host.html?s=${dev ? 'dev' : session}&p=${part}`);
    const cfg = await driver.call(sess, { op: 'config' });
    if (cfg.ok !== true) throw new Error(`g8: config: ${cfg.error}`);
    const placement = await driver.check(sess);
    const records = { runs: [], arms: [] };
    const runner = pageRunner({ driver, tab: sess, runDir: where.root(), seqs, seqLen: (s) => seqBytes.get(s).byteLength,
      coreSha, plantFiles, records });

    // The first-run sweep and the hour bound (README 7.8), printed by this program itself (README 3.7). No time is
    // taken while the guard is closed (README 3.3, 12): the development form has no sweep.
    let hour = { hour: { estimate_s: null, verdict: null }, first_run: null };
    if (!dev && timedRecord()) {
      const firstRuns = [];
      for (const p of plan) {
        for (const graph of p.graphs) {
          const r = await runner.timeFirst({ arm: p.arm, core: p.cores[0], graph });
          if (!r.ok) continue;
          firstRuns.push({ arm: p.arm, graph, what: `${p.arm} ${p.cores[0]} ${graph}`, seconds: r.seconds });
        }
      }
      const missing = plan.flatMap((p) => p.graphs.map((graph) => ({ arm: p.arm, graph })))
        .filter((x) => !firstRuns.some((f) => f.arm === x.arm && f.graph === x.graph));
      // An arm and graph whose first run the runtime refused adds no estimate: its every run is refused the same way.
      const est = hourEstimate([...firstRuns, ...missing.map((x) => ({ ...x, seconds: 0 }))], plan);
      const rep = hourReport({ part, firstRuns, estimate: est });
      for (const line of rep.printed) process.stdout.write(line + '\n');
      if (rep.sealed) writeJson(join(where.sealed(), 'hour', `${part}.json`), { session, attempt, ...rep.sealed });
      hour = rep.record;
      if (rep.stopped || opts.firstRunOnly) {
        writePart({ out, part, session, attempt, hour, status: rep.stopped ? 'stopped-hour' : 'complete', cfg, placement, records, sess });
        return rep.stopped ? 4 : 0;
      }
    } else if (opts.firstRunOnly) {
      throw new Error('g8: --first-run-only is refused while the guard is closed (README 12)');
    }

    // The refusal texts of a runtime: in F1 only under $RUN/sealed/ (README 8: the text of every error of a program
    // that touches a sealed line); in F2 kept in the gate's record beside the refusal.
    const refusedFile = join(where.sealed(), 'g8', `${part}.a${attempt}.refused.jsonl`);
    const refusalSink = sealedPart
      ? (f) => { mkdirSync(dirname(refusedFile), { recursive: true }); appendFileSync(refusedFile, JSON.stringify(f) + '\n'); }
      : null;
    const kernelOf = async (core) => kernelLogits({ runDir: where.root(), core, seqs, pins: dev ? (opts.pins ?? join(paths.S(), 'dev', 'pins')) : null });
    const res = await g8Flow({ g, part, runDir: where.root(), out, plan, seqs, kernelOf, runner, mode: dev ? 'dev' : 'gate', p8,
      pairwise: !dev && part === 'F2', unopt: !dev && part === 'F2', onebyteCore: dev ? opts.core : ONEBYTE_CORE, refusalSink });
    for (const u of res.unread) g.note(`G8 unread: ${u.cell} (${u.reason})`);
    g.set('unread', res.unread);
    g.set('refused', res.refusals.map((f) => (sealedPart ? { ...f, message: null } : f)));
    if (dev) {
      g.set('development', { core: opts.core, arm: DEV_ARM, seqs });
      // README 12: in the development form every distance printed is zero, or the run is a fault.
      for (const id of res.red) g.fault(`development run: ${id} is not zero`);
    }
    writePart({ out, part, session, attempt, hour, status: 'complete', cfg, placement, records, sess });
    return g.finish();
  } catch (e) {
    return g.error(e);
  } finally {
    if (sess != null) await driver.close(sess).catch(() => {});
    if (srv != null) await srv.stop().catch(() => {});
  }
}

// The part record $R/parts/<part>.a<k>.json (README 7.5), written by this program only. It holds no absolute clock
// (F1 holds KS: README 7.5, 3.6): the placement rows carry no process key.
function writePart({ out, part, session, attempt, hour, status, cfg, placement, records, sess }) {
  writeJson(paths.partFile(out, part, attempt, 'program'), {
    part, session, attempt, program: 'gates/g8.mjs',
    hour: hour.hour, first_run: hour.first_run, warmup_medians: null, status,
    regime: { node: process.version, chromium: sess.browser != null ? sess.browser.version() : null, crossOriginIsolated: cfg.crossOriginIsolated,
      tick_ms: cfg.tick_ms, placement: placement.rows.map((r) => ({ type: r.type, allowed: r.allowed, ok: r.ok })), server_cpus: '0,1' },
    cells: [], runs: records.runs, arms: records.arms });
}

export function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => { if (i + 1 >= argv.length) throw new Error(`${usage}\n(at ${a})`); return argv[++i]; };
    if (a === '--dev') o.dev = true;
    else if (a === '--first-run-only') o.firstRunOnly = true;
    else if (a === '--session' || a === '--attempt') {
      const v = val();
      if (!/^[1-9][0-9]*$/.test(v)) throw new Error(`${usage}\n(at ${a} ${v})`);
      o[a.slice(2)] = Number(v);
    } else if (a === '--part' || a === '--core') o[a.slice(2)] = val();
    else if (a === '--out') o.out = val();
    else if (a === '--data' || a === '--pins') o[a.slice(2)] = resolve(val());
    else throw new Error(`${usage}\n(at ${a})`);
  }
  // README conventions: the command line passes paths.run(session) as runDir and --out as out.
  if (!o.dev && o.session != null) o.runDir = paths.run(o.session);
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let o;
  try { o = parse(process.argv.slice(2)); } catch (e) { process.stderr.write(e.message + '\n'); process.exit(2); }
  process.exitCode = await main(o);
}
