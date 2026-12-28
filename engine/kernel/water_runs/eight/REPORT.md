# Line eight (machine 31): law 8's rows and its text, and what ice's own rows do to the law

Build mode, from `engine/kernel/briefs/EIGHT.md` (brief 40, tier S5a) and `../notes/EIGHT.md`. No module of the tree
takes a number from here. The forming is on trial.

## What stands

| task | standing |
|---|---|
| S5a: the map's host of six words, law 8's text on law 7's numbers | built; the gate 7 of 7 on two runs, its planted faults 11 of 11 |
| the law's miss at ice's places, one table | read on 848 lines of the list and 24 solved here |
| the first forming with ice's rows | F1 to F4 read; F2 misses its bar |
| the turning's spring, I6 to I8 | two of five waters |
| the forming again at half more of the list, and at the whole | waits for the list |

## The law's miss at ice's own places

`node table.mjs`. The miss is the solve less law 7, times what a middle molecule meets of the kind. The push is the
slope of that sum in ln V, from places at −2% and +2% in volume: what the solves add to law 7's push. A positive one
presses the ice together. An error is the scatter over the places over the root of their count. 872 lines of 2,320.

| source | kind | a molecule meets | places | the miss, kJ/mol a molecule | strained places | its push, MPa |
|---|---|---|---|---|---|---|
| ice at rest | a bond | 2.00 | 5 | 0.027 ± 0.012 | 5 | -21 ± 3 |
| ice at rest | a second neighbour | 6.00 | 6 | -0.008 ± 0.014 | 6 | -11 ± 1 |
| ice at rest | a triple, both bonds given | 1.00 | 7 | 0.021 ± 0.018 | 6 | 12 ± 6 |
| ice at rest | a triple, both taken | 1.00 | 6 | -0.036 ± 0.008 | 6 | -20 ± 8 |
| ice at rest | a triple, one given, one taken | 4.00 | 7 | -0.049 ± 0.040 | 6 | -36 ± 7 |
| **ice at rest** | **the sum**, 5 kinds, 5 in the push | | | -0.045 ± 0.048 | | -75 ± 13 |
| ice at 240 K | a bond | 1.99 | 4 | 0.053 ± 0.013 | 4 | -10 ± 7 |
| ice at 240 K | a second neighbour | 5.97 | 6 | 0.066 ± 0.016 | 6 | -9 ± 2 |
| ice at 240 K | a triple, both bonds given | 0.99 | 7 | 0.056 ± 0.033 | 6 | 1 ± 12 |
| ice at 240 K | a triple, both taken | 1.00 | 6 | -0.038 ± 0.026 | 6 | 2 ± 17 |
| ice at 240 K | a triple, one given, one taken | 3.98 | 7 | 0.023 ± 0.042 | 6 | -38 ± 13 |
| **ice at 240 K** | **the sum**, 5 kinds, 5 in the push | | | 0.160 ± 0.063 | | -54 ± 25 |
| the liquid at 300 K | a bond | 1.84 | 6 | 0.005 ± 0.023 | 0 | none |
| the liquid at 300 K | a second neighbour | 4.93 | 4 | 0.047 ± 0.040 | 0 | none |
| the liquid at 300 K | a triple, both bonds given | 0.87 | 6 | 0.014 ± 0.029 | 0 | none |
| the liquid at 300 K | a triple, both taken | 0.90 | 7 | 0.026 ± 0.024 | 0 | none |
| the liquid at 300 K | a triple, one given, one taken | 3.41 | 7 | 0.054 ± 0.096 | 0 | none |
| **the liquid at 300 K** | **the sum**, 5 kinds, 0 in the push | | | 0.146 ± 0.113 | | none |

**Law 7 presses ice together too much on the kinds read here, not too little.** The solves push ice at rest apart by
75 ± 13 MPa more than the law does, and ice at 240 K by 54 ± 25 MPa. By law 7's own stiffness at 60 K, 12.7 GPa
(`S5S_RESULTS.md`), 75 MPa is 0.6% of the volume at rest. Ice under law 7 is about 2% too light, and right rows at
these places make it lighter. So the rows read so far do not hold the gap.

- **The second neighbours push apart too**, by 11 ± 1 MPa at rest and 9 ± 2 MPa at 240 K. The list keeps their step at
  −2% and +2% for its end, so this line solved those 24 steps itself, into `../ice/shares/8/`. They stand after the
  first forming and are not in it.
- The counts are 4 to 7 places a kind. An error from 5 places is itself known within a third.
- The liquid's control has no strained places in the list, so it has no push.
- The liquid's miss is 0.146 ± 0.113 kJ/mol a molecule, and ice's at rest −0.045 ± 0.048.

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
  −0.0085 ± 0.0001 kJ/mol a molecule in energy and 1.05 ± 0.06 MPa in the push on the sides. By law 7's stiffness
  at 235 K, 9.4 GPa, 1 MPa is 0.01% of the density.
- The walks' own difference in energy, −0.071 ± 0.022, is eight times the difference on one walk's places. It is the
  walks' slow drift, which blocks of 10 ps do not see, and no reading of the laws: two seeds of law 7 stand 0.05
  apart by themselves.
- These are numbers of the slab with its free ends, as machine 21 reads them, 0.9349 ± 0.0003 g/cm³ at 22.10 Å. The
  ice inside is 0.927 to 0.931 g/cm³ (`S5S_RESULTS.md`, machine 21's report).

## The turning's spring: I6, I7 and I8

`node ../ice/spring.mjs read`, on the two waters of five whose turnings are solved whole, the pairs' step at the rest
and at ±20°.

| number | its bar | about or along x | y | z | standing |
|---|---|---|---|---|---|
| I6 the solved slopes, lowest to highest | within 10% of their mean | 2% | 9% | 6% | met on two waters |
| I7 the law's turning spring over the solved | its error under 0.05 | 0.993 ± 0.002 | 0.976 ± 0.004 | 1.004 ± 0.001 | met on two waters |
| I8 the same for a travel, the pairs' step not in | | 1.017 ± 0.006 | 1.033 ± 0.004 | 1.026 ± 0.000 | the step waits |

**Law 7's spring of a turning in ice is the solved one within 2.4% on each axis.** The offset was foretold at 1.10 to
1.25 if it sits here, and 1.00 ± 0.05 clears it. Two waters clear it. An error from two waters is a scatter of two.
The pairs' step takes 3 to 8 kJ/mol a radian squared off the solved springs, 2 to 3% of them.

## What is not done

The travels' step; the formings on the longer list.
