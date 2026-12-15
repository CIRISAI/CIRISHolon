/-
CIRISHolon.ThirdFamily: the top and the bottom from the tau.

THE ROW. "Top and bottom masses: derived from tau" (`STEELMAN.md`, the fair table). On the record: one
Yukawa coupling, `16 16 10`, read on the horizon wall where the group is Pati-Salam
(`conformance/unify/TRIPLET_C1_STAKE.md`, "Why SO(10) to Pati-Salam on the wall": the coupling reads
`(4,2,1)(4bar,1,2)(1,2,2)` and "still unifies the top, bottom, tau and tau-neutrino couplings"); the tau mass
fixes it (`MASSES1_RESULTS.md`: `y_U = 0.601` at tan beta 50, the top at `174.79` GeV); at the family's
coupling `1 / sqrt 3` the tau fixes tan beta and the top lands on the measured one (`THIRD_JOIN1_RESULTS.md`,
T-MET: tan beta `49.2588`, the top `173.266` GeV at a partner scale of 1 TeV).

WHAT IS PROVED HERE (algebra), and WHERE THE ENGINE TAKES OVER.

  * `colour_scalar`    A coupling matrix on SU(4)'s colour pair `4 x 4bar` that every element of SU(4) leaves
                       alone is one number times the identity. Six elements are used: three rotations by a
                       quarter turn and three even sign flips, all orthogonal with determinant one, so the
                       hypothesis is implied by SU(4) invariance. The fourth colour is the lepton.
  * `right_pair`       A coupling on SU(2)_R's pair that SU(2)_R leaves alone gives the up partner and the down
                       partner the same size: the quarter turn, determinant one, alone forces it.
  * `one_coupling`     **The four third-family couplings are one number at the join**: `y_t = y_b = y_tau =
                       y_nu`, for every coupling tensor invariant under Pati-Salam's SU(4) and SU(2)_R.
  * `third_family_masses`  With the one coupling and the two vacuum values `v sin beta`, `v cos beta`:
                       `m_b = m_tau`, `m_t = m_tau tan beta`, the tau neutrino's Dirac mass `= m_t`,
                       `m_t^2 + m_tau^2 = y^2 v^2` (`masses_at_join` for one coupling `y`).
  * `tan_beta_from_tau`  **The relation that fixes tan beta from the tau**: `tan^2 beta = y^2 v^2 / m_tau^2 - 1`.
  * `family_coupling`  The family's coupling from the whole: three alike copies whose squared couplings make one
                       whole (holonomics, ruled 2026-12-13) each have `y = 1 / sqrt 3`
                       (`ThirdShare.third_coupling`, `Whole.whole_of_three`); one copy of a unit read takes
                       exactly that share (`ThirdShare.copy_holds_third`).
  * `tan_beta_at_third`  At `y = 1 / sqrt 3`: `tan^2 beta = v^2 / (3 m_tau^2) - 1`, and `m_t^2 + m_tau^2 = v^2 / 3`.
  * `top_on_measured`  The engine's reads named as the numbers' sources (`EngineRead`): the top at the third,
                       `173.266` GeV, is within `0.41 %` of the measured `172.57` and inside MASSES-1's bar.

THE LINE between Lean and the engine. Lean proves the statements at the join scale `M_U`, where the four
couplings are one number and the masses are `y v sin beta`, `y v cos beta`. The two-loop running of the
couplings and the masses from `M_U` to the weak scale (the tau's pole mass up to `m_tau(M_U)`, the top back down
to its pole) is the engine's: `engine/crates/holon-unify/src/masses.rs`, read in `MASSES1_RESULTS.md` and
`THIRD_JOIN1_RESULTS.md`. Those reads enter here as named numbers in `EngineRead`, nothing more.

