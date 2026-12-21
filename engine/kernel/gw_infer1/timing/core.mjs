// timing/core.mjs (U): the block design, the pass variants, the timed window, the raw and side line objects
// (README 7.2, 7.3, 7.4, 3.6; stake section 7, "Within a session, per cell", "The labels in the raw timing files",
// "What ties a plant pass to its work"; stake section 8, G10). Universal: it imports only lib/names.mjs and
// lib/sha.mjs, no `node:` module, and reads no clock but `globalThis.performance.now()` (README 7.1).
// It takes no time itself: the hosts (timing/node.mjs, page/host.js) call timedPass, warmup and runBlock.

import { SEQS, cell as cellOf } from '../lib/names.mjs';
import { sha256hex } from '../lib/sha.mjs';

const KINDS = new Set(['cell', 'gate', 'cold']);
const STAKED_SEQS = ['T2', 'T5'];
// README 7.2 and 12: a development run passes two names among T1 to T4, which take T2's and T5's places.
const DEV_SEQS = new Set(['T1', 'T2', 'T3', 'T4']);

// README 7.3: the pass variants. `second` is the length of the second pass's sequence (null: one pass); every second
// pass writes at 256 * 1024 bytes, after the first pass's 256 steps.
const VARIANT_TABLE = Object.freeze({
  'pass': { steps: 256, second: null },
  'P2-doubled': { steps: 512, second: 256 },
  'P14': { steps: 358, second: 102 },
  'P10b': { steps: 264, second: 8 },
});
const UNIT = 256;              // stake section 7, "The unit": 256 bytes of one sequence
const STEP_BYTES = 1024;       // README 3.2: 256 f32 logits a step
const SECOND_OFFSET = UNIT * STEP_BYTES;
// README 7.2: warm-up passes of each instance.
export const WARMUP_PASSES = 3;

// variantSteps(variant) -> 256 | 512 | 358 | 264 (README 7.2, 7.3).
export function variantSteps(variant) {
  const v = VARIANT_TABLE[variant];
  if (!v) throw new Error(`timing/core: unknown variant ${JSON.stringify(variant)}`);
  return v.steps;
}

// The variant an instance runs when its block names none: the three plant instances of a GATE cell are named by their
// variant (README 2.5); every other instance runs `pass`.
function variantOf(inst) {
  return inst === 'P2-doubled' || inst === 'P14' || inst === 'P10b' ? inst : 'pass';
}

// The raw labels of an instance's warm-up passes (README 7.2): `nullA` for A, A2; `nullB` for B, B2 and, in a GATE
// cell, arm B2 for A3; `plant:<name>` arm P for each plant.
const WARMUP_LABEL = Object.freeze({
  'A': ['nullA', 'A'], 'A2': ['nullA', 'A2'], 'B': ['nullB', 'B'], 'B2': ['nullB', 'B2'], 'A3': ['nullB', 'B2'],
  'P2-doubled': ['plant:P2-doubled', 'P'], 'P14': ['plant:P14', 'P'], 'P10b': ['plant:P10b', 'P'],
});

// README 7.2 block types. `order` is the instances by position, `labels` the raw arms by position.
const CELL_BLOCKS = Object.freeze({
  R: { pair: 'real', order: ['A', 'B', 'B', 'A'], labels: ['A', 'B', 'B', 'A'] },
  R2: { pair: 'real', order: ['B', 'A', 'A', 'B'], labels: ['B', 'A', 'A', 'B'] },   // session 2's real block
  NA: { pair: 'nullA', order: ['A', 'A2', 'A2', 'A'], labels: ['A', 'A2', 'A2', 'A'] },
  NB: { pair: 'nullB', order: ['B', 'B2', 'B2', 'B'], labels: ['B', 'B2', 'B2', 'B'] },
});
const GATE_BLOCKS = Object.freeze({
  NA: { pair: 'nullA', order: ['A', 'A2', 'A2', 'A'], labels: ['A', 'A2', 'A2', 'A'] },
  // stake section 7, "The labels": the null block A A'' A'' A is pair nullB, arm B the passes of A, arm B2 those of A''
  NB: { pair: 'nullB', order: ['A', 'A3', 'A3', 'A'], labels: ['B', 'B2', 'B2', 'B'] },
  P2: { pair: 'plant:P2-doubled', order: ['A', 'P2-doubled', 'P2-doubled', 'A'], labels: ['A', 'P', 'P', 'A'] },
  P14: { pair: 'plant:P14', order: ['A', 'P14', 'P14', 'A'], labels: ['A', 'P', 'P', 'A'] },
  P10b: { pair: 'plant:P10b', order: ['A', 'P10b', 'P10b', 'A'], labels: ['A', 'P', 'P', 'A'] },
});
const CELL_ROTATION = ['R', 'NA', 'NB'];
const GATE_ROTATION = ['NA', 'NB', 'P2', 'P14', 'P10b'];
const ROUNDS = 6;

