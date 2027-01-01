/-
# The walk's CPT map and the meeting rule, at every number of walkers

`WalkCPT.lean` writes the walk's CPT map and proves that it keeps the travel and every read, so antimatter's frame is the
same read taken before the travel. `CrewMeet.lean` writes the meeting, in two readings that are one rule at two walkers
and part at three on a site. This file puts the meeting under the map.

The map conjugates, turns each walker's spin over (`i σ_y`) and changes the sign of its reader bit (`σ_z`). A rule is
KEPT when its image under the map is its inverse: that is what the record proves of the travel and the read.

## PROVED

1. THE MAP IS THE RECORD'S. `mir`, the map's matrix on one walker, is `WalkCPT.Wm` (`mir_is_record`). It reverses the
   colour spin (`colour_turned`), takes a read to its inverse (`image_readR`) and turns a hop's two projectors into each
   other (`image_recordProj`).
2. THE PAIRS' MEETING IS KEPT, at every number of walkers, every placement and every table of strengths, and with it the
   whole rule (`pairs_kept`, `rule_kept`). A product of two colour spins is the same with both reversed.
3. THE SET'S MEETING IS NOT KEPT AT AN ODD NUMBER ON A SITE. Three is the first. The map takes it to itself
   (`image_set_odd`), and it is kept only where the sine of its angle is zero (`set_kept_iff`). At an even number it is
   kept (`image_set_even`).
4. AT THREE ON A SITE THE MAP LEAVES ONE MEETING. A rule that gives each choice of the three values a phase, alike for the
   walkers, is kept exactly when it is the pairs' meeting at one strength, times one phase of the count
   (`three_forced`). The set's is no such rule (`set_three_apart`).
5. THE BEAT READ BACKWARD. In every field on the links the map takes a hop to the hop undone, with the charges reversed
   (`mirror_hop`). So for the pairs' rule, at every number of walkers: put the map on what the beat makes, run the same
   pieces in the opposite order with every charge reversed, and the map of the start comes back
   (`pairs_beat_backward`; for every rule and its answer, `walk_backward`).
6. A SUB-STEP COMES BACK THROUGH THE SAME RULE EXACTLY WHERE THE MAP KEEPS THE RULE (`step_backward_iff`). The set's rule
   with an odd number on one site does not (`set_not_its_answer`). The rule that answers it is the set's with its angle
   reversed (`set_answer_odd`).

## WHAT THIS DOES NOT GIVE

* Which reading is the walk's. The pairs' rule serves matter and antimatter with one table of strengths. The set's, at an
  odd number on a site, serves both only with an angle that changes sign when the charges are reversed. This file proves
  nothing for or against such an angle.
* The strength at three and the phase of the count: `g` and `c` of `three_forced` are free.
* Anything that tells the two readings apart at four on a site: there both are kept.
* An answer of the run A9b-2. Its rules are read from its own rows.

## RELATIONAL

The thing is the crew and the map that takes it to its antimatter. A walker's own colour spin has no sign that anything
can see (`CrewMeet.crewRule_neg`). What two walkers have between them is a product of two such spins, and the map leaves
it as it is. A product of three has a sign, and the map changes it.

## CREDIT

The walk's CPT map and antimatter's frame in the opposite order: `WalkCPT.lean`, `Locks.antiparticle_frame`. Time
reversal on a spin, conjugation and then `i σ_y`: E. Wigner (1932). The CPT theorem for local fields: G. Lüders (1954) and
W. Pauli (1955). A product of three spins changes sign when all are turned over: the three-spin model of R. J. Baxter and
F. Y. Wu (1973) has this property. The alike even rule of three is a constant and the pairs' sum:
`AxisSign.blind_is_count_and_pairs`.
-/
import Mathlib
import CIRISHolon.CrewBeat
import CIRISHolon.ThreeAtSite
import CIRISHolon.WalkCPT

namespace CIRISHolon.CrewCPT

open Matrix Complex
open CIRISHolon.StraightLine hiding sg turn
open CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet CIRISHolon.CrewBeat

/-! ## 1. What the map makes of an operator -/

section Image

variable {σ : Type} [Fintype σ] [DecidableEq σ]

/-- What an antiunitary map `v ↦ W (conjugate of v)` makes of an operator. -/
noncomputable def image (W M : Matrix σ σ ℂ) : Matrix σ σ ℂ := W * M.map star * Wᴴ

theorem image_mul (W : Matrix σ σ ℂ) (hW : Wᴴ * W = 1) (M N : Matrix σ σ ℂ) :
    image W (M * N) = image W M * image W N := by
  have e : (M * N).map star = M.map star * N.map star := Matrix.map_mul (f := starRingEnd ℂ)
  unfold image
  rw [e]
  simp only [Matrix.mul_assoc]
  rw [← Matrix.mul_assoc Wᴴ W, hW, Matrix.one_mul]

theorem image_one (W : Matrix σ σ ℂ) (hW : W * Wᴴ = 1) : image W (1 : Matrix σ σ ℂ) = 1 := by
  unfold image
  rw [Matrix.map_one star (star_zero ℂ) (star_one ℂ), Matrix.mul_one, hW]

omit [DecidableEq σ] in
theorem image_smul (W : Matrix σ σ ℂ) (c : ℂ) (M : Matrix σ σ ℂ) : image W (c • M) = star c • image W M := by
  unfold image
  have e : (c • M).map star = star c • M.map star := by
    ext i j
    simp [Matrix.map_apply]
  rw [e, Matrix.mul_smul, Matrix.smul_mul]

omit [DecidableEq σ] in
theorem image_add (W M N : Matrix σ σ ℂ) : image W (M + N) = image W M + image W N := by
  unfold image
  have e : (M + N).map star = M.map star + N.map star := by ext i j; simp [Matrix.map_apply]
  rw [e, Matrix.mul_add, Matrix.add_mul]

omit [DecidableEq σ] in
theorem image_sum {α : Type} (W : Matrix σ σ ℂ) (s : Finset α) (F : α → Matrix σ σ ℂ) :
    image W (∑ a ∈ s, F a) = ∑ a ∈ s, image W (F a) := by
  classical
  induction s using Finset.induction_on with
  | empty =>
    simp only [Finset.sum_empty]
    unfold image
    rw [show (0 : Matrix σ σ ℂ).map star = 0 from by ext i j; simp, Matrix.mul_zero, Matrix.zero_mul]
  | insert a s ha ih => rw [Finset.sum_insert ha, Finset.sum_insert ha, image_add, ih]

/-- The map on a state. -/
noncomputable def mirrored (W : Matrix σ σ ℂ) (v : σ → ℂ) : σ → ℂ := W *ᵥ fun s => star (v s)

