/-
CIRISHolon.RentOffOrigin: what a pumped state pays (paper 8, Thm t:main (c)).

A thing at momentum `k` carries a flavour vector `f`. Over a beat it is turned about `z` by
`δ Φ(k)` (`StraightLine.Phi`) and then read about the unit axis `n` with keep `e`: the beat is
`Contact.beat n e (δ Φ(k))`. The pump then puts back the share `a` of what is missing,
`f ↦ f + a (n - f)`, so one pumped beat is `f ↦ (1 - a) M f + a n` (`pumpedBeat`, `pumpedBeat_eq_pump`).
The rent of a beat is what the pump adds, `a (1 - ρ)` with `ρ = (M f) · n` the share before the pump
(`WordCost.rent`).

PROVED, for a unit axis with `0 < |n · z| < 1`, `0 < e < 1` and `0 < a < 1`:

  * `rent_zero_where_left_alone`  At a momentum with `δ Φ(k) ∈ 2πℤ`, a state started at `n` is `n` at
                                  every beat, holds the share `1` and pays rent `0` at every beat.
  * `beat_shortens`               At any other momentum `|M n| < 1` (`ReadEdges.read_rot_shrinks`).
  * `rent_pos_where_turned`       There the pumped beat has exactly one fixed point `f_ss`, every start
                                  converges to it, `ρ_ss = f_ss · n < 1`, and its rent is
                                  `a (1 - ρ_ss) / (1 - a) > 0`; the rent from every start converges to that
                                  value, and a state started at `n` pays a positive rent at every beat.
  * `rent_origin`                 The two on the zone: at the origin the rent is `0` for every `δ`; for
                                  `0 < δ` and `30 δ < 2π` every other momentum pays.

Lengths are squared lengths, `Read.dot f f`.

NOT IN THIS FILE. The size of `ρ_ss` (a run, RENT-CUT-1).
-/
import CIRISHolon.Contact
import CIRISHolon.ReadEdges
import CIRISHolon.WordCost
import Mathlib.Analysis.SpecificLimits.Basic
import Mathlib.LinearAlgebra.FiniteDimensional.Basic

namespace CIRISHolon.RentOffOrigin

open CIRISHolon.Read CIRISHolon.Contact Filter Topology

/-- One pumped beat: the beat `M = Contact.beat n e φ` and then the pump, `f ↦ (1 - a) M f + a n`. -/
noncomputable def pumpedBeat (n : Vec) (e φ a : ℝ) (f : Vec) : Vec :=
  (1 - a) • beat n e φ f + a • n

/-- The rent of the pumped beat that starts from `f`: what the pump adds, with the share read before
the pump. -/
noncomputable def beatRent (n : Vec) (e φ a : ℝ) (f : Vec) : ℝ :=
  WordCost.rent a (dot (beat n e φ f) n)

/-- The pumped beat is the beat and then the pump `f ↦ f + a (n - f)`. -/
theorem pumpedBeat_eq_pump (n : Vec) (e φ a : ℝ) (f : Vec) :
    pumpedBeat n e φ a f = beat n e φ f + a • (n - beat n e φ f) := by
  unfold pumpedBeat
  module

/-! ## The inner product -/

theorem dot_comm' (v w : Vec) : dot v w = dot w v := by
  simp only [dot]
  ring

theorem dot_self_nonneg (v : Vec) : 0 ≤ dot v v := by
  simp only [dot]
  nlinarith [mul_self_nonneg (v 0), mul_self_nonneg (v 1), mul_self_nonneg (v 2)]

theorem sq_le_dot_self (v : Vec) (i : Fin 3) : v i ^ 2 ≤ dot v v := by
  have h0 := sq_nonneg (v 0)
  have h1 := sq_nonneg (v 1)
  have h2 := sq_nonneg (v 2)
  simp only [dot]
  fin_cases i <;> simp <;> nlinarith

