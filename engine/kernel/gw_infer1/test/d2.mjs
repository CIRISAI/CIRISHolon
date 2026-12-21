// test/d2.mjs: package D2's development test (README section 12, row D2; section 9.13): timing/cold.mjs and gates/g9.mjs.
//   flock $S/browser.lock nice -n 19 node engine/kernel/gw_infer1/test/d2.mjs
// The guard is closed (README 12): engines run only on the pinned S32 and T2, cold trials only of the neutral module
// and of gw.wasm A against A' on S32 (K-S/C in both arms of COLDSTART/RT), each kind in a run directory of its own; no
// tolerance arm is started (the plant runs on K-S/C alone) and no sealed cell is run. One browser at a time, each
// closed before the next. Every program is called through its main with runDir and out under $S/dev/d2/. Every figure
// printed of an engine or a staked quantity is a DEV_SEEN line (README 11), written also to $S/dev/seen/d2.tsv, which
// this test truncates at its start. Output: one `ok ...` or `FAIL ...` line per check, then `d2: <n> ok, <m> FAIL`;
// exit 0 only when m is 0.

import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import * as paths from '../lib/paths.mjs';
import * as procfs from '../lib/procfs.mjs';
import * as cold from '../timing/cold.mjs';
import * as g9 from '../gates/g9.mjs';

const S = paths.S();
const DEV = join(S, 'dev', 'd2');
const PINS = join(S, 'dev', 'pins');
const SEEN = join(S, 'dev', 'seen', 'd2.tsv');
const DATE = new Date().toISOString().slice(0, 10);

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

// README 11: DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed, and the same
// line without its first field in $S/dev/seen/d2.tsv.
function seen(program, quantity, cell, value, where = 'test/d2.mjs standard output') {
  const row = [DATE, 'D2', program, quantity, cell, String(value), where].join('\t');
  console.log(`DEV_SEEN\t${row}`);
  appendFileSync(SEEN, row + '\n');
}

const readJsonl = (f) => (existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l)) : []);
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const outLines = (out) => readFileSync(join(out, 'gates', 'g9.out'), 'utf8').split('\n').filter((l) => l !== '');

// ----- setup -----

