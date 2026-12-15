/-
CIRISHolon.OneSpeed: the walk's supercharge, what it keeps at one loop, and why light and the electron do not share
one price as an identity (`conformance/unify/ONE_SPEED_NOTE.md`, forms `conformance/unify/one_speed/FORMS.md`).

PROVED:

  * `quad_of_sq`, `beat_law`  A frame `S - i A` with `A² = 1 - S²` obeys the quadratic law `X² = 2 S X - 1`; the beat
                         `U = s - i v·σ`, `s² + |v|² = 1`, does (`sig_sq`: `(v·σ)² = |v|²`).
  * `carrier_law`        The four-band carrier `mix θ · diag(U, U⁻¹) · mix θ` obeys the same law with
                         `S = s cos 2θ` at every `θ`: at every strength of the read (`θ = K_b / 2`, `S = cos Φ`).
                         `mix_cheb` (`mix 2φ - 2 cos φ mix φ = -1`) and `middle` are its steps.
  * `transfer_law`       The selectron's transfer `B = [[2S, -1], [1, 0]]` on `(φ t, φ (t-1))` obeys it too.
  * `intertwine`         The supercharge `Q (a, b) = a χ + b (X - 2S) χ` carries the selectron's transfer into the
                         word's frame: `X Q = Q B`, on every frame with the law. `carrier_supercharge` on the carrier.
  * `project`            The reverse: a component `η ⬝ ψ` of the word's trajectory obeys the selectron's pencil.
  * `bracket`            `R Q = α + β B` with `β = η ⬝ (2S - X) χ`, `α = η ⬝ χ - 2 S β`.
  * `bracket_both`       With `Q` invertible, `Q R = α + β X`: the bracket is one function of each sector's own frame.
  * `generator_sq`       `P = i (S - X)` squares to `1 - S²` in both sectors.
  * `kept_and_broken`    At one loop the pole's identity holds for every phase and the slope is one-signed.
  * `log_not_identity`   A logarithm with a nonzero weight is not cancelled by a bounded part.
  * `zero_between`       A continuous difference negative at one end and positive at the other vanishes between.
  * `closing_weight`     The closing's weight with the partners, `(3/2)(-10.0388) = -15.0582 ≠ 0`.
  * `origin_pair_identity` Light's side at the origin's cone: `Φ_E^sel - Φ_B^sel = -(Φ_E - Φ_B)^word` at every `u`,
                         whatever the spin overlaps; so `C_O^sel = -C_O`.
  * `cone_share`         A cone of speed `c` weighs `s (1/c - c)` for the word and half that for the selectrons: opposite
                         exactly at `c = 1`. The identity is the cone at light's own speed; at every other cone they add.
  * `exchange_forces_27`, `exchange_placement`
                         The electron's side: the photino-selectron loop is the gauge loop with its two lines exchanged
                         exactly at the placement factor `27`: the step in each frame, the selectron counted in frames.
-/
import CIRISHolon.MirrorCarrier
import CIRISHolon.PartnerLoop
import CIRISHolon.PartnerSpeed
import CIRISHolon.PartnerYukawa

namespace CIRISHolon.OneSpeedPlant

open Complex Matrix

/-- The quadratic law of a frame: `X² = 2 S X - 1`. -/
def QuadLaw {n : Type*} [Fintype n] [DecidableEq n] (X : Matrix n n ℂ) (S : ℂ) : Prop :=
  X * X = (2 * S) • X - 1

section generic
variable {n : Type*} [Fintype n] [DecidableEq n]

