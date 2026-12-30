/-
CIRISHolon.NuWeakRead: the record's weak bit carried off the corners to the rule's rows (campaign 118).

THE RECORD'S WEAK BIT (`Forced.forced_iff`, `forced_iff_phase`). At a corner of the zone the second weak bit is the beat
bit read against the corner's parity, the parity being the quasi-energy `pi` (cosine `-1`). Weak isospin is non-zero
exactly when the parity is even (`forced_weak`). The rule's rows sit off the corners (`NuWords.rows_off_corners`), at the
record's momenta per cell: fast `(0, +-pi/8, 0)`, period 3 or 6 `(pi/4, +-pi/4, 0)`, rest `(pi/2, 0, pi/2)`
(`EndToEnd.rowCos`). The table needs the light weak-read rows to be `fastAgainst`, `rest`, `thirdWith`
(`EndToEnd.Owed.weak_light`).

PROVED.

  1. The walk's half-turn.
  * `half_mul`, `half_is_conj`  `half` (the half-turn about the first axis) is conjugation by the unit `i`, and keeps
                         products.
  * `half_turn`          For every list of sub-steps (a frame, the beat, any number of beats, any part of one) the walk at
                         `(h0, -h1, -h2)` is the half-turn of the walk at `(h0, h1, h2)`.
  * `pair_third`, `pair_fast`  That map takes each moving row with the read to its partner against it (the last momentum is
                         `0`, which it keeps).

  2. No read blind to the read's direction gives the table.
  * `Blind`              A read of the walk's turns that the walk's half-turn does not change: every read of the walk that
                         does not name a direction in space. `blind_of_re`, `parity_reads_blind`: every function of the
                         walk's cosines (the frame's, the beat's, at every length) is one, the corner rule among them.
  * `blind_pairs`        A blind read gives `thirdWith` and `thirdAgainst` one bit, and `fastWith` and `fastAgainst` one bit.
  * `no_blind_read`      **No blind read reads `thirdWith` and not `thirdAgainst`.** This holds for the corner rule carried
                         by any function of any of the walk's cosines, periods or turns.

  3. The corners see no direction.
  * `corner_frame`, `corner_beat`  At every corner each frame and the beat are `+-1`, odd part zero: no motion, so no with
                         or against.

  4. The beat's parity tells the two moving orbits apart.
  * `beat_fast`, `beat_third`, `beat_rest`  The beat at the rows: fast `cos (3 pi/8) +- i' sin (3 pi/8)` along the middle
                         axis (cosine `c (4 c^2 - 3)`, `c = cos (pi/8)`, positive); period 3 or 6
                         `(-(1 + 2 sqrt 2)/4, 1/4, -+(2 - sqrt 2)/4, 0)`, cosine negative; rest `(0, 0, 0, -1)`, cosine `0`.
  * `frame_cos_rows`     The frame's cosine is positive at both moving orbits (`cos (pi/8)`, `1/2`): it does not tell
                         them apart.

  5. The read with one term added.
  * `weakRead`           The beat's parity read as the nearer of `0` and `pi` (even when the beat's cosine is not negative),
                         read against moving with the read (the frame's odd part along the middle axis positive).
  * `weakRead_corner`    **At every corner it is the record's weak bit**: `weakRead = !odd`, and so weak isospin non-zero
                         (`weakRead_forced`).
  * `weakRead_table`     **Off the heavy row it reads exactly `fastAgainst`, `rest`, `thirdWith`**: the form of
                         `EndToEnd.Owed.weak_light`; it does not read the heavy row.
  * `against_loses_lightest`  With the term's sign turned (against the read) it does not read the lightest row: the
                         lightest fixes the term's sign.
  * `needs_split`        Any read of the form `f (B, sign)` with `f b 0 = b` that gives the table has `B` different on the
                         two moving orbits and even at rest. `frame_threshold_fails`: no threshold on the frame's cosine
                         does that, for any threshold.
  * `beat_turn_form`     On the five rows the read is the beat's own turn about the read's axis: weak when the beat
                         turns against the read, or not about it with cosine not negative.

  6. The link.
  * `link_scaling`       The lightest mass of a horizon of `N` cells, `M (3/(8 pi))^(1/4) / sqrt N`, at `r N` is the mass
                         at `N` divided by `sqrt r`: FRAME-JOIN-1's `1.61 = 2.24 / sqrt 1.929` is this scaling, and at
                         `r = 1` the two are one number.

The added term, the direction, is what the corners cannot give: it vanishes at every corner (`corner_frame`), and every
read without it fails (`no_blind_read`). The row `rest` sits on the reading's edge: its beat cosine is `0` exactly.
-/
import CIRISHolon.Forced

namespace CIRISHolon.NuWeakRead

open CIRISHolon CIRISHolon.StraightLine

/-! ## 1. The walk's half-turn about the first axis -/

/-- The half-turn about axis `0`, on a turn. -/
def half (q : Turn) : Turn := ⟨q.re, q.i, -q.j, -q.k⟩

/-- It is conjugation by the unit `i`. -/
theorem half_is_conj (q : Turn) : half q = tmul (tmul ⟨0, 1, 0, 0⟩ q) ⟨0, -1, 0, 0⟩ := by
  ext <;> simp only [half, tmul] <;> ring

theorem half_mul (p q : Turn) : half (tmul p q) = tmul (half p) (half q) := by
  ext <;> simp only [half, tmul] <;> ring

/-- The wave number with its second and third components turned over. -/
def flip (h : Axis → ℝ) : Axis → ℝ := fun a => if a = 0 then h a else -h a

theorem sub_flip (h : Axis → ℝ) (s : SubStep) : waveSub (flip h) s = half (waveSub h s) := by
  obtain ⟨a, n⟩ := s
  fin_cases a <;> ext <;>
    simp [waveSub, flip, rot_zero, rot_one, rot_two, half, mul_neg, Real.cos_neg, Real.sin_neg]

/-- **The half-turn.** For every list of sub-steps, the walk at `(h0, -h1, -h2)` is the half-turn of the walk. -/
theorem half_turn (h : Axis → ℝ) : ∀ l : List SubStep, wave (flip h) l = half (wave h l)
  | [] => by ext <;> simp [wave, half]
  | s :: l => by
    show tmul (wave (flip h) l) (waveSub (flip h) s) = half (tmul (wave h l) (waveSub h s))
    rw [half_turn h l, sub_flip, half_mul]

/-! ## 2. The rows, and the reads blind to the read's direction -/

/-- The rule's five rows, named as `NuOrbits.Row` names them (restated here so that this file imports `Forced` alone). -/
inductive NuRow
  | fastWith
  | thirdWith
  | rest
  | thirdAgainst
  | fastAgainst
  deriving DecidableEq, Fintype

/-- The rows' momenta per cell (`EndToEnd.rowCos`, `NuWords`). -/
noncomputable def kRow : NuRow → Axis → ℝ
  | .fastWith => ![0, Real.pi / 8, 0]
  | .fastAgainst => ![0, -(Real.pi / 8), 0]
  | .thirdWith => ![Real.pi / 4, Real.pi / 4, 0]
  | .thirdAgainst => ![Real.pi / 4, -(Real.pi / 4), 0]
  | .rest => ![Real.pi / 2, 0, Real.pi / 2]

/-- The walk at momentum `k` per cell (half-cell momentum `k / 2`). -/
noncomputable def walkOf (k : Axis → ℝ) : List SubStep → Turn := wave (fun a => k a / 2)

theorem pair_third (l : List SubStep) :
    walkOf (kRow .thirdAgainst) l = half (walkOf (kRow .thirdWith) l) := by
  have e : (fun a => kRow .thirdAgainst a / 2) = flip (fun a => kRow .thirdWith a / 2) := by
    funext a; fin_cases a <;> simp [kRow, flip, neg_div]
  simp only [walkOf]; rw [e, half_turn]

theorem pair_fast (l : List SubStep) :
    walkOf (kRow .fastAgainst) l = half (walkOf (kRow .fastWith) l) := by
  have e : (fun a => kRow .fastAgainst a / 2) = flip (fun a => kRow .fastWith a / 2) := by
    funext a; fin_cases a <;> simp [kRow, flip, neg_div]
  simp only [walkOf]; rw [e, half_turn]

/-- A read of the walk blind to the read's direction: the walk's half-turn does not change it. -/
def Blind (R : (List SubStep → Turn) → Bool) : Prop :=
  ∀ W : List SubStep → Turn, R (fun l => half (W l)) = R W

/-- Every function of the walk's cosines, at every list of sub-steps, is blind. -/
theorem blind_of_re (F : (List SubStep → ℝ) → Bool) : Blind (fun W => F (fun l => (W l).re)) :=
  fun _ => rfl

/-- In particular every reading of the parity from the frame's cosine or the beat's cosine is blind; the corner rule
    reads the frame's cosine (`Forced.forced_iff_phase`). -/
theorem parity_reads_blind (P : ℝ → Bool) :
    Blind (fun W => P (W (frame 0)).re) ∧ Blind (fun W => P (W beat).re) :=
  ⟨fun _ => rfl, fun _ => rfl⟩

/-- The frame's cosine at a momentum is the walk's cosine over the frame. -/
theorem walk_frame_re (k : Axis → ℝ) : (walkOf k (frame 0)).re = frameCos (k 0) (k 1) (k 2) := by
  rw [walkOf, wave_frame_zero]; simp only [mul_div_cancel₀ _ (two_ne_zero' ℝ)]

theorem blind_pairs (R : (List SubStep → Turn) → Bool) (hR : Blind R) :
    R (walkOf (kRow .thirdAgainst)) = R (walkOf (kRow .thirdWith)) ∧
    R (walkOf (kRow .fastAgainst)) = R (walkOf (kRow .fastWith)) := by
  constructor
  · rw [show walkOf (kRow .thirdAgainst) = fun l => half (walkOf (kRow .thirdWith) l) from funext pair_third]
    exact hR _
  · rw [show walkOf (kRow .fastAgainst) = fun l => half (walkOf (kRow .fastWith) l) from funext pair_fast]
    exact hR _

/-- **No read blind to the read's direction reads `thirdWith` and not `thirdAgainst`.** -/
theorem no_blind_read :
    ¬ ∃ R : (List SubStep → Turn) → Bool, Blind R ∧
      R (walkOf (kRow .thirdWith)) = true ∧ R (walkOf (kRow .thirdAgainst)) = false := by
  rintro ⟨R, hR, h1, h2⟩
  rw [(blind_pairs R hR).1, h1] at h2
  exact Bool.noConfusion h2

/-! ## 3. The frames and the beat in closed form (as `HeldPatterns`, restated here) -/

theorem wave_app (h : Axis → ℝ) :
    ∀ l₁ l₂ : List SubStep, wave h (l₁ ++ l₂) = tmul (wave h l₂) (wave h l₁)
  | [], l₂ => (tmul_tone (wave h l₂)).symm
  | s :: l₁, l₂ => by
    show tmul (wave h (l₁ ++ l₂)) (waveSub h s) = tmul (wave h l₂) (tmul (wave h l₁) (waveSub h s))
    rw [wave_app h l₁ l₂, tmul_assoc]

theorem frame0 (k : Axis → ℝ) :
    walkOf k (frame 0) =
      ⟨Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2), Real.sin (k 0) * Real.cos (k 1) * Real.cos (k 2),
       Real.sin (k 1) * Real.cos (k 2), Real.sin (k 2)⟩ := by
  have h0c : Real.cos (k 0) = Real.cos (k 0 / 2) ^ 2 - Real.sin (k 0 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 0 / 2)
  have h0s : Real.sin (k 0) = 2 * Real.sin (k 0 / 2) * Real.cos (k 0 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 0 / 2)
  have h1c : Real.cos (k 1) = Real.cos (k 1 / 2) ^ 2 - Real.sin (k 1 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 1 / 2)
  have h1s : Real.sin (k 1) = 2 * Real.sin (k 1 / 2) * Real.cos (k 1 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 1 / 2)
  have h0u := Real.sin_sq_add_cos_sq (k 0 / 2)
  have h1u := Real.sin_sq_add_cos_sq (k 1 / 2)
  have h2 : ((2 : ℕ) : ℝ) * (k 2 / 2) = k 2 := by push_cast; ring
  ext <;>
    simp only [walkOf, frame_zero, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, h2,
      h0c, h0s, h1c, h1s]
  · ring
  · ring
  · linear_combination 2 * Real.sin (k 1 / 2) * Real.cos (k 1 / 2) * Real.cos (k 2) * h0u
  · linear_combination Real.sin (k 2) * (Real.sin (k 0 / 2) ^ 2 + Real.cos (k 0 / 2) ^ 2) * h1u
      + Real.sin (k 2) * h0u

theorem frame1 (k : Axis → ℝ) :
    walkOf k (frame 1) =
      ⟨Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2), Real.sin (k 0),
       Real.sin (k 1) * Real.cos (k 2) * Real.cos (k 0), Real.sin (k 2) * Real.cos (k 0)⟩ := by
  have h1c : Real.cos (k 1) = Real.cos (k 1 / 2) ^ 2 - Real.sin (k 1 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 1 / 2)
  have h1s : Real.sin (k 1) = 2 * Real.sin (k 1 / 2) * Real.cos (k 1 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 1 / 2)
  have h2c : Real.cos (k 2) = Real.cos (k 2 / 2) ^ 2 - Real.sin (k 2 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 2 / 2)
  have h2s : Real.sin (k 2) = 2 * Real.sin (k 2 / 2) * Real.cos (k 2 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 2 / 2)
  have h1u := Real.sin_sq_add_cos_sq (k 1 / 2)
  have h2u := Real.sin_sq_add_cos_sq (k 2 / 2)
  have h0 : ((2 : ℕ) : ℝ) * (k 0 / 2) = k 0 := by push_cast; ring
  ext <;>
    simp only [walkOf, frame_one, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, h0,
      h1c, h1s, h2c, h2s]
  · ring
  · linear_combination Real.sin (k 0) * (Real.sin (k 1 / 2) ^ 2 + Real.cos (k 1 / 2) ^ 2) * h2u
      + Real.sin (k 0) * h1u
  · ring
  · linear_combination 2 * Real.sin (k 2 / 2) * Real.cos (k 2 / 2) * Real.cos (k 0) * h1u

theorem frame2 (k : Axis → ℝ) :
    walkOf k (frame 2) =
      ⟨Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2), Real.sin (k 0) * Real.cos (k 1),
       Real.sin (k 1), Real.sin (k 2) * Real.cos (k 0) * Real.cos (k 1)⟩ := by
  have h2c : Real.cos (k 2) = Real.cos (k 2 / 2) ^ 2 - Real.sin (k 2 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 2 / 2)
  have h2s : Real.sin (k 2) = 2 * Real.sin (k 2 / 2) * Real.cos (k 2 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 2 / 2)
  have h0c : Real.cos (k 0) = Real.cos (k 0 / 2) ^ 2 - Real.sin (k 0 / 2) ^ 2 := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.cos_two_mul' (k 0 / 2)
  have h0s : Real.sin (k 0) = 2 * Real.sin (k 0 / 2) * Real.cos (k 0 / 2) := by
    simpa [mul_div_cancel₀ _ (by norm_num : (2 : ℝ) ≠ 0)] using Real.sin_two_mul (k 0 / 2)
  have h2u := Real.sin_sq_add_cos_sq (k 2 / 2)
  have h0u := Real.sin_sq_add_cos_sq (k 0 / 2)
  have h1 : ((2 : ℕ) : ℝ) * (k 1 / 2) = k 1 := by push_cast; ring
  ext <;>
    simp only [walkOf, frame_two, wave, waveSub, rot_zero, rot_one, rot_two, tmul, Nat.cast_one, one_mul, h1,
      h2c, h2s, h0c, h0s]
  · ring
  · linear_combination 2 * Real.sin (k 0 / 2) * Real.cos (k 0 / 2) * Real.cos (k 1) * h2u
  · linear_combination Real.sin (k 1) * (Real.sin (k 2 / 2) ^ 2 + Real.cos (k 2 / 2) ^ 2) * h0u
      + Real.sin (k 1) * h2u
  · ring

