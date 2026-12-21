// lib/names.mjs (U): every name of the instrument, README section 2 (tables 2.1 to 2.6, exports 2.7).
// Universal: no `node:` import; loads in Node 22 and in the page (README conventions).
// No other file spells a core, sequence, producer, arm, cell, group or part name (README section 2).

const freezeDeep = (x) => {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) {
    for (const v of Object.values(x)) freezeDeep(v);
    Object.freeze(x);
  }
  return x;
};

// README 2.1: nfloats(q, atoms) = 988,032 + 4,608 q + 12 atoms q; bytes = 4 nfloats.
export function nfloats(q, atoms) {
  checkShape(q, atoms);
  return 988032 + 4608 * q + 12 * atoms * q;
}

function checkShape(q, atoms) {
  if (!Number.isInteger(q) || q < 1 || q > 64) throw new Error(`names: q ${q} outside [1, 64]`);
  if (!Number.isInteger(atoms) || atoms < 1 || atoms > 192) throw new Error(`names: atoms ${atoms} outside [1, 192]`);
}

// README 2.1 and sheet section 3: the lane's 76 tensors in order (lib.rs `layout`, lines 22 to 34; SPEC_GOLDWORM
// section 4). `name` is the sheet's tensor name, `block` the block index (null for the four tensors outside the
// blocks), `rows` x `cols` the shape; a one-dimensional tensor of 192 entries is written rows 1, cols 192.
// `offset` and `n` count floats.
export function layout(q, atoms) {
  checkShape(q, atoms);
  const out = [];
  let offset = 0;
  const push = (name, block, rows, cols) => {
    out.push({ k: out.length, name, block, rows, cols, offset, n: rows * cols });
    offset += rows * cols;
  };
  push('wte', null, 256, 192);
  push('wpe', null, 256, 192);
  push('lnf_w', null, 1, 192);
  push('lnf_b', null, 1, 192);
  for (let l = 0; l < 6; l++) {
    push('ln1_w', l, 1, 192);
    push('ln1_b', l, 1, 192);
    push('qkv', l, 576, 192);
    push('proj', l, 192, 192);
    push('ln2_w', l, 1, 192);
    push('ln2_b', l, 1, 192);
    push('ut', l, q, 192);
    push('s', l, q, 192);
    push('s2', l, q, 192);
    push('v', l, 192, q);
    push('az', l, atoms, q);
    push('ay', l, atoms, q);
  }
  return freezeDeep(out);
}

// README 2.1 (checked against stake section 4).
const CORE_ROWS = [
  // name, sheet, family, q, atoms, gated, rule
  ['S16', 'A16', 'pinned', 16, 192, true, 'DRAW(SEED_GW)'],
  ['S32', 'A32', 'pinned', 32, 192, true, 'DRAW(SEED_GW)'],
  ['S64', 'A64', 'pinned', 64, 192, true, 'DRAW(SEED_GW)'],
  ['S32P', 'A32P', 'pinned', 32, 61, true, 'DRAW(SEED_GW)'],
  ['GI_1_1', 'B_1_1', 'sweep', 1, 1, true, 'DRAW(SEED_GI)'],
  ['GI_1_192', 'B_1_192', 'sweep', 1, 192, true, 'DRAW(SEED_GI)'],
  ['GI_64_1', 'B_64_1', 'sweep', 64, 1, true, 'DRAW(SEED_GI)'],
  ['GI_2_3', 'B_2_3', 'sweep', 2, 3, true, 'DRAW(SEED_GI)'],
  ['GI_7_61', 'B_7_61', 'sweep', 7, 61, true, 'DRAW(SEED_GI)'],
  ['GI_31_127', 'B_31_127', 'sweep', 31, 127, true, 'DRAW(SEED_GI)'],
  ['GI_33_129', 'B_33_129', 'sweep', 33, 129, true, 'DRAW(SEED_GI)'],
  ['GI_48_100', 'B_48_100', 'sweep', 48, 100, true, 'DRAW(SEED_GI)'],
  ['GI_63_191', 'B_63_191', 'sweep', 63, 191, true, 'DRAW(SEED_GI)'],
  ['GI_64_192', 'B_64_192', 'sweep', 64, 192, true, 'DRAW(SEED_GI)'],
  ['HOT', 'H', 'hot', 32, 192, true, 'GI(32,192), wpe row 131 all 0x7F61B1E6'],
  ['COLD', 'C', 'cold', 32, 192, true, 'GI(32,192), ut, az x 2^-64, v x 2^120 every block'],
  ['ZEROS', 'Z', 'zeros', 32, 192, true, 'GI(32,192), signed zeros by the ZEROS seed'],
  ['S16Z', 'A16U', 'ungated', 16, 192, false, 'S16, s, s2 = +0.0'],
  ['S32Z', 'A32U', 'ungated', 32, 192, false, 'S32, s, s2 = +0.0'],
  ['S64Z', 'A64U', 'ungated', 64, 192, false, 'S64, s, s2 = +0.0'],
  ['S32PZ', 'A32PU', 'ungated', 32, 61, false, 'S32P, s, s2 = +0.0'],
  ['V6Q16', 'K16', 'skeleton', 16, 192, true, 'v6 skeleton + DRAW(SEED_GI) object'],
  ['V6Q32', 'K32', 'skeleton', 32, 192, true, 'v6 skeleton + DRAW(SEED_GI) object'],
  ['V6Q64', 'K64', 'skeleton', 64, 192, true, 'v6 skeleton + DRAW(SEED_GI) object'],
  ['V6Q16Z', 'K16U', 'skeleton, ungated', 16, 192, false, 'V6Q16, s, s2 = +0.0'],
  ['V6Q32Z', 'K32U', 'skeleton, ungated', 32, 192, false, 'V6Q32, s, s2 = +0.0'],
  ['V6Q64Z', 'K64U', 'skeleton, ungated', 64, 192, false, 'V6Q64, s, s2 = +0.0'],
];