execFileSync('taskset', ['-p', '-c', '0,1', String(process.pid)], { stdio: 'ignore' });
rmSync(DEV, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

// The development routes (test/b.mjs's): gw.wasm from the repository, S32 and T2 as A1's test wrote them.
const ROUTES = { 'gw.wasm': 'engine/kernel/gw.wasm', 'core/S32': '$S/dev/a1/data/cores/S32.core',
  'seq/T2': '$S/dev/a1/data/seq/T2.seq' };
const NEUTRAL = { id: 'NEUTRAL', dir: 'NEUTRAL', files: ['seq/T2'] };
const KSC = { id: 'K-S/C', dir: 'K-S_C', files: ['gw.wasm', 'core/S32'] };
const ab = (arm, core) => ({ arm, core });

// ===== 1. splitMarks, rowI and p9Verdict on hand-made lines (README 9.13) =====

// Hand-made fetch-log lines, n in the order given: ['open', k], ['close', k], ['f', key, t, status].
function lines(entries) {
  return entries.map((e, n) => (e[0] === 'f'
    ? { n, t_ms: 0, method: 'GET', path: `/f/${e[1]}`, query: e[2] == null ? null : `t=${e[2]}`, trial: e[2] ?? null,
      inst: null, mark: null, status: e[3] ?? 200, bytes: 1 }
    : { n, t_ms: 0, method: 'GET', path: '/mark', query: `k=${e[1]}&at=${e[0]}`, trial: null, inst: null,
      mark: { k: e[1], at: e[0] }, status: 204, bytes: 0 }));
}
const pair = (k, ...fs) => [['open', k], ...fs.map((f) => ['f', ...f]), ['close', k]];
const FILES = KSC.files;

function pureTests() {
  const X = 'H.a1.0001';
  const clean = lines(pair(X, ['gw.wasm', X], ['core/S32', X]));
  const s = g9.splitMarks(clean);
  const r = g9.rowI(s.trials.get(X), { files: FILES, t: X, outside: s.outside });
  check('splitMarks: one pair, its two fetches, nothing broken or outside', s.trials.size === 1 && s.broken.length === 0
    && s.outside.length === 0 && s.trials.get(X).fetches.length === 2);
  check('rowI: each arm file once with status 200 is green, other 0, query empty',
    r.ok === true && r.other === 0 && r.query.length === 0 && r.missing.length === 0 && r.doubled.length === 0);
  const shuffled = [...clean].reverse();
  const s2 = g9.splitMarks(shuffled);
  check('splitMarks: lines out of n order give the same split', same(s2.trials.get(X), s.trials.get(X)) && s2.broken.length === 0);

  const absent = g9.splitMarks(lines([['open', X], ['f', 'gw.wasm', X]]));
  check('splitMarks: a mark absent puts the trial in broken', absent.broken.length === 1 && absent.broken[0].k === X
    && absent.trials.size === 0 && absent.outside.length === 1, JSON.stringify(absent.broken));
  const doubled = g9.splitMarks(lines([['open', X], ['open', X], ['f', 'gw.wasm', X], ['close', X]]));
  check('splitMarks: a mark doubled puts the trial in broken', doubled.broken.length === 1 && doubled.broken[0].k === X
    && /2 times/.test(doubled.broken[0].why), JSON.stringify(doubled.broken));
  const Y = 'H.a1.0002';
  const between = g9.splitMarks(lines([['open', X], ['open', Y], ['close', X], ['close', Y]]));
  check('splitMarks: a mark of another trial between a pair puts each in broken', between.broken.length === 2
    && between.broken.every((b) => /next mark/.test(b.why)) && between.trials.size === 0, JSON.stringify(between.broken));

  const tw = g9.splitMarks(lines(pair(X, ['gw.wasm', X], ['gw.wasm', X], ['core/S32', X])));
  const rtw = g9.rowI(tw.trials.get(X), { files: FILES, t: X, outside: tw.outside });
  check('rowI: a file fetched twice is red', rtw.ok === false && same(rtw.doubled, ['gw.wasm']));
  const oa = g9.splitMarks(lines(pair(X, ['gw.wasm', X], ['core/S32', X], ['trace_engine.wasm', X])));
  const roa = g9.rowI(oa.trials.get(X), { files: FILES, t: X, outside: oa.outside });
  check('rowI: a file of another arm among the fetches: other 1, green', roa.ok === true && roa.other === 1);
  const q = g9.splitMarks(lines(pair(X, ['gw.wasm', Y], ['core/S32', X])));
  const rq = g9.rowI(q.trials.get(X), { files: FILES, t: X, outside: q.outside });
  check('rowI: an arm file with another trial\'s t= is in query, ok null', rq.ok === null && same(rq.query, ['gw.wasm']));
  const o = g9.splitMarks(lines([...pair(X, ['gw.wasm', X], ['core/S32', X]), ['f', 'core/S32', X]]));
  const ro = g9.rowI(o.trials.get(X), { files: FILES, t: X, outside: o.outside });
  check('rowI: an arm file outside every pair with the trial\'s own t= is in query, ok null', ro.ok === null
    && same(ro.query, ['core/S32']) && o.outside.length === 1);
  const n = g9.splitMarks(lines(pair(X, ['gw.wasm', X], ['core/S32', X], ['trace_engine.wasm', Y])));
  const rn = g9.rowI(n.trials.get(X), { files: FILES, t: X, outside: n.outside });
  check('rowI: a non-arm file with another trial\'s t=: other 1, green, query empty', rn.ok === true && rn.other === 1
    && rn.query.length === 0);

  const v3 = g9.p9Verdict({ worded: { m: 0, rowI: [true, true], rowII: [true, false] },
    replacement: { m: 2, rowI: [true, true], rowII: [true, false] } });
  check('p9Verdict: m 2 with row (i) green on both trials is the fault', same(v3.faults, [{ run: 'replacement', why: 'row (i)' }])
    && v3.standing === 'replacement', JSON.stringify(v3));
  const v0 = g9.p9Verdict({ worded: { m: 0, rowI: [true, true], rowII: [true, false] },
    replacement: { m: 0, rowI: [true, true], rowII: [true, false] } });
  check('p9Verdict: both runs read at m 0 give standing none, convicted false', v0.standing === 'none' && v0.convicted === false
    && v0.faults.length === 0);
  const vn = g9.p9Verdict({ worded: null, replacement: { m: 2, rowI: [true, false], rowII: [true, false] } });
  check('p9Verdict: one run null gives standing null, convicted null, the run in faults with why marks', vn.standing === null
    && vn.convicted === null && same(vn.faults, [{ run: 'worded', why: 'marks' }]), JSON.stringify(vn));

  // README 11.1's command lines, parsed (no staked run is started here: the guard is closed).
  check('cold.mjs parses --session <n> --part H --attempt <k> --out', same(cold.parse(['--session', '2', '--part', 'H',
    '--attempt', '3', '--out', 'x']), { session: 2, part: 'H', attempt: 3, out: 'x' }));
  check('g9.mjs parses [--stored] --session <n> --attempt <k> --out', same(g9.parse(['--stored', '--session', '1',
    '--attempt', '2', '--out', 'x']), { stored: true, session: 1, attempt: 2, out: 'x' }));
}

// ===== 2. G9 through main with stored: true on hand-made records (README 9.13, 11.1) =====

const P = (run, i) => `P9-${run}-K-S_C.${i}`;
const PT = (run) => `P9-${run}-K-S_C`;
const B = (i) => `P9b-K-S_C.${i}`;
const T1 = 'H.a1.0001';
const T2 = 'H.a1.0002';
const key = (b, r) => ({ browser: [b, b], renderers: [[r, r]] });

// A green record: two part trials of COLDSTART/RT; P9 worded m 0, replacement m 2 (trial 2 fetches nothing), P9b with
// each file once; the browser key repeats on the second trial of every plant run.
function baseRecord() {
  return {
    part: [...pair(T1, ['gw.wasm', T1], ['core/S32', T1]), ...pair(T2, ['gw.wasm', T2], ['core/S32', T2])],
    sides: [{ trial: T1, cell: 'COLDSTART/RT', arm_id: 'K-S/C', keys: key(10, 11) },
      { trial: T2, cell: 'COLDSTART/RT', arm_id: 'K-S/C', keys: key(20, 21) }],
    worded: [...pair(P('worded', 1), ['gw.wasm', PT('worded')], ['core/S32', PT('worded')]),
      ...pair(P('worded', 2), ['gw.wasm', PT('worded')], ['core/S32', PT('worded')])],
    replacement: [...pair(P('replacement', 1), ['gw.wasm', PT('replacement')], ['core/S32', PT('replacement')]),
      ...pair(P('replacement', 2))],
    p9b: [...pair(B(1), ['gw.wasm', B(1)], ['core/S32', B(1)]), ...pair(B(2), ['gw.wasm', B(2)], ['core/S32', B(2)])],
    keys: { [P('worded', 1)]: key(30, 31), [P('worded', 2)]: key(30, 32), [P('replacement', 1)]: key(40, 41),
      [P('replacement', 2)]: key(40, 42), [B(1)]: key(50, 51), [B(2)]: key(50, 52) },
  };
}

function writeRecord(name, rec, gateRec = { gate: 'G9', gate_fault: true }) {
  const base = join(DEV, 'hand', name);
  const runDir = join(base, 'run');
  const out = join(base, 'out');
  const sealed = join(runDir, 'sealed');
  const put = (f, ls) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, ls.map((l) => JSON.stringify(l)).join('\n') + '\n'); };
  put(join(sealed, 'page', 'H.a1.fetch.jsonl'), lines(rec.part));
  put(join(sealed, 'timing', 'H.a1.side.jsonl'), rec.sides);
  put(join(sealed, 'plants', 'P9-worded', 'K-S_C.a1.fetch.jsonl'), lines(rec.worded));
  put(join(sealed, 'plants', 'P9-replacement', 'K-S_C.a1.fetch.jsonl'), lines(rec.replacement));
  put(join(sealed, 'plants', 'P9b', 'K-S_C.a1.fetch.jsonl'), lines(rec.p9b));
  mkdirSync(join(sealed, 'g9'), { recursive: true });
  writeFileSync(join(sealed, 'g9', 'plant_keys.a1.json'), JSON.stringify(rec.keys));
  mkdirSync(join(out, 'gates'), { recursive: true });
  writeFileSync(join(out, 'gates', 'g9.json'), JSON.stringify(gateRec));
  return { runDir, out };
}

