// gates/g1.mjs: G1 provenance, with plant P1 (README 9.4; stake section 8, G1; Amendment 1, item 4). Node only.
// Package E2.
//
//   node gates/g1.mjs --session <n> --stage files|records --part <p> --out $R
//
// Stage `files` (in `pre`): every entry of lists/cores.sha256 and lists/build.tsv re-hashed from disk, equal to the
// list. A build.tsv row whose sha256 reads `-` is a blind file absent at the build (README 2.4, 3.8: its digest is
// SCRIPTS.sha256's until the blind returns are committed); the stage skips it and says so in a row. The row of `pingw`
// names its binary by the sha256 of its bytes as run (held to build.tsv as every engine's is) and its source
// engine/crates/holon-kernel-ref/examples/pingw.rs by the sha256 it has at the instrument commit, and prints `pingw
// opens no core file and no sequence file`; the source's digest and that statement decide nothing (Amendment 1, item 4).
//
// Plant P1 (stake section 8, G1; README 9.4), in stage `files`: a copy of gw.wasm under $RUN/plants/P1/ with bit 0 of
// byte 100 flipped (lib/plant.mjs copyFile and flipBit), its sector "1 bit of the module" counted from the two files
// and printed before the first row; then the copy is run as `node node/produce.mjs --arm K-S --wasm <copy> --cores S32
// --seqs T1` and its record's module digest must be refused by the same reading as stage `records`.
//
// Stage `records` (after E, J1 to J3, F1, F2 and every timed part): every `inputs` entry of every record the part
// wrote equal to the list's digest for its key. The records read: the part record $R/parts/<part>.a<k>.json of the
// part's last attempt, every record its `runs[].record` names (producer records, G8's tie records), and the part's
// side files, committed and sealed (the `load` and `cold` results the page returns carry `inputs`, README 6.4). Every
// object of those files holding an `inputs` list is read, wherever it lies in the file. A key's digest is
// lists/cores.sha256's for core/<C>, seq/<T> and reset/<T> (as <C>.core, <T>.seq, <T>.reset), lists/build.tsv's for
// every other key, and SCRIPTS.sha256's for a blind key whose build.tsv row reads `-`.
//
// The parts F1, B and H hold a sealed arm: G1 reads their sealed side lines for the `inputs` alone (digests, never a
// time) and runs with `sealed: true`, so that an error's text goes only to $RUN/sealed/errors/g1.<part>.txt (README 8,
// "Errors").

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { gate } from '../lib/gate.mjs';
import * as paths from '../lib/paths.mjs';
import { copyFile, flipBit } from '../lib/plant.mjs';
import { keyPath, parseSums } from '../provenance.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
export const PINGW_RS = 'engine/crates/holon-kernel-ref/examples/pingw.rs';
export const BLIND_SUMS = 'conformance/omega/gw_infer1_blind/SCRIPTS.sha256';
const GW_WASM = 'engine/kernel/gw.wasm';
// README 9.4: the flipped bit of plant P1.
export const P1_BYTE = 100;
export const P1_BIT = 0;
// README 3.6: the parts whose side lines hold a sealed arm, and F1, whose clocks and logs are sealed.
const SEALED_PARTS = new Set(['F1', 'B', 'H']);

const sha = (b) => createHash('sha256').update(b).digest('hex');
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const readJsonl = (f) => readFileSync(f, 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l));

// The lists directory beside the session directories: conformance/omega/gw_infer1_runs/lists/ for
// $R = conformance/omega/gw_infer1_runs/s<n> (README 3.8, 11). `lists` overrides it (the development test).
export const listsDir = (out, lists = null) => (lists != null ? paths.record(lists) : join(dirname(paths.record(out)), 'lists'));

// readBuildTsv(text) -> Map(key -> {kind, key, file, bytes, sha256, note}) (README 3.8's columns, by the head row).
export function readBuildTsv(text) {
  const lines = text.split('\n').filter((l) => l !== '');
  if (lines.length === 0) throw new Error('g1: build.tsv is empty');
  const head = lines[0].split('\t');
  for (const c of ['kind', 'key', 'file', 'bytes', 'sha256']) {
    if (!head.includes(c)) throw new Error(`g1: build.tsv has no column ${c}`);
  }
  const m = new Map();
  for (const l of lines.slice(1)) {
    const f = l.split('\t');
    const row = Object.fromEntries(head.map((h, i) => [h, f[i]]));
    if (m.has(row.key)) throw new Error(`g1: build.tsv lists ${row.key} twice`);
    m.set(row.key, row);
  }
  return m;
}

