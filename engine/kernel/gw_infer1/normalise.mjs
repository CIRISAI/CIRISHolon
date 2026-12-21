// normalise.mjs: the refusal reading per producer and the normalised files (README 3.4; stake section 6, "What is
// compared on a refusing run"; SPEC_GOLDWORM GW5's per-producer reading). Node only (it reads and writes files).
//
// A producer's refusal step is read in each segment between resets: K-S, K-J, H-R, K-S/C and K-J/C (refusalBy 'why')
// the step refused with why 5, from the record's `refused` and `why`; R-N, R-W and R-W/C (refusalBy 'nonfinite') the
// first step whose logits hold a value with exponent field 0xFF, by the test on the logits file; B-JS (refusalBy
// 'record') the first index of the segment in its own `.json`'s `refused`. The normalised file holds, in step order,
// the logits of every written step of each segment before its refusal step (all of the segment when it has none).
//
// Exports (README 3.4 names the files and the JSON, no function; these are the names other packages call):
//   normalise({producer, record, logits, own?, session?}) -> Promise<{json, bytes}>    pure: no file is read or written
//   normaliseFiles({prefix, producer, session?}) -> Promise<json>   reads <prefix>.json (B-JS: <prefix>.bjs.json, the
//       wrapper, and <prefix>.json, its own) and <prefix>.logits; writes <prefix>.norm.logits and <prefix>.norm.json
//   normaliseRun({runDir, producer, core, seq, session?}) -> Promise<json>   the same on $RUN/eq/<dir>/<CORE>/<SEQ>
//   recordToStep(map, r) -> int   a normalised file's record number to its sequence step (README 3.4, stake section 5)
//   refusalText(segments) -> 'seg0:131,seg1:-'   the refusal column of README 3.5's tables
//   nonFiniteBits(u32) -> bool   the exponent-field test (stake section 6)

import { readFileSync, writeFileSync } from 'node:fs';

import { core as coreRow, producer as producerRow, seq as seqRow } from './lib/names.mjs';
import { sha256hex } from './lib/sha.mjs';
import { at } from './lib/paths.mjs';

const STEP_BYTES = 1024;   // README 3.2: 256 f32 logits a step
const LOGITS = 256;

if (new Uint8Array(new Uint32Array([1]).buffer)[0] !== 1) throw new Error('normalise: the host is not little-endian');

// Stake section 6: a logit is non-finite when its exponent field is 0xFF (an infinity or a NaN of either sign).
export const nonFiniteBits = (u) => ((u >>> 23) & 0xff) === 0xff;

// A Uint32Array over the bytes, a view when aligned, else a copy (little-endian host, checked above).
function words(bytes) {
  if (bytes.byteOffset % 4 === 0) return new Uint32Array(bytes.buffer, bytes.byteOffset, bytes.length >>> 2);
  return new Uint32Array(Uint8Array.from(bytes).buffer);
}

function stepHasNonFinite(w, r) {
  const o = r * LOGITS;
  for (let i = 0; i < LOGITS; i++) if (nonFiniteBits(w[o + i])) return true;
  return false;
}

// A refused list as the records carry it (README 3.3: sequence steps, ascending). A list that is not one is an error
// of the run, not an anomaly: the record cannot then be mapped onto its logits file.
function refusedList(x, steps, what) {
  if (!Array.isArray(x)) throw new Error(`normalise: ${what} refused is not a list`);
  for (let i = 0; i < x.length; i++) {
    const t = x[i];
    if (!Number.isInteger(t) || t < 0 || t >= steps) throw new Error(`normalise: ${what} refused holds ${JSON.stringify(t)}, not a step of the sequence`);
    if (i > 0 && t <= x[i - 1]) throw new Error(`normalise: ${what} refused is not strictly ascending`);
  }
  return x;
}

const sameList = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]);

