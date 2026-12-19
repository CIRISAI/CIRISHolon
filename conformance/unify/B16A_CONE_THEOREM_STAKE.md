# B16a: the cone theorem with residuals (CONE-WITHIN). DRAFT, not frozen

DRAFT 1. Not frozen, no Lean written, nothing built, nothing run. Written 2026-12-18 by the forward study of GANTT
task B16a, from the Lean on main (`ContactEndToEnd.lean`, `FinalThree.lean`, `RelationalEndToEnd.lean`, each the same
bytes as origin/main fd430a5648037040700b8c19ed79640cc2976e0a), the draft GANTT rows B12a to B16, the audit page
`END_TO_END_AUDIT_M4.md` and the misfit registry. It has been read by no one but its author. It changes nothing frozen
and moves no row. This is a stake for a Lean theorem, not for a kernel read: the instrument is the proof checker, and
the proof checker is CI's, because Lean is not installed on the machine this was written on.

## The stake block

```
task: B16a
experiment: cone.b16a.quantitative
campaign: 44
status: draft 1, not reviewed, not frozen
frozen_at: at freeze
rule.MAIN.quantity: whether cone_within, with the signature of section 3.2 and f = coneBound of section 3.1, is accepted by CI's Lean build and axiom audit
rule.MAIN.answers: NOT-DECIDED | PROVED-AS-STATED | PROVED-ADDED (kind K1 to K5 named) | REFUTED
rule.MAIN.expected: PROVED-AS-STATED
rule.MAIN.chance: missing: the research lead rules no chances on this lane
rule.ZERO.quantity: whether at all residuals 0 the new statement gives EffectiveCone and the cross-to-cone direction of cone_iff_cross, proved from cone_within
rule.ZERO.answers: NOT-DECIDED | ZERO-RECOVERED | ZERO-ADDED (kind named) | ZERO-LOST
rule.ZERO.expected: ZERO-RECOVERED
rule.ZERO.chance: missing: the research lead rules no chances on this lane
rule.JOINT.quantity: whether one species with a free gauge pair holds the common speed (lone_cross_free), and what two members hold together (pair_common_iff, cone_within_spread)
rule.JOINT.answers: NOT-DECIDED | SET-NEEDED | LONE-ENOUGH | JOINT-PART (which of the 3 checked)
rule.JOINT.expected: SET-NEEDED
rule.JOINT.chance: missing: the research lead rules no chances on this lane
rule.NEED.quantity: how many of the 5 residual hypotheses (cross, axis, symm, cyc, refl) have a checked counterexample when dropped
rule.NEED.answers: NOT-DECIDED | ALL-NEEDED (5 of 5) | SOME-REDUNDANT (those named)
rule.NEED.expected: ALL-NEEDED
rule.NEED.chance: missing: the research lead rules no chances on this lane
rule.TIGHT.quantity: the largest checked ratio of an entry of D_s - c^2 I to coneBound over witnesses that meet every hypothesis, on each of the 2 branches of the max
rule.TIGHT.answers: NOT-DECIDED | TIGHT-EXACT (ratio 1 on both branches) | TIGHT-WITHIN-2 (ratio at least 1/2 on both, below 1 on one) | LOOSE (below 1/2 on a branch)
rule.TIGHT.expected: TIGHT-WITHIN-2
rule.TIGHT.chance: missing: the research lead rules no chances on this lane
runs: 3
varied: run 1 CI's Lean job on the whole library from its caches; run 2 the file alone (lake env lean CIRISHolon/ConeQuant.lean) on a second machine with the pinned toolchain; run 3 a fresh checkout with an empty .lake and the Mathlib cache fetched again
rerun: CI's job "Object contract (Lean)" of .github/workflows/verify.yml on the commit (its build and lake env lean Audit/AxiomAudit.lean); by hand from lean/: lake env lean CIRISHolon/ConeQuant.lean; then node conformance/unify/b16a_runs/cone_within_search.mjs
cost: writing the Lean about 3 hours by estimate, not timed; each build run within CI's cap of 60 minutes (.github/workflows/verify.yml:74); the second instrument minutes; no run over one hour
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
`2.19e-2` and the electron's by `7.12e-4` at `lambda = 1` (its bar G-Z6 missed); a price, not `D_s`. The one read of
`Z_B` is negative on `y` at `L = 18` (G-GC2 red), from a run that reads NOT-READ. No `D_s` as nine entries, no `Z`
scalar of the theorem and no symmetry residual in the theorem's own terms is in any record searched.

## 1. The question

GANTT B16a: prove the cone theorem with residuals. What exactly are `R_s`, `D_s`, the symmetry residuals and `f`; which
binders of `cone_iff_cross` and `contact_end_to_end` does it let B16 discharge; and does the species set `S` of B14a
enter. M4's claim is one cone for every relevant species together, so the question carries a second one: is the cone
held by one species alone, or only by the set.

## 2. The thing studied, and its edges

The thing studied is a statement about real numbers: for each `s` in a type `S`, a real 3 by 3 matrix `D s`, two reals
`x s`, `t s`, and two reals `ZE`, `ZB` shared by all `s`. Nothing else. Its edges:

- It is not a statement about a walk. `D`, `t`, `x`, `ZE`, `ZB` are free variables; nothing in this stake defines them
  from `U_RCA`, a pole or a read. That link is B12a's (the half-Hessian), B9's, B10's and B13's.
- It is pointwise: it holds at each `L`, each state, each read, and in a limit alike. It says nothing about a limit
  existing (B14's).
- The speed is an argument: `c² = ZB/ZE`. The theorem bounds the distance of each `D s` from that given `c² I`. It
  cannot fix `c` (papers.v.s3; `independent_stiffness`).
- The thing named is the thing checked only if the theorem CI accepts carries the signature of section 3.2 byte for
  byte; gate G4 compares them.

## 3. The intended statement

To be written in a new file `lean/CIRISHolon/ConeQuant.lean`, namespace `CIRISHolon.ConeQuant`, importing
`CIRISHolon.ContactEndToEnd`, with one import line added to `lean/CIRISHolon.lean`. No existing file is edited.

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
that already presupposes exact `symm` and `cyc`; with residuals that form is not the pole's.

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

The pencil derivation (the author's, made with the exact theorem in view, unchecked by any machine; it is what the
run tests). `x/t − ZB/ZE = (ZB/ZE) R_s`, the division step `cone_iff_cross` uses, so `|D₀₀ − c²| ≤ δ_axis + c² ε`.
`cyc` at `(0,0)` and at `(2,2)` carries that to `D₁₁` and `D₂₂` with one `δ_cyc` each. `refl` at `k = (1,1,0)` reads
`2|D₀₁ + D₁₀| ≤ 2 δ_refl`, the same vector `cyclic_reflection_forces_isotropy` uses, and at `(1,0,1)` the same for
`D₀₂ + D₂₀`; with `symm`, each of those four entries is within `(δ_refl + δ_symm)/2`. `cyc` at `(0,1)` and `(1,0)`
carries that to `D₁₂` and `D₂₁` with one `δ_cyc`.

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
    -- proved from cone_within, quad_eq_cyclicQuad and within_zero_iff, with no call to cone_iff_cross

-- the converse, so the reduction is two-sided with residuals
theorem within_gives_cross {S : Type*} (D) (t x) (ZE ZB) (g da : S → ℝ) (he hb ht)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (cone : EffectiveConeWithin D (Real.sqrt (ZB / ZE)) g) :
    ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ (g s + da s) * ZE / ZB

-- the form the dispersion reads
theorem quad_within (hyps of cone_within) : ∀ s k,
    |quad (D s) k - (ZB / ZE) * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)| ≤
      3 * coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)

-- the read's side (M-FLOOR-UNSTAKED): numerator and denominator floored apart
theorem cross_from_parts (x t ZE ZB eta m : ℝ) (hm : 0 < m) (hden : m ≤ ZB * t)
    (hnum : |x * ZE - ZB * t| ≤ eta) : |crossResidual x t ZE ZB| ≤ eta / m

-- one bound for the whole set, with no Fintype and no Nonempty
theorem cone_within_uniform (hyps of cone_within) (F : ℝ)
    (hF : ∀ s, coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s) ≤ F) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE)) (fun _ => F)

-- rule JOINT
theorem cone_within_spread (hyps of cone_within) : ∀ s s' i j,
    |D s i j - D s' i j| ≤ coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s)
                          + coneBound (ZB / ZE) (eps s') (da s') (ds s') (dc s') (dr s')
theorem lone_cross_free (x t : ℝ) (hx : 0 < x) (ht : 0 < t) :
    ∃ ZE ZB : ℝ, 0 < ZE ∧ 0 < ZB ∧ x * ZE = ZB * t
theorem pair_common_iff (x₁ t₁ x₂ t₂ : ℝ) (h₁ : 0 < x₁) (h₂ : 0 < t₁) (h₃ : 0 < x₂) (h₄ : 0 < t₂) :
    (∃ ZE ZB : ℝ, 0 < ZE ∧ 0 < ZB ∧ x₁ * ZE = ZB * t₁ ∧ x₂ * ZE = ZB * t₂) ↔ x₁ * t₂ = x₂ * t₁
```

