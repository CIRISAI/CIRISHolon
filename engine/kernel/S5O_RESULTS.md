# S5o results: the third look is the clock

Built in build mode from its brief, `engine/kernel/briefs/LOOKS.md`; no stake. The module
`engine/kernel/kernel_s5o.wasm` (`build_s5o.sh`; 454,283 bytes, 0 imports, 1,597 pages, 206 exports, sha256
`c68db594e86017a7f1c28b80ad112b447efff5f838d179adb4088b6bd3c9e023`) is the third water's module with forks of its
water text and its term, and one hand-written fragment, `src_s5o/9v_look5.wat`. `pins5o.sha256` lists them all.

## The finding

**A picosecond of the law with the third water in it costs three fifths of what it did.** 1,200 molecules take 6.25 s
of processor at 2.5 fs and 3.66 s at the clocks that the kernel picks. Under law 3 it goes from 4.36 s to 1.74 s.

**The kernel reads the clock from its own walk.** The near pairs, the far pairs and the third water are the parts of
the force. `o_look` keeps the power of each. The first look, less twice the middle one, and the last say what a step
twice as long loses. `o_pick` sets the longest clocks that stay under two bars in `kT`. No clock is typed.

**The clocks do this.** Under law 4 a beat is 10 fs in three steps. The far pairs push once a beat, three times over.
The near pairs and the third water push at each step of 3.33 fs. Under law 3 the beat is 10 fs in two steps of 5 fs.

**The energy is read at one look.** `o_level` takes the potential and the kinetic energy at the same look. Over 400
steps of law 4 at 2.5 fs its noise is 4.3 J/mol a molecule, and that of the step's own reading, `m_energy`, 70.0.

**TIP3P heats at its pick.** The two bars pass law 0 at 10 fs in two steps, and over 20 ps its energy goes up by
11.4 J/mol a molecule a ps. The gate's bar for law 4 is 8. Single walks of 20 ps read outside the tree go up by 9.6 at
that pick, by 5 with three or four steps in the beat, and by −0.5 at 5 fs in one step.

## The third looks and the picks

`node look5o.mjs --law 4 --ps 20`, and 3 and 0: 600 molecules, 4 ps at 500 K, 5 ps at 300 K and 0.5 ps free, then
1,600 looks at 1.25 fs. The third looks are in J/mol a molecule.

| a step of | law 4: near | far | third water | law 3: near | far | law 0: near | far |
|---|---|---|---|---|---|---|---|
| 2.5 fs | 2.80 | 0.06 | 1.91 | 0.64 | 0.02 | 0.94 | 0.10 |
| 5 fs | 20.72 | 0.46 | 14.19 | 4.94 | 0.15 | 7.31 | 0.75 |
| 10 fs | 123.29 | 3.21 | 85.83 | 34.48 | 1.10 | 51.68 | 5.34 |

The first bar, a sixth of `kT/√n`, holds the parts' looks in squares. The second, a sixteenth, holds the parts that
beat. The slope, J/mol a molecule a ps, and the noise, J/mol a molecule, are `o_level`'s over 20 ps free at the pick.

| law | the pick | in squares, bar | that beat, bar | slope | noise | cost over 2.5 fs |
|---|---|---|---|---|---|---|
| 4 | 10 fs in 3 steps, 3 looks of the third water | 8.65, 17.44 | 3.21, 6.54 | 6.22 | 9.90 | 0.58 |
| 3 | 10 fs in 2 steps | 5.07, 16.79 | 1.10, 6.30 | 0.28 | 4.99 | 0.39 |
| 0 | 10 fs in 2 steps | 9.05, 16.98 | 5.34, 6.37 | **11.40** | 8.70 | 0.41 |

## The tests

`PATH` holds `wasm-tools`. `node gate5o.mjs`, 7 of 7. O0 is the crate's test `kernel5o_ref`, 6 of 6.

