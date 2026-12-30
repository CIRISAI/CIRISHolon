/-
# ChipClosure: when a drive and a tick come back together, and what a drive can save

ARRAY-DRIVE-1's pump sweep (`conformance/omega/array_drive1/discover/PUMP_FIRST.md`, 2026-12-09, discovery under the
stake's amendment 2) read a graphics card whose clock, under a switched load, carries a cadence of `50.020 Hz`, a
tick of `19.99 ms`. Of 452 lines in the clock's answer, 101 are whole multiples of the drive, 305 are a multiple of
the drive plus or minus one to three times that cadence, and 36 are the drive plus or minus a multiple of a fifth
of it. Those are the images of sampling (Whittaker, Nyquist, Kotelnikov, Shannon; in control loops Hurewicz,
Linvill, Ragazzini and Zadeh), and the cost law below is Amdahl's.

This file is arithmetic. It proves nothing about the card, and its rungs are what an exact tick of 20 ms would
give; the card's tick is `19.99 ms`, so on the card the two rhythms come close to these returns and do not meet them.

* `joint_return`: two periodic things read together return after the least common multiple of their periods.
* `answerPeriods`, `lcm_eq_drive_mul`: that return, counted in drive periods, is `b / gcd a b`.
* `answerPeriods_scale`: the count depends on the ratio of the two periods alone. The unit drops out.
* `answerPeriods_eq_one_iff`: the return takes one drive period exactly when the drive is a whole number of ticks.
* `tick_phase_not_returned`: a stretch that is not a whole number of ticks leaves the tick's phase elsewhere.
* the rungs: the counts for the drives of the sweep's ladder against a tick of exactly 20 ms.
* `arrival` and its lemmas: a path driven at `m` steps a tick, each step after the first costing `c` of a plain
  tick, is crossed in `(1 + c (m - 1)) / m` of the undriven time. With a free step that is `1 / m`, with no floor.
  With a cost it stays above `c` and falls to `c`: the drive never saves more than `1 - c`.

Beside it in the spine: `CIRISHolon.Drive.m_tick_slab_perm` (a region ticks `m` times for every whole `m`),
`CIRISHolon.Drive.frame_period_32` (the frame is periodic, period 32, in each mode label),
`CIRISHolon.ChipLimits.uniform_onset` (one clock gives one onset).
-/
import Mathlib.Tactic
import Mathlib.Algebra.Ring.Periodic
import Mathlib.Algebra.Field.Periodic
import Mathlib.Analysis.SpecificLimits.Basic

namespace CIRISHolon.ChipClosure

/-! ## The return of two rhythms -/

/-- A thing that repeats every `a` repeats every whole multiple of `a`. -/
theorem periodic_of_dvd {α : Type*} (g : ℤ → α) (a c : ℕ) (hg : Function.Periodic g (a : ℤ))
    (h : a ∣ c) : Function.Periodic g (c : ℤ) := by
  obtain ⟨k, rfl⟩ := h
  intro t
  have := (hg.nat_mul k) t
  simpa [mul_comm] using this

/-- Two periodic things, read together, come back together after the least common multiple of their periods. -/
theorem joint_return {α β : Type*} (g : ℤ → α) (h : ℤ → β) (a b : ℕ)
    (hg : Function.Periodic g (a : ℤ)) (hh : Function.Periodic h (b : ℤ)) :
    Function.Periodic (fun t => (g t, h t)) ((Nat.lcm a b : ℕ) : ℤ) := by
  intro t
  have h1 := periodic_of_dvd g a (Nat.lcm a b) hg (Nat.dvd_lcm_left a b) t
  have h2 := periodic_of_dvd h b (Nat.lcm a b) hh (Nat.dvd_lcm_right a b) t
  simp only [h1, h2]

/-- The answer's period counted in drive periods: a drive of period `a` against a tick of period `b`, both in one
unit, comes back with the tick after `b / gcd a b` drive periods. -/
def answerPeriods (a b : ℕ) : ℕ := b / Nat.gcd a b

