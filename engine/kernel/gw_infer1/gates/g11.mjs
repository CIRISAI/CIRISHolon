// gates/g11.mjs: G11 regime, with plant P11 (README 9.3, 14 item 18; stake section 8, G11). Node only. Package E.
//
//   node gates/g11.mjs --session <n> --part <p> --when before|after --out $R [--module <file>]
//
// Rows, read from the bytes by `wasm-tools 1.263.0 print` (README 9.3, 14 item 18): gw.wasm imports 0, memory
// `126 126`, `memory.grow` 0; kernel.wasm imports 0, memory `1786 1786`, `memory.grow` 0. Versions read and checked:
// wasm-tools itself `wasm-tools 1.263.0` (the reader of the rows above), `rustc +1.95.0 --version` `rustc 1.95.0 ...`,
// `node --version` `v22.23.5`, Chromium `158.0.8127.88` from $R/regime.json (the driver writes it once per session,
// README 6.2). The other modules' imports and memory lines are printed beside through g.note, deciding nothing.
// `--module <file>` reads gw.wasm's rows from that file in place of engine/kernel/gw.wasm.
//
// Plant P11 (in part `pre`, `--when before`; README 9.3): gw.wasm printed, one `(import "x" "y" (func))` added after
// the `(module` line, parsed back by `wasm-tools parse` to a copy under $RUN/plants/P11/gw.wasm (lib/plant.mjs);
// sector "the import section: 1 import added", its count the copy's imports less the original's, printed before any
// row; the copy's gw.wasm rows are read and G11 convicts P11 when one is red.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { gate } from '../lib/gate.mjs';
import { ENGINE_KEYS } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { copyFile } from '../lib/plant.mjs';

export const WASM_TOOLS = '$S/dl/wasm-tools/wasm-tools-1.263.0-x86_64-linux/wasm-tools';
export const WANT = Object.freeze({
  wasmTools: 'wasm-tools 1.263.0',
  rustc: 'rustc 1.95.0',
  node: 'v22.23.5',
  chromium: '158.0.8127.88',
});
// README 9.3 (stake section 8, G11): the two decided modules and what each must read.
export const DECIDED = Object.freeze([
  { key: 'gw.wasm', file: 'engine/kernel/gw.wasm', imports: 0, memory: '126 126', grow: 0 },
  { key: 'kernel.wasm', file: 'engine/kernel/kernel.wasm', imports: 0, memory: '1786 1786', grow: 0 },
]);
export const P11_IMPORT = '(import "x" "y" (func))';

const sha = (b) => createHash('sha256').update(b).digest('hex');
const fromS = (p) => (p.startsWith('$S/') ? join(paths.S(), p.slice(3)) : p);
export const wasmTools = () => fromS(WASM_TOOLS);

// printModule(file, {skeleton}) -> the text `wasm-tools print` writes. `skeleton` leaves out function bodies (the
// modules printed beside, whose memory.grow is not read).
export function printModule(file, { skeleton = false } = {}) {
  const args = ['print', ...(skeleton ? ['--skeleton'] : []), file];
  return execFileSync(wasmTools(), args, { encoding: 'utf8', maxBuffer: 1 << 30, stdio: ['ignore', 'pipe', 'pipe'] });
}

