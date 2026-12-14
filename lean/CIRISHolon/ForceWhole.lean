/-
CIRISHolon.ForceWhole: the share sentence for a force, split into its two parts.

`Whole.whole_of_sixteen` gives a force's coupling squared as `1/2` and light's as `3/16`
from one hypothesis: the sixteen's squared couplings to one act sum to one whole. This file
splits that hypothesis in two and proves what the record carries of each.

  * The chance's form. An act that turns a thing by an angle proportional to its charge,
    `theta * t`, and then reads it, takes the thing with chance
    `(1 - n_a^2) sin^2 (theta t / 2)` (exact), which is `g2 * t^2` at first order with
    `g2 = (1 - n_a^2) theta^2 / 4`, the next order fourth in the angle. Proved here from
    the hop's own formula (`ClosedGroup.turnAbout`, `ClosedGroup.lossChance`).
  * The whole. That the chances over the closed set add to one. The meeting keeps the
    pair's whole at every strength (`Meeting.meet_whole`), what it takes goes into the
    pair's joint numbers (`ClosedGroup.taken_goes_to_joint`), and with the partner kept it
    comes back (`ClosedGroup.kept_partner_puts_back`). That fixes conservation, at every
    strength; it does not fix the sum of the chances (`whole_fixes_no_strength`). The sum
    is the named hypothesis `hone` of `force_whole` and its siblings.

PROVED.

  Part 1, the share sentence and the three copies.
  * `MakesWhole`             An act on a closed set makes one whole when its chances add
                             to one.
  * `read_take_is_chance`    The read's take of a thing on its line is a contact whose
                             chance is the hop's loss chance (`ClosedGroup.hop_read_is_contact`).
  * `copy_share`, `copies_whole`
                             One read of unit rate on three copies takes each with `1/3`
                             and the three make the whole (`ThirdShare.copy_holds_third`,
                             `ThirdShare.thirds_make_whole`).
  * `copies_make_whole`, `alike_copies_third`
                             Three alike chances of `1/3` make one whole, and three alike
                             chances that make one whole are each `1/3` (`Whole.whole_of_three`).

  Part 2, the chance's form.
  * `chance_exact`           `lossChance n a (theta t) = (1 - n_a^2) sin^2 (theta t / 2)`.
  * `chance_le_first`        The chance never exceeds its first order `g2 t^2`.
  * `chance_first_order`     For `|theta t| <= 1` it is within `(1 - n_a^2) (5/192) (theta t)^4`
                             of `g2 t^2`: the next order is fourth in the angle.
  * `colour_coupling`        On colour's axis `1 - n_a^2 = 2/3`, so `g2 = theta^2 / 6`.
  * `chance_even`            The chance is the same for charge `t` and `-t`.

  Part 3, the sixteen under one force, the hypothesis split.
  * `sumOver_form`           A chance of the form `g2 * f` sums to `g2` times `f`'s sum.
  * `force_whole`            Form (`hform`) and whole (`hone`) for the weak isospin:
                             `g2 = 1/2`.
  * `hyper_whole`            The same for the hypercharge in the unified measure: `1/2`.
  * `colour_whole`           The same for one colour generator: `1/2`.
  * `light_whole`            The same for light: `e2 = 3/16`, and `e2 = g2 * 3/8`.
  * `forces_one_value`       The three forces give one value.

  Part 4, what the meeting gives of the whole.
  * `pair_whole_every_strength`
                             The pair's whole is kept at every strength of the meeting.
  * `taken_at_strength`      What the meeting takes from the thing is
                             `(tx^2 + ty^2) s^2 (1 - pz^2)`: it moves with the strength.
  * `whole_fixes_no_strength`
                             At the strengths `s = 0` and `s = 1` the whole is kept both
                             times, and the take is `0` and `1`: conservation does not
                             fix the chance.
  * `kept_returns`           With the partner kept, the second quarter-turn meeting puts
                             back what the first took (`ClosedGroup.kept_partner_puts_back`).

