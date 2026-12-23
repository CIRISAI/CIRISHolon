// Arithmetic for "is the water cube viable at 1 km x 1 km on the walk?", sense (c) and the cost of (d).
// Every constant is quoted with the record line it comes from; nothing here is read from the repository at run time.
const L = 18.630983;            // A, slab side (SPEC_S5.md:27, SCENE1 header)
const FLOOR = -10.815491, CEIL = 12.0; // A (SPEC_S5.md:27)
const N = 144;                  // molecules (SPEC_S5.md:5)
const RHO = 0.0334;             // molecules per A^3 (tip3p.rs:53)
const a = Math.cbrt(1 / RHO);   // lattice spacing (tip3p.rs:54-55)
const E = L / 3;                // element edge (SPEC_S5.md:194)
const CELLS = 3 * 3 * 4;        // partition (SPEC_S5.md:194-195; ELEM5 36 rows, :64)
const STEP_RUST = 11.2 / 19000; // s a step, release Rust exporter (s5-build.md:447)
const STEP_JS = 24.0 / 19000;   // s a step, scratch JS mirror (SCAFFOLD.md:508)
const DT = 2.5e-15;             // s (tip3p.rs:46; SPEC_S5.md:210)
const FSUB = 8;                 // steps a check (SPEC_S5.md:192)
const PER_MOL = 5 * 3 * 24 + 32 + 48 + 4 + 4; // R5,V5,F5,RELV5,VB5 + MOL5 + CAND5 + ORDER5 + DEG5 (SPEC_S5.md:59-69)
const STATE_MOL = 5 * 3 * 24 + 32;            // R5,V5,F5,RELV5,VB5 + MOL5
const FIXED = 36 * 32 + 120 + 640 * 52;       // ELEM5 + ROW5 + MARKS5 (SPEC_S5.md:64,68,70)
const REGIONS = N * PER_MOL + FIXED;          // SCAFFOLD.md:508 gives 99,064
const PAGE = 65536, MOD_PAGES = 489, S5_PAGES = 3, S04_PAGES = 486;
const WASM32 = 65536 * PAGE;                  // 4 GiB, Memory64 not used (SCAFFOLD.md:62-63)
const CELL = 1.794161e-35, FRAME = 5.984677e-44; // m, s (conformance/omega/FRAME_SUMMARY.txt:27-28)
const NU_W = 1.003e-6;          // m^2/s water 20 C (conformance/unify/reader_explore/kinetic/REPORT.md:109)
const AMU = 1.66053907e-27, MT = 18.0154; // kg; molecule mass amu (cube-on-s5.md:1150)
const KM = 1e13;                // A
const yr = 365.25 * 86400;
const f = (x, d = 4) => Number(x).toPrecision(d);
const out = [];
const p = (name, v, how) => { out.push([name, v, how]); console.log(`${name} = ${v}    [${how}]`); };

p('a (lattice spacing, A)', f(a, 7), 'cbrt(1/0.0334)');
p('6a (A)', f(6 * a, 8), 'SIDE 6 x a, equals L = 18.630983');
p('E = L/3 (A)', f(E, 8), 'L/3');
p('E^3 rho (molecules per element at the density)', f(E ** 3 * RHO, 6), 'E = 2a so 8 a^3 rho');
p('liquid thickness of one slab (A)', f(N / (L * L * RHO), 6), '144/(L^2 rho) = 4a');
p('wall gap (A)', f(CEIL - FLOOR, 8), 'ceil - floor');
p('mass density at RHO (kg/m^3)', f(RHO * MT * AMU / 1e-30, 6), 'rho x 18.0154 amu');

const Vc = KM ** 3, Af = KM ** 2, Vf = Af * L;
const nC = Vc * RHO, nF = Vf * RHO;
p('molecules, 1 km cube', f(nC), '1e39 A^3 x 0.0334');
p('molecules, 1 km x 1 km face one slab thick', f(nF), '1e26 A^2 x 18.630983 A x 0.0334');
p('mass of the 1 km cube at RHO (kg)', f(nC * MT * AMU), 'molecules x 18.0154 amu');
p('molecules in KmWorld 500 m depth (500 Mt)', f(nC / 2), 'half the cube');

const slabFoot = (KM / L) ** 2;
p('slabs tiling the face by footprint', f(slabFoot), '(1e13/L)^2');
p('molecules those slabs hold', f(slabFoot * N), 'x 144 (12.42 A of liquid each)');
p('slabs by molecule count, face', f(nF / N), 'face molecules / 144');
p('slabs by molecule count, cube', f(nC / N), 'cube molecules / 144');
p('L-cubes tiling the cube', f((KM / L) ** 3), '(1e13/L)^3');
p('wall boxes (L x L x 22.815 A) tiling the cube', f(Vc / (L * L * (CEIL - FLOOR))), '1e39/(L^2 x gap)');

const eC = (KM / E) ** 3, eF = (KM / E) ** 2 * 3;
p('fluid elements, cube', f(eC), '(1e13/E)^3');
p('fluid elements, face one slab thick', f(eF), '(1e13/E)^2 x 3');
p('S5a partition cells over the face (36 a slab)', f(slabFoot * CELLS), 'footprint slabs x 36');

