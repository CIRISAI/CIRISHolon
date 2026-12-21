// gates/g7.mjs: G7 blind evaluator, with plants P7 (or its C2 fallback) and P7b (README 9.8; stake section 8, G7;
// README 14, items 13, 32, 39, 40). Node only. Package A2.
//
//   node gates/g7.mjs --counts --session <n> --out $R                       (pre)
//   node gates/g7.mjs --session <n> --out $R                                (part E)
//   node gates/g7.mjs --exchange --core <c> --seq <s> --session <n> --out $R  (the session lead)
//
// g7.mjs holds no text of the blind evaluator: it applies the session lead's g7.recipe.json (README 9.8) to the
// blind eval.mjs, writes each variant as a copy under $RUN/plants/<variant>/eval.mjs, and runs it with B-JS's argv
// (README 5.4). Every error of its own, a recipe op that matches no place or more than one among them, exits 2.

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, writeSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { gate } from '../lib/gate.mjs';
import { assertAllowed } from '../lib/guard.mjs';
import { GATE_CORES_G7, SHEET_MAP, core as coreRow, seq as seqRow } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { normaliseFiles } from '../normalise.mjs';
import { main as produce } from '../node/produce.mjs';
import { differingLogits, stepLogits } from './g2.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');

export const BLIND_DIR = 'conformance/omega/gw_infer1_blind';
export const RECIPE_FORMAT = 'gw-infer1-g7-recipe/1';
export const VARIANTS = Object.freeze(['P7', 'P7_fallback', 'P7b', 'count_P7', 'count_P7_fallback']);
// Stake section 8, G7: the gate cores on T1 and T7; P7 on S32/T1 (README 14, item 13); P7b on COLD/T1; COLD's
// counts at step 0 of S1 (README 9.8, "The counts").
export const GATE_SEQS = Object.freeze(['T1', 'T7']);
export const P7_RUN = Object.freeze({ core: 'S32', seq: 'T1' });
export const P7B_RUN = Object.freeze({ core: 'COLD', seq: 'T1' });
export const COUNT_RUN = Object.freeze({ core: 'COLD', seq: 'T1', step: 0 });
// README 9.8: past the third exchange G7 is red.
export const MAX_EXCHANGES = 3;
const STATE_BYTES = 192 * 4;

// A fault of the recipe or of its text against eval.mjs (README 9.8: exit 2).
export class RecipeError extends Error {
  constructor(m) { super(m); this.name = 'RecipeError'; }
}

const out1 = (line) => writeSync(1, `${line}\n`);

// occurrences(text, s) -> the number of places s starts in text, overlapping places counted.
export function occurrences(text, s) {
  let n = 0;
  for (let i = text.indexOf(s); i !== -1; i = text.indexOf(s, i + 1)) n++;
  return n;
}

const str = (v, what) => {
  if (typeof v !== 'string') throw new RecipeError(`${what} is not a string`);
  return v;
};
const once = (text, s, what) => {
  const n = occurrences(text, s);
  if (n !== 1) throw new RecipeError(`${what} ${JSON.stringify(s.slice(0, 60))} occurs ${n === 0 ? 'no times' : `${n} times`}`);
  return text.indexOf(s);
};
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// applyOp(text, op) -> text, README 9.8's table of ops.
export function applyOp(text, op) {
  if (op == null || typeof op !== 'object') throw new RecipeError('an op is not an object');
  if (op.op === 'replace') {
    const find = str(op.find, 'replace.find');
    const w = str(op.with, 'replace.with');
    if (find === '') throw new RecipeError('replace.find is empty');
    const i = once(text, find, 'replace.find');
    return text.slice(0, i) + w + text.slice(i + find.length);
  }
  if (op.op === 'clone') {
    const start = str(op.start, 'clone.start');
    const end = str(op.end, 'clone.end');
    const before = str(op.before, 'clone.before');
    const prefix = str(op.prefix ?? '', 'clone.prefix');
    const suffix = str(op.suffix ?? '', 'clone.suffix');
    if (start === '' || end === '' || before === '') throw new RecipeError('clone: start, end and before are not empty');
    if (!Array.isArray(op.rename)) throw new RecipeError('clone.rename is not a list');
    const s = once(text, start, 'clone.start');
    const e = text.indexOf(end, s + start.length);
    if (e === -1) throw new RecipeError(`clone.end ${JSON.stringify(end.slice(0, 60))} occurs nowhere after clone.start`);
    let copy = text.slice(s, e + end.length);
    for (const pair of op.rename) {
      if (!Array.isArray(pair) || pair.length !== 2) throw new RecipeError('clone.rename holds a pair that is not [from, to]');
      const from = str(pair[0], 'clone.rename from');
      const to = str(pair[1], 'clone.rename to');
      if (from === '') throw new RecipeError('clone.rename from is empty');
      const re = new RegExp(`\\b${escapeRe(from)}\\b`, 'g');
      if (!re.test(copy)) throw new RecipeError(`clone.rename ${JSON.stringify(from)} matches nothing in the copy`);
      re.lastIndex = 0;
      copy = copy.replace(re, () => to);
    }
    const b = once(text, before, 'clone.before');
    return text.slice(0, b) + prefix + copy + suffix + text.slice(b);
  }
  if (op.op === 'append') return text + str(op.text, 'append.text');
  throw new RecipeError(`op ${JSON.stringify(op.op)} is not replace, clone or append`);
}

