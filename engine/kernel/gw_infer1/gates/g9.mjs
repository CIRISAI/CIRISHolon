// gates/g9.mjs: G9 cold start (README 9.13 whole; 9.0, 9.1, 2.7, 6.1, 7.9, 8, 11.1; stake section 8, G9, P9 and P9b;
// Amendment 1, item 1, points 1 to 7). Node only, run under `taskset -c 0,1 nice -n 19`, inside part H.
//
//   node gates/g9.mjs --session <n> --attempt <k> --out $R            the plant runs, then every row from the stored files
//   node gates/g9.mjs --stored --session <n> --attempt <k> --out $R   the reread after a mend: no server, browser or plant
//
// Order (README 9.13, "Order"): every plant run first (on each plant arm in the order given, P9 `worded`, P9
// `replacement`, then P9b), then `readStored`, which splits every stored log by its marks, computes every P9 run's `m`
// and the plant that stands, calls `onSectors` (main prints the sectors and the standing plants there), and only then
// reads a row. G9 prints no process key, no `t_ms` and no time; an error's text goes to $RUN/sealed/errors/ only.
//
// The development options (README 12: refused while the guard is open): `routes`, the plant servers' routes object in
// place of the committed lists'; `fns`, passed to readStored (README 12, row D2: the case of a P9 run with `m >= 1` and
// row (i) green on both trials is reached through main by a rowI that reads green).

import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as driver from '../page/driver.mjs';
import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as plant from '../lib/plant.mjs';
import { gate } from '../lib/gate.mjs';
import { state, timedRecord } from '../lib/guard.mjs';
import { coreOf, keySet, stakedRoutes, trialOnPage } from '../timing/cold.mjs';

const usage = 'usage: node gates/g9.mjs [--stored] --session <n> --attempt <k> --out <$R>';
const PART = 'H';
const RUNS = ['worded', 'replacement'];
const PLANT_EDIT = Object.freeze({ file: 'page/server.mjs', find: "res.setHeader('Cache-Control', 'no-store'); // PLANT-P9",
  replace: "res.setHeader('Cache-Control', 'max-age=3600'); // PLANT-P9" });

const sha = (b) => createHash('sha256').update(b).digest('hex');
const fileKey = (l) => decodeURIComponent(l.path.slice(3));
const isFetch = (l) => l.method === 'GET' && typeof l.path === 'string' && l.path.startsWith('/f/');
const countOr = (n) => (n === 0 ? 'EXACT' : String(n));

// ----- the three pure functions (README 9.13) -----

// splitMarks(lines) -> {trials: Map<key, {open, close, fetches}>, broken: [{k, why}], outside: [line]}. Lines are taken
// in the order of `n`. A trial's pair is its `open` line and the next mark line after it, its own `close`; its fetches
// are the GET /f/ lines whose `n` lies between the two. `outside` holds the GET /f/ lines between no pair.
export function splitMarks(lines) {
  const sorted = [...lines].sort((a, b) => a.n - b.n);
  const marks = sorted.filter((l) => l.mark != null);
  const byKey = new Map();
  marks.forEach((m, i) => {
    if (!byKey.has(m.mark.k)) byKey.set(m.mark.k, { opens: [], closes: [] });
    byKey.get(m.mark.k)[m.mark.at === 'open' ? 'opens' : 'closes'].push(i);
  });
  const trials = new Map();
  const broken = [];
  for (const [k, e] of byKey) {
    let why = null;
    if (e.opens.length === 0) why = 'open absent';
    else if (e.opens.length > 1) why = `open present ${e.opens.length} times`;
    else if (e.closes.length === 0) why = 'close absent';
    else if (e.closes.length > 1) why = `close present ${e.closes.length} times`;
    else {
      const next = marks[e.opens[0] + 1];
      if (next == null || next.mark.k !== k || next.mark.at !== 'close') why = 'the next mark line after its open is not its own close';
    }
    if (why != null) { broken.push({ k, why }); continue; }
    trials.set(k, { open: marks[e.opens[0]].n, close: marks[e.opens[0] + 1].n, fetches: [] });
  }
  const pairs = [...trials.values()];
  const outside = [];
  for (const l of sorted) {
    if (!isFetch(l)) continue;
    const p = pairs.find((x) => l.n > x.open && l.n < x.close);
    if (p) p.fetches.push(l); else outside.push(l);
  }
  return { trials, broken, outside };
}

