/-
# Colour's axis and its reverse: what one, two and three walkers tell

ENCOUNTER-1's second stake is named in its section 12 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`): at three walkers
on a site the meeting has two readings that agree at two, the pairs' (`exp(-i κ (A₁A₂ + A₁A₃ + A₂A₃))`) and the set's
(`exp(-i κ A₁A₂A₃)`), and QC asks the research lead whether the rule's words choose. This file takes ENCOUNTER-1's own
read and meeting with the line `A` of the read as a parameter, and reverses the line.

## PROVED

1. ONE WALKER. On the line reversed the read is the same read with each reader bit's `true` given a minus sign
   (`readOn_neg`), and so is the beat (`loneBeatOn_neg`). The walker's channel, its reader started at `false` and
   traced, is the same (`chan_reversed`).
2. TWO WALKERS. The meeting is the same (`meetOn_neg`). The pair's beat is the same beat with the two bits' signs
   (`pairBeatOn_neg`), and its output from a start with both bits `false` is the same output with those signs
   (`out_reversed`).
3. THREE AT ONE SITE, THE PAIRS' READING: the same (`pairsAt_neg`).
4. THREE AT ONE SITE, THE SET'S READING: on the line reversed it is the set's reading with its angle reversed
   (`setAt_neg`), and that is a different rule wherever the angle's sine is not zero (`setAt_reversed_ne`).
5. A rule at three that is a function of the three colour spins, alike for the three and the same for the line and
   its reverse, is a count term and the pairs' term (`blind_is_count_and_pairs`). The set's term is not of that form
   (`setOf_not_blind`).

So nothing that one walker or two do tells colour's axis from its reverse; the pairs' reading keeps that at three; the
set's reading takes the axis's direction, or the sign of its own angle.

## WHAT THIS DOES NOT GIVE

* Which reading is the walk's. QC is the research lead's.
* That the set's two rules give different outputs on the beat. 4 is about the rule at one site; the beat's outputs
  are a run's.
* The three walkers' beat with its sites and reader bits: 3 and 4 are on the three spins at one site.
* The strength of the pairs' term at three, or the count term's size (`ContactDensity.triple_invisible`).

## RELATIONAL

The thing is the walker with its reader bit, the pair with both, the three spins at one site. The line's reverse is
taken up by the reader: the bit's `true` changes sign and nothing else does. A product of two colour spins has no
reader to take it up and needs none. A product of three has none and needs one.

## CREDIT

