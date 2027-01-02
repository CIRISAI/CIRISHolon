/-
# The matter excess is made by the change of the read, with matter and antimatter in one bath

Step 5 of the straight line runs matter and antimatter as two runs that never meet. In a hot bath they do meet:
leptons and antileptons annihilate, and the heavy neutral states turn one into the other. This file keeps step 5
with the two in one bath, writes the excess as a sum over frames, and gives its sign and its ceiling for a read of
one direction among any number of them. The three-family run stands on it (campaign 121).

## PROVED

1. NO CHANGE, NO MATTER, IN ONE BATH. In a frame the antimatter is read, the two travel together, the matter is read
   (`run`). If the read does not change, the matter is the antimatter read once more at every frame, whatever the two
   do to each other on the way (`steady_read`), so their counts are one (`no_change_no_matter_together`). With a
   travel that leaves the other sector out this is step 5's own pair of runs (`apart_is_step5`).
2. NOTHING TO READ, NO MATTER. Where the reads change nothing that is there, the two sectors are equal
   (`unread_no_matter`). A tau that lies along the one filled direction makes no excess.
3. THE EXCESS IS A SUM OVER FRAMES. The whole excess sits in one gap, the matter less the antimatter read once more
   (`excess_is_gap`). A frame carries the old gap on and adds the change of the read on what is there (`gap_step`).
4. THE SIGN. A read keeps the count (`taken_trace`). What it takes from what is there, weighed by what lasts, is twice
   the covariance of the two over the read's own weights (`taken_pairing`). One filled direction counts by what lasts
   on it against the mean of what lasts (`one_filled`). On the record's two directions, one filled and washed and one
   kept, the sign is the same for every share (`two_directions`).
5. THE CEILING. With what is there at most `c` and what lasts at most one, the read's part is at most `c / 2`, for
   any number of directions, any row of the read and any washing (`ceiling`).
6. WHAT THE TWO SHARE. The heavy states feed both sectors and take back from both. With their count kept beside the
   two (`runWith`), 1 and 3 stand as they are (`steady_read_shared`, `no_change_no_matter_shared`, `gap_step_shared`).
7. THE HIGGS GOES WITH THE NET. Every reaction that changes the net of the leptons by one changes the net of the
   Higgs by one, and no read does. So with nothing else touching the Higgs its net is the leptons' net at every frame
   (`higgs_is_net`).

## WHAT THIS DOES NOT GIVE

* The size. It is the run's: the rates, the heavy states' masses and the read's strength set it.
* 4 and 5 for a filling or a washing that joins two directions; they are stated where both are diagonal.
* Which of the two orders our matter runs in. The sign is against the other order's.

## RELATIONAL

The read is the one thing that tells the sectors apart, and only by standing at the other end of the frame. A read
that is the same at both ends of every frame tells nothing, in one bath as in two.

## CREDIT

Step 5 and the two orders: `StraightLine.lean`, `WalkCPT.lean`. The read as the tau's damping of what joins its
direction to the others: R. Barbieri, P. Creminelli, A. Strumia and N. Tetradis (2000), A. Abada, S. Davidson,
F.-X. Josse-Michaux, M. Losada and A. Riotto (2006). The ceiling is G. Grüss's inequality (1935).
-/
import CIRISHolon.StraightLine
import Mathlib.LinearAlgebra.Matrix.Trace

namespace CIRISHolon.ExcessSum

open CIRISHolon.StraightLine

section Frames

variable {Y : Type*}

/-- Matter and antimatter after `n` frames in one bath. In a frame the
    antimatter is read, the two travel together, the matter is read. The
    travel `e n a b` is one sector's own law with the other beside it, the
    same law for both. -/
def run (e : ℕ → Y → Y → Y) (R : ℕ → Y → Y) (y0 : Y) : ℕ → Y × Y
  | 0 => (y0, y0)
  | n + 1 =>
    (R n (e n (run e R y0 n).1 (R n (run e R y0 n).2)),
      e n (R n (run e R y0 n).2) (run e R y0 n).1)

/-- With a travel that leaves the other sector out, the two parts are step 5's
    matter run and antimatter run. -/
theorem apart_is_step5 {Y : Type} (E R : ℕ → Y → Y) (y0 : Y) (n : ℕ) :
    run (fun n a _ => E n a) R y0 n = (matterRun E R y0 n, antiRun E R y0 n) := by
  induction n with
  | zero => rfl
  | succ n ih => simp only [run, ih, matterRun, antiRun]

