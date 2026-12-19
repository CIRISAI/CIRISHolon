# A5/A4a OMITTED-BOUND, amendment 2: gate faults found by an independent reader, before any read

Stake: `conformance/unify/A5_OMITTED_BOUND_STAKE.md`, frozen at d8136186 (unchanged). Amendment 1:
`A5_OMITTED_BOUND_AMEND1.md`, 203a88c2 (unchanged). This file changes no word of either.
Written 2026-12-19 00:51 -0600 (shell clock) by the forward study (CIRISHolon forward study, Claude Opus 5.5) on the
team lead's brief, under the campaign rule (CLAUDE.md, "How a campaign runs", step 4): a gate fault is fixed by an
amendment committed alone before the rerun, saying what was already seen; tolerances are derived, never widened by
hand; every gate has a planted fault it must convict; exactly one branch fires per line.
**No read has been taken.** Rules CLOSED, ENUM, LOOSE and DSTAR have not been read; no profile past depth 1 has been
run (`a4a_profile.mjs` has run only with `--gates-only`). The reader was an agent (frozen-check, report in the forward
study's scratch); no person has read this amendment.

The instruments (`a5_gates.mjs`, `a5_heldout.mjs`, `a4a_profile.mjs`) are changed to carry the items below in a
commit AFTER this one and BEFORE any rerun; every gate is then run again in full.

## What had been seen when this was written (all of it; every comparison is sealed `after` for these)

From the gate logs (`a5_runs/logs/try1_*.log`, `gates_*.log`, `G0.log`, `GATES.tsv`, commit d15f54d5) and amendment 1:

- **G0**: `A5OmittedBound.lean` exit 0, six names on `propext`, `Classical.choice`, `Quot.sound`; twin exit 0; plant
  exit 1 with `unsolved goals` at `RowColHalved.lean:16:60`.
- **G-COPY**: 24 boxes of 5.1; 55 (box, j) pairs under the guard of pair_depth.mjs:113; 54 compared bit for bit with
  `pairBasis` norms, 54 equal; the one pair not compared is N = 7, L = 4, j = 4 (amendment 1); orbit counts per layer
  equal `pairSizes` on all 24 boxes (printed per box: at L = 12, layer 1 is 326 orbits for every N ≥ 3 and layer 2 is
  23,109, 54,755, 60,971, 60,971, 60,971 at N = 3 to 7); plant (`|Q|/2`) 0.12850176 against 0.12998738, convicted.
  The first try printed the same counts without the named-pair field.
- **G-ENUM**: K1 and K2 on 55 pairs (54 compared to `h_j`): no `hhat_j` below `h_j − 1e-9` or below
  `lam_lo_j − 1e-9`, every row and column sum of the copy's links bounded; smallest `hhat − h` **1.0652400593313467
  (K1)** and **1.503585096418907 (K2)**; `lam_lo ≤ h + 1e-9` on every pair; P1, P2, P4 convicted against
  `h_0` = 0.12998738111876146; the candidate-formula variants (n = 1; no pair term; P3 half) convicted on **0 of 55**
  pairs for each of K1 and K2.
- **G-COST**: K2 2 term evaluations at each d = 0..8; K1 at n = 19, S = 6: emits 430, 348,945, 128,824,345 at d = 0, 1,
  2 against bars 430, 630,810, 262,175,300, stored 0 at each; plant 348,945 emits, 60,971 destinations stored,
  convicted.
- **G-REPRO**: 27 numbers, largest difference 2.7755575615628914e-17; `c` = 0.0007704032873682486 (L = 12),
  0.000841739440172468 (L = 18), 0.0008596562732197913 (L = 24) with tails 1.05e-15, 9.72e-12, 3.58e-11; plant
  (theta = pi/12) off by 1.8568574728927074, convicted.
- **Held-out preflight**: of 11 candidate boxes, N = 3 L = 4 (dim 272), N = 3 L = 8 (16,512), N = 4 L = 6 (55,440)
  admitted; N = 4, 5 at L = 8 refused by the guard of :113; N = 5, 6, 7 at L = 6, N = 6, 7 at L = 8, N = 7 L = 4
  refused by the preflight of :110.
- **G-HELD** (the enumerated-norm column, item 1 below): 4 records, `c` = 0.12080680 (N = 3 L = 4 d = 1), 0.00274340
  (N = 3 L = 8 d = 1), 0.03556855 (N = 4 L = 6 d = 1), 0.00557824 (N = 4 L = 6 d = 2), all uncapped below 2; 46
  informative comparisons (two components void, N = 4 L = 6 d = 2, j = 0, 1); no violation; **smallest ratio
  5088.176888468857**; largest observed delta 1.3343e-3 (N = 3 L = 4 d = 1, component 8); complete-depth agreement
  6.4e-14, 2.1e-14, 8.5e-14; plant scale 2.47e-8, 12 of 12 violations, convicted.
- **G-JOINT**: 4 records, one run identifier each; plant flagged two identifiers, convicted.
- **G-NORM**: not run. The second instrument `labelled_norm.mjs` was committed since (5e331cdf) and has not been run;
  the first try of `a5_gates.mjs --dump` wrote G-COPY's per-orbit sums for N ≤ 4, L ∈ {4, 6} (12 records) to scratch,
  not compared with anything.
- The stake's line 7 reads "Not frozen." beside the frozen title and status (amendment 1 recorded it; still so).

Computed while writing this amendment (sizes, the guard's rule and pencil; no gate was run and no candidate was
evaluated):

- From `pairSizes` alone (the kernel's `graph` without preflight) and the rules of pair_depth.mjs:109-113, by a scratch
  script that does not use the harness: on the 24 boxes of 5.1, 55 (box, j) steps under the guard, 54 of them within
  `pairBasis`'s preflight, the one outside being N = 7, L = 4, j = 4 (cumulative stored edges 8,099,844 > 2e6). On
  the A4a samples (side 12, S = 6, n = 1..19), 37 steps under the guard (j = 0 at n = 1; j = 0, 1 at every n = 2..19),
  all 37 within the preflight; 26 of them at n = 7..19, the samples outside the boxes of 5.1.
- At n = 19, S = 6: `pairSizes(20, 12, 2)` gives layers of 1, 326, 60,971 orbits (pair_return.out:26 already); through
  layer 1 the preflight sums are dim 32,112 and stored edges 10,436, and the guard at j = 1 is 633,744 ≤ 4e6.
- Pencil (node arithmetic, unreviewed): at n = 19, V = 216, j = 0, the column sum out of the one source orbit is the tag
  part `215 (4/3) sqrt 19 / 216` = 5.784958 plus the pair part `(104 sqrt 342 + 7 sqrt 171) / (3 · 216)` = 3.109312
  (104 destinations `{k, −k}` with `k ≠ −k`, 7 with `k = −k`), total 8.894270. The plants of item 2 at that column:
  lone pair `g(1, 1, 216)/216` = 1.810003, no pair term `(4/3) sqrt(19 · 216 · 235)/216` = 6.062093.

## The amendments

1. **LOOSE is read on the candidate's bound (reader's finding 1).** `a5_heldout.mjs:41-67` forms the held-out bound
   from the enumerated norms `y.norms` of `pairReturn`, not from any candidate's `hhat_j`; so LOOSE as run tests the
   prose Duhamel step and the majorant's domination of the kernel block, and can convict no candidate. Amended:
   - **Column E, the step control** (the comparison as run, kept and so named): the bound from the enumerated `h_j`.
     It tests the Duhamel step, the majorant's domination and the kernel's truncated read against `sample()`. A
     VIOLATED under column E says one of those is wrong (stake section 10, "reaches back to every recorded NOT-READ");
     it says nothing of K1, K2 or K3.
   - **Column K, the candidate's bound** (added): for each candidate CLOSED could admit (K1, K2; K3 is not derived,
     COUNTS.md), on the same records, `c_K = min(2, Π_{j ≤ d} (2T hhat_j)² / ((2j+1)(2j+2))) + trunc`, with `hhat_j`
     the candidate evaluated at the held-out box (n = N − 1, S = L/2, q = −1/3; K1 streams the layer j the copy lists,
     j ≤ N − 2), components `c_K (12 beats)^r`, the joint as for column E, the same void floor `f_r` and the same
     informative rule (not void, uncapped base below 2). Printed: its informative count and its max, median and min
     ratio, for the components and the joint.
   - **What column K can do.** Each held-out box is a box of 5.1 (N = 3 L = 4, N = 3 L = 8, N = 4 L = 6 are n = 2
     S = 2, n = 2 S = 4, n = 3 S = 3), and G-ENUM checks `hhat_j ≥ h_j − 1e-9` there at every j. Where that holds,
     `c_K ≥ c_E` (`return_bound_mono`), so column K widens the bound compared: it cannot turn a pass into a fail by
     itself. A VIOLATED under column K with column E clean can occur only where some `hhat_j < h_j`, which is already
     ENUM's BELOW-ENUM and DSTAR's NOT-READ. A VIOLATED under column K says that the bound A4a would use is below an
     observed truncation error: the candidate's bound is false on that box. A wider bound can reach the cap, so
     column K can have fewer informative comparisons than column E.
   - **How LOOSE reads the two columns** (answers unchanged): VOID is read on column E exactly as frozen (fewer than 2
     admitted boxes or fewer than 4 informative comparisons). VIOLATED fires when column E, or column K on a box where
     column K's plant is convicted, has a violation (bound < `|Delta| − 1e-9`), named with its column. HELD otherwise.
     Column K with fewer than 4 informative comparisons is printed "candidate bound at the cap: not tested on the
     held-out boxes" and gives no answer.
   - **Column K's plant.** The candidate with its formula's set term dropped: K2 with n set to 1 in `g`, and K2 with
     the pair term of `g` removed (COUNTS.md section 4, variants i and ii), in place of `hhat_j` on each held-out box.
     A plant is convicted on a box if it violates (bound < `|Delta| − 1e-9`) on an informative comparison there. On a
     box where it is not convicted, column K is printed "plant not told apart: column K not read on this box" and
     gives no answer there (it is not a gate failure: column E, the gate G-HELD reads, is unchanged). **Derived beforehand:** at j = 0 both variants were at least the exact
     `h_0` on every box of 5.1 (0 of 55 convicted); at j ≥ 1 they were at least `lam_lo_j`. So a variant is convicted
     on an informative comparison only if `Π_{1 ≤ j ≤ d} (hhat_j^plant / h_j)² < 1/5088` there, which needs
     `lam_lo_1 / h_1 < 0.014` at d = 1, or a geometric mean of `lam_lo_j / h_j` below 0.119 at d = 2. The ratio
     `lam_lo_j / h_j` was not printed per box, so this is not settled here; it is expected that the plant is not told
     apart on any of the three boxes, and then column K is read on none. In that case the held-out boxes (n ≤ 3)
     cannot tell a candidate's set formula from a lone-pair one, and the set formula is tested by G-SET19 (item 2)
     alone.
   witness: `CIRISHolon.A5OmittedBound.return_bound_mono` (column K is at least column E where `hhat_j ≥ h_j`)