// schedule({kind, session, seqs = null}) -> [{round, block, pair, order, labels, seq, type, variants}]
// (README 7.2). Six rounds; round r runs the rotation (r - 1) mod n of the block types (n = 3 for cells and cold
// trials, 5 for GATE cells); blocks are numbered from 1 in order of running. Block b runs on T2 when b is odd and T5
// when even, session 3 the other way (stake section 7: "session 3: T5 and T2"); `seqs`, in a development run, gives
// the two names that take T2's and T5's places. Session 2's reversal (B A A B) applies to real blocks only. A cold
// trial reads T2's first byte, so every cold block's `seq` is T2's place (README 14, item 8). `type` names the block
// type and `variants` is the variant of each position of `order` (`null` for cold trials, which run no pass).
export function schedule({ kind, session, seqs = null }) {
  if (!KINDS.has(kind)) throw new Error(`timing/core: schedule kind ${JSON.stringify(kind)}`);
  if (session !== 1 && session !== 2 && session !== 3) throw new Error(`timing/core: session ${session}`);
  let places = STAKED_SEQS;
  if (seqs != null) {
    if (!Array.isArray(seqs) || seqs.length !== 2 || seqs[0] === seqs[1] || !seqs.every((s) => DEV_SEQS.has(s))) {
      throw new Error('timing/core: development seqs are two distinct names among T1 to T4 (README 7.2, 12)');
    }
    places = seqs;
  }
  const gate = kind === 'gate';
  const rotation = gate ? GATE_ROTATION : CELL_ROTATION;
  const table = gate ? GATE_BLOCKS : CELL_BLOCKS;
  const out = [];
  let block = 0;
  for (let round = 1; round <= ROUNDS; round++) {
    const shift = (round - 1) % rotation.length;
    for (let i = 0; i < rotation.length; i++) {
      const type = rotation[(i + shift) % rotation.length];
      block++;
      const t = type === 'R' && session === 2 ? table.R2 : table[type];
      const odd = block % 2 === 1;
      const first = session === 3 ? !odd : odd;
      const seq = kind === 'cold' ? places[0] : (first ? places[0] : places[1]);
      out.push({
        round, block, pair: t.pair, order: [...t.order], labels: [...t.labels], seq, type,
        variants: kind === 'cold' ? null : t.order.map(variantOf),
      });
    }
  }
  return out;
}

// warmupPlan(names) -> [{inst, pass, pair, arm}]: the warm-up of README 7.2, `WARMUP_PASSES` passes of each instance,
// round robin in the order given (A, A2, B, B2 for cells; A, A2, A3, P2-doubled, P14, P10b for GATE cells).
export function warmupPlan(names) {
  if (!Array.isArray(names) || names.length === 0) throw new Error('timing/core: warm-up needs instance names');
  for (const n of names) if (!WARMUP_LABEL[n]) throw new Error(`timing/core: no warm-up label for instance ${JSON.stringify(n)}`);
  if (new Set(names).size !== names.length) throw new Error('timing/core: an instance is named twice in the warm-up');
  const plan = [];
  for (let k = 1; k <= WARMUP_PASSES; k++) {
    for (const inst of names) plan.push({ inst, pass: k, pair: WARMUP_LABEL[inst][0], arm: WARMUP_LABEL[inst][1] });
  }
  return plan;
}

const thenable = (x) => x != null && typeof x.then === 'function';

