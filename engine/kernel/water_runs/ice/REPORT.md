# Line ice (machine 9): law 7 at ice's own places against fresh solves

Build mode, from `engine/kernel/briefs/ICE.md`. Issues #548 and #551. No module and no law is changed. Every number
here is read by `ice9.mjs`, `apart.mjs` and `check.mjs` in this folder, on the modules that the map's head names.

## What stands

| task | standing |
|---|---|
| 1 what the map holds of ice | read: the table below |
| 2 fresh twins from ice | the list of solves runs; `node ice9.mjs read` prints what stands |
| 3 the strain and the push | the same list, a place at three volumes |
| 4 the liquid's control | the same list |
| 5 past triples | read: the kernel solves three waters at the most |
| 6 ice at rest laid apart | running, `node apart.mjs read` |
| the turning's spring (the leading session's task) | in the list, a water's block before every third round; its bars below |
| 7 published values | waits for 1 to 6 |
| 8 the rows for law 8 | waits for task 3's push |

## Task 1. What law 7's map holds of ice

`node ice9.mjs map` and `node ice9.mjs census`. The map is `map5s.json` with `map5s.bin`: 7,837 pairs and 28,085
triples.

**No draw of law 7's own is drawn from ice, and no twin is.** Every draw that law 7 adds to law 6's rows is a
liquid's, the 36 far pairs or the wall. A twin is the only row whose slope in volume enters the forming.

| the map's rows | pairs | triples |
|---|---|---|
| all | 7,837 | 28,085 |
| in draws of twins, all of a liquid | 2,710 (1,355 twins) | 15,288 (7,644 twins) |
| rows alone of a liquid's draw | 2,000 | 9,610 |
| law 6's own rows, each alone | 2,630 | 3,040 |
| of those, named for an ice in `map5u.json` | 0 | 84: 61 of a trial ice at 240 K, 23 of a trial ice at rest |
| the far pairs, the wall, the triples past second order | 497 | 147 |

Law 6's rows carry the name of the walk that drew them. The pairs' kinds name the law that visited them and no
phase, so a pair of ice among them is not told by its name.

**By shape the map holds ice's places.** Ice's own range is read from every bond of the frames of this build,
3,592 bonds of ice at rest and at 240 K, from the 1st to the 99th hundredth: the oxygens 2.563 to 3.067 Å apart, the
giver's arm 0.9 to 19.6° off the oxygens' line, the taker's bisector 99.2 to 152.8° off it, and the two neighbours
at a centre 92.2 to 126.7° apart.

| the map's rows in ice's ranges | pairs that are a bond | triples of a water with two bonded neighbours |
|---|---|---|
| joined so, at any shape | 3,569 | 8,277 |
| in ice's ranges | 1,465 | 1,862 |
| of them in twins | 410 rows | 572 rows |
| of them law 6's own rows | 383 | 215 |

Of this build's own places 53 of 60 bonds and 54 of 60 triples of ice stand in those ranges, and 15 of 30 bonds and
6 of 30 triples of the liquid at 300 K.

## The check and its planted faults

`node check.mjs`, 5 of 5. `node plants.mjs`, 10 of 10 planted faults caught.

| test | its bar | reading |
|---|---|---|
| C1 the line | the host's words are the map's on kept lines within 1e-6 kJ/mol a pair, 2e-4 a triple | 1,010 kept lines; the limit within 6.0e-8, the step 1.1e-8, the triple 2.4e-7: met |
| C2 the places | each place is the head's rigid water and of its kind, read from its coordinates alone | 630 places and 13,447 candidates of three frames: met |
| C3 the strain | the oxygens' distances scale by the cube root of the volume within 1e-9; each arm is kept | 360 strained places within 4.4e-16: met |
| C4 the lattice | a middle molecule of ice at rest meets 2 bonds, 6 second neighbours, triples 1, 1, 4 | 360 molecules, counted twice over: met |
| C5 the law | the host's reading of the map's own rows misses a shell by under 3 of what the folds leave | 0.68 to 1.20 on 995 pairs, 0.92 to 1.37 on 1,000 triples: met |

