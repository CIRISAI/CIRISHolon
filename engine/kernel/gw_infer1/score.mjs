// score.mjs: one answer per rule from the committed record, and the results document (README 10.1 to 10.5; stake
// section 6, "exactly one answer per rule: the first that applies, in the order written"). Node only. Package E2.
//
//   node score.mjs --record conformance/omega/gw_infer1_runs --out conformance/omega/GW_INFER1_RESULTS.md
//        [--commits <id>,<id>,...]
//
// It reads only committed files, and never a path under a directory named `sealed` (README 8: "score.mjs never opens
// sealed/"). Its rows, cells, gates and answers come from s1/, s2/, s3/ and final/ only; of void/ it reads each
// void/<k>/void.json and each void session's gates/g0.json and seal.json, for the head (README 10.1). It writes the
// results document and, for every group it scores, both comparers' outputs under final/cmp/ (README 10.3, 11).
//
// Exit 0 when the document is written; 1 when it refuses (a session's gates/g9.json holds gate_fault: true; the
// record holds more than one instrument commit and --commits does not name that set; README 9.1, 10.1); 2 on an error
// of its own.
//
// The blind comparer is conformance/omega/gw_infer1_blind/cmp.mjs (README 2.4, key blind/cmp.mjs); `blindCmp` in opts
// names another file in its place, which only the development test does (README 12: no blind file is opened by a
// development run). Both comparers run as child processes on the committed raw files, and their outputs must be equal
// (README 10.3, G10b); an output pair that differs leaves the rule NOT-READ with that reason.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { CORES, ENGINE_KEYS, GROUPS, PRODUCERS, cell as cellRow } from './lib/names.mjs';
import * as paths from './lib/paths.mjs';
import { REASONS, partState, readCells } from './lib/readcells.mjs';
import { median, separated } from './cmp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const INST_CMP = join(HERE, 'cmp.mjs');
export const SESSIONS = [1, 2, 3];
export const RULES = Object.freeze([
  { n: 1, name: 'EQ-NEW' }, { n: 2, name: 'EQ-PAGE' }, { n: 3, name: 'SPEED-TRACE' }, { n: 4, name: 'SPEED-KS' },
  { n: 5, name: 'SPEED-ORT' }, { n: 6, name: 'SPEED-RT' }, { n: 7, name: 'COLD' }, { n: 8, name: 'VALUES' },
]);
const STAKE = 'conformance/omega/GW_INFER1_STAKE.md';
const LN2 = Math.log(2);

// ---------------------------------------------------------------------------------------------------------------
// Reading the committed record
// ---------------------------------------------------------------------------------------------------------------

const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const readJsonl = (f) => readFileSync(f, 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l));
const jsonOr = (f, d = null) => (existsSync(f) ? readJson(f) : d);

// readTsv(file) -> [{column: value}] by the head row, or null when the file is absent.
export function readTsv(file) {
  if (!existsSync(file)) return null;
  const lines = readFileSync(file, 'utf8').split('\n').filter((l) => l !== '');
  if (lines.length === 0) return [];
  const head = lines[0].split('\t');
  return lines.slice(1).map((l) => { const f = l.split('\t'); return Object.fromEntries(head.map((h, i) => [h, f[i]])); });
}

// A path under the record that passes through a directory named `sealed` is never opened (README 8).
function guardSealed(root, p) {
  if (relative(root, p).split(sep).includes('sealed')) throw new Error(`score: ${paths.rel(p)} lies under sealed/`);
  return p;
}

// gatesOf(sDir) -> Map(stem -> record) of gates/<stem>.json, the fault records g9.fault.<j> and g7.counts aside.
export function gatesOf(sDir) {
  const dir = join(sDir, 'gates');
  const m = new Map();
  if (!existsSync(dir)) return m;
  for (const n of readdirSync(dir).sort()) {
    const x = /^(.+)\.json$/.exec(n);
    if (!x || /^g9\.fault\.\d+$/.test(x[1]) || x[1] === 'g7.counts') continue;
    m.set(x[1], readJson(join(dir, n)));
  }
  return m;
}

// faultsOf(sDir) -> [{j, record}] of gates/g9.fault.<j>.json, in j order (README 9.1, 11.1).
export function faultsOf(sDir) {
  const dir = join(sDir, 'gates');
  if (!existsSync(dir)) return [];
  return readdirSync(dir).map((n) => /^g9\.fault\.(\d+)\.json$/.exec(n)).filter(Boolean)
    .map((m) => ({ j: Number(m[1]), record: readJson(join(dir, m[0])) })).sort((a, b) => a.j - b.j);
}

// sealsOf(sDir) -> [{name, record}]: seal.json, then seal.g9.json and seal.g9.<j>.json in j order (README 8).
export function sealsOf(sDir) {
  if (!existsSync(sDir)) return [];
  const out = [];
  for (const n of readdirSync(sDir)) {
    const m = /^seal(?:\.g9(?:\.(\d+))?)?\.json$/.exec(n);
    if (!m) continue;
    const j = n === 'seal.json' ? 0 : m[1] == null ? 1 : Number(m[1]);
    out.push({ name: n, j, record: readJson(join(sDir, n)) });
  }
  return out.sort((a, b) => a.j - b.j);
}

// faultedSessions(root) -> the sessions of s1/ to s3/ whose gates/g9.json holds gate_fault: true (README 9.1).
export function faultedSessions(root) {
  return SESSIONS.filter((n) => jsonOr(join(root, `s${n}`, 'gates', 'g9.json'))?.gate_fault === true);
}

// commitsOf(root) -> {named: [{session, commit, from}], set: [commit]}: g0.json's commit of each session and every
// reread.commit of its G9 records (README 10.1), the fault records' rereads among them.
export function commitsOf(root) {
  const named = [];
  for (const n of SESSIONS) {
    const sDir = join(root, `s${n}`);
    const g0 = jsonOr(join(sDir, 'gates', 'g0.json'));
    if (g0?.commit) named.push({ session: n, commit: g0.commit, from: 'gates/g0.json' });
    const g9 = jsonOr(join(sDir, 'gates', 'g9.json'));
    if (g9?.reread?.commit) named.push({ session: n, commit: g9.reread.commit, from: 'gates/g9.json reread' });
    for (const f of faultsOf(sDir)) {
      if (f.record?.reread?.commit) named.push({ session: n, commit: f.record.reread.commit, from: `gates/g9.fault.${f.j}.json reread` });
    }
  }
  return { named, set: [...new Set(named.map((x) => x.commit))].sort() };
}