/-- With a read that does not change, the matter is the antimatter read once
    more, at every frame, whatever the two do to each other on the way. -/
theorem steady_read (e : ℕ → Y → Y → Y) (R : Y → Y) (y0 : Y) (h0 : R y0 = y0) (n : ℕ) :
    (run e (fun _ => R) y0 n).1 = R (run e (fun _ => R) y0 n).2 := by
  induction n with
  | zero => exact h0.symm
  | succ n ih => simp only [run, ← ih]

/-- **No change, no matter, in one bath.** A read that keeps the count and does
    not change leaves the two sectors with one count at every frame. -/
theorem no_change_no_matter_together {Z : Type*} (e : ℕ → Y → Y → Y) (R : Y → Y) (y0 : Y)
    (tr : Y → Z) (h0 : R y0 = y0) (htr : ∀ y, tr (R y) = tr y) (n : ℕ) :
    tr (run e (fun _ => R) y0 n).1 = tr (run e (fun _ => R) y0 n).2 := by
  rw [steady_read e R y0 h0 n, htr]

/-- Where the reads change nothing that is there, the two sectors are equal:
    a read along the one direction that is filled makes no excess. -/
theorem unread_no_matter (e : ℕ → Y → Y → Y) (R : ℕ → Y → Y) (y0 : Y) (S : Set Y)
    (h0 : y0 ∈ S) (hS : ∀ n a b, a ∈ S → b ∈ S → e n a b ∈ S) (hR : ∀ n, ∀ y ∈ S, R n y = y)
    (n : ℕ) : (run e R y0 n).1 = (run e R y0 n).2 ∧ (run e R y0 n).1 ∈ S := by
  induction n with
  | zero => exact ⟨rfl, h0⟩
  | succ n ih =>
    obtain ⟨h, hm⟩ := ih
    have hm2 : (run e R y0 n).2 ∈ S := h ▸ hm
    have hk := hS n _ _ hm hm2
    simp only [run]
    rw [hR n _ hm2, h] at *
    rw [hR n _ (hS n _ _ hm2 hm2)]
    exact ⟨rfl, hS n _ _ hm2 hm2⟩

end Frames

section Linear

variable {Y : Type*} [AddCommGroup Y]

/-- What the matter holds over the antimatter read once more. -/
def gap (e : ℕ → Y → Y → Y) (R : ℕ → Y →+ Y) (y0 : Y) (n : ℕ) : Y :=
  (run e (fun n => R n) y0 n).1 - R n (run e (fun n => R n) y0 n).2

/-- The gap carries the whole excess: a read that keeps the count adds nothing. -/
theorem excess_is_gap {Z : Type*} [AddCommGroup Z] (e : ℕ → Y → Y → Y) (R : ℕ → Y →+ Y)
    (y0 : Y) (tr : Y →+ Z) (htr : ∀ n y, tr (R n y) = tr y) (n : ℕ) :
    tr (run e (fun n => R n) y0 n).1 - tr (run e (fun n => R n) y0 n).2 = tr (gap e R y0 n) := by
  rw [gap, map_sub, htr]

/-- **The excess is made by the change of the read, frame by frame.** With a
    source `s` and the two linear parts `F` (what a sector does to itself) and
    `G` (what the other does to it), the gap after a frame is the old gap
    carried by `F - G` and read, plus the change of the read on what is there. -/
theorem gap_step (s : ℕ → Y) (F G R : ℕ → Y →+ Y) (y0 : Y) (n : ℕ) :
    gap (fun n a b => s n + F n a + G n b) R y0 (n + 1) =
      R n ((F n - G n) (gap (fun n a b => s n + F n a + G n b) R y0 n))
        + (R n - R (n + 1)) (run (fun n a b => s n + F n a + G n b) (fun n => R n) y0 (n + 1)).2 := by
  simp only [gap, run, AddMonoidHom.sub_apply, map_add, map_sub]
  abel

end Linear

section Shared

variable {Y B : Type*}

/-- The two sectors in one bath, with what they share: the counts of the heavy
    states, which feed both and take back from both. `c` is the law of the
    shared part, `e` one sector's law with the shared part and the other
    sector beside it. -/
