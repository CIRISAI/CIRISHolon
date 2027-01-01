/-
# The far corner on one kept reader: exactly how far the read lifts it, and where it does

The beat has 36 cones: light's own and 35 slower ones. What a cone loses to the read in a beat is the gap the record
gives it. `SlowNodes.slow_above_meeting` proves that on a fresh reader after every hop all 35 gaps stand above the
meeting scale. The ruled reader is another one: one reader, kept across the beat and turned at every hop. This file
takes the slow cone at the far corner `(π, π, π)` on that reader and finds its gap exactly.

## PROVED

1. THE KEPT BEAT. One reader of mark `σ`, turned after every hop, on a wave (`kept`, `keptBeat`). With no turn it is
   the record's beat (`kept_bare`), its length is one (`sq_kept`), and what it takes off colour's axis is the record's
   leak of a branch (`off_is_kept`, `KeptLeak.leak_drops_P`).
2. ON THE DIAGONAL THE BEAT IS ONE TURNED FRAME, THREE TIMES OVER. On a wave `(t, t, t)` each frame is the one before
   with its axes turned one place (`three_copies`), at any share of the read among a frame's five hops. So the beat's
   leak is the frame's own times the square of its turned trace's square less one (`diagonal`, from `cube_off`), and it
   is zero exactly where each mark's frame leaks nothing or has turned trace one or minus one (`diagonal_zero`).
3. THE FAR CORNER ON THE RULED READER, EXACTLY, in `x = sin² θ` for a reader turned `θ` after every hop
   (`far_corner`). It starts as `(128 / 27) θ⁴`: the turns add along colour's axis and cancel off it at first order.
4. UNDER A HUNDREDTH OF THE MEETING SCALE, AT EVERY STRENGTH from zero to one (`far_corner_under`).
5. AT OTHER PLACES IN THE FRAME. At hops one and four, or at hops two and three, shared in any way, the far corner's
   gap is exactly `(16 - 9 √3) / 81` a beat, above the meeting scale (`corner_first_pair`, `corner_second_pair`,
   `corner_pairs`). Once a frame, at the frame's end, it is zero at any turn (`corner_once`).

## WHAT THIS DOES NOT GIVE

* The other 34 slow cones. Their gaps at every place of the read are a run
  (`conformance/unify/slow_cones_ruled/cones.mjs`; `conformance/unify/SLOW_CONES_RULED_NOTE.md`).
* That what a cone loses to the read is its mass. The record uses that step and owes it (R-ONE,
  `conformance/unify/HAND5_NOTE.md`).

## RELATIONAL

A read says how the reader stands to the thing along colour's axis. At the far corner a frame brings the thing's spin
back as it was but for the reads, and the beat's three frames are one small turn with its axes moved one place each
time. So at first order what a reader takes off colour's axis in one frame it gives back in the other two. That is the
three directions being alike, and it is why the corner's gap goes as the fourth power of the turn.

## CREDIT

The leak of one kept reader and its zeros: `KeptLeak.lean` and `conformance/unify/KEPT_HAND_NOTE.md`. The two inside
pairs and their lift of the far corner by 141 times, run: ASTRA-SCREEN-1
(`conformance/unify/ASTRA_SCREEN1_RESULTS_2026-12-15.md`); the lift is here in closed form. Slow cones of a lattice
lifted by a term added to the step: Wilson (1977).
-/
import Mathlib
import CIRISHolon.KeptLeak
import CIRISHolon.NuWeakRead

namespace CIRISHolon.SlowCones

open CIRISHolon.StraightLine CIRISHolon.NuWeakRead

noncomputable section

/-! ## 1. One reader kept across the beat -/

/-- One read: the reader with mark `σ`, turned by `θ` along colour's axis. -/
def readTurn (σ θ : ℝ) : Turn :=
  ⟨Real.cos θ, -(σ * Real.sin θ / √3), -(σ * Real.sin θ / √3), -(σ * Real.sin θ / √3)⟩

/-- Hops on a wave of momentum `k` a cell, each with the reader's turn after it, the newest on the left. -/
def kept (σ : ℝ) (k : Axis → ℝ) : List (SubStep × ℝ) → Turn
  | [] => ⟨1, 0, 0, 0⟩
  | s :: l => tmul (kept σ k l) (tmul (readTurn σ s.2) (waveSub (fun a => k a / 2) s.1))

/-- Frame `f`'s five hops with the five turns `w` of the reader. -/
def told (w : Fin 5 → ℝ) (f : Fin 3) : List (SubStep × ℝ) := (frame f).zip (List.ofFn w)

/-- The beat with one reader of mark `σ` kept across it, turned alike in each of the three frames. -/
def keptBeat (σ : ℝ) (w : Fin 5 → ℝ) (k : Axis → ℝ) : Turn := kept σ k (told w 0 ++ told w 1 ++ told w 2)

/-- The chance that a turn takes a spin off colour's axis: its vector's square less the part along the axis. -/
def off (p : Turn) : ℝ := p.i ^ 2 + p.j ^ 2 + p.k ^ 2 - (p.i + p.j + p.k) ^ 2 / 3

/-- **The beat's leak on one kept reader**: the mean over the reader's two marks. -/
def leak (w : Fin 5 → ℝ) (k : Axis → ℝ) : ℝ := (off (keptBeat 1 w k) + off (keptBeat (-1) w k)) / 2

/-- A turn's length, squared. -/
def sq (p : Turn) : ℝ := p.re ^ 2 + p.i ^ 2 + p.j ^ 2 + p.k ^ 2

/-- The axes turned one place. -/
def cyc (p : Turn) : Turn := ⟨p.re, p.k, p.i, p.j⟩