Credit: `m_b = m_tau` at unification, Georgi and Glashow (1974), Chanowitz, Ellis and Gaillard (1977), Buras,
Ellis, Gaillard and Nanopoulos (1978); quarks and leptons as four colours, Pati and Salam (1974); top, bottom and
tau unified at large tan beta, Ananthanarayan, Lazarides and Shafi (1991), Hall, Rattazzi and Sarid (1994).
Convergent findings, reached here from the walk's join scale and coupling.
-/
import Mathlib.Tactic
import Mathlib.Data.Real.Sqrt
import CIRISHolon.ThirdShare
import CIRISHolon.Whole

namespace CIRISHolon.ThirdFamily

open Matrix

/-! ## 1. One coupling on the four colours -/

/-- An element of SU(4) with real entries: orthogonal, determinant one. -/
def InSU4 (U : Matrix (Fin 4) (Fin 4) ℝ) : Prop := U * Uᵀ = 1 ∧ U.det = 1

/-- A coupling on the colour pair `4 x 4bar` that SU(4) leaves alone. -/
def ColourInvariant (M : Matrix (Fin 4) (Fin 4) ℝ) : Prop :=
  ∀ U, InSU4 U → U * M * Uᵀ = M

/-- The quarter turn in the plane of colours `p` and `q`: `p` goes to `q`, `q` to minus `p`. -/
def rot (p q : Fin 4) : Matrix (Fin 4) (Fin 4) ℝ := Matrix.of fun i j =>
  if i = q ∧ j = p then 1 else if i = p ∧ j = q then -1 else if i = j ∧ i ≠ p ∧ i ≠ q then 1 else 0

/-- The sign flip of colours `p` and `q`. -/
def sflip (p q : Fin 4) : Matrix (Fin 4) (Fin 4) ℝ :=
  Matrix.diagonal fun i => if i = p ∨ i = q then -1 else 1

theorem rot_SU4 (q : Fin 4) (hq : q = 1 ∨ q = 2 ∨ q = 3) : InSU4 (rot 0 q) := by
  rcases hq with rfl | rfl | rfl <;> refine ⟨?_, ?_⟩ <;>
    first
    | (ext i j; fin_cases i <;> fin_cases j <;>
        simp [rot, Matrix.mul_apply, Fin.sum_univ_four, Matrix.one_apply])
    | simp (config := {decide := true}) [rot, Matrix.det_succ_row_zero, Fin.sum_univ_succ,
        Fin.succAbove]

theorem sflip_SU4 (q : Fin 4) (hq : q = 1 ∨ q = 2 ∨ q = 3) : InSU4 (sflip 0 q) := by
  rcases hq with rfl | rfl | rfl <;> refine ⟨?_, ?_⟩ <;>
    first
    | (ext i j; fin_cases i <;> fin_cases j <;>
        simp [sflip, Matrix.mul_apply, Fin.sum_univ_four, Matrix.one_apply, Matrix.diagonal])
    | simp [sflip, Matrix.det_diagonal, Fin.prod_univ_four]

/-- **One number on the four colours.** A coupling on SU(4)'s colour pair that SU(4) leaves alone is
    its first diagonal entry times the identity: the three quark colours and the lepton carry one
    coupling. -/
theorem colour_scalar (M : Matrix (Fin 4) (Fin 4) ℝ) (h : ColourInvariant M) :
    M = M 0 0 • (1 : Matrix (Fin 4) (Fin 4) ℝ) := by
  have e := fun U hU (i j : Fin 4) => congrFun (congrFun (h U hU) i) j
  have R1 := e _ (rot_SU4 1 (by decide)); have R2 := e _ (rot_SU4 2 (by decide))
  have R3 := e _ (rot_SU4 3 (by decide))
  have F1 := e _ (sflip_SU4 1 (by decide)); have F2 := e _ (sflip_SU4 2 (by decide))
  have F3 := e _ (sflip_SU4 3 (by decide))
  have d1 := R1 1 1; have d2 := R2 2 2; have d3 := R3 3 3
  have o02 := F1 0 2; have o03 := F1 0 3; have o12 := F1 1 2; have o13 := F1 1 3
  have o20 := F1 2 0; have o30 := F1 3 0; have o21 := F1 2 1; have o31 := F1 3 1
  have o01 := F2 0 1; have o10 := F2 1 0; have o23 := F2 2 3; have o32 := F2 3 2
  simp [rot, sflip, Matrix.mul_apply, Fin.sum_univ_four, Matrix.diagonal] at d1 d2 d3 o02 o03 o12 o13 o20 o30 o21 o31 o01 o10 o23 o32
  ext i j
  fin_cases i <;> fin_cases j <;> simp <;> linarith

