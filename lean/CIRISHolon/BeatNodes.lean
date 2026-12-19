/-
CIRISHolon.BeatNodes: the beat's 36 wells, the finite part of chain link 13 (`ConeCount.count_36`).

What `ConeCount.count_36` counts: the nodes of the beat, the momenta where the beat `P = HeldPatterns.beatTurn k`
is `±1`, sorted in ten orbits of `T_d` (`conformance/unify/lorentz3c_runs/geometry/NODES.md`; original paper 3,
Proposition p:nodes). Before this file the 36 and the orbit sizes were typed into `ConeCount.count`.

PROVED, from the walk's definitions:

  * `orbit_sizes`        the ten orbit lists (`orbitCodes`) have the sizes of `ConeCount.count`: 1, 6, 6, 3, 3, 1,
                         4, 4, 4, 4.
  * `nodes_36`           together they are 36 momenta, pairwise distinct, every coordinate in `(-π, π]`, so 36
                         distinct points of the zone.
  * `node_value`         at each, the beat's half-trace is the orbit's sign (`+1` at 14, `-1` at 22), computed from
                         `BeatTrace.beat_half_trace`.
  * `nodes_are_nodes`    so at each of the 36 the beat is `±1`: its vector part vanishes.
  * `signs_14_22`        14 nodes with `P = +1`, 22 with `P = -1`.
  * `count_36_is_nodes`  `ConeCount.count_36`'s sum is the number of these nodes.

The off-axis orbits use `θ = arcsin ((√5 - 1)/2)`, where `sin θ = cos² θ`.

OWED (computed, not proved here): that the beat has no other node. The record's argument is a primary
decomposition over `ℚ` (Singular, `primdecGTZ`: 26 zero-dimensional primes with 36 real points, one curve with no
real point) and two point searches. That the ten lists are single `T_d`-orbits is not stated here either.
-/
import CIRISHolon.BeatTrace
import CIRISHolon.ConeCount
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Inverse
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds

namespace CIRISHolon.BeatNodes

open CIRISHolon.StraightLine CIRISHolon.HeldPatterns CIRISHolon.BeatTrace Real

noncomputable section

/-- `t = (√5 - 1)/2 = sin θ`. -/
def tg : ℝ := (Real.sqrt 5 - 1) / 2

/-- `θ = arcsin t`, `0.2121 π`. -/
def theta : ℝ := Real.arcsin tg

theorem sqrt5_facts : 2 < Real.sqrt 5 ∧ Real.sqrt 5 < 3 ∧ Real.sqrt 5 ^ 2 = 5 := by
  have h := Real.sq_sqrt (show (0 : ℝ) ≤ 5 by norm_num)
  have h0 := Real.sqrt_nonneg 5
  refine ⟨by nlinarith, by nlinarith, h⟩

theorem tg_quad : tg ^ 2 + tg - 1 = 0 := by
  obtain ⟨_, _, h⟩ := sqrt5_facts
  unfold tg; nlinarith

theorem tg_pos : 0 < tg := by obtain ⟨h, _, _⟩ := sqrt5_facts; unfold tg; linarith
theorem tg_lt_one : tg < 1 := by obtain ⟨_, h, _⟩ := sqrt5_facts; unfold tg; linarith

theorem sin_theta : Real.sin theta = tg := Real.sin_arcsin (by linarith [tg_pos]) tg_lt_one.le

/-- `c = cos θ`, with `c² = t`. -/
def cg : ℝ := Real.cos theta

theorem cg_sq : cg ^ 2 = tg := by
  unfold cg
  have := Real.sin_sq_add_cos_sq theta
  rw [sin_theta] at this
  have := tg_quad
  linarith

theorem theta_pos : 0 < theta := Real.arcsin_pos.mpr tg_pos

theorem theta_lt : theta < π / 3 := by
  by_contra h
  push_neg at h
  have hle : Real.sin (π / 3) ≤ Real.sin theta :=
    Real.sin_le_sin_of_le_of_le_pi_div_two (by linarith [pi_pos]) (Real.arcsin_le_pi_div_two _) h
  rw [sin_pi_div_three, sin_theta] at hle
  obtain ⟨_, _, h5⟩ := sqrt5_facts
  have h3 := Real.sq_sqrt (show (0 : ℝ) ≤ 3 by norm_num)
  have h3' := Real.sqrt_nonneg 3
  have h5' := Real.sqrt_nonneg 5
  unfold tg at hle
  nlinarith

