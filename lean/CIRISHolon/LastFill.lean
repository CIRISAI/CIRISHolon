/-
# The last frame's fill: one of the lightest in each of its own cells

The record writes the lightest neutrino's mass as the fourth root of the dark energy's density and lists that link as
owed. This file says what the link is. A thing's own cell is the cube as long on a side as light goes in one unit of
the thing's turn. The link is the last horizon filled whole with the lightest: one in each of its own cells, and
together they weigh what closes the ball. The research lead ruled that the first frame's heaviest state is filled
whole (a record is written whole into its cell at every scale, and a state's occupation is such a record). This is the
same sentence at the last frame.

## PROVED

1. THE LAST HORIZON. Its ball weighs half its radius (`weighs`), and its energy over one turn of the horizon is what
   it holds, a quarter nat per Planck area (`heat`; `StraightLine.horizon_heat`).
2. WHOLE IS THE LINK. One thing in each of its own cells weighs what the ball weighs exactly when the mass's fourth
   power is the dark energy's density (`whole_iff`), and that mass is the record's `NuWeakRead.lightest`
   (`whole_iff_lightest`).
3. THE SAME, FOUR WAYS. The thing's weight is the vacuum's in the thing's own cell (`whole_iff_weight`). The vacuum
   turns by one unit in the thing's own cell over the thing's own time (`whole_iff_turn`). The horizon holds as many
   nats as the thing makes ticks, one unit of its turn in one cell, while the horizon turns once (`whole_iff_ticks`).
4. ONLY THE LIGHTEST. One horizon is whole for one mass (`one_mass`). A heavier thing makes more ticks than the
   horizon holds nats, as the fourth power of its mass (`ticks_pow`, `heavier`), and a lighter one fewer (`lighter`).
5. WHAT IT JOINS. With the lightest at `v^2 / M`, whole is `N = sqrt(3/8 pi) (M / v^2)^2`: the last horizon is counted
   from the scale where the forces meet and the Higgs value (`last_horizon`). With the rule's masses, whole is the
   density being the square of the wider gap over `251 + 144 sqrt 3`, and of the narrower over `15` (`from_gap`,
   `from_narrow_gap`).
6. THE UNIT IS MEASURED. With `c` things in a cell, `c` is the density over the mass's fourth power (`unit_measured`).

## WHAT THIS DOES NOT GIVE

* That the last frame is whole. That is a premise, the kind the first frame's fill stands on, and its word is the
  research lead's. The link's number was on record before this file.
* One in a cell, and not one of each spin or one bit. What is measured says one, `c = 1.000 +- 0.031`:
  `conformance/unify/last_fill/fill.mjs`.
* The rule `1`, `4`, `12 + 6 sqrt 3`. Only `from_gap` and `from_narrow_gap` use it.

## RELATIONAL

A mass is a turn against the frames' own, so a thing carries its own cell and its own time with it. Filling is a count
of that thing in cells it measures out itself, and the horizon's nats are the one number it is held against.

## CREDIT

The energy inside a horizon as its heat: G. W. Gibbons and S. W. Hawking; T. Jacobson. The bound whose edge this is, a
region's energy held under its own hole's: A. G. Cohen, D. B. Kaplan and A. E. Nelson, arXiv:hep-th/9803132. The
vacuum's scale as the mean of the Planck length and the horizon: S. D. H. Hsu and A. Zee, arXiv:hep-th/0406142. The
neutrino's mass near the dark energy's fourth root: R. Fardon, A. E. Nelson and N. Weiner, arXiv:astro-ph/0309800; as
one over the horizon's entropy: A. Addazi and G. Meluccio, arXiv:2604.26982.
-/
import CIRISHolon.NuWeakRead

namespace CIRISHolon.LastFill

open Real

noncomputable section

/-! ### The last horizon, in Planck units -/

/-- The dark energy's density at a final horizon of `N` Planck lengths. -/
def rho (N : ℝ) : ℝ := 3 / (8 * π * N ^ 2)

/-- The ball the horizon closes. -/
def ball (N : ℝ) : ℝ := 4 * π * N ^ 3 / 3

/-- The horizon's own turn: one over its temperature. -/
def turn (N : ℝ) : ℝ := 2 * π * N

/-- What the horizon holds: a quarter nat per Planck area. -/
def holds (N : ℝ) : ℝ := π * N ^ 2

/-- The ball weighs half its radius. -/
theorem weighs {N : ℝ} (hN : 0 < N) : rho N * ball N = N / 2 := by
  have := pi_pos
  rw [rho, ball]; field_simp; ring

/-- **The record's energy is its heat**, over one turn of the horizon. -/
theorem heat {N : ℝ} (hN : 0 < N) : rho N * ball N * turn N = holds N := by
  rw [weighs hN, turn, holds]; ring

theorem rho_pos {N : ℝ} (hN : 0 < N) : 0 < rho N := by have := pi_pos; rw [rho]; positivity
theorem ball_pos {N : ℝ} (hN : 0 < N) : 0 < ball N := by have := pi_pos; rw [ball]; positivity
theorem turn_pos {N : ℝ} (hN : 0 < N) : 0 < turn N := by have := pi_pos; rw [turn]; positivity

/-! ### A thing's own cells -/

/-- How many of its own cells a thing of mass `m` has in the ball: cubes as long on a side as light goes in one unit
of the thing's turn, `1 / m`. -/
def cells (m N : ℝ) : ℝ := ball N * m ^ 3

/-- **Whole**: one thing in each of its own cells, and together they weigh what the ball weighs. -/
def Whole (m N : ℝ) : Prop := cells m N * m = rho N * ball N

/-- **The link.** The last frame is whole exactly when the mass's fourth power is the dark energy's density. -/
theorem whole_iff {m N : ℝ} (hN : 0 < N) : Whole m N ↔ m ^ 4 = rho N := by
  have hb := (ball_pos hN).ne'
  rw [Whole, cells, show ball N * m ^ 3 * m = m ^ 4 * ball N by ring]
  exact mul_left_inj' hb

/-- The fourth root, in the record's own words: `NuWeakRead.lightest`. -/
theorem whole_iff_lightest {m N : ℝ} (hm : 0 < m) (hN : 0 < N) : Whole m N ↔ m = NuWeakRead.lightest 1 N := by
  have hp := pi_pos
  have h3 : (0 : ℝ) ≤ 3 / (8 * π) := by positivity
  have hl : 0 ≤ NuWeakRead.lightest 1 N := by rw [NuWeakRead.lightest]; positivity
  have h4 : NuWeakRead.lightest 1 N ^ 4 = rho N := by
    have hs : Real.sqrt N ^ 4 = N ^ 2 := by
      rw [show Real.sqrt N ^ 4 = (Real.sqrt N ^ 2) ^ 2 by ring, Real.sq_sqrt hN.le]
    have hr : ((3 / (8 * π)) ^ ((1 : ℝ) / 4)) ^ 4 = 3 / (8 * π) := by
      rw [← Real.rpow_natCast, ← Real.rpow_mul h3]; norm_num
    rw [NuWeakRead.lightest, one_mul, div_pow, hs, hr, rho, div_div]
  rw [whole_iff hN, ← h4]
  exact ⟨fun h => (pow_left_inj₀ hm.le hl (by norm_num)).mp h, fun h => by rw [h]⟩

/-- **The vacuum's turn.** Whole is one unit of the vacuum's turn in the thing's own cell over the thing's own time.
-/
theorem whole_iff_turn {m N : ℝ} (hm : 0 < m) (hN : 0 < N) : Whole m N ↔ rho N * (1 / m) ^ 3 * (1 / m) = 1 := by
  have h4 : 0 < m ^ 4 := by positivity
  rw [whole_iff hN, show rho N * (1 / m) ^ 3 * (1 / m) = rho N / m ^ 4 by field_simp, div_eq_one_iff_eq h4.ne']
  exact eq_comm

/-- The thing's own weight is the vacuum's in its own cell. -/
theorem whole_iff_weight {m N : ℝ} (hm : 0 < m) (hN : 0 < N) : Whole m N ↔ rho N * (1 / m) ^ 3 = m := by
  rw [whole_iff_turn hm hN, mul_one_div, div_eq_one_iff_eq hm.ne']

/-- How many units of its own turn the thing makes, in all its cells, while the horizon makes one turn. -/
def ticks (m N : ℝ) : ℝ := cells m N * (m * turn N)

/-- **One nat a tick.** Whole is the horizon holding as many nats as the thing makes ticks. -/
theorem whole_iff_ticks {m N : ℝ} (hN : 0 < N) : Whole m N ↔ ticks m N = holds N := by
  rw [Whole, ← heat hN, ticks, ← mul_assoc]
  exact (mul_left_inj' (turn_pos hN).ne').symm

/-- The ticks go as the fourth power of the mass. -/
theorem ticks_pow {m μ N : ℝ} (hm : 0 < m) : ticks μ N = (μ / m) ^ 4 * ticks m N := by
  rw [ticks, ticks, cells, cells]; field_simp

/-- **Only the lightest.** With the last frame whole for `m`, a heavier thing makes more ticks than the horizon holds
nats, and a lighter one fewer. -/
theorem heavier {m μ N : ℝ} (hm : 0 < m) (hN : 0 < N) (h : Whole m N) (hμ : m < μ) : holds N < ticks μ N := by
  have hp := pi_pos
  have h1 : 1 < μ / m := (one_lt_div hm).mpr hμ
  have hh : 0 < holds N := by rw [holds]; positivity
  rw [ticks_pow hm, (whole_iff_ticks hN).mp h]
  exact lt_mul_of_one_lt_left hh (one_lt_pow₀ h1 (by norm_num))

theorem lighter {m μ N : ℝ} (hμ0 : 0 < μ) (hm : 0 < m) (hN : 0 < N) (h : Whole m N) (hμ : μ < m) :
    ticks μ N < holds N := by
  have hp := pi_pos
  have h1 : μ / m < 1 := (div_lt_one hm).mpr hμ
  have hh : 0 < holds N := by rw [holds]; positivity
  rw [ticks_pow hm, (whole_iff_ticks hN).mp h]
  exact mul_lt_of_lt_one_left hh (pow_lt_one₀ (div_pos hμ0 hm).le h1 (by norm_num))

/-- One horizon is whole for one mass. -/
theorem one_mass {m μ N : ℝ} (hm : 0 < m) (hμ : 0 < μ) (hN : 0 < N) (h : Whole m N) (h' : Whole μ N) : m = μ :=
  (pow_left_inj₀ hm.le hμ.le (by norm_num)).mp (((whole_iff hN).mp h).trans ((whole_iff hN).mp h').symm)

/-! ### What it joins -/

/-- **The last horizon from the meeting scale.** With the lightest at `v² / M`, whole is `N = √(3/8π) (M / v²)²`. -/
theorem last_horizon {v M N : ℝ} (hv : 0 < v) (hM : 0 < M) (hN : 0 < N) :
    Whole (v ^ 2 / M) N ↔ N = Real.sqrt (3 / (8 * π)) * (M / v ^ 2) ^ 2 := by
  have hp := pi_pos
  have hq : (0 : ℝ) ≤ 3 / (8 * π) := by positivity
  have hx : 0 < (M / v ^ 2) ^ 2 := by positivity
  have hr : 0 ≤ Real.sqrt (3 / (8 * π)) * (M / v ^ 2) ^ 2 := by positivity
  rw [whole_iff hN]
  have e : (v ^ 2 / M) ^ 4 = 1 / ((M / v ^ 2) ^ 2) ^ 2 := by field_simp
  have f : rho N = 3 / (8 * π) / N ^ 2 := by rw [rho, div_div]
  rw [e, f, div_eq_div_iff (by positivity) (by positivity), one_mul]
  constructor
  · intro h
    refine (pow_left_inj₀ hN.le hr (by norm_num : (2 : ℕ) ≠ 0)).mp ?_
    rw [h, mul_pow, Real.sq_sqrt hq]
  · intro h; rw [h, mul_pow, Real.sq_sqrt hq]

/-- **The dark energy from the wider gap.** With the rule's masses `1`, `4`, `12 + 6 √3` over the lightest, whole is
the density being the square of the gap between the heaviest's and the lightest's squares over `251 + 144 √3`. -/
theorem from_gap {m N D : ℝ} (hN : 0 < N) (hD : D = ((12 + 6 * Real.sqrt 3) * m) ^ 2 - m ^ 2) :
    Whole m N ↔ rho N = (D / (251 + 144 * Real.sqrt 3)) ^ 2 := by
  have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hp : (0 : ℝ) < 251 + 144 * Real.sqrt 3 := by positivity
  have e : D / (251 + 144 * Real.sqrt 3) = m ^ 2 := by
    rw [hD, div_eq_iff hp.ne']; linear_combination 36 * m ^ 2 * h3
  rw [whole_iff hN, e, ← pow_mul]; exact eq_comm

/-- And from the narrower one: the square of the gap between the middle's and the lightest's squares over `15`. -/
theorem from_narrow_gap {m N D : ℝ} (hN : 0 < N) (hD : D = (4 * m) ^ 2 - m ^ 2) :
    Whole m N ↔ rho N = (D / 15) ^ 2 := by
  have e : D / 15 = m ^ 2 := by rw [hD]; ring
  rw [whole_iff hN, e, ← pow_mul]; exact eq_comm

/-- **The unit is what is measured.** With `c` things in each cell the fourth power is the density over `c`. -/
theorem unit_measured {c m N : ℝ} (hm : 0 < m) (hN : 0 < N) :
    c * (cells m N * m) = rho N * ball N ↔ c = rho N / m ^ 4 := by
  have hb := (ball_pos hN).ne'
  rw [cells, show c * (ball N * m ^ 3 * m) = c * m ^ 4 * ball N by ring, mul_left_inj' hb,
    eq_div_iff (by positivity)]

/-! ### Planted false forms: each must fail -/

/- PLANTED FALSE (must fail): whole is the third power of the mass.
theorem whole_iff_planted {m N : ℝ} (hN : 0 < N) : Whole m N ↔ m ^ 3 = rho N := by
  with_reducible exact whole_iff hN
-/

/- PLANTED FALSE (must fail): the vacuum turns once round, not by one unit.
theorem whole_iff_turn_planted {m N : ℝ} (hm : 0 < m) (hN : 0 < N) :
    Whole m N ↔ rho N * (1 / m) ^ 3 * (1 / m) = 2 * π := by
  with_reducible exact whole_iff_turn hm hN
-/

/- PLANTED FALSE (must fail): a heavier thing fits in the horizon as well.
theorem heavier_planted {m μ N : ℝ} (hm : 0 < m) (hN : 0 < N) (h : Whole m N) (hμ : m < μ) :
    ticks μ N < holds N := by
  with_reducible exact heavier hm hN h hμ
-/

/- PLANTED FALSE (must fail): the last horizon goes as the meeting scale itself.
theorem last_horizon_planted {v M N : ℝ} (hv : 0 < v) (hM : 0 < M) (hN : 0 < N) :
    Whole (v ^ 2 / M) N ↔ N = Real.sqrt (3 / (8 * π)) * (M / v ^ 2) := by
  with_reducible exact last_horizon hv hM hN
-/

/- PLANTED FALSE (must fail): the wider gap is the heaviest's square alone.
theorem from_gap_planted {m N D : ℝ} (hN : 0 < N) (hD : D = ((12 + 6 * Real.sqrt 3) * m) ^ 2 - m ^ 2) :
    Whole m N ↔ rho N = (D / (252 + 144 * Real.sqrt 3)) ^ 2 := by
  with_reducible exact from_gap hN hD
-/

end

end CIRISHolon.LastFill
