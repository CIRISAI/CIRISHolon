/-
CIRISHolon.ContactTurn: GANTT F3a (G6 of campaign 148). What a contact must do to be the turn of
`ForcedThree.kick_proportional_is_turn` at every mode, and whether a contact acting at one place, or only where two
things meet, can do it. The proofs of the frozen stake `conformance/unify/F3A_G6_STAKE.md` (frozen at 4036538e), whose
statements are the signatures file `conformance/unify/f3a_runs/F3aSignatures.lean`; every staked declaration below is
that file's text, verbatim. Written 2026-12-19 by the forward study; no person has reviewed it.

Moved here unchanged from the draft `CIRISHolon.F3aDraft` (6604916a), section 3.0 of the stake: Parts A to D below
(14 theorems, 2 definitions). Then the staked rules, each with the helpers its proof uses:
  CLOSED  `frame_walk_closed`            the walk's frame in closed form (hyperspherical coordinates `pi t / 16`);
  CONST   `kick_c1..3`, `frame_eq_one_iff`, `constant_kick_iff`;
  AFFL    `affine_kick_iff`              the corrected converse over kicks affine on each axis;
  MEMBER  `local_contact_frame_turn_iff` and its spread form;
  DELOC   `delocal_frame_turn_iff`       a contact that spreads does not turn;
  LONE    `lone_kernel_eq`, `lone_reach_dichotomy`, `lone_frame_turn_iff`;
  TAG     `meet_reach_dichotomy`, `meet_frame_turn_iff`;
  MEET    `meetGen_kernel_eq`, `meetGen_one_to_one_iff`, `meet_kernel_eq`, `meet_one_to_one_iff`,
          `meet_transfer_only_identity`, `pairing_zmod`, `pairing_exists`;
  G5      the named instances `g5_*`.
Every proof is closed; gate G2 audits each pinned declaration.
-/
import CIRISHolon.ForcedThree
import Mathlib.Data.ZMod.Basic
import Mathlib.Data.Matrix.Basic
import Mathlib.Tactic.NoncommRing
import Mathlib.Tactic.LinearCombination
import Mathlib.Analysis.SpecialFunctions.Complex.CircleAddChar
import Mathlib.NumberTheory.LegendreSymbol.AddCharacter
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.Data.Set.Card

namespace CIRISHolon.ContactTurn

open CIRISHolon Drive

/-! ## Part A: the converse in any group, under a named hypothesis -/

section A

variable {G : Type*} [Group G]

/-- **A kick is the turn exactly when it lands in the fibre of `m k`.** -/
theorem kick_turn_iff_same_frame {turn : Fin 3 → ℤ → G} (h : AddsAngles turn)
    (m₁ m₂ m₃ k₁ k₂ k₃ d₁ d₂ d₃ : ℤ) :
    frame turn (k₁ + d₁) (k₂ + d₂) (k₃ + d₃) = driven turn m₁ m₂ m₃ k₁ k₂ k₃ ↔
      frame turn (k₁ + d₁) (k₂ + d₂) (k₃ + d₃) = frame turn (m₁ * k₁) (m₂ * k₂) (m₃ * k₃) := by
  rw [driven_frame_scaled_mode h]

/-- **A kick congruent to `(m - 1) k` modulo 32 is the turn.** -/
theorem kick_turn_of_congr_32 {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) {z : G}
    (p : Period32 turn z) (m₁ m₂ m₃ k₁ k₂ k₃ d₁ d₂ d₃ : ℤ)
    (h₁ : d₁ ≡ (m₁ - 1) * k₁ [ZMOD 32]) (h₂ : d₂ ≡ (m₂ - 1) * k₂ [ZMOD 32])
    (h₃ : d₃ ≡ (m₃ - 1) * k₃ [ZMOD 32]) :
    frame turn (k₁ + d₁) (k₂ + d₂) (k₃ + d₃) = driven turn m₁ m₂ m₃ k₁ k₂ k₃ := by
  obtain ⟨n₁, e₁⟩ := (Int.modEq_iff_dvd.mp h₁.symm)
  obtain ⟨n₂, e₂⟩ := (Int.modEq_iff_dvd.mp h₂.symm)
  obtain ⟨n₃, e₃⟩ := (Int.modEq_iff_dvd.mp h₃.symm)
  have f₁ : k₁ + d₁ = m₁ * k₁ + n₁ * 32 := by linarith
  have f₂ : k₂ + d₂ = m₂ * k₂ + n₂ * 32 := by linarith
  have f₃ : k₃ + d₃ = m₃ * k₃ + n₃ * 32 := by linarith
  rw [f₁, f₂, f₃, frame_period_32_mul h p, driven_frame_scaled_mode h]

/-- The hypothesis the converse needs: the frame is one-to-one modulo 32 on each axis. -/
def FrameInjMod32 (turn : Fin 3 → ℤ → G) : Prop :=
  ∀ t₁ t₂ t₃ s₁ s₂ s₃ : ℤ, frame turn t₁ t₂ t₃ = frame turn s₁ s₂ s₃ →
    t₁ ≡ s₁ [ZMOD 32] ∧ t₂ ≡ s₂ [ZMOD 32] ∧ t₃ ≡ s₃ [ZMOD 32]

/-- **The converse, IF the frame is one-to-one modulo 32.** -/
theorem kick_turn_iff_of_inj {turn : Fin 3 → ℤ → G} (h : AddsAngles turn) {z : G}
    (p : Period32 turn z) (hinj : FrameInjMod32 turn) (m₁ m₂ m₃ k₁ k₂ k₃ d₁ d₂ d₃ : ℤ) :
    frame turn (k₁ + d₁) (k₂ + d₂) (k₃ + d₃) = driven turn m₁ m₂ m₃ k₁ k₂ k₃ ↔
      (d₁ ≡ (m₁ - 1) * k₁ [ZMOD 32] ∧ d₂ ≡ (m₂ - 1) * k₂ [ZMOD 32] ∧
        d₃ ≡ (m₃ - 1) * k₃ [ZMOD 32]) := by
  constructor
  · intro e
    rw [driven_frame_scaled_mode h] at e
    obtain ⟨c₁, c₂, c₃⟩ := hinj _ _ _ _ _ _ e
    refine ⟨?_, ?_, ?_⟩
    · have := Int.ModEq.sub_right k₁ c₁
      simp only [add_sub_cancel_left] at this
      have e : (m₁ - 1) * k₁ = m₁ * k₁ - k₁ := by ring
      rw [e]; exact this
    · have := Int.ModEq.sub_right k₂ c₂
      simp only [add_sub_cancel_left] at this
      have e : (m₂ - 1) * k₂ = m₂ * k₂ - k₂ := by ring
      rw [e]; exact this
    · have := Int.ModEq.sub_right k₃ c₃
      simp only [add_sub_cancel_left] at this
      have e : (m₃ - 1) * k₃ = m₃ * k₃ - k₃ := by ring
      rw [e]; exact this
  · rintro ⟨h₁, h₂, h₃⟩
    exact kick_turn_of_congr_32 h p _ _ _ _ _ _ _ _ _ h₁ h₂ h₃

end A

/-! ## Part B: on the walk's own turns the hypothesis fails -/

section B

open Quaternion Real

