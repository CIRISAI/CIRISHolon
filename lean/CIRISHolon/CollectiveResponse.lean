import CIRISHolon.ClusterResponse

/-! Occupation lift and the two incidence passes of RCA-COLLECTIVE-1.
    The intertwining premise is on generators, not on their exponentials. -/
namespace CIRISHolon.CollectiveResponse
open Matrix Finset
noncomputable section

variable {X Y : Type*} [AddCommGroup X] [Module ℂ X] [AddCommGroup Y] [Module ℂ Y]

/-- Normalized orbit amplitudes: sum over the labels of each orbit once. -/
theorem orbit_norm {ι κ : Type*} [Fintype ι] [Fintype κ] [DecidableEq κ]
    (orbit : ι → κ) (onto : Function.Surjective orbit) (p : κ → ℝ) :
    (∑ i, p (orbit i) / ((univ.filter fun j => orbit j = orbit i).card : ℝ)) = ∑ k, p k := by
  rw [← Finset.sum_fiberwise univ orbit]
  refine sum_congr rfl ?_
  intro k _
  let s := univ.filter fun j => orbit j = k
  obtain ⟨j, hj⟩ := onto k
  have pos : 0 < s.card := card_pos.mpr ⟨j, mem_filter.mpr ⟨mem_univ _, hj⟩⟩
  calc
    _ = ∑ _i ∈ s, p k / (s.card : ℝ) := by
      refine sum_congr rfl ?_
      intro i hi
      rw [(mem_filter.mp hi).2]
    _ = p k := by rw [sum_const, nsmul_eq_mul, mul_div_cancel₀ _ (by positivity)]

/-- One spectator at contact with the tag can change its spin by swapping
    with the tag. The ladder weight is unchanged on reversing the move. -/
theorem reverse_weight (a b : ℕ) (ha : 0 < a) :
    Real.sqrt ((a : ℝ) * (b+1)) = Real.sqrt (((b+1 : ℕ) : ℝ) * ((↑(a-1) : ℝ)+1)) := by
  rw [Nat.cast_sub ha, Nat.cast_one, sub_add_cancel, Nat.cast_add, Nat.cast_one, mul_comm]

/-- Intertwining a single step suffices for every term of a polynomial pulse. -/
theorem lifted_power (U : X →ₗ[ℂ] X) (V : Y →ₗ[ℂ] Y) (L : X →ₗ[ℂ] Y)
    (step : ∀ x, L (U x) = V (L x)) (x : X) (k : ℕ) :
    L (U^[k] x) = V^[k] (L x) := by
  induction k with
  | zero => rfl
  | succ k ih => rw [Function.iterate_succ_apply', Function.iterate_succ_apply', step, ih]

theorem lifted_pulse (U : X →ₗ[ℂ] X) (V : Y →ₗ[ℂ] Y) (L : X →ₗ[ℂ] Y)
    (step : ∀ x, L (U x) = V (L x)) (x : X) (d : ℕ) (c : ℕ → ℂ) :
    L (∑ k ∈ range (d+1), c k • U^[k] x) = ∑ k ∈ range (d+1), c k • V^[k] (L x) := by
  simp only [map_sum, _root_.map_smul, lifted_power U V L step]

variable {ι κ : Type*} [Fintype ι] [Fintype κ]

theorem incidence (B : Matrix κ ι ℂ) (D : Matrix κ κ ℂ) (x : ι → ℂ) :
    (Bᴴ * D * B).mulVec x = (Bᴴ * D).mulVec (B.mulVec x) := by
  rw [Matrix.mulVec_mulVec]

omit [Fintype ι] in
theorem contact_hermitian (B : Matrix κ ι ℂ) (D : Matrix κ κ ℂ) (h : Dᴴ = D) :
    (Bᴴ * D * B)ᴴ = Bᴴ * D * B := by
  simp only [conjTranspose_mul, conjTranspose_conjTranspose, h, Matrix.mul_assoc]

/-- A tagged observable preserving excitation count needs a return across
    the cut. Single off-diagonal insertions between retained states vanish. -/
theorem single_crossing (P Q F : Matrix ι ι ℂ) (pq : P * Q = 0) (qp : Q * P = 0) :
    P * (Q * F * P + P * F * Q) * P = 0 := by
  rw [Matrix.mul_add, ← Matrix.mul_assoc P (Q * F), ← Matrix.mul_assoc P Q, pq,
    Matrix.zero_mul, Matrix.zero_mul, zero_add, Matrix.mul_assoc P,
    Matrix.mul_assoc _ Q, qp, Matrix.mul_zero, Matrix.mul_zero]

/-- Equal orbit sums imply the one-step identity used in lifted_pulse.
    Scale factors convert the per-label amplitude to the orbit amplitude. -/
theorem orbit_step [DecidableEq κ] (orbit : ι → κ) (s : κ → ℂ)
    (A : Matrix ι ι ℂ) (B : Matrix κ κ ℂ)
    (rows : ∀ i k, (∑ j ∈ univ.filter (fun j => orbit j = k), A i j) * s k =
      s (orbit i) * B (orbit i) k) (x : κ → ℂ) (i : ι) :
    (A.mulVec (fun j => s (orbit j) * x (orbit j))) i = s (orbit i) * B.mulVec x (orbit i) := by
  simp only [mulVec, dotProduct]
  rw [← sum_fiberwise univ orbit, Finset.mul_sum]
  refine sum_congr rfl ?_
  intro k _
  rw [← mul_assoc, ← rows i k, Finset.sum_mul, Finset.sum_mul]
  refine sum_congr rfl ?_
  intro j hj
  rw [(mem_filter.mp hj).2, mul_assoc]

end
end CIRISHolon.CollectiveResponse

#print axioms CIRISHolon.CollectiveResponse.orbit_norm
#print axioms CIRISHolon.CollectiveResponse.lifted_pulse
#print axioms CIRISHolon.CollectiveResponse.incidence
#print axioms CIRISHolon.CollectiveResponse.contact_hermitian
#print axioms CIRISHolon.CollectiveResponse.single_crossing
