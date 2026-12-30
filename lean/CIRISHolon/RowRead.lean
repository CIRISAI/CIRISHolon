/-
CIRISHolon.RowRead: the engine's reader read against one frame's own phase, beside the corners and at the neutrino
rule's rows (campaign 118).

The second weak bit is the beat's bit read against a parity. The spine says whose parity: the frame's. "The cosine of
the frame's phase is `(-1)^|n|`: quasi-energy `0` at an even corner, `π` at an odd one" (`Forced.corner_phase`,
`Forced.odd_iff_phase`, `Forced.forced_iff_phase`). At a corner the beat is the frame's value cubed, so the beat's sign
there is the frame's, and `NuWeakRead.beatEven` and `CornerRead.weakKept` read the beat's sign in the parity's place.
Off the corners the two part: at the rule's third rows the frame's phase has cosine `1/2` and the beat's cosine is
`-(1 + 2 √2)/4`.

This file reads the spine's parity, the frame's phase, against the engine's reader (the paper's Definition 1.11,
`CornerRead.keptTerm`): one reader kept across the beat and turned after every hop about colour's axis.

DEFINED
  * `opposite k`      the momentum reversed: where the walk's CPT map takes a thing (`WalkCPT.cpt`).
  * `turned k`        the momentum with the directions turned one place, `(k₁, k₂, k₀)`: the step from one frame to the
                      next.
  * `frameEven k`     `0 ≤ frameCos`: the frame's parity, the nearer of `0` and `π` for the frame's phase.
  * `weakFrame k`     `xor (frameEven k) (withKept k)`: the frame's parity read against the kept reader's turn.
  * `frameBit s k`    the second weak bit that read gives a state.
  * `frameL t`        the sixteen bits, each state read at a step `t` along colour's axis from its own corner.

THE GOAL (`study/forward/rows.read`, `goal`; the statements below were written before their proofs)

  1. One frame's phase.
  * `frame_phase_one`    the three frames of the beat have one phase: each has the cosine `frameCos`.
  * `frameEven_corner`   at a corner the frame's parity is the spine's (`Forced.odd`).
  * `frame_backward`, `beat_backward`   at the opposite momentum each frame is the same frame run backward; the beat is
                         the three frames in the other order run backward.
  * `frameEven_opposite`, `frameEven_turned`   the frame's parity is the same at a momentum, at its opposite and with the
                         directions turned.
  * `beat_hand`          the beat's cosine at a momentum and at its opposite differ by
                         `2 sin k₀ sin k₁ sin k₂ (1 - frameCos)²`.
  * `beat_sign_opposite` at `(π/2, π/2, π/2)` the beat is even and at the opposite momentum it is odd: the beat's sign is
                         not a parity that a thing shares with its CPT image.

  2. Beside a corner the two parities are one.
  * `frameEven_beside`, `weakFrame_beside`, `weakFrame_at`   beside every corner, along every step, the frame's parity is
                         the beat's sign, so the read is `CornerRead.weakKept`; at the corner it is the paper's rule.
  * `frameL_beside`, `frame_sixteen_below`, `frame_sixteen_above`   the sixteen, read against the frame's phase, are a
                         family of the Standard Model below their corners and its mirror image above.

  3. The rule's rows.
  * `keptTerm_rows`      the kept term at the five rows: `15 sin (3π/8)`, `-15 sin (3π/8)`, `-3`, `-3/4`, `(9 - 6 √2)/4`.
  * `frameEven_rows`     the frame's parity is even at every row.
  * `weakFrame_table`    **off the heavy row the read takes exactly `fastAgainst`, `rest`, `thirdWith`** (the form of
                         `EndToEnd.Owed.weak_light`, as `NuWeakRead.weakRead_table`); it does not take the heavy row.
  * `beat_sign_other_member`   with the beat's sign in the parity's place the same reader takes the third pair's other
                         member.

  4. The three directions alike.
  * `keptTerm_rotations` the kept term is the beat started after each of its fifteen hops, each one's three parts added:
                         it does not depend on where in the beat the reader starts.
  * `beat_re_turned`, `keptTerm_turned`, `weakFrame_turned`   the beat's cosine, the kept term and the read are the same
                         with the directions turned.
  * `weakRead_names_an_axis`   the one-frame read (`NuWeakRead.weakRead`) is not: it takes `thirdWith` and not
                         `thirdWith` with the directions turned.

NOT HERE
  * The reader's record at the engine's own angle `π / 60`, past first order. It is a run owed (campaign 118,
    `conformance/unify/NU_ROWS_KEPT1_STAKE.md`).
  * The masses. The rule gives a row its mass from its speed along the read on one frame (`Locks.ruleMass`,
    `NuPass.rule_is_dwell_sq`). This file says which rows the weak force reads.
-/
import CIRISHolon.CornerRead

namespace CIRISHolon.RowRead

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.NuWeakRead CIRISHolon.CornerHands
open CIRISHolon.CornerRead
open Filter Topology

/-! ## 1. One frame's phase -/

/-- The momentum reversed: where the walk's CPT map takes a thing (`WalkCPT.cpt`). -/
def opposite (k : Axis → ℝ) : Axis → ℝ := fun a => -k a

/-- The momentum with the directions turned one place, `(k₁, k₂, k₀)`: what frame `r` sees of the momentum is what
    frame `r + 1` sees of this one. -/
def turned (k : Axis → ℝ) : Axis → ℝ := fun a => k (a + 1)

/-- **The frame's parity** off the corners: even when the cosine of the frame's phase is not negative. At a corner it
    is the spine's parity (`Forced.corner_phase`, `Forced.odd_iff_phase`). -/
