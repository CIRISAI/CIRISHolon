/-
CIRISHolon.ConeCount: which counts of the beat's cones give light no logarithm.

Light's one-loop response on the beat carries a logarithm, the sum over the beat's 36 nodes of each node's
electric weight less its magnetic weight, over `12 pi^2` (`conformance/unify/HAND1_AMEND1.md`). The 36 nodes fall
in ten orbits of the cube's symmetry (`lorentz3c_runs/geometry/NODES.md`). A count is a choice of which orbits'
cones are counted.

PROVED:

  * `origin_cancels`     The origin's cone, `V = I`: electric `+1`, magnetic `+1`. Its share is exactly zero.
  * `corners_cancel`, `corners_weights`
                         The eight corners `(±π/2)^3`, `V = I / 3`: the four with product positive weigh `+3`,
                         `+1/3` each and the four with product negative `-3`, `-1/3`. Together exactly zero.
  * `all_36`             The record's per-orbit shares (`W`, in units of `1e-4`, from `HAND1_AMEND1.md`'s table)
                         add to the record's `-218.5695`, which is `L = -1.845477` times `12 pi^2`.
  * `zero_counts`        Of the 1,024 counts, exactly four give a zero sum: none, the origin, the eight corners,
                         and the origin with the eight corners.
  * `nearest_nonzero`    Every other count is at least `220` from zero in these units (`0.0022` in `L`).
  * `exclusion_certified` For any orbit weights within the table's rounding of the record's (each orbit within
                         `count` units of `1e-4`), every count other than the four is not zero: the
                         exclusion does not rest on the decimals.
  * `ninety_excluded`    The electron's price computed on the GPU, `0.0205139`, is not `1.845477 / 90`: they
                         differ by more than `8e-6`.
-/
import Mathlib.Tactic

namespace CIRISHolon.ConeCount

/-- A node whose velocity matrix is `c` times the identity, with sign `s`: `G = c^2 I`, `|det V| = c^3`.
Its electric weight `s G_jj / |det V|` and magnetic weight `s (G_jj G_aa - G_ja^2) / |det V|`. -/
def nodeE (c s : ℚ) : ℚ := s * c ^ 2 / c ^ 3
def nodeB (c s : ℚ) : ℚ := s * (c ^ 2 * c ^ 2 - 0 ^ 2) / c ^ 3

theorem nodeE_eq (c s : ℚ) (hc : c ≠ 0) : nodeE c s = s / c := by
  unfold nodeE; field_simp; ring

theorem nodeB_eq (c s : ℚ) (hc : c ≠ 0) : nodeB c s = s * c := by
  unfold nodeB; field_simp; ring

/-- **The origin's cone cancels exactly.** At the origin `V = I` and `s = +1` (`NODES.md`; the record's
`|det V| = 1`, `tr G = 3`). -/
theorem origin_cancels : nodeE 1 1 - nodeB 1 1 = 0 := by
  rw [nodeE_eq _ _ one_ne_zero, nodeB_eq _ _ one_ne_zero]; norm_num

