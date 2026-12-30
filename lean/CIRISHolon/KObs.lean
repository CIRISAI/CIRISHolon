/-
CIRISHolon.KObs: the subgroups of the 27 translations, and the four that colour's turn keeps.

The proposition is K-OBS of paper 7 (`archive/2026-12-15f/papers/7/three_copies_one_read.tex`,
`p:kobs`). On the designed beat the exact translations of the momentum zone are the group
`ℤ₃³` of 27 elements, and colour's axis turn `ρ` cycles the three coordinates.

THE OBJECTS. The group is `Shift = Fin 3 → ZMod 3`. The turn is `rho`, a `ZMod 3`-linear map,
`(n₁, n₂, n₃) ↦ (n₃, n₁, n₂)`: the direction of `StraightLine.sigma`, which cycles a real
momentum the same way. Subgroups are Mathlib's `AddSubgroup Shift`; they are the same thing
as the `ZMod 3`-subspaces (`card_submodule`).

THE PROOF. A subgroup has 1, 3, 9 or 27 elements (Lagrange). One of order 3 is the line of a
nonzero element. One of order 9 has a quotient of three elements, so it is the kernel of a
map to `ZMod 3`, and such a map is `n ↦ w₁ n₁ + w₂ n₂ + w₃ n₃`: it is the plane of a nonzero
`w`. Lines and planes are each counted by the 13 vectors whose first nonzero coordinate is
one (`reps`). What is left to compute is over the 13 vectors and the 27 elements.

PROVED.

  * `rho_jordan`            `(ρ - 1)³ = 0` and `(ρ - 1)² ≠ 0`, and in an invertible change of
                            basis `ρ` is the 3 × 3 Jordan block of eigenvalue one.
  * `subgroup_counts`       28 subgroups; every order is 1, 3, 9 or 27, in numbers 1, 13, 13, 1.
  * `invariant_counts`      exactly 4 are kept by `ρ`, one of each order.
  * `invariant_iff`         the four, by name: `⊥`, the diagonal, `{n₁ + n₂ + n₃ = 0}`, `⊤`.
  * `order_nine_diagonal`   of the 13 of order 9, nine meet the diagonal in zero alone, none of
                            the nine is kept by `ρ`, and the one that is kept is
                            `{n₁ + n₂ + n₃ = 0}`, which contains the diagonal.
  * `kobs`                  the proposition, all clauses together.
  * `no_identification`     no subgroup kept by `ρ` has three cosets with the three diagonal
                            translations in different ones: no identification removes the
                            ninefold and keeps both the three and colour.

NOT IN THIS FILE. That the walk on the tripled lattice has these 27 translations and no others
(a run on the record), and any remedy that is not a quotient by a subgroup.
-/
import Mathlib.Tactic
import Mathlib.Algebra.Module.ZMod
import Mathlib.GroupTheory.SpecificGroups.Cyclic
import Mathlib.GroupTheory.Coset.Card
import Mathlib.LinearAlgebra.Matrix.ToLin

namespace CIRISHolon.KObs

/-! ## The group, the turn, and the two named subgroups -/

/-- The 27 translations of the zone by `(2π/3) n`, written by `n`. -/
abbrev Shift : Type := Fin 3 → ZMod 3

/-- Colour's axis turn on the translations: `(n₁, n₂, n₃) ↦ (n₃, n₁, n₂)`. -/
def rho : Shift →ₗ[ZMod 3] Shift where
  toFun n := ![n 2, n 0, n 1]
  map_add' a b := by funext i; fin_cases i <;> rfl
  map_smul' c a := by funext i; fin_cases i <;> rfl

/-- A subgroup is kept by the turn: its image under `ρ` is itself. -/
def Invariant (H : AddSubgroup Shift) : Prop := H.map rho.toAddMonoidHom = H

/-- The diagonal: the three translations `(c, c, c)`, the multiples of `δ = (1, 1, 1)`. -/
def diagonal : AddSubgroup Shift := AddSubgroup.zmultiples (fun _ => 1)