// voidsOf(root) -> [{k, json, sessions: [{session, commit, seal}]}]: void/<k>/void.json and, of each void session,
// gates/g0.json's commit and seal.json's sha256; nothing else of void/ is opened (README 10.1).
export function voidsOf(root) {
  const dir = join(root, 'void');
  if (!existsSync(dir)) return [];
  const out = [];
  for (const k of readdirSync(dir).filter((x) => /^\d+$/.test(x)).map(Number).sort((a, b) => a - b)) {
    const vf = join(dir, String(k), 'void.json');
    if (!existsSync(vf)) continue;
    const v = readJson(vf);
    const sessions = (v.sessions ?? []).map((n) => {
      const sDir = join(dir, String(k), `s${n}`);
      return { session: n, commit: jsonOr(join(sDir, 'gates', 'g0.json'))?.commit ?? null,
        seal: jsonOr(join(sDir, 'seal.json'))?.sha256 ?? null };
    });
    out.push({ k, json: v, sessions });
  }
  return out;
}

// partRecord(sDir, part) -> {state, record}: readcells' state of the part and the program's record of the attempt
// read (the one whose .run.json reads complete).
function partRecord(sDir, part) {
  const state = partState(sDir, part);
  const record = state.attempt == null ? null : jsonOr(join(sDir, 'parts', `${part}.a${state.attempt}.json`));
  return { state, record };
}

// loadState(root) -> everything the rules read, once.
export function loadState(root) {
  const s = {};
  for (const n of SESSIONS) {
    const dir = join(root, `s${n}`);
    s[n] = { dir, gates: gatesOf(dir), faults: faultsOf(dir), seals: sealsOf(dir), regime: jsonOr(join(dir, 'regime.json')),
      counts: jsonOr(join(dir, 'gates', 'g7.counts.json')) };
  }
  const finalDir = join(root, 'final');
  return { root, s, final: { dir: finalDir, g10b: jsonOr(join(finalDir, 'gates', 'g10b.json')),
    sealedCounts: jsonOr(join(finalDir, 'g10b.sealed.json')), sessionsTsv: readTsv(join(finalDir, 'sessions.tsv')) } };
}

// ---------------------------------------------------------------------------------------------------------------
// Gates (README 9.0, 10.2)
// ---------------------------------------------------------------------------------------------------------------

const J_PARTS = ['J1', 'J2', 'J3'];
// The records a green gate leaves in session n (README 9.1, 11): an absent one is no green gate.
export function required(n) {
  const withJ = (g) => [`${g}.E`, ...(n === 3 ? J_PARTS.map((j) => `${g}.${j}`) : [])];
  return { G0: ['g0'], G1: ['g1.pre', ...withJ('g1')], G2: ['g2'], G3: n === 1 ? ['g3'] : [],
    G4: withJ('g4'), G5: withJ('g5'), G6: ['g6.E'], G7: ['g7'], G9: ['g9'], G11: ['g11.pre.before'], G12: withJ('g12') };
}

const isGreen = (r) => r != null && r.green === true && r.error == null;

// gateRed(gates, n, G) -> null when green, else the reason: the records of gate G in the session (gates/<g>.json and
// gates/<g>.<part>[.<when>].json) each green, and every required one present.
export function gateRed(gates, n, G) {
  const g = G.toLowerCase();
  const stems = [...gates.keys()].filter((x) => x === g || x.startsWith(g + '.'));
  const missing = (required(n)[G] ?? []).filter((x) => !gates.has(x));
  const red = stems.filter((x) => !isGreen(gates.get(x)));
  if (missing.length === 0 && red.length === 0) return null;
  return [...missing.map((x) => `gates/${x}.json absent`), ...red.map((x) => `gates/${x}.json red`)].join(', ');
}

const GATE_PART = { 'GATE/Node': 'G', 'GATE/Chromium': 'GC' };
// g10aRed(gates, group) -> null or the reason (README 9.14: G10a of part G reads GATE/Node, of part GC GATE/Chromium).
export function g10aRed(gates, group) {
  const stem = `g10a.${GATE_PART[group]}`;
  const r = gates.get(stem);
  return r == null ? `gates/${stem}.json absent` : isGreen(r) ? null : `gates/${stem}.json red`;
}

// The words of a row, for naming a group in it.
const tokens = (row) => `${row.id ?? ''} ${row.what ?? ''}`.split(/[\s,;:()]+/).filter(Boolean);
const GATE_GROUPS = ['GATE/Node', 'GATE/Chromium'];
// g10bRed(g10b, group) -> null or the reason. G10b's one record serves both hosts (README 9.14): it is red on a GATE
// group when it is absent or met an error, when a plant of it is not convicted, or when a red row names that group or
// names neither GATE group.
export function g10bRed(g10b, group) {
  if (g10b == null) return 'final/gates/g10b.json absent';
  if (g10b.error != null) return 'final/gates/g10b.json met an error';
  const bad = (g10b.plants ?? []).filter((p) => p.convicted !== true).map((p) => `plant ${p.plant} not convicted`);
  const rows = (g10b.rows ?? []).filter((r) => r.ok !== true).filter((r) => {
    const t = tokens(r);
    return t.includes(group) || !GATE_GROUPS.some((x) => t.includes(x));
  }).map((r) => `red row ${r.id}`);
  const why = [...bad, ...rows];
  return why.length ? why.join(', ') : null;
}

// gateReasons(st, list, groups) -> [reason]: every red gate of the list in any session, and G10a and G10b on the
// GATE groups named (stake section 6: "read on the GATE group of each host the rule times").
export function gateReasons(st, list, groups) {
  const why = [];
  for (const n of SESSIONS) {
    for (const G of list) {
      const r = gateRed(st.s[n].gates, n, G);
      if (r) why.push(`s${n}: ${G} red (${r})`);
    }
    for (const grp of groups) {
      const r = g10aRed(st.s[n].gates, grp);
      if (r) why.push(`s${n}: G10a on ${grp} red (${r})`);
    }
  }
  for (const grp of groups) {
    const r = g10bRed(st.final.g10b, grp);
    if (r) why.push(`G10b on ${grp} red (${r})`);
  }
  return why;
}

// ---------------------------------------------------------------------------------------------------------------
// Rules 1 and 2 (README 10.2; stake section 6)
// ---------------------------------------------------------------------------------------------------------------

const RULE1_IDS = PRODUCERS.filter((p) => p.host !== 'chromium').map((p) => p.id);
const PAGE_IDS = PRODUCERS.filter((p) => p.host === 'chromium').map((p) => p.id);
const answer = (rule, short, lines = []) => ({ n: rule.n, name: rule.name, short, answer: `${rule.name}-${short}`, lines });

