/-
CIRISHolon.Paid7: owed item P38 of `conformance/unify/PAID_THEOREMS.md` ("27 distinct shares of the 36 held patterns";
not attempted in the first and second rounds), paid in Lean (third round, 2026-12-19).

The statement is the one `study/forward/WEAK_LINKS.md` (leg `steelman.l818.shares_step_order`, item 2) gives and
STEELMAN.md line 360 reads: the shares of the 36 patterns held at exactly one place, each at its held place, take
exactly 27 distinct values, by kernel reduction over the grid as `HeldPatterns.held_count` is.

  * `heldPlace t` : the first place at which `t` is held (`heldFlags`); for a pattern held at exactly one place it is
    that place (`heldPlace_heldAt`, `heldAt_eq_heldPlace`).
  * `one_place_shares_27` : the image of the 36 one-place patterns under `t ↦ share (grid8 (vec8 t)) (heldPlace t)`
    has 27 elements.

Method: each such share is `r + s √2` with `(r, s) = qshare` rational, computed exactly in `ℤ[√2]`
(`share_eq_qshare`); `(r, s) ↦ r + s √2` is injective by the irrationality of `√2` (`qsqrt2_injective`); the count of
distinct rational pairs is a kernel reduction (`decide +kernel`, no `native_decide`).

OUTCOME: proved as stated. ONE thing or the SET: each share is of one held pattern at its one place; the count is
over the set of 36. READER: the held read at the pattern's place (the diagonal read of `HeldPatterns`); no kept reader.
Items not attempted in this round: P30 (the 36 nodes of NODES.md are zeros of a real-analytic map, with eight
off-axis nodes at `arcsin (1 / phi)`; not finite), and the other not-attempted items (each needs a Lean object the
table names as absent, or is not a finite statement).
-/
import CIRISHolon.HeldPatterns

namespace CIRISHolon.Paid7

open CIRISHolon.StraightLine CIRISHolon.HeldPatterns

/-- The first place at which `t` is held, read off `heldFlags`. -/
def heldPlace (t : Fin 8 × Fin 8 × Fin 8) : ℕ := (heldFlags (vec8 t)).idxOf true

/-- The share at place `p`, as the rational pair `(r, s)` of `r + s √2`, computed exactly in `ℤ[√2]`. -/
def qshare (j : Axis → Fin 8) (p : ℕ) : ℚ × ℚ :=
  let y := PhiZ2 j
  let num := cumZ2 j p * conjZ2 y
  let den : ℤ := y.re ^ 2 - 2 * y.im ^ 2
  ((num.re : ℚ) / den, (num.im : ℚ) / den)

/-- `(r, s) ↦ r + s √2`. -/
noncomputable def qsqrt2 (q : ℚ × ℚ) : ℝ := (q.1 : ℝ) + (q.2 : ℝ) * Real.sqrt 2

theorem qsqrt2_injective : Function.Injective qsqrt2 := by
  rintro ⟨a, b⟩ ⟨c, d⟩ h
  simp only [qsqrt2] at h
  by_cases hbd : b = d
  · subst hbd
    have : (a : ℝ) = c := by linarith
    have hac : a = c := by exact_mod_cast this
    rw [hac]
  · exfalso
    have hne : ((b : ℝ) - d) ≠ 0 := by
      intro h0; apply hbd; exact_mod_cast (by linarith : (b : ℝ) = d)
    have hs : Real.sqrt 2 = (((c - a) / (b - d) : ℚ) : ℝ) := by
      push_cast
      field_simp
      linarith
    exact irrational_sqrt_two.ne_rat _ hs

/-- On the grid, wherever `Phi ≠ 0`, the share is `qsqrt2 (qshare j p)`. -/
theorem share_eq_qshare (j : Axis → Fin 8) (hP : Phi (grid8 j) ≠ 0) (p : ℕ) :
    share (grid8 j) p = qsqrt2 (qshare j p) := by
  have hPz : PhiZ2 j ≠ 0 := (Phi_ne_zero_iff_Z2 j).mp hP
  set y := PhiZ2 j with hy
  set num := cumZ2 j p * conjZ2 y with hnum
  set den : ℤ := y.re ^ 2 - 2 * y.im ^ 2 with hden_def
  have hconj : f2 (conjZ2 y) ≠ 0 := by
    intro h0
    have hc : conjZ2 y = 0 := (f2_eq_zero_iff _).mp h0
    apply hPz
    ext
    · have hre := congrArg Zsqrtd.re hc; simpa [conjZ2] using hre
    · have him := congrArg Zsqrtd.im hc; simpa [conjZ2] using him
  have hdenR : (den : ℝ) ≠ 0 := by
    rw [hden_def, ← f2_mul_conjZ2 y]
    exact mul_ne_zero (fun h => hPz ((f2_eq_zero_iff _).mp h)) hconj
  have hsh : share (grid8 j) p = (num.re + num.im * Real.sqrt 2) / den := by
    rw [share, cum_model, Phi_model, div_div_div_cancel_right₀ (by norm_num : (2 : ℝ) ≠ 0)]
    rw [← f2_apply num, show f2 num = f2 (cumZ2 j p) * f2 (conjZ2 y) from map_mul f2 _ _]
    rw [hden_def, ← f2_mul_conjZ2 y]
    exact (mul_div_mul_right _ _ hconj).symm
  rw [hsh]
  simp only [qsqrt2, qshare]
  rw [← hy, ← hnum, ← hden_def]
  push_cast
  field_simp

