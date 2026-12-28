# Line ice (machine 9): law 7 at ice's own places against fresh solves

Build mode, from `engine/kernel/briefs/ICE.md`. Issues #548 and #551. No module and no law is changed. Every number
here is read by `ice9.mjs`, `apart.mjs` and `check.mjs` in this folder, on the modules that the map's head names.

## What stands

| task | standing |
|---|---|
| 1 what the map holds of ice | read: the table below |
| 2 fresh twins from ice | the list is whole, 2,320 solves; `node ice9.mjs read` prints it, `../eight/REPORT.md` lays its table |
| 3 the strain and the push | read: the solves push ice at rest apart by 64 ± 11 MPa past the law, at 240 K by 39 ± 24 |
| 4 the liquid's control | read: a miss of 0.111 ± 0.106 kJ/mol a molecule |
| 5 past triples | read: the kernel solves three waters at the most |
| 6 ice at rest laid apart | read: the table below |
| the turning's spring (the leading session's task) | read on five waters; its bars below |
| 7 published values | waits for 1 to 6 |
| 8 the rows for law 8 | laid by `rows.mjs` into `rows/`; three formings on trial in `../eight/` |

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

## Task 6. Law 7's ice at rest, laid apart

`node apart.mjs side S` rests a column of ice Ih of 600 molecules for 6 ps at 1 K, periodic across at side S, its
ends free, and a column of 240 beside it. The energy inside is the difference of the two over 360 molecules. The
column's height rests by itself, so the density is read, not set. The pairs and the triples are summed over the middle
cell by the law's own readings (`pairsBy`, `thirdsBy`), the pairs to 11 Å with the tail of the head's C6 past it,
the triples to 8.6 Å, a triple shared by the waters that see it. All in kJ/mol a molecule.

| side, Å | density, g/cm³ | pairs alone | pairs and triples | pairs and the whole answer, no near third | the whole law |
|---|---|---|---|---|---|
| 21.30 | 0.9948 | −45.15 | −62.41 | −58.66 | −62.80 |
| 21.60 | 0.9799 | −45.77 | −62.51 | −58.99 | −63.03 |
| 21.90 | 0.9691 | −46.31 | −62.70 | −59.10 | −63.09 |
| 22.20 | 0.9654 | −46.28 | −62.41 | −59.09 | −62.98 |
| 22.50 | 0.9528 | −46.64 | −62.08 | −58.99 | −62.75 |
| the least, by a parabola | | −46.6 at 0.953 or under, the end of the sides | −62.70 at 0.970 | −59.11 at 0.966 | −63.09 at 0.970 |

- **The whole law** rests at −63.09 kJ/mol a molecule at 0.970 g/cm³, 30.8 Å³ a molecule. This holds the arms'
  zero-point part: the map's rows hold the arms' words.
- **Pairs alone** hold −46.3 kJ/mol at the whole law's place and rest at a lower density than any side here: the
  pairs' sum falls to the widest side. The triples and the field pull the lattice in from under 0.953 to 0.970 g/cm³.
- **Pairs and triples** hold −62.70 kJ/mol at the same place as the whole law. The whole law is 0.38 kJ/mol under
  them at side 21.90 Å, and 0.39 to 0.67 across the sides: this is law 7's answer past triples in ice (task 5).
  The triples' sum moves by −0.20 kJ/mol at its last widening, 7.6 to 8.6 Å, at side 21.90 Å, so the answer past
  triples stands between −0.4 and −0.2 kJ/mol with that sum open. The pairs' sum stands within 0.02 kJ/mol from
  9 to 11 Å with its tail.
- **With the liquid's whole answer and no near third** the lattice holds −59.10 kJ/mol at 0.966 g/cm³: the near third
  is −4.52 kJ/mol at the whole law's place and takes the density from 0.966 to 0.970 g/cm³.