/-- **The turn by 16 on axis 1 turns a turn on axis 2 into minus its inverse.** -/
theorem walk_jKj (x : ℤ) :
    ((walkTurn 1 16 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) * (walkTurn 2 x : ℍ[ℝ]) * (walkTurn 1 16 : ℍ[ℝ])
      = -((walkTurn 2 (-x) : (ℍ[ℝ])ˣ) : ℍ[ℝ]) := by
  rw [walkTurn_val, walkTurn_val, walkTurn_val, qrot_y, qrot_z, qrot_z]
  have e16 : π * ((16 : ℤ) : ℝ) / 32 = π / 2 := by push_cast; ring
  have en : π * ((-x : ℤ) : ℝ) / 32 = -(π * (x : ℝ) / 32) := by push_cast; ring
  rw [e16, en, Real.cos_pi_div_two, Real.sin_pi_div_two, Real.cos_neg, Real.sin_neg]
  ext <;> simp [Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK]

/-- The turn by 32 on axis 2 is `-1`. -/
theorem walk_turn2_32 : ((walkTurn 2 32 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = -1 := by
  rw [walkTurn_val]
  have e : π * ((32 : ℤ) : ℝ) / 32 = π := by push_cast; ring
  rw [e, qrot_pi]

/-- The algebra of the palindrome's flip, in any ring. -/
theorem palindrome_flip {R : Type*} [Ring R] (a b j K K' : R) (hjb : j * b = b * j)
    (hjKj : j * K * j = -K') : a * (b * j) * (K * -1) * (b * j) * a = a * b * K' * b * a := by
  have hmid : (b * j) * (K * -1) * (b * j) = b * K' * b := by
    calc (b * j) * (K * -1) * (b * j) = -(b * (j * K * (b * j))) := by
          simp only [mul_neg, mul_one, neg_mul, mul_assoc]
      _ = -(b * (j * K * (j * b))) := by rw [hjb]
      _ = -(b * ((j * K * j) * b)) := by simp only [mul_assoc]
      _ = b * K' * b := by rw [hjKj]; simp only [neg_mul, mul_neg, neg_neg, mul_assoc]
  calc a * (b * j) * (K * -1) * (b * j) * a = a * ((b * j) * (K * -1) * (b * j)) * a := by
        simp only [mul_assoc]
    _ = a * b * K' * b * a := by rw [hmid]; simp only [mul_assoc]

/-- **A kick the same at every mode reaches setting `(1, 1, -1)` at every mode.** The thing kicked by
`(0, 16, 16)` from any mode `k` feels the frame a thing at mode `k` feels under the drive `(1, 1, -1)`. -/
theorem walk_constant_kick_reverses (k₁ k₂ k₃ : ℤ) :
    frame walkTurn (k₁ + 0) (k₂ + 16) (k₃ + 16) = driven walkTurn 1 1 (-1) k₁ k₂ k₃ := by
  rw [driven_frame_scaled_mode walk_adds]
  unfold frame
  rw [add_zero, one_mul, one_mul, walk_adds 1 k₂ 16]
  have e3 : 2 * (k₃ + 16) = 2 * k₃ + 32 := by ring
  have e3' : 2 * (-1 * k₃) = -(2 * k₃) := by ring
  rw [e3, e3', walk_adds 2 (2 * k₃) 32]
  apply Units.ext
  simp only [Units.val_mul]
  have hjb : ((walkTurn 1 16 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) * (walkTurn 1 k₂ : ℍ[ℝ])
      = (walkTurn 1 k₂ : ℍ[ℝ]) * (walkTurn 1 16 : ℍ[ℝ]) := by
    rw [← Units.val_mul, ← Units.val_mul, ← walk_adds, ← walk_adds, add_comm]
  rw [walk_turn2_32]
  have key := palindrome_flip ((walkTurn 0 k₁ : (ℍ[ℝ])ˣ) : ℍ[ℝ]) ((walkTurn 1 k₂ : (ℍ[ℝ])ˣ) : ℍ[ℝ])
    ((walkTurn 1 16 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) ((walkTurn 2 (2 * k₃) : (ℍ[ℝ])ˣ) : ℍ[ℝ])
    ((walkTurn 2 (-(2 * k₃)) : (ℍ[ℝ])ˣ) : ℍ[ℝ]) hjb (walk_jKj (2 * k₃))
  convert key using 1

/-- **The walk's frame is not one-to-one modulo 32.** -/
theorem walk_not_inj : ¬ FrameInjMod32 walkTurn := by
  intro hinj
  have e : frame walkTurn (0 + 0) (0 + 16) (0 + 16) = frame walkTurn 0 0 0 := by
    rw [walk_constant_kick_reverses, driven_frame_scaled_mode walk_adds]
    simp
  obtain ⟨_, h2, _⟩ := hinj _ _ _ _ _ _ e
  revert h2
  decide

/-- **"Exactly when the kick is proportional to the mode" is false on the walk.** There is a kick, the
same at every mode, that is the turn at setting `(1, 1, -1)` at every mode, and at `k = 0` it is not
`(m - 1) k` modulo 32 on axis 2. -/
theorem walk_kick_not_exactly_proportional :
    ∃ d₁ d₂ d₃ m₁ m₂ m₃ : ℤ,
      (∀ k₁ k₂ k₃ : ℤ,
        frame walkTurn (k₁ + d₁) (k₂ + d₂) (k₃ + d₃) = driven walkTurn m₁ m₂ m₃ k₁ k₂ k₃) ∧
      ¬ (d₃ ≡ (m₃ - 1) * 0 [ZMOD 32]) :=
  ⟨0, 16, 16, 1, 1, -1, walk_constant_kick_reverses, by decide⟩

end B

/-! ## Part C: one walker, a contact local in position -/

section C

variable {M : Type*} [AddCommGroup M] {α : Type*} [Zero α]

/-- **A local contact that kicks every mode to one mode kicks every mode the same.** The entry from
mode `k` to mode `k'` of an operator diagonal in position depends only on `k' - k` (written `g`). If every
mode goes to exactly one mode, the kick `k' - k` is one `s` for every `k`. -/
theorem circulant_kick_constant (g : M → α) (hone : ∀ k : M, ∃! k' : M, g (k' - k) ≠ 0) :
    ∃ s : M, ∀ k k' : M, g (k' - k) ≠ 0 ↔ k' = k + s := by
  obtain ⟨s, hs, huniq⟩ := hone 0
  refine ⟨s, fun k k' => ⟨fun hk => ?_, fun e => ?_⟩⟩
  · have : k' - k = s := by
      have := huniq (k' - k) (by simpa using hk)
      simpa using this
    rw [← this]; abel
  · subst e
    simpa using hs

/-- **A kick the same at every mode is proportional to the mode only when nothing is driven.** -/
theorem constant_kick_proportional_iff {R : Type*} [CommRing R] (s m : R) :
    (∀ k : R, s = (m - 1) * k) ↔ s = 0 ∧ m = 1 := by
  constructor
  · intro h
    have h0 := h 0
    have h1 := h 1
    simp only [mul_zero, mul_one] at h0 h1
    exact ⟨h0, by rw [h0] at h1; exact (sub_eq_zero.mp h1.symm)⟩
  · rintro ⟨rfl, rfl⟩ k
    ring

/-- **So a one-walker local contact is the turn at every mode only for the undriven setting** (modes on
`ZMod N`, a whole setting `m` read modulo `N`; the mode level, not the frame level of Part B). -/
theorem local_contact_turns_only_undriven (N : ℕ) (g : ZMod N → α) (m : ZMod N)
    (hone : ∀ k : ZMod N, ∃! k' : ZMod N, g (k' - k) ≠ 0)
    (hturn : ∀ k : ZMod N, g ((k + (m - 1) * k) - k) ≠ 0) : m = 1 := by
  obtain ⟨s, hs⟩ := circulant_kick_constant g hone
  have hk : ∀ k : ZMod N, s = (m - 1) * k := by
    intro k
    have := (hs k (k + (m - 1) * k)).mp (hturn k)
    exact (add_left_cancel this).symm
  exact ((constant_kick_proportional_iff s m).mp hk).2

end C

/-! ## Part D: the pair -/

section D

variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-- The meeting contact on relative modes: the identity plus `c` at every entry. -/
def meetingContact (c : ℂ) (p' p : ι) : ℂ := (if p' = p then 1 else 0) + c

/-- **A contact acting only where two things meet sends a relative mode to one mode only if it does
nothing** (three or more relative modes). -/
theorem meeting_contact_kick_iff (h3 : 3 ≤ Fintype.card ι) (c : ℂ) :
    (∀ p : ι, ∃! p' : ι, meetingContact c p' p ≠ 0) ↔ c = 0 := by
  constructor
  · intro h
    by_contra hc
    obtain ⟨p⟩ : Nonempty ι := Fintype.card_pos_iff.mp (by omega)
    -- two relative modes other than `p`
    have hcard : 1 < (Finset.univ.erase p).card := by
      rw [Finset.card_erase_of_mem (Finset.mem_univ p), Finset.card_univ]; omega
    obtain ⟨q₁, hq₁, q₂, hq₂, hq⟩ := Finset.one_lt_card.mp hcard
    have hq₁p : q₁ ≠ p := Finset.ne_of_mem_erase hq₁
    have hq₂p : q₂ ≠ p := Finset.ne_of_mem_erase hq₂
    obtain ⟨r, _, hr⟩ := h p
    have e₁ : meetingContact c q₁ p ≠ 0 := by simp [meetingContact, hq₁p, hc]
    have e₂ : meetingContact c q₂ p ≠ 0 := by simp [meetingContact, hq₂p, hc]
    exact hq ((hr _ e₁).trans (hr _ e₂).symm)
  · rintro rfl p
    refine ⟨p, by simp [meetingContact], fun q hq => ?_⟩
    by_contra hne
    simp [meetingContact, hne] at hq

/-- **The partner pays the kick.** If the pair keeps its total mode and the tagged thing goes from mode
`a` to `m a`, the partner's mode changes by `-(m - 1) a`, a quantity set by the tagged thing's mode. -/
theorem partner_pays_the_kick {R : Type*} [CommRing R] (a b a' b' m : R)
    (hkeep : a' + b' = a + b) (htag : a' = m * a) : b' - b = -((m - 1) * a) := by
  rw [htag] at hkeep
  linear_combination hkeep

end D


open CIRISHolon Drive Real Quaternion

/-! ## Rule CLOSED: the walk's frame in closed form -/

/-- The angle of a whole number of the frame's steps: `π t / 16`. -/
noncomputable def phi (t : ℤ) : ℝ := π * t / 16

/-- The middle of the palindrome: `B C B` with `B` about `j` and `C` about `k`. -/
theorem qrot_bcb (b g : ℝ) : qrot 1 b * qrot 2 g * qrot 1 b =
    QuaternionAlgebra.mk (cos g * cos (2 * b)) 0 (cos g * sin (2 * b)) (sin g) := by
  have h := sin_sq_add_cos_sq b
  rw [cos_two_mul, sin_two_mul]
  ext
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK]
    linear_combination (-cos g) * h
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK]
    ring
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK]
    ring
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK]
    linear_combination (sin g) * h

/-- The outside of the palindrome: `A X A` with `A` about `i` leaves the `j` and `k` parts of `X` alone and turns its
real part by `A²`. -/
theorem qrot_axa (a : ℝ) (x : ℍ[ℝ]) (hx : x.imI = 0) : qrot 0 a * x * qrot 0 a =
    QuaternionAlgebra.mk (x.re * cos (2 * a)) (x.re * sin (2 * a)) x.imJ x.imK := by
  have h := sin_sq_add_cos_sq a
  rw [cos_two_mul, sin_two_mul]
  ext
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK, hx]
    linear_combination (-x.re) * h
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK, hx]
    ring
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK, hx]
    linear_combination x.imJ * h
  · simp only [qrot, Quaternion.mul_re, Quaternion.mul_imI, Quaternion.mul_imJ, Quaternion.mul_imK, hx]
    linear_combination x.imK * h

/-- **CLOSED.** The walk's frame is a point of the unit sphere in hyperspherical coordinates
`(phi t₃, phi t₂, phi t₁)`. -/
theorem frame_walk_closed (t₁ t₂ t₃ : ℤ) :
    ((frame walkTurn t₁ t₂ t₃ : (ℍ[ℝ])ˣ) : ℍ[ℝ]) =
      QuaternionAlgebra.mk (cos (phi t₃) * cos (phi t₂) * cos (phi t₁))
        (cos (phi t₃) * cos (phi t₂) * sin (phi t₁)) (cos (phi t₃) * sin (phi t₂)) (sin (phi t₃)) := by
  have key : ∀ a b c : ℍ[ℝ], a * b * c * b * a = a * (b * c * b) * a := fun a b c => by
    simp only [mul_assoc]
  have e1 : 2 * (π * (t₁ : ℝ) / 32) = phi t₁ := by unfold phi; ring
  have e2 : 2 * (π * (t₂ : ℝ) / 32) = phi t₂ := by unfold phi; ring
  have e3 : π * ((2 * t₃ : ℤ) : ℝ) / 32 = phi t₃ := by unfold phi; push_cast; ring
  simp only [frame, Units.val_mul, walkTurn_val]
  rw [key, qrot_bcb, qrot_axa _ _ rfl]
  simp only [e1, e2, e3]

/-! ### The angle `phi` on the grid of 32 -/

theorem phi_add (a b : ℤ) : phi (a + b) = phi a + phi b := by unfold phi; push_cast; ring
theorem phi_sub (a b : ℤ) : phi (a - b) = phi a - phi b := by unfold phi; push_cast; ring
theorem phi_neg (a : ℤ) : phi (-a) = -phi a := by unfold phi; push_cast; ring
theorem phi_zero : phi 0 = 0 := by unfold phi; simp
theorem phi_16 : phi 16 = π := by unfold phi; push_cast; ring

theorem cast32_eq (a b : ℤ) : (a : ZMod 32) = (b : ZMod 32) ↔ a % 32 = b % 32 :=
  ZMod.intCast_eq_intCast_iff' a b 32

theorem z32_zero (t : ℤ) : (t : ZMod 32) = 0 ↔ t % 32 = 0 := by
  have h0 : ((0 : ℤ) : ZMod 32) = 0 := Int.cast_zero
  rw [← h0, cast32_eq]
  constructor <;> intro h <;> omega

theorem z32_16 (t : ℤ) : (t : ZMod 32) = 16 ↔ t % 32 = 16 := by
  have h16 : ((16 : ℤ) : ZMod 32) = 16 := by norm_num
  rw [← h16, cast32_eq]
  constructor <;> intro h <;> omega

theorem sin_phi_eq_zero_iff (t : ℤ) : sin (phi t) = 0 ↔ t % 32 = 0 ∨ t % 32 = 16 := by
  rw [Real.sin_eq_zero_iff]
  constructor
  · rintro ⟨n, hn⟩
    have h1 : π * ((t : ℝ) - 16 * n) = 0 := by unfold phi at hn; linear_combination (-16) * hn
    have h2 : (t : ℝ) - 16 * n = 0 := (mul_eq_zero.mp h1).resolve_left Real.pi_ne_zero
    have h3 : t = 16 * n := by exact_mod_cast (sub_eq_zero.mp h2)
    omega
  · intro h
    refine ⟨t / 16, ?_⟩
    have ht : t = 16 * (t / 16) := by omega
    unfold phi
    conv_rhs => rw [ht]
    push_cast; ring

theorem cos_phi_of_zero (t : ℤ) (h : t % 32 = 0) : cos (phi t) = 1 := by
  have e : phi t = ((t / 32 : ℤ) : ℝ) * (2 * π) := by
    have ht : t = 32 * (t / 32) := by omega
    unfold phi
    conv_lhs => rw [ht]
    push_cast; ring
  rw [e, Real.cos_int_mul_two_pi]

theorem cos_phi_of_16 (t : ℤ) (h : t % 32 = 16) : cos (phi t) = -1 := by
  have e : phi t = π + ((t / 32 : ℤ) : ℝ) * (2 * π) := by
    have ht : t = 32 * (t / 32) + 16 := by omega
    unfold phi
    conv_lhs => rw [ht]
    push_cast; ring
  rw [e, Real.cos_add_int_mul_two_pi, Real.cos_pi]

