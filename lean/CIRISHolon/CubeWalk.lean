/-
CIRISHolon.CubeWalk: the fifteen steps on a cube, and the turns on an octahedron.

The walk of `StraightLine`: a frame is five sub-steps `a b c b a` of 1, 1, 2, 1, 1 half-cells, a beat is
three frames with the axes turned one place. Two objects carry it.

ON THE CUBE (where the thing goes). The piece that rides forward on every sub-step walks one cell's body
diagonal a frame:

  * `frame_in_cell`   In half-cells the forward piece of frame `r` goes corner, edge middle, face middle,
                      through the body centre, face middle, edge middle, opposite corner: the count of odd
                      coordinates is `0, 1, 2, [3], 2, 1, 0`. The second half is the first reflected through the
                      cell's centre. The frame ends one cell along `(1, 1, 1)`; three frames cross three cells
                      on the body diagonal (the count is `ForcedThree.frame_spans_three_cells`).
  * `hexagon_six`     Seen along `(1, 1, 1)` each frame's path is two triangles of equal and opposite signed
                      area, and the beat's six triangles are the six sectors of the hexagon that outlines the cell's
                      corner eighth (the half-cell cube at the frame's starting corner), each once, alternating in
                      sense. That hexagon is half as wide as the whole cell's outline (`hexV_corner_eighth`).

ON THE OCTAHEDRON (how the thing is turned). On a wave a sub-step is a turn about its axis
(`StraightLine.rot`, `StraightLine.wave`), and the turn splits in two ways, onto `+a` and `-a`:

  * `substep_two_ways`  `toMat (rot a θ) = e^{-iθ} P(+a) + e^{iθ} P(-a)`, `P(±a) = (1 ± σ_a)/2`, with
                        `θ = n k_a / 2` for a hop of `n` half-cells; `toMat` carries the spine's turns to
                        two-by-two matrices and products to products (`toMat_mul`, `toMat_wave`). A path is a
                        choice of sign at each sub-step: a walk on the six points `±x, ±y, ±z`.
  * `back_and_forth`  `P(a,s) P(b,t) P(a,s) = (1/2) P(a,s)` for `a ≠ b`.
  * `front_eighth`    The forward piece over a beat is `(1/64) P(+z) P(+y) P(+x)`, trace `(1 - i)/256`: one
                      eighth of a circle; the steps in reverse order give `(1 + i)/256`.
  * `odd_eighths`     For every one of the `2^15 = 32,768` sign paths, the trace `t` of the product closed over
                      the beat has `t^4 = -(1/2)^30`: size `2^-7.5` and an odd count of eighths of a circle.
                      Structural proof: the trace of a closed chain of projections is the product of the
                      overlaps of neighbours (`chain`, `trace_vmv`); each overlap of two different axes is
                      `1/sqrt 2` times a fourth root of unity, or an odd eighth when the two axes are `x` and
                      `y` (`ov_pow4_*`); the beat's closed axis cycle has five `x y` neighbours.
  * `frame_fourteen`  After frame 0, on a wave of momentum `k = 2h` a cell: `C_a C_b C_c - i [C_b C_c S_a σ_a
                      + C_c S_b σ_b + S_c σ_c]` (`conformance/unify/lorentz3c_runs/geometry/NODES.md`, finding
                      1), and each coefficient spreads over 8, 8, 4, 2 places at sizes `1/8, 1/8, 1/4, 1/2`
                      (`frame_spread`), so the 8 corners together hold `1/8` unturned and `1/8` about `a`, the
                       4 edge middles together `1/4` about `b`, the 2 face middles together `1/2` about `c` (`frame_shares`).

HOME CANCELS:

  * `home_cancels`    The beat's amplitude at zero displacement is zero. Each frame is fourteen places with
                      Gaussian-integer matrices over `8` (`kern`), tied to the closed forms with the axes turned
                      one place a frame (`frame_one_closed`, `frame_two_closed`, `kern_is_frame`,
                      `frames_are_kerns`); the beat is the sum over the `14^3 = 2744` triples
                      (`product_expand`); the triples whose places add to zero add to the zero matrix, by kernel
                      computation (`home_coeff_zero`, `decide`). The host `conformance/unify/cube_walk_host.mjs`
                      reads the same on the 32,768 half-cell paths.

No hypothesis of an earlier file is discharged here; the file reads `StraightLine`'s `frame`, `beat`, `rot`,
`tmul`, `wave` and `ForcedThree.frame_spans_three_cells` as they stand.
-/
import Mathlib.Tactic
import Mathlib.Data.Complex.Basic
import Mathlib.Data.Matrix.Mul
import Mathlib.LinearAlgebra.Matrix.Trace
import CIRISHolon.StraightLine
import CIRISHolon.ForcedThree

namespace CIRISHolon.CubeWalk

open CIRISHolon.StraightLine Matrix Complex

/-! ## 1. On the cube: the forward piece -/

/-- Where the forward piece is after the first `n` sub-steps of the beat, in half-cells. -/
def pos (n : ℕ) : Site := fun b =>
  (((beat.take n).filter (fun s => s.axis = b)).map (fun s => (s.size : ℤ))).sum

/-- How many coordinates are odd: `0` a corner of a cell, `1` an edge middle, `2` a face middle,
    `3` the body centre. -/
def oddCount (x : Site) : ℕ := (Finset.univ.filter fun b : Axis => x b % 2 ≠ 0).card

/-- The middle of frame `r`'s long sub-step. -/
def mid (r : Fin 3) : Site := move ((frame r).getD 2 ⟨0, 0⟩).axis 1 (pos (5 * r.val + 2))

set_option maxRecDepth 100000 in
/-- **The frame in its cell.** Corner, edge middle, face middle, through the body centre, face middle, edge
    middle, opposite corner; the second half is the first reflected through the cell's centre; the frame
    ends one cell further along `(1, 1, 1)`. -/
theorem frame_in_cell : ∀ r : Fin 3,
    (List.range 6).map (fun i => oddCount (pos (5 * r.val + i))) = [0, 1, 2, 2, 1, 0] ∧
      oddCount (mid r) = 3 ∧
      (∀ i : Fin 6, pos (5 * r.val + i.val) + pos (5 * r.val + (5 - i.val))
        = pos (5 * r.val) + pos (5 * r.val + 5)) ∧
      pos (5 * r.val + 5) = pos (5 * r.val) + fun _ => 2 := by
  decide

set_option maxRecDepth 100000 in
/-- **Three cells on the body diagonal.** The beat ends three cells along `(1, 1, 1)`, and each frame's six
    half-cells are `ForcedThree.frame_spans_three_cells`'s count. -/
theorem beat_three_cells :
    pos 15 = (fun _ => 2 * 3) ∧
      ∀ r : Fin 3, (∑ b : Axis, (pos (5 * r.val + 5) - pos (5 * r.val)) b)
        = (((frame r).map SubStep.size).sum : ℤ) ∧
        (((frame r).map SubStep.size).sum : ℤ) = 2 * 3 := by
  refine ⟨by decide, fun r => ⟨?_, by exact_mod_cast ForcedThree.frame_spans_three_cells r⟩⟩
  revert r; decide

/-! ## 2. Seen along the body diagonal: the hexagon -/

/-- Plane coordinates across `(1, 1, 1)`: a linear map that kills `(1, 1, 1)`, one lattice cell of the plane
    to one unit square. -/
def proj (x : Site) : ℤ × ℤ := (x 0 - x 2, x 1 - x 2)

/-- Twice the signed area of a triangle. -/
def tri (p q r : ℤ × ℤ) : ℤ := (q.1 - p.1) * (r.2 - p.2) - (q.2 - p.2) * (r.1 - p.1)

/-- The hexagon the cell's corner eighth (the cube one half-cell wide at the frame's starting corner) shows along
    its diagonal, counterclockwise: `x`, `x + y`, `y`, `y + z`, `z`, `z + x`, each one half-cell. -/
