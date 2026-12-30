/-
CIRISHolon.NoLogAtOne: at the walk's own strength no node of the beat but the origin is massless.

HAND-5 (`conformance/unify/HAND5_STAKE.md`, section 2) gives each mode the mass `m(k) = λ G(k) / 3`, the leak of
`ReadLeak.beat_leak` read once a beat, and carries it in the four-band carrier `W = E diag(U, U†) E`,
`E = mix (m / 2)` (`MirrorCarrier.carrier`). At a node the carrier is the node's sign times `mix m`
(`MirrorCarrier.node_carrier`): its two halves turn by `∓ m`, and the gap between them closes exactly when `m` is a
whole multiple of `π`. The beat's 36 nodes fall in ten orbits (`lorentz3c_runs/geometry/NODES.md`; `ConeCount.count`).

PROVED.

  The nodes and their masses (item 1).
  * `gs`, `gc`, `gs_sq`, `gc_sq`, `gs_bounds`, `gc_bounds`  The golden numbers of the off-axis nodes:
                         `sin θ = (sqrt 5 - 1) / 2`, `cos θ = sqrt (sin θ)`.
  * `θn`, `sin_θn`, `cos_θn`, `cos_two_θn`  The off-axis angle `θ = arcsin ((sqrt 5 - 1) / 2)`.
  * `gfun`, `G_eq_sum`, `gfun_neg`, `G_signed_perm`  `G` is a sum over axes of one even function, so it is the same
                         at every node of an orbit (signs and permutations of the components).
  * `g_zero`, `g_pi3`, `g_2pi3`, `g_pi`, `g_pi2`, `g_θ`, `g_piθ`, `g_θpi`, `cos_2pi3`, `sqrt5_sq`,
    `sqrt5_bounds`  That function at the nodes' components.
  * `rep`, `orbitM`, `orbitM_eq`  One node of each orbit, and its mass at `λ = 1`, exactly:
                         `0, 7/6, 5/2, 8/3, 16/3, 8, 6, 6, 6 - 4 cos θ - 2 sin θ, 6 + 4 cos θ - 2 sin θ`.
  * `M8_bounds`, `M9_bounds`  `1.619 < 6 - 4 cos θ - 2 sin θ < 1.6197` and `7.908 < 6 + 4 cos θ - 2 sin θ < 7.909`.
  * `jBelow`, `between_at_one`, `sin_ne_zero_between`, `nearest`  A number strictly between two multiples of `π` has nonzero sine, and its
                         distance to `π ℤ` is the smaller of its two distances.
  * `μ`, `halfGap_pos`, `halfGap_nearest`, `halfGap_attained`  Each nonzero orbit's half-gap, the distance of its
                         mass to `π ℤ`, in closed form: `7/6`, `π - 5/2`, `π - 8/3`, `2π - 16/3`, `3π - 8`, `2π - 6`
                         (the corners, `0.283`), `2π - 6`, `π - (6 - 4 cos θ - 2 sin θ)`, `3π - (6 + 4 cos θ - 2 sin θ)`.
  * `mix_scalar_iff`     The node's carrier `mix m` is a multiple of the identity, its gap closed, exactly when
                         `sin m = 0`.
  * `gapped_at_one`      At `λ = 1` every node off the origin is gapped: `sin m ≠ 0`, and
                         `WilsonRead.gap_iff` refuses a zero level at its half-gap.

  The logarithm (items 2, 3).
  * `massless_at_one`    At `λ = 1` the only massless orbit is the origin.
  * `no_log_at_one`      So the count of massless cones at `λ = 1` is the origin's alone (bit pattern `1`), and its
                         logarithm in `ConeCount`'s sense is `ConeCount.share 1 = 0` (`ConeCount.origin_cancels`).

  The closings (item 4).
  * `one_le_of_pos`, `closing_cases`  For `0 < λ ≤ 1` the gap of an orbit of mass `M` closes exactly at `λ = j π / M` for the
                         whole `j` with `1 ≤ j` and `j π ≤ M`.
  * `closings`           Orbit by orbit, in `(0, 1]`: `(π, π, π)` at `π/8` and `π/4`; the corners at `π/6`;
                         `(π, π, 0)` at `3π/16`; the orbit at `π - θ` at `π / M₉` and `2π / M₉`; no other.
  * `closing_above_quarter`  In `(π/4, 1]` exactly one gap closes: the four nodes at `π - θ`, at
                         `λ = 2π / (6 + 4 cos θ - 2 sin θ) = 0.79448`.
  * `wrapped_zero`       The wrapped mass `dist (m, 2π ℤ)` is zero (`cos m = 1`) in `(0, 1]` only at `(π, π, π)` at
                         `π/4` and at the orbit at `π - θ` at `2π / M₉`.