const nco = Math.log(KM / E) / Math.log(3);
p('factor-of-3 coarsenings, element to 1 km', f(nco, 6), 'log3(1e13/E)');
p('E x 3^25 (m)', f(E * 3 ** 25 * 1e-10, 5), '25 coarsenings');
p('E x 3^26 (m)', f(E * 3 ** 26 * 1e-10, 5), '26 coarsenings');
p('coarsenings, slab to 1 km', f(Math.log(KM / L) / Math.log(3), 6), 'log3(1e13/L)');
p('decades, element to 1 km', f(Math.log10(KM / E), 5), 'log10(1e13/E)');
p('decades, lattice spacing to 1 km', f(Math.log10(KM / a), 5), 'log10(1e13/a)');
p('decades, O-H bond to 1 km', f(Math.log10(KM / 0.9572), 5), 'log10(1e13/0.9572)');
p('arenas of 9.63 decades needed, element to 1 km', Math.ceil(Math.log10(KM / E) / 9.63), 'ceil(12.21/9.63)');
p('arenas of 6.42 decades (dense 3D), element to 1 km', Math.ceil(Math.log10(KM / E) / 6.42), 'ceil(12.21/6.42)');

const tier = (m) => Math.log(m / CELL) / Math.log(3);
p("paper's tier of the O-H bond 0.9572 A", f(tier(0.9572e-10), 5), 'log3(0.9572e-10/cell)');
p("paper's tier of a", f(tier(a * 1e-10), 5), 'log3(a/cell)');
p("paper's tier of E", f(tier(E * 1e-10), 5), 'log3(E/cell)');
p("paper's tier of L", f(tier(L * 1e-10), 5), 'log3(L/cell)');
p("paper's tier of 1 km", f(tier(1e3), 5), 'log3(1e3/cell)');
p("widest reader tier width, 3^3 cells (m)", f(27 * CELL, 6), '27 x cell (tiers <= 4)');
const ttier = (s) => Math.log(s / FRAME) / Math.log(3);
p("paper's time tier of the 2.5 fs step", f(ttier(DT), 5), 'log3(2.5e-15/frame)');
p("paper's time tier of 1 s", f(ttier(1), 5), 'log3(1/frame)');

p('measured step, release Rust (ms)', f(STEP_RUST * 1e3, 4), '11.2 s / 19,000');
p('measured step, JS mirror (ms)', f(STEP_JS * 1e3, 4), '24.0 s / 19,000');
p('per molecule-step (us)', f(STEP_RUST / N * 1e6, 4), '0.5895 ms / 144');
p('pair tests a step at 144', N * (N - 1) / 2, 'N(N-1)/2');
p('steps per second of water', f(1 / DT, 4), '1/2.5 fs');
p('one second of S5a water, wall (s)', f(STEP_RUST / DT, 4), '4e14 x 0.5895 ms');
p('one second of S5a water, wall (years)', f(STEP_RUST / DT / yr, 4), '/ 3.15576e7');
p('one step of the face, slabs by count (s)', f(nF / N * STEP_RUST, 4), 'slabs x 0.5895 ms');
p('one step of the face, slabs by count (years)', f(nF / N * STEP_RUST / yr, 4), '/ yr');
p('one step of the face, footprint slabs (s)', f(slabFoot * STEP_RUST, 4), 'footprint slabs x 0.5895 ms');
p('one step of the cube, slabs by count (s)', f(nC / N * STEP_RUST, 4), 'slabs x 0.5895 ms');
p('one step of the cube (years)', f(nC / N * STEP_RUST / yr, 4), '/ yr');
p('one second of the face (s)', f(nF / N * STEP_RUST / DT, 4), 'x 4e14');
p('one second of the cube (s)', f(nC / N * STEP_RUST / DT, 4), 'x 4e14');
p('pair tests a step, face as one box', f(nF * (nF - 1) / 2), 'N(N-1)/2');
p('pair tests a step, cube as one box', f(nC * (nC - 1) / 2), 'N(N-1)/2');
p('per pair test, whole measured step charged (ns)', f(STEP_RUST / 10296 * 1e9, 4), '0.5895 ms / 10,296');
p('one step of the face as one box at that rate (s)', f(nF * (nF - 1) / 2 * STEP_RUST / 10296, 4), 'pairs x 57.3 ns');

