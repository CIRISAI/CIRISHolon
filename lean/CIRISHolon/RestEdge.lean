/-
# The middle neutrino row stands on a tie, and the side does not matter

The neutrino rule's middle row sits a quarter of the zone out along two axes. A frame takes it round by a quarter turn
exactly, so the frame's sign there is no sign: the even side and the odd side are equally near. The record has put the
row on the even side by a convention and named that a debt (`RowRead.frameEven`, `0 <= frameCos`). This file asks what
fixes the side, and what hangs on it.

## PROVED

1. THE ROW. Its images are the four momenta `(+-pi/2, 0, +-pi/2)` (`image_row`, `image_opposite`). At each the frame's
   cosine is zero (`edge`). The first frame is a quarter turn about the third axis and the other two are quarter turns
   about the first (`image_frame`). The whole beat is a quarter turn back about the third (`image_beat`).
2. ONE THING ALONE IS SILENT. One of the walk's half-turns takes each of these turns to its negative (`to_minus`). So
   no rule that names no direction turns over there with the walk's sign, as the parity does at a corner (`silent`).
3. THE NEIGHBOURS ARE ON BOTH SIDES. A step `(x, y, z)` away the cosine is `sin x cos y sin z`, up to the image's sign
   (`beside`). Turning one part of the step over turns it over (`beside_flip`), and at every distance there is an even
   momentum and an odd one (`both_sides`).
4. THE SIDE DOES NOT MATTER. The engine's reader gives the four images `-3`, `3`, `1` and `-1` (`kept_image`). Put the
   tie on the even side or on the odd one: the weak force reads the row at two of its four images (`two_of_four`), a
   momentum and its opposite (`weak_opposite`). The side says which two, and no more (`one_side`). Off the row no side
   is asked for (`no_tie`).
5. THE OTHER ROWS STAND THE SAME WAY. The row at `12 + 6 sqrt 3` has no tie, and the weak force reads it at two of its
   four images as well; the row at `12 - 6 sqrt 3` at none (`moving_rows`, `kept_moving`, `weak_moving`,
   `moving_counts`).
6. THREE, ON EITHER SIDE. The rows the weak force reads at an image are the ones at `1`, `4` and `12 + 6 sqrt 3`, and
   no others, whichever side the tie is on (`three`).

## WHAT THIS DOES NOT GIVE

* Which of a row's images carries the state. That question is one and the same for the row at `4` and the row at
  `12 + 6 sqrt 3`. The side of the tie is no part of it.
* The reader's two branches. At the engine's angle they put the row on opposite sides, at every image: a check,
  `conformance/unify/rest_edge/rest.mjs`.
* The rows on the beat, the link that sets the lightest mass, and `tan beta`. They are the rest of campaign 118.

## RELATIONAL

The weak force reads two signs against each other: the walk's over a frame, and the turn the reader kept. At this row
the walk has no sign to give, so only the reader's is left, and that one tells a wave's images apart and keeps a wave
and its opposite together.

## CREDIT

The rows, their images and the read: `RowRead.lean`, `NU_ROWS_KEPT1_RESULTS.md`, whose record has both rows on at these
same images. That a half-turn about another axis turns a quarter turn into its negative is Hamilton's rule
`i j = -j i`.
-/
import CIRISHolon.RowRead
import CIRISHolon.HeldPatterns

namespace CIRISHolon.RestEdge

open CIRISHolon CIRISHolon.StraightLine CIRISHolon.Forced CIRISHolon.NuWeakRead CIRISHolon.CornerHands
open CIRISHolon.CornerRead CIRISHolon.RowRead
open Filter Topology

/-! ### The row's four images -/

/-- A sign, `+1` or `-1`. -/
def sgn (b : Bool) : ℤ := if b then 1 else -1

/-- The middle row's four images: a quarter of the zone along the first and the third axis, either way. -/
noncomputable def image (a b : Bool) : Axis → ℝ := ![sgn a * (Real.pi / 2), 0, sgn b * (Real.pi / 2)]

