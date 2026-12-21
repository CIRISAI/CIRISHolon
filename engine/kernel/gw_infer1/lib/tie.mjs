// lib/tie.mjs: the expected record of every pass and its digest_ok (README 2.7, 7.6; stake section 7, "What ties a
// time to its work" and "What ties a plant pass to its work"; stake section 6, rule 7, "The tie of a one-step
// trial"). Node only: digest_ok is decided in Node, never in the page (README 6.4).
//
// The tie reference E(core, seq) is this session's K-S Node normalised equality file
// $RUN/eq/K-S/<core>/<seq>.norm.logits, with norm_sha256 and norm_steps from its .norm.json (README 7.6; section 14,
// item 16). In a development run `dev: {dir}` makes E the pin file <dir>/<core>/<seq>.logits (README 7.6, 12), and
// every `dev:` option is refused while the guard is open (README 12).

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, isAbsolute, join, normalize } from 'node:path';
import { ARMS } from './names.mjs';
import { at, rel, run, S } from './paths.mjs';
import { state } from './guard.mjs';

const STEP_BYTES = 1024;
const UNIT = 256;
const BIT_ARMS = new Set(['K-S', 'R-W', 'K-S/C', 'R-W/C']);
const TOL_ARMS = new Set(['KS', 'ORT', 'RT']);
const GATE_ARMS = new Set(['K-S', 'K-S/C']);   // the GATE cells' arms, which run the plant variants (README 2.6)
// stake section 7, "What ties a plant pass to its work": steps of E appended after E's 256.
const PLANT_TAIL = Object.freeze({ 'P2-doubled': UNIT, 'P14': 102, 'P10b': 8 });
const COLD_CORE = 'S32Z';
const COLD_SEQ = 'T2';
// README 7.6 and 12: the cold tie of a development run uses S32's pin file on T2.
const DEV_COLD_CORE = 'S32';

const sha = (b) => createHash('sha256').update(b).digest('hex');

// g8Graph(arm, regime) -> the <graph> directory of $RUN/g8/<ARM>/<CORE>/<graph>/tie.json (README 9.9): the batch graph
// for `score`, the with-past graph for `step`. KS runs no graph; its directory is its regime's name, `window` (README
// 9.9 names a <graph> for every TRUE run and none for KS's forward).
export function g8Graph(arm, regime) {
  if ((arm === 'ORT' || arm === 'RT') && regime === 'score') return 'batch';
  if ((arm === 'ORT' || arm === 'RT') && regime === 'step') return 'past';
  if (arm === 'KS' && regime === 'window') return 'window';
  throw new Error(`tie: no G8 graph for arm ${arm} in regime ${regime}`);
}

function devDir(dev) {
  if (dev == null) return null;
  if (typeof dev !== 'object' || typeof dev.dir !== 'string' || !isAbsolute(dev.dir)) {
    throw new Error('tie: dev is {dir} with an absolute directory');
  }
  // README 12: every dev: option is refused while the guard is open.
  if (state().open) throw new Error('tie: a dev: option is refused while the guard is open (README 12)');
  return normalize(dev.dir);
}

const runDirOf = (session, runDir) => {
  if (!Number.isInteger(session) || session < 1) throw new Error(`tie: session ${session}`);
  return runDir == null ? run(session) : runDir;
};

// E's bytes and step count: the pin file in a development run, else the normalised file held to its .norm.json.
function readE({ session, runDir, core, seq, dir }) {
  if (dir != null) {
    const file = join(dir, core, `${seq}.logits`);
    const bytes = readFileSync(file);
    if (bytes.length % STEP_BYTES !== 0) throw new Error(`tie: ${rel(file)} is not whole steps`);
    return { bytes, steps: bytes.length / STEP_BYTES, file };
  }
  const where = at(runDirOf(session, runDir));
  const file = where.eqFile('K-S', core, seq, 'norm.logits');
  const meta = JSON.parse(readFileSync(where.eqFile('K-S', core, seq, 'norm.json'), 'utf8'));
  const bytes = readFileSync(file);
  if (sha(bytes) !== meta.norm_sha256 || bytes.length !== meta.norm_steps * STEP_BYTES) {
    throw new Error(`tie: ${rel(file)} does not equal its .norm.json`);
  }
  return { bytes, steps: meta.norm_steps, file };
}

