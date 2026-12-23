// km.mjs: the arithmetic of the research lead's question, "Is the water cube viable at 1 km x 1 km
// on the walk?". Every number the four readers' verdicts rest on, computed from the record's
// constants, each constant with its source.
//
// Run:  nice -n 19 node km.mjs [worktree]
//
// Repository paths are relative to the worktree root. Line numbers hold at commit 69fe3b5e, where the
// four readers read; no cited file differs at c325ec1e. Two cited files are untracked there and are
// cited as they stood at 20:10 UTC on 2026-12-21: conformance/water_observatory/CUBE_PORT_HANDOFF.md
// and docs/water-cube/cube.mjs. The worktree (argument, HOLON_ROOT, or the default below) is read for
// three things only: section 0 confirms that each constant is printed where its comment says, section
// H reads the register, and K5 reads kernel_s5.wasm's size, digest and time. Without the worktree
// those parts say so and the arithmetic stands. Exit status 1 if any CHECK or ANCHOR fails.
//
// Sections: 0 anchors; A units; B tiers; C sense (a), the walk cell by cell; D sense (b), the reader
// tier at the acuity that shows 1 km; E sense (c), water at 1 km; F sense (d), the page; G the old
// page; H the register; I the four readers' figures against this script; J headline numbers; K where the
// readers part from each other or from this script.

import { readFileSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const ROOT = process.argv[2] || process.env.HOLON_ROOT ||
  '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel';
const HAVE_ROOT = existsSync(join(ROOT, 'engine/kernel/SPEC_READER.md'));

// ------------------------------------------------------------------ helpers
const LN3 = Math.log(3);
const log3 = (x) => Math.log(x) / LN3;
const log10 = Math.log10;
const P3 = (j) => Math.pow(3, j);
const YEAR = 3.15576e7;   // Julian year, s
const DAY = 86400;

function f(x, sig = 5) {
  if (typeof x !== 'number') return String(x);
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  return ((a >= 1e6 || a < 1e-3) ? x.toExponential(sig - 1) : x.toPrecision(sig)).replace('e+', 'e');
}
const n0 = (x) => Math.round(x).toLocaleString('en-US');

const V = Object.create(null);
function head(s) { console.log(`\n=== ${s}`); }
function row(id, name, x, how = '', src = '', sig = 5) {
  if (id in V) throw new Error(`duplicate row id ${id}`);
  V[id] = x;
  console.log(`${id} | ${name} = ${typeof x === 'number' ? f(x, sig) : x}`);
  const tail = [how, src && `[${src}]`].filter(Boolean).join('  ');
  if (tail) console.log(`    ${tail}`);
}
let nChecks = 0, nFails = 0;
function check(name, got, want, tol, src) {
  nChecks++;
  const ok = Math.abs(got - want) <= tol;
  if (!ok) nFails++;
  console.log(`CHECK ${ok ? 'PASS' : 'FAIL'} ${name}: ${f(got, 8)} against ${f(want, 8)} (tolerance ${f(tol, 2)})  [${src}]`);
}

// ------------------------------------------------------------------ 0. anchors
head('0. Anchors: each constant is printed where its comment says');
const ANCHORS = [
  ['engine/crates/holon-closure/src/frame.rs', 'PLANCK_LENGTH_M: f64 = 1.616255e-35'],
  ['engine/crates/holon-closure/src/frame.rs', 'PLANCK_TIME_S: f64 = 5.391247e-44'],
  ['conformance/omega/FRAME_SUMMARY.txt', 'cell_own = 1.794161e-35 m'],
  ['conformance/omega/FRAME_SUMMARY.txt', 'frame_own = 5.984677e-44 s'],
  ['conformance/omega/FRAME_SUMMARY.txt', 'n_own = 7.649854e60 cells'],
  ['conformance/omega/FRAME_SUMMARY.txt', 'age_own = 7.274900e60 frames'],
  ['papers/one_walk/one_walk.tex', '(S/6) r^3'],
  ['engine/crates/holon-render/src/tip3p.rs', 'DENSITY: f64 = 0.0334'],
  ['engine/crates/holon-render/src/tip3p.rs', 'DT: f64 = 0.0025'],
  ['engine/kernel/SPEC_S5.md', '18.630983 -10.815491 12.000000 144'],
  ['engine/kernel/SPEC_S5.md', 'TIP3P is a fitted model'],
  ['engine/kernel/SPEC_S5.md', '`mt = (15.9994 + 1.008) + 1.008`'],
  ['engine/kernel/SPEC_READER.md', '549 pages, 35,979,264 bytes'],
  ['engine/kernel/SPEC_READER.md', '**A field site** is 96 bytes'],
  ['engine/kernel/SPEC_READER.md', 'a tier of its own'],
  ['conformance/unify/reader_tier/prototype/build/gates_final.txt', '.36.48.8:30.9561'],
  ['conformance/unify/reader_tier/prototype/build/gates_final.txt', '0.005:855.44'],
  ['conformance/unify/reader_tier/prototype/build/gates_final.txt', '15 hops 98.4 ms'],
  ['conformance/unify/reader_explore/tier-reader/REPORT.md', '32 S r^3'],
  ['conformance/water_observatory/cube_port/design/s5-build.md', '11.2 s wall, 0.59 ms a step'],
  ['engine/SCAFFOLD.md', 'One arena spans 9.63 decades at most (6.42 for a dense 3D scene)'],
  ['engine/SCAFFOLD.md', '99,064'],
  ['engine/crates/holon-sandbox/src/tier.rs', 'ACUITY_PIXELS: f64 = 3.0'],
  ['engine/crates/holon-sandbox/src/tier.rs', 'STAGE_PIXELS: f64 = 900.0'],
  ['conformance/water_observatory/CENSUS_PREREG.md', '9.12 fs'],
  ['conformance/water_observatory/RESPONSE1_PREREG.md', '`L = 44.39` bohr'],
  ['conformance/water_observatory/RESPONSE1_PREREG.md', '`L ≳ 8` nm, `~35,000` waters'],
  ['conformance/water_observatory/S5A_SHEAR1_STAKE.md', '2,319,600 steps'],
  ['conformance/omega/FRAME_SUMMARY.txt', 'a frame the same number of Planck times'],
  ['conformance/water_observatory/RESPONSE1_RESULTS.md', '4.4 × 10⁻⁴'],
  ['conformance/unify/reader_explore/kinetic/REPORT.md', 'nu = 1.003e-6 m^2/s'],
  ['conformance/water_observatory/cube_port/design/cube-port.md', '0.211 ms a hop'],
  ['conformance/water_observatory/cube_port/design/cube-port.md', '5.70 ms a hop by that count'],
  ['conformance/water_observatory/cube_port/design/cube-on-s5.md', '(64, default), `30 checks a second` (240, desktop only)'],
  ['conformance/water_observatory/cube_port/design/world-model.md', '`2036`'],
  ['engine/crates/holon-render/src/km_world.rs', 'EQ_DEPTH_M: f32 = 500.0'],
  ['engine/crates/holon-render/src/km_world.rs', 'G_ACCEL: f32 = 9.81'],
  ['engine/crates/holon-render/src/km_world.rs', 'BASE_DT_S: f32 = 0.018'],
  ['docs/holon-draw/fluid3d.js', 'float visc = 0.015 + 0.42 * intactIce;'],
  ['docs/holon-draw/fluid3d.js', 'const gMag = 22.0 * gravG;'],
  ['docs/water-cube/index.html', 'Math.pow(0.05, state.zoom / 0.65)'],
  ['conformance/water_observatory/WORKBENCH_FSD.md', 'A kilometre of water is ~3e31 molecules'],
  ['conformance/water_observatory/WORKBENCH_FSD.md', '~9.8 MPa at 1 km, about 97'],
  ['engine/crates/holon-draw/results/ATOMS_BEFORE_AFTER.md', '6x CPU throttle'],
];
if (!HAVE_ROOT) console.log(`(no worktree at ${ROOT}: anchors skipped)`);
else for (const [p, s] of ANCHORS) {
  nChecks++;
  let ok = false;
  try { ok = readFileSync(join(ROOT, p), 'utf8').includes(s); } catch { ok = false; }
  if (!ok) nFails++;
  console.log(`ANCHOR ${ok ? 'PASS' : 'FAIL'} ${p}: "${s}"`);
}

// ------------------------------------------------------------------ A. units
head('A. Units: the cell, the frame, the site');
// Planck length and time, CODATA 2018: engine/crates/holon-closure/src/frame.rs:39-42, which names
// them "one CELL" and "one FRAME" (the engine counts in the Planck length).
const LP = 1.616255e-35;
const TP = 5.391247e-44;
const C = 299792458;                     // m/s, exact (SI)
// The cell is 4 sqrt(ln 2) / 3 Planck lengths: the step holds one word counted whole, 4 sqrt(ln 2)
// Planck lengths wide, and the cell is a third of it (lean/CIRISHolon/ClosedGroup.lean:342-369,
// cell_of_sixteen, proved inside (1.1100, 1.1101); conformance/unify/CLOSED_GROUP.md;
// papers/one_walk/one_walk.tex:1493 "1.110").
const K = 4 * Math.sqrt(Math.LN2) / 3;
const CELL = K * LP;
const FRAME = CELL / C;                  // one cell a frame is light's speed (StraightLine.lean, step 1)
// The record's frame_own is K Planck times, "a frame the same number of Planck times"
// (FRAME_SUMMARY.txt:26, :28). CODATA rounds lP and tP separately (lP / c = 5.3912464e-44 s against
// tP = 5.391247e-44 s), so the two routes part at 1.1e-7, inside lP's rounding of 5e-42 m (K x 5e-42 m / c
// = 1.9e-50 s). This script takes the cell over c, as asked; no figure below moves at five digits.
const FRAME_REC = K * TP;
const SITE = CELL / 2;                   // a reader's site is half a cell (engine/kernel/SPEC_READER.md:148)
const FPS = 1 / FRAME;
row('A.K', 'the cell in Planck lengths', K, '4 sqrt(ln 2) / 3', 'ClosedGroup.lean:342-369', 8);
row('A.cell', 'the cell, m', CELL, 'K x 1.616255e-35 m', 'frame.rs:39-40', 7);
check('the cell against FRAME_SUMMARY cell_own', CELL, 1.794161e-35, 5e-42, 'conformance/omega/FRAME_SUMMARY.txt:27');
row('A.frame', "the frame, s: the cell over c (used here); K Planck times (the record's); their ratio less 1", `${f(FRAME, 8)}; ${f(FRAME_REC, 8)}; ${f(FRAME_REC / FRAME - 1, 2)}`, 'CODATA rounds lP and tP separately', 'StraightLine.lean step 1; FRAME_SUMMARY.txt:26, :28');
check("the cell over c against frame_own, within lP's rounding (K x 5e-42 m / c)", FRAME, 5.984677e-44, K * 5e-42 / C, 'FRAME_SUMMARY.txt:28');
check('K Planck times against frame_own', FRAME_REC, 5.984677e-44, 5e-51, 'frame.rs:41-42; FRAME_SUMMARY.txt:28');
row('A.site', 'the site (a reader mark), m', SITE, 'cell / 2', 'SPEC_READER.md:148', 5);
row('A.eng', 'the engine unit below the cell, tiers', log3(K), 'log3 K: frame.rs counts in the Planck length', 'frame.rs:39-42', 4);
row('A.fps', 'frames in one second', FPS, '1 s / frame');

// ------------------------------------------------------------------ B. tiers
head("B. Tiers: the paper's tier j is 3^j cells wide and 3^j frames long");
// papers/one_walk/one_walk.tex:881-882. A reader's mark is one site, half its tier's cell, so the tier
// by mark is the tier by cell plus log3 2 = 0.6309 (SPEC_READER.md:148, :178).
const tierL = (m) => log3(m / CELL);
const tierM = (m) => log3(m / SITE);
const tierT = (s) => log3(s / FRAME);
const ANG = 1e-10;
const BOHR_A = 0.529177210903;           // Bohr radius in Å, CODATA 2018
// Density: 0.0334 molecules a cubic Å = 33.4 a cubic nm, the record's liquid-water count:
// engine/crates/holon-render/src/tip3p.rs:52 (DENSITY, "33.4 molecules per nm^3"), which lays S5a's
// slab (tip3p.rs:53-55), and standard/registry/ladder.water.json:5 ("33.4 per nm³").
const RHO = 0.0334;
const RHO_M3 = RHO * 1e30;
const a_A = Math.cbrt(1 / RHO);          // the slab's lattice spacing, 6 x 6 x 4 at a (tip3p.rs:53-55)
// S5a: 144 rigid TIP3P molecules, periodic L x L, walls at -10.815491 and 12.0 Å
// (engine/kernel/SPEC_S5.md:3-8, :27 header "18.630983 -10.815491 12.000000 144").
const L_A = 18.630983, ZLO_A = -10.815491, ZHI_A = 12.0, NMOL = 144;
const E_A = L_A / 3;                     // fluid element: one cell of the 3 x 3 x 4 partition (SPEC_S5.md:192-196)
const OH_A = 0.9572;                     // TIP3P's O-H (SPEC_S5.md:42, :81; ladder.water.json:5)
const OH957_A = 0.957;                   // the bond the design drafts use (engine/crates/holon-chem/tests/water.rs:15, "labelled context")
// RESPONSE-1's cell: 8 cells along the 432-water box of L = 44.39 bohr (RESPONSE1_PREREG.md:27;
// RESPONSE1_AMENDMENT_5.md:46, "8 cells along the wave"), the register's fluid element.
const R1BOX_A = 44.39 * BOHR_A;
const R1CELL_A = R1BOX_A / 8;
const LENGTHS = [
  ['km', '1 km', 1000, ''],
  ['m', '1 m (1 km across 1,000 px)', 1, ''],
  ['acu', '3.3333 m (1 km x 3/900, the sandbox acuity)', 1000 * 3 / 900, 'tier.rs:380-383, :692'],
  ['qm', '0.25 m (1 km across 4,000 px)', 0.25, ''],
  ['mm', '1 mm', 1e-3, ''],
  ['L', "S5a's slab L = 18.630983 Å", L_A * ANG, 'SPEC_S5.md:27'],
  ['E', 'the fluid element E = L/3 = 6.2103 Å', E_A * ANG, 'SPEC_S5.md:192-196'],
  ['a', 'the lattice spacing a = 3.1052 Å', a_A * ANG, 'tip3p.rs:52-55'],
  ['r1', "RESPONSE-1's cell, 2.9363 Å", R1CELL_A * ANG, 'RESPONSE1_PREREG.md:27'],
  ['OH', 'the O-H bond 0.9572 Å', OH_A * ANG, 'SPEC_S5.md:42'],
  ['OH957', 'the O-H bond 0.957 Å', OH957_A * ANG, 'holon-chem/tests/water.rs:15'],
  ['box54', "the reader's widest box, 54 sites = 27 cells", 27 * CELL, 'SPEC_READER.md:160-161, :429'],
];
for (const [id, name, m, src] of LENGTHS) {
  row(`B.len.${id}`, `${name}: m; cells; tier by cell (by mark)`,
    `${f(m, 6)} m; ${f(m / CELL, 5)} cells; tier ${f(tierL(m), 6)} (${f(tierM(m), 6)})`, '', src);
}
const TIMES = [
  ['step', "S5a's step, 2.5 fs", 2.5e-15, 'SPEC_S5.md:210 (DT 0.0025 ps); tip3p.rs:46'],
  ['stretch', "water's O-H stretch, 9.12 fs (3657 cm^-1)", 9.12e-15, 'CENSUS_PREREG.md:111'],
  ['check', 'a check of 8 steps, 20 fs', 20e-15, 'cube-on-s5.md:921, :963'],
  ['ps', '1 ps', 1e-12, 'tiers.fluid_element.json:211'],
  ['light', 'light across 1 km', 1000 / C, ''],
  ['drawn', 'a 60 Hz drawn frame', 1 / 60, ''],
  ['s', '1 s', 1, ''],
];
for (const [id, name, s, src] of TIMES) {
  row(`B.time.${id}`, `${name}: s; frames; tier by time`, `${f(s, 6)} s; ${f(s / FRAME, 5)} frames; tier ${f(tierT(s), 6)}`, '', src);
}
const r2 = (x) => Math.round(x * 100) / 100;
check('the O-H bond 0.9572 Å by length, to two places, against the paper-sense 51.83', r2(tierL(OH_A * ANG)), 51.83, 1e-9, 'cube-on-s5.md:996, :1169; CUBE_PORT_HANDOFF.md:98');
check('the O-H bond 0.957 Å by length against 51.8255', tierL(OH957_A * ANG), 51.8255, 5e-5, 'world-model-delta.md:444');
check('cells in 0.957 Å against 5.3340e24', OH957_A * ANG / CELL, 5.3340e24, 5e19, 'world-model-delta.md:444');
check('3^52 cells against 1.15922e-10 m', P3(52) * CELL, 1.15922e-10, 5e-16, 'world-model-delta.md:444');
check('3^51 cells against 3.86407e-11 m', P3(51) * CELL, 3.86407e-11, 5e-17, 'world-model-delta.md:444');
check('the stretch 9.12 fs by time, to two places, against 61.16', r2(tierT(9.12e-15)), 61.16, 1e-9, 'cube-on-s5.md:998, :1169; tiers-and-water.check.md:191 (F12)');
check('the stretch by time against 61.1646', tierT(9.12e-15), 61.1646, 5e-5, 'world-model-delta.md:445');
check('frames in 9.12 fs against 1.52389e29', 9.12e-15 / FRAME, 1.52389e29, 5e23, 'world-model-delta.md:445');
check('3^61 frames against 7.61092e-15 s', P3(61) * FRAME, 7.61092e-15, 5e-21, 'world-model-delta.md:445');
check('3^62 frames against 2.28328e-14 s', P3(62) * FRAME, 2.28328e-14, 5e-20, 'world-model-delta.md:445');
check("the frame of a reader one bond wide against 3.19221e-19 s", OH957_A * ANG / C, 3.19221e-19, 5e-25, 'world-model-delta.md:447');
check('the stretch in those frames against 28,569.6', 9.12e-15 / (OH957_A * ANG / C), 28569.6, 0.05, 'world-model-delta.md:447');
check('the width of a reader whose frame is one stretch against 2.7341e-6 m', C * 9.12e-15, 2.7341e-6, 5e-11, 'world-model-delta.md:447');
check('the two tiers apart against 9.3391', tierT(9.12e-15) - tierL(OH957_A * ANG), 9.3391, 5e-5, 'world-model-delta.md:447');
check("S5's 2.5 fs step by time against 59.9866", tierT(2.5e-15), 59.9866, 5e-5, 'world-model-delta.md:447');
check('a check of 20 fs, to two places, against 61.88', r2(tierT(20e-15)), 61.88, 1e-9, 'cube-on-s5.md:1169');
check('1 ps against 65.4403', tierT(1e-12), 65.4403, 5e-5, 'world-model-delta.md:447');
check('water sound 1,497 m/s under one cell a frame against 2.00262e5', C / 1497, 2.00262e5, 0.5, 'world-model-delta.md:447');
check('the same in tiers against 11.1116', log3(C / 1497), 11.1116, 5e-5, 'world-model-delta.md:447');
check('1,482 m/s in tiers against 11.1208', log3(C / 1482), 11.1208, 5e-5, 'world-model-delta.md:447');

// ------------------------------------------------------------------ C. sense (a)
head('C. Sense (a): the walk run cell by cell over a 1 km face and a 1 km cube');
const N = 1000 / CELL;
const SITE_B = 192;                      // 96 B a field site (SPEC_READER.md:81), two field buffers
const PAGE = 65536;
const RD_PAGES = 549, S5_PAGES = 489;    // SPEC_READER.md:26, :79; SPEC_S5.md:3-8
const RD_BYTES = RD_PAGES * PAGE;
check("the reader module's bytes against 35,979,264", RD_BYTES, 35979264, 0, 'SPEC_READER.md:79');
row('a.N', 'cells across 1 km', N, '1000 m / cell');
row('a.face', 'cells in the 1 km x 1 km face, one cell thick', N ** 2, 'N^2');
row('a.cube', 'cells in the 1 km cube', N ** 3, 'N^3');
row('a.faceSites', 'sites in the face (8 a cell)', 8 * N ** 2, 'a site is half a cell on each axis', 'SPEC_READER.md:148');
row('a.cubeSites', 'sites in the cube', 8 * N ** 3);
row('a.faceCF', 'cell-frames in one second of the face', N ** 2 * FPS);
row('a.cubeCF', 'cell-frames in one second of the cube', N ** 3 * FPS);
row('a.faceHops', 'cell-hops in one second of the face, five hops a frame', 5 * N ** 2 * FPS, '', 'StraightLine.lean:156-162; CubeWalk.lean:80-99');
row('a.cubeHops', 'cell-hops in one second of the cube', 5 * N ** 3 * FPS);
row('a.faceB', 'bytes for the face, 192 B a site', 8 * N ** 2 * SITE_B, '', 'SPEC_READER.md:81');
row('a.cubeB', 'bytes for the cube', 8 * N ** 3 * SITE_B);
row('a.faceMods', "the face's bytes over the reader module's", 8 * N ** 2 * SITE_B / RD_BYTES);
row('a.box', "the reader's widest box: 54 sites, 27 cells, m", 27 * CELL, '', 'SPEC_READER.md:160-161, :429');
row('a.boxes', '1 km in such boxes', 1000 / (27 * CELL));
// The prototype's rate: 15 fine hops of the side-54 four-tier stack in 98.4 ms (gates_final.txt:15,
// G-RD12); tier 1 steps once per 3 fine hops (5 hops), tier 2 once per 9 (1 hop), tier 3 not at all.
const SH4 = 54 ** 3 * 15 + 18 ** 3 * 5 + 6 ** 3;
const RATE = SH4 / 0.0984;
row('a.rate', 'prototype rate, site-hops a second (side 54, four tiers, 98.4 ms for 15 hops)', RATE, `(54^3 x 15 + 18^3 x 5 + 6^3) / 0.0984 s`, 'gates_final.txt:15', 4);
const faceFrame = 8 * N ** 2 * 5 / RATE;
row('a.faceFrameS', 'one frame of the face, hop by hop at that rate, s', faceFrame);
// The walk's age is age_own = 7.274900e60 frames (FRAME_SUMMARY.txt:31, 13.796 Gyr); n_own =
// 7.649854e60 cells (FRAME_SUMMARY.txt:29; OBJECT.md:75 "n = 7.650e60 cells") is the horizon, c/H0.
const AGE_FR = 7.274900e60, HOR_CELLS = 7.649854e60;
const MPC = 3.0856775814913673e22, H0 = 67.4e3 / MPC;   // FRAME_SUMMARY.txt:24 "h0": 67.4
check('n_own against c/H0 in cells (relative)', (C / H0 / CELL) / HOR_CELLS - 1, 0, 1e-5, 'FRAME_SUMMARY.txt:24, :29');
check('age_own in Gyr against age_gyr 13.79634', AGE_FR * FRAME / (YEAR * 1e9), 13.79634, 5e-5, 'FRAME_SUMMARY.txt:24, :31');
row('a.age', "the walk's age: frames; s; Gyr", `${f(AGE_FR, 7)} frames; ${f(AGE_FR * FRAME, 5)} s; ${f(AGE_FR * FRAME / YEAR / 1e9, 6)} Gyr`, '', 'FRAME_SUMMARY.txt:31');
row('a.hor', 'the horizon n_own in frames of light-travel, s (not the age)', HOR_CELLS * FRAME, '', 'FRAME_SUMMARY.txt:29');
row('a.faceFrameAges', 'one face frame in walk ages (age_own)', faceFrame / (AGE_FR * FRAME));
row('a.faceFrameHor', 'the same over n_own frames (the basis reader 1 used)', faceFrame / (HOR_CELLS * FRAME));
row('a.faceSecond', 'one second of the face, hop by hop, s', faceFrame * FPS);
const I32 = 2 ** 31 - 1;
row('a.beatsWord', 'the beats word at its largest (i32): beats; frames; s', `${n0(I32)} beats; ${f(I32 * 3, 5)} frames; ${f(I32 * 3 * FRAME, 5)} s`, '', 'SPEC_READER.md:91');
row('a.secBeats', 'beats in one second', FPS / 3);
row('a.hopCall', 'one rd_hop(n) call at its largest (n i32): frames; s', `${f(I32 / 5, 5)} frames; ${f(I32 / 5 * FRAME, 5)} s`, '', 'SPEC_READER.md:168-178');
let jmax = 0; while (P3(jmax + 1) <= I32) jmax++;
let jmaxU = 0; while (P3(jmaxU + 1) <= 2 ** 32 - 1) jmaxU++;
row('a.jmax', 'largest tier whose period 3^j fits the i32 period word (unsigned)', `${jmax} (${jmaxU})`, `3^19 = ${n0(P3(19))}`, 'SPEC_READER.md:105');
row('a.cpp1000', 'cells a pixel, 1 km across 1,000 px', 1 / CELL, 'S0 allocates fine only at cpp <= 1', 'engine/kernel/SPEC.md:123');
row('a.cpp4000', 'cells a pixel, 1 km across 4,000 px', 0.25 / CELL);

// ------------------------------------------------------------------ D. sense (b)
head('D. Sense (b): the reader tier at the acuity that shows 1 km');
for (const P of [1000, 4000]) {
  const mpp = 1000 / P;
  row(`b.tier${P}`, `tier showing 1 km across ${n0(P)} px, one cell (one mark) a pixel; above the reader's top tier 3`,
    `${f(tierL(mpp), 5)} (${f(tierM(mpp), 5)}); ${f(tierL(mpp) - 3, 5)} (${f(tierM(mpp) - 3, 5)})`, `log3(${mpp} m / cell)`);
}
row('b.limits', "the frozen reader tier's limits", 'tiers 0 to 3 (at most 4); side even, 2 to 54, divisible by 3^(tiers-1); period word i32, j <= 19; sides above 54 are "a tier of its own"', '', 'SPEC_READER.md:105, :160-161, :429');
const DRAWN = 1 / 60;
const dirS = (n) => n[0] ** 2 * n[1] ** 2 + n[0] ** 2 * n[2] ** 2 + n[1] ** 2 * n[2] ** 2;  // FRAME_ORIENT1_STAKE.md:27
const S_DIR = dirS([0.36, 0.48, 0.8]);
const PIN3 = 30.9561;           // d/r^3 along (0.36,0.48,0.8), one tier frame begun at a face (gates_final.txt:6; SPEC_READER.md:348)
const PIN3_2 = 855.44;          // two tiers 18 -> 6 -> 2 at r 0.005 (gates_final.txt:7)
const D2LO = 3.7106, D2HI = 5.8666;   // d/r^2 begun inside a frame, phases 8 and 2 (gates_final.txt:6)
const MIDLO = 0.72, MIDHI = 1.31;     // d/r looked at mid-frame (tier-reader/REPORT.md:14)
const KM_K = 2 * Math.PI / 1000;      // the 1 km wave, per metre
row('b.S', 'S of (0.36,0.48,0.8); 32 S, the eigenphase rate a tier frame', `${f(S_DIR, 6)}; ${f(32 * S_DIR, 6)}`, 'S = n1^2 n2^2 + n1^2 n3^2 + n2^2 n3^2', 'one_walk.tex:1402; FRAME_ORIENT1_STAKE.md:27; tier-reader/REPORT.md:64');
const TJ = {};
for (const J of [71, 72, 73, 74, 76, 77, 78, 79]) {
  const cellJ = P3(J) * CELL, siteJ = P3(J) * SITE, frameJ = P3(J) * FRAME;
  const across = 1000 / siteJ;
  const r = KM_K * P3(J - 1) * SITE;                // the 1 km wave per site of the tier below
  const kc = KM_K * cellJ;
  TJ[J] = {
    cellJ, siteJ, frameJ, across,
    faceSites: across ** 2, cubeSites: across ** 3,
    perDrawn: DRAWN / frameJ, perSec: 1 / frameJ,
    faceFrameS: across ** 2 * 5 / RATE, cubeFrameS: across ** 3 * 5 / RATE,
    r, price: PIN3 * r ** 3,
    driftWalk: (S_DIR / 6) * kc ** 3,             // per tier frame, against the walk (one_walk.tex:1402)
    driftBelow: 32 * S_DIR * r ** 3,              // per tier frame, against the view one tier below (REPORT.md:64)
  };
}
for (const J of [72, 73, 74]) {
  const t = TJ[J];
  row(`b.J${J}.size`, `tier ${J}: cell; mark (site); in px at 1,000 and 4,000 px`,
    `${f(t.cellJ, 5)} m; ${f(t.siteJ, 5)} m; cell ${f(t.cellJ, 3)} and ${f(t.cellJ * 4, 3)} px, mark ${f(t.siteJ, 3)} and ${f(t.siteJ * 4, 3)} px`);
  row(`b.J${J}.field`, `tier ${J}: sites across 1 km (over side 54); face sites, B; cube sites, B`,
    `${f(t.across, 5)} (${f(t.across / 54, 4)}); ${f(t.faceSites, 5)}, ${f(t.faceSites * SITE_B, 5)} B; ${f(t.cubeSites, 5)}, ${f(t.cubeSites * SITE_B, 5)} B`, '', 'SPEC_READER.md:81');
  row(`b.J${J}.time`, `tier ${J}: tier frame, s; tier frames a drawn frame (a second)`,
    `${f(t.frameJ, 5)} s; ${f(t.perDrawn, 5)} (${f(t.perSec, 5)})`);
  row(`b.J${J}.hop`, `tier ${J} hop by hop at the prototype's rate: face, cube a tier frame; a drawn frame; a second`,
    `${f(t.faceFrameS, 4)} s, ${f(t.cubeFrameS, 4)} s; face ${f(t.faceFrameS * t.perDrawn, 5)} s = ${f(t.faceFrameS * t.perDrawn / DAY, 4)} days, cube ${f(t.cubeFrameS * t.perDrawn, 5)} s = ${f(t.cubeFrameS * t.perDrawn / YEAR, 4)} years; face ${f(t.faceFrameS * t.perSec, 5)} s = ${f(t.faceFrameS * t.perSec / YEAR, 3)} years, cube ${f(t.cubeFrameS * t.perSec, 5)} s = ${f(t.cubeFrameS * t.perSec / YEAR, 4)} years`);
  row(`b.J${J}.price`, `tier ${J}: r on the 1 km wave; one tier frame begun at a face; inside a frame; mid-frame`,
    `r ${f(t.r, 5)}; ${f(t.price, 5)}; ${f(D2LO * t.r ** 2, 4)} to ${f(D2HI * t.r ** 2, 4)}; ${f(MIDLO * t.r, 4)} to ${f(MIDHI * t.r, 4)}`, '30.9561 r^3; 3.7106 to 5.8666 r^2; 0.72 to 1.31 r', 'gates_final.txt:6; tier-reader/REPORT.md:14');
  const dW = t.driftWalk * t.perDrawn, dB = t.driftBelow * t.perDrawn;
  row(`b.J${J}.drift`, `tier ${J}: drift on the 1 km wave against the walk a drawn frame (a second); against the view below; wavelength of 1 rad a drawn frame (against the view below)`,
    `${f(dW, 4)} rad (${f(t.driftWalk * t.perSec, 4)}); ${f(dB, 4)} rad; ${f(1000 * Math.cbrt(dW), 4)} m (${f(1000 * Math.cbrt(dB), 4)} m)`, '(S/6)(k cell_J)^3 and 32 S r^3 a tier frame', 'one_walk.tex:1402; tier-reader/REPORT.md:64');
}
check('the drift against the view below is 8/9 of the drift against the walk', TJ[73].driftBelow / TJ[73].driftWalk, 8 / 9, 1e-12, 'r = k cell_J / 6, so 32 S r^3 = (8/9)(S/6)(k cell_J)^3');
row('b.perTier', 'price per own site: tier 1 (30.9561/27); tier 2 (855.44/729); ratio', `${f(PIN3 / 27, 5)}; ${f(PIN3_2 / 729, 5)}; ${f((PIN3_2 / 729) / (PIN3 / 27), 5)}`, '', 'gates_final.txt:6-7; RIPPLES1_STAKE.md:268-278');
row('b.rem73', "RIPPLES-1's remainder at tier 73, 3^-73", P3(-73), '', 'RIPPLES1_STAKE.md:268-278');
row('b.enc', 'with the encounter on, one tier frame on a uniform state (side 18 -> 6)', '0.2207 per unit kept norm (schedules 0 and 1); 0.543 (schedule 2); 1.203e-2 with the angle tripled at mix 0.25; at mix 0 tripled 8.167e-16, a plane wave d/r 1.0906 along (0.36,0.48,0.8)', 'a record number, not computed here', 'SPEC_READER.md:409');
// The world-model draft's resolved tier: the smallest tier whose site spans px pixels (default px 6,
// world-model.md:42, :853), raised while the blocks drawn exceed cap (step 4, :63); cap runs 1 to
// rd_marks_cap() - 12 = 2036, default the largest (:40, :947); 512 is where blocks turn to the
// lighter sphere (flags = 2, :171).
function resolved(P, px, cap, dims) {
  const mpp = 1000 / P;
  let J = 0; while (P3(J) * SITE < px * mpp) J++;
  const first = J;
  const blocks = (j) => (1000 / (P3(j) * SITE)) ** dims;
  while (blocks(J) > cap) J++;
  return { first, firstBlocks: blocks(first), J, blocks: blocks(J) };
}
for (const P of [1000, 4000]) {
  const f2 = resolved(P, 6, 2036, 2), f5 = resolved(P, 6, 512, 2), c2 = resolved(P, 6, 2036, 3), c5 = resolved(P, 6, 512, 3);
  row(`b.wm${P}`, `world-model draft on ${n0(P)} px (px 6): first tier (face blocks); face at cap 2036 / 512; cube at cap 2036 / 512`,
    `${f2.first} (${n0(f2.firstBlocks)}); face ${f2.J} (${n0(f2.blocks)}) / ${f5.J} (${n0(f5.blocks)}); cube ${c2.J} (${n0(c2.blocks)}) / ${c5.J} (${n0(c5.blocks)})`, '', 'world-model.md:40, :42, :63, :171, :853, :947');
}
// The rail's re-seat (world-model.md:227, :501): side 18 is 9 cells, and a box at base b has cells of
// 3^b cells; on the free walk the same seed at a new base is the same bytes.
const b18 = log3(1000 / (9 * CELL));
const c77 = P3(77) * CELL, f77 = P3(77) * FRAME;
row('b.base', 'base at which side 18 (9 cells) spans 1 km; side 54 (27 cells)', `${f(b18, 5)}; ${f(log3(1000 / (27 * CELL)), 5)}`);
row('b.c77', "base 77: the box's cell; the box (9 cells); tier 79's and 80's cell", `${f(c77, 5)} m; ${f(9 * c77, 5)} m; ${f(P3(79) * CELL, 5)} m, ${f(P3(80) * CELL, 5)} m`);
row('b.f77', 'base 77: frame; hop; light across the box (9 frames, 45 hops); wall s at 60 hops a second', `${f(f77, 4)} s; ${f(f77 / 5, 4)} s; ${f(9 * f77, 4)} s; ${f(45 / 60, 3)} s`);
row('b.f77sec', 'one second of the base-77 walk: hops; kernel s at 0.211 ms a hop; wall days at 60 hops a second', `${f(5 / f77, 4)}; ${f(5 / f77 * 0.211e-3, 4)} s; ${f(5 / f77 / 60 / DAY, 4)} days`, '', 'cube-port.md:26, :125');
// The box's own walk against the walk at 884 m: the exact band, w(q) = arccos(cos q1 cos q2 cos q3) a
// frame (StraightLine.lean:1263-1267, wave_frame_zero; RIPPLES1_STAKE.md:50-55), on the box's lowest
// modes, q = (2 pi / 9) n. The walk at its own cell moves the same waves short of one cell a frame by
// (S/6)(k cell)^2, with k cell = |q| 3^-77 (one_walk.tex:1402).
const q0 = 2 * Math.PI / 9;
const modes = [];
for (const [nm, v] of [['(1,0,0)', [1, 0, 0]], ['(1,1,0)', [1, 1, 0]], ['(1,1,1)', [1, 1, 1]], ['(2,1,0)', [2, 1, 0]]]) {
  const q = v.map((x) => x * q0); const mag = Math.hypot(...q);
  let w = Math.acos(Math.cos(q[0]) * Math.cos(q[1]) * Math.cos(q[2]));
  if (Math.abs(mag - w) < 1e-12) w = mag;     // on an axis the band is exact: arccos(cos q) = q
  const nrm = v.map((x) => x / Math.hypot(...v));
  modes.push(`${nm}: |q| ${f(mag, 4)}, drift ${f(mag - w, 4)} rad a frame (third order ${f(dirS(nrm) / 6 * mag ** 3, 4)}), ${f(12 * (mag - w), 4)} rad a wall second, speed ${f(w / mag, 5)} c`);
  V[`b.re.${nm}`] = mag - w;
  V[`b.sp.${nm}`] = w / mag;
  V[`b.lam.${nm}`] = mag ? 2 * Math.PI / mag * c77 : Infinity;      // the mode's wavelength, m
  V[`b.walk.${nm}`] = dirS(nrm) / 6 * (mag * P3(-77)) ** 2;      // the walk's own shortfall from c on that wave
}
row('b.reseat', "base-77 box (884 m): its own walk against the walk on its lowest modes; 12 frames a wall second at 60 hops", modes.join('; '), 'w(q) = arccos(cos q1 cos q2 cos q3)', 'StraightLine.lean:1263-1267');
row('b.reseat3', 'third order along (0.36,0.48,0.8) at k cell_77 = 2 pi/9', (S_DIR / 6) * q0 ** 3, '(S/6)(2 pi/9)^3', 'one_walk.tex:1402');
// The mesh design: acuity = domain x 3/900 (tier.rs:380-383), so 300 acuity cells across and an octree
// of 9 divisions, 512 leaves across, at any domain (MESH_DESIGN.md:207-217, the 0.6 m scene).
const meshAcross = 2 ** Math.ceil(Math.log2(900 / 3));
const meshNodes = 3 * meshAcross ** 2 * 4 / 3;
row('b.mesh', "the mesh design's visible-surface claim at any domain, 1 km included: leaves across; nodes; B at 144 B", `${meshAcross}; ${f(meshNodes, 4)}; ${f(meshNodes * 144, 4)} B`, 'three faces, octree x 4/3', 'MESH_DESIGN.md:16-30, :207-217');
row('b.meshPx', "the same claim at one leaf a pixel (reader 1's scaling): 1,000 px; 4,000 px", `${f(3 * 1000 ** 2 * 4 / 3, 3)} nodes, ${f(3 * 1000 ** 2 * 4 / 3 * 144, 4)} B; ${f(3 * 4000 ** 2 * 4 / 3, 3)} nodes, ${f(3 * 4000 ** 2 * 4 / 3 * 144, 4)} B`);

// ------------------------------------------------------------------ E. sense (c)
head('E. Sense (c): water on the walk at 1 km');
const AMU = 1.66053906660e-27;            // kg, CODATA 2018
const NA = 6.02214076e23;                 // exact (SI)
const MT = 15.9994 + 1.008 + 1.008;       // amu, SPEC_S5.md:81 (mt); cube-on-s5.md:1150 (18.0154)
row('c.rho', 'density used', `0.0334 a cubic Å = 33.4 a cubic nm = ${f(RHO_M3, 4)} a cubic m; ${f(RHO_M3 * MT * AMU, 5)} kg/m^3 at mt ${f(MT, 6)} amu`, '', 'tip3p.rs:52; ladder.water.json:5; SPEC_S5.md:81');
row('c.a', 'lattice spacing a, Å', a_A, 'cbrt(1/0.0334)', 'tip3p.rs:53-55', 7);
check('6a against L', 6 * a_A, L_A, 5e-6, 'tip3p.rs:53-55; SPEC_S5.md:27');
row('c.E', 'element edge E = L/3 = 2a, Å; molecules it holds at the density', `${f(E_A, 8)}; ${f(E_A ** 3 * RHO, 6)}`, '', 'SPEC_S5.md:192-196');
row('c.liq', 'liquid in one slab, Å (144 / (L^2 rho) = 4a)', NMOL / (L_A ** 2 * RHO), '', 'SPEC_S5.md:27', 6);
row('c.gap', 'wall gap, Å; 144 molecules between the walls, a cubic Å; over the liquid count', `${f(ZHI_A - ZLO_A, 8)}; ${f(NMOL / (L_A ** 2 * (ZHI_A - ZLO_A)), 4)}; ${f(NMOL / (L_A ** 2 * (ZHI_A - ZLO_A)) / RHO, 4)}`, '', 'SPEC_S5.md:27');
const M_CUBE = 1e9 * RHO_M3;              // 1 km^3
const M_BODY = 5e8 * RHO_M3;              // the old page's water body, 1 km x 1 km x 500 m (km_world.rs:46)
const M_FACE_L = 1e6 * L_A * ANG * RHO_M3; // the face one slab thick, read as L of liquid
const FOOT = (1e13 / L_A) ** 2;           // S5a footprints over the face (1 km = 1e13 Å)
const M_FACE_FILM = FOOT * NMOL;          // the face tiled by S5a's slab, 12.42 Å of liquid each
row('c.mCube', 'molecules in the 1 km cube', M_CUBE, '1e9 m^3 x 3.34e28');
row('c.mCubeKg', 'its mass, kg', M_CUBE * MT * AMU);
row('c.mBody', "molecules in the old page's water body, 1 km x 1 km x 500 m", M_BODY, '', 'km_world.rs:46');
row('c.mFaceL', 'molecules in the 1 km x 1 km face one slab thick, read as L = 18.631 Å of liquid', M_FACE_L);
row('c.mFaceFilm', "molecules in the face tiled by S5a's slab (footprint L x L, 144 each)", M_FACE_FILM);
row('c.slabsCube', 'S5a slabs in the cube: by molecule count; L-cubes; wall boxes (L x L x 22.815 Å)', `${f(M_CUBE / NMOL, 5)}; ${f((1e13 / L_A) ** 3, 5)}; ${f(1e39 / (L_A ** 2 * (ZHI_A - ZLO_A)), 5)}`);
row('c.slabsFace', 'S5a slabs over the face: by footprint; by molecule count of L of liquid', `${f(FOOT, 5)}; ${f(M_FACE_L / NMOL, 5)}`);
row('c.elCube', 'fluid elements in the cube', (1e13 / E_A) ** 3);
row('c.elFace', 'fluid elements in the face one slab thick (L = 3E): L of liquid; 36 cells a slab over the footprints', `${f((1e13 / E_A) ** 2 * 3, 5)}; ${f(FOOT * 36, 5)}`);
// Arena limits: grain_units is u32, so no arena spans more than 4.295e9 (9.63 decades); a dense 3D
// scene fits u64 only while extent/g0 <= 2.642e6 (6.42) (engine/crates/holon-sandbox/src/tier.rs:9-11; SCAFFOLD.md:25).
const ARENA = log10(2 ** 32), ARENA3 = log10(2 ** (64 / 3));
check('one arena, decades, to two places, against 9.63', r2(ARENA), 9.63, 1e-9, 'tier.rs:9-11; SCAFFOLD.md:25');
check('a dense 3D arena, decades, to two places, against 6.42', r2(ARENA3), 6.42, 1e-9, 'tier.rs:9-11; SCAFFOLD.md:25');
row('c.elAxis', 'elements on a 1 km axis; over the dense-3D limit 2.642e6; cube elements over 2^64', `${f(1e13 / E_A, 5)}; ${f(1e13 / E_A / 2 ** (64 / 3), 4)}; ${f((1e13 / E_A) ** 3 / 2 ** 64, 4)}`);
for (const [id, nm, x] of [['E', 'the element E', E_A], ['L', "S5a's slab L", L_A], ['r1', "RESPONSE-1's cell", R1CELL_A], ['a', 'the spacing a', a_A], ['OH', 'the O-H bond', OH_A]]) {
  const c3 = log3(1e13 / x), d = log10(1e13 / x);
  row(`c.up.${id}`, `1 km over ${nm} (${f(x, 5)} Å): ratio; factor-of-3 coarsenings; decades; past one arena; past a dense 3D arena`,
    `${f(1e13 / x, 5)}; ${f(c3, 6)}; ${f(d, 5)}; ${f(d - ARENA, 3)}; ${f(d - ARENA3, 3)}`);
}
row('c.E25', 'E x 3^25 and E x 3^26, m', `${f(E_A * ANG * P3(25), 5)}; ${f(E_A * ANG * P3(26), 5)}`);
// S5a's measured cost: the release Rust exporter on the WaterMd referee path (tip3p.rs, with its
// Verlet list), 19,000 steps (6,000 at 0.5 fs, 5,000 at 1 fs, 8,000 at 2.5 fs) in 11.2 s wall, "0.59 ms a
// step"; rustc 1.95.0, x86-64, nice 19 (conformance/water_observatory/cube_port/design/s5-build.md:440-447).
// Not the kernel's: the kernel's own time a step is M10's (SCAFFOLD.md:523).
const STEP = 11.2 / 19000;
const STEP_EST = 0.5e-3;                  // the kernel's estimate (SCAFFOLD.md:508, "one S5 step is about 0.5 ms")
const STEP_JS = 24.0 / 19000;             // the scratch JavaScript mirror (SCAFFOLD.md:508, 24.0 s for 19,000 steps)
const DT = 2.5e-15;                       // SPEC_S5.md:210
const STEPS_S = 1 / DT;
row('c.step', 'S5a step: Rust measured; kernel estimate; JS mirror; Rust a molecule-step', `${f(STEP * 1e3, 5)} ms; ${f(STEP_EST * 1e3, 3)} ms; ${f(STEP_JS * 1e3, 5)} ms; ${f(STEP / NMOL * 1e6, 4)} us`, '', 's5-build.md:440-447; SCAFFOLD.md:508');
row('c.own', "one simulated second of S5a's own 144 molecules at the Rust step: s; years", `${f(STEPS_S * STEP, 5)} s; ${f(STEPS_S * STEP / YEAR, 5)} years`, '4e14 steps');
const scaled = (m, st) => (m / NMOL) * st;   // one 2.5 fs step of m molecules, linear in independent slabs
for (const [id, nm, m] of [['cube', 'the 1 km cube', M_CUBE], ['faceL', 'the face, L of liquid', M_FACE_L], ['faceFilm', "the face tiled by S5a's slab", M_FACE_FILM]]) {
  row(`c.cost.${id}`, `${nm}: one 2.5 fs step, s (years); one simulated second at 0.5895 ms, 0.5 ms and 1.263 ms a slab-step, s (years at 0.5895)`,
    `${f(scaled(m, STEP), 4)} (${f(scaled(m, STEP) / YEAR, 4)}); ${f(scaled(m, STEP) * STEPS_S, 4)}, ${f(scaled(m, STEP_EST) * STEPS_S, 4)}, ${f(scaled(m, STEP_JS) * STEPS_S, 4)} (${f(scaled(m, STEP) * STEPS_S / YEAR, 4)})`, 'molecules / 144 x the step, x 4e14');
}
const PAIRS144 = NMOL * (NMOL - 1) / 2;   // 10,296: no neighbour list, every pair i < j against R_MOL (SPEC_S5.md:42, :82-85)
row('c.pairs', 'pair tests a step as one box: 144; the face (L of liquid); the cube; the face as one box at 57.25 ns a test, s a step',
  `${n0(PAIRS144)}; ${f(M_FACE_L * (M_FACE_L - 1) / 2, 4)}; ${f(M_CUBE * (M_CUBE - 1) / 2, 4)}; ${f(M_FACE_L * (M_FACE_L - 1) / 2 * STEP / PAIRS144, 4)}`, 'the whole measured step charged to 10,296 tests', 'SPEC_S5.md:82-85');
// Memory: regions of SPEC_S5.md:59-70. R5, V5, F5, RELV5, VB5 are 432 sites x 24 B; MOL5 144 x 32;
// ELEM5 36 x 32; CAND5 144 x 48; ORDER5 144 x 4; ROW5 15 x 8; DEG5 144 x 4; MARKS5 640 x 52.
const B_MOL = 5 * 72 + 32 + 48 + 4 + 4;
const B_FIXED = 36 * 32 + 15 * 8 + 640 * 52;
const B_REG = 5 * 432 * 24 + 144 * 32 + 36 * 32 + 144 * 48 + 144 * 4 + 15 * 8 + 144 * 4 + 640 * 52;
check("S5a's regions against 99,064 B", B_REG, 99064, 0, 'SCAFFOLD.md:508; SPEC_S5.md:59-70');
const CAP = Math.floor((2 ** 32 - 486 * PAGE - B_FIXED) / B_MOL);   // pages 486-488 are S5's (SPEC_S5.md:44)
row('c.mem', 'S5a memory: B a molecule; fixed B; regions; module pages, B', `${B_MOL}; ${n0(B_FIXED)}; ${n0(B_REG)}; ${S5_PAGES}, ${n0(S5_PAGES * PAGE)}`, '', 'SPEC_S5.md:3-8, :44, :59-70');
row('c.memCube', 'S5a state for the 1 km cube: B; over one wasm32 memory (2^32 B)', `${f(M_CUBE * B_MOL, 4)}; ${f(M_CUBE * B_MOL / 2 ** 32, 4)}`);
row('c.memFace', 'S5a state for the face (L of liquid): B; as one 489-page module a slab, B', `${f(M_FACE_L * B_MOL, 4)}; ${f(M_FACE_L / NMOL * S5_PAGES * PAGE, 4)}`);
row('c.cap', 'molecules one wasm32 memory holds above S0-S4 at 448 B; a cube of them, nm; a face one L thick, nm a side; that face over the 1 km face',
  `${n0(CAP)}; ${f(Math.cbrt(CAP / RHO_M3) * 1e9, 5)}; ${f(Math.sqrt(CAP / (RHO_M3 * L_A * ANG)) * 1e9, 5)}; ${f(CAP / (RHO_M3 * L_A * ANG) / 1e6, 4)}`);
// Viscosity. The record's one read on the liquid: R3, eta(0.27 per Å) = 4.4e-4 Pa s, spread [3.9, 5.0],
// branch (a), on the engine's derived model of water (RESPONSE1_RESULTS.md:17). Water at 20 C:
// 1.002e-3 Pa s (standard/registry/ladder.drop.json:5); nu = 1.003e-6 m^2/s, c_s = 1482 m/s
// (conformance/unify/reader_explore/kinetic/REPORT.md:109). At 25 C: 0.89e-3 Pa s (RESPONSE1_RESULTS.md:156).
const ETA_R3 = 4.4e-4, ETA_W20 = 1.002e-3, ETA_W25 = 0.89e-3, NU = 1.003e-6, CS = 1482;
row('c.eta', "water's eta over R3's at 20 C and 25 C; the model's nu at 1000 kg/m^3", `${f(ETA_W20 / ETA_R3, 4)}; ${f(ETA_W25 / ETA_R3, 4)}; ${f(ETA_R3 / 1000, 3)} m^2/s`, '', 'RESPONSE1_RESULTS.md:17, :155-156; ladder.drop.json:5');
const k1 = 2 * Math.PI / L_A;              // per Å
const kKm = 2 * Math.PI / 1e13;            // per Å
const decay = (kPerA) => 1 / (NU * (kPerA * 1e10) ** 2);   // 1/(nu k^2), s; Gamma_s = eta k^2 / rho (RESPONSE1_PREREG.md:20)
row('c.k', "S5a's k1 = 2 pi/L; 2 k1; the 1 km wave; their ratio (per Å)", `${f(k1, 7)}; ${f(2 * k1, 7)}; ${f(kKm, 4)}; ${f(k1 / kKm, 4)}`, '', 'S5A_SHEAR1_STAKE.md:17-31');
row('c.decay', 'shear decay 1/(nu k^2) at water nu: k1 mode fs (steps); 1 km mode s (years, steps); ratio',
  `${f(decay(k1) * 1e15, 4)} fs (${f(decay(k1) / DT, 4)}); ${f(decay(kKm), 5)} s (${f(decay(kKm) / YEAR, 4)} years, ${f(decay(kKm) / DT, 4)}); ${f(decay(kKm) / decay(k1), 5)}`);
row('c.check140', "the record's ~140 fs at water's eta on the 432-water box (k = 2 pi/23.49 Å)", decay(2 * Math.PI / R1BOX_A) * 1e15, 'fs', 'RESPONSE1_PREREG.md:20-21', 4);
row('c.L2nu', 'L^2/nu over 1 km, s (years); over 1/(nu k^2), the factor (2 pi)^2', `${f(1e6 / NU, 4)} (${f(1e6 / NU / YEAR, 4)}); ${f((1e6 / NU) / decay(kKm), 5)}`);
const M5B = 128 * 8 * DT, F5 = 16 * 8 * DT;   // framed5's 16 frames; M5b at 32, 64, 128 frames of 8 steps (SCAFFOLD.md:590-591)
row('c.m5b', "framed5's 16 frames; M5b's 128 frames; the 1 km decay over M5b", `${f(F5 * 1e15, 4)} fs; ${f(M5B * 1e12, 4)} ps; ${f(decay(kKm) / M5B, 4)}`, '', 'SCAFFOLD.md:590-591');
for (const U of [1, 0.01]) {
  const Re = U * 1000 / NU, eK = 1000 * Re ** -0.75;
  row(`c.re${U}`, `a 1 km flow at ${U} m/s: Re; Kolmogorov length L Re^-3/4, m; in S5a widths; in elements; Kolmogorov cells in the cube`,
    `${f(Re, 4)}; ${f(eK, 4)}; ${f(eK / (L_A * ANG), 4)}; ${f(eK / (E_A * ANG), 4)}; ${f((1000 / eK) ** 3, 4)}`, '', 'kinetic/REPORT.md:109');
}
const boxes = [8000, 35000, 67000].map((n) => { const Lnm = Math.cbrt(n / 33.4); return `${n0(n)}: ${f(Lnm, 4)} nm, k_min ${f(2 * Math.PI / Lnm, 4)} per nm, ${f(n / NMOL, 4)} x 144`; });
row('c.boxes', 'boxes for eta(k -> 0) at 33.4 a cubic nm', boxes.join('; '), '', 'SEAM_NS0_REVIEW.md:83-85; RESPONSE1_PREREG.md:22-23');
row('c.8nm', 'waters in an 8 nm cube; the cube that holds 35,000', `${n0(512 * 33.4)}; ${f(Math.cbrt(35000 / 33.4), 4)} nm`, 'the record pairs "L >~ 8 nm" with "~35,000 waters"', 'RESPONSE1_PREREG.md:22-23');
row('c.r1', "RESPONSE-1's box: L in Å; its cell; k_min per Å; its density", `${f(R1BOX_A, 5)}; ${f(R1CELL_A, 5)}; ${f(2 * Math.PI / R1BOX_A, 4)}; ${f(432 / R1BOX_A ** 3, 4)} a cubic Å`, '', 'RESPONSE1_PREREG.md:27');
row('c.shear1', 'S5A-SHEAR-1 walk of 2,319,600 steps at 0.5 ms, 0.5895 ms, 1.26 ms', `${f(2319600 * STEP_EST, 5)} s; ${f(2319600 * STEP, 5)} s; ${f(2319600 * 1.26e-3, 5)} s`, '', 'S5A_SHEAR1_STAKE.md:17-31');
// km_world: 256 x 256 columns over a 1 km domain (DX 3.90625 m), 500 m deep, g 9.81, BASE_DT_S 0.018,
// dt_cfl = 0.30 DX / c_max (engine/crates/holon-render/src/km_world.rs:24, :44-47, :84, :1070).
const KW_DX = 1000 / 256, KW_H = 500, KW_G = 9.81;
const cw = Math.sqrt(KW_G * KW_H);
row('c.kw', 'km_world: gravity-wave speed; slosh 2 L/c; dt_cfl; sound across 1 km (1482 m/s); columns', `${f(cw, 5)} m/s; ${f(2000 / cw, 4)} s; ${f(0.30 * KW_DX / cw, 4)} s against 0.018; ${f(1000 / CS, 4)} s; ${n0(256 ** 2)}`, '', 'km_world.rs:24, :44-47, :84, :1070');
row('c.rhogh', 'rho g h: 1000 kg/m^3, 9.81, 500 m; 998.2, 9.80665, 1 km (atm); at the slab count 999.17 kg/m^3, 9.80665, 1 km',
  `${f(1000 * 9.81 * 500, 4)} Pa; ${f(998.2 * 9.80665 * 1000, 4)} Pa (${f(998.2 * 9.80665 * 1000 / 101325, 4)} atm); ${f(RHO_M3 * MT * AMU * 9.80665 * 1000, 4)} Pa`, 'FSD-W1 says ~9.8 MPa at 1 km, about 97 atm', 'WORKBENCH_FSD.md:79-86; km_world.rs:46-47');

// ------------------------------------------------------------------ F. sense (d)
head('F. Sense (d): the page, memory and frame time');
const PAGE_B = (RD_PAGES + S5_PAGES) * PAGE;
row('d.mem', "page memory: the reader's 549 pages and S5a's 489 (B; MiB; of a 4 GiB wasm32 memory); two reader instances", `${n0(PAGE_B)}; ${f(PAGE_B / 2 ** 20, 5)}; ${f(PAGE_B / 2 ** 32 * 100, 3)} %; ${n0(2 * RD_BYTES)}`, '', 'cube-on-s5.md:972; SPEC_READER.md:79; SPEC_S5.md:3-8');
// The walk, measured (E3, shared container, one thread): 0.211 ms a hop at L = 18, 0.505 at L = 24
// (cube-port.md:26, :524-527). Side 54: 27 x 0.211 = 5.70 ms "by that count (arithmetic, not a run)"
// (cube-port.md:528); G-RD12, four tiers, 98.4 ms for 15 hops (gates_final.txt:15); reader 1's run on
// the prototype in this workflow (proto_checks.out, not on the record): 86.0 ms for one free tier,
// 109.9 ms for four tiers with pulses on tier 0.
const HOP18 = 0.211e-3, HOP24 = 0.505e-3;
const HOP54_4 = 0.1099 / 15, HOP54_1 = 0.0860 / 15;
const HOPS54 = [['by count', 27 * HOP18], ['G-RD12 four tiers', 0.0984 / 15], ['run one free tier', HOP54_1], ['run four tiers', HOP54_4]];
row('d.hop', 'ms a hop: side 18; side 24; side 54 ' + HOPS54.map(([n]) => n).join(', '), `${f(HOP18 * 1e3, 3)}; ${f(HOP24 * 1e3, 3)}; ` + HOPS54.map(([, t]) => f(t * 1e3, 4)).join(', '), '', 'cube-port.md:26, :524-528; gates_final.txt:15');
const WALK_RATES = [1, 5, 15, 60];        // hops a second (cube-port.md:125)
const WATER_RATES = [1, 8, 64, 240];      // steps a second; 64 default, 240 desktop only (cube-on-s5.md:921)
row('d.walkLoad', 'walk kernel ms a wall second at 1, 5, 15, 60 hops a second: side 18; side 54 four tiers (run)', `${WALK_RATES.map((h) => f(h * HOP18 * 1e3, 4)).join(', ')}; ${WALK_RATES.map((h) => f(h * HOP54_4 * 1e3, 4)).join(', ')}`, '', 'cube-port.md:125');
row('d.waterLoad', 'water kernel ms a wall second at 1, 8, 64, 240 steps a second: Rust step; estimate; JS', `${WATER_RATES.map((s) => f(s * STEP * 1e3, 4)).join(', ')}; ${WATER_RATES.map((s) => f(s * STEP_EST * 1e3, 4)).join(', ')}; ${WATER_RATES.map((s) => f(s * STEP_JS * 1e3, 4)).join(', ')}`, '', 'cube-on-s5.md:921, :963-973');
const top18 = 240 * STEP + 60 * HOP18, top54 = 240 * STEP + 60 * HOP54_4, def18 = 64 * STEP + 60 * HOP18, def18e = 64 * STEP_EST + 60 * HOP18;
row('d.top', 'ms of kernel a wall second at the top desktop rates (240 steps, 60 hops): side 18; side 54 four tiers; at 64 steps and 60 hops, Rust step and estimate',
  `${f(top18 * 1e3, 4)}; ${f(top54 * 1e3, 4)}; ${f(def18 * 1e3, 4)}, ${f(def18e * 1e3, 4)}`);
row('d.worst', 'worst drawn frame at those rates: one check (8 steps) plus one hop, side 18; side 54 four tiers; a 60 Hz frame',
  `${f((8 * STEP + HOP18) * 1e3, 4)} ms; ${f((8 * STEP + HOP54_4) * 1e3, 4)} ms; ${f(1e3 / 60, 4)} ms`, '240 steps a second at 60 Hz is half a check a drawn frame; 60 hops a second is one hop');
row('d.r3model', "reader 3's model, a check and a 5-hop frame every drawn frame: side 18; side 54 by count; the rates it implies at 60 Hz",
  `${f((8 * STEP + 5 * HOP18) * 1e3, 4)} ms; ${f((8 * STEP + 5 * 27 * HOP18) * 1e3, 4)} ms; ${8 * 60} steps and ${5 * 60} hops a second against the page's 240 and 60`);
// The record's phone figures are emulation only: 390x844, 6x CPU throttle, SwiftShader
// (engine/crates/holon-draw/results/ATOMS_BEFORE_AFTER.md:52). Applied here as that regime.
const T6 = 6;
row('d.phone', '6x emulation: ms a hop side 18; side 54 one tier, four tiers (hops a second at most); ms a step and a check, estimate and Rust step; ms a wall second at 64 steps and 60 hops (estimate)',
  `${f(T6 * HOP18 * 1e3, 4)}; ${f(T6 * HOP54_1 * 1e3, 4)}, ${f(T6 * HOP54_4 * 1e3, 4)} (${f(1 / (T6 * HOP54_4), 4)}); ${f(T6 * STEP_EST * 1e3, 3)} and ${f(T6 * 8 * STEP_EST * 1e3, 3)}, ${f(T6 * STEP * 1e3, 4)} and ${f(T6 * 8 * STEP * 1e3, 4)}; ${f(T6 * def18e * 1e3, 4)}`, 'the phone is under 720 px: no 30 checks a second', 'ATOMS_BEFORE_AFTER.md:52; cube-on-s5.md:931-940');
const SPAN = log10(1000 / CELL);
row('d.span', "decades from the cell to 1 km; in arenas (dense 3D); the page's live span: the walk (1 to 27 cells) and the water (0.957 to 18.631 Å)",
  `${f(SPAN, 5)}; ${f(SPAN / ARENA, 4)} (${f(SPAN / ARENA3, 4)}); ${f(log10(27) + log10(L_A / OH957_A), 4)} = ${f(log10(27), 4)} + ${f(log10(L_A / OH957_A), 4)}`, '', 'SCAFFOLD.md:25; docs/water-cube/cube.mjs:77');
row('d.presets', "the water presets' half-widths, Å: default 1.5 a; one box a", `+inf; ${f(1.5 * a_A, 5)}; ${f(a_A, 5)}; 0`, '', 'cube-on-s5.md:583-592');
row('d.slabFrac', '1 km cube of S5a state over one wasm32 memory; the 1 km view resolves 3.333 m, the slab is smaller by; tiers below', `${f(M_CUBE * B_MOL / 2 ** 32, 4)}; ${f((10 / 3) / (L_A * ANG), 4)}; ${f(log3((10 / 3) / (L_A * ANG)), 4)}`);

// ------------------------------------------------------------------ G. the old page
head("G. The old page's numbers");
const GRID = 64;                          // docs/holon-draw/fluid3d.js:17
const VOX = 1000 / GRID;                  // if the cube is 1 km (docs/water-cube/index.html:86, "1 km³ cube")
const G_VOX = 22.0;                       // voxel/s^2 per G (fluid3d.js:133, :1107)
const VISC0 = 0.015;                      // weight toward the six-neighbour mean, a step (fluid3d.js:266-273)
const NU_W293 = 1.0016e-3 / 998.2;        // water at 293 K, m^2/s
row('g.vox', 'voxel, m; 1 G, m/s^2 and g; at 9.80665 m/s^2 the voxel and the cube, m; slosh speed-up', `${VOX}; ${f(G_VOX * VOX, 5)}, ${f(G_VOX * VOX / 9.80665, 4)}; ${f(9.80665 / G_VOX, 4)}, ${f(GRID * 9.80665 / G_VOX, 4)}; ${f(Math.sqrt(G_VOX * VOX / 9.80665), 4)}`, '', 'fluid3d.js:17, :133, :1107');
row('g.nu', 'viscosity: nu dt, voxel^2 a step; nu at 60 and 30 frames a second, m^2/s; over water at 293 K', `${f(VISC0 / 6, 3)}; ${f(VISC0 / 6 * 60 * VOX ** 2, 4)}, ${f(VISC0 / 6 * 30 * VOX ** 2, 4)}; ${f(VISC0 / 6 * 60 * VOX ** 2 / NU_W293, 4)} (water ${f(NU_W293, 5)})`, '0.015 (mean of six - u) = (0.015/6) lap u', 'fluid3d.js:266-273, :1101');
const zoomEnd = 1000 * 0.05 ** (0.64 / 0.65);
row('g.zoom', 'the cube band ends at zoom 0.64, m; decades from there and from 50 m to 4 nm', `${f(zoomEnd, 4)}; ${f(log10(zoomEnd / 4e-9), 4)}, ${f(log10(50 / 4e-9), 4)} (ratio ${f(50 / 4e-9, 3)})`, '', 'index.html:194, :345');
row('g.mW', 'mW boxes at 33.4 a cubic nm: 512, 1,000, 2,000, 4,096 molecules, nm', [512, 1000, 2000, 4096].map((n) => f(Math.cbrt(n / 33.4), 4)).join(', '), '', 'index.html:153-158');
row('g.fsd', "FSD-W1's ~3e31: the cube it fills, m; the cross-section of a 1 km column that holds it, m^2; a 1 km x 1 m^2 column; 1 km^3 over 3e31", `${f(Math.cbrt(3e31 / RHO_M3), 4)}; ${f(3e31 / RHO_M3 / 1000, 4)}; ${f(1000 * RHO_M3, 4)}; ${f(M_CUBE / 3e31, 4)}`, 'the sentence sits under the 1 km x 1 km cube', 'WORKBENCH_FSD.md:366-368');
row('g.ratio', '1 km over 3 Å', 1e13 / 3, '', 'WORKBENCH_FSD.md:420-428');

// ------------------------------------------------------------------ H. the register
head('H. The register (standard/registry/tiers.*.json), read now');
const REG = {};
if (!HAVE_ROOT) console.log(`(no worktree at ${ROOT}: the register is not read)`);
else {
  const ROWS = ['fold', 'nucleus', 'chemistry', 'molecule', 'fluid_element', 'continuum'];
  const rel = {}, standing = {};
  for (const t of ROWS) {
    const j = JSON.parse(readFileSync(join(ROOT, `standard/registry/tiers.${t}.json`), 'utf8'));
    const below = j.below || [];
    console.log(`${t}: status ${j.status}; standing ${j.standing}; below ${below.length ? below.map((b) => `${b.id} (${b.relation})`).join(', ') : 'none'}`);
    for (const b of below) rel[b.relation] = (rel[b.relation] || 0) + 1;
    standing[j.standing] = (standing[j.standing] || 0) + 1;
  }
  const fold = JSON.parse(readFileSync(join(ROOT, 'standard/registry/tiers.fold.json'), 'utf8'));
  REG.fromWalk = (fold.below || []).length; REG.fn = rel.function || 0; REG.ctx = rel.context || 0; REG.tier = standing.tier || 0;
  row('h.rel', 'relations from the walk (below the fold); function; context', `${REG.fromWalk}; ${REG.fn}; ${REG.ctx}`, '', 'standard/registry/tiers.*.json');
  row('h.standing', 'standings of the six rows', Object.entries(standing).map(([k, v]) => `${k} ${v}`).join(', '), '', 'standard/HOLON-DECL.md:171-176');
  const lw = readFileSync(join(ROOT, 'standard/registry/ladder.water.json'), 'utf8');
  row('h.ladderWater', "ladder.water.json's counts of rigid TIP3P molecules, in file order", [...lw.matchAll(/(\d+) rigid TIP3P/g)].map((m) => m[1]).join(', '), 'plain text, then carrier.state', 'ladder.water.json:5, :9');
}

// ------------------------------------------------------------------ I. the readers' figures
head("I. The four readers' figures against this script");
// stated: the reader's figure as printed; agrees within half a unit of its last digit, "last digit"
// within one and a half, "small" within 1 %, else DIFFERS.
const claims = [];
function stated(s) {
  const t = String(s).replace(/,/g, '').trim();
  const m = t.match(/^[+-]?(\d*)(?:\.(\d+))?(?:e([+-]?\d+))?$/);
  if (!m) throw new Error(`cannot parse ${s}`);
  return { x: Number(t), unit: Math.pow(10, (m[3] ? parseInt(m[3], 10) : 0) - (m[2] ? m[2].length : 0)) };
}
function claim(reader, what, s, got, note = '') {
  const { x, unit } = stated(s);
  const d = Math.abs(got - x), rel = d / Math.abs(x);
  let v;
  if (d <= 0.5 * unit * (1 + 1e-9)) v = 'agrees';
  else if (d <= 1.5 * unit) v = 'last digit';
  else if (rel < 0.01) v = `small (${(100 * rel).toPrecision(2)} %)`;
  else v = `DIFFERS (x ${f(got / x, 4)})`;
  claims.push({ reader, what, s, got, v, note });
}
const t72 = TJ[72], t73 = TJ[73], t74 = TJ[74], t79 = TJ[79];
const days = (s) => s / DAY, yrs = (s) => s / YEAR;
// Reader 1: senses (a) and (b)
[
  ['cell, m', '1.7942e-35', CELL], ['frame, s', '5.9847e-44', FRAME], ['site, m', '8.9708e-36', SITE],
  ['1 km in cells', '5.5736e37', N], ['1 km, tier by cell', '79.112', tierL(1000)], ['1 km, tier by mark', '79.743', tierM(1000)],
  ["1 km, tier in the engine's unit", '79.207', log3(1000 / LP)], ['engine unit to the cell, tiers', '0.0951', log3(K)],
  ['1 m by cell', '72.825', tierL(1)], ['1 m by mark', '73.455', tierM(1)], ['0.25 m by cell', '71.563', tierL(0.25)], ['0.25 m by mark', '72.194', tierM(0.25)],
  ['1 mm by cell', '66.537', tierL(1e-3)], ['1 mm by mark', '67.168', tierM(1e-3)],
  ['tier 73 cell, m', '1.2126', t73.cellJ], ['tier 74 mark, m', '1.8189', t74.siteJ], ['tier 72 cell, m', '0.4042', t72.cellJ],
  ['sandbox acuity, tier by cell', '73.920', tierL(10 / 3)], ['sandbox acuity, tier by mark', '74.551', tierM(10 / 3)],
  ['frames in 1 s', '1.6709e43', FPS], ['1 s, tier', '90.591', tierT(1)], ['frames in 1/60 s', '2.7849e41', FPS / 60], ['1/60 s, tier', '86.864', tierT(1 / 60)],
  ['light across 1 km, s', '3.3356e-6', 1000 / C], ['crossings a drawn frame', '4996.5', C / 1000 / 60], ['at 0.255122', '1274.7', C / 1000 / 60 * 0.255122],
  ['tiers, 1 km to a drawn frame', '7.752', tierT(1 / 60) - tierL(1000)], ['tiers, 1 km to a second', '11.479', tierT(1) - tierL(1000)], ["tiers, tier 73's frame to a drawn frame", '13.864', log3(t73.perDrawn)],
  ['face cells', '3.1065e75', N ** 2], ['cube cells', '1.7315e113', N ** 3], ['face cell-frames a second', '5.1908e118', N ** 2 * FPS], ['cube cell-frames a second', '2.8932e156', N ** 3 * FPS],
  ['face hops a second', '2.5954e119', 5 * N ** 2 * FPS], ['cube hops a second', '1.4466e157', 5 * N ** 3 * FPS],
  ['face bytes', '4.7716e78', 8 * N ** 2 * SITE_B], ['cube bytes', '2.6595e116', 8 * N ** 3 * SITE_B], ['face over the module', '1.3262e71', 8 * N ** 2 * SITE_B / RD_BYTES],
  ['box 54, m', '4.8442e-34', 27 * CELL], ['1 km in boxes', '2.0643e36', 1000 / (27 * CELL)],
  ['prototype rate', '2.430e7', RATE], ['rate, four tiers with pulses (109.9 ms)', '2.176e7', SH4 / 0.1099], ['rate, one free tier (86.0 ms)', '2.747e7', 54 ** 3 * 15 / 0.0860],
  ['face frame hop by hop, s', '5.1137e69', faceFrame, 'the reader divided by the rounded 2.430e7; the gate file gives ' + f(RATE, 6)],
  ["the walk's age, s (reader: 7.650e60 frames)", '4.5783e17', AGE_FR * FRAME, 'record: age_own 7.274900e60 frames (FRAME_SUMMARY.txt:31); 7.650e60 is n_own, the horizon in cells'],
  ['face frame in walk ages', '1.1169e52', faceFrame / (AGE_FR * FRAME), 'on the age_own basis; on n_own it is ' + f(faceFrame / (HOR_CELLS * FRAME), 5)],
  ['face second hop by hop, s', '8.5438e112', faceFrame * FPS],
  ['beats word, s', '3.8556e-34', I32 * 3 * FRAME], ['beats in a second', '5.5698e42', FPS / 3], ['rd_hop call, frames', '4.2950e8', I32 / 5], ['rd_hop call, s', '2.5704e-35', I32 / 5 * FRAME],
  ['largest j, signed', '19', jmax], ['largest j, unsigned', '20', jmaxU],
  ['tiers above tier 3, 1,000 px by cell', '69.825', tierL(1) - 3], ['tiers above tier 3, 4,000 px by mark', '69.194', tierM(0.25) - 3],
  ['tier 73 sites across', '1649.4', t73.across], ['tier 73 over side 54', '30.54', t73.across / 54], ['tier 73 face sites', '2.7204e6', t73.faceSites], ['tier 73 face B', '5.2232e8', t73.faceSites * SITE_B],
  ['tier 73 cube sites', '4.4869e9', t73.cubeSites], ['tier 73 cube B', '8.6149e11', t73.cubeSites * SITE_B],
  ['tier 74 sites across', '549.8', t74.across], ['tier 74 face B', '5.8035e7', t74.faceSites * SITE_B], ['tier 74 cube B', '3.1907e10', t74.cubeSites * SITE_B],
  ['tier 72 sites across', '4948.1', t72.across], ['tier 72 face B', '4.7009e9', t72.faceSites * SITE_B], ['tier 72 cube B', '2.3260e13', t72.cubeSites * SITE_B],
  ['tier 72 frames a drawn frame', '1.2362e7', t72.perDrawn], ['tier 73 frames a drawn frame', '4.1206e6', t73.perDrawn], ['tier 74 frames a drawn frame', '1.3735e6', t74.perDrawn],
  ['tier 79 frames a drawn frame', '5652.3', t79.perDrawn], ['tier 73 frames a second', '2.4723e8', t73.perSec],
  ['tier 73 face, s a tier frame', '0.560', t73.faceFrameS], ['tier 73 cube, s a tier frame', '923', t73.cubeFrameS],
  ['tier 73 face, s a drawn frame', '2.3063e6', t73.faceFrameS * t73.perDrawn], ['tier 73 face, days a drawn frame', '26.7', days(t73.faceFrameS * t73.perDrawn)],
  ['tier 73 cube, s a drawn frame', '3.8040e9', t73.cubeFrameS * t73.perDrawn], ['tier 73 cube, years a drawn frame', '120.5', yrs(t73.cubeFrameS * t73.perDrawn)],
  ['tier 73 face, years a second', '4.39', yrs(t73.faceFrameS * t73.perSec)], ['tier 73 cube, years a second', '7232', yrs(t73.cubeFrameS * t73.perSec)],
  ['tier 74 face, s a drawn frame', '8.5420e4', t74.faceFrameS * t74.perDrawn], ['tier 74 cube, s a drawn frame', '4.6963e7', t74.cubeFrameS * t74.perDrawn],
  ['tier 72 face, s a drawn frame', '6.2271e7', t72.faceFrameS * t72.perDrawn],
  ['tier 73, r on the 1 km wave', '1.270e-3', t73.r],
  ['tier 73 price, pin x r^3 at the exact r', '6.3412e-8', t73.price, 'the run read d/r^3 30.956 to 30.960 at r rounded to 1.270e-3: pin x 1.270e-3^3 = ' + f(PIN3 * 1.270e-3 ** 3, 5)],
  ['tier 72 price', '2.3479e-9', t72.price, "the run's d/r^3 at a rounded r, against the pin at the exact r"], ['tier 74 price', '1.7109e-6', t74.price, 'the same'],
  ['tier 73 inside a frame, low', '5.983e-6', D2LO * t73.r ** 2], ['tier 73 inside a frame, high', '9.460e-6', D2HI * t73.r ** 2],
  ['tier 73 mid-frame, low', '9.143e-4', MIDLO * t73.r], ['tier 73 mid-frame, high', '1.663e-3', MIDHI * t73.r],
  ['S', '0.26026', S_DIR], ['32 S', '8.3283', 32 * S_DIR],
  ['drift tier 73 a drawn frame', '0.0790', t73.driftWalk * t73.perDrawn], ['drift tier 72', '0.00878', t72.driftWalk * t72.perDrawn], ['drift tier 74', '0.711', t74.driftWalk * t74.perDrawn],
  ['drift tier 73 a second', '4.74', t73.driftWalk * t73.perSec],
  ['against the view below, tier 73', '0.0704', t73.driftBelow * t73.perDrawn, 'the reader used the measured 8.345 r^3; 32 S = 8.3283 gives this'],
  ['1 rad wavelength, tier 73, m', '429.2', 1000 * Math.cbrt(t73.driftWalk * t73.perDrawn)], ['1 rad wavelength, tier 74, m', '892.7', 1000 * Math.cbrt(t74.driftWalk * t74.perDrawn)],
  ['1 rad wavelength, tier 72, m', '206.3', 1000 * Math.cbrt(t72.driftWalk * t72.perDrawn)],
  ['price per own site, tier 1', '1.1465', PIN3 / 27], ['tier 2', '1.1734', PIN3_2 / 729], ['their ratio', '1.0235', (PIN3_2 / 729) / (PIN3 / 27)], ['3^-73', '1.480e-35', P3(-73)],
  ['cells a pixel, 1,000 px', '5.5736e34', 1 / CELL], ['cells a pixel, 4,000 px', '1.3934e34', 0.25 / CELL],
  ['world-model tier, 1,000 px', '76', resolved(1000, 6, 1e300, 2).first], ['world-model tier, 4,000 px', '74', resolved(4000, 6, 1e300, 2).first],
  ['tier 76 sites across', '61.1', TJ[76].across], ['tier 76 face blocks', '3732', TJ[76].across ** 2],
  ['face at the cap (512 and 2036 alike)', '77', resolved(1000, 6, 2036, 2).J], ['its blocks', '415', resolved(1000, 6, 2036, 2).blocks],
  ['cube at the cap', '78', resolved(1000, 6, 2036, 3).J], ['its blocks', '313', resolved(1000, 6, 2036, 3).blocks],
  ['mesh at one leaf a pixel, 1,000 px, nodes', '4e6', 3 * 1000 ** 2 * 4 / 3], ['its bytes', '5.76e8', 3 * 1000 ** 2 * 4 / 3 * 144],
].forEach(([w, s, g, n]) => claim('R1', w, s, g, n));
// Reader 2: sense (c)
const WR = 1e12 / (MT * 1e-3) * NA;      // 1e12 kg over 18.0154 g/mol
[
  ['molecules in 1 km^3', '3.34e37', M_CUBE], ['by mass (1e12 kg)', '3.343e37', WR], ["the page's water body", '1.67e37', M_BODY],
  ['1 km^3 over 3e31', '1.11e6', M_CUBE / 3e31], ['the cube 3e31 fills, m', '9.65', Math.cbrt(3e31 / RHO_M3)],
  ['1 km over L', '5.367e11', 1e13 / L_A], ['its decades', '11.73', log10(1e13 / L_A)], ['its paper tiers', '24.58', log3(1e13 / L_A)],
  ['decades past one arena', '2.10', log10(1e13 / L_A) - ARENA], ['past a dense 3D arena', '5.31', log10(1e13 / L_A) - ARENA3],
  ['1 km^3 over 144', '2.32e35', M_CUBE / NMOL], ['footprints over the face', '2.881e23', FOOT], ['their molecules', '4.15e25', M_FACE_FILM], ['a film as liquid, nm', '1.242', NMOL / (L_A ** 2 * RHO) / 10],
  ['an element holds', '8.0', E_A ** 3 * RHO], ['elements in 1 km^3', '4.175e36', (1e13 / E_A) ** 3], ['in the water body', '2.09e36', (1e13 / E_A) ** 3 / 2],
  ['decades above E', '12.21', log10(1e13 / E_A)], ['paper tiers above E', '25.58', log3(1e13 / E_A)],
  ["RESPONSE-1's cell, Å", '2.936', R1CELL_A], ['1 km in those cells', '3.41e12', 1e13 / R1CELL_A], ['their decades', '12.53', log10(1e13 / R1CELL_A)], ['their tiers', '26.27', log3(1e13 / R1CELL_A)],
  ['the box k_min, per Å', '0.2675', 2 * Math.PI / R1BOX_A],
  ['1 s of 1 km^3 at 0.5 ms, s', '4.6e46', scaled(M_CUBE, STEP_EST) * STEPS_S], ['in years', '1.47e39', yrs(scaled(M_CUBE, STEP_EST) * STEPS_S)],
  ['8,000 waters, nm', '6.21', Math.cbrt(8000 / 33.4)], ['k_min, per nm', '1.01', 2 * Math.PI / Math.cbrt(8000 / 33.4)],
  ['35,000 waters, nm', '10.16', Math.cbrt(35000 / 33.4)], ['k_min', '0.62', 2 * Math.PI / Math.cbrt(35000 / 33.4)],
  ['67,000 waters, nm', '12.61', Math.cbrt(67000 / 33.4)], ['k_min', '0.498', 2 * Math.PI / Math.cbrt(67000 / 33.4)],
  ['8,000 over 144', '55.6', 8000 / NMOL], ['67,000 over 144', '465', 67000 / NMOL],
  ['k1, per Å', '0.33724', k1], ['the 1 km wave, per Å', '6.283e-13', kKm], ['their ratio', '5.37e11', k1 / kKm],
  ["water's eta over R3's, 20 C", '2.28', ETA_W20 / ETA_R3], ['25 C', '2.02', ETA_W25 / ETA_R3], ["the model's nu", '4.4e-7', ETA_R3 / 1000],
  ['Re at 1 m/s', '1.0e9', 1000 / NU], ['Re at 1 cm/s', '1.0e7', 10 / NU],
  ['Kolmogorov at 1 m/s, mm', '0.18', 1e6 * (1000 / NU) ** -0.75], ['at 1 cm/s, mm', '5.6', 1e6 * (10 / NU) ** -0.75],
  ['in S5a widths, 1 m/s', '9.6e4', 1000 * (1000 / NU) ** -0.75 / (L_A * ANG)], ['1 cm/s', '3.0e6', 1000 * (10 / NU) ** -0.75 / (L_A * ANG)],
  ['L^2/nu, s', '1.0e12', 1e6 / NU], ['L^2/nu, years', '3.16e4', yrs(1e6 / NU), 'printed as 31,600'],
  ['gravity-wave speed, m/s', '70.0', cw], ['sound across 1 km, s', '0.675', 1000 / CS], ['rho g h at 500 m, Pa', '4.905e6', 1000 * 9.81 * 500],
  ['1 km in cells', '5.574e37', N], ['the film in cells', '1.038e26', L_A * ANG / CELL], ['its tier', '54.53', tierL(L_A * ANG)],
  ['2.5 fs in frames', '4.177e28', DT / FRAME], ['its tier', '59.99', tierT(DT)], ['1 s, tier', '90.59', tierT(1)], ['frame of the 1 km tier, us', '3.34', 1e9 / C],
  ['self-diffusion over water', '0.28', 6.5e-10 / 2.3e-9, "2.3e-9 m^2/s is the reader's typed literature value"],
].forEach(([w, s, g, n]) => claim('R2', w, s, g, n));
if (HAVE_ROOT) { claim('R2', 'relations from the walk', '0', REG.fromWalk); claim('R2', 'function relations', '2', REG.fn); claim('R2', 'context relations', '3', REG.ctx); }
// Reader 3: senses (c) and the cost side of (d)
const LIQ = NMOL / (L_A ** 2 * RHO);
[
  ['a, Å', '3.105164', a_A], ['E, Å', '6.2103277', E_A], ['E holds', '8.00000', E_A ** 3 * RHO], ['liquid, Å', '12.4207', LIQ], ['wall gap, Å', '22.815491', ZHI_A - ZLO_A],
  ['mass density, kg/m^3', '999.17', RHO_M3 * MT * AMU],
  ['molecules in the cube', '3.340e37', M_CUBE], ['its mass, kg', '9.992e11', M_CUBE * MT * AMU], ["km_world's 500 m", '1.670e37', M_BODY],
  ['face one slab thick (L of liquid)', '6.223e25', M_FACE_L],
  ['footprints', '2.881e23', FOOT], ['their molecules', '4.148e25', M_FACE_FILM], ['slabs by molecule count, face', '4.321e23', M_FACE_L / NMOL],
  ['slabs by molecule count, cube', '2.319e35', M_CUBE / NMOL], ['L-cubes', '1.546e35', (1e13 / L_A) ** 3], ['wall boxes', '1.263e35', 1e39 / (L_A ** 2 * (ZHI_A - ZLO_A))],
  ['elements, cube', '4.175e36', (1e13 / E_A) ** 3], ['elements, face', '7.778e24', (1e13 / E_A) ** 2 * 3], ['36 a slab over the face', '1.037e25', FOOT * 36],
  ['coarsenings from E', '25.5845', log3(1e13 / E_A)], ['E 3^25, m', '526.19', E_A * ANG * P3(25)], ['E 3^26, m', '1578.6', E_A * ANG * P3(26)], ['coarsenings from L', '24.5845', log3(1e13 / L_A)],
  ['decades from E', '12.207', log10(1e13 / E_A)], ['from a', '12.508', log10(1e13 / a_A)], ['from the O-H bond', '13.019', log10(1e13 / OH_A)],
  ['elements an axis', '1.6102e12', 1e13 / E_A], ['over the dense-3D limit', '6.095e5', 1e13 / E_A / 2 ** (64 / 3)], ['cube elements over 2^64', '2.263e17', (1e13 / E_A) ** 3 / 2 ** 64],
  ['decades past one arena, from E', '2.58', log10(1e13 / E_A) - ARENA, 'from the rounded 12.21 - 9.63'],
  ['tier of the O-H bond', '51.826', tierL(OH_A * ANG)], ['of a', '52.897', tierL(a_A * ANG)], ['of E', '53.528', tierL(E_A * ANG)], ['of L', '54.528', tierL(L_A * ANG)], ['of 1 km', '79.112', tierL(1000)],
  ['27 cells, m', '4.84423e-34', 27 * CELL], ['2.5 fs tier', '59.987', tierT(DT)], ['1 s tier', '90.591', tierT(1)],
  ['step, ms', '0.5895', STEP * 1e3], ['JS step, ms', '1.263', STEP_JS * 1e3], ['a molecule-step, us', '4.094', STEP / NMOL * 1e6],
  ["1 s of S5a's own, s", '2.358e11', STEPS_S * STEP], ['in years', '7472', yrs(STEPS_S * STEP)],
  ['face step, s', '2.547e20', scaled(M_FACE_L, STEP)], ['in years', '8.072e12', yrs(scaled(M_FACE_L, STEP))], ['face step by footprint, s', '1.698e20', scaled(M_FACE_FILM, STEP)],
  ['cube step, s', '1.367e32', scaled(M_CUBE, STEP)], ['in years', '4.333e24', yrs(scaled(M_CUBE, STEP))],
  ['1 s of the face, s', '1.019e35', scaled(M_FACE_L, STEP) * STEPS_S], ['1 s of the cube, s', '5.469e46', scaled(M_CUBE, STEP) * STEPS_S],
  ['pairs, face', '1.936e51', M_FACE_L * (M_FACE_L - 1) / 2], ['pairs, cube', '5.578e74', M_CUBE * (M_CUBE - 1) / 2], ['the face as one box, s a step', '1.108e44', M_FACE_L * (M_FACE_L - 1) / 2 * STEP / PAIRS144],
  ['B a molecule', '448', B_MOL], ['state B a molecule', '392', 5 * 72 + 32], ['all regions a molecule', '687.944', B_REG / NMOL], ['fixed B', '34552', B_FIXED], ['regions B', '99064', B_REG],
  ['face B', '2.788e28', M_FACE_L * B_MOL], ['cube B', '1.496e40', M_CUBE * B_MOL], ['face as modules, B', '1.385e31', M_FACE_L / NMOL * S5_PAGES * PAGE], ['at 3 pages a slab, B', '8.496e28', M_FACE_L / NMOL * 3 * PAGE],
  ['one memory holds, molecules', '9515808', CAP], ['a cube of them, nm', '65.80', Math.cbrt(CAP / RHO_M3) * 1e9], ['a face L thick, nm', '391.0', Math.sqrt(CAP / (RHO_M3 * L_A * ANG)) * 1e9],
  ['of the 1 km face', '1.529e-19', CAP / (RHO_M3 * L_A * ANG) / 1e6], ['the face over it', '6.539e18', 1e6 / (CAP / (RHO_M3 * L_A * ANG))],
  ['1 km decay, s', '2.5255e10', decay(kKm)], ['in years', '800.3', yrs(decay(kKm))], ['in steps', '1.010e25', decay(kKm) / DT],
  ['k1 decay, fs', '87.66', decay(k1) * 1e15], ['in steps', '35.06', decay(k1) / DT], ['their ratio', '2.8809e23', decay(kKm) / decay(k1)],
  ["framed5's 16 frames, fs", '320', F5 * 1e15], ["M5b's 128, ps", '2.56', M5B * 1e12], ['1 km decay over M5b', '9.865e21', decay(kKm) / M5B],
  ['Re', '9.970e8', 1000 / NU], ['Kolmogorov, m', '1.782e-4', 1000 * (1000 / NU) ** -0.75], ['in elements', '2.870e5', 1000 * (1000 / NU) ** -0.75 / (E_A * ANG)],
  ['Kolmogorov cells in the cube', '1.766e20', (1000 / (1000 * (1000 / NU) ** -0.75)) ** 3],
  ['a check, Rust, ms', '4.716', 8 * STEP * 1e3], ['a check, JS, ms', '10.11', 8 * STEP_JS * 1e3],
  ['8 checks a second, ms', '37.73', 64 * STEP * 1e3], ['30 checks a second, ms', '141.5', 240 * STEP * 1e3], ['60 checks a second, ms', '282.9', 480 * STEP * 1e3],
  ['water a wall second at 60 checks, ps', '1.200', 60 * 8 * DT * 1e12],
  ['desktop frame, L = 18, ms', '5.771', (8 * STEP + 5 * HOP18) * 1e3, 'its own load model: a check and 5 hops every drawn frame'], ['desktop frame, side 54, ms', '33.22', (8 * STEP + 5 * 27 * HOP18) * 1e3, 'same model; the reader took the rounded 5.70 ms a hop, 27 x 0.211 = 5.697'],
  ['page memory, B', '68026368', PAGE_B], ['in MiB', '64.875', PAGE_B / 2 ** 20],
].forEach(([w, s, g, n]) => claim('R3', w, s, g, n));
// Reader 4: sense (d) and the history
const RHO293 = 998.2 / (18.01528e-3) * NA;  // a cubic metre at 998.2 kg/m^3, 293 K (the reader's literature value)
const f77s = 5 / f77;
[
  ['molecules in 1 km^3 at 998.2 kg/m^3', '3.337e37', 1e9 * RHO293], ['a cubic metre', '3.3368e28', RHO293], ['the half cube', '1.668e37', 5e8 * RHO293], ['its Mt', '499', 5e8 * 998.2 / 1e9],
  ['3e31 fills, m^3', '899', 3e31 / RHO293], ['a 1 km x 1 m^2 column', '3.34e31', 1000 * RHO293], ['1 km^3 over 3e31', '1.11e6', 1e9 * RHO293 / 3e31],
  ['1 km in cells', '5.574e37', N], ['in sites', '1.115e38', 2 * N], ['1 km tier', '79.11', tierL(1000)],
  ["tier 79's cell, m", '884.0', P3(79) * CELL], ["tier 80's, m", '2651.9', P3(80) * CELL], ['the frame at 1 km, us', '3.336', 1e9 / C],
  ['base for side 18', '77.11', b18], ['base-77 cell, m', '98.22', c77], ['the box, m', '884.0', 9 * c77],
  ['base-77 frame, s', '3.276e-7', f77], ['hop, s', '6.553e-8', f77 / 5], ['light across the box, us', '2.949', 9 * f77 * 1e6], ['wall s at 60 hops a second', '0.75', 45 / 60],
  ['hops in a base-77 second', '1.526e7', f77s], ['kernel s at 0.211 ms', '3220', f77s * HOP18], ['wall days at 60 hops a second', '2.94', f77s / 60 / DAY],
  ['acuity at 1 km, m', '3.333', 10 / 3], ['its tier', '73.92', tierL(10 / 3)], ['the slab smaller by', '1.789e9', (10 / 3) / (L_A * ANG)], ['tiers below', '19.39', log3((10 / 3) / (L_A * ANG))],
  ['slab tier', '54.53', tierL(L_A * ANG)], ['tiers to 1 km', '24.58', log3(1e13 / L_A)], ['decades', '11.73', log10(1e13 / L_A)], ['slabs a side', '5.367e11', 1e13 / L_A],
  ['slabs by count at 998.2', '2.317e35', 1e9 * RHO293 / NMOL],
  ['elements a side', '1.610e12', 1e13 / E_A], ['elements in all', '4.175e36', (1e13 / E_A) ** 3],
  ['1 km^3 of state, B', '1.495e40', 1e9 * RHO293 * B_MOL], ['wasm32 memories', '3.48e30', 1e9 * RHO293 * B_MOL / 2 ** 32], ['at 3 pages a slab, B', '4.556e40', 1e9 * RHO293 / NMOL * 3 * PAGE],
  ['one memory holds (all 489 pages off)', '9.515e6', (PAGE - S5_PAGES) * PAGE / B_MOL], ['a cube of them, nm', '65.82', Math.cbrt((PAGE - S5_PAGES) * PAGE / B_MOL / RHO293) * 1e9],
  ['1 km over that cube', '1.519e10', 1000 / Math.cbrt((PAGE - S5_PAGES) * PAGE / B_MOL / RHO293)],
  ['page memory, % of 4 GiB', '1.58', PAGE_B / 2 ** 32 * 100], ['two readers, B', '71958528', 2 * RD_BYTES],
  ['slab density, a cubic Å', '0.01818', NMOL / (L_A ** 2 * (ZHI_A - ZLO_A))], ['over liquid at 293 K', '0.545', NMOL / (L_A ** 2 * (ZHI_A - ZLO_A)) / (RHO293 * 1e-30)], ['liquid at 293 K, a cubic Å', '0.03337', RHO293 * 1e-30],
  ['1 s of S5a, years at 0.5 ms', '6338', yrs(STEPS_S * STEP_EST)], ['at 0.59 ms', '7478', yrs(STEPS_S * 0.59e-3)], ['wall years at 64 steps a second', '198051', yrs(STEPS_S / 64)],
  ['load at the defaults, ms a wall second', '44.66', def18e * 1e3, '60 hops at 0.211 ms and 64 steps at the 0.5 ms estimate'], ['water at 240 steps, ms', '120', 240 * STEP_EST * 1e3],
  ['side 54 one tier, ms a hop', '5.733', HOP54_1 * 1e3], ['four tiers', '7.327', HOP54_4 * 1e3], ['at 60 hops, ms a second', '440', 60 * HOP54_4 * 1e3],
  ['6x: side 18, ms a hop', '1.27', T6 * HOP18 * 1e3], ['6x: side 54 one tier', '34.4', T6 * HOP54_1 * 1e3], ['6x: four tiers', '44.0', T6 * HOP54_4 * 1e3],
  ['6x: hops a second at most', '22.75', 1 / (T6 * HOP54_4)], ['6x: ms a step (estimate)', '3', T6 * STEP_EST * 1e3], ['6x: ms a check', '24', T6 * 8 * STEP_EST * 1e3], ['6x: defaults, ms a second', '268', T6 * def18e * 1e3],
  ['decades, cell to 1 km', '37.75', SPAN], ['arenas', '3.92', SPAN / ARENA], ['dense arenas', '5.88', SPAN / ARENA3], ['1 km over 3 Å, decades', '12.52', log10(1e13 / 3)],
  ['live span, decades', '2.72', log10(27) + log10(L_A / OH957_A)], ['the walk', '1.43', log10(27)], ['the water', '1.29', log10(L_A / OH957_A)],
  ['voxel, m', '15.625', VOX], ['1 G, m/s^2', '343.75', G_VOX * VOX], ['in g', '35.05', G_VOX * VOX / 9.80665], ['voxel at 9.807 m/s^2, m', '0.4458', 9.80665 / G_VOX], ['the cube, m', '28.53', GRID * 9.80665 / G_VOX],
  ['slosh speed-up', '5.92', Math.sqrt(G_VOX * VOX / 9.80665)],
  ['nu dt, voxel^2 a step', '0.0025', VISC0 / 6], ['nu at 60 frames a second, m^2/s', '36.6', VISC0 / 6 * 60 * VOX ** 2], ['over water', '3.65e7', VISC0 / 6 * 60 * VOX ** 2 / NU_W293], ['water nu at 293 K', '1.0034e-6', NU_W293],
  ['nu at 30 frames a second', '18.3', VISC0 / 6 * 30 * VOX ** 2],
  ['km_world c, m/s', '70.04', cw], ['dt_cfl, s', '0.01673', 0.30 * KW_DX / cw], ['slosh, s', '28.56', 2000 / cw],
  ['the cube band ends, m', '52.4', zoomEnd], ['50 m / 4 nm', '1.25e10', 50 / 4e-9], ['decades', '10.10', log10(50 / 4e-9)],
  ['mW 1,000 at 33.368 a cubic nm, nm', '3.11', Math.cbrt(1000 / (RHO293 * 1e-27))], ['mW 4,096, nm', '4.97', Math.cbrt(4096 / (RHO293 * 1e-27))],
  ['rho g h at 1 km, MPa', '9.789', 998.2 * 9.80665 * 1000 / 1e6], ['in atm', '96.61', 998.2 * 9.80665 * 1000 / 101325],
].forEach(([w, s, g, n]) => claim('R4', w, s, g, n));

const tally = {};
for (const c of claims) {
  const key = c.v.split(' ')[0];
  tally[key] = (tally[key] || 0) + 1;
  console.log(`${c.reader} | ${c.what} | stated ${c.s} | script ${f(c.got, 6)} | ${c.v}${c.note ? ` | ${c.note}` : ''}`);
}
console.log(`\nclaims: ${claims.length}; ` + Object.entries(tally).map(([k, v]) => `${k} ${v}`).join(', '));
console.log('rows that do not agree:');
for (const c of claims.filter((c) => c.v !== 'agrees')) console.log(`  ${c.reader} | ${c.what} | stated ${c.s} | script ${f(c.got, 6)} | ${c.v}${c.note ? ` | ${c.note}` : ''}`);

// ------------------------------------------------------------------ J. headline
head('J. Headline numbers, by sense');
console.log(`(a) 1 km is ${f(N, 5)} cells: the face ${f(N ** 2, 5)} cells, the cube ${f(N ** 3, 5)}; a second is ${f(FPS, 5)} frames. One face frame hop by hop at the prototype's ${f(RATE, 4)} site-hops a second takes ${f(faceFrame, 4)} s, ${f(faceFrame / (AGE_FR * FRAME), 4)} walk ages; the face needs ${f(8 * N ** 2 * SITE_B, 4)} B against the reader's ${n0(RD_BYTES)} B.`);
console.log(`(b) The tier that shows 1 km: ${f(tierL(1), 5)} by cell on 1,000 px, ${f(tierL(0.25), 5)} on 4,000 px, against the frozen reader's tiers 0 to 3, side <= 54 and period word j <= ${jmax}. Tier 73 is ${f(t73.across, 5)} sites across (${f(t73.across / 54, 4)} x side 54); hop by hop a drawn frame of its face takes ${f(days(t73.faceFrameS * t73.perDrawn), 3)} days. One tier frame on the 1 km wave costs ${f(t73.price, 4)} (free walk, begun at a face); the tier's own walk drifts ${f(t73.driftWalk * t73.perDrawn, 3)} rad a drawn frame; with the encounter on the map is open at 0.2207. A tier-0 box re-seated at base 77 (${f(9 * c77, 4)} m) moves its lowest (1,1,0) and (1,1,1) modes at ${f(V['b.sp.(1,1,0)'], 4)} c and ${f(V['b.sp.(1,1,1)'], 4)} c.`);
console.log(`(c) 1 km^3 holds ${f(M_CUBE, 4)} molecules at 33.4 a cubic nm: ${f(M_CUBE / NMOL, 4)} S5a slabs, ${f((1e13 / E_A) ** 3, 4)} fluid elements, ${f(log3(1e13 / E_A), 6)} factor-of-3 coarsenings above the element (${f(log10(1e13 / E_A), 4)} decades against one arena's ${f(ARENA, 3)}). One simulated second at the measured 0.5895 ms a slab-step: ${f(scaled(M_CUBE, STEP) * STEPS_S, 4)} s for the cube, ${f(scaled(M_FACE_L, STEP) * STEPS_S, 4)} s for the face one slab thick. A 1 km shear mode decays in ${f(yrs(decay(kKm)), 4)} years at water's nu; S5a's k1 mode in ${f(decay(k1) * 1e15, 4)} fs.` + (HAVE_ROOT ? ` Register: ${REG.fromWalk} relations from the walk, ${REG.fn} function, ${REG.ctx} context; ${REG.tier} row stands as a tier.` : ''));
console.log(`(d) The page holds ${n0(PAGE_B)} B (${f(PAGE_B / 2 ** 32 * 100, 3)} % of 4 GiB) on a phone and a desktop. At the top desktop rates (240 steps, 60 hops a second) the kernel takes ${f(top18 * 1e3, 4)} ms a wall second at side 18 and ${f(top54 * 1e3, 4)} ms at side 54 (four tiers, run); the worst drawn frame is ${f((8 * STEP + HOP18) * 1e3, 3)} to ${f((8 * STEP + HOP54_4) * 1e3, 4)} ms against 16.67. Under the record's 6x emulation a check of 8 steps takes ${f(T6 * 8 * STEP_EST * 1e3, 3)} to ${f(T6 * 8 * STEP * 1e3, 3)} ms. The 1 km cube of S5a state is ${f(M_CUBE * B_MOL / 2 ** 32, 3)} wasm32 memories.`);

// ------------------------------------------------------------------ K. where the readers part
head('K. Where the readers part, with this script\'s numbers');
// The digest of the 159,451-byte build as it stood at 19:03:31 UTC (sha256sum in this session).
const S5_DIGEST_1903 = '6a762bbefb63f5c56c3377c223f5cdf96b540b06dc3626e901abb4ff6163b375';
let s5wasm = 'The worktree is not read here.';
if (HAVE_ROOT) {
  const p = join(ROOT, 'engine/kernel/kernel_s5.wasm');
  if (existsSync(p)) {
    const dg = createHash('sha256').update(readFileSync(p)).digest('hex');
    s5wasm = `In the worktree now: ${n0(statSync(p).size)} B, sha256 ${dg.slice(0, 12)}..., written ${statSync(p).mtime.toISOString()}; ` +
      (dg === S5_DIGEST_1903 ? 'the same bytes as at 19:03:31Z.' : `other bytes than at 19:03:31Z (${S5_DIGEST_1903.slice(0, 12)}...).`);
  } else s5wasm = 'In the worktree now: absent.';
}
const K_LINES = [
  `K1 the walk's age (reader 1). Reader 1 takes 7.650e60 frames, n_own, as the age (4.5783e17 s). n_own is the horizon c/H0 in cells (FRAME_SUMMARY.txt:29; OBJECT.md:75); the age is age_own = 7.274900e60 frames = ${f(AGE_FR * FRAME, 5)} s = ${f(AGE_FR * FRAME / YEAR / 1e9, 5)} Gyr (FRAME_SUMMARY.txt:31). One frame of the face hop by hop is ${f(faceFrame / (AGE_FR * FRAME), 5)} walk ages, not 1.1169e52.`,
  `K2 rho g h (readers 2 and 4). FSD-W3 holds the cube's hydrostatic readout LIVE as rho g h with no number (WORKBENCH_FSD.md:646). Reader 2 evaluates it at km_world's 500 m: ${f(1000 * 9.81 * 500, 4)} Pa (1000 kg/m^3, 9.81); reader 4 at 1 km: ${f(998.2 * 9.80665 * 1000, 4)} Pa = ${f(998.2 * 9.80665 * 1000 / 101325, 4)} atm (998.2, 9.80665, 1 km), which is the FSD's own "~9.8 MPa at 1 km, about 97 atmospheres" (WORKBENCH_FSD.md:85-86). At the slab's count it is ${f(RHO_M3 * MT * AMU * 9.80665 * 1000, 4)} Pa.`,
  `K3 frame time (reader 3 against the page's rates). Reader 3 charges a check of 8 steps and a 5-hop frame to every 60 Hz frame: ${f((8 * STEP + 5 * HOP18) * 1e3, 4)} ms at L = 18 and ${f((8 * STEP + 5 * 27 * HOP18) * 1e3, 4)} ms at side 54 by count, which is 480 steps and 300 hops a second. The page offers at most 240 steps a second (desktop only) and 60 hops (cube-on-s5.md:921; cube-port.md:125). At those rates the kernel takes ${f(top18 * 1e3, 4)} ms a wall second at side 18 and ${f(top54 * 1e3, 4)} ms at side 54 (four tiers, run); the worst drawn frame, one check and one hop, is ${f((8 * STEP + HOP18) * 1e3, 4)} ms and ${f((8 * STEP + HOP54_4) * 1e3, 4)} ms against 16.67 ms. Reader 3 calls the slab page VIABLE at 5.77 ms a drawn frame and gives side 54 33.2 ms, past a 16.67 ms frame; reader 4 calls the designed page viable on the desktop, side 54 included. At the page's own rates side 54 fits: ${f((8 * STEP + HOP54_4) * 1e3, 4)} ms the worst drawn frame, ${f(top54 * 1e3, 4)} ms of kernel a wall second.`,
  `K4 side 54 a hop. The record's count: ${f(27 * HOP18 * 1e3, 4)} ms (27 x 0.211, "not a run", cube-port.md:528); the record's G-RD12 at four tiers: ${f(0.0984 / 15 * 1e3, 4)} ms (gates_final.txt:15); reader 1's run in this workflow: ${f(HOP54_1 * 1e3, 4)} ms on one free tier and ${f(HOP54_4 * 1e3, 4)} ms on four tiers with pulses. Reader 4 says the run "confirms the count's 5.70 ms a hop": on one free tier it is ${f(HOP54_1 / (27 * HOP18), 4)} times the count, on four tiers ${f(HOP54_4 / (27 * HOP18), 4)} times. Reader 3 states the count only.`,
  `K5 kernel_s5.wasm. Reader 3: "kernel_s5.wasm is not built at 69fe3b5e"; reader 4: "(159,451 bytes) is untracked; it was built at 19:03 by engine/kernel/build_s5.sh". ${s5wasm} 69fe3b5e was committed at 2026-12-21T19:01:08Z and holds no wasm: reader 3 is right of the commit, reader 4 of the disk. M10's time a step on it is on no record.`,
  `K6 the design drafts. Reader 1 calls the world-model draft "untracked, not staked"; the drafts under conformance/water_observatory/cube_port/design/ are tracked since b98b9690 (2026-12-21T19:01:05Z, 3 s before 69fe3b5e), and they are design drafts, not staked (git, not computed here).`,
  `K7 the world model's cap. Reader 1 raises the tier past 512 blocks; the draft's cap defaults to 2036 (world-model.md:40, :947) and 512 is where blocks turn to the lighter sphere (:171). Both give face ${resolved(1000, 6, 2036, 2).J} (${n0(resolved(1000, 6, 2036, 2).blocks)} blocks) and cube ${resolved(1000, 6, 2036, 3).J} (${n0(resolved(1000, 6, 2036, 3).blocks)} blocks) on 1,000 and 4,000 px.`,
  `K8 which fluid element. Reader 2's fluid element is the register's, read on RESPONSE-1's cell, ${f(R1CELL_A, 5)} Å (1 km is ${f(1e13 / R1CELL_A, 5)} cells, ${f(log10(1e13 / R1CELL_A), 5)} decades, ${f(log3(1e13 / R1CELL_A), 5)} tiers), and it gives S5a's E apart (12.21 decades, 25.58 tiers); readers 3 and 4 call S5a's E the fluid element, ${f(E_A, 5)} Å (${f(1e13 / E_A, 5)}, ${f(log10(1e13 / E_A), 5)} decades, ${f(log3(1e13 / E_A), 6)} tiers). The register's one tier rests on RESPONSE-1's face chart (D 0.180, SE 0.058) on 8 cells of the 432-water box; S5a's element carries the cell chart, OPEN under drive (0.622 against a floor of 0.492) (RESPONSE1_RESULTS.md:12-13; standard/registry/tiers.fluid_element.json).`,
  `K9 "a face one slab thick". As L of liquid: ${f(M_FACE_L, 5)} molecules, ${f(M_FACE_L / NMOL, 5)} slab-counts, ${f(scaled(M_FACE_L, STEP), 4)} s a step (reader 3). As S5a's slab tiled: ${f(M_FACE_FILM, 5)} molecules in ${f(FOOT, 5)} slabs, ${f(scaled(M_FACE_FILM, STEP), 4)} s a step (reader 2; reader 3's footprint row). The ratio is L / 4a = ${f(L_A / LIQ, 4)}. Reader 4's "0.0182 a cubic Å between the walls, 0.545 of liquid water at 293 K" and reader 3's 12.42 Å of liquid inside 22.815 Å are the same 144 molecules: ${f(NMOL / (L_A ** 2 * (ZHI_A - ZLO_A)), 4)} a cubic Å, ${f(NMOL / (L_A ** 2 * (ZHI_A - ZLO_A)) / (RHO293 * 1e-30), 4)} of 33.368 a cubic nm.`,
  `K10 density. Readers 2 and 3 use 33.4 a cubic nm (tip3p.rs:52); reader 4 uses 998.2 kg/m^3 at 293 K, ${f(RHO293 * 1e-27, 5)} a cubic nm. The cube holds ${f(M_CUBE, 4)} against ${f(1e9 * RHO293, 4)}, ${f((M_CUBE / (1e9 * RHO293) - 1) * 100, 2)} % apart.`,
  `K11 viscous time over 1 km. Reader 2: L^2/nu = ${f(1e6 / NU, 4)} s (${f(yrs(1e6 / NU), 4)} years). Reader 3: 1/(nu k^2) at k = 2 pi / 1 km = ${f(decay(kKm), 5)} s (${f(yrs(decay(kKm)), 4)} years). The factor is (2 pi)^2 = ${f(4 * Math.PI ** 2, 4)}. The record's own form is the decay rate eta k^2 / rho (RESPONSE1_PREREG.md:20), which gives ${f(decay(2 * Math.PI / R1BOX_A) * 1e15, 4)} fs on the 432-water box against the record's "~140 fs": reader 3's form.`,
  `K12 FSD-W1's "~3e31". Reader 2: a defect, low by ${f(M_CUBE / 3e31, 4)} for 1 km^3 (3e31 fills a ${f(Math.cbrt(3e31 / RHO_M3), 4)} m cube). Reader 4: the count of a 1 km x 1 m^2 column (${f(1000 * RHO_M3, 4)} at 33.4 a cubic nm). 3e31 is a 1 km column of ${f(3e31 / RHO_M3 / 1000, 4)} m^2, and the sentence sits under "THE HERO DEMO: the 1 km × 1 km water cube" (WORKBENCH_FSD.md:366-367).`,
  `K13 the record's "L >~ 8 nm, ~35,000 waters" (RESPONSE1_PREREG.md:22-23). An 8 nm cube holds ${n0(512 * 33.4)} waters at 33.4 a cubic nm, and 35,000 waters fill ${f(Math.cbrt(35000 / 33.4), 4)} nm. Reader 2 quotes the pairing in a finding and gives 10.16 nm for 35,000 in its numbers.`,
  `K14 one simulated second of 1 km^3. Reader 2: ${f(scaled(M_CUBE, STEP_EST) * STEPS_S, 4)} s at the 0.5 ms kernel estimate (SCAFFOLD.md:508). Reader 3: ${f(scaled(M_CUBE, STEP) * STEPS_S, 4)} s at the measured 0.5895 ms, which is the Rust referee path (19,000 steps at 0.5, 1 and 2.5 fs, s5-build.md:440-447, on WaterMd's Verlet list, s5-build.md:496), not the kernel. Ratio ${f(STEP / STEP_EST, 4)}. Reader 4 takes 0.59 ms (${f(yrs(STEPS_S * 0.59e-3), 4)} years for S5a's own second) where reader 3 takes 0.5895 ms (${f(yrs(STEPS_S * STEP), 4)} years).`,
  `K15 the re-seat at base 77 (reader 4, "viable as the free walk; not a water cube") against reader 1 ("the frozen contract and the kernel do not represent the tier"). The base-77 box is tier 0's bytes with cells relabelled ${f(c77, 4)} m (9 cells, ${f(9 * c77, 4)} m; the base is the world-model draft's rail, not SPEC_READER's). Its own walk moves its lowest (1,1,0) and (1,1,1) modes at ${f(V['b.sp.(1,1,0)'], 4)} c and ${f(V['b.sp.(1,1,1)'], 4)} c, a drift of ${f(V['b.re.(1,1,0)'], 3)} and ${f(V['b.re.(1,1,1)'], 4)} rad a frame (${f(12 * V['b.re.(1,1,0)'], 3)} and ${f(12 * V['b.re.(1,1,1)'], 4)} rad a wall second at 60 hops), where the walk at its own cell moves the same waves (${f(V['b.lam.(1,1,0)'], 4)} m and ${f(V['b.lam.(1,1,1)'], 4)} m) short of c by (S/6)(k cell)^2 = ${f(V['b.walk.(1,1,0)'], 3)} and ${f(V['b.walk.(1,1,1)'], 3)} (one_walk.tex:1402). Reader 1's tiers 72 to 74 sit at the screen's acuity, ${f(TJ[73].across, 5)} sites across at tier 73; reader 4's box is 9 cells across.`,
  `K16 the mesh claim at 1 km. The mesh design's own rule (acuity = domain x 3/900) gives ${meshAcross} leaves across at any domain, so its visible-surface claim at 1 km is the 0.6 m scene's ${f(meshNodes, 4)} nodes, ${f(meshNodes * 144, 4)} B (reader 4 quotes those). Reader 1 scales at one leaf a pixel: ${f(4e6, 2)} nodes and ${f(5.76e8, 3)} B on 1,000 px.`,
  `K17 rounding only. Reader 1's 0.0704 rad against the view below uses the measured 8.345 r^3; 32 S = ${f(32 * S_DIR, 5)} gives ${f(TJ[73].driftBelow * TJ[73].perDrawn, 4)}. Reader 1's 5.1137e69 s divides by the rounded 2.430e7 (${f(faceFrame, 5)} s at ${f(RATE, 6)}). Reader 1's prices are the run's at r rounded to 4 digits; the pin at the exact r gives ${f(TJ[73].price, 5)} at tier 73. Reader 3's 33.22 ms uses 5.70 ms a hop (${f((8 * STEP + 5 * 27 * HOP18) * 1e3, 4)} at 27 x 0.211). Reader 3's "2.58 decades past one arena" is ${f(log10(1e13 / E_A) - ARENA, 3)} from unrounded logs. Reader 2 counts the arena excess from the film (${f(log10(1e13 / L_A) - ARENA, 3)} and ${f(log10(1e13 / L_A) - ARENA3, 3)} decades), reader 3 from the element (${f(log10(1e13 / E_A) - ARENA, 3)} past one arena; from the element a dense 3D arena is passed by ${f(log10(1e13 / E_A) - ARENA3, 3)}, which no reader states).`,
  `K18 the phone. Under the record's 6x emulation (ATOMS_BEFORE_AFTER.md:52) a check of 8 steps takes ${f(T6 * 8 * STEP_EST * 1e3, 3)} ms (0.5 ms estimate) to ${f(T6 * 8 * STEP * 1e3, 3)} ms (0.5895 ms measured), longer than one 60 Hz frame; side 54 with four tiers allows ${f(1 / (T6 * HOP54_4), 4)} hops a second. Reader 4 gives the 24 ms; reader 3 gives no emulated figure. Reader 3 names the phone's frame time owed as S8's; reader 4 as S8's and O7's.`,
];
for (const l of K_LINES) console.log(l);

console.log(`\nchecks and anchors: ${nChecks}, failed ${nFails}`);
process.exit(nFails ? 1 : 0);