/-- `off` is the record's leak of one branch (`KeptLeak.leak_drops_P`): the vector's part across the unit axis. -/
theorem off_is_kept (p : Turn) :
    off p = KeptLeak.dot (KeptLeak.cross (fun _ => 1 / √3) ![p.i, p.j, p.k])
      (KeptLeak.cross (fun _ => 1 / √3) ![p.i, p.j, p.k]) := by
  have h3 : (1 / √3 : ℝ) ^ 2 = 1 / 3 := by rw [div_pow, Real.sq_sqrt (by norm_num)]; norm_num
  simp only [off, KeptLeak.dot, KeptLeak.cross, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
    Matrix.head_cons, Matrix.tail_cons]
  linear_combination (-(2 * (p.i ^ 2 + p.j ^ 2 + p.k ^ 2 - p.i * p.j - p.j * p.k - p.k * p.i))) * h3

theorem kept_append (σ : ℝ) (k : Axis → ℝ) : ∀ l m : List (SubStep × ℝ),
    kept σ k (l ++ m) = tmul (kept σ k m) (kept σ k l)
  | [], m => by simp [kept, tmul]
  | s :: l, m => by
    rw [List.cons_append, kept, kept_append σ k l m, kept, tmul_assoc]

/-- With no read the kept beat is the record's beat. -/
theorem kept_bare (σ : ℝ) (k : Axis → ℝ) : keptBeat σ 0 k = walkOf k beat := by
  have h : ∀ x : Turn, tmul (readTurn σ 0) x = x := by intro x; ext <;> simp [readTurn, tmul]
  simp only [keptBeat, told, beat, walkOf, frame_zero, frame_one, frame_two, List.ofFn_succ, List.ofFn_zero,
    Pi.zero_apply, List.zip_cons_cons, List.zip_nil_right, List.cons_append, List.nil_append, kept, wave, h]

/-! ## 2. On the diagonal the beat is one turned frame, three times over -/

theorem cyc_mul (p q : Turn) : cyc (tmul p q) = tmul (cyc p) (cyc q) := by
  ext <;> simp only [cyc, tmul] <;> ring

theorem cyc_read (σ θ : ℝ) : cyc (readTurn σ θ) = readTurn σ θ := rfl

theorem cyc_rot : ∀ (a : Axis) (θ : ℝ), cyc (rot a θ) = rot (a + 1) θ
  | ⟨0, _⟩, _ => rfl
  | ⟨1, _⟩, _ => rfl
  | ⟨2, _⟩, _ => rfl

theorem kept_cyc (σ t : ℝ) : ∀ l : List (SubStep × ℝ),
    cyc (kept σ (fun _ => t) l) = kept σ (fun _ => t) (l.map fun s => (⟨s.1.axis + 1, s.1.size⟩, s.2))
  | [] => rfl
  | s :: l => by
    rw [List.map_cons, kept, kept, cyc_mul, cyc_mul, cyc_read, kept_cyc σ t l]
    congr 2
    obtain ⟨⟨a, n⟩, θ⟩ := s
    exact cyc_rot a _

theorem told_turned (w : Fin 5 → ℝ) : told w 1 = (told w 0).map (fun s => (⟨s.1.axis + 1, s.1.size⟩, s.2)) ∧
    told w 2 = (told w 1).map (fun s => (⟨s.1.axis + 1, s.1.size⟩, s.2)) := by
  constructor <;> simp [told, frame_zero, frame_one, frame_two, List.ofFn_succ]

/-- One frame of the kept beat on the diagonal wave `(t, t, t)`. -/
def one (σ : ℝ) (w : Fin 5 → ℝ) (t : ℝ) : Turn := kept σ (fun _ => t) (told w 0)

/-- **Three turned copies of one frame.** -/
theorem three_copies (σ : ℝ) (w : Fin 5 → ℝ) (t : ℝ) :
    keptBeat σ w (fun _ => t) = tmul (cyc (cyc (one σ w t))) (tmul (cyc (one σ w t)) (one σ w t)) := by
  rw [keptBeat, kept_append, kept_append, one, kept_cyc, ← (told_turned w).1, kept_cyc, ← (told_turned w).2]

/-- The cube of a turned frame, off colour's axis. -/
theorem cube_off (p : Turn) :
    off (tmul (cyc (cyc p)) (tmul (cyc p) p)) = ((p.re + p.i + p.j + p.k) ^ 2 - sq p) ^ 2 * off p := by
  simp only [off, tmul, cyc, sq]; ring

theorem sq_mul (p q : Turn) : sq (tmul p q) = sq p * sq q := by simp only [sq, tmul]; ring

theorem sq_read (σ θ : ℝ) (hσ : σ ^ 2 = 1) : sq (readTurn σ θ) = 1 := by
  have h3 : (√3 : ℝ) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h0 : (√3 : ℝ) ≠ 0 := by positivity
  simp only [sq, readTurn]
  field_simp
  rw [h3]
  linear_combination 3 * Real.sin θ ^ 2 * hσ + 3 * Real.sin_sq_add_cos_sq θ

theorem sq_rot : ∀ (a : Axis) (θ : ℝ), sq (rot a θ) = 1
  | ⟨0, _⟩, θ => by simp only [sq, rot]; linear_combination Real.sin_sq_add_cos_sq θ
  | ⟨1, _⟩, θ => by simp only [sq, rot]; linear_combination Real.sin_sq_add_cos_sq θ
  | ⟨2, _⟩, θ => by simp only [sq, rot]; linear_combination Real.sin_sq_add_cos_sq θ

theorem sq_kept (σ : ℝ) (hσ : σ ^ 2 = 1) (k : Axis → ℝ) : ∀ l : List (SubStep × ℝ), sq (kept σ k l) = 1
  | [] => by simp [kept, sq]
  | s :: l => by
    obtain ⟨⟨a, n⟩, θ⟩ := s
    rw [kept, sq_mul, sq_mul, sq_kept σ hσ k l, sq_read σ θ hσ, waveSub, sq_rot]; norm_num