def hexV : Fin 6 → ℤ × ℤ := ![(1, 0), (1, 1), (0, 1), (-1, 0), (-1, -1), (0, -1)]

/-- The corners of the corner eighth that make its outline, one half-cell along each axis. -/
def eighthCorner : Fin 6 → Site :=
  ![![1, 0, 0], ![1, 1, 0], ![0, 1, 0], ![0, 1, 1], ![0, 0, 1], ![1, 0, 1]]

/-- **The corner eighth's outline.** `hexV` is the projection of the corner eighth's outline corners; the whole
    cell (two half-cells wide) has its outline at twice those, so the six triangles fill a hexagon half as wide
    as the cell's. -/
theorem hexV_corner_eighth : ∀ j : Fin 6,
    hexV j = proj (eighthCorner j) ∧ proj (2 • eighthCorner j) = (2 * (hexV j).1, 2 * (hexV j).2) := by
  decide

/-- Frame `r`'s two triangles: the first three points of the forward piece, and the last three. -/
def triOf (r : Fin 3) (second : Bool) : (ℤ × ℤ) × (ℤ × ℤ) × (ℤ × ℤ) :=
  let o := if second then 3 else 0
  (proj (pos (5 * r.val + o)), proj (pos (5 * r.val + o + 1)), proj (pos (5 * r.val + o + 2)))

/-- Twice a triangle's signed area. -/
def triArea (r : Fin 3) (second : Bool) : ℤ :=
  let t := triOf r second; tri t.1 t.2.1 t.2.2

/-- The triangle covers the hexagon's sector `j`: its two corners away from the centre are the sector's two
    corners, and its third corner is the centre. -/
def covers (r : Fin 3) (second : Bool) (j : Fin 6) : Bool :=
  let t := triOf r second
  let c : ℤ × ℤ := (0, 0)
  let s : Finset (ℤ × ℤ) := {hexV j, hexV (j + 1)}
  decide (({t.1, t.2.1, t.2.2} : Finset (ℤ × ℤ)) = insert c s)

set_option maxRecDepth 100000 in
/-- **Six sectors, alternating.** Each frame's two triangles have equal and opposite signed area; each
    sector of the hexagon is covered by exactly one of the beat's six triangles, whose sense is `(-1)^j`. -/
theorem hexagon_six :
    (∀ r : Fin 3, triArea r false + triArea r true = 0 ∧ triArea r false = 1) ∧
      ∀ j : Fin 6,
        (Finset.univ.filter fun rs : Fin 3 × Bool => covers rs.1 rs.2 j = true).card = 1 ∧
        (Finset.univ.filter fun rs : Fin 3 × Bool => covers rs.1 rs.2 j = true ∧
        triArea rs.1 rs.2 = (if j.val % 2 = 0 then 1 else -1)).card = 1 := by
  decide


/-! ## 3. On the octahedron: the turns -/

noncomputable section Octahedron

abbrev M2 := Matrix (Fin 2) (Fin 2) ℂ
/-- The three Pauli matrices, one for each axis. -/
def sig : Fin 3 → M2
  | ⟨0, _⟩ => !![0, 1; 1, 0]
  | ⟨1, _⟩ => !![0, -I; I, 0]
  | ⟨2, _⟩ => !![1, 0; 0, -1]
