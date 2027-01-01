/-
# One coupling that holds at every scale forces one speed, and things of two weights have one speed only at price zero

Two facts on what one top speed asks. The first is on the force: a coupling that is the same at every scale leaves no
charged thing a speed of its own. The second is on the things: a price that goes as a thing's weight is alike for all
only where the weights are alike, or where the price is zero.

## PROVED

1. A CONE'S SHARE. A charged thing near a node is a cone with a velocity matrix `V`. Averaged over the three
   directions it adds `|V|^2 / (3 |det V|)` to the electric part of the coupling and the sum of its squared minors
   over `3 |det V|` to the magnetic part (`eShare`, `bShare`). The mean of the two in light's own units, less one, is
   a square: the square of `c V - s cof V` over `6 c |det V|` (`share_square`). So it is never below one, and it is
   one only where the cone is light's own, `V V^T = c^2` (`share_one`).
2. A STEADY COUPLING FORCES ONE SPEED. On a closed content, where the charged things' weights add up to the force's
   own, a coupling that holds from scale to scale forces every charged thing to go at light's speed
   (`steady_one_cone`; `steady_parts` from the electric and the magnetic part each), the same in every direction
   (`every_direction`).
3. SPEEDS THAT MEET AND DO NOT RUN ARE ONE SPEED, where every thing meets light (`no_run_one_speed`). The electron's
   own line under light stands still only at light's speed and draws it there from both sides (`line_sign`).
4. TWO WEIGHTS, ONE SPEED: ONLY AT ZERO. Where a thing of weight `w` goes at `1 - w P`, two things of different weight
   go at one speed if and only if `P = 0` (`two_weights`), and then light's own price, summed over every charged thing
   it meets, is zero too (`light_joins`). Where all weights are alike the speeds are alike at every price
   (`one_weight`).
5. THE RECORD'S WEIGHTS differ: `45/8`, `9/2` and `8` under the whole force, `1`, `4/9`, `1/9` and `0` under light
   alone (`record_weights`). Light meets `16/3` charged things, counted by charge squared, in one sixteen and `16` in
   three (`sixteen_count`). Under the whole force three sixteens count `6` against the sixteen's own weight `45/8`,
   which is `16` to `15`, and with the ten `56` to `45` (`whole_count`).

## WHAT THIS DOES NOT GIVE

* That the walk's coupling holds from scale to scale with speeds of their own allowed. The ruling is holonomics at
  every scale (`CAMPAIGNS.md`, 2026-12-13 and 2026-12-14); 2 is what it asks of the speeds.
* The content above the meeting scale. 2 takes a closed one.
* A cone whose sea is filled from the other side. Every cone here draws light's speed to its own. A slow cone of the
  beat at a half turn pushes it away (`conformance/unify/KEPT_HAND_NOTE.md`, section 6), so 2 and 3 speak of scales
  where the slow cones are out.
* The value of any price.

## RELATIONAL

A coupling is how two things meet. If how they meet is the same at every scale, neither keeps a speed that the other
does not have.

## CREDIT

Species with speeds of their own, run as couplings run: M. M. Anber and J. F. Donoghue (2011); H. Isobe and N. Nagaosa
(2012), whose lines for one charged cone under light are `line`'s. That speeds which meet run to one: S. Chadha and H.
B. Nielsen (1983). The cone's two shares are HAND-1's (`conformance/unify/HAND1_AMEND1.md`).
-/
import Mathlib

namespace CIRISHolon.SteadySpeed

open Finset Matrix

noncomputable section

/-! ## One cone's two shares, and their mean -/

/-- The sum of the squares of a matrix's entries. -/
def sq (M : Matrix (Fin 3) (Fin 3) ℝ) : ℝ := ∑ i, ∑ j, M i j ^ 2

/-- A cone's electric share, averaged over the three directions: `|V|^2 / (3 |det V|)`. -/
def eShare (V : Matrix (Fin 3) (Fin 3) ℝ) : ℝ := sq V / (3 * |V.det|)

/-- A cone's magnetic share, averaged over the three directions: the sum of the squares of the `2` by `2` minors over
`3 |det V|`. -/
def bShare (V : Matrix (Fin 3) (Fin 3) ℝ) : ℝ := sq V.adjugate / (3 * |V.det|)

