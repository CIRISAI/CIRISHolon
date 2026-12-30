/-
CIRISHolon.KTNoMixing: no quark mixing from a read with a place.

The proposition is K-T of paper 7 (`archive/2026-12-15f/papers/7/three_copies_one_read.tex`, `p:kt`). A mass
matrix that keeps the fine shift is diagonal in the three classes; the mixing matrix of two such is a permutation,
up to rotations inside a degenerate block, and the identity on the same terms when up and down share one read;
mixing needs a hop that is not class-diagonal.

THE OBJECTS, and the library's.
  * Sites are `StraightLine.Site`, positions in half-cells, so the paper's `x₁ + x₂ + x₃`, in cells, is half of
    `halfSum x`, and its class `l = 2(x₁ + x₂ + x₃) mod 3` is `cls x = halfSum x mod 3`. The fine shift multiplies
    a site by `finePhase x = e^{i(2π/3)(x₁ + x₂ + x₃)}`. An operator on the sites is its table of amplitudes
    `K x y`, from `y` to `x` (one spin entry at a time).
  * In the class basis the fine shift is `classPhase = diag(1, ω, ω²)`, `ω` being `Locks.omega`. In the basis of
    the three copies it is the copies' turn `OwedPay.turnVec`, and a matrix that keeps it is `OwedPay.Commutes`;
    the class states are `OwedPay.classVec` (`turn_in_classes`, `commutes_iff_class_diagonal`).
  * A mass matrix `M` is diagonalised by a unitary `U` of its left states when `U† (M M†) U` is the diagonal of
    its squared masses (`Diagonalises`). The mixing matrix of an up and a down matrix is `Uu† Ud`.

PROVED.
  (i) On the sites and on the classes.
  * `commutesFine_iff`       an operator keeps the fine shift exactly when it joins only sites whose half-sums
                             differ by a multiple of six half-cells: three cells.
  * `classDiagonal_of_commutesFine`, `atPlace_commutesFine`
                             so it is class-diagonal; an operator diagonal in position keeps the fine shift.
  * `massMatrix_diagonal`    the mass matrix a class-diagonal operator gives between class states is diagonal.
  * `commutes_classPhase_iff`  a 3 × 3 matrix commutes with `diag(1, ω, ω²)` exactly when it is diagonal.
  * `commutes_iff_class_diagonal`  a matrix on the copies commutes with the turn exactly when it is diagonal in
                             the classes.
  (ii) The mixing matrix.
  * `kt_no_mixing`           for two matrices on the copies that commute with the turn, `Uu† Ud = Ru† P Rd`: `P` a
                             permutation, `Ru` and `Rd` unitary and joining only states of equal mass.
  * `kt_no_mixing_distinct`  with three distinct masses in each, `Uu† Ud` is a permutation between two diagonals
                             of phases.
  * `kt_one_read`            up and down on one read `Locks.rate`, of any two strengths: `Uu† Ud` is a phase on the
                             heavy state and a unitary inside the light pair, and the up states diagonalise the
                             down matrix too, so with them the mixing matrix is the identity.
  * `classFrame_diagonalises`  the class states diagonalise a class read, the heavy one on the read's class.
  * `rotation_is_free`       and inside a degenerate block any rotation is allowed.
  (iii) What mixing needs.
  * `hop_classDiagonal_iff`, `hop_commutesFine_iff`
                             a hop is class-diagonal exactly when it changes `x₁ + x₂ + x₃` by a multiple of three
                             half-cells; it keeps the fine shift exactly when by a multiple of three cells.
  * `kt_mixing_needs_hop`    if the mixing matrix of two operators' mass matrices is not of the form in (ii), one
                             of the two has an amplitude between sites whose sums differ by a number of half-cells
                             that is not a multiple of three.

Beside it in the library: `MixingAxis.common_mass_states` has the class vectors as common mass states of two such
reads; what is added here is every diagonalising pair, the degenerate pair included, and the sites. The covariance
of the read (T1) is `OneClass.phase_covariant`.

NOT IN THIS FILE. The Majorana remark after the proposition, and that a rate is a Dirac mass (the paper's premise
R-ONE).
-/
import Mathlib.Tactic
import Mathlib.LinearAlgebra.Matrix.Permutation
import Mathlib.LinearAlgebra.UnitaryGroup
import Mathlib.Analysis.SpecialFunctions.Complex.Log
import CIRISHolon.StraightLine
import CIRISHolon.MixingAxis

namespace CIRISHolon.KTNoMixing

open CIRISHolon CIRISHolon.OwedPay CIRISHolon.StraightLine Matrix

noncomputable section

/-! ## (i) On the sites -/

/-- The sum of a site's coordinates, in half-cells: twice the paper's `x₁ + x₂ + x₃`. -/
def halfSum (x : Site) : ℤ := x 0 + x 1 + x 2

/-- The class of a site, `l = 2(x₁ + x₂ + x₃) mod 3`. -/
def cls (x : Site) : ZMod 3 := (halfSum x : ZMod 3)

/-- The fine shift on a site: `e^{i(2π/3)(x₁ + x₂ + x₃)}`, the sum in cells. -/
def finePhase (x : Site) : ℂ := Complex.exp (2 * Real.pi * Complex.I / 3 * ((halfSum x : ℂ) / 2))

/-- An operator with amplitudes `K x y` commutes with the fine shift. -/
def CommutesFine (K : Site → Site → ℂ) : Prop :=
  ∀ x y, finePhase x * K x y = K x y * finePhase y

/-- An operator is class-diagonal: it joins only sites of one class. -/
def ClassDiagonal (K : Site → Site → ℂ) : Prop := ∀ x y, K x y ≠ 0 → cls x = cls y