// producersRed(st, ids, parts) -> [reason]: a producer of the list not built or not run in the record of a part's
// attempt read, or the part with no complete attempt, or stopped by the hour bound.
function partReasons(st, ids, partsOf) {
  const why = [];
  for (const n of SESSIONS) {
    for (const part of partsOf(n)) {
      const { state, record } = partRecord(st.s[n].dir, part);
      if (state.attempt == null) {
        why.push(`s${n}: part ${part} ${state.reason === 'HOUR' ? 'stopped by the hour bound' : REASONS[state.reason]}`);
        continue;
      }
      for (const p of record?.producers ?? []) {
        if (!ids.includes(p.id)) continue;
        if (p.built !== true || p.ran !== true) {
          why.push(`s${n}: producer ${p.id} ${p.built !== true ? 'not built' : 'not run'} in ${part}${p.reason ? ` (${p.reason})` : ''}`);
        }
      }
    }
  }
  return why;
}

const DIFF_HEAD = ['rule', 'session', 'core', 'seq', 'a', 'b', 'step', 'index', 'a_hex', 'b_hex'];
const COUNT_HEAD = ['rule', 'session', 'core', 'a', 'b', 'logits', 'bits'];
function differsLines(st, rule) {
  const out = [];
  for (const n of SESSIONS) {
    for (const r of readTsv(join(st.s[n].dir, 'eq', 'differs.tsv')) ?? []) {
      if (String(r.rule) === String(rule)) out.push(`differs: ${DIFF_HEAD.map((h) => r[h]).join(' ')}`);
    }
    for (const r of readTsv(join(st.s[n].dir, 'eq', 'counts.tsv')) ?? []) {
      if (String(r.rule) === String(rule)) out.push(`counts: ${COUNT_HEAD.map((h) => r[h]).join(' ')}`);
    }
  }
  return out;
}

export function rule1(st) {
  const rule = RULES[0];
  const why = [...gateReasons(st, ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G7', 'G11', 'G12'], []),
    ...partReasons(st, RULE1_IDS, (n) => (n === 3 ? ['E', ...J_PARTS] : ['E']))];
  if (st.final.sessionsTsv == null) why.push('final/sessions.tsv absent: the three sessions\' files are not compared');
  if (why.length) return answer(rule, 'NOT-READ', why);
  const bad = [];
  for (const n of SESSIONS) {
    const t = readTsv(join(st.s[n].dir, 'eq', 'rule1.tsv'));
    if (t == null) return answer(rule, 'NOT-READ', [`s${n}: eq/rule1.tsv absent`]);
    for (const r of t) if (r.verdict !== 'EQUAL') bad.push(`s${n} ${r.core} ${r.seq} ${r.a}:${r.b} ${r.verdict}`);
  }
  for (const r of st.final.sessionsTsv) {
    if (r.bytes_equal !== 'true') bad.push(`sessions ${r.producer} ${r.core} ${r.seq}: s1 ${r.norm_sha_s1} s2 ${r.norm_sha_s2} s3 ${r.norm_sha_s3}`);
  }
  if (bad.length) return answer(rule, 'DIFFERS', [...bad, ...differsLines(st, 1)]);
  const after = SESSIONS.flatMap((n) => (st.s[n].gates.get('g7')?.after_exchange ?? []).map((x) => `s${n} ${typeof x === 'string' ? x : JSON.stringify(x)}`));
  return answer(rule, 'ALL-EQUAL', [
    'producers K-S, K-J, H-R, R-N, R-W in every session (five), and B-JS in session 3 (six)',
    'feet: lib.rs (R-N, R-W, H-R); the WAT (K-S, K-J); the sheet (B-JS)',
    `states B-JS matched only after an exchange (G7): ${after.length ? after.join('; ') : 'none'}`]);
}

export function rule2(st, r1) {
  const rule = RULES[1];
  const why = [...gateReasons(st, ['G0', 'G1', 'G5', 'G6', 'G11', 'G12'], [])];
  for (const n of SESSIONS) {
    const { state, record } = partRecord(st.s[n].dir, 'E');
    if (state.reason === 'HOUR') why.push(`s${n}: part E stopped by the hour bound`);
    for (const p of record?.producers ?? []) {
      if (PAGE_IDS.includes(p.id) && (p.built !== true || p.ran !== true)) why.push(`s${n}: module of ${p.id} did not instantiate in the page${p.reason ? ` (${p.reason})` : ''}`);
    }
  }
  if (r1.short === 'NOT-READ') why.push('rule 1 is EQ-NEW-NOT-READ');
  if (why.length) return answer(rule, 'NOT-READ', why);
  const bad = [];
  for (const n of SESSIONS) {
    const t = readTsv(join(st.s[n].dir, 'eq', 'rule2.tsv'));
    if (t == null) return answer(rule, 'NOT-READ', [`s${n}: eq/rule2.tsv absent`]);
    for (const r of t) if (r.verdict !== 'EQUAL') bad.push(`s${n} ${r.core} ${r.seq} ${r.a}:${r.b} ${r.verdict}`);
  }
  if (bad.length) return answer(rule, 'DIFFERS', [...bad, ...differsLines(st, 2)]);
  return answer(rule, 'ALL-EQUAL', ['K-S/C, K-J/C and R-W/C equal to K-S, K-J and R-W on every core and sequence, in every session']);
}

// ---------------------------------------------------------------------------------------------------------------
// The speed form (README 10.3; stake section 6, "The speed rules share one form"; section 7)
// ---------------------------------------------------------------------------------------------------------------

export const fmt = (x) => (x == null || !Number.isFinite(x) ? '-' : String(Number(x.toPrecision(6))));
export const fmtE = (x) => (x == null || !Number.isFinite(x) ? '-' : x.toExponential(2));
// The bound of a cell, 6 / ((M+1)(M+2)(M+3)) (stake section 7).
export const bound = (m) => 6 / ((m + 1) * (m + 2) * (m + 3));
export const fileName = (group) => group.replaceAll('/', '_');

// Canonical JSON with sorted keys: the two comparers' outputs compared field by field (README 10.3, G10b).
const canon = (x) => (Array.isArray(x) ? `[${x.map(canon).join(',')}]`
  : x !== null && typeof x === 'object' ? `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${canon(x[k])}`).join(',')}}`
    : JSON.stringify(x));

// runComparers({files, group, cells, outBase, blindCmp}) -> {ok, out, why}: both comparers' `timing` over the files,
// outputs at <outBase>.inst.json and <outBase>.blind.json, required equal.
export function runComparers({ files, group, cells, outBase, blindCmp }) {
  mkdirSync(dirname(outBase), { recursive: true });
  const outs = {};
  for (const [which, script] of [['inst', INST_CMP], ['blind', blindCmp]]) {
    const file = `${outBase}.${which}.json`;
    const r = spawnSync(process.execPath, [script, 'timing', ...files, '--group', `${group}=${cells.join(',')}`, '--out', file],
      { encoding: 'utf8' });
    if (r.status !== 0) return { ok: false, why: `the ${which === 'inst' ? "instrument's" : 'blind'} comparer exits ${r.status} on group ${group}` };
    outs[which] = readJson(file);
  }
  if (canon(outs.inst) !== canon(outs.blind)) return { ok: false, why: `the two comparers' outputs differ on group ${group}` };
  return { ok: true, out: outs.inst };
}

