A read after a defect was found and its corrected values were seen by a reader before the rerun (15, 17, 17):
amendment 3 says so (`A5_OMITTED_BOUND_AMEND3.md` section 2); this read confirms them.

# A5 with A4a (OMITTED-BOUND): results of the read runs, DSTAR read under amendment 3

## The headline

A5's omitted-history bound meets `1e-6` at depths 15, 17 and 17 for L = 12, 18 and 24. That depth is where the
binomial chance of more than d neighbours in the 216-site window falls below the bar, using the trivial cap of 2. The
bound shows no decay of omitted history from depth 4 on.

Not to be said from this: that 15 to 17 steps of shared history are needed, or that omitted history decays.

Stake `conformance/unify/A5_OMITTED_BOUND_STAKE.md`, frozen at d8136186 (unchanged since). Amendment 1
`A5_OMITTED_BOUND_AMEND1.md` (203a88c2), amendment 2 `A5_OMITTED_BOUND_AMEND2.md` (ad4f6462) and amendment 3
`A5_OMITTED_BOUND_AMEND3.md` (83484f90), each committed alone before the runs it governs. Amendment 3 came after the
first read: it withdrew that read's DSTAR answer, fixed the profile (6007cd9e) and added gates G-COMPLETE and G-SECOND.
LEAN, CLOSED, ENUM and LOOSE were read from the first read runs (2026-12-19, instruments at 70262ce0) and stand as
scored: the fix changed only `a4a_profile.mjs` and `profile_compare.mjs`, and none of their gate programs
(`a5_gates.mjs`, `a5_heldout.mjs`, `a5_gnorm.mjs`, `labelled_norm.mjs`) imports either. DSTAR is read here from the
amendment 3 profile runs 1 and 2 (6007cd9e). Written by the forward study (CIRISHolon forward study, Claude Fable 5.2),
local and not pushed. No person has reviewed these results.

## The result

**LEAN reads PROVED-AS-STATED. CLOSED reads K2. ENUM reads ABOVE-ALL. LOOSE reads HELD. DSTAR reads DSTAR-15 at
L = 12, DSTAR-17 at L = 18 and DSTAR-17 at L = 24.** Read from runs 1 and 2, "2 of 3": run 3 waits for the old box.

- **DSTAR.** No gate is red, CLOSED is K2, ENUM is ABOVE-ALL and LOOSE is HELD, so the rule reads a depth. The r = 2
  component `c(d) · 144` first meets `1e-6` at d = 15 at L = 12 (1.0458467978354783e-7; d = 14 gives
  1.4836390883001129e-6), at d = 17 at L = 18 (1.921559131759481e-7; d = 16 gives 1.4511815143455473e-6) and at
  d = 17 at L = 24 (5.260917026127884e-7; d = 16 gives 3.492465281295435e-6)
  (`a5_runs/logs/amend3_run1_a4a_profile.log`). The row is 0.1109380733810278, 0.1212104793848354,
  0.12379050334364994 at d = 1 (the depth-1 row on record), largest at d = 4 (43.63684941152219, 50.47363373771699,
  52.06254749096989), and at the complete depth d = 19 it is 1.5297713040759342e-13, 1.400399326988346e-9,
  5.1508041538475625e-9 (`a5_runs/logs/amend3_run1_table.jsonl`), the remainder and the tail alone. The layer at d*
  for n = 19 cannot be built here (`pairSizes` refuses it); the profile prints upper counts, marked "upper count":
  at L = 12 (d = 15) 4.017e27 orbits, 4.205e33 amplitudes, 4.229e39 travel edges, 4.143e39 stored edges; at L = 18
  and 24 (d = 17) 4.015e27, 4.204e33, 4.229e39, 4.143e39. The 1 GiB arena holds 2^30 bytes. The run gives these upper
  counts and no lower count, so it does not decide whether layer d* fits the arena; the stake leaves affordability
  to A4 (section 16). Run 1 against run 2: 1,387 table keys within 6.2e-16 relative
  (`amend3_compare_precheck.log`). d* rises from 15 to 17 as L grows, because the binomial weights approach
  Poisson(3), and K2's `hhat_j` falls in j for no n: neither of the stake's surprises (section 10) fired. Each surprise
  checks the instrument (the weights, K2's growth in j), not the walk.
- **What the DSTAR number is.** Amendment 3 records that from depth 4 on K2's base sits at its cap 2 for every
  incomplete sample, so each row is set by the binomial weight of the samples with more than d spectators. Checked on
  the fixed tables (`a5_runs/cap_check.mjs`, log `a5_runs/logs/amend3_cap_check.log`): at every L and every
  d = 4..19, every sample with n ≤ d has base exactly 0 and every sample with n > d has base exactly 2. The table's
  `omitted` equals `2 w(d)`, with `w(d) = sum_{n=d+1..19} prob_n` in exact rational arithmetic, and its `r2` equals
  `144 (2 w(d) + trunc_max · sum_{n≤19} prob_n + tail)`, to 3.0e-15 relative on run 1's table, 2.9e-15 on run 2's and
  5.4e-16 on the second program's. At d = 3 the samples n = 4, 5, 6 sit below the cap, and at d = 1, 2 more do;
  there the row is not the cap row. So the DSTAR depth is the first d with `288 w(d) + 144 tail ≤ 1e-6`; 144 tail is
  1.5e-13, 1.4e-9 and 5.2e-9 at L = 12, 18, 24. At L = 12, `288 w(d)` is 1.484e-6 at d = 14 and 1.046e-7 at d = 15;
  at L = 18, 1.450e-6 at d = 16 and 1.908e-7 at d = 17; at L = 24, 3.487e-6 at d = 16 and 5.209e-7 at d = 17.
  **This depth is the first at which 288 times the binomial weight of samples with more than d spectators (the cap 2
  times the r = 2 multiplier 144) falls below the bar. The density, the window and L fix it; no walk dynamics enters
  it. It is not a depth of history needed. The bound shows no decay of omitted history from depth 4 on.** K2's
  `hhat_j` at j ≥ 2 enter the rows from depth 4 on only by being large enough that `min(2, ·) = 2`. A larger `hhat_j`
  gives the same rows; a smaller one could only lower them. The depths 15, 17, 17 are the depths of the trivial bound 2,
  and no count function gives rows above them.
- **ENUM.** K2 was compared on 55 (box, j) pairs (54 of them against `h_j`). None falls below `lam_lo_j − 1e-9` or
  below `h_j − 1e-9`. The smallest `hhat − h` is 1.503585096418907. The candidate-formula variants (n = 1, no pair
  term, P3 half) were convicted on 0 of 55 pairs for each of K1 and K2 (`run1_a5_gates.log`, "reportedNotGated"), so
  ENUM does not tell those variants from the candidate. At n = 19, G-SET19 tells K2's n = 1 and no-pair-term variants
  apart (each fails (ii) at j = 0 and 1); it does not tell K1's apart.
- **LOOSE.** HELD on column E only: the bound formed from the enumerated norms, on three boxes with n ≤ 3 spectators
  (N = 3 L = 4, N = 3 L = 8, N = 4 L = 6); column K was read on no box. Column E gives 4 records and 34 informative
  component comparisons with ratios from 5223.25 to 1.632e7 (median 70108.8); the readers' joint gives 12, from
  5088.18 to 3.813e6 (median 17413.4); no violation. Column E tests the Duhamel step, the majorant's domination and the
  kernel's truncated read on those boxes; it tests no candidate's counts. Column K's plant (K2 with n = 1, and K2
  without its pair term) has 0 informative comparisons on each box, all at the cap.