/-- What a cone adds to a coupling whose light goes at speed `c`: the mean of its two shares, each in light's units.
-/
def share (c : ℝ) (V : Matrix (Fin 3) (Fin 3) ℝ) : ℝ := (c * eShare V + bShare V / c) / 2

/-- A matrix and its table of minors meet in three times the determinant. -/
theorem meet_det (V : Matrix (Fin 3) (Fin 3) ℝ) : ∑ i, ∑ j, V i j * V.adjugate j i = 3 * V.det := by
  have h := congrArg Matrix.trace (Matrix.mul_adjugate V)
  rw [Matrix.trace_smul, Matrix.trace_one, Fintype.card_fin] at h
  simp only [Matrix.trace, Matrix.diag, Matrix.mul_apply, smul_eq_mul] at h
  rw [h]; push_cast; ring

/-- The square of the difference of the two tables. -/
theorem square (c s : ℝ) (V : Matrix (Fin 3) (Fin 3) ℝ) (hs : s * s = 1) :
    ∑ i, ∑ j, (c * V i j - s * V.adjugate j i) ^ 2
      = c ^ 2 * sq V + sq V.adjugate - 6 * c * (s * V.det) := by
  have h1 : ∑ i, ∑ j, (c * V i j - s * V.adjugate j i) ^ 2
      = c ^ 2 * sq V + (s * s) * (∑ i, ∑ j, V.adjugate j i ^ 2)
        - 2 * c * s * ∑ i, ∑ j, V i j * V.adjugate j i := by
    simp only [sq, Fin.sum_univ_three]; ring
  rw [h1, meet_det, hs, Finset.sum_comm (f := fun i j => V.adjugate j i ^ 2)]
  unfold sq; ring

