/-
# What a whole turn of the clock gives away

The walk's law repeats once a beat. So a beat keeps the sum of its things' phases up to whole turns, and no better.
This file shows what that does to a thing at rest once light has a step of its own in the walk: a thing at rest and a
pair, one light and the thing going back, look the same to the clock on a stretch of every axis, and no light that
takes one link a step and keeps up with the front gets round it. The numbers that go with it are in
`conformance/unify/WHOLE_TURN_NOTE.md`.

## PROVED

1. THE SAME TO THE CLOCK. On every axis, light's own step turns a wave of `t` a cell by `3 t` a beat, and the thing
   that goes back the other way has the phase `3 t` folded at half a turn. Where `3 t` stands between half a turn and
   a whole one, or the same one or two turns on, the two add to a whole number of turns exactly
   (`whole_turn_on_axis`). A thing at rest has none (`at_rest`). So the beat multiplies both by one and the same
   number (`same_to_the_clock`).
2. WHAT THAT DOES. Let a push stand beside a beat. At first order (`pushed`, `pushed_is_first`) what it carries from
   one state to another grows with every beat where the two have one phase (`same_phase`). Where their phases differ
   it goes round, and stays under twice the push over the gap for good (`other_phase`, `other_phase_bound`).
3. NO LIGHT OF ONE LINK A STEP ESCAPES. The law of a step that moves a wave one link at most is `a + b cos + c sin`
   along an axis (`one_link_trace`). If the still wave stands and the step keeps up with the front on long waves, then
   every wave turns by exactly its own angle (`front_is_the_wave`), and it meets the thing at whole turns as in 1
   (`none_escapes`).
4. LONGER LINKS PUT IT OFF. Where light makes at most half a turn a beat, as light in its first band does and as light
   on links three cells long that steps once a beat does, a whole turn asks for half a turn of both (`band_shuts`). A
   thing makes that on the beat's 36 nodes alone (`half_turn_is_node`, `shut_but_on_nodes`). But light at the front
   speed makes half a turn at the edge of its zone, whatever its links' length, so two of them make a whole turn
   (`two_make_a_turn`).
5. A CIRCLE HAS NO LOWEST LEVEL. Round a ring of levels a filled set has as many edges one way up as the other
   (`edges_match`). So a filled sea has an edge where a walker is lifted for nothing.

## WHAT THIS DOES NOT GIVE

* How fast. The chances a beat are computed in `conformance/unify/whole_turn/`, not proved.
* That the push between the two states of 1 is not zero. Those programs read it, for light's own step.
* A light whose step reaches past one link.
* A law that keeps a thing at rest. None is on record once things meet.

## RELATIONAL

The clock is the beat, and it reads a state by its phase alone. Two states with one phase are one to it, and a push
between them is never undone. What tells them apart has to be a count beside the clock's.

## CREDIT

That a stepped clock keeps energy up to whole turns, and that a filled sea then has a second edge at half a turn:
Gupta and Short (2025); Beenakker (2026). Energy kept up to whole quanta under a fixed beat: J. H. Shirley (1965), Y.
B. Zel'dovich (1967). That things that meet under a fixed beat warm up without end: L. D'Alessio and M. Rigol (2014),
A. Lazarides, A. Das and R. Moessner (2014). The beat's nodes: `BeatNodesComplete.lean`. Light's step:
`LightStep.lean`.
-/
import Mathlib
import CIRISHolon.LightStep
import CIRISHolon.BeatTrace
import CIRISHolon.BeatNodesComplete

namespace CIRISHolon.WholeTurn

open Matrix Finset Filter Topology
open CIRISHolon.StraightLine CIRISHolon.HeldPatterns CIRISHolon.LightStep CIRISHolon.BeatTrace

/-- A wave along one axis. -/
def along (a : Axis) (x : ℝ) : Axis → ℝ := fun b => if b = a then x else 0

/-- A thing's phase a beat, from nothing to half a turn: its cosine is the beat's half trace. -/
noncomputable def thingPhase (k : Axis → ℝ) : ℝ := Real.arccos (beatTurn k).re

/-- Light's turn a step, from nothing to half a turn: the square of its half's sine is the step's rate. -/
noncomputable def lightTurn (q : ℝ) (l : Axis → ℝ) : ℝ := Real.arccos (1 - 2 * rate q (half l))