- **CLOSED.** K1 and K2 both pass G-NORM (b), G-ENUM, G-HELD, G-COST and G-SET19, and every gate's plant is
  convicted. K3 is not derived (COUNTS.md). K2 is admitted by rule order (stake line 36: K2 when K2 passes), not by
  tightness; K1 is reported beside it.
- **LEAN.** `lake env lean CIRISHolon/A5OmittedBound.lean` exits 0 in both first read runs. All six names show
  `[propext, Classical.choice, Quot.sound]` and nothing else. `nine_from_one` is true by construction: for
  `c ≥ 0`, `m ≥ 1` the r = 2 component is the largest of the three; it joins over r only.

What A4 takes (stake section 13): DSTAR-d at each L (15, 17, 17), as an upper bound from the trivial cap 2; the four
sizes at d* for n = 19 (upper counts) and the arena question as stated above; and K2's `hhat_j` as its release bound
printed with its source. At d* every incomplete sample's base is the cap, so A4's release at these depths rests on the
binomial weight and the cap, not on `hhat_j`. Between d = 1 and d = 4 the row rises from 0.11 to 44-52, so no tighter
depth was shown.

## What the depth is

The weight of the samples with more than d spectators is `w(d) = P(Bin(N − 1, p) > d)` over the labelled samples,
`w(d) = sum_{n=d+1..19} prob_n`, with `prob_n = C(N − 1, n) p^n (1 − p)^(N − 1 − n)` and `p = 216 / L^3`, the chance
that one of the other N − 1 walkers sits in the tag's 216-site window (side 12, S = 6). Samples of 20 or more
spectators are the tail, added whole. The depth is the first d with
`144 (2 w(d) + trunc_max sum_{n≤19} prob_n + tail) ≤ 1e-6`. The cap 2 is trivial: an omitted part is the difference of
two unit vectors. Four things fix the depth: the 216-site window, the density 1/72 (N = L^3/72, mean
`(N − 1) p = 3 − 216/L^3` spectators), the box size L and the 20-label limit. theta, T and the `h_j` enter only through
`min(2, ·)`, which they saturate. The depth is not a property of the dynamics.

How it moves (recomputed here in node, exact binomial weights, the staked rule with the tail):

- At density 1/72, L = 12, 18, 24, 48, 96 give depths 15, 17, 17, 17, 18. The Poisson(3) limit gives 18. The depth
  rises with the box and stops at 18.
- At half the density (N = 12, 41, 96; N rounded at L = 18), L = 12, 18, 24 give 10, 12, 13.
- At twice the density (N = 48, 162, 384) no depth meets the bar at L = 12, 18, 24. The tail of 20 or more
  spectators alone gives `144 tail` = 4.0e-5, 3.7e-4 and 5.6e-4, over `1e-6`.

## Every L is one depth from flipping

| L | row at d* − 1 | row at d* | above the bar at d* − 1 | below the bar at d* |
|---|---|---|---|---|
| 12 | 1.484e-6 (d = 14) | 1.046e-7 (d = 15) | 1.48x | 9.56x |
| 18 | 1.451e-6 (d = 16) | 1.922e-7 (d = 17) | 1.45x | 5.20x |
| 24 | 3.492e-6 (d = 16) | 5.261e-7 (d = 17) | 3.49x | 1.90x |

A bar at or above 1.484e-6, 1.451e-6 and 3.492e-6 moves L = 12, 18, 24 to 14, 16 and 16. A bar below 1.046e-7,
1.922e-7 and 5.261e-7 moves them to 16, 18 and 18 (for bars down to 6.1e-9, 2.3e-8 and 7.1e-8, the rows at d* + 1).
A bar 1.5 times looser moves L = 12 and 18; a bar 1.91 times tighter moves L = 24.

