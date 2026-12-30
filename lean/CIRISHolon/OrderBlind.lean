/-
CIRISHolon.OrderBlind: on the `L = 12` grid every beat is a half-turn or on the cone, and the
read order through the walk's adjoint.

Campaign 131's G-ORDER (`conformance/unify/BREAK_RANK_ONE1_AMEND3.md`, section 3) found two
facts by run. This module proves them.

**The beat.** A turn about axis `a` by the half-angle `θ` is the unit quaternion
`cos θ + sin θ e_a`. The beat is fifteen sub-steps in time order (`subs`, the referee's `SUBS`
in `walkx/quat.rs`): three frames, each `a, b, c, b, a` with the middle step doubled, the axis
order turned one place each frame. The carrier the campaign reads (`V-C`, `walkr/record.rs`
`carriers()[4]`) is the beat with every sub-step three times as long (`beatVC`). Its blocks sit
at the momenta `k = 2 π m / L` (`grid`), one copy for each shift of `m` along `(1, 1, 1)`.

PROVED:

  * `beatVC_L12`        At `L = 12`, at every point `m ∈ ℤ³`, the beat's scalar part `q0` is
                        `±1` (on the cone) when the three components of `m` share a parity, and
                        `0` (a half-turn) when they do not.
  * `beatVC_L12_q0`     So `q0 ∈ {0, 1, -1}` at every point of the `L = 12` grid.
  * `beatVC_L12_copies` A half-turn stays a half-turn at every copy `m + j (1, 1, 1)`.
  * `block_L12`         Every block of a half-turn mode squares to `-1` and its adjoint is its
                        negative: `U² = -1`, `U† = -U`.
  * `half_turn`, `on_cone`, `beat_unit`
                        A unit quaternion with `q0 = 0` squares to `-1` with `B† = -B`; one with
                        `|q0| = 1` is `±1`; every beat is a unit quaternion.
  * `beatVC_L12_period`, `beatVC_L12_reflect`
                        At a half-turn of the `L = 12` grid the beat repeats two cells along
                        `(1, 1, 1)`, so the beat at copy `-j` is the beat at copy `j`.
  * `walk_reflect`, `plane_reflect`, `copies_reflect`
                        The copy reflection `j ↦ -j` commutes with the walk, takes the plane
                        `σ` to `-σ`, and fixes the class start on copies `0, 8, 16`.
  * `fidelity_symmetry`, `kraus_conj`
                        A map that keeps the inner product, fixes the start and carries plane
                        `p` to plane `neg p` gives the same fidelity along `s` and `neg s`;
                        conjugation carries each Kraus term.
  * `N_L12`             **N as one theorem on the concrete 48-dimensional block (`Fin 24 × Fin 2`)**:
                        instantiating `fidelity_symmetry` with conjugation by the 48-dimensional
                        copy reflection `reflMat`, `F_BA(s) = F_BA(-s)` and `F_AB(s) = F_AB(-s)`
                        at `L = 12` for every half-turn mode, any two reads `A`, `B`, the class
                        start on copies `0, 8, 16`, and any plane schedule `s`.
  * `beatVC_L9`         At `L = 9` the point `m = (0, 1, 1)` has `q0 = 5/32`: neither.
  * `fidelity_adjoint`  For read channels that are their own adjoints and a start the walk and
                        its adjoint fix, `F_AB(s; W) = F_BA(rev s; W†)`: both reads in one order
                        along a schedule give the fidelity of the other order along the reversed
                        schedule with the walk's adjoint.
  * `conj_neg_adjoint`, `order_blind_reversed`, `order_blind_static`
                        `U† = -U` makes the walk channel its own adjoint; then
                        `F_AB(s) = F_BA(rev s)`, and on a static schedule the two orders give the
                        same fidelity.

