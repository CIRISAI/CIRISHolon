/-
CIRISHolon.ReachPrograms: programs of frames, and the NAND tree of every depth.

A program is a list of instructions. An instruction is one frame of the 32-grid, or a pair of frames and the place of
one bit, which picks between them. The value of a program on a word of bits is the product of the frames picked, the
first instruction leftmost. The inverse of a program is the list reversed with every frame replaced by the frame at the
opposite mode. These are the definitions of `conformance/omega/BARRINGTON1_STAKE.md`, "What is computed", and of
`engine/crates/holon-closure/src/frames_exact.rs` (`Instr`, `Parts::inverse`, `leaf`, `and`, `not`, `nand_tree`,
`nand_tree_value`, `run`). The instrument names a frame by its place in a table; here it is named by its mode, and the
inverse mode is `-m` (`gridFrame_neg`).

PROVED.

  1. `run_inverse`          The value of the inverse program is the inverse of the value.
  2. `and_length`, `not_length`   The AND of `P` and `Q` holds each twice and 12 fixed frames. The NOT of `P` adds 3.
  3. `run_and`, `run_not`   With each program returning `c` for true and `1` for false, so do the AND and the NOT. The
                            AND rests on `ReachFrames.commutator_eq`.
  4. `nandTree_length`      For every depth `d`, the NAND tree is `6 * 4^d - 5` frames long.
  5. `nandTree_run`         For every depth `d` and every word, its value is `c` where the tree is true and `1` where it
                            is false.
     `nandTree_decides`     So the value is `c` exactly where the tree is true: `c` is not `1`.

The record ran depths 1 to 5. Here the depth is every natural number, by induction.

LIMITS. The bits pick the frames from outside the walk. The class name `NC^1` is the record's citation (Barrington
1989; Ablayev, Moore and Pollett 2002), and no theorem here names a class.

CREDIT. The construction is Barrington's (1989), on one qubit Ablayev, Moore and Pollett's (2002); the programs are the
record's (BARRINGTON-1).
-/
import CIRISHolon.ReachFrames

namespace CIRISHolon.Reach

open Matrix Complex

/-- One instruction: a fixed frame, or one of two frames picked by the bit at a place
(`pick place frameIfOne frameIfZero`). -/
inductive Instr where
  | fixed (m : Mode)
  | pick (i : ℕ) (m₁ m₀ : Mode)

/-- The mode an instruction applies on a word of bits. -/
def Instr.mode (w : ℕ → Bool) : Instr → Mode
  | .fixed m => m
  | .pick i m₁ m₀ => if w i then m₁ else m₀

/-- The instruction with every frame inverted. A pair keeps its bit. -/
def Instr.inv : Instr → Instr
  | .fixed m => .fixed (-m)
  | .pick i m₁ m₀ => .pick i (-m₁) (-m₀)

/-- A program is a list of instructions. -/
abbrev Program := List Instr

/-- The value of a program on a word: the product of the frames picked, the first leftmost. -/
noncomputable def run (P : Program) (w : ℕ → Bool) : Matrix (Fin 2) (Fin 2) ℂ :=
  (P.map fun i => gridFrame (i.mode w)).prod

/-- The inverse of a program: the list reversed with every frame inverted. -/
def inverse (P : Program) : Program := (P.map Instr.inv).reverse

/-- The leaf at a place: `c` if the bit is 1, and `1`, the frame at `k = 0`, if not. -/
def leaf (i : ℕ) : Program := [.pick i (0, 0, 24) (0, 0, 0)]

/-- `y⁻¹ P y`. -/
def turnA (P : Program) : Program := .fixed (0, 28, 0) :: (P ++ [.fixed (0, 4, 0)])

/-- `x y⁻¹ Q y x⁻¹`. -/
def turnB (Q : Program) : Program :=
  .fixed (0, 0, 2) :: .fixed (0, 28, 0) :: (Q ++ [.fixed (0, 4, 0), .fixed (0, 0, 30)])

/-- The AND of two programs: the four blocks `[y⁻¹ P y] [x y⁻¹ Q y x⁻¹] [y⁻¹ P⁻¹ y] [x y⁻¹ Q⁻¹ y x⁻¹]`. -/
def andOf (P Q : Program) : Program := turnA P ++ turnB Q ++ inverse (turnA P) ++ inverse (turnB Q)

/-- The NOT of a program: `a P c⁻¹ a⁻¹`. -/
def notOf (P : Program) : Program := .fixed (8, 0, 0) :: (P ++ [.fixed (0, 0, 8), .fixed (24, 0, 0)])

/-- The complete binary tree of NAND gates of depth `d` over the bits `lo` to `lo + 2^d - 1`, as a program. -/
def nandTree : ℕ → ℕ → Program
  | 0, lo => leaf lo
  | d + 1, lo => notOf (andOf (nandTree d lo) (nandTree d (lo + 2 ^ d)))

