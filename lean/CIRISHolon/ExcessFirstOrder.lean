/-
CIRISHolon.ExcessFirstOrder: a read that changes leaves an excess, and its first order
(paper 6, Prop. p:first; the converse of `StraightLine.no_change_no_matter`).

A sector carries `y = (A, B, X)`. Frame `k` travels by `E k` and reads by `R(κ h_k)`
(`StraightLine.adjR`), with `h_k` the width of the frame. The two orders over one history are the
library's `StraightLine.matterRun` (travel, then read) and `StraightLine.antiRun` (read, then travel).
`trER` and `trRE` are the count `A + B` after `N` frames of each. The start `y₀` is one every read
leaves alone, `uᵀ y₀ = 0`; the paper takes `y₀ = 0`. The travels of the paper's model are affine, a
matrix and a source (`affineTravel`), with matrix `diag(exp (-Ω_k), 1, exp (-Ω_k / 2))` and source
`(S_k, 0, 0)` (`modelTravel`).

With `u*_k = ln (h_{k+1} / h_k)` (`uStar`) and `F(w)` the travel-first count at the read parameters
`κ h_k exp (w_k)` (`F`), PROVED:

  * `trRE_eq_F`, `trER_eq_F`   `Tr_RE = F(u*)` and `Tr_ER = F(0)` (from `StraightLine.ladder_rescaling`).
  * `contDiff_F`               `F` is smooth.
  * `excess_first_order`       `Tr_RE - Tr_ER = Σ_k u*_k ∂_k F(0) + ½ Σ_{j,k} u*_j u*_k ∂_j ∂_k F(θ u*)`
                               for some `θ` in `(0, 1)`. `∂_k` is `pd k`, the Fréchet derivative along
                               the `k`-th unit vector.
  * `relative_excess`          The same over the symmetric order's count `trSym`.
  * `excess_rate`              On widths `h exp (ε b_k)` whose log steps are `ε c_k`, the excess is
                               differentiable in `ε` at `0`, with derivative `Σ_k c_k ∂_k F(0)` at
                               constant width: the excess is proportional to how fast the read changes,
                               at first order.
  * `slow_change_leaves_excess`  So where that sum is not zero, every slow enough change leaves an
                               excess.
  * `last_change_excess`       Exactly, when only the width of the last frame differs:
                               `Tr_RE - Tr_ER = (exp (-κ h') - exp (-κ h)) (uᵀ x) t(A v)`.
  * `model_excess_iff`         In the model that is an excess exactly when `κ ≠ 0`, `h' ≠ h`, the last
                               frame washes and the state before the read has `uᵀ x ≠ 0`.
  * `two_frame_excess`, `two_frame_excess_iff`   Two frames from `0`: the excess is
                               `(exp (-κ h₁) - exp (-κ h₀)) (exp (-Ω₁) - 1) σ² S₀ / 2`.
  * `explicit_excess`          At `p = 1/2`, `κ = 1`, widths `1` and `2`, `S = Ω = 1`:
                               `(e⁻¹ - e⁻²)(1 - e⁻¹) / 2`, which is positive.

NOT IN THIS FILE. The size of the remainder for the walk, and its sign: runs (paper 6, C3).
-/
import CIRISHolon.ReadAdjointForm
import Mathlib.Analysis.Calculus.ContDiff.Basic
import Mathlib.Analysis.Calculus.Deriv.Pi
import Mathlib.Analysis.Calculus.Taylor
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Basic

namespace CIRISHolon.ExcessFirstOrder

open Matrix StraightLine ReadAdjointForm Finset Filter Topology
open scoped ContDiff

/-! ## The two orders at widths `h` -/

/-- The read of frame `k`: `R(κ h_k)`. -/
noncomputable def widthRead (p κ : ℝ) (h : ℕ → ℝ) (k : ℕ) (y : Vec3) : Vec3 := adjR p (κ * h k) *ᵥ y