def sgn (s : Bool) : ℂ := if s then 1 else -1
/-- `P(a, s) = (1 + s σ_a)/2`: the part of a value that rides forward (`s = +`) or back along `a`. -/
def P (a : Fin 3) (s : Bool) : M2 := (1/2 : ℂ) • (1 + sgn s • sig a)
theorem sig_sq (a : Fin 3) : sig a * sig a = 1 := by
  fin_cases a <;> simp [sig, Matrix.mul_fin_two, Matrix.one_fin_two]
theorem sig_anti (a b : Fin 3) (h : a ≠ b) : sig a * sig b = - (sig b * sig a) := by
  fin_cases a <;> fin_cases b <;> (try exact absurd rfl h) <;>
    simp [sig, Matrix.mul_fin_two, Matrix.neg_of]
theorem sgn_sq (s : Bool) : sgn s * sgn s = 1 := by cases s <;> simp [sgn]
theorem P_idem (a : Fin 3) (s : Bool) : P a s * P a s = P a s := by
  simp only [P, smul_mul_smul_comm, mul_add, add_mul, one_mul, mul_one, smul_mul_smul_comm,
    sig_sq, sgn_sq, one_smul]
  rw [smul_add, smul_add]
  module
theorem P_sig_P (a b : Fin 3) (s : Bool) (h : a ≠ b) : P a s * sig b * P a s = 0 := by
  have e1 : sig a * (sig b * sig a) = - sig b := by
    rw [← Matrix.mul_assoc, sig_anti a b h, neg_mul, Matrix.mul_assoc, sig_sq, Matrix.mul_one]
  simp only [P, smul_mul_assoc, mul_smul_comm, add_mul, mul_add, one_mul, mul_one, smul_add,
    smul_smul, Matrix.mul_assoc, e1, sig_anti a b h]
  simp only [smul_neg, mul_neg, neg_mul, smul_smul, ← mul_assoc, sgn_sq]
  rw [Matrix.mul_assoc (sig b) (sig a) (sig a), sig_sq, Matrix.mul_one]
  cases s <;> simp only [sgn, Bool.false_eq_true, ↓reduceIte] <;> module
theorem P_one_P (a b : Fin 3) (s : Bool) (c : ℂ) (h : a ≠ b) :
    P a s * (1 + c • sig b) * P a s = P a s := by
  have e : P a s * (1 + c • sig b) * P a s = P a s * P a s + c • (P a s * sig b * P a s) := by
    simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_one, Matrix.mul_smul, Matrix.smul_mul]
  rw [e, P_idem, P_sig_P a b s h, smul_zero, add_zero]
/-- **Back and forth.** `P(a,s) P(b,t) P(a,s) = (1/2) P(a,s)` for `a ≠ b`. -/
theorem back_and_forth (a b : Fin 3) (s t : Bool) (h : a ≠ b) :
    P a s * P b t * P a s = (1/2 : ℂ) • P a s := by
  have hb : P b t = (1/2 : ℂ) • (1 + sgn t • sig b) := rfl
  rw [hb, Matrix.mul_smul, Matrix.smul_mul, P_one_P a b s _ h]
/-- The product along a sign path, the newest step on the left. -/
def prodM : List (Fin 3 × Bool) → M2
  | [] => 1
  | p :: L => prodM L * P p.1 p.2
theorem prodM_append (L1 L2 : List (Fin 3 × Bool)) : prodM (L1 ++ L2) = prodM L2 * prodM L1 := by
  induction L1 with
  | nil => simp [prodM]
  | cons p L ih => simp [prodM, ih, Matrix.mul_assoc]
theorem frame_front (a b c : Fin 3) (s : Bool) (hab : a ≠ b) (hbc : b ≠ c) :
    prodM [(a, s), (b, s), (c, s), (b, s), (a, s)] = (1/4 : ℂ) • P a s := by
  have e : prodM [(a, s), (b, s), (c, s), (b, s), (a, s)]
      = P a s * (P b s * P c s * P b s) * P a s := by
    simp only [prodM, Matrix.one_mul, Matrix.mul_assoc]
  rw [e, back_and_forth b c s s hbc, Matrix.mul_smul, Matrix.smul_mul, back_and_forth a b s s hab,
    smul_smul]
  norm_num
def frontList : List (Fin 3 × Bool) := beat.map fun s => (s.axis, true)
theorem frontList_eq : frontList = [(0, true), (1, true), (2, true), (1, true), (0, true)] ++
    ([(1, true), (2, true), (0, true), (2, true), (1, true)] ++
     [(2, true), (0, true), (1, true), (0, true), (2, true)]) := by decide
theorem tr_zyx : (P 2 true * P 1 true * P 0 true).trace = (1 - I) / 4 := by
  simp [P, sig, sgn, Matrix.trace_fin_two, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply]
  apply Complex.ext <;> simp <;> ring
theorem tr_xyz : (P 0 true * P 1 true * P 2 true).trace = (1 + I) / 4 := by
  simp [P, sig, sgn, Matrix.trace_fin_two, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply]
  apply Complex.ext <;> simp <;> ring