Rules NEED and TIGHT are theorems of the form `∃ D t x ZE ZB …, (the kept hypotheses) ∧ (the conclusion fails)` and
`∃ …, (all hypotheses) ∧ (an entry of D − c² I ≥ ratio · coneBound)`, with rational witnesses; section 8 lists them.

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
   number. HAND-6 saw the two species' axis spreads about 30-fold apart.
6. **`axis` exact or within `δ_axis`.** Chosen: within `δ_axis`; at `δ_axis = 0` it is the exact binder, B12a's link
   of `D` to the half-Hessian.

## 4. The rules

Read in this order; a red gate of section 8 makes every rule NOT-DECIDED. Exactly one answer for each rule.

**MAIN.** NOT-DECIDED: G1 to G4 not all green (no build was made, the build did not finish within CI's cap, the
toolchain or Mathlib failed, or the signature differs from section 3.2). PROVED-AS-STATED: `cone_within` with the
signature of section 3.2 and `coneBound` of section 3.1 is in the library CI builds, and the axiom audit passes on it.
PROVED-ADDED: it is not, and a theorem that differs from section 3.2 only by an addition of one of these kinds is,
with the kind named in the result: K1 the residual numbers assumed nonnegative; K2 `S` assumed nonempty or finite; K3
a constant in `coneBound` made larger (the same six arguments, the same two branches); K4 a further symmetry
hypothesis (three reflections, or one of `symm`, `cyc` kept exact); K5 positivity given as margins (`m ≤ ZE` and the
like) in place of `0 <`. REFUTED: neither, and a counterexample is exhibited: rationals `D`, `t`, `x`, `ZE`, `ZB` and
residual bounds that meet every hypothesis of section 3.2 with an entry of `D s − c² I` larger than `coneBound`,
checked in Lean or found by the second instrument and confirmed by hand arithmetic in the result. Anything else (a
changed form of `f`, a changed residual definition) is NOT-DECIDED here and a new comparison under an amendment,
sealed after.