theorem beat_frames (k : Axis → ℝ) :
    walkOf k beat = tmul (walkOf k (frame 2)) (tmul (walkOf k (frame 1)) (walkOf k (frame 0))) := by
  simp only [walkOf, beat]; rw [wave_app, wave_app]

/-! ## 4. The values at the corners and the rows -/

/-- A corner's momenta as a vector. -/
noncomputable def kCorner (s : Forced.State) : Axis → ℝ := Forced.corner (Forced.stateCorner s)

theorem corner_sin (s : Forced.State) (a : Axis) : Real.sin (kCorner s a) = 0 := by
  simp only [kCorner, Forced.corner]; split_ifs <;> simp

/-- The corner's sign, `(-1)^(number of pi)`. -/
noncomputable def cornerSign (s : Forced.State) : ℝ :=
  Real.cos (kCorner s 0) * Real.cos (kCorner s 1) * Real.cos (kCorner s 2)

/-- **At every corner the frame is `+-1`, odd part zero.** -/
theorem corner_frame (s : Forced.State) : walkOf (kCorner s) (frame 0) = ⟨cornerSign s, 0, 0, 0⟩ := by
  rw [frame0]; ext <;> simp [corner_sin, cornerSign]

/-- **At every corner the beat is `+-1`, odd part zero.** -/
theorem corner_beat (s : Forced.State) : walkOf (kCorner s) beat = ⟨cornerSign s, 0, 0, 0⟩ := by
  have hc : ∀ a, Real.cos (kCorner s a) = 1 ∨ Real.cos (kCorner s a) = -1 := by
    intro a; simp only [kCorner, Forced.corner]; split_ifs <;> simp
  have h3 : cornerSign s ^ 3 = cornerSign s := by
    simp only [cornerSign]
    rcases hc 0 with h0 | h0 <;> rcases hc 1 with h1 | h1 <;> rcases hc 2 with h2 | h2 <;>
      rw [h0, h1, h2] <;> norm_num
  rw [beat_frames, frame0, frame1, frame2]
  ext <;> simp only [tmul, corner_sin] <;> simp only [cornerSign] at h3 ⊢ <;> nlinarith [h3]