/-- The twelve coordinate values of the nodes, in increasing order. -/
def vals : Fin 12 → ℝ
  | 0 => -(π - theta) | 1 => -(2 * π / 3) | 2 => -(π / 2) | 3 => -(π / 3) | 4 => -theta | 5 => 0
  | 6 => theta | 7 => π / 3 | 8 => π / 2 | 9 => 2 * π / 3 | 10 => π - theta | 11 => π

theorem vals_strictMono : StrictMono vals := by
  have hp := pi_pos
  have h0 := theta_pos
  have h1 := theta_lt
  refine Fin.strictMono_iff_lt_succ.mpr ?_
  intro i
  fin_cases i <;> simp only [Fin.castSucc_mk, Fin.succ_mk, Fin.mk_one, Fin.zero_eta] <;>
    simp [vals] <;> linarith

theorem vals_injective : Function.Injective vals := vals_strictMono.injective

theorem vals_zone (i : Fin 12) : -π < vals i ∧ vals i ≤ π := by
  have hp := pi_pos
  have h0 := theta_pos
  have h1 := theta_lt
  fin_cases i <;> simp [vals] <;> (try constructor) <;> linarith

/-- Their cosines. -/
def cosv : Fin 12 → ℝ
  | 0 => -cg | 1 => -(1 / 2) | 2 => 0 | 3 => 1 / 2 | 4 => cg | 5 => 1
  | 6 => cg | 7 => 1 / 2 | 8 => 0 | 9 => -(1 / 2) | 10 => -cg | 11 => -1

/-- Their sines. -/
def sinv : Fin 12 → ℝ
  | 0 => -tg | 1 => -(Real.sqrt 3 / 2) | 2 => -1 | 3 => -(Real.sqrt 3 / 2) | 4 => -tg | 5 => 0
  | 6 => tg | 7 => Real.sqrt 3 / 2 | 8 => 1 | 9 => Real.sqrt 3 / 2 | 10 => tg | 11 => 0

theorem cos_two_pi_three : Real.cos (2 * π / 3) = -(1 / 2) := by
  have : 2 * π / 3 = π - π / 3 := by ring
  rw [this, cos_pi_sub, cos_pi_div_three]

theorem sin_two_pi_three : Real.sin (2 * π / 3) = Real.sqrt 3 / 2 := by
  have : 2 * π / 3 = π - π / 3 := by ring
  rw [this, sin_pi_sub, sin_pi_div_three]

theorem cos_vals (i : Fin 12) : Real.cos (vals i) = cosv i := by
  fin_cases i <;> simp [vals, cosv, cg, cos_pi_sub, cos_two_pi_three]

theorem sin_vals (i : Fin 12) : Real.sin (vals i) = sinv i := by
  fin_cases i <;> simp [vals, sinv, sin_theta, sin_pi_sub, sin_two_pi_three]

/-- A node's code: the indices of its three coordinates. -/
abbrev Code := Fin 12 × Fin 12 × Fin 12

/-- The momentum of a code. -/
def mom (n : Code) : Axis → ℝ := ![vals n.1, vals n.2.1, vals n.2.2]

theorem mom_injective : Function.Injective mom := by
  intro n m h
  have h0 := congrFun h 0
  have h1 := congrFun h 1
  have h2 := congrFun h 2
  simp [mom] at h0 h1 h2
  obtain ⟨a, b, c⟩ := n
  obtain ⟨a', b', c'⟩ := m
  simp only at h0 h1 h2
  rw [vals_injective h0, vals_injective h1, vals_injective h2]

