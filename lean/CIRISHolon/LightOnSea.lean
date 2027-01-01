/-
# On a filled sea, what keeps up with light has one weight on every wave

`LightLine.lean` and `MeetsNothing.lean` hold for a thing made of any finite number of walkers. This file is about a
field on a sea: any state at all that a beat and a place leave alone, empty, filled, or full of things that meet.

## PROVED

1. NOTHING IS AHEAD OF LIGHT, SO WHAT KEEPS UP IS AT ONE PLACE. The field adds one thing to the sea at a place, and its
   other half takes one out there (`Field`). Carry both on by any number of beats: with what they do at any place ahead
   of light's they have nothing in common (`none_ahead`). `kept` is the part of a state that a beat carries just `v`
   places, for good, and it is the state's mean as seen going along with light (`kept_goes`, `kept_is_mean`). So what
   the field adds and what it takes, as far as they keep up, have nothing in common at any two places (`one_place`).
2. IT HAS ONE WEIGHT ON EVERY WAVE. Build a packet of the field from waves of any length. The share of it that keeps up
   with light for good, what is added and what is taken together, is the same for every packet (`one_weight`). So on
   every wave there are states of the field that a beat turns as it turns that wave at light's speed, and they hold that
   same share (`every_wave`).
3. LIFT ONE WAVE, AND NOTHING KEEPS UP. Where at one wave all that the field adds stands off light's line, and all that
   it takes does, no part of the field goes at light's speed for good (`lifted_then_none`).
4. THIS IS SO FOR EVERY LOCAL RULE ON EVERY SEA. Let a beat carry what is built from the places up to `y` at most `v`
   places on, and let it anticommute with the field ahead of it (`Rule`). Then the field is one of these
   (`rule_field`). How things meet within a place is left free, in form and in strength.
5. ON THE RECORD'S LINE. A beat is three cells, and light's own line meets the slow ones at the five waves `j pi / 3`,
   where a beat turns both by `1` or by `-1` (`record_points`). Lift one of the five, on any sea and by any local rule,
   and no part of the field goes at one cell a frame for good (`sea_then_none`).
6. THE FREE LINE HAS IT ALL. Where nothing is met the whole field keeps up (`free_keeps`).

## WHAT THIS DOES NOT GIVE

* By how much light falls short. This is about what goes at just the top speed. What a gap costs light on a sea,
  whatever share of the field light is, is in `conformance/unify/LIGHT_LINE_NOTE.md`, section 5, with its check
  `least.mjs`.
* The points off light's own axes. The line here is one axis, endless, and the field at a place is the sum over the
  plane there. Its waves run along the axis, and fifteen of the record's 35 slow points stand on the three axes.
* That a meeting lifts one of the five. It says what follows where one is lifted.

## RELATIONAL

What goes at the top speed is the same thing on every wave. A rule that tells one wave from another takes light from
all of them.

## CREDIT

The mean that leaves only what stays: J. von Neumann's ergodic theorem (1932), as Mathlib has it. That a field whose
anticommutator is local has a propagator analytic in the wave, whatever it meets and whatever the sea: Y. Shamir,
arXiv:hep-lat/9306023 and arXiv:hep-lat/9307002 (1993), who brings the doubling theorem of Nielsen and Ninomiya to
theories that meet. That a speed limit in a lattice model bounds the weight of a state in that propagator: Dutta
Chowdhury, Hartnoll and Hebbar, arXiv:2510.18950 (2025). What goes at the top speed in circuits of gates is handed on
whole: B. Bertini, P. Kos and T. Prosen, arXiv:1909.07410. The five points: `BeatNodes.lean`; for a finite number of
walkers, `LightLine.record_line`.
-/
import Mathlib

namespace CIRISHolon.LightOnSea

open scoped InnerProductSpace ComplexConjugate Topology
open Filter

noncomputable section

variable {H : Type*} [NormedAddCommGroup H] [InnerProductSpace ℂ H]

/-- **A field on a sea.** `V` is a beat and `T` one place along the line, on the states of everything there is; the sea
is a state both leave alone. `p` is what the field adds to the sea at the first place, `q` what it takes from it there.
The field as it stands at a place and the field carried on by `n` beats know nothing of each other where the place is
more than `v n` ahead. -/
structure Field (V T : H ≃ₗᵢ[ℂ] H) (p q : H) (v : ℤ) : Prop where
  alike : Commute V T
  cone : ∀ (n : ℕ) (x : ℤ), v * n < x → ⟪(T ^ x) p, (V ^ n) p⟫_ℂ + conj ⟪(T ^ x) q, (V ^ n) q⟫_ℂ = 0

/-- A beat, seen from a place that goes along with light. -/
def along (V T : H ≃ₗᵢ[ℂ] H) (v : ℤ) : H ≃ₗᵢ[ℂ] H := T ^ (-v) * V

/-- The states that keep up with light for good: a beat carries them `v` places and does nothing else. -/
abbrev Keeps (V T : H ≃ₗᵢ[ℂ] H) (v : ℤ) : Submodule ℂ H :=
  ((along V T v : H ≃ₗᵢ[ℂ] H) : H →L[ℂ] H).eqLocus (1 : H →L[ℂ] H)

theorem keeps_iff (V T : H ≃ₗᵢ[ℂ] H) (v : ℤ) (x : H) : x ∈ Keeps V T v ↔ V x = (T ^ v) x := by
  have h : x ∈ Keeps V T v ↔ along V T v x = x := Iff.rfl
  rw [h, along, LinearIsometryEquiv.coe_mul, Function.comp_apply, zpow_neg, LinearIsometryEquiv.coe_inv,
    LinearIsometryEquiv.symm_apply_eq]

/-- All that comes of the field's own state: it, moved any number of places and carried on by any number of beats, sums
of these, and what such sums come as near to as one asks. -/
def Own (V T : H ≃ₗᵢ[ℂ] H) (p : H) : Submodule ℂ H :=
  (Submodule.span ℂ {u | ∃ (n : ℕ) (x : ℤ), u = (V ^ n) ((T ^ x) p)}).topologicalClosure

variable [CompleteSpace H]

