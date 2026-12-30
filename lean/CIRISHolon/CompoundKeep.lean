/-
CIRISHolon.CompoundKeep: the beat's leak is the hops' keeps multiplied, and it gives light alone no mass.

`ReadLeak.hop_keep`: a hop followed by a read along the spin's own direction keeps `1 - (1 - s²) sin² θ`. The keeps
of the beat's fifteen hops multiply, so at strength `λ` the beat keeps `Π_s (1 - λ p_s)` with `p_s = leak k s`
(`ReadLeak.colour_leak`), and the beat's leak is the compounded leak

  `K_b (λ, k) = 1 - Π_s (1 - λ p_s)`.

Its first order in `λ` is `λ G k / 3` (`ReadLeak.beat_leak`).

PROVED (each hypothesis named where it is used):

  * `leak_nonneg`, `leak_le`        every hop leaks between `0` and `2/3` (no hypothesis).
  * `factor_ge`, `factor_le`        each hop's keep `1 - λ p_s` is at least `1/3` when `λ ≤ 1` and at most `1` when
                                    `0 ≤ λ`: in `[1/3, 1]` for `0 ≤ λ ≤ 1`.
  * `keep_pos`, `keep_le_one`       with `0 ≤ λ ≤ 1`, the beat's keep lies in `(0, 1]`.
  * `Kb_nonneg`, `Kb_lt_one`        with `0 ≤ λ ≤ 1`, `0 ≤ K_b < 1`.
  * `Kb_zero_iff`                   with `0 < λ ≤ 1`, `K_b = 0` exactly where every `cos k_a = 1`: the origin of the
                                    zone and nowhere else (through `ReadLeak.beat_leak_zero_iff`).
  * `sin_Kb_zero_iff`, `Kb_in_piZ_iff`, `cos_Kb_pos`, `cos_Kb_ne_neg_one`
                                    with `0 < λ ≤ 1`: `sin K_b = 0`, and `K_b ∈ π ℤ`, hold exactly at the origin;
                                    `cos K_b > 0`, so `cos K_b ≠ -1` everywhere.
  * `no_closing`                    with `0 < λ ≤ 1`: a band of the carrier closes where `cos ω cos K_b = ±1` for some
                                    `ω`; that happens exactly at the origin.
  * `Kb_le_first_order`             with `0 ≤ λ ≤ 1`: `K_b ≤ λ G k / 3`.
  * `first_order_exceeds_one`       the first-order sum is not bounded by one: `G (π, π, π) / 3 = 8`.
  * `Gamma_nonneg`, `Gamma_zero_iff`, `Kb_eq_one_sub_exp`
                                    `Γ = -log Π_s (1 - λ p_s)`: `Γ ≥ 0` (`0 ≤ λ ≤ 1`), zero exactly at the origin
                                    (`0 < λ ≤ 1`), and `K_b = 1 - exp (-Γ)` (`0 ≤ λ ≤ 1`).
  * `keepOn_perm`, `Kb_turn`        the keep is the same for any order of the hops; turning the three axes one place
                                    permutes the beat's hops (`subs_turn_perm`), so `K_b (λ, T k) = K_b (λ, k)` with
                                    `(T k)_a = k_{a+1}`, at every `λ`.
  * `frame_read_count_log`          the count of cones of the origin, `π e_a`, `(π, π, 0)` and `(π, π, π)`
                                    (orbits 0, 3, 4, 5; bit pattern 57 of `ConeCount.share`) gives light the share
                                    `-35556` (units of `1e-4`), not zero: a carrier massless at those seven nodes
                                    besides the origin carries light's logarithm (`ConeCount.zero_counts`).

`Kb_turn` is this carrier's scalar part of the turn identity `R W(T k) R† = P W(k) P†`: the mass `K_b` is the same at
`k` and `T k`. The spin and frame parts (`R U(T k) R† = F U F†`) and the identity on the four-band matrices are the run
`hand7_prefreeze/COMPOUND_KEEP_CHECK.txt`, `8.9e-16` worst at `λ = 0.6, 0.8, 0.9457, 1`.
-/
import CIRISHolon.ReadLeak
import CIRISHolon.ConeCount

