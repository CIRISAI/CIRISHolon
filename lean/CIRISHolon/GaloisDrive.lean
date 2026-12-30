/-
CIRISHolon.GaloisDrive: a drive by `u` whole hops on every axis, `u` prime to `4 L`, is a Galois conjugation.

A mode of the `L`-grid is `t = (t₀, t₁, t₂)`. The walk turns it by the half-angles `π t_j / L`, and everything the free
walk computes at the mode is a polynomial with rational coefficients in the six numbers `cos (π t_j / L)` and
`sin (π t_j / L)`. `DriveProgram.driven_frame_scaled_mode` says that a thing at mode `k` driven by `m` whole hops feels
the undriven frame at mode `m k`. Here: for a number `u` prime to `4 L`, going from the mode `t` to the mode `u t` is the
conjugation `ζ ↦ ζ^u` of the `4 L`-th roots of unity, with the sign `hand u` on every sine.

PROVED (every `L ≥ 1`):

  * `relation_scale`      every rational polynomial relation among the half-angle cosines and sines of a mode holds at
                          the mode `u t`, with each sine multiplied by the hand of `u` modulo 4. `relation_scale_iff`:
                          the two relations are equivalent.
  * `cos_relation_scale`  a relation among the momenta's own cosines (full angles) holds at the mode `u t`: no hand
                          appears. `cos_relation_scale_of_coprime`: `u` prime to `L` is enough.
  * `period_scale`        a drive by `u` whole hops on every axis keeps every period.
                          `period_scale_of_coprime`: `u` prime to `L` is enough.
  * `wave_relation_scale` the same conjugation on the spine's own walk (`StraightLine.wave`): every rational polynomial
                          relation among the components of any walks at any modes of the grid holds at the modes
                          `hand u * u t`.
  * `beat_trace_scale`, `beat_trace_isConjRoot`
                          the beat's half-trace at `t` and at `hand u * u t` are roots of the same rational polynomials,
                          and have one minimal polynomial over `ℚ`.

The tool is `PeriodsExclusion.conj_root`: a primitive root of unity and its powers of exponent prime to the order share
the cyclotomic polynomial, which is irreducible over `ℚ`. `Carries N u x y` says that `x` and `y` are one rational
polynomial read at `ζ` and at `ζ^u`; it passes through sums, differences and products (`Carries.add`, `Carries.mul`), and a
relation among carried numbers holds on one side exactly when it holds on the other (`Carries.relation_iff`). The hand is
`i^u = hand u * i`, and a sine is `(z - z⁻¹) / (2 i)`.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.PeriodsExclusion
import CIRISHolon.PeriodsEveryL
import Mathlib.FieldTheory.Minpoly.IsConjRoot
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Chebyshev.Basic

namespace CIRISHolon.GaloisDrive

open Real CIRISHolon.StraightLine CIRISHolon.Periods CIRISHolon.PeriodsAllL CIRISHolon.PeriodsExclusion

noncomputable section

/-! ## Numbers carried by the conjugation -/

/-- The first `N`-th root of unity, `e^{2 π i / N}`. -/
def zeta (N : ℕ) : ℂ := Complex.exp (2 * π * Complex.I / (N : ℂ))

theorem zeta_primitive {N : ℕ} (hN : 0 < N) : IsPrimitiveRoot (zeta N) N :=
  Complex.isPrimitiveRoot_exp N hN.ne'

/-- A rational polynomial vanishes at a primitive root of unity exactly when it vanishes at a power prime to the order. -/
theorem conj_root_iff {N : ℕ} (hN : 0 < N) {ζ : ℂ} (hζ : IsPrimitiveRoot ζ N) (u : ℕ) (hu : u.Coprime N)
    (F : Polynomial ℚ) : Polynomial.aeval ζ F = 0 ↔ Polynomial.aeval (ζ ^ u) F = 0 := by
  refine ⟨conj_root hN hζ u hu F, fun hF => ?_⟩
  have h1 := Polynomial.cyclotomic_eq_minpoly_rat hζ hN
  have h2 := Polynomial.cyclotomic_eq_minpoly_rat (hζ.pow_of_coprime u hu) hN
  obtain ⟨Q, hQ⟩ := minpoly.dvd ℚ (ζ ^ u) hF
  rw [hQ, map_mul, ← h2, h1, minpoly.aeval, zero_mul]