/-- The part of a state that keeps up with light for good. -/
def kept (V T : H ≃ₗᵢ[ℂ] H) (v : ℤ) (x : H) : H := (Keeps V T v).starProjection x

theorem kept_goes (V T : H ≃ₗᵢ[ℂ] H) (v : ℤ) (x : H) : V (kept V T v x) = (T ^ v) (kept V T v x) :=
  (keeps_iff V T v _).mp (Submodule.starProjection_apply_mem _ _)

/-- It is what is left of the state on average, seen from a place that goes along with light. -/
theorem kept_is_mean (V T : H ≃ₗᵢ[ℂ] H) (v : ℤ) (x : H) :
    Tendsto (fun N : ℕ => (N : ℂ)⁻¹ • ∑ n ∈ Finset.range N, (along V T v ^ n) x) atTop (𝓝 (kept V T v x)) := by
  have h := ContinuousLinearMap.tendsto_birkhoffAverage_orthogonalProjection
    ((along V T v : H ≃ₗᵢ[ℂ] H) : H →L[ℂ] H) (along V T v).toLinearIsometry.norm_toContinuousLinearMap_le x
  refine h.congr fun N => ?_
  rw [birkhoffAverage, birkhoffSum]
  refine congrArg _ (Finset.sum_congr rfl fun n _ => ?_)
  rw [id_eq]
  have h1 : ∀ m : ℕ, ∀ y, (along V T v ^ m) y = (along V T v)^[m] y := by
    intro m
    induction m with
    | zero => intro y; rfl
    | succ m ih => intro y; rw [pow_succ, Function.iterate_succ_apply, ← ih]; rfl
  exact (h1 n x).symm

/-- The part that keeps up with light of anything built from the field's own state is one of the field's own. -/
theorem kept_own {V T : H ≃ₗᵢ[ℂ] H} (h : Commute V T) (v : ℤ) (p : H) {ι : Type*} (s : Finset ι) (c : ι → ℂ)
    (place : ι → ℤ) : kept V T v (∑ i ∈ s, c i • (T ^ place i) p) ∈ Own V T p := by
  refine (Submodule.isClosed_topologicalClosure _).mem_of_tendsto (kept_is_mean V T v _)
    (Filter.Eventually.of_forall fun N => ?_)
  refine Submodule.smul_mem _ _ (Submodule.sum_mem _ fun n _ => ?_)
  rw [map_sum]
  refine Submodule.sum_mem _ fun i _ => ?_
  rw [map_smul]
  refine Submodule.smul_mem _ _ (Submodule.le_topologicalClosure _ (Submodule.subset_span ⟨n, place i - v * n, ?_⟩))
  have h1 : along V T v ^ n * T ^ place i = V ^ n * T ^ (place i - v * n) := by
    rw [along, ((h.symm.zpow_left (-v))).mul_pow, ← zpow_natCast (T ^ (-v)), ← zpow_mul, neg_mul,
      (((h.symm.zpow_left _).pow_right n)).eq, mul_assoc, ← zpow_add]
    congr 2; ring
  exact congrArg (fun S : H ≃ₗᵢ[ℂ] H => S p) h1

/-- Carried a place along, the part that keeps up is the part of what was carried. -/
theorem kept_moves {V T : H ≃ₗᵢ[ℂ] H} (h : Commute V T) (v x : ℤ) (u : H) :
    kept V T v ((T ^ x) u) = (T ^ x) (kept V T v u) := by
  have h1 : ∀ (y : ℤ) {w : H}, w ∈ Keeps V T v → (T ^ y) w ∈ Keeps V T v := by
    intro y w hw
    rw [keeps_iff] at hw ⊢
    have h2 : V * T ^ y = T ^ y * V := (h.zpow_right y).eq
    have h3 : T ^ y * T ^ v = T ^ v * T ^ y := (Commute.zpow_zpow_self T y v).eq
    calc V ((T ^ y) w) = (V * T ^ y) w := rfl
      _ = (T ^ y) (V w) := by rw [h2]; rfl
      _ = (T ^ y * T ^ v) w := by rw [hw]; rfl
      _ = (T ^ v) ((T ^ y) w) := by rw [h3]; rfl
  refine Submodule.eq_starProjection_of_mem_of_inner_eq_zero (h1 x (Submodule.starProjection_apply_mem _ _))
    fun w hw => ?_
  have h4 : (T ^ x) ((T ^ (-x)) w) = w := by
    have h5 : T ^ x * T ^ (-x) = 1 := by rw [← zpow_add, add_neg_cancel, zpow_zero]
    exact congrArg (fun S : H ≃ₗᵢ[ℂ] H => S w) h5
  rw [← map_sub, ← h4, LinearIsometryEquiv.inner_map_map]
  exact Submodule.starProjection_inner_eq_zero _ _ (h1 (-x) hw)

omit [CompleteSpace H] in
/-- Seen from a place that goes along with light, nothing of the field is ever ahead. -/
theorem none_ahead {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℤ} (h : Field V T p q v) {x : ℤ} (hx : 0 < x) (n : ℕ) :
    ⟪(T ^ x) p, (along V T v ^ n) p⟫_ℂ + conj ⟪(T ^ x) q, (along V T v ^ n) q⟫_ℂ = 0 := by
  have h1 : along V T v ^ n = T ^ (-(v * n)) * V ^ n := by
    rw [along, ((h.alike.symm.zpow_left (-v))).mul_pow, ← zpow_natCast (T ^ (-v)), ← zpow_mul, neg_mul]
  have h2 : ∀ u : H, ⟪(T ^ x) u, (along V T v ^ n) u⟫_ℂ = ⟪(T ^ (x + v * n)) u, (V ^ n) u⟫_ℂ := by
    intro u
    rw [h1, ← LinearIsometryEquiv.inner_map_map (T ^ (v * (n : ℤ)))]
    congr 1
    · rw [add_comm, zpow_add]; rfl
    · have h3 : T ^ (v * (n : ℤ)) * (T ^ (-(v * (n : ℤ))) * V ^ n) = V ^ n := by
        rw [← mul_assoc, ← zpow_add, add_neg_cancel, zpow_zero, one_mul]
      exact congrArg (fun S : H ≃ₗᵢ[ℂ] H => S u) h3
  rw [h2, h2]
  exact h.cone n _ (by omega)

