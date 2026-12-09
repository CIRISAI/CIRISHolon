/-
CIRISHolon.Contact: what the read does to a thing between two contacts.

A contact kicks a thing from one mode to another (`ForcedThree.kick_proportional_is_turn`). Between
two contacts the thing is carried by the walk, and every beat its flavour vector is turned about `z`
by an angle set by its mode (`StraightLine.Phi`, `Forced.origin_no_turn`) and then read
(`Read.read`). This file is that one beat, for one thing and for the two things a contact makes.

  * `turnZ_dot`           The turn keeps every inner product.
  * `turnZ_fixes_iff`     The turn leaves a vector alone exactly when it is a whole number of
                          revolutions or the vector lies along `z`.
  * `beat_contracts`      One beat, a turn and then a read, never lengthens a vector.
  * `beat_keeps_axis_iff` One beat leaves the read's own axis alone exactly when the turn does.
  * `kept_iff`            So with the read's axis off `z`, a thing is left alone by its beat exactly
                          when its turn is a whole number of revolutions.
  * `pair_kept_iff`       A contact makes two things, at the mode before the kick and the mode after.
                          Both are left alone exactly when both turns are whole revolutions.
  * `beat_beat_contracts` Beat after beat the length never grows: what a thing loses between two
                          contacts it does not get back.