/-- `cos` and `sin` of `phi` fix the whole number modulo 32. -/
theorem phi_inj (a b : ℤ) (hc : cos (phi a) = cos (phi b)) (hs : sin (phi a) = sin (phi b)) :
    a % 32 = b % 32 := by
  have h1 : sin (phi (a - b)) = 0 := by rw [phi_sub, Real.sin_sub, hc, hs]; ring
  have h2 : cos (phi (a - b)) = 1 := by
    rw [phi_sub, Real.cos_sub, hc, hs]; linear_combination sin_sq_add_cos_sq (phi b)
  rcases (sin_phi_eq_zero_iff _).mp h1 with h | h
  · omega
  · rw [cos_phi_of_16 _ h] at h2; norm_num at h2

theorem phi_mod (a : ℤ) : cos (phi (a % 32)) = cos (phi a) ∧ sin (phi (a % 32)) = sin (phi a) := by
  have e : phi a = phi (a % 32) + ((a / 32 : ℤ) : ℝ) * (2 * π) := by
    unfold phi
    have h : (a : ℝ) = ((a % 32 : ℤ) : ℝ) + 32 * ((a / 32 : ℤ) : ℝ) := by
      have := Int.emod_add_ediv a 32
      exact_mod_cast this.symm
    rw [h]; ring
  rw [e, Real.cos_add_int_mul_two_pi, Real.sin_add_int_mul_two_pi]
  exact ⟨rfl, rfl⟩

theorem frame_mod (a b c : ℤ) : frame walkTurn (a % 32) (b % 32) (c % 32) = frame walkTurn a b c := by
  apply Units.ext
  rw [frame_walk_closed, frame_walk_closed, (phi_mod a).1, (phi_mod a).2, (phi_mod b).1, (phi_mod b).2,
    (phi_mod c).1, (phi_mod c).2]

/-- The four components of two equal frames are equal. -/
theorem frame_eq_comps {a₁ a₂ a₃ b₁ b₂ b₃ : ℤ}
    (h : frame walkTurn a₁ a₂ a₃ = frame walkTurn b₁ b₂ b₃) :
    cos (phi a₃) * cos (phi a₂) * cos (phi a₁) = cos (phi b₃) * cos (phi b₂) * cos (phi b₁) ∧
      cos (phi a₃) * cos (phi a₂) * sin (phi a₁) = cos (phi b₃) * cos (phi b₂) * sin (phi b₁) ∧
      cos (phi a₃) * sin (phi a₂) = cos (phi b₃) * sin (phi b₂) ∧ sin (phi a₃) = sin (phi b₃) := by
  have := congrArg (fun u : (ℍ[ℝ])ˣ => (u : ℍ[ℝ])) h
  simp only [frame_walk_closed] at this
  exact QuaternionAlgebra.mk.inj this

/-! ## Rule CONST: the constant kicks, both directions -/

/-- The three sign kicks: a kick the same at every mode that is the frame at a sign-reversed mode. -/
theorem kick_c1 (k₁ k₂ k₃ : ℤ) :
    frame walkTurn k₁ (k₂ + 16) (k₃ + 16) = frame walkTurn k₁ k₂ (-k₃) := by
  apply Units.ext
  rw [frame_walk_closed, frame_walk_closed, phi_add, phi_add, phi_neg, phi_16]
  simp only [Real.cos_add_pi, Real.sin_add_pi, Real.cos_neg, Real.sin_neg]
  congr 1 <;> ring
theorem kick_c2 (k₁ k₂ k₃ : ℤ) :
    frame walkTurn (k₁ + 16) (k₂ + 16) k₃ = frame walkTurn k₁ (-k₂) k₃ := by
  apply Units.ext
  rw [frame_walk_closed, frame_walk_closed, phi_add, phi_add, phi_neg, phi_16]
  simp only [Real.cos_add_pi, Real.sin_add_pi, Real.cos_neg, Real.sin_neg]
  congr 1 <;> ring
theorem kick_c3 (k₁ k₂ k₃ : ℤ) :
    frame walkTurn (k₁ + 16) k₂ (k₃ + 16) = frame walkTurn k₁ (-k₂) (-k₃) := by
  apply Units.ext
  rw [frame_walk_closed, frame_walk_closed, phi_add, phi_add, phi_neg, phi_neg, phi_16]
  simp only [Real.cos_add_pi, Real.sin_add_pi, Real.cos_neg, Real.sin_neg]
  congr 1 <;> ring

/-- The identity's fibre on the 32-grid, as the scan saw it (floating point) and the closed form gives it. -/
def idFibre : Finset (ZMod 32 × ZMod 32 × ZMod 32) := {(0, 0, 0), (0, 16, 16), (16, 0, 16), (16, 16, 0)}

theorem mk_eq_one (a b c d : ℝ) :
    (QuaternionAlgebra.mk a b c d : ℍ[ℝ]) = 1 ↔ a = 1 ∧ b = 0 ∧ c = 0 ∧ d = 0 := by
  rw [QuaternionAlgebra.ext_iff]
  simp only [Quaternion.one_re, Quaternion.one_imI, Quaternion.one_imJ, Quaternion.one_imK]

/-- **IDFIBRE** (a companion of CONST). -/
theorem frame_eq_one_iff (t₁ t₂ t₃ : ℤ) :
    frame walkTurn t₁ t₂ t₃ = 1 ↔ ((t₁ : ZMod 32), (t₂ : ZMod 32), (t₃ : ZMod 32)) ∈ idFibre := by
  have hmem : ((t₁ : ZMod 32), (t₂ : ZMod 32), (t₃ : ZMod 32)) ∈ idFibre ↔
      (t₁ % 32 = 0 ∧ t₂ % 32 = 0 ∧ t₃ % 32 = 0) ∨ (t₁ % 32 = 0 ∧ t₂ % 32 = 16 ∧ t₃ % 32 = 16) ∨
        (t₁ % 32 = 16 ∧ t₂ % 32 = 0 ∧ t₃ % 32 = 16) ∨ (t₁ % 32 = 16 ∧ t₂ % 32 = 16 ∧ t₃ % 32 = 0) := by
    simp only [idFibre, Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq, z32_zero, z32_16]
  have hs : ∀ t : ℤ, t % 32 = 0 ∨ t % 32 = 16 → sin (phi t) = 0 :=
    fun t ht => (sin_phi_eq_zero_iff t).mpr ht
  rw [hmem, Units.ext_iff, frame_walk_closed, Units.val_one, mk_eq_one]
  constructor
  · rintro ⟨h1, h2, h3, h4⟩
    have hc : ∀ t : ℤ, sin (phi t) = 0 →
        (t % 32 = 0 ∧ cos (phi t) = 1) ∨ (t % 32 = 16 ∧ cos (phi t) = -1) := by
      intro t ht
      rcases (sin_phi_eq_zero_iff t).mp ht with h | h
      · exact Or.inl ⟨h, cos_phi_of_zero t h⟩
      · exact Or.inr ⟨h, cos_phi_of_16 t h⟩
    have hc3 := hc _ h4
    have hne3 : cos (phi t₃) ≠ 0 := by
      rcases hc3 with ⟨_, h⟩ | ⟨_, h⟩ <;> rw [h] <;> norm_num
    have hc2 := hc _ ((mul_eq_zero.mp h3).resolve_left hne3)
    have hne2 : cos (phi t₂) ≠ 0 := by
      rcases hc2 with ⟨_, h⟩ | ⟨_, h⟩ <;> rw [h] <;> norm_num
    have hc1 := hc _ ((mul_eq_zero.mp h2).resolve_left (mul_ne_zero hne3 hne2))
    rcases hc1 with ⟨a1, b1⟩ | ⟨a1, b1⟩ <;> rcases hc2 with ⟨a2, b2⟩ | ⟨a2, b2⟩ <;>
      rcases hc3 with ⟨a3, b3⟩ | ⟨a3, b3⟩ <;> rw [b1, b2, b3] at h1 <;> norm_num at h1 <;> omega
  · rintro (⟨a1, a2, a3⟩ | ⟨a1, a2, a3⟩ | ⟨a1, a2, a3⟩ | ⟨a1, a2, a3⟩)
    · rw [cos_phi_of_zero _ a1, cos_phi_of_zero _ a2, cos_phi_of_zero _ a3, hs t₁ (Or.inl a1),
        hs t₂ (Or.inl a2), hs t₃ (Or.inl a3)]
      norm_num
    · rw [cos_phi_of_zero _ a1, cos_phi_of_16 _ a2, cos_phi_of_16 _ a3, hs t₁ (Or.inl a1),
        hs t₂ (Or.inr a2), hs t₃ (Or.inr a3)]
      norm_num
    · rw [cos_phi_of_16 _ a1, cos_phi_of_zero _ a2, cos_phi_of_16 _ a3, hs t₁ (Or.inr a1),
        hs t₂ (Or.inl a2), hs t₃ (Or.inr a3)]
      norm_num
    · rw [cos_phi_of_16 _ a1, cos_phi_of_16 _ a2, cos_phi_of_zero _ a3, hs t₁ (Or.inr a1),
        hs t₂ (Or.inr a2), hs t₃ (Or.inl a3)]
      norm_num

/-- The four (constant kick, setting) pairs. -/
def signKicks : Finset ((ZMod 32 × ZMod 32 × ZMod 32) × (ZMod 32 × ZMod 32 × ZMod 32)) :=
  {((0, 0, 0), (1, 1, 1)), ((0, 16, 16), (1, 1, -1)), ((16, 0, 16), (1, -1, -1)),
    ((16, 16, 0), (1, -1, 1))}

/-! ## The grid `(ZMod 32)³` -/

/-- Modes of one walker on the 32-grid. -/
abbrev Z3 := ZMod 32 × ZMod 32 × ZMod 32

/-- The frame felt at a mode of the grid. -/
noncomputable def frameZ (t : Z3) : (ℍ[ℝ])ˣ :=
  frame walkTurn (t.1.val : ℤ) (t.2.1.val : ℤ) (t.2.2.val : ℤ)

/-- The driven frame at setting `m` and a mode of the grid. -/
noncomputable def drivenZ (m : ℤ × ℤ × ℤ) (k : Z3) : (ℍ[ℝ])ˣ :=
  driven walkTurn m.1 m.2.1 m.2.2 (k.1.val : ℤ) (k.2.1.val : ℤ) (k.2.2.val : ℤ)

theorem castv (x : ZMod 32) : ((x.val : ℤ) : ZMod 32) = x := by
  have := ZMod.natCast_zmod_val x
  exact_mod_cast this

theorem frameZ_cast (a b c : ℤ) :
    frameZ ((a : ZMod 32), (b : ZMod 32), (c : ZMod 32)) = frame walkTurn a b c := by
  unfold frameZ
  simp only [ZMod.val_intCast]
  exact frame_mod a b c

theorem frameZ_of_eq {t : Z3} {a b c : ℤ} (h : t = ((a : ZMod 32), (b : ZMod 32), (c : ZMod 32))) :
    frameZ t = frame walkTurn a b c := by
  rw [h, frameZ_cast]

theorem frameZ_zero : frameZ 0 = 1 := by
  have h : frameZ 0 = frame walkTurn 0 0 0 := frameZ_of_eq (by simp)
  rw [h]
  simp [frame, turn_zero walk_adds]

