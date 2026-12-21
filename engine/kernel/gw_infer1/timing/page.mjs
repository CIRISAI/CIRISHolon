// timing/page.mjs: the page timing host of parts GC, B, C1, C2, D1 and D2, and plant P10c's probe (README 6, 7.1 to
// 7.8, 8, 9.14, 11.1; stake section 7). Node, under `taskset -c 0,1 nice -n 19`, driving one browser through
// page/driver.mjs and the page host's `warmup` and `block` commands.
//
//   node timing/page.mjs --session <n> --part GC|B|C1|C2|D1|D2 --attempt <k> --out $R
//   node timing/page.mjs --probe-regime --server <file> --session <n> --attempt <k> --out $R      (P10c)
//
// Phase W loads every instance of every cell in table order and runs every warm-up; the hour bound is decided; phase
// R runs each cell's blocks, cell after cell (README 7.2). Every line goes through timing/seal.mjs's openLines; in
// part B a KS cell's lines, its warm-up medians and the part's estimate go only under $RUN/sealed/ (README 3.6, 7.8,
// 8), and the part prints of them only each sealed cell's count of lines, the digest tie over the sealed lines as
// EXACT or a count, and the hour verdict. Exit 0 done, 2 an error, 4 stopped by the hour bound.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as names from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import * as tie from '../lib/tie.mjs';
import * as driver from '../page/driver.mjs';
import { parseSums } from '../provenance.mjs';
import { openLines } from './seal.mjs';
import { cellsOf, checkArgs, hourLine, hourOf, infoOf, linesOf, median, nTimed, partRecord, planOf, tieFor, warmLine,
  writePart } from './node.mjs';

// README 2.6: the page parts of this program.
const PAGE_PARTS = ['GC', 'B', 'C1', 'C2', 'D1', 'D2'];
// README 3.6, 7.5, 8: the part whose lines interleave a sealed arm.
const SEALED_PART = 'B';

// The files of each arm's `load` command (README 2.4 keys, 4, 6.4, 6.5): every URL carries `?i=<inst>`.
const q = (key, inst) => `/f/${key}?i=${encodeURIComponent(inst)}`;
const coreCmd = (c, inst) => ({ name: c, url: q(`core/${c}`, inst), q: names.core(c).q, atoms: names.core(c).atoms });
const graphOf = (regime) => (regime === 'step' ? 'past' : 'batch');

// seqCmds(seqNames, inst) -> the `seqs` of a load command (T4 with its reset file, README 6.4).
export const seqCmds = (seqNames, inst) => seqNames.map((t) => ({ name: t, url: q(`seq/${t}`, inst),
  reset: names.seq(t).reset != null ? q(`reset/${t}`, inst) : null }));

// loadCmd(row, inst, seqNames, threads) -> the page's `load` command for one instance (README 4, 6.4).
export function loadCmd(row, inst, seqNames, threads = 1) {
  const base = { op: 'load', inst, arm: row.arm, regime: row.regime, seqs: seqCmds(seqNames, inst) };
  switch (row.arm) {
    case 'NEUTRAL':
      return { ...base, adapter: '/arms/neutral.mjs', files: {} };
    case 'K-S/C':
      return { ...base, adapter: '/arms/kernel.mjs', files: { wasm: q('gw.wasm', inst) }, core: coreCmd(row.core, inst) };
    case 'R-W/C':
      return { ...base, adapter: '/arms/rw.mjs', files: { wasm: q('trace_engine.wasm', inst) }, core: coreCmd(row.core, inst) };
    case 'KS':
      return { ...base, adapter: '/arms/ks.mjs', files: { wasm: q('ks/engine.wasm', inst), glue: q('ks/engine.js', inst) },
        dense: q(`dense/${row.core}`, inst), core: coreCmd(row.core, inst) };
    case 'ORT':
      return { ...base, adapter: '/arms/ort.mjs', threads,
        files: { wasm: q('ort/ort-wasm-simd-threaded.wasm', inst), glue: q('ort/ort.wasm.min.mjs', inst),
          mjs: q('ort/ort-wasm-simd-threaded.mjs', inst) },
        graph: q(`graph/${row.core}.${graphOf(row.regime)}`, inst), core: coreCmd(row.core, inst) };
    case 'RT':
      return { ...base, adapter: '/arms/rt.mjs', files: { wasm: q('rt/rten_bg.wasm', inst), glue: q('rt/rten.js', inst) },
        graph: q(`graph/${row.core}.${graphOf(row.regime)}`, inst), core: coreCmd(row.core, inst) };
    default:
      throw new Error(`page: arm ${row.arm} is not a page arm (README 2.5)`);
  }
}

