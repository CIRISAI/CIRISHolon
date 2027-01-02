/-
# Light's own step on the links, in its wave form (beside `LightStep.lean`, which builds the step on the links themselves)

`conformance/unify/LIGHT_STEP_NOTE.md` finds a strictly local step of the links: each square reads the
angle round itself with a weight from the two squares straight across from it, and each link reads its own
count with a weight from its two neighbours on its line. This file proves what that step does to a wave.

A wave turns by `l a` from link to link along axis `a`. A difference along `a` multiplies it by
`d a = e^{i l a} - 1`, and the difference the other way by `e a`, the conjugate, so `d a * e a = 4 s a`
with `s a = sin^2 (l a / 2)`. A read of a thing with `1 - q` of itself and `q / 2` of each of its two
neighbours along `a` multiplies the wave by `m a = 1 - 2 q s a`. The two reads together turn the links'
wave by the matrix `T = (curl e)ᵀ N (curl d) M`, and `4 sin^2 (w / 2)` is an eigenvalue of `T`.

The first part is over any commutative ring, with `d`, `e` and the weights free: it holds for every wave
at once. The second part is the law over the reals, on the cube `0 ≤ s a ≤ 1`.

What is proved:
* `curl_grad`, `div_curl`: the step passes the local transformation, and keeps the charge at every site.
* `two_ways_alike`: with the squares read as the links are, `T * T = lam • T`, and `trace_T`: the trace
  is `2 * lam`. So both of light's ways turn by the one `lam`, and the third, the local
  transformation, by nothing.
* `not_alike_example`: squares read otherwise, and no number serves both ways.
* `lam_eq_law`: `lam = 4 * law q s`, with `law q s = S1 - 4 q S2 + 12 q^2 S3`.
* `law_axis`: along an axis the law is `s` itself, one link a step at every wave.
* `law_steady_iff`: the law stays in `[0, 1]` at every wave exactly for `1/4 ≤ q ≤ 1/2`.
* `nothing_faster`: no steady weight gives a law above the one at `q = 1/4`.
* `light_bounds`, `light_stands_iff`: at `q = 1/4`, `S1 / 4 ≤ law ≤ 1`, and only the still wave stands.
* `half_stands`: at `q = 1/2` a wave with half a turn a link on two axes stands too.
* `record_on_planes`, `record_off_planes`: the light written in by hand, `S1 - S2 + S3`, is this one
  wherever a wave has no part along some axis, and above it by `s1 s2 s3 / 4` elsewhere.
* `site_law_le`: of the laws `S1 + D12 s1 s2 + D13 s1 s3 + D23 s2 s3 + C s1 s2 s3` with each `D` in
  `[-2, -1]` and the note's `C`, none is above this one at any wave; `site_law_C`: at `D = -1`, `C = 3/4`.
* `alone_steady_iff`: links and squares read alone, `k S1`, are steady exactly for `k ≤ 1/3`.

* `site_three_numbers`: any read a site makes of its links, alike on the two sides of each axis, turns
  light's two ways by one number, the law of `site_law_le` with that `C`; `siteLaw4_eq`.

Not in this file: the step on a box of links, site by site, with its front (`light_step/check.mjs` runs
it); that the walk takes the step.
-/
import Mathlib

namespace CIRISHolon.LightStepWave

open Matrix

section Wave

variable {R : Type*} [CommRing R]

/-- The curl of a wave: `(curl E) 0 = d 1 * E 2 - d 2 * E 1`, and round. -/
def curl (d : Fin 3 → R) : Matrix (Fin 3) (Fin 3) R :=
  !![0, -d 2, d 1; d 2, 0, -d 0; -d 1, d 0, 0]

/-- What the two reads do to the links' wave: the squares' read with weights `n`, the links' with `m`. -/
def T (d e n m : Fin 3 → R) : Matrix (Fin 3) (Fin 3) R :=
  (curl e)ᵀ * diagonal n * curl d * diagonal m

/-- The number both of light's ways turn by. -/
def lam (d e m : Fin 3 → R) : R :=
  d 0 * e 0 * m 1 * m 2 + d 1 * e 1 * m 0 * m 2 + d 2 * e 2 * m 0 * m 1

/-- The local transformation: the angle added at each site has no curl. -/
theorem curl_grad (d : Fin 3 → R) : curl d *ᵥ d = 0 := by
  ext i
  fin_cases i <;> simp [curl, Matrix.mulVec, dotProduct, Fin.sum_univ_three] <;> ring