theorem finePhase_eq_iff (x y : Site) : finePhase x = finePhase y ↔ (6 : ℤ) ∣ halfSum x - halfSum y := by
  rw [finePhase, finePhase, Complex.exp_eq_exp_iff_exists_int]
  have hpi : (Real.pi : ℂ) ≠ 0 := by exact_mod_cast Real.pi_ne_zero
  constructor
  · rintro ⟨n, hn⟩
    refine ⟨n, ?_⟩
    have h2 : (2 * Real.pi * Complex.I : ℂ) * ((halfSum x : ℂ) - halfSum y - 6 * n) = 0 := by
      linear_combination 6 * hn
    have h3 := (mul_eq_zero.1 h2).resolve_left Complex.two_pi_I_ne_zero
    have h4 : ((halfSum x - halfSum y - 6 * n : ℤ) : ℂ) = 0 := by push_cast; exact h3
    have := Int.cast_eq_zero.1 h4
    omega
  · rintro ⟨n, hn⟩
    refine ⟨n, ?_⟩
    have h : (halfSum x : ℂ) = halfSum y + 6 * n := by
      have : halfSum x = halfSum y + 6 * n := by omega
      exact_mod_cast this
    rw [h]
    ring

/-- **Keeping the fine shift is joining only sites whose sums differ by three cells' multiples**, six half-cells'. -/
theorem commutesFine_iff (K : Site → Site → ℂ) :
    CommutesFine K ↔ ∀ x y, K x y ≠ 0 → (6 : ℤ) ∣ halfSum x - halfSum y := by
  constructor
  · intro h x y hK
    rw [← finePhase_eq_iff]
    exact mul_right_cancel₀ hK ((h x y).trans (mul_comm _ _))
  · intro h x y
    by_cases hK : K x y = 0
    · rw [hK, mul_zero, zero_mul]
    · rw [(finePhase_eq_iff x y).2 (h x y hK), mul_comm]

theorem cls_eq_iff (x y : Site) : cls x = cls y ↔ (3 : ℤ) ∣ halfSum x - halfSum y := by
  rw [cls, cls, eq_comm, ZMod.intCast_eq_intCast_iff_dvd_sub]
  rfl

/-- **An operator that keeps the fine shift is class-diagonal.** -/
theorem classDiagonal_of_commutesFine (K : Site → Site → ℂ) (h : CommutesFine K) : ClassDiagonal K := by
  intro x y hK
  rw [cls_eq_iff]
  exact Dvd.dvd.trans ⟨2, by norm_num⟩ ((commutesFine_iff K).1 h x y hK)

/-- An operator diagonal in position. -/
def atPlace (k : Site → ℂ) : Site → Site → ℂ := fun x y => if x = y then k x else 0

/-- **An operator diagonal in position keeps the fine shift** (T1, on the amplitudes). -/
theorem atPlace_commutesFine (k : Site → ℂ) : CommutesFine (atPlace k) := by
  rw [commutesFine_iff]
  intro x y hK
  have : x = y := by
    by_contra hne
    exact hK (ite_eq_right hne)
  rw [this, sub_self]
  exact dvd_zero _

/-- The mass matrix of an operator between three left states and three right states. -/
def massMatrix (K : Site → Site → ℂ) (e f : Fin 3 → Site →₀ ℂ) : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun l m => (e l).sum fun x u => (f m).sum fun y v => (starRingEnd ℂ) u * K x y * v

/-- Three states, the `l`-th on sites of class `l` alone. -/
def OnClasses (e : Fin 3 → Site →₀ ℂ) : Prop := ∀ l x, e l x ≠ 0 → cls x = (l.val : ZMod 3)

theorem class_cast_inj : ∀ l m : Fin 3, ((l.val : ZMod 3) = (m.val : ZMod 3)) → l = m := by decide

/-- Off the diagonal a mass matrix needs an amplitude between two classes. -/
theorem massMatrix_offdiag (K : Site → Site → ℂ) (e f : Fin 3 → Site →₀ ℂ) (he : OnClasses e) (hf : OnClasses f)
    (l m : Fin 3) (hlm : l ≠ m) (h : massMatrix K e f l m ≠ 0) :
    ∃ x y, K x y ≠ 0 ∧ cls x ≠ cls y := by
  by_contra hno
  push Not at hno
  apply h
  rw [massMatrix, Matrix.of_apply, Finsupp.sum]
  refine Finset.sum_eq_zero fun x hx => ?_
  rw [Finsupp.sum]
  refine Finset.sum_eq_zero fun y hy => ?_
  have hK : K x y = 0 := by
    by_contra hK
    apply hlm
    apply class_cast_inj
    rw [← he l x (Finsupp.mem_support_iff.1 hx), ← hf m y (Finsupp.mem_support_iff.1 hy)]
    exact hno x y hK
  rw [hK, mul_zero, zero_mul]

/-- **A class-diagonal operator's mass matrix is diagonal in the classes.** -/
theorem massMatrix_diagonal (K : Site → Site → ℂ) (hK : ClassDiagonal K) (e f : Fin 3 → Site →₀ ℂ)
    (he : OnClasses e) (hf : OnClasses f) : ∃ d, massMatrix K e f = diagonal d := by
  refine ⟨fun l => massMatrix K e f l l, ?_⟩
  ext l m
  by_cases hlm : l = m
  · subst hlm; rw [diagonal_apply_eq]
  · rw [diagonal_apply_ne _ hlm]
    by_contra h
    obtain ⟨x, y, h1, h2⟩ := massMatrix_offdiag K e f he hf l m hlm h
    exact h2 (hK x y h1)