WHAT THE RECORD SUPPORTS. `ConeCount` defines a node's logarithm only for a massless cone, from its velocity matrix
(`nodeE`, `nodeB`). It has no definition of a gapped cone's contribution. This file proves that at `λ = 1` the
massless cones are the origin's alone and that their share is zero. A full statement, that a gapped node contributes
no logarithm to light's response, needs a definition of a gapped cone's contribution to the coefficient `L` of
`L ln (1 / q)` (zero for `q` below its half-gap) and its proof from the carrier.
-/
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse
import CIRISHolon.ReadLaw
import CIRISHolon.WilsonRead
import CIRISHolon.ConeCount
import CIRISHolon.MirrorCarrier

namespace CIRISHolon.NoLogAtOne

open Real

/-! ## The golden numbers of the off-axis nodes. -/

/-- `sin θ = (sqrt 5 - 1) / 2`. -/
noncomputable def gs : ℝ := (Real.sqrt 5 - 1) / 2

/-- `cos θ = sqrt (sin θ)`. -/
noncomputable def gc : ℝ := Real.sqrt gs

theorem sqrt5_sq : Real.sqrt 5 ^ 2 = 5 := Real.sq_sqrt (by norm_num)

theorem sqrt5_bounds : 2.2360 < Real.sqrt 5 ∧ Real.sqrt 5 < 2.2361 := by
  have h := sqrt5_sq
  have h0 := Real.sqrt_nonneg 5
  constructor <;> nlinarith

theorem gs_bounds : 0.6180 < gs ∧ gs < 0.61805 := by
  obtain ⟨a, b⟩ := sqrt5_bounds
  unfold gs; constructor <;> linarith

theorem gs_sq : gs ^ 2 = 1 - gs := by
  unfold gs; have := sqrt5_sq; nlinarith

theorem gc_sq : gc ^ 2 = gs := Real.sq_sqrt (by linarith [gs_bounds.1])

theorem gc_bounds : 0.7861 < gc ∧ gc < 0.7862 := by
  have h := gc_sq
  have h0 := Real.sqrt_nonneg gs
  have hb := gs_bounds
  have hgc : gc = Real.sqrt gs := rfl
  rw [← hgc] at h0
  constructor <;> nlinarith

/-- The off-axis angle. -/
noncomputable def θn : ℝ := Real.arcsin gs

theorem sin_θn : Real.sin θn = gs :=
  Real.sin_arcsin (by linarith [gs_bounds.1]) (by linarith [gs_bounds.2])

theorem cos_θn : Real.cos θn = gc := by
  rw [θn, Real.cos_arcsin, show 1 - gs ^ 2 = gs by rw [gs_sq]; ring]
  rfl

theorem cos_two_θn : Real.cos (2 * θn) = 2 * gs - 1 := by
  rw [Real.cos_two_mul, cos_θn, gc_sq]

/-! ## `G` at the nodes. -/

/-- One axis's term of `G`. -/
noncomputable def gfun (x : ℝ) : ℝ := 4 * (1 - Real.cos x) + (1 - Real.cos (2 * x))

theorem G_eq_sum (k : Fin 3 → ℝ) : ReadLaw.G k = ∑ a : Fin 3, gfun (k a) := rfl

theorem gfun_neg (x : ℝ) : gfun (-x) = gfun x := by
  simp [gfun, Real.cos_neg, mul_neg]