/-- Charge: what the squares' read changes on the links leaves nothing at a site. -/
theorem div_curl (e : Fin 3 → R) : e ᵥ* (curl e)ᵀ = 0 := by
  ext i
  fin_cases i <;> simp [curl, Matrix.vecMul, dotProduct, Fin.sum_univ_three] <;> ring

/-- So the step adds no charge at a site, whatever the squares hold and however they are read. -/
theorem charge_kept (d e n m : Fin 3 → R) : e ᵥ* T d e n m = 0 := by
  unfold T
  rw [← Matrix.vecMul_vecMul, ← Matrix.vecMul_vecMul, ← Matrix.vecMul_vecMul, div_curl]
  simp

/-- And the local transformation, read as the links are, is turned by nothing. -/
theorem gauge_still (d e n : Fin 3 → R) (m : Fin 3 → R) (g : Fin 3 → R)
    (hg : ∀ a, m a * g a = d a) : T d e n m *ᵥ g = 0 := by
  have h : diagonal m *ᵥ g = d := by
    ext a
    simp [Matrix.mulVec_diagonal, hg a]
  unfold T
  rw [← Matrix.mulVec_mulVec, h, ← Matrix.mulVec_mulVec, curl_grad]
  simp

/-- **Light's two ways go alike.** With the squares read as the links are, the step's matrix times
itself is `lam` times itself: its turns are `lam`, twice, and nothing. -/
theorem two_ways_alike (d e m : Fin 3 → R) : T d e m m * T d e m m = lam d e m • T d e m m := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [T, curl, lam, Matrix.mul_apply, Fin.sum_univ_three, Matrix.diagonal_apply] <;> ring

/-- The trace is twice `lam`: the two ways. -/
theorem trace_T (d e m : Fin 3 → R) : (T d e m m).trace = 2 * lam d e m := by
  simp [T, curl, lam, Matrix.trace, Matrix.mul_apply, Fin.sum_univ_three, Matrix.diagonal_apply]
  ring

end Wave

/-- Squares read otherwise than the links: here the step's matrix times itself is no number times
itself, so light's two ways turn apart. -/
theorem not_alike_example :
    let d : Fin 3 → ℚ := ![1, 1, 0]
    let n : Fin 3 → ℚ := ![1, 2, 1]
    let m : Fin 3 → ℚ := ![1, 1, 1]
    ¬ ∃ c : ℚ, T d d n m * T d d n m = c • T d d n m := by
  intro d n m
  rintro ⟨c, h⟩
  have h00 := congrFun (congrFun h 0) 0
  have h22 := congrFun (congrFun h 2) 2
  simp [T, curl, d, n, m, Matrix.mul_apply, Fin.sum_univ_three, Matrix.diagonal_apply,
    Matrix.smul_apply] at h00 h22
  rcases h22 with h22 | h22 <;> linarith

section Law

/-- The law of the step whose reads take `q / 2` from each neighbour: `sin^2 (w / 2)` at the wave with
`s a = sin^2 (l a / 2)`. -/
def law (q s1 s2 s3 : ℝ) : ℝ :=
  (s1 + s2 + s3) - 4 * q * (s1 * s2 + s1 * s3 + s2 * s3) + 12 * q ^ 2 * (s1 * s2 * s3)

/-- `lam` is four times the law: `d a * e a = 4 s a` and `m a = 1 - 2 q s a`. -/
theorem lam_eq_law (q : ℝ) (s d e : Fin 3 → ℝ) (hde : ∀ a, d a * e a = 4 * s a) :
    lam d e (fun a => 1 - 2 * q * s a) = 4 * law q (s 0) (s 1) (s 2) := by
  have h0 := hde 0
  have h1 := hde 1
  have h2 := hde 2
  simp only [lam, law]
  rw [h0, h1, h2]
  ring

/-- One link a step: along an axis the law is the wave's own `s`, at every wave and weight. -/
theorem law_axis (q s : ℝ) : law q s 0 0 = s ∧ law q 0 s 0 = s ∧ law q 0 0 s = s := by
  simp [law]