noncomputable def frameEven (k : Axis → ℝ) : Bool := decide (0 ≤ frameCos (k 0) (k 1) (k 2))

/-- **The weak read with the frame's phase**: the frame's parity read against the kept reader's turn. -/
noncomputable def weakFrame (k : Axis → ℝ) : Bool := xor (frameEven k) (withKept k)

/-- The second weak bit that read gives a state: the beat's bit, turned where the weak force acts. -/
noncomputable def frameBit (s : State) (k : Axis → ℝ) : Bool := xor s.2.2.2 (weakFrame k)

/-- The sixteen second weak bits, each state read at a step `t` along colour's axis from its own corner. -/
noncomputable def frameL (t : ℝ) : List Bool :=
  (List.range 16).map fun i => frameBit (stateAt i) (near (cornerAt i) colourStep t)

/-- **The three frames of the beat have one phase.** -/
theorem frame_phase_one (k : Axis → ℝ) (r : Fin 3) : (walkOf k (frame r)).re = frameCos (k 0) (k 1) (k 2) := by
  match r with
  | ⟨0, _⟩ => show (walkOf k (frame 0)).re = _; rw [frame0]; rfl
  | ⟨1, _⟩ => show (walkOf k (frame 1)).re = _; rw [frame1]; rfl
  | ⟨2, _⟩ => show (walkOf k (frame 2)).re = _; rw [frame2]; rfl

/-- **At a corner the frame's parity is the spine's.** -/
theorem frameEven_corner (s : State) : frameEven (kCorner s) = !(odd s) := by
  rw [frameEven, kCorner, corner_phase]
  obtain ⟨a, b, c, d⟩ := s
  cases a <;> cases b <;> cases c <;> simp [odd, pis, stateCorner]
  norm_num

/-- Running a product backward runs its factors backward in the other order. -/
theorem tconj_tmul (p q : Turn) : tconj (tmul p q) = tmul (tconj q) (tconj p) := by
  ext <;> simp only [tconj, tmul] <;> ring

/-- A hop at the opposite momentum is the hop run backward. -/
theorem waveSub_neg (h : Axis → ℝ) : ∀ s : SubStep, waveSub (fun a => -h a) s = tconj (waveSub h s)
  | ⟨⟨0, _⟩, m⟩ => by ext <;> simp [waveSub, rot, tconj]
  | ⟨⟨1, _⟩, m⟩ => by ext <;> simp [waveSub, rot, tconj]
  | ⟨⟨2, _⟩, m⟩ => by ext <;> simp [waveSub, rot, tconj]

/-- A walk at the opposite momentum, its hops in the other order, is the walk run backward. -/
theorem wave_neg_reverse (h : Axis → ℝ) :
    ∀ l : List SubStep, wave (fun a => -h a) l.reverse = tconj (wave h l)
  | [] => by ext <;> simp [wave, tconj]
  | s :: l => by
    have e : wave (fun a => -h a) [s] = tconj (waveSub h s) := by
      rw [← waveSub_neg]; ext <;> simp [wave, tmul]
    rw [List.reverse_cons, wave_app, wave_neg_reverse h l, e, ← tconj_tmul]
    rfl

/-- The same for the walk at a momentum per cell. -/
theorem walk_opposite (k : Axis → ℝ) (l : List SubStep) :
    walkOf (opposite k) l.reverse = tconj (walkOf k l) := by
  have e : (fun a => opposite k a / 2) = fun a => -(k a / 2) := by
    funext a; simp only [opposite, neg_div]
  rw [walkOf, e, wave_neg_reverse]; rfl

/-- **At the opposite momentum each frame is the same frame run backward**: a frame is its own image. -/
theorem frame_backward (k : Axis → ℝ) (r : Fin 3) :
    walkOf (opposite k) (frame r) = tconj (walkOf k (frame r)) := by
  have e : frame r = (frame r).reverse := by revert r; decide
  conv_lhs => rw [e]
  exact walk_opposite k (frame r)

/-- **At the opposite momentum the beat is the three frames in the other order, run backward.** -/
theorem beat_backward (k : Axis → ℝ) :
    walkOf (opposite k) beat = tconj (walkOf k (frame 2 ++ frame 1 ++ frame 0)) := by
  have e : beat = (frame 2 ++ frame 1 ++ frame 0).reverse := by decide
  conv_lhs => rw [e]
  exact walk_opposite k _

/-- The frame's parity is the same at a momentum and at its opposite. -/
theorem frameEven_opposite (k : Axis → ℝ) : frameEven (opposite k) = frameEven k := by
  simp only [frameEven, frameCos, opposite, Real.cos_neg]
  exact decide_eq_decide.mpr Iff.rfl

/-- The frame's parity is the same with the directions turned. -/
theorem frameEven_turned (k : Axis → ℝ) : frameEven (turned k) = frameEven k := by
  have e : frameCos (turned k 0) (turned k 1) (turned k 2) = frameCos (k 0) (k 1) (k 2) := by
    show Real.cos (k 1) * Real.cos (k 2) * Real.cos (k 0) = Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2)
    ring
  rw [frameEven, frameEven, e]

/-- **The beat's hand.** The beat's cosine at a momentum and at its opposite differ by
    `2 sin k₀ sin k₁ sin k₂ (1 - frameCos)²`. -/
theorem beat_hand (k : Axis → ℝ) :
    (walkOf k beat).re - (walkOf (opposite k) beat).re =
      2 * Real.sin (k 0) * Real.sin (k 1) * Real.sin (k 2) * (1 - frameCos (k 0) (k 1) (k 2)) ^ 2 := by
  rw [beat_frames, beat_frames, frame0, frame1, frame2, frame0, frame1, frame2]
  simp only [tmul, opposite, Real.sin_neg, Real.cos_neg, frameCos]
  ring

