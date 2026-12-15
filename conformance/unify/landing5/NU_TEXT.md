# Landing 5: the neutrino text (campaign 118)

Branch `unify/weak-read`. Sources: `conformance/unify/READ_STACK.md`, `NU_DOSE1_RESULTS_A4.md`, `_A5.md`, `_A7.md`,
`_A8.md`; `lean/CIRISHolon/ReadStack.lean`, `NuThirdRead.lean`, `NuShareStrength.lean`. Amendment 8 read WITH at both
points: `Delta_3 = -1.553700760e-6` at `lambda = 0.1339746` and `-5.579014276e-6` at `lambda = 1/3`.

## 4. `STEELMAN.md`, row "neutrino mass values", the frame's cell (the word stays "partly")

Before (exactly once on `origin/main` at c5c9e542):

> owed: the direction term from the walk, the beat's turn about the read's axis; the rest row's edge convention;

After:

> the direction term read on the kernel: under a read moving at light's speed, taken once a frame on one frame repeated with a fresh reader each frame, the walk takes the third pattern moving with the read, the table's rows, at every strength from `0.0057` to `0.6242`, and the one moving against it above that (NU-DOSE-1, amendments 4 to 8); a frame's third of the bit is the strength `0.1340` as a third of the turn and `1/3` as a third of the weight, both inside the window and both read (`NuThirdRead.both_in_window`, `NuThirdRead.third_read_table`), so there the rule's rows are `2.24`, `8.96`, `50.17` meV; three frames' reads make the beat's one whole bit only on one reader kept across the beat, three turns of `pi/12`, and on a fresh reader each frame they leave `8/27` unwritten (`ReadStack.kept_three_thirds`, `fresh_three_thirds`); owed: the same take on three stacked frames with one reader kept across the beat; the rest row's edge convention;

## 5. `CLAUDE.md`, "In part", the neutrino clause

Before (exactly once on `origin/main` at c5c9e542):

> which gives exactly the table, `NuWeakRead.weakRead_table`; that term from the walk is 118's);

After:

> which gives exactly the table, `NuWeakRead.weakRead_table`; that term read on the kernel: on one frame repeated with a fresh reader each frame the walk takes the third pattern with the read at every strength from `0.0057` to `0.6242`, which holds a frame's third of the bit, NU-DOSE-1 and `ReadStack.lean`; the same take on three stacked frames with one kept reader is 118's);

## 5b. `CLAUDE.md`, "Owed", the heavy spectrum's list (and the same phrase in `STEELMAN.md`, "The owed edges")

Before (exactly once in each on `origin/main` at c5c9e542):

> the neutrino rule's weak read off the corners

After:

> the neutrino rule's take on three stacked frames with one kept reader, its rest-row edge and its link

The new sentence of item 4 follows "the weak read off the corners derived up to one term" in the cell, which stays as it
is on main; the same in the `CLAUDE.md` clause of item 5.

## 6a. `CAMPAIGNS.md`, campaign 118, a line

> READ-STACK (2026-12-15, `conformance/unify/READ_STACK.md`, `NU_DOSE1_RESULTS_A5.md`, `_A7.md`, `_A8.md`;
> `lean/CIRISHolon/ReadStack.lean`, 7 theorems, `NuThirdRead.lean`, 7, `NuShareStrength.lean`, 7, zero errors): NU-DOSE-1's
> window, the walk taking the third pattern with the read, is `lambda` from `0.0056998` to `0.6242268` (amendments 4, 5:
> EDGE at `h = 0.3741313`); at `3/16`, `1/3`, `1/2` (amendment 7) and at a frame's third in both measures, `0.1339746` and
> `1/3` (amendment 8, read twice, byte-equal), WITH; so on one frame repeated with a fresh reader each frame, `s = 1` and
> the table. Three frames' reads make one bit whole only on a kept reader (three turns of `pi/12`); a fresh reader each
> frame leaves `8/27`. Amendment 6 (the other node orbits on the frame carrier) closed unread: the frame carrier does not
> see the beat's nodes. Owed, a run: the same take on three stacked frames, the beat's own carrier, with one reader kept
> across the beat, staked alone; the rest row's edge convention; the link's form `m1^4 = 3/(8 pi N^2)`. Branch
> `unify/weak-read`.

## 6b. `papers/tower/CLAIMS.tsv`, rows

New rows (tab-separated):

```
SM594s	STEELMAN.md:594	(`NuThirdRead.both_in_window`, `NuThirdRead.third_read_table`)	a frame's third of the bit, 0.1340 as a third of the turn and 1/3 as a third of the weight, lies inside NU-DOSE-1's window, and the walk takes the third pattern with the read there, so s = 1 and the table	derived	NuThirdRead.both_in_window, NuThirdRead.third_read_table, NuThirdRead.takes_with, NuThirdRead.turn_third, NuThirdRead.weight_third, ReadStack.thirds_in_window, ReadStack.stack_table	PROVED	the kernel's sign is the run's rows (NuThirdRead.Rows; NU-DOSE-1 amendment 8, NU_DOSE1_RESULTS_A8.md); the regime is one frame repeated with a fresh reader each frame	-
SM594k	STEELMAN.md:594	(`ReadStack.kept_three_thirds`, `fresh_three_thirds`)	three frames' reads make one bit whole on one kept reader (three turns of pi/12) and leave 8/27 on a fresh reader each frame	derived	ReadStack.kept_three_thirds, ReadStack.fresh_three_thirds, ReadStack.kept_stack, ReadStack.turn_step, ReadStack.fresh_two	PROVED	the take on three stacked frames with one kept reader is owed (118; READ_STACK.md)	-
CL-nu3	CLAUDE.md	`ReadStack.lean`	the neutrino clause: the term read on the kernel, holding a frame's third of the bit	derived	NuThirdRead.third_read_table, ReadStack.kept_three_thirds, ReadStack.fresh_three_thirds	PROVED	the take on three stacked frames with one kept reader is owed (118)	-
```

Changed row `SM594w`, note column: `the direction term read on the kernel in NU-DOSE-1's regime (SM594s); its take on three
stacked frames with one kept reader is owed (118)` in place of `the direction term from the walk is owed (118;
WEAK_READ_NOTE.md)`.

`THIRD_READ_LAND.md` (17c3d8fe) is the earlier draft of this text; this file replaces it.