The read, the meeting and the two readings at three: ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`), on
HAND-9's read. The count term that no pair run sees: `ContactDensity.triple_invisible`.
-/
import Mathlib
import CIRISHolon.Encounter
import CIRISHolon.ReaderBit

namespace CIRISHolon.AxisSign

open Matrix Complex
open CIRISHolon.Encounter

/-! ## 1. A rule at three that is a function of the three colour spins -/

/-- The value a colour spin carries: `false` is `+1`, `true` is `-1`. -/
def sgn (b : Bool) : ℂ := if b then -1 else 1

theorem sgn_false : sgn false = 1 := by simp [sgn]
theorem sgn_true : sgn true = -1 := by simp [sgn]
theorem sgn_not (b : Bool) : sgn (!b) = - sgn b := by cases b <;> simp [sgn]

/-- The pairs' term at three: `a b + a c + b c`. -/
def pairsOf (a b c : Bool) : ℂ := sgn a * sgn b + sgn a * sgn c + sgn b * sgn c

/-- The set's term at three: `a b c`. -/
def setOf (a b c : Bool) : ℂ := sgn a * sgn b * sgn c

theorem pairsOf_reversed (a b c : Bool) : pairsOf (!a) (!b) (!c) = pairsOf a b c := by
  simp only [pairsOf, sgn_not]; ring

theorem setOf_reversed (a b c : Bool) : setOf (!a) (!b) (!c) = - setOf a b c := by
  simp only [setOf, sgn_not]; ring

theorem blind_is_count_and_pairs (f : Bool → Bool → Bool → ℂ)
    (h12 : ∀ a b c, f b a c = f a b c) (h23 : ∀ a b c, f a c b = f a b c)
    (hrev : ∀ a b c, f (!a) (!b) (!c) = f a b c) :
    ∃ c0 c2 : ℂ, ∀ a b c, f a b c = c0 + c2 * pairsOf a b c := by
  refine ⟨f false false false - 3 * ((f false false false - f false false true) / 4),
    (f false false false - f false false true) / 4, ?_⟩
  have e1 : f false true false = f false false true := h23 false false true
  have e2 : f true false false = f false true false := h12 false true false
  have e3 : f true true true = f false false false := hrev false false false
  have e4 : f true true false = f false false true := hrev false false true
  have e5 : f true false true = f false true false := hrev false true false
  have e6 : f false true true = f true false false := hrev true false false
  intro a b c
  cases a <;> cases b <;> cases c <;>
    simp only [pairsOf, sgn_false, sgn_true, e1, e2, e3, e4, e5, e6] <;> ring

theorem setOf_not_blind : ¬ ∃ c0 c2 : ℂ, ∀ a b c, setOf a b c = c0 + c2 * pairsOf a b c := by
  rintro ⟨c0, c2, h⟩
  have h1 := h false false false
  have h2 := h true true true
  simp only [setOf, pairsOf, sgn_false, sgn_true] at h1 h2
  have h3 : (2 : ℂ) = 0 := by linear_combination h1 - h2
  norm_num at h3

/-! ## 2. One walker: the read on a line `C`, and the line reversed -/

/-- The read with the walker's side on the line `C` (ENCOUNTER-1's `read` is `C = colour`). -/
noncomputable def readOn (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : Matrix LR LR ℂ := fun p q =>
  if p.1.1 = q.1.1 then
    (if p.1.2 = q.1.2 ∧ p.2 = q.2 then (Real.cos θ : ℂ) else 0)
      - I * (Real.sin θ : ℂ) * C p.1.2 q.1.2 * (if p.2 = q.2 then 0 else 1)
  else 0

theorem readOn_colour (θ : ℝ) : readOn colour θ = read θ := rfl

/-- The sign a reader bit's `true` carries. -/
def bitSign : Matrix LR LR ℂ := Matrix.diagonal (fun p => if p.2 then -1 else 1)

theorem readOn_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) :
    readOn (-C) θ = bitSign * readOn C θ * bitSign := by
  ext p q
  rw [bitSign, Matrix.mul_diagonal, Matrix.diagonal_mul]
  obtain ⟨⟨x, s⟩, b⟩ := p
  obtain ⟨⟨y, t⟩, c⟩ := q
  simp only [readOn, Matrix.neg_apply]
  by_cases hxy : x = y
  · subst hxy
    by_cases hst : s = t
    · subst hst
      cases b <;> cases c <;> simp
    · cases b <;> cases c <;> simp [hst]
  · simp [hxy]

theorem bitSign_sq : bitSign * bitSign = 1 := by
  rw [bitSign, Matrix.diagonal_mul_diagonal, ← Matrix.diagonal_one]
  congr 1
  funext p
  obtain ⟨m, b⟩ := p
  cases b <;> simp

theorem bitSign_liftM (M : Matrix Mode Mode ℂ) : bitSign * liftM M = liftM M * bitSign := by
  ext p q
  rw [bitSign, Matrix.diagonal_mul, Matrix.mul_diagonal]
  simp only [Encounter.liftM]
  by_cases h : p.2 = q.2
  · rw [h]; ring
  · simp [h]

noncomputable def stepOn (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (s : Fin 3 × ℕ) : Matrix LR LR ℂ :=
  readOn C θ * liftM (hop s.1 s.2)

noncomputable def loneBeatOn (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : Matrix LR LR ℂ :=
  (theHops.reverse.map (stepOn C θ)).prod

theorem loneBeatOn_colour (θ : ℝ) : loneBeatOn colour θ = loneBeat θ := rfl

theorem stepOn_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (s : Fin 3 × ℕ) :
    stepOn (-C) θ s = bitSign * stepOn C θ s * bitSign := by
  simp only [stepOn, readOn_neg]
  rw [Matrix.mul_assoc (bitSign * readOn C θ) bitSign, bitSign_liftM]
  simp only [Matrix.mul_assoc]

theorem prod_conj {ι : Type*} [Fintype ι] [DecidableEq ι] {α : Type*} (Z : Matrix ι ι ℂ) (hZ : Z * Z = 1)
    (f g : α → Matrix ι ι ℂ) (h : ∀ s, f s = Z * g s * Z) (L : List α) :
    (L.map f).prod = Z * (L.map g).prod * Z := by
  induction L with
  | nil => simp [hZ]
  | cons a t ih =>
    simp only [List.map_cons, List.prod_cons, ih, h a]
    calc Z * g a * Z * (Z * (t.map g).prod * Z)
        = Z * g a * (Z * Z) * (t.map g).prod * Z := by simp only [Matrix.mul_assoc]
      _ = Z * (g a * (t.map g).prod) * Z := by rw [hZ]; simp only [Matrix.mul_one, Matrix.mul_assoc]

theorem loneBeatOn_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) :
    loneBeatOn (-C) θ = bitSign * loneBeatOn C θ * bitSign :=
  prod_conj bitSign bitSign_sq _ _ (stepOn_neg C θ) _

theorem bitSign_attach : bitSign * attach = attach := by
  ext p m
  rw [bitSign, Matrix.diagonal_mul]
  simp only [attach]
  by_cases h : p = (m, false)
  · subst h; simp
  · simp [h]

theorem bitSign_conjTranspose : bitSignᴴ = bitSign := by
  rw [bitSign, Matrix.diagonal_conjTranspose]
  congr 1
  funext p
  obtain ⟨m, b⟩ := p
  cases b <;> simp

theorem traceR_bitSign (X : Matrix LR LR ℂ) : traceR (bitSign * X * bitSign) = traceR X := by
  ext m m'
  simp only [traceR]
  refine Finset.sum_congr rfl ?_
  intro b _
  rw [bitSign, Matrix.mul_diagonal, Matrix.diagonal_mul]
  cases b <;> simp

/-- **The lone walker's channel is the same for the line and the line reversed.** -/
theorem chan_reversed (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (ρ : Matrix Mode Mode ℂ) :
    chan (loneBeatOn (-C) θ) ρ = chan (loneBeatOn C θ) ρ := by
  have e : bitSign * loneBeatOn C θ * bitSign * attach = bitSign * (loneBeatOn C θ * attach) := by
    rw [Matrix.mul_assoc (bitSign * loneBeatOn C θ), bitSign_attach, Matrix.mul_assoc]
  have e2 : bitSign * (loneBeatOn C θ * attach) * ρ * ((loneBeatOn C θ * attach)ᴴ * bitSign)
       = bitSign * ((loneBeatOn C θ * attach) * ρ * (loneBeatOn C θ * attach)ᴴ) * bitSign := by
    simp only [Matrix.mul_assoc]
  simp only [chan, loneBeatOn_neg]
  rw [e, Matrix.conjTranspose_mul, bitSign_conjTranspose, e2, traceR_bitSign]

/-! ## 3. Two walkers: the meeting on a line `C`, and the line reversed -/

/-- The meeting with both spins on the line `C` (ENCOUNTER-1's `meet` is `C = colour`). -/
noncomputable def meetOn (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : Matrix PR PR ℂ := fun p q =>
  if p.1.2 = q.1.2 ∧ p.2.2 = q.2.2 ∧ p.1.1.1 = q.1.1.1 ∧ p.2.1.1 = q.2.1.1 then
    (if p.1.1.1 = p.2.1.1 then
      (if p.1.1.2 = q.1.1.2 ∧ p.2.1.2 = q.2.1.2 then (Real.cos κ : ℂ) else 0)
        - I * (Real.sin κ : ℂ) * C p.1.1.2 q.1.1.2 * C p.2.1.2 q.2.1.2
     else (if p.1.1.2 = q.1.1.2 ∧ p.2.1.2 = q.2.1.2 then 1 else 0))
  else 0

theorem meetOn_colour (κ : ℝ) : meetOn colour κ = meet κ := rfl

/-- **The meeting is the same for the line and the line reversed.** -/
theorem meetOn_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : meetOn (-C) κ = meetOn C κ := by
  ext p q
  simp only [meetOn, Matrix.neg_apply, mul_neg, neg_mul, neg_neg]

/-- The sign the two reader bits' `true`s carry together. -/
def bitSign2 : Matrix PR PR ℂ :=
  Matrix.diagonal (fun p => (if p.1.2 then -1 else 1) * (if p.2.2 then -1 else 1))

theorem bitSign2_sq : bitSign2 * bitSign2 = 1 := by
  rw [bitSign2, Matrix.diagonal_mul_diagonal, ← Matrix.diagonal_one]
  congr 1
  funext p
  obtain ⟨⟨m1, b1⟩, ⟨m2, b2⟩⟩ := p
  cases b1 <;> cases b2 <;> simp

theorem reads_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) :
    lift1 (readOn (-C) θ) * lift2 (readOn (-C) θ)
      = bitSign2 * (lift1 (readOn C θ) * lift2 (readOn C θ)) * bitSign2 := by
  ext p q
  simp only [bitSign2, bitSign, Matrix.mul_diagonal, Matrix.diagonal_mul, ReaderBit.lift_apply, readOn_neg]
  ring

/-- An operator on the pair that leaves both reader bits as they are is the same between the two bits' signs. -/
theorem bitSign2_conj_of_bits (X : Matrix PR PR ℂ)
    (h : ∀ p q, ¬ (p.1.2 = q.1.2 ∧ p.2.2 = q.2.2) → X p q = 0) : bitSign2 * X * bitSign2 = X := by
  ext p q
  simp only [bitSign2, Matrix.mul_diagonal, Matrix.diagonal_mul]
  by_cases hb : p.1.2 = q.1.2 ∧ p.2.2 = q.2.2
  · obtain ⟨h1, h2⟩ := hb
    rw [h1, h2]
    obtain ⟨⟨m1, b1⟩, ⟨m2, b2⟩⟩ := q
    cases b1 <;> cases b2 <;> simp
  · rw [h p q hb]; simp

theorem meetOn_bits (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) :
    ∀ p q : PR, ¬ (p.1.2 = q.1.2 ∧ p.2.2 = q.2.2) → meetOn C κ p q = 0 := by
  intro p q h
  simp only [meetOn]
  rw [ite_eq_right_iff]
  rintro ⟨h1, h2, -, -⟩
  exact absurd ⟨h1, h2⟩ h

theorem hops_bits (s : Fin 3 × ℕ) : ∀ p q : PR, ¬ (p.1.2 = q.1.2 ∧ p.2.2 = q.2.2) →
    (lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2))) p q = 0 := by
  intro p q h
  rw [ReaderBit.lift_apply]
  simp only [Encounter.liftM]
  by_cases h1 : p.1.2 = q.1.2
  · have h2 : ¬ p.2.2 = q.2.2 := fun h2 => h ⟨h1, h2⟩
    simp [h2]
  · simp [h1]

/-- One hop of the pair on the line `C` (ENCOUNTER-1's `pairStep` is `C = colour`). -/
noncomputable def pairStepOn (C : Matrix (Fin 2) (Fin 2) ℂ) (θ κ : ℝ) (s : Fin 3 × ℕ) : Matrix PR PR ℂ :=
  lift1 (readOn C θ) * lift2 (readOn C θ) * meetOn C κ * lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2))

/-- The pair's beat on the line `C`. -/
noncomputable def pairBeatOn (C : Matrix (Fin 2) (Fin 2) ℂ) (θ κ : ℝ) : Matrix PR PR ℂ :=
  (theHops.reverse.map (pairStepOn C θ κ)).prod

theorem pairBeatOn_colour (θ κ : ℝ) : pairBeatOn colour θ κ = pairBeat θ κ := rfl

theorem bitSign2_cancel (X : Matrix PR PR ℂ) : bitSign2 * (bitSign2 * X) = X := by
  rw [← Matrix.mul_assoc, bitSign2_sq, Matrix.one_mul]

theorem pairStepOn_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (θ κ : ℝ) (s : Fin 3 × ℕ) :
    pairStepOn (-C) θ κ s = bitSign2 * pairStepOn C θ κ s * bitSign2 := by
  have hM : bitSign2 * meetOn C κ * bitSign2 = meetOn C κ := bitSign2_conj_of_bits _ (meetOn_bits C κ)
  have hH : bitSign2 * (lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2))) * bitSign2
      = lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2)) := bitSign2_conj_of_bits _ (hops_bits s)
  calc pairStepOn (-C) θ κ s
      = (lift1 (readOn (-C) θ) * lift2 (readOn (-C) θ)) * meetOn (-C) κ
          * (lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2))) := by
        simp only [pairStepOn, Matrix.mul_assoc]
    _ = (bitSign2 * (lift1 (readOn C θ) * lift2 (readOn C θ)) * bitSign2) * (bitSign2 * meetOn C κ * bitSign2)
          * (bitSign2 * (lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2))) * bitSign2) := by
        rw [reads_neg, meetOn_neg, hM, hH]
    _ = bitSign2 * pairStepOn C θ κ s * bitSign2 := by
        simp only [pairStepOn, Matrix.mul_assoc, bitSign2_cancel]

/-- **The pair's beat on the line reversed is the same beat with the two bits' signs.** -/
theorem pairBeatOn_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (θ κ : ℝ) :
    pairBeatOn (-C) θ κ = bitSign2 * pairBeatOn C θ κ * bitSign2 :=
  prod_conj bitSign2 bitSign2_sq _ _ (pairStepOn_neg C θ κ) _

theorem bitSign2_start (ψ1 ψ2 : Mode → ℂ) : bitSign2.mulVec (start ψ1 ψ2) = start ψ1 ψ2 := by
  funext p
  rw [bitSign2, Matrix.mulVec_diagonal]
  obtain ⟨⟨m1, b1⟩, ⟨m2, b2⟩⟩ := p
  cases b1 <;> cases b2 <;> simp [Encounter.start, Encounter.withReader]

/-- **The pair's output on the line reversed is the same output with the two bits' signs.** -/
theorem out_reversed (C : Matrix (Fin 2) (Fin 2) ℂ) (θ κ : ℝ) (ψ1 ψ2 : Mode → ℂ) :
    (pairBeatOn (-C) θ κ).mulVec (start ψ1 ψ2)
      = bitSign2.mulVec ((pairBeatOn C θ κ).mulVec (start ψ1 ψ2)) := by
  rw [pairBeatOn_neg, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, bitSign2_start]


/-! ## 4. Three at one site: the two readings on the three spins -/

abbrev S3 := Fin 2 × Fin 2 × Fin 2

/-- The set's reading where three share a site: `exp(-i κ A A A)` on the three spins (`A ^ 2 = 1`). -/
noncomputable def setAt (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : Matrix S3 S3 ℂ := fun s t =>
  (if s = t then (Real.cos κ : ℂ) else 0)
    - I * (Real.sin κ : ℂ) * (C s.1 t.1 * C s.2.1 t.2.1 * C s.2.2 t.2.2)

/-- One pair's meeting among three spins at one site, the third spin untouched: the pair `(1, 2)`. -/
noncomputable def pair12 (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : Matrix S3 S3 ℂ := fun s t =>
  (if s = t then (Real.cos κ : ℂ) else 0)
    - I * (Real.sin κ : ℂ) * (C s.1 t.1 * C s.2.1 t.2.1 * (if s.2.2 = t.2.2 then 1 else 0))

/-- The pair `(1, 3)`. -/
noncomputable def pair13 (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : Matrix S3 S3 ℂ := fun s t =>
  (if s = t then (Real.cos κ : ℂ) else 0)
    - I * (Real.sin κ : ℂ) * (C s.1 t.1 * (if s.2.1 = t.2.1 then 1 else 0) * C s.2.2 t.2.2)

/-- The pair `(2, 3)`. -/
noncomputable def pair23 (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : Matrix S3 S3 ℂ := fun s t =>
  (if s = t then (Real.cos κ : ℂ) else 0)
    - I * (Real.sin κ : ℂ) * ((if s.1 = t.1 then 1 else 0) * C s.2.1 t.2.1 * C s.2.2 t.2.2)

/-- The pairs' reading where three share a site: every pair's meeting. -/
noncomputable def pairsAt (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : Matrix S3 S3 ℂ :=
  pair12 C κ * pair13 C κ * pair23 C κ

theorem pair12_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : pair12 (-C) κ = pair12 C κ := by
  ext s t
  simp only [pair12, Matrix.neg_apply, mul_neg, neg_mul, neg_neg]

theorem pair13_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : pair13 (-C) κ = pair13 C κ := by
  ext s t
  simp only [pair13, Matrix.neg_apply, mul_neg, neg_mul, neg_neg]

theorem pair23_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : pair23 (-C) κ = pair23 C κ := by
  ext s t
  simp only [pair23, Matrix.neg_apply, mul_neg, neg_mul, neg_neg]

/-- **The pairs' reading at three is the same for the line and the line reversed.** -/
theorem pairsAt_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : pairsAt (-C) κ = pairsAt C κ := by
  simp only [pairsAt, pair12_neg, pair13_neg, pair23_neg]

/-- **The set's reading at three, on the line reversed, is the set's reading with its angle reversed.** -/
theorem setAt_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : setAt (-C) κ = setAt C (-κ) := by
  ext s t
  simp only [setAt, Matrix.neg_apply, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg, mul_neg, neg_mul, neg_neg]

theorem colour_00 : colour 0 0 = (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) := by
  simp [colour, pauli]

/-- **And the two are different rules** wherever the angle's sine is not zero. -/
theorem setAt_reversed_ne (κ : ℝ) (hs : Real.sin κ ≠ 0) : setAt (-colour) κ ≠ setAt colour κ := by
  intro h
  have h0 := congrFun (congrFun h (0, 0, 0)) (0, 0, 0)
  rw [setAt_neg] at h0
  simp only [setAt, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg, colour_00, ite_true] at h0
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hne : ((((Real.sqrt 3)⁻¹ : ℝ) : ℂ)) ≠ 0 := by
    exact_mod_cast (inv_pos.mpr h3).ne'
  have hsin : ((Real.sin κ : ℝ) : ℂ) ≠ 0 := by exact_mod_cast hs
  have key : (2 : ℂ) * I * (Real.sin κ : ℂ)
      * ((((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (((Real.sqrt 3)⁻¹ : ℝ) : ℂ)) = 0 := by
    linear_combination h0
  have : (2 : ℂ) * I * (Real.sin κ : ℂ) ≠ 0 := mul_ne_zero (mul_ne_zero two_ne_zero I_ne_zero) hsin
  exact (mul_ne_zero this (mul_ne_zero (mul_ne_zero hne hne) hne)) key

/- PLANTED FALSE (must fail): the set's reading claimed the same on the line reversed, by `setAt_neg`'s own steps.
theorem setAt_neg_planted (C : Matrix (Fin 2) (Fin 2) ℂ) (κ : ℝ) : setAt (-C) κ = setAt C κ := by
  ext s t
  simp only [setAt, Matrix.neg_apply, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg, mul_neg, neg_mul, neg_neg]
-/

/- PLANTED FALSE (must fail): the read claimed the same on the line reversed with no sign on the reader bit.
theorem readOn_neg_planted (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : readOn (-C) θ = readOn C θ := by
  ext p q
  simp only [readOn, Matrix.neg_apply, mul_neg, neg_mul, neg_neg]
-/

/- PLANTED FALSE (must fail): the set's two rules claimed different at every angle, the sine's hypothesis dropped.
theorem setAt_reversed_ne_planted (κ : ℝ) : setAt (-colour) κ ≠ setAt colour κ := setAt_reversed_ne κ
-/

#print axioms blind_is_count_and_pairs
#print axioms setOf_not_blind
#print axioms readOn_neg
#print axioms loneBeatOn_neg
#print axioms chan_reversed
#print axioms meetOn_neg
#print axioms pairBeatOn_neg
#print axioms out_reversed
#print axioms pairsAt_neg
#print axioms setAt_neg
#print axioms setAt_reversed_ne

end CIRISHolon.AxisSign
