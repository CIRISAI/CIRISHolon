/-
CIRISHolon.WriteWhere: where a record is written, from the read's own definition.

The read is `Read.read n e v = e v + (1 - e) (n . v) n`, with `n . n = 1`. A state along the axis
is one with `v = (n . v) n` (`Along`). The read's taken branch on a unit state `v`, read with width
zero, has weight `(1 - n . v) / 2` (`taken`; the form of `ClosedGroup.lossChance_eq`), and its
kept branch the rest (`ForceWholeAct.branches_whole`).

PROVED.

  1. No outcome on the axis.
  * `across_sq`             For a unit axis, the squared length across it is `v . v - (n . v)^2`.
  * `along_iff_across`      A state lies along the axis exactly when nothing lies across it.
  * `read_fixes_along`      A state along the axis is fixed by the read, at every width `e`.
  * `change_sq`             The read moves a state by `(1 - e)^2 (v . v - (n . v)^2)` in squared
                            length.
  * `no_change_iff`         The read leaves a state alone exactly when `e = 1` or the state lies
                            along the axis; for `e ≠ 1`, exactly when it lies along the axis.
  * `spread_zero_iff`       At width zero, on a unit state, the outcome's spread
                            `taken (1 - taken)` is zero exactly when the state lies along the
                            axis: the outcome is certain.
  * `taken_zero_iff`        The taken branch has weight zero exactly when the state is the axis
                            itself, `v = n`; at `v = -n` it has weight one (`taken_neg`).
  * `still_read_writes_nothing`
                            A read that does not change, on a state along its axis at every
                            site: the state is fixed, every unit site's outcome is certain, and
                            matter and antimatter keep the same count at every frame
                            (`StraightLine.no_change_no_matter_read`, step 5).

  2. An off-axis record fades.
  * `share_after_read`      One read along `n'` takes a record's share along `n` to
                            `e (n . v) + (1 - e) (n' . v) (n . n')`.
  * `record_share`          A record written along `n`, read `m` times along `n'` with
                            `c = (n . n')^2`, keeps the share `c + e^m (1 - c)` along `n`: the part
                            along `n'` is kept, the part across `n'` falls by the factor `e` a read.
  * `record_share_zero_width`  At `e = 0` the share is `c` from the first read on.
  * `record_whole_at_c_one` For `c = 1` the record is kept whole at every read: keep `1`.
  * `record_across_fades`   For `0 ≤ e < 1` the part across the new axis tends to zero.
  * `record_not_whole`      For `c < 1`, `0 ≤ e < 1`, the record is not whole after any read.

  3. A change of axis acts at every site.
  * `along_iff_c`           A unit axis `n` lies along a unit axis `n'` exactly when `(n . n')^2 = 1`.
  * `every_site_changes`    A state along `n` at every site of a finite set `S`, with nonzero
                            amplitude, is fixed by the read about `n` and moved at every site of `S`
                            by the read about `n'` when `(n . n')^2 < 1` and `e ≠ 1`: the count of
                            moved sites is `card S`.

  4. `record_at_the_change` The record kept whole after a change of the read's axis is the record
                            written at that change; records written before it fade.

THE TRAVEL. Everything here is on one site, reads only. The walk's travel between reads turns a
state by the hop (`ReadLeak.hop_keep`) before the next read; for a held state on the half-offset
grid that gives the record's `7.873 %` a beat (RENT-CUT-1). That statement is not proved here.
-/
import Mathlib.Analysis.SpecificLimits.Basic
import Mathlib.Tactic
import CIRISHolon.Read
import CIRISHolon.StraightLine

namespace CIRISHolon.WriteWhere

open CIRISHolon CIRISHolon.Read CIRISHolon.StraightLine

noncomputable section

/-- A state lies along the axis `n`. -/
def Along (n v : Vec) : Prop := ∀ i, v i = dot n v * n i

/-- The weight of the width-zero read's taken branch on a unit state: `(1 - n . v) / 2`. -/
def taken (n v : Vec) : ℝ := (1 - dot n v) / 2

/-- The spread of the read's outcome: taken times kept. -/
def spread (n v : Vec) : ℝ := taken n v * (1 - taken n v)

theorem dot_comm (v w : Vec) : dot v w = dot w v := by simp only [dot]; ring

/-- The part of `v` across `n`. -/
def across (n v : Vec) : Vec := fun i => v i - dot n v * n i

/-- **The squared length across a unit axis** is `v . v - (n . v)^2`. -/
theorem across_sq (n v : Vec) (hn : dot n n = 1) :
    dot (across n v) (across n v) = dot v v - dot n v ^ 2 := by
  have h : dot (across n v) (across n v) = dot v v - 2 * dot n v * dot n v + dot n v ^ 2 * dot n n := by
    simp only [across, dot]; ring
  rw [h, hn]; ring