/-- Where the two tables agree the cone is light's own: a ball at speed `c`. -/
theorem cone_is_light (c s : ℝ) (V : Matrix (Fin 3) (Fin 3) ℝ) (hc : 0 < c) (hs : s * s = 1) (hV : 0 < s * V.det)
    (h0 : ∀ i j, c * V i j = s * V.adjugate j i) : V * Vᵀ = (c ^ 2) • (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
  have h1 : V.adjugate = (s * c) • Vᵀ := by
    ext j i
    have h2 := h0 i j
    have : V.adjugate j i = s * (c * V i j) := by rw [h2, ← mul_assoc, hs, one_mul]
    rw [this]; simp [Matrix.smul_apply, mul_assoc]
  have h3 := Matrix.mul_adjugate V
  rw [h1, Matrix.mul_smul] at h3
  have h4 : V * Vᵀ = ((s * V.det) / c) • (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
    have h5 := congrArg (fun M => (s / c) • M) h3
    simp only [smul_smul] at h5
    have h6 : s / c * (s * c) = 1 := by field_simp; linarith [hs]
    rw [h6, one_smul] at h5
    rw [h5]; congr 1; ring
  have h7 := congrArg Matrix.det h4
  rw [Matrix.det_mul, Matrix.det_transpose, Matrix.det_smul, Matrix.det_one, Fintype.card_fin, mul_one] at h7
  set D := s * V.det with hD
  have h8 : V.det * V.det = D ^ 2 := by rw [hD]; linear_combination (-(V.det * V.det)) * hs
  rw [h8] at h7
  have h9 : D = c ^ 3 := by
    have hc3 : (0:ℝ) < c ^ 3 := by positivity
    have h10 : D ^ 2 * c ^ 3 = D ^ 3 := by rw [h7]; field_simp
    have h11 : D ^ 2 * (c ^ 3 - D) = 0 := by linear_combination h10
    rcases mul_eq_zero.mp h11 with h12 | h12
    · exact absurd (pow_eq_zero_iff two_ne_zero |>.mp h12) hV.ne'
    · linarith
  rw [h4, h9]; congr 1; field_simp

/-- The sign of the determinant, as a number whose square is one. -/
theorem sign_of (V : Matrix (Fin 3) (Fin 3) ℝ) (h : V.det ≠ 0) : ∃ s : ℝ, s * s = 1 ∧ s * V.det = |V.det| := by
  rcases lt_or_gt_of_ne h with h1 | h1
  · exact ⟨-1, by norm_num, by rw [abs_of_neg h1]; ring⟩
  · exact ⟨1, by norm_num, by rw [abs_of_pos h1]; ring⟩

/-- **A cone's share less one is a square**: the square of the difference between the cone and light's own. -/
theorem share_square (c : ℝ) (V : Matrix (Fin 3) (Fin 3) ℝ) (hc : 0 < c) (h : V.det ≠ 0) :
    ∃ s : ℝ, s * s = 1 ∧ 0 < s * V.det ∧
      share c V - 1 = (∑ i, ∑ j, (c * V i j - s * V.adjugate j i) ^ 2) / (6 * c * |V.det|) := by
  obtain ⟨s, hs, hd⟩ := sign_of V h
  have hp : 0 < |V.det| := abs_pos.mpr h
  refine ⟨s, hs, by rw [hd]; exact hp, ?_⟩
  rw [square c s V hs, hd]
  unfold share eShare bShare
  field_simp
  ring

/-- **No cone's share is below one, and it is one only where the cone is light's own.** -/
theorem share_one (c : ℝ) (V : Matrix (Fin 3) (Fin 3) ℝ) (hc : 0 < c) (h : V.det ≠ 0) :
    1 ≤ share c V ∧ (share c V = 1 → V * Vᵀ = (c ^ 2) • (1 : Matrix (Fin 3) (Fin 3) ℝ)) := by
  obtain ⟨s, hs, hp, he⟩ := share_square c V hc h
  have hden : 0 < 6 * c * |V.det| := by have := abs_pos.mpr h; positivity
  have hnn : 0 ≤ ∑ i, ∑ j, (c * V i j - s * V.adjugate j i) ^ 2 :=
    sum_nonneg fun i _ => sum_nonneg fun j _ => sq_nonneg _
  constructor
  · have := div_nonneg hnn hden.le
    linarith
  · intro h1
    have h2 : (∑ i, ∑ j, (c * V i j - s * V.adjugate j i) ^ 2) / (6 * c * |V.det|) = 0 := by rw [← he, h1]; ring
    have h3 : ∑ i, ∑ j, (c * V i j - s * V.adjugate j i) ^ 2 = 0 := by
      rcases div_eq_zero_iff.mp h2 with h4 | h4
      · exact h4
      · exact absurd h4 hden.ne'
    refine cone_is_light c s V hc hs hp fun i j => ?_
    have h5 := (sum_eq_zero_iff_of_nonneg fun i _ => sum_nonneg fun j _ => sq_nonneg _).mp h3 i (mem_univ i)
    have h6 := (sum_eq_zero_iff_of_nonneg fun j _ => sq_nonneg _).mp h5 j (mem_univ j)
    have h7 := pow_eq_zero_iff two_ne_zero |>.mp h6
    linarith

/-! ## A steady coupling forces one speed -/

/-- **One coupling that holds from scale to scale on a closed content forces every cone to be light's own.** The
content is closed: its weights add up to the force's own, `K`. The coupling holds: what the cones add is `K` too. Then
every charged thing goes at light's speed `c`, the same in every direction. -/
theorem steady_one_cone {ι : Type*} (s : Finset ι) (k : ι → ℝ) (V : ι → Matrix (Fin 3) (Fin 3) ℝ) (c K : ℝ) (hc : 0 < c)
    (hk : ∀ i ∈ s, 0 < k i) (hV : ∀ i ∈ s, (V i).det ≠ 0) (hclosed : ∑ i ∈ s, k i = K)
    (hsteady : ∑ i ∈ s, k i * share c (V i) = K) :
    ∀ i ∈ s, V i * (V i)ᵀ = (c ^ 2) • (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
  have h1 : ∑ i ∈ s, k i * (share c (V i) - 1) = 0 := by
    simp only [mul_sub, mul_one, sum_sub_distrib, hsteady, hclosed, sub_self]
  have h2 := (sum_eq_zero_iff_of_nonneg fun i hi =>
    mul_nonneg (hk i hi).le (by have := (share_one c (V i) hc (hV i hi)).1; linarith)).mp h1
  intro i hi
  have h3 := (mul_eq_zero.mp (h2 i hi)).resolve_left (hk i hi).ne'
  exact (share_one c (V i) hc (hV i hi)).2 (by linarith)

/-- **The same, from the electric and the magnetic part held one by one.** -/
theorem steady_parts {ι : Type*} (s : Finset ι) (k : ι → ℝ) (V : ι → Matrix (Fin 3) (Fin 3) ℝ) (c K : ℝ) (hc : 0 < c)
    (hk : ∀ i ∈ s, 0 < k i) (hV : ∀ i ∈ s, (V i).det ≠ 0) (hclosed : ∑ i ∈ s, k i = K)
    (hE : ∑ i ∈ s, k i * (c * eShare (V i)) = K) (hB : ∑ i ∈ s, k i * (bShare (V i) / c) = K) :
    ∀ i ∈ s, V i * (V i)ᵀ = (c ^ 2) • (1 : Matrix (Fin 3) (Fin 3) ℝ) := by
  refine steady_one_cone s k V c K hc hk hV hclosed ?_
  have h1 : ∀ i ∈ s, k i * share c (V i) = (k i * (c * eShare (V i)) + k i * (bShare (V i) / c)) / 2 := fun i _ => by
    unfold share; ring
  rw [sum_congr rfl h1, ← sum_div, sum_add_distrib, hE, hB]; ring

/-- On such a cone every direction `n` has the one speed `c`. -/
theorem every_direction (V : Matrix (Fin 3) (Fin 3) ℝ) (c : ℝ) (h : V * Vᵀ = (c ^ 2) • (1 : Matrix (Fin 3) (Fin 3) ℝ))
    (n : Fin 3 → ℝ) : (n ᵥ* V) ⬝ᵥ (n ᵥ* V) = c ^ 2 * (n ⬝ᵥ n) := by
  rw [← Matrix.dotProduct_mulVec, ← Matrix.mulVec_transpose, Matrix.mulVec_mulVec, h, Matrix.smul_mulVec,
    Matrix.one_mulVec, dotProduct_smul, smul_eq_mul]

/-- **Speeds that meet and do not run are one speed.** Each speed is drawn toward the others it meets, with a weight
that is never negative, and every thing meets `l`, light. Where no speed runs, every speed is light's. -/
theorem no_run_one_speed {ι : Type*} [Fintype ι] (v : ι → ℝ) (w : ι → ι → ℝ) (hw : ∀ i j, 0 ≤ w i j) (l : ι)
    (hl : ∀ i, i ≠ l → 0 < w i l) (hrun : ∀ i, ∑ j, w i j * (v j - v i) = 0) : ∀ i, v i = v l := by
  have hne : Nonempty ι := ⟨l⟩
  have hedge : ∀ i, ((∀ j, v j ≤ v i) ∨ (∀ j, v i ≤ v j)) → v i = v l := by
    intro i hi
    by_cases hil : i = l
    · rw [hil]
    have h1 : w i l * (v l - v i) = 0 := by
      rcases hi with hi | hi
      · have h2 := (sum_eq_zero_iff_of_nonpos fun j _ =>
          mul_nonpos_of_nonneg_of_nonpos (hw i j) (by linarith [hi j])).mp (hrun i)
        exact h2 l (mem_univ l)
      · have h2 := (sum_eq_zero_iff_of_nonneg fun j _ => mul_nonneg (hw i j) (by linarith [hi j])).mp (hrun i)
        exact h2 l (mem_univ l)
    have h3 := (mul_eq_zero.mp h1).resolve_left (hl i hil).ne'
    linarith
  obtain ⟨a, _, ha⟩ := Finset.exists_max_image univ v univ_nonempty
  obtain ⟨b, _, hb⟩ := Finset.exists_min_image univ v univ_nonempty
  have h1 := hedge a (Or.inl fun j => ha j (mem_univ j))
  have h2 := hedge b (Or.inr fun j => hb j (mem_univ j))
  intro i
  have h3 := ha i (mem_univ i)
  have h4 := hb i (mem_univ i)
  linarith

/-- How fast the electron's speed runs under light alone, over its own speed and `2 alpha / 3 pi`, at `x = v / c`. -/
def line (x : ℝ) : ℝ := (1 + 2 * x + x ^ 2 - 4 * x ^ 3) / (1 + x) ^ 2

/-- **The electron's line stands still only at light's speed**, and draws it there from both sides. -/
theorem line_sign (x : ℝ) (hx : 0 ≤ x) : (line x = 0 ↔ x = 1) ∧ (x < 1 → 0 < line x) ∧ (1 < x → line x < 0) := by
  have h1 : line x = (1 - x) * ((1 + 3 * x + 4 * x ^ 2) / (1 + x) ^ 2) := by unfold line; ring
  have h2 : 0 < (1 + 3 * x + 4 * x ^ 2) / (1 + x) ^ 2 := by positivity
  rw [h1]
  refine ⟨⟨fun h => ?_, fun h => by rw [h]; ring⟩, fun h => mul_pos (by linarith) h2,
    fun h => mul_neg_of_neg_of_pos (by linarith) h2⟩
  have := (mul_eq_zero.mp h).resolve_right h2.ne'
  linarith

/-! ## Weights -/

/-- **Two things of different weight have one speed only at price zero.** A thing of weight `a` goes at `1 - a P`. -/
theorem two_weights (a b P : ℝ) (hab : a ≠ b) : 1 - a * P = 1 - b * P ↔ P = 0 := by
  constructor
  · intro h
    have : (a - b) * P = 0 := by linarith
    exact (mul_eq_zero.mp this).resolve_left (sub_ne_zero.mpr hab)
  · rintro rfl; ring

/-- **Light joins them only at zero too.** Light's price for one charged thing is `D`, and light meets every charged
thing, with charges squared that add up to `n`. -/
theorem light_joins (a b P D n : ℝ) (hab : a ≠ b) (ha : 1 - n * D = 1 - a * P) (hb : 1 - n * D = 1 - b * P) :
    P = 0 ∧ n * D = 0 := by
  have h1 := (two_weights a b P hab).mp (ha.symm.trans hb)
  refine ⟨h1, ?_⟩
  rw [h1] at ha; linarith

/-- **One weight, one speed, at every price.** -/
theorem one_weight {ι : Type*} (w : ι → ℝ) (P : ℝ) (h : ∀ i j, w i = w j) : ∀ i j, 1 - w i * P = 1 - w j * P :=
  fun i j => by rw [h i j]

/-- The weights on record: the sixteen `45/8`, the ten `9/2`, the force's own forty-five `8`; and the charges squared
of the electron, the up quark, the down quark and the neutrino. -/
theorem record_weights : ((45 / 8 : ℚ) ≠ 9 / 2 ∧ (45 / 8 : ℚ) ≠ 8 ∧ (9 / 2 : ℚ) ≠ 8) ∧
    ((1 : ℚ) ≠ 4 / 9 ∧ (4 / 9 : ℚ) ≠ 1 / 9 ∧ (1 / 9 : ℚ) ≠ 0) := by norm_num

/-- Charges squared over the two-component things of one sixteen: the electron's two, the up quark's six, the down
quark's six, the neutrino's two. -/
theorem sixteen_count : 2 * (1 : ℚ) + 6 * (4 / 9) + 6 * (1 / 9) + 2 * 0 = 16 / 3 ∧ 3 * (16 / 3 : ℚ) = 16 := by norm_num

/-- **The count under the whole force.** What a content adds to the force's own line is its weight times its size over
the force's forty-five: `2` for a sixteen, `1` for the ten. The sixteen's `2` is its charges squared, `16/3`, times
light's share `3/8`. Three sixteens stand to the sixteen's own weight as `16` to `15`, and with the ten as `56` to
`45`. -/
theorem whole_count : (45 / 8 : ℚ) * 16 / 45 = 2 ∧ (9 / 2 : ℚ) * 10 / 45 = 1 ∧ (3 / 8 : ℚ) * (16 / 3) = 2 ∧
    (3 * 2 : ℚ) / (45 / 8) = 16 / 15 ∧ (3 * 2 + 1 : ℚ) / (45 / 8) = 56 / 45 := by norm_num

/-! ## Planted false forms -/

/- PLANTED FALSE (must fail): every cone, light's own among them, adds more than its weight.
theorem share_planted (c : ℝ) (V : Matrix (Fin 3) (Fin 3) ℝ) (hc : 0 < c) (h : V.det ≠ 0) : 1 < share c V :=
  by with_reducible exact (share_one c V hc h).1
-/

/- PLANTED FALSE (must fail): a steady coupling forces light's cone on a content that does not close.
theorem open_content_planted {ι : Type*} (s : Finset ι) (k : ι → ℝ) (V : ι → Matrix (Fin 3) (Fin 3) ℝ) (c K : ℝ)
    (hc : 0 < c) (hk : ∀ i ∈ s, 0 < k i) (hV : ∀ i ∈ s, (V i).det ≠ 0)
    (hsteady : ∑ i ∈ s, k i * share c (V i) = K) :
    ∀ i ∈ s, V i * (V i)ᵀ = (c ^ 2) • (1 : Matrix (Fin 3) (Fin 3) ℝ) :=
  steady_one_cone s k V c K hc hk hV (by simp) hsteady
-/

/- PLANTED FALSE (must fail): the electric part held alone is enough.
theorem electric_alone_planted {ι : Type*} (s : Finset ι) (k : ι → ℝ) (V : ι → Matrix (Fin 3) (Fin 3) ℝ) (c K : ℝ)
    (hc : 0 < c) (hk : ∀ i ∈ s, 0 < k i) (hV : ∀ i ∈ s, (V i).det ≠ 0) (hclosed : ∑ i ∈ s, k i = K)
    (hE : ∑ i ∈ s, k i * (c * eShare (V i)) = K) :
    ∀ i ∈ s, V i * (V i)ᵀ = (c ^ 2) • (1 : Matrix (Fin 3) (Fin 3) ℝ) :=
  steady_parts s k V c K hc hk hV hclosed hE (by simp)
-/

/- PLANTED FALSE (must fail): a thing that does not meet light has light's speed where nothing runs.
theorem unmet_planted {ι : Type*} [Fintype ι] (v : ι → ℝ) (w : ι → ι → ℝ) (hw : ∀ i j, 0 ≤ w i j) (l : ι)
    (hrun : ∀ i, ∑ j, w i j * (v j - v i) = 0) : ∀ i, v i = v l :=
  no_run_one_speed v w hw l (fun i hi => by simp) hrun
-/

/- PLANTED FALSE (must fail): speeds that do not run are one speed where some of the things met push.
theorem push_planted {ι : Type*} [Fintype ι] (v : ι → ℝ) (w : ι → ι → ℝ) (l : ι) (hl : ∀ i, i ≠ l → 0 < w i l)
    (hrun : ∀ i, ∑ j, w i j * (v j - v i) = 0) : ∀ i, v i = v l :=
  no_run_one_speed v w (fun i j => by simp) l hl hrun
-/

/- PLANTED FALSE (must fail): a slow electron under light is slowed further.
theorem line_planted (x : ℝ) (hx : 0 ≤ x) : x < 1 → line x < 0 :=
  by with_reducible exact (line_sign x hx).2.1
-/

/- PLANTED FALSE (must fail): one speed asks for price zero whatever the two weights are.
theorem alike_planted (a b P : ℝ) : 1 - a * P = 1 - b * P ↔ P = 0 :=
  two_weights a b P (by simp)
-/

/- PLANTED FALSE (must fail): things of any weights go at one speed at every price.
theorem any_weight_planted {ι : Type*} (w : ι → ℝ) (P : ℝ) : ∀ i j, 1 - w i * P = 1 - w j * P :=
  one_weight w P (fun i j => by simp)
-/

/- PLANTED FALSE (must fail): under the whole force three sixteens count one to one.
theorem whole_planted : (3 * 2 : ℚ) / (45 / 8) = 1 := by norm_num
-/

end

end CIRISHolon.SteadySpeed