theorem cornerSign_odd (s : Forced.State) : cornerSign s < 0 ↔ Forced.odd s = true := by
  obtain ⟨a, b, c, d⟩ := s
  cases a <;> cases b <;> cases c <;>
    simp [cornerSign, kCorner, Forced.corner, Forced.stateCorner, Forced.odd]

/-- The frame's cosine at the moving rows: both orbits positive. -/
theorem frame_cos_rows :
    (walkOf (kRow .fastAgainst) (frame 0)).re = Real.cos (Real.pi / 8) ∧
    (walkOf (kRow .thirdWith) (frame 0)).re = 1 / 2 ∧
    (walkOf (kRow .thirdAgainst) (frame 0)).re = 1 / 2 ∧
    (walkOf (kRow .rest) (frame 0)).re = 0 ∧
    0 < Real.cos (Real.pi / 8) := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · rw [frame0]; simp [kRow, Real.cos_neg]
  · rw [frame0]; simp only [kRow, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons,
      Matrix.cons_val_two, Matrix.tail_cons, Real.cos_pi_div_four, Real.cos_zero, mul_one]
    nlinarith [h2]
  · rw [frame0]; simp only [kRow, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons,
      Matrix.cons_val_two, Matrix.tail_cons, Real.cos_neg, Real.cos_pi_div_four, Real.cos_zero, mul_one]
    nlinarith [h2]
  · rw [frame0]; simp [kRow]
  · apply Real.cos_pos_of_mem_Ioo; constructor <;> linarith [Real.pi_pos]