/-- Along an axis the beat turns a wave by three times its wave number. -/
theorem beat_on_axis (a : Axis) (t : ℝ) : (beatTurn (along a t)).re = Real.cos (3 * t) := by
  rw [beat_half_trace, Real.cos_three_mul]
  fin_cases a <;>
    simp [halfTrace, gam, tau, e1, e2, along, Fin.prod_univ_three, Fin.sum_univ_three] <;> ring

/-- Along an axis light's own step turns a wave by its own angle, at every weight `q`. -/
theorem light_on_axis (q : ℝ) (a : Axis) (x : ℝ) : 1 - 2 * rate q (half (along a x)) = Real.cos x := by
  have h : Real.cos x = 1 - 2 * Real.sin (x / 2) ^ 2 := by
    have := Real.cos_sq' (x / 2)
    have h2 := Real.cos_two_mul (x / 2)
    rw [show 2 * (x / 2) = x by ring] at h2
    rw [h2, this]; ring
  rw [h, rate_expand]
  fin_cases a <;> simp [half, along]

/-- A thing at rest has no phase. -/
theorem at_rest : thingPhase 0 = 0 := by
  have h := beat_on_axis 0 0
  have e : along 0 0 = (0 : Axis → ℝ) := by ext b; simp [along]
  rw [e] at h
  rw [thingPhase, h]; simp

/-- Any phase taken back from a whole number of turns. -/
theorem fold_back {x : ℝ} (n : ℤ) (h0 : (2 * n - 1) * Real.pi ≤ x) (h1 : x ≤ 2 * n * Real.pi) :
    Real.arccos (Real.cos x) = 2 * Real.pi * n - x := by
  have e : Real.cos x = Real.cos (2 * Real.pi * n - x) := by
    rw [show 2 * Real.pi * n - x = n * (2 * Real.pi) - x by ring, Real.cos_int_mul_two_pi_sub]
  rw [e, Real.arccos_cos (by linarith) (by linarith)]

/-- **A thing at rest and a pair: whole turns.** Light with wave number `t` a cell, so `t / 2` a link, and the thing
with `-t`. Light takes six steps a beat. -/
theorem whole_turn_on_axis (q : ℝ) (a : Axis) {t : ℝ} (n : ℤ) (ht : 0 ≤ t) (ht2 : t ≤ 2 * Real.pi)
    (h0 : (2 * n - 1) * Real.pi ≤ 3 * t) (h1 : 3 * t ≤ 2 * n * Real.pi) :
    thingPhase (along a (-t)) + 6 * lightTurn q (along a (t / 2)) = 2 * Real.pi * n := by
  rw [thingPhase, lightTurn, beat_on_axis, light_on_axis, show 3 * -t = -(3 * t) by ring, Real.cos_neg,
    fold_back n h0 h1, Real.arccos_cos (by linarith) (by linarith)]
  ring

/-- **To the clock the two are one**: the beat multiplies both by the same number. -/
theorem same_to_the_clock (q : ℝ) (a : Axis) {t : ℝ} (n : ℤ) (ht : 0 ≤ t) (ht2 : t ≤ 2 * Real.pi)
    (h0 : (2 * n - 1) * Real.pi ≤ 3 * t) (h1 : 3 * t ≤ 2 * n * Real.pi) :
    Complex.exp (-(Complex.I * ((thingPhase (along a (-t)) + 6 * lightTurn q (along a (t / 2)) : ℝ) : ℂ))) =
      Complex.exp (-(Complex.I * (thingPhase 0 : ℝ))) := by
  rw [whole_turn_on_axis q a n ht ht2 h0 h1, at_rest, Complex.ofReal_zero, mul_zero, neg_zero, Complex.exp_zero,
    Complex.exp_eq_one_iff]
  exact ⟨-n, by push_cast; ring⟩

/-- **With both phases at most half a turn, a whole turn asks for half a turn of each.** -/
theorem band_shuts {ω W : ℝ} (hω : ω ≤ Real.pi) (hW : W ≤ Real.pi) {n : ℤ} (hn : 1 ≤ n) (h : ω + W = 2 * Real.pi * n) :
    ω = Real.pi ∧ W = Real.pi := by
  have hn' : (1 : ℝ) ≤ n := by exact_mod_cast hn
  have := Real.pi_pos
  constructor <;> nlinarith