// routesOf(listsDir) -> routes.json (README 6.2): page/driver.mjs's routesFor over the committed lists,
// lists/cores.sha256 and lists/build.tsv (README 3.8).
export function routesOf(listsDir) {
  const cores = parseSums(readFileSync(join(listsDir, 'cores.sha256'), 'utf8'));
  const [head, ...rows] = readFileSync(join(listsDir, 'build.tsv'), 'utf8').split('\n').filter((l) => l !== '').map((l) => l.split('\t'));
  const build = rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  return driver.routesFor(names, { cores, build });
}

// The server's log paths of a part attempt (README 6.1, 8): under $RUN/sealed/page/ in part B.
export function serverPaths(runDir, part, attempt) {
  const at = paths.at(runDir);
  const dir = part === SEALED_PART ? join(at.sealed(), 'page') : join(at.root(), 'page');
  return { store: at.root(), log: join(dir, `${part}.a${attempt}.fetch.jsonl`), putlog: join(dir, `${part}.a${attempt}.put.jsonl`) };
}

// README 8, "Errors": the error file of part B, `.<j>` before `.txt` when it exists.
export function sealedErrorFile(runDir, program, part, attempt) {
  const base = join(paths.at(runDir).sealed(), 'errors', `${program}.${part}.a${attempt}`);
  if (!existsSync(`${base}.txt`)) return `${base}.txt`;
  for (let j = 1; ; j++) if (!existsSync(`${base}.${j}.txt`)) return `${base}.${j}.txt`;
}

// writeSealedError(runDir, program, part, attempt, e) -> the line printed of it: its class and the file it was
// reading as rel() gives it (README 8, "Errors"); its message and stack only in the sealed error file.
export function writeSealedError(runDir, program, part, attempt, e) {
  const f = sealedErrorFile(runDir, program, part, attempt);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, `${e?.name ?? 'Error'}: ${e?.message ?? String(e)}\n${e?.stack ?? ''}\n`);
  let file = '-';
  if (typeof e?.file === 'string' && e.file !== '') { try { file = paths.rel(e.file); } catch { file = '-'; } }
  return `${program}: error: ${e?.name ?? 'Error'}: ${file}`;
}

const ok = (r, what) => {
  if (!r || r.ok !== true) throw new Error(`page: ${what}: ${r?.error ?? 'no answer'}`);
  return r;
};

// One page of the part's browser per cell. The page host keeps its instances by name and timing/core.mjs's warm-up
// admits only the names of README 2.5, so a page holds one cell's instances; each cell's page stays open from phase W
// to the end of its phase R, so every instance of the part is alive through the part (README 7.2, 14 item 7).
async function openTab(sess, first, url) {
  const tab = first ? sess : await driver.newPage(sess);
  await driver.open(tab, url);
  return tab;
}

// main(opts) -> exit code. opts: {session, part, attempt, runDir, out, cells?, routes?, lists?, dev?} or, for P10c,
// {probeRegime: true, server, session, attempt, runDir, out}. `routes` (routes.json's object) or `lists` (the
// committed lists directory) names the server's files; dev = {pins, seqs, neutral, only} as timing/node.mjs's.
export async function main(opts) {
  if (opts?.probeRegime === true) {
    try {
      const r = await probeRegime(opts);
      console.log(`probe P10c: crossOriginIsolated ${r.crossOriginIsolated}, tick_ms ${r.tick_ms}`);
      return 0;
    } catch (e) {
      console.error(`page: error: ${e.message}`);
      return 2;
    }
  }
  const st = { rec: null, writer: null, sess: null, srv: null, sealedLines: new Map(), sealedBad: 0 };
  let code;
  try {
    code = await runPart(opts, st);
  } catch (e) {
    if (opts?.part === SEALED_PART && typeof opts.runDir === 'string') {
      try { console.error(writeSealedError(opts.runDir, 'page', SEALED_PART, opts.attempt, e)); } catch { console.error('page: error: -'); }
    } else {
      console.error(`page: error: ${e.message}`);
    }
    if (st.rec) st.rec.status = 'error';
    code = 2;
  }
  if (st.sess) { try { await driver.close(st.sess); } catch (e) { console.error(`page: error: ${e.name}`); code = 2; } }
  if (st.srv) await st.srv.stop();
  if (st.writer) await st.writer.close();
  if (st.rec) {
    try { writePart(opts.out, st.rec); } catch (e) { console.error(`page: error: ${e.name}`); code = 2; }
  }
  return code;
}

