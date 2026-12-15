import Mathlib
import CIRISHolon.EndToEndShort
import CIRISHolon.CubeWalk
import CIRISHolon.ReadStack
import CIRISHolon.OneClass
import CIRISHolon.KeptLeak
import CIRISHolon.KeptMixing
import CIRISHolon.ReaderWalks
import CIRISHolon.NextOrderMixing

namespace CIRISHolon.RelationalEndToEnd

open CIRISHolon
open CIRISHolon.StraightLine
open CIRISHolon.ReadWidth
open Matrix

noncomputable section

/-!
# 1. Interior encounter geometry
-/

def pairA : List ℕ := [1, 4]

def pairB : List ℕ := [2, 3]

def schedule (p : List ℕ) : List ℕ :=
  (List.range 3).flatMap fun r =>
    p.map fun i => 5 * r + i

theorem six_pulse_geometry :
    schedule pairA = [1, 4, 6, 9, 11, 14] ∧
    schedule pairB = [2, 3, 7, 8, 12, 13] ∧
    (schedule pairA).length = 6 ∧
    (schedule pairB).length = 6 := by
  decide

theorem pair_reflection :
    pairA.map (fun i => 5 - i) = pairA.reverse ∧
    pairB.map (fun i => 5 - i) = pairB.reverse := by
  decide

set_option maxRecDepth 100000 in
theorem interior_strata :
    ∀ r : Fin 3,
      pairA.map
        (fun i => CubeWalk.oddCount
          (CubeWalk.pos (5 * r.val + i))) = [1, 1] ∧
      pairB.map
        (fun i => CubeWalk.oddCount
          (CubeWalk.pos (5 * r.val + i))) = [2, 2] := by
  decide

set_option maxRecDepth 100000 in
theorem interior_exhaustive :
    ∀ r : Fin 3,
      ((List.range 6).filter fun i =>
        CubeWalk.oddCount
          (CubeWalk.pos (5 * r.val + i)) = 1) = pairA ∧
      ((List.range 6).filter fun i =>
        CubeWalk.oddCount
          (CubeWalk.pos (5 * r.val + i)) = 2) = pairB := by
  decide

theorem kept_six_twelfths :
    (2 : ℝ) * (Real.pi / 24) = Real.pi / 12 ∧
    (6 : ℝ) * (Real.pi / 24) = Real.pi / 4 ∧
    overlap
      (record ((6 : ℝ) * (Real.pi / 24)) 1)
      (record ((6 : ℝ) * (Real.pi / 24)) (-1)) = 0 := by
  have h :
      (6 : ℝ) * (Real.pi / 24) = Real.pi / 4 := by
    ring
  refine ⟨by ring, h, ?_⟩
  rw [h]
  exact ReadWidth.quarter_turn

/-!
# 2. Reconstructed coordinate half-turn algebra

These are coordinate-vector identities. They do not introduce
an unavailable repository-specific quaternion leak definition.
-/

abbrev Vec3 := Fin 3 → ℝ

def colour : Vec3 := fun _ => 1

def half (a : Fin 3) (v : Vec3) : Vec3 :=
  fun i => if i = a then v i else -v i

def cyc (v : Vec3) : Vec3 :=
  ![v 2, v 0, v 1]

theorem cyc_half_colour (a : Fin 3) :
    cyc (half a colour) = half (a + 1) colour := by
  funext i
  fin_cases a <;> fin_cases i <;>
    simp [cyc, half, colour]

theorem half_half_cycle (a : Fin 3) (v : Vec3) :
    half a (half (a + 1) v) = half (a + 2) v := by
  funext i
  fin_cases a <;> fin_cases i <;>
    simp [half]

def softForm (x y z : ℝ) : ℝ :=
  ((x - y)^2 + (y - z)^2 + (z - x)^2) / 36

