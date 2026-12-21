// lib/readcells.mjs: which cells of a rule are read, and why the others are not (README 2.7, 10.2, 10.3, 14 item 22;
// stake section 6, "The speed rules share one form", and section 7, "Void, and its scope"). Node only. Package E.
//
// readCells({record, rule, withSealedCounts = true}) -> {cells, read, unread, sealedGroups, readCount}
//
// It reads, under the committed record directory `record` (conformance/omega/gw_infer1_runs, or a development record
// laid out the same way), and in s1/, s2/, s3/ and final/ only:
//   s<n>/parts/<part>.a<k>.run.json   `status` (a part's status is its .run.json's, README 7.5)
//   s<n>/parts/<part>.a<k>.json       `cells[].loaded` of the attempt read
//   s<n>/gates/g8.*.json              `entries[]` {arm, core, graph, green}
//   s<n>/timing/<part>.a<k>.raw.jsonl `pair`, `arm`, `warmup`, `digest_ok` of the unsealed cells' lines
//   final/g10b.sealed.json            the two counts of each sealed group, with `withSealedCounts`
// The run directory's sealed folder is never named here: the only paths built are the five above, under `record`.
//
// A cell is unread, with its reason, when in any session (README 10.3; stake section 6), checked in this order:
//   "G8 red"                     its arm's G8 entry on that core and graph is not green (rule 5, 6: the regime's
//                                graph, batch for score and cold, past for step; KS: its one entry on that core);
//                                a G8 record with no entry for it is no green entry
//   "voided twice by load"       two attempts of its part read `void-load` and none `complete`
//   "stopped by the hour bound"  an attempt of its part reads `stopped-hour` and none `complete`
//   "its part did not complete"  its part has no `complete` attempt for another reason (no record, `error`,
//                                `red-dependency`, `differs`): stake section 6's "gates" and the part as a reason
//   "did not load the graph"     the part record of the attempt read gives the cell `loaded: false` (a graph or a
//                                dense file not loaded, stake "its arm did not load the graph")
//   "a pass's digest"            (unsealed cells) a pair with passes holds a timed pass whose digest_ok is not true
//   "no passes"                  (unsealed cells) the cell has no timed pass, or a pair with passes has one arm with
//                                none (stake section 7, "Void, and its scope")
// Warm-up lines decide nothing (README 14 item 6). A sealed cell is unread with its reason when one of the first five
// holds; otherwise its `read` is null: whether a digest voided it is known only as its group's count (README 2.7).

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { CELLS, GROUPS } from './names.mjs';
import { record as recordPath } from './paths.mjs';

export const REASONS = Object.freeze({
  G8: 'G8 red',
  LOAD: 'voided twice by load',
  HOUR: 'stopped by the hour bound',
  PART: 'its part did not complete',
  NOT_LOADED: 'did not load the graph',
  DIGEST: "a pass's digest",
  NO_PASSES: 'no passes',
});
export const SESSIONS = Object.freeze([1, 2, 3]);
// Stake section 7, "The labels in the raw timing files": the two arms of each pair.
const PAIR_ARMS = Object.freeze({ real: ['A', 'B'], nullA: ['A', 'A2'], nullB: ['B', 'B2'] });

const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const readJsonl = (f) => readFileSync(f, 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l));