namespace CIRISHolon.CompoundKeep

open Real CIRISHolon.OrderBlind CIRISHolon.ReadLaw CIRISHolon.ReadLeak

/-! ## Keeps multiplied, on any list of leaks -/

theorem prod_keep_pos : ∀ xs : List ℝ, (∀ x ∈ xs, x < 1) → 0 < (xs.map (fun x => 1 - x)).prod
  | [], _ => by simp
  | x :: xs, h => by
    simp only [List.map_cons, List.prod_cons]
    have hx : x < 1 := h x (by simp)
    have hp := prod_keep_pos xs (fun y hy => h y (by simp [hy]))
    exact mul_pos (by linarith) hp

theorem prod_keep_le_one : ∀ xs : List ℝ, (∀ x ∈ xs, 0 ≤ x ∧ x < 1) → (xs.map (fun x => 1 - x)).prod ≤ 1
  | [], _ => by simp
  | x :: xs, h => by
    simp only [List.map_cons, List.prod_cons]
    have hx := h x (by simp)
    have h' : ∀ y ∈ xs, 0 ≤ y ∧ y < 1 := fun y hy => h y (by simp [hy])
    have hp1 := prod_keep_le_one xs h'
    have hp0 := prod_keep_pos xs (fun y hy => (h' y hy).2)
    nlinarith [mul_nonneg hx.1 hp0.le]

/-- `1 - Π (1 - x_i) ≤ Σ x_i` for `x_i ∈ [0, 1)`. -/
theorem one_sub_prod_le_sum : ∀ xs : List ℝ, (∀ x ∈ xs, 0 ≤ x ∧ x < 1) →
    1 - (xs.map (fun x => 1 - x)).prod ≤ xs.sum
  | [], _ => by simp
  | x :: xs, h => by
    simp only [List.map_cons, List.prod_cons, List.sum_cons]
    have hx := h x (by simp)
    have h' : ∀ y ∈ xs, 0 ≤ y ∧ y < 1 := fun y hy => h y (by simp [hy])
    have ih := one_sub_prod_le_sum xs h'
    have hp1 := prod_keep_le_one xs h'
    nlinarith [mul_le_mul_of_nonneg_left hp1 hx.1]

theorem prod_keep_eq_one_iff : ∀ xs : List ℝ, (∀ x ∈ xs, 0 ≤ x ∧ x < 1) →
    ((xs.map (fun x => 1 - x)).prod = 1 ↔ ∀ x ∈ xs, x = 0)
  | [], _ => by simp
  | x :: xs, h => by
    simp only [List.map_cons, List.prod_cons, List.mem_cons, forall_eq_or_imp]
    have hx := h x (by simp)
    have h' : ∀ y ∈ xs, 0 ≤ y ∧ y < 1 := fun y hy => h y (by simp [hy])
    have hp1 := prod_keep_le_one xs h'
    have hp0 := prod_keep_pos xs (fun y hy => (h' y hy).2)
    constructor
    · intro he
      have hP : (xs.map (fun x => 1 - x)).prod = 1 := by nlinarith [mul_nonneg hx.1 hp0.le]
      have hx0 : x = 0 := by rw [hP] at he; linarith
      exact ⟨hx0, (prod_keep_eq_one_iff xs h').mp hP⟩
    · rintro ⟨hx0, hrest⟩
      rw [hx0, (prod_keep_eq_one_iff xs h').mpr hrest]; ring

theorem sum_eq_zero_iff : ∀ xs : List ℝ, (∀ x ∈ xs, 0 ≤ x) → (xs.sum = 0 ↔ ∀ x ∈ xs, x = 0)
  | [], _ => by simp
  | x :: xs, h => by
    simp only [List.sum_cons, List.mem_cons, forall_eq_or_imp]
    have hx : 0 ≤ x := h x (by simp)
    have h' : ∀ y ∈ xs, 0 ≤ y := fun y hy => h y (by simp [hy])
    have hs : 0 ≤ xs.sum := List.sum_nonneg h'
    constructor
    · intro he
      have hx0 : x = 0 := by linarith
      have hs0 : xs.sum = 0 := by linarith
      exact ⟨hx0, (sum_eq_zero_iff xs h').mp hs0⟩
    · rintro ⟨hx0, hrest⟩
      rw [hx0, (sum_eq_zero_iff xs h').mpr hrest]; ring

/-! ## One hop -/

theorem leak_nonneg (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) : 0 ≤ leak k t := by
  unfold leak; positivity

theorem leak_le (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) : leak k t ≤ 2 / 3 := by
  unfold leak; nlinarith [sin_sq_le_one ((t.2 : ℝ) * k t.1 / 2)]

/-- One hop's keep at strength `lam`. -/
noncomputable def hopFactor (lam : ℝ) (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) : ℝ := 1 - lam * leak k t

theorem factor_le (lam : ℝ) (hl0 : 0 ≤ lam) (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) : hopFactor lam k t ≤ 1 := by
  unfold hopFactor; nlinarith [mul_nonneg hl0 (leak_nonneg k t)]

theorem factor_ge (lam : ℝ) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    1 / 3 ≤ hopFactor lam k t := by
  unfold hopFactor
  have := mul_le_mul_of_nonneg_right hl1 (leak_nonneg k t)
  have := leak_le k t
  nlinarith

/-! ## The beat -/

/-- The keep of a list of hops: their keeps multiplied. -/
noncomputable def keepOn (lam : ℝ) (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) : ℝ := (l.map (hopFactor lam k)).prod

/-- **The beat's keep.** -/
noncomputable def beatKeep (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := keepOn lam k subs

/-- **The compounded leak.** -/
noncomputable def Kb (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := 1 - beatKeep lam k

/-- **The beat's Gamma.** -/
noncomputable def Gamma (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := -Real.log (beatKeep lam k)

/-- The hops' leaks at strength `lam`. -/
noncomputable def xs (lam : ℝ) (k : Fin 3 → ℝ) : List ℝ := subs.map (fun t => lam * leak k t)

theorem beatKeep_eq (lam : ℝ) (k : Fin 3 → ℝ) : beatKeep lam k = ((xs lam k).map (fun x => 1 - x)).prod := by
  unfold beatKeep keepOn xs; rw [List.map_map]; rfl

theorem xs_bounds (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    ∀ x ∈ xs lam k, 0 ≤ x ∧ x < 1 := by
  intro x hx
  unfold xs at hx
  obtain ⟨t, _, rfl⟩ := List.mem_map.mp hx
  have h1 := factor_ge lam hl1 k t
  unfold hopFactor at h1
  exact ⟨mul_nonneg hl0 (leak_nonneg k t), by linarith⟩

theorem xs_sum (lam : ℝ) (k : Fin 3 → ℝ) : (xs lam k).sum = lam * (G k / 3) := by
  rw [← beat_leak]; unfold xs
  generalize subs = l
  induction l with
  | nil => simp
  | cons t l ih => simp only [List.map_cons, List.sum_cons, ih]; ring

theorem keep_pos (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) : 0 < beatKeep lam k := by
  rw [beatKeep_eq]; exact prod_keep_pos _ (fun x hx => (xs_bounds lam hl0 hl1 k x hx).2)

theorem keep_le_one (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) : beatKeep lam k ≤ 1 := by
  rw [beatKeep_eq]; exact prod_keep_le_one _ (xs_bounds lam hl0 hl1 k)

theorem Kb_nonneg (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) : 0 ≤ Kb lam k := by
  unfold Kb; linarith [keep_le_one lam hl0 hl1 k]

theorem Kb_lt_one (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) : Kb lam k < 1 := by
  unfold Kb; linarith [keep_pos lam hl0 hl1 k]

/-- **The compounded leak vanishes at the origin and nowhere else.** -/
theorem Kb_zero_iff (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    Kb lam k = 0 ↔ ∀ a, cos (k a) = 1 := by
  have hb := xs_bounds lam hl0.le hl1 k
  have e1 : Kb lam k = 0 ↔ beatKeep lam k = 1 := by unfold Kb; constructor <;> intro h <;> linarith
  rw [e1, beatKeep_eq, prod_keep_eq_one_iff _ hb, ← sum_eq_zero_iff _ (fun x hx => (hb x hx).1), xs_sum,
    ← beat_leak_zero_iff k, beat_leak]
  constructor
  · intro h; rcases mul_eq_zero.mp h with h | h
    · exact absurd h hl0.ne'
    · exact h
  · intro h; rw [h, mul_zero]

/-! ## No closing -/

theorem sin_Kb_zero_iff (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    sin (Kb lam k) = 0 ↔ ∀ a, cos (k a) = 1 := by
  have h0 := Kb_nonneg lam hl0.le hl1 k
  have h1 := Kb_lt_one lam hl0.le hl1 k
  rw [sin_eq_zero_iff_of_lt_of_lt (by linarith [pi_pos]) (by linarith [two_le_pi]),
    Kb_zero_iff lam hl0 hl1 k]

/-- **The gap condition `K_b ∈ π ℤ` holds at the origin alone.** -/
theorem Kb_in_piZ_iff (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    (∃ n : ℤ, (n : ℝ) * π = Kb lam k) ↔ ∀ a, cos (k a) = 1 := by
  rw [← sin_eq_zero_iff, sin_Kb_zero_iff lam hl0 hl1 k]

theorem cos_Kb_pos (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) : 0 < cos (Kb lam k) := by
  have h0 := Kb_nonneg lam hl0 hl1 k
  have h1 := Kb_lt_one lam hl0 hl1 k
  apply cos_pos_of_mem_Ioo
  constructor <;> linarith [two_le_pi]

theorem cos_Kb_ne_neg_one (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) : cos (Kb lam k) ≠ -1 := by
  have := cos_Kb_pos lam hl0 hl1 k; intro h; linarith

/-- **No closing.** A band of the carrier closes where `cos ω cos K_b = ±1` (`cos Φ = cos ω cos m`); at every
strength in `(0, 1]` there is such an `ω` exactly at the origin. -/
theorem no_closing (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    (∃ ω : ℝ, cos ω * cos (Kb lam k) = 1 ∨ cos ω * cos (Kb lam k) = -1) ↔ ∀ a, cos (k a) = 1 := by
  constructor
  · rintro ⟨ω, hω⟩
    rw [← sin_Kb_zero_iff lam hl0 hl1 k]
    have hsq : (cos ω * cos (Kb lam k)) ^ 2 = 1 := by rcases hω with h | h <;> rw [h] <;> norm_num
    have hc := cos_sq_le_one ω
    have hm := sin_sq_add_cos_sq (Kb lam k)
    have hc2 : cos (Kb lam k) ^ 2 = 1 := by
      nlinarith [sq_nonneg (cos (Kb lam k)), sq_nonneg (sin (Kb lam k)), mul_nonneg (sub_nonneg.mpr hc) (sq_nonneg (cos (Kb lam k)))]
    have : sin (Kb lam k) ^ 2 = 0 := by linarith
    exact pow_eq_zero_iff (n := 2) (by norm_num) |>.mp this
  · intro h
    refine ⟨0, Or.inl ?_⟩
    rw [(Kb_zero_iff lam hl0 hl1 k).mpr h, cos_zero]; ring

/-! ## First order -/

/-- **The compounded leak lies under its first order.** -/
theorem Kb_le_first_order (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    Kb lam k ≤ lam * G k / 3 := by
  have := one_sub_prod_le_sum _ (xs_bounds lam hl0 hl1 k)
  rw [xs_sum, ← beatKeep_eq] at this
  unfold Kb; linarith

/-- **The first-order sum is not bounded by one**: at `(π, π, π)`, `G / 3 = 8`. -/
theorem first_order_exceeds_one : G (fun _ => π) / 3 = 8 := by
  simp only [G, Fin.sum_univ_three, cos_pi, cos_two_pi]; norm_num

/-! ## The Gamma form -/

theorem Gamma_nonneg (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) : 0 ≤ Gamma lam k := by
  unfold Gamma
  have := Real.log_nonpos (keep_pos lam hl0 hl1 k).le (keep_le_one lam hl0 hl1 k)
  linarith

theorem Kb_eq_one_sub_exp (lam : ℝ) (hl0 : 0 ≤ lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    Kb lam k = 1 - exp (-Gamma lam k) := by
  unfold Kb Gamma; rw [neg_neg, exp_log (keep_pos lam hl0 hl1 k)]

theorem Gamma_zero_iff (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (k : Fin 3 → ℝ) :
    Gamma lam k = 0 ↔ ∀ a, cos (k a) = 1 := by
  rw [← Kb_zero_iff lam hl0 hl1 k, Kb_eq_one_sub_exp lam hl0.le hl1 k]
  constructor
  · intro h; rw [h, neg_zero, exp_zero]; ring
  · intro h
    have he : exp (-Gamma lam k) = 1 := by linarith
    have := Real.exp_eq_one_iff (-Gamma lam k) |>.mp he
    linarith

/-! ## The turn of the axes -/

theorem keepOn_perm (lam : ℝ) (k : Fin 3 → ℝ) {l l' : List (Fin 3 × ℕ)} (h : l.Perm l') :
    keepOn lam k l = keepOn lam k l' := by
  unfold keepOn; exact (h.map _).prod_eq

/-- Turn a hop's axis one place. -/
def turnHop (t : Fin 3 × ℕ) : Fin 3 × ℕ := (t.1 + 1, t.2)

/-- Turn the momentum's axes one place: `(T k)_a = k_{a+1}`. -/
def turnK (k : Fin 3 → ℝ) : Fin 3 → ℝ := fun a => k (a + 1)

/-- **Turning the axes one place permutes the beat's hops** (each axis has four unit hops and one double hop). -/
theorem subs_turn_perm : (subs.map turnHop).Perm subs := by decide

theorem hopFactor_turn (lam : ℝ) (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    hopFactor lam (turnK k) t = hopFactor lam k (turnHop t) := rfl

/-- **The compounded leak is the same on the turned axes**, at every strength. -/
theorem Kb_turn (lam : ℝ) (k : Fin 3 → ℝ) : Kb lam (turnK k) = Kb lam k := by
  unfold Kb beatKeep
  refine congrArg (fun x : ℝ => 1 - x) ?_
  calc keepOn lam (turnK k) subs = keepOn lam k (subs.map turnHop) := by
        unfold keepOn; rw [List.map_map]; rfl
    _ = keepOn lam k subs := keepOn_perm lam k subs_turn_perm

/-! ## The read once a frame -/

/-- **Seven massless nodes besides the origin return light's logarithm.** Counting the cones of orbits 0 (the
origin), 3 (`π e_a`), 4 (`(π, π, 0)`) and 5 (`(π, π, π)`), bit pattern `57`, gives the share `-35556`. -/
theorem frame_read_count_log :
    57 = 2 ^ 0 + 2 ^ 3 + 2 ^ 4 + 2 ^ 5 ∧ ConeCount.share 57 = -35556 ∧ ConeCount.share 57 ≠ 0 := by
  decide

end CIRISHolon.CompoundKeep
