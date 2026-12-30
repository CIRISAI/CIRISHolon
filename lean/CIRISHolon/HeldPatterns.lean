/-
CIRISHolon.HeldPatterns: the diagonal read's held patterns on the walk's grid.

A momentum `k` is held at place `p` of the beat (`HeldAt k p`) when the beat
started at `p` is not `±1` and its rotation axis lies along the diagonal
`(1, 1, 1)`. On the walk's `π/4` grid (`grid8`, `8³ = 512` momenta, the exact
sublattice of `conformance/omega/HELD_READS1_RESULTS.md` and
`HELD_CHARGE1_RESULTS.md`):

PROVED:

  * `held_count`           Exactly 108 momenta on the grid are held.
  * `held_places_count`    The counts at places 0..14 are
                           `[0, 12, 20, 20, 12, 0, 12, 20, 20, 12, 0, 12, 20, 20, 12]`:
                           none is held at a word (places 0, 5, 10).
  * `held_place_set_sizes` Of the 108, 36 are held at 1 place, 60 at 2, 12 at 3.
  * `held_orbits`          The 108 held patterns are closed under the colour turn
                           `sigma`, none is fixed by `sigma`, so they form 36 groups
                           of three; `sigma` shifts held places by 5 mod 15.
  * `held_Phi_ne_zero`     Every held pattern on the grid turns (`Phi ≠ 0`).
  * `held_share_quadratic` Every held pattern's share at every place has the exact
                           form `(a + b √2) / c` with integers `a, b, c` (`c ≠ 0`).
  * `held_no_lone_third`   No single held pattern on the grid holds `1/3` after one
                           frame or `2/3` after two (0 of 108), nor `1/3` or `2/3`
                           at any place where it is held.
  * `held_group_thirds`    Every held pattern's group of three read together holds
                           exact thirds (`1/3` after one frame, `2/3` after two).
  * `kHalf_not_held`       The free off-diagonal lone-third mode `(0, 0, π/2)` of
                           `StraightLine.lone_third_off_diagonal` is not held.

The exact arithmetic is carried in `ℤ[√2]` via `Zsqrtd.lift`, using the
irrationality of `√2` (`f2_injective`), and checked by kernel reduction
(`decide +kernel`, standard axioms only, no `native_decide`).
-/
import Mathlib.NumberTheory.Zsqrtd.Basic
import Mathlib.NumberTheory.Real.Irrational
import Mathlib.Data.List.GetD
import CIRISHolon.StraightLine

namespace CIRISHolon.HeldPatterns

open CIRISHolon.StraightLine Real

/-! ## 1. The started beat and the held condition -/

/-- Conjugate of a turn. -/
def tconj (q : Turn) : Turn := ⟨q.re, -q.i, -q.j, -q.k⟩

/-- Squared norm of a turn. -/
def tnormSq (q : Turn) : ℝ := q.re ^ 2 + q.i ^ 2 + q.j ^ 2 + q.k ^ 2

theorem tnormSq_tmul (p q : Turn) : tnormSq (tmul p q) = tnormSq p * tnormSq q := by
  simp only [tnormSq, tmul]
  ring

theorem tnormSq_rot : ∀ (a : Axis) (θ : ℝ), tnormSq (rot a θ) = 1
  | ⟨0, _⟩, θ => by simp only [tnormSq, rot]; linarith [Real.sin_sq_add_cos_sq θ]
  | ⟨1, _⟩, θ => by simp only [tnormSq, rot]; linarith [Real.sin_sq_add_cos_sq θ]
  | ⟨2, _⟩, θ => by simp only [tnormSq, rot]; linarith [Real.sin_sq_add_cos_sq θ]

theorem tnormSq_tone : tnormSq tone = 1 := by
  simp [tnormSq, tone]

theorem tnormSq_wave (h : Axis → ℝ) : ∀ l : List SubStep, tnormSq (wave h l) = 1
  | [] => tnormSq_tone
  | s :: l => by
    show tnormSq (tmul (wave h l) (waveSub h s)) = 1
    rw [tnormSq_tmul, tnormSq_wave h l, one_mul]
    exact tnormSq_rot s.axis _

theorem tmul_tconj (q : Turn) (hq : tnormSq q = 1) : tmul q (tconj q) = tone := by
  simp only [tnormSq] at hq
  ext <;> simp only [tmul, tconj, tone] <;> linarith

theorem tconj_tmul (q : Turn) (hq : tnormSq q = 1) : tmul (tconj q) q = tone := by
  simp only [tnormSq] at hq
  ext <;> simp only [tmul, tconj, tone] <;> linarith

theorem tconj_tmul_rev (p q : Turn) : tconj (tmul p q) = tmul (tconj q) (tconj p) := by
  ext <;> simp only [tconj, tmul] <;> ring

theorem wave_append (h : Axis → ℝ) :
    ∀ l₁ l₂ : List SubStep, wave h (l₁ ++ l₂) = tmul (wave h l₂) (wave h l₁)
  | [], l₂ => (tmul_tone (wave h l₂)).symm
  | s :: l₁, l₂ => by
    show tmul (wave h (l₁ ++ l₂)) (waveSub h s) = tmul (wave h l₂) (tmul (wave h l₁) (waveSub h s))
    rw [wave_append h l₁ l₂, tmul_assoc]

/-- The beat's walk quaternion at momentum `k` (per cell, so half-cell momentum `k / 2`). -/
noncomputable def beatTurn (k : Axis → ℝ) : Turn := wave (fun a => k a / 2) beat

/-- The beat started at place `p`: sub-steps `p..14` followed by `0..p-1`. -/
noncomputable def startedBeat (k : Axis → ℝ) (p : ℕ) : Turn :=
  wave (fun a => k a / 2) (beat.drop p ++ beat.take p)

/-- **Conjugation form of the started beat**: `P_p = W_p P W_p⁻¹`. -/
theorem startedBeat_conj (k : Axis → ℝ) (p : ℕ) :
    startedBeat k p =
      tmul (tmul (wave (fun a => k a / 2) (beat.take p)) (beatTurn k))
        (tconj (wave (fun a => k a / 2) (beat.take p))) := by
  set h : Axis → ℝ := fun a => k a / 2
  set W := wave h (beat.take p)
  set D := wave h (beat.drop p)
  have hP : beatTurn k = tmul D W := by
    unfold beatTurn
    rw [← List.take_append_drop p beat, wave_append]
  have hW : tnormSq W = 1 := tnormSq_wave h (beat.take p)
  calc startedBeat k p = tmul W D := wave_append h (beat.drop p) (beat.take p)
    _ = tmul W (tmul D tone) := by rw [tmul_tone]
    _ = tmul W (tmul D (tmul W (tconj W))) := by rw [tmul_tconj W hW]
    _ = tmul (tmul W (tmul D W)) (tconj W) := by simp only [tmul_assoc]
    _ = tmul (tmul W (beatTurn k)) (tconj W) := by rw [hP]

/-- **Held at place `p`**: the started beat at place `p` is not `±1` and its rotation
    axis lies along the diagonal `(1, 1, 1)`. -/
def HeldAt (k : Axis → ℝ) (p : Fin 15) : Prop :=
  let Q := startedBeat k p.val
  Q.i ≠ 0 ∧ Q.i = Q.j ∧ Q.j = Q.k

/-- **Held**: held at some place of the beat by the diagonal read. -/
def Held (k : Axis → ℝ) : Prop := ∃ p : Fin 15, HeldAt k p

/-! ## 2. Closed forms of the frames and of sub-step conjugation -/

/-- Exact components of frame 0 in terms of `cos (k a)` and `sin (k a)`. -/
theorem wave_frame_zero_full (k : Axis → ℝ) :
    wave (fun a => k a / 2) (frame 0) =
      ⟨Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2),
       Real.sin (k 0) * Real.cos (k 1) * Real.cos (k 2),
       Real.sin (k 1) * Real.cos (k 2),
       Real.sin (k 2)⟩ := by
  have h0c : Real.cos (k 0) = Real.cos (k 0 / 2) ^ 2 - Real.sin (k 0 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 0 / 2)
  have h0s : Real.sin (k 0) = 2 * Real.sin (k 0 / 2) * Real.cos (k 0 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 0 / 2)
  have h1c : Real.cos (k 1) = Real.cos (k 1 / 2) ^ 2 - Real.sin (k 1 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 1 / 2)
  have h1s : Real.sin (k 1) = 2 * Real.sin (k 1 / 2) * Real.cos (k 1 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 1 / 2)
  have h0u := Real.sin_sq_add_cos_sq (k 0 / 2)
  have h1u := Real.sin_sq_add_cos_sq (k 1 / 2)
  have h2 : ((2 : ℕ) : ℝ) * (k 2 / 2) = k 2 := by push_cast; ring
  ext <;>
    simp only [frame_zero, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, h2,
      h0c, h0s, h1c, h1s]
  · ring
  · ring
  · linear_combination 2 * Real.sin (k 1 / 2) * Real.cos (k 1 / 2) * Real.cos (k 2) * h0u
  · linear_combination Real.sin (k 2) * (Real.sin (k 0 / 2) ^ 2 + Real.cos (k 0 / 2) ^ 2) * h1u
      + Real.sin (k 2) * h0u