/-- **One eighth of a circle.** The forward piece over a beat, and the beat in reverse order. -/
theorem front_eighth :
    prodM frontList = (1/64 : ℂ) • (P 2 true * P 1 true * P 0 true) ∧
      (prodM frontList).trace = (1 - I) / 256 ∧
      prodM frontList.reverse = (1/64 : ℂ) • (P 0 true * P 1 true * P 2 true) ∧
      (prodM frontList.reverse).trace = (1 + I) / 256 := by
  have f0 := frame_front 0 1 2 true (by decide) (by decide)
  have f1 := frame_front 1 2 0 true (by decide) (by decide)
  have f2 := frame_front 2 0 1 true (by decide) (by decide)
  have h1 : prodM frontList = (1/64 : ℂ) • (P 2 true * P 1 true * P 0 true) := by
    rw [frontList_eq, prodM_append, prodM_append, f0, f1, f2]
    simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul]; norm_num
  have hr : frontList.reverse = [(2, true), (0, true), (1, true), (0, true), (2, true)] ++
      ([(1, true), (2, true), (0, true), (2, true), (1, true)] ++
       [(0, true), (1, true), (2, true), (1, true), (0, true)]) := by decide
  have h2 : prodM frontList.reverse = (1/64 : ℂ) • (P 0 true * P 1 true * P 2 true) := by
    rw [hr, prodM_append, prodM_append, f0, f1, f2]
    simp only [Matrix.smul_mul, Matrix.mul_smul, smul_smul]; norm_num
  refine ⟨h1, ?_, h2, ?_⟩
  · rw [h1, Matrix.trace_smul, tr_zyx, smul_eq_mul]; ring
  · rw [h2, Matrix.trace_smul, tr_xyz, smul_eq_mul]; ring
/-- The spine's turns as two-by-two matrices: `i, j, k` go to `-i σ_x, -i σ_y, -i σ_z`. -/
noncomputable def toMat (q : Turn) : M2 :=
  (q.re : ℂ) • 1 - I • ((q.i : ℂ) • sig 0 + (q.j : ℂ) • sig 1 + (q.k : ℂ) • sig 2)
theorem toMat_mul (p q : Turn) : toMat (tmul p q) = toMat p * toMat q := by
  ext i j; fin_cases i <;> fin_cases j <;>
    simp [toMat, tmul, sig, Matrix.mul_apply, Fin.sum_univ_two] <;> apply Complex.ext <;> simp <;> ring
/-- **A sub-step two ways.** A turn about `a` by `θ` is `e^{-iθ}` on `+a` and `e^{iθ}` on `-a`. -/
theorem substep_two_ways (a : Fin 3) (θ : ℝ) :
    toMat (rot a θ) = ((Real.cos θ : ℂ) - Real.sin θ * I) • P a true
      + ((Real.cos θ : ℂ) + Real.sin θ * I) • P a false := by
  fin_cases a <;> ext i j <;> fin_cases i <;> fin_cases j <;>
    simp [toMat, rot, P, sig, sgn, Matrix.one_apply] <;> apply Complex.ext <;> simp <;> ring
def matWave (h : Fin 3 → ℝ) : List SubStep → M2
  | [] => 1
  | s :: l => matWave h l * toMat (waveSub h s)
theorem toMat_wave (h : Fin 3 → ℝ) (l : List SubStep) : toMat (wave h l) = matWave h l := by
  induction l with
  | nil => ext i j; fin_cases i <;> fin_cases j <;> simp [toMat, wave, matWave, sig]
  | cons s l ih => rw [wave, toMat_mul, ih, matWave]
theorem cos2 (x : ℝ) : Real.cos (2 * x) = Real.cos x ^ 2 - Real.sin x ^ 2 := by
  rw [Real.cos_two_mul]; linarith [Real.sin_sq_add_cos_sq x]
set_option maxHeartbeats 1000000 in
/-- **After frame 0**, on a wave of `h` a half-cell (`k = 2h` a cell): NODES.md finding 1 in the spine's turns. -/
theorem frame_fourteen (h : Fin 3 → ℝ) :
    wave h (frame 0) = ⟨Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.cos (2 * h 2),
      Real.cos (2 * h 1) * Real.cos (2 * h 2) * Real.sin (2 * h 0),
      Real.cos (2 * h 2) * Real.sin (2 * h 1), Real.sin (2 * h 2)⟩ := by
  have p0 := Real.sin_sq_add_cos_sq (h 0)
  have p1 := Real.sin_sq_add_cos_sq (h 1)
  simp only [frame, wave, waveSub, rot, tmul, Nat.cast_one, one_mul, Nat.cast_ofNat, cos2,
    Real.sin_two_mul]
  ext
  · ring
  · ring
  · linear_combination ((Real.cos (h 2) ^ 2 - Real.sin (h 2) ^ 2) * (2 * Real.sin (h 1) * Real.cos (h 1))) * p0
  · linear_combination (2 * Real.sin (h 2) * Real.cos (h 2) * (Real.sin (h 1) ^ 2 + Real.cos (h 1) ^ 2)) * p0
      + (2 * Real.sin (h 2) * Real.cos (h 2)) * p1
/-- A spinor for each of the six points `±x, ±y, ±z`, not normalised. -/
def spin : Fin 3 → Bool → Fin 2 → ℂ
  | ⟨0, _⟩, true => ![1, 1]
  | ⟨0, _⟩, false => ![1, -1]
  | ⟨1, _⟩, true => ![1, I]
  | ⟨1, _⟩, false => ![1, -I]
  | ⟨2, _⟩, true => ![1, 0]
  | ⟨2, _⟩, false => ![0, 1]
def nrm : Fin 3 → ℂ
  | ⟨0, _⟩ => 2
  | ⟨1, _⟩ => 2
  | ⟨2, _⟩ => 1