// The real pair's arms in a session's raw lines, timed passes only.
const counts = (lines, c, n) => ['A', 'B'].map((arm) => lines.filter((l) => l.session === n && l.cell === c && l.pair === 'real'
  && l.arm === arm && l.warmup !== true).length);

// settling(raw, side, c, n) -> [{inst, ratio}]: per instance, the median of its timed passes in rounds 1 to 3 over the
// median of rounds 4 to 6 (README 10.3), the round and inst read from the side line of the same pass.
export function settling(raw, side, c, n) {
  const key = (l) => [l.session, l.cell, l.pair, l.arm, l.block, l.pass].join('|');
  const sideOf = new Map(side.filter((l) => l.cell === c && l.session === n).map((l) => [key(l), l]));
  const by = new Map();
  for (const l of raw) {
    if (l.cell !== c || l.session !== n || l.warmup === true) continue;
    const s = sideOf.get(key(l));
    if (!s || !Number.isInteger(s.round)) continue;
    if (!by.has(s.inst)) by.set(s.inst, { early: [], late: [] });
    (s.round <= 3 ? by.get(s.inst).early : by.get(s.inst).late).push(l.ms);
  }
  return [...by].map(([inst, v]) => ({ inst, ratio: v.early.length && v.late.length ? median(v.early) / median(v.late) : null }))
    .sort((a, b) => (a.inst < b.inst ? -1 : a.inst > b.inst ? 1 : 0));
}

// armInfo(side, c) -> [`inst arm_id threads simd pages`] distinct over the sessions.
function armInfo(side, c) {
  const seen = new Set();
  for (const l of side) if (l.cell === c) seen.add(`${l.inst} ${l.arm_id} threads ${l.threads} simd ${l.simd} pages ${l.pages}`);
  return [...seen].sort();
}

function runtimeOf(st, host) {
  const v = SESSIONS.map((n) => st.s[n].regime?.[host === 'node' ? 'node' : 'chromium']).filter((x) => x != null);
  return v.length ? [...new Set(v)].join(', ') : '-';
}

// classify(seps) -> KERNEL-SLOWER | KERNEL-FASTER | NOT-SEPARATED | MIXED over the cells read (README 10.3).
export function classify(seps) {
  if (seps.length > 0 && seps.every((x) => x.separated && x.sign === 1)) return 'KERNEL-SLOWER';
  if (seps.length > 0 && seps.every((x) => x.separated && x.sign === -1)) return 'KERNEL-FASTER';
  if (seps.every((x) => !x.separated)) return 'NOT-SEPARATED';
  return 'MIXED';
}

// The files of a part's attempts read, one a session (README 10.3: "the raw files of the three sessions' read
// attempts").
function attemptFiles(st, part, kind) {
  const out = [];
  for (const n of SESSIONS) {
    const k = partState(st.s[n].dir, part).attempt;
    if (k == null) continue;
    const f = guardSealed(st.root, join(st.s[n].dir, 'timing', `${part}.a${k}.${kind}.jsonl`));
    if (existsSync(f)) out.push(f);
  }
  return out;
}

// speedForm({st, rc, groups, blindCmp, bands}) -> {ok, why, seps, lines, perGroup}: the speed form over the groups
// named, on their cells read. `bands` false for KS and COLD (README 10.3: those bands are named only by
// score_sealed.mjs).
export function speedForm({ st, rc, groups, blindCmp, bands = true }) {
  const lines = [];
  const seps = [];
  const perGroup = [];
  for (const name of groups) {
    const g = GROUPS.find((x) => x.name === name);
    const read = rc.cells.filter((c) => c.read === true && g.cells.includes(c.cell)).map((c) => c.cell);
    if (read.length === 0) { lines.push(`group ${name}: no cell read`); perGroup.push({ name, read, seps: [] }); continue; }
    const part = cellRow(read[0]).part;
    const files = attemptFiles(st, part, 'raw');
    const cmp = runComparers({ files, group: name, cells: read, outBase: join(st.final.dir, 'cmp', fileName(name)), blindCmp });
    if (!cmp.ok) return { ok: false, why: cmp.why, seps, lines, perGroup };
    const out = cmp.out.groups[0];
    const raw = files.flatMap(readJsonl);
    const side = attemptFiles(st, part, 'side').flatMap(readJsonl);
    const b = bound(out.M);
    lines.push(`group ${name}: cells read ${read.length} of ${g.cells.length}; M ${out.M}, L ${fmt(out.L)}, exp(L) ${fmt(out.L == null ? null : Math.exp(out.L))}; `
      + `bound 6/((M+1)(M+2)(M+3)) ${fmtE(b)} a cell, ${fmtE(b * read.length)} over the ${read.length} cells read `
      + '(conditional on exchangeability and independence)');
    const gs = [];
    for (const co of out.cells) {
      const sep = separated(co, out.L);
      gs.push({ cell: co.cell, ...sep });
      seps.push({ cell: co.cell, ...sep });
      const m = co.pairs.filter((p) => p.pair === 'nullA' || p.pair === 'nullB')
        .reduce((a, p) => a + p.sessions.filter((s) => !s.void && !s.absent && s.ln_r != null).length, 0);
      const c = cellRow(co.cell);
      lines.push(`  cell ${co.cell}: own_L ${fmt(co.own_L)} (L ${fmt(out.L)}); own-null figure 6/((m+1)(m+2)(m+3)) at m ${m}: ${fmtE(bound(m))}; `
        + `separated: ${sep.separated ? `yes, ${sep.sign === 1 ? 'ln r > 0 (the kernel slower)' : 'ln r < 0 (the kernel faster)'}` : 'no'}`);
      for (const n of SESSIONS) {
        const r = (pair) => co.pairs.find((p) => p.pair === pair)?.sessions.find((s) => s.session === n);
        const show = (pair) => { const x = r(pair); return x == null ? '-' : x.void ? 'void' : x.absent ? 'absent' : `${fmt(Math.exp(x.ln_r))} (ln ${fmt(x.ln_r)})`; };
        const [nA, nB] = counts(raw, co.cell, n);
        const st8 = settling(raw, side, co.cell, n).map((x) => `${x.inst} ${fmt(x.ratio)}`).join(', ') || '-';
        lines.push(`    s${n}: r ${show('real')}, nullA ${show('nullA')}, nullB ${show('nullB')}; n_A ${nA}, n_B ${nB}; settling ${st8}`);
      }
      lines.push(`    arms: ${armInfo(side, co.cell).join('; ') || '-'}`);
      const att = rc.cells.find((x) => x.cell === co.cell).sessions.map((s) => `a${s.attempt}`).join(', ');
      lines.push(`    set: arms ${c.a.arm} against ${c.b.arm}, host ${g.host}, runtime ${runtimeOf(st, g.host)}, core ${c.b.core}, `
        + `regime ${c.b.regime}, sessions 1, 2, 3 (attempts ${att})`);
    }
    if (bands) {
      const setters = out.cells.filter((x) => x.own_L != null && out.L != null && x.own_L === out.L).map((x) => x.cell);
      lines.push(`  the band L of ${name} is set by: ${setters.join(', ') || '-'}`);
    }
    perGroup.push({ name, read, seps: gs, out });
  }
  return { ok: true, seps, lines, perGroup };
}