The grid facts are proved on an exact model: twice each turn has coordinates in `ℤ[√2]`
(`rotZ2`; `ℤ[√3]` at `L = 9`), the beat is `2^-15` times a product of fifteen such
(`beat_model`), and the kernel checks the model's scalar part at the `8³` residues
(`decide +kernel`, the kernel's own reduction).
-/
import Mathlib.Algebra.Quaternion
import Mathlib.NumberTheory.Zsqrtd.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.InnerProductSpace.Basic
import Mathlib.Analysis.InnerProductSpace.PiL2
import Mathlib.LinearAlgebra.Matrix.Trace

namespace CIRISHolon.OrderBlind

open Real Quaternion

/-! ## The beat -/

/-- The turn about axis `a` by half-angle `θ`: `cos θ + sin θ e_a`. -/
noncomputable def rot (a : Fin 3) (θ : ℝ) : ℍ[ℝ] :=
  ⟨cos θ, if a = 0 then sin θ else 0, if a = 1 then sin θ else 0, if a = 2 then sin θ else 0⟩

/-- The beat's fifteen sub-steps in time order, `(axis, weight)`: the referee's `SUBS`. -/
def subs : List (Fin 3 × ℕ) :=
  [(0, 1), (1, 1), (2, 2), (1, 1), (0, 1), (1, 1), (2, 1), (0, 2), (2, 1), (1, 1),
   (2, 1), (0, 1), (1, 2), (0, 1), (2, 1)]

/-- Sub-steps applied in time order, each later one on the left, with base half-angles `h`. -/
noncomputable def walkH (l : List (Fin 3 × ℕ)) (h : Fin 3 → ℝ) (acc : ℍ[ℝ]) : ℍ[ℝ] :=
  l.foldl (fun A t => rot t.1 (t.2 * h t.1) * A) acc

/-- **The beat at momentum `k`** (the referee's `beat`): base half-angle `k / 2`. -/
noncomputable def beat (k : Fin 3 → ℝ) : ℍ[ℝ] := walkH subs (fun a => k a / 2) 1

/-- **The V-C carrier's beat at `k`**: every sub-step three times as long. -/
noncomputable def beatVC (k : Fin 3 → ℝ) : ℍ[ℝ] := walkH subs (fun a => 3 * k a / 2) 1

/-- The grid point `m` at `L`: `k = 2 π m / L`. -/
noncomputable def grid (L : ℕ) (m : Fin 3 → ℤ) : Fin 3 → ℝ := fun a => 2 * π * m a / L

/-- The V-C beat is the beat at three times the momentum. -/
theorem beatVC_eq_beat (k : Fin 3 → ℝ) : beatVC k = beat (fun a => 3 * k a) := rfl

/-! ## Unit length, half-turns and the cone -/

theorem rot_normSq (a : Fin 3) (θ : ℝ) : normSq (rot a θ) = 1 := by
  rw [normSq_def']
  fin_cases a <;> simp [rot]

theorem walkH_normSq (l : List (Fin 3 × ℕ)) (h : Fin 3 → ℝ) (acc : ℍ[ℝ]) :
    normSq (walkH l h acc) = normSq acc := by
  induction l generalizing acc with
  | nil => simp [walkH]
  | cons t l ih =>
    simp only [walkH, List.foldl_cons] at ih ⊢
    rw [ih, map_mul, rot_normSq, one_mul]

/-- **Every beat is a unit quaternion.** -/
theorem beat_unit (h : Fin 3 → ℝ) : normSq (walkH subs h 1) = 1 := by
  rw [walkH_normSq, map_one]

/-- **A half-turn**: a unit quaternion with no scalar part squares to `-1`, and its adjoint
    is its negative. -/
theorem half_turn (B : ℍ[ℝ]) (hu : normSq B = 1) (h0 : B.re = 0) :
    B * B = -1 ∧ star B = -B := by
  refine ⟨?_, star_eq_neg.mpr h0⟩
  rw [normSq_def'] at hu
  ext <;> simp [re_mul, imI_mul, imJ_mul, imK_mul, h0] <;> nlinarith

/-- **On the cone**: a unit quaternion with scalar part `±1` is `±1`. -/
theorem on_cone (B : ℍ[ℝ]) (hu : normSq B = 1) (h1 : B.re = 1 ∨ B.re = -1) :
    B = 1 ∨ B = -1 := by
  rw [normSq_def'] at hu
  have hr : B.re ^ 2 = 1 := by rcases h1 with h | h <;> rw [h] <;> norm_num
  have hI : B.imI = 0 := by nlinarith [sq_nonneg B.imI, sq_nonneg B.imJ, sq_nonneg B.imK]
  have hJ : B.imJ = 0 := by nlinarith [sq_nonneg B.imI, sq_nonneg B.imJ, sq_nonneg B.imK]
  have hK : B.imK = 0 := by nlinarith [sq_nonneg B.imI, sq_nonneg B.imJ, sq_nonneg B.imK]
  rcases h1 with h | h
  · left; ext <;> simp [h, hI, hJ, hK]
  · right; ext <;> simp [h, hI, hJ, hK]

/-! ## The exact model -/

/-- Quaternions with coordinates in `ℤ√d`. -/
structure Q (d : ℤ) where
  r : ℤ√d
  i : ℤ√d
  j : ℤ√d
  k : ℤ√d
  deriving DecidableEq

/-- Hamilton's product. -/
def Q.mul {d : ℤ} (p q : Q d) : Q d :=
  ⟨p.r * q.r - p.i * q.i - p.j * q.j - p.k * q.k,
   p.r * q.i + p.i * q.r + p.j * q.k - p.k * q.j,
   p.r * q.j - p.i * q.k + p.j * q.r + p.k * q.i,
   p.r * q.k + p.i * q.j - p.j * q.i + p.k * q.r⟩

/-- The one. -/
def Q.one {d : ℤ} : Q d := ⟨1, 0, 0, 0⟩

/-- A model quaternion read in `ℍ[ℝ]` through a ring map `f`. -/
def toH {d : ℤ} (f : ℤ√d →+* ℝ) (p : Q d) : ℍ[ℝ] := ⟨f p.r, f p.i, f p.j, f p.k⟩

theorem toH_mul {d : ℤ} (f : ℤ√d →+* ℝ) (p q : Q d) :
    toH f (p.mul q) = toH f p * toH f q := by
  ext <;> simp [toH, Q.mul, re_mul, imI_mul, imJ_mul, imK_mul, map_add, map_sub, map_mul, sub_eq_add_neg]

theorem toH_one {d : ℤ} (f : ℤ√d →+* ℝ) : toH f Q.one = 1 := by
  ext <;> simp [toH, Q.one]

theorem smul_mul_smul' (a b : ℝ) (X Y : ℍ[ℝ]) : (a • X) * (b • Y) = (a * b) • (X * Y) := by
  ext <;> simp [re_mul, imI_mul, imJ_mul, imK_mul] <;> ring

/-- Sub-steps on the model, each later one on the left. -/
def walkZ {d : ℤ} (R : Fin 3 × ℕ → Q d) (l : List (Fin 3 × ℕ)) (acc : Q d) : Q d :=
  l.foldl (fun A t => (R t).mul A) acc

/-- **The model carries the walk**: when each sub-step is half its model, the walk is
    `2^-n` times the model's walk. -/
theorem walk_model {d : ℤ} (f : ℤ√d →+* ℝ) (R : Fin 3 × ℕ → Q d) (h : Fin 3 → ℝ)
    (l : List (Fin 3 × ℕ)) (hR : ∀ t ∈ l, rot t.1 (t.2 * h t.1) = (1 / 2 : ℝ) • toH f (R t))
    (c : ℝ) (acc : Q d) :
    walkH l h (c • toH f acc) = (c * (1 / 2) ^ l.length) • toH f (walkZ R l acc) := by
  induction l generalizing c acc with
  | nil => simp [walkH, walkZ]
  | cons t l ih =>
    simp only [walkH, walkZ, List.foldl_cons] at ih ⊢
    rw [hR t List.mem_cons_self, smul_mul_smul', ← toH_mul,
      ih (fun u hu => hR u (List.mem_cons_of_mem _ hu))]
    simp only [List.length_cons, pow_succ]
    congr 1
    ring

/-! ## `L = 12`: the turns in `ℤ[√2]` -/

/-- `√2` read in `ℝ`. -/
noncomputable def f2 : ℤ√2 →+* ℝ :=
  Zsqrtd.lift ⟨Real.sqrt 2, by rw [Real.mul_self_sqrt (by norm_num)]; norm_num⟩

theorem f2_apply (z : ℤ√2) : f2 z = z.re + z.im * Real.sqrt 2 := by
  simp [f2]

/-- Twice the cosine and sine of `π n / 4`, by the residue of `n` mod 8. -/
def cs2 (n : ℤ) : ℤ√2 × ℤ√2 :=
  match (n % 8).toNat with
  | 0 => (⟨2, 0⟩, ⟨0, 0⟩)
  | 1 => (⟨0, 1⟩, ⟨0, 1⟩)
  | 2 => (⟨0, 0⟩, ⟨2, 0⟩)
  | 3 => (⟨0, -1⟩, ⟨0, 1⟩)
  | 4 => (⟨-2, 0⟩, ⟨0, 0⟩)
  | 5 => (⟨0, -1⟩, ⟨0, -1⟩)
  | 6 => (⟨0, 0⟩, ⟨-2, 0⟩)
  | _ => (⟨0, 1⟩, ⟨0, -1⟩)

/-- Twice the turn about `a` by `π n / 4`, in the model. -/
noncomputable def rotZ2 (a : Fin 3) (n : ℤ) : Q 2 :=
  ⟨(cs2 n).1, if a = 0 then (cs2 n).2 else 0, if a = 1 then (cs2 n).2 else 0,
    if a = 2 then (cs2 n).2 else 0⟩

theorem cs2_nat (r : ℕ) (hr : r < 8) :
    cos (π * r / 4) = f2 (cs2 r).1 / 2 ∧ sin (π * r / 4) = f2 (cs2 r).2 / 2 := by
  have c4 := cos_pi_div_four
  have s4 := sin_pi_div_four
  rcases (show r = 0 ∨ r = 1 ∨ r = 2 ∨ r = 3 ∨ r = 4 ∨ r = 5 ∨ r = 6 ∨ r = 7 by omega) with
    rfl | rfl | rfl | rfl | rfl | rfl | rfl | rfl
  · have e : cs2 ((0 : ℕ) : ℤ) = (⟨2, 0⟩, ⟨0, 0⟩) := rfl
    rw [e]; refine ⟨?_, ?_⟩ <;> simp [f2_apply]
  · have e : cs2 ((1 : ℕ) : ℤ) = (⟨0, 1⟩, ⟨0, 1⟩) := rfl
    rw [e, show π * ((1 : ℕ) : ℝ) / 4 = π / 4 by push_cast; ring, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [f2_apply]
  · have e : cs2 ((2 : ℕ) : ℤ) = (⟨0, 0⟩, ⟨2, 0⟩) := rfl
    rw [e, show π * ((2 : ℕ) : ℝ) / 4 = π / 2 by push_cast; ring, cos_pi_div_two, sin_pi_div_two]
    refine ⟨?_, ?_⟩ <;> simp [f2_apply]
  · have e : cs2 ((3 : ℕ) : ℤ) = (⟨0, -1⟩, ⟨0, 1⟩) := rfl
    rw [e, show π * ((3 : ℕ) : ℝ) / 4 = π - π / 4 by push_cast; ring, cos_pi_sub, sin_pi_sub, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [f2_apply]; ring
  · have e : cs2 ((4 : ℕ) : ℤ) = (⟨-2, 0⟩, ⟨0, 0⟩) := rfl
    rw [e, show π * ((4 : ℕ) : ℝ) / 4 = π by push_cast; ring, cos_pi, sin_pi]
    refine ⟨?_, ?_⟩ <;> simp [f2_apply]
  · have e : cs2 ((5 : ℕ) : ℤ) = (⟨0, -1⟩, ⟨0, -1⟩) := rfl
    rw [e, show π * ((5 : ℕ) : ℝ) / 4 = π / 4 + π by push_cast; ring, cos_add_pi, sin_add_pi, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [f2_apply] <;> ring
  · have e : cs2 ((6 : ℕ) : ℤ) = (⟨0, 0⟩, ⟨-2, 0⟩) := rfl
    rw [e, show π * ((6 : ℕ) : ℝ) / 4 = π / 2 + π by push_cast; ring, cos_add_pi, sin_add_pi,
      cos_pi_div_two, sin_pi_div_two]
    refine ⟨?_, ?_⟩ <;> simp [f2_apply]
  · have e : cs2 ((7 : ℕ) : ℤ) = (⟨0, 1⟩, ⟨0, -1⟩) := rfl
    rw [e, show π * ((7 : ℕ) : ℝ) / 4 = 2 * π - π / 4 by push_cast; ring, cos_two_pi_sub,
      sin_two_pi_sub, c4, s4]
    refine ⟨?_, ?_⟩ <;> simp [f2_apply]; ring

theorem cs2_mod (n : ℤ) : cs2 (n % 8) = cs2 n := by
  simp only [cs2, Int.emod_emod_of_dvd n (by norm_num : (8 : ℤ) ∣ 8)]

theorem cs2_real (n : ℤ) :
    cos (π * n / 4) = f2 (cs2 n).1 / 2 ∧ sin (π * n / 4) = f2 (cs2 n).2 / 2 := by
  have hn : n = n % 8 + 8 * (n / 8) := (Int.emod_add_mul_ediv n 8).symm
  obtain ⟨r, hr, hr8⟩ : ∃ r : ℕ, n % 8 = r ∧ r < 8 :=
    ⟨(n % 8).toNat, by have := Int.emod_nonneg n (by norm_num : (8 : ℤ) ≠ 0); omega,
      by have := Int.emod_lt_of_pos n (by norm_num : (0 : ℤ) < 8); omega⟩
  have hx : π * (n : ℝ) / 4 = π * (r : ℝ) / 4 + ((n / 8 : ℤ) : ℝ) * (2 * π) := by
    have h1 : (n : ℝ) = ((n % 8 : ℤ) : ℝ) + 8 * ((n / 8 : ℤ) : ℝ) := by exact_mod_cast hn
    rw [h1, hr]
    push_cast
    ring
  rw [hx, cos_add_int_mul_two_pi, sin_add_int_mul_two_pi, ← cs2_mod, hr]
  exact cs2_nat r hr8

theorem rotZ2_real (a : Fin 3) (n : ℤ) :
    rot a (π * n / 4) = (1 / 2 : ℝ) • toH f2 (rotZ2 a n) := by
  obtain ⟨hc, hs⟩ := cs2_real n
  ext <;> fin_cases a <;> simp [rot, rotZ2, toH, hc, hs] <;> ring

/-- The V-C beat at `L = 12` in the model. -/
noncomputable def beatZ12 (m : Fin 3 → ℤ) : Q 2 :=
  walkZ (fun t => rotZ2 t.1 (t.2 * m t.1)) subs Q.one

/-- **The V-C beat at `L = 12` is `2^-15` times its model.** -/
theorem beat_model (m : Fin 3 → ℤ) :
    beatVC (grid 12 m) = ((1 / 2 : ℝ) ^ 15) • toH f2 (beatZ12 m) := by
  have h1 : beatVC (grid 12 m) =
      walkH subs (fun a => π * m a / 4) ((1 : ℝ) • toH f2 Q.one) := by
    rw [toH_one, one_smul, beatVC]
    unfold grid
    congr 1
    funext a
    push_cast
    ring
  rw [h1, walk_model f2 (fun t => rotZ2 t.1 (t.2 * m t.1))]
  · simp [subs, beatZ12]
  · intro t _
    rw [← rotZ2_real]
    congr 1
    push_cast
    ring

theorem beatZ12_mod (m : Fin 3 → ℤ) : beatZ12 (fun a => m a % 8) = beatZ12 m := by
  have h : ∀ (a : Fin 3) (s : ℕ), rotZ2 a (s * (m a % 8)) = rotZ2 a (s * m a) := by
    intro a s
    have : (s : ℤ) * (m a % 8) % 8 = s * m a % 8 := by
      rw [Int.mul_emod, Int.emod_emod_of_dvd _ (by norm_num : (8 : ℤ) ∣ 8), ← Int.mul_emod]
    simp only [rotZ2, ← cs2_mod ((s : ℤ) * (m a % 8)), ← cs2_mod ((s : ℤ) * m a), this]
  simp only [beatZ12, h]

/-- What the kernel checks at a residue: when the three components share a parity the
    model's scalar part is `±2^15` (on the cone), otherwise it is `0` (a half-turn). -/
def ResOK (x : ℤ√2) (a b c : Fin 8) : Prop :=
  ((a : ℕ) % 2 = (b : ℕ) % 2 ∧ (b : ℕ) % 2 = (c : ℕ) % 2 ∧ (x = ⟨32768, 0⟩ ∨ x = ⟨-32768, 0⟩)) ∨
  (¬((a : ℕ) % 2 = (b : ℕ) % 2 ∧ (b : ℕ) % 2 = (c : ℕ) % 2) ∧ x = 0)

instance (x : ℤ√2) (a b c : Fin 8) : Decidable (ResOK x a b c) := by
  unfold ResOK; infer_instance

/-! The kernel's check at the `8³` residues, one first component at a time. -/

theorem res12_0 : ∀ b c : Fin 8, ResOK (beatZ12 ![((0 : Fin 8) : ℤ), b, c]).r 0 b c := by decide +kernel
theorem res12_1 : ∀ b c : Fin 8, ResOK (beatZ12 ![((1 : Fin 8) : ℤ), b, c]).r 1 b c := by decide +kernel
theorem res12_2 : ∀ b c : Fin 8, ResOK (beatZ12 ![((2 : Fin 8) : ℤ), b, c]).r 2 b c := by decide +kernel
theorem res12_3 : ∀ b c : Fin 8, ResOK (beatZ12 ![((3 : Fin 8) : ℤ), b, c]).r 3 b c := by decide +kernel
theorem res12_4 : ∀ b c : Fin 8, ResOK (beatZ12 ![((4 : Fin 8) : ℤ), b, c]).r 4 b c := by decide +kernel
theorem res12_5 : ∀ b c : Fin 8, ResOK (beatZ12 ![((5 : Fin 8) : ℤ), b, c]).r 5 b c := by decide +kernel
theorem res12_6 : ∀ b c : Fin 8, ResOK (beatZ12 ![((6 : Fin 8) : ℤ), b, c]).r 6 b c := by decide +kernel
theorem res12_7 : ∀ b c : Fin 8, ResOK (beatZ12 ![((7 : Fin 8) : ℤ), b, c]).r 7 b c := by decide +kernel

theorem res12 (a b c : Fin 8) : ResOK (beatZ12 ![(a : ℤ), b, c]).r a b c := by
  fin_cases a
  · exact res12_0 b c
  · exact res12_1 b c
  · exact res12_2 b c
  · exact res12_3 b c
  · exact res12_4 b c
  · exact res12_5 b c
  · exact res12_6 b c
  · exact res12_7 b c

/-- The residue of an integer mod 8, in `Fin 8`. -/
def fin8 (n : ℤ) : Fin 8 := ⟨(n % 8).toNat, by omega⟩

theorem fin8_val (n : ℤ) : (((fin8 n : ℕ) : ℤ)) = n % 8 := by
  simp only [fin8]
  omega

theorem residue_vec (m : Fin 3 → ℤ) :
    (fun a => m a % 8) = fun a => (![((fin8 (m 0) : ℕ) : ℤ), ((fin8 (m 1) : ℕ) : ℤ),
      ((fin8 (m 2) : ℕ) : ℤ)] a) := by
  funext a
  fin_cases a <;> simp [fin8_val]

theorem re_model (m : Fin 3 → ℤ) :
    (beatVC (grid 12 m)).re = (1 / 2 : ℝ) ^ 15 * f2 (beatZ12 m).r := by
  rw [beat_model]
  simp [toH]

/-- The three components share a parity. -/
def SameParity (m : Fin 3 → ℤ) : Prop := m 0 % 2 = m 1 % 2 ∧ m 1 % 2 = m 2 % 2

theorem model_res (m : Fin 3 → ℤ) :
    ResOK (beatZ12 m).r (fin8 (m 0)) (fin8 (m 1)) (fin8 (m 2)) := by
  rw [← beatZ12_mod m, residue_vec]
  exact res12 (fin8 (m 0)) (fin8 (m 1)) (fin8 (m 2))

theorem sameParity_iff (m : Fin 3 → ℤ) :
    SameParity m ↔ ((fin8 (m 0) : ℕ) % 2 = (fin8 (m 1) : ℕ) % 2 ∧
      (fin8 (m 1) : ℕ) % 2 = (fin8 (m 2) : ℕ) % 2) := by
  simp only [SameParity, fin8]
  omega

/-- **At `L = 12` every beat is a half-turn or on the cone**, and which one is read off the
    point: at `k = 2 π m / 12`, `m ∈ ℤ³`, the V-C beat's scalar part is `±1` when the three
    components of `m` share a parity, and `0` when they do not. -/
theorem beatVC_L12 (m : Fin 3 → ℤ) :
    (SameParity m ∧ ((beatVC (grid 12 m)).re = 1 ∨ (beatVC (grid 12 m)).re = -1)) ∨
    (¬SameParity m ∧ (beatVC (grid 12 m)).re = 0) := by
  rw [re_model, sameParity_iff]
  rcases model_res m with ⟨h1, h2, h | h⟩ | ⟨h1, h⟩
  · left; refine ⟨⟨h1, h2⟩, Or.inl ?_⟩; rw [h, f2_apply]; norm_num
  · left; refine ⟨⟨h1, h2⟩, Or.inr ?_⟩; rw [h, f2_apply]; norm_num
  · right; refine ⟨h1, ?_⟩; rw [h, f2_apply]; simp

/-- At `L = 12` the scalar part is `0`, `1` or `-1` at every point. -/
theorem beatVC_L12_q0 (m : Fin 3 → ℤ) :
    (beatVC (grid 12 m)).re = 0 ∨ (beatVC (grid 12 m)).re = 1 ∨
      (beatVC (grid 12 m)).re = -1 := by
  rcases beatVC_L12 m with ⟨_, h | h⟩ | ⟨_, h⟩
  · exact Or.inr (Or.inl h)
  · exact Or.inr (Or.inr h)
  · exact Or.inl h

/-- **At `L = 12` a half-turn is a half-turn at every copy** `m + j (1, 1, 1)`: the shift moves
    the three components together and keeps whether they share a parity. -/
theorem beatVC_L12_copies (m : Fin 3 → ℤ) (h : (beatVC (grid 12 m)).re = 0) (j : ℤ) :
    (beatVC (grid 12 (fun a => m a + j))).re = 0 := by
  have hn : ¬SameParity m := by
    rcases beatVC_L12 m with ⟨_, h' | h'⟩ | ⟨hs, _⟩
    · rw [h] at h'; norm_num at h'
    · rw [h] at h'; norm_num at h'
    · exact hs
  have hn' : ¬SameParity (fun a => m a + j) := by
    simp only [SameParity] at hn ⊢
    omega
  rcases beatVC_L12 (fun a => m a + j) with ⟨hs, _⟩ | ⟨_, h'⟩
  · exact absurd hs hn'
  · exact h'

/-- **On the `L = 12` grid every block of a half-turn mode is a half-turn**: the beat at every
    copy squares to `-1` and its adjoint is its negative. -/
theorem block_L12 (m : Fin 3 → ℤ) (h : (beatVC (grid 12 m)).re = 0) (j : ℤ) :
    beatVC (grid 12 (fun a => m a + j)) * beatVC (grid 12 (fun a => m a + j)) = -1 ∧
    star (beatVC (grid 12 (fun a => m a + j))) = -beatVC (grid 12 (fun a => m a + j)) :=
  half_turn _ (beat_unit _) (beatVC_L12_copies m h j)

/-! ## `L = 12`: the beat repeats every two cells along the diagonal at a half-turn -/

/-- What the kernel checks at a residue: either the three components share a parity, or the
    model beat two cells further along `(1, 1, 1)` is the same. -/
def PerOK (a b c : Fin 8) : Prop :=
  ((a : ℕ) % 2 = (b : ℕ) % 2 ∧ (b : ℕ) % 2 = (c : ℕ) % 2) ∨
  beatZ12 ![(a : ℤ) + 2, (b : ℤ) + 2, (c : ℤ) + 2] = beatZ12 ![(a : ℤ), b, c]

noncomputable instance (a b c : Fin 8) : Decidable (PerOK a b c) := by
  unfold PerOK; infer_instance

theorem per12_0 : ∀ b c : Fin 8, PerOK 0 b c := by decide +kernel
theorem per12_1 : ∀ b c : Fin 8, PerOK 1 b c := by decide +kernel
theorem per12_2 : ∀ b c : Fin 8, PerOK 2 b c := by decide +kernel
theorem per12_3 : ∀ b c : Fin 8, PerOK 3 b c := by decide +kernel
theorem per12_4 : ∀ b c : Fin 8, PerOK 4 b c := by decide +kernel
theorem per12_5 : ∀ b c : Fin 8, PerOK 5 b c := by decide +kernel
theorem per12_6 : ∀ b c : Fin 8, PerOK 6 b c := by decide +kernel
theorem per12_7 : ∀ b c : Fin 8, PerOK 7 b c := by decide +kernel

theorem per12 (a b c : Fin 8) : PerOK a b c := by
  fin_cases a
  · exact per12_0 b c
  · exact per12_1 b c
  · exact per12_2 b c
  · exact per12_3 b c
  · exact per12_4 b c
  · exact per12_5 b c
  · exact per12_6 b c
  · exact per12_7 b c

theorem sameParity_shift (m : Fin 3 → ℤ) (j : ℤ) :
    SameParity (fun i => m i + j) ↔ SameParity m := by
  simp only [SameParity]
  omega

theorem beatZ12_period (m : Fin 3 → ℤ) (h : ¬SameParity m) :
    beatZ12 (fun i => m i + 2) = beatZ12 m := by
  have hp := per12 (fin8 (m 0)) (fin8 (m 1)) (fin8 (m 2))
  rw [sameParity_iff] at h
  rcases hp with hp | hp
  · exact absurd hp h
  set v : Fin 3 → ℤ := ![((fin8 (m 0) : ℕ) : ℤ) + 2, ((fin8 (m 1) : ℕ) : ℤ) + 2,
    ((fin8 (m 2) : ℕ) : ℤ) + 2] with hv
  have e1 : beatZ12 (fun i => m i + 2) = beatZ12 v := by
    rw [← beatZ12_mod (fun i => m i + 2), ← beatZ12_mod v]
    congr 1
    funext i
    have h0 := fin8_val (m 0)
    have h1 := fin8_val (m 1)
    have h2 := fin8_val (m 2)
    fin_cases i <;> simp [hv] <;> omega
  rw [e1, hp, ← beatZ12_mod m, residue_vec]

/-- **At `L = 12` the beat at a half-turn repeats two cells along the diagonal.** -/
theorem beatVC_L12_period (m : Fin 3 → ℤ) (h : ¬SameParity m) :
    beatVC (grid 12 (fun i => m i + 2)) = beatVC (grid 12 m) := by
  rw [beat_model, beat_model, beatZ12_period m h]

theorem beatVC_L12_period_nat (m : Fin 3 → ℤ) (h : ¬SameParity m) (n : ℕ) :
    beatVC (grid 12 (fun i => m i + 2 * n)) = beatVC (grid 12 m) := by
  induction n with
  | zero => simp
  | succ n ih =>
    have hn : ¬SameParity (fun i => m i + 2 * n) := by rwa [sameParity_shift]
    have e : (fun i => m i + 2 * ((n + 1 : ℕ) : ℤ)) = fun i => (m i + 2 * n) + 2 := by
      funext i; push_cast; ring
    rw [e, beatVC_L12_period _ hn, ih]

/-- **The copy reflection.** At `L = 12`, at a half-turn, the beat at copy `-j` is the beat at
    copy `j`. -/
theorem beatVC_L12_reflect (m : Fin 3 → ℤ) (h : ¬SameParity m) (j : ℤ) :
    beatVC (grid 12 (fun i => m i - j)) = beatVC (grid 12 (fun i => m i + j)) := by
  obtain ⟨n, rfl | rfl⟩ := Int.eq_nat_or_neg j
  · have h' : ¬SameParity (fun i => m i - n) := by
      rw [show (fun i => m i - (n : ℤ)) = fun i => m i + -(n : ℤ) by funext i; ring,
        sameParity_shift]; exact h
    rw [show (fun i => m i + (n : ℤ)) = fun i => (m i - n) + 2 * n by funext i; ring,
      beatVC_L12_period_nat _ h' n]
  · have h' : ¬SameParity (fun i => m i + -(n : ℤ)) := by rwa [sameParity_shift]
    rw [show (fun i => m i - -(n : ℤ)) = fun i => (m i + -(n : ℤ)) + 2 * n by funext i; ring,
      beatVC_L12_period_nat _ h' n]

/-- The walk on a field of spinors over the copies: at copy `j` the beat at `m + j (1, 1, 1)`,
    acting on the left (spinors as quaternions). -/
noncomputable def walkCopies (m : Fin 3 → ℤ) (x : ℤ → ℍ[ℝ]) (j : ℤ) : ℍ[ℝ] :=
  beatVC (grid 12 (fun i => m i + j)) * x j

/-- The copy reflection `j ↦ -j`. -/
def reflect {α : Type*} (x : ℤ → α) (j : ℤ) : α := x (-j)

/-- **The copy reflection commutes with the walk** at every half-turn of the `L = 12` grid. -/
theorem walk_reflect (m : Fin 3 → ℤ) (h : ¬SameParity m) (x : ℤ → ℍ[ℝ]) :
    walkCopies m (reflect x) = reflect (walkCopies m x) := by
  funext j
  simp only [walkCopies, reflect]
  rw [show (fun i => m i + -j) = fun i => m i - j by funext i; ring, beatVC_L12_reflect m h j]

/-- **The copy reflection takes the plane `σ` to the plane `-σ`**:
    `φ_σ(-j) = φ_{-σ}(j)` for `φ_σ(j) = e^{-i π j σ / L}`. -/
theorem plane_reflect (L : ℝ) (σ j : ℤ) :
    Complex.exp (-(π * ((-j : ℤ) : ℂ) * σ / L) * Complex.I) =
      Complex.exp (-(π * (j : ℂ) * ((-σ : ℤ) : ℂ) / L) * Complex.I) := by
  congr 1
  push_cast
  ring

/-- The class start, one spinor on the copies `0`, `8`, `16` of the twenty-four, is fixed by
    the reflection: `-8 ≡ 16` and `-16 ≡ 8` mod 24. -/
theorem copies_reflect (r : ℤ) : (-(8 * r)) % 24 = (8 * ((-r) % 3)) % 24 := by
  omega

/-! ## `L = 9`: a point that is neither -/

/-- `√3` read in `ℝ`. -/
noncomputable def f3 : ℤ√3 →+* ℝ :=
  Zsqrtd.lift ⟨Real.sqrt 3, by rw [Real.mul_self_sqrt (by norm_num)]; norm_num⟩

theorem f3_apply (z : ℤ√3) : f3 z = z.re + z.im * Real.sqrt 3 := by
  simp [f3]

/-- Twice the cosine and sine of `0`, `π / 3` and `2 π / 3`. -/
def cs3 (n : ℕ) : ℤ√3 × ℤ√3 :=
  match n with
  | 0 => (⟨2, 0⟩, ⟨0, 0⟩)
  | 1 => (⟨1, 0⟩, ⟨0, 1⟩)
  | _ => (⟨-1, 0⟩, ⟨0, 1⟩)

/-- Twice the turn about `a` by `π n / 3`, `n ≤ 2`, in the model. -/
noncomputable def rotZ3 (a : Fin 3) (n : ℕ) : Q 3 :=
  ⟨(cs3 n).1, if a = 0 then (cs3 n).2 else 0, if a = 1 then (cs3 n).2 else 0,
    if a = 2 then (cs3 n).2 else 0⟩

theorem cs3_real (n : ℕ) (hn : n ≤ 2) :
    cos (π * n / 3) = f3 (cs3 n).1 / 2 ∧ sin (π * n / 3) = f3 (cs3 n).2 / 2 := by
  rcases (show n = 0 ∨ n = 1 ∨ n = 2 by omega) with rfl | rfl | rfl
  · refine ⟨?_, ?_⟩ <;> simp [cs3, f3_apply]
  · rw [show π * ((1 : ℕ) : ℝ) / 3 = π / 3 by push_cast; ring, cos_pi_div_three,
      sin_pi_div_three]
    refine ⟨?_, ?_⟩ <;> simp [cs3, f3_apply]
  · rw [show π * ((2 : ℕ) : ℝ) / 3 = π - π / 3 by push_cast; ring, cos_pi_sub, sin_pi_sub,
      cos_pi_div_three, sin_pi_div_three]
    refine ⟨?_, ?_⟩ <;> simp [cs3, f3_apply]; ring

theorem rotZ3_real (a : Fin 3) (n : ℕ) (hn : n ≤ 2) :
    rot a (π * n / 3) = (1 / 2 : ℝ) • toH f3 (rotZ3 a n) := by
  obtain ⟨hc, hs⟩ := cs3_real n hn
  ext <;> fin_cases a <;> simp [rot, rotZ3, toH, hc, hs] <;> ring

/-- The point `m = (0, 1, 1)`. -/
def m9 : Fin 3 → ℤ := ![0, 1, 1]

/-- The V-C beat at `L = 9`, `m = (0, 1, 1)`, in the model. -/
noncomputable def beatZ9 : Q 3 := walkZ (fun t => rotZ3 t.1 (t.2 * (m9 t.1).toNat)) subs Q.one

theorem beatZ9_re : beatZ9.r = ⟨5120, 0⟩ := by decide +kernel

/-- **At `L = 9` the point `m = (0, 1, 1)` is neither a half-turn nor on the cone**: its
    scalar part is `5/32`. -/
theorem beatVC_L9 : (beatVC (grid 9 m9)).re = 5 / 32 := by
  have h1 : beatVC (grid 9 m9) =
      walkH subs (fun a => π * ((m9 a).toNat : ℕ) / 3) ((1 : ℝ) • toH f3 Q.one) := by
    rw [toH_one, one_smul, beatVC]
    unfold grid
    congr 1
    funext a
    fin_cases a <;> simp [m9] <;> ring
  rw [h1, walk_model f3 (fun t => rotZ3 t.1 (t.2 * (m9 t.1).toNat))]
  · rw [show walkZ (fun t => rotZ3 t.1 (t.2 * (m9 t.1).toNat)) subs Q.one = beatZ9 from rfl]
    simp [toH, beatZ9_re, f3_apply, subs]
    norm_num
  · intro t ht
    have hle : t.2 * (m9 t.1).toNat ≤ 2 := by
      simp only [subs, List.mem_cons, List.mem_singleton, List.not_mem_nil, or_false] at ht
      rcases ht with h | h | h | h | h | h | h | h | h | h | h | h | h | h | h <;>
        subst h <;> decide
    rw [← rotZ3_real _ _ hle]
    congr 1
    push_cast
    ring

/-! ## The read order through the walk's adjoint -/

section Adjoint

variable {V : Type*} {P : Type*}

/-- The run of a schedule, first plane first. -/
def run (step : P → V → V) : List P → V → V
  | [], x => x
  | p :: s, x => run step s (step p x)

theorem run_append (step : P → V → V) (s t : List P) (x : V) :
    run step (s ++ t) x = run step t (run step s x) := by
  induction s generalizing x with
  | nil => rfl
  | cons p s ih => exact ih _

/-- One beat, read `A` then read `B` on plane `p`, then the walk `W`. -/
def beatAB (A B : P → V → V) (W : V → V) (p : P) (x : V) : V := W (B p (A p x))

/-- One beat, read `B` then read `A` on plane `p`, then the walk `W`. -/
def beatBA (A B : P → V → V) (W : V → V) (p : P) (x : V) : V := W (A p (B p x))

variable [NormedAddCommGroup V] [InnerProductSpace ℝ V]

open scoped RealInnerProductSpace

/-- The adjoint of a run is the run of the adjoints along the reversed schedule. -/
theorem run_adjoint (step adj : P → V → V) (h : ∀ p x y, ⟪step p x, y⟫ = ⟪x, adj p y⟫)
    (s : List P) (x y : V) : ⟪run step s x, y⟫ = ⟪x, run adj s.reverse y⟫ := by
  induction s generalizing x y with
  | nil => rfl
  | cons p s ih =>
    simp only [run, List.reverse_cons]
    rw [ih, h, run_append]
    rfl

/-- **The adjoint identity.** For read channels `A`, `B` that are their own adjoints, a walk
    channel `W` with adjoint `W'`, and a start `ρ` that `W` and `W'` both fix, the fidelity of
    the order `A, B` along `s` with `W` equals that of the order `B, A` along the reversed
    schedule with `W'`. -/
theorem fidelity_adjoint (A B : P → V → V) (W W' : V → V)
    (hA : ∀ p x y, ⟪A p x, y⟫ = ⟪x, A p y⟫) (hB : ∀ p x y, ⟪B p x, y⟫ = ⟪x, B p y⟫)
    (hW : ∀ x y, ⟪W x, y⟫ = ⟪x, W' y⟫) (ρ : V) (hρ : W ρ = ρ) (hρ' : W' ρ = ρ) (s : List P) :
    ⟪ρ, run (beatAB A B W) s ρ⟫ = ⟪ρ, run (beatBA A B W') s.reverse ρ⟫ := by
  set adj : P → V → V := fun p y => A p (B p (W' y)) with hadj
  have hstep : ∀ p x y, ⟪beatAB A B W p x, y⟫ = ⟪x, adj p y⟫ := by
    intro p x y
    simp only [beatAB, hadj]
    rw [hW, hB, hA]
  have hshift : ∀ (l : List P) (x : V), run (beatBA A B W') l (W' x) = W' (run adj l x) := by
    intro l
    induction l with
    | nil => intro x; rfl
    | cons p l ih => intro x; exact ih _
  have e1 : ⟪ρ, run (beatBA A B W') s.reverse ρ⟫ = ⟪ρ, run adj s.reverse ρ⟫ := by
    rw [show run (beatBA A B W') s.reverse ρ = run (beatBA A B W') s.reverse (W' ρ) by rw [hρ'],
      hshift, ← hW, hρ]
  rw [e1, real_inner_comm (run (beatAB A B W) s ρ) ρ, run_adjoint _ adj hstep]

/-- **`U† = -U` makes the walk channel its own adjoint**: conjugating by `U` is conjugating by
    `U†`. -/
theorem conj_neg_adjoint {R : Type*} [Ring R] [StarRing R] (U ρ : R) (h : star U = -U) :
    U * ρ * star U = star U * ρ * star (star U) := by
  rw [star_star, h]
  noncomm_ring

/-- **Order-blind on the reversed schedule.** When the walk channel is its own adjoint,
    the order `A, B` along `s` gives the fidelity of the order `B, A` along `rev s`. -/
theorem order_blind_reversed (A B : P → V → V) (W : V → V)
    (hA : ∀ p x y, ⟪A p x, y⟫ = ⟪x, A p y⟫) (hB : ∀ p x y, ⟪B p x, y⟫ = ⟪x, B p y⟫)
    (hW : ∀ x y, ⟪W x, y⟫ = ⟪x, W y⟫) (ρ : V) (hρ : W ρ = ρ) (s : List P) :
    ⟪ρ, run (beatAB A B W) s ρ⟫ = ⟪ρ, run (beatBA A B W) s.reverse ρ⟫ :=
  fidelity_adjoint A B W W hA hB hW ρ hρ hρ s

/-- **Order-blind on a static schedule.** On one plane held for `n` beats, with the walk
    channel its own adjoint, the two read orders give the same fidelity. -/
theorem order_blind_static (A B : P → V → V) (W : V → V)
    (hA : ∀ p x y, ⟪A p x, y⟫ = ⟪x, A p y⟫) (hB : ∀ p x y, ⟪B p x, y⟫ = ⟪x, B p y⟫)
    (hW : ∀ x y, ⟪W x, y⟫ = ⟪x, W y⟫) (ρ : V) (hρ : W ρ = ρ) (p : P) (n : ℕ) :
    ⟪ρ, run (beatAB A B W) (List.replicate n p) ρ⟫ =
      ⟪ρ, run (beatBA A B W) (List.replicate n p) ρ⟫ := by
  rw [order_blind_reversed A B W hA hB hW ρ hρ, List.reverse_replicate]

/-- **A symmetry of the schedule.** A map `S` that keeps the inner product, fixes the start and
    carries each beat on plane `p` to the beat on plane `neg p` gives the same fidelity along
    `s` and along `s` with every plane sent through `neg`. -/
theorem fidelity_symmetry (step : P → V → V) (S : V → V) (neg : P → P)
    (hS : ∀ x y, ⟪S x, S y⟫ = ⟪x, y⟫) (hcomm : ∀ p x, S (step p x) = step (neg p) (S x))
    (ρ : V) (hρ : S ρ = ρ) (s : List P) :
    ⟪ρ, run step s ρ⟫ = ⟪ρ, run step (s.map neg) ρ⟫ := by
  have key : ∀ (l : List P) (x : V), S (run step l x) = run step (l.map neg) (S x) := by
    intro l
    induction l with
    | nil => intro x; rfl
    | cons p l ih => intro x; simp only [run, List.map_cons]; rw [ih, hcomm]
  calc ⟪ρ, run step s ρ⟫ = ⟪S ρ, S (run step s ρ)⟫ := (hS _ _).symm
    _ = ⟪ρ, run step (s.map neg) ρ⟫ := by rw [key, hρ]

end Adjoint

/-- **Conjugation carries a Kraus term.** In any ring with a star, if `R K = K' R` then
    conjugating `K ρ K†` by `R` gives `K'` acting on the conjugated `ρ`. -/
theorem kraus_conj {R : Type*} [Ring R] [StarRing R] (G K K' ρ : R) (h : G * K = K' * G) :
    G * (K * ρ * star K) * star G = K' * (G * ρ * star G) * star K' := by
  have hs : star K * star G = star G * star K' := by
    rw [← star_mul, h, star_mul]
  calc G * (K * ρ * star K) * star G = (G * K) * ρ * (star K * star G) := by noncomm_ring
    _ = (K' * G) * ρ * (star G * star K') := by rw [h, hs]
    _ = K' * (G * ρ * star G) * star K' := by noncomm_ring

/-! ## Concrete 48-dimensional block model at `L = 12` and N as one theorem -/

section Block48

open Matrix
open scoped RealInnerProductSpace

/-- The 48-dimensional block index at `L = 12`: `24` copies (`Fin 24`) × `2` spin components (`Fin 2`). -/
abbrev Idx48 := Fin 24 × Fin 2

/-- Operators and density matrices on the 48-dimensional block `ℂ⁴⁸`. -/
abbrev Mat48 := Matrix Idx48 Idx48 ℂ

/-- The real Hilbert-Schmidt space of `48 × 48` complex matrices, carrying `[InnerProductSpace ℝ]`. -/
abbrev HS48 := PiLp 2 (fun _ : Idx48 × Idx48 => ℂ)

/-- Embed a `48 × 48` complex matrix into `HS48`. -/
noncomputable def toHS48 (X : Mat48) : HS48 :=
  (WithLp.equiv 2 (Idx48 × Idx48 → ℂ)).symm (fun p => X p.1 p.2)

/-- Extract a `48 × 48` complex matrix from `HS48`. -/
noncomputable def fromHS48 (x : HS48) : Mat48 :=
  Matrix.of fun a b => (WithLp.equiv 2 (Idx48 × Idx48 → ℂ)) x (a, b)

theorem fromHS48_toHS48 (X : Mat48) : fromHS48 (toHS48 X) = X := by
  ext a b; rfl

theorem toHS48_fromHS48 (x : HS48) : toHS48 (fromHS48 x) = x := by
  apply (WithLp.equiv 2 (Idx48 × Idx48 → ℂ)).injective
  funext ⟨a, b⟩; rfl

/-- The real inner product on `HS48` is the real Hilbert-Schmidt trace `Re Tr(X† Y)`. -/
theorem inner_toHS48 (X Y : Mat48) :
    ⟪toHS48 X, toHS48 Y⟫ = (Matrix.trace (Xᴴ * Y)).re := by
  rw [PiLp.inner_apply, Fintype.sum_prod_type]
  simp only [Matrix.trace, Matrix.diag, Matrix.mul_apply, Matrix.conjTranspose_apply,
    Complex.re_sum, toHS48]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
  rw [Complex.inner, Complex.star_def, mul_comm]
  rfl

/-- Embed a quaternion `q ∈ ℍ[ℝ]` into `M₂(ℂ)` as `q₀ I - i (q₁ σ_x + q₂ σ_y + q₃ σ_z)`. -/
noncomputable def quatToSU2 (q : ℍ[ℝ]) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    if i = 0 then
      if j = 0 then (q.re : ℂ) - (q.imK : ℂ) * Complex.I
      else -(q.imJ : ℂ) - (q.imI : ℂ) * Complex.I
    else
      if j = 0 then (q.imJ : ℂ) - (q.imI : ℂ) * Complex.I
      else (q.re : ℂ) + (q.imK : ℂ) * Complex.I

/-- The 48-dimensional walk unitary at `L = 12` for base momentum `m : Fin 3 → ℤ`:
    block-diagonal over the 24 copies `j : Fin 24`, with block `quatToSU2 (beatVC (grid 12 (m + j)))`. -/
noncomputable def walkMat (m : Fin 3 → ℤ) : Mat48 :=
  Matrix.of fun a b =>
    if a.1 = b.1 then quatToSU2 (beatVC (grid 12 (fun i => m i + (a.1.val : ℤ)))) a.2 b.2 else 0

/-- The walk channel on `48 × 48` density matrices: `ρ ↦ U ρ U†`. -/
noncomputable def walkChan (m : Fin 3 → ℤ) (ρ : Mat48) : Mat48 :=
  walkMat m * ρ * (walkMat m)ᴴ

/-- The 48-dimensional copy reflection unitary `R`: `|j, s⟩ ↦ |-j, s⟩` on `Fin 24 × Fin 2`. -/
def reflMat : Mat48 :=
  Matrix.of fun a b => if b.1 = -a.1 ∧ b.2 = a.2 then 1 else 0

theorem reflMat_conjTranspose : reflMatᴴ = reflMat := by
  ext ⟨j, s⟩ ⟨j', s'⟩
  have hj : j = -j' ↔ j' = -j := by
    constructor <;> intro h <;> rw [h, neg_neg]
  have hs : s = s' ↔ s' = s := eq_comm
  simp only [Matrix.conjTranspose_apply, reflMat, Matrix.of_apply, hj, hs]
  split_ifs <;> simp

theorem reflMat_mul_apply (X : Mat48) (j j' : Fin 24) (s s' : Fin 2) :
    (reflMat * X) (j, s) (j', s') = X (-j, s) (j', s') := by
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  rw [Finset.sum_eq_single (-j)]
  · rw [Finset.sum_eq_single s]
    · simp [reflMat]
    · intro t _ ht; simp [reflMat, ht]
    · intro h; exact absurd (Finset.mem_univ s) h
  · intro k _ hk
    refine Finset.sum_eq_zero fun t _ => ?_
    simp [reflMat, hk]
  · intro h; exact absurd (Finset.mem_univ (-j)) h

theorem mul_reflMat_apply (X : Mat48) (j j' : Fin 24) (s s' : Fin 2) :
    (X * reflMat) (j, s) (j', s') = X (j, s) (-j', s') := by
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  rw [Finset.sum_eq_single (-j')]
  · rw [Finset.sum_eq_single s']
    · simp [reflMat]
    · intro t _ ht; simp [reflMat, Ne.symm ht]
    · intro h; exact absurd (Finset.mem_univ s') h
  · intro k _ hk
    refine Finset.sum_eq_zero fun t _ => ?_
    have hne : j' ≠ -k := fun h => hk (by rw [h, neg_neg])
    simp [reflMat, hne]
  · intro h; exact absurd (Finset.mem_univ (-j')) h

/-- Conjugation by the 48-dimensional copy reflection `R`: `ρ ↦ R ρ R†`. -/
noncomputable def reflConj (ρ : Mat48) : Mat48 := reflMat * ρ * reflMatᴴ

theorem reflConj_apply (ρ : Mat48) (j j' : Fin 24) (s s' : Fin 2) :
    reflConj ρ (j, s) (j', s') = ρ (-j, s) (-j', s') := by
  rw [reflConj, reflMat_conjTranspose, mul_reflMat_apply, reflMat_mul_apply]

private theorem fin24_neg_val : ∀ j : Fin 24, j.val ≠ 0 → (-j : Fin 24).val = 24 - j.val := by
  decide

/-- At a half-turn of `L = 12`, the beat at copy `(-j : Fin 24)` equals the beat at copy `j`. -/
theorem beatVC_L12_fin24_neg (m : Fin 3 → ℤ) (hm : ¬SameParity m) (j : Fin 24) :
    beatVC (grid 12 (fun i => m i + ((-j : Fin 24).val : ℤ))) =
      beatVC (grid 12 (fun i => m i + (j.val : ℤ))) := by
  by_cases hj : j.val = 0
  · have hj0 : j = 0 := Fin.ext hj
    subst hj0; simp
  · have hneg : ((-j : Fin 24).val : ℤ) = 24 - (j.val : ℤ) := by
      have hv := fin24_neg_val j hj
      omega
    rw [hneg]
    have h1 : beatVC (grid 12 (fun i => m i + (24 - (j.val : ℤ)))) =
        beatVC (grid 12 (fun i => m i - (j.val : ℤ))) := by
      have hm' : ¬SameParity (fun i => m i - (j.val : ℤ)) := by
        rw [show (fun i => m i - (j.val : ℤ)) = fun i => m i + -(j.val : ℤ) by funext i; ring,
          sameParity_shift]
        exact hm
      have heq : (fun i => m i + (24 - (j.val : ℤ))) =
          fun i => (m i - (j.val : ℤ)) + 2 * ((12 : ℕ) : ℤ) := by
        funext i; push_cast; ring
      rw [heq, beatVC_L12_period_nat _ hm' 12]
    rw [h1, beatVC_L12_reflect m hm (j.val : ℤ)]

/-- **The 48-dimensional copy reflection commutes with the walk unitary** at every half-turn of `L = 12`. -/
theorem reflMat_comm_walkMat (m : Fin 3 → ℤ) (hm : ¬SameParity m) :
    reflMat * walkMat m = walkMat m * reflMat := by
  ext ⟨j, s⟩ ⟨j', s'⟩
  rw [reflMat_mul_apply, mul_reflMat_apply]
  have heq : (-j = j') ↔ (j = -j') := by
    constructor
    · intro h; rw [← neg_neg j, h]
    · intro h; rw [h, neg_neg]
  simp only [walkMat, Matrix.of_apply, heq, beatVC_L12_fin24_neg m hm j]

/-- Conjugation by `R` commutes with the 48-dimensional walk channel at every half-turn of `L = 12`. -/
theorem reflConj_walkChan (m : Fin 3 → ℤ) (hm : ¬SameParity m) (ρ : Mat48) :
    reflConj (walkChan m ρ) = walkChan m (reflConj ρ) := by
  unfold reflConj walkChan
  rw [← Matrix.star_eq_conjTranspose, ← Matrix.star_eq_conjTranspose]
  exact kraus_conj reflMat (walkMat m) (walkMat m) ρ (reflMat_comm_walkMat m hm)

/-- Plane vector `φ_σ(j) = e^{-i π j σ / 12} / √24` on the 24 copies. -/
noncomputable def planeVec (σ : ℤ) (j : Fin 24) : ℂ :=
  Complex.exp (-(π * (j.val : ℂ) * (σ : ℂ) / 12) * Complex.I) / (Real.sqrt 24 : ℂ)

/-- **The copy reflection on `Fin 24` sends plane `σ` to plane `-σ`**: `φ_σ(-j) = φ_{-σ}(j)`. -/
theorem planeVec_neg (σ : ℤ) (j : Fin 24) : planeVec σ (-j) = planeVec (-σ) j := by
  unfold planeVec
  refine congrArg (· / (Real.sqrt 24 : ℂ)) ?_
  by_cases hj : j.val = 0
  · have hj0 : j = 0 := Fin.ext hj
    subst hj0; simp
  · have hneg : ((-j : Fin 24).val : ℤ) = 24 - (j.val : ℤ) := by
      have hv := fin24_neg_val j hj
      omega
    have hcast : (((-j : Fin 24).val : ℕ) : ℂ) = 24 - (j.val : ℂ) := by
      exact_mod_cast hneg
    rw [hcast]
    have hexp : -(π * (24 - (j.val : ℂ)) * (σ : ℂ) / 12) * Complex.I =
        -(π * (j.val : ℂ) * ((-σ : ℤ) : ℂ) / 12) * Complex.I + ((-σ : ℤ) : ℂ) * (2 * π * Complex.I) := by
      push_cast; ring
    rw [hexp, Complex.exp_add, Complex.exp_int_mul_two_pi_mul_I, mul_one]

/-- The plane projector `P_σ = |φ_σ⟩⟨φ_σ| ⊗ I₂` on `ℂ⁴⁸`. -/
noncomputable def planeProj (σ : ℤ) : Mat48 :=
  Matrix.of fun a b => if a.2 = b.2 then planeVec σ a.1 * star (planeVec σ b.1) else 0

/-- **The copy reflection conjugates `P_σ` to `P_{-σ}`**: `R P_σ = P_{-σ} R`. -/
theorem reflMat_planeProj (σ : ℤ) : reflMat * planeProj σ = planeProj (-σ) * reflMat := by
  ext ⟨j, s⟩ ⟨j', s'⟩
  rw [reflMat_mul_apply, mul_reflMat_apply]
  simp only [planeProj, Matrix.of_apply, planeVec_neg σ j, planeVec_neg (-σ) j', neg_neg]

/-- A spin operator `I₂₄ ⊗ S_n` on `ℂ⁴⁸`. -/
def spinOp (Sn : Matrix (Fin 2) (Fin 2) ℂ) : Mat48 :=
  Matrix.of fun a b => if a.1 = b.1 then Sn a.2 b.2 else 0

theorem reflMat_comm_spinOp (Sn : Matrix (Fin 2) (Fin 2) ℂ) :
    reflMat * spinOp Sn = spinOp Sn * reflMat := by
  ext ⟨j, s⟩ ⟨j', s'⟩
  rw [reflMat_mul_apply, mul_reflMat_apply]
  have heq : (-j = j') ↔ (j = -j') := by
    constructor
    · intro h; rw [← neg_neg j, h]
    · intro h; rw [h, neg_neg]
  simp only [spinOp, Matrix.of_apply, heq]

/-- First Kraus operator of a read on plane `σ`: `K₀ = I - c P_σ`. -/
noncomputable def readK0 (c : ℝ) (σ : ℤ) : Mat48 :=
  (1 : Mat48) - (c : ℂ) • planeProj σ

/-- Second Kraus operator of a read on plane `σ`: `K₁ = √tp P_σ (I₂₄ ⊗ S_n)`. -/
noncomputable def readK1 (tp : ℝ) (Sn : Matrix (Fin 2) (Fin 2) ℂ) (σ : ℤ) : Mat48 :=
  (Real.sqrt tp : ℂ) • (planeProj σ * spinOp Sn)

/-- The concrete 48-dimensional read channel on plane `σ`:
    `ρ ↦ K₀ ρ K₀† + K₁ ρ K₁†`. -/
noncomputable def readChan (c tp : ℝ) (Sn : Matrix (Fin 2) (Fin 2) ℂ) (σ : ℤ) (ρ : Mat48) : Mat48 :=
  readK0 c σ * ρ * (readK0 c σ)ᴴ + readK1 tp Sn σ * ρ * (readK1 tp Sn σ)ᴴ

theorem reflMat_readK0 (c : ℝ) (σ : ℤ) :
    reflMat * readK0 c σ = readK0 c (-σ) * reflMat := by
  unfold readK0
  simp only [mul_sub, sub_mul, mul_one, one_mul, mul_smul_comm, smul_mul_assoc, reflMat_planeProj]

theorem reflMat_readK1 (tp : ℝ) (Sn : Matrix (Fin 2) (Fin 2) ℂ) (σ : ℤ) :
    reflMat * readK1 tp Sn σ = readK1 tp Sn (-σ) * reflMat := by
  unfold readK1
  simp only [mul_smul_comm, smul_mul_assoc, ← Matrix.mul_assoc, reflMat_planeProj]
  rw [Matrix.mul_assoc (planeProj (-σ)), reflMat_comm_spinOp, Matrix.mul_assoc]

/-- Conjugation by `R` carries `readChan` on plane `σ` to `readChan` on plane `-σ`. -/
theorem reflConj_readChan (c tp : ℝ) (Sn : Matrix (Fin 2) (Fin 2) ℂ) (σ : ℤ) (ρ : Mat48) :
    reflConj (readChan c tp Sn σ ρ) = readChan c tp Sn (-σ) (reflConj ρ) := by
  unfold reflConj readChan
  rw [mul_add, add_mul]
  rw [← Matrix.star_eq_conjTranspose, ← Matrix.star_eq_conjTranspose,
    ← Matrix.star_eq_conjTranspose, ← Matrix.star_eq_conjTranspose,
    ← Matrix.star_eq_conjTranspose]
  rw [kraus_conj reflMat (readK0 c σ) (readK0 c (-σ)) ρ (reflMat_readK0 c σ),
    kraus_conj reflMat (readK1 tp Sn σ) (readK1 tp Sn (-σ)) ρ (reflMat_readK1 tp Sn σ)]

/-- The class start vector on copies `0, 8, 16` with spinor `χ : Fin 2 → ℂ`. -/
noncomputable def classVec (χ : Fin 2 → ℂ) : Idx48 → ℂ :=
  fun a => if a.1 = 0 ∨ a.1 = 8 ∨ a.1 = 16 then χ a.2 / (Real.sqrt 3 : ℂ) else 0

/-- The class start density matrix `|ψ⟩⟨ψ|` on `ℂ⁴⁸`. -/
noncomputable def classStart (χ : Fin 2 → ℂ) : Mat48 :=
  Matrix.of fun a b => classVec χ a * star (classVec χ b)

private theorem copies0816_neg :
    ∀ j : Fin 24, ((-j = 0 ∨ -j = 8 ∨ -j = 16) ↔ (j = 0 ∨ j = 8 ∨ j = 16)) := by decide

/-- **The copy reflection fixes the class start on copies `0, 8, 16`.** -/
theorem reflConj_classStart (χ : Fin 2 → ℂ) : reflConj (classStart χ) = classStart χ := by
  ext ⟨j, s⟩ ⟨j', s'⟩
  rw [reflConj_apply]
  simp only [classStart, Matrix.of_apply, classVec, copies0816_neg]

/-- Conjugation by `R` preserves the real Hilbert-Schmidt inner product on `HS48`. -/
theorem inner_reflConj (x y : HS48) :
    ⟪toHS48 (reflConj (fromHS48 x)), toHS48 (reflConj (fromHS48 y))⟫ = ⟪x, y⟫ := by
  let e : (Idx48 × Idx48) ≃ (Idx48 × Idx48) :=
    { toFun := fun p => ((-p.1.1, p.1.2), (-p.2.1, p.2.2))
      invFun := fun p => ((-p.1.1, p.1.2), (-p.2.1, p.2.2))
      left_inv := fun ⟨⟨j, s⟩, ⟨j', s'⟩⟩ => by simp
      right_inv := fun ⟨⟨j, s⟩, ⟨j', s'⟩⟩ => by simp }
  simp only [PiLp.inner_apply]
  have hterm : ∀ p : Idx48 × Idx48,
      ⟪toHS48 (reflConj (fromHS48 x)) p, toHS48 (reflConj (fromHS48 y)) p⟫ =
      ⟪x (e p), y (e p)⟫ := by
    rintro ⟨⟨j, s⟩, ⟨j', s'⟩⟩
    change ⟪reflConj (fromHS48 x) (j, s) (j', s'), reflConj (fromHS48 y) (j, s) (j', s')⟫ = _
    rw [reflConj_apply, reflConj_apply]
    rfl
  simp_rw [hterm]
  exact Equiv.sum_comp e (fun p => ⟪x p, y p⟫)

/-- Fidelity of a schedule `s : List ℤ` from start `ρ₀` under one-beat map `step`: `Re Tr(ρ₀† ρ_s)`. -/
noncomputable def fidelity48 (ρ₀ : Mat48) (step : ℤ → Mat48 → Mat48) (s : List ℤ) : ℝ :=
  (Matrix.trace (ρ₀ᴴ * run step s ρ₀)).re

/-- **N as one theorem on the concrete 48-dimensional block at `L = 12`**, for either read order.
    At every half-turn mode `m` (`¬SameParity m`), for any two reads `A = readChan cA tpA SnA`
    and `B = readChan cB tpB SnB` on the 48-dimensional block `ℂ²⁴ ⊗ ℂ²`, the class start
    `ρ₀ = classStart χ` on copies `0, 8, 16`, and every plane schedule `s : List ℤ`:
    `F_BA(s) = F_BA(-s)` and `F_AB(s) = F_AB(-s)`.
    Instantiates `fidelity_symmetry` directly with conjugation by the 48-dimensional copy
    reflection `reflMat`. -/
theorem N_L12 (m : Fin 3 → ℤ) (hm : ¬SameParity m)
    (cA tpA cB tpB : ℝ) (SnA SnB : Matrix (Fin 2) (Fin 2) ℂ)
    (χ : Fin 2 → ℂ) (s : List ℤ) :
    let A := readChan cA tpA SnA
    let B := readChan cB tpB SnB
    let W := walkChan m
    let ρ₀ := classStart χ
    fidelity48 ρ₀ (beatBA A B W) s = fidelity48 ρ₀ (beatBA A B W) (s.map (-·)) ∧
    fidelity48 ρ₀ (beatAB A B W) s = fidelity48 ρ₀ (beatAB A B W) (s.map (-·)) := by
  intro A B W ρ₀
  let S : HS48 → HS48 := fun x => toHS48 (reflConj (fromHS48 x))
  have hSρ : S (toHS48 ρ₀) = toHS48 ρ₀ := by
    simp only [S, fromHS48_toHS48, ρ₀, reflConj_classStart]
  have lift_run : ∀ (step : ℤ → Mat48 → Mat48) (l : List ℤ) (X : Mat48),
      run (fun p x => toHS48 (step p (fromHS48 x))) l (toHS48 X) = toHS48 (run step l X) := by
    intro step l
    induction l with
    | nil => intro X; rfl
    | cons p l ih =>
      intro X
      simp only [run, fromHS48_toHS48]
      exact ih (step p X)
  have hfid : ∀ (step : ℤ → Mat48 → Mat48) (l : List ℤ),
      fidelity48 ρ₀ step l =
        ⟪toHS48 ρ₀, run (fun p x => toHS48 (step p (fromHS48 x))) l (toHS48 ρ₀)⟫ := by
    intro step l
    rw [lift_run, inner_toHS48]
    rfl
  constructor
  · rw [hfid (beatBA A B W) s, hfid (beatBA A B W) (s.map (-·))]
    refine fidelity_symmetry (fun p x => toHS48 (beatBA A B W p (fromHS48 x))) S (-·)
      inner_reflConj ?_ (toHS48 ρ₀) hSρ s
    intro p x
    simp only [S, beatBA, fromHS48_toHS48]
    rw [reflConj_walkChan m hm, reflConj_readChan cA tpA SnA, reflConj_readChan cB tpB SnB]
  · rw [hfid (beatAB A B W) s, hfid (beatAB A B W) (s.map (-·))]
    refine fidelity_symmetry (fun p x => toHS48 (beatAB A B W p (fromHS48 x))) S (-·)
      inner_reflConj ?_ (toHS48 ρ₀) hSρ s
    intro p x
    simp only [S, beatAB, fromHS48_toHS48]
    rw [reflConj_walkChan m hm, reflConj_readChan cB tpB SnB, reflConj_readChan cA tpA SnA]

end Block48

end CIRISHolon.OrderBlind