def runWith (c : ℕ → B → Y → Y → B) (e : ℕ → B → Y → Y → Y) (R : ℕ → Y → Y) (b0 : B) (y0 : Y) :
    ℕ → B × Y × Y
  | 0 => (b0, y0, y0)
  | n + 1 =>
    (c n (runWith c e R b0 y0 n).1 (runWith c e R b0 y0 n).2.1 (R n (runWith c e R b0 y0 n).2.2),
      R n (e n (runWith c e R b0 y0 n).1 (runWith c e R b0 y0 n).2.1
        (R n (runWith c e R b0 y0 n).2.2)),
      e n (runWith c e R b0 y0 n).1 (R n (runWith c e R b0 y0 n).2.2)
        (runWith c e R b0 y0 n).2.1)

/-- With a shared part that stays at nothing this is `run`. -/
theorem shared_nothing (e : ℕ → Y → Y → Y) (R : ℕ → Y → Y) (y0 : Y) (n : ℕ) :
    (runWith (fun _ _ _ _ => ()) (fun n _ a b => e n a b) R () y0 n).2 = run e R y0 n := by
  induction n with
  | zero => rfl
  | succ n ih => simp only [runWith, run, ← ih]

/-- A read that does not change leaves the matter the antimatter read once more,
    also when the two feed on one count and give back to it. -/
theorem steady_read_shared (c : ℕ → B → Y → Y → B) (e : ℕ → B → Y → Y → Y) (R : Y → Y) (b0 : B)
    (y0 : Y) (h0 : R y0 = y0) (n : ℕ) :
    (runWith c e (fun _ => R) b0 y0 n).2.1 = R (runWith c e (fun _ => R) b0 y0 n).2.2 := by
  induction n with
  | zero => exact h0.symm
  | succ n ih => simp only [runWith, ← ih]

/-- **No change, no matter, with the heavy states' count kept.** -/
theorem no_change_no_matter_shared {Z : Type*} (c : ℕ → B → Y → Y → B) (e : ℕ → B → Y → Y → Y)
    (R : Y → Y) (b0 : B) (y0 : Y) (tr : Y → Z) (h0 : R y0 = y0) (htr : ∀ y, tr (R y) = tr y)
    (n : ℕ) :
    tr (runWith c e (fun _ => R) b0 y0 n).2.1 = tr (runWith c e (fun _ => R) b0 y0 n).2.2 := by
  rw [steady_read_shared c e R b0 y0 h0 n, htr]

/-- The excess frame by frame with a shared part. What the shared part gives is
    the same for both sectors, so it is not in the gap; it stands in what is
    there, which the change of the read acts on. -/
theorem gap_step_shared {Y : Type*} [AddCommGroup Y] (c : ℕ → B → Y → Y → B) (s : ℕ → B → Y)
    (F G R : ℕ → Y →+ Y) (b0 : B) (y0 : Y) (n : ℕ) :
    let w := runWith c (fun n b x y => s n b + F n x + G n y) (fun n => R n) b0 y0
    (w (n + 1)).2.1 - R (n + 1) (w (n + 1)).2.2 =
      R n ((F n - G n) ((w n).2.1 - R n (w n).2.2)) + (R n - R (n + 1)) (w (n + 1)).2.2 := by
  simp only [runWith, AddMonoidHom.sub_apply, map_add, map_sub]
  abel

/-- **The Higgs' net is the leptons' net.** A sector holds its leptons and its
    Higgs. If each travel changes the net of the one by as much as the net of
    the other, and a read changes neither count, the two nets are one at every
    frame. -/
theorem higgs_is_net {M Z : Type*} [AddCommGroup Z] (tr : M → Z)
    (c : ℕ → B → M × Z → M × Z → B) (e : ℕ → B → M × Z → M × Z → M × Z) (R : ℕ → M → M)
    (b0 : B) (y0 : M × Z) (htr : ∀ n x, tr (R n x) = tr x)
    (he : ∀ n b x y, tr (e n b x y).1 - tr (e n b y x).1 - (tr x.1 - tr y.1) =
      (e n b x y).2 - (e n b y x).2 - (x.2 - y.2)) (n : ℕ) :
    let w := runWith c e (fun n x => (R n x.1, x.2)) b0 y0 n
    w.2.1.2 - w.2.2.2 = tr w.2.1.1 - tr w.2.2.1 := by
  induction n with
  | zero => simp only [runWith, sub_self]
  | succ n ih =>
    simp only [runWith, htr] at ih ⊢
    generalize runWith c e (fun n x => (R n x.1, x.2)) b0 y0 n = w at ih ⊢
    have h := he n w.1 w.2.1 (R n w.2.2.1, w.2.2.2)
    simp only [htr] at h
    rw [ih] at h
    exact (sub_left_injective h).symm

end Shared

section Three

open Matrix

variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-- What one read of the direction `t` takes from a matrix: the parts that join
    `t` to the rest. -/