const storedMain = (where, extra = {}) => g9.main({ session: 1, attempt: 1, runDir: where.runDir, out: where.out,
  arms: [KSC], cells: ['COLDSTART/RT'], plantArms: ['K-S/C'], stored: true, ...extra });

async function storedTests() {
  // The green record.
  const w0 = writeRecord('green', baseRecord());
  const c0 = await storedMain(w0);
  const r0 = readJson(join(w0.out, 'gates', 'g9.json'));
  check('stored, green record: exit 0, GREEN, P9 stands replacement and convicts, P9b convicts', c0 === 0 && r0.green === true
    && r0.p9['K-S_C'].standing === 'replacement' && r0.p9['K-S_C'].convicted === true && r0.p9b['K-S_C'].convicted === true,
    `exit ${c0}`);
  check('stored: the faulted record and its .out are moved to g9.fault.1, the new record holds reread',
    existsSync(join(w0.out, 'gates', 'g9.fault.1.json')) && r0.reread != null && /^[0-9a-f]{64}$/.test(r0.reread.g9_sha256));
  check('stored: the rows are written to sealed/g9/rows.a1.json', existsSync(join(w0.runDir, 'sealed', 'g9', 'rows.a1.json')));

  // Refused when g9.json holds no gate_fault: true.
  const wr = writeRecord('refused', baseRecord(), { gate: 'G9', gate_fault: false });
  check('stored: refused, exit 2, when g9.json holds no gate_fault: true', await storedMain(wr) === 2
    && !existsSync(join(wr.out, 'gates', 'g9.fault.1.json')));

  // A throw of readStored: the error file, nothing moved, exit 2.
  const bad = baseRecord();
  bad.sides[1].cell = 'COLDSTART/ORT';
  const wb = writeRecord('throw', bad);
  check('stored: a throw of readStored writes the .stored error file, moves nothing, exit 2', await storedMain(wb) === 2
    && existsSync(join(wb.runDir, 'sealed', 'errors', 'g9.H.a1.stored.txt'))
    && !existsSync(join(wb.out, 'gates', 'g9.fault.1.json')));

  // Finding 1 on a part trial: a mark absent, a mark doubled, a mark of another trial between its pair.
  const cases = [
    ['mark absent', (r) => { r.part = r.part.filter((e) => !(e[0] === 'close' && e[1] === T2)); }, /close absent/],
    ['mark doubled', (r) => { r.part.splice(4, 0, ['open', T2]); }, /open present 2 times/],
    ['a mark of another trial between its pair', (r) => { r.part.splice(5, 0, ['open', 'probe-K-S_C'], ['close', 'probe-K-S_C']); },
      /next mark line/],
  ];
  for (const [what, edit, re] of cases) {
    const rec = baseRecord();
    edit(rec);
    const w = writeRecord(what.replaceAll(' ', '-'), rec);
    const code = await storedMain(w);
    const out = outLines(w.out);
    const j = readJson(join(w.out, 'gates', 'g9.json'));
    check(`stored, ${what}: the fault line, no g.row for the trial, not read: 1, exit 5`, code === 5
      && out.some((l) => l.startsWith(`G9 fault: marks of trial ${T2}: `) && re.test(l))
      && !j.rows.some((x) => x.id.startsWith(T2)) && j.rows.some((x) => x.id.startsWith(T1))
      && out.includes('G9 cell COLDSTART/RT: fetch once: EXACT, keys distinct: EXACT, other files: EXACT, not read: 1')
      && j.gate_fault === true, `exit ${code}; ${out.filter((l) => /fault|cell/.test(l)).join(' | ')}`);
  }

  // Finding 2: an arm file with another trial's t= between the marks; an arm file outside every pair with its own t=.
  const q1 = baseRecord();
  q1.part[5] = ['f', 'gw.wasm', T1];
  const wq1 = writeRecord('query-inside', q1);
  const cq1 = await storedMain(wq1);
  check('stored, an arm file with another trial\'s t=: the query fault line, exit 5', cq1 === 5
    && outLines(wq1.out).includes(`G9 fault: query of trial ${T2}: gw.wasm: a line between its marks with another t=`), `exit ${cq1}`);
  const q2 = baseRecord();
  q2.part.push(['f', 'core/S32', T2]);
  const wq2 = writeRecord('query-outside', q2);
  const cq2 = await storedMain(wq2);
  check('stored, an arm file outside every pair with the trial\'s own t=: the query fault line, exit 5', cq2 === 5
    && outLines(wq2.out).includes(`G9 fault: query of trial ${T2}: core/S32: a line outside every pair with its t=`), `exit ${cq2}`);
  // A non-arm file with another trial's t=: other 1, green, no fault.
  const q3 = baseRecord();
  q3.part.splice(2, 0, ['f', 'trace_engine.wasm', T2]);
  const wq3 = writeRecord('other-file', q3);
  const cq3 = await storedMain(wq3);
  check('stored, a non-arm file with another trial\'s t=: other files 1, no fault, exit 0', cq3 === 0
    && outLines(wq3.out).includes('G9 cell COLDSTART/RT: fetch once: EXACT, keys distinct: EXACT, other files: 1')
    && !outLines(wq3.out).some((l) => l.startsWith('G9 fault')), `exit ${cq3}`);

  // Finding 3 through main: a rowI that reads green on every trial while the replacement run's m is 2.
  const w3 = writeRecord('finding-3', baseRecord());
  const green = { rowI: (tr, o) => { const r = g9.rowI(tr, o); return { ...r, ok: r.ok === null ? null : true }; } };
  const c3 = await storedMain(w3, { fns: green });
  check('stored, P9 m 2 with row (i) green on both trials: the fault line, exit 5', c3 === 5
    && outLines(w3.out).includes('G9 fault: row (i) does not show the missing fetch of P9 replacement on K-S_C'), `exit ${c3}`);

  // A P9 run not read: the not-read sector line and stands line, no g.sector call for P9, g.plant null, exit 5.
  const nr = baseRecord();
  nr.worded = nr.worded.filter((e) => !(e[0] === 'close' && e[1] === P('worded', 2)));
  const wn = writeRecord('p9-not-read', nr);
  const cn = await storedMain(wn);
  const on = outLines(wn.out);
  const jn = readJson(join(wn.out, 'gates', 'g9.json'));
  check('stored, a P9 run not read: G9 plant P9 worded K-S_C sector: not read (marks)', on.includes('G9 plant P9 worded K-S_C sector: not read (marks)'));
  check('stored, a P9 run not read: G9 plant P9 K-S_C stands: not read', on.includes('G9 plant P9 K-S_C stands: not read'));
  check('stored, a P9 run not read: no g.sector call for P9, g.plant null with undecided marks, exit 5', cn === 5
    && !on.some((l) => l.startsWith('G9 plant P9 K-S_C sector:')) && on.includes('G9 plant P9 K-S_C: not read')
    && jn.plants.some((p) => p.plant === 'P9 K-S_C' && p.convicted === null && p.undecided === 'marks' && p.sector === null)
    && jn.p9['K-S_C'].worded === null && jn.p9['K-S_C'].convicted === null, `exit ${cn}`);
}