// rowI(trial, {files, t, outside}) -> {ok, missing, doubled, other, query} (README 9.13, row (i)). `ok` is true when every
// file of the arm has exactly one line among the trial's fetches and that line's status is 200; `other` counts the
// fetches of files outside the arm's list. With `t` given (a trial whose URLs carry a query of its own), `query` lists
// the arm's files with a line between the marks whose `t=` is not `t`, or a line in `outside` whose `t=` is `t`
// (finding 2); `ok` is then null.
export function rowI(trial, { files, t, outside }) {
  const missing = [];
  const doubled = [];
  let ok = true;
  for (const f of files) {
    const ls = trial.fetches.filter((l) => fileKey(l) === f);
    if (ls.length === 0) missing.push(f);
    if (ls.length > 1) doubled.push(f);
    if (ls.length !== 1 || ls[0].status !== 200) ok = false;
  }
  const other = trial.fetches.filter((l) => !files.includes(fileKey(l))).length;
  const query = [];
  if (t != null) {
    for (const f of files) {
      const inside = trial.fetches.some((l) => fileKey(l) === f && l.trial !== t);
      const out = (outside ?? []).some((l) => fileKey(l) === f && l.trial === t);
      if (inside || out) query.push(f);
    }
  }
  return { ok: query.length > 0 ? null : ok, missing, doubled, other, query };
}

// The plant that stands on an arm from the two `m` alone (README 9.13, P9): `worded` when its m >= 1, else
// `replacement` when its m >= 1, else `none`; null when a run is not read.
function standingOf(mWorded, mReplacement) {
  if (mWorded == null || mReplacement == null) return null;
  return mWorded >= 1 ? 'worded' : mReplacement >= 1 ? 'replacement' : 'none';
}

// p9Verdict({worded, replacement}) -> {standing, convicted, faults} (README 9.13). In the input `true` is green; a run is
// null when a trial of it holds finding 1 (its fault reads why 'marks'). A run read with m >= 1 and row (i) green on
// both trials is finding 3 (why 'row (i)'). Either run null gives standing and convicted null; both read with neither
// m >= 1 give 'none' and false (Amendment 1, item 1, point 5); otherwise the standing run convicts when G9 is red on it,
// on row (i) or row (ii) of either trial (the stake's "G9 FAILS if it stays green").
export function p9Verdict({ worded, replacement }) {
  const runs = { worded, replacement };
  const faults = [];
  for (const run of RUNS) {
    const r = runs[run];
    if (r == null) faults.push({ run, why: 'marks' });
    else if (r.m >= 1 && r.rowI.every((x) => x === true)) faults.push({ run, why: 'row (i)' });
  }
  const standing = standingOf(worded?.m ?? null, replacement?.m ?? null);
  if (standing == null) return { standing: null, convicted: null, faults };
  if (standing === 'none') return { standing, convicted: false, faults };
  const r = runs[standing];
  return { standing, convicted: ![...r.rowI, ...r.rowII].every((x) => x === true), faults };
}

// ----- reading the stored files -----

const readLines = (f) => (existsSync(f)
  ? readFileSync(f, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l)) : []);

// The plant runs of one arm, in their running order (README 9.13): P9 `worded`, P9 `replacement`, then P9b. A P9 run's
// two trials share the URL query `P9-<run>-<arm dir>`, on which no query is read; P9b's carry their own keys.
function plantRunsOf(arm) {
  const d = arm.dir;
  return [
    ...RUNS.map((run) => ({ label: `P9 ${d}`, plant: 'P9', run, pdir: `P9-${run}`,
      keys: [1, 2].map((i) => `P9-${run}-${d}.${i}`), t: () => null })),
    { label: `P9b ${d}`, plant: 'P9b', run: null, pdir: 'P9b', keys: [1, 2].map((i) => `P9b-${d}.${i}`), t: (k) => k },
  ];
}

// The finding 1 of a trial key in a split log: its entry in `broken`, or both marks absent.
const marksFault = (split, key) => split.broken.find((b) => b.k === key)?.why
  ?? (split.trials.has(key) ? null : 'open and close absent');

