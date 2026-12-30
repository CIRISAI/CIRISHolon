/-
# The twist's period, for what is read on a torus

`LinkField.twist_period` says the walks of the torus of side `L` in the uniform link angles `θ` and `θ + θ₀` are carried
into each other by the ramp of `θ₀`, for every `θ₀` whose `L`-fold turns no value. `LinkField.twist_average_zero` says a
second difference of anything with a period in the twist sums to zero over that period, and takes the period as its
hypothesis. This file joins the two: it makes the torus's fields a type, the walk of the torus a map of it, the ramp's
dress a bijection of it, and proves the period for every read of the walk that the dress, as a conjugation, leaves
unchanged.

THE HYPOTHESIS IS ON THE ACTION. A period `θ₀` is an angle with `c.act (L • θ₀ a) v = v` for every value `v`. It is
not `L • θ₀ a = 0` in the group of angles: the real angles of `LinkField.phaseCharge` and the whole numbers of
quarter turns of `LinkLedger.quarterCharge` have no torsion, so that condition leaves `θ₀ = 0` alone and a walk
compared with itself. Both charges have periods away from zero: `2π/L` for the phase (`phase_twist_turns_nothing`,
`LinkField.phase_period_ne_zero`), and the quarter turns `k` with `4 ∣ L k` (`LinkKernel.quarter_turns_nothing`,
`LinkKernel.quarter_turns_nothing_only`).

## PROVED

* `torusRun`, `torusDress`: the walk of the torus in a uniform link angle, and the dress by the ramp of an angle
  whose `L`-fold turns no value, a bijection of the torus's fields.
* `torusRun_twist`, `torusRun_conj`: the walk in `θ + θ₀` is the walk in `θ` conjugated by the dress.
* `twist_read_period`: a read of the torus's walk that the dress's conjugation leaves unchanged (`DressBlind`) takes
  the same value at `θ + θ₀` as at `θ`.
* `twist_sum_zero`: for such a read, with `N` steps of `δ` making one period, the second difference in the twist
  summed over the `N` twists is zero.
* `conj_iterate_id`, `dressBlind_returns`, `torus_return_period`: one read that is blind to the dress, with no
  linear structure asked: whether the walk of the torus is back at its start after `p` passes. It has the twist's
  period.
* `returnsAt`, `dressBlind_returnsAt`, `returns_twist_sum_zero`: the same read as a number, `1` or `0`, and
  `twist_sum_zero` at it. It is the witness that `DressBlind` has an instance. It moves with the twist on the walk
  of one hop of the side at side 6 (`LinkKernel.twist_one_differs_side_six`); that it moves on the walk's own
  frame at a given side is not stated.
* `phase_twist_turns_nothing`, `phase_twist_period`, `phase_twist_periodic`: THE PHASE HAS THE PERIOD `2π/L`. On a
  complex space, with the angle `t` along one axis, every read blind to the dress of `2π/L` has the period `2π/L` in
  `t`. That angle is not zero (`LinkField.phase_period_ne_zero`), and on a side of two or more it turns every value
  that is not zero (`LinkField.phase_period_turns`): the two walks compared are in different links. No shorter
  period is excluded here.
* `level`, `levels`, `twist_levels`, `twistLevelEquiv`, `dressBlind_levels`, `levels_twist_period`: THE WALK'S
  LEVELS. Where the charge's action is complex-linear, the dress carries the fields the walk in `θ` multiplies by
  `μ`, one to one, onto the fields the walk in `θ + θ₀` multiplies by `μ`. So the set of levels is a read blind to
  the dress, as is every read of that set (`dressBlind_ofLevels`), and the walks a period apart have the same
  levels, each level's fields in bijection with the same level's fields a period away (`twistLevelEquiv`).
* `curvature_average_zero`, `phase_curvature_average_zero`, `curvature_average_cos`: THE TWIST AVERAGE OF THE
  CURVATURE, AS A SECOND DERIVATIVE. The second derivative of a function of period `T`, with its derivative
  differentiable and the second derivative continuous, integrates to zero over `0 .. T`; so the second derivative
  in the twist of a read blind to the dress, under the same conditions, integrates to zero over one period of the
  twist. This is the statement in the
  form the amendment defines `K_xx(0,0)`, a second derivative in the twist; `twist_sum_zero` is the same for finite
  second differences. `curvature_average_cos` is the theorem at a function with curvature: the cosine of `L` times
  the twist has the period `2π/L` and the second derivative `-L²` at twist zero, and its curvature integrates to
  zero over the period. `returnsAt`, the number-valued read this file names, takes the values `0` and `1` alone. Every
  read of the set of levels is blind to the dress for a charge whose action is complex-linear (`dressBlind_ofLevels`),
  and one of them has a curvature that is not zero: the infimum of the real parts of the walk's levels, which on one
  hop of the side is the cosine of `L` times the twist (`LinkKernel.levelRead_blind`,
  `LinkKernel.twist_curvature_at_levelRead`).