theorem image_row : image true true = kRow .rest := by
  funext i; fin_cases i <;> simp [image, kRow, sgn]

/-- The opposite of an image is an image. -/
theorem image_opposite (a b : Bool) : opposite (image a b) = image (!a) (!b) := by
  funext i; fin_cases i <;> cases a <;> cases b <;> simp [opposite, image, sgn]

/-- **No side by itself.** At every image the frame's cosine is zero. -/
theorem edge (a b : Bool) : frameCos (image a b 0) (image a b 1) (image a b 2) = 0 := by
  have h : Real.cos (image a b 0) = 0 := by
    cases a <;> simp [image, sgn, Real.cos_neg, neg_mul, Real.cos_pi_div_two]
  rw [frameCos, h, zero_mul, zero_mul]

/-! ### One thing alone is silent -/

/-- The half-turn about an axis, on a turn. -/
def halfAbout : Axis → Turn → Turn
  | ⟨0, _⟩, q => ⟨q.re, q.i, -q.j, -q.k⟩
  | ⟨1, _⟩, q => ⟨q.re, -q.i, q.j, -q.k⟩
  | ⟨2, _⟩, q => ⟨q.re, -q.i, -q.j, q.k⟩

/-- A turn's negative. -/
def minus (q : Turn) : Turn := ⟨-q.re, -q.i, -q.j, -q.k⟩

/-- A turn with no even part and one odd part is taken to its negative by a half-turn about another axis. -/
theorem half_minus (a : Axis) (x : ℝ) : ∃ b, halfAbout b (match a with
    | ⟨0, _⟩ => ⟨0, x, 0, 0⟩ | ⟨1, _⟩ => ⟨0, 0, x, 0⟩ | ⟨2, _⟩ => ⟨0, 0, 0, x⟩) = minus (match a with
    | ⟨0, _⟩ => ⟨0, x, 0, 0⟩ | ⟨1, _⟩ => ⟨0, 0, x, 0⟩ | ⟨2, _⟩ => ⟨0, 0, 0, x⟩) := by
  match a with
  | ⟨0, _⟩ => exact ⟨2, by ext <;> simp [halfAbout, minus]⟩
  | ⟨1, _⟩ => exact ⟨0, by ext <;> simp [halfAbout, minus]⟩
  | ⟨2, _⟩ => exact ⟨0, by ext <;> simp [halfAbout, minus]⟩

theorem half_cos : Real.cos (Real.pi / 2 / 2) = Real.sqrt 2 / 2 := by
  rw [show Real.pi / 2 / 2 = Real.pi / 4 by ring, Real.cos_pi_div_four]

theorem half_sin : Real.sin (Real.pi / 2 / 2) = Real.sqrt 2 / 2 := by
  rw [show Real.pi / 2 / 2 = Real.pi / 4 by ring, Real.sin_pi_div_four]

/-- One hop of the row's images. -/
theorem image_hop (a b : Bool) : ∀ s : SubStep, (s.size = 1 ∨ s.size = 2) → waveSub (fun i => image a b i / 2) s =
    (match s.axis with
     | ⟨0, _⟩ => if s.size = 1 then ⟨Real.sqrt 2 / 2, sgn a * (Real.sqrt 2 / 2), 0, 0⟩ else ⟨0, sgn a, 0, 0⟩
     | ⟨1, _⟩ => ⟨1, 0, 0, 0⟩
     | ⟨2, _⟩ => if s.size = 1 then ⟨Real.sqrt 2 / 2, 0, 0, sgn b * (Real.sqrt 2 / 2)⟩ else ⟨0, 0, 0, sgn b⟩) := by
  rintro ⟨⟨i, hi⟩, n⟩ h
  have e2 : (2 : ℝ) * (Real.pi / 2 / 2) = Real.pi / 2 := by ring
  interval_cases i <;> rcases h with h | h <;> dsimp only at h <;> subst h <;> cases a <;> cases b <;>
    simp [waveSub, rot, image, sgn, half_cos, half_sin, neg_div, e2]

