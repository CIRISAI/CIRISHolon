/-
S5a's step: what the lanes can and cannot buy (SPEC_S5 Amendment 12 item 5).

Standalone: no import, checked by `lean S5_STEP_BOUND.lean` on leanprover/lean4:v4.14.0, the project's toolchain.
It is not part of `lean/CIRISHolon` and proves nothing about floating point.

The cost model, stated so that it can be wrong: a UNIT is one issue of a division or a square root, scalar or
`f64x2`; a `v128` instruction carries at most two independent evaluations. The theorems count units. They say
nothing about the time of a unit, of a branch or of a store: `S5_RESULTS.md` holds the measurement, which found
the pair test, not the square roots, to be the largest cost.
-/
namespace S5Step

/-- The evaluations a schedule carries: the sum of its blocks' sizes. -/
def total : List (List Nat) → Nat
  | [] => 0
  | b :: bs => b.length + total bs

/-- A schedule whose blocks hold at most `w` evaluations carries at most `w` times its number of blocks. -/
theorem total_le (w : Nat) (bs : List (List Nat)) (h : ∀ b ∈ bs, b.length ≤ w) :
    total bs ≤ w * bs.length := by
  induction bs with
  | nil => simp [total]
  | cons b bs ih =>
    have hb : b.length ≤ w := h b (List.mem_cons_self _ _)
    have ht : total bs ≤ w * bs.length := ih (fun c hc => h c (List.mem_cons_of_mem _ hc))
    have hs : w * (bs.length + 1) = w * bs.length + w := Nat.mul_succ w bs.length
    simp only [total, List.length_cons]
    rw [hs]
    omega

/-- THE NINE SITE PAIRS: no schedule of two-lane units evaluates nine site pairs in fewer than five units. -/
theorem nine_site_pairs_need_five (bs : List (List Nat)) (h : ∀ b ∈ bs, b.length ≤ 2)
    (h9 : total bs = 9) : 5 ≤ bs.length := by
  have := total_le 2 bs h
  omega

/-- The schedule of Amendment 12's scratch reading: the oxygens alone, then four units of two (site pair
`3 a + b`). It meets the bound, so five is the optimum of this model. -/
def nineSchedule : List (List Nat) := [[0], [1, 2], [3, 6], [4, 5], [7, 8]]

theorem nineSchedule_carries_nine : total nineSchedule = 9 := rfl
theorem nineSchedule_has_five : nineSchedule.length = 5 := rfl
theorem nineSchedule_two_lanes : ∀ b ∈ nineSchedule, b.length ≤ 2 := by decide

/-- Amendment 11 item 3's schedule (b = 0 alone for each a, the two hydrogens of j as lanes): six units, one
over the optimum. -/
def elevenSchedule : List (List Nat) := [[0], [1, 2], [3], [4, 5], [6], [7, 8]]
theorem elevenSchedule_has_six : elevenSchedule.length = 6 := rfl

/-- THE TRAVEL: `n` molecules on two lanes need at least `n / 2` units a constraint, rounded up. -/
theorem travel_bound (n : Nat) (bs : List (List Nat)) (h : ∀ b ∈ bs, b.length ≤ 2)
    (hn : total bs = n) : (n + 1) / 2 ≤ bs.length := by
  have := total_le 2 bs h
  omega

/-- 144 molecules: 72 units, which `$m_travel2` uses. -/
theorem travel_144 (bs : List (List Nat)) (h : ∀ b ∈ bs, b.length ≤ 2) (hn : total bs = 144) :
    72 ≤ bs.length := by
  have := travel_bound 144 bs h hn
  omega

/-- THE PAIR TEST: row `i` of `n` molecules tests `n - 1 - i` pairs; two a unit, the last alone when odd. -/
def rowUnits (m : Nat) : Nat := (m + 1) / 2

def scalarTests : Nat → Nat
  | 0 => 0
  | m + 1 => m + scalarTests m

def laneUnits : Nat → Nat
  | 0 => 0
  | m + 1 => rowUnits m + laneUnits m

/-- A pass tests n (n - 1) / 2 pairs; for 144 molecules, 10,296. -/
theorem scalar_closed (n : Nat) : 2 * scalarTests n + n = n * n := by
  induction n with
  | zero => rfl
  | succ m ih =>
    have h : (m + 1) * (m + 1) = m * m + m + m + 1 := by
      rw [Nat.succ_mul, Nat.mul_succ]; omega
    simp only [scalarTests]
    omega
theorem scalar_tests_144 : scalarTests 144 = 10296 := by
  have := scalar_closed 144
  omega
set_option maxRecDepth 100000 in
/-- On two lanes, row by row: 5,184 units, 36 over half of 10,296 (the 72 rows of odd length end alone). -/
theorem lane_units_144 : laneUnits 144 = 5184 := by decide

/-- No row can do better than `rowUnits`: the row schedule is optimal row by row. -/
theorem row_bound (m : Nat) (bs : List (List Nat)) (h : ∀ b ∈ bs, b.length ≤ 2) (hm : total bs = m) :
    rowUnits m ≤ bs.length := by
  have := total_le 2 bs h
  unfold rowUnits
  omega

end S5Step
