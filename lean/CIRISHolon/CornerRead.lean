/-
CIRISHolon.CornerRead: the engine's reader beside a corner of the zone.

`CornerHands` derives the hand of each corner from the beat's turning there and proves that with those hands one setting
of the second weak bit in 65,536 gives a family of the Standard Model: the hand rule. It leaves open which rule the
walk's read takes (issue #559; `study/forward/words.hands`, `read_owed`). The library's weak read,
`NuWeakRead.weakRead`, reads the beat's sign against one frame's middle part, `withRead`. That part is zero at a corner,
so the read gives the paper's rule there (`CornerHands.read_today`).

This file puts the engine's reader in that place (the paper's Definition 1.11): one reader kept across the beat and
turned after every one of its fifteen hops about colour's axis `(1, 1, 1)`.

DEFINED
  * `carried x P`     an axis `x` carried back through the hops `P` made before a read: `P⁻¹ · x · P`.
  * `keptAxis k`      colour's axis carried back through the hops before each of the fifteen reads, the fifteen added.
  * `keptTerm k`      the beat's three parts along that axis. At first order in the read's angle `θ` the kept reader is
                      turned by `2 θ / √3` times this over the sine of the beat's own angle: the fifteen reads, moved
                      to the right of the hops, are fifteen turns of the one reader, each by the spin along the carried
                      axis (`carried_is_heisenberg`).
  * `withKept k`      `0 < keptTerm k`: `NuWeakRead.withRead` with the kept reader in place of one frame's middle part.
  * `weakKept k`      `xor (beatEven k) (withKept k)`: `NuWeakRead.weakRead`, its form kept.
  * `readBit s k`     the second weak bit that read gives a state: the beat's bit, turned where the weak force acts.

THE GOAL (`study/forward/words.read`, `goal`; the statements below were written before their proofs)
  * `keptAxis_corner` at a corner the kept axis is `15`, `3` or `-1` along each axis, by how many of the other two
                      momenta are `π`.
  * `keptTerm_corner`, `kept_leaves`   the term is zero at a corner and leaves it, along a step `d`, at the rate
                      `keptRate n d`.
  * `keptRate_colour` along colour's axis the rate is `135`, `-45`, `-1`, `3` at the corners with no, one, two and
                      three `π`s.
  * `rate_is_the_hand`   its sign is the hand of the corner.
  * `above_level`     read against the beat's own sign at the corner it is `135`, `45`, `-1`, `-3`: positive exactly at
                      the corners with at most one `π`, where the hand rule's weak force acts (`CornerHands.hand_weak`).
  * `weak_below`, `weak_above`, `weak_at`   beside a state's corner along colour's axis the weak read is the hand
                      rule's on the side below, the mirror image's on the side above, and the paper's rule at the corner.
  * `sixteen_below`, `sixteen_above`, `sixteen_at`   the sixteen states, each read beside its own corner and given the
                      hand of that corner, are a family of the Standard Model on the side below and its mirror image on
                      the side above. Read at the corners themselves they are neither.
  * `balance_near`, `balance_far`, `no_one_sign`   for every step the rates at the origin and at the three corners with
                      one `π` add to zero, and so do those at the far corner and the three with two. For no step does
                      the reader turn one way at all eight corners.
  * `once_a_frame`    a reader turned once a frame reads the beat's sign at the corner and no hand.

NOT HERE
  * The reader's record at the engine's own angle `π / 60`, past first order. It is a run owed.
  * The neutrino rule's rows. On the fast rows and the rest row the kept term has the sign of `withRead`'s part; on the
    third rows it has the other sign. That is campaign 118's.
-/
import CIRISHolon.CornerHands

namespace CIRISHolon.CornerRead

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.NuWeakRead CIRISHolon.CornerHands
open Filter Topology

/-! ## 1. The reader -/

/-- A turn run backward. -/
def tconj (p : Turn) : Turn := ⟨p.re, -p.i, -p.j, -p.k⟩

