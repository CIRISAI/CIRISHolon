# Line eight (machine 31): law 8's rows and its text, and what ice's own rows do to the law

Build mode, from `engine/kernel/briefs/EIGHT.md` (brief 40, tier S5a) and `../notes/EIGHT.md`. No module of the tree
takes a number from here. The forming is on trial.

## What stands

| task | standing |
|---|---|
| S5a: the map's host of six words, law 8's text on law 7's numbers | built; the gate 7 of 7 on two runs, its planted faults 11 of 11 |
| the law's miss at ice's places, one table | read on the whole list, 2,320 solves |
| the first forming with ice's rows | F1 to F4 read; F2 misses its bar |
| the turning's spring, I6 to I8 | five of five waters; I6 misses about z, I7 is met |
| the second forming, at half more of the list | F1 to F4 read; F2 misses its bar |
| the forming at the whole list | F1 to F4 read; F2 misses its bar |

## The law's miss at ice's own places

`node table.mjs`. The miss is the solve less law 7, times what a middle molecule meets of the kind. The push is the
slope of that sum in ln V, from places at −2% and +2% in volume: what the solves add to law 7's push. A positive one
presses the ice together. An error is the scatter over the places over the root of their count.
The list is whole: 2,320 solves, 159 of them solved here.

| source | kind | a molecule meets | places | the miss, kJ/mol a molecule | strained places | its push, MPa |
|---|---|---|---|---|---|---|
| ice at rest | a bond | 2.00 | 30 | 0.015 ± 0.008 | 30 | -22 ± 2 |
| ice at rest | a second neighbour | 6.00 | 30 | 0.003 ± 0.006 | 30 | -6 ± 2 |
| ice at rest | a triple, both bonds given | 1.00 | 10 | 0.023 ± 0.015 | 10 | 13 ± 4 |
| ice at rest | a triple, both taken | 1.00 | 10 | -0.039 ± 0.006 | 10 | -18 ± 5 |
| ice at rest | a triple, one given, one taken | 4.00 | 10 | -0.015 ± 0.034 | 10 | -31 ± 8 |
| **ice at rest** | **the sum**, 5 kinds, 5 in the push | | | -0.013 ± 0.039 | | -64 ± 11 |
| ice at 240 K | a bond | 1.99 | 30 | 0.044 ± 0.015 | 30 | -1 ± 9 |
| ice at 240 K | a second neighbour | 5.97 | 30 | 0.021 ± 0.008 | 30 | -7 ± 1 |
| ice at 240 K | a triple, both bonds given | 0.99 | 10 | 0.060 ± 0.023 | 10 | 4 ± 7 |
| ice at 240 K | a triple, both taken | 1.00 | 10 | -0.040 ± 0.017 | 10 | -5 ± 13 |
| ice at 240 K | a triple, one given, one taken | 3.98 | 10 | 0.022 ± 0.029 | 10 | -31 ± 17 |
| **ice at 240 K** | **the sum**, 5 kinds, 5 in the push | | | 0.106 ± 0.044 | | -39 ± 24 |
| the liquid at 300 K | a bond | 1.84 | 30 | 0.002 ± 0.016 | 0 | none |
| the liquid at 300 K | a second neighbour | 4.93 | 30 | 0.042 ± 0.018 | 0 | none |
| the liquid at 300 K | a triple, both bonds given | 0.87 | 10 | 0.015 ± 0.018 | 0 | none |
| the liquid at 300 K | a triple, both taken | 0.90 | 10 | 0.017 ± 0.017 | 0 | none |
| the liquid at 300 K | a triple, one given, one taken | 3.41 | 10 | 0.034 ± 0.100 | 0 | none |
| **the liquid at 300 K** | **the sum**, 5 kinds, 0 in the push | | | 0.111 ± 0.106 | | none |

**Law 7 presses ice at rest together too much, not too little.** The solves push ice at rest apart by 64 ± 11 MPa
more than the law does. At 240 K the sign is the same and the size is 39 ± 24 MPa, 1.6 of its errors. By law 7's own
stiffness at 60 K, 12.7 GPa (`S5S_RESULTS.md`), 64 MPa is 0.5% of the volume at rest. Ice under law 7 is about 2% too
light, and right pairs and triples at these places make it lighter. So they do not hold the gap.