/-- **The row's turns.** The first frame is a quarter turn about the third axis, the other two about the first. -/
theorem image_frame (a b : Bool) :
    walkOf (image a b) (frame 0) = ⟨0, 0, 0, sgn b⟩ ∧ walkOf (image a b) (frame 1) = ⟨0, sgn a, 0, 0⟩ ∧
      walkOf (image a b) (frame 2) = ⟨0, sgn a, 0, 0⟩ := by
  have h2 : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  have hop := image_hop a b
  refine ⟨?_, ?_, ?_⟩
  · simp only [walkOf, frame_zero, wave]
    rw [hop ⟨0, 1⟩ (by decide), hop ⟨1, 1⟩ (by decide), hop ⟨2, 2⟩ (by decide)]
    cases a <;> cases b <;> ext <;> simp [tmul, sgn] <;> nlinarith [h2]
  · simp only [walkOf, frame_one, wave]
    rw [hop ⟨0, 2⟩ (by decide), hop ⟨1, 1⟩ (by decide), hop ⟨2, 1⟩ (by decide)]
    cases a <;> cases b <;> ext <;> simp [tmul, sgn] <;> nlinarith [h2]
  · simp only [walkOf, frame, wave]
    rw [hop ⟨0, 1⟩ (by decide), hop ⟨1, 2⟩ (by decide), hop ⟨2, 1⟩ (by decide)]
    cases a <;> cases b <;> ext <;> simp [tmul, sgn] <;> nlinarith [h2]

/-- The row's whole beat is a quarter turn back about the third axis. -/
theorem image_beat (a b : Bool) : walkOf (image a b) beat = ⟨0, 0, 0, -sgn b⟩ := by
  obtain ⟨h0, h1, h2⟩ := image_frame a b
  simp only [walkOf] at h0 h1 h2 ⊢
  rw [beat, HeldPatterns.wave_append, HeldPatterns.wave_append, h0, h1, h2]
  cases a <;> ext <;> simp [tmul, sgn]

/-- A rule that names no direction: none of the walk's three half-turns changes it. -/
def Undirected (f : Turn → Bool) : Prop := ∀ a q, f (halfAbout a q) = f q

/-- Each turn of the row is taken to its negative by one of the walk's half-turns. -/
theorem to_minus (a b : Bool) (l : List SubStep) (hl : l = beat ∨ ∃ r, l = frame r) :
    ∃ c, halfAbout c (walkOf (image a b) l) = minus (walkOf (image a b) l) := by
  obtain ⟨h0, h1, h2⟩ := image_frame a b
  rcases hl with rfl | ⟨r, rfl⟩
  · rw [image_beat]; exact ⟨0, by ext <;> simp [halfAbout, minus]⟩
  · match r with
    | ⟨0, _⟩ => exact ⟨0, by rw [show frame ⟨0, by decide⟩ = frame 0 from rfl, h0]; ext <;> simp [halfAbout, minus]⟩
    | ⟨1, _⟩ => exact ⟨2, by rw [show frame ⟨1, by decide⟩ = frame 1 from rfl, h1]; ext <;> simp [halfAbout, minus]⟩
    | ⟨2, _⟩ => exact ⟨2, by rw [show frame ⟨2, by decide⟩ = frame 2 from rfl, h2]; ext <;> simp [halfAbout, minus]⟩

/-- **One thing alone is silent.** No rule that names no direction turns over with the walk's sign at the row, as the
    corners' parity does at a corner. -/
theorem silent {f : Turn → Bool} (h : Undirected f) (a b : Bool) (l : List SubStep) (hl : l = beat ∨ ∃ r, l = frame r) :
    f (minus (walkOf (image a b) l)) ≠ !f (walkOf (image a b) l) := by
  obtain ⟨c, hc⟩ := to_minus a b l hl
  rw [← hc, h c]
  cases f (walkOf (image a b) l) <;> decide

/-! ### The neighbours -/