const record = (kind, steps, sha256, trueFile = null, t1 = null) => ({ kind, steps, sha256, trueFile, t1 });

// A path a G8 record names: `$S/...`, absolute, or relative to the record's own directory.
function resolveFrom(p, base) {
  if (typeof p !== 'string' || p === '') throw new Error('tie: a G8 record names no logits file');
  if (p.startsWith('$S/')) return join(S(), p.slice(3));
  if (isAbsolute(p)) return normalize(p);
  return join(base, p);
}

// expected({session, core, seq, variant, arm, regime, dev?, runDir?}) -> Promise<{kind, steps, sha256, trueFile, t1}>
// (README 2.7, 7.6). `kind` is the side line's `tie`. Bit-class `pass`: E's steps and digest; P2-doubled, P14, P10b:
// the record built from E alone, E || E[steps 0 .. n-1] with n = 256, 102, 8 (512, 358, 264 steps). KS `window`, ORT
// and RT `score`/`step`: that arm's TRUE record from G8 of this session, `TRUE-bits` when its twice-run distance t1
// is 0, else `TRUE-distance` with the TRUE logits file and t1. `runDir` (default run(session)) is the run directory
// the program was given (README conventions: every path under $RUN from at(opts.runDir)).
export async function expected({ session, core, seq, variant = 'pass', arm, regime, dev = null, runDir = null }) {
  const dir = devDir(dev);
  const armRow = ARMS.find((a) => a.id === arm);
  if (!armRow) throw new Error(`tie: unknown arm ${JSON.stringify(arm)}`);
  if (!armRow.regimes.includes(regime)) throw new Error(`tie: arm ${arm} has no regime ${regime}`);
  if (typeof core !== 'string' || typeof seq !== 'string') throw new Error('tie: core and seq are names');
  if (BIT_ARMS.has(arm)) {
    if (variant !== 'pass' && !(variant in PLANT_TAIL)) throw new Error(`tie: unknown variant ${variant}`);
    if (variant !== 'pass' && !GATE_ARMS.has(arm)) throw new Error(`tie: variant ${variant} runs on K-S and K-S/C only`);
    const E = readE({ session, runDir, core, seq, dir });
    if (variant === 'pass') return record('E', E.steps, sha(E.bytes));
    // stake section 7: each plant pass is tied to a record built from E (256 steps) and to nothing else.
    if (E.steps !== UNIT) throw new Error(`tie: E of ${core}/${seq} has ${E.steps} steps, not 256`);
    const n = PLANT_TAIL[variant];
    const h = createHash('sha256').update(E.bytes).update(E.bytes.subarray(0, n * STEP_BYTES)).digest('hex');
    return record('E-plant', UNIT + n, h);
  }
  if (!TOL_ARMS.has(arm)) throw new Error(`tie: arm ${arm} has no tie`);
  // Amendment 1, item 5: no tolerance arm runs before the instrument commit, so no development tie exists for one.
  if (dir != null) throw new Error('tie: a tolerance arm has no development tie (Amendment 1, item 5)');
  if (variant !== 'pass') throw new Error(`tie: variant ${variant} runs on K-S and K-S/C only`);
  const file = at(runDirOf(session, runDir)).g8File(arm, core, g8Graph(arm, regime), 'tie.json');
  const t = JSON.parse(readFileSync(file, 'utf8'))[seq];
  if (!t || typeof t.sha256 !== 'string' || !Number.isInteger(t.steps) || typeof t.t1 !== 'number') {
    throw new Error(`tie: ${rel(file)} holds no record of ${seq}`);
  }
  if (t.t1 === 0) return record('TRUE-bits', t.steps, t.sha256);
  return record('TRUE-distance', UNIT, t.sha256, resolveFrom(t.file, dirname(file)), t.t1);
}