## Depths 1 to 4

The bound gets worse with depth here. The r = 2 row at d = 1, 2, 3, 4 is 0.111, 2.09, 23.4, 43.6 at L = 12; 0.121,
2.65, 28.7, 50.5 at L = 18; 0.124, 2.80, 30.0, 52.1 at L = 24 (`a5_runs/logs/amend3_run1_table.jsonl`). From d = 2
on, K2's `hhat_j` enters for every sample with n ≥ 3. On run 1's table K2's 153 steps (j ≥ 2, n ≥ 3) are 7.5 to 160;
the 37 enumerated steps are 0.091 to 0.845, and at N = 3, L = 12 the enumerated `h_0`, `h_1` are 0.130 and 0.241
(stake line 88). ENUM's smallest `hhat − h` is 1.50. The rise from 0.11 to 44-52 is K2's looseness against the
enumerated `h`, not the walk. Decay of omitted history is shown nowhere in this stake.

## What is gated, and what is not

The word "sound" applies to this bound only with this list beside it.

- **Gated:** the Schur step `row_col_norm` (Lean); the row and column hypotheses on 55 enumerable (box, j) pairs and at
  n = 19 for j = 0, 1 (G-ENUM, G-NORM, G-SET19); the enumerated `h_j` against `pairBasis` (G-COPY, G-COPY-A4A); that
  the profile gives base exactly 0 for every sample with n ≤ d, as the stake's "0 at complete depth" and
  `collective.mjs:322` read (G-COMPLETE, 627 exact zero checks); the profile's arithmetic against a second program
  written separately from a sheet that states the rule (G-SECOND, 1,387 keys within 1.2e-14). G-SECOND checks the
  arithmetic of the fixed instrument, not the fix.
- **Not gated:** K2's counts at j ≥ 2 for n ≥ 3 (amendment 2 lines 131-132, amendment 3 section 5 item 1). They enter
  the DSTAR rows at d = 2 and 3, where they bring a base below the cap, and from d = 4 on only through the saturation
  to 2. The DSTAR answer uses only the trivial cap, so these counts do not change it.
- **Not gated:** the cap pattern (from d = 4 on, every incomplete base exactly 2 and every complete base exactly 0).
  `a5_runs/cap_check.mjs` checks it on the three tables. It is not a gate and has no plant.
- **Prose, not Lean:** the Duhamel step and the majorant's domination of the kernel's block (stake section 16). Column
  E tests them on three boxes with n ≤ 3.

## The fix and the second program

