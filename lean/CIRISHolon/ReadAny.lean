/-
CIRISHolon.ReadAny: the read in any dimension, over a span, and about a centre.

`CIRISHolon.Read` states the read on three-vectors. The read is the same map in
every real inner product space, of any dimension, and over the span of any
orthonormal family:

    read n e x       = e x + (1 - e) <n, x> n              one axis
    readSpan s e x   = e x + (1 - e) P_S x,   P_S x = sum_k <s_k, x> s_k
    readAbout c s e x = c + readSpan s e (x - c)            about a centre
    removeAbout c s x = x - P_S (x - c)                     the span taken out

As a matrix on `Fin d → ℝ` it is `R_n(e) = e I + (1 - e) n nᵀ` (`readMat`). The
three-vector read of `Read.lean` is the case `d = 3` (`read_three`,
`readMat_three`), and every name there keeps working.

PROVED, for every orthonormal family `s` (any number of directions, any space):

  * `read_eq_readSpan`    The one-axis read is the read over a span of one.
  * `proj_proj`, `proj_symm`, `proj_span`
                          The span's projection is idempotent, self-adjoint and
                          fixes the span.
  * `readSpan_one`        Keep `1` does nothing.
  * `readSpan_read`       Two reads over one span are one read, the keeps
                          multiplied: reads compose, and never undo.
  * `readSpan_symm`, `readSpan_order_adj`
                          The read is its own adjoint; the adjoint of
                          travel-then-read is the adjoint travel after the same
                          read, for every travel.
  * `readSpan_fixes_iff`  For `e ≠ 1` the read fixes exactly the span.
  * `readSpan_along`, `readAbout_along`
                          Along its span the read changes nothing, about a centre
                          as well.
  * `readSpan_contracts`  For `0 ≤ e ≤ 1` it never lengthens a vector.
  * `readSpan_moved`      Carried through a linear isometry, the read over `s` is
                          the read over the carried span: moving a read is
                          turning its axes.
  * `readAbout_centre`, `readAbout_sub`, `readAbout_read`, `readAbout_contracts`,
    `readAbout_zero`      About a centre: the centre is fixed, the map is affine
                          with the read as its linear part, keeps multiply, it
                          never moves a point further from the centre, and keep
                          `0` projects onto the span through the centre.
  * `removeAbout_proj`, `removeAbout_idem`, `removeAbout_sub`, `complement_symm`
                          Taking the span out about a centre leaves nothing
                          along the span, is idempotent, is affine with linear
                          part `I - P_S`, which is self-adjoint.
  * `swapIn_proj`, `swapIn_across`, `removeAbout_eq_swapIn`
                          A span swapped in from a donor: along the span it is the
                          donor, across it the original; taking a span out about a
                          centre is swapping the centre in.
  * `mirror_mirror`, `mirror_inner`
                          The mirror `x - 2 P_S x` is its own inverse and keeps
                          every inner product.
  * `readMat_mulVec`, `readMat_three`, `read_three`
                          The matrix `e I + (1 - e) n nᵀ` acts as the read, and
                          at `d = 3` it is `Read.read`.
  * `dot_unit_axis`, `readMat_unnormalised`, `read_unnormalised_three`,
    `norm_unit_axis`, `read_unnormalised`
                          The read about an unnormalised axis `a ≠ 0`, as the
                          kernel computes it (`engine/kernel/SPEC_GOLDWORM.md`):
                          `a / |a|` is a unit axis, and the read about it is
                          `e v + (1 - e) ((a · v) / (a · a)) a`.
-/
import Mathlib.Analysis.InnerProductSpace.PiL2
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.DotProduct
import CIRISHolon.Read

namespace CIRISHolon.ReadAny

open scoped RealInnerProductSpace

variable {E F : Type*} [NormedAddCommGroup E] [InnerProductSpace ℝ E]
  [NormedAddCommGroup F] [InnerProductSpace ℝ F]

/-! ## The projection onto a span -/

/-- The projection onto the span of a finite family: `P_S x = Σ_k ⟪s_k, x⟫ s_k`. -/
noncomputable def proj {m : ℕ} (s : Fin m → E) (x : E) : E := ∑ k, ⟪s k, x⟫ • s k

theorem proj_add {m : ℕ} (s : Fin m → E) (x y : E) : proj s (x + y) = proj s x + proj s y := by
  simp only [proj, inner_add_right, add_smul, Finset.sum_add_distrib]

