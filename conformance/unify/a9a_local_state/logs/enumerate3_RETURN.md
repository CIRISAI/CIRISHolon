# RETURN3: enumerate3.mjs (corrected copy of enumerate2.mjs)

## The defect
In enumerate2, equality on "every operator P rho P" and the HS^2 at the first failing input were read at sorted-mode positions only. This is right for per-site maps, but per walker (and for the lone-walker product) the output operator is invariant under conjugation by the relabellings, yet it need not stay in the sector. For example, a plus input can produce a minus-times-minus component. Entries elsewhere were never read.

## The change (enumerate3.mjs; everything else is the same code)
- The maps are applied on the full space (composite Kraus vectors K u_i for the sector inputs u_i = P e_f).
- The first failing input is searched lexicographically as before. Every entry of the difference is now read. All maps commute with conjugation by relabellings, so rows at the sorted tuples and all columns determine every entry, and HS^2 weights each row by its orbit size.
- Shortcuts are now decided on full-space Kraus matrices (single Kraus, or identical Kraus lists).
- C8, C10, C13 (i) and C15 all use the new comparison.
- Every "differs" in C10 and C13 (i) now prints `differenceAtFirstFailingInput`. At N = 2 this is every entry of the difference. At N = 3 it is the rows at the sorted tuples, with all columns, and the representation is stated in the entry.

## Self-check (printed under `extras.selfCheck`; also per case as `selfCheck`)
- C8: the verdict, first input and HS^2 are recomputed from the printed matrix-unit entries.
- "differs" cases: verdict and HS^2 are recomputed from the printed difference entries. At N <= 2 they are also recomputed by a dense oracle.
- "equal" cases that are not shortcuts get a dense probe on a combination of sector inputs.
- Result: 574 of 574 cases agree, with no disagreements. A shortcut "equal" has no printed entries to recompute from.

## What changed against enumerate2
- Verdict flips (all equal -> differs), item C8, fine cell, per walker, A = sigma_z, N = 2, minus sector, kept versus fresh. They occur at T1 and T2, and at TX under `extras`. The new first failing input is f = g = (0,1). The HS^2 at T1 is 95241197979648/2384185791015625.
- First failing input changed: 24 cases, mostly C10 N = 2, 3 minus, per walker and per-site kept-vs-lone. The input (f,g) was previously reported at a sorted position.
- Same first input but different HS^2: 78 cases (for example C8 sigma_x per walker N = 2, 3 plus; C10 plus and minus per walker).
- The verdicts in C13 (i), C15 and the C10 "equal" cases are unchanged.

## Runs
All three give the same sha256 (46,893,006 bytes), each about 6 minutes:
748fd64dfea1853123a18e91594dde7f49f12f85ef2d95e4a81e948b6a9629dd
- run3A.json (forward)
- run3B.json (`ORDER=reversed`)
- run3C.json (node@25, which links to the same Node 26.3.0)

## Not computed
Nothing. No search was stopped by the operation budget.
