// equality_page.mjs: part E in the page, the page producers K-S/C, K-J/C and R-W/C and rule 2 (README 1, 2.3, 3.3 to
// 3.5, 6.4, 6.6, 7.5, 7.8, 9.1, 11.1; stake section 6, rule 2 EQ-PAGE). Node only, package B.
//
//   node equality_page.mjs --session <n> --part E --attempt <k> --out $R [--first-run-only] [--rerun]
//
// One server (`--store $RUN`, logs $RUN/page/E.a<k>.{fetch,put}.jsonl, README 6.1) and one browser (README 2.6, part
// E). Through page/driver.mjs, each producer in the session's order (EQ_ORDER_PAGE) loads its module, one instance per
// core with every sequence, and runs `equality` on each sequence: the page runs `pass`, digests the logits and PUTs
// them to $RUN/eq/<PRODUCER_DIR>/<CORE>/<SEQ>.logits; this program writes the record (README 3.3) beside the file, its
// `logits_sha256` from the stored file and its `page_sha256` from the page's result (README 6.6), and the normalised
// file (README 3.4). Then rule 2's pairs K-S/C:K-S, K-J/C:K-J and R-W/C:R-W, on every core and sequence, against the
// Node producers' normalised files that equality.mjs wrote before it (README 5.5), by both comparers (README 3.5): the
// rows of $R/eq/rule2.tsv, rule 2's rows of differs.tsv and counts.tsv, the page producers' rows of records.tsv, and
// the comparers' outputs under $RUN/cmp/rule2/. Its lines of the part record $R/parts/E.a<k>.json (README 7.5).
//
// --first-run-only (README 7.8): the first core and sequence of each producer, timed, `first run: <what> <seconds> s`
// printed and written to the part record's `first_run`, with the page producers' share of part E's hour estimate. It
// records a time, so it asks the guard for `recorded_time` and is refused while the guard is closed (README 12).
// --rerun (README 9.1): every page producer of each pair of $R/eq/rule2.tsv whose verdict is not EQUAL runs again in
// the session's order on the same bytes, into $RUN/eq-rerun/, and $R/eq/rerun.tsv gets one row per rerun file.
//
// Exit codes (README 11.1): 0 done and every pair EQUAL; 1 a producer whose module did not load in the page (rule 2's
// NOT-READ condition "a module did not instantiate in the page"); 2 an error of its own, a guard refusal among them;
// 3 a DIFFERS found (a rerun: a differing cell that repeats); 4 stopped by the hour bound.

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as names from './lib/names.mjs';
import * as paths from './lib/paths.mjs';
import * as driver from './page/driver.mjs';
import { assertAllowed, timedRecord } from './lib/guard.mjs';
import { normaliseFiles, recordToStep, refusalText } from './normalise.mjs';
import { parseSums } from './provenance.mjs';

const INSTRUMENT = dirname(fileURLToPath(import.meta.url));
const sha = (b) => createHash('sha256').update(b).digest('hex');
const PART = 'E';
const HOUR_S = 3600; // stake section 1, cost: "none over one hour"; README 7.8
// README 2.7: every $RUN path from at(runDir).
const at = (runDir) => paths.at(runDir);

// README 2.3, 3.5: rule 2's pairs, page producer first, in the order rule2.tsv names them.
export const RULE2_PAIRS = Object.freeze([['K-S/C', 'K-S'], ['K-J/C', 'K-J'], ['R-W/C', 'R-W']]);

// README 6.4: the adapter of each page producer; its module is the producer's engine key (README 2.3).
const ADAPTERS = Object.freeze({ 'K-S/C': '/arms/kernel.mjs', 'K-J/C': '/arms/kernel.mjs', 'R-W/C': '/arms/rw.mjs' });

const TSV_HEAD = Object.freeze({
  records: ['session', 'producer', 'core', 'seq', 'steps', 'written', 'first_refused', 'refusals', 'why_counts',
    'logits_sha256', 'norm_steps', 'norm_sha256', 'anomalies'],
  rule2: ['session', 'core', 'seq', 'a', 'b', 'refusal_a', 'refusal_b', 'norm_steps_a', 'norm_steps_b', 'sha_a', 'sha_b',
    'inst_logits', 'inst_bits', 'blind_logits', 'blind_bits', 'comparers', 'verdict'],
  differs: ['rule', 'session', 'core', 'seq', 'a', 'b', 'step', 'index', 'a_hex', 'b_hex'],
  counts: ['rule', 'session', 'core', 'a', 'b', 'logits', 'bits'],
  rerun: ['rule', 'session', 'producer', 'core', 'seq', 'norm_sha_first', 'norm_sha_rerun', 'bytes_equal', 'repeats'],
});