/-- Exact components of frame 1. -/
theorem wave_frame_one_full (k : Axis → ℝ) :
    wave (fun a => k a / 2) (frame 1) =
      ⟨Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2),
       Real.sin (k 0),
       Real.sin (k 1) * Real.cos (k 2) * Real.cos (k 0),
       Real.sin (k 2) * Real.cos (k 0)⟩ := by
  have h1c : Real.cos (k 1) = Real.cos (k 1 / 2) ^ 2 - Real.sin (k 1 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 1 / 2)
  have h1s : Real.sin (k 1) = 2 * Real.sin (k 1 / 2) * Real.cos (k 1 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 1 / 2)
  have h2c : Real.cos (k 2) = Real.cos (k 2 / 2) ^ 2 - Real.sin (k 2 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 2 / 2)
  have h2s : Real.sin (k 2) = 2 * Real.sin (k 2 / 2) * Real.cos (k 2 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 2 / 2)
  have h1u := Real.sin_sq_add_cos_sq (k 1 / 2)
  have h2u := Real.sin_sq_add_cos_sq (k 2 / 2)
  have h0 : ((2 : ℕ) : ℝ) * (k 0 / 2) = k 0 := by push_cast; ring
  ext <;>
    simp only [frame_one, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, h0,
      h1c, h1s, h2c, h2s]
  · ring
  · linear_combination Real.sin (k 0) * (Real.sin (k 1 / 2) ^ 2 + Real.cos (k 1 / 2) ^ 2) * h2u
      + Real.sin (k 0) * h1u
  · ring
  · linear_combination 2 * Real.sin (k 2 / 2) * Real.cos (k 2 / 2) * Real.cos (k 0) * h1u

/-- Exact components of frame 2. -/
theorem wave_frame_two_full (k : Axis → ℝ) :
    wave (fun a => k a / 2) (frame 2) =
      ⟨Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2),
       Real.sin (k 0) * Real.cos (k 1),
       Real.sin (k 1),
       Real.sin (k 2) * Real.cos (k 0) * Real.cos (k 1)⟩ := by
  have h2c : Real.cos (k 2) = Real.cos (k 2 / 2) ^ 2 - Real.sin (k 2 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 2 / 2)
  have h2s : Real.sin (k 2) = 2 * Real.sin (k 2 / 2) * Real.cos (k 2 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 2 / 2)
  have h0c : Real.cos (k 0) = Real.cos (k 0 / 2) ^ 2 - Real.sin (k 0 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 0 / 2)
  have h0s : Real.sin (k 0) = 2 * Real.sin (k 0 / 2) * Real.cos (k 0 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 0 / 2)
  have h2u := Real.sin_sq_add_cos_sq (k 2 / 2)
  have h0u := Real.sin_sq_add_cos_sq (k 0 / 2)
  have h1 : ((2 : ℕ) : ℝ) * (k 1 / 2) = k 1 := by push_cast; ring
  ext <;>
    simp only [frame_two, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, h1,
      h2c, h2s, h0c, h0s]
  · ring
  · linear_combination 2 * Real.sin (k 0 / 2) * Real.cos (k 0 / 2) * Real.cos (k 1) * h2u
  · linear_combination Real.sin (k 1) * (Real.sin (k 2 / 2) ^ 2 + Real.cos (k 2 / 2) ^ 2) * h0u
      + Real.sin (k 1) * h2u
  · ring

theorem beatTurn_eq_frames (k : Axis → ℝ) :
    beatTurn k =
      tmul (wave (fun a => k a / 2) (frame 2))
        (tmul (wave (fun a => k a / 2) (frame 1)) (wave (fun a => k a / 2) (frame 0))) := by
  unfold beatTurn beat
  rw [wave_append, wave_append]

/-- Rotation of a turn's vector part about axis `a` by full angle `θ`. -/
noncomputable def rotTurn (a : Axis) (θ : ℝ) (q : Turn) : Turn :=
  match a with
  | ⟨0, _⟩ => ⟨q.re, q.i, Real.cos θ * q.j - Real.sin θ * q.k, Real.sin θ * q.j + Real.cos θ * q.k⟩
  | ⟨1, _⟩ => ⟨q.re, Real.cos θ * q.i + Real.sin θ * q.k, q.j, -Real.sin θ * q.i + Real.cos θ * q.k⟩
  | ⟨2, _⟩ => ⟨q.re, Real.cos θ * q.i - Real.sin θ * q.j, Real.sin θ * q.i + Real.cos θ * q.j, q.k⟩

/-- Conjugating by `rot a (θ / 2)` rotates the vector part by `θ`. -/
theorem conj_rot : ∀ (a : Axis) (θ : ℝ) (q : Turn),
    tmul (tmul (rot a (θ / 2)) q) (tconj (rot a (θ / 2))) = rotTurn a θ q
  | ⟨0, _⟩, θ, q => by
    have hc : Real.cos θ = Real.cos (θ / 2) ^ 2 - Real.sin (θ / 2) ^ 2 := by
      simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (θ / 2)
    have hs : Real.sin θ = 2 * Real.sin (θ / 2) * Real.cos (θ / 2) := by
      simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (θ / 2)
    have hu := Real.sin_sq_add_cos_sq (θ / 2)
    ext <;> simp only [rot, tmul, tconj, rotTurn, hc, hs]
    · linear_combination q.re * hu
    · linear_combination q.i * hu
    · ring
    · ring
  | ⟨1, _⟩, θ, q => by
    have hc : Real.cos θ = Real.cos (θ / 2) ^ 2 - Real.sin (θ / 2) ^ 2 := by
      simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (θ / 2)
    have hs : Real.sin θ = 2 * Real.sin (θ / 2) * Real.cos (θ / 2) := by
      simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (θ / 2)
    have hu := Real.sin_sq_add_cos_sq (θ / 2)
    ext <;> simp only [rot, tmul, tconj, rotTurn, hc, hs]
    · linear_combination q.re * hu
    · ring
    · linear_combination q.j * hu
    · ring
  | ⟨2, _⟩, θ, q => by
    have hc : Real.cos θ = Real.cos (θ / 2) ^ 2 - Real.sin (θ / 2) ^ 2 := by
      simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (θ / 2)
    have hs : Real.sin θ = 2 * Real.sin (θ / 2) * Real.cos (θ / 2) := by
      simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (θ / 2)
    have hu := Real.sin_sq_add_cos_sq (θ / 2)
    ext <;> simp only [rot, tmul, tconj, rotTurn, hc, hs]
    · linear_combination q.re * hu
    · ring
    · ring
    · linear_combination q.k * hu