p('bytes a molecule, S5a per-molecule regions', PER_MOL, '5 x 72 + 32 + 48 + 4 + 4');
p('bytes a molecule, state (R5,V5,F5,RELV5,VB5,MOL5)', STATE_MOL, '5 x 72 + 32');
p('fixed region bytes (ELEM5, ROW5, MARKS5)', FIXED, '1152 + 120 + 33280');
p('regions at 144', REGIONS, '144 x 448 + 34552');
p('bytes a molecule, all regions', f(REGIONS / N, 6), '99,064/144');
p('face memory at 448 B a molecule (bytes)', f(nF * PER_MOL), 'molecules x 448');
p('cube memory at 448 B a molecule (bytes)', f(nC * PER_MOL), 'molecules x 448');
p('module bytes', MOD_PAGES * PAGE, '489 x 65536');
p("S5's own pages, bytes", S5_PAGES * PAGE, '3 x 65536');
p('face memory as one module a slab (bytes)', f(nF / N * MOD_PAGES * PAGE), 'slabs x 32,047,104');
p('face memory as S5 pages a slab (bytes)', f(nF / N * S5_PAGES * PAGE), 'slabs x 196,608');
const maxMol = Math.floor((WASM32 - S04_PAGES * PAGE - FIXED) / PER_MOL);
p('molecules one wasm32 memory holds at S5a layout above S0-S4', maxMol, '(4 GiB - 486 pages - 34552)/448');
p('side of that cube (nm)', f(Math.cbrt(maxMol / RHO) / 10, 4), 'cbrt(n/rho)');
p('side of that face one slab thick (nm)', f(Math.sqrt(maxMol / (RHO * L)) / 10, 4), 'sqrt(n/(rho L))');
p('fraction of the 1 km face that holds (area)', f(maxMol / (RHO * L) / Af, 4), 'area / 1e26 A^2');

const kkm = 2 * Math.PI / 1e3, k1 = 2 * Math.PI / (L * 1e-10);
p('k1 (A^-1)', f(k1 * 1e-10, 7), '2 pi / L');
p('shear decay 1/(nu k^2) at k = 2pi/1 km (s)', f(1 / (NU_W * kkm * kkm), 5), 'nu 1.003e-6');
p('  in years', f(1 / (NU_W * kkm * kkm) / yr, 4), '/ yr');
p('  in 2.5 fs steps', f(1 / (NU_W * kkm * kkm) / DT, 4), '/ 2.5 fs');
p('shear decay at k1 (fs)', f(1 / (NU_W * k1 * k1) * 1e15, 4), 'nu 1.003e-6');
p('  in 2.5 fs steps', f(1 / (NU_W * k1 * k1) / DT, 4), '/ 2.5 fs');
p('ratio of decay times km/k1', f((k1 / kkm) ** 2, 5), '(1 km / L)^2');
const Re = 1 * 1e3 / NU_W;
p('Re at U = 1 m/s, L = 1 km', f(Re, 4), 'U L / nu');
const lK = 1e3 * Re ** -0.75;
p('Kolmogorov length at that Re (m)', f(lK, 4), 'L Re^(-3/4)');
p('  in fluid elements', f(lK * 1e10 / E, 4), '/ E');
p('cells to resolve it in the cube', f((1e3 / lK) ** 3, 4), '(L/eta_K)^3');
p('KmWorld columns and cell (m)', `${256 * 256}, ${1000 / 256}`, '256^2, 1000/256 (km_world.rs:24,44-45)');

const CHECK = FSUB * STEP_RUST;
p('a check of 8 steps, Rust (ms)', f(CHECK * 1e3, 4), '8 x 0.5895');
p('a check of 8 steps, JS mirror (ms)', f(FSUB * STEP_JS * 1e3, 4), '8 x 1.263');
for (const hz of [8, 30, 60]) p(`compute a wall second at ${hz} checks/s (ms)`, f(hz * CHECK * 1e3, 4), `${hz} x check`);
p('water a wall second at 60 checks/s (ps)', f(60 * FSUB * DT * 1e12, 4), '60 x 8 x 2.5 fs');
p('frame budget at 60 fps (ms)', f(1000 / 60, 4), '1000/60');
p('reader frame of 5 hops at L = 18 (ms)', f(5 * 0.211, 4), '5 x 0.211');
p('reader frame of 5 hops at side 54 (ms)', f(5 * 5.70, 4), '5 x 5.70 (arithmetic)');
p('check + reader frame, L = 18 (ms)', f(CHECK * 1e3 + 5 * 0.211, 4), 'sum');
p('check + reader frame, side 54 (ms)', f(CHECK * 1e3 + 5 * 5.70, 4), 'sum');
p('page memory, reader + S5a (bytes)', 35979264 + 32047104, '549 and 489 pages');
p('  MiB', f((35979264 + 32047104) / 2 ** 20, 6), '/ 2^20');
p('elements per axis over 1 km', f(KM / E, 5), '1e13/E');
p("  over a dense 3D scene's per-axis limit 2.642e6", f(KM / E / 2.642e6, 4), 'tier.rs:9');
p('cube elements over 2^64', f(eC / 2 ** 64, 4), '4.175e36 / 1.8447e19');
p("framed5's 16 frames in water time (fs)", f(16 * FSUB * DT * 1e15, 4), '16 x 8 x 2.5 fs');
p("M5b's longest horizon, 128 frames (ps)", f(128 * FSUB * DT * 1e12, 4), '128 x 8 x 2.5 fs');
p('1 km shear decay over that horizon', f(1 / (NU_W * kkm * kkm) / (128 * FSUB * DT), 4), '2.5255e10 s / 2.56 ps');
p('1 km face area over what one module holds', f(Af / (maxMol / (RHO * L)), 4), '1 / 1.529e-19');