2. **A new gate at the set DSTAR uses, n = 19 (reader's finding 2).** ENUM, G-ENUM and G-NORM cover N ≤ 7 (n ≤ 6),
   DSTAR uses samples up to n = 19, and G-ENUM's candidate-formula variants were convicted on 0 of 55 pairs: no gate
   tells a candidate's set formula from a lone-pair one, and no gate checks `R̂_j`, `Ĉ_j` at n = 19. Added:
   - **G-SET19** At n = 19, S = 6 (side 12, V = 216, q = −1/3; the same box for L = 12, 18, 24, collective_boxes.mjs:44),
     j = 0 and 1: the copy's `nextLayer` lists layers 0, 1, 2 (1, 326, 60,971 orbits; equal to `pairSizes(20, 12, 2)`
     or the gate is red) and its links give every row sum, every column sum, `h_j` and `lam_lo_j`, as G-COPY computes
     them (the j = 1 step is the one G-COST's plant already streamed). For each candidate (K1, K2; closed form or
     streamed as COUNTS.md writes it): (i) `R̂_j ≥ max row sum − 1e-9`, (ii) `Ĉ_j ≥ max column sum − 1e-9`,
     (iii) `hhat_j ≥ h_j − 1e-9`, (iv) `hhat_j ≥ lam_lo_j − 1e-9`; 1e-9 absolute is the stake's arithmetic bar
     (`A5_OMITTED_BOUND_STAKE.md:344`). It adds **2 (box, j) cases** (one box, j = 0, 1), 8 inequalities per candidate,
     16 for K1 and K2. The copy's `h_0`, `h_1` at n = 19 must equal `pairBasis(19, 6, 1).norms` bit for bit (two of the
     26 pairs of item 3).
   - **Its plants**, fixed formulas made for this gate, each MUST be convicted: **PL1, the lone pair**: `R̂_j`,
     `Ĉ_j` from `g` with n set to 1 (`U_j` unchanged); **PL2, the set without its pair term**: `R̂_j`, `Ĉ_j` from `g`
     with the pair term removed. A plant is convicted when (i) or (ii) fails on at least one of the 2 cases. The plants
     are nonzero in the sector the plant acts on: the column out of layer 0 at j = 0, where by pencil PL1 gives 1.810003
     and PL2 6.062093 against the column sum 8.894270 (above), margins 7.08 and 2.83. Reported beside, not gated: K1's
     and K2's own variants as COUNTS.md section 4 defines them (for K1 they act on the row only).
   - **Exactly one branch.** G-SET19 is red if the orbit counts or the two bit-for-bit norms differ, or if PL1 or PL2
     is not convicted; a red G-SET19 is a red gate, so DSTAR is NOT-READ (stake line 48, "any gate red"). G-SET19 is
     green otherwise. A candidate failing any of (i) to (iv) at either case fails G-SET19 as a named gate: its counts
     are not upper bounds on the set DSTAR bounds, and CLOSED reads G-SET19 beside G-NORM, G-ENUM, G-HELD and G-COST in
     its quantity (stake line 35); a candidate that fails it is not admitted. Steps j ≥ 2 at n = 19 cannot be listed
     under the guard (60,971 · 216 · 25 = 3.29e8 > 4e6); there `hhat_j` rests on `row_col_norm` and COUNTS.md's
     derivation, checked by no gate.
   The hypotheses of `row_col_norm` that the run CONSTRUCTS at n = 19 are the row and column bounds (i), (ii); the
   theorem then gives `hhat_j` as a bound on the majorant's norm there.
   witness: `CIRISHolon.A5OmittedBound.row_col_norm` (the rows and cols hypotheses G-SET19 checks at n = 19)

