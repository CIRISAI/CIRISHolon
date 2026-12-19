# A5 with A4a: the omitted pair-transfer layer, bounded from counts, and the depth 1e-6 asks (FROZEN 2026-12-19 under the research lead's standing approval of that date)

DRAFT 3 (2026-12-19: draft 2's text brought to the form `Audit/prereg_audit.py` admits; G-JOINT's criterion written
 as the EXACT count it already was, and M-COND-PROBE cited with its reason in section 12; no rule, answer, bar, gate or
 plant changed). Draft 2 was mended 2026-12-19 by the forward study of GANTT tasks A5 and A4a after three adversarial readings of draft 1
(commit 6015d729). Task clock 02:00 -0600 for draft 1; the shell clock read 2026-12-19 00:11 CST for this mend, and the
two are not reconciled here. Not frozen. No person has reviewed it; the three readers were agents. Nothing is run
except the Lean checks named here. The Lean draft `lean/CIRISHolon/A5OmittedBoundDraft.lean` is NOT imported by the
root, has six theorems, zero `sorry`, axioms `propext`, `Classical.choice`, `Quot.sound` only
(`lake env lean CIRISHolon/A5OmittedBoundDraft.lean`, exit 0, checked here 2026-12-19 for draft 2). The G0 plant and its
unplanted twin are checked here (section 8, G0). It changes nothing frozen and moves no GANTT row. A5 and A4a need
nothing first (GANTT.md:119-120). One stake, two parts: part A is A5 (a derivation, Lean theorems and a small check
run), part B is A4a (a computation that uses part A's bound).

What draft 2 changed, by reading: the components are `(B + tail) (12 beats)^r` as the code forms them
(collective_boxes.mjs:72), and the polynomial remainder is in the DSTAR sum with a stateless bound; the ordering
`hhat_j ≥ h_j` is now a theorem for every Schur candidate at every j (`first_trial_le`), so G-ENUM stays a gate as GANTT
asks and BELOW-ENUM leads to NOT-READ; the planted under-bounds are fixed values made for the gate; G-NORM has an
equality check its plant breaks; the G0 plant is self-contained and paired with a twin; K1's cost counts the pair loop,
and DSTAR has an answer where the admitted candidate cannot be evaluated; the readers are named (three Pauli readers
outside the state) and their joint is bounded and measured on the held-out boxes; LOOSE's bins are dropped; the void
floor is derived. Section 19 lists every hole and its mend.

## The stake block

```
task: A5, A4a
experiment: kernel.a5.omitted_bound
status: Frozen 2026-12-19 under the research lead's standing approval of that date
frozen_at: the commit that carries this line (the freeze commit, committed alone)
rule.LEAN.quantity: which of four things is true of the six theorems of section 3.1 (row_col_norm, dominate, product_mono, return_bound_mono, nine_from_one, first_trial_le) with their signatures as written there: checked by lake env lean on this machine with #print axioms giving exactly propext, Classical.choice, Quot.sound; a checked counterexample to one; a theorem differing by one named added hypothesis checked; none of these
rule.LEAN.answers: NOT-DECIDED | REFUTED (the theorem and its counterexample named) | PROVED-AS-STATED | PROVED-ADDED (the added hypothesis and its kind named: positivity, nonemptiness, finiteness, other)
rule.LEAN.expected: PROVED-AS-STATED
rule.LEAN.chance: missing: the research lead rules no chances on this lane
rule.CLOSED.quantity: which candidate count functions of section 3.2 (K1 streamed columns with closed-form rows, K2 rows and columns closed form in n, j, V, |Q|, K3 the excitation-rank majorant) are derived in writing in COUNTS.md before G-ENUM is run AND pass gates G-NORM, G-ENUM, G-HELD and G-COST of section 8, each gate's fixed plant convicted
rule.CLOSED.answers: NONE-DERIVED (no candidate's counts written down; the instrument could not answer) | ALL-FAIL (at least one derived, each fails a named gate) | K2 (K2 passes; K1 and K3 reported beside it; DSTAR uses K2 at every j the enumeration cannot reach) | K1 (K1 passes, K2 fails or is not derived; K3 reported; DSTAR uses K1 up to the deepest buildable layer and K3 past it if K3 passes) | K3-ONLY (only K3 passes; DSTAR uses K3)
rule.CLOSED.expected: none favoured
rule.CLOSED.chance: missing: the research lead rules no chances on this lane
rule.ENUM.quantity: on every enumerable box of section 5.1 and every step j it allows, the count bound hhat_j of the candidate CLOSED admits, against (a) the enumerated h_j of pair_depth.mjs (pairBasis norms) and (b) lam_lo_j, the Rayleigh quotient of the same orbit majorant built from the harness's link copy (section 8, G-COPY), a certified lower bound on its norm
rule.ENUM.answers: VOID (fewer than 3 enumerable (box, j) pairs) | BELOW-NORM (some hhat_j < lam_lo_j - 1e-9: the bound is false there) | BELOW-ENUM (some hhat_j < h_j - 1e-9, none below lam_lo_j - 1e-9: for a Schur candidate this contradicts first_trial_le, so its counts are not upper bounds on the sums; for K3 it misses GANTT's "at least h_d") | ABOVE-ALL (hhat_j >= h_j - 1e-9 on every pair)
rule.ENUM.expected: none favoured
rule.ENUM.chance: missing: the research lead rules no chances on this lane
rule.LOOSE.quantity: on the held-out boxes of section 5.2, for each box, depth, derivative order r and each of the three Pauli readers, the A5 bound c*(12 beats)^r over the observed |Delta| against the complete-depth reference, and for each (box, depth, r) the bound over the Euclidean norm of the three readers' deltas (the joint); a comparison is void when |Delta| < f_r = 1e-9 + 1e-12*(12 beats)^r, and informative when it is not void and the uncapped base is below the cap 2; reported as the count of informative comparisons, the maximum, median and minimum ratio over them, for the components and for the joint
rule.LOOSE.answers: VOID (fewer than 2 held-out boxes pass the preflight, or fewer than 4 informative comparisons) | VIOLATED (bound < |Delta| - 1e-9 on some informative comparison, component or joint, named) | HELD (no violation; count, max, median and min ratio printed; no bin)
rule.LOOSE.expected: none favoured
rule.LOOSE.chance: missing: the research lead rules no chances on this lane
rule.DSTAR.quantity: for each L in {12, 18, 24} at N = L^3/72 (24, 81, 192), one beat, causal side 12 (S = 6, V = 216), the sampled set of at most 20 labels (n <= 19 spectators plus the tag) with the binomial population tail: the smallest depth d with c(d)*(12)^2 <= 1e-6, where c(d) = sum_n prob_n (base_n(d) + trunc_max) + tail, base_n(d) the capped return bound with enumerated h_j where the guard admits and the admitted candidate's hhat_j elsewhere, trunc_max = expm1(12 * 1e-18) (section 6); and the four layer sizes (orbits, amplitudes, travel edges, stored edges) at that d for the largest sample n = 19, exact where buildable, upper counts marked as such otherwise
rule.DSTAR.answers (per L): NOT-READ (any gate red, or CLOSED is NONE-DERIVED or ALL-FAIL, or ENUM is VOID, BELOW-NORM or BELOW-ENUM, or LOOSE is VOID or VIOLATED: no bound past depth 1 is admitted, only the depth-1 row is printed) | UNEVALUABLE-AT-d (CLOSED is K1, K3 does not pass, and no d up to the deepest buildable layer meets 1e-6: the last d reached, its c(d) and the layer that stopped printed) | COMPLETE-ONLY (no d below the complete depth 19 meets 1e-6) | DSTAR-d (the integer d < 19 named, with its sizes and whether layer d fits the 1 GiB arena)
rule.DSTAR.expected: none favoured
rule.DSTAR.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 this Mac, Node, 4 workers, boxes in the order of section 5; run 2 this Mac, 1 worker, boxes and orbits in reverse order, sums accumulated in reverse; run 3 the same commit on a second machine (the old box on its return). Run 3 is expected not to be made before the old box returns (away from 2026-12-18): the rules are then read from runs 1 and 2, marked "2 of 3". LEAN is read from local lake env lean of the file with its #print axioms lines (runs 1 and 2, the read of record for this lane, which commits locally and does not push); CI's Lean job is a later confirmation, made only when the research lead pushes
rerun: from lean/: export PATH=/Users/macmini/.elan/bin:$PATH; lake env lean CIRISHolon/A5OmittedBound.lean; lake env lean ../conformance/unify/a5_runs/plants/RowColTwin.lean (must exit 0); lake env lean ../conformance/unify/a5_runs/plants/RowColHalved.lean (must exit nonzero with "unsolved goals" at row_col_norm_halved); from the repository root: node conformance/unify/a5_runs/a5_gates.mjs; node conformance/unify/a5_runs/labelled_norm.mjs; node conformance/unify/a5_runs/a5_heldout.mjs; node conformance/unify/a5_runs/a4a_profile.mjs
cost: every run under one hour by estimate, none timed (section 10); no run returns to the research lead on cost unless the held-out preflight predicts more than one hour, in which case that box is dropped by the rule of section 5.2 and named
```

## 0. What is on record, read first

Each item exists where named; each is taken as generated, not re-checked (section 14 lists them for the strengthening
pass). The soundness table `study/forward/kernel.a5.omitted_bound/SOUNDNESS.tsv` (commit 9cbdd2f3) checked that each
exists, its digests and its disputes.

- **The bound as it stands** (`RCA_PAIR_RETURN1_RESULTS.md:45-84`, store `conformance.unify.rca_pair_return1.s2`). For
  the step from layer j to j+1, `h_j` is the smallest of six positive-vector upper bounds
  `sqrt(max_i (Mᵀ M w)_i / w_i)` (:58) on the normalized orbit majorant `M`; the first trial is `w = 1`
  (pair_depth.mjs:60-66). The omitted return is at most `min(2, (2T)^(2d+2) (h_0 ... h_d)^2 / (2d+2)!)` (:73),
  `T = 6 beats |theta|` (:68), derivative order r takes `(12 beats)^r` (:76), and "the polynomial remainder and
  unsampled population bound" are added separately (:77). The Duhamel step and the mapping of the kernel to these
  hypotheses are prose (:81-84).
- **How the code forms the components** (`engine/kernel/collective.mjs:321-324`, `collective_boxes.mjs:58-72`). Per
  sample of n spectators: `error = returnBound(norms, T)` (0 at complete depth), `trunc = expm1(2 steps slices
  remainder)`, and component i gets `(error + trunc) (12 beats)^floor(i/3)`. The profile sums `prob_n` times that over
  the sampled n and adds `tail (12 beats)^r`. So each component is `c (12 beats)^r` with
  `c = Σ_n prob_n (error_n + trunc_n) + tail`. Checked against the record: at L = 24 the r = 2 bound minus the
  `excitation` field is `0.12379050334364997 − 0.12379049819284754 = 5.15e-9 = 144 × 3.577e-11 = 144 tail`
  (pair_return.out:21).
- **The readers** (`engine/kernel/collective.mjs:19-21`, `clusters.mjs:22-27`). `response` returns the three Pauli
  expectations on the tag spin (x, y, z, in the contact-axis basis), then their first source derivatives, then their
  second: nine components = three readers × r = 0, 1, 2.
- **Why A5 is needed** (`engine/kernel/pair_depth.mjs:22-70, 113`). `nextLayer` enumerates every orbit of layer j+1
  (`dest`, `next.push`, :36) and stores the links before taking `h_j` (:58-68). The guard at :113 throws when
  `front.length * V * (1+2d)^2 > 4e6`. With 60,971 orbits in layer 2 at n = 19, S = 6 (pair_return.out:26), that is
  `3.29e8`: `h_2` cannot be computed at the large boxes, so the enumerated layer-by-layer bound stops at depth 1
  there. A4a therefore needs A5 past depth 1.
- **The depth-1 row** (pair_return.out:19-21; store `rca_pair_return1.s3_3`, `papers.iv.s4_5`, the same number told
  twice, counted once). The second-derivative components are 0.110938, 0.121210, 0.123791 at L = 12, 18, 24; the
  first-derivative ones are 1/12 of those and the response ones 1/144. Population tails 1.05e-15, 9.72e-12, 3.58e-11.
- **Enumerated norms** (pair_return.out:17): at N = 3, L = 12, `h_0 = 0.12998738` and `h_1 = 0.24104391`.
- **Held-out errors on record** (pair_return.out:4-14; harness pair_return.mjs:12-41): N = 3 L = 6 (axis 1, two beats),
  N = 4, 5, 6 L = 4 (axes 0, 1, 2, one beat), source 0.013, reference `sample()` of `clusters.mjs`, at depths 1 and 2.
  `delta` there is the maximum over the nine components (`distance`, :7) and `maxBound` is the r = 2 bound, 13.9 to
  139 in units where the r = 2 component itself is of size up to `(12 beats)^2`; the base `c` is 0.096 to 0.97, below
  the cap 2. At N = 3, depth 2 (complete) the observed delta 1.14e-13 is roundoff and exceeds the bound 1.0e-14 (:5).
- **The release rule** (`RCA_COLLECTIVE1_CHECK.md:20-21`, store `rca_collective1_check.s0_2`): a response is released
  only if every component's truncation bound is at most `1e-6`, otherwise NOT-READ. Paper IV's rule
  (`papers/IV.md:39`, store `papers.iv.s4_6`): bound the omitted amplitudes coherently before accepting a truncated
  answer.
- **The precedent for a stateless bound with no layer built** (`RCA_COLLECTIVE1_RESULTS.md:120-137`, store
  `rca_collective1.s3_4`, `rca_collective1.s2`): the excitation-rank majorant `F_j` from closed-form `A_j`, `B_j`,
  2.619e-6 at rank seven and 3.322e-7 at rank eight at L = 24. A different expansion; its report's kernel digest
  6b0f0280 is an earlier build (SOUNDNESS.tsv: changed), carried as a condition in section 15.
- **The Lean that exists** (`lean/CIRISHolon/PairReturn.lean`): `return_length` (:9) and `weighted_rows` (:27).
  `CollectiveResponse.single_crossing` (:60). Built here 2026-12-19, standard axioms only. CLAIMS.tsv:43 marks them
  "bound ingredients only". Build state in the worktree: `lean/.lake/build/lib/CIRISHolon/PairReturn.olean` exists; no
  A5 module has an .olean, which is why the G0 plant imports only `CIRISHolon.PairReturn`.

**What no proof says.** No theorem in `lean/CIRISHolon` bounds `h_j` without the matrix `M`, states the Duhamel
inequality, or states that the labelled count majorant dominates the kernel's transfer norm. Searched: `lean/CIRISHolon`
at 9cbdd2f3, the two harvested CIRISStudy stores for CIRISHolon, `study/forward`. That is a statement about those trees
(M-SCREEN-SCOPE-UNSTATED), not about the literature.

## 1. The question

A5: bound the omitted pair-transfer layers' return and both source derivatives at a cost that does not grow with the
omitted layer, from closed-form or streamed counts and never by building layer `d+1`; prove it at least the enumerated
`h_d` wherever that is enumerable; convict a planted under-bound; report its looseness on held-out boxes.
A4a: without a state, at L = 12, 18, 24, density 1/72, one beat, compute the bound layer by layer, the smallest `d*`
that brings all nine components within `1e-6`, and the layer sizes at `d*`.

## 2. The thing studied, and its edges

**Part A studies one real number per step, `hhat_j`, and one inequality.** `hhat_j` is an upper bound on the operator
norm of the normalized orbit majorant `M_j` of the step from layer j to layer j+1, computed from counts that do not
need the list of layer j+1. The inequality is `‖M_j x‖² ≤ hhat_j² ‖x‖²` for all x. Its edges:

- It is a bound on the MAJORANT `M_j` (nonnegative entries `F(p→y) sqrt(m(p)/m(y)) / V`, pair_depth.mjs:54, over
  destinations not already seen), not on the kernel's signed transfer block. That the majorant dominates the kernel's
  block is the prose argument of RESULTS.md:47-56, taken as generated; part A does not re-derive it and no rule tests
  it.
- Fed into the Duhamel product it bounds the omitted return. That product is prose (RESULTS.md:66-73), taken as
  generated. Part A proves that the product is monotone in each norm (`return_bound_mono`) and that every Schur
  candidate is at least the enumerated `h_j` (`first_trial_le`), so the depth-d bound with `hhat` is at least the
  recorded one wherever both exist.
- **Every step j ≤ d enters the depth-d bound** (the product runs over `h_0 ... h_d`, pair_depth.mjs:75-79; Duhamel at
  the first excluded edge d → d+1, RESULTS.md:69-72). Part A supplies `hhat_j` for every j the enumeration cannot
  reach; layers beyond d+1 do not enter.
- **One pair and the set.** The step's majorant sums, over ALL unordered label pairs of the n spectators and the tag,
  two kinds of edge: tag edges (a spectator takes a kick, the tag absorbs it, weight `(1+|Q|)/V` per labelled edge) and
  spectator-pair edges (`|Q|/V`), pair_depth.mjs:40-52. For ONE pair alone (the tag and one spectator, n = 1) the
  first step is a single column of `V−1` entries `(1+|Q|)/V`, norm `(1+|Q|) sqrt(V−1)/V` = 0.090512 at V = 216 (my
  arithmetic, unreviewed). For the set of n = 2 spectators the norm is 0.129987, the enumerated `h_0` of
  pair_return.out:17. A bound for one pair copied to the set is not a bound for the set; plant P1 is that value.
  **Which set, at the A4a boxes:** what part B bounds is the sampled set of at most 20 labels (n ≤ 19 spectators
  inside the causal side 12, with every pair and both edge kinds). The other N − 20 walkers (4, 61, 172 at L = 12, 18,
  24) enter only through the binomial population tail of collective_boxes.mjs:47-69, which is prose and code taken as
  generated, not re-checked. No statement here is about the N-walker majorant itself.
- **Without a state.** Every bound here starts from the homogeneous labelled product with no nonzero momenta (depth 0),
  the uniform tagged source (RESULTS.md:21-27; `RCA_COLLECTIVE1_RESULTS.md:108`). A11's stationary state is not
  covered; A6 re-reads the bound on it. The bound on one pair and on the set are both stated without a state.
- **The readers.** Three: the Pauli observables `sigma_x`, `sigma_y`, `sigma_z` on the tag spin (collective.mjs:19-21),
  each at r = 0, 1, 2. They are OUTSIDE the many-walker state: external spin observables inserted once where the
  forward and return branches meet at the end of one beat (three frames), over the total contact angle `2T`
  (RESULTS.md:66-68). Each has operator norm 1, which is what lets the omitted vector's norm bound each component.
  For the three together: the prose bound is linear in the inserted observable and every `n·sigma` with `|n| = 1` has
  operator norm 1, so the Euclidean norm of the three readers' deltas at one r is at most the same `c (12 beats)^r`
  (my step on the prose, unreviewed; the components alone give only `sqrt 3` times it). That joint is measured on the
  held-out boxes (rule LOOSE).

**Part B studies nine numbers per (L, d)**, which are one number `c(d)` times `1, 12, 144`, each shared by the three
readers: the profile of pair_return.out:19-21 with `hhat_j` in place of the enumerated `h_j` for every j where the
guard at pair_depth.mjs:113 stops enumeration, the remainder bound and the population tail added as the code adds them.
"Layer size" names four counts (`size`, pair_depth.mjs:82-96): orbits (momentum multisets), amplitudes (`dim`), travel
edges, stored edges, for the largest sample n = 19 (the 1 GiB arena question). Where layer d cannot be built, each is
replaced by an upper count (multisets of `ℓ ∈ [d, min(2d, n)]` nonzero momenta from `V−1` values, with the spin
blocks of :85-90) and marked "upper count".

## 3. The intended statement

### 3.1 The theorems (written and checked here, draft; `lean/CIRISHolon/A5OmittedBoundDraft.lean`)

The run renames the file `A5OmittedBound.lean`, adds one import line to `lean/CIRISHolon.lean` and the six names to
the existing `lean/Audit/AxiomAudit.lean`. No other Lean file is edited. In every theorem `M k i` is the weight from
source orbit `i` (layer j) to destination orbit `k` (layer j+1): a ROW sum is over sources into one destination, a
COLUMN sum is over destinations out of one source.

```lean
namespace CIRISHolon.A5OmittedBound

theorem row_col_norm {ι κ : Type*} [Fintype ι] [Fintype κ]
    (M : κ → ι → ℝ) (R C : ℝ) (x : ι → ℝ)
    (nonneg : ∀ k i, 0 ≤ M k i) (hR : 0 ≤ R)
    (rows : ∀ k, ∑ i, M k i ≤ R)
    (cols : ∀ i, ∑ k, M k i ≤ C) :
    ∑ k, (∑ i, M k i * x i)^2 ≤ R * C * ∑ i, (x i)^2

theorem dominate {ι κ : Type*} [Fintype ι] [Fintype κ]
    (M Mbar : κ → ι → ℝ) (R C : ℝ) (x : ι → ℝ)
    (nonneg : ∀ k i, 0 ≤ M k i) (le : ∀ k i, M k i ≤ Mbar k i) (hR : 0 ≤ R)
    (rows : ∀ k, ∑ i, Mbar k i ≤ R)
    (cols : ∀ i, ∑ k, Mbar k i ≤ C) :
    ∑ k, (∑ i, M k i * x i)^2 ≤ R * C * ∑ i, (x i)^2

theorem product_mono (d : ℕ) (h hhat : ℕ → ℝ)
    (pos : ∀ j ≤ d, 0 ≤ h j) (le : ∀ j ≤ d, h j ≤ hhat j) :
    ∏ j ∈ range (d+1), (h j)^2 ≤ ∏ j ∈ range (d+1), (hhat j)^2

def returnBound (T : ℝ) (d : ℕ) (h : ℕ → ℝ) : ℝ :=
  min 2 ((2*T)^(2*d+2) * (∏ j ∈ range (d+1), (h j)^2) / (Nat.factorial (2*d+2)))

theorem return_bound_mono (T : ℝ) (d : ℕ) (h hhat : ℕ → ℝ)
    (pos : ∀ j ≤ d, 0 ≤ h j) (le : ∀ j ≤ d, h j ≤ hhat j) :
    returnBound T d h ≤ returnBound T d hhat

theorem nine_from_one (c m ε : ℝ) (hc : 0 ≤ c) (hm : 1 ≤ m) :
    (c ≤ ε ∧ c*m ≤ ε ∧ c*m^2 ≤ ε) ↔ c*m^2 ≤ ε

theorem first_trial_le {ι κ : Type*} [Fintype ι] [Fintype κ]
    (M : κ → ι → ℝ) (R C : ℝ)
    (nonneg : ∀ k i, 0 ≤ M k i) (hR : 0 ≤ R)
    (rows : ∀ k, ∑ i, M k i ≤ R)
    (cols : ∀ i, ∑ k, M k i ≤ C) (i : ι) :
    ∑ k, M k i * (∑ l, M k l) ≤ R * C
```

`row_col_norm` is the Schur test. Its hypotheses are upper bounds on SUMS, so any upper bound on those sums from counts
is admitted, and nothing needs layer j+1 stored. With `R̂_j`, `Ĉ_j` such bounds, `hhat_j = sqrt(R̂_j Ĉ_j)`. It is a
different route from `weighted_rows` (which needs `Mᵀ M`, hence layer j+1 built). `dominate` lets the counts be taken on
an entrywise larger majorant.

`first_trial_le` is the ordering GANTT asks for ("prove it at least the enumerated `h_d`"). Its left side is
`(Mᵀ M 1)_i`. pair_depth.mjs:58-66 starts at `x = 1` and takes the minimum over six trials, so its `h_j² ≤ max_i
(Mᵀ M 1)_i` (read from the code, not proved in Lean: the code-to-matrix step is taken as read at those lines). Hence
for every Schur candidate whose `R̂_j`, `Ĉ_j` bound the row and column sums of the enumerated majorant (or of an
entrywise larger one), `hhat_j ≥ h_j` at every j: a theorem plus one read code fact, not a check. The draft-1
objection that the six-trial `h_j` and a Schur bound are unordered holds for an arbitrary upper bound; it does not hold
for a Schur bound, which dominates the first trial. For K3, which is not of Schur form, the ordering is only checked
(G-ENUM), on the boxes of section 5.1.

`nine_from_one` joins over r only, with base `c = B + tail` as the code forms it (collective_boxes.mjs:72); it says
nothing about the three readers' joint, which section 2 bounds in prose and LOOSE measures.

The relation to the existing Lean: `return_length` and `single_crossing` are why the return carries the squared product
(RESULTS.md:64-72); `weighted_rows` is the six-trial bound A5 replaces. A5 does not test them again (M-SPINE-UNREAD).

### 3.2 Candidates where a choice is open: the count functions

Write the orbit majorant entry as `M[y,p] = F(p→y) sqrt(m(p)/m(y)) / V`, with `F` the summed labelled edge weight
(pair_depth.mjs:44, 51, 54). Labelled reversibility gives `F(p→y) m(p) = F(y→p) m(y)` (checked here on the tag edge by
pencil; unreviewed), so `M[y,p] = sqrt(F(p→y) F(y→p)) / V`.

- **K1, streamed columns, closed-form rows.** `Ĉ_j` (column: out of one source): for each orbit p of layer j, stream its
  outgoing edges as `nextLayer` does, compute `m(y)` from y on the fly (`orbit`, :13), sum, keep the maximum; store
  nothing about y (no `dest` map, no `next` list). `R̂_j` (row: into one destination): a closed-form maximum, over
  destination shapes, of the number of depth-reducing reverse moves times the largest entry. Cost, from the loop
  structure of pair_depth.mjs:40-52: per orbit p with `c_p` distinct values in `counts` (the zero momentum included,
  `c_p ≤ min(ℓ_p, n) + 1`), the tag loop emits `c_p · (V−1)` and the pair loop at most `c_p (c_p+1)/2 · (V−1)`; so
  K1's emit count at step j is at most `orbits_j · (V−1) · c (c+3)/2` with `c = min(2j, n) + 1`. K1 needs layer j built:
  it is evaluable only up to the deepest layer the guard admits (layer 1 at n = 19, S = 6). Its cost does not depend
  on layer j+1's size only under the reading "omitted layer = layer j+1, and the cost is counted on the retained side";
  its emit count is the edge count of the step, which does grow with j.
- **K2, all closed form.** `R̂_j(n, j, V, |Q|)` and `Ĉ_j(n, j, V, |Q|)` from worst-case multiplicities alone. At j = 0
  the Schur bound is `(1+|Q|) sqrt(n/V)` from the tag edges plus the pair-edge term (pencil, unreviewed). Cost:
  constant in j. K2 is the candidate that meets GANTT:120's "does not grow with the omitted layer" literally.
- **K3, the excitation-rank route.** Transfer depth is at most excitation rank (RESULTS.md:33-36), so the weight past
  depth d is at most the weight past rank d+1, and `F_{d+1}` of `collective.mjs:181-209` is a closed-form majorant.
  Its crossing norm at the depth cut needs its own count; it is not of Schur form, so `first_trial_le` does not cover it.

Which of these is derived first is open; the stake freezes the gates every candidate must pass, not the formula. The
formula of each candidate is written into `conformance/unify/a5_runs/COUNTS.md` and committed BEFORE gate G-ENUM is run,
with its derivation; a formula changed after a gate has been seen is an amendment, committed alone, saying what was
seen. Under CLOSED = K1, A4a past the deepest buildable layer needs K3 admitted; otherwise DSTAR can read only
UNEVALUABLE-AT-d (or a DSTAR-d within the buildable layers).

### 3.3 Outcomes written beforehand (for rule LEAN)

- PROVED-AS-STATED: the six theorems check under `lake env lean` with `#print axioms` showing the three standard axioms
  (already so in draft, 2026-12-19).
- PROVED-ADDED: one theorem needs one more hypothesis; its kind named.
- REFUTED: a counterexample would be a finite nonnegative matrix and vector with `‖Mx‖² > R C ‖x‖²` under the row and
  column hypotheses, a column `i` with `(Mᵀ M 1)_i > R C`, or reals violating `nine_from_one`.
- NOT-DECIDED: the local check does not run or does not finish.

## 4. What the theorems must NOT assume

1. That layer j+1 is enumerated: no hypothesis of `row_col_norm` or `first_trial_le` names `Mᵀ M`, a list of
   destinations or a power iteration. Their hypotheses are sums bounded by numbers.
2. That the bound holds: the conclusion appears in no hypothesis; `nonneg`, `hR`, `rows`, `cols` are the only ones.
   `hR : 0 ≤ R` is needed (with no destination and `R < 0 < C` the conclusion fails); the run CONSTRUCTS it by
   computing `R̂_j ≥ 0` from nonnegative counts. `R̂_j` is the row (per-destination) bound in both K1 and K2.
3. Symmetry of `M`, a positive eigenvector, or convergence of anything.
4. In `return_bound_mono`, nothing about `T` (the even exponent makes `(2T)^(2d+2) ≥ 0` for every real T).
5. In `nine_from_one`, that the components are independent: it assumes one base `c` times `m^r`, which is what
   collective_boxes.mjs:72 computes; a component with its own bound is outside it.

The hypotheses the run CONSTRUCTS: nonnegativity of the counted entries, `R̂_j ≥ 0`, the row and column sums of the
counted majorant below `R̂_j`, `Ĉ_j` (checked against the harness's link copy on every enumerable box, and against the
second instrument on its boxes, section 8), and `hhat_j ≥ 0`. It constructs none of the Duhamel hypotheses on the
kernel; those stay prose.

## 5. Boxes

### 5.1 Enumerable boxes (for G-COPY, G-ENUM)

Every (n, S, j) with `n = N − 1`, N ∈ {2, ..., 7}, side `2S` ∈ {4, 6, 8, 12}, and j such that the guard
`front.length · V · (1+2j)² ≤ 4e6` (pair_depth.mjs:113) admits `nextLayer`. Seen among these: N = 3, L = 12, j = 0, 1
(pair_return.out:17). Every one is used; none is chosen by hand. `lam_lo_j` is computed on every one (G-COPY).

### 5.2 Held-out boxes (for G-HELD and LOOSE)

Every (N, L) with N ∈ {3, ..., 7}, L ∈ {4, 6, 8} whose complete-depth labelled calculation passes `pairBasis`'s
preflight (dim ≤ 200000, edges ≤ 2e6, pair_depth.mjs:110) and that is NOT in pair_return.out:1-14 (seen: N = 1, 2, 3
at L = 6; N = 4, 5, 6 at L = 4). Depths 1 to N − 2 (complete depth N − 1 has zero omitted part and is not a test,
M-PLANT-SECTOR); the deeper depths are where the base is smallest and the test is nearest its edge. A box whose
preflight estimate exceeds one hour is dropped and named.

The regime, fixed for every held-out box: one beat, `axis = N mod 3`, `source = 0.013`, `theta = pi/24`, `q = −1/3`
(source 0.013 as the record's harness, pair_return.mjs:13; axes cycled by N as the record cycles them over its boxes, :12, by a rule fixed here; theta and q the defaults of collective_boxes.mjs:31 and collective.mjs:220).
The truncated read is `pairReturn({N, L, axis, beats: 1, source: 0.013, depth})` (collective.mjs:214). The reference is
`sample({N, L, axis, beats: 1, source: 0.013}).at(-1)` of `clusters.mjs` (as pair_return.mjs:14), with the complete-depth
`pairReturn` required to agree with it to 1e-9 on all nine components (pair_return.mjs:22) before the box is used.
Kernel: `kernel_collective_simd.wasm` pinned 5c09dbb3… (RESULTS.md:22), the digest printed with each run. Each
comparison prints the nine deltas, the base `c`, and the three readers' Euclidean delta per r.

## 6. Part B (A4a): what is computed

For each L ∈ {12, 18, 24} (N = 24, 81, 192), the profile of pair_return.out:19-21 (side 12, S = 6, V = 216, Q = −1/3,
theta = pi/24 (collective_boxes.mjs:31), one beat, up to 20 sampled labels, binomial tail), for d = 1, 2, ... up to the
first d meeting 1e-6, or d = 19, or the last d the admitted candidate can be evaluated:

- each `h_j` used, with its source printed beside it: `enum` (pair_depth.mjs, where the guard admits) or `A5-K*`
  (the admitted candidate), never mixed silently (M-VALIDATED-NOT-WIRED);
- per sample n, the base `returnBound` formed in the log domain: `log b = (2d+2) log 2T + 2 Σ log h_j − log (2d+2)!`,
  then capped at 2 (M-HUGE-TIMES-TINY);
- the remainder `trunc_max = expm1(2 · 6 · beats · 1e-18) = 1.2e-17` at one beat. Stateless derivation: collective.mjs
  :260-262 raises the polynomial degree until `remainder ≤ 1e-18 / slices`, so `slices · remainder ≤ 1e-18` and
  `trunc = expm1(2 · steps · slices · remainder) ≤ expm1(12 · beats · 1e-18)` for whatever `h`, slices and degree a run
  of that code picks (collective.mjs:323). Consistent with the record: at N = 3 L = 6 depth 2 (complete, two beats) the
  bound 1.003e-14 / 576 = 1.74e-17 ≤ expm1(24e-18). This bounds the remainder of a run of the present `evolve`; a
  contraction that changes the stopping rule owes its own;
- `c(d) = Σ_n prob_n (b_n(d) + trunc_max) + tail`, and the nine components `c(d) (12 beats)^r`, three readers each, as
  collective_boxes.mjs:72 forms them;
- `d*` and the four sizes at `d*` for n = 19.

The depth-1 row must reproduce pair_return.out:19-21 to 1e-9 where it uses the enumerated `h_0`, `h_1` (gate G-REPRO),
using the kernel run's own `trunc` there (the record's), with `trunc_max` substituted only past depth 1; the difference
is at most 1.2e-17 × 144 per component and printed. The pair-transfer bound and the excitation-rank bound (1.109,
1.236, 1.268 at rank one, collective.out:30-32) are different expansions and are never put in one column.

## 7. The bars, each derived or listed as underived

| bar | value | derivation |
|---|---|---|
| release, per component | `1e-6` | `RCA_COLLECTIVE1_CHECK.md:21`; `RCA_PAIR_RETURN1_CHECK.md:24` |
| arithmetic comparison | `1e-9` absolute | `RCA_PAIR_RETURN1_CHECK.md:16`; `RCA_COLLECTIVE1_CHECK.md:12` |
| floor below which a comparison is VOID | `f_r = 1e-9 + 1e-12 (12 beats)^r` | `RCA_COLLECTIVE1_CHECK.md:10-12`: the 1e-9 arithmetic gate plus the allowance of 1e-12 accumulated state error times the derivative scale |
| informative comparison | uncapped base `c < 2` | the cap of RESULTS.md:73: at the cap the bound is the trivial one and cannot fail |
| contact angle, multiplier | `T = 6 beats |theta|`, `(12 beats)^r` | `RCA_PAIR_RETURN1_RESULTS.md:68, 76` |
| remainder | `trunc_max = expm1(12 beats 1e-18)` | collective.mjs:260-262, 323 (section 6) |
| regime | theta = pi/24, Q = −1/3, density 1/72, one beat, side 12 | theta and Q: `collective_boxes.mjs:31`; density, beats: `GANTT.md:119`; side: collective_boxes.mjs:44 (`min(L, 12 beats)`) |
| run-to-run agreement of bounds | `1e-12` relative | underived, for the research lead |
| cost bar for G-COST | K2: work count equal at every d; K1: emits at most `orbits_d · (V−1) · c (c+3)/2`, `c = min(2d, n)+1`; every candidate: destinations stored = 0 | GANTT.md:120 ("does not grow with the omitted layer", "never by building layer d+1"); the K1 count from pair_depth.mjs:40-52 |

LOOSE has no bins (draft 1's 1e2 and 1e6 are dropped: they were underived and the 1e6 edge fell inside the seen
range). No bar is taken from a number already seen. What HAS been seen that bears on each answer is in section 11.

## 8. Gates, each with its planted fault

Gates are on the instrument; the rules read the outcome. A red gate means no staked read under it is taken.

- **G0** Lean: `lake env lean CIRISHolon/A5OmittedBound.lean` exits 0 and its `#print axioms` lines show exactly the
  3 standard axioms for each of the six names. Plant: `conformance/unify/a5_runs/plants/RowColHalved.lean`, a
  self-contained copy (imports only `CIRISHolon.PairReturn`, which has an .olean) of `row_col_norm`'s proof verbatim
  with the conclusion `R * C` changed to `R * C / 2`; twin `RowColTwin.lean`, the same file unchanged, must exit 0 under
  the same command. G0 fails if the plant exits 0, or if its error is not at `row_col_norm_halved` (an import, parse or
  unknown-identifier error does not convict). Checked here 2026-12-19: twin exit 0; plant exit 1 with
  `RowColHalved.lean:16:60: error: unsolved goals` (the calc chain no longer closes the halved goal). The halved claim
  is false at `M = 1` (1 by 1), `x = 1`, `R = C = 1`: `1 ≤ 1/2`.
  witness: `CIRISHolon.A5OmittedBound.row_col_norm`
- **G-REPRO** The A4a profile with enumerated `h_0`, `h_1` and the record's `trunc` reproduces pair_return.out:19-21,
  all 27 numbers, to 1e-9 absolute, with components formed as `c (12 beats)^r`, `c = B + tail` (collective_boxes.mjs:72;
  draft 1's `b m^r + tail` misses the L = 24 r = 2 value by 143 × tail = 5.1e-9). Plant: `T` taken as `6 beats theta`
  with theta = pi/12; fails if the plant reproduces within 1e-9 (the plant changes the base by `2^4 = 16`).
  witness: `CIRISHolon.A5OmittedBound.return_bound_mono`
- **G-COPY** The harness's copy of `nextLayer` (in `a5_gates.mjs`, identical to pair_depth.mjs:22-70 except that it
  also returns `links`) gives the same `h_j` as `pairBasis(n, S, j, q).norms` of pair_depth.mjs, bit for bit, and the
  same orbit counts per layer, on every box of 5.1. From its links it computes, per orbit, the row and column sums of
  the majorant, and `lam_lo_j` = the Rayleigh quotient `‖M v‖ / ‖v‖` of the vector after the six trials. Plant: the
  copy with the pair-edge weight `|Q|` replaced by `|Q|/2`; fails if its `h_j` still equals pair_depth's at N = 3,
  L = 12, j = 0 (the pair edges are nonzero there: 0.128003 tag-only against 0.129987).
  witness: `CIRISHolon.PairReturn.weighted_rows`
- **G-NORM** (second instrument, section 9): on N ≤ 4, L ∈ {4, 6}, (a) the second instrument's per-orbit row and column
  sums of the orbit majorant EQUAL those of G-COPY's links to 1e-9 on every orbit, and its orbit counts per layer equal
  G-COPY's; (b) each candidate's `R̂_j`, `Ĉ_j` are at least the largest of those sums; (c) `lam_lo_j ≤ h_j + 1e-9`.
  Plant: the second instrument run with one destination orbit removed from its sums; the gate fails if check (a) still
  passes at N = 3, L = 6, j = 1 (39 orbits in layer 1, 338 in layer 2, pair_return.out:3; the removed orbit's row sum
  and its sources' column sums are nonzero).
  witness: `CIRISHolon.A5OmittedBound.dominate`
- **G-ENUM** On every (box, j) of section 5.1: `hhat_j ≥ h_j − 1e-9` and `hhat_j ≥ lam_lo_j − 1e-9`. For a Schur
  candidate whose G-NORM (b) and the analogous check against G-COPY's sums pass, the first inequality is
  `first_trial_le`; the gate checks it anyway, because a failure means the counts are not upper bounds on the sums.
  Planted under-bounds, made for this gate, each a fixed value substituted for `hhat_0` at N = 3, L = 12, j = 0, where
  layer 0 is one orbit and `h_0` = 0.129987 is the exact norm (the first trial at one source is the exact Gram value):
  - **P1, the lone pair** (M-LONE-READ-FOR-A-JOINT): 0.090512, the exact norm for n = 1 used for the set.
  - **P2, the set without its pair edges**: 0.128003, the exact tag-only norm for n = 2.
  - **P4, a fixed relative under-bound**: `0.9 h_0` = 0.116989.
  The gate fails as an instrument if any of P1, P2, P4 passes. Reported beside them, not gated: each candidate's own
  formula with one term changed (n set to 1; the pair-edge term removed; times 1/2 = P3), convicted against the exact
  `h_0` at j = 0 and against `lam_lo_j` elsewhere; a candidate-formula plant left unconvicted because the candidate is
  loose is reported as that candidate's looseness, not a gate failure.
  witness: `CIRISHolon.A5OmittedBound.first_trial_le`
- **G-HELD** On every informative held-out comparison (component and joint): bound `≥ |Delta| − 1e-9`. Plant: the bound
  scaled by `|Delta_min| / (2 b_max)` on the first held-out box (forced below the smallest informative observed error);
  the gate fails if it passes. Nonzero in the sector compared because only informative comparisons are read. G-HELD is
  the only test of the prose Duhamel step and the majorant domination, and it is weak where the ratio is large: the
  ratios on record are 5.6e4 to 5.3e6. Its count of informative comparisons and the smallest ratio are printed.
  witness: none (the step it tests is prose)
- **G-COST** Each candidate's evaluator counts its work with one counter, `emit` calls (K1) or term evaluations (K2,
  K3), and the size of any destination store it holds, for `hhat_d` at d = 0, ..., 8 for K2 and at every buildable d for
  K1. For K2 the count is equal at every d; for K1 at most the bar of section 7; for every candidate destinations
  stored = 0. Plant: an evaluator that calls the G-COPY `nextLayer` (which fills `dest` and `next`) for `hhat_1` at
  N = 20, L = 12 (front 326 orbits: `326 · 216 · 9 = 6.3e5`, under the 4e6 guard, so it runs), counted with the same
  counter; the gate fails if the plant's destinations-stored count is 0 (layer 2 has 60,971 orbits, pair_return.out:26).
  witness: none (a count, not a theorem)
- **G-JOINT** Provenance only, EXACT: each held-out record reports all nine components from ONE process, one start, one beat,
  with one run identifier; the gate is green when the count of distinct run identifiers in every held-out record is
  exactly 1, and red otherwise. Plant: components 7-9 taken from a second run with the order of the two branches swapped;
  the gate fails if the joint record does not flag two run identifiers. It checks where the numbers came from, not
  their values.
  witness: none

## 9. The second instrument, made separately

`conformance/unify/a5_runs/labelled_norm.mjs`, written without reading `pair_depth.mjs`'s loops (from RESULTS.md's
words only): enumerate every labelled momentum assignment of n ≤ 3 spectators on `V = S³`, S ∈ {2, 3}
(at most `27³ = 19,683` assignments), assign depth by breadth-first search on labelled moves, build the labelled
nonnegative majorant of the step j → j+1, reduce it to orbits with the `sqrt(m)` normalization, and compute (a) every
per-orbit row and column sum and the orbit count per layer, (b) a lower bound `lam_lo_j` on the norm as the Rayleigh
quotient of a power-iterated vector, (c) the Collatz upper bound. It is a different enumeration (labelled, not multiset)
and a different norm route. G-NORM compares (a) with G-COPY by equality.