theorem eq_zero_of_dot_self (v : Vec) (h : dot v v ≤ 0) : v = 0 := by
  funext i
  have := sq_le_dot_self v i
  have h2 : v i ^ 2 = 0 := le_antisymm (this.trans h) (sq_nonneg _)
  simpa using h2

/-- `|v - w|² = |v|² - 2 v · w + |w|²`. -/
theorem dot_sub_self (v w : Vec) : dot (v - w) (v - w) = dot v v - 2 * dot v w + dot w w := by
  simp only [dot, Pi.sub_apply]
  ring

/-- `2 v · w ≤ |v|² + |w|²`. -/
theorem two_dot_le (v w : Vec) : 2 * dot v w ≤ dot v v + dot w w := by
  have := dot_self_nonneg (v - w)
  rw [dot_sub_self] at this
  linarith

theorem dot_smul_self (c : ℝ) (v : Vec) : dot (c • v) (c • v) = c ^ 2 * dot v v := by
  simp only [dot, Pi.smul_apply, smul_eq_mul]
  ring

/-! ## The beat as a linear map -/

/-- The beat is linear. -/
noncomputable def beatLin (n : Vec) (e φ : ℝ) : Vec →ₗ[ℝ] Vec where
  toFun := beat n e φ
  map_add' := fun v w => by
    funext i
    fin_cases i <;> simp [beat, Read.read, dot, turnZ] <;> ring
  map_smul' := fun c v => by
    funext i
    fin_cases i <;> simp [beat, Read.read, dot, turnZ] <;> ring

theorem beatLin_apply (n : Vec) (e φ : ℝ) (f : Vec) : beatLin n e φ f = beat n e φ f := rfl

theorem beat_sub (n : Vec) (e φ : ℝ) (f g : Vec) :
    beat n e φ (f - g) = beat n e φ f - beat n e φ g := (beatLin n e φ).map_sub f g

/-- The beat is continuous. -/
theorem continuous_beat (n : Vec) (e φ : ℝ) : Continuous (beat n e φ) := by
  have h : ∀ i, Continuous (fun f => turnZ φ f i) := by
    intro i
    fin_cases i <;> simp [turnZ] <;> fun_prop
  have h0 := h 0
  have h1 := h 1
  have h2 := h 2
  refine continuous_pi (fun i => ?_)
  have hi := h i
  simp only [beat, Read.read, dot]
  fun_prop

/-- The turn of `Contact` is the turn of `ReadEdges`. -/
theorem turnZ_eq_rotZ (φ : ℝ) (v : Vec) : turnZ φ v = ReadEdges.rotZ φ v := by
  funext i
  fin_cases i <;> rfl

section Pumped

variable {n : Vec} (hn : dot n n = 1) {e a φ : ℝ} (he0 : 0 < e) (he1 : e < 1) (ha0 : 0 < a)
  (ha1 : a < 1)
include hn he0 he1

/-- **The turned axis comes back short** (paper 8, Thm (a), second half): `|M n| < 1` where the turn
does not close. -/
theorem beat_shortens (hz0 : 0 < |n 2|) (hz1 : |n 2| < 1) (hφ : Real.cos φ ≠ 1) :
    dot (beat n e φ n) (beat n e φ n) < 1 := by
  have h2 : 0 < n 2 ^ 2 := by rw [← sq_abs]; positivity
  have h2' : n 2 ^ 2 < 1 := by rw [← sq_abs]; nlinarith
  have := ReadEdges.read_rot_shrinks n hn h2 h2' e φ (by nlinarith) hφ
  rwa [← turnZ_eq_rotZ] at this

include ha0 ha1

omit ha0 ha1 in
/-- Two pumped states come together: their distance shrinks by `1 - a` a beat. -/
theorem pumpedBeat_dist (f g : Vec) :
    dot (pumpedBeat n e φ a f - pumpedBeat n e φ a g) (pumpedBeat n e φ a f - pumpedBeat n e φ a g)
      ≤ (1 - a) ^ 2 * dot (f - g) (f - g) := by
  have h : pumpedBeat n e φ a f - pumpedBeat n e φ a g = (1 - a) • beat n e φ (f - g) := by
    rw [beat_sub]
    unfold pumpedBeat
    module
  rw [h, dot_smul_self]
  exact mul_le_mul_of_nonneg_left (beat_contracts n hn e he0.le he1.le φ _) (sq_nonneg _)

