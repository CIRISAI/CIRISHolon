/-
CIRISHolon.ForceWholeJoin: the join from the link, and what fixes the act's angle.

`ForceWholeHand.join_map` took as a hypothesis that the force's act on a word is the hand's chance
on one hop. The record says how a field acts on the walk: the link, `LinkRead.dress`, a phase
`g x / g y` on every hop from a function `g` on the sites, entering every hop of the walk and of
the read (`LinkRead.turnOp_dress`, HAND-5 section 2, "The fields"). This file derives what the
link does on a mode, what the join is under it, and tests the two candidates for the act's angle.

PROVED.

  Part 1. The link on a mode.
  * `dressed_mode`          If the hop multiplies `v` by `lam`, the dressed hop multiplies the
                            dressed state `diag g v` by the same `lam`.
  * `dressed_turn_mode`     The read's turn built of dressed hops multiplies `diag g v` by the
                            undressed number `1 - (lam^m + lam^-m)/2`.
  * `plane_link_shifts`     With the site phase `g x = e^{i c x}`, the dressed state of the
                            plane wave at mode `k` is the plane wave at `k + c`.
  * `dressed_at_shifted`    So on the plane wave at mode `k'` the dressed hop is the undressed
                            hop at mode `k' - c`: minimal coupling, the mode shifted by the link.
                            With `c = t A` for a word of charge `t`, the shift is charge times
                            field.
  * `join_derived`          On colour's axis, a word at the origin mode under the link: the read
                            after the dressed hop `(a, w)` takes it with the hop's leak at mode
                            `t A`, and that is `ForceWhole`'s chance at the angle `theta = w A`:
                            the join of `ForceWholeHand` at `lambda = 1`, derived.
  * `join_coupling`         On colour's axis the first-order coupling is `(w A)^2 / 6`.
  * `link_is_pure_gauge`    The link keeps the determinant of `z - W R` for every `z`
                            (`LinkRead.spectrum_kept`): the dressed walk's spectrum is the
                            undressed walk's.

  Part 2. What fixes the angle.
  * `capacity_bound`        If each word taken writes `log 16` into one step, and what one act
                            writes is at most the step's `log 16`, the expected count is at most one.
  * `capacity_fill`         If the act writes the step whole, the expected count is one: `hone`.
  * `quarter_refused`       The one-bit read's quarter turn as the act's angle, `theta = pi / 4`:
                            `theta^2 < 3`, and the exact count `(16/3) sin^2 (pi/16) < 1`.
  * `one_bit_act_refused`   The act writing one bit on a word of charge `1/2` (`theta t / 2 = pi/4`,
                            `theta = pi`): `theta^2 > 3`, and the exact count is `8/3`.
  * `chain_first_order`     The chain: the link's angle `theta = w A`, the act filling the step
                            (`hfill`), first order: `g^2 = 1/2`, `1/alpha_U = 4 pi / g^2 = 8 pi`,
                            `(w A)^2 = 3`.
  * `chain_exact`           The same with the exact chances: `sin^2 (w A / 4) = 3/16`.

THE ANSWERS.
1. The record's link is a phase from a site function. On a mode it shifts the mode by the link's
   phase per cell (`dressed_at_shifted`), so the join follows with `theta = w A`
   (`join_derived`). The link is pure gauge (`link_is_pure_gauge`): the shifted mode is the same
   word relabelled, and the field's size `A` is what the record does not fix. A link that is not a
   site function, carrying a field that the spectrum feels, is not defined on the record.
2. The step's capacity gives the expected count at most one (`capacity_bound`). Equality is the
   premise `hfill`, that the act writes the step whole, the same kind of statement as the read
   writing its record whole into one cell (`ReadWidth.one_bit_iff`, used there as a premise), and
   the record proves neither. The read's quarter turn does not fix the act's angle, in either
   reading (`quarter_refused`, `one_bit_act_refused`).

The scale: the step's capacity is stated at the cell (`ClosedGroup.cell_of_sixteen`,
`4 sqrt (log 2) / 3 = 1.110` Planck lengths); the meeting scale `M* = 1.3529e16` GeV is where
HALF-1 reads `8 pi`. What carries one to the other is the running through the unified theory's
states above the meeting scale (campaign 136).
-/
import CIRISHolon.ForceWholeHand
import CIRISHolon.LinkRead
import CIRISHolon.ReadWidth

namespace CIRISHolon.ForceWholeJoin

open CIRISHolon Matrix

variable {n : Type*} [Fintype n] [DecidableEq n]

/-! ## Part 1. The link on a mode. -/

/-- **The dressed hop on the dressed state.** If the hop multiplies `v` by `lam`, the dressed hop
    multiplies `diag g v` by the same `lam`. -/