/-- The tree itself, as a truth value. -/
def nandValue : ℕ → ℕ → (ℕ → Bool) → Bool
  | 0, lo, w => w lo
  | d + 1, lo, w => !(nandValue d lo w && nandValue d (lo + 2 ^ d) w)

/-! ## Lengths -/

theorem inverse_length (P : Program) : (inverse P).length = P.length := by simp [inverse]

/-- The inverse of `turnA P` is `y⁻¹ P⁻¹ y`, the third block as the record writes it. -/
theorem inverse_turnA (P : Program) : inverse (turnA P) = turnA (inverse P) := by
  simp only [inverse, turnA, List.map_cons, List.map_append, List.map_nil, List.reverse_cons, List.reverse_append,
    List.reverse_nil, List.nil_append, List.cons_append, Instr.inv]
  rfl

/-- The inverse of `turnB Q` is `x y⁻¹ Q⁻¹ y x⁻¹`, the fourth block as the record writes it. -/
theorem inverse_turnB (Q : Program) : inverse (turnB Q) = turnB (inverse Q) := by
  simp only [inverse, turnB, List.map_cons, List.map_append, List.map_nil, List.reverse_cons, List.reverse_append,
    List.reverse_nil, List.nil_append, List.cons_append, Instr.inv, List.append_assoc]
  rfl

/-- The AND holds each program twice and 12 fixed frames. -/
theorem and_length (P Q : Program) : (andOf P Q).length = 2 * P.length + 2 * Q.length + 12 := by
  simp only [andOf, List.length_append, inverse_length, turnA, turnB, List.length_cons, List.length_nil]; omega

/-- The NOT adds 3 fixed frames. -/
theorem not_length (P : Program) : (notOf P).length = P.length + 3 := by
  simp only [notOf, List.length_append, List.length_cons, List.length_nil]

/-- The count without subtraction. -/
theorem nandTree_length_add (d lo : ℕ) : (nandTree d lo).length + 5 = 6 * 4 ^ d := by
  induction d generalizing lo with
  | zero => rfl
  | succ d ih =>
    rw [nandTree, not_length, and_length, pow_succ]
    have h1 := ih lo
    have h2 := ih (lo + 2 ^ d)
    omega

/-- **The NAND tree of depth `d` is `6 * 4^d - 5` frames long, for every `d`.** -/
theorem nandTree_length (d lo : ℕ) : (nandTree d lo).length = 6 * 4 ^ d - 5 := by
  have := nandTree_length_add d lo
  omega

/-! ## Values -/

theorem run_nil (w : ℕ → Bool) : run [] w = 1 := rfl

theorem run_cons (i : Instr) (P : Program) (w : ℕ → Bool) : run (i :: P) w = gridFrame (i.mode w) * run P w := by
  simp only [run, List.map_cons, List.prod_cons]

theorem run_append (P Q : Program) (w : ℕ → Bool) : run (P ++ Q) w = run P w * run Q w := by
  simp only [run, List.map_append, List.prod_append]

theorem mode_inv (i : Instr) (w : ℕ → Bool) : i.inv.mode w = -i.mode w := by
  cases i with
  | fixed m => rfl
  | pick i m₁ m₀ => simp only [Instr.inv, Instr.mode]; split <;> rfl

/-- **The value of the inverse program is the inverse of the value.** -/
theorem run_inverse (P : Program) (w : ℕ → Bool) : run (inverse P) w = (run P w)⁻¹ := by
  induction P with
  | nil => rw [show inverse [] = [] from rfl, run_nil, inv_one]
  | cons i P ih =>
    rw [show inverse (i :: P) = inverse P ++ [i.inv] by simp only [inverse, List.map_cons, List.reverse_cons],
      run_append, ih, run_cons, run_nil, mul_one, mode_inv, gridFrame_neg, run_cons, Matrix.mul_inv_rev]

/-- Every value of a program is unitary with determinant 1. -/
theorem run_mem_SU (P : Program) (w : ℕ → Bool) : run P w ∈ specialUnitaryGroup (Fin 2) ℂ :=
  Submonoid.list_prod_mem _ fun _ h => by
    obtain ⟨i, -, rfl⟩ := List.mem_map.1 h
    exact gridFrame_mem_SU _

/-- What a program returns for a truth value: `c` for true, `1` for false. -/
noncomputable def ret (v : Bool) : Matrix (Fin 2) (Fin 2) ℂ := if v then c else 1

theorem isUnit_det_a : IsUnit a.det := by rw [(mem_specialUnitaryGroup_iff.1 a_mem_SU).2]; exact isUnit_one
theorem isUnit_det_y : IsUnit y.det := by rw [(mem_specialUnitaryGroup_iff.1 y_mem_SU).2]; exact isUnit_one
theorem isUnit_det_c : IsUnit c.det := by rw [(mem_specialUnitaryGroup_iff.1 c_mem_SU).2]; exact isUnit_one

