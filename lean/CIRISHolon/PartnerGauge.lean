/-
CIRISHolon.PartnerGauge: the selectrons' gauging on the four-band carrier (PARTNER-SPEED-1, item 4).

(The spatial links only: a static scalar potential cannot enter through `K[A]`, see `PARTNER_SPEED1_DERIVATIONS.md`
item 4; it enters as time links in LORENTZ2 T1''s pencil.) The selectron doublet's frame in a static field `A` is `K[A] = (1/2)(tr_spin W[A] + tr_spin W[A]†)`, `W[A]` the word's
gauged carrier (HAND-5's `W = E D E` with its link vertices), an operator on momentum and the mirror index. Its vacuum
energy is `E_S[A] = Σ_k tr_mirror arccos(K[A]/2)` (per frame), the word's `E_F[A] = -Σ` of its filled phases.

PROVED:

  * `vacuum_cancels`   At `A = 0`, `K = 2 cos Φ · 1` on the two selectrons (`PartnerTrace.partner_frame`), so each
                       selectron's phase is `arccos(cos Φ) = Φ` for `Φ ∈ [0, π]`, and the two selectrons' energy `2 Φ`
                       cancels the word's filled pair `-2 Φ` mode by mode: the normalisation of `E_S` is fixed by the
                       free multiplet's band-by-band cancellation (LORENTZ2 section 1), not chosen.
  * `spinTrace_phase`  A gauge transformation acts on the carrier by spin-independent phases; the spin trace carries them
                       through: `tr_spin((c • 1) M (c' • 1)) = c c' tr_spin M`. So `K[A]` transforms as the word does
                       (the Ward identity of the selectrons follows from the word's), and a uniform `A` (a shift of `k`)
                       moves `E_S` by the integral of a periodic function's shift: light stays massless with the seagull
                       in, as for the word.

The seagull is `K`'s second-order term, `(1/2)(tr_spin W_2 + h.c.)`, with `W_2` HAND-5's `V2`; the second-order energy is
`Σ_k f'(κ_k) tr K_2(k) + Σ_{k, ±} f'[κ_k, κ_{k±q}] tr(K_1 K_1†)`, `f(x) = arccos(x/2)`, `f'[a, b] = (f'(a) - f'(b))/(a - b)`
(the second-order trace formula of Daleckii and Krein), with `K_1(k±q ← k) = (1/2)(tr_spin OUT_± + (tr_spin BACK_±)†)`.
-/
import CIRISHolon.PartnerTrace
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse

namespace CIRISHolon.PartnerGauge

open Complex Matrix CIRISHolon.MirrorCarrier CIRISHolon.PartnerTrace

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- **The free multiplet's vacuum cancels mode by mode.** -/
theorem vacuum_cancels (Φ : ℝ) (h0 : 0 ≤ Φ) (hπ : Φ ≤ Real.pi) :
    2 * Real.arccos ((2 * Real.cos Φ) / 2) + (-(2 * Φ)) = 0 := by
  rw [show (2 * Real.cos Φ) / 2 = Real.cos Φ by ring, Real.arccos_cos h0 hπ]
  ring

/-- **Spin-independent phases pass through the spin trace.** -/
theorem spinTrace_phase (M : Matrix (n ⊕ n) (n ⊕ n) ℂ) (c c' : ℂ) :
    spinTrace (((c • (1 : Matrix (n ⊕ n) (n ⊕ n) ℂ)) * M) * (c' • (1 : Matrix (n ⊕ n) (n ⊕ n) ℂ))) =
      (c * c') • spinTrace M := by
  simp only [Matrix.smul_mul, Matrix.one_mul, Matrix.mul_smul, Matrix.mul_one, smul_smul]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [spinTrace, Matrix.toBlocks₁₁, Matrix.toBlocks₁₂, Matrix.toBlocks₂₁, Matrix.toBlocks₂₂, Matrix.trace,
      Finset.mul_sum, mul_comm, mul_left_comm, mul_assoc]

end CIRISHolon.PartnerGauge
