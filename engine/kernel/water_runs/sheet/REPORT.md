# Line sheet, machine 14: the kept sheet (tier S5e)

Brief 38 is `engine/kernel/briefs/KEPT.md`. This file is kept current while the pass walks. Every number below is
the kernel's own water under law 7; real water is not set beside any of them here.

## 1. What is built

| piece | file | state |
|---|---|---|
| the brief, with its bars | `briefs/KEPT.md` | written before the build, amended in place (part 6 below) |
| the referee | `crates/holon-kernel-ref/src/water5/spread5g.rs`, `Spread::sums` | S5g's bits with the flag clear |
| the pins | `examples/pin5e.rs`, `kernel/pins5e.json`, `pins5e.sha256` | 529 records of 7 scripts |
| the referee's tests | `tests/kernel5e_ref.rs` | 4 of 4 pass |
| the kernel's fork | `kernel/src_s5e/`, `build_s5e.sh`, `kernel_s5e.wasm` | equal to the pins by bits |
| the host's arithmetic | `kernel/kept5e.mjs` | K, the springs, the widths, the count's own part, the host's term |
| the law's program | `kernel/row5e.mjs`, on `row5s.mjs`, taken by `press5v.mjs --law` | the classical files are not edited |
| the pass's module | `water_runs/sheet/kernel_row5e.wasm` | the book laid over the fork, 5,301 pages |
| the gate, the faults, the cost | `gate5e.mjs`, `plants5e.mjs`, `step_time5e.mjs` | green; the faults in part 3 |
| the pair's second virial | `virial5e.mjs`, `water_runs/sheet/B.json` | part 5 |
| the pass | `water_runs/sheet/pass.list`, `walk.sh`, `places5e.json`, `pass/` | held for the baths, part 4 |

The fork keeps 17 words: four sums a kind (travel, and the turnings about the molecule's own x, y, z) and the count
of their passes. `g_read(28)` to `g_read(44)` give them. No place, velocity or push moves by them.

The energy of a row is `3NkT + <V_s> + K`, with `K = (1/2) sum over the kinds of <w dV_s/dw>`, a pass's mean of the
first row of sums. The referee's test (d) reads the identity `w dV_s/dw = w^2 num` on the walk of 120 waters of law
7 by a stretch of the widths: 258.063584 against 258.063584 kJ/mol, 4.5e-10 apart. The turnings hold it as the
travel does, so the design's open point 7 is closed.

## 2. The gate: each test, its bar, its reading

`node gate5e.mjs`, from `engine/kernel`. The springs' scene is 120 waters free of each other, each in its own
spring, 240 K, a step of 1 fs, 5 ps unread and 40 ps read.

| test | bar | reading | |
|---|---|---|---|
| E0 bits | every script's records are `pins5e.json`'s | 529 records of 7 scripts | met |
| E0 digests | `src_s5g/`, `kernel_s5g.wasm`, `kernel_s5s.wasm` keep their bytes | 10 files | met |
| S1 the spring's energy | within 1% of `3kT f coth f + (3/2)kT` at `hbar omega/kT` of 1, 3, 5 | 4.7474 of 4.7459, 6.4730 of 6.4716, 9.1032 of 9.1018 kT, by a given width and by the own; 0.030% at most | met |
| S2 the spring's free energy | within 1% of `3kT ln(sinh f/f)` | 0.1240, 1.0510, 2.6514 kT, each on its closed form; under 0.001% | met |
| S3 one function | energy with the term of `M` within 1% of the slope of `F/T` in `1/T` | 6.6133 against 6.6117 kT; 0.024% | met |
| S4 zero | widths of zero: `kernel_s5s.wasm`'s bits over 40 steps of 120 waters | equal on the fork and on the pass's module | met |
| S4 a unit | `--spread zero` writes the file of `--spread off` but for its calls | `W1:0.50` at a twentieth of its spans, equal | met |
| S4g the fork | `kernel_s5g.wasm`'s bits over 40 steps, widths given and own | equal, both | met |
| S5 the thin end | `K` a molecule under 1% of `kT` at 0.03 g/cm3 and 750 K | 0.00433 kT; 1,200 passes over 1,200 steps | met |
| S6 the book, bits | the walk under the book is the fork's by bits | equal, 240 molecules, 160 steps | met |
| S6 the book, a full box | the two gauges within three joint errors, 600 molecules at 1.00 g/cm3, 350 K | walls 99.9 ± 11.6, molecules 92.7 ± 15.4 MPa | met |
| S7 the widths stand still | the spring over the spring of the mean width within 0.01 of 1 | 1.00000 at the three | met |
| H1 a refusal | a slab under one width for all is refused | refused | met |
| S8 the cost | a spread step at most 2.2 of `kernel_s5s.wasm`'s, 600 molecules, median of five | 91.2 against 44.7 ms: 2.04 | met |

The gate ran whole once, in two calls (E0, S1, S2, S3, S7, S4g, S5, H1; then S4, S6, S8). The second whole run is
owed and is made when a core is free of the pass.

## 3. The planted faults

`node plants5e.mjs`. Each fault is an edit of one match; it is caught when a line of the gate fails.

| fault | where | caught by |
|---|---|---|
| the kept sums forget | `9z_spread5.wat` | E0 bits; S1 |
| the kept sums under `g_own` alone | `9z_spread5.wat` | E0 bits; S1 |
| one side only | `9z_spread5.wat` | E0 bits; S4g |
| the moment not sent back | `9z_spread5.wat` | E0 bits; S4g |
| the push with the spread stretched | `9z_spread5.wat` | E0 bits |
| the count gained at every molecule | `9z_spread5.wat` | E0 bits |
| `K` left out | `kept5e.mjs` | S1; S3 |
| `K` whole, its half left out | `kept5e.mjs` | S1; S3 |
| the count's part left out | `kept5e.mjs` | S2 |
| the half of `k a` left out of the count's part | `kept5e.mjs` | S2 |
| the term of `M` left out | `kept5e.mjs` | S3 |
| the host's spring in the place of the walk's own | `kept5e.mjs` | S3 |
| one width for all in a slab is taken | `row5e.mjs` | H1 |
| the mode left off in a unit | `row5e.mjs` | S5 |

All 14 are caught. The classical `B` handed with a spread pass is a fault of the readings; it is planted when the readings stand.

## 4. The pass

`water_runs/sheet/pass.list` holds 52 units, a command a line, from `engine/kernel`. A record is
`water_runs/sheet/pass/<unit>.json` with `<unit>.txt`; `<unit>.done` says that a unit of `press5v.mjs` holds its last
reading. The folder is flat, and not a folder a unit as the task's note has it: `press5v.mjs` and the row's units
read `clock.json` and `R1.json` beside their own files. `bash water_runs/sheet/walk.sh AT_ONCE SHARE OF` walks a
share.

The units, in the list's order: `R3` (4, the liquid from 500 to 250 K), `W1` at 0.96 to 1.071 g/cm3 (7, the places
of 260 to 440 K), `R1w` (10, ice at 240 K at five sides and two heights), `R2` (4, ice at 200, 220, 240, 260 K),
`W4` and `W4:warm` (ice's rise at 200, 220, 240, 250, 265 K), `F` (8, the free energies' two ends at 250 and 270
K), `R6` (5 fronts at 260 to 320 K), `W1` at 0.03 to 0.88 g/cm3 (8), `W2` (4 slabs at 420 to 570 K).

