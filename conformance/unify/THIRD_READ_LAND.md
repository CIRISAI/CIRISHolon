**Superseded:** the proposed texts below are replaced by `conformance/unify/landing5/NU_TEXT.md`.

# The third of a bit: the direction term, landed (campaign 118)

## The derivation, smallest piece first

1. NU-DOSE-1's moving read acts once a frame (`NU_DOSE1_STAKE.md`, line 50).
2. One frame writes a third of the bit, and the beat makes it whole (`RipplesWrite.thirds_make_beat`, ruled derived
   2026-12-14).
3. So the frame's read holds a third of the whole bit's strength. A third in the turn: three turns of `pi/12` make the
   quarter turn that writes one bit, strength `1 - sqrt 3 / 2 = 0.1340` (`NuThirdRead.turn_third`, `three_turns`). A third
   in the records' overlap, the width (`ReadWidth.record_overlap`), and in the marked weight, both linear in the strength:
   `1/3` (`NuThirdRead.weight_third`). On NU-DOSE-1's channel, which takes a fresh bath bit every frame, only the turn adds
   three thirds to a whole; both are staked, and the conclusion holds in either.
4. Both lie inside the window where the walk takes the third pattern with the read, `lambda` from `0.0056998` to
   `0.6242268` (amendments 4, 5; `NuThirdRead.both_in_window`).
5. Read at both (amendment 8, twice, byte-equal): `Delta_3 = -1.5537e-6` and `-5.5790e-6`, bars `9.0e-14` and `9.6e-14`,
   WITH (`NuThirdRead.Rows`, `takes_with`).
6. So `s = 1`: the third rides with the read, the lightest against it, the heavy state with it, and `NuOrder.with_table`
   gives `2.24`, `8.96`, `50.17` meV, sum `61.37`, gap ratio `33.361` (`NuThirdRead.third_read_table`; 7 theorems, zero
   errors, the plant `deltaW = +5.579e-6` refused).

## STEELMAN.md, row "neutrino mass values", the frame's cell (the word stays "partly")

Before (once on `origin/main` at c5c9e542):

> the weak read off the corners derived up to one term: any read blind to the read's direction gives both members of the third orbit one bit (`NuWeakRead.no_blind_read`), and the beat's parity read against moving with the read is the corners' bit at every corner and reads exactly the rows of `2.24`, `8.96`, `50.17` meV, the lightest fixing the term's sign (`NuWeakRead.weakRead_corner`, `weakRead_table`, `against_loses_lightest`); owed: the direction term from the walk, the beat's turn about the read's axis; the rest row's edge convention; the link's form `m1^4 = 3/(8 pi N^2)` (all 118); and tan beta (136);

After:

> the weak read off the corners derived: any read blind to the read's direction gives both members of the third orbit one bit (`NuWeakRead.no_blind_read`), and the beat's parity read against moving with the read is the corners' bit at every corner and reads exactly the rows of `2.24`, `8.96`, `50.17` meV, the lightest fixing the term's sign (`NuWeakRead.weakRead_corner`, `weakRead_table`, `against_loses_lightest`); the direction term derived and run: the read acts once a frame and a frame writes a third of the bit, strength `0.1340` in the turn and `1/3` in the overlap, both inside the window where the walk takes the third pattern with the read (`lambda` from `0.0057` to `0.6242`), read with it at both (NU-DOSE-1 amendment 8, twice, byte-equal), so the third rides with the read (`NuThirdRead.third_read_table`); owed: the rest row's edge convention; the link's form `m1^4 = 3/(8 pi N^2)` (both 118); and tan beta (136);

## CLAUDE.md, "In part", the neutrino clause

Before (once on `origin/main` at c5c9e542):

> the weak read off the corners derived up to one term, the beat's parity read against moving with the read, which gives exactly the table, `NuWeakRead.weakRead_table`; that term from the walk is 118's)

After:

> the weak read off the corners derived, the beat's parity read against moving with the read, which gives exactly the table, `NuWeakRead.weakRead_table`, the term the frame's read at a third of the bit, inside the window where the walk takes the third pattern with the read, `NuThirdRead.third_read_table`; the rest row's edge and the link `m1^4 = 3/(8 pi N^2)` are 118's)

(The "Owed" bullet's "the neutrino rule's weak read off the corners" in the heavy spectrum's list then reads "the
neutrino rule's rest-row edge and link".)

## CAMPAIGNS.md, campaign 118, a line

> THIRD-READ (2026-12-15, `conformance/unify/THIRD_READ_LAND.md`, `NU_DOSE1_RESULTS_A5.md`, `_A7.md`, `_A8.md`,
> `lean/CIRISHolon/NuThirdRead.lean`, 7 theorems, `NuShareStrength.lean`, 7 theorems, zero errors): the direction term is
> derived and run. NU-DOSE-1's window is `lambda` from `0.0056998` to `0.6242268` (amendments 4, 5); the frame's read at a
> third of the bit, `0.1340` (turn) and `1/3` (overlap), reads WITH at both (amendment 8, twice, byte-equal), and at
> `3/16`, `1/2` (amendment 7); `s = 1`, the table. Amendment 6 closed unread. Owed: the rest row's edge convention; the
> link's form `m1^4 = 3/(8 pi N^2)`; the take on the beat's own carrier just off each of the 36 nodes (a run, staked
> alone); tan beta (136). Branch `unify/weak-read`.

## `papers/tower/CLAIMS.tsv`, rows

New row:

```
SM594t	STEELMAN.md:594	(`NuThirdRead.third_read_table`)	the frame's read at a third of the bit, in the turn and in the overlap, lies inside NU-DOSE-1's window and the walk takes the third pattern with the read there, so s = 1 and the table	derived	NuThirdRead.third_read_table, NuThirdRead.turn_third, NuThirdRead.weight_third, NuThirdRead.both_in_window, NuThirdRead.takes_with, NuShareStrength.share_of_weight	PROVED	the kernel's sign is the run's rows (NuThirdRead.Rows; NU-DOSE-1 amendment 8, conformance/unify/NU_DOSE1_RESULTS_A8.md); the measure of a third is not fixed by the read, both are staked	-
CL-nu3	CLAUDE.md	`NuThirdRead.third_read_table`	the neutrino clause: the term the frame's read at a third of the bit	derived	NuThirdRead.third_read_table	PROVED	-	-
```

Changed row `SM594w`, note column: `the direction term derived (SM594t)` in place of `the direction term from the walk is
owed (118; WEAK_READ_NOTE.md)`.
