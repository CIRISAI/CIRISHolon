/-
# What the tau's act makes stands in the two orders, the turning with the fading

Step 5 makes the matter excess out of the two orders of the frame: matter travels and is then read, antimatter is read
and then travels. The record's read fades what joins the tau's direction to the others. In a hot bath the tau's
coupling does one more thing to a lepton with its count kept: it turns the tau's direction against the others. This
file says where in the frame that turning stands.

## PROVED

1. ONE FRAME ON, WITH THE BATH BESIDE. Take the thing and its bath together, the bath with any memory. Antimatter's
   run is matter's run with every act at the strength of the frame after, and one act more (`acts_one_frame_on`). So
   whatever the act makes of the thing differs between the two in this alone. At one strength they hold one count
   (`one_strength_no_matter`).
2. BETWEEN ACTS THE THING'S OWN STATE MOVES BY ITS OWN TRAVEL. What the bath does on its own way cannot be seen in it
   (`own_travel`). A travel that knows nothing of the tau turns nothing (`own_rest`).
3. AN ACT IS ONE NUMBER. An act that touches the bath when the thing is the tau, and leaves it alone when it is not,
   keeps every count and every share, and multiplies what joins the tau to the others by one complex number, the mean
   of what it does to the bath (`act_keeps`, `act_cross`).
4. THE TURNING IS MADE BY PAIRS OF ACTS. Met once, a bath at rest gives a real number: the fading alone
   (`one_act_fades`). Met again before it has forgotten, it gives `cos a cos b + i sin a sin b`: a turning that goes
   as the product of the two acts' strengths, as the fading does (`two_acts_turn`).
5. THE CHANGE OF THE READ IS THE CHANGE OF THAT NUMBER. A read with the number `c` keeps the count (`turnRead_trace`);
   two in a row are one with the numbers multiplied (`turnRead_mul`); at a real number it is the record's read
   (`turnRead_real`). Two reads differ by the difference of their numbers on what joins the tau to the others, its
   fading and its turning alike (`turnRead_change`). That difference is what `ExcessSum.gap_step_shared` adds up.

## WHAT THIS DOES NOT GIVE

* A turning that the travel makes by itself. By 2 the travel then has to know the tau, and the record's travel does
  not.
* The size of the turning or of the fading.
* Where a reaction stands that moves a count, such as the lepton passing into its right-handed partner. Step 5 asks of
  what stands in the two orders that it keep the count; 3 to 5 are about that.
* That the act's strength belongs to the frame and not to the moment. Step 5 takes it so, and so does 1.

## RELATIONAL

The turning is no property of the thing. It is what two meetings with one bath leave, and it is gone when the bath has
forgotten the first.

## CREDIT

The two orders: `StraightLine.one_frame_apart`, `WalkCPT.lean`, and the record's run of the read with its bath
(`ANTIPARTICLE_FRAME1_RUN.md`). Fading and energy shift as the two halves of one second-order sum over a bath's
memory: F. Bloch (1957), A. G. Redfield (1957), E. B. Davies (1974). The tau's turning in a hot bath: R. Barbieri, P.
Creminelli, A. Strumia and N. Tetradis (2000).
-/
import CIRISHolon.StraightLine
import Mathlib.LinearAlgebra.Matrix.Kronecker
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.ActShift

open CIRISHolon.StraightLine Matrix Complex
open scoped Kronecker ComplexConjugate

/-! ## 1. One frame on -/

/-- **Antimatter is matter with every act one frame on.** `J` holds the thing and its bath together, `E n` is the
travel of the frame, `A g` the act at the strength `g`. Nothing is asked of the bath's memory. -/
theorem acts_one_frame_on {J : Type} (E : ℕ → J → J) (A : ℝ → J → J) (g : ℕ → ℝ) (x0 : J)
    (h0 : A (g 0) x0 = x0) (n : ℕ) :
    A (g n) (antiRun E (fun k => A (g k)) x0 n) = matterRun E (fun k => A (g (k + 1))) x0 n :=
  one_frame_apart E (fun k => A (g (k + 1))) (fun k => A (g k)) x0 h0 (fun _ => rfl) n

