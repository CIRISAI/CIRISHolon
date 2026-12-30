/-
CIRISHolon.DriveProgram: the drive picks the walk's frames.

A frame of the walk at mode `t = (t₁, t₂, t₃)` is a palindrome of five turns,

  `U(t) = turn 0 t₁ * turn 1 t₂ * turn 2 (2 t₃) * turn 1 t₂ * turn 0 t₁`,

where each `turn a` is a one-parameter family that adds angles:
`turn a (i + j) = turn a i * turn a j`. A turn is one sub-step of the walk, a
hop conditioned on the spin, written in momentum. Under a whole-hop drive
setting `m = (m₁, m₂, m₃)` every hop on axis `a` is `m_a` times as long, which
is the turn applied `m_a` times.

Nothing here depends on what the group is. For the walk it is the 2 by 2
unitaries with `turn a j = exp(-i (π j / 32) s_a)`, where a turn by 32 is `-1`.

PROVED.

  * `turn_zpow`                 A turn applied `m` times is the turn at `m`
                                times the angle, for every whole `m`, negative
                                and zero included.
  * `driven_frame_scaled_mode`  A thing at mode `k` driven by the setting `m`
                                feels exactly the undriven frame at the mode
                                `(m₁ k₁, m₂ k₂, m₃ k₃)`. The drive changes the
                                frame and leaves the mode's label alone.
  * `drive_one`                 The setting `(1, 1, 1)` is the undriven frame.
  * `drive_at_rest`             A thing at mode `(0, 0, 0)` feels the identity
                                under every setting.
  * `drive_zero`                The setting `(0, 0, 0)` gives the identity at
                                every mode.
  * `frame_shift_outer`, `frame_shift_middle`, `frame_shift_inner`
                                Shifting a mode by `s` leaves the frame
                                unchanged when the turn by `s` on the two outer
                                axes is a central element of square one, and
                                when the innermost turn by `2 s` is the
                                identity.
  * `frame_period_32`           With a turn by 32 on axes 0 and 1 equal to one
                                central element of square one, and a turn by 64
                                on axis 2 the identity, the frame has period 32
                                in each of the three modes.
  * `frame_period_32_mul`       The same for every whole multiple of 32.
  * `driven_frame_mod_32`       The driven frame is the undriven frame at
                                `(m₁ k₁ mod 32, m₂ k₂ mod 32, m₃ k₃ mod 32)`.
  * `walk_adds`, `walk_period32`
                                The walk's own turns satisfy both hypotheses:
                                `walkTurn a j = cos (π j / 32) + sin (π j / 32) e_a`
                                in the unit quaternions (`StraightLine.rot` at the
                                angle `π j / 32`) add their angles, and satisfy
                                `Period32` with `z = -1`.
  * `walk_frame_period_32`, `walk_driven_frame_mod_32`
                                The period-32 lemmas on the walk's own turns.
  * `walk_z_ne_one`, `walk_frame_ne_one`, `walk_turns_noncommuting`
                                The instance is not trivial: `-1 ≠ 1`, the frame at
                                mode `(1, 0, 0)` is not `1`, and the turns on axes
                                0 and 1 do not commute.

Run: DRIVE-PROGRAM-1 (`conformance/omega/DRIVE_PROGRAM1_RESULTS.md`), gate G4,
524,288 of 524,288 on the kernel tier, bit for bit with its referee.
-/
import Mathlib.GroupTheory.Perm.Basic
import Mathlib.Tactic.NormNum
import Mathlib.Algebra.Group.Commute.Basic
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import Mathlib.Algebra.Quaternion
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.Drive

variable {G : Type*} [Group G]

/-- The three families of turns add their angles. -/
def AddsAngles (turn : Fin 3 → ℤ → G) : Prop :=
  ∀ a i j, turn a (i + j) = turn a i * turn a j

