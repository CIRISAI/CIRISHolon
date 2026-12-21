// gates/g0.mjs: G0 instrument, with plant P0 (README 9.2; stake section 8, G0; stake section 18 items 3 and 4).
// Node only. Package E.
//
//   node gates/g0.mjs --session <n> --out $R [--substitute <path>=<file>]...
//
// Input: GW_INFER1_INSTRUMENT_COMMIT, the full 40-digit id. Rows: one per instrument file (README 1), green when the
// sha256 of the working-tree file, of the blob `<commit>:<path>` and of the file's line in the commit's
// INSTRUMENT.sha256 are all three present and equal; one row for INSTRUMENT.sha256 itself (present at the commit, every
// line in sha256sum form); one row for the file list (the working tree's instrument files, tracked and untracked, equal
// to `git ls-tree -r --name-only <commit>` over the same paths and to INSTRUMENT.sha256's names). INSTRUMENT.sha256 is
// read from the commit, as lib/guard.mjs reads it (README 12, Open 2). The JSON carries `commit` and `tree_sha256`, the
// sha256 of the commit's INSTRUMENT.sha256.
//
// Plant P0 (stake section 8: "one byte appended to a copy of run.sh listed in place of the original"): the copy is
// made under $RUN/plants/P0/ before any row is read and its sector printed first (stake section 8, head); the rows are
// then read again with the copy in place of run.sh, exactly as `--substitute engine/kernel/gw_infer1/run.sh=<copy>`
// substitutes it (README 9.2), and G0 convicts P0 when that reading has a red row. G0 runs the plant itself in the same
// run, so the one g0.json of the session holds the gate and its plant (README 9.0: a gate's JSON lists its plants);
// `--substitute` on the command line substitutes a file in the gate's own reading.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { gate } from '../lib/gate.mjs';
import * as paths from '../lib/paths.mjs';
import { copyFile } from '../lib/plant.mjs';
import { GWRUN_RS, INSTRUMENT_DIR, INSTRUMENT_LIST, instrumentFiles, parseSums } from '../provenance.mjs';

export const P0_FILE = `${INSTRUMENT_DIR}/run.sh`;
const sha = (b) => createHash('sha256').update(b).digest('hex');

