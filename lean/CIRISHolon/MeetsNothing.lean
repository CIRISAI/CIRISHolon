/-
# What goes at light's speed on all three axes has met nothing

The free beat leaves a two-part thing as it is, or turns it to its negative, at 36 points. One is light's own; the
other 35 are slow. `LightLine.lean` holds the fifteen that stand on light's own axes to light's speed. This file holds
all 35, and every wave between them.

## PROVED

1. THE TOP SPEED IS GOING UP WHOLE AT EVERY HOP. Along an axis the speed of a state is a sum over the hops there: the
   hop's size in cells, times how much more of the state goes up than down (`speed`). It is never more than the hops
   reach, which is three cells on the record's beat (`record_reach`), and only a state that goes up whole at every one
   of them has it (`top_iff_up`). That speed is the slope of the state's level (`level_slope`).
2. SO IT HAS MET NOTHING. Put a meeting of any form and any strength after every hop. Let the beat leave a two-part
   thing as it is at the longest waves, and carry it three cells on each axis, its up states forward and its down
   states back. Then on every wave, of any length and in any direction, the beat moves it just as the free beat does
   (`met_nothing`; asked of its levels, `levels_met_nothing`; for any list of hops, `carried`).
3. NONE OF THE 35 IS LIFTED. The free beat of a two-part thing is the record's own turn (`free_is_wave`). So at each
   of the record's 36 points such a thing is left as it is or turned to its negative, whatever the meetings
   (`none_lifted`).
4. EACH OF THE 35 HAS ITS COST, AND SO HAS EVERY WAVE. Add up what the thing lacks of the top speed, in cells a beat,
   on each axis the wave runs along: its up state going forward and its down state back (`lacks`). Then how far the
   beat moves the thing from where the free beat does, in square and over its two states, is at most the wave's weight
   times that sum (`wave_costs`). The weight is `16 sin^2(K/2) + 2 sin^2 K` added over the axes (`record_weight`), 48
   at most (`weight_most`). So a point is lifted by `g` only where its weight times what is lacked reaches `4 (1 - cos
   g)` (`gap_costs`, and by the largest lack, `gap_costs_axis`), and nothing is lifted by a `g` with `1 - cos g` over
   72 times the largest lack (`gap_costs_all`).

## WHAT THIS DOES NOT GIVE

* The sea. A thing here is any finite number of walkers that hold together, with every reader and every other walker
  they meet, as in `NeverFaster.lean`. The others' places are counted from the marked walker's. Its hop carries them
  all the other way at every wave alike, so that is part of the meeting after the hop. A filled sea is no such thing.
* What all the points cost together. The cost here is a point's own, and for one point alone there is none smaller:
  meetings whose small errors add up in step there lift it by just as much (`three_axes.mjs`, section 4). For the
  five on one axis together it is `LightLine.record_sum`.
* That light goes exactly one cell a frame. This is what follows for whatever does.

## RELATIONAL

How fast a thing goes on its longest waves tells what it meets on all the others. At the top speed there is nothing to
tell, and a thing that meets anything goes slower.

## CREDIT

A wave of bounded size whose slope is the largest it can have is a pure wave: S. Bernstein (1912). Here the same is
said of a two-part thing in three directions at once. In one direction, on circuits of gates, what is conserved and
goes at the top speed is handed on whole and mixes with nothing: B. Bertini, P. Kos and T. Prosen, arXiv:1909.07410;
T. Holden-Dye, L. Masanes and A. Pal, arXiv:2312.14148. The flow along a line as an index, with shifts as its type: D.
Gross, V. Nesme, H. Vogts and R. F. Werner, arXiv:0910.3675. That nothing outruns the hops, as a sum of squares:
`NeverFaster.lean` and the credits there. The 36 points: `BeatNodes.lean` and `BeatNodesComplete.lean`.
-/
import Mathlib
import CIRISHolon.NeverFaster
import CIRISHolon.BeatNodes

namespace CIRISHolon.MeetsNothing

open scoped InnerProductSpace
open CIRISHolon.StraightLine (Axis SubStep)
open CIRISHolon.NeverFaster (Meeting z)

noncomputable section

variable {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℂ E]
variable {D : Type*} [NormedAddCommGroup D] [InnerProductSpace ℂ D]

/-- Which way the marked walker hops along an axis. What `S` leaves as it is goes up, what `S` turns to its negative
goes down. -/
structure Way (E : Type*) [NormedAddCommGroup E] [InnerProductSpace ℂ E] where
  S : E →L[ℂ] E
  twice : ∀ x, S (S x) = x
  keeps : ∀ x, ‖S x‖ = ‖x‖

/-- The other way round: up for down. -/
def Way.back (W : Way E) : Way E where
  S := -W.S
  twice x := by simp [W.twice]
  keeps x := by simp [W.keeps]

/-- A hop on a wave, by the angle `θ`. -/
def hop (W : Way E) (θ : ℝ) (x : E) : E := (Real.cos θ : ℂ) • x - (Complex.I * Real.sin θ) • W.S x

theorem way_inner (W : Way E) (x y : E) : ⟪W.S x, W.S y⟫_ℂ = ⟪x, y⟫_ℂ :=
  (⟨W.S.toLinearMap, W.keeps⟩ : E →ₗᵢ[ℂ] E).inner_map_map x y

theorem way_symm (W : Way E) (x y : E) : ⟪W.S x, y⟫_ℂ = ⟪x, W.S y⟫_ℂ := by
  conv_lhs => rw [← W.twice y]
  exact way_inner W x (W.S y)

theorem way_real (W : Way E) (x : E) : ((⟪x, W.S x⟫_ℂ).re : ℂ) = ⟪x, W.S x⟫_ℂ := by
  exact Complex.conj_eq_iff_re.mp (by rw [inner_conj_symm, way_symm])

theorem way_apart (W : Way E) (x : E) : ‖W.S x - x‖ ^ 2 = 2 * (‖x‖ ^ 2 - (⟪x, W.S x⟫_ℂ).re) := by
  have h := @norm_sub_sq ℂ E _ _ _ (W.S x) x
  rw [W.keeps, way_symm] at h
  rw [h]
  simp only [RCLike.re_to_complex]
  ring

theorem hop_zero (W : Way E) (x : E) : hop W 0 x = x := by simp [hop]

/-- On a wave the part that goes up turns by `θ` and the part that goes down by `-θ`. -/
theorem hop_halves (W : Way E) (θ : ℝ) (x : E) :
    hop W θ x = z θ • ((1 / 2 : ℂ) • (x + W.S x)) + z (-θ) • ((1 / 2 : ℂ) • (x - W.S x)) := by
  have h1 : z θ = Real.cos θ - Complex.I * Real.sin θ := by
    rw [z, ← neg_mul, ← Complex.ofReal_neg, Complex.exp_mul_I, Complex.ofReal_neg, Complex.cos_neg, Complex.sin_neg,
      Complex.ofReal_cos, Complex.ofReal_sin]
    ring
  have h2 : z (-θ) = Real.cos θ + Complex.I * Real.sin θ := by
    rw [z, ← neg_mul, ← Complex.ofReal_neg, neg_neg, Complex.exp_mul_I, Complex.ofReal_cos, Complex.ofReal_sin]
    ring
  rw [h1, h2, hop]
  module

/-- **The beat on a wave**: hops by the wave numbers `K`, one for each axis, and after each hop a meeting of any form.
-/
def walk (W : Axis → Way E) (met : ℕ → Meeting E) (K : Axis → ℝ) : ℕ → List SubStep → E → E
  | _, [], x => x
  | i, s :: l, x => walk W met K (i + 1) l ((met i).G (hop (W s.axis) (s.size * K s.axis / 2) x))

