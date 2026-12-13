/-
# The meeting: the reversible step under a read, written on what two things hold

`FRAME.md`, "What a read does": a read is a meeting; under every read is a step that could be run
backward, shared by the thing and whatever met it; the fading is what is left when the other
side's share is not kept. `Read.lean` proves the one-sided statement: a read keeps what lies along
its line and shrinks what lies across it. This file proves the two-sided one, for the step the
ladder's kernel tier runs (`engine/kernel/SPEC_LADDER.md`, section 4).

Two things, each with a vector `(x, y, z)`, the read's line along `z`, and the nine numbers the
two hold between them. The step turns four pairs of these fifteen numbers by one angle and
touches nothing else. It is the step `exp(-i chi z z)` on a pair of two-level things, written on
their expectation values, with `c = cos (2 chi)` and `s = sin (2 chi)`.

What is proved:

* `meet_along`: each side keeps what it holds along the line, exactly.
* `meet_whole`: the pair's whole, the sum of the fifteen squares, is kept. Nothing is lost
  from the pair.
* `meet_across_thing`, `meet_across_partner`: from two things that hold nothing between them
  yet, each side's part across the line shrinks by `c^2 + s^2 w^2`, where `w` is what the
  OTHER side holds along the line. Each loses by what the other brought.
* `meet_fades`: that factor is at most one. A read never lengthens what lies across.
* `meet_on_the_line`: a partner that lies wholly on the line takes nothing: the factor is one.
* `meet_back`: the same step with the other sign undoes it, exactly. The step runs backward.
* `let_go_loses`: when the partner's share is not kept, what the thing holds across the line is
  shorter by that factor and stays so: the fading is what the other side carried away.

Results of others this restates: the phase-damping channel (Kraus), its reversible step with a
partner (Stinespring), the axis chosen by how a thing meets its surroundings (Zurek), and a state
as a relation between two (Rovelli). The walk supplies the line.
-/
import Mathlib

namespace CIRISHolon.Meeting

/-- What two things hold: the thing's vector `t`, the partner's vector `p`, and the nine
numbers between them (`xy` is the thing's x with the partner's y). The read's line is z. -/
@[ext]
structure Pair where
  tx : ℝ
  ty : ℝ
  tz : ℝ
  px : ℝ
  py : ℝ
  pz : ℝ
  xx : ℝ
  xy : ℝ
  xz : ℝ
  yx : ℝ
  yy : ℝ
  yz : ℝ
  zx : ℝ
  zy : ℝ
  zz : ℝ

/-- Two things that hold nothing between them yet: every number between them is a product. -/
def product (tx ty tz px py pz : ℝ) : Pair :=
  { tx := tx, ty := ty, tz := tz, px := px, py := py, pz := pz,
    xx := tx * px, xy := tx * py, xz := tx * pz,
    yx := ty * px, yy := ty * py, yz := ty * pz,
    zx := tz * px, zy := tz * py, zz := tz * pz }

/-- The meeting's step, with `c = cos (2 chi)` and `s = sin (2 chi)`: four pairs turn by one
angle, and eleven numbers are left as they are (`SPEC_LADDER.md` section 4, step 3). -/
def meet (c s : ℝ) (q : Pair) : Pair :=
  { q with
    tx := c * q.tx - s * q.yz, yz := s * q.tx + c * q.yz,
    ty := c * q.ty + s * q.xz, xz := c * q.xz - s * q.ty,
    px := c * q.px - s * q.zy, zy := s * q.px + c * q.zy,
    py := c * q.py + s * q.zx, zx := c * q.zx - s * q.py }

/-- The pair's whole: the sum of the fifteen squares. -/
def whole (q : Pair) : ℝ :=
  q.tx ^ 2 + q.ty ^ 2 + q.tz ^ 2 + q.px ^ 2 + q.py ^ 2 + q.pz ^ 2
    + q.xx ^ 2 + q.xy ^ 2 + q.xz ^ 2 + q.yx ^ 2 + q.yy ^ 2 + q.yz ^ 2
    + q.zx ^ 2 + q.zy ^ 2 + q.zz ^ 2