export const CORES = freezeDeep(CORE_ROWS.map(([name, sheet, family, q, atoms, gated, rule], i) => {
  const floats = nfloats(q, atoms);
  return { name, sheet, family, q, atoms, floats, bytes: 4 * floats, gated, pinned: family === 'pinned', rule, row: i + 1 };
}));

// README 2.2 (stake section 5). `reset` is the step before which the reset happens.
export const SEQS = freezeDeep([
  { name: 'T1', sheet: 'S1', steps: 256, reset: null, rule: '0 .. 255' },
  { name: 'T2', sheet: 'S2', steps: 256, reset: null, rule: 'the ASCII text of SPEC_GOLDWORM section 9 repeated, cut at 256' },
  { name: 'T3', sheet: 'S3', steps: 256, reset: null, rule: 'at(0x47575F5445585433, t) >>u 56' },
  { name: 'T4', sheet: 'S4', steps: 200, reset: 100, rule: "T2's first 100, then T1's first 100" },
  { name: 'T5', sheet: 'S5', steps: 256, reset: null, rule: 'at(0x4757494E46534535, t) >>u 56' },
  { name: 'T6', sheet: 'S6', steps: 256, reset: null, rule: '256 x 0xFF' },
  { name: 'T7', sheet: 'S7', steps: 256, reset: 173, rule: "T5's first 173, then T2's first 83" },
]);

// README 2.3. `host` is the table's host column; B-JS runs in Node (stake section 3, "Node with no packages").
export const PRODUCERS = freezeDeep([
  { id: 'K-S', dir: 'K-S', klass: 'bit', host: 'node', engineKey: 'gw.wasm', hasReset: true, refusalBy: 'why' },
  { id: 'K-J', dir: 'K-J', klass: 'bit', host: 'node', engineKey: 'kernel.wasm', hasReset: true, refusalBy: 'why' },
  { id: 'H-R', dir: 'H-R', klass: 'bit', host: 'native', engineKey: 'gwrun', hasReset: true, refusalBy: 'why' },
  { id: 'R-N', dir: 'R-N', klass: 'bit', host: 'native', engineKey: 'trace', hasReset: false, refusalBy: 'nonfinite' },
  { id: 'R-W', dir: 'R-W', klass: 'bit', host: 'node', engineKey: 'trace_engine.wasm', hasReset: true, refusalBy: 'nonfinite' },
  { id: 'B-JS', dir: 'B-JS', klass: 'bit', host: 'node', engineKey: 'blind/eval.mjs', hasReset: true, refusalBy: 'record' },
  { id: 'K-S/C', dir: 'K-S_C', klass: 'bit', host: 'chromium', engineKey: 'gw.wasm', hasReset: true, refusalBy: 'why' },
  { id: 'K-J/C', dir: 'K-J_C', klass: 'bit', host: 'chromium', engineKey: 'kernel.wasm', hasReset: true, refusalBy: 'why' },
  { id: 'R-W/C', dir: 'R-W_C', klass: 'bit', host: 'chromium', engineKey: 'trace_engine.wasm', hasReset: true, refusalBy: 'nonfinite' },
]);