theorem run_turnA (P : Program) (w : ℕ → Bool) : run (turnA P) w = y⁻¹ * run P w * y := by
  rw [turnA, run_cons, run_append, run_cons, run_nil, mul_one, inverse_modes.2.2.1, mul_assoc]; rfl

theorem run_turnB (Q : Program) (w : ℕ → Bool) : run (turnB Q) w = x * (y⁻¹ * run Q w * y) * x⁻¹ := by
  rw [turnB, run_cons, run_cons, run_append, run_cons, run_cons, run_nil, mul_one, inverse_modes.2.2.1,
    inverse_modes.2.1]
  simp only [mul_assoc]; rfl

/-- `y⁻¹ c y = a`. -/
theorem y_conj_c : y⁻¹ * c * y = a := by
  rw [← c_conj]
  calc _ = y⁻¹ * y * a * (y⁻¹ * y) := by simp only [mul_assoc]
    _ = a := by rw [nonsing_inv_mul _ isUnit_det_y, one_mul, mul_one]

/-- `y⁻¹ v y` is `a` for the value of true and `1` for the value of false. -/
theorem y_conj_ret (v : Bool) : y⁻¹ * ret v * y = if v then a else 1 := by
  cases v
  · simp only [ret, Bool.false_eq_true, ite_false, mul_one, nonsing_inv_mul _ isUnit_det_y]
  · simp only [ret, ite_true, y_conj_c]

/-- **The AND of two programs returns the AND of what they return.** -/
theorem run_and (P Q : Program) (w : ℕ → Bool) (p q : Bool) (hP : run P w = ret p) (hQ : run Q w = ret q) :
    run (andOf P Q) w = ret (p && q) := by
  rw [andOf, run_append, run_append, run_append, run_inverse, run_inverse, run_turnA, run_turnB, hP, hQ, y_conj_ret,
    y_conj_ret]
  have hx : x * x⁻¹ = 1 := mul_nonsing_inv _ isUnit_det_x
  have ha : a * a⁻¹ = 1 := mul_nonsing_inv _ isUnit_det_a
  have hb : b * b⁻¹ = 1 := by rw [b_inv_neg, mul_neg, b_sq, neg_neg]
  cases p <;> cases q <;> simp only [Bool.false_eq_true, ite_false, ite_true, mul_one, one_mul, hx, inv_one, ha, ret,
    Bool.and_self, Bool.and_false, Bool.and_true]
  · exact hb
  · exact commutator_eq

/-- **The NOT of a program returns the NOT of what it returns.** -/
theorem run_not (P : Program) (w : ℕ → Bool) (p : Bool) (hP : run P w = ret p) : run (notOf P) w = ret (!p) := by
  have hc : c * c⁻¹ = 1 := mul_nonsing_inv _ isUnit_det_c
  have ha : a * a⁻¹ = 1 := mul_nonsing_inv _ isUnit_det_a
  have h : run (notOf P) w = a * run P w * c⁻¹ * a⁻¹ := by
    rw [notOf, run_cons, run_append, run_cons, run_cons, run_nil, mul_one, inverse_modes.1, inverse_modes.2.2.2]
    simp only [mul_assoc]; rfl
  rw [h, hP]
  cases p
  · simp only [ret, Bool.false_eq_true, ite_false, mul_one, Bool.not_false, ite_true]
    rw [← a_conj_c]
    calc _ = (a * a) * c * (a⁻¹ * a⁻¹) := by simp only [mul_assoc]
      _ = c := by rw [a_inv_neg, neg_mul_neg, a_sq, mul_neg, mul_one, neg_mul, one_mul, neg_neg]
  · simp only [ret, ite_true, Bool.not_true, Bool.false_eq_true, ite_false]
    rw [mul_assoc a c, hc, mul_one, ha]

/-- **The NAND tree of every depth returns `c` where the tree is true and `1` where it is false, on every word.** -/
theorem nandTree_run (d lo : ℕ) (w : ℕ → Bool) : run (nandTree d lo) w = ret (nandValue d lo w) := by
  induction d generalizing lo with
  | zero =>
    rw [nandTree, leaf, run_cons, run_nil, mul_one, nandValue, ret, Instr.mode]
    split
    · rfl
    · exact gridFrame_zero
  | succ d ih => exact run_not _ _ _ (run_and _ _ _ _ _ (ih lo) (ih (lo + 2 ^ d)))

/-- So the value is `c` exactly where the tree is true. -/
theorem nandTree_decides (d lo : ℕ) (w : ℕ → Bool) : run (nandTree d lo) w = c ↔ nandValue d lo w = true := by
  rw [nandTree_run, ret]
  split
  · simp_all
  · simpa [*] using c_ne.1.symm

end CIRISHolon.Reach
