// provenance.mjs: the committed lists (README 3.8), INSTRUMENT.sha256 (README 1; stake section 18 item 3, "listed by
// sha256"; README 14 item 2) and the size table (stake section 3, "Reported beside": the bytes of each engine with its
// glue and of each weights file, as KBENCH-1's M1 counts them). Node only. Package E.
//
//   node provenance.mjs --instrument [--out <dir>]          INSTRUMENT.sha256 (default engine/kernel/gw_infer1/)
//   node provenance.mjs --cores --out <lists dir> [--data <dir>]
//   node provenance.mjs --build --out <lists dir> [--data <dir>]
//
// `--data` (default $S/data) names the generator's output directory; a development run passes its own (the same
// choice A1 made for produce.mjs, README 12). No line of a core's or sequence's digest is printed (Amendment 1, item 6,
// point 4: the session lead reads no line of lists/cores.sha256 before G3 has run).

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { ARMS, CELLS, CORES, ENGINE_KEYS, SEQS, core as coreOf } from './lib/names.mjs';
import * as paths from './lib/paths.mjs';

export const INSTRUMENT_DIR = 'engine/kernel/gw_infer1';
export const INSTRUMENT_LIST = `${INSTRUMENT_DIR}/INSTRUMENT.sha256`;
export const GWRUN_RS = 'engine/crates/holon-kernel-ref/examples/gwrun.rs';

const sha = (b) => createHash('sha256').update(b).digest('hex');

// ---------------------------------------------------------------------------------------------------------------
// INSTRUMENT.sha256 (README 1, "Instrument files": every file under engine/kernel/gw_infer1/ except INSTRUMENT.sha256
// itself, and engine/crates/holon-kernel-ref/examples/gwrun.rs). The same rule lib/guard.mjs walks (README 12, Open 2).
// ---------------------------------------------------------------------------------------------------------------

// instrumentFiles(root = the worktree) -> repository-relative paths, sorted in byte order, every file the walk finds,
// tracked or not (README 9.2: "tracked and untracked").
export function instrumentFiles(root = paths.repo()) {
  const out = [];
  const walk = (rel) => {
    for (const name of readdirSync(join(root, rel))) {
      const r = `${rel}/${name}`;
      if (statSync(join(root, r)).isDirectory()) walk(r);
      else if (r !== INSTRUMENT_LIST) out.push(r);
    }
  };
  walk(INSTRUMENT_DIR);
  if (existsSync(join(root, GWRUN_RS))) out.push(GWRUN_RS);
  return out.sort(byteOrder);
}

// Byte order of two ASCII paths (sha256sum lists and the lists of section 3.1 sort so).
export function byteOrder(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return Buffer.compare(x, y);
}

// instrumentList(root) -> [{file, sha256}] in byte order of the path.
export function instrumentList(root = paths.repo()) {
  return instrumentFiles(root).map((file) => ({ file, sha256: sha(readFileSync(join(root, file))) }));
}

// The sha256sum form: 64 lowercase hex digits, two spaces, the path, LF (README 1, 3.1).
export function formatSums(list) {
  return list.map(({ file, sha256 }) => `${sha256}  ${file}\n`).join('');
}

// parseSums(text) -> Map(path -> sha256); throws on a line not in sha256sum form or a path given twice.
export function parseSums(text) {
  const m = new Map();
  for (const line of text.split('\n')) {
    if (line === '') continue;
    const x = /^([0-9a-f]{64}) {2}(\S(?:.*\S)?)$/.exec(line);
    if (!x) throw new Error(`provenance: a line not in sha256sum form: ${line.slice(0, 80)}`);
    if (m.has(x[2])) throw new Error(`provenance: ${x[2]} listed twice`);
    m.set(x[2], x[1]);
  }
  return m;
}

// writeInstrument({out}) -> {file, sha256, lines}. `out` is the directory the file is written to; the default is the
// instrument directory of the worktree (the session lead's run before the instrument commit, README 11.1).
export function writeInstrument({ out = null } = {}) {
  const dir = out == null ? join(paths.repo(), INSTRUMENT_DIR) : paths.record(out);
  const list = instrumentList();
  const text = formatSums(list);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'INSTRUMENT.sha256');
  writeFileSync(file, text);
  return { file, sha256: sha(Buffer.from(text)), lines: list.length };
}