/-- The same beat with nothing met. -/
def free (w : Axis → Way D) (K : Axis → ℝ) : List SubStep → D → D
  | [], u => u
  | s :: l, u => free w K l (hop (w s.axis) (s.size * K s.axis / 2) u)

/-- **The speed of a state along an axis**, in cells a beat: each hop on the axis by its size in cells, times how much
more of the state goes up there than down. -/
def speed (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) : ℕ → List SubStep → E → ℝ
  | _, [], _ => 0
  | i, s :: l, x => (if s.axis = a then (s.size : ℝ) / 2 * (⟪x, (W a).S x⟫_ℂ).re else 0)
      + speed W met a (i + 1) l ((met i).G x)

/-- How far the hops on an axis reach, in cells. -/
def reach (a : Axis) : List SubStep → ℝ
  | [] => 0
  | s :: l => (if s.axis = a then (s.size : ℝ) / 2 else 0) + reach a l

/-- The state goes up at every hop on the axis. -/
def Up (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) : ℕ → List SubStep → E → Prop
  | _, [], _ => True
  | i, s :: l, x => (s.axis = a → s.size ≠ 0 → (W a).S x = x) ∧ Up W met a (i + 1) l ((met i).G x)

theorem record_reach (a : Axis) : reach a StraightLine.beat = 3 := by
  fin_cases a <;> simp [reach, StraightLine.beat, StraightLine.frame] <;> norm_num

/-- **The reach is the top speed, and only what goes up at every hop has it.** -/
theorem top_iff_up (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) (l : List SubStep) :
    ∀ (i : ℕ) (x : E), speed W met a i l x ≤ reach a l * ‖x‖ ^ 2 ∧
      (speed W met a i l x = reach a l * ‖x‖ ^ 2 ↔ Up W met a i l x) := by
  induction l with
  | nil => intro i x; simp [speed, reach, Up]
  | cons s l ih =>
    intro i x
    obtain ⟨h1, h2⟩ := ih (i + 1) ((met i).G x)
    rw [(met i).keeps] at h1 h2
    have h3 := way_apart (W a) x
    have h4 : 0 ≤ ‖(W a).S x - x‖ ^ 2 := by positivity
    simp only [speed, reach, Up, add_mul]
    by_cases hs : s.axis = a
    · simp only [hs, ite_true, true_implies]
      have h5 : (0 : ℝ) ≤ s.size := Nat.cast_nonneg _
      have h6 : (s.size : ℝ) / 2 * (⟪x, (W a).S x⟫_ℂ).re ≤ s.size / 2 * ‖x‖ ^ 2 :=
        mul_le_mul_of_nonneg_left (by linarith) (by positivity)
      refine ⟨by linarith, ⟨fun h => ⟨fun hn => ?_, h2.mp (by linarith)⟩, fun h => ?_⟩⟩
      · have h7 : (s.size : ℝ) / 2 * (⟪x, (W a).S x⟫_ℂ).re = s.size / 2 * ‖x‖ ^ 2 := by linarith
        have h8 : (s.size : ℝ) / 2 ≠ 0 := by positivity
        have h9 := mul_left_cancel₀ h8 h7
        rw [h9, sub_self, mul_zero] at h3
        exact sub_eq_zero.mp (norm_eq_zero.mp (pow_eq_zero_iff (by norm_num) |>.mp h3))
      · have h7 := h2.mpr h.2
        by_cases hn : s.size = 0
        · simp [hn, h7]
        · have h8 := h.1 hn
          rw [h8, sub_self, norm_zero] at h3
          have h9 : (⟪x, (W a).S x⟫_ℂ).re = ‖x‖ ^ 2 := by rw [h8]; nlinarith
          rw [h8] at h9
          rw [h8, h9, h7]
    · simp only [hs, ite_false, false_implies, true_and, zero_add, zero_mul]
      exact ⟨h1, h2⟩

theorem speed_back (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) (l : List SubStep) :
    ∀ (i : ℕ) (x : E), speed (fun b => (W b).back) met a i l x = -speed W met a i l x := by
  induction l with
  | nil => intro i x; simp [speed]
  | cons s l ih =>
    intro i x
    have h : (W a).back.S x = -((W a).S x) := rfl
    rw [speed, speed, ih, h, inner_neg_right, Complex.neg_re]
    split <;> ring

/-- **WHAT GOES UP AT EVERY HOP IS CARRIED FREE.** -/
theorem carried (W : Axis → Way E) (met : ℕ → Meeting E) (w : Axis → Way D) (K : Axis → ℝ) (l : List SubStep) :
    ∀ (i : ℕ) (J : D →L[ℂ] E), (∀ a u, (w a).S u = u → Up W met a i l (J u)) →
      (∀ a u, (w a).S u = -u → Up (fun b => (W b).back) met a i l (J u)) →
      ∀ u, walk W met K i l (J u) = walk W met 0 i l (J (free w K l u)) := by
  induction l with
  | nil => intro i J _ _ u; rfl
  | cons s l ih =>
    intro i J hup hdown u
    have key : s.size ≠ 0 → ∀ v, (W s.axis).S (J v) = J ((w s.axis).S v) := by
      intro hn v
      have h1 := (hup s.axis ((1 / 2 : ℂ) • (v + (w s.axis).S v))
        (by rw [map_smul, map_add, (w s.axis).twice, add_comm])).1 rfl hn
      have h2 := (hdown s.axis ((1 / 2 : ℂ) • (v - (w s.axis).S v))
        (by rw [map_smul, map_sub, (w s.axis).twice, ← smul_neg, neg_sub])).1 rfl hn
      have h3 : (W s.axis).S (J ((1 / 2 : ℂ) • (v - (w s.axis).S v))) = -J ((1 / 2 : ℂ) • (v - (w s.axis).S v)) :=
        neg_eq_iff_eq_neg.mp h2
      have h5 : v = (1 / 2 : ℂ) • (v + (w s.axis).S v) + (1 / 2 : ℂ) • (v - (w s.axis).S v) := by module
      have h6 : (w s.axis).S v = (1 / 2 : ℂ) • (v + (w s.axis).S v) - (1 / 2 : ℂ) • (v - (w s.axis).S v) := by module
      conv_lhs => rw [h5]
      rw [map_add, map_add, h1, h3, ← sub_eq_add_neg, ← map_sub, ← h6]
    have h1 : ∀ v, hop (W s.axis) (s.size * K s.axis / 2) (J v) = J (hop (w s.axis) (s.size * K s.axis / 2) v) := by
      intro v
      by_cases hn : s.size = 0
      · simp [hn, hop_zero]
      · simp only [hop, map_sub, map_smul, key hn v]
    have h2 : ∀ x : E, hop (W s.axis) (s.size * (0 : Axis → ℝ) s.axis / 2) x = x := by
      intro x; simp [hop_zero]
    simp only [walk, free, h1, h2]
    exact ih (i + 1) ((met i).G.comp J) (fun a v hv => (hup a v hv).2) (fun a v hv => (hdown a v hv).2) _

/-! ## The speed is the slope of the level -/

theorem met_inner (M : Meeting E) (x y : E) : ⟪M.G x, M.G y⟫_ℂ = ⟪x, y⟫_ℂ :=
  (⟨M.G.toLinearMap, M.keeps⟩ : E →ₗᵢ[ℂ] E).inner_map_map x y