/-- At one strength the two hold one count, whatever the act makes of the thing. -/
theorem one_strength_no_matter {J Z : Type} (E : ℕ → J → J) (A : ℝ → J → J) (g : ℝ) (x0 : J)
    (tr : J → Z) (h0 : A g x0 = x0) (htr : ∀ y, tr (A g y) = tr y) (n : ℕ) :
    tr (matterRun E (fun _ => A g) x0 n) = tr (antiRun E (fun _ => A g) x0 n) :=
  no_change_no_matter E (A g) x0 tr h0 htr n

/-! ## 2. The thing's own state -/

variable {σ β : Type} [Fintype σ] [Fintype β]

/-- The thing's own state: the bath is not looked at. -/
def own (Ω : Matrix (σ × β) (σ × β) ℂ) : Matrix σ σ ℂ := fun i j => ∑ b, Ω (i, b) (j, b)

/-- **Between acts the thing's own state moves by its own travel.** -/
theorem own_travel [DecidableEq β] (F : Matrix σ σ ℂ) (G : Matrix β β ℂ) (hG : Gᴴ * G = 1)
    (Ω : Matrix (σ × β) (σ × β) ℂ) :
    own ((F ⊗ₖ G) * Ω * (F ⊗ₖ G)ᴴ) = F * own Ω * Fᴴ := by
  have hg : ∀ c d, ∑ b, G b c * star (G b d) = if d = c then 1 else 0 := by
    intro c d
    have h := congrFun (congrFun hG d) c
    simp only [Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.one_apply] at h
    rw [← h]
    exact Finset.sum_congr rfl fun b _ => mul_comm _ _
  ext i j
  simp only [own, Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.kroneckerMap_apply, Fintype.sum_prod_type,
    star_mul', Finset.sum_mul, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun l _ => ?_
  calc ∑ b, ∑ d, ∑ k, ∑ c, F i k * G b c * Ω (k, c) (l, d) * (star (F j l) * star (G b d))
      = ∑ d, ∑ k, ∑ c, F i k * Ω (k, c) (l, d) * star (F j l) * ∑ b, G b c * star (G b d) := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun d _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun k _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun c _ => ?_
        rw [Finset.mul_sum]
        exact Finset.sum_congr rfl fun b _ => by ring
    _ = ∑ k, ∑ d, F i k * Ω (k, d) (l, d) * star (F j l) := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun k _ => Finset.sum_congr rfl fun d _ => ?_
        simp only [hg, mul_ite, mul_one, mul_zero, Finset.sum_ite_eq, Finset.mem_univ, ite_true]

/-- A travel that does not know the tau leaves the thing's own state as it is. -/
theorem own_rest [DecidableEq σ] [DecidableEq β] (G : Matrix β β ℂ) (hG : Gᴴ * G = 1)
    (Ω : Matrix (σ × β) (σ × β) ℂ) :
    own (((1 : Matrix σ σ ℂ) ⊗ₖ G) * Ω * ((1 : Matrix σ σ ℂ) ⊗ₖ G)ᴴ) = own Ω := by
  rw [own_travel 1 G hG, Matrix.one_mul, Matrix.conjTranspose_one, Matrix.mul_one]

/-! ## 3. An act is one number -/

variable [DecidableEq σ] [DecidableEq β]

/-- The act: when the thing is the tau the bath goes through `V`, when it is not the bath is left alone. -/
def act (t : σ) (V : Matrix β β ℂ) : Matrix (σ × β) (σ × β) ℂ :=
  fun p q => if p.1 = q.1 then (if p.1 = t then V p.2 q.2 else (1 : Matrix β β ℂ) p.2 q.2) else 0

/-- What the act does to the bath when the thing is `i`. -/
def side (t : σ) (V : Matrix β β ℂ) (i : σ) : Matrix β β ℂ := if i = t then V else 1

omit [Fintype σ] [Fintype β] in
theorem act_apply (t : σ) (V : Matrix β β ℂ) (i j : σ) (b c : β) :
    act t V (i, b) (j, c) = if i = j then side t V i b c else 0 := by
  by_cases h : i = t <;> simp only [act, side, h, ite_true, ite_false]

/-- The act on a thing in the state `x` and a bath in the state `ρ`, seen on the thing. -/
theorem own_act (t : σ) (V ρ : Matrix β β ℂ) (x : Matrix σ σ ℂ) (i j : σ) :
    own (act t V * (x ⊗ₖ ρ) * (act t V)ᴴ) i j =
      x i j * (side t V i * ρ * (side t V j)ᴴ).trace := by
  simp only [own, Matrix.mul_apply, Matrix.conjTranspose_apply, Matrix.kroneckerMap_apply, Fintype.sum_prod_type,
    act_apply, Matrix.trace, Matrix.diag_apply, Finset.mul_sum, Finset.sum_mul]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Finset.sum_eq_single j]
  · refine Finset.sum_congr rfl fun d _ => ?_
    rw [Finset.sum_eq_single i]
    · refine Finset.sum_congr rfl fun c _ => ?_
      simp only [ite_true]
      ring
    · intro k _ hk
      exact Finset.sum_eq_zero fun c _ => by simp only [Ne.symm hk, ite_false, zero_mul]
    · intro h; exact absurd (Finset.mem_univ i) h
  · intro l _ hl
    refine Finset.sum_eq_zero fun d _ => ?_
    simp only [Ne.symm hl, ite_false, star_zero, mul_zero, Finset.sum_const_zero]
  · intro h; exact absurd (Finset.mem_univ j) h