/-- The form `n ↦ w₁ n₁ + w₂ n₂ + w₃ n₃`. -/
def form (w : Shift) : Shift →+ ZMod 3 where
  toFun n := w 0 * n 0 + w 1 * n 1 + w 2 * n 2
  map_zero' := by simp
  map_add' a b := by simp only [Pi.add_apply]; ring

/-- The plane of `w`: the translations on which its form vanishes. -/
def plane (w : Shift) : AddSubgroup Shift := (form w).ker

/-- The translations whose three coordinates sum to zero. -/
def sumZero : AddSubgroup Shift := plane (fun _ => 1)

theorem mem_plane (w n : Shift) : n ∈ plane w ↔ w 0 * n 0 + w 1 * n 1 + w 2 * n 2 = 0 := Iff.rfl

theorem mem_sumZero (n : Shift) : n ∈ sumZero ↔ n 0 + n 1 + n 2 = 0 := by
  rw [sumZero, mem_plane, one_mul, one_mul, one_mul]

/-- The line of `v` is its three multiples. -/
theorem mem_line (v n : Shift) : n ∈ AddSubgroup.zmultiples v ↔ ∃ c : ZMod 3, n = c • v := by
  rw [AddSubgroup.mem_zmultiples_iff]
  constructor
  · rintro ⟨k, rfl⟩
    exact ⟨(k : ZMod 3), by rw [Int.cast_smul_eq_zsmul]⟩
  · rintro ⟨c, rfl⟩
    exact ⟨(c.val : ℤ), by
      rw [← Int.cast_smul_eq_zsmul (ZMod 3), Int.cast_natCast, ZMod.natCast_zmod_val]⟩

/-! ## The turn is one Jordan block -/

theorem rho_cubed : rho ^ 3 = 1 := by
  apply LinearMap.ext
  decide +kernel

/-- `ρ` in the standard basis. -/
def rhoMatrix : Matrix (Fin 3) (Fin 3) (ZMod 3) := !![0, 0, 1; 1, 0, 0; 0, 1, 0]

theorem rhoMatrix_eq : rho.toMatrix' = rhoMatrix := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [LinearMap.toMatrix'_apply, rho, rhoMatrix]

/-- **One Jordan block.** -/
theorem rho_jordan :
    (rho - 1) ^ 3 = 0 ∧ (rho - 1) ^ 2 ≠ 0 ∧
    ∃ P : Matrix (Fin 3) (Fin 3) (ZMod 3), IsUnit P.det ∧
      rho.toMatrix' * P = P * !![1, 1, 0; 0, 1, 1; 0, 0, 1] := by
  refine ⟨?_, ?_, !![1, 2, 1; 1, 1, 0; 1, 0, 0], ?_, ?_⟩
  · apply LinearMap.ext
    decide +kernel
  · intro h
    have := LinearMap.congr_fun h ![1, 0, 0]
    revert this
    decide +kernel
  · rw [Matrix.det_fin_three]
    decide +kernel
  · rw [rhoMatrix_eq]
    decide +kernel

/-! ## Lines and planes -/

/-- The vectors whose first nonzero coordinate is one: one for each line. -/
def reps : Finset Shift := Finset.univ.filter fun v =>
  v 0 = 1 ∨ (v 0 = 0 ∧ v 1 = 1) ∨ (v 0 = 0 ∧ v 1 = 0 ∧ v 2 = 1)

theorem reps_card : reps.card = 13 := by decide +kernel

theorem reps_ne_zero : ∀ v ∈ reps, v ≠ 0 := by decide +kernel

/-- Every nonzero vector is a unit times one of the 13. -/
theorem exists_rep : ∀ v : Shift, v ≠ 0 → ∃ r ∈ reps, v = r ∨ v = -r := by decide +kernel

theorem line_neg (v : Shift) : AddSubgroup.zmultiples (-v) = AddSubgroup.zmultiples v :=
  AddSubgroup.zmultiples_neg

theorem plane_neg (w : Shift) : plane (-w) = plane w := by
  ext n
  rw [mem_plane, mem_plane]
  simp only [Pi.neg_apply]
  constructor <;> intro h <;> linear_combination -h

theorem card_shift : Nat.card Shift = 27 := by simp [Nat.card_eq_fintype_card]