/-- Colour's axis `(1, 1, 1)`: the axis of the engine's read (the paper's Definition 1.11), whose `A` is this over
    `√3`. -/
def colourAxis : Turn := ⟨0, 1, 1, 1⟩

/-- An axis carried back through the hops `P` made before a read: `P⁻¹ · x · P`. -/
def carried (x P : Turn) : Turn := tmul (tconj P) (tmul x P)

/-- One of a turn's three parts. -/
def part (b : Axis) (p : Turn) : ℝ := ![p.i, p.j, p.k] b

/-- **The kept reader's axis** on a thing of momentum `k`: colour's axis carried back through the hops before each of
    the beat's fifteen reads, the fifteen added. One reader is kept across the beat and turned after every hop. -/
noncomputable def keptAxis (k : Axis → ℝ) (b : Axis) : ℝ :=
  ∑ j ∈ Finset.range 15, part b (carried colourAxis (walkOf k (beat.take (j + 1))))

/-- **The kept reader's term**: the beat's three parts along the kept reader's axis. -/
noncomputable def keptTerm (k : Axis → ℝ) : ℝ := ∑ b : Axis, keptAxis k b * part b (walkOf k beat)

/-- Moving with the kept read: `NuWeakRead.withRead` with the engine's reader in place of one frame's middle part. -/
noncomputable def withKept (k : Axis → ℝ) : Bool := decide (0 < keptTerm k)

/-- The weak read with the engine's reader: `NuWeakRead.weakRead`, its form kept. -/
noncomputable def weakKept (k : Axis → ℝ) : Bool := xor (beatEven k) (withKept k)

/-- The second weak bit a read gives a state: the beat's bit, turned where the weak force acts. -/
noncomputable def readBit (s : State) (k : Axis → ℝ) : Bool := xor s.2.2.2 (weakKept k)

/-- A step along colour's axis. -/
def colourStep : Axis → ℝ := fun _ => 1

/-! ## 2. The kept axis and the kept term at a corner -/

/-- The kept reader's axis at a corner, along axis `b`: `15` where neither of the other two momenta is `π`, `3` where
    one is, `-1` where both are. -/
def axisAt (n : Axis → Bool) (b : Axis) : ℝ := 5 + 4 * (u n (b + 1) + u n (b + 2)) + 2 * (u n (b + 1) * u n (b + 2))

theorem axisAt_values (n : Axis → Bool) (b : Axis) :
    axisAt n b = if n (b + 1) then (if n (b + 2) then -1 else 3) else (if n (b + 2) then 3 else 15) := by
  simp only [axisAt, u]
  split_ifs <;> norm_num

/-- A turn with whole-number parts. -/
abbrev ZTurn := ℤ × ℤ × ℤ × ℤ

/-- One whole-number turn after another. -/
def zmul (p q : ZTurn) : ZTurn :=
  (p.1 * q.1 - p.2.1 * q.2.1 - p.2.2.1 * q.2.2.1 - p.2.2.2 * q.2.2.2,
   p.1 * q.2.1 + p.2.1 * q.1 + p.2.2.1 * q.2.2.2 - p.2.2.2 * q.2.2.1,
   p.1 * q.2.2.1 - p.2.1 * q.2.2.2 + p.2.2.1 * q.1 + p.2.2.2 * q.2.1,
   p.1 * q.2.2.2 + p.2.1 * q.2.2.1 - p.2.2.1 * q.2.1 + p.2.2.2 * q.1)

/-- A whole-number turn read as a turn. -/
def zcast (p : ZTurn) : Turn := ⟨p.1, p.2.1, p.2.2.1, p.2.2.2⟩

/-- Reading whole-number turns as turns keeps the product. -/
theorem zcast_mul (p q : ZTurn) : zcast (zmul p q) = tmul (zcast p) (zcast q) := by
  ext <;> simp [zcast, zmul, tmul]

/-- A hop of size one or two at a corner: the unit along its axis, or minus one, where the momentum is `π`. -/
def zhop (n : Axis → Bool) (s : SubStep) : ZTurn :=
  if n s.axis then
    if s.size = 1 then (0, if s.axis = 0 then 1 else 0, if s.axis = 1 then 1 else 0, if s.axis = 2 then 1 else 0)
    else (-1, 0, 0, 0)
  else (1, 0, 0, 0)

/-- The walk at a corner in whole numbers. -/
def zwalk (n : Axis → Bool) : List SubStep → ZTurn
  | [] => (1, 0, 0, 0)
  | s :: l => zmul (zwalk n l) (zhop n s)

/-- At a corner a hop of size one or two is its whole-number turn. -/
theorem zhop_eq (n : Axis → Bool) (s : SubStep) (hs : s.size = 1 ∨ s.size = 2) :
    waveSub (fun a => corner n a / 2) s = zcast (zhop n s) := by
  obtain ⟨a, m⟩ := s
  have h2 : (2 : ℝ) * (Real.pi / 2) = Real.pi := by ring
  fin_cases a <;> rcases hs with h | h <;> dsimp only at h <;> subst h
  · cases h : n 0 <;> ext <;> simp [waveSub, rot_zero, corner, zcast, zhop, h, h2]
  · cases h : n 0 <;> ext <;> simp [waveSub, rot_zero, corner, zcast, zhop, h, h2]
  · cases h : n 1 <;> ext <;> simp [waveSub, rot_one, corner, zcast, zhop, h, h2]
  · cases h : n 1 <;> ext <;> simp [waveSub, rot_one, corner, zcast, zhop, h, h2]
  · cases h : n 2 <;> ext <;> simp [waveSub, rot_two, corner, zcast, zhop, h, h2]
  · cases h : n 2 <;> ext <;> simp [waveSub, rot_two, corner, zcast, zhop, h, h2]

/-- At a corner a walk of such hops is its whole-number walk. -/
theorem zwalk_eq (n : Axis → Bool) : ∀ l : List SubStep, (∀ s ∈ l, s.size = 1 ∨ s.size = 2) →
    walkOf (corner n) l = zcast (zwalk n l)
  | [], _ => by ext <;> simp [walkOf, wave, zcast, zwalk]
  | s :: l, h => by
    have ih := zwalk_eq n l fun x hx => h x (List.mem_cons_of_mem _ hx)
    rw [zwalk, zcast_mul, ← ih, ← zhop_eq n s (h s List.mem_cons_self)]
    rfl

/-- Every hop of the beat has size one or two. -/
theorem beat_sizes : ∀ s ∈ beat, s.size = 1 ∨ s.size = 2 := by decide

/-- The first hops of the beat at a corner, in whole numbers. -/
theorem zwalk_take (n : Axis → Bool) (m : ℕ) : walkOf (corner n) (beat.take m) = zcast (zwalk n (beat.take m)) :=
  zwalk_eq n _ fun s hs => beat_sizes s (List.mem_of_mem_take hs)

/-- One part of colour's axis carried back through a whole-number turn. -/
def zpart (b : Axis) (p : ZTurn) : ℤ :=
  let q := zmul (p.1, -p.2.1, -p.2.2.1, -p.2.2.2) (zmul (0, 1, 1, 1) p)
  if b = 0 then q.2.1 else if b = 1 then q.2.2.1 else q.2.2.2

/-- The parts of the carried colour axis are the whole-number ones. -/
theorem zpart_eq (b : Axis) (p : ZTurn) : part b (carried colourAxis (zcast p)) = (zpart b p : ℝ) := by
  have h1 : tconj (zcast p) = zcast (p.1, -p.2.1, -p.2.2.1, -p.2.2.2) := by ext <;> simp [tconj, zcast]
  have h2 : colourAxis = zcast (0, 1, 1, 1) := by ext <;> simp [colourAxis, zcast]
  rw [carried, h1, h2, ← zcast_mul, ← zcast_mul]
  fin_cases b <;> rfl

/-- The kept axis at the eight corners, counted in whole numbers. -/
theorem zaxis : ∀ (n : Axis → Bool) (b : Axis),
    ((List.range 15).map fun j => zpart b (zwalk n (beat.take (j + 1)))).sum =
      if n (b + 1) then (if n (b + 2) then -1 else 3) else (if n (b + 2) then 3 else 15) := by decide +kernel

/-- **The kept axis at a corner.** -/
theorem keptAxis_corner (n : Axis → Bool) (b : Axis) : keptAxis (corner n) b = axisAt n b := by
  have h := congrArg (Int.cast : ℤ → ℝ) (zaxis n b)
  rw [axisAt_values, keptAxis]
  simp only [zwalk_take, zpart_eq]
  rw [← Int.cast_sum]
  refine Eq.trans ?_ (h.trans ?_)
  · rfl
  · split_ifs <;> norm_num

/-- A step of size zero leaves the corner where it is. -/
theorem near_at (n : Axis → Bool) (d : Axis → ℝ) : near n d 0 = corner n := funext (near_zero n d)

/-- At a corner the beat is its sign there, with no part along any axis. -/
theorem beat_corner (n : Axis → Bool) : walkOf (corner n) beat = ⟨sign n, 0, 0, 0⟩ := by
  have h := (beat_leaves n colourStep).at0
  rwa [near_at] at h

/-- **At a corner the kept term is zero**: the beat is `±1` there and has no part to read. -/
theorem keptTerm_corner (n : Axis → Bool) : keptTerm (corner n) = 0 := by
  simp [keptTerm, beat_corner, Fin.sum_univ_three, part]

/-- The rate at which the kept term leaves zero beside a corner, along a step `d`. -/
def keptRate (n : Axis → Bool) (d : Axis → ℝ) : ℝ := ∑ b : Axis, axisAt n b * rate n b * d b

/-- A continuous factor times a term that leaves zero: only the factor's value at zero enters the rate. -/
theorem leaves_mul {G h : ℝ → ℝ} {r : ℝ} (hG : ContinuousAt G 0) (h0 : h 0 = 0) (hh : HasDerivAt h r 0) :
    HasDerivAt (fun t => G t * h t) (G 0 * r) 0 := by
  rw [hasDerivAt_iff_tendsto_slope] at hh ⊢
  refine ((hG.tendsto.mono_left nhdsWithin_le_nhds).mul hh).congr fun t => ?_
  simp only [slope_def_field, h0, mul_zero, sub_zero, mul_div_assoc]

/-- A turn that moves continuously: each of its four parts does. -/
structure Moves (P : ℝ → Turn) : Prop where
  re : Continuous fun t => (P t).re
  i : Continuous fun t => (P t).i
  j : Continuous fun t => (P t).j
  k : Continuous fun t => (P t).k

/-- One continuous turn after another is continuous. -/
theorem Moves.mul {P Q : ℝ → Turn} (p : Moves P) (q : Moves Q) : Moves fun t => tmul (P t) (Q t) :=
  ⟨(((p.re.mul q.re).sub (p.i.mul q.i)).sub (p.j.mul q.j)).sub (p.k.mul q.k),
   (((p.re.mul q.i).add (p.i.mul q.re)).add (p.j.mul q.k)).sub (p.k.mul q.j),
   (((p.re.mul q.j).sub (p.i.mul q.k)).add (p.j.mul q.re)).add (p.k.mul q.i),
   (((p.re.mul q.k).add (p.i.mul q.j)).sub (p.j.mul q.i)).add (p.k.mul q.re)⟩

/-- A turn about one axis by a continuous angle is continuous. -/
theorem rot_moves : ∀ (a : Axis) {f : ℝ → ℝ}, Continuous f → Moves fun t => rot a (f t)
  | ⟨0, _⟩, _, hf => ⟨Real.continuous_cos.comp hf, Real.continuous_sin.comp hf, continuous_const, continuous_const⟩
  | ⟨1, _⟩, _, hf => ⟨Real.continuous_cos.comp hf, continuous_const, Real.continuous_sin.comp hf, continuous_const⟩
  | ⟨2, _⟩, _, hf => ⟨Real.continuous_cos.comp hf, continuous_const, continuous_const, Real.continuous_sin.comp hf⟩

/-- Every walk beside a corner is continuous in the step. -/
theorem walk_moves (n : Axis → Bool) (d : Axis → ℝ) : ∀ l : List SubStep, Moves fun t => walkOf (near n d t) l
  | [] => ⟨continuous_const, continuous_const, continuous_const, continuous_const⟩
  | ⟨a, m⟩ :: l => by
    have hf : Continuous fun t => (m : ℝ) * (near n d t a / 2) := by unfold near; fun_prop
    exact (walk_moves n d l).mul (rot_moves a hf)

/-- Each part of a continuous turn is continuous. -/
theorem part_moves {P : ℝ → Turn} (p : Moves P) : ∀ b : Axis, Continuous fun t => part b (P t)
  | ⟨0, _⟩ => p.i
  | ⟨1, _⟩ => p.j
  | ⟨2, _⟩ => p.k

/-- The kept axis is continuous in the step. -/
theorem keptAxis_moves (n : Axis → Bool) (d : Axis → ℝ) (b : Axis) : Continuous fun t => keptAxis (near n d t) b := by
  refine continuous_finsetSum _ fun j _ => part_moves ?_ b
  have h := walk_moves n d (beat.take (j + 1))
  have hc : Moves fun _ => colourAxis := ⟨continuous_const, continuous_const, continuous_const, continuous_const⟩
  exact Moves.mul ⟨h.re, h.i.neg, h.j.neg, h.k.neg⟩ (hc.mul h)

/-- Each part of the beat leaves zero at the beat's rate along its axis. -/
theorem beat_part_rate (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ b : Axis, HasDerivAt (fun t => part b (walkOf (near n d t) beat)) (rate n b * d b) 0
  | ⟨0, _⟩ => (beat_leaves n d).i
  | ⟨1, _⟩ => (beat_leaves n d).j
  | ⟨2, _⟩ => (beat_leaves n d).k

/-- **The kept term beside a corner.** -/
theorem kept_leaves (n : Axis → Bool) (d : Axis → ℝ) :
    HasDerivAt (fun t => keptTerm (near n d t)) (keptRate n d) 0 := by
  have h : ∀ b ∈ (Finset.univ : Finset Axis), HasDerivAt
      (fun t => keptAxis (near n d t) b * part b (walkOf (near n d t) beat)) (axisAt n b * rate n b * d b) 0 := by
    intro b _
    have h0 : part b (walkOf (near n d 0) beat) = 0 := by
      rw [near_at, beat_corner]; fin_cases b <;> rfl
    have g := leaves_mul (keptAxis_moves n d b).continuousAt h0 (beat_part_rate n d b)
    rwa [near_at, keptAxis_corner, ← mul_assoc] at g
  exact HasDerivAt.fun_sum h

/-- The rate written out over the three axes. -/
theorem keptRate_eq (n : Axis → Bool) (d : Axis → ℝ) :
    keptRate n d =
      (5 + 4 * (u n 1 + u n 2) + 2 * (u n 1 * u n 2)) * (sign n + u n 0 + u n 0 * u n 1) * d 0 +
      (5 + 4 * (u n 2 + u n 0) + 2 * (u n 2 * u n 0)) * (u n 1 * u n 2 + sign n + u n 1) * d 1 +
      (5 + 4 * (u n 0 + u n 1) + 2 * (u n 0 * u n 1)) * (u n 2 + u n 2 * u n 0 + sign n) * d 2 := by
  rw [keptRate, Fin.sum_univ_three]
  rfl

/-- **Along colour's axis: `135`, `-45`, `-1`, `3`** at the corners with no, one, two and three `π`s. -/
theorem keptRate_colour (n : Axis → Bool) :
    keptRate n colourStep = if pis n = 0 then 135 else if pis n = 1 then -45 else if pis n = 2 then -1 else 3 := by
  simp only [keptRate_eq, colourStep, sign, u, pis]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]

/-- The same in one line. -/
theorem keptRate_closed (n : Axis → Bool) :
    keptRate n colourStep =
      33 * sign n + 23 * (u n 0 * u n 1 + u n 1 * u n 2 + u n 2 * u n 0) + 11 * (u n 0 + u n 1 + u n 2) := by
  simp only [keptRate_eq, colourStep, sign, u]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]