theorem drivenZ_eq (m : ℤ × ℤ × ℤ) (k : Z3) :
    drivenZ m k = frameZ (((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) * k) := by
  obtain ⟨k1, k2, k3⟩ := k
  unfold drivenZ
  rw [driven_frame_scaled_mode walk_adds]
  symm
  apply frameZ_of_eq
  simp only [Prod.mk_mul_mk, Int.cast_mul, castv]

theorem frameZ_eq_one_mem (c : Z3) (h : frameZ c = 1) : c ∈ idFibre := by
  obtain ⟨c1, c2, c3⟩ := c
  have h' : frame walkTurn (c1.val : ℤ) (c2.val : ℤ) (c3.val : ℤ) = 1 := h
  have := (frame_eq_one_iff _ _ _).mp h'
  simpa only [castv] using this

theorem idFibre_signKick (c : Z3) (h : c ∈ idFibre) : ∃ e : Z3, (c, e) ∈ signKicks := by
  simp only [idFibre, Finset.mem_insert, Finset.mem_singleton] at h
  rcases h with rfl | rfl | rfl | rfl
  · exact ⟨(1, 1, 1), by decide⟩
  · exact ⟨(1, 1, -1), by decide⟩
  · exact ⟨(1, -1, -1), by decide⟩
  · exact ⟨(1, -1, 1), by decide⟩

theorem signKicks_sq {c e : Z3} (h : (c, e) ∈ signKicks) : e * e = 1 := by
  simp only [signKicks, Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq] at h
  rcases h with ⟨-, rfl⟩ | ⟨-, rfl⟩ | ⟨-, rfl⟩ | ⟨-, rfl⟩ <;> decide

/-- The three `kick_c` on the grid: a sign kick `c` turns the frame at `u + c` into the frame at `e u`. -/
theorem frameZ_kick (u c e : Z3) (he : (c, e) ∈ signKicks) : frameZ (u + c) = frameZ (e * u) := by
  obtain ⟨u1, u2, u3⟩ := u
  simp only [signKicks, Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq] at he
  rcases he with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
  · have e : ((u1, u2, u3) + (0, 0, 0) : Z3) = (1, 1, 1) * (u1, u2, u3) := by
      simp only [Prod.mk_add_mk, Prod.mk_mul_mk, add_zero, one_mul]
    rw [e]
  · have e1 : ((u1, u2, u3) + (0, 16, 16) : Z3) =
        (((u1.val : ℤ) : ZMod 32), (((u2.val : ℤ) + 16 : ℤ) : ZMod 32), (((u3.val : ℤ) + 16 : ℤ) : ZMod 32)) := by
      simp [castv]
    have e2 : ((1, 1, -1) * (u1, u2, u3) : Z3) =
        (((u1.val : ℤ) : ZMod 32), ((u2.val : ℤ) : ZMod 32), ((-(u3.val : ℤ) : ℤ) : ZMod 32)) := by
      simp [castv]
    rw [e1, e2, frameZ_cast, frameZ_cast, kick_c1]
  · have e1 : ((u1, u2, u3) + (16, 0, 16) : Z3) =
        ((((u1.val : ℤ) + 16 : ℤ) : ZMod 32), ((u2.val : ℤ) : ZMod 32), (((u3.val : ℤ) + 16 : ℤ) : ZMod 32)) := by
      simp [castv]
    have e2 : ((1, -1, -1) * (u1, u2, u3) : Z3) =
        (((u1.val : ℤ) : ZMod 32), ((-(u2.val : ℤ) : ℤ) : ZMod 32), ((-(u3.val : ℤ) : ℤ) : ZMod 32)) := by
      simp [castv]
    rw [e1, e2, frameZ_cast, frameZ_cast, kick_c3]
  · have e1 : ((u1, u2, u3) + (16, 16, 0) : Z3) =
        ((((u1.val : ℤ) + 16 : ℤ) : ZMod 32), (((u2.val : ℤ) + 16 : ℤ) : ZMod 32), ((u3.val : ℤ) : ZMod 32)) := by
      simp [castv]
    have e2 : ((1, -1, 1) * (u1, u2, u3) : Z3) =
        (((u1.val : ℤ) : ZMod 32), ((-(u2.val : ℤ) : ℤ) : ZMod 32), ((u3.val : ℤ) : ZMod 32)) := by
      simp [castv]
    rw [e1, e2, frameZ_cast, frameZ_cast, kick_c2]

theorem phi_val_inj (a b : ZMod 32) (hc : cos (phi (a.val : ℤ)) = cos (phi (b.val : ℤ)))
    (hs : sin (phi (a.val : ℤ)) = sin (phi (b.val : ℤ))) : a = b := by
  have h := phi_inj _ _ hc hs
  have ha := ZMod.val_lt a
  have hb := ZMod.val_lt b
  apply ZMod.val_injective
  omega

/-- On the unit modes the frame is one to one modulo 32 (one axis at a time). -/
theorem frameZ_axis_inj1 (a b : ZMod 32) (h : frameZ (a, 0, 0) = frameZ (b, 0, 0)) : a = b := by
  have h' : frame walkTurn (a.val : ℤ) ((0 : ℕ) : ℤ) ((0 : ℕ) : ℤ) =
      frame walkTurn (b.val : ℤ) ((0 : ℕ) : ℤ) ((0 : ℕ) : ℤ) := h
  obtain ⟨h1, h2, -, -⟩ := frame_eq_comps h'
  simp only [Nat.cast_zero, phi_zero, Real.cos_zero, Real.sin_zero, one_mul, mul_one] at h1 h2
  exact phi_val_inj a b h1 h2

theorem frameZ_axis_inj2 (a b : ZMod 32) (h : frameZ (0, a, 0) = frameZ (0, b, 0)) : a = b := by
  have h' : frame walkTurn ((0 : ℕ) : ℤ) (a.val : ℤ) ((0 : ℕ) : ℤ) =
      frame walkTurn ((0 : ℕ) : ℤ) (b.val : ℤ) ((0 : ℕ) : ℤ) := h
  obtain ⟨h1, -, h3, -⟩ := frame_eq_comps h'
  simp only [Nat.cast_zero, phi_zero, Real.cos_zero, Real.sin_zero, one_mul, mul_one] at h1 h3
  exact phi_val_inj a b h1 h3

theorem frameZ_axis_inj3 (a b : ZMod 32) (h : frameZ (0, 0, a) = frameZ (0, 0, b)) : a = b := by
  have h' : frame walkTurn ((0 : ℕ) : ℤ) ((0 : ℕ) : ℤ) (a.val : ℤ) =
      frame walkTurn ((0 : ℕ) : ℤ) ((0 : ℕ) : ℤ) (b.val : ℤ) := h
  obtain ⟨h1, -, -, h4⟩ := frame_eq_comps h'
  simp only [Nat.cast_zero, phi_zero, Real.cos_zero, Real.sin_zero, one_mul, mul_one] at h1 h4
  exact phi_val_inj a b h1 h4

/-! ## Rule AFFL -/

/-- **AFFL.** A kick affine on each axis, `k ↦ D * k + c` (componentwise in `ZMod 32`), is the turn at setting
`m` at every mode exactly when `c` is a sign kick and `D` is its sign pattern times `m`. The corrected converse of
`kick_proportional_is_turn` (`D = m`, `c = 0`) over the affine class with diagonal `D`. -/
theorem affine_kick_iff (D c : Z3) (m : ℤ × ℤ × ℤ) :
    (∀ k : Z3, frameZ (D * k + c) = drivenZ m k) ↔
      ∃ e : Z3, (c, e) ∈ signKicks ∧
        D = e * ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) := by
  simp only [drivenZ_eq]
  generalize ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = mb
  constructor
  · intro H
    have h0 := H 0
    rw [mul_zero, zero_add, mul_zero] at h0
    obtain ⟨e, he⟩ := idFibre_signKick c (frameZ_eq_one_mem c (h0.trans frameZ_zero))
    have ee := signKicks_sq he
    refine ⟨e, he, ?_⟩
    have H' : ∀ k : Z3, frameZ (e * D * k) = frameZ (mb * k) := fun k => by
      rw [mul_assoc, ← frameZ_kick _ _ _ he]; exact H k
    have key : e * D = mb := by
      generalize e * D = F at H'
      obtain ⟨f1, f2, f3⟩ := F
      obtain ⟨n1, n2, n3⟩ := mb
      have a1 := H' (1, 0, 0)
      have a2 := H' (0, 1, 0)
      have a3 := H' (0, 0, 1)
      simp only [Prod.mk_mul_mk, mul_one, mul_zero] at a1 a2 a3
      rw [frameZ_axis_inj1 _ _ a1, frameZ_axis_inj2 _ _ a2, frameZ_axis_inj3 _ _ a3]
    calc D = e * e * D := by rw [ee, one_mul]
      _ = e * mb := by rw [mul_assoc, key]
  · rintro ⟨e, he, rfl⟩ k
    rw [frameZ_kick _ _ _ he, ← mul_assoc, ← mul_assoc, signKicks_sq he, one_mul]

/-- A kick the same at every mode of the grid: the grid form of CONST, from AFFL at `D = 1`. -/
theorem const_kick_Z3_iff (s : Z3) (m : ℤ × ℤ × ℤ) :
    (∀ k : Z3, frameZ (k + s) = drivenZ m k) ↔
      (s, ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))) ∈ signKicks := by
  have h := affine_kick_iff 1 s m
  simp only [one_mul] at h
  rw [h]
  constructor
  · rintro ⟨e, he, h1⟩
    have hm : ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) = e := by
      calc ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))
          = e * e * ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32)) := by
            rw [signKicks_sq he, one_mul]
        _ = e := by rw [mul_assoc, ← h1, mul_one]
    rw [hm]; exact he
  · intro hm
    exact ⟨_, hm, (signKicks_sq hm).symm⟩

/-- **CONST.** A kick the same at every mode is the turn at setting `m` at every mode exactly when
`(s, m)` is one of the four sign kicks, modulo 32. -/
theorem constant_kick_iff (s₁ s₂ s₃ m₁ m₂ m₃ : ℤ) :
    (∀ k₁ k₂ k₃ : ℤ,
        frame walkTurn (k₁ + s₁) (k₂ + s₂) (k₃ + s₃) = driven walkTurn m₁ m₂ m₃ k₁ k₂ k₃) ↔
      (((s₁ : ZMod 32), (s₂ : ZMod 32), (s₃ : ZMod 32)),
        ((m₁ : ZMod 32), (m₂ : ZMod 32), (m₃ : ZMod 32))) ∈ signKicks := by
  have key := const_kick_Z3_iff ((s₁ : ZMod 32), (s₂ : ZMod 32), (s₃ : ZMod 32)) (m₁, m₂, m₃)
  dsimp only at key
  rw [← key]
  constructor
  · intro H k
    obtain ⟨k1, k2, k3⟩ := k
    have e1 : ((k1, k2, k3) + ((s₁ : ZMod 32), (s₂ : ZMod 32), (s₃ : ZMod 32)) : Z3) =
        ((((k1.val : ℤ) + s₁ : ℤ) : ZMod 32), (((k2.val : ℤ) + s₂ : ℤ) : ZMod 32),
          (((k3.val : ℤ) + s₃ : ℤ) : ZMod 32)) := by
      simp [castv]
    rw [e1, frameZ_cast]
    exact H _ _ _
  · intro H k₁ k₂ k₃
    have h := H ((k₁ : ZMod 32), (k₂ : ZMod 32), (k₃ : ZMod 32))
    have e1 : (((k₁ : ZMod 32), (k₂ : ZMod 32), (k₃ : ZMod 32)) +
        ((s₁ : ZMod 32), (s₂ : ZMod 32), (s₃ : ZMod 32)) : Z3) =
        (((k₁ + s₁ : ℤ) : ZMod 32), ((k₂ + s₂ : ℤ) : ZMod 32), ((k₃ + s₃ : ℤ) : ZMod 32)) := by
      simp
    have e2 : (((m₁ : ZMod 32), (m₂ : ZMod 32), (m₃ : ZMod 32)) *
        ((k₁ : ZMod 32), (k₂ : ZMod 32), (k₃ : ZMod 32)) : Z3) =
        (((m₁ * k₁ : ℤ) : ZMod 32), ((m₂ * k₂ : ℤ) : ZMod 32), ((m₃ * k₃ : ℤ) : ZMod 32)) := by
      simp
    rw [e1, frameZ_cast, drivenZ_eq] at h
    dsimp only at h
    rw [e2, frameZ_cast] at h
    rw [h, driven_frame_scaled_mode walk_adds]