const unreadLines = (rc) => rc.unread.map((u) => `unread: ${u.cell}: ${u.reason}`);
const sealedLines = (rc) => rc.sealedGroups.map((g) => `group ${g.group}: ${g.open} cells open to a read, ${g.void} void by a pass's digest`);

// The packs' records and G10b's rows for a sealed group (README 10.2, rules 4 and 7).
function packLines(st) {
  return SESSIONS.flatMap((n) => st.s[n].seals.map((x) => `s${n} ${x.name}: ${x.record.file} sha256 ${x.record.sha256} bytes ${x.record.bytes}`));
}
function g10bRows(st, group) {
  return (st.final.g10b?.rows ?? []).filter((r) => tokens(r).includes(group)).map((r) => `G10b ${r.ok ? '' : 'RED '}row: ${r.what}`);
}

// speedNotRead(st, n, r1, r2) -> [reason] before any cell is read: the gates and the equality precondition of rule n.
export function speedNotRead(st, n, r1, r2) {
  const base = n === 7 ? ['G0', 'G1', 'G2', 'G5', 'G9', 'G11', 'G12'] : ['G0', 'G1', 'G2', 'G5', 'G11', 'G12'];
  const groups = n === 3 ? GATE_GROUPS : n === 8 ? ['GATE/Node'] : ['GATE/Chromium'];
  const why = gateReasons(st, base, groups);
  if ((n === 3 || n === 8) && r1.short !== 'ALL-EQUAL') why.push(`rule 1 is ${r1.answer}`);
  if (n !== 8 && r2.short !== 'ALL-EQUAL') why.push(`rule 2 is ${r2.answer}`);
  if (n === 6) {
    const file = join(st.root, 'lists', 'rten_build.txt');
    if (!existsSync(file)) why.push('lists/rten_build.txt absent');
    else {
      const l = readFileSync(file, 'utf8').split('\n').find((x) => x.startsWith('RT NOT-READ'));
      if (l) why.push(`rten_build.txt: ${l}`);
    }
  }
  return why;
}

// cellsOf(st, n) -> readCells' result, or {error}.
function cellsOf(st, n) {
  try { return readCells({ record: st.root, rule: n }); } catch (e) { return { error: e.message }; }
}

// speedRule(st, n, r1, r2, blindCmp) -> answer for rules 3 to 8 (README 10.2 to 10.4).
export function speedRule(st, n, r1, r2, blindCmp) {
  const rule = RULES[n - 1];
  const why = speedNotRead(st, n, r1, r2);
  if (why.length) return answer(rule, 'NOT-READ', why);
  const rc = cellsOf(st, n);
  if (rc.error) return answer(rule, 'NOT-READ', [rc.error]);
  if (n === 6) {
    const notLoaded = (grp) => GROUPS.find((g) => g.name === grp).cells.every((c) => rc.unread.some((u) => u.cell === c && u.reason === REASONS.NOT_LOADED));
    if (notLoaded('RT/score') && notLoaded('RT/step')) return answer(rule, 'NOT-READ', ['rten loaded neither graph', ...unreadLines(rc)]);
  }
  if (rc.readCount === 0) return answer(rule, 'NOT-READ', ['no cell read', ...unreadLines(rc), ...sealedLines(rc)]);
  if (n === 4) {
    return { ...answer(rule, 'read and sealed', [...packLines(st), ...g10bRows(st, 'KS'), ...unreadLines(rc), ...sealedLines(rc)]),
      answer: 'SPEED-KS: read and sealed' };
  }
  if (n === 7) {
    return { ...answer(rule, 'read and sealed', [...packLines(st), ...g10bRows(st, 'COLD'), ...coldOpen(st, blindCmp),
      ...unreadLines(rc), ...sealedLines(rc)]), answer: 'COLD: read and sealed' };
  }
  const groups = GROUPS.filter((g) => g.rule === n).map((g) => g.name);
  const sf = speedForm({ st, rc, groups, blindCmp });
  if (!sf.ok) return answer(rule, 'NOT-READ', [sf.why, ...unreadLines(rc)]);
  if (n === 8) {
    const moved = sf.seps.filter((x) => x.separated);
    const short = moved.length ? 'MOVE' : 'FREE';
    const moveLines = moved.map((x) => {
      const co = sf.perGroup[0].out.cells.find((c) => c.cell === x.cell);
      const real = co.pairs.find((p) => p.pair === 'real');
      return `moved: ${x.cell}: sign ${x.sign === 1 ? '+' : '-'}, r ${real.sessions.map((s) => `s${s.session} ${fmt(Math.exp(s.ln_r))}`).join(', ')}`;
    });
    return { ...answer(rule, short, [...moveLines, ...sf.lines, ...unreadLines(rc)]), seps: sf.seps };
  }
  const cls = classify(sf.seps);
  const each = cls === 'MIXED' ? [`cells each way: ${sf.seps.filter((x) => x.separated && x.sign === 1).length} the kernel slower, `
    + `${sf.seps.filter((x) => x.separated && x.sign === -1).length} the kernel faster, ${sf.seps.filter((x) => !x.separated).length} not separated`] : [];
  return { ...answer(rule, cls, [...each, ...sf.lines, ...unreadLines(rc)]), perGroup: sf.perGroup };
}