/-- **`G` is the same at every node of an orbit:** signs and permutations of the components. -/
theorem G_signed_perm (σ : Equiv.Perm (Fin 3)) (e : Fin 3 → ℝ) (he : ∀ a, e a = 1 ∨ e a = -1)
    (k : Fin 3 → ℝ) : ReadLaw.G (fun a => e a * k (σ a)) = ReadLaw.G k := by
  rw [G_eq_sum, G_eq_sum]
  have h : ∀ a, gfun (e a * k (σ a)) = gfun (k (σ a)) := by
    intro a
    rcases he a with h | h <;> rw [h]
    · rw [one_mul]
    · rw [neg_one_mul, gfun_neg]
  simp only [h]
  exact Equiv.sum_comp σ (fun a => gfun (k a))

theorem g_zero : gfun 0 = 0 := by simp [gfun]

theorem cos_2pi3 : Real.cos (2 * (π / 3)) = -1 / 2 := by
  rw [Real.cos_two_mul, Real.cos_pi_div_three]; norm_num

theorem g_pi3 : gfun (π / 3) = 7 / 2 := by
  simp only [gfun, Real.cos_pi_div_three, cos_2pi3]; norm_num

theorem g_2pi3 : gfun (2 * (π / 3)) = 15 / 2 := by
  have h : Real.cos (2 * (2 * (π / 3))) = -1 / 2 := by rw [Real.cos_two_mul, cos_2pi3]; norm_num
  simp only [gfun, cos_2pi3, h]; norm_num

theorem g_pi : gfun π = 8 := by
  simp only [gfun, Real.cos_pi, show 2 * π = 2 * π from rfl, Real.cos_two_pi]; norm_num

theorem g_pi2 : gfun (π / 2) = 6 := by
  simp only [gfun, Real.cos_pi_div_two, show 2 * (π / 2) = π by ring, Real.cos_pi]; norm_num

theorem g_θ : gfun θn = 6 - 4 * gc - 2 * gs := by
  simp only [gfun, cos_θn, cos_two_θn]; ring

theorem g_piθ : gfun (π - θn) = 6 + 4 * gc - 2 * gs := by
  have h : Real.cos (2 * (π - θn)) = 2 * gs - 1 := by
    rw [Real.cos_two_mul, Real.cos_pi_sub, cos_θn, neg_sq, gc_sq]
  simp only [gfun, Real.cos_pi_sub, cos_θn, h]; ring

theorem g_θpi : gfun (θn - π) = 6 + 4 * gc - 2 * gs := by
  rw [show θn - π = -(π - θn) by ring, gfun_neg, g_piθ]

/-- One node of each orbit, in `ConeCount`'s order: the origin, `(π/3) e_a`, `(2π/3) e_a`, `π e_a`, `(π, π, 0)`,
`(π, π, π)`, the corners with product positive and negative, `θ ε` and `(π - θ) ε` with `ε_x ε_y ε_z = -1`. -/
noncomputable def rep : Fin 10 → (Fin 3 → ℝ)
  | 0 => ![0, 0, 0]
  | 1 => ![π / 3, 0, 0]
  | 2 => ![2 * (π / 3), 0, 0]
  | 3 => ![π, 0, 0]
  | 4 => ![π, π, 0]
  | 5 => ![π, π, π]
  | 6 => ![π / 2, π / 2, π / 2]
  | 7 => ![π / 2, π / 2, -(π / 2)]
  | 8 => ![θn, θn, -θn]
  | 9 => ![π - θn, π - θn, -(π - θn)]

/-- The mass at `λ = 1` of each orbit. -/
noncomputable def orbitM : Fin 10 → ℝ
  | 0 => 0
  | 1 => 7 / 6
  | 2 => 5 / 2
  | 3 => 8 / 3
  | 4 => 16 / 3
  | 5 => 8
  | 6 => 6
  | 7 => 6
  | 8 => 6 - 4 * gc - 2 * gs
  | 9 => 6 + 4 * gc - 2 * gs

