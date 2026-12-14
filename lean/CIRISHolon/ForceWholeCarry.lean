/-
CIRISHolon.ForceWholeCarry: the carry of the unified coupling from the cell to the meeting scale.

`ForceWholeJoin.chain_first_order` with holonomics (ruled 2026-12-13, `FORCE_WHOLE.md`) fixes
`g^2 = 1/2` from the whole on the complete sixteen. This file asks what that gives across scales:
if the whole holds at every scale of an interval on the same complete multiplet, the coupling is
the same at every one of them, and a one-loop running on that interval has coefficient zero.

HYPOTHESES, named in every theorem that uses them.

  * `OneMultiplet p g`  The act at a scale takes every word of the sixteen with `g t^2`: one
                        coupling for the whole sixteen, the unified group unbroken there. The
                        record carries the sixteen as one home of a generation (GROUP-1: SO(10)'s
                        16, 4 of 132) and their reading (SIXTEEN-FORCED-1); that the act is one on
                        them at a given scale is the statement that the group is unbroken there.
  * `hone`              The whole at that scale: holonomics, ruled at every scale.
  * `hrun`              A one-loop running `1/alpha (mu) = 1/alpha (mu0) - b / (2 pi) log (mu / mu0)`
                        on the interval, for `b_U = 0` to be read off.

PROVED.

  * `whole_at_scale`         One multiplet and the whole at a scale: `g = 1/2`.
  * `carry_equal`            The same at two scales: the coupling is equal at both.
  * `no_run_on`              On every scale of an interval: `g = 1/2` and `4 pi / g = 8 pi` throughout.
  * `b_zero`                 With a one-loop running on the interval and two distinct scales in it,
                             the coefficient is zero.
  * `broken_underdetermined` On a split multiplet (the quark doublets at one coupling, the lepton
                             doublets at another) the whole holds at `(1/2, 1/2)` and at `(2/3, 0)`:
                             below the meeting scale the whole fixes one combination, not each force.
  * `so10_three_sixteens`    With the indices `T(16) = 2`, `C_2(SO(10)) = 8`, three sixteens alone give
                             the supersymmetric one-loop coefficient `3 T(16) - 3 C_2 = -18`, and
                             `b_U = 0` asks the rest of the content to carry index `18`.
  * `su5_finite_count`       Kapetanakis, Mondragon and Zoupanos's finite SU(5), three `(5bar + 10)`,
                             four `(5 + 5bar)`, one `24`: `sum T = 15 = 3 C_2(SU(5))`, `b = 0`.
  * `minimal_runs`           The three sixteens alone over the record's `6.70` e-folds from the cell to
                             the meeting scale move `1/alpha` by more than `19`.

NOT IN THIS FILE. The content of the unified theory above the meeting scale: the record derives the
group and the three sixteens and names none of the rest (`conformance/kernel_spike/SURVEY_GAUGE_CARRY.md`).
The indices are quoted, not derived here.

Credit: a unified theory whose gauge beta function vanishes above the unification scale, the
condition `sum_i T(R_i) = 3 C_2(G)` at one loop, and the finite SU(5) content: Kapetanakis,
Mondragon and Zoupanos, "Finite Unified Models", hep-ph/9210218; Jones and Raby, Phys. Lett. B 143,
137 (1984); Heinemeyer, Mondragon, Tracas and Zoupanos, arXiv:1904.00410. Convergent findings.
-/
import CIRISHolon.ForceWholeJoin

namespace CIRISHolon.ForceWholeCarry

open CIRISHolon

/-- **One multiplet of the act:** every word of the sixteen is taken with `g t^2`. -/
def OneMultiplet (p : ℚ → ℚ → ℚ) (g : ℚ) : Prop := ∀ q t, p q t = g * (t * t)

/-- One multiplet and the whole at a scale give `g = 1/2`. -/
theorem whole_at_scale (p : ℚ → ℚ → ℚ) (g : ℚ) (hm : OneMultiplet p g)
    (hone : Whole.sumOver p = 1) : g = 1 / 2 :=
  ForceWhole.force_whole g p hm hone

/-- **The carry between two scales.** One multiplet and the whole at both: the coupling is equal. -/
theorem carry_equal (P : ℝ → ℚ → ℚ → ℚ) (G : ℝ → ℚ) (μ₁ μ₂ : ℝ)
    (hm₁ : OneMultiplet (P μ₁) (G μ₁)) (h₁ : Whole.sumOver (P μ₁) = 1)
    (hm₂ : OneMultiplet (P μ₂) (G μ₂)) (h₂ : Whole.sumOver (P μ₂) = 1) :
    G μ₁ = G μ₂ := by
  rw [whole_at_scale _ _ hm₁ h₁, whole_at_scale _ _ hm₂ h₂]

/-- **No running on the interval.** One multiplet and the whole at every scale of `I`: the coupling
    is `1/2` and `4 pi / g = 8 pi` at every scale of `I`. -/