/-- **The beat's leak on the diagonal**: the frame's own, times the square of its turned trace's square less one. -/
theorem diagonal (w : Fin 5 → ℝ) (t : ℝ) :
    leak w (fun _ => t) = (∑ σ ∈ ({1, -1} : Finset ℝ),
      (((one σ w t).re + (one σ w t).i + (one σ w t).j + (one σ w t).k) ^ 2 - 1) ^ 2 * off (one σ w t)) / 2 := by
  have h : ∀ σ : ℝ, σ ^ 2 = 1 → off (keptBeat σ w (fun _ => t))
      = (((one σ w t).re + (one σ w t).i + (one σ w t).j + (one σ w t).k) ^ 2 - 1) ^ 2 * off (one σ w t) := by
    intro σ hσ
    have hs : sq (one σ w t) = 1 := sq_kept σ hσ _ _
    rw [three_copies, cube_off, hs]
  rw [Finset.sum_pair (by norm_num), leak, h 1 (by norm_num), h (-1) (by norm_num)]

/-- On the diagonal the beat leaks nothing exactly where each mark's frame leaks nothing or has turned trace one or
minus one. -/
theorem diagonal_zero (w : Fin 5 → ℝ) (t : ℝ) : leak w (fun _ => t) = 0 ↔ ∀ σ ∈ ({1, -1} : Finset ℝ),
    off (one σ w t) = 0 ∨ ((one σ w t).re + (one σ w t).i + (one σ w t).j + (one σ w t).k) ^ 2 = 1 := by
  have hp : ∀ p : Turn, 0 ≤ off p := fun p => by
    simp only [off]; nlinarith [sq_nonneg (p.i - p.j), sq_nonneg (p.j - p.k), sq_nonneg (p.k - p.i)]
  rw [diagonal, div_eq_zero_iff, or_iff_left (by norm_num),
    Finset.sum_eq_zero_iff_of_nonneg fun σ _ => mul_nonneg (sq_nonneg _) (hp _)]
  refine forall₂_congr fun σ _ => ?_
  rw [mul_eq_zero, pow_eq_zero_iff two_ne_zero, sub_eq_zero, or_comm]

/-! ## 3. The far corner -/

/-- The reader's vector component at angle `θ`. -/
def qOf (σ θ : ℝ) : ℝ := σ * Real.sin θ / √3

theorem qOf_sq (σ θ : ℝ) (hσ : σ ^ 2 = 1) : qOf σ θ ^ 2 = Real.sin θ ^ 2 / 3 := by
  rw [qOf, div_pow, mul_pow, hσ, Real.sq_sqrt (by norm_num)]; ring

theorem read_eq (σ θ : ℝ) : readTurn σ θ = ⟨Real.cos θ, -qOf σ θ, -qOf σ θ, -qOf σ θ⟩ := rfl

/-- At the far corner a hop of one half-cell is a quarter turn about its axis and a hop of two turns the sign. -/
theorem corner_hop : waveSub (fun _ => Real.pi / 2) ⟨0, 1⟩ = ⟨0, 1, 0, 0⟩ ∧
    waveSub (fun _ => Real.pi / 2) ⟨1, 1⟩ = ⟨0, 0, 1, 0⟩ ∧ waveSub (fun _ => Real.pi / 2) ⟨2, 2⟩ = ⟨-1, 0, 0, 0⟩ := by
  refine ⟨?_, ?_, ?_⟩
  · rw [waveSub, rot_zero]; simp
  · rw [waveSub, rot_one]; simp
  · rw [waveSub, rot_two]
    have h : ((2 : ℕ) : ℝ) * (Real.pi / 2) = Real.pi := by push_cast; ring
    rw [h]; simp

/-- One frame at the far corner, hop by hop. -/
theorem corner_one (σ : ℝ) (w : Fin 5 → ℝ) : one σ w Real.pi =
    tmul (readTurn σ (w 4)) (tmul ⟨0, 1, 0, 0⟩ (tmul (readTurn σ (w 3)) (tmul ⟨0, 0, 1, 0⟩ (tmul (readTurn σ (w 2))
      (tmul ⟨-1, 0, 0, 0⟩ (tmul (readTurn σ (w 1)) (tmul ⟨0, 0, 1, 0⟩
        (tmul (readTurn σ (w 0)) ⟨0, 1, 0, 0⟩)))))))) := by
  have hone : ∀ x : Turn, tmul ⟨1, 0, 0, 0⟩ x = x := by intro x; ext <;> simp [tmul]
  simp only [one, told, frame_zero, List.ofFn_succ, List.ofFn_zero, List.zip_cons_cons, List.zip_nil_right, kept,
    corner_hop.1, corner_hop.2.1, corner_hop.2.2, hone, tmul_assoc]
  rfl