// timedPass(inst, variant, seqBytes, out) -> {ms, t_start, steps, written} (README 7.3, 7.4).
// Outside the window, before t0: the checks, the second sequence's view and the option objects. Inside: the reset,
// every step and the copy of every step's logits into `out` (the adapter's `pass`), for P2-doubled, P14 and P10b
// both passes. A pass's return is awaited only when it is a thenable, so a synchronous adapter's window holds no
// microtask turn (README 7.4, "the await rule"). After t1, outside: `inst.release()` where the adapter has one.
// `out` is the caller's buffer of at least variantSteps(variant) * 1024 bytes (README 4).
export async function timedPass(inst, variant, seqBytes, out) {
  const v = VARIANT_TABLE[variant];
  if (!v) throw new Error(`timing/core: unknown variant ${JSON.stringify(variant)}`);
  if (inst == null || typeof inst.pass !== 'function') throw new Error('timing/core: the instance has no pass()');
  if (!(seqBytes instanceof Uint8Array) || seqBytes.length !== UNIT) {
    throw new Error('timing/core: a timed pass runs 256 bytes of one sequence (stake section 7, "The unit")');
  }
  if (!(out instanceof Uint8Array) || out.length < v.steps * STEP_BYTES) {
    throw new Error(`timing/core: out holds fewer than ${v.steps} steps of logits`);
  }
  const perf = globalThis.performance;
  const opts1 = { out, offset: 0 };
  const second = v.second == null ? null : seqBytes.subarray(0, v.second);
  const opts2 = { out, offset: SECOND_OFFSET };
  let r2 = null;

  const t0 = perf.now();
  let r1 = inst.pass(seqBytes, opts1);
  if (thenable(r1)) r1 = await r1;
  if (second !== null) {
    r2 = inst.pass(second, opts2);
    if (thenable(r2)) r2 = await r2;
  }
  const t1 = perf.now();

  if (typeof inst.release === 'function') {
    const rel = inst.release();
    if (thenable(rel)) await rel;
  }
  const count = (k) => {
    const a = r1 != null && Number.isInteger(r1[k]) ? r1[k] : null;
    if (second === null) return a;
    const b = r2 != null && Number.isInteger(r2[k]) ? r2[k] : null;
    return a === null || b === null ? null : a + b;
  };
  return { ms: t1 - t0, t_start: t0, steps: count('steps'), written: count('written') };
}

// Instances as an ordered list of [name, adapter instance]: a Map, an array of pairs, or a plain object (insertion
// order).
function entries(insts) {
  if (insts instanceof Map) return [...insts.entries()];
  if (Array.isArray(insts)) return insts.map((e) => (Array.isArray(e) ? e : [e.name, e.inst]));
  if (insts && typeof insts === 'object') return Object.entries(insts);
  throw new Error('timing/core: instances are a Map, an array of [name, inst] or an object');
}

// One buffer per instance and variant, sized by variantSteps, made outside every window and reused.
const outs = new WeakMap();
function outFor(inst, variant) {
  const need = variantSteps(variant) * STEP_BYTES;
  let o = outs.get(inst);
  if (!o || o.length < need) { o = new Uint8Array(need); outs.set(inst, o); }
  return o;
}

// One pass with its hooks (README 7.4): `out` zeroed, then hooks.before(rec), outside the window; timedPass; then
// hooks.after(rec, out), outside. A hook's return (an object, or a thenable of one, awaited only when it is one) is
// merged into the pass record. `out` is zeroed before every pass so that an arm that writes nothing on a pass shows
// the zeros, never the previous pass's logits (stake section 7, "What ties a time to its work": a memoising arm fails
// the check).
async function onePass(rec, inst, seqBytes, hooks) {
  const out = outFor(inst, rec.variant);
  out.fill(0);
  if (hooks && typeof hooks.before === 'function') {
    let b = hooks.before(rec);
    if (thenable(b)) b = await b;
    if (b != null) Object.assign(rec, b);
  }
  Object.assign(rec, await timedPass(inst, rec.variant, seqBytes, out));
  if (hooks && typeof hooks.after === 'function') {
    let a = hooks.after(rec, out);
    if (thenable(a)) a = await a;
    if (a != null) Object.assign(rec, a);
  }
  return rec;
}

// warmup(insts, seqBytes, hooks) -> passes (README 7.2): WARMUP_PASSES passes of each instance, round robin in the
// order of `insts`, on the first block's sequence; each record {inst, variant, pair, arm, round: 0, block: 0, pass:
// 1..3, warmup: true, ms, t_start, steps, written, ...the hooks' fields}. Round 0 with block 0 marks a warm-up pass
// (README 3.6 gives warm-up lines block 0 and names no round for them).
export async function warmup(insts, seqBytes, hooks) {
  const list = entries(insts);
  const byName = new Map(list);
  const passes = [];
  for (const p of warmupPlan(list.map(([n]) => n))) {
    const rec = { inst: p.inst, variant: variantOf(p.inst), pair: p.pair, arm: p.arm, round: 0, block: 0, pass: p.pass,
      warmup: true };
    passes.push(await onePass(rec, byName.get(p.inst), seqBytes, hooks));
  }
  return passes;
}