// ----- the staked inputs: routes (README 6.1, 6.2, 3.8) -----

// listsRoutes(listsDir) -> routes.json object for the staked run: routesFor over lists/cores.sha256 and lists/build.tsv
// as provenance.mjs writes them (README 6.2: `lists` as provenance.mjs reads them).
export function listsRoutes(listsDir) {
  const cores = parseSums(readFileSync(join(listsDir, 'cores.sha256'), 'utf8'));
  const lines = readFileSync(join(listsDir, 'build.tsv'), 'utf8').split('\n').filter((l) => l !== '');
  const head = lines[0].split('\t');
  const col = (n) => { const i = head.indexOf(n); if (i < 0) throw new Error(`equality_page: build.tsv has no column ${n}`); return i; };
  const [k, f] = [col('key'), col('file')];
  // A blind row reads `-` until the blind returns are committed (README 3.8); the page serves no blind file.
  const build = lines.slice(1).map((l) => l.split('\t')).filter((r) => r[col('kind')] !== 'blind')
    .map((r) => ({ kind: r[col('kind')], key: r[k], file: r[f] }));
  return driver.routesFor(names, { cores, build });
}

// ----- tables (README 3.5) -----

const fmt = (v) => (v == null || v === '' ? '-' : String(v).replace(/[\t\n]/g, ' '));

// replaceRows(file, head, mine, rows): the file's header kept (written when the file is new), every row for which
// `mine(fields)` holds dropped, `rows` appended. equality.mjs writes rule 1's rows of records.tsv, differs.tsv and
// counts.tsv (README 3.5); this program's rows are the page producers' and rule 2's, so a later attempt of part E
// replaces them and keeps the others.
function replaceRows(file, head, mine, rows) {
  let kept = [];
  if (existsSync(file)) {
    const lines = readFileSync(file, 'utf8').split('\n').filter((l) => l !== '');
    if (lines.length > 0 && lines[0] !== head.join('\t')) throw new Error(`equality_page: ${paths.rel(file)} has another header`);
    kept = lines.slice(1).filter((l) => !mine(l.split('\t')));
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, [head.join('\t'), ...kept, ...rows.map((r) => r.map(fmt).join('\t'))].join('\n') + '\n');
}

function readTsv(file, head) {
  if (!existsSync(file)) return [];
  const lines = readFileSync(file, 'utf8').split('\n').filter((l) => l !== '');
  if (lines.length === 0) return [];
  if (lines[0] !== head.join('\t')) throw new Error(`equality_page: ${paths.rel(file)} has another header`);
  return lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
}

// why_counts (README 3.5): `<why>:<count>` for each why code of the record, by code, comma-separated; `-` for none.
// README 3.5 names the column and not its form; this one carries every code and its count.
export function whyCounts(why) {
  if (why == null) return '-';
  const m = new Map();
  for (const w of Object.values(why)) m.set(w, (m.get(w) ?? 0) + 1);
  return m.size === 0 ? '-' : [...m.entries()].sort((a, b) => a[0] - b[0]).map(([w, n]) => `${w}:${n}`).join(',');
}

export function recordsRow(session, rec, norm) {
  return [session, rec.producer, rec.core, rec.seq, rec.steps, rec.written, rec.first_refused, refusalText(norm.segments),
    whyCounts(rec.why), rec.logits_sha256, norm.norm_steps, norm.norm_sha256,
    norm.anomalies.length ? norm.anomalies.join('; ') : '-'];
}

// ----- rule 2: one pair on one core and sequence (README 3.5) -----

// One comparer as a child process, `node <file> logits <A> <B> --out <json>` (sheet section 8): its output, or null when
// it exits other than 0 (an empty file, unequal lengths, a length not a multiple of 1,024).
function runComparer(file, a, b, out) {
  mkdirSync(dirname(out), { recursive: true });
  const r = spawnSync(process.execPath, [file, 'logits', a, b, '--out', out], { encoding: 'utf8', cwd: paths.repo() });
  if (r.error) throw r.error;
  return r.status === 0 ? JSON.parse(readFileSync(out, 'utf8')) : null;
}

