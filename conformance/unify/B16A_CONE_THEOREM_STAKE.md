# B16a: the cone theorem with residuals (CONE-WITHIN). FROZEN 2026-12-18 by the research lead's word

DRAFT 2, mended 2026-12-18 22:41 -0600 after three reader reports on draft 1 (each "fix first"). Not frozen, no Lean
written, nothing built, nothing run. No person has reviewed it. Written by the forward study of GANTT task B16a, from
the Lean on main (`ContactEndToEnd.lean`, `FinalThree.lean`, `RelationalEndToEnd.lean`, each the same bytes as
origin/main fd430a5648037040700b8c19ed79640cc2976e0a), the draft GANTT rows B8 to B16, the audit page
`END_TO_END_AUDIT_M4.md` and the misfit registry. It changes nothing frozen and moves no row. This is a stake for a
Lean theorem, not for a kernel read: the instrument is the proof checker. When draft 2 was written this Mac had no built Mathlib. Since
2026-12-18 23:10 -0600 it has: `leanprover/lean4:v4.14.0` under `~/.elan` and the pinned Mathlib prebuilt (the short
chain draft `ShortChain2` built here, and in CI on pull request 476). So run 2's named machine is this Mac; CI's job
stays the gate of record. Section 18 lists what each reader's hole changed.

## The stake block

```
task: B16a
experiment: cone.b16a.quantitative
campaign: 44
status: frozen 2026-12-18 on the research lead's word ("Approved on the freeze, run it"); draft 2 as mended after three reader reports
frozen_at: the commit that carries this line (the freeze commit, committed alone)
rule.MAIN.quantity: which of four things is true of cone_within as staked (section 3.2's signature, section 3.1's four definitions): it is in the built library and the audit passes on it; a checked counterexample to it exists; a theorem that differs by exactly one named kind K2 to K5 is in the built library; none of these
rule.MAIN.answers: NOT-DECIDED | REFUTED (the replacement that builds named beside it) | PROVED-AS-STATED | PROVED-ADDED (kind K2 to K5 named)
rule.MAIN.expected: PROVED-AS-STATED
rule.MAIN.chance: missing: the research lead rules no chances on this lane
rule.ZERO.quantity: whether at all residuals 0 the new statement gives EffectiveCone and the cross-to-cone direction of cone_iff_cross, proved from cone_within, with cone_iff_cross and contact_end_to_end absent from the proof's transitive constants
rule.ZERO.answers: NOT-DECIDED | ZERO-RECOVERED | ZERO-ADDED (kind named) | ZERO-LOST
rule.ZERO.expected: ZERO-RECOVERED
rule.ZERO.chance: missing: the research lead rules no chances on this lane
rule.JOINT.quantity: how many of the 11 staked relational statements J1 to J11 of section 3.3 are in the built library as staked, and for each that is not, whether a checked counterexample to its staked form exists
rule.JOINT.answers: NOT-DECIDED | JOINT-AS-STATED (11 of 11) | JOINT-CHANGED (those named, each with its counterexample and the form that builds) | JOINT-PART (fewer than 11, none refuted, those named)
rule.JOINT.expected: JOINT-AS-STATED
rule.JOINT.chance: missing: the research lead rules no chances on this lane
rule.NEED.quantity: for each of the 5 residual hypotheses (cross, axis, symm, cyc, refl), whether the built library holds a checked counterexample with it deleted (N1 to N5) or a checked proof of the conclusion without it
rule.NEED.answers: NOT-DECIDED | ALL-NEEDED (5 of 5) | SOME-REDUNDANT (those named)
rule.NEED.expected: ALL-NEEDED
rule.NEED.chance: missing: the research lead rules no chances on this lane
rule.TIGHT.quantity: for each of the 5 coefficients of coneBound (c2 on eps, 1 on da, 1 on dc, 1/2 on ds, 1/2 on dr), the largest checked ratio of an entry of D - c2 I to coneBound among witnesses with the other four bounds at 0
rule.TIGHT.answers: NOT-DECIDED | TIGHT-ALL (ratio 1 on all 5) | TIGHT-BUT-REFL (ratio 1 on eps, da, dc, ds; on dr at least 1/2 and below 1) | TIGHT-OTHER (some of eps, da, dc, ds in [1/2, 1), none below 1/2; those named) | LOOSE (a term below 1/2, named)
rule.TIGHT.expected: TIGHT-BUT-REFL
rule.TIGHT.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 CI's Lean job on the whole library from its caches; run 2 the file alone (lake env lean CIRISHolon/ConeQuant.lean) on a named machine with the pinned toolchain and room for Mathlib (this Mac, since 2026-12-18: Lean 4.14.0 and the pinned Mathlib prebuilt); run 3 a second CI run of the same commit on a fresh runner. A run not made is named in the result and the rules are read from the runs made, marked "1 of 3" or "2 of 3"
rerun: CI's job "Object contract (Lean)" of .github/workflows/verify.yml on the commit (its build and lake env lean Audit/AxiomAudit.lean); by hand from lean/: lake env lean CIRISHolon/ConeQuant.lean; then node conformance/unify/b16a_runs/statement_check.mjs; then node conformance/unify/b16a_runs/cone_within_search.mjs
cost: writing the Lean about 4 hours by estimate, not timed; each build run within CI's cap of 60 minutes (.github/workflows/verify.yml:75); the second instrument minutes; no run over one hour
```

## 0. The spine and the record, read first

What the Lean on main says of the cone. Each file is the same blob as origin/main fd430a56; no build was made here, and
CI's result for that commit is taken as generated, not re-checked.

- `ContactEndToEnd.cone_iff_cross` (line 101): for any type `S`, `D : S → Matrix (Fin 3) (Fin 3) ℝ`, `t x : S → ℝ` and
  ONE pair `ZE ZB` with no index `s`; under `he : 0 < ZE`, `hb : 0 < ZB`, `ht : ∀ s, 0 < t s`,
  `axis : D s 0 0 = x s / t s`, `symm : (D s)ᵀ = D s`, `cyc : D s (i+1) (j+1) = D s i j`, and `refl`, the invariance
  of `cyclicQuad (D s 0 0) (D s 0 1)` under `k₀ → −k₀`: `EffectiveCone D (sqrt (ZB/ZE)) ↔ ∀ s, x s * ZE = ZB * t s`.
  Seven hypotheses. `cross` is the right side of the iff, not a hypothesis; it is a hypothesis only of
  `contact_end_to_end` (line 142). GANTT.md:168 and this task's question word it as an eighth hypothesis.
- `RelationalEndToEnd.EffectiveCone` (line 538): `0 < c` and `D s i j = if i = j then c^2 else 0` for every `s`, with one
  `c`. An exact equality, entry by entry. `rca_end_to_end` (line 588) takes it as a premise.
- `FinalThree.cyclic_symm_entries` (line 88), `cyclicQuad` (line 112), `cyclic_reflection_forces_isotropy` (line 144):
  exact symmetry and exact turn give two numbers `a`, `b`; exact reflection gives `b = 0`, from the one vector
  `(1,1,0)`, where the two sides differ by `4b`.
- `ContactEndToEnd.independent_stiffness` (line 128): for any `E₀`, `B₀` and any `v > 0` there are positive additions
  with `(B₀+b)/(E₀+e) = v`. The matter response does not select `ZB/ZE`.
- `KeptLeak.end_form` (line 105), the spine's own instance of a form that is symmetric, cyclic and not round: with one
  read a frame the quadratic form is `d I + o (J − I)` with `d = (4/6) c`, `o = −(2/6) c`. That is the shape of N5
  below, with `b = o`. `KeptLeak.kept_fixed` (line 135): the fixed point `c = 1/3` is "the slow corners' speed".
  `ReadStack.kept_three_thirds` (line 55) against `fresh_three_thirds` (line 71): three thirds make the whole only on
  one kept reader. All three taken as generated, not re-checked; none is a `D_s` of this theorem.

**What no proof says.** No statement in `lean/CIRISHolon` bounds `D s − c² I` by anything: every one of the lines above
is an equality. `R_s`, the three symmetry residuals, a norm on `D s − c² I` and `f` are defined nowhere in the Lean
tree or in the Study store (the trees searched: `lean/CIRISHolon` at 4f08990a, the two harvested stores of CIRISStudy,
`study/forward`). GANTT.md:165 to 166 gives `R_s(L) = (Z_x(s) Z_E − Z_B Z_t(s)) / (Z_B Z_t(s))` and the bare shape
`‖D_s − c² I‖ ≤ f(ε, δ)`. Everything in section 3 beyond those two lines is this stake's choice, made by pencil, and
is what the run checks.

**What the record says of the hypotheses at a walk** (taken as generated; sizes seen, none met as a bar): `cyc` and
`refl` are not both exact on any carrier read so far (generations1.s4: the exact group of one frame has no
permutation; papers.ii.s2: on the beat's half-trace one reflection is not a symmetry; rca_gauge_cone1.s2_3: the turn
of the three directions is not a symmetry of that operator). HAND-6 saw light's price differ across the axes by
`2.19e-2` and the electron's by `7.12e-4` at `lambda = 1` (its bar G-Z6 missed); a price, not `D_s`. Per-axis reads
differ at a fixed start (light 64 % of its mean at `lambda = 1`, the electron 3 %) and agree as the mean over the
beat's three starts (WEAK_LINKS.md:362 to 384). The one read of `Z_B` is negative on `y` at `L = 18` (G-GC2 red), from
a run that reads NOT-READ. No `D_s` as nine entries, no `Z` scalar of the theorem and no symmetry residual in the
theorem's own terms is in any record searched.

## 1. The question

GANTT B16a: prove the cone theorem with residuals. What exactly are `R_s`, `D_s`, the symmetry residuals and `f`; which
binders of `cone_iff_cross` and `contact_end_to_end` does it let B16 discharge; and does the species set `S` of B14a
enter. M4's claim is one cone for every relevant species together, so the question carries a second one: is the cone
held by one species alone, or only by the set. Section 6 answers the second in three cases, by how the gauge pair is
read.

