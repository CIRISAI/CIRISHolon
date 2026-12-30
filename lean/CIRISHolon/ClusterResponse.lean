import Mathlib

/-! Algebra of the homogeneous tagged response. Each other label joins
    the tagged parity class independently with probability p. The physical
    reduction to these conditional samples is separate from the identities. -/
namespace CIRISHolon.ClusterResponse
noncomputable section
open Finset

def diff (f : ℕ → ℝ) (i : ℕ) := f (i+1) - f i

def average (p : ℝ) (f : ℕ → ℝ) : ℕ → ℕ → ℝ
  | 0 => f
  | n+1 => fun i => (1-p) * average p f n i + p * average p f n (i+1)

theorem diff_average (p : ℝ) (f : ℕ → ℝ) (n i : ℕ) :
    average p f n (i+1) - average p f n i = average p (diff f) n i := by
  induction n generalizing i with
  | zero => rfl
  | succ n ih =>
    simp only [average, ← ih]
    ring

/-- A spectator first retained with probability q, then with p, is retained
    with probability qp. The local observable inside the cone is arbitrary. -/
theorem thinning (p q : ℝ) (f : ℕ → ℝ) (n j : ℕ) :
    average q (fun k => average p f k j) n 0 = average (q*p) f n j := by
  suffices h : ∀ i j, average q (fun k => average p f k j) n i =
      average (q*p) (average p f i) n j by simpa [average] using h 0 j
  induction n with
  | zero => intros; rfl
  | succ n ih =>
    intro i j
    have commute (g : ℕ → ℝ) (m l : ℕ) :
        average (q*p) (fun x => (1-p)*g x + p*g (x+1)) m l =
          (1-p)*average (q*p) g m l + p*average (q*p) g m (l+1) := by
      induction m generalizing l with
      | zero => rfl
      | succ m step => simp only [average, step]; ring
    simp only [average, ih, commute]
    ring

/-- Exact finite-population linked expansion for one component of the
    observable or either derivative. No thermodynamic limit is used. -/
theorem linked (p : ℝ) (n : ℕ) (f : ℕ → ℝ) (i : ℕ) :
    average p f n i = ∑ k ∈ range (n+1), (n.choose k : ℝ) * p^k * (diff^[k] f) i := by
  induction n generalizing f with
  | zero => simp [average]
  | succ n ih =>
    have step : average p f (n+1) i = average p f n i + p * average p (diff f) n i := by
      rw [average, ← diff_average]
      ring
    let term (k : ℕ) := (n.choose k : ℝ) * p^k * (diff^[k] f) i
    have pad : ∑ k ∈ range (n+1), term k = ∑ k ∈ range (n+2), term k := by
      rw [sum_range_succ _ (n+1)]
      simp [term, Nat.choose_eq_zero_of_lt (Nat.lt_succ_self n)]
    rw [step, ih f, ih (diff f), pad, sum_range_succ' term (n+1),
      sum_range_succ' (fun k => ((n+1).choose k : ℝ) * p^k * (diff^[k] f) i) (n+1),
      add_right_comm, mul_sum, ← sum_add_distrib]
    congr 1
    · apply sum_congr rfl
      intro k _
      simp only [term, Nat.choose_succ_succ, Nat.cast_add, pow_succ, Function.iterate_succ_apply]
      ring
    · simp [term]

/-- If a tail of total mass t is bounded componentwise by B, add the
    difference between the extrapolant and the sampled probability sum. -/
theorem tail_bound {ι : Type*} (s : Finset ι) (w f : ι → ℝ) (B estimate sampled : ℝ)
    (hw : ∀ i ∈ s, 0 ≤ w i) (hf : ∀ i ∈ s, |f i| ≤ B) :
    |estimate - (sampled + ∑ i ∈ s, w i * f i)| ≤
      |estimate - sampled| + (∑ i ∈ s, w i) * B := by
  rw [← sub_sub, sum_mul]
  refine (abs_sub _ _).trans (add_le_add_right ?_ _)
  refine (abs_sum_le_sum_abs _ _).trans (sum_le_sum ?_)
  intro i hi
  rw [abs_mul, abs_of_nonneg (hw i hi)]
  exact mul_le_mul_of_nonneg_left (hf i hi) (hw i hi)

/-- The first-pulse transverse characteristic factor when every spectator
    contributes either identity or a single averaged conditional phase. -/
theorem first_pulse (p z : ℂ) (n : ℕ) :
    (1 + p * (z - 1))^n = ∑ k ∈ range (n+1), (p*z)^k * (1-p)^(n-k) * n.choose k := by
  rw [show 1 + p * (z - 1) = p*z + (1-p) by ring, add_pow]

end
end CIRISHolon.ClusterResponse

#print axioms CIRISHolon.ClusterResponse.linked
#print axioms CIRISHolon.ClusterResponse.thinning
#print axioms CIRISHolon.ClusterResponse.tail_bound
#print axioms CIRISHolon.ClusterResponse.first_pulse
