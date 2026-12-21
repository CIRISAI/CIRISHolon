// lib/guard.mjs: the development guard (README section 12; stake section 18 items 2 and 3; Amendment 1, item 5).
// Node only. Every program that runs an engine calls assertAllowed(spec) before it opens any core, graph or dense
// file; a refusal throws Error('guard: <reason>') and the program exits 2.
//
// The guard is CLOSED unless every condition of README 12 "Open" holds, each read at the call from git and from the
// files it names. No argument and no environment variable opens it: GW_INFER1_INSTRUMENT_COMMIT only names a commit,
// which opens nothing unless git shows it an ancestor of forward/gw-infer1's head, its INSTRUMENT.sha256 equal to the
// working tree, and the session's committed-record path holding a green G0 that names it. A spec key outside the
// list below is refused, so no field of a call can ask for more.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';
import { repo, S } from './paths.mjs';

const BRANCH = 'refs/heads/forward/gw-infer1';
const INSTRUMENT_DIR = 'engine/kernel/gw_infer1';
const INSTRUMENT_LIST = `${INSTRUMENT_DIR}/INSTRUMENT.sha256`;
const GWRUN_RS = 'engine/crates/holon-kernel-ref/examples/gwrun.rs';
const RECORD = 'conformance/omega/gw_infer1_runs';
const CORES_LIST = `${RECORD}/lists/cores.sha256`;

// Module digests the closed guard holds (README 2.4; the two RATCHET digests in full as the lane's record holds them).
const GW_WASM = '319939cf24901a455ad4d87ce4cda6444ae80c9194be1417806e786475e2a9c6';
const FIXED_MODULES = Object.freeze({
  'gw.wasm': GW_WASM,
  'kernel.wasm': 'ce5ead1d0b121d3c5351a825c99e1a3970541ad2377969e153b81969bdf657d8',
  'trace': '91bb06583976946b058b50dbcfb814b551b3c54080d0bd7acd9bdd19fb879374',
  'trace_engine.wasm': '8ef7581efb34448c6cc2b79368cabb5ed4e2253876ea5108e2954a88c7a55e4f',
});
// Bit-class modules built here and named by sha256 at the build (README 2.4): no digest to hold before it.
const BUILT_MODULES = new Set(['gwrun', 'pingw', 'blind/eval.mjs']);
// The neutral add-and-xor module (stake section 18 item 2; README 1, arms/neutral.mjs): its 120 bytes' sha256.
const NEUTRAL = 'ecee0f4205f57c89524d6df98382345e3ab876ea1778f70ab913a624b92e7cbe';
// T1 to T4 by sha256 (README 12, "Closed"; T1 to T3 the lane's gwcores.sha256, T4 T2's first 100 bytes then T1's).
const PIN_SEQS = Object.freeze({
  T1: '40aff2e9d2d8922e47afd4648e6967497158785fbd1da870e7110266bf944880',
  T2: '79fda864b037c833ef88f32097e0739845e5ff2afe1699f3de2904ea6fd75edf',
  T3: 'e936cbec6dfc003b025c7a7c0a802f4d60356092dcee1c2660604e4c0b63e27b',
  T4: 'f4b8344e39c961fbbb36dc6954f70b5d090bebc966f6448caf46a4e9d5cc317f',
});
const PIN_RESET = Object.freeze({ T1: null, T2: null, T3: null, T4: 100 });

const BIT_ENGINES = new Set(['K-S', 'K-J', 'H-R', 'R-N', 'R-W', 'B-JS', 'K-S/C', 'K-J/C', 'R-W/C', 'NEUTRAL']);
const TOL_ENGINES = new Set(['ORT', 'RT', 'KS']);
const SPEC_KEYS = new Set(['engines', 'modules', 'cores', 'seqs', 'timing', 'cold', 'recorded_time', 'pageEngine', 'session']);
const SEQ_NAMES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const HEX = /^[0-9a-f]{64}$/;

const sha = (b) => createHash('sha256').update(b).digest('hex');
const refuse = (reason) => { throw new Error(`guard: ${reason}`); };

const git = (args) => execFileSync('git', args, { cwd: repo(), stdio: ['ignore', 'pipe', 'ignore'] });
const gitOk = (args) => { try { git(args); return true; } catch { return false; } };

// The four pinned cores: engine/kernel/pinsgw.json's cores[] (README 2.1), read at the call.
function pinnedCores() {
  const p = JSON.parse(readFileSync(join(repo(), 'engine/kernel/pinsgw.json'), 'utf8'));
  return new Map(p.cores.map((c) => [c.core, c.sha256]));
}

