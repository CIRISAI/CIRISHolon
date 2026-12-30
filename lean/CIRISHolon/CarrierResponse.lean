/-
CIRISHolon.CarrierResponse: the gauge carrier's static electric constant on the walk, from the act.

THE OBJECT. The cell's `1/alpha_U = 8 pi` is the coupling of one hop's turn on a word: the act's
first-order chance `g t^2` (`ForceWhole.coupling`, `ForceWhole.chance_exact`), fixed by the whole
(`ForceWholeJoin.chain_first_order`, holonomics ruled 2026-12-13). One hop holds no closed path, so the cell's
coupling is the vertex with no loop on it. `GaugeCarryPaid.carry_paid` gives the same coupling at every scale
of `[M*, cell]`.

THE CONVENTION (the spectrum lane's, `conformance/unify/MATCHING_AT_THE_CELL.md`, used as written). At one loop
a field `i` moves the walk's coupling between the cell and a scale `mu` by `(b_i / 2 pi) (L + c_i)`, with
`L = ln (mu a)` (zero at the cell), `b_i` the field's share of the one-loop coefficient and `c_i` its finite
walk constant per unit of `b_i` (the origin cone's ball constant plus a zone remainder common to every field).
The matching to DR-bar is `Delta = (1/2 pi) sum_i b_i kappa_i`, `kappa_i = c_i - c_i^DR`. Grouped per `C_A`
with `sum T = 3 C_A` (`b_U = 0`): the carrier `-11/3`, the gaugino `+2/3` and the chiral fermions `+2`
(together `8/3` at `c_f`), the chiral scalars `+1` at `c_s`.

PROVED.

  * `no_polarisation`   The walk's coupling at two distinct scales equal to the cell's vertex (the act at
                        the cell, the carry at `M*`): the summed coefficient is zero and the summed finite
                        part is zero.
  * `carrier_constant`  In the grouping, the summed finite part zero is
                        `c_V = (8 c_f + 3 c_s) / 11`: the carrier's walk constant is fixed by the words'
                        and partners'.
  * `carrier_carried`   The carrier's walk response is minus the matter's at every scale: its log
                        coefficient `-11/3` and its constant together cancel the matter's.
  * `matching_closed`   With `c_V` so fixed, the matching is
                        `Delta = -(C_A / 2 pi) (-(11/3) c_V^DR + (8/3) c_f^DR + c_s^DR)`: the walk's constants
                        drop out, and so does any shift common to every field.
  * `matching_lane_form` The same, in the lane's form `(C_A / 2 pi)[(8/3)(kappa_f - kappa_V) + (kappa_s - kappa_V)]`.

Credit: the coupling induced by the matter's loops, the carrier with no term of its own, Terazawa, Chikashige
and Akama, Phys. Rev. D 15, 480 (1977) (`PRIOR_ART.md` C70); the scheme constant between a cutoff coupling and
DR-bar as a sum of each field's finite part, the standard matching (`MATCHING_CARRIER_RESULTS.md`).
-/
import Mathlib.Tactic
import Mathlib.Analysis.Real.Pi.Bounds

namespace CIRISHolon.CarrierResponse

/-- The walk's one-loop polarisation from the cell to `L = ln (mu a)`, field by field. -/
def polarisation {ι : Type} (s : Finset ι) (b c : ι → ℝ) (L : ℝ) : ℝ :=
  ∑ i ∈ s, b i * (L + c i)

/-- **No polarisation on the walk.** If the walk's coupling at the cell (`L = 0`) and at a second scale
    `L₁ ≠ 0` is the cell's vertex, the summed coefficient and the summed finite part are both zero. -/
theorem no_polarisation {ι : Type} (s : Finset ι) (b c : ι → ℝ) (L₁ : ℝ) (h₁ : L₁ ≠ 0)
    (hcell : polarisation s b c 0 = 0) (hcarry : polarisation s b c L₁ = 0) :
    ∑ i ∈ s, b i = 0 ∧ ∑ i ∈ s, b i * c i = 0 := by
  unfold polarisation at hcell hcarry
  have e₀ : ∑ i ∈ s, b i * (0 + c i) = ∑ i ∈ s, b i * c i := by
    refine Finset.sum_congr rfl fun i _ => by ring
  have e₁ : ∑ i ∈ s, b i * (L₁ + c i) = L₁ * ∑ i ∈ s, b i + ∑ i ∈ s, b i * c i := by
    rw [Finset.mul_sum, ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun i _ => by ring
  rw [e₀] at hcell
  rw [e₁, hcell, add_zero] at hcarry
  exact ⟨(mul_eq_zero.mp hcarry).resolve_left h₁, hcell⟩

/-- **The grouping per `C_A`.** Carrier `-11/3` at `cV`, the fermions `8/3` at `cf`, the scalars `1` at `cs`;
    the coefficients sum to zero (`b_U = 0`). -/
theorem grouping_sums_zero : -(11 / 3 : ℝ) + 8 / 3 + 1 = 0 := by norm_num

/-- **The carrier's walk constant.** The summed finite part zero is `cV = (8 cf + 3 cs) / 11`. -/
theorem carrier_constant (cV cf cs : ℝ) :
    -(11 / 3) * cV + 8 / 3 * cf + 1 * cs = 0 ↔ cV = (8 * cf + 3 * cs) / 11 := by
  constructor <;> intro h <;> linarith

/-- **The carrier is carried.** With `cV` so fixed, the carrier's response cancels the matter's at every
    scale `L`. -/
theorem carrier_carried (cf cs L : ℝ) :
    -(11 / 3) * (L + (8 * cf + 3 * cs) / 11) = -(8 / 3 * (L + cf) + 1 * (L + cs)) := by ring

/-- **The matching, closed.** With the walk's summed finite part zero, the matching is minus DR-bar's own
    summed finite part; a shift `z` common to every field's walk constant and `z'` to every DR-bar constant
    drops out. -/
theorem matching_closed (CA cf cs cfD csD cVD z z' : ℝ) :
    let cV := (8 * cf + 3 * cs) / 11
    CA / (2 * Real.pi) * (-(11 / 3) * ((cV + z) - (cVD + z')) + 8 / 3 * ((cf + z) - (cfD + z'))
        + 1 * ((cs + z) - (csD + z')))
      = -(CA / (2 * Real.pi)) * (-(11 / 3) * cVD + 8 / 3 * cfD + csD) := by
  intro cV
  simp only [cV]
  ring

/-- **The lane's form.** `(C_A / 2 pi)[(8/3)(kf - kV) + (ks - kV)]` is the same sum. -/
theorem matching_lane_form (CA kV kf ks : ℝ) :
    CA / (2 * Real.pi) * (8 / 3 * (kf - kV) + (ks - kV))
      = CA / (2 * Real.pi) * (-(11 / 3) * kV + 8 / 3 * kf + 1 * ks) := by ring

/-! ## The number, from the record's constants

The walk's ball constants on the origin cone, `c_f = ln 2`, `c_s = 1 + ln 2` (`partner_scale/ORIGIN_CONSTANTS.txt`,
gate G-BALL), and DR-bar's, `c_f^DR = 5/6`, `c_s^DR = 4/3`, `c_V^DR = 14/33` (`MATCHING_CARRIER_RESULTS.md`, from the
static potential's one-loop term and Martin and Vaughn's DR-bar shift). -/

/-- **The carrier's walk constant on the origin cone:** `c_V = ln 2 + 3/11`. -/
theorem carrier_value : (8 * Real.log 2 + 3 * (1 + Real.log 2)) / 11 = Real.log 2 + 3 / 11 := by ring

/-- **The lane's differences:** `kappa_f - kappa_V = -15/22`, `kappa_s - kappa_V = -2/11`, `kappa_s - kappa_f = 1/2`,
    with any shift `z` common to the walk's constants and `z'` to DR-bar's. -/
theorem kappa_differences (z z' : ℝ) :
    let kV := (Real.log 2 + 3 / 11 + z) - (14 / 33 + z')
    let kf := (Real.log 2 + z) - (5 / 6 + z')
    let ks := (1 + Real.log 2 + z) - (4 / 3 + z')
    kf - kV = -15 / 22 ∧ ks - kV = -2 / 11 ∧ ks - kf = 1 / 2 := by
  intro kV kf ks
  simp only [kV, kf, ks]
  refine ⟨by ring, by ring, by ring⟩

/-- **DR-bar's summed constant per `C_A` is `2`.** -/
theorem dr_bracket : -(11 / 3 : ℝ) * (14 / 33) + 8 / 3 * (5 / 6) + 4 / 3 = 2 := by norm_num

/-- **The matching for SO(10), `C_A = 8`:** `Delta = -8 / pi`, between `-2.5465` and `-2.5464`. -/
theorem matching_so10 :
    -((8 : ℝ) / (2 * Real.pi)) * (-(11 / 3) * (14 / 33) + 8 / 3 * (5 / 6) + 4 / 3) = -8 / Real.pi ∧
      -2.5465 < -8 / Real.pi ∧ -8 / Real.pi < -2.5464 := by
  have hp0 := Real.pi_pos
  have h1 := Real.pi_gt_d6
  have h2 := Real.pi_lt_d6
  refine ⟨by field_simp; ring, ?_, ?_⟩
  · rw [neg_div, neg_lt_neg_iff, div_lt_iff₀ hp0]; nlinarith
  · rw [neg_div, neg_lt_neg_iff, lt_div_iff₀ hp0]; nlinarith

/-- **The DR-bar unified coupling at `M*`:** `8 pi - 8 / pi`, between `22.586` and `22.587`. -/
theorem coupling_dr :
    22.586 < 8 * Real.pi - 8 / Real.pi ∧ 8 * Real.pi - 8 / Real.pi < 22.587 := by
  have hp0 := Real.pi_pos
  have h1 := Real.pi_gt_d6
  have h2 := Real.pi_lt_d6
  have hm := matching_so10
  have he : -8 / Real.pi = -(8 / Real.pi) := neg_div _ _
  rw [he] at hm
  constructor <;> linarith [hm.2.1, hm.2.2]

end CIRISHolon.CarrierResponse