## 10. Runs, surprises, cost

Three runs (block above; run 3 expected not made, "2 of 3"). The computation is deterministic; what is varied is worker
count, order of boxes and orbits, and machine. Bounds from the runs made must agree to the underived `1e-12` relative;
a disagreement is reported with both values and the rules are read from run 1.

**A surprise large enough to run again:** any BELOW-NORM or BELOW-ENUM in ENUM for a Schur candidate (it contradicts
`first_trial_le` or a certified lower bound: the counts, the link copy or the second instrument is wrong); any VIOLATED
in LOOSE (an observed truncation error above a bound the prose derivation says holds: the Duhamel argument or the
majorant domination would be wrong, which reaches back to every recorded NOT-READ); `d*` decreasing as L grows (the
sampled set is the same 20 labels at every L; only the weights `prob_n` and the tail change, so a smaller `d*` at
larger L would point at the weights); `hhat_j` decreasing in j for K2 (every closed-form count grows with the number of
occupied momenta).

**Cost on this Mac** (estimates, not timed): G0 the draft checked in 2.5 minutes wall (3.9 s user; the machine was
shared), the plant and twin similar; G-REPRO under 10 s (the three large boxes took 3.444 s on 4 workers,
pair_return.out:22); G-COPY and G-ENUM seconds to minutes (bounded by the 4e6 guard); the second instrument under
1 minute (19,683 assignments); held-out runs: each preflight-admitted box at most dim 200000, minutes each; G-COST's
plant one `nextLayer` call at 6.3e5 emits, seconds; A4a profile seconds per depth with K2. No run is expected over one
hour.