// Every instrument file (README 1, "Instrument files"): every file under engine/kernel/gw_infer1/ but
// INSTRUMENT.sha256, and the referee example gwrun.rs; repository-relative.
function instrumentFiles() {
  const out = [];
  const walk = (rel) => {
    for (const name of readdirSync(join(repo(), rel))) {
      const r = `${rel}/${name}`;
      if (statSync(join(repo(), r)).isDirectory()) walk(r);
      else if (r !== INSTRUMENT_LIST) out.push(r);
    }
  };
  walk(INSTRUMENT_DIR);
  if (existsSync(join(repo(), GWRUN_RS))) out.push(GWRUN_RS);
  return out.sort();
}

// state(spec?) -> {open, commit, coresListed, reason}. `spec.session`, when given, names the running session whose
// g0.json is read; without it the green g0.json of any of sessions 1 to 3 that names the commit serves.
export function state(spec = null) {
  const commit = process.env.GW_INFER1_INSTRUMENT_COMMIT || null;
  const closed = (reason) => ({ open: false, commit, coresListed: false, reason });
  // README 12, Open 1
  if (commit == null) return closed('GW_INFER1_INSTRUMENT_COMMIT is unset');
  if (!/^[0-9a-f]{40}$/.test(commit)) return closed('GW_INFER1_INSTRUMENT_COMMIT is not a full commit id');
  if (!gitOk(['merge-base', '--is-ancestor', commit, BRANCH])) return closed('the commit is not an ancestor of forward/gw-infer1');
  // README 12, Open 2
  let listed;
  try { listed = git(['show', `${commit}:${INSTRUMENT_LIST}`]).toString('utf8'); } catch {
    return closed('the commit holds no INSTRUMENT.sha256');
  }
  const lines = new Map();
  for (const line of listed.split('\n')) {
    if (line === '') continue;
    const m = /^([0-9a-f]{64}) {2}(.+)$/.exec(line);
    if (!m) return closed('INSTRUMENT.sha256 at the commit has a line not in sha256sum form');
    lines.set(m[2], m[1]);
  }
  const files = instrumentFiles();
  if (files.length !== lines.size || files.some((f) => !lines.has(f))) {
    return closed('INSTRUMENT.sha256 at the commit does not list every instrument file of the working tree');
  }
  for (const f of files) {
    if (sha(readFileSync(join(repo(), f))) !== lines.get(f)) return closed(`instrument file ${f} differs from INSTRUMENT.sha256`);
  }
  // README 12, Open 3: the green g0.json of the running session at its committed-record path, and no other path.
  const sessions = spec && spec.session != null ? [spec.session] : [1, 2, 3];
  const stamped = sessions.some((n) => {
    const f = join(repo(), RECORD, `s${n}`, 'gates', 'g0.json');
    if (!existsSync(f)) return false;
    try {
      const g = JSON.parse(readFileSync(f, 'utf8'));
      return g.green === true && g.error == null && g.commit === commit;
    } catch { return false; }
  });
  if (!stamped) return closed('no green g0.json of the session names the commit');
  return { open: true, commit, coresListed: coresListed(commit), reason: 'open' };
}

// README 12, Open 4: lists/cores.sha256 committed on forward/gw-infer1 in a commit that descends from the instrument
// commit, equal to $S/data/cores.sha256 byte for byte.
function coresListed(commit) {
  let last;
  try { last = git(['rev-list', '-1', BRANCH, '--', CORES_LIST]).toString('utf8').trim(); } catch { return false; }
  if (!/^[0-9a-f]{40}$/.test(last) || last === commit) return false;
  if (!gitOk(['merge-base', '--is-ancestor', commit, last])) return false;
  let committed;
  try { committed = git(['show', `${BRANCH}:${CORES_LIST}`]); } catch { return false; }
  const local = join(S(), 'data', 'cores.sha256');
  return existsSync(local) && Buffer.compare(committed, readFileSync(local)) === 0;
}

function committedList() {
  return git(['show', `${BRANCH}:${CORES_LIST}`]).toString('utf8');
}

// timedRecord() -> true only when open: producers write `seconds` only then (README 3.3).
export function timedRecord() {
  return state().open;
}

// The plant directory of a file: the `plants/<plant>/` above it holding plant.json, or null.
function plantRoot(file) {
  const parts = normalize(file).split(sep);
  const i = parts.lastIndexOf('plants');
  if (i < 0 || i + 2 >= parts.length) return null;
  return parts.slice(0, i + 2).join(sep);
}

