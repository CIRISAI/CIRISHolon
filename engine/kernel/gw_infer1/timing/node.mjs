// timing/node.mjs: the Node timing host of parts G and A (README 7.1 to 7.8, 11.1; stake section 7, "Sessions and
// parts", "Within a session, per cell", "Placement and load"). Also the pieces timing/page.mjs shares: a cell's
// instances and plan, the neutral module's tie, the line objects, the hour bound and the part record.
//
//   taskset -c 2,3 nice -n 19 node timing/node.mjs --session <n> --part G|A --attempt <k> --out $R
//
// Phase W creates every instance of every cell of the part in table order and runs every warm-up; the hour bound is
// decided; phase R runs each cell's blocks, cell after cell (README 7.2). Every line goes through timing/seal.mjs's
// openLines (README 7.5). Prints, per instance, `warm-up: <cell> <inst> median <ms> ms`, then the hour bound's line
// (README 7.8). Exit 0 done, 2 an error, 4 stopped by the hour bound (README 11.1).

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as procfs from '../lib/procfs.mjs';
import * as tie from '../lib/tie.mjs';
import { assertAllowed } from '../lib/guard.mjs';
import * as neutral from '../arms/neutral.mjs';
import * as core from './core.mjs';
import { openLines } from './seal.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');

// Stake section 1 ("A part whose recomputed estimate passes one hour stops before its read"; section 7): the bound.
export const HOUR_S = 3600;
// README 2.5: the instances of a cell and of a GATE cell, in the order of the warm-up's round robin (README 7.2).
export const CELL_INSTS = Object.freeze(['A', 'A2', 'B', 'B2']);
export const GATE_INSTS = Object.freeze(['A', 'A2', 'A3', 'P2-doubled', 'P14', 'P10b']);
// README 7.7: the timed processes run on processors 2 and 3.
export const TIMED_CPUS = '2,3';

// instancesOf(cell row) -> [{inst, arm, core, regime}] (README 2.5, 2.6): in a cell A and A2 are arm A, B and B2 arm
// B; in a GATE cell every instance is arm A on its core.
export function instancesOf(c) {
  if (c.kind === 'gate') return GATE_INSTS.map((inst) => ({ inst, ...c.a }));
  if (c.kind === 'cell') return CELL_INSTS.map((inst) => ({ inst, ...(inst.startsWith('A') ? c.a : c.b) }));
  throw new Error(`timing: cell ${c.name} is a cold cell, timed by timing/cold.mjs (README 7.2, rule 7)`);
}

// planOf(cell row, session, dev) -> {cell, insts, blocks, warmSeq, seqNames} (README 7.2). `dev` (README 12,
// "Development runs that need a staked input") carries `seqs`, two names among T1 to T4 in T2's and T5's places;
// `neutral`, every instance the neutral module (stake section 18 item 2); `only`, {<cell>: [instances]}, the blocks of
// those instances alone (README 12, row D1: "A against A2"). The warm-up runs on the first block's sequence of the
// whole schedule.
export function planOf(c, session, dev = null) {
  const full = core.schedule({ kind: c.kind, session, seqs: dev?.seqs ?? null });
  let insts = instancesOf(c);
  let blocks = full;
  const only = dev?.only?.[c.name] ?? null;
  if (only != null) {
    insts = insts.filter((i) => only.includes(i.inst));
    blocks = full.filter((b) => b.order.every((n) => only.includes(n)));
    if (insts.length === 0 || blocks.length === 0) throw new Error(`timing: dev.only leaves cell ${c.name} no block`);
  }
  if (dev?.neutral === true) insts = insts.map((i) => ({ inst: i.inst, arm: 'NEUTRAL', core: null, regime: 'pass' }));
  return { cell: c, insts, blocks, warmSeq: full[0].seq, seqNames: [...new Set(full.map((b) => b.seq))] };
}

// nTimed(plan, inst) -> the instance's timed passes in the plan (README 7.8's n_timed: A 24, A2 12, B 24, B2 12 in a
// cell; A 60, A2 12, A3 12, each plant 12 in a GATE cell), counted from the schedule itself.
export const nTimed = (plan, inst) => plan.blocks.reduce((n, b) => n + b.order.filter((x) => x === inst).length, 0);