// What finding 2 found on a file (README 9.13): a line between the marks with another `t=`, or one outside with its own.
function queryWhat(trial, outside, f, t) {
  if (trial.fetches.some((l) => fileKey(l) === f && l.trial !== t)) return 'a line between its marks with another t=';
  return 'a line outside every pair with its t=';
}

// m of a P9 run (README 9.13): pairs of a trial and a file, over the two trials and the arm's files, with no line of
// status 200 for that file among that trial's fetches.
const missingOf = (trials, files) => trials.reduce((n, tr) => n
  + files.filter((f) => !tr.fetches.some((l) => fileKey(l) === f && l.status === 200)).length, 0);

// readStored({runDir, session, attempt, arms, cells, plantArms, onSectors, fns}) -> {cells, trials, plants, p9, p9b,
// faults} (README 9.13). It reads part H's log and side lines and every plant run's log and keys of the attempt, splits
// every log, computes every P9 run's m and the standing plant, awaits onSectors({p9: {<arm dir>: {worded, replacement,
// standing}}}), and only then calls fns.rowI. It writes and prints nothing.
export async function readStored({ runDir, session, attempt, arms, cells, plantArms, onSectors, fns = { rowI } }) {
  if (!Number.isInteger(session) || session < 1) throw new Error(`g9: session ${session}`);
  if (!Number.isInteger(attempt) || attempt < 1) throw new Error(`g9: attempt ${attempt}`);
  const where = paths.at(runDir);
  const armOf = (id) => {
    const a = arms.find((x) => x.id === id);
    if (a == null) throw new Error(`g9: arm ${id} has no files`);
    return a;
  };

  // Part H: the fetch log and the whole side lines, each trial's cell, arm and keys (README 3.6, 6.1).
  const partSplit = splitMarks(readLines(join(where.sealed(), 'page', `${PART}.a${attempt}.fetch.jsonl`)));
  const sides = readLines(join(where.sealed(), 'timing', `${PART}.a${attempt}.side.jsonl`))
    .filter((s) => typeof s.trial === 'string')
    .sort((a, b) => Number(a.trial.split('.').pop()) - Number(b.trial.split('.').pop()));
  for (const s of sides) {
    if (!cells.includes(s.cell)) throw new Error(`g9: trial ${s.trial} is of cell ${s.cell}, not a cell of the part`);
    if (s.keys == null) throw new Error(`g9: trial ${s.trial} has no keys`);
  }

  // The plant runs: each run's own log, split; the keys of every plant trial.
  const keysFile = join(where.sealed(), 'g9', `plant_keys.a${attempt}.json`);
  const plantKeys = plantArms.length > 0 ? JSON.parse(readFileSync(keysFile, 'utf8')) : {};
  const plantRuns = [];
  for (const id of plantArms) {
    const arm = armOf(id);
    for (const pr of plantRunsOf(arm)) {
      const split = splitMarks(readLines(join(where.sealed(), 'plants', pr.pdir, `${arm.dir}.a${attempt}.fetch.jsonl`)));
      const marks = pr.keys.map((k) => ({ k, why: marksFault(split, k) })).filter((x) => x.why != null);
      plantRuns.push({ ...pr, arm, split, marks, m: null });
    }
  }
  const sectors = { p9: {} };
  for (const id of plantArms) {
    const arm = armOf(id);
    const entry = {};
    for (const pr of plantRuns.filter((x) => x.arm.id === id && x.plant === 'P9')) {
      if (pr.marks.length === 0) pr.m = missingOf(pr.keys.map((k) => pr.split.trials.get(k)), arm.files);
      entry[pr.run] = pr.m;
    }
    entry.standing = standingOf(entry.worded, entry.replacement);
    sectors.p9[arm.dir] = entry;
  }
  await onSectors(sectors);

  // Rows of the part's trials, in their order. A trial with finding 1 or 2 gets no row; its keys still enter row (ii)
  // of every later trial (README 9.13, "every earlier trial").
  const faults = [];
  const seen = new Set();
  const repeats = (keys) => {
    const ks = keySet(keys);
    const rep = ks.some((x) => seen.has(x));
    for (const x of ks) seen.add(x);
    return rep;
  };
  const trials = [];
  for (const s of sides) {
    const key = s.trial;
    const arm = armOf(s.arm_id);
    const rowII = !repeats(s.keys);
    const why = marksFault(partSplit, key);
    if (why != null) {
      faults.push(`marks of trial ${key}: ${why}`);
      trials.push({ key, cell: s.cell, arm: arm.id, read: false, why: 'marks', row_i: null, row_ii: null, other: null });
      continue;
    }
    const tr = partSplit.trials.get(key);
    const r = fns.rowI(tr, { files: arm.files, t: key, outside: partSplit.outside });
    if (r.query.length > 0) {
      for (const f of r.query) faults.push(`query of trial ${key}: ${f}: ${queryWhat(tr, partSplit.outside, f, key)}`);
      trials.push({ key, cell: s.cell, arm: arm.id, read: false, why: 'query', row_i: null, row_ii: null, other: null });
      continue;
    }
    trials.push({ key, cell: s.cell, arm: arm.id, read: true, why: null, row_i: r.ok === true, row_ii: rowII, other: r.other });
  }

  // Rows of the plant trials, in the running order; row (ii) against every trial of the part and every earlier plant
  // trial, the first trial of its own run included (README 9.13, row (ii)).
  const plants = [];
  const p9 = {};
  const p9b = {};
  for (const pr of plantRuns) {
    const rows = [];
    let query = false;
    for (const [i, k] of pr.keys.entries()) {
      if (plantKeys[k] == null) throw new Error(`g9: plant trial ${k} has no keys`);
      const rowII = !repeats(plantKeys[k]);
      if (pr.marks.length > 0) continue;
      const tr = pr.split.trials.get(k);
      const r = fns.rowI(tr, { files: pr.arm.files, t: pr.t(k), outside: pr.split.outside });
      if (r.query.length > 0) {
        query = true;
        for (const f of r.query) faults.push(`query of trial ${k}: ${f}: ${queryWhat(tr, pr.split.outside, f, k)}`);
        continue;
      }
      rows.push({ trial: i + 1, key: k, row_i: r.ok === true, row_ii: rowII, other: r.other });
    }
    for (const x of pr.marks) faults.push(`marks of trial ${x.k}: ${x.why}`);
    const read = pr.marks.length === 0 && !query;
    if (read) for (const r of rows) plants.push({ label: pr.label, run: pr.run, ...r });
    if (pr.plant === 'P9') {
      p9[pr.arm.dir] ??= {};
      p9[pr.arm.dir][pr.run] = read ? { m: pr.m, row_i: rows.map((r) => r.row_i), row_ii: rows.map((r) => r.row_ii) } : null;
    } else {
      p9b[pr.arm.dir] = read
        ? { row_i: rows.map((r) => r.row_i), row_ii: rows.map((r) => r.row_ii),
          convicted: ![...rows.map((r) => r.row_i), ...rows.map((r) => r.row_ii)].every((x) => x === true), undecided: null }
        : { row_i: null, row_ii: null, convicted: null, undecided: pr.marks.length > 0 ? 'marks' : 'query' };
    }
  }
  for (const id of plantArms) {
    const d = armOf(id).dir;
    const v = p9Verdict({ worded: p9[d].worded && { m: p9[d].worded.m, rowI: p9[d].worded.row_i, rowII: p9[d].worded.row_ii },
      replacement: p9[d].replacement && { m: p9[d].replacement.m, rowI: p9[d].replacement.row_i, rowII: p9[d].replacement.row_ii } });
    Object.assign(p9[d], { standing: v.standing, convicted: v.convicted, faults: v.faults });
    for (const f of v.faults.filter((x) => x.why === 'row (i)')) faults.push(`row (i) does not show the missing fetch of P9 ${f.run} on ${d}`);
  }

  // Per cell: the counts of trials whose row (i) or row (ii) is red, of trials with another file, and of trials not read.
  const cellCounts = {};
  for (const c of cells) {
    const ts = trials.filter((t) => t.cell === c);
    const read = ts.filter((t) => t.read);
    cellCounts[c] = { fetch_once: read.filter((t) => !t.row_i).length, keys_distinct: read.filter((t) => !t.row_ii).length,
      other_files: read.filter((t) => t.other > 0).length, not_read: ts.length - read.length };
  }
  return { cells: cellCounts, trials, plants, p9, p9b, faults };
}