theorem complementary_soft_form (b d : ℝ) :
    softForm (b + d) b b = d^2 / 18 ∧
    softForm b (b + d) (b + d) = d^2 / 18 ∧
    softForm (b + d) b b =
      softForm b (b + d) (b + d) := by
  unfold softForm
  constructor
  · ring
  constructor <;> ring

/-!
# 3. The available one-class obstruction
-/

theorem frame_boundary_schedule_one_class
    (r : Fin 3) (t n : ℕ)
    (ht : t ∈ OneClass.planeOffsets r) :
    (t + 18 * n) % 3 = 0 :=
  OneClass.plane_in_one_class_from_frame.2.2 r t ht n

theorem obstruction_scope {A B : Prop}
    (h : A → ¬ B) (hb : B) : ¬ A := by
  intro ha
  exact h ha hb

/-!
# 4. Algebraic mixing obstructions
-/

abbrev M3 := Matrix (Fin 3) (Fin 3) ℂ

def bracket (A B : M3) : M3 := A * B - B * A

theorem stationary_mixing_requires_distinct_reductions
    (Hu Hd : M3)
    (h : bracket Hu Hd ≠ 0) :
    Hu ≠ Hd := by
  intro e
  subst Hd
  apply h
  simp [bracket]

def heavyDoublet (a b : ℂ) : M3 :=
  !![a, 0, 0;
     0, b, 0;
     0, 0, b]

