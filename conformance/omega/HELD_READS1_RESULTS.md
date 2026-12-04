# HELD-READS-1: results

Staked in `HELD_READS1_STAKE.md` (frozen, commit 31f9c6b2). Instrument committed before the run
(98348475). Run: `held_reads1 32 --threads 4`, 1204.8 s, output in `HELD_READS1_RUN.txt`. Every
gate is green; branch B0 (instrument fault) did not fire.

## What a read between the words can hold

A read along the diagonal `(1,1,1)/sqrt3` holds free patterns only BETWEEN the words.

| place in the frame | 0 (word) | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| free modes, diagonal read | 0 | 12 | 20 | 20 | 12 |
| of them held at this place and at no word | 0 | 0 | 8 | 2 | 2 |

The same five counts repeat in each of the beat's three frames. The 108 distinct modes are beat
P modes of period 3 (54) and period 6 (54). Each persists for the whole run of beats with
overlap `0.999999999999` or better. Their speeds lie in the ranges PERIOD-SPEEDS-1 gave for those
periods (`0.324082..0.511443` and `0.272666..0.623391`), worst excess `1.951e-7` against `1e-6`.

The counts at lattice 32 equal the counts at lattice 16: the modes sit on the sublattice of
momenta that are multiples of `2 pi / 8`, and a finer lattice adds none.

A read along one axis holds 504 distinct free modes, of beat periods 4, 8, 16 and 32, and none of
them is held between the words only. The two generic reads `(1,2,3)/sqrt14` and `(1,2,2)/3` hold
no free mode at any place.

## Predictions

| | prediction | result |
|---|---|---|
| P1 | diagonal read: no free mode at places 0, 5, 10 | MET (0, 0, 0) |
| P2 | free modes at all twelve places between, 12, 20, 20, 12 per frame | MET |
| P3 | those modes are of beat period 3 and 6 only | MET (54, 54) |
| P4 | held between the words only: 8, 2, 2 at the second to fourth places | MET |
| P5 | axis reads hold nothing between the words only | MET |
| P6 | the two generic reads hold nothing | MET |
| P7 | every free mode persists and moves at its class's speed | MET |

Branches read: B (B-exclusive and B-off-word-only fire for the diagonal read and for no other);
A-flat (one price of holding at every place, differing by at most 3.8 parts in ten thousand);
H-costlier (a comb of reads costs 1.36 to 1.88 times the single read); Hs-aligned.

Checks: C1 MET (`5.311e-7`), C2 MET, C4 MET. C5 read `2.670e-3` against its bar of `1e-3`: off
the words the drive's response at strength 0.05 is not twice its response at 0.025 to one part
in a thousand. The response there is linear to 0.27 %.

## The tick walk

`held_ticks1` (output in `HELD_READS1_TICKS_RUN.txt`): every tick gate green. C3 MET: on the
two-sector tick walk a read after `j` of a frame's `parts` ticks leaves `b - j/parts`, for
`parts` of 2, 4, 5 and 6 as for 3, to 0.2 %.

## Plants

All fourteen planted faults are convicted by the gate the stake names for each
(`HELD_READS1_PLANTS_RUN.txt`). Plant (vii)'s own check read periods off a table that keeps only
the eight classes of the census, so periods 5 and 15 could not show in it; it now reads the labels
themselves, as MASS-PERIOD-1's plant does, and finds 12 modes of period 5 and 24 of period 15.
That fix was made after the staked run and touches no gate and no read.
