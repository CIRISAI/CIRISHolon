/-
# Light's own step on the links

`LinkStill.lean` proves that the ruled walk holds no step that turns a link, so light on the links stands still there,
and that a step of light's own has to read the links' field. This file builds such a step out of the library's two
moves of the links and proves what it does. Each square's angle is read with its two neighbours straight across, and
moves the counts on its four links. Each link's count is read with its two neighbours on its own line, and turns that
link's angle. The weight is `1 / 4` of the neighbours' mean and `3 / 4` of the thing itself. Light then goes exactly
one link a step along each axis, whatever the shape of the wave. The walk's links are half a cell long, so the step
taken twice a frame sends light one cell a frame.

## PROVED

1. THE STEP. `lightStep` is the library's `ampere` with the squares' read (`squaresRule`) and then its `faraday` with
   the links' read (`linksRule`). It keeps the charge at every site, with walkers there and without
   (`step_keepsGauss`, `step_div`). It passes the local transformation of sites and links (`step_gauge`), so it can
   stand anywhere between the walk's hops (`LinkField.keepsGauss_list`). It turns back (`lightPerm`).
2. LIGHT'S LAW, IN PLACES. Over three counts in a row each of the field's three parts obeys one wave equation, and
   beside it stands a part that reads the charge alone (`light_law`). Where no charge stands it is the wave equation
   alone (`light_law_free`). What makes it so is one identity of the two reads, `squares_links`, for every weight.
3. ONE LINK A STEP. A pulse of any shape goes one link a step along its axis, either way, and keeps its shape
   (`pulse_goes`, `pulse_run`, `any_shape`). Taken twice a frame, that is one cell a frame (`one_cell_a_frame`).
4. THE FRONT. Two states with the same charges whose links are the same within `n` links of a site on each axis have
   the same counts there after `n` steps (`front`).
5. LIGHT ON WAVES. On a wave every link's count goes by one law, whichever way the wave is turned (`wave_row`). For a
   turn `l` from link to link let `s` be the square of the sine of `l / 2` on each axis. Light turns by `w` a step
   with `sin (w / 2) ^ 2 = S1 - S2 + 3 / 4 S3`, the sums of the three `s` one, two and three at a time
   (`rate_quarter`). Each wave of light is written whole and turns by `w` a step for good (`light_wave`,
   `light_wave_run`), and it has two ways (`two_ways`).
6. NO WAVE GROWS BY A FACTOR. With the two reads' strengths one together, the weights that keep light steady are those
   between `1 / 4` and `1 / 2` (`steady_iff`); outside them some wave grows by a factor each step (`runs_away`). At
   the step's weight a count is after `n` steps at most its start and `n` times a fixed amount (`wave_even`), and on
   all waves but two kinds it stays within a fixed size for good (`wave_bounded`). THE GROWTH THERE IS is even. On a
   wave with half a turn a link on one axis and none on another light makes half a turn a step (`half_turn_iff`), and
   counts that start there with no angle beside them grow by the same amount each step (`wave_grows`). On the still
   wave the counts stand and the angles grow by the same amount each step (`still_wave`). The still wave is the one
   massless place (`one_still`, `rate_floor`).
7. NOTHING OUTRUNS IT. In every direction of space light's waves go at most one link a step: as a wave's turns change,
   light's turn changes by no more than their length (`speed_bound`).
8. WHY THIS WEIGHT. Links and squares read alone are steady only up to the strength `1 / 3`, so light goes at most `1
   / sqrt 3` of a link a step (`alone_steady`). No steady weight gives a faster light at any wave (`fastest`). At the
   weight `1 / 2` whole lines of waves stand (`half_stands`). BESIDE THE LIGHT THAT THE PRICE CAMPAIGNS WRITE IN BY
   HAND: on links a cell long the step's light is that one on every plane and below it off the planes
   (`written_above`). On the walk's own links it turns at least as far a frame as the one written in, at every wave of
   a cell's zone (`rounder`). It makes half a turn a step on lines of waves, and the one written in does so on whole
   faces (`written_half_turn`).
9. WHY THIS ONE OF ALL A SITE CAN READ. Let a site read its six links, and a cell its six faces, by any table that is
   alike under the three mirrors: it holds each axis's mean by itself and the differences by any table (`mirror_even`,
   `site_table`). ONE LINK A STEP ALONG EACH AXIS leaves one number in the means' weights, the strength (`along_axis`,
   `mean_weights`, `weights_out`). Three asks then leave one law. LIGHT'S TWO WAYS ALIKE: on a plane the way across is
   read by the squares' table and the way within by the links' (`way_across`, `way_within`), so they are alike exactly
   when the two tables hold one number there (`alike_iff`), and then three numbers, one a plane, fix one law for both
   ways at every wave (`one_law`, `two_tables`). STEADY: each number lies between `-2` and `-1` (`plane_steady_iff`).
   NOTHING FASTER: no such law is above the step's at any wave (`none_faster`), and it is the only one as fast
   (`fastest_is_one`). The step is the member with `-1` on each plane (`squares_middle`, `step_law`). The light
   written in by hand is no member (`written_not_a_read`).

## WHAT THIS DOES NOT GIVE

* That the walk takes the step. The ruled rule holds none of its own on the links (`LinkStill.lean`), and whether the
  walk has one is the research lead's to rule. Where in the frame its two turns stand is open too.
* The strength `k`, which is `e ^ 2`: one link a step fixes the product of the two reads' strengths at one, and no
  more.
* The electron's price with this light. The price on record is read with the light written in by hand.
* A read that reaches past a site's own links. Whether one holds the law that is written in by hand is open.
* Angles whose turns do not add: colour's three together and the weak pair's.

## RELATIONAL

The thing is the pair of a square's angle and a link's count, each moved by what it reads of the other. No link turns
by itself and no square is read alone: read alone, light is slow or runs away. The joint is the site and the cell,
where the reads of neighbours meet.

## CREDIT

An angle on each link and a count beside it, moved in turn: K. S. Yee (1966); on the links of a gauge theory, J. Kogut
and L. Susskind (1975). That such a step goes exactly one cell a step in one direction at its largest strength is
textbook (A. Taflove). CONVERGENT FINDINGS: a grid light that goes one cell a step along an axis by reading neighbours
in its curl, J. B. Cole (1997), A. Pukhov (1999), M. Karkkainen, E. Gjonaj, T. Lau and T. Weiland (2006), B. M. Cowan,
D. L. Bruhwiler, J. R. Cary, E. Cormier-Michel and C. G. R. Geddes (2013); the choice of such weights as a least
problem, A. Blinne and co-authors (2018). Light as a walk at each square, with charges on the links: N. Eon, G. Di
Molfetta, G. Magnifico and P. Arrighi (2023). What was read of each is in `conformance/unify/LIGHT_STEP_NOTE.md`,
"Credit".
-/
import Mathlib
import CIRISHolon.LinkJoin
import CIRISHolon.LinkLedger

namespace CIRISHolon.LightStep

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField CIRISHolon.LinkLedger CIRISHolon.LinkJoin

noncomputable section

/-! ## 1. The two reads, in places -/

section Places

variable {W : Type} [AddCommGroup W] [Module ℝ W]

/-- The axis that two axes leave. -/
def third (a b : Axis) : Axis := -(a + b)

theorem third_table : third 0 0 = 0 ∧ third 0 1 = 2 ∧ third 0 2 = 1 ∧ third 1 0 = 2 ∧ third 1 1 = 1 ∧ third 1 2 = 0
    ∧ third 2 0 = 1 ∧ third 2 1 = 0 ∧ third 2 2 = 2 := by decide

theorem third_swap (a b : Axis) : third b a = third a b := by revert a b; decide

/-- **The read of a line.** What stands at `x`, with `q / 2` of each of its two neighbours along `c`. -/
def along (q : ℝ) (c : Axis) (φ : Site → W) (x : Site) : W :=
  (1 - q) • φ x + (q / 2) • (φ (move c 1 x) + φ (move c (-1) x))

/-- The second difference along `c`. -/
def bend (c : Axis) (φ : Site → W) (x : Site) : W := φ (move c 1 x) + φ (move c (-1) x) - (2 : ℝ) • φ x

/-- **The angle round the square** at `x` with sides along `a` and `b`. -/
def around (u : Links W) (a b : Axis) (x : Site) : W := u a x + u b (move a 1 x) - u a (move b 1 x) - u b x

/-- What light's step does to a field that it moves: the three second differences, each read along the other two axes.
-/
def waveOp (q : ℝ) (φ : Site → W) (x : Site) : W := ∑ c : Axis, bend c (along q (c + 1) (along q (c + 2) φ)) x

/-- **The squares' read**, over the strength: each link gathers the squares through it, each square read with the two
straight across from it. -/
def squares (q : ℝ) (u : Links W) (a : Axis) (x : Site) : W :=
  ∑ b : Axis, dback b (along q (third a b) (around u a b)) x

/-- A site by its three moves from `x`. -/
def near (x : Site) (i j k : ℤ) : Site := ![x 0 + i, x 1 + j, x 2 + k]

theorem near_zero (x : Site) : x = near x 0 0 0 := by
  funext b; fin_cases b <;> simp [near]

theorem near_move0 (x : Site) (i j k n : ℤ) : move 0 n (near x i j k) = near x (i + n) j k := by
  funext b; fin_cases b <;> simp [near, move, add_assoc]

theorem near_move1 (x : Site) (i j k n : ℤ) : move 1 n (near x i j k) = near x i (j + n) k := by
  funext b; fin_cases b <;> simp [near, move, add_assoc]

theorem near_move2 (x : Site) (i j k n : ℤ) : move 2 n (near x i j k) = near x i j (k + n) := by
  funext b; fin_cases b <;> simp [near, move, add_assoc]

theorem near_at (x : Site) (i j k : ℤ) : near x i j k 0 = x 0 + i ∧ near x i j k 1 = x 1 + j ∧
    near x i j k 2 = x 2 + k :=
  ⟨rfl, rfl, rfl⟩

set_option maxHeartbeats 1600000 in
/-- **THE TWO READS TOGETHER.** The squares' read of the links' read of a field on the links is minus light's step on
each of its three parts, and a part that reads the charge alone. -/
theorem squares_links (q : ℝ) (E : Links W) (a : Axis) (x : Site) :
    squares q (fun c => along q c (E c)) a x
      = -waveOp q (E a) x
        + (along q (a + 1) (along q (a + 2) (divL E)) (move a 1 x)
          - along q (a + 1) (along q (a + 2) (divL E)) x) := by
  obtain ⟨t00, t01, t02, t10, t11, t12, t20, t21, t22⟩ := third_table
  rw [near_zero x]
  fin_cases a <;>
  · simp only [squares, waveOp, divL, dback, along, bend, around, t00, t01, t02, t10, t11, t12, t20, t21, t22,
      Fin.sum_univ_three, Fin.zero_eta, Fin.mk_one, Fin.reduceFinMk, Fin.isValue, zero_add, Fin.reduceAdd,
      near_move0, near_move1, near_move2, Int.reduceAdd, Int.reduceNeg]
    module

theorem along_add (q : ℝ) (c : Axis) (φ χ : Site → W) (x : Site) :
    along q c (fun y => φ y + χ y) x = along q c φ x + along q c χ x := by
  simp only [along]; module

theorem along_smul (q k : ℝ) (c : Axis) (φ : Site → W) (x : Site) :
    along q c (fun y => k • φ y) x = k • along q c φ x := by
  simp only [along]; module

theorem along_zero (q : ℝ) (c : Axis) (φ : Site → W) (h : ∀ y, φ y = 0) (x : Site) : along q c φ x = 0 := by
  simp only [along, h, add_zero, smul_zero]