// applyOps(text, ops) -> text: every op in order (README 9.8).
export function applyOps(text, ops) {
  if (!Array.isArray(ops)) throw new RecipeError('ops is not a list');
  return ops.reduce((t, op) => applyOp(t, op), text);
}

// checkRecipe(recipe, evalSha) -> recipe: the format string, the eval's sha256, count_env and the five variants.
export function checkRecipe(recipe, evalSha) {
  if (recipe == null || typeof recipe !== 'object') throw new RecipeError('the recipe is not a JSON object');
  if (recipe.format !== RECIPE_FORMAT) throw new RecipeError(`the recipe's format is ${JSON.stringify(recipe.format)}, not ${RECIPE_FORMAT}`);
  if (recipe.eval_sha256 !== evalSha) throw new RecipeError('the sha256 of the blind eval.mjs is not the recipe\'s eval_sha256');
  if (typeof recipe.count_env !== 'string' || !/^[A-Z_][A-Z0-9_]*$/.test(recipe.count_env)) throw new RecipeError('count_env is not a variable name');
  if (recipe.variants == null || typeof recipe.variants !== 'object') throw new RecipeError('the recipe has no variants');
  for (const v of VARIANTS) if (!Array.isArray(recipe.variants[v]?.ops)) throw new RecipeError(`variant ${v} has no ops`);
  return recipe;
}

// variants({blindDir, recipeFile}) -> {evalFile, evalText, evalSha, recipe, texts: {variant: text}}: every variant's
// text made before any run, so a recipe fault stops G7 before it runs anything.
export function variants({ blindDir, recipeFile }) {
  const evalFile = join(blindDir, 'eval.mjs');
  const evalBytes = readFileSync(evalFile);
  const evalSha = sha(evalBytes);
  let recipe;
  try { recipe = JSON.parse(readFileSync(recipeFile, 'utf8')); } catch (e) { throw new RecipeError(`the recipe is not read: ${e.message}`); }
  checkRecipe(recipe, evalSha);
  const evalText = evalBytes.toString('utf8');
  const texts = {};
  for (const v of VARIANTS) {
    try { texts[v] = applyOps(evalText, recipe.variants[v].ops); } catch (e) {
      if (e instanceof RecipeError) e.message = `variant ${v}: ${e.message}`;
      throw e;
    }
  }
  return { evalFile, evalSha, recipe, texts };
}

// writeVariant({root, session, variant, text, ops}) -> the copy's path, $RUN/plants/<variant>/eval.mjs, beside a
// plant.json in lib/plant.mjs's form (README 9.0) holding the recipe's ops.
export function writeVariant({ root, session, variant, text, ops }) {
  const dir = join(root, 'plants', variant);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'eval.mjs');
  writeFileSync(file, text);
  writeFileSync(join(dir, 'plant.json'), JSON.stringify({ plant: variant, gate: 'G7', session: session ?? null,
    files: [{ file: 'eval.mjs', sha256: sha(Buffer.from(text, 'utf8')) }], edits: [], flips: [], ops }, null, 1) + '\n');
  return file;
}

