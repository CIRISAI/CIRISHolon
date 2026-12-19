/-
F3a (G6) stake: the intended statements, as SIGNATURES. Every `sorry` here is a proof the run owes.
This file is NOT in `lean/CIRISHolon/` and NOT imported by the root: it is the stake's statement of what the
run will prove in `lean/CIRISHolon/ContactTurn.lean`. Checked from `lean/` with
  lake env lean ../conformance/unify/f3a_runs/F3aSignatures.lean
so that every staked statement typechecks before the freeze. Written 2026-12-19 by the forward study;
no person has reviewed it. See conformance/unify/F3A_G6_STAKE.md, section 3.
Draft 2 (mended after three readers): adds affine_kick_iff (rule AFFL), pairing_zmod, the general meeting contact
(meetGenPos, meetGenKernel, meetGen_kernel_eq, meetGen_one_to_one_iff), the tagged-reader turn on the pair
(meet_frame_turn_iff), and G5's seven named instances (g5_*). The draft-1 declarations are unchanged.
-/
import CIRISHolon.ForcedThree
import Mathlib.Data.ZMod.Basic
import Mathlib.Data.Matrix.Basic

namespace CIRISHolon.ContactTurnStake

open CIRISHolon Drive Real Quaternion

/-! ## Rule CLOSED: the walk's frame in closed form -/

/-- The angle of a whole number of the frame's steps: `π t / 16`. -/
noncomputable def phi (t : ℤ) : ℝ := π * t / 16

/-- **CLOSED.** The walk's frame is a point of the unit sphere in hyperspherical coordinates
`(phi t₃, phi t₂, phi t₁)`. -/
theorem frame_walk_closed (t₁ t₂ t₃ : ℤ) :
    ((frame walkTurn t₁ t₂ t₃ : (ℍ[ℝ])ˣ) : ℍ[ℝ]) =
      QuaternionAlgebra.mk (cos (phi t₃) * cos (phi t₂) * cos (phi t₁))
        (cos (phi t₃) * cos (phi t₂) * sin (phi t₁)) (cos (phi t₃) * sin (phi t₂)) (sin (phi t₃)) := by
  sorry

/-! ## Rule CONST: the constant kicks, both directions -/

/-- The three sign kicks: a kick the same at every mode that is the frame at a sign-reversed mode. -/
theorem kick_c1 (k₁ k₂ k₃ : ℤ) :
    frame walkTurn k₁ (k₂ + 16) (k₃ + 16) = frame walkTurn k₁ k₂ (-k₃) := by sorry
theorem kick_c2 (k₁ k₂ k₃ : ℤ) :
    frame walkTurn (k₁ + 16) (k₂ + 16) k₃ = frame walkTurn k₁ (-k₂) k₃ := by sorry
theorem kick_c3 (k₁ k₂ k₃ : ℤ) :
    frame walkTurn (k₁ + 16) k₂ (k₃ + 16) = frame walkTurn k₁ (-k₂) (-k₃) := by sorry

/-- The identity's fibre on the 32-grid, as the scan saw it (floating point) and the closed form gives it. -/
def idFibre : Finset (ZMod 32 × ZMod 32 × ZMod 32) := {(0, 0, 0), (0, 16, 16), (16, 0, 16), (16, 16, 0)}

/-- **IDFIBRE** (a companion of CONST). -/
theorem frame_eq_one_iff (t₁ t₂ t₃ : ℤ) :
    frame walkTurn t₁ t₂ t₃ = 1 ↔ ((t₁ : ZMod 32), (t₂ : ZMod 32), (t₃ : ZMod 32)) ∈ idFibre := by
  sorry

/-- The four (constant kick, setting) pairs. -/
def signKicks : Finset ((ZMod 32 × ZMod 32 × ZMod 32) × (ZMod 32 × ZMod 32 × ZMod 32)) :=
  {((0, 0, 0), (1, 1, 1)), ((0, 16, 16), (1, 1, -1)), ((16, 0, 16), (1, -1, -1)),
    ((16, 16, 0), (1, -1, 1))}