def ov (u v : Fin 2 → ℂ) : ℂ := ∑ j, star (u j) * v j
theorem P_spin (a : Fin 3) (s : Bool) :
    P a s = (1 / nrm a) • vecMulVec (spin a s) (star (spin a s)) := by
  fin_cases a <;> cases s <;> ext i j <;> fin_cases i <;> fin_cases j <;>
    simp [P, sig, sgn, spin, nrm, vecMulVec, Matrix.one_apply] <;> ring
theorem vmv_mul (u v w x : Fin 2 → ℂ) :
    vecMulVec u (star v) * vecMulVec w (star x) = ov v w • vecMulVec u (star x) := by
  ext i j; simp [vecMulVec, Matrix.mul_apply, Fin.sum_univ_two, ov]; ring
theorem trace_vmv (u v : Fin 2 → ℂ) : (vecMulVec u (star v)).trace = ov v u := by
  simp [Matrix.trace, vecMulVec, ov, Fin.sum_univ_two]; ring
def lastSpin : Fin 3 × Bool → List (Fin 3 × Bool) → Fin 2 → ℂ
  | p, [] => spin p.1 p.2
  | _, q :: L => lastSpin q L
def coef : Fin 3 × Bool → List (Fin 3 × Bool) → ℂ
  | p, [] => 1 / nrm p.1
  | p, q :: L => coef q L * ov (spin q.1 q.2) (spin p.1 p.2) * (1 / nrm p.1)
/-- **A chain of projections** is one outer product times the overlaps of neighbours. -/
theorem proj_chain (L : List (Fin 3 × Bool)) : ∀ p : Fin 3 × Bool,
    prodM (p :: L) = coef p L • vecMulVec (lastSpin p L) (star (spin p.1 p.2)) := by
  induction L with
  | nil => intro p; simp [prodM, coef, lastSpin, P_spin]
  | cons q L ih =>
    intro p
    rw [prodM, ih q, P_spin, smul_mul_smul_comm, vmv_mul, smul_smul, coef, lastSpin]
    ring_nf
theorem closed_trace (p : Fin 3 × Bool) (L : List (Fin 3 × Bool)) :
    (prodM (p :: L)).trace = coef p L * ov (spin p.1 p.2) (lastSpin p L) := by
  rw [proj_chain, Matrix.trace_smul, trace_vmv, smul_eq_mul]
theorem ov4_01 (s t : Bool) : ov (spin 1 t) (spin 0 s) ^ 4 = -4 := by
  cases s <;> cases t <;> simp [ov, spin, Fin.sum_univ_two] <;>
    (try simp [Complex.ext_iff, pow_succ]) <;> (try norm_num)
theorem ov4_10 (s t : Bool) : ov (spin 0 t) (spin 1 s) ^ 4 = -4 := by
  cases s <;> cases t <;> simp [ov, spin, Fin.sum_univ_two] <;>
    (try simp [Complex.ext_iff, pow_succ]) <;> (try norm_num)
theorem ov4_02 (s t : Bool) : ov (spin 2 t) (spin 0 s) ^ 4 = 1 := by
  cases s <;> cases t <;> simp [ov, spin, Fin.sum_univ_two] <;>
    (try simp [Complex.ext_iff, pow_succ]) <;> (try norm_num)
theorem ov4_20 (s t : Bool) : ov (spin 0 t) (spin 2 s) ^ 4 = 1 := by
  cases s <;> cases t <;> simp [ov, spin, Fin.sum_univ_two] <;>
    (try simp [Complex.ext_iff, pow_succ]) <;> (try norm_num)
theorem ov4_12 (s t : Bool) : ov (spin 2 t) (spin 1 s) ^ 4 = 1 := by
  cases s <;> cases t <;> simp [ov, spin, Fin.sum_univ_two] <;>
    (try simp [Complex.ext_iff, pow_succ]) <;> (try norm_num)
theorem ov4_21 (s t : Bool) : ov (spin 1 t) (spin 2 s) ^ 4 = 1 := by
  cases s <;> cases t <;> simp [ov, spin, Fin.sum_univ_two] <;>
    (try simp [Complex.ext_iff, pow_succ]) <;> (try norm_num)
/-- A sign path over the beat: the beat's axes (`pathList_axes`) with any signs. -/
def pathList (s : Fin 15 → Bool) : List (Fin 3 × Bool) :=
  [(0, s 0), (1, s 1), (2, s 2), (1, s 3), (0, s 4), (1, s 5), (2, s 6), (0, s 7), (2, s 8),
   (1, s 9), (2, s 10), (0, s 11), (1, s 12), (0, s 13), (2, s 14)]
theorem pathList_axes (s : Fin 15 → Bool) :
    (pathList s).map Prod.fst = beat.map SubStep.axis := rfl
/-- **Odd eighths, on every path.** `t^4 = -(1/2)^30` for all `2^15` sign paths: size `2^-7.5`, an odd count of
    eighths. The beat's closed axis cycle has five `x y` neighbours, each an odd eighth (`ov4_01`, `ov4_10`). -/
theorem odd_eighths (s : Fin 15 → Bool) : ((prodM (pathList s)).trace) ^ 4 = -(1/2) ^ 30 := by
  rw [pathList, closed_trace]
  simp only [coef, lastSpin, mul_pow, ov4_01, ov4_10, ov4_02, ov4_20, ov4_12, ov4_21]
  simp [nrm]; norm_num

/-! ## 4. After one frame: fourteen places -/