/-- The reader turned `θ` after every hop: one frame at the far corner. -/
theorem corner_equal (σ θ : ℝ) : one σ (fun _ => θ) Real.pi =
    ⟨-(Real.cos θ ^ 5 + 2 * qOf σ θ ^ 2 * Real.cos θ ^ 3 + 13 * qOf σ θ ^ 4 * Real.cos θ),
      qOf σ θ * Real.cos θ ^ 4 - 4 * qOf σ θ ^ 2 * Real.cos θ ^ 3 - 10 * qOf σ θ ^ 3 * Real.cos θ ^ 2
        - 12 * qOf σ θ ^ 4 * Real.cos θ + 9 * qOf σ θ ^ 5,
      -3 * qOf σ θ * Real.cos θ ^ 4 - 6 * qOf σ θ ^ 3 * Real.cos θ ^ 2 + 16 * qOf σ θ ^ 4 * Real.cos θ
        + 9 * qOf σ θ ^ 5,
      qOf σ θ * Real.cos θ ^ 4 + 4 * qOf σ θ ^ 2 * Real.cos θ ^ 3 + 6 * qOf σ θ ^ 3 * Real.cos θ ^ 2
        - 4 * qOf σ θ ^ 4 * Real.cos θ + 9 * qOf σ θ ^ 5⟩ := by
  rw [corner_one, read_eq]
  generalize qOf σ θ = q
  generalize Real.cos θ = c
  rw [show tmul ⟨c, -q, -q, -q⟩ ⟨0, 1, 0, 0⟩ = ⟨q, c, -q, q⟩ from by ext <;> simp only [tmul] <;> ring,
    show tmul ⟨0, 0, 1, 0⟩ ⟨q, c, -q, q⟩ = ⟨q, q, q, -c⟩ from by ext <;> simp only [tmul] <;> ring,
    show tmul ⟨c, -q, -q, -q⟩ ⟨q, q, q, -c⟩ = ⟨2 * q ^ 2, 2 * q * c, -2 * q ^ 2, -c ^ 2 - q ^ 2⟩ from by
      ext <;> simp only [tmul] <;> ring,
    show tmul ⟨-1, 0, 0, 0⟩ ⟨2 * q ^ 2, 2 * q * c, -2 * q ^ 2, -c ^ 2 - q ^ 2⟩
      = ⟨-2 * q ^ 2, -2 * q * c, 2 * q ^ 2, c ^ 2 + q ^ 2⟩ from by ext <;> simp only [tmul] <;> ring,
    show tmul ⟨c, -q, -q, -q⟩ ⟨-2 * q ^ 2, -2 * q * c, 2 * q ^ 2, c ^ 2 + q ^ 2⟩
      = ⟨q * c ^ 2 - 4 * q ^ 2 * c + 3 * q ^ 3, -3 * q * c ^ 2 + 3 * q ^ 3, q * c ^ 2 + 4 * q ^ 2 * c + 3 * q ^ 3,
          c ^ 3 - q ^ 2 * c⟩ from by ext <;> simp only [tmul] <;> ring,
    show tmul ⟨0, 0, 1, 0⟩ ⟨q * c ^ 2 - 4 * q ^ 2 * c + 3 * q ^ 3, -3 * q * c ^ 2 + 3 * q ^ 3,
          q * c ^ 2 + 4 * q ^ 2 * c + 3 * q ^ 3, c ^ 3 - q ^ 2 * c⟩
      = ⟨-q * c ^ 2 - 4 * q ^ 2 * c - 3 * q ^ 3, c ^ 3 - q ^ 2 * c, q * c ^ 2 - 4 * q ^ 2 * c + 3 * q ^ 3,
          3 * q * c ^ 2 - 3 * q ^ 3⟩ from by ext <;> simp only [tmul] <;> ring,
    show tmul ⟨c, -q, -q, -q⟩ ⟨-q * c ^ 2 - 4 * q ^ 2 * c - 3 * q ^ 3, c ^ 3 - q ^ 2 * c,
          q * c ^ 2 - 4 * q ^ 2 * c + 3 * q ^ 3, 3 * q * c ^ 2 - 3 * q ^ 3⟩
      = ⟨-8 * q ^ 3 * c, c ^ 4 - 2 * q ^ 2 * c ^ 2 + 9 * q ^ 4, 8 * q ^ 3 * c, 4 * q * c ^ 3 + 4 * q ^ 3 * c⟩ from by
        ext <;> simp only [tmul] <;> ring,
    show tmul ⟨0, 1, 0, 0⟩ ⟨-8 * q ^ 3 * c, c ^ 4 - 2 * q ^ 2 * c ^ 2 + 9 * q ^ 4, 8 * q ^ 3 * c,
          4 * q * c ^ 3 + 4 * q ^ 3 * c⟩
      = ⟨-c ^ 4 + 2 * q ^ 2 * c ^ 2 - 9 * q ^ 4, -8 * q ^ 3 * c, -4 * q * c ^ 3 - 4 * q ^ 3 * c, 8 * q ^ 3 * c⟩ from by
        ext <;> simp only [tmul] <;> ring]
  ext <;> simp only [tmul] <;> ring

/-- What one frame at the far corner takes off colour's axis, alike for the two marks. -/
theorem corner_off (σ θ : ℝ) (hσ : σ ^ 2 = 1) : off (one σ (fun _ => θ) Real.pi) =
    32 / 81 * Real.sin θ ^ 2 * Real.cos θ ^ 2 * (9 - 12 * Real.sin θ ^ 2 + 16 * Real.sin θ ^ 4) := by
  have hq := qOf_sq σ θ hσ
  have hc : Real.cos θ ^ 2 = 1 - Real.sin θ ^ 2 := by linear_combination Real.sin_sq_add_cos_sq θ
  rw [corner_equal]
  generalize qOf σ θ = r at hq ⊢
  generalize Real.cos θ = c at hc ⊢
  have h1 : off ⟨-(c ^ 5 + 2 * r ^ 2 * c ^ 3 + 13 * r ^ 4 * c),
      r * c ^ 4 - 4 * r ^ 2 * c ^ 3 - 10 * r ^ 3 * c ^ 2 - 12 * r ^ 4 * c + 9 * r ^ 5,
      -3 * r * c ^ 4 - 6 * r ^ 3 * c ^ 2 + 16 * r ^ 4 * c + 9 * r ^ 5,
      r * c ^ 4 + 4 * r ^ 2 * c ^ 3 + 6 * r ^ 3 * c ^ 2 - 4 * r ^ 4 * c + 9 * r ^ 5⟩
      = 32 / 3 * (c ^ 2) * (r ^ 2) * ((c ^ 2) ^ 2 + 2 * (c ^ 2) * (r ^ 2) + 13 * (r ^ 2) ^ 2)
        * (c ^ 2 + 3 * r ^ 2) := by
    simp only [off]; ring
  rw [h1, hq, hc]; ring