/-- **Beside the row the cosine is a saddle.** -/
theorem beside (a b : Bool) (x y z : ℝ) : frameCos (image a b 0 + x) (image a b 1 + y) (image a b 2 + z) =
    sgn a * sgn b * (Real.sin x * Real.cos y * Real.sin z) := by
  have h : ∀ (c : Bool) (t : ℝ), Real.cos (sgn c * (Real.pi / 2) + t) = -(sgn c * Real.sin t) := by
    intro c t; cases c <;> simp [sgn, Real.cos_add]
  show Real.cos (sgn a * (Real.pi / 2) + x) * Real.cos (0 + y) * Real.cos (sgn b * (Real.pi / 2) + z) = _
  rw [h, h, zero_add]; ring

/-- **Each side is the other's mirror image**: turn over one component of the step and the cosine turns over. -/
theorem beside_flip (a b : Bool) (x y z : ℝ) : frameCos (image a b 0 + -x) (image a b 1 + y) (image a b 2 + z) =
    -frameCos (image a b 0 + x) (image a b 1 + y) (image a b 2 + z) := by
  rw [beside, beside, Real.sin_neg]; ring

/-- At every distance there is an even momentum and an odd one. -/
theorem both_sides (a b : Bool) {x : ℝ} (h0 : 0 < x) (h1 : x < Real.pi) : ∃ s : ℝ, (s = x ∨ s = -x) ∧
    0 < frameCos (image a b 0 + s) (image a b 1 + 0) (image a b 2 + x) ∧
    frameCos (image a b 0 + -s) (image a b 1 + 0) (image a b 2 + x) < 0 := by
  have hp : 0 < Real.sin x * Real.cos 0 * Real.sin x := by
    have := Real.sin_pos_of_pos_of_lt_pi h0 h1; rw [Real.cos_zero, mul_one]; positivity
  by_cases e : a = b
  · subst e
    have hs : (sgn a : ℝ) * sgn a = 1 := by cases a <;> simp [sgn]
    refine ⟨x, Or.inl rfl, ?_, ?_⟩
    · rw [beside, hs, one_mul]; exact hp
    · rw [beside_flip, beside, hs, one_mul]; exact neg_neg_of_pos hp
  · have hs : (sgn a : ℝ) * sgn b = -1 := by cases a <;> cases b <;> simp_all [sgn]
    refine ⟨-x, Or.inr rfl, ?_, ?_⟩
    · rw [beside_flip, beside, hs]; linarith
    · rw [neg_neg, beside, hs]; linarith

/-! ### The engine's reader at the row's images -/

/-- The kept term at an image, in whole numbers. -/
def keptAt (a b : Bool) : ℤ := if a then (if b then -3 else 3) else (if b then 1 else -1)

theorem sgn_ne (c : Bool) : ((sgn c, 0) : Root) ≠ 0 := by cases c <;> decide

/-- The exact walks at the images. -/
theorem rkept_image : ∀ a b : Bool, rkept ![(sgn a, 0), 0, (sgn b, 0)] = (64 * keptAt a b, 0) := by decide +kernel

/-- **The kept term at the four images**: `-3`, `3`, `1` and `-1`. -/
theorem kept_image (a b : Bool) : keptTerm (image a b) = keptAt a b := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have hx : ∀ c : Bool, Real.cos (sgn c * (Real.pi / 2) / 2) = Real.sqrt 2 / 2 ∧
      Real.sin (sgn c * (Real.pi / 2) / 2) = Real.sqrt 2 / 2 * rcast (sgn c, 0) := by
    intro c; cases c <;> simp [sgn, rcast, half_cos, half_sin, neg_div]
  have h := kept_exact (image a b) ![(sgn a, 0), 0, (sgn b, 0)] (Real.sqrt 2 / 2) (by
    intro i
    fin_cases i
    · exact ⟨fun e => absurd e (sgn_ne a), fun _ => hx a⟩
    · exact ⟨fun _ => zero_div 2, fun e => absurd rfl e⟩
    · exact ⟨fun e => absurd e (sgn_ne b), fun _ => hx b⟩) (by cases a <;> cases b <;> decide)
  have hc : (Real.sqrt 2 / 2) ^ 12 = 1 / 64 := by
    rw [show (Real.sqrt 2 / 2) ^ 12 = (Real.sqrt 2 ^ 2) ^ 6 / 4096 by ring, h2]; norm_num
  rw [h, rkept_image, hc, rcast]
  push_cast; ring