/-- **An act keeps every share**: the tau's own, and all there is among the others. -/
theorem act_keeps (t : σ) (V ρ : Matrix β β ℂ) (hV : Vᴴ * V = 1) (hρ : ρ.trace = 1) (x : Matrix σ σ ℂ)
    (i j : σ) (hij : i = t ↔ j = t) :
    own (act t V * (x ⊗ₖ ρ) * (act t V)ᴴ) i j = x i j := by
  rw [own_act]
  by_cases h : i = t
  · rw [side, side, ite_eq_left h, ite_eq_left (hij.mp h), Matrix.trace_mul_cycle, hV, Matrix.one_mul, hρ, mul_one]
  · rw [side, side, ite_eq_right h, ite_eq_right (fun hj => h (hij.mpr hj)), Matrix.one_mul,
      Matrix.conjTranspose_one, Matrix.mul_one, hρ, mul_one]

/-- **What joins the tau to another direction is multiplied by one number**, the mean of what the act does to the
bath. -/
theorem act_cross (t j : σ) (V ρ : Matrix β β ℂ) (x : Matrix σ σ ℂ) (hj : j ≠ t) :
    own (act t V * (x ⊗ₖ ρ) * (act t V)ᴴ) t j = (V * ρ).trace * x t j := by
  rw [own_act, side, side, ite_eq_left rfl, ite_eq_right hj, Matrix.conjTranspose_one, Matrix.mul_one, mul_comm]

/-! ## 4. One act fades, two turn -/

/-- The act's turn of a two-state bath about its first axis, by `a`. -/
noncomputable def firstTurn (a : ℝ) : Matrix (Fin 2) (Fin 2) ℂ := !![cos a, -(I * sin a); -(I * sin a), cos a]

/-- The same act met after the bath has gone a quarter of its own way round: about the second axis, by `b`. -/
noncomputable def laterTurn (b : ℝ) : Matrix (Fin 2) (Fin 2) ℂ := !![cos b, -(sin b : ℂ); (sin b : ℂ), cos b]

/-- The bath at rest. -/
def atRest : Matrix (Fin 2) (Fin 2) ℂ := !![1, 0; 0, 0]