3. **G-COPY's floor, and the label (reader's finding 3).** Amendment 1 item 1 sets no floor on the compared count: a
   fault that made `pairBasis` throw would shrink the comparison and stay green. Amended:
   - **G-COPY on 5.1, EXACT**: the compared count must be exactly **54** and the named pair exactly N = 7, L = 4,
     j = 4; otherwise red. Derivation, fixed from the stake's box list (5.1: N ∈ {2..7}, 2S ∈ {4, 6, 8, 12}) and the
     rules of pair_depth.mjs:109-113 (a step j exists where `front · V · (1+2j)² ≤ 4e6` and layer j+1 is nonempty;
     `pairBasis(n, S, j)` passes where the cumulative dim through layer j is at most 200,000 and the cumulative stored
     edges at most 2e6), evaluated on the kernel's own `pairSizes`: 55 steps, 54 within the preflight. The layer sizes
     come from enumeration, so the number could not be had without one; it was also seen in the first run's log
     (54 of 55), and it is sealed after.
   - **G-COPY at the A4a samples, EXACT** (added, for the label): the profile takes its `enum` `h_j` from the copy
     (`a4a_profile.mjs`, `walkLayers`) at n = 1..19, S = 6; at n = 7..19 these were compared with `pairBasis` by no
     gate. The profile compares the copy's `h_j` with `pairBasis(n, 6, j).norms` bit for bit at every step it uses;
     by the same derivation there are 37 steps, all within the preflight, 26 of them at n = 7..19. The compared count
     at n = 7..19 must be exactly **26**, every pair equal; otherwise red.
   - **The label.** In DSTAR's printout an `h_j` is labelled `enum` only where the copy's value has been compared equal
     to `pairBasis` by a gate (G-COPY on 5.1, or the 26 above); an `h_j` the copy gives where `pairBasis` refuses its
     preflight is labelled `copy, unverified`, never `enum`. By the derivation no A4a sample has such a step, so no
     printed row is expected to carry it; the label is staked so that a row that does cannot be printed as `enum`.
   witness: none (a count and a label, no theorem)