- **The pairs at rest push apart by 28 ± 3 MPa**, read on 30 places a kind: the bonds 22 ± 2, the second neighbours
  6 ± 2. The triples have 10 places a kind, and they carry most of the error.
- **The reading at 240 K moved as the list grew**: 63 ± 19 MPa on 1,379 lines, 39 ± 24 on the whole list. The last
  strained place of the triples with one bond given and one taken took that kind from 45 ± 10 to 31 ± 17, and
  the bonds went from 9 ± 6 to 1 ± 9. At rest the sum reads 75, 64 and 64 on 872, 1,379 and 2,320.
- The miss in energy is −0.013 ± 0.039 kJ/mol a molecule at rest, 0.106 ± 0.044 at 240 K and 0.111 ± 0.106 in
  the liquid. Ice at 240 K less the liquid is −0.005 ± 0.115, so the miss moves ice against the liquid by nothing
  that this table sees.
- The liquid's control has no strained places in the list, so it has no push.

**The triples past second order** (`node ../ice/ice9.mjs read`), 60 deep solves in aug-cc-pVDZ. What lies past second
order less the law's own far third, summed over the three classes of near triples: −0.064 ± 0.016 kJ/mol a molecule.
The solves of the table are at second order for the triples and stand beside the law without its far third, so this
is a miss of its own. It is small, and it binds ice more.

## The first forming, on trial

`node ../ice/rows.mjs`, then `node form.mjs trial1`. The places are held out by choice 8: a place is a twin with its
place at rest, or a row alone. All it prints stands in `trial1.txt`, its record in `trial1.record.bin`.
`node form.mjs trial1 --wasm OUT` writes its module: law 7's bytes with that record in its numbers' place.
`build_s5a.sh` on the same record's text writes the same module, sha256 `50c2d1af…`.

| number | before any run | its bar | reading |
|---|---|---|---|
| F1 the forming in the new host | 1.0 of law 7's | 1.2 | the gate's L8 reads it; this forming took 7.4 s of a processor on 36,327 rows |
| F2 the held-out miss, formed over law 7, both kinds | 0.5 | under 0.7 | 0.910 ± 0.015 on 107 rows of ice: **missed by 0.21** |
| of it the pairs | | | 0.955 ± 0.012 on 13 rows |
| of it the triples | | | 0.907 ± 0.016 on 94 rows |
| F3 the liquid's fresh twins, pairs and triples | 1.0 | at most 1.1 | 0.993 on 334 rows and 0.990 on 594: met |
| F4 ice at 240 K where nothing pushes on it | none | none | −0.0006 ± 0.0004 g/cm³ and −0.071 ± 0.022 kJ/mol a molecule by the walks; the table below |

- **Ice's rows weigh little here.** 82 pairs and 323 triples join 7,837 and 28,085. Law 7's miss on ice's held-out
  rows is 0.034 kJ/mol a pair and 0.053 a triple, and what the folds leave of the whole map in the bonds' and near
  triples' shells is 0.04 to 0.15 kJ/mol. The law already says ice's places as well as it says its own.
- **The rows laid move no further than the rows held.** The ratio is 0.914 ± 0.007 on the 381 rows of ice laid. So
  the bar is missed by the rows' weight. The next table reads whether the law's form can hold them.

**What the form can hold, a trial of weight and no part of F2.** `node form.mjs times10 --times 10` lays ice's kept
rows ten times over, and `--times 40` forty. The lists stand in `trials/`. The same places are held out.

| ice's rows laid | once | ten times | forty times |
|---|---|---|---|
| held-out ice, both kinds, over law 7 | 0.910 ± 0.015 | 0.619 ± 0.032 | 0.443 ± 0.053 |
| of it ice at rest, 24 rows of triples | 0.830 ± 0.069 | 0.438 ± 0.070 | 0.327 ± 0.091 |
| of it ice at 240 K, 9 rows of triples | 1.120 ± 0.050 | 1.103 ± 0.211 | 1.366 ± 0.396 |
| the liquid's fresh twins, pairs and triples | 0.993, 0.990 | 0.957, 0.941 | 0.852, 0.926 |
| the solves' push outward past the law, at rest, MPa | 65 ± 16 | 48 ± 15 | 49 ± 12 |
| the same at 240 K, MPa | 49 ± 28 | 35 ± 26 | 35 ± 22 |