theorem with_image (a b : Bool) : withKept (image a b) = (a != b) := by
  rw [withKept, kept_image]; cases a <;> cases b <;> norm_num [keptAt]

/-! ### The side of the tie -/

/-- The frame's parity with a tie put on the side `t`: even for `true`, odd for `false`. -/
noncomputable def parityAt (t : Bool) (k : Axis → ℝ) : Bool :=
  if frameCos (k 0) (k 1) (k 2) = 0 then t else decide (0 < frameCos (k 0) (k 1) (k 2))

/-- The weak read with the tie on the side `t`. -/
noncomputable def weakTie (t : Bool) (k : Axis → ℝ) : Bool := xor (parityAt t k) (withKept k)

/-- The record's read is the one with the tie on the even side. -/
theorem weakTie_true (k : Axis → ℝ) : weakTie true k = weakFrame k := by
  rw [weakTie, weakFrame, parityAt, frameEven]
  by_cases h : frameCos (k 0) (k 1) (k 2) = 0
  · simp [h]
  · rw [ite_eq_right h]; congr 1
    exact decide_eq_decide.mpr ⟨le_of_lt, fun h' => lt_of_le_of_ne h' (Ne.symm h)⟩

/-- **The read at the four images**, on either side. -/
theorem weak_image (t a b : Bool) : weakTie t (image a b) = xor t (a != b) := by
  rw [weakTie, with_image, parityAt, ite_eq_left (edge a b)]

/-- **The side does not matter.** On either side the weak force reads the row at two of its four images. -/
theorem two_of_four (t : Bool) :
    (Finset.univ.filter fun p : Bool × Bool => weakTie t (image p.1 p.2) = true).card = 2 := by
  simp only [weak_image]; cases t <;> decide

/-- The two are a momentum and its opposite. -/
theorem weak_opposite (t a b : Bool) : weakTie t (opposite (image a b)) = weakTie t (image a b) := by
  rw [image_opposite, weak_image, weak_image]; cases t <;> cases a <;> cases b <;> rfl

/-- The side says which two: an image is read on the one side or on the other, never on both. -/
theorem one_side (a b : Bool) : weakTie false (image a b) = !weakTie true (image a b) := by
  rw [weak_image, weak_image]; cases a <;> cases b <;> rfl

/-- Off the row no side is asked for. -/
theorem no_tie {k : Axis → ℝ} (h : frameCos (k 0) (k 1) (k 2) ≠ 0) (t : Bool) : weakTie t k = weakFrame k := by
  rw [← weakTie_true, weakTie, weakTie, parityAt, parityAt, ite_eq_right h, ite_eq_right h]

/-! ### Beside: the two rows that move, which have no tie -/

/-- The images of a row that moves: `k₁ = ±π/4` along the read's line, and `±π/4` along the first axis or the third. -/
noncomputable def moving (z a b : Bool) : Axis → ℝ :=
  if z then ![0, sgn b * (Real.pi / 4), sgn a * (Real.pi / 4)] else ![sgn a * (Real.pi / 4), sgn b * (Real.pi / 4), 0]

theorem moving_rows : moving false true true = kRow .thirdWith ∧ moving false true false = kRow .thirdAgainst := by
  constructor <;> funext i <;> fin_cases i <;> simp [moving, kRow, sgn]

/-- The exact walks at two quarters of a half zone. -/
def exactAt (a b : Bool) : Root :=
  if a then (if b then (-38016, 26880) else (221568, -156672)) else (if b then (-196224, 138752) else (12672, -8960))

theorem rkept_moving : ∀ a b : Bool, rkept ![(-sgn a, sgn a), (-sgn b, sgn b), 0] = exactAt a b := by decide +kernel

theorem sgn_ne_two (c : Bool) : ((-sgn c, sgn c) : Root) ≠ 0 := by cases c <;> decide