theorem card_line (v : Shift) (hv : v ≠ 0) : Nat.card (AddSubgroup.zmultiples v) = 3 := by
  rw [Nat.card_zmultiples]
  have : Fact (Nat.Prime 3) := ⟨by norm_num⟩
  refine addOrderOf_eq_prime ?_ hv
  funext i
  simp only [Pi.smul_apply, Pi.zero_apply, nsmul_eq_mul]
  exact (congrArg (· * v i) (show ((3 : ℕ) : ZMod 3) = 0 from rfl)).trans (zero_mul _)

theorem card_plane_reps : ∀ w ∈ reps, (Finset.univ.filter fun n : Shift =>
    w 0 * n 0 + w 1 * n 1 + w 2 * n 2 = 0).card = 9 := by decide +kernel

theorem card_plane (w : Shift) (hw : w ∈ reps) : Nat.card (plane w) = 9 := by
  rw [← card_plane_reps w hw, ← Set.ncard_coe_finset, ← Nat.card_coe_set_eq]
  congr 2
  ext n
  simp [mem_plane]

/-- Two of the 13 with one line are equal. -/
theorem line_inj_reps : ∀ r ∈ reps, ∀ r' ∈ reps, (∃ c : ZMod 3, r = c • r') → r = r' := by
  decide +kernel