// partState(sessionDir, part) -> {attempt: int | null, reason: key of REASONS | null, loaded: Map(cell -> bool)}.
// The attempt read is the one whose .run.json reads `complete` (a completed attempt is never rerun, README 11).
export function partState(sessionDir, part) {
  const dir = join(sessionDir, 'parts');
  const attempts = [];
  if (existsSync(dir)) {
    const re = new RegExp(`^${part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.a(\\d+)\\.run\\.json$`);
    for (const n of readdirSync(dir)) {
      const m = re.exec(n);
      if (m) attempts.push({ k: Number(m[1]), status: readJson(join(dir, n)).status });
    }
  }
  attempts.sort((a, b) => a.k - b.k);
  const complete = attempts.filter((a) => a.status === 'complete');
  if (complete.length > 1) throw new Error(`readcells: ${part} has ${complete.length} complete attempts in ${sessionDir}`);
  if (complete.length === 1) {
    const k = complete[0].k;
    const prog = join(dir, `${part}.a${k}.json`);
    if (!existsSync(prog)) throw new Error(`readcells: ${part}.a${k}.json is absent beside a complete run record in ${sessionDir}`);
    const loaded = new Map((readJson(prog).cells ?? []).map((c) => [c.cell, c.loaded !== false]));
    return { attempt: k, reason: null, loaded };
  }
  const voids = attempts.filter((a) => a.status === 'void-load').length;
  const reason = voids >= 2 ? 'LOAD' : attempts.some((a) => a.status === 'stopped-hour') ? 'HOUR' : 'PART';
  return { attempt: null, reason, loaded: new Map() };
}

// g8State(sessionDir) -> Map('<arm>|<core>|<graph>' -> bool): an entry is green when every entry of that key in every
// gates/g8.*.json of the session is green.
export function g8State(sessionDir) {
  const dir = join(sessionDir, 'gates');
  const m = new Map();
  if (!existsSync(dir)) return m;
  for (const n of readdirSync(dir).filter((x) => /^g8\..*\.json$/.test(x)).sort()) {
    for (const e of readJson(join(dir, n)).entries ?? []) {
      const key = `${e.arm}|${e.core}|${e.graph}`;
      m.set(key, (m.get(key) ?? true) && e.green === true);
    }
  }
  return m;
}

// g8Green(state, cell) -> true when the cell's tolerance arm has a green G8 entry on its core and graph, or when the
// cell's arm B is of the bit class (no G8).
export function g8Green(state, c) {
  const b = c.b;
  if (b == null || !['KS', 'ORT', 'RT'].includes(b.arm)) return true;
  if (b.arm === 'KS') {
    const keys = [...state.keys()].filter((k) => k.startsWith(`KS|${b.core}|`));
    return keys.length > 0 && keys.every((k) => state.get(k) === true);
  }
  const graph = b.regime === 'step' ? 'past' : 'batch';
  return state.get(`${b.arm}|${b.core}|${graph}`) === true;
}

// voidOf(lines) -> null (not void) or 'DIGEST' | 'NO_PASSES', over one cell's lines of one session (stake section 7,
// "Void, and its scope"): warm-up lines decide nothing; a pair with passes is void when a timed pass has no true
// digest_ok or when one of its two arms has none; the cell is void when a pair is void or it has no timed pass.
export function voidOf(lines) {
  const timed = lines.filter((l) => l.warmup !== true);
  if (timed.length === 0) return 'NO_PASSES';
  const pairs = new Map();
  for (const l of timed) {
    if (!PAIR_ARMS[l.pair]) throw new Error(`readcells: pair ${l.pair} of cell ${l.cell} is not a pair of a cell`);
    if (!PAIR_ARMS[l.pair].includes(l.arm)) throw new Error(`readcells: arm ${l.arm} is not an arm of pair ${l.pair}`);
    if (!pairs.has(l.pair)) pairs.set(l.pair, []);
    pairs.get(l.pair).push(l);
  }
  let noPasses = false;
  for (const [pair, ls] of pairs) {
    if (ls.some((l) => l.digest_ok !== true)) return 'DIGEST';
    if (PAIR_ARMS[pair].some((arm) => !ls.some((l) => l.arm === arm))) noPasses = true;
  }
  return noPasses ? 'NO_PASSES' : null;
}

