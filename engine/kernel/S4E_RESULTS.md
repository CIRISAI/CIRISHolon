# S4e results: a molecule's electrons, solved in the kernel

Built in build mode from its brief, `engine/kernel/briefs/EXACT.md`; no stake. The module
`engine/kernel/kernel_s4e.wasm` (`build_s4e.sh`; 55,837 bytes, 0 imports, 1,883 pages, 51 exports, sha256
`79f9cb0e32a920b299c55bd60ae3a63450bf6295040b01540feb17e4bac5e139`) is seven fragments: S3's two, S3c's one and S4's
table, all four unchanged; a memory fragment; one written by hand, `src_s4e/97e_exact4.wat`, of 71 functions; and the
basis, `src_s4e/98e_table4e.wat`, which `pin4e.rs` writes. `pins4e.sha256` lists them all.

## The finding

**The kernel solves a molecule's electrons itself.** It takes nuclei built from closed sets of words, sets them at
points in space, and finds the lowest state of all their electrons at once, over every way they fill the orbitals. No
electron is averaged over another, and no term of the repulsion is dropped. In the basis it is given, STO-3G, the
energy is exact. The gate forms water's whole matrix, 441 by 441, by its own rules: the kernel's state solves it with
a residual of 1.4e-11 hartree, and no state lies 1e-9 hartree lower. Any molecule of S3's ten nuclei with ten orbitals
or fewer fits. S4 serves one pair curve that the engine solved, hydrogen's. That pair now comes out of the kernel's
own text, and at the curve's 192 knots it is the curve within 3.9e-15 hartree.

**Water's shape and its charge come out of its three nuclei.** The arm is 1.943574011 bohr, the angle between the arms
is 96.75789 degrees, and the charge of a hydrogen is 0.231380357 e. Newton's steps on the kernel's own energy find the
shape, and two starts end 6.8e-12 bohr apart. The engine's own pin of this water is 1.943573840 bohr and 96.75787
degrees. The arm, the half angle's sine 0.747554051 and cosine 0.664200979, and the charge go up to the molecule's
law. `node exact4e.mjs` prints the whole walk, from the words to the charge, and solves any other molecule that fits.

**It is fast.** One solve of water from its nuclei takes 0.35 ms, and its whole shape, 56 solves, takes 22.5 ms. The
bars are 3 ms and 200 ms. The kernel is 1.4 times as fast as its own referee in native code. The engine's own solver,
native on the same machine, takes 121 ms for one solve of the same water.

## The tests

`node gate4e.mjs`, 9 of 9 in four runs on 2026-12-25, every line equal but the cost's. X0 is
`cargo test --release -p holon-kernel-ref --test kernel4e_ref`, 7 of 7.

| test | reading |
|---|---|
| X0 the referee | the energies of 19 atoms and molecules are the engine's own solve's, 9.7e-13 hartree off at the most; the pins and the basis are what the referee computes |
| X1 bits | equal to the referee's pins at 918 records of six scripts, 30 fields a record, nine of them digests of whole stages |
| X2 whole numbers | at 221 solves the electrons are the words' and the determinants are the binomials; the density's trace is the electrons, 7.3e-14 off at the most |
| X3 the gate's own matrix | water of 441 determinants, LiH of 225, HF of 36, NH2 of 735, CH2 of 1,225: the energy 1.4e-13 hartree off at the most, the residual 1.4e-11 at the most, every pivot over 0 |
| X4 the served curve | hydrogen's pair at 192 knots, 0.6 to 12 bohr: 3.9e-15 hartree off at the most |
| X5 the frame | water moved, turned, and with its hydrogens exchanged: the energy 7.1e-14 hartree off at the most, the dipole 5.2e-13 e bohr |
| X6 the shape | the gate's own slopes at the shape are −1.2e-11 and 7.5e-11 hartree a bohr, against a bar of 1e-8; the shape and the charge stand beside the engine's below |
| X7 the refusals | 32 refused calls, all nine codes: each returns what the brief says, counts one, keeps its code and moves no reading but those the brief names |
| X8 regime | no imports; no relaxed SIMD, bulk memory, threads or reference types; 51 regions, none over another but the two the page map lays inside others; the memory does not grow; the four older fragments are the committed bytes |
| X9 cost | one solve 359, 351, 373 and 348 us in the four runs; the shape 21.9, 20.0, 23.1 and 20.0 ms |

## Beside the engine