def taken (t : ι → ℝ) (X : Matrix ι ι ℝ) : Matrix ι ι ℝ :=
  vecMulVec t t * X + X * vecMulVec t t - (2 : ℝ) • (vecMulVec t t * X * vecMulVec t t)

/-- The mean of `v` over the weights `t j ^ 2`. -/
def mean (t v : ι → ℝ) : ℝ := ∑ j, t j ^ 2 * v j

omit [DecidableEq ι] in
theorem trace_vec (t : ι → ℝ) (M : Matrix ι ι ℝ) :
    (vecMulVec t t * M).trace = ∑ i, ∑ j, t i * t j * M j i := by
  simp only [Matrix.trace, Matrix.diag_apply, Matrix.mul_apply, vecMulVec_apply]

omit [DecidableEq ι] in
/-- A read keeps the count. -/
theorem taken_trace (t : ι → ℝ) (ht : ∑ j, t j ^ 2 = 1) (X : Matrix ι ι ℝ) :
    (taken t X).trace = 0 := by
  have hp : vecMulVec t t * vecMulVec t t = vecMulVec t t := by
    ext i j
    simp only [Matrix.mul_apply, vecMulVec_apply]
    have : ∀ k, t i * t k * (t k * t j) = t i * t j * t k ^ 2 := fun k => by ring
    simp only [this, ← Finset.mul_sum, ht, mul_one]
  rw [taken, Matrix.trace_sub, Matrix.trace_add, Matrix.trace_smul, Matrix.trace_mul_comm X,
    Matrix.trace_mul_cycle, hp, smul_eq_mul]
  ring

/-- **The sign law.** What a read takes from what is there, weighed by what
    lasts, is twice the covariance of the two over the read's weights. -/
theorem taken_pairing (t n v : ι → ℝ) :
    (diagonal v * taken t (diagonal n)).trace =
      2 * (mean t (fun j => n j * v j) - mean t n * mean t v) := by
  have h1 : (diagonal v * (vecMulVec t t * diagonal n)).trace = mean t (fun j => n j * v j) := by
    simp only [Matrix.trace, Matrix.diag_apply, diagonal_mul, mul_diagonal, vecMulVec_apply, mean]
    exact Finset.sum_congr rfl fun j _ => by ring
  have h2 : (diagonal v * (diagonal n * vecMulVec t t)).trace = mean t (fun j => n j * v j) := by
    simp only [Matrix.trace, Matrix.diag_apply, diagonal_mul, vecMulVec_apply, mean]
    exact Finset.sum_congr rfl fun j _ => by ring
  have h3 : (diagonal v * (vecMulVec t t * diagonal n * vecMulVec t t)).trace
      = mean t n * mean t v := by
    simp only [Matrix.trace, Matrix.diag_apply, diagonal_mul, Matrix.mul_apply (M := _ * _),
      mul_diagonal, vecMulVec_apply, mean, Finset.sum_mul, Finset.mul_sum]
    exact Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => by ring
  rw [taken, mul_sub, mul_add, Matrix.trace_sub, Matrix.trace_add, h1, h2, Matrix.mul_smul,
    Matrix.trace_smul, h3, smul_eq_mul]
  ring

/-- One filled direction `j`: the read's part has the sign of what lasts on `j`
    against the mean of what lasts. -/
theorem one_filled (t v : ι → ℝ) (j : ι) (c : ℝ) :
    (diagonal v * taken t (diagonal (Pi.single j c))).trace =
      2 * (t j ^ 2 * c * (v j - mean t v)) := by
  rw [taken_pairing]
  have h1 : mean t (fun i => (Pi.single j c : ι → ℝ) i * v i) = t j ^ 2 * c * v j := by
    rw [mean, Finset.sum_eq_single j]
    · simp only [Pi.single_eq_same]; ring
    · intro i _ hi; simp only [Pi.single_eq_of_ne hi]; ring
    · intro h; exact absurd (Finset.mem_univ j) h
  have h2 : mean t (Pi.single j c) = t j ^ 2 * c := by
    rw [mean, Finset.sum_eq_single j]
    · simp only [Pi.single_eq_same]
    · intro i _ hi; simp only [Pi.single_eq_of_ne hi, mul_zero]
    · intro h; exact absurd (Finset.mem_univ j) h
  rw [h1, h2]; ring

/-- Two directions, the record's walk: one filled and washed (`v`), the other
    at rest and kept (`1`). The read's part has one sign for every share `p`. -/