// ----- the plant runs (README 9.13, P9 and P9b) -----

// Each run has a server of its own: store $RUN/plants/<plant dir>/store.a<k>, logs
// $RUN/sealed/plants/<plant dir>/<arm dir>.a<k>.{fetch,put}.jsonl. The replacement is served by a copy of the server whose
// `// PLANT-P9` line sends `max-age=3600` (lib/plant.mjs). P9's second trial's time goes beside (README 7.9), and no
// other plant trial's time is kept. The trials' keys go to $RUN/sealed/g9/plant_keys.a<k>.json.
async function plantRuns({ session, attempt, runDir, out, arms, plantArms, routes }) {
  const where = paths.at(runDir);
  const keysFile = join(where.sealed(), 'g9', `plant_keys.a${attempt}.json`);
  const fresh = (f) => {
    if (existsSync(f)) throw Object.assign(new Error('g9: a file of the attempt exists'), { file: f });
    return f;
  };
  fresh(keysFile);
  const copy = await plant.copy({ plant: 'P9-replacement', session, files: ['page/server.mjs'], edits: [PLANT_EDIT],
    root: where.root() });
  const keys = {};
  const pageUrl = (srv, t) => `${srv.url}/page/host.html?s=${session}&p=${PART}&t=${encodeURIComponent(t)}`;
  const server = (pdir, arm, serverFile) => {
    const base = join(where.sealed(), 'plants', pdir, `${arm.dir}.a${attempt}`);
    return driver.startServer({ routes, store: join(where.root(), 'plants', pdir, `store.a${attempt}`),
      log: fresh(`${base}.fetch.jsonl`), putlog: fresh(`${base}.put.jsonl`), ...(serverFile ? { serverFile } : {}) });
  };
  for (const id of plantArms) {
    const arm = arms.find((a) => a.id === id);
    if (arm == null) throw new Error(`g9: plant arm ${id} has no files`);
    for (const run of RUNS) {
      const pdir = `P9-${run}`;
      const srv = await server(pdir, arm, run === 'replacement' ? join(copy, 'page', 'server.mjs') : null);
      try {
        // Amendment 1, item 1: launch persistent with the cache switch never set; per trial mark open, newPage, open,
        // cold, keys, closePage, mark close; then close. Both trials carry t=P9-<run>-<arm dir>.
        const sess = await driver.launch({ mode: 'persistent', cacheDisabled: false,
          profileDir: join(where.root(), 'plants', pdir, `profile.${arm.dir}.a${attempt}`) });
        try {
          const t = `P9-${run}-${arm.dir}`;
          for (const i of [1, 2]) {
            const k = `${t}.${i}`;
            await driver.mark(srv.url, k, 'open');
            const tab = await driver.newPage(sess, { cacheDisabled: false });
            await driver.open(tab, pageUrl(srv, t));
            const r = await trialOnPage(tab, arm, { t, trial: k, cell: null });
            keys[k] = await driver.keys(sess);
            await driver.closePage(tab);
            await driver.mark(srv.url, k, 'close');
            // README 7.9, 9.13: the second load beside, deciding nothing; its `ms` is written only when the guard is
            // open (README 3.3, 12: no time is recorded before the instrument commit).
            if (i === 2) {
              const f = join(paths.record(out), 'timing', 'beside.jsonl');
              mkdirSync(dirname(f), { recursive: true });
              appendFileSync(f, JSON.stringify({ session, part: PART, attempt, what: 'P9 second load', arm: arm.id,
                core: coreOf(arm), seq: 'T2', threads: r.info?.threads ?? null, pass: 2,
                ms: timedRecord() ? r.ms : null, distance_from_TRUE: null, run }) + '\n');
            }
          }
        } finally {
          await driver.close(sess);
        }
      } finally {
        await srv.stop();
      }
    }
    // P9b: one browser process, two trials as two contexts with unique URLs, the cache switch set, the committed server.
    const srv = await server('P9b', arm, null);
    try {
      const sess = await driver.launch({ mode: 'contexts' });
      try {
        for (const i of [1, 2]) {
          const k = `P9b-${arm.dir}.${i}`;
          await driver.mark(srv.url, k, 'open');
          const tab = await driver.newTrialContext(sess, { cacheDisabled: true });
          await driver.open(tab, pageUrl(srv, k));
          await trialOnPage(tab, arm, { t: k, trial: k, cell: null });
          keys[k] = await driver.keys(sess);
          await driver.closeContext(tab);
          await driver.mark(srv.url, k, 'close');
        }
      } finally {
        await driver.close(sess);
      }
    } finally {
      await srv.stop();
    }
  }
  mkdirSync(dirname(keysFile), { recursive: true });
  writeFileSync(keysFile, JSON.stringify(keys, null, 1) + '\n');
}