export function median(xs) {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// hourOf(medians) -> {estimate_s, verdict} (README 7.8): the sum over instances of n_timed x the median of its 3
// warm-up passes; a part whose estimate passes one hour stops before its read.
export function hourOf(medians) {
  const estimate_s = medians.reduce((s, m) => s + m.n * m.ms, 0) / 1000;
  return { estimate_s, verdict: estimate_s > HOUR_S ? 'stopped by the hour bound' : 'within the bound' };
}

// The printed lines of README 7.8.
export const warmLine = (m) => `warm-up: ${m.cell} ${m.inst} median ${m.ms.toFixed(3)} ms`;
export const hourLine = (part, hour, sealed) => (sealed
  ? `hour bound: part ${part}: ${hour.verdict}`
  : `hour bound: part ${part} estimate ${hour.estimate_s.toFixed(1)} s: ${hour.verdict}`);

// infoOf(info) -> {threads, simd, pages, info_source} with info_source the object of README 3.6 ({threads, simd,
// pages}); an adapter that gives one string for the three sources has that string under each key.
export function infoOf(info) {
  const s = info?.info_source;
  const src = typeof s === 'string' ? { threads: s, simd: s, pages: s } : (s ?? { threads: null, simd: null, pages: null });
  return { threads: info?.threads ?? null, simd: info?.simd ?? null, pages: info?.pages ?? null, info_source: src };
}

// The neutral module's tie (README 12, row D1; stake section 7, "What ties a time to its work"): lib/tie.mjs has no
// record for NEUTRAL, whose pass writes one 4-byte result a call. Its record is built from one run of the variant on
// an instance of its own, outside every timed part: the step count and the sha256 of out's written bytes. Its time
// is not kept.
const neutralTies = new Map();
export async function neutralTie(variant) {
  if (!neutralTies.has(variant)) {
    const ref = await neutral.create({ id: 'NEUTRAL' });
    const out = new Uint8Array(core.variantSteps(variant) * 1024);
    const r = await core.timedPass(ref, variant, new Uint8Array(256), out);
    neutralTies.set(variant, { kind: variant === 'pass' ? 'E' : 'E-plant', steps: r.written,
      sha256: await core.digestOut(out, r.written), trueFile: null, t1: null });
  }
  return neutralTies.get(variant);
}

// linesOf(rec, x) -> {raw, side} (README 3.6): `rec` a pass record of timing/core.mjs (or of the page's warmup and
// block, which carry its fields); `x` the line's context: session, cell, row ({arm, core, regime}), seq, the tie's
// result, host, processor, processor_source, placement_ok, info, cpu_user_us, cpu_system_us.
export function linesOf(rec, x) {
  const key = { session: x.session, cell: x.cell, pair: rec.pair, arm: rec.arm, block: rec.block, pass: rec.pass };
  const raw = { ...key, warmup: rec.warmup, ms: rec.ms, digest_ok: x.tie.digest_ok };
  // A neutral stand-in reads no core: its side line's core is `none` (README 3.6 gives the key a string).
  const side = { ...key, inst: rec.inst, arm_id: x.row.arm, core: x.row.core ?? 'none', regime: x.row.regime, seq: x.seq,
    round: rec.warmup ? 0 : rec.round, steps: rec.steps ?? null, logits_sha256: rec.sha256 ?? null, tie: x.tie.tie,
    tie_distance: x.tie.tie_distance, digest_ok: x.tie.digest_ok, host: x.host, processor: x.processor,
    processor_source: x.processor_source, steal_before: rec.steal_before ?? null, steal_after: rec.steal_after ?? null,
    threads: x.info.threads, simd: x.info.simd, pages: x.info.pages, info_source: x.info.info_source,
    cpu_user_us: x.cpu_user_us ?? null, cpu_system_us: x.cpu_system_us ?? null, t_start: rec.t_start ?? null,
    trial: null, keys: null, placement_ok: x.placement_ok };
  return { raw, side };
}

// tieFor({session, runDir, dev}) -> async (row, variant, seq) -> expected record, cached (README 7.6): NEUTRAL by
// neutralTie; a bit-class or tolerance arm by lib/tie.mjs, with the pin files under dev.pins in a development run.
export function tieFor({ session, runDir, dev }) {
  const cache = new Map();
  return async (row, variant, seq) => {
    const k = `${row.arm}|${row.core}|${row.regime}|${variant}|${seq}`;
    if (!cache.has(k)) {
      cache.set(k, row.arm === 'NEUTRAL' ? await neutralTie(variant)
        : await tie.expected({ session, core: row.core, seq, variant, arm: row.arm, regime: row.regime,
          dev: dev ? { dir: dev.pins } : null, runDir }));
    }
    return cache.get(k);
  };
}

// The part record of README 7.5, as the part's program writes it.
export function partRecord({ part, session, attempt, program, plans }) {
  return {
    part, session, attempt, program,
    hour: { estimate_s: null, verdict: null },
    first_run: null,
    warmup_medians: [],
    status: 'error',
    regime: { node: process.version, chromium: null, crossOriginIsolated: null, tick_ms: null, placement: [], server_cpus: null },
    cells: plans.map((p) => ({ cell: p.cell.name, loaded: false, status: 'unread', reason: 'error' })),
    runs: [],
    producers: [],
    arms: [],
  };
}

// writePart(out, record): $R/parts/<part>.a<k>.json, one writer, never over an attempt's file (README 7.5, 11).
export function writePart(out, rec) {
  const f = paths.partFile(out, rec.part, rec.attempt, 'program');
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(rec, null, 1) + '\n', { flag: 'wx' });
  return f;
}

