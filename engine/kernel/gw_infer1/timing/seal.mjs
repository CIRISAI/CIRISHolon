// timing/seal.mjs: the sealed writer (openLines), the pack and the bank ref (README 2.7, 3.6, 7.5, 8; stake section 7,
// "The seal", points 1 and 2). Node only.
//
//   node timing/seal.mjs pack --session <n> --out <$R> [--tag <word>]     prints exactly one line: "<sha256>  <bytes>"
//   node timing/seal.mjs bank --session <n> --date <YYYY-MM-DD> [--tag <word>]   prints "<ref> <commit>"
//
// A sealed cell's lines go only under $RUN/sealed/ and to nothing else (README 8): openLines prints nothing and its
// errors name a key, never a value of a line; pack prints only the pack's sha256 and byte count.

import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { closeSync, createReadStream, existsSync, mkdirSync, openSync, renameSync, rmSync, statSync, writeFileSync,
  writeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cell as cellOf } from '../lib/names.mjs';
import { at, record, rel, repo, run, S } from '../lib/paths.mjs';
import { state } from '../lib/guard.mjs';
import { rawLine, sameKey, sideLine } from './core.mjs';

// README 3.6, 7.5: the parts that write timing lines. F1 writes none (README 3.6).
const TIMED_PARTS = new Set(['G', 'GC', 'A', 'B', 'H', 'C1', 'C2', 'D1', 'D2']);
// README 3.6, "Absolute clocks in the parts that hold a sealed arm": parts B and H.
const STRIP_PARTS = new Set(['B', 'H']);
const STRIPPED = ['t_start', 'keys', 'steal_before', 'steal_after'];

// The committed copy of an unsealed side line in parts B and H (README 3.6): t_start, keys, steal_before and
// steal_after null, and one added field, steal_delta (steal_after - steal_before of that pass), written last.
export function stripSide(side) {
  const s = { ...side };
  const delta = Number.isInteger(side.steal_before) && Number.isInteger(side.steal_after)
    ? side.steal_after - side.steal_before : null;
  for (const k of STRIPPED) s[k] = null;
  s.steal_delta = delta;
  return s;
}

// openLines({session, part, attempt, runDir, out}) -> {write(raw, side), close()} (README 2.7, 8). Routes by
// cell(raw.cell).sealed: a sealed cell's raw and side lines to $RUN/sealed/timing/<part>.a<k>.{raw,side}.jsonl; an
// unsealed cell's raw line to $R/timing/<part>.a<k>.raw.jsonl and its side line to $R/timing/<part>.a<k>.side.jsonl,
// in parts B and H stripped (stripSide) with the whole side line also to $RUN/sealed/timing/ (README 3.6: "In those
// two parts the side line of an unsealed cell is written whole only under $RUN/sealed/timing/"). Each file is
// created by its first line and refused when it exists (an attempt's files have one writer). A line of a cell of
// another part is refused.
export function openLines({ session, part, attempt, runDir, out }) {
  if (session !== 1 && session !== 2 && session !== 3) throw new Error(`seal: session ${session}`);
  if (!TIMED_PARTS.has(part)) throw new Error(`seal: part ${JSON.stringify(part)} writes no timing line (README 3.6)`);
  if (!Number.isInteger(attempt) || attempt < 1) throw new Error(`seal: attempt ${attempt}`);
  const where = at(runDir, out);
  const strip = STRIP_PARTS.has(part);
  const fds = new Map();
  let closed = false;
  const put = (file, obj) => {
    let fd = fds.get(file);
    if (fd === undefined) {
      mkdirSync(dirname(file), { recursive: true });
      try { fd = openSync(file, 'wx'); } catch (e) {
        const err = new Error(`seal: ${rel(file)} exists or cannot be created (${e.code})`);
        err.file = rel(file);
        throw err;
      }
      fds.set(file, fd);
    }
    writeSync(fd, JSON.stringify(obj) + '\n');
  };
  return {
    write(raw, side) {
      if (closed) throw new Error('seal: the writer is closed');
      const r = rawLine(raw);
      const s = sideLine(side);
      if (r.session !== session || !sameKey(r, s)) throw new Error('seal: the side line is not keyed as its raw line');
      const c = cellOf(r.cell);
      if (c.part !== part) throw new Error(`seal: cell ${r.cell} is not of part ${part}`);
      if (c.sealed) {
        put(where.timingFile(part, attempt, 'raw', true), r);
        put(where.timingFile(part, attempt, 'side', true), s);
        return;
      }
      put(where.timingFile(part, attempt, 'raw', false), r);
      if (strip) {
        put(where.timingFile(part, attempt, 'side', false), stripSide(s));
        put(where.timingFile(part, attempt, 'side', true), s);
      } else {
        put(where.timingFile(part, attempt, 'side', false), s);
      }
    },
    async close() {
      if (closed) return;
      closed = true;
      for (const fd of fds.values()) closeSync(fd);
      fds.clear();
    },
  };
}