// cold({session, arm, dev?, runDir?}) -> Promise<expected> (README 2.7, 7.6; stake rule 7). K-S/C and R-W/C: the
// sha256 of the first 1,024 bytes of E(S32Z, T2) (`E-step0`; a development run: S32's pin file on T2). KS, ORT, RT:
// the one-byte TRUE run of $RUN/g8/<ARM>/S32Z/onebyte.json (`TRUE-onebyte`): at distance 0 its sha256, otherwise its
// logits file and the twice-run distance.
export async function cold({ session, arm, dev = null, runDir = null }) {
  const dir = devDir(dev);
  if (arm === 'K-S/C' || arm === 'R-W/C') {
    const E = readE({ session, runDir, core: dir != null ? DEV_COLD_CORE : COLD_CORE, seq: COLD_SEQ, dir });
    if (E.steps < 1) throw new Error('tie: E of the cold tie has no step');
    return record('E-step0', 1, sha(E.bytes.subarray(0, STEP_BYTES)));
  }
  if (!TOL_ARMS.has(arm)) throw new Error(`tie: arm ${JSON.stringify(arm)} has no cold tie`);
  if (dir != null) throw new Error('tie: a tolerance arm has no development tie (Amendment 1, item 5)');
  const file = at(runDirOf(session, runDir)).g8File(arm, COLD_CORE, null, 'onebyte.json');
  const o = JSON.parse(readFileSync(file, 'utf8'));
  if (typeof o.sha256_run1 !== 'string' || typeof o.distance !== 'number') {
    throw new Error(`tie: ${rel(file)} is not a one-byte record`);
  }
  if (o.distance === 0) return record('TRUE-onebyte', 1, o.sha256_run1);
  return record('TRUE-onebyte', 1, o.sha256_run1, resolveFrom(o.logits1, dirname(file)), o.distance);
}

// The largest absolute difference of a logit between two f32 little-endian buffers of equal length (README 9.9's
// d(X, Y)); a non-finite difference counts as Infinity.
function distance(a, b) {
  const da = new DataView(a.buffer, a.byteOffset, a.byteLength);
  const db = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let d = 0;
  for (let i = 0; i < a.byteLength; i += 4) {
    const x = Math.abs(da.getFloat32(i, true) - db.getFloat32(i, true));
    if (!(x <= d)) d = Number.isNaN(x) ? Infinity : x;
  }
  return d;
}

const trueCache = new Map();
const trueBytes = (file) => {
  if (!trueCache.has(file)) trueCache.set(file, readFileSync(file));
  return trueCache.get(file);
};

// check(expected, {written, sha256, logits?}) -> {digest_ok, tie, tie_distance} (README 2.7, 7.6). A digest tie is
// green when the pass wrote the record's steps and its sha256 equals the record's. A distance tie (t1 > 0) is green
// when the pass wrote the record's steps and d(pass, TRUE1) <= t1, the distance written to tie_distance; it needs the
// pass's logits; a non-finite distance is written null. A pass with no digest or a wrong one is digest_ok false.
export function check(exp, { written, sha256, logits = null }) {
  if (!exp || typeof exp.kind !== 'string') throw new Error('tie: check needs an expected record');
  const stepsOk = Number.isInteger(written) && written === exp.steps;
  if (exp.trueFile == null) {
    const ok = stepsOk && typeof sha256 === 'string' && sha256 === exp.sha256;
    return { digest_ok: ok, tie: exp.kind, tie_distance: null };
  }
  if (!stepsOk || !(logits instanceof Uint8Array)) return { digest_ok: false, tie: exp.kind, tie_distance: null };
  const t = trueBytes(exp.trueFile);
  const n = exp.steps * STEP_BYTES;
  if (logits.length < n || t.length < n) return { digest_ok: false, tie: exp.kind, tie_distance: null };
  const d = distance(logits.subarray(0, n), t.subarray(0, n));
  return { digest_ok: d <= exp.t1, tie: exp.kind, tie_distance: Number.isFinite(d) ? d : null };
}
