// test/lib.mjs: the development test of the shared libraries (README section 12, "Development tests"; section 1,
// test/lib.mjs): lib/names.mjs, lib/sha.mjs, lib/paths.mjs, lib/guard.mjs, lib/gate.mjs, lib/plant.mjs,
// lib/procfs.mjs. No engine runs here (stake section 18 item 2; Amendment 1, item 5): the pinned core files are read
// as bytes, the guard is called and refuses or allows, and nothing it allows is started. No time is taken.
// Output: one line per check, `ok ...` or `FAIL ...`, then `lib: <n> ok, <m> FAIL`; exit 0 only when m is 0.
// Everything it writes lies under $S/dev/lib/; its DEV_SEEN file $S/dev/seen/lib.tsv is truncated at the start and
// holds no row (this test prints no figure of an engine and no staked quantity: README 11, Amendment 1 item 5 point 5).

import { createHash } from 'node:crypto';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpus } from 'node:os';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as names from '../lib/names.mjs';
import { sha256hex } from '../lib/sha.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed, state, timedRecord } from '../lib/guard.mjs';
import { copy, copyFile, flipBit } from '../lib/plant.mjs';
import * as procfs from '../lib/procfs.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const LIB = join(HERE, '..', 'lib');
const WT = paths.repo();
const SCR = paths.S();
const DEV = join(SCR, 'dev', 'lib');
const SEEN = join(SCR, 'dev', 'seen', 'lib.tsv');

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const throws = (fn, re = null) => {
  try { fn(); return false; } catch (e) { return re == null || re.test(e.message); }
};
const throwsAsync = async (fn, re = null) => {
  try { await fn(); return false; } catch (e) { return re == null || re.test(e.message); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const eqJ = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Development output (README 11): $S/dev/lib/ made afresh; the DEV_SEEN file truncated at the start.
if (!DEV.endsWith(join('dev', 'lib'))) throw new Error('test: the development directory is not $S/dev/lib');
rmSync(DEV, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

// ---------------------------------------------------------------------------------------------------------------
// lib/names.mjs: counts, fields, cross-references (README 2.1 to 2.7, stake sections 4 to 7)
// ---------------------------------------------------------------------------------------------------------------
{
  const { CORES, SEQS, PRODUCERS, EQ_ORDER, EQ_ORDER_PAGE, ENGINE_KEYS, ARMS, COLD_ARMS, CELLS, GROUPS, PARTS,
    GATE_CORES_G7, GRAPH_CORES, DENSE_CORES, SHEET_MAP } = names;
  const fields = (t, f) => t.every((r) => eqJ(Object.keys(r), f));
  check('names: CORES has 27 rows, rows 1 to 27 in order', CORES.length === 27 && CORES.every((c, i) => c.row === i + 1));
  check('names: CORES fields', fields(CORES, ['name', 'sheet', 'family', 'q', 'atoms', 'floats', 'bytes', 'gated', 'pinned', 'rule', 'row']));
  const readmeFloats = [1098624, 1209216, 1430400, 1158912, 992652, 994944, 1283712, 997320, 1025412, 1178124, 1191180,
    1266816, 1422732, 1430400, 1209216, 1209216, 1209216, 1098624, 1209216, 1430400, 1158912, 1098624, 1209216, 1430400,
    1098624, 1209216, 1430400];
  check('names: floats equal README 2.1 on all 27 rows', eqJ(CORES.map((c) => c.floats), readmeFloats));
  check('names: floats = 988,032 + 4,608 q + 12 atoms q; bytes = 4 floats',
    CORES.every((c) => c.floats === 988032 + 4608 * c.q + 12 * c.atoms * c.q && c.bytes === 4 * c.floats));
  check('names: pinned S16 S32 S64 S32P', eqJ(CORES.filter((c) => c.pinned).map((c) => c.name), ['S16', 'S32', 'S64', 'S32P']));
  check('names: ungated rows 18 to 21 and 25 to 27', eqJ(CORES.filter((c) => !c.gated).map((c) => c.row), [18, 19, 20, 21, 25, 26, 27]));
  // stake section 4: the sweep's (q, atoms), the families and their counts
  const sweep = CORES.filter((c) => c.family === 'sweep').map((c) => `${c.q},${c.atoms}`);
  check('names: sweep (q, atoms) as stake section 4',
    eqJ(sweep, ['1,1', '1,192', '64,1', '2,3', '7,61', '31,127', '33,129', '48,100', '63,191', '64,192']) &&
    CORES.filter((c) => c.family === 'sweep').every((c) => c.name === `GI_${c.q}_${c.atoms}` && c.sheet === `B_${c.q}_${c.atoms}`));
  const fam = {};
  for (const c of CORES) fam[c.family] = (fam[c.family] ?? 0) + 1;
  check('names: family counts (pinned 4, sweep 10, hot, cold, zeros 1 each, ungated 4, skeleton 3, skeleton ungated 3)',
    eqJ(fam, { pinned: 4, sweep: 10, hot: 1, cold: 1, zeros: 1, ungated: 4, skeleton: 3, 'skeleton, ungated': 3 }));
  check('names: HOT, COLD, ZEROS at (32, 192)', ['HOT', 'COLD', 'ZEROS'].every((n) => names.core(n).q === 32 && names.core(n).atoms === 192));
  check('names: each ungated core has the shape of its gated twin',
    [['S16Z', 'S16'], ['S32Z', 'S32'], ['S64Z', 'S64'], ['S32PZ', 'S32P'], ['V6Q16Z', 'V6Q16'], ['V6Q32Z', 'V6Q32'], ['V6Q64Z', 'V6Q64']]
      .every(([u, g]) => names.core(u).q === names.core(g).q && names.core(u).atoms === names.core(g).atoms));

  check('names: SEQS has 7 rows with fields', SEQS.length === 7 && fields(SEQS, ['name', 'sheet', 'steps', 'reset', 'rule']));
  check('names: steps and resets (T4 200 with 100, T7 256 with 173, the rest 256)',
    eqJ(SEQS.map((s) => [s.name, s.sheet, s.steps, s.reset]),
      [['T1', 'S1', 256, null], ['T2', 'S2', 256, null], ['T3', 'S3', 256, null], ['T4', 'S4', 200, 100],
        ['T5', 'S5', 256, null], ['T6', 'S6', 256, null], ['T7', 'S7', 256, 173]]));

  check('names: PRODUCERS has 9 rows with fields', PRODUCERS.length === 9 &&
    fields(PRODUCERS, ['id', 'dir', 'klass', 'host', 'engineKey', 'hasReset', 'refusalBy']));
  check('names: producer dirs are ids with / written _', PRODUCERS.every((p) => p.dir === p.id.replaceAll('/', '_')));
  check('names: R-N alone has no reset', eqJ(PRODUCERS.filter((p) => !p.hasReset).map((p) => p.id), ['R-N']));
  check('names: refusal reading per producer (README 2.3)', eqJ(Object.fromEntries(PRODUCERS.map((p) => [p.id, p.refusalBy])),
    { 'K-S': 'why', 'K-J': 'why', 'H-R': 'why', 'R-N': 'nonfinite', 'R-W': 'nonfinite', 'B-JS': 'record', 'K-S/C': 'why',
      'K-J/C': 'why', 'R-W/C': 'nonfinite' }));
  check('names: every producer engine key is in ENGINE_KEYS', PRODUCERS.every((p) => ENGINE_KEYS.some((k) => k.key === p.engineKey)));
  check('names: EQ_ORDER sessions 1 and 3, session 2 reversed',
    eqJ(EQ_ORDER[1], ['K-S', 'K-J', 'H-R', 'R-N', 'R-W']) && eqJ(EQ_ORDER[3], EQ_ORDER[1]) && eqJ(EQ_ORDER[2], [...EQ_ORDER[1]].reverse()));
  check('names: EQ_ORDER_PAGE sessions 1 and 3, session 2 reversed',
    eqJ(EQ_ORDER_PAGE[1], ['K-S/C', 'K-J/C', 'R-W/C']) && eqJ(EQ_ORDER_PAGE[3], EQ_ORDER_PAGE[1]) &&
    eqJ(EQ_ORDER_PAGE[2], ['R-W/C', 'K-J/C', 'K-S/C']));
  check('names: every EQ_ORDER id is a producer', [...Object.values(EQ_ORDER), ...Object.values(EQ_ORDER_PAGE)].flat()
    .every((id) => PRODUCERS.some((p) => p.id === id)));

  check('names: ENGINE_KEYS fields and unique keys', fields(ENGINE_KEYS, ['key', 'file', 'where', 'sha256', 'bytes']) &&
    new Set(ENGINE_KEYS.map((k) => k.key)).size === ENGINE_KEYS.length);
  check('names: ENGINE_KEYS holds 27 cores, 7 sequences, 2 resets, 14 graphs, 4 dense files',
    ENGINE_KEYS.filter((k) => k.key.startsWith('core/')).length === 27 && ENGINE_KEYS.filter((k) => k.key.startsWith('seq/')).length === 7 &&
    ENGINE_KEYS.filter((k) => k.key.startsWith('reset/')).length === 2 && ENGINE_KEYS.filter((k) => k.key.startsWith('graph/')).length === 14 &&
    ENGINE_KEYS.filter((k) => k.key.startsWith('dense/')).length === 4);
  check('names: every ENGINE_KEYS file is repository-relative or $S/', ENGINE_KEYS.every((k) =>
    (k.where === 'scratch') === k.file.startsWith('$S/') && !k.file.startsWith('/')));
  check('names: every ENGINE_KEYS sha256 is null or 64 hex', ENGINE_KEYS.every((k) => k.sha256 === null || /^[0-9a-f]{64}$/.test(k.sha256)));
  const repoKeys = ENGINE_KEYS.filter((k) => k.where === 'repo');
  check('names: the repository modules equal their staked sha256 and bytes', repoKeys.length === 2 && repoKeys.every((k) => {
    const b = readFileSync(join(WT, k.file));
    return sha(b) === k.sha256 && b.length === k.bytes;
  }));
  const ratchet = ENGINE_KEYS.filter((k) => k.key === 'trace' || k.key === 'trace_engine.wasm');
  // The lane's step-2 record (engine/kernel/gate_gw/logs/step2.out) holds RATCHET's two digests in full; the stake
  // section 3 abbreviates the module's as 8ef7581e...0e4f, the record's last four digits are 5e4f.
  const step2 = readFileSync(join(WT, 'engine/kernel/gate_gw/logs/step2.out'), 'utf8');
  check("names: RATCHET's two digests equal the lane's step-2 record, with the stake's first eight digits",
    step2.includes(`R-N binary sha256 ${ratchet[0].sha256}; R-W module sha256 ${ratchet[1].sha256}`) &&
    ratchet[0].sha256.startsWith('91bb0658') && ratchet[0].sha256.endsWith('9374') && ratchet[1].sha256.startsWith('8ef7581e') &&
    ratchet[0].bytes === 518736 && ratchet[1].bytes === 43659);

  check('names: ARMS has the seven arms of README 2.5 with fields', eqJ(ARMS.map((a) => a.id), ['K-S', 'R-W', 'K-S/C', 'R-W/C', 'KS', 'ORT', 'RT']) &&
    fields(ARMS, ['id', 'adapter', 'host', 'regimes', 'klass']));
  check('names: tolerance arms KS, ORT, RT', eqJ(ARMS.filter((a) => a.klass === 'tol').map((a) => a.id), ['KS', 'ORT', 'RT']));

  // COLD_ARMS: README 9.13 row (i), as the brief lists them
  const coldWant = [
    ['K-S/C', 'K-S_C', ['gw.wasm', 'core/S32Z']],
    ['R-W/C', 'R-W_C', ['trace_engine.wasm', 'core/S32Z']],
    ['KS', 'KS', ['ks/engine.js', 'ks/engine.wasm', 'dense/S32Z']],
    ['ORT', 'ORT', ['ort/ort.wasm.min.mjs', 'ort/ort-wasm-simd-threaded.mjs', 'ort/ort-wasm-simd-threaded.wasm', 'graph/S32Z.batch']],
    ['RT', 'RT', ['rt/rten.js', 'rt/rten_bg.wasm', 'graph/S32Z.batch']],
  ];
  check('names: COLD_ARMS five arms, dirs and files as README 9.13 row (i)',
    eqJ(COLD_ARMS.map((a) => [a.id, a.dir, a.files]), coldWant) && fields(COLD_ARMS, ['id', 'dir', 'files']));
  check('names: every COLD_ARMS file is an engine key', COLD_ARMS.every((a) => a.files.every((f) => ENGINE_KEYS.some((k) => k.key === f))));
  check('names: every COLD_ARMS arm is the B arm of a COLDSTART cell or its A arm',
    COLD_ARMS.every((a) => CELLS.some((c) => c.kind === 'cold' && (c.a.arm === a.id || c.b.arm === a.id))));

  check('names: 60 cells, unique names', CELLS.length === 60 && new Set(CELLS.map((c) => c.name)).size === 60);
  check('names: CELLS fields', fields(CELLS, ['name', 'group', 'part', 'rule', 'a', 'b', 'sealed', 'kind']));
  check('names: no cell name holds a comma or an equals sign', CELLS.every((c) => !/[,=]/.test(c.name)));
  const armIds = new Set(ARMS.map((a) => a.id));
  const coreNames = new Set(CORES.map((c) => c.name));
  const ok1 = (x) => x && armIds.has(x.arm) && coreNames.has(x.core) &&
    (x.regime === 'cold' || names.ARMS.find((a) => a.id === x.arm).regimes.includes(x.regime));
  check("names: every cell's arms, cores and regimes exist", CELLS.every((c) => ok1(c.a) && (c.b === null ? c.kind === 'gate' : ok1(c.b))));
  check("names: every cell's group and part exist", CELLS.every((c) => GROUPS.some((g) => g.name === c.group) && PARTS.some((p) => p.name === c.part)));
  check("names: arm A is the kernel's arm in rules 3 to 7 (stake section 3, Arm A)",
    CELLS.filter((c) => [3, 4, 5, 6, 7].includes(c.rule)).every((c) => c.a.arm === 'K-S' || c.a.arm === 'K-S/C'));
  check('names: rule 8 is the same arm on S32 against the value core', CELLS.filter((c) => c.rule === 8).every((c) =>
    c.a.arm === c.b.arm && c.a.core === 'S32' && ['COLD', 'ZEROS', 'V6Q32'].includes(c.b.core)));
  check('names: sealed cells are KS/* and COLDSTART/KS, COLDSTART/RW (README 8)',
    eqJ(CELLS.filter((c) => c.sealed).map((c) => c.name), ['KS/S16Z', 'KS/S32Z', 'KS/S64Z', 'KS/S32PZ', 'COLDSTART/KS', 'COLDSTART/RW']));
  check('names: cold cells on S32Z with the cold regime', CELLS.filter((c) => c.kind === 'cold').length === 4 &&
    CELLS.filter((c) => c.kind === 'cold').every((c) => c.a.core === 'S32Z' && c.b.core === 'S32Z' && c.a.regime === 'cold' && c.b.regime === 'cold'));
  check('names: GATE cells hold no B arm and rule G10', CELLS.filter((c) => c.kind === 'gate').length === 8 &&
    CELLS.filter((c) => c.kind === 'gate').every((c) => c.b === null && c.rule === 'G10'));

  const groupCells = Object.fromEntries(GROUPS.map((g) => [g.name, g.cells.length]));
  check('names: groups and their cell counts (stake section 7)', eqJ(groupCells, {
    'TRACE/Node': 7, 'TRACE/Chromium': 7, KS: 4, 'ORT/score': 6, 'ORT/step': 6, 'RT/score': 6, 'RT/step': 6, COLD: 4,
    VALUES: 6, 'GATE/Node': 4, 'GATE/Chromium': 4 }));
  check('names: GROUPS fields', fields(GROUPS, ['name', 'rule', 'host', 'cells', 'sealed']));
  check('names: every cell in exactly one group, its own', CELLS.every((c) => GROUPS.filter((g) => g.cells.includes(c.name)).length === 1 &&
    GROUPS.find((g) => g.cells.includes(c.name)).name === c.group));
  check('names: groups sealed: KS and COLD only', eqJ(GROUPS.filter((g) => g.sealed).map((g) => g.name), ['KS', 'COLD']));
  check('names: group rules and hosts', eqJ(GROUPS.map((g) => [g.name, g.rule, g.host]), [
    ['TRACE/Node', 3, 'node'], ['TRACE/Chromium', 3, 'chromium'], ['KS', 4, 'chromium'], ['ORT/score', 5, 'chromium'],
    ['ORT/step', 5, 'chromium'], ['RT/score', 6, 'chromium'], ['RT/step', 6, 'chromium'], ['COLD', 7, 'chromium'],
    ['VALUES', 8, 'node'], ['GATE/Node', 'G10', 'node'], ['GATE/Chromium', 'G10', 'chromium']]));
  check("names: each group's cells share the group's rule", GROUPS.every((g) => g.cells.every((n) => names.cell(n).rule === g.rule)));

  check('names: PARTS in run order', eqJ(PARTS.map((p) => p.name),
    ['build', 'pre', 'E', 'J1', 'J2', 'J3', 'F1', 'F2', 'G', 'GC', 'A', 'B', 'H', 'C1', 'C2', 'D1', 'D2', 'final']));
  check('names: PARTS fields', fields(PARTS, ['name', 'sessions', 'process', 'cells', 'gates', 'deps']));
  const partCells = Object.fromEntries(PARTS.filter((p) => p.cells.length).map((p) => [p.name, p.cells.length]));
  check("names: every part's cells (A 13, B 11, H 4, C1 C2 D1 D2 6 each, G GC 4 each)",
    eqJ(partCells, { G: 4, GC: 4, A: 13, B: 11, H: 4, C1: 6, C2: 6, D1: 6, D2: 6 }));
  check('names: every cell in the cells of its part', CELLS.every((c) => names.part(c.part).cells.includes(c.name)));
  check("names: every part's dependencies name parts and gates that exist", PARTS.every((p) => p.deps.every((d) =>
    (d.part == null || PARTS.some((q) => q.name === d.part)) && (d.gate == null || PARTS.some((q) => q.gates.includes(d.gate))) &&
    ['session', 's1'].includes(d.scope))));
  check('names: J1 to J3 in session 3 only', ['J1', 'J2', 'J3'].every((j) => eqJ(names.part(j).sessions, [3])));
  check('names: part H runs a browser per trial, G9 inside', names.part('H').process === 'browser-per-trial' && eqJ(names.part('H').gates, ['G9']));

  check('names: GATE_CORES_G7 ten cores that exist', GATE_CORES_G7.length === 10 && GATE_CORES_G7.every((n) => coreNames.has(n)));
  check('names: GRAPH_CORES seven, DENSE_CORES four, all cores', GRAPH_CORES.length === 7 && DENSE_CORES.length === 4 &&
    [...GRAPH_CORES, ...DENSE_CORES].every((n) => coreNames.has(n)) && DENSE_CORES.every((n) => !names.core(n).gated));
  check('names: every graph core of a tolerance cell has a graph (rules 5, 6, 7)', CELLS.filter((c) => c.b && ['ORT', 'RT'].includes(c.b.arm))
    .every((c) => GRAPH_CORES.includes(c.b.core)));
  check('names: every KS cell core has a dense file', CELLS.filter((c) => c.b && c.b.arm === 'KS').every((c) => DENSE_CORES.includes(c.b.core)));
  check('names: SHEET_MAP 27 cores and 7 sequences, each the table sheet name', Object.keys(SHEET_MAP).length === 34 &&
    CORES.every((c) => SHEET_MAP[c.name] === c.sheet) && SEQS.every((s) => SHEET_MAP[s.name] === s.sheet) &&
    new Set(Object.values(SHEET_MAP)).size === 34);

  const frozen = [CORES, SEQS, PRODUCERS, EQ_ORDER, EQ_ORDER[1], ENGINE_KEYS, ARMS, COLD_ARMS, CELLS, GROUPS, PARTS, GATE_CORES_G7,
    GRAPH_CORES, DENSE_CORES, SHEET_MAP, CORES[0], CELLS[0].a, PARTS[2].deps, COLD_ARMS[0].files];
  check('names: every table and element frozen', frozen.every((x) => Object.isFrozen(x)));
  check('names: cell, core, seq, producer, part find and throw on an unknown name',
    names.cell('KS/S32Z').sealed === true && names.core('S32P').atoms === 61 && names.seq('T7').reset === 173 &&
    names.producer('R-W/C').dir === 'R-W_C' && names.part('final').sessions === 'final' &&
    ['cell', 'core', 'seq', 'producer', 'part'].every((f) => throws(() => names[f]('NO-SUCH'))));

  // layout against the lane: lib.rs's `layout` (the referee's, engine/vendor/trace_engine/src/lib.rs) read from its
  // source, and the pinned core files.
  const L32 = names.layout(32, 192);
  check('names: layout has 76 entries with fields k, name, block, rows, cols, offset, n', L32.length === 76 &&
    fields(L32, ['k', 'name', 'block', 'rows', 'cols', 'offset', 'n']) && L32.every((t, i) => t.k === i));
  check('names: layout offsets contiguous and summing to nfloats on all 27 shapes', CORES.every((c) => {
    const L = names.layout(c.q, c.atoms);
    return L.every((t, i) => t.offset === (i === 0 ? 0 : L[i - 1].offset + L[i - 1].n) && t.n === t.rows * t.cols) &&
      L[75].offset + L[75].n === c.floats;
  }));
  check('names: layout and nfloats refuse a shape outside [1, 64] x [1, 192]',
    throws(() => names.layout(0, 192)) && throws(() => names.layout(65, 192)) && throws(() => names.nfloats(32, 193)) && throws(() => names.nfloats(1.5, 3)));
  const librs = readFileSync(join(WT, 'engine/vendor/trace_engine/src/lib.rs'), 'utf8');
  const fn = librs.slice(librs.indexOf('pub fn layout('), librs.indexOf('pub struct Engine'));
  const ents = [...fn.matchAll(/\("(\w+)"(?:\.to_string\(\)|\.into\(\))?,\s*([A-Za-z0-9_ *]+)\)/g)].map((m) => [m[1], m[2]]);
  const evalLen = (expr, q, atoms) => {
    const s = expr.replace(/\bVOC\b/g, '256').replace(/\bCTX\b/g, '256').replace(/\bD\b/g, '192').replace(/\bq\b/g, String(q))
      .replace(/\batoms\b/g, String(atoms));
    if (!/^[\d\s*]+$/.test(s)) throw new Error(`lib.rs layout expression ${expr}`);
    return s.split('*').reduce((a, x) => a * Number(x.trim()), 1);
  };
  const refLayout = (q, atoms) => {
    const out = [];
    const g = ents.slice(0, 4);
    const b = ents.slice(4);
    for (const [n, e] of g) out.push([n, null, evalLen(e, q, atoms)]);
    for (let l = 0; l < 6; l++) for (const [n, e] of b) out.push([n, l, evalLen(e, q, atoms)]);
    let off = 0;
    return out.map(([n, l, len]) => { const r = [n, l, off, len]; off += len; return r; });
  };
  check("names: lib.rs's layout read from its source: 4 tensors then 12 a block", ents.length === 16);
  check("names: layout equals the referee's lib.rs layout (name, block, offset, n) on all 27 shapes", ents.length === 16 &&
    CORES.every((c) => eqJ(names.layout(c.q, c.atoms).map((t) => [t.name, t.block, t.offset, t.n]), refLayout(c.q, c.atoms))));

  // The pinned core files: sizes equal bytes, sha256 equal pinsgw.json, and the drawn value at the first and last
  // entry of every tensor equal DRAW(SEED_GW) at that tensor index (SPEC_GOLDWORM section 9), which places each
  // tensor at its offset. A generator's arithmetic over the bytes; no engine.
  const pins = JSON.parse(readFileSync(join(WT, 'engine/kernel/pinsgw.json'), 'utf8')).cores;
  const laneFile = (c) => join(SCR, 'lane', 'cores', `${c.name}_q${c.q}_a${c.atoms}.f32`);
  const M64 = (1n << 64n) - 1n;
  const mix = (z) => {
    z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64;
    z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64;
    return z ^ (z >> 31n);
  };
  const at = (seed, n) => mix((seed + n * 0x9E3779B97F4A7C15n) & M64);
  const SEED_GW = 0x474F4C44574F524Dn;
  const scale = (name) => (['wte', 'wpe', 'az', 'ay'].includes(name) ? 0.25 : ['qkv', 'proj', 'ut', 'v'].includes(name) ? 0.125
    : ['s', 's2', 'lnf_b', 'ln1_b', 'ln2_b'].includes(name) ? 0.03125 : null);
  const draw = (k, i, name) => {
    const m = Number(at(SEED_GW, (BigInt(k) << 32n) | BigInt(i)) >> 40n);
    const u = Math.fround(m * 2 ** -23) - 1.0;
    const s = scale(name);
    return s == null ? Math.fround(1.0 + u * 0.125) : Math.fround(u * s);
  };
  for (const c of CORES.filter((x) => x.pinned)) {
    const f = laneFile(c);
    const b = readFileSync(f);
    const pin = pins.find((p) => p.core === c.name);
    check(`names: pinned ${c.name}: file bytes ${b.length} equal bytes, sha256 equals pinsgw.json, floats equal`,
      b.length === c.bytes && pin && sha(b) === pin.sha256 && pin.floats === c.floats && pin.q === c.q && pin.atoms === c.atoms);
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const L = names.layout(c.q, c.atoms);
    const bad = L.filter((t) => [0, t.n - 1].some((i) => dv.getFloat32(4 * (t.offset + i), true) !== draw(t.k, i, t.name)));
    check(`names: pinned ${c.name}: every tensor's first and last entry equal DRAW(SEED_GW) at its offset`, bad.length === 0,
      bad.map((t) => t.k).join(','));
  }
}

// ---------------------------------------------------------------------------------------------------------------
// lib/sha.mjs against node:crypto; the universal files import no node: module (README conventions)
// ---------------------------------------------------------------------------------------------------------------
{
  const big = new Uint8Array(1 << 20);
  for (let i = 0; i < big.length; i++) big[i] = (i * 2654435761) >>> 24;
  const view = big.subarray(3, 100003);
  check('sha: empty input', (await sha256hex(new Uint8Array(0))) === sha(Buffer.alloc(0)));
  check('sha: 1 MiB Uint8Array', (await sha256hex(big)) === sha(big));
  check('sha: ArrayBuffer', (await sha256hex(big.buffer)) === sha(big));
  check('sha: a subarray view digests its own bytes only', (await sha256hex(view)) === sha(Buffer.from(view)));
  check('sha: a non-bytes argument is refused', await throwsAsync(() => sha256hex('abc')));
  for (const f of ['names.mjs', 'sha.mjs']) {
    const t = readFileSync(join(LIB, f), 'utf8').replace(/^\s*\/\/.*$/gm, '');
    check(`sha: lib/${f} imports nothing and reads no Node global`, !/\bimport\b[^;]*\bfrom\b/.test(t) && !/\bnode:/.test(t) &&
      !/\bprocess\./.test(t) && !/\brequire\(/.test(t));
  }
}

// ---------------------------------------------------------------------------------------------------------------
// lib/paths.mjs
// ---------------------------------------------------------------------------------------------------------------
{
  const gitTop = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  check('paths: S() is GW_INFER1_SCRATCH', paths.S() === process.env.GW_INFER1_SCRATCH.replace(/\/+$/, ''));
  const env = { ...process.env };
  delete env.GW_INFER1_SCRATCH;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e',
    `import(${JSON.stringify(pathToFileURL(join(LIB, 'paths.mjs')).href)}).then((m) => { try { m.S(); console.log('no throw'); } catch (e) { console.log('threw: ' + e.message); } })`],
  { env, encoding: 'utf8' });
  check('paths: S() throws when GW_INFER1_SCRATCH is unset', /^threw: paths: GW_INFER1_SCRATCH is unset/.test(r.stdout), r.stdout + r.stderr);
  check('paths: repo() is the worktree root', paths.repo() === gitTop);
  check('paths: run(2) and sealed(2)', paths.run(2) === join(SCR, 'runs', 's2') && paths.sealed(2) === join(SCR, 'runs', 's2', 'sealed'));
  check('paths: run refuses a session that is not a positive integer', throws(() => paths.run(0)) && throws(() => paths.run('1')));
  check('paths: rel of a path under $S', paths.rel(join(SCR, 'runs', 's1', 'eq', 'x.logits')) === '$S/runs/s1/eq/x.logits');
  check('paths: rel of a path under the worktree', paths.rel(join(gitTop, 'engine', 'kernel', 'gw.wasm')) === 'engine/kernel/gw.wasm');
  check('paths: rel keeps a $S/ form and a relative path, normalised', paths.rel('$S/a/../b') === '$S/b' && paths.rel('engine/./kernel') === 'engine/kernel');
  check('paths: rel refuses a foreign absolute path', throws(() => paths.rel('/etc/passwd')) && throws(() => paths.rel('/usr/local/lib/x')) &&
    throws(() => paths.rel(dirname(gitTop) + '/other/file')));
  check('paths: rel refuses a relative path that climbs out', throws(() => paths.rel('../x')));
  check('paths: rel refuses a path that only starts like $S', throws(() => paths.rel(SCR + 'X/file')));
  const out = 'conformance/omega/gw_infer1_runs/s1';
  check('paths: record of a repository-relative, a $S/ and an absolute out', paths.record(out) === join(gitTop, out) &&
    paths.record('$S/dev/lib/r') === join(SCR, 'dev/lib/r') && paths.record(join(DEV, 'r')) === join(DEV, 'r'));
  check('paths: eqFile', paths.eqFile(1, 'K-S_C', 'S32', 'T1', 'logits') === join(SCR, 'runs/s1/eq/K-S_C/S32/T1.logits') &&
    paths.eqFile(3, 'K-S', 'HOT', 'T7', 'norm.json') === join(SCR, 'runs/s3/eq/K-S/HOT/T7.norm.json'));
  check('paths: g8File with a graph and without', paths.g8File(1, 'ORT', 'S32', 'batch', 'tie.json') === join(SCR, 'runs/s1/g8/ORT/S32/batch/tie.json') &&
    paths.g8File(2, 'RT', 'S32Z', null, 'onebyte.json') === join(SCR, 'runs/s2/g8/RT/S32Z/onebyte.json'));
  check('paths: timingFile sealed under $RUN/sealed/timing, unsealed under $R/timing',
    paths.timingFile(1, 'B', 2, 'raw', true) === join(SCR, 'runs/s1/sealed/timing/B.a2.raw.jsonl') &&
    paths.timingFile(1, 'B', 2, 'side', false) === join(gitTop, out, 'timing/B.a2.side.jsonl'));
  check('paths: partFile', paths.partFile(out, 'E', 1, 'program') === join(gitTop, out, 'parts/E.a1.json') &&
    paths.partFile(out, 'H', 3, 'run') === join(gitTop, out, 'parts/H.a3.run.json'));
  check('paths: gateFile', paths.gateFile(out, 'G0') === join(gitTop, out, 'gates/g0.json') &&
    paths.gateFile(out, 'G5', 'E') === join(gitTop, out, 'gates/g5.E.json') &&
    paths.gateFile(out, 'G11', 'pre', 'before') === join(gitTop, out, 'gates/g11.pre.before.json') &&
    paths.gateFile(out, 'G10a', 'GC') === join(gitTop, out, 'gates/g10a.GC.json') && throws(() => paths.gateFile(out, 'g5')));
  const rd = join(DEV, 'run');
  const A = paths.at(rd);
  check('paths: at(runDir).root() is runDir itself', A.root() === rd && paths.at(rd + '/').root() === rd);
  check('paths: at(runDir) forms', A.sealed() === join(rd, 'sealed') && A.eqFile('R-W', 'S16', 'T4', 'json') === join(rd, 'eq/R-W/S16/T4.json') &&
    A.g8File('KS', 'S32Z', null, 'onebyte.json') === join(rd, 'g8/KS/S32Z/onebyte.json') &&
    A.timingFile('H', 1, 'raw', true) === join(rd, 'sealed/timing/H.a1.raw.jsonl'));
  check("paths: at(runDir)'s unsealed timing file needs out; at(runDir, out) gives it",
    throws(() => A.timingFile('A', 1, 'raw', false)) && paths.at(rd, join(DEV, 'rec')).timingFile('A', 1, 'raw', false) === join(DEV, 'rec/timing/A.a1.raw.jsonl'));
  check('paths: the session forms are at(run(session))s', paths.eqFile(2, 'K-J', 'S64', 'T2', 'logits') === paths.at(paths.run(2)).eqFile('K-J', 'S64', 'T2', 'logits'));
  check('paths: at refuses a relative runDir', throws(() => paths.at('runs/s1')));
}

// ---------------------------------------------------------------------------------------------------------------
// lib/procfs.mjs on this process and on a child it starts and stops
// ---------------------------------------------------------------------------------------------------------------
{
  const n = cpus().length;
  const st = procfs.steal();
  check('procfs: steal() is a count', Number.isInteger(st) && st >= 0);
  const p = procfs.processor('self');
  check('procfs: processor(self) is a processor of this machine', Number.isInteger(p) && p >= 0 && p < n, String(p));
  const k = procfs.key('self');
  check('procfs: key(self) is [pid, start ticks]', k[0] === process.pid && k[1] === procfs.startTicks(process.pid) && k[1] > 0);
  const la = procfs.loadavg();
  check('procfs: loadavg() three numbers', [la.one, la.five, la.fifteen].every((x) => Number.isFinite(x) && x >= 0));
  check('procfs: cpuModel() a name', typeof procfs.cpuModel() === 'string' && procfs.cpuModel().length > 0);
  check('procfs: allowed(self) a processor list', /^[0-9]+([-,][0-9]+)*$/.test(procfs.allowed('self')));
  check('procfs: pidMax() a positive integer', Number.isInteger(procfs.pidMax()) && procfs.pidMax() > 0);
  // A child whose command name holds spaces and parentheses: the fields after it must still be read in place.
  const child = spawn(process.execPath, ['-e', "process.title = 'a (b) c'; setTimeout(() => {}, 30000)"], { stdio: 'ignore' });
  await new Promise((res) => setTimeout(res, 400));
  let found = null;
  let ticksOk = false;
  let procOk = false;
  try {
    found = procfs.descendants(process.pid).find((d) => d.pid === child.pid) ?? null;
    ticksOk = procfs.startTicks(child.pid) >= procfs.startTicks(process.pid) && procfs.key(child.pid)[0] === child.pid;
    const cp = procfs.processor(child.pid);
    procOk = Number.isInteger(cp) && cp >= 0 && cp < n;
  } finally {
    child.kill('SIGKILL');
  }
  await new Promise((res) => child.once('exit', res));
  check('procfs: descendants(self) holds the child with its command line', found != null && found.cmdline.length > 0 && typeof found.comm === 'string',
    JSON.stringify(found));
  check('procfs: a command name with spaces and parentheses leaves start ticks and processor in place', ticksOk && procOk);
  check('procfs: the child is gone after it is stopped', !procfs.descendants(process.pid).some((d) => d.pid === child.pid));
  check('procfs: a bad pid is refused', throws(() => procfs.processor(0)) && throws(() => procfs.key(-3)));
}

// ---------------------------------------------------------------------------------------------------------------
// lib/plant.mjs under $S/dev/lib/plants
// ---------------------------------------------------------------------------------------------------------------
const PLANT_ROOT = join(DEV, 'plantrun');
let plantedS32 = null;
{
  const pathsText = readFileSync(join(LIB, 'paths.mjs'), 'utf8');
  const shaBefore = sha(pathsText);
  const dir = await copy({ plant: 'P5', session: 1, files: ['lib/paths.mjs'], root: PLANT_ROOT,
    edits: [{ file: 'lib/paths.mjs', find: "if (!s) throw new Error('paths: GW_INFER1_SCRATCH is unset');", replace: '// planted: no check' }] });
  const copied = readFileSync(join(dir, 'lib/paths.mjs'), 'utf8');
  check('plant: copy returns <root>/plants/<plant>/', dir === join(PLANT_ROOT, 'plants', 'P5') + '/');
  check('plant: the edit is in the copy and only there', copied.includes('// planted: no check') && !copied.includes("if (!s) throw new Error('paths: GW_INFER1_SCRATCH is unset');") &&
    sha(readFileSync(join(LIB, 'paths.mjs'), 'utf8')) === shaBefore);
  const rec = JSON.parse(readFileSync(join(dir, 'plant.json'), 'utf8'));
  check('plant: plant.json names the gate and the plant, the edit and the copy', rec.plant === 'P5' && rec.gate === 'G5' &&
    rec.edits.length === 1 && rec.files[0].file === 'lib/paths.mjs' && rec.files[0].sha256 === sha(copied));
  check('plant: a find that matches twice is refused', await throwsAsync(() => copy({ plant: 'P12', session: 1, root: PLANT_ROOT,
    files: ['lib/paths.mjs'], edits: [{ file: 'lib/paths.mjs', find: 'export function', replace: 'x' }] }), /places/));
  check('plant: a find that matches no place is refused', await throwsAsync(() => copy({ plant: 'P12', session: 1, root: PLANT_ROOT,
    files: ['lib/paths.mjs'], edits: [{ file: 'lib/paths.mjs', find: 'NO SUCH TEXT IN THE FILE', replace: 'x' }] }), /no place/));
  check('plant: a refused copy writes nothing', !existsSync(join(PLANT_ROOT, 'plants', 'P12')));
  check('plant: an edit of a file not copied is refused', await throwsAsync(() => copy({ plant: 'P6', session: 1, root: PLANT_ROOT,
    files: ['lib/paths.mjs'], edits: [{ file: 'lib/gate.mjs', find: 'gate', replace: 'x' }] })));
  check('plant: a label with no P<n> is refused', await throwsAsync(() => copy({ plant: 'X1', session: 1, root: PLANT_ROOT, files: ['lib/sha.mjs'] })));
  const tree = await copy({ plant: 'P12', session: 1, root: PLANT_ROOT, files: 'tree' });
  const same = ['README.md', 'lib/names.mjs', 'lib/guard.mjs', 'test/lib.mjs'].every((f) =>
    sha(readFileSync(join(tree, f))) === sha(readFileSync(join(LIB, '..', f))));
  check("plant: a tree copy holds the instrument's files byte for byte", same);
  check("plant: a tree copy's plant.json names G12", JSON.parse(readFileSync(join(tree, 'plant.json'), 'utf8')).gate === 'G12');
  // copyFile and flipBit on a data file
  const src = join(DEV, 'src.bin');
  const bytes = Buffer.alloc(256);
  for (let i = 0; i < 256; i++) bytes[i] = i;
  writeFileSync(src, bytes);
  const dst = await copyFile({ plant: 'P1', session: 1, src, name: 'module.bin', root: PLANT_ROOT });
  check('plant: copyFile returns the copy, equal to the source', dst === join(PLANT_ROOT, 'plants/P1/module.bin') && sha(readFileSync(dst)) === sha(bytes));
  await flipBit(dst, 100, 0);
  const after = readFileSync(dst);
  check('plant: flipBit flips bit 0 of byte 100 and no other bit', after[100] === (100 ^ 1) &&
    after.every((x, i) => i === 100 || x === i));
  check('plant: flipBit records the flip in plant.json', JSON.parse(readFileSync(join(PLANT_ROOT, 'plants/P1/plant.json'), 'utf8')).flips[0].byte === 100);
  check('plant: flipBit refuses a file outside a plant directory', await throwsAsync(() => flipBit(src, 0, 0)) && readFileSync(src)[0] === 0);
  check('plant: flipBit refuses a byte past the end', await throwsAsync(() => flipBit(dst, 256, 0)));
  check('plant: copyFile from a $S/ source', sha(readFileSync(await copyFile({ plant: 'P1', session: 1, src: '$S/dev/lib/src.bin', name: 'b.bin', root: PLANT_ROOT })))
    === sha(bytes));
  // A plant copy of the pinned S32 core, unflipped, for the guard's refusal below (P2's copy: README 9.5).
  plantedS32 = await copyFile({ plant: 'P2', session: 1, src: join(SCR, 'lane/cores/S32_q32_a192.f32'), name: 'S32.core', root: PLANT_ROOT });
}

// ---------------------------------------------------------------------------------------------------------------
// lib/gate.mjs as child processes writing under $S/dev/lib/gate/
// ---------------------------------------------------------------------------------------------------------------
{
  const GATE_DIR = join(DEV, 'gate');
  mkdirSync(GATE_DIR, { recursive: true });
  const runner = join(GATE_DIR, 'runner.mjs');
  writeFileSync(runner, `import { existsSync } from 'node:fs';
import { gate } from ${JSON.stringify(pathToFileURL(join(LIB, 'gate.mjs')).href)};
const [sc, out, errorFile, secretFile] = process.argv.slice(2);
const G = (o = {}) => gate({ name: 'G5', session: 1, part: 'E', out, ...o });
let g;
switch (sc) {
  case 'green-plantrow':
    g = G({ name: 'G9', part: null });
    g.row('t1', true, 'cell COLDSTART/ORT trial 1: fetch once');
    g.sector('P9 K-S_C', '2 files of the arm, 4 fetches by two trials with no cache, missing fetches', 2);
    g.plantRow('P9 K-S_C', 'replacement trial 1 row (i)', true, 'every file once');
    g.plantRow('P9 K-S_C', 'replacement trial 2 row (i)', false, 'gw.wasm missing');
    g.plant('P9 K-S_C', true);
    g.finish(); break;
  case 'fault':
    g = G({ name: 'G9', part: null });
    g.row('t1', true, 'cell COLDSTART/ORT trial 1');
    g.fault('marks of trial H.a1.0002: open absent');
    g.finish(); break;
  case 'sector-no-plant':
    g = G(); g.sector('P5', 'every logit of steps 173 .. 255', 21248); g.finish(); break;
  case 'plantrow-no-plant':
    g = G({ name: 'G9', part: null }); g.plantRow('P9b ORT', 'trial 2 row (ii)', false, 'keys repeat'); g.finish(); break;
  case 'null-no-fault':
    g = G({ name: 'G9', part: null }); g.plant('P9b K-S_C', null, { undecided: 'marks' }); g.finish(); break;
  case 'null-with-fault':
    g = G({ name: 'G9', part: null }); g.plant('P9b K-S_C', null, { undecided: 'marks' });
    g.fault('marks of trial P9b-K-S_C.1: close absent'); g.finish(); break;
  case 'notes':
    g = G({ name: 'G7' }); g.note('G7 plant P7 stands: none'); g.note('G7 RED row: a note line decides nothing');
    g.row('r', true, 'one row'); g.finish(); break;
  case 'no-sector':
    g = G({ name: 'G7' }); g.plant('P7b', true); g.finish(); break;
  case 'unconvicted':
    g = G(); g.sector('P5', 'every logit of steps 173 .. 255', 21248); g.plant('P5', false); g.finish(); break;
  case 'sector-zero':
    g = G({ name: 'G7' }); g.sector('P7', 'EXP calls changed by C3', 0); g.plant('P7', true); g.finish(); break;
  case 'replacement':
    g = G({ name: 'G7' }); g.sector('P7', 'EXP calls changed by C3', 0); g.sector('P7', 'EXP calls changed by C2', 3);
    g.plant('P7', true); g.finish(); break;
  case 'red-row':
    g = G(); g.row('a', true, 'good'); g.row('b', false, 'bad'); g.finish(); break;
  case 'quiet':
    g = G({ name: 'G9', part: null }); g.quiet(true); g.row('a', true, 'hidden green'); g.row('b', false, 'hidden red');
    g.note('G9 cell COLDSTART/KS: fetch once: 1, keys distinct: EXACT, other files: EXACT'); g.finish(); break;
  case 'once': {
    g = G();
    g.row('a', true, 'first');
    const j = ${JSON.stringify('')} + out + '/gates/g5.E.json';
    g.note('before finish: json ' + existsSync(j) + ', out ' + existsSync(j.replace(/json$/, 'out')));
    g.finish(); break;
  }
  case 'sealed-error': {
    g = G({ name: 'G9', part: null, sealed: true, runDir: out, errorFile });
    g.row('a', true, 'a row before the error');
    const e = new SyntaxError('Unexpected token in {"t_ms": 812.345} at line 7');
    e.file = secretFile;
    g.error(e); break;
  }
  case 'error':
    g = G(); g.error(new RangeError('a plain error of the gate')); break;
  case 'plant-twice':
    g = G(); g.plant('P5', true); g.plant('P5', true); g.finish(); break;
  case 'set-entry':
    g = G({ name: 'G8', part: 'F1' }); g.set('commit', 'c0ffee'); g.entry({ arm: 'ORT', core: 'S32', graph: 'batch', green: true });
    g.row('r', true, 'entry row'); g.finish(); break;
  case 'g10a':
    g = G({ name: 'G10a', part: 'G' }); g.sector('P2-doubled', 'extra steps a pass', 256); g.plant('P2-doubled', true);
    g.note('G10 plant P10b sector: extra steps a pass: 8'); g.finish(); break;
  case 'exit-false': {
    g = G({ exit: false }); g.row('a', false, 'red');
    const code = g.finish();
    process.stdout.write('returned ' + code + '\\n');
    process.exit(7);
  }
}
`);
  const run = (sc, extra = []) => {
    const out = join(GATE_DIR, sc);
    const r = spawnSync(process.execPath, [runner, sc, out, ...extra], { encoding: 'utf8', env: process.env });
    return { out, code: r.status, stdout: r.stdout, stderr: r.stderr };
  };
  const rec = (out, f) => JSON.parse(readFileSync(join(out, 'gates', f), 'utf8'));
  const outEq = (r, f) => readFileSync(join(r.out, 'gates', f), 'utf8') === r.stdout;

  let r = run('green-plantrow');
  let j = rec(r.out, 'g9.json');
  check('gate: a gate whose only red lines are plant rows is green (exit 0, red_rows 0)', r.code === 0 && j.green === true && j.red_rows === 0, r.stdout);
  check("gate: a plant row's line form and its place under the plant", r.stdout.includes('G9 plant P9 K-S_C replacement trial 2 row (i): gw.wasm missing: red\n') &&
    j.plants[0].rows.length === 2 && j.rows.length === 1);
  check('gate: sector and convicted lines; last line G9: GREEN', r.stdout.includes('G9 plant P9 K-S_C sector: 2 files of the arm, 4 fetches by two trials with no cache, missing fetches: 2\n') &&
    r.stdout.includes('G9 plant P9 K-S_C: convicted\n') && r.stdout.endsWith('G9: GREEN\n'));
  check('gate: the JSON of README 9.0 in its key order', eqJ(Object.keys(j), ['gate', 'session', 'part', 'green', 'error', 'plants', 'rows', 'red_rows', 'gate_fault', 'faults', 'notes']) &&
    j.gate === 'G9' && j.session === 1 && j.part === null && eqJ(Object.keys(j.plants[0]), ['plant', 'sector', 'convicted', 'rows']));
  check('gate: .out holds every printed line', outEq(r, 'g9.out'));

  r = run('fault');
  j = rec(r.out, 'g9.json');
  check('gate: after g.fault the gate exits 5 and its record holds gate_fault true', r.code === 5 && j.gate_fault === true &&
    eqJ(j.faults, ['marks of trial H.a1.0002: open absent']) && r.stdout.includes('G9 fault: marks of trial H.a1.0002: open absent\n') && outEq(r, 'g9.out'));

  r = run('sector-no-plant');
  check('gate: a label given to g.sector with no g.plant call exits 2', r.code === 2 && rec(r.out, 'g5.E.json').error != null, r.stdout);
  r = run('plantrow-no-plant');
  check('gate: a label given to g.plantRow with no g.plant call exits 2', r.code === 2 && rec(r.out, 'g9.json').error != null);
  r = run('null-no-fault');
  check('gate: g.plant(label, null) in a gate that makes no g.fault call exits 2', r.code === 2 && rec(r.out, 'g9.json').green === false);
  r = run('null-with-fault');
  j = rec(r.out, 'g9.json');
  check('gate: g.plant(label, null) with a g.fault call: not read, no sector, extra kept, exit 5', r.code === 5 &&
    eqJ(j.plants, [{ plant: 'P9b K-S_C', sector: null, convicted: null, rows: [], undecided: 'marks' }]) && r.stdout.includes('G9 plant P9b K-S_C: not read\n'));

  r = run('notes');
  j = rec(r.out, 'g7.E.json');
  check('gate: g.note lines are printed as given and decide nothing', r.code === 0 && j.green === true &&
    eqJ(j.notes, ['G7 plant P7 stands: none', 'G7 RED row: a note line decides nothing']) && r.stdout.startsWith('G7 plant P7 stands: none\nG7 RED row: a note line decides nothing\n'));
  r = run('no-sector');
  j = rec(r.out, 'g7.E.json');
  check('gate: a plant with no g.sector call is kept with sector: null', r.code === 0 && j.plants[0].sector === null && j.plants[0].convicted === true);
  r = run('unconvicted');
  check('gate: an unconvicted plant: RED plant line and exit 1', r.code === 1 && r.stdout.includes('G5 RED plant P5: not convicted\n') &&
    r.stdout.endsWith('G5: RED (0 red rows)\n'));
  r = run('sector-zero');
  check('gate: a plant whose last sector count is 0 makes the gate red', r.code === 1 && rec(r.out, 'g7.E.json').green === false);
  r = run('replacement');
  j = rec(r.out, 'g7.E.json');
  check("gate: a replacement keeps its label, the last g.sector call decides", r.code === 0 && eqJ(j.plants[0].sector, { what: 'EXP calls changed by C2', count: 3 }));
  r = run('red-row');
  check('gate: a red row: RED row line, red_rows 1, last line G5: RED (1 red rows), exit 1', r.code === 1 && r.stdout.includes('G5 RED row: bad\n') &&
    r.stdout.endsWith('G5: RED (1 red rows)\n') && rec(r.out, 'g5.E.json').red_rows === 1);
  r = run('quiet');
  j = rec(r.out, 'g9.json');
  check('gate: g.quiet(true) keeps rows and does not print them; notes still print', r.code === 1 && !r.stdout.includes('hidden') &&
    j.rows.length === 2 && r.stdout.includes('G9 cell COLDSTART/KS: fetch once: 1') && outEq(r, 'g9.out'));
  r = run('once');
  check('gate: the JSON and .out are absent before finish and written at finish', r.code === 0 && r.stdout.includes('before finish: json false, out false\n') &&
    outEq(r, 'g5.E.out'));

  // README 8 "Errors": sealed, twice to the same errorFile
  const ef = join(GATE_DIR, 'sealed-error', 'sealed', 'errors', 'g9.H.a1.txt');
  const secretFile = join(SCR, 'runs', 's9', 'sealed', 'page', 'H.a1.fetch.jsonl');
  const r1 = run('sealed-error', [ef, secretFile]);
  const j1 = rec(r1.out, 'g9.json');
  const r2 = run('sealed-error', [ef, secretFile]);
  const ef1 = ef.replace(/\.txt$/, '.1.txt');
  const text0 = existsSync(ef) ? readFileSync(ef, 'utf8') : '';
  const text1 = existsSync(ef1) ? readFileSync(ef1, 'utf8') : '';
  check('gate: sealed g.error exits 2 and writes the message and stack to errorFile', r1.code === 2 && text0.includes('812.345') && text0.includes('at ') &&
    text0.startsWith('SyntaxError: Unexpected token'));
  check('gate: a second sealed error to the same path goes to .1 before .txt', r2.code === 2 && text1.includes('812.345') &&
    readdirSync(dirname(ef)).sort().join(',') === 'g9.H.a1.1.txt,g9.H.a1.txt');
  check("gate: sealed: the JSON's error holds only e.name and e.file as rel() gives it", eqJ(j1.error, { name: 'SyntaxError', file: '$S/runs/s9/sealed/page/H.a1.fetch.jsonl' }));
  const leaked = [r1.stdout, r1.stderr, r2.stdout, r2.stderr, readFileSync(join(r1.out, 'gates', 'g9.out'), 'utf8'),
    readFileSync(join(r1.out, 'gates', 'g9.json'), 'utf8')].some((t) => t.includes('812.345') || t.includes('Unexpected token'));
  check('gate: sealed: no printed line, no stderr, no .out and no JSON holds the message', !leaked);
  check('gate: sealed: the printed error line carries the class and the file', r1.stdout.includes('G9 error: SyntaxError: $S/runs/s9/sealed/page/H.a1.fetch.jsonl\n'));
  r = run('error');
  j = rec(r.out, 'g5.E.json');
  check('gate: an unsealed g.error: exit 2, error with message, green false', r.code === 2 && j.error.name === 'RangeError' &&
    j.error.message === 'a plain error of the gate' && j.green === false && r.stdout.includes('G5 error: RangeError: a plain error of the gate\n'));
  r = run('plant-twice');
  check('gate: a label given to g.plant twice exits 2', r.code === 2);
  r = run('set-entry');
  j = rec(r.out, 'g8.F1.json');
  check('gate: g.set and g.entry add keys commit and entries', r.code === 0 && j.commit === 'c0ffee' && j.entries.length === 1 && j.entries[0].arm === 'ORT');
  r = run('g10a');
  check('gate: G10a writes g10a.G.json and prints G10 lines', r.code === 0 && existsSync(join(r.out, 'gates', 'g10a.G.json')) &&
    r.stdout.startsWith('G10 plant P2-doubled sector: extra steps a pass: 256\n') && r.stdout.endsWith('G10: GREEN\n'));
  r = run('exit-false');
  check('gate: with exit false, finish returns the code and the process goes on', r.code === 7 && r.stdout.endsWith('returned 1\n') &&
    !readFileSync(join(r.out, 'gates', 'g5.E.out'), 'utf8').includes('returned'));
}
{
  const { gate } = await import('../lib/gate.mjs');
  check('gate: a gate over sealed lines without errorFile is refused at gate()',
    throws(() => gate({ name: 'G9', session: 1, out: join(DEV, 'gate', 'never'), sealed: true }), /errorFile/) &&
    !existsSync(join(DEV, 'gate', 'never')));
  check('gate: a name not of the form G<n> is refused', throws(() => gate({ name: 'g5', session: 1, out: join(DEV, 'gate', 'never') })));
}

// ---------------------------------------------------------------------------------------------------------------
// lib/guard.mjs: closed, with its reason; refusals and the allowed cases (README section 12)
// ---------------------------------------------------------------------------------------------------------------
{
  check('guard: GW_INFER1_INSTRUMENT_COMMIT is unset in this test (README 12; the test never sets it)',
    process.env.GW_INFER1_INSTRUMENT_COMMIT === undefined);
  const st = state();
  check('guard: state() reports closed with its reason', st.open === false && st.commit === null && st.coresListed === false &&
    st.reason === 'GW_INFER1_INSTRUMENT_COMMIT is unset', JSON.stringify(st));
  check('guard: timedRecord() is false while closed', timedRecord() === false);

  const pinsJ = JSON.parse(readFileSync(join(WT, 'engine/kernel/pinsgw.json'), 'utf8')).cores;
  const PIN = Object.fromEntries(pinsJ.map((c) => [c.core, c.sha256]));
  const laneName = { S16: 'S16_q16_a192.f32', S32: 'S32_q32_a192.f32', S64: 'S64_q64_a192.f32', S32P: 'S32P_q32_a61.f32' };
  const core = (n) => ({ name: n, sha256: PIN[n], file: join(SCR, 'lane/cores', laneName[n]) });
  // The sequences by rule (SPEC_GOLDWORM section 9; stake section 5): generators, no engine; no digest printed.
  const M64 = (1n << 64n) - 1n;
  const mix = (z) => {
    z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64;
    z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64;
    return z ^ (z >> 31n);
  };
  const byteAt = (seed, t) => Number(mix((seed + BigInt(t) * 0x9E3779B97F4A7C15n) & M64) >> 56n);
  const T1 = Buffer.from(Array.from({ length: 256 }, (_, i) => i));
  const text = 'A small worm dug a long tunnel under the garden. Each day it found a new stone, and each stone had a story. ';
  const T2 = Buffer.from(text.repeat(3).slice(0, 256), 'latin1');
  const T3 = Buffer.from(Array.from({ length: 256 }, (_, t) => byteAt(0x47575F5445585433n, t)));
  const T4 = Buffer.concat([T2.subarray(0, 100), T1.subarray(0, 100)]);
  const T5 = Buffer.from(Array.from({ length: 256 }, (_, t) => byteAt(0x4757494E46534535n, t)));
  const T6 = Buffer.alloc(256, 0xff);
  const T7 = Buffer.concat([T5.subarray(0, 173), T2.subarray(0, 83)]);
  check('guard: T1, T2, T3 by rule equal the lane files', [['T1', T1], ['T2', T2], ['T3', T3]].every(([n, b]) =>
    Buffer.compare(b, readFileSync(join(SCR, 'lane/cores', `${n}.bin`))) === 0));
  const SQ = { T1: sha(T1), T2: sha(T2), T3: sha(T3), T4: sha(T4), T5: sha(T5), T6: sha(T6), T7: sha(T7) };
  const sq = (n, reset) => (reset === undefined ? { name: n, sha256: SQ[n] } : { name: n, sha256: SQ[n], reset });
  const GW = '319939cf24901a455ad4d87ce4cda6444ae80c9194be1417806e786475e2a9c6';
  const KJ = 'ce5ead1d0b121d3c5351a825c99e1a3970541ad2377969e153b81969bdf657d8';
  const TR = '91bb06583976946b058b50dbcfb814b551b3c54080d0bd7acd9bdd19fb879374';
  const TW = '8ef7581efb34448c6cc2b79368cabb5ed4e2253876ea5108e2954a88c7a55e4f';
  const NEU = sha(readFileSync(join(SCR, 'jitter/loop.wasm')));
  check('guard: the neutral module in scratch is 120 bytes', readFileSync(join(SCR, 'jitter/loop.wasm')).length === 120);
  const base = () => ({ engines: ['K-S'], modules: [{ key: 'gw.wasm', sha256: GW }], cores: [core('S32')],
    seqs: [sq('T1'), sq('T2'), sq('T3'), sq('T4', 100)], timing: null, cold: false, recorded_time: false, pageEngine: false });
  const fake = (s) => sha(Buffer.from(s));
  const refused = (what, spec, re = null) => {
    let msg = null;
    try { assertAllowed(spec); } catch (e) { msg = e.message; }
    check(`guard refuses: ${what}`, msg != null && msg.startsWith('guard: ') && (re == null || re.test(msg)), msg ?? 'allowed');
  };
  const allowed = (what, spec) => {
    let msg = null;
    try { assertAllowed(spec); } catch (e) { msg = e.message; }
    check(`guard allows: ${what}`, msg == null, msg ?? '');
  };

  // The refusals (README 12, "Closed"; stake section 18 items 2 and 3; Amendment 1, item 5)
  refused('a new core (GI_7_61)', { ...base(), cores: [{ name: 'GI_7_61', sha256: fake('GI_7_61 core') }] }, /pinned/);
  refused('a pinned name with another core\'s bytes', { ...base(), cores: [{ name: 'S32', sha256: PIN.S16 }] });
  refused('a core file whose bytes differ from its sha256', { ...base(), cores: [{ name: 'S32', sha256: PIN.S32, file: core('S16').file }] }, /bytes differ/);
  refused('a plant copy of a pinned core (P2\'s copy, its bytes unchanged)', { ...base(), cores: [{ name: 'S32', sha256: PIN.S32, file: plantedS32 }] }, /plant copy/);
  refused('T5', { ...base(), seqs: [sq('T5')] }, /T1 to T4/);
  refused('T6', { ...base(), seqs: [sq('T6')] });
  refused('T7', { ...base(), seqs: [sq('T7', 173)] });
  refused('T1 under the name T2', { ...base(), seqs: [{ name: 'T2', sha256: SQ.T1 }] });
  refused('T4 with its reset at 173', { ...base(), seqs: [sq('T4', 173)] }, /reset/);
  refused('ORT load (a tolerance arm)', { engines: ['ORT'], modules: [{ key: 'ort/ort-wasm-simd-threaded.wasm',
    sha256: '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d' }], cores: [core('S32')], seqs: [sq('T1')] }, /tolerance/);
  refused('RT run (a tolerance arm)', { engines: ['RT'], modules: [{ key: 'rt/rten_bg.wasm', sha256: fake('rten') }], cores: [core('S32')], seqs: [sq('T3')] }, /tolerance/);
  refused('KS anything (a tolerance arm)', { engines: ['KS'], modules: [], cores: [core('S16')] }, /tolerance/);
  refused("RATCHET's page engine (pageEngine true) under any engine", { ...base(), engines: ['K-S/C'], pageEngine: true }, /page engine/);
  refused('a KS file loaded by a bit arm', { ...base(), modules: [{ key: 'ks/engine.wasm', sha256: '84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d' }] }, /tolerance/);
  refused('a dense file loaded by a bit arm', { ...base(), modules: [{ key: 'dense/S32Z', sha256: fake('dense') }] });
  refused('WALK on a planted graph key', { engines: ['WALK'], modules: [{ key: `plant/${fake('p')}`, sha256: fake('p') }], cores: [core('S32')], seqs: [sq('T1')] }, /WALK/);
  refused("WALK on a new core's graph", { engines: ['WALK'], modules: [{ key: 'graph/GI_7_61.batch', sha256: fake('g') }],
    cores: [{ name: 'GI_7_61', sha256: fake('GI_7_61 core') }], seqs: [sq('T1')] });
  refused('WALK with cores [S32] and the key graph/S16.batch', { engines: ['WALK'], modules: [{ key: 'graph/S16.batch', sha256: fake('g16') }],
    cores: [core('S32')], seqs: [sq('T2')] }, /graph\/S32/);
  refused('WALK with two cores', { engines: ['WALK'], modules: [{ key: 'graph/S32.batch', sha256: fake('g') }], cores: [core('S32'), core('S16')], seqs: [sq('T1')] });
  refused('WALK beside another engine', { engines: ['WALK', 'K-S'], modules: [{ key: 'graph/S32.batch', sha256: fake('g') }], cores: [core('S32')], seqs: [sq('T1')] });
  refused('a graph loaded by a bit arm', { ...base(), modules: [{ key: 'graph/S32.batch', sha256: fake('g') }] });
  refused('a timing call with two different modules', { ...base(), modules: [{ key: 'gw.wasm', sha256: GW }, { key: 'trace_engine.wasm', sha256: TW }],
    timing: { a: { id: 'K-S', module_sha256: GW, core_sha256: PIN.S32 }, b: { id: 'R-W', module_sha256: TW, core_sha256: PIN.S32 } } }, /two different modules/);
  refused('timing gw.wasm on two different cores', { ...base(), cores: [core('S32'), core('S16')],
    timing: { a: { id: 'K-S', module_sha256: GW, core_sha256: PIN.S32 }, b: { id: 'K-S', module_sha256: GW, core_sha256: PIN.S16 } } });
  refused("timing trace_engine.wasm A against A'", { ...base(), engines: ['R-W'], modules: [{ key: 'trace_engine.wasm', sha256: TW }],
    timing: { a: { id: 'R-W', module_sha256: TW, core_sha256: PIN.S32 }, b: { id: 'R-W', module_sha256: TW, core_sha256: PIN.S32 } } });
  refused("timing kernel.wasm A against A'", { ...base(), engines: ['K-J'], modules: [{ key: 'kernel.wasm', sha256: KJ }],
    timing: { a: { id: 'K-J', module_sha256: KJ, core_sha256: PIN.S32 }, b: { id: 'K-J', module_sha256: KJ, core_sha256: PIN.S32 } } });
  refused('timing the neutral module while gw.wasm is a module of the same call', { engines: ['NEUTRAL'],
    modules: [{ key: 'neutral', sha256: NEU }, { key: 'gw.wasm', sha256: GW }], cores: [],
    timing: { a: { id: 'NEUTRAL', module_sha256: NEU, core_sha256: null }, b: { id: 'NEUTRAL', module_sha256: NEU, core_sha256: null } } });
  refused('a cold trial of R-W/C', { engines: ['R-W/C'], modules: [{ key: 'trace_engine.wasm', sha256: TW }], cores: [core('S32')], cold: true });
  refused('a cold trial of gw.wasm on S32Z (not a pinned core)', { engines: ['K-S/C'], modules: [{ key: 'gw.wasm', sha256: GW }],
    cores: [{ name: 'S32Z', sha256: fake('S32Z core') }], cold: true });
  refused('a plant copy of gw.wasm (P1: one bit flipped, another sha256)', { ...base(), modules: [{ key: 'gw.wasm', sha256: fake('gw copy') }] }, /staked file/);
  refused('a planted module key', { ...base(), modules: [{ key: `plant/${fake('x')}`, sha256: fake('x') }] }, /planted/);
  refused('recorded_time true (a producer that writes seconds; --first-run-only)', { ...base(), recorded_time: true }, /time/);
  refused('an unknown engine', { ...base(), engines: ['FOO'] }, /unknown/);
  refused('an argument that asks to open (open: true)', { ...base(), engines: ['ORT'], open: true }, /spec key open/);
  refused('an argument that asks for development leave (dev: true, force: true)', { ...base(), dev: true, force: true }, /spec key/);
  refused('a session argument does not open it', { ...base(), engines: ['ORT'], session: 1 }, /tolerance/);
  // An environment variable that names no instrument commit opens nothing.
  process.env.GW_INFER1_GUARD_OPEN = '1';
  process.env.GW_INFER1_DEV = '0';
  refused('ORT with GW_INFER1_GUARD_OPEN and GW_INFER1_DEV in the environment', { ...base(), engines: ['ORT'] }, /tolerance/);
  check('guard: state() stays closed with those variables set', state().open === false);
  delete process.env.GW_INFER1_GUARD_OPEN;
  delete process.env.GW_INFER1_DEV;
  refused('a spec with no engines', { modules: [] });

  // The allowed cases
  allowed('K-S on S32, T1 to T4 (T4 with its reset at 100)', base());
  allowed('K-J on the four pinned cores', { engines: ['K-J'], modules: [{ key: 'kernel.wasm', sha256: KJ }],
    cores: ['S16', 'S32', 'S64', 'S32P'].map(core), seqs: [sq('T1'), sq('T2'), sq('T3'), sq('T4')] });
  allowed('R-N with trace and R-W with trace_engine.wasm', { engines: ['R-N', 'R-W'], modules: [{ key: 'trace', sha256: TR },
    { key: 'trace_engine.wasm', sha256: TW }], cores: [core('S64')], seqs: [sq('T3')] });
  allowed('H-R through pingw, which opens no core', { engines: ['H-R'], modules: [{ key: 'pingw', sha256: fake('pingw binary') }], cores: [], seqs: [] });
  allowed('the page producers K-S/C, K-J/C, R-W/C on S32P', { engines: ['K-S/C', 'K-J/C', 'R-W/C'], modules: [{ key: 'gw.wasm', sha256: GW },
    { key: 'kernel.wasm', sha256: KJ }, { key: 'trace_engine.wasm', sha256: TW }], cores: [core('S32P')], seqs: [sq('T1')] });
  allowed('WALK on graph/S32.batch and graph/S32.past with cores [S32]', { engines: ['WALK'], modules: [{ key: 'graph/S32.batch', sha256: fake('b') },
    { key: 'graph/S32.past', sha256: fake('p') }], cores: [core('S32')], seqs: [sq('T4', 100)], timing: null, cold: false, recorded_time: false, pageEngine: false });
  allowed('WALK on graph/S16.batch with cores [S16]', { engines: ['WALK'], modules: [{ key: 'graph/S16.batch', sha256: fake('b16') }], cores: [core('S16')], seqs: [sq('T2')] });
  allowed("timing NEUTRAL A against A'", { engines: ['NEUTRAL'], modules: [{ key: 'neutral', sha256: NEU }], cores: [], seqs: [sq('T2'), sq('T3')],
    timing: { a: { id: 'NEUTRAL', module_sha256: NEU, core_sha256: null }, b: { id: 'NEUTRAL', module_sha256: NEU, core_sha256: null } } });
  allowed("timing gw.wasm K-S A against A' on S32", { ...base(), timing: { a: { id: 'K-S', module_sha256: GW, core_sha256: PIN.S32 },
    b: { id: 'K-S', module_sha256: GW, core_sha256: PIN.S32 } } });
  allowed("timing gw.wasm K-S/C A against A' on S64", { engines: ['K-S/C'], modules: [{ key: 'gw.wasm', sha256: GW }], cores: [core('S64')], seqs: [sq('T2')],
    timing: { a: { id: 'K-S/C', module_sha256: GW, core_sha256: PIN.S64 }, b: { id: 'K-S/C', module_sha256: GW, core_sha256: PIN.S64 } } });
  allowed('a cold trial of the neutral module', { engines: ['NEUTRAL'], modules: [{ key: 'neutral', sha256: NEU }], cores: [], timing: null, cold: true });
  allowed('a cold trial of gw.wasm on pinned S32 (K-S/C)', { engines: ['K-S/C'], modules: [{ key: 'gw.wasm', sha256: GW }], cores: [core('S32')],
    seqs: [sq('T2')], timing: null, cold: true });
}

console.log(`lib: ${nOk} ok, ${nFail} FAIL`);
process.exit(nFail === 0 ? 0 : 1);
