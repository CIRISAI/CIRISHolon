/-
CIRISHolon.BeatNodesComplete: the beat has no node outside the 36 of `BeatNodes` (chain link 13, Theorem 2.13;
Identification 3.8's node table, task B12a).

`BeatNodes` proves that the 36 listed momenta are nodes (`P = ±1`). This file proves the converse: every momentum of
the zone `(-π, π]³` at which the beat's vector part vanishes is one of the 36 (`nodes_complete`), so the node set of
the beat in the zone is exactly the 36 (`nodes_iff`).

The route, all algebra:

  1. `pair_re`: for unit quaternions with `A (B C) = ε`, the real parts of `A B`, `B C` and `C A` are `ε` times the
     real part of the third factor.
  2. Applied to the beat's three frames (`HeldPatterns.wave_frame_*_full`, `beatTurn_eq_frames`), whose real parts are
     all `γ = c₀ c₁ c₂` and whose vector parts `v₀, v₁, v₂` are explicit: `γ² - v_r · v_s = ε γ` for the three pairs.
     With `s² = 1 - c²` the three dot products are polynomials `E01`, `E12`, `E20` in the cosines alone (`node_eqs`).
  3. The system `E01 = E12 = E20 = γ² - ε γ` on `[-1, 1]³` has finitely many solutions, found from a lex Groebner
     basis whose elements are derived here by `linear_combination` with explicit cofactors (`csys_plus`: 8 cosine
     triples at `ε = 1`; `csys_minus`: 10 at `ε = -1`).
  4. Each cosine fixes its coordinate up to sign in the zone; the sign choices that are not among the 36 are excluded
     by the half-trace (`BeatTrace.beat_half_trace`), which there takes the wrong value.

No `sorry`, no new axiom, no `native_decide`. The Groebner cofactors were computed offline (sympy, linear algebra over
`ℚ`); Lean checks each identity by `ring`.
-/
import CIRISHolon.BeatNodes

namespace CIRISHolon.BeatNodesComplete

open CIRISHolon.StraightLine CIRISHolon.HeldPatterns CIRISHolon.BeatTrace CIRISHolon.BeatNodes Real

noncomputable section

/-! ## 1. Three unit quaternions whose product is a sign -/

/-- **Pairwise real parts.** If `A`, `B`, `C` are unit turns and `A (B C) = ε`, then `re (A B) = ε re C`,
    `re (B C) = ε re A` and `re (C A) = ε re B`. -/
theorem pair_re (A B C : Turn) (ε : ℝ) (hA : tnormSq A = 1) (hB : tnormSq B = 1) (hC : tnormSq C = 1)
    (hP : tmul A (tmul B C) = ⟨ε, 0, 0, 0⟩) :
    (tmul A B).re = ε * C.re ∧ (tmul B C).re = ε * A.re ∧ (tmul C A).re = ε * B.re := by
  obtain ⟨a0, a1, a2, a3⟩ := A
  obtain ⟨b0, b1, b2, b3⟩ := B
  obtain ⟨c0, c1, c2, c3⟩ := C
  simp only [tmul, tnormSq, Turn.mk.injEq] at hP hA hB hC ⊢
  obtain ⟨h0, h1, h2, h3⟩ := hP
  refine ⟨?_, ?_, ?_⟩
  · linear_combination (-(a0 * b0 - a1 * b1 - a2 * b2 - a3 * b3)) * hC + c0 * h0 + c1 * h1 + c2 * h2 + c3 * h3
  · linear_combination (-(b0 * c0 - b1 * c1 - b2 * c2 - b3 * c3)) * hA + a0 * h0 + a1 * h1 + a2 * h2 + a3 * h3
  · linear_combination
      (-(c0 * a0 - c1 * a1 - c2 * a2 - c3 * a3) * (b0 ^ 2 + b1 ^ 2 + b2 ^ 2 + b3 ^ 2) + ε * b0) * hA
      - (c0 * a0 - c1 * a1 - c2 * a2 - c3 * a3) * hB
      + (b0 * (a0 ^ 2 + a1 ^ 2 + a2 ^ 2 + a3 ^ 2)) * h0
      + (a0^2*b1 + 2*a0*a2*b3 - 2*a0*a3*b2 + a1^2*b1 + 2*a1*a2*b2 + 2*a1*a3*b3 - a2^2*b1 - a3^2*b1) * h1
      + (a0^2*b2 - 2*a0*a1*b3 + 2*a0*a3*b1 - a1^2*b2 + 2*a1*a2*b1 + a2^2*b2 + 2*a2*a3*b3 - a3^2*b2) * h2
      + (a0^2*b3 + 2*a0*a1*b2 - 2*a0*a2*b1 - a1^2*b3 + 2*a1*a3*b1 - a2^2*b3 + 2*a2*a3*b2 + a3^2*b3) * h3

/-! ## 2. The node equations in the cosines -/

/-- `v₁ · v₀` with `s² = 1 - c²`. -/
def E01 (a b c : ℝ) : ℝ := b * c * (1 - a ^ 2) + a * c ^ 2 * (1 - b ^ 2) + a * (1 - c ^ 2)
/-- `v₂ · v₁` with `s² = 1 - c²`. -/
def E12 (a b c : ℝ) : ℝ := b * (1 - a ^ 2) + a * c * (1 - b ^ 2) + a ^ 2 * b * (1 - c ^ 2)
/-- `v₀ · v₂` with `s² = 1 - c²`. -/
def E20 (a b c : ℝ) : ℝ := b ^ 2 * c * (1 - a ^ 2) + c * (1 - b ^ 2) + a * b * (1 - c ^ 2)

/-- **At a node the three dot products are `γ² - ε γ`**, with `ε = ±1` the beat's value. -/
theorem node_eqs (k : Axis → ℝ)
    (hv : (beatTurn k).i = 0 ∧ (beatTurn k).j = 0 ∧ (beatTurn k).k = 0) :
    ((beatTurn k).re = 1 ∨ (beatTurn k).re = -1) ∧
    (let a := Real.cos (k 0); let b := Real.cos (k 1); let c := Real.cos (k 2);
      E01 a b c = (a * b * c) ^ 2 - (beatTurn k).re * (a * b * c) ∧
      E12 a b c = (a * b * c) ^ 2 - (beatTurn k).re * (a * b * c) ∧
      E20 a b c = (a * b * c) ^ 2 - (beatTurn k).re * (a * b * c)) := by
  obtain ⟨hi, hj, hk⟩ := hv
  set ε := (beatTurn k).re with hε
  have hN : tnormSq (beatTurn k) = 1 := tnormSq_wave _ _
  simp only [tnormSq, hi, hj, hk] at hN
  refine ⟨?_, ?_⟩
  · have : (ε - 1) * (ε + 1) = 0 := by rw [hε]; linear_combination hN
    rcases mul_eq_zero.mp this with h | h
    · left; linarith
    · right; linarith
  have hP : tmul (wave (fun a => k a / 2) (frame 2))
      (tmul (wave (fun a => k a / 2) (frame 1)) (wave (fun a => k a / 2) (frame 0))) = ⟨ε, 0, 0, 0⟩ := by
    rw [← beatTurn_eq_frames]
    ext <;> simp [hε, hi, hj, hk]
  obtain ⟨r1, r2, r3⟩ := pair_re _ _ _ ε (tnormSq_wave _ _) (tnormSq_wave _ _) (tnormSq_wave _ _) hP
  rw [wave_frame_zero_full, wave_frame_one_full, wave_frame_two_full] at r1 r2 r3
  simp only [tmul] at r1 r2 r3
  have h0 := Real.sin_sq_add_cos_sq (k 0)
  have h1 := Real.sin_sq_add_cos_sq (k 1)
  have h2 := Real.sin_sq_add_cos_sq (k 2)
  set c0 := Real.cos (k 0); set c1 := Real.cos (k 1); set c2 := Real.cos (k 2)
  simp only [E01, E12, E20]
  refine ⟨?_, ?_, ?_⟩
  · linear_combination (-1 : ℝ) * r2 - c1 * c2 * h0 - c0 * c2 ^ 2 * h1 - c0 * h2
  · linear_combination (-1 : ℝ) * r1 - c1 * h0 - c0 * c2 * h1 - c0 ^ 2 * c1 * h2
  · linear_combination (-1 : ℝ) * r3 - c1 ^ 2 * c2 * h0 - c2 * h1 - c0 * c1 * h2


/-! ## 3. The cosine system -/

theorem pm_one {a : ℝ} (h : a ^ 2 = 1) : a = 1 ∨ a = -1 := by
  have : (a - 1) * (a + 1) = 0 := by linear_combination h
  rcases mul_eq_zero.mp this with h | h
  · left; linarith
  · right; linarith

/-- **The cosine system at `ε = 1`**: eight triples. -/
theorem csys_plus (a b c : ℝ) (ha : a ^ 2 ≤ 1) (hb : b ^ 2 ≤ 1) (hc : c ^ 2 ≤ 1)
    (e01 : E01 a b c = (a * b * c) ^ 2 - 1 * (a * b * c))
    (e12 : E12 a b c = (a * b * c) ^ 2 - 1 * (a * b * c))
    (e20 : E20 a b c = (a * b * c) ^ 2 - 1 * (a * b * c)) :
    (a = 1 ∧ b = 1 ∧ c = 1) ∨ (a = 1 ∧ b = -1 ∧ c = -1) ∨ (a = -1 ∧ b = 1 ∧ c = -1) ∨
    (a = -1 ∧ b = -1 ∧ c = 1) ∨ (a = -1/2 ∧ b = 1 ∧ c = 1) ∨ (a = 1 ∧ b = -1/2 ∧ c = 1) ∨
    (a = 1 ∧ b = 1 ∧ c = -1/2) ∨ (a = 0 ∧ b = 0 ∧ c = 0) := by
  simp only [E01, E12, E20] at e01 e12 e20
  have G1 : (a*b*c - 1) * (2*a + 2*b - 10*c^4 + c^3 + c^2 + 7*c) = 0 := by
    linear_combination (10*b*c^2 + 14*b*c - 10*c^3 - 4*c^2 - c + 9) * (e01 - e12) + (-5*b*c^3 - 2*b*c^2 + 7*b*c - 10*c^3 + c^2 + c + 7) * (e12 - e20) + (-5*b*c^2 - 2*b*c + 7*b + 5*c^3 + 2*c^2 + 3*c - 11) * e01
  have G2 : (a*b*c - 1) * ((b - c) * (2*b + 2*c - 1)) = 0 := by
    linear_combination (2*b - 2*c) * (e01 - e12) + (-b*c - 2*c + 1) * (e12 - e20) + (-b + c) * e01
  have G3 : (a*b*c - 1) * ((c - 1) * (b + 4*c^3 + 4*c^2 + 3*c)) = 0 := by
    linear_combination (-4*b*c^2 - 6*b*c + 4*c^3 + 2*c^2 - 4) * (e01 - e12) + (2*b*c^3 + b*c^2 - 3*b*c + 4*c^3 - c - 3) * (e12 - e20) + (2*b*c^2 + b*c - 3*b - 2*c^3 - c^2 - c + 4) * e01
  have G4 : (a*b*c - 1) * (c * (c - 1) * (2*c + 1) * (c^2 + c + 1)) = 0 := by
    linear_combination (-2*b*c^3 - 4*b*c^2 - 2*b*c + 2*c^4 + 2*c^3 + c^2 - 2*c - 1) * (e01 - e12) + (b*c^4 + b*c^3 - b*c^2 - b*c + 2*c^4 + c^3 - 2*c - 1) * (e12 - e20) + (b*c^3 + b*c^2 - b*c - b - c^4 - c^3 - c^2 + 2*c + 1) * e01
  by_cases hg : a * b * c = 1
  · clear G1 G2 G3 G4 e01 e12 e20
    have hb2 : 0 ≤ b ^ 2 := sq_nonneg b
    have hc2 : 0 ≤ c ^ 2 := sq_nonneg c
    have ha2 : 0 ≤ a ^ 2 := sq_nonneg a
    have hp : a ^ 2 * (b ^ 2 * c ^ 2) = 1 := by
      have : (a * b * c) ^ 2 = 1 := by rw [hg]; norm_num
      linear_combination this
    have hbc : b ^ 2 * c ^ 2 ≤ 1 := by nlinarith [mul_le_mul hb hc hc2 (by norm_num : (0:ℝ) ≤ 1)]
    have hA : a ^ 2 = 1 := by nlinarith [mul_le_mul_of_nonneg_left hbc ha2]
    have hbc1 : b ^ 2 * c ^ 2 = 1 := by rw [hA, one_mul] at hp; exact hp
    have hB : b ^ 2 = 1 := by nlinarith [mul_le_mul_of_nonneg_left hc hb2]
    have hC : c ^ 2 = 1 := by rw [hB, one_mul] at hbc1; exact hbc1
    rcases pm_one hA with rfl | rfl <;> rcases pm_one hB with rfl | rfl <;>
      rcases pm_one hC with rfl | rfl <;>
      first
      | (exfalso; norm_num at hg; done)
      | norm_num
  · have hg' : a * b * c - 1 ≠ 0 := sub_ne_zero.mpr hg
    have g1 := (mul_eq_zero.mp G1).resolve_left hg'
    have g2 := (mul_eq_zero.mp G2).resolve_left hg'
    have g3 := (mul_eq_zero.mp G3).resolve_left hg'
    have g4 := (mul_eq_zero.mp G4).resolve_left hg'
    have hq : c ^ 2 + c + 1 ≠ 0 := by nlinarith [sq_nonneg (c + 1 / 2)]
    rcases mul_eq_zero.mp g4 with h | h
    · rcases mul_eq_zero.mp h with h | h
      · rcases mul_eq_zero.mp h with h | h
        · subst h
          have hb0 : b = 0 := by linarith
          have ha0 : a = 0 := by linarith
          subst ha0; subst hb0; norm_num
        · have hc1 : c = 1 := by linarith
          subst hc1
          rcases mul_eq_zero.mp g2 with h2 | h2
          · have hb1 : b = 1 := by linarith
            subst hb1
            have : a = -1/2 := by linarith
            subst this; norm_num
          · have hb1 : b = -1/2 := by linarith
            subst hb1
            have : a = 1 := by linarith
            subst this; norm_num
      · have hc1 : c = -1/2 := by linarith
        subst hc1
        have hb1 : b = 1 := by linarith
        subst hb1
        have : a = 1 := by linarith
        subst this; norm_num
    · exact absurd h hq

/-- **The cosine system at `ε = -1`**: ten triples. -/
theorem csys_minus (a b c : ℝ)
    (e01 : E01 a b c = (a * b * c) ^ 2 - (-1) * (a * b * c))
    (e12 : E12 a b c = (a * b * c) ^ 2 - (-1) * (a * b * c))
    (e20 : E20 a b c = (a * b * c) ^ 2 - (-1) * (a * b * c)) :
    (a = 1/2 ∧ b = 1 ∧ c = 1) ∨ (a = -1 ∧ b = 1 ∧ c = 1) ∨ (a = 1 ∧ b = 1/2 ∧ c = 1) ∨
    (a = 1 ∧ b = -1 ∧ c = 1) ∨ (a = 1 ∧ b = 1 ∧ c = -1) ∨ (a = -1 ∧ b = -1 ∧ c = -1) ∨
    (a = 0 ∧ b = 0 ∧ c = 0) ∨ (a = 1 ∧ b = 1 ∧ c = 1/2) ∨ (a = cg ∧ b = cg ∧ c = cg) ∨
    (a = -cg ∧ b = -cg ∧ c = -cg) := by
  simp only [E01, E12, E20] at e01 e12 e20
  have H1 : 22*a^2 + 11*a + 22*b^2 + 11*b*c - 138*c^7 + 11*c^6 + 11*c^5 + 11*c^4 + 287*c^3 - 66*c^2 - 160*c = 0 := by
    linear_combination (11*a^2*b^2*c + 11*a^2*b^2 + 11*a^2*b + 11*a^2 + 69*a*b^3*c^6 + 403*a*b^3*c^5/2 + 254*a*b^3*c^4 + 671*a*b^3*c^3/2 + 507*a*b^3*c^2/2 + 22*a*b^3*c + 22*a*b^3 - 69*a*b^2*c^7 - 403*a*b^2*c^6/2 - 254*a*b^2*c^5 - 395*a*b^2*c^4/2 - 115*a*b^2*c^3/2 + 192*a*b^2*c^2 + 270*a*b^2*c + 99*a*b^2/2 - 69*a*b*c^6 - 403*a*b*c^5/2 - 323*a*b*c^4 - 399*a*b*c^3 - 623*a*b*c^2/2 - 287*a*b*c/2 + 99*a*b/2 + 77*a/2 - 69*b^3*c^6 - 403*b^3*c^5/2 - 254*b^3*c^4 - 671*b^3*c^3/2 - 507*b^3*c^2/2 - 22*b^3*c - 22*b^3 + 69*b^2*c^7 + 127*b^2*c^6/2 - 149*b^2*c^5 - 621*b^2*c^4/2 - 1227*b^2*c^3/2 - 699*b^2*c^2 - 303*b^2*c - 121*b^2/2 + 138*b*c^7 + 334*b*c^6 + 751*b*c^5/2 + 823*b*c^4/2 + 97*b*c^3 - 244*b*c^2 - 154*b*c - 187*b/2 + 207*c^6 + 519*c^5/2 + 751*c^4/2 + 961*c^3/2 + 126*c^2 + 275*c/2 + 160) * (e01 - e12) + (11*a^2*b + 11*a^2 + 11*a*b^2 + 99*a*b/2 + 99*a/2 + 69*b^3*c^7 + 265*b^3*c^6/2 + 105*b^3*c^5/2 + 163*b^3*c^4/2 - 82*b^3*c^3 - 463*b^3*c^2/2 - 22*b^3 + 138*b^2*c^7 + 265*b^2*c^6 + 243*b^2*c^5 + 221*b^2*c^4 - 146*b^2*c^3 - 396*b^2*c^2 - 507*b^2*c/2 - 121*b^2/2 + 69*b*c^7 + 541*b*c^6/2 + 635*b*c^5/2 + 221*b*c^4 + 53*b*c^3/2 - 420*b*c^2 - 727*b*c/2 - 143*b/2 + 138*c^6 - 11*c^5 - 11*c^4 - 11*c^3 - 287*c^2 + 66*c + 160) * (e12 - e20) + (11*a^2*b*c - 11*a^2 + 69*a*b^2*c^6 + 265*a*b^2*c^5/2 + 105*a*b^2*c^4/2 + 163*a*b^2*c^3/2 - 82*a*b^2*c^2 - 485*a*b^2*c/2 - 69*a*b*c^7 - 265*a*b*c^6/2 - 243*a*b*c^5/2 - 76*a*b*c^4 + 175*a*b*c^3/2 + 168*a*b*c^2 + 149*a*b*c - 33*a/2 - 11*b^2 - 69*b*c^5 - 265*b*c^4/2 - 105*b*c^3/2 - 163*b*c^2/2 + 153*b*c/2 + 485*b/2 + 69*c^7 + 127*c^6/2 + 127*c^5 + 116*c^4 - 135*c^3/2 - 109*c^2/2 - 88*c - 149) * e01
  have H2 : (a - c) * (b - 1) = 0 := by
    linear_combination (-a*b^2/2 - a/2 + b^2/2 - b*c - 1) * (e01 - e12) + (-a*b/2 - a/2 - b^2*c/2 + b^2/2 - b*c/2 - 1) * (e12 - e20) + (-a*b/2 + a/2 + b*c/2 - c/2) * e01
  have H3 : (a - b) * (c - 1) = 0 := by
    linear_combination (-a*b*c/2 - a/2 - b*c/2 - 1) * (e01 - e12) + (0) * (e12 - e20) + (-a*c/2 + a/2 + b*c/2 - b/2) * e01
  have H4 : (b - c) * (2*b^2 + 2*b*c - b + 2*c^2 - c - 2) = 0 := by
    linear_combination (a*b^4*c + a*b^4 + a*b^3*c/2 + 5*a*b^3/2 - a*b^2*c^3 - 3*a*b^2*c^2/2 - 3*a*b^2*c/2 + 3*a*b^2/2 - a*b*c^2 - 3*a*b*c/2 - b^4*c - b^4 - 5*b^3*c/2 - 5*b^3/2 + b^2*c^3 + 3*b^2*c^2/2 - 3*b^2*c/2 - 9*b^2/2 + 2*b*c^3 + 4*b*c^2 + 3*b*c/2 - 5*b/2 + 3*c^2 + 5*c/2) * (e01 - e12) + (a*b^3 + 5*a*b^2/2 + 3*a*b/2 + b^4*c^2 - b^4 + b^3*c^3 + 5*b^3*c^2/2 - 5*b^3/2 + 2*b^2*c^3 + 3*b^2*c^2 + b^2*c - 5*b^2/2 + b*c^3 + 7*b*c^2/2 + b*c - 7*b/2 + 2*c^2 - c - 2) * (e12 - e20) + (a*b^3*c + a*b^2*c/2 - a*b*c^3 - a*b*c^2/2 - b^3 - b^2/2 + b/2 + c^3 + c^2/2 - c/2) * e01
  have H5 : (c - 1) * (11*b^2 + 16*c^6 + 16*c^5 + 16*c^4 + 16*c^3 - 27*c^2 - 16*c) = 0 := by
    linear_combination (-8*a*b^3*c^6 - 24*a*b^3*c^5 - 32*a*b^3*c^4 - 44*a*b^3*c^3 - 65*a*b^3*c^2/2 + 8*a*b^2*c^7 + 24*a*b^2*c^6 + 32*a*b^2*c^5 + 28*a*b^2*c^4 + 17*a*b^2*c^3/2 - 28*a*b^2*c^2 - 65*a*b^2*c/2 + 8*a*b*c^6 + 24*a*b*c^5 + 40*a*b*c^4 + 52*a*b*c^3 + 81*a*b*c^2/2 + 16*a*b*c + 8*b^3*c^6 + 24*b^3*c^5 + 32*b^3*c^4 + 44*b^3*c^3 + 65*b^3*c^2/2 - 8*b^2*c^7 - 8*b^2*c^6 + 16*b^2*c^5 + 36*b^2*c^4 + 159*b^2*c^3/2 + 93*b^2*c^2 + 87*b^2*c/2 - 16*b*c^7 - 40*b*c^6 - 48*b*c^5 - 56*b*c^4 - 13*b*c^3 + 73*b*c^2/2 + 55*b*c/2 + 33*b/2 - 24*c^6 - 32*c^5 - 48*c^4 - 64*c^3 - 23*c^2/2 - 33*c/2 - 16) * (e01 - e12) + (-8*b^3*c^7 - 16*b^3*c^6 - 8*b^3*c^5 - 12*b^3*c^4 + 23*b^3*c^3/2 + 65*b^3*c^2/2 - 16*b^2*c^7 - 32*b^2*c^6 - 32*b^2*c^5 - 32*b^2*c^4 + 19*b^2*c^3 + 55*b^2*c^2 + 38*b^2*c - 8*b*c^7 - 32*b*c^6 - 40*b*c^5 - 32*b*c^4 - 13*b*c^3/2 + 117*b*c^2/2 + 109*b*c/2 + 11*b/2 - 16*c^6 + 43*c^2 - 11*c - 16) * (e12 - e20) + (-8*a*b^2*c^6 - 16*a*b^2*c^5 - 8*a*b^2*c^4 - 12*a*b^2*c^3 + 23*a*b^2*c^2/2 + 65*a*b^2*c/2 + 8*a*b*c^7 + 16*a*b*c^6 + 16*a*b*c^5 + 12*a*b*c^4 - 23*a*b*c^3/2 - 49*a*b*c^2/2 - 16*a*b*c - 11*b^2*c/2 + 11*b^2/2 + 8*b*c^5 + 16*b*c^4 + 8*b*c^3 + 12*b*c^2 - 23*b*c/2 - 65*b/2 - 8*c^7 - 8*c^6 - 16*c^5 - 16*c^4 + 19*c^3/2 + 6*c^2 + 33*c/2 + 16) * e01
  have H6 : ((c - 1) * (c + 1)) * (11*b + 16*c^5 + 16*c^3 - 27*c) = 0 := by
    linear_combination (-8*a*b^3*c^6 - 24*a*b^3*c^5 - 32*a*b^3*c^4 - 44*a*b^3*c^3 - 65*a*b^3*c^2/2 + 8*a*b^2*c^7 + 24*a*b^2*c^6 + 32*a*b^2*c^5 + 28*a*b^2*c^4 + 17*a*b^2*c^3/2 - 28*a*b^2*c^2 - 65*a*b^2*c/2 + 8*a*b*c^6 + 24*a*b*c^5 + 40*a*b*c^4 + 52*a*b*c^3 + 81*a*b*c^2/2 + 16*a*b*c + 8*b^3*c^6 + 24*b^3*c^5 + 32*b^3*c^4 + 44*b^3*c^3 + 65*b^3*c^2/2 - 8*b^2*c^7 - 8*b^2*c^6 + 16*b^2*c^5 + 36*b^2*c^4 + 159*b^2*c^3/2 + 93*b^2*c^2 + 65*b^2*c/2 - 16*b*c^7 - 40*b*c^6 - 48*b*c^5 - 56*b*c^4 - 13*b*c^3 + 95*b*c^2/2 + 55*b*c/2 - 24*c^6 - 32*c^5 - 48*c^4 - 64*c^3 - 23*c^2/2 - 16) * (e01 - e12) + (-8*b^3*c^7 - 16*b^3*c^6 - 8*b^3*c^5 - 12*b^3*c^4 + 23*b^3*c^3/2 + 65*b^3*c^2/2 - 16*b^2*c^7 - 32*b^2*c^6 - 32*b^2*c^5 - 32*b^2*c^4 + 19*b^2*c^3 + 121*b^2*c^2/2 + 65*b^2*c/2 - 8*b*c^7 - 32*b*c^6 - 40*b*c^5 - 32*b*c^4 - 13*b*c^3/2 + 64*b*c^2 + 109*b*c/2 - 16*c^6 + 43*c^2 - 27) * (e12 - e20) + (-8*a*b^2*c^6 - 16*a*b^2*c^5 - 8*a*b^2*c^4 - 12*a*b^2*c^3 + 23*a*b^2*c^2/2 + 65*a*b^2*c/2 + 8*a*b*c^7 + 16*a*b*c^6 + 16*a*b*c^5 + 12*a*b*c^4 - 23*a*b*c^3/2 - 49*a*b*c^2/2 - 16*a*b*c + 8*b*c^5 + 16*b*c^4 + 8*b*c^3 + 13*b*c^2/2 - 23*b*c/2 - 27*b - 8*c^7 - 8*c^6 - 16*c^5 - 16*c^4 + 19*c^3/2 + 23*c^2/2 + 11*c + 16) * e01
  have H7 : c * (c - 1) * (c + 1) * (2*c - 1) * (c^4 + c^2 - 1) = 0 := by
    linear_combination (-a*b^3*c^7 - 5*a*b^3*c^6/2 - 5*a*b^3*c^5/2 - 7*a*b^3*c^4/2 - 2*a*b^3*c^3 + a*b^3*c^2 + a*b^2*c^8 + 5*a*b^2*c^7/2 + 5*a*b^2*c^6/2 + 3*a*b^2*c^5/2 - 3*a*b^2*c^3 - 3*a*b^2*c^2 + a*b^2*c + a*b*c^7 + 5*a*b*c^6/2 + 7*a*b*c^5/2 + 4*a*b*c^4 + 5*a*b*c^3/2 + a*b*c^2/2 - a*b*c + b^3*c^7 + 5*b^3*c^6/2 + 5*b^3*c^5/2 + 7*b^3*c^4/2 + 2*b^3*c^3 - b^3*c^2 - b^2*c^8 - b^2*c^7/2 + 5*b^2*c^6/2 + 7*b^2*c^5/2 + 7*b^2*c^4 + 7*b^2*c^3 + b^2*c^2 - b^2*c - 2*b*c^8 - 4*b*c^7 - 7*b*c^6/2 - 4*b*c^5 + b*c^4/2 + 4*b*c^3 + 3*b*c^2/2 - 3*c^7 - 5*c^6/2 - 4*c^5 - 5*c^4 + c^3/2 - c^2 - 2*c + 1) * (e01 - e12) + (-b^3*c^8 - 3*b^3*c^7/2 - b^3*c^5 + 3*b^3*c^4/2 + 3*b^3*c^3 - b^3*c^2 - 2*b^2*c^8 - 3*b^2*c^7 - 2*b^2*c^6 - 2*b^2*c^5 + 3*b^2*c^4 + 5*b^2*c^3 + 2*b^2*c^2 - b^2*c - b*c^8 - 7*b*c^7/2 - 3*b*c^6 - 3*b*c^5/2 + b*c^4/2 + 6*b*c^3 + 7*b*c^2/2 - b*c - 2*c^7 + c^6 + 4*c^3 - 2*c^2 - 2*c + 1) * (e12 - e20) + (-a*b^2*c^7 - 3*a*b^2*c^6/2 - a*b^2*c^4 + 3*a*b^2*c^3/2 + 3*a*b^2*c^2 - a*b^2*c + a*b*c^8 + 3*a*b*c^7/2 + a*b*c^6 + a*b*c^5/2 - 3*a*b*c^4/2 - 2*a*b*c^3 - 3*a*b*c^2/2 + a*b*c + b*c^6 + 3*b*c^5/2 + b*c^3 - 3*b*c^2/2 - 3*b*c + b - c^8 - c^7/2 - 3*c^6/2 - c^5 + 3*c^4/2 + c^3/2 + c^2 + 2*c - 1) * e01
  rcases mul_eq_zero.mp H7 with h | h
  · rcases mul_eq_zero.mp h with h | h
    · rcases mul_eq_zero.mp h with h | h
      · rcases mul_eq_zero.mp h with h | h
        · -- c = 0
          subst h
          have hb0 : b = 0 := by linarith
          subst hb0
          have ha0 : a = 0 := by linarith
          subst ha0; norm_num
        · -- c = 1
          have hc1 : c = 1 := by linarith
          subst hc1
          by_cases hb1 : b = 1
          · subst hb1
            have : (2 * a - 1) * (a + 1) = 0 := by linear_combination H1 / 11
            rcases mul_eq_zero.mp this with h | h
            · have : a = 1/2 := by linarith
              subst this; norm_num
            · have : a = -1 := by linarith
              subst this; norm_num
          · have hb1' : b - 1 ≠ 0 := sub_ne_zero.mpr hb1
            have ha1 : a = 1 := by
              have := (mul_eq_zero.mp H2).resolve_right hb1'
              linarith
            subst ha1
            have h4 := (mul_eq_zero.mp H4).resolve_left hb1'
            have : (2 * b - 1) * (b + 1) = 0 := by linear_combination h4
            rcases mul_eq_zero.mp this with h | h
            · have : b = 1/2 := by linarith
              subst this; norm_num
            · have : b = -1 := by linarith
              subst this; norm_num
      · -- c = -1
        have hc1 : c = -1 := by linarith
        subst hc1
        have hab : a = b := by linarith
        subst hab
        have : a ^ 2 = 1 := by linarith
        rcases pm_one this with rfl | rfl <;> norm_num
    · -- c = 1/2
      have hc1 : c = 1/2 := by linarith
      subst hc1
      have hb1 : b = 1 := by linarith
      subst hb1
      have : a = 1 := by linarith
      subst this; norm_num
  · -- c^4 + c^2 = 1
    have hc1 : c - 1 ≠ 0 := by intro h1; have : c = 1 := by linarith
                               subst this; norm_num at h
    have hc2 : c + 1 ≠ 0 := by intro h1; have : c = -1 := by linarith
                               subst this; norm_num at h
    have h6 := (mul_eq_zero.mp H6).resolve_left (mul_ne_zero hc1 hc2)
    have hbc : b = c := by linear_combination h6 / 11 - 16 / 11 * c * h
    subst hbc
    have hab : a = b := by
      have := (mul_eq_zero.mp H3).resolve_right hc1
      linarith
    subst hab
    have ht := tg_quad
    have hpos : 0 < a ^ 2 + 1 + tg := by nlinarith [sq_nonneg a, tg_pos]
    have h2 : a ^ 2 = cg ^ 2 := by
      have : (a ^ 2 - tg) * (a ^ 2 + 1 + tg) = 0 := by linear_combination h - ht
      rw [cg_sq]
      have := (mul_eq_zero.mp this).resolve_right (ne_of_gt hpos)
      linarith
    rcases sq_eq_sq_iff_eq_or_eq_neg.mp h2 with rfl | rfl
    · norm_num
    · norm_num

/-! ## 4. From cosines to the 36 -/

theorem cos_inj_zone {x y : ℝ} (hx : -π < x ∧ x ≤ π) (hy0 : 0 ≤ y) (hyπ : y ≤ π)
    (h : Real.cos x = Real.cos y) : x = y ∨ x = -y := by
  have h1 : Real.cos |x| = Real.cos y := by rw [Real.cos_abs]; exact h
  have : |x| = y := Real.injOn_cos ⟨abs_nonneg x, abs_le.mpr ⟨by linarith [hx.1], hx.2⟩⟩ ⟨hy0, hyπ⟩ h1
  exact (abs_eq hy0).mp this

theorem c_one {x : ℝ} (hx : -π < x ∧ x ≤ π) (h : Real.cos x = 1) : x = vals 5 ∨ x = vals 5 := by
  rcases cos_inj_zone hx le_rfl pi_pos.le (by rw [h, Real.cos_zero]) with h | h <;> simp [vals, h]

theorem c_mone {x : ℝ} (hx : -π < x ∧ x ≤ π) (h : Real.cos x = -1) : x = vals 11 ∨ x = vals 11 := by
  rcases cos_inj_zone hx pi_pos.le le_rfl (by rw [h, Real.cos_pi]) with h | h
  · simp [vals, h]
  · exact absurd h (by linarith [hx.1])

theorem c_half {x : ℝ} (hx : -π < x ∧ x ≤ π) (h : Real.cos x = 1/2) : x = vals 7 ∨ x = vals 3 := by
  rcases cos_inj_zone hx (y := π / 3) (by linarith [pi_pos]) (by linarith [pi_pos]) (by rw [h, cos_pi_div_three])
    with h | h <;> simp [vals, h]

theorem c_mhalf {x : ℝ} (hx : -π < x ∧ x ≤ π) (h : Real.cos x = -1/2) : x = vals 9 ∨ x = vals 1 := by
  rcases cos_inj_zone hx (y := 2 * π / 3) (by linarith [pi_pos]) (by linarith [pi_pos])
    (by rw [h, cos_two_pi_three]; ring) with h | h <;> simp [vals, h]

theorem c_zero {x : ℝ} (hx : -π < x ∧ x ≤ π) (h : Real.cos x = 0) : x = vals 8 ∨ x = vals 2 := by
  rcases cos_inj_zone hx (y := π / 2) (by linarith [pi_pos]) (by linarith [pi_pos])
    (by rw [h, Real.cos_pi_div_two]) with h | h <;> simp [vals, h]

theorem c_cg {x : ℝ} (hx : -π < x ∧ x ≤ π) (h : Real.cos x = cg) : x = vals 6 ∨ x = vals 4 := by
  rcases cos_inj_zone hx (y := theta) theta_pos.le (by linarith [theta_lt, pi_pos])
    (by rw [h]; rfl) with h | h <;> simp [vals, h]

theorem c_mcg {x : ℝ} (hx : -π < x ∧ x ≤ π) (h : Real.cos x = -cg) : x = vals 10 ∨ x = vals 0 := by
  rcases cos_inj_zone hx (y := π - theta) (by linarith [theta_lt, pi_pos]) (by linarith [theta_pos])
    (by rw [h, Real.cos_pi_sub]; rfl) with h | h <;> simp [vals, h]

theorem mom_of (k : Axis → ℝ) (i j l : Fin 12) (h0 : k 0 = vals i) (h1 : k 1 = vals j) (h2 : k 2 = vals l) :
    k = mom (i, j, l) := by
  funext a; fin_cases a <;> simp [mom, h0, h1, h2]

theorem cg_pos : 0 < cg :=
  Real.cos_pos_of_mem_Ioo ⟨by linarith [theta_pos, pi_pos], by linarith [theta_lt, pi_pos]⟩

theorem cg_lt_one : cg < 1 := by
  have h := cg_sq
  have h1 := tg_lt_one
  have h0 := cg_pos
  nlinarith

/-- At `(cg, cg, cg)` the half-trace is `-1` only with `τ = -tg³`. -/
theorem bad_cg (τ : ℝ) (hτ : τ = tg * tg * tg) (h : H cg cg cg τ = -1) : False := by
  have hn := node_value 8 (4, 4, 4) (by decide)
  rw [halfTrace_mom] at hn
  simp only [cosv, sinv, orbitSign] at hn
  have e : H cg cg cg τ - H cg cg cg (-tg * -tg * -tg) = 2 * (tg * tg * tg) * (1 - cg * cg * cg) ^ 2 := by
    subst hτ; unfold H; ring
  have ht := tg_pos
  have hc0 := cg_pos
  have hc1 := cg_lt_one
  have h3 : cg * cg * cg < 1 := by
    have : cg * cg < 1 := by nlinarith
    nlinarith
  have : 0 < 2 * (tg * tg * tg) * (1 - cg * cg * cg) ^ 2 := by
    have : 0 < 1 - cg * cg * cg := by linarith
    positivity
  linarith

/-- At `(-cg, -cg, -cg)` the half-trace is `-1` only with `τ = -tg³`. -/
theorem bad_mcg (τ : ℝ) (hτ : τ = tg * tg * tg) (h : H (-cg) (-cg) (-cg) τ = -1) : False := by
  have hn := node_value 9 (0, 0, 0) (by decide)
  rw [halfTrace_mom] at hn
  simp only [cosv, sinv, orbitSign] at hn
  have e : H (-cg) (-cg) (-cg) τ - H (-cg) (-cg) (-cg) (-tg * -tg * -tg) =
      2 * (tg * tg * tg) * (1 + cg * cg * cg) ^ 2 := by
    subst hτ; unfold H; ring
  have ht := tg_pos
  have hc0 := cg_pos
  have : 0 < 2 * (tg * tg * tg) * (1 + cg * cg * cg) ^ 2 := by positivity
  linarith

set_option linter.unusedTactic false in
set_option linter.unreachableTactic false in
/-- **No other node.** Every momentum of the zone at which the beat's vector part vanishes (`P = ±1`) is one of the
    36 of `BeatNodes.nodeCodes`. -/
theorem nodes_complete (k : Axis → ℝ) (hz : ∀ a, -π < k a ∧ k a ≤ π)
    (hv : (beatTurn k).i = 0 ∧ (beatTurn k).j = 0 ∧ (beatTurn k).k = 0) :
    k ∈ nodeCodes.map mom := by
  obtain ⟨hε, hE⟩ := node_eqs k hv
  simp only at hE
  obtain ⟨e01, e12, e20⟩ := hE
  have hH : halfTrace k = (beatTurn k).re := (beat_half_trace k).symm
  have q0 : Real.cos (k 0) ^ 2 ≤ 1 := Real.cos_sq_le_one _
  have q1 : Real.cos (k 1) ^ 2 ≤ 1 := Real.cos_sq_le_one _
  have q2 : Real.cos (k 2) ^ 2 ≤ 1 := Real.cos_sq_le_one _
  rcases hε with hε | hε <;> rw [hε] at e01 e12 e20 hH
  · rcases csys_plus _ _ _ q0 q1 q2 e01 e12 e20 with
      ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ |
      ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_mone (hz 1) hb with h1 | h1 <;>
        rcases c_mone (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_mone (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_mone (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_mone (hz 0) ha with h0 | h0 <;> rcases c_mone (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_mhalf (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_mhalf (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_mhalf (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_zero (hz 0) ha with h0 | h0 <;> rcases c_zero (hz 1) hb with h1 | h1 <;>
        rcases c_zero (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
  · rcases csys_minus _ _ _ e01 e12 e20 with
      ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ |
      ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩ | ⟨ha, hb, hc⟩
    · rcases c_half (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_mone (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_half (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_mone (hz 1) hb with h1 | h1 <;>
        rcases c_one (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_mone (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_mone (hz 0) ha with h0 | h0 <;> rcases c_mone (hz 1) hb with h1 | h1 <;>
        rcases c_mone (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_zero (hz 0) ha with h0 | h0 <;> rcases c_zero (hz 1) hb with h1 | h1 <;>
        rcases c_zero (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_one (hz 0) ha with h0 | h0 <;> rcases c_one (hz 1) hb with h1 | h1 <;>
        rcases c_half (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_cg (hz 0) ha with h0 | h0 <;> rcases c_cg (hz 1) hb with h1 | h1 <;>
        rcases c_cg (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))
    · rcases c_mcg (hz 0) ha with h0 | h0 <;> rcases c_mcg (hz 1) hb with h1 | h1 <;>
        rcases c_mcg (hz 2) hc with h2 | h2 <;>
        (rw [mom_of k _ _ _ h0 h1 h2] at hH ⊢
         first
         | exact List.mem_map_of_mem (by decide)
         | (exfalso; rw [halfTrace_mom] at hH; simp only [cosv, sinv] at hH
            first
            | exact bad_cg _ (by ring) hH
            | exact bad_mcg _ (by ring) hH
            | (norm_num [H] at hH)))

/-- **The beat's nodes in the zone are exactly the 36.** -/
theorem nodes_iff (k : Axis → ℝ) (hz : ∀ a, -π < k a ∧ k a ≤ π) :
    ((beatTurn k).i = 0 ∧ (beatTurn k).j = 0 ∧ (beatTurn k).k = 0) ↔ k ∈ nodeCodes.map mom := by
  refine ⟨nodes_complete k hz, ?_⟩
  intro hk
  obtain ⟨n, hn, rfl⟩ := List.mem_map.mp hk
  obtain ⟨i, -, hi⟩ := List.mem_flatMap.mp hn
  exact nodes_are_nodes i n hi

end

end CIRISHolon.BeatNodesComplete