## WHAT THIS DOES NOT GIVE

* A sum over the levels. `twist_levels` carries every level with its fields; the torus's fields are given no module
  structure here and no sum is formed. `LinkSea` forms the sum that a trace and the energy of a filled sea are, each
  level as often as it is a root of the characteristic polynomial, and proves it blind to the dress for a charge whose
  action passes complex numbers, on values of finite dimension (`LinkSea.levelSum`, `LinkSea.dressBlind_levelSum`).
* That a read's derivative in the twist is differentiable with a continuous derivative:
  `phase_curvature_average_zero` takes the two as its hypotheses. There is a filled sea without such a derivative: in
  `LinkSea`, the sea of two hops with a rotation by `m` after the first and by `-m` after the second, `sin m` not zero
  and `cos m` above zero. Its quasienergies meet at `0`, the level `1`, at twist zero, its energy has a corner there
  (`LinkSea.meeting_corner`), and the second derivative, taken at each twist that has one, integrates over the period
  to a number that is not zero (`LinkSea.meeting_sea_curvature`).
* An instrument's own response. `LinkSea` states the energy whose second derivative RCA-GAUGE-CONE-1 reads, on that
  run's beat (`LinkSea.rcaSea`); the run of the gate is `GANTT.md`'s B11.
* Anything at one twist. At one twist the second difference, and the second derivative, is the twist's curvature, and
  no identity sets it to zero.

## RELATIONAL

The thing is the set: the torus's fields, the uniform link and the ramp's dress together. No reader enters. The
joint held is the walk at two twists a period apart, as one conjugacy; no one-twist read stands in for it.

## CREDIT