/-- The turned trace of one frame at the far corner: a part alike for the two marks and a part that changes sign. -/
theorem corner_trace (σ θ : ℝ) : (one σ (fun _ => θ) Real.pi).re + (one σ (fun _ => θ) Real.pi).i
      + (one σ (fun _ => θ) Real.pi).j + (one σ (fun _ => θ) Real.pi).k
    = -(Real.cos θ * (Real.cos θ ^ 4 + 2 * Real.cos θ ^ 2 * qOf σ θ ^ 2 + 13 * qOf σ θ ^ 4)
      + qOf σ θ * (Real.cos θ ^ 4 + 10 * Real.cos θ ^ 2 * qOf σ θ ^ 2 - 27 * qOf σ θ ^ 4)) := by
  rw [corner_equal]; ring

/-- Two marks of one size: a trace `-(a + b)` on one and `-(a - b)` on the other. -/
theorem two_marks (a b o : ℝ) : (((-(a + b)) ^ 2 - 1) ^ 2 * o + ((-(a + -b)) ^ 2 - 1) ^ 2 * o) / 2
    = ((a ^ 2 + b ^ 2 - 1) ^ 2 + 4 * a ^ 2 * b ^ 2) * o := by ring

/-- **The far corner's leak on the ruled reader, exactly**, in `x = sin² θ` for a reader turned `θ` after every hop. -/
theorem far_corner (θ x : ℝ) (hx : x = Real.sin θ ^ 2) : leak (fun _ => θ) (fun _ => Real.pi) =
    128 / 531441 * x ^ 2 * (1 - x) * (9 - 12 * x + 16 * x ^ 2) *
      (x * (135 - 360 * x + 528 * x ^ 2 - 128 * x ^ 3 - 256 * x ^ 4) ^ 2
        + 3 * (1 - x) * (9 - 12 * x + 16 * x ^ 2) ^ 2 * (3 + 4 * x - 16 * x ^ 2) ^ 2) := by
  have hc : Real.cos θ ^ 2 = 1 - x := by rw [hx]; linear_combination Real.sin_sq_add_cos_sq θ
  have hq : qOf 1 θ ^ 2 = x / 3 := by rw [qOf_sq 1 θ (by norm_num), hx]
  have hm : qOf (-1) θ = -qOf 1 θ := by simp only [qOf]; ring
  have h4 : Real.sin θ ^ 4 = x ^ 2 := by rw [hx]; ring
  rw [diagonal, Finset.sum_pair (by norm_num), corner_off 1 θ (by norm_num), corner_off (-1) θ (by norm_num),
    corner_trace, corner_trace, hm, ← hx, h4, hc]
  generalize qOf 1 θ = q at hq ⊢
  generalize Real.cos θ = c at hc ⊢
  have e2 : -q * (c ^ 4 + 10 * (1 - x) * (-q) ^ 2 - 27 * (-q) ^ 4)
      = -(q * (c ^ 4 + 10 * (1 - x) * q ^ 2 - 27 * q ^ 4)) := by ring
  have e3 : c * (c ^ 4 + 2 * (1 - x) * (-q) ^ 2 + 13 * (-q) ^ 4) = c * (c ^ 4 + 2 * (1 - x) * q ^ 2 + 13 * q ^ 4) := by
    ring
  rw [e2, e3, two_marks]
  have ha : (c * (c ^ 4 + 2 * (1 - x) * q ^ 2 + 13 * q ^ 4)) ^ 2 = (1 - x) * (9 - 12 * x + 16 * x ^ 2) ^ 2 / 81 := by
    have : (c * (c ^ 4 + 2 * (1 - x) * q ^ 2 + 13 * q ^ 4)) ^ 2
        = (c ^ 2) * ((c ^ 2) ^ 2 + 2 * (1 - x) * (q ^ 2) + 13 * (q ^ 2) ^ 2) ^ 2 := by ring
    rw [this, hc, hq]; ring
  have hb : (q * (c ^ 4 + 10 * (1 - x) * q ^ 2 - 27 * q ^ 4)) ^ 2 = x * (3 + 4 * x - 16 * x ^ 2) ^ 2 / 27 := by
    have : (q * (c ^ 4 + 10 * (1 - x) * q ^ 2 - 27 * q ^ 4)) ^ 2
        = (q ^ 2) * ((c ^ 2) ^ 2 + 10 * (1 - x) * (q ^ 2) - 27 * (q ^ 2) ^ 2) ^ 2 := by ring
    rw [this, hc, hq]; ring
  rw [ha, mul_assoc 4, hb]; ring