/-- The frame's odd part along the middle axis (the read's axis). -/
theorem frame_middle (k : Axis → ℝ) : (walkOf k (frame 0)).j = Real.sin (k 1) * Real.cos (k 2) := by
  rw [frame0]

/-- `cos (pi/8)^2 = 1/2 + sqrt 2 / 4`. -/
theorem cos_eighth_sq : Real.cos (Real.pi / 8) ^ 2 = 1 / 2 + Real.sqrt 2 / 4 := by
  rw [Real.cos_sq, show 2 * (Real.pi / 8) = Real.pi / 4 by ring, Real.cos_pi_div_four]; ring

/-- **The beat at the fast rows**: a turn about the middle axis, cosine `c (4 c^2 - 3) > 0`, `c = cos (pi/8)`. -/
theorem beat_fast (sg : ℝ) (hs : sg = 1 ∨ sg = -1) :
    (walkOf ![0, sg * (Real.pi / 8), 0] beat).re
        = Real.cos (Real.pi / 8) * (4 * Real.cos (Real.pi / 8) ^ 2 - 3) ∧
      (walkOf ![0, sg * (Real.pi / 8), 0] beat).j
        = sg * Real.sin (Real.pi / 8) * (4 * Real.cos (Real.pi / 8) ^ 2 - 1) ∧
      0 < Real.cos (Real.pi / 8) * (4 * Real.cos (Real.pi / 8) ^ 2 - 3) ∧
      0 < Real.sin (Real.pi / 8) * (4 * Real.cos (Real.pi / 8) ^ 2 - 1) := by
  have hc := cos_eighth_sq
  have hu := Real.sin_sq_add_cos_sq (Real.pi / 8)
  have hcp : 0 < Real.cos (Real.pi / 8) := by
    apply Real.cos_pos_of_mem_Ioo; constructor <;> linarith [Real.pi_pos]
  have hsp : 0 < Real.sin (Real.pi / 8) := by
    apply Real.sin_pos_of_pos_of_lt_pi <;> linarith [Real.pi_pos]
  have hr : 1 < Real.sqrt 2 := by
    rw [show (1 : ℝ) = Real.sqrt 1 by simp]
    exact Real.sqrt_lt_sqrt (by norm_num) (by norm_num)
  rw [beat_frames, frame0, frame1, frame2]
  refine ⟨?_, ?_, ?_, ?_⟩
  · rcases hs with rfl | rfl <;>
    · simp only [tmul, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
        Matrix.tail_cons, Real.cos_zero, Real.sin_zero, one_mul, neg_one_mul, Real.cos_neg, Real.sin_neg]
      linear_combination (-3 * Real.cos (Real.pi / 8)) * hu
  · rcases hs with rfl | rfl
    · simp only [tmul, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
        Matrix.tail_cons, Real.cos_zero, Real.sin_zero, one_mul, neg_one_mul, Real.cos_neg, Real.sin_neg]
      linear_combination (-(Real.sin (Real.pi / 8))) * hu
    · simp only [tmul, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
        Matrix.tail_cons, Real.cos_zero, Real.sin_zero, one_mul, neg_one_mul, Real.cos_neg, Real.sin_neg]
      linear_combination (Real.sin (Real.pi / 8)) * hu
  · apply mul_pos hcp; rw [hc]; linarith
  · apply mul_pos hsp; rw [hc]; linarith

/-- **The beat at the period-3-or-6 rows**: `(-(1 + 2 sqrt 2)/4, 1/4, -sg (2 - sqrt 2)/4, 0)`, cosine negative. -/
theorem beat_third (sg : ℝ) (hs : sg = 1 ∨ sg = -1) :
    walkOf ![Real.pi / 4, sg * (Real.pi / 4), 0] beat
      = ⟨-(1 + 2 * Real.sqrt 2) / 4, 1 / 4, -sg * (2 - Real.sqrt 2) / 4, 0⟩ := by
  have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
  rw [beat_frames, frame0, frame1, frame2]
  rcases hs with rfl | rfl <;> ext <;>
    simp only [tmul, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
      Matrix.tail_cons, Real.cos_zero, Real.sin_zero, one_mul, neg_one_mul, Real.cos_neg, Real.sin_neg,
      Real.cos_pi_div_four, Real.sin_pi_div_four]
  · linear_combination (-Real.sqrt 2 ^ 3 / 8 - Real.sqrt 2 ^ 2 / 16 - Real.sqrt 2 / 4 - 1 / 8) * h2
  · linear_combination (Real.sqrt 2 ^ 4 / 32 - Real.sqrt 2 ^ 3 / 16 + Real.sqrt 2 ^ 2 / 16 + 1 / 8) * h2
  · linear_combination (Real.sqrt 2 ^ 4 / 32 + Real.sqrt 2 ^ 3 / 16 - Real.sqrt 2 ^ 2 / 8 + Real.sqrt 2 / 8
      - 1 / 4) * h2
  · ring
  · linear_combination (-Real.sqrt 2 ^ 3 / 8 - Real.sqrt 2 ^ 2 / 16 - Real.sqrt 2 / 4 - 1 / 8) * h2
  · linear_combination (Real.sqrt 2 ^ 4 / 32 - Real.sqrt 2 ^ 3 / 16 + Real.sqrt 2 ^ 2 / 16 + 1 / 8) * h2
  · linear_combination (-Real.sqrt 2 ^ 4 / 32 - Real.sqrt 2 ^ 3 / 16 + Real.sqrt 2 ^ 2 / 8 - Real.sqrt 2 / 8
      + 1 / 4) * h2
  · ring