/-- **A frame `S - i A` with `A² = 1 - S²` obeys the quadratic law.** -/
theorem quad_of_sq (S : ℂ) (A : Matrix n n ℂ) (hA : A * A = (1 - S ^ 2) • 1) :
    QuadLaw (S • 1 - I • A) S := by
  unfold QuadLaw
  have e : (S • 1 - I • A) * (S • 1 - I • A) = (S ^ 2) • (1 : Matrix n n ℂ) - (2 * S * I) • A + (I * I) • (A * A) := by
    simp only [sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one]
    module
  rw [e, hA, I_mul_I, smul_smul]
  have : (-1 * (1 - S ^ 2)) • (1 : Matrix n n ℂ) = (S ^ 2 - 1) • 1 := by congr 1; ring
  rw [this]
  module

/-- **The supercharge intertwines (boson to fermion).** `Q (a, b) = a χ + b (X - 2S) χ`; the boson's transfer sends
`(a, b)` to `(2 S a - b, a)`. -/
theorem intertwine (X : Matrix n n ℂ) (S : ℂ) (hX : QuadLaw X S) (χ : n → ℂ) (a b : ℂ) :
    X *ᵥ (a • χ + b • ((X - (2 * S) • 1) *ᵥ χ)) =
      (2 * S * a - b) • χ + a • ((X - (2 * S) • 1) *ᵥ χ) := by
  unfold QuadLaw at hX
  have h2 : X *ᵥ ((X - (2 * S) • 1) *ᵥ χ) = -χ := by
    rw [Matrix.mulVec_mulVec, Matrix.mul_sub, hX, Matrix.mul_smul, Matrix.mul_one]
    simp [Matrix.sub_mulVec, Matrix.smul_mulVec_assoc, Matrix.neg_mulVec, Matrix.one_mulVec]
  have h1 : (X - (2 * S) • 1) *ᵥ χ = X *ᵥ χ - (2 * S) • χ := by
    simp [Matrix.sub_mulVec, Matrix.smul_mulVec_assoc, Matrix.neg_mulVec, Matrix.one_mulVec]
  rw [Matrix.mulVec_add, Matrix.mulVec_smul, Matrix.mulVec_smul, h2, h1]
  module

/-- **The boson is one component of the fermion's trajectory.** If `ψ (t + 1) = X ψ t`, then `φ t = η ⬝ ψ t` obeys
the selectron's pencil `φ (t + 2) + φ t = 2 S φ (t + 1)`. -/
theorem project (X : Matrix n n ℂ) (S : ℂ) (hX : QuadLaw X S) (η : n → ℂ) (ψ : ℕ → n → ℂ)
    (hψ : ∀ t, ψ (t + 1) = X *ᵥ ψ t) (t : ℕ) :
    η ⬝ᵥ ψ (t + 2) + η ⬝ᵥ ψ t = 2 * S * (η ⬝ᵥ ψ (t + 1)) := by
  unfold QuadLaw at hX
  have e : ψ (t + 2) = (2 * S) • ψ (t + 1) - ψ t := by
    rw [hψ (t + 1), hψ t, Matrix.mulVec_mulVec, hX]
    simp [Matrix.sub_mulVec, Matrix.smul_mulVec_assoc, Matrix.neg_mulVec, Matrix.one_mulVec]
  rw [e, dotProduct_sub, dotProduct_smul, smul_eq_mul]
  ring