function checkShape(spec) {
  if (spec == null || typeof spec !== 'object' || Array.isArray(spec)) refuse('spec is not an object');
  for (const k of Object.keys(spec)) if (!SPEC_KEYS.has(k)) refuse(`spec key ${k} is not a key of section 12`);
  if (!Array.isArray(spec.engines) || spec.engines.length === 0) refuse('spec.engines is not a non-empty list');
  for (const k of ['modules', 'cores', 'seqs']) {
    if (spec[k] != null && !Array.isArray(spec[k])) refuse(`spec.${k} is not a list`);
  }
  for (const m of spec.modules ?? []) if (!m || typeof m.key !== 'string' || !HEX.test(m.sha256 ?? '')) refuse('a module without key and sha256');
  for (const c of spec.cores ?? []) if (!c || typeof c.name !== 'string' || !HEX.test(c.sha256 ?? '')) refuse('a core without name and sha256');
  for (const s of spec.seqs ?? []) if (!s || typeof s.name !== 'string' || !HEX.test(s.sha256 ?? '')) refuse('a sequence without name and sha256');
  if (spec.timing != null) {
    for (const x of ['a', 'b']) {
      const t = spec.timing[x];
      if (!t || typeof t.id !== 'string' || !HEX.test(t.module_sha256 ?? '')) refuse(`timing.${x} without id and module_sha256`);
      if (t.core_sha256 != null && !HEX.test(t.core_sha256)) refuse(`timing.${x}.core_sha256 is not a sha256`);
    }
  }
  if (spec.session != null && (!Number.isInteger(spec.session) || spec.session < 1)) refuse('spec.session is not a session number');
  for (const k of ['cold', 'recorded_time', 'pageEngine']) {
    if (spec[k] != null && typeof spec[k] !== 'boolean') refuse(`spec.${k} is not a boolean`);
  }
}

// A core file named in the call must hold the bytes its sha256 names.
function checkCoreFile(c) {
  if (c.file == null) return;
  if (!existsSync(c.file)) refuse(`core ${c.name}: no file ${c.file}`);
  if (sha(readFileSync(c.file)) !== c.sha256) refuse(`core ${c.name}: the file's bytes differ from the sha256 given`);
}

