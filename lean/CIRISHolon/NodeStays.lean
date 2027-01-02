/-
# A thing of one hand keeps a wave that stands still

At the walk's own start, wave number zero, every hop is the identity, so a walker that nothing reads stands exactly as
it was. That is a massless point. A read can move it, and the question is whether a read can give it a gap. On a thing
of one hand, with no mirror partner, it cannot, up to a stated size: this file proves that the beat with sixteen reads
of any shape, on any number of copies and readers, leaves some wave inside the ball `|k| < 1/2` exactly as it was
whenever the sizes of the reads add up to at most `7 pi / 16`, a bit and three quarters a beat. The same holds for
every line of energies near zero, its own size counted in. So within that size no read gives a mass to a thing of one
hand, and a mass asks for the mirror partner.

## PROVED

1. PROJECTORS THAT STAY CLOSE KEEP THEIR WHOLE SPACE ROUND A CLOSED LINE. If each of a list of projectors is less than
   one from the next and the last is the first, the overlap round the line has determinant not zero (`chain_keeps`,
   `det_ne`).
2. NO WINDING COMES BY A CONTINUOUS CHANGE. A family of closed lines in the plane without zero that starts as a line
   standing at 1 has a logarithm with equal ends at every stage (`ends_equal`).
3. A SPIN THAT POINTS OUTWARD HAS A WHOLE TURN IN IT. The overlap round the circle of latitude is `lap` to the number
   of steps, and from one pole of the sphere to the other its logarithm moves by `2 pi i` a copy (`det_circle`,
   `lap_log`).
4. A READ MOVES A COLUMN BY NO MORE THAN ITS SIZE. The angle between `exp(-i H) x` and `x` is at most the norm of `H`
   (`ang_pulse`), so a walk with reads between its hops carries a column no further from where the free walk carries
   it than the sizes add up to (`ang_driven`). Where the free walk turns every column by the same half trace `a`, a
   column stands still only if `cos` of the sizes' sum is at most `a`, and only turns its sign only if it is at most
   `-a` (`none_still`).
5. THE CORE, for any walk. Take a walk on any number of copies of a spin, continuous in the wave number and in the
   share of the reads that is on. On the sphere let no column stand still or only turn its sign at any share, inside
   the ball let none only turn its sign with the reads whole, and on the sphere with the reads off let the walk turn
   every spin about an axis that points outward. Then a column stands still at some wave number inside the ball
   (`core`).
6. THE BEAT IN THE BALL. Its half trace is at least `1/100` inside (`half_low`) and at most `9/50` on the sphere
   (`half_top`), and there its axis points outward, by at least `9/100` (`beat_out`).
7. THE THEOREM (`node_stays`): sixteen reads, before, between and after the beat's fifteen hops, each a Hermitian
   matrix on the spin and its copies that is continuous in the wave number, of sizes that add up to at most `7 pi /
   16`, leave a column as it was at some wave number inside the ball. At one bit, `pi / 4`, it is the statement that
   `conformance/unify/RCA_GAUGE_CONE1_OBSTRUCTION.md` argues in prose for three copies, winding 3 (`one_bit_stays`).
8. NO GAP OPENS, WHEREVER NEAR ZERO ITS MIDDLE IS LOOKED FOR. Let a phase `e` change continuously with the wave
   number. If its size and the reads' add up to at most `7 pi / 16`, some wave in the ball comes back with just that
   phase (`line_met`). Turned round: a line of energies that meets no wave in the ball costs more than a bit and three
   quarters at some wave number, its own size counted in (`gap_costs`).
9. THE SIZE IN 7 CANNOT BE RAISED TO TWO BITS. One flat read of `pi / 2` before the first hop leaves no column as it
   was in the ball (`two_bits_open`). It turns every column's phase by a quarter turn, so it moves the massless point
   to another energy and gives no mass: that is the line of 8 with `e = pi / 2`.

## WHAT THIS DOES NOT GIVE

* Whether the charged carrier on the state at rest has a gap. This file says what a gap asks for: the mirror partner,
  or more than a bit and three quarters a beat.
* What reads of more than two bits a beat do to the point: whether they move it out of the ball or to another energy,
  or bring it together with a point of the other hand.
* The same for a thing with its mirror partner. There the two windings cancel, and a strictly local rule between the
  two lifts the beat's 35 slower places (`LocalMirror.lean`).
* How many waves stand still, where, and at what speed they move. The theorem gives one in the ball at least.
* The beat's 35 slower places, which lie outside the ball.

## RELATIONAL

The copies are whatever stands beside the walker: the walk's three copies, the states of its readers, or both. The
wave that stands still is one of the walker and its readers together, and no read of that size between them removes it.

## CREDIT

That a hand is a winding, that windings on a lattice sum to zero, and that a massless point of one hand goes only with
one of the other: H. B. Nielsen and M. Ninomiya (1981), on record in `PRIOR_ART.md` beside L. H. Karsten and J. Smit.
The winding as the whole number of a family of projectors over a closed surface: D. J. Thouless, M. Kohmoto, M. P.
Nightingale and M. den Nijs (1982), M. V. Berry (1984). Overlaps of states round small loops as the way to form that
number: T. Fukui, Y. Hatsugai and H. Suzuki, J. Phys. Soc. Jpn. 74, 1674 (2005). That evolution turns a state by no
more than the size of its generator times the time: L. Mandelstam and I. Tamm (1945), J. Anandan and Y. Aharonov
(1990). One massless point of one hand on a driven lattice: X.-Q. Sun, M. Xiao, T. Bzdusek, S.-C. Zhang and S. Fan,
Phys. Rev. Lett. 121, 196401 (2018), and S. Higashikawa, M. Nakagawa and M. Ueda, Phys. Rev. Lett. 123, 066403 (2019).
Points of this kind in a continuum operator, with their stability under small changes: C. Lyman and M. I. Weinstein,
arXiv:2610.40963. What is here beside them: the beat's own numbers, the size `7 pi / 16` for reads of any shape on any
number of copies and for every line of energies near zero, and the flat read that shows the size cannot be raised to
two bits.
-/
import CIRISHolon.CornerRead
import CIRISHolon.BeatTrace
import Mathlib

open Matrix Complex Set
open scoped Matrix.Norms.L2Operator Kronecker

namespace CIRISHolon.NodeStays

variable {ι : Type*} [Fintype ι] [DecidableEq ι] {κ : Type*} [Fintype κ] [DecidableEq κ]

/-! ## Projectors one after another -/

/-- Projectors one after another: `P 0 * P 1 * ... * P m`. -/
def chain (P : ℕ → Matrix ι ι ℂ) : ℕ → Matrix ι ι ℂ
  | 0 => P 0
  | m + 1 => chain P m * P (m + 1)

omit [DecidableEq ι] in
theorem chain_right (P : ℕ → Matrix ι ι ℂ) (m : ℕ) (h : P m * P m = P m) : chain P m * P m = chain P m := by
  cases m with
  | zero => exact h
  | succ m => rw [chain, Matrix.mul_assoc, h]

omit [DecidableEq ι] in
theorem chain_left (P : ℕ → Matrix ι ι ℂ) (h : P 0 * P 0 = P 0) : ∀ m, P 0 * chain P m = chain P m
  | 0 => h
  | m + 1 => by rw [chain, ← Matrix.mul_assoc, chain_left P h m]

/-- **Projectors close to each other lose no vector of the last one.** -/
theorem chain_keeps (P : ℕ → Matrix ι ι ℂ) : ∀ m : ℕ, (∀ j ≤ m, P j * P j = P j) → (∀ j < m, ‖P j - P (j + 1)‖ < 1) →
    ∀ x : ι → ℂ, P m *ᵥ x = x → chain P m *ᵥ x = 0 → x = 0
  | 0, _, _, x, hx, h0 => by rw [← hx]; exact h0
  | m + 1, hP, hn, x, hx, h0 => by
    have e : chain P (m + 1) *ᵥ x = chain P m *ᵥ (P m *ᵥ x) := by
      rw [chain, ← Matrix.mulVec_mulVec, hx, Matrix.mulVec_mulVec, chain_right P m (hP m (by omega))]
    have hy : P m *ᵥ x = 0 := by
      refine chain_keeps P m (fun j hj => hP j (by omega)) (fun j hj => hn j (by omega)) _ ?_ (e ▸ h0)
      rw [Matrix.mulVec_mulVec, hP m (by omega)]
    have hd : (P m - P (m + 1)) *ᵥ x = -x := by rw [Matrix.sub_mulVec, hy, hx, zero_sub]
    have hb := Matrix.l2_opNorm_mulVec (P m - P (m + 1)) x
    rw [hd, WithLp.toLp_neg, norm_neg] at hb
    by_contra hne
    have hpos : 0 < ‖WithLp.toLp 2 x‖ := norm_pos_iff.mpr (fun h => hne (by simpa using h))
    nlinarith [hn m (by omega)]

/-- **The overlap round a closed line of projectors is not zero.** -/
theorem det_ne (P : ℕ → Matrix ι ι ℂ) (m : ℕ) (hP : ∀ j ≤ m, P j * P j = P j) (hn : ∀ j < m, ‖P j - P (j + 1)‖ < 1)
    (hm : P m = P 0) : (1 - P 0 + chain P m).det ≠ 0 := by
  intro h
  obtain ⟨x, hx, h0⟩ := Matrix.exists_mulVec_eq_zero_iff.mpr h
  have h00 := hP 0 (by omega)
  have hc : chain P m *ᵥ x = 0 := by
    have : P 0 *ᵥ ((1 - P 0 + chain P m) *ᵥ x) = chain P m *ᵥ x := by
      rw [Matrix.mulVec_mulVec, Matrix.mul_add, Matrix.mul_sub, h00, Matrix.mul_one, sub_self, zero_add,
        chain_left P h00]
    rw [← this, h0, Matrix.mulVec_zero]
  have hp : P m *ᵥ x = x := by
    have : (1 - P 0 + chain P m) *ᵥ x = x - P 0 *ᵥ x := by
      rw [Matrix.add_mulVec, hc, add_zero, Matrix.sub_mulVec, Matrix.one_mulVec]
    rw [this] at h0
    rw [hm]; exact (sub_eq_zero.mp h0).symm
  exact hx (chain_keeps P m hP hn x hp hc)

omit [DecidableEq ι] in
/-- Where every projector is the same the overlap is one. -/
theorem chain_const (P : ℕ → Matrix ι ι ℂ) (Q : Matrix ι ι ℂ) (h : ∀ j, P j = Q) (hQ : Q * Q = Q) : ∀ m, chain P m = Q
  | 0 => h 0
  | m + 1 => by rw [chain, chain_const P Q h hQ m, h, hQ]

/-! ## The logarithm along a rectangle -/

