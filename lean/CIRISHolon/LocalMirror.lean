/-
# A thing and its mirror meeting on the spot: light goes equally fast in every direction

The walk leaves 35 points besides light's where a level is at rest (`BeatNodesComplete.lean`). `LightLine.lean` shows
that the mass the record's prices use on them is no step of finite reach, and that light pays for any that is. This
file is about a step that is: the thing walks the record's beat, its mirror walks the beat's image, and the two meet
on the spot, four times a beat.

## PROVED

1. WHERE THE TWO SHARE A CELL. The thing is the beat from its second hop. The mirror is the beat's image in the plane
   `x = y` from its twelfth hop, and each of its hops goes the other way. They have done the same half cells on every
   axis after hops 1, 7, 13 and 15, and after no other (`same_cells`, `shares`, `whole`).
2. LIGHT IS EVEN. At those places they meet: `exp(-i F (a + b sigma_y))`, `F` the change of the thing into its mirror
   and back. Let `a` add up to `theta, 0, -theta, 0` and `b` to `u, v, w, 0`. Where `1 + 3 exp(2iv) = 4 cos(theta)^2
   exp(2iu)` the step stands still at light's point, and its first order there squares to one number, the same in
   every direction (`step_first`, `even_light`, `light_goes`). Every `theta` up to an eighth of a whole turn has such
   a `u` and `v` (`strengths`), and `w` is free.
3. WHAT LIGHT LACKS. The square of its speed is `1 - (4/9) sin(theta)^2 (5 - 3 sin(theta)^2)` (`speed2_is`): one cell
   a frame only where nothing meets (`speed2_one`).
4. THE LINE THE MEETINGS LOOK ALONG. Seen from behind two sets of meetings, two axes of the motion share just what the
   line they look along has on both, and only as far as the sets differ in what feels the spin (`shared`). So where
   light is even and the meetings are weak, a line with a part on two axes lets nothing that feels the spin stand
   between their hops (`apart`), and a line with a part on all three lets nothing feel the spin at all
   (`blind_off_axis`). This holds for any hops and any number of meetings. Along colour the rule above is blind to the
   spin (`colour_blind`).
5. BLIND TO THE SPIN. Then the two stand to each other by a plain number at a corner of the zone. Along an axis that
   lifts every level just where the number is not zero and the two go opposite ways (`rest_iff`).
6. There is such a pair, in two blocks of two (`there`).

## WHAT THIS DOES NOT GIVE

* That all 35 are lifted. That is a certificate over the whole zone in floating point with room for rounding,
  `conformance/unify/local_mirror/zone.mjs`, at three strengths. That a blind meeting leaves a corner in each of the
  744 arrangements that have a meeting inside the beat is a count in whole numbers, `blind.mjs` there.
* Where the strengths come from. `theta` and `w` are free, and nothing here takes them from the read.
* A home for the mirror. A mix of a thing and its mirror keeps light's charge. It does not keep the weak force's.
* A price. No loop is taken on this step.

## RELATIONAL

A meeting acts where the two are in one cell, by what the two are to each other, and nothing else enters. The line it
looks along is the one thing it takes from outside the pair, and light shows which lines that can be.

## CREDIT

A strictly local walk in three dimensions with one massless point, by strong turns blind to the spin between half
hops: S. Lee, doi:10.5281/zenodo.24512191 (2026). Two are left where light keeps its top speed: C. Gupta and A. J.
Short, arXiv:2601.15885. The mass that grows away from light's point: K. G. Wilson. The 36 points: `BeatNodes.lean`.
-/
import CIRISHolon.StraightLine
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Analysis.SpecialFunctions.Complex.Arg
import Mathlib.Analysis.Calculus.Deriv.Mul

namespace CIRISHolon.LocalMirror

open StraightLine

noncomputable section

/-! ### The two, hop by hop -/

/-- The mirror in the plane `x = y`: the first two axes change places. -/
def swapXY : Axis → Axis
  | ⟨0, _⟩ => 1
  | ⟨1, _⟩ => 0
  | ⟨2, _⟩ => 2

/-- The thing: the record's beat, from its second hop. -/
def thing : List SubStep := beat.rotate 1

/-- The mirror: the beat's image in the plane `x = y`, from its twelfth hop. Each of its hops goes the other way. -/
def mirror : List SubStep := (beat.rotate 11).map fun s => ⟨swapXY s.axis, s.size⟩

/-- Half cells done along an axis. -/
def done (l : List SubStep) (a : Axis) : ℕ := (l.map fun s => if s.axis = a then s.size else 0).sum

/-- The places where the two meet: after hops 1, 7, 13 and 15. -/
def stop : Fin 5 → ℕ := ![0, 1, 7, 13, 15]

/-- One stretch of hops, from one meeting to the next. -/
def stretch (l : List SubStep) (i : Fin 4) : List SubStep := (l.take (stop i.succ)).drop (stop i.castSucc)

theorem same_cells : ∀ n : Fin 16, (∀ a, done (thing.take n) a = done (mirror.take n) a) ↔ ∃ i, stop i = n := by
  decide

/-- Half cells of each axis in each stretch. -/
def share : Fin 4 → Axis → ℕ := ![![0, 1, 0], ![3, 2, 3], ![2, 3, 2], ![1, 0, 1]]

theorem shares : ∀ i a, done (stretch thing i) a = share i a ∧ done (stretch mirror i) a = share i a := by
  decide

theorem whole (l : List SubStep) (h : l = thing ∨ l = mirror) :
    stretch l 0 ++ stretch l 1 ++ stretch l 2 ++ stretch l 3 = l := by
  rcases h with rfl | rfl <;> decide

/-! ### What acts on the pair -/

/-- What acts on the pair: the spin's three (`σ`), which of the two it is (`Q`, one on the thing and minus one on the
mirror) and the change of one into the other (`F`). -/
structure Pair (A : Type*) [Ring A] where
  σ : Axis → A
  Q : A
  F : A
  sq_σ : ∀ a, σ a * σ a = 1
  anti : ∀ a b, a ≠ b → σ a * σ b = -(σ b * σ a)
  sq_Q : Q * Q = 1
  sq_F : F * F = 1
  FQ : F * Q = -(Q * F)
  Qσ : ∀ a, Q * σ a = σ a * Q
  Fσ : ∀ a, F * σ a = σ a * F

section Algebra

variable {A : Type*} [Ring A] (p : Pair A)

/-- The change that feels the spin along `y`. -/
def Pair.G : A := p.F * p.σ 1

theorem sq_G : p.G * p.G = 1 := by
  rw [Pair.G, mul_assoc, ← mul_assoc (p.σ 1), ← p.Fσ 1, mul_assoc p.F, p.sq_σ 1, mul_one, p.sq_F]

theorem F_G : p.F * p.G = p.G * p.F := by
  rw [Pair.G, mul_assoc, ← p.Fσ 1]

/-- One axis of the pair's motion: the thing one way, the mirror the other. -/
def Pair.X (a : Axis) : A := p.σ a * p.Q

theorem F_X (a : Axis) : p.F * p.X a = -(p.X a * p.F) := by
  rw [Pair.X, ← mul_assoc, p.Fσ a, mul_assoc, p.FQ, mul_neg, mul_assoc]

theorem G_X_off (a : Axis) (h : a ≠ 1) : p.G * p.X a = p.X a * p.G := by
  rw [Pair.G, mul_assoc, Pair.X, ← mul_assoc (p.σ 1), p.anti 1 a h.symm, neg_mul, mul_neg, mul_assoc (p.σ a),
    ← p.Qσ 1, ← mul_assoc p.F, p.Fσ a, mul_assoc (p.σ a), ← mul_assoc p.F, p.FQ, neg_mul, mul_neg, neg_neg]
  simp only [mul_assoc]

theorem G_X_on : p.G * p.X 1 = -(p.X 1 * p.G) := by
  rw [Pair.G, Pair.X, mul_assoc, ← mul_assoc (p.σ 1) (p.σ 1), p.sq_σ 1, one_mul, p.FQ, mul_assoc (p.σ 1),
    ← mul_assoc p.Q, mul_assoc p.Q p.F, p.Fσ 1, ← mul_assoc p.Q, p.Qσ 1, ← mul_assoc, ← mul_assoc, p.sq_σ 1, one_mul]

theorem X_X (a : Axis) : p.X a * p.X a = 1 := by
  rw [Pair.X, mul_assoc, ← mul_assoc p.Q, p.Qσ a, mul_assoc, p.sq_Q, mul_one, p.sq_σ a]