// The blind generator's files of one core and sequence (README 5.4: B-JS reads only $S/blind/gen/, by sheet name).
export function genFiles(genDir, core, seq) {
  const s = seqRow(seq);
  return {
    core: join(genDir, `${SHEET_MAP[coreRow(core).name]}.core`),
    seq: join(genDir, `${SHEET_MAP[s.name]}.seq`),
    reset: s.reset == null ? null : join(genDir, `${SHEET_MAP[s.name]}.reset`),
  };
}

// runEval(...) -> {own, logits, prefix}: one run of an eval.mjs (the blind one or a variant) with B-JS's argv (README
// 5.4, sheet section 7), the guard asked first (README 12) with the module key `blind/eval.mjs` for the blind file
// and `plant/<variant>` for a copy; then the wrapper record <prefix>.bjs.json (README 3.3).
export async function runEval({ evalFile, moduleKey, genDir, core, seq, prefix, session, extra = [], env = null,
  allow = assertAllowed }) {
  const c = coreRow(core);
  const s = seqRow(seq);
  const f = genFiles(genDir, core, seq);
  const evalBytes = readFileSync(evalFile);
  const coreBytes = readFileSync(f.core);
  const seqBytes = readFileSync(f.seq);
  const resetBytes = f.reset ? readFileSync(f.reset) : null;
  const coreSha = sha(coreBytes);
  const seqSha = sha(seqBytes);
  allow({ engines: ['B-JS'], modules: [{ key: moduleKey, sha256: sha(evalBytes) }],
    cores: [{ name: c.name, sha256: coreSha, file: f.core }], seqs: [{ name: s.name, sha256: seqSha, reset: s.reset }],
    timing: null, cold: false, recorded_time: false, pageEngine: false, session });
  mkdirSync(dirname(prefix), { recursive: true });
  for (const x of ['logits', 'json', 'bjs.json', 'states', 'sub.json']) rmSync(`${prefix}.${x}`, { force: true });
  const argv = [evalFile, '--core', f.core, '--q', String(c.q), '--atoms', String(c.atoms), '--seq', f.seq,
    ...(f.reset ? ['--reset', f.reset] : []), '--out', prefix, ...extra];
  const r = spawnSync(process.execPath, argv, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    env: env ? { ...process.env, ...env } : process.env, maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`g7: ${paths.rel(evalFile)} on ${c.name}/${s.name} exited ${r.status}: ${String(r.stderr).trim().split('\n').pop() ?? ''}`);
  const own = JSON.parse(readFileSync(`${prefix}.json`, 'utf8'));
  const logits = new Uint8Array(readFileSync(`${prefix}.logits`));
  const inputs = [{ role: 'module', key: moduleKey, sha256: sha(evalBytes), bytes: evalBytes.length },
    { role: 'core', key: `core/${c.name}`, sha256: coreSha, bytes: coreBytes.length },
    { role: 'seq', key: `seq/${s.name}`, sha256: seqSha, bytes: seqBytes.length },
    ...(resetBytes ? [{ role: 'reset', key: `reset/${s.name}`, sha256: sha(resetBytes), bytes: resetBytes.length }] : [])];
  const wrapper = { producer: 'B-JS', core: c.name, seq: s.name, session, steps: s.steps, reset_step: s.reset,
    written: own.written, refused: own.refused, why: null, first_refused: own.first_refused,
    logits_sha256: sha(logits), logits_bytes: logits.length, inputs, host: 'node', page_sha256: null, seconds: null };
  writeFileSync(`${prefix}.bjs.json`, JSON.stringify(wrapper) + '\n');
  return { own, logits, prefix };
}

// ksRun(runDir, core, seq) -> {bytes, refused, steps}: K-S's file of part E (README 11, $RUN/eq/K-S/).
export function ksRun(runDir, core, seq) {
  const at = paths.at(runDir);
  const rec = JSON.parse(readFileSync(at.eqFile('K-S', core, seq, 'json'), 'utf8'));
  return { bytes: new Uint8Array(readFileSync(at.eqFile('K-S', core, seq, 'logits'))), refused: rec.refused ?? [], steps: rec.steps };
}

const asRun = (r, seq) => ({ bytes: r.logits, refused: r.own.refused ?? [], steps: seqRow(seq).steps });