// cellsOf(opts, part) -> cell rows: opts.cells (names or rows) or, by default, the part's cells of lib/names.mjs.
export function cellsOf(opts, part) {
  const list = (opts.cells ?? names.part(part).cells).map((c) => (typeof c === 'string' ? names.cell(c) : c));
  for (const c of list) if (c.part !== part) throw new Error(`timing: cell ${c.name} is not of part ${part}`);
  if (list.length === 0) throw new Error(`timing: part ${part} names no cell`);
  return list;
}

// The arguments every timing program takes (README 11.1): session, part, attempt; the attempt's run directory.
export function checkArgs({ session, part, attempt, runDir, out }, parts) {
  if (![1, 2, 3].includes(session)) throw new Error(`timing: session ${session}`);
  if (!parts.includes(part)) throw new Error(`timing: part ${part} is not one of ${parts.join(', ')}`);
  if (!Number.isInteger(attempt) || attempt < 1) throw new Error(`timing: attempt ${attempt}`);
  if (typeof runDir !== 'string' || typeof out !== 'string') throw new Error('timing: runDir and out are paths');
}

// ----- the Node host -----

const ADAPTERS = { 'K-S': '../arms/kernel.mjs', 'R-W': '../arms/rw.mjs', NEUTRAL: '../arms/neutral.mjs' };
const MODULE_KEY = { 'K-S': 'gw.wasm', 'R-W': 'trace_engine.wasm' };

// The file of a section 2.4 key: `$S/...` against the scratch, anything else repository-relative.
const keyFile = (key) => {
  const row = names.ENGINE_KEYS.find((r) => r.key === key);
  if (!row) throw new Error(`timing: no engine key ${key}`);
  return row.file.startsWith('$S/') ? join(paths.S(), row.file.slice(3)) : join(paths.repo(), row.file);
};

// The sequence files of a plan: bytes, sha256 and reset (T4's reset file holds the step and a LF, README 14 item 5).
function readSeqs(data, seqNames) {
  const m = new Map();
  for (const name of seqNames) {
    const bytes = new Uint8Array(readFileSync(join(data, 'seq', `${name}.seq`)));
    const rf = join(data, 'seq', `${name}.reset`);
    const reset = existsSync(rf) ? Number(/^(\d+)\n$/.exec(readFileSync(rf, 'utf8'))?.[1]) : null;
    m.set(name, { name, bytes, sha256: sha(bytes), reset });
  }
  return m;
}

// The processor list of README 7.7 as a sorted set ("2,3", "2-3" -> "2,3").
export function cpuSet(list) {
  const out = new Set();
  for (const p of String(list).split(',')) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(p.trim());
    if (!m) throw new Error(`timing: processor list ${list}`);
    for (let i = Number(m[1]); i <= Number(m[2] ?? m[1]); i++) out.add(i);
  }
  return [...out].sort((a, b) => a - b).join(',');
}

// placeSelf() -> {ok, allowed, after}: this process's processors read; a process found off 2,3 is set again and
// reported (README 7.7: placement_ok false on the block's side lines).
function placeSelf() {
  const allowed = procfs.allowed(process.pid);
  if (cpuSet(allowed) === TIMED_CPUS) return { ok: true, allowed };
  try { execFileSync('taskset', ['-a', '-p', '-c', TIMED_CPUS, String(process.pid)], { stdio: 'ignore' }); } catch { /* reported below */ }
  return { ok: false, allowed, after: procfs.allowed(process.pid) };
}