/-- A form of one degree in each of three numbers is at most zero on the cube when it is at its corners. -/
theorem cube_le (f : ℝ → ℝ → ℝ → ℝ)
    (hf : ∀ x y z, f x y z =
      (1 - x) * (1 - y) * (1 - z) * f 0 0 0 + x * (1 - y) * (1 - z) * f 1 0 0
      + (1 - x) * y * (1 - z) * f 0 1 0 + (1 - x) * (1 - y) * z * f 0 0 1
      + x * y * (1 - z) * f 1 1 0 + x * (1 - y) * z * f 1 0 1
      + (1 - x) * y * z * f 0 1 1 + x * y * z * f 1 1 1)
    (h : ∀ a b c : Fin 2, f a b c ≤ 0)
    {x y z : ℝ} (hx : 0 ≤ x ∧ x ≤ 1) (hy : 0 ≤ y ∧ y ≤ 1) (hz : 0 ≤ z ∧ z ≤ 1) : f x y z ≤ 0 := by
  have c000 := h 0 0 0
  have c100 := h 1 0 0
  have c010 := h 0 1 0
  have c001 := h 0 0 1
  have c110 := h 1 1 0
  have c101 := h 1 0 1
  have c011 := h 0 1 1
  have c111 := h 1 1 1
  simp only [Fin.isValue, Fin.val_zero, Fin.val_one, Nat.cast_zero, Nat.cast_one] at *
  rw [hf x y z]
  have x0 := hx.1
  have x1 : 0 ≤ 1 - x := by linarith [hx.2]
  have y0 := hy.1
  have y1 : 0 ≤ 1 - y := by linarith [hy.2]
  have z0 := hz.1
  have z1 : 0 ≤ 1 - z := by linarith [hz.2]
  have t1 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x1 y1) z1) c000
  have t2 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x0 y1) z1) c100
  have t3 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x1 y0) z1) c010
  have t4 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x1 y1) z0) c001
  have t5 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x0 y0) z1) c110
  have t6 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x0 y1) z0) c101
  have t7 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x1 y0) z0) c011
  have t8 := mul_nonpos_of_nonneg_of_nonpos (mul_nonneg (mul_nonneg x0 y0) z0) c111
  linarith

variable {s1 s2 s3 : ℝ}

/-- **The weight.** The law stays between nothing and one at every wave exactly when each neighbour is
read with between `1/8` and `1/4`: `q` between `1/4` and `1/2`. -/
theorem law_steady_iff (q : ℝ) :
    (∀ s1 s2 s3 : ℝ, 0 ≤ s1 ∧ s1 ≤ 1 → 0 ≤ s2 ∧ s2 ≤ 1 → 0 ≤ s3 ∧ s3 ≤ 1 →
        0 ≤ law q s1 s2 s3 ∧ law q s1 s2 s3 ≤ 1) ↔ 1 / 4 ≤ q ∧ q ≤ 1 / 2 := by
  constructor
  · intro h
    have h110 := h 1 1 0 ⟨by norm_num, le_refl _⟩ ⟨by norm_num, le_refl _⟩ ⟨le_refl _, by norm_num⟩
    simp only [law] at h110
    exact ⟨by linarith [h110.2], by linarith [h110.1]⟩
  · rintro ⟨hq1, hq2⟩ s1 s2 s3 h1 h2 h3
    constructor
    · have := cube_le (fun x y z => -law q x y z) (by intro x y z; simp only [law]; ring)
        (by
          intro a b c
          fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [law] <;> nlinarith) h1 h2 h3
      simpa using this
    · have := cube_le (fun x y z => law q x y z - 1) (by intro x y z; simp only [law]; ring)
        (by
          intro a b c
          fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [law] <;> nlinarith) h1 h2 h3
      linarith

/-- **Nothing is faster.** Of the steady weights, none gives a law above the one at `q = 1/4`, at any
wave. -/
theorem nothing_faster (q : ℝ) (hq1 : 1 / 4 ≤ q) (_hq2 : q ≤ 1 / 2)
    (h1 : 0 ≤ s1 ∧ s1 ≤ 1) (h2 : 0 ≤ s2 ∧ s2 ≤ 1) (h3 : 0 ≤ s3 ∧ s3 ≤ 1) :
    law q s1 s2 s3 ≤ law (1 / 4) s1 s2 s3 := by
  have := cube_le (fun x y z => law q x y z - law (1 / 4) x y z)
    (by intro x y z; simp only [law]; ring)
    (by
      intro a b c
      fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [law] <;> nlinarith) h1 h2 h3
  linarith

