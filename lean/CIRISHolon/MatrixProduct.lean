/-
CIRISHolon.MatrixProduct: a product of matrices stays a product of matrices.

Mathlib has two default instances for `*` between matrices of different shapes, both at priority 100: `Matrix`'s own
(`Mathlib/Data/Matrix/Mul.lean`) and `CStarMatrix`'s (`Mathlib/Analysis/CStarAlgebra/CStarMatrix.lean`), which is the
later of the two. Where a file imports all of Mathlib and an operand's dimensions are implicit, the later one is taken:
a product of two `Matrix` terms is then elaborated with `CStarMatrix`'s multiplication. The two are equal by `rfl`, but
they are different terms, and `rw` and `simp` do not see through the difference.

This module puts `Matrix`'s own instance first, as it was when the library was written (Mathlib of December 2024 had
no `CStarMatrix`). It changes no statement: it keeps the statements that multiply matrices saying what they said.
Import it in a file that imports all of Mathlib and multiplies matrices whose dimensions are implicit.
-/
import Mathlib.Data.Matrix.Mul

attribute [default_instance 101] Matrix.instHMulOfFintypeOfMulOfAddCommMonoid