/-- **The beat at the rest row**: `(0, 0, 0, -1)`, a quarter turn about the last axis; cosine `0`. -/
theorem beat_rest : walkOf (kRow .rest) beat = ⟨0, 0, 0, -1⟩ := by
  rw [beat_frames, frame0, frame1, frame2]
  ext <;> simp [kRow, tmul]

theorem kRow_fast (r : NuRow) (h : r = .fastWith ∨ r = .fastAgainst) :
    kRow r = ![0, (if r = .fastWith then 1 else -1) * (Real.pi / 8), 0] := by
  rcases h with rfl | rfl <;> simp [kRow]

theorem kRow_third (r : NuRow) (h : r = .thirdWith ∨ r = .thirdAgainst) :
    kRow r = ![Real.pi / 4, (if r = .thirdWith then 1 else -1) * (Real.pi / 4), 0] := by
  rcases h with rfl | rfl <;> simp [kRow]

/-! ## 5. The read: the beat's parity, with the direction added -/

/-- The beat's parity read as the nearer of quasi-energy `0` and `pi`: even when the beat's cosine is not negative. -/
noncomputable def beatEven (k : Axis → ℝ) : Bool := decide (0 ≤ (walkOf k beat).re)

/-- Moving with the read: the frame's odd part along the read's axis, the middle axis, is positive. -/
noncomputable def withRead (k : Axis → ℝ) : Bool := decide (0 < (walkOf k (frame 0)).j)

/-- Moving against the read. -/
noncomputable def againstRead (k : Axis → ℝ) : Bool := decide ((walkOf k (frame 0)).j < 0)

/-- The weak read: the beat's parity, read against moving with the read. -/
noncomputable def weakRead (k : Axis → ℝ) : Bool := xor (beatEven k) (withRead k)

/-- The record's weak bit at a corner: weak isospin is non-zero exactly at even parity. -/
theorem forced_weak : ∀ s : Forced.State,
    (isospin4 (Forced.wordOf s (Forced.forcedBit s)) ≠ 0) ↔ Forced.odd s = false := by decide

/-- **At every corner the read is the record's weak bit.** -/
theorem weakRead_corner (s : Forced.State) : weakRead (kCorner s) = !(Forced.odd s) := by
  have hb : beatEven (kCorner s) = decide (0 ≤ cornerSign s) := by
    simp [beatEven, corner_beat]
  have hw : withRead (kCorner s) = false := by
    simp [withRead, corner_frame]
  rw [weakRead, hb, hw, Bool.xor_false]
  have h := cornerSign_odd s
  cases ho : Forced.odd s
  · rw [ho] at h
    have : 0 ≤ cornerSign s := by
      by_contra hn; exact absurd (h.mp (lt_of_not_ge hn)) (by simp)
    simp [this]
  · rw [ho] at h
    have : cornerSign s < 0 := h.mpr rfl
    simp [not_le.mpr this]

theorem weakRead_forced (s : Forced.State) :
    weakRead (kCorner s) = true ↔ isospin4 (Forced.wordOf s (Forced.forcedBit s)) ≠ 0 := by
  rw [weakRead_corner, forced_weak]; cases Forced.odd s <;> simp

theorem values_fastWith : beatEven (kRow .fastWith) = true ∧ withRead (kRow .fastWith) = true ∧
    againstRead (kRow .fastWith) = false := by
  obtain ⟨h1, -, h3, -⟩ := beat_fast 1 (Or.inl rfl)
  have hk : kRow .fastWith = ![0, 1 * (Real.pi / 8), 0] := by simp [kRow]
  have hs : 0 < Real.sin (Real.pi / 8) := by apply Real.sin_pos_of_pos_of_lt_pi <;> linarith [Real.pi_pos]
  have hj : (walkOf (kRow .fastWith) (frame 0)).j = Real.sin (Real.pi / 8) := by
    rw [frame_middle]; simp [kRow]
  refine ⟨?_, ?_, ?_⟩
  · simp only [beatEven, hk, h1]; exact decide_eq_true (le_of_lt h3)
  · simp only [withRead, hj]; exact decide_eq_true hs
  · simp only [againstRead, hj]; exact decide_eq_false (not_lt.mpr (le_of_lt hs))

theorem values_fastAgainst : beatEven (kRow .fastAgainst) = true ∧ withRead (kRow .fastAgainst) = false ∧
    againstRead (kRow .fastAgainst) = true := by
  obtain ⟨h1, -, h3, -⟩ := beat_fast (-1) (Or.inr rfl)
  have hk : kRow .fastAgainst = ![0, -1 * (Real.pi / 8), 0] := by simp [kRow]
  have hs : 0 < Real.sin (Real.pi / 8) := by apply Real.sin_pos_of_pos_of_lt_pi <;> linarith [Real.pi_pos]
  have hj : (walkOf (kRow .fastAgainst) (frame 0)).j = -Real.sin (Real.pi / 8) := by
    rw [frame_middle]; simp [kRow, Real.sin_neg]
  refine ⟨?_, ?_, ?_⟩
  · simp only [beatEven, hk, h1]; exact decide_eq_true (le_of_lt h3)
  · simp only [withRead, hj]; exact decide_eq_false (not_lt.mpr (by linarith))
  · simp only [againstRead, hj]; exact decide_eq_true (by linarith)

theorem values_third (sg : ℝ) (hs : sg = 1 ∨ sg = -1) :
    beatEven ![Real.pi / 4, sg * (Real.pi / 4), 0] = false ∧
    (walkOf ![Real.pi / 4, sg * (Real.pi / 4), 0] (frame 0)).j = sg * (Real.sqrt 2 / 2) := by
  constructor
  · simp only [beatEven, beat_third sg hs]
    have : 0 < Real.sqrt 2 := by positivity
    simp only [decide_eq_false_iff_not, not_le]; linarith
  · rw [frame_middle]
    rcases hs with rfl | rfl <;>
      simp [Real.sin_pi_div_four, Real.sin_neg]