/-- And where the wave has a part along two axes, a heavier weight is strictly slower. -/
theorem heavier_is_slower (q : ℝ) (hq1 : 1 / 4 < q) :
    law q 1 1 0 < law (1 / 4) 1 1 0 := by
  simp only [law]
  nlinarith

/-- **No wave grows, and light is never under a quarter of the axes' sum.** -/
theorem light_bounds (h1 : 0 ≤ s1 ∧ s1 ≤ 1) (h2 : 0 ≤ s2 ∧ s2 ≤ 1) (h3 : 0 ≤ s3 ∧ s3 ≤ 1) :
    (s1 + s2 + s3) / 4 ≤ law (1 / 4) s1 s2 s3 ∧ law (1 / 4) s1 s2 s3 ≤ 1 := by
  constructor
  · have := cube_le (fun x y z => (x + y + z) / 4 - law (1 / 4) x y z)
      (by intro x y z; simp only [law]; ring)
      (by
        intro a b c
        fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [law] <;> norm_num) h1 h2 h3
    linarith
  · exact ((law_steady_iff (1 / 4)).mpr ⟨le_refl _, by norm_num⟩ s1 s2 s3 h1 h2 h3).2

/-- **Only the still wave stands.** Light has one massless place. -/
theorem light_stands_iff (h1 : 0 ≤ s1 ∧ s1 ≤ 1) (h2 : 0 ≤ s2 ∧ s2 ≤ 1) (h3 : 0 ≤ s3 ∧ s3 ≤ 1) :
    law (1 / 4) s1 s2 s3 = 0 ↔ s1 = 0 ∧ s2 = 0 ∧ s3 = 0 := by
  constructor
  · intro h
    have hb := (light_bounds h1 h2 h3).1
    rw [h] at hb
    refine ⟨?_, ?_, ?_⟩ <;> linarith [h1.1, h2.1, h3.1]
  · rintro ⟨rfl, rfl, rfl⟩
    simp [law]

/-- At the heaviest steady weight a wave with half a turn a link on two axes stands too. -/
theorem half_stands (s : ℝ) : law (1 / 2) 1 1 s = 0 ∧ law (1 / 2) 1 s 1 = 0 ∧ law (1 / 2) s 1 1 = 0 := by
  refine ⟨?_, ?_, ?_⟩ <;> simp only [law] <;> ring

/-- The light the price campaigns write in by hand. -/
def recordLight (s1 s2 s3 : ℝ) : ℝ :=
  (s1 + s2 + s3) - (s1 * s2 + s1 * s3 + s2 * s3) + s1 * s2 * s3

/-- Off the planes the record's light is above this step's by `s1 s2 s3 / 4`. -/
theorem record_off_planes (s1 s2 s3 : ℝ) :
    recordLight s1 s2 s3 = law (1 / 4) s1 s2 s3 + s1 * s2 * s3 / 4 := by
  simp only [recordLight, law]
  ring

/-- **It is the record's light on every plane**: wherever the wave has no part along some axis. -/
theorem record_on_planes (s1 s2 s3 : ℝ) (h : s1 = 0 ∨ s2 = 0 ∨ s3 = 0) :
    recordLight s1 s2 s3 = law (1 / 4) s1 s2 s3 := by
  rw [record_off_planes]
  rcases h with h | h | h <;> simp [h]

/-- The law of a site's read of its six links, by its three numbers, one for each plane. -/
def siteLaw (D12 D13 D23 C s1 s2 s3 : ℝ) : ℝ :=
  (s1 + s2 + s3) + D12 * (s1 * s2) + D13 * (s1 * s3) + D23 * (s2 * s3) + C * (s1 * s2 * s3)

/-- The note's `C`, from the three numbers. -/
noncomputable def siteC (D12 D13 D23 : ℝ) : ℝ :=
  (2 * (D12 * D13 + D12 * D23 + D13 * D23) - D12 ^ 2 - D13 ^ 2 - D23 ^ 2) / 4

/-- At `-1` on each plane the three numbers give `3/4`, and the law is this step's. -/
theorem site_law_C : siteC (-1) (-1) (-1) = 3 / 4 ∧
    ∀ s1 s2 s3 : ℝ, siteLaw (-1) (-1) (-1) (siteC (-1) (-1) (-1)) s1 s2 s3 = law (1 / 4) s1 s2 s3 := by
  have hC : siteC (-1) (-1) (-1) = 3 / 4 := by norm_num [siteC]
  refine ⟨hC, fun s1 s2 s3 => ?_⟩
  rw [hC]
  simp only [siteLaw, law]
  ring

