/-
CIRISHolon.NuLoop: the direction of the looping, `n . v`, as the weak read off the corners; and the nodes' handedness.

The frame's quaternion is `U = s - i v . sigma` with, in the full angles (`conformance/unify/lorentz3c_runs/geometry/NODES.md`,
finding 1, proved there by algebra), `s = c0 c1 c2` and `v = (c1 c2 s0, c2 s1, s2)`, `c_a = cos k_a`, `s_a = sin k_a`. The read
projects on its axis `n`; the oriented quantity is `n . v`, the odd part read along the read's axis.

PROVED.
  * `v_mirror`          The mirror `k1 -> -k1` (the walk's CPT, `TravelCPT.travel_transpose`; the map from the third row to
                        the fourth) sends `v = (v0, v1, v2)` to `(v0, -v1, v2)`: only the middle component is odd.
  * `dot_mirror`        So `n . v` is odd under the mirror for `n = e_1` (the middle axis) and even for every `n` with
                        `n_1 = 0`, the spin axes step 4's CPT keeps (`NuMember`: a CPT-kept read has `n_y = 0`).
  * `rows_middle`       Along the middle axis: fast row `+- sin (pi/8)`, period-3-or-6 row `+- sqrt 2 / 2` (with `+`, against
                        `-`), rest row `0`.
  * `rows_colour`       Along colour's axis (times `sqrt 3`): fast `+- sin (pi/8)`; period-3-or-6 `1/2 + sqrt 2 / 2 > 0` (with)
                        and `1/2 - sqrt 2 / 2 < 0` (against); rest `1`.
  * `table_not_a_sign`  The table's lightest (fast, against) and third (period 3 or 6, with) have opposite signs of `n . v`
                        on both axes: no sign of the looping selects the table's three.
  * `node_sum`, `node_sum_by_sector`, `corner_hand_vs_parity`
                        The 36 nodes' handedness `sign det (d v_i / d k_j)` (host arithmetic, `nu_loop/nodes.mjs`): they
                        add to `0`, and to `0` separately at quasi-energy `0` and at `pi`; at the eight corners the
                        handedness is `+1` for at most one `pi` and `-1` for two or three, while the record's parity is the
                        number of `pi`s mod 2: corners of equal parity carry opposite handedness, so the second weak bit is
                        not a function of the handedness, nor the handedness of the bit.

VERDICT. The looping's direction along the middle axis is the one oriented quantity that tells a member from its mirror,
and it is odd only along that axis; along any CPT-kept spin axis it is even. Its sign puts the heavy state and the third on
one side and the lightest and the fourth on the other: it does not give the table, under either sign. The record does not hold
the sentence "the weak read of a pattern is the sign of `n . v`".
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic

namespace CIRISHolon.NuLoop

/-- The frame's odd part in the full angles (`NODES.md`, finding 1). -/
noncomputable def vF (k0 k1 k2 : ℝ) : Fin 3 → ℝ :=
  ![Real.cos k1 * Real.cos k2 * Real.sin k0, Real.cos k2 * Real.sin k1, Real.sin k2]

noncomputable def dot (n v : Fin 3 → ℝ) : ℝ := n 0 * v 0 + n 1 * v 1 + n 2 * v 2

theorem v_mirror (k0 k1 k2 : ℝ) :
    vF k0 (-k1) k2 0 = vF k0 k1 k2 0 ∧ vF k0 (-k1) k2 1 = -vF k0 k1 k2 1 ∧ vF k0 (-k1) k2 2 = vF k0 k1 k2 2 := by
  simp [vF, Real.cos_neg, Real.sin_neg]

theorem dot_mirror (k0 k1 k2 : ℝ) (n : Fin 3 → ℝ) :
    dot n (vF k0 (-k1) k2) = dot n (vF k0 k1 k2) - 2 * n 1 * vF k0 k1 k2 1 := by
  obtain ⟨h0, h1, h2⟩ := v_mirror k0 k1 k2
  simp only [dot, h0, h1, h2]; ring

theorem dot_mirror_kept (k0 k1 k2 : ℝ) (n : Fin 3 → ℝ) (hn : n 1 = 0) :
    dot n (vF k0 (-k1) k2) = dot n (vF k0 k1 k2) := by
  rw [dot_mirror, hn]; ring

/-- The middle axis and colour's axis (unnormalised). -/
def eMid : Fin 3 → ℝ := ![0, 1, 0]
def eCol : Fin 3 → ℝ := ![1, 1, 1]

theorem rows_middle (s : ℝ) (hs : s = 1 ∨ s = -1) (k : ℝ) :
    dot eMid (vF 0 (s * (Real.pi / 8)) 0) = s * Real.sin (Real.pi / 8) ∧
    dot eMid (vF (Real.pi / 4) (s * (Real.pi / 4)) 0) = s * (Real.sqrt 2 / 2) ∧
    dot eMid (vF (Real.pi / 2) k (Real.pi / 2)) = 0 := by
  refine ⟨?_, ?_, ?_⟩ <;>
  rcases hs with rfl | rfl <;>
  simp [dot, eMid, vF, Real.cos_neg, Real.sin_neg, Real.sin_pi_div_four, Real.cos_pi_div_two]