theorem two_directions (p c v : ℝ) (hp : 0 ≤ p) (hp1 : p ≤ 1) (hc : 0 ≤ c) (hv : v ≤ 1) :
    (diagonal ![v, 1] * taken ![Real.sqrt p, Real.sqrt (1 - p)] (diagonal ![c, 0])).trace =
        -(2 * (p * (1 - p) * c * (1 - v))) ∧
      (diagonal ![v, 1] * taken ![Real.sqrt p, Real.sqrt (1 - p)] (diagonal ![c, 0])).trace ≤ 0 := by
  have e : (diagonal ![v, 1] * taken ![Real.sqrt p, Real.sqrt (1 - p)] (diagonal ![c, 0])).trace =
      -(2 * (p * (1 - p) * c * (1 - v))) := by
    rw [taken_pairing]
    simp only [mean, Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one,
      Real.sq_sqrt hp, Real.sq_sqrt (sub_nonneg.mpr hp1)]
    ring
  refine ⟨e, ?_⟩
  rw [e]
  have : 0 ≤ p * (1 - p) * c * (1 - v) :=
    mul_nonneg (mul_nonneg (mul_nonneg hp (sub_nonneg.mpr hp1)) hc) (sub_nonneg.mpr hv)
  linarith

/-- **The ceiling.** With what is there between `0` and `c` and what lasts
    between `0` and `1`, no set of directions, no row of the read and no washing
    makes the read's part larger than `c / 2`. -/
theorem ceiling (t n v : ι → ℝ) (ht : ∑ j, t j ^ 2 = 1) (c : ℝ)
    (hn : ∀ j, 0 ≤ n j ∧ n j ≤ c) (hv : ∀ j, 0 ≤ v j ∧ v j ≤ 1) :
    |(diagonal v * taken t (diagonal n)).trace| ≤ c / 2 := by
  have hw : ∀ j, 0 ≤ t j ^ 2 := fun j => sq_nonneg _
  have m1 : mean t (fun j => n j * v j) ≤ mean t n :=
    Finset.sum_le_sum fun j _ => mul_le_mul_of_nonneg_left
      (by nlinarith [hn j, hv j]) (hw j)
  have m2 : mean t (fun j => n j * v j) ≤ c * mean t v := by
    rw [mean, mean, Finset.mul_sum]
    exact Finset.sum_le_sum fun j _ => by nlinarith [hn j, hv j, hw j, mul_nonneg (hw j) (hv j).1]
  have m3 : 0 ≤ mean t (fun j => n j * v j) :=
    Finset.sum_nonneg fun j _ => mul_nonneg (hw j) (mul_nonneg (hn j).1 (hv j).1)
  have m4 : mean t n + c * mean t v - c ≤ mean t (fun j => n j * v j) := by
    have : mean t (fun j => n j * v j) - mean t n - c * mean t v + c =
        ∑ j, t j ^ 2 * ((c - n j) * (1 - v j)) := by
      have hc : c = ∑ j, t j ^ 2 * c := by rw [← Finset.sum_mul, ht, one_mul]
      simp only [mean, Finset.mul_sum]
      nth_rewrite 2 [hc]
      rw [← Finset.sum_sub_distrib, ← Finset.sum_sub_distrib, ← Finset.sum_add_distrib]
      exact Finset.sum_congr rfl fun j _ => by ring
    have h : 0 ≤ ∑ j, t j ^ 2 * ((c - n j) * (1 - v j)) :=
      Finset.sum_nonneg fun j _ => mul_nonneg (hw j)
        (mul_nonneg (sub_nonneg.mpr (hn j).2) (sub_nonneg.mpr (hv j).2))
    linarith
  have a0 : 0 ≤ mean t n := Finset.sum_nonneg fun j _ => mul_nonneg (hw j) (hn j).1
  have b0 : 0 ≤ mean t v := Finset.sum_nonneg fun j _ => mul_nonneg (hw j) (hv j).1
  have a1 : mean t n ≤ c := by
    calc mean t n ≤ ∑ j, t j ^ 2 * c :=
          Finset.sum_le_sum fun j _ => mul_le_mul_of_nonneg_left (hn j).2 (hw j)
      _ = c := by rw [← Finset.sum_mul, ht, one_mul]
  have b1 : mean t v ≤ 1 := by
    calc mean t v ≤ ∑ j, t j ^ 2 * 1 :=
          Finset.sum_le_sum fun j _ => mul_le_mul_of_nonneg_left (hv j).2 (hw j)
      _ = 1 := by simp only [mul_one, ht]
  rw [taken_pairing, abs_le]
  constructor <;> nlinarith [sq_nonneg (mean t v - 1 / 2), sq_nonneg (mean t n - c / 2),
    sq_nonneg (mean t n - c * mean t v), sq_nonneg (mean t n + c * mean t v - c)]