/-- **The frame's spread.** Each coefficient of `frame_fourteen` is a sum of waves: the unturned part and the
    part about `a` over the four sign choices of `a ± b ± c` (once every cosine and sine is split into its two
    waves, a coefficient of size `1/8` at each of the eight corners), the part about `b` over `b ± c` (size `1/4`
    at each of four edge middles), the part about `c` alone (size `1/2` at each of two face middles). -/
theorem frame_spread (a b c : ℝ) :
    Real.cos a * Real.cos b * Real.cos c = (1/4) * (Real.cos (a + b + c) + Real.cos (a + b - c)
        + Real.cos (a - b + c) + Real.cos (a - b - c)) ∧
      Real.cos b * Real.cos c * Real.sin a = (1/4) * (Real.sin (a + b + c) + Real.sin (a + b - c)
        + Real.sin (a - b + c) + Real.sin (a - b - c)) ∧
      Real.cos c * Real.sin b = (1/2) * (Real.sin (b + c) + Real.sin (b - c)) := by
  refine ⟨?_, ?_, ?_⟩ <;> simp only [Real.cos_add, Real.cos_sub, Real.sin_add, Real.sin_sub] <;> ring

/-- **The shares.** Coefficients of size `1/8` at the 8 corners hold `8 (1/8)^2 = 1/8` together, unturned, and
    `1/8` together turned about `a`; size `1/4` at the 4 edge middles hold `1/4` together, about `b`; size `1/2`
    at the 2 face middles hold `1/2` together, about `c`; and the four make the whole. -/
theorem frame_shares :
    (8 : ℚ) * (1/8) ^ 2 = 1/8 ∧ (8 : ℚ) * (1/8) ^ 2 = 1/8 ∧ (4 : ℚ) * (1/4) ^ 2 = 1/4 ∧
      (2 : ℚ) * (1/2) ^ 2 = 1/2 ∧ (1/8 : ℚ) + 1/8 + 1/4 + 1/2 = 1 := by
  norm_num