// runBlock(spec, insts, seqs, hooks) -> passes (README 7.2). `spec` is one entry of schedule() (and, in the page's
// `block` command, its fields: `order`, `labels`, `variants`, `seq`, `pair`, `block`); `variants` is either aligned
// with `order` or an object keyed by instance name, and an instance it does not name runs variantOf(name). `insts`
// maps instance names to adapter instances; `seqs` maps sequence names to their bytes. Each record: {inst, variant,
// pair, arm, round, block, pass: 1..4, warmup: false, seq, ms, t_start, steps, written, ...the hooks' fields}.
export async function runBlock(spec, insts, seqs, hooks) {
  if (!spec || !Array.isArray(spec.order) || !Array.isArray(spec.labels) || spec.order.length !== spec.labels.length) {
    throw new Error('timing/core: a block needs order and labels of one length');
  }
  const byName = new Map(entries(insts));
  const seqBytes = seqs instanceof Map ? seqs.get(spec.seq) : seqs?.[spec.seq];
  if (!(seqBytes instanceof Uint8Array)) throw new Error(`timing/core: no bytes for sequence ${JSON.stringify(spec.seq)}`);
  const variantAt = (i, name) => {
    const v = spec.variants;
    if (Array.isArray(v)) return v[i];
    if (v && typeof v === 'object' && v[name] != null) return v[name];
    return variantOf(name);
  };
  const passes = [];
  for (let i = 0; i < spec.order.length; i++) {
    const name = spec.order[i];
    const inst = byName.get(name);
    if (!inst) throw new Error(`timing/core: no instance ${JSON.stringify(name)} for block ${spec.block}`);
    const rec = { inst: name, variant: variantAt(i, name), pair: spec.pair, arm: spec.labels[i],
      round: spec.round ?? null, block: spec.block, pass: i + 1, warmup: false, seq: spec.seq };
    passes.push(await onePass(rec, inst, seqBytes, hooks));
  }
  return passes;
}

// digestOut(out, written) -> Promise<hex>: the sha256 of the logits a pass wrote, `out`'s first written * 1024 bytes
// (README 6.4: the page digests each pass's out after t1; README 7.6 holds it to the tie).
export function digestOut(out, written) {
  if (!Number.isInteger(written) || written < 0 || written * STEP_BYTES > out.length) {
    throw new Error('timing/core: written is not a step count within out');
  }
  return sha256hex(out.subarray(0, written * STEP_BYTES));
}

// ----- The raw and side line objects (README 3.6; the sheet's section 9 for the raw line) -----

// The sheet's nine keys of a raw line, in this order and nothing else.
export const RAW_KEYS = Object.freeze(['session', 'cell', 'pair', 'arm', 'block', 'pass', 'warmup', 'ms', 'digest_ok']);
// The side line's keys in README 3.6's order.
export const SIDE_KEYS = Object.freeze(['session', 'cell', 'pair', 'arm', 'block', 'pass', 'inst', 'arm_id', 'core',
  'regime', 'seq', 'round', 'steps', 'logits_sha256', 'tie', 'tie_distance', 'digest_ok', 'host', 'processor',
  'processor_source', 'steal_before', 'steal_after', 'threads', 'simd', 'pages', 'info_source', 'cpu_user_us',
  'cpu_system_us', 't_start', 'trial', 'keys', 'placement_ok']);
export const LINE_KEY = Object.freeze(['session', 'cell', 'pair', 'arm', 'block', 'pass']);

// The arms of each pair (stake section 7, "The labels"; the sheet's section 9).
const PAIR_ARMS = Object.freeze({ real: ['A', 'B'], nullA: ['A', 'A2'], nullB: ['B', 'B2'] });
const pairArms = (pair) => (typeof pair === 'string' && /^plant:[^,=]+$/.test(pair) ? ['P', 'A'] : PAIR_ARMS[pair]);
const INSTS = new Set(['A', 'A2', 'A3', 'B', 'B2', 'P2-doubled', 'P14', 'P10b']);
// README 3.6's arm ids, and NEUTRAL, the neutral module of the development runs (README 12, row D1).
const ARM_IDS = new Set(['K-S', 'R-W', 'K-S/C', 'R-W/C', 'KS', 'ORT', 'RT', 'NEUTRAL']);
const REGIMES = new Set(['pass', 'window', 'score', 'step', 'cold']);
const TIES = new Set(['E', 'E-plant', 'TRUE-bits', 'TRUE-distance', 'E-step0', 'TRUE-onebyte']);
const HOSTS = new Set(['node', 'chromium']);
const PROC_SOURCES = new Set(['self-after-pass', 'renderer-at-block-start', 'renderer-at-trial-start']);
const SEQ_NAMES = new Set(SEQS.map((s) => s.name));
const HEX = /^[0-9a-f]{64}$/;