/-! ## 2. One coupling on the right pair -/

/-- The quarter turn of SU(2)_R: orthogonal, determinant one. -/
def wR : Matrix (Fin 2) (Fin 2) ℝ := Matrix.of fun i j =>
  if i = 0 ∧ j = 1 then 1 else if i = 1 ∧ j = 0 then -1 else 0

theorem wR_SU2 : wR * wRᵀ = 1 ∧ wR.det = 1 := by
  refine ⟨?_, ?_⟩
  · ext i j; fin_cases i <;> fin_cases j <;> simp [wR, Matrix.mul_apply, Fin.sum_univ_two]
  · simp [wR, Matrix.det_fin_two]

/-- A coupling on the right partner and the Higgs bidoublet's right index that SU(2)_R leaves alone. -/
def RightInvariant (N : Matrix (Fin 2) (Fin 2) ℝ) : Prop :=
  ∀ U : Matrix (Fin 2) (Fin 2) ℝ, U * Uᵀ = 1 → U.det = 1 → U * N * Uᵀ = N

/-- **The up and the down partner have one coupling.** Under SU(2)_R the coupling of the up partner
    (`N 0 1`, through `H_u`) is minus the down partner's (`N 1 0`, through `H_d`): the bidoublet's
    contraction is the antisymmetric one. -/
theorem right_pair (N : Matrix (Fin 2) (Fin 2) ℝ) (h : RightInvariant N) : N 0 1 = - N 1 0 := by
  have e := congrFun (congrFun (h wR wR_SU2.1 wR_SU2.2) 0) 1
  simp [wR, Matrix.mul_apply, Fin.sum_univ_two] at e
  linarith

/-! ## 3. The four third-family couplings -/

/-- The third family's coupling tensor on the horizon wall, `(4,2,1)(4bar,1,2)(1,2,2)`: the colour of
    the left piece, the colour of the right piece, the right piece's SU(2)_R index, the bidoublet's. -/
abbrev Tensor := Fin 4 → Fin 4 → Fin 2 → Fin 2 → ℝ

/-- Invariance under Pati-Salam's SU(4) and SU(2)_R (the left SU(2) contracts the two doublets and
    plays no part here). A product group acts on each factor alone, so each factor's invariance is
    the product's at the identity of the other. -/
def PatiSalamInvariant (T : Tensor) : Prop :=
  (∀ r s, ColourInvariant (Matrix.of fun a b => T a b r s)) ∧
    (∀ a b, RightInvariant (Matrix.of fun r s => T a b r s))

/-- The top: colour 0, the up partner through `H_u`. -/
def yt (T : Tensor) : ℝ := T 0 0 0 1
/-- The bottom: colour 0, the down partner through `H_d`. -/
def yb (T : Tensor) : ℝ := - T 0 0 1 0
/-- The tau: the fourth colour, the down partner. -/
def ytau (T : Tensor) : ℝ := - T 3 3 1 0
/-- The tau neutrino: the fourth colour, the up partner. -/
def ynu (T : Tensor) : ℝ := T 3 3 0 1

/-- **One coupling.** Under Pati-Salam's SU(4) and SU(2)_R the top, bottom, tau and tau-neutrino
    couplings are one number at the join. -/