A unit's file gains `kept`: the seed, the passes and the steps, and for every bath a block of 2 ps each: the
places' own temperature, the temperature of the own widths, `K` a molecule, each kind's mean spring and mean square
of width, the four heats, the count's own part and S7's ratio.

**The pass is held.** The leading session's word of 27 December, 23:22 and 23:57 UTC: the spread walk's baths
change, and no unit walks before the tier's fourth edition is named (machine 15, `claude/water-runs-15`; the notes
`BATHS.md` and `BATHS2.md`). The two messages reached this machine at 00:06 UTC on 28 December. Four units had begun
at 23:48 on the second edition's baths: `R3:5:0`, `R3:5:1`, `R3:10:0` and `R3:10:1`. They are stopped and their
lines are taken out; no record of them stands. All 52 units wait.

What stands ready for the fourth edition:

- Every line of `pass.list` carries `--bath 10,40`, the rates a ps of travel's bath and of the turnings'. A unit calls
  `g_noise` with them after `g_baths` and writes them as `kept.noise`. A module without the call refuses the unit;
  `--bath 0,0` walks the second edition's baths on it.
- The fork's own change to `9z_spread5.wat` is 89 lines, the 17 kept words and their sums in the pass. A three-way
  join of the third edition's source into it leaves six places to settle by hand: four in the opening comment and two
  at the file's end. The kept sums are read in the pass, which the new step does not move.
- When the edition is named: its sources into `src_s5e/`, the referee's flag beside its `g_noise`, the pins, the
  module, the gate read again whole with its faults, then the pass.

**How another machine walks a share.** A line of `pass.list` is one whole unit, so a share by line number is whole
units. From `engine/kernel` on this branch: `bash water_runs/sheet/walk.sh 4 SHARE OF` walks the lines whose number,
from 0, leaves SHARE when divided by OF, four at once. It needs `water_runs/sheet/kernel_row5e.wasm`,
`places5e.json`, `pass/clock.json`, `pass/R1.json` and `pass/warm.json`, all on the branch, and Node alone. A unit's
record goes to `water_runs/sheet/pass/<unit>.json` with `<unit>.txt` and, for a unit of `press5v.mjs`, `<unit>.done`;
those three are what a machine commits. `R1w` (the ten columns read together), `melt5e.mjs` and `readings5e.mjs` run
on one machine once every record stands in one folder.