theorem values_thirdWith : beatEven (kRow .thirdWith) = false ∧ withRead (kRow .thirdWith) = true ∧
    againstRead (kRow .thirdWith) = false := by
  have hk : kRow .thirdWith = ![Real.pi / 4, 1 * (Real.pi / 4), 0] := by simp [kRow]
  obtain ⟨h1, h2⟩ := values_third 1 (Or.inl rfl)
  have hp : 0 < Real.sqrt 2 / 2 := by positivity
  rw [hk]
  refine ⟨h1, ?_, ?_⟩
  · simp only [withRead, h2]; simp [hp]
  · simp only [againstRead, h2]; simp [le_of_lt hp]

theorem values_thirdAgainst : beatEven (kRow .thirdAgainst) = false ∧ withRead (kRow .thirdAgainst) = false ∧
    againstRead (kRow .thirdAgainst) = true := by
  have hk : kRow .thirdAgainst = ![Real.pi / 4, -1 * (Real.pi / 4), 0] := by simp [kRow]
  obtain ⟨h1, h2⟩ := values_third (-1) (Or.inr rfl)
  have hp : 0 < Real.sqrt 2 / 2 := by positivity
  rw [hk]
  refine ⟨h1, ?_, ?_⟩
  · simp only [withRead, h2]; simp [le_of_lt hp]
  · simp only [againstRead, h2]; simp [hp]

theorem values_rest : beatEven (kRow .rest) = true ∧ withRead (kRow .rest) = false ∧
    againstRead (kRow .rest) = false := by
  have hj : (walkOf (kRow .rest) (frame 0)).j = 0 := by rw [frame_middle]; simp [kRow]
  refine ⟨?_, ?_, ?_⟩
  · simp [beatEven, beat_rest]
  · simp [withRead, hj]
  · simp [againstRead, hj]

/-- **The table.** Off the heavy row the read takes exactly `fastAgainst`, `rest`, `thirdWith` (the form of
    `EndToEnd.Owed.weak_light`); it does not take the heavy row. -/
theorem weakRead_table :
    (∀ r : NuRow, r ≠ .fastWith →
      (weakRead (kRow r) = true ↔ r = .fastAgainst ∨ r = .rest ∨ r = .thirdWith)) ∧
    weakRead (kRow .fastWith) = false := by
  obtain ⟨a1, a2, -⟩ := values_fastWith
  obtain ⟨b1, b2, -⟩ := values_fastAgainst
  obtain ⟨c1, c2, -⟩ := values_thirdWith
  obtain ⟨d1, d2, -⟩ := values_thirdAgainst
  obtain ⟨e1, e2, -⟩ := values_rest
  refine ⟨?_, by simp [weakRead, a1, a2]⟩
  intro r hr
  cases r <;> simp_all [weakRead]

/-- **The lightest fixes the term's sign.** Read against moving against the read, the lightest row is not read. -/
theorem against_loses_lightest : xor (beatEven (kRow .fastAgainst)) (againstRead (kRow .fastAgainst)) = false := by
  obtain ⟨b1, -, b3⟩ := values_fastAgainst
  simp [b1, b3]

/-- The motion's sign along the read: `1` with, `-1` against, `0` at rest. -/
def sgnRow : NuRow → ℤ
  | .fastWith => 1
  | .thirdWith => 1
  | .rest => 0
  | .thirdAgainst => -1
  | .fastAgainst => -1

/-- **What any read of the form `f (B, sign)` needs.** If `f b 0 = b` (so that it is `B` wherever nothing moves, as at
    the corners) and it gives the table, then `B` differs on the two moving orbits and is even at rest. -/
theorem needs_split (B : NuRow → Bool) (f : Bool → ℤ → Bool) (hf : ∀ b, f b 0 = b)
    (ht : ∀ r : NuRow, r ≠ .fastWith →
      (f (B r) (sgnRow r) = true ↔ r = .fastAgainst ∨ r = .rest ∨ r = .thirdWith)) :
    B .fastAgainst ≠ B .thirdAgainst ∧ B .rest = true := by
  have h1 := (ht .fastAgainst (by decide)).mpr (Or.inl rfl)
  have h2 : f (B .thirdAgainst) (sgnRow .thirdAgainst) = false := by
    cases h : f (B .thirdAgainst) (sgnRow .thirdAgainst)
    · rfl
    · exact absurd ((ht .thirdAgainst (by decide)).mp h) (by decide)
  have h3 := (ht .rest (by decide)).mpr (Or.inr (Or.inl rfl))
  refine ⟨fun e => ?_, ?_⟩
  · simp only [sgnRow] at h1 h2; rw [e, h2] at h1; exact Bool.noConfusion h1
  · simp only [sgnRow, hf] at h3; exact h3

/-- **No threshold on the frame's cosine does it**, at any threshold. -/
theorem frame_threshold_fails (θ : ℝ) :
    ¬ (decide (θ ≤ (walkOf (kRow .thirdAgainst) (frame 0)).re) ≠ decide (θ ≤ (walkOf (kRow .fastAgainst) (frame 0)).re)
      ∧ decide (θ ≤ (walkOf (kRow .rest) (frame 0)).re) = true) := by
  obtain ⟨hf, ht, ha, hr, hc⟩ := frame_cos_rows
  rintro ⟨h1, h2⟩
  rw [hr] at h2; rw [ha, hf] at h1
  have hθ : θ ≤ 0 := of_decide_eq_true h2
  have hc8 : θ ≤ Real.cos (Real.pi / 8) := by linarith
  apply h1; rw [decide_eq_true (show θ ≤ 1 / 2 by linarith), decide_eq_true hc8]

/-- **The beat's own turn about the read's axis.** On the five rows the read is: weak when the beat turns against the
    read (its odd part along the middle axis negative), or does not turn about it and its cosine is not negative. -/