// README 12, "Closed": only what the list allows.
function checkClosed(spec) {
  const engines = spec.engines;
  const modules = spec.modules ?? [];
  const cores = spec.cores ?? [];
  const seqs = spec.seqs ?? [];
  const pins = pinnedCores();

  for (const e of engines) {
    if (TOL_ENGINES.has(e)) refuse(`engine ${e}: a tolerance arm is not started before the instrument commit (Amendment 1, item 5)`);
    if (e !== 'WALK' && !BIT_ENGINES.has(e)) refuse(`engine ${e} is unknown`);
  }
  if (spec.pageEngine === true) refuse("RATCHET's page engine is not started before the instrument commit");
  if (spec.recorded_time === true) refuse('no time is recorded before the instrument commit (stake section 18 item 2)');

  for (const c of cores) {
    if (c.file != null && plantRoot(c.file) != null) refuse(`core ${c.name}: a plant copy of a core is refused before the instrument commit`);
    if (pins.get(c.name) !== c.sha256) refuse(`core ${c.name} is not one of the four pinned cores by sha256`);
    checkCoreFile(c);
  }
  for (const s of seqs) {
    if (!(s.name in PIN_SEQS) || PIN_SEQS[s.name] !== s.sha256) refuse(`sequence ${s.name} is not one of T1 to T4 by sha256`);
    if (s.reset !== undefined && s.reset !== PIN_RESET[s.name]) refuse(`sequence ${s.name}: reset ${s.reset} is not ${PIN_RESET[s.name]}`);
  }

  if (engines.includes('WALK')) {
    // The node walker: one pinned core, the graph's source core, and only graph/<C>.batch or graph/<C>.past of it.
    if (engines.length !== 1) refuse('WALK runs alone');
    if (cores.length !== 1) refuse('WALK takes exactly one core, the graph\'s source core');
    const C = cores[0].name;
    if (modules.length === 0) refuse('WALK names no graph');
    for (const m of modules) {
      if (m.key !== `graph/${C}.batch` && m.key !== `graph/${C}.past`) refuse(`WALK on ${m.key}: only graph/${C}.batch or graph/${C}.past`);
    }
    if (spec.timing != null || spec.cold === true) refuse('WALK is not timed');
    return;
  }

  for (const m of modules) {
    if (m.sha256 === NEUTRAL) continue;
    if (m.key in FIXED_MODULES) {
      if (FIXED_MODULES[m.key] !== m.sha256) refuse(`module ${m.key}: sha256 is not the staked file's (a copy or another build)`);
      continue;
    }
    if (BUILT_MODULES.has(m.key)) continue;
    if (m.key.startsWith('plant/')) refuse(`module ${m.key}: a planted file runs on no engine before the instrument commit`);
    if (/^(graph|dense|ort|rt|rt-unopt|ks|ortnode)\//.test(m.key)) refuse(`module ${m.key}: a tolerance arm's file is not loaded before the instrument commit`);
    refuse(`module ${m.key} is not a module of section 2.4 the closed guard admits`);
  }

  // Timing (README 12, Closed): only NEUTRAL, or gw.wasm A against A' with equal module and core bytes; a cold trial
  // only of NEUTRAL's module or of gw.wasm on a pinned core. Every module of the call is the timed one.
  const timed = spec.timing != null || spec.cold === true;
  if (!timed) return;
  const pinnedShas = new Set(pins.values());
  const mods = new Set(modules.map((m) => m.sha256));
  const onlyNeutral = mods.size === 1 && mods.has(NEUTRAL);
  const onlyGw = mods.size === 1 && mods.has(GW_WASM) && modules.every((m) => m.key === 'gw.wasm');
  if (spec.timing != null) {
    const { a, b } = spec.timing;
    if (a.module_sha256 !== b.module_sha256) refuse('timing of two different modules');
    if ((a.core_sha256 ?? null) !== (b.core_sha256 ?? null)) refuse('timing of one module on two different cores');
    if (a.module_sha256 === NEUTRAL) {
      if (a.id !== 'NEUTRAL' || b.id !== 'NEUTRAL') refuse('the neutral module is timed under its own id, NEUTRAL');
    } else if (a.module_sha256 === GW_WASM) {
      if (!['K-S', 'K-S/C'].includes(a.id) || a.id !== b.id) refuse('gw.wasm is timed as K-S or K-S/C, A against A\'');
      if (!pinnedShas.has(a.core_sha256)) refuse('gw.wasm is timed only on a pinned core');
    } else {
      refuse('timing of a module other than NEUTRAL\'s or gw.wasm');
    }
    if (!mods.has(a.module_sha256) || mods.size !== 1) refuse('a module of the call is not the timed module');
  }
  if (spec.cold === true) {
    if (!onlyNeutral && !onlyGw) refuse('a cold trial only of the neutral module or of gw.wasm');
    if (onlyGw && (cores.length !== 1 || !pinnedShas.has(cores[0].sha256))) refuse('a cold trial of gw.wasm runs on one pinned core');
  }
  if (onlyGw && !engines.every((e) => e === 'K-S' || e === 'K-S/C')) refuse('gw.wasm is timed as K-S or K-S/C only');
  if (onlyNeutral && !engines.every((e) => e === 'NEUTRAL')) refuse('the neutral module is timed as NEUTRAL only');
  if (!onlyNeutral && !onlyGw) refuse('timing of a module other than NEUTRAL\'s or gw.wasm');
}

// README 12, "Open": every staked run; WALK is a development test and is refused; a core outside the four pinned
// needs the committed list (condition 4) or a plant copy with its plant.json naming the gate and plant.
function checkOpen(spec, st) {
  const pins = pinnedCores();
  if (spec.engines.includes('WALK')) refuse('WALK is a development test, refused while the guard is open');
  for (const e of spec.engines) if (!BIT_ENGINES.has(e) && !TOL_ENGINES.has(e)) refuse(`engine ${e} is unknown`);
  const list = st.coresListed ? committedList() : '';
  const listedAs = (h, file) => list.split('\n').includes(`${h}  ${file}`);
  for (const c of spec.cores ?? []) {
    checkCoreFile(c);
    if (pins.get(c.name) === c.sha256) continue;
    const root = c.file != null ? plantRoot(c.file) : null;
    if (root != null && normalize(root).startsWith(join(S(), 'runs') + sep)) {
      const pj = join(root, 'plant.json');
      if (!existsSync(pj)) refuse(`core ${c.name}: a plant directory with no plant.json`);
      const r = JSON.parse(readFileSync(pj, 'utf8'));
      if (typeof r.gate !== 'string' || typeof r.plant !== 'string') refuse(`core ${c.name}: plant.json names no gate and plant`);
      continue;
    }
    if (!st.coresListed) refuse(`core ${c.name}: lists/cores.sha256 is not committed after the instrument commit (stake section 4)`);
    if (!listedAs(c.sha256, `${c.name}.core`)) refuse(`core ${c.name}: its sha256 is not in the committed lists/cores.sha256`);
  }
  for (const s of spec.seqs ?? []) {
    if (!SEQ_NAMES.includes(s.name)) refuse(`sequence ${s.name} is unknown`);
    if (PIN_SEQS[s.name] === s.sha256) continue;
    if (!st.coresListed || !listedAs(s.sha256, `${s.name}.seq`)) refuse(`sequence ${s.name}: its sha256 is not in the committed lists/cores.sha256`);
  }
}

// assertAllowed(spec) -> void; throws Error('guard: <reason>').
export function assertAllowed(spec) {
  checkShape(spec);
  const st = state(spec);
  if (st.open) checkOpen(spec, st);
  else checkClosed(spec);
}