/-- **The kept term at a moving row's images.** -/
theorem kept_moving (a b : Bool) : keptTerm ![sgn a * (Real.pi / 4), sgn b * (Real.pi / 4), 0] =
    if a then (if b then -(3 / 4) else (9 - 6 * Real.sqrt 2) / 4) else
      (if b then (6 * Real.sqrt 2 - 7) / 4 else 1 / 4) := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  have e8 : ∀ c : Bool, sgn c * (Real.pi / 4) / 2 = sgn c * (Real.pi / 8) := fun c => by ring
  have hx : ∀ c : Bool, Real.cos (sgn c * (Real.pi / 4) / 2) = Real.cos (Real.pi / 8) ∧
      Real.sin (sgn c * (Real.pi / 4) / 2) = Real.cos (Real.pi / 8) * rcast (-sgn c, sgn c) := by
    intro c
    have hs := sin_eighth
    rw [e8]
    cases c
    · rw [show ((sgn false : ℤ) : ℝ) * (Real.pi / 8) = -(Real.pi / 8) by simp [sgn], Real.cos_neg, Real.sin_neg, hs]
      generalize Real.cos (Real.pi / 8) = y
      refine ⟨rfl, ?_⟩
      simp only [rcast, sgn, Bool.false_eq_true, ite_false]; push_cast; ring
    · rw [show ((sgn true : ℤ) : ℝ) * (Real.pi / 8) = Real.pi / 8 by simp [sgn], hs]
      generalize Real.cos (Real.pi / 8) = y
      refine ⟨rfl, ?_⟩
      simp only [rcast, sgn, ite_true]; push_cast; ring
  have h := kept_exact ![sgn a * (Real.pi / 4), sgn b * (Real.pi / 4), 0] ![(-sgn a, sgn a), (-sgn b, sgn b), 0]
    (Real.cos (Real.pi / 8)) (by
      intro i
      fin_cases i
      · exact ⟨fun e => absurd e (sgn_ne_two a), fun _ => hx a⟩
      · exact ⟨fun e => absurd e (sgn_ne_two b), fun _ => hx b⟩
      · exact ⟨fun _ => zero_div 2, fun e => absurd rfl e⟩) (by cases a <;> cases b <;> decide)
  rw [h, rkept_moving, cos_eighth_twelve, rcast]
  cases a <;> cases b <;> simp only [exactAt, ite_true, ite_false, Bool.false_eq_true] <;> push_cast
  · linear_combination ((-8960 : ℝ) * 70 * 8 / 4096) * h2
  · linear_combination ((138752 : ℝ) * 70 * 8 / 4096) * h2
  · linear_combination ((-156672 : ℝ) * 70 * 8 / 4096) * h2
  · linear_combination ((26880 : ℝ) * 70 * 8 / 4096) * h2

/-- Turning the directions takes the images along the third axis to the ones along the first. -/
theorem kept_all (z a b : Bool) : keptTerm (moving z a b) = if z then
    keptTerm ![sgn b * (Real.pi / 4), sgn a * (Real.pi / 4), 0] else
    keptTerm ![sgn a * (Real.pi / 4), sgn b * (Real.pi / 4), 0] := by
  cases z
  · rfl
  · rw [← keptTerm_turned]; congr 1; funext i; fin_cases i <;> simp [moving, turned]

theorem moving_even (z a b : Bool) : frameEven (moving z a b) = true := by
  have hc : ∀ c : Bool, 0 < Real.cos (sgn c * (Real.pi / 4)) := by
    intro c; cases c <;> simp [sgn, Real.cos_pi_div_four]
  apply decide_eq_true
  cases z
  · show 0 ≤ Real.cos (sgn a * (Real.pi / 4)) * Real.cos (sgn b * (Real.pi / 4)) * Real.cos 0
    rw [Real.cos_zero, mul_one]; exact (mul_pos (hc a) (hc b)).le
  · show 0 ≤ Real.cos 0 * Real.cos (sgn b * (Real.pi / 4)) * Real.cos (sgn a * (Real.pi / 4))
    rw [Real.cos_zero, one_mul]; exact (mul_pos (hc b) (hc a)).le

