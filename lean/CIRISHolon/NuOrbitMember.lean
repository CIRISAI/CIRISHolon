/-
CIRISHolon.NuOrbitMember: does the carrier, or a record written whole, fix which member of the
third CPT orbit carries the orbit's light mass?

`NuOrbits` pairs the neutrino rule's rows into three CPT orbits. The third orbit holds the
matter-order member, mass `12 + 6 sqrt 3` (the rule as frozen, gap ratio `33.361`), and its image
in antimatter's order, mass `12 - 6 sqrt 3` (R3). Which of the two carries the orbit's light mass
is the owed edge of `conformance/unify/NU_ORBITS.md`.

The carrier `W = E diag (U, U†) E` (`MirrorCarrier.carrier`, `CarrierSpectrum`) is exactly a thing
in matter's order (`U`) and its mirror in antimatter's order (`U†`) with the read's mass between
them. `CarrierSpectrum.W_closed`: `W = cos Φ 1 - i A`, `A = WilsonRead.dirac v x`
`= fromBlocks (v . σ) (x 1) (x 1) (-(v . σ))`, `x = s sin m`; the levels are `cos Φ ∓ i sin Φ` for
`A = ± sin Φ`, `sin Φ = sqrt (|v|² + x²)`. On a spin state with `(v . σ) = b`, `b = ± |v|`, `A` is
the real 2 by 2 block `sector b x = !![b, x; x, -b]` on (matter order, antimatter order). This file
reads that block. Everything is exact.

PROVED.

  The block and its levels.
  * `sector_sq`           `A² = (b² + x²) 1`.
  * `pre`, `pre_eigen`, `pre_sq`, `proj`, `proj_eigen`, `proj_idem`, `proj_trace`
                          For `r² = b² + x²`, `r > 0`, and `ε = ± 1`, `P = (1 + ε A / r) / 2` is the
                          projector on the level `A = ε r`: `A P = ε r P`, `P² = P`, trace `1`.
  * `matter_weight`       The level's weight on the matter-order member is `(1 + ε b / r) / 2`.
  * `exchange_levels`     Exchanging the orders (`τ_x` on both sides) sends `b` to `-b` and keeps
                          `A² = r² 1`: the two orders have the same levels.
  * `spins_even`          Over the two spin states `b` and `-b` a level holds exactly one whole on
                          the matter order and one on the antimatter order: even.
  * `node_even`           At a node, `v = 0` (`CarrierSpectrum.node_sinPhi`), every level is the
                          even mixture: weight `1/2` on each order.
  * `weight_strict`       With the read's mass on (`x ≠ 0`) every level's matter weight lies
                          strictly between `0` and `1`: the carrier never holds one order alone.
  * `weight_one_iff`      A level is wholly matter-order exactly when `x = 0` and `ε b > 0`.

  The third orbit read through a weight.
  * `mixMass`, `mixMass_one`, `mixMass_eq_iff`  The orbit's mass at matter weight `w` is
                          `12 + 6 sqrt 3 (2 w - 1)`; it is the matter-order member's exactly at
                          `w = 1`.
  * `mixMass_half`, `half_reading_gap`  At the even mixture it is `12`, gap ratio `143/15`.

  The read's line.
  * `planeN`, `planeN_middle_kept`, `planeN_off_middle_not_kept`  A plane with normal `n` is
                          carried to itself by the half-turn about the middle axis when `n` lies
                          on that axis, and is not, at any frame `t ≠ 0`, when `n` has a part on
                          either other axis.
  * `colour_diagonal_not_kept`  So a plane across colour's diagonal `(1, 1, 1)`, at `t ≠ 0`, is
                          not its own CPT image.

NAMED, NOT PROVED (hypotheses of the record, `NU_ORBITS.md`):
  H-MEMBER  the rule's third mass is the matter-order member's (`w = 1`);
  H-LINE    the rule's read is a plane across the middle axis.