// The first segment whose refusal steps differ: its earlier refusal step (README 3.5, a DIFFERS-REFUSAL pair's row).
function firstUnequalRefusal(sa, sb) {
  for (let i = 0; i < Math.max(sa.length, sb.length); i++) {
    const x = sa[i]?.refusal ?? null;
    const y = sb[i]?.refusal ?? null;
    if (x !== y) return x == null ? y : y == null ? x : Math.min(x, y);
  }
  return null;
}

// comparePair({session, core, seq, a, b, prefixA, prefixB, cmpDir, blindCmp}) -> {row, differs, logits, bits, verdict}.
// `prefixX` is the path of the producer's files less `.norm.logits` / `.norm.json`. Both comparers run on the two
// normalised files; their outputs go to <cmpDir>/<a dir>__<b dir>.{inst,blind}.json. `comparers`: EXACT when both
// outputs are equal key for key, BOTH-REFUSE when both exit with an error, DIFFER otherwise (G4 reads it). `verdict`:
// DIFFERS-REFUSAL when the refusal steps differ, EQUAL when the two normalised files are equal byte for byte, DIFFERS
// otherwise. A differing logit's `step` is the sequence step of its record (README 3.4, `map`). `logits`, `bits` are
// the instrument comparer's counts, 0 when it refused.
export function comparePair({ session, core, seq, a, b, prefixA, prefixB, cmpDir, blindCmp }) {
  const readNorm = (prefix, who) => {
    const jf = `${prefix}.norm.json`;
    const lf = `${prefix}.norm.logits`;
    if (!existsSync(jf) || !existsSync(lf)) throw new Error(`equality_page: no normalised file of ${who} for ${core}/${seq}`);
    return { json: JSON.parse(readFileSync(jf, 'utf8')), file: lf, bytes: readFileSync(lf) };
  };
  const A = readNorm(prefixA, a);
  const B = readNorm(prefixB, b);
  const stem = `${names.producer(a).dir}__${names.producer(b).dir}`;
  const inst = runComparer(join(INSTRUMENT, 'cmp.mjs'), A.file, B.file, join(cmpDir, `${stem}.inst.json`));
  const blind = runComparer(blindCmp, A.file, B.file, join(cmpDir, `${stem}.blind.json`));
  const comparers = inst && blind ? (JSON.stringify(inst) === JSON.stringify(blind) ? 'EXACT' : 'DIFFER')
    : (!inst && !blind ? 'BOTH-REFUSE' : 'DIFFER');
  const refA = refusalText(A.json.segments);
  const refB = refusalText(B.json.segments);
  const verdict = refA !== refB ? 'DIFFERS-REFUSAL' : A.bytes.equals(B.bytes) ? 'EQUAL' : 'DIFFERS';
  const differs = [];
  if (verdict === 'DIFFERS-REFUSAL') {
    differs.push([2, session, core, seq, a, b, firstUnequalRefusal(A.json.segments, B.json.segments), '-', '-', '-']);
  } else if (verdict === 'DIFFERS' && inst) {
    for (const c of inst.cells) differs.push([2, session, core, seq, a, b, recordToStep(A.json.map, c.step), c.index, c.a_hex, c.b_hex]);
  }
  const row = [session, core, seq, a, b, refA, refB, A.json.norm_steps, B.json.norm_steps, A.json.norm_sha256,
    B.json.norm_sha256, inst?.differing_logits, inst?.differing_bits, blind?.differing_logits, blind?.differing_bits,
    comparers, verdict];
  return { row, differs, logits: inst?.differing_logits ?? 0, bits: inst?.differing_bits ?? 0, verdict };
}