/-- The undriven frame at the mode `(t₁, t₂, t₃)`. -/
def frame (turn : Fin 3 → ℤ → G) (t₁ t₂ t₃ : ℤ) : G :=
  turn 0 t₁ * turn 1 t₂ * turn 2 (2 * t₃) * turn 1 t₂ * turn 0 t₁

/-- The frame a thing at mode `(k₁, k₂, k₃)` feels under the setting `(m₁, m₂, m₃)`:
every hop on axis `a` is the turn applied `m_a` times. -/
def driven (turn : Fin 3 → ℤ → G) (m₁ m₂ m₃ k₁ k₂ k₃ : ℤ) : G :=
  turn 0 k₁ ^ m₁ * turn 1 k₂ ^ m₂ * turn 2 (2 * k₃) ^ m₃ * turn 1 k₂ ^ m₂ * turn 0 k₁ ^ m₁

theorem turn_zero {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (a : Fin 3) : turn a 0 = 1 := by
  have h0 := h a 0 0
  rw [add_zero] at h0
  exact (mul_eq_left.mp h0.symm)

theorem turn_neg {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (a : Fin 3) (j : ℤ) :
    turn a (-j) = (turn a j)⁻¹ := by
  have h1 := h a j (-j)
  rw [add_neg_cancel, turn_zero h] at h1
  exact (inv_eq_of_mul_eq_one_right h1.symm).symm

/-- A turn applied `m` times is the turn at `m` times the angle. -/
theorem turn_zpow {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (a : Fin 3) (j m : ℤ) :
    turn a j ^ m = turn a (m * j) := by
  induction m using Int.induction_on with
  | zero => simp [turn_zero h]
  | succ n ih =>
      rw [zpow_add_one, ih, ← h a]
      congr 1; ring
  | pred n ih =>
      rw [zpow_sub_one, ih, ← turn_neg h, ← h a]
      congr 1; ring

/-- **The drive picks a mode.** A thing at mode `k` driven by the setting `m` feels the
undriven frame at the mode `(m₁ k₁, m₂ k₂, m₃ k₃)`. -/
theorem driven_frame_scaled_mode {turn : Fin 3 → ℤ → G} (h : AddsAngles turn)
    (m₁ m₂ m₃ k₁ k₂ k₃ : ℤ) :
    driven turn m₁ m₂ m₃ k₁ k₂ k₃ = frame turn (m₁ * k₁) (m₂ * k₂) (m₃ * k₃) := by
  unfold driven frame
  rw [turn_zpow h, turn_zpow h, turn_zpow h]
  have e : m₃ * (2 * k₃) = 2 * (m₃ * k₃) := by ring
  rw [e]

/-- The setting `(1, 1, 1)` is the undriven frame. -/
theorem drive_one {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (k₁ k₂ k₃ : ℤ) :
    driven turn 1 1 1 k₁ k₂ k₃ = frame turn k₁ k₂ k₃ := by
  rw [driven_frame_scaled_mode h]; simp

/-- A thing at rest feels the identity under every setting. -/
theorem drive_at_rest {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (m₁ m₂ m₃ : ℤ) :
    driven turn m₁ m₂ m₃ 0 0 0 = 1 := by
  rw [driven_frame_scaled_mode h]; simp [frame, turn_zero h]

/-- The setting `(0, 0, 0)` gives the identity at every mode. -/
theorem drive_zero {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (k₁ k₂ k₃ : ℤ) :
    driven turn 0 0 0 k₁ k₂ k₃ = 1 := by
  rw [driven_frame_scaled_mode h]; simp [frame, turn_zero h]

/-- A central element of square one on both sides of a palindrome cancels. -/
theorem central_pair_cancels (c : G) (hc : ∀ g, c * g = g * c) (hcc : c * c = 1) (A B : G) :
    (A * c) * B * (A * c) = A * B * A := by
  calc (A * c) * B * (A * c) = A * (c * B) * (A * c) := by simp only [mul_assoc]
    _ = A * (B * c) * (A * c) := by rw [hc B]
    _ = A * B * (c * A) * c := by simp only [mul_assoc]
    _ = A * B * (A * c) * c := by rw [hc A]
    _ = A * B * A * (c * c) := by simp only [mul_assoc]
    _ = A * B * A := by rw [hcc, mul_one]

/-- Shifting the first mode by `s` leaves the frame unchanged when the turn by `s` on axis 0
is a central element of square one. -/
theorem frame_shift_outer {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (s : ℤ)
    (hc : ∀ g, turn 0 s * g = g * turn 0 s) (hcc : turn 0 s * turn 0 s = 1) (t₁ t₂ t₃ : ℤ) :
    frame turn (t₁ + s) t₂ t₃ = frame turn t₁ t₂ t₃ := by
  unfold frame
  rw [h 0 t₁ s]
  have := central_pair_cancels (turn 0 s) hc hcc (turn 0 t₁)
    (turn 1 t₂ * turn 2 (2 * t₃) * turn 1 t₂)
  simpa only [mul_assoc] using this

/-- The same for the second mode and axis 1. -/
theorem frame_shift_middle {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (s : ℤ)
    (hc : ∀ g, turn 1 s * g = g * turn 1 s) (hcc : turn 1 s * turn 1 s = 1) (t₁ t₂ t₃ : ℤ) :
    frame turn t₁ (t₂ + s) t₃ = frame turn t₁ t₂ t₃ := by
  unfold frame
  rw [h 1 t₂ s]
  have := central_pair_cancels (turn 1 s) hc hcc (turn 1 t₂) (turn 2 (2 * t₃))
  have e : turn 0 t₁ * (turn 1 t₂ * turn 1 s) * turn 2 (2 * t₃) * (turn 1 t₂ * turn 1 s) * turn 0 t₁
      = turn 0 t₁ * ((turn 1 t₂ * turn 1 s) * turn 2 (2 * t₃) * (turn 1 t₂ * turn 1 s)) * turn 0 t₁ := by
    simp only [mul_assoc]
  rw [e, this]
  simp only [mul_assoc]

/-- Shifting the third mode by `s` leaves the frame unchanged when the turn by `2 s` on axis 2
is the identity. -/
theorem frame_shift_inner {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) (s : ℤ)
    (h1 : turn 2 (2 * s) = 1) (t₁ t₂ t₃ : ℤ) :
    frame turn t₁ t₂ (t₃ + s) = frame turn t₁ t₂ t₃ := by
  unfold frame
  have e : 2 * (t₃ + s) = 2 * t₃ + 2 * s := by ring
  rw [e, h 2, h1, mul_one]

/-- What the walk's turns satisfy: a turn by 32 on axes 0 and 1 is one central element `z` of
square one (for the walk, `-1`), and a turn by 64 on axis 2 is the identity. -/
structure Period32 (turn : Fin 3 → ℤ → G) (z : G) : Prop where
  central : ∀ g, z * g = g * z
  square : z * z = 1
  outer : turn 0 32 = z
  middle : turn 1 32 = z
  inner : turn 2 64 = 1

/-- **The frame has period 32 in each mode.** -/
theorem frame_period_32 {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) {z : G}
    (p : Period32 turn z) (t₁ t₂ t₃ : ℤ) :
    frame turn (t₁ + 32) t₂ t₃ = frame turn t₁ t₂ t₃ ∧
    frame turn t₁ (t₂ + 32) t₃ = frame turn t₁ t₂ t₃ ∧
    frame turn t₁ t₂ (t₃ + 32) = frame turn t₁ t₂ t₃ := by
  refine ⟨?_, ?_, ?_⟩
  · exact frame_shift_outer h 32 (by rw [p.outer]; exact p.central) (by rw [p.outer]; exact p.square) _ _ _
  · exact frame_shift_middle h 32 (by rw [p.middle]; exact p.central) (by rw [p.middle]; exact p.square) _ _ _
  · exact frame_shift_inner h 32 (by norm_num; exact p.inner) _ _ _

theorem zpow_central (z : G) (hz : ∀ g, z * g = g * z) (n : ℤ) (g : G) : z ^ n * g = g * z ^ n :=
  ((show Commute z g from hz g).zpow_left n).eq

theorem zpow_square_one (z : G) (hzz : z * z = 1) (n : ℤ) : z ^ n * z ^ n = 1 := by
  rw [← mul_zpow_self_comm_aux z n, hzz, one_zpow]
where
  mul_zpow_self_comm_aux (z : G) (n : ℤ) : (z * z) ^ n = z ^ n * z ^ n :=
    (Commute.refl z).mul_zpow n

/-- The frame is unchanged by any whole multiple of 32 in each mode. -/
theorem frame_period_32_mul {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) {z : G}
    (p : Period32 turn z) (t₁ t₂ t₃ n₁ n₂ n₃ : ℤ) :
    frame turn (t₁ + n₁ * 32) (t₂ + n₂ * 32) (t₃ + n₃ * 32) = frame turn t₁ t₂ t₃ := by
  have o : ∀ n : ℤ, turn 0 (n * 32) = z ^ n := fun n => by rw [← turn_zpow h, p.outer]
  have mi : ∀ n : ℤ, turn 1 (n * 32) = z ^ n := fun n => by rw [← turn_zpow h, p.middle]
  have i : ∀ n : ℤ, turn 2 (2 * (n * 32)) = 1 := fun n => by
    have e : 2 * (n * 32) = n * 64 := by ring
    rw [e, ← turn_zpow h, p.inner, one_zpow]
  rw [frame_shift_outer h (n₁ * 32) (by rw [o]; exact zpow_central z p.central n₁)
        (by rw [o]; exact zpow_square_one z p.square n₁),
      frame_shift_middle h (n₂ * 32) (by rw [mi]; exact zpow_central z p.central n₂)
        (by rw [mi]; exact zpow_square_one z p.square n₂),
      frame_shift_inner h (n₃ * 32) (i n₃)]

/-- **The driven frame is the undriven frame at the multiplied mode, read on the 32-grid.** -/
theorem driven_frame_mod_32 {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) {z : G}
    (p : Period32 turn z) (m₁ m₂ m₃ k₁ k₂ k₃ : ℤ) :
    driven turn m₁ m₂ m₃ k₁ k₂ k₃
      = frame turn ((m₁ * k₁) % 32) ((m₂ * k₂) % 32) ((m₃ * k₃) % 32) := by
  rw [driven_frame_scaled_mode h]
  have e : ∀ x : ℤ, x = x % 32 + (x / 32) * 32 := fun x => by
    have := Int.emod_add_mul_ediv x 32
    linarith
  conv_lhs => rw [e (m₁ * k₁), e (m₂ * k₂), e (m₃ * k₃)]
  exact frame_period_32_mul h p _ _ _ _ _ _

/-! ## The walk's own turns satisfy `Period32`

The lemmas above hold in any group. Here is the group and the turns of the walk: the unit
quaternions, with `turn a j = cos (π j / 32) + sin (π j / 32) e_a` about the axis `e_a`
(`e_0 = i`, `e_1 = j`, `e_2 = k`). Its components are those of `StraightLine.rot a (π j / 32)`,
and the product of quaternions is `StraightLine.tmul` term for term; as a 2 by 2 unitary it is
`exp(-i (π j / 32) σ_a)`. The central element is `z = -1`, the turn by a half circle. -/

open Quaternion Real

/-- The turn by angle `θ` about axis `a`, as a quaternion. -/
noncomputable def qrot : Fin 3 → ℝ → ℍ[ℝ]
  | ⟨0, _⟩, θ => QuaternionAlgebra.mk (Real.cos θ) (Real.sin θ) 0 0
  | ⟨1, _⟩, θ => QuaternionAlgebra.mk (Real.cos θ) 0 (Real.sin θ) 0
  | ⟨2, _⟩, θ => QuaternionAlgebra.mk (Real.cos θ) 0 0 (Real.sin θ)

theorem qrot_x (θ : ℝ) : qrot 0 θ = QuaternionAlgebra.mk (Real.cos θ) (Real.sin θ) 0 0 := rfl
theorem qrot_y (θ : ℝ) : qrot 1 θ = QuaternionAlgebra.mk (Real.cos θ) 0 (Real.sin θ) 0 := rfl
theorem qrot_z (θ : ℝ) : qrot 2 θ = QuaternionAlgebra.mk (Real.cos θ) 0 0 (Real.sin θ) := rfl

/-- Turns about one axis add their angles. -/
theorem qrot_add : ∀ (a : Fin 3) (x y : ℝ), qrot a x * qrot a y = qrot a (x + y)
  | ⟨0, _⟩, x, y => by
    ext <;> simp only [qrot, Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul,
      Quaternion.imK_mul, Real.cos_add, Real.sin_add] <;> ring
  | ⟨1, _⟩, x, y => by
    ext <;> simp only [qrot, Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul,
      Quaternion.imK_mul, Real.cos_add, Real.sin_add] <;> ring
  | ⟨2, _⟩, x, y => by
    ext <;> simp only [qrot, Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul,
      Quaternion.imK_mul, Real.cos_add, Real.sin_add] <;> ring

/-- The turn by nothing is the identity. -/
theorem qrot_zero : ∀ a : Fin 3, qrot a 0 = 1
  | ⟨0, _⟩ => by ext <;> simp [qrot]
  | ⟨1, _⟩ => by ext <;> simp [qrot]
  | ⟨2, _⟩ => by ext <;> simp [qrot]

/-- The turn by a half circle is `-1`. -/
theorem qrot_pi : ∀ a : Fin 3, qrot a π = -1
  | ⟨0, _⟩ => by ext <;> simp [qrot]
  | ⟨1, _⟩ => by ext <;> simp [qrot]
  | ⟨2, _⟩ => by ext <;> simp [qrot]

/-- The turn by a whole circle is the identity. -/
theorem qrot_two_pi : ∀ a : Fin 3, qrot a (2 * π) = 1
  | ⟨0, _⟩ => by ext <;> simp [qrot]
  | ⟨1, _⟩ => by ext <;> simp [qrot]
  | ⟨2, _⟩ => by ext <;> simp [qrot]

/-- The turn as a unit: its inverse is the turn by the opposite angle. -/
noncomputable def qturn (a : Fin 3) (θ : ℝ) : (ℍ[ℝ])ˣ :=
  ⟨qrot a θ, qrot a (-θ), by rw [qrot_add, add_neg_cancel, qrot_zero],
    by rw [qrot_add, neg_add_cancel, qrot_zero]⟩

/-- **The walk's turns**: the turn on axis `a` by `j` steps of `π / 32`. -/
noncomputable def walkTurn (a : Fin 3) (j : ℤ) : (ℍ[ℝ])ˣ := qturn a (π * j / 32)

theorem walkTurn_val (a : Fin 3) (j : ℤ) : (walkTurn a j : ℍ[ℝ]) = qrot a (π * j / 32) := rfl

/-- The walk's turns add their angles. -/
theorem walk_adds : AddsAngles walkTurn := by
  intro a i j
  apply Units.ext
  rw [Units.val_mul, walkTurn_val, walkTurn_val, walkTurn_val, qrot_add]
  congr 1
  push_cast
  ring

/-- **The walk's turns satisfy `Period32` with `z = -1`.** A turn by 32 steps on axes 0 and 1
is `-1`, central and of square one, and a turn by 64 steps on axis 2 is the identity. -/
theorem walk_period32 : Period32 walkTurn (-1) where
  central := fun g => Units.ext (by simp)
  square := Units.ext (by simp)
  outer := by
    apply Units.ext
    rw [walkTurn_val, Units.val_neg, Units.val_one]
    have e : π * ((32 : ℤ) : ℝ) / 32 = π := by push_cast; ring
    rw [e, qrot_pi]
  middle := by
    apply Units.ext
    rw [walkTurn_val, Units.val_neg, Units.val_one]
    have e : π * ((32 : ℤ) : ℝ) / 32 = π := by push_cast; ring
    rw [e, qrot_pi]
  inner := by
    apply Units.ext
    rw [walkTurn_val, Units.val_one]
    have e : π * ((64 : ℤ) : ℝ) / 32 = 2 * π := by push_cast; ring
    rw [e, qrot_two_pi]

/-- **The walk's frame has period 32 in each mode**, the lemma above on the walk's own turns. -/
theorem walk_frame_period_32 (t₁ t₂ t₃ : ℤ) :
    frame walkTurn (t₁ + 32) t₂ t₃ = frame walkTurn t₁ t₂ t₃ ∧
    frame walkTurn t₁ (t₂ + 32) t₃ = frame walkTurn t₁ t₂ t₃ ∧
    frame walkTurn t₁ t₂ (t₃ + 32) = frame walkTurn t₁ t₂ t₃ :=
  frame_period_32 walk_adds walk_period32 t₁ t₂ t₃

/-- **The walk's driven frame is its undriven frame at the multiplied mode mod 32.** -/
theorem walk_driven_frame_mod_32 (m₁ m₂ m₃ k₁ k₂ k₃ : ℤ) :
    driven walkTurn m₁ m₂ m₃ k₁ k₂ k₃
      = frame walkTurn ((m₁ * k₁) % 32) ((m₂ * k₂) % 32) ((m₃ * k₃) % 32) :=
  driven_frame_mod_32 walk_adds walk_period32 m₁ m₂ m₃ k₁ k₂ k₃

/-- The instance is not the trivial group: the central element `-1` is not `1`. -/
theorem walk_z_ne_one : (-1 : (ℍ[ℝ])ˣ) ≠ 1 := by
  intro h
  have := congrArg (fun u : (ℍ[ℝ])ˣ => (u : ℍ[ℝ]).re) h
  norm_num at this

/-- The frame is not constant: at the mode `(1, 0, 0)` it is the turn by `π / 16` about
axis 0, not `1`. -/
theorem walk_frame_ne_one : frame walkTurn 1 0 0 ≠ 1 := by
  have e : frame walkTurn 1 0 0 = walkTurn 0 2 := by
    unfold frame
    rw [mul_zero, turn_zero walk_adds 1, turn_zero walk_adds 2]
    simp only [mul_one]
    rw [← walk_adds 0 1 1]
    rfl
  rw [e]
  intro h
  have h' := congrArg (fun u : (ℍ[ℝ])ˣ => (u : ℍ[ℝ]).imI) h
  simp only [walkTurn_val, Units.val_one, Quaternion.imI_one, qrot_x] at h'
  have hs : 0 < Real.sin (π * ((2 : ℤ) : ℝ) / 32) := by
    apply Real.sin_pos_of_pos_of_lt_pi
    · push_cast; positivity
    · push_cast; nlinarith [Real.pi_pos]
  exact hs.ne' h'

/-- The turns on axes 0 and 1 do not commute, so the palindrome's order is seen: the
instance is not abelian. -/
theorem walk_turns_noncommuting :
    walkTurn 0 16 * walkTurn 1 16 ≠ walkTurn 1 16 * walkTurn 0 16 := by
  intro h
  have h' := congrArg (fun u : (ℍ[ℝ])ˣ => (u : ℍ[ℝ]).imK) h
  simp only [Units.val_mul, walkTurn_val, Quaternion.imK_mul, qrot_x, qrot_y] at h'
  have e : π * ((16 : ℤ) : ℝ) / 32 = π / 2 := by push_cast; ring
  rw [e, Real.sin_pi_div_two, Real.cos_pi_div_two] at h'
  norm_num at h'

end CIRISHolon.Drive
