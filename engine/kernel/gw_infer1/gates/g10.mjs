// gates/g10.mjs: G10 timing, G10a per session and GATE group, G10b over the three sessions (README 9.14, 8, 2.7;
// stake section 8, G10; section 7, "Groups, bands and separated", "Void, and its scope", "The seal").
//
//   node gates/g10.mjs a --session <n> --part G|GC --attempt <k> --out $R
//   node gates/g10.mjs b --out conformance/omega/gw_infer1_runs                       (in `final`)
//
// G10a reads the part's raw and side lines: L_G, the largest |ln n| over the session's 8 null ratios; per core
// ln r_P2-doubled > L_G and ln r_P14 > L_G with the plant slower; every timed pass's digest; the regime rows. Its
// plants: P2-doubled and P14 by those rows, P10b's sector and ln r printed beside (no rule convicts it), P10c (GC)
// by the probe of a server copy without the COEP header, convicted when its regime row is red.
// G10b runs both comparers on every group twice (all cells, cells read), checks every timed pass's digest, P2-doubled
// and P14 separated on every core in all three sessions, and the median over 12 draws of |ln r_P2-doubled - ln 2|
// against L; of each sealed group it prints and writes two counts and nothing else.

import { spawnSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CELLS, GROUPS, cell as cellOf } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { gate } from '../lib/gate.mjs';
import * as plant from '../lib/plant.mjs';
import { partState, readCells } from '../lib/readcells.mjs';
import { parseTimingText, timingGroups } from '../cmp.mjs';
import { schedule, variantSteps } from '../timing/core.mjs';
import { median, cpuSet, TIMED_CPUS } from '../timing/node.mjs';
import { probeRegime } from '../timing/page.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
// Stake section 8, G10, "Nonzero in": P2-doubled doubles every step (256 more), P14 adds 102, P10b adds 8.
export const STAKE_EXTRA = Object.freeze({ 'P2-doubled': 256, P14: 102, P10b: 8 });
// Stake section 8, G10a: the isolated tick bound, 0.005 ms.
export const TICK_MS = 0.005;
// Stake section 8, G10b: M = 24 a GATE group (4 cores x 2 nulls x 3 sessions); 12 draws of P2-doubled.
export const GATE_M = 24;
export const GATE_DRAWS = 12;
// README 9.14: the one line of page/server.mjs the P10c copy edits.
export const P10C_FIND = "res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp'); // PLANT-P10c";
const LN2 = Math.log(2);
const SESSIONS = [1, 2, 3];
const GATE_GROUP = { G: 'GATE/Node', GC: 'GATE/Chromium' };

const fmt = (x) => (x == null ? 'null' : x.toFixed(4));
const groupDir = (name) => name.replaceAll('/', '_');

// A reading error names the file it was reading (README 8, "Errors": its class and file are what is printed).
function withFile(file, fn) {
  try { return fn(); } catch (e) { e.file = file; throw e; }
}
const readRaw = (file) => withFile(file, () => parseTimingText(readFileSync(file, 'utf8'), file));
const readJsonl = (file) => withFile(file, () => readFileSync(file, 'utf8').split('\n').filter((l) => l.trim() !== '').map((l) => JSON.parse(l)));
const readJson = (file) => withFile(file, () => JSON.parse(readFileSync(file, 'utf8')));

// lnr(cellOut, pair, session) -> the comparer's ln r of that pair and session, null when void, absent or missing.
export function lnr(cellOut, pair, session) {
  const p = cellOut?.pairs.find((x) => x.pair === pair);
  const s = p?.sessions.find((x) => x.session === session);
  return s == null || s.void || s.absent ? null : s.ln_r;
}

// ===== G10a =====