/-- On a plane a site's law is steady exactly when that plane's number is between `-2` and `-1`. -/
theorem site_plane_steady_iff (D : ℝ) :
    (∀ s1 s2 : ℝ, 0 ≤ s1 ∧ s1 ≤ 1 → 0 ≤ s2 ∧ s2 ≤ 1 →
        0 ≤ s1 + s2 + D * (s1 * s2) ∧ s1 + s2 + D * (s1 * s2) ≤ 1) ↔ -2 ≤ D ∧ D ≤ -1 := by
  constructor
  · intro h
    have h11 := h 1 1 ⟨by norm_num, le_refl _⟩ ⟨by norm_num, le_refl _⟩
    constructor <;> linarith [h11.1, h11.2]
  · rintro ⟨hD1, hD2⟩ s1 s2 h1 h2
    constructor
    · nlinarith [mul_nonneg h1.1 h2.1, mul_nonneg (sub_nonneg.mpr h1.2) h2.1,
        mul_nonneg h1.1 (sub_nonneg.mpr h2.2), mul_nonneg (sub_nonneg.mpr h1.2) (sub_nonneg.mpr h2.2)]
    · nlinarith [mul_nonneg h1.1 h2.1, mul_nonneg (sub_nonneg.mpr h1.2) h2.1,
        mul_nonneg h1.1 (sub_nonneg.mpr h2.2), mul_nonneg (sub_nonneg.mpr h1.2) (sub_nonneg.mpr h2.2)]

/-- **Of a site's steady laws none is above this step's**, at any wave. -/
theorem site_law_le (D12 D13 D23 : ℝ) (h12 : -2 ≤ D12 ∧ D12 ≤ -1) (h13 : -2 ≤ D13 ∧ D13 ≤ -1)
    (h23 : -2 ≤ D23 ∧ D23 ≤ -1)
    (h1 : 0 ≤ s1 ∧ s1 ≤ 1) (h2 : 0 ≤ s2 ∧ s2 ≤ 1) (h3 : 0 ≤ s3 ∧ s3 ≤ 1) :
    siteLaw D12 D13 D23 (siteC D12 D13 D23) s1 s2 s3 ≤ law (1 / 4) s1 s2 s3 := by
  have := cube_le (fun x y z => siteLaw D12 D13 D23 (siteC D12 D13 D23) x y z - law (1 / 4) x y z)
    (by intro x y z; simp only [siteLaw, law]; ring)
    (by
      intro a b c
      fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [siteLaw, law, siteC] <;>
        nlinarith [mul_nonneg (sub_nonneg.mpr h12.2) (sub_nonneg.mpr h13.2),
          mul_nonneg (sub_nonneg.mpr h12.2) (sub_nonneg.mpr h23.2),
          mul_nonneg (sub_nonneg.mpr h13.2) (sub_nonneg.mpr h23.2),
          sq_nonneg (D12 + 1), sq_nonneg (D13 + 1), sq_nonneg (D23 + 1)]) h1 h2 h3
  linarith

/-- **Read alone, links and squares are too slow.** With no neighbour read the law is `k S1`, steady
exactly for `k ≤ 1/3`. -/
theorem alone_steady_iff (k : ℝ) (hk : 0 ≤ k) :
    (∀ s1 s2 s3 : ℝ, 0 ≤ s1 ∧ s1 ≤ 1 → 0 ≤ s2 ∧ s2 ≤ 1 → 0 ≤ s3 ∧ s3 ≤ 1 → k * (s1 + s2 + s3) ≤ 1)
      ↔ k ≤ 1 / 3 := by
  constructor
  · intro h
    have := h 1 1 1 ⟨by norm_num, le_refl _⟩ ⟨by norm_num, le_refl _⟩ ⟨by norm_num, le_refl _⟩
    linarith
  · intro hk3 s1 s2 s3 h1 h2 h3
    nlinarith [h1.2, h2.2, h3.2, h1.1, h2.1, h3.1]

end Law

section Site

variable {R : Type*} [CommRing R]

/-- A site's read of its links, in a wave: one of itself, and of the links on axes `i` and `j` the
weight `c i j` times the two waves' halves `g i * g j`. Here `g a` stands for `sin (l a / 2)`, with the
links' places taken at their middles, so that the curl is `curl g` and `4` is taken out of the turn. -/
def siteRead (g : Fin 3 → R) (c : Matrix (Fin 3) (Fin 3) R) : Matrix (Fin 3) (Fin 3) R :=
  fun i j => (if i = j then 1 else 0) + g i * g j * c i j