theorem no_run_on (I : Set ℝ) (P : ℝ → ℚ → ℚ → ℚ) (G : ℝ → ℚ)
    (hm : ∀ μ ∈ I, OneMultiplet (P μ) (G μ)) (hone : ∀ μ ∈ I, Whole.sumOver (P μ) = 1) :
    ∀ μ ∈ I, G μ = 1 / 2 ∧ 4 * Real.pi / ((G μ : ℚ) : ℝ) = 8 * Real.pi := by
  intro μ hμ
  have h := whole_at_scale _ _ (hm μ hμ) (hone μ hμ)
  refine ⟨h, ?_⟩
  rw [h]; push_cast; ring

/-- **The coefficient is zero.** If `1/alpha = 4 pi / g` runs at one loop with coefficient `b`
    between two distinct positive scales of `I`, and the whole holds on one multiplet at every scale
    of `I`, then `b = 0`. -/
theorem b_zero (I : Set ℝ) (P : ℝ → ℚ → ℚ → ℚ) (G : ℝ → ℚ)
    (hm : ∀ μ ∈ I, OneMultiplet (P μ) (G μ)) (hone : ∀ μ ∈ I, Whole.sumOver (P μ) = 1)
    (b μ₀ μ : ℝ) (h₀ : μ₀ ∈ I) (h : μ ∈ I) (hpos₀ : 0 < μ₀) (hpos : 0 < μ) (hne : μ ≠ μ₀)
    (hrun : 4 * Real.pi / ((G μ : ℚ) : ℝ)
      = 4 * Real.pi / ((G μ₀ : ℚ) : ℝ) - b / (2 * Real.pi) * Real.log (μ / μ₀)) :
    b = 0 := by
  have e₀ := (no_run_on I P G hm hone μ₀ h₀).2
  have e := (no_run_on I P G hm hone μ h).2
  rw [e, e₀] at hrun
  have hl : Real.log (μ / μ₀) ≠ 0 := by
    intro h0
    have h1 : μ / μ₀ = 1 := by
      rcases Real.log_eq_zero.mp h0 with h2 | h2 | h2
      · exact absurd h2 (div_pos hpos hpos₀).ne'
      · exact h2
      · linarith [div_pos hpos hpos₀]
    exact hne ((div_eq_one_iff_eq hpos₀.ne').mp h1)
  have hb : b / (2 * Real.pi) * Real.log (μ / μ₀) = 0 := by linarith
  rcases mul_eq_zero.mp hb with h3 | h3
  · have hp : (2 * Real.pi) ≠ 0 := by positivity
    rcases div_eq_zero_iff.mp h3 with h4 | h4
    · exact h4
    · exact absurd h4 hp
  · exact absurd h3 hl

/-- **Below the meeting scale the whole fixes one combination.** The quark doublets (six words of
    `t^2 = 1/4`) at one coupling and the lepton doublets (two words) at another: the whole
    `6 gq / 4 + 2 gl / 4 = 1` holds at `(1/2, 1/2)` and at `(2/3, 0)`. -/
theorem broken_underdetermined :
    (6 * ((1 : ℚ) / 2) / 4 + 2 * ((1 : ℚ) / 2) / 4 = 1) ∧
    (6 * ((2 : ℚ) / 3) / 4 + 2 * (0 : ℚ) / 4 = 1) ∧ ((1 : ℚ) / 2, (1 : ℚ) / 2) ≠ (2 / 3, 0) := by
  refine ⟨by norm_num, by norm_num, ?_⟩
  intro h
  have := congrArg Prod.fst h
  norm_num at this

/-- **SO(10) with three sixteens.** With `T(16) = 2` and `C_2(SO(10)) = 8`, the supersymmetric one-loop
    coefficient of three sixteens alone is `-18`; `b_U = 0` asks the rest of the content for index `18`. -/
theorem so10_three_sixteens (T16 C2 : ℚ) (hT : T16 = 2) (hC : C2 = 8) :
    3 * T16 - 3 * C2 = -18 ∧ ∀ H : ℚ, 3 * T16 + H - 3 * C2 = 0 ↔ H = 18 := by
  subst hT; subst hC
  refine ⟨by norm_num, fun H => ⟨fun h => by linarith, fun h => by rw [h]; norm_num⟩⟩

/-- **The finite SU(5) count.** Three `(5bar + 10)`, four `(5 + 5bar)` and one `24`, with
    `T(5) = 1/2`, `T(10) = 3/2`, `T(24) = 5`, `C_2(SU(5)) = 5`: the index sum is `3 C_2`, `b = 0`. -/
theorem su5_finite_count :
    3 * ((1 : ℚ) / 2 + 3 / 2) + 4 * ((1 : ℚ) / 2 + 1 / 2) + 5 = 3 * 5 := by norm_num

/-- **The three sixteens alone run.** Over `L > 6.70` e-folds, `b = -18` moves `1/alpha` by
    `18 L / (2 pi) > 19`. -/
theorem minimal_runs (L : ℝ) (hL : 6.70 < L) : 19 < 18 / (2 * Real.pi) * L := by
  have hp := Real.pi_lt_d2
  have hp0 := Real.pi_pos
  rw [div_mul_eq_mul_div, lt_div_iff₀ (by positivity)]
  nlinarith

end CIRISHolon.ForceWholeCarry