- The form holds ice at rest, and the liquid's fresh twins do not pay for it.
- **Ice at 240 K is not taught by ice at rest.** Its three held-out places miss by as much or more at each weight.
  Four fifths of the rows laid are at rest. The list's rows of ice at 240 K are the ones this asks for.
- Even at forty times, two thirds of the push is left. The rows that stand do not close it.

What else the forming at one time over says:

- **The push hardly moves.** Over the twins that stand, laid and held together, what the solves push ice at rest
  outward past the law goes from 70 ± 17 to 65 ± 16 MPa, and at 240 K from 52 ± 29 to 49 ± 28. These are at the
  forming's 19.6 MPa a kJ/mol, which is the liquid's volume. Fewer than 20 twins of ice's pairs stand, so no held
  sum of a draw enters the forming (`FINE.md` B10).
- An error of a ratio is from 400 draws of the places with return. The rows of one water turned and moved share its
  neighbours, so its places are not free of one another and that error is a least one.

**Put right on the way.** The rows' files name one count of twins a draw, the larger of its two kinds, and the
map's host weighs a kind's sum by that count over the kind's twins that stand. `ice_rest.json` with 5 twins of
pairs and 18 of triples has its pairs' sum weighed 3.6 times over. `form.mjs` lays each kind with its own count. A map
that takes the files by `--add` as they are does not.

**F4, law 7 and the formed law side by side.** `bash walks.sh trial1`, then `node f4.mjs trial1`: 600 molecules,
free ends, a bath at 240 K, a step of 5 fs, every look whole, sides of 22.0 and 22.2 Å, two seeds a side, 50 ps with
10 left out. The places stand at 234.4 K. An error is by blocks of 10 ps, and half the two seeds' distance stands
beside it.

| ice at 240 K, nothing pushes on its sides | side, Å | density, g/cm3 | energy, kJ/mol a molecule |
|---|---|---|---|
| law 7 | 22.099 ± 0.004 (seeds 0.011) | 0.9350 ± 0.0002 (seeds 0.0005) | -53.659 ± 0.012 (seeds 0.026) |
| the formed law | 22.112 ± 0.006 (seeds 0.003) | 0.9344 ± 0.0003 (seeds 0.0001) | -53.730 ± 0.018 (seeds 0.000) |
| the formed law less law 7 | 0.014 ± 0.007 | -0.0006 ± 0.0004 | -0.071 ± 0.022 |

- **The formed law's ice is law 7's ice.** Both laws read on one walk's places, over eight walks, differ by
  −0.0085 ± 0.0001 kJ/mol a molecule in energy and 1.05 ± 0.06 MPa in the push on the sides, outward. By law 7's
  stiffness at 235 K, 9.4 GPa, 1 MPa is 0.01% of the density.
- The walks' own difference in energy, −0.071 ± 0.022, is eight times the difference on one walk's places. It is the
  walks' slow drift, which blocks of 10 ps do not see, and no reading of the laws: two seeds of law 7 stand 0.05
  apart by themselves.