// readLists({lists, blindSums}) -> {cores: Map(name -> sha256), build: Map(key -> row), blind: Map(name -> sha256) |
// null}. `blindSums` is SCRIPTS.sha256, read only when present (README 2.4: committed with the blind returns).
export function readLists({ lists, blindSums = null }) {
  const cores = parseSums(readFileSync(join(lists, 'cores.sha256'), 'utf8'));
  const build = readBuildTsv(readFileSync(join(lists, 'build.tsv'), 'utf8'));
  const bf = blindSums ?? join(paths.repo(), BLIND_SUMS);
  const blind = existsSync(bf) ? parseSums(readFileSync(bf, 'utf8')) : null;
  return { cores, build, blind };
}

// listDigest(lists, key) -> {sha256, from} or {sha256: null, from: why}: the list's digest for an engine key.
export function listDigest(lists, key) {
  const m = /^(core|seq|reset)\/(.+)$/.exec(key);
  if (m) {
    const name = `${m[2]}.${m[1] === 'core' ? 'core' : m[1] === 'seq' ? 'seq' : 'reset'}`;
    const h = lists.cores.get(name);
    return h != null ? { sha256: h, from: `cores.sha256 ${name}` } : { sha256: null, from: `cores.sha256 holds no ${name}` };
  }
  const row = lists.build.get(key);
  if (row == null) return { sha256: null, from: `build.tsv holds no ${key}` };
  if (row.sha256 !== '-') return { sha256: row.sha256, from: `build.tsv ${key}` };
  if (row.kind === 'blind') {
    const name = basename(row.file);
    const h = lists.blind?.get(name) ?? null;
    return h != null ? { sha256: h, from: `SCRIPTS.sha256 ${name}` }
      : { sha256: null, from: `build.tsv reads - for ${key} and SCRIPTS.sha256 holds no ${name}` };
  }
  return { sha256: null, from: `build.tsv reads - for ${key}` };
}

// filesRows({lists, data, commit}) -> [{id, ok, what}] (stage files). `data` is the directory of cores/ and seq/
// ($S/data by default); `commit` the instrument commit, for pingw's source.
export function filesRows({ lists, data = null, commit = null }) {
  const dataDir = data ?? join(paths.S(), 'data');
  const rows = [];
  for (const [name, h] of lists.cores) {
    const dot = name.lastIndexOf('.');
    const ext = name.slice(dot + 1);
    const file = join(dataDir, ext === 'core' ? 'cores' : 'seq', name);
    const got = existsSync(file) ? sha(readFileSync(file)) : null;
    rows.push({ id: `cores.sha256 ${name}`, ok: got === h,
      what: got === h ? `${name} ${h}` : `${name}: ${got == null ? 'absent' : got} on disk, ${h} in cores.sha256` });
  }
  for (const [key, row] of lists.build) {
    if (row.sha256 === '-') {
      rows.push({ id: `build.tsv ${key}`, ok: true, what: `${key}: - in build.tsv (absent at the build), not re-hashed` });
      continue;
    }
    const file = keyPath(row.file, { data: dataDir });
    const bytes = existsSync(file) ? readFileSync(file) : null;
    const got = bytes == null ? null : sha(bytes);
    const ok = got === row.sha256 && String(bytes.length) === String(row.bytes);
    let what = ok ? `${key} ${got}` : `${key}: ${got == null ? 'absent' : `${got} (${bytes.length} bytes)`} on disk, ${
      row.sha256} (${row.bytes} bytes) in build.tsv`;
    if (key === 'pingw') what += `; ${pingwSource(commit)}; pingw opens no core file and no sequence file`;
    rows.push({ id: `build.tsv ${key}`, ok, what });
  }
  return rows;
}

// pingw's source by the sha256 it has at the instrument commit (Amendment 1, item 4): printed, deciding nothing.
function pingwSource(commit) {
  if (commit == null) return `source ${PINGW_RS}: no instrument commit named`;
  const r = spawnSync('git', ['show', `${commit}:${PINGW_RS}`], { cwd: paths.repo(), maxBuffer: 1 << 26 });
  return r.status === 0 ? `source ${PINGW_RS} ${sha(r.stdout)} at ${commit}` : `source ${PINGW_RS}: absent at ${commit}`;
}