/-- **The bracket closes on the boson's own transfer.** With `β = η ⬝ (2S - X) χ` and `α = η ⬝ χ - 2 S β`,
`R (Q (a, b)) = α (a, b) + β (2 S a - b, a)`, where `R ψ = (η ⬝ ψ, η ⬝ (2S - X) ψ)`. -/
theorem bracket (X : Matrix n n ℂ) (S : ℂ) (hX : QuadLaw X S) (χ η : n → ℂ) (a b : ℂ) :
    let x := a • χ + b • ((X - (2 * S) • 1) *ᵥ χ)
    let β := η ⬝ᵥ (((2 * S) • 1 - X) *ᵥ χ)
    let α := η ⬝ᵥ χ - 2 * S * β
    η ⬝ᵥ x = α * a + β * (2 * S * a - b) ∧
      η ⬝ᵥ (((2 * S) • 1 - X) *ᵥ x) = α * b - β * a := by
  intro x β α
  unfold QuadLaw at hX
  have hsq : ((2 * S) • 1 - X) *ᵥ ((X - (2 * S) • 1) *ᵥ χ) = (-(2 * S)) • (((2 * S) • 1 - X) *ᵥ χ) + χ := by
    rw [Matrix.mulVec_mulVec]
    have : ((2 * S) • (1 : Matrix n n ℂ) - X) * (X - (2 * S) • 1) =
        (-(2 * S)) • ((2 * S) • 1 - X) + 1 := by
      simp only [sub_mul, mul_sub, smul_mul_smul_comm, Matrix.one_mul, Matrix.mul_one, Matrix.smul_mul,
        Matrix.mul_smul, hX]
      module
    rw [this, Matrix.add_mulVec, Matrix.one_mulVec, Matrix.smul_mulVec_assoc]
  have hneg : (X - (2 * S) • 1) *ᵥ χ = -(((2 * S) • 1 - X) *ᵥ χ) := by
    rw [← Matrix.neg_mulVec, neg_sub]
  constructor
  · simp only [x, dotProduct_add, dotProduct_smul, smul_eq_mul, hneg, dotProduct_neg]
    simp only [α, β]; ring
  · simp only [x, Matrix.mulVec_add, Matrix.mulVec_smul, hsq, dotProduct_add, dotProduct_smul, smul_eq_mul,
      dotProduct_sub]
    simp only [α, β]; ring

/-- **The generator.** `P = i (S - X)` squares to `(1 - S²)` on every frame with the quadratic law. -/
theorem generator_sq (X : Matrix n n ℂ) (S : ℂ) (hX : QuadLaw X S) :
    (I • (S • 1 - X)) * (I • (S • 1 - X)) = (1 - S ^ 2) • (1 : Matrix n n ℂ) := by
  unfold QuadLaw at hX
  rw [smul_mul_smul_comm, I_mul_I]
  simp only [sub_mul, mul_sub, smul_mul_smul_comm, Matrix.one_mul, Matrix.mul_one, Matrix.smul_mul,
    Matrix.mul_smul, hX]
  module

/-- **The bracket is the same function of each sector's own frame.** If `X Q = Q B` and `R Q = α + β B` with `Q`
invertible, then `Q R = α + β X`. -/
theorem bracket_both (X B Q R : Matrix n n ℂ) (α β : ℂ) (hXQ : X * Q = Q * B)
    (hRQ : R * Q = α • 1 + β • B) (hQ : IsUnit Q) : Q * R = α • 1 + β • X := by
  have key : (Q * R) * Q = (α • 1 + β • X) * Q := by
    rw [Matrix.mul_assoc, hRQ, Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_one,
      Matrix.smul_mul, Matrix.smul_mul, Matrix.one_mul, hXQ]
  exact (hQ.mul_left_inj).mp key

end generic

/-- The boson's transfer on `(φ t, φ (t - 1))`. -/
def transfer (S : ℂ) : Matrix (Fin 2) (Fin 2) ℂ := !![2 * S, -1; 1, 0]

/-- **The selectron's transfer obeys the same law.** -/
theorem transfer_law (S : ℂ) : QuadLaw (transfer S) S := by
  unfold QuadLaw transfer
  ext i j; fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two] <;> ring