/-- **What keeps up with light for good is at one place.** At any two places the field's parts that keep up, what they
add and what they take together, know nothing of each other. -/
theorem one_place {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℤ} (h : Field V T p q v) {x : ℤ} (hx : x ≠ 0) :
    ⟪(T ^ x) (kept V T v p), kept V T v p⟫_ℂ + conj ⟪(T ^ x) (kept V T v q), kept V T v q⟫_ℂ = 0 := by
  have h1 : ∀ {y : ℤ}, 0 < y →
      ⟪(T ^ y) (kept V T v p), kept V T v p⟫_ℂ + conj ⟪(T ^ y) (kept V T v q), kept V T v q⟫_ℂ = 0 := by
    intro y hy
    have h2 : ∀ u : H, ⟪(T ^ y) (kept V T v u), kept V T v u⟫_ℂ = ⟪(T ^ y) u, kept V T v u⟫_ℂ := by
      intro u
      rw [← kept_moves h.alike, kept, Submodule.inner_starProjection_left_eq_right]
      exact congrArg _ (Submodule.starProjection_eq_self_iff.mpr (Submodule.starProjection_apply_mem _ _))
    rw [h2, h2]
    have h3 : ∀ u : H, Tendsto (fun N : ℕ => ⟪(T ^ y) u, (N : ℂ)⁻¹ • ∑ n ∈ Finset.range N, (along V T v ^ n) u⟫_ℂ) atTop
        (𝓝 ⟪(T ^ y) u, kept V T v u⟫_ℂ) := fun u => tendsto_const_nhds.inner (kept_is_mean V T v u)
    have h4 := (h3 p).add ((Complex.continuous_conj.tendsto _).comp (h3 q))
    refine tendsto_nhds_unique h4 (tendsto_const_nhds.congr fun N => ?_)
    simp only [Function.comp_apply, inner_smul_right, inner_sum, map_mul, map_sum, map_inv₀, Complex.conj_natCast]
    rw [← mul_add, ← Finset.sum_add_distrib, Finset.sum_eq_zero fun n _ => none_ahead h hy n, mul_zero]
  rcases lt_or_gt_of_ne hx with hx | hx
  · have h5 := congrArg conj (h1 (neg_pos.mpr hx))
    have h6 : ∀ u : H, conj ⟪(T ^ (-x)) u, u⟫_ℂ = ⟪(T ^ x) u, u⟫_ℂ := by
      intro u
      rw [inner_conj_symm, ← LinearIsometryEquiv.inner_map_map (T ^ x)]
      congr 1
      have h7 : T ^ x * T ^ (-x) = 1 := by rw [← zpow_add, add_neg_cancel, zpow_zero]
      exact congrArg (fun S : H ≃ₗᵢ[ℂ] H => S u) h7
    rw [map_add, map_zero, h6, h6] at h5
    exact h5
  · exact h1 hx

/-- What keeps up of a sum is the sum of what keeps up. -/
theorem kept_sum {V T : H ≃ₗᵢ[ℂ] H} (h : Commute V T) (v : ℤ) {ι : Type*} (s : Finset ι) (c : ι → ℂ) (place : ι → ℤ)
    (u : H) : kept V T v (∑ i ∈ s, c i • (T ^ place i) u) = ∑ i ∈ s, c i • (T ^ place i) (kept V T v u) := by
  rw [kept, map_sum]
  exact Finset.sum_congr rfl fun i _ => by rw [map_smul]; exact congrArg _ (kept_moves h v (place i) u)