// inputsOf(obj) -> every `inputs` list entry held anywhere in a parsed JSON value.
export function inputsOf(obj) {
  const out = [];
  const walk = (x) => {
    if (Array.isArray(x)) { for (const y of x) walk(y); return; }
    if (x === null || typeof x !== 'object') return;
    for (const [k, v] of Object.entries(x)) {
      if (k === 'inputs' && Array.isArray(v)) {
        for (const e of v) if (e && typeof e === 'object' && typeof e.key === 'string') out.push(e);
      }
      walk(v);
    }
  };
  walk(obj);
  return out;
}

// inputRows(sources, lists) -> [{id, ok, what, key, sha256}]: one row per source file, key and digest, with the count
// of entries it covers. `sources` is [{label, obj}].
export function inputRows(sources, lists) {
  const rows = [];
  for (const { label, obj } of sources) {
    const groups = new Map();
    for (const e of inputsOf(obj)) {
      const k = `${e.key}\t${e.sha256}`;
      groups.set(k, { key: e.key, sha256: e.sha256, role: e.role ?? '-', n: (groups.get(k)?.n ?? 0) + 1 });
    }
    if (groups.size === 0) {
      rows.push({ id: label, ok: false, what: `${label}: no inputs entry`, key: null, sha256: null });
      continue;
    }
    for (const g of groups.values()) {
      const d = listDigest(lists, g.key);
      const ok = d.sha256 != null && d.sha256 === g.sha256;
      rows.push({ id: `${label} ${g.key}`, ok, key: g.key, sha256: g.sha256, role: g.role,
        what: ok ? `${label}: ${g.key} ${g.sha256} (${g.n} entries) equals ${d.from}`
          : `${label}: ${g.key} ${g.sha256} (${g.n} entries) refused: ${d.sha256 == null ? d.from : `${d.from} is ${d.sha256}`}` });
    }
  }
  return rows;
}

// recordSources({out, runDir, part}) -> {attempt, sources: [{label, obj}], missing: [label]} (stage records).
export function recordSources({ out, runDir, part }) {
  const R = paths.record(out);
  const dir = join(R, 'parts');
  const re = new RegExp(`^${part}\\.a(\\d+)\\.json$`);
  const ks = existsSync(dir) ? readdirSync(dir).map((n) => re.exec(n)).filter(Boolean).map((m) => Number(m[1])) : [];
  if (ks.length === 0) return { attempt: null, sources: [], missing: [`parts/${part}.a<k>.json`] };
  const k = Math.max(...ks);
  const sources = [];
  const missing = [];
  const partRec = readJson(join(dir, `${part}.a${k}.json`));
  // The part record itself holds an `inputs` list only where it stores a load result; it is read with the rest.
  if (inputsOf(partRec).length > 0) sources.push({ label: `parts/${part}.a${k}.json`, obj: partRec });
  for (const r of partRec.runs ?? []) {
    if (typeof r.record !== 'string' || r.record === '') continue;
    const f = paths.record(r.record);
    if (existsSync(f)) sources.push({ label: r.record, obj: readJson(f) });
    else missing.push(r.record);
  }
  const at = paths.at(runDir, out);
  for (const sealedSide of [false, true]) {
    if (sealedSide && !SEALED_PARTS.has(part)) continue;
    const f = at.timingFile(part, k, 'side', sealedSide);
    if (!existsSync(f)) continue;
    const lines = readJsonl(f).filter((l) => inputsOf(l).length > 0);
    if (lines.length > 0) sources.push({ label: sealedSide ? `sealed side ${part}.a${k}` : `timing/${part}.a${k}.side.jsonl`, obj: lines });
  }
  return { attempt: k, sources, missing };
}

// makeP1({session, runDir}) -> {copy, bits}: gw.wasm copied under <runDir>/plants/P1/, bit P1_BIT of byte P1_BYTE
// flipped; `bits` is the count of bits by which the copy differs from the original, read from the two files.
export async function makeP1({ session, runDir }) {
  const copy = await copyFile({ plant: 'P1', session, src: GW_WASM, name: 'gw.wasm', root: runDir });
  await flipBit(copy, P1_BYTE, P1_BIT);
  return { copy, bits: bitsDiffering(readFileSync(join(paths.repo(), GW_WASM)), readFileSync(copy)) };
}

export function bitsDiffering(a, b) {
  if (a.length !== b.length) throw new Error('g1: plant P1: the copy and gw.wasm differ in length');
  let n = 0;
  for (let i = 0; i < a.length; i++) for (let x = a[i] ^ b[i]; x; x &= x - 1) n++;
  return n;
}