// ===== 3. cold.mjs on the neutral module, and G9's reading of its rows (README 7.4, 9.13) =====

async function neutralTests() {
  const runDir = join(DEV, 'neutral', 'run');
  const out = join(DEV, 'neutral', 'out');
  const code = await cold.main({ session: 1, part: 'H', attempt: 1, runDir, out, rounds: 1, routes: ROUTES,
    dev: { dir: PINS }, cells: [{ name: 'COLDSTART/ORT', a: ab('NEUTRAL', 'none'), b: ab('NEUTRAL', 'none') }],
    arms: [NEUTRAL], plantArms: [] });
  check('cold.mjs on the neutral module: exit 0', code === 0, `exit ${code}`);
  const raw = readJsonl(join(out, 'timing', 'H.a1.raw.jsonl'));
  const side = readJsonl(join(out, 'timing', 'H.a1.side.jsonl'));
  const whole = readJsonl(join(runDir, 'sealed', 'timing', 'H.a1.side.jsonl'));
  check('neutral: 12 raw lines (one round), every one digest_ok', raw.length === 12 && raw.every((l) => l.digest_ok === true));
  check('neutral: the committed side lines carry no clock and no keys; the sealed ones carry the keys',
    side.length === 12 && side.every((l) => l.t_start === null && l.keys === null && 'steal_delta' in l)
    && whole.length === 12 && whole.every((l) => l.keys != null && /^H\.a1\.\d{4}$/.test(l.trial)));
  const split = g9.splitMarks(readJsonl(join(runDir, 'sealed', 'page', 'H.a1.fetch.jsonl')));
  check('neutral: every trial lies between its two marks, the probe too, nothing broken', split.broken.length === 0
    && split.trials.size === 13 && whole.every((l) => split.trials.has(l.trial)));
  const rec = readJson(join(out, 'parts', 'H.a1.json'));
  check('neutral: the part record is complete, with no probe time (no ORT or RT probe)', rec.status === 'complete'
    && rec.first_run.length === 0 && rec.hour.verdict === 'within the bound' && rec.hour.estimate_s === null);
  check('neutral: the hour estimate and the probe time lie in sealed/hour/H.json',
    existsSync(join(runDir, 'sealed', 'hour', 'H.json')) && readJson(join(runDir, 'sealed', 'hour', 'H.json')).a1 != null);
  let arg = null;
  const res = await g9.readStored({ runDir, session: 1, attempt: 1, arms: [NEUTRAL], cells: ['COLDSTART/ORT'], plantArms: [],
    onSectors: (a) => { arg = a; } });
  check('neutral: G9 reads every trial: fetch once, keys distinct, other files EXACT, none unread',
    same(res.cells['COLDSTART/ORT'], { fetch_once: 0, keys_distinct: 0, other_files: 0, not_read: 0 }) && res.faults.length === 0
    && res.trials.length === 12 && same(arg, { p9: {} }), JSON.stringify(res.cells));
}

