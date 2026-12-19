/-
CIRISHolon.Paid6: owed item P39 paid in Lean (label pay2_2; second round of `PAID_THEOREMS.md`'s owed items).

Compiled on this Mac with `lake build CIRISHolon.Paid6` (Lean 4.14.0, the pinned Mathlib). CI's `lake build` of the root
is the check; this file is not imported by `lean/CIRISHolon.lean` (that file is not edited here). Every existing
statement is taken as true as generated and cited by name; no existing file is edited.

Every theorem's docstring says: what it pays (item, leg, task), the outcome expected, what it must NOT assume, whether it
speaks of ONE thing or of the SET (walkers, copies, words, readers together), and where the READER is (kept, fresh, or
does not enter). The three relational misfits of `conformance/gravity/MISFITS.md` (M-LONE-READ-FOR-A-JOINT,
M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED) are answered there.

After each theorem a comment block `PLANTED-FALSE P39x` holds the statement with one number or one direction changed.
Those marked `CHECKED` were built against this module in a scratch file with `lake env lean` and FAIL; the error's
first line is recorded.

P39. A12's map for charge (GANTT A12: "construct the map from physical observables (normalized charge, ...) to RCA
observables on `U_RCA` and prove `⟨O⟩_phys = ⟨ι(O)⟩_RCA` in A11's state"). Legs `l354.drive_follows_share`,
`l941.held_charge_derived`.

OUTCOME: proved with an added hypothesis, for the charge component only.
  * The map `iota R` sends a word's charge to the RCA read `R` at the word's read place `5 m` (`m = stepCount`), plus the
    beat bit, minus one. `R` stands for `U_RCA`'s read, which A14 has not built: it is a parameter.
  * The added hypothesis is `A14FrameThirds R k`: `U_RCA`'s read restricts, at momentum `k`, to the beat's frame thirds
    `0, 1/3, 2/3, 1` at places `0, 5, 10, 15`. `iota_exact_iff` proves this is not only sufficient but NECESSARY: the
    map is exact on the sixteen at `k` iff the read holds those four values. So the gap A14 must close is exactly this.
  * A11's state enters as an arbitrary finite weight `ρ` on (momentum, word) pairs: no stationarity, normalisation or
    positivity is used (`charge_map_expectation`). The charge component does not need A11; whatever A11 builds, the
    equality holds on its support once `A14FrameThirds` holds there.
  * With the walk's own group read (`orbitShare`) the hypothesis is discharged exactly at the turning momenta
    (`group_read_exact_iff_turns`), on every held pattern (`held_charge_map`), and FAILS at every non-turning momentum,
    the origin among them (`nonturning_breaks_map`, a refutation).
REVIEW (second reader): the corrected outcome is PROVED IN PART. The hypothesis `A14FrameThirds` is equivalent to the
conclusion on the sixteen (`iota_exact_iff`), so for a general `R` the equation is the hypothesis restated, not a
derivation; the theorems with a parameter `R` leave the reader to `R` (M-READER-LEFT-OUT: refused as a reader-bearing
claim). The substantive content is the `orbitShare` instance (`group_read_exact_iff_turns`, `held_charge_map`,
`charge_map_group_state`, `nonturning_breaks_map`, `sixteen_read_neutral`), a group read tied to a kept reader. A12's
equation is for all of A12's observables on `U_RCA` in A11's state; only the charge component, on a support hypothesis,
is here.
NOT PAID HERE: the word, copy and interaction components of A12; the construction of `U_RCA` (A14) and of the
stationary state (A11); the drive's response for leg `l354.drive_follows_share` (P36: not defined in Lean). The leg
`l941.held_charge_derived` is served for the charge's value on held patterns, not for HELD-CHARGE-1's run.
-/
import CIRISHolon.Forced
import CIRISHolon.HeldPatterns

namespace CIRISHolon.Paid6

open CIRISHolon CIRISHolon.StraightLine

noncomputable section

/-! ## P39. The map for charge, and what A14 must supply for it -/

/-- The physical charge of a word, in units of the electron's: `charge6 w / 6`. -/
def chargeQ (w : Word) : ℝ := (charge6 w : ℝ) / 6

/-- The charge map `ι`: a word goes to the beat bit plus the read `R k` at the word's read place `5 m`, minus one.
    `R` is the RCA's read (on `U_RCA`, A14's object), a parameter here. -/