NOT IN THIS FILE. The statement `hone`: that one act on the complete sixteen takes, in
total, one whole. Conservation (Part 4) holds at every strength, so it cannot give it. What
discharges `hone` is a definition and a theorem: the force's act defined as one event on the
sixteen, an outcome distribution over the words it lands on (`CLOSED_GROUP.md`: the record
defines no average over the read's outcomes), and a theorem that the walk's act, so defined,
takes one word with certainty per act. The scale at which the sentence holds, the meeting
scale or the cell, is a remark of the record (`conformance/unify/FORCE_WHOLE.md`).

Credit: the couplings fixed in the ratio of the carriers' sums of squared charges, with
`sin^2 theta_W = 3/8`, from gauge bosons composite of the fermion pairs: Terazawa,
Chikashige and Akama, Phys. Rev. D 15, 480 (1977), after Bjorken's condition on vector
fields (Ann. Phys. 24, 174 (1963)); `3/8` from the same sums, Georgi, Quinn and Weinberg
(1974). Convergent findings.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
import Mathlib.Tactic
import CIRISHolon.Whole
import CIRISHolon.ThirdShare
import CIRISHolon.OneClass
import CIRISHolon.ClosedGroup

namespace CIRISHolon.ForceWhole

open CIRISHolon CIRISHolon.Read

/-! ## Part 1. The share sentence, and the three copies. -/

/-- An act on a closed set takes member `i` with chance `p i`. It makes one whole when the
    chances add to one. -/
def MakesWhole {ι : Type*} [Fintype ι] (p : ι → ℝ) : Prop := ∑ i, p i = 1

/-- **The read's take is a chance.** A hop and then the width-zero read, on a thing along the
    read's line, is a contact whose chance is the hop's loss chance: what the read takes of
    the thing is that chance. -/
theorem read_take_is_chance (n : Vec) (hn : dot n n = 1) (a : Fin 3) (φ : ℝ) :
    Read.read n 0 (ClosedGroup.turnAbout a φ n)
      = ClosedGroup.contactVec id (-n) (ClosedGroup.lossChance n a φ) n :=
  ClosedGroup.hop_read_is_contact n hn a φ

/-- One read of unit rate on three copies takes each copy with `1/3`. -/
theorem copy_share (l : ℕ) (a : Fin 3) : Locks.rate 1 l a a = 1 / 3 :=
  ThirdShare.copy_holds_third 1 l a

/-- The three copies' takes make the whole. -/
theorem copies_whole (l : ℕ) : (Locks.rate 1 l).trace = 1 :=
  ThirdShare.thirds_make_whole 1 l

/-- Three alike chances of `1/3` make one whole. -/
theorem copies_make_whole : MakesWhole (fun _ : Fin 3 => (1 / 3 : ℝ)) := by
  simp only [MakesWhole, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
  norm_num

/-- Three alike chances that make one whole are each `1/3` (`Whole.whole_of_three`). -/
theorem alike_copies_third (y : ℝ) (h : MakesWhole (fun _ : Fin 3 => y)) : y = 1 / 3 := by
  simp only [MakesWhole, Finset.sum_const, Finset.card_univ, Fintype.card_fin,
    nsmul_eq_mul] at h
  push_cast at h
  linarith

/-! ## Part 2. The chance's form: a turn by an angle proportional to the charge. -/

/-- **The exact chance.** The hop about axis `a` by `θ t`, then the width-zero read along `n`,
    takes the thing with chance `(1 - n_a²) sin² (θ t / 2)`. -/
theorem chance_exact (n : Vec) (a : Fin 3) (θ t : ℝ) :
    ClosedGroup.lossChance n a (θ * t) = (1 - n a ^ 2) * Real.sin (θ * t / 2) ^ 2 := by
  rw [ClosedGroup.lossChance, Real.sin_sq_eq_half_sub,
    show 2 * (θ * t / 2) = θ * t by ring]
  ring

/-- The first-order coupling of the turn: `g2 = (1 - n_a²) θ² / 4`. -/
noncomputable def coupling (n : Vec) (a : Fin 3) (θ : ℝ) : ℝ := (1 - n a ^ 2) * θ ^ 2 / 4

/-- **Never above the first order.** With `n_a² ≤ 1`, the chance is at most `g2 t²`. -/
theorem chance_le_first (n : Vec) (a : Fin 3) (θ t : ℝ) (hn : n a ^ 2 ≤ 1) :
    ClosedGroup.lossChance n a (θ * t) ≤ coupling n a θ * t ^ 2 := by
  rw [chance_exact, coupling]
  have hs := Real.sin_sq_le_sq (x := θ * t / 2)
  have h0 : 0 ≤ 1 - n a ^ 2 := by linarith
  have e : (1 - n a ^ 2) * θ ^ 2 / 4 * t ^ 2 = (1 - n a ^ 2) * (θ * t / 2) ^ 2 := by ring
  rw [e]
  exact mul_le_mul_of_nonneg_left hs h0

/-- **First order, and the next order fourth in the angle.** For `|θ t| ≤ 1` the chance is
    `g2 t²` to within `(1 - n_a²) (5/192) (θ t)⁴`. -/
theorem chance_first_order (n : Vec) (a : Fin 3) (θ t : ℝ) (hn : n a ^ 2 ≤ 1)
    (hx : |θ * t| ≤ 1) :
    |ClosedGroup.lossChance n a (θ * t) - coupling n a θ * t ^ 2|
      ≤ (1 - n a ^ 2) * (5 / 192) * (θ * t) ^ 4 := by
  have hb := Real.cos_bound hx
  have h0 : 0 ≤ 1 - n a ^ 2 := by linarith
  have e : ClosedGroup.lossChance n a (θ * t) - coupling n a θ * t ^ 2
      = -((1 - n a ^ 2) / 2) * (Real.cos (θ * t) - (1 - (θ * t) ^ 2 / 2)) := by
    rw [ClosedGroup.lossChance, coupling]; ring
  rw [e, abs_mul, abs_neg, abs_of_nonneg (by linarith : 0 ≤ (1 - n a ^ 2) / 2)]
  have h4 : |θ * t| ^ 4 = (θ * t) ^ 4 := by
    rw [show (4 : ℕ) = 2 * 2 by rfl, pow_mul, sq_abs, ← pow_mul]
  rw [h4] at hb
  have := mul_le_mul_of_nonneg_left hb (by linarith : 0 ≤ (1 - n a ^ 2) / 2)
  nlinarith [this]

/-- **On colour's axis** `1 - n_a² = 2/3`, so the coupling is `θ² / 6`. -/
theorem colour_coupling (a : Fin 3) (θ : ℝ) :
    coupling ClosedGroup.colour a θ = θ ^ 2 / 6 := by
  rw [coupling, ClosedGroup.colour_sq]; ring

/-- The chance is the same for charge `t` and `-t`: it goes as the charge squared. -/
theorem chance_even (n : Vec) (a : Fin 3) (θ t : ℝ) :
    ClosedGroup.lossChance n a (θ * -t) = ClosedGroup.lossChance n a (θ * t) := by
  simp only [ClosedGroup.lossChance, mul_neg, Real.cos_neg]

/-! ## Part 3. The sixteen under one force: the hypothesis split into form and whole. -/

/-- A chance of the form `g2 * f` sums over the sixteen to `g2` times `f`'s sum. -/
theorem sumOver_form (g2 : ℚ) (f : ℚ → ℚ → ℚ) :
    Whole.sumOver (fun q t => g2 * f q t) = g2 * Whole.sumOver f := by
  simp only [Whole.sumOver, Whole.sixteenIso, List.map, List.sum_cons, List.sum_nil]
  ring

/-- **The weak force's whole, split.** If the act takes each word with chance `g2 t²` (the
    form, `hform`) and the chances over the complete sixteen add to one (the whole, `hone`),
    then `g2 = 1/2`. -/
theorem force_whole (g2 : ℚ) (p : ℚ → ℚ → ℚ) (hform : ∀ q t, p q t = g2 * (t * t))
    (hone : Whole.sumOver p = 1) : g2 = 1 / 2 := by
  have hp : p = fun q t => g2 * (t * t) := by funext q t; exact hform q t
  rw [hp, sumOver_form, Whole.isospin_sq] at hone
  linarith

/-- **The hypercharge's whole, split.** In the unified measure, three fifths of the squared
    hypercharge, the same two parts give `g2 = 1/2`. -/
theorem hyper_whole (g2 : ℚ) (p : ℚ → ℚ → ℚ)
    (hform : ∀ q t, p q t = g2 * ((3 / 5) * ((q - t) * (q - t))))
    (hone : Whole.sumOver p = 1) : g2 = 1 / 2 := by
  have hp : p = fun q t => g2 * ((3 / 5) * ((q - t) * (q - t))) := by
    funext q t; exact hform q t
  have e : Whole.sumOver (fun q t => (3 / 5 : ℚ) * ((q - t) * (q - t)))
      = (3 / 5) * Whole.sumOver (fun q t => (q - t) * (q - t)) := sumOver_form _ _
  rw [hp, sumOver_form, e, Whole.forces_alike, Whole.isospin_sq] at hone
  linarith

/-- **One colour generator's whole, split.** The generator reads each triplet as
    `1/2, -1/2, 0`; with the chance `g2` times its square on every coloured word and the
    whole, `g2 = 1/2`. -/
theorem colour_whole (g2 : ℚ)
    (hone : g2 * (((Whole.sixteenIso.filter fun w => w.1 = 3).length : ℚ)
      * ((1 / 2) ^ 2 + (1 / 2) ^ 2 + 0 ^ 2)) = 1) : g2 = 1 / 2 := by
  rw [Whole.colour_sq] at hone
  linarith

/-- **Light's whole, split.** With the chance `e2 q²` and the whole, `e2 = 3/16`; and
    `e2 = g2 · 3/8` against the force's `g2`. -/
theorem light_whole (e2 : ℚ) (p : ℚ → ℚ → ℚ) (hform : ∀ q t, p q t = e2 * (q * q))
    (hone : Whole.sumOver p = 1) : e2 = 3 / 16 ∧ e2 = (1 / 2) * (3 / 8) := by
  have hp : p = fun q t => e2 * (q * q) := by funext q t; exact hform q t
  rw [hp, sumOver_form, Whole.charge_sq] at hone
  constructor <;> linarith

/-- **The three forces give one value.** With each force's form and whole, the weak isospin,
    the hypercharge in the unified measure and one colour generator each hold `1/2`. -/
theorem forces_one_value (gw gy gc : ℚ) (pw py : ℚ → ℚ → ℚ)
    (hw : ∀ q t, pw q t = gw * (t * t)) (hw1 : Whole.sumOver pw = 1)
    (hy : ∀ q t, py q t = gy * ((3 / 5) * ((q - t) * (q - t)))) (hy1 : Whole.sumOver py = 1)
    (hc1 : gc * (((Whole.sixteenIso.filter fun w => w.1 = 3).length : ℚ)
      * ((1 / 2) ^ 2 + (1 / 2) ^ 2 + 0 ^ 2)) = 1) :
    gw = gy ∧ gy = gc ∧ gc = 1 / 2 := by
  have a := force_whole gw pw hw hw1
  have b := hyper_whole gy py hy hy1
  have c := colour_whole gc hc1
  refine ⟨by rw [a, b], by rw [b, c], c⟩

/-! ## Part 4. What the meeting gives of the whole. -/

/-- **The pair's whole is kept at every strength** of the meeting (`Meeting.meet_whole`). -/
theorem pair_whole_every_strength (c s : ℝ) (h : c ^ 2 + s ^ 2 = 1) (q : Meeting.Pair) :
    Meeting.whole (Meeting.meet c s q) = Meeting.whole q :=
  Meeting.meet_whole c s h q

/-- **What the meeting takes moves with its strength.** From two things that hold nothing
    between them, the thing loses `(tx² + ty²) s² (1 - pz²)` across the line
    (`ClosedGroup.taken_goes_to_joint`). -/
theorem taken_at_strength (c s tx ty tz px py pz : ℝ) (h : c ^ 2 + s ^ 2 = 1) :
    (tx ^ 2 + ty ^ 2) - Meeting.acrossThing (Meeting.meet c s (Meeting.product tx ty tz px py pz))
      = (tx ^ 2 + ty ^ 2) * s ^ 2 * (1 - pz ^ 2) :=
  (ClosedGroup.taken_goes_to_joint c s tx ty tz px py pz h).2

/-- **Conservation fixes no strength.** The thing across the line, the partner holding
    nothing: at `s = 0` and at `s = 1` the pair's whole is kept both times, and the take is `0`
    and `1`. Keeping the whole does not fix the chance. -/
theorem whole_fixes_no_strength :
    Meeting.whole (Meeting.meet 1 0 (Meeting.product 1 0 0 0 0 0))
        = Meeting.whole (Meeting.product 1 0 0 0 0 0) ∧
      Meeting.whole (Meeting.meet 0 1 (Meeting.product 1 0 0 0 0 0))
        = Meeting.whole (Meeting.product 1 0 0 0 0 0) ∧
      (1 : ℝ) - Meeting.acrossThing (Meeting.meet 1 0 (Meeting.product 1 0 0 0 0 0)) = 0 ∧
      (1 : ℝ) - Meeting.acrossThing (Meeting.meet 0 1 (Meeting.product 1 0 0 0 0 0)) = 1 := by
  refine ⟨Meeting.meet_whole 1 0 (by norm_num) _, Meeting.meet_whole 0 1 (by norm_num) _, ?_, ?_⟩
  · simp [Meeting.acrossThing, Meeting.meet, Meeting.product]
  · simp [Meeting.acrossThing, Meeting.meet, Meeting.product]

/-- **The kept partner returns the take** (`ClosedGroup.kept_partner_puts_back`). -/
theorem kept_returns (tx ty tz px py pz : ℝ) :
    Meeting.acrossThing (Meeting.meet 0 1 (Meeting.meet 0 1 (Meeting.product tx ty tz px py pz)))
      = tx ^ 2 + ty ^ 2 :=
  (ClosedGroup.kept_partner_puts_back tx ty tz px py pz).2

end CIRISHolon.ForceWhole