NOT IN THIS FILE. How much is lost at a given turn and keep (a run: `1.25 h` a beat at each of the
beat's 35 nodes off the origin, `conformance/omega/NODES_READ1_RESULTS.md`), and what the loss does
to light's response (`conformance/unify/HAND3_STAKE.md`).
-/
import CIRISHolon.Read

namespace CIRISHolon.Contact

open CIRISHolon.Read

/-- The turn about `z` by the angle `φ`. -/
noncomputable def turnZ (φ : ℝ) (v : Vec) : Vec :=
  ![Real.cos φ * v 0 - Real.sin φ * v 1, Real.sin φ * v 0 + Real.cos φ * v 1, v 2]

@[simp] theorem turnZ_zero' (φ : ℝ) (v : Vec) :
    turnZ φ v 0 = Real.cos φ * v 0 - Real.sin φ * v 1 := rfl

@[simp] theorem turnZ_one (φ : ℝ) (v : Vec) :
    turnZ φ v 1 = Real.sin φ * v 0 + Real.cos φ * v 1 := rfl

@[simp] theorem turnZ_two (φ : ℝ) (v : Vec) : turnZ φ v 2 = v 2 := rfl

/-- One beat of a thing whose mode turns it by `φ`: the turn, then the read about `n` with keep `e`. -/
noncomputable def beat (n : Vec) (e φ : ℝ) (v : Vec) : Vec := Read.read n e (turnZ φ v)

/-- **The turn keeps every inner product.** -/
theorem turnZ_dot (φ : ℝ) (v w : Vec) : dot (turnZ φ v) (turnZ φ w) = dot v w := by
  have h := Real.sin_sq_add_cos_sq φ
  simp only [dot, turnZ_zero', turnZ_one, turnZ_two]
  have e : (Real.cos φ * v 0 - Real.sin φ * v 1) * (Real.cos φ * w 0 - Real.sin φ * w 1)
      + (Real.sin φ * v 0 + Real.cos φ * v 1) * (Real.sin φ * w 0 + Real.cos φ * w 1)
      = (Real.sin φ ^ 2 + Real.cos φ ^ 2) * (v 0 * w 0 + v 1 * w 1) := by ring
  rw [e, h]
  ring

/-- **What the turn leaves alone.** A whole number of revolutions, or a vector along `z`. -/
theorem turnZ_fixes_iff (φ : ℝ) (v : Vec) :
    turnZ φ v = v ↔ Real.cos φ = 1 ∨ (v 0 = 0 ∧ v 1 = 0) := by
  have hsc := Real.sin_sq_add_cos_sq φ
  constructor
  · intro h
    have h0 : Real.cos φ * v 0 - Real.sin φ * v 1 = v 0 := by
      have := congrFun h 0; simpa using this
    have h1 : Real.sin φ * v 0 + Real.cos φ * v 1 = v 1 := by
      have := congrFun h 1; simpa using this
    have key : (2 - 2 * Real.cos φ) * (v 0 ^ 2 + v 1 ^ 2) = 0 := by
      have e0 : (Real.cos φ - 1) * v 0 - Real.sin φ * v 1 = 0 := by linarith
      have e1 : Real.sin φ * v 0 + (Real.cos φ - 1) * v 1 = 0 := by linarith
      have : ((Real.cos φ - 1) * v 0 - Real.sin φ * v 1) ^ 2
          + (Real.sin φ * v 0 + (Real.cos φ - 1) * v 1) ^ 2
          = (2 - 2 * Real.cos φ) * (v 0 ^ 2 + v 1 ^ 2) := by nlinarith [hsc]
      rw [e0, e1] at this
      linarith
    rcases mul_eq_zero.mp key with hc | hv
    · left; linarith
    · right
      constructor <;> nlinarith [sq_nonneg (v 0), sq_nonneg (v 1)]
  · rintro (hc | ⟨h0, h1⟩)
    · have hs : Real.sin φ = 0 := by
        have : Real.sin φ ^ 2 = 0 := by nlinarith [hsc]
        exact pow_eq_zero_iff (by norm_num) |>.mp this
      funext i
      fin_cases i <;> simp [hc, hs]
    · funext i
      fin_cases i <;> simp [h0, h1]

/-- **One beat never lengthens a vector.** -/
theorem beat_contracts (n : Vec) (hn : dot n n = 1) (e : ℝ) (h0 : 0 ≤ e) (h1 : e ≤ 1) (φ : ℝ)
    (v : Vec) : dot (beat n e φ v) (beat n e φ v) ≤ dot v v := by
  have h := read_contracts n hn e h0 h1 (turnZ φ v)
  rw [turnZ_dot] at h
  exact h

/-- **One beat leaves the read's axis alone exactly when the turn does.** -/
theorem beat_keeps_axis_iff (n : Vec) (hn : dot n n = 1) (e : ℝ) (φ : ℝ) :
    beat n e φ n = n ↔ turnZ φ n = n := by
  constructor
  · intro h
    -- the read keeps the part along `n`, so the turned vector has inner product one with `n`
    have hd : dot n (turnZ φ n) = 1 := by
      have hk : dot n (Read.read n e (turnZ φ n)) = dot n (turnZ φ n) := by
        have e1 : dot n (Read.read n e (turnZ φ n))
            = e * dot n (turnZ φ n) + (1 - e) * dot n (turnZ φ n) * dot n n := by
          simp only [Read.dot, Read.read]
          ring
        rw [e1, hn]
        ring
      have : dot n (beat n e φ n) = 1 := by rw [h]; exact hn
      simpa [beat, hk] using this
    have hw : dot (turnZ φ n) (turnZ φ n) = 1 := by rw [turnZ_dot]; exact hn
    -- two unit vectors with inner product one are one vector
    have hz : (turnZ φ n 0 - n 0) ^ 2 + (turnZ φ n 1 - n 1) ^ 2 + (turnZ φ n 2 - n 2) ^ 2 = 0 := by
      have e2 : (turnZ φ n 0 - n 0) ^ 2 + (turnZ φ n 1 - n 1) ^ 2 + (turnZ φ n 2 - n 2) ^ 2
          = dot (turnZ φ n) (turnZ φ n) - 2 * dot n (turnZ φ n) + dot n n := by
        simp only [Read.dot]
        ring
      rw [e2, hw, hd, hn]
      norm_num
    funext i
    have s0 := sq_nonneg (turnZ φ n 0 - n 0)
    have s1 := sq_nonneg (turnZ φ n 1 - n 1)
    have s2 := sq_nonneg (turnZ φ n 2 - n 2)
    fin_cases i
    · have : (turnZ φ n 0 - n 0) ^ 2 = 0 := by nlinarith
      have := pow_eq_zero_iff (by norm_num : (2 : ℕ) ≠ 0) |>.mp this
      simpa using sub_eq_zero.mp this
    · have : (turnZ φ n 1 - n 1) ^ 2 = 0 := by nlinarith
      have := pow_eq_zero_iff (by norm_num : (2 : ℕ) ≠ 0) |>.mp this
      simpa using sub_eq_zero.mp this
    · have : (turnZ φ n 2 - n 2) ^ 2 = 0 := by nlinarith
      have := pow_eq_zero_iff (by norm_num : (2 : ℕ) ≠ 0) |>.mp this
      exact sub_eq_zero.mp this
  · intro h
    simp only [beat, h]
    exact read_axis n hn e

/-- **A thing is left alone by its beat exactly when its turn is whole.** The read's axis is off
`z`, as the record's is (`60°` from it). -/
theorem kept_iff (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e φ : ℝ) :
    beat n e φ n = n ↔ Real.cos φ = 1 := by
  rw [beat_keeps_axis_iff n hn, turnZ_fixes_iff]
  constructor
  · rintro (h | h)
    · exact h
    · exact absurd h hoff
  · intro h; exact Or.inl h

/-- **The two things a contact makes.** A contact kicks a thing from a mode whose turn is `φ₁` to
one whose turn is `φ₂`; the pair it makes holds one thing at each. Both are left alone exactly when
both turns are whole. -/
theorem pair_kept_iff (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e φ₁ φ₂ : ℝ) :
    (beat n e φ₁ n = n ∧ beat n e φ₂ n = n) ↔ (Real.cos φ₁ = 1 ∧ Real.cos φ₂ = 1) := by
  rw [kept_iff n hn hoff, kept_iff n hn hoff]

/-- **Beat after beat the length never grows.** -/
theorem beat_beat_contracts (n : Vec) (hn : dot n n = 1) (e : ℝ) (h0 : 0 ≤ e) (h1 : e ≤ 1) (φ : ℝ)
    (v : Vec) (t : ℕ) : dot ((beat n e φ)^[t] v) ((beat n e φ)^[t] v) ≤ dot v v := by
  induction t with
  | zero => simp
  | succ t ih =>
    rw [Function.iterate_succ_apply']
    exact le_trans (beat_contracts n hn e h0 h1 φ _) ih

end CIRISHolon.Contact