The stake never writes "d ≥ n". What supports the zeroing rule is the stake's lines 70-71, "`error = returnBound(norms,
T)` (0 at complete depth)", with the two code lines it cites: `engine/kernel/collective.mjs:322`,
`error=pairs?(pairs.norms.length<=depth?0:returnBound(pairs.norms,T)):...`, and `engine/kernel/pair_depth.mjs:111`,
`if(d===n) break`, which holds `norms` to at most n steps. Stake line 302 ("complete depth N − 1 has zero omitted
part") and line 48 ("the complete depth 19") agree. Amendment 3 section 1 derives "d ≥ n" from these lines. Gate
G-COMPLETE checks that the fixed profile applies the rule (627 of 627 exact zeros; its plant, the unfixed `hFor`, fails
459 of 627).

The second program does not support the fix. Its sheet, `a5_runs/PROFILE_SPEC.md`, gives it the zeroing rule (lines
58-59: "if `d >= n`, ... `base = 0` exactly"), K2's formula (lines 32-41) and the weights (lines 43-52), and hands it
`pairBasis`. G-SECOND's agreement checks the arithmetic of the fixed instrument against that sheet, not the fix.

## The bars

The release bar `1e-6` is inherited from `RCA_COLLECTIVE1_CHECK.md:20-21` ("Release a response only if every
component's truncation bound is ≤1e-6"); it is chosen, not derived. The factor 144 is derived:
`engine/kernel/collective.mjs:324` multiplies component i by `(12*beats)**Math.floor(i/3)`, which is `12^2 = 144` for
the r = 2 components at one beat, and the r = 2 component is the largest (`nine_from_one`). The bar is applied per
component, so the effective bar on the base c is `1e-6 / 144 = 6.9e-9`. Applied to c without the 144, the depths are
13, 14, 14; the 144 costs two depths at L = 12 and three at L = 18 and 24. The run-to-run bar `1e-12` relative (stake
section 7, also G-SECOND's) is underived. The release bar, its per-component use and the 144's cost go to the research
lead, with the run-to-run bar.

## Defect to fix on a later commit

`lean/CIRISHolon/A5OmittedBound.lean` lines 4-8 still say "A5 draft ... (NOT imported by the root)", "kept out of
`lean/CIRISHolon.lean`" and name the build command for `A5OmittedBoundDraft.lean`, while `lean/CIRISHolon.lean:168`
imports `CIRISHolon.A5OmittedBound`. The docstring is fixed in the Lean file on a later commit; this commit does not
edit Lean (the file's sha256 is a kept file below).

## What this does not show

- It does not show that 15 to 17 steps of shared history are needed, or that any depth is needed: the depths are where
  the trivial bound meets the bar.
- It does not show that omitted history decays: from depth 4 on the rows are the cap times a binomial weight, and from
  depth 1 to 4 the bound rises. Decay of omitted history is shown nowhere in this stake.
- It does not show that a tighter bound gives a smaller d*: K1 and the "tighter, not staked" report were not rerun
  under the fix.
- It does not show that the omitted vector's norm was measured: LOOSE measures components and the readers' joint.
- It does not show the Duhamel step or the majorant's domination beyond the three held-out boxes (n ≤ 3, L ≤ 8).
- It does not show that layer d* fits the 1 GiB arena.
- It does not show agreement across machines: run 3 was not made.

**M-LONE-READ-FOR-A-JOINT.** The row reads one tag with n spectators, weighted by the count n alone. The set is
staked: the majorant sums every label pair of the sampled set of at most 20 labels, and the plants P1 (lone pair) and
P2 (set without pair edges) are convicted in G-ENUM on boxes with n ≤ 3. Past depth 3 the DSTAR rows carry the trivial
cap for every incomplete set, so the set enters the depth read only through its size n. No pair or set structure is
read past depth 3. The mission asks about two walkers' shared history; the quantity read counts a tag's neighbours in a
window.

**M-READER-LEFT-OUT.** The readers are named: `sigma_x`, `sigma_y`, `sigma_z` on the tag spin, outside the many-walker
state, inserted once at the end of one beat (stake section 12). The forced reader inside the system, kept across the
beat and turned at every hop (`ReadStack`, `KeptLeak`), is dropped with its record; this read says nothing of the
transfer with that reader in the state.

**M-JOINT-NOT-MEASURED.** Over r, `nine_from_one` decides release by the r = 2 component. Over the three readers, the
joint is measured on the held-out boxes (LOOSE: 12 informative joint comparisons, 5088.18 to 3.813e6). The quantity
bounded, the omitted vector's norm, is not measured. At the DSTAR boxes no joint is read: the depth read is on the
bound alone.

## What a tighter result needs

A bound on the transfer steps that stays below the cap past depth 3. On run 1's table the 37 enumerated steps are
0.091 to 0.845 (at N = 3, L = 12, `h_0` = 0.130 and `h_1` = 0.241); K2's 153 steps at j ≥ 2, n ≥ 3 are 7.5 to 160.
With steps of K2's size every incomplete sample sits at the cap from depth 4 on (`cap_check.mjs`).

## Gates (every plant convicted)

Amendment 3 gates, on the fixed profile (6007cd9e):

| gate | result | plant |
|---|---|---|
| G-REPRO | 27 numbers, largest difference 2.78e-17 | theta = pi/12 off by 1.857 |
| G-COPY-A4A | 37 steps compared, 26 of 26 at n = 7..19 equal | `pairBasis` throws at n = 10: 25 compared, gate red (`amend3_count_plants.log`) |
| G-COMPLETE | 627 of 627 exact zero checks; d = 19 omitted part 0 at L = 12, 18, 24 | the unfixed `hFor`: 459 of 627 fail; d = 19 omitted part 0.303, 0.351, 0.362 |
| G-SECOND | 1,387 keys (57 rows, 1140 samples, 190 h lines), largest relative difference 1.15e-14 against 1e-12, 0 faults | the unfixed table against the second program: 572 faults |

Logs: `amend3_gates_a4a_profile.log` (gates only, 06:33:59-06:34:10), `amend3_run{1,2}_a4a_profile.log` (each run
carries G-REPRO, G-COPY-A4A and G-COMPLETE with their plants), `amend3_count_plants.log`, `amend3_G_SECOND.log`. The
second program `a5_runs/profile_second.mjs` was written by a separate session started outside the repository from
`a5_runs/PROFILE_SPEC.md` alone (`amend3_second_OPENED.log`, `amend3_second_RETURN.md`). The sheet states the zeroing
rule, K2's formula and the weights; G-SECOND checks the arithmetic of the fixed instrument, not the fix.

First read gates (both runs; every plant convicted), which LEAN, CLOSED, ENUM and LOOSE rest on:

| gate | run 1 | run 2 | plant |
|---|---|---|---|
| G0 | exit 0, six names on the three standard axioms; twin exit 0 | the same | `RowColHalved.lean:16:60` unsolved goals, exit 1, in both |
| G-COPY | 55 pairs, exactly 54 compared, all equal; the named pair is N = 7 L = 4 j = 4; orbit counts equal on 24 boxes | the same | `|Q|/2` gives 0.12850176 against 0.12998738 |
| G-NORM | (a) 12 of 12 GREEN; (b) K1 and K2; (c) | the same | N = 3 L = 6 j = 1 RED (column difference 0.0698, 337 against 338 orbits) |
| G-ENUM | P1, P2, P4 convicted against `h_0` = 0.12998738111876146 | the same | P1, P2, P4 |
| G-SET19 | layers 1, 326, 60971 equal `pairSizes`; `h_0`, `h_1` bit for bit; K1 and K2 pass (i) to (iv) | the same | PL1 (C 1.8100) and PL2 (C 6.0621) fail (ii) at j = 0 and 1 |
| G-HELD | 4 records, 46 informative, 0 violations, smallest ratio 5088.18 | the same | run 1 12 of 12; run 2 (first box N = 4 L = 6) 22 of 22 |
| G-COST | K2 2 terms at every d = 0..8; K1 430, 348945, 128824345 within bars; stored 0 | the same | 60971 destinations stored |
| G-JOINT | 4 records, one run id each | the same | two ids flagged |

## The first DSTAR read, withdrawn

The first read (runs 1 and 2 at 70262ce0, `run1_a4a_profile.log`, `run2_a4a_profile.log`, results committed at
d521b31a) read DSTAR as COMPLETE-ONLY at L = 12, 18 and 24. It is withdrawn. **Reason:** the profile's `hFor` zeroed a
sample only where the copy's size guard let its layer walk reach d = n, which held for n = 0, 1, 2 only; samples of 3
to 19 spectators kept K2's capped bound at every depth d ≥ n, where the stake makes the omitted part zero (stake lines
47, 70-71, 302; amendment 3 section 1). Its d = 19 rows (43.64, 50.47, 52.06) were not complete-depth rows. An
independent reader found the fault; amendment 3 fixed it with a gate and its plant (G-COMPLETE) and a second program
written separately from a sheet that states the rule (G-SECOND), whose agreement checks arithmetic, not the fix.

What the first read said, kept as written: "DSTAR reads COMPLETE-ONLY at L = 12, 18 and 24: with K2 past the
enumerated depths, no depth below the complete depth 19 brings the second-derivative component within `1e-6`." Its
rows: smallest at d = 1 (0.110938, 0.121210, 0.123791), 2.092, 2.653, 2.803 at d = 2, largest at d = 8 (79.49, 85.91,
87.38), 43.64, 50.47, 52.06 at d = 19. It added: "So each step multiplies the product by more than its factorial
divides it", "under COMPLETE-ONLY, the enumerating contraction cannot reach release at L = 12, 18, 24 by this bound",
and "Read with K2, A5's bound gives no depth past 1 that is tighter than depth 1 itself." All of these are withdrawn:
the fixed profile meets the bar at d = 15, 17, 17, with r2 1.05e-7 at L = 12, d = 15, below 0.111.

The "tighter, not staked" report (amendment 2 item 4; per j the minimum `hhat_j` over K1 and K2) was stopped under the
one-hour rule (`run1_tighter.log`, 02:03:03 to 02:06:54) after reaching L = 12 at d = 1 to 6
(`run1_a4a_profile_stopped.log`). It used the unfixed `hFor`; its rows past d = 2 (16.88, 47.13, 53.41, 60.53 at
d = 3 to 6) are withdrawn with the first DSTAR read. It was not rerun under the fix.

## What the runs varied, and what they did not

Amendment 3 runs: run 1 forward, run 2 `--reverse` (the profile's sample sums reversed), both on this Mac under
`nice -n 19` at 6007cd9e. First read runs: run 1 used the reference `sample()` on 4 workers; run 2 used 1 worker,
`--reverse` (held-out boxes and depths reversed, the profile's sample sums reversed), and on `a5_gates.mjs` the boxes,
G-ENUM's rows and K1's orbit order reversed. `labelled_norm.mjs` has no order option and was run as written. First
read run 1 against run 2: largest relative difference 6.29e-16. Run 3 was not made.

## Seen before the reads

Every first read gate number was seen in the gate pass after amendment 2 (`amend2_*` logs, 54418fd5) before that read,
so the answers of ENUM, LOOSE and CLOSED were fixed by numbers seen before the read and are sealed after. LEAN's
outcome was checked in the stake's own draft before the freeze. For DSTAR under amendment 3: the first read's rows
from the unfixed instrument, and the independent reader's recomputed rows and first depths 15, 17, 17, were seen
before the rerun and are listed in amendment 3 section 2. DSTAR's answer here is sealed after.

```results
experiment: kernel.a5.omitted_bound
task: A5, A4a
stake: conformance/unify/A5_OMITTED_BOUND_STAKE.md@d8136186f04cc97e835750979fd012227ae15887
amendments: conformance/unify/A5_OMITTED_BOUND_AMEND1.md@203a88c2a8f21f4e402acd2ae2c9f89ab745160d; conformance/unify/A5_OMITTED_BOUND_AMEND2.md@ad4f6462d93780f9ef7a526dc1f14880095e4774; conformance/unify/A5_OMITTED_BOUND_AMEND3.md@83484f9078b5e6d1db37a725026d87bd836c3e67
commit_run.DSTAR: 6007cd9e84699eaebf39ec40d8d2e0ae03ea7ee2 (amendment 3 instrument fix; a4a_profile.mjs, a5_counts.mjs, engine/kernel, lean and the stake unchanged from it to the read commit 542861cce5af053ee5eb9048b33bc7283a6c69cc; G-SECOND committed at 542861cc)
commit_run.LEAN_CLOSED_ENUM_LOOSE: 70262ce0622b16d1f7ed8744dca4b3022a2be475 (first read; their gate programs unchanged since)
command.DSTAR: nice -n 19 node conformance/unify/a5_runs/a4a_profile.mjs --gates-only --candidate K2; nice -n 19 node conformance/unify/a5_runs/a4a_profile.mjs --candidate K2 --table conformance/unify/a5_runs/logs/amend3_run1_table.jsonl; nice -n 19 node conformance/unify/a5_runs/a4a_profile.mjs --reverse --candidate K2 --table conformance/unify/a5_runs/logs/amend3_run2_table.jsonl; node conformance/unify/a5_runs/profile_compare.mjs (G-SECOND and the run-to-run precheck); nice -n 19 node conformance/unify/a5_runs/cap_check.mjs conformance/unify/a5_runs/logs/amend3_run1_table.jsonl conformance/unify/a5_runs/logs/amend3_run2_table.jsonl conformance/unify/a5_runs/logs/amend3_second_table.jsonl
command.LEAN_CLOSED_ENUM_LOOSE: conformance/unify/a5_runs/read_runs.sh 1 lean; read_runs.sh 1 gates; read_runs.sh 2 gates; read_runs.sh 2 lean; node conformance/unify/a5_runs/read_answers.mjs
started: 2026-12-19 06:33:59 -0600 (amendment 3 gates; first read runs 01:17:59-02:06:54 -0600)
ended: 2026-12-19 06:39:59 -0600 (cap_check)
amend3_runs: gates 06:33:59-06:34:10; run 1 06:34:44-06:34:55; run 2 06:34:55-06:35:05; precheck 06:35:11; G-SECOND committed 06:36:54; cap_check 06:39:59-06:39:59 (-0600)
runs: planned 3, finished 2 ("2 of 3"; run 3 waits for the old box)
answer.LEAN: PROVED-AS-STATED
answer.CLOSED: K2
answer.ENUM: ABOVE-ALL
answer.LOOSE: HELD
answer.DSTAR.L12: DSTAR-15
answer.DSTAR.L18: DSTAR-17
answer.DSTAR.L24: DSTAR-17
withdrawn.DSTAR: COMPLETE-ONLY at L = 12, 18, 24 (first read, d521b31a), by amendment 3
agreement_run1_run2.DSTAR: 6.198820855362845e-16 relative over 1,387 table keys (bar 1e-12, underived)
agreement_second_program: 1.1540005033923802e-14 relative over 1,387 keys (bar 1e-12, underived)
cap_rows_d4_to_19: every incomplete base exactly 2, every complete base exactly 0; row equals 144 (2 w(d) + trunc_max sum prob + tail) within 2.956275652452573e-15 (run 1), 2.815500621383403e-15 (run 2), 4.892829084491676e-16 (second program)
kept:
  - conformance/unify/a5_runs/logs/amend3_gates_a4a_profile.log sha256:c745cd03c9ac92c88315e948a22caf0cc12f0462974099abe09da91ed1dec91f
  - conformance/unify/a5_runs/logs/amend3_run1_a4a_profile.log sha256:f9cffad16ce72cf4632bd06ce7e99d5eac9247b701d02ac5d7f889ab12c15675
  - conformance/unify/a5_runs/logs/amend3_run2_a4a_profile.log sha256:aa9248f9f4bd5574c7da4791478775068581a0a468c3e2eb822b0c424f49aa3c
  - conformance/unify/a5_runs/logs/amend3_run1_table.jsonl sha256:e4cb2cc9da9d93fd65d8d8ee40e5adf8412ca253f849578f3115024924b1260f
  - conformance/unify/a5_runs/logs/amend3_run2_table.jsonl sha256:01aaa8737bc952cef78a9e9eb628632b7fe48ab7899f216047507cdf8d3b3a7e
  - conformance/unify/a5_runs/logs/amend3_run1_table.unfixed.jsonl sha256:4fbc38c28fc25996a2b0499c58638b340fd1e28cb24f2d8d8ce9224431341a56
  - conformance/unify/a5_runs/logs/amend3_run2_table.unfixed.jsonl sha256:521a736f5024f1e7ed053c2ec0a6f3b59855f9467b2bde7f6c1e957f7c42cb56
  - conformance/unify/a5_runs/logs/amend3_second_table.jsonl sha256:34b318c3afc97988203710e23a0c5a8222fdc9d3ff7d23589cb4048d25eba20c
  - conformance/unify/a5_runs/logs/amend3_second_OPENED.log sha256:322da544c304e07c1655acd103d951439d181a98df56e564041367ce456941a8
  - conformance/unify/a5_runs/logs/amend3_second_RETURN.md sha256:da92d1135a8bd32096e2a740a0828cde1e0e6884d7ce42ebc30e47c159dde912
  - conformance/unify/a5_runs/logs/amend3_G_SECOND.log sha256:591e41edee64a71359296e0baf01cd8e14384efbe620cfa72826a541d5f5b300
  - conformance/unify/a5_runs/logs/amend3_compare_precheck.log sha256:aec4891ffc5d26fd34a43f702cf6b3fa71e8f12aac6843592da4ae966b8ccdaf
  - conformance/unify/a5_runs/logs/amend3_count_plants.log sha256:ec661af3ed534318c1a5bbb677ba37bfbbced08a99c676c4ba94214acd7ca009
  - conformance/unify/a5_runs/logs/amend3_cap_check.log sha256:cc5e56640b93bd0a6b576cc2f86253e0a018abe18e145515e36ead2fde764982
  - conformance/unify/a5_runs/cap_check.mjs sha256:8988b375f86396abb964f4f3798c58b297af2b42d0dc97117f0864c975c6dc6c
  - conformance/unify/a5_runs/a4a_profile.mjs sha256:81484f095f6b4b4f7505f8b609a3681977419362d01cf49ce7b8df290c3adec7
  - conformance/unify/a5_runs/profile_compare.mjs sha256:be6abedbd64dc396fdcc36298f2b8d25368c61f1b2520919c8dcf9c4ea7c9b87
  - conformance/unify/a5_runs/profile_second.mjs sha256:dba5f8baed8ea59a6b26228dbe4eb51635ccbb8862fb7bde8b263403d38b09da
  - conformance/unify/a5_runs/PROFILE_SPEC.md sha256:342993e8cb9688b91c1282f17d3a9e139f2063699a3188f4a015c3a2d6b79be0
  - conformance/unify/a5_runs/a5_counts.mjs sha256:21222a5a74a1933c16e7d6dcad49bee8606c33e2278bb8f68846f54b010cbd0f
  - conformance/unify/a5_runs/logs/run1_G0.log sha256:6c99656ce99645277d4eacc58b5b747439979eaaf9eca60408ec4267c077ae6a
  - conformance/unify/a5_runs/logs/run2_G0.log sha256:f3b6d5be78b49e39d1b71d951f3a4ea39c07bc15ea9417894639a87dff388488
  - conformance/unify/a5_runs/logs/run1_a5_gates.log sha256:2a3a65876699a0790a6f64488084de8b097b1c2814f06e6c4183af4a7f1dde5d
  - conformance/unify/a5_runs/logs/run2_a5_gates.log sha256:e54d45308daba9849b0baa18a1101ee0ed9ee01179564dc06321974e9f15a231
  - conformance/unify/a5_runs/logs/run1_gnorm.log sha256:29388e981845d4cbd480e8a380bd32a1b6b5087e13d6790ca8bd42dc49cd8429
  - conformance/unify/a5_runs/logs/run2_gnorm.log sha256:6a78a7d39466cd11088c5bbecd64a7215df49195fa11d68ee89dd22188fdbaba
  - conformance/unify/a5_runs/logs/run1_gnorm_dump.json sha256:18a4cb6f5a6725d3ce8bf48008cbf9de48387f3298980760f28f5c126be72073
  - conformance/unify/a5_runs/logs/run2_gnorm_dump.json sha256:0b8bbc1dd5ebff67433952a222c6ed8589cf8c79bde7a75de9b3e94fe380fca7
  - conformance/unify/a5_runs/logs/run1_a5_heldout.log sha256:6654d5b84f51e3ab7e179c4a57ec02a31ee685ac0dca0f7144139a9940e07ec8
  - conformance/unify/a5_runs/logs/run2_a5_heldout.log sha256:574f7d866af416240392a95c1dc33971fd4c1d1fd829d12f80fcb7dc36677512
  - conformance/unify/a5_runs/logs/run1_a4a_profile.log sha256:3999fa1639feff36d28a777e2cd324463feaefa3cfbaaf6f0c5a796dd31cf20f
  - conformance/unify/a5_runs/logs/run2_a4a_profile.log sha256:30d7aa1052eaa822854b86815ea13546d6b2061f7baf78135918c0e38b9f5665
  - conformance/unify/a5_runs/logs/run1_a4a_profile_stopped.log sha256:15e5ec6bd949489e88a59f0a6ac1cd366215102972349a96d7e4e16367357da1
  - conformance/unify/a5_runs/logs/run1_tighter.log sha256:8cf48faf0615746cdd3f95a8fdd26d36b852038186ebe989d197ae45d9ba13e2
  - conformance/unify/a5_runs/logs/read_answers.log sha256:833a12f05ba78b39c18ef84fc72fe7113b6316de9ec4cbb98b19449b28edbb8c
  - conformance/unify/a5_runs/read_runs.sh sha256:19cfde51265fa5b98c345159b0db3cec489b6870bbb68a9c1385a42b97b0c627
  - conformance/unify/a5_runs/read_answers.mjs sha256:5abf88e25a595e7eceefcadf6bc3b833337393983b54bf776e98faa33944463a
  - conformance/unify/a5_runs/a5_gates.mjs sha256:cfa17532019b86f8caebe3430dd550de6ebdcb6fa44dfa8b03479f75ea797b29
  - conformance/unify/a5_runs/a5_heldout.mjs sha256:fde06c5921f707c62191ec57116a98b73902764117e9ec934d6b91230d173622
  - conformance/unify/a5_runs/a5_gnorm.mjs sha256:5810701880dbc8e5833e1a11018c1760cf92ab26ca7c3efb12be38908228fc89
  - conformance/unify/a5_runs/labelled_norm.mjs sha256:561f19b9f99ca7a5d8ae4fe5cfc157830e6d1d846607e639b2e9a03a2ccacc63
  - conformance/unify/a5_runs/COUNTS.md sha256:7f156c0c2413821d8c4b286c9dc799b6b43ffcb8283323ed77e899aa87495efd
  - lean/CIRISHolon/A5OmittedBound.lean sha256:5fe8e1984005bc5902ca22640130940159d066cefcaa6f52feb0e25f3da13b44
  - engine/kernel/kernel_collective_simd.wasm sha256:5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd
