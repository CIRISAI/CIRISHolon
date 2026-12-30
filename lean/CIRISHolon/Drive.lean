/-
CIRISHolon.Drive: the drive, why a region of a quantum walk can carry signals
faster than its surroundings, with no momentum spent, as a local operation on
one lattice.

The setting is the walk's line reduction. A site is a pair `(y, s)`: a position
`y` in half-cells along the driven axis and a spin sector `s` (`true` moves
right, `false` moves left). A step is a bijection of the sites. The walk's hop of
length `z` is the conditional shift `(y, true) ↦ (y + z, true)`,
`(y, false) ↦ (y - z, false)`. An on-site operation mixes the two spins at one
site and never changes `y`. Amplitudes are not modelled: a state is represented
by its support, a set of sites, and a step is a rule saying where each site's
weight can go.

PROVED.

  * `shift_perm`               The conditional shift by `z` is a bijection of the
                               sites, with the shift by `-z` as its inverse.
  * `front_le_reach`           Hard cone. Steps of reach `r₁ … rₙ` compose to
                               reach at most `r₁ + … + rₙ`.
  * `onsite_front_zero`        Every on-site operation, position dependent or
                               not, has reach 0: no on-site operation moves the
                               front.
  * `front_attained`           The plain shift of reach `z` has front exactly
                               `n·z` after `n` steps.
  * `whole_hop_front`          A beat whose hops along the axis total `N_h`
                               half-cells has front exactly `N_h` per beat.
  * `undriven_extra_doubled`   The undriven beat spends 6 half-cells. One extra
                               half-cell hop gives 7, which is 7/6 of the
                               undriven front. Doubled hops give 12, which is 2.
  * `front_in_sixths`          The front per beat is a whole number of half-cells,
                               so no hard front lies strictly between 6 and 7.
  * `four_extra_and_tripled`   An extra half-cell hop after each of the four
                               single hops gives 10, which is 5/3 of the undriven
                               front. Tripled hops give 18, which is 3. With
                               `undriven_extra_doubled` these are the four whole-
                               hop fronts DRIFT-2 read on the walk: exactly 7/6,
                               5/3, 2 and 3 cells per frame, the weight beyond
                               each exactly zero
                               (`conformance/omega/DRIFT2_RESULTS_LINE.md`).
  * `naive_slab_not_injective`, `naive_slab_not_surjective`
                               A spin-preserving shift whose hop length is 1
                               outside a slab and 2 inside it has a clash and a
                               hole. Position-dependent hop length alone is not a
                               step.
  * `slab_perm`                A slab with doubled hops and a spin-flip wall rule
                               IS a bijection of the sites, with displacement at
                               most 2. A faster region is a legitimate local
                               bijection on one lattice. The wall moves the one
                               clashing right-mover into the hole of the left
                               sector, and the one clashing left-mover into the
                               hole of the right sector (a spin flip at the wall).
  * `slab_front_inside`, `slab_front_outside_*`, `slab_front_twice`
                               Deep inside the slab a site moves exactly `2n`
                               half-cells in `n` steps, deep outside exactly `n`:
                               the front inside is twice the front outside.
  * `net_flux_const`           For any bijection of the sites with bounded
                               displacement, the net flux through a cut (sites
                               crossing left to right minus sites crossing right
                               to left) is the same at every cut.
  * `slab_flux_zero`, `slab_sector_flux_outside`, `slab_sector_flux_inside`
                               The slab's net flux is 0 at every cut, the same as
                               the plain shift (`shift_flux_zero`). The crossing
                               count per direction is 1 outside and 2 inside. The
                               flux law restricts the net flux and does not
                               restrict the front.
  * `two_tick_slab`            The second construction (the beat everywhere, then
                               the beat again restricted to the slab with a
                               reflecting bijective boundary) is a bijection; a
                               site deep inside moves `2z` per outside tick, a
                               site outside moves `z`.
  * `m_tick_slab_perm`, `m_tick_slab_bulk`, `reverse_slab_undoes`
                               The `m`-tick slab `U_m = W_slab^(m-1) ∘ W_full`
                               (an integer power of the reflecting restricted
                               hop, so `m - 1` may be negative) is a bijection
                               for every integer `m`. A site deep inside moves
                               exactly `m` plain steps per outside tick; for
                               `m = -1` it moves by the inverse step. A region
                               can be run backward: a site inside and far from
                               the walls that takes `n` plain ticks and then `n`
                               ticks of `U_(-1)` returns exactly to itself, and a
                               site outside the slab, which `U_(-1)` treats as
                               the plain walk, has moved `2n` steps on. What is
                               inside and far from the walls retraces exactly;
                               the walls bound how far in and for how long.
  * `bulk_translation_invariant`
                               The slab commutes with translation by `t` at every
                               site where the site and its translate lie in the
                               same bulk region (the slab interior, the left
                               exterior or the right exterior). Translation
                               invariance in the bulk is what "momentum is
                               conserved inside, the walls take the difference"
                               means here. `wall_breaks_translation` exhibits the
                               site at the wall where it fails.

SCOPE.

  * Every statement is about supports and bijections of sites. The reach of a
    step is a bound on position change; the front of a support is its extreme
    position.
  * The slab is a pair of integers `a < b`, the sites `a ≤ y < b`. `slab_perm`
    needs only `a < b`. The orbit statements carry their own explicit distance
    conditions from the walls. The per-direction crossing counts need the cut
    and its window of radius 2 to lie wholly outside the slab (`c + 2 < a`) or
    wholly in its interior (`a + 3 ≤ c` and `c + 4 ≤ b`).
  * The wall rule used is the one that moves the clashing sites into the
    opposite sector's holes. For slab `[a, b)`:
        (y, true)  ↦ (y + 2, true)    for a ≤ y ≤ b - 2
        (b - 1, true) ↦ (b - 2, false)
        (y, false) ↦ (y - 2, false)   for a + 1 ≤ y ≤ b - 1
        (a, false) ↦ (a + 1, true)
        outside the slab: (y, true) ↦ (y + 1, true), (y, false) ↦ (y - 1, false).
    This is the nearest-position matching of clashes to holes.
  * The flux invariant is formalised for a bijection of `ℤ × Bool` with a bound
    `r` on displacement; the crossing sites of a cut are counted inside the
    window of positions `c - r … c + r`, which holds all of them.
  * The reversed slab statements carry explicit distances. `m_tick_slab_bulk`
    needs `|m| z + 2 z` between the site and each wall. `reverse_slab_undoes`
    needs `3 z` from the wall the site walks away from, and the excursion
    `n z` plus `3 z` before the wall it walks toward. Outside the slab the
    statements need the whole `2n`-tick path to stay on one side. A site near
    a wall is not covered: it is reflected, and its return is not claimed.
  * The two-tick construction uses one hop length `z` per tick with
    `0 ≤ z ≤ b - a`.

NOT IN THIS FILE. Amplitudes, the on-site rotations of the walk, group
velocity, and the reflection at the wall. This file proves the carrier exists
and that its front is twice the outside front. DRIFT-2 read the rest on the
walk (`conformance/omega/DRIFT2_RESULTS_LINE.md`, `DRIFT2_RESULTS_RAMP.md`):
on-site operations leave the front at exactly one cell per frame, as
`onsite_front_zero` proves; the whole-hop fronts land exactly where
`whole_hop_front` puts them; a smooth turn of strength `lambda` moves the bulk at
`1 + lambda`, and the speed inside a driven region is `1 + lambda` to six
figures; and the walk's reflection against ramp time differs from the
textbook's at 2,770 points of the reachable window, which is the bench
proposal. The limits of a single clock on a chip are `CIRISHolon.ChipLimits`.
-/
import Mathlib.Data.Int.Interval
import Mathlib.Data.Fintype.Prod
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Algebra.BigOperators.Group.Finset.Lemmas
import Mathlib.Algebra.BigOperators.Group.Finset.Piecewise
import Mathlib.Algebra.BigOperators.Group.Finset.Sigma
import Mathlib.Algebra.BigOperators.Group.Finset.Powerset
import Mathlib.Algebra.BigOperators.Group.Finset.Pi
import Mathlib.Algebra.BigOperators.Group.Finset.Indicator
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.GroupTheory.Perm.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring
import Mathlib.Tactic.NormNum

namespace CIRISHolon.Drive

open Finset

/-- A site: position in half-cells along the driven axis, and spin sector
(`true` moves right, `false` moves left). -/
abbrev Site := ℤ × Bool