// gateA(opts) -> exit code (README 9.14). opts: {session, part: 'G' | 'GC', attempt, runDir, out}.
export async function gateA(opts) {
  const { session, part, attempt, runDir, out } = opts;
  const g = gate({ name: 'G10a', session, part, out, exit: false });
  try {
    paths.S();
    if (!(part in GATE_GROUP)) throw new Error(`G10a: part ${part} is not G or GC`);
    const group = GROUPS.find((x) => x.name === GATE_GROUP[part]);

    // README 9.14: each plant's sector, checked against variantSteps, before any plant pass is read.
    for (const p of ['P2-doubled', 'P14', 'P10b']) {
      const n = variantSteps(p) - variantSteps('pass');
      if (n !== STAKE_EXTRA[p]) throw new Error(`G10a: variantSteps gives ${p} ${n} extra steps, the stake ${STAKE_EXTRA[p]}`);
      if (p === 'P10b') g.note(`G10 plant P10b sector: extra steps a pass: ${n}`);
      else g.sector(p, 'extra steps a pass', n);
    }
    // P10c's count is the copy's construction, read from no log (README 9.14).
    if (part === 'GC') g.sector('P10c', 'every page response: headers omitted', 1);

    const where = paths.at(runDir, out);
    const rawFile = where.timingFile(part, attempt, 'raw', false);
    const sideFile = where.timingFile(part, attempt, 'side', false);
    const raw = readRaw(rawFile);
    const side = readJsonl(sideFile);
    const res = timingGroups(raw.filter((l) => l.session === session), [{ name: group.name, cells: group.cells }]).groups[0];
    const L = res.L;

    // The nulls, every one printed (README 9.14), and L_G over the 8.
    for (const c of res.cells) {
      for (const pair of ['nullA', 'nullB']) g.note(`G10 null ${c.cell} ${pair}: ln n ${fmt(lnr(c, pair, session))}`);
    }
    g.row('nulls', res.M === 8, `null ratios read: ${res.M} of 8; L_G ${fmt(L)}`);

    // P2-doubled and P14: on every core ln r_P > L_G with the plant slower (r_P = med(P) / med(A), so ln r_P > 0).
    for (const p of ['P2-doubled', 'P14']) {
      let all = true;
      for (const c of res.cells) {
        const x = lnr(c, `plant:${p}`, session);
        const okRow = L != null && x != null && x > L;
        all = all && okRow;
        g.row(`${p} ${c.cell}`, okRow, `${c.cell} ${p}: ln r ${fmt(x)} > L_G ${fmt(L)}, plant slower`);
      }
      g.plant(p, all && res.cells.length === group.cells.length);
    }
    for (const c of res.cells) g.note(`G10 ${c.cell} P10b: ln r ${fmt(lnr(c, 'plant:P10b', session))}`);

    // Every timed pass's digest and step count (the tie, README 7.6), the side lines keyed as the raw lines.
    const timed = raw.filter((l) => !l.warmup && l.session === session);
    const perCell = schedule({ kind: 'gate', session }).reduce((n, b) => n + b.order.length, 0);
    const bad = timed.filter((l) => l.digest_ok !== true).length;
    g.row('passes', group.cells.every((c) => timed.filter((l) => l.cell === c).length === perCell),
      `timed passes: ${timed.length} of ${perCell * group.cells.length}`);
    g.row('digest', bad === 0, `every timed pass's digest: ${bad === 0 ? 'EXACT' : `${bad} passes with no digest or a wrong one`}`);
    const keyOf = (l) => [l.session, l.cell, l.pair, l.arm, l.block, l.pass].join('|');
    const sideKeys = new Map(side.map((s) => [keyOf(s), s]));
    const unkeyed = raw.filter((r) => { const s = sideKeys.get(keyOf(r)); return !s || s.digest_ok !== r.digest_ok; }).length;
    g.row('side', unkeyed === 0 && side.length === raw.length,
      `side lines keyed as the raw lines: ${unkeyed === 0 && side.length === raw.length ? 'EXACT' : `${unkeyed} raw lines without their side line`}`);

    // Regime rows (stake G10a): placement on both hosts; on GATE/Chromium crossOriginIsolated and the tick.
    const offPlace = side.filter((s) => s.placement_ok !== true).length;
    const offProc = part === 'G' ? side.filter((s) => !cpuSet(TIMED_CPUS).split(',').map(Number).includes(s.processor)).length : 0;
    g.row('placement', offPlace === 0 && offProc === 0, `placement: ${offPlace === 0 && offProc === 0 ? 'EXACT'
      : `${offPlace} side lines with placement_ok false, ${offProc} on a processor outside ${TIMED_CPUS}`}`);
    if (part === 'GC') {
      const rec = readJson(paths.partFile(out, part, attempt, 'program'));
      const r = rec.regime ?? {};
      g.row('regime', r.crossOriginIsolated === true && typeof r.tick_ms === 'number' && r.tick_ms <= TICK_MS,
        `regime: crossOriginIsolated ${r.crossOriginIsolated}, tick_ms ${r.tick_ms} <= ${TICK_MS}`);

      // P10c: the copy by lib/plant.mjs's edit of the one marked line, then the probe (README 9.14).
      const dir = await plant.copy({ plant: 'P10c', session, files: ['page/server.mjs'], root: runDir,
        edits: [{ file: 'page/server.mjs', find: P10C_FIND, replace: '// PLANT-P10c' }] });
      const pr = await probeRegime({ session, attempt, runDir, out, server: join(dir, 'page', 'server.mjs') });
      const green = pr.crossOriginIsolated === true && typeof pr.tick_ms === 'number' && pr.tick_ms <= TICK_MS;
      g.plantRow('P10c', 'regime', green, `crossOriginIsolated ${pr.crossOriginIsolated}, tick_ms ${pr.tick_ms} <= ${TICK_MS}`);
      g.plant('P10c', !green);
    }
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

// ===== G10b =====

// diffRows(a, b) -> the count of rows that differ between two comparer outputs of one group: M, L, each cell's
// own_L, and each pair's session entry (README 9.14: voids, medians, ln r, M, L, own bands).
export function diffRows(a, b) {
  const rows = (o) => {
    const m = new Map();
    const gr = o?.groups?.[0];
    if (!gr) return m;
    m.set('M', gr.M);
    m.set('L', gr.L);
    for (const c of gr.cells ?? []) {
      m.set(`${c.cell}|own_L`, c.own_L);
      for (const p of c.pairs ?? []) for (const s of p.sessions ?? []) m.set(`${c.cell}|${p.pair}|${s.session}`, JSON.stringify(s));
    }
    return m;
  };
  const ra = rows(a);
  const rb = rows(b);
  let n = 0;
  for (const k of new Set([...ra.keys(), ...rb.keys()])) if (!ra.has(k) || !rb.has(k) || ra.get(k) !== rb.get(k)) n++;
  return n;
}

// The files a group's comparers read (README 10.3: the raw files of the three sessions' read attempts): each session's
// complete attempt of each part of the group; a sealed group's sealed raw files too.
function groupFiles(group, record, runDirs) {
  const parts = [...new Set(group.cells.map((c) => cellOf(c).part))];
  const files = [];
  for (const n of SESSIONS) {
    for (const part of parts) {
      const k = partState(join(record, `s${n}`), part).attempt;
      if (k == null) continue;
      const open = join(record, `s${n}`, 'timing', `${part}.a${k}.raw.jsonl`);
      if (existsSync(open)) files.push(open);
      if (group.sealed) {
        const s = paths.at(runDirs[n - 1]).timingFile(part, k, 'raw', true);
        if (existsSync(s)) files.push(s);
      }
    }
  }
  return files;
}

// The cells read of a group (README 10.3): lib/readcells.mjs with withSealedCounts false for rules 3 to 8, a sealed
// cell open to a read counted in; a GATE group's cells when its part has a complete attempt in every session.
function cellsRead(group, record, rc) {
  if (Number.isInteger(group.rule)) {
    return rc.get(group.rule).cells.filter((c) => group.cells.includes(c.cell) && c.read !== false).map((c) => c.cell);
  }
  const part = cellOf(group.cells[0]).part;
  return SESSIONS.every((n) => partState(join(record, `s${n}`), part).attempt != null) ? [...group.cells] : [];
}

// runCmp(who, file, args) -> the parsed output. The comparer runs as a child process, its standard output and
// standard error written to files under session 3's sealed/final/cmp/ (README 8); a comparer that fails is an error
// of this program, its class the comparer's name and its file that stderr file.
function runCmp({ who, cls, file, files, group, cells, outJson, logBase, g }) {
  mkdirSync(dirname(outJson), { recursive: true });
  mkdirSync(dirname(logBase), { recursive: true });
  const fo = openSync(`${logBase}.stdout`, 'w');
  const fe = openSync(`${logBase}.stderr`, 'w');
  let r;
  try {
    r = spawnSync(process.execPath, [file, 'timing', ...files, '--group', `${group}=${cells.join(',')}`, '--out', outJson],
      { stdio: ['ignore', fo, fe], env: process.env });
  } finally {
    closeSync(fo);
    closeSync(fe);
  }
  if (r.status !== 0) {
    g.note(`G10 comparer ${cls} on ${group}: exit ${r.status}`);
    const e = new Error(`${who} comparer exited ${r.status}`);
    e.name = cls;
    e.file = `${logBase}.stderr`;
    throw e;
  }
  return readJson(outJson);
}

// gateB(opts) -> exit code (README 9.14). opts: {out (the record directory), runDirs: [run(1), run(2), run(3)],
// cmps: {inst, blind} (the two comparers' files)}.
export async function gateB(opts) {
  const record = paths.record(opts.out);
  const runDirs = opts.runDirs;
  if (!Array.isArray(runDirs) || runDirs.length !== 3) throw new Error('G10b: runDirs names the three sessions\' run directories');
  const finalDir = join(record, 'final');
  const sealedFinal = join(paths.at(runDirs[2]).sealed(), 'final');
  const g = gate({ name: 'G10b', session: null, part: null, out: finalDir, sealed: true, runDir: runDirs[2],
    errorFile: join(sealedFinal, 'errors', 'g10.txt'), exit: false });
  try {
    paths.S();
    const cmps = [{ who: 'inst', cls: 'cmp.mjs', file: opts.cmps.inst }, { who: 'blind', cls: 'blind/cmp.mjs', file: opts.cmps.blind }];
    const rc = new Map([3, 4, 5, 6, 7, 8].map((rule) => [rule, readCells({ record, rule, withSealedCounts: false })]));
    const sealedCounts = [];
    const sealedVoid = {};
    for (const group of GROUPS) {
      const files = groupFiles(group, record, runDirs);
      const isGate = group.rule === 'G10';
      const say = (id, okRow, what) => {
        if (group.sealed) {
          g.quiet(true);
          g.row(id, okRow, what);
          g.quiet(false);
          g.note(`G10b sealed group ${group.name}: ${what}`);
        } else {
          g.row(id, okRow, what);
        }
      };
      if (files.length === 0) {
        if (isGate) g.row(`files ${group.name}`, false, `${group.name}: no raw file of a complete attempt`);
        else g.note(group.sealed ? `G10b sealed group ${group.name}: no raw file` : `G10 ${group.name}: no raw file of a complete attempt`);
        if (group.sealed) { sealedCounts.push({ group: group.name, ...openVoid(group, rc, null) }); }
        continue;
      }

      // Every timed pass's digest of the group (README 9.14; sealed groups: EXACT or a count).
      const lines = files.flatMap(readRaw).filter((l) => group.cells.includes(l.cell) && !l.warmup);
      const bad = lines.filter((l) => l.digest_ok !== true).length;
      const dWhat = `digest tie: ${bad === 0 ? 'EXACT' : `${bad} passes with no digest or a wrong one`}`;
      if (isGate) g.row(`digest ${group.name}`, bad === 0, `${group.name} every timed pass's ${dWhat}`);
      else if (group.sealed) g.note(`G10b sealed group ${group.name}: ${dWhat}`);
      else g.note(`G10 ${group.name} ${dWhat}`);

      // Both comparers, twice: over all cells and over the cells read (README 9.14, 10.3).
      const outs = {};
      for (const [run, cells] of [['all', group.cells], ['read', cellsRead(group, record, rc)]]) {
        const base = `${groupDir(group.name)}${run === 'all' ? '.all' : ''}`;
        const res = {};
        for (const c of cmps) {
          const outJson = group.sealed ? join(sealedFinal, 'cmp', `${base}.${c.who}.json`) : join(finalDir, 'cmp', `${base}.${c.who}.json`);
          res[c.who] = runCmp({ ...c, files, group: group.name, cells, outJson, logBase: join(sealedFinal, 'cmp', `${base}.${c.who}`), g });
        }
        const n = diffRows(res.inst, res.blind);
        say(`cmp ${run} ${group.name}`, n === 0, `comparers, ${run === 'all' ? 'all cells' : 'cells read'}: ${n === 0 ? 'EXACT' : `${n} rows differ`}`);
        outs[run] = res.inst;
      }

      if (isGate) gatePlants(g, group, outs.all.groups[0]);
      if (group.sealed) {
        const ov = openVoid(group, rc, outs.read.groups[0]);
        sealedCounts.push({ group: group.name, open: ov.open, void: ov.void });
        sealedVoid[group.name] = ov.voidCells;
      }
    }
    // README 9.14, 14 item 22: two counts a sealed group, committed; which cell is void only under sealed/final/.
    for (const s of sealedCounts) g.note(`G10b sealed group ${s.group}: open ${s.open}, void ${s.void}`);
    mkdirSync(finalDir, { recursive: true });
    writeFileSync(join(finalDir, 'g10b.sealed.json'), JSON.stringify(sealedCounts.map(({ group, open, void: v }) => ({ group, open, void: v }))) + '\n');
    mkdirSync(join(sealedFinal, 'g10b'), { recursive: true });
    writeFileSync(join(sealedFinal, 'g10b', 'void.json'), JSON.stringify(sealedVoid, null, 1) + '\n');
    return g.finish();
  } catch (e) {
    return g.error(e);
  }
}

// openVoid(group, rc, out) -> {open, void, voidCells}: `open` the group's sealed cells that no open reason leaves
// unread (readCells with withSealedCounts false: read null); `void` those of them void in some session by the
// comparers' void scope over the cells read (README 9.14). With no comparer output every open cell is void.
function openVoid(group, rc, out) {
  const open = rc.get(group.rule).cells.filter((c) => group.cells.includes(c.cell) && c.sealed && c.read === null).map((c) => c.cell);
  const voidCells = open.filter((name) => {
    const c = out?.cells.find((x) => x.cell === name);
    return c == null || c.pairs.length === 0 || c.pairs.some((p) => p.sessions.some((s) => s.void));
  });
  return { open: open.length, void: voidCells.length, voidCells };
}

// G10b's plant rows of a GATE group (stake G10b): P2-doubled and P14 separated on every core (|ln r| > L in all
// three sessions, plant slower); the median over the 12 draws of |ln r_P2-doubled - ln 2| at or below L; printed per
// core with P14's and P10b's ln r.
function gatePlants(g, group, res) {
  const L = res.L;
  g.row(`M ${group.name}`, res.M === GATE_M, `${group.name}: M ${res.M} of ${GATE_M}, L ${fmt(L)}`);
  const draws = [];
  for (const c of group.cells) {
    const co = res.cells.find((x) => x.cell === c);
    for (const p of ['P2-doubled', 'P14']) {
      const xs = SESSIONS.map((s) => lnr(co, `plant:${p}`, s));
      const sep = L != null && xs.every((x) => x != null && x > L);
      g.row(`${p} ${c}`, sep, `${c} ${p} separated: ln r ${xs.map(fmt).join(', ')} > L ${fmt(L)}, plant slower`);
    }
    const dev = SESSIONS.map((s) => lnr(co, 'plant:P2-doubled', s)).filter((x) => x != null).map((x) => Math.abs(x - LN2));
    draws.push(...dev);
    g.note(`G10 ${c}: median |ln r_P2-doubled - ln 2| ${fmt(dev.length ? median(dev) : null)} (${dev.length} draws); `
      + `P14 ln r ${SESSIONS.map((s) => fmt(lnr(co, 'plant:P14', s))).join(', ')}; P10b ln r ${SESSIONS.map((s) => fmt(lnr(co, 'plant:P10b', s))).join(', ')}`);
  }
  const med = draws.length ? median(draws) : null;
  g.row(`ln2 ${group.name}`, draws.length === GATE_DRAWS && L != null && med <= L,
    `${group.name}: median over ${draws.length} draws of |ln r_P2-doubled - ln 2| ${fmt(med)} <= L ${fmt(L)}`);
}

// ===== the program =====

// main(opts) -> exit code. opts.command 'a' (gateA's opts) or 'b' (gateB's opts).
export async function main(opts) {
  if (opts?.command === 'a') return gateA(opts);
  if (opts?.command === 'b') return gateB(opts);
  console.error('usage: node gates/g10.mjs a --session <n> --part G|GC --attempt <k> --out $R | b --out <record>');
  return 2;
}

// parseArgs(argv) -> opts with the staked run directories (README 11.1) and the two comparers' files: the
// instrument's cmp.mjs and the blind one, conformance/omega/gw_infer1_blind/cmp.mjs (README 2.4).
export function parseArgs(argv) {
  const command = argv[0];
  const o = {};
  for (let i = 1; i < argv.length; i++) {
    const m = /^--(session|part|attempt|out)$/.exec(argv[i]);
    if (!m || i + 1 >= argv.length) throw new Error(`usage: node gates/g10.mjs a|b ... (at ${argv[i]})`);
    o[m[1]] = argv[++i];
  }
  if (o.out == null) throw new Error('gates/g10.mjs: --out is required');
  if (command === 'a') {
    const session = Number(o.session);
    return { command, session, part: o.part, attempt: Number(o.attempt), out: o.out, runDir: paths.run(session) };
  }
  if (command === 'b') {
    return { command, out: o.out, runDirs: SESSIONS.map((n) => paths.run(n)),
      cmps: { inst: join(HERE, '..', 'cmp.mjs'), blind: join(paths.repo(), 'conformance/omega/gw_infer1_blind/cmp.mjs') } };
  }
  throw new Error('usage: node gates/g10.mjs a|b ...');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let code;
  try { code = await main(parseArgs(process.argv.slice(2))); } catch (e) { console.error(e.message); code = 2; }
  process.exitCode = code;
}