/-- The pumped beat has a fixed point. -/
theorem exists_held : ∃ s, pumpedBeat n e φ a s = s := by
  have hinj : Function.Injective ((LinearMap.id : Vec →ₗ[ℝ] Vec) - (1 - a) • beatLin n e φ) := by
    rw [← LinearMap.ker_eq_bot, LinearMap.ker_eq_bot']
    intro f hf
    have hf' : f = (1 - a) • beat n e φ f := sub_eq_zero.mp hf
    have h1 : dot f f = (1 - a) ^ 2 * dot (beat n e φ f) (beat n e φ f) := by
      conv_lhs => rw [hf']
      exact dot_smul_self _ _
    have h2 := beat_contracts n hn e he0.le he1.le φ f
    have h3 := dot_self_nonneg f
    have h4 : (1 - a) ^ 2 < 1 := by nlinarith
    apply eq_zero_of_dot_self
    nlinarith [mul_le_mul_of_nonneg_left h2 (sq_nonneg (1 - a))]
  obtain ⟨s, hs⟩ := (LinearMap.injective_iff_surjective.mp hinj) (a • n)
  refine ⟨s, ?_⟩
  have hs' : s - (1 - a) • beat n e φ s = a • n := hs
  unfold pumpedBeat
  rw [← hs']
  abel

/-- It has only one. -/
theorem held_unique {s g : Vec} (hs : pumpedBeat n e φ a s = s) (hg : pumpedBeat n e φ a g = g) :
    g = s := by
  have h := pumpedBeat_dist hn he0 he1 (a := a) (φ := φ) g s
  rw [hs, hg] at h
  have h3 := dot_self_nonneg (g - s)
  have h4 : (1 - a) ^ 2 < 1 := by nlinarith
  exact sub_eq_zero.mp (eq_zero_of_dot_self _ (by nlinarith))

/-- Every start converges to it. -/
theorem tendsto_held {s : Vec} (hs : pumpedBeat n e φ a s = s) (f : Vec) :
    Tendsto (fun t : ℕ => (pumpedBeat n e φ a)^[t] f) atTop (𝓝 s) := by
  have hb : ∀ t : ℕ, dot ((pumpedBeat n e φ a)^[t] f - s) ((pumpedBeat n e φ a)^[t] f - s)
      ≤ ((1 - a) ^ 2) ^ t * dot (f - s) (f - s) := by
    intro t
    induction t with
    | zero => simp
    | succ t ih =>
      rw [Function.iterate_succ_apply']
      have h := pumpedBeat_dist hn he0 he1 (a := a) (φ := φ) ((pumpedBeat n e φ a)^[t] f) s
      rw [hs] at h
      calc _ ≤ _ := h
        _ ≤ (1 - a) ^ 2 * (((1 - a) ^ 2) ^ t * dot (f - s) (f - s)) :=
            mul_le_mul_of_nonneg_left ih (sq_nonneg _)
        _ = _ := by ring
  have hlim : Tendsto (fun t : ℕ => Real.sqrt (((1 - a) ^ 2) ^ t * dot (f - s) (f - s))) atTop
      (𝓝 0) := by
    have h := (tendsto_pow_atTop_nhds_zero_of_lt_one (sq_nonneg (1 - a))
      (by nlinarith : (1 - a) ^ 2 < 1)).mul_const (dot (f - s) (f - s))
    simpa [Function.comp_def] using (Real.continuous_sqrt.tendsto _).comp h
  rw [tendsto_pi_nhds]
  intro i
  rw [tendsto_iff_norm_sub_tendsto_zero]
  refine squeeze_zero (fun _ => norm_nonneg _) (fun t => ?_) hlim
  rw [Real.norm_eq_abs]
  exact Real.abs_le_sqrt ((sq_le_dot_self _ i).trans (hb t))

omit he0 he1 in
/-- What one pumped beat does to a length: `|P f|² ≤ (1 - a) |M f|² + a`. -/
theorem pumpedBeat_length (f : Vec) :
    dot (pumpedBeat n e φ a f) (pumpedBeat n e φ a f)
      ≤ (1 - a) * dot (beat n e φ f) (beat n e φ f) + a := by
  have h : dot (pumpedBeat n e φ a f) (pumpedBeat n e φ a f)
      = (1 - a) ^ 2 * dot (beat n e φ f) (beat n e φ f)
        + 2 * (a * (1 - a)) * dot (beat n e φ f) n + a ^ 2 * dot n n := by
    simp only [pumpedBeat, dot, Pi.add_apply, Pi.smul_apply, smul_eq_mul]
    ring
  have h1 := two_dot_le (beat n e φ f) n
  have h2 : 0 ≤ a * (1 - a) := mul_nonneg ha0.le (sub_nonneg.mpr ha1.le)
  rw [hn] at h h1
  nlinarith [mul_le_mul_of_nonneg_left h1 h2]

/-- **The held share is below one** where the turn does not close. -/
theorem held_share_lt_one (hz0 : 0 < |n 2|) (hz1 : |n 2| < 1) (hφ : Real.cos φ ≠ 1) {s : Vec}
    (hs : pumpedBeat n e φ a s = s) : dot s n < 1 := by
  have hle := pumpedBeat_length hn ha0 ha1 (e := e) (φ := φ) s
  rw [hs] at hle
  have hc := beat_contracts n hn e he0.le he1.le φ s
  have hq : dot s s ≤ 1 := by nlinarith [mul_le_mul_of_nonneg_left hc (sub_nonneg.mpr ha1.le)]
  have h2 := two_dot_le s n
  rw [hn] at h2
  refine lt_of_le_of_ne (by linarith) (fun h1 => ?_)
  have hsn : s = n := by
    apply sub_eq_zero.mp
    apply eq_zero_of_dot_self
    rw [dot_sub_self, h1, hn]
    linarith
  rw [hsn, hn] at hle
  have := beat_shortens hn he0 he1 hz0 hz1 hφ
  nlinarith

omit he0 he1 ha0 in
/-- The rent of the held state is the pump's throughput, `a (1 - ρ_ss) / (1 - a)`
(`WordCost.rent_is_throughput`). -/
theorem held_rent {s : Vec} (hs : pumpedBeat n e φ a s = s) :
    beatRent n e φ a s = a * (1 - dot s n) / (1 - a) := by
  have h : dot s n = WordCost.pumped a (dot (beat n e φ s) n) := by
    have h1 : dot (pumpedBeat n e φ a s) n = (1 - a) * dot (beat n e φ s) n + a * dot n n := by
      simp only [pumpedBeat, dot, Pi.add_apply, Pi.smul_apply, smul_eq_mul]
      ring
    rw [hs, hn] at h1
    rw [h1, WordCost.pumped]
    ring
  rw [beatRent, WordCost.rent_is_throughput a _ ha1.ne, ← h]

/-- A state started at the axis pays at every beat, where the turn does not close. -/
theorem rent_pos_from_axis (hz0 : 0 < |n 2|) (hz1 : |n 2| < 1) (hφ : Real.cos φ ≠ 1) (t : ℕ) :
    0 < beatRent n e φ a ((pumpedBeat n e φ a)^[t] n) := by
  have hM : ∀ t : ℕ, dot (beat n e φ ((pumpedBeat n e φ a)^[t] n))
      (beat n e φ ((pumpedBeat n e φ a)^[t] n)) < 1 := by
    intro t
    induction t with
    | zero => exact beat_shortens hn he0 he1 hz0 hz1 hφ
    | succ t ih =>
      rw [Function.iterate_succ_apply']
      have h1 := pumpedBeat_length hn ha0 ha1 (e := e) (φ := φ) ((pumpedBeat n e φ a)^[t] n)
      have h2 := beat_contracts n hn e he0.le he1.le φ
        (pumpedBeat n e φ a ((pumpedBeat n e φ a)^[t] n))
      nlinarith
  have h1 := two_dot_le (beat n e φ ((pumpedBeat n e φ a)^[t] n)) n
  have h2 := hM t
  rw [hn] at h1
  exact mul_pos ha0 (by linarith)

end Pumped

/-! ## The theorem -/

/-- **Where the read leaves the state alone it costs nothing to hold** (paper 8, Thm t:main (c), first
half). At a momentum with `δ Φ(k) ∈ 2πℤ`, for every keep and every pump, a state started at `n` is `n`
at every beat; the rent of every beat is `0`, and so is `a (1 - f · n)` with `f` the state itself. -/
theorem rent_zero_where_left_alone (n : Vec) (hn : dot n n = 1) (e a δ : ℝ)
    (k : StraightLine.Axis → ℝ)
    (hk : ∃ m : ℤ, (m : ℝ) * (2 * Real.pi) = δ * StraightLine.Phi k) (t : ℕ) :
    (pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] n = n ∧
      beatRent n e (δ * StraightLine.Phi k) a
        ((pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] n) = 0 ∧
      a * (1 - dot ((pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] n) n) = 0 := by
  have hc : Real.cos (δ * StraightLine.Phi k) = 1 := (Real.cos_eq_one_iff _).mpr hk
  have hM : beat n e (δ * StraightLine.Phi k) n = n :=
    (beat_keeps_axis_iff n hn e _).mpr ((turnZ_fixes_iff _ _).mpr (Or.inl hc))
  have hP : pumpedBeat n e (δ * StraightLine.Phi k) a n = n := by
    unfold pumpedBeat
    rw [hM]
    module
  have ht : (pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] n = n := Function.iterate_fixed hP t
  refine ⟨ht, ?_, ?_⟩
  · rw [ht, beatRent, hM, hn, WordCost.free_mode_rent]
  · rw [ht, hn, sub_self, mul_zero]

/-- **Everywhere else it pays** (paper 8, Thm t:main (c), second half, with (a)'s `|M n| < 1`). At a
momentum with `δ Φ(k) ∉ 2πℤ`, for a unit axis with `0 < |n · z| < 1`, `0 < e < 1` and `0 < a < 1`:
`|M n| < 1`; the pumped beat has exactly one fixed point `s`; every start converges to `s`;
`ρ_ss = s · n < 1`; the rent of the held state is `a (1 - ρ_ss) / (1 - a)`, which is positive; the rent
from every start converges to it; and a state started at `n` pays a positive rent at every beat. -/
theorem rent_pos_where_turned (n : Vec) (hn : dot n n = 1) (hz0 : 0 < |n 2|) (hz1 : |n 2| < 1)
    (e a δ : ℝ) (he0 : 0 < e) (he1 : e < 1) (ha0 : 0 < a) (ha1 : a < 1)
    (k : StraightLine.Axis → ℝ)
    (hk : ¬ ∃ m : ℤ, (m : ℝ) * (2 * Real.pi) = δ * StraightLine.Phi k) :
    dot (beat n e (δ * StraightLine.Phi k) n) (beat n e (δ * StraightLine.Phi k) n) < 1 ∧
    ∃ s : Vec, pumpedBeat n e (δ * StraightLine.Phi k) a s = s ∧
      (∀ g, pumpedBeat n e (δ * StraightLine.Phi k) a g = g → g = s) ∧
      (∀ f, Tendsto (fun t : ℕ => (pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] f) atTop (𝓝 s)) ∧
      dot s n < 1 ∧
      beatRent n e (δ * StraightLine.Phi k) a s = a * (1 - dot s n) / (1 - a) ∧
      0 < a * (1 - dot s n) / (1 - a) ∧
      (∀ f, Tendsto (fun t : ℕ => beatRent n e (δ * StraightLine.Phi k) a
        ((pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] f)) atTop
        (𝓝 (a * (1 - dot s n) / (1 - a)))) ∧
      (∀ t : ℕ, 0 < beatRent n e (δ * StraightLine.Phi k) a
        ((pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] n)) := by
  have hc : Real.cos (δ * StraightLine.Phi k) ≠ 1 := fun h => hk ((Real.cos_eq_one_iff _).mp h)
  obtain ⟨s, hs⟩ := exists_held hn he0 he1 ha0 ha1 (φ := δ * StraightLine.Phi k)
  have hlt := held_share_lt_one hn he0 he1 ha0 ha1 hz0 hz1 hc hs
  have hrent := held_rent hn ha1 hs
  have hcont : Continuous (beatRent n e (δ * StraightLine.Phi k) a) := by
    have h1 : Continuous (beat n e (δ * StraightLine.Phi k)) :=
      continuous_beat n e _
    unfold beatRent WordCost.rent dot
    fun_prop
  refine ⟨beat_shortens hn he0 he1 hz0 hz1 hc, s, hs,
    fun g hg => held_unique hn he0 he1 ha0 ha1 hs hg, tendsto_held hn he0 he1 ha0 ha1 hs, hlt, hrent,
    div_pos (mul_pos ha0 (by linarith)) (by linarith), fun f => ?_,
    rent_pos_from_axis hn he0 he1 ha0 ha1 hz0 hz1 hc⟩
  rw [← hrent]
  exact (hcont.tendsto s).comp (tendsto_held hn he0 he1 ha0 ha1 hs f)

/-- **On the zone the origin alone costs nothing.** At the origin (`cos k_a = 1` on every axis) the
rent of a state started at `n` is `0` at every beat, for every `δ`; with `0 < δ` and `30 δ < 2π`, a
state started at `n` at any other momentum pays a positive rent at every beat. -/
theorem rent_origin (n : Vec) (hn : dot n n = 1) (hz0 : 0 < |n 2|) (hz1 : |n 2| < 1)
    (e a : ℝ) (he0 : 0 < e) (he1 : e < 1) (ha0 : 0 < a) (ha1 : a < 1) (k : StraightLine.Axis → ℝ) :
    ((∀ b, Real.cos (k b) = 1) → ∀ (δ : ℝ) (t : ℕ), beatRent n e (δ * StraightLine.Phi k) a
        ((pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] n) = 0) ∧
    (¬ (∀ b, Real.cos (k b) = 1) → ∀ δ : ℝ, 0 < δ → δ * 30 < 2 * Real.pi → ∀ t : ℕ,
      0 < beatRent n e (δ * StraightLine.Phi k) a
        ((pumpedBeat n e (δ * StraightLine.Phi k) a)^[t] n)) := by
  constructor
  · intro h δ t
    refine (rent_zero_where_left_alone n hn e a δ k ⟨0, ?_⟩ t).2.1
    rw [(StraightLine.Phi_eq_zero_iff k).mpr h]
    simp
  · intro h δ hδ hδ' t
    have h2 : n 2 ^ 2 < 1 := by rw [← sq_abs]; nlinarith [abs_nonneg (n 2)]
    have hk : ¬ ∃ m : ℤ, (m : ℝ) * (2 * Real.pi) = δ * StraightLine.Phi k := fun hm =>
      h ((ReadEdges.left_alone_iff_origin n hn h2 e δ hδ hδ' k).mp
        ((ReadEdges.read_rot_fixed_iff n hn h2 e _).mpr hm))
    obtain ⟨-, s, -, -, -, -, -, -, -, hpos⟩ :=
      rent_pos_where_turned n hn hz0 hz1 e a δ he0 he1 ha0 ha1 k hk
    exact hpos t

end CIRISHolon.RentOffOrigin