// ---------------------------------------------------------------------------------------------------------------
// lists/cores.sha256 and lists/cores.tsv (README 3.8, 3.1; stake section 4)
// ---------------------------------------------------------------------------------------------------------------

// The names cores.sha256 must hold: every .core, .seq and .reset of section 3.1 (27 cores, 7 sequences, T4's and
// T7's reset files), sorted by name in byte order.
export function coreListNames() {
  return [...CORES.map((c) => `${c.name}.core`), ...SEQS.map((s) => `${s.name}.seq`),
    ...SEQS.filter((s) => s.reset != null).map((s) => `${s.name}.reset`)].sort(byteOrder);
}

// checkCoreList(text) -> Map(name -> sha256); throws unless the text is exactly section 3.1's list.
export function checkCoreList(text) {
  if (!text.endsWith('\n')) throw new Error('provenance: cores.sha256 does not end with LF');
  const m = parseSums(text);
  const want = coreListNames();
  const got = [...m.keys()];
  if (got.length !== want.length || got.some((n, i) => n !== want[i])) {
    const missing = want.filter((n) => !m.has(n));
    const extra = got.filter((n) => !want.includes(n));
    const order = missing.length === 0 && extra.length === 0;
    throw new Error(`provenance: cores.sha256 is not section 3.1's list (${order ? 'not sorted by name in byte order'
      : `missing ${missing.join(',') || '-'}; extra ${extra.join(',') || '-'}`})`);
  }
  return m;
}

// coresTsv(list, counts) -> text. Columns: section 3.8's `name sheet family q atoms floats bytes sha256`, then the two
// ZEROS counts of cores.counts.json as two more columns, filled on ZEROS's row and `-` on every other (README 3.8 names
// "and the ZEROS counts" with no place; one table keeps them beside the core they count).
export function coresTsv(list, counts) {
  const z = counts?.ZEROS;
  if (!z || !Number.isInteger(z.set_pos_zero) || !Number.isInteger(z.set_neg_zero)) {
    throw new Error('provenance: cores.counts.json holds no ZEROS counts (README 3.1)');
  }
  const head = ['name', 'sheet', 'family', 'q', 'atoms', 'floats', 'bytes', 'sha256', 'set_pos_zero', 'set_neg_zero'];
  const rows = CORES.map((c) => [c.name, c.sheet, c.family, c.q, c.atoms, c.floats, c.bytes, list.get(`${c.name}.core`),
    c.name === 'ZEROS' ? z.set_pos_zero : '-', c.name === 'ZEROS' ? z.set_neg_zero : '-']);
  return [head, ...rows].map((r) => r.join('\t') + '\n').join('');
}

// writeCores({data, out}) -> {coresSha256, coresTsv, lines}: cores.sha256 copied byte for byte (README 3.8) and
// cores.tsv beside it. Nothing is written unless both are whole.
export function writeCores({ data, out }) {
  const src = readFileSync(join(data, 'cores.sha256'));
  const list = checkCoreList(src.toString('utf8'));
  const counts = JSON.parse(readFileSync(join(data, 'cores.counts.json'), 'utf8'));
  const tsv = coresTsv(list, counts);
  const dir = paths.record(out);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'cores.sha256'), src);
  writeFileSync(join(dir, 'cores.tsv'), tsv);
  return { coresSha256: join(dir, 'cores.sha256'), coresTsv: join(dir, 'cores.tsv'), lines: list.size };
}

// ---------------------------------------------------------------------------------------------------------------
// lists/build.tsv, lists/tools.tsv, lists/sizes.tsv (README 3.8; stake section 3)
// ---------------------------------------------------------------------------------------------------------------