theorem X_anti (a b : Axis) (h : a ≠ b) : p.X a * p.X b = -(p.X b * p.X a) := by
  rw [Pair.X, Pair.X, mul_assoc, ← mul_assoc p.Q, p.Qσ b, mul_assoc (p.σ b), p.sq_Q, mul_one, mul_assoc (p.σ b),
    ← mul_assoc p.Q, p.Qσ a, mul_assoc (p.σ a), p.sq_Q, mul_one, p.anti a b h]

variable [Algebra ℂ A]

/-- The turn by `x` about `G`: `exp(-i x G)` when `G` squares to one. -/
def turn (x : ℝ) (G : A) : A := (Real.cos x : ℂ) • (1 : A) - (Complex.I * Real.sin x) • G

theorem turn_zero (G : A) : turn 0 G = 1 := by simp [turn]

theorem turn_add {G : A} (h : G * G = 1) (x y : ℝ) : turn x G * turn y G = turn (x + y) G := by
  have hI := Complex.I_sq
  simp only [turn, sub_mul, mul_sub, smul_mul_smul_comm, one_mul, mul_one, h, Real.cos_add, Real.sin_add]
  push_cast
  match_scalars
  · linear_combination (Complex.sin x * Complex.sin y) * hI
  · ring

theorem turn_comm {G H : A} (h : G * H = H * G) (x y : ℝ) : turn x G * turn y H = turn y H * turn x G := by
  simp only [turn, sub_mul, mul_sub, smul_mul_smul_comm, one_mul, mul_one, h]
  match_scalars <;> ring

/-- Past something that anticommutes with `G` a turn about `G` goes over into the turn back. -/
theorem turn_past {G X : A} (h : G * X = -(X * G)) (x : ℝ) : turn x G * X = X * turn (-x) G := by
  simp only [turn, sub_mul, mul_sub, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, h, Real.cos_neg, Real.sin_neg]
  push_cast
  match_scalars <;> ring

theorem turn_by {G X : A} (h : G * X = X * G) (x : ℝ) : turn x G * X = X * turn x G := by
  simp only [turn, sub_mul, mul_sub, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, h]

/-- A meeting of strengths `a` (blind to the spin) and `b` (feeling it along `y`): `exp(-i F (a + b σ_y))`. -/
def met (a b : ℝ) : A := turn a p.F * turn b p.G

theorem met_add (a b a' b' : ℝ) : met p a b * met p a' b' = met p (a + a') (b + b') := by
  rw [met, met, met, mul_assoc, ← mul_assoc (turn b p.G), turn_comm (F_G p).symm b a', mul_assoc (turn a' p.F),
    ← mul_assoc (turn a p.F), turn_add p.sq_F, turn_add (sq_G p)]

theorem met_zero : met p 0 0 = 1 := by rw [met, turn_zero, turn_zero, one_mul]

/-- Seen from behind a meeting, motion along an axis the spin part does not lie on is turned by twice the blind
part. -/
theorem seen_off (a : Axis) (h : a ≠ 1) (x y : ℝ) :
    met p (-x) (-y) * p.X a * met p x y = p.X a * turn (2 * x) p.F := by
  rw [met, mul_assoc (turn (-x) p.F), turn_by (G_X_off p a h), ← mul_assoc (turn (-x) p.F), turn_past (F_X p a),
    neg_neg, mul_assoc (p.X a), mul_assoc (p.X a), met, mul_assoc (turn x p.F), ← mul_assoc (turn (-y) p.G),
    turn_comm (F_G p).symm, mul_assoc (turn x p.F) (turn (-y) p.G), turn_add (sq_G p), neg_add_cancel, turn_zero,
    mul_one, turn_add p.sq_F, two_mul]

/-- Along the axis the spin part lies on, both parts turn it. -/
theorem seen_on (x y : ℝ) :
    met p (-x) (-y) * p.X 1 * met p x y = p.X 1 * (turn (2 * x) p.F * turn (2 * y) p.G) := by
  rw [met, mul_assoc (turn (-x) p.F), turn_past (G_X_on p), neg_neg, ← mul_assoc (turn (-x) p.F), turn_past (F_X p 1),
    neg_neg, mul_assoc (p.X 1), mul_assoc (p.X 1), met, mul_assoc (turn x p.F), ← mul_assoc (turn y p.G),
    turn_comm (F_G p).symm, mul_assoc (turn x p.F) (turn y p.G), turn_add (sq_G p), ← mul_assoc (turn x p.F),
    turn_add p.sq_F, two_mul, two_mul]

/-! ### Light goes equally fast in every direction -/