/-- A thing makes half a turn a beat on the beat's nodes alone. -/
theorem half_turn_is_node {k : Axis → ℝ} (h : thingPhase k = Real.pi) :
    (beatTurn k).i = 0 ∧ (beatTurn k).j = 0 ∧ (beatTurn k).k = 0 := by
  have h1 : (beatTurn k).re ≤ -1 := Real.arccos_eq_pi.mp h
  have h2 : tnormSq (beatTurn k) = 1 := tnormSq_wave _ _
  rw [tnormSq] at h2
  have h3 : 1 ≤ (beatTurn k).re ^ 2 := by nlinarith
  refine ⟨?_, ?_, ?_⟩ <;> refine pow_eq_zero_iff (two_ne_zero) |>.mp (le_antisymm ?_ (sq_nonneg _)) <;>
    nlinarith [sq_nonneg (beatTurn k).i, sq_nonneg (beatTurn k).j, sq_nonneg (beatTurn k).k]

/-- **Light of at most half a turn a beat shuts it, but on the beat's 36 nodes.** -/
theorem shut_but_on_nodes {k : Axis → ℝ} (hz : ∀ a, -Real.pi < k a ∧ k a ≤ Real.pi) {W : ℝ} (hW : W ≤ Real.pi)
    {n : ℤ} (hn : 1 ≤ n) (h : thingPhase k + W = 2 * Real.pi * n) :
    k ∈ BeatNodes.nodeCodes.map BeatNodes.mom ∧ W = Real.pi := by
  obtain ⟨a, b⟩ := band_shuts (Real.arccos_le_pi _) hW hn h
  exact ⟨(BeatNodesComplete.nodes_iff k hz).mp (half_turn_is_node a), b⟩

section OneLink

/-- Half the trace of a step whose law moves a wave at most one link. -/
theorem one_link_trace (A B C : Matrix (Fin 2) (Fin 2) ℂ) :
    ∃ a b c : ℝ, ∀ θ : ℝ, (trace (Complex.exp (-(Complex.I * θ)) • A + B + Complex.exp (Complex.I * θ) • C)).re / 2 =
      a + b * Real.cos θ + c * Real.sin θ := by
  refine ⟨B.trace.re / 2, (A.trace.re + C.trace.re) / 2, (A.trace.im - C.trace.im) / 2, fun θ => ?_⟩
  have e1 : Complex.exp (Complex.I * θ) = Real.cos θ + Complex.I * Real.sin θ := by
    rw [mul_comm, Complex.exp_mul_I]; push_cast; ring
  have e2 : Complex.exp (-(Complex.I * θ)) = Real.cos θ - Complex.I * Real.sin θ := by
    rw [show -(Complex.I * (θ : ℂ)) = ((-θ : ℝ) : ℂ) * Complex.I by push_cast; ring, Complex.exp_mul_I]
    push_cast; rw [Complex.cos_neg, Complex.sin_neg]; ring
  rw [trace_add, trace_add, trace_smul, trace_smul, e1, e2]
  simp only [smul_eq_mul, Complex.add_re, Complex.mul_re, Complex.sub_re, Complex.sub_im, Complex.add_im,
    Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re, Complex.I_im]
  ring