theorem linear_slope (T : E →L[ℂ] E) {ψ : ℝ → E} {ψ' : E} (h : HasDerivAt ψ ψ' 0) :
    HasDerivAt (fun t => T (ψ t)) (T ψ') 0 :=
  (T.restrictScalars ℝ).hasFDerivAt.comp_hasDerivAt 0 h

/-- A wave along one axis only. -/
def only (a : Axis) (t : ℝ) : Axis → ℝ := fun b => if b = a then t else 0

theorem only_zero (a : Axis) : only a 0 = 0 := by ext b; simp [only]

theorem hop_slope (W : Way E) (q : ℝ) {ψ : ℝ → E} {ψ' : E} (hψ : HasDerivAt ψ ψ' 0) :
    HasDerivAt (fun t => hop W (q * t) (ψ t)) (ψ' - (Complex.I * q) • W.S (ψ 0)) 0 := by
  have h0 : HasDerivAt (fun t : ℝ => q * t) q 0 := by simpa using (hasDerivAt_id (0 : ℝ)).const_mul q
  have h1 : HasDerivAt (fun t : ℝ => ((Real.cos (q * t) : ℝ) : ℂ)) ((-Real.sin (q * 0) * q : ℝ) : ℂ) 0 :=
    ((Real.hasDerivAt_cos (q * 0)).comp 0 h0).ofReal_comp
  have h2 : HasDerivAt (fun t : ℝ => Complex.I * ((Real.sin (q * t) : ℝ) : ℂ))
      (Complex.I * ((Real.cos (q * 0) * q : ℝ) : ℂ)) 0 :=
    (((Real.hasDerivAt_sin (q * 0)).comp 0 h0).ofReal_comp).const_mul Complex.I
  have h3 : HasDerivAt (fun t => W.S (ψ t)) (W.S ψ') 0 := linear_slope W.S hψ
  have h4 := (h1.smul hψ).sub (h2.smul h3)
  refine h4.congr_deriv ?_
  simp

theorem walk_cons (W : Axis → Way E) (met : ℕ → Meeting E) (K : Axis → ℝ) (i : ℕ) (s : SubStep) (l : List SubStep)
    (x : E) : walk W met K i (s :: l) x =
      walk W met K (i + 1) l ((met i).G (hop (W s.axis) (s.size * K s.axis / 2) x)) := rfl

theorem walk_slope (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) (l : List SubStep) :
    ∀ (i : ℕ) (ψ : ℝ → E) (ψ' : E), HasDerivAt ψ ψ' 0 →
      ∃ V, HasDerivAt (fun t => walk W met (only a t) i l (ψ t)) V 0 ∧
        ⟪walk W met 0 i l (ψ 0), V⟫_ℂ = ⟪ψ 0, ψ'⟫_ℂ - Complex.I * speed W met a i l (ψ 0) := by
  induction l with
  | nil => intro i ψ ψ' h; exact ⟨ψ', h, by simp [walk, speed]⟩
  | cons s l ih =>
    intro i ψ ψ' h
    have h0 : walk W met 0 i (s :: l) (ψ 0) = walk W met 0 (i + 1) l ((met i).G (ψ 0)) := by
      rw [walk_cons, Pi.zero_apply, mul_zero, zero_div, hop_zero]
    by_cases hs : s.axis = a
    · subst hs
      have h1 := linear_slope (met i).G (hop_slope (W s.axis) ((s.size : ℝ) / 2) h)
      obtain ⟨V, hV, hin⟩ := ih (i + 1) _ _ h1
      refine ⟨V, hV.congr_of_eventuallyEq (Filter.Eventually.of_forall fun t => ?_), ?_⟩
      · have h5 : (s.size : ℝ) * only s.axis t s.axis / 2 = (s.size : ℝ) / 2 * t := by
          rw [only, ite_eq_left rfl]; ring
        change walk W met (only s.axis t) i (s :: l) (ψ t) = _
        rw [walk_cons, h5]
      · rw [mul_zero, hop_zero] at hin
        rw [h0, hin, met_inner, inner_sub_right, inner_smul_right, ← way_real, speed, ite_eq_left rfl]
        push_cast
        ring
    · have h1 := linear_slope (met i).G h
      obtain ⟨V, hV, hin⟩ := ih (i + 1) _ _ h1
      refine ⟨V, hV.congr_of_eventuallyEq (Filter.Eventually.of_forall fun t => ?_), ?_⟩
      · have h5 : (s.size : ℝ) * only a t s.axis / 2 = 0 := by
          rw [only, ite_eq_right hs]; ring
        change walk W met (only a t) i (s :: l) (ψ t) = _
        rw [walk_cons, h5, hop_zero]
      · rw [h0, hin, met_inner, speed, ite_eq_right hs, zero_add]

/-- **The speed is the slope of the level**: along one axis, for any level of the beat. -/
theorem level_slope (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) (l : List SubStep) (i : ℕ) {ψ : ℝ → E}
    {ψ' : E} {ω : ℝ → ℝ} {ω' : ℝ} (hψ : HasDerivAt ψ ψ' 0) (hω : HasDerivAt ω ω' 0)
    (hlev : ∀ t, walk W met (only a t) i l (ψ t) = z (ω t) • ψ t) : ω' * ‖ψ 0‖ ^ 2 = speed W met a i l (ψ 0) := by
  obtain ⟨V, hV, hin⟩ := walk_slope W met a l i ψ ψ' hψ
  have h1 : HasDerivAt (fun t => z (ω t) • ψ t) V 0 := by simpa only [hlev] using hV
  have h2 := (CIRISHolon.NeverFaster.z_deriv hω).smul hψ
  have h3 := h1.unique h2
  have h4 := hlev 0
  rw [only_zero] at h4
  rw [h4, h3, inner_smul_left, inner_add_right, inner_smul_right, inner_smul_right, mul_add, ← mul_assoc, ← mul_assoc,
    CIRISHolon.NeverFaster.conj_z_mul, one_mul] at hin
  have h5 : ⟪ψ 0, ψ 0⟫_ℂ = ((‖ψ 0‖ ^ 2 : ℝ) : ℂ) := by
    rw [inner_self_eq_norm_sq_to_K]; norm_cast
  rw [h5] at hin
  have h6 := CIRISHolon.NeverFaster.conj_z_mul (ω 0)
  have h7 : (Complex.I : ℂ) * ((ω' * ‖ψ 0‖ ^ 2 : ℝ) : ℂ) = Complex.I * ((speed W met a i l (ψ 0) : ℝ) : ℂ) := by
    push_cast at hin ⊢
    linear_combination -hin - Complex.I * ω' * (‖ψ 0‖ : ℂ) ^ 2 * h6
  exact_mod_cast mul_left_cancel₀ Complex.I_ne_zero h7


/-! ## On the record's beat -/

/-- **WHAT GOES AT LIGHT'S SPEED ON ALL THREE AXES HAS MET NOTHING.** On the record's beat, with a meeting of any form
and any strength after every one of the fifteen hops. Let the beat leave a thing `J` as it is at the longest waves,
and let it go three cells a beat on each axis, its up states forward and its down states back. Then on every wave, of
any length and in any direction, the beat moves it as if it had met nothing. -/
theorem met_nothing (W : Axis → Way E) (met : ℕ → Meeting E) (w : Axis → Way D) (J : D →L[ℂ] E)
    (up : ∀ a u, (w a).S u = u → speed W met a 0 StraightLine.beat (J u) = 3 * ‖J u‖ ^ 2)
    (down : ∀ a u, (w a).S u = -u → speed W met a 0 StraightLine.beat (J u) = -(3 * ‖J u‖ ^ 2))
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (K : Axis → ℝ) (u : D) :
    walk W met K 0 StraightLine.beat (J u) = J (free w K StraightLine.beat u) := by
  rw [carried W met w K StraightLine.beat 0 J, held]
  · intro a v hv
    have h := (top_iff_up W met a StraightLine.beat 0 (J v)).2
    rw [record_reach] at h
    exact h.mp (up a v hv)
  · intro a v hv
    have h := (top_iff_up (fun b => (W b).back) met a StraightLine.beat 0 (J v)).2
    rw [record_reach, speed_back] at h
    exact h.mp (by rw [down a v hv, neg_neg])

/-- The same, asked of the levels: from each up state on each axis there starts a level that rises by three cells a
beat, and from each down state one that falls by three. -/
theorem levels_met_nothing (W : Axis → Way E) (met : ℕ → Meeting E) (w : Axis → Way D) (J : D →L[ℂ] E)
    (up : ∀ a u, (w a).S u = u → ∃ (ψ : ℝ → E) (ψ' : E) (ω : ℝ → ℝ), ψ 0 = J u ∧ HasDerivAt ψ ψ' 0 ∧
      HasDerivAt ω 3 0 ∧ ∀ t, walk W met (only a t) 0 StraightLine.beat (ψ t) = z (ω t) • ψ t)
    (down : ∀ a u, (w a).S u = -u → ∃ (ψ : ℝ → E) (ψ' : E) (ω : ℝ → ℝ), ψ 0 = J u ∧ HasDerivAt ψ ψ' 0 ∧
      HasDerivAt ω (-3) 0 ∧ ∀ t, walk W met (only a t) 0 StraightLine.beat (ψ t) = z (ω t) • ψ t)
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (K : Axis → ℝ) (u : D) :
    walk W met K 0 StraightLine.beat (J u) = J (free w K StraightLine.beat u) := by
  refine met_nothing W met w J (fun a v hv => ?_) (fun a v hv => ?_) held K u
  · obtain ⟨ψ, ψ', ω, h0, h1, h2, h3⟩ := up a v hv
    rw [← h0]
    exact (level_slope W met a _ 0 h1 h2 h3).symm
  · obtain ⟨ψ, ψ', ω, h0, h1, h2, h3⟩ := down a v hv
    rw [← h0, ← neg_mul]
    exact (level_slope W met a _ 0 h1 h2 h3).symm

/-- The three ways of a two-part thing: one after another gives the third. -/
structure Two (w : Axis → Way D) : Prop where
  first : ∀ u, (w 0).S ((w 1).S u) = Complex.I • (w 2).S u
  second : ∀ u, (w 1).S ((w 2).S u) = Complex.I • (w 0).S u
  third : ∀ u, (w 2).S ((w 0).S u) = Complex.I • (w 1).S u

/-- A turn of the record, done to a two-part thing. -/
def act (w : Axis → Way D) (q : StraightLine.Turn) (u : D) : D :=
  (q.re : ℂ) • u - Complex.I • ((q.i : ℂ) • (w 0).S u + (q.j : ℂ) • (w 1).S u + (q.k : ℂ) • (w 2).S u)

theorem act_rot (w : Axis → Way D) : ∀ (a : Axis) (θ : ℝ) (u : D), act w (StraightLine.rot a θ) u = hop (w a) θ u
  | ⟨0, _⟩, θ, u => by simp [act, StraightLine.rot, hop, smul_smul]
  | ⟨1, _⟩, θ, u => by simp [act, StraightLine.rot, hop, smul_smul]
  | ⟨2, _⟩, θ, u => by simp [act, StraightLine.rot, hop, smul_smul]

theorem back_order {a b c : Way D} (h : ∀ u, a.S (b.S u) = Complex.I • c.S u) (u : D) :
    b.S (a.S u) = -(Complex.I • c.S u) := by
  have h1 : a.S (b.S (b.S (a.S u))) = u := by rw [b.twice, a.twice]
  have h2 : a.S (b.S (-(Complex.I • c.S u))) = u := by
    rw [h, map_neg, map_smul, c.twice, smul_neg, smul_smul, Complex.I_mul_I, neg_smul, one_smul, neg_neg]
  have h3 := congrArg (fun v => b.S (a.S v)) (h1.trans h2.symm)
  simpa only [a.twice, b.twice] using h3

/-- One turn after another is done one after the other. -/
theorem act_mul {w : Axis → Way D} (hw : Two w) (p q : StraightLine.Turn) (u : D) :
    act w (StraightLine.tmul p q) u = act w p (act w q u) := by
  simp only [act, StraightLine.tmul, map_sub, map_add, map_smul, (w 0).twice, (w 1).twice, (w 2).twice, hw.first,
    hw.second, hw.third, back_order hw.first, back_order hw.second, back_order hw.third]
  match_scalars <;> ring_nf <;> simp only [Complex.I_sq, Complex.I_pow_three] <;> ring1

/-- **The free beat of a two-part thing is the record's own turn.** -/
theorem free_is_wave {w : Axis → Way D} (hw : Two w) (K : Axis → ℝ) (l : List SubStep) :
    ∀ u, free w K l u = act w (StraightLine.wave (fun a => K a / 2) l) u := by
  induction l with
  | nil => intro u; simp [free, act, StraightLine.wave]
  | cons s l ih =>
    intro u
    have h : StraightLine.waveSub (fun a => K a / 2) s = StraightLine.rot s.axis (s.size * K s.axis / 2) := by
      rw [mul_div_assoc]; rfl
    rw [free, ih, StraightLine.wave, act_mul hw, h, act_rot]

/-- **None of the 35 is lifted.** At each of the record's 36 points, light's own and the 35 slower ones, a thing that
goes at light's speed on all three axes is left as it is or turned to its negative, whatever the beat's meetings. -/
theorem none_lifted (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D} (hw : Two w) (J : D →L[ℂ] E)
    (up : ∀ a u, (w a).S u = u → speed W met a 0 StraightLine.beat (J u) = 3 * ‖J u‖ ^ 2)
    (down : ∀ a u, (w a).S u = -u → speed W met a 0 StraightLine.beat (J u) = -(3 * ‖J u‖ ^ 2))
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (k : Axis → ℝ)
    (hk : k ∈ BeatNodes.nodeCodes.map BeatNodes.mom) :
    (∀ u, walk W met k 0 StraightLine.beat (J u) = J u) ∨ ∀ u, walk W met k 0 StraightLine.beat (J u) = -J u := by
  obtain ⟨n, hn, rfl⟩ := List.mem_map.mp hk
  obtain ⟨i, -, hi⟩ := List.mem_flatMap.mp hn
  obtain ⟨h1, h2, h3⟩ := BeatNodes.nodes_are_nodes i n hi
  have h4 : ∀ u, walk W met (BeatNodes.mom n) 0 StraightLine.beat (J u)
      = ((HeldPatterns.beatTurn (BeatNodes.mom n)).re : ℂ) • J u := by
    intro u
    rw [met_nothing W met w J up down held, free_is_wave hw]
    change J (act w (HeldPatterns.beatTurn (BeatNodes.mom n)) u) = _
    rw [act, h1, h2, h3]
    simp
  rw [BeatTrace.beat_half_trace, BeatNodes.node_value i n hi, BeatNodes.orbitSign_eq] at h4
  by_cases hp : BeatNodes.orbitPlus i
  · left; intro u; rw [h4, hp]; simp
  · right; intro u; rw [h4]; simp [hp]

/-! ## What lifting a point costs -/

theorem hop_keeps (W : Way E) (θ : ℝ) (x : E) : ‖hop W θ x‖ = ‖x‖ := by
  have h := @norm_sub_sq ℂ E _ _ _ ((Real.cos θ : ℂ) • x) ((Complex.I * Real.sin θ) • W.S x)
  have h1 : RCLike.re ⟪(Real.cos θ : ℂ) • x, (Complex.I * Real.sin θ) • W.S x⟫_ℂ = 0 := by
    rw [inner_smul_left, inner_smul_right, ← way_real, Complex.conj_ofReal]
    simp
  rw [h1, norm_smul, norm_smul, W.keeps, norm_mul, Complex.norm_I, Complex.norm_real, Complex.norm_real, one_mul,
    mul_pow, mul_pow, Real.norm_eq_abs, Real.norm_eq_abs, sq_abs, sq_abs] at h
  have h2 : ‖hop W θ x‖ ^ 2 = ‖x‖ ^ 2 := by
    rw [hop, h]
    linear_combination ‖x‖ ^ 2 * Real.sin_sq_add_cos_sq θ
  exact (pow_left_inj₀ (norm_nonneg _) (norm_nonneg _) (by norm_num)).mp h2

theorem hop_undone (W : Way E) (θ : ℝ) (x : E) : hop W (-θ) (hop W θ x) = x := by
  have h : ((Real.cos θ : ℂ)) ^ 2 + (Real.sin θ : ℂ) ^ 2 = 1 := by exact_mod_cast Real.cos_sq_add_sin_sq θ
  simp only [hop, map_sub, map_smul, W.twice, Real.cos_neg, Real.sin_neg]
  match_scalars
  · push_cast at h ⊢
    linear_combination h - Complex.sin θ ^ 2 * Complex.I_sq
  · ring1

/-- A hop on a wave, as a turn of the whole space. -/
def hopTurn (W : Way E) (θ : ℝ) : E ≃ₗᵢ[ℂ] E where
  toFun := hop W θ
  invFun := hop W (-θ)
  map_add' x y := by simp only [hop, map_add]; module
  map_smul' c x := by simp only [hop, map_smul, RingHom.id_apply]; module
  left_inv x := hop_undone W θ x
  right_inv x := by have h := hop_undone W (-θ) x; rwa [neg_neg] at h
  norm_map' x := hop_keeps W θ x

theorem walk_sub (W : Axis → Way E) (met : ℕ → Meeting E) (K : Axis → ℝ) (l : List SubStep) :
    ∀ (i : ℕ) (x y : E), walk W met K i l (x - y) = walk W met K i l x - walk W met K i l y := by
  induction l with
  | nil => intro i x y; rfl
  | cons s l ih =>
    intro i x y
    have h : hop (W s.axis) (s.size * K s.axis / 2) (x - y)
        = hop (W s.axis) (s.size * K s.axis / 2) x - hop (W s.axis) (s.size * K s.axis / 2) y := by
      simp only [hop, map_sub]; module
    rw [walk_cons, h, map_sub, ih]; rfl

theorem walk_keeps (W : Axis → Way E) (met : ℕ → Meeting E) (K : Axis → ℝ) (l : List SubStep) :
    ∀ (i : ℕ) (x : E), ‖walk W met K i l x‖ = ‖x‖ := by
  induction l with
  | nil => intro i x; rfl
  | cons s l ih => intro i x; rw [walk_cons, ih, (met i).keeps, hop_keeps]

/-- How much a map makes of the whole of a space does not hang on the states it is counted in. -/
theorem any_basis {ι : Type*} [Fintype ι] (b c : OrthonormalBasis ι ℂ D) (T : D →L[ℂ] E) :
    ∑ j, ‖T (c j)‖ ^ 2 = ∑ i, ‖T (b i)‖ ^ 2 := by
  classical
  have h : ∀ j, T (c j) = ∑ i, ⟪b i, c j⟫_ℂ • T (b i) := fun j => by
    conv_lhs => rw [← b.sum_repr (c j)]
    simp only [map_sum, map_smul, b.repr_apply_apply]
  have h1 : ∀ i k, ∑ j, ⟪c j, b i⟫_ℂ * ⟪b k, c j⟫_ℂ = if k = i then 1 else 0 := fun i k => by
    rw [← (orthonormal_iff_ite.mp b.orthonormal) k i, ← c.sum_inner_mul_inner (b k) (b i)]
    exact Finset.sum_congr rfl fun j _ => mul_comm _ _
  have h2 : ∑ j, ⟪T (c j), T (c j)⟫_ℂ = ∑ i, ⟪T (b i), T (b i)⟫_ℂ := by
    calc ∑ j, ⟪T (c j), T (c j)⟫_ℂ
        = ∑ j, ∑ i, ∑ k, (⟪c j, b i⟫_ℂ * ⟪b k, c j⟫_ℂ) * ⟪T (b i), T (b k)⟫_ℂ := by
          refine Finset.sum_congr rfl fun j _ => ?_
          rw [h j, sum_inner]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [inner_sum]
          refine Finset.sum_congr rfl fun k _ => ?_
          rw [inner_smul_left, inner_smul_right, inner_conj_symm, mul_assoc]
      _ = ∑ i, ∑ k, (∑ j, ⟪c j, b i⟫_ℂ * ⟪b k, c j⟫_ℂ) * ⟪T (b i), T (b k)⟫_ℂ := by
          rw [Finset.sum_comm]
          refine Finset.sum_congr rfl fun i _ => ?_
          rw [Finset.sum_comm]
          exact Finset.sum_congr rfl fun k _ => (Finset.sum_mul _ _ _).symm
      _ = ∑ i, ⟪T (b i), T (b i)⟫_ℂ := by simp [h1]
  have h3 : ∀ x : E, ⟪x, x⟫_ℂ = ((‖x‖ ^ 2 : ℝ) : ℂ) := fun x => by
    rw [inner_self_eq_norm_sq_to_K]; norm_cast
  simp only [h3] at h2
  exact_mod_cast h2

omit [InnerProductSpace ℂ E] in
/-- Two parts of a move, each within its own product, are together within the product of the sums. -/
theorem add_up {ι : Type*} [Fintype ι] (x y : ι → E) {A B a b : ℝ} (hA : 0 ≤ A) (hB : 0 ≤ B) (ha : 0 ≤ a)
    (hb : 0 ≤ b) (hx : ∑ j, ‖x j‖ ^ 2 ≤ A * B) (hy : ∑ j, ‖y j‖ ^ 2 ≤ a * b) :
    ∑ j, ‖y j + x j‖ ^ 2 ≤ (a + A) * (b + B) := by
  have h1 : ∑ j, ‖y j + x j‖ ^ 2 ≤ ∑ j, ‖y j‖ ^ 2 + 2 * ∑ j, ‖y j‖ * ‖x j‖ + ∑ j, ‖x j‖ ^ 2 := by
    rw [Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
    refine Finset.sum_le_sum fun j _ => ?_
    have h := norm_add_le (y j) (x j)
    have h0 := norm_nonneg (y j + x j)
    nlinarith
  have h2 : (∑ j, ‖y j‖ * ‖x j‖) ^ 2 ≤ (∑ j, ‖y j‖ ^ 2) * ∑ j, ‖x j‖ ^ 2 :=
    Finset.sum_mul_sq_le_sq_mul_sq _ _ _
  have h3 : (∑ j, ‖y j‖ ^ 2) * ∑ j, ‖x j‖ ^ 2 ≤ (a * b) * (A * B) :=
    mul_le_mul hy hx (by positivity) (by positivity)
  have h4 : ∑ j, ‖y j‖ * ‖x j‖ ≤ (a * B + A * b) / 2 := by
    refine (pow_le_pow_iff_left₀ (by positivity) (by positivity) two_ne_zero).mp ?_
    nlinarith [sq_nonneg (a * B - A * b)]
  nlinarith

/-- The up state and the down state of a two-part thing on each axis. -/
structure Ends (w : Axis → Way D) (e : Axis → OrthonormalBasis (Fin 2) ℂ D) : Prop where
  up : ∀ a, (w a).S (e a 0) = e a 0
  down : ∀ a, (w a).S (e a 1) = -e a 1

/-- **What a thing lacks of the top speed**, all told, over some of the axes: on each, the up state going forward and
the down state back. -/
def lacks (A : Finset Axis) (W : Axis → Way E) (met : ℕ → Meeting E) (e : Axis → OrthonormalBasis (Fin 2) ℂ D) (i : ℕ)
    (l : List SubStep) (J : D →L[ℂ] E) : ℝ :=
  ∑ a ∈ A, ((reach a l * ‖J (e a 0)‖ ^ 2 - speed W met a i l (J (e a 0)))
    + (reach a l * ‖J (e a 1)‖ ^ 2 + speed W met a i l (J (e a 1))))

/-- **The weight of a wave**: how far the hops turn it, each over its own size. -/
def weight (K : Axis → ℝ) : List SubStep → ℝ
  | [] => 0
  | s :: l => 4 * Real.sin (s.size * K s.axis / 2) ^ 2 / s.size + weight K l

theorem weight_sign (K : Axis → ℝ) (l : List SubStep) : 0 ≤ weight K l := by
  induction l with
  | nil => exact le_rfl
  | cons s l ih => rw [weight]; positivity

/-- What a thing lacks, hop by hop: how far its up state is from going up whole there, and its down state from going
down. -/
theorem lacks_cons (A : Finset Axis) (W : Axis → Way E) (met : ℕ → Meeting E)
    (e : Axis → OrthonormalBasis (Fin 2) ℂ D) (i : ℕ) (s : SubStep) (l : List SubStep) (J : D →L[ℂ] E) :
    lacks A W met e i (s :: l) J =
      (if s.axis ∈ A then (s.size : ℝ) / 4 * (‖(W s.axis).S (J (e s.axis 0)) - J (e s.axis 0)‖ ^ 2
        + ‖(W s.axis).S (J (e s.axis 1)) + J (e s.axis 1)‖ ^ 2) else 0)
        + lacks A W met e (i + 1) l ((met i).G.comp J) := by
  have h0 : ∀ x : E, ‖(W s.axis).S x + x‖ ^ 2 = 2 * (‖x‖ ^ 2 + (⟪x, (W s.axis).S x⟫_ℂ).re) := fun x => by
    have h := @norm_add_sq ℂ E _ _ _ ((W s.axis).S x) x
    rw [(W s.axis).keeps, way_symm] at h
    rw [h]
    simp only [RCLike.re_to_complex]
    ring
  have h1 : ∀ a, ((reach a (s :: l) * ‖J (e a 0)‖ ^ 2 - speed W met a i (s :: l) (J (e a 0)))
      + (reach a (s :: l) * ‖J (e a 1)‖ ^ 2 + speed W met a i (s :: l) (J (e a 1))))
      = (if s.axis = a then (s.size : ℝ) / 2 * ((‖J (e a 0)‖ ^ 2 - (⟪J (e a 0), (W a).S (J (e a 0))⟫_ℂ).re)
          + (‖J (e a 1)‖ ^ 2 + (⟪J (e a 1), (W a).S (J (e a 1))⟫_ℂ).re)) else 0)
        + ((reach a l * ‖((met i).G.comp J) (e a 0)‖ ^ 2 - speed W met a (i + 1) l (((met i).G.comp J) (e a 0)))
          + (reach a l * ‖((met i).G.comp J) (e a 1)‖ ^ 2 + speed W met a (i + 1) l (((met i).G.comp J) (e a 1)))) := by
    intro a
    simp only [reach, speed, ContinuousLinearMap.comp_apply, (met i).keeps]
    split <;> ring
  rw [lacks, Finset.sum_congr rfl fun a _ => h1 a, Finset.sum_add_distrib, Finset.sum_ite_eq, way_apart, h0, lacks]
  congr 1
  split <;> ring

theorem lacks_sign (A : Finset Axis) (W : Axis → Way E) (met : ℕ → Meeting E)
    (e : Axis → OrthonormalBasis (Fin 2) ℂ D) (l : List SubStep) :
    ∀ (i : ℕ) (J : D →L[ℂ] E), 0 ≤ lacks A W met e i l J := by
  induction l with
  | nil => intro i J; simp [lacks, reach, speed]
  | cons s l ih =>
    intro i J
    rw [lacks_cons]
    refine add_nonneg ?_ (ih (i + 1) ((met i).G.comp J))
    split <;> positivity

/-- How far a thing is moved from where the free beat moves it, over its two states: at most the wave's weight times
what the thing lacks on the axes the wave runs along. -/
theorem near_free (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D}
    {e : Axis → OrthonormalBasis (Fin 2) ℂ D} (he : Ends w e) (K : Axis → ℝ) {A : Finset Axis}
    (hA : ∀ a, a ∉ A → K a = 0) (l : List SubStep) :
    ∀ (i : ℕ) (J : D →L[ℂ] E) (b : OrthonormalBasis (Fin 2) ℂ D),
      ∑ j, ‖walk W met K i l (J (b j)) - walk W met 0 i l (J (free w K l (b j)))‖ ^ 2
        ≤ weight K l * lacks A W met e i l J := by
  induction l with
  | nil => intro i J b; simp [walk, free, weight]
  | cons s l ih =>
    intro i J b
    set θ := (s.size : ℝ) * K s.axis / 2 with hθ
    have h1 := ih (i + 1) ((met i).G.comp J) (b.map (hopTurn (w s.axis) θ))
    have h2 : ∀ j, (b.map (hopTurn (w s.axis) θ)) j = hop (w s.axis) θ (b j) := fun j => rfl
    simp only [h2, ContinuousLinearMap.comp_apply] at h1
    have h6 : ∀ u, ((W s.axis).S.comp J - J.comp (w s.axis).S) u = (W s.axis).S (J u) - J ((w s.axis).S u) :=
      fun u => rfl
    have h3 : ∀ j, walk W met K i (s :: l) (J (b j)) - walk W met 0 i (s :: l) (J (free w K (s :: l) (b j)))
        = walk W met K (i + 1) l ((met i).G (hop (W s.axis) θ (J (b j)) - J (hop (w s.axis) θ (b j))))
          + (walk W met K (i + 1) l ((met i).G (J (hop (w s.axis) θ (b j))))
            - walk W met 0 (i + 1) l ((met i).G (J (free w K l (hop (w s.axis) θ (b j)))))) := fun j => by
      rw [walk_cons, walk_cons, Pi.zero_apply, mul_zero, zero_div, hop_zero, ← hθ, map_sub, walk_sub,
        sub_add_sub_cancel]
      rfl
    have h4 : ∀ j, ‖walk W met K (i + 1) l ((met i).G (hop (W s.axis) θ (J (b j)) - J (hop (w s.axis) θ (b j))))‖ ^ 2
        = Real.sin θ ^ 2 * ‖((W s.axis).S.comp J - J.comp (w s.axis).S) (b j)‖ ^ 2 := fun j => by
      have h5 : hop (W s.axis) θ (J (b j)) - J (hop (w s.axis) θ (b j))
          = -((Complex.I * Real.sin θ) • ((W s.axis).S.comp J - J.comp (w s.axis).S) (b j)) := by
        simp only [h6, hop, map_sub, map_smul]; module
      rw [walk_keeps, (met i).keeps, h5, norm_neg, norm_smul, norm_mul, Complex.norm_I, one_mul, Complex.norm_real,
        Real.norm_eq_abs, mul_pow, sq_abs]
    simp only [h3]
    rw [weight, lacks_cons]
    refine add_up _ _ (weight_sign K l) (lacks_sign A W met e l _ _) (by positivity) (by split <;> positivity) h1 ?_
    simp only [h4]
    rw [← Finset.mul_sum, any_basis (e s.axis) b, Fin.sum_univ_two]
    simp only [h6, he.up, he.down, map_neg, sub_neg_eq_add]
    rw [← hθ]
    by_cases hn : θ = 0
    · rw [hn]; simp
    · have h7 : s.axis ∈ A := by
        by_contra h
        exact hn (by rw [hθ, hA _ h]; simp)
      have h8 : (s.size : ℝ) ≠ 0 := fun h => hn (by rw [hθ, h]; simp)
      rw [ite_eq_left h7]
      refine le_of_eq ?_
      field_simp

/-- The record's weight of a wave. -/
theorem record_weight (K : Axis → ℝ) :
    weight K StraightLine.beat = ∑ a, (16 * Real.sin (K a / 2) ^ 2 + 2 * Real.sin (K a) ^ 2) := by
  have h : ∀ x : ℝ, (2 : ℝ) * x / 2 = x := fun x => by ring
  simp only [weight, StraightLine.beat, StraightLine.frame, List.cons_append, List.nil_append, Fin.sum_univ_three,
    Nat.cast_one, Nat.cast_ofNat, one_mul, h]
  ring

/-- No wave weighs more than the far corner does, 48. -/
theorem weight_most (K : Axis → ℝ) : weight K StraightLine.beat ≤ 48 := by
  have h : ∀ x : ℝ, 16 * Real.sin (x / 2) ^ 2 + 2 * Real.sin x ^ 2 ≤ 16 := fun x => by
    have h1 : Real.sin x = 2 * Real.sin (x / 2) * Real.cos (x / 2) := by rw [← Real.sin_two_mul]; ring_nf
    have h2 := Real.sin_sq_add_cos_sq (x / 2)
    rw [h1]
    nlinarith [mul_nonneg (sq_nonneg (Real.cos (x / 2))) (sq_nonneg (Real.cos (x / 2)))]
  rw [record_weight, Fin.sum_univ_three]
  linarith [h (K 0), h (K 1), h (K 2)]

/-- **How far anything on any wave is moved from where the free beat moves it is bounded by what it lacks of light's
speed**, on the axes the wave runs along. On the record's beat, with any meetings. -/
theorem wave_costs (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D}
    {e : Axis → OrthonormalBasis (Fin 2) ℂ D} (he : Ends w e) (J : D →L[ℂ] E)
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (K : Axis → ℝ) {A : Finset Axis}
    (hA : ∀ a, a ∉ A → K a = 0) (b : OrthonormalBasis (Fin 2) ℂ D) :
    ∑ j, ‖walk W met K 0 StraightLine.beat (J (b j)) - J (free w K StraightLine.beat (b j))‖ ^ 2
      ≤ (∑ a, (16 * Real.sin (K a / 2) ^ 2 + 2 * Real.sin (K a) ^ 2)) * lacks A W met e 0 StraightLine.beat J := by
  have h := near_free W met he K hA StraightLine.beat 0 J b
  simpa only [held, record_weight] using h

/-- **Every one of the 35 has its cost.** If at one of the 36 points the walk holds no state closer than `g` to where
the free beat holds it, the point's weight times what the thing lacks is at least `4 (1 - cos g)`. -/
theorem gap_costs (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D} (hw : Two w)
    {e : Axis → OrthonormalBasis (Fin 2) ℂ D} (he : Ends w e) (J : D →L[ℂ] E) (hJ : ∀ u, ‖J u‖ = ‖u‖)
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (k : Axis → ℝ)
    (hk : k ∈ BeatNodes.nodeCodes.map BeatNodes.mom) {A : Finset Axis} (hA : ∀ a, a ∉ A → k a = 0) (g : ℝ)
    (gap : ∀ x, 2 * (1 - Real.cos g) * ‖x‖ ^ 2
      ≤ ‖walk W met k 0 StraightLine.beat x - ((HeldPatterns.beatTurn k).re : ℂ) • x‖ ^ 2) :
    4 * (1 - Real.cos g) ≤ (∑ a, (16 * Real.sin (k a / 2) ^ 2 + 2 * Real.sin (k a) ^ 2))
      * lacks A W met e 0 StraightLine.beat J := by
  have h1 := wave_costs W met he J held k hA (e 0)
  have h2 : ∀ u, free w k StraightLine.beat u = ((HeldPatterns.beatTurn k).re : ℂ) • u := by
    intro u
    obtain ⟨n, hn, rfl⟩ := List.mem_map.mp hk
    obtain ⟨i, -, hi⟩ := List.mem_flatMap.mp hn
    obtain ⟨h4, h5, h6⟩ := BeatNodes.nodes_are_nodes i n hi
    rw [free_is_wave hw]
    change act w (HeldPatterns.beatTurn (BeatNodes.mom n)) u = _
    rw [act, h4, h5, h6]
    simp
  simp only [h2, map_smul, Fin.sum_univ_two] at h1
  have h3 := gap (J (e 0 0))
  have h4 := gap (J (e 0 1))
  rw [hJ, (e 0).orthonormal.1] at h3 h4
  linarith

/-- **The cost of a point on one axis**: where the up and down states lack at most `ε` cells a beat on each axis the
point has a part along, it is lifted by no `g` with `2 (1 - cos g)` over its weight times the count of those axes
times `ε`. -/
theorem gap_costs_axis (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D} (hw : Two w)
    {e : Axis → OrthonormalBasis (Fin 2) ℂ D} (he : Ends w e) (J : D →L[ℂ] E) (hJ : ∀ u, ‖J u‖ = ‖u‖)
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (k : Axis → ℝ)
    (hk : k ∈ BeatNodes.nodeCodes.map BeatNodes.mom) {A : Finset Axis} (hA : ∀ a, a ∉ A → k a = 0) {ε : ℝ}
    (up : ∀ a ∈ A, 3 - ε ≤ speed W met a 0 StraightLine.beat (J (e a 0)))
    (down : ∀ a ∈ A, speed W met a 0 StraightLine.beat (J (e a 1)) ≤ -(3 - ε)) (g : ℝ)
    (gap : ∀ x, 2 * (1 - Real.cos g) * ‖x‖ ^ 2
      ≤ ‖walk W met k 0 StraightLine.beat x - ((HeldPatterns.beatTurn k).re : ℂ) • x‖ ^ 2) :
    2 * (1 - Real.cos g) ≤ (∑ a, (16 * Real.sin (k a / 2) ^ 2 + 2 * Real.sin (k a) ^ 2)) * (A.card * ε) := by
  have h1 := gap_costs W met hw he J hJ held k hk hA g gap
  have h4 : lacks A W met e 0 StraightLine.beat J ≤ 2 * (A.card * ε) := by
    have h5 : ∀ a i, ‖J (e a i)‖ ^ 2 = 1 := fun a i => by rw [hJ, (e a).orthonormal.1]; norm_num
    have h6 : ∀ a ∈ A, ((reach a StraightLine.beat * ‖J (e a 0)‖ ^ 2 - speed W met a 0 StraightLine.beat (J (e a 0)))
        + (reach a StraightLine.beat * ‖J (e a 1)‖ ^ 2 + speed W met a 0 StraightLine.beat (J (e a 1)))) ≤ 2 * ε :=
      fun a ha => by rw [h5, h5, record_reach]; linarith [up a ha, down a ha]
    refine (Finset.sum_le_sum h6).trans (le_of_eq ?_)
    rw [Finset.sum_const, nsmul_eq_mul]; ring
  have h2 := weight_sign k StraightLine.beat
  rw [record_weight] at h2
  linarith [mul_le_mul_of_nonneg_left h4 h2]

/-- **In one number**: where the up and down states lack at most `ε` cells a beat on each axis, no point is lifted by
a `g` with `1 - cos g` over `72 ε`. -/
theorem gap_costs_all (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D} (hw : Two w)
    {e : Axis → OrthonormalBasis (Fin 2) ℂ D} (he : Ends w e) (J : D →L[ℂ] E) (hJ : ∀ u, ‖J u‖ = ‖u‖)
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (k : Axis → ℝ)
    (hk : k ∈ BeatNodes.nodeCodes.map BeatNodes.mom) {ε : ℝ} (hε : 0 ≤ ε)
    (up : ∀ a, 3 - ε ≤ speed W met a 0 StraightLine.beat (J (e a 0)))
    (down : ∀ a, speed W met a 0 StraightLine.beat (J (e a 1)) ≤ -(3 - ε)) (g : ℝ)
    (gap : ∀ x, 2 * (1 - Real.cos g) * ‖x‖ ^ 2
      ≤ ‖walk W met k 0 StraightLine.beat x - ((HeldPatterns.beatTurn k).re : ℂ) • x‖ ^ 2) :
    1 - Real.cos g ≤ 72 * ε := by
  have h1 := gap_costs_axis W met hw he J hJ held k hk (A := Finset.univ) (fun a ha => absurd (Finset.mem_univ a) ha)
    (fun a _ => up a) (fun a _ => down a) g gap
  have h2 := weight_most k
  rw [record_weight] at h2
  rw [Finset.card_univ, Fintype.card_fin] at h1
  push_cast at h1
  linarith [mul_le_mul_of_nonneg_right h2 (by positivity : (0 : ℝ) ≤ 3 * ε)]

/-! ## Planted false forms -/

/- PLANTED FALSE (must fail): the top speed on two of the axes is enough.
theorem two_axes_planted (W : Axis → Way E) (met : ℕ → Meeting E) (w : Axis → Way D) (J : D →L[ℂ] E)
    (up : ∀ a u, a ≠ 2 → (w a).S u = u → speed W met a 0 StraightLine.beat (J u) = 3 * ‖J u‖ ^ 2)
    (down : ∀ a u, a ≠ 2 → (w a).S u = -u → speed W met a 0 StraightLine.beat (J u) = -(3 * ‖J u‖ ^ 2))
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (K : Axis → ℝ) (u : D) :
    walk W met K 0 StraightLine.beat (J u) = J (free w K StraightLine.beat u) := by
  with_reducible exact met_nothing W met w J up down held K u
-/

/- PLANTED FALSE (must fail): two cells a beat on each axis is enough.
theorem slower_planted (W : Axis → Way E) (met : ℕ → Meeting E) (w : Axis → Way D) (J : D →L[ℂ] E)
    (up : ∀ a u, (w a).S u = u → speed W met a 0 StraightLine.beat (J u) = 2 * ‖J u‖ ^ 2)
    (down : ∀ a u, (w a).S u = -u → speed W met a 0 StraightLine.beat (J u) = -(2 * ‖J u‖ ^ 2))
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (K : Axis → ℝ) (u : D) :
    walk W met K 0 StraightLine.beat (J u) = J (free w K StraightLine.beat u) := by
  with_reducible exact met_nothing W met w J up down held K u
-/

/- PLANTED FALSE (must fail): the thing need not be left as it is at the longest waves.
theorem not_held_planted (W : Axis → Way E) (met : ℕ → Meeting E) (w : Axis → Way D) (J : D →L[ℂ] E)
    (up : ∀ a u, (w a).S u = u → speed W met a 0 StraightLine.beat (J u) = 3 * ‖J u‖ ^ 2)
    (down : ∀ a u, (w a).S u = -u → speed W met a 0 StraightLine.beat (J u) = -(3 * ‖J u‖ ^ 2)) (K : Axis → ℝ)
    (u : D) : walk W met K 0 StraightLine.beat (J u) = J (free w K StraightLine.beat u) := by
  with_reducible exact met_nothing W met w J up down K u
-/

/- PLANTED FALSE (must fail): no state goes more than two cells a beat.
theorem reach_planted (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) (x : E) :
    speed W met a 0 StraightLine.beat x ≤ 2 * ‖x‖ ^ 2 := by
  have h := (top_iff_up W met a StraightLine.beat 0 x).1
  rw [record_reach] at h
  with_reducible exact h
-/

/- PLANTED FALSE (must fail): the speed is the level's slope the other way round.
theorem slope_planted (W : Axis → Way E) (met : ℕ → Meeting E) (a : Axis) (l : List SubStep) (i : ℕ) {ψ : ℝ → E}
    {ψ' : E} {ω : ℝ → ℝ} {ω' : ℝ} (hψ : HasDerivAt ψ ψ' 0) (hω : HasDerivAt ω ω' 0)
    (hlev : ∀ t, walk W met (only a t) i l (ψ t) = z (ω t) • ψ t) :
    -ω' * ‖ψ 0‖ ^ 2 = speed W met a i l (ψ 0) := by
  with_reducible exact level_slope W met a l i hψ hω hlev
-/

/- PLANTED FALSE (must fail): the up part of a hop turns the down part's way.
theorem halves_planted (W : Way E) (θ : ℝ) (x : E) :
    hop W θ x = z (-θ) • ((1 / 2 : ℂ) • (x + W.S x)) + z θ • ((1 / 2 : ℂ) • (x - W.S x)) := by
  with_reducible exact hop_halves W θ x
-/

/- PLANTED FALSE (must fail): two ways taken in the other order give the same.
theorem order_planted {a b c : Way D} (h : ∀ u, a.S (b.S u) = Complex.I • c.S u) (u : D) :
    b.S (a.S u) = Complex.I • c.S u := by
  with_reducible exact back_order h u
-/

/- PLANTED FALSE (must fail): one turn after another is done the other way round.
theorem turns_planted {w : Axis → Way D} (hw : Two w) (p q : StraightLine.Turn) (u : D) :
    act w (StraightLine.tmul p q) u = act w q (act w p u) := by
  with_reducible exact act_mul hw p q u
-/

/- PLANTED FALSE (must fail): a wave along an axis weighs a quarter of what it does.
theorem weight_planted (K : Axis → ℝ) :
    weight K StraightLine.beat = ∑ a, (4 * Real.sin (K a / 2) ^ 2 + 2 * Real.sin (K a) ^ 2) := by
  with_reducible exact record_weight K
-/

/- PLANTED FALSE (must fail): what a thing lacks on two of the axes pays for a wave that runs along the third as well.
theorem one_axis_planted (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D}
    {e : Axis → OrthonormalBasis (Fin 2) ℂ D} (he : Ends w e) (J : D →L[ℂ] E)
    (held : ∀ u, walk W met 0 0 StraightLine.beat (J u) = J u) (K : Axis → ℝ) {A : Finset Axis}
    (hA : ∀ a, a ∉ A → a ≠ 2 → K a = 0) (b : OrthonormalBasis (Fin 2) ℂ D) :
    ∑ j, ‖walk W met K 0 StraightLine.beat (J (b j)) - J (free w K StraightLine.beat (b j))‖ ^ 2
      ≤ (∑ a, (16 * Real.sin (K a / 2) ^ 2 + 2 * Real.sin (K a) ^ 2)) * lacks A W met e 0 StraightLine.beat J := by
  with_reducible exact wave_costs W met he J held K hA b
-/

/- PLANTED FALSE (must fail): the cost holds for a thing that the beat does not leave as it is at the longest waves.
theorem cost_not_held_planted (W : Axis → Way E) (met : ℕ → Meeting E) {w : Axis → Way D}
    {e : Axis → OrthonormalBasis (Fin 2) ℂ D} (he : Ends w e) (J : D →L[ℂ] E) (K : Axis → ℝ) {A : Finset Axis}
    (hA : ∀ a, a ∉ A → K a = 0) (b : OrthonormalBasis (Fin 2) ℂ D) :
    ∑ j, ‖walk W met K 0 StraightLine.beat (J (b j)) - J (free w K StraightLine.beat (b j))‖ ^ 2
      ≤ (∑ a, (16 * Real.sin (K a / 2) ^ 2 + 2 * Real.sin (K a) ^ 2)) * lacks A W met e 0 StraightLine.beat J := by
  with_reducible exact wave_costs W met he J rfl K hA b
-/

end

end CIRISHolon.MeetsNothing
