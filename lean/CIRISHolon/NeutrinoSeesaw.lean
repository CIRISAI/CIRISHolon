/-
CIRISHolon.NeutrinoSeesaw: neutrinos have mass.

THE ROW. "Neutrino masses exist: derived (seesaw)" (`STEELMAN.md`, the fair table). On the record: the
sixteen holds one word with no charge of any kind, the partner the seesaw needs (`Locks.sixteen`'s last row,
`(1, 0, 1, 0)`; `Forced.lean`'s forced reading); the third family's one coupling gives the neutrino the top's
Dirac coupling at the join (`ThirdFamily.third_family_masses`; `MASSES1_RESULTS.md`, "The neutrino"); and the
light state's mass is `m = v_u^2 y^2 / M` on the two-by-two form (Minkowski; Yanagida; Gell-Mann, Ramond and
Slansky; Mohapatra and Senjanovic).

This file keeps to the seesaw and the word. It does not use the neutrino rule (`Locks.ruleMass`): the rule's
heavy row and the charge-free word are different objects (`NuWords.lean`, branch `unify/nu-dose1`).

PROVED.

  * `nuc_allowed`, `nuc_forced`  The word `(+,+,+,-,-)` is allowed and is the walk's forced reading at the
                            corner `(1,1,1)` with the beat bit off.
  * `charge_free_unique`    Of the sixteen allowed words exactly one has zero charge, zero weak isospin and
                            zero hypercharge: that word. It is a colour singlet (all three steps before the
                            read), and it is `Locks.sixteen`'s row `(1, 0, 1, 0)`.
  * `majorana_allowed`      Its own mass term `N^c N^c` carries no charge, no isospin, no hypercharge, and
                            `Z_4^R` charge `2`, the superpotential's: every symmetry on the record allows it.
                            It is the only one of the sixteen whose own mass term is neutral.
  * `dirac_reads_Hu`        The lepton doublet's upper word and the charge-free word pair through `H_u` exactly as
                            the up quark and its antiquark do: hypercharges sum to `-6/12`, isospin `+1/2`.
  * `seesaw_det`            The two-by-two form `[[0, m_D], [m_D, M]]` has determinant `-m_D^2`.
  * `no_massless`           With `m_D ≠ 0` it has no zero eigenvalue, for every `M`, finite or zero.
  * `light_eigen`, `heavy_eigen`  The light and heavy states, with their eigenvalues `-m` and `M'`.
  * `light_pos`             `m = (sqrt(M^2 + 4 m_D^2) - M) / 2 > 0` whenever `m_D ≠ 0`.
  * `seesaw_exact`          `m M' = m_D^2`: the light mass is `v_u^2 y^2 / M'` exactly, with `M' = M + m ≥ M`.
  * `seesaw_window`         For `M > 0`: `m_D^2 / (M + m_D^2 / M) ≤ m ≤ m_D^2 / M`.
  * `neutrinos_massive`     **The row.** For every coupling tensor the horizon wall's Pati-Salam leaves alone,
                            with the family's coupling `1 / sqrt 3` (holonomics, ruled 2026-12-13) and the
                            measured weak scale: the neutrino's Dirac mass is not zero, and for every heavy mass
                            `M ≥ 0` the light state's mass is positive and equals `v_u^2 y^2 / M'`.

Credit: the seesaw, Minkowski (1977), Yanagida (1979), Gell-Mann, Ramond and Slansky (1979), Mohapatra and
Senjanovic (1980); the right-handed neutrino in the 16 of SO(10), Georgi (1975), Fritzsch and Minkowski (1975).
Convergent findings; the walk's part is the sixteen forced by the walk and the one coupling on the wall.
-/
import Mathlib.Tactic
import Mathlib.Data.Real.Sqrt
import CIRISHolon.Forced
import CIRISHolon.ThirdFamily

namespace CIRISHolon.NeutrinoSeesaw

open CIRISHolon.StraightLine CIRISHolon.Forced

/-! ## 1. The word -/

/-- The charge-free word: all three steps before the read, both weak bits off. -/
def nuc : Word := (true, true, true, false, false)

theorem nuc_allowed : Allowed nuc := by decide

/-- It is the walk's forced reading at the corner `(1, 1, 1)` with the beat bit off. -/
theorem nuc_forced : nuc = wordOf (true, true, true, false) (forcedBit (true, true, true, false)) := by
  decide

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **One charge-free word.** Of the allowed words, exactly one has zero charge, zero weak isospin and zero
    hypercharge. -/
theorem charge_free_unique :
    ∀ w : Word, Allowed w → ((charge6 w = 0 ∧ isospin4 w = 0 ∧ hyper12 w = 0) ↔ w = nuc) := by
  decide

/-- It is a colour singlet, and it is `Locks.sixteen`'s row of one word with charge `0`, `B - L = 1`. -/
theorem nuc_singlet_and_row :
    stepCount nuc = 3 ∧ ((1, 0, 1, 0) : ℚ × ℚ × ℚ × ℚ) ∈ Locks.sixteen := by
  refine ⟨by decide, ?_⟩
  simp [Locks.sixteen]

/-- The `Z_4^R` charge of a word of the sixteen (`RCHARGES1_RESULTS.md`: the 16 at `1`). -/
def rq16 : ZMod 4 := 1

set_option maxRecDepth 100000 in
set_option maxHeartbeats 4000000 in
/-- **Its own mass term is allowed.** `N^c N^c` has no charge, isospin or hypercharge and `Z_4^R` charge
    `2`; and no other allowed word's own mass term is neutral. -/
theorem majorana_allowed :
    (2 * charge6 nuc = 0 ∧ 2 * isospin4 nuc = 0 ∧ 2 * hyper12 nuc = 0) ∧ rq16 + rq16 = 2 ∧
      ∀ w : Word, Allowed w → (2 * charge6 w = 0 ∧ 2 * isospin4 w = 0 ∧ 2 * hyper12 w = 0) → w = nuc := by
  refine ⟨by decide, by decide, ?_⟩
  decide

/-- The lepton doublet's upper word: no step before the read, the beat bit on. -/
def lnu : Word := (false, false, false, true, false)
/-- The quark doublet's upper word, one colour. -/
def qup : Word := (true, true, false, true, false)
/-- The up antiquark, one colour. -/
def uc : Word := (true, false, false, false, false)

/-- **The Dirac pair reads `H_u`, as the top's does.** Lepton doublet and charge-free word, quark doublet and
    up antiquark: allowed, the same isospin `+1/2` (`4 T3 = 2`) and the same hypercharge sum `-6` (in twelfths),
    which `H_u`'s `+6` closes. -/
theorem dirac_reads_Hu :
    Allowed lnu ∧ Allowed qup ∧ Allowed uc ∧
      isospin4 lnu + isospin4 nuc = 2 ∧ isospin4 qup + isospin4 uc = 2 ∧
      hyper12 lnu + hyper12 nuc = -6 ∧ hyper12 qup + hyper12 uc = -6 := by
  decide

/-! ## 2. The seesaw on the two-by-two form -/

/-- The neutrino's mass form on (the doublet's neutrino, the charge-free word): Dirac `m_D` off the diagonal,
    the heavy mass `M` on the charge-free word, nothing on the doublet's own diagonal. -/
def seesaw (mD M : ℝ) : Matrix (Fin 2) (Fin 2) ℝ :=
  Matrix.of fun i j => if i = 0 ∧ j = 0 then 0 else if i = 1 ∧ j = 1 then M else mD

theorem seesaw_det (mD M : ℝ) : (seesaw mD M).det = - mD ^ 2 := by
  simp [seesaw, Matrix.det_fin_two]; ring

/-- **No massless state.** With `m_D ≠ 0`, `det (A - λ) = 0` forces `λ ≠ 0`, for every `M`. -/
theorem no_massless (mD M : ℝ) (h : mD ≠ 0) (lam : ℝ)
    (hl : (seesaw mD M - lam • (1 : Matrix (Fin 2) (Fin 2) ℝ)).det = 0) : lam ≠ 0 := by
  rintro rfl
  simp only [zero_smul, sub_zero, seesaw_det] at hl
  exact h (by nlinarith [sq_nonneg mD])

/-- The light mass. -/
noncomputable def mLight (mD M : ℝ) : ℝ := (Real.sqrt (M ^ 2 + 4 * mD ^ 2) - M) / 2
/-- The heavy mass. -/
noncomputable def mHeavy (mD M : ℝ) : ℝ := (Real.sqrt (M ^ 2 + 4 * mD ^ 2) + M) / 2

theorem sqrt_sq_form (mD M : ℝ) : Real.sqrt (M ^ 2 + 4 * mD ^ 2) ^ 2 = M ^ 2 + 4 * mD ^ 2 :=
  Real.sq_sqrt (by positivity)

/-- The light state: eigenvalue `-m`. -/
theorem light_eigen (mD M : ℝ) :
    (seesaw mD M).mulVec (fun i : Fin 2 => if i = 0 then mD else - mLight mD M) = (- mLight mD M) • (fun i : Fin 2 => if i = 0 then mD else - mLight mD M) := by
  have hs := sqrt_sq_form mD M
  ext i; fin_cases i <;> simp [seesaw, Matrix.mulVec, Matrix.dotProduct, Fin.sum_univ_two, mLight]
  · ring
  · nlinarith [hs]

/-- The heavy state: eigenvalue `M'`. -/
theorem heavy_eigen (mD M : ℝ) :
    (seesaw mD M).mulVec (fun i : Fin 2 => if i = 0 then mD else mHeavy mD M) = (mHeavy mD M) • (fun i : Fin 2 => if i = 0 then mD else mHeavy mD M) := by
  have hs := sqrt_sq_form mD M
  ext i; fin_cases i <;> simp [seesaw, Matrix.mulVec, Matrix.dotProduct, Fin.sum_univ_two, mHeavy]
  · ring
  · nlinarith [hs]

