import Mathlib

/-!
# The partners' soft terms where nothing runs (campaigns 88 and 136)

`GaugeCarryPaid.carry_paid` (branch `unify/gauge-carry-paid`): from the cell down to the meeting scale
`M* = 1.3529e16` GeV the sixteen are one multiplet and the unified coupling does not run, `b = 0`.
Holonomics at every scale (ruled 2026-12-13, `FORCE_WHOLE.md`) holds every coupling of the multiplet
at its whole on that interval (read onto the family's coupling and the partners' soft terms by the research lead's
ruling of 2026-12-14, verbatim: "Dont hold, rule and proceed, split spectrum is owed"), so the Yukawa does not run either: each leg's one-loop anomalous
dimension is zero, `S_p / 2 = 2 g^2 C_p`, with `S_p` the Yukawa sum on leg `p` and `C_p` its Casimir.

This file is the one-loop algebra of the soft terms on one trilinear vertex with three legs (the
unified `16 16 10` of `y_t = y_b = y_tau`), in the convention of Martin's primer (hep-ph/9709356,
sec. 6.5), whose MSSM equations it reduces to (`SPECTRUM1_STAKE.md`, E2):

* `beta_gaugino`: `16 pi^2 dM/dt = 2 b g^2 M`.
* `beta_trilinear`: `16 pi^2 dA/dt = (sum_p S_p) A + 4 (sum_p g^2 C_p) M`.
* `beta_scalar p`: `16 pi^2 dm_p^2/dt = S_p (sigma + A^2) - 8 g^2 C_p M^2`, `sigma = m_1^2 + m_2^2 + m_3^2`.

Theorems:
* `gaugino_holds`       With `b = 0` the gaugino mass does not run.
* `finite_trilinear`    With every leg's anomalous dimension zero and `sum C != 0`, the trilinear does not
                        run exactly when `A = -M`.
* `sum_rule`            With `A = -M`, leg `p`'s scalar mass does not run exactly when `sigma = M^2`.
* `finite_boundary`     The boundary `A = -M`, `sigma = M^2` holds every soft term on the interval.
* `split_free`          The sum rule fixes `sigma` only: every split `m_16^2 = s M^2`, `m_10^2 = (1 - 2 s) M^2`
                        of the `16 16 10` vertex meets it.
* `mixing_short`        The stop mixing the run gives, `x <= 1.0732` on every split, lies under the maximal
                        `sqrt 6` by more than `1.37`.

Credit: the soft terms of a finite theory, `A = -M` and the sum rule, are Jack and Jones (1994),
Kazakov, Kalmykov, Kondrashuk and Gladyshev (1996), and Kobayashi, Kubo, Mondragon and Zoupanos (1998):
a convergent finding (`conformance/unify/PARTNER_SCALE_NOTE.md`).
-/

namespace CIRISHolon.PartnerScale

open Finset

/-- One-loop gaugino running, `16 pi^2 dM/dt`. -/
def betaGaugino (b g2 M : ℝ) : ℝ := 2 * b * g2 * M

/-- One-loop trilinear running on one vertex, Yukawa factored out (Martin's convention). -/
def betaTrilinear (S c : Fin 3 → ℝ) (A M : ℝ) : ℝ := (∑ p, S p) * A + 4 * (∑ p, c p) * M

/-- One-loop running of leg `p`'s scalar mass squared; `sigma` is the sum of the three. -/
def betaScalar (S c : Fin 3 → ℝ) (p : Fin 3) (sigma A M : ℝ) : ℝ :=
  S p * (sigma + A ^ 2) - 8 * c p * M ^ 2

/-- Every leg's one-loop anomalous dimension zero: `S_p / 2 - 2 g^2 C_p = 0`. -/
def NoRun (S c : Fin 3 → ℝ) : Prop := ∀ p, S p = 4 * c p

/-- **With `b = 0` the gaugino mass does not run.** -/
theorem gaugino_holds (g2 M : ℝ) : betaGaugino 0 g2 M = 0 := by
  simp [betaGaugino]

/-- **The trilinear does not run exactly when `A = -M`.** -/
theorem finite_trilinear (S c : Fin 3 → ℝ) (h : NoRun S c) (hc : (∑ p, c p) ≠ 0) (A M : ℝ) :
    betaTrilinear S c A M = 0 ↔ A = -M := by
  have hS : (∑ p, S p) = 4 * ∑ p, c p := by
    rw [Finset.mul_sum]; exact Finset.sum_congr rfl (fun p _ => h p)
  unfold betaTrilinear
  rw [hS]
  constructor
  · intro h0
    have : 4 * (∑ p, c p) * (A + M) = 0 := by linarith
    rcases mul_eq_zero.mp this with h1 | h1
    · exact absurd (by linarith : (∑ p, c p) = 0) hc
    · linarith
  · intro hA; rw [hA]; ring

/-- **With `A = -M`, the scalar mass of leg `p` does not run exactly when `sigma = M^2`.** -/
theorem sum_rule (S c : Fin 3 → ℝ) (h : NoRun S c) (p : Fin 3) (hp : c p ≠ 0) (sigma M : ℝ) :
    betaScalar S c p sigma (-M) M = 0 ↔ sigma = M ^ 2 := by
  unfold betaScalar
  rw [h p]
  constructor
  · intro h0
    have : 4 * c p * (sigma - M ^ 2) = 0 := by nlinarith
    rcases mul_eq_zero.mp this with h1 | h1
    · exact absurd (by linarith : c p = 0) hp
    · linarith
  · intro hs; rw [hs]; ring

/-- **The finite boundary holds every soft term.** -/
theorem finite_boundary (S c : Fin 3 → ℝ) (h : NoRun S c) (g2 M : ℝ) :
    betaGaugino 0 g2 M = 0 ∧ betaTrilinear S c (-M) M = 0 ∧
      ∀ p, betaScalar S c p (M ^ 2) (-M) M = 0 := by
  refine ⟨gaugino_holds g2 M, ?_, ?_⟩
  · have hS : (∑ p, S p) = 4 * ∑ p, c p := by
      rw [Finset.mul_sum]; exact Finset.sum_congr rfl (fun p _ => h p)
    unfold betaTrilinear; rw [hS]; ring
  · intro p; unfold betaScalar; rw [h p]; ring

/-- **The sum rule fixes the sum only: every split of the `16 16 10` vertex meets it.** -/
theorem split_free (s M : ℝ) : s * M ^ 2 + s * M ^ 2 + (1 - 2 * s) * M ^ 2 = M ^ 2 := by
  ring

/-- **The stop mixing the run gives lies far under the maximal.** `partner_scale.mjs` reads
`x = 1.0059` to `1.0732` over the splits `s` in `[0, 1/2]`; `sqrt 6 > 2.449`. -/
theorem mixing_short (x : ℝ) (hx : x ≤ 1.0732) : x + 1.37 < Real.sqrt 6 := by
  have h6 : (2.449 : ℝ) < Real.sqrt 6 := by
    rw [show (2.449 : ℝ) = Real.sqrt (2.449 ^ 2) from (Real.sqrt_sq (by norm_num)).symm]
    exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
  linarith

end CIRISHolon.PartnerScale
