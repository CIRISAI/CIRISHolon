# Line sheet: the kept sheet (tier S5e), on machine 14 and then 53

Brief 38 is `engine/kernel/briefs/KEPT.md`; its part 8 says how another law's sheet is made. Every number below is the
kernel's own; real water is not set beside any of them here. Machine 14's branch, `claude/water-runs-14`, ended with
the interim edition of the baths. Its folder `pass3b/`, its list and its module stand there and are not on this
branch.

## 1. What is built

| piece | file | state |
|---|---|---|
| the brief, with its bars | `briefs/KEPT.md` | the bars as written; part 6 below names what moved |
| the referee | `crates/holon-kernel-ref/src/water5/spread5g.rs`, `Spread::sums` | the fourth edition's bits with the flag clear |
| the pins | `examples/pin5e.rs`, `kernel/pins5e.json`, `pins5e.sha256` | 632 records of 8 scripts |
| the referee's tests | `tests/kernel5e_ref.rs` | 4 of 4 pass |
| the kernel's fork | `kernel/src_s5e/`, `build_s5e.sh`, `kernel_s5e.wasm`, sha256 `7d245370…` | equal to the pins by bits; its parent is `kernel_s5g.wasm`, `315221ec…` |
| the host's arithmetic | `kernel/kept5e.mjs` | K, the springs, the widths, the count's own part, the host's term |
| the law's program | `kernel/row5e.mjs`, on `row5s.mjs`, taken by `press5v.mjs --law` | the classical files are not edited |
| the pass's module | `water_runs/sheet/kernel_row5e.wasm`, sha256 `c2087c10…` | the book laid over the fork, 5,301 pages |
| another law's record | `law5e.mjs` | lays it, says it, tests it |
| a law's folder, its refusals, its shares | `pass5e.mjs`, `water_runs/sheet/begin.sh`, `walk.sh`, `finish.sh` | rehearsed, part 4 |
| the melting, the second virial, the readings, the sheet's places | `melt5e.mjs`, `virial5e.mjs`, `readings5e.mjs`, `sheet5e.mjs` | read a law's folder alone |
| the gate, the faults, the cost | `gate5e.mjs`, `plants5e.mjs`, `step_time5e.mjs` | parts 2 and 3 |