/-- The half-trace in the cosines and the product of sines. -/
def H (c0 c1 c2 τ : ℝ) : ℝ :=
  (c0 * c1 * c2) ^ 3 - (c0 * c1 * c2) * (1 - c0 * c1 * c2) *
    ((c0 + c1 + c2) + ((c0 + c1 + c2) ^ 2 - (c0 ^ 2 + c1 ^ 2 + c2 ^ 2)) / 2)
    + τ * (1 - c0 * c1 * c2) ^ 2

theorem halfTrace_mom (n : Code) :
    halfTrace (mom n) = H (cosv n.1) (cosv n.2.1) (cosv n.2.2) (sinv n.1 * sinv n.2.1 * sinv n.2.2) := by
  simp only [halfTrace, gam, tau, e1, e2, Fin.prod_univ_three, Fin.sum_univ_three, mom,
    Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons,
    cos_vals, sin_vals, H]

/-- The ten orbits, as codes: 0 the origin, 1 `(±π/3) e_a`, 2 `(±2π/3) e_a`, 3 `π e_a`, 4 `(π, π, 0)`,
5 `(π, π, π)`, 6 the corners `(±π/2)³` with product positive, 7 with product negative, 8 `ε θ`, 9 `ε (π - θ)`,
`ε₀ ε₁ ε₂ = -1` (the order of `ConeCount.W`). -/
def orbitCodes : Fin 10 → List Code
  | 0 => [(5, 5, 5)]
  | 1 => [(7, 5, 5), (3, 5, 5), (5, 7, 5), (5, 3, 5), (5, 5, 7), (5, 5, 3)]
  | 2 => [(9, 5, 5), (1, 5, 5), (5, 9, 5), (5, 1, 5), (5, 5, 9), (5, 5, 1)]
  | 3 => [(11, 5, 5), (5, 11, 5), (5, 5, 11)]
  | 4 => [(11, 11, 5), (11, 5, 11), (5, 11, 11)]
  | 5 => [(11, 11, 11)]
  | 6 => [(8, 8, 8), (8, 2, 2), (2, 8, 2), (2, 2, 8)]
  | 7 => [(2, 2, 2), (2, 8, 8), (8, 2, 8), (8, 8, 2)]
  | 8 => [(4, 4, 4), (4, 6, 6), (6, 4, 6), (6, 6, 4)]
  | 9 => [(0, 0, 0), (0, 10, 10), (10, 0, 10), (10, 10, 0)]

/-- The beat's value at each orbit. -/
def orbitSign : Fin 10 → ℝ
  | 0 => 1 | 1 => -1 | 2 => 1 | 3 => -1 | 4 => 1 | 5 => -1 | 6 => 1 | 7 => -1 | 8 => -1 | 9 => -1

/-- All 36 codes. -/
def nodeCodes : List Code := (List.finRange 10).flatMap orbitCodes

/-- **The orbit sizes are `ConeCount.count`.** -/
theorem orbit_sizes (i : Fin 10) : ((orbitCodes i).length : ℤ) = ConeCount.count i := by
  fin_cases i <;> rfl

/-- **36 distinct momenta of the zone.** -/
theorem nodes_36 :
    (nodeCodes.map mom).length = 36 ∧ (nodeCodes.map mom).Nodup ∧
    ∀ k ∈ nodeCodes.map mom, ∀ a : Axis, -π < k a ∧ k a ≤ π := by
  refine ⟨by decide, (List.nodup_map_iff mom_injective).mpr (by decide), ?_⟩
  intro k hk a
  obtain ⟨n, _, rfl⟩ := List.mem_map.mp hk
  fin_cases a <;> simp [mom] <;> exact vals_zone _