**ZERO.** ZERO-RECOVERED: `within_zero_iff`, `quad_eq_cyclicQuad` and `cross_gives_cone_again` pass G1 and G2, the last
with no call to `cone_iff_cross` (G4 greps its proof term's dependencies with `#print axioms` and the source for the
name: 0 occurrences). ZERO-ADDED: they pass only with an added hypothesis, named. ZERO-LOST: at zero residuals
`cone_within` does not give the cross-to-cone direction, with the reason. NOT-DECIDED as in MAIN.

**JOINT.** SET-NEEDED: `lone_cross_free`, `pair_common_iff` and `cone_within_spread` all 3 pass G1 and G2: one matter
species with a free pair always meets `cross`, so alone it holds no common speed; two members hold `x₁ t₂ = x₂ t₁`;
the set within residuals holds the spread `f_s + f_s'`. LONE-ENOUGH: `lone_cross_free` is refuted by a checked
counterexample. JOINT-PART: fewer than 3 pass and none is refuted, the ones that pass named. NOT-DECIDED as in MAIN.

**NEED.** ALL-NEEDED: N1 to N5 of section 8 all pass G1 and G2 (5 of 5). SOME-REDUNDANT: one or more of them is
replaced by a checked proof that the conclusion holds without that hypothesis, those named. NOT-DECIDED: neither for
some hypothesis.

**TIGHT.** From the checked witnesses T1 (diagonal branch) and T2 (off-diagonal branch) of section 8. TIGHT-EXACT:
both attain ratio 1. TIGHT-WITHIN-2: both attain at least 1/2 and one or more attains less than 1. LOOSE: on a branch
no checked witness attains 1/2. NOT-DECIDED as in MAIN. The pencil says the diagonal branch is attained and the
off-diagonal branch is not (the turn ties `D₀₁` to `D₂₀`, and the one reflection bounds
`sqrt((D₀₁+D₁₀)² + (D₀₂+D₂₀)²)`, so `1/√2` of that branch is reachable): hence the expected answer.

## 5. What the theorem must NOT assume

So that the conclusion is not put in by hand. G4 checks each on the source of `cone_within`:

1. No binder mentions `EffectiveCone`, `EffectiveConeWithin`, `Real.sqrt` or a `c`. The speed appears only in the
   conclusion, as `ZB / ZE`.
2. No binder bounds an entry of `D s` against a constant other than through the five residuals.
3. No structure on `S`: no `Nonempty`, `Fintype`, `DecidableEq`, no named species (unless the answer is PROVED-ADDED
   K2, said so).
4. No relation between species other than the shared `ZE`, `ZB`.
5. Nothing ties `ZE`, `ZB` to any `x s`, `t s`. In particular no member of `S` has its `x`, `t` or `D` DEFINED from
   `ZB/ZE`: if the transverse member's `D` is `(ZB/ZE) I` by definition, its conjunct cannot fail and the set's
   content is one equation. The theorem cannot see this; it is a condition on B14a and B16, written in the docstring.
6. No residual is assumed small. For large `δ` the theorem holds and says nothing useful; that is stated.
7. No new `axiom`, no `sorry`, no `native_decide`.

## 6. What it lets B16 discharge, binder by binder, and whether S enters