/-- `y` is the image of `x` under `ζ ↦ ζ^u`: one rational polynomial gives `x` at `ζ = e^{2 π i / N}` and `y` at `ζ^u`. -/
def Carries (N u : ℕ) (x y : ℝ) : Prop :=
  ∃ g : Polynomial ℚ, Polynomial.aeval (zeta N) g = (x : ℂ) ∧ Polynomial.aeval (zeta N ^ u) g = (y : ℂ)

namespace Carries

variable {N u : ℕ} {x y x' y' : ℝ}

theorem ratCast (q : ℚ) : Carries N u q q := ⟨Polynomial.C q, by simp, by simp⟩

theorem zero : Carries N u 0 0 := by simpa using ratCast (N := N) (u := u) 0

theorem one : Carries N u 1 1 := by simpa using ratCast (N := N) (u := u) 1

theorem add (h : Carries N u x y) (h' : Carries N u x' y') : Carries N u (x + x') (y + y') := by
  obtain ⟨g, h1, h2⟩ := h
  obtain ⟨g', h1', h2'⟩ := h'
  exact ⟨g + g', by simp [h1, h1'], by simp [h2, h2']⟩

theorem sub (h : Carries N u x y) (h' : Carries N u x' y') : Carries N u (x - x') (y - y') := by
  obtain ⟨g, h1, h2⟩ := h
  obtain ⟨g', h1', h2'⟩ := h'
  exact ⟨g - g', by simp [h1, h1'], by simp [h2, h2']⟩

theorem mul (h : Carries N u x y) (h' : Carries N u x' y') : Carries N u (x * x') (y * y') := by
  obtain ⟨g, h1, h2⟩ := h
  obtain ⟨g', h1', h2'⟩ := h'
  exact ⟨g * g', by simp [h1, h1'], by simp [h2, h2']⟩

/-- **A relation among carried numbers is carried**, both ways, for any family of them. -/
theorem relation_iff {σ : Type*} (hN : 0 < N) (hu : u.Coprime N) {x y : σ → ℝ}
    (h : ∀ s, Carries N u (x s) (y s)) (F : MvPolynomial σ ℚ) :
    MvPolynomial.aeval x F = 0 ↔ MvPolynomial.aeval y F = 0 := by
  choose g h1 h2 using h
  have up : ∀ (z : σ → ℝ) (w : ℂ), (∀ s, Polynomial.aeval w (g s) = (z s : ℂ)) →
      (MvPolynomial.aeval z F = 0 ↔ Polynomial.aeval w (MvPolynomial.aeval g F) = 0) := by
    intro z w hz
    have e1 : Polynomial.aeval w (MvPolynomial.aeval g F) =
        MvPolynomial.aeval (fun s => (z s : ℂ)) F := by
      rw [MvPolynomial.comp_aeval_apply]
      simp only [hz]
    have e2 : ((MvPolynomial.aeval z F : ℝ) : ℂ) = MvPolynomial.aeval (fun s => (z s : ℂ)) F :=
      MvPolynomial.comp_aeval_apply z (IsScalarTower.toAlgHom ℚ ℝ ℂ) F
    rw [e1, ← e2, Complex.ofReal_eq_zero]
  rw [up x _ h1, up y _ h2]
  exact conj_root_iff hN (zeta_primitive hN) u hu _

/-- The same for one number: `x` and its image are roots of the same rational polynomials. -/
theorem root_iff (hN : 0 < N) (hu : u.Coprime N) (h : Carries N u x y) (G : Polynomial ℚ) :
    Polynomial.aeval x G = 0 ↔ Polynomial.aeval y G = 0 := by
  have key : ∀ z : ℝ, MvPolynomial.aeval (fun _ : Unit => z)
      (Polynomial.aeval (MvPolynomial.X () : MvPolynomial Unit ℚ) G) = Polynomial.aeval z G := by
    intro z
    rw [← Polynomial.aeval_algHom_apply, MvPolynomial.aeval_X]
  rw [← key x, ← key y]
  exact relation_iff hN hu (fun _ => h) _

/-- A carried number is algebraic, so it and its image have one minimal polynomial over `ℚ`. -/
theorem isConjRoot (hN : 0 < N) (hu : u.Coprime N) (h : Carries N u x y) : IsConjRoot ℚ x y := by
  have hx : IsIntegral ℚ x := by
    obtain ⟨g, h1, -⟩ := h
    have hz : IsIntegral ℚ (zeta N) := ((zeta_primitive hN).isIntegral hN).tower_top
    have : IsIntegral ℚ (x : ℂ) := by
      rw [← h1]
      exact IsIntegral.of_mem_of_fg _ hz.fg_adjoin_singleton _ (Polynomial.aeval_mem_adjoin_singleton ℚ _)
    exact (isIntegral_algHom_iff (IsScalarTower.toAlgHom ℚ ℝ ℂ) Complex.ofReal_injective).mp this
  exact isConjRoot_of_aeval_eq_zero hx ((h.root_iff hN hu _).mp (minpoly.aeval ℚ x))

end Carries

/-! ## Cosines and sines of the grid -/

theorem zeta_pow (N n : ℕ) : zeta N ^ n = Complex.exp (((2 * π * n / N : ℝ) : ℂ) * Complex.I) := by
  rw [zeta, ← Complex.exp_natCast_mul]
  congr 1; push_cast; ring

/-- `ζ^{-n}` as a power with a natural exponent. -/
theorem zeta_pow_neg {N : ℕ} (hN : 0 < N) (n : ℕ) :
    zeta N ^ (n * (N - 1)) = Complex.exp (-((2 * π * n / N : ℝ) : ℂ) * Complex.I) := by
  have h : zeta N ^ (n * (N - 1)) * zeta N ^ n = 1 := by
    rw [← pow_add, ← Nat.mul_succ, Nat.succ_eq_add_one, Nat.sub_add_cancel hN, mul_comm, pow_mul,
      (zeta_primitive hN).pow_eq_one, one_pow]
  rw [neg_mul, Complex.exp_neg, ← zeta_pow]
  exact eq_inv_of_mul_eq_one_left h

/-- A cosine of the `N`-grid is carried to the cosine at `u` times the mode. -/
theorem carries_cos {N : ℕ} (hN : 0 < N) (u n : ℕ) :
    Carries N u (Real.cos (2 * π * n / N)) (Real.cos (2 * π * (u * n : ℕ) / N)) := by
  have key : ∀ m : ℕ, (1 / 2 : ℂ) * (zeta N ^ m + zeta N ^ (m * (N - 1))) =
      ((Real.cos (2 * π * m / N) : ℝ) : ℂ) := by
    intro m
    rw [zeta_pow, zeta_pow_neg hN, Complex.ofReal_cos, ← Complex.two_cos]; ring
  refine ⟨Polynomial.C (1 / 2) * (Polynomial.X ^ n + Polynomial.X ^ (n * (N - 1))), ?_, ?_⟩
  · rw [← key n]; simp
  · rw [← key (u * n)]; simp [← pow_mul, mul_assoc]

/-- The sign of `u` at the prime 4: `1` when `u ≡ 1 (mod 4)`, `-1` when `u ≡ 3 (mod 4)`. -/
def hand (u : ℕ) : ℝ := if u % 4 = 1 then 1 else -1

/-- **The hand is the conjugation of `i`**: `i^u = hand u * i` for odd `u`. -/
theorem I_pow_eq_hand {u : ℕ} (hu : Odd u) : Complex.I ^ u = (hand u : ℂ) * Complex.I := by
  have h2 := Nat.odd_iff.mp hu
  have h4 : u % 4 = 1 ∨ u % 4 = 3 := by omega
  rw [Complex.I_pow_eq_pow_mod]
  rcases h4 with h | h <;> simp [hand, h, Complex.I_pow_three]

theorem cos_hand_mul (u : ℕ) (x : ℝ) : Real.cos (hand u * x) = Real.cos x := by
  unfold hand; split_ifs <;> simp

theorem sin_hand_mul (u : ℕ) (x : ℝ) : Real.sin (hand u * x) = hand u * Real.sin x := by
  unfold hand; split_ifs <;> simp

theorem zeta_pow_L {L : ℕ} (hL : 0 < L) : zeta (4 * L) ^ L = Complex.I := by
  have hL' : (L : ℝ) ≠ 0 := by exact_mod_cast hL.ne'
  have e : (2 * π * L / ((4 * L : ℕ) : ℝ) : ℝ) = π / 2 := by push_cast; field_simp; norm_num
  rw [zeta_pow, e]
  push_cast
  exact Complex.exp_pi_div_two_mul_I

theorem half_angle {L : ℕ} (hL : 0 < L) (n : ℕ) :
    (2 * π * (2 * n : ℕ) / ((4 * L : ℕ) : ℝ) : ℝ) = π * n / L := by
  have hL' : (L : ℝ) ≠ 0 := by exact_mod_cast hL.ne'
  push_cast; field_simp; ring

/-- A half-angle cosine is carried to the cosine at `u` times the mode. -/
theorem carries_half_cos {L : ℕ} (hL : 0 < L) (u n : ℕ) :
    Carries (4 * L) u (Real.cos (π * n / L)) (Real.cos (π * (u * n : ℕ) / L)) := by
  have h := carries_cos (N := 4 * L) (by omega) u (2 * n)
  rwa [Nat.mul_left_comm u 2 n, half_angle hL, half_angle hL] at h

/-- A half-angle sine is carried to the sine at `u` times the mode, times the hand of `u`. -/
theorem carries_half_sin {L u : ℕ} (hL : 0 < L) (hu : Odd u) (n : ℕ) :
    Carries (4 * L) u (Real.sin (π * n / L)) (hand u * Real.sin (π * (u * n : ℕ) / L)) := by
  have key : ∀ m : ℕ, zeta (4 * L) ^ (2 * m) - zeta (4 * L) ^ (2 * m * (4 * L - 1)) =
      2 * Complex.I * ((Real.sin (π * m / L) : ℝ) : ℂ) := by
    intro m
    rw [zeta_pow, zeta_pow_neg (by omega), half_angle hL, Complex.ofReal_sin]
    have h := Complex.two_sin ((π * m / L : ℝ) : ℂ)
    linear_combination (-Complex.I) * h +
      (Complex.exp (((π * m / L : ℝ) : ℂ) * Complex.I) - Complex.exp (-((π * m / L : ℝ) : ℂ) * Complex.I)) *
        Complex.I_sq
  have half_neg : (algebraMap ℚ ℂ) (-1 / 2) = -1 / 2 := by simp
  refine ⟨Polynomial.C (-1 / 2) * Polynomial.X ^ L *
    (Polynomial.X ^ (2 * n) - Polynomial.X ^ (2 * n * (4 * L - 1))), ?_, ?_⟩
  · have h := key n
    simp only [map_mul, map_sub, map_pow, Polynomial.aeval_X, Polynomial.aeval_C, zeta_pow_L hL, h, half_neg]
    linear_combination (-(Real.sin (π * n / L) : ℂ)) * Complex.I_sq
  · have h := key (u * n)
    have e1 : (zeta (4 * L) ^ u) ^ L = (hand u : ℂ) * Complex.I := by
      rw [← pow_mul, mul_comm u L, pow_mul, zeta_pow_L hL, I_pow_eq_hand hu]
    have e2 : (zeta (4 * L) ^ u) ^ (2 * n) = zeta (4 * L) ^ (2 * (u * n)) := by
      rw [← pow_mul]; congr 1; ring
    have e3 : (zeta (4 * L) ^ u) ^ (2 * n * (4 * L - 1)) = zeta (4 * L) ^ (2 * (u * n) * (4 * L - 1)) := by
      rw [← pow_mul]; congr 1; ring
    simp only [map_mul, map_sub, map_pow, Polynomial.aeval_X, Polynomial.aeval_C, e1, e2, e3, h, half_neg, Complex.ofReal_mul]
    linear_combination (-(hand u : ℂ) * (Real.sin (π * (u * n : ℕ) / L) : ℂ)) * Complex.I_sq

theorem odd_of_coprime {L u : ℕ} (hu : u.Coprime (4 * L)) : Odd u :=
  Nat.coprime_two_right.mp (hu.coprime_dvd_right ⟨2 * L, by ring⟩)

/-! ## The drive is a Galois conjugation -/

/-- `relation_scale`, both ways. -/
theorem relation_scale_iff (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ)
    (F : MvPolynomial (Fin 3 ⊕ Fin 3) ℚ) :
    MvPolynomial.aeval (Sum.elim (fun j => Real.cos (π * t j / L)) (fun j => Real.sin (π * t j / L))) F = 0 ↔
      MvPolynomial.aeval (Sum.elim (fun j => Real.cos (π * (u * t j : ℕ) / L))
        (fun j => hand u * Real.sin (π * (u * t j : ℕ) / L))) F = 0 := by
  refine Carries.relation_iff (N := 4 * L) (u := u) (by omega) hu ?_ F
  rintro (j | j)
  · exact carries_half_cos hL u (t j)
  · exact carries_half_sin hL (odd_of_coprime hu) (t j)

/-- **The drive is a Galois conjugation.** Every relation with rational coefficients among the half-angle cosines
    and sines of a mode of the `L`-grid holds at the mode `u t`, with every sine multiplied by the hand of `u`
    (equivalently, at the mode `± u t`), for every `u` prime to `4 L`. -/
theorem relation_scale (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ)
    (F : MvPolynomial (Fin 3 ⊕ Fin 3) ℚ)
    (h : MvPolynomial.aeval (Sum.elim (fun j => Real.cos (π * t j / L)) (fun j => Real.sin (π * t j / L))) F = 0) :
    MvPolynomial.aeval (Sum.elim (fun j => Real.cos (π * (u * t j : ℕ) / L))
      (fun j => hand u * Real.sin (π * (u * t j : ℕ) / L))) F = 0 :=
  (relation_scale_iff L u hL hu t F).mp h

/-! ## Full angles: no hand, and `u` prime to `L` is enough -/

/-- A relation among the momenta's own cosines holds at the mode `t` exactly when it holds at `u t`, for every `u`
    prime to `L`. -/
theorem cos_relation_scale_iff (L u : ℕ) (hL : 0 < L) (hu : u.Coprime L) (t : Fin 3 → ℕ)
    (F : MvPolynomial (Fin 3) ℚ) :
    MvPolynomial.aeval (fun j => Real.cos (latL L (t j))) F = 0 ↔
      MvPolynomial.aeval (fun j => Real.cos (latL L (u * t j))) F = 0 :=
  Carries.relation_iff hL hu (fun j => carries_cos hL u (t j)) F

/-- `cos_relation_scale` for every `u` prime to `L`: full angles need only an `L`-th root of unity. -/
theorem cos_relation_scale_of_coprime (L u : ℕ) (hL : 0 < L) (hu : u.Coprime L) (t : Fin 3 → ℕ)
    (F : MvPolynomial (Fin 3) ℚ)
    (h : MvPolynomial.aeval (fun j => Real.cos (latL L (t j))) F = 0) :
    MvPolynomial.aeval (fun j => Real.cos (latL L (u * t j))) F = 0 :=
  (cos_relation_scale_iff L u hL hu t F).mp h

/-- A relation among the momenta's own cosines (full angles) holds at the mode `u t`: no hand appears. -/
theorem cos_relation_scale (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ)
    (F : MvPolynomial (Fin 3) ℚ)
    (h : MvPolynomial.aeval (fun j => Real.cos (latL L (t j))) F = 0) :
    MvPolynomial.aeval (fun j => Real.cos (latL L (u * t j))) F = 0 :=
  cos_relation_scale_of_coprime L u hL (hu.coprime_dvd_right ⟨4, by ring⟩) t F h

/-- A mode is back after `n` frames exactly when the `n`-th Chebyshev polynomial is `1` at its frame's cosine. -/
theorem returns_iff_chebyshev (k0 k1 k2 : ℝ) (n : ℕ) :
    Returns (phase k0 k1 k2) n ↔
      Polynomial.aeval (frameCos k0 k1 k2) (Polynomial.Chebyshev.T ℚ n - 1) = 0 := by
  have hb := frameCos_abs_le k0 k1 k2
  have hc : Real.cos (phase k0 k1 k2) = frameCos k0 k1 k2 := by
    rw [phase, Real.cos_arccos (neg_le_of_abs_le hb) (le_of_abs_le hb)]
  rw [map_sub, map_one, sub_eq_zero, Polynomial.Chebyshev.aeval_T, ← hc, Polynomial.Chebyshev.T_real_cos,
    Real.cos_eq_one_iff]
  simp only [Returns, Int.cast_natCast, eq_comm]

/-- **A drive by whole hops keeps every return**, for every `u` prime to `L`. -/
theorem returns_scale (L u : ℕ) (hL : 0 < L) (hu : u.Coprime L) (n₀ n₁ n₂ n : ℕ) :
    Returns (phase (latL L (u * n₀)) (latL L (u * n₁)) (latL L (u * n₂))) n ↔
      Returns (phase (latL L n₀) (latL L n₁) (latL L n₂)) n := by
  rw [returns_iff_chebyshev, returns_iff_chebyshev]
  exact ((((carries_cos hL u n₀).mul (carries_cos hL u n₁)).mul (carries_cos hL u n₂)).root_iff hL hu _).symm

/-- `period_scale` for every `u` prime to `L`. -/
theorem period_scale_of_coprime (L u : ℕ) (hL : 0 < L) (hu : u.Coprime L) (n₀ n₁ n₂ r : ℕ) :
    HasPeriod (phase (latL L (u * n₀)) (latL L (u * n₁)) (latL L (u * n₂))) r ↔
      HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r := by
  simp only [HasPeriod, returns_scale L u hL hu]

/-- **A drive by whole hops keeps every period**: the same `u` hops on every axis, `u` prime to `4 L`. -/
theorem period_scale (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (n₀ n₁ n₂ r : ℕ) :
    HasPeriod (phase (latL L (u * n₀)) (latL L (u * n₁)) (latL L (u * n₂))) r ↔
      HasPeriod (phase (latL L n₀) (latL L n₁) (latL L n₂)) r :=
  period_scale_of_coprime L u hL (hu.coprime_dvd_right ⟨4, by ring⟩) n₀ n₁ n₂ r

/-! ## The spine's own walk: any list of sub-steps, the frame and the beat -/

/-- The momenta per half-cell of the mode `t` of the `L`-grid. -/
def halfMode (L : ℕ) (t : Fin 3 → ℕ) : Axis → ℝ := fun j => π * t j / L

/-- The momenta per half-cell of the mode `hand u * u t`: `u t` when `u ≡ 1 (mod 4)`, `-u t` when `u ≡ 3 (mod 4)`. -/
def drivenMode (L u : ℕ) (t : Fin 3 → ℕ) : Axis → ℝ := fun j => hand u * halfMode L (fun i => u * t i) j

/-- The four components of a turn. -/
def part (p : Turn) : Fin 4 → ℝ := ![p.re, p.i, p.j, p.k]

/-- Every component of a turn is carried to the same component of another. -/
def CarriesTurn (N u : ℕ) (p q : Turn) : Prop :=
  Carries N u p.re q.re ∧ Carries N u p.i q.i ∧ Carries N u p.j q.j ∧ Carries N u p.k q.k

theorem CarriesTurn.tmul {N u : ℕ} {p q p' q' : Turn} (h : CarriesTurn N u p q) (h' : CarriesTurn N u p' q') :
    CarriesTurn N u (tmul p p') (tmul q q') := by
  obtain ⟨a, b, c, d⟩ := h
  obtain ⟨a', b', c', d'⟩ := h'
  exact ⟨(((a.mul a').sub (b.mul b')).sub (c.mul c')).sub (d.mul d'),
    (((a.mul b').add (b.mul a')).add (c.mul d')).sub (d.mul c'),
    (((a.mul c').sub (b.mul d')).add (c.mul a')).add (d.mul b'),
    (((a.mul d').add (b.mul c')).sub (c.mul b')).add (d.mul a')⟩

theorem carries_waveSub {L u : ℕ} (hL : 0 < L) (hu : Odd u) (t : Fin 3 → ℕ) (s : SubStep) :
    CarriesTurn (4 * L) u (waveSub (halfMode L t) s) (waveSub (drivenMode L u t) s) := by
  obtain ⟨a, n⟩ := s
  have e1 : (n : ℝ) * halfMode L t a = π * (n * t a : ℕ) / L := by
    simp only [halfMode]; push_cast; ring
  have e2 : (n : ℝ) * drivenMode L u t a = hand u * (π * (u * (n * t a) : ℕ) / L) := by
    simp only [drivenMode, halfMode]; push_cast; ring
  have hc := carries_half_cos hL u (n * t a)
  have hs := carries_half_sin hL hu (n * t a)
  rw [← cos_hand_mul u (π * (u * (n * t a) : ℕ) / L)] at hc
  rw [← sin_hand_mul] at hs
  simp only [waveSub, e1, e2]
  fin_cases a
  · exact ⟨hc, hs, .zero, .zero⟩
  · exact ⟨hc, .zero, hs, .zero⟩
  · exact ⟨hc, .zero, .zero, hs⟩

/-- **The conjugation carries the walk.** For any list of sub-steps, the turn at the mode `t` is carried, component by
    component, to the turn at the mode `hand u * u t`. -/
theorem carries_wave {L u : ℕ} (hL : 0 < L) (hu : Odd u) (t : Fin 3 → ℕ) :
    ∀ l : List SubStep, CarriesTurn (4 * L) u (wave (halfMode L t) l) (wave (drivenMode L u t) l)
  | [] => ⟨.one, .zero, .zero, .zero⟩
  | s :: l => (carries_wave hL hu t l).tmul (carries_waveSub hL hu t s)

/-- **The drive is a Galois conjugation, on the spine's own walk.** Take any family of walks `l κ`, each at a mode `t κ`
    of the `L`-grid, and one component `c κ` of each turn. Every rational polynomial relation among these numbers holds
    exactly when it holds with every mode `t κ` replaced by `hand u * u t κ`. -/
theorem wave_relation_scale {κ : Type*} (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (l : κ → List SubStep)
    (t : κ → Fin 3 → ℕ) (c : κ → Fin 4) (F : MvPolynomial κ ℚ) :
    MvPolynomial.aeval (fun a => part (wave (halfMode L (t a)) (l a)) (c a)) F = 0 ↔
      MvPolynomial.aeval (fun a => part (wave (drivenMode L u (t a)) (l a)) (c a)) F = 0 := by
  refine Carries.relation_iff (N := 4 * L) (u := u) (by omega) hu (fun a => ?_) F
  obtain ⟨h0, h1, h2, h3⟩ := carries_wave hL (odd_of_coprime hu) (t a) (l a)
  generalize c a = m
  fin_cases m
  · exact h0
  · exact h1
  · exact h2
  · exact h3

/-- **The beat's half-trace**, the real part of its turn, satisfies the same rational polynomials at the mode `t` and at
    the mode `hand u * u t`. -/
theorem beat_trace_scale (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ) (G : Polynomial ℚ) :
    Polynomial.aeval (wave (halfMode L t) beat).re G = 0 ↔
      Polynomial.aeval (wave (drivenMode L u t) beat).re G = 0 :=
  (carries_wave hL (odd_of_coprime hu) t beat).1.root_iff (by omega) hu G

/-- The beat's half-traces at `t` and at `hand u * u t` are conjugate over `ℚ`: one minimal polynomial. -/
theorem beat_trace_isConjRoot (L u : ℕ) (hL : 0 < L) (hu : u.Coprime (4 * L)) (t : Fin 3 → ℕ) :
    IsConjRoot ℚ (wave (halfMode L t) beat).re (wave (drivenMode L u t) beat).re :=
  (carries_wave hL (odd_of_coprime hu) t beat).1.isConjRoot (by omega) hu

end

end CIRISHolon.GaloisDrive