/-- **The reader takes the hand.** Along colour's axis the kept term leaves a corner upward exactly where the corner's
    hand is plus. -/
theorem rate_is_the_hand (n : Axis → Bool) : 0 < keptRate n colourStep ↔ hand n = true := by
  simp only [keptRate_eq, colourStep, sign, u, hand, pis]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]

/-- **Read against the beat's own sign at the corner**, the rate is `135`, `45`, `-1`, `-3`. -/
theorem above_level_values (n : Axis → Bool) :
    sign n * keptRate n colourStep =
      if pis n = 0 then 135 else if pis n = 1 then 45 else if pis n = 2 then -1 else -3 := by
  simp only [keptRate_eq, colourStep, sign, u, pis]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]

/-- **It is positive exactly at the corners with at most one `π`**: the corners where the hand rule's weak force acts
    (`CornerHands.hand_weak`), and not those of even parity, where the paper's rule has it act. -/
theorem above_level (n : Axis → Bool) : 0 < sign n * keptRate n colourStep ↔ pis n ≤ 1 := by
  simp only [keptRate_eq, colourStep, sign, u, pis]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]

/-! ## 3. The weak read beside a corner -/

set_option linter.constructorNameAsVariable false

/-- A term that leaves zero at a positive rate is positive just above and negative just below. -/
theorem sign_beside {f : ℝ → ℝ} {r : ℝ} (h0 : f 0 = 0) (hf : HasDerivAt f r 0) (hr : 0 < r) :
    (∀ᶠ t in 𝓝[>] (0 : ℝ), 0 < f t) ∧ ∀ᶠ t in 𝓝[<] (0 : ℝ), f t < 0 := by
  have h : ∀ᶠ t in 𝓝[≠] (0 : ℝ), 0 < f t / t := by
    filter_upwards [(hasDerivAt_iff_tendsto_slope.mp hf).eventually (lt_mem_nhds hr)] with t ht
    simpa [slope_def_field, h0] using ht
  constructor
  · filter_upwards [h.filter_mono (nhdsWithin_mono 0 (by intro t ht; exact (Set.mem_Ioi.mp ht).ne' : Set.Ioi (0 : ℝ) ⊆ {0}ᶜ)), self_mem_nhdsWithin] with t ht hp
    exact (div_pos_iff_of_pos_right hp).mp ht
  · filter_upwards [h.filter_mono (nhdsWithin_mono 0 (by intro t ht; exact (Set.mem_Iio.mp ht).ne : Set.Iio (0 : ℝ) ⊆ {0}ᶜ)), self_mem_nhdsWithin] with t ht hp
    by_contra hn; exact absurd ht (not_lt.mpr (div_nonpos_of_nonneg_of_nonpos (not_lt.mp hn) hp.le))

/-- The kept term's sign on the two sides of a corner is the hand's. -/
theorem kept_sides (n : Axis → Bool) :
    (∀ᶠ t in 𝓝[>] (0 : ℝ), withKept (near n colourStep t) = hand n) ∧
    ∀ᶠ t in 𝓝[<] (0 : ℝ), withKept (near n colourStep t) = !hand n := by
  have h0 : keptTerm (near n colourStep 0) = 0 := by rw [near_at, keptTerm_corner]
  have hd := kept_leaves n colourStep
  cases hh : hand n
  · have hr : keptRate n colourStep < 0 := by
      have h1 : ¬ 0 < keptRate n colourStep := by rw [rate_is_the_hand, hh]; decide
      refine lt_of_le_of_ne (not_lt.mp h1) ?_
      rw [keptRate_colour]; split_ifs <;> norm_num
    have h := sign_beside (f := fun t => -keptTerm (near n colourStep t)) (by rw [h0, neg_zero]) hd.fun_neg (neg_pos.mpr hr)
    constructor
    · filter_upwards [h.1] with t ht
      rw [withKept]
      generalize keptTerm (near n colourStep t) = z at ht ⊢
      exact decide_eq_false (not_lt.mpr (neg_pos.mp ht).le)
    · filter_upwards [h.2] with t ht
      rw [withKept]
      generalize keptTerm (near n colourStep t) = z at ht ⊢
      exact decide_eq_true (neg_lt_zero.mp ht)
  · have h := sign_beside (f := fun t => keptTerm (near n colourStep t)) h0 hd ((rate_is_the_hand n).mpr hh)
    constructor
    · filter_upwards [h.1] with t ht
      rw [withKept]
      generalize keptTerm (near n colourStep t) = z at ht ⊢
      exact decide_eq_true ht
    · filter_upwards [h.2] with t ht
      rw [withKept]
      generalize keptTerm (near n colourStep t) = z at ht ⊢
      exact decide_eq_false (not_lt.mpr ht.le)

/-- Above a corner along colour's axis the thing moves with the kept read exactly where the hand is plus. -/
theorem withKept_above (n : Axis → Bool) : ∀ᶠ t in 𝓝[>] (0 : ℝ), withKept (near n colourStep t) = hand n := by
  exact (kept_sides n).1

/-- Below it, exactly where the hand is minus. -/
theorem withKept_below (n : Axis → Bool) : ∀ᶠ t in 𝓝[<] (0 : ℝ), withKept (near n colourStep t) = !hand n := by
  exact (kept_sides n).2

/-- Beside a corner the beat keeps the sign it has there. -/
theorem beatEven_beside (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ᶠ t in 𝓝 (0 : ℝ), beatEven (near n d t) = decide (pis n % 2 = 0) := by
  have hc := (beat_leaves n d).re.continuousAt
  have h0 : (walkOf (near n d 0) beat).re = sign n := by rw [near_at, beat_corner]
  have hc' : Filter.Tendsto (fun t => (walkOf (near n d t) beat).re) (𝓝 0) (𝓝 (sign n)) := by
    rw [← h0]; exact hc
  have hs : (pis n % 2 = 0 ∧ sign n = 1) ∨ (¬ pis n % 2 = 0 ∧ sign n = -1) := by
    simp only [sign, u, pis]
    rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
      rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]
  rcases hs with ⟨hp, hs⟩ | ⟨hp, hs⟩
  · have h : ∀ᶠ t in 𝓝 (0 : ℝ), 0 < (walkOf (near n d t) beat).re :=
      hc'.eventually_const_lt (by rw [hs]; norm_num)
    filter_upwards [h] with t ht
    rw [beatEven]
    generalize (walkOf (near n d t) beat).re = z at ht ⊢
    rw [decide_eq_true ht.le, decide_eq_true hp]
  · have h : ∀ᶠ t in 𝓝 (0 : ℝ), (walkOf (near n d t) beat).re < 0 :=
      hc'.eventually_lt_const (by rw [hs]; norm_num)
    filter_upwards [h] with t ht
    rw [beatEven]
    generalize (walkOf (near n d t) beat).re = z at ht ⊢
    rw [decide_eq_false (not_le.mpr ht), decide_eq_false hp]

/-- **Below a state's corner the weak read is the hand rule's.** -/
theorem weak_below (s : State) :
    ∀ᶠ t in 𝓝[<] (0 : ℝ),
      (weakKept (near (stateCorner s) colourStep t) = true ↔ isospin4 (wordOf s (handBit s)) ≠ 0) := by
  filter_upwards [withKept_below (stateCorner s),
    (beatEven_beside (stateCorner s) colourStep).filter_mono nhdsWithin_le_nhds] with t h1 h2
  rw [weakKept, h1, h2]
  clear h1 h2
  revert s; decide

/-- **Above it the weak read is the mirror image's**: the hand rule with the second weak bit turned. -/
theorem weak_above (s : State) :
    ∀ᶠ t in 𝓝[>] (0 : ℝ),
      (weakKept (near (stateCorner s) colourStep t) = true ↔ isospin4 (wordOf s (!handBit s)) ≠ 0) := by
  filter_upwards [withKept_above (stateCorner s),
    (beatEven_beside (stateCorner s) colourStep).filter_mono nhdsWithin_le_nhds] with t h1 h2
  rw [weakKept, h1, h2]
  clear h1 h2
  revert s; decide

/-- **At the corner itself it is the paper's rule**, as `NuWeakRead.weakRead_corner`: the kept term is zero there. -/
theorem weak_at (s : State) : weakKept (kCorner s) = !(odd s) := by
  have h1 : withKept (kCorner s) = false := by simp [withKept, kCorner, keptTerm_corner]
  have h2 : withRead (kCorner s) = false := by simp [withRead, corner_frame]
  rw [← weakRead_corner s, weakKept, weakRead, h1, h2]

/-- The bit that goes with a weak read: on where the beat's bit and the read differ. -/
theorem bit_of_weak : ∀ (s : State) (w b : Bool), (w = true ↔ isospin4 (wordOf s b) ≠ 0) → xor s.2.2.2 w = b := by
  decide

theorem bit_below (s : State) :
    ∀ᶠ t in 𝓝[<] (0 : ℝ), readBit s (near (stateCorner s) colourStep t) = handBit s := by
  filter_upwards [weak_below s] with t h using bit_of_weak s _ _ h

theorem bit_above (s : State) :
    ∀ᶠ t in 𝓝[>] (0 : ℝ), readBit s (near (stateCorner s) colourStep t) = !handBit s := by
  filter_upwards [weak_above s] with t h using bit_of_weak s _ _ h

theorem bit_at (s : State) : readBit s (kCorner s) = forcedBit s := by
  rw [readBit, weak_at]
  revert s; decide

/-! ## 4. The sixteen, read -/

/-- The sixteen second weak bits, each state read at a step `t` along colour's axis from its own corner. -/
noncomputable def readL (t : ℝ) : List Bool :=
  (List.range 16).map fun i => readBit (stateAt i) (near (cornerAt i) colourStep t)

/-- The list of read bits has sixteen entries. -/
theorem readL_length (t : ℝ) : (readL t).length = 16 := by simp [readL]

/-- **Read below their corners, the sixteen are a family of the Standard Model**, colours and hands included: each
    state with the hand of its corner and the second weak bit that the kept reader gives it. -/
theorem sixteen_below : ∀ᶠ t in 𝓝[<] (0 : ℝ), (reading hand (readL t) : Multiset (ℤ × ℤ × ℤ)) = family := by
  have h : ∀ᶠ t in 𝓝[<] (0 : ℝ), ∀ i ∈ Finset.range 16,
      readBit (stateAt i) (near (cornerAt i) colourStep t) = handBit (stateAt i) :=
    (Filter.eventually_all_finset _).mpr fun i _ => bit_below (stateAt i)
  filter_upwards [h] with t ht
  exact (hand_reading _ (readL_length t)).mpr
    (List.map_congr_left fun i hi => ht i (Finset.mem_range.mpr (List.mem_range.mp hi)))

/-- **Read above their corners they are the family's mirror image.** -/
theorem sixteen_above : ∀ᶠ t in 𝓝[>] (0 : ℝ), (reading hand (readL t) : Multiset (ℤ × ℤ × ℤ)) = CornerHands.mirror := by
  have h : ∀ᶠ t in 𝓝[>] (0 : ℝ), ∀ i ∈ Finset.range 16,
      readBit (stateAt i) (near (cornerAt i) colourStep t) = !handBit (stateAt i) :=
    (Filter.eventually_all_finset _).mpr fun i _ => bit_above (stateAt i)
  filter_upwards [h] with t ht
  refine (hand_reading_mirror _ (readL_length t)).mpr ?_
  rw [handL, List.map_map]
  exact List.map_congr_left fun i hi => ht i (Finset.mem_range.mpr (List.mem_range.mp hi))

/-- **Read at the corners themselves they are neither.** -/
theorem sixteen_at :
    (reading hand (readL 0) : Multiset (ℤ × ℤ × ℤ)) ≠ family ∧
    (reading hand (readL 0) : Multiset (ℤ × ℤ × ℤ)) ≠ CornerHands.mirror := by
  have h : readL 0 = (List.range 16).map fun i => forcedBit (stateAt i) :=
    List.map_congr_left fun i _ => by rw [near_at]; exact bit_at (stateAt i)
  rw [Ne, Ne, hand_reading _ (readL_length 0), hand_reading_mirror _ (readL_length 0), h]
  decide

/-! ## 5. A lepton and one of each colour balance -/

/-- **For every step the rates at the origin and at the three corners with one `π` add to zero.** -/
theorem balance_near (d : Axis → ℝ) :
    keptRate ![false, false, false] d + keptRate ![true, false, false] d + keptRate ![false, true, false] d +
      keptRate ![false, false, true] d = 0 := by
  simp [keptRate_eq, sign, u]
  ring

/-- **And so do those at the far corner and at the three corners with two `π`s.** -/
theorem balance_far (d : Axis → ℝ) :
    keptRate ![true, true, true] d + keptRate ![false, true, true] d + keptRate ![true, false, true] d +
      keptRate ![true, true, false] d = 0 := by
  simp [keptRate_eq, sign, u]
  ring

/-- **For no step does the kept reader turn one way at all eight corners.** -/
theorem no_one_sign (d : Axis → ℝ) : ¬ (∀ n : Axis → Bool, 0 < keptRate n d) ∧ ¬ (∀ n : Axis → Bool, keptRate n d < 0) := by
  have h := balance_near d
  constructor <;> intro hn <;>
    linarith [hn ![false, false, false], hn ![true, false, false], hn ![false, true, false], hn ![false, false, true]]

/-! ## 6. A reader turned once a frame -/

/-- The axis of a reader kept across the beat and turned once a frame, after each frame's five hops. -/
noncomputable def frameAxis (k : Axis → ℝ) (b : Axis) : ℝ :=
  part b (carried colourAxis (walkOf k (beat.take 5))) + part b (carried colourAxis (walkOf k (beat.take 10))) +
    part b (carried colourAxis (walkOf k (beat.take 15)))

/-- Colour's axis after each whole frame, at the eight corners, in whole numbers. -/
theorem zframe : ∀ (n : Axis → Bool) (b : Axis), zpart b (zwalk n (beat.take 5)) = 1 ∧
    zpart b (zwalk n (beat.take 10)) = 1 ∧ zpart b (zwalk n (beat.take 15)) = 1 := by decide +kernel

/-- At a corner each frame returns colour's axis as it was. -/
theorem frameAxis_corner (n : Axis → Bool) (b : Axis) : frameAxis (corner n) b = 3 := by
  obtain ⟨h1, h2, h3⟩ := zframe n b
  rw [frameAxis, zwalk_take, zwalk_take, zwalk_take, zpart_eq, zpart_eq, zpart_eq, h1, h2, h3]
  norm_num

/-- **Turned once a frame, the reader reads the beat's sign and no hand**: along colour's axis its rate is `27`, `-9`,
    `3`, `-9`, positive exactly at the corners of even parity. -/
theorem once_a_frame (n : Axis → Bool) :
    (∑ b : Axis, 3 * rate n b * colourStep b = if pis n = 0 then 27 else if pis n = 1 then -9 else if pis n = 2 then 3 else -9) ∧
    (0 < ∑ b : Axis, 3 * rate n b * colourStep b ↔ pis n % 2 = 0) := by
  have h : ∑ b : Axis, 3 * rate n b * colourStep b = 3 * (sign n + u n 0 + u n 0 * u n 1) * 1 +
      3 * (u n 1 * u n 2 + sign n + u n 1) * 1 + 3 * (u n 2 + u n 2 * u n 0 + sign n) * 1 := by
    rw [Fin.sum_univ_three]; rfl
  rw [h]
  simp only [sign, u, pis]
  rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]

/-! ## 7. The read as an operator -/

/-- A turn as a matrix on the spin: `re - i (i σ_x + j σ_y + k σ_z)`. A hop `rot a θ` is `cos θ - i sin θ σ_a`. -/
noncomputable def toMat (p : Turn) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(p.re : ℂ) - Complex.I * p.k, -(Complex.I * p.i) - p.j; -(Complex.I * p.i) + p.j, (p.re : ℂ) + Complex.I * p.k]

/-- The spin along an axis: `i σ_x + j σ_y + k σ_z`. The read's `A` is `spin colourAxis` over `√3`. -/
noncomputable def spin (p : Turn) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(p.k : ℂ), (p.i : ℂ) - Complex.I * p.j; (p.i : ℂ) + Complex.I * p.j, -(p.k : ℂ)]