/-- Conjugating `P` by `wave (k/2) l` folds `rotTurn` along `l`. -/
theorem conj_wave (k : Axis → ℝ) :
    ∀ (l : List SubStep) (P : Turn),
      tmul (tmul (wave (fun a => k a / 2) l) P) (tconj (wave (fun a => k a / 2) l)) =
        l.foldl (fun q s => rotTurn s.axis ((s.size : ℝ) * k s.axis) q) P
  | [], P => by
    show tmul (tmul tone P) (tconj tone) = P
    ext <;> simp [tmul, tone, tconj]
  | s :: l, P => by
    show tmul (tmul (tmul (wave (fun a => k a / 2) l) (waveSub (fun a => k a / 2) s)) P)
        (tconj (tmul (wave (fun a => k a / 2) l) (waveSub (fun a => k a / 2) s))) =
      l.foldl (fun q s' => rotTurn s'.axis ((s'.size : ℝ) * k s'.axis) q)
        (rotTurn s.axis ((s.size : ℝ) * k s.axis) P)
    rw [tconj_tmul_rev]
    have hassoc :
        tmul (tmul (tmul (wave (fun a => k a / 2) l) (waveSub (fun a => k a / 2) s)) P)
          (tmul (tconj (waveSub (fun a => k a / 2) s)) (tconj (wave (fun a => k a / 2) l))) =
        tmul (tmul (wave (fun a => k a / 2) l)
            (tmul (tmul (waveSub (fun a => k a / 2) s) P) (tconj (waveSub (fun a => k a / 2) s))))
          (tconj (wave (fun a => k a / 2) l)) := by
      simp only [tmul_assoc]
    rw [hassoc]
    have hsub : waveSub (fun a => k a / 2) s = rot s.axis (((s.size : ℝ) * k s.axis) / 2) := by
      unfold waveSub
      ring_nf
    rw [hsub, conj_rot, conj_wave k l]

theorem startedBeat_foldl (k : Axis → ℝ) (p : ℕ) :
    startedBeat k p =
      (beat.take p).foldl (fun q s => rotTurn s.axis ((s.size : ℝ) * k s.axis) q) (beatTurn k) := by
  rw [startedBeat_conj, conj_wave]

/-! ## 3. Exact `ℤ[√2]` model on the `π/4` grid -/

/-- The `π/4` grid: `k_a = π j_a / 4`. -/
noncomputable def grid8 (j : Axis → Fin 8) : Axis → ℝ := fun a => Real.pi * (j a : ℕ) / 4

/-- `Axis → Fin 8` from a triple. -/
def vec8 (t : Fin 8 × Fin 8 × Fin 8) : Axis → Fin 8
  | ⟨0, _⟩ => t.1
  | ⟨1, _⟩ => t.2.1
  | ⟨2, _⟩ => t.2.2

/-- The embedding `ℤ[√2] →+* ℝ`. -/
noncomputable def f2 : ℤ√2 →+* ℝ :=
  Zsqrtd.lift ⟨Real.sqrt 2, by rw [Real.mul_self_sqrt (by norm_num)]; norm_num⟩

theorem f2_apply (z : ℤ√2) : f2 z = z.re + z.im * Real.sqrt 2 := by
  simp [f2]

/-- `f2` is injective because `√2` is irrational. -/
theorem f2_eq_zero_iff (z : ℤ√2) : f2 z = 0 ↔ z = 0 := by
  constructor
  · intro h
    rw [f2_apply] at h
    by_cases him : z.im = 0
    · have hre : z.re = 0 := by simpa [him] using h
      ext <;> simp [hre, him]
    · exfalso
      have himR : (z.im : ℝ) ≠ 0 := by exact_mod_cast him
      have hq : Real.sqrt 2 = (((-z.re : ℤ) / (z.im : ℤ) : ℚ) : ℝ) := by
        push_cast
        rw [eq_div_iff himR]
        linarith
      exact irrational_sqrt_two ⟨(-z.re : ℤ) / (z.im : ℤ), hq.symm⟩
  · intro h; rw [h, map_zero]

theorem f2_injective : Function.Injective f2 := by
  intro a b h
  have h0 : f2 (a - b) = 0 := by rw [map_sub, h, sub_self]
  exact sub_eq_zero.mp ((f2_eq_zero_iff (a - b)).mp h0)

/-- Twice `cos(π n / 4)` and `sin(π n / 4)` in `ℤ[√2]`. -/
def cs2 (n : ℕ) : ℤ√2 × ℤ√2 :=
  match n % 8 with
  | 0 => (⟨2, 0⟩, ⟨0, 0⟩)
  | 1 => (⟨0, 1⟩, ⟨0, 1⟩)
  | 2 => (⟨0, 0⟩, ⟨2, 0⟩)
  | 3 => (⟨0, -1⟩, ⟨0, 1⟩)
  | 4 => (⟨-2, 0⟩, ⟨0, 0⟩)
  | 5 => (⟨0, -1⟩, ⟨0, -1⟩)
  | 6 => (⟨0, 0⟩, ⟨-2, 0⟩)
  | _ => (⟨0, 1⟩, ⟨0, -1⟩)

theorem cs2_mod (n : ℕ) : cs2 (n % 8) = cs2 n := by
  simp only [cs2, Nat.mod_mod]

theorem cs2_lt8 (r : ℕ) (hr : r < 8) :
    Real.cos (Real.pi * r / 4) = f2 (cs2 r).1 / 2 ∧
    Real.sin (Real.pi * r / 4) = f2 (cs2 r).2 / 2 := by
  have c4 := Real.cos_pi_div_four
  have s4 := Real.sin_pi_div_four
  rcases (show r = 0 ∨ r = 1 ∨ r = 2 ∨ r = 3 ∨ r = 4 ∨ r = 5 ∨ r = 6 ∨ r = 7 by omega) with
    rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
  · refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply]
  · rw [show Real.pi * ((1 : ℕ) : ℝ) / 4 = Real.pi / 4 by push_cast; ring, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply]
  · rw [show Real.pi * ((2 : ℕ) : ℝ) / 4 = Real.pi / 2 by push_cast; ring,
      Real.cos_pi_div_two, Real.sin_pi_div_two]
    refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply]
  · rw [show Real.pi * ((3 : ℕ) : ℝ) / 4 = Real.pi - Real.pi / 4 by push_cast; ring,
      Real.cos_pi_sub, Real.sin_pi_sub, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply]; ring
  · rw [show Real.pi * ((4 : ℕ) : ℝ) / 4 = Real.pi by push_cast; ring, Real.cos_pi, Real.sin_pi]
    refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply]
  · rw [show Real.pi * ((5 : ℕ) : ℝ) / 4 = Real.pi / 4 + Real.pi by push_cast; ring,
      Real.cos_add_pi, Real.sin_add_pi, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply] <;> ring
  · rw [show Real.pi * ((6 : ℕ) : ℝ) / 4 = Real.pi / 2 + Real.pi by push_cast; ring,
      Real.cos_add_pi, Real.sin_add_pi, Real.cos_pi_div_two, Real.sin_pi_div_two]
    refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply]
  · rw [show Real.pi * ((7 : ℕ) : ℝ) / 4 = 2 * Real.pi - Real.pi / 4 by push_cast; ring,
      Real.cos_two_pi_sub, Real.sin_two_pi_sub, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [cs2, f2_apply]; ring

theorem cs2_real (n : ℕ) :
    Real.cos (Real.pi * n / 4) = f2 (cs2 n).1 / 2 ∧
    Real.sin (Real.pi * n / 4) = f2 (cs2 n).2 / 2 := by
  have hdiv : n = n % 8 + 8 * (n / 8) := (Nat.mod_add_div n 8).symm
  have hx : Real.pi * (n : ℝ) / 4 = Real.pi * ((n % 8 : ℕ) : ℝ) / 4 + ((n / 8 : ℕ) : ℝ) * (2 * Real.pi) := by
    have h1 : (n : ℝ) = ((n % 8 : ℕ) : ℝ) + 8 * ((n / 8 : ℕ) : ℝ) := by exact_mod_cast hdiv
    rw [h1]; ring
  rw [hx, Real.cos_add_nat_mul_two_pi, Real.sin_add_nat_mul_two_pi, ← cs2_mod]
  exact cs2_lt8 (n % 8) (Nat.mod_lt n (by norm_num))

/-- Quaternions over `ℤ[√2]`. -/
structure TurnZ2 where
  re : ℤ√2
  i : ℤ√2
  j : ℤ√2
  k : ℤ√2
  deriving DecidableEq

def tmulZ2 (p q : TurnZ2) : TurnZ2 :=
  ⟨p.re * q.re - p.i * q.i - p.j * q.j - p.k * q.k,
   p.re * q.i + p.i * q.re + p.j * q.k - p.k * q.j,
   p.re * q.j - p.i * q.k + p.j * q.re + p.k * q.i,
   p.re * q.k + p.i * q.j - p.j * q.i + p.k * q.re⟩

noncomputable def toTurn (p : TurnZ2) : Turn := ⟨f2 p.re, f2 p.i, f2 p.j, f2 p.k⟩

def scaleTurn (c : ℝ) (t : Turn) : Turn := ⟨c * t.re, c * t.i, c * t.j, c * t.k⟩

theorem toTurn_tmulZ2 (p q : TurnZ2) : toTurn (tmulZ2 p q) = tmul (toTurn p) (toTurn q) := by
  ext <;> simp [toTurn, tmulZ2, tmul, map_add, map_sub, map_mul]

theorem scaleTurn_tmul (a b : ℝ) (p q : Turn) :
    tmul (scaleTurn a p) (scaleTurn b q) = scaleTurn (a * b) (tmul p q) := by
  ext <;> simp [scaleTurn, tmul] <;> ring

/-- Eight times frame `r` in `ℤ[√2]`. -/
def frameZ2 (r : Fin 3) (j : Axis → Fin 8) : TurnZ2 :=
  let c0 := (cs2 (j 0).val).1; let s0 := (cs2 (j 0).val).2
  let c1 := (cs2 (j 1).val).1; let s1 := (cs2 (j 1).val).2
  let c2 := (cs2 (j 2).val).1; let s2 := (cs2 (j 2).val).2
  match r with
  | ⟨0, _⟩ => ⟨c0 * c1 * c2, s0 * c1 * c2, ⟨2, 0⟩ * s1 * c2, ⟨4, 0⟩ * s2⟩
  | ⟨1, _⟩ => ⟨c0 * c1 * c2, ⟨4, 0⟩ * s0, s1 * c2 * c0, ⟨2, 0⟩ * s2 * c0⟩
  | ⟨2, _⟩ => ⟨c0 * c1 * c2, ⟨2, 0⟩ * s0 * c1, ⟨4, 0⟩ * s1, s2 * c0 * c1⟩

theorem wave_frame_model : ∀ (r : Fin 3) (j : Axis → Fin 8),
    wave (fun a => grid8 j a / 2) (frame r) = scaleTurn (1 / 8) (toTurn (frameZ2 r j))
  | ⟨0, _⟩, j => by
    have h0 := cs2_real (j 0).val
    have h1 := cs2_real (j 1).val
    have h2 := cs2_real (j 2).val
    change wave (fun a => grid8 j a / 2) (frame 0) = scaleTurn (1 / 8) (toTurn (frameZ2 0 j))
    rw [wave_frame_zero_full]
    ext <;> simp [grid8, frameZ2, toTurn, scaleTurn, h0.1, h0.2, h1.1, h1.2, h2.1, h2.2,
      map_mul, f2_apply] <;> ring
  | ⟨1, _⟩, j => by
    have h0 := cs2_real (j 0).val
    have h1 := cs2_real (j 1).val
    have h2 := cs2_real (j 2).val
    change wave (fun a => grid8 j a / 2) (frame 1) = scaleTurn (1 / 8) (toTurn (frameZ2 1 j))
    rw [wave_frame_one_full]
    ext <;> simp [grid8, frameZ2, toTurn, scaleTurn, h0.1, h0.2, h1.1, h1.2, h2.1, h2.2,
      map_mul, f2_apply] <;> ring
  | ⟨2, _⟩, j => by
    have h0 := cs2_real (j 0).val
    have h1 := cs2_real (j 1).val
    have h2 := cs2_real (j 2).val
    change wave (fun a => grid8 j a / 2) (frame 2) = scaleTurn (1 / 8) (toTurn (frameZ2 2 j))
    rw [wave_frame_two_full]
    ext <;> simp [grid8, frameZ2, toTurn, scaleTurn, h0.1, h0.2, h1.1, h1.2, h2.1, h2.2,
      map_mul, f2_apply] <;> ring

/-- `512` times the beat quaternion in `ℤ[√2]`. -/
def beatZ2 (j : Axis → Fin 8) : TurnZ2 :=
  tmulZ2 (frameZ2 2 j) (tmulZ2 (frameZ2 1 j) (frameZ2 0 j))

theorem beatTurn_model (j : Axis → Fin 8) :
    beatTurn (grid8 j) = scaleTurn (1 / 512) (toTurn (beatZ2 j)) := by
  rw [beatTurn_eq_frames, wave_frame_model 0, wave_frame_model 1, wave_frame_model 2,
    scaleTurn_tmul, scaleTurn_tmul, ← toTurn_tmulZ2, ← toTurn_tmulZ2]
  simp only [beatZ2]
  congr 1
  norm_num

/-- Twice the rotation of a `TurnZ2` about axis `a` by `π n / 4`. -/
def rotTurnZ2 (a : Axis) (n : ℕ) (q : TurnZ2) : TurnZ2 :=
  let c := (cs2 n).1
  let s := (cs2 n).2
  match a with
  | ⟨0, _⟩ => ⟨⟨2, 0⟩ * q.re, ⟨2, 0⟩ * q.i, c * q.j - s * q.k, s * q.j + c * q.k⟩
  | ⟨1, _⟩ => ⟨⟨2, 0⟩ * q.re, c * q.i + s * q.k, ⟨2, 0⟩ * q.j, -s * q.i + c * q.k⟩
  | ⟨2, _⟩ => ⟨⟨2, 0⟩ * q.re, c * q.i - s * q.j, s * q.i + c * q.j, ⟨2, 0⟩ * q.k⟩

theorem rotTurn_scale (a : Axis) (θ c : ℝ) (q : Turn) :
    rotTurn a θ (scaleTurn c q) = scaleTurn c (rotTurn a θ q) := by
  fin_cases a <;> ext <;> simp [rotTurn, scaleTurn] <;> ring

theorem rotTurn_model (a : Axis) (n : ℕ) (q : TurnZ2) :
    rotTurn a (Real.pi * n / 4) (toTurn q) = scaleTurn (1 / 2) (toTurn (rotTurnZ2 a n q)) := by
  have h := cs2_real n
  fin_cases a <;>
    ext <;>
    simp [rotTurn, rotTurnZ2, toTurn, scaleTurn, h.1, h.2, map_add, map_sub, map_mul, map_neg,
      f2_apply] <;>
    ring

theorem foldl_rotTurn_model (j : Axis → Fin 8) :
    ∀ (l : List SubStep) (c : ℝ) (acc : TurnZ2),
      l.foldl (fun q s => rotTurn s.axis ((s.size : ℝ) * grid8 j s.axis) q)
        (scaleTurn c (toTurn acc)) =
      scaleTurn (c * (1 / 2) ^ l.length)
        (toTurn (l.foldl (fun q s => rotTurnZ2 s.axis (s.size * (j s.axis).val) q) acc))
  | [], c, acc => by simp [scaleTurn]
  | s :: l, c, acc => by
    simp only [List.foldl_cons, List.length_cons, pow_succ]
    have hθ : (s.size : ℝ) * grid8 j s.axis = Real.pi * ((s.size * (j s.axis).val : ℕ) : ℝ) / 4 := by
      simp only [grid8]; push_cast; ring
    rw [hθ, rotTurn_scale, rotTurn_model]
    have hsc : scaleTurn c (scaleTurn (1 / 2) (toTurn (rotTurnZ2 s.axis (s.size * (j s.axis).val) acc))) =
        scaleTurn (c * (1 / 2)) (toTurn (rotTurnZ2 s.axis (s.size * (j s.axis).val) acc)) := by
      ext <;> simp [scaleTurn] <;> ring
    rw [hsc, foldl_rotTurn_model j l]
    congr 1
    ring

/-- The started beat at place `p` in the exact `ℤ[√2]` model. -/
def startedZ2 (j : Axis → Fin 8) (p : ℕ) : TurnZ2 :=
  (beat.take p).foldl (fun q s => rotTurnZ2 s.axis (s.size * (j s.axis).val) q) (beatZ2 j)

theorem startedBeat_model (j : Axis → Fin 8) (p : ℕ) :
    startedBeat (grid8 j) p =
      scaleTurn ((1 / 512) * (1 / 2) ^ (beat.take p).length) (toTurn (startedZ2 j p)) := by
  rw [startedBeat_foldl, beatTurn_model, foldl_rotTurn_model]
  rfl

/-- Decidable check of the diagonal-axis held condition on a `TurnZ2`. -/
def isHeldTurnZ2 (q : TurnZ2) : Bool :=
  decide (q.i ≠ 0 ∧ q.i = q.j ∧ q.j = q.k)

theorem heldAt_iff_Z2 (j : Axis → Fin 8) (p : Fin 15) :
    HeldAt (grid8 j) p ↔ isHeldTurnZ2 (startedZ2 j p.val) = true := by
  unfold HeldAt isHeldTurnZ2
  rw [startedBeat_model, decide_eq_true_eq]
  set c : ℝ := (1 / 512) * (1 / 2) ^ (beat.take p.val).length
  have hc : c ≠ 0 := by positivity
  simp only [scaleTurn, toTurn]
  constructor
  · rintro ⟨h1, h2, h3⟩
    refine ⟨?_, ?_, ?_⟩
    · intro hz; apply h1; rw [hz, map_zero, mul_zero]
    · exact f2_injective (mul_left_cancel₀ hc h2)
    · exact f2_injective (mul_left_cancel₀ hc h3)
  · rintro ⟨h1, h2, h3⟩
    refine ⟨?_, ?_, ?_⟩
    · intro hz
      have h0 := (mul_eq_zero.mp hz).resolve_left hc
      exact h1 ((f2_eq_zero_iff _).mp h0)
    · rw [h2]
    · rw [h3]

/-- Collect the 15 successive started beats in a single pass along `beat`. -/
def scanBeat (j : Axis → Fin 8) : List SubStep → TurnZ2 → List TurnZ2
  | [], q => [q]
  | s :: l, q => q :: scanBeat j l (rotTurnZ2 s.axis (s.size * (j s.axis).val) q)

theorem scanBeat_length (j : Axis → Fin 8) :
    ∀ (l : List SubStep) (q : TurnZ2), (scanBeat j l q).length = l.length + 1
  | [], _ => rfl
  | s :: l, q => by simp [scanBeat, scanBeat_length j l]

theorem scanBeat_getElem (j : Axis → Fin 8) :
    ∀ (l : List SubStep) (q : TurnZ2) (p : ℕ) (hp : p < l.length + 1),
      (scanBeat j l q)[p]'(by rw [scanBeat_length]; exact hp) =
      (l.take p).foldl (fun acc s => rotTurnZ2 s.axis (s.size * (j s.axis).val) acc) q
  | [], q, 0, _ => rfl
  | [], _, p + 1, hp => by simp at hp
  | s :: l, q, 0, _ => rfl
  | s :: l, q, p + 1, hp => by
    simp only [scanBeat, List.getElem_cons_succ, List.take_succ_cons, List.foldl_cons]
    exact scanBeat_getElem j l (rotTurnZ2 s.axis (s.size * (j s.axis).val) q) p (by simpa using hp)

/-- The 15 booleans `[HeldAt j 0, ..., HeldAt j 14]` computed in one pass. -/
def heldFlags (j : Axis → Fin 8) : List Bool :=
  (scanBeat j beat (beatZ2 j)).take 15 |>.map isHeldTurnZ2

theorem heldFlags_length (j : Axis → Fin 8) : (heldFlags j).length = 15 := by
  simp [heldFlags, scanBeat_length, beat_length]

theorem heldFlags_get (j : Axis → Fin 8) (p : Fin 15) :
    (heldFlags j)[p.val]'(by rw [heldFlags_length]; exact p.isLt) = isHeldTurnZ2 (startedZ2 j p.val) := by
  simp only [heldFlags, List.getElem_map, List.getElem_take]
  rw [scanBeat_getElem j beat (beatZ2 j) p.val (by rw [beat_length]; omega)]
  rfl

/-- Fast decidable predicate: is `j` held at some place? -/
def isHeld (j : Axis → Fin 8) : Bool := (heldFlags j).any id

/-- Fast decidable count of places at which `j` is held. -/
def heldPlaceCount (j : Axis → Fin 8) : ℕ := (heldFlags j).count true

theorem held_iff_isHeld (j : Axis → Fin 8) : Held (grid8 j) ↔ isHeld j = true := by
  simp only [Held, heldAt_iff_Z2, isHeld, List.any_eq_true, id_eq]
  constructor
  · rintro ⟨p, hp⟩
    refine ⟨true, ?_, rfl⟩
    rw [← hp, ← heldFlags_get j p]
    exact List.getElem_mem _
  · rintro ⟨b, hmem, rfl⟩
    obtain ⟨k, hk, hget⟩ := List.getElem_of_mem hmem
    have hk15 : k < 15 := by rwa [heldFlags_length] at hk
    exact ⟨⟨k, hk15⟩, by rw [← heldFlags_get j ⟨k, hk15⟩]; exact hget⟩

/-- Decidability of `HeldAt` and `Held` on the `π/4` grid, transferred from the `ℤ[√2]` model. -/
instance instDecidableHeldAtGrid8 (j : Axis → Fin 8) (p : Fin 15) :
    Decidable (HeldAt (grid8 j) p) :=
  decidable_of_iff (isHeldTurnZ2 (startedZ2 j p.val) = true) (heldAt_iff_Z2 j p).symm

instance instDecidableHeldGrid8 (j : Axis → Fin 8) :
    Decidable (Held (grid8 j)) :=
  decidable_of_iff (isHeld j = true) (held_iff_isHeld j).symm

private theorem list_count_true (l : List Bool) : l.count true = (l.filter id).length := by
  induction l with
  | nil => rfl
  | cons b l ih => cases b <;> simp [ih, Nat.add_comm]

theorem heldPlaceCount_eq (j : Axis → Fin 8) :
    heldPlaceCount j = (Finset.univ.filter (fun p : Fin 15 => HeldAt (grid8 j) p)).card := by
  have h1 : heldPlaceCount j =
      ((List.finRange 15).filter (fun p : Fin 15 =>
        (heldFlags j)[p.val]'(by rw [heldFlags_length]; exact p.isLt))).length := by
    have hfl : heldFlags j = (List.finRange 15).map (fun p : Fin 15 =>
        (heldFlags j)[p.val]'(by rw [heldFlags_length]; exact p.isLt)) := by
      apply List.ext_getElem
      · simp [heldFlags_length]
      · intro i h1 h2
        simp
    conv_lhs => unfold heldPlaceCount; rw [hfl, list_count_true, List.filter_map, List.length_map]
    rfl
  rw [h1]
  have h2 : (Finset.univ.filter (fun p : Fin 15 => HeldAt (grid8 j) p)).card =
      ((List.finRange 15).filter (fun p : Fin 15 => isHeldTurnZ2 (startedZ2 j p.val))).length := by
    have heq : Finset.univ.filter (fun p : Fin 15 => HeldAt (grid8 j) p) =
        ((List.finRange 15).filter (fun p : Fin 15 => isHeldTurnZ2 (startedZ2 j p.val))).toFinset := by
      ext p
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, List.mem_toFinset, List.mem_filter,
        List.mem_finRange, heldAt_iff_Z2]
    rw [heq, List.toFinset_card_of_nodup ((List.nodup_finRange 15).filter _)]
  rw [h2]
  exact congrArg List.length (List.filter_congr fun p _ => heldFlags_get j p)

/-! ## 4. Exact `ℤ[√2]` model of `cum`, `Phi`, and `share` -/

/-- Twice `gturn (grid8 j) s` in `ℤ[√2]`. -/
def gturnZ2 (j : Axis → Fin 8) (s : SubStep) : ℤ√2 :=
  ⟨2, 0⟩ - (cs2 (s.size * (j s.axis).val)).1

/-- Twice `cum (grid8 j) p` in `ℤ[√2]`. -/
def cumZ2 (j : Axis → Fin 8) (p : ℕ) : ℤ√2 :=
  ((beat.take p).map (gturnZ2 j)).sum

/-- Twice `Phi (grid8 j)` in `ℤ[√2]`. -/
def PhiZ2 (j : Axis → Fin 8) : ℤ√2 := cumZ2 j 15

theorem gturn_model (j : Axis → Fin 8) (s : SubStep) :
    gturn (grid8 j) s = f2 (gturnZ2 j s) / 2 := by
  rcases s with ⟨a, n⟩
  have h := cs2_real (n * (j a).val)
  have hθ : (n : ℝ) * grid8 j a = Real.pi * ((n * (j a).val : ℕ) : ℝ) / 4 := by
    simp only [grid8]; push_cast; ring
  simp only [gturn, gturnZ2, hθ, h.1, map_sub, f2_apply]
  ring

theorem cum_model (j : Axis → Fin 8) (p : ℕ) :
    cum (grid8 j) p = f2 (cumZ2 j p) / 2 := by
  unfold cum cumZ2
  have key : ∀ l : List SubStep, (l.map (gturn (grid8 j))).sum = f2 (l.map (gturnZ2 j)).sum / 2 := by
    intro l
    induction l with
    | nil => simp
    | cons s l ih =>
      simp only [List.map_cons, List.sum_cons, map_add, gturn_model, ih]
      ring
  exact key (beat.take p)

theorem Phi_model (j : Axis → Fin 8) : Phi (grid8 j) = f2 (PhiZ2 j) / 2 :=
  cum_model j 15

theorem Phi_ne_zero_iff_Z2 (j : Axis → Fin 8) : Phi (grid8 j) ≠ 0 ↔ PhiZ2 j ≠ 0 := by
  rw [Phi_model]
  constructor
  · intro h hz; apply h; rw [hz, map_zero, zero_div]
  · intro h hz
    have h0 : f2 (PhiZ2 j) = 0 := by linarith
    exact h ((f2_eq_zero_iff _).mp h0)

/-- Algebraic conjugate in `ℤ[√2]`: `a + b√2 ↦ a - b√2`. -/
def conjZ2 (z : ℤ√2) : ℤ√2 := ⟨z.re, -z.im⟩

theorem f2_mul_conjZ2 (z : ℤ√2) : f2 z * f2 (conjZ2 z) = ((z.re ^ 2 - 2 * z.im ^ 2 : ℤ) : ℝ) := by
  simp only [f2_apply, conjZ2]
  push_cast
  linear_combination -(z.im : ℝ) ^ 2 * Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)

/-- **Every grid share has the exact form `(a + b √2) / c`**, whenever `Phi ≠ 0`. -/
theorem grid8_share_quadratic (j : Axis → Fin 8) (hP : Phi (grid8 j) ≠ 0) (p : ℕ) :
    ∃ a b c : ℤ, c ≠ 0 ∧ share (grid8 j) p = (a + b * Real.sqrt 2) / c := by
  have hPz : PhiZ2 j ≠ 0 := (Phi_ne_zero_iff_Z2 j).mp hP
  set y := PhiZ2 j
  set num := cumZ2 j p * conjZ2 y
  set den : ℤ := y.re ^ 2 - 2 * y.im ^ 2
  have hconj : f2 (conjZ2 y) ≠ 0 := by
    intro h0
    have hc : conjZ2 y = 0 := (f2_eq_zero_iff _).mp h0
    apply hPz
    ext
    · have hre := congrArg Zsqrtd.re hc; simpa [conjZ2] using hre
    · have him := congrArg Zsqrtd.im hc; simpa [conjZ2] using him
  have hdenR : (den : ℝ) ≠ 0 := by
    rw [← f2_mul_conjZ2 y]
    exact mul_ne_zero (fun h => hPz ((f2_eq_zero_iff _).mp h)) hconj
  have hden : den ≠ 0 := by exact_mod_cast hdenR
  refine ⟨num.re, num.im, den, hden, ?_⟩
  rw [share, cum_model, Phi_model, div_div_div_cancel_right₀ (by norm_num : (2 : ℝ) ≠ 0)]
  rw [← f2_apply num, show f2 num = f2 (cumZ2 j p) * f2 (conjZ2 y) from map_mul f2 _ _]
  rw [← f2_mul_conjZ2 y]
  exact (mul_div_mul_right _ _ hconj).symm

theorem share_eq_third_iff_Z2 (j : Axis → Fin 8) (hP : PhiZ2 j ≠ 0) (p : ℕ) :
    share (grid8 j) p = 1 / 3 ↔ ⟨3, 0⟩ * cumZ2 j p = PhiZ2 j := by
  have hPR : Phi (grid8 j) ≠ 0 := (Phi_ne_zero_iff_Z2 j).mpr hP
  rw [share, div_eq_iff hPR, cum_model, Phi_model]
  have h3 : f2 ⟨3, 0⟩ = 3 := by simp [f2_apply]
  constructor
  · intro h
    apply f2_injective
    rw [map_mul, h3]
    linarith
  · intro h
    have hf := congrArg f2 h
    rw [map_mul, h3] at hf
    linarith

theorem share_eq_two_thirds_iff_Z2 (j : Axis → Fin 8) (hP : PhiZ2 j ≠ 0) (p : ℕ) :
    share (grid8 j) p = 2 / 3 ↔ ⟨3, 0⟩ * cumZ2 j p = ⟨2, 0⟩ * PhiZ2 j := by
  have hPR : Phi (grid8 j) ≠ 0 := (Phi_ne_zero_iff_Z2 j).mpr hP
  rw [share, div_eq_iff hPR, cum_model, Phi_model]
  have h2 : f2 ⟨2, 0⟩ = 2 := by simp [f2_apply]
  have h3 : f2 ⟨3, 0⟩ = 3 := by simp [f2_apply]
  constructor
  · intro h
    apply f2_injective
    rw [map_mul, map_mul, h2, h3]
    linarith
  · intro h
    have hf := congrArg f2 h
    rw [map_mul, map_mul, h2, h3] at hf
    linarith

/-! ## 5. Exact census and verification over the `8³ = 512` grid -/

/-- The colour turn `sigma` on grid indices. -/
def sigma8 (j : Axis → Fin 8) : Axis → Fin 8
  | ⟨0, _⟩ => j 2
  | ⟨1, _⟩ => j 0
  | ⟨2, _⟩ => j 1

theorem grid8_sigma8 (j : Axis → Fin 8) : grid8 (sigma8 j) = sigma (grid8 j) := by
  funext a
  fin_cases a <;> rfl

/-- All properties checked on a single grid point `j`:
    if `j` is held, then:
    (1) `PhiZ2 j ≠ 0`,
    (2) `sigma8 j ≠ j` and `sigma8 j` is held with places shifted by `+5 mod 15`,
    (3) `3 * cumZ2 j 5 ≠ PhiZ2 j` (no lone `1/3` at place 5) and
        `3 * cumZ2 j 10 ≠ 2 * PhiZ2 j` (no lone `2/3` at place 10),
    (4) at every place `p` where `j` is held, `share j p` is neither `1/3` nor `2/3`. -/
def pointOK (a b c : Fin 8) : Bool :=
  let j := vec8 (a, b, c)
  if !isHeld j then true
  else
    let fl := heldFlags j
    let fls := heldFlags (sigma8 j)
    let pz := PhiZ2 j
    let nz := decide (pz ≠ 0)
    let notFixed := decide (a ≠ b ∨ b ≠ c)
    let shifted := (List.finRange 15).all fun p =>
      fl.getD p.val false == fls.getD ((p.val + 5) % 15) false
    let noWordThird :=
      decide (⟨3, 0⟩ * cumZ2 j 5 ≠ pz) && decide (⟨3, 0⟩ * cumZ2 j 10 ≠ ⟨2, 0⟩ * pz)
    let noHeldThird := (List.finRange 15).all fun p =>
      !(fl.getD p.val false) ||
        (decide (⟨3, 0⟩ * cumZ2 j p.val ≠ pz) && decide (⟨3, 0⟩ * cumZ2 j p.val ≠ ⟨2, 0⟩ * pz))
    nz && notFixed && shifted && noWordThird && noHeldThird

theorem pointOK_0 : ∀ b c : Fin 8, pointOK 0 b c = true := by decide +kernel
theorem pointOK_1 : ∀ b c : Fin 8, pointOK 1 b c = true := by decide +kernel
theorem pointOK_2 : ∀ b c : Fin 8, pointOK 2 b c = true := by decide +kernel
theorem pointOK_3 : ∀ b c : Fin 8, pointOK 3 b c = true := by decide +kernel
theorem pointOK_4 : ∀ b c : Fin 8, pointOK 4 b c = true := by decide +kernel
theorem pointOK_5 : ∀ b c : Fin 8, pointOK 5 b c = true := by decide +kernel
theorem pointOK_6 : ∀ b c : Fin 8, pointOK 6 b c = true := by decide +kernel
theorem pointOK_7 : ∀ b c : Fin 8, pointOK 7 b c = true := by decide +kernel

theorem pointOK_all (a b c : Fin 8) : pointOK a b c = true := by
  fin_cases a
  · exact pointOK_0 b c
  · exact pointOK_1 b c
  · exact pointOK_2 b c
  · exact pointOK_3 b c
  · exact pointOK_4 b c
  · exact pointOK_5 b c
  · exact pointOK_6 b c
  · exact pointOK_7 b c

theorem vec8_eta (j : Axis → Fin 8) : vec8 (j 0, j 1, j 2) = j := by
  funext a; fin_cases a <;> rfl

/-! ### Single-pass slice census over `a : Fin 8` -/

/-- All 64 `heldFlags` lists in slice `a`, computed once per point. -/
def sliceFlags (a : Fin 8) : List (List Bool) :=
  (List.finRange 8).flatMap fun b =>
    (List.finRange 8).map fun c => heldFlags (vec8 (a, b, c))

/-- Single-pass count of `true` flags and per-place increment on a 15-element counter list. -/
def accumFlags : List Bool → List ℕ → ℕ × List ℕ
  | [], ns => (0, ns)
  | b :: bs, n :: ns =>
    match accumFlags bs ns with
    | (c, ns') => if b then (c + 1, (n + 1) :: ns') else (c, n :: ns')
  | _ :: _, [] => (0, [])

/-- Update `(held, s1, s2, s3, placeCounts)` in a single pass over `fl`. -/
def stepStats (acc : ℕ × ℕ × ℕ × ℕ × List ℕ) (fl : List Bool) : ℕ × ℕ × ℕ × ℕ × List ℕ :=
  match accumFlags fl acc.2.2.2.2 with
  | (c, ps') =>
    match c with
    | 0 => (acc.1, acc.2.1, acc.2.2.1, acc.2.2.2.1, ps')
    | 1 => (acc.1 + 1, acc.2.1 + 1, acc.2.2.1, acc.2.2.2.1, ps')
    | 2 => (acc.1 + 1, acc.2.1, acc.2.2.1 + 1, acc.2.2.2.1, ps')
    | 3 => (acc.1 + 1, acc.2.1, acc.2.2.1, acc.2.2.2.1 + 1, ps')
    | _ => (acc.1 + 1, acc.2.1, acc.2.2.1, acc.2.2.2.1, ps')

def zeroStats : ℕ × ℕ × ℕ × ℕ × List ℕ := (0, 0, 0, 0, List.replicate 15 0)

/-- `(heldCount, size1, size2, size3, placeCounts)` for slice `a`, in one single pass. -/
def sliceStats (a : Fin 8) : ℕ × ℕ × ℕ × ℕ × List ℕ :=
  (sliceFlags a).foldl stepStats zeroStats

theorem sliceStats_0 : sliceStats 0 = (0, 0, 0, 0, [0,0,0,0,0, 0,0,0,0,0, 0,0,0,0,0]) := by decide +kernel
theorem sliceStats_1 : sliceStats 1 = (20, 4, 12, 4, [0,4,4,2,6, 0,4,2,8,2, 0,0,4,4,0]) := by decide +kernel
theorem sliceStats_2 : sliceStats 2 = (14, 6, 6, 2, [0,0,4,4,0, 0,0,0,0,0, 0,4,4,4,4]) := by decide +kernel
theorem sliceStats_3 : sliceStats 3 = (16, 8, 8, 0, [0,2,2,4,0, 0,2,8,2,4, 0,0,0,0,0]) := by decide +kernel
theorem sliceStats_4 : sliceStats 4 = (8, 0, 8, 0, [0,0,0,0,0, 0,0,0,0,0, 0,4,4,4,4]) := by decide +kernel
theorem sliceStats_5 : sliceStats 5 = (20, 4, 12, 4, [0,4,4,2,6, 0,4,2,8,2, 0,0,4,4,0]) := by decide +kernel
theorem sliceStats_6 : sliceStats 6 = (14, 6, 6, 2, [0,0,4,4,0, 0,0,0,0,0, 0,4,4,4,4]) := by decide +kernel
theorem sliceStats_7 : sliceStats 7 = (16, 8, 8, 0, [0,2,2,4,0, 0,2,8,2,4, 0,0,0,0,0]) := by decide +kernel

/-- Expected count of held patterns at place `p`. -/
def expectedPlaceCount (p : Fin 15) : ℕ :=
  match p.val % 5 with
  | 0 => 0
  | 1 => 12
  | 2 => 20
  | 3 => 20
  | _ => 12

/-! ## 6. Linking the slice counts to `Finset.card` and the main theorems -/

private theorem accumFlags_spec :
    ∀ (fl : List Bool) (ns : List ℕ), fl.length = ns.length →
      (accumFlags fl ns).1 = fl.count true ∧
      (accumFlags fl ns).2.length = ns.length ∧
      ∀ i < ns.length, (accumFlags fl ns).2.getD i 0 = ns.getD i 0 + if fl.getD i false then 1 else 0
  | [], [], _ => ⟨rfl, rfl, fun _ h => by simp at h⟩
  | [], _ :: _, h => by simp at h
  | _ :: _, [], h => by simp at h
  | b :: bs, n :: ns, h => by
    have hlen : bs.length = ns.length := by simpa using h
    obtain ⟨hc, hl, hg⟩ := accumFlags_spec bs ns hlen
    simp only [accumFlags]
    cases b with
    | true =>
      simp only [↓reduceIte, List.count_cons_self, List.length_cons]
      refine ⟨by omega, by omega, fun i hi => ?_⟩
      cases i with
      | zero => simp
      | succ i =>
        have hi' : i < ns.length := by simpa using hi
        simpa using hg i hi'
    | false =>
      have hcf : (false :: bs).count true = bs.count true := by simp [List.count_cons]
      simp only [Bool.false_eq_true, ↓reduceIte, hcf, List.length_cons]
      refine ⟨by omega, by omega, fun i hi => ?_⟩
      cases i with
      | zero => simp
      | succ i =>
        have hi' : i < ns.length := by simpa using hi
        simpa using hg i hi'

private theorem any_id_iff_count_ne_zero (fl : List Bool) :
    fl.any id = true ↔ fl.count true ≠ 0 := by
  induction fl with
  | nil => simp
  | cons b bs ih => cases b <;> simp [ih]

private theorem foldl_stepStats_spec :
    ∀ (fs : List (List Bool)), (∀ fl ∈ fs, fl.length = 15) →
      ∀ (acc : ℕ × ℕ × ℕ × ℕ × List ℕ), acc.2.2.2.2.length = 15 →
        (fs.foldl stepStats acc).1 = acc.1 + (fs.filter fun fl => fl.any id).length ∧
        (fs.foldl stepStats acc).2.1 = acc.2.1 + (fs.filter fun fl => fl.count true == 1).length ∧
        (fs.foldl stepStats acc).2.2.1 = acc.2.2.1 + (fs.filter fun fl => fl.count true == 2).length ∧
        (fs.foldl stepStats acc).2.2.2.1 = acc.2.2.2.1 + (fs.filter fun fl => fl.count true == 3).length ∧
        (fs.foldl stepStats acc).2.2.2.2.length = 15 ∧
        ∀ i < 15, (fs.foldl stepStats acc).2.2.2.2.getD i 0 =
          acc.2.2.2.2.getD i 0 + (fs.filter fun fl => fl.getD i false).length
  | [], _, acc, hacc => ⟨by simp, by simp, by simp, by simp, hacc, fun _ _ => by simp⟩
  | fl :: fs, hfs, acc, hacc => by
    have hfl : fl.length = 15 := hfs fl List.mem_cons_self
    have hfs' : ∀ x ∈ fs, x.length = 15 := fun x hx => hfs x (List.mem_cons_of_mem _ hx)
    obtain ⟨hc, hl, hg⟩ := accumFlags_spec fl acc.2.2.2.2 (hfl.trans hacc.symm)
    have hacc' : (stepStats acc fl).2.2.2.2.length = 15 := by
      unfold stepStats
      generalize h : accumFlags fl acc.2.2.2.2 = r
      rcases r with ⟨c, ps'⟩
      dsimp only
      have hl' : ps'.length = 15 := by rw [h] at hl; simp only at hl; omega
      rcases c with _ | _ | _ | _ | c <;> exact hl'
    obtain ⟨s0, s1, s2, s3, sl, sg⟩ := foldl_stepStats_spec fs hfs' (stepStats acc fl) hacc'
    have hstep :
        (stepStats acc fl).1 = acc.1 + (if fl.any id then 1 else 0) ∧
        (stepStats acc fl).2.1 = acc.2.1 + (if fl.count true == 1 then 1 else 0) ∧
        (stepStats acc fl).2.2.1 = acc.2.2.1 + (if fl.count true == 2 then 1 else 0) ∧
        (stepStats acc fl).2.2.2.1 = acc.2.2.2.1 + (if fl.count true == 3 then 1 else 0) ∧
        ∀ i < 15, (stepStats acc fl).2.2.2.2.getD i 0 =
          acc.2.2.2.2.getD i 0 + (if fl.getD i false then 1 else 0) := by
      have hany := any_id_iff_count_ne_zero fl
      unfold stepStats
      generalize h : accumFlags fl acc.2.2.2.2 = r
      rcases r with ⟨c, ps'⟩
      dsimp only
      have hc' : c = fl.count true := by simpa [h] using hc
      have hg' : ∀ i < 15, ps'.getD i 0 = acc.2.2.2.2.getD i 0 + if fl.getD i false then 1 else 0 := by
        intro i hi; simpa [h] using hg i (by omega)
      have hcases : ∀ (n : ℕ),
          (match n with
            | 0 => (acc.1, acc.2.1, acc.2.2.1, acc.2.2.2.1, ps')
            | 1 => (acc.1 + 1, acc.2.1 + 1, acc.2.2.1, acc.2.2.2.1, ps')
            | 2 => (acc.1 + 1, acc.2.1, acc.2.2.1 + 1, acc.2.2.2.1, ps')
            | 3 => (acc.1 + 1, acc.2.1, acc.2.2.1, acc.2.2.2.1 + 1, ps')
            | _ => (acc.1 + 1, acc.2.1, acc.2.2.1, acc.2.2.2.1, ps')) =
          (acc.1 + (if n ≠ 0 then 1 else 0),
           acc.2.1 + (if n = 1 then 1 else 0),
           acc.2.2.1 + (if n = 2 then 1 else 0),
           acc.2.2.2.1 + (if n = 3 then 1 else 0), ps') := by
        intro n; rcases n with _ | _ | _ | _ | n <;> simp
      rw [hcases c, hc']
      refine ⟨?_, ?_, ?_, ?_, hg'⟩
      · by_cases ha : fl.any id = true
        · simp [ha, hany.mp ha]
        · have h0 : fl.count true = 0 := by
            by_contra hne; exact ha (hany.mpr hne)
          simp [ha, h0]
      · by_cases h1 : fl.count true = 1 <;> simp [h1]
      · by_cases h2 : fl.count true = 2 <;> simp [h2]
      · by_cases h3 : fl.count true = 3 <;> simp [h3]
    simp only [List.foldl_cons]
    refine ⟨?_, ?_, ?_, ?_, sl, fun i hi => ?_⟩
    · rw [s0, hstep.1]; cases h0 : fl.any id <;> simp [List.filter_cons, h0] <;> omega
    · rw [s1, hstep.2.1]; cases h1 : (fl.count true == 1) <;> simp [List.filter_cons, h1] <;> omega
    · rw [s2, hstep.2.2.1]; cases h2 : (fl.count true == 2) <;> simp [List.filter_cons, h2] <;> omega
    · rw [s3, hstep.2.2.2.1]; cases h3 : (fl.count true == 3) <;> simp [List.filter_cons, h3] <;> omega
    · rw [sg i hi, hstep.2.2.2.2 i hi]
      cases hgi : fl.getD i false <;> simp only [List.filter_cons, hgi, ↓reduceIte, Bool.false_eq_true,
        List.length_cons] <;> omega

private theorem sliceStats_spec (a : Fin 8) :
    (sliceStats a).1 = ((sliceFlags a).filter fun fl => fl.any id).length ∧
    (sliceStats a).2.1 = ((sliceFlags a).filter fun fl => fl.count true == 1).length ∧
    (sliceStats a).2.2.1 = ((sliceFlags a).filter fun fl => fl.count true == 2).length ∧
    (sliceStats a).2.2.2.1 = ((sliceFlags a).filter fun fl => fl.count true == 3).length ∧
    ∀ i < 15, (sliceStats a).2.2.2.2.getD i 0 =
      ((sliceFlags a).filter fun fl => fl.getD i false).length := by
  have hfs : ∀ fl ∈ sliceFlags a, fl.length = 15 := by
    intro fl hfl
    simp only [sliceFlags, List.mem_flatMap, List.mem_map] at hfl
    rcases hfl with ⟨_, _, _, _, rfl⟩
    exact heldFlags_length _
  have hz : zeroStats.2.2.2.2.length = 15 := by simp [zeroStats]
  obtain ⟨h0, h1, h2, h3, _, hg⟩ := foldl_stepStats_spec (sliceFlags a) hfs zeroStats hz
  have hz0 : zeroStats.1 = 0 := rfl
  have hz1 : zeroStats.2.1 = 0 := rfl
  have hz2 : zeroStats.2.2.1 = 0 := rfl
  have hz3 : zeroStats.2.2.2.1 = 0 := rfl
  refine ⟨by rw [sliceStats, h0, hz0, Nat.zero_add],
          by rw [sliceStats, h1, hz1, Nat.zero_add],
          by rw [sliceStats, h2, hz2, Nat.zero_add],
          by rw [sliceStats, h3, hz3, Nat.zero_add],
          fun i hi => ?_⟩
  have hzg : zeroStats.2.2.2.2.getD i 0 = 0 := by
    rw [List.getD_eq_getElem _ _ (by rw [hz]; exact hi)]
    simp only [zeroStats, List.getElem_replicate]
  rw [sliceStats, hg i hi, hzg, Nat.zero_add]

private theorem card_filter_eq_sliceFlags (q : List Bool → Bool) :
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      q (heldFlags (vec8 t)) = true).card =
    ∑ a : Fin 8, ((sliceFlags a).filter q).length := by
  have hlen_filter : ∀ (l : List (Fin 8)) (p : Fin 8 → Bool),
      (l.filter p).length = (l.map fun x => if p x = true then 1 else 0).sum := by
    intro l p
    induction l with
    | nil => simp
    | cons x xs ih =>
      cases hp : p x <;> simp [hp, ih, Nat.add_comm]
  have h1 : ∀ a : Fin 8,
      ((sliceFlags a).filter q).length =
      ∑ b : Fin 8, ∑ c : Fin 8, if q (heldFlags (vec8 (a, b, c))) = true then 1 else 0 := by
    intro a
    rw [sliceFlags, List.filter_flatMap, List.length_flatMap, ← Fin.sum_univ_def]
    refine Finset.sum_congr rfl fun b _ => ?_
    simp only [Function.comp_apply, List.filter_map, List.length_map]
    rw [hlen_filter (List.finRange 8) (q ∘ fun c => heldFlags (vec8 (a, b, c))), ← Fin.sum_univ_def]
    rfl
  simp_rw [h1]
  rw [Finset.card_filter, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Fintype.sum_prod_type]

/-- **108 held patterns on the walk's grid.** -/
theorem held_count :
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 => Held (grid8 (vec8 t))).card = 108 := by
  have hconv : (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 => Held (grid8 (vec8 t))).card =
      (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
        (heldFlags (vec8 t)).any id = true).card := by
    apply congrArg Finset.card
    ext t
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, held_iff_isHeld, isHeld]
  rw [hconv, card_filter_eq_sliceFlags (fun fl => fl.any id)]
  have hst : ∀ a : Fin 8, ((sliceFlags a).filter fun fl => fl.any id).length = (sliceStats a).1 :=
    fun a => (sliceStats_spec a).1.symm
  simp_rw [hst]
  rw [Fin.sum_univ_eight, sliceStats_0, sliceStats_1, sliceStats_2, sliceStats_3,
    sliceStats_4, sliceStats_5, sliceStats_6, sliceStats_7]
  rfl

/-- **36 held at 1 place, 60 at 2 places, 12 at 3 places.** -/
theorem held_place_set_sizes :
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 1).card = 36 ∧
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 2).card = 60 ∧
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 3).card = 12 := by
  have key : ∀ m : ℕ,
      (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
        (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = m).card =
      ∑ a : Fin 8, ((sliceFlags a).filter fun fl => fl.count true == m).length := by
    intro m
    have hconv : (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
        (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = m).card =
        (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
          ((heldFlags (vec8 t)).count true == m) = true).card := by
      apply congrArg Finset.card
      ext t
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, ← heldPlaceCount_eq,
        heldPlaceCount, beq_iff_eq]
    rw [hconv, card_filter_eq_sliceFlags (fun fl => fl.count true == m)]
  rw [key 1, key 2, key 3]
  have h1 : ∀ a : Fin 8, ((sliceFlags a).filter fun fl => fl.count true == 1).length = (sliceStats a).2.1 :=
    fun a => (sliceStats_spec a).2.1.symm
  have h2 : ∀ a : Fin 8, ((sliceFlags a).filter fun fl => fl.count true == 2).length = (sliceStats a).2.2.1 :=
    fun a => (sliceStats_spec a).2.2.1.symm
  have h3 : ∀ a : Fin 8, ((sliceFlags a).filter fun fl => fl.count true == 3).length = (sliceStats a).2.2.2.1 :=
    fun a => (sliceStats_spec a).2.2.2.1.symm
  simp_rw [h1, h2, h3, Fin.sum_univ_eight, sliceStats_0, sliceStats_1, sliceStats_2, sliceStats_3,
    sliceStats_4, sliceStats_5, sliceStats_6, sliceStats_7]
  decide

/-- **Held counts per place**: `[0, 12, 20, 20, 12]` in each of the three frames;
    none is held at a word (places 0, 5, 10). -/
theorem held_places_count (p : Fin 15) :
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      HeldAt (grid8 (vec8 t)) p).card = expectedPlaceCount p := by
  have hconv : (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      HeldAt (grid8 (vec8 t)) p).card =
      (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
        (heldFlags (vec8 t)).getD p.val false = true).card := by
    apply congrArg Finset.card
    ext t
    have hget : (heldFlags (vec8 t)).getD p.val false = isHeldTurnZ2 (startedZ2 (vec8 t) p.val) := by
      rw [List.getD_eq_getElem _ _ (by rw [heldFlags_length]; exact p.isLt), heldFlags_get]
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, heldAt_iff_Z2, hget]
  rw [hconv, card_filter_eq_sliceFlags (fun fl => fl.getD p.val false)]
  have hEq : ∀ a : Fin 8,
      ((sliceFlags a).filter fun fl => fl.getD p.val false).length =
      (sliceStats a).2.2.2.2.getD p.val 0 :=
    fun a => ((sliceStats_spec a).2.2.2.2 p.val p.isLt).symm
  simp_rw [hEq]
  rw [Fin.sum_univ_eight, sliceStats_0, sliceStats_1, sliceStats_2, sliceStats_3,
    sliceStats_4, sliceStats_5, sliceStats_6, sliceStats_7]
  fin_cases p <;> decide

/-- **Every held pattern on the walk's grid turns (`Phi ≠ 0`).** -/
theorem held_Phi_ne_zero (j : Axis → Fin 8) (hj : Held (grid8 j)) : Phi (grid8 j) ≠ 0 := by
  have hok := pointOK_all (j 0) (j 1) (j 2)
  unfold pointOK at hok
  dsimp only at hok
  rw [vec8_eta] at hok
  have hh : isHeld j = true := (held_iff_isHeld j).mp hj
  simp only [hh, Bool.not_true, Bool.false_eq_true, ↓reduceIte, Bool.and_eq_true,
    decide_eq_true_eq] at hok
  exact (Phi_ne_zero_iff_Z2 j).mpr hok.1.1.1.1

/-- **Every held pattern's share at every place is `(a + b √2) / c`.** -/
theorem held_share_quadratic (j : Axis → Fin 8) (hj : Held (grid8 j)) (p : ℕ) :
    ∃ a b c : ℤ, c ≠ 0 ∧ share (grid8 j) p = (a + b * Real.sqrt 2) / c :=
  grid8_share_quadratic j (held_Phi_ne_zero j hj) p

/-- **Orbits of held patterns**: closed under `sigma`, none fixed by `sigma` (so the 108
    held patterns form 36 groups of three), and `sigma` shifts held places by 5 mod 15. -/
theorem held_orbits (j : Axis → Fin 8) (hj : Held (grid8 j)) :
    sigma (grid8 j) ≠ grid8 j ∧
    Held (sigma (grid8 j)) ∧
    ∀ p : Fin 15, HeldAt (grid8 j) p ↔
      HeldAt (sigma (grid8 j)) ⟨(p.val + 5) % 15, Nat.mod_lt _ (by norm_num)⟩ := by
  have hok := pointOK_all (j 0) (j 1) (j 2)
  unfold pointOK at hok
  dsimp only at hok
  rw [vec8_eta] at hok
  have hh : isHeld j = true := (held_iff_isHeld j).mp hj
  simp only [hh, Bool.not_true, Bool.false_eq_true, ↓reduceIte, Bool.and_eq_true,
    decide_eq_true_eq, List.all_eq_true, List.mem_finRange, forall_true_left, beq_iff_eq] at hok
  have hshift : ∀ p : Fin 15,
      HeldAt (grid8 j) p ↔
        HeldAt (sigma (grid8 j)) ⟨(p.val + 5) % 15, Nat.mod_lt _ (by norm_num)⟩ := by
    intro p
    rw [← grid8_sigma8, heldAt_iff_Z2, heldAt_iff_Z2]
    have h1 : (heldFlags j).getD p.val false = isHeldTurnZ2 (startedZ2 j p.val) := by
      rw [List.getD_eq_getElem _ _ (by rw [heldFlags_length]; exact p.isLt), heldFlags_get]
    have h2 : (heldFlags (sigma8 j)).getD ((p.val + 5) % 15) false =
        isHeldTurnZ2 (startedZ2 (sigma8 j) ((p.val + 5) % 15)) := by
      have hlt : (p.val + 5) % 15 < 15 := Nat.mod_lt _ (by norm_num)
      rw [List.getD_eq_getElem _ _ (by rw [heldFlags_length]; exact hlt),
        heldFlags_get (sigma8 j) ⟨(p.val + 5) % 15, hlt⟩]
    rw [← h1, ← h2, hok.1.1.2 p]
  refine ⟨?_, ?_, hshift⟩
  · intro heq
    have h0 := congrFun heq 0
    have h1 := congrFun heq 1
    simp only [sigma_zero, sigma_one, grid8] at h0 h1
    have hpi : Real.pi / 4 ≠ 0 := by positivity
    have e0 : ((j 2).val : ℝ) = ((j 0).val : ℝ) := by
      have : Real.pi / 4 * (j 2).val = Real.pi / 4 * (j 0).val := by linarith
      exact mul_left_cancel₀ hpi this
    have e1 : ((j 0).val : ℝ) = ((j 1).val : ℝ) := by
      have : Real.pi / 4 * (j 0).val = Real.pi / 4 * (j 1).val := by linarith
      exact mul_left_cancel₀ hpi this
    have e0' : j 2 = j 0 := Fin.ext (by exact_mod_cast e0)
    have e1' : j 0 = j 1 := Fin.ext (by exact_mod_cast e1)
    rcases hok.1.1.1.2 with hne | hne
    · exact hne e1'
    · exact hne (e1'.symm.trans e0'.symm)
  · obtain ⟨p, hp⟩ := hj
    exact ⟨⟨(p.val + 5) % 15, Nat.mod_lt _ (by norm_num)⟩, (hshift p).mp hp⟩

/-- **No single held pattern holds a third** (0 of 108): at every held pattern on the
    walk's grid, a lone read after one frame never holds `1/3`, after two frames never
    holds `2/3`, and at any place where the pattern is held it holds neither `1/3` nor `2/3`. -/
theorem held_no_lone_third (j : Axis → Fin 8) (hj : Held (grid8 j)) :
    share (grid8 j) 5 ≠ 1 / 3 ∧
    share (grid8 j) 10 ≠ 2 / 3 ∧
    ∀ p : Fin 15, HeldAt (grid8 j) p →
      share (grid8 j) p.val ≠ 1 / 3 ∧ share (grid8 j) p.val ≠ 2 / 3 := by
  have hok := pointOK_all (j 0) (j 1) (j 2)
  unfold pointOK at hok
  dsimp only at hok
  rw [vec8_eta] at hok
  have hh : isHeld j = true := (held_iff_isHeld j).mp hj
  simp only [hh, Bool.not_true, Bool.false_eq_true, ↓reduceIte, Bool.and_eq_true,
    decide_eq_true_eq, List.all_eq_true, List.mem_finRange, forall_true_left, Bool.or_eq_true,
    Bool.not_eq_true'] at hok
  have hPz : PhiZ2 j ≠ 0 := hok.1.1.1.1
  refine ⟨?_, ?_, ?_⟩
  · intro h; exact hok.1.2.1 ((share_eq_third_iff_Z2 j hPz 5).mp h)
  · intro h; exact hok.1.2.2 ((share_eq_two_thirds_iff_Z2 j hPz 10).mp h)
  · intro p hp
    have hfl : (heldFlags j).getD p.val false = true := by
      rw [List.getD_eq_getElem _ _ (by rw [heldFlags_length]; exact p.isLt), heldFlags_get]
      exact (heldAt_iff_Z2 j p).mp hp
    rcases hok.2 p with hf | ⟨h1, h2⟩
    · rw [hfl] at hf; cases hf
    · exact ⟨fun h => h1 ((share_eq_third_iff_Z2 j hPz p.val).mp h),
             fun h => h2 ((share_eq_two_thirds_iff_Z2 j hPz p.val).mp h)⟩

/-- **Every held pattern's group of three holds exact thirds.** -/
theorem held_group_thirds (j : Axis → Fin 8) (hj : Held (grid8 j)) :
    orbitShare (grid8 j) 5 = 1 / 3 ∧
    orbitShare (grid8 j) 10 = 2 / 3 ∧
    share (grid8 j) 5 + share (sigma (grid8 j)) 5 + share (sigma (sigma (grid8 j))) 5 = 1 := by
  have hP := held_Phi_ne_zero j hj
  exact ⟨orbitShare_five _ hP, orbitShare_ten _ hP, colours_make_a_whole _ hP⟩

/-- The free off-diagonal lone-third mode `(0, 0, π/2)` of
    `StraightLine.lone_third_off_diagonal` is `grid8 (vec8 (0, 0, 2))`, and is not held. -/
theorem kHalf_eq_grid8 : kHalf = grid8 (vec8 (0, 0, 2)) := by
  funext a
  fin_cases a
  · simp [kHalf, grid8, vec8]
  · simp [kHalf, grid8, vec8]
  · simp [kHalf, grid8, vec8]; ring

theorem kHalf_not_held : ¬ Held kHalf := by
  rw [kHalf_eq_grid8, held_iff_isHeld]
  decide +kernel

/-- **Held patterns on the walk's grid (floor 3, step 9)**: 108 held patterns (none at a
    word; 36 at 1 place, 60 at 2, 12 at 3), 36 groups of three under `sigma`, every share
    of the exact form `(a + b √2) / c`, 0 of 108 equal to `1/3` at a word, every group of
    three holding exact thirds, and `(0, 0, π/2)` not held. -/
theorem held_patterns_thirds :
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 => Held (grid8 (vec8 t))).card = 108 ∧
    (∀ p : Fin 15, (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      HeldAt (grid8 (vec8 t)) p).card = expectedPlaceCount p) ∧
    (∀ j : Axis → Fin 8, Held (grid8 j) →
      (∀ p : ℕ, ∃ a b c : ℤ, c ≠ 0 ∧ share (grid8 j) p = (a + b * Real.sqrt 2) / c) ∧
      sigma (grid8 j) ≠ grid8 j ∧
      Held (sigma (grid8 j)) ∧
      share (grid8 j) 5 ≠ 1 / 3 ∧
      share (grid8 j) 10 ≠ 2 / 3 ∧
      orbitShare (grid8 j) 5 = 1 / 3 ∧
      orbitShare (grid8 j) 10 = 2 / 3) ∧
    ¬ Held kHalf :=
  ⟨held_count, held_places_count,
   fun j hj =>
     let ho := held_orbits j hj
     let hn := held_no_lone_third j hj
     let hg := held_group_thirds j hj
     ⟨held_share_quadratic j hj, ho.1, ho.2.1, hn.1, hn.2.1, hg.1, hg.2.1⟩,
   kHalf_not_held⟩

end CIRISHolon.HeldPatterns