theorem one_coupling (T : Tensor) (h : PatiSalamInvariant T) :
    yt T = yb T ∧ yb T = ytau T ∧ ytau T = ynu T := by
  have c := fun r s => colour_scalar _ (h.1 r s)
  have d := fun a b => right_pair _ (h.2 a b)
  have c01 := congrFun (congrFun (c 0 1) 3) 3
  have c10 := congrFun (congrFun (c 1 0) 3) 3
  simp at c01 c10 d
  refine ⟨?_, ?_, ?_⟩
  · simp only [yt, yb]; linarith [d 0 0]
  · simp only [yb, ytau]; linarith
  · simp only [ytau, ynu]; linarith [d 3 3]

/-! ## 4. The masses at the join, and tan beta from the tau -/

/-- **The masses at the join.** One coupling `y`, the vacuum values `v sin beta` (up) and
    `v cos beta` (down): the top is the tau times tan beta, and the squares of the top and the
    tau add to `y^2 v^2`. -/
theorem masses_at_join (y v β : ℝ) (hc : Real.cos β ≠ 0) :
      y * (v * Real.sin β) = (y * (v * Real.cos β)) * Real.tan β ∧
      (y * (v * Real.sin β)) ^ 2 + (y * (v * Real.cos β)) ^ 2 = y ^ 2 * v ^ 2 := by
  refine ⟨?_, ?_⟩
  · rw [Real.tan_eq_sin_div_cos]; field_simp; ring
  · have := Real.sin_sq_add_cos_sq β
    linear_combination (y ^ 2 * v ^ 2) * this

/-- **The third family's masses at the join, from the one coupling.** For every coupling tensor
    Pati-Salam leaves alone: the bottom's mass equals the tau's, the top's is the tau's times
    tan beta, the tau neutrino's Dirac mass equals the top's, and the top's and the tau's squares
    add to `y_tau^2 v^2`. The tau fixes the one coupling, and with it the other three. -/
theorem third_family_masses (T : Tensor) (h : PatiSalamInvariant T) (v β : ℝ)
    (hc : Real.cos β ≠ 0) :
    yb T * (v * Real.cos β) = ytau T * (v * Real.cos β) ∧
      yt T * (v * Real.sin β) = ytau T * (v * Real.cos β) * Real.tan β ∧
      ynu T * (v * Real.sin β) = yt T * (v * Real.sin β) ∧
      (yt T * (v * Real.sin β)) ^ 2 + (ytau T * (v * Real.cos β)) ^ 2 = ytau T ^ 2 * v ^ 2 := by
  obtain ⟨h1, h2, h3⟩ := one_coupling T h
  have m := masses_at_join (ytau T) v β hc
  have et : yt T = ytau T := h1.trans h2
  refine ⟨by rw [h2], ?_, ?_, ?_⟩
  · rw [et]; exact m.1
  · rw [et, ← h3]
  · rw [et]; exact m.2

/-- **Tan beta from the tau.** With the tau's mass at the join `m = y v cos beta`, not zero:
    `tan^2 beta = y^2 v^2 / m^2 - 1`. -/
theorem tan_beta_from_tau (y v β : ℝ) (hm : y * (v * Real.cos β) ≠ 0) :
    Real.tan β ^ 2 = y ^ 2 * v ^ 2 / (y * (v * Real.cos β)) ^ 2 - 1 := by
  have hc : Real.cos β ≠ 0 := by
    intro h0; apply hm; rw [h0]; ring
  have hy : y ≠ 0 := by intro h0; apply hm; rw [h0]; ring
  have hv : v ≠ 0 := by intro h0; apply hm; rw [h0]; ring
  rw [Real.tan_eq_sin_div_cos]
  have := Real.sin_sq_add_cos_sq β
  field_simp
  linear_combination (y ^ 2 * v ^ 2 * Real.cos β ^ 2) * this

/-! ## 5. The family's coupling from the whole -/

