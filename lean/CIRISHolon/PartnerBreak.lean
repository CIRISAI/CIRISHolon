import Mathlib

/-!
# What the record's `Z_4^R` allows of the partners' soft terms (campaigns 87, 88 and 136)

RCHARGES-1 (`conformance/unify/RCHARGES1_RESULTS.md`): the one discrete R symmetry of the frame's unified matter is
`Z_4^R`, the 16 at R-charge 1, the 10 at 0, the superpotential at 2; TRIPLET-C1 keeps it unbroken in the bulk and
on the horizon wall. In an R symmetry the superspace coordinate `θ` carries charge 1, so a gaugino carries 1 and a
chiral multiplet's fermion its scalar's charge minus 1.

The partners' soft terms on the record's boundary (`PartnerScale.finite_boundary`): `A = -M` and the sum of the
three scalar masses squared `σ = M^2`, with `M` the gaugino mass.

Theorems:
* `gaugino_mass_charge`  The gaugino mass `λ λ` carries R-charge 2: forbidden while `Z_4^R` holds.
* `trilinear_charge`     The soft trilinear `A φ_16 φ_16 φ_10` carries 2: forbidden.
* `mu_charge`            The superpotential's `10 10` carries 0, not 2: the Higgsino mass is forbidden (RCHARGES-1 R4).
* `gravitino_charge`     The gravitino mass is the superpotential's value, charge 2: forbidden.
* `boundary_unbroken`    On the record's boundary, `M = 0` forces `A = 0` and `σ = 0`: every soft term of the
                         partners vanishes while `Z_4^R` holds. The partners split from their words only where
                         `Z_4^R` breaks, and the record sets no scale for that breaking.
* `wall_twist`           A twist of the boundary conditions at the wall's scale `M_c = 7.83e15` GeV that put the
                         partners at the `796.62` GeV the measured `alpha_em` fixes would be `1.017e-13` of a turn.
-/

namespace CIRISHolon.PartnerBreak

/-- R-charges in `Z_4`: the superspace coordinate, the gaugino, the scalars of the 16 and the 10, the superpotential. -/
def rTheta : ZMod 4 := 1
def rGaugino : ZMod 4 := 1
def r16 : ZMod 4 := 1
def r10 : ZMod 4 := 0
def rW : ZMod 4 := 2

/-- **The gaugino mass carries R-charge 2.** -/
theorem gaugino_mass_charge : rGaugino + rGaugino = 2 ∧ rGaugino + rGaugino ≠ 0 := by decide

/-- **The soft trilinear of the `16 16 10` vertex carries 2.** -/
theorem trilinear_charge : r16 + r16 + r10 = 2 ∧ r16 + r16 + r10 ≠ 0 := by decide

/-- **The Higgsino mass term `10 10` carries 0 against the superpotential's 2.** -/
theorem mu_charge : r10 + r10 ≠ rW := by decide

/-- **The gravitino mass, the superpotential's value, carries 2.** -/
theorem gravitino_charge : rW ≠ 0 := by decide

/-- **On the record's boundary every soft term vanishes with the gaugino mass.** -/
theorem boundary_unbroken (A M σ : ℝ) (hA : A = -M) (hσ : σ = M ^ 2) (hM : M = 0) : A = 0 ∧ σ = 0 := by
  subst hM; constructor <;> simp_all

/-- **The twist the wall would need.** `796.62 / 7.83e15` lies between `1.017e-13` and `1.018e-13`. -/
theorem wall_twist : (1.017e-13 : ℝ) < 796.62 / 7.83e15 ∧ (796.62 : ℝ) / 7.83e15 < 1.018e-13 := by
  constructor <;> norm_num

end CIRISHolon.PartnerBreak