async function runPart(opts, st) {
  paths.S();
  checkArgs(opts, PAGE_PARTS);
  const { session, part, attempt, runDir, out } = opts;
  const dev = opts.dev ?? null;
  const sealedPart = part === SEALED_PART;
  const plans = cellsOf(opts, part).map((c) => planOf(c, session, dev));
  const rec = partRecord({ part, session, attempt, program: 'timing/page.mjs', plans });
  rec.regime.server_cpus = '0,1';
  st.rec = rec;
  const writer = openLines({ session, part, attempt, runDir, out });
  st.writer = writer;
  const tieOf = tieFor({ session, runDir, dev });
  const routes = opts.routes ?? routesOf(opts.lists ?? join(paths.repo(), 'conformance/omega/gw_infer1_runs/lists'));

  const sp = serverPaths(runDir, part, attempt);
  st.srv = await driver.startServer({ routes, ...sp });
  st.sess = await driver.launch({ mode: 'persistent', profileDir: join(paths.at(runDir).root(), 'profiles', `${part}.a${attempt}`) });
  const url = `${st.srv.url}/page/host.html?s=${session}&p=${part}`;
  rec.regime.chromium = st.sess.browser.version();

  const write = async (p, plan, insts, seq, rp, placement_ok) => {
    const r = insts.get(p.inst);
    const t = tie.check(await tieOf(r.row, p.variant, seq), { written: p.written, sha256: p.sha256 });
    const { raw, side } = linesOf(p, { session, cell: plan.cell.name, row: r.row, seq, tie: t, host: 'chromium',
      processor: rp.processor, processor_source: 'renderer-at-block-start', placement_ok, info: r.info });
    writer.write(raw, side);
    if (plan.cell.sealed) {
      st.sealedLines.set(plan.cell.name, (st.sealedLines.get(plan.cell.name) ?? 0) + 1);
      if (!t.digest_ok) st.sealedBad += 1;
    }
  };
  // README 6.2, 7.7: the renderer's processor and the placement check at each block start; a process found off 2,3
  // is set again by check and the block's side lines carry placement_ok false.
  const blockStart = async (cell, block) => {
    const ch = await driver.check(st.sess);
    const rp = await driver.rendererProcessor(st.sess);
    if (!ch.ok) rec.regime.placement.push({ cell, block, ok: false, rows: ch.rows.filter((x) => !x.ok).map(({ pid, type, allowed, after }) => ({ pid, type, allowed, after })) });
    return { rp, ok: ch.ok };
  };

  // Phase W (README 7.2): every instance of every cell in table order, one page a cell; then every warm-up.
  const tabs = [];
  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i];
    const tab = await openTab(st.sess, i === 0, url);
    if (i === 0) {
      const cfg = ok(await driver.call(tab, { op: 'config' }), 'config');
      rec.regime.crossOriginIsolated = cfg.crossOriginIsolated;
      rec.regime.tick_ms = cfg.tick_ms;
    }
    const insts = new Map();
    for (const r of plan.insts) {
      const ld = ok(await driver.call(tab, loadCmd(r, r.inst, plan.seqNames)), `load ${plan.cell.name} ${r.inst}`);
      insts.set(r.inst, { row: r, info: infoOf(ld.info) });
      rec.arms.push({ cell: plan.cell.name, inst: r.inst, arm_id: r.arm, info: infoOf(ld.info) });
    }
    rec.cells[i].loaded = true;
    tabs.push({ tab, insts });
  }
  const medians = [];
  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i];
    const { tab, insts } = tabs[i];
    const bs = await blockStart(plan.cell.name, 0);
    const w = ok(await driver.call(tab, { op: 'warmup', cell: plan.cell.name, insts: plan.insts.map((r) => r.inst),
      seq: plan.warmSeq, n: 3 }), `warmup ${plan.cell.name}`);
    for (const p of w.passes) await write(p, plan, insts, plan.warmSeq, bs.rp, bs.ok);
    for (const r of plan.insts) {
      medians.push({ cell: plan.cell.name, sealed: plan.cell.sealed, inst: r.inst, n: nTimed(plan, r.inst),
        ms: median(w.passes.filter((p) => p.inst === r.inst).map((p) => p.ms)) });
    }
  }
  // README 7.8: the unsealed instances' warm-up medians, then the bound; in part B the estimate and every sealed
  // median only under $RUN/sealed/hour/B.json.
  const open = medians.filter((m) => !m.sealed);
  for (const m of open) console.log(warmLine(m));
  const hour = hourOf(medians);
  rec.warmup_medians = open.map(({ cell, inst, ms }) => ({ cell, inst, ms }));
  if (sealedPart) {
    const hf = join(paths.at(runDir).sealed(), 'hour', `${part}.json`);
    mkdirSync(dirname(hf), { recursive: true });
    writeFileSync(hf, JSON.stringify({ part, session, attempt, estimate_s: hour.estimate_s, verdict: hour.verdict,
      warmup_medians: medians.map(({ cell, inst, ms }) => ({ cell, inst, ms })) }, null, 1) + '\n');
    rec.hour = { estimate_s: null, verdict: hour.verdict };
  } else {
    rec.hour = hour;
  }
  console.log(hourLine(part, hour, sealedPart));
  if (hour.verdict !== 'within the bound') {
    rec.status = 'stopped-hour';
    for (const c of rec.cells) Object.assign(c, { status: 'unread', reason: 'stopped by the hour bound' });
    return 4;
  }

  // Phase R (README 7.2): each cell's blocks, cell after cell, on its page.
  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i];
    const { tab, insts } = tabs[i];
    for (const b of plan.blocks) {
      const bs = await blockStart(plan.cell.name, b.block);
      const r = ok(await driver.call(tab, { op: 'block', cell: plan.cell.name, pair: b.pair, block: b.block, round: b.round,
        order: b.order, labels: b.labels, variants: b.variants, seq: b.seq }), `block ${plan.cell.name} ${b.block}`);
      for (const p of r.passes) await write(p, plan, insts, b.seq, bs.rp, bs.ok);
    }
    for (const r of plan.insts) ok(await driver.call(tab, { op: 'dispose', inst: r.inst }), `dispose ${r.inst}`);
    Object.assign(rec.cells[i], { status: 'read', reason: null });
  }
  // README 8: of the sealed cells, each one's count of lines and the digest tie over them, EXACT or a count.
  if (sealedPart) {
    for (const plan of plans.filter((p) => p.cell.sealed)) console.log(`written: ${plan.cell.name} ${st.sealedLines.get(plan.cell.name) ?? 0} lines`);
    console.log(`digest tie (sealed lines): ${st.sealedBad === 0 ? 'EXACT' : `${st.sealedBad} lines with digest_ok false`}`);
  }
  rec.status = 'complete';
  return 0;
}