/-- A vector whose squared length is zero is zero. -/
theorem zero_of_dot_self (w : Vec) (h : dot w w = 0) : ∀ i, w i = 0 := by
  simp only [dot] at h
  have h0 : w 0 = 0 := by nlinarith [sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 2)]
  have h1 : w 1 = 0 := by nlinarith [sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 2)]
  have h2 : w 2 = 0 := by nlinarith [sq_nonneg (w 0), sq_nonneg (w 1), sq_nonneg (w 2)]
  intro i; fin_cases i
  · exact h0
  · exact h1
  · exact h2

/-- **Along exactly when nothing lies across.** -/
theorem along_iff_across (n v : Vec) (hn : dot n n = 1) :
    Along n v ↔ dot v v - dot n v ^ 2 = 0 := by
  rw [← across_sq n v hn]
  constructor
  · intro h
    have : across n v = 0 := by funext i; simp only [across, Pi.zero_apply]; rw [← h i]; ring
    rw [this]; simp [dot]
  · intro h i
    have := zero_of_dot_self _ h i
    simp only [across] at this
    linarith

/-! ## 1. No outcome on the axis -/

/-- **A state along the axis is fixed by the read**, at every width. -/
theorem read_fixes_along (n : Vec) (e : ℝ) (v : Vec) (h : Along n v) : read n e v = v := by
  funext i
  simp only [Read.read]
  linear_combination (e - 1) * h i

/-- **What the read moves.** The squared length of the change is `(1 - e)^2` times what lies across. -/
theorem change_sq (n : Vec) (hn : dot n n = 1) (e : ℝ) (v : Vec) :
    dot (fun i => read n e v i - v i) (fun i => read n e v i - v i)
      = (1 - e) ^ 2 * (dot v v - dot n v ^ 2) := by
  rw [← across_sq n v hn]
  simp only [Read.read, across, dot]
  ring

/-- **The read leaves a state alone exactly when `e = 1` or the state lies along the axis.** -/
theorem no_change_iff (n : Vec) (hn : dot n n = 1) (e : ℝ) (v : Vec) :
    read n e v = v ↔ e = 1 ∨ Along n v := by
  constructor
  · intro h
    have hc := change_sq n hn e v
    have hz : (fun i => read n e v i - v i) = (0 : Vec) := by funext i; rw [h]; simp
    rw [hz] at hc
    simp only [dot, Pi.zero_apply, mul_zero, add_zero] at hc
    rcases mul_eq_zero.mp hc.symm with h1 | h1
    · left; nlinarith [sq_nonneg (1 - e)]
    · right; exact (along_iff_across n v hn).mpr h1
  · rintro (h | h)
    · rw [h]; exact read_one n v
    · exact read_fixes_along n e v h

/-- For `e ≠ 1`, the read leaves a state alone exactly when it lies along the axis. -/
theorem no_change_iff_of_ne (n : Vec) (hn : dot n n = 1) (e : ℝ) (he : e ≠ 1) (v : Vec) :
    read n e v = v ↔ Along n v := by
  rw [no_change_iff n hn e v]
  exact ⟨fun h => h.resolve_left he, Or.inr⟩

/-- **At width zero the outcome is certain exactly on the axis.** On a unit state, the spread
    `taken (1 - taken) = (1 - (n . v)^2) / 4` is zero exactly when the state lies along `n`. -/
theorem spread_zero_iff (n : Vec) (hn : dot n n = 1) (v : Vec) (hv : dot v v = 1) :
    spread n v = 0 ↔ Along n v := by
  have e : spread n v = (dot v v - dot n v ^ 2) / 4 := by
    simp only [spread, taken]; rw [hv]; ring
  rw [e, along_iff_across n v hn]
  constructor <;> intro h <;> linarith

/-- **The taken branch has weight zero exactly at the axis itself.** For unit `n` and `v`. -/
theorem taken_zero_iff (n : Vec) (hn : dot n n = 1) (v : Vec) (hv : dot v v = 1) :
    taken n v = 0 ↔ v = n := by
  constructor
  · intro h
    have hd : dot n v = 1 := by simp only [taken] at h; linarith
    have hz : dot (fun i => v i - n i) (fun i => v i - n i) = 0 := by
      have : dot (fun i => v i - n i) (fun i => v i - n i) = dot v v - 2 * dot n v + dot n n := by
        simp only [dot]; ring
      rw [this, hv, hn, hd]; ring
    funext i
    have := zero_of_dot_self _ hz i
    simp only at this
    linarith
  · intro h; rw [h, taken, hn]; ring