4. **CLOSED's order (reader's finding 4): not changed.** Every passing candidate is an upper bound on each step's
   norm, so the per-j minimum of `hhat_j` over passing candidates is a valid and tighter bound than CLOSED's rule
   (K2 used past the enumerated depths when K2 passes). The rule is not changed: a frozen rule's answer procedure is
   not changed by an amendment after gate numbers bearing on it have been seen, and two had been (the smallest
   held-out ratio 5088, and the smallest `hhat − h`, 1.065 for K1 and 1.504 for K2). CLOSED stands as frozen and DSTAR
   is read with the candidate it names. Beside DSTAR the profile REPORTS, per L, `c(d)` and the depth reached with
   `hhat_j = min` over the candidates that pass, each `h_j` with its source, labelled "tighter, not staked"; it answers
   nothing. Changing the rule is the research lead's.
   witness: `CIRISHolon.A5OmittedBound.product_mono` (a smaller valid `hhat_j` only lowers the product)

5. **Amendment 1's items 2 and 3 (reader's finding 5): recorded, not changed.** Item 2 (G-JOINT's plant a second call
   with its own run identifier) is not weakened: the gate reads provenance, and the plant still fails if the run
   identifier is not tagged. Item 3 widens a wording: the stake's 5.2 names only the preflight of :110, and item 3 also
   reads a box the guard of :113 refuses as not passing (N = 4, 5 at L = 8). It drops no comparison that could have
   been made (such a box cannot be computed at all), and it leaves LOOSE with three boxes, all with n ≤ 3. Recorded
   here as a widening, not a reading.