The twist of the boundary, the uniform angle moved into it by a transformation, and its period: Byers and Yang
(1961); Kohn (1964). The phase on a hop: Peierls (1933). The static response as the curvature of the energy in the
twist: Kohn (1964); `conformance/unify/RCA_GAUGE_CONE1_AMENDMENT1.md`, A4, takes it for `K_xx(0, 0)` of
RCA-GAUGE-CONE-1. That the hypothesis has to be on the action was found by this repository's Study review of the
brief for charge on the links, 2026-12-29. What was read of each source, and which has a row of `PRIOR_ART.md`, is
in `conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/
import CIRISHolon.LinkField
import Mathlib.MeasureTheory.Integral.IntervalIntegral.FundThmCalculus

namespace CIRISHolon.LinkTwist

open CIRISHolon.StraightLine CIRISHolon.LinkField

section Twist

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-! ### The torus's fields, its walk and the ramp's dress -/

/-- The fields of the torus of side `L`: the fields of the grid with period `L` along every axis. -/
def Torus (L : ℤ) (V : Type) : Type := {ψ : Site → V // OnTorus L ψ}

/-- The walk of the torus in the uniform link angle `θ`. -/
def torusRun (S : Spin V) (c : Charge S G) (L : ℤ) (θ : Axis → G) (l : List SubStep) (ψ : Torus L V) :
    Torus L V :=
  ⟨linkRun S c (uniform θ) l ψ.1, onTorus_linkRun S c θ L l ψ.1 ψ.2⟩

/-- The dress of the torus's fields by the ramp of `θ₀`, at an angle whose `L`-fold turns no value: a bijection. -/
def torusDress {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) :
    Equiv.Perm (Torus L V) where
  toFun ψ := ⟨gaugeField c (ramp θ₀) ψ.1, (twist_period S c L θ₀ θ₀ hθ₀ []).1 ψ.1 ψ.2⟩
  invFun ψ := ⟨gaugeField c (fun x => -(ramp θ₀ x)) ψ.1, (twist_period S c L θ₀ θ₀ hθ₀ []).2.1 ψ.1 ψ.2⟩
  left_inv ψ := Subtype.ext (gaugeField_neg c (ramp θ₀) ψ.1)
  right_inv ψ := Subtype.ext (gaugeField_neg' c (ramp θ₀) ψ.1)

/-- **The walk of the torus in `θ + θ₀` is the walk in `θ`, dressed.** -/
theorem torusRun_twist (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) (ψ : Torus L V) :
    torusRun S c L (fun a => θ a + θ₀ a) l (torusDress c L θ₀ hθ₀ ψ)
      = torusDress c L θ₀ hθ₀ (torusRun S c L θ l ψ) :=
  Subtype.ext (uniform_shift S c θ θ₀ l ψ.1)

/-- **The two walks are conjugate**, as maps of the torus's fields. -/
theorem torusRun_conj (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) :
    torusRun S c L (fun a => θ a + θ₀ a) l
      = fun ψ => torusDress c L θ₀ hθ₀ (torusRun S c L θ l ((torusDress c L θ₀ hθ₀).symm ψ)) := by
  funext ψ
  have h := torusRun_twist S c L θ θ₀ hθ₀ l ((torusDress c L θ₀ hθ₀).symm ψ)
  rw [Equiv.apply_symm_apply] at h
  exact h

/-! ### A read that is blind to the dress has the twist's period -/

/-- A read of a map of the torus's fields that the dress, as a conjugation, leaves unchanged. -/
def DressBlind {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v)
    {M : Type} (Φ : (Torus L V → Torus L V) → M) : Prop :=
  ∀ T : Torus L V → Torus L V,
    Φ (fun ψ => torusDress c L θ₀ hθ₀ (T ((torusDress c L θ₀ hθ₀).symm ψ))) = Φ T

/-- **The period.** A read blind to the dress takes the same value on the walk in `θ + θ₀` as on the walk in `θ`. -/
theorem twist_read_period (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) {M : Type} (Φ : (Torus L V → Torus L V) → M)
    (hΦ : DressBlind c L θ₀ hθ₀ Φ) :
    Φ (torusRun S c L (fun a => θ a + θ₀ a) l) = Φ (torusRun S c L θ l) := by
  rw [torusRun_conj S c L θ θ₀ hθ₀ l]
  exact hΦ _

/- PLANTED FALSE (must fail): the period claimed for every read, blind to the dress or not.
theorem twist_read_period_planted (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) {M : Type} (Φ : (Torus L V → Torus L V) → M) :
    Φ (torusRun S c L (fun a => θ a + θ₀ a) l) = Φ (torusRun S c L θ l) := by
  rw [torusRun_conj S c L θ θ₀ hθ₀ l]
  rfl
-/

/-- **The twist average, on the torus.** With `N` steps of `δ` making one period (`L (N δ)` turns no value), the
    second difference in the twist of a read blind to that period's dress, summed over the `N` twists, is zero. -/
theorem twist_sum_zero {M : Type} [AddCommGroup M] (S : Spin V) (c : Charge S G) (L : ℤ) (θ δ : Axis → G) (N : ℕ)
    (hδ : ∀ a v, c.act (L • ((N : ℤ) • δ a)) v = v) (l : List SubStep) (Φ : (Torus L V → Torus L V) → M)
    (hΦ : DressBlind c L (fun a => (N : ℤ) • δ a) hδ Φ) :
    ∑ j ∈ Finset.range N,
      ((Φ (torusRun S c L (fun a => θ a + ((j : ℤ) + 1) • δ a) l)
          - Φ (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l))
        - (Φ (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l)
          - Φ (torusRun S c L (fun a => θ a + ((j : ℤ) - 1) • δ a) l))) = 0 := by
  refine twist_average_zero (fun j : ℤ => Φ (torusRun S c L (fun a => θ a + j • δ a) l)) N ?_
  intro j
  show Φ (torusRun S c L (fun a => θ a + (j + (N : ℤ)) • δ a) l)
    = Φ (torusRun S c L (fun a => θ a + j • δ a) l)
  have e : (fun a => θ a + (j + (N : ℤ)) • δ a) = fun a => (θ a + j • δ a) + (N : ℤ) • δ a := by
    funext a
    rw [add_zsmul, add_assoc]
  rw [e]
  exact twist_read_period S c L (fun a => θ a + j • δ a) (fun a => (N : ℤ) • δ a) hδ l Φ hΦ

/-! ### One read that is blind to the dress: the return -/

/-- A map and its conjugate by a bijection return together. -/
theorem conj_iterate_id {X : Type} (e : Equiv.Perm X) (T : X → X) (p : ℕ) :
    (fun x => e (T (e.symm x)))^[p] = id ↔ T^[p] = id := by
  have hs : Function.Semiconj e T (fun x => e (T (e.symm x))) := by
    intro x
    show e (T x) = e (T (e.symm (e x)))
    rw [Equiv.symm_apply_apply]
  have h := hs.iterate_right p
  constructor
  · intro hp
    funext x
    have hx := h x
    rw [hp] at hx
    exact e.injective hx
  · intro hp
    funext y
    have hy := h (e.symm y)
    rw [hp] at hy
    simp only [id_eq, Equiv.apply_symm_apply] at hy
    exact hy.symm

/-- Whether a map of the torus's fields is back at its start after `p` passes is blind to the dress. -/
theorem dressBlind_returns {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (p : ℕ) :
    DressBlind c L θ₀ hθ₀ (fun T : Torus L V → Torus L V => T^[p] = id) := by
  intro T
  exact propext (conj_iterate_id (torusDress c L θ₀ hθ₀) T p)

/-- **The return has the twist's period.** The walk of the torus in `θ + θ₀` is back at its start after `p` passes
    exactly when the walk in `θ` is. -/
theorem torus_return_period (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) (p : ℕ) :
    (torusRun S c L (fun a => θ a + θ₀ a) l)^[p] = id ↔ (torusRun S c L θ l)^[p] = id :=
  Iff.of_eq (twist_read_period S c L θ θ₀ hθ₀ l (fun T : Torus L V → Torus L V => T^[p] = id)
    (dressBlind_returns c L θ₀ hθ₀ p))

open Classical in
/-- A number that is blind to the dress: `1` where a map of the torus's fields is back at its start after `p`
    passes, `0` where it is not. -/
noncomputable def returnsAt (L : ℤ) (V : Type) [AddCommGroup V] (p : ℕ) (T : Torus L V → Torus L V) : ℤ :=
  if T^[p] = id then 1 else 0

open Classical in
theorem dressBlind_returnsAt {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (p : ℕ) : DressBlind c L θ₀ hθ₀ (returnsAt L V p) := by
  intro T
  unfold returnsAt
  exact if_congr (conj_iterate_id (torusDress c L θ₀ hθ₀) T p) rfl rfl

/-- **The twist average of the return's second difference is zero**: `twist_sum_zero` at a read that takes numbers. -/
theorem returns_twist_sum_zero (S : Spin V) (c : Charge S G) (L : ℤ) (θ δ : Axis → G) (N : ℕ)
    (hδ : ∀ a v, c.act (L • ((N : ℤ) • δ a)) v = v) (l : List SubStep) (p : ℕ) :
    ∑ j ∈ Finset.range N,
      ((returnsAt L V p (torusRun S c L (fun a => θ a + ((j : ℤ) + 1) • δ a) l)
          - returnsAt L V p (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l))
        - (returnsAt L V p (torusRun S c L (fun a => θ a + (j : ℤ) • δ a) l)
          - returnsAt L V p (torusRun S c L (fun a => θ a + ((j : ℤ) - 1) • δ a) l))) = 0 :=
  twist_sum_zero S c L θ δ N hδ l (returnsAt L V p) (dressBlind_returnsAt c L (fun a => (N : ℤ) • δ a) hδ p)

end Twist

/-! ### The phase: the period `2π/L`, and the curvature as a second derivative -/

section Phase

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- The angle that is `t` along the axis `a` and zero along the other two. -/
def alongAxis (a : Axis) (t : ℝ) : Axis → ℝ := fun b => if b = a then t else 0

theorem alongAxis_add (a : Axis) (s t : ℝ) (b : Axis) : alongAxis a (s + t) b = alongAxis a s b + alongAxis a t b := by
  unfold alongAxis
  by_cases hb : b = a
  · rw [if_pos hb, if_pos hb, if_pos hb]
  · rw [if_neg hb, if_neg hb, if_neg hb, add_zero]

/-- `L` times the twist of `2π/L` along one axis turns no value: a period of the phase that is not zero
    (`LinkField.phase_period_ne_zero`). -/
theorem phase_twist_turns_nothing (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L : ℤ) (hL : L ≠ 0) (a : Axis) :
    ∀ (b : Axis) (v : V),
      (phaseCharge S hup hdn).act (L • alongAxis a (2 * Real.pi / (L : ℝ)) b) v = v := by
  intro b v
  unfold alongAxis
  by_cases hb : b = a
  · rw [if_pos hb]
    exact phase_period S hup hdn L hL v
  · rw [if_neg hb, smul_zero]
    exact (phaseCharge S hup hdn).act_zero v

/-- **The phase's twist has the period `2π/L`.** Every read blind to the dress of `2π/L` along the axis `a` takes
    the same value on the walk twisted by `θ + 2π/L` along `a` as on the walk twisted by `θ`. -/
theorem phase_twist_period (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L : ℤ) (hL : L ≠ 0) (a : Axis)
    (θ : Axis → ℝ) (l : List SubStep) {M : Type} (Φ : (Torus L V → Torus L V) → M)
    (hΦ : DressBlind (phaseCharge S hup hdn) L (alongAxis a (2 * Real.pi / (L : ℝ)))
      (phase_twist_turns_nothing S hup hdn L hL a) Φ) :
    Φ (torusRun S (phaseCharge S hup hdn) L (fun b => θ b + alongAxis a (2 * Real.pi / (L : ℝ)) b) l)
      = Φ (torusRun S (phaseCharge S hup hdn) L θ l) :=
  twist_read_period S (phaseCharge S hup hdn) L θ (alongAxis a (2 * Real.pi / (L : ℝ)))
    (phase_twist_turns_nothing S hup hdn L hL a) l Φ hΦ

/-- The read as a function of the twist `t` along one axis has the period `2π/L`. -/
theorem phase_twist_periodic (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L : ℤ) (hL : L ≠ 0) (a : Axis)
    (θ : Axis → ℝ) (l : List SubStep) {M : Type} (Φ : (Torus L V → Torus L V) → M)
    (hΦ : DressBlind (phaseCharge S hup hdn) L (alongAxis a (2 * Real.pi / (L : ℝ)))
      (phase_twist_turns_nothing S hup hdn L hL a) Φ) (t : ℝ) :
    Φ (torusRun S (phaseCharge S hup hdn) L (fun b => θ b + alongAxis a (t + 2 * Real.pi / (L : ℝ)) b) l)
      = Φ (torusRun S (phaseCharge S hup hdn) L (fun b => θ b + alongAxis a t b) l) := by
  have e : (fun b => θ b + alongAxis a (t + 2 * Real.pi / (L : ℝ)) b)
      = fun b => (θ b + alongAxis a t b) + alongAxis a (2 * Real.pi / (L : ℝ)) b := by
    funext b
    rw [alongAxis_add, add_assoc]
  rw [e]
  exact phase_twist_period S hup hdn L hL a (fun b => θ b + alongAxis a t b) l Φ hΦ

/-- **The second derivative of a periodic function integrates to zero over its period.** Asked are that `deriv F`
    is differentiable and its derivative continuous. `deriv F` is Lean's: the derivative of `F` where `F` has one
    and `0` where it has none, so for a differentiable `F` this is the second derivative of `F`. -/
theorem curvature_average_zero (F : ℝ → ℝ) (T : ℝ) (hper : ∀ t, F (t + T) = F t)
    (hd2 : Differentiable ℝ (deriv F)) (hc : Continuous (deriv (deriv F))) :
    ∫ t in (0 : ℝ)..T, deriv (deriv F) t = 0 := by
  have h1 : deriv (fun t => F (t + T)) 0 = deriv F (0 + T) := deriv_comp_add_const _ _ _
  have h2 : (fun t => F (t + T)) = F := funext hper
  rw [h2, zero_add] at h1
  rw [intervalIntegral.integral_deriv_eq_sub (fun x _ => hd2.differentiableAt) (hc.intervalIntegrable _ _),
    ← h1, sub_self]

/- PLANTED FALSE (must fail): the curvature's average claimed with no period.
theorem curvature_average_planted (F : ℝ → ℝ) (T : ℝ)
    (hd2 : Differentiable ℝ (deriv F)) (hc : Continuous (deriv (deriv F))) :
    ∫ t in (0 : ℝ)..T, deriv (deriv F) t = 0 := by
  rw [intervalIntegral.integral_deriv_eq_sub (fun x _ => hd2.differentiableAt) (hc.intervalIntegrable _ _),
    sub_self]
-/

/-- A function with curvature that the theorem covers: the cosine of `L` times the twist, of period `2π/L`. Its
    second derivative integrates to zero over the period, and at twist zero it is `-L²`. -/
theorem curvature_average_cos (L : ℤ) (hL : L ≠ 0) :
    (∫ t in (0 : ℝ)..(2 * Real.pi / (L : ℝ)), deriv (deriv fun t : ℝ => Real.cos ((L : ℝ) * t)) t = 0)
      ∧ deriv (deriv fun t : ℝ => Real.cos ((L : ℝ) * t)) 0 = -((L : ℝ) ^ 2) := by
  have hLr : (L : ℝ) ≠ 0 := Int.cast_ne_zero.mpr hL
  have d1 : deriv (fun t : ℝ => Real.cos ((L : ℝ) * t)) = fun t => -((L : ℝ) * Real.sin ((L : ℝ) * t)) := by
    funext t
    have h : HasDerivAt (fun t : ℝ => Real.cos ((L : ℝ) * t)) (-Real.sin ((L : ℝ) * t) * (L : ℝ)) t := by
      have := (Real.hasDerivAt_cos ((L : ℝ) * t)).comp t ((hasDerivAt_id t).const_mul (L : ℝ))
      simpa [Function.comp_def] using this
    rw [h.deriv]
    ring
  have d2 : deriv (deriv fun t : ℝ => Real.cos ((L : ℝ) * t))
      = fun t => -((L : ℝ) ^ 2 * Real.cos ((L : ℝ) * t)) := by
    rw [d1]
    funext t
    have h : HasDerivAt (fun t : ℝ => -((L : ℝ) * Real.sin ((L : ℝ) * t)))
        (-((L : ℝ) * (Real.cos ((L : ℝ) * t) * (L : ℝ)))) t := by
      have := ((Real.hasDerivAt_sin ((L : ℝ) * t)).comp t ((hasDerivAt_id t).const_mul (L : ℝ))).const_mul (L : ℝ)
      simpa using this.fun_neg
    rw [h.deriv]
    ring
  refine ⟨?_, ?_⟩
  · refine curvature_average_zero _ _ (fun t => ?_) ?_ ?_
    · show Real.cos ((L : ℝ) * (t + 2 * Real.pi / (L : ℝ))) = Real.cos ((L : ℝ) * t)
      have e : (L : ℝ) * (t + 2 * Real.pi / (L : ℝ)) = (L : ℝ) * t + 2 * Real.pi := by
        rw [mul_add, mul_div_cancel₀ _ hLr]
      rw [e, Real.cos_add_two_pi]
    · rw [d1]
      exact ((Real.differentiable_sin.comp (differentiable_id.const_mul _)).const_mul _).neg
    · rw [d2]
      exact (continuous_const.mul (Real.continuous_cos.comp (continuous_const.mul continuous_id))).neg
  · rw [d2]
    simp

/-- **The twist average of the curvature is zero.** For a real read of the torus's walk that is blind to the dress
    of `2π/L` along `a`, with its derivative in the twist along `a` differentiable and the second derivative
    continuous, the second derivative in the twist integrates to zero over one period `0 .. 2π/L` of the twist.
    `LinkKernel.twist_curvature_at_levelRead` is this at a read of a walk whose curvature at twist zero is `-L²`. -/
theorem phase_curvature_average_zero (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L : ℤ) (hL : L ≠ 0) (a : Axis)
    (θ : Axis → ℝ) (l : List SubStep) (Φ : (Torus L V → Torus L V) → ℝ)
    (hΦ : DressBlind (phaseCharge S hup hdn) L (alongAxis a (2 * Real.pi / (L : ℝ)))
      (phase_twist_turns_nothing S hup hdn L hL a) Φ)
    (hd2 : Differentiable ℝ (deriv fun t : ℝ =>
      Φ (torusRun S (phaseCharge S hup hdn) L (fun b => θ b + alongAxis a t b) l)))
    (hc : Continuous (deriv (deriv fun t : ℝ =>
      Φ (torusRun S (phaseCharge S hup hdn) L (fun b => θ b + alongAxis a t b) l)))) :
    ∫ t in (0 : ℝ)..(2 * Real.pi / (L : ℝ)), deriv (deriv fun t : ℝ =>
      Φ (torusRun S (phaseCharge S hup hdn) L (fun b => θ b + alongAxis a t b) l)) t = 0 :=
  curvature_average_zero _ _ (phase_twist_periodic S hup hdn L hL a θ l Φ hΦ) hd2 hc

end Phase

/-! ### The levels: a read that is blind to the dress, with the fields on each level -/

section Levels

variable {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G]

/-- A number times a field of the torus. -/
def scaleT (L : ℤ) (z : ℂ) (ψ : Torus L V) : Torus L V :=
  ⟨fun x => z • ψ.1 x, fun a x => by
    show z • ψ.1 (move a L x) = z • ψ.1 x
    rw [ψ.2 a x]⟩

/-- The fields of the torus on the level `μ` of a map of them: the fields the map multiplies by `μ`. -/
def level (L : ℤ) (T : Torus L V → Torus L V) (μ : ℂ) : Set (Torus L V) := {ψ | T ψ = scaleT L μ ψ}

/-- The levels of a map of the torus's fields: the numbers `μ` with a field that is not zero on the level. -/
def levels (L : ℤ) (T : Torus L V → Torus L V) : Set ℂ := {μ | ∃ ψ ∈ level L T μ, ψ.1 ≠ 0}

/-- The dress passes a number through, where the charge's action is complex-linear. -/
theorem torusDress_scale {S : Spin V} (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (z : ℂ) (ψ : Torus L V) :
    torusDress c L θ₀ hθ₀ (scaleT L z ψ) = scaleT L z (torusDress c L θ₀ hθ₀ ψ) := by
  apply Subtype.ext
  funext x
  show c.act (ramp θ₀ x) (z • ψ.1 x) = z • c.act (ramp θ₀ x) (ψ.1 x)
  rw [hlin]

omit [Module ℂ V] in
/-- The dress adds: the dress of the sum of two fields is, site by site, the sum of the two dressed fields. Where the
    charge's action passes complex numbers the dress passes them too (`torusDress_scale`). The torus's fields are
    given no module structure here; `LinkSea` gives it (`LinkSea.torusSpace`). On values of finite dimension `LinkSea`
    has the dimension of the whole space (`LinkSea.finrank_torus`) and a sum over the levels, each as often as it is a
    root of the characteristic polynomial (`LinkSea.levelSum`). The dimension of one level's fields is defined in
    neither file. -/
theorem torusDress_add_val {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (ψ φ χ : Torus L V) (h : χ.1 = fun x => ψ.1 x + φ.1 x) :
    (torusDress c L θ₀ hθ₀ χ).1
      = fun x => (torusDress c L θ₀ hθ₀ ψ).1 x + (torusDress c L θ₀ hθ₀ φ).1 x := by
  funext x
  show c.act (ramp θ₀ x) (χ.1 x) = c.act (ramp θ₀ x) (ψ.1 x) + c.act (ramp θ₀ x) (φ.1 x)
  have hx : χ.1 x = ψ.1 x + φ.1 x := congrFun h x
  rw [hx, c.act_map_add]

omit [Module ℂ V] in
/-- The dress takes the zero field to the zero field and no other field to it. -/
theorem torusDress_zero_iff {S : Spin V} (c : Charge S G) (L : ℤ) (θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (ψ : Torus L V) :
    (torusDress c L θ₀ hθ₀ ψ).1 = 0 ↔ ψ.1 = 0 := by
  constructor
  · intro h
    have h1 : gaugeField c (fun x => -(ramp θ₀ x)) (gaugeField c (ramp θ₀) ψ.1) = ψ.1 :=
      gaugeField_neg c (ramp θ₀) ψ.1
    have h2 : gaugeField c (ramp θ₀) ψ.1 = 0 := h
    rw [h2] at h1
    rw [← h1]
    funext x
    exact c.act_at_zero _
  · intro h
    show gaugeField c (ramp θ₀) ψ.1 = 0
    rw [h]
    funext x
    exact c.act_at_zero _

/-- **The dress carries each level's fields onto the same level's fields a period away**, where the charge's action is
    complex-linear. The fields of the torus that the walk in `θ` multiplies by `μ` are carried by the dress, one to one,
    onto the fields that the walk in `θ + θ₀` multiplies by `μ`. So the walks a period apart have the same levels, each
    level's fields in bijection (`twistLevelEquiv`). -/
theorem twist_levels (S : Spin V) (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) (μ : ℂ) :
    (torusDress c L θ₀ hθ₀) '' level L (torusRun S c L θ l) μ
      = level L (torusRun S c L (fun a => θ a + θ₀ a) l) μ := by
  ext φ
  constructor
  · rintro ⟨ψ, hψ, rfl⟩
    show torusRun S c L (fun a => θ a + θ₀ a) l (torusDress c L θ₀ hθ₀ ψ)
      = scaleT L μ (torusDress c L θ₀ hθ₀ ψ)
    rw [torusRun_twist S c L θ θ₀ hθ₀ l ψ, ← torusDress_scale c hlin L θ₀ hθ₀ μ ψ]
    exact congrArg _ hψ
  · intro hφ
    refine ⟨(torusDress c L θ₀ hθ₀).symm φ, ?_, Equiv.apply_symm_apply _ φ⟩
    show torusRun S c L θ l ((torusDress c L θ₀ hθ₀).symm φ) = scaleT L μ ((torusDress c L θ₀ hθ₀).symm φ)
    apply (torusDress c L θ₀ hθ₀).injective
    rw [← torusRun_twist S c L θ θ₀ hθ₀ l, Equiv.apply_symm_apply, torusDress_scale c hlin L θ₀ hθ₀,
      Equiv.apply_symm_apply]
    exact hφ

/-- **The dress is a bijection of each level onto the same level a period away**, where the charge's action is
    complex-linear. -/
def twistLevelEquiv (S : Spin V) (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) (μ : ℂ) :
    level L (torusRun S c L θ l) μ ≃ level L (torusRun S c L (fun a => θ a + θ₀ a) l) μ :=
  ((torusDress c L θ₀ hθ₀).image (level L (torusRun S c L θ l) μ)).trans
    (Set.equivOfEq (twist_levels S c hlin L θ θ₀ hθ₀ l μ))

/-- The bijection is the dress. -/
theorem twistLevelEquiv_apply (S : Spin V) (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) (μ : ℂ)
    (ψ : level L (torusRun S c L θ l) μ) :
    ((twistLevelEquiv S c hlin L θ θ₀ hθ₀ l μ ψ : level L (torusRun S c L (fun a => θ a + θ₀ a) l) μ) : Torus L V)
      = torusDress c L θ₀ hθ₀ ψ := rfl

/-- **The levels are a read that is blind to the dress**, where the charge's action is complex-linear. For every map of
    the torus's fields, the levels of the map conjugated by the dress are the map's own. `DressBlind` is no empty
    hypothesis: this read, and `dressBlind_returns`, satisfy it. -/
theorem dressBlind_levels {S : Spin V} (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) :
    DressBlind c L θ₀ hθ₀ (levels L (V := V)) := by
  intro T
  ext μ
  constructor
  · rintro ⟨φ, hφ, hne⟩
    refine ⟨(torusDress c L θ₀ hθ₀).symm φ, ?_, ?_⟩
    · show T ((torusDress c L θ₀ hθ₀).symm φ) = scaleT L μ ((torusDress c L θ₀ hθ₀).symm φ)
      apply (torusDress c L θ₀ hθ₀).injective
      rw [torusDress_scale c hlin L θ₀ hθ₀, Equiv.apply_symm_apply]
      exact hφ
    · intro h0
      apply hne
      have := (torusDress_zero_iff c L θ₀ hθ₀ ((torusDress c L θ₀ hθ₀).symm φ)).mpr h0
      rwa [Equiv.apply_symm_apply] at this
  · rintro ⟨ψ, hψ, hne⟩
    refine ⟨torusDress c L θ₀ hθ₀ ψ, ?_, ?_⟩
    · show torusDress c L θ₀ hθ₀ (T ((torusDress c L θ₀ hθ₀).symm (torusDress c L θ₀ hθ₀ ψ)))
        = scaleT L μ (torusDress c L θ₀ hθ₀ ψ)
      rw [Equiv.symm_apply_apply, ← torusDress_scale c hlin L θ₀ hθ₀ μ ψ]
      exact congrArg _ hψ
    · intro h0
      exact hne ((torusDress_zero_iff c L θ₀ hθ₀ ψ).mp h0)

/-- **The walk's levels have the twist's period**, where the charge's action is complex-linear. The set of levels of the
    torus's walk in `θ + θ₀` is the set of levels of the walk in `θ`. -/
theorem levels_twist_period (S : Spin V) (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) :
    levels L (torusRun S c L (fun a => θ a + θ₀ a) l) = levels L (torusRun S c L θ l) :=
  twist_read_period S c L θ θ₀ hθ₀ l (levels L) (dressBlind_levels c hlin L θ₀ hθ₀)

/-- **Every read of the set of levels is blind to the dress**, for every charge whose action is complex-linear. The
    infimum of the levels' real parts is one (`LinkKernel.levelRead_blind`). -/
theorem dressBlind_ofLevels {S : Spin V} (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) {M : Type} (F : Set ℂ → M) :
    DressBlind c L θ₀ hθ₀ (fun T : Torus L V → Torus L V => F (levels L T)) :=
  fun T => congrArg F (dressBlind_levels c hlin L θ₀ hθ₀ T)

end Levels

end CIRISHolon.LinkTwist