/-- **The mass `G / 3` at each orbit's node, exactly.** -/
theorem orbitM_eq (i : Fin 10) : orbitM i = ReadLaw.G (rep i) / 3 := by
  rw [G_eq_sum, Fin.sum_univ_three]
  fin_cases i <;>
    simp [orbitM, rep, g_zero, g_pi3, g_2pi3, g_pi, g_pi2, g_θ, g_piθ, g_θpi, gfun_neg] <;> ring

theorem M8_bounds : 1.619 < 6 - 4 * gc - 2 * gs ∧ 6 - 4 * gc - 2 * gs < 1.6197 := by
  obtain ⟨a, b⟩ := gs_bounds
  obtain ⟨c, d⟩ := gc_bounds
  constructor <;> linarith

theorem M9_bounds : 7.908 < 6 + 4 * gc - 2 * gs ∧ 6 + 4 * gc - 2 * gs < 7.909 := by
  obtain ⟨a, b⟩ := gs_bounds
  obtain ⟨c, d⟩ := gc_bounds
  constructor <;> linarith

/-! ## Gaps. -/

/-- A number strictly between two multiples of `π` has nonzero sine. -/
theorem sin_ne_zero_between (x : ℝ) (j : ℤ) (h1 : j * π < x) (h2 : x < (j + 1) * π) :
    Real.sin x ≠ 0 := by
  intro h
  obtain ⟨n, hn⟩ := Real.sin_eq_zero_iff.mp h
  have hp := Real.pi_pos
  have a : (j : ℝ) < n := by
    by_contra hc; push_neg at hc
    have := mul_le_mul_of_nonneg_right hc hp.le
    linarith
  have b : (n : ℝ) < j + 1 := by
    by_contra hc; push_neg at hc
    have := mul_le_mul_of_nonneg_right hc hp.le
    linarith
  have a' : j < n := by exact_mod_cast a
  have b' : n < j + 1 := by exact_mod_cast b
  omega