// README 2.3: sessions 1 and 3 in this order, session 2 the reverse of each list. B-JS is in neither list: it runs in
// G7 and in parts J1 to J3.
const NODE_ORDER = ['K-S', 'K-J', 'H-R', 'R-N', 'R-W'];
const PAGE_ORDER = ['K-S/C', 'K-J/C', 'R-W/C'];
export const EQ_ORDER = freezeDeep({ 1: [...NODE_ORDER], 2: [...NODE_ORDER].reverse(), 3: [...NODE_ORDER] });
export const EQ_ORDER_PAGE = freezeDeep({ 1: [...PAGE_ORDER], 2: [...PAGE_ORDER].reverse(), 3: [...PAGE_ORDER] });

// README 2.4, every key written out. `file` is repository-relative or written with the literal prefix `$S/`.
// `sha256` and `bytes` are the stake's where it binds them (the two RATCHET digests in full as the lane's record holds
// them), null where taken at the build or listed in lists/cores.sha256 and lists/build.tsv.
const GRAPH_CORE_NAMES = ['S16', 'S32', 'S64', 'S32P', 'COLD', 'V6Q32', 'S32Z'];
const DENSE_CORE_NAMES = ['S16Z', 'S32Z', 'S64Z', 'S32PZ'];
const keyRows = [
  ['gw.wasm', 'engine/kernel/gw.wasm', 'repo', '319939cf24901a455ad4d87ce4cda6444ae80c9194be1417806e786475e2a9c6', 5518],
  ['kernel.wasm', 'engine/kernel/kernel.wasm', 'repo', 'ce5ead1d0b121d3c5351a825c99e1a3970541ad2377969e153b81969bdf657d8', 279697],
  ['trace', '$S/target/ratchet/release/trace', 'scratch', '91bb06583976946b058b50dbcfb814b551b3c54080d0bd7acd9bdd19fb879374', 518736],
  ['trace_engine.wasm', '$S/target/ratchet/wasm32-unknown-unknown/release/trace_engine.wasm', 'scratch',
    '8ef7581efb34448c6cc2b79368cabb5ed4e2253876ea5108e2954a88c7a55e4f', 43659],
  ['gwrun', '$S/target/release/examples/gwrun', 'scratch', null, null],
  ['pingw', '$S/target/release/examples/pingw', 'scratch', null, null],
  ['ks/engine.wasm', '$S/build/ks/engine.wasm', 'scratch', '84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d', 77911],
  ['ks/engine.js', '$S/build/ks/engine.js', 'scratch', null, null],
  ['ort/ort.wasm.min.mjs', '$S/build/ort/ort.wasm.min.mjs', 'scratch', null, null],
  ['ort/ort-wasm-simd-threaded.mjs', '$S/build/ort/ort-wasm-simd-threaded.mjs', 'scratch', null, null],
  ['ort/ort-wasm-simd-threaded.wasm', '$S/build/ort/ort-wasm-simd-threaded.wasm', 'scratch',
    '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d', 14848852],
  ['rt/rten.js', '$S/build/rten-opt/rten.js', 'scratch', null, null],
  ['rt/rten_bg.wasm', '$S/build/rten-opt/rten_bg.wasm', 'scratch', null, null],
  ['rt-unopt/rten_bg.wasm', '$S/build/rten-dist/rten_bg.wasm', 'scratch', null, null],
  ['ortnode/onnxruntime_binding.node', '$S/dl/ortnode/onnxruntime_binding.node', 'scratch', null, null],
  ['ortnode/libonnxruntime.so.1', '$S/dl/ortnode/libonnxruntime.so.1', 'scratch', null, null],
  ['blind/gen.mjs', 'conformance/omega/gw_infer1_blind/gen.mjs', 'blind', null, null],
  ['blind/eval.mjs', 'conformance/omega/gw_infer1_blind/eval.mjs', 'blind', null, null],
  ['blind/cmp.mjs', 'conformance/omega/gw_infer1_blind/cmp.mjs', 'blind', null, null],
  ...CORE_ROWS.map(([n]) => [`core/${n}`, `$S/data/cores/${n}.core`, 'scratch', null, null]),
  ...['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((t) => [`seq/${t}`, `$S/data/seq/${t}.seq`, 'scratch', null, null]),
  ...['T4', 'T7'].map((t) => [`reset/${t}`, `$S/data/seq/${t}.reset`, 'scratch', null, null]),
  ...GRAPH_CORE_NAMES.flatMap((c) => ['batch', 'past'].map((g) =>
    [`graph/${c}.${g}`, `$S/data/graphs/${c}.${g}.onnx`, 'scratch', null, null])),
  ...DENSE_CORE_NAMES.map((c) => [`dense/${c}`, `$S/data/dense/${c}.safetensors`, 'scratch', null, null]),
];
export const ENGINE_KEYS = freezeDeep(keyRows.map(([key, file, where, sha256, bytes]) => ({ key, file, where, sha256, bytes })));

// README 2.5. The cold regime of rule 7 is a cell's regime (section 2.6), not an arm's table entry.
export const ARMS = freezeDeep([
  { id: 'K-S', adapter: 'arms/kernel.mjs', host: 'node', regimes: ['pass'], klass: 'bit' },
  { id: 'R-W', adapter: 'arms/rw.mjs', host: 'node', regimes: ['pass'], klass: 'bit' },
  { id: 'K-S/C', adapter: 'arms/kernel.mjs', host: 'chromium', regimes: ['pass'], klass: 'bit' },
  { id: 'R-W/C', adapter: 'arms/rw.mjs', host: 'chromium', regimes: ['pass'], klass: 'bit' },
  { id: 'KS', adapter: 'arms/ks.mjs', host: 'chromium', regimes: ['window'], klass: 'tol' },
  { id: 'ORT', adapter: 'arms/ort.mjs', host: 'chromium', regimes: ['score', 'step'], klass: 'tol' },
  { id: 'RT', adapter: 'arms/rt.mjs', host: 'chromium', regimes: ['score', 'step'], klass: 'tol' },
]);

// README 9.13, row (i): the files of each arm of part H and of G9's plant runs (section 2.4 keys); `dir` the id with
// `/` written `_`.
export const COLD_ARMS = freezeDeep([
  { id: 'K-S/C', files: ['gw.wasm', 'core/S32Z'] },
  { id: 'R-W/C', files: ['trace_engine.wasm', 'core/S32Z'] },
  { id: 'KS', files: ['ks/engine.js', 'ks/engine.wasm', 'dense/S32Z'] },
  { id: 'ORT', files: ['ort/ort.wasm.min.mjs', 'ort/ort-wasm-simd-threaded.mjs', 'ort/ort-wasm-simd-threaded.wasm', 'graph/S32Z.batch'] },
  { id: 'RT', files: ['rt/rten.js', 'rt/rten_bg.wasm', 'graph/S32Z.batch'] },
].map(({ id, files }) => ({ id, dir: id.replaceAll('/', '_'), files })));

// README 2.6 (stake sections 6 and 7), in the table's order: the order of phase W and of every cell list.
const TRACE_CORES = ['S16', 'S32', 'S64', 'S32P', 'COLD', 'ZEROS', 'V6Q32'];
const VALUE_CORES = ['COLD', 'ZEROS', 'V6Q32'];
const TOL_CORES = ['S16', 'S32', 'S64', 'S32P', 'COLD', 'V6Q32'];
const PINNED_NAMES = ['S16', 'S32', 'S64', 'S32P'];
const ab = (arm, core, regime) => ({ arm, core, regime });
const cellRows = [
  ...TRACE_CORES.map((c) => ({ name: `TRACE/Node/${c}`, group: 'TRACE/Node', part: 'A', rule: 3,
    a: ab('K-S', c, 'pass'), b: ab('R-W', c, 'pass'), sealed: false, kind: 'cell' })),
  ...VALUE_CORES.map((c) => ({ name: `VALUES/K-S/${c}`, group: 'VALUES', part: 'A', rule: 8,
    a: ab('K-S', 'S32', 'pass'), b: ab('K-S', c, 'pass'), sealed: false, kind: 'cell' })),
  ...VALUE_CORES.map((c) => ({ name: `VALUES/R-W/${c}`, group: 'VALUES', part: 'A', rule: 8,
    a: ab('R-W', 'S32', 'pass'), b: ab('R-W', c, 'pass'), sealed: false, kind: 'cell' })),
  ...TRACE_CORES.map((c) => ({ name: `TRACE/Chromium/${c}`, group: 'TRACE/Chromium', part: 'B', rule: 3,
    a: ab('K-S/C', c, 'pass'), b: ab('R-W/C', c, 'pass'), sealed: false, kind: 'cell' })),
  ...DENSE_CORE_NAMES.map((c) => ({ name: `KS/${c}`, group: 'KS', part: 'B', rule: 4,
    a: ab('K-S/C', c, 'pass'), b: ab('KS', c, 'window'), sealed: true, kind: 'cell' })),
  ...[['KS', 'KS', true], ['ORT', 'ORT', false], ['RT', 'RT', false], ['RW', 'R-W/C', true]].map(([n, arm, sealed]) => ({
    name: `COLDSTART/${n}`, group: 'COLD', part: 'H', rule: 7,
    a: ab('K-S/C', 'S32Z', 'cold'), b: ab(arm, 'S32Z', 'cold'), sealed, kind: 'cold' })),
  ...[['ORT', 'score', 'C1', 5], ['ORT', 'step', 'C2', 5], ['RT', 'score', 'D1', 6], ['RT', 'step', 'D2', 6]].flatMap(
    ([arm, regime, part, rule]) => TOL_CORES.map((c) => ({ name: `${arm}/${regime}/${c}`, group: `${arm}/${regime}`,
      part, rule, a: ab('K-S/C', c, 'pass'), b: ab(arm, c, regime), sealed: false, kind: 'cell' }))),
  ...PINNED_NAMES.map((c) => ({ name: `GATE/Node/${c}`, group: 'GATE/Node', part: 'G', rule: 'G10',
    a: ab('K-S', c, 'pass'), b: null, sealed: false, kind: 'gate' })),
  ...PINNED_NAMES.map((c) => ({ name: `GATE/Chromium/${c}`, group: 'GATE/Chromium', part: 'GC', rule: 'G10',
    a: ab('K-S/C', c, 'pass'), b: null, sealed: false, kind: 'gate' })),
];
export const CELLS = freezeDeep(cellRows);

// Stake section 7, "Groups, bands and separated": the groups in the stake's order. `sealed` true for KS and COLD
// (README 2.7); a sealed group holds unsealed cells too (COLDSTART/ORT, COLDSTART/RT), each cell carries its own flag.
const groupRows = [
  ['TRACE/Node', 3, 'node'], ['TRACE/Chromium', 3, 'chromium'], ['KS', 4, 'chromium'],
  ['ORT/score', 5, 'chromium'], ['ORT/step', 5, 'chromium'], ['RT/score', 6, 'chromium'], ['RT/step', 6, 'chromium'],
  ['COLD', 7, 'chromium'], ['VALUES', 8, 'node'], ['GATE/Node', 'G10', 'node'], ['GATE/Chromium', 'G10', 'chromium'],
];
export const GROUPS = freezeDeep(groupRows.map(([name, rule, host]) => ({
  name, rule, host, cells: cellRows.filter((c) => c.group === name).map((c) => c.name),
  sealed: name === 'KS' || name === 'COLD' })));

// README 2.6, "Parts, in run order". `deps` reads the table's last column: `{part}` the part complete in this
// session, `{gate}` or `{part, gate}` that gate green, `scope: 's1'` read in session 1's record. A red G6 skips F1,
// F2, GC, B, H, C1, C2, D1, D2 and not J, G, A (README 9.1), so a dependency on part E alone does not hold G6, and
// GC names G6 itself. `build` depends on the instrument commit and `final` on sessions 1 to 3 complete; neither is a
// part or gate of a session, so their lists are empty and run.sh holds those two conditions.
const cellsOfPart = (p) => cellRows.filter((c) => c.part === p).map((c) => c.name);
const EVERY = [1, 2, 3];
const partRows = [
  { name: 'build', sessions: 'once', process: 'shell', gates: [], deps: [] },
  { name: 'pre', sessions: EVERY, process: 'node', gates: ['G0', 'G11', 'G1', 'G2', 'G3'],
    deps: [{ part: 'build', scope: 's1' }] },
  { name: 'E', sessions: EVERY, process: 'node', gates: ['G4', 'G7', 'G5', 'G6', 'G12', 'G1'],
    deps: [{ part: 'pre', scope: 'session' }, { gate: 'G3', scope: 's1' }] },
  ...['J1', 'J2', 'J3'].map((name) => ({ name, sessions: [3], process: 'node', gates: ['G4', 'G5', 'G12', 'G1'],
    deps: [{ part: 'E', scope: 'session' }, { gate: 'G7', scope: 'session' }] })),
  { name: 'F1', sessions: EVERY, process: 'browser', gates: ['G8'],
    deps: [{ part: 'E', scope: 'session' }, { gate: 'G6', scope: 'session' }] },
  { name: 'F2', sessions: EVERY, process: 'browser', gates: ['G8'], deps: [{ part: 'F1', scope: 'session' }] },
  { name: 'G', sessions: EVERY, process: 'node', gates: ['G10a'], deps: [{ part: 'E', scope: 'session' }] },
  { name: 'GC', sessions: EVERY, process: 'browser', gates: ['G10a'],
    deps: [{ part: 'E', scope: 'session' }, { gate: 'G6', scope: 'session' }] },
  { name: 'A', sessions: EVERY, process: 'node', gates: [], deps: [{ part: 'G', gate: 'G10a', scope: 'session' }] },
  { name: 'B', sessions: EVERY, process: 'browser', gates: [],
    deps: [{ part: 'GC', gate: 'G10a', scope: 'session' }, { part: 'F1', scope: 'session' }] },
  { name: 'H', sessions: EVERY, process: 'browser-per-trial', gates: ['G9'],
    deps: [{ part: 'GC', gate: 'G10a', scope: 'session' }, { part: 'F1', scope: 'session' }, { part: 'F2', scope: 'session' }] },
  ...[['C1', 'F1'], ['C2', 'F1'], ['D1', 'F2'], ['D2', 'F2']].map(([name, f]) => ({ name, sessions: EVERY,
    process: 'browser', gates: [], deps: [{ part: 'GC', gate: 'G10a', scope: 'session' }, { part: f, scope: 'session' }] })),
  { name: 'final', sessions: 'final', process: 'node', gates: ['G10b'], deps: [] },
];
export const PARTS = freezeDeep(partRows.map((p) => ({ name: p.name, sessions: p.sessions, process: p.process,
  cells: cellsOfPart(p.name), gates: p.gates, deps: p.deps })));

// Stake section 8, G7: the ten gate cores.
export const GATE_CORES_G7 = freezeDeep(['S16', 'S32P', 'GI_1_1', 'GI_7_61', 'GI_64_192', 'HOT', 'COLD', 'ZEROS', 'S32Z', 'V6Q16']);
// README 2.4: graphs for seven cores, dense files for four.
export const GRAPH_CORES = freezeDeep([...GRAPH_CORE_NAMES]);
export const DENSE_CORES = freezeDeep([...DENSE_CORE_NAMES]);

// README 2.1, 2.2: instrument name to sheet name, cores then sequences.
export const SHEET_MAP = freezeDeep(Object.fromEntries([
  ...CORE_ROWS.map(([n, s]) => [n, s]),
  ...['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((t, i) => [t, `S${i + 1}`]),
]));

const finder = (table, key, what) => (name) => {
  const x = table.find((r) => r[key] === name);
  if (!x) throw new Error(`names: unknown ${what} ${JSON.stringify(name)}`);
  return x;
};
export const cell = finder(CELLS, 'name', 'cell');
export const core = finder(CORES, 'name', 'core');
export const seq = finder(SEQS, 'name', 'sequence');
export const producer = finder(PRODUCERS, 'id', 'producer');
export const part = finder(PARTS, 'name', 'part');