- **Against the leading session's numbers**: its lattice at rest without the arms' zero-point part is −59.0 kJ/mol at
  31.7 Å³, and its arms' zero-point part −3.95 kJ/mol at 0.92 g/cm³, taking the volume to 30.64 Å³. The two sum to
  −62.95 kJ/mol at 30.64 Å³. This build reads −63.09 kJ/mol at 30.8 Å³ with that part in. The energies differ by
  0.14 kJ/mol and the volumes by 0.2 Å³. The arms' part is read there at 0.92 g/cm³ and here it stands at 0.970.
  This build does not form law 7 without the arms' part: that is machine 6's map.

The parts of the whole law's own pass at side 21.90 Å: the near third −4.52, the bending −23.94, the far third
+0.54, the charges −65.90 kJ/mol a molecule.

## The turning's spring: the law's own slopes

These need no solve (`node spring.mjs read`). A turning in kJ/mol a radian squared, a travel in kJ/mol an Å squared,
the mean of five waters with its error.

| move | pairs | three-water part | among four and five | the five whole |
|---|---|---|---|---|
| turn about x | 111.6 ± 2.5 | 16.3 ± 0.3 | 1.8 ± 0.5 | 129.7 ± 2.6 |
| turn about y | 189.9 ± 6.8 | 59.3 ± 1.2 | 2.8 ± 0.8 | 252.0 ± 7.2 |
| turn about z | 219.7 ± 8.5 | 38.9 ± 0.5 | 2.5 ± 0.3 | 261.1 ± 8.9 |
| travel along x | 421.6 ± 6.3 | −34.3 ± 0.4 | −3.0 ± 0.1 | 383.8 ± 6.5 |
| travel along y | 381.5 ± 7.9 | 2.5 ± 1.0 | −1.5 ± 0.2 | 382.2 ± 8.6 |
| travel along z | 368.7 ± 4.9 | 53.0 ± 2.0 | 5.2 ± 0.6 | 426.5 ± 6.4 |

The law's three-water part holds 13 to 24% of a turning's spring. Its answer among four and five holds 1%. So the
pairs and the triples, which the kernel solves, carry the turning's spring of a water among its four neighbours.
The law's own slopes of the five waters lie 14% apart about x, 17% about y and 18% about z, lowest to highest.

### The first water against its solves, the pairs' step not in

One water of five stands at 250 solves, with the pairs' limit, the triples and the arms' words; its pairs' step is
in the list. The law's slope over the solved one: 0.973 about x, 0.943 about y, 0.977 about z; for a travel 1.011
along x, 1.037 along y, 1.026 along z. The law's turning springs of this water are 2 to 6% under the solved ones,
not over. The solved triples hold 14.3, 36.0 and 25.1 of a turning's 132.5, 282.5 and 247.4 kJ/mol a radian squared,
and the law's three-water part 17.6, 63.3 and 39.4. I6, I7 and I8 stand below on the
five waters with the step, and `../eight/REPORT.md` reads them.

## The turning's spring: its bars, written before its solves

The leading session's task of 27 December (`briefs/ICE.md`, part 8). Five waters of ice at rest are turned about
their own axes by ±10 and ±20° and moved along them by ±0.15 Å among their four bonded neighbours. The four pairs and
six triples of the central water are solved as the twins are, and read by law 7. `node spring.mjs read`.

| number | its bar | foretold | reading |
|---|---|---|---|
| I6 the solved slopes of the five waters | within 10% of their mean, an axis | they agree | furthest 8.3%, 9.9% and 12.4% about x, y, z: met, met, missed |
| I7 the law's turning spring over the solved one | its error under 0.05 | 1.10 to 1.25 if the offset sits here; 1.00 ± 0.05 clears it | 0.995 ± 0.001, 0.981 ± 0.003, 1.004 ± 0.002: cleared |
| I8 the same for a travel | | 1.00 ± 0.10 | 1.009 ± 0.003, 1.015 ± 0.002, 1.012 ± 0.002 |

## What is not done, and why

- Task 7: no published value is laid beside these numbers.
- A four-water solve: no module reaches it (task 5).