- These are numbers of the slab with its free ends, as machine 21 reads them, 0.9349 ± 0.0003 g/cm³ at 22.10 Å. The
  ice inside is 0.927 to 0.931 g/cm³ (`S5S_RESULTS.md`, machine 21's report).

## The second forming, at half more of the list

`node form.mjs trial2`, on 1379 lines; all it prints stands in `trial2.txt`. 167 pairs and 524 triples join law 7's
rows, and 190 rows are held out by the same rule.

| number | its bar | the first forming | the second |
|---|---|---|---|
| F1 s of a processor | | 7.4 | 7.4 |
| F2 held-out ice, both kinds | under 0.7 | 0.910 ± 0.015 on 107 rows | 0.872 ± 0.012 on 178 rows: **missed by 0.17** |
| of it the pairs | | 0.955 ± 0.012 | 0.946 ± 0.009 |
| of it the triples | | 0.907 ± 0.016 | 0.865 ± 0.013 |
| of it ice at rest | | 0.836 ± 0.059 | 0.789 ± 0.047 |
| of it ice at 240 K | | 1.120 ± 0.048 on 9 rows | 0.947 ± 0.045 on 21 rows |
| F3 pairs and triples | at most 1.1 | 0.993, 0.990 | 0.991, 0.981: met |
| the solves' push outward past the law, at rest, MPa | | 70 to 65 | 70 to 58, each ± 13 |
| the same at 240 K, MPa | | 52 to 49 | 72 to 63, ± 22 and ± 20 |

The two columns are read on different held-out rows: the rule keeps a held place held, and new places join it. The
gain grows with the rows, and the liquid does not pay for it.

**F4 of the second forming**, the same seeds and sides (`node f4.mjs trial2`). Law 7's walks are the first forming's,
bit for bit the same start and clock.

| ice at 240 K, nothing pushes on its sides | side, Å | density, g/cm3 | energy, kJ/mol a molecule |
|---|---|---|---|
| law 7 | 22.099 ± 0.004 (seeds 0.011) | 0.9350 ± 0.0002 (seeds 0.0005) | -53.659 ± 0.012 (seeds 0.026) |
| the formed law | 22.106 ± 0.005 (seeds 0.013) | 0.9343 ± 0.0003 (seeds 0.0007) | -53.660 ± 0.012 (seeds 0.001) |
| the formed law less law 7 | 0.008 ± 0.006 | -0.0007 ± 0.0003 | -0.000 ± 0.017 |

On one walk's places, over eight walks, the formed law less law 7 is −0.0078 ± 0.0001 kJ/mol a molecule and
2.91 ± 0.08 MPa on the sides, outward, where the first forming read 1.05. By 9.4 GPa that is 0.03% off the density,
under what these walks see. The solves ask for some 60 to 75 MPa.

## The third forming, on the whole list

`node form.mjs trial3`, on 2,320 solves; all it prints stands in `trial3.txt`. 545 pairs and 610 triples join law 7's
rows, and 286 rows of ice and 19 of the liquid are held out by the same rule. The record is `0x828430e4e656cb62`, the
module's sha256 `79e970c5e605804f41cda4ccb18bc6d28fcb321b58fa81ce2531ae13692e796d`.

| number | its bar | the second forming | the third |
|---|---|---|---|
| F1 s of a processor | | 7.4 | 7.4 |
| F2 held-out ice, both kinds | under 0.7 | 0.872 ± 0.012 on 178 rows | 0.856 ± 0.015 on 286 rows: **missed by 0.16** |
| of it ice's twins, at rest and at 240 K | | | 0.777 ± 0.035 on 117 rows |
| of it ice at rest | | 0.789 ± 0.047 | 0.721 ± 0.043 on 66 rows |
| of it ice at 240 K | | 0.947 ± 0.045 | 0.831 ± 0.059 on 51 rows |
| of it the turned and moved water | | 0.875 ± 0.013 | 0.876 ± 0.017 on 169 rows |
| F3 pairs and triples | at most 1.1 | 0.991, 0.981 | 0.950, 0.980: met |
| the solves' push outward past the law, at rest, MPa | | 70 to 58, each ± 13 | 70 ± 14 to 31 ± 13 |
| the same at 240 K, MPa | | 72 to 63, ± 22 and ± 20 | 45 ± 27 to 30 ± 26 |

**F2 by kind of row**, the held-out rows' miss under law 7 and under the formed law, kJ/mol rms:

| kind | ice's twins: rows | law 7 | formed | ratio | all of ice: rows | ratio |
|---|---|---|---|---|---|---|
| pairs | 69 | 0.0275 | 0.0206 | 0.748 ± 0.070 | 121 | 0.880 ± 0.059 |
| of them near, a bond | 39 | 0.0362 | 0.0269 | 0.743 ± 0.074 | 91 | 0.880 ± 0.061 |
| of them far, a second neighbour | 30 | 0.0059 | 0.0056 | 0.943 ± 0.088 | 30 | 0.943 ± 0.094 |
| triples | 48 | 0.0422 | 0.0335 | 0.795 ± 0.037 | 165 | 0.851 ± 0.012 |
| of them both bonds given | 18 | 0.0535 | 0.0435 | 0.813 ± 0.037 | 36 | 0.840 ± 0.027 |
| of them both taken | 15 | 0.0324 | 0.0210 | 0.648 ± 0.096 | 31 | 0.686 ± 0.037 |
| of them one given, one taken | 15 | 0.0348 | 0.0299 | 0.858 ± 0.111 | 98 | 0.889 ± 0.013 |

A pair is near under 3.5 Å between its oxygens. Every triple of ice in the list is one water with two bonded
neighbours, so there is no far triple to read, and the triples stand by what the middle water gives.

- **The far pairs have nothing left to gain**: law 7 misses them by 0.006 kJ/mol. The near pairs and the triples hold
  the miss.
- **The draws' held sums enter for the first time**, with 49 and 48 twins of pairs laid of each ice (`FINE.md` B10
  asks for 20). The push at rest halves, where it moved by a sixth before. Every push here is over laid and held
  twins together.