/-- At the opposite state the taken branch has weight one. -/
theorem taken_neg (n : Vec) (hn : dot n n = 1) : taken n (-n) = 1 := by
  have : dot n (-n) = -dot n n := by simp only [dot, Pi.neg_apply]; ring
  rw [taken, this, hn]; ring

/-- **A read that does not change writes nothing** (step 5). On a state along the read's axis at every
    site: the read fixes it; at every site where it has unit length the outcome is certain; and with
    that read at every frame, matter and antimatter keep the same count at every frame
    (`StraightLine.no_change_no_matter_read`). -/
theorem still_read_writes_nothing (S : Spin Vec) (n : Vec) (hn : dot n n = 1) (e : ℝ)
    (ψ0 : Site → Vec) (h0 : ∀ x, Along n (ψ0 x)) :
    siteRead n e ψ0 = ψ0 ∧
    (∀ x, dot (ψ0 x) (ψ0 x) = 1 → spread n (ψ0 x) = 0) ∧
    (∀ k, alongAxis n (matterRun (walkFrame S) (fun _ => siteRead n e) ψ0 k)
      = alongAxis n (antiRun (walkFrame S) (fun _ => siteRead n e) ψ0 k)) :=
  ⟨siteRead_fixes n e ψ0 (fun x i => h0 x i),
    fun x hx => (spread_zero_iff n hn (ψ0 x) hx).mpr (h0 x),
    no_change_no_matter_read S n hn e ψ0 (fun x i => h0 x i)⟩

/-! ## 2. An off-axis record fades -/