end Three

/- PLANTED FALSE (must fail): a read that changes leaves the matter the antimatter read once more.
theorem steady_read_planted {Y : Type*} (e : ℕ → Y → Y → Y) (R : ℕ → Y → Y) (y0 : Y) (h0 : ∀ n, R n y0 = y0) (n : ℕ) :
    (run e R y0 n).1 = R n (run e R y0 n).2 := by
  with_reducible exact steady_read e (R n) y0 (h0 n) n
-/

/- PLANTED FALSE (must fail): the excess sits in the matter less the antimatter, with no sum over frames.
theorem gap_step_planted {Y : Type*} [AddCommGroup Y] (s : ℕ → Y) (F G R : ℕ → Y →+ Y) (y0 : Y) (n : ℕ) :
    gap (fun n a b => s n + F n a + G n b) R y0 (n + 1) =
      R n ((F n - G n) (gap (fun n a b => s n + F n a + G n b) R y0 n)) := by
  with_reducible exact gap_step s F G R y0 n
-/

/- PLANTED FALSE (must fail): with a shared part the gap is carried on and nothing is added.
theorem gap_step_shared_planted {Y B : Type*} [AddCommGroup Y] (c : ℕ → B → Y → Y → B) (s : ℕ → B → Y)
    (F G R : ℕ → Y →+ Y) (b0 : B) (y0 : Y) (n : ℕ) :
    let w := runWith c (fun n b x y => s n b + F n x + G n y) (fun n => R n) b0 y0
    (w (n + 1)).2.1 - R (n + 1) (w (n + 1)).2.2 = R n ((F n - G n) ((w n).2.1 - R n (w n).2.2)) := by
  with_reducible exact gap_step_shared c s F G R b0 y0 n
-/

/- PLANTED FALSE (must fail): the Higgs' net is the leptons' net whatever the travel does.
theorem higgs_is_net_planted {B M Z : Type*} [AddCommGroup Z] (tr : M → Z)
    (c : ℕ → B → M × Z → M × Z → B) (e : ℕ → B → M × Z → M × Z → M × Z) (R : ℕ → M → M)
    (b0 : B) (y0 : M × Z) (htr : ∀ n x, tr (R n x) = tr x) (n : ℕ) :
    let w := runWith c e (fun n x => (R n x.1, x.2)) b0 y0 n
    w.2.1.2 - w.2.2.2 = tr w.2.1.1 - tr w.2.2.1 := by
  with_reducible exact higgs_is_net tr c e R b0 y0 htr (fun _ _ _ _ => rfl) n
-/

/- PLANTED FALSE (must fail): the sign law without the mean of what is there.
theorem taken_pairing_planted {ι : Type*} [Fintype ι] [DecidableEq ι] (t n v : ι → ℝ) :
    (Matrix.diagonal v * taken t (Matrix.diagonal n)).trace = 2 * mean t (fun j => n j * v j) := by
  with_reducible exact taken_pairing t n v
-/

/- PLANTED FALSE (must fail): the ceiling is a quarter.
theorem ceiling_planted {ι : Type*} [Fintype ι] [DecidableEq ι] (t n v : ι → ℝ) (ht : ∑ j, t j ^ 2 = 1) (c : ℝ)
    (hn : ∀ j, 0 ≤ n j ∧ n j ≤ c) (hv : ∀ j, 0 ≤ v j ∧ v j ≤ 1) :
    |(Matrix.diagonal v * taken t (Matrix.diagonal n)).trace| ≤ c / 4 := by
  with_reducible exact ceiling t n v ht c hn hv
-/

/- PLANTED FALSE (must fail): on the record's two directions the sign is the other one.
theorem two_directions_planted (p c v : ℝ) (hp : 0 ≤ p) (hp1 : p ≤ 1) (hc : 0 ≤ c) (hv : v ≤ 1) :
    (Matrix.diagonal ![v, 1] * taken ![Real.sqrt p, Real.sqrt (1 - p)] (Matrix.diagonal ![c, 0])).trace =
        2 * (p * (1 - p) * c * (1 - v)) := by
  with_reducible exact (two_directions p c v hp hp1 hc hv).1
-/

end CIRISHolon.ExcessSum