**F4 of the third forming**, the same seeds, sides and clock (`node f4.mjs trial3`).

| ice at 240 K, nothing pushes on its sides | side, Å | density, g/cm3 | energy, kJ/mol a molecule |
|---|---|---|---|
| law 7 | 22.099 ± 0.004 (seeds 0.011) | 0.9350 ± 0.0002 (seeds 0.0005) | -53.659 ± 0.012 (seeds 0.026) |
| the formed law | 22.108 ± 0.004 (seeds 0.004) | 0.9342 ± 0.0002 (seeds 0.0002) | -53.658 ± 0.011 (seeds 0.003) |
| the formed law less law 7 | 0.009 ± 0.006 | -0.0008 ± 0.0003 | 0.001 ± 0.017 |

On one walk's places, over eight walks, the formed law less law 7 is 0.0114 ± 0.0001 kJ/mol a molecule and
7.30 ± 0.13 MPa on the sides, outward: 1.05, 2.91 and 7.30 over the three formings. By 9.4 GPa that is 0.08% off the
density, and the walks read 0.09 ± 0.03%. **Ice's own rows make the law's ice lighter, by under a tenth of a percent.
They do not hold the 2%.**

## The turning's spring: I6, I7 and I8

`node ../ice/spring.mjs read`, on the five waters of ice at rest, every solve standing, the travels' step with them.

| number | its bar | x | y | z | standing |
|---|---|---|---|---|---|
| I6 a turning's solved slopes, kJ/mol a radian² | each within 10% of their mean | 118 to 133 | 229 to 274 | 240 to 290 | |
| of it the furthest from the mean | 10% | 8.3% | 9.9% | 12.4% | met about x and y, **missed about z** |
| I7 the law's turning spring over the solved | its error under 0.05 | 0.995 ± 0.001 | 0.981 ± 0.003 | 1.004 ± 0.002 | met |
| I8 the same for a travel, the pairs' step in | foretold 1.00 ± 0.10 | 1.009 ± 0.003 | 1.015 ± 0.002 | 1.012 ± 0.002 | as foretold |

- **Law 7's spring of a turning in ice is the solved one within 2% on each axis.** The offset was foretold at 1.10 to
  1.25 if it sits here, and 1.00 ± 0.05 clears it. The five waters clear it each by itself: the furthest is 0.972.
- **I6's miss is the waters' own.** One water of five is 12.4% stiffer about z than their mean. The law's slopes of
  the same five spread the same way, and its ratio on that water is 0.997. So five waters do not give one spring of
  ice
  to 10% about z, and the ratio of I7, taken a water at a time, does not feel it.
- The law's travels are 1 to 2% too stiff. Without the pairs' step they read 1.02 to 1.03.

## What is not done

No task of this line is open. Law 8's numbers are not formed: no module of the tree takes a number from the trials.