The outcomes that fail, in one place: G-SET19 fails if PL1 or PL2 is not convicted, if the orbit counts differ, or if
`h_0`, `h_1` at n = 19 differ from `pairBasis`; G-COPY fails if its compared counts are not exactly 54 and 26 or any
compared pair differs; column K's plant, not convicted on a box, means column K is not read on that box.

## What this amendment does not change

Every rule's answers (LEAN, CLOSED, ENUM, LOOSE, DSTAR: the same answer sets and the same NOT-READ list); every bar
(1e-6 release, 1e-9 arithmetic, the floor `f_r`, the informative cap 2, `T`, `(12 beats)^r`, `trunc_max`, the regime,
the underived 1e-12 run-to-run, G-COST's bars); the boxes of 5.1 and 5.2 and the A4a targets (L = 12, 18, 24 at
N = 24, 81, 192, side 12, up to 20 labels, binomial tail); the runs (three, varied as the stake says, run 3 expected
"2 of 3"); every other gate and plant (G0, G-REPRO, G-NORM, G-ENUM with P1, P2, P4, G-HELD's scaled plant, G-COST,
G-JOINT as amended once); the six theorems and the Lean files; COUNTS.md's formulas (K1, K2; K3 not derived); and
amendment 1's three items. G-HELD's gate reads column E as run.

