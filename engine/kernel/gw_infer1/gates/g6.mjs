// gates/g6.mjs: G6 page transport, with plant P6 (README 6.6, 9.11; stake section 8, G6: "The digest the page takes
// of each logits buffer equals the host's digest of the bytes the page returns; EXACT"). Node only. Package B.
//
//   node gates/g6.mjs --session <n> --attempt <k> --out $R
//
// Rows: one per line of part E's put log $RUN/page/E.a<k>.put.jsonl, green when `page_sha256 == host_sha256`.
// Plant P6 (stake G6: "the page host changes one byte of one returned buffer in transit; G6 FAILS if the two digests
// still agree. Nonzero in: that byte"): a copy of the instrument tree under $RUN/plants/P6/ whose page/host.js flips
// byte 0 of the first buffer it PUTs, after its digest is taken and before the send (`// PLANT-P6`). The committed
// server serves that copy (`--root $RUN/plants/P6`, `--store $RUN/plants/P6/store.a<k>`, logs
// $RUN/page/E.a<k>.P6.{fetch,put}.jsonl, README 6.1) for one equality run of K-S/C on S32/T1, so the run writes over no
// staked file and adds no line to the put log the rows read. The sector "1 byte" is printed first; the plant's row
// reads its put line in the P6 put log, and G6 convicts P6 when the two digests of that line differ.

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { gate } from '../lib/gate.mjs';
import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as plant from '../lib/plant.mjs';
import * as driver from '../page/driver.mjs';
import { listsRoutes } from '../equality_page.mjs';

// README 9.11: the marker line of page/host.js's put() and its planted form. A module-level flag in the page keeps
// the change to the first buffer the page PUTs; the copy is taken before the flip, so the page's digest is of the
// bytes the engine wrote.
export const P6_FIND = '  const body = bytes; // PLANT-P6';
export const P6_REPLACE = '  const body = bytes.slice(); if (!globalThis.gwP6Done && body.length > 0) { body[0] ^= 1; '
  + 'globalThis.gwP6Done = true; } // PLANT-P6';
const P6_CORE = 'S32';
const P6_SEQ = 'T1';
const P6_PRODUCER = 'K-S/C';

// The put log's lines in the order of n (README 6.1: every reader sorts by n).
export function readPutLog(file) {
  return readFileSync(file, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l)).sort((a, b) => a.n - b.n);
}

// runP6({runDir, session, attempt, routes}) -> the P6 put log's line of the plant's buffer, or null. Builds the copy,
// starts the committed server on it, runs one load and one equality of K-S/C on S32/T1 in one browser, and closes
// both. The browser profile lies at $RUN/page/E.a<k>.P6.profile and is removed at close (README 9.11 names no place).
export async function runP6({ runDir, session, attempt, routes }) {
  const root = paths.at(runDir).root();
  const dir = await plant.copy({ plant: 'P6', session, files: 'tree', root,
    edits: [{ file: 'page/host.js', find: P6_FIND, replace: P6_REPLACE }] });
  const base = join(root, 'page', `E.a${attempt}.P6`);
  const putlog = `${base}.put.jsonl`;
  const srv = await driver.startServer({ routes, root: dir, store: join(dir, `store.a${attempt}`),
    log: `${base}.fetch.jsonl`, putlog });
  let sess = null;
  const p = names.producer(P6_PRODUCER);
  const put = `eq/${p.dir}/${P6_CORE}/${P6_SEQ}`;
  try {
    sess = await driver.launch({ mode: 'persistent', profileDir: `${base}.profile` });
    await driver.open(sess, `${srv.url}/page/host.html?s=${session}&p=E`);
    const inst = `P6.${P6_CORE}`;
    const c = names.core(P6_CORE);
    const ld = await driver.call(sess, { op: 'load', inst, arm: P6_PRODUCER, adapter: '/arms/kernel.mjs',
      files: { wasm: `/f/${p.engineKey}?i=${inst}` }, core: { name: P6_CORE, url: `/f/core/${P6_CORE}?i=${inst}`, q: c.q,
        atoms: c.atoms }, regime: 'pass', seqs: [{ name: P6_SEQ, url: `/f/seq/${P6_SEQ}?i=${inst}`, reset: null }] });
    if (ld.ok !== true) throw new Error(`g6: P6 load: ${ld.error}`);
    const eq = await driver.call(sess, { op: 'equality', inst, seq: P6_SEQ, put });
    if (eq.ok !== true) throw new Error(`g6: P6 equality: ${eq.error}`);
  } finally {
    if (sess) await driver.close(sess);
    await srv.stop();
  }
  // A later run of the gate on the same attempt appends to the P6 log (README 6.1: a server appends); its last line
  // of the path is this run's.
  const lines = existsSync(putlog) ? readPutLog(putlog).filter((l) => l.path === `${put}.logits`) : [];
  return lines.length ? lines[lines.length - 1] : null;
}

// main(opts) -> exit code. opts: {session, attempt, out, runDir, routes}.
export async function main(opts) {
  const g = gate({ name: 'G6', session: opts.session, part: 'E', out: opts.out, exit: false });
  try {
    if (!Number.isInteger(opts.attempt) || opts.attempt < 1) throw new Error('g6: --attempt is a positive integer');
    const root = paths.at(opts.runDir).root();
    // stake section 8, head: a plant's sector is printed before its rows.
    g.sector('P6', '1 byte', 1);
    const file = join(root, 'page', `E.a${opts.attempt}.put.jsonl`);
    if (!existsSync(file)) throw new Error(`g6: no put log ${paths.rel(file)}`);
    const lines = readPutLog(file);
    if (lines.length === 0) g.row('empty', false, `${paths.rel(file)} holds no line`);
    for (const l of lines) {
      g.row(`put ${l.n}`, l.page_sha256 === l.host_sha256,
        `put ${l.n} ${l.path}: page digest ${l.page_sha256 === l.host_sha256 ? 'equals' : 'differs from'} host digest`);
    }
    const pl = await runP6({ runDir: opts.runDir, session: opts.session, attempt: opts.attempt, routes: opts.routes });
    const differs = pl != null && typeof pl.page_sha256 === 'string' && pl.page_sha256 !== pl.host_sha256;
    g.plantRow('P6', `${P6_CORE}/${P6_SEQ}`, differs, pl == null ? 'no put line of the plant run'
      : `put ${pl.n} ${pl.path}: page digest ${differs ? 'differs from' : 'equals'} host digest`);
    g.plant('P6', differs);
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) {
    const [a, v] = [argv[i], argv[i + 1]];
    if (v == null) throw new Error(`g6: ${a} without a value`);
    if (a === '--session') o.session = Number(v);
    else if (a === '--attempt') o.attempt = Number(v);
    else if (a === '--out') o.out = v;
    else throw new Error(`g6: argument ${a}`);
  }
  if (!Number.isInteger(o.session) || o.session < 1 || !Number.isInteger(o.attempt) || !o.out) {
    throw new Error('g6: usage: node gates/g6.mjs --session <n> --attempt <k> --out $R');
  }
  return o;
}

// The command line passes $RUN as runDir and the routes of the committed lists (README 3.8, 6.2).
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
    opts.runDir = paths.run(opts.session);
    opts.routes = listsRoutes(join(paths.repo(), 'conformance/omega/gw_infer1_runs/lists'));
  } catch (e) { console.log(e.message); process.exit(2); }
  main(opts).then((c) => process.exit(c));
}