// rule2({runDir, session, cores, seqs, producers, blindCmp, out}) -> {pairs, notEqual}: every pair of RULE2_PAIRS whose
// page producer is in `producers`, on every core and sequence; writes rule2.tsv whole (its rows are rule 2's only)
// and replaces rule 2's rows of differs.tsv and counts.tsv. The cmp outputs go to $RUN/cmp/rule2/<core>/<seq>/
// (README 3.5 names $RUN/cmp/rule1/ for rule 1 and no place for rule 2; this is rule 1's form with the rule's number).
export function rule2({ runDir, session, cores, seqs, producers, blindCmp, out, print = console.log }) {
  const R = at(runDir);
  const pairs = RULE2_PAIRS.filter(([a]) => producers.includes(a));
  const rows = [];
  const diffRows = [];
  const countRows = [];
  let notEqual = 0;
  for (const core of cores) {
    for (const [a, b] of pairs) {
      let logits = 0;
      let bits = 0;
      for (const seq of seqs) {
        const prefix = (p) => R.eqFile(names.producer(p).dir, core, seq, 'logits').replace(/\.logits$/, '');
        const r = comparePair({ session, core, seq, a, b, prefixA: prefix(a), prefixB: prefix(b),
          cmpDir: join(R.root(), 'cmp', 'rule2', core, seq), blindCmp });
        rows.push(r.row);
        diffRows.push(...r.differs);
        logits += r.logits;
        bits += r.bits;
        if (r.verdict !== 'EQUAL') notEqual++;
        print(`rule 2 ${core} ${seq} ${a}:${b} ${r.verdict}`);
      }
      countRows.push([2, session, core, a, b, logits, bits]);
    }
  }
  const eq = join(paths.record(out), 'eq');
  replaceRows(join(eq, 'rule2.tsv'), TSV_HEAD.rule2, () => true, rows);
  replaceRows(join(eq, 'differs.tsv'), TSV_HEAD.differs, (f) => f[0] === '2', diffRows);
  replaceRows(join(eq, 'counts.tsv'), TSV_HEAD.counts, (f) => f[0] === '2', countRows);
  print(`rule 2: ${rows.length} pairs, ${notEqual} not EQUAL`);
  return { pairs: rows.length, notEqual };
}


// ----- the page runs (README 6.2, 6.4) -----

const seqEntry = (t, inst) => ({ name: t, url: `/f/seq/${t}?i=${inst}`,
  reset: names.seq(t).reset == null ? null : `/f/reset/${t}?i=${inst}` });

// The record's `inputs` (README 3.3) from the page's digests of what it fetched: the module, the core, the sequence
// and its reset file.
function inputsOf(loadInputs, seq) {
  const pick = (role, key) => {
    const x = loadInputs.find((i) => i.role === role && (key == null || i.key === key));
    if (!x) throw new Error(`equality_page: the load returned no ${role} input ${key ?? ''}`);
    return x;
  };
  const m = pick('wasm');
  const c = loadInputs.find((i) => i.role === 'core');
  const s = pick('seq', `seq/${seq}`);
  const out = [{ role: 'module', key: m.key, sha256: m.sha256, bytes: m.bytes },
    { role: 'core', key: c.key, sha256: c.sha256, bytes: c.bytes },
    { role: 'seq', key: s.key, sha256: s.sha256, bytes: s.bytes }];
  if (names.seq(seq).reset != null) {
    const r = pick('reset', `reset/${seq}`);
    out.push({ role: 'reset', key: r.key, sha256: r.sha256, bytes: r.bytes });
  }
  return out;
}