/-- **The beat's half-trace at each node is its orbit's sign.** -/
theorem node_value (i : Fin 10) : ∀ n ∈ orbitCodes i, halfTrace (mom n) = orbitSign i := by
  have hc : cg ^ 2 = tg := cg_sq
  have ht : tg ^ 2 + tg - 1 = 0 := tg_quad
  fin_cases i <;> simp only [orbitCodes, List.mem_cons, List.mem_singleton, forall_eq_or_imp, forall_eq,
    List.not_mem_nil, false_imp_iff, imp_false, implies_true, and_true] <;>
    simp only [halfTrace_mom, H, cosv, sinv, orbitSign] <;> (repeat' apply And.intro)
  all_goals first
    | (norm_num <;> done)
    | linear_combination (cg ^ 7 + 3 * cg ^ 6 + cg ^ 5 * tg + 3 * cg ^ 5 - cg ^ 4 * tg ^ 3 + 3 * cg ^ 4 * tg + cg ^ 3 * tg ^ 2 + 3 * cg ^ 3 * tg - 3 * cg ^ 3 - cg ^ 2 * tg ^ 4 + 3 * cg ^ 2 * tg ^ 2 - 3 * cg ^ 2 + 3 * cg * tg ^ 3 + 3 * cg * tg ^ 2 - 3 * cg * tg - tg ^ 5 + 3 * tg ^ 3 - 3 * tg) * hc + (3 * cg * tg ^ 2 - tg ^ 4 + tg ^ 3 + tg ^ 2 - tg - 1) * ht
    | linear_combination (-cg ^ 7 + 3 * cg ^ 6 - cg ^ 5 * tg - 3 * cg ^ 5 - cg ^ 4 * tg ^ 3 + 3 * cg ^ 4 * tg - cg ^ 3 * tg ^ 2 - 3 * cg ^ 3 * tg + 3 * cg ^ 3 - cg ^ 2 * tg ^ 4 + 3 * cg ^ 2 * tg ^ 2 - 3 * cg ^ 2 - 3 * cg * tg ^ 3 - 3 * cg * tg ^ 2 + 3 * cg * tg - tg ^ 5 + 3 * tg ^ 3 - 3 * tg) * hc + (-3 * cg * tg ^ 2 - tg ^ 4 + tg ^ 3 + tg ^ 2 - tg - 1) * ht

/-- **At each of the 36 the beat is `±1`**: its vector part vanishes. -/
theorem nodes_are_nodes (i : Fin 10) (n : Code) (hn : n ∈ orbitCodes i) :
    (beatTurn (mom n)).i = 0 ∧ (beatTurn (mom n)).j = 0 ∧ (beatTurn (mom n)).k = 0 := by
  have hre : (beatTurn (mom n)).re ^ 2 = 1 := by
    rw [beat_half_trace, node_value i n hn]
    fin_cases i <;> norm_num [orbitSign]
  have hN : tnormSq (beatTurn (mom n)) = 1 := tnormSq_wave _ _
  simp only [tnormSq] at hN
  have h0 : (beatTurn (mom n)).i ^ 2 + (beatTurn (mom n)).j ^ 2 + (beatTurn (mom n)).k ^ 2 = 0 := by
    linarith
  have hi := sq_nonneg (beatTurn (mom n)).i
  have hj := sq_nonneg (beatTurn (mom n)).j
  have hk := sq_nonneg (beatTurn (mom n)).k
  refine ⟨pow_eq_zero_iff (n := 2) (by norm_num) |>.mp (by linarith),
    pow_eq_zero_iff (n := 2) (by norm_num) |>.mp (by linarith),
    pow_eq_zero_iff (n := 2) (by norm_num) |>.mp (by linarith)⟩

/-- The orbits where the beat is `+1`. -/
def orbitPlus : Fin 10 → Bool
  | 0 => true | 2 => true | 4 => true | 6 => true | _ => false

theorem orbitSign_eq (i : Fin 10) : orbitSign i = if orbitPlus i then 1 else -1 := by
  fin_cases i <;> rfl

/-- **14 nodes with `P = +1` and 22 with `P = -1`.** -/
theorem signs_14_22 :
    (((List.finRange 10).filter fun i => orbitPlus i).map fun i => (orbitCodes i).length).sum = 14 ∧
    (((List.finRange 10).filter fun i => !orbitPlus i).map fun i => (orbitCodes i).length).sum = 22 := by
  decide

/-- **Link 13's count from the walk**: `ConeCount.count_36` sums the sizes of these ten lists of nodes. -/
theorem count_36_is_nodes : (∑ i : Fin 10, ConeCount.count i) = ((nodeCodes.map mom).length : ℤ) := by
  rw [ConeCount.count_36, nodes_36.1]; rfl

end

end CIRISHolon.BeatNodes