/-- **The family's coupling.** Three alike copies whose squared couplings make one whole
    (holonomics, ruled 2026-12-13: a record is written whole into its cell) each have the coupling
    `1 / sqrt 3`; and one copy of a read of unit rate takes exactly that squared share. -/
theorem family_coupling (c : ℝ) (hc : 0 ≤ c) (hw : ∑ _a : Fin 3, c ^ 2 = 1) :
    c = 1 / Real.sqrt 3 ∧ (∀ (l : ℕ) (a : Fin 3), (Locks.rate 1 l a a).re = c ^ 2) := by
  have h3 : 3 * c ^ 2 = 1 := by
    simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul] at hw
    push_cast at hw; linarith
  have hsq : c ^ 2 = 1 ^ 2 / 3 := by linarith
  have hc' := ThirdShare.third_coupling 1 c (by norm_num) hc hsq
  refine ⟨hc', fun l a => ?_⟩
  rw [ThirdShare.copy_holds_third]
  have : c ^ 2 = 1 / 3 := by linarith
  rw [this]; norm_num

/-- **Tan beta at the third.** At the family's coupling `1 / sqrt 3`, the tau's mass at the join
    fixes tan beta: `tan^2 beta = v^2 / (3 m^2) - 1`, and `m_t^2 + m_tau^2 = v^2 / 3`. -/
theorem tan_beta_at_third (v β : ℝ) (hm : 1 / Real.sqrt 3 * (v * Real.cos β) ≠ 0) :
    Real.tan β ^ 2 = v ^ 2 / (3 * (1 / Real.sqrt 3 * (v * Real.cos β)) ^ 2) - 1 ∧
      (1 / Real.sqrt 3 * (v * Real.sin β)) ^ 2 + (1 / Real.sqrt 3 * (v * Real.cos β)) ^ 2
        = v ^ 2 / 3 := by
  have hs : (1 / Real.sqrt 3) ^ 2 = 1 / 3 := by
    rw [div_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]; norm_num
  have t := tan_beta_from_tau (1 / Real.sqrt 3) v β hm
  have m := (masses_at_join (1 / Real.sqrt 3) v β (by
    intro h0; apply hm; rw [h0]; ring)).2
  rw [hs] at t m
  refine ⟨?_, by rw [m]; ring⟩
  rw [t]; ring

/-! ## 6. The engine's reads, named -/

/-- The engine's reads this row cites, each a number the two-loop running returned, with its source.
    They are definitions, not premises: no theorem above depends on them. -/
structure EngineRead where
  /-- tan beta the tau fixes at `y_U = 1 / sqrt 3`, partner scale 1 TeV (`THIRD_JOIN1_RESULTS.md`, T). -/
  tanBeta : ℝ := 49.2588
  /-- The top pole mass there, GeV (`THIRD_JOIN1_RESULTS.md`, T). -/
  topPole : ℝ := 173.266
  /-- The top pole mass from the tau at tan beta 50, `y_U = 0.601` (`MASSES1_RESULTS.md`). -/
  topPoleMasses1 : ℝ := 174.79

/-- The measured top pole mass, GeV (PDG, as `MASSES1_RESULTS.md` cites it: `172.57 +- 0.29`). -/
def topMeasured : ℝ := 172.57

/-- **The top on the measured one.** The engine's top at the third is `0.696` GeV above the measured
    one, under `0.41 %`, and inside MASSES-1's bar `[167.47, 178.56]` GeV; the MASSES-1 read at tan
    beta 50 is inside the same bar. -/
theorem top_on_measured :
    let r : EngineRead := {}
    r.topPole - topMeasured < 0.7 ∧ (r.topPole - topMeasured) / topMeasured < 0.0041 ∧
      (167.47 ≤ r.topPole ∧ r.topPole ≤ 178.56) ∧
      (167.47 ≤ r.topPoleMasses1 ∧ r.topPoleMasses1 ≤ 178.56) := by
  norm_num [topMeasured]

end CIRISHolon.ThirdFamily