// normalise(...) -> {json, bytes}. `producer` is a producer id of README 2.3; `record` the producer record of README 3.3
// (for B-JS the wrapper `<prefix>.bjs.json`); `own` B-JS's own `.json` (sheet section 7), whose `refused` is read for
// B-JS (stake section 6: "for B-JS, the refused list of its .json"); `logits` the bytes of `<prefix>.logits`;
// `session` the session written into the normalised JSON (default: the record's, which gwrun leaves null).
export async function normalise({ producer, record, logits, own = null, session }) {
  const p = producerRow(producer);
  if (record == null || typeof record !== 'object') throw new Error('normalise: no record');
  if (record.producer != null && record.producer !== p.id) {
    throw new Error(`normalise: the record is ${record.producer}'s, not ${p.id}'s`);
  }
  if (!(logits instanceof Uint8Array)) throw new Error('normalise: logits are not bytes');
  coreRow(record.core);
  const sq = seqRow(record.seq);
  const steps = sq.steps;
  const reset = sq.reset;
  // The segments come from the sequence table (README 2.2); a record that names other steps or another reset is an
  // error of the run (stake section 5: every index is a step index of the sequence).
  if (record.steps !== undefined && record.steps !== steps) {
    throw new Error(`normalise: the record has ${record.steps} steps, sequence ${sq.name} has ${steps}`);
  }
  if (record.reset_step !== undefined && (record.reset_step ?? null) !== reset) {
    throw new Error(`normalise: the record's reset step is ${record.reset_step}, sequence ${sq.name}'s is ${reset}`);
  }
  if (logits.length % STEP_BYTES !== 0) throw new Error('normalise: the logits file is not a whole number of steps');
  const bounds = reset == null ? [[0, steps]] : [[0, reset], [reset, steps]];
  const anomalies = [];
  const w = words(logits);

  // recIndex[t]: the record index of step t's logits in the file, or -1 when the producer wrote none for it.
  const recIndex = new Int32Array(steps).fill(-1);
  const segments = [];
  const keep = [];

  if (p.refusalBy === 'nonfinite') {
    // README 3.2: R-N, R-W and R-W/C write every step; non-finite values stay in the file.
    if (logits.length !== steps * STEP_BYTES) {
      throw new Error(`normalise: ${p.id} wrote ${logits.length / STEP_BYTES} steps; it writes every step (${steps})`);
    }
    if (record.written !== undefined && record.written !== steps) anomalies.push(`written ${record.written}, the file holds ${steps} steps`);
    if (Array.isArray(record.refused) && record.refused.length > 0) anomalies.push(`${p.id} lists refused steps; it does not refuse (README 3.3)`);
    for (let t = 0; t < steps; t++) recIndex[t] = t;
    for (const [s, e] of bounds) {
      let refusal = null;
      for (let t = s; t < e && refusal === null; t++) if (stepHasNonFinite(w, t)) refusal = t;
      segments.push({ start: s, end: e, refusal });
      for (let t = s; t < (refusal ?? e); t++) keep.push(t);
    }
  } else {
    const refused = p.refusalBy === 'record'
      ? refusedList(own?.refused, steps, `${p.id}'s own .json`)
      : refusedList(record.refused, steps, `${p.id}'s record`);
    if (p.refusalBy === 'record' && record.refused !== undefined && !sameList(record.refused, refused)) {
      anomalies.push("the wrapper record's refused differs from B-JS's own .json");
    }
    const refusedSet = new Set(refused);
    let r = 0;
    for (let t = 0; t < steps; t++) if (!refusedSet.has(t)) recIndex[t] = r++;
    if (logits.length !== r * STEP_BYTES) {
      throw new Error(`normalise: the logits file holds ${logits.length / STEP_BYTES} steps; the refused list leaves ${r}`);
    }
    if (record.written !== undefined && record.written !== r) anomalies.push(`written ${record.written}, the refused list leaves ${r}`);
    const firstRefused = (p.refusalBy === 'record' ? own : record).first_refused;
    if (firstRefused !== undefined && (firstRefused ?? null) !== (refused[0] ?? null)) {
      anomalies.push(`first_refused ${firstRefused}, the refused list starts at ${refused[0] ?? null}`);
    }
    let why = null;
    if (p.refusalBy === 'why') {
      why = record.why;
      if (why == null || typeof why !== 'object') {
        anomalies.push(`${p.id}'s record has no why codes`);
        why = {};
      }
      for (const k of Object.keys(why)) {
        if (!refusedSet.has(Number(k)) || String(Number(k)) !== k) anomalies.push(`why names step ${k}, which is not refused`);
      }
    }
    const whyOf = (t) => (why && Object.hasOwn(why, String(t)) ? why[String(t)] : null);
    for (const [s, e] of bounds) {
      const inSeg = refused.filter((t) => t >= s && t < e);
      let refusal;
      if (p.refusalBy === 'why') {
        // Stake section 6: the step whose gw_step returns 0 with gw_why 5. Any other refusal before it is an
        // anomaly (README 3.4), and after it the poisoned state refuses with why 4 until the reset.
        refusal = inSeg.find((t) => whyOf(t) === 5) ?? null;
        for (const t of inSeg) {
          const c = whyOf(t);
          if (refusal === null || t < refusal) anomalies.push(`step ${t}: refused with why ${c}, not after a why 5 in its segment`);
          else if (t > refusal && c !== 4) anomalies.push(`step ${t}: refused with why ${c} after the why 5 at step ${refusal} (4 expected)`);
        }
      } else {
        refusal = inSeg[0] ?? null;
      }
      segments.push({ start: s, end: e, refusal });
      if (refusal !== null) {
        for (let t = refusal + 1; t < e; t++) {
          if (recIndex[t] >= 0) anomalies.push(`step ${t}: written after the refusal step ${refusal} of its segment`);
        }
      }
      for (let t = s; t < (refusal ?? e); t++) if (recIndex[t] >= 0) keep.push(t);
    }
  }

  const bytes = new Uint8Array(keep.length * STEP_BYTES);
  const map = [];
  keep.forEach((t, i) => {
    const o = recIndex[t] * STEP_BYTES;
    bytes.set(logits.subarray(o, o + STEP_BYTES), i * STEP_BYTES);
    const last = map[map.length - 1];
    // `map` runs are maximal: a run continues while both the record index and the sequence step go up by one.
    if (last && last[1] + last[2] === t) last[2]++;
    else map.push([i, t, 1]);
  });
  const json = {
    producer: p.id, core: record.core, seq: record.seq, session: session !== undefined ? session : (record.session ?? null),
    segments, norm_steps: keep.length, norm_sha256: await sha256hex(bytes), norm_bytes: bytes.length, map, anomalies,
  };
  return { json, bytes };
}