/-! ## (i) On the classes, and on the copies -/

/-- The fine shift in the class basis: `diag(1, ω, ω²)`. -/
def classPhase : Matrix (Fin 3) (Fin 3) ℂ := diagonal fun l => Locks.omega ^ l.val

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- A matrix commutes with a diagonal exactly when it joins only equal entries. -/
theorem commutes_diagonal_iff (R : Matrix n n ℂ) (d : n → ℂ) :
    R * diagonal d = diagonal d * R ↔ ∀ i j, R i j ≠ 0 → d i = d j := by
  constructor
  · intro h i j hR
    have := congrFun (congrFun h i) j
    rw [mul_diagonal, diagonal_mul, mul_comm] at this
    exact (mul_right_cancel₀ hR this).symm
  · intro h
    ext i j
    rw [mul_diagonal, diagonal_mul]
    by_cases hR : R i j = 0
    · rw [hR, mul_zero, zero_mul]
    · rw [h i j hR, mul_comm]

/-- With distinct entries, exactly when it is diagonal. -/
theorem commutes_distinct_iff (R : Matrix n n ℂ) (d : n → ℂ) (hd : Function.Injective d) :
    R * diagonal d = diagonal d * R ↔ ∃ r, R = diagonal r := by
  constructor
  · intro h
    refine ⟨fun i => R i i, ?_⟩
    ext i j
    by_cases hij : i = j
    · subst hij; rw [diagonal_apply_eq]
    · rw [diagonal_apply_ne _ hij]
      by_contra hR
      exact hij (hd ((commutes_diagonal_iff R d).1 h i j hR))
  · rintro ⟨r, rfl⟩
    rw [diagonal_mul_diagonal, diagonal_mul_diagonal]
    congr 1
    funext i
    ring

/-- **A matrix commutes with `diag(1, ω, ω²)` exactly when it is diagonal.** -/
theorem commutes_classPhase_iff (M : Matrix (Fin 3) (Fin 3) ℂ) :
    M * classPhase = classPhase * M ↔ ∃ d, M = diagonal d :=
  commutes_distinct_iff M _ fun i j h => Fin.ext (eigen_distinct i.val j.val i.isLt j.isLt h)

/-- The three class states on the copies, as columns, normalised. -/
def classFrame : Matrix (Fin 3) (Fin 3) ℂ :=
  Matrix.of fun a l => ((Real.sqrt 3 : ℝ) : ℂ)⁻¹ * classVec l.val a