theorem whole_numbers {s : Set ℝ} (hs : IsPreconnected s) {f : ℝ → ℂ} (hf : ContinuousOn f s)
    (h : ∀ x ∈ s, exp (f x) = 1) {x y : ℝ} (hx : x ∈ s) (hy : y ∈ s) : f x = f y := by
  have hT : DiscreteTopology {z : ℂ | exp z = 1} := by
    refine DiscreteTopology.of_forall_le_dist (r := 1) one_pos ?_
    rintro ⟨a, ha⟩ ⟨b, hb⟩ hab
    obtain ⟨n, hn⟩ := Complex.exp_eq_one_iff.mp ha
    obtain ⟨n', hn'⟩ := Complex.exp_eq_one_iff.mp hb
    have hne : n ≠ n' := by rintro rfl; exact hab (Subtype.ext (hn.trans hn'.symm))
    have h1 : (1 : ℝ) ≤ |((n - n' : ℤ) : ℝ)| := by exact_mod_cast Int.one_le_abs (sub_ne_zero.mpr hne)
    have h2 : a - b = ((n - n' : ℤ) : ℂ) * (2 * Real.pi * I) := by rw [hn, hn']; push_cast; ring
    have h3 : ‖a - b‖ = |((n - n' : ℤ) : ℝ)| * (2 * Real.pi) := by
      rw [h2, norm_mul, Complex.norm_intCast]
      simp [abs_of_pos Real.pi_pos]
    change 1 ≤ dist a b
    rw [dist_eq_norm, h3]
    nlinarith [Real.pi_gt_three]
  exact hs.constant_of_mapsTo (T := {z : ℂ | exp z = 1}) ⟨hT⟩ hf h hx hy

theorem plane_simple : IsSimplyConnected (univ : Set (ℝ × ℝ)) := by
  have h : ContractibleSpace (univ : Set (ℝ × ℝ)) := (Homeomorph.Set.univ (ℝ × ℝ)).contractibleSpace
  exact (inferInstance : SimplyConnectedSpace (univ : Set (ℝ × ℝ)))

/-- A number held inside `[0, R]`. -/
noncomputable def held (R x : ℝ) : ℝ := max 0 (min x R)

theorem held_mem {R : ℝ} (hR : 0 ≤ R) (x : ℝ) : held R x ∈ Icc 0 R := ⟨le_max_left _ _, max_le hR (min_le_right _ _)⟩

theorem held_eq {R x : ℝ} (hx : x ∈ Icc 0 R) : held R x = x := by rw [held, min_eq_left hx.2, max_eq_right hx.1]

theorem held_cont (R : ℝ) : Continuous (held R) := by unfold held; fun_prop

/-- **No winding comes by a continuous change.** A family of closed lines in the plane without zero, all starting
and ending at 1, that begins as a line standing at 1, has a logarithm with equal ends at every stage. -/
theorem ends_equal (F : ℝ × ℝ → ℂ) (hF : Continuous F) (R E : ℝ) (hR : 0 ≤ R) (hE : 0 ≤ E)
    (h0 : ∀ r ∈ Icc 0 R, ∀ θ ∈ Icc 0 E, F (r, θ) ≠ 0)
    (hstart : ∀ θ ∈ Icc 0 E, F (0, θ) = 1) (hlow : ∀ r ∈ Icc 0 R, F (r, 0) = 1) (hhigh : ∀ r ∈ Icc 0 R, F (r, E) = 1)
    (g : ℝ → ℂ) (hg : Continuous g) (hexp : ∀ θ ∈ Icc 0 E, exp (g θ) = F (R, θ)) : g E = g 0 := by
  have hcR := held_cont R
  have hcE := held_cont E
  obtain ⟨L, hL, hLF⟩ :=
      Complex.exists_continuousOn_eqOn_exp_comp (g := fun z : ℝ × ℝ => F (held R z.1, held E z.2)) plane_simple
    isOpen_univ (by fun_prop) (by rintro ⟨z, -, hz⟩; exact h0 _ (held_mem hR _) _ (held_mem hE _) hz)
  rw [continuousOn_univ] at hL
  have hl : ∀ r ∈ Icc 0 R, ∀ θ ∈ Icc 0 E, exp (L (r, θ)) = F (r, θ) := fun r hr θ hθ => by
    have := hLF (mem_univ (r, θ))
    simpa [held_eq hr, held_eq hθ] using this
  have hRR : R ∈ Icc 0 R := ⟨hR, le_refl _⟩
  have h0R : (0 : ℝ) ∈ Icc 0 R := ⟨le_refl _, hR⟩
  have h0E : (0 : ℝ) ∈ Icc 0 E := ⟨le_refl _, hE⟩
  have hEE : E ∈ Icc 0 E := ⟨hE, le_refl _⟩
  -- the difference of the ends is the same at every stage
  have hd : L (R, E) - L (R, 0) = L (0, E) - L (0, 0) :=
    whole_numbers (s := Icc 0 R) isPreconnected_Icc (f := fun r => L (r, E) - L (r, 0))
      (by fun_prop) (fun r hr => by rw [Complex.exp_sub, hl r hr E hEE, hl r hr 0 h0E, hlow r hr, hhigh r hr,
        div_one]) hRR h0R
  -- it is zero at the start
  have hz : L (0, E) = L (0, 0) :=
    whole_numbers (s := Icc 0 E) isPreconnected_Icc (f := fun θ => L (0, θ)) (by fun_prop)
      (fun θ hθ => by rw [hl 0 h0R θ hθ, hstart θ hθ]) hEE h0E
  -- and two logarithms of one line differ by a constant
  have hc : g E - L (R, E) = g 0 - L (R, 0) :=
    whole_numbers (s := Icc 0 E) isPreconnected_Icc (f := fun θ => g θ - L (R, θ)) (by fun_prop)
      (fun θ hθ => by rw [Complex.exp_sub, hexp θ hθ, hl R hRR θ hθ, div_self (h0 R hRR θ hθ)]) hEE h0E
  linear_combination hc + hd + hz

/-! ## The part of a Hermitian matrix above zero -/

/-- One above zero and nothing below. -/
noncomputable def up (x : ℝ) : ℝ := if 0 < x then 1 else 0

theorem up_cont : ContinuousOn up {0}ᶜ := by
  intro x hx
  refine ContinuousAt.continuousWithinAt ?_
  rcases lt_or_gt_of_ne (show x ≠ 0 from hx) with h | h
  · refine (continuousAt_const (y := (0 : ℝ))).congr ?_
    filter_upwards [Iio_mem_nhds h] with y hy
    have hy' : y < 0 := hy
    simp [up, not_lt.mpr hy'.le]
  · refine (continuousAt_const (y := (1 : ℝ))).congr ?_
    filter_upwards [Ioi_mem_nhds h] with y hy
    have hy' : 0 < y := hy
    simp [up, hy']

/-- The projector on the part above zero. -/
noncomputable def upper (S : Matrix ι ι ℂ) : Matrix ι ι ℂ := cfc up S

theorem spec_off_zero {S : Matrix ι ι ℂ} (hu : IsUnit S) : spectrum ℝ S ⊆ {0}ᶜ := fun x hx h0 => by
  rw [show x = 0 from h0] at hx
  exact (spectrum.zero_notMem_iff ℝ).mpr hu hx

theorem upper_sq {S : Matrix ι ι ℂ} (hu : IsUnit S) : upper S * upper S = upper S := by
  have hc := up_cont.mono (spec_off_zero hu)
  rw [upper, ← cfc_mul up up S hc hc]
  congr 1
  funext x
  by_cases h : 0 < x <;> simp [up, h]

theorem upper_cont {X : Type*} [TopologicalSpace X] (G : X → Matrix ι ι ℂ) (hG : Continuous G)
    (hh : ∀ x, (G x).IsHermitian) (hu : ∀ x, IsUnit (G x)) : Continuous fun x => upper (G x) :=
  Continuous.cfc_of_mem_nhdsSet (s := {0}ᶜ) up
    (isOpen_compl_singleton.mem_nhdsSet.mpr (iUnion_subset fun x => spec_off_zero (hu x))) hG
    (fun x => (hh x).isSelfAdjoint) up_cont

/-- A Hermitian matrix whose square is one: the part above zero is half of one and the matrix together. -/
theorem upper_of_sq_one {M : Matrix ι ι ℂ} (hM : M.IsHermitian) (h1 : M * M = 1) :
    upper M = (1 / 2 : ℝ) • (1 + M) := by
  have hs : ∀ x ∈ spectrum ℝ M, x * x = 1 := by
    intro x hx
    by_contra hne
    refine hx ?_
    have h2 : (algebraMap ℝ (Matrix ι ι ℂ) x - M) * (algebraMap ℝ (Matrix ι ι ℂ) x + M) =
        algebraMap ℝ (Matrix ι ι ℂ) (x * x - 1) := by
      rw [sub_mul, mul_add, mul_add, h1, map_sub, map_mul, map_one, ← Algebra.commutes x M]; abel
    have h3 : (algebraMap ℝ (Matrix ι ι ℂ) x + M) * (algebraMap ℝ (Matrix ι ι ℂ) x - M) =
        algebraMap ℝ (Matrix ι ι ℂ) (x * x - 1) := by
      rw [add_mul, mul_sub, mul_sub, h1, map_sub, map_mul, map_one, ← Algebra.commutes x M]; abel
    have hu : IsUnit (algebraMap ℝ (Matrix ι ι ℂ) (x * x - 1)) := (IsUnit.mk0 _ (sub_ne_zero.mpr hne)).map _
    obtain ⟨u, hu⟩ := hu
    have hc : (algebraMap ℝ (Matrix ι ι ℂ) x - M) * (algebraMap ℝ (Matrix ι ι ℂ) x + M) =
        (algebraMap ℝ (Matrix ι ι ℂ) x + M) * (algebraMap ℝ (Matrix ι ι ℂ) x - M) := by rw [h2, h3]
    have h4 : IsUnit ((algebraMap ℝ (Matrix ι ι ℂ) x - M) * (algebraMap ℝ (Matrix ι ι ℂ) x + M)) := by
      rw [h2, ← hu]; exact u.isUnit
    exact ((show Commute _ _ from hc).isUnit_mul_iff.mp h4).1
  have he : EqOn up (fun x => (1 / 2) * (1 + x)) (spectrum ℝ M) := by
    intro x hx
    rcases mul_self_eq_one_iff.mp (hs x hx) with h | h <;> simp [up, h]
    norm_num
  rw [upper, cfc_congr he, cfc_const_mul (1 / 2 : ℝ) (fun x => 1 + x) M, cfc_const_add (1 : ℝ) (fun x => x) M,
    cfc_id' ℝ M, map_one]

/-! ## The spin line over a sphere -/

/-- The spin that points along `(sin 2θ cos φ, sin 2θ sin φ, cos 2θ)`. -/
noncomputable def ray (θ φ : ℝ) : Fin 2 → ℂ := ![(Real.cos θ : ℂ), exp (φ * I) * (Real.sin θ : ℂ)]

/-- One spin's vector against another's. -/
noncomputable def rayTo (θ φ ψ : ℝ) : Matrix (Fin 2) (Fin 2) ℂ := vecMulVec (ray θ φ) (star (ray θ ψ))

/-- The overlap of two neighbours on one circle, `δ` apart. -/
noncomputable def lap (θ δ : ℝ) : ℂ := (Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2 * exp (δ * I)

theorem lap_eq (θ φ ψ : ℝ) : star (ray θ φ) ⬝ᵥ ray θ ψ = lap θ (ψ - φ) := by
  have h : (starRingEnd ℂ) (exp (φ * I)) * exp (ψ * I) = exp ((ψ - φ : ℝ) * I) := by
    rw [← Complex.exp_conj, ← Complex.exp_add]
    congr 1
    simp only [map_mul, Complex.conj_ofReal, Complex.conj_I, Complex.ofReal_sub]
    ring
  simp only [ray, lap, dotProduct, Fin.sum_univ_two, Pi.star_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
    map_mul, RCLike.star_def, Complex.conj_ofReal]
  linear_combination (Real.sin θ : ℂ) ^ 2 * h

theorem rayTo_mul (θ a b c : ℝ) : rayTo θ a b * rayTo θ c c = lap θ (c - b) • rayTo θ a c := by
  rw [rayTo, rayTo, vecMulVec_mul_vecMulVec, lap_eq, rayTo, Matrix.vecMulVec_smul]

theorem rayTo_turn (θ a b : ℝ) : rayTo θ a (b + 2 * Real.pi) = rayTo θ a b := by
  have h : ray θ (b + 2 * Real.pi) = ray θ b := by
    have : exp (((b + 2 * Real.pi : ℝ) : ℂ) * I) = exp (b * I) := by
      rw [show ((b + 2 * Real.pi : ℝ) : ℂ) * I = b * I + 2 * Real.pi * I by push_cast; ring, Complex.exp_add,
        Complex.exp_two_pi_mul_I, mul_one]
    rw [ray, ray, this]
  rw [rayTo, h, rayTo]

/-- Round the circle the overlaps multiply. -/
theorem chain_ray (θ δ : ℝ) : ∀ m : ℕ, chain (fun j => rayTo θ (j * δ) (j * δ) ⊗ₖ (1 : Matrix κ κ ℂ)) m =
    lap θ δ ^ m • (rayTo θ 0 (m * δ) ⊗ₖ (1 : Matrix κ κ ℂ))
  | 0 => by simp [chain]
  | m + 1 => by
    rw [chain, chain_ray θ δ m, Matrix.smul_mul, ← Matrix.mul_kronecker_mul, rayTo_mul, Matrix.one_mul,
      Matrix.smul_kronecker, smul_smul, show ((m + 1 : ℕ) : ℝ) * δ - m * δ = δ by push_cast; ring, ← pow_succ]

theorem det_ray (θ : ℝ) (w : ℂ) : (1 - rayTo θ 0 0 + w • rayTo θ 0 0).det = w := by
  have h := Complex.sin_sq_add_cos_sq (θ : ℂ)
  simp only [rayTo, ray, Matrix.det_fin_two, Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply,
    vecMulVec_apply, Pi.star_apply, Matrix.cons_val_zero, Matrix.cons_val_one, smul_eq_mul, RCLike.star_def,
    Complex.conj_ofReal, Complex.ofReal_zero, zero_mul, Complex.exp_zero, one_mul]
  norm_num
  linear_combination (w - 1) * h

omit [Fintype κ] in
theorem sub_copies (A B : Matrix (Fin 2) (Fin 2) ℂ) :
    (A - B) ⊗ₖ (1 : Matrix κ κ ℂ) = A ⊗ₖ (1 : Matrix κ κ ℂ) - B ⊗ₖ (1 : Matrix κ κ ℂ) := by
  ext i j
  simp [Matrix.kroneckerMap_apply, sub_mul]

/-- **The overlap round a circle of the sphere, for any number of copies.** -/
theorem det_circle (θ : ℝ) (m : ℕ) (hm : m ≠ 0) :
    (1 - rayTo θ 0 0 ⊗ₖ (1 : Matrix κ κ ℂ) +
      chain (fun j => rayTo θ (j * (2 * Real.pi / m)) (j * (2 * Real.pi / m)) ⊗ₖ (1 : Matrix κ κ ℂ)) m).det =
    lap θ (2 * Real.pi / m) ^ (m * Fintype.card κ) := by
  have hm' : (m : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr hm
  rw [chain_ray, show (m : ℝ) * (2 * Real.pi / m) = 0 + 2 * Real.pi by field_simp; ring, rayTo_turn,
    ← Matrix.smul_kronecker,
    show (1 : Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ) = (1 : Matrix (Fin 2) (Fin 2) ℂ) ⊗ₖ (1 : Matrix κ κ ℂ) by
      rw [Matrix.one_kronecker_one],
    ← sub_copies, ← Matrix.add_kronecker, Matrix.det_kronecker, Matrix.det_one, one_pow, mul_one, det_ray, ← pow_mul]

theorem lap_slit (θ : ℝ) {δ : ℝ} (h0 : 0 < δ) (h1 : δ < Real.pi) : lap θ δ ∈ slitPlane := by
  rw [Complex.mem_slitPlane_iff]
  have hre : (lap θ δ).re = Real.cos θ ^ 2 + Real.sin θ ^ 2 * Real.cos δ := by
    rw [lap, Complex.exp_ofReal_mul_I]
    simp [← Complex.ofReal_pow, -Complex.ofReal_cos, -Complex.ofReal_sin]
  have him : (lap θ δ).im = Real.sin θ ^ 2 * Real.sin δ := by
    rw [lap, Complex.exp_ofReal_mul_I]
    simp [← Complex.ofReal_pow, -Complex.ofReal_cos, -Complex.ofReal_sin]
  have hs := Real.sin_pos_of_pos_of_lt_pi h0 h1
  by_cases h : Real.sin θ = 0
  · left
    rw [hre, h]
    have := Real.sin_sq_add_cos_sq θ
    rw [h] at this
    nlinarith
  · right
    rw [him]
    positivity

theorem lap_cont (δ : ℝ) : Continuous fun θ => lap θ δ := by unfold lap; fun_prop

/-- **The overlap's own winding:** from one pole to the other its logarithm moves by one whole turn a copy. -/
theorem lap_log (m n : ℕ) (hm : 3 ≤ m) :
    ∃ g : ℝ → ℂ, Continuous g ∧ (∀ θ, exp (g θ) = lap θ (2 * Real.pi / m) ^ (m * n)) ∧
      g (Real.pi / 2) - g 0 = n * (2 * Real.pi * I) := by
  have hm' : (0 : ℝ) < m := by positivity
  have h3 : (3 : ℝ) ≤ m := by exact_mod_cast hm
  have h0 : 0 < 2 * Real.pi / m := by positivity
  have h1 : 2 * Real.pi / m < Real.pi := by rw [div_lt_iff₀ hm']; nlinarith [Real.pi_pos]
  refine ⟨fun θ => ((m * n : ℕ) : ℂ) * log (lap θ (2 * Real.pi / m)), ?_, fun θ => ?_, ?_⟩
  · exact continuous_const.mul ((lap_cont _).clog fun θ => lap_slit θ h0 h1)
  · rw [Complex.exp_natCast_mul, Complex.exp_log (Complex.slitPlane_ne_zero (lap_slit θ h0 h1))]
  · have e0 : lap 0 (2 * Real.pi / m) = 1 := by simp [lap]
    have e1 : lap (Real.pi / 2) (2 * Real.pi / m) = exp ((2 * Real.pi / m : ℝ) * I) := by simp [lap]
    have hl : log (exp ((2 * Real.pi / m : ℝ) * I)) = (2 * Real.pi / m : ℝ) * I := by
      refine Complex.log_exp ?_ ?_ <;> simp only [Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, Complex.I_re,
        Complex.I_im] <;>
        linarith [Real.pi_pos]
    have hmc : (m : ℂ) ≠ 0 := by exact_mod_cast hm'.ne'
    simp only [e0, e1, hl, Complex.log_one, mul_zero, sub_zero]
    push_cast
    field_simp

/-! ## Angles between columns -/

/-- The angle between two columns, in the real geometry of their space. -/
noncomputable def ang (x y : ι → ℂ) : ℝ := InnerProductGeometry.angle (WithLp.toLp 2 x : EuclideanSpace ℂ ι)
    (WithLp.toLp 2 y)

/-- The real part of two columns' product. -/
noncomputable def dot (x y : ι → ℂ) : ℝ := (star x ⬝ᵥ y).re

omit [DecidableEq ι] in
theorem dot_inner (x y : ι → ℂ) : inner ℝ (WithLp.toLp 2 x : EuclideanSpace ℂ ι) (WithLp.toLp 2 y) = dot x y := by
  rw [dot, dotProduct, Complex.re_sum, PiLp.inner_apply]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Complex.inner, Pi.star_apply, RCLike.star_def, mul_comm]

omit [DecidableEq ι] in
theorem dot_self (x : ι → ℂ) : dot x x = ‖(WithLp.toLp 2 x : EuclideanSpace ℂ ι)‖ ^ 2 := by
  rw [← dot_inner, real_inner_self_eq_norm_sq]

omit [DecidableEq ι] in
theorem ang_eq (x y : ι → ℂ) : ang x y = Real.arccos (dot x y / (Real.sqrt (dot x x) * Real.sqrt (dot y y))) := by
  rw [ang, InnerProductGeometry.angle, dot_inner, dot_self, dot_self, Real.sqrt_sq (norm_nonneg _),
    Real.sqrt_sq (norm_nonneg _)]

omit [DecidableEq ι] in
theorem ang_tri (x y z : ι → ℂ) : ang x z ≤ ang x y + ang y z := InnerProductGeometry.angle_le_angle_add_angle _ _ _

theorem dot_unit {A : Matrix ι ι ℂ} (hA : Aᴴ * A = 1) (x y : ι → ℂ) : dot (A *ᵥ x) (A *ᵥ y) = dot x y := by
  rw [dot, Matrix.star_mulVec, Matrix.dotProduct_mulVec, Matrix.vecMul_vecMul, hA, Matrix.vecMul_one, dot]

theorem ang_unit {A : Matrix ι ι ℂ} (hA : Aᴴ * A = 1) (x y : ι → ℂ) : ang (A *ᵥ x) (A *ᵥ y) = ang x y := by
  rw [ang_eq, ang_eq, dot_unit hA, dot_unit hA, dot_unit hA]

omit [DecidableEq ι] in
theorem dot_pos {x : ι → ℂ} (hx : x ≠ 0) : 0 < dot x x := by
  rw [dot_self]
  have : (WithLp.toLp 2 x : EuclideanSpace ℂ ι) ≠ 0 := fun h => hx (by simpa using h)
  positivity

/-! ## A pulse moves a column by no more than its own angle -/

/-- A read's pulse: `exp(-i H)`. -/
noncomputable def pulse (H : Matrix ι ι ℂ) : Matrix ι ι ℂ := NormedSpace.exp (-(I • H))

theorem pulse_zero : pulse (0 : Matrix ι ι ℂ) = 1 := by rw [pulse, smul_zero, neg_zero, NormedSpace.exp_zero]

theorem pulse_unit {H : Matrix ι ι ℂ} (hH : H.IsHermitian) : (pulse H)ᴴ * pulse H = 1 := by
  let _ : NormedAlgebra ℚ (Matrix ι ι ℂ) := NormedAlgebra.restrictScalars ℚ ℂ _
  have h : -(I • H) ∈ skewAdjoint (Matrix ι ι ℂ) := by
    rw [skewAdjoint.mem_iff, star_neg, star_smul, Matrix.star_eq_conjTranspose, hH.eq]
    simp
  exact (Unitary.mem_iff.mp (NormedSpace.exp_mem_unitary_of_mem_skewAdjoint h)).1

theorem dot_phases (e : ι → ℝ) (y : ι → ℂ) :
    dot (Matrix.diagonal (fun j => exp (-(I * e j))) *ᵥ y) y = ∑ j, Real.cos (e j) * ‖y j‖ ^ 2 := by
  rw [dot, dotProduct, Complex.re_sum]
  refine Finset.sum_congr rfl fun j _ => ?_
  have h : (starRingEnd ℂ) (exp (-(I * e j))) = exp ((e j : ℝ) * I) := by
    rw [← Complex.exp_conj]; congr 1; simp [mul_comm]
  have h2 : (starRingEnd ℂ) (y j) * y j = ((‖y j‖ ^ 2 : ℝ) : ℂ) := by
    rw [mul_comm, Complex.mul_conj, Complex.normSq_eq_norm_sq]
  rw [Pi.star_apply, Matrix.mulVec_diagonal, RCLike.star_def, map_mul, h, mul_assoc, h2, Complex.re_mul_ofReal,
    Complex.exp_ofReal_mul_I_re]

omit [DecidableEq ι] in
theorem dot_norms (y : ι → ℂ) : dot y y = ∑ j, ‖y j‖ ^ 2 := by
  rw [dot, dotProduct, Complex.re_sum]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Pi.star_apply, RCLike.star_def, mul_comm, Complex.mul_conj, Complex.ofReal_re, Complex.normSq_eq_norm_sq]

/-- Phases no larger than `N` move a column by no more than `N`. -/
theorem ang_phases (e : ι → ℝ) {N : ℝ} (hN : ∀ j, |e j| ≤ N) (h0 : 0 ≤ N) {y : ι → ℂ} (hy : y ≠ 0) :
    ang (Matrix.diagonal (fun j => exp (-(I * e j))) *ᵥ y) y ≤ N := by
  by_cases hp : Real.pi ≤ N
  · exact (InnerProductGeometry.angle_le_pi _ _).trans hp
  have hp' : N ≤ Real.pi := (not_le.mp hp).le
  set D := Matrix.diagonal (fun j => exp (-(I * (e j : ℂ)))) with hD
  have hu : Dᴴ * D = 1 := by
    rw [hD, Matrix.diagonal_conjTranspose, Matrix.diagonal_mul_diagonal, ← Matrix.diagonal_one]
    congr 1
    funext j
    rw [Pi.star_apply, RCLike.star_def, ← Complex.exp_conj, ← Complex.exp_add]
    simp
  have hpos := dot_pos hy
  rw [ang_eq, dot_unit hu, Real.mul_self_sqrt hpos.le, hD, dot_phases]
  have hc : Real.cos N ≤ (∑ j, Real.cos (e j) * ‖y j‖ ^ 2) / dot y y := by
    rw [le_div_iff₀ hpos, dot_norms, Finset.mul_sum]
    refine Finset.sum_le_sum fun j _ => mul_le_mul_of_nonneg_right ?_ (by positivity)
    rw [← Real.cos_abs (e j)]
    exact Real.cos_le_cos_of_nonneg_of_le_pi (abs_nonneg _) hp' (hN j)
  calc Real.arccos ((∑ j, Real.cos (e j) * ‖y j‖ ^ 2) / dot y y) ≤ Real.arccos (Real.cos N) :=
      Real.arccos_le_arccos hc
    _ = N := Real.arccos_cos h0 hp'

/-- **A pulse moves a column by no more than its own size.** -/
theorem ang_pulse {H : Matrix ι ι ℂ} (hH : H.IsHermitian) {x : ι → ℂ} (hx : x ≠ 0) : ang (pulse H *ᵥ x) x ≤ ‖H‖ := by
  set U : Matrix ι ι ℂ := (hH.eigenvectorUnitary : Matrix ι ι ℂ) with hU
  have hU1 : Uᴴ * U = 1 := (Unitary.mem_iff.mp hH.eigenvectorUnitary.2).1
  have hU2 : U * Uᴴ = 1 := (Unitary.mem_iff.mp hH.eigenvectorUnitary.2).2
  have hs : H = U * Matrix.diagonal (fun j => (hH.eigenvalues j : ℂ)) * Uᴴ := by
    have := hH.spectral_theorem
    rw [Unitary.conjStarAlgAut_apply] at this
    exact this
  have hinv : U⁻¹ = Uᴴ := Matrix.inv_eq_right_inv hU2
  have hp : pulse H = U * Matrix.diagonal (fun j => exp (-(I * (hH.eigenvalues j : ℂ)))) * Uᴴ := by
    have e : -(I • H) = U * Matrix.diagonal (fun j => -(I * (hH.eigenvalues j : ℂ))) * U⁻¹ := by
      conv_lhs => rw [hs]
      rw [hinv, ← Matrix.smul_mul, ← Matrix.mul_smul, ← Matrix.diagonal_smul, ← Matrix.neg_mul, ← Matrix.mul_neg,
        Matrix.diagonal_neg]
      rfl
    rw [pulse, e, Matrix.exp_conj _ _ (IsUnit.of_mul_eq_one _ hU2), Matrix.exp_diagonal, hinv]
    congr 2
    congr 1
    funext j
    rw [Pi.coe_exp, Complex.exp_eq_exp_ℂ]
  have hy : Uᴴ *ᵥ x ≠ 0 := fun h =>
    hx (by rw [← Matrix.one_mulVec x, ← hU2, ← Matrix.mulVec_mulVec, h, Matrix.mulVec_zero])
  have hb : ∀ j, |hH.eigenvalues j| ≤ ‖H‖ := fun j => by
    have : Nonempty ι := ⟨j⟩
    exact spectrum.norm_le_norm_of_mem (hH.eigenvalues_mem_spectrum_real j)
  have h := ang_phases hH.eigenvalues hb (norm_nonneg H) hy
  rw [← ang_unit hU1, Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, hU2, Matrix.one_mulVec,
    ← hp] at h
  exact h

/-! ## Hops with a pulse between -/

variable {σ : Type*}

/-- The hops of a list, the newest on the left. -/
def hops (hop : σ → Matrix ι ι ℂ) : List σ → Matrix ι ι ℂ
  | [] => 1
  | s :: l => hops hop l * hop s

/-- The same hops with a pulse before the first, between every two and after the last. -/
noncomputable def driven (hop : σ → Matrix ι ι ℂ) (H : ℕ → Matrix ι ι ℂ) : ℕ → List σ → Matrix ι ι ℂ
  | j, [] => pulse (H j)
  | j, s :: l => driven hop H (j + 1) l * hop s * pulse (H j)

theorem unit_mul {A B : Matrix ι ι ℂ} (hA : Aᴴ * A = 1) (hB : Bᴴ * B = 1) : (A * B)ᴴ * (A * B) = 1 := by
  rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc Aᴴ, hA, Matrix.one_mul, hB]

theorem hops_unit {hop : σ → Matrix ι ι ℂ} (hu : ∀ s, (hop s)ᴴ * hop s = 1) : ∀ l, (hops hop l)ᴴ * hops hop l = 1
  | [] => by simp [hops]
  | s :: l => unit_mul (hops_unit hu l) (hu s)

theorem driven_unit {hop : σ → Matrix ι ι ℂ} (hu : ∀ s, (hop s)ᴴ * hop s = 1) {H : ℕ → Matrix ι ι ℂ}
    (hH : ∀ j, (H j).IsHermitian) : ∀ l j, (driven hop H j l)ᴴ * driven hop H j l = 1
  | [], j => pulse_unit (hH j)
  | s :: l, j => unit_mul (unit_mul (driven_unit hu hH l (j + 1)) (hu s)) (pulse_unit (hH j))

theorem unit_ne {A : Matrix ι ι ℂ} (hA : Aᴴ * A = 1) {x : ι → ℂ} (hx : x ≠ 0) : A *ᵥ x ≠ 0 := fun h =>
  hx (by rw [← Matrix.one_mulVec x, ← hA, ← Matrix.mulVec_mulVec, h, Matrix.mulVec_zero])

/-- **The driven walk carries a column no further from where the free walk carries it than the pulses' sizes added
up.** -/
theorem ang_driven {hop : σ → Matrix ι ι ℂ} (hu : ∀ s, (hop s)ᴴ * hop s = 1) {H : ℕ → Matrix ι ι ℂ}
    (hH : ∀ j, (H j).IsHermitian) :
    ∀ (l : List σ) (j : ℕ) {x : ι → ℂ}, x ≠ 0 →
      ang (driven hop H j l *ᵥ x) (hops hop l *ᵥ x) ≤ ∑ i ∈ Finset.range (l.length + 1), ‖H (j + i)‖
  | [], j, x, hx => by simpa [driven, hops] using ang_pulse (hH j) hx
  | s :: l, j, x, hx => by
    set u := hop s *ᵥ (pulse (H j) *ᵥ x) with hu'
    have hne : u ≠ 0 := unit_ne (hu s) (unit_ne (pulse_unit (hH j)) hx)
    have h1 := ang_driven hu hH l (j + 1) hne
    have h2 : ang (hops hop l *ᵥ u) (hops hop l *ᵥ (hop s *ᵥ x)) ≤ ‖H j‖ := by
      rw [ang_unit (hops_unit hu l), hu', ang_unit (hu s)]
      exact ang_pulse (hH j) hx
    have e1 : driven hop H j (s :: l) *ᵥ x = driven hop H (j + 1) l *ᵥ u := by
      rw [hu', Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, driven]
    have e2 : hops hop (s :: l) *ᵥ x = hops hop l *ᵥ (hop s *ᵥ x) := by rw [Matrix.mulVec_mulVec, hops]
    rw [e1, e2, List.length_cons, Finset.sum_range_succ']
    refine (ang_tri _ (hops hop l *ᵥ u) _).trans (add_le_add (h1.trans (le_of_eq ?_)) (by simpa using h2))
    exact Finset.sum_congr rfl fun i _ => by rw [show j + 1 + i = j + (i + 1) by ring]

/-! ## What stands still under the driven walk -/

/-- The free walk's half trace, read on a column. -/
theorem dot_half {V : Matrix ι ι ℂ} {a : ℝ} (hV : V + Vᴴ = ((2 * a : ℝ) : ℂ) • (1 : Matrix ι ι ℂ)) (x : ι → ℂ) :
    dot x (V *ᵥ x) = a * dot x x := by
  have h1 : star x ⬝ᵥ (Vᴴ *ᵥ x) = star (star x ⬝ᵥ (V *ᵥ x)) := by
    rw [← Matrix.star_dotProduct, Matrix.star_mulVec, ← Matrix.dotProduct_mulVec]
  have h2 : star x ⬝ᵥ (V *ᵥ x) + star x ⬝ᵥ (Vᴴ *ᵥ x) = ((2 * a : ℝ) : ℂ) * (star x ⬝ᵥ x) := by
    rw [← dotProduct_add, ← Matrix.add_mulVec, hV, Matrix.smul_mulVec, Matrix.one_mulVec, dotProduct_smul,
      smul_eq_mul]
  have h3 := congrArg Complex.re h2
  rw [h1, Complex.add_re, RCLike.star_def, Complex.conj_re, Complex.re_ofReal_mul] at h3
  rw [dot, dot]
  linarith

/-- **No column stands still, or only turns its sign, where the half trace is far enough from one.** -/
theorem none_still {V T : Matrix ι ι ℂ} {a α : ℝ} (hV : V + Vᴴ = ((2 * a : ℝ) : ℂ) • (1 : Matrix ι ι ℂ))
    (hu : Vᴴ * V = 1) (hα : α ≤ Real.pi) {x : ι → ℂ} (hx : x ≠ 0) (hT : ang (T *ᵥ x) (V *ᵥ x) ≤ α) :
    (T *ᵥ x = x → Real.cos α ≤ a) ∧ (T *ᵥ x = -x → Real.cos α ≤ -a) := by
  have hpos := dot_pos hx
  have h0 : 0 ≤ ang (T *ᵥ x) (V *ᵥ x) := InnerProductGeometry.angle_nonneg _ _
  have hc := Real.cos_le_cos_of_nonneg_of_le_pi h0 hα hT
  have key : ∀ ε : ℝ, ε ^ 2 = 1 → T *ᵥ x = (ε : ℂ) • x → Real.cos α ≤ ε * a := by
    intro ε hε h
    have e1 : dot ((ε : ℂ) • x) (V *ᵥ x) = ε * (a * dot x x) := by
      rw [← dot_half hV x, dot, dot, star_smul, smul_dotProduct, smul_eq_mul, RCLike.star_def, Complex.conj_ofReal,
        Complex.re_ofReal_mul]
    have e2 : dot ((ε : ℂ) • x) ((ε : ℂ) • x) = dot x x := by
      rw [dot, dot, star_smul, smul_dotProduct, dotProduct_smul, smul_eq_mul, smul_eq_mul, RCLike.star_def,
        Complex.conj_ofReal, ← mul_assoc, ← Complex.ofReal_mul, ← pow_two, hε, Complex.ofReal_one, one_mul]
    have hb : ang (T *ᵥ x) (V *ᵥ x) = Real.arccos (ε * a) := by
      rw [h, ang_eq, e1, e2, dot_unit hu, Real.mul_self_sqrt hpos.le]
      congr 1
      field_simp
    have habs : |ε * a| ≤ 1 := by
      have hi := abs_real_inner_div_norm_mul_norm_le_one (WithLp.toLp 2 ((ε : ℂ) • x) : EuclideanSpace ℂ ι)
        (WithLp.toLp 2 (V *ᵥ x))
      rw [dot_inner, e1, ← Real.sqrt_sq (norm_nonneg (WithLp.toLp 2 ((ε : ℂ) • x) : EuclideanSpace ℂ ι)),
        ← Real.sqrt_sq (norm_nonneg (WithLp.toLp 2 (V *ᵥ x) : EuclideanSpace ℂ ι)), ← dot_self, ← dot_self, e2,
        dot_unit hu, Real.mul_self_sqrt hpos.le, show ε * (a * dot x x) / dot x x = ε * a by field_simp] at hi
      exact hi
    rw [hb, Real.cos_arccos (abs_le.mp habs).1 (abs_le.mp habs).2] at hc
    exact hc
  constructor
  · intro h; simpa using key 1 (by norm_num) (by simpa using h)
  · intro h; simpa using key (-1) (by norm_num) (by simpa using h)

/-! ## The spin along three numbers, and the gap of a walk -/

/-- The spin along three numbers. -/
noncomputable def along (c : Fin 3 → ℝ) : Matrix (Fin 2) (Fin 2) ℂ :=
  !![(c 2 : ℂ), (c 0 : ℂ) - I * c 1; (c 0 : ℂ) + I * c 1, -(c 2 : ℂ)]

theorem along_herm (c : Fin 3 → ℝ) : (along c).IsHermitian := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [along, Complex.conj_ofReal]
  ring

theorem along_sq (c : Fin 3 → ℝ) : along c * along c = ((∑ a, c a ^ 2 : ℝ) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [along, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_three] <;> ring_nf <;>
    simp only [Complex.I_sq] <;> ring

theorem along_mix (s t : ℝ) (c d : Fin 3 → ℝ) :
    along (fun a => s * c a + t * d a) = (s : ℂ) • along c + (t : ℂ) • along d := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [along] <;> ring

/-- The part of a walk that turns: `(U - U*) / 2i`, with its sign changed. Zero on a column that stands still or only
turns its sign. -/
noncomputable def gap (T : Matrix ι ι ℂ) : Matrix ι ι ℂ := (I / 2) • (T - Tᴴ)

omit [Fintype ι] [DecidableEq ι] in
theorem gap_herm (T : Matrix ι ι ℂ) : (gap T).IsHermitian := by
  rw [Matrix.IsHermitian, gap, Matrix.conjTranspose_smul, Matrix.conjTranspose_sub,
    Matrix.conjTranspose_conjTranspose]
  have : star (I / 2) = -(I / 2) := by rw [RCLike.star_def, map_div₀, Complex.conj_I, map_ofNat]; ring
  rw [this, neg_smul, ← smul_neg, neg_sub]

theorem unit_of_kernel {M : Matrix ι ι ℂ} (h : ∀ x, M *ᵥ x = 0 → x = 0) : IsUnit M := by
  rw [Matrix.isUnit_iff_isUnit_det, isUnit_iff_ne_zero]
  intro hd
  obtain ⟨x, hx, h0⟩ := Matrix.exists_mulVec_eq_zero_iff.mpr hd
  exact hx (h x h0)

/-- **Where no column stands still or only turns its sign, the gap is open.** -/
theorem gap_unit {T : Matrix ι ι ℂ} (hT : Tᴴ * T = 1) (h : ∀ x, x ≠ 0 → T *ᵥ x ≠ x ∧ T *ᵥ x ≠ -x) :
    IsUnit (gap T) := by
  refine unit_of_kernel fun x hx => ?_
  by_contra hne
  have hT' : T * Tᴴ = 1 := mul_eq_one_comm.mp hT
  have h1 : T *ᵥ x = Tᴴ *ᵥ x := by
    rw [gap, Matrix.smul_mulVec, smul_eq_zero] at hx
    rcases hx with hx | hx
    · exact absurd hx (by simp)
    · rwa [Matrix.sub_mulVec, sub_eq_zero] at hx
  have h2 : T *ᵥ (T *ᵥ x) = x := by rw [h1, Matrix.mulVec_mulVec, hT', Matrix.one_mulVec]
  by_cases hy : T *ᵥ x + x = 0
  · exact (h x hne).2 (eq_neg_of_add_eq_zero_left hy)
  · exact (h _ hy).1 (by rw [Matrix.mulVec_add, h2, add_comm])

theorem along_copies_unit {c : Fin 3 → ℝ} (hc : ∑ a, c a ^ 2 ≠ 0) : IsUnit (along c ⊗ₖ (1 : Matrix κ κ ℂ)) := by
  refine unit_of_kernel fun x hx => ?_
  have h : (along c ⊗ₖ (1 : Matrix κ κ ℂ)) * (along c ⊗ₖ (1 : Matrix κ κ ℂ)) = ((∑ a, c a ^ 2 : ℝ) : ℂ) • 1 := by
    rw [← Matrix.mul_kronecker_mul, along_sq, Matrix.one_mul, Matrix.smul_kronecker, Matrix.one_kronecker_one]
  have h2 : ((∑ a, c a ^ 2 : ℝ) : ℂ) • x = 0 := by
    rw [← Matrix.one_mulVec x, ← Matrix.smul_mulVec, ← h, ← Matrix.mulVec_mulVec, hx, Matrix.mulVec_zero]
  exact (smul_eq_zero.mp h2).resolve_left (by exact_mod_cast hc)

/-! ## The sphere of wave numbers -/

/-- The direction `(sin 2θ cos φ, sin 2θ sin φ, cos 2θ)`. -/
noncomputable def way (θ φ : ℝ) : Fin 3 → ℝ :=
  ![Real.sin (2 * θ) * Real.cos φ, Real.sin (2 * θ) * Real.sin φ, Real.cos (2 * θ)]

theorem way_len (θ φ : ℝ) : ∑ a, way θ φ a ^ 2 = 1 := by
  simp only [way, Fin.sum_univ_three, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
    Matrix.head_cons, Matrix.tail_cons]
  linear_combination Real.sin (2 * θ) ^ 2 * Real.sin_sq_add_cos_sq φ + Real.sin_sq_add_cos_sq (2 * θ)

theorem way_cont : Continuous fun z : ℝ × ℝ => way z.1 z.2 := by
  refine continuous_pi fun a => ?_
  fin_cases a <;> simp only [way] <;> simp <;> fun_prop

/-- On the sphere the projector above zero is the spin's own line. -/
theorem along_way (θ φ : ℝ) : (1 / 2 : ℝ) • (1 + along (way θ φ)) = rayTo θ φ φ := by
  have hs : Real.sin (2 * θ) = 2 * Real.sin θ * Real.cos θ := Real.sin_two_mul θ
  have hc : Real.cos (2 * θ) = 2 * (Real.cos θ * Real.cos θ) - 1 := by rw [Real.cos_two_mul]; ring
  have hp := Real.sin_sq_add_cos_sq θ
  have he : exp (φ * I) = (Real.cos φ : ℂ) + (Real.sin φ : ℂ) * I := by
    rw [Complex.exp_mul_I, Complex.ofReal_cos, Complex.ofReal_sin]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp only [along, way, rayTo, ray, he, hs, hc, vecMulVec_apply, Matrix.smul_apply, Matrix.add_apply,
      Matrix.one_apply, Pi.star_apply, Fin.zero_eta, Fin.mk_one, Fin.isValue, Matrix.of_apply, Matrix.cons_val',
      Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two, Matrix.cons_val_fin_one, Matrix.head_cons,
      Matrix.tail_cons, RCLike.star_def] <;>
    apply Complex.ext <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin] <;>
    first
      | ring1
      | linear_combination (-1 : ℝ) * hp - Real.sin θ ^ 2 * Real.sin_sq_add_cos_sq φ

/-! ## The core: a walk of one hand has a wave that stands still -/

/-- The closed ball of wave numbers, `|k| ≤ 1/2`. -/
def ball : Set (Fin 3 → ℝ) := {k | ∑ a, k a ^ 2 ≤ 1 / 4}

/-- The wave number at stage `r`: out from the origin up to stage 1, on the sphere after. -/
noncomputable def place (z : ℝ × ℝ × ℝ) : Fin 3 → ℝ := fun a => held 1 z.1 / 2 * way z.2.1 z.2.2 a

theorem place_len (z : ℝ × ℝ × ℝ) : ∑ a, place z a ^ 2 = held 1 z.1 ^ 2 / 4 := by
  have h := way_len z.2.1 z.2.2
  simp only [place, mul_pow, ← Finset.mul_sum, h]
  ring

theorem place_ball (z : ℝ × ℝ × ℝ) : place z ∈ ball := by
  have h := held_mem (zero_le_one' ℝ) z.1
  show ∑ a, place z a ^ 2 ≤ 1 / 4
  rw [place_len]
  nlinarith [h.1, h.2]

theorem place_cont : Continuous place := by
  have h1 := held_cont 1
  have h2 := way_cont
  refine continuous_pi fun a => ?_
  have h3 : Continuous fun z : ℝ × ℝ × ℝ => way z.2.1 z.2.2 a :=
      (continuous_apply a).comp (h2.comp (by fun_prop : Continuous fun z : ℝ × ℝ × ℝ => (z.2.1, z.2.2)))
  exact ((h1.comp continuous_fst).div_const 2).mul h3

/-- The pulses' share at stage `r`: whole up to stage 1, gone at stage 2. -/
noncomputable def share (r : ℝ) : ℝ := 1 - held 1 (r - 1)

theorem share_mem (r : ℝ) : share r ∈ Icc (0 : ℝ) 1 := by
  have h := held_mem (zero_le_one' ℝ) (r - 1)
  constructor <;> unfold share <;> linarith [h.1, h.2]

theorem share_cont : Continuous share := by
  have h := held_cont 1
  unfold share; fun_prop

theorem held_low {R x : ℝ} (hR : 0 ≤ R) (hx : x ≤ 0) : held R x = 0 := by rw
    [held, min_eq_left (hx.trans hR), max_eq_left hx]
theorem held_high {R x : ℝ} (hR : 0 ≤ R) (hx : R ≤ x) : held R x = R := by rw [held, min_eq_right hx, max_eq_right hR]

/-- **The core.** A walk `T (k, t)` on any number of copies of a spin, continuous in the wave number and in the share
`t` of its pulses. On the sphere `|k| = 1/2` no column stands still or only turns its sign, at any share; inside the
ball no column only turns its sign; and on the sphere, with the pulses off, the walk turns every spin about an axis
that points outward. Then a column stands still at some wave number inside the ball. -/
theorem core [Nonempty κ] (T : (Fin 3 → ℝ) × ℝ → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hT : ContinuousOn T (ball ×ˢ Icc (0 : ℝ) 1)) (hu : ∀ k ∈ ball, ∀ t ∈ Icc (0 : ℝ) 1, (T (k, t))ᴴ * T (k, t) = 1)
    (hs : ∀ k, ∑ a, k a ^ 2 = 1 / 4 → ∀ t ∈ Icc (0 : ℝ) 1, ∀ x, x ≠ 0 → T (k, t) *ᵥ x ≠ x ∧ T (k, t) *ᵥ x ≠ -x)
    (hm : ∀ k ∈ ball, ∀ x, x ≠ 0 → T (k, 1) *ᵥ x ≠ -x) (c : (Fin 3 → ℝ) → Fin 3 → ℝ)
    (hc : ∀ k, ∑ a, k a ^ 2 = 1 / 4 → gap (T (k, 0)) = along (c k) ⊗ₖ (1 : Matrix κ κ ℂ) ∧ 0 < ∑ a, c k a * k a) :
    ∃ k, ∑ a, k a ^ 2 < 1 / 4 ∧ ∃ x, x ≠ 0 ∧ T (k, 1) *ᵥ x = x := by
  by_contra hne
  push Not at hne
  have hin : ∀ k ∈ ball, ∀ x, x ≠ 0 → T (k, 1) *ᵥ x ≠ x ∧ T (k, 1) *ᵥ x ≠ -x := fun k hk x hx => by
    rcases lt_or_eq_of_le (show ∑ a, k a ^ 2 ≤ 1 / 4 from hk) with h | h
    · exact ⟨hne k h x hx, hm k hk x hx⟩
    · exact hs k h 1 ⟨zero_le_one, le_refl _⟩ x hx
  have h01 := zero_le_one' ℝ
  -- the family of gaps
  let u : ℝ → ℝ := fun r => held 1 (r - 2)
  have hucont : Continuous u := by have h := held_cont 1; fun_prop
  let G : ℝ × ℝ × ℝ → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ := fun z =>
    ((1 - u z.1 : ℝ) : ℂ) • gap (T (place z,
      share z.1)) + ((u z.1 : ℝ) : ℂ) • (along (way z.2.1 z.2.2) ⊗ₖ (1 : Matrix κ κ ℂ))
  have hTc : Continuous fun z : ℝ × ℝ × ℝ => T (place z, share z.1) :=
    hT.comp_continuous (place_cont.prodMk (share_cont.comp continuous_fst)) fun z => ⟨place_ball z, share_mem z.1⟩
  have hAc : Continuous fun z : ℝ × ℝ × ℝ => along (way z.2.1 z.2.2) ⊗ₖ (1 : Matrix κ κ ℂ) := by
    have h : ∀ a, Continuous fun z : ℝ × ℝ × ℝ => way z.2.1 z.2.2 a := fun a =>
      (continuous_apply a).comp (way_cont.comp (by fun_prop : Continuous fun z : ℝ × ℝ × ℝ => (z.2.1, z.2.2)))
    have h0 := h 0; have h1 := h 1; have h2 := h 2
    refine continuous_matrix fun i j => ?_
    simp only [Matrix.kroneckerMap_apply]
    refine Continuous.mul ?_ continuous_const
    obtain ⟨i, i'⟩ := i; obtain ⟨j, j'⟩ := j
    fin_cases i <;> fin_cases j <;> simp only [along] <;> simp <;> fun_prop
  have hGc : Continuous G := by
    have h1 : Continuous fun z : ℝ × ℝ × ℝ => ((u z.1 : ℝ) : ℂ) :=
        Complex.continuous_ofReal.comp (hucont.comp continuous_fst)
    have h2 : Continuous fun z : ℝ × ℝ × ℝ => ((1 - u z.1 : ℝ) : ℂ) :=
      Complex.continuous_ofReal.comp (continuous_const.sub (hucont.comp continuous_fst))
    exact (h2.smul ((hTc.sub hTc.matrix_conjTranspose).const_smul (I / 2))).add (h1.smul hAc)
  have hGh : ∀ z, (G z).IsHermitian := fun z => by
    refine Matrix.IsHermitian.add ?_ ?_
    · rw [Matrix.IsHermitian, Matrix.conjTranspose_smul, (gap_herm _).eq, RCLike.star_def, Complex.conj_ofReal]
    · rw [Matrix.IsHermitian, Matrix.conjTranspose_smul, Matrix.conjTranspose_kronecker, (along_herm _).eq,
        Matrix.conjTranspose_one, RCLike.star_def, Complex.conj_ofReal]
  -- the last stage's gap in closed form
  have hlast : ∀ z : ℝ × ℝ × ℝ, 2 ≤ z.1 → G z =
      along (fun a => (1 - u z.1) * c (place z) a + u z.1 * way z.2.1 z.2.2 a) ⊗ₖ (1 : Matrix κ κ ℂ) := fun z hz => by
    have h1 : held 1 z.1 = 1 := held_high h01 (by linarith)
    have h2 : share z.1 = 0 := by rw [share, held_high h01 (by linarith), sub_self]
    have hk : ∑ a, place z a ^ 2 = 1 / 4 := by rw [place_len, h1]; norm_num
    simp only [G]
    rw [h2, (hc _ hk).1, along_mix, Matrix.add_kronecker, Matrix.smul_kronecker, Matrix.smul_kronecker]
  have hGu : ∀ z, IsUnit (G z) := fun z => by
    have hk := place_ball z
    rcases le_total z.1 2 with hz | hz
    · have hu0 : u z.1 = 0 := held_low h01 (by linarith)
      have hG : G z = gap (T (place z, share z.1)) := by simp only [G, hu0]; simp
      rw [hG]
      refine gap_unit (hu _ hk _ (share_mem _)) ?_
      rcases le_total z.1 1 with hz1 | hz1
      · have h2 : share z.1 = 1 := by rw [share, held_low h01 (by linarith), sub_zero]
        rw [h2]; exact hin _ hk
      · exact hs _ (by rw [place_len, held_high h01 hz1]; norm_num) _ (share_mem _)
    · rw [hlast z hz]
      refine along_copies_unit (ne_of_gt ?_)
      have h1 : held 1 z.1 = 1 := held_high h01 (by linarith)
      have hk2 : ∑ a, place z a ^ 2 = 1 / 4 := by rw [place_len, h1]; norm_num
      have hpos := (hc _ hk2).2
      have hum := held_mem h01 (z.1 - 2)
      -- the mixed axis still points outward
      have hway : ∀ a, way z.2.1 z.2.2 a = 2 * place z a := fun a => by simp only [place, h1]; ring
      have hout : 0 < ∑ a, ((1 - u z.1) * c (place z) a + u z.1 * way z.2.1 z.2.2 a) * place z a := by
        have e : ∑ a, ((1 - u z.1) * c (place z) a + u z.1 * way z.2.1 z.2.2 a) * place z a =
            (1 - u z.1) * (∑ a, c (place z) a * place z a) + u z.1 * (1 / 2) := by
          have : ∑ a, ((1 - u z.1) * c (place z) a + u z.1 * way z.2.1 z.2.2 a) * place z a =
              (1 - u z.1) * (∑ a, c (place z) a * place z a) + 2 * u z.1 * ∑ a, place z a ^ 2 := by
            rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib]
            exact Finset.sum_congr rfl fun a _ => by rw [hway a]; ring
          rw [this, hk2]; ring
        rw [e]
        have h2 : 0 ≤ u z.1 := hum.1
        have h3 : u z.1 ≤ 1 := hum.2
        rcases h2.eq_or_lt with h4 | h4
        · rw [← h4]; linarith
        · nlinarith [mul_nonneg (sub_nonneg.mpr h3) hpos.le]
      by_contra hzero
      have h0 : ∀ a, (1 - u z.1) * c (place z) a + u z.1 * way z.2.1 z.2.2 a = 0 := by
        have hle : ∑ a, ((1 - u z.1) * c (place z) a + u z.1 * way z.2.1 z.2.2 a) ^ 2 = 0 :=
          le_antisymm (not_lt.mp hzero) (Finset.sum_nonneg fun a _ => sq_nonneg _)
        intro a
        have h2 := (Finset.sum_eq_zero_iff_of_nonneg fun a _ => sq_nonneg _).mp hle a (Finset.mem_univ a)
        exact (pow_eq_zero_iff two_ne_zero).mp h2
      rw [Finset.sum_eq_zero (fun a _ => by rw [h0 a, zero_mul])] at hout
      exact lt_irrefl _ hout
  -- the projectors above zero, and how fine the circle has to be cut
  let U : ℝ × ℝ × ℝ → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ := fun z => upper (G z)
  have hUc : Continuous U := upper_cont G hGc hGh hGu
  have hcomp : IsCompact (Icc (0 : ℝ) 3 ×ˢ (Icc (0 : ℝ) (Real.pi / 2) ×ˢ Icc (0 : ℝ) (2 * Real.pi))) :=
    isCompact_Icc.prod (isCompact_Icc.prod isCompact_Icc)
  obtain ⟨δ, hδ, hclose⟩ :=
      Metric.uniformContinuousOn_iff.mp (hcomp.uniformContinuousOn_of_continuous hUc.continuousOn) 1 one_pos
  obtain ⟨n, hn⟩ := exists_nat_gt (2 * Real.pi / δ)
  set m := max n 3 with hmdef
  have hm3 : 3 ≤ m := le_max_right _ _
  have hm0 : (0 : ℝ) < m := by have : 0 < m := by omega
                               exact_mod_cast this
  have hstep : 2 * Real.pi / m < δ := by
    have h1 : (n : ℝ) ≤ m := by exact_mod_cast le_max_left n 3
    rw [div_lt_iff₀ hm0]
    have := (div_lt_iff₀ hδ).mp (hn.trans_le h1)
    linarith
  have hstep0 : 0 < 2 * Real.pi / m := by positivity
  let P : ℝ × ℝ → ℕ → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ := fun w j => U (w.1, w.2, (j : ℝ) * (2 * Real.pi / m))
  have hPc : ∀ j, Continuous fun w => P w j := fun j => hUc.comp (by fun_prop)
  have hchain : ∀ j, Continuous fun w => chain (P w) j := fun j => by
    induction j with
    | zero => exact hPc 0
    | succ j ih => exact ih.mul (hPc (j + 1))
  let F : ℝ × ℝ → ℂ := fun w => (1 - P w 0 + chain (P w) m).det
  have hFc : Continuous F := ((continuous_const.sub (hPc 0)).add (hchain m)).matrix_det
  have hway2 : ∀ θ, way θ (2 * Real.pi) = way θ 0 := fun θ => by simp [way]
  have hGφ : ∀ r θ φ ψ, way θ φ = way θ ψ → G (r, θ, φ) = G (r, θ, ψ) := fun r θ φ ψ h => by
    have hp : place (r, θ, φ) = place (r, θ, ψ) := by funext a; simp only [place, h]
    simp only [G, hp, h]
  have hturn : ∀ w, P w m = P w 0 := fun w => by
    have : (m : ℝ) * (2 * Real.pi / m) = 2 * Real.pi := by field_simp
    simp only [P, U, this, Nat.cast_zero, zero_mul]
    rw [hGφ w.1 w.2 _ _ (hway2 w.2)]
  have hidem : ∀ w j, P w j * P w j = P w j := fun w j => upper_sq (hGu _)
  have hF0 : ∀ r ∈ Icc (0 : ℝ) 3, ∀ θ ∈ Icc (0 : ℝ) (Real.pi / 2), F (r, θ) ≠ 0 := fun r hr θ hθ => by
    refine det_ne (P (r, θ)) m (fun j _ => hidem _ j) (fun j hj => ?_) (hturn _)
    have hj1 : ((j : ℝ) + 1) ≤ m := by exact_mod_cast hj
    have hin1 : (j : ℝ) * (2 * Real.pi / m) ∈ Icc (0 : ℝ) (2 * Real.pi) := by
      refine ⟨by positivity, ?_⟩
      rw [← mul_div_assoc, div_le_iff₀ hm0]; nlinarith [Real.pi_pos]
    have hin2 : ((j + 1 : ℕ) : ℝ) * (2 * Real.pi / m) ∈ Icc (0 : ℝ) (2 * Real.pi) := by
      refine ⟨by positivity, ?_⟩
      rw [← mul_div_assoc, div_le_iff₀ hm0]; push_cast; nlinarith [Real.pi_pos]
    have hd : dist ((r, θ, (j : ℝ) * (2 * Real.pi / m)) : ℝ × ℝ × ℝ) (r, θ,
      ((j + 1 : ℕ) : ℝ) * (2 * Real.pi / m)) < δ := by
      rw [Prod.dist_eq, Prod.dist_eq, dist_self, dist_self, max_eq_right (le_max_left _ _), max_eq_right dist_nonneg,
        Real.dist_eq]
      push_cast
      rw [show (j : ℝ) * (2 * Real.pi / m) - (j + 1) * (2 * Real.pi / m) = -(2 * Real.pi / m) by ring, abs_neg,
        abs_of_pos hstep0]
      exact hstep
    have := hclose _ ⟨hr, hθ, hin1⟩ _ ⟨hr, hθ, hin2⟩ hd
    rwa [dist_eq_norm] at this
  have hconst : ∀ w, (∀ j, P w j = P w 0) → F w = 1 := fun w h => by
    simp only [F]
    rw [chain_const (P w) (P w 0) h (hidem w 0) m, sub_add_cancel, Matrix.det_one]
  have hsame : ∀ r θ, (∀ φ, way θ φ = way θ 0) → F (r, θ) = 1 := fun r θ h => by
    refine hconst _ fun j => ?_
    simp only [P, U, Nat.cast_zero, zero_mul]
    rw [hGφ r θ _ _ (h _)]
  -- the closed line at the last stage
  obtain ⟨g, hgc, hgF, hgt⟩ := lap_log m (Fintype.card κ) hm3
  have hend : ∀ θ, F (3, θ) = lap θ (2 * Real.pi / m) ^ (m * Fintype.card κ) := fun θ => by
    have hP : P (3,
      θ) = fun j : ℕ => rayTo θ (j * (2 * Real.pi / m)) (j * (2 * Real.pi / m)) ⊗ₖ (1 : Matrix κ κ ℂ) := by
      funext j
      have hu1 : u 3 = 1 := held_high h01 (by norm_num)
      have hG3 : G (3, θ,
        (j : ℝ) * (2 * Real.pi / m)) = along (way θ (j * (2 * Real.pi / m))) ⊗ₖ (1 : Matrix κ κ ℂ) := by
        rw [hlast _ (by norm_num)]
        simp only [hu1, sub_self, zero_mul, one_mul, zero_add]
      simp only [P, U]
      rw [hG3, upper_of_sq_one, ← Matrix.one_kronecker_one, ← Matrix.add_kronecker, ← Matrix.smul_kronecker,
        along_way]
      · rw [Matrix.IsHermitian, Matrix.conjTranspose_kronecker, (along_herm _).eq, Matrix.conjTranspose_one]
      · rw [← Matrix.mul_kronecker_mul, along_sq, way_len, Matrix.one_mul, Complex.ofReal_one, one_smul,
          Matrix.one_kronecker_one]
    simp only [F]
    rw [hP]
    have h0 : ((0 : ℕ) : ℝ) * (2 * Real.pi / m) = 0 := by simp
    have := det_circle (κ := κ) θ m (by omega)
    beta_reduce
    rw [← this, h0]
  have hfin := ends_equal F hFc 3 (Real.pi / 2) (by norm_num) (by positivity) hF0
    (fun θ _ => by
      refine hconst _ fun j => ?_
      have hz : ∀ φ, G (0, θ, φ) = G (0, θ, 0) := fun φ => by
        have hp : ∀ ψ, place (0, θ, ψ) = 0 := fun ψ => by
          funext a; simp only [place, held_low h01 (le_refl (0 : ℝ))]; simp
        have hu0 : u 0 = 0 := held_low h01 (by norm_num)
        simp only [G, hp, hu0]; simp
      simp only [P, U, Nat.cast_zero, zero_mul]
      rw [hz])
    (fun r _ => hsame r 0 fun φ => by simp [way]) (fun r _ => hsame r _ fun φ => by
      have : 2 * (Real.pi / 2) = Real.pi := by ring
      simp [way, this])
    g hgc (fun θ _ => by rw [hgF, hend])
  rw [hfin, sub_self] at hgt
  have hcard : (Fintype.card κ : ℂ) ≠ 0 := by exact_mod_cast Fintype.card_ne_zero
  have h2pi : (2 * (Real.pi : ℂ) * I) ≠ 0 := Complex.two_pi_I_ne_zero
  exact (mul_ne_zero hcard h2pi) hgt.symm

/-! ## The beat's own numbers -/

open CIRISHolon.StraightLine CIRISHolon.HeldPatterns CIRISHolon.BeatTrace CIRISHolon.CornerRead

theorem mul_le_one' {a b : ℝ} (ha : a ≤ 1) (h0 : 0 ≤ b) (hb : b ≤ 1) : a * b ≤ 1 :=
    (mul_le_of_le_one_left h0 ha).trans hb

theorem sin_half {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) (a : Axis) : |Real.sin (k a)| ≤ 1 / 2 := by
  have h2 : k a ^ 2 ≤ 1 / 4 :=
      (Finset.single_le_sum (f := fun a => k a ^ 2) (fun i _ => sq_nonneg _) (Finset.mem_univ a)).trans h
  have h3 : Real.sin (k a) ^ 2 ≤ k a ^ 2 := Real.sin_sq_le_sq
  exact abs_le_of_sq_le_sq (show Real.sin (k a) ^ 2 ≤ (1 / 2) ^ 2 by norm_num; linarith) (by norm_num)

theorem tau_le {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) : |tau k| ≤ 1 / 8 := by
  rw [tau, Fin.prod_univ_three, abs_mul, abs_mul]
  calc |Real.sin (k 0)| * |Real.sin (k 1)| * |Real.sin (k 2)| ≤ 1 / 2 * (1 / 2) * (1 / 2) :=
        mul_le_mul (mul_le_mul (sin_half h 0) (sin_half h 1) (abs_nonneg _) (by norm_num)) (sin_half h 2)
          (abs_nonneg _) (by norm_num)
    _ = 1 / 8 := by norm_num

theorem cos_top {x : ℝ} (h : x ^ 2 ≤ 1 / 4) : Real.cos x ≤ 1 - 12 / 25 * x ^ 2 := by
  have hx : |x| ≤ 1 := by rw [abs_le]; constructor <;> nlinarith
  have hb := (abs_le.mp (Real.cos_bound hx)).2
  rw [show |x| ^ 4 = (x ^ 2) ^ 2 by rw [← sq_abs x]; ring] at hb
  nlinarith [sq_nonneg x]

theorem sin_low {x : ℝ} (h : x ^ 2 ≤ 1 / 4) : 15 / 16 * x ^ 2 ≤ Real.sin x * x := by
  have key : ∀ y : ℝ, 0 < y → y ^ 2 ≤ 1 / 4 → 15 / 16 * y ^ 2 ≤ Real.sin y * y := fun y h0 h1 => by
    have hy : y ≤ 1 := by nlinarith
    have hb := Real.sin_gt_sub_cube h0
    nlinarith [mul_pos h0 h0, mul_pos (mul_pos h0 h0) h0, mul_nonneg (mul_pos h0 h0).le (sub_nonneg.mpr h1)]
  rcases lt_trichotomy x 0 with hx | hx | hx
  · have := key (-x) (by linarith) (by simpa using h)
    rw [Real.sin_neg] at this
    nlinarith
  · simp [hx]
  · exact key x hx h

theorem sin_sq_top (x : ℝ) : Real.sin x ^ 2 ≤ x ^ 2 := Real.sin_sq_le_sq

/-- The frame's half trace inside the ball is at least seven eighths. -/
theorem gam_low {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) : 7 / 8 ≤ gam k := by
  rw [Fin.sum_univ_three] at h
  rw [gam, Fin.prod_univ_three]
  have h0 := Real.one_sub_sq_div_two_le_cos (x := k 0)
  have h1 := Real.one_sub_sq_div_two_le_cos (x := k 1)
  have h2 := Real.one_sub_sq_div_two_le_cos (x := k 2)
  have p0 := sq_nonneg (k 0); have p1 := sq_nonneg (k 1); have p2 := sq_nonneg (k 2)
  have a : (1 - k 0 ^ 2 / 2) * (1 - k 1 ^ 2 / 2) ≤ Real.cos (k 0) * Real.cos (k 1) :=
    mul_le_mul h0 h1 (by linarith) (by linarith)
  have b : (1 - k 0 ^ 2 / 2) * (1 - k 1 ^ 2 / 2) * (1 - k 2 ^ 2 / 2) ≤
      Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2) :=
    mul_le_mul a h2 (by linarith) (le_trans (mul_nonneg (by linarith) (by linarith)) a)
  nlinarith [mul_nonneg p0 p1, mul_nonneg p0 p2, mul_nonneg p1 p2, mul_nonneg (mul_nonneg p0 p1) p2]

theorem cos_each {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) (a : Axis) :
    7 / 8 ≤ Real.cos (k a) ∧ Real.cos (k a) ≤ 1 := by
  have h1 := Real.one_sub_sq_div_two_le_cos (x := k a)
  have h2 : k a ^ 2 ≤ ∑ a, k a ^ 2 :=
      Finset.single_le_sum (f := fun a => k a ^ 2) (fun i _ => sq_nonneg _) (Finset.mem_univ a)
  exact ⟨by linarith, Real.cos_le_one _⟩

/-- **Inside the ball the beat's half trace stays above zero.** -/
theorem half_low {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) : 1 / 100 ≤ (beatTurn k).re := by
  rw [beat_half_trace]
  have hg := gam_low h
  have c0 := cos_each h 0; have c1 := cos_each h 1; have c2 := cos_each h 2
  have hg1 : gam k ≤ 1 := by
    rw [gam, Fin.prod_univ_three]
    exact mul_le_one' (mul_le_one' c0.2 (by linarith [c1.1]) c1.2) (by linarith [c2.1]) c2.2
  have he : e1 k + e2 k ≤ 6 := by
    simp only [e2, e1, Fin.sum_univ_three]
    nlinarith [mul_le_one' c0.2 (by linarith [c1.1]) c1.2, mul_le_one' c0.2 (by linarith [c2.1]) c2.2,
      mul_le_one' c1.2 (by linarith [c2.1]) c2.2]
  have ht : -(1 / 8) ≤ tau k := (abs_le.mp (tau_le h)).1
  have h1 : gam k * (1 - gam k) * (e1 k + e2 k) ≤ gam k * (1 - gam k) * 6 :=
    mul_le_mul_of_nonneg_left he (mul_nonneg (by linarith) (by linarith))
  have h2 : -(1 / 8) * (1 - gam k) ^ 2 ≤ tau k * (1 - gam k) ^ 2 := mul_le_mul_of_nonneg_right ht (sq_nonneg _)
  rw [halfTrace]
  nlinarith [mul_nonneg (sub_nonneg.mpr hg) (sub_nonneg.mpr hg),
    mul_nonneg (mul_nonneg (sub_nonneg.mpr hg) (sub_nonneg.mpr hg)) (by linarith : (0 : ℝ) ≤ gam k)]

/-- **On the sphere the beat's half trace is small.** -/
theorem half_top {k : Axis → ℝ} (h : ∑ a, k a ^ 2 = 1 / 4) : (beatTurn k).re ≤ 9 / 50 := by
  rw [beat_half_trace]
  have hg := gam_low h.le
  have c0 := cos_each h.le 0; have c1 := cos_each h.le 1; have c2 := cos_each h.le 2
  have hs := h
  rw [Fin.sum_univ_three] at hs
  have p0 := sq_nonneg (k 0); have p1 := sq_nonneg (k 1); have p2 := sq_nonneg (k 2)
  have t0 := cos_top (x := k 0) (by linarith)
  have t1 := cos_top (x := k 1) (by linarith); have t2 := cos_top (x := k 2) (by linarith)
  have hg1 : gam k ≤ 177 / 200 := by
    rw [gam, Fin.prod_univ_three]
    have a : Real.cos (k 0) * Real.cos (k 1) ≤ (1 - 12 / 25 * k 0 ^ 2) * (1 - 12 / 25 * k 1 ^ 2) :=
      mul_le_mul t0 t1 (by linarith [c1.1]) (by linarith)
    have b : Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2) ≤
        (1 - 12 / 25 * k 0 ^ 2) * (1 - 12 / 25 * k 1 ^ 2) * (1 - 12 / 25 * k 2 ^ 2) :=
      mul_le_mul a t2 (by linarith [c2.1]) (mul_nonneg (by linarith) (by linarith))
    have e2 : k 2 ^ 2 = 1 / 4 - k 0 ^ 2 - k 1 ^ 2 := by linarith
    nlinarith [mul_nonneg p0 p1, mul_nonneg p0 p2, mul_nonneg p1 p2, mul_nonneg (mul_nonneg p0 p1) p2,
      sq_nonneg (k 0 ^ 2 - k 1 ^ 2), sq_nonneg (k 0 ^ 2 - k 2 ^ 2), sq_nonneg (k 1 ^ 2 - k 2 ^ 2)]
  have he : 21 / 4 ≤ e1 k + e2 k := by
    have g3 : gam k = Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2) := by rw [gam, Fin.prod_univ_three]
    have m01 : gam k ≤ Real.cos (k 0) * Real.cos (k 1) := by
      rw [g3]; exact mul_le_of_le_one_right (mul_nonneg (by linarith [c0.1]) (by linarith [c1.1])) c2.2
    have m02 : gam k ≤ Real.cos (k 0) * Real.cos (k 2) := by
      rw [g3, mul_right_comm]
      exact mul_le_of_le_one_right (mul_nonneg (by linarith [c0.1]) (by linarith [c2.1])) c1.2
    have m12 : gam k ≤ Real.cos (k 1) * Real.cos (k 2) := by
      rw [g3, mul_assoc]; exact mul_le_of_le_one_left (mul_nonneg (by linarith [c1.1]) (by linarith [c2.1])) c0.2
    simp only [e2, e1, Fin.sum_univ_three]
    nlinarith [c0.1, c1.1, c2.1]
  have ht : tau k ≤ 1 / 8 := (abs_le.mp (tau_le h.le)).2
  have h1 : gam k * (1 - gam k) * (21 / 4) ≤ gam k * (1 - gam k) * (e1 k + e2 k) :=
    mul_le_mul_of_nonneg_left he (mul_nonneg (by linarith) (by linarith))
  have h2 : tau k * (1 - gam k) ^ 2 ≤ 1 / 8 * (1 - gam k) ^ 2 := mul_le_mul_of_nonneg_right ht (sq_nonneg _)
  rw [halfTrace]
  nlinarith [mul_nonneg (sub_nonneg.mpr hg) (sub_nonneg.mpr hg1),
    mul_nonneg (mul_nonneg (sub_nonneg.mpr hg) (sub_nonneg.mpr hg1)) (by linarith : (0 : ℝ) ≤ gam k)]

/-! ### The beat turns every spin on the sphere about an axis that points outward -/

/-- Three numbers of the frames' form: the sines, each with a weight. -/
def pick (d s k : Fin 3 → ℝ) : ℝ := d 0 * s 0 * k 0 + d 1 * s 1 * k 1 + d 2 * s 2 * k 2

/-- Two frames' axes against each other. -/
def meet (d e s : Fin 3 → ℝ) : ℝ := d 0 * s 0 * (e 0 * s 0) + d 1 * s 1 * (e 1 * s 1) + d 2 * s 2 * (e 2 * s 2)

/-- Two frames' axes, one turned into the other, against the wave number. -/
def twist (d e s k : Fin 3 → ℝ) : ℝ :=
  (d 1 * s 1 * (e 2 * s 2) - d 2 * s 2 * (e 1 * s 1)) * k 0 +
    (d 2 * s 2 * (e 0 * s 0) - d 0 * s 0 * (e 2 * s 2)) * k 1 +
    (d 0 * s 0 * (e 1 * s 1) - d 1 * s 1 * (e 0 * s 0)) * k 2

/-- The axis a turn turns about, with its size. -/
def axisOf (p : Turn) : Fin 3 → ℝ := ![p.i, p.j, p.k]

theorem axis_sum (p : Turn) (k : Fin 3 → ℝ) : ∑ a, axisOf p a * k a = p.i * k 0 + p.j * k 1 + p.k * k 2 := by
  rw [Fin.sum_univ_three]; rfl

/-- A frame's turn with its half trace and its weighted sines. -/
def turnOf (g : ℝ) (d s : Fin 3 → ℝ) : Turn := ⟨g, d 0 * s 0, d 1 * s 1, d 2 * s 2⟩

theorem out_form (g : ℝ) (d e f s k : Fin 3 → ℝ) :
    ∑ a, axisOf (tmul (turnOf g f s) (tmul (turnOf g e s) (turnOf g d s))) a * k a =
    g ^ 2 * (pick d s k + pick e s k) + g * twist e d s k + (g ^ 2 - meet e d s) * pick f s k + g * twist f d s k +
      g * twist f e s k + meet f d s * pick e s k - meet f e s * pick d s k := by
  rw [axis_sum]
  simp only [tmul, turnOf, pick, meet, twist]
  ring

/-- The weights of a frame lie between seven eighths and one. -/
def Near (d : Fin 3 → ℝ) : Prop := ∀ a, 7 / 8 ≤ d a ∧ d a ≤ 1

theorem pick_range {d s k : Fin 3 → ℝ} (hd : Near d) (h1 : ∀ a, 15 / 16 * k a ^ 2 ≤ s a * k a)
    (h2 : ∀ a, s a * k a ≤ k a ^ 2) (hk : ∑ a, k a ^ 2 = 1 / 4) : 105 / 512 ≤ pick d s k ∧ pick d s k ≤ 1 / 4 := by
  rw [Fin.sum_univ_three] at hk
  have low : ∀ a, 7 / 8 * (15 / 16 * k a ^ 2) ≤ d a * s a * k a := fun a => by
    rw [mul_assoc]
    exact mul_le_mul (hd a).1 (h1 a) (by positivity) (by linarith [(hd a).1])
  have top : ∀ a, d a * s a * k a ≤ k a ^ 2 := fun a => by
    rw [mul_assoc]
    have h0 : 0 ≤ s a * k a := le_trans (by positivity) (h1 a)
    exact (mul_le_of_le_one_left h0 (hd a).2).trans (h2 a)
  have l0 := low 0; have l1 := low 1; have l2 := low 2; have t0 := top 0; have t1 := top 1; have t2 := top 2
  constructor <;> unfold pick <;> linarith

theorem meet_range {d e s k : Fin 3 → ℝ} (hd : Near d) (he : Near e) (h : ∀ a, s a ^ 2 ≤ k a ^ 2)
    (hk : ∑ a, k a ^ 2 = 1 / 4) : 0 ≤ meet d e s ∧ meet d e s ≤ 1 / 4 := by
  rw [Fin.sum_univ_three] at hk
  have r : ∀ a, 0 ≤ d a * s a * (e a * s a) ∧ d a * s a * (e a * s a) ≤ k a ^ 2 := fun a => by
    have e1 : d a * s a * (e a * s a) = d a * e a * s a ^ 2 := by ring
    have h0 : 0 ≤ d a * e a := mul_nonneg (by linarith [(hd a).1]) (by linarith [(he a).1])
    have h1 : d a * e a ≤ 1 := mul_le_one' (hd a).2 (by linarith [(he a).1]) (he a).2
    rw [e1]
    exact ⟨mul_nonneg h0 (sq_nonneg _), (mul_le_of_le_one_left (sq_nonneg _) h1).trans (h a)⟩
  have r0 := r 0; have r1 := r 1; have r2 := r 2
  constructor <;> unfold meet <;> linarith [r0.1, r1.1, r2.1, r0.2, r1.2, r2.2]

theorem twist_range {d e s k : Fin 3 → ℝ} (hd : Near d) (he : Near e) (h : ∀ a, s a ^ 2 ≤ k a ^ 2)
    (hk : ∑ a, k a ^ 2 = 1 / 4) : |twist d e s k| ≤ 45 / 512 := by
  have hk1 : ∀ a, |k a| ≤ 1 / 2 := fun a => by
    have h2 : k a ^ 2 ≤ 1 / 4 :=
        hk ▸ Finset.single_le_sum (f := fun a => k a ^ 2) (fun i _ => sq_nonneg _) (Finset.mem_univ a)
    exact abs_le_of_sq_le_sq (show k a ^ 2 ≤ (1 / 2) ^ 2 by norm_num; linarith) (by norm_num)
  have hs1 : ∀ a, |s a| ≤ 1 / 2 := fun a => by
    have h2 : k a ^ 2 ≤ 1 / 4 :=
        hk ▸ Finset.single_le_sum (f := fun a => k a ^ 2) (fun i _ => sq_nonneg _) (Finset.mem_univ a)
    exact abs_le_of_sq_le_sq (show s a ^ 2 ≤ (1 / 2) ^ 2 by norm_num; linarith [h a]) (by norm_num)
  have hw : ∀ a b, |d a * e b - d b * e a| ≤ 15 / 64 := fun a b => by
    have r : ∀ a b, 49 / 64 ≤ d a * e b ∧ d a * e b ≤ 1 := fun a b =>
      ⟨by nlinarith [(hd a).1, (he b).1], mul_le_one' (hd a).2 (by linarith [(he b).1]) (he b).2⟩
    rw [abs_le]
    constructor <;> linarith [(r a b).1, (r a b).2, (r b a).1, (r b a).2]
  have ht : ∀ a b c, |(d a * e b - d b * e a) * (s a * s b * k c)| ≤ 15 / 64 * (1 / 8) := fun a b c => by
    rw [abs_mul]
    refine mul_le_mul (hw a b) ?_ (abs_nonneg _) (by norm_num)
    rw [abs_mul, abs_mul]
    calc |s a| * |s b| * |k c| ≤ 1 / 2 * (1 / 2) * (1 / 2) :=
          mul_le_mul (mul_le_mul (hs1 a) (hs1 b) (abs_nonneg _) (by norm_num)) (hk1 c) (abs_nonneg _) (by norm_num)
      _ = 1 / 8 := by norm_num
  have e0 : twist d e s k = (d 1 * e 2 - d 2 * e 1) * (s 1 * s 2 * k 0) +
      (d 2 * e 0 - d 0 * e 2) * (s 2 * s 0 * k 1) + (d 0 * e 1 - d 1 * e 0) * (s 0 * s 1 * k 2) := by unfold twist; ring
  rw [e0]
  have a0 := abs_le.mp (ht 1 2 0); have a1 := abs_le.mp (ht 2 0 1); have a2 := abs_le.mp (ht 0 1 2)
  rw [abs_le]
  constructor <;> linarith [a0.1, a1.1, a2.1, a0.2, a1.2, a2.2]

/-- Three frames' turns in a row, their weights near one: the axis points outward. -/
theorem out_pos {g : ℝ} {d e f s k : Fin 3 → ℝ} (hg : 7 / 8 ≤ g) (hg1 : g ≤ 1) (hd : Near d) (he : Near e)
    (hf : Near f) (s1 : ∀ a, 15 / 16 * k a ^ 2 ≤ s a * k a) (s2 : ∀ a, s a ^ 2 ≤ k a ^ 2) (h : ∑ a, k a ^ 2 = 1 / 4) :
    9 / 100 ≤ ∑ a, axisOf (tmul (turnOf g f s) (tmul (turnOf g e s) (turnOf g d s))) a * k a := by
  have s3 : ∀ a, s a * k a ≤ k a ^ 2 := fun a => by nlinarith [s2 a, sq_nonneg (s a - k a)]
  rw [out_form]
  have pd := pick_range hd s1 s3 h
  have pe := pick_range he s1 s3 h
  have pf := pick_range hf s1 s3 h
  have med := meet_range he hd s2 h
  have mfd := meet_range hf hd s2 h
  have mfe := meet_range hf he s2 h
  have ted := (abs_le.mp (twist_range he hd s2 h)).1
  have tfd := (abs_le.mp (twist_range hf hd s2 h)).1
  have tfe := (abs_le.mp (twist_range hf he s2 h)).1
  have hg2 : 49 / 64 ≤ g ^ 2 := by nlinarith
  have i1 : 49 / 64 * (105 / 256) ≤ g ^ 2 * (pick d s k + pick e s k) :=
    mul_le_mul hg2 (by linarith [pd.1, pe.1]) (by norm_num) (sq_nonneg _)
  have low : ∀ x : ℝ, -(45 / 512) ≤ x → -(45 / 512) ≤ g * x := fun x hx => by nlinarith
  have i2 := low _ ted
  have i3 := low _ tfd
  have i4 := low _ tfe
  have i5 : 33 / 64 * (105 / 512) ≤ (g ^ 2 - meet e d s) * pick f s k :=
    mul_le_mul (by linarith [med.2]) pf.1 (by norm_num) (by linarith [med.2])
  have i6 : 0 ≤ meet f d s * pick e s k := mul_nonneg mfd.1 (by linarith [pe.1])
  have i7 : meet f e s * pick d s k ≤ 1 / 4 * (1 / 4) := mul_le_mul mfe.2 pd.2 (by linarith [pd.1]) (by norm_num)
  linarith

/-- The weights of the three frames. -/
noncomputable def wgt (k : Axis → ℝ) (r : Fin 3) : Fin 3 → ℝ :=
  match r with
  | 0 => ![Real.cos (k 1) * Real.cos (k 2), Real.cos (k 2), 1]
  | 1 => ![1, Real.cos (k 2) * Real.cos (k 0), Real.cos (k 0)]
  | 2 => ![Real.cos (k 1), 1, Real.cos (k 0) * Real.cos (k 1)]

theorem beat_turns (k : Axis → ℝ) : beatTurn k = tmul (turnOf (gam k) (wgt k 2) fun a => Real.sin (k a))
    (tmul (turnOf (gam k) (wgt k 1) fun a => Real.sin (k a)) (turnOf (gam k) (wgt k 0) fun a => Real.sin (k a))) := by
  have g3 : gam k = Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2) := by rw [gam, Fin.prod_univ_three]
  have f0 : wave (fun a => k a / 2) (frame 0) = turnOf (gam k) (wgt k 0) fun a => Real.sin (k a) := by
    rw [wave_frame_zero_full, g3]; ext <;> simp [turnOf, wgt] <;> ring
  have f1 : wave (fun a => k a / 2) (frame 1) = turnOf (gam k) (wgt k 1) fun a => Real.sin (k a) := by
    rw [wave_frame_one_full, g3]; ext <;> simp [turnOf, wgt] <;> ring
  have f2 : wave (fun a => k a / 2) (frame 2) = turnOf (gam k) (wgt k 2) fun a => Real.sin (k a) := by
    rw [wave_frame_two_full, g3]; ext <;> simp [turnOf, wgt] <;> ring
  rw [beatTurn_eq_frames, f0, f1, f2]

theorem wgt_near {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) (r : Fin 3) : Near (wgt k r) := by
  have hg := gam_low h
  have c0 := cos_each h 0
  have c1 := cos_each h 1
  have c2 := cos_each h 2
  have g3 : gam k = Real.cos (k 0) * Real.cos (k 1) * Real.cos (k 2) := by rw [gam, Fin.prod_univ_three]
  have p0 : 0 ≤ Real.cos (k 0) := by linarith [c0.1]
  have p1 : 0 ≤ Real.cos (k 1) := by linarith [c1.1]
  have p2 : 0 ≤ Real.cos (k 2) := by linarith [c2.1]
  have m01 : gam k ≤ Real.cos (k 0) * Real.cos (k 1) := by
    rw [g3]; exact mul_le_of_le_one_right (mul_nonneg p0 p1) c2.2
  have m02 : gam k ≤ Real.cos (k 2) * Real.cos (k 0) := by
    rw [g3, mul_right_comm, mul_comm (Real.cos (k 2))]; exact mul_le_of_le_one_right (mul_nonneg p0 p2) c1.2
  have m12 : gam k ≤ Real.cos (k 1) * Real.cos (k 2) := by
    rw [g3, mul_assoc]; exact mul_le_of_le_one_left (mul_nonneg p1 p2) c0.2
  have t01 := mul_le_one' c0.2 p1 c1.2
  have t20 := mul_le_one' c2.2 p0 c0.2
  have t12 := mul_le_one' c1.2 p2 c2.2
  have one : (7 / 8 : ℝ) ≤ 1 ∧ (1 : ℝ) ≤ 1 := by norm_num
  intro a
  fin_cases r <;> fin_cases a
  · exact ⟨hg.trans m12, t12⟩
  · exact c2
  · exact one
  · exact one
  · exact ⟨hg.trans m02, t20⟩
  · exact c0
  · exact c1
  · exact one
  · exact ⟨hg.trans m01, t01⟩

theorem gam_top {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) : gam k ≤ 1 := by
  rw [gam, Fin.prod_univ_three]
  have c1 := cos_each h 1
  have c2 := cos_each h 2
  exact mul_le_one' (mul_le_one' (cos_each h 0).2 (by linarith [c1.1]) c1.2) (by linarith [c2.1]) c2.2

/-- **On the sphere the beat's axis points outward.** -/
theorem beat_out {k : Axis → ℝ} (h : ∑ a, k a ^ 2 = 1 / 4) : 9 / 100 ≤ ∑ a, axisOf (beatTurn k) a * k a := by
  have hk2 : ∀ a, k a ^ 2 ≤ 1 / 4 := fun a =>
    h ▸ Finset.single_le_sum (f := fun a => k a ^ 2) (fun i _ => sq_nonneg _) (Finset.mem_univ a)
  rw [beat_turns]
  exact out_pos (gam_low h.le) (gam_top h.le) (wgt_near h.le 0) (wgt_near h.le 1) (wgt_near h.le 2)
    (fun a => sin_low (hk2 a)) (fun a => Real.sin_sq_le_sq) h

/-! ## The beat with reads between its hops -/

theorem toMat_unit {p : Turn} (h : p.re ^ 2 + p.i ^ 2 + p.j ^ 2 + p.k ^ 2 = 1) : (toMat p)ᴴ * toMat p = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;>
    simp [toMat, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply] <;> nlinarith

theorem toMat_half (p : Turn) : toMat p + (toMat p)ᴴ = ((2 * p.re : ℝ) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;> simp [toMat, Matrix.conjTranspose_apply] <;> ring

theorem toMat_gap (p : Turn) : gap (toMat p) = along (axisOf p) := by
  ext i j
  fin_cases i <;> fin_cases j <;> apply Complex.ext <;>
    simp [gap, along, axisOf, toMat, Matrix.conjTranspose_apply] <;> ring

theorem rot_len (a : Axis) (x : ℝ) : (rot a x).re ^ 2 + (rot a x).i ^ 2 + (rot a x).j ^ 2 + (rot a x).k ^ 2 = 1 := by
  have h := Real.sin_sq_add_cos_sq x
  fin_cases a <;> simp [rot]

/-- A hop of the walk at wave number `k`, on any number of copies of the spin. -/
noncomputable def hopOn (κ : Type*) [DecidableEq κ] (k : Axis → ℝ) (s : SubStep) : Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ :=
  toMat (waveSub (fun a => k a / 2) s) ⊗ₖ (1 : Matrix κ κ ℂ)

/-- **The beat with sixteen reads:** `exp(-i H 0)` before the first hop, one between every two hops and `exp(-i H 15)`
after the last. -/
noncomputable def readBeat (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ) (k : Axis → ℝ) :
    Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ :=
  driven (hopOn κ k) (fun j => H j k) 0 beat

theorem hopOn_unit (k : Axis → ℝ) (s : SubStep) : (hopOn κ k s)ᴴ * hopOn κ k s = 1 := by
  obtain ⟨a, n⟩ := s
  rw [hopOn, Matrix.conjTranspose_kronecker, ← Matrix.mul_kronecker_mul, waveSub, toMat_unit (rot_len _ _),
    Matrix.conjTranspose_one, Matrix.one_mul, Matrix.one_kronecker_one]

theorem hops_hopOn (k : Axis → ℝ) : ∀ l, hops (hopOn κ k) l = toMat (wave (fun a => k a / 2) l) ⊗ₖ (1 : Matrix κ κ ℂ)
  | [] => by
    have : toMat ⟨1, 0, 0, 0⟩ = 1 := by ext i j; fin_cases i <;> fin_cases j <;> simp [toMat]
    rw [hops, wave, this, Matrix.one_kronecker_one]
  | s :: l => by rw [hops, hops_hopOn k l, hopOn, ← Matrix.mul_kronecker_mul, Matrix.one_mul, wave, toMat_tmul]

theorem driven_free {σ : Type*} (hop : σ → Matrix ι ι ℂ) :
    ∀ (l : List σ) (j : ℕ), driven hop (fun _ => 0) j l = hops hop l
  | [], j => pulse_zero
  | s :: l, j => by rw [driven, driven_free hop l, pulse_zero, Matrix.mul_one, hops]

theorem driven_cont {σ X : Type*} [TopologicalSpace X] {S : Set X} {hop : X → σ → Matrix ι ι ℂ}
    (hh : ∀ s, ContinuousOn (fun x => hop x s) S) {H : ℕ → X → Matrix ι ι ℂ} (hH : ∀ j, ContinuousOn (H j) S) :
    ∀ (l : List σ) (j : ℕ), ContinuousOn (fun x => driven (hop x) (fun j => H j x) j l) S := by
  have hp : ∀ j, ContinuousOn (fun x => pulse (H j x)) S := fun j => by
    let _ : NormedAlgebra ℚ (Matrix ι ι ℂ) := NormedAlgebra.restrictScalars ℚ ℂ _
    exact NormedSpace.exp_continuous.comp_continuousOn ((hH j).const_smul I).neg
  intro l
  induction l with
  | nil => exact hp
  | cons s l ih => intro j; exact ((ih (j + 1)).mul (hh s)).mul (hp j)

omit [Fintype κ] in
theorem hopOn_cont (s : SubStep) : Continuous fun k : Axis → ℝ => hopOn κ k s := by
  obtain ⟨a, n⟩ := s
  have h : ∀ a : Axis, Continuous fun k : Axis → ℝ => (n : ℝ) * (k a / 2) := fun a => by fun_prop
  refine continuous_matrix fun i j => ?_
  simp only [hopOn, waveSub, Matrix.kroneckerMap_apply]
  refine Continuous.mul ?_ continuous_const
  obtain ⟨i, i'⟩ := i; obtain ⟨j, j'⟩ := j
  have h' := h a
  fin_cases a <;> fin_cases i <;> fin_cases j <;> simp only [rot, toMat] <;> simp <;> fun_prop

/-- At every size up to `7 pi / 16` the cosine stays above the beat's half trace on the sphere. -/
theorem cos_reach {α : ℝ} (h0 : 0 ≤ α) (h : α ≤ 7 * Real.pi / 16) : 19 / 100 ≤ Real.cos α := by
  have h1 : Real.cos (7 * Real.pi / 16) ≤ Real.cos α :=
    Real.cos_le_cos_of_nonneg_of_le_pi h0 (by linarith [Real.pi_pos]) h
  have h2 : Real.cos (7 * Real.pi / 16) = Real.sin (Real.pi / 16) := by
    rw [← Real.cos_pi_div_two_sub]; congr 1; ring
  have h3 := Real.sin_gt_sub_cube (x := Real.pi / 16) (by positivity)
  have l : 3.14 < Real.pi := Real.pi_gt_d2
  have r : Real.pi < 3.15 := Real.pi_lt_d2
  have h4 : (Real.pi / 16) ^ 3 ≤ (1 / 5) ^ 3 := pow_le_pow_left₀ (by positivity) (by linarith) 3
  rw [h2] at h1
  nlinarith

/-- The same beat with every read scaled by one share. -/
noncomputable def shared (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ) (z : (Axis → ℝ) × ℝ) :
    Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ :=
  driven (hopOn κ z.1) (fun j => (z.2 : ℂ) • H j z.1) 0 beat

section
variable {H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ}

theorem shared_one (k : Axis → ℝ) : shared H (k, 1) = readBeat H k := by
  have : (fun j => ((1 : ℝ) : ℂ) • H j k) = fun j => H j k := by funext j; rw [Complex.ofReal_one, one_smul]
  rw [shared, readBeat, this]

theorem shared_zero (k : Axis → ℝ) : shared H (k, 0) = toMat (beatTurn k) ⊗ₖ (1 : Matrix κ κ ℂ) := by
  have : (fun j => ((0 : ℝ) : ℂ) • H j k) = fun _ => 0 := by funext j; rw [Complex.ofReal_zero, zero_smul]
  rw [shared, this, driven_free, hops_hopOn, beatTurn]

theorem shared_gap (k : Axis → ℝ) :
    gap (shared H (k, 0)) = along (axisOf (beatTurn k)) ⊗ₖ (1 : Matrix κ κ ℂ) := by
  rw [shared_zero, ← toMat_gap, gap, gap, Matrix.conjTranspose_kronecker, Matrix.conjTranspose_one, ← sub_copies,
    Matrix.smul_kronecker]

theorem shared_cont (hc : ∀ j, ContinuousOn (H j) ball) : ContinuousOn (shared H) (ball ×ˢ Icc (0 : ℝ) 1) := by
  refine driven_cont (fun s => ((hopOn_cont s).comp continuous_fst).continuousOn) (fun j => ?_) beat 0
  exact ((Complex.continuous_ofReal.comp continuous_snd).continuousOn).smul
    ((hc j).comp continuous_fst.continuousOn fun z hz => hz.1)

omit [Fintype κ] [DecidableEq κ] in
theorem shared_herm (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian) {k : Axis → ℝ} (hk : k ∈ ball) (t : ℝ) (j : ℕ) :
    ((t : ℂ) • H j k).IsHermitian := by
  rw [Matrix.IsHermitian, Matrix.conjTranspose_smul, (hh j k hk).eq, RCLike.star_def, Complex.conj_ofReal]

theorem free_half (k : Axis → ℝ) :
    hops (hopOn κ k) beat + (hops (hopOn κ k) beat)ᴴ = ((2 * (beatTurn k).re : ℝ) : ℂ) • 1 := by
  rw [hops_hopOn, Matrix.conjTranspose_kronecker, Matrix.conjTranspose_one, ← Matrix.add_kronecker, ← beatTurn,
    toMat_half, Matrix.smul_kronecker,
    Matrix.one_kronecker_one]

/-- Where a column stands still, or only turns its sign, the beat's half trace is at least the cosine of the reads'
sizes. -/
theorem shared_still (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian) {α : ℝ} (hα : α ≤ Real.pi)
    (hb : ∀ k ∈ ball, ∑ j ∈ Finset.range 16, ‖H j k‖ ≤ α) {k : Axis → ℝ} (hk : k ∈ ball) {t : ℝ}
    (ht : t ∈ Icc (0 : ℝ) 1) {x : Fin 2 × κ → ℂ} (hx : x ≠ 0) :
    (shared H (k, t) *ᵥ x = x → Real.cos α ≤ (beatTurn k).re) ∧
    (shared H (k, t) *ᵥ x = -x → Real.cos α ≤ -(beatTurn k).re) := by
  refine none_still (free_half k) (hops_unit (hopOn_unit k) beat) hα hx ?_
  refine (ang_driven (hopOn_unit k) (H := fun j => (t : ℂ) • H j k) (shared_herm hh hk t) beat 0 hx).trans
    ((Finset.sum_le_sum fun j _ => ?_).trans (hb k hk))
  rw [zero_add, norm_smul, Complex.norm_real, Real.norm_of_nonneg ht.1]
  exact mul_le_of_le_one_left (norm_nonneg _) ht.2

end

attribute [local irreducible] beatTurn in
/-- **A thing of one hand keeps a wave that stands still.** Take the beat on any number of copies of the spin and put
a read before, between and after its hops: sixteen pulses `exp(-i H j)`, each Hermitian matrix continuous in the wave
number. If at every wave number of the ball `|k| ≤ 1/2` the sizes of the sixteen add up to at most `7 pi / 16`, a bit
and three quarters a beat, some column at some wave number inside the ball is left exactly as it was. -/
theorem node_stays [Nonempty κ] (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hc : ∀ j, ContinuousOn (H j) ball) (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian)
    (hb : ∀ k ∈ ball, ∑ j ∈ Finset.range 16, ‖H j k‖ ≤ 7 * Real.pi / 16) :
    ∃ k, ∑ a, k a ^ 2 < 1 / 4 ∧ ∃ x, x ≠ 0 ∧ readBeat H k *ᵥ x = x := by
  have hα : (7 * Real.pi / 16 : ℝ) ≤ Real.pi := by linarith [Real.pi_pos]
  have hcos := cos_reach (by positivity) (le_refl (7 * Real.pi / 16))
  have hcore := core (shared H) (shared_cont hc) ?_ ?_ ?_ (fun k => axisOf (beatTurn k)) ?_
  · obtain ⟨k, hk, x, hx, hfix⟩ := hcore
    exact ⟨k, hk, x, hx, by rw [← shared_one]; exact hfix⟩
  · exact fun k hk t _ => driven_unit (hopOn_unit k) (shared_herm hh hk t) beat 0
  · intro k hk t ht x hx
    have h := shared_still hh hα hb (k := k) hk.le ht hx
    have h1 := half_top hk
    have h2 := half_low hk.le
    exact ⟨fun e => by linarith [h.1 e], fun e => by linarith [h.2 e]⟩
  · intro k hk x hx e
    have h := (shared_still hh hα hb hk ⟨zero_le_one, le_refl _⟩ hx).2 e
    have h2 := half_low hk
    linarith
  · exact fun k hk => ⟨shared_gap k, lt_of_lt_of_le (by norm_num) (beat_out hk)⟩

/-- **One bit a beat.** With sizes that add up to at most a quarter turn's half angle, `pi / 4`, the same holds. -/
theorem one_bit_stays [Nonempty κ] (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hc : ∀ j, ContinuousOn (H j) ball) (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian)
    (hb : ∀ k ∈ ball, ∑ j ∈ Finset.range 16, ‖H j k‖ ≤ Real.pi / 4) :
    ∃ k, ∑ a, k a ^ 2 < 1 / 4 ∧ ∃ x, x ≠ 0 ∧ readBeat H k *ᵥ x = x :=
  node_stays H hc hh fun k hk => (hb k hk).trans (by linarith [Real.pi_pos])

/-! ## No gap opens at any energy near zero -/

theorem driven_same {σ : Type*} (hop : σ → Matrix ι ι ℂ) {H G : ℕ → Matrix ι ι ℂ} :
    ∀ (l : List σ) (j : ℕ), (∀ i, j ≤ i → H i = G i) → driven hop H j l = driven hop G j l
  | [], j, h => by rw [driven, driven, h j le_rfl]
  | s :: l, j, h => by rw [driven, driven, driven_same hop l (j + 1) fun i hi => h i (by omega), h j le_rfl]

theorem pulse_flat (c : ℝ) : pulse ((c : ℂ) • (1 : Matrix ι ι ℂ)) = exp (-(I * c)) • (1 : Matrix ι ι ℂ) := by
  have h : -(I • ((c : ℂ) • (1 : Matrix ι ι ℂ))) = Matrix.diagonal fun _ => -(I * c) := by
    rw [smul_smul, ← neg_smul, ← Matrix.diagonal_one, ← Matrix.diagonal_smul]
    congr 1
    funext i
    simp
  rw [pulse, h, Matrix.exp_diagonal, ← Matrix.diagonal_one, ← Matrix.diagonal_smul]
  congr 1
  funext i
  rw [Pi.coe_exp, Complex.exp_eq_exp_ℂ]
  simp

/-- A flat part of a read turns the phase of every column alike. -/
theorem pulse_less (A : Matrix ι ι ℂ) (c : ℝ) : pulse (A - (c : ℂ) • 1) = exp (I * c) • pulse A := by
  have h1 : -(I • (A - (c : ℂ) • (1 : Matrix ι ι ℂ))) = -(I • A) + -(I • (((-c : ℝ) : ℂ) • (1 : Matrix ι ι ℂ))) := by
    rw [smul_sub, Complex.ofReal_neg, neg_smul, smul_neg, neg_neg, neg_sub, sub_eq_neg_add]
  have h2 : Commute (-(I • A)) (-(I • (((-c : ℝ) : ℂ) • (1 : Matrix ι ι ℂ)))) :=
    (((Commute.one_right A).smul_right _).smul_left I |>.smul_right I).neg_left.neg_right
  have h3 := pulse_flat (ι := ι) (-c)
  rw [pulse] at h3
  rw [pulse, h1, Matrix.exp_add_of_commute _ _ h2, h3, Matrix.mul_smul, Matrix.mul_one, ← pulse]
  congr 2
  push_cast
  ring

/-- **No line of energies runs through the ball without meeting a wave.** Let `e` be any phase that changes
continuously with the wave number. If its size and the reads' add up to at most `7 pi / 16`, some wave in the ball
comes back after the beat with just that phase. So no gap opens, wherever near zero its middle is looked for. -/
theorem line_met [Nonempty κ] (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hc : ∀ j, ContinuousOn (H j) ball) (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian) (e : (Axis → ℝ) → ℝ)
    (he : ContinuousOn e ball) (hb : ∀ k ∈ ball, |e k| + ∑ j ∈ Finset.range 16, ‖H j k‖ ≤ 7 * Real.pi / 16) :
    ∃ k, ∑ a, k a ^ 2 < 1 / 4 ∧ ∃ x, x ≠ 0 ∧ readBeat H k *ᵥ x = exp (-(I * e k)) • x := by
  let G : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ := fun j k =>
    if j = 0 then H 0 k - (e k : ℂ) • 1 else H j k
  have hG0 : ∀ k, G 0 k = H 0 k - (e k : ℂ) • 1 := fun k => rfl
  have hGs : ∀ j k, G (j + 1) k = H (j + 1) k := fun j k => by simp only [G]; rw [ite_eq_right (by omega)]
  have hGc : ∀ j, ContinuousOn (G j) ball := fun j => by
    cases j with
    | zero => exact (hc 0).sub ((Complex.continuous_ofReal.comp_continuousOn he).smul continuousOn_const)
    | succ j => exact (hc (j + 1)).congr fun k _ => hGs j k
  have hGh : ∀ j, ∀ k ∈ ball, (G j k).IsHermitian := fun j k hk => by
    cases j with
    | zero =>
      rw [hG0, Matrix.IsHermitian, Matrix.conjTranspose_sub, (hh 0 k hk).eq, Matrix.conjTranspose_smul,
        Matrix.conjTranspose_one, RCLike.star_def, Complex.conj_ofReal]
    | succ j => rw [hGs]; exact hh (j + 1) k hk
  have hGb : ∀ k ∈ ball, ∑ j ∈ Finset.range 16, ‖G j k‖ ≤ 7 * Real.pi / 16 := fun k hk => by
    refine le_trans ?_ (hb k hk)
    rw [Finset.sum_range_succ', Finset.sum_range_succ' (fun j => ‖H j k‖), hG0]
    have h1 : ‖H 0 k - (e k : ℂ) • (1 : Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)‖ ≤ ‖H 0 k‖ + |e k| := by
      refine (norm_sub_le _ _).trans ?_
      rw [norm_smul, norm_one, mul_one, Complex.norm_real, Real.norm_eq_abs]
    have h2 : ∑ j ∈ Finset.range 15, ‖G (j + 1) k‖ = ∑ j ∈ Finset.range 15, ‖H (j + 1) k‖ :=
      Finset.sum_congr rfl fun j _ => by rw [hGs]
    rw [h2]
    linarith
  obtain ⟨k, hk, x, hx, hfix⟩ := node_stays G hGc hGh hGb
  refine ⟨k, hk, x, hx, ?_⟩
  have hw : readBeat G k = exp (I * e k) • readBeat H k := by
    have hbeat : beat = (⟨0, 1⟩ : SubStep) :: beat.tail := rfl
    have hsame : driven (hopOn κ k) (fun j => G j k) 1 beat.tail = driven (hopOn κ k) (fun j => H j k) 1 beat.tail :=
      driven_same _ _ _ fun i hi => by
        obtain ⟨j, rfl⟩ : ∃ j, i = j + 1 := ⟨i - 1, by omega⟩
        exact hGs j k
    rw [readBeat, readBeat, hbeat, driven, driven, hsame, hG0, pulse_less, Matrix.mul_smul]
  rw [hw, Matrix.smul_mulVec] at hfix
  calc readBeat H k *ᵥ x = exp (-(I * e k)) • (exp (I * e k) • (readBeat H k *ᵥ x)) := by
        rw [smul_smul, ← Complex.exp_add, neg_add_cancel, Complex.exp_zero, one_smul]
    _ = exp (-(I * e k)) • x := by rw [hfix]

/-- **What a gap costs without a mirror.** Where some line of energies runs through the ball and meets no wave, its
size and the reads' add up to more than a bit and three quarters at some wave number. -/
theorem gap_costs [Nonempty κ] (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hc : ∀ j, ContinuousOn (H j) ball) (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian) (e : (Axis → ℝ) → ℝ)
    (he : ContinuousOn e ball) (ho : ∀ k ∈ ball, ∀ x, x ≠ 0 → readBeat H k *ᵥ x ≠ exp (-(I * e k)) • x) :
    ∃ k ∈ ball, 7 * Real.pi / 16 < |e k| + ∑ j ∈ Finset.range 16, ‖H j k‖ := by
  by_contra hne
  push Not at hne
  obtain ⟨k, hk, x, hx, hfix⟩ := line_met H hc hh e he hne
  exact ho k hk.le x hx hfix

/-! ## Two bits are enough -/

theorem driven_off {σ : Type*} (hop : σ → Matrix ι ι ℂ) {H : ℕ → Matrix ι ι ℂ} :
    ∀ (l : List σ) (j : ℕ), (∀ i, j ≤ i → H i = 0) → driven hop H j l = hops hop l
  | [], j, h => by rw [driven, h j le_rfl, pulse_zero, hops]
  | s :: l, j, h => by
    rw [driven, driven_off hop l (j + 1) fun i hi => h i (by omega), h j le_rfl, pulse_zero, Matrix.mul_one, hops]

/-- **Two bits are enough at energy zero.** One flat pulse of `pi / 2` before the first hop leaves no column as it
was, at every wave number of the ball. So the strength where the wave is lost lies between a bit and three quarters
and two bits a beat. -/
theorem two_bits_open [Nonempty κ] : ∃ H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ,
    (∀ j, Continuous (H j)) ∧ (∀ j k, (H j k).IsHermitian) ∧ (∀ k, ∑ j ∈ Finset.range 16, ‖H j k‖ = Real.pi / 2) ∧
    ∀ k ∈ ball, ∀ x, x ≠ 0 → readBeat H k *ᵥ x ≠ x := by
  let H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ := fun j _ =>
    if j = 0 then ((Real.pi / 2 : ℝ) : ℂ) • 1 else 0
  refine ⟨H, fun j => continuous_const, fun j k => ?_, fun k => ?_, fun k hk x hx hfix => ?_⟩
  · by_cases h : j = 0
    · simp only [H, h, ite_true]
      rw [Matrix.IsHermitian, Matrix.conjTranspose_smul, Matrix.conjTranspose_one, RCLike.star_def,
        Complex.conj_ofReal]
    · simp only [H, h, ite_false]
      exact Matrix.isHermitian_zero
  · rw [Finset.sum_range_succ']
    have h0 : ∀ j ∈ Finset.range 15, ‖H (j + 1) k‖ = 0 := fun j _ => by simp [H]
    rw [Finset.sum_eq_zero h0, zero_add]
    simp only [H, ite_true]
    rw [norm_smul, norm_one, mul_one, Complex.norm_real, Real.norm_of_nonneg (by positivity)]
  · have hw : readBeat H k = (-I) • hops (hopOn κ k) beat := by
      have hoff : ∀ i, 1 ≤ i → H i k = 0 := fun i hi => by simp only [H]; rw [ite_eq_right (by omega)]
      have hon : H 0 k = ((Real.pi / 2 : ℝ) : ℂ) • 1 := by simp only [H, ite_true]
      have he : exp (-(I * ((Real.pi / 2 : ℝ) : ℂ))) = -I := by
        rw [show -(I * ((Real.pi / 2 : ℝ) : ℂ)) = -(Real.pi / 2 * I) by push_cast; ring, Complex.exp_neg,
          Complex.exp_pi_div_two_mul_I, Complex.inv_I]
      have hbeat : beat = (⟨0, 1⟩ : SubStep) :: beat.tail := rfl
      rw [readBeat, hbeat, driven, driven_off _ _ _ hoff, hon, pulse_flat, he, hops, Matrix.mul_smul, Matrix.mul_one]
    have h1 : hops (hopOn κ k) beat *ᵥ x = I • x := by
      rw [hw, Matrix.smul_mulVec] at hfix
      calc hops (hopOn κ k) beat *ᵥ x = I • ((-I) • (hops (hopOn κ k) beat *ᵥ x)) := by rw [smul_smul]; simp
        _ = I • x := by rw [hfix]
    have h2 := dot_half (free_half k) x
    have h3 : dot x (I • x) = 0 := by
      have hr : (star x ⬝ᵥ x).im = 0 := by
        rw [dotProduct, Complex.im_sum]
        refine Finset.sum_eq_zero fun j _ => ?_
        rw [Pi.star_apply, RCLike.star_def, mul_comm, Complex.mul_conj, Complex.ofReal_im]
      rw [dot, dotProduct_smul, smul_eq_mul, Complex.I_mul_re, hr, neg_zero]
    rw [h1, h3] at h2
    nlinarith [dot_pos hx, half_low hk]

/-! ## Planted false forms

Each comment below holds a false form of a theorem above. Opened, each is refused by an error in the thing it breaks. -/

/- PLANTED FALSE (must fail): projectors at distance one keep their space; two at right angles do not.
theorem chain_keeps_planted (P : ℕ → Matrix ι ι ℂ) : ∀ m : ℕ, (∀ j ≤ m, P j * P j = P j) →
    (∀ j < m, ‖P j - P (j + 1)‖ ≤ 1) → ∀ x : ι → ℂ, P m *ᵥ x = x → chain P m *ᵥ x = 0 → x = 0 := by
  with_reducible exact chain_keeps P
-/

/- PLANTED FALSE (must fail): a family of closed lines has a logarithm with equal ends whatever line it begins as.
theorem ends_equal_planted (F : ℝ × ℝ → ℂ) (hF : Continuous F) (R E : ℝ) (hR : 0 ≤ R) (hE : 0 ≤ E)
    (h0 : ∀ r ∈ Icc 0 R, ∀ θ ∈ Icc 0 E, F (r, θ) ≠ 0) (hlow : ∀ r ∈ Icc 0 R, F (r, 0) = 1)
    (hhigh : ∀ r ∈ Icc 0 R, F (r, E) = 1) (g : ℝ → ℂ) (hg : Continuous g)
    (hexp : ∀ θ ∈ Icc 0 E, exp (g θ) = F (R, θ)) : g E = g 0 := by
  with_reducible exact ends_equal F hF R E hR hE h0 (fun θ _ => rfl) hlow hhigh g hg hexp
-/

/- PLANTED FALSE (must fail): from pole to pole the logarithm comes back to where it was.
theorem lap_log_planted (m n : ℕ) (hm : 3 ≤ m) :
    ∃ g : ℝ → ℂ, Continuous g ∧ (∀ θ, exp (g θ) = lap θ (2 * Real.pi / m) ^ (m * n)) ∧
      g (Real.pi / 2) - g 0 = 0 := by
  with_reducible exact lap_log m n hm
-/

/- PLANTED FALSE (must fail): a read moves a column by no more than half its size.
theorem ang_pulse_planted {H : Matrix ι ι ℂ} (hH : H.IsHermitian) {x : ι → ℂ} (hx : x ≠ 0) :
    ang (pulse H *ᵥ x) x ≤ ‖H‖ / 2 := by
  with_reducible exact ang_pulse hH hx
-/

/- PLANTED FALSE (must fail): a column that only turns its sign asks of the half trace what one that stands still asks.
theorem none_still_planted {V T : Matrix ι ι ℂ} {a α : ℝ} (hV : V + Vᴴ = ((2 * a : ℝ) : ℂ) • (1 : Matrix ι ι ℂ))
    (hu : Vᴴ * V = 1) (hα : α ≤ Real.pi) {x : ι → ℂ} (hx : x ≠ 0) (hT : ang (T *ᵥ x) (V *ᵥ x) ≤ α) :
    (T *ᵥ x = x → Real.cos α ≤ a) ∧ (T *ᵥ x = -x → Real.cos α ≤ a) := by
  with_reducible exact none_still hV hu hα hx hT
-/

/- PLANTED FALSE (must fail): the core holds for every axis that is nowhere zero, one the same all over the sphere too.
theorem core_planted [Nonempty κ] (T : (Fin 3 → ℝ) × ℝ → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hT : ContinuousOn T (ball ×ˢ Icc (0 : ℝ) 1)) (hu : ∀ k ∈ ball, ∀ t ∈ Icc (0 : ℝ) 1, (T (k, t))ᴴ * T (k, t) = 1)
    (hs : ∀ k, ∑ a, k a ^ 2 = 1 / 4 → ∀ t ∈ Icc (0 : ℝ) 1, ∀ x, x ≠ 0 → T (k, t) *ᵥ x ≠ x ∧ T (k, t) *ᵥ x ≠ -x)
    (hm : ∀ k ∈ ball, ∀ x, x ≠ 0 → T (k, 1) *ᵥ x ≠ -x) (c : (Fin 3 → ℝ) → Fin 3 → ℝ)
    (hc : ∀ k, ∑ a, k a ^ 2 = 1 / 4 → gap (T (k, 0)) = along (c k) ⊗ₖ (1 : Matrix κ κ ℂ) ∧ 0 < ∑ a, c k a * c k a) :
    ∃ k, ∑ a, k a ^ 2 < 1 / 4 ∧ ∃ x, x ≠ 0 ∧ T (k, 1) *ᵥ x = x := by
  with_reducible exact core T hT hu hs hm c hc
-/

/- PLANTED FALSE (must fail): inside the ball the beat's half trace is at least a fifth.
theorem half_low_planted {k : Axis → ℝ} (h : ∑ a, k a ^ 2 ≤ 1 / 4) : 1 / 5 ≤ (beatTurn k).re := by
  with_reducible exact half_low h
-/

/- PLANTED FALSE (must fail): on the sphere the beat's half trace is at most a hundredth.
theorem half_top_planted {k : Axis → ℝ} (h : ∑ a, k a ^ 2 = 1 / 4) : (beatTurn k).re ≤ 1 / 100 := by
  with_reducible exact half_top h
-/

/- PLANTED FALSE (must fail): on the sphere the beat's axis points inward.
theorem beat_out_planted {k : Axis → ℝ} (h : ∑ a, k a ^ 2 = 1 / 4) :
    ∑ a, axisOf (beatTurn k) a * k a ≤ -(9 / 100) := by
  with_reducible exact beat_out h
-/

/- PLANTED FALSE (must fail): reads of two bits leave a wave standing too; `two_bits_open` holds one that leaves none.
theorem node_stays_planted [Nonempty κ] (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hc : ∀ j, ContinuousOn (H j) ball) (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian)
    (hb : ∀ k ∈ ball, ∑ j ∈ Finset.range 16, ‖H j k‖ ≤ Real.pi / 2) :
    ∃ k, ∑ a, k a ^ 2 < 1 / 4 ∧ ∃ x, x ≠ 0 ∧ readBeat H k *ᵥ x = x := by
  with_reducible exact node_stays H hc hh hb
-/

/- PLANTED FALSE (must fail): a line of energies is met whatever its own size, the reads' size alone counted.
theorem line_met_planted [Nonempty κ] (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hc : ∀ j, ContinuousOn (H j) ball) (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian) (e : (Axis → ℝ) → ℝ)
    (he : ContinuousOn e ball) (hb : ∀ k ∈ ball, ∑ j ∈ Finset.range 16, ‖H j k‖ ≤ 7 * Real.pi / 16) :
    ∃ k, ∑ a, k a ^ 2 < 1 / 4 ∧ ∃ x, x ≠ 0 ∧ readBeat H k *ᵥ x = exp (-(I * e k)) • x := by
  with_reducible exact line_met H hc hh e he hb
-/

/- PLANTED FALSE (must fail): a line of energies that meets no wave costs more than two bits.
theorem gap_costs_planted [Nonempty κ] (H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ)
    (hc : ∀ j, ContinuousOn (H j) ball) (hh : ∀ j, ∀ k ∈ ball, (H j k).IsHermitian) (e : (Axis → ℝ) → ℝ)
    (he : ContinuousOn e ball) (ho : ∀ k ∈ ball, ∀ x, x ≠ 0 → readBeat H k *ᵥ x ≠ exp (-(I * e k)) • x) :
    ∃ k ∈ ball, Real.pi / 2 < |e k| + ∑ j ∈ Finset.range 16, ‖H j k‖ := by
  with_reducible exact gap_costs H hc hh e he ho
-/

/- PLANTED FALSE (must fail): one flat bit a beat leaves no column as it was.
theorem two_bits_open_planted [Nonempty κ] : ∃ H : ℕ → (Axis → ℝ) → Matrix (Fin 2 × κ) (Fin 2 × κ) ℂ,
    (∀ j, Continuous (H j)) ∧ (∀ j k, (H j k).IsHermitian) ∧ (∀ k, ∑ j ∈ Finset.range 16, ‖H j k‖ = Real.pi / 4) ∧
    ∀ k ∈ ball, ∀ x, x ≠ 0 → readBeat H k *ᵥ x ≠ x := by
  with_reducible exact two_bits_open (κ := κ)
-/

end CIRISHolon.NodeStays