## 11. Seen when this was written (every comparison sealed `after` for these)

`h_0 = 0.129987`, `h_1 = 0.241044` at N = 3, L = 12; the depth-1 row 0.110938, 0.121210, 0.123791 and its 1/12, 1/144
fractions and tails; the held-out deltas and maxBounds at N = 3 L = 6 and N = 4, 5, 6 L = 4 (pair_return.out:4-14),
whose looseness is 5.6e4 to 5.3e6 (SOUNDNESS.tsv recompute) and whose bases are 0.096 to 0.97; the layer sizes at
N = 3, 4, 5, 20, L = 12 (:23-26); the rank-7 and rank-8 excitation bounds; the complete-depth remainder 1.74e-17. My
pencil values: the lone-pair norm 0.090512 and the tag-only norm 0.128003 at V = 216 (node arithmetic in scratch,
unreviewed; a reader recomputed 0.129987² = 0.016385 + 5.118e-4 tag plus pair), used as plants P1 and P2. No count
function has been evaluated on any box.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | One thing studied alone cannot yield what only a set holds; show one alone can hold the quantity, or stake the set. | Bounding one pair's transfer (tag and one spectator) and copying it to the n-spectator set; it misses the spectator-pair edges, re-scattering and connected triples (RESULTS.md:39-42). | The SET is staked: the majorant sums every unordered label pair and both edge kinds (section 2). What one pair alone holds is stated with its number (0.0905 at n = 1); the set's is 0.1300 at n = 2. At the A4a boxes the set bounded is the at most 20 sampled labels; the N-walker population enters only through the tail, taken as generated (section 2). Plants P1 (lone pair) and P2 (set without pair edges) in G-ENUM are fixed values made for the gate and must be convicted. The no-gos of `RelationalEndToEnd.lean` (`frame_boundary_schedule_one_class` :125, `stationary_mixing_requires_distinct_reductions` :144, `heavyDoublet_comm_det` :158, `rank_one_no_CP` :179) are about mixing and CP on the external one-body idealization; this plan bounds a many-body generator's orbit majorant and searches no one-body or external-schedule space, so none refuses it. |
| M-READER-LEFT-OUT | Name the reader, kept or fresh, across what, and what is dropped with its record. | Naming "the tagged Pauli insertion" as one reader "kept across the beat", when the code reads three, and dismissing the kept/fresh distinction although one beat is three frames. | The readers are NAMED: `sigma_x`, `sigma_y`, `sigma_z` on the tag spin (collective.mjs:19-21), each at r = 0, 1, 2. They are OUTSIDE the many-walker state: external spin observables inserted once at the end of one beat (three frames), where the forward and return branches meet over `2T` (RESULTS.md:66-68). They are neither the kept nor the fresh reader of `ReadStack`: no reader inside the system is turned frame by frame in this bound. They enter the statement through `T`, through operator norm 1 (which lets the omitted vector's norm bound each component and, by linearity of the prose bound, their Euclidean joint), and through the multiplier `(12 beats)^r`. Dropped with their record: the forced reader inside the system, one kept across the beat and turned a third of the bit per frame at every hop (`ReadStack.kept_three_thirds`, `KeptLeak.lean`); this bound says nothing about the transfer with that reader in the state, and no task in GANTT's kernel lane (A1 to A8) owes it on this bound as written; I name it as unowed. Also dropped: the charged insertion and the transverse derivatives (`papers/IV.md:41`; A7a, A7b), and A11's state (A6). |
| M-JOINT-NOT-MEASURED | Readers agreeing one at a time do not answer what they hold together. | Reporting nine component "reads" as nine findings when they are one base number times 1, 12, 144 shared by three readers; comparing the bound only to each component when it bounds a joint object; taking held-out components from different runs. | Two joints are named. Over r: `nine_from_one` (proved) says the release is decided by the r = 2 component; it joins over r only. Over the three readers: the Bloch-vector delta at each r is bounded by the same `c (12 beats)^r` (prose, section 2, unreviewed) and IS measured: LOOSE reports the three readers' Euclidean delta beside the components on every held-out box. The quantity bounded itself, the omitted vector's norm, is NOT measured (it lives in the truncated and complete bases, which differ); said in section 16. G-JOINT requires the nine components of each held-out box from one run. |
| M-SPINE-UNREAD | Read the spine first; do not test what it proves. | Re-testing `return_length` or `weighted_rows`. | Section 0 and 3.1: they are cited, not tested; `row_col_norm` is a new step beside `weighted_rows`; `first_trial_le` makes the ordering against the six trials a theorem, so G-ENUM's first inequality checks the counts, not the ordering. |
| M-INEQUALITY-READ-AS-EQUALITY | Prose claiming more than the named theorem. | Saying the bound is "proved" when Lean proves the Schur test, monotonicity and the ordering only. | Section 2 and 4: the Duhamel step, majorant domination and the readers' joint are prose, taken as generated, named as such; `first_trial_le` needs one code fact read, not proved (section 3.1); rule LEAN covers the six theorems only. |
| M-TRUNCATION-AS-ERRORBAR | A self-consistency measure is not a distance; never use observed depletion as the bound. | Calling the bound a truncation error, or its looseness its accuracy. | The bound is a norm bound; LOOSE reports bound over observed against an independent complete-depth reference, never the reverse. |
| M-FLOOR-UNSTAKED | Every compared quantity has its floor. | `b ≥ |Delta|` firing on roundoff (1.14e-13 > 1.0e-14 at complete depth, pair_return.out:5). | `f_r = 1e-9 + 1e-12 (12 beats)^r`, derived from CHECK.md:10-12 (section 7); complete depth excluded (5.2). |
| M-PLANT-OBS, M-PLANT-SECTOR | A plant is made for this instrument and is nonzero in the sector it acts on. | Plants defined as the candidate's own formula at n = 1, which a loose valid candidate can lift above the enumerated value; a Lean plant that fails on an import; a cost plant that throws at the guard before any count. | P1, P2, P4 are fixed values at the box where `h_0` is exact; the G0 plant is self-contained with a twin and its error located; the G-COST plant runs under the guard (6.3e5 < 4e6); G-NORM's plant breaks an equality the gate reads; held-out depths exclude N − 1. |
| M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS | A control states its failing outcome; a verifier states its work count. | G-NORM's removed-orbit plant judged by an agreement the gate did not check; G-HELD on comparisons at the cap. | G-NORM (a) is an equality its plant breaks; G-HELD and LOOSE read only informative comparisons (base below the cap) and are VOID with fewer than 4; G-COST counts destinations stored. |
| M-CHEAPER-THAN-ITS-PRICE | Check the cost model. | Claiming "cost does not grow" with a hidden layer build, or K1's bar without its pair loop. | G-COST's bar from the loop structure; K1's dependence on layer j and its growth in j stated (3.2). |
| M-HUGE-TIMES-TINY | Form huge-times-tiny products in the log domain. | `(2T)^(2d+2) / (2d+2)!` and orbit weights `sqrt(m(p)/m(y))` with `m` up to 1e17. | Section 6: log domain; `m` ratios formed as products of small ratios (`orbit`, :13-19). |
| M-VALIDATED-NOT-WIRED | A component gated alone is not wired. | collective.mjs:322 wires `returnBound` to built-layer norms; A4a could print a bound without saying which `h` it used; the component formula staked differently from the code. | Section 6: the source of every `h_j` printed; components formed as collective_boxes.mjs:72 forms them; G-COPY ties the link copy to pair_depth bit for bit. |
| M-UNTESTED-GAP, M-MAX-OVER-SUCCESSES | Agreement on small boxes does not cover the large ones. | Reading G-ENUM's small-box agreement as validity at n = 19; reading LOOSE's ratios as A6's slack at side 12. | Validity at n = 19 rests on `row_col_norm` plus the counts' derivation, not on interpolation; LOOSE's ratios hold on the held-out regime (L = 4, 6, 8) only (section 13); `d*` is the first depth meeting 1e-6. |
| M-WORD-NAMES-THE-WRONG-QUANTITY | A noun names the right quantity. | "Layer size" left ambiguous; "the reader" for three readers; "row" for what the Lean calls a column. | Four counts named, for n = 19; three readers named; rows and columns as in the Lean (3.1). |
| M-REGIME | Every constant carries its regime. | Quoting `d*` without theta, Q, density, beats, side; held-out runs without beats, axis, source. | Section 7's regime row is printed with every number; 5.2 fixes the held-out regime. |
| M-BAR-FROM-THE-READ | A bar never comes from the read it grades. | Bins with an edge inside the seen 5.6e4 to 5.3e6. | Bins dropped; LOOSE reports ratios with no bin; seen values sealed `after` (section 11). |
| M-SCREEN-SCOPE-UNSTATED | "Not on the record" is a statement about the trees searched. | Saying no layer-free pair bound exists. | Section 0 names the trees searched. |

Considered and judged not to apply, each with its reason: M-BARE-CHARGE (the charged insertion is named only as
dropped; nothing charged is built); M-HOMOG, M-VOLUME-SCALE (no field is read across space and no extrapolation in
size is made; L enters through the population only, side fixed at 12); M-PARITY-PROTECT, M-LOOP-BLIND,
M-GAUGE-LAUNDER (no parity, holonomy or conjugacy is read); M-DEVICE-CLASS (host arithmetic; the GPU port does not
cover this kernel, `engine/kernel/WGSL_RESULTS.md:4`); M-STALE-INSTRUMENT (kernel digest 5c09dbb3… pinned and identical
today; Lean toolchain pinned by `lean/lean-toolchain`, v4.14.0); M-EXIT-DISCRIMINATOR (the power iteration has a fixed
count and its Rayleigh value is a lower bound at any count); M-PROVENANCE-OVERREACH (digests are quoted, not claimed as
more); M-COND-PROBE (the three Pauli readers are external observables inserted once at the end of the beat, as
M-READER-LEFT-OUT's row says, so what is bounded is that conditioned read; the stake claims no reciprocity and no
endogenous dynamics, and a reader inside the state is not claimed, section 16).

## 13. Which later task takes which outcome

- **A4** (contraction to `d*`): takes DSTAR-d for each L, the four sizes at `d*` for n = 19 and whether they fit the
  1 GiB arena; takes `hhat_j` of the admitted candidate as its release bound, printed with its source, and `trunc_max`
  only if its contraction keeps the stopping rule of collective.mjs:260-262. If DSTAR is NOT-READ, A4 has no admitted
  depth past 1 and stays at the depth-1 NOT-READ on record. If UNEVALUABLE-AT-d, A4 has an admitted bound up to the
  last buildable layer and needs K2 or K3 before it can contract past it. If COMPLETE-ONLY, A4's enumerating
  contraction cannot reach release at L = 12, 18, 24 (layer 2 already exceeds the arena at n = 19,
  pair_return.out:26), which is the steelman's "would hurt" outcome for `steelman.l56.larger_against_smaller`.
- **A6**: takes the admitted bound as its truncation term and re-reads it on A11's state. LOOSE's ratios are on the
  held-out regime (L = 4, 6, 8 at their own sides, n ≤ 6) only; they do not carry over to A6's side 12 with n up to 19.
- **A7a, A7b**: take only the structure (`row_col_norm`, `first_trial_le`, `return_bound_mono`); their charged and
  transverse reductions need their own counts.
- **LEAN PROVED-AS-STATED**: the file enters the root; DISC-13's "bound ingredients" gains the Schur step and the
  ordering.
- **CLOSED NONE-DERIVED or ALL-FAIL**: A4a prints only the depth-1 row; A5 is re-staked with the failing gate named.

## 14. Taken as generated, for the strengthening pass

`rca_pair_return1.s2` (the Duhamel bound and majorant domination, prose); `rca_pair_return1.s3_3` and `papers.iv.s4_5`
(one number, counted once; the L = 24 value quoted 0.12380 rounds 0.12379 in the kept file); `rca_pair_return1.s3_4`,
`s3_2`, `s3`, `s4_2`; `rca_collective1.s3_4`, `s2`, `s3`; `rca_collective1_check.s0_2` (pending under study.py,
file_not_held, SOUNDNESS.tsv:62); `papers.iv.s4_6`; `rca_cluster.s0_5`, `s3_5`; `RCA_PAIR_RETURN1_CHECK.md` (no
harvested records); `steelman.l56.larger_against_smaller` (amber, nothing carries it); `PairReturn.lean` and
`CollectiveResponse.lean` (built here, standard axioms; ingredients only); the binomial population tail of
collective_boxes.mjs:47-69; the code fact that pair_depth's first trial is at `x = 1` (pair_depth.mjs:60). Each is used
above as it stood when generated, not re-checked.

## 15. Not stood on

- not stood on: the kernel digest 6b0f0280 of `RCA_COLLECTIVE1_RESULTS.md:19`, changed (rebuilt since). Only K3 uses
  that report's closed form, which is host arithmetic; K3's numbers are recomputed from `collective.mjs` at this commit,
  not quoted.
- not stood on: the B15 tie of `rca_pair_return1.s3_3`, disputed (CIRISStudy
  harness/runs/holon_uses/again/settle/disputed.tsv, line 4). This stake uses the depth-1 numbers, not the tie.
- not stood on: the A6 tie of `rca_collective1_check.s0_2`, disputed (CIRISStudy
  harness/runs/holon_documents_uses/again/disputed.tsv, line 19; "waits for a person"), and the record pending under
  study.py (file_not_held). This stake uses the release rule's words only, under that condition.

## 16. Not claimed

- That the Duhamel inequality or the majorant's domination of the kernel's block is proved: both are prose.
- That the three readers' joint bound is proved: it is my step on the prose, unreviewed.
- That `first_trial_le` covers K3, or that the code-to-matrix step of pair_depth.mjs:58-66 is formally verified.
- That any `hhat_j` is valid beyond the hypotheses of `row_col_norm` constructed by the run.
- That the bound covers A11's stationary state, the charged insertion, the transverse derivatives, or a reader inside
  the state (the forced kept reader of `ReadStack`/`KeptLeak`).
- That the omitted vector's norm, the quantity bounded, was measured: LOOSE measures components and the readers' joint.
- That G-HELD is a strong test: on record the bound is 5.6e4 to 5.3e6 times the observed error.
- That the N-walker population is bounded beyond the binomial tail; the set bounded is the 20 sampled labels.
- That `trunc_max` bounds the remainder of a contraction with a different stopping rule.
- That K1 meets "does not grow with the omitted layer" in any reading but the retained-side one.
- That `d*` is affordable for A4: A4a reports the sizes; affordability is A4's.
- Any statement about the physical response: the bound measures missing weight and extrapolation, not a measured
  error (`RCA_CLUSTER_RESULTS.md:21`).
- That no layer-free pair bound exists elsewhere: the search covered the trees of section 0 only.

## 17. How this part serves the level above

A5 and A4a set how much the kernel throws away and how deep it must contract, which is the error budget holon-kernel
needs to say the kernel computes what the mathematics says, and so the budget on every number holon-unify reads with it.

## 18. The pre-review block

```prereview
[
 {"kind": "stake", "id": "ENUM", "quantity": "hhat_0 - h_0 at N = 3, L = 12, j = 0 (one source orbit; h_0 is the exact norm there)",
  "margin": 1e-10, "margin_reason": "the gate tolerance is 1e-9 absolute (RCA_PAIR_RETURN1_CHECK.md:16); a Schur candidate reads at least 0 by first_trial_le, a tenth of the tolerance from the edge",
  "regions": [{"name": "BELOW", "hi": -1e-9}, {"name": "ABOVE", "lo": -1e-9}],
  "separates": [["a valid Schur bound on the set", "a fixed under-bound made for the gate"]],
  "table": [{"hypothesis": "a valid Schur bound on the set", "label": "any sqrt(R C) with R, C bounding the sums", "reads": [0, 10], "expect": "ABOVE"},
            {"hypothesis": "a fixed under-bound made for the gate", "label": "P1 lone pair 0.090512", "reads": -0.039475, "expect": "BELOW"},
            {"hypothesis": "a fixed under-bound made for the gate", "label": "P2 tag edges only 0.128003", "reads": -0.001984, "expect": "BELOW"},
            {"hypothesis": "a fixed under-bound made for the gate", "label": "P4 0.9 h_0 = 0.116989", "reads": -0.012999, "expect": "BELOW"}]},
 {"kind": "plant", "id": "P1", "stake": "ENUM", "lands": -0.039475, "must": "BELOW"},
 {"kind": "plant", "id": "P2", "stake": "ENUM", "lands": -0.001984, "must": "BELOW"},
 {"kind": "plant", "id": "P4", "stake": "ENUM", "lands": -0.012999, "must": "BELOW"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "closed": ["none", "fail", "k2", "k1", "k3"], "enum": ["void", "below-norm", "below-enum", "above"], "loose": ["void", "violated", "held"], "reach": ["met", "unmet-buildable-end", "unmet-complete"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}},
               {"id": "NOT-READ", "when": {"closed": ["none", "fail"]}},
               {"id": "NOT-READ", "when": {"enum": ["void", "below-norm", "below-enum"]}},
               {"id": "NOT-READ", "when": {"loose": ["void", "violated"]}},
               {"id": "DSTAR-d", "when": {"reach": ["met"]}},
               {"id": "UNEVALUABLE-AT-d", "when": {"reach": ["unmet-buildable-end"]}},
               {"id": "COMPLETE-ONLY", "when": {"reach": ["unmet-complete"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "0.12998738111876146", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "0.24104390703632605", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "0.12379050334364997", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "0.12379049819284754", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "3.5769461290608074e-11", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "60971", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "3444.011107999999", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "1e-6", "source": "conformance/unify/RCA_COLLECTIVE1_CHECK.md"},
   {"value": "1e-9", "source": "conformance/unify/RCA_PAIR_RETURN1_CHECK.md"},
   {"value": "1e-12", "source": "conformance/unify/RCA_COLLECTIVE1_CHECK.md"},
   {"value": "1e-18", "source": "engine/kernel/collective.mjs"},
   {"value": "4000000", "source": "engine/kernel/pair_depth.mjs"},
   {"value": "0.090512", "source": "derived: (1 + 1/3) sqrt(215) / 216, the one-column norm of the first step for n = 1"},
   {"value": "0.128003", "source": "derived: sqrt(215) * 2 (4/3) sqrt(1/2) / 216, the tag-edge column of the first step for n = 2"},
   {"value": "0.116989", "source": "derived: 0.9 * 0.12998738"}
 ]},
 {"kind": "new_files", "paths": [
   "lean/CIRISHolon/A5OmittedBound.lean",
   "conformance/unify/a5_runs/COUNTS.md",
   "conformance/unify/a5_runs/a5_gates.mjs",
   "conformance/unify/a5_runs/labelled_norm.mjs",
   "conformance/unify/a5_runs/a5_heldout.mjs",
   "conformance/unify/a5_runs/a4a_profile.mjs"
 ]},
 {"kind": "edited_files", "paths": ["lean/CIRISHolon.lean", "lean/Audit/AxiomAudit.lean"]},
 {"kind": "committed_before_run", "paths": ["conformance/unify/a5_runs/plants/RowColHalved.lean", "conformance/unify/a5_runs/plants/RowColTwin.lean", "lean/CIRISHolon/A5OmittedBoundDraft.lean"]}
]
```

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD,
M-INEQUALITY-READ-AS-EQUALITY, M-TRUNCATION-AS-ERRORBAR, M-FLOOR-UNSTAKED, M-PLANT-OBS, M-PLANT-SECTOR,
M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS, M-CHEAPER-THAN-ITS-PRICE, M-HUGE-TIMES-TINY, M-VALIDATED-NOT-WIRED,
M-UNTESTED-GAP, M-MAX-OVER-SUCCESSES, M-WORD-NAMES-THE-WRONG-QUANTITY, M-REGIME, M-BAR-FROM-THE-READ,
M-SCREEN-SCOPE-UNSTATED, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-LOOP-BLIND, M-GAUGE-LAUNDER,
M-DEVICE-CLASS, M-STALE-INSTRUMENT, M-EXIT-DISCRIMINATOR, M-PROVENANCE-OVERREACH, M-COND-PROBE (section 12 gives each its row or its
reason)

plants: G0's `RowColHalved.lean` (with twin `RowColTwin.lean`); G-REPRO's theta doubled; G-COPY's halved pair weight;
G-NORM's removed destination orbit; G-ENUM's fixed P1 (lone pair), P2 (no pair edges), P4 (0.9 h_0), with the
candidate-formula variants reported; G-HELD's scaled bound; G-COST's layer-building evaluator at N = 20, d = 1;
G-JOINT's second run. Each acts on one term and is nonzero in the sector it is compared on (section 8 names it); each
states the outcome that fails beside it.

witness: `CIRISHolon.A5OmittedBound.row_col_norm` (the Schur step; G0, CLOSED)
witness: `CIRISHolon.A5OmittedBound.first_trial_le` (at least the enumerated h_j for a Schur candidate; G-ENUM)
witness: `CIRISHolon.A5OmittedBound.dominate` (counts on a larger majorant; G-NORM (b))
witness: `CIRISHolon.A5OmittedBound.return_bound_mono` (G-REPRO; a larger norm gives a larger bound)
witness: `CIRISHolon.A5OmittedBound.product_mono` (A4a's table: hhat in place of h only raises the product)
witness: `CIRISHolon.A5OmittedBound.nine_from_one` (the release over r; DSTAR reads the r = 2 component)
witness: `CIRISHolon.PairReturn.weighted_rows` (the six-trial bound replaced; G-COPY reproduces it)
witness: `CIRISHolon.PairReturn.return_length` (why the return is squared; section 3.1)
witness: `CIRISHolon.CollectiveResponse.single_crossing` (the omitted layer acts only through its return)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the forced kept reader, dropped and named; section 12)
witness: `CIRISHolon.RelationalEndToEnd.rank_one_no_CP` (a no-go checked against the plan; section 12)

## 19. The mend of draft 1, hole by hole

Three readers, all "fix first". Each hole and what was done; none was kept as written.

| hole (reader) | mend |
|---|---|
| G-ENUM gate vs ENUM BELOW-ENUM-ABOVE-NORM → DSTAR; Schur and six-trial unordered (1, 2, 3) | Not weakened: `first_trial_le` (new, checked) orders every Schur candidate above `h_j` at every j, so GANTT's "prove it at least h_d" is a theorem plus one read code fact. G-ENUM stays a gate; BELOW-ENUM now leads to NOT-READ in the rule and the branches. `lam_lo_j` added as a second gate inequality. |
| Plants P1, P2 not convictable for a loose candidate (1, 2) | P1, P2 and new P4 are fixed values substituted for `hhat_0` at the box where `h_0` is exact; candidate-formula variants reported, looseness not a gate failure. |
| Component formula `b m^r + tail` vs code `(b + tail) m^r` (1, 3) | Restated as `c m^r`, `c = B + tail`, citing collective_boxes.mjs:72; `nine_from_one` restated on `c` and re-checked; checked against L = 24: 5.15e-9 = 144 tail. |
| G0 plant fails on import (1, 2, 3) | Plant self-contained (imports `CIRISHolon.PairReturn`, built), twin added; checked: twin 0, plant 1 with unsolved goals at line 16. |
| G-NORM plant cannot fail its checks (1, 2, 3) | Equality check (a) against G-COPY's per-orbit sums and orbit counts; the plant breaks it. |
| K1 unevaluable past layer 1; cost bar omits pair loop; edges grow (1, 2, 3) | K1's bar from the loop structure; UNEVALUABLE-AT-d added to DSTAR; CLOSED says which candidate DSTAR uses past the buildable layer; K1's reading of GANTT:120 stated and put in not-claimed. |
| G-COST plant throws at the guard; travel edges misnamed (1, 2, 3) | Plant at N = 20, d = 1 (6.3e5 < 4e6); counted with the same counter; conviction on destinations stored; travel-edge figure dropped. |
| DSTAR rule vs branches (1) | One NOT-READ list in both: gates red, CLOSED none/fail, ENUM void/below-norm/below-enum, LOOSE void/violated. |
| CLOSED has no answer for K1 and K3 pass, K2 fails (1) | Answers K2 / K1 / K3-ONLY, each naming what DSTAR uses. |
| ENUM "valid" with no lower bound on most boxes (1) | `lam_lo_j` on every enumerable box from G-COPY's links. |
| Held-out regime and reference unstated; one delta not nine (1) | 5.2 fixes beats 1, axis N mod 3, source 0.013, theta pi/24, q −1/3, reference `sample()` with the complete-depth agreement; nine deltas and the joint printed; informative count reported. |
| Section 2 "only the first excluded step"; surprise d* = 1 impossible (1) | Every j ≤ d enters; surprises replaced (d* falling with L, K2's hhat falling in j). |
| Witnesses misattached; new_files duplicates; G-JOINT bookkeeping (1) | Witness lines remapped; new_files cleaned, edited and pre-committed files listed apart; G-JOINT labelled provenance only. |
| Three Pauli readers unnamed; their joint unbounded (2) | Named; joint bounded in prose (Euclidean, same bound) and measured by LOOSE; `nine_from_one` labelled r-joint only. |
| Reader kept/fresh misstated; inside or outside unstated (2) | Row rewritten: outside the state, inserted once at the end of one beat; the forced kept reader named as dropped and unowed. |
| Joint (omitted norm) not measured (2) | The readers' joint measured; the omitted norm stated as not measured (16). |
| Set at large boxes unstated (1, 2) | Section 2: the 20 sampled labels; the rest through the tail, taken as generated. |
| Row and column swapped (2) | K1 renamed to the Lean's convention; `hR` on the row bound. |
| G-HELD and LOOSE without power (2, 3) | Informative = base below the cap; VOID below 4; ratios and count printed; weakness stated in G-HELD and in 16. (Correction to the readers: the bases on record are 0.096 to 0.97, below the cap; the multipliers apply to the components too.) |
| trunc omitted from DSTAR (3) | `trunc_max = expm1(12 beats 1e-18)` derived from the stopping rule, in c(d). |
| LEAN from CI on a lane that does not push; run 3 (3) | Local `lake env lean` with `#print axioms` is the read of record; CI later on the lead's push; run 3 expected "2 of 3". |
| Regime row sources (3) | collective_boxes.mjs:31 cited. |
| Bins placed with the result in view (3) | Bins dropped. |
| Void floor and run-to-run underived (3) | Floor derived from CHECK.md:10-12; run-to-run left underived for the lead. |
| Layer sizes for which sample; ℓ uncapped (3) | n = 19; ℓ ≤ min(2d, n). |
| A6 dispute file; s0_2 pending (3) | Cited holon_documents_uses/again/disputed.tsv:19 and carried as a condition. |
| LOOSE ratios carried to A6 (3) | Held-out regime only (13). |