// README 8: tags serve rereads only: `g9` at a session's first reread of G9, `g9.<j>` at its j-th, j >= 2.
const TAG = /^g9(\.([2-9]|[1-9][0-9]+))?$/;
function checkTag(tag) {
  if (tag != null && (typeof tag !== 'string' || !TAG.test(tag))) {
    throw new Error(`seal: tag ${JSON.stringify(tag)} is not g9 or g9.<j> with j >= 2 (README 8)`);
  }
}
const sessionOk = (session) => {
  if (session !== 1 && session !== 2 && session !== 3) throw new Error(`seal: session ${session}`);
  return session;
};
// The pack's file name: seal-s<n>.tar, or seal-s<n>-<tag>.tar (README 8).
export const packName = (session, tag = null) => `seal-s${sessionOk(session)}${tag ? '-' + tag : ''}.tar`;

// The error file of README 8, "Errors": $RUN/sealed/errors/<program>.<part>.a<k>.txt. pack has no part and no
// attempt; its name there is `seal.pack` (with `.<tag>` for a tagged pack), and `.<j>` is added before `.txt` when
// the file exists, j the first free number from 1.
function errorFileFor(runDir, tag) {
  const base = join(at(runDir).sealed(), 'errors', `seal.pack${tag ? '.' + tag : ''}`);
  if (!existsSync(base + '.txt')) return base + '.txt';
  for (let j = 1; ; j++) if (!existsSync(`${base}.${j}.txt`)) return `${base}.${j}.txt`;
}

const sha256File = (file) => new Promise((resolve, reject) => {
  const h = createHash('sha256');
  createReadStream(file).on('error', reject).on('data', (d) => h.update(d)).on('end', () => resolve(h.digest('hex')));
});