| binder | in `cone_iff_cross` | under CONE-WITHIN | who owes it |
|---|---|---|---|
| CC1 `he : 0 < ZE` | hypothesis 1 | kept exact; no residual discharges a strict positivity | B10, with a margin |
| CC2 `hb : 0 < ZB` | hypothesis 2 | kept exact; the one read on record is negative on `y` | B10, with a margin |
| CC3 `ht : ∀ s, 0 < t s` | hypothesis 3 | kept exact; with `hb` it makes `R_s` defined | B9, with a margin |
| CC4 `axis` | hypothesis 4 | relaxed to `δ_axis`; exact when `x/t` is defined as the axis slope | B12a |
| CC5 `symm` | hypothesis 5 | relaxed to `δ_symm`; 0 when `D` is a half-Hessian by construction | B12a |
| CC6 `cyc` | hypothesis 6 | relaxed to `δ_cyc` | B12a (bound), B12b (read) |
| CC7 `refl` | hypothesis 7 | relaxed to `δ_refl`, restated on `quad (D s)` | B12a (bound), B12b (read) |
| CC8 `cross` | the iff's right side | relaxed to `ε` on `R_s` | B13 → B14 |
| EC1, EC2 `EffectiveCone` | the iff's left side | NOT given by any `ε, δ > 0`: the result is `EffectiveConeWithin` | the research lead's ruling, section 13 |

So of the eight names in GANTT.md:168, CONE-WITHIN lets B16 replace four exact equalities (`axis`, `symm`, `cyc`,
`refl`) and the cross identity by measured bounds, and leaves three (`he`, `hb`, `ht`) exactly as they are.

**Does `S` enter.** As the range of "for every `s`" and nowhere else. `f` has no argument that depends on `S`: it is
computed for one species from that species' five bounds and the shared `c²`. No hypothesis on `S` is staked, so B14a's
type can be put in as it is; over an empty `S` the theorem holds and says nothing, which G5 guards. What ties the
members is that `ZE`, `ZB` carry no index. The cone as M4 claims it is a statement about the set (the gauge pair and
every member against it); what one member alone can hold is section 12's first row.

## 7. The bars, each derived or listed as underived

- `coneBound` is derived: section 3.2's pencil lines, from `ContactEndToEnd.lean:112` to `114` (the division step) and
  `FinalThree.lean:148` to `150` (the vector `(1,1,0)`). It is the thing under test, not a bar.
- The factor 3 of `quad_within`: derived, `(|k₀|+|k₁|+|k₂|)² ≤ 3|k|²`, section 3.4 item 1.
- `ε` and the four `δ`: NO numerical value is staked. The theorem is for all values. UNDERIVED, for the research lead:
  the tolerance on `‖D_s − c² I‖` that M4 needs. Until it is derived, "B16a's ε" (GANTT.md:166, the audit page) names
  no number. When it is, each upstream bar follows backwards from `coneBound`, in the way
  `conformance/unify/DERIVED_BARS.md:37` to `43` derives the speed lane's bar (that page's Lean file is a draft no
  checker has run; it is a pattern here, not stood on).
- TIGHT's cell edge `1/2`: UNDERIVED, a choice of cell edge for the research lead. The pencil's `1/√2` lies in the
  cell `[1/2, 1)`.
- The second instrument's 1,000,000 samples and its tolerance `1e-9` on a violation: UNDERIVED, affordability. Its
  arithmetic is exact rationals where a violation is reported, so the tolerance decides no answer.

Seen that bears on each answer: section 11.

## 8. Gates, each with its planted fault

A red gate means no rule is read. Planted faults are false variants; each is written as a Lean statement with its
refutation, so that the checker convicts it. The plant's carrier is the hypothesis set of `cone_within`; each plant
is nonzero in the sector the plant acts on, the one residual or term it removes, and zero in the others.

- **G0 the exact spine untouched, EXACT.** `ContactEndToEnd.lean`, `FinalThree.lean`, `RelationalEndToEnd.lean` are
  the same blobs as origin/main fd430a56 after the work. G0 fails if any of the 3 differs.
- **G1 the build.** CI's Lean job builds the library with `ConeQuant` imported by `lean/CIRISHolon.lean` and exits 0;
  by hand, `lake env lean CIRISHolon/ConeQuant.lean` from `lean/` exits 0 (one file at a time, the repository's rule;
  no `lake build` by hand). G1 fails on an exit other than 0.
- **G2 the axiom audit.** `lake env lean Audit/AxiomAudit.lean` exits 0; its sweep count rises by the number of new
  declarations; a named pin `assert_standard_axioms` is added for each of the 9 staked theorems and `#print axioms`
  for each shows only the standard 3 (`propext`, `Classical.choice`, `Quot.sound`) or fewer. G2 fails on `sorryAx` or
  any fourth axiom. Its own planted fault is the audit file's `planted_gap` (AxiomAudit.lean:194), which must still
  be convicted.