theorem squares_add_smul (q k : ℝ) (u v : Links W) (a : Axis) (x : Site) :
    squares q (fun c y => u c y + k • v c y) a x = squares q u a x + k • squares q v a x := by
  simp only [squares, Finset.smul_sum, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  simp only [dback, along, around]
  module

/-! ## 2. The step on the library's links -/

variable {V : Type}

/-- The squares' read as a rule of the library's Ampère move. -/
def squaresRule (k q : ℝ) (σ : LState V W W) (a b : Axis) (x : Site) : W :=
  (-(k / 2)) • along q (third a b) (around σ.u a b) x

/-- The links' read as a rule of the library's Faraday move: each angle moves by `k` times what is read of its line.
-/
def linksRule (k q : ℝ) (σ : LState V W W) : Links W := fun a x => σ.u a x + k • along q a (σ.E a) x

/-- **LIGHT'S STEP**: the squares' read moves the counts, then the links' read moves the angles. `k` is `e ^ 2`. -/
def lightStep (k q : ℝ) (σ : LState V W W) : LState V W W :=
  faraday (linksRule k q) (ampere (squaresRule k⁻¹ q) σ)

theorem curl_squares (k q : ℝ) (σ : LState V W W) (a : Axis) (x : Site) :
    curlTerm (squaresRule k q σ) a x = -(k • squares q σ.u a x) := by
  simp only [curlTerm, squares, Finset.smul_sum, ← Finset.sum_neg_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  simp only [dback, squaresRule, third_swap a b, along, around, move_comm a b]
  module

theorem step_counts (k q : ℝ) (σ : LState V W W) (a : Axis) (x : Site) :
    (lightStep k q σ).E a x = σ.E a x - k⁻¹ • squares q σ.u a x := by
  show σ.E a x + curlTerm (squaresRule k⁻¹ q σ) a x = _
  rw [curl_squares, sub_eq_add_neg]

theorem step_angles (k q : ℝ) (σ : LState V W W) (a : Axis) (x : Site) :
    (lightStep k q σ).u a x = σ.u a x + k • along q a ((lightStep k q σ).E a) x := rfl

theorem step_walker (k q : ℝ) (σ : LState V W W) : (lightStep k q σ).ψ = σ.ψ := rfl

/-- **CHARGE IS KEPT**, at every site, with walkers there and without. -/
theorem step_keepsGauss (k q : ℝ) (f : V → W) : KeepsGauss f (lightStep k q : LState V W W → LState V W W) := by
  intro σ x
  have h1 := keepsGauss_ampere f (squaresRule (V := V) k⁻¹ q) σ x
  have h2 := keepsGauss_faraday f (linksRule (V := V) k q) (ampere (squaresRule k⁻¹ q) σ) x
  exact h2.trans h1

theorem step_div (k q : ℝ) (σ : LState V W W) (x : Site) : divL (lightStep k q σ).E x = divL σ.E x := by
  show divL (σ.E + curlTerm (squaresRule k⁻¹ q σ)) x = _
  rw [divL_add, divL_curl, add_zero]

omit [Module ℝ W] in
theorem around_gauge (g : Site → W) (u : Links W) (a b : Axis) (x : Site) :
    around (gaugeLinks g u) a b x = around u a b x := by
  simp only [around, gaugeLinks, move_comm b a]
  abel

/-- **THE STEP PASSES THE LOCAL TRANSFORMATION** of sites and links. -/
theorem step_gauge [AddCommGroup V] {S : Spin V} (c : Charge S W) (g : Site → W) (k q : ℝ) (σ : LState V W W) :
    lightStep k q (gaugeState c g σ) = gaugeState c g (lightStep k q σ) := by
  have h1 : ∀ τ : LState V W W, squaresRule k⁻¹ q (gaugeState c g τ) = squaresRule k⁻¹ q τ := by
    intro τ
    funext a b x
    have e : around (gaugeState c g τ).u a b = around τ.u a b := funext fun y => around_gauge g τ.u a b y
    simp only [squaresRule, e]
  have h2 : ∀ τ : LState V W W, linksRule k q (gaugeState c g τ) = gaugeLinks g (linksRule k q τ) := by
    intro τ
    funext a x
    show gaugeLinks g τ.u a x + k • along q a (τ.E a) x = _
    simp only [gaugeLinks, linksRule]
    abel
  show faraday (linksRule k q) (ampere (squaresRule k⁻¹ q) (gaugeState c g σ)) = _
  rw [ampere_gauge c g _ h1, faraday_gauge c g _ h2]
  rfl

/-- The step back: the angles first, then the counts. -/
def lightBack (k q : ℝ) (σ : LState V W W) : LState V W W :=
  ampere (squaresRule (-k⁻¹) q) (faraday (linksRule (-k) q) σ)

/-- **THE STEP TURNS BACK.** -/
def lightPerm (k q : ℝ) : Equiv.Perm (LState V W W) where
  toFun := lightStep k q
  invFun := lightBack k q
  left_inv σ := by
    have hu : (faraday (linksRule (-k) q) (lightStep k q σ)).u = σ.u := by
      funext a x
      show (lightStep k q σ).u a x + (-k) • along q a ((lightStep k q σ).E a) x = _
      rw [step_angles]; module
    have hE : (lightBack k q (lightStep k q σ)).E = σ.E := by
      funext a x
      show (lightStep k q σ).E a x
      + curlTerm (squaresRule (-k⁻¹) q (faraday (linksRule (-k) q) (lightStep k q σ))) a x = _
      rw [curl_squares, hu, step_counts]; module
    show (⟨(faraday (linksRule (-k) q) (lightStep k q σ)).u, (lightBack k q (lightStep k q σ)).E,
      σ.ψ⟩ : LState V W W) = σ
    rw [hu, hE]
  right_inv σ := by
    have hE : (lightStep k q (lightBack k q σ)).E = σ.E := by
      funext a x
      rw [step_counts]
      show (σ.E a x + curlTerm (squaresRule (-k⁻¹) q (faraday (linksRule (-k) q) σ)) a x) - k⁻¹ • squares q _ a x = _
      rw [curl_squares]
      show σ.E a x + -(-k⁻¹ • squares q (faraday (linksRule (-k) q) σ).u a x)
        - k⁻¹ • squares q (faraday (linksRule (-k) q) σ).u a x = _
      module
    have hu : (lightStep k q (lightBack k q σ)).u = σ.u := by
      funext a x
      rw [step_angles, hE]
      show (σ.u a x + (-k) • along q a (σ.E a) x) + k • along q a (σ.E a) x = _
      module
    show (⟨(lightStep k q (lightBack k q σ)).u, (lightStep k q (lightBack k q σ)).E, σ.ψ⟩ : LState V W W) = σ
    rw [hu, hE]

/-! ## 3. Light's law, in places -/

/-- **LIGHT'S LAW.** Over three counts in a row each part of the links' field obeys one wave equation, and beside it
stands a part that reads the charge alone. -/
theorem light_law (k q : ℝ) (hk : k ≠ 0) (σ : LState V W W) (a : Axis) (x : Site) :
    (lightStep k q (lightStep k q σ)).E a x + σ.E a x
      = (2 : ℝ) • (lightStep k q σ).E a x + waveOp q ((lightStep k q σ).E a) x
        - (along q (a + 1) (along q (a + 2) (divL σ.E)) (move a 1 x)
          - along q (a + 1) (along q (a + 2) (divL σ.E)) x) := by
  have h1 := step_counts k q (lightStep k q σ) a x
  have h0 := step_counts k q σ a x
  have hu : (lightStep k q σ).u = fun c y => σ.u c y + k • along q c ((lightStep k q σ).E c) y := rfl
  have hd : divL (lightStep k q σ).E = divL σ.E := funext (step_div k q σ)
  have h2 := squares_links q (lightStep k q σ).E a x
  rw [hu, squares_add_smul, smul_add, smul_smul, inv_mul_cancel₀ hk, one_smul, h2, hd] at h1
  have h3 : k⁻¹ • squares q σ.u a x = σ.E a x - (lightStep k q σ).E a x := by rw [h0]; abel
  rw [h3] at h1
  rw [h1]
  module

/-- **Where no charge stands**, light obeys the wave equation alone. -/
theorem light_law_free (k q : ℝ) (hk : k ≠ 0) (σ : LState V W W) (h : ∀ y, divL σ.E y = 0) (a : Axis) (x : Site) :
    (lightStep k q (lightStep k q σ)).E a x + σ.E a x
      = (2 : ℝ) • (lightStep k q σ).E a x + waveOp q ((lightStep k q σ).E a) x := by
  have z : ∀ y, along q (a + 1) (along q (a + 2) (divL σ.E)) y = 0 := along_zero q _ _ (along_zero q _ _ h)
  rw [light_law k q hk σ a x, z, z]
  module

/-! ## 4. One link a step -/

/-- **A pulse** along the axis `a` on the links of the axis `b`. Its angle is `k` times its shape `ψ`, and its count
is the fall of the shape on the way it goes, `s` links a step. -/
def pulse (k : ℝ) (a b : Axis) (s : ℤ) (ψ : ℤ → W) (φ : Site → V) : LState V W W :=
  ⟨fun c x => if c = b then k • ψ (x a) else 0, fun c x => if c = b then ψ (x a) - ψ (x a + s) else 0, φ⟩

/-- The squares' read of a pulse's angles is minus the second difference of its shape, on the links it lives on. -/
theorem squares_pulse (k q : ℝ) {a b : Axis} (h : a ≠ b) (s : ℤ) (ψ : ℤ → W) (φ : Site → V) (c : Axis) (x : Site) :
    squares q (pulse k a b s ψ φ).u c x
      = if c = b then k • ((2 : ℝ) • ψ (x a) - ψ (x a + 1) - ψ (x a + -1)) else 0 := by
  obtain ⟨t00, t01, t02, t10, t11, t12, t20, t21, t22⟩ := third_table
  rw [near_zero x]
  fin_cases a <;> fin_cases b <;> try exact absurd rfl h
  all_goals
    fin_cases c <;>
    · simp only [squares, dback, along, around, pulse, t00, t01, t02, t10, t11, t12, t20, t21, t22,
        Fin.sum_univ_three, Fin.zero_eta, Fin.mk_one, Fin.reduceFinMk, Fin.isValue, Fin.reduceEq, ite_true, ite_false,
        near_move0, near_move1, near_move2, near_at, zero_add, add_zero, Int.reduceAdd, Int.reduceNeg, add_assoc]
      module

/-- **ONE LINK A STEP.** A pulse of any shape goes one link a step along its axis, either way, and keeps its shape. -/
theorem pulse_goes (k q : ℝ) (hk : k ≠ 0) {a b : Axis} (h : a ≠ b) {s : ℤ} (hs : s = 1 ∨ s = -1) (ψ : ℤ → W)
    (φ : Site → V) :
    lightStep k q (pulse k a b s ψ φ) = pulse k a b s (fun m => ψ (m - s)) φ := by
  have hE : (lightStep k q (pulse k a b s ψ φ)).E = (pulse k a b s (fun m => ψ (m - s)) φ).E := by
    funext c x
    rw [step_counts, squares_pulse k q h]
    show (if c = b then ψ (x a) - ψ (x a + s) else 0) - _ = if c = b then ψ (x a - s) - ψ (x a + s - s) else 0
    by_cases hc : c = b
    · simp only [hc, ite_true, smul_smul, inv_mul_cancel₀ hk, one_smul, add_sub_cancel_right]
      rcases hs with rfl | rfl
      · simp only [sub_eq_add_neg]; module
      · simp only [sub_neg_eq_add]; module
    · simp only [hc, ite_false, smul_zero, sub_zero]
  have hu : (lightStep k q (pulse k a b s ψ φ)).u = (pulse k a b s (fun m => ψ (m - s)) φ).u := by
    funext c x
    rw [step_angles, hE]
    show (if c = b then k • ψ (x a) else 0) + k • along q c
      (fun y => if c = b then ψ (y a - s) - ψ (y a + s - s) else 0) x = if c = b then k • ψ (x a - s) else 0
    by_cases hc : c = b
    · subst hc
      simp only [ite_true, along, move_off c _ x a h, add_sub_cancel_right]
      module
    · simp only [hc, ite_false, along, smul_zero, add_zero]
  show (⟨(lightStep k q (pulse k a b s ψ φ)).u, (lightStep k q (pulse k a b s ψ φ)).E, φ⟩ : LState V W W) = _
  rw [hu, hE]; rfl

/-- After `n` steps the pulse has gone `n` links. -/
theorem pulse_run (k q : ℝ) (hk : k ≠ 0) {a b : Axis} (h : a ≠ b) {s : ℤ} (hs : s = 1 ∨ s = -1) (φ : Site → V) :
    ∀ (n : ℕ) (ψ : ℤ → W),
      (lightStep k q)^[n] (pulse k a b s ψ φ) = pulse k a b s (fun m => ψ (m - n * s)) φ
  | 0, ψ => by simp
  | n + 1, ψ => by
    rw [Function.iterate_succ_apply, pulse_goes k q hk h hs, pulse_run k q hk h hs φ n]
    congr 1
    funext m
    congr 1
    push_cast
    ring

/-- **ONE CELL A FRAME.** A cell is two links long (`StraightLine.Site` counts half-cells). With the step taken twice
a frame a pulse of any shape has gone `n` cells after `n` frames. -/
theorem one_cell_a_frame (k q : ℝ) (hk : k ≠ 0) {a b : Axis} (h : a ≠ b) {s : ℤ} (hs : s = 1 ∨ s = -1)
    (φ : Site → V) (n : ℕ) (ψ : ℤ → W) :
    (fun σ => lightStep k q (lightStep k q σ))^[n] (pulse k a b s ψ φ)
      = pulse k a b s (fun m => ψ (m - 2 * (n * s))) φ := by
  have e : (fun σ : LState V W W => lightStep k q (lightStep k q σ)) = (lightStep k q)^[2] := by
    funext σ; rfl
  rw [e, ← Function.iterate_mul, pulse_run k q hk h hs φ (2 * n) ψ]
  congr 1
  funext m
  congr 1
  push_cast
  ring

omit [Module ℝ W] in
/-- **Any shape.** Every table of counts along a line is the fall of a shape. -/
theorem any_shape (e : ℤ → W) : ∃ ψ : ℤ → W, ∀ m, e m = ψ m - ψ (m + 1) := by
  refine ⟨fun m => if 0 ≤ m then -∑ i ∈ Finset.range m.toNat, e i
    else ∑ i ∈ Finset.range (-m).toNat, e (-(i + 1)), fun m => ?_⟩
  rcases lt_trichotomy m (-1) with h | h | h
  · have h1 : ¬ 0 ≤ m := by omega
    have h2 : ¬ 0 ≤ m + 1 := by omega
    have h3 : (-m).toNat = (-(m + 1)).toNat + 1 := by omega
    have h4 : -(((-(m + 1)).toNat : ℤ) + 1) = m := by omega
    simp only [h1, h2, ite_false, h3, Finset.sum_range_succ, h4, add_sub_cancel_left]
  · subst h; simp
  · have h1 : 0 ≤ m := by omega
    have h2 : 0 ≤ m + 1 := by omega
    have h3 : (m + 1).toNat = m.toNat + 1 := by omega
    have h4 : ((m.toNat : ℕ) : ℤ) = m := by omega
    simp only [h1, h2, ite_true, h3, Finset.sum_range_succ, h4]
    abel

/-! ## 5. The front -/

/-- `y` lies within `n` links of `x` on each axis. -/
def Near (n : ℕ) (x y : Site) : Prop := ∀ c : Axis, |y c - x c| ≤ n

theorem Near.refl (n : ℕ) (x : Site) : Near n x x := fun c => by simp

theorem Near.trans {m n : ℕ} {x y z : Site} (h : Near m x y) (h' : Near n y z) : Near (m + n) x z := fun c => by
  have h1 := abs_le.mp (h c)
  have h2 := abs_le.mp (h' c)
  rw [abs_le]
  push_cast
  constructor <;> linarith

theorem near_near {n : ℕ} (x : Site) {i j k : ℤ} (hi : |i| ≤ n) (hj : |j| ≤ n) (hk : |k| ≤ n) : Near n x
    (near x i j k) := by
  intro c
  fin_cases c
  · simpa [near] using hi
  · simpa [near] using hj
  · simpa [near] using hk

/-- A square with both its sides along one axis has no angle round it. -/
theorem along_self (q : ℝ) (u : Links W) (a : Axis) (x : Site) : along q (third a a) (around u a a) x = 0 :=
  along_zero q _ _ (fun y => by simp only [around]; abel) x

/-- The squares' read at a link looks no further than one link on each axis. -/
theorem squares_reads (q : ℝ) (u v : Links W) (a : Axis) (x : Site) (h : ∀ b y, Near 1 x y → u b y = v b y) :
    squares q u a x = squares q v a x := by
  obtain ⟨t00, t01, t02, t10, t11, t12, t20, t21, t22⟩ := third_table
  have H : ∀ b : Axis, ∀ i j k : ℤ, |i| ≤ 1 → |j| ≤ 1 → |k| ≤ 1 → u b (near x i j k) = v b (near x i j k) :=
    fun b i j k hi hj hk => h b _ (near_near x (by exact_mod_cast hi) (by exact_mod_cast hj) (by exact_mod_cast hk))
  rw [near_zero x]
  fin_cases a <;>
  · simp only [squares, dback, Fin.sum_univ_three, Fin.zero_eta, Fin.mk_one, Fin.reduceFinMk, Fin.isValue, along_self]
    simp only [along, around, t01, t02, t10, t12, t20, t21, Fin.isValue, near_move0, near_move1, near_move2, zero_add,
      Int.reduceAdd, Int.reduceNeg]
    simp (discharger := decide) only [H]

/-- Light's wave operator looks no further than one link on each axis. -/
theorem waveOp_reads (q : ℝ) (φ χ : Site → W) (x : Site) (h : ∀ y, Near 1 x y → φ y = χ y) :
    waveOp q φ x = waveOp q χ x := by
  have H : ∀ i j k : ℤ, |i| ≤ 1 → |j| ≤ 1 → |k| ≤ 1 → φ (near x i j k) = χ (near x i j k) :=
    fun i j k hi hj hk => h _ (near_near x (by exact_mod_cast hi) (by exact_mod_cast hj) (by exact_mod_cast hk))
  rw [near_zero x]
  simp only [waveOp, along, bend, Fin.sum_univ_three, Fin.isValue, near_move0, near_move1, near_move2, zero_add,
    Fin.reduceAdd, Int.reduceNeg]
  simp (discharger := decide) only [H]

/-- **THE FRONT.** Two states with the same charges whose links are the same within `n` links of a site, on each axis,
have the same counts there after `n` steps. -/
theorem front (k q : ℝ) (hk : k ≠ 0) (σ τ : LState V W W) (hc : ∀ y, divL σ.E y = divL τ.E y) :
    ∀ (n : ℕ) (x : Site), (∀ b y, Near n x y → σ.E b y = τ.E b y ∧ σ.u b y = τ.u b y) →
      ∀ a, ((lightStep k q)^[n] σ).E a x = ((lightStep k q)^[n] τ).E a x := by
  have hd : ∀ (ρ : LState V W W) (n : ℕ) (y : Site), divL ((lightStep k q)^[n] ρ).E y = divL ρ.E y := by
    intro ρ n
    induction n with
    | zero => intro y; rfl
    | succ n ih => intro y; rw [Function.iterate_succ_apply', step_div, ih]
  have key : ∀ n : ℕ, (∀ x : Site, (∀ b y, Near n x y → σ.E b y = τ.E b y ∧ σ.u b y = τ.u b y) →
        ∀ a, ((lightStep k q)^[n] σ).E a x = ((lightStep k q)^[n] τ).E a x)
      ∧ (∀ x : Site, (∀ b y, Near (n + 1) x y → σ.E b y = τ.E b y ∧ σ.u b y = τ.u b y) →
        ∀ a, ((lightStep k q)^[n + 1] σ).E a x = ((lightStep k q)^[n + 1] τ).E a x) := by
    intro n
    induction n with
    | zero =>
      refine ⟨fun x h a => (h a x (Near.refl 0 x)).1, fun x h a => ?_⟩
      show (lightStep k q σ).E a x = (lightStep k q τ).E a x
      rw [step_counts, step_counts, (h a x (Near.refl _ x)).1, squares_reads q σ.u τ.u a x fun b y hy => (h b y hy).2]
    | succ n ih =>
      refine ⟨ih.2, fun x h a => ?_⟩
      have e : ∀ ρ : LState V W W, ((lightStep k q)^[n + 1 + 1] ρ).E a x
          = (2 : ℝ) • ((lightStep k q)^[n + 1] ρ).E a x + waveOp q (((lightStep k q)^[n + 1] ρ).E a) x
            - (along q (a + 1) (along q (a + 2) (divL ρ.E)) (move a 1 x)
              - along q (a + 1) (along q (a + 2) (divL ρ.E)) x) - ((lightStep k q)^[n] ρ).E a x := by
        intro ρ
        have l := light_law k q hk ((lightStep k q)^[n] ρ) a x
        have dd : divL ((lightStep k q)^[n] ρ).E = divL ρ.E := funext (hd ρ n)
        rw [dd] at l
        rw [Function.iterate_succ_apply', Function.iterate_succ_apply']
        rw [← l]
        abel
      have hdd : divL σ.E = divL τ.E := funext hc
      have near_one : ∀ y, Near 1 x y → ∀ b, ((lightStep k q)^[n + 1] σ).E b y = ((lightStep k q)^[n + 1] τ).E b y := by
        intro y hy b
        refine ih.2 y (fun b' z hz => h b' z ?_) b
        have t := hy.trans hz
        rwa [show 1 + (n + 1) = n + 1 + 1 by ring] at t
      have back : ((lightStep k q)^[n] σ).E a x = ((lightStep k q)^[n] τ).E a x := by
        refine ih.1 x (fun b' z hz => h b' z fun c => (hz c).trans ?_) a
        push_cast; linarith
      rw [e σ, e τ, hdd, near_one x (Near.refl 1 x) a, back,
        waveOp_reads q _ _ x fun y hy => near_one y hy a]
  exact fun n => (key n).1

end Places

/-! ## 6. Light's law on waves -/

section Waves

/-- A wave that turns by `l c` from link to link along the axis `c`. -/
def plane (l : Axis → ℝ) (x : Site) : ℂ := Complex.exp (Complex.I * (l 0 * x 0 + l 1 * x 1 + l 2 * x 2))

/-- How far a wave is from standing still along an axis: the square of the sine of half its turn. -/
def half (l : Axis → ℝ) (c : Axis) : ℝ := Real.sin (l c / 2) ^ 2

/-- What the read of a line leaves of a wave. -/
def keep (q s : ℝ) : ℝ := 1 - 2 * q * s

/-- **Light's rate**: the square of the sine of half the turn that light makes in a step. -/
def rate (q : ℝ) (s : Axis → ℝ) : ℝ :=
  s 0 * keep q (s 1) * keep q (s 2) + s 1 * keep q (s 2) * keep q (s 0) + s 2 * keep q (s 0) * keep q (s 1)

theorem rate_expand (q : ℝ) (s : Axis → ℝ) :
    rate q s = s 0 + s 1 + s 2 - 4 * q * (s 0 * s 1 + s 0 * s 2 + s 1 * s 2) + 12 * q ^ 2 * (s 0 * s 1 * s 2) := by
  simp only [rate, keep]; ring

/-- At the weight `1 / 4`. -/
theorem rate_quarter (s : Axis → ℝ) :
    rate (1 / 4) s = s 0 + s 1 + s 2 - (s 0 * s 1 + s 0 * s 2 + s 1 * s 2) + 3 / 4 * (s 0 * s 1 * s 2) := by
  rw [rate_expand]; ring

theorem plane_move (l : Axis → ℝ) (c : Axis) (n : ℤ) (x : Site) :
    plane l (move c n x) = Complex.exp (Complex.I * (l c * n)) * plane l x := by
  simp only [plane, ← Complex.exp_add]
  congr 1
  fin_cases c <;> simp [move] <;> ring

theorem both_sides (l : Axis → ℝ) (c : Axis) :
    Complex.exp (Complex.I * (l c * ((1 : ℤ) : ℂ))) + Complex.exp (Complex.I * (l c * ((-1 : ℤ) : ℂ)))
      = ((2 - 4 * half l c : ℝ) : ℂ) := by
  have h : (2 - 4 * half l c : ℝ) = 2 * Real.cos (l c) := by
    have := Real.cos_sq' (l c / 2)
    have e : Real.cos (l c) = 2 * Real.cos (l c / 2) ^ 2 - 1 := by rw [← Real.cos_two_mul]; congr 1; ring
    rw [e, this, half]; ring
  rw [h]
  push_cast
  rw [Complex.two_cos]
  congr 1 <;> congr 1 <;> ring

theorem along_plane (q : ℝ) (l : Axis → ℝ) (c : Axis) (z : ℂ) :
    along q c (fun y => plane l y * z) = fun y => plane l y * ((keep q (half l c) : ℂ) * z) := by
  funext x
  simp only [along, plane_move, Complex.real_smul]
  have h := both_sides l c
  rw [show Complex.exp (Complex.I * (l c * ((1 : ℤ) : ℂ))) * plane l x * z
      + Complex.exp (Complex.I * (l c * ((-1 : ℤ) : ℂ))) * plane l x * z
      = (Complex.exp (Complex.I * (l c * ((1 : ℤ) : ℂ))) + Complex.exp (Complex.I * (l c * ((-1 : ℤ) : ℂ))))
        * (plane l x * z) by ring, h]
  simp only [keep]
  push_cast
  ring

theorem bend_plane (l : Axis → ℝ) (c : Axis) (z : ℂ) (x : Site) :
    bend c (fun y => plane l y * z) x = plane l x * (-(4 * half l c : ℝ) * z) := by
  simp only [bend, plane_move, Complex.real_smul]
  have h := both_sides l c
  rw [show Complex.exp (Complex.I * (l c * ((1 : ℤ) : ℂ))) * plane l x * z
      + Complex.exp (Complex.I * (l c * ((-1 : ℤ) : ℂ))) * plane l x * z
      = (Complex.exp (Complex.I * (l c * ((1 : ℤ) : ℂ))) + Complex.exp (Complex.I * (l c * ((-1 : ℤ) : ℂ))))
        * (plane l x * z) by ring, h]
  push_cast
  ring

/-- **Light's wave operator on a wave** is minus four times the rate. -/
theorem waveOp_plane (q : ℝ) (l : Axis → ℝ) (z : ℂ) (x : Site) :
    waveOp q (fun y => plane l y * z) x = -((4 * rate q (half l) : ℝ) : ℂ) * (plane l x * z) := by
  simp only [waveOp, along_plane, bend_plane, Fin.sum_univ_three, Fin.isValue, zero_add, Fin.reduceAdd, rate]
  push_cast
  ring

/-- A field on the sites that is one wave. -/
def OnWave (l : Axis → ℝ) (φ : Site → ℂ) : Prop := ∃ z : ℂ, φ = fun x => plane l x * z

theorem OnWave.add {l : Axis → ℝ} {φ χ : Site → ℂ} (h : OnWave l φ) (h' : OnWave l χ) : OnWave l
    (fun x => φ x + χ x) := by
  obtain ⟨z, rfl⟩ := h; obtain ⟨w, rfl⟩ := h'
  exact ⟨z + w, funext fun x => by ring⟩

theorem OnWave.sub {l : Axis → ℝ} {φ χ : Site → ℂ} (h : OnWave l φ) (h' : OnWave l χ) : OnWave l
    (fun x => φ x - χ x) := by
  obtain ⟨z, rfl⟩ := h; obtain ⟨w, rfl⟩ := h'
  exact ⟨z - w, funext fun x => by ring⟩

theorem OnWave.smul {l : Axis → ℝ} {φ : Site → ℂ} (h : OnWave l φ) (k : ℝ) : OnWave l (fun x => k • φ x) := by
  obtain ⟨z, rfl⟩ := h
  exact ⟨k * z, funext fun x => by simp only [Complex.real_smul]; ring⟩

theorem OnWave.moved {l : Axis → ℝ} {φ : Site → ℂ} (h : OnWave l φ) (c : Axis) (n : ℤ) :
    OnWave l (fun x => φ (move c n x)) := by
  obtain ⟨z, rfl⟩ := h
  exact ⟨Complex.exp (Complex.I * (l c * n)) * z, funext fun x => by
    show plane l (move c n x) * z = _
    rw [plane_move]; ring⟩

theorem OnWave.along {l : Axis → ℝ} {φ : Site → ℂ} (h : OnWave l φ) (q : ℝ) (c : Axis) : OnWave l (along q c φ) :=
  (h.smul (1 - q)).add (((h.moved c 1).add (h.moved c (-1))).smul (q / 2))

theorem OnWave.squares {l : Axis → ℝ} {u : Links ℂ} (h : ∀ b, OnWave l (u b)) (q : ℝ) (a : Axis) :
    OnWave l (squares q u a) := by
  have t : ∀ b, OnWave l (dback b (LightStep.along q (third a b) (around u a b))) := fun b => by
    have r : OnWave l (around u a b) := (((h a).add ((h b).moved a 1)).sub ((h a).moved b 1)).sub (h b)
    have r' := r.along q (third a b)
    exact r'.sub (r'.moved b (-1))
  have e : LightStep.squares q u a = fun x => (dback 0 (LightStep.along q (third a 0) (around u a 0)) x
      + dback 1 (LightStep.along q (third a 1) (around u a 1)) x) +
      dback 2 (LightStep.along q (third a 2) (around u a 2)) x := by
    funext x; simp only [LightStep.squares, Fin.sum_univ_three]
  rw [e]
  exact ((t 0).add (t 1)).add (t 2)

variable {V : Type}

/-- A state whose links hold one wave. -/
def WaveState (l : Axis → ℝ) (σ : LState V ℂ ℂ) : Prop := ∀ b, OnWave l (σ.E b) ∧ OnWave l (σ.u b)

/-- The step keeps a wave a wave. -/
theorem step_wave (k q : ℝ) {l : Axis → ℝ} {σ : LState V ℂ ℂ} (h : WaveState l σ) : WaveState l
    (lightStep k q σ) := by
  have hE : ∀ b, OnWave l ((lightStep k q σ).E b) := fun b => by
    have e : (lightStep k q σ).E b = fun x => σ.E b x - k⁻¹ • squares q σ.u b x := funext (step_counts k q σ b)
    rw [e]
    exact (h b).1.sub ((OnWave.squares (fun c => (h c).2) q b).smul k⁻¹)
  refine fun b => ⟨hE b, ?_⟩
  have e : (lightStep k q σ).u b = fun x => σ.u b x + k • along q b ((lightStep k q σ).E b) x :=
    funext (step_angles k q σ b)
  rw [e]
  exact (h b).2.add (((hE b).along q b).smul k)

/-- A row of numbers, one a step, that obeys light's law at the rate `y`. -/
def Row (y : ℝ) (f : ℕ → ℂ) : Prop := ∀ n, f (n + 2) + f n = ((2 - 4 * y : ℝ) : ℂ) * f (n + 1)

/-- **LIGHT'S LAW ON A WAVE.** Where no charge stands, every link's count goes by one law, whichever way the wave is
turned: both ways of light are alike. -/
theorem wave_row (k q : ℝ) (hk : k ≠ 0) {l : Axis → ℝ} {σ : LState V ℂ ℂ} (h : WaveState l σ)
    (hc : ∀ y, divL σ.E y = 0) (a : Axis) (x : Site) :
    Row (rate q (half l)) (fun n => ((lightStep k q)^[n] σ).E a x) := by
  have hw : ∀ n, WaveState l ((lightStep k q)^[n] σ) ∧ ∀ y, divL ((lightStep k q)^[n] σ).E y = 0 := by
    intro n
    induction n with
    | zero => exact ⟨h, hc⟩
    | succ n ih =>
      rw [Function.iterate_succ_apply']
      exact ⟨step_wave k q ih.1, fun y => by rw [step_div, ih.2]⟩
  intro n
  have e := light_law_free k q hk ((lightStep k q)^[n] σ) (hw n).2 a x
  have hw1 := (hw (n + 1)).1 a
  simp only [Function.iterate_succ_apply'] at hw1 ⊢
  obtain ⟨z, hz⟩ := hw1.1
  rw [e, hz, waveOp_plane]
  simp only [Complex.real_smul]
  push_cast
  ring

/-! ## 7. How a row goes -/

/-- **A whole turn in between.** At a rate between 0 and 1 there is a turn `w` whose half has that sine, and the row
that turns by `w` a step obeys the law. -/
theorem turns (w : ℝ) (z : ℂ) : Row (Real.sin (w / 2) ^ 2) (fun n => Complex.exp (Complex.I * (n * w)) * z) := by
  intro n
  have h : (2 - 4 * Real.sin (w / 2) ^ 2 : ℝ) = 2 * Real.cos w := by
    have e : Real.cos w = 2 * Real.cos (w / 2) ^ 2 - 1 := by rw [← Real.cos_two_mul]; congr 1; ring
    rw [e, Real.cos_sq']; ring
  rw [h]
  push_cast
  rw [Complex.two_cos]
  have e1 : Complex.exp (Complex.I * ((n + 2) * w))
      = Complex.exp (w * Complex.I) * Complex.exp (Complex.I * ((n + 1) * w)) := by
    rw [← Complex.exp_add]; congr 1; ring
  have e2 : Complex.exp (Complex.I * (n * w))
      = Complex.exp (-w * Complex.I) * Complex.exp (Complex.I * ((n + 1) * w)) := by
    rw [← Complex.exp_add]; congr 1; ring
  rw [e1, e2]
  ring

theorem turn_exists {y : ℝ} (h0 : 0 ≤ y) (h1 : y ≤ 1) : ∃ w : ℝ, 0 ≤ w ∧ w ≤ Real.pi ∧ Real.sin (w / 2) ^ 2 = y := by
  have hs0 : 0 ≤ √y := Real.sqrt_nonneg y
  have hs1 : √y ≤ 1 := Real.sqrt_le_one.mpr h1
  refine ⟨2 * Real.arcsin √y, by linarith [Real.arcsin_nonneg.mpr hs0], by linarith [Real.arcsin_le_pi_div_two √y],
    ?_⟩
  rw [mul_div_cancel_left₀ _ two_ne_zero, Real.sin_arcsin (by linarith) hs1, Real.sq_sqrt h0]

/-- The number a row turns by is of size one. -/
theorem row_gap {y w : ℝ} (hw : Real.sin (w / 2) ^ 2 = y) {f : ℕ → ℂ} (hf : Row y f) (n : ℕ) :
    f (n + 1) - Complex.exp (Complex.I * w) * f n
      = Complex.exp (-(Complex.I * w)) ^ n * (f 1 - Complex.exp (Complex.I * w) * f 0) := by
  have h : ((2 - 4 * y : ℝ) : ℂ) = Complex.exp (Complex.I * w) + Complex.exp (-(Complex.I * w)) := by
    have e : (2 - 4 * y : ℝ) = 2 * Real.cos w := by
      have e : Real.cos w = 2 * Real.cos (w / 2) ^ 2 - 1 := by rw [← Real.cos_two_mul]; congr 1; ring
      rw [e, Real.cos_sq', hw]; ring
    rw [e]; push_cast; rw [Complex.two_cos]
    congr 1 <;> congr 1 <;> ring
  have hp : Complex.exp (Complex.I * w) * Complex.exp (-(Complex.I * w)) = 1 := by rw [← Complex.exp_add]; simp
  induction n with
  | zero => simp
  | succ n ih =>
    have e := hf n
    rw [h] at e
    rw [pow_succ]
    linear_combination e + f n * hp + Complex.exp (-(Complex.I * w)) * ih

/-- **NO WAVE GROWS BY A FACTOR.** At a rate between 0 and 1 a row is after `n` steps at most its start and `n` times
a fixed amount. -/
theorem at_most_even {y : ℝ} (h0 : 0 ≤ y) (h1 : y ≤ 1) {f : ℕ → ℂ} (hf : Row y f) (n : ℕ) :
    ‖f n‖ ≤ ‖f 0‖ + n * (‖f 1‖ + ‖f 0‖) := by
  obtain ⟨w, -, -, hw⟩ := turn_exists h0 h1
  have hz : ‖Complex.exp (Complex.I * w)‖ = 1 := by rw [mul_comm]; exact Complex.norm_exp_ofReal_mul_I w
  have hz' : ‖Complex.exp (-(Complex.I * w))‖ = 1 := by
    rw [show -(Complex.I * (w : ℂ)) = ((-w : ℝ) : ℂ) * Complex.I by push_cast; ring]
    exact Complex.norm_exp_ofReal_mul_I _
  have hg : ‖f 1 - Complex.exp (Complex.I * w) * f 0‖ ≤ ‖f 1‖ + ‖f 0‖ := by
    refine (norm_sub_le _ _).trans ?_
    rw [norm_mul, hz, one_mul]
  induction n with
  | zero => simp
  | succ n ih =>
    have e : f (n + 1) = Complex.exp (Complex.I * w) * f n
        + Complex.exp (-(Complex.I * w)) ^ n * (f 1 - Complex.exp (Complex.I * w) * f 0) := by
      rw [← row_gap hw hf n]; ring
    rw [e]
    refine (norm_add_le _ _).trans ?_
    rw [norm_mul, norm_mul, norm_pow, hz, hz', one_pow, one_mul, one_mul]
    push_cast
    linarith

/-- **Strictly between, a row stays within a fixed size for good.** -/
theorem bounded_between {y : ℝ} (h0 : 0 < y) (h1 : y < 1) {f : ℕ → ℂ} (hf : Row y f) : ∃ C : ℝ, ∀ n, ‖f n‖ ≤ C := by
  obtain ⟨w, hw0, hwp, hw⟩ := turn_exists h0.le h1.le
  have hw' : Real.sin (-w / 2) ^ 2 = y := by rw [neg_div, Real.sin_neg, neg_sq, hw]
  have hz : ‖Complex.exp (-(Complex.I * w))‖ = 1 := by
    rw [show -(Complex.I * (w : ℂ)) = ((-w : ℝ) : ℂ) * Complex.I by push_cast; ring]
    exact Complex.norm_exp_ofReal_mul_I _
  have hz' : ‖Complex.exp (Complex.I * w)‖ = 1 := by rw [mul_comm]; exact Complex.norm_exp_ofReal_mul_I w
  have hne : Complex.exp (-(Complex.I * w)) - Complex.exp (Complex.I * w) ≠ 0 := by
    have hs : Real.sin w ≠ 0 := by
      have e : Real.sin w = 2 * Real.sin (w / 2) * Real.cos (w / 2) := by rw [← Real.sin_two_mul]; congr 1; ring
      rw [e]
      have a1 : Real.sin (w / 2) ≠ 0 := fun h => by rw [h] at hw; norm_num at hw; linarith
      have a2 : Real.cos (w / 2) ≠ 0 := fun h => by
        have := Real.sin_sq_add_cos_sq (w / 2); rw [h, hw] at this; norm_num at this; linarith
      positivity
    have e : Complex.exp (-(Complex.I * w)) - Complex.exp (Complex.I * w) = -(2 * Complex.I * (Real.sin w : ℂ)) := by
      rw [mul_comm Complex.I (w : ℂ), Complex.exp_mul_I, ← neg_mul, ← Complex.ofReal_neg, Complex.exp_mul_I]
      push_cast
      rw [Complex.cos_neg, Complex.sin_neg]
      ring
    rw [e]
    exact neg_ne_zero.mpr (mul_ne_zero (mul_ne_zero two_ne_zero Complex.I_ne_zero) (Complex.ofReal_ne_zero.mpr hs))
  refine ⟨(‖f 1 - Complex.exp (Complex.I * w) * f 0‖ + ‖f 1 - Complex.exp (Complex.I * (-w : ℝ)) * f 0‖)
    / ‖Complex.exp (-(Complex.I * w)) - Complex.exp (Complex.I * w)‖, fun n => ?_⟩
  rw [le_div_iff₀ (norm_pos_iff.mpr hne), ← norm_mul]
  have g1 := row_gap hw hf n
  have g2 := row_gap hw' hf n
  have e3 : Complex.exp (Complex.I * ((-w : ℝ) : ℂ)) = Complex.exp (-(Complex.I * w)) := by push_cast; congr 1; ring
  have e4 : Complex.exp (-(Complex.I * ((-w : ℝ) : ℂ))) = Complex.exp (Complex.I * w) := by push_cast; congr 1; ring
  rw [e3, e4] at g2
  have e : f n * (Complex.exp (-(Complex.I * w)) - Complex.exp (Complex.I * w))
      = Complex.exp (-(Complex.I * w)) ^ n * (f 1 - Complex.exp (Complex.I * w) * f 0)
        - Complex.exp (Complex.I * w) ^ n * (f 1 - Complex.exp (-(Complex.I * w)) * f 0) := by
    rw [← g1, ← g2]; ring
  rw [e, e3]
  refine (norm_sub_le _ _).trans ?_
  rw [norm_mul, norm_mul, norm_pow, norm_pow, hz, hz', one_pow, one_mul, one_mul]

/-- **Outside, a row runs away by a factor.** -/
theorem runs_away {y : ℝ} (h : y < 0 ∨ 1 < y) : ∃ r : ℝ, 1 < |r| ∧ Row y (fun n => ((r ^ n : ℝ) : ℂ)) := by
  have key : ∀ b : ℝ, 1 < |b| → ∃ r : ℝ, 1 < |r| ∧ r ^ 2 + 1 = 2 * b * r := by
    intro b hb
    have hb2 : 1 < b ^ 2 := by rw [← sq_abs]; nlinarith [abs_nonneg b]
    have hs := Real.sq_sqrt (show 0 ≤ b ^ 2 - 1 by linarith)
    have hp : 0 < √(b ^ 2 - 1) := Real.sqrt_pos.mpr (by linarith)
    rcases le_or_gt 0 b with h | h
    · rw [abs_of_nonneg h] at hb
      refine ⟨b + √(b ^ 2 - 1), ?_, by nlinarith⟩
      rw [abs_of_pos (by linarith)]; linarith
    · rw [abs_of_neg h] at hb
      refine ⟨b - √(b ^ 2 - 1), ?_, by nlinarith⟩
      rw [abs_of_neg (by linarith)]; linarith
  have hb : 1 < |1 - 2 * y| := by
    rcases h with h | h
    · rw [abs_of_pos (by linarith)]; linarith
    · rw [abs_of_neg (by linarith)]; linarith
  obtain ⟨r, hr, e⟩ := key _ hb
  refine ⟨r, hr, fun n => ?_⟩
  have e' : r ^ (n + 2) + r ^ n = (2 - 4 * y) * r ^ (n + 1) := by
    linear_combination r ^ n * e
  show ((r ^ (n + 2) : ℝ) : ℂ) + ((r ^ n : ℝ) : ℂ) = ((2 - 4 * y : ℝ) : ℂ) * ((r ^ (n + 1) : ℝ) : ℂ)
  exact_mod_cast e'

/-- **The one growth there is.** On a wave where light makes half a turn a step, counts that stand alone, with no
angle beside them, grow by the same amount each step. -/
theorem even_growth {f : ℕ → ℂ} (hf : Row 1 f) (h : f 1 = f 0) : ∀ n : ℕ, f n = (-1) ^ n * (1 - 2 * n) * f 0 := by
  have key : ∀ n : ℕ, f n = (-1) ^ n * (1 - 2 * n) * f 0
      ∧ f (n + 1) = (-1) ^ (n + 1) * (1 - 2 * ((n : ℂ) + 1)) * f 0 := by
    intro n
    induction n with
    | zero => exact ⟨by simp, by rw [zero_add, h]; push_cast; ring⟩
    | succ n ih =>
      refine ⟨by rw [ih.2]; push_cast; ring, ?_⟩
      have e := hf n
      have e' : f (n + 1 + 1) = ((2 - 4 * 1 : ℝ) : ℂ) * f (n + 1) - f n := by rw [← e]; ring
      rw [e', ih.1, ih.2]
      push_cast
      ring
  exact fun n => (key n).1

/-! ## 8. A wave of light, whole -/

/-- **A wave of light**: a count `c a` on each axis, and beside it the angle with which the whole turns by `w` a step.
-/
def lightWave (k q w : ℝ) (l : Axis → ℝ) (c : Axis → ℂ) (φ : Site → V) : LState V ℂ ℂ :=
  ⟨fun a x => plane l x * ((k * keep q (half l a)) * (Complex.exp (Complex.I * w) / (Complex.exp (Complex.I * w) - 1))
      * c a),
    fun a x => plane l x * c a, φ⟩

/-- The charge that the counts of a wave leave at a site, over the wave there. -/
def chargeOf (l : Axis → ℝ) : (Axis → ℂ) →ₗ[ℂ] ℂ :=
  ∑ a : Axis, (1 - Complex.exp (-(Complex.I * l a))) • (LinearMap.proj a : (Axis → ℂ) →ₗ[ℂ] ℂ)

theorem chargeOf_apply (l : Axis → ℝ) (c : Axis → ℂ) :
    chargeOf l c = ∑ a : Axis, (1 - Complex.exp (-(Complex.I * l a))) * c a := by
  simp [chargeOf, LinearMap.sum_apply]

theorem divL_plane (l : Axis → ℝ) (c : Axis → ℂ) (x : Site) :
    divL (fun a y => plane l y * c a) x = plane l x * chargeOf l c := by
  rw [chargeOf_apply, divL, Finset.mul_sum]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [plane_move, show Complex.I * ((l a : ℂ) * ((-1 : ℤ) : ℂ)) = -(Complex.I * l a) by push_cast; ring]
  ring

theorem squares_mul (q : ℝ) (z : ℂ) (u : Links ℂ) (a : Axis) (x : Site) :
    squares q (fun b y => z * u b y) a x = z * squares q u a x := by
  simp only [squares, Fin.sum_univ_three, dback, along, around, Complex.real_smul]
  ring

/-- **LIGHT, WHOLE.** At each wave but the still one, and for every count that leaves no charge, the state turns by
`w` a step, where the square of the sine of half of `w` is the rate. -/
theorem light_wave (k q w : ℝ) (hk : k ≠ 0) (l : Axis → ℝ) (c : Axis → ℂ) (φ : Site → V)
    (hw : Real.sin (w / 2) ^ 2 = rate q (half l)) (h0 : Complex.exp (Complex.I * w) ≠ 1) (hc : chargeOf l c = 0) :
    lightStep k q (lightWave k q w l c φ) = lightWave k q w l (fun a => Complex.exp (Complex.I * w) * c a) φ := by
  set z := Complex.exp (Complex.I * w) with hz
  have hz1 : z - 1 ≠ 0 := sub_ne_zero.mpr h0
  have hkc : (k : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr hk
  have hy : 4 * (rate q (half l) : ℂ) * z = -(z - 1) ^ 2 := by
    have h := turns w 1 0
    rw [hw] at h
    have e2 : Complex.exp (Complex.I * (((0 + 2 : ℕ) : ℂ) * w)) = z ^ 2 := by
      rw [hz, ← Complex.exp_natCast_mul]; congr 1; push_cast; ring
    have e1 : Complex.exp (Complex.I * (((0 + 1 : ℕ) : ℂ) * w)) = z := by rw [hz]; congr 1; push_cast; ring
    have e0 : Complex.exp (Complex.I * (((0 : ℕ) : ℂ) * w)) = 1 := by simp
    simp only [mul_one] at h
    rw [e2, e1, e0] at h
    push_cast at h
    linear_combination h
  have hs : ∀ a x, squares q (lightWave k q w l c φ).u a x
      = (k * (z / (z - 1))) * (4 * (rate q (half l) : ℂ) * (plane l x * c a)) := by
    intro a x
    have e : (lightWave k q w l c φ).u
        = fun b y => (k * (z / (z - 1)))
          * (fun d => along q d ((fun (d' : Axis) (y' : Site) => plane l y' * c d') d)) b y := by
      funext b y
      show plane l y * ((k * keep q (half l b)) * (z / (z - 1)) * c b)
      = (k * (z / (z - 1))) * along q b (fun y' => plane l y' * c b) y
      rw [along_plane]; ring
    have hd : ∀ y, divL (fun (d : Axis) (y' : Site) => plane l y' * c d) y = 0 := fun y =>
      by rw [divL_plane, hc, mul_zero]
    have z0 : ∀ y, along q (a + 1) (along q (a + 2) (divL (fun (d : Axis) (y' : Site) => plane l y' * c d))) y = 0 :=
      along_zero q _ _ (along_zero q _ _ hd)
    rw [e, squares_mul, squares_links q (fun (d : Axis) (y' : Site) => plane l y' * c d) a x, z0, z0, waveOp_plane]
    push_cast
    ring
  have hE : ∀ a x, (lightStep k q (lightWave k q w l c φ)).E a x = plane l x * (z * c a) := by
    intro a x
    rw [step_counts, hs]
    show plane l x * c a - k⁻¹ • _ = _
    rw [Complex.real_smul]
    push_cast
    field_simp
    linear_combination (-(plane l x * c a)) * hy
  have hu : ∀ a x, (lightStep k q (lightWave k q w l c φ)).u a x
      = plane l x * ((k * keep q (half l a)) * (z / (z - 1)) * (z * c a)) := by
    intro a x
    have e : (lightStep k q (lightWave k q w l c φ)).E a = fun y => plane l y * (z * c a) := funext (hE a)
    rw [step_angles, e, along_plane]
    show plane l x * ((k * keep q (half l a)) * (z / (z - 1)) * c a) + k • _ = _
    rw [Complex.real_smul]
    field_simp
    ring
  show (⟨(lightStep k q (lightWave k q w l c φ)).u, (lightStep k q (lightWave k q w l c φ)).E, φ⟩ : LState V ℂ ℂ) = _
  rw [funext fun a => funext (hE a), funext fun a => funext (hu a)]
  rfl

/-- After `n` steps the wave has turned `n` times. -/
theorem light_wave_run (k q w : ℝ) (hk : k ≠ 0) (l : Axis → ℝ) (φ : Site → V)
    (hw : Real.sin (w / 2) ^ 2 = rate q (half l)) (h0 : Complex.exp (Complex.I * w) ≠ 1) :
    ∀ (n : ℕ) (c : Axis → ℂ), chargeOf l c = 0 →
      (lightStep k q)^[n] (lightWave k q w l c φ) = lightWave k q w l (fun a => Complex.exp (Complex.I * w) ^ n * c a) φ
  | 0, c, _ => by simp
  | n + 1, c, hc => by
    have hc' : chargeOf l (fun a => Complex.exp (Complex.I * w) * c a) = 0 := by
      have e : (fun a => Complex.exp (Complex.I * w) * c a) = Complex.exp (Complex.I * w) • c := rfl
      rw [e, map_smul, hc, smul_zero]
    rw [Function.iterate_succ_apply, light_wave k q w hk l c φ hw h0 hc, light_wave_run k q w hk l φ hw h0 n _ hc']
    congr 1
    funext a
    ring

/-- **Two ways.** At each wave but the still one the counts that leave no charge are two numbers' worth. -/
theorem two_ways {l : Axis → ℝ} (h : ∃ a, half l a ≠ 0) : Module.finrank ℂ (LinearMap.ker (chargeOf l)) = 2 := by
  obtain ⟨a, ha⟩ := h
  have hne : chargeOf l ≠ 0 := by
    intro e
    have e1 : chargeOf l (Pi.single a 1) = 0 := by rw [e]; rfl
    rw [chargeOf_apply, Finset.sum_eq_single a (fun b _ hb => by rw [Pi.single_eq_of_ne hb, mul_zero])
      (fun hn => absurd (Finset.mem_univ a) hn), Pi.single_eq_same, mul_one] at e1
    have e2 : Complex.exp (((-l a : ℝ) : ℂ) * Complex.I) = 1 := by
      rw [show ((-l a : ℝ) : ℂ) * Complex.I = -(Complex.I * l a) by push_cast; ring]
      linear_combination -e1
    have e3 : Real.cos (l a) = 1 := by
      have := congrArg Complex.re e2
      rwa [Complex.exp_ofReal_mul_I_re, Real.cos_neg, Complex.one_re] at this
    apply ha
    have e4 : Real.cos (l a) = 2 * Real.cos (l a / 2) ^ 2 - 1 := by rw [← Real.cos_two_mul]; congr 1; ring
    have e5 := Real.sin_sq_add_cos_sq (l a / 2)
    rw [half]; linarith
  have hr : LinearMap.range (chargeOf l) = ⊤ := LinearMap.range_eq_top.mpr (LinearMap.surjective hne)
  have t := LinearMap.finrank_range_add_finrank_ker (chargeOf l)
  rw [hr, finrank_top, Module.finrank_self, Module.finrank_fin_fun] at t
  omega

/-! ## 9. The bounds -/

/-- The three numbers of a wave, each between 0 and 1. -/
def Cube (s : Axis → ℝ) : Prop := ∀ c, 0 ≤ s c ∧ s c ≤ 1

theorem half_cube (l : Axis → ℝ) : Cube (half l) := fun _ => ⟨sq_nonneg _, Real.sin_sq_le_one _⟩

theorem one_sub_rate (q : ℝ) (s : Axis → ℝ) :
    1 - rate q s = (1 - s 0) * (1 - s 1) * (1 - s 2)
      + (4 * q - 1) * (s 0 * s 1 * (1 - s 2) + s 0 * s 2 * (1 - s 1) + s 1 * s 2 * (1 - s 0))
      + (1 - 3 * (1 - 2 * q) ^ 2) * (s 0 * s 1 * s 2) := by
  rw [rate_expand]; ring

/-- **The weights that keep light steady.** With a weight between `1 / 4` and `1 / 2` the rate lies between 0 and 1 at
every wave. -/
theorem rate_mem {q : ℝ} (h : 1 / 4 ≤ q) (h' : q ≤ 1 / 2) {s : Axis → ℝ} (hs : Cube s) : 0 ≤ rate q s ∧
    rate q s ≤ 1 := by
  obtain ⟨a0, a1⟩ := hs 0
  obtain ⟨b0, b1⟩ := hs 1
  obtain ⟨c0, c1⟩ := hs 2
  have k0 : ∀ c, 0 ≤ keep q (s c) := fun c => by
    have := hs c; simp only [keep]; nlinarith [this.1, this.2]
  constructor
  · have t0 := mul_nonneg (mul_nonneg a0 (k0 1)) (k0 2)
    have t1 := mul_nonneg (mul_nonneg b0 (k0 2)) (k0 0)
    have t2 := mul_nonneg (mul_nonneg c0 (k0 0)) (k0 1)
    simp only [rate]; linarith
  · have e := one_sub_rate q s
    have t0 := mul_nonneg (mul_nonneg (sub_nonneg.mpr a1) (sub_nonneg.mpr b1)) (sub_nonneg.mpr c1)
    have t1 : 0 ≤ s 0 * s 1 * (1 - s 2) + s 0 * s 2 * (1 - s 1) + s 1 * s 2 * (1 - s 0) := by
      have u0 := mul_nonneg (mul_nonneg a0 b0) (sub_nonneg.mpr c1)
      have u1 := mul_nonneg (mul_nonneg a0 c0) (sub_nonneg.mpr b1)
      have u2 := mul_nonneg (mul_nonneg b0 c0) (sub_nonneg.mpr a1)
      linarith
    have t2 := mul_nonneg (show 0 ≤ 4 * q - 1 by linarith) t1
    have t3 := mul_nonneg (show 0 ≤ 1 - 3 * (1 - 2 * q) ^ 2 by nlinarith) (mul_nonneg (mul_nonneg a0 b0) c0)
    linarith

/-- **And no others.** -/
theorem steady_iff (q : ℝ) : (∀ l : Axis → ℝ, 0 ≤ rate q (half l) ∧ rate q (half l) ≤ 1) ↔ 1 / 4 ≤ q ∧ q ≤ 1 / 2 := by
  constructor
  · intro h
    have e : rate q (half ![Real.pi, Real.pi, 0]) = 2 - 4 * q := by
      have h0 : half ![Real.pi, Real.pi, 0] 0 = 1 := by simp [half]
      have h1 : half ![Real.pi, Real.pi, 0] 1 = 1 := by simp [half]
      have h2 : half ![Real.pi, Real.pi, 0] 2 = 0 := by simp [half]
      rw [rate_expand, h0, h1, h2]; ring
    have := h ![Real.pi, Real.pi, 0]
    rw [e] at this
    constructor <;> linarith [this.1, this.2]
  · exact fun h l => rate_mem h.1 h.2 (half_cube l)

/-- Along an axis the rate is the wave's own number: light turns by `l` a step on a wave that turns by `l` a link. -/
theorem rate_axis (q : ℝ) {s : Axis → ℝ} (a : Axis) (h : ∀ b, b ≠ a → s b = 0) : rate q s = s a := by
  fin_cases a
  · simp [rate, keep, h 1 (by decide), h 2 (by decide)]
  · simp [rate, keep, h 0 (by decide), h 2 (by decide)]
  · simp [rate, keep, h 0 (by decide), h 1 (by decide)]

theorem rate_floor {s : Axis → ℝ} (hs : Cube s) : (s 0 + s 1 + s 2) / 4 ≤ rate (1 / 4) s := by
  obtain ⟨a0, a1⟩ := hs 0
  obtain ⟨b0, b1⟩ := hs 1
  obtain ⟨c0, c1⟩ := hs 2
  have u0 := mul_nonneg (mul_nonneg a0 (sub_nonneg.mpr b1)) (sub_nonneg.mpr c1)
  have u1 := mul_nonneg (mul_nonneg b0 (sub_nonneg.mpr a1)) (sub_nonneg.mpr c1)
  have u2 := mul_nonneg (mul_nonneg c0 (sub_nonneg.mpr a1)) (sub_nonneg.mpr b1)
  have v0 := mul_nonneg (mul_nonneg a0 b0) (sub_nonneg.mpr c1)
  have v1 := mul_nonneg (mul_nonneg a0 c0) (sub_nonneg.mpr b1)
  have v2 := mul_nonneg (mul_nonneg b0 c0) (sub_nonneg.mpr a1)
  rw [rate_quarter]
  nlinarith

/-- **ONE MASSLESS PLACE**: the still wave. -/
theorem one_still {s : Axis → ℝ} (hs : Cube s) : rate (1 / 4) s = 0 ↔ ∀ c, s c = 0 := by
  constructor
  · intro h c
    have f := rate_floor hs
    have h0 := (hs 0).1
    have h1 := (hs 1).1
    have h2 := (hs 2).1
    fin_cases c
    · show s 0 = 0; linarith
    · show s 1 = 0; linarith
    · show s 2 = 0; linarith
  · intro h; simp [rate, h 0, h 1, h 2]

/-- **WHERE LIGHT MAKES HALF A TURN A STEP**: on the waves with half a turn a link on one axis and none on another. -/
theorem half_turn_iff {s : Axis → ℝ} (hs : Cube s) : rate (1 / 4) s = 1 ↔ (∃ a, s a = 1) ∧ ∃ b, s b = 0 := by
  obtain ⟨a0, a1⟩ := hs 0
  obtain ⟨b0, b1⟩ := hs 1
  obtain ⟨c0, c1⟩ := hs 2
  have e : 1 - rate (1 / 4) s = (1 - s 0) * (1 - s 1) * (1 - s 2) + 1 / 4 * (s 0 * s 1 * s 2) := by
    rw [one_sub_rate]; ring
  have t0 := mul_nonneg (mul_nonneg (sub_nonneg.mpr a1) (sub_nonneg.mpr b1)) (sub_nonneg.mpr c1)
  have t1 := mul_nonneg (mul_nonneg a0 b0) c0
  constructor
  · intro h
    have p0 : (1 - s 0) * (1 - s 1) * (1 - s 2) = 0 := by linarith
    have p1 : s 0 * s 1 * s 2 = 0 := by linarith
    constructor
    · rcases mul_eq_zero.mp p0 with h' | h'
      · rcases mul_eq_zero.mp h' with h'' | h''
        · exact ⟨0, by linarith⟩
        · exact ⟨1, by linarith⟩
      · exact ⟨2, by linarith⟩
    · rcases mul_eq_zero.mp p1 with h' | h'
      · rcases mul_eq_zero.mp h' with h'' | h''
        · exact ⟨0, h''⟩
        · exact ⟨1, h''⟩
      · exact ⟨2, h'⟩
  · rintro ⟨⟨a, ha⟩, b, hb⟩
    have p0 : (1 - s 0) * (1 - s 1) * (1 - s 2) = 0 := by fin_cases a <;> simp_all
    have p1 : s 0 * s 1 * s 2 = 0 := by fin_cases b <;> simp_all
    rw [p0, p1] at e
    linarith

/-- **No wave grows by a factor**, at the step's own weight. -/
theorem wave_even (k : ℝ) (hk : k ≠ 0) {l : Axis → ℝ} {σ : LState V ℂ ℂ} (h : WaveState l σ)
    (hc : ∀ y, divL σ.E y = 0)
    (a : Axis) (x : Site) (n : ℕ) :
    ‖((lightStep k (1 / 4))^[n] σ).E a x‖ ≤ ‖σ.E a x‖ + n * (‖(lightStep k (1 / 4) σ).E a x‖ + ‖σ.E a x‖) := by
  have m := rate_mem (le_refl _) (by norm_num) (half_cube l)
  exact at_most_even m.1 m.2 (wave_row k (1 / 4) hk h hc a x) n

/-- **And all the others stay within a fixed size for good.** -/
theorem wave_bounded (k : ℝ) (hk : k ≠ 0) {l : Axis → ℝ} {σ : LState V ℂ ℂ} (h : WaveState l σ)
    (hc : ∀ y, divL σ.E y = 0)
    (h0 : ∃ c, half l c ≠ 0) (h1 : ¬ ((∃ a, half l a = 1) ∧ ∃ b, half l b = 0)) (a : Axis) (x : Site) :
    ∃ C : ℝ, ∀ n, ‖((lightStep k (1 / 4))^[n] σ).E a x‖ ≤ C := by
  have m := rate_mem (le_refl _) (by norm_num) (half_cube l)
  refine bounded_between (lt_of_le_of_ne m.1 fun e => ?_) (lt_of_le_of_ne m.2 fun e => ?_)
    (wave_row k (1 / 4) hk h hc a x)
  · obtain ⟨c, hc'⟩ := h0
    exact hc' ((one_still (half_cube l)).mp e.symm c)
  · exact h1 ((half_turn_iff (half_cube l)).mp e)

theorem squares_zero (q : ℝ) (a : Axis) (x : Site) : squares q (fun _ _ => (0 : ℂ)) a x = 0 := by
  simp [squares, dback, along, around]

/-- **THE GROWTH THERE IS.** On those waves counts that start with no angle beside them grow by the same amount each
step. -/
theorem wave_grows (k : ℝ) (hk : k ≠ 0) (l : Axis → ℝ) (c : Axis → ℂ) (φ : Site → V) (hc : chargeOf l c = 0)
    (h : (∃ a, half l a = 1) ∧ ∃ b, half l b = 0) (a : Axis) (x : Site) (n : ℕ) :
    ((lightStep k (1 / 4))^[n] (⟨fun _ _ => 0, fun b y => plane l y * c b, φ⟩ : LState V ℂ ℂ)).E a x
      = (-1) ^ n * (1 - 2 * n) * (plane l x * c a) := by
  set σ : LState V ℂ ℂ := ⟨fun _ _ => 0, fun b y => plane l y * c b, φ⟩ with hσ
  have hW : WaveState l σ := fun b => ⟨⟨c b, rfl⟩, ⟨0, by funext y; simp [hσ]⟩⟩
  have hd : ∀ y, divL σ.E y = 0 := fun y => by
    show divL (fun b y => plane l y * c b) y = 0
    rw [divL_plane, hc, mul_zero]
  have hr := wave_row k (1 / 4) hk hW hd a x
  rw [(half_turn_iff (half_cube l)).mpr h] at hr
  refine even_growth hr ?_ n
  show (lightStep k (1 / 4) σ).E a x = σ.E a x
  rw [step_counts, show σ.u = fun _ _ => 0 from rfl, squares_zero, smul_zero, sub_zero]

/-- **The still wave.** Where the links are alike everywhere the counts stand, and each angle grows by the same amount
each step, as it does under a steady field. -/
theorem still_wave {W : Type} [AddCommGroup W] [Module ℝ W] (k q : ℝ) (c : Axis → W) (φ : Site → V) :
    ∀ (n : ℕ) (d : Axis → W), (lightStep k q)^[n] (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)
      = ⟨fun a _ => d a + ((n : ℝ) * k) • c a, fun a _ => c a, φ⟩
  | 0, d => by simp
  | n + 1, d => by
    have h0 : ∀ a x, squares q (fun a (_ : Site) => d a) a x = 0 := fun a x => by
      have e : ∀ b, around (fun a (_ : Site) => d a) a b = fun _ => 0 := fun b => by funext y; simp only [around]; abel
      simp [squares, e, dback, along]
    have hE : ∀ a x, (lightStep k q (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)).E a x = c a := fun a x => by
      rw [step_counts]; show c a - k⁻¹ • squares q (fun a (_ : Site) => d a) a x = c a; rw [h0]; module
    have hu : ∀ a x, (lightStep k q (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)).u a x = d a + k • c a :=
      fun a x => by
        rw [step_angles]
        show d a + k • along q a
          (fun y => (lightStep k q (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)).E a y) x = _
        simp only [hE, along]; module
    have e : lightStep k q (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)
        = ⟨fun a _ => d a + k • c a, fun a _ => c a, φ⟩ := by
      show (⟨(lightStep k q (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)).u,
        (lightStep k q (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)).E, φ⟩ : LState V W W) = _
      rw [funext fun a => funext (hE a), funext fun a => funext (hu a)]
    rw [Function.iterate_succ_apply, e, still_wave k q c φ n]
    congr 1
    funext a _
    push_cast
    module

end Waves

/-! ## 10. Nothing outruns it -/

section Speed

/-- What the rate changes by as the wave's number on one axis changes. -/
def slope (s : Axis → ℝ) : Axis → ℝ :=
  ![1 - (s 1 + s 2) + 3 / 4 * (s 1 * s 2), 1 - (s 0 + s 2) + 3 / 4 * (s 0 * s 2), 1 - (s 0 + s 1) + 3 / 4 * (s 0 * s 1)]

/-- The sum of products that holds light's speed under one: no term of it is below zero. -/
theorem slow_enough {s : Axis → ℝ} (hs : Cube s) :
    ∑ a : Axis, slope s a ^ 2 * (s a * (1 - s a)) ≤ rate (1 / 4) s * (1 - rate (1 / 4) s) := by
  obtain ⟨a0, a1⟩ := hs 0
  obtain ⟨b0, b1⟩ := hs 1
  obtain ⟨c0, c1⟩ := hs 2
  have a2 := sub_nonneg.mpr a1
  have b2 := sub_nonneg.mpr b1
  have c2 := sub_nonneg.mpr c1
  rw [Fin.sum_univ_three, rate_quarter]
  simp only [slope, Fin.isValue, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
  generalize s 0 = x at *
  generalize s 1 = y at *
  generalize s 2 = z at *
  have h : 0 ≤ (1 - x) ^ 2 * (y * (1 - y)) * (z * (1 - z)) + (1 - y) ^ 2 * (x * (1 - x)) * (z * (1 - z))
      + (1 - z) ^ 2 * (x * (1 - x)) * (y * (1 - y)) + 9 / 4 * (x * (1 - x) * (y * (1 - y)) * (z * (1 - z)))
      + 1 / 4 * (x * (1 - x) * (y * (1 - y)) * z ^ 2 + x * (1 - x) * (z * (1 - z)) * y ^ 2
        + y * (1 - y) * (z * (1 - z)) * x ^ 2)
      + 3 / 16 * (x * (1 - x) * (y ^ 2 * z ^ 2) + y * (1 - y) * (x ^ 2 * z ^ 2) + z * (1 - z) * (x ^ 2 * y ^ 2))
      + 3 / 16 * (x ^ 2 * y ^ 2 * z ^ 2) := by positivity
  linarith [h]

/-- **NOTHING OUTRUNS IT.** Let a wave's turns change at a steady rate `v`, and let light's turn `w` change with them.
Then `w` changes by no more than the length of `v`: in every direction of space light's waves go at most one link a
step. -/
theorem speed_bound {l v : Axis → ℝ} {w : ℝ → ℝ} {w' t : ℝ} (hw : HasDerivAt w w' t)
    (h : ∀ τ, Real.sin (w τ / 2) ^ 2 = rate (1 / 4) (half fun a => l a + τ * v a)) (h0 : Real.sin (w t) ≠ 0) :
    w' ^ 2 ≤ ∑ a : Axis, v a ^ 2 := by
  set m : Axis → ℝ := fun a => l a + t * v a with hm
  have hs : ∀ a, HasDerivAt (fun τ => Real.sin ((l a + τ * v a) / 2) ^ 2) (Real.sin (m a) / 2 * v a) t := by
    intro a
    have h1 : HasDerivAt (fun τ => (l a + τ * v a) / 2) (v a / 2) t := by
      simpa using (((hasDerivAt_id t).mul_const (v a)).const_add (l a)).div_const 2
    have h2 := (h1.sin).pow 2
    refine h2.congr_deriv ?_
    have e : Real.sin (m a) = 2 * Real.sin ((l a + t * v a) / 2) * Real.cos ((l a + t * v a) / 2) := by
      rw [← Real.sin_two_mul]; congr 1; rw [hm]; ring
    rw [e]; push_cast; ring
  have hL : HasDerivAt (fun τ => Real.sin (w τ / 2) ^ 2) (Real.sin (w t) / 2 * w') t := by
    have h2 := ((hw.div_const 2).sin).pow 2
    refine h2.congr_deriv ?_
    have e : Real.sin (w t) = 2 * Real.sin (w t / 2) * Real.cos (w t / 2) := by
      rw [← Real.sin_two_mul]; congr 1; ring
    rw [e]; push_cast; ring
  have hR : HasDerivAt (fun τ => rate (1 / 4) (half fun a => l a + τ * v a))
      (∑ a : Axis, slope (half m) a * (Real.sin (m a) / 2 * v a)) t := by
    have e : (fun τ => rate (1 / 4) (half fun a => l a + τ * v a)) = fun τ =>
        Real.sin ((l 0 + τ * v 0) / 2) ^ 2 + Real.sin ((l 1 + τ * v 1) / 2) ^ 2 + Real.sin ((l 2 + τ * v 2) / 2) ^ 2
          - (Real.sin ((l 0 + τ * v 0) / 2) ^ 2 * Real.sin ((l 1 + τ * v 1) / 2) ^ 2
            + Real.sin ((l 0 + τ * v 0) / 2) ^ 2 * Real.sin ((l 2 + τ * v 2) / 2) ^ 2
            + Real.sin ((l 1 + τ * v 1) / 2) ^ 2 * Real.sin ((l 2 + τ * v 2) / 2) ^ 2)
          + 3 / 4 * (Real.sin ((l 0 + τ * v 0) / 2) ^ 2 * Real.sin ((l 1 + τ * v 1) / 2) ^ 2
            * Real.sin ((l 2 + τ * v 2) / 2) ^ 2) := by
      funext τ; rw [rate_quarter]; rfl
    rw [e]
    have d := ((((hs 0).add (hs 1)).add (hs 2)).sub ((((hs 0).mul (hs 1)).add ((hs 0).mul (hs 2))).add
      ((hs 1).mul (hs 2)))).add ((((hs 0).mul (hs 1)).mul (hs 2)).const_mul (3 / 4))
    refine d.congr_deriv ?_
    rw [Fin.sum_univ_three]
    simp only [slope, half, hm, Pi.mul_apply, Fin.isValue, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  have hE : Real.sin (w t) * w' = ∑ a : Axis, slope (half m) a * Real.sin (m a) * v a := by
    have e : (fun τ => Real.sin (w τ / 2) ^ 2) = fun τ => rate (1 / 4) (half fun a => l a + τ * v a) := funext h
    rw [e] at hL
    have u := hL.unique hR
    have e2 : ∑ a : Axis, slope (half m) a * (Real.sin (m a) / 2 * v a)
        = (∑ a : Axis, slope (half m) a * Real.sin (m a) * v a) / 2 := by
      rw [Finset.sum_div]; exact Finset.sum_congr rfl fun a _ => by ring
    rw [e2] at u
    linarith
  have hq : ∀ x : ℝ, Real.sin x ^ 2 = 4 * (Real.sin (x / 2) ^ 2 * (1 - Real.sin (x / 2) ^ 2)) := by
    intro x
    have e : Real.sin x = 2 * Real.sin (x / 2) * Real.cos (x / 2) := by rw [← Real.sin_two_mul]; congr 1; ring
    rw [e, mul_pow, mul_pow, Real.cos_sq']; ring
  have hC := Finset.sum_mul_sq_le_sq_mul_sq Finset.univ (fun a : Axis => slope (half m) a * Real.sin (m a)) v
  have hB : ∑ a : Axis, (slope (half m) a * Real.sin (m a)) ^ 2 ≤ Real.sin (w t) ^ 2 := by
    have e : ∀ a : Axis, (slope (half m) a * Real.sin (m a)) ^ 2
        = 4 * (slope (half m) a ^ 2 * (half m a * (1 - half m a))) := by
      intro a; rw [mul_pow, hq (m a)]; simp only [half]; ring
    simp only [e, ← Finset.mul_sum]
    rw [hq (w t), h t]
    exact mul_le_mul_of_nonneg_left (slow_enough (half_cube m)) (by norm_num)
  have hv : 0 ≤ ∑ a : Axis, v a ^ 2 := Finset.sum_nonneg fun a _ => sq_nonneg _
  have hp : 0 < Real.sin (w t) ^ 2 := by positivity
  have hF : Real.sin (w t) ^ 2 * w' ^ 2 ≤ Real.sin (w t) ^ 2 * ∑ a : Axis, v a ^ 2 := by
    rw [← mul_pow, hE]
    exact hC.trans (mul_le_mul_of_nonneg_right hB hv)
  exact le_of_mul_le_mul_left hF hp

end Speed

/-! ## 11. Why this one: the weight -/

section Why

/-- **Links and squares read alone.** With no neighbour read, and `k` the product of the two reads' strengths, the
rate is `k` times the sum. Light is steady only up to `k = 1 / 3`, so it goes at most `1 / sqrt 3` of a link a step.
-/
theorem alone_steady (k : ℝ) :
    (∀ l : Axis → ℝ, 0 ≤ k * rate 0 (half l) ∧ k * rate 0 (half l) ≤ 1) ↔ 0 ≤ k ∧ k ≤ 1 / 3 := by
  have e : ∀ s : Axis → ℝ, rate 0 s = s 0 + s 1 + s 2 := fun s => by rw [rate_expand]; ring
  constructor
  · intro h
    have h1 : ∀ c, half (fun _ => Real.pi) c = 1 := fun c => by simp [half]
    have := h fun _ => Real.pi
    rw [e, h1, h1, h1] at this
    constructor <;> linarith [this.1, this.2]
  · rintro ⟨h0, h1⟩ l
    obtain ⟨a0, a1⟩ := half_cube l 0
    obtain ⟨b0, b1⟩ := half_cube l 1
    obtain ⟨c0, c1⟩ := half_cube l 2
    rw [e]
    constructor
    · positivity
    · nlinarith

/-- **No steady weight is faster**, at any wave. -/
theorem fastest {q : ℝ} (h : 1 / 4 ≤ q) (h' : q ≤ 1 / 2) {s : Axis → ℝ} (hs : Cube s) : rate q s ≤ rate
    (1 / 4) s := by
  obtain ⟨a0, a1⟩ := hs 0
  obtain ⟨b0, b1⟩ := hs 1
  obtain ⟨c0, c1⟩ := hs 2
  have u0 := mul_nonneg (mul_nonneg a0 b0) (sub_nonneg.mpr c1)
  have u1 := mul_nonneg (mul_nonneg a0 c0) (sub_nonneg.mpr b1)
  have u2 := mul_nonneg (mul_nonneg b0 c0) (sub_nonneg.mpr a1)
  have v := mul_nonneg (mul_nonneg a0 b0) c0
  have e : rate (1 / 4) s - rate q s
      = (4 * q - 1) * (s 0 * s 1 * (1 - s 2) + s 0 * s 2 * (1 - s 1) + s 1 * s 2 * (1 - s 0)
      + 3 * (3 / 4 - q) * (s 0 * s 1 * s 2)) := by
    rw [rate_expand, rate_expand]; ring
  have t := mul_nonneg (show 0 ≤ 4 * q - 1 by linarith) (add_nonneg (add_nonneg (add_nonneg u0 u1) u2)
    (mul_nonneg (show (0 : ℝ) ≤ 3 * (3 / 4 - q) by linarith) v))
  linarith

/-- At the weight `1 / 2` every wave with half a turn a link on two axes stands, whatever it does on the third. -/
theorem half_stands (s : ℝ) : rate (1 / 2) ![1, 1, s] = 0 := by simp [rate, keep]

/-- **The light that the price campaigns write in by hand**: the cosine of half its turn is the product of the cosines
of half the wave's three turns. -/
def written (s : Axis → ℝ) : ℝ := 1 - (1 - s 0) * (1 - s 1) * (1 - s 2)

/-- On links a cell long it is the step's light on every plane, and above it off the planes. -/
theorem written_above (s : Axis → ℝ) : written s = rate (1 / 4) s + s 0 * s 1 * s 2 / 4 := by
  rw [rate_quarter, written]; ring

/-- It makes half a turn on every wave with half a turn on an axis: on whole faces. The step's light does so only on
lines (`half_turn_iff`). -/
theorem written_half_turn (s : Axis → ℝ) : written s = 1 ↔ ∃ a, s a = 1 := by
  rw [written, Fin.exists_fin_succ, Fin.exists_fin_two]
  constructor
  · intro h
    have e : (1 - s 0) * (1 - s 1) * (1 - s 2) = 0 := by linarith
    rcases mul_eq_zero.mp e with e | e
    · rcases mul_eq_zero.mp e with e | e
      · exact Or.inl (by linarith)
      · exact Or.inr (Or.inl (show s 1 = 1 by linarith))
    · exact Or.inr (Or.inr (show s 2 = 1 by linarith))
  · rintro (h | h | h)
    · rw [h]; ring
    · rw [show s 1 = 1 from h]; ring
    · rw [show s 2 = 1 from h]; ring

/-- **On the walk's own links**, half a cell long with two steps a frame: for a wave that turns by `L` from cell to
cell let `s` be the square of the sine of `L / 4` on each axis. Then the cosine of half of light's turn a frame is the
left side, and that of the light written in by hand is the right side. So at every wave of a cell's zone this light
turns at least as far as the one written in. -/
theorem rounder {s : Axis → ℝ} (hs : ∀ a, 0 ≤ s a ∧ s a ≤ 1 / 2) :
    1 - 2 * rate (1 / 4) s ≤ (1 - 2 * s 0) * (1 - 2 * s 1) * (1 - 2 * s 2) := by
  obtain ⟨a0, a1⟩ := hs 0
  obtain ⟨b0, b1⟩ := hs 1
  obtain ⟨c0, c1⟩ := hs 2
  have u0 := mul_nonneg (mul_nonneg a0 b0) (show 0 ≤ 1 - 2 * s 2 by linarith)
  have u1 := mul_nonneg (mul_nonneg a0 c0) (show 0 ≤ 1 - 2 * s 1 by linarith)
  have u2 := mul_nonneg (mul_nonneg b0 c0) (show 0 ≤ 1 - 2 * s 0 by linarith)
  have v := mul_nonneg (mul_nonneg a0 b0) c0
  rw [rate_quarter]
  linarith

/-! ## 12. Why this one: any read a site makes of its links -/

/-- A site reads on each axis the mean `m` of its two links' counts and their difference `d`, by any table. -/
def siteForm (P R G : Axis → Axis → ℝ) (m d : Axis → ℝ) : ℝ :=
  ∑ a : Axis, ∑ b : Axis, (P a b * m a * m b + R a b * m a * d b + G a b * d a * d b)

/-- The mirror of the axis `c` turns the count along it over and changes the two links: the mean changes its sign, and
the difference keeps it. **A read that is alike under the three mirrors** holds each mean by itself, and the
differences by any table. -/
theorem mirror_even {P R G : Axis → Axis → ℝ}
    (h : ∀ (c : Axis) (m d : Axis → ℝ), siteForm P R G (Function.update m c (-m c)) d = siteForm P R G m d)
    (m d : Axis → ℝ) :
    siteForm P R G m d = ∑ a : Axis, P a a * m a ^ 2 + ∑ a : Axis, ∑ b : Axis, G a b * d a * d b := by
  have h0 := h 0 m d
  have h1 := h 1 m d
  have h2 := h 2 m d
  have g0 := h 0 (Function.update m 1 (-m 1)) d
  have g1 := h 1 (Function.update m 2 (-m 2)) d
  have g2 := h 2 (Function.update m 0 (-m 0)) d
  simp [siteForm, Fin.sum_univ_three, Function.update_apply] at h0 h1 h2 g0 g1 g2 ⊢
  linarith

/-- What a wave is on the three axes, crossed with a field on them. -/
def cross (σ v : Axis → ℝ) : Axis → ℝ := ![σ 1 * v 2 - σ 2 * v 1, σ 2 * v 0 - σ 0 * v 2, σ 0 * v 1 - σ 1 * v 0]

/-- **A site's read on a wave**, where `σ` is the sine of half the wave's turn on each axis, with each link's value
taken at its middle. -/
def table (B : Axis → Axis → ℝ) (σ v : Axis → ℝ) : Axis → ℝ := fun i => v i + σ i * ∑ j : Axis, B i j * (σ j * v j)

/-- On a wave the mean of a site's two links is the cosine of half the turn times the value between them, and the
difference is twice the sine. So a read that is alike under the mirrors, each mean read with weight one, is `table`.
-/
theorem site_table (G : Axis → Axis → ℝ) (l v : Axis → ℝ) :
    ∑ a : Axis, (Real.cos (l a / 2) * v a) ^ 2
        + ∑ a : Axis, ∑ b : Axis, G a b * (2 * Real.sin (l a / 2) * v a) * (2 * Real.sin (l b / 2) * v b)
      = ∑ a : Axis, v a * table (fun a b => 4 * G a b - if a = b then 1 else 0) (fun a => Real.sin (l a / 2)) v a :=
          by
  have h : ∀ a, (Real.cos (l a / 2) * v a) ^ 2 = (1 - Real.sin (l a / 2) ^ 2) * v a ^ 2 := fun a => by
    rw [mul_pow, Real.cos_sq']
  simp only [h, table, Fin.sum_univ_three, Fin.isValue, Fin.reduceEq, ite_true, ite_false]
  ring

/-- What the squares' read `S` of the links' read `T` does to the counts of a wave, over four. -/
def twoReads (S T : Axis → Axis → ℝ) (σ v : Axis → ℝ) : Axis → ℝ := fun i => -cross σ
    (table S σ (cross σ (table T σ v))) i

/-- The same two reads with any weights on the means: `p` in the links' read and `r` in the squares'. -/
def twoReadsW (p r : Axis → ℝ) (S T : Axis → Axis → ℝ) (σ v : Axis → ℝ) : Axis → ℝ := fun i =>
  -cross σ (fun i => r i * cross σ (fun i => p i * v i + σ i * ∑ j : Axis, T i j * (σ j * v j)) i
    + σ i * ∑ j : Axis, S i j * (σ j * cross σ (fun i => p i * v i + σ i * ∑ j : Axis, T i j * (σ j * v j)) j)) i

/-- On a wave along one axis the differences drop out, and one weight of each read is left. -/
theorem along_axis (p r : Axis → ℝ) (S T : Axis → Axis → ℝ) {σ : Axis → ℝ} (v : Axis → ℝ) {c : Axis}
    (h : ∀ b, b ≠ c → σ b = 0) {a : Axis} (ha : a ≠ c) :
    twoReadsW p r S T σ v a = p a * r (third a c) * σ c ^ 2 * v a := by
  obtain ⟨t00, t01, t02, t10, t11, t12, t20, t21, t22⟩ := third_table
  fin_cases c
  · have h1 := h 1 (by decide)
    have h2 := h 2 (by decide)
    fin_cases a
    · exact absurd rfl ha
    · simp [twoReadsW, cross, Fin.sum_univ_three, h1, h2, t10]; ring
    · simp [twoReadsW, cross, Fin.sum_univ_three, h1, h2, t20]; ring
  · have h0 := h 0 (by decide)
    have h2 := h 2 (by decide)
    fin_cases a
    · simp [twoReadsW, cross, Fin.sum_univ_three, h0, h2, t01]; ring
    · exact absurd rfl ha
    · simp [twoReadsW, cross, Fin.sum_univ_three, h0, h2, t21]; ring
  · have h0 := h 0 (by decide)
    have h1 := h 1 (by decide)
    fin_cases a
    · simp [twoReadsW, cross, Fin.sum_univ_three, h0, h1, t02]; ring
    · simp [twoReadsW, cross, Fin.sum_univ_three, h0, h1, t12]; ring
    · exact absurd rfl ha

/-- **ONE LINK A STEP ALONG EACH AXIS** leaves one number in the weights of the means: the strength of the links'
read, with one over it in the squares'. -/
theorem mean_weights {p r : Axis → ℝ} (h : ∀ a c, a ≠ c → p a * r (third a c) = 1) :
    ∃ k : ℝ, k ≠ 0 ∧ (∀ a, p a = k) ∧ ∀ a, r a = k⁻¹ := by
  have h02 : p 0 * r 2 = 1 := h 0 1 (by decide)
  have h01 : p 0 * r 1 = 1 := h 0 2 (by decide)
  have h12 : p 1 * r 2 = 1 := h 1 0 (by decide)
  have h10 : p 1 * r 0 = 1 := h 1 2 (by decide)
  have h21 : p 2 * r 1 = 1 := h 2 0 (by decide)
  have hk : p 0 ≠ 0 := left_ne_zero_of_mul_eq_one h02
  have r2 : r 2 = (p 0)⁻¹ := eq_inv_of_mul_eq_one_right h02
  have r1 : r 1 = (p 0)⁻¹ := eq_inv_of_mul_eq_one_right h01
  have p1 : p 1 = p 0 := by rw [r2] at h12; field_simp at h12; exact h12
  have p2 : p 2 = p 0 := by rw [r1] at h21; field_simp at h21; exact h21
  have r0 : r 0 = (p 0)⁻¹ := by rw [p1] at h10; exact eq_inv_of_mul_eq_one_right h10
  refine ⟨p 0, hk, fun a => ?_, fun a => ?_⟩
  · fin_cases a
    · rfl
    · exact p1
    · exact p2
  · fin_cases a
    · exact r0
    · exact r1
    · exact r2

/-- With those weights the two reads are `twoReads` of the tables over their own strengths. -/
theorem weights_out {k : ℝ} (hk : k ≠ 0) (S T : Axis → Axis → ℝ) (σ v : Axis → ℝ) :
    twoReadsW (fun _ => k) (fun _ => k⁻¹) S T σ v
      = twoReads (fun i j => k * S i j) (fun i j => k⁻¹ * T i j) σ v := by
  funext i
  fin_cases i <;>
  · simp only [twoReadsW, twoReads, cross, table, Fin.sum_univ_three, Fin.zero_eta, Fin.mk_one, Fin.reduceFinMk,
      Fin.isValue, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    field_simp

/-- The angle round a square on a wave, each link's value taken at its middle. -/
theorem around_middle (l v : Axis → ℝ) (a b : Axis) :
    around (fun c y => plane l y * (Complex.exp (Complex.I * (l c / 2)) * v c)) a b
      = fun y => plane l y
          * (2 * Complex.I * (Complex.exp (Complex.I * (l a / 2)) * Complex.exp (Complex.I * (l b / 2)))
        * ((Real.sin (l a / 2) * v b - Real.sin (l b / 2) * v a : ℝ) : ℂ)) := by
  have hs : ∀ c, Complex.exp (Complex.I * (l c * ((1 : ℤ) : ℂ)))
      = 1 + 2 * Complex.I * (Real.sin (l c / 2) : ℂ) * Complex.exp (Complex.I * (l c / 2)) := by
    intro c
    have e1 : Complex.exp (Complex.I * (l c * ((1 : ℤ) : ℂ))) = Complex.exp (Complex.I * (l c / 2)) ^ 2 := by
      rw [← Complex.exp_natCast_mul]; congr 1; push_cast; ring
    have e2 : Complex.exp (Complex.I * (l c / 2))
        = (Real.cos (l c / 2) : ℂ) + (Real.sin (l c / 2) : ℂ) * Complex.I := by
      rw [show Complex.I * ((l c : ℂ) / 2) = ((l c / 2 : ℝ) : ℂ) * Complex.I by push_cast; ring, Complex.exp_mul_I,
        ← Complex.ofReal_cos, ← Complex.ofReal_sin]
    have e3 : ((Real.sin (l c / 2) : ℂ)) ^ 2 + (Real.cos (l c / 2) : ℂ) ^ 2 = 1 := by
      exact_mod_cast Real.sin_sq_add_cos_sq (l c / 2)
    rw [e1, e2]
    linear_combination e3 - (Real.sin (l c / 2) : ℂ) ^ 2 * Complex.I_sq
  funext y
  simp only [around, plane_move, hs]
  push_cast
  ring

/-- **The step's own table.** On a wave the squares' read is four times `twoReads` with `-2 q` on the diagonal, and
the links' read is the same table. -/
theorem squares_middle (q : ℝ) (l v : Axis → ℝ) (a : Axis) (x : Site) :
    squares q (fun c y => plane l y * (Complex.exp (Complex.I * (l c / 2)) * v c)) a x
      = plane l x * (Complex.exp (Complex.I * (l a / 2))
        * ((4 * twoReads (fun i j => if i = j then -2 * q else 0) (fun _ _ => 0) (fun c => Real.sin (l c / 2)) v a
          : ℝ) : ℂ)) := by
  have hb : ∀ c, Complex.exp (Complex.I * (l c / 2)) * (1 - Complex.exp (Complex.I * (l c * ((-1 : ℤ) : ℂ))))
      = 2 * Complex.I * (Real.sin (l c / 2) : ℂ) := by
    intro c
    have e1 : Complex.exp (Complex.I * (l c / 2)) * Complex.exp (Complex.I * (l c * ((-1 : ℤ) : ℂ)))
        = Complex.exp (((-(l c / 2) : ℝ) : ℂ) * Complex.I) := by rw [← Complex.exp_add]; congr 1; push_cast; ring
    rw [mul_sub, mul_one, e1, show Complex.I * ((l c : ℂ) / 2) = ((l c / 2 : ℝ) : ℂ) * Complex.I by push_cast; ring,
      Complex.exp_mul_I, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin, ← Complex.ofReal_cos,
      ← Complex.ofReal_sin, Real.cos_neg, Real.sin_neg]
    push_cast
    ring
  have ht : ∀ b, dback b (along q (third a b)
      (around (fun c y => plane l y * (Complex.exp (Complex.I * (l c / 2)) * v c)) a b)) x
      = plane l x * (Complex.exp (Complex.I * (l a / 2)) * ((-4 * keep q (half l (third a b)) * Real.sin (l b / 2)
        * (Real.sin (l a / 2) * v b - Real.sin (l b / 2) * v a) : ℝ) : ℂ)) := by
    intro b
    have h := hb b
    rw [around_middle, along_plane]
    simp only [dback, plane_move]
    generalize Complex.exp (Complex.I * (l b * ((-1 : ℤ) : ℂ))) = m at h ⊢
    generalize Complex.exp (Complex.I * ((l a : ℂ) / 2)) = ea
    generalize Complex.exp (Complex.I * ((l b : ℂ) / 2)) = eb at h ⊢
    generalize Real.sin (l a / 2) = sa
    generalize Real.sin (l b / 2) = sb at h ⊢
    generalize keep q (half l (third a b)) = r
    push_cast
    linear_combination (plane l x * r * (2 * Complex.I) * ea * (sa * v b - sb * v a)) * h
      + (4 * plane l x * r * ea * sb * (sa * v b - sb * v a)) * Complex.I_sq
  obtain ⟨t00, t01, t02, t10, t11, t12, t20, t21, t22⟩ := third_table
  simp only [squares, ht, ← Finset.mul_sum, ← Complex.ofReal_sum]
  congr 3
  fin_cases a <;>
  · simp only [Fin.sum_univ_three, Fin.zero_eta, Fin.mk_one, Fin.reduceFinMk, Fin.isValue, t00, t01, t02, t10, t11,
      t12,
      t20, t21, t22, twoReads, cross, table, keep, half, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val,
      Fin.reduceEq, ite_true, ite_false, zero_mul, add_zero, zero_add, mul_zero]
    ring

/-- What a table holds on the plane of two axes. -/
def gap (B : Axis → Axis → ℝ) (i j : Axis) : ℝ := B i i + B j j - 2 * B i j

/-- The law that three such numbers fix. -/
def lawOf (d01 d02 d12 : ℝ) (s : Axis → ℝ) : ℝ :=
  s 0 + s 1 + s 2 + d01 * (s 0 * s 1) + d02 * (s 0 * s 2) + d12 * (s 1 * s 2)
    + (2 * (d01 * d02 + d01 * d12 + d02 * d12) - d01 ^ 2 - d02 ^ 2 - d12 ^ 2) / 4 * (s 0 * s 1 * s 2)

/-- **ONE LAW FOR BOTH WAYS.** Squares and links read by one table: on every count that leaves no charge the two reads
are one number, and three numbers of the table fix it. -/
theorem one_law {B : Axis → Axis → ℝ} (hB : ∀ i j, B i j = B j i) {σ v : Axis → ℝ} (hv : ∑ a : Axis, σ a * v a = 0) :
    twoReads B B σ v = fun i => lawOf (gap B 0 1) (gap B 0 2) (gap B 1 2) (fun a => σ a ^ 2) * v i := by
  rw [Fin.sum_univ_three] at hv
  have h10 := hB 1 0
  have h20 := hB 2 0
  have h21 := hB 2 1
  funext i
  fin_cases i
  · simp only [twoReads, cross, table, gap, lawOf, Fin.sum_univ_three, h10, h20, h21, Fin.zero_eta, Fin.isValue,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    linear_combination (-(((1 + σ 1 ^ 2 * B 1 1) * (1 + σ 2 ^ 2 * B 2 2) - (σ 1 * σ 2 * B 1 2) ^ 2) * σ 0
      + ((σ 0 * σ 2 * B 0 2) * (σ 1 * σ 2 * B 1 2) - (σ 0 * σ 1 * B 0 1) * (1 + σ 2 ^ 2 * B 2 2)) * σ 1
      + ((σ 0 * σ 1 * B 0 1) * (σ 1 * σ 2 * B 1 2) - (σ 0 * σ 2 * B 0 2) * (1 + σ 1 ^ 2 * B 1 1)) * σ 2)) * hv
  · simp only [twoReads, cross, table, gap, lawOf, Fin.sum_univ_three, h10, h20, h21, Fin.mk_one, Fin.isValue,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    linear_combination
      (-(((σ 0 * σ 2 * B 0 2) * (σ 1 * σ 2 * B 1 2) - (σ 0 * σ 1 * B 0 1) * (1 + σ 2 ^ 2 * B 2 2)) * σ 0
      + ((1 + σ 0 ^ 2 * B 0 0) * (1 + σ 2 ^ 2 * B 2 2) - (σ 0 * σ 2 * B 0 2) ^ 2) * σ 1
      + ((σ 0 * σ 1 * B 0 1) * (σ 0 * σ 2 * B 0 2) - (1 + σ 0 ^ 2 * B 0 0) * (σ 1 * σ 2 * B 1 2)) * σ 2)) * hv
  · simp only [twoReads, cross, table, gap, lawOf, Fin.sum_univ_three, h10, h20, h21, Fin.reduceFinMk, Fin.isValue,
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    linear_combination
      (-(((σ 0 * σ 1 * B 0 1) * (σ 1 * σ 2 * B 1 2) - (σ 0 * σ 2 * B 0 2) * (1 + σ 1 ^ 2 * B 1 1)) * σ 0
      + ((σ 0 * σ 1 * B 0 1) * (σ 0 * σ 2 * B 0 2) - (1 + σ 0 ^ 2 * B 0 0) * (σ 1 * σ 2 * B 1 2)) * σ 1
      + ((1 + σ 0 ^ 2 * B 0 0) * (1 + σ 1 ^ 2 * B 1 1) - (σ 0 * σ 1 * B 0 1) ^ 2) * σ 2)) * hv

/-- Two tables with the same three numbers are one read, on every field that the wave is square to. -/
theorem same_planes {S T : Axis → Axis → ℝ} (hS : ∀ i j, S i j = S j i) (hT : ∀ i j, T i j = T j i)
    (h01 : gap S 0 1 = gap T 0 1) (h02 : gap S 0 2 = gap T 0 2) (h12 : gap S 1 2 = gap T 1 2) {σ w : Axis → ℝ}
    (hw : ∑ a : Axis, σ a * w a = 0) : cross σ (table S σ w) = cross σ (table T σ w) := by
  rw [Fin.sum_univ_three] at hw
  simp only [gap] at h01 h02 h12
  have e01 : S 0 1 = T 0 1 + (S 0 0 - T 0 0 + (S 1 1 - T 1 1)) / 2 := by linarith
  have e02 : S 0 2 = T 0 2 + (S 0 0 - T 0 0 + (S 2 2 - T 2 2)) / 2 := by linarith
  have e12 : S 1 2 = T 1 2 + (S 1 1 - T 1 1 + (S 2 2 - T 2 2)) / 2 := by linarith
  funext i
  fin_cases i
  · simp only [cross, table, Fin.sum_univ_three, hS 1 0, hS 2 0, hS 2 1, hT 1 0, hT 2 0, hT 2 1, e01, e02, e12,
      Fin.zero_eta, Fin.isValue, Matrix.cons_val_zero]
    linear_combination (σ 1 * σ 2 * (S 2 2 - T 2 2 - (S 1 1 - T 1 1)) / 2) * hw
  · simp only [cross, table, Fin.sum_univ_three, hS 1 0, hS 2 0, hS 2 1, hT 1 0, hT 2 0, hT 2 1, e01, e02, e12,
      Fin.mk_one, Fin.isValue, Matrix.cons_val_one, Matrix.cons_val_zero]
    linear_combination (σ 0 * σ 2 * (S 0 0 - T 0 0 - (S 2 2 - T 2 2)) / 2) * hw
  · simp only [cross, table, Fin.sum_univ_three, hS 1 0, hS 2 0, hS 2 1, hT 1 0, hT 2 0, hT 2 1, e01, e02, e12,
      Fin.reduceFinMk, Fin.isValue, Matrix.cons_val]
    linear_combination (σ 0 * σ 1 * (S 1 1 - T 1 1 - (S 0 0 - T 0 0)) / 2) * hw

/-- **Two tables that agree on the planes give one law at every wave.** -/
theorem two_tables {S T : Axis → Axis → ℝ} (hS : ∀ i j, S i j = S j i) (hT : ∀ i j, T i j = T j i)
    (h01 : gap S 0 1 = gap T 0 1) (h02 : gap S 0 2 = gap T 0 2) (h12 : gap S 1 2 = gap T 1 2) {σ v : Axis → ℝ}
    (hv : ∑ a : Axis, σ a * v a = 0) :
    twoReads S T σ v = fun i => lawOf (gap T 0 1) (gap T 0 2) (gap T 1 2) (fun a => σ a ^ 2) * v i := by
  rw [← one_law hT hv]
  have hw : ∑ a : Axis, σ a * cross σ (table T σ v) a = 0 := by
    rw [Fin.sum_univ_three]
    simp only [cross, Fin.isValue, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val]
    ring
  funext i
  simp only [twoReads]
  rw [same_planes hS hT h01 h02 h12 hw]

/-- **The way across a plane** is read by the squares' table. -/
theorem way_across {S T : Axis → Axis → ℝ} (hS : ∀ i j, S i j = S j i) (c : Axis) {σ : Axis → ℝ} (h : σ c = 0) :
    twoReads S T σ (Pi.single c 1) = fun i => (σ (c + 1) ^ 2 + σ (c + 2) ^ 2
      + gap S (c + 1) (c + 2) * (σ (c + 1) ^ 2 * σ (c + 2) ^ 2)) * (Pi.single c 1 : Axis → ℝ) i := by
  have h10 := hS 1 0
  have h20 := hS 2 0
  have h21 := hS 2 1
  funext i
  fin_cases c <;> fin_cases i <;>
  · simp [twoReads, cross, table, gap, Fin.sum_univ_three, Pi.single_apply, h10, h20, h21] at h ⊢
    rw [h]
    ring

/-- **The way within a plane** is read by the links' table. -/
theorem way_within {S T : Axis → Axis → ℝ} (hT : ∀ i j, T i j = T j i) (c : Axis) {σ : Axis → ℝ} (h : σ c = 0) :
    twoReads S T σ (cross σ (Pi.single c 1)) = fun i => (σ (c + 1) ^ 2 + σ (c + 2) ^ 2
      + gap T (c + 1) (c + 2) * (σ (c + 1) ^ 2 * σ (c + 2) ^ 2)) * cross σ (Pi.single c 1) i := by
  have h10 := hT 1 0
  have h20 := hT 2 0
  have h21 := hT 2 1
  funext i
  fin_cases c <;> fin_cases i <;>
  · simp [twoReads, cross, table, gap, Fin.sum_univ_three, h10, h20, h21] at h ⊢
    rw [h]
    ring

/-- **THE FIRST ASK.** On a plane where the wave moves on both axes, the two ways of light are alike exactly when the
two tables hold the same number there. -/
theorem alike_iff (S T : Axis → Axis → ℝ) (c : Axis) {σ : Axis → ℝ} (h1 : σ (c + 1) ≠ 0) (h2 : σ (c + 2) ≠ 0) :
    σ (c + 1) ^ 2 + σ (c + 2) ^ 2 + gap S (c + 1) (c + 2) * (σ (c + 1) ^ 2 * σ (c + 2) ^ 2)
        = σ (c + 1) ^ 2 + σ (c + 2) ^ 2 + gap T (c + 1) (c + 2) * (σ (c + 1) ^ 2 * σ (c + 2) ^ 2)
      ↔ gap S (c + 1) (c + 2) = gap T (c + 1) (c + 2) := by
  constructor
  · intro h
    have hne : σ (c + 1) ^ 2 * σ (c + 2) ^ 2 ≠ 0 := mul_ne_zero (pow_ne_zero 2 h1) (pow_ne_zero 2 h2)
    exact mul_right_cancel₀ hne (by linarith)
  · intro h; rw [h]

/-- **THE SECOND ASK.** On a plane light is steady at every wave exactly when the number lies between `-2` and `-1`.
-/
theorem plane_steady_iff (D : ℝ) :
    (∀ s t : ℝ, 0 ≤ s → s ≤ 1 → 0 ≤ t → t ≤ 1 → 0 ≤ s + t + D * (s * t) ∧ s + t + D * (s * t) ≤ 1) ↔ -2 ≤ D ∧
    D ≤ -1 := by
  constructor
  · intro h
    have := h 1 1 (by norm_num) le_rfl (by norm_num) le_rfl
    constructor <;> linarith [this.1, this.2]
  · rintro ⟨h0, h1⟩ s t s0 s1 t0 t1
    have p := mul_nonneg s0 t0
    have a := mul_nonneg s0 (sub_nonneg.mpr t1)
    have b := mul_nonneg t0 (sub_nonneg.mpr s1)
    have c := mul_nonneg (sub_nonneg.mpr s1) (sub_nonneg.mpr t1)
    constructor <;> nlinarith

/-- The step's own table: `-2 q` on the diagonal, so `-4 q` on each plane. -/
theorem step_law (q : ℝ) (s : Axis → ℝ) : lawOf (-4 * q) (-4 * q) (-4 * q) s = rate q s := by
  rw [rate_expand, lawOf]; ring

/-- **THE THIRD ASK.** No law that is steady on the planes is above the step's at any wave. -/
theorem none_faster {a b c : ℝ} (ha : -2 ≤ a ∧ a ≤ -1) (hb : -2 ≤ b ∧ b ≤ -1) (hc : -2 ≤ c ∧ c ≤ -1) {s : Axis → ℝ}
    (hs : Cube s) : lawOf a b c s ≤ rate (1 / 4) s := by
  obtain ⟨x0, x1⟩ := hs 0
  obtain ⟨y0, y1⟩ := hs 1
  obtain ⟨z0, z1⟩ := hs 2
  have u0 := mul_nonneg (mul_nonneg x0 y0) (sub_nonneg.mpr z1)
  have u1 := mul_nonneg (mul_nonneg x0 z0) (sub_nonneg.mpr y1)
  have u2 := mul_nonneg (mul_nonneg y0 z0) (sub_nonneg.mpr x1)
  have v := mul_nonneg (mul_nonneg x0 y0) z0
  obtain ⟨p, rfl⟩ : ∃ p, a = -1 - p := ⟨-1 - a, by ring⟩
  obtain ⟨r, rfl⟩ : ∃ r, b = -1 - r := ⟨-1 - b, by ring⟩
  obtain ⟨t, rfl⟩ : ∃ t, c = -1 - t := ⟨-1 - c, by ring⟩
  have p0 : 0 ≤ p := by linarith [ha.2]
  have p1 : p ≤ 1 := by linarith [ha.1]
  have r0 : 0 ≤ r := by linarith [hb.2]
  have r1 : r ≤ 1 := by linarith [hb.1]
  have t0 : 0 ≤ t := by linarith [hc.2]
  have t1 : t ≤ 1 := by linarith [hc.1]
  have e : rate (1 / 4) s - lawOf (-1 - p) (-1 - r) (-1 - t) s
      = p * (s 0 * s 1 * (1 - s 2)) + r * (s 0 * s 2 * (1 - s 1)) + t * (s 1 * s 2 * (1 - s 0))
        + ((p + r + t) / 2 - (p * r + p * t + r * t) / 2 + (p ^ 2 + r ^ 2 + t ^ 2) / 4) * (s 0 * s 1 * s 2) := by
    rw [rate_quarter, lawOf]; ring
  have w : 0 ≤ (p + r + t) / 2 - (p * r + p * t + r * t) / 2 + (p ^ 2 + r ^ 2 + t ^ 2) / 4 := by
    nlinarith [mul_nonneg p0 (sub_nonneg.mpr r1), mul_nonneg r0 (sub_nonneg.mpr t1),
      mul_nonneg t0 (sub_nonneg.mpr p1)]
  have f := mul_nonneg w v
  have f0 := mul_nonneg p0 u0
  have f1 := mul_nonneg r0 u1
  have f2 := mul_nonneg t0 u2
  linarith

/-- **And it is the only one.** A law that is as fast as the step's on the three planes' corners has its three
numbers. -/
theorem fastest_is_one {a b c : ℝ} (h0 : lawOf a b c ![1, 1, 0] = rate (1 / 4) ![1, 1, 0])
    (h1 : lawOf a b c ![1, 0, 1] = rate (1 / 4) ![1, 0, 1]) (h2 : lawOf a b c ![0, 1, 1] = rate (1 / 4) ![0, 1, 1]) :
    a = -1 ∧ b = -1 ∧ c = -1 := by
  simp [lawOf, rate, keep] at h0 h1 h2
  refine ⟨?_, ?_, ?_⟩ <;> linarith

/-- **The light written in by hand is no read of this kind**: on the planes it has the step's three numbers, and off
them it is another law. -/
theorem written_not_a_read : ¬ ∃ a b c : ℝ, ∀ s : Axis → ℝ, Cube s → lawOf a b c s = written s := by
  rintro ⟨a, b, c, h⟩
  have c0 : Cube ![1, 1, 0] := fun i => by fin_cases i <;> norm_num
  have c1 : Cube ![1, 0, 1] := fun i => by fin_cases i <;> norm_num
  have c2 : Cube ![0, 1, 1] := fun i => by fin_cases i <;> norm_num
  have c3 : Cube ![1, 1, 1] := fun i => by fin_cases i <;> norm_num
  have h0 := h _ c0
  have h1 := h _ c1
  have h2 := h _ c2
  have h3 := h _ c3
  simp [lawOf, written] at h0 h1 h2 h3
  have a1 : a = -1 := by linarith
  have b1 : b = -1 := by linarith
  have d1 : c = -1 := by linarith
  subst a1 b1 d1
  norm_num at h3

end Why

/-! ## 13. Planted false forms

Each one is a false statement beside a true proof. The checker has to refuse every one. -/

/- PLANTED FALSE (must fail): a pulse goes two links a step.
theorem pulse_goes_planted {W V : Type} [AddCommGroup W] [Module ℝ W] (k q : ℝ) (hk : k ≠ 0) {a b : Axis} (h : a ≠ b)
    {s : ℤ} (hs : s = 1 ∨ s = -1) (ψ : ℤ → W) (φ : Site → V) :
    lightStep k q (pulse k a b s ψ φ) = pulse k a b s (fun m => ψ (m - 2 * s)) φ := by
  with_reducible exact pulse_goes k q hk h hs ψ φ
-/

/- PLANTED FALSE (must fail): a change of the counts on the links keeps the charge, whatever the change.
theorem step_div_planted {W V : Type} [AddCommGroup W] [Module ℝ W] (k q : ℝ) (σ τ : LState V W W) (x : Site) :
    divL (lightStep k q τ).E x = divL σ.E x := by
  with_reducible exact step_div k q σ x
-/

/- PLANTED FALSE (must fail): the part that reads the charge stands in light's law with the other sign.
theorem light_law_planted {W V : Type} [AddCommGroup W] [Module ℝ W] (k q : ℝ) (hk : k ≠ 0) (σ : LState V W W)
    (a : Axis) (x : Site) :
    (lightStep k q (lightStep k q σ)).E a x + σ.E a x
      = (2 : ℝ) • (lightStep k q σ).E a x + waveOp q ((lightStep k q σ).E a) x
        + (along q (a + 1) (along q (a + 2) (divL σ.E)) (move a 1 x)
          - along q (a + 1) (along q (a + 2) (divL σ.E)) x) := by
  with_reducible exact light_law k q hk σ a x
-/

/- PLANTED FALSE (must fail): links that are the same within `n` links give the same counts after `n + 1` steps.
theorem front_planted {W V : Type} [AddCommGroup W] [Module ℝ W] (k q : ℝ) (hk : k ≠ 0) (σ τ : LState V W W)
    (hc : ∀ y, divL σ.E y = divL τ.E y) (n : ℕ) (x : Site)
    (h : ∀ b y, Near n x y → σ.E b y = τ.E b y ∧ σ.u b y = τ.u b y) (a : Axis) :
    ((lightStep k q)^[n + 1] σ).E a x = ((lightStep k q)^[n + 1] τ).E a x := by
  with_reducible exact front k q hk σ τ hc (n + 1) x h a
-/

/- PLANTED FALSE (must fail): at the weight `1 / 4` light's rate is the one written in by hand, off the planes too.
theorem rate_quarter_planted (s : Axis → ℝ) :
    rate (1 / 4) s = s 0 + s 1 + s 2 - (s 0 * s 1 + s 0 * s 2 + s 1 * s 2) + 1 * (s 0 * s 1 * s 2) := by
  with_reducible exact rate_quarter s
-/

/- PLANTED FALSE (must fail): a wave of light turns the other way.
theorem light_wave_planted {V : Type} (k q w : ℝ) (hk : k ≠ 0) (l : Axis → ℝ) (c : Axis → ℂ) (φ : Site → V)
    (hw : Real.sin (w / 2) ^ 2 = rate q (half l)) (h0 : Complex.exp (Complex.I * w) ≠ 1) (hc : chargeOf l c = 0) :
    lightStep k q (lightWave k q w l c φ) = lightWave k q w l (fun a => Complex.exp (-(Complex.I * w)) * c a) φ := by
  with_reducible exact light_wave k q w hk l c φ hw h0 hc
-/

/- PLANTED FALSE (must fail): a wave of light has three ways.
theorem two_ways_planted {l : Axis → ℝ} (h : ∃ a, half l a ≠ 0) :
    Module.finrank ℂ (LinearMap.ker (chargeOf l)) = 3 := by
  with_reducible exact two_ways h
-/

/- PLANTED FALSE (must fail): with no neighbour read light is steady.
theorem steady_planted (q : ℝ) :
    (∀ l : Axis → ℝ, 0 ≤ rate q (half l) ∧ rate q (half l) ≤ 1) ↔ 0 ≤ q ∧ q ≤ 1 / 2 := by
  with_reducible exact steady_iff q
-/

/- PLANTED FALSE (must fail): links and squares read alone are steady at one link a step.
theorem alone_planted (k : ℝ) :
    (∀ l : Axis → ℝ, 0 ≤ k * rate 0 (half l) ∧ k * rate 0 (half l) ≤ 1) ↔ 0 ≤ k ∧ k ≤ 1 := by
  with_reducible exact alone_steady k
-/

/- PLANTED FALSE (must fail): light makes half a turn a step wherever a wave has half a turn a link on one axis.
theorem half_turn_planted {s : Axis → ℝ} (hs : Cube s) : rate (1 / 4) s = 1 ↔ ∃ a, s a = 1 := by
  with_reducible exact half_turn_iff hs
-/

/- PLANTED FALSE (must fail): counts that stand alone on such a wave keep their size.
theorem wave_grows_planted {V : Type} (k : ℝ) (hk : k ≠ 0) (l : Axis → ℝ) (c : Axis → ℂ) (φ : Site → V)
    (hc : chargeOf l c = 0) (h : (∃ a, half l a = 1) ∧ ∃ b, half l b = 0) (a : Axis) (x : Site) (n : ℕ) :
    ((lightStep k (1 / 4))^[n] (⟨fun _ _ => 0, fun b y => plane l y * c b, φ⟩ : LState V ℂ ℂ)).E a x
      = (-1) ^ n * (plane l x * c a) := by
  with_reducible exact wave_grows k hk l c φ hc h a x n
-/

/- PLANTED FALSE (must fail): at a rate between 0 and 1, its ends with it, a row never passes the sum of its first two.
theorem at_most_even_planted {y : ℝ} (h0 : 0 ≤ y) (h1 : y ≤ 1) {f : ℕ → ℂ} (hf : Row y f) (n : ℕ) :
    ‖f n‖ ≤ ‖f 0‖ + (‖f 1‖ + ‖f 0‖) := by
  with_reducible exact at_most_even h0 h1 hf n
-/

/- PLANTED FALSE (must fail): every weight up to `1 / 2` gives a slower light.
theorem fastest_planted {q : ℝ} (h : 0 ≤ q) (h' : q ≤ 1 / 2) {s : Axis → ℝ} (hs : Cube s) :
    rate q s ≤ rate (1 / 4) s := by
  with_reducible exact fastest h h' hs
-/

/- PLANTED FALSE (must fail): one link a step gives the squares' read the links' strength.
theorem mean_weights_planted {p r : Axis → ℝ} (h : ∀ a c, a ≠ c → p a * r (third a c) = 1) :
    ∃ k : ℝ, k ≠ 0 ∧ (∀ a, p a = k) ∧ ∀ a, r a = k := by
  with_reducible exact mean_weights h
-/

/- PLANTED FALSE (must fail): the way across a plane is read by the links' table.
theorem way_across_planted {S T : Axis → Axis → ℝ} (hS : ∀ i j, S i j = S j i) (c : Axis) {σ : Axis → ℝ} (h : σ c = 0) :
    twoReads S T σ (Pi.single c 1) = fun i => (σ (c + 1) ^ 2 + σ (c + 2) ^ 2
      + gap T (c + 1) (c + 2) * (σ (c + 1) ^ 2 * σ (c + 2) ^ 2)) * (Pi.single c 1 : Axis → ℝ) i := by
  with_reducible exact way_across hS c h
-/

/- PLANTED FALSE (must fail): light is steady on a plane up to the number `0`.
theorem plane_steady_planted (D : ℝ) :
    (∀ s t : ℝ, 0 ≤ s → s ≤ 1 → 0 ≤ t → t ≤ 1 → 0 ≤ s + t + D * (s * t) ∧ s + t + D * (s * t) ≤ 1)
      ↔ -2 ≤ D ∧ D ≤ 0 := by
  with_reducible exact plane_steady_iff D
-/

/- PLANTED FALSE (must fail): no law of three numbers is above the step's, steady or not.
theorem none_faster_planted {a b c : ℝ} {s : Axis → ℝ} (hs : Cube s) : lawOf a b c s ≤ rate (1 / 4) s := by
  with_reducible exact none_faster (a := a) (b := b) (c := c) hs hs hs hs
-/

/- PLANTED FALSE (must fail): the light written in by hand is such a read.
theorem written_planted : ∃ a b c : ℝ, ∀ s : Axis → ℝ, Cube s → lawOf a b c s = written s := by
  with_reducible exact written_not_a_read
-/

/- PLANTED FALSE (must fail): the still wave's counts grow too.
theorem still_wave_planted {W V : Type} [AddCommGroup W] [Module ℝ W] (k q : ℝ) (c : Axis → W) (φ : Site → V) (n : ℕ)
    (d : Axis → W) : (lightStep k q)^[n] (⟨fun a _ => d a, fun a _ => c a, φ⟩ : LState V W W)
      = ⟨fun a _ => d a + ((n : ℝ) * k) • c a, fun a _ => c a + ((n : ℝ) * k) • c a, φ⟩ := by
  with_reducible exact still_wave k q c φ n d
-/

/- PLANTED FALSE (must fail): in every direction light's waves go at most half as far.
theorem speed_bound_planted {l v : Axis → ℝ} {w : ℝ → ℝ} {w' t : ℝ} (hw : HasDerivAt w w' t)
    (h : ∀ τ, Real.sin (w τ / 2) ^ 2 = rate (1 / 4) (half fun a => l a + τ * v a)) (h0 : Real.sin (w t) ≠ 0) :
    w' ^ 2 ≤ (∑ a : Axis, v a ^ 2) / 4 := by
  with_reducible exact speed_bound hw h h0
-/

/- PLANTED FALSE (must fail): the light written in by hand makes half a turn a step on lines alone.
theorem written_half_turn_planted (s : Axis → ℝ) : written s = 1 ↔ (∃ a, s a = 1) ∧ ∃ b, s b = 0 := by
  with_reducible exact written_half_turn s
-/

/- PLANTED FALSE (must fail): this light turns at least as far past a cell's zone too.
theorem rounder_planted {s : Axis → ℝ} (hs : ∀ a, 0 ≤ s a ∧ s a ≤ 1) :
    1 - 2 * rate (1 / 4) s ≤ (1 - 2 * s 0) * (1 - 2 * s 1) * (1 - 2 * s 2) := by
  with_reducible exact rounder hs
-/

end

end CIRISHolon.LightStep