/-- **The distance to `π ℤ` is the smaller of the two distances.** -/
theorem nearest (m μ : ℝ) (j : ℤ) (h1 : j * π < m) (h2 : m < (j + 1) * π) (ha : μ ≤ m - j * π)
    (hb : μ ≤ (j + 1) * π - m) : ∀ j' : ℤ, μ ≤ |m - j' * π| := by
  intro j'
  have hp := Real.pi_pos
  rcases le_or_gt j' j with h | h
  · have hc : (j' : ℝ) ≤ j := by exact_mod_cast h
    have := mul_le_mul_of_nonneg_right hc hp.le
    rw [abs_of_pos (by linarith)]
    linarith
  · have hc : (j : ℝ) + 1 ≤ j' := by exact_mod_cast h
    have := mul_le_mul_of_nonneg_right hc hp.le
    rw [abs_of_neg (by linarith)]
    linarith

/-- Each orbit's half-gap at `λ = 1`, the distance of its mass to `π ℤ`. -/
noncomputable def μ : Fin 10 → ℝ
  | 0 => 0
  | 1 => 7 / 6
  | 2 => π - 5 / 2
  | 3 => π - 8 / 3
  | 4 => 2 * π - 16 / 3
  | 5 => 3 * π - 8
  | 6 => 2 * π - 6
  | 7 => 2 * π - 6
  | 8 => π - (6 - 4 * gc - 2 * gs)
  | 9 => 3 * π - (6 + 4 * gc - 2 * gs)

/-- The multiple of `π` below each orbit's mass. -/
def jBelow : Fin 10 → ℤ
  | 0 => 0 | 1 => 0 | 2 => 0 | 3 => 0 | 4 => 1 | 5 => 2 | 6 => 1 | 7 => 1 | 8 => 0 | 9 => 2

theorem between_at_one (i : Fin 10) (hi : i ≠ 0) :
    (jBelow i : ℝ) * π < orbitM i ∧ orbitM i < (jBelow i + 1) * π ∧
      μ i ≤ orbitM i - jBelow i * π ∧ μ i ≤ (jBelow i + 1) * π - orbitM i := by
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  obtain ⟨a8, b8⟩ := M8_bounds
  obtain ⟨a9, b9⟩ := M9_bounds
  fin_cases i
  · exact absurd rfl hi
  all_goals (simp only [orbitM, μ, jBelow]; push_cast; refine ⟨?_, ?_, ?_, ?_⟩ <;> linarith)

theorem halfGap_pos (i : Fin 10) (hi : i ≠ 0) : 0 < μ i := by
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  obtain ⟨a8, b8⟩ := M8_bounds
  obtain ⟨a9, b9⟩ := M9_bounds
  fin_cases i
  · exact absurd rfl hi
  all_goals simp [μ]
  all_goals linarith

/-- **The half-gap is the distance to `π ℤ`.** -/
theorem halfGap_nearest (i : Fin 10) (hi : i ≠ 0) : ∀ j : ℤ, μ i ≤ |orbitM i - j * π| := by
  obtain ⟨h1, h2, ha, hb⟩ := between_at_one i hi
  exact nearest _ _ _ h1 h2 ha hb

theorem halfGap_attained (i : Fin 10) (hi : i ≠ 0) : ∃ j : ℤ, μ i = |orbitM i - j * π| := by
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  obtain ⟨a8, b8⟩ := M8_bounds
  obtain ⟨a9, b9⟩ := M9_bounds
  fin_cases i
  · exact absurd rfl hi
  · exact ⟨0, by simp only [μ, orbitM]; push_cast; rw [zero_mul, sub_zero, abs_of_pos (by norm_num)]⟩
  · exact ⟨1, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩
  · exact ⟨1, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩
  · exact ⟨2, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩
  · exact ⟨3, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩
  · exact ⟨2, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩
  · exact ⟨2, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩
  · exact ⟨1, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩
  · exact ⟨3, by simp [μ, orbitM]; rw [abs_of_neg (by linarith)]; ring⟩

/-- **The node's carrier is a multiple of the identity exactly when `sin m = 0`.** -/
theorem mix_scalar_iff (m : ℝ) :
    (MirrorCarrier.mix m : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ)
        = ((Real.cos m : ℂ)) • (1 : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) ↔ Real.sin m = 0 := by
  rw [MirrorCarrier.mix, ← Matrix.fromBlocks_one, Matrix.fromBlocks_smul, Matrix.fromBlocks_inj]
  simp only [smul_zero, true_and, and_true]
  constructor
  · intro h
    have h1 := congrFun (congrFun h.1 0) 0
    simp at h1
    rw [← Complex.ofReal_sin] at h1
    exact_mod_cast h1
  · intro h
    simp [h]

/-- **At `λ = 1` every node off the origin is gapped,** and `WilsonRead.gap_iff` refuses a zero level at its
    half-gap. -/
theorem gapped_at_one (i : Fin 10) (hi : i ≠ 0) :
    Real.sin (orbitM i) ≠ 0 ∧ ¬ (WilsonRead.dirac 0 (μ i) * WilsonRead.dirac 0 (μ i) = 0) := by
  obtain ⟨h1, h2, -, -⟩ := between_at_one i hi
  refine ⟨sin_ne_zero_between _ _ h1 h2, ?_⟩
  rw [WilsonRead.gap_iff]
  exact (halfGap_pos i hi).ne'

/-! ## The logarithm. -/

/-- **At `λ = 1` the only massless orbit is the origin.** -/
theorem massless_at_one (i : Fin 10) : Real.sin (orbitM i) = 0 ↔ i = 0 := by
  constructor
  · intro h
    by_contra hi
    exact (gapped_at_one i hi).1 h
  · rintro rfl
    simp [orbitM]

/-- **No logarithm at the walk's own strength.** The massless cones at `λ = 1` are the origin's alone, the count
    `1` of `ConeCount`, and their logarithm is zero. -/
theorem no_log_at_one :
    (∀ i : Fin 10, Real.sin (orbitM i) = 0 ↔ i = 0) ∧ ConeCount.share 1 = 0 ∧
      ConeCount.nodeE 1 1 - ConeCount.nodeB 1 1 = 0 :=
  ⟨massless_at_one, by decide, ConeCount.origin_cancels⟩

/-! ## The closings. -/

/-- **Where a gap closes.** For `0 < λ ≤ 1` and an orbit of mass `M > 0`, `sin (λ M) = 0` exactly at
    `λ = j π / M` for a whole `j ≥ 1` with `j π ≤ M`. -/
theorem closing_cases (M lam : ℝ) (hM : 0 < M) (h0 : 0 < lam) (h1 : lam ≤ 1) :
    Real.sin (lam * M) = 0 ↔ ∃ n : ℤ, 1 ≤ n ∧ (n : ℝ) * π ≤ M ∧ lam = n * π / M := by
  have hp := Real.pi_pos
  constructor
  · intro h
    obtain ⟨n, hn⟩ := Real.sin_eq_zero_iff.mp h
    have hpos : 0 < lam * M := mul_pos h0 hM
    have hle : lam * M ≤ M := by nlinarith
    have hn1 : (0 : ℝ) < n := by
      by_contra hc; push_neg at hc
      have := mul_le_mul_of_nonneg_right hc hp.le
      linarith
    refine ⟨n, by exact_mod_cast (show (0 : ℤ) < n by exact_mod_cast hn1), by linarith, ?_⟩
    field_simp
    linarith
  · rintro ⟨n, -, -, rfl⟩
    rw [show n * π / M * M = n * π by field_simp]
    exact Real.sin_int_mul_pi n

theorem one_le_of_pos (n : ℤ) (h : 1 ≤ n) : (1 : ℝ) ≤ n := by exact_mod_cast h

/-- **The closings in `(0, 1]`, orbit by orbit.** -/
theorem closings (lam : ℝ) (h0 : 0 < lam) (h1 : lam ≤ 1) :
    (Real.sin (lam * orbitM 1) ≠ 0) ∧ (Real.sin (lam * orbitM 2) ≠ 0) ∧ (Real.sin (lam * orbitM 3) ≠ 0) ∧
    (Real.sin (lam * orbitM 4) = 0 ↔ lam = 3 * π / 16) ∧
    (Real.sin (lam * orbitM 5) = 0 ↔ lam = π / 8 ∨ lam = π / 4) ∧
    (Real.sin (lam * orbitM 6) = 0 ↔ lam = π / 6) ∧
    (Real.sin (lam * orbitM 7) = 0 ↔ lam = π / 6) ∧
    (Real.sin (lam * orbitM 8) ≠ 0) ∧
    (Real.sin (lam * orbitM 9) = 0 ↔
      lam = π / (6 + 4 * gc - 2 * gs) ∨ lam = 2 * π / (6 + 4 * gc - 2 * gs)) := by
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  obtain ⟨a8, b8⟩ := M8_bounds
  obtain ⟨a9, b9⟩ := M9_bounds
  -- an orbit whose mass is below `π` never closes
  have never : ∀ M : ℝ, 0 < M → M < π → Real.sin (lam * M) ≠ 0 := by
    intro M hM hMp h
    obtain ⟨n, hn1, hnM, -⟩ := (closing_cases M lam hM h0 h1).mp h
    have := one_le_of_pos n hn1
    nlinarith
  -- the whole multiples allowed
  have cases2 : ∀ M : ℝ, 0 < M → M < 3 * π → ∀ n : ℤ, 1 ≤ n → (n : ℝ) * π ≤ M → n = 1 ∨ n = 2 := by
    intro M _ hM3 n hn1 hnM
    have hlt : (n : ℝ) < 3 := by nlinarith [Real.pi_pos]
    have : n < 3 := by exact_mod_cast hlt
    omega
  have cases1 : ∀ M : ℝ, 0 < M → M < 2 * π → ∀ n : ℤ, 1 ≤ n → (n : ℝ) * π ≤ M → n = 1 := by
    intro M _ hM2 n hn1 hnM
    have hlt : (n : ℝ) < 2 := by nlinarith [Real.pi_pos]
    have : n < 2 := by exact_mod_cast hlt
    omega
  have one_orbit : ∀ M : ℝ, 0 < M → π ≤ M → M < 2 * π →
      (Real.sin (lam * M) = 0 ↔ lam = π / M) := by
    intro M hM hMp hM2
    rw [closing_cases M lam hM h0 h1]
    constructor
    · rintro ⟨n, hn1, hnM, rfl⟩
      rw [cases1 M hM hM2 n hn1 hnM]; simp
    · intro h; exact ⟨1, le_rfl, by simpa using hMp, by simpa using h⟩
  have two_orbit : ∀ M : ℝ, 0 < M → 2 * π ≤ M → M < 3 * π →
      (Real.sin (lam * M) = 0 ↔ lam = π / M ∨ lam = 2 * π / M) := by
    intro M hM hMp hM3
    rw [closing_cases M lam hM h0 h1]
    constructor
    · rintro ⟨n, hn1, hnM, rfl⟩
      rcases cases2 M hM hM3 n hn1 hnM with rfl | rfl
      · left; simp
      · right; simp
    · rintro (h | h)
      · exact ⟨1, le_rfl, by simp; linarith, by simpa using h⟩
      · exact ⟨2, by norm_num, by simpa using hMp, by simpa using h⟩
  refine ⟨never _ (by norm_num [orbitM]) (by simp only [orbitM]; linarith),
    never _ (by norm_num [orbitM]) (by simp only [orbitM]; linarith),
    never _ (by norm_num [orbitM]) (by simp only [orbitM]; linarith), ?_, ?_, ?_, ?_,
    never _ (by simp only [orbitM]; linarith) (by simp only [orbitM]; linarith), ?_⟩
  · rw [show orbitM 4 = 16 / 3 from rfl, one_orbit _ (by norm_num) (by linarith) (by linarith)]
    constructor <;> intro h <;> rw [h] <;> ring
  · rw [show orbitM 5 = 8 from rfl, two_orbit _ (by norm_num) (by linarith) (by linarith)]
    constructor <;> rintro (h | h) <;> rw [h] <;> [left; right; left; right] <;> ring
  · rw [show orbitM 6 = 6 from rfl, one_orbit _ (by norm_num) (by linarith) (by linarith)]
  · rw [show orbitM 7 = 6 from rfl, one_orbit _ (by norm_num) (by linarith) (by linarith)]
  · rw [show orbitM 9 = 6 + 4 * gc - 2 * gs from rfl,
      two_orbit _ (by linarith) (by linarith) (by linarith)]

/-- **Above `π / 4` exactly one gap closes:** the four nodes at `π - θ`, at `λ = 2π / M₉`. -/
theorem closing_above_quarter (lam : ℝ) (h0 : π / 4 < lam) (h1 : lam ≤ 1) (i : Fin 10) (hi : i ≠ 0) :
    Real.sin (lam * orbitM i) = 0 ↔ i = 9 ∧ lam = 2 * π / (6 + 4 * gc - 2 * gs) := by
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  obtain ⟨a8, b8⟩ := M8_bounds
  obtain ⟨a9, b9⟩ := M9_bounds
  have hl0 : 0 < lam := by linarith
  obtain ⟨c1, c2, c3, c4, c5, c6, c7, c8, c9⟩ := closings lam hl0 h1
  have hM9 : 0 < 6 + 4 * gc - 2 * gs := by linarith
  have q1 : π / (6 + 4 * gc - 2 * gs) < π / 4 := by
    apply div_lt_div_of_pos_left Real.pi_pos (by norm_num) (by linarith)
  fin_cases i
  · exact absurd rfl hi
  · simp only [Fin.mk_one, show (1 : Fin 10) ≠ 9 by decide, false_and, iff_false]; exact c1
  · simp only [Fin.reduceFinMk, show (2 : Fin 10) ≠ 9 by decide, false_and, iff_false]; exact c2
  · simp only [Fin.reduceFinMk, show (3 : Fin 10) ≠ 9 by decide, false_and, iff_false]; exact c3
  · simp only [Fin.reduceFinMk, show (4 : Fin 10) ≠ 9 by decide, false_and, iff_false]
    rw [c4]; intro h; rw [h] at h0; linarith
  · simp only [Fin.reduceFinMk, show (5 : Fin 10) ≠ 9 by decide, false_and, iff_false]
    rw [c5]; rintro (h | h) <;> rw [h] at h0 <;> linarith
  · simp only [Fin.reduceFinMk, show (6 : Fin 10) ≠ 9 by decide, false_and, iff_false]
    rw [c6]; intro h; rw [h] at h0; linarith
  · simp only [Fin.reduceFinMk, show (7 : Fin 10) ≠ 9 by decide, false_and, iff_false]
    rw [c7]; intro h; rw [h] at h0; linarith
  · simp only [Fin.reduceFinMk, show (8 : Fin 10) ≠ 9 by decide, false_and, iff_false]; exact c8
  · simp only [Fin.reduceFinMk, true_and]
    rw [c9]
    constructor
    · rintro (h | h)
      · rw [h] at h0; linarith
      · exact h
    · intro h; exact Or.inr h

/-- **The wrapped mass is zero only at `(π, π, π)` at `π / 4` and at `π - θ` at `2π / M₉`.** -/
theorem wrapped_zero (lam : ℝ) (h0 : 0 < lam) (h1 : lam ≤ 1) :
    (Real.cos (lam * orbitM 5) = 1 ↔ lam = π / 4) ∧
    (Real.cos (lam * orbitM 9) = 1 ↔ lam = 2 * π / (6 + 4 * gc - 2 * gs)) ∧
    (Real.cos (lam * orbitM 1) ≠ 1 ∧ Real.cos (lam * orbitM 2) ≠ 1 ∧ Real.cos (lam * orbitM 3) ≠ 1 ∧
      Real.cos (lam * orbitM 4) ≠ 1 ∧ Real.cos (lam * orbitM 6) ≠ 1 ∧ Real.cos (lam * orbitM 7) ≠ 1 ∧
      Real.cos (lam * orbitM 8) ≠ 1) := by
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  obtain ⟨a8, b8⟩ := M8_bounds
  obtain ⟨a9, b9⟩ := M9_bounds
  obtain ⟨c1, c2, c3, c4, c5, c6, c7, c8, c9⟩ := closings lam h0 h1
  have sin_of_cos : ∀ x : ℝ, Real.cos x = 1 → Real.sin x = 0 := by
    intro x hx
    have := Real.sin_sq_add_cos_sq x
    rw [hx] at this
    nlinarith [sq_nonneg (Real.sin x)]
  have hM9 : 0 < 6 + 4 * gc - 2 * gs := by linarith
  refine ⟨?_, ?_, ?_⟩
  · constructor
    · intro h
      rcases c5.mp (sin_of_cos _ h) with h' | h'
      · rw [h', show π / 8 * orbitM 5 = π by simp only [orbitM]; ring, Real.cos_pi] at h; norm_num at h
      · exact h'
    · intro h; rw [h, show π / 4 * orbitM 5 = 2 * π by simp only [orbitM]; ring, Real.cos_two_pi]
  · constructor
    · intro h
      rcases c9.mp (sin_of_cos _ h) with h' | h'
      · rw [h', show π / (6 + 4 * gc - 2 * gs) * orbitM 9 = π by
          simp only [orbitM]; field_simp, Real.cos_pi] at h; norm_num at h
      · exact h'
    · intro h
      rw [h, show 2 * π / (6 + 4 * gc - 2 * gs) * orbitM 9 = 2 * π by
        simp only [orbitM]; field_simp, Real.cos_two_pi]
  · refine ⟨fun h => c1 (sin_of_cos _ h), fun h => c2 (sin_of_cos _ h), fun h => c3 (sin_of_cos _ h),
      fun h => ?_, fun h => ?_, fun h => ?_, fun h => c8 (sin_of_cos _ h)⟩
    · rw [c4.mp (sin_of_cos _ h), show 3 * π / 16 * orbitM 4 = π by simp only [orbitM]; ring,
        Real.cos_pi] at h; norm_num at h
    · rw [c6.mp (sin_of_cos _ h), show π / 6 * orbitM 6 = π by simp only [orbitM]; ring,
        Real.cos_pi] at h; norm_num at h
    · rw [c7.mp (sin_of_cos _ h), show π / 6 * orbitM 7 = π by simp only [orbitM]; ring,
        Real.cos_pi] at h; norm_num at h

end CIRISHolon.NoLogAtOne
