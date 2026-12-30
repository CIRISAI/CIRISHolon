/-
CIRISHolon.EncounterCurrent: the recorded encounter obeys the pair's law. ENCOUNTER-1's two walkers, with their meeting
and their reads, in any field on the links, meet every hypothesis of the pair's exact local conservation law.

`InteractingCurrent` proves that law for two walkers with their reads and a contact, and takes as hypotheses that each
walker's charge density splits over each spin rule, that the charges' actions keep it, and that the on-site map of the
pair's value keeps it. `LinkMeet.encounterRun` is the library's recorded encounter: at every hop both walkers move in
the same links, then where the two are `near` their spins turn together by the meeting `exp(-i κ A ⊗ A)`, then each
walker is read on its own kept reader bit by `exp(-i θ A ⊗ σ_x)`. This file proves the hypotheses for it.

THE OBJECTS are the library's: the pair's value `PV`, the spin rules `walker1` and `walker2`, `meetAt`, `readAt1`,
`readAt2`, `encounterAt`, `encounterRun`, the charges `number1` and `number2` that act by the numbers of a character
(`LinkMeet`); `pairDensity1`, `pairDensity2`, `pairCharge`, `PairKeeps`, `PairFinite`, `pairDivRun`
(`InteractingCurrent`); `wordSpin`, `wordCharge`, `wordDensity`, `q16` (`WordCurrent`). New here: the density
`pvDensity`, the sum of the squared sizes over the two spins and the two reader bits; the inner product `pvInner` whose
diagonal it is; and `unitValue`, one value of density one.

PROVED (no sorry, no new axiom, no native_decide):
  * `splits_walker1`, `splits_walker2`      the density splits over each walker's spin rule.
  * `turn_density`              a map `cos t - i sin t X`, with `X` self-adjoint and `X X = 1`, keeps the density.
  * `meetAt_density`, `readAt1_density`, `readAt2_density`, `encounterAt_density`   the meeting and the two reads keep
                                it, at every strength and every angle: each is a map of that form.
  * `invariant_number1`, `invariant_number2`   charges that act by numbers of unit size keep it; `phaseChar_unit`,
                                `quarterChar_unit`: the phase with real angles and the quarter turns are such numbers.
  * `encounter_keeps_each`, `encounter_keeps`   the encounter keeps each walker's charge density at every pair of sites.
  * `encounter_local_law`, `encounter_total`   THE LAW FOR THE RECORDED ENCOUNTER: the change of the pair's charge
                                density at a site is minus the divergence of the two walkers' currents, and the total is
                                kept, at every strength, angle and `near`, for every two tables of whole-number word
                                charges, every character of unit size, every field on the links and every list of
                                sub-steps.
  * `pairRun_first_total`, `pairRun_second_total`   on-site maps that keep one walker's density keep that walker's total.
  * `encounter_first_total`, `encounter_second_total`   THE RECORDED MEETING MOVES NO CHARGE between the walkers: each
                                walker's own total is kept.
  * `sixteen_encounter`         the law and the total for the sixteen's charges, with real angles on the links.
  * `word_value_charge`, `unitValue_density`, `two_charges_carried`   a value of density one in one pair of words
                                carries those words' charges: in the words `0` and `8`, `-6` and `0` in sixths.

WHAT THIS DOES NOT GIVE. The law is on the grid `Z^3`, for pair fields of finite support. ENCOUNTER-1's frozen box is
the torus of side 3 (`LinkMeet.frozen_beat`); the law on a torus is not stated here. That MEET-READ is the walk's
encounter is not claimed by ENCOUNTER-1 and not here (`LinkMeet`, "What this does not give"). The pole of the current's
correlator is a run. The charges act by numbers of unit size. The density is the sum of squares over the pair's spins
and reader bits, weighted by each walker's word charge. Each walker's reader is kept here: the reads taken as a
channel, a fresh reader after every hop, are `FreshEncounter`'s.
-/
import CIRISHolon.InteractingCurrent
import CIRISHolon.LinkMeet