// Phase W's creation for one plan (README 7.2, 12): the guard first, every instance against A (A against A' while
// the guard is closed), then each adapter's create with the module, core and sequence bytes.
async function loadPlan(plan, { session, data }) {
  const seqs = readSeqs(data, plan.seqNames);
  const rows = plan.insts.map((r) => {
    if (r.arm === 'NEUTRAL') return { ...r, module: { key: 'neutral', sha256: neutral.SHA256 }, wasm: neutral.wasmBytes(), coreSpec: null };
    const mkey = MODULE_KEY[r.arm];
    if (!mkey) throw new Error(`timing: arm ${r.arm} is not a Node arm (README 2.5)`);
    const wasm = new Uint8Array(readFileSync(keyFile(mkey)));
    const file = join(data, 'cores', `${r.core}.core`);
    return { ...r, module: { key: mkey, sha256: sha(wasm) }, wasm, coreSpec: { name: r.core, sha256: sha(readFileSync(file)), file } };
  });
  const t = (r) => ({ id: r.arm, module_sha256: r.module.sha256, core_sha256: r.coreSpec?.sha256 ?? null });
  const uniq = (xs, k) => [...new Map(xs.map((x) => [k(x), x])).values()];
  for (const r of rows) {
    const two = [rows[0], r];
    assertAllowed({ engines: [...new Set(two.map((x) => x.arm))], modules: uniq(two.map((x) => x.module), (m) => `${m.key} ${m.sha256}`),
      cores: uniq(two.filter((x) => x.coreSpec).map((x) => x.coreSpec), (c) => `${c.name} ${c.sha256}`),
      seqs: [...seqs.values()].map((s) => ({ name: s.name, sha256: s.sha256, reset: s.reset })),
      timing: { a: t(rows[0]), b: t(r) }, session });
  }
  const insts = new Map();
  for (const r of rows) {
    const mod = await import(ADAPTERS[r.arm]);
    const c = r.coreSpec ? names.core(r.core) : null;
    const inst = await mod.create({ id: r.arm, source_core: r.coreSpec ? { name: r.core, sha256: r.coreSpec.sha256 } : null,
      wasm: r.wasm, core: c ? { name: r.core, q: c.q, atoms: c.atoms, bytes: new Uint8Array(readFileSync(r.coreSpec.file)) } : null,
      regime: r.regime });
    insts.set(r.inst, { inst, row: r, info: infoOf(await inst.info()) });
  }
  return { insts, seqs };
}

// The hooks of README 7.4 in Node: steal and cpuUsage before t0; after t1 the steal, cpuUsage's delta, the processor
// (field 39 of /proc/self/stat) and the sha256 of out.
function nodeHooks() {
  let cpu0 = null;
  return {
    before() { const s = procfs.steal(); cpu0 = process.cpuUsage(); return { steal_before: s }; },
    async after(rec, out) {
      const d = process.cpuUsage(cpu0);
      const s = procfs.steal();
      return { steal_after: s, cpu_user_us: d.user, cpu_system_us: d.system, processor: procfs.processor('self'),
        sha256: Number.isInteger(rec.written) ? await core.digestOut(out, rec.written) : null };
    },
  };
}

// main(opts) -> exit code. opts: {session, part: 'G' | 'A', attempt, runDir, out, cells?, dev?}; dev = {pins, data,
// seqs, neutral, only} (README 12): the pin files' directory, the cores' and sequences' directory, and planOf's keys.
export async function main(opts) {
  const st = { rec: null, writer: null };
  let code;
  try {
    code = await runPart(opts, st);
  } catch (e) {
    console.error(`node: error: ${e.message}`);
    if (st.rec) st.rec.status = 'error';
    code = 2;
  }
  if (st.writer) await st.writer.close();
  if (st.rec) {
    try { writePart(opts.out, st.rec); } catch (e) { console.error(`node: error: ${e.message}`); code = 2; }
  }
  return code;
}