## The findings, in one table

| finding | what the frozen text does | what is amended | the plant | whether any answer could change |
|---|---|---|---|---|
| 1. LOOSE tests the wrong object | forms the held-out bound from the enumerated norms, so a VIOLATED can convict no candidate | column E named the step control; column K, the candidate's `hhat_j`, added; VIOLATED on either (K only where its plant is convicted); VOID on E as frozen | K2 with n = 1, and with no pair term, must violate on a held-out box, or column K is not read on that box (expected: not told apart on any of the three) | no: K violates without E only where `hhat_j < h_j`, already BELOW-ENUM and NOT-READ |
| 2. the set at n = 19 decided from n ≤ 6 | no gate checks `R̂_j`, `Ĉ_j` at n = 19; the variants were convicted on 0 of 55 | G-SET19: n = 19, j = 0, 1, (i)-(iv) at 1e-9 (stake :344), 2 (box, j) cases, 16 inequalities for K1 and K2 | PL1 lone pair (1.810 against 8.894) and PL2 no pair term (6.062 against 8.894) must be convicted, else red and DSTAR NOT-READ | yes, only if G-SET19 is red (DSTAR NOT-READ) or a candidate fails it (CLOSED drops that candidate, which moves CLOSED and DSTAR) |
| 3. G-COPY has no floor; `enum` label | compares where `pairBasis` admits, any count; the profile's copy norms at n = 7..19 compared by no gate | compared count EXACT 54 on 5.1 and 26 at the A4a samples n = 7..19; `copy, unverified` where `pairBasis` refuses | a fault that makes `pairBasis` throw now turns the count below 54 or 26 and the gate red | yes, only if a count falls short or a copy norm differs (gate red, DSTAR NOT-READ); no label is expected to change |
| 4. CLOSED's order hides a tighter bound | DSTAR uses K2 past the enumerated depths when K2 passes; K1, K3 beside | not changed; the per-j minimum over passing candidates reported beside DSTAR, "tighter, not staked"; the change is the research lead's | none (a report, not a gate) | no |
| 5. amendment 1 items 2, 3 | item 2 a second call; item 3 also reads guard-refused boxes | recorded: item 2 not weakened; item 3 a widening of wording | unchanged | no |

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS, M-LONE-READ-FOR-A-JOINT,
M-UNTESTED-GAP, M-MAX-OVER-SUCCESSES, M-WORD-NAMES-THE-WRONG-QUANTITY, M-VALIDATED-NOT-WIRED, M-BAR-FROM-THE-READ,
M-INEQUALITY-READ-AS-EQUALITY, M-TRUNCATION-AS-ERRORBAR (column K compares a bound with the observed truncation error
against the independent complete-depth reference, never the reverse, as column E does; each as the stake's section 12 states it; item 1 is M-WORD-NAMES-THE-WRONG-QUANTITY and
M-VALIDATED-NOT-WIRED, "the A5 bound" naming a step control; item 2 is M-UNTESTED-GAP and M-LONE-READ-FOR-A-JOINT at
the set DSTAR uses; item 3 is M-VACUOUS-SUCCESS, a comparison that can shrink; item 4 is M-BAR-FROM-THE-READ, a rule not
moved with its numbers seen)

plants: column K's set-term-dropped K2 (n = 1; no pair term) on the held-out boxes; G-SET19's PL1 and PL2 at n = 19,
j = 0, 1, nonzero in the column out of layer 0 at j = 0; G-COPY's counts of 54 and 26 (a throwing `pairBasis` lowers
them). Each states the outcome that fails beside it.