/-- **CONST.** A kick the same at every mode is the turn at setting `m` at every mode exactly when
`(s, m)` is one of the four sign kicks, modulo 32. -/
theorem constant_kick_iff (s₁ s₂ s₃ m₁ m₂ m₃ : ℤ) :
    (∀ k₁ k₂ k₃ : ℤ,
        frame walkTurn (k₁ + s₁) (k₂ + s₂) (k₃ + s₃) = driven walkTurn m₁ m₂ m₃ k₁ k₂ k₃) ↔
      (((s₁ : ZMod 32), (s₂ : ZMod 32), (s₃ : ZMod 32)),
        ((m₁ : ZMod 32), (m₂ : ZMod 32), (m₃ : ZMod 32))) ∈ signKicks := by
  sorry

/-! ## Rule MEMBER: one walker, a contact diagonal in position, at the frame level -/

/-- Modes of one walker on the 32-grid. -/
abbrev Z3 := ZMod 32 × ZMod 32 × ZMod 32

/-- The frame felt at a mode of the grid. -/
noncomputable def frameZ (t : Z3) : (ℍ[ℝ])ˣ :=
  frame walkTurn (t.1.val : ℤ) (t.2.1.val : ℤ) (t.2.2.val : ℤ)

/-- The driven frame at setting `m` and a mode of the grid. -/
noncomputable def drivenZ (m : ℤ × ℤ × ℤ) (k : Z3) : (ℍ[ℝ])ˣ :=
  driven walkTurn m.1 m.2.1 m.2.2 (k.1.val : ℤ) (k.2.1.val : ℤ) (k.2.2.val : ℤ)

/-- **AFFL.** A kick affine on each axis, `k ↦ D * k + c` (componentwise in `ZMod 32`), is the turn at setting
`m` at every mode exactly when `c` is a sign kick and `D` is its sign pattern times `m`. The corrected converse of
`kick_proportional_is_turn` (`D = m`, `c = 0`) over the affine class with diagonal `D`. -/
theorem affine_kick_iff (D c : Z3) (m : ℤ × ℤ × ℤ) :
    (∀ k : Z3, frameZ (D * k + c) = drivenZ m k) ↔
      ∃ e : Z3, (c, e) ∈ signKicks ∧
        D = e * ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) := by
  sorry

/-- **MEMBER.** A one-walker contact whose entry from mode `k` to `k'` depends only on `k' - k` (any
operator diagonal in position) and that sends every mode to exactly one mode is the turn at setting `m`
at every mode exactly when its one kick `s` and `m` are a sign kick. -/
theorem local_contact_frame_turn_iff {α : Type*} [Zero α] (g : Z3 → α)
    (hone : ∀ k : Z3, ∃! k' : Z3, g (k' - k) ≠ 0) (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, g (k' - k) ≠ 0 → frameZ k' = drivenZ m k) ↔
      ∃ s : Z3, (s, ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))) ∈ signKicks ∧
        ∀ k k' : Z3, g (k' - k) ≠ 0 ↔ k' = k + s := by
  sorry

/-! ## Rule MEET: the pair, a contact acting only where the two meet -/

/-- A pairing of positions and modes on a finite group: the plane waves and their orthogonality. -/
structure Pairing (X : Type*) [AddCommGroup X] [Fintype X] [DecidableEq X] where
  χ : X → X → ℂ
  add_right : ∀ p x y, χ p (x + y) = χ p x * χ p y
  add_left : ∀ p q x, χ (p + q) x = χ p x * χ q x
  orth : ∀ p, ∑ x, χ p x = if p = 0 then (Fintype.card X : ℂ) else 0

/-- The grid's plane waves exist (owed; `ZMod N` cubed). -/
theorem pairing_exists (N : ℕ) [NeZero N] [DecidableEq (ZMod N)] : Nonempty (Pairing (ZMod N × ZMod N × ZMod N)) := by
  sorry