/-- **The light mass is positive** whenever the Dirac mass is not zero, for every `M`. -/
theorem light_pos (mD M : ℝ) (h : mD ≠ 0) : 0 < mLight mD M := by
  have hm : 0 < mD ^ 2 := by positivity
  have hlt : Real.sqrt (M ^ 2) < Real.sqrt (M ^ 2 + 4 * mD ^ 2) :=
    Real.sqrt_lt_sqrt (sq_nonneg M) (by linarith)
  rw [Real.sqrt_sq_eq_abs] at hlt
  unfold mLight
  have := le_abs_self M
  linarith

/-- **The seesaw, exact.** `m M' = m_D^2` and `M' = M + m`. -/
theorem seesaw_exact (mD M : ℝ) :
    mLight mD M * mHeavy mD M = mD ^ 2 ∧ mHeavy mD M = M + mLight mD M := by
  have hs := sqrt_sq_form mD M
  refine ⟨?_, ?_⟩
  · unfold mLight mHeavy; nlinarith [hs]
  · unfold mLight mHeavy; ring

/-- **The seesaw's window.** For `M > 0`: `m_D^2 / (M + m_D^2 / M) ≤ m ≤ m_D^2 / M`. -/
theorem seesaw_window (mD M : ℝ) (hM : 0 < M) :
    mD ^ 2 / (M + mD ^ 2 / M) ≤ mLight mD M ∧ mLight mD M ≤ mD ^ 2 / M := by
  obtain ⟨e1, e2⟩ := seesaw_exact mD M
  have hl0 : 0 ≤ mLight mD M := by
    unfold mLight
    have : Real.sqrt (M ^ 2) ≤ Real.sqrt (M ^ 2 + 4 * mD ^ 2) :=
      Real.sqrt_le_sqrt (by nlinarith [sq_nonneg mD])
    rw [Real.sqrt_sq hM.le] at this; linarith
  have hH : 0 < mHeavy mD M := by rw [e2]; linarith
  have hup : mLight mD M ≤ mD ^ 2 / M := by
    rw [le_div_iff₀ hM]
    have : mLight mD M * M ≤ mLight mD M * mHeavy mD M := by
      apply mul_le_mul_of_nonneg_left _ hl0; rw [e2]; linarith
    linarith
  refine ⟨?_, hup⟩
  have hden : 0 < M + mD ^ 2 / M := by positivity
  rw [div_le_iff₀ hden]
  have : mHeavy mD M ≤ M + mD ^ 2 / M := by rw [e2]; linarith
  have := mul_le_mul_of_nonneg_left this hl0
  linarith

