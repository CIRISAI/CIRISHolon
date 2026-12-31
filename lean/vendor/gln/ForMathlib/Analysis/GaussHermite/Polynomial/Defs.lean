module

public import Mathlib.Algebra.Order.Archimedean.Real.Basic
public import Mathlib.RingTheory.Polynomial.Hermite.Basic

@[expose] public section

open Polynomial

namespace Science.GaussHermite

noncomputable def He (n : ℕ) : ℝ[X] := (hermite n).map (Int.castRingHom ℝ)

end Science.GaussHermite