/-- What the thing holds across the line, squared. -/
def acrossThing (q : Pair) : ℝ := q.tx ^ 2 + q.ty ^ 2

/-- What the partner holds across the line, squared. -/
def acrossPartner (q : Pair) : ℝ := q.px ^ 2 + q.py ^ 2

/-- Each side keeps what it holds along the line, exactly. -/
theorem meet_along (c s : ℝ) (q : Pair) :
    (meet c s q).tz = q.tz ∧ (meet c s q).pz = q.pz := ⟨rfl, rfl⟩

/-- The pair's whole is kept: nothing is lost from the pair. -/
theorem meet_whole (c s : ℝ) (h : c ^ 2 + s ^ 2 = 1) (q : Pair) :
    whole (meet c s q) = whole q := by
  simp only [whole, meet]
  linear_combination
    (q.tx ^ 2 + q.yz ^ 2 + q.ty ^ 2 + q.xz ^ 2 + q.px ^ 2 + q.zy ^ 2 + q.py ^ 2 + q.zx ^ 2) * h

/-- From two things that hold nothing between them yet, the thing's part across the line
shrinks by `c^2 + s^2 pz^2`: by what the partner holds along the line. -/
theorem meet_across_thing (c s tx ty tz px py pz : ℝ) :
    acrossThing (meet c s (product tx ty tz px py pz))
      = (tx ^ 2 + ty ^ 2) * (c ^ 2 + s ^ 2 * pz ^ 2) := by
  simp only [acrossThing, meet, product]
  ring

/-- And the partner's part across the line shrinks by `c^2 + s^2 tz^2`: by what the thing
holds along the line. Each loses by what the other brought. -/
theorem meet_across_partner (c s tx ty tz px py pz : ℝ) :
    acrossPartner (meet c s (product tx ty tz px py pz))
      = (px ^ 2 + py ^ 2) * (c ^ 2 + s ^ 2 * tz ^ 2) := by
  simp only [acrossPartner, meet, product]
  ring

/-- The factor is at most one when the other side's vector is no longer than one: a read
never lengthens what lies across its line. -/
theorem meet_fades (c s w : ℝ) (h : c ^ 2 + s ^ 2 = 1) (hw : w ^ 2 ≤ 1) :
    c ^ 2 + s ^ 2 * w ^ 2 ≤ 1 := by
  nlinarith [sq_nonneg s, mul_nonneg (sq_nonneg s) (sub_nonneg.mpr hw)]

/-- A partner that lies wholly on the line takes nothing: the factor is one. -/
theorem meet_on_the_line (c s w : ℝ) (h : c ^ 2 + s ^ 2 = 1) (hw : w ^ 2 = 1) :
    c ^ 2 + s ^ 2 * w ^ 2 = 1 := by
  rw [hw]; linarith

/-- The same step with the other sign undoes it, exactly: the step runs backward. -/
theorem meet_back (c s : ℝ) (h : c ^ 2 + s ^ 2 = 1) (q : Pair) :
    meet c (-s) (meet c s q) = q := by
  ext <;> simp only [meet]
  · linear_combination q.tx * h
  · linear_combination q.ty * h
  · linear_combination q.px * h
  · linear_combination q.py * h
  · linear_combination q.xz * h
  · linear_combination q.yz * h
  · linear_combination q.zx * h
  · linear_combination q.zy * h

/-- Letting the partner go: its share is not kept, and a fresh one that holds nothing with the
thing takes its place. The thing keeps its own vector. -/
def letGo (q : Pair) (px py pz : ℝ) : Pair := product q.tx q.ty q.tz px py pz

/-- When the partner's share is not kept, the thing holds across the line what the meeting left
it: its first length times the factor. The fading is what the other side carried away. -/
theorem let_go_loses (c s tx ty tz px py pz fx fy fz : ℝ) :
    acrossThing (letGo (meet c s (product tx ty tz px py pz)) fx fy fz)
      = (tx ^ 2 + ty ^ 2) * (c ^ 2 + s ^ 2 * pz ^ 2) := by
  simp only [acrossThing, letGo, meet, product]
  ring

end CIRISHolon.Meeting