// ===== 4. cold.mjs on K-S/C A against A' on S32; G9 with P9 and P9b on K-S/C (README 12, row D2) =====

async function kscTests() {
  const runDir = join(DEV, 'ksc', 'run');
  const out = join(DEV, 'ksc', 'out');
  const code = await cold.main({ session: 1, part: 'H', attempt: 1, runDir, out, rounds: 1, routes: ROUTES,
    dev: { dir: PINS }, cells: [{ name: 'COLDSTART/RT', a: ab('K-S/C', 'S32'), b: ab('K-S/C', 'S32') }],
    arms: [KSC], plantArms: ['K-S/C'] });
  check('cold.mjs on K-S/C A against A\' on S32: exit 0', code === 0, `exit ${code}`);
  const raw = readJsonl(join(out, 'timing', 'H.a1.raw.jsonl'));
  const whole = readJsonl(join(runDir, 'sealed', 'timing', 'H.a1.side.jsonl'));
  check('K-S/C: 12 trials, each tied by its stored logits to S32\'s pin on T2 (E-step0)', raw.length === 12
    && raw.every((l) => l.digest_ok === true) && whole.every((l) => l.tie === 'E-step0' && l.digest_ok === true
    && existsSync(join(runDir, 'cold', `${l.trial}.logits`))));
  const split = g9.splitMarks(readJsonl(join(runDir, 'sealed', 'page', 'H.a1.fetch.jsonl')));
  check('K-S/C: each trial fetched gw.wasm and core/S32 once, status 200, with its own t=, between its marks',
    whole.every((l) => { const t = split.trials.get(l.trial); return t != null && t.fetches.length === 2
      && t.fetches.every((f) => f.status === 200 && f.trial === l.trial); }));

  const g9code = await g9.main({ session: 1, attempt: 1, runDir, out, arms: [KSC], cells: ['COLDSTART/RT'],
    plantArms: ['K-S/C'], routes: ROUTES });
  const j = readJson(join(out, 'gates', 'g9.json'));
  const o = outLines(out);
  const p = j.p9['K-S_C'];
  seen('gates/g9.mjs', 'm, P9 worded (K-S/C with the pinned S32 in place of S32Z)', 'P9 K-S_C', p.worded?.m);
  seen('gates/g9.mjs', 'm, P9 replacement (K-S/C with the pinned S32 in place of S32Z)', 'P9 K-S_C', p.replacement?.m);
  check('G9 on the K-S/C run: exit 0, GREEN', g9code === 0 && j.green === true, `exit ${g9code}; ${o.join(' | ')}`);
  check('G9: the part\'s rows read: fetch once, keys distinct and other files EXACT',
    o.includes('G9 cell COLDSTART/RT: fetch once: EXACT, keys distinct: EXACT, other files: EXACT') && j.red_rows === 0);
  check('P9 worded: m 0 with row (i) green on both trials', p.worded != null && p.worded.m === 0 && same(p.worded.row_i, [true, true]),
    JSON.stringify(p.worded));
  check('P9 replacement: m 2 with row (i) red on its second trial', p.replacement != null && p.replacement.m === 2
    && p.replacement.row_i[1] === false, JSON.stringify(p.replacement));
  check('row (ii) red on the second trial of every plant run', p.worded?.row_ii[1] === false
    && p.replacement?.row_ii[1] === false && j.p9b['K-S_C'].row_ii?.[1] === false, JSON.stringify({ p, b: j.p9b }));
  // README 9.13 and 2.7: one label per arm, the label of that arm's g.plant call; every g.note line of a plant names
  // the arm; finish reads the plants.
  const plantLines = o.filter((l) => l.startsWith('G9 plant ') || l.startsWith('G9 RED plant '));
  check('every plant line G9 printed names the arm K-S_C', plantLines.length > 0 && plantLines.every((l) => l.includes('K-S_C')),
    plantLines.join(' | '));
  check('one label per plant on the arm, the g.plant label: P9 K-S_C with 8 rows, P9b K-S_C with 4 rows',
    same(j.plants.map((x) => [x.plant, x.rows.length]), [['P9 K-S_C', 8], ['P9b K-S_C', 4]]), JSON.stringify(j.plants.map((x) => [x.plant, x.rows.length])));
  check('finish reads the plants: P9 K-S_C sector 2 convicted, P9b K-S_C sector 1 convicted',
    same(j.plants.map((x) => [x.plant, x.sector?.count, x.convicted]), [['P9 K-S_C', 2, true], ['P9b K-S_C', 1, true]]),
    JSON.stringify(j.plants.map((x) => [x.plant, x.sector, x.convicted])));
  const beside = readJsonl(join(out, 'timing', 'beside.jsonl'));
  check('P9 second loads appended beside, ms null while the guard is closed', beside.length === 2
    && beside.every((b) => b.what === 'P9 second load' && b.ms === null && b.part === 'H' && b.attempt === 1)
    && same(beside.map((b) => b.run), ['worded', 'replacement']));
  check('no line G9 printed holds a time or a process key', !o.some((l) => /t_ms|ms\b|pid/.test(l)));
  const logs = [join(runDir, 'sealed', 'page', 'H.a1.fetch.jsonl'),
    ...['P9-worded', 'P9-replacement', 'P9b'].map((d) => join(runDir, 'sealed', 'plants', d, 'K-S_C.a1.fetch.jsonl'))];
  check('no tolerance arm\'s file is fetched in any log', logs.every((f) => readJsonl(f).every((l) => !/^\/f\/(ort|rt|ks|graph|dense)\//.test(l.path))));
  return { runDir, out };
}

// ===== 5. readStored twice, and with a rowI that throws before onSectors has returned (README 9.13) =====

async function rereadTests({ runDir }) {
  const args = [];
  const call = () => g9.readStored({ runDir, session: 1, attempt: 1, arms: [KSC], cells: ['COLDSTART/RT'],
    plantArms: ['K-S/C'], onSectors: (a) => { args.push(a); } });
  const a = await call();
  const b = await call();
  check('readStored twice: the same return and the same argument', same(a, b) && args.length === 2 && same(args[0], args[1]));
  const v = a.p9['K-S_C'];
  const verdict = g9.p9Verdict({ worded: v.worded && { m: v.worded.m, rowI: v.worded.row_i, rowII: v.worded.row_ii },
    replacement: v.replacement && { m: v.replacement.m, rowI: v.replacement.row_i, rowII: v.replacement.row_ii } });
  check('readStored: the standing in its argument agrees with p9Verdict\'s', args[0].p9['K-S_C'].standing === verdict.standing,
    `${args[0].p9['K-S_C'].standing} ${verdict.standing}`);
  let returned = false;
  const rowI = (tr, o) => {
    if (!returned) throw new Error('rowI called before onSectors returned');
    return g9.rowI(tr, o);
  };
  let threw = null;
  try {
    await g9.readStored({ runDir, session: 1, attempt: 1, arms: [KSC], cells: ['COLDSTART/RT'], plantArms: ['K-S/C'],
      onSectors: async () => { await sleep(20); returned = true; }, fns: { rowI } });
  } catch (e) { threw = e; }
  check('readStored with a rowI that throws before onSectors has returned completes', threw == null, threw?.message);
}

// ----- run -----

const leftover = () => procfs.descendants(process.pid).filter((d) => !/^taskset|^ps\b/.test(d.comm));
try {
  pureTests();
  await storedTests();
  await neutralTests();
  const k = await kscTests();
  await rereadTests(k);
} catch (e) {
  check('the test ran to its end', false, e.stack);
}
await sleep(300);
const left = leftover();
check('no process of this test is left running', left.length === 0, left.map((d) => `${d.pid} ${d.comm}`).join('; '));
check('no profile directory is left', ['neutral', 'ksc'].every((d) => !existsSync(join(DEV, d, 'run', 'profiles'))
  || readdirSync(join(DEV, d, 'run', 'profiles')).length === 0));
console.log(`d2: ${nOk} ok, ${nFail} FAIL`);
process.exit(nFail === 0 ? 0 : 1);