// readCells({record, rule, withSealedCounts}) (README 2.7).
export function readCells({ record, rule, withSealedCounts = true }) {
  if (!Number.isInteger(rule) || rule < 3 || rule > 8) throw new Error(`readcells: rule ${rule} is not a speed rule (3 to 8)`);
  const root = recordPath(record);
  const sDir = (n) => join(root, `s${n}`);
  const cells = CELLS.filter((c) => c.rule === rule);

  const parts = new Map();
  const g8 = new Map();
  const raw = new Map();
  const stateOf = (n, part) => {
    const key = `${n}|${part}`;
    if (!parts.has(key)) parts.set(key, partState(sDir(n), part));
    return parts.get(key);
  };
  const g8Of = (n) => {
    if (!g8.has(n)) g8.set(n, g8State(sDir(n)));
    return g8.get(n);
  };
  const rawOf = (n, part, k) => {
    const key = `${n}|${part}|${k}`;
    if (!raw.has(key)) {
      const f = join(sDir(n), 'timing', `${part}.a${k}.raw.jsonl`);
      raw.set(key, existsSync(f) ? readJsonl(f) : []);
    }
    return raw.get(key);
  };

  const out = [];
  for (const c of cells) {
    const sessions = SESSIONS.map((n) => ({ session: n, part: c.part, attempt: stateOf(n, c.part).attempt }));
    const any = (f) => SESSIONS.some(f);
    let reason = null;
    if (any((n) => !g8Green(g8Of(n), c))) reason = 'G8';
    else if (any((n) => stateOf(n, c.part).reason === 'LOAD')) reason = 'LOAD';
    else if (any((n) => stateOf(n, c.part).reason === 'HOUR')) reason = 'HOUR';
    else if (any((n) => stateOf(n, c.part).reason === 'PART')) reason = 'PART';
    else if (any((n) => stateOf(n, c.part).loaded.get(c.name) === false)) reason = 'NOT_LOADED';
    else if (!c.sealed) {
      for (const n of SESSIONS) {
        const st = stateOf(n, c.part);
        const v = voidOf(rawOf(n, c.part, st.attempt).filter((l) => l.cell === c.name));
        if (v != null) { reason = v; break; }
      }
    }
    if (reason != null) out.push({ cell: c.name, sealed: c.sealed, read: false, reason: REASONS[reason], sessions });
    else out.push({ cell: c.name, sealed: c.sealed, read: c.sealed ? null : true, sessions });
  }

  const sealedGroups = [];
  let readCount = out.filter((x) => x.read === true).length;
  const groups = GROUPS.filter((g) => g.sealed && g.rule === rule);
  let counts = null;
  if (withSealedCounts && groups.length > 0) {
    const f = join(root, 'final', 'g10b.sealed.json');
    if (!existsSync(f)) throw new Error('readcells: final/g10b.sealed.json is absent; the sealed groups\' counts are G10b\'s');
    counts = readJson(f);
    if (!Array.isArray(counts)) throw new Error('readcells: final/g10b.sealed.json is not a list');
  }
  for (const g of groups) {
    const open = out.filter((x) => x.sealed && x.read === null && cells.find((c) => c.name === x.cell).group === g.name).length;
    if (counts == null) { sealedGroups.push({ group: g.name, open, void: null }); continue; }
    const e = counts.find((x) => x.group === g.name);
    if (!e || !Number.isInteger(e.open) || !Number.isInteger(e.void)) {
      throw new Error(`readcells: final/g10b.sealed.json holds no counts for group ${g.name}`);
    }
    if (e.open !== open) throw new Error(`readcells: group ${g.name}: G10b's open count ${e.open} is not the record's ${open}`);
    if (e.void < 0 || e.void > e.open) throw new Error(`readcells: group ${g.name}: void ${e.void} is outside 0 to ${e.open}`);
    sealedGroups.push({ group: g.name, open: e.open, void: e.void });
    readCount += e.open - e.void;
  }

  return {
    cells: out,
    read: out.filter((x) => x.read === true).map((x) => x.cell),
    unread: out.filter((x) => x.read === false).map((x) => ({ cell: x.cell, reason: x.reason })),
    sealedGroups,
    readCount,
  };
}