namespace CIRISHolon.EncounterCurrent

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField CIRISHolon.WordCurrent
open CIRISHolon.InteractingCurrent CIRISHolon.LinkMeet
open Matrix

noncomputable section

/-! ## 1. The density and its inner product -/

/-- The density of the pair's value: the squared sizes summed over the two spins and the two reader bits. -/
def pvDensity (v : PV) : ℝ := ∑ p, Complex.normSq (v p)

/-- The inner product of two of the pair's values, over the two spins and the two reader bits. -/
def pvInner (v w : PV) : ℂ := ∑ p, star (v p) * w p

/-- The density is the inner product of a value with itself. -/
theorem pvInner_self (v : PV) : pvInner v v = (pvDensity v : ℂ) := by
  unfold pvInner pvDensity
  rw [Complex.ofReal_sum]
  exact Finset.sum_congr rfl fun p _ => (Complex.normSq_eq_conj_mul_self).symm

theorem pvInner_add_left (v v' w : PV) : pvInner (v + v') w = pvInner v w + pvInner v' w := by
  unfold pvInner
  rw [← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl fun p _ => by rw [Pi.add_apply, star_add, add_mul]

theorem pvInner_add_right (v w w' : PV) : pvInner v (w + w') = pvInner v w + pvInner v w' := by
  unfold pvInner
  rw [← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl fun p _ => by rw [Pi.add_apply, mul_add]

theorem pvInner_smul_left (z : ℂ) (v w : PV) : pvInner (z • v) w = star z * pvInner v w := by
  unfold pvInner
  rw [Finset.mul_sum]
  exact Finset.sum_congr rfl fun p _ => by rw [Pi.smul_apply, smul_eq_mul, star_mul', mul_assoc]

theorem pvInner_smul_right (z : ℂ) (v w : PV) : pvInner v (z • w) = z * pvInner v w := by
  unfold pvInner
  rw [Finset.mul_sum]
  exact Finset.sum_congr rfl fun p _ => by rw [Pi.smul_apply, smul_eq_mul, mul_left_comm]

theorem pvInner_zero_right (v : PV) : pvInner v 0 = 0 :=
  Finset.sum_eq_zero fun p _ => by rw [Pi.zero_apply, mul_zero]

/-- Two values with no inner product either way: the density of the sum is the sum of the densities. -/
theorem pvDensity_add (v w : PV) (h : pvInner v w = 0) (h' : pvInner w v = 0) :
    pvDensity (v + w) = pvDensity v + pvDensity w := by
  have e : ((pvDensity (v + w) : ℝ) : ℂ) = ((pvDensity v + pvDensity w : ℝ) : ℂ) := by
    rw [Complex.ofReal_add, ← pvInner_self, ← pvInner_self, ← pvInner_self, pvInner_add_left, pvInner_add_right,
      pvInner_add_right, h, h', add_zero, zero_add]
  exact Complex.ofReal_injective e

/-- A Hermitian matrix on the first walker's spin passes across the inner product. -/
theorem pvInner_spin1 (M : Matrix (Fin 2) (Fin 2) ℂ) (hM : M.IsHermitian) (v w : PV) :
    pvInner (spin1 M v) w = pvInner v (spin1 M w) := by
  have h : ∀ i j, star (M i j) = M j i := fun i j => hM.apply j i
  unfold pvInner spin1
  simp only [Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Matrix.mulVec, dotProduct, star_add,
    star_mul', h]
  ring

/-- A Hermitian matrix on the second walker's spin passes across the inner product. -/
theorem pvInner_spin2 (M : Matrix (Fin 2) (Fin 2) ℂ) (hM : M.IsHermitian) (v w : PV) :
    pvInner (spin2 M v) w = pvInner v (spin2 M w) := by
  have h : ∀ i j, star (M i j) = M j i := fun i j => hM.apply j i
  unfold pvInner spin2
  simp only [Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Matrix.mulVec, dotProduct, star_add,
    star_mul', h]
  ring

/-- The flip of the first reader bit passes across the inner product. -/
theorem pvInner_flip1 (v w : PV) : pvInner (flip1 v) w = pvInner v (flip1 w) := by
  unfold pvInner flip1
  simp only [Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Bool.not_true, Bool.not_false]
  ring

/-- The flip of the second reader bit passes across the inner product. -/
theorem pvInner_flip2 (v w : PV) : pvInner (flip2 v) w = pvInner v (flip2 w) := by
  unfold pvInner flip2
  simp only [Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Bool.not_true, Bool.not_false]
  ring

/-! ## 2. The density splits over each walker's spin rule -/

theorem pauli_hermitian (a : Fin 3) : (Encounter.pauli a).IsHermitian := by
  fin_cases a <;> ext i j <;> fin_cases i <;> fin_cases j <;> simp [Encounter.pauli]

theorem spinProj_hermitian (a : Fin 3) (b : Bool) : (Encounter.spinProj a b).IsHermitian := by
  have h := pauli_hermitian a
  unfold Matrix.IsHermitian at h ⊢
  unfold Encounter.spinProj
  rw [Matrix.conjTranspose_smul, Matrix.conjTranspose_add, Matrix.conjTranspose_one, Matrix.conjTranspose_smul, h]
  cases b <;> simp

/-- The two projectors along an axis give values with no inner product: the first walker's. -/
theorem pvInner_proj1 (a : Fin 3) (b : Bool) (v w : PV) :
    pvInner (spin1 (Encounter.spinProj a b) v) (spin1 (Encounter.spinProj a (!b)) w) = 0 := by
  rw [pvInner_spin1 _ (spinProj_hermitian a b), spin1_mul, spinProj_off, spin1_zero, pvInner_zero_right]

/-- The same for the second walker's. -/
theorem pvInner_proj2 (a : Fin 3) (b : Bool) (v w : PV) :
    pvInner (spin2 (Encounter.spinProj a b) v) (spin2 (Encounter.spinProj a (!b)) w) = 0 := by
  rw [pvInner_spin2 _ (spinProj_hermitian a b), spin2_mul, spinProj_off, spin2_zero, pvInner_zero_right]

/-- **The density splits over the first walker's spin rule.** -/
theorem splits_walker1 : Splits walker1 pvDensity := fun a v w =>
  pvDensity_add _ _ (pvInner_proj1 a true v w) (pvInner_proj1 a false w v)

/-- **The density splits over the second walker's spin rule.** -/
theorem splits_walker2 : Splits walker2 pvDensity := fun a v w =>
  pvDensity_add _ _ (pvInner_proj2 a true v w) (pvInner_proj2 a false w v)

/-! ## 3. The meeting and the reads keep the density -/

theorem colour_hermitian : Encounter.colour.IsHermitian := by
  unfold Matrix.IsHermitian Encounter.colour
  rw [Matrix.conjTranspose_smul, Matrix.conjTranspose_add, Matrix.conjTranspose_add, pauli_hermitian 0,
    pauli_hermitian 1, pauli_hermitian 2, Complex.star_def, Complex.conj_ofReal]

/-- The spin along colour's axis squares to one. -/
theorem colour_sq : Encounter.colour * Encounter.colour = 1 := by
  have h3 : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) = 1 / 3 := by
    rw [← Complex.ofReal_mul, ← mul_inv, Real.mul_self_sqrt (by norm_num)]
    norm_num
  have hs : (Encounter.pauli 0 + Encounter.pauli 1 + Encounter.pauli 2)
      * (Encounter.pauli 0 + Encounter.pauli 1 + Encounter.pauli 2) = (3 : ℂ) • 1 := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [Encounter.pauli, Matrix.mul_apply, Fin.sum_univ_two] <;> ring_nf <;> simp <;> norm_num
  unfold Encounter.colour
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, hs, h3, smul_smul]
  norm_num

/-- **A turn keeps the density.** The map `cos t - i sin t X`, with `X` self-adjoint for the inner product and
    `X X = 1`, at every angle `t`. -/
theorem turn_density (X : PV → PV) (hX : ∀ v w, pvInner (X v) w = pvInner v (X w)) (hX2 : ∀ v, X (X v) = v) (t : ℝ)
    (v : PV) :
    pvDensity ((Real.cos t : ℂ) • v - (Complex.I * (Real.sin t : ℂ)) • X v) = pvDensity v := by
  have hcs : (Real.cos t : ℂ) * (Real.cos t : ℂ) + (Real.sin t : ℂ) * (Real.sin t : ℂ) = 1 := by
    rw [← Complex.ofReal_mul, ← Complex.ofReal_mul, ← Complex.ofReal_add, ← sq, ← sq, Real.cos_sq_add_sin_sq,
      Complex.ofReal_one]
  have hc : star (Real.cos t : ℂ) = (Real.cos t : ℂ) := Complex.conj_ofReal _
  have hs : star (-(Complex.I * (Real.sin t : ℂ))) = Complex.I * (Real.sin t : ℂ) := by
    rw [star_neg, star_mul', Complex.star_def, Complex.conj_I, Complex.conj_ofReal, neg_mul, neg_neg]
  apply Complex.ofReal_injective
  rw [← pvInner_self, ← pvInner_self, sub_eq_add_neg, ← neg_smul, pvInner_add_left, pvInner_add_right,
    pvInner_add_right]
  simp only [pvInner_smul_left, pvInner_smul_right]
  rw [hc, hs, hX v v, hX v (X v), hX2]
  linear_combination (pvInner v v) * hcs - (Real.sin t : ℂ) * (Real.sin t : ℂ) * pvInner v v * Complex.I_mul_I

/-- Matrices on the two walkers' spins pass each other. -/
theorem spin1_spin2 (M N : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : spin1 M (spin2 N v) = spin2 N (spin1 M v) := by
  funext p
  simp only [spin1, spin2, Matrix.mulVec, dotProduct, Fin.sum_univ_two]
  ring

/-- **The meeting keeps the density**, at every strength. -/
theorem meetAt_density (κ : ℝ) (v : PV) : pvDensity (meetAt κ v) = pvDensity v :=
  turn_density (fun v => spin1 Encounter.colour (spin2 Encounter.colour v))
    (fun v w => by rw [pvInner_spin1 _ colour_hermitian, pvInner_spin2 _ colour_hermitian, spin1_spin2])
    (fun v => by rw [← spin1_spin2, spin1_mul, spin2_mul, colour_sq, spin2_one, spin1_one]) κ v

/-- **The first walker's read keeps the density**, at every angle. -/
theorem readAt1_density (θ : ℝ) (v : PV) : pvDensity (readAt1 θ v) = pvDensity v := by
  have hf : ∀ w : PV, flip1 (spin1 Encounter.colour w) = spin1 Encounter.colour (flip1 w) := fun _ => rfl
  have hff : ∀ w : PV, flip1 (flip1 w) = w := fun w => funext fun p => by simp only [flip1, Bool.not_not]
  exact turn_density (fun v => spin1 Encounter.colour (flip1 v))
    (fun v w => by rw [pvInner_spin1 _ colour_hermitian, pvInner_flip1, hf])
    (fun v => by rw [hf, hff, spin1_mul, colour_sq, spin1_one]) θ v

/-- **The second walker's read keeps the density**, at every angle. -/
theorem readAt2_density (θ : ℝ) (v : PV) : pvDensity (readAt2 θ v) = pvDensity v := by
  have hf : ∀ w : PV, flip2 (spin2 Encounter.colour w) = spin2 Encounter.colour (flip2 w) := fun _ => rfl
  have hff : ∀ w : PV, flip2 (flip2 w) = w := fun w => funext fun p => by simp only [flip2, Bool.not_not]
  exact turn_density (fun v => spin2 Encounter.colour (flip2 v))
    (fun v w => by rw [pvInner_spin2 _ colour_hermitian, pvInner_flip2, hf])
    (fun v => by rw [hf, hff, spin2_mul, colour_sq, spin2_one]) θ v

/-- **The encounter keeps the density**: the meeting where the two are near, then both reads. -/
theorem encounterAt_density (near : Bool) (θ κ : ℝ) (v : PV) : pvDensity (encounterAt near θ κ v) = pvDensity v := by
  unfold encounterAt
  rw [readAt1_density, readAt2_density]
  cases near
  · rfl
  · exact meetAt_density κ v

/-- The encounter sends zero to zero. -/
theorem encounterAt_zero (near : Bool) (θ κ : ℝ) : encounterAt near θ κ 0 = 0 := by
  have h := encounterAt_smul near θ κ 0 0
  rwa [zero_smul, zero_smul] at h

/-! ## 4. The charges keep the density -/

/-- A number of unit size keeps the density. -/
theorem pvDensity_unit_smul (z : ℂ) (hz : ‖z‖ = 1) (v : PV) : pvDensity (z • v) = pvDensity v :=
  Finset.sum_congr rfl fun p _ => by
    rw [Pi.smul_apply, smul_eq_mul, Complex.normSq_mul, Complex.normSq_eq_norm_sq z, hz, one_pow, one_mul]

theorem invariant_number1 {G : Type} [AddCommGroup G] (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) :
    Invariant (number1 z) pvDensity := fun g v => pvDensity_unit_smul (z g) (hz g) v

theorem invariant_number2 {G : Type} [AddCommGroup G] (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) :
    Invariant (number2 z) pvDensity := fun g v => pvDensity_unit_smul (z g) (hz g) v

/-- The phase with a real angle has unit size. -/
theorem phaseChar_unit (θ : ℝ) : ‖phaseChar θ‖ = 1 := Complex.norm_exp_ofReal_mul_I θ

/-- The quarter turns have unit size. -/
theorem quarterChar_unit (k : ℤ) : ‖quarterChar k‖ = 1 := by
  show ‖Complex.I ^ k‖ = 1
  rw [norm_zpow, Complex.norm_I, _root_.one_zpow]

/-! ## 5. The encounter keeps each walker's charge density -/

/-- **The encounter keeps the density weighted by any table of the words' charges.** -/
theorem encounter_keeps_each {ι : Type} [Fintype ι] (q : ι → ℤ) (near : Bool) (θ κ : ℝ) (v : ι → PV) :
    wordDensity q pvDensity (fun w => encounterAt near θ κ (v w)) = wordDensity q pvDensity v :=
  Finset.sum_congr rfl fun w _ => congrArg (q w • ·) (encounterAt_density near θ κ (v w))

/-- **The encounter meets the pair's law's hypothesis on the reads and the contact.** -/
theorem encounter_keeps {ι : Type} [Fintype ι] (q₁ q₂ : ι → ℤ) (near : Site → Site → Bool) (θ κ : ℝ) :
    PairKeeps (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity)
      (fun x₁ x₂ (v : ι → PV) w => encounterAt (near x₁ x₂) θ κ (v w)) :=
  pairKeeps_reads _ _ _ (fun x₁ x₂ v => encounter_keeps_each q₁ (near x₁ x₂) θ κ v)
    (fun x₁ x₂ v => encounter_keeps_each q₂ (near x₁ x₂) θ κ v)

/-! ## 6. Each walker's own total, for any on-site map that keeps its density -/

section Totals

variable {V : Type} [AddCommGroup V] {M : Type} [AddCommGroup M] {G : Type} [AddCommGroup G]

/-- **A pair's walk whose reads and contact keep `f` keeps the first walker's total of `f`**: `pairRun_total` with the
    second walker's density zero. -/
theorem pairRun_first_total (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f : V → M) (h₁ : Splits S₁ f)
    (h₂ : Splits S₂ f) (i₁ : Invariant c₁ f) (i₂ : Invariant c₂ f) (K : Site → Site → V → V)
    (hK : ∀ x₁ x₂ v, f (K x₁ x₂ v) = f v) (h0 : ∀ x₁ x₂, K x₁ x₂ 0 = 0) (u : Links G) (l : List SubStep)
    (Ψ : Site → Site → V) (h : PairFinite Ψ) :
    ∑ᶠ x, pairDensity1 f (pairRun S₁ S₂ c₁ c₂ K u l Ψ) x = ∑ᶠ x, pairDensity1 f Ψ x := by
  have e : ∀ Φ : Site → Site → V, pairCharge f (fun _ => (0 : M)) Φ = pairDensity1 f Φ := fun Φ => funext fun x => by
    unfold pairCharge pairDensity2
    rw [finsum_zero, add_zero]
  have t := pairRun_total S₁ S₂ c₁ c₂ f (fun _ => (0 : M)) h₁ (fun _ _ _ => (add_zero 0).symm) h₂
    (fun _ _ _ => (add_zero 0).symm) i₁ (fun _ _ => rfl) i₂ (fun _ _ => rfl) K
    (pairKeeps_reads _ _ K hK fun _ _ _ => rfl) h0 u l Ψ h
  rwa [e, e] at t

/-- **And the second walker's total of `f`.** -/
theorem pairRun_second_total (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f : V → M) (h₁ : Splits S₁ f)
    (h₂ : Splits S₂ f) (i₁ : Invariant c₁ f) (i₂ : Invariant c₂ f) (K : Site → Site → V → V)
    (hK : ∀ x₁ x₂ v, f (K x₁ x₂ v) = f v) (h0 : ∀ x₁ x₂, K x₁ x₂ 0 = 0) (u : Links G) (l : List SubStep)
    (Ψ : Site → Site → V) (h : PairFinite Ψ) :
    ∑ᶠ x, pairDensity2 f (pairRun S₁ S₂ c₁ c₂ K u l Ψ) x = ∑ᶠ x, pairDensity2 f Ψ x := by
  have e : ∀ Φ : Site → Site → V, pairCharge (fun _ => (0 : M)) f Φ = pairDensity2 f Φ := fun Φ => funext fun x => by
    unfold pairCharge pairDensity1
    rw [finsum_zero, zero_add]
  have t := pairRun_total S₁ S₂ c₁ c₂ (fun _ => (0 : M)) f (fun _ _ _ => (add_zero 0).symm) h₁
    (fun _ _ _ => (add_zero 0).symm) h₂ (fun _ _ => rfl) i₁ (fun _ _ => rfl) i₂ K
    (pairKeeps_reads _ _ K (fun _ _ _ => rfl) hK) h0 u l Ψ h
  rwa [e, e] at t

end Totals

/-! ## 7. The law for the recorded encounter -/

section Law

variable {G : Type} [AddCommGroup G] {ι : Type} [Fintype ι]

/-- **THE RECORDED ENCOUNTER OBEYS THE PAIR'S LAW.** The change of the pair's charge density at `x` is minus the
    divergence of the two walkers' currents, summed over the sub-steps. The one hypothesis on the pair's field is finite
    support; the charges act by numbers of unit size. -/
theorem encounter_local_law (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) (q₁ q₂ : ι → ℤ) (near : Site → Site → Bool)
    (θ κ : ℝ) (u : Links G) (l : List SubStep) (Ψ : Site → Site → ι → PV) (h : PairFinite Ψ) (x : Site) :
    pairCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity)
        (encounterRun near θ κ (wordCharge walker1 (number1 z) q₁) (wordCharge walker2 (number2 z) q₂) u l Ψ) x
      - pairCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity) Ψ x
      = -pairDivRun (wordSpin ι walker1) (wordSpin ι walker2) (wordCharge walker1 (number1 z) q₁)
          (wordCharge walker2 (number2 z) q₂) (fun x₁ x₂ v w => encounterAt (near x₁ x₂) θ κ (v w))
          (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity) u l Ψ x :=
  pairRun_local_law _ _ _ _ _ _ (splits_word walker1 pvDensity splits_walker1 q₁)
    (splits_word walker1 pvDensity splits_walker1 q₂) (splits_word walker2 pvDensity splits_walker2 q₁)
    (splits_word walker2 pvDensity splits_walker2 q₂)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₁)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₂)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₁)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₂) _
    (encounter_keeps q₁ q₂ near θ κ) (fun x₁ x₂ => funext fun _ => encounterAt_zero (near x₁ x₂) θ κ) u l Ψ h x

/-- **The recorded encounter conserves the pair's total charge.** -/
theorem encounter_total (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) (q₁ q₂ : ι → ℤ) (near : Site → Site → Bool)
    (θ κ : ℝ) (u : Links G) (l : List SubStep) (Ψ : Site → Site → ι → PV) (h : PairFinite Ψ) :
    ∑ᶠ x, pairCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity)
        (encounterRun near θ κ (wordCharge walker1 (number1 z) q₁) (wordCharge walker2 (number2 z) q₂) u l Ψ) x
      = ∑ᶠ x, pairCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity) Ψ x :=
  pairRun_total _ _ _ _ _ _ (splits_word walker1 pvDensity splits_walker1 q₁)
    (splits_word walker1 pvDensity splits_walker1 q₂) (splits_word walker2 pvDensity splits_walker2 q₁)
    (splits_word walker2 pvDensity splits_walker2 q₂)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₁)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₂)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₁)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₂) _
    (encounter_keeps q₁ q₂ near θ κ) (fun x₁ x₂ => funext fun _ => encounterAt_zero (near x₁ x₂) θ κ) u l Ψ h