theorem dressed_mode (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (T : Matrix n n ℂ) (v : n → ℂ) (lam : ℂ)
    (hT : T *ᵥ v = lam • v) :
    LinkRead.dress g T *ᵥ (diagonal g *ᵥ v) = lam • (diagonal g *ᵥ v) := by
  have h1 : (diagonal fun i => (g i)⁻¹) *ᵥ (diagonal g *ᵥ v) = v := by
    rw [Matrix.mulVec_mulVec, LinkRead.inv_cancel g hg, Matrix.one_mulVec]
  unfold LinkRead.dress
  rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, h1, hT, Matrix.mulVec_smul]

/-- **The read's turn on the dressed state** is the undressed number. -/
theorem dressed_turn_mode (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (T Tinv : Matrix n n ℂ) (v : n → ℂ)
    (lam : ℂ) (hT : T *ᵥ v = lam • v) (hTi : Tinv *ᵥ v = lam⁻¹ • v) (m : ℕ) :
    LinkRead.turnOp (LinkRead.dress g T) (LinkRead.dress g Tinv) m *ᵥ (diagonal g *ᵥ v)
      = (1 - (lam ^ m + lam⁻¹ ^ m) / 2) • (diagonal g *ᵥ v) :=
  LinkRead.turnOp_on_mode _ _ _ lam (dressed_mode g hg T v lam hT)
    (dressed_mode g hg Tinv v lam⁻¹ hTi) m

/-- The plane wave at mode `k` on sites with positions `pos`. -/
noncomputable def plane (pos : n → ℝ) (k : ℝ) : n → ℂ := fun x => Complex.exp (k * pos x * Complex.I)

/-- **A plane site phase shifts the mode.** With `g x = e^{i c x}`, `diag g` carries the plane wave
    at `k` to the plane wave at `k + c`. -/
theorem plane_link_shifts (pos : n → ℝ) (c k : ℝ) :
    diagonal (plane pos c) *ᵥ plane pos k = plane pos (k + c) := by
  funext x
  rw [Matrix.mulVec_diagonal]
  simp only [plane]
  rw [← Complex.exp_add]
  congr 1
  push_cast
  ring

/-- **The dressed hop at a mode is the undressed hop at the shifted mode.** If the hop multiplies
    the plane wave at `k' - c` by `e^{i (k' - c)}`, the hop dressed with the site phase of `c`
    multiplies the plane wave at `k'` by the same number. -/
theorem dressed_at_shifted (pos : n → ℝ) (c k' : ℝ) (T : Matrix n n ℂ)
    (hT : T *ᵥ plane pos (k' - c) = Complex.exp ((k' - c) * Complex.I) • plane pos (k' - c)) :
    LinkRead.dress (plane pos c) T *ᵥ plane pos k'
      = Complex.exp ((k' - c) * Complex.I) • plane pos k' := by
  have hg : ∀ i, plane pos c i ≠ 0 := fun i => Complex.exp_ne_zero _
  have h := dressed_mode (plane pos c) hg T (plane pos (k' - c)) _ hT
  rw [plane_link_shifts, show k' - c + c = k' by ring] at h
  exact h

/-- **The join, derived.** A word of charge `t` at the origin mode, under the link `c = t A` on
    axis `a`: the read after the dressed hop `(a, w)` sees the hop's turn at mode `0 - t A`. On
    colour's axis the chance is the hop's leak at mode `t A` and `ForceWhole`'s chance at the angle
    `theta = w A`. -/
theorem join_derived (a : Fin 3) (w : ℕ) (t A : ℝ) :
    ClosedGroup.lossChance ClosedGroup.colour a ((w : ℝ) * (0 - t * A))
        = ReadLeak.leak (fun _ => t * A) (a, w) ∧
      ClosedGroup.lossChance ClosedGroup.colour a ((w : ℝ) * (0 - t * A))
        = ClosedGroup.lossChance ClosedGroup.colour a (((w : ℝ) * A) * t) := by
  have e1 : (w : ℝ) * (0 - t * A) = ((w : ℝ) * A) * -t := by ring
  constructor
  · rw [e1, ForceWhole.chance_even]
    have := ClosedGroup.colour_loss_is_leak (fun _ => t * A) (a, w)
    simp only at this
    rw [show ((w : ℝ) * A) * t = (w : ℝ) * (t * A) by ring]
    exact this
  · rw [e1, ForceWhole.chance_even]

/-- On colour's axis the first-order coupling at the link's angle is `(w A)^2 / 6`. -/
theorem join_coupling (a : Fin 3) (w A : ℝ) :
    ForceWhole.coupling ClosedGroup.colour a (w * A) = (w * A) ^ 2 / 6 :=
  ForceWhole.colour_coupling a (w * A)

/-- **The link is pure gauge** (`LinkRead.spectrum_kept`): the dressed walk has the undressed
    walk's spectrum for every site phase. -/
theorem link_is_pure_gauge (g : n → ℂ) (hg : ∀ i, g i ≠ 0) (W R : Matrix n n ℂ) (z : ℂ) :
    (z • (1 : Matrix n n ℂ) - LinkRead.dress g W * LinkRead.dress g R).det
      = (z • (1 : Matrix n n ℂ) - W * R).det :=
  LinkRead.spectrum_kept g hg W R z

/-! ## Part 2. What fixes the act's angle. -/

theorem log16_pos : 0 < Real.log 16 := Real.log_pos (by norm_num)

/-- **The step's capacity bounds the count.** If each word taken writes `log 16` and one act
    writes at most the step's `log 16`, the act's expected count `N` is at most one. -/
theorem capacity_bound (N : ℝ) (hcap : N * Real.log 16 ≤ Real.log 16) : N ≤ 1 := by
  have := log16_pos
  nlinarith

/-- **Filling the step is `hone`.** If the act writes the step whole, the expected count is one. -/
theorem capacity_fill (N : ℝ) (hfill : N * Real.log 16 = Real.log 16) : N = 1 := by
  have := log16_pos
  have h : (N - 1) * Real.log 16 = 0 := by linarith
  rcases mul_eq_zero.mp h with h | h
  · linarith
  · linarith

/-- **The read's quarter turn as the act's angle is refused.** At `theta = pi / 4`, `theta^2 < 3`,
    and the exact count over the sixteen, `(16/3) sin^2 (theta / 4)`, is below one. -/
theorem quarter_refused :
    (Real.pi / 4) ^ 2 < 3 ∧ 16 / 3 * Real.sin (Real.pi / 4 / 4) ^ 2 < 1 := by
  have hp := Real.pi_lt_d2
  have hp0 := Real.pi_pos
  constructor
  · nlinarith
  · have hs := Real.sin_sq_le_sq (x := Real.pi / 4 / 4)
    nlinarith

/-- **The one-bit act on a word is refused.** A word of charge `1/2` written whole,
    `theta (1/2) / 2 = pi / 4`, has `theta = pi`: `theta^2 > 3`, and the exact count is `8/3`. -/
theorem one_bit_act_refused :
    3 < Real.pi ^ 2 ∧ 16 / 3 * Real.sin (Real.pi / 4) ^ 2 = 8 / 3 := by
  have hp := Real.pi_gt_three
  constructor
  · nlinarith
  · rw [Real.sin_pi_div_four, div_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)]
    norm_num

/-- **The chain, first order.** The act's angle is the link's, `theta = w A` (`join_derived`); on
    the sixteen at first order the act's expected count is `8 (g2 / 4)`, with `g2` the coupling at
    that angle; if the act writes the step whole (`hfill`), then `g2 = 1/2`,
    `1/alpha_U = 4 pi / g2 = 8 pi` and `(w A)^2 = 3`. -/
theorem chain_first_order (a : Fin 3) (w A : ℝ)
    (hfill : (8 * (ForceWhole.coupling ClosedGroup.colour a (w * A) / 4)) * Real.log 16
      = Real.log 16) :
    ForceWhole.coupling ClosedGroup.colour a (w * A) = 1 / 2 ∧
      4 * Real.pi / ForceWhole.coupling ClosedGroup.colour a (w * A) = 8 * Real.pi ∧
      (w * A) ^ 2 = 3 := by
  have hN := capacity_fill _ hfill
  have hg : ForceWhole.coupling ClosedGroup.colour a (w * A) = 1 / 2 := by linarith
  refine ⟨hg, by rw [hg]; ring, ?_⟩
  rw [ForceWhole.colour_coupling] at hg
  linarith

/-- **The chain, exact.** With the exact chances on the eight words of charge `1/2` at the link's
    angle, the act writing the step whole gives `sin^2 (w A / 4) = 3/16`. -/
theorem chain_exact (a : Fin 3) (w A : ℝ)
    (hfill : (8 * ClosedGroup.lossChance ClosedGroup.colour a ((w * A) * (1 / 2))) * Real.log 16
      = Real.log 16) :
    Real.sin (w * A / 4) ^ 2 = 3 / 16 := by
  have hN := capacity_fill _ hfill
  rw [ForceWhole.chance_exact, ClosedGroup.colour_sq,
    show w * A * (1 / 2) / 2 = w * A / 4 by ring] at hN
  linarith

end CIRISHolon.ForceWholeJoin