// ----- main -----

// onSectors of main (README 9.13): per plant arm, each P9 run's sector line or `not read (marks)`, the plant that stands
// and P9's g.sector with the standing form's m (0 when none stands; no call when not read), then P9b's g.sector.
function sectorsPrinter(g, arms, plantArms) {
  return (arg) => {
    for (const id of plantArms) {
      const arm = arms.find((a) => a.id === id);
      const d = arm.dir;
      const k = arm.files.length;
      const e = arg.p9[d];
      for (const run of RUNS) {
        if (e[run] == null) g.note(`G9 plant P9 ${run} ${d} sector: not read (marks)`);
        else g.note(`G9 plant P9 ${run} ${d} sector: ${k} files of the arm, ${2 * k} fetches by two trials with no cache, missing fetches: ${e[run]}`);
      }
      if (e.standing == null) {
        g.note(`G9 plant P9 ${d} stands: not read`);
      } else {
        g.note(`G9 plant P9 ${d} stands: ${e.standing}`);
        g.sector(`P9 ${d}`, 'missing fetches of the standing run', e.standing === 'none' ? 0 : e[e.standing]);
      }
      g.sector(`P9b ${d}`, 'trials after the first in one browser process', 1);
    }
  };
}

// The rows, the cell lines, the plant rows, the plants and the faults, in that order (README 9.13).
function report(g, res, { arms, cells, plantArms }) {
  g.quiet(true);
  for (const t of res.trials.filter((x) => x.read)) {
    g.row(`${t.key} row (i)`, t.row_i, `${t.cell} trial ${t.key} row (i) fetch once`);
    g.row(`${t.key} row (ii)`, t.row_ii, `${t.cell} trial ${t.key} row (ii) keys distinct`);
  }
  g.quiet(false);
  for (const c of cells) {
    const n = res.cells[c];
    g.note(`G9 cell ${c}: fetch once: ${countOr(n.fetch_once)}, keys distinct: ${countOr(n.keys_distinct)}, other files: `
      + `${countOr(n.other_files)}${n.not_read > 0 ? `, not read: ${n.not_read}` : ''}`);
  }
  g.set('cells', res.cells);
  for (const p of res.plants) {
    const id = p.run != null ? `${p.run} trial ${p.trial}` : `trial ${p.trial}`;
    g.plantRow(p.label, `${id} row (i)`, p.row_i, 'fetch once');
    g.plantRow(p.label, `${id} row (ii)`, p.row_ii, 'keys distinct');
  }
  for (const id of plantArms) {
    const d = arms.find((a) => a.id === id).dir;
    const v = res.p9[d];
    if (v.convicted == null) g.plant(`P9 ${d}`, null, { undecided: 'marks' });
    else g.plant(`P9 ${d}`, v.convicted);
    const b = res.p9b[d];
    if (b.convicted == null) g.plant(`P9b ${d}`, null, { undecided: b.undecided });
    else g.plant(`P9b ${d}`, b.convicted);
  }
  for (const f of res.faults) g.fault(f);
  g.set('p9', res.p9);
  g.set('p9b', Object.fromEntries(Object.entries(res.p9b).map(([d, b]) => [d, { row_i: b.row_i, row_ii: b.row_ii, convicted: b.convicted }])));
}