| test | reading |
|---|---|
| O0 the referee | the parts miss the whole by 3.6e-14 kJ/mol an Å at the most; a part's force is its energy's slope within 1.3e-10; the pins are what it computes |
| O1 bits | equal to the referee's pins at 406 records of four scripts; S5z's gate on this module is red at Z6, which holds S5z's own list of exports, and at Z7, the miss of 0.636 kJ/mol that is red on S5z's own module |
| O2 one is one | under `o_beat(0.0025, 1, 1)` the 33 records of S5z's box come back |
| O3 what is dropped | on 400 looks the 24 third looks and the pick are the gate's own; the parts' forces add to the whole's within 4.0e-16 of the largest; 200 tables of waves pick 37 clocks and refuse 61 times, each as the gate does |
| O4 it walks back | 120 waters, 40 beats out and 40 back: within 3.1e-9 Å at 3 steps and 3 looks, 1.6e-9 at 4 and 2, 3.4e-10 at 2 and 1; bar 1e-6 |
| O5 it stands level | 4 ps of law 4 at the pick: a slope of 1.5 J/mol a molecule a ps, bar 8; a noise 1.03 of the third looks in squares, bars 0.5 and 2 |
| O6 the energy's look | the noise of `o_level` is 0.061 of `m_energy`'s, bar 0.2 |
| O7 the rest | 24 refused calls, each with its code, and code 6 in O3; no import, memory `1597 1597`; the time under its bar |

## The first measurements

| number | before any run | its bar | reading |
|---|---|---|---|
| FO1 a picosecond of 1,200 molecules of law 4 at its pick, over the same at 2.5 fs | 0.55 to 0.62 | 0.70 | 0.60 |
| FO2 the pick of law 4 at 300 K | 10 fs in 3 steps, 3 looks | it stands level | the same; slope 6.2, noise 9.9 |
| FO3 the pick of law 3, and FO1 for it | 10 fs in 2 steps; 0.38 to 0.45 | it stands level | the same; 0.40; slope 0.3 |
| FO4 the liquid's energy at the pick, less at clocks of one | under 0.1 kJ/mol | 0.25 | walks: −0.31 ± 0.17, **not settled**; forks: −0.03 ± 0.02 |

FO1 is `node step_time5o.mjs`, the medians of five processes; the gate reads 0.59. **The walks do not settle FO4.**
`--bath --walks 3`, 600 molecules at 300 K in a bath of 0.2 ps, 40 ps read after 10, gives −0.08, −0.63 and −0.22
kJ/mol a molecule. The slab still gathers, −44 to −48, and that spreads them. `--forks 12` starts both clocks from
one state, twelve times, and reads 2 ps after 0.5: −0.033 ± 0.016. It does not hold what they do to the gathering.

## Where the walk's temperature stands

**A third of the way from the reading between two looks to the reading at them.** A bath reads the velocities between
two looks. Set at 300 K, its walk under law 4 is at 293 K at the looks at 2.5 fs, and at 287 K at the pick. Neither is
the walk's own temperature. A step `h` puts heat in the fast swings, and a molecule turns faster than it moves. The
kinetic energy between two looks is over the walk's own by `h²F²/24m`, and that at a look is under it by `h²F²/12m`,
to the second order of `h` and for any smooth force `F`. So a bath at 300 K holds this water at 297.8 K at 2.5 fs, and
at 295.7 K at the pick. A place is named by that temperature, and not by its bath's.

`node look5o.mjs --heat --law k --ps 8`, 12 for laws 0 and 3, reads the two motions apart: 600 molecules in a bath at
300 K, in one step a beat.

| law | a step of | between the looks: own, turning | at the looks | a third of the way |
|---|---|---|---|---|
| 0 | 5 fs | 295.2, 305.1 K | 293.6, 287.3 K | 294.7 ± 1.2, 299.1 ± 1.2 K |
| 3 | 5 fs | 299.1, 301.4 K | 298.0, 290.7 K | 298.7 ± 1.0, 297.8 ± 0.8 K |
| 4 | 5 fs | 289.9, 312.1 K | 282.9, 254.8 K | 287.6 ± 1.3, 293.0 ± 1.0 K |
| 4 | 2.5 fs | 302.3, 302.6 K | 300.6, 289.8 K | 301.7 ± 1.2, 298.3 ± 0.7 K |

Under law 4 at 5 fs the two motions are 22 K apart between the looks and 28 K at them, and 5 K a third of the way.

## The planted faults

`node plants5o.mjs`, 15 of 15 caught: 6 in the pushes and their weights, 5 in the looks and the bars, 2 in the beat, 1
in the list of a beat's pairs and 1 in the files. The comparison of bits is red at 12, and alone at two. The walk back
alone finds the count of a beat not begun again and the list read too long; the regime alone finds one page more.

## Not claimed

A third look says what a longer step loses, not where a walk begins to heat: the two bars are read on walks, and law 0
is outside what they hold. A pick is for one scene, its molecules and its temperature. Law 4 at its pick gains 6 J/mol
a molecule a ps when free, a quarter of a kJ/mol in 40 ps. Under a frame every clock is one.