The faults: the step with the other sign; the limit as solved; a triple's third in the narrower space alone; a strain
of every nucleus; the classes changed over; a bond's giver read as its taker; a second neighbour without the step of
the water between; a second neighbour where a bond stands; the law's reading left in hartree; a free end among the
middle molecules.

**What the check found in the build.** The check's own rule first read a second neighbour as two oxygens from 3.2 to
6.4 Å apart. The liquid has second neighbours under 3.2 Å with no hydrogen between them. The rule is now "no bond,
under 6.4 Å", which is the brief's.

## How a number is got

- **A pair's solve** is `h_pair`'s limit (`kernel_s4h.wasm`, second order at the limit of aug-cc-pVTZ and
  aug-cc-pVQZ in the pair's functions), `d_pair`'s step (`kernel_s4n.wasm`, CCSD(T) less second order in
  aug-cc-pVTZ, the mean of its two ways) and the arms' word (`kernel_s4r.wasm`, `r_words`). The map's limit word is
  that limit less second order in aug-cc-pVDZ as solved, and its step word that step less the step in aug-cc-pVDZ
  as solved: C1 reads the first on 600 kept lines and the second on 156. So the three words of a pair sum to the
  limit and the step.
- **A triple's solve** is `w_third`'s limit (`kernel_s4w.wasm`, second order in the three's functions with the wider
  space's shift) and the arms' word.
- **The law's reading** is `s_two` of a pair and `s_three` of a triple, `kernel_s5s.wasm`, as the gate's S5 reads
  fresh twins. `s_three` is the near third and the bending's; the far third stands beside it.
- **The miss** is the solve less the law. A sum over the lattice takes what a middle molecule meets: in ice 2 bonds,
  6 second neighbours and 6 triples of a water with two bonded neighbours (1 where it gives both bonds, 1 where it
  takes both, 4 where it gives one).
- **The push** is the slope of the summed miss in ln V over the volume a molecule, from each place at −2% and +2% in
  volume. A positive push presses the ice together.
- **The frames**: ice at rest, 600 molecules at the side 21.85 Å, 6 ps in a bath at 1 K, 0.9707 g/cm³; ice at 240 K
  at the side 22.26 Å, frames at 10, 15, 20 and 25 ps; the liquid at 300 K, frames at 30, 35, 40 and 45 ps.

## Task 5. Past triples: what the kernel can solve

**No module of the kernel solves four waters.** A side takes 10 nuclei and a solve three sides, so four waters can be
laid as a water, a water and two waters. Every solving module then refuses with code 11: the whole has 20 filled
orbitals and 164 functions in aug-cc-pVDZ, and the limits are 15 filled (`src_s4b/00_memory.wat`, `$FILLIM4B`) and
123 functions. Tried here on a water of ice at rest with three of its bonded neighbours: `w_third` of
`kernel_s4w.wasm`, `l_third` of `kernel_s4l.wasm`, `t_solve` of `kernel_s4b.wasm`, `w_solve` and `t_solve` of
`kernel_s4c.wasm`. The one-sided tier takes 10 nuclei.

So a cage is not read against a solve here. Law 7's own answer past triples in ice is read in task 6: the whole law
less its pairs and its triples.

## The turning's spring: its bars, written before its solves

The leading session's task of 27 December (`briefs/ICE.md`, part 8). Five waters of ice at rest are turned about
their own axes by ±10 and ±20° and moved along them by ±0.15 Å among their four bonded neighbours. The four pairs and
six triples of the central water are solved as the twins are, and read by law 7. `node spring.mjs read`.

| number | its bar | foretold | reading |
|---|---|---|---|
| I6 the solved slopes of the five waters | within 10% of their mean, an axis | they agree | not read |
| I7 the law's turning spring over the solved one | its error under 0.05 | 1.10 to 1.25 if the offset sits here; 1.00 ± 0.05 clears it | not read |
| I8 the same for a travel | | 1.00 ± 0.10 | not read |

## What is not done, and why

- Tasks 2 to 4 and 6 to 8, while the list runs.
- A four-water solve: no module reaches it (task 5).
