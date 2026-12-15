/-
CIRISHolon.MixingMirror: what the mirror lets the quarks mix (campaign 135).

A family's mass is what the read takes from it, a Hermitian non-negative form on the
family's states (`StrongCP.taken_posSemidef`, `StrongCP.on_states`). The up words have one
form and the down words another. Each sector's mass states are the levels of its form, and
the quark mixing is the matrix of overlaps `V i j = <u_i | d_j>` between the up states and
the down states. Its phase is the imaginary part of a quartet
`V i j * V k l * conj (V i l) * conj (V k j)` (`StrongCP.commutator_det`,
`StrongCP.triple_rephased`).

The walk's mirror sends copy `j` to copy `-j`. On the six sectors it keeps class 0, the
heavy class, and exchanges the two light classes (`MirrorFamilies`). It is its own inverse
and its own conjugate transpose.

Everything here is exact. Which form the walk gives the up words and which it gives the
down words is the business of a run (`conformance/unify/MIXING_MIRROR.md`), not of this
file.

HYPOTHESES, each named where it is used; the file constructs none of them for the walk.

  * `hR : Rᴴ = R`           The mirror is its own conjugate transpose (proved for the
                            walk's mirror on the six sectors, `sectorMirror_hermitian`).
  * `hRR : R * R = 1`       The mirror is its own inverse (`sectorMirror_sq`).
  * `hHR : H * R = R * H`   The form commutes with the mirror: the up form and the down
                            form each keep it. This is the case the rule looks at.
  * `hsimple`               The level is held by one state alone: every state at that
                            level is a multiple of it.
  * `hu`, `hd`, `hpu`       Each mass state has parity `+1` or `-1`, which
                            `simple_level_parity` gives from `hHR`, `hRR` and `hsimple`.
  * `hV : V * Vᴴ = 1`       The mixing is unitary: the up and down states are each an
                            orthonormal set.

PROVED.

  * `parity_orthogonal`     For a mirror that is its own conjugate transpose, a state of
                            parity `s = +-1` and a state of any other parity have zero
                            overlap.
  * `simple_level_parity`   A level of a form that commutes with the mirror, held by one
                            state alone, has a definite parity: the mirror gives back the
                            state or its negative.
  * `mixing_selection`      If every up state and every down state has parity `+1` or
                            `-1` (as `simple_level_parity` gives when both forms commute with
                            the mirror and every level is held by one state), the mixing
                            between an up state and a down state of opposite parity is zero.
  * `isolated_no_phase`     A mixing of three families in which one family mixes with
                            neither of the other two holds no phase: every quartet is real.
  * `mirror_kept_no_phase`  So when both forms keep the mirror, one family is mirror-odd in
                            both sectors and the other two mirror-even, the mixing holds no
                            phase.
  * `sectorMirror_apply`, `sectorMirror_hermitian`, `sectorMirror_sq`
                            The walk's mirror on the six sectors, `s -> -s`, written as a
                            matrix: its own conjugate transpose and its own inverse.
  * `odd_state_off_heavy`   A mirror-odd mass state holds nothing on the heavy class, sectors
                            0 and 3 (`MirrorFamilies.odd_misses_heavy_class`).

So with both forms keeping the mirror, the odd family mixes with neither the heavy family
nor the even light family, and the mixing has no phase. Those mixings, and the phase, are
owed by the part of each form that breaks the mirror.

Credit: a symmetry of the generations that zeroes mixing entries until it is broken, and
the phase as the quartet's rephasing invariant (Jarlskog 1985; Froggatt and Nielsen 1979).
Mixing zeros from a reflection that exchanges two generations and keeps the third:
convergent with the mu-tau reflection (Harrison and Scott 2002; Grimus and Lavoura 2004),
credited. The walk supplies the reflection: the mirror of the copies.
-/
import Mathlib
import CIRISHolon.MirrorFamilies

set_option linter.unusedSectionVars false

namespace CIRISHolon.MixingMirror

open Matrix

variable {n : Type*} [Fintype n] [DecidableEq n]

/-- A mirror that is its own conjugate transpose: a state of parity `s = +-1` and a state of any other
parity `t` have zero overlap. -/
theorem parity_orthogonal (R : Matrix n n ℂ) (hR : Rᴴ = R) {v w : n → ℂ} {s t : ℂ}
    (hs : s = 1 ∨ s = -1) (hv : R *ᵥ v = s • v) (hw : R *ᵥ w = t • w) (hst : s ≠ t) :
    star v ⬝ᵥ w = 0 := by
  have e : star v ⬝ᵥ (R *ᵥ w) = star (R *ᵥ v) ⬝ᵥ w := by
    rw [dotProduct_mulVec, star_mulVec, hR]
  have hss : star s = s := by
    rcases hs with h | h <;> simp [h]
  rw [hw, hv, dotProduct_smul, star_smul, smul_dotProduct, hss] at e
  simp only [smul_eq_mul] at e
  have h2 : (s - t) * (star v ⬝ᵥ w) = 0 := by linear_combination -e
  rcases mul_eq_zero.mp h2 with h | h
  · exact absurd (sub_eq_zero.mp h) hst
  · exact h

/-- A level of a form that commutes with the mirror, held by one state alone, has a definite parity. -/
theorem simple_level_parity (R H : Matrix n n ℂ) (hRR : R * R = 1) (hHR : H * R = R * H)
    {v : n → ℂ} {l : ℂ} (hv0 : v ≠ 0) (hHv : H *ᵥ v = l • v)
    (hsimple : ∀ u, H *ᵥ u = l • u → ∃ a : ℂ, u = a • v) :
    R *ᵥ v = v ∨ R *ᵥ v = -v := by
  have hRv : H *ᵥ (R *ᵥ v) = l • (R *ᵥ v) := by
    rw [mulVec_mulVec, hHR, ← mulVec_mulVec, hHv, mulVec_smul]
  obtain ⟨a, ha⟩ := hsimple _ hRv
  have hsq : v = (a * a) • v := by
    calc v = (R * R) *ᵥ v := by rw [hRR, one_mulVec]
      _ = R *ᵥ (R *ᵥ v) := by rw [mulVec_mulVec]
      _ = (a * a) • v := by rw [ha, mulVec_smul, ha, smul_smul]
  have h0 : (a * a - 1) • v = 0 := by
    rw [sub_smul, one_smul, ← hsq, sub_self]
  rcases smul_eq_zero.mp h0 with h | h
  · have h' : (a - 1) * (a + 1) = 0 := by linear_combination h
    rcases mul_eq_zero.mp h' with h1 | h1
    · left; rw [ha, sub_eq_zero.mp h1, one_smul]
    · right; rw [ha, show a = -1 by linear_combination h1, neg_one_smul]
  · exact absurd h hv0

/-- The mixing selection: if the up and down forms keep the mirror and each state has parity `+-1`, an up state
and a down state of opposite parity do not mix. `pu i` and `pd j` are the parities. -/
theorem mixing_selection (R : Matrix n n ℂ) (hR : Rᴴ = R) (u d : Fin 3 → n → ℂ) (pu pd : Fin 3 → ℂ)
    (hpu : ∀ i, pu i = 1 ∨ pu i = -1) (hu : ∀ i, R *ᵥ u i = pu i • u i) (hd : ∀ j, R *ᵥ d j = pd j • d j)
    (i j : Fin 3) (hij : pu i ≠ pd j) : star (u i) ⬝ᵥ d j = 0 :=
  parity_orthogonal R hR (hpu i) (hu i) (hd j) hij

/-- A mixing of three families in which family 0 mixes with neither of the others holds no phase: every quartet
`V i j * V k l * conj (V i l) * conj (V k j)` is real. -/
theorem isolated_no_phase (V : Matrix (Fin 3) (Fin 3) ℂ) (hV : V * Vᴴ = 1)
    (hr : ∀ j, j ≠ 0 → V 0 j = 0) (hc : ∀ i, i ≠ 0 → V i 0 = 0) (i k j l : Fin 3) :
    (V i j * V k l * star (V i l) * star (V k j)).im = 0 := by
  rw [← Complex.conj_eq_iff_im]
  simp only [Complex.star_def, _root_.map_mul, Complex.conj_conj]
  by_cases hik : i = k
  · subst hik; ring
  by_cases hjl : j = l
  · subst hjl; ring
  -- with a zero index somewhere, an entry vanishes
  by_cases hi : i = 0
  · subst hi
    rcases (show j ≠ 0 ∨ l ≠ 0 by omega) with h | h
    · rw [hr j h]; simp
    · rw [hr l h]; simp
  by_cases hk : k = 0
  · subst hk
    rcases (show j ≠ 0 ∨ l ≠ 0 by omega) with h | h
    · rw [hr j h]; simp
    · rw [hr l h]; simp
  by_cases hj : j = 0
  · subst hj; rw [hc i hi]; simp
  by_cases hl : l = 0
  · subst hl; rw [hc k hk]; simp
  -- every index in the light block {1, 2}
  have h10 := hc 1 (by decide)
  have h20 := hc 2 (by decide)
  have hrow : V 1 1 * (starRingEnd ℂ) (V 2 1) + V 1 2 * (starRingEnd ℂ) (V 2 2) = 0 := by
    have := congrFun (congrFun hV 1) 2
    simp [Matrix.mul_apply, Fin.sum_univ_three, h10, h20, Complex.star_def] at this
    linear_combination this
  have hrow' : (starRingEnd ℂ) (V 1 1) * V 2 1 + (starRingEnd ℂ) (V 1 2) * V 2 2 = 0 := by
    have := congrArg (starRingEnd ℂ) hrow
    simpa [map_add, _root_.map_mul, Complex.conj_conj] using this
  fin_cases i <;> fin_cases k <;> fin_cases j <;> fin_cases l <;> simp at hik hjl hi hk hj hl ⊢
  · linear_combination ((starRingEnd ℂ) (V 2 2) * V 1 2) * hrow' - (V 2 2 * (starRingEnd ℂ) (V 1 2)) * hrow
  · linear_combination (V 2 2 * (starRingEnd ℂ) (V 1 2)) * hrow - ((starRingEnd ℂ) (V 2 2) * V 1 2) * hrow'
  · linear_combination (V 2 2 * (starRingEnd ℂ) (V 1 2)) * hrow - ((starRingEnd ℂ) (V 2 2) * V 1 2) * hrow'
  · linear_combination ((starRingEnd ℂ) (V 2 2) * V 1 2) * hrow' - (V 2 2 * (starRingEnd ℂ) (V 1 2)) * hrow

/-- When both forms keep the mirror, family 0 is mirror-odd in both sectors and families 1 and 2 are mirror-even,
the mixing `V i j = <u_i | d_j>` of two orthonormal sets of states holds no phase. -/
theorem mirror_kept_no_phase (R : Matrix n n ℂ) (hR : Rᴴ = R) (u d : Fin 3 → n → ℂ)
    (hu : ∀ i, R *ᵥ u i = (if i = 0 then (-1 : ℂ) else 1) • u i)
    (hd : ∀ j, R *ᵥ d j = (if j = 0 then (-1 : ℂ) else 1) • d j)
    (hV : (Matrix.of fun i j => star (u i) ⬝ᵥ d j) * (Matrix.of fun i j => star (u i) ⬝ᵥ d j)ᴴ = 1)
    (i k j l : Fin 3) :
    let V := Matrix.of fun i j => star (u i) ⬝ᵥ d j
    (V i j * V k l * star (V i l) * star (V k j)).im = 0 := by
  intro V
  have hp : ∀ i : Fin 3, (if i = 0 then (-1 : ℂ) else 1) = 1 ∨ (if i = 0 then (-1 : ℂ) else 1) = -1 := by
    intro i; split_ifs <;> simp
  refine isolated_no_phase V hV (fun j hj => ?_) (fun i hi => ?_) i k j l
  · show star (u 0) ⬝ᵥ d j = 0
    refine parity_orthogonal R hR (hp 0) (hu 0) (hd j) ?_
    simp [hj]; norm_num
  · show star (u i) ⬝ᵥ d 0 = 0
    refine parity_orthogonal R hR (hp i) (hu i) (hd 0) ?_
    simp [hi]; norm_num

/-- The walk's mirror on the six sectors, `s -> -s`, as a matrix. -/
def sectorMirror : Matrix (ZMod 6) (ZMod 6) ℂ := fun i j => if i = -j then 1 else 0

/-- The mirrored vector's sector `s` part is the vector's sector `-s` part. -/
theorem sectorMirror_apply (f : ZMod 6 → ℂ) (s : ZMod 6) : (sectorMirror *ᵥ f) s = f (-s) := by
  show ∑ j, (if s = -j then (1 : ℂ) else 0) * f j = f (-s)
  have hc : ∀ j : ZMod 6, (s = -j) ↔ (-s = j) :=
    fun j => ⟨fun h => by rw [h, neg_neg], fun h => by rw [← h, neg_neg]⟩
  simp_rw [hc, ite_mul, one_mul, zero_mul]
  rw [Finset.sum_ite_eq]
  simp

/-- The walk's mirror is its own conjugate transpose. -/
theorem sectorMirror_hermitian : sectorMirrorᴴ = sectorMirror := by
  ext i j
  simp only [conjTranspose_apply, sectorMirror]
  by_cases h : i = -j
  · have h' : j = -i := by rw [h, neg_neg]
    rw [if_pos h', if_pos h, star_one]
  · have h' : ¬ j = -i := by intro h'; apply h; rw [h', neg_neg]
    rw [if_neg h', if_neg h, star_zero]

/-- The walk's mirror is its own inverse. -/
theorem sectorMirror_sq : sectorMirror * sectorMirror = 1 := by
  apply Matrix.toLin'.injective
  refine LinearMap.ext fun f => funext fun s => ?_
  rw [Matrix.toLin'_apply, Matrix.toLin'_apply, ← mulVec_mulVec, sectorMirror_apply, sectorMirror_apply,
    neg_neg, one_mulVec]

/-- A mirror-odd mass state holds nothing on the heavy class, sectors 0 and 3. -/
theorem odd_state_off_heavy (f : ZMod 6 → ℂ) (h : sectorMirror *ᵥ f = -f) : f 0 = 0 ∧ f 3 = 0 := by
  refine MirrorFamilies.odd_misses_heavy_class f (fun s => ?_)
  have := congrFun h s
  rw [sectorMirror_apply] at this
  simpa using this

end CIRISHolon.MixingMirror