/-! ## 3. The row -/

/-- The measured numbers the row uses. -/
structure Measured where
  /-- The weak scale `v = 174` GeV (the vacuum value the record's runs hold, `THIRD_JOIN1_RESULTS.md`). -/
  v : ℝ
  v_pos : 0 < v
  /-- `sin beta`, positive (tan beta `49.26` from the tau, `ThirdFamily.tan_beta_from_tau`;
      `sin^2 beta = 0.9996`). -/
  sinBeta : ℝ
  sinBeta_pos : 0 < sinBeta

/-- **Neutrinos have mass.** For every coupling tensor the horizon wall's Pati-Salam leaves alone, with the
    tau's coupling at the family's `1 / sqrt 3` (`ThirdFamily.family_coupling`, holonomics ruled 2026-12-13):
    the neutrino's Dirac mass `m_D = y_nu v sin beta` equals the top's at the join and is not zero; and for
    every heavy mass `M ≥ 0` on the charge-free word the light state's mass is positive and is
    `m_D^2 / M'` with `M' ≥ M`. -/
theorem neutrinos_massive (T : ThirdFamily.Tensor) (h : ThirdFamily.PatiSalamInvariant T)
    (hy : ThirdFamily.ytau T = 1 / Real.sqrt 3) (m : Measured) (M : ℝ) (hM : 0 ≤ M) :
    let mD := ThirdFamily.ynu T * (m.v * m.sinBeta)
    mD = ThirdFamily.yt T * (m.v * m.sinBeta) ∧ mD ≠ 0 ∧ 0 < mLight mD M ∧
      mLight mD M = mD ^ 2 / mHeavy mD M ∧ M ≤ mHeavy mD M := by
  intro mD
  obtain ⟨h1, h2, h3⟩ := ThirdFamily.one_coupling T h
  have hnu : ThirdFamily.ynu T = 1 / Real.sqrt 3 := by rw [← h3, hy]
  have hD : mD ≠ 0 := by
    show ThirdFamily.ynu T * (m.v * m.sinBeta) ≠ 0
    rw [hnu]
    have : 0 < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
    have := m.v_pos; have := m.sinBeta_pos
    positivity
  obtain ⟨e1, e2⟩ := seesaw_exact mD M
  have hl := light_pos mD M hD
  have hH : 0 < mHeavy mD M := by rw [e2]; linarith
  refine ⟨?_, hD, hl, ?_, by rw [e2]; linarith⟩
  · show ThirdFamily.ynu T * _ = ThirdFamily.yt T * _
    rw [← h3, ← h2, ← h1]
  · rw [eq_div_iff hH.ne', e1]

end CIRISHolon.NeutrinoSeesaw