/-- **The spin part squares to `|v|²`.** -/
theorem sig_sq (v : Fin 3 → ℝ) :
    PartnerLoop.sig v * PartnerLoop.sig v = (((v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 : ℝ)) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j; fin_cases i <;> fin_cases j <;>
    simp [PartnerLoop.sig, Matrix.mul_apply, Fin.sum_univ_two] <;> ring_nf <;> simp [I_sq] <;> ring

/-- **The beat obeys the law.** `U = s - i v·σ`, `s² + |v|² = 1`. -/
theorem beat_law (s : ℝ) (v : Fin 3 → ℝ) (h : s ^ 2 + (v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2) = 1) :
    QuadLaw ((s : ℂ) • 1 - I • PartnerLoop.sig v) (s : ℂ) := by
  apply quad_of_sq
  rw [sig_sq]
  congr 1
  have : v 0 ^ 2 + v 1 ^ 2 + v 2 ^ 2 = 1 - s ^ 2 := by linarith
  rw [this]; push_cast; ring

section carrier
variable {n : Type*} [Fintype n] [DecidableEq n]
open CIRISHolon.MirrorCarrier

omit [Fintype n] in
/-- Two mixings by `2φ` and `φ`: `mix (2φ) - 2 cos φ · mix φ = -1` (the frame's Chebyshev step). -/
theorem mix_cheb (φ : ℝ) :
    (mix (2 * φ) : Matrix (n ⊕ n) (n ⊕ n) ℂ) - ((2 * Real.cos φ : ℝ) : ℂ) • mix φ = -1 := by
  have hc : (Real.cos (2 * φ) : ℂ) - ((2 * Real.cos φ : ℝ) : ℂ) * (Real.cos φ : ℂ) = -1 := by
    rw [Real.cos_two_mul]; push_cast; ring
  have hs : (-I * Real.sin (2 * φ) : ℂ) - ((2 * Real.cos φ : ℝ) : ℂ) * (-I * Real.sin φ) = 0 := by
    rw [Real.sin_two_mul]; push_cast; ring
  ext i j
  rcases i with i | i <;> rcases j with j | j <;>
    simp only [mix, Matrix.sub_apply, Matrix.smul_apply, Matrix.neg_apply, Matrix.one_apply, fromBlocks_apply₁₁,
      fromBlocks_apply₁₂, fromBlocks_apply₂₁, fromBlocks_apply₂₂, smul_eq_mul, Sum.inl.injEq, Sum.inr.injEq,
      reduceCtorEq, if_false] <;>
    split_ifs <;> first | linear_combination hc | linear_combination hs | simp

/-- The middle of the carrier's square: `D mix(2θ) D = 2 s c D + mix(2θ) - 2 c`, `c = cos 2θ`. -/
theorem middle (U V : Matrix n n ℂ) (s : ℂ) (hU : QuadLaw U s) (hV : QuadLaw V s) (hUV : U * V = 1)
    (hVU : V * U = 1) (φ : ℝ) :
    fromBlocks U 0 0 V * (mix φ : Matrix (n ⊕ n) (n ⊕ n) ℂ) * fromBlocks U 0 0 V =
      (2 * s * (Real.cos φ : ℂ)) • fromBlocks U 0 0 V + mix φ - (2 * (Real.cos φ : ℂ)) • 1 := by
  unfold QuadLaw at hU hV
  rw [← fromBlocks_one]
  simp only [mix, fromBlocks_multiply, fromBlocks_smul, fromBlocks_add, Matrix.mul_zero,
    Matrix.zero_mul, add_zero, zero_add, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one, Matrix.one_mul, hUV, hVU,
    smul_zero]
  rw [hU, hV, sub_eq_add_neg (fromBlocks _ _ _ _) (fromBlocks _ _ _ _), fromBlocks_neg, fromBlocks_add]
  rw [fromBlocks_inj]
  refine ⟨?_, ?_, ?_, ?_⟩ <;> module

/-- **The four-band carrier obeys the quadratic law at every strength of the read.** With `U`, `V` obeying the beat's
law with half trace `s` and `V = U⁻¹`, the carrier `mix θ · diag(U, V) · mix θ` obeys it with `S = s cos 2θ`. -/
theorem carrier_law (U V : Matrix n n ℂ) (s : ℂ) (hU : QuadLaw U s) (hV : QuadLaw V s) (hUV : U * V = 1)
    (hVU : V * U = 1) (θ : ℝ) :
    QuadLaw (carrier U V θ) (s * (Real.cos (2 * θ) : ℂ)) := by
  unfold QuadLaw
  set D : Matrix (n ⊕ n) (n ⊕ n) ℂ := fromBlocks U 0 0 V
  have hW : carrier U V θ = mix θ * D * mix θ := rfl
  have hm : (mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ) * mix θ = mix (2 * θ) := by rw [mix_add, two_mul]
  have sq : carrier U V θ * carrier U V θ = mix θ * (D * mix (2 * θ) * D) * mix θ := by
    rw [hW, ← hm]; simp only [Matrix.mul_assoc]
  rw [sq, middle U V s hU hV hUV hVU (2 * θ)]
  simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul,
    Matrix.mul_one]
  have h4 : (mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ) * mix (2 * θ) * mix θ = mix (2 * (2 * θ)) := by
    rw [mix_add, mix_add]; ring_nf
  have hch := mix_cheb (n := n) (2 * θ)
  rw [h4, hm, ← hW]
  have : mix (2 * (2 * θ)) = ((2 * Real.cos (2 * θ) : ℝ) : ℂ) • (mix (2 * θ) : Matrix (n ⊕ n) (n ⊕ n) ℂ) - 1 := by
    rw [sub_eq_iff_eq_add] at hch; rw [hch]; abel
  rw [this]; push_cast
  module

/-- **The supercharge on the carrier, at every strength.** -/
theorem carrier_supercharge (U V : Matrix n n ℂ) (s : ℂ) (hU : QuadLaw U s) (hV : QuadLaw V s) (hUV : U * V = 1)
    (hVU : V * U = 1) (θ : ℝ) (χ : n ⊕ n → ℂ) (a b : ℂ) :
    carrier U V θ *ᵥ (a • χ + b • ((carrier U V θ - (2 * (s * (Real.cos (2 * θ) : ℂ))) • 1) *ᵥ χ)) =
      (2 * (s * (Real.cos (2 * θ) : ℂ)) * a - b) • χ +
        a • ((carrier U V θ - (2 * (s * (Real.cos (2 * θ) : ℂ))) • 1) *ᵥ χ) :=
  intertwine _ _ (carrier_law U V s hU hV hUV hVU θ) χ a b

end carrier

/-- **What the walk keeps at one loop, and what it breaks.** At the pole (`z = 1`) a pair with equal particle and hole
weights cancels its contact for every phase (`PartnerLoop.node_cancels`); the pair's `z`-slope there is
`w / (1 - cos θ) > 0` and the contact has none (`PartnerSpeed.slope_positive`). -/
theorem kept_and_broken (θ : ℝ) (h : exp (θ * I) ≠ 1) (hc : Real.cos θ ≠ 1) (w : ℝ) (hw : 0 < w) :
    (w : ℂ) * (exp (θ * I) - 1)⁻¹ + w * (exp (-(θ * I)) - 1)⁻¹ + w = 0 ∧
      0 < w / (1 - Real.cos θ) :=
  ⟨PartnerLoop.node_cancels θ h w, (PartnerSpeed.slope_positive θ h hc w hw).2⟩

/-- **A logarithm with a nonzero weight is not cancelled by a bounded part.** If near `λc` the difference is
`c · log (λ - λc) + g λ` with `|g| ≤ M` on `(λc, λc + δ)` and `c ≠ 0`, it is nonzero somewhere in that interval. -/
theorem log_not_identity (d g : ℝ → ℝ) (c lc δ M : ℝ) (hc : c ≠ 0) (hδ : 0 < δ)
    (hd : ∀ x, lc < x → x < lc + δ → d x = c * Real.log (x - lc) + g x)
    (hg : ∀ x, lc < x → x < lc + δ → |g x| ≤ M) : ∃ x, lc < x ∧ x < lc + δ ∧ d x ≠ 0 := by
  have hca : 0 < |c| := abs_pos.mpr hc
  set t := min (δ / 2) (Real.exp (-(|M| + 1) / |c|)) with ht
  have tpos : 0 < t := lt_min (by linarith) (Real.exp_pos _)
  have tle : t ≤ Real.exp (-(|M| + 1) / |c|) := min_le_right _ _
  refine ⟨lc + t, by linarith, by linarith [min_le_left (δ / 2) (Real.exp (-(|M| + 1) / |c|))], ?_⟩
  rw [hd _ (by linarith) (by linarith [min_le_left (δ / 2) (Real.exp (-(|M| + 1) / |c|))])]
  have hgx := hg (lc + t) (by linarith) (by linarith [min_le_left (δ / 2) (Real.exp (-(|M| + 1) / |c|))])
  simp only [add_sub_cancel_left]
  have hlog : Real.log t ≤ -(|M| + 1) / |c| := by
    rw [← Real.log_exp (-(|M| + 1) / |c|)]; exact Real.log_le_log tpos tle
  have hbig : |M| + 1 ≤ |c * Real.log t| := by
    rw [abs_mul]
    have h1 : (|M| + 1) / |c| ≤ |Real.log t| := by
      have : -(|M| + 1) / |c| = -((|M| + 1) / |c|) := by ring
      rw [this] at hlog
      have := neg_le_abs (Real.log t)
      linarith [le_abs_self (Real.log t), neg_abs_le (Real.log t)]
    calc |M| + 1 = |c| * ((|M| + 1) / |c|) := by field_simp
      _ ≤ |c| * |Real.log t| := by gcongr
  intro h0
  have : |c * Real.log t| = |g (lc + t)| := by
    rw [show c * Real.log t = -g (lc + t) by linarith, abs_neg]
  have hM : M ≤ |M| := le_abs_self M
  linarith

/-- **A zero in the window when the difference is positive somewhere in it.** A difference continuous on
`[a, b]`, negative at `a` and positive at `b`, vanishes between them. -/
theorem zero_between (d : ℝ → ℝ) (a b : ℝ) (hab : a ≤ b) (hcont : ContinuousOn d (Set.Icc a b)) (ha : d a < 0)
    (hb : 0 < d b) : ∃ x ∈ Set.Ioo a b, d x = 0 := by
  have := intermediate_value_Ioo hab hcont
  exact this ⟨ha, hb⟩

/-- **The closing's weight with the partners.** The selectrons' share of a cone's logarithm is half the word's (F3:
`c^sel / c = 1/2` in both responses), so the closing's weight `w = -10.0388` becomes `(3/2) w`, nonzero. -/
theorem closing_weight : (1 + 1 / 2 : ℝ) * (-10.0388) = -15.0582 ∧ (1 + 1 / 2 : ℝ) * (-10.0388) ≠ 0 := by
  constructor <;> norm_num

/-! ### The two pointwise identities at the origin's cone -/

/-- The word's electric form at the origin's cone, `u' = u ± e_j`, `A = |u|`, `B± = |u'|`, `p± = n·n'`. -/
noncomputable def phiEw (A Bp Bm pp pm : ℝ) : ℝ := (1 - pp) / (2 * (A + Bp)) + (1 - pm) / (2 * (A + Bm))
/-- The word's magnetic form, polarisation `a ⊥ j`, `u_a = u1` the same on `u` and `u'`. -/
noncomputable def phiBw (u1 A Bp Bm pp pm : ℝ) : ℝ :=
  -((1 - 2 * (u1 / A) * (u1 / Bp) + pp) / 2 / (A + Bp) + (1 - 2 * (u1 / A) * (u1 / Bm) + pm) / 2 / (A + Bm)
    - (1 - (u1 / A) ^ 2) / A)
/-- The two selectrons' electric form. -/
noncomputable def phiEs (A Bp Bm : ℝ) : ℝ := 1 / A - 1 / (A + Bp) - 1 / (A + Bm)
/-- The two selectrons' magnetic form. -/
noncomputable def phiBs (u1 A Bp Bm : ℝ) : ℝ :=
  (u1 / A) ^ 2 / A - u1 ^ 2 / (A * Bp * (A + Bp)) - u1 ^ 2 / (A * Bm * (A + Bm))

/-- **Light's side: the selectrons' speed integrand is minus the word's at every point of the origin's cone.**
`Φ_E^sel - Φ_B^sel = -(Φ_E - Φ_B)^word` for every `u` (the spin overlaps `p±` cancel in `E - B`, leaving the orbital
form, which the selectrons carry with the boson's sign). So `C_O^sel = -C_O`. -/
theorem origin_pair_identity (u1 A Bp Bm pp pm : ℝ) (hA : 0 < A) (hBp : 0 < Bp) (hBm : 0 < Bm) :
    phiEs A Bp Bm - phiBs u1 A Bp Bm = -(phiEw A Bp Bm pp pm - phiBw u1 A Bp Bm pp pm) := by
  unfold phiEs phiBs phiEw phiBw
  have h1 : A + Bp ≠ 0 := by linarith
  have h2 : A + Bm ≠ 0 := by linarith
  field_simp
  ring

/-- **The identity is the cone at light's own speed.** A cone of speed `c` weighs `s (1/c - c)` in light's price for
the word (`ConeCount`: electric `s/c`, magnetic `s c`) and half that for the two selectrons (the running's shares). The
two are opposite exactly when `c = 1`, where both vanish: away from the origin the selectrons add. -/
theorem cone_share (c s : ℝ) (hc : 0 < c) (hs : s ≠ 0) :
    (1 / 2) * (s * (1 / c - c)) = -(s * (1 / c - c)) ↔ c = 1 := by
  constructor
  · intro h
    have h0 : s * (1 / c - c) = 0 := by linarith
    rcases mul_eq_zero.mp h0 with h1 | h1
    · exact absurd h1 hs
    · have : 1 = c * c := by field_simp at h1; linarith
      nlinarith
  · intro h; subst h; norm_num

/-- **The electron's side: the line exchange.** The photino-selectron loop's local form with placement factor `f` has
identity part `(f / (3 B)) x / D` (`B = |l - p|` the selectron's line, `D = x^2 + rho^2`); the gauge loop's with its two
lines exchanged (`|l| -> |l - p|`) is `(9 / B) x / D`. They are equal exactly when `f = 27`. -/
theorem exchange_forces_27 (f B x D : ℝ) (hB : 0 < B) (hx : x ≠ 0) (hD : D ≠ 0) :
    f / (3 * B) * (x / D) = 9 / B * (x / D) ↔ f = 27 := by
  constructor
  · intro h
    have hxD : x / D ≠ 0 := div_ne_zero hx hD
    have := mul_right_cancel₀ hxD h
    field_simp at this
    have hB0 : B ≠ 0 := ne_of_gt hB
    have : (f - 27) * B = 0 := by linarith
    rcases mul_eq_zero.mp this with h0 | h0
    · linarith
    · exact absurd h0 hB0
  · intro h; subst h; field_simp; ring

/-- **The exchange picks the placement.** With the four placements of `PartnerYukawa`, the line exchange holds exactly
for the step in each frame with the selectron counted in frames. -/
theorem exchange_placement (e s : Bool) (B x D : ℝ) (hB : 0 < B) (hx : x ≠ 0) (hD : D ≠ 0) :
    (PartnerYukawa.factor e s : ℝ) / (3 * B) * (x / D) = 9 / B * (x / D) ↔ e = true ∧ s = true := by
  rw [exchange_forces_27 _ B x D hB hx hD, ← PartnerYukawa.forced e s]
  constructor
  · intro h; exact_mod_cast h
  · intro h; rw [h]; norm_num

end CIRISHolon.OneSpeedPlant