/-- **One weight on every wave.** Build any packet of the field, from waves of any length. Of what it adds to the sea
and what its other half takes from it, the same share keeps up with light for good. -/
theorem one_weight {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℤ} (h : Field V T p q v) {ι : Type*} (s : Finset ι) (c : ι → ℂ)
    (place : ι → ℤ) (apart : Set.InjOn place s) :
    ‖kept V T v (∑ i ∈ s, c i • (T ^ place i) p)‖ ^ 2 + ‖kept V T v (∑ i ∈ s, conj (c i) • (T ^ place i) q)‖ ^ 2
      = (‖kept V T v p‖ ^ 2 + ‖kept V T v q‖ ^ 2) * ∑ i ∈ s, ‖c i‖ ^ 2 := by
  classical
  rw [kept_sum h.alike, kept_sum h.alike]
  set a := kept V T v p
  set b := kept V T v q
  have sq : ∀ x : H, ((‖x‖ ^ 2 : ℝ) : ℂ) = ⟪x, x⟫_ℂ := fun x => by rw [inner_self_eq_norm_sq_to_K]; norm_cast
  have shift : ∀ (x y : ℤ) (u : H), ⟪(T ^ x) u, (T ^ y) u⟫_ℂ = ⟪(T ^ (x - y)) u, u⟫_ℂ := by
    intro x y u
    rw [← LinearIsometryEquiv.inner_map_map (T ^ y) ((T ^ (x - y)) u)]
    congr 1
    have h7 : T ^ y * T ^ (x - y) = T ^ x := by rw [← zpow_add, add_sub_cancel]
    exact (congrArg (fun S : H ≃ₗᵢ[ℂ] H => S u) h7).symm
  have two : ∀ i ∈ s, ∀ j ∈ s, ⟪(T ^ place i) a, (T ^ place j) a⟫_ℂ + conj ⟪(T ^ place i) b, (T ^ place j) b⟫_ℂ
      = if i = j then ((‖a‖ ^ 2 + ‖b‖ ^ 2 : ℝ) : ℂ) else 0 := by
    intro i hi j hj
    by_cases hij : i = j
    · subst hij
      rw [LinearIsometryEquiv.inner_map_map, LinearIsometryEquiv.inner_map_map, ite_eq_left rfl, ← sq, ← sq,
        Complex.conj_ofReal]
      push_cast; rfl
    · rw [ite_eq_right hij, shift, shift]
      exact one_place h (sub_ne_zero.mpr fun h0 => hij (apart hi hj h0))
  have opened : ∀ (d : ι → ℂ) (u : H), ⟪∑ i ∈ s, d i • (T ^ place i) u, ∑ i ∈ s, d i • (T ^ place i) u⟫_ℂ
      = ∑ i ∈ s, ∑ j ∈ s, conj (d i) * d j * ⟪(T ^ place i) u, (T ^ place j) u⟫_ℂ := by
    intro d u
    rw [sum_inner]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [inner_sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [inner_smul_left, inner_smul_right, mul_assoc]
  have real : ∀ x : H, ⟪x, x⟫_ℂ = conj ⟪x, x⟫_ℂ := fun x => (inner_conj_symm x x).symm
  have key : ((‖∑ i ∈ s, c i • (T ^ place i) a‖ ^ 2 + ‖∑ i ∈ s, conj (c i) • (T ^ place i) b‖ ^ 2 : ℝ) : ℂ)
      = (((‖a‖ ^ 2 + ‖b‖ ^ 2) * ∑ i ∈ s, ‖c i‖ ^ 2 : ℝ) : ℂ) := by
    rw [Complex.ofReal_add, sq, sq, real (∑ i ∈ s, conj (c i) • (T ^ place i) b), opened, opened, map_sum,
      ← Finset.sum_add_distrib]
    have h1 : ∀ i ∈ s, (∑ j ∈ s, conj (c i) * c j * ⟪(T ^ place i) a, (T ^ place j) a⟫_ℂ
        + conj (∑ j ∈ s, conj (conj (c i)) * conj (c j) * ⟪(T ^ place i) b, (T ^ place j) b⟫_ℂ))
        = ((‖c i‖ ^ 2 : ℝ) : ℂ) * ((‖a‖ ^ 2 + ‖b‖ ^ 2 : ℝ) : ℂ) := by
      intro i hi
      rw [map_sum, ← Finset.sum_add_distrib]
      have h2 : ∀ j ∈ s, conj (c i) * c j * ⟪(T ^ place i) a, (T ^ place j) a⟫_ℂ
          + conj (conj (conj (c i)) * conj (c j) * ⟪(T ^ place i) b, (T ^ place j) b⟫_ℂ)
          = if i = j then conj (c i) * c j * ((‖a‖ ^ 2 + ‖b‖ ^ 2 : ℝ) : ℂ) else 0 := by
        intro j hj
        have h3 := two i hi j hj
        simp only [map_mul, Complex.conj_conj]
        rw [← mul_add, h3, mul_ite, mul_zero]
      rw [Finset.sum_congr rfl h2, Finset.sum_ite_eq, ite_eq_left hi, ← Complex.normSq_eq_conj_mul_self,
        Complex.normSq_eq_norm_sq]
    rw [Finset.sum_congr rfl h1, ← Finset.sum_mul, ← Complex.ofReal_sum, mul_comm]
    push_cast; rfl
  exact_mod_cast key

/-! ## A wave of any length, and the five points of the line -/

omit [CompleteSpace H] in
/-- A long block of one wave is moved a place along as that wave is, but for its two ends. -/
theorem block_moves (T : H ≃ₗᵢ[ℂ] H) (u : H) (K : ℝ) {r : ℝ} (hr : 0 ≤ r) (L : ℕ) :
    ‖T (∑ n ∈ Finset.range L, ((r : ℂ) * Complex.exp (K * n * Complex.I)) • (T ^ (n : ℤ)) u)
      - Complex.exp (-(K * Complex.I)) •
        ∑ n ∈ Finset.range L, ((r : ℂ) * Complex.exp (K * n * Complex.I)) • (T ^ (n : ℤ)) u‖ ≤ r * (2 * ‖u‖) := by
  set z := Complex.exp (-(K * Complex.I))
  let G : ℕ → H := fun n => Complex.exp (K * n * Complex.I) • (T ^ (n : ℤ)) u
  have h1 : ∀ n, T (G n) = z • G (n + 1) := by
    intro n
    have h2 : T ((T ^ (n : ℤ)) u) = (T ^ ((n + 1 : ℕ) : ℤ)) u := by
      have h3 : T * T ^ (n : ℤ) = T ^ ((n + 1 : ℕ) : ℤ) := by rw [← zpow_one_add]; congr 1; push_cast; ring
      exact congrArg (fun S : H ≃ₗᵢ[ℂ] H => S u) h3
    simp only [G, map_smul, h2, smul_smul]
    rw [← Complex.exp_add]
    congr 2
    push_cast; ring
  have h4 : ∑ n ∈ Finset.range L, ((r : ℂ) * Complex.exp (K * n * Complex.I)) • (T ^ (n : ℤ)) u
      = (r : ℂ) • ∑ n ∈ Finset.range L, G n := by
    rw [Finset.smul_sum]; exact Finset.sum_congr rfl fun n _ => by rw [mul_smul]
  have h5 : T ((r : ℂ) • ∑ n ∈ Finset.range L, G n) - z • (r : ℂ) • ∑ n ∈ Finset.range L, G n
      = (r : ℂ) • z • (G L - G 0) := by
    rw [map_smul, map_sum, Finset.sum_congr rfl fun n _ => h1 n, ← Finset.smul_sum, smul_comm z, ← smul_sub, ← smul_sub,
      ← Finset.sum_sub_distrib, Finset.sum_range_sub]
  have h6 : ‖z‖ = 1 := by
    have h7 : z = Complex.exp (((-K : ℝ) : ℂ) * Complex.I) := by simp only [z]; congr 1; push_cast; ring
    rw [h7]; exact Complex.norm_exp_ofReal_mul_I _
  have h8 : ∀ n, ‖G n‖ = ‖u‖ := by
    intro n
    have h9 : Complex.exp (K * n * Complex.I) = Complex.exp (((K * n : ℝ) : ℂ) * Complex.I) := by push_cast; rfl
    simp only [G, norm_smul, LinearIsometryEquiv.norm_map, h9, Complex.norm_exp_ofReal_mul_I, one_mul]
  rw [h4, h5, norm_smul, norm_smul, h6, one_mul, Complex.norm_real, Real.norm_of_nonneg hr]
  refine mul_le_mul_of_nonneg_left ((norm_sub_le _ _).trans (le_of_eq ?_)) hr
  rw [h8, h8]; ring

omit [CompleteSpace H] in
/-- What one place turns by `z`, to within `ε`, `n` places turn by `z ^ n`, to within `n ε`. -/
theorem places_turn (T : H ≃ₗᵢ[ℂ] H) {z : ℂ} (hz : ‖z‖ = 1) {g : H} {ε : ℝ} (h : ‖T g - z • g‖ ≤ ε) (n : ℕ) :
    ‖(T ^ (n : ℤ)) g - z ^ n • g‖ ≤ n * ε := by
  induction n with
  | zero => simp
  | succ n ih =>
    have h1 : (T ^ ((n + 1 : ℕ) : ℤ)) g - z ^ (n + 1) • g
        = (T ^ (n : ℤ)) (T g - z • g) + z • ((T ^ (n : ℤ)) g - z ^ n • g) := by
      have h2 : T ^ ((n + 1 : ℕ) : ℤ) = T ^ (n : ℤ) * T := by push_cast; rw [zpow_add_one]
      rw [h2, LinearIsometryEquiv.coe_mul, Function.comp_apply, map_sub, map_smul, smul_sub, smul_smul, pow_succ']
      abel
    rw [h1]
    refine (norm_add_le _ _).trans ?_
    rw [LinearIsometryEquiv.norm_map, norm_smul, hz, one_mul]
    push_cast; linarith

/-- **On every wave of the line.** For a wave of any length there are states of it, to within any `ε`, that keep up with
light for good, and they hold the same share of the field as at the longest waves: one that the field adds to the sea,
and one that it leaves by taking. A beat turns each just as it turns that wave at light's speed. -/
theorem every_wave {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℕ} (h : Field V T p q v) (K : ℝ) {ε : ℝ} (hε : 0 < ε) :
    ∃ g ∈ Own V T p, ∃ g' ∈ Own V T q, ‖g‖ ^ 2 + ‖g'‖ ^ 2 = ‖kept V T v p‖ ^ 2 + ‖kept V T v q‖ ^ 2
      ∧ (‖T g - Complex.exp (-(K * Complex.I)) • g‖ ≤ ε ∧ ‖T g' - Complex.exp (K * Complex.I) • g'‖ ≤ ε)
      ∧ ‖V g - Complex.exp (-(K * Complex.I)) ^ v • g‖ ≤ ε ∧ ‖V g' - Complex.exp (K * Complex.I) ^ v • g'‖ ≤ ε := by
  set M : ℝ := 2 * (‖p‖ + ‖q‖) * (v + 1) with hM
  have hM0 : 0 ≤ M := by positivity
  obtain ⟨L, hL⟩ := exists_nat_gt ((M / ε) ^ 2)
  have hL0 : (0 : ℝ) < L := lt_of_le_of_lt (sq_nonneg _) hL
  set r : ℝ := (Real.sqrt L)⁻¹ with hr
  have hs : 0 < Real.sqrt L := Real.sqrt_pos.mpr hL0
  have hr0 : 0 ≤ r := (inv_pos.mpr hs).le
  have hrM : r * M ≤ ε := by
    have h1 : M / ε ≤ Real.sqrt L := Real.le_sqrt_of_sq_le hL.le
    rw [div_le_iff₀ hε] at h1
    rw [hr, inv_mul_le_iff₀ hs]; linarith
  have one : ∀ (w : ℝ), ‖Complex.exp (w * Complex.I)‖ = 1 := Complex.norm_exp_ofReal_mul_I
  have turn : ∀ (u : H) (w : ℝ), 2 * ‖u‖ * (v + 1) ≤ M →
      let f := ∑ n ∈ Finset.range L, ((r : ℂ) * Complex.exp (w * n * Complex.I)) • (T ^ (n : ℤ)) u
      ‖T (kept V T v f) - Complex.exp (-(w * Complex.I)) • kept V T v f‖ ≤ ε
        ∧ ‖V (kept V T v f) - Complex.exp (-(w * Complex.I)) ^ v • kept V T v f‖ ≤ ε := by
    intro u w hu f
    have h2 := block_moves T u w hr0 L
    have h3 : T (kept V T v f) - Complex.exp (-(w * Complex.I)) • kept V T v f
        = kept V T v (T f - Complex.exp (-(w * Complex.I)) • f) := by
      have h4 := kept_moves h.alike v 1 f
      rw [zpow_one] at h4
      rw [← h4, kept, kept, kept, map_sub, map_smul]
    have h5 : ‖T (kept V T v f) - Complex.exp (-(w * Complex.I)) • kept V T v f‖ ≤ r * (2 * ‖u‖) := by
      rw [h3]
      refine le_trans ?_ h2
      have h6 := (Keeps V T v).starProjection.le_of_opNorm_le (Submodule.starProjection_norm_le _)
        (T f - Complex.exp (-(w * Complex.I)) • f)
      rwa [one_mul] at h6
    have h7 : ‖Complex.exp (-(w * Complex.I))‖ = 1 := by
      have h8 : -((w : ℂ) * Complex.I) = ((-w : ℝ) : ℂ) * Complex.I := by push_cast; ring
      rw [h8]; exact one _
    have h9 : r * (2 * ‖u‖ * (v + 1)) ≤ ε := (mul_le_mul_of_nonneg_left hu hr0).trans hrM
    have h10 : 0 ≤ r * (2 * ‖u‖) := by positivity
    have h11 : 0 ≤ r * (2 * ‖u‖) * v := by positivity
    refine ⟨h5.trans (by nlinarith), ?_⟩
    rw [kept_goes]
    exact (places_turn T h7 h5 v).trans (by nlinarith)
  have hp : 2 * ‖p‖ * (v + 1) ≤ M := by
    have : 0 ≤ 2 * ‖q‖ * ((v : ℝ) + 1) := by positivity
    rw [hM]; linarith
  have hq : 2 * ‖q‖ * (v + 1) ≤ M := by
    have : 0 ≤ 2 * ‖p‖ * ((v : ℝ) + 1) := by positivity
    rw [hM]; linarith
  have h12 := turn p K hp
  have h13 := turn q (-K) hq
  have h14 : -(((-K : ℝ) : ℂ) * Complex.I) = K * Complex.I := by push_cast; ring
  rw [h14] at h13
  refine ⟨_, kept_own h.alike v p _ _ _, _, kept_own h.alike v q _ _ _, ?_, ⟨h12.1, h13.1⟩, h12.2, h13.2⟩
  have h15 := one_weight h (Finset.range L) (fun n => (r : ℂ) * Complex.exp (K * n * Complex.I)) (fun n => (n : ℤ))
    (fun _ _ _ _ h => Int.ofNat_inj.mp h)
  have h16 : ∀ n : ℕ, conj ((r : ℂ) * Complex.exp (K * n * Complex.I))
      = (r : ℂ) * Complex.exp (((-K : ℝ) : ℂ) * n * Complex.I) := by
    intro n
    rw [map_mul, Complex.conj_ofReal, ← Complex.exp_conj]
    congr 2
    simp only [map_mul, Complex.conj_ofReal, Complex.conj_natCast, Complex.conj_I]
    push_cast; ring
  have h17 : ∑ n ∈ Finset.range L, ‖(r : ℂ) * Complex.exp (K * n * Complex.I)‖ ^ 2 = 1 := by
    have h18 : ∀ n ∈ Finset.range L, ‖(r : ℂ) * Complex.exp (K * n * Complex.I)‖ ^ 2 = r ^ 2 := by
      intro n _
      have h19 : Complex.exp (K * n * Complex.I) = Complex.exp (((K * n : ℝ) : ℂ) * Complex.I) := by push_cast; rfl
      rw [norm_mul, h19, one, mul_one, Complex.norm_real, Real.norm_of_nonneg hr0]
    rw [Finset.sum_congr rfl h18, Finset.sum_const, Finset.card_range, nsmul_eq_mul, hr, inv_pow, Real.sq_sqrt hL0.le,
      mul_inv_cancel₀ hL0.ne']
  simp only [h16] at h15
  rw [h15, h17, mul_one]

/-- **Lift one wave, and nothing keeps up with light.** Where at one wave `K` all that the field adds to the sea stands
off light's line, and all that it takes does, no part of the field goes at light's speed for good, at any wave. -/
theorem lifted_then_none {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℕ} (h : Field V T p q v) (K : ℝ) {g r : ℝ} (hg : 0 < g)
    (hr : 0 < r)
    (adds : ∀ u ∈ Own V T p, ‖T u - Complex.exp (-(K * Complex.I)) • u‖ ≤ r * ‖u‖ →
      g * ‖u‖ ≤ ‖V u - Complex.exp (-(K * Complex.I)) ^ v • u‖)
    (takes : ∀ u ∈ Own V T q, ‖T u - Complex.exp (K * Complex.I) • u‖ ≤ r * ‖u‖ →
      g * ‖u‖ ≤ ‖V u - Complex.exp (K * Complex.I) ^ v • u‖) :
    kept V T v p = 0 ∧ kept V T v q = 0 := by
  set Z := ‖kept V T v p‖ ^ 2 + ‖kept V T v q‖ ^ 2 with hZ
  by_contra hne
  have hZ0 : 0 < Z := by
    rcases not_and_or.mp hne with h1 | h1
    · have := pow_pos (norm_pos_iff.mpr h1) 2; positivity
    · have := pow_pos (norm_pos_iff.mpr h1) 2; positivity
  set w := Real.sqrt (Z / 2) with hw
  have hw0 : 0 < w := Real.sqrt_pos.mpr (by linarith)
  have hm : 0 < min r (g / 2) := lt_min hr (by linarith)
  obtain ⟨a, ha, b, hb, hab, ⟨h1, h2⟩, h3, h4⟩ := every_wave h K (mul_pos hm hw0)
  have far : ∀ u : H, w ≤ ‖u‖ → min r (g / 2) * w ≤ r * ‖u‖ ∧ min r (g / 2) * w < g * ‖u‖ := by
    intro u hu
    have h5 := min_le_left r (g / 2)
    have h6 := min_le_right r (g / 2)
    have h7 : 0 < ‖u‖ := hw0.trans_le hu
    exact ⟨mul_le_mul h5 hu hw0.le hr.le, by nlinarith⟩
  rcases le_or_gt w ‖a‖ with h8 | h8
  · exact absurd (adds a ha (h1.trans (far a h8).1)) (not_le.mpr (h3.trans_lt (far a h8).2))
  · have h9 : w ≤ ‖b‖ := by
      by_contra h10
      have h11 : ‖a‖ ^ 2 < w ^ 2 := by gcongr
      have h12 : ‖b‖ ^ 2 < w ^ 2 := by gcongr; exact not_le.mp h10
      have h13 : w ^ 2 = Z / 2 := Real.sq_sqrt (by linarith)
      linarith
    exact absurd (takes b hb (h2.trans (far b h9).1)) (not_le.mpr (h4.trans_lt (far b h9).2))

/-- The five points of a line, and light's own: three cells a beat turn the wave `j π / 3` by `1` or by `-1`. -/
theorem record_points (j : ℕ) : Complex.exp (-(((j * (Real.pi / 3) : ℝ) : ℂ) * Complex.I)) ^ 3 = (-1) ^ j := by
  rw [← Complex.exp_natCast_mul]
  have h1 : ((3 : ℕ) : ℂ) * -(((j * (Real.pi / 3) : ℝ) : ℂ) * Complex.I) = (j : ℂ) * -(Real.pi * Complex.I) := by
    push_cast; ring
  rw [h1, Complex.exp_natCast_mul, Complex.exp_neg, Complex.exp_pi_mul_I]
  norm_num

/-! ## A rule that is local, on a sea -/

/-- An operator carried along by a step. -/
def carry (U : H ≃ₗᵢ[ℂ] H) (a : H →L[ℂ] H) : H →L[ℂ] H :=
  ((U : H →L[ℂ] H).comp a).comp ((U⁻¹ : H ≃ₗᵢ[ℂ] H) : H →L[ℂ] H)

/-- **A local rule, and a sea.** `V` is a beat and `T` one place along the line, on all there is. `sea` is any state
both leave alone: empty, filled, or full of things that meet. `f` takes one thing out at the first place, and its
adjoint adds one there. `upTo y` holds the odd operators built from the places up to `y`: a beat carries them at most
`v` places on, and each anticommutes with the field at any place ahead of its own. How things meet within a place is
left free. -/
structure Rule (V T : H ≃ₗᵢ[ℂ] H) (f : H →L[ℂ] H) (sea : H) (v : ℤ) where
  alike : Commute V T
  still : V sea = sea
  steady : T sea = sea
  upTo : ℤ → Set (H →L[ℂ] H)
  first : ContinuousLinearMap.adjoint f ∈ upTo 0
  beat : ∀ y, ∀ a ∈ upTo y, carry V a ∈ upTo (y + v)
  ahead : ∀ x y, y < x → ∀ a ∈ upTo y, ∀ u, carry (T ^ x) f (a u) + a (carry (T ^ x) f u) = 0

/-- On any sea, a local rule makes of its field what the theorems above ask for. -/
theorem rule_field {V T : H ≃ₗᵢ[ℂ] H} {f : H →L[ℂ] H} {sea : H} {v : ℤ} (R : Rule V T f sea v) :
    Field V T (ContinuousLinearMap.adjoint f sea) (f sea) v := by
  refine ⟨R.alike, fun n x hx => ?_⟩
  have fixed : ∀ {U : H ≃ₗᵢ[ℂ] H}, U sea = sea → U⁻¹ sea = sea := by
    intro U hU
    exact (LinearIsometryEquiv.symm_apply_eq U).mpr hU.symm
  have hV : ∀ m : ℕ, (V ^ m) sea = sea := by
    intro m
    induction m with
    | zero => rfl
    | succ m ih => rw [pow_succ, LinearIsometryEquiv.coe_mul, Function.comp_apply, R.still, ih]
  have hTn : ∀ m : ℕ, (T ^ m) sea = sea := by
    intro m
    induction m with
    | zero => rfl
    | succ m ih => rw [pow_succ, LinearIsometryEquiv.coe_mul, Function.comp_apply, R.steady, ih]
  have hT : ∀ y : ℤ, (T ^ y) sea = sea := by
    intro y
    cases y with
    | ofNat m => exact hTn m
    | negSucc m => rw [zpow_negSucc]; exact fixed (hTn (m + 1))
  have built : ∀ m : ℕ, carry (V ^ m) (ContinuousLinearMap.adjoint f) ∈ R.upTo (v * m) := by
    intro m
    induction m with
    | zero =>
      have h1 : carry (V ^ 0) (ContinuousLinearMap.adjoint f) = ContinuousLinearMap.adjoint f := by
        rw [pow_zero]; exact ContinuousLinearMap.ext fun _ => rfl
      rw [h1]; simpa using R.first
    | succ m ih =>
      have h1 := R.beat _ _ ih
      have h2 : carry V (carry (V ^ m) (ContinuousLinearMap.adjoint f))
          = carry (V ^ (m + 1)) (ContinuousLinearMap.adjoint f) := by
        rw [pow_succ']; rfl
      rw [h2] at h1
      have h3 : v * ((m + 1 : ℕ) : ℤ) = v * m + v := by push_cast; ring
      rw [h3]; exact h1
  have swap : ∀ (U : H ≃ₗᵢ[ℂ] H) (a b : H), ⟪a, U b⟫_ℂ = ⟪U⁻¹ a, b⟫_ℂ := by
    intro U a b
    rw [← LinearIsometryEquiv.inner_map_map U (U⁻¹ a) b]
    congr 1
    exact (LinearIsometryEquiv.apply_symm_apply U a).symm
  have back : ∀ (U : H ≃ₗᵢ[ℂ] H) (a b : H), ⟪a, U⁻¹ b⟫_ℂ = ⟪U a, b⟫_ℂ := by
    intro U a b
    rw [swap, inv_inv]
  have h0 := R.ahead x _ hx _ (built n) sea
  have h4 : ⟪(T ^ x) (ContinuousLinearMap.adjoint f sea), (V ^ n) (ContinuousLinearMap.adjoint f sea)⟫_ℂ
      = ⟪sea, carry (T ^ x) f (carry (V ^ n) (ContinuousLinearMap.adjoint f) sea)⟫_ℂ := by
    simp only [carry, ContinuousLinearMap.comp_apply]
    change _ = ⟪sea, (T ^ x) (f ((T ^ x)⁻¹ ((V ^ n) (ContinuousLinearMap.adjoint f ((V ^ n)⁻¹ sea)))))⟫_ℂ
    rw [fixed (hV n), swap (T ^ x) sea, fixed (hT x), ← ContinuousLinearMap.adjoint_inner_left, back]
  have h5 : conj ⟪(T ^ x) (f sea), (V ^ n) (f sea)⟫_ℂ
      = ⟪sea, carry (V ^ n) (ContinuousLinearMap.adjoint f) (carry (T ^ x) f sea)⟫_ℂ := by
    rw [inner_conj_symm]
    simp only [carry, ContinuousLinearMap.comp_apply]
    change _ = ⟪sea, (V ^ n) (ContinuousLinearMap.adjoint f ((V ^ n)⁻¹ ((T ^ x) (f ((T ^ x)⁻¹ sea)))))⟫_ℂ
    rw [fixed (hT x), swap (V ^ n) sea, fixed (hV n), ContinuousLinearMap.adjoint_inner_right, back]
  rw [h4, h5, ← inner_add_right, h0, inner_zero_right]

/-- **On a filled sea.** Under any local rule whose beat is three cells, lift one of the five points of the line, for
what the field adds and for what it takes, and no part of the field goes at one cell a frame for good. -/
theorem sea_then_none {V T : H ≃ₗᵢ[ℂ] H} {f : H →L[ℂ] H} {sea : H} (R : Rule V T f sea 3) (j : ℕ) {g r : ℝ} (hg : 0 < g)
    (hr : 0 < r)
    (adds : ∀ u ∈ Own V T (ContinuousLinearMap.adjoint f sea),
      ‖T u - Complex.exp (-(((j * (Real.pi / 3) : ℝ) : ℂ) * Complex.I)) • u‖ ≤ r * ‖u‖ →
      g * ‖u‖ ≤ ‖V u - ((-1 : ℂ) ^ j) • u‖)
    (takes : ∀ u ∈ Own V T (f sea), ‖T u - Complex.exp (((j * (Real.pi / 3) : ℝ) : ℂ) * Complex.I) • u‖ ≤ r * ‖u‖ →
      g * ‖u‖ ≤ ‖V u - ((-1 : ℂ) ^ j) • u‖) :
    kept V T 3 (ContinuousLinearMap.adjoint f sea) = 0 ∧ kept V T 3 (f sea) = 0 := by
  have h1 := record_points j
  have h2 : Complex.exp (((j * (Real.pi / 3) : ℝ) : ℂ) * Complex.I) ^ 3 = (-1) ^ j := by
    have h3 := congrArg (·⁻¹) h1
    simp only [← inv_pow, ← Complex.exp_neg, neg_neg] at h3
    rw [h3]; norm_num
  exact lifted_then_none (v := 3) (rule_field R) _ hg hr (fun u hu hw => by rw [h1]; exact adds u hu hw)
    (fun u hu hw => by rw [h2]; exact takes u hu hw)

/-- Where nothing is met the whole field keeps up: the free line. -/
theorem free_keeps {T : H ≃ₗᵢ[ℂ] H} {p : H} (v : ℤ) (apart : ∀ x : ℤ, x ≠ 0 → ⟪(T ^ x) p, p⟫_ℂ = 0) :
    Field (T ^ v) T p 0 v ∧ kept (T ^ v) T v p = p := by
  constructor
  · refine ⟨(Commute.refl T).zpow_left v, fun n x hx => ?_⟩
    have h1 : ((T ^ v) ^ n) p = (T ^ (v * n)) p := by rw [← zpow_natCast, ← zpow_mul]
    have h2 := apart (x - v * n) (by omega)
    rw [h1, map_zero, map_zero, inner_zero_right, map_zero, add_zero,
      ← LinearIsometryEquiv.inner_map_map (T ^ (-(v * n)))]
    have h3 : T ^ (-(v * (n : ℤ))) * T ^ x = T ^ (x - v * n) := by rw [← zpow_add]; congr 1; ring
    have h4 : T ^ (-(v * (n : ℤ))) * T ^ (v * (n : ℤ)) = 1 := by rw [← zpow_add, neg_add_cancel, zpow_zero]
    have h5 := congrArg (fun S : H ≃ₗᵢ[ℂ] H => S p) h3
    have h6 := congrArg (fun S : H ≃ₗᵢ[ℂ] H => S p) h4
    simp only [LinearIsometryEquiv.coe_mul, Function.comp_apply, LinearIsometryEquiv.coe_one, id_eq] at h5 h6
    rw [h5, h6, h2]
  · exact Submodule.starProjection_eq_self_iff.mpr ((keeps_iff _ _ _ _).mpr rfl)

/-! ## Planted false forms -/

/- PLANTED FALSE (must fail): what keeps up has nothing in common with itself at its own place.
theorem one_place_planted {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℤ} (h : Field V T p q v) (x : ℤ) :
    ⟪(T ^ x) (kept V T v p), kept V T v p⟫_ℂ + conj ⟪(T ^ x) (kept V T v q), kept V T v q⟫_ℂ = 0 := by
  with_reducible exact one_place h
-/

/- PLANTED FALSE (must fail): what the field adds has one weight on every wave by itself.
theorem one_weight_planted {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℤ} (h : Field V T p q v) {ι : Type*} (s : Finset ι)
    (c : ι → ℂ) (place : ι → ℤ) (apart : Set.InjOn place s) :
    ‖kept V T v (∑ i ∈ s, c i • (T ^ place i) p)‖ ^ 2 = ‖kept V T v p‖ ^ 2 * ∑ i ∈ s, ‖c i‖ ^ 2 := by
  with_reducible exact one_weight h s c place apart
-/

/- PLANTED FALSE (must fail): a beat turns them as it turns that wave a place faster than light.
theorem every_wave_planted {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℕ} (h : Field V T p q v) (K : ℝ) {ε : ℝ} (hε : 0 < ε) :
    ∃ g ∈ Own V T p, ∃ g' ∈ Own V T q, ‖g‖ ^ 2 + ‖g'‖ ^ 2 = ‖kept V T v p‖ ^ 2 + ‖kept V T v q‖ ^ 2
      ∧ (‖T g - Complex.exp (-(K * Complex.I)) • g‖ ≤ ε ∧ ‖T g' - Complex.exp (K * Complex.I) • g'‖ ≤ ε)
      ∧ ‖V g - Complex.exp (-(K * Complex.I)) ^ (v + 1) • g‖ ≤ ε
      ∧ ‖V g' - Complex.exp (K * Complex.I) ^ (v + 1) • g'‖ ≤ ε := by
  with_reducible exact every_wave h K hε
-/

/- PLANTED FALSE (must fail): it is enough to lift what the field adds.
theorem lifted_then_none_planted {V T : H ≃ₗᵢ[ℂ] H} {p q : H} {v : ℕ} (h : Field V T p q v) (K : ℝ) {g r : ℝ}
    (hg : 0 < g) (hr : 0 < r)
    (adds : ∀ u ∈ Own V T p, ‖T u - Complex.exp (-(K * Complex.I)) • u‖ ≤ r * ‖u‖ →
      g * ‖u‖ ≤ ‖V u - Complex.exp (-(K * Complex.I)) ^ v • u‖) :
    kept V T v p = 0 ∧ kept V T v q = 0 := by
  with_reducible exact lifted_then_none h K hg hr adds
-/

/- PLANTED FALSE (must fail): a place less than the rule's own reach is enough.
theorem rule_field_planted {V T : H ≃ₗᵢ[ℂ] H} {f : H →L[ℂ] H} {sea : H} {v : ℤ} (R : Rule V T f sea v) :
    Field V T (ContinuousLinearMap.adjoint f sea) (f sea) (v - 1) := by
  with_reducible exact rule_field R
-/

/- PLANTED FALSE (must fail): a beat leaves every one of the five as it is.
theorem record_points_planted (j : ℕ) : Complex.exp (-(((j * (Real.pi / 3) : ℝ) : ℂ) * Complex.I)) ^ 3 = 1 := by
  with_reducible exact record_points j
-/

end

end CIRISHolon.LightOnSea