// Rule 7's open cells (README 10.3): both comparers on the committed raw files of COLDSTART/ORT and COLDSTART/RT, the
// group COLD-OPEN; printed: each cell's per-session medians, ln r and own_L, and nothing of the group's M or L.
export const COLD_OPEN = ['COLDSTART/ORT', 'COLDSTART/RT'];
export function coldOpen(st, blindCmp) {
  const files = attemptFiles(st, 'H', 'raw');
  if (files.length === 0) return ['COLD-OPEN: no raw file of part H read'];
  const cmp = runComparers({ files, group: 'COLD-OPEN', cells: COLD_OPEN, outBase: join(st.final.dir, 'cmp', 'COLD-OPEN'), blindCmp });
  if (!cmp.ok) return [`COLD-OPEN: ${cmp.why}`];
  const lines = [];
  for (const co of cmp.out.groups[0].cells) {
    lines.push(`cell ${co.cell}: own_L ${fmt(co.own_L)}`);
    for (const p of co.pairs) {
      for (const s of p.sessions) {
        lines.push(`  ${p.pair} s${s.session}: ${s.void ? 'void' : s.absent ? 'absent'
          : `median first ${fmt(s.median_first)} ms, median second ${fmt(s.median_second)} ms, ln r ${fmt(s.ln_r)}`}`);
      }
    }
  }
  return lines;
}