def iota (R : (Axis → ℝ) → ℕ → ℝ) (k : Axis → ℝ) (w : Word) : ℝ :=
  (w.2.2.2.1.toNat : ℝ) + R k (5 * stepCount w) - 1

/-- The named gap A14 must close: `U_RCA`'s read restricts, at momentum `k`, to the beat's frame thirds. -/
def A14FrameThirds (R : (Axis → ℝ) → ℕ → ℝ) (k : Axis → ℝ) : Prop :=
  R k 0 = 0 ∧ R k 5 = 1 / 3 ∧ R k 10 = 2 / 3 ∧ R k 15 = 1

/-- **The map is exact on every word once the read holds the frame thirds.**
    PAYS: P39, the pointwise core (task A12; legs `l941.held_charge_derived`, `l354.drive_follows_share`).
    EXPECTED: proved with an added hypothesis (`A14FrameThirds R k`).
    MUST NOT ASSUME: that `R` is `orbitShare`, that `k` turns, or that the word is allowed.
    ONE OR SET: one word at one momentum (all 32 words, allowed or not).
    READER: enters only as the read place `5 m`; what reads is left to `R`. -/
theorem iota_eq_of_thirds (R : (Axis → ℝ) → ℕ → ℝ) (k : Axis → ℝ) (h : A14FrameThirds R k) (w : Word) :
    iota R k w = chargeQ w := by
  obtain ⟨h0, h5, h10, h15⟩ := h
  rcases w with ⟨s1, s2, s3, b, w2⟩
  cases s1 <;> cases s2 <;> cases s3 <;> cases b <;>
    simp [iota, chargeQ, charge6, stepSum, sg, stepCount, h0, h5, h10, h15] <;> norm_num

/- PLANTED-FALSE P39a (one number changed: the charge read without the minus one)  CHECKED
theorem iota_eq_of_thirds_false (R : (Axis → ℝ) → ℕ → ℝ) (k : Axis → ℝ) (h : A14FrameThirds R k) (w : Word) :
    (w.2.2.2.1.toNat : ℝ) + R k (5 * stepCount w) = chargeQ w := by
  obtain ⟨h0, h5, h10, h15⟩ := h
  rcases w with ⟨s1, s2, s3, b, w2⟩
  cases s1 <;> cases s2 <;> cases s3 <;> cases b <;>
    simp [iota, chargeQ, charge6, stepSum, sg, stepCount, h0, h5, h10, h15] <;> norm_num
  -- FAILS (lake env lean, scratch false_P39a.lean): "error: unsolved goals"
-/

/-- **The frame thirds are exactly what the map needs.** The map is exact on the sixteen allowed words at `k` if and
    only if the read holds `0, 1/3, 2/3, 1` at the four frame places. So the hypothesis of `iota_eq_of_thirds` is not
    a convenience: no weaker condition on the read makes the charge map exact.
    PAYS: P39 (task A12): the gap named, and shown to be the whole gap.
    EXPECTED: proved as stated (an iff).
    MUST NOT ASSUME: `R = orbitShare`; `Phi k ≠ 0`.
    ONE OR SET: the set of sixteen allowed words at one momentum (the converse uses four of them, one per read place).
    READER: enters as the four read places; what reads is left to `R`. -/