/-- Three motions that anticommute, each turned by what they all turn alike: one square in every direction. -/
theorem even_core {X Y Z P P' R R' : A} {m : ℂ} (hX : X * X = 1) (hY : Y * Y = 1) (hZ : Z * Z = 1)
    (hXY : X * Y = -(Y * X)) (hXZ : X * Z = -(Z * X)) (hYZ : Y * Z = -(Z * Y)) (pX : P * X = X * P')
    (pY : P * Y = Y * P') (pZ : P * Z = Z * P')
    (rX : R * X = X * R) (rZ : R * Z = Z * R) (rY : R * Y = Y * R') (PR : P * R = R * P)
    (hP : P' * P = m • (1 : A)) (hR : R' * R = 1) (x y z : ℂ) :
    (x • (X * P) + y • (Y * (P * R)) + z • (Z * P)) * (x • (X * P) + y • (Y * (P * R)) + z • (Z * P)) =
      (m * (x ^ 2 + y ^ 2 + z ^ 2)) • (1 : A) := by
  have xx : X * P * (X * P) = m • (1 : A) := by
    rw [mul_assoc, ← mul_assoc P, pX, mul_assoc X, hP, ← mul_assoc, hX, one_mul]
  have zz : Z * P * (Z * P) = m • (1 : A) := by
    rw [mul_assoc, ← mul_assoc P, pZ, mul_assoc Z, hP, ← mul_assoc, hZ, one_mul]
  have xz : X * P * (Z * P) = m • (X * Z) := by
    rw [mul_assoc, ← mul_assoc P, pZ, mul_assoc Z, hP, ← mul_assoc, mul_smul_comm, mul_one]
  have zx : Z * P * (X * P) = m • (Z * X) := by
    rw [mul_assoc, ← mul_assoc P, pX, mul_assoc X, hP, ← mul_assoc, mul_smul_comm, mul_one]
  have xy : X * P * (Y * (P * R)) = m • (X * Y * R) := by
    rw [mul_assoc, ← mul_assoc P, pY, mul_assoc Y, ← mul_assoc P', hP, smul_mul_assoc, one_mul, mul_smul_comm,
      mul_smul_comm, mul_assoc]
  have zy : Z * P * (Y * (P * R)) = m • (Z * Y * R) := by
    rw [mul_assoc, ← mul_assoc P, pY, mul_assoc Y, ← mul_assoc P', hP, smul_mul_assoc, one_mul, mul_smul_comm,
      mul_smul_comm, mul_assoc]
  have yx : Y * (P * R) * (X * P) = m • (Y * X * R) := by
    rw [PR, mul_assoc, mul_assoc R, ← mul_assoc P, pX, mul_assoc X, hP, mul_smul_comm, mul_one, mul_smul_comm, rX,
      mul_smul_comm, mul_assoc]
  have yz : Y * (P * R) * (Z * P) = m • (Y * Z * R) := by
    rw [PR, mul_assoc, mul_assoc R, ← mul_assoc P, pZ, mul_assoc Z, hP, mul_smul_comm, mul_one, mul_smul_comm, rZ,
      mul_smul_comm, mul_assoc]
  have yy : Y * (P * R) * (Y * (P * R)) = m • (1 : A) := by
    rw [PR, mul_assoc, mul_assoc R, ← mul_assoc P, pY, mul_assoc Y, ← PR, ← mul_assoc P', hP, smul_mul_assoc, one_mul,
      ← mul_assoc R, rY, mul_assoc Y, mul_smul_comm, hR, mul_smul_comm, mul_one, mul_smul_comm, hY]
  simp only [add_mul, mul_add, smul_mul_smul_comm, xx, zz, xz, zx, xy, zy, yx, yz, yy, hXY, hXZ, hYZ, neg_mul,
    smul_neg, smul_smul]
  match_scalars <;> ring

/-- What the meetings leave of light's motion: a slower part and a turn. -/
def slow (θ : ℝ) : A := ((1 + 2 * Real.cos (2 * θ)) / 3 : ℂ) • (1 : A) - (Complex.I * (Real.sin (2 * θ) / 3)) • p.F

theorem slow_is (θ : ℝ) : (6 : ℂ) • slow p θ = (3 : ℂ) • turn (2 * θ) p.F + (2 : ℂ) • (1 : A) + turn (2 * -θ) p.F := by
  simp only [slow, turn, mul_neg, Real.cos_neg, Real.sin_neg]
  push_cast
  match_scalars <;> ring

/-- The strengths that make light even: `1 + 3 exp(2iv) = 4 cos² θ exp(2iu)`, real part and imaginary part. -/
def Even (θ u v : ℝ) : Prop :=
  1 + 3 * Real.cos (2 * v) = (2 + 2 * Real.cos (2 * θ)) * Real.cos (2 * u) ∧
    3 * Real.sin (2 * v) = (2 + 2 * Real.cos (2 * θ)) * Real.sin (2 * u)

theorem along_spin {θ u v : ℝ} (h : Even θ u v) :
    (1 : A) + (2 : ℂ) • (turn (2 * θ) p.F * turn (2 * u) p.G) + (3 : ℂ) • turn (2 * v) p.G =
      (6 : ℂ) • (slow p θ * turn (2 * u) p.G) := by
  obtain ⟨h1, h2⟩ := h
  have h1' : (1 : ℂ) + 3 * Complex.cos (2 * v) = (2 + 2 * Complex.cos (2 * θ)) * Complex.cos (2 * u) := by
    exact_mod_cast h1
  have h2' : (3 : ℂ) * Complex.sin (2 * v) = (2 + 2 * Complex.cos (2 * θ)) * Complex.sin (2 * u) := by exact_mod_cast h2
  simp only [slow, turn, sub_mul, mul_sub, smul_mul_smul_comm, one_mul, mul_one]
  push_cast
  match_scalars
  · linear_combination h1'
  · ring
  · linear_combination (-Complex.I) * h2'
  · ring


/-- The square of light's speed, in cells a frame. -/
def speed2 (θ : ℝ) : ℝ := ((1 + 2 * Real.cos (2 * θ)) ^ 2 + Real.sin (2 * θ) ^ 2) / 9

theorem slow_past (θ : ℝ) (a : Axis) : slow p θ * p.X a = p.X a * slow p (-θ) := by
  simp only [slow, sub_mul, mul_sub, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, F_X, mul_neg, Real.cos_neg,
    Real.sin_neg]
  push_cast
  match_scalars <;> ring

theorem slow_back (θ : ℝ) : slow p (-θ) * slow p θ = (speed2 θ : ℂ) • (1 : A) := by
  have hI := Complex.I_sq
  simp only [slow, sub_mul, mul_sub, smul_mul_smul_comm, one_mul, mul_one, p.sq_F, mul_neg, Real.cos_neg,
    Real.sin_neg, speed2]
  push_cast
  match_scalars
  · linear_combination (-(Complex.sin (2 * θ)) ^ 2 / 9) * hI
  · ring

theorem slow_G (θ x : ℝ) : slow p θ * turn x p.G = turn x p.G * slow p θ := by
  have h := F_G p
  simp only [slow, turn, sub_mul, mul_sub, smul_mul_smul_comm, one_mul, mul_one, h]
  match_scalars <;> ring

/-- Running sums of the blind strengths, stretch by stretch. -/
def blind (θ : ℝ) : Fin 4 → ℝ := ![0, θ, 0, -θ]

/-- Running sums of the strengths that feel the spin. -/
def felt (u v w : ℝ) : Fin 4 → ℝ := ![0, u, v, w]

/-- Light's cone: each stretch's motion, seen from behind the meetings before it. In cells a frame. -/
def cone (al be : Fin 4 → ℝ) (k : Axis → ℝ) : A :=
  ∑ i, met p (-al i) (-be i) * (∑ a, ((share i a : ℂ) / 6 * k a) • p.X a) * met p (al i) (be i)

theorem cone_is {θ u v : ℝ} (h : Even θ u v) (w : ℝ) (k : Axis → ℝ) : cone p (blind θ) (felt u v w) k =
    (k 0 : ℂ) • (p.X 0 * slow p θ) + (k 1 : ℂ) • (p.X 1 * (slow p θ * turn (2 * u) p.G)) +
      (k 2 : ℂ) • (p.X 2 * slow p θ) := by
  have e1 : slow p θ = (1 / 6 : ℂ) • ((3 : ℂ) • turn (2 * θ) p.F + (2 : ℂ) • (1 : A) + turn (2 * -θ) p.F) := by
    rw [← slow_is, smul_smul]; norm_num
  have e2 : slow p θ * turn (2 * u) p.G = (1 / 6 : ℂ) • ((1 : A) + (2 : ℂ) • (turn (2 * θ) p.F * turn (2 * u) p.G) +
      (3 : ℂ) • turn (2 * v) p.G) := by rw [along_spin p h, smul_smul]; norm_num
  rw [e2, e1]
  have s0 : ∀ x y, met p (-x) (-y) * p.X 0 * met p x y = p.X 0 * turn (2 * x) p.F := seen_off p 0 (by decide)
  have s2 : ∀ x y, met p (-x) (-y) * p.X 2 * met p x y = p.X 2 * turn (2 * x) p.F := seen_off p 2 (by decide)
  have s1 := seen_on p
  simp only [cone, Fin.sum_univ_four, Fin.sum_univ_three, mul_add, add_mul, mul_smul_comm, smul_mul_assoc, s0, s1, s2]
  have b0 : blind θ 0 = 0 := rfl
  have b1 : blind θ 1 = θ := rfl
  have b2 : blind θ 2 = 0 := rfl
  have b3 : blind θ 3 = -θ := rfl
  have f0 : felt u v w 0 = 0 := rfl
  have f1 : felt u v w 1 = u := rfl
  have f2 : felt u v w 2 = v := rfl
  have h0 : share 0 0 = 0 ∧ share 0 1 = 1 ∧ share 0 2 = 0 := ⟨rfl, rfl, rfl⟩
  have h1 : share 1 0 = 3 ∧ share 1 1 = 2 ∧ share 1 2 = 3 := ⟨rfl, rfl, rfl⟩
  have h2 : share 2 0 = 2 ∧ share 2 1 = 3 ∧ share 2 2 = 2 := ⟨rfl, rfl, rfl⟩
  have h3 : share 3 0 = 1 ∧ share 3 1 = 0 ∧ share 3 2 = 1 := ⟨rfl, rfl, rfl⟩
  simp only [b0, b1, b2, b3, f0, f1, f2, h0, h1, h2, h3, mul_zero, turn_zero, one_mul, mul_one]
  push_cast
  module

/-- **Light is even.** With these strengths light goes equally fast in every direction, at any strength. -/
theorem even_light {θ u v : ℝ} (h : Even θ u v) (w : ℝ) (k : Axis → ℝ) :
    cone p (blind θ) (felt u v w) k * cone p (blind θ) (felt u v w) k =
      ((speed2 θ : ℂ) * ((k 0 : ℂ) ^ 2 + (k 1 : ℂ) ^ 2 + (k 2 : ℂ) ^ 2)) • (1 : A) := by
  rw [cone_is p h]
  refine even_core (P' := slow p (-θ)) (R' := turn (-(2 * u)) p.G) (X_X p 0) (X_X p 1) (X_X p 2)
    (X_anti p 0 1 (by decide)) (X_anti p 0 2 (by decide)) (X_anti p 1 2 (by decide)) (slow_past p θ 0) (slow_past p θ 1)
    (slow_past p θ 2) (turn_by (G_X_off p 0 (by decide)) _) (turn_by (G_X_off p 2 (by decide)) _)
    (turn_past (G_X_on p) _)
    (slow_G p θ _) (slow_back p θ) ?_ _ _ _
  rw [turn_add (sq_G p), neg_add_cancel, turn_zero]

end Algebra

/-! ### The step itself, and its first order round light's point -/

section Step

variable {A : Type*} [NormedRing A] [NormedAlgebra ℂ A] (p : Pair A)

/-- The hops of one of the two on a wave, the newest on the left. `w` is one for the thing and minus one for the
mirror. -/
def hops (w : ℝ) (k : Axis → ℝ) : List SubStep → A
  | [] => 1
  | s :: l => hops w k l * turn (w * (s.size * k s.axis / 2)) (p.σ s.axis)

theorem turn_deriv (c : ℝ) (G : A) : HasDerivAt (fun t : ℝ => turn (t * c) G) (-(Complex.I * c) • G) 0 := by
  have h1 : HasDerivAt (fun t : ℝ => Real.cos (t * c)) (-Real.sin (0 * c) * c) 0 := (hasDerivAt_mul_const c).cos
  have h2 : HasDerivAt (fun t : ℝ => Real.sin (t * c)) (Real.cos (0 * c) * c) 0 := (hasDerivAt_mul_const c).sin
  have h := (h1.ofReal_comp.smul_const (1 : A)).sub ((h2.ofReal_comp.const_mul Complex.I).smul_const G)
  refine h.congr_deriv ?_
  simp

theorem hops_first (w : ℝ) (k : Axis → ℝ) : ∀ l : List SubStep, hops p w (fun a => 0 * k a) l = 1 ∧
    HasDerivAt (fun t : ℝ => hops p w (fun a => t * k a) l) (-(Complex.I * w / 2) • ∑ a,
      ((done l a : ℂ) * k a) • p.σ a) 0
  | [] => ⟨rfl, by simpa [hops, done] using hasDerivAt_const (0 : ℝ) (1 : A)⟩
  | s :: l => by
    obtain ⟨h0, h1⟩ := hops_first w k l
    have e : ∀ t : ℝ, hops p w (fun a => t * k a) (s :: l) =
        hops p w (fun a => t * k a) l * turn (t * (w * (s.size * k s.axis / 2))) (p.σ s.axis) := fun t => by
      rw [hops]; congr 2; ring
    refine ⟨by rw [e, h0, zero_mul, turn_zero, one_mul], ?_⟩
    have h := h1.mul (turn_deriv (w * (s.size * k s.axis / 2)) (p.σ s.axis))
    rw [h0, zero_mul, turn_zero, mul_one, one_mul] at h
    refine (h.congr_of_eventuallyEq (Filter.Eventually.of_forall e)).congr_deriv ?_
    have hd : ∀ a, (done (s :: l) a : ℂ) = (if s.axis = a then (s.size : ℂ) else 0) + done l a := fun a => by
      simp only [done, List.map_cons, List.sum_cons]; push_cast; split <;> simp
    simp only [hd, add_mul, add_smul, Finset.sum_add_distrib, ite_mul, zero_mul, ite_smul, zero_smul, Finset.sum_ite_eq,
      Finset.mem_univ, ite_true]
    push_cast
    module

/-- The thing and the mirror hop side by side. -/
def both (k : Axis → ℝ) (l m : List SubStep) : A :=
  (1 / 2 : ℂ) • ((1 + p.Q) * hops p 1 k l) + (1 / 2 : ℂ) • ((1 - p.Q) * hops p (-1) k m)

theorem both_first (k : Axis → ℝ) {l m : List SubStep} {n : Axis → ℕ} (h : ∀ a, done l a = n a ∧ done m a = n a) :
    both p (fun a => 0 * k a) l m = 1 ∧
      HasDerivAt (fun t : ℝ => both p (fun a => t * k a) l m) (-(3 * Complex.I) • ∑ a,
        ((n a : ℂ) / 6 * k a) • p.X a) 0 := by
  obtain ⟨a0, a1⟩ := hops_first p 1 k l
  obtain ⟨b0, b1⟩ := hops_first p (-1) k m
  refine ⟨by rw [both, a0, b0, mul_one, mul_one]; module, ?_⟩
  refine (((a1.const_mul (1 + p.Q)).const_smul (1 / 2 : ℂ)).add
    ((b1.const_mul (1 - p.Q)).const_smul (1 / 2 : ℂ))).congr_deriv ?_
  have hX : ∀ a, p.X a = p.Q * p.σ a := fun a => (p.Qσ a).symm
  simp only [fun a => (h a).1, fun a => (h a).2, hX, Fin.sum_univ_three, add_mul, sub_mul, one_mul, mul_add,
    mul_smul_comm]
  push_cast
  module

/-- One stretch, seen from behind the meetings before it. -/
def leg (al be : Fin 4 → ℝ) (k : Axis → ℝ) (i : Fin 4) : A :=
  met p (-al i) (-be i) * both p k (stretch thing i) (stretch mirror i) * met p (al i) (be i)

/-- The step of one beat: four stretches, and a meeting after each. -/
def step (al be : Fin 4 → ℝ) (k : Axis → ℝ) : A :=
  met p (-al 3) (-be 3) * both p k (stretch thing 3) (stretch mirror 3) *
    (met p (al 3 - al 2) (be 3 - be 2) * both p k (stretch thing 2) (stretch mirror 2)) *
    (met p (al 2 - al 1) (be 2 - be 1) * both p k (stretch thing 1) (stretch mirror 1)) *
    (met p (al 1) (be 1) * both p k (stretch thing 0) (stretch mirror 0))

theorem step_is {al be : Fin 4 → ℝ} (ha : al 0 = 0) (hb : be 0 = 0) (k : Axis → ℝ) :
    step p al be k = leg p al be k 3 * leg p al be k 2 * leg p al be k 1 * leg p al be k 0 := by
  have h : ∀ i j, met p (al i - al j) (be i - be j) = met p (al i) (be i) * met p (-al j) (-be j) := fun i j => by
    rw [met_add, sub_eq_add_neg, sub_eq_add_neg]
  simp only [step, leg, h, ha, hb, neg_zero, met_zero, mul_one, one_mul, mul_assoc]

theorem leg_first (al be : Fin 4 → ℝ) (k : Axis → ℝ) (i : Fin 4) : leg p al be (fun a => 0 * k a) i = 1 ∧
    HasDerivAt (fun t : ℝ => leg p al be (fun a => t * k a) i)
      (met p (-al i) (-be i) * (-(3 * Complex.I) • ∑ a,
        ((share i a : ℂ) / 6 * k a) • p.X a) * met p (al i) (be i)) 0 := by
  obtain ⟨h0, h1⟩ := both_first p k (shares i)
  refine ⟨by rw [leg, h0, mul_one, met_add, neg_add_cancel, neg_add_cancel, met_zero], ?_⟩
  exact (h1.const_mul _).mul_const _

/-- **The step stands still at light's point and its first order is light's cone.** -/
theorem step_first {al be : Fin 4 → ℝ} (ha : al 0 = 0) (hb : be 0 = 0) (k : Axis → ℝ) :
    step p al be (fun a => 0 * k a) = 1 ∧
      HasDerivAt (fun t : ℝ => step p al be (fun a => t * k a)) (-(3 * Complex.I) • cone p al be k) 0 := by
  have z := fun i => (leg_first p al be k i).1
  have d := fun i => (leg_first p al be k i).2
  refine ⟨by rw [step_is p ha hb, z, z, z, z]; simp, ?_⟩
  have h := (((d 3).mul (d 2)).mul (d 1)).mul (d 0)
  simp only [Pi.mul_apply, z, one_mul, mul_one] at h
  refine (h.congr_of_eventuallyEq (Filter.Eventually.of_forall fun t => step_is p ha hb _)).congr_deriv ?_
  simp only [cone, Fin.sum_univ_four, mul_smul_comm, smul_mul_assoc, smul_add]
  abel

/-- **One speed, every way.** With strengths that make light even, the step's first order squares to one number times
the wave's own square: light goes at `√(speed2 θ)` cells a frame in every direction. -/
theorem light_goes {θ u v : ℝ} (h : Even θ u v) (w : ℝ) (k : Axis → ℝ) : ∃ H : A,
    step p (blind θ) (felt u v w) (fun a => 0 * k a) = 1 ∧
      HasDerivAt (fun t : ℝ => step p (blind θ) (felt u v w) (fun a => t * k a)) (-(3 * Complex.I) • H) 0 ∧
      H * H = ((speed2 θ : ℂ) * ((k 0 : ℂ) ^ 2 + (k 1 : ℂ) ^ 2 + (k 2 : ℂ) ^ 2)) • (1 : A) :=
  ⟨cone p (blind θ) (felt u v w) k, (step_first p rfl rfl k).1, (step_first p rfl rfl k).2, even_light p h w k⟩

end Step

/-! ### Which line the meetings look along -/

section Along

variable {A : Type*} [Ring A] [Algebra ℂ A] (p : Pair A)

/-- The spin along `n`. -/
def Pair.N (n : Axis → ℝ) : A := ∑ a, (n a : ℂ) • p.σ a

/-- A meeting that feels the spin along `n`: `exp(-i F (x + y n.σ))`. -/
def metN (n : Axis → ℝ) (x y : ℝ) : A := turn x p.F * turn y (p.F * p.N n)

/-- One axis of the motion, seen from behind a meeting. -/
def seen (n : Axis → ℝ) (x y : ℝ) (a : Axis) : A := metN p n (-x) (-y) * p.X a * metN p n x y

/-- A mean of what acts on the pair: linear, one on one, and blind to the order of two. The trace over its size is
one. -/
structure Mean (A : Type*) [Ring A] [Algebra ℂ A] where
  tr : A →ₗ[ℂ] ℂ
  swap : ∀ x y, tr (x * y) = tr (y * x)
  one : tr 1 = 1

theorem N_σ (n : Axis → ℝ) (b : Axis) : p.N n * p.σ b = (2 * n b : ℂ) • (1 : A) - p.σ b * p.N n := by
  have h : ∀ a, p.σ a * p.σ b = (if a = b then (2 : ℂ) else 0) • (1 : A) - p.σ b * p.σ a := fun a => by
    by_cases e : a = b
    · subst e; rw [p.sq_σ]; simp only [ite_true]; module
    · rw [p.anti a b e]; simp only [e, ite_false]; module
  simp only [Pair.N, Finset.sum_mul, Finset.mul_sum, smul_mul_assoc, mul_smul_comm, h, smul_sub, Finset.sum_sub_distrib,
    ite_smul, zero_smul, smul_ite, smul_zero, Finset.sum_ite_eq', Finset.mem_univ, ite_true, smul_smul]
  rw [mul_comm (n b : ℂ)]

theorem N_N {n : Axis → ℝ} (h : ∑ a, n a ^ 2 = 1) : p.N n * p.N n = 1 := by
  have e : p.N n * p.N n = ((∑ a, n a ^ 2 : ℝ) : ℂ) • (1 : A) := by
    have h2 : (2 : ℂ) • (p.N n * p.N n) = (2 : ℂ) • (((∑ a, n a ^ 2 : ℝ) : ℂ) • (1 : A)) := by
      have l : p.N n * p.N n = ∑ b, (n b : ℂ) • (p.N n * p.σ b) := by
        conv_lhs => rw [Pair.N]
        rw [← Pair.N]
        simp only [Pair.N, Finset.mul_sum, mul_smul_comm]
      have r : p.N n * p.N n = ∑ b, (n b : ℂ) • (p.σ b * p.N n) := by
        simp only [Pair.N, Finset.sum_mul, smul_mul_assoc]
      have t : p.N n * p.N n + p.N n * p.N n = ∑ b, (2 * (n b : ℂ) ^ 2) • (1 : A) := by
        conv_lhs => rw [l]
        rw [← l]
        nth_rewrite 1 [l]
        rw [r, ← Finset.sum_add_distrib]
        refine Finset.sum_congr rfl fun b _ => ?_
        rw [N_σ]; module
      rw [two_smul, t, ← Finset.sum_smul, smul_smul]
      push_cast
      rw [Finset.mul_sum]
    have := congrArg (fun x => (1 / 2 : ℂ) • x) h2
    simpa [smul_smul] using this
  rw [e, h]; simp

theorem other (a : Axis) : ∃ b : Axis, a ≠ b := by revert a; decide

variable (t : Mean A)

theorem tr_σ (a : Axis) : t.tr (p.σ a) = 0 := by
  obtain ⟨b, hb⟩ := other a
  have h : t.tr (p.σ a) = -t.tr (p.σ a) := by
    conv_lhs => rw [← mul_one (p.σ a), ← p.sq_σ b, ← mul_assoc, p.anti a b hb, neg_mul, map_neg, t.swap, ← mul_assoc,
      p.sq_σ b, one_mul]
  linear_combination h / 2

theorem tr_σσ {a b : Axis} (h : a ≠ b) : t.tr (p.σ a * p.σ b) = 0 := by
  have e : t.tr (p.σ a * p.σ b) = -t.tr (p.σ a * p.σ b) := by
    conv_lhs => rw [p.anti a b h, map_neg, t.swap]
  linear_combination e / 2

/-- What commutes with the one kind and the other, times the change of one into the other, has mean zero. -/
theorem tr_F {y : A} (h : p.Q * y = y * p.Q) : t.tr (y * p.F) = 0 := by
  have a : t.tr (y * p.F) = t.tr (p.Q * (y * p.F * p.Q)) := by
    rw [t.swap p.Q, mul_assoc (y * p.F), p.sq_Q, mul_one]
  have b : p.Q * (y * p.F * p.Q) = -(y * p.F) := by
    rw [mul_assoc y, p.FQ, mul_neg, mul_neg, ← mul_assoc y, ← h, mul_assoc p.Q, ← mul_assoc p.Q, p.sq_Q, one_mul]
  rw [b, map_neg] at a
  linear_combination a / 2

theorem tr_σN (n : Axis → ℝ) (a : Axis) : t.tr (p.σ a * p.N n) = n a := by
  simp only [Pair.N, Finset.mul_sum, mul_smul_comm, map_sum, map_smul, smul_eq_mul]
  rw [Finset.sum_eq_single a]
  · rw [p.sq_σ, t.one, mul_one]
  · intro b _ hb; rw [tr_σσ p t hb.symm, mul_zero]
  · intro h; exact absurd (Finset.mem_univ a) h

/-- A spin part `x + y n.σ` seen from both sides of two axes of the motion. -/
theorem tr_two {n : Axis → ℝ} (hn : ∑ a, n a ^ 2 = 1) {a b : Axis} (h : a ≠ b) (x y : ℂ) :
    t.tr (p.σ a * (x • (1 : A) + y • p.N n) * (p.σ b * (x • (1 : A) + y • p.N n))) = 2 * y ^ 2 * (n a * n b) := by
  have e : p.σ a * (x • (1 : A) + y • p.N n) * (p.σ b * (x • (1 : A) + y • p.N n)) =
      (x ^ 2 - y ^ 2) • (p.σ a * p.σ b) + (2 * x * y * n b) • p.σ a + (2 * y ^ 2 * n b) • (p.σ a * p.N n) := by
    have h1 := N_σ p n b
    have h2 := N_N p hn
    calc _ = (x ^ 2) • (p.σ a * p.σ b) + (x * y) • (p.σ a * (p.σ b * p.N n + p.N n * p.σ b)) +
          (y ^ 2) • (p.σ a * (p.N n * p.σ b * p.N n)) := by
            simp only [mul_add, add_mul, mul_smul_comm, smul_mul_assoc, mul_one, mul_assoc, smul_add, smul_smul]; module
      _ = _ := by
            rw [h1, sub_mul, mul_assoc (p.σ b), h2, smul_mul_assoc, one_mul, mul_one]
            simp only [mul_add, mul_sub, mul_smul_comm, mul_one]; module
  rw [e, map_add, map_add, map_smul, map_smul, map_smul, tr_σσ p t h, tr_σ, tr_σN]
  simp only [smul_eq_mul]; ring

theorem F_N (n : Axis → ℝ) : p.F * p.N n = p.N n * p.F := by
  simp only [Pair.N, Finset.mul_sum, Finset.sum_mul, mul_smul_comm, smul_mul_assoc, p.Fσ]

theorem Q_N (n : Axis → ℝ) : p.Q * p.N n = p.N n * p.Q := by
  simp only [Pair.N, Finset.mul_sum, Finset.sum_mul, mul_smul_comm, smul_mul_assoc, p.Qσ]

theorem FN_FN {n : Axis → ℝ} (hn : ∑ a, n a ^ 2 = 1) : p.F * p.N n * (p.F * p.N n) = 1 := by
  rw [mul_assoc, ← mul_assoc (p.N n), ← F_N, mul_assoc p.F, N_N p hn, mul_one, p.sq_F]

theorem metN_add {n : Axis → ℝ} (hn : ∑ a, n a ^ 2 = 1) (x y x' y' : ℝ) :
    metN p n x y * metN p n x' y' = metN p n (x + x') (y + y') := by
  have c : p.F * p.N n * p.F = p.F * (p.F * p.N n) := by rw [mul_assoc, ← F_N]
  rw [metN, metN, metN, mul_assoc, ← mul_assoc (turn y _), turn_comm c y x', mul_assoc (turn x' p.F),
    ← mul_assoc (turn x p.F), turn_add p.sq_F, turn_add (FN_FN p hn)]

/-- A meeting as a part that leaves the kind alone and a part that changes it. -/
theorem metN_is {n : Axis → ℝ} (x y : ℝ) : metN p n x y =
    ((Real.cos x * Real.cos y : ℂ) • (1 : A) + (-(Real.sin x * Real.sin y) : ℂ) • p.N n) -
      Complex.I • (((Real.sin x * Real.cos y : ℂ) • (1 : A) + (Real.cos x * Real.sin y : ℂ) • p.N n) * p.F) := by
  have h : p.F * (p.F * p.N n) = p.N n := by rw [← mul_assoc, p.sq_F, one_mul]
  have hI := Complex.I_mul_I
  simp only [metN, turn, sub_mul, mul_sub, add_mul, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, h, ← F_N]
  match_scalars
  · ring
  · ring
  · ring
  · linear_combination (Complex.sin x * Complex.sin y) * hI

/-- Two axes of the motion with a meeting between them and the same one back after them. -/
theorem two_sides {U V : A} (uQ : p.Q * U = U * p.Q) (vQ : p.Q * V = V * p.Q) (uF : p.F * U = U * p.F)
    (vF : p.F * V = V * p.F) (a b : Axis) :
    p.X a * (U - Complex.I • (V * p.F)) * (p.X b * (U + Complex.I • (V * p.F))) =
      p.σ a * U * (p.σ b * U) - p.σ a * V * (p.σ b * V) +
        (Complex.I • (p.σ a * U * (p.σ b * V) + p.σ a * V * (p.σ b * U))) * p.F := by
  have hI := Complex.I_mul_I
  have q : p.Q * (U - Complex.I • (V * p.F)) = (U + Complex.I • (V * p.F)) * p.Q := by
    rw [mul_sub, uQ, mul_smul_comm, ← mul_assoc, vQ, add_mul, smul_mul_assoc, mul_assoc V p.F, p.FQ, mul_neg, smul_neg,
      sub_eq_add_neg, mul_assoc]
  have r : p.Q * (p.σ b * p.Q) = p.σ b := by rw [← mul_assoc, p.Qσ, mul_assoc, p.sq_Q, mul_one]
  have l : p.X a * (U - Complex.I • (V * p.F)) * (p.X b * (U + Complex.I • (V * p.F))) =
      p.σ a * (U + Complex.I • (V * p.F)) * (p.σ b * (U + Complex.I • (V * p.F))) := by
    rw [Pair.X, Pair.X, mul_assoc (p.σ a), q, ← mul_assoc (p.σ a), mul_assoc _ p.Q, ← mul_assoc p.Q, r]
  have f1 : p.F * (p.σ b * U) = p.σ b * U * p.F := by rw [← mul_assoc, p.Fσ, mul_assoc, uF, ← mul_assoc]
  have f2 : p.F * (p.σ b * (V * p.F)) = p.σ b * V := by
    rw [← mul_assoc, p.Fσ, mul_assoc, ← mul_assoc p.F, vF, mul_assoc, p.sq_F, mul_one]
  have g1 : p.σ a * (V * p.F) * (p.σ b * U) = p.σ a * V * (p.σ b * U) * p.F := by
    rw [← mul_assoc (p.σ a), mul_assoc _ p.F, f1, ← mul_assoc]
  have g2 : p.σ a * (V * p.F) * (p.σ b * (V * p.F)) = p.σ a * V * (p.σ b * V) := by
    rw [← mul_assoc (p.σ a), mul_assoc _ p.F, f2]
  have g3 : p.σ a * U * (p.σ b * (V * p.F)) = p.σ a * U * (p.σ b * V) * p.F := by simp only [mul_assoc]
  rw [l]
  simp only [mul_add, add_mul, mul_smul_comm, smul_mul_assoc, smul_add, smul_smul, g1, g2, g3, hI]
  module

/-- **What two axes of light's motion share**, one seen from behind one set of meetings and one from behind another:
nothing but what the line they look along has on both, and only as far as the two sets differ in what feels the spin.
-/
theorem shared {n : Axis → ℝ} (hn : ∑ a, n a ^ 2 = 1) {a b : Axis} (h : a ≠ b) (x y x' y' : ℝ) :
    t.tr (seen p n x y a * seen p n x' y' b) =
      ((-(2 * n a * n b * Real.sin (y - y') ^ 2 * Real.cos (2 * (x - x'))) : ℝ) : ℂ) := by
  have c : t.tr (seen p n x y a * seen p n x' y' b) =
      t.tr (p.X a * metN p n (x - x') (y - y') * (p.X b * metN p n (-(x - x')) (-(y - y')))) := by
    have e1 : metN p n (x - x') (y - y') = metN p n x y * metN p n (-x') (-y') := by
      rw [metN_add p hn, sub_eq_add_neg, sub_eq_add_neg]
    have e2 : metN p n (-(x - x')) (-(y - y')) = metN p n x' y' * metN p n (-x) (-y) := by
      rw [metN_add p hn]; congr 1 <;> ring
    rw [e1, e2, seen, seen, mul_assoc (metN p n (-x) (-y)), mul_assoc (metN p n (-x) (-y)), t.swap]
    simp only [mul_assoc]
  have e : ∀ u v : ℂ, p.Q * (u • (1 : A) + v • p.N n) = (u • (1 : A) + v • p.N n) * p.Q ∧
      p.F * (u • (1 : A) + v • p.N n) = (u • (1 : A) + v • p.N n) * p.F := fun u v => by
    constructor <;> simp only [mul_add, add_mul, mul_smul_comm, smul_mul_assoc, mul_one, one_mul, Q_N, F_N]
  have m : ∀ x y : ℝ, metN p n (-x) (-y) =
      ((Real.cos x * Real.cos y : ℂ) • (1 : A) + (-(Real.sin x * Real.sin y) : ℂ) • p.N n) +
        Complex.I • (((Real.sin x * Real.cos y : ℂ) • (1 : A) + (Real.cos x * Real.sin y : ℂ) • p.N n) *
          p.F) := fun x y => by
    rw [metN_is, Real.cos_neg, Real.cos_neg, Real.sin_neg, Real.sin_neg]
    push_cast
    simp only [add_mul, smul_mul_assoc, one_mul]
    module
  rw [c, metN_is, m, two_sides p (e _ _).1 (e _ _).1 (e _ _).2 (e _ _).2, map_add, map_sub, tr_two p t hn h,
    tr_two p t hn h,
    tr_F p t, Real.cos_two_mul, add_zero]
  · have s := Real.sin_sq_add_cos_sq (x - x')
    have s' : (Real.sin (x - x') : ℂ) ^ 2 = 1 - (Real.cos (x - x') : ℂ) ^ 2 := by
      rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, eq_sub_iff_add_eq, ← Complex.ofReal_add, s, Complex.ofReal_one]
    push_cast at s' ⊢
    linear_combination (2 * Complex.sin (x - x') ^ 0 * Complex.sin (y - y') ^ 2 * (n a * n b)) * s'
  · have k : ∀ u v u' v' : ℂ, p.Q * (p.σ a * (u • (1 : A) + v • p.N n) * (p.σ b * (u' • (1 : A) + v' • p.N n))) =
        p.σ a * (u • (1 : A) + v • p.N n) * (p.σ b * (u' • (1 : A) + v' • p.N n)) * p.Q := fun u v u' v' =>
      (((show Commute p.Q (p.σ a) from p.Qσ a).mul_right (show Commute _ _ from (e u v).1)).mul_right
        ((show Commute p.Q (p.σ b) from p.Qσ b).mul_right (show Commute _ _ from (e u' v').1))).eq
    rw [mul_smul_comm, smul_mul_assoc, mul_add, add_mul, k, k]

include t in
/-- **An even light and a meeting that feels the spin.** Let the shares of two axes in the stretches be `w`, and let
the motion along the one and along the other change places with a sign, as they do where light goes equally fast in
every direction. If the meetings look along a line with a part on both axes, and are weak in what does not feel the
spin, then what feels it has done nothing between any stretch with a hop on the one axis and any stretch with a hop on
the other. -/
theorem apart {ι : Type*} [Fintype ι] {n : Axis → ℝ} (hn : ∑ a, n a ^ 2 = 1) {a b : Axis} (h : a ≠ b)
    (hab : 0 < n a * n b ∨ n a * n b < 0) {w : ι → Axis → ℝ} (hw : ∀ i a, 0 ≤ w i a) {al be : ι → ℝ}
    (weak : ∀ i j, 0 < Real.cos (2 * (al i - al j)))
    (even : (∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) * (∑ i, (w i b : ℂ) • seen p n (al i) (be i) b) =
      -((∑ i, (w i b : ℂ) • seen p n (al i) (be i) b) * (∑ i, (w i a : ℂ) • seen p n (al i) (be i) a))) :
    ∀ i j, 0 < w i a → 0 < w j b → Real.sin (be i - be j) = 0 := by
  have z : t.tr ((∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) * (∑ i,
    (w i b : ℂ) • seen p n (al i) (be i) b)) = 0 := by
    have e := congrArg t.tr even
    rw [map_neg, t.swap (∑ i, (w i b : ℂ) • seen p n (al i) (be i) b)] at e
    linear_combination e / 2
  have s : (-(2 * (n a * n b)) * ∑ i, ∑ j,
    w i a * w j b * (Real.sin (be i - be j) ^ 2 * Real.cos (2 * (al i - al j)))) = 0 := by
    have : ((-(2 * (n a * n b)) * ∑ i, ∑ j,
      w i a * w j b * (Real.sin (be i - be j) ^ 2 * Real.cos (2 * (al i - al j))) : ℝ) : ℂ)
        = 0 := by
      refine Eq.trans ?_ z
      simp only [Finset.sum_mul_sum, map_sum, smul_mul_smul_comm, map_smul, shared p t hn h, smul_eq_mul]
      rw [Finset.mul_sum]
      push_cast
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      ring
    exact_mod_cast this
  have s0 : ∑ i, ∑ j, w i a * w j b * (Real.sin (be i - be j) ^ 2 * Real.cos (2 * (al i - al j))) = 0 := by
    rcases mul_eq_zero.mp s with h0 | h0
    · rcases hab with h1 | h1 <;> linarith
    · exact h0
  have pos : ∀ i j, 0 ≤ w i a * w j b * (Real.sin (be i - be j) ^ 2 * Real.cos (2 * (al i - al j))) := fun i j =>
    mul_nonneg (mul_nonneg (hw i a) (hw j b)) (mul_nonneg (sq_nonneg _) (weak i j).le)
  intro i j hi hj
  have h1 := (Finset.sum_eq_zero_iff_of_nonneg fun i _ => Finset.sum_nonneg fun j _ => pos i j).mp s0 i
    (Finset.mem_univ i)
  have h2 := (Finset.sum_eq_zero_iff_of_nonneg fun j _ => pos i j).mp h1 j (Finset.mem_univ j)
  rcases mul_eq_zero.mp h2 with h3 | h3
  · exact absurd h3 (mul_pos hi hj).ne'
  · rcases mul_eq_zero.mp h3 with h4 | h4
    · exact pow_eq_zero_iff (two_ne_zero) |>.mp h4
    · exact absurd h4 (weak i j).ne'

include t in
/-- **Along colour, or any line off the walk's planes, an even light asks for meetings blind to the spin.** Let light
go equally fast in every direction, let every stretch hold a hop and every axis be hopped on. If the line the meetings
look along has a part on all three axes, then what feels the spin has done nothing at any stretch: it turns by whole
half turns, which are a sign and no more. -/
theorem blind_off_axis {ι : Type*} [Fintype ι] {n : Axis → ℝ} (hn : ∑ a, n a ^ 2 = 1) (off : ∀ a, n a ≠ 0)
    {w : ι → Axis → ℝ} (hw : ∀ i a, 0 ≤ w i a) (moves : ∀ i, ∃ a, 0 < w i a) (all : ∀ a, ∃ i, 0 < w i a) {al be : ι → ℝ}
    (weak : ∀ i j, 0 < Real.cos (2 * (al i - al j))) {m : ℂ}
    (even : ∀ k : Axis → ℝ, (∑ a, (k a : ℂ) • ∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) *
      (∑ a, (k a : ℂ) • ∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) = (m * ∑ a, (k a : ℂ) ^ 2) • (1 : A)) :
    ∀ i j, Real.sin (be i - be j) = 0 := by
  have anti : ∀ a b, a ≠ b → (∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) * (∑ i,
    (w i b : ℂ) • seen p n (al i) (be i) b) =
      -((∑ i, (w i b : ℂ) • seen p n (al i) (be i) b) * (∑ i, (w i a : ℂ) • seen p n (al i) (be i) a)) := by
    intro a b hab
    generalize hC : (fun a => ∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) = C at even
    have hC' : ∀ a, (∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) = C a := fun a => congrFun hC a
    simp only [hC'] at even ⊢
    have one : ∀ c, C c * C c = m • (1 : A) := fun c => by
      have := even (fun x => if x = c then 1 else 0)
      simpa [ite_smul, Finset.sum_ite_eq', apply_ite] using this
    have two := even (fun x => if x = a then 1 else if x = b then 1 else 0)
    have l : (∑ x, (((if x = a then 1 else if x = b then 1 else 0 : ℝ)) : ℂ) • C x) = C a + C b := by
      rw [← Finset.sum_subset (Finset.subset_univ {a, b}), Finset.sum_pair hab]
      · simp [hab.symm]
      · intro x _ hx
        simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hx
        simp [hx.1, hx.2]
    have r : (∑ x, (((if x = a then 1 else if x = b then 1 else 0 : ℝ)) : ℂ) ^ 2) = 2 := by
      rw [← Finset.sum_subset (Finset.subset_univ {a, b}), Finset.sum_pair hab]
      · simp [hab.symm]; norm_num
      · intro x _ hx
        simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hx
        simp [hx.1, hx.2]
    rw [l, r, add_mul, mul_add, mul_add, one, one] at two
    rw [eq_neg_iff_add_eq_zero]
    have e : C a * C b + C b * C a = (m • (1 : A) + C a * C b + (C b * C a + m • (1 : A))) - (m * 2) • (1 : A) := by
      module
    rw [e, two, sub_self]
  have sep : ∀ a b, a ≠ b → ∀ i j, 0 < w i a → 0 < w j b → Real.sin (be i - be j) = 0 := fun a b hab =>
    apart p t hn hab ((mul_ne_zero (off a) (off b)).lt_or_gt.symm) hw weak (anti a b hab)
  intro i j
  obtain ⟨a, ha⟩ := moves i
  obtain ⟨b, hb⟩ := moves j
  by_cases e : a = b
  · subst e
    obtain ⟨c, hc⟩ := other a
    obtain ⟨l, hl⟩ := all c
    have h1 := sep a c hc i l ha hl
    have h2 := sep a c hc j l hb hl
    rw [show be i - be j = (be i - be l) - (be j - be l) by ring, Real.sin_sub, h1, h2]; ring
  · exact sep a b e i j ha hb

include t in
/-- **The rule's own arrangement, looking along colour.** With these four stretches and weak meetings along colour,
light goes equally fast in every direction only where nothing feels the spin. -/
theorem colour_blind {n : Axis → ℝ} (hn : ∑ a, n a ^ 2 = 1) (colour : ∀ a,
    n a = n 0) {al be : Fin 4 → ℝ} (hb : be 0 = 0)
    (weak : ∀ i j, 0 < Real.cos (2 * (al i - al j))) {m : ℂ}
    (even : ∀ k : Axis → ℝ, (∑ a, (k a : ℂ) • ∑ i, ((share i a / 6 : ℝ) : ℂ) • seen p n (al i) (be i) a) *
      (∑ a, (k a : ℂ) • ∑ i, ((share i a / 6 : ℝ) : ℂ) • seen p n (al i) (be i) a) = (m * ∑ a,
        (k a : ℂ) ^ 2) • (1 : A)) :
    ∀ i, Real.sin (be i) = 0 := by
  have off : ∀ a, n a ≠ 0 := by
    have h0 : n 0 ≠ 0 := by
      intro h0
      simp only [colour _, h0] at hn
      norm_num at hn
    intro a; rw [colour a]; exact h0
  have up : ∀ i a, 0 < share i a → (0 : ℝ) < (share i a / 6 : ℝ) := fun i a h => by
    have : (0 : ℝ) < share i a := by exact_mod_cast h
    linarith
  have moves : ∀ i : Fin 4, ∃ a, 0 < share i a := by decide
  have all : ∀ a : Axis, ∃ i, 0 < share i a := by decide
  have h := blind_off_axis p t hn off (w := fun i a => (share i a / 6 : ℝ)) (fun i a => by positivity)
    (fun i => let ⟨a, h⟩ := moves i; ⟨a, up i a h⟩) (fun a => let ⟨i, h⟩ := all a; ⟨i, up i a h⟩) weak even
  intro i
  have := h i 0
  rwa [hb, sub_zero] at this

end Along

/-! ### Without the spin: what one corner of the zone asks -/

/-- Close to a corner, along one axis, the thing goes at `a` and its mirror at `b`, and a meeting blind to the spin
sets a plain number `m` between them. A level stays at rest somewhere on that axis just where `m` is zero or the two
go the same way. -/
theorem rest_iff (a b m : ℝ) : (∃ q : ℝ, (!![a * q, m; m, b * q]).det = 0) ↔ m = 0 ∨ 0 < a * b := by
  simp only [Matrix.det_fin_two_of]
  constructor
  · rintro ⟨q, h⟩
    by_cases hm : m = 0
    · exact Or.inl hm
    · refine Or.inr ?_
      by_contra hab
      have h1 : 0 < m ^ 2 := by positivity
      nlinarith [mul_nonneg (neg_nonneg.mpr (not_lt.mp hab)) (sq_nonneg q)]
  · rintro (h | h)
    · exact ⟨0, by rw [h]; ring⟩
    · refine ⟨m / Real.sqrt (a * b), ?_⟩
      have hs := Real.sq_sqrt h.le
      have hp : Real.sqrt (a * b) ≠ 0 := (Real.sqrt_pos.mpr h).ne'
      field_simp
      rw [hs]; ring

/-! ### The pair, in two blocks of two -/

/-- The spin's three, two by two. -/
def pauli : Axis → Matrix (Fin 2) (Fin 2) ℂ := ![!![0, 1; 1, 0], !![0, -Complex.I; Complex.I, 0], !![1, 0; 0, -1]]

theorem pauli_sq (a : Axis) : pauli a * pauli a = 1 := by
  fin_cases a <;> simp [pauli, Matrix.one_fin_two]

theorem pauli_anti (a b : Axis) (h : a ≠ b) : pauli a * pauli b = -(pauli b * pauli a) := by
  fin_cases a <;> fin_cases b <;> first | exact absurd rfl h | simp [pauli]

/-- The first block is the thing, the second its mirror. -/
def blocks : Pair (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) where
  σ a := Matrix.fromBlocks (pauli a) 0 0 (pauli a)
  Q := Matrix.fromBlocks 1 0 0 (-1)
  F := Matrix.fromBlocks 0 1 1 0
  sq_σ a := by simp [Matrix.fromBlocks_multiply, pauli_sq]
  anti a b h := by simp [Matrix.fromBlocks_multiply, Matrix.fromBlocks_neg, pauli_anti a b h]
  sq_Q := by simp [Matrix.fromBlocks_multiply]
  sq_F := by simp [Matrix.fromBlocks_multiply]
  FQ := by simp [Matrix.fromBlocks_multiply, Matrix.fromBlocks_neg]
  Qσ a := by simp [Matrix.fromBlocks_multiply]
  Fσ a := by simp [Matrix.fromBlocks_multiply]

/-- The trace over four is a mean. -/
def quarter : Mean (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) where
  tr := (1 / 4 : ℂ) • Matrix.traceLinearMap (Fin 2 ⊕ Fin 2) ℂ ℂ
  swap x y := by simp [Matrix.trace_mul_comm x y]
  one := by simp [Matrix.trace_one]

/-- There is such a pair, and a mean on it. -/
theorem there : Nonempty (Pair (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ)) ∧
    Nonempty (Mean (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ)) := ⟨⟨blocks⟩, ⟨quarter⟩⟩

/-! ### The strengths are there, and what light lacks -/

/-- For every strength up to an eighth of a whole turn there are strengths that make light even. -/
theorem strengths (θ : ℝ) (h : 0 ≤ Real.cos (2 * θ)) : ∃ u v, Even θ u v := by
  have h1 := Real.cos_le_one (2 * θ)
  unfold Even
  generalize Real.cos (2 * θ) = c at h h1 ⊢
  obtain ⟨v, hv⟩ : ∃ v, Real.cos (2 * v) = (2 * c ^ 2 + 4 * c - 3) / 3 := by
    refine ⟨Real.arccos ((2 * c ^ 2 + 4 * c - 3) / 3) / 2, ?_⟩
    rw [mul_div_cancel₀ _ (two_ne_zero), Real.cos_arccos] <;> nlinarith
  have hn : ‖(⟨1 + 3 * Real.cos (2 * v), 3 * Real.sin (2 * v)⟩ : ℂ)‖ = 2 + 2 * c := by
    rw [Complex.norm_def, Real.sqrt_eq_iff_mul_self_eq (Complex.normSq_nonneg _) (by linarith), Complex.normSq_mk]
    nlinarith [Real.sin_sq_add_cos_sq (2 * v)]
  have hp : 2 + 2 * c ≠ 0 := by linarith
  have h0 : (⟨1 + 3 * Real.cos (2 * v), 3 * Real.sin (2 * v)⟩ : ℂ) ≠ 0 := by
    intro h0; rw [h0, norm_zero] at hn; exact hp hn.symm
  refine ⟨Complex.arg ⟨1 + 3 * Real.cos (2 * v), 3 * Real.sin (2 * v)⟩ / 2, v, ?_, ?_⟩
  · rw [mul_div_cancel₀ _ (two_ne_zero), Complex.cos_arg h0, hn, mul_div_cancel₀ _ hp]
  · rw [mul_div_cancel₀ _ (two_ne_zero), Complex.sin_arg, hn, mul_div_cancel₀ _ hp]

theorem speed2_is (θ : ℝ) : speed2 θ = 1 - 4 / 9 * Real.sin θ ^ 2 * (5 - 3 * Real.sin θ ^ 2) := by
  have h := Real.sin_sq_add_cos_sq θ
  rw [speed2, Real.cos_two_mul, Real.sin_two_mul, mul_pow, mul_pow,
    show Real.cos θ ^ 2 = 1 - Real.sin θ ^ 2 by linarith]
  ring

/-- Light keeps one cell a frame only where nothing meets. -/
theorem speed2_one (θ : ℝ) : speed2 θ = 1 ↔ Real.sin θ = 0 := by
  rw [speed2_is]
  have h := Real.sin_sq_le_one θ
  constructor
  · intro e
    have : Real.sin θ ^ 2 * (5 - 3 * Real.sin θ ^ 2) = 0 := by linarith
    rcases mul_eq_zero.mp this with h0 | h0
    · exact pow_eq_zero_iff (two_ne_zero) |>.mp h0
    · linarith
  · intro e; rw [e]; ring

/-! ### Planted faults -/

/- PLANTED FALSE (must fail): the two share a cell after hop 12 too, and not after hop 13.
theorem same_cells_planted : ∀ n : Fin 16,
    (∀ a, done (thing.take n) a = done (mirror.take n) a) ↔ ∃ i, (![0, 1, 7, 12, 15] : Fin 5 → ℕ) i = n := by
  with_reducible exact same_cells
-/

/- PLANTED FALSE (must fail): what feels the spin along `y` leaves the motion along `y` alone.
theorem seen_on_planted {A : Type*} [Ring A] [Algebra ℂ A] (p : Pair A) (x y : ℝ) :
    met p (-x) (-y) * p.X 1 * met p x y = p.X 1 * turn (2 * x) p.F := by
  with_reducible exact seen_on p x y
-/

/- PLANTED FALSE (must fail): light keeps one cell a frame.
theorem even_light_planted {A : Type*} [Ring A] [Algebra ℂ A] (p : Pair A) {θ u v : ℝ} (h : Even θ u v) (w : ℝ)
    (k : Axis → ℝ) : cone p (blind θ) (felt u v w) k * cone p (blind θ) (felt u v w) k =
      ((1 : ℂ) * ((k 0 : ℂ) ^ 2 + (k 1 : ℂ) ^ 2 + (k 2 : ℂ) ^ 2)) • (1 : A) := by
  with_reducible exact even_light p h w k
-/

/- PLANTED FALSE (must fail): a beat moves light one cell.
theorem step_first_planted {A : Type*} [NormedRing A] [NormedAlgebra ℂ A] (p : Pair A) {al be : Fin 4 → ℝ}
    (ha : al 0 = 0) (hb : be 0 = 0) (k : Axis → ℝ) : step p al be (fun a => 0 * k a) = 1 ∧
      HasDerivAt (fun t : ℝ => step p al be (fun a => t * k a)) (-Complex.I • cone p al be k) 0 := by
  with_reducible exact step_first p ha hb k
-/

/- PLANTED FALSE (must fail): every strength has an even light.
theorem strengths_planted (θ : ℝ) : ∃ u v, Even θ u v := by
  with_reducible exact strengths θ
-/

/- PLANTED FALSE (must fail): light keeps one cell a frame at a quarter of a turn.
theorem speed2_one_planted (θ : ℝ) : speed2 θ = 1 ↔ Real.cos θ = 0 := by
  with_reducible exact speed2_one θ
-/

/- PLANTED FALSE (must fail): a line along one axis is no better than colour.
theorem apart_planted {A : Type*} [Ring A] [Algebra ℂ A] (p : Pair A)
    (t : Mean A) {ι : Type*} [Fintype ι] {n : Axis → ℝ}
    (hn : ∑ a, n a ^ 2 = 1) {a b : Axis} (h : a ≠ b) {w : ι → Axis → ℝ} (hw : ∀ i a, 0 ≤ w i a) {al be : ι → ℝ}
    (weak : ∀ i j, 0 < Real.cos (2 * (al i - al j)))
    (even : (∑ i, (w i a : ℂ) • seen p n (al i) (be i) a) * (∑ i, (w i b : ℂ) • seen p n (al i) (be i) b) =
      -((∑ i, (w i b : ℂ) • seen p n (al i) (be i) b) * (∑ i, (w i a : ℂ) • seen p n (al i) (be i) a))) :
    ∀ i j, 0 < w i a → 0 < w j b → Real.sin (be i - be j) = 0 := by
  with_reducible exact apart p t hn h hw weak even
-/

/- PLANTED FALSE (must fail): a plain number lifts every level where the two go the same way.
theorem rest_iff_planted (a b m : ℝ) : (∃ q : ℝ, (!![a * q, m; m, b * q]).det = 0) ↔ m = 0 ∨ a * b < 0 := by
  with_reducible exact rest_iff a b m
-/

end

end CIRISHolon.LocalMirror