theorem rows_colour (s : ℝ) (hs : s = 1 ∨ s = -1) (k : ℝ) :
    dot eCol (vF 0 (s * (Real.pi / 8)) 0) = s * Real.sin (Real.pi / 8) ∧
    dot eCol (vF (Real.pi / 4) (s * (Real.pi / 4)) 0) = 1 / 2 + s * (Real.sqrt 2 / 2) ∧
    dot eCol (vF (Real.pi / 2) k (Real.pi / 2)) = 1 := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  refine ⟨?_, ?_, ?_⟩
  · rcases hs with rfl | rfl <;> simp [dot, eCol, vF, Real.sin_neg]
  · rcases hs with rfl | rfl <;>
    · simp only [dot, eCol, vF, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
        Matrix.tail_cons, one_mul, neg_one_mul, Real.cos_neg, Real.sin_neg, Real.cos_zero, Real.sin_zero,
        Real.cos_pi_div_four, Real.sin_pi_div_four]
      nlinarith [h2]
  · simp [dot, eCol, vF, Real.cos_pi_div_two, Real.sin_pi_div_two]

/-- **No sign of the looping selects the table.** The lightest (fast, against) and the third (period 3 or 6, with) read
    opposite signs along the middle axis and along colour's axis. -/
theorem table_not_a_sign :
    dot eMid (vF 0 (-1 * (Real.pi / 8)) 0) < 0 ∧ 0 < dot eMid (vF (Real.pi / 4) (1 * (Real.pi / 4)) 0) ∧
    dot eCol (vF 0 (-1 * (Real.pi / 8)) 0) < 0 ∧ 0 < dot eCol (vF (Real.pi / 4) (1 * (Real.pi / 4)) 0) := by
  have hs8 : 0 < Real.sin (Real.pi / 8) := Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith [Real.pi_pos])
  have hs2 : 0 < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  obtain ⟨a1, a2, _⟩ := rows_middle (-1) (Or.inr rfl) 0
  obtain ⟨b1, b2, _⟩ := rows_middle 1 (Or.inl rfl) 0
  obtain ⟨c1, _, _⟩ := rows_colour (-1) (Or.inr rfl) 0
  obtain ⟨_, d2, _⟩ := rows_colour 1 (Or.inl rfl) 0
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [a1]; linarith
  · rw [b2]; linarith
  · rw [c1]; linarith
  · rw [d2]; linarith

/-! ## The nodes' handedness (host arithmetic, `conformance/unify/nu_loop/nodes.mjs`) -/

/-- The 36 nodes in `NODES.md`'s order: origin; axes `n pi/3`, `n = 1, 2, 4, 5`, on axes 0, 1, 2; the seven corners other
    than the origin; the eight `(+-pi/2)^3`; the eight off-axis. Each: (value of `U`, `sign det (d v_i / d k_j)`). -/
def nodes : List (ℤ × ℤ) :=
  [(1, 1),
   (-1, -1), (1, 1), (1, 1), (-1, -1), (-1, -1), (1, 1), (1, 1), (-1, -1), (-1, -1), (1, 1), (1, 1), (-1, -1),
   (-1, 1), (-1, 1), (1, -1), (-1, 1), (1, -1), (1, -1), (-1, -1),
   (1, -1), (-1, -1), (-1, -1), (1, -1), (-1, -1), (1, -1), (1, -1), (-1, -1),
   (-1, 1), (-1, 1), (-1, 1), (-1, 1), (-1, 1), (-1, 1), (-1, 1), (-1, 1)]

theorem node_count : nodes.length = 36 := by decide

/-- **The handedness adds to zero.** -/
theorem node_sum : (nodes.map Prod.snd).sum = 0 := by decide

/-- **And to zero in each quasi-energy sector**, `U = +1` and `U = -1`. -/
theorem node_sum_by_sector :
    ((nodes.filter (fun p => p.1 = 1)).map Prod.snd).sum = 0 ∧
    ((nodes.filter (fun p => p.1 = -1)).map Prod.snd).sum = 0 := by decide

/-- The eight corners: (number of `pi`s, handedness). -/
def corners : List (ℕ × ℤ) := [(0, 1), (1, 1), (1, 1), (2, -1), (1, 1), (2, -1), (2, -1), (3, -1)]

/-- **The handedness is not the parity, and the parity is not the handedness.** -/
theorem corner_hand_vs_parity :
    (∃ a ∈ corners, ∃ b ∈ corners, a.1 % 2 = b.1 % 2 ∧ a.2 ≠ b.2) ∧
    (∃ a ∈ corners, ∃ b ∈ corners, a.2 = b.2 ∧ a.1 % 2 ≠ b.1 % 2) := by decide

end CIRISHolon.NuLoop