/-- **One read along `n'`** takes the share along `n` to `e (n . v) + (1 - e) (n' . v) (n . n')`. -/
theorem share_after_read (n n' : Vec) (e : ℝ) (v : Vec) :
    dot n (read n' e v) = e * dot n v + (1 - e) * dot n' v * dot n n' := by
  simp only [Read.read, dot]; ring

/-- The reads along `n'` keep the part along `n'` (`Read.dot_read`). -/
theorem along_new_kept (n' : Vec) (hn' : dot n' n' = 1) (e : ℝ) (v : Vec) (m : ℕ) :
    dot n' ((read n' e)^[m] v) = dot n' v := by
  induction m with
  | zero => rfl
  | succ m ih => rw [Function.iterate_succ_apply', dot_read n' hn' e, ih]

/-- **The record's share after `m` reads** along `n'`: `c + e^m (1 - c)` with `c = (n . n')^2`. -/
theorem record_share (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) (e : ℝ) (m : ℕ) :
    dot n ((read n' e)^[m] n) = dot n n' ^ 2 + e ^ m * (1 - dot n n' ^ 2) := by
  induction m with
  | zero => simp [hn]
  | succ m ih =>
    rw [Function.iterate_succ_apply', share_after_read, ih, along_new_kept n' hn' e n m,
      dot_comm n' n]
    ring

/-- **At width zero** the share is `c` from the first read on. -/
theorem record_share_zero_width (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) (m : ℕ)
    (hm : 1 ≤ m) : dot n ((read n' 0)^[m] n) = dot n n' ^ 2 := by
  rw [record_share n n' hn hn' 0 m, zero_pow (by omega)]; ring

/-- **For `c = 1` the record is kept whole**: keep `1` at every read and every width. -/
theorem record_whole_at_c_one (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) (e : ℝ)
    (hc : dot n n' ^ 2 = 1) (m : ℕ) : dot n ((read n' e)^[m] n) = 1 := by
  rw [record_share n n' hn hn' e m, hc]; ring

/-- **The part across the new axis fades.** For `0 ≤ e < 1` the share tends to `c`: the excess
    `e^m (1 - c)` tends to zero. -/
theorem record_across_fades (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) (e : ℝ)
    (he0 : 0 ≤ e) (he1 : e < 1) :
    Filter.Tendsto (fun m : ℕ => dot n ((read n' e)^[m] n) - dot n n' ^ 2) Filter.atTop (nhds 0) := by
  have h : (fun m : ℕ => dot n ((read n' e)^[m] n) - dot n n' ^ 2)
      = fun m : ℕ => e ^ m * (1 - dot n n' ^ 2) := by
    funext m; rw [record_share n n' hn hn' e m]; ring
  rw [h]
  have := (tendsto_pow_atTop_nhds_zero_of_lt_one he0 he1).mul_const (1 - dot n n' ^ 2)
  simpa using this

/-- **For `c < 1` the record is not whole after any read** (`0 ≤ e < 1`). -/
theorem record_not_whole (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) (e : ℝ)
    (he0 : 0 ≤ e) (he1 : e < 1) (hc : dot n n' ^ 2 < 1) (m : ℕ) (hm : 1 ≤ m) :
    dot n ((read n' e)^[m] n) < 1 := by
  rw [record_share n n' hn hn' e m]
  have hp : e ^ m < 1 := pow_lt_one₀ he0 he1 (by omega)
  nlinarith

/-! ## 3. A change of axis acts at every site -/

/-- **A unit axis lies along another exactly when `(n . n')^2 = 1`.** -/
theorem along_iff_c (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) :
    Along n' n ↔ dot n n' ^ 2 = 1 := by
  rw [along_iff_across n' n hn', hn, dot_comm n' n]
  constructor <;> intro h <;> linarith

/-- A scaled state lies along `n'` exactly when the state does, for a nonzero amplitude. -/
theorem along_smul (n' v : Vec) (a : ℝ) (ha : a ≠ 0) : Along n' (a • v) ↔ Along n' v := by
  have hd : dot n' (a • v) = a * dot n' v := by simp only [dot, Pi.smul_apply, smul_eq_mul]; ring
  constructor
  · intro h i
    have hi := h i
    rw [hd] at hi
    simp only [Pi.smul_apply, smul_eq_mul] at hi
    have : a * (v i - dot n' v * n' i) = 0 := by linarith
    have := (mul_eq_zero.mp this).resolve_left ha
    linarith
  · intro h i
    rw [hd]
    simp only [Pi.smul_apply, smul_eq_mul]
    rw [h i]; ring

open Classical in
/-- **A change of axis acts at every site.** A state along `n` at every site, with nonzero amplitude,
    is fixed by the read about `n`; for `e ≠ 1` and `(n . n')^2 < 1` the read about `n'` moves it at
    every site of a finite set `S`, so the count of moved sites is `card S`. -/
theorem every_site_changes (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) (e : ℝ)
    (he : e ≠ 1) (hc : dot n n' ^ 2 < 1) (a : Site → ℝ) (ha : ∀ x, a x ≠ 0) (S : Finset Site) :
    siteRead n e (fun x => a x • n) = (fun x => a x • n) ∧
    (∀ x, siteRead n' e (fun y => a y • n) x ≠ a x • n) ∧
    (S.filter (fun x => siteRead n' e (fun y => a y • n) x ≠ a x • n)).card = S.card := by
  have hmoved : ∀ x, siteRead n' e (fun y => a y • n) x ≠ a x • n := by
    intro x h
    have h' : read n' e (a x • n) = a x • n := h
    rw [no_change_iff_of_ne n' hn' e he, along_smul n' n (a x) (ha x), along_iff_c n n' hn hn'] at h'
    linarith
  refine ⟨?_, hmoved, ?_⟩
  · apply siteRead_fixes
    intro x i
    have : Along n (a x • n) := (along_smul n n (a x) (ha x)).mpr (fun i => by rw [hn]; ring)
    exact this i
  · rw [Finset.filter_true_of_mem (fun x _ => hmoved x)]

/-! ## 4. Where a record is written -/

/-- **The record kept whole after a change of the read's axis is the record written at that change;
    records written before it fade.** With the read's axis changed from `n` to `n'`, `(n . n')^2 < 1`,
    and the width `0 ≤ e < 1`: a record written along `n'` is kept whole by every later read; a record
    written along `n` is not whole after any read, its share is `c + e^m (1 - c)`, and its part across
    `n'` fades to zero; and the change acts at every site of the holder. -/
theorem record_at_the_change (n n' : Vec) (hn : dot n n = 1) (hn' : dot n' n' = 1) (e : ℝ)
    (he0 : 0 ≤ e) (he1 : e < 1) (hc : dot n n' ^ 2 < 1) :
    (∀ (m : ℕ) (b : ℝ), (read n' e)^[m] (b • n') = b • n') ∧
    (∀ m : ℕ, 1 ≤ m → dot n ((read n' e)^[m] n) < 1) ∧
    (∀ m : ℕ, dot n ((read n' e)^[m] n) = dot n n' ^ 2 + e ^ m * (1 - dot n n' ^ 2)) ∧
    Filter.Tendsto (fun m : ℕ => dot n ((read n' e)^[m] n) - dot n n' ^ 2) Filter.atTop (nhds 0) ∧
    (∀ (a : Site → ℝ), (∀ x, a x ≠ 0) → ∀ x, siteRead n' e (fun y => a y • n) x ≠ a x • n) := by
  refine ⟨fun m b => ?_, record_not_whole n n' hn hn' e he0 he1 hc,
    record_share n n' hn hn' e, record_across_fades n n' hn hn' e he0 he1,
    fun a ha => (every_site_changes n n' hn hn' e (ne_of_lt he1) hc a ha ∅).2.1⟩
  apply Function.iterate_fixed
  apply read_fixes_along
  intro i
  simp only [dot, Pi.smul_apply, smul_eq_mul]
  simp only [dot] at hn'
  linear_combination (-(b * n' i)) * hn'

end

end CIRISHolon.WriteWhere