/-- A pattern held at exactly one place is held at `heldPlace`. -/
theorem heldPlace_heldAt (t : Fin 8 × Fin 8 × Fin 8)
    (h : (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 1) :
    ∃ hp : heldPlace t < 15, HeldAt (grid8 (vec8 t)) ⟨heldPlace t, hp⟩ := by
  obtain ⟨p, hp⟩ := Finset.card_eq_one.mp h
  have hpm : p ∈ Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p := by rw [hp]; simp
  have hheld : HeldAt (grid8 (vec8 t)) p := (Finset.mem_filter.mp hpm).2
  have hflag : (heldFlags (vec8 t))[p.val]'(by rw [heldFlags_length]; exact p.isLt) = true := by
    rw [heldFlags_get]; exact (heldAt_iff_Z2 _ _).mp hheld
  have hmem : true ∈ heldFlags (vec8 t) := by rw [← hflag]; exact List.getElem_mem _
  have hlt : heldPlace t < (heldFlags (vec8 t)).length := List.idxOf_lt_length_iff.mpr hmem
  rw [heldFlags_length] at hlt
  refine ⟨hlt, ?_⟩
  rw [heldAt_iff_Z2, ← heldFlags_get]
  exact List.idxOf_get (l := heldFlags (vec8 t)) (by rw [heldFlags_length]; exact hlt)

/-- A pattern held at exactly one place: that place is `heldPlace`. -/
theorem heldAt_eq_heldPlace (t : Fin 8 × Fin 8 × Fin 8)
    (h : (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 1)
    (p : Fin 15) (hp : HeldAt (grid8 (vec8 t)) p) : p.val = heldPlace t := by
  obtain ⟨hlt, hq⟩ := heldPlace_heldAt t h
  obtain ⟨r, hr⟩ := Finset.card_eq_one.mp h
  have h1 : p ∈ Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p := by simp [hp]
  have h2 : (⟨heldPlace t, hlt⟩ : Fin 15) ∈ Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p := by
    simp [hq]
  rw [hr, Finset.mem_singleton] at h1 h2
  rw [h1, ← h2]

/-- The 36 one-place patterns, through the fast flags. -/
theorem onePlace_filter_eq :
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 1) =
    (Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 => heldPlaceCount (vec8 t) = 1) := by
  apply Finset.filter_congr
  intro t _
  rw [heldPlaceCount_eq]

/-- The kernel count: 27 distinct rational pairs among the 36. -/
theorem onePlace_qshares_27 :
    ((Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 => heldPlaceCount (vec8 t) = 1).image
      (fun t => qshare (vec8 t) (heldPlace t))).card = 27 := by
  decide +kernel

/-- **P38. The shares of the 36 patterns held at exactly one place, each at its held place, take exactly 27
    distinct values.** -/
theorem one_place_shares_27 :
    ((Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 1).image
      (fun t => share (grid8 (vec8 t)) (heldPlace t))).card = 27 := by
  have himg : ((Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 1).image
      (fun t => share (grid8 (vec8 t)) (heldPlace t))) =
      ((Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 => heldPlaceCount (vec8 t) = 1).image
      (fun t => qshare (vec8 t) (heldPlace t))).image qsqrt2 := by
    rw [Finset.image_image, ← onePlace_filter_eq]
    apply Finset.image_congr
    intro t ht
    have h1 := (Finset.mem_filter.mp (Finset.mem_coe.mp ht)).2
    obtain ⟨hlt, hq⟩ := heldPlace_heldAt t h1
    have hheld : Held (grid8 (vec8 t)) := ⟨_, hq⟩
    exact share_eq_qshare _ (held_Phi_ne_zero _ hheld) _
  rw [himg, Finset.card_image_of_injective _ qsqrt2_injective, onePlace_qshares_27]

/- PLANTED-FALSE P38 (CHECKED: built against this module, fails with "unsolved goals 27 = 26"): 27 changed to 26.
theorem one_place_shares_26_planted :
    ((Finset.univ.filter fun t : Fin 8 × Fin 8 × Fin 8 =>
      (Finset.univ.filter fun p : Fin 15 => HeldAt (grid8 (vec8 t)) p).card = 1).image
      (fun t => share (grid8 (vec8 t)) (heldPlace t))).card = 26 := by
  rw [one_place_shares_27]
-/

end CIRISHolon.Paid7