theorem iota_exact_iff (R : (Axis → ℝ) → ℕ → ℝ) (k : Axis → ℝ) :
    (∀ w : Word, Allowed w → iota R k w = chargeQ w) ↔ A14FrameThirds R k := by
  constructor
  · intro h
    have e0 := h (false, false, false, true, false) (by decide)
    have e1 := h (true, false, false, true, true) (by decide)
    have e2 := h (true, true, false, true, false) (by decide)
    have e3 := h (true, true, true, true, true) (by decide)
    simp [iota, chargeQ, charge6, stepSum, sg, stepCount] at e0 e1 e2 e3
    refine ⟨?_, ?_, ?_, ?_⟩ <;> linarith
  · intro h w _
    exact iota_eq_of_thirds R k h w

/- PLANTED-FALSE P39b (direction changed: exactness on the sixteen claimed to need nothing of the read)
theorem iota_exact_free_false (R : (Axis → ℝ) → ℕ → ℝ) (k : Axis → ℝ) :
    ∀ w : Word, Allowed w → iota R k w = chargeQ w := by
  intro w _
  exact iota_eq_of_thirds R k (by simp [A14FrameThirds]) w
-/

/-- **`⟨Q⟩_phys = ⟨ι(Q)⟩_RCA` in any state whose support meets A14's condition.** For every finite weight `ρ` on
    (momentum, word) pairs, the weighted charge equals the weighted read, provided the read holds the frame thirds at
    every momentum in the support. The state stands for A11's; nothing about it is used.
    PAYS: P39 (GANTT A12's equation, charge component; legs `l941.held_charge_derived`, `l354.drive_follows_share`).
    EXPECTED: proved with an added hypothesis (`hA14`, the named gap).
    MUST NOT ASSUME: stationarity of `ρ` (A11), its normalisation or positivity; `R = orbitShare`; that the words are
    allowed.
    ONE OR SET: the set: the state's whole support, every (momentum, word) pair weighted together; the equation is
    between two expectations, not a lone read offered for the joint.
    READER: enters as each word's read place; what reads is left to `R`. -/
theorem charge_map_expectation (R : (Axis → ℝ) → ℕ → ℝ) (S : Finset ((Axis → ℝ) × Word))
    (ρ : (Axis → ℝ) × Word → ℝ) (hA14 : ∀ x ∈ S, A14FrameThirds R x.1) :
    ∑ x ∈ S, ρ x * chargeQ x.2 = ∑ x ∈ S, ρ x * iota R x.1 x.2 := by
  refine Finset.sum_congr rfl fun x hx => ?_
  rw [iota_eq_of_thirds R x.1 (hA14 x hx) x.2]

/- PLANTED-FALSE P39c (one number changed: the read summed with weight two)  CHECKED
theorem charge_map_expectation_false (R : (Axis → ℝ) → ℕ → ℝ) (S : Finset ((Axis → ℝ) × Word))
    (ρ : (Axis → ℝ) × Word → ℝ) (hA14 : ∀ x ∈ S, A14FrameThirds R x.1) :
    ∑ x ∈ S, ρ x * chargeQ x.2 = ∑ x ∈ S, 2 * ρ x * iota R x.1 x.2 := by
  refine Finset.sum_congr rfl fun x hx => ?_
  rw [iota_eq_of_thirds R x.1 (hA14 x hx) x.2]
  -- FAILS (lake env lean, scratch false_P39c.lean): "error: unsolved goals"
-/

/-- **The equation over every state forces the map at every point of the support.** If the two expectations agree for
    every weight on `S`, then the map is exact at each pair in `S` (take the weight at one pair). With
    `iota_exact_iff`, a support carrying all sixteen words at `k` forces `A14FrameThirds R k`.
    PAYS: P39 (task A12): the converse at the level of states.
    EXPECTED: proved as stated.
    MUST NOT ASSUME: `hA14`.
    ONE OR SET: the set of all states on `S` gives one pair at a time.
    READER: as in `charge_map_expectation`. -/
theorem expectation_forces_pointwise (R : (Axis → ℝ) → ℕ → ℝ) (S : Finset ((Axis → ℝ) × Word))
    (h : ∀ ρ : (Axis → ℝ) × Word → ℝ,
      ∑ x ∈ S, ρ x * chargeQ x.2 = ∑ x ∈ S, ρ x * iota R x.1 x.2) :
    ∀ x ∈ S, iota R x.1 x.2 = chargeQ x.2 := by
  intro x hx
  classical
  have hx' := h (fun y => if y = x then 1 else 0)
  simp only [ite_mul, one_mul, zero_mul, Finset.sum_ite_eq', if_pos hx] at hx'
  exact hx'.symm

/- PLANTED-FALSE P39d (direction changed: agreement in every state claimed to fail somewhere on the support)
theorem expectation_forces_false (R : (Axis → ℝ) → ℕ → ℝ) (S : Finset ((Axis → ℝ) × Word))
    (h : ∀ ρ : (Axis → ℝ) × Word → ℝ,
      ∑ x ∈ S, ρ x * chargeQ x.2 = ∑ x ∈ S, ρ x * iota R x.1 x.2) :
    ∃ x ∈ S, iota R x.1 x.2 ≠ chargeQ x.2 := by
  exact (expectation_forces_pointwise R S h)
-/

/-! ## The walk's own group read discharges the gap exactly where the walk turns -/

/-- At a momentum that does not turn, the group read is `0` at every place (Lean's division by zero). -/
theorem orbitShare_of_Phi_zero (k : Axis → ℝ) (hk : Phi k = 0) (p : ℕ) : orbitShare k p = 0 := by
  simp [orbitShare, hk]

/-- **The group read makes the map exact exactly at the turning momenta.** With `R = orbitShare` (the three colours
    read together, `StraightLine.orbitShare`), the map is exact on the sixteen at `k` iff `Phi k ≠ 0`.
    PAYS: P39 (task A12; leg `l941.held_charge_derived`): A14's gap discharged for the walk's own read, and its limit.
    EXPECTED: proved as stated (an iff; the forward direction is a refutation at every non-turning `k`).
    MUST NOT ASSUME: `Phi k ≠ 0` (it is the right side).
    ONE OR SET: the set of sixteen words at one momentum; each word's read is the group of three colours read jointly
    (`orbitShare`), not a lone colour (`Forced.corner_alone` shows a lone colour misses the third).
    READER: the group read; `Paid0.kept_reader_only` ties its whole thirds to a reader kept across the three reads. No
    fresh reader is offered for it here. -/
theorem group_read_exact_iff_turns (k : Axis → ℝ) :
    (∀ w : Word, Allowed w → iota (fun k p => orbitShare k p) k w = chargeQ w) ↔ Phi k ≠ 0 := by
  rw [iota_exact_iff]
  constructor
  · intro h hk
    have h5 := h.2.1
    simp only [orbitShare_of_Phi_zero k hk] at h5
    norm_num at h5
  · intro hk
    exact ⟨orbitShare_zero k, orbitShare_five k hk, orbitShare_ten k hk, orbitShare_fifteen k hk⟩

/- PLANTED-FALSE P39e (direction changed: exact at the non-turning momenta instead)  CHECKED
theorem group_read_exact_false (k : Axis → ℝ) :
    (∀ w : Word, Allowed w → iota (fun k p => orbitShare k p) k w = chargeQ w) ↔ Phi k = 0 := by
  rw [iota_exact_iff]
  constructor
  · intro h hk
    have h5 := h.2.1
    simp only [orbitShare_of_Phi_zero k hk] at h5
    norm_num at h5
  · intro hk
    exact ⟨orbitShare_zero k, orbitShare_five k hk, orbitShare_ten k hk, orbitShare_fifteen k hk⟩
  -- FAILS (lake env lean, scratch false_P39e.lean): "error: tactic 'introN' failed, insufficient number of binders"
-/

/-- **Refuted off the turning momenta: a state there breaks the equation.** At any momentum that does not turn (the
    origin is one, `Forced.origin_no_turn`), the state of weight one on the allowed word `(1,0,0,1,1)` (charge `1/3`)
    has `⟨Q⟩ = 1/3` and `⟨ι(Q)⟩ = 0`. So A11's state must put no weight on non-turning momenta for the group read to
    serve as A12's charge map.
    PAYS: P39 (task A12): the counterexample that makes the support hypothesis necessary.
    EXPECTED: refuted (the unrestricted equation), as a theorem.
    MUST NOT ASSUME: anything of `k` beyond `Phi k = 0`.
    ONE OR SET: one state, of one word at one momentum: a counterexample needs only one.
    READER: the group read, as in `group_read_exact_iff_turns`. -/
theorem nonturning_breaks_map (k : Axis → ℝ) (hk : Phi k = 0) :
    Allowed ((true, false, false, true, true) : Word) ∧
    (∑ x ∈ ({(k, (true, false, false, true, true))} : Finset ((Axis → ℝ) × Word)),
        (1 : ℝ) * chargeQ x.2) = 1 / 3 ∧
    (∑ x ∈ ({(k, (true, false, false, true, true))} : Finset ((Axis → ℝ) × Word)),
        (1 : ℝ) * iota (fun k p => orbitShare k p) x.1 x.2) = 0 := by
  refine ⟨by decide, ?_, ?_⟩
  · simp [chargeQ, charge6, stepSum, sg]; norm_num
  · simp [iota, stepCount, orbitShare_of_Phi_zero k hk]

/-- The origin does not turn: the zero momentum is one of the momenta `nonturning_breaks_map` covers. -/
theorem origin_Phi_zero : Phi (fun _ => (0 : ℝ)) = 0 := by
  simp [Phi_eq]

/- PLANTED-FALSE P39f (one number changed: the origin's read of the word claimed to be its charge 1/3)
theorem nonturning_false (k : Axis → ℝ) (hk : Phi k = 0) :
    iota (fun k p => orbitShare k p) k (true, false, false, true, true) = 1 / 3 := by
  simp [iota, stepCount, orbitShare_of_Phi_zero k hk]
-/

/-- **`⟨Q⟩ = ⟨ι(Q)⟩` for the group read, in any state on turning momenta.**
    PAYS: P39 (GANTT A12's equation, charge component, with `R` the walk's group read).
    EXPECTED: proved with an added hypothesis (`hTurn`: the state's support is on turning momenta; with
    `nonturning_breaks_map` it cannot be dropped).
    MUST NOT ASSUME: stationarity, normalisation or positivity of `ρ` (A11); that the words are allowed.
    ONE OR SET: the set: the whole support, weighted together.
    READER: the group read, tied by `Paid0.kept_reader_only` to a kept reader; no fresh reader is offered. -/
theorem charge_map_group_state (S : Finset ((Axis → ℝ) × Word)) (ρ : (Axis → ℝ) × Word → ℝ)
    (hTurn : ∀ x ∈ S, Phi x.1 ≠ 0) :
    ∑ x ∈ S, ρ x * chargeQ x.2 = ∑ x ∈ S, ρ x * iota (fun k p => orbitShare k p) x.1 x.2 :=
  charge_map_expectation _ S ρ fun x hx =>
    ⟨orbitShare_zero x.1, orbitShare_five x.1 (hTurn x hx), orbitShare_ten x.1 (hTurn x hx),
      orbitShare_fifteen x.1 (hTurn x hx)⟩

/- PLANTED-FALSE P39g (direction changed: the hypothesis replaced by its negation)
theorem charge_map_group_state_false (S : Finset ((Axis → ℝ) × Word)) (ρ : (Axis → ℝ) × Word → ℝ)
    (hTurn : ∀ x ∈ S, Phi x.1 = 0) :
    ∑ x ∈ S, ρ x * chargeQ x.2 = ∑ x ∈ S, ρ x * iota (fun k p => orbitShare k p) x.1 x.2 :=
  charge_map_group_state S ρ hTurn
-/

/-! ## Held patterns, and the sixteen together -/

/-- **On every held pattern the group read is the charge map.** `HeldPatterns.held_Phi_ne_zero` discharges the turn
    on each held pattern of the `π/4` grid, so the map is exact on all thirty-two words there.
    PAYS: P39 (leg `l941.held_charge_derived`: "the charge of a word is exact" on the held patterns; task A12).
    EXPECTED: proved as stated.
    MUST NOT ASSUME: `Phi (grid8 j) ≠ 0` (it is derived from `Held`).
    ONE OR SET: one held pattern, every word.
    READER: the group read at each word's place; kept, as in `group_read_exact_iff_turns`. -/
theorem held_charge_map (j : Axis → Fin 8) (hj : HeldPatterns.Held (HeldPatterns.grid8 j)) (w : Word) :
    iota (fun k p => orbitShare k p) (HeldPatterns.grid8 j) w = chargeQ w := by
  have hk := HeldPatterns.held_Phi_ne_zero j hj
  exact iota_eq_of_thirds _ _
    ⟨orbitShare_zero _, orbitShare_five _ hk, orbitShare_ten _ hk, orbitShare_fifteen _ hk⟩ w

/- PLANTED-FALSE P39h (direction changed: held pattern claimed to miss the charge)
theorem held_charge_map_false (j : Axis → Fin 8) (hj : HeldPatterns.Held (HeldPatterns.grid8 j)) (w : Word) :
    iota (fun k p => orbitShare k p) (HeldPatterns.grid8 j) w ≠ chargeQ w :=
  held_charge_map j hj w
-/

/-- **The sixteen read together are neutral.** At every turning momentum the group-read map summed over the sixteen
    allowed words is `0`, the charge sum of `charge_sums_vanish`.
    PAYS: P39 (task A12; leg `l23.one_generation` in passing): the map's expectation in the uniform state on the
    sixteen.
    EXPECTED: proved as stated.
    MUST NOT ASSUME: the value `0` for the read sum (it comes from `charge_sums_vanish` through the map).
    ONE OR SET: the set of sixteen allowed words jointly; no lone word is neutral in general.
    READER: the group read at each word's place. -/
theorem sixteen_read_neutral (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    ∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), iota (fun k p => orbitShare k p) k w = 0 := by
  have hpt : ∀ w : Word, iota (fun k p => orbitShare k p) k w = chargeQ w := fun w =>
    iota_eq_of_thirds _ _
      ⟨orbitShare_zero k, orbitShare_five k hk, orbitShare_ten k hk, orbitShare_fifteen k hk⟩ w
  simp_rw [hpt, chargeQ, ← Finset.sum_div]
  have h0 := charge_sums_vanish.1
  have h0' : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), (charge6 w : ℝ)) = 0 := by
    exact_mod_cast h0
  rw [h0', zero_div]

/- PLANTED-FALSE P39i (one number changed: the sixteen's read sum claimed to be one)  CHECKED
theorem sixteen_read_neutral_false (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    ∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), iota (fun k p => orbitShare k p) k w = 1 := by
  have hpt : ∀ w : Word, iota (fun k p => orbitShare k p) k w = chargeQ w := fun w =>
    iota_eq_of_thirds _ _
      ⟨orbitShare_zero k, orbitShare_five k hk, orbitShare_ten k hk, orbitShare_fifteen k hk⟩ w
  simp_rw [hpt, chargeQ, ← Finset.sum_div]
  have h0 := charge_sums_vanish.1
  have h0' : (∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), (charge6 w : ℝ)) = 0 := by
    exact_mod_cast h0
  rw [h0', zero_div]
  -- FAILS (lake env lean, scratch false_P39i.lean): "error: unsolved goals"
-/

end

end CIRISHolon.Paid6