/-- **Under a hundredth of the meeting scale at every strength.** The ruled reader, turned `π / 60` a hop times a
strength from zero to one, leaves the far corner's leak a frame under a hundredth of the meeting scale over the
cell's. -/
theorem far_corner_under (lam : ℝ) (h0 : 0 ≤ lam) (h1 : lam ≤ 1) :
    leak (fun _ => lam * (Real.pi / 60)) (fun _ => Real.pi) / 3 < 1.3528e16 / 1.0999e19 / 100 := by
  have hp := Real.pi_lt_d4
  have hp0 := Real.pi_pos
  have ht0 : 0 ≤ lam * (Real.pi / 60) := by positivity
  have ht : lam * (Real.pi / 60) ≤ 0.05236 := by nlinarith
  have hs := Real.sin_le ht0
  have hs0 : 0 ≤ Real.sin (lam * (Real.pi / 60)) := 
    Real.sin_nonneg_of_nonneg_of_le_pi ht0 (by linarith [Real.pi_gt_three])
  have hs1 : Real.sin (lam * (Real.pi / 60)) ^ 2 ≤ 0.002742 := by nlinarith
  rw [far_corner _ _ rfl]
  have hx0 : 0 ≤ Real.sin (lam * (Real.pi / 60)) ^ 2 := sq_nonneg _
  generalize Real.sin (lam * (Real.pi / 60)) ^ 2 = x at hs1 hx0 ⊢
  have hx1 : x ≤ 0.002742 := hs1
  have hx2 : x ^ 2 ≤ 0.00000752 := by nlinarith
  have hx2' : x ^ 2 ≤ 0.01 * x := by nlinarith
  have hx20 : 0 ≤ x ^ 2 := by positivity
  have hQ0 : 0 ≤ 9 - 12 * x + 16 * x ^ 2 := by linarith
  have hQ : 9 - 12 * x + 16 * x ^ 2 ≤ 9 := by linarith
  have hx3 : x ^ 3 ≤ 1 := pow_le_one₀ hx0 (by linarith)
  have hx30 : 0 ≤ x ^ 3 := by positivity
  have hx4 : x ^ 4 ≤ 1 := pow_le_one₀ hx0 (by linarith)
  have hx40 : 0 ≤ x ^ 4 := by positivity
  have hx3' : x ^ 3 ≤ x := by nlinarith
  have hx4' : x ^ 4 ≤ x := by nlinarith
  have hK0 : 0 ≤ 135 - 360 * x + 528 * x ^ 2 - 128 * x ^ 3 - 256 * x ^ 4 := by linarith
  have hK : 135 - 360 * x + 528 * x ^ 2 - 128 * x ^ 3 - 256 * x ^ 4 ≤ 135 := by linarith
  have hR0 : 0 ≤ 3 + 4 * x - 16 * x ^ 2 := by linarith
  have hR : 3 + 4 * x - 16 * x ^ 2 ≤ 3.011 := by linarith
  have h3 : 1 - x ≤ 1 := by linarith
  have h4 : 0 ≤ 1 - x := by linarith
  generalize 9 - 12 * x + 16 * x ^ 2 = Q at hQ0 hQ ⊢
  generalize 135 - 360 * x + 528 * x ^ 2 - 128 * x ^ 3 - 256 * x ^ 4 = K at hK0 hK ⊢
  generalize 3 + 4 * x - 16 * x ^ 2 = R at hR0 hR ⊢
  generalize 1 - x = y at h3 h4 ⊢
  have hK2 : K ^ 2 ≤ 18225 := by nlinarith
  have hQ2 : Q ^ 2 ≤ 81 := by nlinarith
  have hR2 : R ^ 2 ≤ 9.0662 := by nlinarith
  have a1 : x * K ^ 2 ≤ 0.002742 * 18225 := mul_le_mul hx1 hK2 (sq_nonneg _) (by norm_num)
  have a2 : Q ^ 2 * R ^ 2 ≤ 81 * 9.0662 := mul_le_mul hQ2 hR2 (sq_nonneg _) (by norm_num)
  have a3 : 3 * y * Q ^ 2 * R ^ 2 ≤ 3 * (81 * 9.0662) := by
    have : 0 ≤ Q ^ 2 * R ^ 2 := by positivity
    nlinarith
  have a4 : x * K ^ 2 + 3 * y * Q ^ 2 * R ^ 2 ≤ 2254 := by linarith
  have a5 : 0 ≤ x * K ^ 2 + 3 * y * Q ^ 2 * R ^ 2 := by positivity
  have a6 : y * Q ≤ 9 := by nlinarith
  have a7 : 0 ≤ y * Q := by positivity
  have a8 : x ^ 2 * (y * Q) ≤ 0.00000752 * 9 := mul_le_mul hx2 a6 a7 (by norm_num)
  have a9 : x ^ 2 * (y * Q) * (x * K ^ 2 + 3 * y * Q ^ 2 * R ^ 2) ≤ 0.00000752 * 9 * 2254 :=
    mul_le_mul a8 a4 a5 (by norm_num)
  have e : 128 / 531441 * x ^ 2 * y * Q * (x * K ^ 2 + 3 * y * Q ^ 2 * R ^ 2)
      = 128 / 531441 * (x ^ 2 * (y * Q) * (x * K ^ 2 + 3 * y * Q ^ 2 * R ^ 2)) := by ring
  rw [e]
  have b : (128 / 531441 * (0.00000752 * 9 * 2254) / 3 : ℝ) < 1.3528e16 / 1.0999e19 / 100 := by norm_num
  linarith

/-! ## 4. The read at other places in the frame -/

theorem read_zero (σ : ℝ) : readTurn σ 0 = ⟨1, 0, 0, 0⟩ := by simp [readTurn]

/-- Two turns of one reader are one turn of the sum. -/
theorem read_add (σ a b : ℝ) (hσ : σ ^ 2 = 1) : tmul (readTurn σ a) (readTurn σ b) = readTurn σ (a + b) := by
  have h3 : (√3 : ℝ) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have h0 : (√3 : ℝ) ≠ 0 := by positivity
  ext <;> simp only [readTurn, tmul, Real.cos_add, Real.sin_add]
  · field_simp
    rw [h3]
    linear_combination (-3 * Real.sin a * Real.sin b) * hσ
  all_goals ring

