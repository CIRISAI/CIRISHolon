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
Draft 3 (after a fourth reader): adds MEMBER's spread form local_contact_frame_turn_spread_iff (no `hone`; closed
here from local_contact_frame_turn_iff, with its helpers pointKick, pointKick_hone, pointKick_iff and
signKicks_kick_unique), rule LONE (lonePos, loneKernel, lone_kernel_eq, lone_frame_turn_iff: the lone control at
one place), and G5(f) g5_member_spread_supp and G5(g) g5_lone_undriven. The draft-2 declarations are unchanged.
Draft 4 (after a fifth reader: LONE and TAG are one fact): adds rule DELOC, delocal_frame_turn_iff (a contact that
reaches one mode when zero and every mode but at most one when nonzero turns only when zero and undriven), with
frameZ_axis1_re and frameZ_three_distinct (the frame values at (0,0,0), (1,0,0), (2,0,0), closed) and
frame_undriven_iff (closed from affine_kick_iff); the two spreads lone_reach_dichotomy and meet_reach_dichotomy
(owed) with the definition meetReach (the tagged coordinate, the partner's quantified away); and closes
lone_frame_turn_iff and meet_frame_turn_iff here as instances of delocal_frame_turn_iff, and G5(h) g5_deloc_both.
Their statements are unchanged; every draft-3 statement is unchanged.
Draft 5 (after a sixth reader): renames MEET part 3 `meet_turns_only_undriven` to `meet_transfer_only_identity` (its
statement unchanged; its docstring now says what it states, an operator property of the meeting contact, not a turn),
and adds G5(i) `g5_pairing_grid : Nonempty (Pairing Z3)`, closed from `pairing_exists 32`, so that LONE and TAG are
tied to a plane-wave pairing on the staked grid. Every other statement is unchanged.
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

/-- The point contact at `t`: one kick, `t`. A helper for the spread form below. -/
def pointKick (t : Z3) : Z3 → ℕ := fun u => if u = t then 1 else 0

theorem pointKick_hone (t : Z3) : ∀ k : Z3, ∃! k' : Z3, pointKick t (k' - k) ≠ 0 := by
  intro k
  refine ⟨k + t, by simp [pointKick], fun y hy => ?_⟩
  have h : y - k = t := by simpa [pointKick] using hy
  rw [← h]; abel

theorem pointKick_iff (t : Z3) (k k' : Z3) : pointKick t (k' - k) ≠ 0 ↔ k' = k + t := by
  simp only [pointKick, ne_eq, ite_eq_right_iff, one_ne_zero, imp_false, not_not]
  constructor
  · intro h; rw [← h]; abel
  · intro h; rw [h]; abel

/-- In `signKicks` each setting has one kick. -/
theorem signKicks_kick_unique (s t e : Z3) (hs : (s, e) ∈ signKicks) (ht : (t, e) ∈ signKicks) : s = t := by
  simp only [signKicks, Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq] at hs ht
  rcases hs with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ <;>
    rcases ht with ⟨rfl, h⟩ | ⟨rfl, h⟩ | ⟨rfl, h⟩ | ⟨rfl, h⟩ <;> first | rfl | (exfalso; revert h; decide)