The fork keeps 17 words: four sums a kind (travel, and the turnings about the molecule's own x, y, z) and the count
of their passes. `g_read(30)` to `g_read(46)` give them. No place, velocity or push moves by them.

The energy of a row is `3NkT + <V_s> + K`, with `K = (1/2) sum over the kinds of <w dV_s/dw>`, a pass's mean of the
first row of sums. The referee's test (d) reads the identity `w dV_s/dw = w^2 num` on the walk of 120 waters of law
7 by a stretch of the widths: 258.063584 against 258.063584 kJ/mol, 4.5e-10 apart.

## 2. The gate: each test, its bar, its reading

`node gate5e.mjs`, from `engine/kernel`, on the fourth edition. The springs' scene is 120 waters free of each other,
each in its own spring, 240 K, a step of 1 fs, 5 ps unread and 40 ps read.

| test | bar | reading | |
|---|---|---|---|
| E0 bits | every script's records are `pins5e.json`'s | 632 records of 8 scripts | met |
| E0 digests | the parent's and the classical tier's files keep their bytes | equal | met |
| S1 the spring's energy | within 1% of the closed form at `hbar omega/kT` of 1, 3, 5 | 0.030% at most, by a given width and by the own | met |
| S2 the spring's free energy | within 1% of `3kT ln(sinh f/f)` | under 0.001% | met |
| S3 one function | energy with the term of `M` within 1% of the slope of `F/T` in `1/T` | 6.6133 against 6.6117 kT, 0.024% | met |
| S4 zero | widths of zero: `kernel_s5s.wasm`'s bits over 40 steps of 120 waters | equal on the fork and on the pass's module | met |
| S4 a unit | `--spread zero` writes the file of `--spread off` but for its calls and the walk's name | equal | met |
| S4g the fork | `kernel_s5g.wasm`'s bits over 40 steps | equal by a given width, the own, and with the baths' draws | met |
| S5 the thin end | `K` a molecule under 1% of `kT` at 0.03 g/cm3 and 750 K | 0.00435 kT; 1,200 passes over 1,200 steps | met |
| S6 the book, bits | the walk under the book is the fork's by bits | equal, 240 molecules, 160 steps | met |
| S6 the book, a full box | the two gauges within three joint errors, 600 molecules at 1.00 g/cm3, 350 K | walls 112.8 ± 8.8, molecules 112.3 ± 5.2 MPa | met |
| S7 the widths stand still | the spring over the spring of the mean width within 0.01 of 1 | 1.00000 at the three | met |
| H1 a refusal | a slab under one width for all is refused | refused | met |
| S8 the cost | a spread step at most 2.2 of `kernel_s5s.wasm`'s, 600 molecules, median of five | 75.5 against 38.6 ms: 1.96 | met |
| N1 the record | another law's record in the pass's module: its digest, and 40 steps of 240 waters by bits | law 9's, digest `b7e9f229253e99f1`; equal; 13,654 bytes move | met |
| N2 a refusal | a unit or a record of another law, edition or scale | refused, each | met |
| N3 the shares | every unit in one share; by 12 the longest share no longer than the longest unit | 59 units, 105 minutes | met |
| N4 a law heard | the walk's own potential within 1e-9 kJ/mol, law 7 heard of itself 0 | equal, 0 | met |
| N5 the melting | by hand within 1e-6 K, from planted ends | 277.4397 K | met |
| N6 the settling | five planted boxes told rightly; the steps before a spread; the records that stand | 5 of 5; 80 of 80; as asked | met |
| N7 the energies | no box hands its energy to the builder; the columns do at six temperatures | 0 of 37; 6 of 6 | met |
| N8 the errors | the factor by hand from planted pushes, never under 1 | 2.24 and 1 | met |

One whole run in a single call on a quiet machine is green, 12 minutes: S6's full box reads 82.8 ± 8.5 and 88.6 ± 8.3
MPa there, and S8 73.1 against 39.4 ms, 1.86. The table's readings of those two lines are of an earlier run in parts.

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
| a law is heard on one side only | `row5e.mjs` | N4 |
| the last numbers of the record are not laid | `law5e.mjs` | N1 |
| a record of another law is taken | `pass5e.mjs` | N2 |
| a share loses its short units | `pass5e.mjs` | N3 |
| the two ends of a law are added with one sign | `melt5e.mjs` | N5 |
| the walls and the molecules are not compared | `settled5e.mjs` | N6 |
| a box that fills is taken | `settled5e.mjs` | N6 |
| the liquid does not settle first | `row5e.mjs` | N6 |
| a record of the first bath stands | `pass5e.mjs` | N6 |
| a box's energy goes to the builder | `readings5e.mjs` | N7 |
| the errors are never widened | `settled5e.mjs` | N8 |

All 25 are caught. `N1` itself tries one byte left as law 7's in three ways, and each is felt. The classical `B`
handed with a spread pass cannot be handed any more: the readings take `B` from the folder's own unit.

## 4. The pass of another law

Three commands, from `engine/kernel`; the brief's part 8 says each choice, and what of law 7's classical pass was
replaced and what stays.

| command | where | what it writes |
|---|---|---|
| `bash water_runs/sheet/begin.sh FOLDER LAW EDITION` | one machine, once | the record, its digest, the ice's side at 240 K, `pass.list` |
| `bash water_runs/sheet/walk.sh AT_ONCE SHARE OF FOLDER` | every machine its share, from 0 | a unit's `.json`, `.txt` and `.done`; those are what a machine commits |
| `bash water_runs/sheet/finish.sh FOLDER` | one machine, at the end | `FOLDER/out`: `readings.json`, `sheet5v.json`, `sheet5v.bin`, `gate.txt` |

`walk.sh` needs Node alone. `finish.sh` needs cargo for the builder. The page takes `FOLDER/out/readings.json`, its
`region.pmax` set to 1000, with the readings of the same law's walks under more pressure (`S6B_RESULTS.md`):
`bash engine/kernel/water_runs/page/lay.sh READINGS.json PRESSED.json`.

**The folders.**

| folder | the law | what it is |
|---|---|---|
| `final/` | `kernel_s5a.wasm`, digest `aa5b41eeeec36cc5` | the pass, whole spans, edition `4-315221ec`; its ice at 240 K stands with no push at 22.252 ± 0.018 Å. It walks in 8 shares |
| `root7/` | law 7, digest `7f9d1a3a6df4f7e3` | the 8 free-energy units `F`, whole spans, once for every law; its ice at 22.402 ± 0.025 Å |
| `rehearsal/` | law 9, digest `b7e9f229253e99f1` | 3% of the spans; its numbers are no readings |
| `pass/` | law 7 | the clock and the classical ice's side, for the gate |
| `dense/at1/` | the final law | the first ten boxes from 0.65 g/cm3 up, their travel drawn at 1 a ps; for the record, no program reads them for the sheet |

**The cost.** 59 units, 3,086 processor minutes by the list, the longest 105. Eight machines of four processors take
96 minutes each by the sum. `root7`'s eight units are 164 minutes more.

**The rehearsal**, on law 9 at 3% of the spans. The shortest units have a floor of some picoseconds, so it takes more
than 3% of the time. All its 59 units are read, and `finish.sh` runs on them whole: the readings, the melting by the
free energies, the sheet, and a pool of the cube that freezes and boils on it.

What fell in it, and is mended:

1. The units `L:<phase>:<T>:7` lie at the ice's side of `root7`, which was not laid yet. `begin.sh` asks for it first.
2. The sheet began at 225 K. The page's freezing scene holds its cold top at 213 K. The sheet begins at 200 K.
3. The page asks for the liquid's density at 300 K. The builder writes it in the wider form of the fluid alone.
   `finish.sh` asks for that form where it was not taken, and ends where it does not stand.
4. Three blocks give no error, and the builder takes none that is missing. A trial's stand-ins are told in its text.
5. `walk.sh` told every unit that fell with a code of 0 and without its reason. It gives both.

A unit was killed in its walk (`R6:260`): `walk.sh` said so, went on, and the unit was begun again and read.

**The page on the rehearsal's water** (`lay.sh` of `claude/water-runs-8`, in a tree of its own, nothing pushed there):
the files are taken, the engine's check is green, 21 of 21 planted faults are caught. Two lines are red, and both are
that rough water's: the ice VI scene's first step reads off the sheet 1,296 times where the page allows 1,000, and the
browser's check of the coldest top asks the ice to grow where the water is all ice already.

## 5. The second virial, own widths

This is law 7, read on machine 14: 120,773 pairs. The spread's move on these pairs is added to a classical `B` of a
million pairs. Under another law both are drawn anew, the unit `B`. The bar, written in the brief: the error at most
2% from 400 K on. It is met: 0.8% at most, at 750 K. The sheet takes the own-width column up to 750 K.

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
6. The gate's second whole run was made on the interim edition, its third on the fourth (part 2).
7. Every unit takes `--bath` and `--edition`: a choice made after the brief.
8. The kept words stand at bytes 512 to 647 and at `g_read` 30 to 46, where the brief had 368 to 503 and 28 to 44:
   the page holds the rates of the noise there. The brief's B2, B4 and B5 are edited in place.
9. The walk's own temperature is its bath's (choice 5), and the ice stands at its own side under the spread and not at
   law 7's classical one (choice 7). Both come with the fourth edition and with part 8.
10. The melting by the free energies has two terms more, the law's and the ice's side (choice 11).
11. Gone from the branch: machine 14's interim pass, the old list `pass.list`, and `B.json`, which was law 7's.
    `pass/` stays for the gate, whose tests of the host lay law 7's columns by it.
12. S4's unit line sets the record's word `walk` aside beside the calls. A record names its walk since part 8, `zero`
    or
    `classical`, and the line fell on that word alone: every number of the two files is the same.
13. The liquid's boxes, slabs and columns settle first with no spread, and their travel is drawn at 0.1 a ps in
    a box and at 1 in a slab or a column. The brief's part 9 says why, with the readings at 10 and at 1.
14. The pass on the final law is whole, 59 of 59 units, and its second sheet stands in `final/out`. What it says, its
    bars
    and its misses are in `S5E_RESULTS.md`.