theorem beat_turn_form : ∀ r : NuRow,
    weakRead (kRow r) = (decide ((walkOf (kRow r) beat).j < 0) ||
      (decide ((walkOf (kRow r) beat).j = 0) && decide (0 ≤ (walkOf (kRow r) beat).re))) := by
  have hs : 0 < Real.sin (Real.pi / 8) * (4 * Real.cos (Real.pi / 8) ^ 2 - 1) := (beat_fast 1 (Or.inl rfl)).2.2.2
  have hq : Real.sqrt 2 < 2 := by
    nlinarith [Real.sq_sqrt (show (0 : ℝ) ≤ 2 by norm_num), Real.sqrt_nonneg 2]
  have hq0 : 0 < Real.sqrt 2 := by positivity
  obtain ⟨a1, a2, -⟩ := values_fastWith
  obtain ⟨b1, b2, -⟩ := values_fastAgainst
  obtain ⟨c1, c2, -⟩ := values_thirdWith
  obtain ⟨d1, d2, -⟩ := values_thirdAgainst
  obtain ⟨e1, e2, -⟩ := values_rest
  intro r
  cases r
  · have hk : kRow .fastWith = ![0, 1 * (Real.pi / 8), 0] := by simp [kRow]
    have hj := (beat_fast 1 (Or.inl rfl)).2.1
    have hJ : 0 < 1 * Real.sin (Real.pi / 8) * (4 * Real.cos (Real.pi / 8) ^ 2 - 1) := by linarith
    rw [weakRead, a1, a2, hk, hj, decide_eq_false (not_lt.mpr (le_of_lt hJ)), decide_eq_false (ne_of_gt hJ)]
    rfl
  · have hk : kRow .thirdWith = ![Real.pi / 4, 1 * (Real.pi / 4), 0] := by simp [kRow]
    rw [weakRead, c1, c2, hk, beat_third 1 (Or.inl rfl)]
    dsimp only
    rw [decide_eq_true (show -1 * (2 - Real.sqrt 2) / 4 < 0 by linarith)]
    rfl
  · rw [weakRead, e1, e2, beat_rest]; simp
  · have hk : kRow .thirdAgainst = ![Real.pi / 4, -1 * (Real.pi / 4), 0] := by simp [kRow]
    rw [weakRead, d1, d2, hk, beat_third (-1) (Or.inr rfl)]
    dsimp only
    have h0 : 0 < -(-1) * (2 - Real.sqrt 2) / 4 := by linarith
    rw [decide_eq_false (not_lt.mpr (le_of_lt h0)), decide_eq_false (ne_of_gt h0)]
    rfl
  · have hk : kRow .fastAgainst = ![0, -1 * (Real.pi / 8), 0] := by simp [kRow]
    have hj := (beat_fast (-1) (Or.inr rfl)).2.1
    have hJ : -1 * Real.sin (Real.pi / 8) * (4 * Real.cos (Real.pi / 8) ^ 2 - 1) < 0 := by linarith
    rw [weakRead, b1, b2, hk, hj, decide_eq_true hJ]
    rfl

/-! ## 6. The link -/

/-- The lightest mass a horizon of `N` cells implies, `M (3/(8 pi))^(1/4) / sqrt N` (`holon-closure`'s
    `lightest_mass_mev`). -/
noncomputable def lightest (M N : ℝ) : ℝ := M * (3 / (8 * Real.pi)) ^ ((1 : ℝ) / 4) / Real.sqrt N

/-- **The scaling.** At `r N` the lightest is the lightest at `N` divided by `sqrt r`; at `r = 1` they are one number. -/
theorem link_scaling (M N r : ℝ) (hr : 0 < r) :
    lightest M (r * N) = lightest M N / Real.sqrt r ∧ lightest M (1 * N) = lightest M N := by
  refine ⟨?_, by rw [one_mul]⟩
  simp only [lightest]
  rw [Real.sqrt_mul (le_of_lt hr), div_div, mul_comm (Real.sqrt r)]

/-! ## 7. From one beat to the next -/

/-- The walk over `n` beats. -/
def beats : ℕ → List SubStep
  | 0 => []
  | n + 1 => beats n ++ beat

/-- **Each beat adds the same turn.** The walk over `n + 1` beats is the one beat's turn after the walk over `n`:
    every read of a beat (its cosine, its parity, its odd part along the read's axis, the frame's motion inside it) is the
    same at every beat, so it changes from one beat to the next by nothing, and nothing in it breaks the copies' turn. -/
theorem beat_increment (k : Axis → ℝ) (n : ℕ) :
    walkOf k (beats (n + 1)) = tmul (walkOf k beat) (walkOf k (beats n)) := by
  simp only [walkOf, beats]; rw [wave_app]

/-- So `weakRead`, read on the turn each beat adds, is one bit at every beat. -/
theorem weakRead_every_beat (k : Axis → ℝ) (n m : ℕ) (R : Turn → Bool) :
    (∃ D, walkOf k (beats (n + 1)) = tmul D (walkOf k (beats n)) ∧ R D = R (walkOf k beat)) ∧
    (∃ D, walkOf k (beats (m + 1)) = tmul D (walkOf k (beats m)) ∧ R D = R (walkOf k beat)) :=
  ⟨⟨_, beat_increment k n, rfl⟩, ⟨_, beat_increment k m, rfl⟩⟩

/-! ## 8. The corners' rule in the read's own frame: the phase the frame turns during one pass -/

/-- The frames one pass of a read at light's speed spends on a pattern moving at `v` along its line (`NuPass.dwell`;
    NU-PASS-2: frames). -/
noncomputable def dwellF (v : ℝ) : ℝ := 1 / (1 - v)

/-- The rows' motion along the read, in units of light's speed (`NuOrbits.Row.v`). -/
noncomputable def vRow : NuRow → ℝ
  | .fastWith => 1
  | .thirdWith => 1 / Real.sqrt 3
  | .rest => 0
  | .thirdAgainst => -(1 / Real.sqrt 3)
  | .fastAgainst => -1

/-- The phase the frame turns while one pass lasts: the frame's quasi-energy times the dwell. -/
noncomputable def passPhase (k : Axis → ℝ) (v : ℝ) : ℝ := Real.arccos (frameCos (k 0) (k 1) (k 2)) * dwellF v

/-- The corners' rule on that phase, read as the nearer of `0` and `pi`. -/
noncomputable def passEven (k : Axis → ℝ) (v : ℝ) : Bool := decide (0 ≤ Real.cos (passPhase k v))

/-- **At every corner the pass rule is the record's weak bit** (nothing moves, the dwell is one frame). -/
theorem pass_corner (s : Forced.State) : passEven (kCorner s) 0 = !(Forced.odd s) := by
  have hc : frameCos (kCorner s 0) (kCorner s 1) (kCorner s 2) = cornerSign s := rfl
  have hd : dwellF 0 = 1 := by simp [dwellF]
  have h := cornerSign_odd s
  have hu : cornerSign s = 1 ∨ cornerSign s = -1 := by
    simp only [cornerSign, kCorner, Forced.corner]
    split_ifs <;> simp
  simp only [passEven, passPhase, hc, hd, mul_one]
  rcases hu with h1 | h1
  · rw [h1, Real.arccos_one, Real.cos_zero]
    have : Forced.odd s = false := by
      cases ho : Forced.odd s
      · rfl
      · have := h.mpr ho; rw [h1] at this; norm_num at this
    rw [this]; simp
  · rw [h1, Real.arccos_neg_one, Real.cos_pi]
    have : Forced.odd s = true := h.mp (by rw [h1]; norm_num)
    rw [this]; simp

