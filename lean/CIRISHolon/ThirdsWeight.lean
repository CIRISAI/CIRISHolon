/-
CIRISHolon.ThirdsWeight: the `+z, +z, -2z` law (DISC-04-weight; paper II, DISC-04; original paper 3,
Proposition p:dial).

Fix an axis `b` and a real `ε ≠ -3`, and weight the turns of axis `b`: `g^ε_s = (1 + ε [a_s = b]) g_s`, with
`cum^ε` formed from `g^ε` on the beat of `StraightLine`. For an orbit `k, σ k, σ² k` the frame share `S^ε_m` is the
orbit's turn in frame `m` (places `5m` to `5m + 5`) over the orbit's whole weighted turn.

PROVED:

  * `orbit_denominator`   the orbit's whole weighted turn is `(3 + ε) Φ`, with `Φ = 4 Y₁ + Y₂`.
  * `frame_numerator`     frame `m`'s orbit numerator is `Φ + ε Y₂` where `b` takes the double step (`b = m + 2`) and
                          `Φ + 2 ε Y₁` in the other two frames.
  * `plus_z_minus_two_z`  **the law**: for `Φ ≠ 0` and `ε ≠ -3`, `S^ε_m = 1/3 - 2 z` in the frame where `b` takes
                          the double step and `1/3 + z` in the other two, with
                          `z = ε (2 Y₁ - Y₂) / (3 Φ (3 + ε))`, for every axis `b` and frame `m`.
  * `z_second_form`       `z = -2 ε Σ c_j (1 - c_j) / (3 Φ (3 + ε))`.

Scope: exactly the paper's statement for one orbit and the specified score `1 - cos`. The combination over several
orbits is not stated here.
-/
import CIRISHolon.StraightLine

namespace CIRISHolon.ThirdsWeight

open CIRISHolon.StraightLine

noncomputable section

/-- The weighted turn of one sub-step: axis `b`'s turns multiplied by `1 + ε`. -/
def gW (b : Axis) (ε : ℝ) (k : Axis → ℝ) (s : SubStep) : ℝ :=
  (if s.axis = b then 1 + ε else 1) * gturn k s

/-- The weighted turn of the sub-steps from place `p` to place `q` of the beat. -/
def cumW (b : Axis) (ε : ℝ) (k : Axis → ℝ) (p q : ℕ) : ℝ :=
  (((beat.drop p).take (q - p)).map (gW b ε k)).sum

/-- The orbit's weighted turn in frame `m`. -/
def orbitFrame (b : Axis) (ε : ℝ) (k : Axis → ℝ) (m : ℕ) : ℝ :=
  cumW b ε k (5 * m) (5 * m + 5) + cumW b ε (sigma k) (5 * m) (5 * m + 5)
    + cumW b ε (sigma (sigma k)) (5 * m) (5 * m + 5)

/-- The orbit's whole weighted turn. -/
def orbitWhole (b : Axis) (ε : ℝ) (k : Axis → ℝ) : ℝ :=
  cumW b ε k 0 15 + cumW b ε (sigma k) 0 15 + cumW b ε (sigma (sigma k)) 0 15

/-- The frame share `S^ε_m`. -/
def frameShare (b : Axis) (ε : ℝ) (k : Axis → ℝ) (m : ℕ) : ℝ :=
  orbitFrame b ε k m / orbitWhole b ε k

/-- `Y₁ = Σ_j (1 - cos k_j)`. -/
def Y1 (k : Axis → ℝ) : ℝ := (1 - Real.cos (k 0)) + (1 - Real.cos (k 1)) + (1 - Real.cos (k 2))

/-- `Y₂ = Σ_j (1 - cos 2 k_j)`. -/
def Y2 (k : Axis → ℝ) : ℝ :=
  (1 - Real.cos (2 * k 0)) + (1 - Real.cos (2 * k 1)) + (1 - Real.cos (2 * k 2))

/-- The shift of the law. -/
def z (ε : ℝ) (k : Axis → ℝ) : ℝ := ε * (2 * Y1 k - Y2 k) / (3 * Phi k * (3 + ε))

theorem Phi_eq (k : Axis → ℝ) : Phi k = 4 * Y1 k + Y2 k := by
  simp only [Phi, cum_fifteen, Y1, Y2]; ring

/-- The orbit's whole weighted turn is `(3 + ε) Φ`. -/
theorem orbit_denominator (b : Axis) (ε : ℝ) (k : Axis → ℝ) :
    orbitWhole b ε k = (3 + ε) * Phi k := by
  rw [Phi_eq]
  fin_cases b <;>
    simp [orbitWhole, cumW, gW, beat_list, gturn, sigma_zero, sigma_one, sigma_two, Y1, Y2] <;>
    ring

/-- Frame `m`'s orbit numerator: `Φ + ε Y₂` where `b` takes the double step, `Φ + 2 ε Y₁` elsewhere. -/
theorem frame_numerator (b : Axis) (ε : ℝ) (k : Axis → ℝ) (m : Fin 3) :
    orbitFrame b ε k m = Phi k + (if b = m + 2 then ε * Y2 k else 2 * ε * Y1 k) := by
  rw [Phi_eq]
  fin_cases b <;> fin_cases m <;>
    simp [orbitFrame, cumW, gW, beat_list, gturn, sigma_zero, sigma_one, sigma_two, Y1, Y2] <;>
    ring

/-- **The `+z, +z, -2z` law.** For every axis `b`, every frame `m`, `Φ ≠ 0` and `ε ≠ -3`, the frame share is
`1/3 - 2 z` in the frame where `b` takes the double step and `1/3 + z` in the other two; `z` does not depend on `b`. -/
theorem plus_z_minus_two_z (b : Axis) (ε : ℝ) (k : Axis → ℝ) (hk : Phi k ≠ 0) (hε : ε ≠ -3)
    (m : Fin 3) :
    frameShare b ε k m = if b = m + 2 then 1 / 3 - 2 * z ε k else 1 / 3 + z ε k := by
  have h3 : (3 + ε) ≠ 0 := by intro h; apply hε; linarith
  have hΦ := Phi_eq k
  unfold frameShare
  rw [frame_numerator, orbit_denominator]
  unfold z
  split_ifs <;> field_simp <;> rw [hΦ] <;> ring

/-- The second form of `z`, by `1 - cos 2x = 2 (1 - cos x)(1 + cos x)`. -/
theorem z_second_form (ε : ℝ) (k : Axis → ℝ) :
    z ε k = -(2 * ε * (Real.cos (k 0) * (1 - Real.cos (k 0)) + Real.cos (k 1) * (1 - Real.cos (k 1))
      + Real.cos (k 2) * (1 - Real.cos (k 2)))) / (3 * Phi k * (3 + ε)) := by
  unfold z Y1 Y2
  rw [Real.cos_two_mul, Real.cos_two_mul, Real.cos_two_mul]
  congr 1; ring

end

end CIRISHolon.ThirdsWeight