/-- One frame at the far corner whose turned trace is `-(c + q)` and whose part off the axis is `8 q² / 3`. -/
theorem leak_of_pair (w : Fin 5 → ℝ) (α : ℝ)
    (h : ∀ σ : ℝ, σ ^ 2 = 1 → off (one σ w Real.pi) = 8 / 3 * qOf σ α ^ 2 ∧ (one σ w Real.pi).re
      + (one σ w Real.pi).i + (one σ w Real.pi).j + (one σ w Real.pi).k = -(Real.cos α + qOf σ α)) :
    leak w (fun _ => Real.pi) = 32 / 81 * Real.sin α ^ 4 * (3 - 2 * Real.sin α ^ 2) := by
  have hm : qOf (-1) α = -qOf 1 α := by simp only [qOf]; ring
  have hq : qOf 1 α ^ 2 = Real.sin α ^ 2 / 3 := qOf_sq 1 α (by norm_num)
  have hc : Real.cos α ^ 2 = 1 - Real.sin α ^ 2 := by linear_combination Real.sin_sq_add_cos_sq α
  rw [diagonal, Finset.sum_pair (by norm_num), (h 1 (by norm_num)).1, (h 1 (by norm_num)).2,
    (h (-1) (by norm_num)).1, (h (-1) (by norm_num)).2, hm, neg_sq (qOf 1 α), two_marks, hq, hc]
  ring

/-- **The read at the first pair**, hops one and four, shared in any way: the far corner's leak. -/
theorem corner_first_pair (a b : ℝ) : leak ![a, 0, 0, b, 0] (fun _ => Real.pi) =
    32 / 81 * Real.sin (a + b) ^ 4 * (3 - 2 * Real.sin (a + b) ^ 2) := by
  refine leak_of_pair _ _ fun σ hσ => ?_
  have h : one σ ![a, 0, 0, b, 0] Real.pi = ⟨-Real.cos (b + a), qOf σ (b + a), -qOf σ (b + a), -qOf σ (b + a)⟩ := by
    rw [corner_one]
    have h1 : ∀ x : Turn, tmul ⟨1, 0, 0, 0⟩ x = x := by intro x; ext <;> simp [tmul]
    have h2 : ∀ x : Turn, tmul ⟨0, 0, 1, 0⟩ (tmul ⟨-1, 0, 0, 0⟩ (tmul ⟨0, 0, 1, 0⟩ x)) = x := by
      intro x; ext <;> simp [tmul]
    have h3 : ∀ x : Turn, tmul (readTurn σ b) (tmul (readTurn σ a) x) = tmul (readTurn σ (b + a)) x := by
      intro x; rw [← tmul_assoc, read_add σ b a hσ]
    show tmul (readTurn σ 0) (tmul ⟨0, 1, 0, 0⟩ (tmul (readTurn σ b) (tmul ⟨0, 0, 1, 0⟩ (tmul (readTurn σ 0)
      (tmul ⟨-1, 0, 0, 0⟩ (tmul (readTurn σ 0) (tmul ⟨0, 0, 1, 0⟩ (tmul (readTurn σ a) ⟨0, 1, 0, 0⟩)))))))) = _
    rw [read_zero, h1, h1, h1, h2, h3, read_eq]
    ext <;> simp only [tmul] <;> ring
  rw [h, add_comm a b]
  constructor
  · simp only [off]; ring
  · ring

/-- **The read at the second pair**, hops two and three, shared in any way: the same leak. -/
theorem corner_second_pair (a b : ℝ) : leak ![0, a, b, 0, 0] (fun _ => Real.pi) =
    32 / 81 * Real.sin (a + b) ^ 4 * (3 - 2 * Real.sin (a + b) ^ 2) := by
  refine leak_of_pair _ _ fun σ hσ => ?_
  have h : one σ ![0, a, b, 0, 0] Real.pi = ⟨-Real.cos (b + a), -qOf σ (b + a), -qOf σ (b + a), qOf σ (b + a)⟩ := by
    rw [corner_one]
    have h1 : ∀ x : Turn, tmul ⟨1, 0, 0, 0⟩ x = x := by intro x; ext <;> simp [tmul]
    have h3 : ∀ x : Turn, tmul (readTurn σ b) (tmul ⟨-1, 0, 0, 0⟩ (tmul (readTurn σ a) x))
        = tmul (readTurn σ (b + a)) (tmul ⟨-1, 0, 0, 0⟩ x) := by
      intro x
      have hc : ∀ y : Turn, tmul ⟨-1, 0, 0, 0⟩ y = tmul y ⟨-1, 0, 0, 0⟩ := by intro y; ext <;> simp [tmul]
      rw [← tmul_assoc ⟨-1, 0, 0, 0⟩, hc (readTurn σ a), tmul_assoc, ← tmul_assoc (readTurn σ b), read_add σ b a hσ]
    show tmul (readTurn σ 0) (tmul ⟨0, 1, 0, 0⟩ (tmul (readTurn σ 0) (tmul ⟨0, 0, 1, 0⟩ (tmul (readTurn σ b)
      (tmul ⟨-1, 0, 0, 0⟩ (tmul (readTurn σ a) (tmul ⟨0, 0, 1, 0⟩ (tmul (readTurn σ 0) ⟨0, 1, 0, 0⟩)))))))) = _
    rw [read_zero, h1, h1, h1, h3, read_eq]
    ext <;> simp only [tmul] <;> ring
  rw [h, add_comm a b]
  constructor
  · simp only [off]; ring
  · ring

