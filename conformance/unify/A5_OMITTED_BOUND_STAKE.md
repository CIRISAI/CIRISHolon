# A5 with A4a: the omitted pair-transfer layer, bounded from counts, and the depth 1e-6 asks

DRAFT 1, written 2026-12-19 by the forward study of GANTT tasks A5 and A4a (task clock 02:00 -0600; the shell
clock read 2026-12-18 23:54 CST when this was written, and the two are not reconciled here). Not frozen. No person has
reviewed it. Nothing is run. One Lean draft is written and built here alone: `lean/CIRISHolon/A5OmittedBoundDraft.lean`,
NOT imported by the root, five theorems, zero `sorry`, axioms `propext`, `Classical.choice`, `Quot.sound` only
(`lake env lean CIRISHolon/A5OmittedBoundDraft.lean`, exit 0, 3.8 s). It changes nothing frozen and moves no GANTT row.
A5 and A4a need nothing first (GANTT.md:119-120). One stake, two parts: part A is A5 (a derivation, a Lean theorem and
a small check run), part B is A4a (a computation that uses part A's bound).

## The stake block

```
task: A5, A4a
experiment: kernel.a5.omitted_bound
status: draft 1, not frozen, unreviewed
frozen_at: at freeze
rule.LEAN.quantity: which of four things is true of the five theorems of section 3.1 (row_col_norm, dominate, product_mono, return_bound_mono, nine_from_one) with their signatures as written there: in the built library with the axiom audit passing; a checked counterexample to one; a theorem differing by one named added hypothesis in the library; none of these
rule.LEAN.answers: NOT-DECIDED | REFUTED (the theorem and its counterexample named) | PROVED-AS-STATED | PROVED-ADDED (the added hypothesis and its kind named: positivity, nonemptiness, finiteness, other)
rule.LEAN.expected: PROVED-AS-STATED
rule.LEAN.chance: missing: the research lead rules no chances on this lane
rule.CLOSED.quantity: which candidate count functions of section 3.2 (K1 streamed rows with closed-form columns, K2 rows and columns closed form in n, j, V, |Q|, K3 the excitation-rank majorant) are derived in writing AND pass gates G-ENUM, G-NORM, G-HELD and G-COST of section 8 with every plant of section 8 convicted
rule.CLOSED.answers: NONE-DERIVED (no candidate's counts written down; the instrument could not answer) | ALL-FAIL (at least one derived, each fails a named gate) | K2 (K2 passes; K1 and K3 reported beside it) | K1-ONLY | K3-ONLY
rule.CLOSED.expected: none favoured
rule.CLOSED.chance: missing: the research lead rules no chances on this lane
rule.ENUM.quantity: on every enumerable box of section 5.1 and every step j it allows, the count bound hhat_j of the candidate CLOSED admits, against (a) the enumerated h_j of pair_depth.mjs nextLayer and (b) the second instrument's certified lower bound lam_lo_j on the norm of the same orbit majorant
rule.ENUM.answers: VOID (fewer than 3 enumerable (box, j) pairs) | BELOW-NORM (some hhat_j < lam_lo_j - 1e-9: the bound is false there) | BELOW-ENUM-ABOVE-NORM (some hhat_j < h_j - 1e-9, none below lam_lo_j - 1e-9) | ABOVE-ALL (hhat_j >= h_j - 1e-9 on every pair)
rule.ENUM.expected: none favoured
rule.ENUM.chance: missing: the research lead rules no chances on this lane
rule.LOOSE.quantity: on the held-out boxes of section 5.2, for each box, depth and each of the nine components, the uncapped A5 bound b over the observed |Delta| against the complete-depth labelled walk, comparisons with |Delta| < 1e-8 marked VOID; reported as the maximum and median ratio over non-void comparisons
rule.LOOSE.answers: VOID (fewer than 2 held-out boxes pass the preflight, or every comparison is VOID) | VIOLATED (b < |Delta| on some non-void comparison, named) | HELD-TIGHT (held, max ratio <= 1e2) | HELD-MID (held, max ratio in (1e2, 1e6]) | HELD-LOOSE (held, max ratio > 1e6)
rule.LOOSE.expected: none favoured
rule.LOOSE.chance: missing: the research lead rules no chances on this lane
rule.DSTAR.quantity: for each L in {12, 18, 24} at N = L^3/72 (24, 81, 192), one beat, causal side 12 (S = 6, V = 216), at most 20 sampled labels plus the binomial tail: the smallest depth d with every one of the nine component bounds (truncation from part A's hhat where no enumerated h_j exists, plus the population tail) <= 1e-6; and the four layer sizes (orbits, amplitudes, travel edges, stored edges) at that d, exact where buildable, upper counts marked as such otherwise
rule.DSTAR.answers (per L): NOT-READ (CLOSED is NONE-DERIVED or ALL-FAIL, or ENUM is BELOW-NORM, or LOOSE is VIOLATED: no bound past depth 1 is admitted, only the depth-1 row is printed) | COMPLETE-ONLY (no d below the complete depth 19 meets 1e-6) | DSTAR-d (the integer d < 19 named, with its sizes and whether layer d fits the 1 GiB arena)
rule.DSTAR.expected: none favoured
rule.DSTAR.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 this Mac, Node, 4 workers, boxes in the order of section 5; run 2 this Mac, 1 worker, boxes and orbits in reverse order, sums accumulated in reverse; run 3 the same commit on a second machine (the old box on its return, or a CI runner), 4 workers. LEAN is read from CI's Lean job (run of record) and a local lake env lean of the file (runs 1 and 2). A run not made is named and the rules are read from the runs made, marked "n of 3"
rerun: from lean/: export PATH=/Users/macmini/.elan/bin:$PATH; lake env lean CIRISHolon/A5OmittedBound.lean; lake env lean ../conformance/unify/a5_runs/plants/RowColHalved.lean (must exit nonzero); from the repository root: node conformance/unify/a5_runs/a5_gates.mjs; node conformance/unify/a5_runs/labelled_norm.mjs; node conformance/unify/a5_runs/a5_heldout.mjs; node conformance/unify/a5_runs/a4a_profile.mjs
cost: every run under one hour by estimate, none timed (section 10); no run returns to the research lead on cost unless the held-out preflight predicts more than one hour, in which case that box is dropped by the rule of section 5.2 and named
```

## 0. What is on record, read first

Each item exists where named; each is taken as generated, not re-checked (section 14 lists them for the strengthening
pass). The soundness table `study/forward/kernel.a5.omitted_bound/SOUNDNESS.tsv` (commit 9cbdd2f3) checked that each
exists, its digests and its disputes.

- **The bound as it stands** (`RCA_PAIR_RETURN1_RESULTS.md:45-84`, store `conformance.unify.rca_pair_return1.s2`). For
  the step from layer j to j+1, `h_j` is the smallest of six positive-vector upper bounds
  `sqrt(max_i (Mᵀ M w)_i / w_i)` (:58) on the normalized orbit majorant `M`. The omitted return is at most
  `min(2, (2T)^(2d+2) (h_0 ... h_d)^2 / (2d+2)!)` (:73), `T = 6 beats |theta|` (:68), and derivative order r takes
  `(12 beats)^r` (:76). The Duhamel step and the mapping of the kernel to these hypotheses are prose (:81-84).
- **Why A5 is needed** (`engine/kernel/pair_depth.mjs:22-70, 113`). `nextLayer` enumerates every orbit of layer j+1
  (`dest`, `next.push`, :36) and stores the links before taking `h_j` (:58-68). The guard at :113 throws when
  `front.length * V * (1+2d)^2 > 4e6`. With 60,971 orbits in layer 2 at n = 19, S = 6 (pair_return.out:26), that is
  `3.29e8`: `h_2` cannot be computed at the large boxes, so the enumerated layer-by-layer bound stops at depth 1
  there. A4a therefore needs A5 past depth 1.
- **The depth-1 row** (pair_return.out:19-21; store `rca_pair_return1.s3_3`, `papers.iv.s4_5`, the same number told
  twice, counted once). The second-derivative components are 0.110938, 0.121210, 0.123791 at L = 12, 18, 24; the
  first-derivative ones are 1/12 of those and the response ones 1/144. All nine come from one base number times
  `(12 beats)^r`. Population tails 1.05e-15, 9.72e-12, 3.58e-11.
- **Enumerated norms** (pair_return.out:17): at N = 3, L = 12, `h_0 = 0.12998738` and `h_1 = 0.24104391`.
- **Held-out errors on record** (pair_return.out:4-14): N = 3 L = 6, N = 4, 5, 6 L = 4, at depths 1 and 2, with the
  present `maxBound` 13.9 to 139 (vacuous, above the cap 2 because of the derivative multipliers). At N = 3, depth 2
  (complete) the observed delta 1.14e-13 is roundoff and exceeds the bound 1.0e-14 (:5).
- **The release rule** (`RCA_COLLECTIVE1_CHECK.md:20-21`, store `rca_collective1_check.s0_2`): a response is released
  only if every component's truncation bound is at most `1e-6`, otherwise NOT-READ. Paper IV's rule
  (`papers/IV.md:39`, store `papers.iv.s4_6`): bound the omitted amplitudes coherently before accepting a truncated
  answer.
- **The precedent for a stateless bound with no layer built** (`RCA_COLLECTIVE1_RESULTS.md:120-137`, store
  `rca_collective1.s3_4`, `rca_collective1.s2`): the excitation-rank majorant `F_j` from closed-form `A_j`, `B_j`,
  2.619e-6 at rank seven and 3.322e-7 at rank eight at L = 24. A different expansion; its report's kernel digest
  6b0f0280 is an earlier build (SOUNDNESS.tsv: changed), which does not touch host-side count arithmetic but is
  carried as a condition in section 15.
- **The Lean that exists** (`lean/CIRISHolon/PairReturn.lean`): `return_length` (:9, a returning path of n steps reaches
  depth at most n/2) and `weighted_rows` (:27, positive-vector row sums bound the quadratic form). `CollectiveResponse
  .single_crossing` (:60): one off-diagonal insertion between retained states vanishes. Built here 2026-12-19, standard
  axioms only. CLAIMS.tsv:43 marks them "bound ingredients only".

**What no proof says.** No theorem in `lean/CIRISHolon` bounds `h_j` without the matrix `M`, states the Duhamel
inequality, or states that the labelled count majorant dominates the kernel's transfer norm. Searched: `lean/CIRISHolon`
at 9cbdd2f3, the two harvested CIRISStudy stores for CIRISHolon, `study/forward`. That is a statement about those trees
(M-SCREEN-SCOPE-UNSTATED), not about the literature.

## 1. The question

A5: bound the omitted pair-transfer layers' return and both source derivatives at a cost that does not grow with the
omitted layer, from closed-form or streamed counts and never by building layer `d+1`; show it at least the enumerated
`h_d` wherever that is enumerable; convict a planted under-bound; report its looseness on held-out boxes.
A4a: without a state, at L = 12, 18, 24, density 1/72, one beat, compute the bound layer by layer, the smallest `d*`
that brings all nine components within `1e-6`, and the layer sizes at `d*`.

## 2. The thing studied, and its edges

**Part A studies one real number per step, `hhat_j`, and one inequality.** `hhat_j` is an upper bound on the operator
norm of the normalized orbit majorant `M_j` of the step from layer j to layer j+1, computed from counts that do not
need the list of layer j+1. The inequality is `‖M_j x‖² ≤ hhat_j² ‖x‖²` for all x. Its edges:

- It is a bound on the MAJORANT `M_j` (nonnegative entries `F(p→y) sqrt(m(p)/m(y)) / V`, pair_depth.mjs:54), not on the
  kernel's signed transfer block. That the majorant dominates the kernel's block is the prose argument of
  RESULTS.md:47-56, taken as generated; part A does not re-derive it and no rule tests it.
- Fed into the Duhamel product it bounds the omitted return. That product is prose (RESULTS.md:66-73), taken as
  generated. Part A proves only that the product is monotone in each norm (`return_bound_mono`), so a valid
  `hhat_j ≥ ‖M_j‖` gives a bound at least the recorded one where both exist, and no smaller than what the recorded
  argument licenses.
- Only the first excluded step matters for depth d: the cut branch reaches d and the full return branch reaches d+1
  (RESULTS.md:69-72). So part A needs `hhat_d`, and for A4a's layer-by-layer table, `hhat_j` for every j the
  enumeration cannot reach. Layers beyond d+1 do not enter.
- **One pair and the set.** The step's majorant sums, over ALL unordered label pairs of the n spectators and the tag,
  two kinds of edge: tag edges (a spectator takes a kick, the tag absorbs it, weight `(1+|Q|)/V` per labelled edge) and
  spectator-pair edges (`|Q|/V`), pair_depth.mjs:40-52. For ONE pair alone (the tag and one spectator, n = 1) the
  first step is a single row of `V−1` entries `(1+|Q|)/V`, norm `(1+|Q|) sqrt(V−1)/V` = 0.090512 at V = 216 (my
  arithmetic, unreviewed). For the set (n spectators) the norm grows with n: 0.129987 at n = 2, V = 216, which is the
  enumerated `h_0` of pair_return.out:17. A bound for one pair multiplied or copied to the set is not a bound for the
  set; plant P1 is that error and is convicted on paper (section 8).
- **Without a state.** Every bound here starts from the homogeneous labelled product with no nonzero momenta (depth 0),
  the uniform tagged source (RESULTS.md:21-27; `RCA_COLLECTIVE1_RESULTS.md:108`). A11's stationary state is not
  covered; A6 re-reads the bound on it.
- **The reader.** The tagged Pauli insertion, joining the forward and return branches over the total contact angle
  `2T` of one beat. Section 12 says where it enters.

**Part B studies nine numbers per (L, d)**: the nine component bounds of the profile of pair_return.out:19-21, with
`hhat_j` in place of the enumerated `h_j` for every j where the guard at pair_depth.mjs:113 stops enumeration, and the
population tail added. "Layer size" names four counts, each printed (`size`, pair_depth.mjs:82-96): orbits (momentum
multisets), amplitudes (`dim`), travel edges, stored edges. Where layer d cannot be built, each is replaced by an upper
count (multisets of `ℓ ∈ [d, 2d]` nonzero momenta from `V−1` values, with the spin blocks of :85-90) and marked
"upper count".

## 3. The intended statement

### 3.1 The theorems (written and built here, draft; `lean/CIRISHolon/A5OmittedBoundDraft.lean`)

The run renames the file `A5OmittedBound.lean`, adds one import line to `lean/CIRISHolon.lean` and the five names to
`lean/Audit/AxiomAudit.lean`. No other file is edited.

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

theorem nine_from_one (b tail m ε : ℝ) (hb : 0 ≤ b) (hm : 1 ≤ m) :
    (b + tail ≤ ε ∧ b*m + tail ≤ ε ∧ b*m^2 + tail ≤ ε) ↔ b*m^2 + tail ≤ ε
```

`row_col_norm` is the Schur test. Its hypotheses are upper bounds on SUMS: a row sum (all edges out of one destination
orbit's sources, here written with `M k i` as destination k, source i) and a column sum. So any upper bound on those sums
from counts is admitted, and nothing needs layer j+1 stored. With `R̂_j`, `Ĉ_j` such bounds, `hhat_j = sqrt(R̂_j Ĉ_j)`.
It is a different route from `weighted_rows` (which needs the Gram matrix `Mᵀ M`, hence layer j+1 built); both are
quadratic-form bounds without eigenvector convergence. `dominate` lets the counts be taken on an entrywise larger
majorant (for example, counting destinations in layers ≤ j as if new, which only adds nonnegative entries).

The relation to the existing Lean: `return_length` and `single_crossing` are why the return carries the squared product
(RESULTS.md:64-72); `weighted_rows` is the six-trial bound A5 replaces. A5 does not test them again (M-SPINE-UNREAD).

### 3.2 Candidates where a choice is open: the count functions

Write the orbit majorant entry as `M[y,p] = F(p→y) sqrt(m(p)/m(y)) / V`, with `F` the summed labelled edge weight
(pair_depth.mjs:44, 51, 54). Labelled reversibility gives `F(p→y) m(p) = F(y→p) m(y)` (checked here on the tag edge by
pencil: replacing `a` by `k` has `m(y)/m(p) = n_a(p)/n_k(y)`; unreviewed), so `M[y,p] = sqrt(F(p→y) F(y→p)) / V`.

- **K1, streamed rows, closed-form columns.** `R̂_j`: for each orbit p of layer j (already built for the retained
  computation), stream its outgoing edges as `nextLayer` does, compute `m(y)` from y on the fly (`orbit`, :13), sum,
  keep the maximum; store nothing about y. `Ĉ_j`: a closed-form maximum, over destination shapes, of the number of
  depth-reducing reverse moves times the largest entry. Cost: proportional to layer j's orbits times `V` times the
  number of distinct momenta in p, the retained side only.
- **K2, all closed form.** `R̂_j(n, j, V, |Q|)` and `Ĉ_j(n, j, V, |Q|)` from worst-case multiplicities alone. At j = 0
  the Schur bound is `(1+|Q|) sqrt(n/V)` from the tag edges plus the pair-edge term, which is the order of the
  enumerated `h_0` (pencil, unreviewed). Cost: constant in j.
- **K3, the excitation-rank route.** Transfer depth is at most excitation rank (RESULTS.md:33-36), so the weight past
  depth d is at most the weight past rank d+1, and `F_{d+1}` of `collective.mjs:181-209` is a closed-form majorant.
  Its crossing norm at the depth cut needs its own count. Looser than K1 and K2; reported beside them.

Which of these is derived first is open; the stake freezes the gates every candidate must pass, not the formula. The
formula of the admitted candidate is written into `conformance/unify/a5_runs/COUNTS.md` and committed BEFORE gate
G-ENUM is run, with its derivation; a formula changed after a gate has been seen is an amendment, committed alone,
saying what was seen.

### 3.3 Outcomes written beforehand (for rule LEAN)

- PROVED-AS-STATED: the five theorems check in CI's Lean job with the axiom audit (already built locally in draft).
- PROVED-ADDED: one theorem needs one more hypothesis; its kind named (positivity, nonemptiness, finiteness).
- REFUTED: a counterexample would be a finite nonnegative matrix and vector with `‖Mx‖² > R C ‖x‖²` under the row and
  column hypotheses (none is possible by the Cauchy–Schwarz proof in the file, which is why PROVED-AS-STATED is
  expected), or reals violating `nine_from_one`.
- NOT-DECIDED: CI's job does not run or does not finish.

## 4. What the theorems must NOT assume

1. That layer j+1 is enumerated: no hypothesis of `row_col_norm` names `Mᵀ M`, a list of destinations or a power
   iteration. Its hypotheses are sums bounded by numbers.
2. That the bound holds: the conclusion `‖Mx‖² ≤ R C ‖x‖²` appears in no hypothesis; `nonneg`, `hR`, `rows`, `cols` are
   the only ones. `hR : 0 ≤ R` is needed (with no destination and `R < 0 < C` the conclusion fails); it is a hypothesis
   the run CONSTRUCTS by computing `R̂_j ≥ 0` from nonnegative counts.
3. Symmetry of `M`, a positive eigenvector, or convergence of anything.
4. In `return_bound_mono`, nothing about `T` (the even exponent makes `(2T)^(2d+2) ≥ 0` for every real T).
5. In `nine_from_one`, that the nine components are independent: it assumes they share one base `b`, which is what
   pair_return.out:19-21 shows; a component with its own bound is outside it and would be stated separately.

The hypotheses the run CONSTRUCTS: nonnegativity of the counted entries, `R̂_j ≥ 0`, the row and column sums of the
counted majorant below `R̂_j`, `Ĉ_j` (checked by the second instrument on the enumerable boxes, section 9), and
`hhat_j ≥ 0`. It constructs none of the Duhamel hypotheses on the kernel; those stay prose.

## 5. Boxes

### 5.1 Enumerable boxes (for G-ENUM)

Every (n, S, j) with `n = N − 1`, N ∈ {2, ..., 7}, side `2S` ∈ {4, 6, 8, 12}, and j such that the guard
`front.length · V · (1+2j)² ≤ 4e6` (pair_depth.mjs:113) admits `nextLayer`. Seen among these: N = 3, L = 12, j = 0, 1
(pair_return.out:17). Every one is used; none is chosen by hand.

### 5.2 Held-out boxes (for G-HELD and LOOSE)

Every (N, L) with N ∈ {3, ..., 7}, L ∈ {4, 6, 8} whose complete-depth labelled calculation passes `pairBasis`'s
preflight (dim ≤ 200000, edges ≤ 2e6, pair_depth.mjs:110) and that is NOT in pair_return.out:1-14 (seen: N = 1, 2, 3
at L = 6; N = 4, 5, 6 at L = 4). Depths 1 to N − 2 (complete depth N − 1 has zero omitted part and is not a test,
M-PLANT-SECTOR). A box whose preflight estimate exceeds one hour is dropped and named. The observed `|Delta|` per
component is the truncated walk against the complete one on the digest-pinned kernel
`kernel_collective_simd.wasm` 5c09dbb3… (RESULTS.md:22, the same bytes in the tree today).

## 6. Part B (A4a): what is computed

For each L ∈ {12, 18, 24} (N = 24, 81, 192), the profile of pair_return.out:19-21 (side 12, S = 6, V = 216, Q = −1/3,
theta = pi/24, one beat, up to 20 sampled labels, binomial tail), for d = 1, 2, ... up to the first d meeting 1e-6 or
d = 19:

- each `h_j` used, with its source printed beside it: `enum` (pair_depth.mjs, where the guard admits) or `A5-K*`
  (the admitted candidate), never mixed silently (M-VALIDATED-NOT-WIRED);
- the base truncation `returnBound`, formed in the log domain: `log b = (2d+2) log 2T + 2 Σ log h_j − log (2d+2)!`
  (M-HUGE-TIMES-TINY);
- the nine components `b · (12 beats)^r`, r = 0, 1, 2, three each, plus the population tail;
- `d*` and the four sizes at `d*`.

The depth-1 row must reproduce pair_return.out:19-21 to 1e-9 where it uses the enumerated `h_0`, `h_1` (gate G-REPRO).
The pair-transfer bound and the excitation-rank bound (1.109, 1.236, 1.268 at rank one, collective.out:30-32) are
different expansions and are never put in one column.

## 7. The bars, each derived or listed as underived

| bar | value | derivation |
|---|---|---|
| release, per component | `1e-6` | `RCA_COLLECTIVE1_CHECK.md:21`; `RCA_PAIR_RETURN1_CHECK.md:24` |
| arithmetic comparison | `1e-9` absolute | `RCA_PAIR_RETURN1_CHECK.md:16`; `RCA_COLLECTIVE1_CHECK.md:12` |
| floor below which a `b ≥ |Delta|` comparison is VOID | `1e-8` | `1e-9` of CHECK.md:16 times 10; the factor 10 is underived, for the research lead |
| contact angle, multiplier | `T = 6 beats |theta|`, `(12 beats)^r` | `RCA_PAIR_RETURN1_RESULTS.md:68, 76` |
| regime | theta = pi/24, Q = −1/3, density 1/72, one beat, side 12 | `GANTT.md:119`; pair_return.out:19-21; RESULTS.md:21-27 |
| looseness bins 1e2, 1e6 | | underived, for the research lead; reported, never gated |
| run-to-run agreement of bounds | `1e-12` relative | underived, for the research lead |
| cost bar for G-COST | work count of `hhat_d` independent of d (K2), or at most layer d's orbits times V times (2d+1) (K1) | GANTT.md:120 ("does not grow with the omitted layer") |

No bar is taken from a number already seen. What HAS been seen that bears on each answer is in section 11.

## 8. Gates, each with its planted fault

Gates are on the instrument; the rules read the outcome. A red gate means no staked read under it is taken.

- **G0** Lean: CI's job builds `A5OmittedBound.lean` with the five names in the axiom audit, exit 0, axioms exactly
  the 3 standard ones. Plant: `conformance/unify/a5_runs/plants/RowColHalved.lean`, `row_col_norm` with conclusion `R * C / 2` in place of
  `R * C`; G0 fails if it checks (exit 0). It is nonzero in the one term changed: at `M = 1` (1 by 1), `x = 1`,
  `R = C = 1` the halved claim reads `1 ≤ 1/2`.
  witness: `CIRISHolon.A5OmittedBound.row_col_norm`
- **G-REPRO** The A4a profile with enumerated `h_0`, `h_1` reproduces pair_return.out:19-21, all 27 numbers, to 1e-9
  absolute. Plant: `T` taken as `6 beats theta` with theta = pi/12; fails if the plant reproduces within 1e-9 (the
  plant changes the base by `2^4 = 16`).
  witness: `CIRISHolon.A5OmittedBound.return_bound_mono`
- **G-ENUM** On every (box, j) of section 5.1: `hhat_j ≥ h_j − 1e-9`. Planted under-bounds that must be convicted,
  each shown on paper to fall below an enumerated value before any run:
  - **P1, the lone pair** (M-LONE-READ-FOR-A-JOINT): `hhat_j` computed for n = 1 (the tag and one spectator) and used
    for the set. At N = 3, L = 12, j = 0 it is 0.090512 against `h_0 = 0.129987`; convicted if G-ENUM reports
    `0.0905 ≥ 0.1300 − 1e-9`, i.e. the gate fails as an instrument if P1 passes.
  - **P2, the set without its pair edges**: spectator-pair edges dropped (tag edges only). At N = 3, L = 12, j = 0 the
    exact single-row norm is 0.128003 against 0.129987; the gate fails if P2 passes.
  - **P3, the halved bound**: `hhat_j / 2`; convicted wherever `hhat_j < 2 h_j`, which holds at j = 0 for any
    candidate that meets the gate within a factor 2 of the single-row norm; if P3 passes everywhere, that is reported
    as looseness above 2 at every enumerable pair, not as a gate failure.
  witness: `CIRISHolon.A5OmittedBound.dominate`
- **G-NORM** (second instrument, section 9): on N ≤ 4, L ∈ {4, 6}, the counted row and column sums of the candidate
  are at least the brute-force labelled sums, every orbit, to 1e-9; and `lam_lo_j ≤ h_j + 1e-9` (the six-trial bound
  is an upper bound). Plant: the second instrument run with one destination orbit removed from its sums; the gate fails
  if it still agrees with `pair_depth.mjs` to 1e-9 at N = 3, L = 6, j = 1 (39 orbits in layer 1, 338 in layer 2,
  pair_return.out:3, so a removed orbit is nonzero in the sector compared).
  witness: `CIRISHolon.PairReturn.weighted_rows`
- **G-HELD** On every held-out box, depth and component with `|Delta| ≥ 1e-8`: `b ≥ |Delta| − 1e-9`. Plant: the bound
  scaled by `|Delta_min| / (2 b_max)` on the first held-out box (a bound forced below the smallest non-void observed
  error); the gate fails if it passes. Nonzero in the sector compared because only non-void comparisons are read.
  witness: `CIRISHolon.PairReturn.return_length`
- **G-COST** The evaluator asserts its work count (count terms evaluated) for `hhat_d` at d = 1, ..., 8, and asserts it
  never calls `nextLayer` on layer d. For K2 the count is equal at every d (EXACT); for K1 at most the cost bar of
  section 7 (`orbits_d · 216 · (2d+1)`). Plant: an evaluator that calls `nextLayer` for `hhat_d`; the gate fails if the
  plant's work count passes the bar at d = 2 for N = 20, L = 12 (where layer 2 has 260,045,312 travel edges,
  pair_return.out:26). This is the cost model of the bound, checked (M-CHEAPER-THAN-ITS-PRICE).
  witness: `CIRISHolon.A5OmittedBound.product_mono`
- **G-JOINT** Each held-out run reports all nine components from ONE run of the kernel on one state (EXACT: one
  process, one start, one beat). Plant: components 7-9 taken from a second run with the order of the two branches
  swapped; the gate fails if the joint record does not flag two run identifiers.
  witness: `CIRISHolon.A5OmittedBound.nine_from_one`

## 9. The second instrument, made separately

`conformance/unify/a5_runs/labelled_norm.mjs`, written without reading `pair_depth.mjs`'s loops (from RESULTS.md's
words only): enumerate every labelled momentum assignment of n ≤ 3 spectators on `V = S³`, S ∈ {2, 3}
(at most `27³ = 19,683` assignments), assign depth by breadth-first search on labelled moves, build the labelled
nonnegative majorant of the step j → j+1, restrict it to symmetric vectors by summing over each orbit with the
`sqrt(m)` normalization, and compute (a) every row and column sum, (b) a certified lower bound `lam_lo_j` on the norm
as the Rayleigh quotient of a power-iterated vector, (c) the Collatz upper bound. It is a different enumeration (labelled,
not multiset) and a different norm route. Its plant is G-NORM's.

## 10. Runs, surprises, cost

Three runs (block above). The computation is deterministic; what is varied is worker count, order of boxes and orbits,
and machine. Bounds from the three runs must agree to the underived `1e-12` relative; a disagreement is reported with
both values and the rules are read from run 1.

**A surprise large enough to run again:** any BELOW-NORM in ENUM (a count bound below a certified lower bound on a
norm it claims to bound: either the counts or the second instrument is wrong); any VIOLATED in LOOSE (an observed
truncation error above a bound the prose derivation says holds: the Duhamel argument or the majorant domination
would be wrong, which reaches back to every recorded NOT-READ); a `d*` of 1 at any L (the depth-1 row on record says
NOT-READ, so `d* = 1` would contradict G-REPRO).

**Cost on this Mac** (estimates, not timed): G0 under 1 minute (the draft built in 3.8 s; CI's job is capped at 60
minutes, `.github/workflows/verify.yml:75`); G-REPRO under 10 s (the three large boxes took 3.444 s on 4 workers,
pair_return.out:22); G-ENUM seconds to minutes (bounded by the 4e6 guard); the second instrument under 1 minute
(19,683 assignments); held-out runs: each preflight-admitted box at most dim 200000, minutes each; A4a profile
seconds per depth with K2. No run is expected over one hour.

## 11. Seen when this was written (every comparison sealed `after` for these)

`h_0 = 0.129987`, `h_1 = 0.241044` at N = 3, L = 12; the depth-1 row 0.110938, 0.121210, 0.123791 and its 1/12, 1/144
fractions; the held-out deltas and maxBounds at N = 3 L = 6 and N = 4, 5, 6 L = 4 (pair_return.out:4-14), whose
looseness is 5.6e4 to 5.3e6 (SOUNDNESS.tsv recompute); the layer sizes at N = 3, 4, 5, 20, L = 12 (:23-26); the
rank-7 and rank-8 excitation bounds. My pencil values: the lone-pair norm 0.090512 and the tag-only norm 0.128003 at
V = 216 (node arithmetic in scratch, unreviewed), used only to show P1 and P2 convictable. No count function has been
evaluated on any box.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | One thing studied alone cannot yield what only a set holds; show one alone can hold the quantity, or stake the set. | Bounding one pair's transfer (tag and one spectator) and copying it to the n-spectator set; it misses the spectator-pair edges, re-scattering and connected triples (RESULTS.md:39-42). | The SET is staked: the majorant sums every unordered label pair and both edge kinds (section 2). What one pair alone holds is stated with its number (0.0905 at n = 1); that it does not hold the set's norm is shown by the enumerated 0.1300 at n = 2. Plants P1 (lone pair) and P2 (set without pair edges) in G-ENUM must be convicted. The no-gos of `RelationalEndToEnd.lean` (`frame_boundary_schedule_one_class` :125, `stationary_mixing_requires_distinct_reductions` :144, `heavyDoublet_comm_det` :158, `rank_one_no_CP` :179) are about mixing and CP on the external one-body idealization; this plan searches no one-body or external-schedule space (it bounds a many-body generator's orbit majorant), so none refuses it. |
| M-READER-LEFT-OUT | Name the reader, kept or fresh, across what, and what is dropped with its record. | Stating a bound on "the response" as if the observable were outside the propagation, or reading it on a fresh reader each frame. | The reader is NAMED: the tagged Pauli insertion, one reader kept across the one beat, joining the forward and return branches over `2T` (RESULTS.md:66-68). In the statement it enters in exactly three places: `T` (the contact angle of the beat), the operator norm 1 of the insertion (which lets the omitted vector's norm bound every component), and the multiplier `(12 beats)^r` of the uniform tagged source derivatives. The Lean theorems are about the majorant and the product and do not contain it; the prose Duhamel step does (taken as generated). Dropped with their record: the charged insertion and the transverse derivatives (`papers/IV.md:41`; A7a, A7b), and A11's state (A6). `ReadStack.kept_three_thirds` against `fresh_three_thirds`: the kept/fresh distinction concerns a reader across three frames; A5's reader is kept over the single beat of the run and no fresh-reader variant is bounded or claimed. |
| M-JOINT-NOT-MEASURED | Readers agreeing one at a time do not answer what they hold together. | Reporting nine component "reads" as nine findings when they are one base number times 1, 12, 144; and taking held-out components from different runs. | The joint object is the omitted vector's norm: one inequality on one state bounds all nine components together, and `nine_from_one` (proved) says the joint release is decided by the `r = 2` component. The theorem speaks of the shared base, not of independent components. G-JOINT requires the nine observed components of each held-out box from one run. Three reads with the reader's order changed are NOT taken: no rule measures the nine jointly against a reordered reader; said in section 16. |
| M-SPINE-UNREAD | Read the spine first; do not test what it proves. | Re-testing `return_length` or `weighted_rows`. | Section 0 and 3.1: they are cited, not tested; `row_col_norm` is a new step beside `weighted_rows`. |
| M-INEQUALITY-READ-AS-EQUALITY | Prose claiming more than the named theorem. | Saying the bound is "proved" when Lean proves the Schur test and monotonicity only. | Section 2 and 4: the Duhamel step and majorant domination are prose, taken as generated, named as such; rule LEAN covers the five theorems only. |
| M-TRUNCATION-AS-ERRORBAR | A self-consistency measure is not a distance; never use observed depletion as the bound. | Calling the bound a truncation error, or its looseness its accuracy. | The bound is a norm bound; LOOSE reports bound over observed against an independent complete-depth referee, never the reverse. |
| M-FLOOR-UNSTAKED | Every compared quantity has its floor. | `b ≥ |Delta|` firing on roundoff (1.14e-13 > 1.0e-14 at complete depth, pair_return.out:5). | `1e-8` floor (section 7); complete depth excluded (5.2). |
| M-PLANT-OBS, M-PLANT-SECTOR | A plant is made for this instrument and is nonzero in the sector it acts on. | A plant at complete depth (omitted part zero), or an under-bound convictable only where nothing is enumerable. | P1 and P2 are shown on paper below an enumerated value at N = 3, L = 12, j = 0; held-out depths exclude N − 1; each plant names its nonzero term (section 8). |
| M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS | A control states its failing outcome; a verifier states its work count. | Gates whose plants cannot fail; a bound evaluator that does no work. | Each gate states the outcome that fails; G-COST asserts the work count. |
| M-CHEAPER-THAN-ITS-PRICE | Check the cost model. | Claiming "cost does not grow" with a hidden layer build. | G-COST and its plant. |
| M-HUGE-TIMES-TINY | Form huge-times-tiny products in the log domain. | `(2T)^(2d+2) / (2d+2)!` and orbit weights `sqrt(m(p)/m(y))` with `m` up to 1e17. | Section 6: log domain; `m` ratios formed as products of small ratios (`orbit`, :13-19). |
| M-VALIDATED-NOT-WIRED | A component gated alone is not wired. | collective.mjs:322 wires `returnBound` to built-layer norms; A4a could print a bound without saying which `h` it used. | Section 6: the source of every `h_j` printed beside it. |
| M-UNTESTED-GAP, M-MAX-OVER-SUCCESSES | Agreement on small boxes does not cover the large ones. | Reading G-ENUM's small-box agreement as validity at n = 19. | Validity at n = 19 rests on `row_col_norm` plus the counts' derivation, not on interpolation; `d*` is the first depth meeting 1e-6, not a maximum over passing boxes. |
| M-WORD-NAMES-THE-WRONG-QUANTITY | A noun names the right quantity. | "Layer size" left ambiguous. | Four counts named and printed; upper counts marked. |
| M-REGIME | Every constant carries its regime. | Quoting `d*` without theta, Q, density, beats, side. | Section 7's regime row is printed with every number. |
| M-BAR-FROM-THE-READ | A bar never comes from the read it grades. | Bins taken from the seen 5.6e4 to 5.3e6 looseness. | Bins underived and never gated; seen values sealed `after` (section 11). |
| M-SCREEN-SCOPE-UNSTATED | "Not on the record" is a statement about the trees searched. | Saying no layer-free pair bound exists. | Section 0 names the trees searched. |

Considered and judged not to apply, each with its reason: M-BARE-CHARGE (the charged insertion is named only as
dropped; nothing charged is built); M-HOMOG, M-VOLUME-SCALE (no field is read across space and no extrapolation in
size is made; L enters through the population only, side fixed at 12); M-PARITY-PROTECT, M-LOOP-BLIND,
M-GAUGE-LAUNDER (no parity, holonomy or conjugacy is read); M-DEVICE-CLASS (host arithmetic; the GPU port does not
cover this kernel, `engine/kernel/WGSL_RESULTS.md:4`); M-STALE-INSTRUMENT (kernel digest 5c09dbb3… pinned and identical
today; Lean toolchain pinned by `lean/lean-toolchain`); M-EXIT-DISCRIMINATOR (the power iteration of the second
instrument has a fixed count and its Rayleigh value is a lower bound at any count); M-PROVENANCE-OVERREACH (digests are
quoted, not claimed as more).

## 13. Which later task takes which outcome

- **A4** (contraction to `d*`): takes DSTAR-d for each L, the four sizes at `d*` and whether they fit the 1 GiB arena;
  takes `hhat_j` of the admitted candidate as its release bound, component by component, printed with its source. If
  DSTAR is NOT-READ, A4 has no admitted depth past 1 and stays at the depth-1 NOT-READ on record. If COMPLETE-ONLY, A4's
  enumerating contraction cannot reach release at L = 12, 18, 24 (layer 2 already exceeds the arena at n = 19,
  pair_return.out:26), which is the steelman's "would hurt" outcome for `steelman.l56.larger_against_smaller`.
- **A6**: takes the admitted bound as its truncation term and re-reads it on A11's state; LOOSE's ratios tell A6 how
  much slack the certificate carries.
- **A7a, A7b**: take only the structure (`row_col_norm`, `return_bound_mono`); their charged and transverse reductions
  need their own counts.
- **LEAN PROVED-AS-STATED**: the file enters the root; DISC-13's "bound ingredients" gains the Schur step.
- **CLOSED NONE-DERIVED or ALL-FAIL**: A4a prints only the depth-1 row; A5 is re-staked with the failing gate named.

## 14. Taken as generated, for the strengthening pass

`rca_pair_return1.s2` (the Duhamel bound and majorant domination, prose); `rca_pair_return1.s3_3` and `papers.iv.s4_5`
(one number, counted once; the L = 24 value quoted 0.12380 rounds 0.12379 in the kept file); `rca_pair_return1.s3_4`,
`s3_2`, `s3`, `s4_2`; `rca_collective1.s3_4`, `s2`, `s3`; `rca_collective1_check.s0_2`; `papers.iv.s4_6`;
`rca_cluster.s0_5`, `s3_5`; `RCA_PAIR_RETURN1_CHECK.md` (no harvested records); `steelman.l56.larger_against_smaller`
(amber, nothing carries it); `PairReturn.lean` and `CollectiveResponse.lean` (built here, standard axioms; ingredients
only). Each is used above as it stood when generated, not re-checked.

## 15. Not stood on

- not stood on: the kernel digest 6b0f0280 of `RCA_COLLECTIVE1_RESULTS.md:19`, changed (rebuilt since). Only K3 uses
  that report's closed form, which is host arithmetic; K3's numbers are recomputed from `collective.mjs` at this commit,
  not quoted.
- not stood on: the B15 tie of `rca_pair_return1.s3_3`, disputed (CIRISStudy harness/runs/holon_uses/again/settle/disputed.tsv, line 4). This stake uses
  the depth-1 numbers, not the tie.
- not stood on: the A6 tie of `rca_collective1_check.s0_2`, disputed; this stake uses the release rule's words only.

## 16. Not claimed

- That the Duhamel inequality or the majorant's domination of the kernel's block is proved: both are prose.
- That any `hhat_j` is valid beyond the hypotheses of `row_col_norm` constructed by the run.
- That the bound covers A11's stationary state, the charged insertion or the transverse derivatives.
- That the nine components were measured jointly against a reordered reader: nobody has measured that.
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
 {"kind": "stake", "id": "ENUM", "quantity": "hhat_0 - h_0 at N = 3, L = 12, j = 0 (the box where the step is one row and h_0 is its exact norm)",
  "margin": 1e-10, "margin_reason": "the gate tolerance is 1e-9 absolute (RCA_PAIR_RETURN1_CHECK.md:16); a valid bound reads at least 0, a tenth of the tolerance from the edge",
  "regions": [{"name": "BELOW", "hi": -1e-9}, {"name": "ABOVE", "lo": -1e-9}],
  "separates": [["a valid bound on the set", "a bound on one pair or on the set without its pair edges"]],
  "table": [{"hypothesis": "a valid bound on the set", "label": "any hhat_0 >= the exact single-row norm 0.129987", "reads": [0, 10], "expect": "ABOVE"},
            {"hypothesis": "a bound on one pair or on the set without its pair edges", "label": "P1 lone pair 0.090512", "reads": -0.039475, "expect": "BELOW"},
            {"hypothesis": "a bound on one pair or on the set without its pair edges", "label": "P2 tag edges only 0.128003", "reads": -0.001984, "expect": "BELOW"}]},
 {"kind": "plant", "id": "P1", "stake": "ENUM", "lands": -0.039475, "must": "BELOW"},
 {"kind": "plant", "id": "P2", "stake": "ENUM", "lands": -0.001984, "must": "BELOW"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "closed": ["none", "fail", "pass"], "enum": ["void", "below-norm", "below-enum", "above"], "loose": ["void", "violated", "held"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}},
               {"id": "NOT-READ", "when": {"closed": ["none", "fail"]}},
               {"id": "NOT-READ", "when": {"enum": ["void", "below-norm"]}},
               {"id": "NOT-READ", "when": {"loose": ["void", "violated"]}},
               {"id": "DSTAR-OR-COMPLETE-ONLY", "when": {"closed": ["pass"], "enum": ["below-enum", "above"], "loose": ["held"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "0.12998738111876146", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "0.24104390703632605", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "0.12379050334364997", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "260045312", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "3444.011107999999", "source": "conformance/unify/rca_gauge_cone1/pair_return.out"},
   {"value": "1e-6", "source": "conformance/unify/RCA_COLLECTIVE1_CHECK.md"},
   {"value": "1e-9", "source": "conformance/unify/RCA_PAIR_RETURN1_CHECK.md"},
   {"value": "4000000", "source": "engine/kernel/pair_depth.mjs"},
   {"value": "0.090512", "source": "derived: (1 + 1/3) sqrt(215) / 216, the one-row norm of the first step for n = 1"},
   {"value": "0.128003", "source": "derived: sqrt(215) * 2 (4/3) sqrt(1/2) / 216, the tag-edge row of the first step for n = 2"}
 ]},
 {"kind": "new_files", "paths": [
   "lean/CIRISHolon/A5OmittedBound.lean",
   "conformance/unify/a5_runs/COUNTS.md",
   "conformance/unify/a5_runs/a5_gates.mjs",
   "conformance/unify/a5_runs/labelled_norm.mjs",
   "conformance/unify/a5_runs/a5_heldout.mjs",
   "conformance/unify/a5_runs/a4a_profile.mjs",
   "conformance/unify/a5_runs/plants/RowColHalved.lean",
   "A5OmittedBound.lean",
   "RowColHalved.lean",
   "lean/Audit/AxiomAudit.lean"
 ]}
]
```

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD,
M-INEQUALITY-READ-AS-EQUALITY, M-TRUNCATION-AS-ERRORBAR, M-FLOOR-UNSTAKED, M-PLANT-OBS, M-PLANT-SECTOR,
M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS, M-CHEAPER-THAN-ITS-PRICE, M-HUGE-TIMES-TINY, M-VALIDATED-NOT-WIRED,
M-UNTESTED-GAP, M-MAX-OVER-SUCCESSES, M-WORD-NAMES-THE-WRONG-QUANTITY, M-REGIME, M-BAR-FROM-THE-READ,
M-SCREEN-SCOPE-UNSTATED, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-LOOP-BLIND, M-GAUGE-LAUNDER,
M-DEVICE-CLASS, M-STALE-INSTRUMENT, M-EXIT-DISCRIMINATOR, M-PROVENANCE-OVERREACH (section 12 gives each its row or its
reason)

plants: G0's `RowColHalved.lean`; G-REPRO's theta doubled; G-ENUM's P1 (lone pair), P2 (no pair edges), P3 (halved);
G-NORM's removed destination orbit; G-HELD's scaled bound; G-COST's layer-building evaluator; G-JOINT's second run.
Each acts on one term and is nonzero in the sector it is compared on (section 8 names it); each states the outcome that
fails beside it.

witness: `CIRISHolon.A5OmittedBound.row_col_norm` (the Schur step; G0, CLOSED)
witness: `CIRISHolon.A5OmittedBound.dominate` (counts on a larger majorant; G-ENUM)
witness: `CIRISHolon.A5OmittedBound.product_mono` (G-COST, A4a's table)
witness: `CIRISHolon.A5OmittedBound.return_bound_mono` (G-REPRO; a larger norm gives a larger bound)
witness: `CIRISHolon.A5OmittedBound.nine_from_one` (the joint release; G-JOINT)
witness: `CIRISHolon.PairReturn.weighted_rows` (the six-trial bound replaced; G-NORM)
witness: `CIRISHolon.PairReturn.return_length` (why the return is squared; G-HELD)
witness: `CIRISHolon.CollectiveResponse.single_crossing` (the omitted layer acts only through its return)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the kept reader; section 12)
witness: `CIRISHolon.RelationalEndToEnd.rank_one_no_CP` (a no-go checked against the plan; section 12)