// A line's error names the key and never quotes a value: a sealed line's `ms` reaches no message (README 8, "Errors").
const bad = (kind, key) => { throw new Error(`timing/core: ${kind} line: ${key} is not as README 3.6 has it`); };
const isInt = (x) => Number.isInteger(x);
const intOrNull = (x) => x === null || Number.isInteger(x);
const numOrNull = (x) => x === null || (typeof x === 'number' && Number.isFinite(x));

function checkKey(kind, o) {
  if (o.session !== 1 && o.session !== 2 && o.session !== 3) bad(kind, 'session');
  if (typeof o.cell !== 'string') bad(kind, 'cell');
  cellOf(o.cell);
  const arms = pairArms(o.pair);
  if (!arms) bad(kind, 'pair');
  if (!arms.includes(o.arm)) bad(kind, 'arm');
  if (!isInt(o.block) || o.block < 0) bad(kind, 'block');
  if (!isInt(o.pass) || o.pass < 1) bad(kind, 'pass');
}

const ordered = (kind, keys, o) => {
  if (o == null || typeof o !== 'object') throw new Error(`timing/core: a ${kind} line is an object`);
  for (const k of Object.keys(o)) if (!keys.includes(k)) bad(kind, `extra key ${k}`);
  const r = {};
  for (const k of keys) {
    if (!(k in o)) bad(kind, `missing key ${k}`);
    r[k] = o[k];
  }
  return r;
};

// rawLine(o) -> the raw line object, exactly the nine keys in the sheet's order (README 3.6). A warm-up line carries
// block 0 and a timed line a block from 1 (README 7.2).
export function rawLine(o) {
  const r = ordered('raw', RAW_KEYS, o);
  checkKey('raw', r);
  if (typeof r.warmup !== 'boolean') bad('raw', 'warmup');
  if ((r.block === 0) !== r.warmup) bad('raw', 'block');
  if (typeof r.ms !== 'number' || !Number.isFinite(r.ms)) bad('raw', 'ms');
  if (typeof r.digest_ok !== 'boolean') bad('raw', 'digest_ok');
  return r;
}

// sideLine(o) -> the side line object, README 3.6's keys in its order, every key present (null where the README
// allows it).
export function sideLine(o) {
  const r = ordered('side', SIDE_KEYS, o);
  checkKey('side', r);
  if (!INSTS.has(r.inst)) bad('side', 'inst');
  if (!ARM_IDS.has(r.arm_id)) bad('side', 'arm_id');
  if (typeof r.core !== 'string') bad('side', 'core');
  if (!REGIMES.has(r.regime)) bad('side', 'regime');
  if (!SEQ_NAMES.has(r.seq)) bad('side', 'seq');
  if (!isInt(r.round) || r.round < 0 || r.round > ROUNDS) bad('side', 'round');
  if (!intOrNull(r.steps)) bad('side', 'steps');
  if (r.logits_sha256 !== null && !HEX.test(r.logits_sha256)) bad('side', 'logits_sha256');
  if (r.tie !== null && !TIES.has(r.tie)) bad('side', 'tie');
  if (!numOrNull(r.tie_distance)) bad('side', 'tie_distance');
  if (typeof r.digest_ok !== 'boolean') bad('side', 'digest_ok');
  if (!HOSTS.has(r.host)) bad('side', 'host');
  if (!intOrNull(r.processor)) bad('side', 'processor');
  if (r.processor_source !== null && !PROC_SOURCES.has(r.processor_source)) bad('side', 'processor_source');
  if (!intOrNull(r.steal_before)) bad('side', 'steal_before');
  if (!intOrNull(r.steal_after)) bad('side', 'steal_after');
  if (!intOrNull(r.cpu_user_us)) bad('side', 'cpu_user_us');
  if (!intOrNull(r.cpu_system_us)) bad('side', 'cpu_system_us');
  if (!numOrNull(r.t_start)) bad('side', 't_start');
  if (r.trial !== null && typeof r.trial !== 'string') bad('side', 'trial');
  if (r.keys !== null && (typeof r.keys !== 'object' || !Array.isArray(r.keys.browser) || !Array.isArray(r.keys.renderers))) {
    bad('side', 'keys');
  }
  if (typeof r.placement_ok !== 'boolean') bad('side', 'placement_ok');
  return r;
}

// sameKey(raw, side) -> bool: the side line is keyed by the raw line's (session, cell, pair, arm, block, pass).
export function sameKey(raw, side) {
  return LINE_KEY.every((k) => raw[k] === side[k]);
}