// pack({session, runDir, out, tag = null, tar = null}) -> {sha256, bytes} (README 8). Writes the pack of
// $RUN/sealed by GNU tar with the options README 8 names, and the record $R/seal.json (or $R/seal.<tag>.json)
// {"file", "sha256", "bytes"}. `tar` defaults to seal-s<n>[-<tag>].tar beside the run directory, which is
// $S/runs/ for the staked run directory run(session) (README 8: "$S/runs/seal-s<n>[-<tag>].tar unless given").
// Refuses (throws, exit 2) to write over a pack or a record that exists. An error met once the folder is read is
// written as README 8's "Errors" has it: its message, the tar's standard error and the stack only to the error file
// under $RUN/sealed/errors/; the error thrown carries only the class, `file` (the folder as rel() gives it) and
// `errorFile`.
export async function pack({ session, runDir, out, tag = null, tar = null }) {
  sessionOk(session);
  checkTag(tag);
  const sealedDir = at(runDir).sealed();
  const tarFile = tar ?? join(dirname(at(runDir).root()), packName(session, tag));
  const recFile = join(record(out), tag ? `seal.${tag}.json` : 'seal.json');
  if (existsSync(tarFile)) throw new Error(`seal: the pack ${rel(tarFile)} exists; pack does not write over it`);
  if (existsSync(recFile)) throw new Error(`seal: the record ${rel(recFile)} exists; pack does not write over it`);
  if (!existsSync(sealedDir) || !statSync(sealedDir).isDirectory()) throw new Error(`seal: no folder ${rel(sealedDir)}`);
  const part = `${tarFile}.part`;
  try {
    const t = spawnSync('tar', ['--sort=name', '--mtime=@0', '--owner=0', '--group=0', '--numeric-owner', '--format=gnu',
      '-C', sealedDir, '-cf', part, '.'], { stdio: ['ignore', 'ignore', 'pipe'] });
    if (t.error) throw t.error;
    if (t.status !== 0) {
      const e = new Error(`tar exited ${t.status}: ${t.stderr.toString('utf8')}`);
      e.name = 'TarError';
      throw e;
    }
    const sha256 = await sha256File(part);
    const bytes = statSync(part).size;
    renameSync(part, tarFile);
    mkdirSync(dirname(recFile), { recursive: true });
    writeFileSync(recFile, JSON.stringify({ file: packName(session, tag), sha256, bytes }) + '\n');
    return { sha256, bytes };
  } catch (e) {
    rmSync(part, { force: true });
    const errorFile = errorFileFor(runDir, tag);
    mkdirSync(dirname(errorFile), { recursive: true });
    writeFileSync(errorFile, `${e.name}: ${e.message}\n${e.stack ?? ''}\n`);
    const sealedErr = new Error(`seal: pack: ${e.name}`);
    sealedErr.name = e.name;
    sealedErr.file = rel(sealedDir);
    sealedErr.errorFile = errorFile;
    sealedErr.sealed = true;
    throw sealedErr;
  }
}

const DATE = /^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/;
const BANK_ROOT = 'refs/bank';
// A development root for the test's one ref (README 12: a development run writes no staked bank ref).
const DEV_ROOT = 'refs/dev/gw-infer1-test';

// bankRef({session, date, tag = null, refRoot = 'refs/bank'}) -> refs/bank/<date>/kernel.gw.infer1/seal-s<n>[-<tag>]
// (README 8; stake section 7, "The seal", point 2).
export function bankRef({ session, date, tag = null, refRoot = BANK_ROOT }) {
  sessionOk(session);
  checkTag(tag);
  if (typeof date !== 'string' || !DATE.test(date)) throw new Error(`seal: date ${JSON.stringify(date)} is not YYYY-MM-DD`);
  if (refRoot !== BANK_ROOT && refRoot !== DEV_ROOT) throw new Error(`seal: ref root ${refRoot}`);
  return `${refRoot}/${date}/kernel.gw.infer1/seal-s${session}${tag ? '-' + tag : ''}`;
}