/-- **The beat's sign is not kept by the opposite momentum**: at `(π/2, π/2, π/2)` the beat is even and at the opposite
    momentum it is odd. -/
theorem beat_sign_opposite :
    beatEven (fun _ => Real.pi / 2) = true ∧ beatEven (opposite fun _ => Real.pi / 2) = false := by
  constructor
  · rw [beatEven, beat_frames, frame0, frame1, frame2]
    simp [tmul]
  · rw [beatEven, beat_frames, frame0, frame1, frame2]
    simp [tmul, opposite]

/-! ## 2. Beside a corner the two parities are one -/

/-- Beside a corner, along any step, the frame's parity is the beat's sign. -/
theorem frameEven_beside (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ᶠ t in 𝓝 (0 : ℝ), frameEven (near n d t) = beatEven (near n d t) := by
  have hc : Continuous fun t => frameCos (near n d t 0) (near n d t 1) (near n d t 2) := by
    unfold frameCos near; fun_prop
  have h0 : frameCos (near n d 0 0) (near n d 0 1) (near n d 0 2) = sign n := by
    simp only [near_zero, frameCos, cos_corner, sign]
  have hs : (pis n % 2 = 0 ∧ sign n = 1) ∨ (¬ pis n % 2 = 0 ∧ sign n = -1) := by
    simp only [sign, u, pis]
    rcases Bool.eq_false_or_eq_true (n 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (n 1) with h1 | h1 <;>
      rcases Bool.eq_false_or_eq_true (n 2) with h2 | h2 <;> norm_num [h0, h1, h2]
  rcases hs with ⟨hp, hs⟩ | ⟨hp, hs⟩
  · have h : ∀ᶠ t in 𝓝 (0 : ℝ), 0 < frameCos (near n d t 0) (near n d t 1) (near n d t 2) :=
      hc.continuousAt.eventually (lt_mem_nhds (by simp only [h0, hs]; norm_num))
    filter_upwards [h, beatEven_beside n d] with t ht hb
    rw [hb, frameEven, decide_eq_true ht.le, decide_eq_true hp]
  · have h : ∀ᶠ t in 𝓝 (0 : ℝ), frameCos (near n d t 0) (near n d t 1) (near n d t 2) < 0 :=
      hc.continuousAt.eventually (gt_mem_nhds (by simp only [h0, hs]; norm_num))
    filter_upwards [h, beatEven_beside n d] with t ht hb
    rw [hb, frameEven, decide_eq_false (not_le.mpr ht), decide_eq_false hp]

/-- **Beside a corner the read is the kept read of `CornerRead`.** -/
theorem weakFrame_beside (n : Axis → Bool) (d : Axis → ℝ) :
    ∀ᶠ t in 𝓝 (0 : ℝ), weakFrame (near n d t) = weakKept (near n d t) := by
  filter_upwards [frameEven_beside n d] with t h
  rw [weakFrame, weakKept, h]

/-- At the corner itself it is the paper's rule. -/
theorem weakFrame_at (s : State) : weakFrame (kCorner s) = !(odd s) := by
  have h : withKept (kCorner s) = false := by simp [withKept, kCorner, keptTerm_corner]
  rw [weakFrame, h, frameEven_corner, Bool.xor_false]

/-- Beside their corners the sixteen bits are those of `CornerRead.readL`. -/
theorem frameL_beside : ∀ᶠ t in 𝓝 (0 : ℝ), frameL t = readL t := by
  have h : ∀ᶠ t in 𝓝 (0 : ℝ), ∀ i ∈ Finset.range 16,
      weakFrame (near (cornerAt i) colourStep t) = weakKept (near (cornerAt i) colourStep t) :=
    (Filter.eventually_all_finset _).mpr fun i _ => weakFrame_beside (cornerAt i) colourStep
  filter_upwards [h] with t ht
  refine List.map_congr_left fun i hi => ?_
  rw [frameBit, readBit, ht i (Finset.mem_range.mpr (List.mem_range.mp hi))]

/-- **Read below their corners against the frame's phase, the sixteen are a family of the Standard Model.** -/
theorem frame_sixteen_below :
    ∀ᶠ t in 𝓝[<] (0 : ℝ), (reading hand (frameL t) : Multiset (ℤ × ℤ × ℤ)) = family := by
  filter_upwards [frameL_beside.filter_mono nhdsWithin_le_nhds, sixteen_below] with t h1 h2
  rw [h1, h2]

/-- **Read above their corners they are the family's mirror image.** -/
theorem frame_sixteen_above :
    ∀ᶠ t in 𝓝[>] (0 : ℝ), (reading hand (frameL t) : Multiset (ℤ × ℤ × ℤ)) = CornerHands.mirror := by
  filter_upwards [frameL_beside.filter_mono nhdsWithin_le_nhds, sixteen_above] with t h1 h2
  rw [h1, h2]

/-! ## 3. The rule's rows -/

/-- The three parts of a turn added. -/
def parts (p : Turn) : ℝ := ∑ b : Axis, part b p

/-- The three parts written out. -/
theorem parts_eq (p : Turn) : parts p = p.i + p.j + p.k := by
  rw [parts, Fin.sum_univ_three]; rfl

/-- The four parts of every walk have squares that add to one. -/
theorem walk_unit (h : Axis → ℝ) : ∀ l : List SubStep,
    (wave h l).re ^ 2 + (wave h l).i ^ 2 + (wave h l).j ^ 2 + (wave h l).k ^ 2 = 1
  | [] => by simp [wave]
  | ⟨a, m⟩ :: l => by
    have ih := walk_unit h l
    have hu := Real.sin_sq_add_cos_sq ((m : ℝ) * h a)
    have hr : (waveSub h ⟨a, m⟩).re ^ 2 + (waveSub h ⟨a, m⟩).i ^ 2 + (waveSub h ⟨a, m⟩).j ^ 2 +
        (waveSub h ⟨a, m⟩).k ^ 2 = 1 := by
      match a, hu with
      | ⟨0, _⟩, hu => simp only [waveSub, rot]; linear_combination hu
      | ⟨1, _⟩, hu => simp only [waveSub, rot]; linear_combination hu
      | ⟨2, _⟩, hu => simp only [waveSub, rot]; linear_combination hu
    simp only [wave, tmul]
    linear_combination ((waveSub h ⟨a, m⟩).re ^ 2 + (waveSub h ⟨a, m⟩).i ^ 2 + (waveSub h ⟨a, m⟩).j ^ 2 +
        (waveSub h ⟨a, m⟩).k ^ 2) * ih + hr

/-- The beat read along colour's axis carried through `P` is the beat started after `P`, its three parts added. -/
theorem carried_parts (P Q : Turn) (hP : P.re ^ 2 + P.i ^ 2 + P.j ^ 2 + P.k ^ 2 = 1) :
    ∑ b : Axis, part b (carried colourAxis P) * part b (tmul Q P) = parts (tmul P Q) := by
  rw [parts_eq, Fin.sum_univ_three]
  show (carried colourAxis P).i * (tmul Q P).i + (carried colourAxis P).j * (tmul Q P).j +
    (carried colourAxis P).k * (tmul Q P).k = _
  simp only [carried, colourAxis, tconj, tmul]
  linear_combination ((P.re * Q.i + P.i * Q.re + P.j * Q.k - P.k * Q.j) +
    (P.re * Q.j - P.i * Q.k + P.j * Q.re + P.k * Q.i) + (P.re * Q.k + P.i * Q.j - P.j * Q.i + P.k * Q.re)) * hP

/-- The kept term as the fifteen beats started one after each hop (`keptTerm_rotations` states it in full). -/
theorem kept_rot (k : Axis → ℝ) :
    keptTerm k = ∑ j ∈ Finset.range 15, parts (walkOf k (beat.rotate j)) := by
  have h1 : keptTerm k = ∑ j ∈ Finset.range 15, parts (walkOf k (beat.rotate (j + 1))) := by
    simp only [keptTerm, keptAxis, Finset.sum_mul]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun j hj => ?_
    have hl : j + 1 ≤ beat.length := Finset.mem_range.mp hj
    have hb : walkOf k beat = tmul (walkOf k (beat.drop (j + 1))) (walkOf k (beat.take (j + 1))) := by
      conv_lhs => rw [← List.take_append_drop (j + 1) beat]
      exact wave_app _ _ _
    rw [hb, carried_parts (walkOf k (beat.take (j + 1))) (walkOf k (beat.drop (j + 1))) (walk_unit _ _), List.rotate_eq_drop_append_take hl]
    exact congrArg parts (wave_app _ _ _).symm
  have h2 : beat.rotate 15 = beat.rotate 0 := by decide
  rw [h1]
  have a := Finset.sum_range_succ (fun j => parts (walkOf k (beat.rotate j))) 15
  have b := Finset.sum_range_succ' (fun j => parts (walkOf k (beat.rotate j))) 15
  rw [h2] at a
  linarith

/-- How far a list of hops goes along the middle axis, in half-cells. -/
def middle : List SubStep → ℕ
  | [] => 0
  | s :: l => middle l + if s.axis = 1 then s.size else 0

/-- With momentum along the middle axis alone, every walk is a turn about it. -/
theorem walk_middle (y : ℝ) : ∀ l : List SubStep, walkOf ![0, y, 0] l = rot 1 ((middle l : ℝ) * (y / 2))
  | [] => by ext <;> simp [walkOf, wave, middle, rot_one]
  | ⟨a, m⟩ :: l => by
    have ih := walk_middle y l
    show tmul (walkOf ![0, y, 0] l) (rot a ((m : ℝ) * (![0, y, 0] a / 2))) = _
    rw [ih]
    match a with
    | ⟨0, _⟩ => ext <;> simp [middle, rot, tmul]
    | ⟨1, _⟩ =>
      show tmul (rot 1 _) (rot 1 ((m : ℝ) * (y / 2))) = rot 1 (((middle l + m : ℕ) : ℝ) * (y / 2))
      rw [rot_add]; push_cast; congr 1; ring
    | ⟨2, _⟩ => ext <;> simp [middle, rot, tmul]

/-- The kept term with momentum along the middle axis alone. -/
theorem kept_middle (y : ℝ) : keptTerm ![0, y, 0] = 15 * Real.sin (3 * y) := by
  have hm : ∀ j ∈ Finset.range 15, middle (beat.rotate j) = 6 := by decide
  have h : ∀ j ∈ Finset.range 15, parts (walkOf ![0, y, 0] (beat.rotate j)) = Real.sin (3 * y) := by
    intro j hj
    rw [walk_middle, hm j hj, parts_eq, rot_one]
    simp only [zero_add, add_zero]
    congr 1; push_cast; ring
  rw [kept_rot, Finset.sum_congr rfl h, Finset.sum_const, Finset.card_range]
  simp

/-- A whole number and a whole number of `√2`s. -/
abbrev Root := ℤ × ℤ

/-- The product of two such numbers. -/
def rmul (x y : Root) : Root := (x.1 * y.1 + 2 * (x.2 * y.2), x.1 * y.2 + x.2 * y.1)

/-- Such a number read as a real number. -/
noncomputable def rcast (x : Root) : ℝ := x.1 + x.2 * Real.sqrt 2

/-- Reading as real numbers keeps the product. -/
theorem rcast_mul (x y : Root) : rcast (rmul x y) = rcast x * rcast y := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  simp only [rcast, rmul]; push_cast
  linear_combination (-(x.2 : ℝ) * y.2) * h2

/-- Reading as real numbers keeps the sum. -/
theorem rcast_add (x y : Root) : rcast (x + y) = rcast x + rcast y := by
  simp only [rcast, Prod.fst_add, Prod.snd_add]; push_cast; ring

/-- Reading as real numbers keeps the difference. -/
theorem rcast_sub (x y : Root) : rcast (x - y) = rcast x - rcast y := by
  simp only [rcast, Prod.fst_sub, Prod.snd_sub]; push_cast; ring

/-- Zero reads as zero. -/
theorem rcast_zero : rcast 0 = 0 := by simp [rcast]

/-- One reads as one. -/
theorem rcast_one : rcast (1, 0) = 1 := by simp [rcast]

/-- A turn whose four parts are such numbers. -/
abbrev RTurn := Root × Root × Root × Root

/-- One such turn after another. -/
def rtmul (p q : RTurn) : RTurn :=
  (rmul p.1 q.1 - rmul p.2.1 q.2.1 - rmul p.2.2.1 q.2.2.1 - rmul p.2.2.2 q.2.2.2,
   rmul p.1 q.2.1 + rmul p.2.1 q.1 + rmul p.2.2.1 q.2.2.2 - rmul p.2.2.2 q.2.2.1,
   rmul p.1 q.2.2.1 - rmul p.2.1 q.2.2.2 + rmul p.2.2.1 q.1 + rmul p.2.2.2 q.2.1,
   rmul p.1 q.2.2.2 + rmul p.2.1 q.2.2.1 - rmul p.2.2.1 q.2.1 + rmul p.2.2.2 q.1)

/-- Such a turn times a real scale, read as a turn. -/
noncomputable def scaled (g : ℝ) (p : RTurn) : Turn :=
  ⟨g * rcast p.1, g * rcast p.2.1, g * rcast p.2.2.1, g * rcast p.2.2.2⟩

/-- One scaled turn after another: the scales multiply. -/
theorem scaled_mul (g g' : ℝ) (p q : RTurn) : tmul (scaled g p) (scaled g' q) = scaled (g * g') (rtmul p q) := by
  ext <;> simp only [scaled, tmul, rtmul, rcast_mul, rcast_add, rcast_sub] <;> ring

/-- A turn with real part one and part `x` along axis `a`. -/
def rhop (a : Axis) (x : Root) : RTurn :=
  ((1, 0), if a = 0 then x else 0, if a = 1 then x else 0, if a = 2 then x else 0)

/-- The hops with their scale taken out: `x a` is the tangent of the half-cell's angle along axis `a`, one factor for
    each half-cell. -/
def rwalk (x : Axis → Root) : List SubStep → RTurn
  | [] => ((1, 0), 0, 0, 0)
  | s :: l => rtmul (rwalk x l) (if s.size = 1 then rhop s.axis (x s.axis)
      else rtmul (rhop s.axis (x s.axis)) (rhop s.axis (x s.axis)))

/-- How many half-cells a list of hops goes along the axes where the momentum is not zero. -/
def moved (x : Axis → Root) : List SubStep → ℕ
  | [] => 0
  | s :: l => moved x l + if x s.axis = 0 then 0 else s.size

/-- One half-cell's turn is its scale times its tangent's turn. -/
theorem rhop_eq (h : Axis → ℝ) (x : Axis → Root) (c : ℝ)
    (hx : ∀ a, (x a = 0 → h a = 0) ∧ (x a ≠ 0 → Real.cos (h a) = c ∧ Real.sin (h a) = c * rcast (x a))) (a : Axis) :
    rot a (h a) = scaled (c ^ (if x a = 0 then 0 else 1)) (rhop a (x a)) := by
  obtain ⟨h0, h1⟩ := hx a
  generalize h a = θ at h0 h1 ⊢
  generalize x a = y at h0 h1 ⊢
  by_cases e : y = 0
  · rw [h0 e, e]
    match a with
    | ⟨0, _⟩ => ext <;> simp [rot, scaled, rhop, rcast]
    | ⟨1, _⟩ => ext <;> simp [rot, scaled, rhop, rcast]
    | ⟨2, _⟩ => ext <;> simp [rot, scaled, rhop, rcast]
  · obtain ⟨hc, hs⟩ := h1 e
    rw [if_neg e, pow_one]
    match a with
    | ⟨0, _⟩ => ext <;> simp [rot, scaled, rhop, hc, hs, rcast_one, rcast_zero]
    | ⟨1, _⟩ => ext <;> simp [rot, scaled, rhop, hc, hs, rcast_one, rcast_zero]
    | ⟨2, _⟩ => ext <;> simp [rot, scaled, rhop, hc, hs, rcast_one, rcast_zero]

/-- A walk of hops of size one or two is its scale times its exact walk. -/
theorem rwalk_eq (h : Axis → ℝ) (x : Axis → Root) (c : ℝ)
    (hx : ∀ a, (x a = 0 → h a = 0) ∧ (x a ≠ 0 → Real.cos (h a) = c ∧ Real.sin (h a) = c * rcast (x a))) :
    ∀ l : List SubStep, (∀ s ∈ l, s.size = 1 ∨ s.size = 2) → wave h l = scaled (c ^ moved x l) (rwalk x l)
  | [], _ => by ext <;> simp [wave, scaled, rwalk, moved, rcast]
  | ⟨a, m⟩ :: l, hl => by
    have ih := rwalk_eq h x c hx l fun s hs => hl s (List.mem_cons_of_mem _ hs)
    have hr := rhop_eq h x c hx a
    show tmul (wave h l) (rot a ((m : ℝ) * h a)) = _
    rcases hl ⟨a, m⟩ (List.mem_cons_self) with e | e <;> dsimp only at e <;> subst e
    · rw [Nat.cast_one, one_mul, hr, ih, scaled_mul, ← pow_add]
      rfl
    · have e2 : ((2 : ℕ) : ℝ) * h a = h a + h a := by push_cast; ring
      rw [e2, ← rot_add, hr, ih, scaled_mul, scaled_mul, ← pow_add, ← pow_add]
      have e3 : (if x a = 0 then 0 else 1) + (if x a = 0 then 0 else 1) = if x a = 0 then 0 else 2 := by
        split_ifs <;> rfl
      rw [e3]
      rfl

/-- The three parts of an exact turn added. -/
def rparts (p : RTurn) : Root := p.2.1 + p.2.2.1 + p.2.2.2

/-- The fifteen started beats of an exact walk, their parts added. -/
def rkept (x : Axis → Root) : Root := ((List.range 15).map fun j => rparts (rwalk x (beat.rotate j))).sum

/-- A sum over the first numbers, read as real numbers. -/
theorem rcast_sum (f : ℕ → Root) : ∀ m : ℕ, rcast ((List.range m).map f).sum = ∑ j ∈ Finset.range m, rcast (f j)
  | 0 => by simp [rcast]
  | m + 1 => by
    rw [List.range_succ, List.map_append, List.sum_append, rcast_add, rcast_sum f m, Finset.sum_range_succ]
    simp

/-- **The kept term, exactly**: the scale of the twelve half-cells the beat moves along two axes, times the exact sum. -/
theorem kept_exact (k : Axis → ℝ) (x : Axis → Root) (c : ℝ)
    (hx : ∀ a, (x a = 0 → k a / 2 = 0) ∧
      (x a ≠ 0 → Real.cos (k a / 2) = c ∧ Real.sin (k a / 2) = c * rcast (x a)))
    (hm : ∀ j ∈ Finset.range 15, moved x (beat.rotate j) = 12) :
    keptTerm k = c ^ 12 * rcast (rkept x) := by
  rw [kept_rot, rkept, rcast_sum, Finset.mul_sum]
  refine Finset.sum_congr rfl fun j hj => ?_
  have h := rwalk_eq (fun a => k a / 2) x c hx (beat.rotate j)
    fun s hs => beat_sizes s (List.mem_rotate.mp hs)
  rw [walkOf, h, hm j hj, parts_eq]
  simp only [scaled, rparts, rcast_add]
  ring

/-- `sin (π/8) = cos (π/8) (√2 - 1)`. -/
theorem sin_eighth : Real.sin (Real.pi / 8) = Real.cos (Real.pi / 8) * (Real.sqrt 2 - 1) := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hc := cos_eighth_sq
  have hs : 2 * Real.sin (Real.pi / 8) * Real.cos (Real.pi / 8) = Real.sqrt 2 / 2 := by
    rw [← Real.sin_two_mul, show 2 * (Real.pi / 8) = Real.pi / 4 by ring, Real.sin_pi_div_four]
  have hp : Real.cos (Real.pi / 8) ≠ 0 := (frame_cos_rows.2.2.2.2).ne'
  apply mul_left_cancel₀ hp
  linear_combination hs / 2 - (Real.sqrt 2 - 1) * hc - h2 / 4

/-- `cos (π/8) ^ 12` in whole numbers and `√2`. -/
theorem cos_eighth_twelve : Real.cos (Real.pi / 8) ^ 12 = (99 + 70 * Real.sqrt 2) * 8 / 4096 := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have h4 : Real.cos (Real.pi / 8) ^ 4 = (3 + 2 * Real.sqrt 2) / 8 := by
    rw [show Real.cos (Real.pi / 8) ^ 4 = (Real.cos (Real.pi / 8) ^ 2) ^ 2 by ring, cos_eighth_sq]
    linear_combination h2 / 16
  rw [show Real.cos (Real.pi / 8) ^ 12 = (Real.cos (Real.pi / 8) ^ 4) ^ 3 by ring, h4]
  linear_combination ((36 + 8 * Real.sqrt 2) / 512) * h2

/-- **The kept term at the rule's five rows.** -/
theorem keptTerm_rows :
    keptTerm (kRow .fastWith) = 15 * Real.sin (3 * Real.pi / 8) ∧
    keptTerm (kRow .fastAgainst) = -(15 * Real.sin (3 * Real.pi / 8)) ∧
    keptTerm (kRow .rest) = -3 ∧
    keptTerm (kRow .thirdWith) = -(3 / 4) ∧
    keptTerm (kRow .thirdAgainst) = (9 - 6 * Real.sqrt 2) / 4 := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have e8 : Real.pi / 4 / 2 = Real.pi / 8 := by ring
  have e4 : Real.pi / 2 / 2 = Real.pi / 4 := by ring
  have r1 : rcast (-1, 1) = Real.sqrt 2 - 1 := by simp only [rcast]; push_cast; ring
  have r2 : rcast (1, -1) = -(Real.sqrt 2 - 1) := by simp only [rcast]; push_cast; ring
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · show keptTerm ![0, Real.pi / 8, 0] = _
    rw [kept_middle, mul_div_assoc]
  · show keptTerm ![0, -(Real.pi / 8), 0] = _
    rw [kept_middle, mul_neg, Real.sin_neg, mul_neg, mul_div_assoc]
  · have h := kept_exact (kRow .rest) ![(1, 0), 0, (1, 0)] (Real.sqrt 2 / 2) (by
      intro a
      fin_cases a
      · exact ⟨fun e => absurd e (by decide), fun _ => by
          show Real.cos (Real.pi / 2 / 2) = _ ∧ Real.sin (Real.pi / 2 / 2) = _ * rcast (1, 0)
          rw [e4, rcast_one, mul_one]; exact ⟨Real.cos_pi_div_four, Real.sin_pi_div_four⟩⟩
      · exact ⟨fun _ => zero_div 2, fun e => absurd rfl e⟩
      · exact ⟨fun e => absurd e (by decide), fun _ => by
          show Real.cos (Real.pi / 2 / 2) = _ ∧ Real.sin (Real.pi / 2 / 2) = _ * rcast (1, 0)
          rw [e4, rcast_one, mul_one]; exact ⟨Real.cos_pi_div_four, Real.sin_pi_div_four⟩⟩) (by decide)
    have hz : rkept ![(1, 0), 0, (1, 0)] = (-192, 0) := by decide +kernel
    have hc : (Real.sqrt 2 / 2) ^ 12 = 1 / 64 := by
      rw [show (Real.sqrt 2 / 2) ^ 12 = (Real.sqrt 2 ^ 2) ^ 6 / 4096 by ring, h2]; norm_num
    rw [h, hz, hc, rcast]
    norm_num
  · have h := kept_exact (kRow .thirdWith) ![(-1, 1), (-1, 1), 0] (Real.cos (Real.pi / 8)) (by
      intro a
      fin_cases a
      · exact ⟨fun e => absurd e (by decide), fun _ => by
          show Real.cos (Real.pi / 4 / 2) = _ ∧ Real.sin (Real.pi / 4 / 2) = _ * rcast (-1, 1)
          rw [e8, r1]; exact ⟨rfl, sin_eighth⟩⟩
      · exact ⟨fun e => absurd e (by decide), fun _ => by
          show Real.cos (Real.pi / 4 / 2) = _ ∧ Real.sin (Real.pi / 4 / 2) = _ * rcast (-1, 1)
          rw [e8, r1]; exact ⟨rfl, sin_eighth⟩⟩
      · exact ⟨fun _ => zero_div 2, fun e => absurd rfl e⟩) (by decide)
    have hz : rkept ![(-1, 1), (-1, 1), 0] = (-38016, 26880) := by decide +kernel
    rw [h, hz, cos_eighth_twelve, rcast]
    push_cast
    linear_combination ((26880 : ℝ) * 70 * 8 / 4096) * h2
  · have h := kept_exact (kRow .thirdAgainst) ![(-1, 1), (1, -1), 0] (Real.cos (Real.pi / 8)) (by
      intro a
      fin_cases a
      · exact ⟨fun e => absurd e (by decide), fun _ => by
          show Real.cos (Real.pi / 4 / 2) = _ ∧ Real.sin (Real.pi / 4 / 2) = _ * rcast (-1, 1)
          rw [e8, r1]; exact ⟨rfl, sin_eighth⟩⟩
      · exact ⟨fun e => absurd e (by decide), fun _ => by
          show Real.cos (-(Real.pi / 4) / 2) = _ ∧ Real.sin (-(Real.pi / 4) / 2) = _ * rcast (1, -1)
          rw [neg_div, e8, r2, Real.cos_neg, Real.sin_neg, mul_neg]; exact ⟨rfl, congrArg Neg.neg sin_eighth⟩⟩
      · exact ⟨fun _ => zero_div 2, fun e => absurd rfl e⟩) (by decide)
    have hz : rkept ![(-1, 1), (1, -1), 0] = (221568, -156672) := by decide +kernel
    rw [h, hz, cos_eighth_twelve, rcast]
    push_cast
    linear_combination ((-156672 : ℝ) * 70 * 8 / 4096) * h2

/-- The frame's parity is even at every row. -/
theorem frameEven_rows (r : NuRow) : frameEven (kRow r) = true := by
  apply decide_eq_true
  obtain ⟨h1, h2, h3, h4, h5⟩ := frame_cos_rows
  rw [walk_frame_re] at h1 h2 h3 h4
  cases r
  · show 0 ≤ Real.cos 0 * Real.cos (Real.pi / 8) * Real.cos 0
    rw [Real.cos_zero, one_mul, mul_one]; exact h5.le
  · rw [h2]; norm_num
  · rw [h4]
  · rw [h3]; norm_num
  · rw [h1]; exact h5.le

/-- The kept reader's turn at the five rows. -/
theorem withKept_rows :
    withKept (kRow .fastWith) = true ∧ withKept (kRow .fastAgainst) = false ∧ withKept (kRow .rest) = false ∧
    withKept (kRow .thirdWith) = false ∧ withKept (kRow .thirdAgainst) = true := by
  obtain ⟨h1, h2, h3, h4, h5⟩ := keptTerm_rows
  have hs : 0 < Real.sin (3 * Real.pi / 8) := by
    apply Real.sin_pos_of_pos_of_lt_pi <;> linarith [Real.pi_pos]
  have hq : 6 * Real.sqrt 2 < 9 := by
    nlinarith [Real.sq_sqrt (show (0 : ℝ) ≤ 2 by norm_num), Real.sqrt_nonneg 2]
  simp only [withKept, h1, h2, h3, h4, h5, decide_eq_true_eq, decide_eq_false_iff_not, not_lt]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩ <;> linarith

/-- **The table.** Off the heavy row the frame's parity read against the kept reader takes exactly `fastAgainst`,
    `rest`, `thirdWith` (the form of `EndToEnd.Owed.weak_light`); it does not take the heavy row. -/
theorem weakFrame_table :
    (∀ r : NuRow, r ≠ .fastWith →
      (weakFrame (kRow r) = true ↔ r = .fastAgainst ∨ r = .rest ∨ r = .thirdWith)) ∧
    weakFrame (kRow .fastWith) = false := by
  obtain ⟨h1, h2, h3, h4, h5⟩ := withKept_rows
  refine ⟨?_, by rw [weakFrame, frameEven_rows, h1]; rfl⟩
  intro r hr
  cases r <;> simp_all [weakFrame, frameEven_rows]

/-- **With the beat's sign in the parity's place the same reader takes the third pair's other member.** -/
theorem beat_sign_other_member :
    weakKept (kRow .thirdWith) = false ∧ weakKept (kRow .thirdAgainst) = true := by
  obtain ⟨-, -, -, h4, h5⟩ := withKept_rows
  rw [weakKept, weakKept, h4, h5, values_thirdWith.1, values_thirdAgainst.1]
  exact ⟨rfl, rfl⟩

/-! ## 4. The three directions alike -/

/-- **The kept term is the beat started after each of its fifteen hops, each one's three parts added.** -/
theorem keptTerm_rotations (k : Axis → ℝ) :
    keptTerm k = ∑ j ∈ Finset.range 15, ∑ b : Axis, part b (walkOf k (beat.rotate j)) := by
  exact kept_rot k

/-- The beat's cosine is the same with the directions turned. -/
theorem beat_re_turned (k : Axis → ℝ) : (walkOf (turned k) beat).re = (walkOf k beat).re := by
  rw [beat_frames, beat_frames, frame0, frame1, frame2, frame0, frame1, frame2]
  have e0 : turned k 0 = k 1 := rfl
  have e1 : turned k 1 = k 2 := rfl
  have e2 : turned k 2 = k 0 := rfl
  simp only [tmul, e0, e1, e2]
  ring

/-- A turn with its three axes moved up one place. -/
def up (p : Turn) : Turn := ⟨p.re, p.k, p.i, p.j⟩

/-- A hop with its axis moved up one place. -/
def shift (s : SubStep) : SubStep := ⟨s.axis + 1, s.size⟩

/-- Moving the axes keeps the product. -/
theorem up_mul (p q : Turn) : up (tmul p q) = tmul (up p) (up q) := by
  ext <;> simp only [up, tmul] <;> ring

/-- A hop with its axis moved is the hop at the turned momentum, moved. -/
theorem waveSub_shift (h : Axis → ℝ) : ∀ s : SubStep, waveSub h (shift s) = up (waveSub (fun a => h (a + 1)) s)
  | ⟨⟨0, _⟩, _⟩ => rfl
  | ⟨⟨1, _⟩, _⟩ => rfl
  | ⟨⟨2, _⟩, _⟩ => rfl

/-- A walk with its axes moved is the walk at the turned momentum, moved. -/
theorem walk_shift (k : Axis → ℝ) : ∀ l : List SubStep, walkOf k (l.map shift) = up (walkOf (turned k) l)
  | [] => rfl
  | s :: l => by
    have ih := walk_shift k l
    show tmul (walkOf k (l.map shift)) (waveSub (fun a => k a / 2) (shift s)) = up (tmul (walkOf (turned k) l) _)
    rw [ih, waveSub_shift, up_mul]; rfl

/-- The three parts added do not see the axes moved. -/
theorem parts_up (p : Turn) : parts (up p) = parts p := by
  rw [parts_eq, parts_eq]; simp only [up]; ring

/-- **The kept term is the same with the directions turned.** -/
theorem keptTerm_turned (k : Axis → ℝ) : keptTerm (turned k) = keptTerm k := by
  have e : ∀ j ∈ Finset.range 15, (beat.rotate j).map shift = beat.rotate ((j + 5) % 15) := by decide
  have h : ∀ j ∈ Finset.range 15,
      parts (walkOf (turned k) (beat.rotate j)) = parts (walkOf k (beat.rotate ((j + 5) % 15))) := by
    intro j hj
    rw [← e j hj, walk_shift, parts_up]
  rw [kept_rot, kept_rot, Finset.sum_congr rfl h]
  simp only [Finset.sum_range_succ, Finset.sum_range_zero, Nat.reduceAdd, Nat.reduceMod]
  ring

/-- **The read is the same with the directions turned.** -/
theorem weakFrame_turned (k : Axis → ℝ) : weakFrame (turned k) = weakFrame k := by
  rw [weakFrame, weakFrame, frameEven_turned, withKept, withKept, keptTerm_turned]

/-- **The one-frame read names an axis**: it takes `thirdWith` and not `thirdWith` with the directions turned. -/
theorem weakRead_names_an_axis :
    weakRead (kRow .thirdWith) = true ∧ weakRead (turned (kRow .thirdWith)) = false := by
  constructor
  · exact (weakRead_table.1 .thirdWith (by decide)).mpr (Or.inr (Or.inr rfl))
  · have h1 : beatEven (turned (kRow .thirdWith)) = false := by
      rw [beatEven, beat_re_turned]; exact values_thirdWith.1
    have h2 : withRead (turned (kRow .thirdWith)) = false := by
      have e : turned (kRow .thirdWith) 1 = 0 := rfl
      rw [withRead, frame_middle, e]; simp
    rw [weakRead, h1, h2]; rfl

end CIRISHolon.RowRead