theorem line_inj (r r' : Shift) (hr : r ∈ reps) (hr' : r' ∈ reps)
    (h : AddSubgroup.zmultiples r = AddSubgroup.zmultiples r') : r = r' :=
  line_inj_reps r hr r' hr' ((mem_line r' r).1 (h ▸ AddSubgroup.mem_zmultiples r))

/-- Two of the 13 with one plane are equal. -/
theorem plane_inj_reps : ∀ r ∈ reps, ∀ r' ∈ reps,
    (∀ n : Shift, r 0 * n 0 + r 1 * n 1 + r 2 * n 2 = 0 →
      r' 0 * n 0 + r' 1 * n 1 + r' 2 * n 2 = 0) → r = r' := by
  decide +kernel

theorem plane_inj (r r' : Shift) (hr : r ∈ reps) (hr' : r' ∈ reps)
    (h : plane r = plane r') : r = r' :=
  plane_inj_reps r hr r' hr' fun n hn => (mem_plane r' n).1 (h ▸ (mem_plane r n).2 hn)

/-! ## Every subgroup is one of these -/

theorem card_dvd (H : AddSubgroup Shift) : Nat.card H ∣ 27 :=
  card_shift ▸ H.card_addSubgroup_dvd_card

/-- **The orders.** -/
theorem order_cases (H : AddSubgroup Shift) :
    Nat.card H = 1 ∨ Nat.card H = 3 ∨ Nat.card H = 9 ∨ Nat.card H = 27 := by
  have h := card_dvd H
  have h' : Nat.card H ∈ Nat.divisors 27 := Nat.mem_divisors.2 ⟨h, by norm_num⟩
  have e : Nat.divisors 27 = {1, 3, 9, 27} := by decide +kernel
  rw [e] at h'
  simpa using h'

theorem order_one_iff (H : AddSubgroup Shift) : Nat.card H = 1 ↔ H = ⊥ :=
  AddSubgroup.card_eq_one

theorem order_top_iff (H : AddSubgroup Shift) : Nat.card H = 27 ↔ H = ⊤ := by
  rw [← card_shift]
  exact AddSubgroup.card_eq_iff_eq_top H

/-- The subgroups of order 3 are the lines of the 13. -/
theorem order_three_iff (H : AddSubgroup Shift) :
    Nat.card H = 3 ↔ ∃ r ∈ reps, AddSubgroup.zmultiples r = H := by
  constructor
  · intro h
    have hne : H ≠ ⊥ := by
      intro e
      rw [(order_one_iff H).2 e] at h
      norm_num at h
    obtain ⟨⟨a, haH⟩, ha'⟩ := AddSubgroup.ne_bot_iff_exists_ne_zero.1 hne
    have ha : a ≠ 0 := fun e => ha' (Subtype.ext e)
    have hle : AddSubgroup.zmultiples a ≤ H := AddSubgroup.zmultiples_le_of_mem haH
    have heq : AddSubgroup.zmultiples a = H :=
      AddSubgroup.eq_of_le_of_card_ge hle (by rw [h, card_line _ ha])
    obtain ⟨r, hr, e | e⟩ := exists_rep a ha
    · exact ⟨r, hr, by rw [← e, heq]⟩
    · exact ⟨r, hr, by rw [← line_neg, ← e, heq]⟩
  · rintro ⟨r, hr, rfl⟩
    exact card_line r (reps_ne_zero r hr)

/-- Every map to `ZMod 3` is a form. -/
theorem hom_is_form (f : Shift →+ ZMod 3) :
    f = form fun i => f (Pi.single i 1) := by
  apply DFunLike.ext
  intro n
  have key : ∀ (i : Fin 3) (c : ZMod 3), f (Pi.single i c) = f (Pi.single i 1) * c := by
    intro i c
    have e : (Pi.single i c : Shift) = c.val • Pi.single i 1 := by
      rw [← Pi.single_smul, nsmul_eq_mul, ZMod.natCast_zmod_val, mul_one]
    rw [e, map_nsmul, nsmul_eq_mul, ZMod.natCast_zmod_val, mul_comm]
  have hn : n = Pi.single 0 (n 0) + Pi.single 1 (n 1) + Pi.single 2 (n 2) := by
    funext i
    fin_cases i <;> simp
  conv_lhs => rw [hn]
  rw [map_add, map_add, key 0 (n 0), key 1 (n 1), key 2 (n 2)]
  rfl

/-- The subgroups of order 9 are the planes of the 13. -/
theorem order_nine_iff (H : AddSubgroup Shift) :
    Nat.card H = 9 ↔ ∃ w ∈ reps, plane w = H := by
  constructor
  · intro h
    have : Fact (Nat.Prime 3) := ⟨by norm_num⟩
    have hq : Nat.card (Shift ⧸ H) = 3 := by
      have := H.card_eq_card_quotient_mul_card_addSubgroup
      rw [card_shift, h] at this
      omega
    have : IsAddCyclic (Shift ⧸ H) := isAddCyclic_of_prime_card hq
    let e : (Shift ⧸ H) ≃+ ZMod 3 :=
      (zmodAddCyclicAddEquiv this).symm.trans (ZMod.ringEquivCongr hq).toAddEquiv
    let f : Shift →+ ZMod 3 := e.toAddMonoidHom.comp (QuotientAddGroup.mk' H)
    have hf : f.ker = H := by
      ext n
      simp [f]
    set w : Shift := fun i => f (Pi.single i 1) with hw
    have hp : plane w = H := by rw [plane, hw, ← hom_is_form f, hf]
    have hw0 : w ≠ 0 := by
      intro e0
      have htop : H = ⊤ := by
        rw [← hp, e0]
        ext n
        simp [mem_plane]
      rw [(order_top_iff H).2 htop] at h
      norm_num at h
    obtain ⟨r, hr, e | e⟩ := exists_rep w hw0
    · exact ⟨r, hr, by rw [← e, hp]⟩
    · exact ⟨r, hr, by rw [← plane_neg, ← e, hp]⟩
  · rintro ⟨w, hw, rfl⟩
    exact card_plane w hw

/-! ## The counts -/

theorem ncard_one : {H : AddSubgroup Shift | Nat.card H = 1}.ncard = 1 := by
  rw [Set.ncard_eq_one]
  exact ⟨⊥, by ext H; simp only [Set.mem_ofPred_eq, order_one_iff, Set.mem_singleton_iff]⟩

theorem ncard_top : {H : AddSubgroup Shift | Nat.card H = 27}.ncard = 1 := by
  rw [Set.ncard_eq_one]
  exact ⟨⊤, by ext H; simp only [Set.mem_ofPred_eq, order_top_iff, Set.mem_singleton_iff]⟩

theorem ncard_three : {H : AddSubgroup Shift | Nat.card H = 3}.ncard = 13 := by
  have e : {H : AddSubgroup Shift | Nat.card H = 3}
      = (fun r : Shift => AddSubgroup.zmultiples r) '' (reps : Set Shift) := by
    ext H
    simp only [Set.mem_ofPred_eq, order_three_iff, Set.mem_image, Finset.mem_coe]
  rw [e, Set.InjOn.ncard_image (fun r hr r' hr' h => line_inj r r' hr hr' h),
    Set.ncard_coe_finset, reps_card]

theorem ncard_nine : {H : AddSubgroup Shift | Nat.card H = 9}.ncard = 13 := by
  have e : {H : AddSubgroup Shift | Nat.card H = 9} = plane '' (reps : Set Shift) := by
    ext H
    simp only [Set.mem_ofPred_eq, order_nine_iff, Set.mem_image, Finset.mem_coe]
  rw [e, Set.InjOn.ncard_image (fun r hr r' hr' h => plane_inj r r' hr hr' h),
    Set.ncard_coe_finset, reps_card]

instance : Finite (AddSubgroup Shift) :=
  Finite.of_injective (fun H => (H : Set Shift)) SetLike.coe_injective

/-- **28 subgroups**, of orders 1, 3, 9, 27 in numbers 1, 13, 13, 1. -/
theorem subgroup_counts :
    Nat.card (AddSubgroup Shift) = 28 ∧
    (∀ H : AddSubgroup Shift,
      Nat.card H = 1 ∨ Nat.card H = 3 ∨ Nat.card H = 9 ∨ Nat.card H = 27) ∧
    {H : AddSubgroup Shift | Nat.card H = 1}.ncard = 1 ∧
    {H : AddSubgroup Shift | Nat.card H = 3}.ncard = 13 ∧
    {H : AddSubgroup Shift | Nat.card H = 9}.ncard = 13 ∧
    {H : AddSubgroup Shift | Nat.card H = 27}.ncard = 1 := by
  refine ⟨?_, order_cases, ncard_one, ncard_three, ncard_nine, ncard_top⟩
  have hU : (Set.univ : Set (AddSubgroup Shift))
      = ({H : AddSubgroup Shift | Nat.card H = 1} ∪ {H : AddSubgroup Shift | Nat.card H = 3})
        ∪ ({H : AddSubgroup Shift | Nat.card H = 9} ∪ {H : AddSubgroup Shift | Nat.card H = 27}) := by
    ext H
    have := order_cases H
    simp only [Set.mem_univ, Set.mem_union, Set.mem_ofPred_eq, true_iff]
    tauto
  rw [← Set.ncard_univ, hU, Set.ncard_union_eq, Set.ncard_union_eq, Set.ncard_union_eq,
    ncard_one, ncard_three, ncard_nine, ncard_top]
  all_goals
    rw [Set.disjoint_left]
    intro H h1 h2
    simp only [Set.mem_union, Set.mem_ofPred_eq] at h1 h2
    omega

/-- The same count over the `ZMod 3`-subspaces: the subgroups are the subspaces. -/
theorem card_submodule : Nat.card (Submodule (ZMod 3) Shift) = 28 := by
  rw [← subgroup_counts.1]
  exact Nat.card_congr (AddSubgroup.toZModSubmodule 3).toEquiv.symm

/-! ## The four that the turn keeps -/

/-- Kept means: `ρ` takes every element into the subgroup. -/
theorem invariant_iff_forall (H : AddSubgroup Shift) : Invariant H ↔ ∀ n ∈ H, rho n ∈ H := by
  constructor
  · intro h n hn
    rw [Invariant] at h
    rw [← h]
    exact ⟨n, hn, rfl⟩
  · intro h
    apply le_antisymm
    · rintro _ ⟨n, hn, rfl⟩
      exact h n hn
    · intro n hn
      refine ⟨rho (rho n), h _ (h n hn), ?_⟩
      exact LinearMap.congr_fun rho_cubed n

/-- Of the 13 lines, the diagonal alone is kept. -/
theorem line_kept : ∀ r ∈ reps, (∃ c : ZMod 3, rho r = c • r) → r = fun _ => 1 := by
  decide +kernel

/-- Of the 13 planes, the plane of `(1, 1, 1)` alone is kept. -/
theorem plane_kept : ∀ w ∈ reps, (∀ n : Shift, w 0 * n 0 + w 1 * n 1 + w 2 * n 2 = 0 →
    w 0 * rho n 0 + w 1 * rho n 1 + w 2 * rho n 2 = 0) → w = fun _ => 1 := by
  decide +kernel

theorem ones_mem : (fun _ => 1 : Shift) ∈ reps := by decide +kernel

theorem card_diagonal : Nat.card diagonal = 3 := card_line _ (reps_ne_zero _ ones_mem)

theorem card_sumZero : Nat.card sumZero = 9 := card_plane _ ones_mem

theorem invariant_bot : Invariant ⊥ := by
  rw [invariant_iff_forall]
  intro n hn
  rw [AddSubgroup.mem_bot] at hn ⊢
  rw [hn, map_zero]

theorem invariant_top : Invariant ⊤ := by
  rw [invariant_iff_forall]
  exact fun _ _ => AddSubgroup.mem_top _

theorem invariant_diagonal : Invariant diagonal := by
  rw [invariant_iff_forall]
  intro n hn
  obtain ⟨c, rfl⟩ := (mem_line _ n).1 hn
  refine (mem_line _ _).2 ⟨c, ?_⟩
  rw [map_smul]
  congr 1
  decide +kernel

theorem invariant_sumZero : Invariant sumZero := by
  rw [invariant_iff_forall]
  intro n hn
  rw [mem_sumZero] at hn ⊢
  show n 2 + n 0 + n 1 = 0
  linear_combination hn

theorem invariant_three (H : AddSubgroup Shift) (h3 : Nat.card H = 3) :
    Invariant H ↔ H = diagonal := by
  constructor
  · intro h
    obtain ⟨r, hr, rfl⟩ := (order_three_iff H).1 h3
    have := (mem_line r _).1 ((invariant_iff_forall _).1 h r (AddSubgroup.mem_zmultiples r))
    rw [line_kept r hr this, diagonal]
  · rintro rfl
    exact invariant_diagonal

theorem invariant_nine (H : AddSubgroup Shift) (h9 : Nat.card H = 9) :
    Invariant H ↔ H = sumZero := by
  constructor
  · intro h
    obtain ⟨w, hw, rfl⟩ := (order_nine_iff H).1 h9
    rw [plane_kept w hw fun n hn => (invariant_iff_forall _).1 h n hn, sumZero]
  · rintro rfl
    exact invariant_sumZero

/-- **The four, by name.** -/
theorem invariant_iff (H : AddSubgroup Shift) :
    Invariant H ↔ H = ⊥ ∨ H = diagonal ∨ H = sumZero ∨ H = ⊤ := by
  constructor
  · intro h
    rcases order_cases H with h1 | h3 | h9 | h27
    · exact Or.inl ((order_one_iff H).1 h1)
    · exact Or.inr (Or.inl ((invariant_three H h3).1 h))
    · exact Or.inr (Or.inr (Or.inl ((invariant_nine H h9).1 h)))
    · exact Or.inr (Or.inr (Or.inr ((order_top_iff H).1 h27)))
  · rintro (rfl | rfl | rfl | rfl)
    exacts [invariant_bot, invariant_diagonal, invariant_sumZero, invariant_top]

/-- **Exactly 4 are kept, one of each order.** -/
theorem invariant_counts :
    {H : AddSubgroup Shift | Invariant H}.ncard = 4 ∧
    (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 1) ∧
    (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 3) ∧
    (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 9) ∧
    (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 27) := by
  have c1 : Nat.card (⊥ : AddSubgroup Shift) = 1 := (order_one_iff _).2 rfl
  have c27 : Nat.card (⊤ : AddSubgroup Shift) = 27 := (order_top_iff _).2 rfl
  refine ⟨?_, ⟨⊥, ⟨invariant_bot, c1⟩, fun H h => (order_one_iff H).1 h.2⟩,
    ⟨diagonal, ⟨invariant_diagonal, card_diagonal⟩, fun H h => (invariant_three H h.2).1 h.1⟩,
    ⟨sumZero, ⟨invariant_sumZero, card_sumZero⟩, fun H h => (invariant_nine H h.2).1 h.1⟩,
    ⟨⊤, ⟨invariant_top, c27⟩, fun H h => (order_top_iff H).1 h.2⟩⟩
  have e : {H : AddSubgroup Shift | Invariant H} = {⊥, diagonal, sumZero, ⊤} := by
    ext H
    simp only [Set.mem_ofPred_eq, invariant_iff, Set.mem_insert_iff, Set.mem_singleton_iff]
  have ne : ∀ {A B : AddSubgroup Shift}, Nat.card A ≠ Nat.card B → A ≠ B :=
    fun h e => h (by rw [e])
  rw [e, Set.ncard_insert_of_notMem, Set.ncard_insert_of_notMem, Set.ncard_pair]
  · exact ne (by rw [card_sumZero, c27]; norm_num)
  · simp only [Set.mem_insert_iff, Set.mem_singleton_iff, not_or]
    exact ⟨ne (by rw [card_diagonal, card_sumZero]; norm_num),
      ne (by rw [card_diagonal, c27]; norm_num)⟩
  · simp only [Set.mem_insert_iff, Set.mem_singleton_iff, not_or]
    exact ⟨ne (by rw [card_diagonal, c1]; norm_num), ne (by rw [card_sumZero, c1]; norm_num),
      ne (by rw [c27, c1]; norm_num)⟩

/-! ## The planes and the diagonal -/

/-- A plane contains the diagonal exactly when its `w` sums to zero. -/
theorem diagonal_le_plane (w : Shift) : diagonal ≤ plane w ↔ w 0 + w 1 + w 2 = 0 := by
  rw [diagonal, AddSubgroup.zmultiples_le, mem_plane, mul_one, mul_one, mul_one]

/-- To miss the diagonal is not to contain it: the diagonal has three elements, a prime. -/
theorem misses_iff (H : AddSubgroup Shift) : H ⊓ diagonal = ⊥ ↔ ¬ diagonal ≤ H := by
  constructor
  · intro h hle
    rw [inf_eq_right.2 hle] at h
    have := (order_one_iff _).2 h
    rw [card_diagonal] at this
    norm_num at this
  · intro h
    have hd := AddSubgroup.card_dvd_of_le (inf_le_right : H ⊓ diagonal ≤ diagonal)
    rw [card_diagonal] at hd
    rcases (Nat.dvd_prime (by norm_num)).1 hd with h1 | h3
    · exact (order_one_iff _).1 h1
    · exfalso
      apply h
      have := AddSubgroup.eq_of_le_of_card_ge (inf_le_right : H ⊓ diagonal ≤ diagonal)
        (by rw [h3, card_diagonal])
      exact inf_eq_right.1 this

theorem diagonal_le_sumZero : diagonal ≤ sumZero := by
  rw [sumZero, diagonal_le_plane]
  decide +kernel

/-- **Of the 13 of order 9, nine miss the diagonal**, meeting it in zero alone; none of the
    nine is kept by the turn; the one of the 13 that is kept is `{n₁ + n₂ + n₃ = 0}`, and it
    contains the diagonal. -/
theorem order_nine_diagonal :
    {H : AddSubgroup Shift | Nat.card H = 9 ∧ H ⊓ diagonal = ⊥}.ncard = 9 ∧
    (∀ H : AddSubgroup Shift, Nat.card H = 9 → H ⊓ diagonal = ⊥ → ¬ Invariant H) ∧
    (∀ H : AddSubgroup Shift, Nat.card H = 9 →
      (Invariant H ↔ ∀ n : Shift, n ∈ H ↔ n 0 + n 1 + n 2 = 0)) ∧
    diagonal ≤ sumZero := by
  refine ⟨?_, ?_, ?_, diagonal_le_sumZero⟩
  · have e : {H : AddSubgroup Shift | Nat.card H = 9 ∧ H ⊓ diagonal = ⊥}
        = plane '' ((reps.filter fun w => w 0 + w 1 + w 2 ≠ 0 : Finset Shift) : Set Shift) := by
      ext H
      simp only [Set.mem_ofPred_eq, order_nine_iff, misses_iff, Set.mem_image, Finset.mem_coe,
        Finset.mem_filter]
      constructor
      · rintro ⟨⟨w, hw, rfl⟩, h⟩
        exact ⟨w, ⟨hw, fun e => h ((diagonal_le_plane w).2 e)⟩, rfl⟩
      · rintro ⟨w, ⟨hw, h⟩, rfl⟩
        exact ⟨⟨w, hw, rfl⟩, fun e => h ((diagonal_le_plane w).1 e)⟩
    rw [e, Set.InjOn.ncard_image, Set.ncard_coe_finset]
    · decide +kernel
    · intro r hr r' hr' h
      exact plane_inj r r' (Finset.mem_filter.1 hr).1 (Finset.mem_filter.1 hr').1 h
  · intro H h9 hm hi
    rw [(invariant_nine H h9).1 hi] at hm
    exact (misses_iff _).1 hm diagonal_le_sumZero
  · intro H h9
    rw [invariant_nine H h9]
    constructor
    · rintro rfl n
      exact mem_sumZero n
    · intro h
      ext n
      rw [h, mem_sumZero]

/-- **K-OBS** (paper 7, `p:kobs`), every clause. -/
theorem kobs :
    ((rho - 1) ^ 3 = 0 ∧ (rho - 1) ^ 2 ≠ 0 ∧
      ∃ P : Matrix (Fin 3) (Fin 3) (ZMod 3), IsUnit P.det ∧
        rho.toMatrix' * P = P * !![1, 1, 0; 0, 1, 1; 0, 0, 1]) ∧
    Nat.card (AddSubgroup Shift) = 28 ∧
    ({H : AddSubgroup Shift | Nat.card H = 1}.ncard = 1 ∧
      {H : AddSubgroup Shift | Nat.card H = 3}.ncard = 13 ∧
      {H : AddSubgroup Shift | Nat.card H = 9}.ncard = 13 ∧
      {H : AddSubgroup Shift | Nat.card H = 27}.ncard = 1) ∧
    ({H : AddSubgroup Shift | Invariant H}.ncard = 4 ∧
      (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 1) ∧
      (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 3) ∧
      (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 9) ∧
      (∃! H : AddSubgroup Shift, Invariant H ∧ Nat.card H = 27)) ∧
    ({H : AddSubgroup Shift | Nat.card H = 9 ∧ H ⊓ diagonal = ⊥}.ncard = 9 ∧
      (∀ H : AddSubgroup Shift, Nat.card H = 9 → H ⊓ diagonal = ⊥ → ¬ Invariant H) ∧
      (∀ H : AddSubgroup Shift, Nat.card H = 9 →
        (Invariant H ↔ ∀ n : Shift, n ∈ H ↔ n 0 + n 1 + n 2 = 0)) ∧
      diagonal ≤ sumZero) :=
  ⟨rho_jordan, subgroup_counts.1, subgroup_counts.2.2, invariant_counts,
    order_nine_diagonal⟩

/-- **No identification.** There is no subgroup kept by the turn whose quotient has three
    elements (the ninefold removed) and holds the three diagonal translations apart. -/
theorem no_identification :
    ¬ ∃ H : AddSubgroup Shift, Invariant H ∧ Nat.card (Shift ⧸ H) = 3 ∧
      Set.InjOn (fun n : Shift => (n : Shift ⧸ H)) (diagonal : Set Shift) := by
  rintro ⟨H, hi, hq, hinj⟩
  have h9 : Nat.card H = 9 := by
    have := H.card_eq_card_quotient_mul_card_addSubgroup
    rw [card_shift, hq] at this
    omega
  rw [(invariant_nine H h9).1 hi] at hinj
  have h1 : (fun _ => 1 : Shift) ∈ diagonal := AddSubgroup.mem_zmultiples _
  have := hinj h1 diagonal.zero_mem
    ((QuotientAddGroup.eq_zero_iff _).2 (diagonal_le_sumZero h1))
  exact reps_ne_zero _ ones_mem this

end CIRISHolon.KObs
