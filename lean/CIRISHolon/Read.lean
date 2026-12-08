/-
CIRISHolon.Read: the read, defined once.

A read is a meeting between a thing and the bath it sits in. On a thing's
flavour vector `v` it is a damping about an axis `n`:

    read n e v = e v + (1 - e) (n . v) n,     n . n = 1,   0 <= e <= 1.

It keeps the part of `v` along `n` and keeps the share `e` of what lies across.
Every floor of the tower uses a read of this form (`conformance/omega`,
ONE-READ-1). This file proves what holds for every member of the class, with no
choice of axis or strength.

PROVED, for every unit axis `n`:

  * `read_axis`          The read leaves its own axis alone.
  * `read_across`        Across the axis it multiplies by `e`.
  * `dot_read`           The part along the axis is kept exactly.
  * `read_fixes_iff`     For `e ≠ 1`, the vectors a read leaves alone are exactly
                         those along its axis: one direction, and no other.
  * `read_read`          Two reads about one axis are one read, the strengths
                         multiplied: reads compose, and never undo.
  * `read_one`           The read of strength `1` does nothing.
  * `read_symm`          A read is its own adjoint.
  * `read_order`         With any self-adjoint travel, the adjoint of
                         travel-then-read is read-then-travel WITH THE SAME READ.
                         This is the step order of antimatter, for the whole
                         class (`Locks.antiparticle_frame` is the group form).
  * `read_contracts`     A read never lengthens a vector.
  * `flip_flip`, `flip_norm`
                         The half-turn about the axis is its own inverse and
                         keeps every length: it is reversible.
  * `read_mixture`       The read of strength `cos 2θ` is the mixture, with
                         weights `cos² θ` and `sin² θ`, of doing nothing and the
                         half-turn about the axis. Underneath, a read is
                         reversible steps; the damping is what is left when the
                         bath is not kept
                         (`conformance/omega/ANTIPARTICLE_FRAME1_RUN.md`).
  * `read_moved`         Carried through a turn, a read about `n` is the read about
                         the turned axis: moving a read is turning its axis.
  * `count_kept`         A read does not change the count (the scalar part).

NOT IN THIS FILE. Which axis and strength the first frame gives, and the pump
that holds a state against the read: those set sizes, not what is forced.
-/
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Tactic

namespace CIRISHolon.Read

/-- A flavour vector. -/
abbrev Vec := Fin 3 → ℝ

/-- The inner product. -/
def dot (v w : Vec) : ℝ := v 0 * w 0 + v 1 * w 1 + v 2 * w 2

/-- **The read** about the axis `n`, keeping the share `e` of what lies across it. -/
def read (n : Vec) (e : ℝ) (v : Vec) : Vec := fun i => e * v i + (1 - e) * dot n v * n i

/-- The half-turn about the axis `n`. -/
def flip (n v : Vec) : Vec := fun i => 2 * dot n v * n i - v i

/-- **The read leaves its own axis alone.** -/
theorem read_axis (n : Vec) (hn : dot n n = 1) (e : ℝ) : read n e n = n := by
  funext i
  simp only [read, hn]
  ring

/-- **Across the axis the read multiplies by `e`.** -/
theorem read_across (n v : Vec) (e : ℝ) (h : dot n v = 0) : read n e v = fun i => e * v i := by
  funext i
  simp only [read, h]
  ring

/-- **The part along the axis is kept exactly.** -/
theorem dot_read (n : Vec) (hn : dot n n = 1) (e : ℝ) (v : Vec) :
    dot n (read n e v) = dot n v := by
  have h : dot n (read n e v) = e * dot n v + (1 - e) * dot n v * dot n n := by
    simp only [dot, read]
    ring
  rw [h, hn]
  ring

/-- **Reads compose.** Two reads about one axis are one read, the strengths multiplied. -/
theorem read_read (n : Vec) (hn : dot n n = 1) (e e' : ℝ) (v : Vec) :
    read n e (read n e' v) = read n (e * e') v := by
  funext i
  have h := dot_read n hn e' v
  show e * read n e' v i + (1 - e) * dot n (read n e' v) * n i = _
  rw [h]
  simp only [read]
  ring

/-- The read of strength `1` does nothing. -/
theorem read_one (n v : Vec) : read n 1 v = v := by
  funext i
  simp [read]

/-- **A read is its own adjoint.** -/
theorem read_symm (n : Vec) (e : ℝ) (v w : Vec) :
    dot (read n e v) w = dot v (read n e w) := by
  simp only [dot, read]
  ring

/-- **The step order of antimatter, for the whole class.** With any self-adjoint
    travel `T`, the adjoint of travel-then-read is read-then-travel, with the
    same read. -/
theorem read_order (n : Vec) (e : ℝ) (T : Vec → Vec)
    (hT : ∀ v w, dot (T v) w = dot v (T w)) (v w : Vec) :
    dot (read n e (T v)) w = dot v (T (read n e w)) := by
  rw [read_symm, hT]

