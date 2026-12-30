/-
CIRISHolon.Paid4: owed items paid in Lean (label pay2_0; the second round's list: the M1 ledger's ABSENT rows DISC-01 to
DISC-04 and the first round's items left not attempted or paid in part).

Every theorem below was built on this worktree (`lake build CIRISHolon.Paid4`, Lean 4.14.0 with the pinned Mathlib). No
`sorry`, no new axiom, no `native_decide`. Every existing statement is taken as true as generated and cited by name; no
existing file is edited.

Every theorem's docstring says: what it pays (item, leg, task), the outcome, what it must NOT assume, whether it speaks of
ONE thing or of the SET (walkers, copies, words, readers together), and where the READER is (kept, fresh, or does not
enter). The three relational misfits of `conformance/gravity/MISFITS.md` (M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT,
M-JOINT-NOT-MEASURED) are answered there.

After each theorem a comment block `PLANTED-FALSE` holds the statement with one number or one direction changed. Those
marked CHECKED were built against this module in a scratch file (`lake env lean`) and the first line of the compiler's
error is recorded.

The item list, outcomes and reasons are at the end of the file (section "The ledger of this file").
-/
import CIRISHolon.Paid0
import CIRISHolon.OrderBlind
import CIRISHolon.DriveProgram
import CIRISHolon.CubeWalk
import CIRISHolon.GaugeGroup

namespace CIRISHolon.Paid4

open CIRISHolon

noncomputable section

section Disc04

open CIRISHolon.StraightLine

/-! ## DISC-04-weight. One axis's score reweighted: the three frames move by `+z, -2z, +z` -/

/-- `Y_r = Σ_j (1 - cos (r k_j))` (paper II, DISC-04). -/
def Y (r : ℝ) (k : Axis → ℝ) : ℝ := ∑ j : Axis, (1 - Real.cos (r * k j))

/-- The turn score of one sub-step with axis `a`'s score multiplied by `1 + ε`. -/
def wturn (ε : ℝ) (a : Axis) (k : Axis → ℝ) (s : SubStep) : ℝ :=
  (if s.axis = a then 1 + ε else 1) * gturn k s

/-- Frame `r`'s weighted score on one copy. -/
def frameScore (ε : ℝ) (a : Axis) (k : Axis → ℝ) (r : Fin 3) : ℝ := ((frame r).map (wturn ε a k)).sum

/-- Frame `r`'s weighted score summed over the three cyclic copies `k`, `σ k`, `σ σ k` (the triple, before dividing). -/
def tripleFrame (ε : ℝ) (a : Axis) (k : Axis → ℝ) (r : Fin 3) : ℝ :=
  frameScore ε a k r + frameScore ε a (sigma k) r + frameScore ε a (sigma (sigma k)) r

/-- The triple's whole weighted score: the three frames together. -/
def tripleTotal (ε : ℝ) (a : Axis) (k : Axis → ℝ) : ℝ :=
  tripleFrame ε a k 0 + tripleFrame ε a k 1 + tripleFrame ε a k 2

/-- Frame `r`'s share of the triple's weighted score. -/
def wshare (ε : ℝ) (a : Axis) (k : Axis → ℝ) (r : Fin 3) : ℝ := tripleFrame ε a k r / tripleTotal ε a k

/-- The shift `z = ε (2 Y_1 - Y_2) / (3 Φ (3 + ε))`. -/
def zShift (ε : ℝ) (k : Axis → ℝ) : ℝ := ε * (2 * Y 1 k - Y 2 k) / (3 * Phi k * (3 + ε))

theorem Phi_eq_Y (k : Axis → ℝ) : Phi k = 4 * Y 1 k + Y 2 k := by
  simp only [Phi, cum, beat_list, Y, Fin.sum_univ_three, gturn, List.take, List.map, List.sum_cons,
    List.sum_nil]
  push_cast
  ring

/-- The axis weight. -/
def wt (ε : ℝ) (a b : Axis) : ℝ := if b = a then 1 + ε else 1

theorem frameScore_zero (ε : ℝ) (a : Axis) (k : Axis → ℝ) :
    frameScore ε a k 0 = 2 * wt ε a 0 * (1 - Real.cos (k 0)) + 2 * wt ε a 1 * (1 - Real.cos (k 1))
      + wt ε a 2 * (1 - Real.cos (2 * k 2)) := by
  simp only [frameScore, frame_zero, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, wturn, gturn, wt]
  push_cast; ring

theorem frameScore_one (ε : ℝ) (a : Axis) (k : Axis → ℝ) :
    frameScore ε a k 1 = 2 * wt ε a 1 * (1 - Real.cos (k 1)) + 2 * wt ε a 2 * (1 - Real.cos (k 2))
      + wt ε a 0 * (1 - Real.cos (2 * k 0)) := by
  simp only [frameScore, frame_one, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, wturn, gturn, wt]
  push_cast; ring

theorem frameScore_two (ε : ℝ) (a : Axis) (k : Axis → ℝ) :
    frameScore ε a k 2 = 2 * wt ε a 2 * (1 - Real.cos (k 2)) + 2 * wt ε a 0 * (1 - Real.cos (k 0))
      + wt ε a 1 * (1 - Real.cos (2 * k 1)) := by
  simp only [frameScore, frame_two, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, wturn, gturn, wt]
  push_cast; ring

/-- The three frames' triple scores in `Y_1`, `Y_2` and the weights. -/
theorem tripleFrame_forms (ε : ℝ) (a : Axis) (k : Axis → ℝ) :
    tripleFrame ε a k 0 = (2 * wt ε a 0 + 2 * wt ε a 1) * Y 1 k + wt ε a 2 * Y 2 k ∧
    tripleFrame ε a k 1 = (2 * wt ε a 1 + 2 * wt ε a 2) * Y 1 k + wt ε a 0 * Y 2 k ∧
    tripleFrame ε a k 2 = (2 * wt ε a 2 + 2 * wt ε a 0) * Y 1 k + wt ε a 1 * Y 2 k := by
  simp only [tripleFrame, frameScore_zero, frameScore_one, frameScore_two, sigma_zero, sigma_one, sigma_two,
    Y, Fin.sum_univ_three, one_mul]
  refine ⟨by ring, by ring, by ring⟩

/-- **The reweighted thirds** (paper II, DISC-04-weight; `papers/CLAIMS.tsv:27`, P3h).
    Multiply axis `a`'s turn score by `1 + ε`. Summed over the three cyclic copies, the frame whose doubled step is on
    axis `a` (frame `a + 1`) moves from `1/3` by `-2z`, the other two frames by `+z` each, with
    `z = ε (2 Y_1 - Y_2) / (3 Φ (3 + ε))`; and the triple's whole is `(3 + ε) Φ`.
    PAYS: DISC-04-weight (M1, paper II; task F10c, the paper II audit; feeds paper V's charge-operator test).
    OUTCOME: proved as stated, for every axis `a`, every `ε ≠ -3` and every `k` with `Φ k ≠ 0`.
    MUST NOT ASSUME: the unweighted thirds (`step3_thirds`) or `Φ = 4 Y_1 + Y_2` (proved here from the beat's list).
    ONE OR SET: the SET of three cyclic copies read together (each share is of the triple's sum; no lone copy's share is
    claimed, and a lone copy need not hold these shares).
    READER: does not enter (a score of the travel's sub-steps; no read). -/
theorem reweighted_thirds (ε : ℝ) (hε : ε ≠ -3) (a : Axis) (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    tripleTotal ε a k = (3 + ε) * Phi k ∧
    ∀ r : Fin 3, wshare ε a k r = 1 / 3 + (if r = a + 1 then -2 * zShift ε k else zShift ε k) := by
  have h3 : (3 + ε) ≠ 0 := fun h => hε (by linarith)
  rw [Phi_eq_Y] at hk ⊢
  have ha : a = 0 ∨ a = 1 ∨ a = 2 := by fin_cases a <;> simp
  obtain ⟨t0, t1, t2⟩ := tripleFrame_forms ε a k
  have htot : tripleTotal ε a k = (3 + ε) * (4 * Y 1 k + Y 2 k) := by
    unfold tripleTotal; rw [t0, t1, t2]
    rcases ha with rfl | rfl | rfl <;> simp [wt] <;> ring
  refine ⟨htot, fun r => ?_⟩
  unfold wshare zShift
  rw [htot, Phi_eq_Y]
  clear htot
  generalize Y 1 k = p at *
  generalize Y 2 k = q at *
  obtain ⟨D, rfl⟩ : ∃ D, q = D - 4 * p := ⟨q + 4 * p, by ring⟩
  rw [show 4 * p + (D - 4 * p) = D by ring] at hk ⊢
  have hr : r = 0 ∨ r = 1 ∨ r = 2 := by fin_cases r <;> simp
  rcases hr with rfl | rfl | rfl <;> [rw [t0]; rw [t1]; rw [t2]] <;>
    rcases ha with rfl | rfl | rfl <;> simp [wt] <;> field_simp <;> ring

/- PLANTED-FALSE DISC-04-weight (one direction changed: the doubled frame moves by `+2z`)
theorem reweighted_thirds_false (ε : ℝ) (hε : ε ≠ -3) (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    wshare ε 0 k 1 = 1 / 3 + 2 * zShift ε k := by
  have := (reweighted_thirds ε hε 0 k hk).2 1
  simpa using this
-/

end Disc04

/-! ## DISC-01-outer, DISC-03, P29. The walk's own quaternion frames and beat (`OrderBlind.rot`, `walkH`, `beat`)

The beat's frames are computed in closed form from `OrderBlind.walkH` (no frame is entered by hand): `F0`, `F1`, `F2`.
From them: the beat's half-trace (`beat_re`), its signed symmetries (`beat_signed_symmetry`), its value on an axis and
under inversion (`beat_axis_and_inverse`), the outer offset (`outer_offset_conjugate`) and the axis turn's conjugacy
(`frame_turn_conjugate`). -/

namespace Q

open Real Quaternion CIRISHolon.OrderBlind


/-- The turn about axis 0 as a quaternion (`OrderBlind.rot`). -/
theorem rot0 (θ : ℝ) : rot 0 θ = ⟨cos θ, sin θ, 0, 0⟩ := by simp [rot]
theorem rot1 (θ : ℝ) : rot 1 θ = ⟨cos θ, 0, sin θ, 0⟩ := by simp [rot]
theorem rot2 (θ : ℝ) : rot 2 θ = ⟨cos θ, 0, 0, sin θ⟩ := by simp [rot]

/-- A palindrome about axis 0: `rot 0 h * q * rot 0 h` turns the `(re, i)` part of `q` by `2 h` and keeps the rest. -/
theorem pal0 (h : ℝ) (q : ℍ[ℝ]) : rot 0 h * q * rot 0 h =
    ⟨q.re * cos (2 * h) - q.imI * sin (2 * h), q.re * sin (2 * h) + q.imI * cos (2 * h), q.imJ, q.imK⟩ := by
  rw [rot0, cos_two_mul, sin_two_mul]
  have e := sin_sq_add_cos_sq h
  ext <;> simp [Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul]
  · linear_combination (-q.re) * e
  · linear_combination (-q.imI) * e
  · linear_combination q.imJ * e
  · linear_combination q.imK * e

theorem pal1 (h : ℝ) (q : ℍ[ℝ]) : rot 1 h * q * rot 1 h =
    ⟨q.re * cos (2 * h) - q.imJ * sin (2 * h), q.imI, q.re * sin (2 * h) + q.imJ * cos (2 * h), q.imK⟩ := by
  rw [rot1, cos_two_mul, sin_two_mul]
  have e := sin_sq_add_cos_sq h
  ext <;> simp [Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul]
  · linear_combination (-q.re) * e
  · linear_combination q.imI * e
  · linear_combination (-q.imJ) * e
  · linear_combination q.imK * e

theorem pal2 (h : ℝ) (q : ℍ[ℝ]) : rot 2 h * q * rot 2 h =
    ⟨q.re * cos (2 * h) - q.imK * sin (2 * h), q.imI, q.imJ, q.re * sin (2 * h) + q.imK * cos (2 * h)⟩ := by
  rw [rot2, cos_two_mul, sin_two_mul]
  have e := sin_sq_add_cos_sq h
  ext <;> simp [Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul]
  · linear_combination (-q.re) * e
  · linear_combination q.imI * e
  · linear_combination q.imJ * e
  · linear_combination (-q.imK) * e

/-- The beat's three frames as `OrderBlind.subs` blocks: `Λ₀₁₂`, `Λ₁₂₀`, `Λ₂₀₁`. -/
def blk0 : List (Fin 3 × ℕ) := [(0, 1), (1, 1), (2, 2), (1, 1), (0, 1)]
def blk1 : List (Fin 3 × ℕ) := [(1, 1), (2, 1), (0, 2), (2, 1), (1, 1)]
def blk2 : List (Fin 3 × ℕ) := [(2, 1), (0, 1), (1, 2), (0, 1), (2, 1)]

/-- A block's product at momentum `k` (base half-angle `k / 2`, as `OrderBlind.beat`). -/
def F (l : List (Fin 3 × ℕ)) (k : Fin 3 → ℝ) : ℍ[ℝ] := walkH l (fun a => k a / 2) 1

theorem walkH_acc (l : List (Fin 3 × ℕ)) (h : Fin 3 → ℝ) (acc : ℍ[ℝ]) :
    walkH l h acc = walkH l h 1 * acc := by
  induction l generalizing acc with
  | nil => simp [walkH]
  | cons t l ih =>
    simp only [walkH, List.foldl_cons] at ih ⊢
    rw [ih (rot t.1 (t.2 * h t.1) * acc), ih (rot t.1 (t.2 * h t.1) * 1), mul_one, mul_assoc]

theorem walkH_append (l1 l2 : List (Fin 3 × ℕ)) (h : Fin 3 → ℝ) (acc : ℍ[ℝ]) :
    walkH (l1 ++ l2) h acc = walkH l2 h (walkH l1 h acc) := by
  simp only [walkH, List.foldl_append]

/-- `OrderBlind.beat` is the product of its three frames, the first acting first. -/
theorem beat_blocks (k : Fin 3 → ℝ) : beat k = F blk2 k * F blk1 k * F blk0 k := by
  have hs : subs = blk0 ++ blk1 ++ blk2 := rfl
  unfold beat F
  rw [hs, walkH_append, walkH_append, walkH_acc blk2, walkH_acc blk1, mul_assoc]

/-- `Λ₀₁₂ = c₀c₁c₂ + (c₁c₂s₀, c₂s₁, s₂)`: the frame's closed form (paper 3, proof of t:beat). -/
theorem F0 (k : Fin 3 → ℝ) : F blk0 k =
    ⟨cos (k 0) * cos (k 1) * cos (k 2), cos (k 1) * cos (k 2) * sin (k 0), cos (k 2) * sin (k 1), sin (k 2)⟩ := by
  have : F blk0 k = rot 0 (k 0 / 2) * (rot 1 (k 1 / 2) * rot 2 (k 2) * rot 1 (k 1 / 2)) * rot 0 (k 0 / 2) := by
    simp only [F, blk0, walkH, List.foldl_cons, List.foldl_nil, mul_one, Nat.cast_one, one_mul, Nat.cast_ofNat]
    rw [show (2:ℝ) * (k 2 / 2) = k 2 by ring]; simp only [mul_assoc]
  rw [this, pal1, pal0, rot2]
  simp only [show 2 * (k 0 / 2) = k 0 by ring, show 2 * (k 1 / 2) = k 1 by ring]
  ext <;> dsimp <;> ring

theorem F1 (k : Fin 3 → ℝ) : F blk1 k =
    ⟨cos (k 0) * cos (k 1) * cos (k 2), sin (k 0), cos (k 0) * cos (k 2) * sin (k 1), cos (k 0) * sin (k 2)⟩ := by
  have : F blk1 k = rot 1 (k 1 / 2) * (rot 2 (k 2 / 2) * rot 0 (k 0) * rot 2 (k 2 / 2)) * rot 1 (k 1 / 2) := by
    simp only [F, blk1, walkH, List.foldl_cons, List.foldl_nil, mul_one, Nat.cast_one, one_mul, Nat.cast_ofNat]
    rw [show (2:ℝ) * (k 0 / 2) = k 0 by ring]; simp only [mul_assoc]
  rw [this, pal2, pal1, rot0]
  simp only [show 2 * (k 2 / 2) = k 2 by ring, show 2 * (k 1 / 2) = k 1 by ring]
  ext <;> dsimp <;> ring

theorem F2 (k : Fin 3 → ℝ) : F blk2 k =
    ⟨cos (k 0) * cos (k 1) * cos (k 2), cos (k 1) * sin (k 0), sin (k 1), cos (k 0) * cos (k 1) * sin (k 2)⟩ := by
  have : F blk2 k = rot 2 (k 2 / 2) * (rot 0 (k 0 / 2) * rot 1 (k 1) * rot 0 (k 0 / 2)) * rot 2 (k 2 / 2) := by
    simp only [F, blk2, walkH, List.foldl_cons, List.foldl_nil, mul_one, Nat.cast_one, one_mul, Nat.cast_ofNat]
    rw [show (2:ℝ) * (k 1 / 2) = k 1 by ring]; simp only [mul_assoc]
  rw [this, pal0, pal2, rot1]
  simp only [show 2 * (k 2 / 2) = k 2 by ring, show 2 * (k 0 / 2) = k 0 by ring]
  ext <;> dsimp <;> ring

/-- `γ = c₀c₁c₂`, `e₁`, `e₂` (as `((Σ c)² - Σ c²)/2`), `τ = s₀s₁s₂`, and the half-trace form. -/
def gam (k : Fin 3 → ℝ) : ℝ := ∏ j, cos (k j)
def el1 (k : Fin 3 → ℝ) : ℝ := ∑ j, cos (k j)
def el2 (k : Fin 3 → ℝ) : ℝ := ((∑ j, cos (k j)) ^ 2 - ∑ j, cos (k j) ^ 2) / 2
def tau (k : Fin 3 → ℝ) : ℝ := ∏ j, sin (k j)
def htr (k : Fin 3 → ℝ) : ℝ := gam k ^ 3 - gam k * (1 - gam k) * (el1 k + el2 k) + tau k * (1 - gam k) ^ 2

theorem beat_re (k : Fin 3 → ℝ) : (beat k).re = htr k := by
  rw [beat_blocks, F0, F1, F2]
  simp only [Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul]
  simp only [htr, gam, el1, el2, tau, Fin.prod_univ_three, Fin.sum_univ_three]
  have e0 := sin_sq_add_cos_sq (k 0)
  have e1 := sin_sq_add_cos_sq (k 1)
  have e2 := sin_sq_add_cos_sq (k 2)
  set c0 := cos (k 0); set c1 := cos (k 1); set c2 := cos (k 2)
  linear_combination (-(c0*c1*c2) * c1 * (1 + c2 + c1 * c2)) * e0 + (-(c0*c1*c2) * c2 * (1 + c0 + c0 * c2)) * e1
    + (-(c0*c1*c2) * c0 * (1 + c1 + c0 * c1)) * e2

/-- A signed permutation acting on momenta: `(D k)_j = ± k_{σ j}`, the sign `-` where `b j`. -/
def sact (σ : Equiv.Perm (Fin 3)) (b : Fin 3 → Bool) (k : Fin 3 → ℝ) : Fin 3 → ℝ :=
  fun j => (if b j then -1 else 1) * k (σ j)

def sgnZ (b : Fin 3 → Bool) : ℤ := ∏ j, if b j then -1 else 1

theorem cos_sgn (c : Bool) (x : ℝ) : cos ((if c then -1 else 1) * x) = cos x := by
  cases c <;> simp

theorem sin_sgn (c : Bool) (x : ℝ) : sin ((if c then -1 else 1) * x) = (if c then -1 else 1) * sin x := by
  cases c <;> simp

theorem htr_sact (σ : Equiv.Perm (Fin 3)) (b : Fin 3 → Bool) (k : Fin 3 → ℝ) :
    htr (sact σ b k) = htr k + ((sgnZ b : ℝ) - 1) * tau k * (1 - gam k) ^ 2 := by
  have hg : gam (sact σ b k) = gam k := by
    simp only [gam, sact, cos_sgn]; exact Equiv.prod_comp σ (fun j => cos (k j))
  have h1 : el1 (sact σ b k) = el1 k := by
    simp only [el1, sact, cos_sgn]; exact Equiv.sum_comp σ (fun j => cos (k j))
  have h2 : el2 (sact σ b k) = el2 k := by
    simp only [el2, sact, cos_sgn]
    rw [Equiv.sum_comp σ (fun j => cos (k j)), Equiv.sum_comp σ (fun j => cos (k j) ^ 2)]
  have ht : tau (sact σ b k) = (sgnZ b : ℝ) * tau k := by
    simp only [tau, sact, sin_sgn, sgnZ, Finset.prod_mul_distrib]
    rw [Equiv.prod_comp σ (fun j => sin (k j))]
    push_cast
    ring
  simp only [htr, hg, h1, h2, ht]
  ring

theorem sgnZ_cases (b : Fin 3 → Bool) : sgnZ b = 1 ∨ sgnZ b = -1 := by
  revert b; decide

theorem sgnZ_parity (b : Fin 3 → Bool) :
    sgnZ b = (-1) ^ (Finset.univ.filter fun j => b j = true).card := by
  revert b; decide

def kStar : Fin 3 → ℝ := fun _ => π / 2

theorem witness : tau kStar = 1 ∧ gam kStar = 0 ∧ -2 * tau kStar * (1 - gam kStar) ^ 2 = -2 := by
  simp [tau, gam, kStar, Fin.prod_univ_three]

theorem symmetry_iff (σ : Equiv.Perm (Fin 3)) (b : Fin 3 → Bool) :
    (∀ k, htr (sact σ b k) = htr k) ↔ sgnZ b = 1 := by
  constructor
  · intro h
    have := h kStar
    rw [htr_sact, witness.1, witness.2.1] at this
    have h' : ((sgnZ b : ℝ) - 1) = 0 := by linarith
    have : (sgnZ b : ℝ) = 1 := by linarith
    exact_mod_cast this
  · intro h k
    rw [htr_sact, h]; simp

theorem card_24 :
    (Finset.univ.filter fun p : Equiv.Perm (Fin 3) × (Fin 3 → Bool) => sgnZ p.2 = 1).card = 24 ∧
    Fintype.card (Equiv.Perm (Fin 3) × (Fin 3 → Bool)) = 48 := by
  constructor
  · decide
  · simp [Fintype.card_perm, Nat.factorial]

theorem on_axis (a : Fin 3) (x : ℝ) : htr (fun j => if j = a then x else 0) = cos (3 * x) := by
  rw [cos_three_mul]
  fin_cases a <;> simp [htr, gam, el1, el2, tau, Fin.prod_univ_three, Fin.sum_univ_three] <;> ring

theorem F_neg0 (k : Fin 3 → ℝ) : F blk0 (-k) = star (F blk0 k) := by
  rw [F0, F0]; ext <;> simp
theorem F_neg1 (k : Fin 3 → ℝ) : F blk1 (-k) = star (F blk1 k) := by
  rw [F1, F1]; ext <;> simp
theorem F_neg2 (k : Fin 3 → ℝ) : F blk2 (-k) = star (F blk2 k) := by
  rw [F2, F2]; ext <;> simp

theorem F_unit (l : List (Fin 3 × ℕ)) (k : Fin 3 → ℝ) : normSq (F l k) = 1 := by
  unfold F; rw [walkH_normSq, map_one]

theorem beat_neg (k : Fin 3 → ℝ) :
    beat (-k) = star (F blk0 k * F blk1 k * F blk2 k) ∧
    (F blk0 k * F blk1 k * F blk2 k) * beat (-k) = 1 := by
  have h : beat (-k) = star (F blk0 k * F blk1 k * F blk2 k) := by
    rw [beat_blocks, F_neg0, F_neg1, F_neg2, star_mul, star_mul, mul_assoc]
  refine ⟨h, ?_⟩
  rw [h, Quaternion.self_mul_star, map_mul, map_mul, F_unit, F_unit, F_unit]
  simp

theorem rot_add (a : Fin 3) (x y : ℝ) : rot a x * rot a y = rot a (x + y) := by
  fin_cases a <;> ext <;> simp [rot, cos_add, sin_add] <;> ring

theorem rot_neg_star (a : Fin 3) (x : ℝ) : rot a (-x) = star (rot a x) := by
  fin_cases a <;> ext <;> simp [rot]

/-- The frame with its outer split moved by `η`: the first outer step `(1 + η) h₀`, the last `(1 - η) h₀`
    (the paper's lengths `1/2 ± η'` with `η = 2 η'`). -/
def frameOuter (η : ℝ) (h : Fin 3 → ℝ) : ℍ[ℝ] :=
  rot 0 ((1 - η) * h 0) * (rot 1 (h 1) * rot 2 (2 * h 2) * rot 1 (h 1)) * rot 0 ((1 + η) * h 0)

theorem frameOuter_zero (k : Fin 3 → ℝ) : frameOuter 0 (fun a => k a / 2) = F blk0 k := by
  simp only [frameOuter, F, blk0, walkH, List.foldl_cons, List.foldl_nil, mul_one, Nat.cast_one, one_mul,
    Nat.cast_ofNat, sub_zero, add_zero, mul_assoc]

theorem outer_conj (η : ℝ) (h : Fin 3 → ℝ) :
    frameOuter η h = star (rot 0 (η * h 0)) * frameOuter 0 h * rot 0 (η * h 0) := by
  unfold frameOuter
  rw [← rot_neg_star]
  have e1 : rot 0 ((1 - η) * h 0) = rot 0 (-(η * h 0)) * rot 0 ((1 - 0) * h 0) := by rw [rot_add]; ring_nf
  have e2 : rot 0 ((1 + η) * h 0) = rot 0 ((1 + 0) * h 0) * rot 0 (η * h 0) := by rw [rot_add]; ring_nf
  rw [e1, e2]; simp only [mul_assoc]

theorem re_conj_unit (q p : ℍ[ℝ]) (hq : normSq q = 1) : (star q * p * q).re = p.re := by
  rw [normSq_def'] at hq
  simp only [Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul, Quaternion.re_star,
    Quaternion.imI_star, Quaternion.imJ_star, Quaternion.imK_star]
  linear_combination p.re * hq

theorem outer_same_re (η : ℝ) (h : Fin 3 → ℝ) : (frameOuter η h).re = (frameOuter 0 h).re := by
  rw [outer_conj, re_conj_unit _ _ (rot_normSq 0 _)]

/-- The axis turn `V = (1 + i + j + k)/2`, a third of a turn about `(1,1,1)`: `V e_a V* = e_{a+1}`. -/
def Vq : ℍ[ℝ] := ⟨1 / 2, 1 / 2, 1 / 2, 1 / 2⟩

theorem V_conj (q : ℍ[ℝ]) : Vq * q * star Vq = ⟨q.re, q.imK, q.imI, q.imJ⟩ := by
  ext <;> simp [Vq, Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul] <;> ring

theorem V_unit : star Vq * Vq = 1 := by
  ext <;> simp [Vq, Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul] <;> norm_num

/-- `ρ k = (k₂, k₀, k₁)` (`StraightLine.sigma`, the paper's `ρ`). -/
def rho (k : Fin 3 → ℝ) : Fin 3 → ℝ := fun j => k (j - 1)

theorem rho0 (k : Fin 3 → ℝ) : rho k 0 = k 2 := rfl
theorem rho1 (k : Fin 3 → ℝ) : rho k 1 = k 0 := rfl
theorem rho2 (k : Fin 3 → ℝ) : rho k 2 = k 1 := rfl

theorem conj_F0 (k : Fin 3 → ℝ) : Vq * F blk0 k * star Vq = F blk1 (rho k) := by
  rw [V_conj, F0, F1, rho0, rho1, rho2]; ext <;> dsimp <;> ring
theorem conj_F1 (k : Fin 3 → ℝ) : Vq * F blk1 k * star Vq = F blk2 (rho k) := by
  rw [V_conj, F1, F2, rho0, rho1, rho2]; ext <;> dsimp <;> ring
theorem conj_F2 (k : Fin 3 → ℝ) : Vq * F blk2 k * star Vq = F blk0 (rho k) := by
  rw [V_conj, F2, F0, rho0, rho1, rho2]; ext <;> dsimp <;> ring

theorem conj_mul (p q : ℍ[ℝ]) : Vq * (p * q) * star Vq = (Vq * p * star Vq) * (Vq * q * star Vq) := by
  have : Vq * (p * q) * star Vq = Vq * p * (star Vq * Vq) * q * star Vq := by rw [V_unit]; noncomm_ring
  rw [this]; noncomm_ring

theorem beat_turn_conj (k : Fin 3 → ℝ) :
    Vq * beat k * star Vq = F blk0 (rho k) * F blk2 (rho k) * F blk1 (rho k) ∧
    beat (rho k) = star (F blk0 (rho k)) * (Vq * beat k * star Vq) * F blk0 (rho k) := by
  have h1 : Vq * beat k * star Vq = F blk0 (rho k) * F blk2 (rho k) * F blk1 (rho k) := by
    rw [beat_blocks, conj_mul, conj_mul, conj_F0, conj_F1, conj_F2]
  refine ⟨h1, ?_⟩
  rw [h1, beat_blocks]
  have hu : star (F blk0 (rho k)) * F blk0 (rho k) = 1 := by
    rw [Quaternion.star_mul_self, F_unit]; simp
  calc F blk2 (rho k) * F blk1 (rho k) * F blk0 (rho k)
      = (star (F blk0 (rho k)) * F blk0 (rho k)) * (F blk2 (rho k) * F blk1 (rho k)) * F blk0 (rho k) := by
        rw [hu, one_mul]
    _ = _ := by noncomm_ring

/-- **DISC-03, the beat's half-trace and its exact signed symmetry class** (paper II, DISC-03; `papers/CLAIMS.tsv:25`,
    P3b; paper 3, t:beat (a)).
    On the walk's own beat (`OrderBlind.beat`, fifteen sub-steps of `OrderBlind.subs`): its real part (the half-trace) is
    `γ³ - γ(1-γ)(e₁+e₂) + τ(1-γ)²`; every signed permutation `D` changes it by `(sgn D - 1) τ (1-γ)²`, so it is fixed by
    every permutation and changed by `-2τ(1-γ)²` under an odd number of sign flips; that change is `-2 ≠ 0` at
    `k = (π/2, π/2, π/2)`; so `D` fixes the half-trace at every `k` exactly when its sign product is `+1`, and exactly
    24 of the 48 signed permutations do.
    PAYS: DISC-03 (M1, paper II; the node search's symmetry reduction, P30).
    OUTCOME: proved as stated.
    MUST NOT ASSUME: the frames' closed forms (computed here from `walkH`), or the count 24 (decided over the 48).
    ONE OR SET: ONE beat of one walker at one momentum (the half-trace is one quaternion's real part); the count is over
    the SET of signed permutations.
    READER: does not enter (the travel alone; no read). -/
theorem beat_signed_symmetry :
    (∀ k, (OrderBlind.beat k).re = htr k) ∧
    (∀ σ b k, htr (sact σ b k) = htr k + ((sgnZ b : ℝ) - 1) * tau k * (1 - gam k) ^ 2) ∧
    (∀ b : Fin 3 → Bool, sgnZ b = (-1) ^ (Finset.univ.filter fun j => b j = true).card) ∧
    (-2 * tau kStar * (1 - gam kStar) ^ 2 = -2) ∧
    (∀ σ b, (∀ k, htr (sact σ b k) = htr k) ↔ sgnZ b = 1) ∧
    (Finset.univ.filter fun p : Equiv.Perm (Fin 3) × (Fin 3 → Bool) => sgnZ p.2 = 1).card = 24 ∧
    Fintype.card (Equiv.Perm (Fin 3) × (Fin 3 → Bool)) = 48 :=
  ⟨beat_re, htr_sact, sgnZ_parity, witness.2.2, symmetry_iff, card_24.1, card_24.2⟩

/- PLANTED-FALSE DISC-03 (one number changed: 24 to 25)
   CHECKED (scratch F1.lean, `lake env lean`): "error: tactic 'decide' proved that the proposition ... is false"
theorem beat_signed_symmetry_false :
    (Finset.univ.filter fun p : Equiv.Perm (Fin 3) × (Fin 3 → Bool) => sgnZ p.2 = 1).card = 25 := by decide
-/

/-- **DISC-03, on an axis and under inversion** (paper 3, t:beat (b), (c)).
    On an axis, `k = x e_a`, the beat's half-trace is `cos 3x`. Inverting every momentum gives the inverse of the
    product of the frames in reversed order: `P(-k) = (Λ₀₁₂ Λ₁₂₀ Λ₂₀₁)*`, and that product times `P(-k)` is `1`.
    PAYS: DISC-03, parts (b) and (c). OUTCOME: proved as stated.
    MUST NOT ASSUME: that the frames are palindromes (`F_neg0` to `F_neg2` are computed from the closed forms).
    ONE OR SET: ONE beat of one walker. READER: does not enter. -/
theorem beat_axis_and_inverse :
    (∀ (a : Fin 3) (x : ℝ), (OrderBlind.beat (fun j => if j = a then x else 0)).re = cos (3 * x)) ∧
    (∀ k : Fin 3 → ℝ, OrderBlind.beat (-k) = star (F blk0 k * F blk1 k * F blk2 k) ∧
      (F blk0 k * F blk1 k * F blk2 k) * OrderBlind.beat (-k) = 1) :=
  ⟨fun a x => by rw [beat_re, on_axis], beat_neg⟩

/- PLANTED-FALSE DISC-03b (one number changed: cos 3x to cos 2x)
theorem beat_axis_false (x : ℝ) : (OrderBlind.beat (fun j => if j = 0 then x else 0)).re = cos (2 * x) := by
  rw [beat_re, on_axis]
-/

/-- **DISC-01-outer: moving the outer split conjugates the frame** (paper I, DISC-01; `papers/CLAIMS.tsv:20`, candidate
    `outer_offset_conjugate`).
    With the two outer axis-0 steps split `(1 + η) h₀` and `(1 - η) h₀`, the frame is `rot₀(ηh₀)* U rot₀(ηh₀)`, the
    symmetric frame `U` conjugated by the axis-0 turn; so its real part (half-trace), and with it its eigenphases
    `± arccos(re)` (a unit quaternion's spectrum is fixed by its real part), is unchanged; and at `η = 0` with
    `h = k / 2` the frame is the walk's own `Λ₀₁₂` (`OrderBlind.walkH` on the first five sub-steps of `subs`).
    PAYS: DISC-01-outer (M1, paper I; feeds the I-speed leg `l235.top_speed_is_light`).
    OUTCOME: proved as stated.
    MUST NOT ASSUME: `DriveProgram.frame_shift_outer`'s central-element hypothesis (the turn here is not central).
    ONE OR SET: ONE frame of one walker at one momentum. READER: does not enter. -/
theorem outer_offset_conjugate (η : ℝ) (h : Fin 3 → ℝ) :
    frameOuter η h = star (rot 0 (η * h 0)) * frameOuter 0 h * rot 0 (η * h 0) ∧
    (frameOuter η h).re = (frameOuter 0 h).re ∧
    normSq (frameOuter η h) = 1 ∧
    (∀ k : Fin 3 → ℝ, frameOuter 0 (fun a => k a / 2) = F blk0 k) := by
  refine ⟨outer_conj η h, outer_same_re η h, ?_, frameOuter_zero⟩
  simp only [frameOuter, map_mul, rot_normSq, one_mul]

/- PLANTED-FALSE DISC-01-outer (one direction changed: conjugation by the turn on axis 1)
   CHECKED (scratch F2.lean): "error: unsolved goals"
theorem outer_offset_false (η : ℝ) (h : Fin 3 → ℝ) :
    frameOuter η h = star (rot 1 (η * h 0)) * frameOuter 0 h * rot 1 (η * h 0) := by
  unfold frameOuter
  rw [← rot_neg_star]
  have e1 : rot 0 ((1 - η) * h 0) = rot 0 (-(η * h 0)) * rot 0 ((1 - 0) * h 0) := by rw [rot_add]; ring_nf
  have e2 : rot 0 ((1 + η) * h 0) = rot 0 ((1 + 0) * h 0) * rot 0 (η * h 0) := by rw [rot_add]; ring_nf
  rw [e1, e2]; simp only [mul_assoc]
-/

/-- **P29, B12a's conjugacy: the frame at the turned momentum is the axis turn's conjugate** (paper 3, l:shift).
    On the walk's quaternion frames, `V Λ₀₁₂(k) V* = Λ₁₂₀(ρk)`, `V Λ₁₂₀(k) V* = Λ₂₀₁(ρk)`, `V Λ₂₀₁(k) V* = Λ₀₁₂(ρk)`;
    so `V P(k) V* = Λ₀₁₂(ρk) Λ₂₀₁(ρk) Λ₁₂₀(ρk)` (the beat started at place 5) and
    `P(ρk) = W V P(k) V* W⁻¹` with `W = Λ₀₁₂(ρk)⁻¹`.
    PAYS: P29 (task B12a; M4 route: cone reads B12b, B13). The combinatorial half is `StraightLine.frame_turn`.
    OUTCOME: proved as stated.
    MUST NOT ASSUME: that cycling the axes is a symmetry of one frame (it is not: `V Λ₀₁₂ V*` is `Λ₁₂₀`, not `Λ₀₁₂`).
    ONE OR SET: ONE walker's frames and beat at one momentum and its turned copy (a covariance of one walker's travel).
    READER: does not enter. -/
theorem frame_turn_conjugate (k : Fin 3 → ℝ) :
    Vq * F blk0 k * star Vq = F blk1 (rho k) ∧ Vq * F blk1 k * star Vq = F blk2 (rho k) ∧
    Vq * F blk2 k * star Vq = F blk0 (rho k) ∧
    Vq * OrderBlind.beat k * star Vq = F blk0 (rho k) * F blk2 (rho k) * F blk1 (rho k) ∧
    OrderBlind.beat (rho k) = star (F blk0 (rho k)) * (Vq * OrderBlind.beat k * star Vq) * F blk0 (rho k) :=
  ⟨conj_F0 k, conj_F1 k, conj_F2 k, (beat_turn_conj k).1, (beat_turn_conj k).2⟩

/- PLANTED-FALSE P29 (one direction changed: the turn fixes frame `Λ₀₁₂`)
   CHECKED (scratch F3.lean): "error: unsolved goals"
theorem frame_turn_false (k : Fin 3 → ℝ) : Vq * F blk0 k * star Vq = F blk0 (rho k) := by
  rw [V_conj, F0, F0, rho0, rho1, rho2]; ext <;> dsimp <;> ring
-/

end Q

/-! ## P15r. P15's converse as worded is false: a half-turn in the middle absorbs the outer palindrome -/

section P15r

open Real Quaternion

/-- The quaternion `k`. -/
def qk : ℍ[ℝ] := ⟨0, 0, 0, 1⟩

theorem qrot_y_k (θ : ℝ) : Drive.qrot 1 θ * qk * Drive.qrot 1 θ = qk := by
  rw [Drive.qrot_y]
  have e := sin_sq_add_cos_sq θ
  ext <;> simp [qk, Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul] <;>
    first | ring1 | linear_combination e

theorem qrot_x_k (θ : ℝ) : Drive.qrot 0 θ * qk * Drive.qrot 0 θ = qk := by
  rw [Drive.qrot_x]
  have e := sin_sq_add_cos_sq θ
  ext <;> simp [qk, Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul] <;>
    first | ring1 | linear_combination e

/-- **P15's converse, as worded, is refuted: frames at `t₃ = 8` do not separate modes.**
    On the walk's own turns (`Drive.walkTurn`, steps of `π/32`), the frame at `(t₁, t₂, 8)` is the quaternion `k` for
    every `t₁`, `t₂`: the middle turn `walkTurn 2 16` is the half-turn `k`, which anticommutes with the axis-0 and
    axis-1 turns, so the outer palindrome cancels. So two modes that differ mod 32 on axis 0 or 1 have the same frame.
    PAYS: P15r part (a) (task F3a, M4 route; legs `l805.kick_is_turn`, `l516.one_term.one_speed`; F3, F3b, B4).
    OUTCOME: refuted (the counterexample as a theorem). Part (b), the converse on `t₃ ≢ 8 (mod 16)` or the exact
    coincidence set, is not proved here.
    MUST NOT ASSUME: `Drive.frame_shift_outer`'s centrality (the half-turn `k` is not central; it anticommutes).
    ONE OR SET: ONE walker's frame at a family of modes (a statement about which modes one frame map identifies).
    READER: does not enter (the travel alone). -/
theorem frame_half_turn_middle (t₁ t₂ t₁' t₂' : ℤ) :
    ((Drive.frame Drive.walkTurn t₁ t₂ 8 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = qk ∧
    Drive.frame Drive.walkTurn t₁ t₂ 8 = Drive.frame Drive.walkTurn t₁' t₂' 8 := by
  have hmid : (Drive.walkTurn 2 (2 * 8) : ℍ[ℝ]) = qk := by
    rw [Drive.walkTurn_val, Drive.qrot_z]
    have : π * ((2 * 8 : ℤ) : ℝ) / 32 = π / 2 := by push_cast; ring
    rw [this]; ext <;> simp [qk]
  have key : ∀ a b : ℤ, ((Drive.frame Drive.walkTurn a b 8 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = qk := by
    intro a b
    simp only [Drive.frame, Units.val_mul, hmid, Drive.walkTurn_val]
    rw [show Drive.qrot 0 (π * a / 32) * Drive.qrot 1 (π * b / 32) * qk * Drive.qrot 1 (π * b / 32) *
        Drive.qrot 0 (π * a / 32) = Drive.qrot 0 (π * a / 32) * (Drive.qrot 1 (π * b / 32) * qk *
        Drive.qrot 1 (π * b / 32)) * Drive.qrot 0 (π * a / 32) by noncomm_ring, qrot_y_k, qrot_x_k]
  exact ⟨key t₁ t₂, Units.ext ((key t₁ t₂).trans (key t₁' t₂').symm)⟩

/- PLANTED-FALSE P15r (one number changed: the middle mode 8 to 4)
   CHECKED (scratch F4.lean): "error: tactic 'rewrite' failed, did not find instance of the pattern in the target expression"
theorem frame_half_turn_false (t₁ t₂ : ℤ) : ((Drive.frame Drive.walkTurn t₁ t₂ 4 : (ℍ[ℝ])ˣ) : ℍ[ℝ]) = qk := by
  simp only [Drive.frame, Units.val_mul, Drive.walkTurn_val]
  rw [qrot_y_k]
-/

end P15r

/-! ## P47r. Edge and face middles are odd counts one and two, at every site -/

section P47r

theorem one_odd_bool (q : Fin 3 → Bool) :
    (∃ a, q a = true ∧ ∀ b, b ≠ a → q b = false) ↔ (Finset.univ.filter fun b => q b = true).card = 1 := by
  revert q; decide

theorem two_odd_bool (q : Fin 3 → Bool) :
    (∃ a, q a = false ∧ ∀ b, b ≠ a → q b = true) ↔ (Finset.univ.filter fun b => q b = true).card = 2 := by
  revert q; decide

/-- **Every site: an edge middle has exactly one odd coordinate, a face middle exactly two.**
    PAYS: P47r (task B4a; leg `l77.screen_141_lift`, for one walker's positions only: it is refused for the joint 141x
    gap lift, which is the set's).
    OUTCOME: proved as stated, for every `x : Axis → ℤ`.
    MUST NOT ASSUME: the walk's positions (`interior_middles` checked only those); here `x` is any site.
    ONE OR SET: ONE site (one walker's position). READER: does not enter. -/
theorem middles_odd_count (x : StraightLine.Site) :
    (Paid0.EdgeMiddle x ↔ CubeWalk.oddCount x = 1) ∧ (Paid0.FaceMiddle x ↔ CubeWalk.oddCount x = 2) := by
  have h1 := one_odd_bool (fun b => decide (x b % 2 ≠ 0))
  have h2 := two_odd_bool (fun b => decide (x b % 2 ≠ 0))
  simp only [decide_eq_true_eq, decide_eq_false_iff_not, not_not] at h1 h2
  exact ⟨h1, h2⟩

/- PLANTED-FALSE P47r (one number changed: a face middle has three odd coordinates)
theorem middles_false (x : StraightLine.Site) : Paid0.FaceMiddle x ↔ CubeWalk.oddCount x = 3 :=
  (middles_odd_count x).2
-/

end P47r

/-! ## P44r. The force's cell form at the explicit angle `θ* = √3` -/

section P44r

/-- `θ* = √3`, where colour's coupling `(1 - n₀²) θ² / 4` is `1/2`. -/
def thetaStar : ℝ := Real.sqrt 3

theorem coupling_colour (θ : ℝ) : ForceWhole.coupling ClosedGroup.colour 0 θ = θ ^ 2 / 6 := by
  rw [ForceWhole.coupling, ClosedGroup.colour_sq]; ring

/-- **The force's cell form at `θ*`, without `hid`.** Colour's coupling is `1/2` exactly at `θ = ±√3`; at `θ* = √3` the
    act's fill `(8 (g(θ*)/4)) log 16 = log 16` holds and `4π / g(θ*) = 8π`. That the walk's act sits at `θ*` stays an
    identification (it is `Ruled.act_fills`' content and `Paid0.cell_act_from_every_scale`'s `hid`).
    PAYS: P44r (task F10b; legs `l650.eight_pi_couplings`, `l105.short_chain`).
    OUTCOME: proved as stated (the algebra); the identification is left, as the item says.
    MUST NOT ASSUME: `hid`, `act_fills`, or any `Ruled` field.
    ONE OR SET: the SET of sixteen words (eight of charge `1/2` together fill the step). READER: does not enter. -/
theorem act_at_thetaStar :
    (∀ θ : ℝ, ForceWhole.coupling ClosedGroup.colour 0 θ = 1 / 2 ↔ θ = thetaStar ∨ θ = -thetaStar) ∧
    (8 * (ForceWhole.coupling ClosedGroup.colour 0 thetaStar / 4)) * Real.log 16 = Real.log 16 ∧
    4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 thetaStar = 8 * Real.pi := by
  have h3 : thetaStar ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  refine ⟨fun θ => ?_, ?_, ?_⟩
  · rw [coupling_colour]
    constructor
    · intro h
      have : θ ^ 2 = thetaStar ^ 2 := by rw [h3]; linarith
      exact sq_eq_sq_iff_eq_or_eq_neg.mp this
    · rintro (rfl | rfl) <;> [rw [h3]; rw [neg_sq, h3]] <;> norm_num
  · rw [coupling_colour, h3]; ring
  · rw [coupling_colour, h3]; ring

/- PLANTED-FALSE P44r (one number changed: the angle √3 to √2)
theorem act_at_false : ForceWhole.coupling ClosedGroup.colour 0 (Real.sqrt 2) = 1 / 2 := by
  rw [coupling_colour, Real.sq_sqrt (by norm_num : (0:ℝ) ≤ 2)]; norm_num
-/

end P44r

/-! ## S11-ruled-walk. `chain_ruled`'s `3/16` from a ruled field on the walk's own words -/

section S11

open CIRISHolon.StraightLine

/-- The ruled fields `chain_ruled` uses, with light's whole stated on the walk's own words (`Word`, `Allowed`,
    `charge6`, charge `charge6 / 6`) instead of `Whole.sumOver`. -/
structure RuledWalk where
  actAngle : ℝ
  act_fills : (8 * (ForceWhole.coupling ClosedGroup.colour 0 actAngle / 4)) * Real.log 16 = Real.log 16
  lightCoupling : ℚ
  /-- Light's act on the walk's sixteen takes one whole: `Σ_{allowed w} e² (charge6 w / 6)² = 1`. -/
  light_whole_walk :
    ∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), lightCoupling * ((charge6 w : ℚ) / 6) ^ 2 = 1
  fillDeficit : ℕ → ℝ
  fill_is_record : ∃ k : Axis → ℝ, Phi k ≠ 0 ∧ ∀ t, fillDeficit t = 1 - orbitShare k (5 * t)

theorem walk_sum_form (e2 : ℚ) :
    ∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), e2 * ((charge6 w : ℚ) / 6) ^ 2
      = e2 * (((∑ w ∈ Finset.univ.filter (fun w : Word => Allowed w), charge6 w ^ 2 : ℤ) : ℚ) / 36) := by
  rw [← Finset.mul_sum]; push_cast; rw [Finset.sum_div]; congr 1
  refine Finset.sum_congr rfl (fun w _ => ?_); ring

/-- **The rulings with light's `3/16` on the walk's words.** From `RuledWalk` alone: `4π / g = 8π`, light's coupling
    `3/16` (from `Paid0.walk_sixteen`, the walk's `Σ q² = 16/3`, with no hand table: `Whole.sumOver`,
    `ForceWhole.light_whole` and `Whole.charge_sq` are not cited), and the fill `1, 2/3, 1/3`. And every `Ruled` gives a
    `RuledWalk` (the bridge, through `EndToEnd.light_coupling`).
    PAYS: S11-ruled-walk (task F10b; legs `l105.short_chain`, `l390.forced_charge`).
    OUTCOME: proved as stated.
    MUST NOT ASSUME: `3/16`, `16/3` from a table, or any field of `Ruled`.
    ONE OR SET: the SET of sixteen words (light's whole is the sixteen's sum); the fill is of one state.
    READER: does not enter. -/
theorem chain_ruled_walk (c : RuledWalk) :
    4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 c.actAngle = 8 * Real.pi ∧
      c.lightCoupling = 3 / 16 ∧
      (c.fillDeficit 0 = 1 ∧ c.fillDeficit 1 = 2 / 3 ∧ c.fillDeficit 2 = 1 / 3) := by
  have h := ForceWholeJoin.chain_first_order 0 1 c.actAngle (by rw [one_mul]; exact c.act_fills)
  rw [one_mul] at h
  obtain ⟨k, hk, hf⟩ := c.fill_is_record
  obtain ⟨h0, h1, h2, _⟩ := EndToEnd.write_rule k hk
  have e0 : c.fillDeficit 0 = 1 := by
    rw [hf]; have := h0; unfold EndToEnd.written at this; rw [this]; norm_num
  have e1 : c.fillDeficit 1 = 2 / 3 := by
    rw [hf]; have := h1; unfold EndToEnd.written at this; rw [this]; norm_num
  have e2 : c.fillDeficit 2 = 1 / 3 := by
    rw [hf]; have := h2; unfold EndToEnd.written at this; rw [this]; norm_num
  have hl := c.light_whole_walk
  rw [walk_sum_form, Paid0.walk_sixteen.2] at hl
  exact ⟨h.2.1, by linarith, e0, e1, e2⟩

/-- The bridge: every `Ruled` gives a `RuledWalk` with the same act, light coupling and fill. -/
def RuledWalk.ofRuled (r : EndToEnd.Ruled) : RuledWalk :=
  ⟨r.actAngle, r.act_fills, r.lightCoupling, by
    rw [walk_sum_form, Paid0.walk_sixteen.2, (EndToEnd.light_coupling r).1]; norm_num,
   r.fillDeficit, r.fill_is_record⟩

/-- `ShortChain2.chain_ruled`'s statement through `RuledWalk`. -/
theorem chain_ruled_via_walk (ruled : EndToEnd.Ruled) : ShortChain2.RuledProp ruled :=
  chain_ruled_walk (RuledWalk.ofRuled ruled)

/- PLANTED-FALSE S11 (one number changed: 3/16 to 3/17)
theorem chain_ruled_walk_false (c : RuledWalk) : c.lightCoupling = 3 / 17 := (chain_ruled_walk c).2.1
-/

end S11

/-! ## P56r, P58r. `hand_at_last_move`, `link_hand` and `hand_steady` with the reads on their fields -/

section HandFields

open CIRISHolon.EndToEnd

/-- **`hand_at_last_move` and `link_hand` with `nu` and `x0` on `EngineRead`'s fields.** The hand at the last move is
    under `e.nu / (2 t)` at the last move's frame and under `1.21e-5`, more than `333` times under `(3/16) e.x0`, and with
    light's coupling down to its measured floor more than `172` times under `e2 * e.x0`; at every scale at and above the
    breaking light's hand is `(3/16) d(1)`, the place moving every `214.0` to `214.1` frames at `e.nu`, and past `21330`
    more than `197` times `e.nu / (2 t)`.
    PAYS: P56r (task F10a; legs `l158.holds_strength`, `l805.hand_strength`, `l807.last_write`; task B4).
    OUTCOME: proved as stated, each conjunct the original with `0.5129` and `0.0213699295377` read off the fields (the
    value equalities `nu_value`, `x0_value` still fix them: the interval form is `hand_two_rows_in_bars`).
    MUST NOT ASSUME: the run's numbers as literals in the statement.
    ONE OR SET: one read (the place's move rate) and the PAIR of prices (the hand is light's share of their difference).
    READER: PLACE-MOVE-1's carrier's; does not enter the arithmetic. -/
theorem hand_last_move_read (m : Measured) (e : EngineRead) (o : Owed m e) (r : Ruled) (v : ℝ) :
    (epochHand o ≤ e.nu / (2 * m.epoch) ∧ epochHand o < 1.21e-5 ∧ 333 * epochHand o < 3 / 16 * e.x0 ∧
      (∀ e2 : ℝ, 4 * Real.pi / m.alphaInvMZ ≤ e2 → 172 * epochHand o < e2 * e.x0)) ∧
    ((∀ μ, v ≤ μ → (r.lightAt v μ : ℝ) * dOne = 3 / 16 * dOne) ∧
      (214.0 < e.nu / (3 / 16 * dOne) ∧ e.nu / (3 / 16 * dOne) < 214.1) ∧
      (∀ t : ℝ, 21330 < t → 197 * (e.nu / (2 * t)) < 3 / 16 * dOne)) := by
  have hle : epochHand o ≤ e.nu / (2 * m.epoch) := by
    rw [e.nu_value]
    exact (RipplesEpoch.hand_at_epoch 0.5129 (epochHand o) m.epoch (epochHand_pos o) m.epoch_pos).1
      (last_write_gap o)
  have H := hand_at_last_move m o
  have hx : x0LightShare = 3 / 16 * e.x0 := (Paid0.x0_on_field e).1
  refine ⟨⟨hle, H.1, hx ▸ H.2.1, fun e2 he2 => by rw [e.x0_value]; exact H.2.2 e2 he2⟩, ?_⟩
  rw [e.nu_value]
  exact link_hand r v

/- PLANTED-FALSE P56r (one number changed: 333 to 3330)
theorem hand_last_move_false (m : Measured) (e : EngineRead) (o : Owed m e) :
    3330 * epochHand o < 3 / 16 * e.x0 := by
  have := (hand_at_last_move m o).2.1; rw [(Paid0.x0_on_field e).1] at this; linarith
-/

/-- **`hand_steady` with the price on `EngineRead.x0`.** If light's coupling is `3/16` on an interval `I` and the price
    is the read `e.x0` there (a function equal to the field on `I`), the hand is one number on `I`: `(3/16) e.x0`.
    PAYS: P58r (task F10a; legs `l643.hand_numbers`, `l805.hand6_prices`; task B4a).
    OUTCOME: proved as stated. What makes the price constant on `I` (the steadiness) stays B4's (P23); it is the
    hypothesis `hX`, named.
    MUST NOT ASSUME: `0.0213699295377` as a literal. ONE OR SET: one read on one carrier, at the frames of `I`.
    READER: HAND-5's carrier's; does not enter. -/
theorem hand_steady_read (e : EngineRead) (I : Set ℝ) (e2 X : ℝ → ℝ) (he : ∀ t ∈ I, e2 t = 3 / 16)
    (hX : ∀ t ∈ I, X t = e.x0) (t t' : ℝ) (ht : t ∈ I) (ht' : t' ∈ I) :
    e2 t * X t = e2 t' * X t' ∧ e2 t * X t = 3 / 16 * e.x0 ∧ e2 t * X t = x0LightShare := by
  refine ⟨HandEpoch.hand_steady I e2 X he e.x0 hX t t' ht ht', by rw [he t ht, hX t ht], ?_⟩
  rw [he t ht, hX t ht, (Paid0.x0_on_field e).1]

/- PLANTED-FALSE P58r (one number changed: 3/16 to 3/8)
   CHECKED (scratch F5.lean): "error: unsolved goals"
theorem hand_steady_false (e : EngineRead) (I : Set ℝ) (e2 X : ℝ → ℝ) (he : ∀ t ∈ I, e2 t = 3 / 16)
    (hX : ∀ t ∈ I, X t = e.x0) (t : ℝ) (ht : t ∈ I) : e2 t * X t = 3 / 8 * e.x0 := by
  rw [he t ht, hX t ht]
-/

end HandFields

/-! ## P60r. The epoch window carried on the measured amplitude's band -/

section P60r

/-- **The last move's frame for every amplitude in a band.** For every measured `A` with `lo ≤ A ≤ hi` (`0 < lo`), the
    frame `t` that the size reads satisfies
    `133.5 / (36 · 3.1416 · 1.2323 · hi) < t² < 134.5 / (36 · 3.1415 · 1.2322 · lo)`: the window's ends are functions of
    the band's ends. On the band `[2.070e-9, 2.128e-9]` (Planck 2018's `A_s = (2.099 ± 0.029) × 10⁻⁹`, one sigma, read
    from `ln(10¹⁰ A_s) = 3.044 ± 0.014`) the window is `21210 < t < 21600`, which contains the central window
    `(21330, 21480)` of `RipplesEpoch.epoch_window`.
    PAYS: P60r (tasks F10b, F10a; leg `l807.last_write`).
    OUTCOME: proved with an added hypothesis: the band's ends are this file's reading of Planck 2018's error (the record
    names the central value `2.099e-9` only; `Measured.amplitude_value` fixes it). For every band the general form holds.
    MUST NOT ASSUME: `A = 2.099e-9`. ONE OR SET: one measured size (the sky's). READER: does not enter. -/
theorem epoch_window_band (t C a2 A lo hi : ℝ) (ht : 0 < t) (ha : a2 = 16 * Real.log 2 / 9)
    (hC1 : 133.5 < C) (hC2 : C < 134.5) (hlo : 0 < lo) (hAlo : lo ≤ A) (hAhi : A ≤ hi)
    (hA : C / (Real.pi * a2 * (6 * t) ^ 2) = A) :
    133.5 / (36 * (3.1416 * 1.2323) * hi) < t ^ 2 ∧ t ^ 2 < 134.5 / (36 * (3.1415 * 1.2322) * lo) := by
  have l2a := Real.log_two_gt_d9
  have l2b := Real.log_two_lt_d9
  have p1 := Real.pi_gt_d4
  have p2 := Real.pi_lt_d4
  have ha1 : 1.2322 < a2 := by rw [ha]; linarith
  have ha2 : a2 < 1.2323 := by rw [ha]; linarith
  have hpa1 : 3.1415 * 1.2322 < Real.pi * a2 := by nlinarith
  have hpa2 : Real.pi * a2 < 3.1416 * 1.2323 := by nlinarith
  have hden : 0 < Real.pi * a2 * (6 * t) ^ 2 := by positivity
  have hCeq : C = A * (36 * (Real.pi * a2) * t ^ 2) := by
    rw [div_eq_iff hden.ne'] at hA; rw [hA]; ring
  have hA0 : 0 < A := by linarith
  have ht2 : 0 < t ^ 2 := by positivity
  have hX : 0 < Real.pi * a2 := by linarith
  have hhi : 0 < hi := by linarith
  constructor
  · rw [div_lt_iff₀ (by positivity)]
    have h1 : A * (36 * (Real.pi * a2) * t ^ 2) ≤ hi * (36 * (Real.pi * a2) * t ^ 2) :=
      mul_le_mul_of_nonneg_right hAhi (by positivity)
    have h2 : hi * (36 * (Real.pi * a2) * t ^ 2) < hi * (36 * (3.1416 * 1.2323) * t ^ 2) := by
      have : 0 < hi := by linarith
      have : (36 * (Real.pi * a2) * t ^ 2) < (36 * (3.1416 * 1.2323) * t ^ 2) := by nlinarith
      exact mul_lt_mul_of_pos_left this (by linarith)
    nlinarith
  · rw [lt_div_iff₀ (by positivity)]
    have h1 : lo * (36 * (Real.pi * a2) * t ^ 2) ≤ A * (36 * (Real.pi * a2) * t ^ 2) :=
      mul_le_mul_of_nonneg_right hAlo (by positivity)
    have h2 : lo * (36 * (3.1415 * 1.2322) * t ^ 2) < lo * (36 * (Real.pi * a2) * t ^ 2) := by
      have : (36 * (3.1415 * 1.2322) * t ^ 2) < (36 * (Real.pi * a2) * t ^ 2) := by nlinarith
      exact mul_lt_mul_of_pos_left this hlo
    nlinarith

/-- The band instance: `A ∈ [2.070e-9, 2.128e-9]` gives `21210 < t < 21600`. -/
theorem epoch_window_planck_band (t C a2 A : ℝ) (ht : 0 < t) (ha : a2 = 16 * Real.log 2 / 9)
    (hC1 : 133.5 < C) (hC2 : C < 134.5) (hAlo : 2.070e-9 ≤ A) (hAhi : A ≤ 2.128e-9)
    (hA : C / (Real.pi * a2 * (6 * t) ^ 2) = A) :
    21210 < t ∧ t < 21600 := by
  obtain ⟨h1, h2⟩ := epoch_window_band t C a2 A 2.070e-9 2.128e-9 ht ha hC1 hC2 (by norm_num) hAlo hAhi hA
  have e1 : (21210 : ℝ) ^ 2 < 133.5 / (36 * (3.1416 * 1.2323) * 2.128e-9) := by norm_num
  have e2 : 134.5 / (36 * (3.1415 * 1.2322) * 2.070e-9) < (21600 : ℝ) ^ 2 := by norm_num
  constructor <;> nlinarith

/- PLANTED-FALSE P60r (one number changed: the band's lower window edge 21210 to 21330, the central one)
   CHECKED (scratch F6.lean): "error: unsolved goals" (at `e1`: `21330² ≥ 133.5 / (36 · 3.1416 · 1.2323 · 2.128e-9)`)
theorem epoch_window_band_false (t C a2 A : ℝ) (ht : 0 < t) (ha : a2 = 16 * Real.log 2 / 9)
    (hC1 : 133.5 < C) (hC2 : C < 134.5) (hAlo : 2.070e-9 ≤ A) (hAhi : A ≤ 2.128e-9)
    (hA : C / (Real.pi * a2 * (6 * t) ^ 2) = A) : 21330 < t := by
  obtain ⟨h1, h2⟩ := epoch_window_band t C a2 A 2.070e-9 2.128e-9 ht ha hC1 hC2 (by norm_num) hAlo hAhi hA
  have e1 : (21330 : ℝ) ^ 2 < 133.5 / (36 * (3.1416 * 1.2323) * 2.128e-9) := by norm_num
  nlinarith
-/

end P60r

/-! ## S1-hand-interval. `hand_two_rows` for every read inside the reads' last-digit bars -/

section S1

/-- The three reads `hand_two_rows` rests on, each a field bounded by half a unit in its last recorded digit (the record
    gives no error bar for them; this is the bar the printed digits carry). -/
structure HandReads where
  nu : ℝ
  nu_bar : 0.51285 ≤ nu ∧ nu ≤ 0.51295
  ct : ℝ
  ct_bar : 1.875e-4 ≤ ct ∧ ct ≤ 1.885e-4
  x0 : ℝ
  x0_bar : 0.02136992953765 ≤ x0 ∧ x0 ≤ 0.02136992953775

/-- **`hand_two_rows` in the bars: five conjuncts hold for every read; the sixth fails at a corner.**
    For every `ν`, charm-over-top turn `ct` and `x0` inside their last-digit bars: (1) `21 ct < (3/16) x0 < 22 ct`;
    (2) `ν / (2t) < 1.21e-5` past `21330`; (3) `15 · 1.21e-5 < ct`; (4) no frame past `21330` takes a hand equal to
    `ct`; (6) `5.70e-3 < 36 π² ((3/16) x0)² < 5.71e-3`. Conjunct (5) as stated, `ν / ct < 2729`, FAILS at the bars'
    corner `ν = 0.51295`, `ct = 1.875e-4` (`ν / ct > 2735`); what holds in the bars is `ν / ct < 2736 < 56120 - 21480`.
    PAYS: S1-hand-interval (task F10a; legs `l643.hand_numbers`, `l805.hand_strength`; B4a).
    OUTCOME: proved in part: five of six conjuncts robust; conjunct (5)'s `2729` refuted at the corner and replaced by
    `2736`, which keeps its use (the place moves before the join's frame).
    MUST NOT ASSUME: the value equalities `nu_value`, `ctTurn_value`, `x0_value`.
    ONE OR SET: one read per field (each bar is on one instrument's number); the conclusion is about one function read
    by two rows (the ripples' bound and charm over top's turn), so it is about the PAIR of rows.
    READER: does not enter the arithmetic. -/
theorem hand_two_rows_in_bars (h : HandReads) :
    (21 * h.ct < 3 / 16 * h.x0 ∧ 3 / 16 * h.x0 < 22 * h.ct) ∧
    (∀ t : ℝ, 21330 < t → h.nu / (2 * t) < (1.21e-5 : ℝ)) ∧
    15 * (1.21e-5 : ℝ) < h.ct ∧
    (∀ t eps : ℝ, 21330 < t → eps ≤ h.nu / (2 * t) → eps ≠ h.ct) ∧
    (h.nu / h.ct < 2736 ∧ (2736 : ℝ) < 56120 - 21480) ∧
    (5.70e-3 < 36 * Real.pi ^ 2 * (3 / 16 * h.x0) ^ 2 ∧ 36 * Real.pi ^ 2 * (3 / 16 * h.x0) ^ 2 < 5.71e-3) ∧
    ¬ (∀ r : HandReads, r.nu / r.ct < 2729) := by
  obtain ⟨n1, n2⟩ := h.nu_bar
  obtain ⟨c1, c2⟩ := h.ct_bar
  obtain ⟨x1, x2⟩ := h.x0_bar
  have hb : ∀ t : ℝ, 21330 < t → h.nu / (2 * t) < (1.21e-5 : ℝ) := by
    intro t ht
    rw [div_lt_iff₀ (by linarith)]; nlinarith
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  have hp1 : (3.141592 : ℝ) ^ 2 < Real.pi ^ 2 := by nlinarith
  have hp2 : Real.pi ^ 2 < (3.141593 : ℝ) ^ 2 := by nlinarith
  have s1 : (0.0040068 : ℝ) < 3 / 16 * h.x0 := by linarith
  have s2 : 3 / 16 * h.x0 < (0.0040069 : ℝ) := by linarith
  have q1 : (0.0040068 : ℝ) ^ 2 < (3 / 16 * h.x0) ^ 2 := by nlinarith
  have q2 : (3 / 16 * h.x0) ^ 2 < (0.0040069 : ℝ) ^ 2 := by nlinarith
  refine ⟨⟨by linarith, by linarith⟩, hb, by linarith, ?_, ⟨?_, by norm_num⟩, ⟨by nlinarith, by nlinarith⟩, ?_⟩
  · intro t eps ht he hc
    have := hb t ht
    rw [hc] at he
    linarith
  · rw [div_lt_iff₀ (by linarith)]; nlinarith
  · intro hall
    have := hall ⟨0.51295, by norm_num, 1.875e-4, by norm_num, 0.0213699295377, by norm_num⟩
    norm_num at this

/- PLANTED-FALSE S1 (the original conjunct (5) for every read in the bars)
theorem hand_two_rows_bars_false (h : HandReads) : h.nu / h.ct < 2729 := by
  obtain ⟨n1, n2⟩ := h.nu_bar; obtain ⟨c1, c2⟩ := h.ct_bar
  rw [div_lt_iff₀ (by linarith)]; nlinarith
-/

end S1

/-! ## P67. The eighteen `EndToEnd` theorems no entry point reaches, in one statement fixed by the compiler -/

section P67

open CIRISHolon.EndToEnd

/-- **The eighteen unreached theorems as one conjunction** (`END_TO_END_AUDIT_M4.md:66-68`). Each conjunct is
    `type_of% @c`: the compiler reads the statement of `c` from the environment, so nothing is copied by hand; a change
    to any of the eighteen changes this statement with it, and the proof is the eighteen terms themselves.
    PAYS: P67 (task F10a, the produced count of reached theorems; leg `l795.hypothesis_count`).
    OUTCOME: proved as stated. It does not wire the aggregate into an entry point (`end_to_end` is read-only); it gives
    one name an entry point can cite.
    MUST NOT ASSUME: any of the eighteen statements as text. ONE OR SET: the SET of eighteen theorems together.
    READER: does not enter (a statement about theorems). -/
theorem unreached_eighteen :
    (type_of% @link_ground) ∧ (type_of% @link_whole_counts) ∧ (type_of% @link_write_where) ∧
    (type_of% @link_place_move) ∧ (type_of% @link_nu_member) ∧ (type_of% @expansion_at_cell) ∧
    (type_of% @link_x0_share) ∧ (type_of% @link_light_families) ∧ (type_of% @link_nu_rows) ∧
    (type_of% @link_seesaw) ∧ (type_of% @link_proton) ∧ (type_of% @link_walk_cpt) ∧
    (type_of% @three_changes) ∧ (type_of% @steady_no_excess) ∧ (type_of% @hand_two_rows) ∧
    (type_of% @frame_nine_and_shift) ∧ (type_of% @massive_writes_thirds) ∧ (type_of% @diff_hand_window) :=
  ⟨@link_ground, @link_whole_counts, @link_write_where, @link_place_move, @link_nu_member, @expansion_at_cell,
    @link_x0_share, @link_light_families, @link_nu_rows, @link_seesaw, @link_proton, @link_walk_cpt,
    @three_changes, @steady_no_excess, @hand_two_rows, @frame_nine_and_shift, @massive_writes_thirds,
    @diff_hand_window⟩

/- PLANTED-FALSE P67 (one conjunct's proof swapped: `link_ground`'s place given `link_proton`)
   CHECKED (scratch F7.lean): "error: type mismatch"
theorem unreached_false : type_of% @link_ground := @link_proton
-/

end P67

/-! ## DISC-01, in part. The inner offset family's half-trace, derived from the frame -/

section Disc01

open Real Quaternion CIRISHolon.OrderBlind

/-- The frame with its inner split moved by `δ`: the two axis-1 steps `(1 - δ) h₁` (first in time, rightmost) and
    `(1 + δ) h₁` (last); the paper's lengths `1/2 ± d` are `δ = 2 d` (the sign of `δ` is the one that gives the paper's
    minus sign; `δ ↦ -δ` exchanges the two steps). -/
def frameInner (δ : ℝ) (h : Fin 3 → ℝ) : ℍ[ℝ] :=
  rot 0 (h 0) * (rot 1 ((1 + δ) * h 1) * rot 2 (2 * h 2) * rot 1 ((1 - δ) * h 1)) * rot 0 (h 0)

theorem inner_middle (a b c : ℝ) : rot 1 a * rot 2 c * rot 1 b =
    ⟨cos c * cos (a + b), sin c * sin (a - b), cos c * sin (a + b), sin c * cos (a - b)⟩ := by
  simp only [Q.rot1, Q.rot2]
  ext <;> simp [Quaternion.re_mul, Quaternion.imI_mul, Quaternion.imJ_mul, Quaternion.imK_mul, cos_add, sin_add,
    cos_sub, sin_sub] <;> ring

/-- **DISC-01, the family `F_d` from the frame** (paper I, DISC-01; `papers/CLAIMS.tsv:19`).
    With base half-angles `k / 2`, the frame with its inner split moved by `δ` has half-trace
    `F = c₀c₁c₂ - s₀s₂ sin(δ k₁)` (the paper's `c₁c₂c₃ - s₁s₃ sin(2 d k₂)`, axes `1,2,3` here `0,1,2`, `δ = 2d`); at
    `δ = 0` it is the walk's `Λ₀₁₂` half-trace `c₀c₁c₂`.
    PAYS: DISC-01, in part (M1, paper I; leg `l235.top_speed_is_light`).
    OUTCOME: proved in part: the family is derived from the frame. NOT proved: that every `δ ≠ 0` has momenta
    arbitrarily near zero with group speed `|∇F|² / (1 - F²) > 1` (the ray and the trigonometric remainder bound are not
    written here).
    MUST NOT ASSUME: the form of `F_d` (computed from `OrderBlind.rot`).
    ONE OR SET: ONE frame of one walker at one momentum. READER: does not enter. -/
theorem inner_offset_trace (δ : ℝ) (k : Fin 3 → ℝ) :
    (frameInner δ (fun a => k a / 2)).re
      = cos (k 0) * cos (k 1) * cos (k 2) - sin (k 0) * sin (k 2) * sin (δ * k 1) := by
  unfold frameInner
  rw [inner_middle, Q.pal0]
  have e1 : (1 + δ) * (k 1 / 2) + (1 - δ) * (k 1 / 2) = k 1 := by ring
  have e2 : (1 + δ) * (k 1 / 2) - (1 - δ) * (k 1 / 2) = δ * k 1 := by ring
  rw [e1, e2, show 2 * (k 2 / 2) = k 2 by ring, show 2 * (k 0 / 2) = k 0 by ring]
  ring

/- PLANTED-FALSE DISC-01 (one direction changed: the offset term's sign)
theorem inner_offset_false (δ : ℝ) (k : Fin 3 → ℝ) :
    (frameInner δ (fun a => k a / 2)).re
      = cos (k 0) * cos (k 1) * cos (k 2) + sin (k 0) * sin (k 2) * sin (δ * k 1) := by
  rw [inner_offset_trace]
-/

end Disc01

/-! ## P48. The candidate class's defining predicate, and the 132 are exactly its members -/

section P48

open GaugeGroup

/-- The class the record admits (`GaugeGroup` header, `GROUP1_STAKE.md`): an algebra of the thirty (`groups`), a highest
    weight in Dynkin labels of its rank with nonnegative labels, of dimension 2 to 32. -/
def InClass (c : Cand) : Prop :=
  c.g ∈ groups ∧ c.hw.length = c.g.rank ∧ NN c.hw ∧ 2 ≤ c.g.dim c.hw ∧ c.g.dim c.hw ≤ 32

theorem box_facts : ∀ (bs : List Nat), ∀ l ∈ box bs, l.length = bs.length ∧ NN l
  | [], l, hl => by simp [box] at hl; subst hl; simp [NN]
  | b :: bs, l, hl => by
    simp only [box, List.mem_flatMap, List.mem_map, List.mem_range] at hl
    obtain ⟨t, _, rest, hr, rfl⟩ := hl
    obtain ⟨h1, h2⟩ := box_facts bs rest hr
    refine ⟨by simp [h1], ?_⟩
    intro x hx
    simp only [List.mem_cons] at hx
    rcases hx with rfl | hx
    · omega
    · exact h2 x hx

set_option maxRecDepth 1000000 in
theorem keys_nodup : (bigSummary.map fun x => (x.1, x.2.1)).Nodup := by decide

/-- **`GaugeGroup.candidates` lists exactly the class, each member once: 132.**
    A candidate is in the list exactly when it satisfies `InClass` (the "only if" from the list's construction, the "if"
    is `candidates_complete`); the list has no repeat (its names and labels, read through `candidates_summary`, are
    distinct); so the class has exactly 132 members and the count `4 of 132` covers every candidate of the class.
    PAYS: P48 (paper II's leg `l645.gauge_group_4_of_132`; END_TO_END_SHORT_2 strengthening item 6).
    OUTCOME: proved in part: completeness over the irreps of the thirty algebras is proved; `InClass` names the thirty
    as the list `groups` (the record's "compact simple of rank at most 8, E8 having none below 248"); that `groups` is
    every such algebra (the Cartan classification) is not proved here.
    MUST NOT ASSUME: that the list's construction is complete (`InClass` does not mention `box` or `labelBound`).
    ONE OR SET: the SET of candidates. READER: does not enter. -/
theorem candidates_exactly_class :
    (∀ c : Cand, c ∈ candidates ↔ InClass c) ∧ candidates.Nodup ∧ candidates.toFinset.card = 132 := by
  have hmem : ∀ c : Cand, c ∈ candidates ↔ InClass c := by
    intro c
    constructor
    · intro hc
      simp only [candidates, candidatesOf, List.mem_flatMap, List.mem_map] at hc
      obtain ⟨g, hg, hw, hhw, rfl⟩ := hc
      simp only [Alg.irreps, List.mem_filter, inRange, Bool.and_eq_true, decide_eq_true_eq] at hhw
      obtain ⟨hb, h2, h32⟩ := hhw
      obtain ⟨hl, hn⟩ := box_facts _ hw hb
      exact ⟨hg, by simpa using hl, hn, h2, h32⟩
    · rintro ⟨hg, hl, hn, h2, h32⟩
      exact candidates_complete c.g hg c.hw hl hn h2 h32
  have hnd : candidates.Nodup := by
    have h : candidates.map (fun c => (c.g.name, c.hw)) = bigSummary.map fun x => (x.1, x.2.1) := by
      rw [← candidates_summary, List.map_map]; rfl
    have := keys_nodup
    rw [← h] at this
    exact List.Nodup.of_map _ this
  refine ⟨hmem, hnd, ?_⟩
  rw [List.toFinset_card_of_nodup hnd, candidates_count]

/- PLANTED-FALSE P48 (one number changed: 132 to 131)
theorem candidates_exactly_false : candidates.toFinset.card = 131 := by
  rw [List.toFinset_card_of_nodup candidates_exactly_class.2.1, candidates_count]
-/

end P48


/-! ## The ledger of this file

PROVED AS STATED: DISC-04-weight (`reweighted_thirds`), DISC-01-outer (`Q.outer_offset_conjugate`), DISC-03
  (`Q.beat_signed_symmetry`, `Q.beat_axis_and_inverse`), P29 (`Q.frame_turn_conjugate`), P47r (`middles_odd_count`),
  P44r (`act_at_thetaStar`; the identification of the walk's act with `θ*` stays, as the item says), S11-ruled-walk
  (`chain_ruled_walk`, `RuledWalk.ofRuled`, `chain_ruled_via_walk`), P56r (`hand_last_move_read`), P58r
  (`hand_steady_read`, the steadiness `hX` named), P67 (`unreached_eighteen`).
PROVED WITH AN ADDED HYPOTHESIS: P60r (`epoch_window_band` for every band; `epoch_window_planck_band` on the band
  `[2.070e-9, 2.128e-9]`, this file's reading of Planck 2018's one sigma).
PROVED IN PART: DISC-01 (`inner_offset_trace`: `F_d` derived from the frame; the group-speed violation near zero is
  left), S1-hand-interval (`hand_two_rows_in_bars`: five conjuncts robust in the last-digit bars; conjunct (5)'s `2729`
  refuted at a corner, `2736` proved), P48 (`candidates_exactly_class`: the list is exactly `InClass`, without repeats,
  132; that `groups` is every compact simple algebra of rank at most 8 is left).
REFUTED: P15r part (a) (`frame_half_turn_middle`: the frame at `(t₁, t₂, 8)` is `k` for every `t₁, t₂`); part (b), the
  converse off `t₃ ≡ 8 (mod 16)`, not proved.

NOT ATTEMPTED (no theorem; the reason in one line each):
  DISC-02, DISC-02-count  the cyclotomic valuation argument for every `L` and the axis reduction are not in Lean.
  P02r   a float model (round to nearest, unit roundoff) for a kernel tier is not in Lean or Mathlib's reach here.
  P50, P51  `ReadAny`'s carriers restated for the floors and an interval enclosure were not written.
  P65    W-SHARP's centroid closed form is not stated on the record in a form found here.
  P38    which read place's share the "27 distinct" counts is not fixed in Lean; the slice tables were not re-reduced.
  P05, P06, P18, P20  the kept carriers' beat, the leak as a function of `k`, `R_f` and the kept operator on frame
         weights are not Lean objects.
  P30    `NODES.md`'s orbits as a table were not entered.
  P21    the beat's blocks at leading order are not in Lean.
  P14    no map joins `WalkCPT`'s spin-and-bath action to `share`'s sub-steps.
  P27r, P26r  need B7a's link phase space and the determinant's expansion.
  P25r   the two-walker Floquet operator is not a Lean object in the `F + J B` form.
  P23r   the contact's derivation from the walk is not written (F3).
  P35    the improper integral in `G` is not in Lean.
  P22    the pair-transfer expansion is not defined in Lean.
  P24    the travel's link dependence is not in Lean.
  P36-P37  the drive's response is not defined in Lean.
  P17    U8 and X2 are not Lean objects.
  P70    the join's Dirac coupling is not a Lean object.
  P68    the derivation B19 to B21 is owed in prose. -/

end

end CIRISHolon.Paid4