// bank({session, date, tag = null, tar = null}) -> {ref, commit} (README 8). Writes the bank ref without touching a
// branch, the index or a working tree: the pack as a blob, a tree of one entry named seal-s<n>[-<tag>].tar, a commit
// of that tree, and `git update-ref <ref> <commit> ""`, whose empty old value makes git refuse a ref that exists
// (exit 2). `tar` defaults to $S/runs/seal-s<n>[-<tag>].tar. `refRoot` is `refs/bank`; the development test alone
// gives `refs/dev/gw-infer1-test`, refused while the guard is open (README 12: every development option is).
export async function bank({ session, date, tag = null, tar = null, refRoot = BANK_ROOT }) {
  if (refRoot !== BANK_ROOT && state().open) throw new Error('seal: a development ref root is refused while the guard is open');
  const ref = bankRef({ session, date, tag, refRoot });
  const name = packName(session, tag);
  const tarFile = tar ?? join(S(), 'runs', name);
  if (!existsSync(tarFile)) throw new Error(`seal: no pack ${rel(tarFile)}`);
  const git = (args, input = undefined) => execFileSync('git', args, { cwd: repo(), input,
    stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'] }).toString('utf8').trim();
  const exists = spawnSync('git', ['rev-parse', '--verify', '--quiet', ref], { cwd: repo(), stdio: 'ignore' });
  if (exists.status === 0) throw new Error(`seal: the ref ${ref} exists; bank does not write over it`);
  const blob = git(['hash-object', '-w', tarFile]);
  const tree = git(['mktree'], `100644 blob ${blob}\t${name}\n`);
  // README 8 gives the first pack's message; a tagged pack's names its tag.
  const msg = `GW-INFER-1 seal, session ${session}${tag ? ', tag ' + tag : ''}`;
  const commit = git(['commit-tree', tree, '-m', msg]);
  const u = spawnSync('git', ['update-ref', ref, commit, ''], { cwd: repo(), stdio: ['ignore', 'ignore', 'pipe'] });
  if (u.status !== 0) throw new Error(`seal: git update-ref refused ${ref}: ${u.stderr.toString('utf8').trim()}`);
  return { ref, commit };
}

// argsToOpts(argv) -> opts for main (README 11.1, conventions): the command, its flags as camelCase keys, and the
// staked directories: runDir = run(session), out = --out.
export function argsToOpts(argv) {
  const [command, ...rest] = argv;
  if (command !== 'pack' && command !== 'bank') throw new Error('seal: usage: seal.mjs pack|bank --session <n> ...');
  const opts = { command, tag: null };
  const known = command === 'pack' ? ['--session', '--out', '--tag'] : ['--session', '--date', '--tag'];
  for (let i = 0; i < rest.length; i += 2) {
    const flag = rest[i];
    const v = rest[i + 1];
    if (!known.includes(flag) || v === undefined) throw new Error(`seal: ${command} takes ${known.join(', ')}`);
    if (flag === '--session') opts.session = Number(v);
    else opts[flag.slice(2)] = v;
  }
  if (!Number.isInteger(opts.session)) throw new Error('seal: --session <n> is required');
  if (command === 'pack') {
    if (opts.out == null) throw new Error('seal: pack needs --out <$R>');
    opts.runDir = run(opts.session);
  } else if (opts.date == null) {
    throw new Error('seal: bank needs --date <YYYY-MM-DD>');
  }
  return opts;
}

// main(opts) -> exit code (README conventions). opts: {command: 'pack'|'bank', session, out, runDir, date, tag, tar?,
// refRoot?}. pack prints exactly one line, "<sha256>  <bytes>"; bank prints "<ref> <commit>". An error is exit 2: a
// refusal or an error before the folder is read prints its message; an error met over the folder prints its class
// and the folder only (README 8, "Errors").
export async function main(opts) {
  try {
    if (opts.command === 'pack') {
      const r = await pack({ session: opts.session, runDir: opts.runDir, out: opts.out, tag: opts.tag ?? null,
        tar: opts.tar ?? null });
      process.stdout.write(`${r.sha256}  ${r.bytes}\n`);
      return 0;
    }
    if (opts.command === 'bank') {
      const r = await bank({ session: opts.session, date: opts.date, tag: opts.tag ?? null, tar: opts.tar ?? null,
        refRoot: opts.refRoot ?? BANK_ROOT });
      process.stdout.write(`${r.ref} ${r.commit}\n`);
      return 0;
    }
    throw new Error(`seal: command ${JSON.stringify(opts.command)}`);
  } catch (e) {
    if (e.sealed) process.stderr.write(`seal: error: ${e.name}: ${e.file}\n`);
    else process.stderr.write(`${e.message}\n`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let code;
  try { code = await main(argsToOpts(process.argv.slice(2))); } catch (e) {
    process.stderr.write(`${e.message}\n`);
    code = 2;
  }
  process.exitCode = code;
}