// pageRuns({runDir, session, attempt, plan, routes, putDir, tag, timed, print}) -> {runs, producers, regime, firstRun}.
// `plan` is [{producer, core, seqs: [T...]}] in run order; each entry is one load and one `equality` per sequence,
// stored under <putDir>/<PRODUCER_DIR>/<CORE>/<SEQ> relative to $RUN (`eq` for part E, `eq-rerun` for a rerun). The
// server's logs are $RUN/page/E.a<k>[.<tag>].{fetch,put}.jsonl and the browser profile $RUN/page/E.a<k>[.<tag>].profile,
// removed at close (README 6.1, 6.2 name no place for a part's profile). With `timed` each equality call's wall time
// is taken in Node, the record's `seconds` (README 3.3, written only while the guard is open).
export async function pageRuns({ runDir, session, attempt, plan, routes, putDir = 'eq', tag = null, timed = false,
  print = console.log }) {
  const root = at(runDir).root();
  const base = join(root, 'page', `${PART}.a${attempt}${tag ? '.' + tag : ''}`);
  const srv = await driver.startServer({ routes, store: root, log: `${base}.fetch.jsonl`, putlog: `${base}.put.jsonl` });
  let sess = null;
  const runs = [];
  const producers = new Map();
  const firstRun = [];
  let regime = null;
  try {
    sess = await driver.launch({ mode: 'persistent', profileDir: `${base}.profile` });
    await driver.open(sess, `${srv.url}/page/host.html?s=${session}&p=${PART}`);
    const cfg = await driver.call(sess, { op: 'config' });
    if (cfg.ok !== true) throw new Error(`equality_page: config: ${cfg.error}`);
    const placed = await driver.check(sess);
    regime = { chromium: sess.browser.version(), crossOriginIsolated: cfg.crossOriginIsolated, tick_ms: cfg.tick_ms,
      placement: placed.rows.map((r) => ({ type: r.type, allowed: r.allowed, ok: r.ok })) };
    for (const { producer, core, seqs } of plan) {
      const p = names.producer(producer);
      const inst = `${p.dir}.${core}`;
      const row = names.core(core);
      const ld = await driver.call(sess, { op: 'load', inst, arm: producer, adapter: ADAPTERS[producer],
        files: { wasm: `/f/${p.engineKey}?i=${inst}` }, core: { name: core, url: `/f/core/${core}?i=${inst}`, q: row.q,
          atoms: row.atoms }, regime: 'pass', seqs: seqs.map((t) => seqEntry(t, inst)) });
      if (ld.ok !== true) {
        // README 10.2, rule 2 NOT-READ: "a module did not instantiate in the page". Every core of section 3.1 lies in
        // the shape gw_core admits, so a failed load is no refusal of the core.
        producers.set(producer, { id: producer, built: true, ran: false, reason: `load ${core}: ${ld.error}` });
        for (const t of seqs) runs.push({ producer, core, seq: t, ok: false, record: null });
        continue;
      }
      if (!producers.has(producer)) producers.set(producer, { id: producer, built: true, ran: true, reason: '' });
      for (const t of seqs) {
        const put = `${putDir}/${p.dir}/${core}/${t}`;
        const t0 = timed ? performance.now() : null;
        const eq = await driver.call(sess, { op: 'equality', inst, seq: t, put });
        const seconds = timed ? (performance.now() - t0) / 1000 : null;
        if (eq.ok !== true) throw new Error(`equality_page: equality ${producer} ${core} ${t}: ${eq.error}`);
        const logitsFile = join(root, `${put}.logits`);
        const stored = readFileSync(logitsFile);
        const refuses = p.refusalBy === 'why';
        const rec = {
          producer, core, seq: t, session,
          steps: eq.steps, reset_step: names.seq(t).reset,
          written: eq.written,
          refused: refuses ? eq.refused.map((x) => x.step) : null,
          why: refuses ? Object.fromEntries(eq.refused.map((x) => [String(x.step), x.why])) : null,
          first_refused: eq.refused.length ? eq.refused[0].step : null,
          logits_sha256: sha(stored), logits_bytes: stored.length,
          inputs: inputsOf(ld.inputs, t),
          host: 'chromium', page_sha256: eq.page_sha256,
          seconds,
        };
        const jsonFile = join(root, `${put}.json`);
        writeFileSync(jsonFile, JSON.stringify(rec) + '\n');
        runs.push({ producer, core, seq: t, ok: true, record: paths.rel(jsonFile), rec, prefix: join(root, put) });
        print(`${producer} ${core} ${t} steps ${eq.steps} written ${eq.written} refused ${eq.refused.length}`);
        if (timed && firstRun.every((f) => f.what !== producer)) firstRun.push({ what: producer, seconds });
      }
      const d = await driver.call(sess, { op: 'dispose', inst });
      if (d.ok !== true) throw new Error(`equality_page: dispose ${inst}: ${d.error}`);
    }
  } finally {
    if (sess) await driver.close(sess);
    await srv.stop();
  }
  return { runs, producers: [...producers.values()], regime, firstRun };
}

// The session's run order (README 2.3): producers in EQ_ORDER_PAGE's order, cores in the list's order.
function planOf(producers, cores, seqs) {
  return producers.flatMap((producer) => cores.map((core) => ({ producer, core, seqs })));
}

// ----- the part record (README 7.5) -----