| number | the kernel | the engine | apart | bar |
|---|---|---|---|---|
| water's energy at the engine's pin, hartree | −75.023291531288 | −75.023291531289 | 5.1e-13 | 1e-9 |
| nitrogen's pair, the most off of the 19, hartree | −107.649082781521 | −107.649082781522 | 9.7e-13 | 1e-9 |
| a hydrogen's charge at the engine's pin, e | 0.231380372111777 | 0.231380372115118 | 3.3e-12 | 1e-9 |
| water's arm, bohr | 1.943574011 | 1.943573840 | 1.7e-7 | 1.1e-6 |
| water's angle, rad | 1.688743729 | 1.688743404 | 3.3e-7 | 3.5e-6 |

The last two bars are the engine's own stop, a slope of 1e-6, over the curvatures the gate reads: 0.924 hartree a
bohr² and 0.285 hartree a rad². The kernel's own last slopes are 3.3e-11 and −3.5e-11 hartree a bohr.

## What this tier owes upward

| water | the kernel, in STO-3G | measured | the kernel's less the measured |
|---|---|---|---|
| the arm | 1.943574 bohr, 1.02850 Å | 1.8088 bohr, 0.9572 Å | +7.45% |
| the angle | 96.758° | 104.52° | −7.76° |
| the dipole | 0.597389 e bohr, 1.5184 D | 1.855 D | −18.1% |

The solve is exact in its basis, so the basis owes all three. STO-3G gives each orbital of an atom one shape of one
size, made of three Gaussians. The charge is the dipole over twice the arms' height, so it carries the same debt. A
larger basis pays it.

## The cost

Five processes of each in turn, every call timed alone, on 4 processors at 2.1 GHz shared with other work at a load of
3.6 to 5.1. A median is the median of the five processes' own. No reading on an idle machine exists.

| one solve of water; its shape from (1.5, 1.0) | solve, median | solve, least | shape, median | shape, least |
|---|---|---|---|---|
| the kernel, WebAssembly | 346 us | 310 us | 22.5 ms | 18.1 ms |
| the referee, native | 491 us | 432 us | 29.3 ms | 25.7 ms |
| the engine's own solver, native | 121 ms | 81 ms | not read | not read |

Read stage by stage, the state's 18 passes take 242 us at the least, the repulsion 41 and the other stages 28. By the
same medians, at a load of 2.2 to 2.8, a hydrogen atom takes 1.6 us, hydrogen's pair 6.2 us, LiH 0.20 ms, NH3 4.0 ms,
CH4 38 ms, N2 52 ms, ten hydrogens of 63,504 determinants 0.43 s and C2 0.64 s.

## The planted faults

`node plants4e.mjs`, 39 of 39 caught, in two runs. Each is one edit of the text, built, and put through X1 to X8.

| faults | red, besides X1 |
|---|---|
| eleven of the integrals: a knot of the Boys table one off, its far formula taken from 20, a pair's factor, `1/2p`, the odd orders' sign, one of the 35 members, `1/sqrt(p + q)`, a pair counted once, the kinetic energy's sign, the moment's origin, the attraction by nucleons | X4, X5 or X6 in each |
| the electrons counted from the nucleons | X2, X3, X5, X6, X7 |
| three of the orbitals: the overlap's factor not used; two sweeps; a sign left | X7 in each; X2 to X6 in the first |
| seven of the matrices and the pass: a move's sign; the first spin's moves without the field; `h'` without its half; the two moves without theirs; the second spin left out; the two spins against each other left out; `(pq\|rs)` read as `(pr\|qs)` | X3, X6 and X7 in each |
| four of the iteration: no pattern at the start; the part along the state left in; the stop at `2^-20`; the last step not kept | X7 in each, X3 in the first three |
| six of the readings and the shape: the nuclei's repulsion; the density of one spin; the dipole without the nuclei; the charge without its 2; the cross term; the slope to second order | X6 in each |
| a sum in two lanes that gives one | X2 to X6 |
| three of the refusals: not counted; its code not stored; a refused solve that writes | X7 in each |
| the seventh term of Taylor's series left out; one bit of the basis turned | no other |
| one page more | X8, and not X1 |

## What the build changed in its brief

- The mean field takes three sweeps, where the brief had eight. Water takes 18 passes at three and 19 at every other
  count from one to eight, and the energy does not depend on it.
- What couples the state to its next direction is read from the residual, and the direction carries Olsen's
  correction. As the brief had it, nitrogen's pair stood still at a residual of 2.4e-11 hartree and then failed.
- Where the lowest states nearly coincide the passes grow, and a solve not done in 200 is refused with code 8. Oxygen
  with two hydrogens 4 bohr off is refused, and so are 68 of 4,000 random molecules in a scratch run of the referee,
  all of them stretched.

## What is not claimed

The energy is exact in STO-3G and nowhere else, and STO-3G's numbers are declared. The nuclei stand still. The charge
is the one number a site that gives back the molecule's dipole, and no reading of the density at an atom. Two
molecules at once, a larger basis and an element past neon are not here. Nothing here is a property of liquid water.
