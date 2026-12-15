/-
CIRISHolon.ProtonWall: the proton is stable at tree level behind the wall.

THE ROW. "Proton stability: derived (stable at tree level behind the wall)" (`STEELMAN.md`, the fair table;
floor 14). On the record: one discrete R symmetry, `Z_4^R` with the 16 at charge 1 and the 10 at 0, forbids
the proton's decay through dimension-four and dimension-five operators and is the only one for `N = 3..48`
(`conformance/unify/RCHARGES1_RESULTS.md`); a wall across the fifth direction at the horizon, where the group is
Pati-Salam, removes the colour triplet's zero mode and zeroes the baryon-number-violating vectors where matter
sits (`TRIPLET_C1_STAKE.md`, `TRIPLET_C1_RESULTS.md`: C5 and C4's horizon clause; 3,649 of 3,851 spectra solve).

PROVED.

  Dimension four and five, by `Z_4^R`:
  * `z4r_terms`           With the 16 at `1` and the 10 at `0` (superpotential charge `2`): the Yukawa `16 16 10`
                          and the neutrino operator `16 16 10 10` are allowed; the proton operator `16 16 16 16`,
                          the Higgsino mass `10 10`, and the matter-parity breakers `16 10`, `16 16 16` (which
                          holds `u^c d^c d^c`) and `16 10 10` are forbidden. The same at the 16's other charge, `3`.
  * `z4r_unique`          For every `N ≥ 3` and every integer charges `q`, `h`: if the Yukawa and the neutrino
                          operator are allowed, the Higgsino mass is forbidden, and the SU(3) and SU(2) anomalies
                          agree modulo `eta` (Green-Schwarz), then `N = 4`, `h = 0 mod 4`, `2 q = 2 mod 4`.
                          RCHARGES-1's exhaustive count over `N = 3..48`, as a theorem for every `N`.

  The wall:
  * `parity_counts`       The horizon's parity `P' = diag(-1 x 6, +1 x 4)` on the 10: 6 components odd (the
                          colour triplets), 4 even (the doublets); on the 45: 24 generators odd (the mixed
                          `(6,2,2)`, which carry baryon number to leptons), 21 even (Pati-Salam).
  * `odd_vanishes_on_wall` A field odd under the reflection about the wall is zero on the wall.
  * `kk_zero_mode_iff`    A component's Kaluza-Klein levels `2n`, `2n+1`, `2n+2`: it has a level at zero exactly
                          when it is even at both walls. The triplet, odd at the horizon, has none.
  * `triplet_propagator_zero`  For every truncation of the tower at `n` levels: when the triplet's mass matrix
                          pairs `H` only with `H^c` (the `H H` and `H^c H^c` blocks forbidden by `Z_4^R`), the
                          `(T_H, Tbar_H)` block of its inverse is exactly zero, so triplet exchange gives the
                          dimension-five operator coefficient zero.
  * `proton_tree_level`   **The row**: the four statements together.

THE LINE between Lean and the engine. Lean proves the charge arithmetic, the uniqueness, the parity counts, the
wall's zero and the propagator's zero. The engine's count of the 54 allowed superpotential monomials (none
violating baryon number, `C5 (a)`), the two-loop solve that puts the boundary at `M_c = 7.83e15` GeV with
`M_s / M_c = 1.2765`, and the 3,649 of 3,851 spectra that solve are `engine/crates/holon-unify/src/boundary.rs`'s
(`TRIPLET_C1_RESULTS.md`), named here and not restated.

Credit: the unique `Z_4^R`, Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange (2011),
arXiv:1009.0905; no R symmetry in four-dimensional unified theories, Fallbacher, Ratz and Vaudrevange (2011),
arXiv:1109.4797; the triplet split from the doublet by a boundary parity, Kawamura (2001), hep-ph/0012125, and Hall
and Nomura (2001), hep-ph/0103125; SO(10) to Pati-Salam on one wall, Dermisek and Mafi (2002), hep-ph/0108139.
Convergent findings, reached by the engine's own counts.
-/
import Mathlib.Tactic
import Mathlib.Data.ZMod.Basic
import Mathlib.Data.Matrix.Block
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse

namespace CIRISHolon.ProtonWall

open Matrix

/-! ## 1. Dimension four and five: `Z_4^R` -/

/-- A term made of `a` sixteens and `b` tens is allowed when its `Z_4^R` charge is the superpotential's `2`. -/
def allowed (q h : ZMod 4) (a b : ℕ) : Prop := (a : ZMod 4) * q + (b : ZMod 4) * h = 2

instance (q h : ZMod 4) (a b : ℕ) : Decidable (allowed q h a b) := by
  unfold allowed; infer_instance

/-- **The terms under `Z_4^R`.** At the 16's charge `1` and at `3`, the 10 at `0`: Yukawa and neutrino operator
    allowed; proton operator, Higgsino mass and the three matter-parity breakers forbidden. -/
theorem z4r_terms : ∀ q : ZMod 4, q = 1 ∨ q = 3 →
    allowed q 0 2 1 ∧ allowed q 0 2 2 ∧
      ¬ allowed q 0 4 0 ∧ ¬ allowed q 0 0 2 ∧
      ¬ allowed q 0 1 1 ∧ ¬ allowed q 0 3 0 ∧ ¬ allowed q 0 1 2 := by
  decide

/-- Green-Schwarz's modulus: `N` for odd `N`, `N / 2` for even. -/
def eta (N : ℕ) : ℕ := if N % 2 = 0 then N / 2 else N

/-- The SU(3) anomaly of `Z_N^R` (`RCHARGES1_STAKE.md`, A5): three families of the 16's coloured fermions at
    `q - 1` and the gluino at `1`. -/
def A3 (q : ℤ) : ℤ := 6 * (q - 1) + 3
/-- The SU(2) anomaly: three families, the two Higgsino doublets at `h - 1`, the wino. -/
def A2 (q h : ℤ) : ℤ := 6 * (q - 1) + (h - 1) + 2

theorem eta_dvd (N : ℕ) : eta N ∣ N := by
  unfold eta; split_ifs with h
  · exact Nat.div_dvd_of_dvd (Nat.dvd_of_mod_eq_zero h)
  · exact dvd_rfl

/-- **`Z_4^R` is the only one.** For every `N ≥ 3` and integer charges: the Yukawa `16 16 10` and the neutrino
    operator `16 16 10 10` allowed, the Higgsino mass `10 10` forbidden, and the anomalies universal modulo
    `eta N`, force `N = 4`, `h = 0 mod 4` and `2 q = 2 mod 4`. -/
theorem z4r_unique (N : ℕ) (hN : 3 ≤ N) (q h : ℤ)
    (hY : (N : ℤ) ∣ 2 * q + h - 2) (hW : (N : ℤ) ∣ 2 * q + 2 * h - 2)
    (hH : ¬ (N : ℤ) ∣ 2 * h - 2) (hA : ((eta N : ℕ) : ℤ) ∣ A3 q - A2 q h) :
    N = 4 ∧ (4 : ℤ) ∣ h ∧ (4 : ℤ) ∣ 2 * q - 2 := by
  have hNh : (N : ℤ) ∣ h := by
    have := dvd_sub hW hY; ring_nf at this ⊢; simpa using this
  have hEN : ((eta N : ℕ) : ℤ) ∣ (N : ℤ) := Int.natCast_dvd_natCast.mpr (eta_dvd N)
  have hEh := dvd_trans hEN hNh
  have hdiff : A3 q - A2 q h = 2 - h := by unfold A3 A2; ring
  rw [hdiff] at hA
  have hE2 : ((eta N : ℕ) : ℤ) ∣ 2 := by
    have := dvd_add hA hEh; simpa using this
  have hE2' : eta N ∣ 2 := by exact_mod_cast hE2
  have hle : eta N ≤ 2 := Nat.le_of_dvd (by norm_num) hE2'
  have h4 : N = 4 := by
    unfold eta at hle hE2'
    split_ifs at hle hE2' with hp
    · omega
    · omega
  subst h4
  refine ⟨rfl, by exact_mod_cast hNh, ?_⟩
  have := dvd_sub hY hNh
  push_cast at this ⊢
  have e : 2 * q + h - 2 - h = 2 * q - 2 := by ring
  rwa [e] at this

/-! ## 2. The wall -/

/-- The horizon's parity on the SO(10) vector: `-1` on the six directions of `SO(6)` (the colour triplets),
    `+1` on the four of `SO(4)` (the doublets). `true` is even. -/
def parity (i : Fin 10) : Bool := decide (6 ≤ i.val)

/-- A generator of the 45 is a pair `i < j`; its parity is the product of the two directions'. -/
def genEven (i j : Fin 10) : Bool := parity i == parity j

set_option maxRecDepth 10000 in
/-- **The parity counts.** On the 10: six odd, four even. On the 45: twenty-four odd, twenty-one even; the
    odd ones are exactly the mixed pairs, one direction in `SO(6)` and one in `SO(4)`: the `(6,2,2)`. -/
theorem parity_counts :
    (Finset.univ.filter fun i : Fin 10 => parity i = false).card = 6 ∧
      (Finset.univ.filter fun i : Fin 10 => parity i = true).card = 4 ∧
      (Finset.univ.filter fun p : Fin 10 × Fin 10 => p.1 < p.2 ∧ genEven p.1 p.2 = false).card = 24 ∧
      (Finset.univ.filter fun p : Fin 10 × Fin 10 => p.1 < p.2 ∧ genEven p.1 p.2 = true).card = 21 ∧
      ∀ i j : Fin 10, genEven i j = false ↔ (i.val < 6 ∧ 6 ≤ j.val ∨ 6 ≤ i.val ∧ j.val < 6) := by
  decide

/-- **An odd field is zero on the wall.** If `f (2 a - y) = - f y` for every `y`, the reflection about the wall
    at `a`, then `f a = 0`. -/
theorem odd_vanishes_on_wall (f : ℝ → ℝ) (a : ℝ) (h : ∀ y, f (2 * a - y) = - f y) : f a = 0 := by
  have := h a
  rw [show 2 * a - a = a by ring] at this
  linarith

/-- The Kaluza-Klein level of a component with parities `p` (at `y = 0`) and `p'` (at the horizon), in units of
    `M_c`: `(+,+)` at `2n`, `(+,-)` and `(-,+)` at `2n+1`, `(-,-)` at `2n+2`. -/
def kkLevel (p p' : Bool) (n : ℕ) : ℕ := 2 * n + (if p then 0 else 1) + (if p' then 0 else 1)

/-- **A level at zero exactly when even at both walls.** -/
theorem kk_zero_mode_iff (p p' : Bool) (n : ℕ) : kkLevel p p' n = 0 ↔ (p = true ∧ p' = true ∧ n = 0) := by
  cases p <;> cases p' <;> simp [kkLevel]

/-- The triplet, even at `y = 0` and odd at the horizon, has no level at zero: its lightest is `M_c`. -/
theorem triplet_no_zero_mode (n : ℕ) : 1 ≤ kkLevel true false n := by
  simp [kkLevel]

/-- The `Z_4^R` charges of the 10's two halves: `H` at `0`, `H^c` at `2`, so that `H H^c` carries `2`. -/
theorem triplet_blocks :
    ((0 : ZMod 4) + 2 = 2) ∧ ((0 : ZMod 4) + 0 ≠ 2) ∧ ((2 : ZMod 4) + 2 ≠ 2) ∧
      ((1 : ZMod 4) + 1 + 2 ≠ 2) := by
  decide

/-- **The triplet's propagator element is zero, at every truncation.** With the tower cut at `n` levels, rows
    `(T_H, T^c)` and columns `(Tbar_H, Tbar^c)`, the mass matrix has zero `H H` and `H^c H^c` blocks
    (`triplet_blocks`). If its `H H^c` blocks `A`, `B` are invertible, its inverse is the block matrix with
    `B⁻¹`, `A⁻¹` off the diagonal, and its `(T_H, Tbar_H)` block is zero. -/
theorem triplet_propagator_zero (n : ℕ) (A B : Matrix (Fin n) (Fin n) ℝ)
    (hA : IsUnit A.det) (hB : IsUnit B.det) :
    (fromBlocks 0 A B 0)⁻¹ = fromBlocks 0 B⁻¹ A⁻¹ 0 ∧ ((fromBlocks 0 A B 0)⁻¹).toBlocks₁₁ = 0 := by
  have hmul : fromBlocks 0 A B 0 * fromBlocks 0 B⁻¹ A⁻¹ 0 = (1 : Matrix (Fin n ⊕ Fin n) (Fin n ⊕ Fin n) ℝ) := by
    rw [fromBlocks_multiply]
    simp [Matrix.mul_nonsing_inv _ hA, Matrix.mul_nonsing_inv _ hB, fromBlocks_one]
  have hinv := Matrix.inv_eq_right_inv hmul
  exact ⟨hinv, by rw [hinv, toBlocks_fromBlocks₁₁]⟩

/-! ## 3. The row -/

/-- **The proton at tree level behind the wall.** Dimension four and the direct dimension five forbidden by
    `Z_4^R`, the only R symmetry that keeps the Yukawa and the neutrino operator; the triplet has no zero mode and
    its exchange gives zero at every truncation; the 24 vectors that carry baryon number to leptons are odd at
    the horizon and so zero on the wall where matter sits. -/
theorem proton_tree_level :
    (¬ allowed 1 0 4 0 ∧ ¬ allowed 1 0 1 1 ∧ ¬ allowed 1 0 3 0 ∧ ¬ allowed 1 0 1 2) ∧
    (∀ N : ℕ, 3 ≤ N → ∀ q h : ℤ, (N : ℤ) ∣ 2 * q + h - 2 → (N : ℤ) ∣ 2 * q + 2 * h - 2 →
        ¬ (N : ℤ) ∣ 2 * h - 2 → ((eta N : ℕ) : ℤ) ∣ A3 q - A2 q h → N = 4) ∧
    (∀ n, 1 ≤ kkLevel true false n) ∧
    (∀ (n : ℕ) (A B : Matrix (Fin n) (Fin n) ℝ), IsUnit A.det → IsUnit B.det →
        ((fromBlocks 0 A B 0)⁻¹).toBlocks₁₁ = 0) ∧
    (Finset.univ.filter fun p : Fin 10 × Fin 10 => p.1 < p.2 ∧ genEven p.1 p.2 = false).card = 24 ∧
    (∀ (f : ℝ → ℝ) (a : ℝ), (∀ y, f (2 * a - y) = - f y) → f a = 0) := by
  obtain ⟨_, _, h4, _, h11, h30, h12⟩ := z4r_terms 1 (Or.inl rfl)
  exact ⟨⟨h4, h11, h30, h12⟩, fun N hN q h a b c d => (z4r_unique N hN q h a b c d).1,
    triplet_no_zero_mode, fun n A B hA hB => (triplet_propagator_zero n A B hA hB).2,
    parity_counts.2.2.1, odd_vanishes_on_wall⟩

end CIRISHolon.ProtonWall