-/
import Mathlib.Analysis.Real.Sqrt
import Mathlib.LinearAlgebra.Matrix.Notation
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic
import CIRISHolon.NuOrbits

namespace CIRISHolon.NuOrbitMember

open Matrix

/-! ## 1. The block on one spin state -/

/-- The carrier's `A` on a spin state with `(v . σ) = b`, read on (matter order, antimatter
    order); `x = s sin m` is the read's mass term. -/
def sector (b x : ℝ) : Matrix (Fin 2) (Fin 2) ℝ := !![b, x; x, -b]

theorem sector_sq (b x : ℝ) : sector b x * sector b x = (b ^ 2 + x ^ 2) • (1 : Matrix (Fin 2) (Fin 2) ℝ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [sector, Matrix.mul_apply, Fin.sum_univ_two] <;> ring

/-- Twice `r` times the projector on the level `A = ε r`: `r 1 + ε A`. -/
def pre (b x r ε : ℝ) : Matrix (Fin 2) (Fin 2) ℝ := r • (1 : Matrix (Fin 2) (Fin 2) ℝ) + ε • sector b x

theorem pre_eigen (b x r ε : ℝ) (hr : r ^ 2 = b ^ 2 + x ^ 2) (hε : ε = 1 ∨ ε = -1) :
    sector b x * pre b x r ε = (ε * r) • pre b x r ε := by
  rcases hε with rfl | rfl <;>
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [pre, sector, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
      first | linear_combination hr | linear_combination (-1 : ℝ) * hr | ring

theorem pre_sq (b x r ε : ℝ) (hr : r ^ 2 = b ^ 2 + x ^ 2) (hε : ε = 1 ∨ ε = -1) :
    pre b x r ε * pre b x r ε = (2 * r) • pre b x r ε := by
  rcases hε with rfl | rfl <;>
  · ext i j
    fin_cases i <;> fin_cases j <;>
      simp [pre, sector, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
      first | linear_combination hr | linear_combination (-1 : ℝ) * hr | ring

/-- The projector on the level `A = ε r`. -/
noncomputable def proj (b x r ε : ℝ) : Matrix (Fin 2) (Fin 2) ℝ := (1 / (2 * r)) • pre b x r ε

theorem proj_eigen (b x r ε : ℝ) (hr : r ^ 2 = b ^ 2 + x ^ 2) (hε : ε = 1 ∨ ε = -1) :
    sector b x * proj b x r ε = (ε * r) • proj b x r ε := by
  unfold proj
  rw [Matrix.mul_smul, pre_eigen b x r ε hr hε, smul_comm]

theorem proj_idem (b x r ε : ℝ) (hr : r ^ 2 = b ^ 2 + x ^ 2) (hr0 : r ≠ 0) (hε : ε = 1 ∨ ε = -1) :
    proj b x r ε * proj b x r ε = proj b x r ε := by
  unfold proj
  rw [Matrix.smul_mul, Matrix.mul_smul, pre_sq b x r ε hr hε, smul_smul, smul_smul]
  congr 1
  field_simp

/-- **The level's weight on the matter-order member.** -/
theorem matter_weight (b x r ε : ℝ) (hr0 : r ≠ 0) : proj b x r ε 0 0 = (1 + ε * b / r) / 2 := by
  simp [proj, pre, sector, Matrix.one_apply]
  field_simp
  try ring

/-- The antimatter-order weight. -/
theorem antimatter_weight (b x r ε : ℝ) (hr0 : r ≠ 0) : proj b x r ε 1 1 = (1 - ε * b / r) / 2 := by
  simp [proj, pre, sector, Matrix.one_apply]
  field_simp
  try ring

theorem proj_trace (b x r ε : ℝ) (hr0 : r ≠ 0) : (proj b x r ε).trace = 1 := by
  rw [Matrix.trace_fin_two, matter_weight _ _ _ _ hr0, antimatter_weight _ _ _ _ hr0]
  ring

/-- The exchange of the two orders. -/
def tx : Matrix (Fin 2) (Fin 2) ℝ := !![0, 1; 1, 0]

/-- **The two orders have the same levels.** Exchanging them sends `b` to `-b`, and `A²` is
    unchanged. -/
theorem exchange_levels (b x : ℝ) :
    tx * sector b x * tx = sector (-b) x ∧
    sector (-b) x * sector (-b) x = sector b x * sector b x := by
  constructor
  · ext i j
    fin_cases i <;> fin_cases j <;> simp [tx, sector, Matrix.mul_apply, Fin.sum_univ_two]
  · rw [sector_sq, sector_sq]
    ring_nf

/-- **Over the two spin states a level is even.** Its matter weights add to one whole, and so
    do its antimatter weights. -/
theorem spins_even (b x r ε : ℝ) (hr0 : r ≠ 0) :
    proj b x r ε 0 0 + proj (-b) x r ε 0 0 = 1 ∧
    proj b x r ε 1 1 + proj (-b) x r ε 1 1 = 1 := by
  rw [matter_weight _ _ _ _ hr0, matter_weight _ _ _ _ hr0, antimatter_weight _ _ _ _ hr0,
    antimatter_weight _ _ _ _ hr0]
  constructor <;> ring

/-- **At a node every level is the even mixture.** -/
theorem node_even (x r ε : ℝ) (hr0 : r ≠ 0) :
    proj 0 x r ε 0 0 = 1 / 2 ∧ proj 0 x r ε 1 1 = 1 / 2 := by
  rw [matter_weight _ _ _ _ hr0, antimatter_weight _ _ _ _ hr0]
  constructor <;> ring

/-- **With the read's mass on, no level holds one order alone.** -/
theorem weight_strict (b x r ε : ℝ) (hr : r ^ 2 = b ^ 2 + x ^ 2) (hr0 : 0 < r)
    (hε : ε ^ 2 = 1) (hx : x ≠ 0) :
    0 < proj b x r ε 0 0 ∧ proj b x r ε 0 0 < 1 := by
  rw [matter_weight _ _ _ _ hr0.ne']
  have hx2 : 0 < x ^ 2 := by positivity
  have hb : (ε * b) ^ 2 < r ^ 2 := by
    have : (ε * b) ^ 2 = b ^ 2 := by rw [mul_pow, hε, one_mul]
    rw [this]; linarith
  have h1 : -r < ε * b := by nlinarith [hb, hr0]
  have h2 : ε * b < r := by nlinarith [hb, hr0]
  constructor
  · have : -1 < ε * b / r := by rw [lt_div_iff₀ hr0]; linarith
    linarith
  · have : ε * b / r < 1 := by rw [div_lt_iff₀ hr0]; linarith
    linarith

/-- **A level is wholly matter-order exactly when the read's mass is off and `ε b > 0`.** -/
theorem weight_one_iff (b x r ε : ℝ) (hr : r ^ 2 = b ^ 2 + x ^ 2) (hr0 : 0 < r)
    (hε : ε ^ 2 = 1) :
    proj b x r ε 0 0 = 1 ↔ x = 0 ∧ 0 < ε * b := by
  rw [matter_weight _ _ _ _ hr0.ne']
  have heb : (ε * b) ^ 2 = b ^ 2 := by rw [mul_pow, hε, one_mul]
  constructor
  · intro h
    have hb : ε * b = r := by
      have : ε * b / r = 1 := by linarith
      rw [div_eq_one_iff_eq hr0.ne'] at this
      exact this
    refine ⟨?_, by rw [hb]; exact hr0⟩
    have : x ^ 2 = 0 := by nlinarith [hb, heb, hr]
    exact pow_eq_zero_iff (n := 2) (by norm_num) |>.mp this
  · rintro ⟨hx, hpos⟩
    subst hx
    have hsq : (ε * b) ^ 2 = r ^ 2 := by rw [heb, hr]; ring
    have hb : ε * b = r := by
      have := (sq_eq_sq₀ hpos.le hr0.le).mp hsq
      exact this
    rw [hb, div_self hr0.ne']
    norm_num

/-! ## 2. The third orbit read through a weight -/

/-- The third orbit's mass at matter-order weight `w`, lightest `= 1`. -/
noncomputable def mixMass (w : ℝ) : ℝ :=
  w * (12 + 6 * Real.sqrt 3) + (1 - w) * (12 - 6 * Real.sqrt 3)

theorem mixMass_eq (w : ℝ) : mixMass w = 12 + 6 * Real.sqrt 3 * (2 * w - 1) := by
  unfold mixMass; ring

theorem mixMass_one : mixMass 1 = 12 + 6 * Real.sqrt 3 := by unfold mixMass; ring

/-- **The matter-order member's mass is reached exactly at weight one.** -/
theorem mixMass_eq_iff (w : ℝ) : mixMass w = 12 + 6 * Real.sqrt 3 ↔ w = 1 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  rw [mixMass_eq]
  constructor
  · intro h
    have : 6 * Real.sqrt 3 * (2 * w - 2) = 0 := by linarith
    rcases mul_eq_zero.mp this with h0 | h0
    · linarith
    · linarith
  · rintro rfl; ring

theorem mixMass_half : mixMass (1 / 2) = 12 := by unfold mixMass; ring

/-- At the even mixture the gap ratio would be `143/15`. -/
theorem half_reading_gap : ((12 : ℚ) ^ 2 - 1) / (4 ^ 2 - 1) = 143 / 15 := by norm_num

/-! ## 3. The read's line -/

/-- The sites of a plane with normal `n` at frame `t`. -/
def planeN (n : Fin 3 → ℝ) (t : ℝ) : Set (Fin 3 → ℝ) :=
  {x | n 0 * x 0 + n 1 * x 1 + n 2 * x 2 = t}

/-- A plane whose normal lies on the middle axis is carried to itself. -/
theorem planeN_middle_kept (n : Fin 3 → ℝ) (h0 : n 0 = 0) (h2 : n 2 = 0) (t : ℝ) :
    NuOrbits.halfTurn ⁻¹' planeN n t = planeN n t := by
  ext x
  simp [NuOrbits.halfTurn, planeN, h0, h2]

/-- **A plane whose normal has a part off the middle axis is not carried to itself** at any
    frame `t ≠ 0`. -/
theorem planeN_off_middle_not_kept (n : Fin 3 → ℝ) (hn : n 0 ≠ 0 ∨ n 2 ≠ 0) (t : ℝ)
    (ht : t ≠ 0) : NuOrbits.halfTurn ⁻¹' planeN n t ≠ planeN n t := by
  intro h
  rcases hn with h0 | h2
  · let x : Fin 3 → ℝ := ![t / n 0, 0, 0]
    have hx : x ∈ planeN n t := by
      simp [x, planeN]; field_simp
    rw [← h] at hx
    simp [x, planeN, NuOrbits.halfTurn] at hx
    field_simp at hx
    exact ht (by linarith)
  · let x : Fin 3 → ℝ := ![0, 0, t / n 2]
    have hx : x ∈ planeN n t := by
      simp [x, planeN]; field_simp
    rw [← h] at hx
    simp [x, planeN, NuOrbits.halfTurn] at hx
    field_simp at hx
    exact ht (by linarith)

/-- **A plane across colour's diagonal is not its own CPT image.** -/
theorem colour_diagonal_not_kept (t : ℝ) (ht : t ≠ 0) :
    NuOrbits.halfTurn ⁻¹' planeN (fun _ => 1) t ≠ planeN (fun _ => 1) t :=
  planeN_off_middle_not_kept _ (Or.inl one_ne_zero) t ht

end CIRISHolon.NuOrbitMember