/-- **Which images of a moving row are read**: with the read, the two whose other component is positive; against it,
    none. -/
theorem weak_moving (z a b : Bool) : weakFrame (moving z a b) = (a && b) := by
  have h2 : Real.sqrt 2 * Real.sqrt 2 = 2 := Real.mul_self_sqrt (by norm_num)
  have h0 := Real.sqrt_nonneg 2
  have u : Real.sqrt 2 < 3 / 2 := by nlinarith
  have l : 7 / 6 < Real.sqrt 2 := by nlinarith
  rw [weakFrame, moving_even, withKept, kept_all, kept_moving, kept_moving]
  cases z <;> cases a <;> cases b <;> simp <;> nlinarith

/-- **The top row stands like the middle one**: the weak force reads it at two of its four images; and the row at
    `12 - 6 √3` at none. -/
theorem moving_counts :
    (Finset.univ.filter fun p : Bool × Bool => weakFrame (moving p.1 p.2 true) = true).card = 2 ∧
    (Finset.univ.filter fun p : Bool × Bool => weakFrame (moving p.1 p.2 false) = true).card = 0 := by
  simp only [weak_moving]; decide

/-! ### Three, on either side -/

/-- A row's images: the same speed along the read's line, the other two parts either way and either axis first. -/
noncomputable def imagesOf : NuRow → Set (Axis → ℝ)
  | .rest => Set.range fun p : Bool × Bool => image p.1 p.2
  | .thirdWith => Set.range fun p : Bool × Bool => moving p.1 p.2 true
  | .thirdAgainst => Set.range fun p : Bool × Bool => moving p.1 p.2 false
  | r => {kRow r}

/-- Every row is one of its images. -/
theorem row_image : ∀ r : NuRow, kRow r ∈ imagesOf r
  | .fastWith => rfl
  | .fastAgainst => rfl
  | .rest => ⟨(true, true), image_row⟩
  | .thirdWith => ⟨(false, true), moving_rows.1⟩
  | .thirdAgainst => ⟨(false, true), moving_rows.2⟩

/-- A moving row has no tie at any image. -/
theorem moving_off (z a b : Bool) : frameCos (moving z a b 0) (moving z a b 1) (moving z a b 2) ≠ 0 := by
  have hc : ∀ c : Bool, 0 < Real.cos (sgn c * (Real.pi / 4)) := by
    intro c; cases c <;> simp [sgn, Real.cos_pi_div_four]
  cases z
  · show Real.cos (sgn a * (Real.pi / 4)) * Real.cos (sgn b * (Real.pi / 4)) * Real.cos 0 ≠ 0
    rw [Real.cos_zero, mul_one]; exact (mul_pos (hc a) (hc b)).ne'
  · show Real.cos 0 * Real.cos (sgn b * (Real.pi / 4)) * Real.cos (sgn a * (Real.pi / 4)) ≠ 0
    rw [Real.cos_zero, one_mul]; exact (mul_pos (hc b) (hc a)).ne'

/-- The two fast rows have no tie. -/
theorem fast_off : frameCos (kRow .fastWith 0) (kRow .fastWith 1) (kRow .fastWith 2) ≠ 0 ∧
    frameCos (kRow .fastAgainst 0) (kRow .fastAgainst 1) (kRow .fastAgainst 2) ≠ 0 := by
  have h : 0 < Real.cos (Real.pi / 8) := frame_cos_rows.2.2.2.2
  constructor
  · show Real.cos 0 * Real.cos (Real.pi / 8) * Real.cos 0 ≠ 0
    rw [Real.cos_zero, one_mul, mul_one]; exact h.ne'
  · show Real.cos 0 * Real.cos (-(Real.pi / 8)) * Real.cos 0 ≠ 0
    rw [Real.cos_zero, one_mul, mul_one, Real.cos_neg]; exact h.ne'

/-- **Three, on either side.** The weak force reads a row at an image exactly for the rows at `1`, `4` and
    `12 + 6 √3`, whichever side the tie is on. -/