/-- **One link a step at the front speed leaves one law**: every wave turns by its own angle. -/
theorem front_is_the_wave {a b c : ℝ} (still : a + b = 1) (turns : ∀ θ : ℝ, a + b * Real.cos θ + c * Real.sin θ ≤ 1)
    (front : Tendsto (fun θ : ℝ => (1 - (a + b * Real.cos θ + c * Real.sin θ)) / θ ^ 2) (𝓝[≠] 0) (𝓝 (1 / 2))) (θ : ℝ) :
    a + b * Real.cos θ + c * Real.sin θ = Real.cos θ := by
  have hd : HasDerivAt (fun x : ℝ => a + b * Real.cos x + c * Real.sin x) c 0 := by
    have h1 := (Real.hasDerivAt_cos 0).const_mul b
    have h2 := (Real.hasDerivAt_sin 0).const_mul c
    have h3 := (h1.const_add a).fun_add h2
    simpa using h3
  have hm : IsLocalMax (fun x : ℝ => a + b * Real.cos x + c * Real.sin x) 0 :=
    Filter.Eventually.of_forall fun x => by simpa [still] using turns x
  have hc : c = 0 := hm.hasDerivAt_eq_zero hd
  subst hc
  have ha : a = 1 - b := by linarith
  subst ha
  have hl : Tendsto (fun θ : ℝ => b * ((1 - Real.cos θ) / θ ^ 2)) (𝓝[≠] 0) (𝓝 (1 / 2)) := by
    refine front.congr fun x => ?_
    ring
  have hone : Tendsto (fun θ : ℝ => (1 - Real.cos θ) / θ ^ 2) (𝓝[≠] 0) (𝓝 (1 / 2)) := by
    have hs : Tendsto (fun x : ℝ => Real.sinc (x / 2)) (𝓝[≠] 0) (𝓝 1) := by
      have : Tendsto (fun x : ℝ => Real.sinc (x / 2)) (𝓝 0) (𝓝 (Real.sinc (0 / 2))) :=
        (Real.continuous_sinc.comp (continuous_id.div_const 2)).tendsto 0
      simpa using this.mono_left nhdsWithin_le_nhds
    have hs2 := (hs.pow 2).const_mul (1 / 2 : ℝ)
    rw [one_pow, mul_one] at hs2
    refine hs2.congr' ?_
    filter_upwards [self_mem_nhdsWithin] with x hx
    have hx : x ≠ 0 := hx
    have h2 := Real.cos_two_mul (x / 2)
    have h3 := Real.cos_sq' (x / 2)
    rw [show 2 * (x / 2) = x by ring] at h2
    rw [Real.sinc_of_ne_zero (div_ne_zero hx two_ne_zero), h2, h3]
    field_simp
    ring
  have hb : b = 1 := by
    have h := tendsto_nhds_unique hl (hone.const_mul b)
    linarith
  subst hb; ring

/-- **So no light of one link a step escapes**: whatever its law, if it keeps up with the front it meets the thing at
whole turns on the same stretches of every axis. -/
theorem none_escapes {a b c : ℝ} (still : a + b = 1) (turns : ∀ θ : ℝ, a + b * Real.cos θ + c * Real.sin θ ≤ 1)
    (front : Tendsto (fun θ : ℝ => (1 - (a + b * Real.cos θ + c * Real.sin θ)) / θ ^ 2) (𝓝[≠] 0) (𝓝 (1 / 2)))
    (d : Axis) {t : ℝ} (n : ℤ) (ht : 0 ≤ t) (ht2 : t ≤ 2 * Real.pi)
    (h0 : (2 * n - 1) * Real.pi ≤ 3 * t) (h1 : 3 * t ≤ 2 * n * Real.pi) :
    thingPhase (along d (-t)) + 6 * Real.arccos (a + b * Real.cos (t / 2) + c * Real.sin (t / 2)) =
      2 * Real.pi * n := by
  have h := whole_turn_on_axis 0 d n ht ht2 h0 h1
  rw [lightTurn, light_on_axis] at h
  rw [front_is_the_wave still turns front, h]

/-- **Longer links do not take it away.** At the edge of its zone such a light makes half a turn a step, so two of
them, one each way, make a whole turn, whatever the links' length. -/
theorem two_make_a_turn {a b c : ℝ} (still : a + b = 1) (turns : ∀ θ : ℝ, a + b * Real.cos θ + c * Real.sin θ ≤ 1)
    (front : Tendsto (fun θ : ℝ => (1 - (a + b * Real.cos θ + c * Real.sin θ)) / θ ^ 2) (𝓝[≠] 0) (𝓝 (1 / 2))) :
    2 * Real.arccos (a + b * Real.cos Real.pi + c * Real.sin Real.pi) = 2 * Real.pi := by
  rw [front_is_the_wave still turns front, Real.cos_pi, Real.arccos_neg_one]

end OneLink

/-- **A circle has no lowest level**: round a ring, a filled set has as many edges one way up as the other. -/
theorem edges_match {n : ℕ} [NeZero n] (f : ZMod n → Prop) [DecidablePred f] :
    (univ.filter fun i => f i ∧ ¬ f (i + 1)).card = (univ.filter fun i => ¬ f i ∧ f (i + 1)).card := by
  have h : ∑ i, ((if f i then (1 : ℤ) else 0) - if f (i + 1) then 1 else 0) = 0 := by
    rw [sum_sub_distrib, sub_eq_zero]
    exact (Equiv.sum_comp (Equiv.addRight (1 : ZMod n)) fun i => if f i then (1 : ℤ) else 0).symm
  have e : ∀ i, ((if f i then (1 : ℤ) else 0) - if f (i + 1) then 1 else 0) =
      (if f i ∧ ¬ f (i + 1) then 1 else 0) - if ¬ f i ∧ f (i + 1) then 1 else 0 := fun i => by
    by_cases a : f i <;> by_cases b : f (i + 1) <;> simp [a, b]
  rw [sum_congr rfl fun i _ => e i, sum_sub_distrib, sub_eq_zero] at h
  rw [card_filter, card_filter]
  exact_mod_cast h