theorem heavyDoublet_comm_det
    (a b : ℂ) (X : M3) :
    (bracket (heavyDoublet a b) X).det = 0 := by
  simp only [bracket, heavyDoublet, Matrix.det_fin_three,
    Matrix.sub_apply, Matrix.mul_apply, Fin.sum_univ_three,
    Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
  ring

/-- A difference of two outer products has zero determinant
    in dimension three. -/
theorem two_outer_det_zero
    (u p q v : Fin 3 → ℂ) :
    (Matrix.of fun i j =>
      u i * p j - q i * v j).det = 0 := by
  simp only [Matrix.det_fin_three, Matrix.of_apply]
  ring

def outer (u v : Fin 3 → ℂ) : M3 :=
  Matrix.of fun i j => u i * v j

theorem rank_one_no_CP
    (u v : Fin 3 → ℂ) (X : M3) :
    (bracket (outer u v) X).det = 0 := by
  let p : Fin 3 → ℂ :=
    fun j => ∑ k, v k * X k j
  let q : Fin 3 → ℂ :=
    fun i => ∑ k, X i k * u k
  have e :
      bracket (outer u v) X =
        Matrix.of fun i j =>
          u i * p j - q i * v j := by
    ext i j
    simp only [bracket, outer, Matrix.sub_apply,
      Matrix.mul_apply, Matrix.of_apply, p, q,
      Finset.mul_sum, Finset.sum_mul]
    congr 1
    · apply Finset.sum_congr rfl
      intro k _
      ring
    · apply Finset.sum_congr rfl
      intro k _
      ring
  rw [e]
  exact two_outer_det_zero u p q v

/-!
# 5. Predictive relational closure
-/

section Closure

variable {E : Type*}
variable [AddCommGroup E] [Module ℂ E]

def PredictivelyClosed
    (P T : E →ₗ[ℂ] E) : Prop :=
  ∀ x y, P x = P y → P (T x) = P (T y)

/-- Nonzero hidden-to-retained return gives an explicit
    indistinguishable pair with different successors.

    Orthogonality is stronger than needed: PQ = 0 suffices.
-/
theorem relational_closure_witness
    (P Q T : E →ₗ[ℂ] E)
    (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0) :
    ∃ x y : E,
      P x = P y ∧
      P (T x) ≠ P (T y) := by
  have hex : ∃ z : E, P (T (Q z)) ≠ 0 := by
    by_contra h
    apply hreturn
    ext z
    by_contra hz
    exact h ⟨z, hz⟩
  obtain ⟨z, hz⟩ := hex
  refine ⟨Q z, 0, ?_, ?_⟩
  · have h := LinearMap.congr_fun hPQ z
    simpa using h
  · simpa using hz

theorem relational_not_closed
    (P Q T : E →ₗ[ℂ] E)
    (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0) :
    ¬ PredictivelyClosed P T := by
  obtain ⟨x, y, hxy, hne⟩ :=
    relational_closure_witness P Q T hPQ hreturn
  intro h
  exact hne (h x y hxy)

theorem closure_iff
    (P Q T : E →ₗ[ℂ] E)
    (hsum : P + Q = LinearMap.id)
    (hPQ : P.comp Q = 0) :
    PredictivelyClosed P T ↔
      P.comp (T.comp Q) = 0 := by
  constructor
  · intro h
    by_contra hn
    exact relational_not_closed P Q T hPQ hn h
  · intro hzero
    have split (x : E) : P x + Q x = x := by
      have e := LinearMap.congr_fun hsum x
      simpa using e
    have drop (x : E) : P (T (Q x)) = 0 := by
      have e := LinearMap.congr_fun hzero x
      simpa using e
    have reduce (x : E) :
        P (T x) = P (T (P x)) := by
      calc
        P (T x) =
            P (T (P x + Q x)) := by
              rw [split x]
        _ = P (T (P x)) := by
              rw [map_add, map_add, drop, add_zero]
    intro x y hxy
    rw [reduce x, reduce y, hxy]

/-!
# 6. Smallest invariant correlation hull
-/

/-- Explicit forward orbit, recursively defined. -/
def orbit (T : E →ₗ[ℂ] E) (x : E) : ℕ → E
  | 0 => x
  | n + 1 => T (orbit T x n)

def orbitSet
    (T : E →ₗ[ℂ] E) (S : Set E) : Set E :=
  {y | ∃ x ∈ S, ∃ n : ℕ, orbit T x n = y}

def cyclic
    (T : E →ₗ[ℂ] E) (S : Set E) :
    Submodule ℂ E :=
  Submodule.span ℂ (orbitSet T S)

theorem cyclic_contains
    (T : E →ₗ[ℂ] E) (S : Set E)
    {x : E} (hx : x ∈ S) :
    x ∈ cyclic T S := by
  apply Submodule.subset_span
  exact ⟨x, hx, 0, rfl⟩

theorem cyclic_invariant
    (T : E →ₗ[ℂ] E) (S : Set E) :
    ∀ x ∈ cyclic T S, T x ∈ cyclic T S := by
  have h :
      cyclic T S ≤ (cyclic T S).comap T := by
    apply Submodule.span_le.mpr
    intro y hy
    obtain ⟨x, hx, n, rfl⟩ := hy
    change T (orbit T x n) ∈ cyclic T S
    apply Submodule.subset_span
    exact ⟨x, hx, n + 1, rfl⟩
  intro x hx
  exact h hx

theorem cyclic_minimal
    (T : E →ₗ[ℂ] E) (S : Set E)
    (M : Submodule ℂ E)
    (hcontains : ∀ x ∈ S, x ∈ M)
    (hinv : ∀ x ∈ M, T x ∈ M) :
    cyclic T S ≤ M := by
  apply Submodule.span_le.mpr
  intro y hy
  obtain ⟨x, hx, n, rfl⟩ := hy
  induction n with
  | zero =>
      exact hcontains x hx
  | succ n ih =>
      exact hinv _ ih

theorem cyclic_reversible
    [FiniteDimensional ℂ E]
    (T : E →ₗ[ℂ] E) (S : Set E)
    (hinj : Function.Injective T) :
    ∀ y ∈ cyclic T S,
      ∃ x ∈ cyclic T S, T x = y := by
  let K := cyclic T S
  let R : K →ₗ[ℂ] K :=
    { toFun := fun x =>
        ⟨T x.val, cyclic_invariant T S x.val x.property⟩
      map_add' := by
        intro x y
        apply Subtype.ext
        exact T.map_add x.val y.val
      map_smul' := by
        intro c x
        apply Subtype.ext
        exact T.map_smul c x.val }
  have hi : Function.Injective R := by
    intro x y h
    apply Subtype.ext
    apply hinj
    exact congrArg Subtype.val h
  have hs : Function.Surjective R :=
    (LinearMap.injective_iff_surjective).mp hi
  intro y hy
  obtain ⟨x, hx⟩ := hs ⟨y, hy⟩
  exact ⟨x.val, x.property, congrArg Subtype.val hx⟩

end Closure

/-!
# 7. Projected transport and polar covariance
-/

section Gauge

variable {n k : Type*}
variable [Fintype n] [DecidableEq n]
variable [Fintype k] [DecidableEq k]

def projectedLink
    (Xy : Matrix n k ℂ)
    (U : Matrix n n ℂ)
    (Xx : Matrix n k ℂ) :
    Matrix k k ℂ :=
  Xyᴴ * U * Xx

omit [DecidableEq n] [DecidableEq k] in
theorem link_transform
    (Xy Xx : Matrix n k ℂ)
    (U : Matrix n n ℂ)
    (gy gx : Matrix k k ℂ) :
    projectedLink (Xy * gy) U (Xx * gx) =
      gyᴴ * projectedLink Xy U Xx * gx := by
  simp only [projectedLink, Matrix.conjTranspose_mul,
    Matrix.mul_assoc]

/-- Covariance of a supplied polar factorization.

    R = Yᴴ Y is a Gram-positive factor.
    The theorem transports the factorization and its unitarity.
-/
theorem polar_link_covariant
    (M L Y gy gx : Matrix k k ℂ)
    (hM : M = L * (Yᴴ * Y))
    (hL : Lᴴ * L = 1)
    (hgx : gxᴴ * gx = 1)
    (hgx' : gx * gxᴴ = 1)
    (hgy' : gy * gyᴴ = 1) :
    gyᴴ * M * gx =
      (gyᴴ * L * gx) *
        ((Y * gx)ᴴ * (Y * gx)) ∧
    (gyᴴ * L * gx)ᴴ * (gyᴴ * L * gx) = 1 := by
  constructor
  · rw [hM]
    simp only [Matrix.conjTranspose_mul]
    calc
      gyᴴ * (L * (Yᴴ * Y)) * gx =
          gyᴴ * L * (gx * gxᴴ) * Yᴴ * Y * gx := by
            rw [hgx']
            simp only [Matrix.mul_one, Matrix.mul_assoc]
      _ = _ := by
            simp only [Matrix.mul_assoc]
  · simp only [Matrix.conjTranspose_mul,
      Matrix.conjTranspose_conjTranspose]
    calc
      gxᴴ * (Lᴴ * gy) * (gyᴴ * L * gx) =
          gxᴴ * Lᴴ * (gy * gyᴴ) * L * gx := by
            simp only [Matrix.mul_assoc]
      _ = gxᴴ * (Lᴴ * L) * gx := by
            rw [hgy']
            simp only [Matrix.mul_one, Matrix.mul_assoc]
      _ = 1 := by
            rw [hL, Matrix.mul_one, hgx]

end Gauge

/-!
# 8. Cayley-response Hermiticity
-/

section Cayley

variable {n k : Type*}
variable [Fintype n] [DecidableEq n]
variable [Fintype k] [DecidableEq k]

/-- If X solves (I - W)X = B, this is the Cayley response. -/
def cayleyResponse
    (W : Matrix n n ℂ)
    (B X : Matrix n k ℂ) :
    Matrix k k ℂ :=
  Complex.I • (Bᴴ * (X + W * X))

omit [Fintype k] [DecidableEq k] in
theorem antiPart_hermitian (A : Matrix k k ℂ) :
    (Complex.I • (A - Aᴴ))ᴴ =
      Complex.I • (A - Aᴴ) := by
  simp only [Matrix.conjTranspose_smul,
    Matrix.conjTranspose_sub,
    Matrix.conjTranspose_conjTranspose,
    Complex.star_def, Complex.conj_I]
  rw [neg_smul, ← smul_neg, neg_sub]

omit [DecidableEq k] in
theorem cayley_hermitian
    (W : Matrix n n ℂ)
    (B X : Matrix n k ℂ)
    (hW : Wᴴ * W = 1)
    (hsolve : (1 - W) * X = B) :
    (cayleyResponse W B X)ᴴ =
      cayleyResponse W B X := by
  have hB : B = X - W * X := by
    rw [← hsolve, Matrix.sub_mul, Matrix.one_mul]
  have hiso :
      (W * X)ᴴ * (W * X) = Xᴴ * X := by
    rw [Matrix.conjTranspose_mul]
    calc
      Xᴴ * Wᴴ * (W * X) =
          Xᴴ * (Wᴴ * W) * X := by
            simp only [Matrix.mul_assoc]
      _ = Xᴴ * X := by
            rw [hW, Matrix.mul_one]
  have hcross :
      (Xᴴ * (W * X))ᴴ = (W * X)ᴴ * X := by
    rw [Matrix.conjTranspose_mul,
      Matrix.conjTranspose_conjTranspose]
  have hform :
      Bᴴ * (X + W * X) =
        Xᴴ * (W * X) - (Xᴴ * (W * X))ᴴ := by
    rw [hB, Matrix.conjTranspose_sub,
      Matrix.sub_mul, Matrix.mul_add, Matrix.mul_add,
      hiso, hcross]
    abel
  unfold cayleyResponse
  rw [hform]
  exact antiPart_hermitian _

/-- Explicit resolvent form: the sole inverse hypothesis is
    the right-inverse equation for the supplied resolvent. -/
theorem cayley_resolvent_hermitian
    (W R : Matrix n n ℂ)
    (B : Matrix n k ℂ)
    (hW : Wᴴ * W = 1)
    (hR : (1 - W) * R = 1) :
    (cayleyResponse W B (R * B))ᴴ =
      cayleyResponse W B (R * B) := by
  apply cayley_hermitian W B (R * B) hW
  rw [← Matrix.mul_assoc, hR, Matrix.one_mul]

end Cayley

/-!
# 9. Explicit structural gates

These are mathematical predicates, not constants asserting
that any numerical calculation has succeeded.
-/

/-- Accessibility, class transfer, scalar commutant and
    a nonzero CP determinant for supplied physical data.

    The matrices and maps must be constructed from the actual
    joint walk before this predicate can be discharged.
-/
structure RELATIONAL_RETURN_ALGEBRA_01
    (Obs : M3)
    (transfer : Fin 3 → Fin 3 → M3)
    (generators : Set M3)
    (Hu Hd : M3) : Prop where
  accessible : Obs.det ≠ 0
  classTransfer :
    ∃ j k : Fin 3, j ≠ k ∧ transfer j k ≠ 0
  scalarCommutant :
    ∀ X : M3,
      (∀ A ∈ generators, bracket X A = 0) →
      ∃ c : ℂ, X = c • (1 : M3)
  noncommuting : bracket Hu Hd ≠ 0
  cp : (bracket Hu Hd).det.im ≠ 0

/-- The externally supplied dispersion coefficients must be
    the actual half-Hessian coefficients of physical poles.
    Computing those coefficients is a separate obligation.
-/
structure EffectiveCone
    {Species : Type*}
    (D : Species → Fin 3 → Fin 3 → ℝ)
    (c : ℝ) : Prop where
  positive : 0 < c
  common :
    ∀ s i j,
      D s i j = if i = j then c^2 else 0

/-!
# 10. Supplied microscopic foundation
-/

def MicroscopicFoundation : Prop :=
  Step1 ∧
  Step2 ∧
  Step3 ∧
  CubeWalk.pos 15 = (fun _ => 2 * 3) ∧
  (∀ (q₁ q₂ q₃ : ℤ) (j : Fin 3),
    Drive.frame Drive.walkTurn
      (q₁ + (j : ℤ) * 32)
      (q₂ + (j : ℤ) * 32)
      (q₃ + (j : ℤ) * 32) =
    Drive.frame Drive.walkTurn q₁ q₂ q₃) ∧
  Fintype.card {w : Word // Allowed w} = 16 ∧
  Whole.sumOver (fun q _ => q * q) = 16 / 3 ∧
  (∑ i : Fin 10, ConeCount.count i) = 36

theorem microscopic_foundation :
    MicroscopicFoundation := by
  refine ⟨step1_one_cell_per_frame,
    step2_three_frames_one_beat,
    step3_thirds,
    CubeWalk.beat_three_cells.1,
    ?_,
    Tower.sixteen,
    Whole.charge_sq,
    ConeCount.count_36⟩
  intro q₁ q₂ q₃ j
  exact ForcedThree.three_copies
    Drive.walk_adds Drive.walk_period32 q₁ q₂ q₃ j

/-!
# 11. Conditional master theorem

This is a conjunction of established consequences and
explicitly conditional structural consequences.
It is not a derivation of the named physical gates.
-/

theorem rca_end_to_end
    {E : Type*}
    [AddCommGroup E] [Module ℂ E]
    [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E)
    (S : Set E)
    (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0)
    (hinj : Function.Injective T)
    (Obs : M3)
    (transfer : Fin 3 → Fin 3 → M3)
    (generators : Set M3)
    (Hu Hd : M3)
    {Species : Type*}
    (D : Species → Fin 3 → Fin 3 → ℝ)
    (c : ℝ)
    (returns :
      RELATIONAL_RETURN_ALGEBRA_01
        Obs transfer generators Hu Hd)
    (cone : EffectiveCone D c) :
    MicroscopicFoundation ∧
    (schedule pairA).length = 6 ∧
    (schedule pairB).length = 6 ∧
    (6 : ℝ) * (Real.pi / 24) = Real.pi / 4 ∧
    (∃ x y : E,
      P x = P y ∧ P (T x) ≠ P (T y)) ∧
    (∀ x ∈ cyclic T S, T x ∈ cyclic T S) ∧
    (∀ M : Submodule ℂ E,
      (∀ x ∈ S, x ∈ M) →
      (∀ x ∈ M, T x ∈ M) →
      cyclic T S ≤ M) ∧
    (∀ y ∈ cyclic T S,
      ∃ x ∈ cyclic T S, T x = y) ∧
    Hu ≠ Hd ∧
    (bracket Hu Hd).det.im ≠ 0 ∧
    0 < c ∧
    (∀ s i j,
      D s i j = if i = j then c^2 else 0) := by
  refine ⟨microscopic_foundation,
    six_pulse_geometry.2.2.1,
    six_pulse_geometry.2.2.2,
    kept_six_twelfths.2.1,
    relational_closure_witness P Q T hPQ hreturn,
    cyclic_invariant T S,
    ?_,
    cyclic_reversible T S hinj,
    stationary_mixing_requires_distinct_reductions
      Hu Hd returns.noncommuting,
    returns.cp,
    cone.positive,
    cone.common⟩
  intro M hcontains hinv
  exact cyclic_minimal T S M hcontains hinv

end

end CIRISHolon.RelationalEndToEnd

#print axioms
  CIRISHolon.RelationalEndToEnd.relational_closure_witness

#print axioms
  CIRISHolon.RelationalEndToEnd.cyclic_invariant

#print axioms
  CIRISHolon.RelationalEndToEnd.cyclic_minimal

#print axioms
  CIRISHolon.RelationalEndToEnd.cyclic_reversible

#print axioms
  CIRISHolon.RelationalEndToEnd.polar_link_covariant

#print axioms
  CIRISHolon.RelationalEndToEnd.cayley_hermitian

#print axioms
  CIRISHolon.RelationalEndToEnd.rca_end_to_end