/-- **Met once, the bath gives a real number: a fading and no turning.** -/
theorem one_act_fades (a b : ℝ) :
    (firstTurn a * atRest).trace = (Real.cos a : ℂ) ∧ (laterTurn b * atRest).trace = (Real.cos b : ℂ) := by
  constructor <;>
    simp only [firstTurn, laterTurn, atRest, Matrix.trace_fin_two, Matrix.mul_apply, Fin.sum_univ_two, Matrix.of_apply,
      Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one, mul_one, mul_zero, add_zero,
      Complex.ofReal_cos]

/-- **Met twice before it has forgotten, it gives a turning**, and the turning goes as the product of the two acts. -/
theorem two_acts_turn (a b : ℝ) :
    (laterTurn b * firstTurn a * atRest).trace =
      (Real.cos a * Real.cos b : ℝ) + (Real.sin a * Real.sin b : ℝ) * I := by
  simp only [firstTurn, laterTurn, atRest, Matrix.trace_fin_two, Matrix.mul_apply, Fin.sum_univ_two, Matrix.of_apply,
    Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_fin_one, mul_one, mul_zero, add_zero,
    Complex.ofReal_mul, Complex.ofReal_cos, Complex.ofReal_sin]
  ring

/-! ## 5. The read with its turning -/

section Read

variable {ι : Type} [Fintype ι] [DecidableEq ι]

/-- The read of the direction `P` with the one number `c`: what joins `P` to the rest is multiplied by `c` on the one
side and by its conjugate on the other. -/
def turnRead (P : Matrix ι ι ℂ) (c : ℂ) (X : Matrix ι ι ℂ) : Matrix ι ι ℂ :=
  X - (1 - c) • (P * X * (1 - P)) - (1 - conj c) • ((1 - P) * X * P)

/-- It keeps the count. -/
theorem turnRead_trace (P : Matrix ι ι ℂ) (hP : P * P = P) (c : ℂ) (X : Matrix ι ι ℂ) :
    (turnRead P c X).trace = X.trace := by
  have h1 : (P * X * (1 - P)).trace = 0 := by
    rw [Matrix.trace_mul_cycle, Matrix.sub_mul, Matrix.one_mul, hP, sub_self, Matrix.zero_mul, Matrix.trace_zero]
  have h2 : ((1 - P) * X * P).trace = 0 := by
    rw [Matrix.trace_mul_cycle, Matrix.mul_sub, Matrix.mul_one, hP, sub_self, Matrix.zero_mul, Matrix.trace_zero]
  rw [turnRead, Matrix.trace_sub, Matrix.trace_sub, Matrix.trace_smul, Matrix.trace_smul, h1, h2, smul_zero, smul_zero,
    sub_zero, sub_zero]

/-- **The change of the read is the change of its number**, the fading and the turning alike. -/
theorem turnRead_change (P : Matrix ι ι ℂ) (c d : ℂ) (X : Matrix ι ι ℂ) :
    turnRead P c X - turnRead P d X =
      (c - d) • (P * X * (1 - P)) + conj (c - d) • ((1 - P) * X * P) := by
  simp only [turnRead, map_sub, sub_smul, one_smul]
  abel

/-- At a real number it is the record's read: what it takes is `P X + X P - 2 P X P`. -/
theorem turnRead_real (P : Matrix ι ι ℂ) (e : ℝ) (X : Matrix ι ι ℂ) :
    turnRead P (e : ℂ) X = X - (1 - (e : ℂ)) • (P * X + X * P - (2 : ℂ) • (P * X * P)) := by
  have h : P * X * (1 - P) + (1 - P) * X * P = P * X + X * P - (2 : ℂ) • (P * X * P) := by
    rw [Matrix.mul_sub, Matrix.mul_one, Matrix.sub_mul, Matrix.sub_mul, Matrix.one_mul, two_smul]
    abel
  rw [turnRead, Complex.conj_ofReal, sub_sub, ← smul_add, h]