/-- Plane waves on one cyclic group (owed); G5's swap at `card X = 2` stands on it. -/
theorem pairing_zmod (N : ℕ) [NeZero N] [DecidableEq (ZMod N)] : Nonempty (Pairing (ZMod N)) := by
  sorry

variable {X : Type*} [AddCommGroup X] [Fintype X] [DecidableEq X]
variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-- The meeting contact's kernel between pair modes `p = (p₁, p₂)` and `p'`: identity where the two
are apart, `W` on the inner space where they meet. -/
noncomputable def meetKernel (P : Pairing X) (W : Matrix ι ι ℂ) (p' p : X × X) : Matrix ι ι ℂ :=
  ∑ x₁ : X, ∑ x₂ : X,
    (P.χ (-p'.1) x₁ * P.χ (-p'.2) x₂ * P.χ p.1 x₁ * P.χ p.2 x₂) • (if x₁ = x₂ then W else 1)

/-- **MEET, part 1 (the Fourier fact the draft assumed).** -/
theorem meet_kernel_eq (P : Pairing X) (W : Matrix ι ι ℂ) (p' p : X × X) :
    meetKernel P W p' p =
      (if p' = p then ((Fintype.card X : ℂ) ^ 2) • (1 : Matrix ι ι ℂ) else 0) +
        (if p'.1 + p'.2 = p.1 + p.2 then (Fintype.card X : ℂ) • (W - 1) else 0) := by
  sorry

/-- **MEET, part 2.** With three or more positions, the meeting contact sends every pair mode to
exactly one pair mode exactly when it does nothing. -/
theorem meet_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (W : Matrix ι ι ℂ) :
    (∀ p : X × X, ∃! p' : X × X, meetKernel P W p' p ≠ 0) ↔ W = 1 := by
  sorry

/-- **MEET, part 3 (F3a's question (ii) for a pair in plane waves).** A meeting contact that sends the
tagged thing from `k` to `μ k` and its partner from `b` to `b + k - μ k` (the pair keeps its total
mode), and nowhere else, at every `k` and `b`, does nothing and drives nothing. -/
theorem meet_turns_only_undriven [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (W : Matrix ι ι ℂ) (μ : X →+ X)
    (h : ∀ k b : X, ∀ p' : X × X, meetKernel P W p' (k, b) ≠ 0 ↔ p' = (μ k, b + k - μ k)) :
    W = 1 ∧ μ = AddMonoidHom.id X := by
  sorry

/-! ## Rule MEET, general form: any contact that acts only on the meeting subspace -/

/-- The position kernel of `V = 1 + P_meet A P_meet`: the identity everywhere, plus `A x y` from the meeting
place `(y, y)` to the meeting place `(x, x)`. `A x x` alone is a contact `W x - 1` that depends on the place;
`A` off the diagonal reaches between meeting places (for example through the total mode). -/
noncomputable def meetGenPos (A : X → X → Matrix ι ι ℂ) (x y : X × X) : Matrix ι ι ℂ :=
  (if x = y then 1 else 0) + (if x.1 = x.2 ∧ y.1 = y.2 then A x.1 y.1 else 0)

/-- Its kernel between pair modes, by the plane waves. -/
noncomputable def meetGenKernel (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (p' p : X × X) :
    Matrix ι ι ℂ :=
  ∑ x : X × X, ∑ y : X × X,
    (P.χ (-p'.1) x.1 * P.χ (-p'.2) x.2 * P.χ p.1 y.1 * P.χ p.2 y.2) • meetGenPos A x y

/-- **MEET, general part 1.** The contact's part depends on the two totals only. -/
theorem meetGen_kernel_eq (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (p' p : X × X) :
    meetGenKernel P A p' p =
      (if p' = p then ((Fintype.card X : ℂ) ^ 2) • (1 : Matrix ι ι ℂ) else 0) +
        ∑ x : X, ∑ y : X, (P.χ (-(p'.1 + p'.2)) x * P.χ (p.1 + p.2) y) • A x y := by
  sorry

/-- **MEET, general part 2 (the joint reader).** With three or more positions, a contact acting only on the
meeting subspace sends every pair mode to exactly one pair mode exactly when it is zero. -/
theorem meetGen_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (A : X → X → Matrix ι ι ℂ) :
    (∀ p : X × X, ∃! p' : X × X, meetGenKernel P A p' p ≠ 0) ↔ A = 0 := by
  sorry

/-- **MEET, the turn read by the tagged thing alone, on the walk's grid.** Every pair mode the contact reaches
from `(k, b)` puts the tagged thing in the frame's fibre of `m k` exactly when the contact is zero and `m` is
the undriven setting modulo 32. -/
theorem meet_frame_turn_iff [Nonempty ι] (P : Pairing Z3) (A : Z3 → Z3 → Matrix ι ι ℂ)
    (m : ℤ × ℤ × ℤ) :
    (∀ k b : Z3, ∀ p' : Z3 × Z3, meetGenKernel P A p' (k, b) ≠ 0 → frameZ p'.1 = drivenZ m k) ↔
      A = 0 ∧ ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1) := by
  sorry

/-! ## G5: named instances (not vacuous) -/

/-- G5(a): a member of `signKicks`, the right side of CONST met. -/
theorem g5_const : (((0 : ZMod 32), (16 : ZMod 32), (16 : ZMod 32)),
    ((1 : ZMod 32), (1 : ZMod 32), (-1 : ZMod 32))) ∈ signKicks := by decide

/-- The staggered contact: one kick `(0, 16, 16)`. -/
def stag (t : Z3) : ℕ := if t = (0, 16, 16) then 1 else 0

/-- G5(b): the staggered contact meets `hone`. -/
theorem g5_member_hone : ∀ k : Z3, ∃! k' : Z3, stag (k' - k) ≠ 0 := by sorry

/-- G5(b'): the staggered contact meets MEMBER's left side at `m = (1, 1, -1)`: the turn itself. -/
theorem g5_member_turn : ∀ k k' : Z3, stag (k' - k) ≠ 0 → frameZ k' = drivenZ (1, 1, -1) k := by sorry

/-- G5(c1): at `(ZMod 3)³`, `W = 1` meets part 3's hypothesis with `μ = id`. -/
theorem g5_meet_undriven (P : Pairing (ZMod 3 × ZMod 3 × ZMod 3)) :
    ∀ k b : ZMod 3 × ZMod 3 × ZMod 3, ∀ p',
      meetKernel P (1 : Matrix Unit Unit ℂ) p' (k, b) ≠ 0 ↔
        p' = ((AddMonoidHom.id _) k, b + k - (AddMonoidHom.id _) k) := by sorry

/-- G5(c2): at `(ZMod 3)³`, `W = 2` reaches 27 pair modes from `(0, 0)`. -/
theorem g5_meet_spreads (P : Pairing (ZMod 3 × ZMod 3 × ZMod 3)) :
    {p' | meetKernel P (2 : Matrix Unit Unit ℂ) p' (0, 0) ≠ 0}.ncard = 27 := by sorry

/-- G5(d): at `card X = 2` the swap `W = -1` is one to one and not the identity, so `h3` carries weight. -/
theorem g5_meet_swap_two (P : Pairing (ZMod 2)) :
    (∀ p : ZMod 2 × ZMod 2, ∃! p', meetKernel P (-1 : Matrix Unit Unit ℂ) p' p ≠ 0) ∧
      (-1 : Matrix Unit Unit ℂ) ≠ 1 := by sorry

/-- G5(e): the zero contact meets the tagged-reader turn at the undriven setting. -/
theorem g5_frame_undriven (P : Pairing Z3) :
    ∀ k b : Z3, ∀ p' : Z3 × Z3,
      meetGenKernel P (fun _ _ => (0 : Matrix Unit Unit ℂ)) p' (k, b) ≠ 0 →
        frameZ p'.1 = drivenZ (1, 1, 1) k := by sorry

end CIRISHolon.ContactTurnStake