/-- **What a read leaves alone.** For `e ≠ 1` the vectors a read fixes are
    exactly those along its axis. -/
theorem read_fixes_iff (n : Vec) (e : ℝ) (he : e ≠ 1) (v : Vec) :
    read n e v = v ↔ ∀ i, v i = dot n v * n i := by
  have h1 : (1 - e) ≠ 0 := sub_ne_zero.mpr (Ne.symm he)
  constructor
  · intro h i
    have hi := congrFun h i
    simp only [read] at hi
    have : (1 - e) * (dot n v * n i - v i) = 0 := by linarith
    have := (mul_eq_zero.mp this).resolve_left h1
    linarith
  · intro h
    funext i
    simp only [read]
    have hi := h i
    have : (1 - e) * (dot n v * n i - v i) = 0 := by rw [← hi]; ring
    linarith

/-- The squared length of what lies across the axis is never negative. -/
theorem across_nonneg (n v : Vec) : 0 ≤ dot n n * dot v v - dot n v ^ 2 := by
  have h : dot n n * dot v v - dot n v ^ 2
      = (n 0 * v 1 - n 1 * v 0) ^ 2 + (n 0 * v 2 - n 2 * v 0) ^ 2
        + (n 1 * v 2 - n 2 * v 1) ^ 2 := by
    simp only [dot]
    ring
  rw [h]
  positivity

/-- **A read never lengthens a vector.** -/
theorem read_contracts (n : Vec) (hn : dot n n = 1) (e : ℝ) (h0 : 0 ≤ e) (h1 : e ≤ 1)
    (v : Vec) : dot (read n e v) (read n e v) ≤ dot v v := by
  have h : dot (read n e v) (read n e v)
      = e ^ 2 * dot v v + (2 * e * (1 - e) + (1 - e) ^ 2 * dot n n) * dot n v ^ 2 := by
    simp only [dot, read]
    ring
  have hc := across_nonneg n v
  rw [hn] at hc
  rw [h, hn]
  have he2 : 0 ≤ 1 - e ^ 2 := by nlinarith
  nlinarith [mul_nonneg he2 hc]

/-- The half-turn is its own inverse. -/
theorem flip_flip (n : Vec) (hn : dot n n = 1) (v : Vec) : flip n (flip n v) = v := by
  have h : dot n (flip n v) = 2 * dot n v * dot n n - dot n v := by
    simp only [dot, flip]
    ring
  funext i
  show 2 * dot n (flip n v) * n i - flip n v i = v i
  rw [h, hn]
  simp only [flip]
  ring

/-- The half-turn keeps every length. -/
theorem flip_norm (n : Vec) (hn : dot n n = 1) (v : Vec) :
    dot (flip n v) (flip n v) = dot v v := by
  have h : dot (flip n v) (flip n v) = dot v v + 4 * dot n v ^ 2 * (dot n n - 1) := by
    simp only [dot, flip]
    ring
  rw [h, hn]
  ring

/-- **A read is a mixture of reversible steps.** The read of strength `cos 2θ`
    is doing nothing with weight `cos² θ` and the half-turn about the axis with
    weight `sin² θ`. -/
theorem read_mixture (n v : Vec) (θ : ℝ) :
    read n (Real.cos (2 * θ)) v
      = fun i => Real.cos θ ^ 2 * v i + Real.sin θ ^ 2 * flip n v i := by
  have hs : Real.sin θ ^ 2 = 1 - Real.cos θ ^ 2 := by
    have := Real.sin_sq_add_cos_sq θ
    linarith
  funext i
  simp only [read, flip]
  rw [Real.cos_two_mul, hs]
  ring

/-- **Moving a read is turning its axis.** Carried through any step `W` that is
    linear and keeps the inner product (a turn), a read about `n` is the read
    about `W n`. On a walk whose turns do not commute, where a read sits and
    which axis it reads are therefore one coordinate, and every placement is
    still a member of the class (`conformance/omega/KERNEL_READ1_RESULTS.md`,
    branch B3, is this on the bare walk). -/
theorem read_moved (W : Vec → Vec)
    (hlin : ∀ (a b : ℝ) (v w : Vec),
      W (fun i => a * v i + b * w i) = fun i => a * W v i + b * W w i)
    (hdot : ∀ v w, dot (W v) (W w) = dot v w) (n : Vec) (e : ℝ) (v : Vec) :
    W (read n e v) = read (W n) e (W v) := by
  have h : read n e v = fun i => e * v i + ((1 - e) * dot n v) * n i := rfl
  rw [h, hlin]
  funext i
  simp only [read, hdot]

/-- A thing's state: its count and its flavour vector. -/
abbrev State := ℝ × Vec

/-- The read on a state: it acts on the vector and leaves the count. -/
def readState (n : Vec) (e : ℝ) (s : State) : State := (s.1, read n e s.2)

/-- **A read does not change the count.** -/
theorem count_kept (n : Vec) (e : ℝ) (s : State) : (readState n e s).1 = s.1 := rfl

end CIRISHolon.Read