function git(args, input = undefined) {
  return execFileSync('git', args, { cwd: paths.repo(), input, maxBuffer: 1 << 30,
    stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'] });
}

// commitFiles(commit) -> {blobs: Map(path -> sha256 of the blob's bytes), list: Map(path -> sha256) | null,
// listSha256: hex | null, listError: str | null}. `blobs` holds every file of `git ls-tree -r` over the instrument's
// paths but INSTRUMENT.sha256; `list` is the commit's INSTRUMENT.sha256 parsed.
export function commitFiles(commit) {
  const ls = git(['ls-tree', '-r', '-z', commit, '--', INSTRUMENT_DIR, GWRUN_RS]).toString('utf8');
  const entries = [];
  let listId = null;
  for (const rec of ls.split('\0')) {
    if (rec === '') continue;
    const m = /^(\d{6}) (\w+) ([0-9a-f]{40,64})\t(.+)$/s.exec(rec);
    if (!m) throw new Error(`g0: a line of git ls-tree not read: ${rec.slice(0, 80)}`);
    if (m[2] !== 'blob') continue;
    if (m[4] === INSTRUMENT_LIST) listId = m[3];
    else entries.push({ path: m[4], id: m[3] });
  }
  const ids = [...entries.map((e) => e.id), ...(listId ? [listId] : [])];
  const bytes = catBlobs(ids);
  const blobs = new Map(entries.map((e) => [e.path, sha(bytes.get(e.id))]));
  if (listId == null) return { blobs, list: null, listSha256: null, listError: 'absent at the commit' };
  const listBytes = bytes.get(listId);
  try {
    return { blobs, list: parseSums(listBytes.toString('utf8')), listSha256: sha(listBytes), listError: null };
  } catch (e) {
    return { blobs, list: null, listSha256: sha(listBytes), listError: e.message };
  }
}

// Every blob's bytes by one `git cat-file --batch` (README 9.2: "the blob git show <commit>:<path>").
function catBlobs(ids) {
  const out = new Map();
  if (ids.length === 0) return out;
  const buf = git(['cat-file', '--batch'], ids.join('\n') + '\n');
  let i = 0;
  for (const id of ids) {
    const nl = buf.indexOf(0x0a, i);
    const head = buf.subarray(i, nl).toString('utf8').split(' ');
    if (head[0] !== id || head[1] !== 'blob') throw new Error(`g0: git cat-file gave ${head.join(' ')} for ${id}`);
    const n = Number(head[2]);
    out.set(id, buf.subarray(nl + 1, nl + 1 + n));
    i = nl + 1 + n + 1;
  }
  return out;
}

// workingFiles(substitute) -> Map(path -> sha256) of the working tree's instrument files; a path in `substitute`
// (Map or object path -> file) is read from that file in place of its own.
export function workingFiles(substitute = {}) {
  const sub = substitute instanceof Map ? substitute : new Map(Object.entries(substitute));
  for (const p of sub.keys()) {
    if (!p.startsWith(`${INSTRUMENT_DIR}/`) && p !== GWRUN_RS) throw new Error(`g0: --substitute of ${p}, not an instrument file`);
  }
  const root = paths.repo();
  const files = instrumentFiles(root);
  return new Map(files.map((f) => [f, sha(readFileSync(sub.has(f) ? sub.get(f) : join(root, f)))]));
}

const short = (h) => (h == null ? 'absent' : h);

// rowsOf({commit, substitute}) -> {rows: [{id, ok, what}], commit facts}. README 9.2's rows, in path order, the
// INSTRUMENT.sha256 row first and the list row last.
export function rowsOf({ commit, substitute = {} }) {
  const c = commitFiles(commit);
  const wt = workingFiles(substitute);
  const list = c.list ?? new Map();
  const rows = [];
  rows.push({ id: 'INSTRUMENT.sha256', ok: c.list != null,
    what: c.list != null ? `INSTRUMENT.sha256 at the commit: ${list.size} lines, sha256 ${c.listSha256}`
      : `INSTRUMENT.sha256 at the commit: ${c.listError}` });
  const all = [...new Set([...wt.keys(), ...c.blobs.keys(), ...list.keys()])].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  for (const p of all) {
    const a = wt.get(p) ?? null;
    const b = c.blobs.get(p) ?? null;
    const l = list.get(p) ?? null;
    const ok = a != null && a === b && b === l;
    rows.push({ id: p, ok, what: ok ? `${p} ${a}`
      : `${p}: working tree ${short(a)}, commit ${short(b)}, INSTRUMENT.sha256 ${short(l)}` });
  }
  const sameSet = (x, y) => x.length === y.length && x.every((v) => y.includes(v));
  const wk = [...wt.keys()];
  const ck = [...c.blobs.keys()];
  const lk = [...list.keys()];
  const listOk = c.list != null && sameSet(wk, ck) && sameSet(wk, lk);
  const only = (x, ys) => x.filter((v) => ys.some((y) => !y.includes(v)));
  rows.push({ id: 'file list', ok: listOk, what: listOk
    ? `file list: ${wk.length} files, the working tree's, the commit's and INSTRUMENT.sha256's alike`
    : `file list: working tree ${wk.length}, commit ${ck.length}, INSTRUMENT.sha256 ${lk.length}; not in all three: ${
      [...new Set([...only(wk, [ck, lk]), ...only(ck, [wk, lk]), ...only(lk, [wk, ck])])].join(', ') || '-'}` });
  return { rows, listSha256: c.listSha256, files: wk.length };
}

// makeP0({session, runDir, file}) -> {copy, added}: the file copied by lib/plant.mjs under <runDir>/plants/P0/ and one
// byte (LF) appended to the copy. `added` is the copy's length less the original's, after the copy's other bytes are
// held equal to the original's.
export async function makeP0({ session, runDir, file = P0_FILE }) {
  const src = join(paths.repo(), file);
  if (!existsSync(src)) throw new Error(`g0: plant P0: no file ${file} in the working tree`);
  const copy = await copyFile({ plant: 'P0', session, src: file, name: basename(file), root: runDir });
  appendFileSync(copy, Buffer.from([0x0a]));
  const a = readFileSync(src);
  const b = readFileSync(copy);
  if (!b.subarray(0, a.length).equals(a)) throw new Error('g0: plant P0: the copy does not begin with the original');
  return { copy, added: b.length - a.length };
}

// parseSubstitute(list) -> Map(path -> absolute file) from `<path>=<file>` strings.
export function parseSubstitute(list) {
  const m = new Map();
  for (const s of list == null ? [] : Array.isArray(list) ? list : [list]) {
    const i = s.indexOf('=');
    if (i <= 0 || i === s.length - 1) throw new Error(`g0: --substitute ${s} is not <path>=<file>`);
    const f = s.slice(i + 1);
    m.set(s.slice(0, i), f.startsWith('$S/') ? join(paths.S(), f.slice(3)) : resolve(f));
  }
  return m;
}

// main(opts) -> exit code. opts: {session, out, runDir, substitute?: [str] | str, commit?: hex, plantFile?: path}.
// `commit` defaults to GW_INFER1_INSTRUMENT_COMMIT; `plantFile` (P0's file) to run.sh. The development test passes a
// scratch commit as `commit` and its `out` under $S/dev/, which the guard never reads (README 12).
export async function main(opts) {
  const g = gate({ name: 'G0', session: opts.session, out: opts.out, exit: false });
  try {
    paths.S();
    const commit = opts.commit ?? process.env.GW_INFER1_INSTRUMENT_COMMIT ?? null;
    if (commit == null) throw new Error('g0: GW_INFER1_INSTRUMENT_COMMIT is unset');
    if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error('g0: GW_INFER1_INSTRUMENT_COMMIT is not a full 40-digit commit id');
    try { git(['cat-file', '-e', `${commit}^{commit}`]); } catch { throw new Error(`g0: ${commit} is not a commit here`); }
    if (typeof opts.runDir !== 'string') throw new Error('g0: runDir is required');
    const substitute = parseSubstitute(opts.substitute);
    const plantFile = opts.plantFile ?? P0_FILE;
    const name = basename(plantFile);

    // Stake section 8, head: the plant's sector is counted and printed before the gate's first row is read.
    const p0 = await makeP0({ session: opts.session, runDir: opts.runDir, file: plantFile });
    g.sector('P0', `1 byte appended to ${name}`, p0.added);

    const r = rowsOf({ commit, substitute });
    for (const row of r.rows) g.row(row.id, row.ok, row.what);

    const planted = rowsOf({ commit, substitute: new Map([...substitute, [plantFile, p0.copy]]) });
    const red = planted.rows.filter((x) => !x.ok);
    for (const row of red) g.plantRow('P0', row.id, false, row.what);
    g.plant('P0', red.length > 0);

    g.set('commit', commit);
    g.set('tree_sha256', r.listSha256);
    g.set('files', r.files);
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

function parseArgs(argv) {
  const o = { substitute: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = argv[i + 1];
    if (a === '--session') { o.session = Number(v); i++; }
    else if (a === '--out') { o.out = v; i++; }
    else if (a === '--substitute') { o.substitute.push(v); i++; }
    else throw new Error(`g0: argument ${a}`);
  }
  if (!Number.isInteger(o.session) || o.session < 1 || typeof o.out !== 'string') {
    throw new Error('g0: usage: node gates/g0.mjs --session <n> --out $R [--substitute <path>=<file>]');
  }
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
    opts.runDir = paths.run(opts.session);
  } catch (e) { console.log(e.message); process.exit(2); }
  main(opts).then((c) => process.exit(c));
}