theorem classFrame_star_mul : star classFrame * classFrame = 1 := by
  have h3 : ((Real.sqrt 3 : ℝ) : ℂ)⁻¹ * ((Real.sqrt 3 : ℝ) : ℂ)⁻¹ = 1 / 3 := by
    rw [← mul_inv, ← Complex.ofReal_mul, Real.mul_self_sqrt (by norm_num)]
    norm_num
  ext l m
  have h := (MixingAxis.common_mass_states 0 0 (fun x => by funext a; simp [turnVec])
    (fun x => by funext a; simp [turnVec])).2 l.val m.val l.isLt m.isLt
  rw [Matrix.mul_apply]
  have e : ∀ a, star classFrame l a * classFrame a m
      = 1 / 3 * ((starRingEnd ℂ) (classVec l.val a) * classVec m.val a) := by
    intro a
    rw [star_apply, classFrame, Matrix.of_apply, Matrix.of_apply, star_mul', ← h3, star_inv₀]
    simp only [Complex.star_def, Complex.conj_ofReal]
    ring
  rw [Finset.sum_congr rfl fun a _ => e a, ← Finset.mul_sum, one_div, mul_comm, ← div_eq_mul_inv, h, Matrix.one_apply]
  simp only [Fin.ext_iff]

theorem classFrame_unitary : classFrame ∈ unitaryGroup (Fin 3) ℂ :=
  mem_unitaryGroup_iff'.2 classFrame_star_mul

/-- The copies' turn as a matrix. -/
def turnMatrix : Matrix (Fin 3) (Fin 3) ℂ := Matrix.of fun a b => if b = a + 1 then 1 else 0

theorem turnMatrix_mulVec (x : Fin 3 → ℂ) : turnMatrix *ᵥ x = turnVec x := by
  funext a
  simp [mulVec, dotProduct, turnMatrix, turnVec]

theorem commutes_iff_matrix (R : Matrix (Fin 3) (Fin 3) ℂ) :
    Commutes R ↔ R * turnMatrix = turnMatrix * R := by
  constructor
  · intro h
    apply Matrix.ext_of_mulVec_single
    intro i
    rw [← mulVec_mulVec, ← mulVec_mulVec, turnMatrix_mulVec, turnMatrix_mulVec]
    exact h _
  · intro h x
    rw [← turnMatrix_mulVec, ← turnMatrix_mulVec, mulVec_mulVec, mulVec_mulVec, h]

/-- **In the classes the turn is the fine shift** `diag(1, ω, ω²)`. -/
theorem turn_in_classes : star classFrame * turnMatrix * classFrame = classPhase := by
  have h : turnMatrix * classFrame = classFrame * classPhase := by
    ext a l
    have h1 := congrFun (turnMatrix_mulVec (classVec l.val)) a
    rw [class_eigen, Pi.smul_apply, smul_eq_mul] at h1
    rw [classPhase, mul_diagonal, Matrix.mul_apply]
    simp only [classFrame, Matrix.of_apply]
    rw [mulVec, dotProduct] at h1
    calc _ = ((Real.sqrt 3 : ℝ) : ℂ)⁻¹ * ∑ b, turnMatrix a b * classVec l.val b := by
          rw [Finset.mul_sum]; exact Finset.sum_congr rfl fun b _ => by ring
      _ = _ := by rw [h1]; ring
  rw [mul_assoc, h, ← mul_assoc, classFrame_star_mul, one_mul]

/-- **Commuting with the turn is being diagonal in the classes.** -/
theorem commutes_iff_class_diagonal (R : Matrix (Fin 3) (Fin 3) ℂ) :
    Commutes R ↔ ∃ d, star classFrame * R * classFrame = diagonal d := by
  have hF := classFrame_star_mul
  have hF' : classFrame * star classFrame = 1 := mem_unitaryGroup_iff.1 classFrame_unitary
  rw [commutes_iff_matrix, ← commutes_classPhase_iff, ← turn_in_classes]
  have e1 : star classFrame * R * classFrame * (star classFrame * turnMatrix * classFrame)
      = star classFrame * (R * turnMatrix) * classFrame := by
    calc _ = star classFrame * R * (classFrame * star classFrame) * turnMatrix * classFrame := by
          simp only [mul_assoc]
      _ = _ := by rw [hF', mul_one]; simp only [mul_assoc]
  have e2 : star classFrame * turnMatrix * classFrame * (star classFrame * R * classFrame)
      = star classFrame * (turnMatrix * R) * classFrame := by
    calc _ = star classFrame * turnMatrix * (classFrame * star classFrame) * R * classFrame := by
          simp only [mul_assoc]
      _ = _ := by rw [hF', mul_one]; simp only [mul_assoc]
  rw [e1, e2]
  constructor
  · intro h; rw [h]
  · intro h
    have h' := congrArg (fun X => classFrame * X * star classFrame) h
    have back : ∀ X : Matrix (Fin 3) (Fin 3) ℂ,
        classFrame * (star classFrame * X * classFrame) * star classFrame = X := by
      intro X
      calc _ = (classFrame * star classFrame) * X * (classFrame * star classFrame) := by
            simp only [mul_assoc]
        _ = X := by rw [hF', one_mul, mul_one]
    rwa [back, back] at h'

/-! ## (ii) The mixing matrix -/

/-- `U` diagonalises the Hermitian matrix `H` with the entries `d`: its columns are the mass states, and `d i` is
    the squared mass of the `i`-th. -/
def Diagonalises (U H : Matrix n n ℂ) (d : n → ℂ) : Prop :=
  U ∈ unitaryGroup n ℂ ∧ star U * H * U = diagonal d

/-- **A permutation up to rotations inside degenerate blocks.** `V = Ru† P Rd`: `P` a permutation matrix, `Ru` and
    `Rd` unitary, each commuting with its own diagonal of masses, so joining only states of equal mass
    (`commutes_diagonal_iff`). -/
def PermutationUpToBlocks (V : Matrix n n ℂ) (du dd : n → ℂ) : Prop :=
  ∃ (π : Equiv.Perm n) (Ru Rd : Matrix n n ℂ), Ru ∈ unitaryGroup n ℂ ∧ Rd ∈ unitaryGroup n ℂ ∧
    Ru * diagonal du = diagonal du * Ru ∧ Rd * diagonal dd = diagonal dd * Rd ∧
    V = star Ru * π.permMatrix ℂ * Rd

theorem diagonalises_mul {U H : Matrix n n ℂ} {d : n → ℂ} (h : Diagonalises U H d) :
    H * U = U * diagonal d := by
  rw [← h.2, ← mul_assoc, ← mul_assoc, mem_unitaryGroup_iff.1 h.1, one_mul]

theorem perm_unitary (σ : Equiv.Perm n) : σ.permMatrix ℂ ∈ unitaryGroup n ℂ := by
  rw [mem_unitaryGroup_iff, star_eq_conjTranspose, conjTranspose_permMatrix, ← permMatrix_mul]
  simp

/-- **The mass states of a diagonal matrix are the classes in some order, up to rotations inside a block.** -/
theorem diagonalises_diagonal {U : Matrix n n ℂ} {h d : n → ℂ} (hU : Diagonalises U (diagonal h) d) :
    ∃ (σ : Equiv.Perm n) (R : Matrix n n ℂ), R ∈ unitaryGroup n ℂ ∧ R * diagonal d = diagonal d * R ∧
      U = σ.permMatrix ℂ * R := by
  have hc := diagonalises_mul hU
  have hent : ∀ i j, U i j ≠ 0 → h i = d j := by
    intro i j hne
    have := congrFun (congrFun hc i) j
    rw [diagonal_mul, mul_diagonal, mul_comm] at this
    exact mul_left_cancel₀ hne this
  have hdet : U.det ≠ 0 := by
    intro h0
    have := congrArg det (mem_unitaryGroup_iff.1 hU.1)
    rw [det_mul, h0, zero_mul, det_one] at this
    exact zero_ne_one this
  rw [det_apply'] at hdet
  obtain ⟨τ, -, hτ⟩ := Finset.exists_ne_zero_of_sum_ne_zero hdet
  have hτ' : ∀ i, h (τ i) = d i := fun i =>
    hent _ _ (Finset.prod_ne_zero_iff.1 (right_ne_zero_of_mul hτ) i (Finset.mem_univ i))
  refine ⟨τ⁻¹, τ.permMatrix ℂ * U, mul_mem (perm_unitary τ) hU.1, ?_, ?_⟩
  · rw [commutes_diagonal_iff]
    intro i j hne
    rw [Equiv.Perm.permMatrix, PEquiv.toMatrix_toPEquiv_mul, submatrix_apply, id] at hne
    rw [← hτ' i]
    exact hent _ _ hne
  · rw [← mul_assoc, ← permMatrix_mul]
    simp

/-- The mixing matrix of two matrices diagonal in one basis. -/
theorem mixing_of_diagonal {Uu Ud : Matrix n n ℂ} {hu hd du dd : n → ℂ}
    (Hu : Diagonalises Uu (diagonal hu) du) (Hd : Diagonalises Ud (diagonal hd) dd) :
    PermutationUpToBlocks (star Uu * Ud) du dd := by
  obtain ⟨σ, Ru, hRu, cu, eu⟩ := diagonalises_diagonal Hu
  obtain ⟨τ, Rd, hRd, cd, ed⟩ := diagonalises_diagonal Hd
  refine ⟨τ * σ⁻¹, Ru, Rd, hRu, hRd, cu, cd, ?_⟩
  rw [eu, ed, star_mul, star_eq_conjTranspose (σ.permMatrix ℂ), conjTranspose_permMatrix, permMatrix_mul]
  simp only [mul_assoc]

/-- The Hermitian square of a diagonal mass matrix. -/
theorem diagonal_square (m : n → ℂ) :
    diagonal m * star (diagonal m) = diagonal fun i => m i * star (m i) := by
  rw [star_eq_conjTranspose, diagonal_conjTranspose, diagonal_mul_diagonal]
  rfl

/-- The squares of two matrices diagonal in one basis commute. -/
theorem squares_commute (mu md : n → ℂ) :
    (diagonal mu * star (diagonal mu)) * (diagonal md * star (diagonal md))
      = (diagonal md * star (diagonal md)) * (diagonal mu * star (diagonal mu)) := by
  rw [diagonal_square, diagonal_square, diagonal_mul_diagonal, diagonal_mul_diagonal]
  congr 1
  funext i
  ring

/-- Changing to the class basis keeps the masses. -/
theorem diagonalises_in_classes {U M : Matrix (Fin 3) (Fin 3) ℂ} {d m : Fin 3 → ℂ}
    (h : Diagonalises U (M * star M) d) (hM : star classFrame * M * classFrame = diagonal m) :
    Diagonalises (star classFrame * U) (diagonal fun i => m i * star (m i)) d := by
  have hF' : classFrame * star classFrame = 1 := mem_unitaryGroup_iff.1 classFrame_unitary
  refine ⟨mul_mem (Unitary.star_mem classFrame_unitary) h.1, ?_⟩
  rw [← diagonal_square, ← hM, ← h.2]
  simp only [star_mul, star_star]
  calc _ = star U * (classFrame * star classFrame) * M * (classFrame * star classFrame) * star M
        * (classFrame * star classFrame) * U := by simp only [mul_assoc]
    _ = _ := by rw [hF']; simp only [mul_one, mul_assoc]

/-- **K-T** (paper 7, `p:kt`). Let the up and the down mass matrices on the three copies commute with the fine
    shift. Then, for every choice of mass states, the mixing matrix is a permutation up to rotations inside
    degenerate blocks. -/
theorem kt_no_mixing (Mu Md Uu Ud : Matrix (Fin 3) (Fin 3) ℂ) (du dd : Fin 3 → ℂ)
    (hu : Commutes Mu) (hd : Commutes Md)
    (Hu : Diagonalises Uu (Mu * star Mu) du) (Hd : Diagonalises Ud (Md * star Md) dd) :
    PermutationUpToBlocks (star Uu * Ud) du dd := by
  have hF' : classFrame * star classFrame = 1 := mem_unitaryGroup_iff.1 classFrame_unitary
  obtain ⟨mu, hmu⟩ := (commutes_iff_class_diagonal Mu).1 hu
  obtain ⟨md, hmd⟩ := (commutes_iff_class_diagonal Md).1 hd
  have h := mixing_of_diagonal (diagonalises_in_classes Hu hmu) (diagonalises_in_classes Hd hmd)
  have e : star (star classFrame * Uu) * (star classFrame * Ud) = star Uu * Ud := by
    rw [star_mul, star_star]
    calc _ = star Uu * (classFrame * star classFrame) * Ud := by simp only [mul_assoc]
      _ = _ := by rw [hF', mul_one]
  rwa [e] at h

/-- A unitary diagonal is a diagonal of phases. -/
theorem diagonal_unitary_phase {r : n → ℂ} (h : diagonal r ∈ unitaryGroup n ℂ) (i : n) : ‖r i‖ = 1 := by
  have h1 := congrFun (congrFun (mem_unitaryGroup_iff.1 h) i) i
  rw [diagonal_square, diagonal_apply_eq, one_apply_eq, Complex.star_def, Complex.mul_conj] at h1
  have h2 : Complex.normSq (r i) = 1 := by exact_mod_cast h1
  rw [Complex.normSq_eq_norm_sq] at h2
  exact (pow_eq_one_iff_of_nonneg (norm_nonneg _) (by norm_num)).1 h2

/-- **With distinct masses the blocks are single states**: a permutation between two diagonals of phases. -/
theorem blocks_distinct {V : Matrix n n ℂ} {du dd : n → ℂ} (h : PermutationUpToBlocks V du dd)
    (iu : Function.Injective du) (id : Function.Injective dd) :
    ∃ (π : Equiv.Perm n) (φ χ : n → ℂ), (∀ i, ‖φ i‖ = 1) ∧ (∀ i, ‖χ i‖ = 1) ∧
      V = diagonal φ * π.permMatrix ℂ * diagonal χ ∧
      ∀ i j, ‖V i j‖ = if π i = j then 1 else 0 := by
  obtain ⟨π, Ru, Rd, hRu, hRd, cu, cd, e⟩ := h
  obtain ⟨ru, rfl⟩ := (commutes_distinct_iff Ru du iu).1 cu
  obtain ⟨rd, rfl⟩ := (commutes_distinct_iff Rd dd id).1 cd
  have pu := diagonal_unitary_phase hRu
  have pd := diagonal_unitary_phase hRd
  have pu' : ∀ i, ‖star ru i‖ = 1 := fun i => by rw [Pi.star_apply, norm_star, pu]
  rw [star_eq_conjTranspose, diagonal_conjTranspose] at e
  refine ⟨π, star ru, rd, pu', pd, e, ?_⟩
  intro i j
  rw [e, mul_diagonal, diagonal_mul, norm_mul, norm_mul, pu', pd, one_mul, mul_one, Equiv.Perm.permMatrix,
    PEquiv.toMatrix_apply]
  by_cases hij : π i = j
  · simp [Equiv.toPEquiv_apply, hij]
  · simp [Equiv.toPEquiv_apply, hij]

/-- **K-T, three distinct masses in each.** -/
theorem kt_no_mixing_distinct (Mu Md Uu Ud : Matrix (Fin 3) (Fin 3) ℂ) (du dd : Fin 3 → ℂ)
    (hu : Commutes Mu) (hd : Commutes Md)
    (Hu : Diagonalises Uu (Mu * star Mu) du) (Hd : Diagonalises Ud (Md * star Md) dd)
    (iu : Function.Injective du) (id : Function.Injective dd) :
    ∃ (π : Equiv.Perm (Fin 3)) (φ χ : Fin 3 → ℂ), (∀ i, ‖φ i‖ = 1) ∧ (∀ i, ‖χ i‖ = 1) ∧
      star Uu * Ud = diagonal φ * π.permMatrix ℂ * diagonal χ ∧
      ∀ i j, ‖(star Uu * Ud) i j‖ = if π i = j then 1 else 0 :=
  blocks_distinct (kt_no_mixing Mu Md Uu Ud du dd hu hd Hu Hd) iu id

/-- **Inside a degenerate block any rotation is allowed**: a unitary that joins only states of equal mass takes mass
    states to mass states. -/
theorem rotation_is_free {U H R : Matrix n n ℂ} {d : n → ℂ} (h : Diagonalises U H d)
    (hR : R ∈ unitaryGroup n ℂ) (hc : R * diagonal d = diagonal d * R) : Diagonalises (U * R) H d := by
  refine ⟨mul_mem h.1 hR, ?_⟩
  calc _ = star R * (star U * H * U) * R := by rw [star_mul]; simp only [mul_assoc]
    _ = star R * (R * diagonal d) := by rw [h.2, hc, mul_assoc]
    _ = _ := by rw [← mul_assoc, mem_unitaryGroup_iff'.1 hR, one_mul]

/-- One read for both words: the squares are proportional, and the masses are listed in one order. -/
theorem mixing_one_read {Uu Ud H : Matrix n n ℂ} {d : n → ℂ} {c : ℂ} (hc : c ≠ 0)
    (Hu : Diagonalises Uu H d) (Hd : Diagonalises Ud (c • H) (c • d)) :
    (star Uu * Ud) * diagonal d = diagonal d * (star Uu * Ud) ∧ Diagonalises Uu (c • H) (c • d) := by
  have h2 : H * Ud = Ud * diagonal d := by
    have h := diagonalises_mul Hd
    rw [diagonal_smul, Matrix.smul_mul, Matrix.mul_smul] at h
    exact smul_right_injective _ hc h
  refine ⟨?_, Hu.1, ?_⟩
  · rw [mul_assoc, ← h2, ← mul_assoc, ← mul_assoc, ← Hu.2]
    calc _ = star Uu * H * (Uu * star Uu) * Ud := by rw [mem_unitaryGroup_iff.1 Hu.1, mul_one]
      _ = _ := by simp only [mul_assoc]
  · rw [Matrix.mul_smul, Matrix.smul_mul, Hu.2, diagonal_smul]

theorem rate_smul (c Γ : ℂ) (l : ℕ) : Locks.rate (c * Γ) l = c • Locks.rate Γ l := by
  ext a b
  simp only [Locks.rate, Matrix.of_apply, Matrix.smul_apply, smul_eq_mul]
  ring

/-- The Hermitian square of a class read is the class read of the squared strength. -/
theorem rate_square (Γ : ℂ) (l : ℕ) :
    Locks.rate Γ l * star (Locks.rate Γ l) = Locks.rate (Γ * star Γ) l := by
  ext a c
  rw [Matrix.mul_apply]
  have hs : ∀ k : ℕ, star (Locks.omega ^ k) = Locks.omega ^ (2 * k) := by
    intro k
    rw [star_pow, Complex.star_def, PlaceMove.star_omega, ← pow_mul]
  have e : ∀ b : Fin 3, Locks.rate Γ l a b * star (Locks.rate Γ l) b c
      = Γ * star Γ / 9 * Locks.omega ^ (l * a.val) * Locks.omega ^ (2 * l * c.val) := by
    intro b
    have h1 : Locks.omega ^ (2 * l * b.val) * Locks.omega ^ (2 * (2 * l * b.val)) = 1 := by
      rw [← pow_add, show 2 * l * b.val + 2 * (2 * l * b.val) = 3 * (2 * l * b.val) by ring, pow_mul,
        Locks.omega_cube, one_pow]
    rw [star_apply]
    simp only [Locks.rate, Matrix.of_apply, star_mul', star_div₀, hs]
    rw [show 2 * (l * c.val) = 2 * l * c.val by ring, show star (3 : ℂ) = 3 from by simp]
    linear_combination (Γ * star Γ / 9 * Locks.omega ^ (l * a.val) * Locks.omega ^ (2 * l * c.val)) * h1
  rw [Finset.sum_congr rfl fun b _ => e b, Finset.sum_const, Finset.card_univ, Fintype.card_fin]
  simp only [Locks.rate, Matrix.of_apply, nsmul_eq_mul]
  push_cast
  ring

/-- **The heavy state is the read's class.** The class states diagonalise the class read `Locks.rate Γ l`: the squared
    mass is `|Γ|²` on the class `l` and zero on the other two. So the hypotheses of `kt_no_mixing` and
    `kt_one_read` are met. -/
theorem classFrame_diagonalises (Γ : ℂ) (l : Fin 3) :
    Diagonalises classFrame (Locks.rate Γ l.val * star (Locks.rate Γ l.val)) (Pi.single l (Γ * star Γ)) := by
  refine ⟨classFrame_unitary, ?_⟩
  rw [rate_square]
  have h : Locks.rate (Γ * star Γ) l.val * classFrame = classFrame * diagonal (Pi.single l (Γ * star Γ)) := by
    ext a m
    rw [mul_diagonal, Matrix.mul_apply]
    have e : ∑ b, Locks.rate (Γ * star Γ) l.val a b * classFrame b m
        = ((Real.sqrt 3 : ℝ) : ℂ)⁻¹ * (Locks.rate (Γ * star Γ) l.val *ᵥ classVec m.val) a := by
      rw [mulVec, dotProduct, Finset.mul_sum]
      exact Finset.sum_congr rfl fun b _ => by simp only [classFrame, Matrix.of_apply]; ring
    rw [e]
    by_cases hm : m = l
    · subst hm
      have h1 : (Locks.rate (Γ * star Γ) m.val *ᵥ classVec m.val) a = Γ * star Γ * classVec m.val a :=
        congrFun (Locks.rate_class_vector (Γ * star Γ) m.val) a
      rw [Pi.single_eq_same, h1]
      simp only [classFrame, Matrix.of_apply]
      ring
    · have hne : m.val % 3 ≠ l.val % 3 := by
        rw [Nat.mod_eq_of_lt m.isLt, Nat.mod_eq_of_lt l.isLt]
        exact fun h => hm (Fin.ext h)
      have h1 : (Locks.rate (Γ * star Γ) l.val *ᵥ classVec m.val) a = 0 :=
        congrFun (PlaceMove.moved_read_takes_nothing (Γ * star Γ) m.val l.val hne) a
      rw [Pi.single_eq_of_ne hm, mul_zero, h1, mul_zero]
  rw [mul_assoc, h, ← mul_assoc, classFrame_star_mul, one_mul]

/-- **K-T, one read.** The up and the down words read by one read, on one class `l`, at any two strengths, the heavy
    state of each listed at the place `i₀`. The mixing matrix leaves the heavy state alone, up to a phase, and
    rotates inside the light pair only; and the up words' mass states are mass states of the down matrix, so with
    one choice of states for both the mixing matrix is the identity. -/
theorem kt_one_read (Γu Γd : ℂ) (hΓu : Γu ≠ 0) (hΓd : Γd ≠ 0) (l : ℕ) (i₀ : Fin 3)
    (Uu Ud : Matrix (Fin 3) (Fin 3) ℂ)
    (Hu : Diagonalises Uu (Locks.rate Γu l * star (Locks.rate Γu l)) (Pi.single i₀ (Γu * star Γu)))
    (Hd : Diagonalises Ud (Locks.rate Γd l * star (Locks.rate Γd l)) (Pi.single i₀ (Γd * star Γd))) :
    (∀ j, j ≠ i₀ → (star Uu * Ud) i₀ j = 0 ∧ (star Uu * Ud) j i₀ = 0) ∧
    ‖(star Uu * Ud) i₀ i₀‖ = 1 ∧
    Diagonalises Uu (Locks.rate Γd l * star (Locks.rate Γd l)) (Pi.single i₀ (Γd * star Γd)) ∧
    star Uu * Uu = 1 := by
  have nu : Γu * star Γu ≠ 0 := mul_ne_zero hΓu (star_ne_zero.2 hΓu)
  have nd : Γd * star Γd ≠ 0 := mul_ne_zero hΓd (star_ne_zero.2 hΓd)
  set c : ℂ := Γd * star Γd / (Γu * star Γu) with hc
  have hc0 : c ≠ 0 := div_ne_zero nd nu
  have hcu : c * (Γu * star Γu) = Γd * star Γd := div_mul_cancel₀ _ nu
  have e1 : Locks.rate Γd l * star (Locks.rate Γd l) = c • (Locks.rate Γu l * star (Locks.rate Γu l)) := by
    rw [rate_square, rate_square, ← rate_smul, hcu]
  have e2 : (Pi.single i₀ (Γd * star Γd) : Fin 3 → ℂ) = c • Pi.single i₀ (Γu * star Γu) := by
    rw [← Pi.single_smul, smul_eq_mul, hcu]
  rw [e1, e2] at Hd ⊢
  obtain ⟨hV, hU⟩ := mixing_one_read hc0 Hu Hd
  have hent := (commutes_diagonal_iff _ _).1 hV
  have hz : ∀ j, j ≠ i₀ → (star Uu * Ud) i₀ j = 0 ∧ (star Uu * Ud) j i₀ = 0 := by
    intro j hj
    constructor
    · by_contra h
      have := hent i₀ j h
      rw [Pi.single_eq_same, Pi.single_eq_of_ne hj] at this
      exact nu this
    · by_contra h
      have := hent j i₀ h
      rw [Pi.single_eq_same, Pi.single_eq_of_ne hj] at this
      exact nu this.symm
  refine ⟨hz, ?_, hU, mem_unitaryGroup_iff'.1 Hu.1⟩
  have hVU : star Uu * Ud ∈ unitaryGroup (Fin 3) ℂ := mul_mem (Unitary.star_mem Hu.1) Hd.1
  have h1 := congrFun (congrFun (mem_unitaryGroup_iff.1 hVU) i₀) i₀
  rw [Matrix.mul_apply, Finset.sum_eq_single i₀ (fun j _ hj => by rw [(hz j hj).1, zero_mul])
    (fun h => absurd (Finset.mem_univ _) h), one_apply_eq, star_apply, Complex.star_def, Complex.mul_conj] at h1
  have h2 : Complex.normSq ((star Uu * Ud) i₀ i₀) = 1 := by exact_mod_cast h1
  rw [Complex.normSq_eq_norm_sq] at h2
  exact (pow_eq_one_iff_of_nonneg (norm_nonneg _) (by norm_num)).1 h2

/-! ## (iii) What mixing needs -/

/-- The hop by `h`: every site's amplitude is carried `h` along. -/
def hop (h : Site) : Site → Site → ℂ := fun x y => if x = y + h then 1 else 0

theorem halfSum_add (y h : Site) : halfSum (y + h) - halfSum y = halfSum h := by
  simp only [halfSum, Pi.add_apply]
  ring

theorem hop_ne_zero_iff (h x y : Site) : hop h x y ≠ 0 ↔ x = y + h := by
  unfold hop
  split_ifs with e <;> simp [e]

/-- **A hop is class-diagonal exactly when it changes `x₁ + x₂ + x₃` by a multiple of three half-cells.** -/
theorem hop_classDiagonal_iff (h : Site) : ClassDiagonal (hop h) ↔ (3 : ℤ) ∣ halfSum h := by
  constructor
  · intro H
    have := (cls_eq_iff _ _).1 (H (0 + h) 0 ((hop_ne_zero_iff h _ _).2 rfl))
    rwa [halfSum_add] at this
  · intro H x y hK
    rw [(hop_ne_zero_iff h x y).1 hK, cls_eq_iff, halfSum_add]
    exact H

/-- **It keeps the fine shift exactly when by a multiple of three cells.** -/
theorem hop_commutesFine_iff (h : Site) : CommutesFine (hop h) ↔ (6 : ℤ) ∣ halfSum h := by
  rw [commutesFine_iff]
  constructor
  · intro H
    have := H (0 + h) 0 ((hop_ne_zero_iff h _ _).2 rfl)
    rwa [halfSum_add] at this
  · intro H x y hK
    rw [(hop_ne_zero_iff h x y).1 hK, halfSum_add]
    exact H

/-- **K-T, from the sites.** Two class-diagonal operators' mass matrices between class states give no mixing. -/
theorem kt_from_sites (Ku Kd : Site → Site → ℂ) (hKu : ClassDiagonal Ku) (hKd : ClassDiagonal Kd)
    (eu fu ed fd : Fin 3 → Site →₀ ℂ) (heu : OnClasses eu) (hfu : OnClasses fu) (hed : OnClasses ed)
    (hfd : OnClasses fd) (Uu Ud : Matrix (Fin 3) (Fin 3) ℂ) (du dd : Fin 3 → ℂ)
    (Hu : Diagonalises Uu (massMatrix Ku eu fu * star (massMatrix Ku eu fu)) du)
    (Hd : Diagonalises Ud (massMatrix Kd ed fd * star (massMatrix Kd ed fd)) dd) :
    PermutationUpToBlocks (star Uu * Ud) du dd := by
  obtain ⟨mu, hmu⟩ := massMatrix_diagonal Ku hKu eu fu heu hfu
  obtain ⟨md, hmd⟩ := massMatrix_diagonal Kd hKd ed fd hed hfd
  rw [hmu, diagonal_square] at Hu
  rw [hmd, diagonal_square] at Hd
  exact mixing_of_diagonal Hu Hd

/-- **Mixing needs a hop that is not class-diagonal.** If the mixing matrix is not a permutation up to rotations
    inside degenerate blocks, one of the two operators joins two sites whose `x₁ + x₂ + x₃` differ by a number of
    half-cells that is not a multiple of three. -/
theorem kt_mixing_needs_hop (Ku Kd : Site → Site → ℂ)
    (eu fu ed fd : Fin 3 → Site →₀ ℂ) (heu : OnClasses eu) (hfu : OnClasses fu) (hed : OnClasses ed)
    (hfd : OnClasses fd) (Uu Ud : Matrix (Fin 3) (Fin 3) ℂ) (du dd : Fin 3 → ℂ)
    (Hu : Diagonalises Uu (massMatrix Ku eu fu * star (massMatrix Ku eu fu)) du)
    (Hd : Diagonalises Ud (massMatrix Kd ed fd * star (massMatrix Kd ed fd)) dd)
    (hmix : ¬ PermutationUpToBlocks (star Uu * Ud) du dd) :
    ∃ x y : Site, (Ku x y ≠ 0 ∨ Kd x y ≠ 0) ∧ ¬ (3 : ℤ) ∣ halfSum x - halfSum y := by
  by_contra hno
  push Not at hno
  apply hmix
  exact kt_from_sites Ku Kd (fun x y h => (cls_eq_iff x y).2 (hno x y (Or.inl h)))
    (fun x y h => (cls_eq_iff x y).2 (hno x y (Or.inr h))) eu fu ed fd heu hfu hed hfd Uu Ud du dd Hu Hd

end

end CIRISHolon.KTNoMixing