/-- After frame 0 the record's closed form, as a matrix: `C_a C_b C_c - i [C_b C_c S_a σ_a + C_c S_b σ_b
    + S_c σ_c]`, `C = cos k`, `S = sin k`, `k = 2 h` a cell. -/
theorem frame_fourteen_matrix (h : Fin 3 → ℝ) :
    matWave h (frame 0) = toMat ⟨Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.cos (2 * h 2),
      Real.cos (2 * h 1) * Real.cos (2 * h 2) * Real.sin (2 * h 0),
      Real.cos (2 * h 2) * Real.sin (2 * h 1), Real.sin (2 * h 2)⟩ := by
  rw [← toMat_wave, frame_fourteen]


/-! ## 5. Home cancels: the beat's coefficient at the zero place -/

set_option maxHeartbeats 1000000 in
/-- **Frame 1 after its five sub-steps**, the axes turned one place from frame 0. -/
theorem frame_one_closed (h : Fin 3 → ℝ) :
    wave h (frame 1) = ⟨Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.cos (2 * h 2),
      Real.sin (2 * h 0), Real.cos (2 * h 2) * Real.cos (2 * h 0) * Real.sin (2 * h 1),
      Real.cos (2 * h 0) * Real.sin (2 * h 2)⟩ := by
  have p1 := Real.sin_sq_add_cos_sq (h 1)
  have p2 := Real.sin_sq_add_cos_sq (h 2)
  simp only [frame, wave, waveSub, rot, tmul, Nat.cast_one, one_mul, Nat.cast_ofNat, cos2,
    Real.sin_two_mul]
  ext
  · ring
  · linear_combination (2 * Real.sin (h 0) * Real.cos (h 0) * (Real.sin (h 2) ^ 2 + Real.cos (h 2) ^ 2)) * p1
      + (2 * Real.sin (h 0) * Real.cos (h 0)) * p2
  · ring
  · linear_combination ((Real.cos (h 0) ^ 2 - Real.sin (h 0) ^ 2) * (2 * Real.sin (h 2) * Real.cos (h 2))) * p1

set_option maxHeartbeats 1000000 in
/-- **Frame 2 after its five sub-steps**, the axes turned two places. -/
theorem frame_two_closed (h : Fin 3 → ℝ) :
    wave h (frame 2) = ⟨Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.cos (2 * h 2),
      Real.cos (2 * h 1) * Real.sin (2 * h 0), Real.sin (2 * h 1),
      Real.cos (2 * h 0) * Real.cos (2 * h 1) * Real.sin (2 * h 2)⟩ := by
  have p2 := Real.sin_sq_add_cos_sq (h 2)
  have p0 := Real.sin_sq_add_cos_sq (h 0)
  simp only [frame, wave, waveSub, rot, tmul, Nat.cast_one, one_mul, Nat.cast_ofNat, cos2,
    Real.sin_two_mul]
  ext
  · ring
  · linear_combination ((Real.cos (h 1) ^ 2 - Real.sin (h 1) ^ 2) * (2 * Real.sin (h 0) * Real.cos (h 0))) * p2
  · linear_combination (2 * Real.sin (h 1) * Real.cos (h 1) * (Real.sin (h 0) ^ 2 + Real.cos (h 0) ^ 2)) * p2
      + (2 * Real.sin (h 1) * Real.cos (h 1)) * p0
  · ring

/-- Gaussian integers, computable: `(re, im)`. -/
abbrev GI := ℤ × ℤ
def gadd (x y : GI) : GI := (x.1 + y.1, x.2 + y.2)
def gmul (x y : GI) : GI := (x.1 * y.1 - x.2 * y.2, x.1 * y.2 + x.2 * y.1)
/-- A two-by-two matrix of Gaussian integers, entries `(m00, m01, m10, m11)`. -/
abbrev GM := GI × GI × GI × GI
def mm (A B : GM) : GM :=
  (gadd (gmul A.1 B.1) (gmul A.2.1 B.2.2.1), gadd (gmul A.1 B.2.1) (gmul A.2.1 B.2.2.2),
   gadd (gmul A.2.2.1 B.1) (gmul A.2.2.2 B.2.2.1), gadd (gmul A.2.2.1 B.2.1) (gmul A.2.2.2 B.2.2.2))
def ma (A B : GM) : GM := (gadd A.1 B.1, gadd A.2.1 B.2.1, gadd A.2.2.1 B.2.2.1, gadd A.2.2.2 B.2.2.2)
def msc (c : ℤ) (A : GM) : GM := ((c * A.1.1, c * A.1.2), (c * A.2.1.1, c * A.2.1.2),
  (c * A.2.2.1.1, c * A.2.2.1.2), (c * A.2.2.2.1, c * A.2.2.2.2))
def gI : GM := ((1, 0), (0, 0), (0, 0), (1, 0))
def gzero : GM := ((0, 0), (0, 0), (0, 0), (0, 0))
/-- The Pauli matrices over the Gaussian integers. -/
def gs : Fin 3 → GM
  | ⟨0, _⟩ => ((0, 0), (1, 0), (1, 0), (0, 0))
  | ⟨1, _⟩ => ((0, 0), (0, -1), (0, 1), (0, 0))
  | ⟨2, _⟩ => ((1, 0), (0, 0), (0, 0), (-1, 0))
/-- A place, in cells. -/
abbrev Pl := ℤ × ℤ × ℤ
def unitPl (a : Fin 3) (e : ℤ) : Pl :=
  (if a = 0 then e else 0, if a = 1 then e else 0, if a = 2 then e else 0)
def padd (x y : Pl) : Pl := (x.1 + y.1, x.2.1 + y.2.1, x.2.2 + y.2.2)
def sgns : List ℤ := [1, -1]

/-- **A frame as fourteen places**, eight times its amplitude: the 8 corners `ε_a a + ε_b b + ε_c c` carry
    `1 - ε_a σ_a`, the 4 edge middles `ε_b b + ε_c c` carry `-2 ε_b σ_b`, the 2 face middles `ε_c c` carry
    `-4 ε_c σ_c`. -/
def kern (a b c : Fin 3) : List (Pl × GM) :=
  (sgns.flatMap fun ea => sgns.flatMap fun eb => sgns.map fun ec =>
    (padd (unitPl a ea) (padd (unitPl b eb) (unitPl c ec)), ma gI (msc (-ea) (gs a)))) ++
  (sgns.flatMap fun eb => sgns.map fun ec =>
    (padd (unitPl b eb) (unitPl c ec), msc (-2 * eb) (gs b))) ++
  (sgns.map fun ec => (unitPl c ec, msc (-4 * ec) (gs c)))

def toC (x : GI) : ℂ := (x.1 : ℂ) + (x.2 : ℂ) * I
def toCM (A : GM) : M2 := !![toC A.1, toC A.2.1; toC A.2.2.1, toC A.2.2.2]
def dotk (x : Pl) (k : Fin 3 → ℝ) : ℝ := (x.1 : ℝ) * k 0 + (x.2.1 : ℝ) * k 1 + (x.2.2 : ℝ) * k 2
/-- A finite map from places to matrices, as a wave of momentum `k` a cell (divided by the scale `8`). -/
def wavesum (K : List (Pl × GM)) (k : Fin 3 → ℝ) : M2 :=
  (K.map fun p => (cexp (I * (dotk p.1 k : ℂ)) / 8) • toCM p.2).sum

theorem expI (x : ℝ) : cexp (I * (x : ℂ)) = (Real.cos x : ℂ) + (Real.sin x : ℂ) * I := by
  rw [mul_comm, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]

/-- The closed form of a frame on axes `a b c b a`, at momentum `k` a cell. -/
def frameForm (a b c : Fin 3) (k : Fin 3 → ℝ) : M2 :=
  (Real.cos (k a) * Real.cos (k b) * Real.cos (k c) : ℂ) • 1
    - I • ((Real.cos (k b) * Real.cos (k c) * Real.sin (k a) : ℂ) • sig a
      + (Real.cos (k c) * Real.sin (k b) : ℂ) • sig b + (Real.sin (k c) : ℂ) • sig c)

set_option maxHeartbeats 4000000 in
/-- **The fourteen places are the frame**, for each of the beat's three frames. -/
theorem kern_is_frame (k : Fin 3 → ℝ) :
    wavesum (kern 0 1 2) k = frameForm 0 1 2 k ∧ wavesum (kern 1 2 0) k = frameForm 1 2 0 k ∧
      wavesum (kern 2 0 1) k = frameForm 2 0 1 k := by
  refine ⟨?_, ?_, ?_⟩ <;>
  · simp only [wavesum, kern, sgns, List.flatMap, List.map, List.flatten, List.cons_append,
      List.nil_append, List.sum_cons, List.sum_nil, dotk, expI, frameForm]
    ext i j; fin_cases i <;> fin_cases j <;>
      simp [toCM, toC, gI, gs, ma, msc, gadd, unitPl, padd, sig, Matrix.one_apply,
        Real.cos_add, Real.sin_add, Real.cos_neg, Real.sin_neg] <;>
      apply Complex.ext <;> simp <;> ring

theorem matWave_append (h : Fin 3 → ℝ) (l1 l2 : List SubStep) :
    matWave h (l1 ++ l2) = matWave h l2 * matWave h l1 := by
  induction l1 with
  | nil => simp [matWave]
  | cons s l ih => simp [matWave, ih, Matrix.mul_assoc]

/-- **Each frame of the beat is its fourteen places**, at `k = 2 h` a cell, the axes turned one place a frame. -/
theorem frames_are_kerns (h : Fin 3 → ℝ) :
    matWave h (frame 0) = wavesum (kern 0 1 2) (fun a => 2 * h a) ∧
      matWave h (frame 1) = wavesum (kern 1 2 0) (fun a => 2 * h a) ∧
      matWave h (frame 2) = wavesum (kern 2 0 1) (fun a => 2 * h a) := by
  obtain ⟨k0, k1, k2⟩ := kern_is_frame (fun a => 2 * h a)
  refine ⟨?_, ?_, ?_⟩
  · rw [k0, ← toMat_wave, frame_fourteen]; simp only [toMat, frameForm]; push_cast; module
  · rw [k1, ← toMat_wave, frame_one_closed]; simp only [toMat, frameForm]; push_cast; module
  · rw [k2, ← toMat_wave, frame_two_closed]; simp only [toMat, frameForm]; push_cast; module

theorem dotk_add (x y : Pl) (k : Fin 3 → ℝ) : dotk (padd x y) k = dotk x k + dotk y k := by
  simp only [dotk, padd]; push_cast; ring

/-- The product of three such maps is the sum over triples of places, the matrices multiplied, newest left. -/
theorem product_expand (K0 K1 K2 : List (Pl × GM)) (k : Fin 3 → ℝ) :
    wavesum K2 k * wavesum K1 k * wavesum K0 k =
      (K0.map fun p0 => (K1.map fun p1 => (K2.map fun p2 =>
        (cexp (I * (dotk (padd p2.1 (padd p1.1 p0.1)) k : ℂ)) / 512) •
          (toCM p2.2 * toCM p1.2 * toCM p0.2)).sum).sum).sum := by
  simp only [wavesum, ← List.sum_map_mul_right, ← List.sum_map_mul_left, List.map_map,
    Function.comp_def]
  refine congrArg List.sum ?_; apply List.map_congr_left; intro p0 _
  refine congrArg List.sum ?_; apply List.map_congr_left; intro p1 _
  refine congrArg List.sum ?_; apply List.map_congr_left; intro p2 _
  rw [dotk_add, dotk_add]
  simp only [smul_mul_smul_comm, Matrix.smul_mul, Matrix.mul_smul, smul_smul]
  congr 1
  push_cast
  rw [mul_add, mul_add, Complex.exp_add, Complex.exp_add]
  ring

theorem toCM_mm (A B : GM) : toCM (mm A B) = toCM A * toCM B := by
  ext i j; fin_cases i <;> fin_cases j <;>
    simp [toCM, toC, mm, gadd, gmul, Matrix.mul_apply, Fin.sum_univ_two] <;> push_cast <;> ring_nf <;>
    simp [Complex.ext_iff] <;> ring

/-- The beat's triples of places, each with its place and its matrix product (Gaussian integers, `512` times). -/
def triples (K0 K1 K2 : List (Pl × GM)) : List (Pl × GM) :=
  K0.flatMap fun p0 => K1.flatMap fun p1 => K2.map fun p2 =>
    (padd p2.1 (padd p1.1 p0.1), mm p2.2 (mm p1.2 p0.2))

/-- The beat's coefficient at the zero place: the triples whose places add to zero, their matrices added. -/
def homeCoeff (K0 K1 K2 : List (Pl × GM)) : GM :=
  ((triples K0 K1 K2).filter (fun q => q.1 = (0, 0, 0))).foldr (fun q acc => ma q.2 acc) gzero

set_option maxRecDepth 100000 in
/-- **Home cancels**, by kernel computation over the `14^3 = 2744` triples: the beat's coefficient at the zero
    place is the zero matrix. -/
theorem home_coeff_zero : homeCoeff (kern 0 1 2) (kern 1 2 0) (kern 2 0 1) = gzero := by
  decide

/-- **Home cancels, tied to the walk.** On a wave of `h` a half-cell, the beat is the sum over the triples of
    the three frames' fourteen places (`frames_are_kerns`, `product_expand`), and the triples whose places add
    to zero add to the zero matrix (`home_coeff_zero`): the amplitude to be back at the start after one beat is
    zero. -/
theorem home_cancels (h : Fin 3 → ℝ) :
    matWave h beat = ((kern 0 1 2).map fun (p0 : Pl × GM) => ((kern 1 2 0).map fun (p1 : Pl × GM) =>
        ((kern 2 0 1).map fun (p2 : Pl × GM) =>
        (cexp (I * (dotk (padd p2.1 (padd p1.1 p0.1)) (fun a => 2 * h a) : ℂ)) / 512) •
          (toCM p2.2 * toCM p1.2 * toCM p0.2)).sum).sum).sum ∧
      homeCoeff (kern 0 1 2) (kern 1 2 0) (kern 2 0 1) = gzero := by
  obtain ⟨f0, f1, f2⟩ := frames_are_kerns h
  refine ⟨?_, home_coeff_zero⟩
  rw [show beat = frame 0 ++ frame 1 ++ frame 2 from rfl, matWave_append, matWave_append, f0, f1, f2,
    ← Matrix.mul_assoc, product_expand]
end Octahedron

end CIRISHolon.CubeWalk