/-! ## Rule MEMBER: one walker, a contact diagonal in position, at the frame level -/

/-- **MEMBER.** A one-walker contact whose entry from mode `k` to `k'` depends only on `k' - k` (any
operator diagonal in position) and that sends every mode to exactly one mode is the turn at setting `m`
at every mode exactly when its one kick `s` and `m` are a sign kick. -/
theorem local_contact_frame_turn_iff {α : Type*} [Zero α] (g : Z3 → α)
    (hone : ∀ k : Z3, ∃! k' : Z3, g (k' - k) ≠ 0) (m : ℤ × ℤ × ℤ) :
    (∀ k k' : Z3, g (k' - k) ≠ 0 → frameZ k' = drivenZ m k) ↔
      ∃ s : Z3, (s, ((m.1 : ZMod 32), (m.2.1 : ZMod 32), (m.2.2 : ZMod 32))) ∈ signKicks ∧
        ∀ k k' : Z3, g (k' - k) ≠ 0 ↔ k' = k + s := by
  obtain ⟨s, hs⟩ := circulant_kick_constant g hone
  have hL : (∀ k k' : Z3, g (k' - k) ≠ 0 → frameZ k' = drivenZ m k) ↔
      ∀ k : Z3, frameZ (k + s) = drivenZ m k :=
    ⟨fun H k => H k (k + s) ((hs k _).mpr rfl), fun H k k' hk => by rw [(hs k k').mp hk]; exact H k⟩
  rw [hL, const_kick_Z3_iff]
  constructor
  · intro h; exact ⟨s, h, hs⟩
  · rintro ⟨s', hs', hiff⟩
    have h1 := (hiff 0 s).mp ((hs 0 s).mpr (zero_add s).symm)
    rw [zero_add] at h1
    rw [h1]; exact hs'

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
several modes is allowed on the left, and the right side then says it does not spread. Closed FROM
`local_contact_frame_turn_iff`: every kick `t` in the support is a constant kick, so `(t, m)` is a sign kick, and a
setting has one sign kick. -/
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

/-- The frame at a mode on the first axis: its real part is `cos (π j / 16)`. -/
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

/-- The frame values at `(0,0,0)`, `(1,0,0)`, `(2,0,0)` are three different units. -/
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
32. Closed FROM `affine_kick_iff` at `D = 1`, `c = 0`. -/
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
instances. -/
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

theorem card_X_ne_zero (X : Type*) [AddCommGroup X] [Fintype X] : (Fintype.card X : ℂ) ≠ 0 := by
  haveI : Nonempty X := ⟨0⟩
  exact Nat.cast_ne_zero.mpr Fintype.card_ne_zero

namespace Pairing

variable {X : Type*} [AddCommGroup X] [Fintype X] [DecidableEq X] (P : Pairing X)

theorem chi_zero_zero : P.χ 0 0 = 1 := by
  have h := P.add_right 0 0 0
  rw [add_zero] at h
  have hz : P.χ 0 0 ≠ 0 := by
    intro h0
    have hall : ∀ x, P.χ 0 x = 0 := fun x => by rw [← add_zero x, P.add_right, h0, mul_zero]
    have h1 := P.orth 0
    rw [if_pos rfl] at h1
    simp only [hall, Finset.sum_const_zero] at h1
    exact card_X_ne_zero X h1.symm
  have h2 : P.χ 0 0 * (P.χ 0 0 - 1) = 0 := by linear_combination -h
  rcases mul_eq_zero.mp h2 with h3 | h3
  · exact absurd h3 hz
  · exact sub_eq_zero.mp h3

theorem chi_zero_left (x : X) : P.χ 0 x = 1 := by
  have h := P.add_left 0 0 x
  rw [add_zero] at h
  have hz : P.χ 0 x ≠ 0 := by
    intro h0
    have h1 := P.add_right 0 x (-x)
    rw [add_neg_cancel, P.chi_zero_zero, h0, zero_mul] at h1
    exact one_ne_zero h1
  have h2 : P.χ 0 x * (P.χ 0 x - 1) = 0 := by linear_combination -h
  rcases mul_eq_zero.mp h2 with h3 | h3
  · exact absurd h3 hz
  · exact sub_eq_zero.mp h3

theorem chi_neg_mul (p x : X) : P.χ (-p) x * P.χ p x = 1 := by
  rw [← P.add_left, neg_add_cancel, P.chi_zero_left]

theorem chi_ne_zero (p x : X) : P.χ p x ≠ 0 := fun h => by
  have h1 := P.chi_neg_mul p x
  rw [h, mul_zero] at h1
  exact zero_ne_one h1

theorem sum_neg_mul (p' p : X) :
    ∑ x, P.χ (-p') x * P.χ p x = if p' = p then (Fintype.card X : ℂ) else 0 := by
  simp_rw [← P.add_left]
  rw [P.orth]
  by_cases h : p' = p
  · subst h; rw [neg_add_cancel, if_pos rfl, if_pos rfl]
  · rw [if_neg, if_neg h]; intro h'; exact h (neg_add_eq_zero.mp h')

/-- The plane-wave transform is invertible: a block kernel whose transform vanishes is zero. -/
theorem transform_eq_zero {ι : Type*} [Fintype ι] [DecidableEq ι] (A : X → X → Matrix ι ι ℂ)
    (h : ∀ P' Q : X, ∑ x : X, ∑ y : X, (P.χ (-P') x * P.χ Q y) • A x y = 0) : A = 0 := by
  let Mn : Matrix X X ℂ := Matrix.of fun P' x => P.χ (-P') x
  let M : Matrix X X ℂ := Matrix.of fun Q y => P.χ Q y
  have hN := card_X_ne_zero X
  have hMM : Mn * M.transpose = (Fintype.card X : ℂ) • (1 : Matrix X X ℂ) := by
    ext P' Q
    simp only [Mn, M, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Matrix.smul_apply,
      Matrix.one_apply, smul_eq_mul, mul_ite, mul_one, mul_zero]
    exact P.sum_neg_mul P' Q
  have hL : ((Fintype.card X : ℂ)⁻¹ • M.transpose) * Mn = 1 := by
    rw [Matrix.mul_eq_one_comm, Matrix.mul_smul, hMM, smul_smul, inv_mul_cancel₀ hN, one_smul]
  have hR : M.transpose * ((Fintype.card X : ℂ)⁻¹ • Mn) = 1 := by
    rw [Matrix.mul_eq_one_comm, Matrix.smul_mul, hMM, smul_smul, inv_mul_cancel₀ hN, one_smul]
  funext x y
  ext i j
  let a : Matrix X X ℂ := Matrix.of fun x y => A x y i j
  have ha : Mn * a * M.transpose = 0 := by
    ext P' Q
    have h1 := congrFun (congrFun (h P' Q) i) j
    simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul, Matrix.zero_apply] at h1
    simp only [Mn, a, M, Matrix.mul_apply, Matrix.transpose_apply, Matrix.of_apply, Matrix.zero_apply,
      Finset.sum_mul]
    rw [Finset.sum_comm]
    refine (Finset.sum_congr rfl fun x _ => Finset.sum_congr rfl fun y _ => ?_).trans h1
    ring
  have ha0 : a = 0 := by
    calc a = (((Fintype.card X : ℂ)⁻¹ • M.transpose) * Mn) * a *
          (M.transpose * ((Fintype.card X : ℂ)⁻¹ • Mn)) := by
            rw [hL, hR, Matrix.one_mul, Matrix.mul_one]
      _ = ((Fintype.card X : ℂ)⁻¹ • M.transpose) * (Mn * a * M.transpose) *
          ((Fintype.card X : ℂ)⁻¹ • Mn) := by simp only [Matrix.mul_assoc]
      _ = 0 := by rw [ha, Matrix.mul_zero, Matrix.zero_mul]
  have h2 := congrFun (congrFun ha0 x) y
  simpa [a] using h2

end Pairing

theorem smul_matrix_ne_zero {ι : Type*} [Fintype ι] [DecidableEq ι] (c : ℂ) (hc : c ≠ 0)
    (M : Matrix ι ι ℂ) (hM : M ≠ 0) : c • M ≠ 0 := by
  intro h
  apply hM
  have h1 := congrArg (fun N : Matrix ι ι ℂ => c⁻¹ • N) h
  simpa [smul_smul, inv_mul_cancel₀ hc] using h1

theorem smul_one_ne_zero' {ι : Type*} [Fintype ι] [DecidableEq ι] [Nonempty ι] (c : ℂ) (hc : c ≠ 0) :
    c • (1 : Matrix ι ι ℂ) ≠ 0 :=
  smul_matrix_ne_zero c hc 1 one_ne_zero

/-- Plane waves on one cyclic group (owed); G5's swap at `card X = 2` stands on it. -/
theorem pairing_zmod (N : ℕ) [NeZero N] [DecidableEq (ZMod N)] : Nonempty (Pairing (ZMod N)) :=
  ⟨{ χ := fun p x => ZMod.stdAddChar (x * p)
     add_right := fun p x y => by
       show ZMod.stdAddChar ((x + y) * p) = ZMod.stdAddChar (x * p) * ZMod.stdAddChar (y * p)
       rw [add_mul, AddChar.map_add_eq_mul]
     add_left := fun p q x => by
       show ZMod.stdAddChar (x * (p + q)) = ZMod.stdAddChar (x * p) * ZMod.stdAddChar (x * q)
       rw [mul_add, AddChar.map_add_eq_mul]
     orth := fun p => by
       show (∑ x : ZMod N, ZMod.stdAddChar (x * p)) = _
       rw [AddChar.sum_mulShift p (ZMod.isPrimitive_stdAddChar N), Nat.cast_ite, Nat.cast_zero] }⟩

/-- Plane waves on a product: the product of the two pairings. -/
def Pairing.prod {X Y : Type*} [AddCommGroup X] [Fintype X] [DecidableEq X] [AddCommGroup Y] [Fintype Y]
    [DecidableEq Y] (P : Pairing X) (Q : Pairing Y) : Pairing (X × Y) where
  χ p x := P.χ p.1 x.1 * Q.χ p.2 x.2
  add_right p x y := by simp only [Prod.fst_add, Prod.snd_add, P.add_right, Q.add_right]; ring
  add_left p q x := by simp only [Prod.fst_add, Prod.snd_add, P.add_left, Q.add_left]; ring
  orth p := by
    rw [Fintype.sum_prod_type]
    simp only [← Finset.mul_sum, ← Finset.sum_mul]
    rw [P.orth, Q.orth, Fintype.card_prod]
    by_cases h1 : p.1 = 0 <;> by_cases h2 : p.2 = 0 <;> simp [h1, h2, Prod.ext_iff]

/-- The grid's plane waves exist (owed; `ZMod N` cubed). -/
theorem pairing_exists (N : ℕ) [NeZero N] [DecidableEq (ZMod N)] : Nonempty (Pairing (ZMod N × ZMod N × ZMod N)) := by
  obtain ⟨P⟩ := pairing_zmod N
  exact ⟨P.prod (P.prod P)⟩

variable {X : Type*} [AddCommGroup X] [Fintype X] [DecidableEq X]
variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-! ### Sums over the diagonal -/

theorem sum_sum_ite_eq' {T M : Type*} [Fintype T] [DecidableEq T] [AddCommMonoid M] (F : T → T → M) :
    ∑ x : T, ∑ y : T, (if x = y then F x y else 0) = ∑ x : T, F x x :=
  Finset.sum_congr rfl fun x _ => by
    rw [Fintype.sum_eq_single x (fun y hy => if_neg (Ne.symm hy))]
    exact if_pos rfl

theorem sum_sum_ite_and {T M : Type*} [Fintype T] [DecidableEq T] [AddCommMonoid M] (a b : T)
    (F : T → T → M) : ∑ x : T, ∑ y : T, (if x = a ∧ y = b then F x y else 0) = F a b := by
  rw [Fintype.sum_eq_single a (fun x hx => Finset.sum_eq_zero (fun y _ => if_neg (fun h => hx h.1))),
    Fintype.sum_eq_single b (fun y hy => if_neg (fun h => hy h.2))]
  exact if_pos ⟨rfl, rfl⟩

theorem sum_diag {T M : Type*} [Fintype T] [DecidableEq T] [AddCommMonoid M] (f : T × T → M) :
    ∑ x : T × T, (if x.1 = x.2 then f x else 0) = ∑ a : T, f (a, a) := by
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Fintype.sum_eq_single a (fun b hb => if_neg (Ne.symm hb))]
  exact if_pos rfl