/-- Once a frame, at the frame's end, the far corner leaks nothing at any turn (`KEPT_HAND_NOTE.md`, section 1). -/
theorem corner_once (a : ℝ) : leak ![0, 0, 0, 0, a] (fun _ => Real.pi) = 0 := by
  have h : ∀ σ : ℝ, one σ ![0, 0, 0, 0, a] Real.pi = ⟨-Real.cos a, qOf σ a, qOf σ a, qOf σ a⟩ := by
    intro σ
    rw [corner_one]
    have h1 : ∀ x : Turn, tmul ⟨1, 0, 0, 0⟩ x = x := by intro x; ext <;> simp [tmul]
    show tmul (readTurn σ a) (tmul ⟨0, 1, 0, 0⟩ (tmul (readTurn σ 0) (tmul ⟨0, 0, 1, 0⟩ (tmul (readTurn σ 0)
      (tmul ⟨-1, 0, 0, 0⟩ (tmul (readTurn σ 0) (tmul ⟨0, 0, 1, 0⟩ (tmul (readTurn σ 0) ⟨0, 1, 0, 0⟩)))))))) = _
    rw [read_zero, h1, h1, h1, h1, read_eq]
    ext <;> simp only [tmul] <;> ring
  rw [diagonal, Finset.sum_pair (by norm_num), h, h]
  simp only [off]; ring

theorem sin_twelfth : Real.sin (Real.pi / 12) ^ 2 = (2 - √3) / 4 := by
  have h := Real.sin_sq_eq_half_sub (Real.pi / 12)
  rw [h, show 2 * (Real.pi / 12) = Real.pi / 6 by ring, Real.cos_pi_div_six]; ring

/-- **At either pair the far corner's gap is exactly `(16 - 9 √3) / 81` a beat**, and stands above the meeting
scale. -/
theorem corner_pairs (a b : ℝ) (h : a + b = Real.pi / 12) :
    leak ![a, 0, 0, b, 0] (fun _ => Real.pi) = (16 - 9 * √3) / 81 ∧
    leak ![0, a, b, 0, 0] (fun _ => Real.pi) = (16 - 9 * √3) / 81 ∧
    (1.3530e16 : ℝ) / 1.0999e19 < (16 - 9 * √3) / 81 / 3 := by
  have h3 : (√3 : ℝ) ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have e : 32 / 81 * Real.sin (Real.pi / 12) ^ 4 * (3 - 2 * Real.sin (Real.pi / 12) ^ 2) = (16 - 9 * √3) / 81 := by
    have : Real.sin (Real.pi / 12) ^ 4 = (Real.sin (Real.pi / 12) ^ 2) ^ 2 := by ring
    rw [this, sin_twelfth]
    linear_combination (√3 / 81) * h3
  refine ⟨by rw [corner_first_pair, h, e], by rw [corner_second_pair, h, e], ?_⟩
  have h4 : √3 < 1.7321 := by
    rw [Real.sqrt_lt' (by norm_num)]; norm_num
  have h5 : (1.3530e16 : ℝ) / 1.0999e19 < (16 - 9 * 1.7321) / 81 / 3 := by norm_num
  linarith

/- PLANTED FALSE (must fail): the cube of a turned frame taken with length one, for a frame of any length.
theorem cube_off_planted (p : Turn) :
    off (tmul (cyc (cyc p)) (tmul (cyc p) p)) = ((p.re + p.i + p.j + p.k) ^ 2 - 1) ^ 2 * off p := by
  with_reducible exact cube_off p
-/

/- PLANTED FALSE (must fail): a beat that leaks nothing on the diagonal only where its frame leaks nothing.
theorem diagonal_zero_planted (w : Fin 5 → ℝ) (t : ℝ) : leak w (fun _ => t) = 0 ↔ ∀ σ ∈ ({1, -1} : Finset ℝ),
    off (one σ w t) = 0 := by
  with_reducible exact diagonal_zero w t
-/

/- PLANTED FALSE (must fail): the far corner with the second square counted once in place of three times.
theorem far_corner_planted (θ x : ℝ) (hx : x = Real.sin θ ^ 2) : leak (fun _ => θ) (fun _ => Real.pi) =
    128 / 531441 * x ^ 2 * (1 - x) * (9 - 12 * x + 16 * x ^ 2) *
      (x * (135 - 360 * x + 528 * x ^ 2 - 128 * x ^ 3 - 256 * x ^ 4) ^ 2
        + 1 * (1 - x) * (9 - 12 * x + 16 * x ^ 2) ^ 2 * (3 + 4 * x - 16 * x ^ 2) ^ 2) := by
  with_reducible exact far_corner θ x hx
-/

/- PLANTED FALSE (must fail): the far corner under a thousandth of the meeting scale.
theorem far_corner_under_planted (lam : ℝ) (h0 : 0 ≤ lam) (h1 : lam ≤ 1) :
    leak (fun _ => lam * (Real.pi / 60)) (fun _ => Real.pi) / 3 < 1.3528e16 / 1.0999e19 / 1000 := by
  with_reducible exact far_corner_under lam h0 h1
-/

/- PLANTED FALSE (must fail): the first pair's two turns taken against each other.
theorem corner_first_pair_planted (a b : ℝ) : leak ![a, 0, 0, b, 0] (fun _ => Real.pi) =
    32 / 81 * Real.sin (a - b) ^ 4 * (3 - 2 * Real.sin (a - b) ^ 2) := by
  with_reducible exact corner_first_pair a b
-/

/- PLANTED FALSE (must fail): a read after the first hop that leaves the far corner at zero.
theorem corner_once_planted (a : ℝ) : leak ![a, 0, 0, 0, 0] (fun _ => Real.pi) = 0 := by
  with_reducible exact corner_once a
-/

/- PLANTED FALSE (must fail): the pairs' gap of sixteen over eighty-one.
theorem corner_pairs_planted (a b : ℝ) (h : a + b = Real.pi / 12) :
    leak ![a, 0, 0, b, 0] (fun _ => Real.pi) = 16 / 81 := by
  with_reducible exact (corner_pairs a b h).1
-/

end

end CIRISHolon.SlowCones