theorem toMat_tmul (p q : Turn) : toMat (tmul p q) = toMat p * toMat q := by
  ext i j
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;>
    simp [toMat, tmul, Matrix.mul_apply, Fin.sum_univ_two] <;> ring

theorem toMat_tconj (p : Turn) : toMat (tconj p) = (toMat p).conjTranspose := by
  ext i j
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;> simp [toMat, tconj, Matrix.conjTranspose_apply]

/-- A turn with no real part is minus `i` times the spin along it. -/
theorem spin_eq (x : Turn) (hx : x.re = 0) : spin x = Complex.I • toMat x := by
  ext i j
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;> simp [toMat, spin, hx]

/-- An axis with no real part has none after it is carried. -/
theorem carried_re (x P : Turn) (hx : x.re = 0) : (carried x P).re = 0 := by
  simp only [carried, tmul, tconj, hx]; ring

/-- **A read made after the hops `P` is the read of the carried axis made before them.** -/
theorem carried_is_heisenberg (x P : Turn) (hx : x.re = 0) :
    (toMat P).conjTranspose * spin x * toMat P = spin (carried x P) := by
  rw [spin_eq x hx, spin_eq _ (carried_re x P hx), carried, toMat_tmul, toMat_tmul, toMat_tconj, Matrix.mul_smul,
    Matrix.smul_mul, Matrix.mul_assoc]

end CIRISHolon.CornerRead