/-- **The recorded encounter keeps the first walker's own total charge**: the meeting moves none of it. -/
theorem encounter_first_total (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) (q₁ q₂ : ι → ℤ) (near : Site → Site → Bool)
    (θ κ : ℝ) (u : Links G) (l : List SubStep) (Ψ : Site → Site → ι → PV) (h : PairFinite Ψ) :
    ∑ᶠ x, pairDensity1 (wordDensity q₁ pvDensity)
        (encounterRun near θ κ (wordCharge walker1 (number1 z) q₁) (wordCharge walker2 (number2 z) q₂) u l Ψ) x
      = ∑ᶠ x, pairDensity1 (wordDensity q₁ pvDensity) Ψ x :=
  pairRun_first_total _ _ _ _ _ (splits_word walker1 pvDensity splits_walker1 q₁)
    (splits_word walker2 pvDensity splits_walker2 q₁)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₁)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₁) _
    (fun x₁ x₂ v => encounter_keeps_each q₁ (near x₁ x₂) θ κ v)
    (fun x₁ x₂ => funext fun _ => encounterAt_zero (near x₁ x₂) θ κ) u l Ψ h

/-- **And the second walker's own total charge.** -/
theorem encounter_second_total (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) (q₁ q₂ : ι → ℤ) (near : Site → Site → Bool)
    (θ κ : ℝ) (u : Links G) (l : List SubStep) (Ψ : Site → Site → ι → PV) (h : PairFinite Ψ) :
    ∑ᶠ x, pairDensity2 (wordDensity q₂ pvDensity)
        (encounterRun near θ κ (wordCharge walker1 (number1 z) q₁) (wordCharge walker2 (number2 z) q₂) u l Ψ) x
      = ∑ᶠ x, pairDensity2 (wordDensity q₂ pvDensity) Ψ x :=
  pairRun_second_total _ _ _ _ _ (splits_word walker1 pvDensity splits_walker1 q₂)
    (splits_word walker2 pvDensity splits_walker2 q₂)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₂)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₂) _
    (fun x₁ x₂ v => encounter_keeps_each q₂ (near x₁ x₂) θ κ v)
    (fun x₁ x₂ => funext fun _ => encounterAt_zero (near x₁ x₂) θ κ) u l Ψ h