/-- The map after an operator is the operator's image after the map. -/
theorem mirrored_mulVec (W : Matrix σ σ ℂ) (hW : Wᴴ * W = 1) (M : Matrix σ σ ℂ) (v : σ → ℂ) :
    mirrored W (M *ᵥ v) = image W M *ᵥ mirrored W v := by
  have e : (fun s => star ((M *ᵥ v) s)) = M.map star *ᵥ fun s => star (v s) := by
    funext s
    simp only [Matrix.mulVec, dotProduct, star_sum, star_mul', Matrix.map_apply]
  unfold mirrored image
  rw [e, Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mul_assoc _ Wᴴ W, hW, Matrix.mul_one]

end Image

/-! ## 2. The walk's CPT map on one walker and its reader bit -/

/-- **The walk's CPT map on one walker**: `i σ_y` on the spin and the sign of the reader bit, after conjugation. -/
noncomputable def mir : Matrix SR SR ℂ := bitZ * Matrix.blockDiagonal fun _ : Bool => WalkCPT.Ym

theorem bitZ_herm : bitZᴴ = bitZ := by
  unfold bitZ
  rw [Matrix.diagonal_conjTranspose]
  exact congrArg Matrix.diagonal (funext fun p => Complex.conj_ofReal _)

theorem mir_herm : mirᴴ = (Matrix.blockDiagonal fun _ : Bool => WalkCPT.Ymᴴ) * bitZ := by
  unfold mir
  rw [Matrix.conjTranspose_mul, bitZ_herm, Matrix.blockDiagonal_conjTranspose]

theorem mir_left : mirᴴ * mir = 1 := by
  rw [mir_herm, mir, Matrix.mul_assoc, ← Matrix.mul_assoc bitZ bitZ, bitZ_sq, Matrix.one_mul,
    ← Matrix.blockDiagonal_mul]
  simp only [WalkCPT.Ym_unit']
  exact Matrix.blockDiagonal_one

theorem mir_right : mir * mirᴴ = 1 := by
  rw [mir_herm, mir, Matrix.mul_assoc, ← Matrix.mul_assoc (Matrix.blockDiagonal _) (Matrix.blockDiagonal _),
    ← Matrix.blockDiagonal_mul]
  simp only [WalkCPT.Ym_unit]
  rw [show (Matrix.blockDiagonal fun _ : Bool => (1 : Matrix (Fin 2) (Fin 2) ℂ)) = 1 from Matrix.blockDiagonal_one,
    Matrix.one_mul, bitZ_sq]

/-- The map turns the line round: the colour spin goes to its reverse. -/
def Turned (C : Matrix (Fin 2) (Fin 2) ℂ) : Prop := WalkCPT.Ym * C.map star * WalkCPT.Ymᴴ = -C

theorem pauli_turned (a : Fin 3) : Turned (Encounter.pauli a) := by
  unfold Turned
  ext i j
  simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.map_apply, Matrix.conjTranspose_apply, Matrix.neg_apply]
  fin_cases a <;> fin_cases i <;> fin_cases j <;> simp [WalkCPT.Ym, Encounter.pauli]

theorem colour_turned : Turned Encounter.colour := by
  have h := fun a => pauli_turned a
  unfold Turned at h ⊢
  have e : Encounter.colour.map star = (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) • ((Encounter.pauli 0).map star
      + (Encounter.pauli 1).map star + (Encounter.pauli 2).map star) := by
    ext i j
    simp only [Encounter.colour, Matrix.map_apply, Matrix.smul_apply, Matrix.add_apply, smul_eq_mul, star_mul',
      star_add]
    exact congrArg (· * _) (Complex.conj_ofReal _)
  rw [e, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_add, Matrix.mul_add, Matrix.add_mul, Matrix.add_mul, h 0, h 1,
    h 2, Encounter.colour]
  module

/-- On the spin alone, in each of the two records of the bit. -/
theorem image_block (M : Matrix (Fin 2) (Fin 2) ℂ) :
    image mir (Matrix.blockDiagonal fun _ : Bool => M)
      = Matrix.blockDiagonal fun _ : Bool => WalkCPT.Ym * M.map star * WalkCPT.Ymᴴ := by
  have e : (Matrix.blockDiagonal fun _ : Bool => M).map star = Matrix.blockDiagonal fun _ : Bool => M.map star := by
    rw [Matrix.blockDiagonal_map _ _ (star_zero ℂ)]
  unfold image
  rw [e, mir_herm, mir, Matrix.mul_assoc bitZ, ← Matrix.blockDiagonal_mul, Matrix.mul_assoc bitZ,
    ← Matrix.mul_assoc (Matrix.blockDiagonal _) (Matrix.blockDiagonal _), ← Matrix.blockDiagonal_mul,
    ← Matrix.mul_assoc bitZ, bitZ_block, Matrix.mul_assoc, bitZ_sq, Matrix.mul_one]

theorem image_projOn (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (b : Bool) :
    image mir (projOn C b) = projOn C (!b) := by
  have h : WalkCPT.Ym * (half C b).map star * WalkCPT.Ymᴴ = half C (!b) := by
    have e : (half C b).map star = (1 / 2 : ℂ) • (1 + ((sg b : ℝ) : ℂ) • C.map star) := by
      have h2 : star (1 / 2 : ℂ) = 1 / 2 := by
        rw [show (1 / 2 : ℂ) = ((1 / 2 : ℝ) : ℂ) from by push_cast; ring]
        exact Complex.conj_ofReal _
      have hs : star ((sg b : ℝ) : ℂ) = ((sg b : ℝ) : ℂ) := Complex.conj_ofReal _
      have h1 : ∀ i j : Fin 2, star ((1 : Matrix (Fin 2) (Fin 2) ℂ) i j) = (1 : Matrix (Fin 2) (Fin 2) ℂ) i j := by
        intro i j
        by_cases hij : i = j
        · rw [hij, Matrix.one_apply_eq, star_one]
        · rw [Matrix.one_apply_ne hij, star_zero]
      ext i j
      simp only [half, Matrix.map_apply, Matrix.smul_apply, Matrix.add_apply, smul_eq_mul, star_mul', star_add, h2, hs,
        h1]
    rw [e, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_add, Matrix.add_mul, Matrix.mul_one, WalkCPT.Ym_unit,
      Matrix.mul_smul, Matrix.smul_mul, hC, half, sg_not, Complex.ofReal_neg]
    module
  exact (image_block (half C b)).trans (congrArg (fun M => Matrix.blockDiagonal fun _ : Bool => M) h)

theorem image_flipR (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) : image mir (flipR C) = flipR C := by
  have e : flipR C = Matrix.blockDiagonal (fun _ : Bool => C) * flipR 1 := by
    ext p q
    obtain ⟨i, b⟩ := p
    obtain ⟨j, b'⟩ := q
    simp only [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Matrix.blockDiagonal_apply,
      flipR, Matrix.one_apply]
    fin_cases i <;> fin_cases j <;> cases b <;> cases b' <;> simp
  have f : (flipR (1 : Matrix (Fin 2) (Fin 2) ℂ)).map star = flipR 1 := by
    ext p q
    simp only [Matrix.map_apply, flipR]
    by_cases h : q.2 = !p.2
    · rw [ite_eq_left h, Matrix.one_apply]
      by_cases h' : p.1 = q.1
      · rw [ite_eq_left h', star_one]
      · rw [ite_eq_right h', star_zero]
    · rw [ite_eq_right h, star_zero]
  have g : image mir (flipR 1) = - flipR 1 := by
    have c : (Matrix.blockDiagonal fun _ : Bool => WalkCPT.Ym) * flipR 1
        = flipR 1 * Matrix.blockDiagonal fun _ : Bool => WalkCPT.Ym := by
      rw [flipR_mul_block, block_mul_flipR, Matrix.one_mul, Matrix.mul_one]
    unfold image
    rw [f, mir_herm, mir, Matrix.mul_assoc bitZ, c, Matrix.mul_assoc bitZ, Matrix.mul_assoc (flipR 1),
      ← Matrix.mul_assoc (Matrix.blockDiagonal _) (Matrix.blockDiagonal _), ← Matrix.blockDiagonal_mul]
    simp only [WalkCPT.Ym_unit]
    rw [show (Matrix.blockDiagonal fun _ : Bool => (1 : Matrix (Fin 2) (Fin 2) ℂ)) = 1 from Matrix.blockDiagonal_one,
      Matrix.one_mul, ← Matrix.mul_assoc, bitZ_flipR]
  have b : image mir (Matrix.blockDiagonal fun _ : Bool => C) = -Matrix.blockDiagonal fun _ : Bool => C := by
    rw [image_block, show WalkCPT.Ym * C.map star * WalkCPT.Ymᴴ = -C from hC]
    exact Matrix.blockDiagonal_neg _
  rw [e, image_mul mir mir_left, b, g, Matrix.neg_mul, Matrix.mul_neg, neg_neg]

/-- **The map takes a walker's read to its inverse**: the read at the angle reversed. It is the record's
    `WalkCPT.cpt_read`, written for the walker and its own reader bit. -/
theorem image_readR (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (θ : ℝ) :
    image mir (readR C θ) = readR C (-θ) := by
  have e : readR C θ = ((Real.cos θ : ℝ) : ℂ) • 1 + (-(I * ((Real.sin θ : ℝ) : ℂ))) • flipR C := by
    unfold readR
    rw [neg_smul, sub_eq_add_neg]
  have c : star ((Real.cos θ : ℝ) : ℂ) = ((Real.cos θ : ℝ) : ℂ) := Complex.conj_ofReal _
  have d : star (-(I * ((Real.sin θ : ℝ) : ℂ))) = I * ((Real.sin θ : ℝ) : ℂ) := by
    rw [star_neg, star_mul', show star ((Real.sin θ : ℝ) : ℂ) = _ from Complex.conj_ofReal _,
      show star I = -I from Complex.conj_I, neg_mul, neg_neg]
  rw [e, image_add, image_smul, image_smul, image_one mir mir_right, image_flipR C hC, c, d]
  unfold readR
  rw [Real.cos_neg, Real.sin_neg, Complex.ofReal_neg, mul_neg, neg_smul, sub_neg_eq_add]

/-- A walker's read and the read at the angle reversed undo each other. -/
theorem readR_neg_mul (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (θ : ℝ) : readR C (-θ) * readR C θ = 1 := by
  have f : flipR C * flipR C = 1 := by
    ext p q
    obtain ⟨i, b⟩ := p
    obtain ⟨j, b'⟩ := q
    have h := congrFun (congrFun hC i) j
    simp only [Matrix.mul_apply, Fin.sum_univ_two] at h
    simp only [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, flipR]
    cases b <;> cases b' <;> simp [h, Matrix.one_apply]
  have t : ((Real.cos θ : ℝ) : ℂ) * ((Real.cos θ : ℝ) : ℂ) + ((Real.sin θ : ℝ) : ℂ) * ((Real.sin θ : ℝ) : ℂ) = 1 := by
    have := Real.sin_sq_add_cos_sq θ
    exact_mod_cast (by nlinarith : Real.cos θ * Real.cos θ + Real.sin θ * Real.sin θ = 1)
  unfold readR
  rw [Real.cos_neg, Real.sin_neg, Complex.ofReal_neg, mul_neg, neg_smul, sub_neg_eq_add, Matrix.add_mul,
    Matrix.mul_sub, Matrix.mul_sub, Matrix.smul_mul, Matrix.smul_mul, Matrix.smul_mul, Matrix.smul_mul,
    Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_smul, Matrix.one_mul, Matrix.one_mul,
    Matrix.mul_one, f]
  simp only [smul_smul]
  have i2 : I * I = -1 := Complex.I_mul_I
  have u : ((Real.cos θ : ℝ) : ℂ) * ((Real.cos θ : ℝ) : ℂ)
      - I * ((Real.sin θ : ℝ) : ℂ) * (I * ((Real.sin θ : ℝ) : ℂ)) = 1 := by
    linear_combination t - ((Real.sin θ : ℝ) : ℂ) * ((Real.sin θ : ℝ) : ℂ) * i2
  calc _ = (((Real.cos θ : ℝ) : ℂ) * ((Real.cos θ : ℝ) : ℂ)
      - I * ((Real.sin θ : ℝ) : ℂ) * (I * ((Real.sin θ : ℝ) : ℂ))) • (1 : Matrix SR SR ℂ) := by
        rw [mul_comm (I * ((Real.sin θ : ℝ) : ℂ)) ((Real.cos θ : ℝ) : ℂ)]
        module
    _ = 1 := by rw [u, one_smul]

/-! ## 3. The crew -/

section Crew

variable {κ : Type} [Fintype κ] [DecidableEq κ] {τ : Type} [DecidableEq τ]

/-- The map on the whole crew: `mir` on every walker and its reader bit. -/
noncomputable def mirAll (κ : Type) [Fintype κ] : Matrix (κ → SR) (κ → SR) ℂ := tens fun _ : κ => mir

omit [DecidableEq κ] in
theorem tens_star (M : κ → Matrix SR SR ℂ) : (tens M).map star = tens fun k => (M k).map star := by
  ext s t
  simp only [Matrix.map_apply, tens_apply]
  exact map_prod (starRingEnd ℂ) _ _

omit [DecidableEq κ] in
theorem tens_herm (M : κ → Matrix SR SR ℂ) : (tens M)ᴴ = tens fun k => (M k)ᴴ := by
  ext s t
  simp only [Matrix.conjTranspose_apply, tens_apply]
  exact map_prod (starRingEnd ℂ) _ _

theorem mirAll_left : (mirAll κ)ᴴ * mirAll κ = 1 := by
  unfold mirAll
  rw [tens_herm, tens_mul]
  simp only [mir_left]
  exact tens_one

theorem mirAll_right : mirAll κ * (mirAll κ)ᴴ = 1 := by
  unfold mirAll
  rw [tens_herm, tens_mul]
  simp only [mir_right]
  exact tens_one

theorem image_tens (M : κ → Matrix SR SR ℂ) : image (mirAll κ) (tens M) = tens fun k => image mir (M k) := by
  unfold image mirAll
  rw [tens_star, tens_herm, tens_mul, tens_mul]

/-- **What the map makes of a rule on the colour spins**: the numbers conjugated, and read on the line reversed. -/
theorem image_spec (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (f : (κ → Bool) → ℂ) :
    image (mirAll κ) (spec C f) = spec C fun ε => star (f fun k => !ε k) := by
  unfold spec
  rw [image_sum]
  have h : ∀ ε : κ → Bool, image (mirAll κ) (f ε • tens fun k => projOn C (ε k))
      = star (f ε) • tens fun k => projOn C (!ε k) := fun ε => by
    rw [image_smul, image_tens]
    exact congrArg (fun M => star (f ε) • tens M) (funext fun k => image_projOn C hC (ε k))
  rw [Finset.sum_congr rfl fun ε _ => h ε]
  refine Fintype.sum_equiv (Equiv.arrowCongr (Equiv.refl κ) Equiv.boolNot) _ _ fun ε => ?_
  show star (f ε) • (tens fun k => projOn C (!ε k)) = star (f fun k => !(!ε k)) • tens fun k => projOn C (!ε k)
  simp only [Bool.not_not]

theorem star_turn (x : ℝ) : star (turn x) = turn (-x) := by
  unfold turn
  rw [star_sub, star_mul', show star ((Real.cos x : ℝ) : ℂ) = _ from Complex.conj_ofReal _,
    show star ((Real.sin x : ℝ) : ℂ) = _ from Complex.conj_ofReal _, show star I = -I from Complex.conj_I,
    Real.cos_neg, Real.sin_neg, Complex.ofReal_neg, mul_neg, neg_mul]

/-- **THE MAP TAKES THE PAIRS' MEETING TO ITS INVERSE**, at every number of walkers, every placement and every table of
    strengths: a product of two colour spins is the same on the line reversed. -/
theorem image_pairs (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (g : κ → κ → ℝ) (X : κ → τ) :
    image (mirAll κ) (crewMeetOn C g X) = crewMeetOn C (fun j k => -g j k) X := by
  unfold crewMeetOn
  rw [image_spec C hC]
  refine congrArg (spec C) (funext fun ε => ?_)
  rw [e2_not, star_turn]
  have h := e2_add g (fun j k => -g j k) X ε
  simp only [add_neg_cancel, e2_zero] at h
  exact congrArg turn (by linarith)

theorem pairs_kept (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (g : κ → κ → ℝ) (X : κ → τ) :
    image (mirAll κ) (crewMeetOn C g X) * crewMeetOn C g X = 1 := by
  rw [image_pairs C hC, ← crewMeet_add C hC2]
  simp only [neg_add_cancel]
  exact crewMeet_zero C X

theorem reads_kept (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (θs : κ → ℝ) :
    image (mirAll κ) (tens fun k => readR C (θs k)) * tens (fun k => readR C (θs k)) = 1 := by
  rw [image_tens, tens_mul]
  simp only [image_readR C hC, readR_neg_mul C hC2]
  exact tens_one

/-- **THE MAP KEEPS THE WHOLE RULE UNDER THE PAIRS' READING**, at every number of walkers, every placement, every read
    angle and every table of strengths: its image is its inverse, as the record proves for the travel and the read. -/
theorem rule_kept {ι : Type} (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (X : κ → τ) (w : κ → ι) :
    image (mirAll κ) (crewRuleOn C ϑ g X w) * crewRuleOn C ϑ g X w = 1 := by
  have c := crewRule_order C ϑ g X w
  calc image (mirAll κ) (crewRuleOn C ϑ g X w) * crewRuleOn C ϑ g X w
      = image (mirAll κ) (tens fun k => readR C (ϑ (w k)))
          * (image (mirAll κ) (crewMeetOn C (fun j k => g (w j) (w k)) X) * crewMeetOn C (fun j k => g (w j) (w k)) X)
          * tens (fun k => readR C (ϑ (w k))) := by
        rw [show image (mirAll κ) (crewRuleOn C ϑ g X w) = _ from image_mul _ mirAll_left _ _, c]
        simp only [Matrix.mul_assoc]
    _ = 1 := by rw [pairs_kept C hC2 hC, Matrix.mul_one, reads_kept C hC2 hC]

/-! ### What the map asks of a rule on the colour spins -/

omit [Fintype κ] [DecidableEq κ] in
theorem projOn_ne_zero (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (b : Bool) : projOn C b ≠ 0 := by
  intro h
  have z : image mir (0 : Matrix SR SR ℂ) = 0 := by
    unfold image
    rw [show (0 : Matrix SR SR ℂ).map star = 0 from by ext i j; simp, Matrix.mul_zero, Matrix.zero_mul]
  have h' : projOn C (!b) = 0 := by rw [← image_projOn C hC b, h, z]
  have w : projOn C false + projOn C true = 1 := projOn_whole C
  have o : (1 : Matrix SR SR ℂ) = 0 := by
    rw [← w]
    cases b
    · rw [h, show projOn C true = 0 from h', add_zero]
    · rw [h, show projOn C false = 0 from h', add_zero]
  exact one_ne_zero (α := ℂ) (by simpa using congrFun (congrFun o (0, false)) (0, false))

omit [DecidableEq κ] in
theorem tens_ne_zero (M : κ → Matrix SR SR ℂ) (h : ∀ k, M k ≠ 0) : tens M ≠ 0 := by
  have e : ∀ k, ∃ p : SR × SR, M k p.1 p.2 ≠ 0 := fun k => by
    by_contra c
    push Not at c
    exact h k (by ext i j; exact c (i, j))
  choose p hp using e
  intro z
  have t : tens M (fun k => (p k).1) (fun k => (p k).2) = 0 := by rw [z]; rfl
  exact Finset.prod_ne_zero_iff.mpr (fun k _ => hp k) t

/-- On one choice of the line's values a rule on the colour spins is its number there. -/
theorem spec_at (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (f : (κ → Bool) → ℂ) (ε₀ : κ → Bool) :
    spec C f * tens (fun k => projOn C (ε₀ k)) = f ε₀ • tens fun k => projOn C (ε₀ k) := by
  unfold spec
  rw [Matrix.sum_mul, Finset.sum_eq_single ε₀]
  · rw [Matrix.smul_mul, tens_mul]
    exact congrArg (fun M => f ε₀ • tens M) (funext fun k => projOn_sq C hC2 (ε₀ k))
  · intro ε _ hε
    obtain ⟨k, hk⟩ := Function.ne_iff.mp hε
    have hk' : ε₀ k = !ε k := by cases h : ε k <;> cases h' : ε₀ k <;> simp_all
    rw [Matrix.smul_mul, tens_mul, tens_eq_zero _ k (by rw [hk']; exact projOn_off C hC2 (ε k)), smul_zero]
  · exact fun h => absurd (Finset.mem_univ ε₀) h

theorem spec_one_iff (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (f : (κ → Bool) → ℂ) :
    spec C f = 1 ↔ ∀ ε, f ε = 1 := by
  constructor
  · intro h ε
    have a := spec_at C hC2 f ε
    rw [h, Matrix.one_mul] at a
    have n := tens_ne_zero (fun k => projOn C (ε k)) fun k => projOn_ne_zero C hC (ε k)
    have z : (f ε - 1) • tens (fun k => projOn C (ε k)) = 0 := by rw [sub_smul, one_smul, ← a, sub_self]
    exact sub_eq_zero.mp ((smul_eq_zero.mp z).resolve_right n)
  · intro h
    rw [show f = fun _ => 1 from funext h]
    exact spec_one C

/-- **WHAT THE MAP ASKS OF A MEETING**: a rule that gives each choice of the line's values a phase is kept, its image
    its inverse, exactly when it is the same rule on the line reversed. -/
theorem kept_iff (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (f : (κ → Bool) → ℂ)
    (hf : ∀ ε, star (f ε) * f ε = 1) :
    image (mirAll κ) (spec C f) * spec C f = 1 ↔ ∀ ε, f (fun k => !ε k) = f ε := by
  rw [image_spec C hC, spec_mul C hC2, spec_one_iff C hC2 hC]
  refine forall_congr' fun ε => ?_
  have n : star (f fun k => !ε k) ≠ 0 := fun h => by
    have := hf fun k => !ε k
    rw [h, zero_mul] at this
    exact zero_ne_one this
  constructor
  · intro h
    exact mul_left_cancel₀ n ((hf _).trans h.symm)
  · intro h
    rw [← h]
    exact hf _

/-- **AT AN ODD NUMBER ON A SITE THE MAP TAKES THE SET'S MEETING TO ITSELF**, where a kept rule goes to its inverse. -/
theorem image_set_odd (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (κ₀ : ℝ) (h : Odd (Fintype.card κ)) :
    image (mirAll κ) (crewSetOn C κ₀ : Matrix (κ → SR) (κ → SR) ℂ) = crewSetOn C κ₀ := by
  unfold crewSetOn
  rw [image_spec C hC]
  refine congrArg (spec C) (funext fun ε => ?_)
  rw [star_turn, prod_sg_not, h.neg_one_pow]
  exact congrArg turn (by ring)

/-- At an even number on a site it is kept. -/
theorem image_set_even (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (κ₀ : ℝ) (h : Even (Fintype.card κ)) :
    image (mirAll κ) (crewSetOn C κ₀ : Matrix (κ → SR) (κ → SR) ℂ) = crewSetOn C (-κ₀) := by
  unfold crewSetOn
  rw [image_spec C hC]
  refine congrArg (spec C) (funext fun ε => ?_)
  rw [star_turn, prod_sg_not, h.neg_one_pow]
  exact congrArg turn (by ring)

/-- **THE SET'S READING IS NOT KEPT AT THREE, NOR AT ANY ODD NUMBER ON A SITE**, at every angle whose sine is not
    zero. -/
theorem set_kept_iff (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (κ₀ : ℝ)
    (h : Odd (Fintype.card κ)) :
    image (mirAll κ) (crewSetOn C κ₀ : Matrix (κ → SR) (κ → SR) ℂ) * crewSetOn C κ₀ = 1 ↔ Real.sin κ₀ = 0 := by
  have hf : ∀ ε : κ → Bool, star (turn (κ₀ * ∏ k, sg (ε k))) * turn (κ₀ * ∏ k, sg (ε k)) = 1 := fun ε => by
    rw [star_turn, ← turn_add, neg_add_cancel, turn_zero]
  unfold crewSetOn
  rw [kept_iff C hC2 hC _ hf]
  have im : ∀ x : ℝ, (turn x).im = -Real.sin x := fun x => by
    unfold turn
    rw [Complex.sub_im, Complex.ofReal_im, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
      Complex.I_im]
    ring
  constructor
  · intro a
    have e := congrArg Complex.im (a fun _ => false)
    rw [prod_sg_not, h.neg_one_pow, im, im] at e
    simp only [sg_false, Finset.prod_const_one, mul_one, mul_neg, Real.sin_neg] at e
    linarith
  · intro hs ε
    rw [prod_sg_not, h.neg_one_pow]
    have t : turn (-κ₀) = turn κ₀ := by
      unfold turn
      rw [Real.cos_neg, Real.sin_neg, hs, neg_zero]
    rcases prod_sg_pm ε with e | e <;> rw [e]
    · simpa using t
    · simpa using t.symm

end Crew

/-! ## 4. What the map leaves at three on a site -/

section Three

variable {τ : Type} [DecidableEq τ]

/-- A number of size one is a turn. -/
theorem exists_turn (c : ℂ) (h : star c * c = 1) : ∃ x : ℝ, c = turn x := by
  have n : ‖c‖ = 1 := by
    have h' : ((‖c‖ ^ 2 : ℝ) : ℂ) = 1 := by
      rw [← h]
      exact_mod_cast (Complex.conj_mul' c).symm
    have h2 : ‖c‖ ^ 2 = 1 := by exact_mod_cast h'
    nlinarith [norm_nonneg c]
  refine ⟨-c.arg, ?_⟩
  have e := Complex.norm_mul_exp_arg_mul_I c
  rw [n, Complex.ofReal_one, one_mul, Complex.exp_mul_I] at e
  unfold turn
  rw [Real.cos_neg, Real.sin_neg, Complex.ofReal_neg, mul_neg, sub_neg_eq_add, Complex.ofReal_cos, Complex.ofReal_sin,
    mul_comm I]
  exact e.symm

/-- **AT THREE ON A SITE THE MAP LEAVES ONE MEETING**: a rule that gives each choice of the three walkers' values a
    phase, alike for the walkers, is kept exactly when it is the pairs' meeting at one strength `g`, times one phase of
    the count, `turn c`. The product of all three is out. -/
theorem three_forced (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (f : (Fin 3 → Bool) → ℂ)
    (hf : ∀ ε, star (f ε) * f ε = 1) (alike : ∀ (π : Equiv.Perm (Fin 3)) (ε : Fin 3 → Bool), f (ε ∘ π) = f ε)
    (X : Fin 3 → τ) (hX : ∀ j k, X j = X k) :
    image (mirAll (Fin 3)) (spec C f) * spec C f = 1
      ↔ ∃ c g : ℝ, spec C f = turn c • crewMeetOn C (fun _ _ => g) X := by
  have sp : ∀ c g : ℝ, turn c • crewMeetOn C (fun _ _ => g) X
      = spec C fun ε : Fin 3 → Bool => turn (c + g * (sg (ε 0) * sg (ε 1) + sg (ε 0) * sg (ε 2) + sg (ε 1) * sg (ε 2))) := by
    intro c g
    unfold crewMeetOn
    rw [← spec_smul]
    refine congrArg (spec C) (funext fun ε => ?_)
    rw [← turn_add, e2_three _ X hX]
    exact congrArg turn (by ring)
  constructor
  · intro h
    have k := (kept_iff C hC2 hC f hf).mp h
    obtain ⟨x, hx⟩ := exists_turn _ (hf fun _ => false)
    obtain ⟨y, hy⟩ := exists_turn _ (hf ![false, false, true])
    refine ⟨y + (x - y) / 4, (x - y) / 4, ?_⟩
    rw [sp]
    refine congrArg (spec C) (funext fun ε => ?_)
    have s1 : f ![false, true, false] = f ![false, false, true] := by
      rw [← alike (Equiv.swap 1 2) ![false, false, true]]
      exact congrArg f (by decide)
    have s2 : f ![true, false, false] = f ![false, false, true] := by
      rw [← alike (Equiv.swap 0 2) ![false, false, true]]
      exact congrArg f (by decide)
    have z0 : f ![false, false, false] = turn x := by rw [← hx]; exact congrArg f (by decide)
    have up : turn (y + (x - y) / 4 + (x - y) / 4 * 3) = turn x := congrArg turn (by ring)
    have dn : turn (y + (x - y) / 4 + (x - y) / 4 * (-1)) = turn y := congrArg turn (by ring)
    have r : ∀ a b c : Bool, f ![!a, !b, !c] = f ![a, b, c] := fun a b c => by
      rw [← k ![a, b, c]]
      exact congrArg f (by funext i; fin_cases i <;> rfl)
    have w : ε = ![ε 0, ε 1, ε 2] := by funext i; fin_cases i <;> rfl
    rw [w]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.head_cons, Matrix.tail_cons]
    have v : ∀ a b c : Bool, sg a * sg b + sg a * sg c + sg b * sg c = if a = b ∧ b = c then 3 else -1 := by
      intro a b c
      cases a <;> cases b <;> cases c <;> norm_num [sg]
    have t := r false false false
    have t1 := r false false true
    have t2 := r false true false
    have t3 := r true false false
    simp only [Bool.not_false, Bool.not_true] at t t1 t2 t3
    have val : ∀ a b c : Bool, f ![a, b, c] = if a = b ∧ b = c then turn x else turn y := by
      intro a b c
      cases a <;> cases b <;> cases c <;>
        simp only [t, t1, t2, t3, s1, s2, z0, hy, and_self, and_true, and_false, ite_true, ite_false, reduceCtorEq]
    rw [v, val]
    by_cases q : ε 0 = ε 1 ∧ ε 1 = ε 2
    · rw [ite_eq_left q, ite_eq_left q, up]
    · rw [ite_eq_right q, ite_eq_right q, dn]
  · rintro ⟨c, g, h⟩
    rw [h, sp, kept_iff C hC2 hC _ fun ε => by rw [star_turn, ← turn_add, neg_add_cancel, turn_zero]]
    intro ε
    simp only [sg_not]
    exact congrArg turn (by ring)

/-- **THE SET'S MEETING OF THREE IS NO PAIRS' MEETING**, at any strength and with any phase of the count, at every angle
    whose sine is not zero. -/
theorem set_three_apart (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (κ₀ : ℝ)
    (hs : Real.sin κ₀ ≠ 0) (X : Fin 3 → τ) (hX : ∀ j k, X j = X k) :
    ¬ ∃ c g : ℝ, crewSetOn C κ₀ = turn c • crewMeetOn C (fun _ _ => g) X := by
  intro h
  have hf : ∀ ε : Fin 3 → Bool, star (turn (κ₀ * ∏ k, sg (ε k))) * turn (κ₀ * ∏ k, sg (ε k)) = 1 := fun ε => by
    rw [star_turn, ← turn_add, neg_add_cancel, turn_zero]
  have al : ∀ (π : Equiv.Perm (Fin 3)) (ε : Fin 3 → Bool),
      turn (κ₀ * ∏ k, sg ((ε ∘ π) k)) = turn (κ₀ * ∏ k, sg (ε k)) := fun π ε =>
    congrArg (fun r => turn (κ₀ * r)) (Equiv.prod_comp π fun k => sg (ε k))
  have k := (three_forced C hC2 hC _ hf al X hX).mpr h
  exact hs ((set_kept_iff (κ := Fin 3) C hC2 hC κ₀ (by decide)).mp k)

end Three

/-! ## 5. The whole beat, read backward, in any field on the links -/

section Beat

variable {κ : Type} [Fintype κ] [DecidableEq κ] {G : Type} [AddCommGroup G] {ι : Type} {n : ℕ}

/-- A matrix on one walker's own state, as one matrix on every walker's. -/
theorem own_tens (k : κ) (M : Matrix SR SR ℂ) (v : (κ → SR) → ℂ) :
    own k M v = tens (Function.update (fun _ => 1) k M) *ᵥ v := by
  funext s
  show ∑ t, M (s k) t * v (Function.update s k t)
    = ∑ r : κ → SR, (∏ j, Function.update (fun _ => (1 : Matrix SR SR ℂ)) k M j (s j) (r j)) * v r
  have inj : Function.Injective fun t => Function.update s k t := Function.update_injective s k
  rw [← Finset.sum_subset (Finset.subset_univ (Finset.univ.image fun t => Function.update s k t)),
    Finset.sum_image fun _ _ _ _ h => inj h]
  · refine Finset.sum_congr rfl fun t _ => congrArg (· * _) ?_
    rw [Finset.prod_eq_single k]
    · rw [Function.update_self, Function.update_self]
    · intro j _ hj
      rw [Function.update_of_ne hj, Function.update_of_ne hj, Matrix.one_apply_eq]
    · exact fun h => absurd (Finset.mem_univ k) h
  · intro r _ hr
    have ne : Function.update s k (r k) ≠ r := fun h => hr (Finset.mem_image.mpr ⟨r k, Finset.mem_univ _, h⟩)
    obtain ⟨j, hj⟩ := Function.ne_iff.mp ne
    have hjk : j ≠ k := fun h => hj (by rw [h, Function.update_self])
    rw [Function.update_of_ne hjk] at hj
    rw [Finset.prod_eq_zero (Finset.mem_univ j) (by rw [Function.update_of_ne hjk, Matrix.one_apply_ne hj]), zero_mul]

/-- The map after a matrix on one walker's own state is the matrix's image on that walker, after the map. -/
theorem mirrored_own (k : κ) (M : Matrix SR SR ℂ) (v : (κ → SR) → ℂ) :
    mirrored (mirAll κ) (own k M v) = own k (image mir M) (mirrored (mirAll κ) v) := by
  rw [own_tens, own_tens, mirrored_mulVec _ mirAll_left, image_tens]
  refine congrArg (fun N => tens N *ᵥ _) (funext fun j => ?_)
  by_cases h : j = k
  · rw [h, Function.update_self, Function.update_self]
  · rw [Function.update_of_ne h, Function.update_of_ne h, image_one mir mir_right]

/-- **The map turns a hop's two projectors into each other**: the part that came from behind comes from ahead. -/
theorem image_recordProj (a : Axis) (b : Bool) : image mir (recordProj a b) = recordProj a (!b) := by
  have h : WalkCPT.Ym * (Encounter.spinProj a b).map star * WalkCPT.Ymᴴ = Encounter.spinProj a (!b) := by
    have sb : ∀ b : Bool, Encounter.spinProj a b = half (Encounter.pauli a) (!b) := fun b => by
      cases b
      · simp only [Encounter.spinProj, half, Bool.not_false, sg_true, Complex.ofReal_neg, Complex.ofReal_one]
        rfl
      · simp only [Encounter.spinProj, half, Bool.not_true, sg_false, Complex.ofReal_one]
        rfl
    have e := image_projOn (Encounter.pauli a) (pauli_turned a) (!b)
    rw [projOn, projOn, image_block] at e
    have e' := Matrix.blockDiagonal_injective e
    rw [sb b, sb (!b)]
    exact congrFun e' false
  exact (image_block (Encounter.spinProj a b)).trans (congrArg (fun M => Matrix.blockDiagonal fun _ : Bool => M) h)

/-- **The map on a state of the crew**, at every placement and every set of words: conjugation, and `mir` on every
    walker and its reader bit. The places and the words stay. -/
noncomputable def mirrorState (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    Places κ n → (κ → ι) → (κ → SR) → ℂ := fun X w => mirrored (mirAll κ) (Ψ X w)

omit [Fintype κ] in
/-- One walker's hop undone. -/
def crewUnhop {V : Type} [AddCommGroup V] (C : Crew κ V G) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : Places κ n → V) : Places κ n → V := fun X =>
  (C.spin k).up a (C.turn (Pi.single k (-(talong u a m (X k)))) (Ψ (Function.update X k (tmove a (m : ℤ) (X k)))))
    + (C.spin k).dn a (C.turn (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k))))
      (Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k)))))

omit [Fintype κ] in
theorem hop_unhop {V : Type} [AddCommGroup V] (C : Crew κ V G) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : Places κ n → V) : crewHop C u a m k (crewUnhop C u a m k Ψ) = Ψ := by
  funext X
  have b : tmove a (m : ℤ) (tmove a (-(m : ℤ)) (X k)) = X k := by rw [tmove_tmove, neg_add_cancel, tmove_zero]
  have f : tmove a (-(m : ℤ)) (tmove a (m : ℤ) (X k)) = X k := by rw [tmove_tmove, add_neg_cancel, tmove_zero]
  have t1 : ∀ (h : κ → G) (v : V), C.turn h (C.turn (-h) v) = v := fun h v => by
    rw [← C.turn_add, add_neg_cancel, C.turn_zero]
  have t2 : ∀ (h : κ → G) (v : V), C.turn (-h) (C.turn h v) = v := fun h v => by
    rw [← C.turn_add, neg_add_cancel, C.turn_zero]
  simp only [crewHop, crewUnhop, Function.update_self, Function.update_idem, b, f, Function.update_eq_self,
    Pi.single_neg, C.turn_map_add, C.turn_up, C.turn_dn, (C.spin k).up_add, (C.spin k).dn_add, (C.spin k).up_up,
    (C.spin k).dn_dn, (C.spin k).up_dn, (C.spin k).dn_up, t1, t2, add_zero, zero_add, (C.spin k).whole]

/-- **THE MAP TAKES A HOP TO THE HOP UNDONE, WITH THE CHARGES REVERSED**, in every field on the links: one walker of the
    crew, every word table, every step. -/
theorem mirror_hop (z : AddChar G ℂ) (hz : ∀ θ, star (z θ) = z (-θ)) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ)
    (k : κ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    mirrorState (crewHop (wordCrew (recordSpins κ) z q) u a m k Ψ)
      = crewUnhop (wordCrew (recordSpins κ) z fun j i => -q j i) u a m k (mirrorState Ψ) := by
  funext X w
  have hm : ∀ (c : ℂ) (v : (κ → SR) → ℂ), mirrored (mirAll κ) (c • v) = star c • mirrored (mirAll κ) v := fun c v => by
    unfold mirrored
    rw [show (fun s => star ((c • v) s)) = star c • fun s => star (v s) from funext fun s => star_mul' c (v s),
      Matrix.mulVec_smul]
  have ha : ∀ v v' : (κ → SR) → ℂ, mirrored (mirAll κ) (v + v') = mirrored (mirAll κ) v + mirrored (mirAll κ) v' := by
    intro v v'
    unfold mirrored
    rw [show (fun s => star ((v + v') s)) = (fun s => star (v s)) + fun s => star (v' s) from
      funext fun s => star_add (v s) (v' s), Matrix.mulVec_add]
  show mirrored (mirAll κ)
      (own k (recordProj a true) (z (total q w (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k)))))
          • Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w)
        + own k (recordProj a false) (z (total q w (Pi.single k (-(talong u a m (X k)))))
          • Ψ (Function.update X k (tmove a (m : ℤ) (X k))) w))
    = own k (recordProj a true) (z (total (fun j i => -q j i) w (Pi.single k (-(talong u a m (X k)))))
          • mirrored (mirAll κ) (Ψ (Function.update X k (tmove a (m : ℤ) (X k))) w))
      + own k (recordProj a false) (z (total (fun j i => -q j i) w (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k)))))
          • mirrored (mirAll κ) (Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w))
  rw [ha, mirrored_own, mirrored_own, hm, hm, image_recordProj, image_recordProj, hz, hz, total_single, total_single,
    total_single, total_single, neg_smul, neg_smul, smul_neg, add_comm]
  rfl

/-- The record's two turns by an angle have the property the map asks of one. -/
theorem phase_star (θ : ℝ) : star (phaseChar θ) = phaseChar (-θ) := by
  show (starRingEnd ℂ) (Complex.exp ((θ : ℂ) * Complex.I)) = Complex.exp (((-θ : ℝ) : ℂ) * Complex.I)
  rw [← Complex.exp_conj, map_mul, Complex.conj_ofReal, Complex.conj_I, Complex.ofReal_neg, mul_neg, neg_mul]

theorem quarter_star (k : ℤ) : star (quarterChar k) = quarterChar (-k) := by
  show (starRingEnd ℂ) (Complex.I ^ k) = Complex.I ^ (-k)
  rw [map_zpow₀, Complex.conj_I, _root_.zpow_neg, ← _root_.inv_zpow, Complex.inv_I]

/-- A rule on the walkers' spins and bits at each placement and each set of words. -/
abbrev Meets (κ ι : Type) (n : ℕ) := Places κ n → (κ → ι) → Matrix (κ → SR) (κ → SR) ℂ

/-- The rule `R'` is the map's answer to the rule `R`: at every placement and every set of words it undoes the image of
    `R`. A rule is its own answer exactly when the map keeps it. -/
def Answers (R' R : Meets κ ι n) : Prop := ∀ X w, R' X w * image (mirAll κ) (R X w) = 1

/-- The pieces of the walk in the opposite order: the last sub-step first, in each the rule first and then the hops, the
    walkers in the opposite order. -/
def crewReversed {V : Type} [AddCommGroup V] (C : Crew κ V G) (K : Places κ n → V → V) (ks : List κ) (u : TLinks n G)
    (l : List SubStep) (Ψ : Places κ n → V) : Places κ n → V :=
  l.foldr (fun s Φ => ks.foldr (fun k Φ => crewHop C u s.axis s.size k Φ) (crewRule K Φ)) Ψ

theorem mirror_hops (z : AddChar G ℂ) (hz : ∀ θ, star (z θ) = z (-θ)) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis)
    (m : ℕ) : ∀ (ks : List κ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ),
      ks.foldr (fun k Φ => crewHop (wordCrew (recordSpins κ) z fun j i => -q j i) u a m k Φ)
          (mirrorState (ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) u a m k Φ) Ψ))
        = mirrorState Ψ
  | [], _ => rfl
  | k :: ks, Ψ => by
    rw [List.foldr_cons, List.foldl_cons, mirror_hops z hz q u a m ks, mirror_hop z hz, hop_unhop]

/-- **A WALK READ BACKWARD**, for every rule, every number of walkers, every table of words, every field on the links and
    every list of sub-steps. Take what the walk makes of a state and put the map on it. Then run the same pieces in the
    opposite order, with every charge reversed and the rule's answer in the rule's place: the map of the state one began
    with comes back. -/
theorem walk_backward (z : AddChar G ℂ) (hz : ∀ θ, star (z θ) = z (-θ)) (q : κ → ι → ℤ) (u : TLinks n G)
    (R R' : Meets κ ι n) (hR : Answers R' R) (ks : List κ) :
    ∀ (l : List SubStep) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ),
      crewReversed (wordCrew (recordSpins κ) z fun j i => -q j i) (wordwise fun X w v => R' X w *ᵥ v) ks u l
          (mirrorState (crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u l Ψ))
        = mirrorState Ψ
  | [], _ => rfl
  | s :: l, Ψ => by
    have ih := walk_backward z hz q u R R' hR ks l
      (crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u s Ψ)
    have e : crewReversed (wordCrew (recordSpins κ) z fun j i => -q j i) (wordwise fun X w v => R' X w *ᵥ v) ks u
        (s :: l) (mirrorState (crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u (s :: l) Ψ))
        = ks.foldr (fun k Φ => crewHop (wordCrew (recordSpins κ) z fun j i => -q j i) u s.axis s.size k Φ)
          (crewRule (wordwise fun X w v => R' X w *ᵥ v)
            (crewReversed (wordCrew (recordSpins κ) z fun j i => -q j i) (wordwise fun X w v => R' X w *ᵥ v) ks u l
              (mirrorState (crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u l
                (crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u s Ψ))))) := rfl
    rw [e, ih]
    have r : crewRule (wordwise fun X w v => R' X w *ᵥ v)
        (mirrorState (crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u s Ψ))
        = mirrorState (ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ) Ψ) := by
      funext X w
      show R' X w *ᵥ mirrored (mirAll κ) (R X w *ᵥ _) = mirrored (mirAll κ) _
      rw [mirrored_mulVec _ mirAll_left, Matrix.mulVec_mulVec, hR X w, Matrix.one_mulVec]
    rw [r]
    exact mirror_hops z hz q u s.axis s.size ks Ψ

omit [Fintype κ] in
theorem unhop_hop {V : Type} [AddCommGroup V] (C : Crew κ V G) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : Places κ n → V) : crewUnhop C u a m k (crewHop C u a m k Ψ) = Ψ := by
  funext X
  have b : tmove a (m : ℤ) (tmove a (-(m : ℤ)) (X k)) = X k := by rw [tmove_tmove, neg_add_cancel, tmove_zero]
  have f : tmove a (-(m : ℤ)) (tmove a (m : ℤ) (X k)) = X k := by rw [tmove_tmove, add_neg_cancel, tmove_zero]
  have t1 : ∀ (h : κ → G) (v : V), C.turn h (C.turn (-h) v) = v := fun h v => by
    rw [← C.turn_add, add_neg_cancel, C.turn_zero]
  have t2 : ∀ (h : κ → G) (v : V), C.turn (-h) (C.turn h v) = v := fun h v => by
    rw [← C.turn_add, neg_add_cancel, C.turn_zero]
  simp only [crewHop, crewUnhop, Function.update_self, Function.update_idem, b, f, Function.update_eq_self,
    Pi.single_neg, C.turn_map_add, C.turn_up, C.turn_dn, (C.spin k).up_add, (C.spin k).dn_add, (C.spin k).up_up,
    (C.spin k).dn_dn, (C.spin k).up_dn, (C.spin k).dn_up, t1, t2, add_zero, zero_add, (C.spin k).whole]

omit [Fintype κ] in
theorem hops_onto {V : Type} [AddCommGroup V] (C : Crew κ V G) (u : TLinks n G) (a : Axis) (m : ℕ) :
    ∀ (ks : List κ) (Φ : Places κ n → V), ∃ Ψ, ks.foldl (fun Φ k => crewHop C u a m k Φ) Ψ = Φ
  | [], Φ => ⟨Φ, rfl⟩
  | k :: ks, Φ => by
    obtain ⟨Ψ, h⟩ := hops_onto C u a m ks Φ
    exact ⟨crewUnhop C u a m k Ψ, by rw [List.foldl_cons, hop_unhop, h]⟩

omit [Fintype κ] in
theorem hops_apart {V : Type} [AddCommGroup V] (C : Crew κ V G) (u : TLinks n G) (a : Axis) (m : ℕ) :
    ∀ (ks : List κ) (Φ Φ' : Places κ n → V),
      ks.foldr (fun k Φ => crewHop C u a m k Φ) Φ = ks.foldr (fun k Φ => crewHop C u a m k Φ) Φ' → Φ = Φ'
  | [], _, _, h => h
  | k :: ks, Φ, Φ', h => by
    rw [List.foldr_cons, List.foldr_cons] at h
    exact hops_apart C u a m ks Φ Φ' (by rw [← unhop_hop C u a m k (ks.foldr _ Φ), h, unhop_hop])

/-- The map on a state has a state for every state. -/
theorem mirrored_onto (v : (κ → SR) → ℂ) : ∃ v', mirrored (mirAll κ) v' = v := by
  refine ⟨fun s => star (((mirAll κ)ᴴ *ᵥ v) s), ?_⟩
  unfold mirrored
  simp only [star_star]
  rw [Matrix.mulVec_mulVec, mirAll_right, Matrix.one_mulVec]

/-- **ONE SUB-STEP COMES BACK THROUGH THE SAME RULE EXACTLY WHERE THE MAP KEEPS THE RULE**: for every rule, every step,
    every field on the links. So the pairs' reading comes back at every number on a site, and the set's does not at
    three. -/
theorem step_backward_iff (z : AddChar G ℂ) (hz : ∀ θ, star (z θ) = z (-θ)) (q : κ → ι → ℤ) (u : TLinks n G)
    (R : Meets κ ι n) (ks : List κ) (s : SubStep) :
    (∀ Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ,
      crewReversed (wordCrew (recordSpins κ) z fun j i => -q j i) (wordwise fun X w v => R X w *ᵥ v) ks u [s]
          (mirrorState (crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u [s] Ψ))
        = mirrorState Ψ)
      ↔ Answers R R := by
  constructor
  · intro h X w
    refine Matrix.ext_of_mulVec_single fun t => ?_
    obtain ⟨v', hv'⟩ := mirrored_onto (Pi.single t 1 : (κ → SR) → ℂ)
    obtain ⟨Ψ, hΨ⟩ := hops_onto (wordCrew (recordSpins κ) z q) u s.axis s.size ks
      (fun _ _ => v' : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    have a := h Ψ
    rw [← mirror_hops z hz q u s.axis s.size ks Ψ] at a
    have b := congrFun (congrFun (hops_apart _ u s.axis s.size ks _ _ a) X) w
    rw [hΨ] at b
    have c : R X w *ᵥ mirrored (mirAll κ) (R X w *ᵥ v') = mirrored (mirAll κ) v' := by
      have d : (ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ) Ψ) X w = v' := by rw [hΨ]
      have e : crewRule (wordwise fun X w v => R X w *ᵥ v)
          (mirrorState (crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => R X w *ᵥ v) ks u [s] Ψ)) X w
          = R X w *ᵥ mirrored (mirAll κ) (R X w *ᵥ
            (ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ) Ψ) X w) := rfl
      rw [d] at e
      exact e.symm.trans b
    rw [mirrored_mulVec _ mirAll_left, Matrix.mulVec_mulVec, hv'] at c
    rw [c, Matrix.one_mulVec]
  · intro h Ψ
    exact walk_backward z hz q u R R h ks [s] Ψ

/-- So under the set's reading, with three or any odd number on one site, a sub-step does not come back through the same
    rule: the set's rule is not its own answer. -/
theorem set_not_its_answer [Nonempty (TSite n)] [Nonempty ι] (ϑ : ι → ℝ) (κ₀ : ℝ) (h : Odd (Fintype.card κ))
    (h2 : 2 ≤ Fintype.card κ) (hs : Real.sin κ₀ ≠ 0) :
    ¬ Answers (fun (X : Places κ n) (w : κ → ι) => setRuleOn Encounter.colour ϑ κ₀ X w)
      (fun X w => setRuleOn Encounter.colour ϑ κ₀ X w) := by
  intro a
  obtain ⟨y⟩ := ‹Nonempty (TSite n)›
  obtain ⟨i⟩ := ‹Nonempty ι›
  have b := a (fun _ => y) fun _ => i
  have hC2 := ThreeAtSite.colour_mul_self
  have e : setRuleOn Encounter.colour ϑ κ₀ (fun _ : κ => y) (fun _ => i)
      = tens (fun _ : κ => readR Encounter.colour (ϑ i)) * crewSetOn Encounter.colour κ₀ := by
    unfold setRuleOn
    rw [setMeet_together _ _ _ (fun _ _ => rfl) h2]
  simp only [e] at b
  have o : image (mirAll κ) (tens fun _ : κ => readR Encounter.colour (ϑ i)) * tens (fun _ : κ => readR Encounter.colour (ϑ i)) = 1 :=
    reads_kept _ hC2 colour_turned fun _ => ϑ i
  have r : (tens fun _ : κ => readR Encounter.colour (ϑ i)) * image (mirAll κ) (tens fun _ : κ => readR Encounter.colour (ϑ i)) = 1 :=
    mul_eq_one_comm.mp o
  have c : tens (fun _ : κ => readR Encounter.colour (ϑ i)) * crewSetOn Encounter.colour κ₀
      = crewSetOn Encounter.colour κ₀ * tens (fun _ : κ => readR Encounter.colour (ϑ i)) := reads_spec _ (fun _ => ϑ i) _
  have b' := mul_eq_one_comm.mp b
  rw [image_mul _ mirAll_left] at b'
  have k : image (mirAll κ) (crewSetOn Encounter.colour κ₀ : Matrix (κ → SR) (κ → SR) ℂ) * crewSetOn Encounter.colour κ₀ = 1 := by
    have f : image (mirAll κ) (crewSetOn Encounter.colour κ₀ : Matrix (κ → SR) (κ → SR) ℂ)
        * (tens (fun _ : κ => readR Encounter.colour (ϑ i)) * crewSetOn Encounter.colour κ₀)
        = tens fun _ : κ => readR Encounter.colour (ϑ i) := by
      calc _ = ((tens fun _ : κ => readR Encounter.colour (ϑ i))
            * image (mirAll κ) (tens fun _ : κ => readR Encounter.colour (ϑ i)))
            * (image (mirAll κ) (crewSetOn Encounter.colour κ₀ : Matrix (κ → SR) (κ → SR) ℂ)
              * (tens (fun _ : κ => readR Encounter.colour (ϑ i)) * crewSetOn Encounter.colour κ₀)) := by
            rw [r, Matrix.one_mul]
        _ = (tens fun _ : κ => readR Encounter.colour (ϑ i))
            * (image (mirAll κ) (tens fun _ : κ => readR Encounter.colour (ϑ i))
              * image (mirAll κ) (crewSetOn Encounter.colour κ₀ : Matrix (κ → SR) (κ → SR) ℂ)
              * (tens (fun _ : κ => readR Encounter.colour (ϑ i)) * crewSetOn Encounter.colour κ₀)) := by
            simp only [Matrix.mul_assoc]
        _ = _ := by rw [b', Matrix.mul_one]
    rw [c, ← Matrix.mul_assoc] at f
    calc _ = (image (mirAll κ) (crewSetOn Encounter.colour κ₀ : Matrix (κ → SR) (κ → SR) ℂ) * crewSetOn Encounter.colour κ₀)
          * (tens (fun _ : κ => readR Encounter.colour (ϑ i)) * image (mirAll κ) (tens fun _ : κ => readR Encounter.colour (ϑ i))) := by
          rw [r, Matrix.mul_one]
      _ = 1 := by rw [← Matrix.mul_assoc, f, r]
  exact hs ((set_kept_iff Encounter.colour hC2 colour_turned κ₀ h).mp k)

/-- **ANTIMATTER'S BEAT IS MATTER'S PIECES IN THE OPPOSITE ORDER, UNDER THE PAIRS' READING**: at every number of walkers,
    however many stand on one site, every charge reversed, with the same read angles and the same table of strengths, in
    every field on the links. `Encounter.colour` is the line; the beat is `StraightLine.beat`. -/
theorem pairs_beat_backward (z : AddChar G ℂ) (hz : ∀ θ, star (z θ) = z (-θ)) (q : κ → ι → ℤ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (u : TLinks n G) (ks : List κ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    crewReversed (wordCrew (recordSpins κ) z fun j i => -q j i)
        (wordwise fun X w v => crewRuleOn Encounter.colour ϑ g X w *ᵥ v) ks u beat
        (mirrorState (crewWalk (wordCrew (recordSpins κ) z q)
          (wordwise fun X w v => crewRuleOn Encounter.colour ϑ g X w *ᵥ v) ks u beat Ψ))
      = mirrorState Ψ :=
  walk_backward z hz q u (fun X w => crewRuleOn Encounter.colour ϑ g X w) (fun X w => crewRuleOn Encounter.colour ϑ g X w)
    (fun X w => mul_eq_one_comm.mp (rule_kept Encounter.colour ThreeAtSite.colour_mul_self colour_turned ϑ g X w)) ks beat Ψ

/-- **UNDER THE SET'S READING THREE ON A SITE ANSWER WITH ANOTHER RULE**: where an odd number stands on one site, the
    rule that the opposite order needs is the set's with its angle reversed. -/
theorem set_answer_odd (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (θs : κ → ℝ) (κ₀ : ℝ)
    (h : Odd (Fintype.card κ)) :
    (tens (fun k => readR C (θs k)) * crewSetOn C (-κ₀))
        * image (mirAll κ) (tens (fun k => readR C (θs k)) * crewSetOn C κ₀) = 1 := by
  have c : tens (fun k => readR C (θs k)) * crewSetOn C κ₀ = crewSetOn C κ₀ * tens (fun k => readR C (θs k)) :=
    reads_spec C θs _
  have i : crewSetOn C (-κ₀) * image (mirAll κ) (crewSetOn C κ₀ : Matrix (κ → SR) (κ → SR) ℂ) = 1 := by
    rw [image_set_odd C hC κ₀ h]
    unfold crewSetOn
    rw [spec_mul C hC2]
    have e : (fun ε : κ → Bool => turn (-κ₀ * ∏ k, sg (ε k)) * turn (κ₀ * ∏ k, sg (ε k))) = fun _ => 1 := funext fun ε => by
      rw [← turn_add, neg_mul, neg_add_cancel, turn_zero]
    rw [e]
    exact spec_one C
  have r : tens (fun k => readR C (θs k)) * image (mirAll κ) (tens fun k => readR C (θs k)) = 1 :=
    mul_eq_one_comm.mp (reads_kept C hC2 hC θs)
  rw [c, image_mul _ mirAll_left, Matrix.mul_assoc, ← Matrix.mul_assoc (crewSetOn C (-κ₀)), i, Matrix.one_mul, r]

end Beat

/-! ## 6. The map is the record's -/

/-- The reader bit as the record's bath index. -/
def asBath (p : SR) : Antiparticle.SB := (p.1, if p.2 then 1 else 0)

/-- `mir` is the record's `WalkCPT.Wm`, the matrix of the walk's CPT map, written on the walker's spin and its bit. -/
theorem mir_is_record : mir = WalkCPT.Wm.submatrix asBath asBath := by
  ext p q
  obtain ⟨i, b⟩ := p
  obtain ⟨j, b'⟩ := q
  unfold mir bitZ
  rw [Matrix.diagonal_mul, Matrix.blockDiagonal_apply, Matrix.submatrix_apply]
  show _ = WalkCPT.Ym i j * WalkCPT.Zm (if b then 1 else 0) (if b' then 1 else 0)
  cases b <;> cases b' <;> simp [WalkCPT.Zm, sg]

/-! ## 7. Planted false forms -/

/- PLANTED FALSE (must fail): a read that the map leaves as it is.
theorem image_readR_planted (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (θ : ℝ) :
    image mir (readR C θ) = readR C θ := by
  rw [image_readR C hC]
-/

/- PLANTED FALSE (must fail): a hop's two projectors that the map leaves as they are.
theorem image_recordProj_planted (a : Axis) (b : Bool) : image mir (recordProj a b) = recordProj a b :=
  image_recordProj a b
-/

/- PLANTED FALSE (must fail): the pairs' meeting taken to itself.
theorem image_pairs_planted {κ : Type} [Fintype κ] [DecidableEq κ] {τ : Type} [DecidableEq τ]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C) (g : κ → κ → ℝ) (X : κ → τ) :
    image (mirAll κ) (crewMeetOn C g X) = crewMeetOn C g X := by
  rw [image_pairs C hC]
-/

/- PLANTED FALSE (must fail): the set's meeting of an odd number taken to its inverse.
theorem image_set_odd_planted {κ : Type} [Fintype κ] [DecidableEq κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : Turned C)
    (κ₀ : ℝ) (h : Odd (Fintype.card κ)) :
    image (mirAll κ) (crewSetOn C κ₀ : Matrix (κ → SR) (κ → SR) ℂ) = crewSetOn C (-κ₀) := by
  rw [image_set_odd C hC κ₀ h]
-/

/- PLANTED FALSE (must fail): the set's meeting of three kept at every angle.
theorem set_kept_planted (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (κ₀ : ℝ) :
    image (mirAll (Fin 3)) (crewSetOn C κ₀ : Matrix (Fin 3 → SR) (Fin 3 → SR) ℂ) * crewSetOn C κ₀ = 1 :=
  (set_kept_iff C hC2 hC κ₀ (by decide)).mpr (by simp)
-/

/- PLANTED FALSE (must fail): the set's meeting of three written as a pairs' meeting.
theorem set_three_planted (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1) (hC : Turned C) (κ₀ : ℝ)
    (hs : Real.sin κ₀ ≠ 0) (X : Fin 3 → Bool) (hX : ∀ j k, X j = X k) :
    ∃ c g : ℝ, crewSetOn C κ₀ = turn c • crewMeetOn C (fun _ _ => g) X := set_three_apart C hC2 hC κ₀ hs X hX
-/

/- PLANTED FALSE (must fail): the hop undone with the charges left as they are.
theorem mirror_hop_planted {κ : Type} [Fintype κ] [DecidableEq κ] {G : Type} [AddCommGroup G] {ι : Type} {n : ℕ}
    (z : AddChar G ℂ) (hz : ∀ θ, star (z θ) = z (-θ)) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    mirrorState (crewHop (wordCrew (recordSpins κ) z q) u a m k Ψ)
      = crewUnhop (wordCrew (recordSpins κ) z q) u a m k (mirrorState Ψ) := mirror_hop z hz q u a m k Ψ
-/

/- PLANTED FALSE (must fail): the same pieces in the same order.
theorem pairs_beat_backward_planted {κ : Type} [Fintype κ] [DecidableEq κ] {G : Type} [AddCommGroup G] {ι : Type} {n : ℕ}
    (z : AddChar G ℂ) (hz : ∀ θ, star (z θ) = z (-θ)) (q : κ → ι → ℤ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (u : TLinks n G)
    (ks : List κ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    crewWalk (wordCrew (recordSpins κ) z fun j i => -q j i)
        (wordwise fun X w v => crewRuleOn Encounter.colour ϑ g X w *ᵥ v) ks u beat
        (mirrorState (crewWalk (wordCrew (recordSpins κ) z q)
          (wordwise fun X w v => crewRuleOn Encounter.colour ϑ g X w *ᵥ v) ks u beat Ψ))
      = mirrorState Ψ := pairs_beat_backward z hz q ϑ g u ks Ψ
-/

/- PLANTED FALSE (must fail): the set's rule at an odd number answered by itself.
theorem set_answer_odd_planted {κ : Type} [Fintype κ] [DecidableEq κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC2 : C * C = 1)
    (hC : Turned C) (θs : κ → ℝ) (κ₀ : ℝ) (h : Odd (Fintype.card κ)) :
    (tens (fun k => readR C (θs k)) * crewSetOn C κ₀)
        * image (mirAll κ) (tens (fun k => readR C (θs k)) * crewSetOn C κ₀) = 1 := by
  have h' := set_answer_odd C hC2 hC θs κ₀ h
  rw [image_mul _ mirAll_left, image_set_odd C hC κ₀ h] at h' ⊢
  rw [h']
-/

end CIRISHolon.CrewCPT