// normaliseFiles({prefix, producer, session}) -> json; writes <prefix>.norm.logits and <prefix>.norm.json.
export async function normaliseFiles({ prefix, producer, session }) {
  const p = producerRow(producer);
  const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
  // README 3.3: B-JS's own .json is kept as written beside the wrapper record <prefix>.bjs.json.
  const record = readJson(p.refusalBy === 'record' ? `${prefix}.bjs.json` : `${prefix}.json`);
  const own = p.refusalBy === 'record' ? readJson(`${prefix}.json`) : null;
  const logits = readFileSync(`${prefix}.logits`);
  const { json, bytes } = await normalise({ producer: p.id, record, own, logits, session });
  writeFileSync(`${prefix}.norm.logits`, bytes);
  writeFileSync(`${prefix}.norm.json`, JSON.stringify(json) + '\n');
  return json;
}

// normaliseRun({runDir, producer, core, seq, session}) -> json, on $RUN/eq/<PRODUCER_DIR>/<CORE>/<SEQ> (README 11,
// paths.at's eqFile).
export function normaliseRun({ runDir, producer, core, seq, session }) {
  const p = producerRow(producer);
  const prefix = at(runDir).eqFile(p.dir, core, seq, 'logits').replace(/\.logits$/, '');
  return normaliseFiles({ prefix, producer: p.id, session });
}

// recordToStep(map, r) -> the sequence step of record r of a normalised file (README 3.4: cmp.mjs's record numbers
// are mapped back to sequence steps through `map`).
export function recordToStep(map, r) {
  if (!Number.isInteger(r) || r < 0) throw new Error(`normalise: record ${r} is not a record number`);
  for (const [i, t, n] of map) if (r >= i && r < i + n) return t + (r - i);
  throw new Error(`normalise: record ${r} lies outside the normalised file`);
}

// refusalText(segments) -> 'seg0:131,seg1:-' (README 3.5, `refusal_x`).
export function refusalText(segments) {
  return segments.map((s, i) => `seg${i}:${s.refusal === null ? '-' : s.refusal}`).join(',');
}
