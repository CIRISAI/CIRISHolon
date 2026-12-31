module

public import ForMathlib.Algebra.CampbellHausdorff.Defs

public section

namespace Science.CampbellHausdorff

theorem rightBracket_cons {L : Type*} [Zero L] [Bracket L L] (c : L) {l : List L}
    (hl : l ≠ []) : rightBracket (c :: l) = ⁅c, rightBracket l⁆ := by
  cases l with
  | nil => exact absurd rfl hl
  | cons b l => rfl

variable {𝕜 L : Type*} [Field 𝕜] [CharZero 𝕜] [LieRing L] [LieAlgebra 𝕜 L]

theorem rightBracket_replicate_succ (c : L) (s : ℕ) :
    rightBracket (List.replicate (s + 1) c) = if s = 0 then c else 0 := by
  induction s with
  | zero => rfl
  | succ s ih =>
    rw [List.replicate_succ, rightBracket_cons _ (by simp), ih]
    split_ifs <;> simp_all

end Science.CampbellHausdorff