// kindOf(key) -> section 3.8's kind: engine, glue, binary, graph, dense, blind. Cores, sequences and resets are
// listed in cores.sha256 and have no kind here.
export function kindOf(key) {
  if (/^(core|seq|reset)\//.test(key)) return null;
  if (key.startsWith('graph/')) return 'graph';
  if (key.startsWith('dense/')) return 'dense';
  if (key.startsWith('blind/')) return 'blind';
  if (['trace', 'gwrun', 'pingw'].includes(key) || key.startsWith('ortnode/')) return 'binary';
  if (key.endsWith('.wasm')) return 'engine';
  if (/\.(m?js)$/.test(key)) return 'glue';
  throw new Error(`provenance: no kind for engine key ${key}`);
}

// The absolute path of an engine key's file: `$S/...` under $S (with `$S/data/` moved to `data` when given), anything
// else repository-relative (README 2.4).
export function keyPath(file, { data = null } = {}) {
  if (file.startsWith('$S/data/') && data != null) return join(data, file.slice('$S/data/'.length));
  if (file.startsWith('$S/')) return join(paths.S(), file.slice(3));
  return join(paths.repo(), file);
}

// buildRows({keys, data}) -> {rows: [{kind, key, file, bytes, sha256, note}], missing: [key], differs: [key]}.
// `note`: `staked` when the stake binds the digest and the bytes equal it, `DIFFERS FROM THE STAKED SHA256` or
// `DIFFERS FROM THE STAKED BYTES` when they do not, `taken at the build` otherwise. A blind file is absent at the
// build (README 11: the blind returns are committed after the lists), and its row then reads `-` with the note naming
// SCRIPTS.sha256, which holds its digest (README 2.4).
export function buildRows({ keys = ENGINE_KEYS, data = null } = {}) {
  const rows = [];
  const missing = [];
  const differs = [];
  for (const k of keys) {
    const kind = kindOf(k.key);
    if (kind == null) continue;
    const abs = keyPath(k.file, { data });
    if (!existsSync(abs)) {
      if (kind === 'blind') {
        rows.push({ kind, key: k.key, file: k.file, bytes: '-', sha256: '-',
          note: 'absent at the build; its digest is conformance/omega/gw_infer1_blind/SCRIPTS.sha256\'s' });
      } else missing.push(k.key);
      continue;
    }
    const b = readFileSync(abs);
    const h = sha(b);
    let note = 'taken at the build';
    if (k.sha256 != null) {
      if (h !== k.sha256) { note = 'DIFFERS FROM THE STAKED SHA256'; differs.push(k.key); }
      else if (k.bytes != null && b.length !== k.bytes) { note = 'DIFFERS FROM THE STAKED BYTES'; differs.push(k.key); }
      else note = 'staked';
    }
    rows.push({ kind, key: k.key, file: k.file, bytes: b.length, sha256: h, note });
  }
  return { rows, missing, differs };
}

export function buildTsv(rows) {
  const head = ['kind', 'key', 'file', 'bytes', 'sha256', 'note'];
  return [head, ...rows.map((r) => head.map((c) => r[c]))].map((r) => r.join('\t') + '\n').join('');
}

// The tools of README 3.8, each with the command that reads its version. Paths in scratch are the ones the session's
// build uses: wasm-tools as README 9.3 names it; wasm-bindgen under $S/tools/bin; binaryen's npm package under
// $S/tools/binaryen (its wasm-opt the optimiser stake section 3 runs); the ORT packages unpacked under $S/dl/ortweb/x
// and $S/dl/ortnode/x (README 2.4 names $S/dl/ for the fetched packages; the unpacked tree is `x/package`).
export const TOOLS = Object.freeze([
  { tool: 'node', cmd: ['node', '--version'] },
  { tool: 'chromium', browser: true },
  { tool: 'rustc', cmd: ['rustc', '+1.95.0', '--version'] },
  { tool: 'cargo', cmd: ['cargo', '+1.95.0', '--version'] },
  { tool: 'wasm-tools', cmd: ['$S/dl/wasm-tools/wasm-tools-1.263.0-x86_64-linux/wasm-tools', '--version'] },
  { tool: 'wasm-bindgen', cmd: ['$S/tools/bin/wasm-bindgen', '--version'] },
  { tool: 'wasm-opt', cmd: ['$S/tools/binaryen/node_modules/binaryen/bin/wasm-opt', '--version'] },
  { tool: 'npm binaryen', pkg: '$S/tools/binaryen/node_modules/binaryen/package.json' },
  { tool: 'onnxruntime-web', pkg: '$S/dl/ortweb/x/package/package.json' },
  { tool: 'onnxruntime-node', pkg: '$S/dl/ortnode/x/package/package.json' },
  { tool: 'playwright', require: 'playwright/package.json' },
  { tool: 'tar', cmd: ['tar', '--version'] },
]);

const fromS = (p) => (p.startsWith('$S/') ? join(paths.S(), p.slice(3)) : p);

// Chromium's version as Playwright's browser reports it (README 3.8, "chromium (from browser.version())"): one
// headless launch, the version read, the browser closed. No page is opened.
async function chromiumVersion() {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch({ headless: true });
  try { return browser.version(); } finally { await browser.close(); }
}

// toolsRows({browserVersion}) -> [{tool, version, command}]. `version` is the first line the command printed, or `-`
// when the tool is absent here. `browserVersion` reads Chromium's version (default: Playwright's launch above).
export async function toolsRows({ browserVersion = chromiumVersion } = {}) {
  const rows = [];
  for (const t of TOOLS) {
    let version = '-';
    let command;
    try {
      if (t.cmd) {
        command = t.cmd.join(' ');
        version = execFileSync(fromS(t.cmd[0]), t.cmd.slice(1), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
          .split('\n')[0].trim();
      } else if (t.pkg) {
        command = `read ${t.pkg} version`;
        version = JSON.parse(readFileSync(fromS(t.pkg), 'utf8')).version;
      } else if (t.require) {
        command = `require('${t.require}').version`;
        version = createRequire(import.meta.url)(t.require).version;
      } else {
        command = "playwright chromium.launch(), browser.version()";
        version = await browserVersion();
      }
    } catch {
      version = '-';
    }
    rows.push({ tool: t.tool, version: String(version), command });
  }
  return rows;
}

export function toolsTsv(rows) {
  return [['tool', 'version', 'command'], ...rows.map((r) => [r.tool, r.version, r.command])]
    .map((r) => r.join('\t') + '\n').join('');
}

// The size table (stake section 3, "Reported beside": "the bytes of each engine with its glue and of each weights
// file, counted by code, as KBENCH-1's M1 counts the wasm and its glue script"). Per arm, core and regime of every
// cell (README 2.6): the arm's module, the runtime's own glue scripts (RATCHET's engine.js, ORT's two .mjs files,
// rten.js; the kernel and the trace engine load with no glue of their own, and no instrument adapter is counted for any
// arm), and the weights file the arm reads (a core, a dense file, or the graph of the regime: batch for score and
// cold, with-past for step).
export const SIZE_ARMS = Object.freeze({
  'K-S': { engine: 'gw.wasm', glue: [] },
  'K-S/C': { engine: 'gw.wasm', glue: [] },
  'R-W': { engine: 'trace_engine.wasm', glue: [] },
  'R-W/C': { engine: 'trace_engine.wasm', glue: [] },
  KS: { engine: 'ks/engine.wasm', glue: ['ks/engine.js'] },
  ORT: { engine: 'ort/ort-wasm-simd-threaded.wasm', glue: ['ort/ort.wasm.min.mjs', 'ort/ort-wasm-simd-threaded.mjs'] },
  RT: { engine: 'rt/rten_bg.wasm', glue: ['rt/rten.js'] },
});

export function weightsKey(arm, core, regime) {
  if (arm === 'KS') return `dense/${core}`;
  if (arm === 'ORT' || arm === 'RT') return `graph/${core}.${regime === 'step' ? 'past' : 'batch'}`;
  return `core/${core}`;
}

// sizesRows(rows of buildRows) -> [{arm, core, regime, engine_bytes, glue_bytes, weights_bytes, sum}] for every (arm,
// core, regime) of CELLS, in table order. A core's bytes are section 2.1's (names.mjs); every other file's are the
// build row's. A file with no build row throws.
export function sizesRows(build) {
  const bytesOf = new Map(build.map((r) => [r.key, r.bytes]));
  const need = (key) => {
    if (key.startsWith('core/')) return coreOf(key.slice(5)).bytes;
    const b = bytesOf.get(key);
    if (!Number.isInteger(b)) throw new Error(`provenance: no build row with bytes for ${key}`);
    return b;
  };
  const seen = new Set();
  const out = [];
  for (const c of CELLS) {
    for (const side of [c.a, c.b]) {
      if (side == null) continue;
      const id = `${side.arm}|${side.core}|${side.regime}`;
      if (seen.has(id)) continue;
      seen.add(id);
      const arm = SIZE_ARMS[side.arm];
      if (!arm) throw new Error(`provenance: no size row for arm ${side.arm}`);
      const e = need(arm.engine);
      const g = arm.glue.reduce((s, k) => s + need(k), 0);
      const w = need(weightsKey(side.arm, side.core, side.regime));
      out.push({ arm: side.arm, core: side.core, regime: side.regime, engine_bytes: e, glue_bytes: g, weights_bytes: w,
        sum: e + g + w });
    }
  }
  return out;
}

export function sizesTsv(rows) {
  const head = ['arm', 'core', 'regime', 'engine_bytes', 'glue_bytes', 'weights_bytes', 'sum'];
  return [head, ...rows.map((r) => head.map((c) => r[c]))].map((r) => r.join('\t') + '\n').join('');
}

// writeBuild({data, out, browserVersion}) -> {code, missing, differs}. Nothing is written while any file is missing
// (exit 2: the build is not whole); a staked digest that differs writes the lists with its note and exits 1.
export async function writeBuild({ data = null, out, browserVersion } = {}) {
  const { rows, missing, differs } = buildRows({ data });
  if (missing.length > 0) return { code: 2, missing, differs };
  const tools = await toolsRows({ browserVersion });
  const sizes = sizesRows(rows);
  const dir = paths.record(out);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'build.tsv'), buildTsv(rows));
  writeFileSync(join(dir, 'tools.tsv'), toolsTsv(tools));
  writeFileSync(join(dir, 'sizes.tsv'), sizesTsv(sizes));
  return { code: differs.length > 0 ? 1 : 0, missing, differs, rows: rows.length, tools: tools.length, sizes: sizes.length };
}