- **G3 the planted false variants, 6 of 6 refuted.** Each is a theorem `¬ (∀ …, variant)` or an explicit witness,
  checked by G1 and G2. G3 fails if any of the 6 has no checked refutation; then the staked statement is too weak to
  tell from its false neighbours and MAIN is NOT-DECIDED.
  - N1 no `cross`: `D = 2c² I` with `x/t = 2c²`; residuals 0, every entry of the diagonal off by `c²`.
  - N2 no `axis`: `D = 2c² I` with `x/t = c²`.
  - N3 no `symm`: `D = c² I + A`, `A` the cyclic antisymmetric matrix (`A₀₁ = A₁₂ = A₂₀ = 1`); `quad` is exactly
    round and `D` is not `c² I`.
  - N4 no `cyc`: `D = diag(c², c²+1, c²)`.
  - N5 no `refl`: `D = c² I + b (J − I)`, cyclic and symmetric, not round (the case WEAK_LINKS.md:379 names).
  - N6 the bound halved: `coneBound / 2` in the conclusion, refuted by T1.
- **G4 the statement is the staked one.** The signature of `cone_within` in the file equals section 3.2 after
  whitespace is normalised, and section 5's items 1 to 4 and 7 hold on it by grep: 0 occurrences of each forbidden
  name among its binders. G4 fails on any difference or any occurrence. Planted fault: the same check run on a copy
  with `(h : EffectiveCone D c)` added must report 1 occurrence.
- **G5 the work count (not vacuous).** Two checked instances at `S = Fin 2` with rational entries: W1 meets every
  hypothesis with all five bounds positive (the hypotheses can hold together); W2 is T1. And `within_zero_iff` shows
  `f → 0` gives the exact cone, so `f` is not a bound true of every matrix. G5 fails if W1 or W2 is absent, or if
  the only instances are over an empty type. Planted fault: the instance at `S = Empty` must be reported by the
  result as carrying 0 conjuncts.
- **G6 the second instrument agrees.** Section 9: 0 violations of `coneBound` in 1,000,000 sampled matrices, and its
  own plant convicted. G6 fails on 1 or more violation confirmed in exact rationals (then MAIN is REFUTED if Lean
  agrees, and a surprise if Lean had accepted the theorem).

T1 (diagonal witness): `ZE = ZB = 1`, `x/t = 1 + ε + …`, `D = diag(a, a + δ_cyc, a)` with `a = 1 + ε + δ_axis`,
off-diagonal 0. T2 (off-diagonal witness): `D₀₁ = D₂₀ = r + δ_symm/2`, `D₁₀ = D₀₂ = r − δ_symm/2`,
`D₁₂ = D₀₁ + δ_cyc`, `D₂₁ = D₁₀ + δ_cyc`, with `r` the largest rational the checker accepts under `refl`
(pencil: `r → δ_refl/(2√2)`). Both are pencil constructions, unchecked.

## 9. The second instrument, made separately

`conformance/unify/b16a_runs/cone_within_search.mjs`, Node, written by a different agent from this stake's sections
3.1 and 3.2 only, without sight of the Lean proof or of section 3.2's pencil lines. It draws `D`, `t`, `x`, `ZE`, `ZB`
(uniform and adversarial: near the witnesses, near zero residuals, with one residual large and the rest zero),
computes the five residuals of what it drew as the least bounds that hold (for `refl`, the exact least bound, the
norm `sqrt((D₀₁+D₁₀)² + (D₀₂+D₂₀)²)`, which the author of the script derives again), evaluates `coneBound`, and
reports the largest ratio of an entry of `D − c² I` to it. It answers a different question from Lean's (it searches,
it does not prove), so agreement is 0 violations, and its largest ratio is a second read of TIGHT. Its planted
faults: with `coneBound` halved it must report a violation (it fails if it reports 0); with the `δ_cyc` term removed
it must report a violation; with `c²` replaced by `1` at `ZB/ZE = 4` it must report a violation.

The reader-side check, by a person or a fresh agent: section 3.2's signature against the GANTT row's words, and the
table of section 6 against `ContactEndToEnd.lean:101` to `108`.

## 10. Runs, surprises, cost

Three runs of a deterministic check, varying what should not matter: the runner and its caches (run 1, CI), the file
alone on a second machine with `leanprover/lean4:v4.14.0` and the pinned Mathlib (run 2), a fresh checkout with an
empty `.lake` (run 3). The second instrument runs 3 times with 3 seeds, the seeds printed. All three must give the
same answers; a difference between runs is itself NOT-DECIDED.

CI runs on a push. This lane commits and does not push, so run 1 is made when the branch is landed by whoever lands
it, or on a machine with the toolchain; until then every rule reads NOT-DECIDED and the Lean is "written, unchecked".