/-- Closes the goals this file produces: an equation of sites, or an integer
fact, from the hypotheses in context. -/
local macro "drive_close" : tactic => `(tactic| first
  | omega
  | (simp only [Prod.mk.injEq, eq_self_iff_true, and_true, true_and, Bool.false_eq_true,
      Bool.true_eq_false, and_false, false_and]; omega)
  | (simp only [Prod.mk.injEq, eq_self_iff_true, and_true, true_and, Bool.false_eq_true,
      Bool.true_eq_false, and_false, false_and]))

/-! ### 1. The conditional shift is a bijection -/

/-- The walk's hop of length `z`: right-movers go `z` half-cells right, left-movers
`z` half-cells left. -/
def shiftFn (z : ℤ) : Site → Site
  | (y, true) => (y + z, true)
  | (y, false) => (y - z, false)

/-- The shift by `-z` undoes the shift by `z`. -/
theorem shiftFn_inv_left (z : ℤ) (p : Site) : shiftFn (-z) (shiftFn z p) = p := by
  obtain ⟨y, s⟩ := p
  cases s <;> simp only [shiftFn] <;> drive_close

/-- The conditional shift as a permutation of the sites. -/
def shiftEquiv (z : ℤ) : Equiv.Perm Site where
  toFun := shiftFn z
  invFun := shiftFn (-z)
  left_inv p := shiftFn_inv_left z p
  right_inv p := by
    have := shiftFn_inv_left (-z) p
    rwa [neg_neg] at this

/-- **The conditional shift is a bijection**, with the shift by `-z` as its
explicit inverse. -/
theorem shift_perm (z : ℤ) :
    ∃ e : Equiv.Perm Site, (∀ p, e p = shiftFn z p) ∧ (∀ p, e.symm p = shiftFn (-z) p) :=
  ⟨shiftEquiv z, fun _ => rfl, fun _ => rfl⟩

/-! ### 2. The hard cone -/

/-- A support-level step: each site sends its weight to a set of sites. -/
abbrev Step := Site → Set Site

/-- A step has reach `r` when every site's image lies within `r` half-cells of it. -/
def Reach (T : Step) (r : ℕ) : Prop := ∀ p q, q ∈ T p → |q.1 - p.1| ≤ (r : ℤ)

/-- An on-site step never changes position (it may mix the two spins, with any
position-dependent rule). -/
def OnSite (T : Step) : Prop := ∀ p q, q ∈ T p → q.1 = p.1

/-- The image of a support under a step. -/
def applyStep (T : Step) (S : Set Site) : Set Site := {q | ∃ p ∈ S, q ∈ T p}

/-- A deterministic site map as a step. -/
def ofFn (f : Site → Site) : Step := fun p => {f p}

/-- The support after `n` steps of the sequence `steps`. -/
def run (steps : ℕ → Step) : ℕ → Set Site → Set Site
  | 0, S => S
  | n + 1, S => applyStep (steps n) (run steps n S)

/-- A site map with displacement at most `r` is a step of reach `r`. -/
theorem ofFn_reach {f : Site → Site} {r : ℕ} (h : ∀ p, |(f p).1 - p.1| ≤ (r : ℤ)) :
    Reach (ofFn f) r := by
  intro p q hq
  have : q = f p := hq
  rw [this]
  exact h p

/-- On-site operations have reach 0. -/
theorem onSite_reach_zero {T : Step} (h : OnSite T) : Reach T 0 := by
  intro p q hq
  have := h p q hq
  simp [this]

/-- **Hard cone (A1).** Steps of reach `r₀, r₁, …` compose to reach at most their
sum: after `n` steps every site of the support lies within `r₀ + … + r_{n-1}`
half-cells of the starting site. -/
theorem front_le_reach (steps : ℕ → Step) (r : ℕ → ℕ) (h : ∀ i, Reach (steps i) (r i))
    (p : Site) (n : ℕ) :
    ∀ q ∈ run steps n {p}, |q.1 - p.1| ≤ ∑ i ∈ Finset.range n, (r i : ℤ) := by
  induction n with
  | zero =>
    intro q hq
    have hq' : q = p := hq
    rw [hq']
    simp
  | succ n ih =>
    intro q hq
    have hq2 : q ∈ applyStep (steps n) (run steps n {p}) := hq
    obtain ⟨p', hp', hq'⟩ := hq2
    have h1 := h n p' q hq'
    have h2 := ih p' hp'
    have h3 := abs_sub_le q.1 p'.1 p.1
    rw [Finset.sum_range_succ]
    linarith

/-- **No on-site operation moves the front.** However many on-site steps are
applied, with any position-dependent spin mixing, the support stays at the
starting position. -/
theorem onsite_front_zero (steps : ℕ → Step) (h : ∀ i, OnSite (steps i)) (p : Site) (n : ℕ) :
    ∀ q ∈ run steps n {p}, q.1 = p.1 := by
  induction n with
  | zero =>
    intro q hq
    have hq' : q = p := hq
    rw [hq']
  | succ n ih =>
    intro q hq
    have hq2 : q ∈ applyStep (steps n) (run steps n {p}) := hq
    obtain ⟨p', hp', hq'⟩ := hq2
    rw [h n p' q hq', ih p' hp']

/-- One step of a site map moves a one-site support to one site. -/
theorem apply_ofFn_singleton (f : Site → Site) (p : Site) :
    applyStep (ofFn f) {p} = {f p} := by
  ext q
  simp [applyStep, ofFn]

/-- **The front is attained.** The plain shift of reach `z` moves a right-mover
exactly `n·z` half-cells in `n` steps, so the bound of `front_le_reach` is tight. -/
theorem front_attained (z y : ℤ) (n : ℕ) :
    run (fun _ => ofFn (shiftFn z)) n {(y, true)} = {(y + (n : ℤ) * z, true)} := by
  induction n with
  | zero => simp [run]
  | succ n ih =>
    have e : y + (n : ℤ) * z + z = y + ((n + 1 : ℕ) : ℤ) * z := by push_cast; ring
    simp only [run, ih, apply_ofFn_singleton, shiftFn]
    rw [e]

/-! ### 3. Whole hops: the front comes in whole half-cells -/

/-- A beat as the list of its hop lengths along the axis, in half-cells,
applied in order. -/
def beatFn : List ℕ → Site → Site
  | [], p => p
  | h :: hs, p => beatFn hs (shiftFn (h : ℤ) p)

/-- A beat moves a right-mover by the total of its hops. -/
theorem beatFn_true (hops : List ℕ) (y : ℤ) :
    beatFn hops (y, true) = (y + (hops.sum : ℤ), true) := by
  induction hops generalizing y with
  | nil => simp [beatFn]
  | cons h hs ih =>
    simp only [beatFn, shiftFn, ih, List.sum_cons, Nat.cast_add]
    rw [add_assoc]

/-- A beat moves a left-mover by the total of its hops, the other way. -/
theorem beatFn_false (hops : List ℕ) (y : ℤ) :
    beatFn hops (y, false) = (y - (hops.sum : ℤ), false) := by
  induction hops generalizing y with
  | nil => simp [beatFn]
  | cons h hs ih =>
    simp only [beatFn, shiftFn, ih, List.sum_cons, Nat.cast_add]
    rw [sub_sub]

/-- A beat has reach exactly the total of its hops (as an upper bound). -/
theorem beat_reach (hops : List ℕ) : Reach (ofFn (beatFn hops)) hops.sum := by
  apply ofFn_reach
  rintro ⟨y, s⟩
  cases s
  · rw [beatFn_false]
    dsimp only
    rw [abs_le]
    constructor <;> omega
  · rw [beatFn_true]
    dsimp only
    rw [abs_le]
    constructor <;> omega

/-- **Whole-hop front.** A beat whose hops along the axis total `N_h` half-cells
has front exactly `N_h` per beat: after `n` beats a right-mover sits exactly
`n · N_h` half-cells from where it started, and the beat's reach is `N_h`. -/
theorem whole_hop_front (hops : List ℕ) (y : ℤ) (n : ℕ) :
    run (fun _ => ofFn (beatFn hops)) n {(y, true)} = {(y + (n : ℤ) * (hops.sum : ℤ), true)} ∧
    Reach (ofFn (beatFn hops)) hops.sum := by
  refine ⟨?_, beat_reach hops⟩
  induction n with
  | zero => simp [run]
  | succ n ih =>
    have e : y + (n : ℤ) * (hops.sum : ℤ) + (hops.sum : ℤ)
        = y + ((n + 1 : ℕ) : ℤ) * (hops.sum : ℤ) := by push_cast; ring
    simp only [run, ih, apply_ofFn_singleton, beatFn_true]
    rw [e]

/-- The undriven beat along one axis: five hops of 1, 1, 1, 1, 2 half-cells. -/
def undrivenBeat : List ℕ := [1, 1, 1, 1, 2]

/-- One extra half-cell hop after the 2. -/
def extraBeat : List ℕ := [1, 1, 1, 1, 2, 1]

/-- Every hop doubled. -/
def doubledBeat : List ℕ := [2, 2, 2, 2, 4]

/-- **The three fronts.** The undriven beat spends 6 half-cells, one cell per
frame of a three-frame beat. One extra whole half-cell hop makes it 7, which is
7/6 of the undriven front. Doubled hops make it 12, which is exactly twice. -/
theorem undriven_extra_doubled :
    undrivenBeat.sum = 6 ∧ extraBeat.sum = 7 ∧ doubledBeat.sum = 12 ∧
    (extraBeat.sum : ℚ) / undrivenBeat.sum = 7 / 6 ∧
    (doubledBeat.sum : ℚ) / undrivenBeat.sum = 2 := by
  have h6 : undrivenBeat.sum = 6 := by decide
  have h7 : extraBeat.sum = 7 := by decide
  have h12 : doubledBeat.sum = 12 := by decide
  refine ⟨h6, h7, h12, ?_, ?_⟩
  · rw [h6, h7]; norm_num
  · rw [h6, h12]; norm_num

/-- An extra half-cell hop after each of the four single hops (DRIFT-2's WH-B). -/
def fourExtraBeat : List ℕ := [1, 1, 1, 1, 1, 1, 1, 1, 2]

/-- Every hop tripled (DRIFT-2's `D_3`). -/
def tripledBeat : List ℕ := [3, 3, 3, 3, 6]

/-- **The other two whole-hop fronts.** Four extra half-cell hops make the beat
spend 10 half-cells, 5/3 of the undriven front. Tripled hops make it 18, exactly
three times. DRIFT-2's line arm read all four whole-hop fronts on the walk at
exactly these values, with nothing beyond them. -/
theorem four_extra_and_tripled :
    fourExtraBeat.sum = 10 ∧ tripledBeat.sum = 18 ∧
    (fourExtraBeat.sum : ℚ) / undrivenBeat.sum = 5 / 3 ∧
    (tripledBeat.sum : ℚ) / undrivenBeat.sum = 3 := by
  have h6 : undrivenBeat.sum = 6 := by decide
  have h10 : fourExtraBeat.sum = 10 := by decide
  have h18 : tripledBeat.sum = 18 := by decide
  refine ⟨h10, h18, ?_, ?_⟩
  · rw [h6, h10]; norm_num
  · rw [h6, h18]; norm_num

/-- **Steps of 1/6.** The front per beat of any whole-hop beat is a whole number
of half-cells. A front above the undriven 6 is at least 7, so no hard front lies
strictly between 1 and 7/6 of the undriven front. -/
theorem front_in_sixths (hops : List ℕ) (h : 6 < hops.sum) :
    7 ≤ hops.sum ∧ (7 : ℚ) / 6 ≤ (hops.sum : ℚ) / 6 := by
  have h7 : 7 ≤ hops.sum := by omega
  refine ⟨h7, ?_⟩
  have : (7 : ℚ) ≤ (hops.sum : ℚ) := by exact_mod_cast h7
  linarith

/-! ### 4. The naive slab is not a step -/

/-- Hop length 2 inside the slab `[a, b)`, 1 outside. -/
def hopLen (a b y : ℤ) : ℤ := if a ≤ y ∧ y < b then 2 else 1

/-- The spin-preserving position-dependent shift. -/
def naiveFn (a b : ℤ) : Site → Site
  | (y, true) => (y + hopLen a b y, true)
  | (y, false) => (y - hopLen a b y, false)

/-- **The true part of A9: the naive slab clashes.** Right-movers from `b - 1`
(inside) and `b` (outside) both land on `b + 1`. -/
theorem naive_slab_not_injective {a b : ℤ} (hab : a < b) :
    ¬ Function.Injective (naiveFn a b) := by
  intro hinj
  have h1 : hopLen a b (b - 1) = 2 := by
    unfold hopLen; rw [if_pos (by omega)]
  have h2 : hopLen a b b = 1 := by
    unfold hopLen; rw [if_neg (by omega)]
  have h : naiveFn a b (b - 1, true) = naiveFn a b (b, true) := by
    simp only [naiveFn, h1, h2]
    drive_close
  have := congrArg Prod.fst (hinj h)
  change b - 1 = b at this
  omega

/-- **The true part of A9: the naive slab has a hole.** The right-mover site
`(a + 1, true)` is the image of no site. -/
theorem naive_slab_not_surjective {a b : ℤ} (hab : a < b) :
    ¬ Function.Surjective (naiveFn a b) := by
  intro hs
  obtain ⟨⟨y, s⟩, hp⟩ := hs (a + 1, true)
  cases s
  · simp [naiveFn] at hp
  · simp only [naiveFn, hopLen] at hp
    split_ifs at hp <;> simp only [Prod.mk.injEq] at hp <;> omega

/-! ### 5. The slab with a spin-flip wall: a bijection -/

/-- The doubled-hop slab `[a, b)` with the spin-flip wall rule. -/
def slabFn (a b : ℤ) : Site → Site
  | (y, true) =>
    if a ≤ y ∧ y < b then (if y = b - 1 then (b - 2, false) else (y + 2, true))
    else (y + 1, true)
  | (y, false) =>
    if a ≤ y ∧ y < b then (if y = a then (a + 1, true) else (y - 2, false))
    else (y - 1, false)

/-- The explicit inverse of the slab map. -/
def slabInv (a b : ℤ) : Site → Site
  | (y, true) =>
    if a + 2 ≤ y ∧ y ≤ b then (y - 2, true)
    else if y = a + 1 then (a, false) else (y - 1, true)
  | (y, false) =>
    if a - 1 ≤ y ∧ y ≤ b - 3 then (y + 2, false)
    else if y = b - 2 then (b - 1, true) else (y + 1, false)

/-- The slab as a permutation of the sites. -/
def slabEquiv (a b : ℤ) (hab : a < b) : Equiv.Perm Site where
  toFun := slabFn a b
  invFun := slabInv a b
  left_inv := by
    rintro ⟨y, s⟩
    cases s <;>
      (simp only [slabFn]; split_ifs <;> simp only [slabInv] <;> split_ifs <;> drive_close)
  right_inv := by
    rintro ⟨y, s⟩
    cases s <;>
      (simp only [slabInv]; split_ifs <;> simp only [slabFn] <;> split_ifs <;> drive_close)

/-- Displacement of the slab map is at most 2 half-cells. -/
theorem slab_reach (a b : ℤ) : ∀ p, |(slabFn a b p).1 - p.1| ≤ ((2 : ℕ) : ℤ) := by
  rintro ⟨y, s⟩
  cases s <;>
    (simp only [slabFn]; split_ifs <;> dsimp only <;> rw [abs_le] <;> constructor <;> omega)

/-- **A faster region is a legitimate local bijection on one lattice.** The slab
with hop length 2 inside and 1 outside, and the spin-flip wall rule, is a
bijection of the sites with displacement at most 2. -/
theorem slab_perm (a b : ℤ) (hab : a < b) :
    ∃ e : Equiv.Perm Site, (∀ p, e p = slabFn a b p) ∧
      (∀ p, e.symm p = slabInv a b p) ∧ ∀ p, |(e p).1 - p.1| ≤ ((2 : ℕ) : ℤ) :=
  ⟨slabEquiv a b hab, fun _ => rfl, fun _ => rfl, slab_reach a b⟩

/-- The slab map is bijective. -/
theorem slab_bij (a b : ℤ) (hab : a < b) : Function.Bijective (slabFn a b) :=
  (slabEquiv a b hab).bijective

/-- The slab is a step of reach 2, so it never carries a front faster than 2
half-cells per step. -/
theorem slab_front_le (a b : ℤ) (p : Site) (n : ℕ) :
    ∀ q ∈ run (fun _ => ofFn (slabFn a b)) n {p}, |q.1 - p.1| ≤ 2 * (n : ℤ) := by
  intro q hq
  have h := front_le_reach (fun _ => ofFn (slabFn a b)) (fun _ => 2)
    (fun _ => ofFn_reach (slab_reach a b)) p n q hq
  simpa [mul_comm] using h

/-! ### 6. Fronts inside and outside the slab -/

/-- **Deep inside, 2 half-cells per step.** A right-mover inside the slab, with room
for `n` steps before the right wall, moves exactly `2n` half-cells in `n` steps. -/
theorem slab_front_inside (a b y : ℤ) (n : ℕ) (h1 : a ≤ y) (h2 : y + 2 * (n : ℤ) ≤ b) :
    (slabFn a b)^[n] (y, true) = (y + 2 * (n : ℤ), true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih']
    simp only [slabFn]
    split_ifs <;> drive_close

/-- Deep inside, left-movers: exactly `2n` half-cells to the left in `n` steps. -/
theorem slab_front_inside_left (a b y : ℤ) (n : ℕ) (hb : y < b)
    (h : a - 1 ≤ y - 2 * (n : ℤ)) :
    (slabFn a b)^[n] (y, false) = (y - 2 * (n : ℤ), false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih']
    simp only [slabFn]
    split_ifs <;> drive_close

/-- Deep outside on the left, 1 half-cell per step for right-movers. -/
theorem slab_front_outside_left (a b y : ℤ) (n : ℕ) (h : y + (n : ℤ) ≤ a) :
    (slabFn a b)^[n] (y, true) = (y + (n : ℤ), true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih']
    simp only [slabFn]
    split_ifs <;> drive_close

/-- Deep outside on the right, 1 half-cell per step for right-movers. -/
theorem slab_front_outside_right (a b y : ℤ) (n : ℕ) (h : b ≤ y) :
    (slabFn a b)^[n] (y, true) = (y + (n : ℤ), true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Function.iterate_succ_apply', ih]
    simp only [slabFn]
    split_ifs <;> drive_close

/-- Deep outside on the left, 1 half-cell per step for left-movers. -/
theorem slab_front_outside_left_false (a b y : ℤ) (n : ℕ) (h : y < a) (hab : a < b) :
    (slabFn a b)^[n] (y, false) = (y - (n : ℤ), false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Function.iterate_succ_apply', ih]
    simp only [slabFn]
    split_ifs <;> drive_close

/-- Deep outside on the right, 1 half-cell per step for left-movers, while the
orbit stays right of the slab. -/
theorem slab_front_outside_right_false (a b y : ℤ) (n : ℕ) (h : b - 1 + (n : ℤ) ≤ y) :
    (slabFn a b)^[n] (y, false) = (y - (n : ℤ), false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih']
    simp only [slabFn]
    split_ifs <;> drive_close

/-- **The front inside the slab is twice the front outside.** In the same number
of steps `n`, a right-mover deep inside moves twice as far as one deep outside. -/
theorem slab_front_twice (a b yi yo : ℤ) (n : ℕ) (hi1 : a ≤ yi)
    (hi2 : yi + 2 * (n : ℤ) ≤ b) (ho : b ≤ yo) :
    ((slabFn a b)^[n] (yi, true)).1 - yi = 2 * (((slabFn a b)^[n] (yo, true)).1 - yo) := by
  rw [slab_front_inside a b yi n hi1 hi2, slab_front_outside_right a b yo n ho]
  dsimp only
  ring

/-! ### 7. The flux invariant -/

/-- The window of sites with positions within `r` of the cut `c`. -/
def window (r : ℕ) (c : ℤ) : Finset Site := Finset.Icc (c - r) (c + r) ×ˢ Finset.univ

/-- Membership in the window. -/
theorem mem_window {r : ℕ} {c : ℤ} {p : Site} :
    p ∈ window r c ↔ c - r ≤ p.1 ∧ p.1 ≤ c + r := by
  simp [window, Finset.mem_product, Finset.mem_Icc]

/-- The number of sites crossing the cut `c` from left to right (from a position
`< c` to a position `≥ c`), counted in the window of radius `r`. -/
def crossR (f : Site → Site) (r : ℕ) (c : ℤ) : ℕ :=
  ((window r c).filter fun p => p.1 < c ∧ c ≤ (f p).1).card

/-- The number of sites crossing the cut `c` from right to left. -/
def crossL (f : Site → Site) (r : ℕ) (c : ℤ) : ℕ :=
  ((window r c).filter fun p => (f p).1 < c ∧ c ≤ p.1).card

/-- The net flux through the cut `c`: left-to-right crossings minus right-to-left. -/
def flux (f : Site → Site) (r : ℕ) (c : ℤ) : ℤ := (crossR f r c : ℤ) - (crossL f r c : ℤ)

/-- Counting a filter as a sum of indicators. -/
theorem cast_card_filter (s : Finset Site) (P : Site → Prop) [DecidablePred P] :
    ((s.filter P).card : ℤ) = ∑ p ∈ s, if P p then (1 : ℤ) else 0 := by
  first
    | exact (Finset.sum_boole _ _).symm
    | (rw [Finset.card_filter]; push_cast; rfl)
    | simp [Finset.card_filter]

/-- The summand of the flux: a site contributes 1 if it starts left of the cut and
0 if it ends left of the cut, with the difference taken. -/
def gTerm (f : Site → Site) (c : ℤ) (p : Site) : ℤ :=
  (if p.1 < c then 1 else 0) - (if (f p).1 < c then 1 else 0)

/-- The flux as a sum of the indicator difference over the window. -/
theorem flux_eq_sum (f : Site → Site) (r : ℕ) (c : ℤ) :
    flux f r c = ∑ p ∈ window r c, gTerm f c p := by
  unfold flux crossR crossL
  rw [cast_card_filter, cast_card_filter, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun p _ => ?_
  unfold gTerm
  split_ifs <;> omega

/-- With bounded displacement the sum may be taken over any finite set holding the
window: the terms outside the window vanish. -/
theorem flux_eq_sum_of_subset {f : Site → Site} {r : ℕ} {c : ℤ} {S : Finset Site}
    (hr : ∀ p, |(f p).1 - p.1| ≤ (r : ℤ)) (hS : window r c ⊆ S) :
    flux f r c = ∑ p ∈ S, gTerm f c p := by
  rw [flux_eq_sum]
  apply Finset.sum_subset hS
  intro p _ hp
  rw [mem_window] at hp
  have := abs_le.mp (hr p)
  unfold gTerm
  split_ifs <;> omega

/-- Exactly two sites of a bijection with bounded displacement land in any one
column. -/
theorem preimage_column_card (f : Site → Site) (hf : Function.Bijective f) (r : ℕ)
    (hr : ∀ p, |(f p).1 - p.1| ≤ (r : ℤ)) (c : ℤ) :
    ((window (r + 1) c).filter (fun p => (f p).1 = c)).card = 2 := by
  obtain ⟨hinj, hsurj⟩ := hf
  have hg : ∀ q, f (Function.surjInv hsurj q) = q := Function.surjInv_eq hsurj
  have hmem : ∀ q : Site, q.1 = c → Function.surjInv hsurj q ∈ window (r + 1) c := by
    intro q hq
    have h1 := abs_le.mp (hr (Function.surjInv hsurj q))
    rw [hg q, hq] at h1
    rw [mem_window]
    omega
  have hne : Function.surjInv hsurj (c, true) ≠ Function.surjInv hsurj (c, false) := by
    intro h
    have := congrArg f h
    rw [hg, hg] at this
    simp at this
  have hset : (window (r + 1) c).filter (fun p => (f p).1 = c)
      = {Function.surjInv hsurj (c, true), Function.surjInv hsurj (c, false)} := by
    ext p
    simp only [Finset.mem_filter, Finset.mem_insert, Finset.mem_singleton]
    constructor
    · rintro ⟨_, hp⟩
      rcases hfp : f p with ⟨y, s⟩
      rw [hfp] at hp
      have hy : y = c := hp
      cases s
      · right
        apply hinj
        rw [hg, hfp, hy]
      · left
        apply hinj
        rw [hg, hfp, hy]
    · rintro (h | h)
      · rw [h]
        exact ⟨hmem (c, true) rfl, by simp [hg]⟩
      · rw [h]
        exact ⟨hmem (c, false) rfl, by simp [hg]⟩
  rw [hset, Finset.card_pair hne]

/-- The count of sites landing in column `c` is 2, as a sum. -/
theorem col_sum (f : Site → Site) (hf : Function.Bijective f) (r : ℕ)
    (hr : ∀ p, |(f p).1 - p.1| ≤ (r : ℤ)) (c : ℤ) :
    ∑ p ∈ window (r + 1) c, (if (f p).1 = c then (1 : ℤ) else 0) = 2 := by
  have h := cast_card_filter (window (r + 1) c) (fun p => (f p).1 = c)
  rw [preimage_column_card f hf r hr c] at h
  rw [← h]
  norm_num

/-- The count of sites starting in column `c` is 2, as a sum. -/
theorem col_sum_id (r : ℕ) (c : ℤ) :
    ∑ p ∈ window (r + 1) c, (if p.1 = c then (1 : ℤ) else 0) = 2 :=
  col_sum id Function.bijective_id r (fun p => by simp) c

/-- The flux through the cut `c + 1` equals the flux through the cut `c`. -/
theorem flux_succ (f : Site → Site) (hf : Function.Bijective f) (r : ℕ)
    (hr : ∀ p, |(f p).1 - p.1| ≤ (r : ℤ)) (c : ℤ) :
    flux f r (c + 1) = flux f r c := by
  have hs0 : window r c ⊆ window (r + 1) c := by
    intro p hp
    rw [mem_window] at hp ⊢
    omega
  have hs1 : window r (c + 1) ⊆ window (r + 1) c := by
    intro p hp
    rw [mem_window] at hp ⊢
    omega
  rw [flux_eq_sum_of_subset hr hs1, flux_eq_sum_of_subset hr hs0]
  rw [← sub_eq_zero, ← Finset.sum_sub_distrib]
  have key : ∀ p : Site, gTerm f (c + 1) p - gTerm f c p
      = (if p.1 = c then (1 : ℤ) else 0) - (if (f p).1 = c then 1 else 0) := by
    intro p
    unfold gTerm
    split_ifs <;> omega
  rw [Finset.sum_congr rfl (fun p _ => key p), Finset.sum_sub_distrib]
  linarith [col_sum_id r c, col_sum f hf r hr c]

/-- **The flux invariant.** For a bijection of the sites with displacement at most
`r`, the net flux through a cut is the same at every cut. -/
theorem net_flux_const (f : Site → Site) (hf : Function.Bijective f) (r : ℕ)
    (hr : ∀ p, |(f p).1 - p.1| ≤ (r : ℤ)) (c c' : ℤ) : flux f r c = flux f r c' := by
  have h0 : ∀ c : ℤ, flux f r c = flux f r 0 := by
    intro c
    refine Int.induction_on c rfl (fun i ih => ?_) (fun i ih => ?_)
    · rw [flux_succ f hf r hr, ih]
    · have := flux_succ f hf r hr (-(i : ℤ) - 1)
      rw [sub_add_cancel] at this
      rw [← this, ih]
  rw [h0 c, h0 c']

/-- A finite set of sites inside the window that is exactly the set of
left-to-right crossings has the crossing count as its size. -/
theorem crossR_eq_card (f : Site → Site) (r : ℕ) (c : ℤ) (S : Finset Site)
    (hS : S ⊆ window r c)
    (h : ∀ p ∈ window r c, (p.1 < c ∧ c ≤ (f p).1 ↔ p ∈ S)) : crossR f r c = S.card := by
  have hf : (window r c).filter (fun p => p.1 < c ∧ c ≤ (f p).1) = S := by
    ext p
    rw [Finset.mem_filter]
    constructor
    · rintro ⟨hw, hp⟩
      exact (h p hw).mp hp
    · intro hp
      exact ⟨hS hp, (h p (hS hp)).mpr hp⟩
  unfold crossR
  rw [hf]

/-- The same for right-to-left crossings. -/
theorem crossL_eq_card (f : Site → Site) (r : ℕ) (c : ℤ) (S : Finset Site)
    (hS : S ⊆ window r c)
    (h : ∀ p ∈ window r c, ((f p).1 < c ∧ c ≤ p.1 ↔ p ∈ S)) : crossL f r c = S.card := by
  have hf : (window r c).filter (fun p => (f p).1 < c ∧ c ≤ p.1) = S := by
    ext p
    rw [Finset.mem_filter]
    constructor
    · rintro ⟨hw, hp⟩
      exact (h p hw).mp hp
    · intro hp
      exact ⟨hS hp, (h p (hS hp)).mpr hp⟩
  unfold crossL
  rw [hf]

/-- **The plain shift has net flux 0.** The shift by `z` sends `z` sites across
every cut left to right and `z` sites right to left. -/
theorem shift_flux_zero (z : ℕ) (c : ℤ) : flux (shiftFn z) z c = 0 := by
  have hR : crossR (shiftFn z) z c = z := by
    rw [crossR_eq_card (shiftFn z) z c (Finset.Ico (c - z) c ×ˢ {true})]
    · rw [Finset.card_product, Int.card_Ico, Finset.card_singleton]
      omega
    · intro p hp
      rw [Finset.mem_product, Finset.mem_Ico, Finset.mem_singleton] at hp
      rw [mem_window]
      omega
    · rintro ⟨y, s⟩ hp
      rw [mem_window] at hp
      dsimp only at hp
      cases s <;>
        simp only [shiftFn, Finset.mem_product, Finset.mem_Ico, Finset.mem_singleton,
          eq_self_iff_true, and_true, true_and, Bool.false_eq_true, and_false, false_and] <;>
        first | omega | (simp only [iff_false, and_false, false_and, Bool.true_eq_false, Bool.false_eq_true] <;> omega) | (trace_state; omega)
  have hL : crossL (shiftFn z) z c = z := by
    rw [crossL_eq_card (shiftFn z) z c (Finset.Ico c (c + z) ×ˢ {false})]
    · rw [Finset.card_product, Int.card_Ico, Finset.card_singleton]
      omega
    · intro p hp
      rw [Finset.mem_product, Finset.mem_Ico, Finset.mem_singleton] at hp
      rw [mem_window]
      omega
    · rintro ⟨y, s⟩ hp
      rw [mem_window] at hp
      dsimp only at hp
      cases s <;>
        simp only [shiftFn, Finset.mem_product, Finset.mem_Ico, Finset.mem_singleton,
          eq_self_iff_true, and_true, true_and, Bool.false_eq_true, and_false, false_and] <;>
        first | omega | (simp only [iff_false, and_false, false_and, Bool.true_eq_false, Bool.false_eq_true] <;> omega) | (trace_state; omega)
  unfold flux
  rw [hR, hL]
  simp

/-- **Outside the slab, one crossing per direction.** At a cut whose window lies
left of the slab, exactly one site crosses left to right and one right to left. -/
theorem slab_sector_flux_outside (a b c : ℤ) (h : c + 2 < a) :
    crossR (slabFn a b) 2 c = 1 ∧ crossL (slabFn a b) 2 c = 1 := by
  constructor
  · rw [crossR_eq_card (slabFn a b) 2 c {(c - 1, true)}]
    · simp
    · intro p hp
      rw [Finset.mem_singleton] at hp
      rw [hp, mem_window]
      dsimp only
      omega
    · rintro ⟨y, s⟩ hp
      rw [mem_window] at hp
      dsimp only at hp
      cases s <;>
        simp only [slabFn, Finset.mem_singleton, Prod.mk.injEq, eq_self_iff_true, and_true,
          true_and, Bool.false_eq_true, Bool.true_eq_false, and_false, false_and] <;>
        split_ifs <;> dsimp only <;> first | omega | (simp only [iff_false, and_false, false_and, Bool.true_eq_false, Bool.false_eq_true] <;> omega) | (trace_state; omega)
  · rw [crossL_eq_card (slabFn a b) 2 c {(c, false)}]
    · simp
    · intro p hp
      rw [Finset.mem_singleton] at hp
      rw [hp, mem_window]
      dsimp only
      omega
    · rintro ⟨y, s⟩ hp
      rw [mem_window] at hp
      dsimp only at hp
      cases s <;>
        simp only [slabFn, Finset.mem_singleton, Prod.mk.injEq, eq_self_iff_true, and_true,
          true_and, Bool.false_eq_true, Bool.true_eq_false, and_false, false_and] <;>
        split_ifs <;> dsimp only <;> first | omega | (simp only [iff_false, and_false, false_and, Bool.true_eq_false, Bool.false_eq_true] <;> omega) | (trace_state; omega)

/-- **Inside the slab, two crossings per direction.** At a cut whose window lies in
the slab interior, exactly two sites cross left to right and two right to left:
the per-direction flux is twice its outside value. -/
theorem slab_sector_flux_inside (a b c : ℤ) (h1 : a + 3 ≤ c) (h2 : c + 4 ≤ b) :
    crossR (slabFn a b) 2 c = 2 ∧ crossL (slabFn a b) 2 c = 2 := by
  have hne1 : ((c - 2, true) : Site) ≠ (c - 1, true) := by
    intro h
    have := congrArg Prod.fst h
    change c - 2 = c - 1 at this
    omega
  have hne2 : ((c, false) : Site) ≠ (c + 1, false) := by
    intro h
    have := congrArg Prod.fst h
    change c = c + 1 at this
    omega
  constructor
  · rw [crossR_eq_card (slabFn a b) 2 c {(c - 2, true), (c - 1, true)}]
    · rw [Finset.card_pair hne1]
    · intro p hp
      rw [Finset.mem_insert, Finset.mem_singleton] at hp
      rcases hp with hp | hp <;> (rw [hp, mem_window]; dsimp only; omega)
    · rintro ⟨y, s⟩ hp
      rw [mem_window] at hp
      dsimp only at hp
      cases s <;>
        simp only [slabFn, Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq,
          eq_self_iff_true, and_true, true_and, Bool.false_eq_true, Bool.true_eq_false,
          and_false, false_and, or_false, false_or] <;>
        split_ifs <;> dsimp only <;> first | omega | (simp only [iff_false, and_false, false_and, Bool.true_eq_false, Bool.false_eq_true] <;> omega) | (trace_state; omega)
  · rw [crossL_eq_card (slabFn a b) 2 c {(c, false), (c + 1, false)}]
    · rw [Finset.card_pair hne2]
    · intro p hp
      rw [Finset.mem_insert, Finset.mem_singleton] at hp
      rcases hp with hp | hp <;> (rw [hp, mem_window]; dsimp only; omega)
    · rintro ⟨y, s⟩ hp
      rw [mem_window] at hp
      dsimp only at hp
      cases s <;>
        simp only [slabFn, Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq,
          eq_self_iff_true, and_true, true_and, Bool.false_eq_true, Bool.true_eq_false,
          and_false, false_and, or_false, false_or] <;>
        split_ifs <;> dsimp only <;> first | omega | (simp only [iff_false, and_false, false_and, Bool.true_eq_false, Bool.false_eq_true] <;> omega) | (trace_state; omega)

/-- **The slab's net flux is 0 at every cut**, the plain shift's value. The net flux
is the quantity the flux law fixes; it does not restrict the front, which is twice
as large inside. -/
theorem slab_flux_zero (a b : ℤ) (hab : a < b) (c : ℤ) : flux (slabFn a b) 2 c = 0 := by
  have hc := net_flux_const (slabFn a b) (slab_bij a b hab) 2 (slab_reach a b) c (a - 4)
  have ho := slab_sector_flux_outside a b (a - 4) (by omega)
  rw [hc]
  simp [flux, ho.1, ho.2]

/-! ### 8. The second construction: the beat again, restricted to the slab -/

/-- One hop of length `z` restricted to the slab `[a, b)`, with reflecting walls: a
site that would leave the slab is reflected into it with its spin flipped. Outside
the slab it is the identity. -/
def reflFn (a b z : ℤ) : Site → Site
  | (y, true) =>
    if a ≤ y ∧ y < b then
      (if y + z < b then (y + z, true) else (2 * b - 1 - y - z, false))
    else (y, true)
  | (y, false) =>
    if a ≤ y ∧ y < b then
      (if a ≤ y - z then (y - z, false) else (2 * a - 1 - y + z, true))
    else (y, false)

/-- The inverse of the reflecting restricted hop. -/
def reflInv (a b z : ℤ) : Site → Site
  | (y, true) =>
    if a ≤ y ∧ y < b then
      (if a ≤ y - z then (y - z, true) else (2 * a - 1 + z - y, false))
    else (y, true)
  | (y, false) =>
    if a ≤ y ∧ y < b then
      (if y + z < b then (y + z, false) else (2 * b - 1 - z - y, true))
    else (y, false)

/-- The reflecting restricted hop as a permutation of the sites. -/
def reflEquiv (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) : Equiv.Perm Site where
  toFun := reflFn a b z
  invFun := reflInv a b z
  left_inv := by
    rintro ⟨y, s⟩
    cases s <;>
      (simp only [reflFn]; split_ifs <;> simp only [reflInv] <;> split_ifs <;> drive_close)
  right_inv := by
    rintro ⟨y, s⟩
    cases s <;>
      (simp only [reflInv]; split_ifs <;> simp only [reflFn] <;> split_ifs <;> drive_close)

/-- One tick of the second construction: the hop everywhere, then the same hop
again inside the slab with the reflecting wall. -/
def twoTickEquiv (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) : Equiv.Perm Site :=
  (shiftEquiv z).trans (reflEquiv a b z hz hw)

/-- **The two-tick slab.** The beat everywhere followed by the beat again
restricted to the slab, with a reflecting bijective boundary, is a bijection of the
sites. A right-mover deep inside moves `2z` per outside tick; a right-mover whose
hop lands outside the slab moves `z`; a left-mover deep inside moves `2z` to the
left; the displacement is at most `2z`. -/
theorem two_tick_slab (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) :
    (∀ y, a ≤ y → y + 2 * z < b → twoTickEquiv a b z hz hw (y, true) = (y + 2 * z, true)) ∧
    (∀ y, y + z < a → twoTickEquiv a b z hz hw (y, true) = (y + z, true)) ∧
    (∀ y, b ≤ y + z → twoTickEquiv a b z hz hw (y, true) = (y + z, true)) ∧
    (∀ y, a + 2 * z ≤ y → y < b → twoTickEquiv a b z hz hw (y, false) = (y - 2 * z, false)) ∧
    (∀ p, |(twoTickEquiv a b z hz hw p).1 - p.1| ≤ 2 * z) := by
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro y h1 h2
    show reflFn a b z (shiftFn z (y, true)) = _
    simp only [shiftFn, reflFn]
    split_ifs <;> drive_close
  · intro y h1
    show reflFn a b z (shiftFn z (y, true)) = _
    simp only [shiftFn, reflFn]
    split_ifs <;> drive_close
  · intro y h1
    show reflFn a b z (shiftFn z (y, true)) = _
    simp only [shiftFn, reflFn]
    split_ifs <;> drive_close
  · intro y h1 h2
    show reflFn a b z (shiftFn z (y, false)) = _
    simp only [shiftFn, reflFn]
    split_ifs <;> drive_close
  · rintro ⟨y, s⟩
    show |(reflFn a b z (shiftFn z (y, s))).1 - (y, s).1| ≤ 2 * z
    cases s <;>
      (simp only [shiftFn, reflFn]; split_ifs <;> dsimp only <;> rw [abs_le] <;>
        constructor <;> omega)

/-! ### 8b. The m-tick slab: a region run forward, or backward -/

/-- The reflecting restricted hop at a site, as a function. -/
theorem reflEquiv_apply (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (p : Site) :
    reflEquiv a b z hz hw p = reflFn a b z p := rfl

/-- The inverse of the reflecting restricted hop at a site. -/
theorem reflEquiv_symm_apply (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (p : Site) :
    (reflEquiv a b z hz hw).symm p = reflInv a b z p := rfl

/-- The reflecting hop leaves every site outside the slab alone, in both directions. -/
theorem reflInv_outside (a b z : ℤ) (p : Site) (h : p.1 < a ∨ b ≤ p.1) :
    reflInv a b z p = p := by
  obtain ⟨y, s⟩ := p
  dsimp only at h
  cases s <;> (simp only [reflInv]; rw [if_neg (by omega)])

/-- Positive powers of a permutation, applied, are iterates. -/
theorem perm_zpow_natCast_apply (e : Equiv.Perm Site) (n : ℕ) (x : Site) :
    (e ^ (n : ℤ)) x = (⇑e)^[n] x := by
  rw [zpow_natCast]
  first
    | exact congrFun (Equiv.Perm.coe_pow e n) x
    | exact (congrFun (Equiv.Perm.iterate_eq_pow e n) x).symm

/-- Negative powers of a permutation, applied, are iterates of the inverse. -/
theorem perm_zpow_neg_natCast_apply (e : Equiv.Perm Site) (n : ℕ) (x : Site) :
    (e ^ (-(n : ℤ))) x = (⇑e.symm)^[n] x := by
  rw [zpow_neg, zpow_natCast, ← inv_pow]
  first
    | exact congrFun (Equiv.Perm.coe_pow e⁻¹ n) x
    | exact (congrFun (Equiv.Perm.iterate_eq_pow e⁻¹ n) x).symm

/-- Iterating the reflecting hop on a right-mover deep in the slab: `z` per step. -/
theorem refl_iter_true (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h1 : a ≤ y) (h2 : y + (n : ℤ) * z < b) :
    (⇑(reflEquiv a b z hz hw))^[n] (y, true) = (y + (n : ℤ) * z, true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h2
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih', reflEquiv_apply]
    simp only [reflFn]
    rw [e]
    split_ifs <;> drive_close

/-- Iterating the reflecting hop on a left-mover deep in the slab. -/
theorem refl_iter_false (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h1 : y < b) (h2 : a + (n : ℤ) * z ≤ y) :
    (⇑(reflEquiv a b z hz hw))^[n] (y, false) = (y - (n : ℤ) * z, false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h2
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih', reflEquiv_apply]
    simp only [reflFn]
    rw [e]
    split_ifs <;> drive_close

/-- Iterating the inverse of the reflecting hop on a right-mover: `z` per step back. -/
theorem reflInv_iter_true (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h1 : y < b) (h2 : a + (n : ℤ) * z ≤ y) :
    (⇑(reflEquiv a b z hz hw).symm)^[n] (y, true) = (y - (n : ℤ) * z, true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h2
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih', reflEquiv_symm_apply]
    simp only [reflInv]
    rw [e]
    split_ifs <;> drive_close

/-- Iterating the inverse of the reflecting hop on a left-mover. -/
theorem reflInv_iter_false (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h1 : a ≤ y) (h2 : y + (n : ℤ) * z < b) :
    (⇑(reflEquiv a b z hz hw).symm)^[n] (y, false) = (y + (n : ℤ) * z, false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h2
    have ih' := ih (by omega)
    rw [Function.iterate_succ_apply', ih', reflEquiv_symm_apply]
    simp only [reflInv]
    rw [e]
    split_ifs <;> drive_close

/-- Any integer power of the reflecting hop, deep inside the slab: `k` hops of
length `z` forward (`k` negative: backward). Deep means `|k| z` from both walls. -/
theorem refl_zpow_deep (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (k y : ℤ)
    (h1 : a + (k.natAbs : ℤ) * z ≤ y) (h2 : y + (k.natAbs : ℤ) * z < b) :
    ((reflEquiv a b z hz hw) ^ k) (y, true) = (y + k * z, true) ∧
    ((reflEquiv a b z hz hw) ^ k) (y, false) = (y - k * z, false) := by
  obtain ⟨n, hk | hk⟩ := Int.eq_nat_or_neg k
  · subst hk
    have hn : ((n : ℤ)).natAbs = n := by simp
    rw [hn] at h1 h2
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [perm_zpow_natCast_apply, perm_zpow_natCast_apply]
    exact ⟨refl_iter_true a b z hz hw y n (by omega) (by omega),
      refl_iter_false a b z hz hw y n (by omega) (by omega)⟩
  · subst hk
    have hn : (-(n : ℤ)).natAbs = n := by simp
    rw [hn] at h1 h2
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [perm_zpow_neg_natCast_apply, perm_zpow_neg_natCast_apply]
    have e1 : y + -(n : ℤ) * z = y - (n : ℤ) * z := by ring
    have e2 : y - -(n : ℤ) * z = y + (n : ℤ) * z := by ring
    rw [e1, e2]
    exact ⟨reflInv_iter_true a b z hz hw y n (by omega) (by omega),
      reflInv_iter_false a b z hz hw y n (by omega) (by omega)⟩

/-- The `m`-tick slab: the plain beat everywhere, then the restricted reflecting
hop `m - 1` times, forward for `m - 1 ≥ 0` and backward for `m - 1 < 0`. -/
def mTickEquiv (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (m : ℤ) : Equiv.Perm Site :=
  (reflEquiv a b z hz hw) ^ (m - 1) * shiftEquiv z

/-- **The `m`-tick slab is a bijection for every integer `m`.** It is a product of
permutations, one of them raised to an integer power, so a region can be run
backward as easily as forward. One tick is the plain walk, and two ticks is the
two-tick slab. -/
theorem m_tick_slab_perm (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) :
    (∀ m : ℤ, Function.Bijective (mTickEquiv a b z hz hw m)) ∧
    mTickEquiv a b z hz hw 1 = shiftEquiv z ∧
    mTickEquiv a b z hz hw 2 = twoTickEquiv a b z hz hw := by
  refine ⟨fun m => Equiv.bijective _, ?_, ?_⟩
  · simp [mTickEquiv]
  · have h : ((2 : ℤ) - 1) = 1 := by norm_num
    unfold mTickEquiv twoTickEquiv
    rw [h, zpow_one]
    rfl

/-- **Bulk of the `m`-tick slab.** A site deep inside the slab (the distance
`|m| z + 2 z` from both walls) moves exactly `m` plain-walk steps per outside
tick: a right-mover by `m z`, a left-mover by `-m z`. For `m = -1` this is the
inverse step. -/
theorem m_tick_slab_bulk (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (m y : ℤ)
    (h1 : a + (m.natAbs : ℤ) * z + 2 * z ≤ y) (h2 : y + (m.natAbs : ℤ) * z + 2 * z < b) :
    mTickEquiv a b z hz hw m (y, true) = (y + m * z, true) ∧
    mTickEquiv a b z hz hw m (y, false) = (y - m * z, false) := by
  have hN : (((m - 1).natAbs : ℕ) : ℤ) * z ≤ ((m.natAbs : ℤ) + 1) * z :=
    mul_le_mul_of_nonneg_right (by omega) hz
  have hN' : ((m.natAbs : ℤ) + 1) * z = (m.natAbs : ℤ) * z + z := by ring
  have hnn : 0 ≤ (((m - 1).natAbs : ℕ) : ℤ) * z := mul_nonneg (Nat.cast_nonneg _) hz
  have hmn : 0 ≤ (m.natAbs : ℤ) * z := mul_nonneg (Nat.cast_nonneg _) hz
  have hT := refl_zpow_deep a b z hz hw (m - 1) (y + z) (by omega) (by omega)
  have hF := refl_zpow_deep a b z hz hw (m - 1) (y - z) (by omega) (by omega)
  have e1 : mTickEquiv a b z hz hw m (y, true)
      = ((reflEquiv a b z hz hw) ^ (m - 1)) (y + z, true) := rfl
  have e2 : mTickEquiv a b z hz hw m (y, false)
      = ((reflEquiv a b z hz hw) ^ (m - 1)) (y - z, false) := rfl
  rw [e1, e2, hT.1, hF.2]
  exact ⟨Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl, Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl⟩

/-- **The reversed slab, one tick.** Deep inside (3 hops from both walls), the
`(-1)`-tick slab is the inverse plain step: right-movers move left by `z`,
left-movers right by `z`. -/
theorem uNeg_step_deep (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ)
    (h1 : a + 3 * z ≤ y) (h2 : y + 3 * z < b) :
    mTickEquiv a b z hz hw (-1) (y, true) = (y - z, true) ∧
    mTickEquiv a b z hz hw (-1) (y, false) = (y + z, false) := by
  have hn : (((-1 : ℤ).natAbs : ℕ) : ℤ) = 1 := by norm_num
  have := m_tick_slab_bulk a b z hz hw (-1) y (by rw [hn]; omega) (by rw [hn]; omega)
  rw [this.1, this.2]
  exact ⟨Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl, Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl⟩

/-- The `(-1)`-tick slab is the plain step at a site whose plain step lands outside
the slab. -/
theorem uNeg_step_outside (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (p : Site)
    (h : (shiftFn z p).1 < a ∨ b ≤ (shiftFn z p).1) :
    mTickEquiv a b z hz hw (-1) p = shiftFn z p := by
  have e1 : mTickEquiv a b z hz hw (-1) p
      = ((reflEquiv a b z hz hw) ^ ((-1 : ℤ) - 1)) (shiftFn z p) := rfl
  have e2 : ((-1 : ℤ) - 1) = -((2 : ℕ) : ℤ) := by norm_num
  rw [e1, e2, perm_zpow_neg_natCast_apply]
  apply Function.iterate_fixed
  rw [reflEquiv_symm_apply]
  exact reflInv_outside a b z _ h

/-- The plain walk, `n` ticks, right-movers. -/
theorem shift_iter_true (z y : ℤ) (n : ℕ) :
    (⇑(shiftEquiv z))^[n] (y, true) = (y + (n : ℤ) * z, true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : y + (n : ℤ) * z + z = y + ((n + 1 : ℕ) : ℤ) * z := by push_cast; ring
    rw [Function.iterate_succ_apply', ih]
    show (y + (n : ℤ) * z + z, true) = _
    rw [e]

/-- The plain walk, `n` ticks, left-movers. -/
theorem shift_iter_false (z y : ℤ) (n : ℕ) :
    (⇑(shiftEquiv z))^[n] (y, false) = (y - (n : ℤ) * z, false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : y - (n : ℤ) * z - z = y - ((n + 1 : ℕ) : ℤ) * z := by push_cast; ring
    rw [Function.iterate_succ_apply', ih]
    show (y - (n : ℤ) * z - z, false) = _
    rw [e]

/-- `n` ticks of the reversed slab, deep inside: right-movers walk back `n z`. -/
theorem uNeg_iter_deep_true (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h1 : a + 3 * z ≤ y - (n : ℤ) * z) (h2 : y + 3 * z < b) :
    (⇑(mTickEquiv a b z hz hw (-1)))^[n] (y, true) = (y - (n : ℤ) * z, true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h1
    rw [Function.iterate_succ_apply', ih (by omega)]
    rw [(uNeg_step_deep a b z hz hw _ (by omega) (by omega)).1, e]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl

/-- `n` ticks of the reversed slab, deep inside: left-movers walk back `n z`. -/
theorem uNeg_iter_deep_false (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h1 : a + 3 * z ≤ y) (h2 : y + (n : ℤ) * z + 3 * z < b) :
    (⇑(mTickEquiv a b z hz hw (-1)))^[n] (y, false) = (y + (n : ℤ) * z, false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h2
    rw [Function.iterate_succ_apply', ih (by omega)]
    rw [(uNeg_step_deep a b z hz hw _ (by omega) (by omega)).2, e]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl

/-- `n` ticks of the reversed slab, right-movers left of the slab: they go on. -/
theorem uNeg_iter_left_true (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h : y + (n : ℤ) * z < a) :
    (⇑(mTickEquiv a b z hz hw (-1)))^[n] (y, true) = (y + (n : ℤ) * z, true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h
    rw [Function.iterate_succ_apply', ih (by omega)]
    rw [uNeg_step_outside a b z hz hw _ (Or.inl (by show y + (n : ℤ) * z + z < a; omega)), e]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl

/-- `n` ticks of the reversed slab, right-movers right of the slab: they go on. -/
theorem uNeg_iter_right_true (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h : b ≤ y) :
    (⇑(mTickEquiv a b z hz hw (-1)))^[n] (y, true) = (y + (n : ℤ) * z, true) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [Function.iterate_succ_apply', ih]
    rw [uNeg_step_outside a b z hz hw _ (Or.inr (by show b ≤ y + (n : ℤ) * z + z; omega)), e]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl

/-- `n` ticks of the reversed slab, left-movers left of the slab: they go on. -/
theorem uNeg_iter_left_false (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h : y < a) :
    (⇑(mTickEquiv a b z hz hw (-1)))^[n] (y, false) = (y - (n : ℤ) * z, false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [Function.iterate_succ_apply', ih]
    rw [uNeg_step_outside a b z hz hw _ (Or.inl (by show y - (n : ℤ) * z - z < a; omega)), e]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl

/-- `n` ticks of the reversed slab, left-movers right of the slab: they go on. -/
theorem uNeg_iter_right_false (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) (y : ℤ) (n : ℕ)
    (h : b + (n : ℤ) * z ≤ y) :
    (⇑(mTickEquiv a b z hz hw (-1)))^[n] (y, false) = (y - (n : ℤ) * z, false) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have e : ((n + 1 : ℕ) : ℤ) * z = (n : ℤ) * z + z := by push_cast; ring
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [e] at h
    rw [Function.iterate_succ_apply', ih (by omega)]
    rw [uNeg_step_outside a b z hz hw _ (Or.inr (by show b ≤ y - (n : ℤ) * z - z; omega)), e]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl

/-- **A region can be run backward.** Let `U` be the `(-1)`-tick slab. A site deep
inside the slab that takes `n` ticks of the plain walk and then `n` ticks of `U`
returns exactly to where it started, right-movers and left-movers alike. The
distance condition is explicit: the start is at least `3 z` from the wall it
walks away from, and the `n z` excursion plus `3 z` fits before the wall it walks
toward. A site outside the slab is not reversed: `U` acts on it as the plain
walk, so after the same `2n` ticks it has moved `2 n z`, on whichever side of the
slab it stands. -/
theorem reverse_slab_undoes (a b z : ℤ) (hz : 0 ≤ z) (hw : z ≤ b - a) :
    (∀ (n : ℕ) (y : ℤ), a + 3 * z ≤ y → y + (n : ℤ) * z + 3 * z < b →
      (⇑(mTickEquiv a b z hz hw (-1)))^[n] ((⇑(shiftEquiv z))^[n] (y, true)) = (y, true)) ∧
    (∀ (n : ℕ) (y : ℤ), a + (n : ℤ) * z + 3 * z ≤ y → y + 3 * z < b →
      (⇑(mTickEquiv a b z hz hw (-1)))^[n] ((⇑(shiftEquiv z))^[n] (y, false)) = (y, false)) ∧
    (∀ (n : ℕ) (y : ℤ), y + 2 * (n : ℤ) * z < a →
      (⇑(mTickEquiv a b z hz hw (-1)))^[n] ((⇑(shiftEquiv z))^[n] (y, true))
        = (y + 2 * (n : ℤ) * z, true)) ∧
    (∀ (n : ℕ) (y : ℤ), b ≤ y →
      (⇑(mTickEquiv a b z hz hw (-1)))^[n] ((⇑(shiftEquiv z))^[n] (y, true))
        = (y + 2 * (n : ℤ) * z, true)) ∧
    (∀ (n : ℕ) (y : ℤ), y < a →
      (⇑(mTickEquiv a b z hz hw (-1)))^[n] ((⇑(shiftEquiv z))^[n] (y, false))
        = (y - 2 * (n : ℤ) * z, false)) ∧
    (∀ (n : ℕ) (y : ℤ), b + 2 * (n : ℤ) * z ≤ y →
      (⇑(mTickEquiv a b z hz hw (-1)))^[n] ((⇑(shiftEquiv z))^[n] (y, false))
        = (y - 2 * (n : ℤ) * z, false)) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro n y h1 h2
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [shift_iter_true, uNeg_iter_deep_true a b z hz hw _ n (by omega) (by omega)]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl
  · intro n y h1 h2
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [shift_iter_false, uNeg_iter_deep_false a b z hz hw _ n (by omega) (by omega)]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl
  · intro n y h
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    have e : 2 * (n : ℤ) * z = (n : ℤ) * z + (n : ℤ) * z := by ring
    rw [e] at h ⊢
    rw [shift_iter_true, uNeg_iter_left_true a b z hz hw _ n (by omega)]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl
  · intro n y h
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [shift_iter_true, uNeg_iter_right_true a b z hz hw _ n (by omega)]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl
  · intro n y h
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    rw [shift_iter_false, uNeg_iter_left_false a b z hz hw _ n (by omega)]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl
  · intro n y h
    have hnn : 0 ≤ (n : ℤ) * z := mul_nonneg (Nat.cast_nonneg n) hz
    have e : 2 * (n : ℤ) * z = (n : ℤ) * z + (n : ℤ) * z := by ring
    rw [e] at h ⊢
    rw [shift_iter_false, uNeg_iter_right_false a b z hz hw _ n (by omega)]
    exact Prod.ext (by (try simp only [shiftFn]); (try dsimp only); ring) rfl

/-! ### 9. Momentum: translation invariance in the bulk -/

/-- Translation of a site by `t` half-cells. -/
def transl (t : ℤ) (p : Site) : Site := (p.1 + t, p.2)

/-- Two positions in the same bulk region of the slab `[a, b)`: both in the
interior (at least one site from each wall), both left of it, or both right of it. -/
def SameBulk (a b x x' : ℤ) : Prop :=
  (a + 1 ≤ x ∧ x ≤ b - 2 ∧ a + 1 ≤ x' ∧ x' ≤ b - 2) ∨ (x < a ∧ x' < a) ∨ (b ≤ x ∧ b ≤ x')

/-- **Momentum is conserved in the bulk.** The slab map commutes with translation
by `t` at every site that, with its translate, lies in the same bulk region. Only
the walls break translation invariance. -/
theorem bulk_translation_invariant (a b t : ℤ) (p : Site) (h : SameBulk a b p.1 (p.1 + t)) :
    slabFn a b (transl t p) = transl t (slabFn a b p) := by
  obtain ⟨y, s⟩ := p
  unfold SameBulk at h
  dsimp only at h
  cases s <;> (simp only [slabFn, transl]; split_ifs <;> drive_close)

/-- **The wall takes the difference.** At the right wall, translating by one
half-cell does not commute with the slab map: the site `(b - 2, true)` moves
right by 2 while its neighbour `(b - 1, true)` is reflected into the left sector. -/
theorem wall_breaks_translation (a b : ℤ) (hab : a + 2 ≤ b) :
    slabFn a b (transl 1 (b - 2, true)) ≠ transl 1 (slabFn a b (b - 2, true)) := by
  have e0 : transl 1 (b - 2, true) = (b - 1, true) := by
    simp only [transl]
    drive_close
  have e1 : slabFn a b (b - 1, true) = (b - 2, false) := by
    simp only [slabFn]
    rw [if_pos (by omega), if_pos trivial]
  have e2 : slabFn a b (b - 2, true) = (b, true) := by
    simp only [slabFn]
    rw [if_pos (by omega), if_neg (by omega)]
    drive_close
  intro h
  rw [e0, e1, e2] at h
  have := congrArg Prod.snd h
  simp [transl] at this

end CIRISHolon.Drive