end Law

/-! ## 8. The sixteen's charges -/

/-- **The law and the total for the sixteen's charges** (`WordCurrent.q16`, in sixths), each walker with a word of the
    sixteen, coupled by the phase of its own word's charge to any field of real angles on the links. -/
theorem sixteen_encounter (near : Site → Site → Bool) (θ κ : ℝ) (u : Links ℝ) (l : List SubStep)
    (Ψ : Site → Site → Fin 16 × Fin 16 → PV) (h : PairFinite Ψ) :
    let q₁ : Fin 16 × Fin 16 → ℤ := fun w => q16 w.1
    let q₂ : Fin 16 × Fin 16 → ℤ := fun w => q16 w.2
    let c₁ := wordCharge walker1 (number1 phaseChar) q₁
    let c₂ := wordCharge walker2 (number2 phaseChar) q₂
    let f₁ := wordDensity q₁ pvDensity
    let f₂ := wordDensity q₂ pvDensity
    (∀ x, pairCharge f₁ f₂ (encounterRun near θ κ c₁ c₂ u l Ψ) x - pairCharge f₁ f₂ Ψ x
        = -pairDivRun (wordSpin (Fin 16 × Fin 16) walker1) (wordSpin (Fin 16 × Fin 16) walker2) c₁ c₂
            (fun x₁ x₂ v w => encounterAt (near x₁ x₂) θ κ (v w)) f₁ f₂ u l Ψ x) ∧
      ∑ᶠ x, pairCharge f₁ f₂ (encounterRun near θ κ c₁ c₂ u l Ψ) x = ∑ᶠ x, pairCharge f₁ f₂ Ψ x :=
  ⟨encounter_local_law phaseChar phaseChar_unit _ _ near θ κ u l Ψ h,
    encounter_total phaseChar phaseChar_unit _ _ near θ κ u l Ψ h⟩