/-- **On the rows the pass rule reads the mirror of the table.** With the frame's quasi-energy over the dwell in frames,
    the member of the third orbit moving with the read turns `pi (3 + sqrt 3)/6 = 0.789 pi` (odd) and the member against it
    `pi (3 - sqrt 3)/6 = 0.211 pi` (even); the lightest `pi/16` (even); rest exactly `pi/2`, cosine `0`. -/
theorem pass_rows :
    passEven (kRow .fastAgainst) (vRow .fastAgainst) = true ∧
    passEven (kRow .thirdWith) (vRow .thirdWith) = false ∧
    passEven (kRow .thirdAgainst) (vRow .thirdAgainst) = true ∧
    passEven (kRow .rest) (vRow .rest) = true ∧
    Real.cos (passPhase (kRow .rest) (vRow .rest)) = 0 := by
  have hp := Real.pi_pos
  have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h3p : 0 < Real.sqrt 3 := by positivity
  have hlo : 1.7 < Real.sqrt 3 := by nlinarith
  have hhi : Real.sqrt 3 < 1.8 := by nlinarith
  have hcf : frameCos (kRow .fastAgainst 0) (kRow .fastAgainst 1) (kRow .fastAgainst 2) = Real.cos (Real.pi / 8) := by
    simp [kRow, frameCos, Real.cos_neg]
  have hct : ∀ r, r = NuRow.thirdWith ∨ r = NuRow.thirdAgainst →
      frameCos (kRow r 0) (kRow r 1) (kRow r 2) = Real.cos (Real.pi / 3) := by
    intro r hr
    have h2 : Real.sqrt 2 ^ 2 = 2 := Real.sq_sqrt (by norm_num)
    rw [Real.cos_pi_div_three]
    rcases hr with rfl | rfl <;>
    · simp only [kRow, frameCos, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
        Matrix.tail_cons, Real.cos_neg, Real.cos_pi_div_four, Real.cos_zero, mul_one]
      nlinarith [h2]
  have hcr : frameCos (kRow .rest 0) (kRow .rest 1) (kRow .rest 2) = Real.cos (Real.pi / 2) := by
    simp [kRow, frameCos]
  have aF : Real.arccos (Real.cos (Real.pi / 8)) = Real.pi / 8 := Real.arccos_cos (by linarith) (by linarith)
  have aT : Real.arccos (Real.cos (Real.pi / 3)) = Real.pi / 3 := Real.arccos_cos (by linarith) (by linarith)
  have aR : Real.arccos (Real.cos (Real.pi / 2)) = Real.pi / 2 := Real.arccos_cos (by linarith) (by linarith)
  -- the dwells
  have dF : dwellF (vRow .fastAgainst) = 1 / 2 := by norm_num [dwellF, vRow]
  have dR : dwellF (vRow .rest) = 1 := by simp [dwellF, vRow]
  have dW : dwellF (vRow .thirdWith) = Real.sqrt 3 / (Real.sqrt 3 - 1) := by
    simp only [dwellF, vRow]; field_simp
  have dA : dwellF (vRow .thirdAgainst) = Real.sqrt 3 / (Real.sqrt 3 + 1) := by
    simp only [dwellF, vRow]; field_simp; rw [sub_neg_eq_add, div_self (by positivity)]
  have dWlo : 2 < Real.sqrt 3 / (Real.sqrt 3 - 1) := by rw [lt_div_iff₀ (by linarith)]; linarith
  have dWhi : Real.sqrt 3 / (Real.sqrt 3 - 1) < 5 / 2 := by rw [div_lt_iff₀ (by linarith)]; linarith
  have dAlo : 0 < Real.sqrt 3 / (Real.sqrt 3 + 1) := by positivity
  have dAhi : Real.sqrt 3 / (Real.sqrt 3 + 1) < 7 / 10 := by rw [div_lt_iff₀ (by linarith)]; linarith
  have hph : passPhase (kRow .rest) (vRow .rest) = Real.pi / 2 := by
    simp only [passPhase]; rw [hcr, aR, dR, mul_one]
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · simp only [passEven, passPhase, hcf, aF, dF]
    exact decide_eq_true (Real.cos_nonneg_of_mem_Icc ⟨by nlinarith, by nlinarith⟩)
  · simp only [passEven, passPhase, hct _ (Or.inl rfl), aT, dW]
    apply decide_eq_false
    rw [not_le]
    apply Real.cos_neg_of_pi_div_two_lt_of_lt <;> nlinarith
  · simp only [passEven, passPhase, hct _ (Or.inr rfl), aT, dA]
    exact decide_eq_true (Real.cos_nonneg_of_mem_Icc ⟨by nlinarith, by nlinarith⟩)
  · simp only [passEven, hph, Real.cos_pi_div_two, le_refl]; rfl
  · rw [hph, Real.cos_pi_div_two]

/-- **The read's-frame phase with the read's own advance taken off fails at the corners.** The phase the read meets at
    its own place, `(+-omega - k_1)` a frame, at the corner `(0, pi, 0)` (odd: quasi-energy `pi`) is `0` or `-2 pi`
    on either band: even, against the record's bit. -/
theorem doppler_fails_corner :
    Real.cos (Real.arccos (frameCos 0 Real.pi 0) - Real.pi) = 1 ∧
    Real.cos (-Real.arccos (frameCos 0 Real.pi 0) - Real.pi) = 1 ∧
    Forced.odd (false, true, false, true) = true := by
  have h : frameCos 0 Real.pi 0 = -1 := by simp [frameCos]
  refine ⟨?_, ?_, by decide⟩
  · rw [h, Real.arccos_neg_one, sub_self, Real.cos_zero]
  · rw [h, Real.arccos_neg_one, show -Real.pi - Real.pi = -(2 * Real.pi) by ring, Real.cos_neg, Real.cos_two_pi]

end CIRISHolon.NuWeakRead