// G9's P9 lines of each session and every fault line of every gates/g9.fault.<j>.json (README 10.1, 10.2 rule 7).
export function g9Lines(st) {
  const out = [];
  for (const n of SESSIONS) {
    const g9 = st.s[n].gates.get('g9');
    if (g9 == null) { out.push(`s${n}: gates/g9.json absent`); continue; }
    for (const p of (g9.plants ?? []).filter((x) => /^P9/.test(x.plant))) {
      const { plant, sector, convicted, rows, ...extra } = p;
      out.push(`s${n} G9 plant ${plant}: sector ${sector ? `${sector.what}: ${sector.count}` : '-'}; `
        + `${convicted === true ? 'convicted' : convicted === false ? 'not convicted' : 'not read'}${Object.keys(extra).length ? `; ${JSON.stringify(extra)}` : ''}`);
      for (const r of rows ?? []) out.push(`  ${r.id}: ${r.what}: ${r.ok ? 'green' : 'red'}`);
    }
    if (g9.p9 != null) out.push(`s${n} G9 p9: ${JSON.stringify(g9.p9)}`);
    if (g9.p9b != null) out.push(`s${n} G9 p9b: ${JSON.stringify(g9.p9b)}`);
    for (const f of st.s[n].faults) for (const l of f.record.faults ?? []) out.push(`s${n} gates/g9.fault.${f.j}.json: G9 fault: ${l}`);
  }
  out.push('amendment 1 item 1 is before the research lead');
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The results document's other items (README 10.5)
// ---------------------------------------------------------------------------------------------------------------

function git(args) {
  const r = spawnSync('git', args, { cwd: paths.repo(), encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}
// The last commit touching a path under the worktree, or `-` for a path outside it.
function lastCommit(abs) {
  const rel = relative(paths.repo(), abs);
  if (rel.startsWith('..')) return '-';
  return git(['log', '-1', '--format=%H', '--', rel]) || '-';
}

// coldCounts(st) -> the four subnormal counts of COLD G7 prints, from gates/g7.counts.json's `cold` (README 9.8).
export function coldCounts(st) {
  for (const n of SESSIONS) {
    const c = st.s[n].counts?.cold;
    if (c && typeof c === 'object') return c;
  }
  return null;
}
const allZero = (c) => c != null && Object.values(c).every((v) => v === 0);

// p7b(st) -> 'convicted' | 'not convicted' | 'not run' | 'not read' over the sessions' g7.json (README 9.8, 14 item 40).
function p7b(st) {
  const states = SESSIONS.map((n) => {
    const g7 = st.s[n].gates.get('g7');
    if (g7 == null) return 'not read';
    const p7 = (g7.plants ?? []).find((p) => p.plant === 'P7');
    const b = (g7.plants ?? []).find((p) => p.plant === 'P7b');
    if (p7?.standing === 'none' && b == null) return 'not run';
    return b == null ? 'not read' : b.convicted === true ? 'convicted' : b.convicted === false ? 'not convicted' : 'not read';
  });
  for (const s of ['not convicted', 'not run', 'not read']) if (states.includes(s)) return s;
  return 'convicted';
}

function gateLines(st) {
  const out = [];
  const counts = coldCounts(st);
  const one = (where, stem, r, g7) => {
    out.push(`${where} ${stem}: ${r.gate_fault ? 'gate fault (green decides nothing)' : isGreen(r) ? 'GREEN' : 'RED'}`);
    for (const p of r.plants ?? []) {
      if (p.plant === 'P7' && p.standing === 'none') { out.push('  plant P7: none'); continue; }
      const sector = p.sector ? `${p.sector.what}: ${p.sector.count}`
        : p.plant === 'P7b' ? `the four counts G7 prints: ${counts ? JSON.stringify(counts) : '-'}` : '-';
      out.push(`  plant ${p.plant}: sector ${sector}; ${p.convicted === true ? 'convicted' : p.convicted === false ? 'not convicted' : 'not read'}`);
    }
    if (g7 && (r.plants ?? []).some((p) => p.plant === 'P7' && p.standing === 'none') && !(r.plants ?? []).some((p) => p.plant === 'P7b')) {
      out.push('  plant P7b: not run');
    }
  };
  for (const n of SESSIONS) {
    for (const [stem, r] of st.s[n].gates) one(`s${n}`, stem, r, stem === 'g7');
    for (const f of st.s[n].faults) one(`s${n}`, `g9.fault.${f.j}`, f.record, false);
  }
  if (st.final.g10b) one('final', 'g10b', st.final.g10b, false);
  return out;
}

function sealLines(st) {
  const out = [];
  for (const n of SESSIONS) {
    for (const x of st.s[n].seals) {
      const name = String(x.record.file ?? '').replace(/^.*\//, '').replace(/\.tar$/, '');
      out.push(`s${n} ${x.name}: ${x.record.file} sha256 ${x.record.sha256} bytes ${x.record.bytes}; bank ref refs/bank/<the session's date>/kernel.gw.infer1/${name}`);
    }
  }
  return out;
}

// The lines of beside.jsonl a part's complete attempt wrote (README 7.9: a reader takes, of each part, the lines of
// the attempt whose .run.json reads complete).
export function besideLines(sDir) {
  const f = join(sDir, 'timing', 'beside.jsonl');
  if (!existsSync(f)) return [];
  const keep = new Map();
  return readJsonl(f).filter((l) => {
    if (!keep.has(l.part)) keep.set(l.part, partState(sDir, l.part).attempt);
    return keep.get(l.part) != null && l.attempt === keep.get(l.part);
  });
}

function besideSection(st, rules) {
  const out = [];
  for (const n of SESSIONS) {
    const e = partRecord(st.s[n].dir, 'E').record;
    for (const x of (e?.first_run ?? []).filter((x) => String(x.what).includes('R-N'))) out.push(`s${n} R-N first run: ${x.what} ${x.seconds} s`);
    for (const l of besideLines(st.s[n].dir)) out.push(`s${n} beside: ${JSON.stringify(l)}`);
    for (const part of ['G', 'A']) {
      const side = attemptFiles(st, part, 'side').filter((f) => f.startsWith(st.s[n].dir + sep)).flatMap(readJsonl);
      const cpu = new Map();
      for (const l of side) {
        if (l.cpu_user_us == null) continue;
        const k = `${l.cell} ${l.inst}`;
        const v = cpu.get(k) ?? [0, 0];
        cpu.set(k, [v[0] + l.cpu_user_us, v[1] + (l.cpu_system_us ?? 0)]);
      }
      for (const [k, v] of cpu) out.push(`s${n} process.cpuUsage() ${part} ${k}: user ${v[0]} us, system ${v[1]} us`);
    }
    for (const stem of ['g8.F1', 'g8.F2']) for (const l of st.s[n].gates.get(stem)?.notes ?? []) out.push(`s${n} ${stem}: ${l}`);
    for (const l of st.s[n].gates.get('g7')?.notes ?? []) out.push(`s${n} g7: ${l}`);
  }
  const sizes = join(st.root, 'lists', 'sizes.tsv');
  if (existsSync(sizes)) for (const l of readFileSync(sizes, 'utf8').split('\n').filter(Boolean)) out.push(`sizes: ${l}`);
  for (const r of rules) for (const g of r.perGroup ?? []) if (g.out) out.push(`settling ratios of ${g.name}: printed with rule ${r.n}`);
  return out;
}

// Surprises (stake section 11), each true or false, or `not read` with what was absent.
function surprises(st, rules, blindCmp) {
  const [r1, r2, r3, , , , , r8] = rules;
  const out = [];
  out.push(`a bit of difference inside the bit class (EQ-NEW-DIFFERS or EQ-PAGE-DIFFERS): ${r1.short === 'DIFFERS' || r2.short === 'DIFFERS'}`);
  out.push(`HOT refusing at a step other than 131, or on one producer and not another: ${hotSurprise(st)}`);
  const cc = coldCounts(st);
  const pb = p7b(st);
  out.push(`COLD's subnormal counts at zero, or P7b not convicted: ${pb === 'not run' ? 'true (P7b not run)'
    : cc == null ? 'not read: gates/g7.counts.json holds no cold counts' : String(allZero(cc) || pb === 'not convicted')}`);
  if (allZero(cc)) out.push('COLD is reported as a core without travelling subnormal values (M-EMPTY-SECTOR)');
  let trace = r3.short === 'KERNEL-FASTER';
  if (r3.perGroup) {
    const node = r3.perGroup.find((g) => g.name === 'TRACE/Node');
    const chr = r3.perGroup.find((g) => g.name === 'TRACE/Chromium');
    if (node?.seps.length && chr?.seps.length && classify(node.seps) !== classify(chr.seps)) trace = true;
  }
  out.push(`SPEED-TRACE-KERNEL-FASTER, or rule 3 reading differently in Node and in Chromium: ${r3.short === 'NOT-READ' ? 'false (rule 3 not read)' : trace}`);
  out.push(`VALUES-FREE with COLD's subnormal counts nonzero: ${r8.short === 'FREE' && cc != null && !allZero(cc)}`);
  out.push(`|ln r_P2-doubled - ln 2| above its GATE group's band on most cores, in either group: ${p2Surprise(st, blindCmp)}`);
  out.push(`a G8 distance on an ungated core larger than the smallest non-void plant on a gated core of the same shape: ${g8Surprise(st)}`);
  return out;
}

function hotSurprise(st) {
  let found = false;
  for (const n of SESSIONS) {
    const t = readTsv(join(st.s[n].dir, 'eq', 'records.tsv'));
    if (t == null) return `not read: s${n}/eq/records.tsv absent`;
    const hot = t.filter((r) => r.core === 'HOT');
    if (hot.some((r) => r.first_refused !== '131')) found = true;
    const bySeq = new Map();
    for (const r of hot) {
      const k = `${r.session}|${r.seq}`;
      if (!bySeq.has(k)) bySeq.set(k, new Set());
      bySeq.get(k).add(r['refusals(seg:step,...)'] ?? r.refusals ?? r.first_refused);
    }
    if ([...bySeq.values()].some((s) => s.size > 1)) found = true;
  }
  return String(found);
}

// P2-doubled's distance from ln 2 per core: the median over the sessions of |ln r_P2-doubled - ln 2| against the GATE
// group's band L, from both comparers over parts G and GC (README 9.14; stake section 11).
function p2Surprise(st, blindCmp) {
  let any = false;
  for (const [group, part] of [['GATE/Node', 'G'], ['GATE/Chromium', 'GC']]) {
    const files = attemptFiles(st, part, 'raw');
    if (files.length === 0) return `not read: no raw file of part ${part}`;
    const cells = GROUPS.find((g) => g.name === group).cells;
    const cmp = runComparers({ files, group, cells, outBase: join(st.final.dir, 'cmp', fileName(group)), blindCmp });
    if (!cmp.ok) return `not read: ${cmp.why}`;
    const g = cmp.out.groups[0];
    if (g.L == null) return `not read: group ${group} has no band`;
    let above = 0;
    for (const co of g.cells) {
      const p = co.pairs.find((x) => x.pair === 'plant:P2-doubled');
      const d = (p?.sessions ?? []).filter((s) => !s.void && !s.absent && s.ln_r != null).map((s) => Math.abs(s.ln_r - LN2));
      if (d.length && median(d) > g.L) above++;
    }
    if (above * 2 > g.cells.length) any = true;
  }
  return String(any);
}

// G8's entries: an ungated core's floor against the smallest non-void plant distance on a gated core of the same q and
// atoms, same arm and graph (README 9.9's entries).
function g8Surprise(st) {
  const shape = (name) => { const c = CORES.find((x) => x.name === name); return c ? `${c.q}|${c.atoms}` : null; };
  const gated = (name) => CORES.find((x) => x.name === name)?.gated === true;
  let any = false;
  let seen = false;
  for (const n of SESSIONS) {
    const entries = ['g8.F1', 'g8.F2'].flatMap((s) => st.s[n].gates.get(s)?.entries ?? []);
    if (entries.length) seen = true;
    for (const u of entries.filter((e) => !gated(e.core))) {
      const ds = entries.filter((e) => gated(e.core) && e.arm === u.arm && e.graph === u.graph && shape(e.core) === shape(u.core))
        .flatMap((e) => (e.plants ?? []).filter((p) => p.void === false).map((p) => p.d_true));
      if (ds.length && u.floor > Math.min(...ds)) any = true;
    }
  }
  return seen ? String(any) : 'not read: no G8 entries';
}

function fileList(root) {
  const out = [];
  const walk = (d) => {
    for (const n of readdirSync(d).sort()) {
      const p = join(d, n);
      if (n === 'sealed') continue;
      if (statSync(p).isDirectory()) walk(p); else out.push(relative(root, p));
    }
  };
  walk(root);
  return out;
}

function sessionDate(st, n) {
  const dir = join(st.s[n].dir, 'parts');
  if (!existsSync(dir)) return '-';
  const d = readdirSync(dir).filter((x) => /^E\.a\d+\.run\.json$/.test(x)).map((x) => readJson(join(dir, x)).start_iso).filter(Boolean).sort();
  return d.length ? d[0].slice(0, 10) : '-';
}

// ---------------------------------------------------------------------------------------------------------------
// main
// ---------------------------------------------------------------------------------------------------------------

// scoreAll(st, blindCmp) -> the eight answers in rule order.
export function scoreAll(st, blindCmp) {
  const r1 = rule1(st);
  const r2 = rule2(st, r1);
  const rest = [3, 4, 5, 6, 7, 8].map((n) => speedRule(st, n, r1, r2, blindCmp));
  rest[4].lines.push(...g9Lines(st));
  return [r1, r2, ...rest];
}

export const blindCmpPath = () => join(paths.repo(), ENGINE_KEYS.find((k) => k.key === 'blind/cmp.mjs').file);

// main(opts) -> exit code. opts: {record, out, commits?: str | [str], blindCmp?}.
export async function main(opts) {
  try {
    paths.S();
    if (typeof opts.record !== 'string' || typeof opts.out !== 'string') throw new Error('score: --record and --out are required');
    const root = paths.record(opts.record);
    const faulted = faultedSessions(root);
    if (faulted.length) {
      console.log(`score: refused: gates/g9.json holds gate_fault true in ${faulted.map((n) => `s${n}`).join(', ')} (README 9.1)`);
      return 1;
    }
    const c = commitsOf(root);
    const given = opts.commits == null ? null : [...new Set((Array.isArray(opts.commits) ? opts.commits : String(opts.commits).split(','))
      .filter(Boolean))].sort();
    if (c.set.length === 0) { console.log('score: refused: no session names an instrument commit'); return 1; }
    const sameSet = given != null && given.length === c.set.length && given.every((x, i) => x === c.set[i]);
    if ((c.set.length > 1 && !sameSet) || (given != null && !sameSet)) {
      console.log('score: refused: the record names these instrument commits; the research lead decides (README 10.1)');
      for (const x of c.named) console.log(`  s${x.session} ${x.from}: ${x.commit}`);
      if (given != null) console.log(`  --commits: ${given.join(',')}`);
      return 1;
    }
    const st = loadState(root);
    const blindCmp = opts.blindCmp != null ? paths.record(opts.blindCmp) : blindCmpPath();
    const rules = scoreAll(st, blindCmp);
    const doc = [];
    doc.push('# GW-INFER-1: results', '');
    doc.push('## 1. Head', '');
    doc.push(`registration: GW-INFER-1, kernel.gw.infer1 (${STAKE})`);
    doc.push(`stake commit: ${lastCommit(join(paths.repo(), STAKE))}`);
    doc.push(given != null ? `instrument commits (the research lead's set): ${c.set.join(', ')}` : `instrument commit: ${c.set[0]}`);
    doc.push(`list commits: cores.sha256 ${lastCommit(join(root, 'lists', 'cores.sha256'))}; build.tsv ${lastCommit(join(root, 'lists', 'build.tsv'))}`);
    doc.push(`session dates: ${SESSIONS.map((n) => `s${n} ${sessionDate(st, n)}`).join(', ')}`);
    for (const v of voidsOf(root)) {
      for (const s of v.sessions) doc.push(`void session: void/${v.k}/s${s.session}: instrument commit ${s.commit ?? '-'}, pack sha256 ${s.seal ?? '-'}`);
      doc.push(`void/${v.k}/void.json: mend ${v.json.mend ?? '-'}; ${(v.json.why ?? []).join('; ')}`);
    }
    for (const n of SESSIONS) doc.push(`regime s${n}: ${st.s[n].regime ? JSON.stringify(st.s[n].regime) : '-'}`);
    doc.push('the clock frequency cannot be read in this guest', '');
    doc.push('## 2. The eight answers', '');
    for (const r of rules) doc.push(`rule ${r.n} ${r.name}: ${r.answer}`);
    doc.push('', '## 3. The rules', '');
    for (const r of rules) { doc.push(`### Rule ${r.n} ${r.name}: ${r.answer}`, '', ...r.lines.map((l) => `    ${l}`), ''); }
    doc.push('## 4. Gates', '', ...gateLines(st).map((l) => `    ${l}`), '');
    doc.push('## 5. The seal', '', ...sealLines(st).map((l) => `    ${l}`), '');
    doc.push('## 6. Reported beside', '', ...besideSection(st, rules).map((l) => `    ${l}`), '');
    doc.push('## 7. Seen during development', '');
    const ds = join(root, 'DEV_SEEN.tsv');
    if (existsSync(ds)) doc.push(...readFileSync(ds, 'utf8').split('\n').filter(Boolean).map((l) => `    ${l}`));
    doc.push('', '## 8. Surprises (stake section 11)', '', ...surprises(st, rules, blindCmp).map((l) => `    ${l}`), '');
    doc.push('## 9. Files', '', ...fileList(root).map((l) => `    ${l}`), '');
    const text = doc.join('\n');
    const outFile = paths.record(opts.out);
    mkdirSync(dirname(outFile), { recursive: true });
    writeFileSync(outFile, text);
    console.log(text);
    return 0;
  } catch (e) {
    console.log(`score: error: ${e.message}`);
    return 2;
  }
}

export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = argv[i + 1];
    if (a === '--record') { o.record = v; i++; }
    else if (a === '--out') { o.out = v; i++; }
    else if (a === '--commits') { o.commits = v; i++; }
    else throw new Error(`score: argument ${a}`);
  }
  if (typeof o.record !== 'string' || typeof o.out !== 'string') {
    throw new Error('score: usage: node score.mjs --record <dir> --out <file> [--commits <id>,<id>]');
  }
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  main(opts).then((c) => process.exit(c));
}

