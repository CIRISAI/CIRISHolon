// lib/paths.mjs: $S, $RUN, record paths and rel() (README 2.7, conventions, section 11). Node only.
// No path string of the scratch or of a home directory is held here: $S comes from GW_INFER1_SCRATCH.

import { execFileSync } from 'node:child_process';
import { dirname, isAbsolute, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// S() -> $S; throws when GW_INFER1_SCRATCH is unset (conventions: a program refuses to start without it, exit 2).
export function S() {
  const s = process.env.GW_INFER1_SCRATCH;
  if (!s) throw new Error('paths: GW_INFER1_SCRATCH is unset');
  if (!isAbsolute(s)) throw new Error('paths: GW_INFER1_SCRATCH is not an absolute path');
  return normalize(s).replace(/\/+$/, '');
}

const sessionNumber = (session) => {
  if (!Number.isInteger(session) || session < 1) throw new Error(`paths: session ${session} is not a positive integer`);
  return session;
};

// run(session) -> $S/runs/s<n> (README conventions).
export function run(session) {
  return join(S(), 'runs', `s${sessionNumber(session)}`);
}

// sealed(session) -> $RUN/sealed (README section 8).
export function sealed(session) {
  return join(run(session), 'sealed');
}

let repoRoot = null;
// repo() -> the worktree root by `git rev-parse --show-toplevel`. Asked first from this file's own directory; a copy of
// this file under $RUN/plants/ lies outside the worktree, and is then asked from the working directory.
export function repo() {
  if (repoRoot) return repoRoot;
  const ask = (cwd) => execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const here = dirname(fileURLToPath(import.meta.url));
  let root;
  try { root = ask(here); } catch { root = ask(process.cwd()); }
  repoRoot = normalize(root);
  return repoRoot;
}

// record(out) -> the absolute $R. `out` is repository-relative (the --out of section 11.1), `$S/...`, or absolute.
export function record(out) {
  if (typeof out !== 'string' || out === '') throw new Error('paths: out is not a path');
  if (out.startsWith('$S/')) return join(S(), out.slice(3));
  if (isAbsolute(out)) return normalize(out);
  return resolve(repo(), out);
}

const under = (p, root) => p === root || p.startsWith(root + sep);

// rel(p) -> `$S/...` for a path under $S, a repository-relative path for a path under the worktree; a relative path
// (taken as repository-relative) and a `$S/` form are returned normalised; any other absolute path throws (README
// conventions: every path printed or written into a committed file is one of these two forms).
export function rel(p) {
  if (typeof p !== 'string' || p === '') throw new Error('paths: rel of a non-path');
  if (p.startsWith('$S/')) return '$S/' + normalize(p.slice(3));
  if (!isAbsolute(p)) {
    const n = normalize(p);
    if (n === '..' || n.startsWith('../')) throw new Error(`paths: rel of a path outside the worktree: ${p}`);
    return n;
  }
  const a = normalize(p);
  const s = S();
  if (under(a, s)) return a === s ? '$S' : '$S/' + relative(s, a);
  const r = repo();
  if (under(a, r)) return a === r ? '.' : relative(r, a);
  throw new Error('paths: rel of an absolute path outside $S and the worktree');
}

const ext = (e) => {
  if (typeof e !== 'string' || e === '') throw new Error('paths: empty extension');
  return e.startsWith('.') ? e.slice(1) : e;
};
const attemptTag = (attempt) => {
  if (!Number.isInteger(attempt) || attempt < 1) throw new Error(`paths: attempt ${attempt} is not a positive integer`);
  return `a${attempt}`;
};

// The path functions over one run directory (README 2.7, `at`). `out` is optional and serves only the unsealed form
// of timingFile, whose lines go to $R/timing/ (README 3.6, 7.5), a directory the run directory does not name.
export function at(runDir, out = null) {
  if (typeof runDir !== 'string' || !isAbsolute(runDir)) throw new Error('paths: runDir is not an absolute path');
  const root = normalize(runDir).replace(/\/+$/, '');
  return Object.freeze({
    root: () => root,
    sealed: () => join(root, 'sealed'),
    // README 11: $RUN/eq/<PRODUCER_DIR>/<CORE>/<SEQ>.<ext>
    eqFile: (producerDir, core, seq, e) => join(root, 'eq', producerDir, core, `${seq}.${ext(e)}`),
    // README 9.9: $RUN/g8/<ARM>/<CORE>/<graph>/<name>; with graph null, $RUN/g8/<ARM>/<CORE>/<name> (onebyte.json)
    g8File: (arm, core, graph, name) => (graph == null
      ? join(root, 'g8', arm, core, name) : join(root, 'g8', arm, core, graph, name)),
    // README 3.6, 8: sealed lines under $RUN/sealed/timing/; unsealed under $R/timing/
    timingFile: (part, attempt, kind, isSealed) => {
      if (kind !== 'raw' && kind !== 'side') throw new Error(`paths: timing kind ${kind}`);
      const name = `${part}.${attemptTag(attempt)}.${kind}.jsonl`;
      if (isSealed) return join(root, 'sealed', 'timing', name);
      if (out == null) throw new Error('paths: the unsealed timing file lies under $R; give at(runDir, out)');
      return join(record(out), 'timing', name);
    },
  });
}

// The session forms are at(run(session))'s, with $R the session's committed record directory (README section 11).
const sessionOut = (session) => `conformance/omega/gw_infer1_runs/s${sessionNumber(session)}`;
export const eqFile = (session, producerDir, core, seq, e) => at(run(session)).eqFile(producerDir, core, seq, e);
export const g8File = (session, arm, core, graph, name) => at(run(session)).g8File(arm, core, graph, name);
export const timingFile = (session, part, attempt, kind, isSealed) =>
  at(run(session), sessionOut(session)).timingFile(part, attempt, kind, isSealed);

// README 7.5: $R/parts/<part>.a<k>.json (the program's) or .run.json (run.sh's).
export function partFile(out, part, attempt, who) {
  if (who !== 'program' && who !== 'run') throw new Error(`paths: part file writer ${who}`);
  return join(record(out), 'parts', `${part}.${attemptTag(attempt)}.${who === 'run' ? 'run.json' : 'json'}`);
}

// README 3.7, 9.0: $R/gates/<gate>[.<part>][.<when>].json, the gate's name in lower case.
export function gateFile(out, gate, part = null, when = null) {
  if (typeof gate !== 'string' || !/^G\d+[a-z]?$/.test(gate)) throw new Error(`paths: gate name ${gate}`);
  return join(record(out), 'gates', `${gate.toLowerCase()}${part ? '.' + part : ''}${when ? '.' + when : ''}.json`);
}