theorem three (t : Bool) (r : NuRow) :
    (∃ k ∈ imagesOf r, weakTie t k = true) ↔ r = .fastAgainst ∨ r = .rest ∨ r = .thirdWith := by
  obtain ⟨w1, w2, -, -, -⟩ := withKept_rows
  have e : ∀ q, frameEven (kRow q) = true := frameEven_rows
  match r with
  | .fastWith =>
    refine ⟨?_, by rintro (h | h | h) <;> cases h⟩
    rintro ⟨k, hk, h⟩
    rw [show k = kRow .fastWith from hk, no_tie fast_off.1, weakFrame, e, w1] at h
    exact absurd h (by decide)
  | .fastAgainst =>
    refine ⟨fun _ => Or.inl rfl, fun _ => ⟨_, row_image .fastAgainst, ?_⟩⟩
    rw [no_tie fast_off.2, weakFrame, e, w2]; rfl
  | .rest =>
    refine ⟨fun _ => Or.inr (Or.inl rfl), fun _ => ⟨image true t, ⟨(true, t), rfl⟩, ?_⟩⟩
    rw [weak_image]; cases t <;> rfl
  | .thirdWith =>
    refine ⟨fun _ => Or.inr (Or.inr rfl), fun _ => ⟨moving false true true, ⟨(false, true), rfl⟩, ?_⟩⟩
    rw [no_tie (moving_off _ _ _), weak_moving]; rfl
  | .thirdAgainst =>
    refine ⟨?_, by rintro (h | h | h) <;> cases h⟩
    rintro ⟨_, ⟨⟨z, a⟩, rfl⟩, h⟩
    rw [no_tie (moving_off z a false), weak_moving, Bool.and_false] at h
    exact absurd h (by decide)

/-! ### Planted false forms: each must fail -/

/- PLANTED FALSE (must fail): a rule that names a direction is silent too.
theorem silent_planted {f : Turn → Bool} (a b : Bool) (l : List SubStep) (hl : l = beat ∨ ∃ r, l = frame r) :
    f (minus (walkOf (image a b) l)) ≠ !f (walkOf (image a b) l) := by
  with_reducible exact silent (fun _ _ => rfl) a b l hl
-/

/- PLANTED FALSE (must fail): the two sides stand at every distance, half the zone among them.
theorem both_sides_planted (a b : Bool) {x : ℝ} (h0 : 0 < x) : ∃ s : ℝ, (s = x ∨ s = -x) ∧
    0 < frameCos (image a b 0 + s) (image a b 1 + 0) (image a b 2 + x) ∧
    frameCos (image a b 0 + -s) (image a b 1 + 0) (image a b 2 + x) < 0 := by
  with_reducible exact both_sides a b h0 h0
-/

/- PLANTED FALSE (must fail): on the even side the row is read at every image.
theorem two_of_four_planted :
    (Finset.univ.filter fun p : Bool × Bool => weakTie true (image p.1 p.2) = true).card = 4 := by
  with_reducible exact two_of_four true
-/

/- PLANTED FALSE (must fail): the two sides read the same images.
theorem one_side_planted (a b : Bool) : weakTie false (image a b) = weakTie true (image a b) := by
  with_reducible exact one_side a b
-/

/- PLANTED FALSE (must fail): the row at `12 - 6 √3` is read at two images as well.
theorem moving_counts_planted :
    (Finset.univ.filter fun p : Bool × Bool => weakFrame (moving p.1 p.2 true) = true).card = 2 ∧
    (Finset.univ.filter fun p : Bool × Bool => weakFrame (moving p.1 p.2 false) = true).card = 2 := by
  with_reducible exact moving_counts
-/

/- PLANTED FALSE (must fail): with the tie on the odd side the middle row is lost.
theorem three_planted (r : NuRow) :
    (∃ k ∈ imagesOf r, weakTie false k = true) ↔ r = .fastAgainst ∨ r = .thirdWith := by
  with_reducible exact three false r
-/

end CIRISHolon.RestEdge