async function runPart(opts, st) {
  paths.S();
  checkArgs(opts, ['G', 'A']);
  const { session, part, attempt, runDir, out } = opts;
  const dev = opts.dev ?? null;
  const data = dev?.data ?? join(paths.S(), 'data');
  const plans = cellsOf(opts, part).map((c) => planOf(c, session, dev));
  const rec = partRecord({ part, session, attempt, program: 'timing/node.mjs', plans });
  st.rec = rec;
  const writer = openLines({ session, part, attempt, runDir, out });
  st.writer = writer;
  const tieOf = tieFor({ session, runDir, dev });
  const hooks = nodeHooks();
  const write = async (p, plan, loaded, seq, placement_ok) => {
    const r = loaded.insts.get(p.inst);
    const t = tie.check(await tieOf(r.row, p.variant, seq), { written: p.written, sha256: p.sha256 });
    const { raw, side } = linesOf(p, { session, cell: plan.cell.name, row: r.row, seq, tie: t, host: 'node',
      processor: p.processor, processor_source: 'self-after-pass', placement_ok, info: r.info,
      cpu_user_us: p.cpu_user_us, cpu_system_us: p.cpu_system_us });
    writer.write(raw, side);
  };

  // Phase W (README 7.2): every instance of every cell, in table order; then every warm-up.
  const loaded = [];
  for (const plan of plans) {
    const l = await loadPlan(plan, { session, data });
    loaded.push(l);
    rec.cells.find((c) => c.cell === plan.cell.name).loaded = true;
    for (const [inst, x] of l.insts) rec.arms.push({ cell: plan.cell.name, inst, arm_id: x.row.arm, info: x.info });
  }
  const medians = [];
  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i];
    const pl = placeSelf();
    rec.regime.placement.push({ cell: plan.cell.name, block: 0, ...pl });
    const passes = await core.warmup([...loaded[i].insts].map(([n, x]) => [n, x.inst]), loaded[i].seqs.get(plan.warmSeq).bytes, hooks);
    for (const p of passes) await write(p, plan, loaded[i], plan.warmSeq, pl.ok);
    for (const r of plan.insts) {
      medians.push({ cell: plan.cell.name, inst: r.inst, n: nTimed(plan, r.inst),
        ms: median(passes.filter((p) => p.inst === r.inst).map((p) => p.ms)) });
    }
  }
  // README 7.8: the warm-up medians, then the bound.
  for (const m of medians) console.log(warmLine(m));
  rec.warmup_medians = medians.map(({ cell, inst, ms }) => ({ cell, inst, ms }));
  rec.hour = hourOf(medians);
  console.log(hourLine(part, rec.hour, false));
  if (rec.hour.verdict !== 'within the bound') {
    rec.status = 'stopped-hour';
    for (const c of rec.cells) Object.assign(c, { status: 'unread', reason: 'stopped by the hour bound' });
    return 4;
  }

  // Phase R (README 7.2): each cell's blocks, cell after cell; the placement read at every block start.
  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i];
    const named = [...loaded[i].insts].map(([n, x]) => [n, x.inst]);
    const seqBytes = Object.fromEntries([...loaded[i].seqs].map(([n, s]) => [n, s.bytes]));
    for (const b of plan.blocks) {
      const pl = placeSelf();
      if (!pl.ok) rec.regime.placement.push({ cell: plan.cell.name, block: b.block, ...pl });
      const passes = await core.runBlock(b, named, seqBytes, hooks);
      for (const p of passes) await write(p, plan, loaded[i], b.seq, pl.ok);
    }
    Object.assign(rec.cells[i], { status: 'read', reason: null });
  }
  for (const l of loaded) for (const x of l.insts.values()) x.inst.dispose();
  rec.status = 'complete';
  return 0;
}

// parseArgs(argv) -> opts for main, with the staked runDir run(session) (README 11.1).
export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const m = /^--(session|part|attempt|out)$/.exec(a);
    if (!m || i + 1 >= argv.length) throw new Error(`usage: node timing/node.mjs --session <n> --part G|A --attempt <k> --out $R (at ${a})`);
    o[m[1]] = argv[++i];
  }
  for (const k of ['session', 'part', 'attempt', 'out']) if (o[k] == null) throw new Error(`timing/node.mjs: --${k} is required`);
  const session = Number(o.session);
  return { session, part: o.part, attempt: Number(o.attempt), out: o.out, runDir: paths.run(session),
    cells: names.part(o.part).cells };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let code;
  try { code = await main(parseArgs(process.argv.slice(2))); } catch (e) { console.error(e.message); code = 2; }
  process.exitCode = code;
}