// README 8, "Errors", for --stored's throw: the text to the error file only, the class and file printed; no g.error.
function storedError(errorFile, e) {
  let target = errorFile;
  for (let j = 1; existsSync(target); j++) target = errorFile.replace(/\.txt$/, `.${j}.txt`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${e?.name ?? 'Error'}: ${e?.message ?? e}\n${e?.stack ?? ''}\n`);
  let file = '-';
  if (typeof e?.file === 'string') { try { file = paths.rel(e.file); } catch { file = '-'; } }
  console.log(`G9 error: ${e?.name ?? 'Error'}: ${file}`);
}

// README 11.1: --stored moves g9.json and g9.out to g9.fault.<j>.{json,out} and the rows to rows.a<k>.fault.<j>.json,
// j the first free number from 1.
function moveFaulted(gfile, rowsFile) {
  const at = (j) => gfile.replace(/\.json$/, `.fault.${j}.json`);
  let j = 1;
  while (existsSync(at(j))) j++;
  renameSync(gfile, at(j));
  const outFile = gfile.replace(/\.json$/, '.out');
  if (existsSync(outFile)) renameSync(outFile, gfile.replace(/\.json$/, `.fault.${j}.out`));
  if (existsSync(rowsFile)) renameSync(rowsFile, rowsFile.replace(/\.json$/, `.fault.${j}.json`));
}

// main(opts) -> exit code. opts: {session, attempt, runDir, out, arms, cells, plantArms, stored?, routes?, fns?}.
export async function main(opts) {
  const { session, attempt, runDir, out, arms, cells, plantArms } = opts;
  if (![1, 2, 3].includes(session) || !Number.isInteger(attempt) || attempt < 1 || typeof runDir !== 'string'
    || typeof out !== 'string' || !Array.isArray(arms) || !Array.isArray(cells) || !Array.isArray(plantArms)) {
    console.log(usage);
    return 2;
  }
  if ((opts.routes != null || opts.fns != null) && state().open) {
    console.log('g9: a development option while the guard is open (README 12)');
    return 2;
  }
  const where = paths.at(runDir);
  const stored = opts.stored === true;
  const errorFile = join(where.sealed(), 'errors', `g9.${PART}.a${attempt}${stored ? '.stored' : ''}.txt`);
  const gfile = paths.gateFile(out, 'G9');
  const rowsFile = join(where.sealed(), 'g9', `rows.a${attempt}.json`);
  if (stored) {
    let rec = null;
    try { rec = JSON.parse(readFileSync(gfile, 'utf8')); } catch { rec = null; }
    if (rec == null || rec.gate_fault !== true) {
      console.log('g9: --stored: gates/g9.json holds no gate_fault: true');
      return 2;
    }
  }
  const g = gate({ name: 'G9', session, part: null, out, sealed: true, runDir, errorFile, exit: false });
  if (!stored) {
    try {
      await plantRuns({ session, attempt, runDir, out, arms, plantArms, routes: opts.routes ?? stakedRoutes() });
    } catch (e) {
      return g.error(e);
    }
  }
  let res;
  try {
    res = await readStored({ runDir, session, attempt, arms, cells, plantArms, onSectors: sectorsPrinter(g, arms, plantArms),
      fns: opts.fns ?? { rowI } });
  } catch (e) {
    if (stored) { storedError(errorFile, e); return 2; }
    return g.error(e);
  }
  try {
    if (stored) {
      moveFaulted(gfile, rowsFile);
      g.set('reread', { commit: process.env.GW_INFER1_INSTRUMENT_COMMIT ?? null,
        g9_sha256: sha(readFileSync(fileURLToPath(import.meta.url))) });
    }
    report(g, res, { arms, cells, plantArms });
    mkdirSync(dirname(rowsFile), { recursive: true });
    writeFileSync(rowsFile, JSON.stringify({ trials: res.trials, plants: res.plants }, null, 1) + '\n');
  } catch (e) {
    return g.error(e);
  }
  return g.finish();
}

export function parse(argv) {
  const o = { stored: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = argv[i + 1];
    if (a === '--stored') { o.stored = true; continue; }
    if (a === '--session' && v != null) { o.session = Number(argv[++i]); continue; }
    if (a === '--attempt' && v != null) { o.attempt = Number(argv[++i]); continue; }
    if (a === '--out' && v != null) { o.out = argv[++i]; continue; }
    throw new Error(`${usage} (at ${a})`);
  }
  if (o.session == null || o.attempt == null || o.out == null) throw new Error(usage);
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let o;
  try { o = parse(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  process.exitCode = await main({ ...o, runDir: paths.run(o.session),
    arms: names.COLD_ARMS, cells: names.CELLS.filter((c) => c.part === PART).map((c) => c.name), plantArms: ['ORT', 'K-S/C'] });
}