/-- **The eight corners cancel exactly.** At each corner `(±π/2)^3` every frame is `-i S_c sigma_c`, so
`V = I / 3` (the record's `|det V| = 1/27`, `tr G = 1/3`), and `s` is the product of the signs: four `+1`, four
`-1`. -/
theorem corners_cancel :
    4 * (nodeE (1/3) 1 - nodeB (1/3) 1) + 4 * (nodeE (1/3) (-1) - nodeB (1/3) (-1)) = 0 := by
  rw [nodeE_eq _ _ (by norm_num), nodeB_eq _ _ (by norm_num), nodeE_eq _ _ (by norm_num),
    nodeB_eq _ _ (by norm_num)]
  norm_num

/-- The corners' weights are the record's `+3`, `+1/3` and `-3`, `-1/3`. -/
theorem corners_weights :
    nodeE (1/3) 1 = 3 ∧ nodeB (1/3) 1 = 1/3 ∧ nodeE (1/3) (-1) = -3 ∧ nodeB (1/3) (-1) = -1/3 := by
  refine ⟨?_, ?_, ?_, ?_⟩ <;> norm_num [nodeE, nodeB]

/-- The orbits: 0 the origin, 1 `(±π/3) e_a`, 2 `(±2π/3) e_a`, 3 `π e_a`, 4 `(π,π,0)`, 5 `(π,π,π)`,
6 the corners with product positive, 7 those with product negative, 8 the orbit at `θ = 0.2121 π`,
9 the orbit at `π - θ`. -/
def W : Fin 10 → ℤ
  | 0 => 0
  | 1 => -1439718
  | 2 => 157500
  | 3 => -88890
  | 4 => 80001
  | 5 => -26667
  | 6 => 106668
  | 7 => -106668
  | 8 => -767528
  | 9 => -100388

/-- A count, written as ten bits: bit `i` set means orbit `i`'s cones are counted. Its share. -/
def share (n : ℕ) : ℤ := ∑ i : Fin 10, if n.testBit i then W i else 0

/-- All 36 cones give the record's sum. -/
theorem all_36 : share 1023 = -2185690 := by decide

set_option maxRecDepth 100000 in
/-- **The counts with no logarithm.** Of the 1,024 counts, the zero sums are none (`0`), the origin (`1`),
the eight corners (`64 + 128 = 192`) and the origin with the corners (`193`). -/
theorem zero_counts : ∀ n < 1024, (share n = 0 ↔ n = 0 ∨ n = 1 ∨ n = 192 ∨ n = 193) := by
  decide

set_option maxRecDepth 100000 in
/-- **Every other count is far from zero.** -/
theorem nearest_nonzero : ∀ n < 1024, share n ≠ 0 → 220 ≤ |share n| := by
  decide

/-- The nodes in each orbit. -/
def count : Fin 10 → ℤ
  | 0 => 1 | 1 => 6 | 2 => 6 | 3 => 3 | 4 => 3 | 5 => 1 | 6 => 4 | 7 => 4 | 8 => 4 | 9 => 4

theorem count_36 : ∑ i : Fin 10, count i = 36 := by decide

/-- The share of a count for any orbit weights `w`. -/
def shareW (w : Fin 10 → ℤ) (n : ℕ) : ℤ := ∑ i : Fin 10, if n.testBit i then w i else 0

theorem shareW_W (n : ℕ) : shareW W n = share n := rfl

/-- **The exclusion holds for any weights within the table's rounding.** Each node's electric and magnetic weights
are printed to four decimals (`logs_from_nodes.txt`), so each orbit's share is within `count i` units of `1e-4`
of `W i`. For every such `w`, every count other than the four is not zero. -/
theorem exclusion_certified (w : Fin 10 → ℤ) (hw : ∀ i, |w i - W i| ≤ count i) :
    ∀ n < 1024, ¬ (n = 0 ∨ n = 1 ∨ n = 192 ∨ n = 193) → shareW w n ≠ 0 := by
  intro n hn hnot h0
  have hz : share n ≠ 0 := fun h => hnot ((zero_counts n hn).mp h)
  have hfar := nearest_nonzero n hn hz
  have hdiff : |shareW w n - share n| ≤ 36 := by
    rw [← shareW_W, shareW, shareW, ← Finset.sum_sub_distrib]
    calc |∑ i : Fin 10, ((if n.testBit i then w i else 0) - if n.testBit i then W i else 0)|
        ≤ ∑ i : Fin 10, |(if n.testBit i then w i else 0) - if n.testBit i then W i else 0| :=
          Finset.abs_sum_le_sum_abs _ _
      _ ≤ ∑ i : Fin 10, count i := by
          apply Finset.sum_le_sum
          intro i _
          split_ifs
          · exact hw i
          · simp only [sub_self, abs_zero]
            have := hw i
            exact le_trans (abs_nonneg _) this
      _ = 36 := count_36
  rw [h0, zero_sub, abs_neg] at hdiff
  linarith

/-- **The ninety is excluded at the computed resolution.** -/
theorem ninety_excluded : (8 : ℚ) / 1000000 < 205139 / 10000000 - 1845477 / 1000000 / 90 := by norm_num

end CIRISHolon.ConeCount