/-- The count after `N` frames, travel first. -/
noncomputable def trER (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (h : ℕ → ℝ) (N : ℕ) : ℝ :=
  count (matterRun E (widthRead p κ h) y0 N)

/-- The count after `N` frames, read first. -/
noncomputable def trRE (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (h : ℕ → ℝ) (N : ℕ) : ℝ :=
  count (antiRun E (widthRead p κ h) y0 N)

/-- The count in the symmetric order: each frame travels, then reads with width
`(h_k + h_{k+1}) / 2`. -/
noncomputable def trSym (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (h : ℕ → ℝ) (N : ℕ) : ℝ :=
  trER p κ E y0 (fun k => (h k + h (k + 1)) / 2) N

/-- An affine travel: a matrix and a source. -/
def affineTravel (A : ℕ → Mat3) (s : ℕ → Vec3) (k : ℕ) (y : Vec3) : Vec3 := A k *ᵥ y + s k

/-- The travel of the paper's model: `A ↦ A exp (-Ω_k) + S_k`, `B` unchanged,
`X ↦ X exp (-Ω_k / 2)`. -/
noncomputable def modelTravel (Ω S : ℕ → ℝ) : ℕ → Vec3 → Vec3 :=
  affineTravel (fun k => adjL (Ω k)) (fun k => ![S k, 0, 0])

/-- `N` read parameters as a sequence, `0` past the end. -/
def ext {N : ℕ} (w : Fin N → ℝ) (k : ℕ) : ℝ := if hk : k < N then w ⟨k, hk⟩ else 0

theorem ext_lt {N : ℕ} (w : Fin N → ℝ) {k : ℕ} (hk : k < N) : ext w k = w ⟨k, hk⟩ := dite_eq_left hk

/-- `F(w)`: the travel-first count with read parameters `κ h_k exp (w_k)`. -/
noncomputable def F (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (h : ℕ → ℝ) (N : ℕ)
    (w : Fin N → ℝ) : ℝ :=
  trER p κ E y0 (fun k => h k * Real.exp (ext w k)) N

/-- `u*_k = ln (h_{k+1} / h_k)`, the log step of the width. -/
noncomputable def uStar (h : ℕ → ℝ) (N : ℕ) : Fin N → ℝ := fun k => Real.log (h (k + 1) / h k)

/-- The travel-first count depends on the widths of its frames alone. -/
theorem trER_congr (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (h h' : ℕ → ℝ) (N : ℕ)
    (hh : ∀ k, k < N → h k = h' k) : trER p κ E y0 h N = trER p κ E y0 h' N := by
  unfold trER
  rw [matterRun_congr E (widthRead p κ h) (widthRead p κ h') y0 N]
  intro k hk
  funext y
  rw [widthRead, widthRead, hh k hk]

/-- Read first is travel first with the widths one frame on (`StraightLine.ladder_rescaling`,
paper 6, Cor. c:geo (a)). -/
theorem trRE_eq_shift (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (hy : adjU p ⬝ᵥ y0 = 0)
    (h : ℕ → ℝ) (N : ℕ) : trRE p κ E y0 h N = trER p κ E y0 (fun k => h (k + 1)) N :=
  (ladder_rescaling E (fun l y => adjR p l *ᵥ y) count κ h y0 (adjR_fixes p _ y0 hy)
    (fun l y => adjR_keeps_count p l y)).1 N

/-- `Tr_ER = F(0)`. -/
theorem trER_eq_F (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (h : ℕ → ℝ) (N : ℕ) :
    trER p κ E y0 h N = F p κ E y0 h N 0 := by
  refine trER_congr p κ E y0 _ _ N (fun k hk => ?_)
  rw [ext_lt _ hk, Pi.zero_apply, Real.exp_zero, mul_one]

/-- **`Tr_RE = F(u*)`.** -/
theorem trRE_eq_F (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (y0 : Vec3) (hy : adjU p ⬝ᵥ y0 = 0)
    (h : ℕ → ℝ) (N : ℕ) (hpos : ∀ k, k ≤ N → 0 < h k) :
    trRE p κ E y0 h N = F p κ E y0 h N (uStar h N) := by
  rw [trRE_eq_shift p κ E y0 hy h N]
  refine trER_congr p κ E y0 _ _ N (fun k hk => ?_)
  have h0 := hpos k hk.le
  rw [ext_lt _ hk, uStar, Real.exp_log (div_pos (hpos (k + 1) hk) h0)]
  field_simp

/-! ## `F` is smooth -/

theorem contDiff_ext {N : ℕ} (k : ℕ) : ContDiff ℝ ∞ (fun w : Fin N → ℝ => ext w k) := by
  unfold ext
  split
  · fun_prop
  · exact contDiff_const

theorem contDiff_run (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (hE : ∀ k, ContDiff ℝ ∞ (E k)) (y0 : Vec3)
    (h : ℕ → ℝ) (N n : ℕ) :
    ContDiff ℝ ∞ (fun w : Fin N → ℝ =>
      matterRun E (widthRead p κ (fun k => h k * Real.exp (ext w k))) y0 n) := by
  induction n with
  | zero => exact contDiff_const
  | succ n ih =>
    have h1 := (hE n).comp ih
    have h1' : ∀ i, ContDiff ℝ ∞ (fun w : Fin N → ℝ =>
        E n (matterRun E (widthRead p κ (fun k => h k * Real.exp (ext w k))) y0 n) i) :=
      contDiff_pi.mp h1
    have h2 : ContDiff ℝ ∞ (fun w : Fin N → ℝ =>
        Real.exp (-(κ * (h n * Real.exp (ext w n)))) - 1) :=
      ((contDiff_const.mul (contDiff_const.mul (contDiff_ext n).exp)).neg.exp).sub contDiff_const
    simp only [matterRun, widthRead, adjR_mulVec]
    refine contDiff_pi.mpr (fun i => ?_)
    simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul, dotProduct, Fin.sum_univ_three]
    exact (h1' i).add ((h2.mul (((contDiff_const.mul (h1' 0)).add (contDiff_const.mul (h1' 1))).add
      (contDiff_const.mul (h1' 2)))).mul contDiff_const)

/-- **`F` is smooth**, for smooth travels. -/
theorem contDiff_F (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (hE : ∀ k, ContDiff ℝ ∞ (E k)) (y0 : Vec3)
    (h : ℕ → ℝ) (N : ℕ) : ContDiff ℝ ∞ (F p κ E y0 h N) := by
  have h1 := contDiff_pi.mp (contDiff_run p κ E hE y0 h N N)
  exact (h1 0).add (h1 1)

theorem contDiff_affineTravel (A : ℕ → Mat3) (s : ℕ → Vec3) (k : ℕ) :
    ContDiff ℝ ∞ (affineTravel A s k) := by
  refine contDiff_pi.mpr (fun i => ?_)
  simp only [affineTravel, Pi.add_apply, mulVec, dotProduct, Fin.sum_univ_three]
  fun_prop

/-! ## Taylor's theorem along a segment, in partial derivatives -/

/-- The partial derivative `∂_k f`, at each point. -/
noncomputable def pd {N : ℕ} (k : Fin N) (f : (Fin N → ℝ) → ℝ) (w : Fin N → ℝ) : ℝ :=
  fderiv ℝ f w (Pi.single k 1)

/-- The derivative along `u` is `Σ_k u_k ∂_k`. -/
theorem fderiv_eq_sum {N : ℕ} (f : (Fin N → ℝ) → ℝ) (w u : Fin N → ℝ) :
    fderiv ℝ f w u = ∑ k, u k * pd k f w := by
  conv_lhs => rw [← Finset.univ_sum_single u]
  rw [map_sum]
  refine Finset.sum_congr rfl (fun k _ => ?_)
  have : (Pi.single k (u k) : Fin N → ℝ) = u k • Pi.single k 1 := by
    rw [← Pi.single_smul, smul_eq_mul, mul_one]
  rw [this, map_smul, smul_eq_mul, pd]

/-- A partial derivative of a smooth function is smooth. -/
theorem contDiff_pd {N : ℕ} (k : Fin N) {f : (Fin N → ℝ) → ℝ} (hf : ContDiff ℝ ∞ f) :
    ContDiff ℝ ∞ (pd k f) :=
  (hf.fderiv_right (m := ∞) (by simp)).clm_apply contDiff_const

/-- Along the line `s ↦ s u` the derivative is `Σ_k u_k ∂_k f`. -/
theorem hasDerivAt_line {N : ℕ} {f : (Fin N → ℝ) → ℝ} (hf : ContDiff ℝ ∞ f) (u : Fin N → ℝ)
    (s : ℝ) : HasDerivAt (fun s : ℝ => f (s • u)) (∑ k, u k * pd k f (s • u)) s := by
  have h1 : HasDerivAt (fun s : ℝ => s • u) u s := by
    simpa using (hasDerivAt_id s).smul_const u
  have h2 := (hf.differentiable (by simp) (s • u)).hasFDerivAt.comp_hasDerivAt s h1
  rwa [fderiv_eq_sum] at h2

/-- **Taylor's theorem of second order in partial derivatives**, with the Lagrange remainder. -/
theorem taylor_two {N : ℕ} {f : (Fin N → ℝ) → ℝ} (hf : ContDiff ℝ ∞ f) (u : Fin N → ℝ) :
    ∃ θ ∈ Set.Ioo (0 : ℝ) 1, f u - f 0
      = ∑ k, u k * pd k f 0 + 1 / 2 * ∑ j, ∑ k, u j * u k * pd j (pd k f) (θ • u) := by
  have hg : ContDiff ℝ ∞ (fun s : ℝ => f (s • u)) := hf.comp (contDiff_id.smul contDiff_const)
  have hd1 : deriv (fun s : ℝ => f (s • u)) = fun s => ∑ k, u k * pd k f (s • u) :=
    funext (fun s => (hasDerivAt_line hf u s).deriv)
  have hd2 : ∀ s, iteratedDeriv 2 (fun s : ℝ => f (s • u)) s
      = ∑ j, ∑ k, u j * u k * pd j (pd k f) (s • u) := by
    intro s
    rw [iteratedDeriv_succ, iteratedDeriv_one, hd1]
    have h := HasDerivAt.fun_sum (u := Finset.univ) (fun k _ =>
      (hasDerivAt_line (contDiff_pd k hf) u s).const_mul (u k))
    rw [h.deriv, Finset.sum_comm]
    refine Finset.sum_congr rfl (fun k _ => ?_)
    rw [Finset.mul_sum]
    exact Finset.sum_congr rfl (fun j _ => by ring)
  obtain ⟨θ, hθ, h⟩ := taylor_mean_remainder_lagrange_iteratedDeriv (n := 1) (x₀ := (0 : ℝ))
    (x := 1) zero_ne_one (hg.of_le (by norm_num)).contDiffOn
  rw [Set.uIoo_of_lt zero_lt_one] at hθ
  refine ⟨θ, hθ, ?_⟩
  have hu : UniqueDiffWithinAt ℝ (Set.uIcc (0 : ℝ) 1) 0 :=
    uniqueDiffOn_uIcc zero_ne_one 0 Set.left_mem_uIcc
  rw [taylorWithinEval_succ, taylor_within_zero_eval, iteratedDerivWithin_one,
    (hasDerivAt_line hf u 0).hasDerivWithinAt.derivWithin hu, hd2] at h
  simp only [one_smul, zero_smul, sub_zero, one_pow, mul_one, smul_eq_mul] at h
  norm_num at h
  linarith

/-! ## The first-order law -/

/-- **The first-order law with its remainder** (paper 6, Prop. p:first), for smooth travels, a start
every read leaves alone, any rate `κ`, and positive widths `h_0, …, h_N` (the last enters `u*` alone).
`F` is smooth; `Tr_RE - Tr_ER = F(u*) - F(0)`; and for some `θ` in `(0, 1)` it is
`Σ_k u*_k ∂_k F(0) + ½ Σ_{j,k} u*_j u*_k ∂_j ∂_k F(θ u*)`. -/
theorem excess_first_order_smooth (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (hE : ∀ k, ContDiff ℝ ∞ (E k))
    (y0 : Vec3) (hy : adjU p ⬝ᵥ y0 = 0) (h : ℕ → ℝ) (N : ℕ) (hpos : ∀ k, k ≤ N → 0 < h k) :
    ContDiff ℝ ∞ (F p κ E y0 h N) ∧
    trRE p κ E y0 h N - trER p κ E y0 h N = F p κ E y0 h N (uStar h N) - F p κ E y0 h N 0 ∧
    ∃ θ ∈ Set.Ioo (0 : ℝ) 1, trRE p κ E y0 h N - trER p κ E y0 h N
      = ∑ k, uStar h N k * pd k (F p κ E y0 h N) 0
        + 1 / 2 * ∑ j, ∑ k, uStar h N j * uStar h N k
          * pd j (pd k (F p κ E y0 h N)) (θ • uStar h N) := by
  have hF := contDiff_F p κ E hE y0 h N
  have he : trRE p κ E y0 h N - trER p κ E y0 h N
      = F p κ E y0 h N (uStar h N) - F p κ E y0 h N 0 := by
    rw [trRE_eq_F p κ E y0 hy h N hpos, ← trER_eq_F]
  refine ⟨hF, he, ?_⟩
  rw [he]
  exact taylor_two hF (uStar h N)

/-- **The first-order law with its remainder** (paper 6, Prop. p:first), for the affine travels of the
paper's model, from `y₀ = 0`. -/
theorem excess_first_order (p κ : ℝ) (A : ℕ → Mat3) (s : ℕ → Vec3) (h : ℕ → ℝ) (N : ℕ)
    (hpos : ∀ k, k ≤ N → 0 < h k) :
    ContDiff ℝ ∞ (F p κ (affineTravel A s) 0 h N) ∧
    trRE p κ (affineTravel A s) 0 h N - trER p κ (affineTravel A s) 0 h N
      = F p κ (affineTravel A s) 0 h N (uStar h N) - F p κ (affineTravel A s) 0 h N 0 ∧
    ∃ θ ∈ Set.Ioo (0 : ℝ) 1,
      trRE p κ (affineTravel A s) 0 h N - trER p κ (affineTravel A s) 0 h N
        = ∑ k, uStar h N k * pd k (F p κ (affineTravel A s) 0 h N) 0
          + 1 / 2 * ∑ j, ∑ k, uStar h N j * uStar h N k
            * pd j (pd k (F p κ (affineTravel A s) 0 h N)) (θ • uStar h N) :=
  excess_first_order_smooth p κ _ (contDiff_affineTravel A s) 0 (dotProduct_zero _) h N hpos

/-- **The relative excess**, over the symmetric order's count: `D = Σ_k u*_k ρ_k` plus the
second-order remainder over `Tr_sym`, with `ρ_k = ∂_k F(0) / Tr_sym`. -/
theorem relative_excess (p κ : ℝ) (A : ℕ → Mat3) (s : ℕ → Vec3) (h : ℕ → ℝ) (N : ℕ)
    (hpos : ∀ k, k ≤ N → 0 < h k) :
    ∃ θ ∈ Set.Ioo (0 : ℝ) 1,
      (trRE p κ (affineTravel A s) 0 h N - trER p κ (affineTravel A s) 0 h N)
          / trSym p κ (affineTravel A s) 0 h N
        = ∑ k, uStar h N k
            * (pd k (F p κ (affineTravel A s) 0 h N) 0 / trSym p κ (affineTravel A s) 0 h N)
          + (1 / 2 * ∑ j, ∑ k, uStar h N j * uStar h N k
            * pd j (pd k (F p κ (affineTravel A s) 0 h N)) (θ • uStar h N))
            / trSym p κ (affineTravel A s) 0 h N := by
  obtain ⟨-, -, θ, hθ, he⟩ := excess_first_order p κ A s h N hpos
  refine ⟨θ, hθ, ?_⟩
  rw [he, add_div, Finset.sum_div]
  congr 1
  exact Finset.sum_congr rfl (fun k _ => mul_div_assoc _ _ _)

/-! ## Proportional to how fast the read changes -/

/-- Widths that start at `h` and take the log step `ε c_k` from frame `k` to frame `k + 1`. -/
noncomputable def ramp (h : ℝ) (c : ℕ → ℝ) (ε : ℝ) (k : ℕ) : ℝ :=
  h * Real.exp (ε * ∑ j ∈ Finset.range k, c j)

theorem uStar_ramp (h : ℝ) (hh : 0 < h) (c : ℕ → ℝ) (ε : ℝ) (N : ℕ) (k : Fin N) :
    uStar (ramp h c ε) N k = ε * c k := by
  unfold uStar ramp
  rw [mul_div_mul_left _ _ hh.ne', ← Real.exp_sub, Real.log_exp, Finset.sum_range_succ]
  ring

/-- **The excess is proportional, at first order, to how fast the read changes.** On widths with log
steps `ε c_k` the excess is differentiable in `ε` at `0`, where it is zero, and its derivative is
`Σ_k c_k ∂_k F(0)`, with `F` at the constant width `h`. -/
theorem excess_rate (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (hE : ∀ k, ContDiff ℝ ∞ (E k))
    (y0 : Vec3) (hy : adjU p ⬝ᵥ y0 = 0) (h : ℝ) (c : ℕ → ℝ) (N : ℕ) :
    trRE p κ E y0 (ramp h c 0) N - trER p κ E y0 (ramp h c 0) N = 0 ∧
    HasDerivAt (fun ε => trRE p κ E y0 (ramp h c ε) N - trER p κ E y0 (ramp h c ε) N)
      (∑ k : Fin N, c k * pd k (F p κ E y0 (fun _ => h) N) 0) 0 := by
  have hF := contDiff_F p κ E hE y0 (fun _ => h) N
  have h1 : ∀ ε, trER p κ E y0 (ramp h c ε) N
      = F p κ E y0 (fun _ => h) N (ε • fun k : Fin N => ∑ j ∈ Finset.range k, c j) := by
    intro ε
    refine trER_congr p κ E y0 _ _ N (fun k hk => ?_)
    rw [ext_lt _ hk, ramp, Pi.smul_apply, smul_eq_mul]
  have h2 : ∀ ε, trRE p κ E y0 (ramp h c ε) N
      = F p κ E y0 (fun _ => h) N (ε • fun k : Fin N => ∑ j ∈ Finset.range (k + 1), c j) := by
    intro ε
    rw [trRE_eq_shift p κ E y0 hy]
    refine trER_congr p κ E y0 _ _ N (fun k hk => ?_)
    rw [ext_lt _ hk, ramp, Pi.smul_apply, smul_eq_mul]
  constructor
  · rw [h1, h2, zero_smul, zero_smul, sub_self]
  · have h3 := (hasDerivAt_line hF (fun k : Fin N => ∑ j ∈ Finset.range (k + 1), c j) 0).sub
      (hasDerivAt_line hF (fun k : Fin N => ∑ j ∈ Finset.range k, c j) 0)
    simp only [zero_smul, ← Finset.sum_sub_distrib] at h3
    refine (h3.congr_deriv ?_).congr_of_eventuallyEq (Eventually.of_forall fun ε => ?_)
    · refine Finset.sum_congr rfl (fun k _ => ?_)
      rw [Finset.sum_range_succ]
      ring
    · simp only [h1, h2, Pi.sub_apply]

/-- **A slow change leaves an excess.** Where the first-order sum is not zero, the two orders hold
different counts at every small enough `ε ≠ 0`. -/
theorem slow_change_leaves_excess (p κ : ℝ) (E : ℕ → Vec3 → Vec3) (hE : ∀ k, ContDiff ℝ ∞ (E k))
    (y0 : Vec3) (hy : adjU p ⬝ᵥ y0 = 0) (h : ℝ) (c : ℕ → ℝ) (N : ℕ)
    (hc : ∑ k : Fin N, c k * pd k (F p κ E y0 (fun _ => h) N) 0 ≠ 0) :
    ∀ᶠ ε in 𝓝[≠] (0 : ℝ), trRE p κ E y0 (ramp h c ε) N ≠ trER p κ E y0 (ramp h c ε) N := by
  filter_upwards [(excess_rate p κ E hE y0 hy h c N).2.eventually_ne (c := 0) hc] with ε hε heq
  exact hε (sub_eq_zero.mpr heq)

/-! ## A changing read leaves an excess, exactly -/

/-- The count is linear. -/
theorem count_affine (y v z : Vec3) (A : Mat3) (α : ℝ) :
    count (A *ᵥ (y + α • v) + z) = count (A *ᵥ y + z) + α * count (A *ᵥ v) := by
  rw [mulVec_add, mulVec_smul]
  simp only [count, Pi.add_apply, Pi.smul_apply, smul_eq_mul]
  ring

/-- **The excess of one change**, exactly. When every width up to frame `M` is the same and only frame
`M + 1`, the last, may differ, the excess after `M + 2` frames is
`(exp (-κ h_{M+1}) - exp (-κ h_M)) (uᵀ x) t(A_{M+1} v)`, with `x = E_M x_M` the travel-first state just
before the read of frame `M`. -/
theorem last_change_excess (p κ : ℝ) (A : ℕ → Mat3) (s : ℕ → Vec3) (y0 : Vec3)
    (hy : adjU p ⬝ᵥ y0 = 0) (h : ℕ → ℝ) (M : ℕ) (hc : ∀ k, k < M → h (k + 1) = h k) :
    trRE p κ (affineTravel A s) y0 h (M + 2) - trER p κ (affineTravel A s) y0 h (M + 2)
      = (Real.exp (-(κ * h (M + 1))) - Real.exp (-(κ * h M)))
        * (adjU p ⬝ᵥ affineTravel A s M (matterRun (affineTravel A s) (widthRead p κ h) y0 M))
        * count (A (M + 1) *ᵥ adjV p) := by
  have hx : matterRun (affineTravel A s) (widthRead p κ (fun k => h (k + 1))) y0 M
      = matterRun (affineTravel A s) (widthRead p κ h) y0 M := by
    refine matterRun_congr _ _ _ y0 M (fun k hk => ?_)
    funext y
    simp only [widthRead, hc k hk]
  have key : ∀ g : ℕ → ℝ, trER p κ (affineTravel A s) y0 g (M + 2)
      = count (affineTravel A s (M + 1) (adjR p (κ * g M) *ᵥ
        affineTravel A s M (matterRun (affineTravel A s) (widthRead p κ g) y0 M))) :=
    fun g => adjR_keeps_count p _ _
  rw [trRE_eq_shift p κ _ y0 hy, key, key, hx]
  generalize affineTravel A s M (matterRun (affineTravel A s) (widthRead p κ h) y0 M) = x
  rw [adjR_mulVec, adjR_mulVec, affineTravel, affineTravel, count_affine, count_affine]
  ring

/-- What the model's travel does to the count of `v`: `t(L(ω) v) = σ (exp (-ω) - 1)`. -/
theorem count_adjL_adjV (p w : ℝ) :
    count (adjL w *ᵥ adjV p) = adjSigma p * (Real.exp (-w) - 1) := by
  simp [count, adjL, adjV, mulVec_diagonal]
  ring

/-- **When one change leaves an excess**, in the paper's model with `0 < p < 1`: exactly when the read
acts (`κ ≠ 0`), its width changes (`h_{M+1} ≠ h_M`), the last frame washes (`Ω_{M+1} ≠ 0`) and the
state before the read of frame `M` is not one every read leaves alone (`uᵀ x ≠ 0`). -/
theorem model_excess_iff (p κ : ℝ) (h0 : 0 < p) (h1 : p < 1) (Ω S : ℕ → ℝ) (y0 : Vec3)
    (hy : adjU p ⬝ᵥ y0 = 0) (h : ℕ → ℝ) (M : ℕ) (hc : ∀ k, k < M → h (k + 1) = h k) :
    trRE p κ (modelTravel Ω S) y0 h (M + 2) ≠ trER p κ (modelTravel Ω S) y0 h (M + 2) ↔
      κ ≠ 0 ∧ h (M + 1) ≠ h M ∧ Ω (M + 1) ≠ 0 ∧
        adjU p ⬝ᵥ modelTravel Ω S M (matterRun (modelTravel Ω S) (widthRead p κ h) y0 M) ≠ 0 := by
  have hσ := (adjSigma_pos p h0 h1).ne'
  have he : Real.exp (-(κ * h (M + 1))) - Real.exp (-(κ * h M)) = 0
      ↔ κ = 0 ∨ h (M + 1) = h M := by
    rw [sub_eq_zero, Real.exp_eq_exp, neg_inj, mul_eq_mul_left_iff, or_comm]
  have hw : Real.exp (-Ω (M + 1)) - 1 = 0 ↔ Ω (M + 1) = 0 := by
    rw [sub_eq_zero, Real.exp_eq_one_iff, neg_eq_zero]
  rw [← sub_ne_zero, modelTravel, last_change_excess p κ _ _ y0 hy h M hc, count_adjL_adjV]
  simp only [ne_eq, mul_eq_zero, he, hw, hσ, false_or, not_or]
  exact ⟨fun ⟨⟨⟨a, b⟩, x⟩, w⟩ => ⟨a, b, w, x⟩, fun ⟨a, b, w, x⟩ => ⟨⟨⟨a, b⟩, x⟩, w⟩⟩

/-- **Two frames from nothing.** The excess is
`(exp (-κ h₁) - exp (-κ h₀)) (exp (-Ω₁) - 1) σ² S₀ / 2`. -/
theorem two_frame_excess (p κ : ℝ) (Ω S h : ℕ → ℝ) :
    trRE p κ (modelTravel Ω S) 0 h 2 - trER p κ (modelTravel Ω S) 0 h 2
      = (Real.exp (-(κ * h 1)) - Real.exp (-(κ * h 0))) * (Real.exp (-Ω 1) - 1)
        * (adjSigma p ^ 2 * S 0 / 2) := by
  have hl := last_change_excess p κ (fun k => adjL (Ω k)) (fun k => ![S k, 0, 0]) 0
    (dotProduct_zero _) h 0 (fun k hk => absurd hk (Nat.not_lt_zero k))
  have hx : adjU p ⬝ᵥ affineTravel (fun k => adjL (Ω k)) (fun k => ![S k, 0, 0]) 0 0
      = adjSigma p * S 0 / 2 := by
    simp [affineTravel, adjU, dotProduct, Fin.sum_univ_three]
    ring
  rw [count_adjL_adjV, matterRun, hx] at hl
  rw [modelTravel, hl]
  ring

/-- **Two frames leave an excess exactly when the read changes**, given a source, a wash and a read:
for `0 < p < 1`, exactly when `κ ≠ 0`, `h₁ ≠ h₀`, `Ω₁ ≠ 0` and `S₀ ≠ 0`. -/
theorem two_frame_excess_iff (p κ : ℝ) (h0 : 0 < p) (h1 : p < 1) (Ω S h : ℕ → ℝ) :
    trRE p κ (modelTravel Ω S) 0 h 2 ≠ trER p κ (modelTravel Ω S) 0 h 2 ↔
      κ ≠ 0 ∧ h 1 ≠ h 0 ∧ Ω 1 ≠ 0 ∧ S 0 ≠ 0 := by
  have hσ := (adjSigma_pos p h0 h1).ne'
  have he : Real.exp (-(κ * h 1)) - Real.exp (-(κ * h 0)) = 0 ↔ κ = 0 ∨ h 1 = h 0 := by
    rw [sub_eq_zero, Real.exp_eq_exp, neg_inj, mul_eq_mul_left_iff, or_comm]
  have hw : Real.exp (-Ω 1) - 1 = 0 ↔ Ω 1 = 0 := by
    rw [sub_eq_zero, Real.exp_eq_one_iff, neg_eq_zero]
  rw [← sub_ne_zero, two_frame_excess]
  simp only [ne_eq, mul_eq_zero, div_eq_zero_iff, he, hw, pow_eq_zero_iff two_ne_zero, hσ, false_or,
    two_ne_zero, or_false, not_or]
  exact ⟨fun ⟨⟨⟨a, b⟩, w⟩, x⟩ => ⟨a, b, w, x⟩, fun ⟨a, b, w, x⟩ => ⟨⟨⟨a, b⟩, w⟩, x⟩⟩

/-- **A changing read leaves an excess**: one instance. Even mixing `p = 1/2`, rate `κ = 1`, two frames
of widths `1` and `2`, one unit of source and one of washout a frame. The read-first count is more than
the travel-first count by `(e⁻¹ - e⁻²)(1 - e⁻¹) / 2 > 0`. -/
theorem explicit_excess :
    trRE (1 / 2) 1 (modelTravel (fun _ => 1) (fun _ => 1)) 0 (fun k => k + 1) 2
        - trER (1 / 2) 1 (modelTravel (fun _ => 1) (fun _ => 1)) 0 (fun k => k + 1) 2
      = (Real.exp (-1) - Real.exp (-2)) * (1 - Real.exp (-1)) / 2 ∧
    0 < (Real.exp (-1) - Real.exp (-2)) * (1 - Real.exp (-1)) / 2 ∧
    trRE (1 / 2) 1 (modelTravel (fun _ => 1) (fun _ => 1)) 0 (fun k => k + 1) 2
      ≠ trER (1 / 2) 1 (modelTravel (fun _ => 1) (fun _ => 1)) 0 (fun k => k + 1) 2 := by
  have h1 : Real.exp (-2) < Real.exp (-1) := Real.exp_lt_exp.mpr (by norm_num)
  have h2 : Real.exp (-1) < 1 := by rw [← Real.exp_zero]; exact Real.exp_lt_exp.mpr (by norm_num)
  have hpos : 0 < (Real.exp (-1) - Real.exp (-2)) * (1 - Real.exp (-1)) / 2 :=
    div_pos (mul_pos (sub_pos.mpr h1) (sub_pos.mpr h2)) two_pos
  have he : trRE (1 / 2) 1 (modelTravel (fun _ => 1) (fun _ => 1)) 0 (fun k => k + 1) 2
        - trER (1 / 2) 1 (modelTravel (fun _ => 1) (fun _ => 1)) 0 (fun k => k + 1) 2
      = (Real.exp (-1) - Real.exp (-2)) * (1 - Real.exp (-1)) / 2 := by
    rw [two_frame_excess, adjSigma_sq (1 / 2) (by norm_num) (by norm_num)]
    norm_num
    ring
  exact ⟨he, hpos, fun heq => absurd (he ▸ sub_eq_zero.mpr heq) hpos.ne'⟩

end CIRISHolon.ExcessFirstOrder