/-- **MEMBER, the spread form (draft 3).** The same as `local_contact_frame_turn_iff` with `hone` replaced by
`hsupp`, that the contact does something somewhere: a contact local in position that spreads a mode over
several modes is allowed on the left, and the right side then says it does not spread. Closed here FROM
`local_contact_frame_turn_iff` (so it rests on that `sorry` until MEMBER is proved): every kick `t` in the
support is a constant kick, so `(t, m)` is a sign kick, and a setting has one sign kick. -/
theorem local_contact_frame_turn_spread_iff {α : Type*} [Zero α] (g : Z3 → α)
    (hsupp : ∃ t : Z3, g t ≠ 0) (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, g (k' - k) ≠ 0 → frameZ k' = drivenZ m k) ↔
      ∃ s : Z3, (s, ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))) ∈ signKicks ∧
        ∀ k k' : Z3, g (k' - k) ≠ 0 ↔ k' = k + s := by
  -- every kick in the support is a sign kick at `m`
  have kick_sign : (∀ k k' : Z3, g (k' - k) ≠ 0 → frameZ k' = drivenZ m k) → ∀ t : Z3, g t ≠ 0 →
      (t, ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))) ∈ signKicks := by
    intro H t ht
    obtain ⟨s, hs, hiff⟩ := (local_contact_frame_turn_iff (pointKick t) (pointKick_hone t) m).mp
      (fun k k' hk => H k k' (by rw [(pointKick_iff t k k').mp hk, add_sub_cancel_left]; exact ht))
    have hts : t = s := by
      have := (hiff 0 t).mp ((pointKick_iff t 0 t).mpr (by simp))
      simpa using this
    exact hts ▸ hs
  constructor
  · intro H
    obtain ⟨t, ht⟩ := hsupp
    refine ⟨t, kick_sign H t ht, fun k k' => ⟨fun hk => ?_, fun hk => ?_⟩⟩
    · have hu := kick_sign H (k' - k) hk
      have := signKicks_kick_unique _ _ _ hu (kick_sign H t ht)
      rw [← this]; abel
    · rw [hk, add_sub_cancel_left]; exact ht
  · rintro ⟨s, hs, hiff⟩ k k' hk
    exact (local_contact_frame_turn_iff (pointKick s) (pointKick_hone s) m).mpr
      ⟨s, hs, fun k k' => pointKick_iff s k k'⟩ k k' ((pointKick_iff s k k').mpr ((hiff k k').mp hk))

/-! ## Rule DELOC (draft 4): a localised contact, applied once, spreads; a spread contact does not turn -/

/-- The frame at a mode on the first axis: its real part is `cos (π j / 16)`. Closed here (draft 4). -/
theorem frameZ_axis1_re (j : ℕ) (hj : j < 32) :
    ((frameZ ((j : ZMod 32), 0, 0) : (ℍ[ℝ])ˣ) : ℍ[ℝ]).re = cos (π * j / 16) := by
  have hv : ((j : ZMod 32)).val = j := ZMod.val_natCast_of_lt hj
  have e0 : π * ((0 : ℤ) : ℝ) / 32 = 0 := by simp
  have e2 : π * ((2 * 0 : ℤ) : ℝ) / 32 = 0 := by simp
  simp only [frameZ, hv, ZMod.val_zero, Nat.cast_zero, frame, Units.val_mul, walkTurn_val, e0, e2, qrot_zero,
    one_mul, mul_one, qrot_add]
  rw [qrot_x]
  show cos _ = _
  congr 1; push_cast; ring

/-- The frame values at `(0,0,0)`, `(1,0,0)`, `(2,0,0)` are three different units. Closed here (draft 4). -/
theorem frameZ_three_distinct :
    frameZ (0, 0, 0) ≠ frameZ (1, 0, 0) ∧ frameZ (0, 0, 0) ≠ frameZ (2, 0, 0) ∧
      frameZ (1, 0, 0) ≠ frameZ (2, 0, 0) := by
  have r0 := frameZ_axis1_re 0 (by norm_num)
  have r1 := frameZ_axis1_re 1 (by norm_num)
  have r2 := frameZ_axis1_re 2 (by norm_num)
  simp only [Nat.cast_zero, Nat.cast_one, Nat.cast_ofNat] at r0 r1 r2
  have hinj : ∀ a b : ℝ, 0 ≤ a → a ≤ π → 0 ≤ b → b ≤ π → cos a = cos b → a = b :=
    fun a b ha ha' hb hb' h => Real.injOn_cos ⟨ha, ha'⟩ ⟨hb, hb'⟩ h
  have hp := Real.pi_pos
  refine ⟨fun h => ?_, fun h => ?_, fun h => ?_⟩
  · have := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h
    simp only [r0, r1] at this
    have := hinj _ _ (by positivity) (by nlinarith) (by positivity) (by nlinarith) this
    nlinarith
  · have := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h
    simp only [r0, r2] at this
    have := hinj _ _ (by positivity) (by nlinarith) (by positivity) (by nlinarith) this
    nlinarith
  · have := congrArg (fun u : (ℍ[ℝ])ˣ => ((u : ℍ[ℝ])).re) h
    simp only [r1, r2] at this
    have := hinj _ _ (by positivity) (by nlinarith) (by positivity) (by nlinarith) this
    nlinarith

/-- CONST at `s = 0` on the grid: the frame is the driven frame at every mode exactly when `m` is undriven modulo
32. Closed here FROM `affine_kick_iff` at `D = 1`, `c = 0` (so it rests on AFFL's owed proof). -/
theorem frame_undriven_iff (m : ℤ × ℤ × ℤ) :
    (∀ k : Z3, frameZ k = drivenZ m k) ↔
      ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1) := by
  have h := affine_kick_iff 1 0 m
  simp only [one_mul, add_zero] at h
  rw [h]
  constructor
  · rintro ⟨e, he, hD⟩
    have he1 : e = (1, 1, 1) := by
      simp only [signKicks, Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq] at he
      rcases he with ⟨-, rfl⟩ | ⟨h1, -⟩ | ⟨h1, -⟩ | ⟨h1, -⟩
      · rfl
      all_goals exact absurd h1 (by decide)
    subst he1
    have h111 : ((1, 1, 1) : Z3) = 1 := rfl
    rw [h111, one_mul] at hD
    exact hD.symm
  · intro hm
    exact ⟨(1, 1, 1), by decide, by rw [hm]; rfl⟩

/-- **DELOC.** The delocalisation fact, in one statement. `Reach k k'` says the contact reaches mode `k'` from
mode `k`; `z` says the contact is zero. If a zero contact reaches `k` alone from `k` (`hz`), and a nonzero one
reaches every mode but at most one from every `k` (`hnz`: it spreads), then every reached mode is in the frame's
fibre of `m k`, at every `k`, exactly when the contact is zero and `m` is undriven modulo 32. LONE and TAG are its two
instances (their `Reach`: the one-place contact's modes; the tagged coordinate of the pair modes, the partner's
coordinate idle). Closed here from `frameZ_three_distinct` (closed) and `frame_undriven_iff` (resting on AFFL). -/
theorem delocal_frame_turn_iff (Reach : Z3 → Z3 → Prop) (z : Prop)
    (hz : z → ∀ k k' : Z3, Reach k k' ↔ k' = k)
    (hnz : ¬ z → ∀ k : Z3, ∃ u : Z3, ∀ k' : Z3, k' ≠ u → Reach k k') (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, Reach k k' → frameZ k' = drivenZ m k) ↔
      z ∧ ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1) := by
  constructor
  · intro H
    by_cases hz' : z
    · exact ⟨hz', (frame_undriven_iff m).mp fun k => H k k ((hz hz' k k).mpr rfl)⟩
    · exfalso
      obtain ⟨u, hu⟩ := hnz hz' 0
      obtain ⟨h01, h02, h12⟩ := frameZ_three_distinct
      have key : ∀ a b : Z3, a ≠ u → b ≠ u → frameZ a = frameZ b :=
        fun a b ha hb => (H 0 a (hu a ha)).trans (H 0 b (hu b hb)).symm
      by_cases ha : ((0, 0, 0) : Z3) = u
      · subst ha
        exact h12 (key _ _ (by decide) (by decide))
      · by_cases hb : ((1, 0, 0) : Z3) = u
        · subst hb
          exact h02 (key _ _ (by decide) (by decide))
        · exact h01 (key _ _ ha hb)
  · rintro ⟨hz', hm⟩ k k' hr
    rw [(hz hz' k k').mp hr]
    exact (frame_undriven_iff m).mpr hm k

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

/-- **MEET, part 3 (an operator property of the meeting contact; NOT a turn statement).** A constant-`W` meeting
contact whose pair-mode kernel sends every pair mode `(k, b)` to the one pair mode `(μ k, b + k - μ k)` and to no other
(a one-to-one transfer that keeps the total mode) is the identity: `W = 1` and `μ = id`. A corollary of
`meet_one_to_one_iff`; named draft 1 to draft 4 `meet_turns_only_undriven`, renamed in draft 5 for what it states. -/
theorem meet_transfer_only_identity [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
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

/-- The tagged thing's reach (draft 4): `k'` is reached from `k` when some pair mode with tagged coordinate `k'` is
reached from `(k, b)` for some partner mode `b`. The partner's coordinate is idle: it is quantified away. -/
def meetReach (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (k k' : X) : Prop :=
  ∃ b : X, ∃ p' : X × X, meetGenKernel P A p' (k, b) ≠ 0 ∧ p'.1 = k'

/-- **TAG's spread (draft 4), the pair's rank argument.** The zero meeting contact moves the tagged thing nowhere; a
nonzero one reaches every tagged mode but at most one from every `k` (from `meetGen_kernel_eq` and the invertible
transform: some block `Â(P', P) ≠ 0`, and from `(k, P − k)` every `(k', P' − k')` but at most one is reached). -/
theorem meet_reach_dichotomy [Nonempty ι] (P : Pairing X) (A : X → X → Matrix ι ι ℂ) :
    (A = 0 → ∀ k k' : X, meetReach P A k k' ↔ k' = k) ∧
      (¬ A = 0 → ∀ k : X, ∃ u : X, ∀ k' : X, k' ≠ u → meetReach P A k k') := by
  sorry

/-- **MEET, the turn read by the tagged thing alone, on the walk's grid.** Every pair mode the contact reaches
from `(k, b)` puts the tagged thing in the frame's fibre of `m k` exactly when the contact is zero and `m` is
the undriven setting modulo 32. -/
theorem meet_frame_turn_iff [Nonempty ι] (P : Pairing Z3) (A : Z3 → Z3 → Matrix ι ι ℂ)
    (m : ℤ × ℤ × ℤ) :
    (∀ k b : Z3, ∀ p' : Z3 × Z3, meetGenKernel P A p' (k, b) ≠ 0 → frameZ p'.1 = drivenZ m k) ↔
      A = 0 ∧ ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1) := by
  have e : (∀ k b : Z3, ∀ p' : Z3 × Z3, meetGenKernel P A p' (k, b) ≠ 0 → frameZ p'.1 = drivenZ m k) ↔
      ∀ k k' : Z3, meetReach P A k k' → frameZ k' = drivenZ m k :=
    ⟨fun H k k' ⟨b, p', hk, he⟩ => he ▸ H k b p' hk, fun H k b p' hk => H k p'.1 ⟨b, p', hk, rfl⟩⟩
  rw [e]
  exact delocal_frame_turn_iff (meetReach P A) (A = 0) (meet_reach_dichotomy P A).1
    (meet_reach_dichotomy P A).2 m

/-! ## Rule LONE (draft 3): the lone control, one walker's contact at ONE place, read like TAG -/

/-- One walker's contact acting at one place `x₀` only: the identity everywhere, plus `A` at `x₀` (on the inner
space). The like-for-like control of the meeting contact: the identity off one subspace, no `hone`. -/
noncomputable def lonePos (x₀ : X) (A : Matrix ι ι ℂ) (x y : X) : Matrix ι ι ℂ :=
  (if x = y then 1 else 0) + (if x = x₀ ∧ y = x₀ then A else 0)

/-- Its kernel between one walker's modes, by the plane waves. -/
noncomputable def loneKernel (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) (k' k : X) : Matrix ι ι ℂ :=
  ∑ x : X, ∑ y : X, (P.χ (-k') x * P.χ k y) • lonePos x₀ A x y

/-- **LONE, part 1 (the Fourier fact).** -/
theorem lone_kernel_eq (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) (k' k : X) :
    loneKernel P x₀ A k' k =
      (if k' = k then (Fintype.card X : ℂ) • (1 : Matrix ι ι ℂ) else 0) + (P.χ (-k') x₀ * P.χ k x₀) • A := by
  sorry

/-- **LONE's spread (draft 4).** The zero one-place contact moves no mode; a nonzero one reaches every mode but at
most one (`k` itself) from every `k` (from `lone_kernel_eq`: `χ(k − k')(x₀) ≠ 0`). -/
theorem lone_reach_dichotomy [Nonempty ι] (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) :
    (A = 0 → ∀ k k' : X, loneKernel P x₀ A k' k ≠ 0 ↔ k' = k) ∧
      (¬ A = 0 → ∀ k : X, ∃ u : X, ∀ k' : X, k' ≠ u → loneKernel P x₀ A k' k ≠ 0) := by
  sorry

/-- **LONE, the turn read by the walker alone, on the walk's grid.** Every mode the one-place contact reaches from
`k` is in the frame's fibre of `m k` exactly when the contact is zero and `m` is the undriven setting modulo 32.
TAG's statement with the pair replaced by one walker and the meeting subspace by one place. -/
theorem lone_frame_turn_iff [Nonempty ι] (P : Pairing Z3) (x₀ : Z3) (A : Matrix ι ι ℂ) (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, loneKernel P x₀ A k' k ≠ 0 → frameZ k' = drivenZ m k) ↔
      A = 0 ∧ ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = (1, 1, 1) := by
  exact delocal_frame_turn_iff (fun k k' => loneKernel P x₀ A k' k ≠ 0) (A = 0)
    (lone_reach_dichotomy P x₀ A).1 (lone_reach_dichotomy P x₀ A).2 m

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

/-- G5(f) (draft 3): the staggered contact meets the spread form's `hsupp`. -/
theorem g5_member_spread_supp : ∃ t : Z3, stag t ≠ 0 := ⟨(0, 16, 16), by decide⟩

/-- G5(g) (draft 3): the zero one-place contact meets LONE's left side at the undriven setting. -/
theorem g5_lone_undriven (P : Pairing Z3) (x₀ : Z3) :
    ∀ k k' : Z3, loneKernel P x₀ (0 : Matrix Unit Unit ℂ) k' k ≠ 0 → frameZ k' = drivenZ (1, 1, 1) k := by
  sorry

/-- G5(h) (draft 4): DELOC's hypotheses are met both ways: the identity reach with `z` true, and the full reach (every
mode from every mode) with `z` false. Closed here. -/
theorem g5_deloc_both :
    ((True → ∀ k k' : Z3, k' = k ↔ k' = k) ∧
      (¬ True → ∀ k : Z3, ∃ u : Z3, ∀ k' : Z3, k' ≠ u → k' = k)) ∧
    ((False → ∀ k k' : Z3, True ↔ k' = k) ∧
      (¬ False → ∀ k : Z3, ∃ u : Z3, ∀ k' : Z3, k' ≠ u → True)) :=
  ⟨⟨fun _ _ _ => Iff.rfl, fun h => absurd trivial h⟩, ⟨fun h => h.elim, fun _ _ => ⟨0, fun _ _ => trivial⟩⟩⟩

/-- G5(i) (draft 5): a plane-wave pairing exists on the staked grid `(ZMod 32)³`, so LONE's and TAG's statements
over `P : Pairing Z3` are not vacuous. Closed here from `pairing_exists 32` (so it rests on that owed proof). -/
theorem g5_pairing_grid : Nonempty (Pairing Z3) := pairing_exists 32

end CIRISHolon.ContactTurnStake