const STATUS_RANK = { complete: 0, 'stopped-hour': 1, error: 2 };

// writePart({out, session, attempt, add}): $R/parts/E.a<k>.json. equality.mjs and this program both run in part E and
// README 7.5 gives the part one program's record; the first writer's record is kept and this program's lines added:
// its runs and producers in place of any earlier ones of the page producers, its first-run lines, the browser's
// regime fields, and the worse of the two statuses.
export function writePart({ out, session, attempt, add }) {
  const file = paths.partFile(out, PART, attempt, 'program');
  const page = new Set(Object.keys(ADAPTERS));
  const rec = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {
    part: PART, session, attempt, program: 'equality_page.mjs',
    hour: { estimate_s: null, verdict: 'within the bound' }, first_run: null, warmup_medians: null, status: 'complete',
    regime: { node: process.version, server_cpus: '0,1' }, cells: [], runs: [], producers: [], arms: [],
  };
  if (!String(rec.program).split(', ').includes('equality_page.mjs')) rec.program = `${rec.program}, equality_page.mjs`;
  rec.runs = [...(rec.runs ?? []).filter((r) => !page.has(r.producer)), ...(add.runs ?? [])];
  rec.producers = [...(rec.producers ?? []).filter((p) => !page.has(p.id)), ...(add.producers ?? [])];
  if (add.firstRun && add.firstRun.length) {
    rec.first_run = [...(rec.first_run ?? []).filter((f) => !page.has(f.what)), ...add.firstRun];
  }
  if (add.hour) rec.hour = add.hour;
  if (add.regime) rec.regime = { ...rec.regime, ...add.regime, server_cpus: '0,1' };
  if (STATUS_RANK[add.status] > STATUS_RANK[rec.status] || rec.status == null) rec.status = add.status;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(rec, null, 1) + '\n');
  return rec;
}

const runLine = (r) => ({ producer: r.producer, core: r.core, seq: r.seq, ok: r.ok, record: r.record });

// ----- the three modes -----

async function equalityRun(opts, producers) {
  const { runDir, session, attempt, out, cores, seqs, routes, blindCmp, print } = opts;
  const timed = timedRecord();
  // README 5.5: every $RUN/eq/<PRODUCER_DIR>/<CORE>/ directory first.
  for (const p of producers) for (const c of cores) mkdirSync(dirname(at(runDir).eqFile(names.producer(p).dir, c, seqs[0], 'logits')), { recursive: true });
  const res = await pageRuns({ runDir, session, attempt, plan: planOf(producers, cores, seqs), routes, timed, print });
  const ok = res.runs.filter((r) => r.ok);
  const recRows = [];
  for (const r of ok) {
    const norm = await normaliseFiles({ prefix: r.prefix, producer: r.producer, session });
    recRows.push(recordsRow(session, r.rec, norm));
  }
  const pageSet = new Set(Object.keys(ADAPTERS));
  replaceRows(join(paths.record(out), 'eq', 'records.tsv'), TSV_HEAD.records, (f) => pageSet.has(f[1]), recRows);
  const loaded = res.producers.every((p) => p.ran);
  writePart({ out, session, attempt, add: { runs: res.runs.map(runLine), producers: res.producers, regime: res.regime,
    status: loaded ? 'complete' : 'error' } });
  if (!loaded) {
    for (const p of res.producers.filter((x) => !x.ran)) print(`${p.id}: did not load in the page: ${p.reason}`);
    return 1;
  }
  const r2 = rule2({ runDir, session, cores, seqs, producers, blindCmp, out, print });
  return r2.notEqual > 0 ? 3 : 0;
}