// compareNorm(a, b) -> {refusalEqual, bytesEqual, what}: two normalised files, refusal steps first, then bytes
// (README 9.8, step 3; README 3.4).
export function compareNorm(a, b) {
  const ra = a.json.segments.map((s) => s.refusal);
  const rb = b.json.segments.map((s) => s.refusal);
  const refusalEqual = ra.length === rb.length && ra.every((x, i) => x === rb[i]);
  const bytesEqual = refusalEqual && Buffer.compare(Buffer.from(a.bytes), Buffer.from(b.bytes)) === 0;
  const what = !refusalEqual ? `refusal steps ${JSON.stringify(ra)} against K-S's ${JSON.stringify(rb)}`
    : bytesEqual ? 'refusal steps equal, normalised bytes equal to K-S\'s' : 'refusal steps equal, normalised bytes differ from K-S\'s';
  return { refusalEqual, bytesEqual, what };
}

const readNorm = (prefix) => ({ json: JSON.parse(readFileSync(`${prefix}.norm.json`, 'utf8')), bytes: readFileSync(`${prefix}.norm.logits`) });

// exchanges(out) -> [{round, core, seq, step, state, ...}]: the session lead's log (README 9.8).
export function exchanges(out) {
  const f = join(paths.record(out), 'gates', 'g7.exchanges.jsonl');
  if (!existsSync(f)) return [];
  return readFileSync(f, 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l));
}

const countsFile = (out) => join(paths.record(out), 'gates', 'g7.counts.json');
const countLines = (c) => [
  `G7 counts: ${c.count_core} ${c.sheet_seq} step ${c.cold.step}: zc_hq ${c.cold.zc_hq}, a ${c.cold.a}, a_yc ${c.cold.a_yc}, e ${c.cold.e}`,
  `G7 counts: ZEROS gen.counts.json: Z_set_pos_zero ${c.zeros?.Z_set_pos_zero ?? 'none'}, Z_set_neg_zero ${c.zeros?.Z_set_neg_zero ?? 'none'}`,
];

// ---------------------------------------------------------------------------------------------------------------
// --counts (README 9.8, "The counts, in pre").
// ---------------------------------------------------------------------------------------------------------------
export async function counts(opts) {
  try {
    paths.S();
    const { blindDir, genDir, runDir } = places(opts);
    const run = opts.countRun ?? COUNT_RUN;
    const evalFile = join(blindDir, 'eval.mjs');
    const prefix = join(paths.at(runDir).root(), 'g7', 'counts', run.core, run.seq);
    await runEval({ evalFile, moduleKey: 'blind/eval.mjs', genDir, core: run.core, seq: run.seq, prefix,
      session: opts.session, extra: ['--count-subnormal', String(run.step)], allow: opts.allow ?? assertAllowed });
    const sub = JSON.parse(readFileSync(`${prefix}.sub.json`, 'utf8'));
    const zf = join(genDir, 'gen.counts.json');
    const zeros = existsSync(zf) ? JSON.parse(readFileSync(zf, 'utf8')) : null;
    const rec = { session: opts.session, count_core: run.core, sheet_core: SHEET_MAP[run.core], seq: run.seq,
      sheet_seq: `${SHEET_MAP[run.seq]}.seq`, eval_sha256: sha(readFileSync(evalFile)),
      cold: { step: sub.step, zc_hq: sub.zc_hq, a: sub.a, a_yc: sub.a_yc, e: sub.e }, zeros };
    const f = countsFile(opts.out);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, JSON.stringify(rec, null, 1) + '\n');
    for (const l of countLines(rec)) out1(l);
    return 0;
  } catch (e) {
    out1(`G7 counts error: ${e.message}`);
    return 2;
  }
}

function places(opts) {
  if (typeof opts.runDir !== 'string') throw new Error('g7: runDir is required');
  const blindDir = paths.record(opts.blindDir ?? BLIND_DIR);
  const genDir = opts.genDir != null ? paths.record(opts.genDir) : join(paths.S(), 'blind', 'gen');
  const recipeFile = opts.recipe != null ? paths.record(opts.recipe) : join(blindDir, 'g7.recipe.json');
  return { blindDir, genDir, recipeFile, runDir: opts.runDir };
}