// ---------------------------------------------------------------------------------------------------------------
// main(opts) -> exit code (README conventions). opts: {instrument, cores, build, out, data, runDir}; exactly one of
// the three modes. runDir is not read: provenance writes no file under $RUN.
// ---------------------------------------------------------------------------------------------------------------
export async function main(opts) {
  try {
    paths.S();
    const modes = ['instrument', 'cores', 'build'].filter((m) => opts[m] === true);
    if (modes.length !== 1) throw new Error('provenance: give exactly one of --instrument, --cores, --build');
    const data = opts.data == null ? join(paths.S(), 'data') : resolve(fromS(opts.data));
    if (modes[0] === 'instrument') {
      const r = writeInstrument({ out: opts.out ?? null });
      console.log(`provenance: ${paths.rel(r.file)}: ${r.lines} files, sha256 ${r.sha256}`);
      return 0;
    }
    if (opts.out == null) throw new Error('provenance: --out <lists dir> is required');
    if (modes[0] === 'cores') {
      const r = writeCores({ data, out: opts.out });
      console.log(`provenance: ${paths.rel(r.coresSha256)}: ${r.lines} lines; ${paths.rel(r.coresTsv)}: ${CORES.length} cores`);
      return 0;
    }
    const r = await writeBuild({ data, out: opts.out, browserVersion: opts.browserVersion });
    if (r.code === 2) {
      console.log(`provenance: the build is not whole; no file for ${r.missing.join(', ')}`);
      return 2;
    }
    console.log(`provenance: build.tsv ${r.rows} rows, tools.tsv ${r.tools} rows, sizes.tsv ${r.sizes} rows`);
    for (const k of r.differs) console.log(`provenance: ${k} DIFFERS FROM ITS STAKED DIGEST OR BYTES`);
    return r.code;
  } catch (e) {
    console.log(`provenance: error: ${e.message}`);
    return 2;
  }
}

// parseArgs(argv) -> opts: `--flag value` or a lone `--flag` (true); kebab-case to camelCase.
export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) throw new Error(`provenance: argument ${a}`);
    const k = a.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (i + 1 < argv.length && !argv[i + 1].startsWith('--')) o[k] = argv[++i];
    else o[k] = true;
  }
  return o;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  let opts;
  try { opts = parseArgs(process.argv.slice(2)); } catch (e) { console.log(e.message); process.exit(2); }
  main({ ...opts, runDir: null }).then((c) => process.exit(c));
}
