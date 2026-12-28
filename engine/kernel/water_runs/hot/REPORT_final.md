# The final law's critical point by hot slabs, with the nuclei's width in the walk

Law digest `aa5b41eeeec36cc5`, module `78f55aab…`, edition `4-315221ec`, scale 1. The hosts and the module's record are
machine 53's, `6fa4834f1a`. The method is machine 4's (`read5h.mjs`, copied here byte for byte). Real water is set
beside no row.

## The reading so far

**From the three hot slabs that hold one body of liquid, 590, 610 and 635 K: 653.2 ± 3.0 K, 24.0 ± 1.5 MPa and 0.353 ±
0.010 g/cm³. With the sheet's own slabs at 530 and 570 K: 651.5 ± 2.0 K, 24.8 ± 1.6 MPa and 0.342 ± 0.007 g/cm³.** The
first sheet's function has 641 ± 14 K, 17.7 ± 3.6 MPa and 0.18 ± 0.07 g/cm³.

The slab at 625 K joins no law. After the melting its liquid stood in two bodies with steam between them, for the first
180 ps of the 300 read; they joined near 200 ps. A second walk of it is under way, melted at 600 K where the first was
melted at 660 K.

| T, K | liquid, g/cm³ | steam, g/cm³ | push by the walls, MPa | by the molecules, MPa | skin's width, Å | read, ps |
|---|---|---|---|---|---|---|
| 530, the sheet's | 0.7911 ± 0.0039 | 0.0168 ± 0.0018 | 3.08 ± 0.47 | 3.04 ± 0.89 | 3.59 ± 0.14 | 120 |
| 570, the sheet's | 0.7262 ± 0.0059 | 0.0538 ± 0.0057 | 7.40 ± 0.53 | 7.15 ± 0.80 | 4.57 ± 0.28 | 120 |
| 590 | 0.6753 ± 0.0071 | 0.0586 ± 0.0013 | 10.94 ± 0.16 | 10.73 ± 0.67 | 5.44 ± 0.33 | 240 |
| 610 | 0.6312 ± 0.0097 | 0.0967 ± 0.0092 | 14.09 ± 0.38 | 14.28 ± 0.56 | 7.26 ± 0.72 | 240 |
| 625, two bodies | no reading | no reading | 18.69 ± 0.56 | 17.69 ± 0.15 | no reading | 240 |
| 635 | 0.5624 ± 0.0059 | 0.1498 ± 0.0138 | 19.75 ± 0.90 | 20.16 ± 0.35 | 7.39 ± 0.49 | 240 |

The universal law by the exponent 0.326, and how the choice of the slabs moves it:

| slabs | Tc, K | density, g/cm³ | push, MPa | chi2 a degree: gap, diameter, push |
|---|---|---|---|---|
| 590, 610, 635 | 653.2 ± 3.0 | 0.353 ± 0.010 | 24.0 ± 1.5 | 0.54, 0.05, 0.33 |
| 530 to 610, 635 | 651.5 ± 2.0 | 0.342 ± 0.007 | 24.8 ± 1.6 | 0.56, 2.07, 1.81 |
| 590, 610, 635, the first 60 ps kept | 650.2 ± 2.2 | 0.348 ± 0.008 | 23.6 ± 0.9 | 0.00, 0.36, 0.01 |
| 530 to 610, 635, the first 60 ps kept | 650.5 ± 1.6 | 0.343 ± 0.005 | 24.3 ± 0.8 | 0.22, 1.23, 1.05 |
| all four hot, by the rules as first written | 648.5 ± 9.4 | 0.352 ± 0.012 | 24.3 ± 3.1 | 14.89, 1.62, 2.10 |
| all six, the same | 648.0 ± 4.8 | 0.343 ± 0.008 | 24.7 ± 1.9 | 7.51, 2.26, 1.84 |

## How it was walked

A slab is unit W2 of `press5v.mjs` on `places_hot.json`: 600 molecules, 22.252 Å a side, a head of 40 Å, 119.53 Å between
the walls. It is melted for 16 ps at 660 K, stands 60 ps at its own temperature with no spread, waits 60 ps under the
spread, and is read for 300 ps. The bath draws the travel at 0.1 a ps and the turnings at 40. No host refused a place.
A slab took 71 to 87 minutes on one processor.

## How it was read

`node read_hot.mjs`, and `node read_hot.mjs test`. A unit W2 keeps 40 bins, 3 Å each here. Each block of 2 ps is moved by
the slab's own middle, a part of 50 ps is met by two tanh skins, and a bin's own width is taken out of the skin's.

- **Written before a hot slab was read:** the parts, the bins left out by the walls, and the rule that the first 60 ps
  are left out for all four where any slab's halves stand over 2 joint errors apart. 625 K's steam stands 4.7 apart,
  so they are left out.
- **Written after:** the rule that a part whose skin is narrower than a bin holds two bodies. Three of 625 K's four
  parts are such, and no part of any other slab. The law on all four stands in the table beside it.
- **The sheet's slabs** are read for 120 ps, in five parts of 24 ps, under a bath of 1 a ps.
- **The errors** come from four parts of 50 ps a slab. That is few near the critical point.

| test of the reader | bar | reading | |
|---|---|---|---|
| a slab laid by hand, still, wandering 6 Å, and with 5% noise | 0.004 g/cm³, 0.25 Å | at most 0.0014 g/cm³ and 0.13 Å | met |
| a law laid by hand | 1e-6 | its point comes back | met |
| `read5h.mjs`'s own bar, on the four densities that it holds | 3 K | 0.57 K | met |