// probeRegime({session, attempt, runDir, out, server}) -> {crossOriginIsolated, tick_ms} (README 9.14, plant P10c):
// the copy of the server at `server` (made by lib/plant.mjs, the COEP line edited), its store
// $RUN/plants/P10c/store.a<k> and its logs $RUN/page/GC.a<k>.P10c.{fetch,put}.jsonl (README 6.1); one browser, the
// probe page (`&probe=regime`), `config`; the result also written to $RUN/plants/P10c/probe.a<k>.json.
export async function probeRegime({ session, attempt, runDir, server }) {
  paths.S();
  if (![1, 2, 3].includes(session) || !Number.isInteger(attempt) || attempt < 1) throw new Error('page: probe session and attempt');
  if (typeof server !== 'string' || !existsSync(server)) throw new Error('page: the probe names no server copy');
  const root = paths.at(runDir).root();
  const srv = await driver.startServer({ routes: {}, serverFile: server, store: join(root, 'plants', 'P10c', `store.a${attempt}`),
    log: join(root, 'page', `GC.a${attempt}.P10c.fetch.jsonl`), putlog: join(root, 'page', `GC.a${attempt}.P10c.put.jsonl`) });
  let sess = null;
  let cfg;
  try {
    sess = await driver.launch({ mode: 'persistent', profileDir: join(root, 'profiles', `GC.a${attempt}.P10c`) });
    await driver.open(sess, `${srv.url}/page/host.html?s=${session}&p=GC&probe=regime`);
    cfg = ok(await driver.call(sess, { op: 'config' }), 'probe config');
  } finally {
    if (sess) await driver.close(sess);
    await srv.stop();
  }
  const r = { crossOriginIsolated: cfg.crossOriginIsolated, tick_ms: cfg.tick_ms };
  const f = join(root, 'plants', 'P10c', `probe.a${attempt}.json`);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify({ session, attempt, ...r }, null, 1) + '\n');
  return r;
}

// parseArgs(argv) -> opts for main, with the staked runDir run(session) and the part's cells (README 11.1).
export function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--probe-regime') { o.probeRegime = true; continue; }
    const m = /^--(session|part|attempt|out|server)$/.exec(a);
    if (!m || i + 1 >= argv.length) throw new Error(`usage: node timing/page.mjs --session <n> --part <P> --attempt <k> --out $R | --probe-regime --server <file> --session <n> --attempt <k> --out $R (at ${a})`);
    o[m[1]] = argv[++i];
  }
  const session = Number(o.session);
  const base = { session, attempt: Number(o.attempt), out: o.out, runDir: paths.run(session) };
  if (o.out == null) throw new Error('timing/page.mjs: --out is required');
  if (o.probeRegime) {
    if (o.server == null) throw new Error('timing/page.mjs: --probe-regime takes --server');
    return { ...base, probeRegime: true, server: resolve(o.server) };
  }
  if (o.part == null) throw new Error('timing/page.mjs: --part is required');
  return { ...base, part: o.part, cells: names.part(o.part).cells };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let code;
  try { code = await main(parseArgs(process.argv.slice(2))); } catch (e) { console.error(e.message); code = 2; }
  process.exitCode = code;
}