theorem sum_sum_diag_and {T M : Type*} [Fintype T] [DecidableEq T] [AddCommMonoid M]
    (F : T × T → T × T → M) :
    ∑ x : T × T, ∑ y : T × T, (if x.1 = x.2 ∧ y.1 = y.2 then F x y else 0) =
      ∑ a : T, ∑ b : T, F (a, a) (b, b) := by
  calc ∑ x : T × T, ∑ y : T × T, (if x.1 = x.2 ∧ y.1 = y.2 then F x y else 0)
      = ∑ x : T × T, (if x.1 = x.2 then ∑ y : T × T, (if y.1 = y.2 then F x y else 0) else 0) :=
        Finset.sum_congr rfl fun x _ => by by_cases h : x.1 = x.2 <;> simp [h]
    _ = ∑ a : T, ∑ y : T × T, (if y.1 = y.2 then F (a, a) y else 0) := sum_diag _
    _ = ∑ a : T, ∑ b : T, F (a, a) (b, b) := Finset.sum_congr rfl fun a _ => sum_diag _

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
  unfold meetKernel
  have e : ∀ x₁ x₂ : X, (if x₁ = x₂ then W else (1 : Matrix ι ι ℂ)) = 1 + (if x₁ = x₂ then W - 1 else 0) := by
    intro x₁ x₂; split_ifs <;> abel
  simp only [e, smul_add, smul_ite, smul_zero, Finset.sum_add_distrib, sum_sum_ite_eq']
  congr 1
  · simp only [← Finset.sum_smul]
    have e2 : ∀ a b : X, P.χ (-p'.1) a * P.χ (-p'.2) b * P.χ p.1 a * P.χ p.2 b =
        (P.χ (-p'.1) a * P.χ p.1 a) * (P.χ (-p'.2) b * P.χ p.2 b) := fun a b => by ring
    simp only [e2, ← Finset.mul_sum, ← Finset.sum_mul, P.sum_neg_mul]
    by_cases h1 : p'.1 = p.1 <;> by_cases h2 : p'.2 = p.2 <;> simp [h1, h2, Prod.ext_iff, sq]
  · rw [← Finset.sum_smul]
    have e3 : ∀ a : X, P.χ (-p'.1) a * P.χ (-p'.2) a * P.χ p.1 a * P.χ p.2 a =
        P.χ (-(p'.1 + p'.2)) a * P.χ (p.1 + p.2) a := fun a => by
      rw [neg_add, P.add_left, P.add_left]; ring
    simp only [e3, P.sum_neg_mul, ite_smul, zero_smul]

/-- **MEET, part 2.** With three or more positions, the meeting contact sends every pair mode to
exactly one pair mode exactly when it does nothing. -/
theorem meet_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (W : Matrix ι ι ℂ) :
    (∀ p : X × X, ∃! p' : X × X, meetKernel P W p' p ≠ 0) ↔ W = 1 := by
  constructor
  · intro h
    by_contra hW
    have hW' : (Fintype.card X : ℂ) • (W - 1) ≠ 0 :=
      smul_matrix_ne_zero _ (card_X_ne_zero X) _ (sub_ne_zero.mpr hW)
    obtain ⟨r, -, hr⟩ := h (0, 0)
    have hcard : 1 < (Finset.univ.erase (0 : X)).card := by
      rw [Finset.card_erase_of_mem (Finset.mem_univ _), Finset.card_univ]; omega
    obtain ⟨q₁, hq₁, q₂, hq₂, hq⟩ := Finset.one_lt_card.mp hcard
    have reach : ∀ q : X, q ≠ 0 → meetKernel P W (q, -q) (0, 0) ≠ 0 := by
      intro q hq
      rw [meet_kernel_eq, if_neg (fun h => hq (congrArg Prod.fst h)), zero_add, if_pos]
      · exact hW'
      · simp
    exact hq (congrArg Prod.fst ((hr _ (reach q₁ (Finset.ne_of_mem_erase hq₁))).trans
      (hr _ (reach q₂ (Finset.ne_of_mem_erase hq₂))).symm))
  · rintro rfl p
    refine ⟨p, ?_, fun q hq => ?_⟩
    · show meetKernel P 1 p p ≠ 0
      rw [meet_kernel_eq, if_pos rfl, sub_self, smul_zero, ite_self, add_zero]
      exact smul_one_ne_zero' _ (pow_ne_zero 2 (card_X_ne_zero X))
    · by_contra hne
      apply hq
      rw [meet_kernel_eq, if_neg hne, sub_self, smul_zero, ite_self, add_zero]

/-- **MEET, part 3 (an operator property of the meeting contact; NOT a turn statement).** A constant-`W` meeting
contact whose pair-mode kernel sends every pair mode `(k, b)` to the one pair mode `(μ k, b + k - μ k)` and to no other
(a one-to-one transfer that keeps the total mode) is the identity: `W = 1` and `μ = id`. A corollary of
`meet_one_to_one_iff`; named draft 1 to draft 4 `meet_turns_only_undriven`, renamed in draft 5 for what it states. -/
theorem meet_transfer_only_identity [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (W : Matrix ι ι ℂ) (μ : X →+ X)
    (h : ∀ k b : X, ∀ p' : X × X, meetKernel P W p' (k, b) ≠ 0 ↔ p' = (μ k, b + k - μ k)) :
    W = 1 ∧ μ = AddMonoidHom.id X := by
  have h1 : ∀ p : X × X, ∃! p' : X × X, meetKernel P W p' p ≠ 0 := by
    rintro ⟨k, b⟩
    exact ⟨(μ k, b + k - μ k), (h k b _).mpr rfl, fun q hq => (h k b q).mp hq⟩
  have hW := (meet_one_to_one_iff h3 P W).mp h1
  refine ⟨hW, ?_⟩
  subst hW
  ext k
  have h2 := (h k 0 (k, 0)).mp (by
    rw [meet_kernel_eq, if_pos rfl, sub_self, smul_zero, ite_self, add_zero]
    exact smul_one_ne_zero' _ (pow_ne_zero 2 (card_X_ne_zero X)))
  simp only [AddMonoidHom.id_apply]
  exact (congrArg Prod.fst h2).symm

/-! ## Rule MEET, general form: any contact that acts only on the meeting subspace -/

/-- The position kernel of `V = 1 + P_meet A P_meet`: the identity everywhere, plus `A x y` from the meeting
place `(y, y)` to the meeting place `(x, x)`. -/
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
  unfold meetGenKernel meetGenPos
  simp only [smul_add, smul_ite, smul_zero, Finset.sum_add_distrib, sum_sum_ite_eq', sum_sum_diag_and]
  congr 1
  · rw [← Finset.sum_smul, Fintype.sum_prod_type]
    have e : ∀ a b : X, P.χ (-p'.1) a * P.χ (-p'.2) b * P.χ p.1 a * P.χ p.2 b =
        (P.χ (-p'.1) a * P.χ p.1 a) * (P.χ (-p'.2) b * P.χ p.2 b) := fun a b => by ring
    simp only [e, ← Finset.mul_sum, ← Finset.sum_mul, P.sum_neg_mul]
    by_cases h1 : p'.1 = p.1 <;> by_cases h2 : p'.2 = p.2 <;> simp [h1, h2, Prod.ext_iff, sq]
  · refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
    dsimp only
    congr 1
    rw [neg_add, P.add_left, P.add_left]; ring

theorem exists_hat_ne (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (hA : ¬ A = 0) :
    ∃ P' Q : X, (∑ x : X, ∑ y : X, (P.χ (-P') x * P.χ Q y) • A x y) ≠ 0 := by
  by_contra hcon
  push_neg at hcon
  exact hA (P.transform_eq_zero A hcon)

theorem meetGen_reach_of_hat (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (P' Q : X)
    (hPQ : (∑ x : X, ∑ y : X, (P.χ (-P') x * P.χ Q y) • A x y) ≠ 0) (k b k' : X) (hb : k + b = Q)
    (hne : ((k', P' - k') : X × X) ≠ (k, b)) : meetGenKernel P A (k', P' - k') (k, b) ≠ 0 := by
  rw [meetGen_kernel_eq, if_neg hne, zero_add]
  have e1 : k' + (P' - k') = P' := by abel
  dsimp only
  rw [e1, hb]
  exact hPQ

/-- **MEET, general part 2 (the joint reader).** With three or more positions, a contact acting only on the
meeting subspace sends every pair mode to exactly one pair mode exactly when it is zero. -/
theorem meetGen_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X) (P : Pairing X)
    (A : X → X → Matrix ι ι ℂ) :
    (∀ p : X × X, ∃! p' : X × X, meetGenKernel P A p' p ≠ 0) ↔ A = 0 := by
  constructor
  · intro h
    by_contra hA
    obtain ⟨P', Q, hPQ⟩ := exists_hat_ne P A hA
    obtain ⟨r, -, hr⟩ := h (0, Q)
    have hcard : 1 < (Finset.univ.erase (0 : X)).card := by
      rw [Finset.card_erase_of_mem (Finset.mem_univ _), Finset.card_univ]; omega
    obtain ⟨q₁, hq₁, q₂, hq₂, hq⟩ := Finset.one_lt_card.mp hcard
    have reach : ∀ q : X, q ≠ 0 → meetGenKernel P A (q, P' - q) (0, Q) ≠ 0 := fun q hq =>
      meetGen_reach_of_hat P A P' Q hPQ 0 Q q (zero_add Q) (fun h => hq (congrArg Prod.fst h))
    exact hq (congrArg Prod.fst ((hr _ (reach q₁ (Finset.ne_of_mem_erase hq₁))).trans
      (hr _ (reach q₂ (Finset.ne_of_mem_erase hq₂))).symm))
  · rintro rfl p
    refine ⟨p, ?_, fun q hq => ?_⟩
    · show meetGenKernel P 0 p p ≠ 0
      rw [meetGen_kernel_eq, if_pos rfl]
      simp only [Pi.zero_apply, smul_zero, Finset.sum_const_zero, add_zero]
      exact smul_one_ne_zero' _ (pow_ne_zero 2 (card_X_ne_zero X))
    · by_contra hne
      apply hq
      rw [meetGen_kernel_eq, if_neg hne]
      simp

/-- The tagged thing's reach (draft 4): `k'` is reached from `k` when some pair mode with tagged coordinate `k'` is
reached from `(k, b)` for some partner mode `b`. The partner's coordinate is idle: it is quantified away. -/
def meetReach (P : Pairing X) (A : X → X → Matrix ι ι ℂ) (k k' : X) : Prop :=
  ∃ b : X, ∃ p' : X × X, meetGenKernel P A p' (k, b) ≠ 0 ∧ p'.1 = k'

/-- **TAG's spread (draft 4), the pair's rank argument.** The zero meeting contact moves the tagged thing nowhere; a
nonzero one reaches every tagged mode but at most one from every `k`. -/
theorem meet_reach_dichotomy [Nonempty ι] (P : Pairing X) (A : X → X → Matrix ι ι ℂ) :
    (A = 0 → ∀ k k' : X, meetReach P A k k' ↔ k' = k) ∧
      (¬ A = 0 → ∀ k : X, ∃ u : X, ∀ k' : X, k' ≠ u → meetReach P A k k') := by
  constructor
  · rintro rfl k k'
    constructor
    · rintro ⟨b, p', hk, rfl⟩
      by_contra hne
      apply hk
      rw [meetGen_kernel_eq, if_neg (fun h => hne (congrArg Prod.fst h)), zero_add]
      simp
    · intro hk
      rw [hk]
      refine ⟨0, (k, 0), ?_, rfl⟩
      rw [meetGen_kernel_eq, if_pos rfl]
      simp only [Pi.zero_apply, smul_zero, Finset.sum_const_zero, add_zero]
      exact smul_one_ne_zero' _ (pow_ne_zero 2 (card_X_ne_zero X))
  · intro hA k
    obtain ⟨P', Q, hPQ⟩ := exists_hat_ne P A hA
    refine ⟨k, fun k' hk' => ⟨Q - k, (k', P' - k'), ?_, rfl⟩⟩
    exact meetGen_reach_of_hat P A P' Q hPQ k (Q - k) k' (by abel) (fun h => hk' (congrArg Prod.fst h))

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

/-! ## Rule LONE (draft 3): one walker's contact at ONE place, read like TAG -/

/-- One walker's contact acting at one place `x₀` only: the identity everywhere, plus `A` at `x₀` (on the inner
space). -/
noncomputable def lonePos (x₀ : X) (A : Matrix ι ι ℂ) (x y : X) : Matrix ι ι ℂ :=
  (if x = y then 1 else 0) + (if x = x₀ ∧ y = x₀ then A else 0)

/-- Its kernel between one walker's modes, by the plane waves. -/
noncomputable def loneKernel (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) (k' k : X) : Matrix ι ι ℂ :=
  ∑ x : X, ∑ y : X, (P.χ (-k') x * P.χ k y) • lonePos x₀ A x y

/-- **LONE, part 1 (the Fourier fact).** -/
theorem lone_kernel_eq (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) (k' k : X) :
    loneKernel P x₀ A k' k =
      (if k' = k then (Fintype.card X : ℂ) • (1 : Matrix ι ι ℂ) else 0) + (P.χ (-k') x₀ * P.χ k x₀) • A := by
  unfold loneKernel lonePos
  simp only [smul_add, smul_ite, smul_zero, Finset.sum_add_distrib, sum_sum_ite_eq', sum_sum_ite_and]
  rw [← Finset.sum_smul, P.sum_neg_mul, ite_smul, zero_smul]

/-- **LONE's spread (draft 4).** The zero one-place contact moves no mode; a nonzero one reaches every mode but at
most one (`k` itself) from every `k`. -/
theorem lone_reach_dichotomy [Nonempty ι] (P : Pairing X) (x₀ : X) (A : Matrix ι ι ℂ) :
    (A = 0 → ∀ k k' : X, loneKernel P x₀ A k' k ≠ 0 ↔ k' = k) ∧
      (¬ A = 0 → ∀ k : X, ∃ u : X, ∀ k' : X, k' ≠ u → loneKernel P x₀ A k' k ≠ 0) := by
  constructor
  · rintro rfl k k'
    rw [lone_kernel_eq, smul_zero, add_zero]
    constructor
    · intro h; by_contra hne; exact h (if_neg hne)
    · rintro rfl; rw [if_pos rfl]; exact smul_one_ne_zero' _ (card_X_ne_zero X)
  · intro hA k
    refine ⟨k, fun k' hk' => ?_⟩
    rw [lone_kernel_eq, if_neg hk', zero_add]
    exact smul_matrix_ne_zero _ (mul_ne_zero (P.chi_ne_zero _ _) (P.chi_ne_zero _ _)) _ hA

/-- **LONE, the turn read by the walker alone, on the walk's grid.** Every mode the one-place contact reaches from
`k` is in the frame's fibre of `m k` exactly when the contact is zero and `m` is the undriven setting modulo 32. -/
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
theorem g5_member_hone : ∀ k : Z3, ∃! k' : Z3, stag (k' - k) ≠ 0 := pointKick_hone (0, 16, 16)

/-- G5(b'): the staggered contact meets MEMBER's left side at `m = (1, 1, -1)`: the turn itself. -/
theorem g5_member_turn : ∀ k k' : Z3, stag (k' - k) ≠ 0 → frameZ k' = drivenZ (1, 1, -1) k := by
  intro k k' hk
  rw [(pointKick_iff (0, 16, 16) k k').mp hk]
  exact (const_kick_Z3_iff (0, 16, 16) (1, 1, -1)).mpr (by decide) k

/-- G5(c1): at `(ZMod 3)³`, `W = 1` meets part 3's hypothesis with `μ = id`. -/
theorem g5_meet_undriven (P : Pairing (ZMod 3 × ZMod 3 × ZMod 3)) :
    ∀ k b : ZMod 3 × ZMod 3 × ZMod 3, ∀ p',
      meetKernel P (1 : Matrix Unit Unit ℂ) p' (k, b) ≠ 0 ↔
        p' = ((AddMonoidHom.id _) k, b + k - (AddMonoidHom.id _) k) := by
  intro k b p'
  rw [meet_kernel_eq, sub_self, smul_zero, ite_self, add_zero]
  have e : b + k - k = b := by abel
  simp only [AddMonoidHom.id_apply, e]
  constructor
  · intro h; by_contra hne; exact h (if_neg hne)
  · intro h; rw [if_pos h]; exact smul_one_ne_zero' _ (pow_ne_zero 2 (card_X_ne_zero _))

/-- G5(c2): at `(ZMod 3)³`, `W = 2` reaches 27 pair modes from `(0, 0)`. -/
theorem g5_meet_spreads (P : Pairing (ZMod 3 × ZMod 3 × ZMod 3)) :
    {p' | meetKernel P (2 : Matrix Unit Unit ℂ) p' (0, 0) ≠ 0}.ncard = 27 := by
  have hN : (Fintype.card (ZMod 3 × ZMod 3 × ZMod 3) : ℂ) = 27 := by
    rw [Fintype.card_prod, Fintype.card_prod, ZMod.card]; norm_num
  have h21 : (2 : Matrix Unit Unit ℂ) - 1 = 1 := by rw [← one_add_one_eq_two]; abel
  have hset : {p' | meetKernel P (2 : Matrix Unit Unit ℂ) p' (0, 0) ≠ 0} =
      Set.range (fun k : ZMod 3 × ZMod 3 × ZMod 3 => (k, -k)) := by
    ext p'
    simp only [Set.mem_setOf_eq, Set.mem_range]
    rw [meet_kernel_eq, h21, hN]
    dsimp only
    constructor
    · intro h
      by_contra hne
      apply h
      have ht : ¬ p'.1 + p'.2 = (0 : ZMod 3 × ZMod 3 × ZMod 3) + 0 := by
        intro ht
        apply hne
        refine ⟨p'.1, Prod.ext rfl ?_⟩
        rw [add_zero] at ht
        exact (eq_neg_of_add_eq_zero_right ht).symm
      have hp : ¬ p' = (0, 0) := fun hp => ht (by simp [hp])
      rw [if_neg hp, if_neg ht, add_zero]
    · rintro ⟨k, rfl⟩ h
      have h1 := congrFun (congrFun h ()) ()
      have ht : k + -k = (0 : ZMod 3 × ZMod 3 × ZMod 3) + 0 := by simp
      rw [if_pos ht] at h1
      by_cases hk : ((k, -k) : (ZMod 3 × ZMod 3 × ZMod 3) × (ZMod 3 × ZMod 3 × ZMod 3)) = (0, 0)
      · rw [if_pos hk] at h1
        simp [Matrix.one_apply] at h1
        norm_num at h1
      · rw [if_neg hk] at h1
        simp [Matrix.one_apply] at h1
  rw [hset, ← Set.image_univ, Set.ncard_image_of_injective _ (fun a b h => congrArg Prod.fst h),
    Set.ncard_univ, Nat.card_eq_fintype_card, Fintype.card_prod, Fintype.card_prod, ZMod.card]

/-- G5(d): at `card X = 2` the swap `W = -1` is one to one and not the identity, so `h3` carries weight. -/
theorem g5_meet_swap_two (P : Pairing (ZMod 2)) :
    (∀ p : ZMod 2 × ZMod 2, ∃! p', meetKernel P (-1 : Matrix Unit Unit ℂ) p' p ≠ 0) ∧
      (-1 : Matrix Unit Unit ℂ) ≠ 1 := by
  have hN : (Fintype.card (ZMod 2) : ℂ) = 2 := by rw [ZMod.card]; norm_num
  have key : ∀ p p' : ZMod 2 × ZMod 2, meetKernel P (-1 : Matrix Unit Unit ℂ) p' p ≠ 0 ↔
      (p' ≠ p ∧ p'.1 + p'.2 = p.1 + p.2) := by
    intro p p'
    rw [meet_kernel_eq, hN]
    constructor
    · intro h
      constructor
      · rintro rfl
        apply h
        rw [if_pos rfl, if_pos rfl]
        ext i j
        simp [Matrix.one_apply]
        norm_num
      · by_contra ht'
        apply h
        rw [if_neg ht', add_zero, if_neg]
        rintro rfl
        exact ht' rfl
    · rintro ⟨hne, ht⟩ h
      rw [if_neg hne, if_pos ht, zero_add] at h
      have h1 := congrFun (congrFun h ()) ()
      simp [Matrix.one_apply] at h1
      norm_num at h1
  refine ⟨fun p => ⟨(p.1 + 1, p.2 + 1), (key p _).mpr ?_, fun q hq => ?_⟩, ?_⟩
  · revert p; decide
  · have h2 := (key p q).mp hq
    clear hq
    revert h2; revert q; revert p; decide
  · intro h
    have h1 := congrFun (congrFun h ()) ()
    simp at h1
    norm_num at h1

/-- G5(e): the zero contact meets the tagged-reader turn at the undriven setting. -/
theorem g5_frame_undriven (P : Pairing Z3) :
    ∀ k b : Z3, ∀ p' : Z3 × Z3,
      meetGenKernel P (fun _ _ => (0 : Matrix Unit Unit ℂ)) p' (k, b) ≠ 0 →
        frameZ p'.1 = drivenZ (1, 1, 1) k :=
  (meet_frame_turn_iff P (fun _ _ => (0 : Matrix Unit Unit ℂ)) (1, 1, 1)).mpr ⟨rfl, by decide⟩

/-- G5(f) (draft 3): the staggered contact meets the spread form's `hsupp`. -/
theorem g5_member_spread_supp : ∃ t : Z3, stag t ≠ 0 := ⟨(0, 16, 16), by decide⟩

/-- G5(g) (draft 3): the zero one-place contact meets LONE's left side at the undriven setting. -/
theorem g5_lone_undriven (P : Pairing Z3) (x₀ : Z3) :
    ∀ k k' : Z3, loneKernel P x₀ (0 : Matrix Unit Unit ℂ) k' k ≠ 0 → frameZ k' = drivenZ (1, 1, 1) k :=
  (lone_frame_turn_iff P x₀ (0 : Matrix Unit Unit ℂ) (1, 1, 1)).mpr ⟨rfl, by decide⟩

/-- G5(h) (draft 4): DELOC's hypotheses are met both ways: the identity reach with `z` true, and the full reach (every
mode from every mode) with `z` false. -/
theorem g5_deloc_both :
    ((True → ∀ k k' : Z3, k' = k ↔ k' = k) ∧
      (¬ True → ∀ k : Z3, ∃ u : Z3, ∀ k' : Z3, k' ≠ u → k' = k)) ∧
    ((False → ∀ k k' : Z3, True ↔ k' = k) ∧
      (¬ False → ∀ k : Z3, ∃ u : Z3, ∀ k' : Z3, k' ≠ u → True)) :=
  ⟨⟨fun _ _ _ => Iff.rfl, fun h => absurd trivial h⟩, ⟨fun h => h.elim, fun _ _ => ⟨0, fun _ _ => trivial⟩⟩⟩

/-- G5(i) (draft 5): a plane-wave pairing exists on the staked grid `(ZMod 32)³`, so LONE's and TAG's statements
over `P : Pairing Z3` are not vacuous. -/
theorem g5_pairing_grid : Nonempty (Pairing Z3) := pairing_exists 32

end CIRISHolon.ContactTurn

/-! ## Generated by conformance/unify/f3a_runs/audit_local.mjs: G2's audit (53 pins), then G3's walk -/

open Lean Elab Command

/-- Fail if `n` transitively depends on the admitted-gap axiom. Mathlib ships
    the same eight lines as `assert_no_sorry`; inlined here so the gate has no
    dependency that could be relaxed elsewhere. -/
elab "assert_no_sorry " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let axs ← liftCoreM <| collectAxioms name
  if axs.contains ``sorryAx then
    throwError "AUDIT FAILURE: {n} transitively depends on sorryAx"

/-- Fail if `n` depends on any axiom outside the standard three. Catches
    `Lean.ofReduceBool` / `native_decide` creep, which a sorry-only check
    cannot see. -/
elab "assert_standard_axioms " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let axs ← liftCoreM <| collectAxioms name
  for a in axs do
    unless a == ``propext || a == ``Classical.choice || a == ``Quot.sound do
      throwError "AUDIT FAILURE: {n} depends on non-standard axiom {a}"

/-- Sweep an entire namespace: no declaration under `root` may carry an admitted
    gap or a non-standard axiom. Reports the number of declarations actually
    checked, because a gate whose coverage is invisible drifts behind the thing
    it gates. -/
elab "assert_namespace_clean " root:ident : command => do
  let env ← getEnv
  let rootName := root.getId
  let mut checked := 0
  for (n, _) in env.constants.toList do
    unless rootName.isPrefixOf n do continue
    -- Internal names (`_cstage1`/`_cstage2` compiler stages, `_elambda_*`
    -- lambda-liftings, `_proof_*` extracted subproofs) are skipped. This is a
    -- SCOPE statement, not a relaxation: the compiler's output has no logical
    -- content, and an extracted subproof carrying a gap puts `sorryAx` into its
    -- PARENT's closure, which this sweep checks under the parent's own name.
    if n.isInternal then continue
    let axs ← liftCoreM <| collectAxioms n
    if axs.contains ``sorryAx then
      throwError "AUDIT FAILURE: {n} transitively depends on sorryAx"
    for a in axs do
      unless a == ``propext || a == ``Classical.choice || a == ``Quot.sound do
        throwError "AUDIT FAILURE: {n} depends on non-standard axiom {a}"
    checked := checked + 1
  logInfo m!"AUDIT: {checked} declarations under {rootName} are sorry-free and \
use only propext / Classical.choice / Quot.sound"

assert_standard_axioms CIRISHolon.ContactTurn.frame_walk_closed
assert_standard_axioms CIRISHolon.ContactTurn.kick_c1
assert_standard_axioms CIRISHolon.ContactTurn.kick_c2
assert_standard_axioms CIRISHolon.ContactTurn.kick_c3
assert_standard_axioms CIRISHolon.ContactTurn.frame_eq_one_iff
assert_standard_axioms CIRISHolon.ContactTurn.constant_kick_iff
assert_standard_axioms CIRISHolon.ContactTurn.affine_kick_iff
assert_standard_axioms CIRISHolon.ContactTurn.local_contact_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.local_contact_frame_turn_spread_iff
assert_standard_axioms CIRISHolon.ContactTurn.pairing_zmod
assert_standard_axioms CIRISHolon.ContactTurn.pairing_exists
assert_standard_axioms CIRISHolon.ContactTurn.meetGen_kernel_eq
assert_standard_axioms CIRISHolon.ContactTurn.meetGen_one_to_one_iff
assert_standard_axioms CIRISHolon.ContactTurn.meet_kernel_eq
assert_standard_axioms CIRISHolon.ContactTurn.meet_one_to_one_iff
assert_standard_axioms CIRISHolon.ContactTurn.meet_transfer_only_identity
assert_standard_axioms CIRISHolon.ContactTurn.meet_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.lone_kernel_eq
assert_standard_axioms CIRISHolon.ContactTurn.lone_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.frameZ_axis1_re
assert_standard_axioms CIRISHolon.ContactTurn.frameZ_three_distinct
assert_standard_axioms CIRISHolon.ContactTurn.frame_undriven_iff
assert_standard_axioms CIRISHolon.ContactTurn.delocal_frame_turn_iff
assert_standard_axioms CIRISHolon.ContactTurn.lone_reach_dichotomy
assert_standard_axioms CIRISHolon.ContactTurn.meet_reach_dichotomy
assert_standard_axioms CIRISHolon.ContactTurn.pointKick_hone
assert_standard_axioms CIRISHolon.ContactTurn.pointKick_iff
assert_standard_axioms CIRISHolon.ContactTurn.signKicks_kick_unique
assert_standard_axioms CIRISHolon.ContactTurn.kick_turn_iff_same_frame
assert_standard_axioms CIRISHolon.ContactTurn.kick_turn_of_congr_32
assert_standard_axioms CIRISHolon.ContactTurn.kick_turn_iff_of_inj
assert_standard_axioms CIRISHolon.ContactTurn.walk_jKj
assert_standard_axioms CIRISHolon.ContactTurn.walk_turn2_32
assert_standard_axioms CIRISHolon.ContactTurn.palindrome_flip
assert_standard_axioms CIRISHolon.ContactTurn.walk_constant_kick_reverses
assert_standard_axioms CIRISHolon.ContactTurn.walk_not_inj
assert_standard_axioms CIRISHolon.ContactTurn.walk_kick_not_exactly_proportional
assert_standard_axioms CIRISHolon.ContactTurn.circulant_kick_constant
assert_standard_axioms CIRISHolon.ContactTurn.constant_kick_proportional_iff
assert_standard_axioms CIRISHolon.ContactTurn.local_contact_turns_only_undriven
assert_standard_axioms CIRISHolon.ContactTurn.meeting_contact_kick_iff
assert_standard_axioms CIRISHolon.ContactTurn.partner_pays_the_kick
assert_standard_axioms CIRISHolon.ContactTurn.g5_const
assert_standard_axioms CIRISHolon.ContactTurn.g5_member_hone
assert_standard_axioms CIRISHolon.ContactTurn.g5_member_turn
assert_standard_axioms CIRISHolon.ContactTurn.g5_meet_undriven
assert_standard_axioms CIRISHolon.ContactTurn.g5_meet_spreads
assert_standard_axioms CIRISHolon.ContactTurn.g5_meet_swap_two
assert_standard_axioms CIRISHolon.ContactTurn.g5_frame_undriven
assert_standard_axioms CIRISHolon.ContactTurn.g5_member_spread_supp
assert_standard_axioms CIRISHolon.ContactTurn.g5_lone_undriven
assert_standard_axioms CIRISHolon.ContactTurn.g5_deloc_both
assert_standard_axioms CIRISHolon.ContactTurn.g5_pairing_grid

/- F3a (G6) gate G3: the converse is not smuggled in (conformance/unify/F3A_G6_STAKE.md, section 8).
A FRAGMENT, not a file to check alone: `audit_local.mjs` appends it to the generated, self-contained
`f3a_runs/ContactTurnAudit.lean` (after the body of `CIRISHolon/ContactTurn.lean`), and `plants.mjs` appends it to the
G3 plant. It walks the constants used by the proof terms (and statements) of the seven declarations named below,
transitively within the namespace `CIRISHolon.ContactTurn` (a constant outside it is a leaf), and fails if
`FrameInjMod32` or `kick_turn_iff_of_inj` is among them. `#print axioms` cannot see this: both are axiom-free. -/

open Lean Elab Command in
/-- The constants reached from `start`, walked within `pre`; returns the forbidden names met and the count walked. -/
partial def F3aDepWalk.walk (env : Environment) (pre : Name) (forbidden : List Name) :
    List Name → NameSet → List Name → Nat → List Name × Nat
  | [], _, found, walked => (found, walked)
  | n :: rest, seen, found, walked =>
    if seen.contains n then F3aDepWalk.walk env pre forbidden rest seen found walked
    else
      let seen := seen.insert n
      let found := if forbidden.contains n then n :: found else found
      if !pre.isPrefixOf n then F3aDepWalk.walk env pre forbidden rest seen found walked
      else
        match env.find? n with
        | none => F3aDepWalk.walk env pre forbidden rest seen found (walked + 1)
        | some ci =>
          let val := match ci with
            | .thmInfo v => v.value.getUsedConstants
            | .defnInfo v => v.value.getUsedConstants
            | .opaqueInfo v => v.value.getUsedConstants
            | _ => #[]
          F3aDepWalk.walk env pre forbidden ((ci.type.getUsedConstants ++ val).toList ++ rest) seen found
            (walked + 1)

open Lean Elab Command in
/-- `f3a_dep_walk n`: fail if the proof of `n` reaches `FrameInjMod32` or `kick_turn_iff_of_inj` through
declarations of `CIRISHolon.ContactTurn`; report the count walked, so a walk that looked at nothing is visible. -/
elab "f3a_dep_walk " n:ident : command => do
  let name ← liftCoreM <| realizeGlobalConstNoOverloadWithInfo n
  let pre := `CIRISHolon.ContactTurn
  let forb := [`CIRISHolon.ContactTurn.FrameInjMod32, `CIRISHolon.ContactTurn.kick_turn_iff_of_inj]
  let (found, walked) := F3aDepWalk.walk (← getEnv) pre forb [name] {} [] 0
  if !found.isEmpty then
    throwError "DEPWALK FAILURE: {name} reaches {found} through its proof ({walked} declarations walked)"
  logInfo m!"DEPWALK: {name} reaches neither FrameInjMod32 nor kick_turn_iff_of_inj ({walked} declarations walked)"

f3a_dep_walk CIRISHolon.ContactTurn.constant_kick_iff
f3a_dep_walk CIRISHolon.ContactTurn.affine_kick_iff
f3a_dep_walk CIRISHolon.ContactTurn.local_contact_frame_turn_iff
f3a_dep_walk CIRISHolon.ContactTurn.local_contact_frame_turn_spread_iff
f3a_dep_walk CIRISHolon.ContactTurn.delocal_frame_turn_iff
f3a_dep_walk CIRISHolon.ContactTurn.meet_frame_turn_iff
f3a_dep_walk CIRISHolon.ContactTurn.lone_frame_turn_iff