// The command line of P1's run (README 9.4), with --session and --out, which produce.mjs requires (README 5.1).
export const p1Argv = ({ copy, session, outDir }) => ['node/produce.mjs', '--arm', 'K-S', '--wasm', copy, '--cores', 'S32',
  '--seqs', 'T1', '--session', String(session), '--out', outDir];

// judgeP1(record, lists) -> {convicted, rows}: P1 is convicted when the record's module entry is refused.
export function judgeP1(record, lists) {
  const rows = inputRows([{ label: 'P1 record', obj: record }], lists);
  const module = rows.filter((r) => r.role === 'module');
  return { convicted: module.length > 0 && module.some((r) => !r.ok), rows };
}

// main(opts) -> exit code. opts: {session, stage, part, out, runDir, lists?, data?, blindSums?, commit?, p1Record?}.
// `lists`, `data`, `blindSums` default to the record's lists/, $S/data and the blind SCRIPTS.sha256; `commit` to
// GW_INFER1_INSTRUMENT_COMMIT. `p1Record` names a record read in place of P1's run: the development test's, since no
// planted module runs on an engine before the instrument commit (README 12; stake section 18 item 2).
export async function main(opts) {
  const { session, stage, part, out, runDir } = opts;
  const sealed = stage === 'records' && SEALED_PARTS.has(part);
  const g = gate({ name: 'G1', session, part, out, exit: false, sealed, runDir,
    errorFile: sealed ? join(runDir, 'sealed', 'errors', `g1.${part}.txt`) : null });
  try {
    paths.S();
    if (stage !== 'files' && stage !== 'records') throw new Error(`g1: --stage ${stage} is not files or records`);
    if (typeof runDir !== 'string') throw new Error('g1: runDir is required');
    const lists = readLists({ lists: listsDir(out, opts.lists ?? null), blindSums: opts.blindSums ?? null });
    if (stage === 'files') {
      // Stake section 8, head: the plant's sector is counted and printed before the gate's first row.
      const p1 = await makeP1({ session, runDir });
      g.sector('P1', '1 bit of the module', p1.bits);
      const commit = opts.commit ?? process.env.GW_INFER1_INSTRUMENT_COMMIT ?? null;
      for (const r of filesRows({ lists, data: opts.data ?? null, commit })) g.row(r.id, r.ok, r.what);
      let record = null;
      if (opts.p1Record != null) {
        record = readJson(paths.record(opts.p1Record));
      } else {
        const outDir = join(runDir, 'plants', 'P1', 'eq');
        const run = spawnSync(process.execPath, p1Argv({ copy: p1.copy, session, outDir }), { cwd: ROOT, encoding: 'utf8' });
        const f = join(outDir, 'S32', 'T1.json');
        g.plantRow('P1', 'run', run.status === 0, `node/produce.mjs on the copy: exit ${run.status}`);
        if (existsSync(f)) record = readJson(f);
      }
      if (record == null) {
        g.plant('P1', false);
      } else {
        const j = judgeP1(record, lists);
        for (const r of j.rows) g.plantRow('P1', r.id, r.ok, r.what);
        g.plant('P1', j.convicted);
      }
    } else {
      const src = recordSources({ out, runDir, part });
      if (src.attempt == null) g.row(`parts/${part}`, false, `part ${part}: no part record`);
      for (const m of src.missing) g.row(m, false, `${m}: named by the part record and absent`);
      if (src.attempt != null && src.sources.length === 0) g.row(`${part} inputs`, false, `part ${part}.a${src.attempt}: no record with inputs`);
      for (const r of inputRows(src.sources, lists)) g.row(r.id, r.ok, r.what);
    }
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const v = argv[i + 1];
    if (a === '--session') { o.session = Number(v); i++; }
    else if (a === '--stage') { o.stage = v; i++; }
    else if (a === '--part') { o.part = v; i++; }
    else if (a === '--out') { o.out = v; i++; }
    else throw new Error(`g1: argument ${a}`);
  }
  if (!Number.isInteger(o.session) || o.session < 1 || typeof o.out !== 'string' || typeof o.part !== 'string'
    || (o.stage !== 'files' && o.stage !== 'records')) {
    throw new Error('g1: usage: node gates/g1.mjs --session <n> --stage files|records --part <p> --out $R');
  }
  o.runDir = paths.run(o.session);
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  main(opts).then((c) => process.exit(c));
}