/-- The step with that read, of links and of squares alike. -/
def siteStep (g : Fin 3 → R) (c : Matrix (Fin 3) (Fin 3) R) : Matrix (Fin 3) (Fin 3) R :=
  (curl g)ᵀ * siteRead g c * curl g * siteRead g c

/-- The plane's number: the read's two own weights less its two crossed ones. -/
def planeD (c : Matrix (Fin 3) (Fin 3) R) (i j : Fin 3) : R := c i i + c j j - c i j - c j i

/-- Four times the law of a site's read, from its three numbers. -/
def siteLaw4 (g : Fin 3 → R) (x y z : R) : R :=
  4 * (g 0 ^ 2 + g 1 ^ 2 + g 2 ^ 2 + x * (g 0 ^ 2 * g 1 ^ 2) + y * (g 0 ^ 2 * g 2 ^ 2)
      + z * (g 1 ^ 2 * g 2 ^ 2))
    + (2 * (x * y + x * z + y * z) - x ^ 2 - y ^ 2 - z ^ 2) * (g 0 ^ 2 * g 1 ^ 2 * g 2 ^ 2)

/-- **Three numbers fix the law of any read a site makes of its links.** Whatever the weights, alike on
the two sides of each axis, light's two ways turn by one number, and it is the law with the note's `C`
in the three numbers of the planes. -/
theorem site_three_numbers (g : Fin 3 → R) (c : Matrix (Fin 3) (Fin 3) R) (hc : ∀ i j, c i j = c j i) :
    (4 : R) • (siteStep g c * siteStep g c)
      = siteLaw4 g (planeD c 0 1) (planeD c 0 2) (planeD c 1 2) • siteStep g c := by
  have h01 := hc 1 0
  have h02 := hc 2 0
  have h12 := hc 2 1
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [siteStep, siteRead, curl, siteLaw4, planeD, Matrix.mul_apply, Fin.sum_univ_three, h01, h02, h12] <;>
    ring

/-- The step of this file is such a read: `-2 q` of each link's own weight, nothing crossed. -/
theorem site_read_of_step (q : R) (g : Fin 3 → R) :
    siteRead g (diagonal fun _ => -2 * q) = diagonal fun a => 1 - 2 * q * g a ^ 2 := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [siteRead] <;> ring

end Site

/-- Over the reals, `siteLaw4` is four times `siteLaw` at the note's `C`. -/
theorem siteLaw4_eq (g : Fin 3 → ℝ) (x y z : ℝ) :
    siteLaw4 g x y z = 4 * siteLaw x y z (siteC x y z) (g 0 ^ 2) (g 1 ^ 2) (g 2 ^ 2) := by
  simp only [siteLaw4, siteLaw, siteC]
  ring

/-
PLANTED FALSE FORMS. Each is refused by Lean when opened (checked 2027-01-02).

-- P1: squares read otherwise than the links, and the two ways still alike.
theorem planted_any_squares {R : Type*} [CommRing R] (d e n m : Fin 3 → R) :
    T d e n m * T d e n m = lam d e m • T d e n m := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [T, curl, lam, Matrix.mul_apply, Fin.sum_univ_three, Matrix.diagonal_apply] <;> ring

-- P2: light never under a third of the axes' sum.
theorem planted_third (s1 s2 s3 : ℝ) (h1 : 0 ≤ s1 ∧ s1 ≤ 1) (h2 : 0 ≤ s2 ∧ s2 ≤ 1) (h3 : 0 ≤ s3 ∧ s3 ≤ 1) :
    (s1 + s2 + s3) / 3 ≤ law (1 / 4) s1 s2 s3 := by
  have := cube_le (fun x y z => (x + y + z) / 3 - law (1 / 4) x y z)
    (by intro x y z; simp only [law]; ring)
    (by
      intro a b c
      fin_cases a <;> fin_cases b <;> fin_cases c <;> simp [law] <;> norm_num) h1 h2 h3
  linarith

-- P3: the record's light at every wave.
theorem planted_record (s1 s2 s3 : ℝ) : recordLight s1 s2 s3 = law (1 / 4) s1 s2 s3 := by
  simp only [recordLight, law]
  ring
-/

end CIRISHolon.LightStepWave