**A unit's cost.** A step of the spread walk costs 91 ms of one processor for 600 molecules (S8), 2.04 of the
classical step. On the second edition `R3:5:0` read its first temperature, 500 K, within 16 minutes of its start, beside two
others. No whole unit of the pass is timed. By the spans of the classical pass at 2.04 times its cost the 52 units
take 60 processor hours; the fourth edition's second SHAKE adds up to a tenth (`BATHS2.md`, N5's bar).

Short trials of each kind of unit, at 3% of the spans, on this machine:

| trial | K a molecule, kJ/mol | springs, kJ/mol/A^2 and /rad^2 | widths' squares, A^2 and rad^2 | S7's ratio | heats, K |
|---|---|---|---|---|---|
| ice, 200 K (`R2`) | 4.37 | 283 120 241 232 | 0.00110 0.0233 0.0089 0.0125 | 1.002 1.009 1.007 1.012 | 200.0 200.2 199.1 199.7 |
| ice, 240 K (`R2`) | 3.78 | 273 115 231 222 | 0.00093 0.0213 0.0080 0.0115 | 1.001 1.007 1.005 1.007 | 240.3 240.4 238.5 240.4 |
| ice, 260 K (`R2`) | 3.53 | 268 113 226 218 | 0.00086 0.0203 0.0076 0.0110 | 0.998 1.006 1.004 1.008 | 260.1 260.9 259.1 260.2 |
| fluid, 0.50 g/cm3, 680 K (`W1`) | 0.42 | 77 35 53 51 | 0.00033 0.0093 0.0033 0.0051 | 0.992 0.994 0.999 0.993 | 680 677 677 684 |

These are trials of 6 ps and no reading of the pass.

## 5. The second virial, own widths

`node virial5e.mjs --to water_runs/sheet/B.json`: 120,773 pairs. The spread's move on these pairs is added to the classical
pass's `B` of a million pairs. The bar, written in the brief: the error at most 2% from 400 K on. It is met: 0.8% at
most, at 750 K. The sheet takes the own-width column up to 750 K.

| T, K | classical | own widths | free widths | the first order |
|---|---|---|---|---|
| 300 | -1378.6 ± 6.3 | -1064.5 ± 8.3 | -1061.1 ± 8.3 | -998.1 ± 8.8 |
| 350 | -659.4 ± 2.6 | -551.3 ± 3.0 | -550.4 ± 3.0 | -535.3 ± 3.1 |
| 400 | -385.5 ± 1.4 | -337.5 ± 1.6 | -337.2 ± 1.6 | -332.2 ± 1.6 |
| 450 | -253.9 ± 1.0 | -228.7 ± 1.0 | -228.6 ± 1.0 | -226.5 ± 1.0 |
| 500 | -180.3 ± 0.7 | -165.4 ± 0.8 | -165.4 ± 0.8 | -164.3 ± 0.8 |
| 550 | -134.6 ± 0.6 | -125.1 ± 0.6 | -125.1 ± 0.6 | -124.5 ± 0.6 |
| 600 | -104.1 ± 0.5 | -97.6 ± 0.5 | -97.5 ± 0.5 | -97.2 ± 0.5 |
| 650 | -82.5 ± 0.5 | -77.8 ± 0.5 | -77.8 ± 0.5 | -77.6 ± 0.5 |
| 700 | -66.5 ± 0.4 | -63.1 ± 0.4 | -63.1 ± 0.4 | -62.9 ± 0.4 |
| 750 | -54.4 ± 0.4 | -51.7 ± 0.4 | -51.7 ± 0.4 | -51.6 ± 0.4 |
| 800 | -46.2 ± 1.0 | -44.1 ± 1.0 | -44.1 ± 1.0 |  |

All in cm3/mol. The own widths' `B` stands between the classical and the first order's at every temperature.

A water's springs in a pair are the pair's own curvatures at its place, by a second difference with a step of
0.004 bohr and rad. The brief's choice 12 has them from the two sides' pushes over three rounds; the two agree to
the second order of a width, and the curvature needs no round. This is a choice moved after the brief, said here.

## 6. What moved after the brief, said openly

1. The record's folder is flat (part 4).
2. A column that has taken no step walks 4 ps as it stood before the spread begins (choice 14, added): a lattice
   heated at once to 750 K under the spread falls at its 44th step.
3. S4's third part, the builder's bytes on the classical readings, is read with the sheet and not in the gate.
4. E0's line on `pin5g`'s records is the referee's test `kernel5e_ref` (b), and the gate reads the files' digests.
5. `B`'s springs are the pair's curvatures (part 5).
6. The second whole run of the gate is owed (part 2); it is made on the fourth edition.
7. Every unit takes `--bath`, the leading session's word after the brief (part 4). On the module as it stands the
   gate's lines that walk a unit need `--bath 0,0`.

## 7. Where the sheet's files stand

Not formed yet. They will stand in `water_runs/sheet/out/`: `readings.json`, `sheet5v.bin`, `sheet5v.json`, and the
cube's files as `cube5.mjs` takes them. Machine 8 (`claude/water-runs-8`) holds the page and takes them from this
branch, `claude/water-runs-14`.