theorem proj_sub {m : ℕ} (s : Fin m → E) (x y : E) : proj s (x - y) = proj s x - proj s y := by
  simp only [proj, inner_sub_right, sub_smul, Finset.sum_sub_distrib]

theorem proj_smul {m : ℕ} (s : Fin m → E) (a : ℝ) (x : E) : proj s (a • x) = a • proj s x := by
  simp only [proj, real_inner_smul_right, mul_smul, Finset.smul_sum]

theorem proj_zero {m : ℕ} (s : Fin m → E) : proj s 0 = 0 := by
  simp [proj]

/-- **The projection is self-adjoint.** -/
theorem proj_symm {m : ℕ} (s : Fin m → E) (x y : E) : ⟪proj s x, y⟫ = ⟪x, proj s y⟫ := by
  simp only [proj, sum_inner, inner_sum, real_inner_smul_left, real_inner_smul_right]
  refine Finset.sum_congr rfl (fun k _ => ?_)
  rw [real_inner_comm (s k) x]
  ring

/-- **The projection is idempotent** on an orthonormal family. -/
theorem proj_proj {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (x : E) :
    proj s (proj s x) = proj s x := by
  simp only [proj]
  refine Finset.sum_congr rfl (fun k _ => ?_)
  rw [hs.inner_right_fintype (fun j => ⟪s j, x⟫) k]

/-- **The projection fixes the span.** -/
theorem proj_span {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (j : Fin m) :
    proj s (s j) = s j := by
  classical
  simp [proj, orthonormal_iff_ite.mp hs, ite_smul, Finset.sum_ite_eq']

/-! ## The read over a span, and over one axis -/

/-- **The read over the span of `s`**, keeping the share `e` of what lies across. -/
noncomputable def readSpan {m : ℕ} (s : Fin m → E) (e : ℝ) (x : E) : E :=
  e • x + (1 - e) • proj s x

/-- **The read about one axis `n`.** -/
noncomputable def read (n : E) (e : ℝ) (x : E) : E := e • x + ((1 - e) * ⟪n, x⟫) • n

/-- The one-axis read is the read over a span of one. -/
theorem read_eq_readSpan (n : E) (e : ℝ) (x : E) :
    read n e x = readSpan (fun _ : Fin 1 => n) e x := by
  simp [read, readSpan, proj, mul_smul]

theorem readSpan_add {m : ℕ} (s : Fin m → E) (e : ℝ) (x y : E) :
    readSpan s e (x + y) = readSpan s e x + readSpan s e y := by
  simp only [readSpan, proj_add, smul_add]
  abel

theorem readSpan_sub {m : ℕ} (s : Fin m → E) (e : ℝ) (x y : E) :
    readSpan s e (x - y) = readSpan s e x - readSpan s e y := by
  simp only [readSpan, proj_sub, smul_sub]
  abel

/-- The read with keep `1` does nothing. -/
theorem readSpan_one {m : ℕ} (s : Fin m → E) (x : E) : readSpan s 1 x = x := by
  simp [readSpan]

/-- **Reads compose.** Two reads over one span are one read, the keeps multiplied. -/
theorem readSpan_read {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (e e' : ℝ) (x : E) :
    readSpan s e (readSpan s e' x) = readSpan s (e * e') x := by
  have h : e * (1 - e') + (1 - e) * e' + (1 - e) * (1 - e') = 1 - e * e' := by ring
  simp only [readSpan, proj_add, proj_smul, proj_proj hs]
  rw [← h]
  simp only [smul_add, smul_smul, add_smul]
  abel

/-- **The read is its own adjoint.** -/
theorem readSpan_symm {m : ℕ} (s : Fin m → E) (e : ℝ) (x y : E) :
    ⟪readSpan s e x, y⟫ = ⟪x, readSpan s e y⟫ := by
  simp only [readSpan, inner_add_left, inner_add_right, real_inner_smul_left,
    real_inner_smul_right, proj_symm]

/-- **The other order, for every travel.** For a travel `T` with adjoint `T'`, the
    adjoint of travel-then-read is the adjoint travel after the same read. -/
theorem readSpan_order_adj {m : ℕ} (s : Fin m → E) (e : ℝ) (T T' : E → E)
    (hT : ∀ v w, ⟪T v, w⟫ = ⟪v, T' w⟫) (v w : E) :
    ⟪readSpan s e (T v), w⟫ = ⟪v, T' (readSpan s e w)⟫ := by
  rw [readSpan_symm, hT]

/-- **What the read leaves alone.** For `e ≠ 1`, exactly the span. -/
theorem readSpan_fixes_iff {m : ℕ} (s : Fin m → E) (e : ℝ) (he : e ≠ 1) (x : E) :
    readSpan s e x = x ↔ proj s x = x := by
  have key : readSpan s e x - x = (1 - e) • (proj s x - x) := by
    simp only [readSpan, smul_sub, sub_smul, one_smul]
    abel
  have h1 : (1 : ℝ) - e ≠ 0 := sub_ne_zero.mpr (Ne.symm he)
  constructor
  · intro h
    have h2 : (1 - e) • (proj s x - x) = 0 := by rw [← key, h, sub_self]
    exact sub_eq_zero.mp ((smul_eq_zero.mp h2).resolve_left h1)
  · intro h
    have h2 : readSpan s e x - x = 0 := by rw [key, h, sub_self, smul_zero]
    exact sub_eq_zero.mp h2

/-- The read leaves each direction of its span alone. -/
theorem readSpan_span {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (e : ℝ) (j : Fin m) :
    readSpan s e (s j) = s j := by
  rw [readSpan, proj_span hs]
  rw [← add_smul]
  simp

/-- **Along its span the read changes nothing**: `P_S (R(e) x) = P_S x`. -/
theorem readSpan_along {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (e : ℝ) (x : E) :
    proj s (readSpan s e x) = proj s x := by
  simp only [readSpan, proj_add, proj_smul, proj_proj hs]
  rw [← add_smul]
  simp

/-- **A read never lengthens a vector**, for `0 ≤ e ≤ 1`. -/
theorem readSpan_contracts {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (e : ℝ)
    (h0 : 0 ≤ e) (h1 : e ≤ 1) (x : E) :
    ⟪readSpan s e x, readSpan s e x⟫ ≤ ⟪x, x⟫ := by
  have hA : ⟪proj s x, proj s x⟫ = ⟪proj s x, x⟫ := by
    rw [proj_symm, proj_proj hs, real_inner_comm]
  have expand : ⟪readSpan s e x, readSpan s e x⟫
      = e ^ 2 * ⟪x, x⟫ + (2 * e * (1 - e)) * ⟪proj s x, x⟫
        + (1 - e) ^ 2 * ⟪proj s x, proj s x⟫ := by
    simp only [readSpan, inner_add_left, inner_add_right, real_inner_smul_left,
      real_inner_smul_right]
    rw [real_inner_comm (proj s x) x]
    ring
  have hX : 0 ≤ ⟪x - proj s x, x - proj s x⟫ := real_inner_self_nonneg
  have hX' : ⟪x - proj s x, x - proj s x⟫ = ⟪x, x⟫ - ⟪proj s x, x⟫ := by
    simp only [inner_sub_left, inner_sub_right]
    rw [hA, real_inner_comm (proj s x) x]
    ring
  have hXA : 0 ≤ ⟪x, x⟫ - ⟪proj s x, x⟫ := by linarith
  have he : 0 ≤ 1 - e ^ 2 := by nlinarith
  rw [expand, hA]
  nlinarith [mul_nonneg he hXA]

/-- **Moving a read is turning its axes.** Carried through a linear isometry, the
    read over `s` is the read over the carried family. -/
theorem readSpan_moved {m : ℕ} (W : E →ₗᵢ[ℝ] F) (s : Fin m → E) (e : ℝ) (x : E) :
    W (readSpan s e x) = readSpan (fun k => W (s k)) e (W x) := by
  simp only [readSpan, proj, map_add, map_smul, map_sum, LinearIsometry.inner_map_map]

/-! ## About a centre -/

/-- **The read about a centre `c`**: the read applied to `x - c`. -/
noncomputable def readAbout {m : ℕ} (c : E) (s : Fin m → E) (e : ℝ) (x : E) : E :=
  c + readSpan s e (x - c)

/-- The centre is left alone. -/
theorem readAbout_centre {m : ℕ} (c : E) (s : Fin m → E) (e : ℝ) : readAbout c s e c = c := by
  simp [readAbout, readSpan, proj_zero]

/-- **The read about a centre is affine, with the read as its linear part.** -/
theorem readAbout_sub {m : ℕ} (c : E) (s : Fin m → E) (e : ℝ) (x y : E) :
    readAbout c s e x - readAbout c s e y = readSpan s e (x - y) := by
  have h : (x - c) - (y - c) = x - y := by abel
  simp only [readAbout]
  rw [← h, readSpan_sub s e (x - c) (y - c)]
  abel

/-- Two reads about one centre over one span are one read, the keeps multiplied. -/
theorem readAbout_read {m : ℕ} (c : E) {s : Fin m → E} (hs : Orthonormal ℝ s) (e e' : ℝ)
    (x : E) : readAbout c s e (readAbout c s e' x) = readAbout c s (e * e') x := by
  simp only [readAbout, add_sub_cancel_left]
  rw [readSpan_read hs]

/-- About a centre, along the span the read changes nothing. -/
theorem readAbout_along {m : ℕ} (c : E) {s : Fin m → E} (hs : Orthonormal ℝ s) (e : ℝ)
    (x : E) : proj s (readAbout c s e x - c) = proj s (x - c) := by
  simp only [readAbout, add_sub_cancel_left]
  exact readSpan_along hs e (x - c)

/-- **A read about a centre never moves a point further from it**, for `0 ≤ e ≤ 1`. -/
theorem readAbout_contracts {m : ℕ} (c : E) {s : Fin m → E} (hs : Orthonormal ℝ s) (e : ℝ)
    (h0 : 0 ≤ e) (h1 : e ≤ 1) (x : E) :
    ⟪readAbout c s e x - c, readAbout c s e x - c⟫ ≤ ⟪x - c, x - c⟫ := by
  simp only [readAbout, add_sub_cancel_left]
  exact readSpan_contracts hs e h0 h1 (x - c)

/-- Keep `0` about a centre projects onto the span through the centre. -/
theorem readAbout_zero {m : ℕ} (c : E) (s : Fin m → E) (x : E) :
    readAbout c s 0 x = c + proj s (x - c) := by
  simp [readAbout, readSpan]

/-! ## Taking a span out about a centre, and the mirror -/

/-- **The span taken out about a centre.** -/
noncomputable def removeAbout {m : ℕ} (c : E) (s : Fin m → E) (x : E) : E :=
  x - proj s (x - c)

/-- Taken out about a centre, nothing is left along the span. -/
theorem removeAbout_proj {m : ℕ} (c : E) {s : Fin m → E} (hs : Orthonormal ℝ s) (x : E) :
    proj s (removeAbout c s x - c) = 0 := by
  have h : removeAbout c s x - c = (x - c) - proj s (x - c) := by
    simp only [removeAbout]
    abel
  rw [h, proj_sub, proj_proj hs, sub_self]

/-- Taking a span out twice is taking it out once. -/
theorem removeAbout_idem {m : ℕ} (c : E) {s : Fin m → E} (hs : Orthonormal ℝ s) (x : E) :
    removeAbout c s (removeAbout c s x) = removeAbout c s x := by
  show removeAbout c s x - proj s (removeAbout c s x - c) = removeAbout c s x
  rw [removeAbout_proj c hs, sub_zero]

/-- **Taking a span out is affine, with linear part `I - P_S`.** -/
theorem removeAbout_sub {m : ℕ} (c : E) (s : Fin m → E) (x y : E) :
    removeAbout c s x - removeAbout c s y = (x - y) - proj s (x - y) := by
  have h : (x - c) - (y - c) = x - y := by abel
  have h2 : removeAbout c s x - removeAbout c s y
      = (x - y) - (proj s (x - c) - proj s (y - c)) := by
    simp only [removeAbout]
    abel
  rw [h2, ← proj_sub, h]

/-- The linear part `I - P_S` is self-adjoint. -/
theorem complement_symm {m : ℕ} (s : Fin m → E) (x y : E) :
    ⟪x - proj s x, y⟫ = ⟪x, y - proj s y⟫ := by
  rw [inner_sub_left, inner_sub_right, proj_symm]

/-- The mirror in the span's complement: `x - 2 P_S x`. -/
noncomputable def mirror {m : ℕ} (s : Fin m → E) (x : E) : E := x - (2 : ℝ) • proj s x

/-- **The mirror is its own inverse.** -/
theorem mirror_mirror {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (x : E) :
    mirror s (mirror s x) = x := by
  simp only [mirror, proj_sub, proj_smul, proj_proj hs, smul_sub, smul_smul]
  have h : (2 : ℝ) * 2 = 2 + 2 := by norm_num
  rw [h, add_smul]
  abel

/-- **The mirror keeps every inner product.** -/
theorem mirror_inner {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (x y : E) :
    ⟪mirror s x, mirror s y⟫ = ⟪x, y⟫ := by
  have hP : ⟪proj s x, proj s y⟫ = ⟪proj s x, y⟫ := by
    rw [proj_symm, proj_proj hs, ← proj_symm]
  simp only [mirror, inner_sub_left, inner_sub_right, real_inner_smul_left,
    real_inner_smul_right]
  rw [hP, ← proj_symm s x y]
  ring

/-- **A span swapped in**: what lies across the span is kept from `v`, what lies
    along it is taken from `w`: `v - P_S v + P_S w`. -/
noncomputable def swapIn {m : ℕ} (s : Fin m → E) (v w : E) : E := v - proj s v + proj s w

/-- Along the span, the swap is `w`. -/
theorem swapIn_proj {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (v w : E) :
    proj s (swapIn s v w) = proj s w := by
  simp only [swapIn, proj_add, proj_sub, proj_proj hs, sub_self, zero_add]

/-- Across the span, the swap is `v`. -/
theorem swapIn_across {m : ℕ} {s : Fin m → E} (hs : Orthonormal ℝ s) (v w : E) :
    swapIn s v w - proj s (swapIn s v w) = v - proj s v := by
  rw [swapIn_proj hs]
  simp only [swapIn]
  abel

/-- Taking a span out about a centre is the swap with the centre: across the span
    the point is kept, along it the centre is put in. -/
theorem removeAbout_eq_swapIn {m : ℕ} (c : E) (s : Fin m → E) (x : E) :
    removeAbout c s x = swapIn s x c := by
  simp only [removeAbout, swapIn, proj_sub]
  abel

/-! ## The matrix, and the three-vector read as the case `d = 3` -/

/-- **The read as a matrix**: `R_n(e) = e I + (1 - e) n nᵀ`. -/
def readMat {d : ℕ} (n : Fin d → ℝ) (e : ℝ) : Matrix (Fin d) (Fin d) ℝ :=
  e • (1 : Matrix (Fin d) (Fin d) ℝ) + (1 - e) • Matrix.vecMulVec n n

/-- The matrix acts as the read. -/
theorem readMat_mulVec {d : ℕ} (n : Fin d → ℝ) (e : ℝ) (v : Fin d → ℝ) :
    (readMat n e).mulVec v = fun i => e * v i + (1 - e) * Matrix.dotProduct n v * n i := by
  funext i
  have h1 : ∑ j, e * (if i = j then (1 : ℝ) else 0) * v j = e * v i := by
    simp
  have h2 : ∑ j, (1 - e) * (n i * n j) * v j = (1 - e) * Matrix.dotProduct n v * n i := by
    simp only [Matrix.dotProduct, Finset.mul_sum, Finset.sum_mul]
    refine Finset.sum_congr rfl (fun j _ => ?_)
    ring
  rw [← h1, ← h2, ← Finset.sum_add_distrib]
  simp only [readMat, Matrix.mulVec, Matrix.dotProduct, Matrix.add_apply, Matrix.smul_apply,
    Matrix.one_apply, Matrix.vecMulVec_apply, smul_eq_mul]
  refine Finset.sum_congr rfl (fun j _ => ?_)
  ring

/-- `Read.dot` is the dot product at `d = 3`. -/
theorem dot_three (v w : Fin 3 → ℝ) : Read.dot v w = Matrix.dotProduct v w := by
  simp [Read.dot, Matrix.dotProduct, Fin.sum_univ_three]

/-- **The three-vector read is the matrix `e I + (1 - e) n nᵀ` at `d = 3`.** -/
theorem readMat_three (n : Fin 3 → ℝ) (e : ℝ) (v : Fin 3 → ℝ) :
    Read.read n e v = (readMat n e).mulVec v := by
  rw [readMat_mulVec, ← dot_three]
  rfl

/-- **The three-vector read is the inner-product read on `EuclideanSpace ℝ (Fin 3)`.** -/
theorem read_three (n v : Fin 3 → ℝ) (e : ℝ) :
    Read.read n e v = (WithLp.equiv 2 (Fin 3 → ℝ))
      (read ((WithLp.equiv 2 (Fin 3 → ℝ)).symm n) e ((WithLp.equiv 2 (Fin 3 → ℝ)).symm v)) := by
  funext i
  simp [Read.read, Read.dot, read, PiLp.inner_apply, Fin.sum_univ_three]

/-! ## The read about an unnormalised axis

The kernel computes the read from an axis `a` that is not normalised
(`engine/kernel/SPEC_GOLDWORM.md`, the owed lemma beside the theorems of this file): for
`a ≠ 0` the axis is `a / |a|`, a unit axis by construction, and the read about it is
`e v + (1 - e) ((a · v) / (a · a)) a`. -/

/-- `a · a > 0` for every `a ≠ 0`. -/
theorem dot_self_pos {d : ℕ} (a : Fin d → ℝ) (ha : a ≠ 0) : 0 < Matrix.dotProduct a a := by
  have h0 : 0 ≤ Matrix.dotProduct a a :=
    Finset.sum_nonneg (fun i _ => mul_self_nonneg (a i))
  rcases h0.lt_or_eq with h | h
  · exact h
  · exact absurd (Matrix.dotProduct_self_eq_zero.mp h.symm) ha

/-- **`a / |a|` is a unit axis**, the hypothesis `hn : dot n n = 1` of the read's laws. -/
theorem dot_unit_axis {d : ℕ} (a : Fin d → ℝ) (ha : a ≠ 0) :
    Matrix.dotProduct ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a)
      ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) = 1 := by
  have hpos := dot_self_pos a ha
  rw [Matrix.smul_dotProduct, Matrix.dotProduct_smul, smul_eq_mul, smul_eq_mul, ← mul_assoc,
    ← mul_inv, Real.mul_self_sqrt hpos.le, inv_mul_cancel₀ hpos.ne']

/-- **The read about an unnormalised axis, as the kernel computes it.** For `a ≠ 0`,
`R_{a/|a|}(e) v = e v + (1 - e) ((a · v) / (a · a)) a`. -/
theorem readMat_unnormalised {d : ℕ} (a : Fin d → ℝ) (ha : a ≠ 0) (e : ℝ) (v : Fin d → ℝ) :
    (readMat ((Real.sqrt (Matrix.dotProduct a a))⁻¹ • a) e).mulVec v
      = fun i => e * v i + (1 - e) * (Matrix.dotProduct a v / Matrix.dotProduct a a) * a i := by
  have hpos := dot_self_pos a ha
  have hinv : (Real.sqrt (Matrix.dotProduct a a))⁻¹ * (Real.sqrt (Matrix.dotProduct a a))⁻¹
      = (Matrix.dotProduct a a)⁻¹ := by
    rw [← mul_inv, Real.mul_self_sqrt hpos.le]
  rw [readMat_mulVec]
  funext i
  rw [Matrix.smul_dotProduct, smul_eq_mul, Pi.smul_apply, smul_eq_mul, div_eq_mul_inv, ← hinv]
  ring

/-- At width 3: the three-vector read `Read.read` about `a / |a|` in the kernel's form. -/
theorem read_unnormalised_three (a : Fin 3 → ℝ) (ha : a ≠ 0) (e : ℝ) (v : Fin 3 → ℝ) :
    Read.read ((Real.sqrt (Read.dot a a))⁻¹ • a) e v
      = fun i => e * v i + (1 - e) * (Read.dot a v / Read.dot a a) * a i := by
  rw [readMat_three, dot_three, dot_three, readMat_unnormalised a ha]

/-- In any real inner product space: `‖a‖⁻¹ • a` is a unit axis for `a ≠ 0`. -/
theorem norm_unit_axis (a : E) (ha : a ≠ 0) : ‖‖a‖⁻¹ • a‖ = 1 := by
  rw [norm_smul, norm_inv, norm_norm, inv_mul_cancel₀ (norm_ne_zero_iff.mpr ha)]

/-- **The read about an unnormalised axis, in any real inner product space.**
`read (a / ‖a‖) e x = e x + (1 - e) (⟪a, x⟫ / ⟪a, a⟫) a`. For `a ≠ 0` the axis is a unit
axis (`norm_unit_axis`); the identity itself holds for every `a`, both sides being `e x` at
`a = 0`. -/
theorem read_unnormalised (a : E) (e : ℝ) (x : E) :
    read (‖a‖⁻¹ • a) e x = e • x + ((1 - e) * (⟪a, x⟫ / ⟪a, a⟫)) • a := by
  have hs : (1 - e) * (‖a‖⁻¹ * ⟪a, x⟫) * ‖a‖⁻¹ = (1 - e) * (⟪a, x⟫ / ‖a‖ ^ 2) := by
    rw [div_eq_mul_inv, sq, mul_inv]
    ring
  unfold read
  rw [real_inner_smul_left, smul_smul, real_inner_self_eq_norm_sq, hs]

end CIRISHolon.ReadAny