section Pushed

variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-- What a small push `V` beside the beat `U` has done after `N` beats, at first order in the push. -/
def pushed (U V : Matrix ι ι ℂ) : ℕ → Matrix ι ι ℂ
  | 0 => 0
  | N + 1 => U * pushed U V N + V * U ^ N

/-- It is the first order: what is left over is of the second. -/
theorem pushed_is_first (U V : Matrix ι ι ℂ) : ∀ N : ℕ, ∃ R : ℂ → Matrix ι ι ℂ, Continuous R ∧
    ∀ g : ℂ, (U + g • V) ^ N = U ^ N + g • pushed U V N + g ^ 2 • R g
  | 0 => ⟨fun _ => 0, continuous_const, fun g => by simp [pushed]⟩
  | N + 1 => by
    obtain ⟨R, hR, h⟩ := pushed_is_first U V N
    refine ⟨fun g => U * R g + V * pushed U V N + g • (V * R g), ?_, fun g => ?_⟩
    · exact ((continuous_const.matrix_mul hR).add continuous_const).add
        (continuous_id.smul (continuous_const.matrix_mul hR))
    · rw [pow_succ' (U + g • V) N, h g, pow_succ' U N, pushed]
      simp only [add_mul, mul_add, smul_mul_assoc, mul_smul_comm, smul_add, smul_smul]
      module