// ---------------------------------------------------------------------------------------------------------------
// The gate, in part E (README 9.8, steps 1 to 5).
// ---------------------------------------------------------------------------------------------------------------

// countRun(...) -> {calls, changed, run}: a counting copy on one core and sequence, its count file written on exit to
// the path in count_env (README 9.8).
async function countRun({ file, variant, countEnv, genDir, root, run, session, allow }) {
  const countOut = join(root, 'plants', variant, 'count.json');
  rmSync(countOut, { force: true });
  const r = await runEval({ evalFile: file, moduleKey: `plant/${variant}`, genDir, core: run.core, seq: run.seq,
    prefix: join(root, 'plants', variant, 'out', run.core, run.seq), session, env: { [countEnv]: countOut }, allow });
  if (!existsSync(countOut)) throw new Error(`g7: the counting copy ${variant} wrote no count to ${countEnv}`);
  const c = JSON.parse(readFileSync(countOut, 'utf8').trim().split('\n')[0]);
  if (!Number.isInteger(c.exp_calls) || !Number.isInteger(c.exp_changed)) throw new Error(`g7: ${variant}'s count is not {exp_calls, exp_changed}`);
  return { calls: c.exp_calls, changed: c.exp_changed, run: r };
}

export async function gateMain(opts) {
  const g = gate({ name: 'G7', session: opts.session, out: opts.out, exit: false });
  try {
    paths.S();
    const { blindDir, genDir, recipeFile, runDir } = places(opts);
    const root = paths.at(runDir).root();
    const allow = opts.allow ?? assertAllowed;
    const gateCores = opts.gateCores ?? GATE_CORES_G7;
    const gateSeqs = opts.gateSeqs ?? GATE_SEQS;
    const p7Run = opts.p7Run ?? P7_RUN;
    const p7bRun = opts.p7bRun ?? P7B_RUN;
    const session = opts.session;
    const v = variants({ blindDir, recipeFile });
    const files = {};
    for (const name of VARIANTS) files[name] = writeVariant({ root, session, variant: name, text: v.texts[name], ops: v.recipe.variants[name].ops });

    // (1) The counts again, from g7.counts.json; P7b's sector is these four counts, through g.note (README 14, item 39).
    const cf = countsFile(opts.out);
    if (!existsSync(cf)) throw new Error('g7: no g7.counts.json; `g7.mjs --counts` runs in pre');
    const c = JSON.parse(readFileSync(cf, 'utf8'));
    const [coldLine, zerosLine] = countLines(c);
    g.note(`G7 plant P7b sector, beside: ${coldLine.replace(/^G7 counts: /, '')}`);
    g.note(zerosLine);

    // (2) P7's sector: the counting copy on S32/T1; when its count is 0, the C2 fallback's, chosen; both before the
    // 20 runs (stake section 8, G7).
    const ks = ksRun(runDir, p7Run.core, p7Run.seq);
    const ctx = { countEnv: v.recipe.count_env, genDir, root, run: p7Run, session, allow };
    const k3 = await countRun({ ...ctx, file: files.count_P7, variant: 'count_P7' });
    g.sector('P7', `EXP calls of the ${p7Run.core}/${p7Run.seq} run whose output bits differ, C3 one unit up (of ${k3.calls} calls)`, k3.changed);
    g.note(`G7 beside: logits of count_P7's ${p7Run.core}/${p7Run.seq} run that differ from K-S's file: ${differingLogits(asRun(k3.run, p7Run.seq), ks)}`);
    let chosen = 'P7';
    let counter = k3;
    if (k3.changed === 0) {
      const k2 = await countRun({ ...ctx, file: files.count_P7_fallback, variant: 'count_P7_fallback' });
      g.sector('P7', `EXP calls of the ${p7Run.core}/${p7Run.seq} run whose output bits differ, C2 one unit up (of ${k2.calls} calls)`, k2.changed);
      g.note(`G7 beside: logits of count_P7_fallback's ${p7Run.core}/${p7Run.seq} run that differ from K-S's file: ${differingLogits(asRun(k2.run, p7Run.seq), ks)}`);
      chosen = 'P7_fallback';
      counter = k2;
      if (k2.changed === 0) {
        // README 14, item 40: G7 red, steps (3) to (5) not run, no call for P7b.
        g.plant('P7', false, { standing: 'none' });
        g.note('G7 plant P7 stands: none');
        g.note('G7 plant P7b: not run');
        g.set('p7_variant', null);
        return g.finish();
      }
    }
    g.set('p7_variant', chosen);

    // (3) The B-JS runs on the gate cores, each normalised and compared with K-S's normalised file.
    const evalSha = v.evalSha;
    for (const core of gateCores) {
      for (const seq of gateSeqs) {
        const prefix = paths.at(runDir).eqFile('B-JS', core, seq, 'logits').replace(/\.logits$/, '');
        await runEval({ evalFile: v.evalFile, moduleKey: 'blind/eval.mjs', genDir, core, seq, prefix, session, allow });
        await normaliseFiles({ prefix, producer: 'B-JS', session });
        const ksPrefix = paths.at(runDir).eqFile('K-S', core, seq, 'logits').replace(/\.logits$/, '');
        if (!existsSync(`${ksPrefix}.norm.json`)) throw new Error(`g7: K-S's normalised file of ${core}/${seq} is missing`);
        const cmp = compareNorm(readNorm(prefix), readNorm(ksPrefix));
        g.row(`B-JS ${core} ${seq}`, cmp.bytesEqual, `B-JS ${core} ${seq}: ${cmp.what}`);
      }
    }
    const ex = exchanges(opts.out);
    g.row('exchanges', ex.length <= MAX_EXCHANGES, `exchanges logged: ${ex.length} (at most ${MAX_EXCHANGES})`);
    g.set('after_exchange', ex.map((x) => ({ core: x.core, seq: x.seq, step: x.step, state: x.state })));
    g.set('eval_sha256', evalSha);

    // (4) P7 (or the fallback) on S32/T1 against K-S's S32/T1 file.
    const p7 = await runEval({ evalFile: files[chosen], moduleKey: `plant/${chosen}`, genDir, core: p7Run.core, seq: p7Run.seq,
      prefix: join(root, 'plants', chosen, 'out', p7Run.core, p7Run.seq), session, allow });
    const d7 = differingLogits(asRun(p7, p7Run.seq), ks);
    g.plantRow('P7', 'differ', d7 >= 1, `logits of the ${chosen} run on ${p7Run.core}/${p7Run.seq} that differ from K-S's file: ${d7}`);
    g.note(`G7 beside: logits of the ${chosen} run that differ from its counting copy's: ${differingLogits(asRun(p7, p7Run.seq), asRun(counter.run, p7Run.seq))}`);
    g.plant('P7', d7 >= 1, { variant: chosen });

    // (5) P7b on COLD/T1 against K-S's COLD/T1 file.
    const p7b = await runEval({ evalFile: files.P7b, moduleKey: 'plant/P7b', genDir, core: p7bRun.core, seq: p7bRun.seq,
      prefix: join(root, 'plants', 'P7b', 'out', p7bRun.core, p7bRun.seq), session, allow });
    const d7b = differingLogits(asRun(p7b, p7bRun.seq), ksRun(runDir, p7bRun.core, p7bRun.seq));
    g.plantRow('P7b', 'differ', d7b >= 1, `logits of the P7b run on ${p7bRun.core}/${p7bRun.seq} that differ from K-S's file: ${d7b}`);
    g.plant('P7b', d7b >= 1);
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// --exchange (README 9.8): the first differing step of B-JS's run against K-S's, both evaluators' states there, and
// one printed line.
// ---------------------------------------------------------------------------------------------------------------

// firstDiffering(a, b) -> the first sequence step whose logits differ or that one run refused and the other wrote,
// or null.
export function firstDiffering(a, b) {
  const pa = stepLogits(a.bytes, a.refused, a.steps);
  const pb = stepLogits(b.bytes, b.refused, b.steps);
  for (let t = 0; t < a.steps; t++) {
    if (pa[t] < 0 && pb[t] < 0) continue;
    if (pa[t] < 0 || pb[t] < 0) return t;
    if (Buffer.compare(Buffer.from(a.bytes.subarray(pa[t], pa[t] + 1024)), Buffer.from(b.bytes.subarray(pb[t], pb[t] + 1024))) !== 0) return t;
  }
  return null;
}

// firstState(a, b) -> the first of the 13 states (0 .. 12) whose bytes differ, or null.
export function firstState(a, b) {
  for (let w = 0; w < 13; w++) {
    if (Buffer.compare(Buffer.from(a.subarray(w * STATE_BYTES, (w + 1) * STATE_BYTES)), Buffer.from(b.subarray(w * STATE_BYTES, (w + 1) * STATE_BYTES))) !== 0) return w;
  }
  return null;
}

export async function exchange(opts) {
  try {
    paths.S();
    const { blindDir, genDir, runDir } = places(opts);
    const core = coreRow(opts.core).name;
    const seq = seqRow(opts.seq).name;
    const at = paths.at(runDir);
    const bPrefix = at.eqFile('B-JS', core, seq, 'logits').replace(/\.logits$/, '');
    const own = JSON.parse(readFileSync(`${bPrefix}.json`, 'utf8'));
    const b = { bytes: new Uint8Array(readFileSync(`${bPrefix}.logits`)), refused: own.refused ?? [], steps: seqRow(seq).steps };
    const step = firstDiffering(b, ksRun(runDir, core, seq));
    if (step == null) { out1('exchange: no step differs'); return 0; }
    const root = join(at.root(), 'g7', 'exchange');
    const bOut = join(root, 'B-JS', core, seq);
    await runEval({ evalFile: join(blindDir, 'eval.mjs'), moduleKey: 'blind/eval.mjs', genDir, core, seq, prefix: bOut,
      session: opts.session, extra: ['--states', String(step)], allow: opts.allow ?? assertAllowed });
    // produce.mjs prints its run line through console.log; --exchange prints only its own line (README 9.8).
    const log = console.log;
    console.log = () => {};
    let code;
    try {
      code = await produce({ arm: 'K-S', session: opts.session, out: join(root, 'K-S'), cores: [core], seqs: [seq],
        states: step, data: opts.data, runDir });
    } finally { console.log = log; }
    if (code !== 0) throw new Error(`g7: produce.mjs --states exited ${code}`);
    const kFile = join(root, 'K-S', core, `${seq}.states.${step}`);
    const bFile = `${bOut}.states`;
    const w = existsSync(kFile) && existsSync(bFile) ? firstState(new Uint8Array(readFileSync(bFile)), new Uint8Array(readFileSync(kFile))) : null;
    out1(`exchange: step ${step}, state ${w ?? '-'}`);
    return 0;
  } catch (e) {
    out1(`G7 exchange error: ${e.message}`);
    return 2;
  }
}

// main(opts) -> exit code. opts: {session, out, runDir, counts?, exchange?, core?, seq?, blindDir?, genDir?, recipe?,
// data?, gateCores?, gateSeqs?, p7Run?, p7bRun?, countRun?, allow?}. The CLI passes the staked lists (GATE_CORES_G7,
// T1 and T7, S32/T1, COLD/T1); a development test passes pinned cores and T1 to T4, its stand-in blind directory and
// recipe, and its runDir and out under $S/dev/ (README 12, row A2). `allow` is the guard call (default lib/guard.mjs's).
export async function main(opts) {
  if (opts.counts) return counts(opts);
  if (opts.exchange) return exchange(opts);
  return gateMain(opts);
}

const usage = 'usage: node gates/g7.mjs [--counts | --exchange --core <c> --seq <s>] --session <n> --out $R';

export function parseArgs(argv) {
  const o = { session: null, out: null, counts: false, exchange: false, core: null, seq: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--counts') { o.counts = true; continue; }
    if (a === '--exchange') { o.exchange = true; continue; }
    if (i + 1 >= argv.length) throw new Error(usage);
    if (a === '--session') o.session = Number(argv[++i]);
    else if (a === '--out') o.out = argv[++i];
    else if (a === '--core') o.core = argv[++i];
    else if (a === '--seq') o.seq = argv[++i];
    else throw new Error(`${usage} (at ${a})`);
  }
  if (!Number.isInteger(o.session) || o.session < 1 || o.out == null || (o.counts && o.exchange)) throw new Error(usage);
  if (o.exchange && (o.core == null || o.seq == null)) throw new Error(usage);
  o.gateCores = [...GATE_CORES_G7];
  o.gateSeqs = [...GATE_SEQS];
  o.runDir = paths.run(o.session);
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  main(opts).then((c) => process.exit(c));
}