// --first-run-only (README 7.8): the first core and sequence of each producer, timed; the estimate adds, for each page
// producer, its runs left times its first run's seconds to the estimate equality.mjs wrote for the Node producers.
async function firstRunSweep(opts, producers) {
  const { runDir, session, attempt, out, cores, seqs, routes, print } = opts;
  assertAllowed({ engines: producers, modules: [], cores: [], seqs: [], timing: null, cold: false, recorded_time: true,
    pageEngine: false, session });
  const res = await pageRuns({ runDir, session, attempt, plan: planOf(producers, cores.slice(0, 1), seqs.slice(0, 1)),
    routes, tag: 'first', timed: true, print });
  if (!res.producers.every((p) => p.ran)) {
    writePart({ out, session, attempt, add: { producers: res.producers, regime: res.regime, status: 'error' } });
    return 1;
  }
  for (const f of res.firstRun) print(`first run: ${f.what} ${f.seconds} s`);
  const file = paths.partFile(out, PART, attempt, 'program');
  const before = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).hour?.estimate_s ?? 0 : 0;
  const left = cores.length * seqs.length - 1;
  const estimate = before + res.firstRun.reduce((s, f) => s + left * f.seconds, 0);
  const within = estimate <= HOUR_S;
  const verdict = within ? 'within the bound' : 'stopped by the hour bound';
  print(`hour bound: part ${PART} estimate ${estimate} s: ${verdict}`);
  writePart({ out, session, attempt, add: { firstRun: res.firstRun, hour: { estimate_s: estimate, verdict },
    regime: res.regime, status: within ? 'complete' : 'stopped-hour' } });
  return within ? 0 : 4;
}

// --rerun (README 9.1): the page producer of every rule 2 pair not EQUAL in $R/eq/rule2.tsv, in the session's order,
// on the same bytes, into $RUN/eq-rerun/<PRODUCER_DIR>/<CORE>/<SEQ>. Its server logs are $RUN/page/E.a<k>.rerun.*
// (README 9.1 names no place for them; apart from the put log G6 reads). rerun.tsv: `bytes_equal` is the rerun
// normalised file equal to the first byte for byte; `repeats` is the pair differing again with the rerun file, against
// the Node producer's rerun normalised file where equality.mjs --rerun wrote one, else its first (README 3.5 names
// the column; this is its reading: stake section 11, "the repeating differing cells").
async function rerun(opts, order) {
  const { runDir, session, attempt, out, routes, blindCmp, print } = opts;
  const R = at(runDir);
  const rows = readTsv(join(paths.record(out), 'eq', 'rule2.tsv'), TSV_HEAD.rule2)
    .filter((r) => Number(r.session) === session && r.verdict !== 'EQUAL');
  if (rows.length === 0) { print('rerun: no rule 2 pair differs'); return 0; }
  const want = new Map();
  for (const r of rows) {
    const k = `${r.a}\t${r.core}`;
    if (!want.has(k)) want.set(k, { producer: r.a, core: r.core, seqs: [] });
    if (!want.get(k).seqs.includes(r.seq)) want.get(k).seqs.push(r.seq);
  }
  const coreOrder = names.CORES.map((c) => c.name);
  const plan = order.flatMap((p) => [...want.values()].filter((w) => w.producer === p)
    .sort((x, y) => coreOrder.indexOf(x.core) - coreOrder.indexOf(y.core)));
  const res = await pageRuns({ runDir, session, attempt, plan, routes, putDir: 'eq-rerun', tag: 'rerun', print });
  if (!res.producers.every((p) => p.ran)) return 1;
  const out2 = [];
  let repeating = 0;
  for (const r of res.runs) {
    const first = R.eqFile(names.producer(r.producer).dir, r.core, r.seq, 'logits').replace(/\.logits$/, '');
    const firstRec = JSON.parse(readFileSync(`${first}.json`, 'utf8'));
    const same = (x, y) => x.length === y.length && x.every((v, i) => v.key === y[i].key && v.sha256 === y[i].sha256);
    if (!same(firstRec.inputs, r.rec.inputs)) throw new Error(`equality_page: the rerun of ${r.producer} ${r.core} ${r.seq} read other bytes`);
    const norm = await normaliseFiles({ prefix: r.prefix, producer: r.producer, session });
    const firstNorm = JSON.parse(readFileSync(`${first}.norm.json`, 'utf8'));
    const bytesEqual = readFileSync(`${first}.norm.logits`).equals(readFileSync(`${r.prefix}.norm.logits`));
    const b = RULE2_PAIRS.find(([a]) => a === r.producer)[1];
    const bDir = names.producer(b).dir;
    const bRerun = join(R.root(), 'eq-rerun', bDir, r.core, r.seq);
    const prefixB = existsSync(`${bRerun}.norm.json`) ? bRerun : R.eqFile(bDir, r.core, r.seq, 'logits').replace(/\.logits$/, '');
    const c = comparePair({ session, core: r.core, seq: r.seq, a: r.producer, b, prefixA: r.prefix, prefixB,
      cmpDir: join(R.root(), 'cmp', 'rule2-rerun', r.core, r.seq), blindCmp });
    const repeats = c.verdict !== 'EQUAL';
    if (repeats) repeating++;
    out2.push([2, session, r.producer, r.core, r.seq, firstNorm.norm_sha256, norm.norm_sha256, bytesEqual, repeats]);
    print(`rerun ${r.producer} ${r.core} ${r.seq}: bytes_equal ${bytesEqual} repeats ${repeats}`);
  }
  const pageSet = new Set(Object.keys(ADAPTERS));
  replaceRows(join(paths.record(out), 'eq', 'rerun.tsv'), TSV_HEAD.rerun, (f) => f[0] === '2' && pageSet.has(f[2]), out2);
  return repeating > 0 ? 3 : 0;
}