/-- The common return is that many drive periods. -/
theorem lcm_eq_drive_mul (a b : ℕ) : Nat.lcm a b = a * answerPeriods a b := by
  unfold answerPeriods Nat.lcm
  exact Nat.mul_div_assoc a (Nat.gcd_dvd_right a b)

/-- Only the ratio of the two periods counts: measure both in any other unit and the answer is the same. -/
theorem answerPeriods_scale (k a b : ℕ) (hk : 0 < k) :
    answerPeriods (k * a) (k * b) = answerPeriods a b := by
  unfold answerPeriods
  rw [Nat.gcd_mul_left, Nat.mul_div_mul_left _ _ hk]

/-- The answer takes one drive period exactly when the drive is a whole number of ticks. -/
theorem answerPeriods_eq_one_iff (a b : ℕ) (hb : 0 < b) : answerPeriods a b = 1 ↔ b ∣ a := by
  unfold answerPeriods
  have hg : 0 < Nat.gcd a b := Nat.gcd_pos_of_pos_right a hb
  constructor
  · intro h
    have hdvd : Nat.gcd a b ∣ b := Nat.gcd_dvd_right a b
    have hb' : b = Nat.gcd a b := by
      have := Nat.div_mul_cancel hdvd
      rw [h, one_mul] at this
      exact this.symm
    rw [hb']
    exact Nat.gcd_dvd_left a b
  · intro h
    rw [Nat.gcd_eq_right h]
    exact Nat.div_self hb

/-- A stretch that is not a whole number of ticks leaves the tick's phase elsewhere. So after a whole number of
drive periods short of the common return, the tick's phase has not come back. -/
theorem tick_phase_not_returned (a b : ℕ) (h : ¬ b ∣ a) :
    ¬ Function.Periodic (fun t : ℤ => t % (b : ℤ)) (a : ℤ) := by
  intro hp
  have h0 := hp 0
  simp only [zero_add, Int.zero_emod] at h0
  exact h (by exact_mod_cast Int.dvd_of_emod_eq_zero h0)

/-- So a drive read together with the tick's phase does not repeat after one drive period unless the drive is a
whole number of ticks. -/
theorem answer_not_one_period {α : Type*} (g : ℤ → α) (a b : ℕ) (h : ¬ b ∣ a) :
    ¬ Function.Periodic (fun t : ℤ => (g t, t % (b : ℤ))) (a : ℤ) := by
  intro hp
  exact tick_phase_not_returned a b h (fun t => congrArg Prod.snd (hp t))

/-! ## The rungs: drives of the sweep's ladder against a tick of exactly 20 ms

Each pair is the drive's period and the tick's in one unit. The card's tick is `19.99 ms`, not 20. -/

/-- 20 Hz: 50 ms against 20 ms, five to two. Two drive periods. -/
theorem rung_20 : answerPeriods 5 2 = 2 := by decide
/-- 12.5 Hz: 80 ms against 20 ms. One drive period. -/
theorem rung_12_5 : answerPeriods 4 1 = 1 := by decide
/-- 16.67 Hz: 60 ms against 20 ms. One drive period. -/
theorem rung_16_67 : answerPeriods 3 1 = 1 := by decide
/-- 25 Hz: 40 ms against 20 ms. One drive period. -/
theorem rung_25 : answerPeriods 2 1 = 1 := by decide
/-- 33.33 Hz: 30 ms against 20 ms, three to two. Two drive periods. -/
theorem rung_33_33 : answerPeriods 3 2 = 2 := by decide
/-- 40 Hz: 25 ms against 20 ms, five to four. Four drive periods. -/
theorem rung_40 : answerPeriods 5 4 = 4 := by decide
/-- 50 Hz: the drive is the tick. One drive period. -/
theorem rung_50 : answerPeriods 1 1 = 1 := by decide
/-- 66.67 Hz: 15 ms against 20 ms, three to four. Four drive periods. -/
theorem rung_66_67 : answerPeriods 3 4 = 4 := by decide
/-- 75 Hz: 13.33 ms against 20 ms, two to three. Three drive periods. -/
theorem rung_75 : answerPeriods 2 3 = 3 := by decide
/-- 100 Hz: 10 ms against 20 ms, one to two. Two drive periods. -/
theorem rung_100 : answerPeriods 1 2 = 2 := by decide

/-! ## What the drive costs, and how far it can go

On the card (amendment 8 of ARRAY-DRIVE-1, `array_drive1/discover/DIAL_FIRST.md`) the front crosses a path driven
at `m` steps a tick in 287, 191 and 143 ticks at `m = 2, 3, 4` (574 with nothing driven), and a tick with `m` steps
costs `1 + c (m - 1)` plain ticks, with `c = 0.81` measured at 16 cells a position (its line B; `0.675` to `0.835`
at other sizes, its line C). The law is Amdahl's, with `c` the part that does not shrink. -/

/-- The time to cross a path driven at `m` steps a tick, against the undriven time, when each step after the first
costs `c` of a plain tick. -/
noncomputable def arrival (c : ℝ) (m : ℕ) : ℝ := (1 + c * ((m : ℝ) - 1)) / m

/-- The ideal: a step that costs nothing. The time is `1 / m`, and it has no floor. -/
theorem arrival_ideal (m : ℕ) : arrival 0 m = 1 / m := by
  unfold arrival; simp

/-- What is left above the cost is `(1 - c) / m`. -/
theorem arrival_sub_cost (c : ℝ) (m : ℕ) (hm : 0 < m) : arrival c m - c = (1 - c) / m := by
  unfold arrival
  have h : (m : ℝ) ≠ 0 := by exact_mod_cast hm.ne'
  field_simp
  ring

/-- With a cost below one the time stays above the cost, however far the dial is turned. -/
theorem arrival_gt_cost (c : ℝ) (hc : c < 1) (m : ℕ) (hm : 0 < m) : c < arrival c m := by
  have h := arrival_sub_cost c m hm
  have hpos : 0 < (1 - c) / (m : ℝ) := div_pos (by linarith) (by exact_mod_cast hm)
  linarith

/-- So the drive never saves more than `1 - c` of the time. -/
theorem saving_lt (c : ℝ) (hc : c < 1) (m : ℕ) (hm : 0 < m) : 1 - arrival c m < 1 - c := by
  have := arrival_gt_cost c hc m hm
  linarith

/-- Each further step still helps: the time falls as the dial is turned. -/
theorem arrival_antitone (c : ℝ) (hc : c < 1) (m n : ℕ) (hm : 0 < m) (hmn : m < n) :
    arrival c n < arrival c m := by
  have h1 := arrival_sub_cost c m hm
  have h2 := arrival_sub_cost c n (lt_trans hm hmn)
  have hm' : (0 : ℝ) < m := by exact_mod_cast hm
  have hmn' : (m : ℝ) < n := by exact_mod_cast hmn
  have : (1 - c) / (n : ℝ) < (1 - c) / (m : ℝ) := div_lt_div_of_pos_left (by linarith) hm' hmn'
  linarith

/-- And it falls to the cost itself. -/
theorem arrival_tendsto (c : ℝ) : Filter.Tendsto (fun m : ℕ => arrival c m) Filter.atTop (nhds c) := by
  have h : Filter.Tendsto (fun m : ℕ => c + (1 - c) / (m : ℝ)) Filter.atTop (nhds (c + 0)) :=
    tendsto_const_nhds.add (tendsto_const_div_atTop_nhds_zero_nat (1 - c))
  rw [add_zero] at h
  refine h.congr' ?_
  filter_upwards [Filter.eventually_gt_atTop 0] with m hm
  have := arrival_sub_cost c m hm
  linarith

/-- At a cost of `0.81` (the card at 16 cells a position): two steps a tick cross in `0.905` of the undriven time
(read `0.9024`). -/
theorem arrival_card_two : arrival (81 / 100) 2 = 181 / 200 := by unfold arrival; norm_num
/-- Three steps a tick: `0.8733` (read `0.8692`). -/
theorem arrival_card_three : arrival (81 / 100) 3 = 131 / 150 := by unfold arrival; norm_num
/-- Four steps a tick: `0.8575` (read `0.852`). -/
theorem arrival_card_four : arrival (81 / 100) 4 = 343 / 400 := by unfold arrival; norm_num

end CIRISHolon.ChipClosure