// readPrint(text) -> {imports: [{module, name, kind}], memory: ['<min> <max>' | '<min>'], grow: int}. Every module
// field `(import ...)` and `(memory ...)` of the text, an imported memory counted as an import and its limits kept in
// `memory`; `grow` counts the instruction `memory.grow` over the whole text.
export function readPrint(text) {
  const imports = [];
  const memory = [];
  const limits = (s) => {
    const t = s.replace(/\(;\d+;\)/g, ' ').replace(/\$\S+/g, ' ').replace(/\(export "[^"]*"\)/g, ' ')
      .replace(/\bi64\b|\bshared\b|\(pagesize \d+\)/g, ' ');
    const m = /(\d+)(?:\s+(\d+))?/.exec(t);
    return m ? (m[2] != null ? `${m[1]} ${m[2]}` : m[1]) : '?';
  };
  for (const line of text.split('\n')) {
    const imp = /^\s*\(import "((?:[^"\\]|\\.)*)" "((?:[^"\\]|\\.)*)" \((\w+)(.*)$/.exec(line);
    if (imp) {
      imports.push({ module: imp[1], name: imp[2], kind: imp[3] });
      if (imp[3] === 'memory') memory.push(limits(imp[4]));
      continue;
    }
    const mem = /^\s*\(memory\b(.*)\)\s*$/.exec(line);
    if (mem) memory.push(limits(mem[1]));
  }
  const grow = (text.match(/\bmemory\.grow\b/g) ?? []).length;
  return { imports, memory, grow };
}

// moduleRows(want, file) -> [{id, ok, what}]: the three rows of one decided module read from `file`.
export function moduleRows(want, file) {
  const bytes = readFileSync(file);
  const r = readPrint(printModule(file));
  const from = file === join(paths.repo(), want.file) ? '' : ` (read from ${paths.rel(file)})`;
  const names = r.imports.map((i) => `${i.module}.${i.name}`).join(', ');
  return [
    { id: `${want.key} imports`, ok: r.imports.length === want.imports,
      what: `${want.key} imports ${r.imports.length}${names ? ` (${names})` : ''}, sha256 ${sha(bytes)}${from}` },
    { id: `${want.key} memory`, ok: r.memory.length === 1 && r.memory[0] === want.memory,
      what: `${want.key} memory ${r.memory.length === 0 ? 'none' : r.memory.join('; ')}${from}` },
    { id: `${want.key} memory.grow`, ok: r.grow === want.grow, what: `${want.key} memory.grow ${r.grow}${from}` },
  ];
}

const run1 = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).split('\n')[0].trim();

// versionRows({out}) -> [{id, ok, what}]: wasm-tools, rustc, node, and Chromium from $R/regime.json.
export function versionRows({ out }) {
  const rows = [];
  const tool = (id, cmd, args, ok) => {
    let v;
    try { v = run1(cmd, args); } catch { rows.push({ id, ok: false, what: `${id}: ${cmd} ${args.join(' ')} did not run` }); return; }
    rows.push({ id, ok: ok(v), what: `${id} ${v}` });
  };
  tool('wasm-tools', wasmTools(), ['--version'], (v) => v === WANT.wasmTools || v.startsWith(`${WANT.wasmTools} `));
  tool('rustc', 'rustc', ['+1.95.0', '--version'], (v) => v.startsWith(`${WANT.rustc} `));
  tool('node', 'node', ['--version'], (v) => v === WANT.node);
  const regimeFile = join(paths.record(out), 'regime.json');
  if (!existsSync(regimeFile)) {
    rows.push({ id: 'chromium', ok: false, what: `chromium: no ${paths.rel(regimeFile)} (page/driver.mjs --regime writes it in pre)` });
  } else {
    let v = null;
    try { v = JSON.parse(readFileSync(regimeFile, 'utf8')).chromium ?? null; } catch { v = null; }
    rows.push({ id: 'chromium', ok: v === WANT.chromium, what: `chromium ${v ?? 'unread'} (${paths.rel(regimeFile)})` });
  }
  return rows;
}

// besideLines() -> the lines printed beside (README 9.3): every module of section 2.4 but the two decided, by its
// key, its imports and its memory limits, or `absent` when its file is not here.
export function besideLines() {
  const decided = new Set(DECIDED.map((d) => d.key));
  const out = [];
  for (const k of ENGINE_KEYS) {
    if (!k.key.endsWith('.wasm') || decided.has(k.key)) continue;
    const f = fromS(k.file);
    const abs = f.startsWith('/') ? f : join(paths.repo(), f);
    if (!existsSync(abs)) { out.push(`G11 beside: ${k.key}: absent`); continue; }
    const r = readPrint(printModule(abs, { skeleton: true }));
    const names = r.imports.map((i) => `${i.module}.${i.name}`).join(' ');
    out.push(`G11 beside: ${k.key}: imports ${r.imports.length}${names ? ` (${names})` : ''}, memory ${r.memory.length === 0 ? 'none' : r.memory.join('; ')}`);
  }
  return out;
}

// makeP11({session, runDir, src}) -> {copy, added}. The print of gw.wasm and the edited text are kept in the plant
// directory beside the copy (gw.print.wat, gw.p11.wat), the parsed bytes written by lib/plant.mjs's copyFile.
export async function makeP11({ session, runDir, src = join(paths.repo(), 'engine/kernel/gw.wasm') }) {
  const dir = join(runDir, 'plants', 'P11');
  mkdirSync(dir, { recursive: true });
  const text = printModule(src);
  const lines = text.split('\n');
  if (!/^\(module\b/.test(lines[0])) throw new Error('g11: plant P11: the print does not begin with (module');
  const edited = [lines[0], `  ${P11_IMPORT}`, ...lines.slice(1)].join('\n');
  writeFileSync(join(dir, 'gw.print.wat'), text);
  writeFileSync(join(dir, 'gw.p11.wat'), edited);
  const parsed = join(dir, 'gw.p11.parsed');
  execFileSync(wasmTools(), ['parse', join(dir, 'gw.p11.wat'), '-o', parsed], { stdio: ['ignore', 'pipe', 'pipe'] });
  const copy = await copyFile({ plant: 'P11', session, src: parsed, name: 'gw.wasm', root: runDir });
  const before = readPrint(text).imports.length;
  const after = readPrint(printModule(copy)).imports.length;
  return { copy, added: after - before };
}

// main(opts) -> exit code. opts: {session, part, when, out, runDir, module?}.
export async function main(opts) {
  const g = gate({ name: 'G11', session: opts.session, part: opts.part, when: opts.when, out: opts.out, exit: false });
  try {
    paths.S();
    if (opts.when !== 'before' && opts.when !== 'after') throw new Error('g11: --when is before or after');
    if (typeof opts.part !== 'string' || opts.part === '') throw new Error('g11: --part is required');
    if (typeof opts.runDir !== 'string') throw new Error('g11: runDir is required');
    const gwFile = opts.module != null ? resolve(fromS(opts.module)) : join(paths.repo(), DECIDED[0].file);
    const withPlant = opts.part === 'pre' && opts.when === 'before';

    // Stake section 8, head: the plant's count is printed before the gate's first row.
    let p11 = null;
    if (withPlant) {
      p11 = await makeP11({ session: opts.session, runDir: opts.runDir });
      g.sector('P11', 'the import section: 1 import added', p11.added);
    }

    const files = { 'gw.wasm': gwFile, 'kernel.wasm': join(paths.repo(), DECIDED[1].file) };
    const facts = {};
    for (const d of DECIDED) {
      const rows = moduleRows(d, files[d.key]);
      for (const r of rows) g.row(r.id, r.ok, r.what);
      facts[d.key] = { file: paths.rel(files[d.key]), sha256: sha(readFileSync(files[d.key])) };
    }
    for (const r of versionRows({ out: opts.out })) g.row(r.id, r.ok, r.what);
    for (const line of besideLines()) g.note(line);

    if (withPlant) {
      const red = moduleRows(DECIDED[0], p11.copy).filter((r) => !r.ok);
      for (const r of red) g.plantRow('P11', r.id, false, r.what);
      g.plant('P11', red.length > 0);
    }
    g.set('modules', facts);
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) {
    const [a, v] = [argv[i], argv[i + 1]];
    if (v == null) throw new Error(`g11: ${a} without a value`);
    if (a === '--session') o.session = Number(v);
    else if (a === '--part') o.part = v;
    else if (a === '--when') o.when = v;
    else if (a === '--out') o.out = v;
    else if (a === '--module') o.module = v;
    else throw new Error(`g11: argument ${a}`);
  }
  if (!Number.isInteger(o.session) || o.session < 1 || !o.part || !o.when || !o.out) {
    throw new Error('g11: usage: node gates/g11.mjs --session <n> --part <p> --when before|after --out $R [--module <file>]');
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