A surprise large enough to run again: MAIN REFUTED (the pencil was wrong); Lean accepting `cone_within` while the
second instrument reports a confirmed violation, or the reverse; any planted variant passing; a fourth axiom; NEED
reading SOME-REDUNDANT (a hypothesis of `cone_iff_cross` would then be redundant in the exact theorem too);
TIGHT-EXACT (the pencil's coupling argument was wrong); the three runs disagreeing.

Cost: writing `ConeQuant.lean` about 3 hours by estimate (abs inequalities over nine entries, `fin_cases`, `linarith`;
nothing timed); each build within CI's 60 minute cap, not timed here; the second instrument minutes. No run over one
hour is planned. If the first build shows the Lean job over an hour, it returns to the research lead.

## 11. Seen when this was written (every comparison here is sealed `after` for these)

- The exact theorem and its proof, whole (`ContactEndToEnd.lean:101` to `122`). MAIN's expected answer comes from it.
- Two numeric spot checks by the study's soundness step, 1,000 random draws each: the `(1,1,0)` difference is `4b`
  (deviation 0) and `x/t − ZB/ZE = (ZB/ZE) R_s` (deviation `1.78e-15`). Not proofs. No draw tested `coneBound`.
- Sizes on record, none of them the theorem's own residuals, none used for a bar: axis spread of a price `2.19e-2`
  (light), `7.12e-4` (electron), HAND-6, `lambda = 1`, bar missed; two-walker poles at `L = 6` under an amendment made
  after the first report: sphericity `0.059 %` to `0.363 %`, two poles' speeds `0.79 %` apart; neutral `c_eff`
  `0.7546 → 0.8285` from `L = 6` to `12`. These are bound-pair poles, not light's.
- `Z_B` on `y` negative at `L = 18` (`-6542`, `-5982`); the turn of the three directions broken at order one on
  RCA-GAUGE-CONE-1's operator. They bear on `hb` and on how large `δ_cyc` may be; on no rule of this stake.
- Nothing was built, sampled or searched for this stake. No sealed record was opened.

## 12. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | One thing studied alone cannot yield what only a set holds; show one alone can hold the staked quantity, or stake the set. | The GANTT words the theorem for one species (`|R_s| ≤ ε` gives `‖D_s − c² I‖ ≤ f`) and B14a says "tested species by species". With `c` fitted for each species the bound would be met by every species alone and say nothing of ONE cone. | The SET is staked: the gauge pair `(ZE, ZB)` with every member of `S`, one `c² = ZB/ZE` with no index (section 5 items 1, 4, 5). Rule JOINT proves what one alone holds: roundness (its own `δ`), and NOT the common speed (`lone_cross_free`; `independent_stiffness`, `ContactEndToEnd.lean:128`, already on main). `pair_common_iff` and `cone_within_spread` state what two hold. G5 refuses an instance over an empty type. The no-gos of `RelationalEndToEnd.lean` (`frame_boundary_schedule_one_class` :125, `stationary_mixing_requires_distinct_reductions` :144, `heavyDoublet_comm_det` :158, `rank_one_no_CP` :179) are about mixing and CP under external schedules; this plan searches no one-body or external-schedule space (it is a theorem over free matrices), so none of the four refuses it; checked by reading their statements, taken as generated. |
| M-READER-LEFT-OUT | Name the reader, kept or fresh, and what is dropped with its record (`ReadStack.kept_three_thirds` against `fresh_three_thirds`; `KeptLeak.lean`). | `D_s` is a half-Hessian on one read's state. The axes differ at a fixed start and agree as the mean over the beat's three starts (WEAK_LINKS.md:362 to 384), so `δ_cyc` depends on which read `D` comes from; a `δ` read on one `D` could be used with another. | Where the reader is in the statement: nowhere as a variable, and it cannot enter apart from `D`: the four `δ` hypotheses are propositions about the very `D s` in the conclusion (section 3.1's table), so a residual of another read's `D` does not prove them. What the types cannot hold is that `x`, `t`, `ZE`, `ZB` come from the same read, state and units as `D`: the docstring of `cone_within` says so and names B15a and B17b, section 5 item 5 and section 16 carry it, and B16's stake must name the read (reader kept or fresh across the beat, start fixed or averaged over the 3 starts). No theorem here proves the reader does not matter; none is claimed. |
| M-JOINT-NOT-MEASURED | Readers agreeing one at a time do not answer what they hold together; measure the joint unless a proof shows fewer suffice. | `R_s` joins four numbers from two instruments (B9's `Z_x`, `Z_t`; B10's `Z_E`, `Z_B`); each passes its own gate and the joint is never read. And a bound for each species alone could be taken for the common cone. | The joint object is stated: all `D_s` within `f_s` of ONE `c² I`, hence `|D_s − D_s'| ≤ f_s + f_s'` (`cone_within_spread`). CONE-WITHIN is the proof that fewer suffice: one scalar and four residuals for each member against the shared pair give the set's cone with no cross-species read, because distance to a common point is what each member's bound measures. It speaks of the joint of the matrices; it does not speak of the joint of the reads. Section 16 says nobody has measured `R_s` or any `D_s`; `cross_from_parts` makes B13 floor the numerator and the denominator apart. |
| M-INEQUALITY-READ-AS-EQUALITY | A bound stated as an equality claims more than the proof. | B16 "discharges cross through B16a" and F10c restates `contact_end_to_end` "with cross proved", while B14 delivers a bound; `rca_end_to_end` takes the exact `EffectiveCone`. | The conclusion is a new predicate, `EffectiveConeWithin`; section 6's last row and section 13 say no `ε, δ > 0` gives `EffectiveCone`; rule ZERO names the equality case. |
| M-BOUND-HYPOTHESIS-UNMET | A gate must admit only what the theorem's hypotheses cover; citing a theorem is not constructing its hypotheses. | `he`, `hb`, `ht` listed as discharged "through B16a"; upstream gates admitting residuals the theorem was not proved for. | Section 6 says which hypotheses stay exact; the theorem holds for all residual values, so no range can be exceeded. The hypotheses this run CONSTRUCTS are those of W1 and T1 (G5), on rational matrices; it constructs none on a walk, and says so. |
| M-SPINE-UNREAD | Read the spine first; do not test what it proves. | Proving a cone bound unrelated to `cyclic_symm_entries`, `cyclic_reflection_forces_isotropy`, `cone_iff_cross`. | Section 0; rule ZERO requires the exact direction back from the new theorem; G0. |
| M-BAR-FROM-THE-READ | A bar never comes from the read it grades. | Taking `ε`, `δ` from the `0.059 %`, `0.79 %`, `2.19e-2` already seen. | Section 7: no numerical `ε` or `δ` is staked; the tolerance is listed underived. |
| M-FLOOR-UNSTAKED | Every quantity a clause reads has its own floor. | `R_s` is a ratio with a difference of products above. | `cross_from_parts`. |
| M-CONTROL-CANNOT-FAIL, M-VACUOUS-SUCCESS | A control states its failing outcome; a verifier states its work count. | A theorem over an empty `S`, or an `f` true of every matrix, passes Lean and says nothing. | G3 (6 of 6, each with the outcome that fails), G5 (W1, W2, the empty instance counted), rule TIGHT. |
| M-PLANT-OBS, M-PLANT-SECTOR | A plant is made for this instrument and is nonzero in the sector it acts on. | False variants that fail for a reason other than the term removed. | Section 8's first paragraph; N1 to N6 each change one term with the others at 0. |
| M-REGIME, M-WORD-NAMES-THE-WRONG-QUANTITY | Every number carries its regime; a noun names the right kind of quantity. | `ε` relative and `δ` absolute mixed; `t`, `x` read as speeds; a finite-`L` residual read as the limit's. | Section 3.1's units column; section 2 (pointwise, the speed an argument); `f` written with `c²`. |
| M-SCREEN-SCOPE-UNSTATED | "Not on the record" is a statement about the trees searched. | Saying no bound exists. | Section 0 names the trees searched. |

Considered and judged not to apply, each with its reason: M-BARE-CHARGE (the word "charged" names B14a's pole; no
charged pair is built); M-VOLUME-SCALE, M-HOMOG, M-DEVICE-CLASS (no grid, no graph, no device: a theorem on reals);
M-REFEREE-FIT-FORM (no extrapolation here; B14's); M-RETRODICTION-AS-PREDICTION (section 11 seals what was seen as
`after`); M-EXIT-DISCRIMINATOR (no iteration); M-STALE-INSTRUMENT (the toolchain and Mathlib revision are pinned by
`lean/lean-toolchain` and `lean/lakefile.toml`).

## 13. Which later task takes which outcome

- MAIN PROVED-AS-STATED: B12a and B12b owe `δ_axis`, `δ_symm`, `δ_cyc`, `δ_refl` of the named read's `D_s`; B13 → B14
  owe `ε_s` for every member of B14a's `S`; B16 instantiates `cone_within` and concludes `EffectiveConeWithin`. B16
  does NOT conclude `EffectiveCone`, so `contact_end_to_end` and F10c are not met by measurement: either they are
  restated on `EffectiveConeWithin` (a change to the end theorem, the research lead's ruling), or B14 takes its other
  branch, "derive it from a symmetry", and the exact theorem is used.
- MAIN PROVED-ADDED: the added binder goes to a task: K2 to B14a, K4 to B12a, K5 to B9 and B10, K1 and K3 to no one
  (K3 changes the sizes B12b, B13 must deliver).
- MAIN REFUTED: no bound of this form is on record; B16 can go only by the exact route; B16a is restaked.
- JOINT SET-NEEDED: B14a's `S` must have two or more members whose `x`, `t`, `D` are read independently of `ZB/ZE`
  (GANTT.md:160's "independent of `Z_B/Z_E`"), and B13 reads every member against the same pair in B15a's units.
- NEED SOME-REDUNDANT: the redundant binder is dropped from B16's list and from the audit page's CC table, by the lead.
- TIGHT LOOSE or WITHIN-2: upstream bars derived from `coneBound` are safe and up to that factor stricter than needed.
- Any rule NOT-DECIDED: nothing moves.

## 14. Taken as generated, for the strengthening pass

Stood on as they stood when generated; each exists where named, none was re-derived or re-judged here.

- `ContactEndToEnd.cone_iff_cross` :101, `contact_end_to_end` :142, `independent_stiffness` :128;
  `RelationalEndToEnd.EffectiveCone` :538, `rca_end_to_end` :588 and the four no-gos; `FinalThree.cyclic_symm_entries`
  :88, `cyclicQuad` :112, `cyclic_reflection_forces_isotropy` :144. Same blobs as origin/main fd430a56, no `sorry`, no
  `axiom` by grep; CI's build of that commit not fetched. Limit carried: exact equalities only, every hypothesis
  supplied.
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
- `conformance/gravity/MISFITS.md:96` to `98`: registry rows in this worktree, absent from origin/main, armed by no
  keyword of the audit.
- Section 3.2's pencil lines and section 4's tightness argument: the author's, unchecked.

## 15. Not stood on

- not stood on: `lean/CIRISHolon/DerivedBars.lean` (`one_speed_cell` and its neighbours), unchecked: a draft off
  origin/main that no checker has run. Used as a pattern for carrying a read's error; nothing here depends on it.
- not stood on: conformance.unify.generations1.s3, changed: the stake its comparison names by digest differs in the
  tree today. Section 0 uses s4.
- not stood on: conformance.unify.rca_gauge_cone1.s0 with rca_kernel_bridges.s0, disputed: the scoring of its
  comparison is on a disputed list. Only "the speed comparison reads NOT-READ" is repeated, which the dispute does
  not deny.

Nothing staked depends on any of the three.

## 16. Not claimed

- That the cone holds, on any walk, at any `L`, for any species. No `D_s`, no `Z_x`, `Z_t`, `Z_E`, `Z_B` of the
  theorem and no symmetry residual in its terms has been read by anyone; the joint `R_s` has never been measured; no
  record reads the transverse pole.
- That the residuals are small. The record says `cyc` is broken at order one on one operator and at a fixed start.
- That `c` is derived. `c² = ZB/ZE` is an argument.
- That `x`, `t`, `ZE`, `ZB`, `D` of an instantiation come from one read, one state and one set of units: B15a, B17b,
  B16.
- That the reader does not matter to `D_s`.
- That `EffectiveCone`, `rca_end_to_end`'s premise or `contact_end_to_end`'s conclusion is met by a measured bound.
- That `coneBound` is the least bound, or that the entrywise norm is the right one for M4.
- That B14a's `S` is the right set, is complete, or has members read independently of `ZB/ZE`.
- That any of this is proved: until CI builds it, the Lean is written and unchecked, and every rule reads NOT-DECIDED.
- Any numerical `ε` or `δ`.

## 17. What the result banks

For each rule: its answer, the commit of `ConeQuant.lean`, CI's run with the audit's sweep count, the `#print axioms`
output for the 9 staked theorems, the 6 refutations' names, the second instrument's 3 seeds, counts and largest
ratio, and the signature diff of G4. A result written before run 1 says "written, unchecked" in its `when`.

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-INEQUALITY-READ-AS-EQUALITY,
M-BOUND-HYPOTHESIS-UNMET, M-SPINE-UNREAD, M-BAR-FROM-THE-READ, M-FLOOR-UNSTAKED, M-CONTROL-CANNOT-FAIL,
M-VACUOUS-SUCCESS, M-PLANT-OBS, M-PLANT-SECTOR, M-REGIME, M-WORD-NAMES-THE-WRONG-QUANTITY, M-SCREEN-SCOPE-UNSTATED,
M-BARE-CHARGE, M-VOLUME-SCALE, M-HOMOG, M-DEVICE-CLASS, M-REFEREE-FIT-FORM, M-RETRODICTION-AS-PREDICTION,
M-EXIT-DISCRIMINATOR, M-STALE-INSTRUMENT (section 12 gives each its row or its reason)

plants: N1 to N6 of G3, the copy with `EffectiveCone` added of G4, the empty instance of G5, the three of section 9,
and the audit file's own `planted_gap`; each on the hypothesis set of `cone_within`, nonzero in the one term it
changes; each states the outcome that fails beside it.

witness: `CIRISHolon.ContactEndToEnd.cone_iff_cross` (the exact theorem this relaxes; MAIN, ZERO)
witness: `CIRISHolon.FinalThree.cyclic_symm_entries` (ZERO, `quad_eq_cyclicQuad`)
witness: `CIRISHolon.FinalThree.cyclic_reflection_forces_isotropy` (the vector `(1,1,0)`; MAIN, N5)
witness: `CIRISHolon.RelationalEndToEnd.EffectiveCone` (the equality case; ZERO)
witness: `CIRISHolon.ContactEndToEnd.independent_stiffness` (JOINT: the pair is not fixed by a species)
witness: `CIRISHolon.ContactEndToEnd.contact_end_to_end` (the consumer; section 13)