/-- **A value of density one in one pair of words carries those words' charges**, the first walker's and the second's. -/
theorem word_value_charge (w₁ w₂ : Fin 16) (e : PV) (he : pvDensity e = 1) :
    wordDensity (fun w : Fin 16 × Fin 16 => q16 w.1) pvDensity (Pi.single (w₁, w₂) e) = q16 w₁ ∧
    wordDensity (fun w : Fin 16 × Fin 16 => q16 w.2) pvDensity (Pi.single (w₁, w₂) e) = q16 w₂ := by
  have hv : ∀ w', w' ≠ (w₁, w₂) → (Pi.single (w₁, w₂) e : Fin 16 × Fin 16 → PV) w' = 0 := fun w' h => by
    rw [Pi.single_apply, ite_eq_right h]
  constructor
  · rw [wordDensity_single walker1 pvDensity splits_walker1 _ (w₁, w₂) _ hv, Pi.single_eq_same, he, zsmul_eq_mul,
      mul_one]
  · rw [wordDensity_single walker1 pvDensity splits_walker1 _ (w₁, w₂) _ hv, Pi.single_eq_same, he, zsmul_eq_mul,
      mul_one]

/-- One value of the pair: both spins `0`, both reader bits `false`, with the number one. -/
def unitValue : PV := Pi.single ((0, false), (0, false)) 1

theorem unitValue_density : pvDensity unitValue = 1 := by
  unfold pvDensity unitValue
  rw [Finset.sum_eq_single ((0, false), (0, false)) (fun p _ hp => by rw [Pi.single_eq_of_ne hp, map_zero])
    (fun h => absurd (Finset.mem_univ _) h), Pi.single_eq_same, map_one]

/-- **Two different charges are carried**: in the words `0` and `8` the first walker's charge is `-6` in sixths and the
    second's is `0`. -/
theorem two_charges_carried :
    wordDensity (fun w : Fin 16 × Fin 16 => q16 w.1) pvDensity (Pi.single (0, 8) unitValue) = -6 ∧
    wordDensity (fun w : Fin 16 × Fin 16 => q16 w.2) pvDensity (Pi.single (0, 8) unitValue) = 0 := by
  have q0 : q16 0 = -6 := by decide
  have q8 : q16 8 = 0 := by decide
  have m := word_value_charge 0 8 unitValue unitValue_density
  rw [q0, q8] at m
  exact ⟨m.1.trans (by norm_num), m.2.trans Int.cast_zero⟩

end

end CIRISHolon.EncounterCurrent