/-- Two reads in a row are one, with the numbers multiplied. -/
theorem turnRead_mul (P : Matrix ι ι ℂ) (hP : P * P = P) (c d : ℂ) (X : Matrix ι ι ℂ) :
    turnRead P c (turnRead P d X) = turnRead P (c * d) X := by
  have hQ : (1 - P) * (1 - P) = 1 - P := by
    rw [Matrix.sub_mul, Matrix.one_mul, Matrix.mul_sub, Matrix.mul_one, hP, sub_self, sub_zero]
  have hPQ : P * (1 - P) = 0 := by rw [Matrix.mul_sub, Matrix.mul_one, hP, sub_self]
  have hQP : (1 - P) * P = 0 := by rw [Matrix.sub_mul, Matrix.one_mul, hP, sub_self]
  unfold turnRead
  generalize (1 - P) = Q at hQ hPQ hQP ⊢
  have a1 : P * (P * X * Q) * Q = P * X * Q := by
    rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, hP, Matrix.mul_assoc _ Q Q, hQ]
  have a2 : P * (Q * X * P) * Q = 0 := by
    rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, hPQ, Matrix.zero_mul, Matrix.zero_mul, Matrix.zero_mul]
  have a3 : Q * (P * X * Q) * P = 0 := by
    rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, hQP, Matrix.zero_mul, Matrix.zero_mul, Matrix.zero_mul]
  have a4 : Q * (Q * X * P) * P = Q * X * P := by
    rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, hQ, Matrix.mul_assoc _ P P, hP]
  simp only [Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul, a1, a2, a3, a4, smul_zero, sub_zero,
    map_mul]
  module

end Read

/- PLANTED FALSE (must fail): with every strength left at its own frame the two runs are one act apart.
theorem acts_one_frame_on_planted {J : Type} (E : ℕ → J → J) (A : ℝ → J → J) (g : ℕ → ℝ) (x0 : J)
    (h0 : A (g 0) x0 = x0) (n : ℕ) :
    A (g n) (antiRun E (fun k => A (g k)) x0 n) = matterRun E (fun k => A (g k)) x0 n := by
  with_reducible exact acts_one_frame_on E A g x0 h0 n
-/

/- PLANTED FALSE (must fail): a bath that is stretched on its way is not seen either.
theorem own_rest_planted {σ β : Type} [Fintype σ] [Fintype β] [DecidableEq σ] [DecidableEq β] (G : Matrix β β ℂ)
    (Ω : Matrix (σ × β) (σ × β) ℂ) :
    own (((1 : Matrix σ σ ℂ) ⊗ₖ G) * Ω * ((1 : Matrix σ σ ℂ) ⊗ₖ G)ᴴ) = own Ω := by
  with_reducible exact own_rest G (by with_reducible rfl) Ω
-/

/- PLANTED FALSE (must fail): what joins the tau to the others is kept as the shares are.
theorem act_cross_planted {σ β : Type} [Fintype σ] [Fintype β] [DecidableEq σ] [DecidableEq β] (t j : σ)
    (V ρ : Matrix β β ℂ) (x : Matrix σ σ ℂ) (hj : j ≠ t) :
    own (act t V * (x ⊗ₖ ρ) * (act t V)ᴴ) t j = ρ.trace * x t j := by
  with_reducible exact act_cross t j V ρ x hj
-/

/- PLANTED FALSE (must fail): two acts on a bath that remembers leave a real number.
theorem two_acts_turn_planted (a b : ℝ) :
    (laterTurn b * firstTurn a * atRest).trace = ((Real.cos a * Real.cos b : ℝ) : ℂ) := by
  with_reducible exact two_acts_turn a b
-/

/- PLANTED FALSE (must fail): the change of the read holds the change of its fading alone.
theorem turnRead_change_planted {ι : Type} [Fintype ι] [DecidableEq ι] (P : Matrix ι ι ℂ) (c d : ℂ)
    (X : Matrix ι ι ℂ) :
    turnRead P c X - turnRead P d X =
      ((c.re - d.re : ℝ) : ℂ) • (P * X * (1 - P)) + ((c.re - d.re : ℝ) : ℂ) • ((1 - P) * X * P) := by
  with_reducible exact turnRead_change P c d X
-/

end CIRISHolon.ActShift