## 2. The thing studied, and its edges

The thing studied is a statement about real numbers: for each `s` in a type `S`, a real 3 by 3 matrix `D s`, two reals
`x s`, `t s`, and two reals `ZE`, `ZB` shared by all `s`. Nothing else. Its edges:

- It is not a statement about a walk. `D`, `t`, `x`, `ZE`, `ZB` are free variables; nothing in this stake defines them
  from `U_RCA`, a pole or a read. That link is B12a's (the half-Hessian), B9's, B10's and B13's.
- It is pointwise: it holds at each `L`, each state, each read, and in a limit alike. It says nothing about a limit
  existing (B14's).
- The speed is an argument: `c² = ZB/ZE`, the READ ratio. The theorem bounds the distance of each `D s` from that given
  `c² I`. It cannot fix `c` (papers.v.s3; `independent_stiffness`), and the pair's own error is not in `f` (J9).
- The reader of an instantiation is named here, because the types cannot hold it: the forced reader, one reader kept
  across the beat and turned at every hop, at a FIXED start (`ReadStack.lean`, `KeptLeak.lean`). `D_s`, `x_s`, `t_s`,
  `ZE` and `ZB` of an instantiation are that reader's, from one run on one state, one `L` and one set of units, with
  one read of the pair used for every member. What a `D` averaged over the beat's three starts drops is section 6's.
- The thing named is the thing checked only if the theorem CI accepts carries the signature of section 3.2 and the
  four definitions of section 3.1; G4 compares both.

## 3. The intended statement

To be written in a new file `lean/CIRISHolon/ConeQuant.lean`, namespace `CIRISHolon.ConeQuant`, importing
`CIRISHolon.ContactEndToEnd`, with one import line added to `lean/CIRISHolon.lean`. `lean/Audit/AxiomAudit.lean` gets
added lines only (G0). No other existing file is edited.

### 3.1 Definitions (this stake's choices)

```lean
/-- The cross residual of one species: GANTT.md:166's R_s. Dimensionless. -/
def crossResidual (x t ZE ZB : ℝ) : ℝ := (x * ZE - ZB * t) / (ZB * t)

/-- The quadratic form of D itself, all nine entries. -/
def quad (C : Matrix (Fin 3) (Fin 3) ℝ) (k : Fin 3 → ℝ) : ℝ := ∑ i, ∑ j, k i * C i j * k j

/-- f. Arguments: c2 = ZB/ZE, the cross residual's bound, and the four residual bounds of the D of one species. -/
def coneBound (c2 eps da ds dc dr : ℝ) : ℝ := max (c2 * eps + da + dc) ((dr + ds) / 2 + dc)

/-- EffectiveCone within a bound, species by species, against ONE c. -/
structure EffectiveConeWithin {S : Type*} (D : S → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S → ℝ) : Prop where
  positive : 0 < c
  common : ∀ s i j, |D s i j - (if i = j then c^2 else 0)| ≤ f s
```

The norm is the entrywise maximum, written without a norm instance (Mathlib gives `Matrix` no default norm, and no
file in `lean/CIRISHolon` opens one). The residuals, each a hypothesis about the same `D s` that is in the conclusion:

| residual | bound | on what | units | exact hypothesis it relaxes |
|---|---|---|---|---|
| cross | `eps s` | `|crossResidual (x s) (t s) ZE ZB|` | none (relative) | `cross` of `contact_end_to_end`, the iff's right side |
| axis | `da s` | `|D s 0 0 − x s / t s|` | those of `D` (a squared speed) | `axis` |
| symm | `ds s` | `|D s i j − D s j i|`, every `i j` | those of `D` | `symm` |
| cyc | `dc s` | `|D s (i+1) (j+1) − D s i j|`, every `i j` | those of `D` | `cyc` |
| refl | `dr s` | `|quad (D s) (−k₀,k₁,k₂) − quad (D s) k| ≤ dr s · |k|²`, every `k` | those of `D` | `refl` |

`refl` is restated on the quadratic form of `D s` itself. The exact `refl` is on `cyclicQuad` of two entries, a form
that already presupposes exact `symm` and `cyc`; with residuals that form is not the pole's. `quad` sees only the
symmetric part `(D + Dᵀ)/2`, so `refl` is a statement about that part and `symm` is the only binder that reads the
antisymmetric part.

### 3.2 The theorem (rule MAIN)

```lean
theorem cone_within {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : S → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE))
      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s))
```

In words: `|R_s| ≤ ε_s` and the four residuals of `D_s` within `δ` give, for every entry,
`|D_s − c² I|_ij ≤ max(c² ε_s + δ_axis + δ_cyc, (δ_refl + δ_symm)/2 + δ_cyc)` with `c² = ZB/ZE`. With one `δ` for
all four: `f = max(c² ε + 2δ, 2δ) = c² ε + 2δ`. `f` depends on `c²`, which "f(ε, δ)" in the GANTT row leaves out.

The docstring of `cone_within` carries what the types cannot: (a) each `eps s` is a bound on the JOINT quantity `R_s`
of one run, with `x s`, `t s`, `ZE`, `ZB` from the same state, `L`, reader and units (B15a, B17b) and one read of the
pair used for every `s`; (b) the reader of an instantiation is the forced reader at a fixed start; (c) no member's
`x`, `t` or `D` may be DEFINED from `ZB/ZE` (J3); (d) `c²` is the read ratio and its error is common to every `R_s`
(J9); (e) for large residuals the theorem holds and says nothing useful.

The pencil derivation (the author's, made with the exact theorem in view; three readers each worked it by hand and
found it right, no machine has; it is what the run tests). `x/t − ZB/ZE = (ZB/ZE) R_s`, the division step
`cone_iff_cross` uses, so `|D₀₀ − c²| ≤ δ_axis + c² ε`. `cyc` at `(0,0)` and at `(2,2)` carries that to `D₁₁` and
`D₂₂` with one `δ_cyc` each. `refl` at `k = (1,1,0)` reads `2|D₀₁ + D₁₀| ≤ 2 δ_refl`, the same vector
`cyclic_reflection_forces_isotropy` uses, and at `(1,0,1)` the same for `D₀₂ + D₂₀`; with `symm`, each of those four
entries is within `(δ_refl + δ_symm)/2`. `cyc` at `(0,1)` and `(1,0)` carries that to `D₁₂` and `D₂₁` with one
`δ_cyc`. Each bound is forced nonnegative by its own hypothesis (`dr` by `k = (1,1,0)`), so no binder `0 ≤ δ` is
needed.

### 3.3 The companions

```lean
-- rule ZERO
theorem within_zero_iff {S : Type*} (D : S → Fin 3 → Fin 3 → ℝ) (c : ℝ) :
    EffectiveConeWithin D c (fun _ => 0) ↔ EffectiveCone D c
theorem quad_eq_cyclicQuad (C : Matrix (Fin 3) (Fin 3) ℝ) (hsym : Cᵀ = C)
    (hcyc : ∀ i j : Fin 3, C (i+1) (j+1) = C i j) (k : Fin 3 → ℝ) :
    quad C k = cyclicQuad (C 0 0) (C 0 1) k
theorem cross_gives_cone_again  -- the binders of contact_end_to_end's cone part, word for word:
    -- he hb ht axis symm cyc refl cross ⊢ EffectiveCone D (Real.sqrt (ZB / ZE)),
    -- proved from cone_within, quad_eq_cyclicQuad and within_zero_iff; G4b checks its transitive constants

-- the converse, so the reduction is two-sided with residuals
theorem within_gives_cross {S : Type*} (D) (t x) (ZE ZB) (g da : S → ℝ) (he hb ht)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (cone : EffectiveConeWithin D (Real.sqrt (ZB / ZE)) g) :
    ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ (g s + da s) * ZE / ZB

-- the form the dispersion reads
theorem quad_within (hyps of cone_within) : ∀ s k,
    |quad (D s) k - (ZB / ZE) * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)| ≤
      3 * coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)

-- the read's side (M-FLOOR-UNSTAKED). hnum bounds the JOINT numerator of one run; it is no licence to
-- build R_s from parts gated on separate runs.
theorem cross_from_parts (x t ZE ZB eta m : ℝ) (hm : 0 < m) (hden : m ≤ ZB * t)
    (hnum : |x * ZE - ZB * t| ≤ eta) : |crossResidual x t ZE ZB| ≤ eta / m

-- one bound for the whole set, with no Fintype and no Nonempty
theorem cone_within_uniform (hyps of cone_within) (F : ℝ)
    (hF : ∀ s, coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) ≤ F) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE)) (fun _ => F)
theorem cone_within_spread (hyps of cone_within) : ∀ s s' i j,
    |D s i j - D s' i j| ≤ coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s)
                          + coneBound (ZB / ZE) (eps s') (da s') (ds s') (dc s') (dr s')

-- rule TIGHT's upper side for the dr term
theorem dr_term_sharp (C : Matrix (Fin 3) (Fin 3) ℝ) (dr : ℝ) (hsym : Cᵀ = C)
    (hcyc : ∀ i j : Fin 3, C (i+1) (j+1) = C i j)
    (refl : ∀ k : Fin 3 → ℝ, |quad C ![-k 0, k 1, k 2] - quad C k| ≤ dr * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :
    8 * (C 0 1) ^ 2 ≤ dr ^ 2            -- |b| ≤ dr / (2 √2), from k = (√2, 1, 1)
```

**Rule JOINT: the relational statements J1 to J11.** `P` below abbreviates the positivity binders of every argument.

```lean
-- A FREE pair (c fitted to the members)
theorem lone_cross_free (x t : ℝ) (hx : 0 < x) (ht : 0 < t) :                                   -- J1
    ∃ ZE ZB : ℝ, 0 < ZE ∧ 0 < ZB ∧ x * ZE = ZB * t
theorem pair_common_iff (x₁ t₁ x₂ t₂ : ℝ) (P) :                                                  -- J2
    (∃ ZE ZB : ℝ, 0 < ZE ∧ 0 < ZB ∧ x₁ * ZE = ZB * t₁ ∧ x₂ * ZE = ZB * t₂) ↔ x₁ * t₂ = x₂ * t₁
-- A member whose (x, t) is the pair's own has an empty cross conjunct, for every pair
theorem own_pair_cross_zero (ZE ZB : ℝ) : crossResidual ZB ZE ZE ZB = 0                          -- J3
-- A FIXED pair (read apart from the member): one member alone is already a test that can fail
theorem fixed_pair_constrains (ZE ZB e : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (h : 0 ≤ e) :            -- J4
    ∃ x t : ℝ, 0 < x ∧ 0 < t ∧ e < |crossResidual x t ZE ZB|
-- Two members against one shared pair, with residuals
theorem pair_within (x₁ t₁ x₂ t₂ ZE ZB e₁ e₂ : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (h₁ : 0 < t₁) (h₂ : 0 < t₂)
    (c₁ : |crossResidual x₁ t₁ ZE ZB| ≤ e₁) (c₂ : |crossResidual x₂ t₂ ZE ZB| ≤ e₂) :           -- J5
    |x₁ / t₁ - x₂ / t₂| ≤ ZB / ZE * (e₁ + e₂)
theorem pair_within_free (the binders of pair_within) (h : e₂ < 1) :                             -- J6
    |x₁ * t₂ / (x₂ * t₁) - 1| ≤ (e₁ + e₂) / (1 - e₂)      -- reads no pair: two readers hold it, one cannot
-- The least common eps of two members over EVERY positive pair: g = |x₁t₂ − x₂t₁| / (x₁t₂ + x₂t₁)
theorem pair_least_eps_lower (x₁ t₁ x₂ t₂ ZE ZB : ℝ) (P) :                                       -- J7
    |x₁ * t₂ - x₂ * t₁| / (x₁ * t₂ + x₂ * t₁) ≤
      max |crossResidual x₁ t₁ ZE ZB| |crossResidual x₂ t₂ ZE ZB|
theorem pair_least_eps_attained (x₁ t₁ x₂ t₂ : ℝ) (P) :                                          -- J8
    ∃ ZE ZB : ℝ, 0 < ZE ∧ 0 < ZB ∧ max |crossResidual x₁ t₁ ZE ZB| |crossResidual x₂ t₂ ZE ZB|
      = |x₁ * t₂ - x₂ * t₁| / (x₁ * t₂ + x₂ * t₁)         -- at ZE = 2 t₁ t₂, ZB = x₁ t₂ + x₂ t₁
-- The pair's own error is common to every member: one κ moves every R_s together
theorem cross_pair_shift (x t ZE ZB ZE' ZB' κ : ℝ) (P) (hκ : ZB' / ZE' = (1 + κ) * (ZB / ZE)) :   -- J9
    1 + crossResidual x t ZE' ZB' = (1 + crossResidual x t ZE ZB) / (1 + κ)
-- A member at a third of the pair's speed
theorem slow_member (x t ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB) (ht : 0 < t)
    (h : x / t = ZB / ZE / 9) : crossResidual x t ZE ZB = -(8 / 9)                               -- J10
-- Two members that each pass alone with their own pair and fail together, in rationals
theorem lone_pass_joint_fail :                                                                   -- J11
    (∃ ZE ZB : ℝ, 0 < ZE ∧ 0 < ZB ∧ crossResidual 1 1 ZE ZB = 0) ∧
    (∃ ZE ZB : ℝ, 0 < ZE ∧ 0 < ZB ∧ crossResidual 1 9 ZE ZB = 0) ∧
    ∀ ZE ZB : ℝ, 0 < ZE → 0 < ZB → 4 / 5 ≤ max |crossResidual 1 1 ZE ZB| |crossResidual 1 9 ZE ZB|
```

Pencil for J5 to J11 (the author's, unchecked by a machine): `x/t = c² (1 + R)` gives J5 and
`x₁t₂/(x₂t₁) = (1+R₁)/(1+R₂)` gives J6. For J7 put `ρ_i = x_i/t_i`, `ρ₁ ≤ ρ₂`, `m = (ρ₁+ρ₂)/2`: if `c² ≤ m` then
`R₂ ≥ ρ₂/m − 1 = g`, and if `c² ≥ m` then `−R₁ ≥ 1 − ρ₁/m = g`; at `c² = m` both are `g` (J8). J10: `R = ρ/c² − 1`.
J11 is J1 twice and J7 at `ρ = 1`, `1/9`: `g = (8/9)/(10/9) = 4/5`.

Rules NEED and TIGHT are theorems of the form `∃ D t x ZE ZB …, (the kept hypotheses) ∧ (the conclusion fails)` and
`∃ …, (all hypotheses) ∧ (an entry of D − c² I = ratio · coneBound)`, with the rational witnesses of section 8.

### 3.4 Candidates where a choice is open

Each is a choice this stake makes; the other candidate is named so the research lead can rule before the freeze.

1. **Norm.** Chosen: entrywise maximum. Others: Frobenius (at most `3 f`), operator. `quad_within` gives the form
   the dispersion reads, with the factor 3 from Cauchy and Schwarz; that factor is not claimed least.
2. **`refl` on which form.** Chosen: `quad (D s)`, for every `k`, scaled by `|k|²`. Other: on the two vectors
   `(1,1,0)` and `(1,0,1)` only, which is all the proof uses and all B12b's reflected momenta can supply.
3. **One reflection with the turn, or three reflections.** Chosen: one reflection and `cyc`, the residual form of
   `cone_iff_cross`. Other: reflections of all three axes, which bound every off-diagonal entry with no `δ_cyc` and
   leave `cyc` only on the diagonal. Named as kind K4 below.
4. **`δ` absolute or relative.** Chosen: `ε` relative (it is `R_s`), the four `δ` absolute in the units of `D`. The
   relative form is `f / c² = max(ε + (δ_axis + δ_cyc)/c², ((δ_refl + δ_symm)/2 + δ_cyc)/c²)`.
5. **Residuals for each species or one for the set.** Chosen: functions of `s`; `cone_within_uniform` gives the one
   number `F`. HAND-6 saw the two species' axis spreads about 30-fold apart.
6. **`axis` exact or within `δ_axis`.** Chosen: within `δ_axis`; at `δ_axis = 0` it is the exact binder, B12a's link
   of `D` to the half-Hessian.
7. **The `dr` coefficient.** Chosen: `1/2`, which the proof's two vectors give. A reader derived the sharper
   off-diagonal value `(δ_refl/√2 + δ_symm)/2 + δ_cyc` (taken as generated, not re-checked beyond the `ds = dc = 0`
   case, which is `dr_term_sharp`). It is NOT staked: `coneBound` stays rational in its arguments. Rule TIGHT reports
   the gap.

## 4. The rules

**Gates are on the instrument, reads are on the outcome.** A red gate of section 8 (G0 to G7) means the instrument is
not trusted and every rule reads NOT-DECIDED. A gate never turns red because the staked statement fails, a
counterexample is found or a hypothesis turns out redundant: those are the reads. Exactly one answer for each rule.

**The reads MAIN takes.** I1: `ConeQuant.lean` builds (exit 0) in the run. I2: G4's class for `cone_within` in that
file, one of SAME, ONE-K (the kind), OTHER, ABSENT. I3: the audit's named pin on it passes. I4: a checked
counterexample to the STAKED form: rationals `D`, `t`, `x`, `ZE`, `ZB` and residual bounds that meet every hypothesis
of section 3.2 with an entry of `D s − c² I` larger than `coneBound`, either as a theorem `cone_within_staked_false`
in the built file, or reported by the second instrument (read S of section 9), confirmed there in exact rationals and
by hand arithmetic in the result.

**MAIN**, read in this order, the first that holds:
1. NOT-DECIDED if a gate is red.
2. NOT-DECIDED, and a surprise, if I4 holds and I1, I2 = SAME and I3 hold together: the checker accepted the staked
   form and a confirmed counterexample exists, so one instrument is wrong.
3. REFUTED if I4 holds. If a K form builds (I1, I2 = ONE-K, I3), it is recorded beside REFUTED as the replacement;
   it does not turn the answer into PROVED-ADDED.
4. PROVED-AS-STATED if I1, I2 = SAME and I3.
5. PROVED-ADDED if I1, I2 = ONE-K and I3, the kind named: K2 `S` assumed nonempty or finite; K3 a constant in
   `coneBound` made larger (the same six arguments, the same two branches); K4 a further symmetry hypothesis (three
   reflections, or one of `symm`, `cyc` kept exact); K5 positivity given as margins (`m ≤ ZE` and the like) in place
   of `0 <`. Draft 1's K1 (residual numbers assumed nonnegative) is retired: it cannot arise, since every bound is
   forced nonnegative by its own hypothesis.
6. NOT-DECIDED otherwise: the file does not build, `cone_within` is absent with no counterexample to the staked form,
   or the mend needed is outside K2 to K5 (a changed form of `f`, a changed residual definition). That last case is a
   new comparison under an amendment, sealed after.

What PROVED-AS-STATED means, and no more: for real matrices and scalars, per-member bounds against one shared pair put
every member's matrix within `f_s` of one `c² I`. It is about matrices. It says nothing about reads unless every
`eps s` and `δ` comes from the joint run the docstring names.

**ZERO.** ZERO-RECOVERED: `within_zero_iff`, `quad_eq_cyclicQuad` and `cross_gives_cone_again` are in the built
library with their pins, and G4b's walk of the transitive constants of `cross_gives_cone_again` and of `cone_within`
finds neither `CIRISHolon.ContactEndToEnd.cone_iff_cross` nor `contact_end_to_end`, and the source of `ConeQuant.lean`
names neither. ZERO-ADDED: they pass only with an added hypothesis, named. ZERO-LOST: at zero residuals `cone_within`
does not give the cross-to-cone direction, or gives it only through the exact theorem (the walk finds it), with the
reason. NOT-DECIDED: a gate red, or the file does not build.

**JOINT.** JOINT-AS-STATED: J1 to J11 are all in the built library as staked, with their pins. JOINT-CHANGED: one or
more is not, and for each such a checked counterexample to its staked form is in the built library beside the form
that builds, those named. JOINT-PART: fewer than 11 are in, and none of the missing has a checked counterexample,
those named. NOT-DECIDED: a gate red, or the file does not build. What this rule can and cannot do, said plainly: it
tests the pencil of the relational statements (the function `g`, the bound `(e₁+e₂)/(1−e₂)`, the numbers `8/9` and
`4/5`), and it fails if one of those is wrong (G7 shows that outcome reachable). It does not test whether the walk's
set holds one cone, and no outcome of B16a can: that is a joint read, B13's. Section 6 says what JOINT-AS-STATED
means for `S`.

**NEED.** For each of the 5 residual hypotheses the library holds either N_i of section 8 (a checked counterexample
with that hypothesis deleted and its bound 0 in `coneBound`), or a checked proof `cone_without_<name>` of the
conclusion without it, or neither. ALL-NEEDED: N1 to N5, 5 of 5. SOME-REDUNDANT: one or more has the proof instead,
those named. NOT-DECIDED: neither for some hypothesis, or a gate red. The pencil already expects ALL-NEEDED: two
readers worked N1 to N5 by hand and each meets the other hypotheses at bound 0 and breaks the conclusion. The rule is
staked all the same because it is a check of the binder table of section 6 by the checker, not a search.

**TIGHT.** Term by term, from the checked witnesses T-eps, T-da, T-dc, T-ds, T-dr of section 8, each with the other
four bounds at 0. TIGHT-ALL: all five at ratio 1. TIGHT-BUT-REFL: `eps`, `da`, `dc`, `ds` at ratio 1 and `dr` at
least `1/2` and below 1. TIGHT-OTHER: one or more of `eps`, `da`, `dc`, `ds` in `[1/2, 1)` and none of the five below
`1/2`, those named. LOOSE: a term whose largest checked ratio is below `1/2`, named. NOT-DECIDED: a gate red or the
file does not build. The pencil: four terms are attained (ratio 1) by the witnesses of section 8; on the `dr` term
exact `symm` and `cyc` leave `D = a I + b (J − I)`, the reflection's difference is `4 b k₀ (k₁ + k₂)`, whose largest
value over `|k|² = 1` is `4|b|/√2`, so `|b| ≤ dr/(2√2)` and the ratio's supremum is `1/√2`, not reached by a rational
witness; T-dr stakes `7/10` and `dr_term_sharp` is the upper side. With the bounds mixed the off-diagonal branch IS
attained (T-mix, a reader's witness with `dr = 0`), so "the branch is never attained" is not claimed; only the `dr`
coefficient is loose, by `1/√2`.

## 5. What the theorem must NOT assume

So that the conclusion is not put in by hand. G4 checks items 1 to 4 and 7 on the source of `cone_within`:

1. No binder mentions `EffectiveCone`, `EffectiveConeWithin`, `Real.sqrt` or a `c`. The speed appears only in the
   conclusion, as `ZB / ZE`.
2. No binder bounds an entry of `D s` against a constant other than through the five residuals.
3. No structure on `S`: no `Nonempty`, `Fintype`, `DecidableEq`, no named species (unless the answer is PROVED-ADDED
   K2, said so).
4. No relation between species other than the shared `ZE`, `ZB`.
5. Nothing ties `ZE`, `ZB` to any `x s`, `t s`. The theorem cannot see whether an instantiation does: J3 states what
   happens when it does (the member's cross conjunct is `0 ≤ eps`, empty), and section 13 carries the ban to B14a and
   B16 as an obligation.
6. No residual is assumed small. For large `δ` the theorem holds and says nothing useful; that is stated.
7. No new `axiom`, no `sorry`, no `native_decide`.

## 6. What it lets B16 discharge, binder by binder, and whether S enters

| binder | in `cone_iff_cross` | under CONE-WITHIN | who owes it |
|---|---|---|---|
| CC1 `he : 0 < ZE` | hypothesis 1 | kept exact; no residual discharges a strict positivity | B10, with a margin |
| CC2 `hb : 0 < ZB` | hypothesis 2 | kept exact; the one read on record is negative on `y` | B10, with a margin |
| CC3 `ht : ∀ s, 0 < t s` | hypothesis 3 | kept exact; with `hb` it makes `R_s` defined | B9, with a margin |
| CC4 `axis` | hypothesis 4 | relaxed to `δ_axis`; exact when `x/t` is defined as the axis slope | B12a |
| CC5 `symm` | hypothesis 5 | relaxed to `δ_symm`; discharged BY CONSTRUCTION only (`D` a half-Hessian, `δ_symm = 0`): a dispersion read along directions sees `(D + Dᵀ)/2` and cannot read `δ_symm` | B12a, never B12b |
| CC6 `cyc` | hypothesis 6 | relaxed to `δ_cyc`, of the fixed-start forced reader's `D` | B12a (bound), B12b (read) |
| CC7 `refl` | hypothesis 7 | relaxed to `δ_refl`, restated on `quad (D s)` | B12a (bound), B12b (read) |
| CC8 `cross` | the iff's right side | relaxed to `ε` on `R_s`, one number from one joint run | B13 → B14 |
| EC1, EC2 `EffectiveCone` | the iff's left side | NOT given by any `ε, δ > 0`: the result is `EffectiveConeWithin` | the research lead's ruling, section 13 |

So of the eight names in GANTT.md:168, CONE-WITHIN lets B16 replace four exact equalities (`axis`, `symm`, `cyc`,
`refl`) and the cross identity by bounds, and leaves three (`he`, `hb`, `ht`) exactly as they are.

**The reader, and what averaging drops.** The record has the axes differing at a fixed start and agreeing as the mean
over the beat's three starts. A `D` averaged over the three starts is cyclic by construction (WEAK_LINKS.md's third
option for `steelman.l644.three_alike`): its `δ_cyc = 0` is built in, not read, and the fixed-start spread is dropped
with it. So B12b reports `δ_cyc` and `δ_refl` on the fixed-start forced reader's `D`, and the averaged value beside
it, marked "built in". On the carrier with one read a frame, `KeptLeak.end_form` is a form `d I + o (J − I)` with
`o = −(2/6) c`: symmetric, cyclic, not round, N5's shape. On that carrier a `δ_refl` of order one is to be expected;
this is what is on record, not a bar and not a read of any `D_s`.

**Does `S` enter.** In the TYPES, only as the range of "for every `s`": `f` has no argument that depends on `S`, no
hypothesis on `S` is staked, and B14a's type can be put in as it is. In the CONTENT, `S` enters three ways, and what
the set holds depends on how the pair is read:

1. **The sharing is staked; the membership is B14a's.** What ties the members is that `ZE`, `ZB` and so `c²` carry no
   index. Who is in `S` is not this theorem's. A set that leaves out a member that breaks the cone passes for that
   reason alone (M-POPULATION-CHOICE). On the reader with one read a frame the record has seven corners that stay
   massless at a third of light's speed (`KeptLeak.kept_fixed`, CLAUDE.md, taken as generated). J10: a member at
   `x/t = c²/9` has `R = −8/9` exactly, so it meets `cross` only with `eps ≥ 8/9`, and its `f` is at least
   `c² · 8/9`: one such member puts the useful bound out of reach for the set. B14a's `S = {charged, transverse}`
   (GANTT.md:163) lists none of them.
2. **A free pair** (`c` fitted to the members): one member alone holds NO common speed (J1), and two members hold
   `g = |x₁t₂ − x₂t₁|/(x₁t₂ + x₂t₁)` as the least `eps` they can share (J7, J8); two that each pass alone fail
   together (J11, `4/5`). With a free pair the set needs two or more members read apart.
3. **A measured pair** (read apart from the members, as GANTT.md:160 asks of B8 and B10, "independent of
   `Z_B/Z_E`"): ONE member against it is already a test that can fail (J4). Then the M4 test is that member's
   `x/t = ZB/ZE`: one equation between two readers, B9 and B10. A member whose `x`, `t` are the pair's own adds no
   cross equation (J3); it still adds its own `D` residuals if its `D` is read apart (B8, B12b). So B14a's `S` as
   drafted holds, in cross conjuncts, exactly one equation of content, unless the transverse pole's own dispersion
   (GANTT.md:166, "the transverse pole's own dispersion against `Z_B/Z_E`") is read apart from B10's response
   coefficients, in which case it holds two. No record or theorem searched says which.

In every case the members' `eps_s` share the pair's error (J9: one `κ` moves every `R_s` together), so they are not
independent draws; and because `eps` is a function of `s`, a member with a large `eps_s` meets the set statement for
free. The set statement has content only against ONE tolerance `F` for all members (`cone_within_uniform`), and `F`
is M4's, underived (section 7).

## 7. The bars, each derived or listed as underived

- `coneBound` is derived: section 3.2's pencil lines, from `ContactEndToEnd.lean:112` to `114` (the division step) and
  `FinalThree.lean:148` to `150` (the vector `(1,1,0)`). It is the thing under test, not a bar.
- The factor 3 of `quad_within`: derived, `(|k₀|+|k₁|+|k₂|)² ≤ 3|k|²`, section 3.4 item 1.
- `g`, `(e₁+e₂)/(1−e₂)`, `8/9`, `4/5`: derived, section 3.3's pencil. Under test in rule JOINT, not bars.
- `ε`, the four `δ`, and the common `F`: NO numerical value is staked. The theorem is for all values. UNDERIVED, for
  the research lead: the tolerance `F` on `‖D_s − c² I‖` that M4 needs, one number for every member. Until it is
  derived, "B16a's ε" (GANTT.md:166, the audit page) names no number and the set statement has no content. When it
  is, each upstream bar follows backwards: `F` is split over `coneBound`'s terms, `c² ε + δ_axis + δ_cyc ≤ F` and
  `(δ_refl + δ_symm)/2 + δ_cyc ≤ F`, and each term's share is its task's bar. (Draft 1 cited
  `DERIVED_BARS.md:37` to `43` as the pattern; those lines record a bar set from the instrument, "no derivation", so
  the citation is withdrawn.)
- TIGHT's cell edge `1/2`: UNDERIVED, a choice of cell edge for the research lead, picked with the pencil's `1/√2`
  in view. `1/√2` lies in the cell `[1/2, 1)`. T-dr's `7/10`: a rational below `1/√2 = 0.7071…`, a choice.
- The second instrument's 1,000,000 samples for each family and its tolerance `1e-9` on a candidate violation:
  UNDERIVED, affordability. A violation is reported only when confirmed in exact rationals, so the tolerance decides
  no answer.

Seen that bears on each answer: section 11.

## 8. Gates, each with its planted fault

A red gate means no rule is read. Every gate is a check that the instrument works, with a plant it must convict. The
plants that must FAIL the checker live outside the library, in `conformance/unify/b16a_runs/plants/`, and are checked
one file at a time with `lake env lean <path>`; the dependency plant lives at the end of `AxiomAudit.lean`, after the
sweep, as `planted_gap` does.

- **G0 the exact spine untouched, EXACT.** `ContactEndToEnd.lean`, `FinalThree.lean`, `RelationalEndToEnd.lean` are
  the same blobs as origin/main fd430a56 after the work. `lean/Audit/AxiomAudit.lean` differs from fd430a56 by added
  lines only (the diff has 0 removed lines), and its lines for `planted_gap` and `assert_namespace_clean CIRISHolon`
  are untouched. G0 fails if any of the 3 blobs differs or the audit file's diff removes a line. Planted fault: the
  same check on a copy of the audit file with the `planted_gap` block deleted must report removed lines.
- **G1 the checker accepts what is true and rejects what is false.** Control that passes: in the run,
  `lake env lean CIRISHolon/ContactEndToEnd.lean` from `lean/` exits 0 (one file at a time, the repository's rule; no
  `lake build` by hand). Planted fault: `plants/ConeQuantHalved.lean`, a copy of `ConeQuant.lean` in which the false
  statement of N6 (`coneBound / 2` in the conclusion of `cone_within`) is stated as a theorem and given
  `cone_within`'s own tactic script, must exit nonzero. G1 fails if the control fails or the plant exits 0. Whether
  `ConeQuant.lean` itself builds is read I1, not this gate.
- **G2 the axiom audit.** `lake env lean Audit/AxiomAudit.lean` exits 0 on the library as built; its sweep count rises
  by the number of new declarations; a named pin `assert_standard_axioms` stands for each declaration that is in the
  file out of the 35 listed below, and `#print axioms` for each shows only the standard 3 (`propext`,
  `Classical.choice`, `Quot.sound`) or fewer. G2 fails on `sorryAx` or any fourth axiom, or on a declaration of the
  list present in the file without its pin. Its planted fault is the audit file's own `planted_gap`
  (AxiomAudit.lean:194), which must still be convicted. The 35, by name, all in `CIRISHolon.ConeQuant`:
  - 21 theorems: `cone_within`, `within_zero_iff`, `quad_eq_cyclicQuad`, `cross_gives_cone_again`,
    `within_gives_cross`, `quad_within`, `cross_from_parts`, `cone_within_uniform`, `cone_within_spread`,
    `dr_term_sharp`, `lone_cross_free`, `pair_common_iff`, `own_pair_cross_zero`, `fixed_pair_constrains`,
    `pair_within`, `pair_within_free`, `pair_least_eps_lower`, `pair_least_eps_attained`, `cross_pair_shift`,
    `slow_member`, `lone_pass_joint_fail`.
  - 6 refutations: `need_cross` (N1), `need_axis` (N2), `need_symm` (N3), `need_cyc` (N4), `need_refl` (N5),
    `halved_bound_false` (N6).
  - 6 tightness instances: `tight_eps`, `tight_da`, `tight_dc`, `tight_ds`, `tight_dr`, `tight_mix`.
  - 2 work instances: `work_all_positive` (W1), `work_two_members` (W2).
- **G3 the bound is not slack by a half.** `halved_bound_false` (N6): `coneBound / 2` in the conclusion is refuted by
  T-da. G3 fails if N6 has no checked refutation: then the staked statement cannot be told from its false neighbour.
  Its plant is G1's. N1 to N5 are NOT in this gate; they are rule NEED's reads.
- **G4 the statement is the staked one (a comparator, not a verdict).** `statement_check.mjs` compares, after
  whitespace is normalised, (i) the signature of `cone_within` in the file with section 3.2 and (ii) the four
  definitions `crossResidual`, `quad`, `coneBound`, `EffectiveConeWithin` with section 3.1, and greps section 5's
  items 1 to 4 and 7 on the binders. It REPORTS a class: SAME, ONE-K (the kind), OTHER, ABSENT. That report is read
  I2. The gate fails only if the comparator does not convict its plants: a copy with `(h : EffectiveCone D c)` added
  must report 1 forbidden occurrence; a copy with `coneBound`'s `c2 * eps` changed to `2 * c2 * eps` must report a
  difference in a definition, class ONE-K (K3); a copy with `EffectiveConeWithin.common` changed to `<` on a
  different expression must report OTHER.
- **G4b the proof does not go through the exact theorem.** A meta command added to `AxiomAudit.lean` beside
  `collectAxioms`' users, `assert_not_uses name forbidden`, walks the transitive constants of `name`'s proof term,
  descending only into constants of the `CIRISHolon` namespace, and fails if `forbidden` is among them. It is run on
  `cross_gives_cone_again` and on `cone_within` against `CIRISHolon.ContactEndToEnd.cone_iff_cross` and against
  `contact_end_to_end`; its result is rule ZERO's read. And `ConeQuant.lean`'s source names neither (grep, 0
  occurrences). The gate fails if its plant is not convicted: `cross_gives_cone_again_via_exact`, declared after the
  sweep and proved by calling a helper lemma that calls `cone_iff_cross`, must be reported as using it (the error
  text pinned by `#guard_msgs`, as `planted_gap`'s is).
- **G5 the work count (not vacuous), and the joint pass region.** `work_count.mjs` reads `#check` of the named
  instances and reports each one's `S` and its number of members. W1 `work_all_positive`: `S = Fin 2`, `ZE = ZB = 1`;
  member 0 has `x/t = 11/10` and `D = diag(6/5, 13/10, 6/5) + (1/20) A + (1/10)(J − I)`, with
  `eps = da = ds = dc = 1/10`, `dr = 3/10`, `coneBound = 3/10`, reached at `D₁₁`; member 1 has `x/t = 1`, `D = I`. All
  five hypotheses hold at once with every bound positive (the conjunction is satisfiable, M-JOINT-PASS-REGION). W2
  `work_two_members`: member 0 is T-da's, member 1 is T-dc's. And `within_zero_iff` shows `f → 0` gives the exact
  cone, so `f` is not a bound true of every matrix. G5 fails if W1 or W2 is absent or the count reports 0 members for
  either. Planted fault: `plants/EmptyInstance.lean`, an `example` of `cone_within`'s conclusion over `S = Empty`
  proved by `nofun`-style elimination with no hypothesis used, must be reported by the count as 0 members, vacuous.
- **G6 the second instrument convicts its plants.** Section 9's three plants, each convicted by the named families,
  the count of violations found for each printed. G6 fails if any plant draws 0 violations. The second instrument's
  count of violations of the STAKED `coneBound` is not this gate: it is read S, an input to MAIN (I4) and to the
  surprises.
- **G7 rule JOINT can fail.** A planted wrong relational statement must be refuted by the checker:
  `pair_least_eps_lower` with `g` doubled is false at `x₁/t₁ = 1`, `x₂/t₂ = 1/9`, `ZB/ZE = 5/9`, where both residuals
  are `4/5` in size and `2g = 8/5`; the refutation `doubled_g_false` is checked. G7 fails if it is not.

**NEED's witnesses** (each with the named hypothesis deleted, every other bound 0, `c² = ZB/ZE`):
- N1 no `cross`: `D = 2c² I` with `x/t = 2c²`; every entry of the diagonal off by `c²`.
- N2 no `axis`: `D = 2c² I` with `x/t = c²`.
- N3 no `symm`: `D = c² I + A`, `A` the cyclic antisymmetric matrix (`A₀₁ = A₁₂ = A₂₀ = 1`); `quad` is exactly
  round and `D` is not `c² I`.
- N4 no `cyc`: `D = diag(c², c²+1, c²)`.
- N5 no `refl`: `D = c² I + b (J − I)`, cyclic and symmetric, not round: the case WEAK_LINKS.md's third option names
  as what "would hurt", and the shape of `KeptLeak.end_form`.

**TIGHT's witnesses**, all at `ZE = ZB = 1`, fixed rationals, the other four bounds 0:
- T-eps: `eps = 1/10`, `x/t = 11/10`, `D = (11/10) I`. Entry `1/10 = c² eps`. Ratio 1.
- T-da: `da = 1/10`, `x/t = 1`, `D = (11/10) I`. Ratio 1.
- T-dc: `dc = 1/10`, `x/t = 1`, `D = diag(1, 11/10, 1)`. Ratio 1.
- T-ds: `ds = 1/10`, `D = I + (1/20) A`. `quad` is round, `cyc` exact, entry `1/20 = ds/2`. Ratio 1.
- T-dr: `dr = 1`, `D = I + (7/20)(J − I)`. `refl` holds because `|k|² ∓ (7/5) k₀(k₁+k₂)` is a positive form (leading
  minors `1`, `51/100`, `1/50`). Entry `7/20` against `dr/2 = 1/2`. Ratio `7/10`.
- T-mix (a reader's, with `dr = 0`; not one of the five terms, reported beside them): `ds = 1/10`, `dc = 1/5`,
  `D = [[1, 1/20, −1/20], [−1/20, 1, 1/4], [1/20, 3/20, 1]]`; `D₁₂ = 1/4 = ds/2 + dc = coneBound`. Ratio 1 on the
  off-diagonal branch.

All are pencil constructions. Two readers checked N1 to N5 and T-mix by hand; the author checked T-dr's minors and
W1's by hand in the mend. No machine has checked any.

## 9. The second instrument, made separately

`conformance/unify/b16a_runs/cone_within_search.mjs`, Node, written by a different agent who is given ONLY the two
code blocks of sections 3.1 and 3.2 (the definitions and the signature) and the family list below: not the pencil
lines, not section 4, not section 8's witnesses, not the Lean proof. It draws `D`, `t`, `x`, `ZE`, `ZB`, computes for
what it drew the least bound of each of the five residuals (for `refl` the author works out the least bound; one way
is to maximise over `k` numerically and then confirm the value exactly; no formula is handed over), evaluates
`coneBound`, and reports for each family the count of draws, the count of violations confirmed in exact rationals,
and the largest ratio of an entry of `D − c² I` to `coneBound`.

The families, fixed here so the sampling is not the author's choice (`u`, `v`, `w` drawn uniformly and at the ends of
their ranges, both signs; `c² = ZB/ZE` drawn in `[1/4, 4]`, including `4`):
- F1 uniform: nine entries uniform in `[−2c², 2c²]`, `x/t` uniform in `(0, 4c²]`.
- F2 scalar: `D = a I`, with `x/t = a` (only `cross` nonzero) and with `x/t = c²` (only `axis` nonzero).
- F3 one diagonal entry: `D = diag(c², c² + u, c²)` and its two turns.
- F4 antisymmetric: `D = c² I + u N` for every antisymmetric `N` with entries in `{−1, 0, 1}`.
- F5 symmetric off-diagonal: `D = c² I + u M` for every symmetric `M` with zero diagonal and entries in `{−1, 0, 1}`.
- F6 single entry: `D = c² I + u E_ij` for each of the nine `(i, j)`.
- F7 sums of two members of F2 to F6 with independent sizes.
- F8 near zero: F1 scaled by `1e-6`.

It answers a different question from Lean's (it searches, it does not prove). **Read S**: the number of confirmed
violations of the staked `coneBound`, over all families and seeds. S = 0 is agreement; S ≥ 1 is MAIN's I4 once
confirmed by hand. Its largest ratios are reported beside rule TIGHT and decide no rule. Its planted faults (G6), each
of which must be convicted by a named family with its count: `coneBound` halved (F2, F3); the `δ_cyc` term removed
from both branches (F3); `c²` replaced by `1` at `ZB/ZE = 4` (F2 with `x/t = a`).

The reader-side check, by a person or a fresh agent: section 3.2's signature against the GANTT row's words, and the
table of section 6 against `ContactEndToEnd.lean:101` to `108`.

## 10. Runs, surprises, cost

Three runs of a deterministic check, varying what should not matter: run 1, CI's Lean job from its caches; run 2, the
file alone on a named machine with `leanprover/lean4:v4.14.0`, the pinned Mathlib and room for it; run 3, a second CI
run of the same commit on a fresh runner. The workflow's caches are switched on in `verify.yml` itself (lines 83 to
84) and this lane does not edit the workflow, so "caches off" is not one of the runs. The second instrument runs 3
times with 3 seeds, the seeds printed. The runs made must give the same answers; a difference between them is itself
NOT-DECIDED. A run that is not made is named in the result, and the rules are read from the runs made and marked
"1 of 3" or "2 of 3"; a missing run does not by itself make a rule NOT-DECIDED.

CI runs on a push. This lane commits and does not push, so run 1 is made when the branch is landed by whoever lands
it; until then every rule reads NOT-DECIDED and the Lean is "written, unchecked". Run 2 has no machine today: this
Mac has the toolchain and neither a built Mathlib nor the disk for one. Naming one is the research lead's.

A surprise large enough to run again: MAIN REFUTED (the pencil was wrong); the checker accepting `cone_within` while
read S is 1 or more, or the reverse (MAIN's line 2); any plant not convicted; a fourth axiom; G4b finding the exact
theorem under `cone_within`; NEED reading SOME-REDUNDANT (a hypothesis of `cone_iff_cross` would then be redundant in
the exact theorem too); JOINT-CHANGED (a relational number of section 3.3 was wrong); TIGHT reading anything but
TIGHT-BUT-REFL, and above all a checked `dr` witness above `1/√2` or `dr_term_sharp` failing; the runs disagreeing.

Cost: writing `ConeQuant.lean` about 4 hours by estimate (abs inequalities over nine entries, `fin_cases`,
`linarith`, `nlinarith` for the forms; nothing timed); each build within CI's 60 minute cap, not timed here; the
second instrument minutes. No run over one hour is planned. If the first build shows the Lean job over an hour, it
returns to the research lead.

## 11. Seen when this was written (every comparison here is sealed `after` for these)

- The exact theorem and its proof, whole (`ContactEndToEnd.lean:101` to `122`). MAIN's expected answer comes from it.
- Two numeric spot checks by the study's soundness step, 1,000 random draws each: the `(1,1,0)` difference is `4b`
  (deviation 0) and `x/t − ZB/ZE = (ZB/ZE) R_s` (deviation `1.78e-15`). Not proofs. No draw tested `coneBound`.
- The three readers' hand work on draft 1 (taken as generated): the main bound re-derived by each and found right;
  N1 to N5 found to hold; `within_gives_cross`, `quad_within`'s factor 3 and `cone_within_spread` found right; the
  off-diagonal branch attained at `dr = 0` in exact rationals (T-mix); the `dr` supremum `1/√2` and the sharper
  off-diagonal value. So MAIN, NEED and TIGHT's expected answers are no longer blind to hand arithmetic; they are
  still unchecked by any machine.
- The author's hand work in this mend: J5 to J11's algebra, T-dr's and W1's positive forms by their leading minors,
  G7's numbers. Nothing was run.
- Sizes on record, none of them the theorem's own residuals, none used for a bar: axis spread of a price `2.19e-2`
  (light), `7.12e-4` (electron), HAND-6, `lambda = 1`, bar missed; two-walker poles at `L = 6` under an amendment made
  after the first report: sphericity `0.059 %` to `0.363 %`, two poles' speeds `0.79 %` apart; neutral `c_eff`
  `0.7546 → 0.8285` from `L = 6` to `12`. These are bound-pair poles, not light's.
- `Z_B` on `y` negative at `L = 18` (`-6542`, `-5982`); the turn of the three directions broken at order one on
  RCA-GAUGE-CONE-1's operator; `KeptLeak.end_form`'s `o = −c/3`; the seven slow corners at a third of light's speed.
  They bear on `hb`, on how large `δ_cyc` and `δ_refl` may be, and on who belongs to `S`; on no rule of this stake.
- Nothing was built, sampled or searched for this stake. No sealed record was opened.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | One thing studied alone cannot yield what only a set holds; show one alone can hold the staked quantity, or stake the set. | The GANTT words the theorem for one species and B14a says "tested species by species". With `c` fitted for each species the bound would be met by every species alone and say nothing of ONE cone. Draft 1 then answered it with three lemmas that are true by inspection and with a free pair, which is not B14a's case. | The SHARING is staked (one pair, one `c²`, no index: section 5 items 1, 4, 5); the membership is B14a's. Section 6 separates the free pair from the measured pair. What one alone holds: roundness (its own `δ`), no common speed under a free pair (J1), and under a measured pair one equation between B9 and B10 (J4). What only two hold: `g` (J7, J8, J11) and the pair-free bound (J6). What a member defined from the pair holds: nothing (J3). Rule JOINT is the check of those numbers and G7 shows it can fail; it is said plainly that no rule of B16a tests the walk's set, which is B13's joint read. The no-gos of `RelationalEndToEnd.lean` (`frame_boundary_schedule_one_class` :125, `stationary_mixing_requires_distinct_reductions` :144, `heavyDoublet_comm_det` :158, `rank_one_no_CP` :179) are about mixing and CP under external schedules; this plan searches no one-body or external-schedule space (it is a theorem over free matrices), so none of the four refuses it; a reader checked the same at :125 to :185. |
| M-POPULATION-CHOICE | Declare the population rule; a hand-chosen census makes the population a silent free parameter. | `S` is a type variable, so the theorem passes on any set, and B14a's two members leave out the poles most likely to break the cone. | Section 6 item 1 and J10 (a member at a third of the speed needs `eps ≥ 8/9`). Section 13: B14a declares `S` with its reader and includes every gapless pole under that reader, or gives a named reason for each one left out. Not claimed: that B14a's `S` is complete. |
| M-READER-LEFT-OUT | Name the reader, kept or fresh, and what is dropped with its record (`ReadStack.kept_three_thirds` against `fresh_three_thirds`; `KeptLeak.lean`). | `D_s` is a half-Hessian on one read's state. The axes differ at a fixed start and agree as the mean over the beat's three starts, so `δ_cyc` depends on which read `D` comes from; an averaged `D` has `δ_cyc = 0` built in. | The reader is NAMED (section 2, section 6, the docstring): the forced reader, kept across the beat, turned at every hop, fixed start. What is dropped by the other choice is said with its record: averaging over the three starts drops the fixed-start spread and builds `cyc` in, so B12b reports both and marks the averaged one. `KeptLeak.end_form` is cited as the spine's cyclic, not-round form on the one-read-a-frame carrier. The four `δ` are propositions about the very `D s` in the conclusion, so a residual of another read's `D` does not prove them. No theorem here proves the reader does not matter; none is claimed. |
| M-JOINT-NOT-MEASURED | Readers agreeing one at a time do not answer what they hold together; measure the joint unless a proof shows fewer suffice. | `R_s` joins four numbers from two instruments (B9's `Z_x`, `Z_t`; B10's `Z_E`, `Z_B`); each passes its own gate and the joint is never read. And a bound for each species alone could be taken for the common cone. | "Fewer suffice" is claimed for the MATRICES only: given per-member bounds against one shared pair, the set's matrices lie within `f_s` of one `c² I`, with no cross-species read of `D` (`cone_within_spread`). For the READS nothing is discharged: each `eps_s` is valid only as a bound on the joint `R_s` of one run with one read of the pair (docstring; MAIN's "means"; section 13 makes B13 output `R_s` as one number from that run). J9 says the pair's error is common to all `R_s`. Section 16 says nobody has measured `R_s` or any `D_s`. |
| M-JOINT-PASS-REGION | A conjunction never shown satisfiable is a stake that cannot be met. | Five residual hypotheses, never shown to hold together with every bound positive. | G5's W1: all five at once on `Fin 2`, every bound positive, in rationals. |
| M-INEQUALITY-READ-AS-EQUALITY | A bound stated as an equality claims more than the proof. | B16 "discharges cross through B16a" and F10c restates `contact_end_to_end` "with cross proved", while B14 delivers a bound; `rca_end_to_end` takes the exact `EffectiveCone`. | The conclusion is a new predicate, `EffectiveConeWithin`; section 6's last row and section 13 say no `ε, δ > 0` gives `EffectiveCone`; rule ZERO names the equality case. |
| M-BOUND-HYPOTHESIS-UNMET | A gate must admit only what the theorem's hypotheses cover; citing a theorem is not constructing its hypotheses. | `he`, `hb`, `ht` listed as discharged "through B16a"; upstream gates admitting residuals the theorem was not proved for; `δ_symm` taken from a dispersion that cannot see it. | Section 6 says which hypotheses stay exact and that `symm` is by construction only; the theorem holds for all residual values, so no range can be exceeded. The hypotheses this run CONSTRUCTS are those of W1, W2 and the T witnesses, on rational matrices; it constructs none on a walk, and says so. |
| M-SPINE-UNREAD | Read the spine first; do not test what it proves. | Proving a cone bound unrelated to `cyclic_symm_entries`, `cyclic_reflection_forces_isotropy`, `cone_iff_cross`; missing `KeptLeak.end_form`. | Section 0; rule ZERO requires the exact direction back from the new theorem, with G4b; G0. |
| M-BAR-FROM-THE-READ | A bar never comes from the read it grades. | Taking `ε`, `δ` from the `0.059 %`, `0.79 %`, `2.19e-2` already seen. | Section 7: no numerical `ε`, `δ` or `F` is staked; the tolerance is listed underived. |
| M-FLOOR-UNSTAKED | Every quantity a clause reads has its own floor. | `R_s` is a ratio with a difference of products above. | `cross_from_parts`, on the joint numerator of one run. |
| M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS | A control states its failing outcome; a verifier states its work count. | Gates that were the outcome under another name (draft 1's G3 and NEED, G6 and REFUTED, JOINT's three lemmas); a theorem over an empty `S`; an `f` true of every matrix. | Section 4's first paragraph: gates on the instrument, reads on the outcome; every answer of every rule is reachable. G1's plant must exit nonzero; G5's count and its empty plant; G7 for JOINT; rule TIGHT. |
| M-PLANT-OBS, M-PLANT-SECTOR | A plant is made for this instrument and is nonzero in the sector it acts on. | False variants that fail for a reason other than the term removed; a sampler too weak to see its plant. | Section 8: each plant changes one term; section 9: each plant names the family that must convict it, with its count. |
| M-REGIME, M-WORD-NAMES-THE-WRONG-QUANTITY | Every number carries its regime; a noun names the right kind of quantity. | `ε` relative and `δ` absolute mixed; `t`, `x` read as speeds; a finite-`L` residual read as the limit's; `c²` read as a true speed when it is the read ratio. | Section 3.1's units column; section 2 (pointwise, the speed an argument, the read ratio); `f` written with `c²`. |
| M-SCREEN-SCOPE-UNSTATED | "Not on the record" is a statement about the trees searched. | Saying no bound exists. | Section 0 names the trees searched. |

Considered and judged not to apply, each with its reason: M-BARE-CHARGE (the word "charged" names B14a's pole; no
charged pair is built); M-VOLUME-SCALE, M-HOMOG, M-DEVICE-CLASS (no grid, no graph, no device: a theorem on reals);
M-REFEREE-FIT-FORM (no extrapolation here; B14's); M-RETRODICTION-AS-PREDICTION (section 11 seals what was seen as
`after`); M-EXIT-DISCRIMINATOR (no iteration); M-STALE-INSTRUMENT (the toolchain and Mathlib revision are pinned by
`lean/lean-toolchain` and `lean/lakefile.toml`).

## 13. Which later task takes which outcome

- MAIN PROVED-AS-STATED: B12a owes `δ_axis` and `δ_symm = 0` by construction; B12a and B12b owe `δ_cyc` and `δ_refl`
  of the fixed-start forced reader's `D_s`, with the three-start average beside them marked built in; B13 → B14 owe
  `ε_s` for every member of B14a's `S`, each as ONE number `R_s` from one joint run (same state, `L`, reader, units,
  one read of the pair for all members), with the pair's error carried into every `ε_s` together, the same draw for
  all `s`; B16 instantiates `cone_within` and concludes `EffectiveConeWithin`. B16 does NOT conclude `EffectiveCone`,
  so `contact_end_to_end` and F10c are not met by measurement: either they are restated on `EffectiveConeWithin` (a
  change to the end theorem, the research lead's ruling), or B14 takes its other branch, "derive it from a symmetry",
  and the exact theorem is used.
- MAIN PROVED-ADDED: the added binder goes to a task: K2 to B14a, K4 to B12a, K5 to B9 and B10, K3 to no one (it
  changes the sizes B12b and B13 must deliver).
- MAIN REFUTED: no bound of the staked form is on record; the replacement recorded beside it, if any, is restaked as
  B16a's; B16 goes by the exact route until then.
- JOINT-AS-STATED, the obligations on B14a and B16 (they hold under every answer of JOINT; the rule fixes the
  numbers):
  1. B14a declares `S` together with its reader, and includes every gapless pole under that reader (on the reader
     with one read a frame, the seven corners at a third of light's speed), or gives a named reason for each pole
     left out.
  2. No member's `x`, `t` or `D` is defined from `ZB/ZE` (J3). The pair is read from the transverse response apart
     from the members (B8, B10).
  3. B14a says which case of section 6 it is in. With the pair measured apart: one matter member read apart from
     `ZB/ZE` is the test, and the set's cross content is one equation between B9 and B10, plus a second only if the
     transverse pole's own dispersion is read apart from B10's coefficients. With the pair not read apart from the
     members: two or more members read apart from each other and from the pair, and the test is J6's pair-free
     quantity.
  4. The set statement is read against one `F` (`cone_within_uniform`), M4's tolerance, underived.
- JOINT-CHANGED: the changed number replaces the staked one in items 1 to 4; nothing else moves.
- NEED SOME-REDUNDANT: the redundant binder is dropped from B16's list and from the audit page's CC table, by the lead.
- TIGHT-BUT-REFL or LOOSE: upstream bars derived from `coneBound` are safe; on the loose term they are stricter than
  needed by the reported factor (`√2` on `δ_refl` by the pencil).
- Any rule NOT-DECIDED: nothing moves.

## 14. Taken as generated, for the strengthening pass

Stood on as they stood when generated; each exists where named, none was re-derived or re-judged here.

- `ContactEndToEnd.cone_iff_cross` :101, `contact_end_to_end` :142, `independent_stiffness` :128;
  `RelationalEndToEnd.EffectiveCone` :538, `rca_end_to_end` :588 and the four no-gos; `FinalThree.cyclic_symm_entries`
  :88, `cyclicQuad` :112, `cyclic_reflection_forces_isotropy` :144. Same blobs as origin/main fd430a56, no `sorry`, no
  `axiom` by grep; CI's build of that commit not fetched. Limit carried: exact equalities only, every hypothesis
  supplied.
- `KeptLeak.end_form` :105, `KeptLeak.kept_fixed` :135, `ReadStack.kept_three_thirds` :55, `fresh_three_thirds` :71
  (the files have no diff against fd430a56); CLAUDE.md's paragraph "The read's reader is forced".
- steelman.l58.cone_iff_cross, steelman.l59.independent_stiffness, steelman.l105.rca_end_to_end (forward records, no
  comparison on any).
- conformance.unify.rca_contact_tier.s3_3 and s3_4, papers.v.s3, conformance.unify.rca_causal.s2_6 (open conclusions,
  no comparison; s3_4's use to A12 waits for a person, which does not touch its use here).
- conformance.unify.generations1.s4, papers.ii.s2, conformance.unify.rca_gauge_cone1.s2_3 and s1_3,
  conformance.unify.hand6.s2 (rule missed), conformance.unify.effective_cone1.s5 (qualified; sealed after for its
  numbers), conformance.unify.effective_cone2.s2: used only in sections 0 and 11 as what has been seen.
- `END_TO_END_AUDIT_M4.md:255` to `264` and `282` to `322`, GANTT.md:159 to 168, `WEAK_LINKS.md:362` to `384`: a draft
  plan and readers' pages, unreviewed by a person. B14a's `Species` is a proposal in a code block, not in the Lean
  tree.
- `conformance/gravity/MISFITS.md:14`, `:34`, `:96` to `:98`: registry rows in this worktree; `:96` to `:98` are
  absent from origin/main and armed by no keyword of the audit.
- Section 3.2's and 3.3's pencil lines, section 4's tightness argument and the readers' hand checks of them: by hand,
  unchecked by any machine. A reader's sharper off-diagonal value (section 3.4 item 7).

## 15. Not stood on

- not stood on: `lean/CIRISHolon/DerivedBars.lean` (`one_speed_cell` and its neighbours), unchecked: a draft off
  origin/main that no checker has run. Nothing here depends on it.
- not stood on: `conformance/unify/DERIVED_BARS.md:37` to `43`, misread in draft 1: those lines record a bar set from
  the instrument, not a derivation. The citation is withdrawn (section 7).
- not stood on: conformance.unify.generations1.s3, changed: the stake its comparison names by digest differs in the
  tree today. Section 0 uses s4.
- not stood on: conformance.unify.rca_gauge_cone1.s0 with rca_kernel_bridges.s0, disputed: the scoring of its
  comparison is on a disputed list. Only "the speed comparison reads NOT-READ" is repeated, which the dispute does
  not deny.

Nothing staked depends on any of the four.

## 16. Not claimed

- That the cone holds, on any walk, at any `L`, for any species. No `D_s`, no `Z_x`, `Z_t`, `Z_E`, `Z_B` of the
  theorem and no symmetry residual in its terms has been read by anyone; the joint `R_s` has never been measured; no
  record reads the transverse pole.
- That any rule of B16a tests the relational content on the walk. Rule JOINT checks arithmetic about pairs and
  members; whether the walk's set holds one cone is a joint read, B13's.
- That B14a's `S` needs two or more matter members. That holds only under a free pair. Under a pair measured apart,
  one matter member is the test.
- That B14a's `S` as drafted holds more than one cross equation of content. Whether the transverse member's `x`, `t`
  are read apart from `ZB/ZE` is on no record searched.
- That B14a's `S` is the right set or is complete. The seven slow corners of the one-read-a-frame reader are not in
  it and are not excluded with a reason.
- That the set statement has content without one common `F`. A member with a large `eps_s` meets it for free; `F` is
  underived.
- That the members' `eps_s` are independent. One read of the pair enters every `R_s`; its error is common (J9).
- That `f` includes the pair's own error. `c²` is the read `ZB/ZE`, not a true speed.
- That the joint of the READS is discharged. "Fewer suffice" is claimed for the matrices only.
- That `δ_symm` can be read. A dispersion sees `(D + Dᵀ)/2`; `symm` is by construction or not at all.
- That `δ_cyc` of a `D` averaged over the three starts is a measurement. It is built in.
- That the residuals are small. The record says `cyc` is broken at order one on one operator and at a fixed start, and
  the spine's one-read-a-frame form is cyclic and not round.
- That `c` is derived. `c² = ZB/ZE` is an argument.
- That `x`, `t`, `ZE`, `ZB`, `D` of an instantiation come from one read, one state and one set of units: B15a, B17b,
  B13, B16.
- That the reader does not matter to `D_s`.
- That `EffectiveCone`, `rca_end_to_end`'s premise or `contact_end_to_end`'s conclusion is met by a measured bound.
- That `coneBound` is the least bound (its `dr` coefficient is loose by `1/√2` on the pencil), that the off-diagonal
  branch is never attained (it is, at `dr = 0`), or that the entrywise norm is the right one for M4.
- That the expected answers of MAIN, NEED and TIGHT are blind. Three readers and the author worked them by hand.
- That the second instrument's largest ratio measures tightness. It depends on the families drawn and decides no rule.
- That `#print axioms` shows which theorems a proof uses. It does not; G4b does that.
- That three runs will be made. Run 2 has no machine today.
- That any of this is proved: until a checker builds it, the Lean is written and unchecked, and every rule reads
  NOT-DECIDED.
- Any numerical `ε`, `δ` or `F`.

## 17. What the result banks

For each rule: its answer and the reads it took (I1 to I4, S, G4's class, G4b's walk), the commit of
`ConeQuant.lean`, CI's run with the audit's sweep count, the `#print axioms` output for each of the 35 named
declarations that is in the file, the names of the missing ones, the second instrument's 3 seeds with counts,
violations and largest ratio for each family and each plant, and which of the 3 runs were made. A result written
before run 1 says "written, unchecked" in its `when`.

## 18. What the three readers' holes changed (draft 1 → draft 2)

| hole | change |
|---|---|
| MAIN could read only PROVED-AS-STATED or NOT-DECIDED; G6 could not give REFUTED; branches overlapped | Section 4: gates on the instrument, reads I1 to I4 and S on the outcome; REFUTED read before PROVED-ADDED, with the replacement beside it; G6 keeps only its plants |
| TIGHT's expected answer false on paper; T2 and "largest rational" undefined | TIGHT restated term by term with fixed rational witnesses; expected TIGHT-BUT-REFL; `dr_term_sharp` added; T-mix recorded; the `1/2` edge said to be picked with `1/√2` in view |
| G4 compared only the signature | G4 compares the four definitions too; plant `2 * c2 * eps` |
| "no call to `cone_iff_cross`" checked by `#print axioms` | G4b: a walk of transitive constants, with a plant through a helper lemma |
| NEED was G3 renamed | N1 to N5 moved out of G3 into NEED's reads; SOME-REDUNDANT reachable; the pencil's expectation said |
| The relational misfit answered by lemmas that cannot fail, on a free pair | J1 to J11; free pair against measured pair; `g`; J3 for a member defined from the pair; J9 for the common error; J10 for the slow member; G7; section 6 and 13 rewritten; JOINT's limits said plainly |
| The reader not named | Sections 2, 6, 13 and the docstring name the forced reader at a fixed start and what averaging drops; `KeptLeak.end_form` cited |
| "The SET is staked" | Reworded: the sharing is staked, the membership is B14a's; M-POPULATION-CHOICE; J10 |
| "CONE-WITHIN is the proof that fewer suffice" | Limited to the matrices; the joint run required in MAIN's "means", the docstring and section 13 |
| "9 staked theorems" | 35 declarations listed by name; G0 extended to the audit file |
| G1's and G5's plants could convict nothing | G1: a false statement with the true proof's script must exit nonzero. G5: a count script and an empty plant |
| The second instrument not blind, sampling weak | Its author gets the two code blocks and the family list only; families F1 to F8 fixed; each plant names its family |
| Runs 2 and 3 had no machine | Section 10: runs named, a missing run marks the read "n of 3" |
| `DERIVED_BARS.md:37` to `43` miscited; `verify.yml:74` | Citation withdrawn; line 75 |
| K1 a dead branch; NOT-DECIDED cell differed from the summary | K1 retired with its reason; the clause is inside MAIN's line 6 |
| `symm` cannot be read from a dispersion | Section 6 CC5, section 13, not claimed |

Kept against an objection, with the reason: `lone_cross_free` and `pair_common_iff` stay (J1, J2). They are true by
inspection, as the readers say, and that is their use: they are the free-pair half of section 6, and J11 needs J1.
They no longer carry the rule's meaning alone.

misfits: M-LONE-READ-FOR-A-JOINT, M-POPULATION-CHOICE, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-JOINT-PASS-REGION,
M-INEQUALITY-READ-AS-EQUALITY, M-BOUND-HYPOTHESIS-UNMET, M-SPINE-UNREAD, M-BAR-FROM-THE-READ, M-FLOOR-UNSTAKED,
M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS, M-PLANT-OBS, M-PLANT-SECTOR, M-REGIME, M-WORD-NAMES-THE-WRONG-QUANTITY,
M-SCREEN-SCOPE-UNSTATED, M-BARE-CHARGE, M-VOLUME-SCALE, M-HOMOG, M-DEVICE-CLASS, M-REFEREE-FIT-FORM,
M-RETRODICTION-AS-PREDICTION, M-EXIT-DISCRIMINATOR, M-STALE-INSTRUMENT (section 12 gives each its row or its reason)

plants: G0's copy of the audit file with `planted_gap` deleted; G1's `ConeQuantHalved.lean`; the audit file's own
`planted_gap` (G2); G4's three copies; G4b's `cross_gives_cone_again_via_exact`; G5's `EmptyInstance.lean`; the three
of section 9 (G6); G7's doubled `g`; each on the hypothesis set of `cone_within` or of the statement it bends, nonzero
in the one term it changes; each states the outcome that fails beside it.

witness: `CIRISHolon.ContactEndToEnd.cone_iff_cross` (the exact theorem this relaxes; MAIN, ZERO)
witness: `CIRISHolon.FinalThree.cyclic_symm_entries` (ZERO, `quad_eq_cyclicQuad`)
witness: `CIRISHolon.FinalThree.cyclic_reflection_forces_isotropy` (the vector `(1,1,0)`; MAIN, N5)
witness: `CIRISHolon.RelationalEndToEnd.EffectiveCone` (the equality case; ZERO)
witness: `CIRISHolon.ContactEndToEnd.independent_stiffness` (JOINT: the pair is not fixed by a species)
witness: `CIRISHolon.ContactEndToEnd.contact_end_to_end` (the consumer; section 13)
witness: `CIRISHolon.KeptLeak.end_form` (a cyclic, symmetric, not-round form on the one-read-a-frame carrier; N5, `refl`)
witness: `CIRISHolon.KeptLeak.kept_fixed` (the slow corners' speed, a third; J10, the membership of `S`)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the forced reader; section 2)