/-- **The same phase: what is given off adds up beat by beat.** -/
theorem same_phase {U V : Matrix ι ι ℂ} {z : ℂ} {v w : ι → ℂ} (hv : U *ᵥ v = z • v) (hw : w ᵥ* U = z • w) :
    ∀ N : ℕ, w ⬝ᵥ (pushed U V (N + 1) *ᵥ v) = (N + 1) * z ^ N * (w ⬝ᵥ (V *ᵥ v))
  | 0 => by simp [pushed]
  | N + 1 => by
    have hp : ∀ m : ℕ, U ^ m *ᵥ v = z ^ m • v := fun m => by
      induction m with
      | zero => simp
      | succ m ih => rw [pow_succ', ← mulVec_mulVec, ih, mulVec_smul, hv, smul_smul, ← pow_succ]
    rw [pushed, add_mulVec, dotProduct_add, ← mulVec_mulVec, dotProduct_mulVec, hw, smul_dotProduct,
      same_phase hv hw N, ← mulVec_mulVec, hp, mulVec_smul, dotProduct_smul]
    simp only [smul_eq_mul]
    push_cast; ring

/-- **Another phase: it does not.** What is given off goes round and stays as small as the push. -/
theorem other_phase {U V : Matrix ι ι ℂ} {y z : ℂ} (hyz : z ≠ y) {v w : ι → ℂ} (hv : U *ᵥ v = y • v)
    (hw : w ᵥ* U = z • w) : ∀ N : ℕ, w ⬝ᵥ (pushed U V N *ᵥ v) = (z ^ N - y ^ N) / (z - y) * (w ⬝ᵥ (V *ᵥ v))
  | 0 => by simp [pushed]
  | N + 1 => by
    have hp : ∀ m : ℕ, U ^ m *ᵥ v = y ^ m • v := fun m => by
      induction m with
      | zero => simp
      | succ m ih => rw [pow_succ', ← mulVec_mulVec, ih, mulVec_smul, hv, smul_smul, ← pow_succ]
    have hd : z - y ≠ 0 := sub_ne_zero.mpr hyz
    rw [pushed, add_mulVec, dotProduct_add, ← mulVec_mulVec, dotProduct_mulVec, hw, smul_dotProduct,
      other_phase hyz hv hw N, ← mulVec_mulVec, hp, mulVec_smul, dotProduct_smul]
    simp only [smul_eq_mul]
    field_simp
    ring

/-- So its size stays under twice the push's over the gap between the two phases, for good. -/
theorem other_phase_bound {U V : Matrix ι ι ℂ} {y z : ℂ} (hy : ‖y‖ = 1) (hz : ‖z‖ = 1) (hyz : z ≠ y) {v w : ι → ℂ}
    (hv : U *ᵥ v = y • v) (hw : w ᵥ* U = z • w) (N : ℕ) :
    ‖w ⬝ᵥ (pushed U V N *ᵥ v)‖ ≤ 2 / ‖z - y‖ * ‖w ⬝ᵥ (V *ᵥ v)‖ := by
  rw [other_phase hyz hv hw, norm_mul, norm_div]
  have h : ‖z ^ N - y ^ N‖ ≤ 2 := (norm_sub_le _ _).trans (by rw [norm_pow, norm_pow, hy, hz]; norm_num)
  gcongr

end Pushed

/- PLANTED FALSE (must fail): the stretch before half a turn has whole turns too.
theorem whole_turn_on_axis_planted (q : ℝ) (a : Axis) {t : ℝ} (n : ℤ) (ht : 0 ≤ t) (ht2 : t ≤ 2 * Real.pi)
    (h0 : (2 * n - 2) * Real.pi ≤ 3 * t) (h1 : 3 * t ≤ (2 * n - 1) * Real.pi) :
    thingPhase (along a (-t)) + 6 * lightTurn q (along a (t / 2)) = 2 * Real.pi * n := by
  with_reducible exact whole_turn_on_axis q a n ht ht2 h0 h1
-/

/- PLANTED FALSE (must fail): light of up to a whole turn a beat is shut out as well.
theorem band_shuts_planted {ω W : ℝ} (hω : ω ≤ Real.pi) (hW : W ≤ 2 * Real.pi) {n : ℤ} (hn : 1 ≤ n)
    (h : ω + W = 2 * Real.pi * n) : ω = Real.pi ∧ W = Real.pi := by
  with_reducible exact band_shuts hω hW hn h
-/

/- PLANTED FALSE (must fail): half the front speed leaves the same law.
theorem front_is_the_wave_planted {a b c : ℝ} (still : a + b = 1)
    (turns : ∀ θ : ℝ, a + b * Real.cos θ + c * Real.sin θ ≤ 1)
    (front : Tendsto (fun θ : ℝ => (1 - (a + b * Real.cos θ + c * Real.sin θ)) / θ ^ 2) (𝓝[≠] 0) (𝓝 (1 / 8))) (θ : ℝ) :
    a + b * Real.cos θ + c * Real.sin θ = Real.cos θ := by
  with_reducible exact front_is_the_wave still turns front θ
-/

/- PLANTED FALSE (must fail): a filled set on a ring has one edge more one way than the other.
theorem edges_match_planted {n : ℕ} [NeZero n] (f : ZMod n → Prop) [DecidablePred f] :
    (univ.filter fun i => f i ∧ ¬ f (i + 1)).card = (univ.filter fun i => ¬ f i ∧ f (i + 1)).card + 1 := by
  with_reducible exact edges_match f
-/

/- PLANTED FALSE (must fail): with one phase what is carried over stays as it was after one beat.
theorem same_phase_planted {ι : Type*} [Fintype ι] [DecidableEq ι] {U V : Matrix ι ι ℂ} {z : ℂ} {v w : ι → ℂ}
    (hv : U *ᵥ v = z • v) (hw : w ᵥ* U = z • w) (N : ℕ) :
    w ⬝ᵥ (pushed U V (N + 1) *ᵥ v) = z ^ N * (w ⬝ᵥ (V *ᵥ v)) := by
  with_reducible exact same_phase hv hw N
-/

/- PLANTED FALSE (must fail): one such light makes the whole turn by itself.
theorem two_make_a_turn_planted {a b c : ℝ} (still : a + b = 1)
    (turns : ∀ θ : ℝ, a + b * Real.cos θ + c * Real.sin θ ≤ 1)
    (front : Tendsto (fun θ : ℝ => (1 - (a + b * Real.cos θ + c * Real.sin θ)) / θ ^ 2) (𝓝[≠] 0) (𝓝 (1 / 2))) :
    Real.arccos (a + b * Real.cos Real.pi + c * Real.sin Real.pi) = 2 * Real.pi := by
  with_reducible exact two_make_a_turn still turns front
-/

end CIRISHolon.WholeTurn