// main(opts) -> exit code. opts: {session, part, attempt, out, runDir, firstRunOnly, rerun, cores, seqs, routes,
// blindCmp, producers?, print?}. `cores`, `seqs` are the lists to run; `routes` the routes.json object; `blindCmp` the
// blind comparer's file (README 2.4, key blind/cmp.mjs); `producers` the page producers in run order, by default the
// session's EQ_ORDER_PAGE.
export async function main(opts) {
  const print = opts.print ?? console.log;
  try {
    paths.S();
    const { session, attempt } = opts;
    if (!Number.isInteger(session) || session < 1 || !(session in names.EQ_ORDER_PAGE)) throw new Error('equality_page: --session is 1, 2 or 3');
    if (opts.part !== PART) throw new Error('equality_page: --part is E (README 11.1)');
    if (!Number.isInteger(attempt) || attempt < 1) throw new Error('equality_page: --attempt is a positive integer');
    if (typeof opts.out !== 'string' || opts.out === '') throw new Error('equality_page: --out is required');
    if (opts.firstRunOnly && opts.rerun) throw new Error('equality_page: --first-run-only and --rerun together');
    at(opts.runDir);
    const order = names.EQ_ORDER_PAGE[session];
    const producers = opts.producers ?? order;
    for (const p of producers) if (!order.includes(p)) throw new Error(`equality_page: ${p} is not a page producer`);
    const o = { ...opts, print, cores: opts.cores.map((c) => names.core(c).name), seqs: opts.seqs.map((t) => names.seq(t).name) };
    if (opts.firstRunOnly) return await firstRunSweep(o, producers);
    if (opts.rerun) return await rerun(o, producers);
    return await equalityRun(o, producers);
  } catch (e) {
    process.stderr.write(`equality_page: ${e.message}\n`);
    return 2;
  }
}

const usage = 'usage: node equality_page.mjs --session <n> --part E --attempt <k> --out $R [--first-run-only] [--rerun]';

export function parse(argv) {
  const o = { session: null, part: null, attempt: null, out: null, firstRunOnly: false, rerun: false };
  const val = (i) => { if (i + 1 >= argv.length) throw new Error(usage); return argv[i + 1]; };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--session') o.session = Number(val(i++));
    else if (a === '--part') o.part = val(i++);
    else if (a === '--attempt') o.attempt = Number(val(i++));
    else if (a === '--out') o.out = val(i++);
    else if (a === '--first-run-only') o.firstRunOnly = true;
    else if (a === '--rerun') o.rerun = true;
    else throw new Error(`${usage} (at ${a})`);
  }
  return o;
}

// The command line passes the staked lists (README 2.1, 2.2: every core and sequence), $RUN as runDir, the routes of
// the committed lists (README 3.8) and the blind comparer's file of section 2.4.
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try {
    opts = parse(process.argv.slice(2));
    opts.runDir = paths.run(opts.session);
    opts.cores = names.CORES.map((c) => c.name);
    opts.seqs = names.SEQS.map((s) => s.name);
    opts.routes = listsRoutes(join(paths.repo(), 'conformance/omega/gw_infer1_runs/lists'));
    opts.blindCmp = join(paths.repo(), names.ENGINE_KEYS.find((k) => k.key === 'blind/cmp.mjs').file);
  } catch (e) { process.stderr.write(e.message + '\n'); process.exit(2); }
  process.exitCode = await main(opts);
}