```

## Corrections after the second independent read

The second independent read (verdict AMEND WORDING: the depths and the cap claim hold; the wording let "depth" read as
a property of the walk) gave eleven replacements. Each was checked against the stake, amendment 3,
`a5_runs/PROFILE_SPEC.md`, `cap_check.mjs`, the `amend3_*` logs, `collective.mjs`, `pair_depth.mjs` and
`RCA_COLLECTIVE1_CHECK.md` before it was applied. No number, no rule's answer and no gate result changed. Added: the
headline and the sections "What the depth is", "Every L is one depth from flipping", "Depths 1 to 4", "The fix and the
second program" and "What a tighter result needs"; their numbers were recomputed in node from the definitions.

1. Old: "d* does not fall as L grows, and K2's `hhat_j` falls in j for no n: neither of the stake's surprises
   (section 10) fired." New: "d* rises from 15 to 17 as L grows, because the binomial weights approach Poisson(3), and
   K2's `hhat_j` falls in j for no n: neither of the stake's surprises (section 10) fired. Each surprise checks the
   instrument (the weights, K2's growth in j), not the walk."
2. Old: "This depth is the first at which 288 times the binomial weight of samples with more than d spectators (the
   cap 2 times the r = 2 multiplier 144) falls below the bar; the bound does no work from depth 4 on, and the read says
   nothing of how fast the omitted history decays." New: "This depth is the first at which 288 times the binomial
   weight of samples with more than d spectators (the cap 2 times the r = 2 multiplier 144) falls below the bar. The
   density, the window and L fix it; no walk dynamics enters it. It is not a depth of history needed. The bound shows
   no decay of omitted history from depth 4 on."
3. Old: "The DSTAR depths use no `hhat_j` of K2 past depth 3: every incomplete sample there carries the trivial bound
   2." New: "K2's `hhat_j` at j ≥ 2 enter the rows from depth 4 on only by being large enough that `min(2, ·) = 2`. A
   larger `hhat_j` gives the same rows; a smaller one could only lower them. The depths 15, 17, 17 are the depths of
   the trivial bound 2, and no count function gives rows above them."
4. Old: "What A4 takes (stake section 13): DSTAR-d at each L (15, 17, 17), the four sizes at d* for n = 19 (upper
   counts) and the arena question as stated above, and K2's `hhat_j` as its release bound printed with its source."
   New: "What A4 takes (stake section 13): DSTAR-d at each L (15, 17, 17), as an upper bound from the trivial cap 2;
   the four sizes at d* for n = 19 (upper counts) and the arena question as stated above; and K2's `hhat_j` as its
   release bound printed with its source." Added after it: "Between d = 1 and d = 4 the row rises from 0.11 to 44-52,
   so no tighter depth was shown."
5. Old: "that a sample of n spectators omits nothing at d ≥ n (G-COMPLETE, 627 exact zero checks)". New: "that the
   profile gives base exactly 0 for every sample with n ≤ d, as the stake's "0 at complete depth" and
   `collective.mjs:322` read (G-COMPLETE, 627 exact zero checks)".
6. Old: "the profile's arithmetic against a blind second program (G-SECOND, 1,387 keys within 1.2e-14)." New: "the
   profile's arithmetic against a second program written separately from a sheet that states the rule (G-SECOND,
   1,387 keys within 1.2e-14). G-SECOND checks the arithmetic of the fixed instrument, not the fix." The same
   replacement in the withdrawn-read section: old "and a blind second program (G-SECOND)", new "and a second program
   written separately from a sheet that states the rule (G-SECOND), whose agreement checks arithmetic, not the fix";
   and after "written by a separate session ... from `a5_runs/PROFILE_SPEC.md` alone" the sentence "The sheet states
   the zeroing rule, K2's formula and the weights; G-SECOND checks the arithmetic of the fixed instrument, not the
   fix." is added.
7. Old: "They enter the DSTAR rows only at d = 2 and 3, where they bring a base below the cap." New: "They enter the
   DSTAR rows at d = 2 and 3, where they bring a base below the cap, and from d = 4 on only through the saturation to
   2. The DSTAR answer uses only the trivial cap, so these counts do not change it." Added: "Not gated: the cap pattern
   (from d = 4 on, every incomplete base exactly 2 and every complete base exactly 0). `a5_runs/cap_check.mjs` checks it
   on the three tables. It is not a gate and has no plant."
8. Old: "Past depth 3 the DSTAR rows carry the trivial cap for every incomplete set, so the depth read does not rest on
   the n ≤ 3 boxes or on any count of the set beyond j = 1." New: "Past depth 3 the DSTAR rows carry the trivial cap
   for every incomplete set, so the set enters the depth read only through its size n. No pair or set structure is
   read past depth 3. The mission asks about two walkers' shared history; the quantity read counts a tag's neighbours
   in a window." Added before it: "The row reads one tag with n spectators, weighted by the count n alone." Old "are
   convicted in G-ENUM. The held-out boxes read the set at n ≤ 3, and DSTAR bounds sets of up to n = 19." New "are
   convicted in G-ENUM on boxes with n ≤ 3."
9. Old: "Both go to the research lead." New: the 144 derived from `collective.mjs:324`, applied per component, the
   effective bar on c `1e-6 / 144 = 6.9e-9`, the depths 13, 14, 14 without the 144 (a cost of two depths at L = 12 and
   three at L = 18 and 24), and "The release bar, its per-component use and the 144's cost go to the research lead,
   with the run-to-run bar."
10. Old: "It does not show how fast the omitted history decays: past depth 3 the rows are the cap times a binomial
    weight." New: "It does not show that 15 to 17 steps of shared history are needed, or that any depth is needed: the
    depths are where the trivial bound meets the bar." and "It does not show that omitted history decays: from depth 4
    on the rows are the cap times a binomial weight, and from depth 1 to 4 the bound rises. Decay of omitted history is
    shown nowhere in this stake."

Not applied, with the line:

- The read's replacement for the surprise sentence said the surprise tests "carry no information here". Refused:
  stake section 10 stakes them as checks on the weights and on K2's growth in j, and both checks ran. Item 1 says what
  they check.
- The read's twice-density depths 22, 24, 25 drop the 20-label limit (its `w2.mjs` sums the binomial past n = 19 and
  omits the tail). Under the staked rule no depth meets the bar at twice the density; that is written instead.
- The read's L = 24 margin 1.88x uses `288 w(d)` without the tail and trunc terms; the staked row gives 1.90x, written
  instead.
- The read's "costs two depths" for the 144. The staked rows give 13, 14, 14 against 15, 17, 17: two depths at L = 12
  and three at L = 18 and 24, written instead.
- The read's citation of the multiplier at `collective.mjs:323`. The multiplier is on line 324; line 323 is `trunc`.
- The read's illustration with a constant `h = 0.25` and its sentence that "the true depth is likely far below 15".
  Refused: it is no staked quantity, and the sentence is a guess about an unmeasured number.
- The read's "the independent evidence for the fix is the earlier reader". Refused: a reader is no evidence for the
  fix; the stake's lines 70-71, the two code lines it cites and G-COMPLETE are.
