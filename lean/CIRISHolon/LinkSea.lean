/-
# The filled sea in a field on the links: its twist, and its exact Ward identity

`LinkTwist` proves the twist's period for every read of the torus's walk that the ramp's dress, as a conjugation,
leaves unchanged. This file takes the read RCA-GAUGE-CONE-1 makes, the energy of a filled sea: the sum over the
levels is formed and is blind to the dress, the beat holds on-site reads beside its hops, and the links carry any
field with the torus's period. The two gauge identities of that energy are theorems on the torus of every side, one
side for its three axes.

THE ENERGY IS THAT RUN'S. Its amendment 1 (`conformance/unify/RCA_GAUGE_CONE1_AMENDMENT1.md`, A1, A3, A4) takes the
levels `exp(-i ω)` of the beat, fills those whose `ω` is negative, calls the sum of their `ω` the energy `E_sea`, and
reads the static response as the second derivative of that energy in a field on the hops of one axis: a uniform field,
the twist, for `K_xx(0, 0)`, and a wave along another axis for `K_xx(0, q)`. `seaEnergy` is that sum, `seaIn` is it in
a link field, `seaAt` is it in the twist, and `rcaBeat` is that run's own operator. Items 5 and 8 are about the first of
the two responses. The wave of item 7 runs along its own axis, so it is not the second, and no statement here gives the
second's value. `seaIn`, `seaAt` and items 4 to 9 are for the phase with one unit of the charge on every component, as
that run takes it; every complex-linear on-site read passes that phase (`passes_phase`).

## PROVED

1. `sites`, `finrank_torus`: THE TORUS'S FIELDS of side `n` are a complex space, the functions of the sites counted
   modulo `n`, with `n³` times the dimension of one site's values.
2. `levelSum`, `levelSum_count`, `levelSum_trace`, `mem_roots_iff_level`: A SUM OVER THE LEVELS of a linear map of
   those fields, each level as often as it is a root of the characteristic polynomial. There are as many as the
   fields have dimensions, their own sum is the trace, and they are `LinkTwist.levels`. `levelSum_conj`,
   `dressBlind_levelSum`: the sum does not see a linear change of the fields, so it is blind to the dress, for every
   function of a level and every charge whose action passes complex numbers. A trace and a sea's energy are both of
   this kind.
3. `torusBeat_twist`, `torusBeat_twist_period`, `torusBeat_twist_sum_zero`: THE BEAT IS A LIST OF HOPS AND ON-SITE
   READS (`Move`). Where the reads pass the charge the beat in `θ + θ₀` is the beat in `θ` dressed, for every `θ₀`
   whose `L`-fold turns no value, so a read of the beat that is blind to the dress has the twist's period.
   `beatIn_gauge`, `levelSum_gauge`: the same beat, its reads passing the charge, in any link field with the torus's
   period: the transformation of sites and links by a site function with that period passes through it, and where the
   charge's action passes complex numbers no sum over the levels sees it. `beatIn_linear`, `seaIn_levels`: where the
   spin rule passes them too the beat is a linear map in every such field, so what is summed is its levels.
4. `waves`, `torusBeat_waves`, `levelSum_waves`: ONE WAVE NUMBER AT A TIME. A sum over the levels of the beat in the
   uniform angle `θ` is the sum, over the `n³` wave numbers `k = 2πq/n`, of the sum over the levels of the beat at
   `k - θ` (`beatAt`). The run's instrument adds up, over the same wave numbers, the second derivative in the twist of
   the sea's terms (amendment 1, A4).
5. `seaAt_period`, `sea_differences_sum_zero`: THE TWIST. The sea's energy has the period `2π/n` in the twist, for
   every list of hops and complex-linear on-site reads and about every uniform angle, and its second differences at
   the steps of one period sum to zero, about every start. No smoothness is asked: the sum telescopes, and it says no
   more of the sea than the period does.
   `sea_curvature_average_zero`: the second derivative integrates to zero over the period where the first is
   differentiable and the second continuous.
6. `sea_ward`, `sea_ward_response`: THE EXACT WARD IDENTITY. The sea's energy is the same in a link field with the
   torus's period and in that field with the change of a site function added, for every site function with the period.
   So its second response, to that change and to any other such field, is zero about every such field. The energy is
   differentiated as it stands, so both parts of a response are in it: the current's, and the contact term's, which is
   the beat's own change at second order in the field. `sea_ward_wave`: so it is at every wave number of the torus, at
   every amplitude. The period is needed: a twist is the change of a ramp, which has the torus's period at no twist but
   zero (`LinkField.uniform_add`, `LinkField.ramp_period`), and for `cos m` not zero the energy of 8's first beat
   changes with the twist.
7. `sea_lengthwise`, `sea_lengthwise_wave`: A FIELD ALONG ITS OWN AXIS IS SEEN THROUGH ITS MEAN ALONE. A link field
   along an axis that depends on the place along that axis and on no other, with the torus's period, gives the energy
   of the twist by its mean. A wave along its own axis, a whole number of turns round the torus that the side does not
   divide, leaves the energy where it was at every amplitude.
8. `gapped_sea_curvature`, `meeting_sea_curvature`: THE POINTWISE AVERAGE WITH A GAP, AND WHERE LEVELS MEET, on the
   torus of side `N = 2n`, for a rotation by `m` with `sin m` not zero. A beat of two hops with that one rotation has
   a gap (`twoTurns_levels`, `gapped_off`); its curvature is `-N⁵ cos m / |sin m|` at twist zero and averages to zero.
   A beat whose second rotation undoes the first has, for `cos m` above zero, quasienergies that meet at `0`, the level
   `1`, at twist zero and nowhere else in the period, and a corner there (`meeting_only_at_zero`, `meeting_corner`); its
   second derivative, taken at each twist that has one, integrates to `2 N⁴ cos m` over the period. The second
   differences of both sum to zero.
9. `rcaBeat_hops`, `rcaSea_waves`, `rcaSea_period`, `rcaSea_differences`, `rcaSea_lengthwise`: THE RUN'S OWN BEAT,
   the walk's fifteen hops with the encounter after six of them, has the sum over the wave numbers, the period, the
   zero of the second differences and the lengthwise zero at every strength of the encounter's two rotations; and 6's
   Ward identity, which is for every list of hops and complex-linear on-site reads, holds of it at every strength.
   `rca_level_circle`: each of its levels is `exp(-i ω)` with `ω` its quasienergy.
   It is the beat of the run of 2026-12-15. The rerun of 2026-12-21 has each encounter one hop earlier, after the hops
   1, 2, 6, 7, 11 and 12 counted from 0, and not after 2, 3, 7, 8, 12 and 13. That is another beat (`rcaPlaces`), and
   the period, the lengthwise zero and the Ward identity hold of it too (`rcaPlaces_sea`).
   `rcaBeat_on_the_cut`, `rca_cut_at_half_period`: at the wave number `(π/2, 0, 0)` it multiplies every value with
   three equal copies by `-1`, so on side 6 a level is on the cut at half the twist's period along the first axis.
   That pair on the cut is `conformance/unify/RCA_GAUGE_CONE1_OBSTRUCTION.md`'s; here it is a theorem at every
   strength, and it is joined to the twist. It is of the first beat alone: on the rerun's the identity at that wave
   number fails (`conformance/unify/RCA_GAUGE_CONE1_RESULTS_places_amend.md`, section 3).
10. `moved_no_period`, `moved_lengthwise`: AN ENCOUNTER THAT MOVES THE CHARGE IS SEEN BY BOTH IDENTITIES. Two words,
   one with a unit of the charge and one with none, change places after each of two hops. A period of the twist
   takes the sea's energy from `0` to `-4π (2n)³`, and on side 2 the field `A, -A` along its own axis takes it from
   `0` to `-16 |A|`, for `|A|` below `π`. They are planted faults for a gate on either identity.

## WHAT THIS DOES NOT GIVE

* A run. No number of RCA-GAUGE-CONE-1 is proved here, its `K_xx(0, 0)` of `-136.23` at side 6 among them: that is
  the second derivative of `rcaSea 6 (-π/72) (π/96) 0` at twist zero, over `6³`, one twist of an energy whose second
  differences sum to zero over the period (`rcaSea_differences`).
* All that `GANTT.md`'s B11 asks. Met here, for one walker's filled sea in a field that does not change with time: the
  identity for the change of every site function with the torus's period, so at every wave number, at every amplitude
  and about every link field with that period, with the contact term inside the response. A hop of two half-cells
  gathers its two links one by one (`LinkField.along`), and the identity is for links so gathered. In a field that
  changes with time, at every frequency, it is `LinkTime`'s. Owed is the run: on the instrument B8, B9 and B10 use; with
  the contact term left out as its planted fault, for no statement here takes the response apart and the faults of 10
  move a charge; and with the twist average. The period decides it for the second differences, the energy being one
  number at both its ends (`rcaSea_period`, `rcaSea_differences`). It does not decide it for the second derivative,
  which over `n³` is the amendment's `K_xx(0, 0)` (A3, A4): the sea of 8's second beat has the period too, and for
  `sin m` not zero and `cos m` above zero its second derivative integrates over it to `2 N⁴ cos m`, which is not zero
  (`meeting_sea_curvature`).
* That the run's sea is smooth in the twist, or that its second derivative averages to zero over the twist.
  `rca_cut_at_half_period` puts a level on the cut inside the period; what the energy does there is not stated, and
  `sea_curvature_average_zero` takes smoothness as its hypothesis. The differences and the Ward identity ask none.
* The amendment's open interval. It takes `ω` in `(-π, π)`; a level at `-1` is counted here with `ω = -π`, in the
  sea. Where two levels `exp(iω)` and `exp(-iω)` meet at `-1` at one twist and are apart at the twists beside it, the
  sea holds both there: their part of the energy is `-2π` at that twist (`seaShare_cut`) and goes to `-π` from either
  side of it (`seaShare_pair`).
* The size and the sign of the response to a field across its axis. The Ward identity says which responses are zero and
  no more.
* Items 4 to 9 for a sea in quarter turns, or of parts with different units of the charge: `seaIn` and `seaAt` are in
  real angles, with one unit on every component. `levelSum_gauge` and `dressBlind_levelSum` are for every charge whose
  action passes complex numbers, the quarter turns and the words' charges among them, and `levelSum_lengthwise` for
  every such charge in real angles; the energy of a sea of parts with different units is worked out on the beats of 10
  alone.
* Walkers that meet. The sea fills one walker's levels, as the run takes it. The levels of any number of walkers that
  meet are `LinkCrew`'s: for every rule where they stand, their reads and their meeting, that passes the crew's turns
  (`LinkCrew.KeepsCrew`), no site function moves one (`LinkCrew.crew_level`).

## RELATIONAL

The thing is the set: the torus's fields, the link field and the reads together. No reader enters; an on-site read is
a map of one site's value. The joint held is the energy of the fields in their links, one number of both, and what is
proved is that it does not move when the two are transformed together.

## CREDIT

The energy of a filled sea in the twist, and its period: Byers and Yang (1961); Kohn (1964). The sum of the negative
levels of a hopping matrix as a function of the phases on its links, which it sees through their fluxes alone: Lieb and
Loss (1993); Lieb (1994). Link phases on a walk's steps with exact gauge invariance: Cedzich, Geib, Werner and Werner
(2019); Arrighi, Bény and Farrelly (2020). That a response to a change of gauge is zero: Ward (1950) and Takahashi
(1957), for the vertex of quantum electrodynamics; on a lattice, the current's part against the contact term's:
Scalapino, White and Zhang (1993). The corner of such an energy where levels cross, the sawtooth of a ring's current:
Büttiker, Imry and Landauer (1983); Cheung, Gefen, Riedel and Shih (1988). The phase on a hop: Peierls (1933). The
beat of two hops with a rotation after each (8) has at each wave number the levels of the split-step walk of Kitagawa,
Rudner, Berg and Demler (2010), named in `PRIOR_ART.md`, "Methods and instruments used". The operator, the energy and
its response are RCA-GAUGE-CONE-1's (`conformance/unify/RCA_GAUGE_CONE1_AMENDMENT1.md`). What was read of each source,
and which has a row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/

import CIRISHolon.LinkKernel
import Mathlib.LinearAlgebra.Charpoly.ToMatrix
import Mathlib.LinearAlgebra.Matrix.Charpoly.Eigs
import Mathlib.LinearAlgebra.Eigenspace.Zero
import Mathlib.Analysis.SpecialFunctions.Complex.CircleAddChar
import Mathlib.Analysis.SpecialFunctions.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.InverseDeriv

namespace CIRISHolon.LinkSea

open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkTwist CIRISHolon.LinkKernel CIRISHolon.WordCurrent
  CIRISHolon.WalkCurrent

noncomputable section

/-! ## 1. The torus's fields as a space -/

section Space

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- The fields of the torus of side `L`, as a subspace of the grid's fields. -/
def torusSpace (L : ℤ) (V : Type) [AddCommGroup V] [Module ℂ V] : Submodule ℂ (Site → V) where
  carrier := {ψ | OnTorus L ψ}
  zero_mem' := fun _ _ => rfl
  add_mem' := fun {ψ φ} hψ hφ a x => by
    show ψ (move a L x) + φ (move a L x) = ψ x + φ x
    rw [hψ a x, hφ a x]
  smul_mem' := fun z ψ hψ a x => by
    show z • ψ (move a L x) = z • ψ x
    rw [hψ a x]

instance (L : ℤ) : AddCommGroup (Torus L V) := inferInstanceAs (AddCommGroup (torusSpace L V))

instance (L : ℤ) : Module ℂ (Torus L V) := inferInstanceAs (Module ℂ (torusSpace L V))

theorem torus_add_val (L : ℤ) (ψ φ : Torus L V) (x : Site) : (ψ + φ).1 x = ψ.1 x + φ.1 x := rfl

theorem torus_smul_val (L : ℤ) (z : ℂ) (ψ : Torus L V) (x : Site) : (z • ψ).1 x = z • ψ.1 x := rfl

omit [AddCommGroup V] [Module ℂ V] in
/-- A field of the torus has the same value a whole number of sides away, along one axis. -/
theorem onTorus_turns (L : ℤ) (ψ : Site → V) (h : OnTorus L ψ) (a : Axis) (m : ℤ) :
    ∀ x, ψ (move a (m * L) x) = ψ x := by
  induction m using Int.induction_on with
  | zero => intro x; rw [zero_mul, move_zero]
  | succ k ih =>
    intro x
    have e : move a (((k : ℤ) + 1) * L) x = move a L (move a ((k : ℤ) * L) x) := by
      rw [move_move, show L + (k : ℤ) * L = ((k : ℤ) + 1) * L by ring]
    rw [e, h, ih]
  | pred k ih =>
    intro x
    have e : move a (-(k : ℤ) * L) x = move a L (move a ((-(k : ℤ) - 1) * L) x) := by
      rw [move_move, show L + (-(k : ℤ) - 1) * L = -(k : ℤ) * L by ring]
    rw [← h a (move a ((-(k : ℤ) - 1) * L) x), ← e, ih]

omit [AddCommGroup V] [Module ℂ V] in
/-- A field of the torus of side `n` depends on a site through its places modulo `n`. -/
theorem onTorus_mod (n : ℕ) (ψ : Site → V) (h : OnTorus (n : ℤ) ψ) (x : Site) :
    ψ (fun a => x a % (n : ℤ)) = ψ x := by
  have e : x = move 0 (x 0 / (n : ℤ) * (n : ℤ)) (move 1 (x 1 / (n : ℤ) * (n : ℤ))
      (move 2 (x 2 / (n : ℤ) * (n : ℤ)) (fun a => x a % (n : ℤ)))) := by
    funext b
    have hb := Int.emod_add_mul_ediv (x b) (n : ℤ)
    fin_cases b <;> simp [move] at * <;> linarith
  conv_rhs => rw [e]
  rw [onTorus_turns _ _ h, onTorus_turns _ _ h, onTorus_turns _ _ h]

/-- The field of the torus of side `n` with given values at the sites counted modulo `n`. -/
def unroll (n : ℕ) (V : Type) [AddCommGroup V] [Module ℂ V] : ((Axis → ZMod n) → V) →ₗ[ℂ] Torus (n : ℤ) V where
  toFun φ := ⟨fun x => φ (fun a => ((x a : ℤ) : ZMod n)), fun a x => by
    show φ (fun b => ((move a (n : ℤ) x b : ℤ) : ZMod n)) = φ (fun b => ((x b : ℤ) : ZMod n))
    congr 1
    funext b
    by_cases hb : b = a
    · simp [move, hb]
    · simp [move, hb]⟩
  map_add' _ _ := rfl
  map_smul' _ _ := rfl

theorem unroll_apply (n : ℕ) (φ : (Axis → ZMod n) → V) (x : Site) :
    (unroll n V φ).1 x = φ (fun a => ((x a : ℤ) : ZMod n)) := rfl

theorem unroll_injective (n : ℕ) : Function.Injective (unroll n V) := by
  intro φ χ h
  funext z
  have hz : z = fun a => (((ZMod.cast (z a) : ℤ)) : ZMod n) := by
    funext a
    simp
  rw [hz, ← unroll_apply n φ (fun a => (ZMod.cast (z a) : ℤ)), ← unroll_apply n χ (fun a => (ZMod.cast (z a) : ℤ)), h]

theorem unroll_surjective (n : ℕ) [NeZero n] : Function.Surjective (unroll n V) := by
  intro ψ
  refine ⟨fun z => ψ.1 (fun a => ((z a).val : ℤ)), ?_⟩
  apply Subtype.ext
  funext x
  rw [unroll_apply]
  have e : (fun a => ((((x a : ℤ) : ZMod n)).val : ℤ)) = fun a => x a % (n : ℤ) := by
    funext a
    exact ZMod.val_intCast (x a)
  rw [e]
  exact onTorus_mod n ψ.1 ψ.2 x

/-- **The torus's fields are the functions of the sites counted modulo the side.** -/
def sites (n : ℕ) [NeZero n] (V : Type) [AddCommGroup V] [Module ℂ V] :
    ((Axis → ZMod n) → V) ≃ₗ[ℂ] Torus (n : ℤ) V :=
  LinearEquiv.ofBijective (unroll n V) ⟨unroll_injective n, unroll_surjective n⟩

instance (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] : FiniteDimensional ℂ (Torus (n : ℤ) V) :=
  LinearEquiv.finiteDimensional (sites n V)

/-- **The torus's fields have `n³` times the dimension of one site's values.** -/
theorem finrank_torus (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] :
    Module.finrank ℂ (Torus (n : ℤ) V) = n ^ 3 * Module.finrank ℂ V := by
  rw [← LinearEquiv.finrank_eq (sites n V), Module.finrank_pi_fintype]
  simp [ZMod.card]

end Space

/-! ## 2. A sum over the levels -/

section Levels

/-- A number is a root of a map's characteristic polynomial exactly when some value that is not zero is multiplied by
    it. -/
theorem mem_roots_iff {W : Type} [AddCommGroup W] [Module ℂ W] [FiniteDimensional ℂ W] (f : W →ₗ[ℂ] W) (μ : ℂ) :
    μ ∈ (LinearMap.charpoly f).roots ↔ ∃ w : W, w ≠ 0 ∧ f w = μ • w := by
  have hdet : Polynomial.eval μ (LinearMap.charpoly f) = LinearMap.det (μ • LinearMap.id - f) := by
    rw [LinearMap.eval_charpoly, Algebra.algebraMap_eq_smul_one]
    rfl
  have hker : LinearMap.det (μ • LinearMap.id - f) = 0 ↔ ∃ w : W, w ≠ 0 ∧ μ • w - f w = 0 :=
    (LinearMap.hasEigenvalue_zero_tfae (μ • LinearMap.id - f)).out 4 6
  rw [Polynomial.mem_roots (LinearMap.charpoly_monic f).ne_zero, Polynomial.IsRoot.def, hdet, hker]
  exact exists_congr fun w => and_congr_right fun _ => ⟨fun h => (sub_eq_zero.mp h).symm, fun h => by rw [h, sub_self]⟩

variable {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G]

open Classical in
/-- **The sum of `g` over the levels of a map of the torus's fields**: over the roots of the map's characteristic
    polynomial, each as often as it is a root. `0` for a map that is not linear. -/
def levelSum (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (g : ℂ → M)
    (T : Torus (n : ℤ) V → Torus (n : ℤ) V) : M :=
  if h : ∃ f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V, ⇑f = T then
    ((LinearMap.charpoly h.choose).roots.map g).sum else 0

theorem levelSum_linear (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (g : ℂ → M)
    (f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V) :
    levelSum n g ⇑f = ((LinearMap.charpoly f).roots.map g).sum := by
  have h : ∃ f' : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V, ⇑f' = ⇑f := ⟨f, rfl⟩
  have e : h.choose = f := DFunLike.coe_injective h.choose_spec
  unfold levelSum
  rw [dif_pos h, e]

/-- **As many levels as the torus's fields have dimensions**, `n³` times the dimension of one site's values. -/
theorem levelSum_count (n : ℕ) [NeZero n] [FiniteDimensional ℂ V]
    (f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V) :
    levelSum n (fun _ => (1 : ℕ)) ⇑f = n ^ 3 * Module.finrank ℂ V := by
  rw [levelSum_linear, Multiset.map_const', Multiset.sum_replicate, smul_eq_mul, mul_one,
    ← finrank_torus n, ← LinearMap.charpoly_natDegree f]
  exact (Polynomial.splits_iff_card_roots.mp (IsAlgClosed.splits _))

/-- **The sum of the levels themselves is the trace.** -/
theorem levelSum_trace (n : ℕ) [NeZero n] [FiniteDimensional ℂ V]
    (f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V) :
    levelSum n (fun μ : ℂ => μ) ⇑f = LinearMap.trace ℂ _ f := by
  classical
  rw [levelSum_linear, Multiset.map_id', LinearMap.trace_eq_matrix_trace ℂ (Module.finBasis ℂ _) f,
    Matrix.trace_eq_sum_roots_charpoly, LinearMap.charpoly_toMatrix]

/-- **The roots summed over are the walk's levels**: a number is a root of the characteristic polynomial exactly
    when some field that is not zero is multiplied by it (`LinkTwist.levels`). -/
theorem mem_roots_iff_level (n : ℕ) [NeZero n] [FiniteDimensional ℂ V]
    (f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V) (μ : ℂ) :
    μ ∈ (LinearMap.charpoly f).roots ↔ μ ∈ levels (n : ℤ) ⇑f := by
  rw [mem_roots_iff]
  constructor
  · rintro ⟨ψ, hne, h⟩
    exact ⟨ψ, h, fun h0 => hne (Subtype.ext h0)⟩
  · rintro ⟨ψ, h, hne⟩
    exact ⟨ψ, fun h0 => hne (congrArg Subtype.val h0), h⟩

/-- **A sum over the levels does not see a linear change of the fields.** -/
theorem levelSum_conj (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (g : ℂ → M)
    (e : Torus (n : ℤ) V ≃ₗ[ℂ] Torus (n : ℤ) V) (T : Torus (n : ℤ) V → Torus (n : ℤ) V) :
    levelSum n g (fun ψ => e (T (e.symm ψ))) = levelSum n g T := by
  by_cases h : ∃ f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V, ⇑f = T
  · obtain ⟨f, rfl⟩ := h
    have e1 : (fun ψ => e (f (e.symm ψ))) = ⇑(e.conj f) := rfl
    rw [e1, levelSum_linear, levelSum_linear, LinearEquiv.charpoly_conj]
  · have h' : ¬ ∃ f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V, ⇑f = fun ψ => e (T (e.symm ψ)) := by
      rintro ⟨f, hf⟩
      apply h
      refine ⟨e.symm.conj f, ?_⟩
      funext ψ
      show e.symm (f (e ψ)) = T ψ
      rw [hf]
      simp only [LinearEquiv.symm_apply_apply]
    unfold levelSum
    rw [dif_neg h, dif_neg h']

/-- The dress as a linear bijection of the torus's fields, where the charge's action passes complex numbers. -/
def dressL {S : Spin V} (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) : Torus L V ≃ₗ[ℂ] Torus L V :=
  { torusDress c L θ₀ hθ₀ with
    map_add' := fun _ _ => Subtype.ext (funext fun _ => c.act_map_add _ _ _)
    map_smul' := fun z _ => Subtype.ext (funext fun _ => hlin _ z _) }

theorem dressL_apply {S : Spin V} (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (ψ : Torus L V) :
    dressL c hlin L θ₀ hθ₀ ψ = torusDress c L θ₀ hθ₀ ψ := rfl

theorem dressL_symm_apply {S : Spin V} (c : Charge S G)
    (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (L : ℤ) (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (ψ : Torus L V) :
    (dressL c hlin L θ₀ hθ₀).symm ψ = (torusDress c L θ₀ hθ₀).symm ψ := rfl

/-- **A sum over the levels is blind to the dress.** For every function `g` of a level, on the torus of every side and
    for every period of the twist, where one site's values have a finite dimension and the charge's action passes
    complex numbers. -/
theorem dressBlind_levelSum {S : Spin V} (c : Charge S G)
    (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v) (n : ℕ) [NeZero n] [FiniteDimensional ℂ V]
    (θ₀ : Axis → G) (hθ₀ : ∀ a v, c.act ((n : ℤ) • θ₀ a) v = v) {M : Type} [AddCommMonoid M] (g : ℂ → M) :
    DressBlind c (n : ℤ) θ₀ hθ₀ (levelSum (V := V) n g) := by
  exact fun T => levelSum_conj n g (dressL c hlin (n : ℤ) θ₀ hθ₀) T

end Levels

/-! ## 3. The beat with its on-site reads, in a link field -/

section Beat

variable {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G]

/-- A move of a beat on the torus: a hop of the walk, or an on-site read, one linear map of the value at every
    site. -/
inductive Move (V : Type) [AddCommGroup V] [Module ℂ V]
  | hop (s : SubStep) : Move V
  | read (R : V →ₗ[ℂ] V) : Move V

/-- A read passes the charge when it commutes with the charge's action; a hop asks nothing. -/
def Move.Passes {S : Spin V} (c : Charge S G) : Move V → Prop
  | .hop _ => True
  | .read R => ∀ g v, R (c.act g v) = c.act g (R v)

/-- An on-site read of a field of the torus. -/
def readT (L : ℤ) (R : V →ₗ[ℂ] V) (ψ : Torus L V) : Torus L V :=
  ⟨fun x => R (ψ.1 x), fun a x => congrArg R (ψ.2 a x)⟩

/-- One move of the torus's fields in the uniform link angle `θ`. -/
def moveT (S : Spin V) (c : Charge S G) (L : ℤ) (θ : Axis → G) : Move V → Torus L V → Torus L V
  | .hop s => torusRun S c L θ [s]
  | .read R => readT L R

/-- **The beat of the torus in the uniform link angle `θ`**: a list of hops and on-site reads, in order. -/
def torusBeat (S : Spin V) (c : Charge S G) (L : ℤ) (θ : Axis → G) : List (Move V) → Torus L V → Torus L V
  | [] => fun ψ => ψ
  | m :: l => fun ψ => torusBeat S c L θ l (moveT S c L θ m ψ)

/-- **The beat in `θ + θ₀` is the beat in `θ`, dressed**, for every `θ₀` whose `L`-fold turns no value and for reads
    that pass the charge. -/
theorem torusBeat_twist (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) :
    ∀ (l : List (Move V)), (∀ m ∈ l, m.Passes c) → ∀ ψ : Torus L V,
      torusBeat S c L (fun a => θ a + θ₀ a) l (torusDress c L θ₀ hθ₀ ψ)
        = torusDress c L θ₀ hθ₀ (torusBeat S c L θ l ψ)
  | [], _, _ => rfl
  | m :: l, hl, ψ => by
    have h1 : moveT S c L (fun a => θ a + θ₀ a) m (torusDress c L θ₀ hθ₀ ψ)
        = torusDress c L θ₀ hθ₀ (moveT S c L θ m ψ) := by
      cases m with
      | hop s => exact torusRun_twist S c L θ θ₀ hθ₀ [s] ψ
      | read R => exact Subtype.ext (funext fun x => hl _ List.mem_cons_self (ramp θ₀ x) (ψ.1 x))
    show torusBeat S c L (fun a => θ a + θ₀ a) l (moveT S c L (fun a => θ a + θ₀ a) m (torusDress c L θ₀ hθ₀ ψ))
      = torusDress c L θ₀ hθ₀ (torusBeat S c L θ l (moveT S c L θ m ψ))
    rw [h1]
    exact torusBeat_twist S c L θ θ₀ hθ₀ l (fun m' hm' => hl m' (List.mem_cons_of_mem _ hm')) _

/-- **The period, for a beat with reads that pass the charge.** For every `θ₀` whose `L`-fold turns no value, a read
    blind to the dress of `θ₀` takes the same value on the beat in `θ + θ₀` as on the beat in `θ`. -/
theorem torusBeat_twist_period (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List (Move V)) (hl : ∀ m ∈ l, m.Passes c) {M : Type}
    (Φ : (Torus L V → Torus L V) → M) (hΦ : DressBlind c L θ₀ hθ₀ Φ) :
    Φ (torusBeat S c L (fun a => θ a + θ₀ a) l) = Φ (torusBeat S c L θ l) := by
  have h : torusBeat S c L (fun a => θ a + θ₀ a) l
      = fun ψ => torusDress c L θ₀ hθ₀ (torusBeat S c L θ l ((torusDress c L θ₀ hθ₀).symm ψ)) := by
    funext ψ
    have h1 := torusBeat_twist S c L θ θ₀ hθ₀ l hl ((torusDress c L θ₀ hθ₀).symm ψ)
    rw [Equiv.apply_symm_apply] at h1
    exact h1
  rw [h]
  exact hΦ _

/- PLANTED FALSE (must fail): the period claimed for a beat whose reads do not pass the charge.
theorem torusBeat_twist_period_planted (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List (Move V)) {M : Type}
    (Φ : (Torus L V → Torus L V) → M) (hΦ : DressBlind c L θ₀ hθ₀ Φ) :
    Φ (torusBeat S c L (fun a => θ a + θ₀ a) l) = Φ (torusBeat S c L θ l) :=
  torusBeat_twist_period S c L θ θ₀ hθ₀ l (fun _ _ => trivial) Φ hΦ
-/

/-- **The twist average, for a beat with reads that pass the charge.** With `N` steps of `δ` making one period, the
    second difference in the twist of a read blind to that period's dress, summed over the `N` twists, is zero. -/
theorem torusBeat_twist_sum_zero {M : Type} [AddCommGroup M] (S : Spin V) (c : Charge S G) (L : ℤ) (θ δ : Axis → G)
    (N : ℕ) (hδ : ∀ a v, c.act (L • ((N : ℤ) • δ a)) v = v) (l : List (Move V)) (hl : ∀ m ∈ l, m.Passes c)
    (Φ : (Torus L V → Torus L V) → M) (hΦ : DressBlind c L (fun a => (N : ℤ) • δ a) hδ Φ) :
    ∑ j ∈ Finset.range N,
      ((Φ (torusBeat S c L (fun a => θ a + ((j : ℤ) + 1) • δ a) l)
          - Φ (torusBeat S c L (fun a => θ a + (j : ℤ) • δ a) l))
        - (Φ (torusBeat S c L (fun a => θ a + (j : ℤ) • δ a) l)
          - Φ (torusBeat S c L (fun a => θ a + ((j : ℤ) - 1) • δ a) l))) = 0 := by
  refine twist_average_zero (fun j : ℤ => Φ (torusBeat S c L (fun a => θ a + j • δ a) l)) N ?_
  intro j
  show Φ (torusBeat S c L (fun a => θ a + (j + (N : ℤ)) • δ a) l) = Φ (torusBeat S c L (fun a => θ a + j • δ a) l)
  have e : (fun a => θ a + (j + (N : ℤ)) • δ a) = fun a => (θ a + j • δ a) + (N : ℤ) • δ a := by
    funext a
    rw [add_zsmul, add_assoc]
  rw [e]
  exact torusBeat_twist_period S c L (fun a => θ a + j • δ a) (fun a => (N : ℤ) • δ a) hδ l hl Φ hΦ

/-- The beat as a linear map, where the spin rule and the charge's action pass complex numbers. -/
theorem torusBeat_linear (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (c : Charge S G)
    (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v) (L : ℤ) (θ : Axis → G) :
    ∀ l : List (Move V), ∃ f : Torus L V →ₗ[ℂ] Torus L V, ⇑f = torusBeat S c L θ l
  | [] => ⟨LinearMap.id, rfl⟩
  | m :: l => by
    obtain ⟨f, hf⟩ := torusBeat_linear S hup hdn c hlin L θ l
    have hm : ∃ f₁ : Torus L V →ₗ[ℂ] Torus L V, ⇑f₁ = moveT S c L θ m := by
      cases m with
      | hop s =>
        refine ⟨⟨⟨torusRun S c L θ [s], ?_⟩, ?_⟩, rfl⟩
        · intro ψ φ
          apply Subtype.ext
          funext x
          show S.up s.axis (c.act _ (ψ.1 _ + φ.1 _)) + S.dn s.axis (c.act _ (ψ.1 _ + φ.1 _))
            = (S.up s.axis (c.act _ (ψ.1 _)) + S.dn s.axis (c.act _ (ψ.1 _)))
              + (S.up s.axis (c.act _ (φ.1 _)) + S.dn s.axis (c.act _ (φ.1 _)))
          rw [c.act_map_add, c.act_map_add, S.up_add, S.dn_add]
          abel
        · intro z ψ
          apply Subtype.ext
          funext x
          show S.up s.axis (c.act _ (z • ψ.1 _)) + S.dn s.axis (c.act _ (z • ψ.1 _))
            = z • (S.up s.axis (c.act _ (ψ.1 _)) + S.dn s.axis (c.act _ (ψ.1 _)))
          rw [hlin, hlin, hup, hdn, smul_add]
      | read R =>
        exact ⟨⟨⟨readT L R, fun ψ φ => Subtype.ext (funext fun x => R.map_add _ _)⟩,
          fun z ψ => Subtype.ext (funext fun x => R.map_smul z _)⟩, rfl⟩
    obtain ⟨f₁, hf₁⟩ := hm
    refine ⟨f ∘ₗ f₁, ?_⟩
    funext ψ
    show f (f₁ ψ) = torusBeat S c L θ l (moveT S c L θ m ψ)
    rw [hf, hf₁]

/-! ### Any link field with the torus's period -/

/-- One move of the torus's fields in a link field with the torus's period. -/
def moveIn (S : Spin V) (c : Charge S G) (L : ℤ) (u : Links G) (hu : LinksOnTorus L u) :
    Move V → Torus L V → Torus L V
  | .hop s => fun ψ => ⟨linkHop S c u s.axis s.size ψ.1, onTorus_linkHop_links S c L u hu s.axis s.size ψ.1 ψ.2⟩
  | .read R => readT L R

/-- **The beat of the torus in a link field**: a list of hops and on-site reads, in order. -/
def beatIn (S : Spin V) (c : Charge S G) (L : ℤ) (u : Links G) (hu : LinksOnTorus L u) :
    List (Move V) → Torus L V → Torus L V
  | [] => fun ψ => ψ
  | m :: l => fun ψ => beatIn S c L u hu l (moveIn S c L u hu m ψ)

omit [AddCommGroup G] in
theorem uniform_onTorus (L : ℤ) (θ : Axis → G) : LinksOnTorus L (uniform θ) := fun _ _ _ => rfl

/-- In a uniform link angle it is the beat of that angle. -/
theorem beatIn_uniform (S : Spin V) (c : Charge S G) (L : ℤ) (θ : Axis → G) (hu : LinksOnTorus L (uniform θ)) :
    ∀ (l : List (Move V)) (ψ : Torus L V), beatIn S c L (uniform θ) hu l ψ = torusBeat S c L θ l ψ
  | [], _ => rfl
  | m :: l, ψ => by
    have h : moveIn S c L (uniform θ) hu m ψ = moveT S c L θ m ψ := by
      cases m <;> rfl
    show beatIn S c L (uniform θ) hu l (moveIn S c L (uniform θ) hu m ψ) = torusBeat S c L θ l (moveT S c L θ m ψ)
    rw [h, beatIn_uniform S c L θ hu l]

/-- The transformation of the torus's sites by a site function with the torus's period: a bijection. -/
def siteTurn {S : Spin V} (c : Charge S G) (L : ℤ) (g : Site → G) (hg : OnTorus L g) : Equiv.Perm (Torus L V) where
  toFun ψ := ⟨gaugeField c g ψ.1, fun a x => by
    show c.act (g (move a L x)) (ψ.1 (move a L x)) = c.act (g x) (ψ.1 x)
    rw [hg a x, ψ.2 a x]⟩
  invFun ψ := ⟨gaugeField c (fun x => -(g x)) ψ.1, fun a x => by
    show c.act (-(g (move a L x))) (ψ.1 (move a L x)) = c.act (-(g x)) (ψ.1 x)
    rw [hg a x, ψ.2 a x]⟩
  left_inv ψ := Subtype.ext (gaugeField_neg c g ψ.1)
  right_inv ψ := Subtype.ext (gaugeField_neg' c g ψ.1)

/-- Under a site function with the torus's period the transformed links have that period exactly when the links have
    it. -/
theorem gaugeLinks_onTorus (L : ℤ) (g : Site → G) (hg : OnTorus L g) (u : Links G) :
    LinksOnTorus L (gaugeLinks g u) ↔ LinksOnTorus L u := by
  have e : ∀ (b a : Axis) (x : Site), g (move a 1 (move b L x)) = g (move a 1 x) := fun b a x => by
    rw [move_comm a b 1 L x, hg b]
  constructor
  · intro h b a x
    have h1 : u a (move b L x) + g (move a 1 (move b L x)) - g (move b L x) = u a x + g (move a 1 x) - g x := h b a x
    rw [e, hg b x] at h1
    exact add_right_cancel (sub_left_inj.mp h1)
  · intro h b a x
    show u a (move b L x) + g (move a 1 (move b L x)) - g (move b L x) = u a x + g (move a 1 x) - g x
    rw [e, hg b x, h b a x]

/-- **The transformation of sites and links passes through the beat of the torus**, for a site function and links with
    the torus's period and for reads that pass the charge. -/
theorem beatIn_gauge (S : Spin V) (c : Charge S G) (L : ℤ) (g : Site → G) (hg : OnTorus L g) (u : Links G)
    (hu : LinksOnTorus L u) (hu' : LinksOnTorus L (gaugeLinks g u)) :
    ∀ (l : List (Move V)), (∀ m ∈ l, m.Passes c) → ∀ ψ : Torus L V,
      beatIn S c L (gaugeLinks g u) hu' l (siteTurn c L g hg ψ) = siteTurn c L g hg (beatIn S c L u hu l ψ)
  | [], _, _ => rfl
  | m :: l, hl, ψ => by
    have h1 : moveIn S c L (gaugeLinks g u) hu' m (siteTurn c L g hg ψ)
        = siteTurn c L g hg (moveIn S c L u hu m ψ) := by
      cases m with
      | hop s => exact Subtype.ext (linkHop_gauge S c g u s.axis s.size ψ.1)
      | read R => exact Subtype.ext (funext fun x => hl _ List.mem_cons_self (g x) (ψ.1 x))
    show beatIn S c L (gaugeLinks g u) hu' l (moveIn S c L (gaugeLinks g u) hu' m (siteTurn c L g hg ψ))
      = siteTurn c L g hg (beatIn S c L u hu l (moveIn S c L u hu m ψ))
    rw [h1]
    exact beatIn_gauge S c L g hg u hu hu' l (fun m' hm' => hl m' (List.mem_cons_of_mem _ hm')) _

/-- The beat in a link field with the torus's period as a linear map, where the spin rule and the charge's action pass
    complex numbers. There a sum over its levels is over the roots of its characteristic polynomial, and `levelSum`'s
    `0` for a map that is not linear is not used. -/
theorem beatIn_linear (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (c : Charge S G)
    (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v) (L : ℤ) (u : Links G) (hu : LinksOnTorus L u) :
    ∀ l : List (Move V), ∃ f : Torus L V →ₗ[ℂ] Torus L V, ⇑f = beatIn S c L u hu l
  | [] => ⟨LinearMap.id, rfl⟩
  | m :: l => by
    obtain ⟨f, hf⟩ := beatIn_linear S hup hdn c hlin L u hu l
    have hm : ∃ f₁ : Torus L V →ₗ[ℂ] Torus L V, ⇑f₁ = moveIn S c L u hu m := by
      cases m with
      | hop s =>
        refine ⟨⟨⟨moveIn S c L u hu (.hop s), ?_⟩, ?_⟩, rfl⟩
        · intro ψ φ
          apply Subtype.ext
          funext x
          show S.up s.axis (c.act _ (ψ.1 _ + φ.1 _)) + S.dn s.axis (c.act _ (ψ.1 _ + φ.1 _))
            = (S.up s.axis (c.act _ (ψ.1 _)) + S.dn s.axis (c.act _ (ψ.1 _)))
              + (S.up s.axis (c.act _ (φ.1 _)) + S.dn s.axis (c.act _ (φ.1 _)))
          rw [c.act_map_add, c.act_map_add, S.up_add, S.dn_add]
          abel
        · intro z ψ
          apply Subtype.ext
          funext x
          show S.up s.axis (c.act _ (z • ψ.1 _)) + S.dn s.axis (c.act _ (z • ψ.1 _))
            = z • (S.up s.axis (c.act _ (ψ.1 _)) + S.dn s.axis (c.act _ (ψ.1 _)))
          rw [hlin, hlin, hup, hdn, smul_add]
      | read R =>
        exact ⟨⟨⟨readT L R, fun ψ φ => Subtype.ext (funext fun x => R.map_add _ _)⟩,
          fun z ψ => Subtype.ext (funext fun x => R.map_smul z _)⟩, rfl⟩
    obtain ⟨f₁, hf₁⟩ := hm
    refine ⟨f ∘ₗ f₁, ?_⟩
    funext ψ
    show f (f₁ ψ) = beatIn S c L u hu l (moveIn S c L u hu m ψ)
    rw [hf, hf₁]

/-- **A sum over the levels does not see the transformation.** For every function `F` of a level, every link field with
    the torus's period, every site function `g` with that period and every list of hops and of reads that pass the
    charge, where the charge's action passes complex numbers. The spin rule is not asked to pass them: where the beat
    is not a linear map both sums are `levelSum`'s `0`, and where the spin rule passes them it is linear
    (`beatIn_linear`). -/
theorem levelSum_gauge (S : Spin V) (c : Charge S G) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (F : ℂ → M) (g : Site → G)
    (hg : OnTorus (n : ℤ) g) (u : Links G) (hu : LinksOnTorus (n : ℤ) u)
    (hu' : LinksOnTorus (n : ℤ) (gaugeLinks g u)) (l : List (Move V)) (hl : ∀ m ∈ l, m.Passes c) :
    levelSum n F (beatIn S c (n : ℤ) (gaugeLinks g u) hu' l) = levelSum n F (beatIn S c (n : ℤ) u hu l) := by
  let e : Torus (n : ℤ) V ≃ₗ[ℂ] Torus (n : ℤ) V :=
    { siteTurn c (n : ℤ) g hg with
      map_add' := fun _ _ => Subtype.ext (funext fun _ => c.act_map_add _ _ _)
      map_smul' := fun z _ => Subtype.ext (funext fun _ => hlin _ z _) }
  have h : beatIn S c (n : ℤ) (gaugeLinks g u) hu' l
      = fun ψ => e (beatIn S c (n : ℤ) u hu l (e.symm ψ)) := by
    funext ψ
    have h1 := beatIn_gauge S c (n : ℤ) g hg u hu hu' l hl ((siteTurn c (n : ℤ) g hg).symm ψ)
    rw [Equiv.apply_symm_apply] at h1
    exact h1
  rw [h]
  exact levelSum_conj n F e _

/- PLANTED FALSE (must fail): the same claimed for a beat whose reads do not pass the charge.
theorem levelSum_gauge_planted (S : Spin V) (c : Charge S G)
    (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v) (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type}
    [AddCommMonoid M] (F : ℂ → M) (g : Site → G) (hg : OnTorus (n : ℤ) g) (u : Links G)
    (hu : LinksOnTorus (n : ℤ) u) (hu' : LinksOnTorus (n : ℤ) (gaugeLinks g u)) (l : List (Move V)) :
    levelSum n F (beatIn S c (n : ℤ) (gaugeLinks g u) hu' l) = levelSum n F (beatIn S c (n : ℤ) u hu l) :=
  levelSum_gauge S c hlin n F g hg u hu hu' l (fun _ _ => trivial)
-/

end Beat

/-! ## 4. One wave number at a time -/

section Waves

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- The characteristic polynomial of a matrix of blocks down the diagonal is the product of the blocks'. -/
theorem charpoly_blocks {m o : Type} [Fintype m] [DecidableEq m] [Fintype o] [DecidableEq o]
    (M : o → Matrix m m ℂ) : (Matrix.blockDiagonal M).charpoly = ∏ k, (M k).charpoly := by
  unfold Matrix.charpoly
  rw [← Matrix.det_blockDiagonal]
  congr 1
  ext ⟨i, k⟩ ⟨j, k'⟩
  by_cases hk : k = k'
  · subst hk
    by_cases hij : i = j
    · subst hij
      simp [Matrix.charmatrix_apply, Matrix.blockDiagonal_apply]
    · simp [Matrix.charmatrix_apply, Matrix.blockDiagonal_apply, Matrix.diagonal_apply, hij]
  · simp [Matrix.charmatrix_apply, Matrix.blockDiagonal_apply, Matrix.diagonal_apply, hk]

/-- A linear map of its own at every place of a finite list: the characteristic polynomials multiply. -/
theorem charpoly_places {ι : Type} [Fintype ι] [DecidableEq ι] [FiniteDimensional ℂ V] (A : ι → V →ₗ[ℂ] V) :
    LinearMap.charpoly (LinearMap.pi fun z => A z ∘ₗ LinearMap.proj z : (ι → V) →ₗ[ℂ] (ι → V))
      = ∏ z, LinearMap.charpoly (A z) := by
  classical
  let b := Module.finBasis ℂ V
  let B := Pi.basis (fun _ : ι => b)
  let e : (Σ _ : ι, Fin (Module.finrank ℂ V)) ≃ Fin (Module.finrank ℂ V) × ι :=
    (Equiv.sigmaEquivProd _ _).trans (Equiv.prodComm _ _)
  have hM : LinearMap.toMatrix (B.reindex e) (B.reindex e)
      (LinearMap.pi fun z => A z ∘ₗ LinearMap.proj z : (ι → V) →ₗ[ℂ] (ι → V))
      = Matrix.blockDiagonal (fun z => LinearMap.toMatrix b b (A z)) := by
    ext ⟨i, z⟩ ⟨j, z'⟩
    have hb : (B.reindex e) (j, z') = B ⟨z', j⟩ := by
      rw [Module.Basis.reindex_apply]
      rfl
    have hr : ∀ φ : ι → V, ((B.reindex e).repr φ) (i, z) = b.repr (φ z) i := fun φ => rfl
    rw [LinearMap.toMatrix_apply, hb, hr, Matrix.blockDiagonal_apply, LinearMap.toMatrix_apply]
    show b.repr (A z (B ⟨z', j⟩ z)) i = _
    rw [Pi.basis_apply]
    by_cases hz : z = z'
    · subst hz
      simp
    · simp [hz, Pi.single_eq_of_ne hz]
  rw [← LinearMap.charpoly_toMatrix _ (B.reindex e), hM, charpoly_blocks]
  exact Finset.prod_congr rfl fun z _ => LinearMap.charpoly_toMatrix _ _

/-- The sum of `g` over the levels of a linear map of one site's values. -/
def levelsAt [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (g : ℂ → M) (A : V →ₗ[ℂ] V) : M :=
  ((LinearMap.charpoly A).roots.map g).sum

/-- The levels of a map that acts at every place of a finite list on its own are the places' levels together. -/
theorem levelsAt_places {ι : Type} [Fintype ι] [DecidableEq ι] [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M]
    (g : ℂ → M) (A : ι → V →ₗ[ℂ] V) :
    levelsAt g (LinearMap.pi fun z => A z ∘ₗ LinearMap.proj z : (ι → V) →ₗ[ℂ] (ι → V)) = ∑ z, levelsAt g (A z) := by
  unfold levelsAt
  rw [charpoly_places, Polynomial.roots_prod _ _
    (Finset.prod_ne_zero_iff.mpr fun z _ => (LinearMap.charpoly_monic (A z)).ne_zero), Multiset.map_bind,
    Multiset.sum_bind]
  rfl

/-- **A sum over the levels, place by place.** Where a linear identification of the torus's fields with the values at
    the places of a finite list takes the map apart, the sum over the levels is the sum of the places' sums. -/
theorem levelSum_places (n : ℕ) [NeZero n] {ι : Type} [Fintype ι] [DecidableEq ι] [FiniteDimensional ℂ V] {M : Type}
    [AddCommMonoid M] (g : ℂ → M) (e : (ι → V) ≃ₗ[ℂ] Torus (n : ℤ) V) (A : ι → V →ₗ[ℂ] V)
    (T : Torus (n : ℤ) V → Torus (n : ℤ) V) (hT : ∀ φ, T (e φ) = e fun z => A z (φ z)) :
    levelSum n g T = ∑ z, levelsAt g (A z) := by
  have h : T = ⇑(e.conj (LinearMap.pi fun z => A z ∘ₗ LinearMap.proj z : (ι → V) →ₗ[ℂ] (ι → V))) := by
    funext ψ
    have h1 := hT (e.symm ψ)
    rw [LinearEquiv.apply_symm_apply] at h1
    exact h1
  rw [h, levelSum_linear, LinearEquiv.charpoly_conj]
  exact levelsAt_places g A

/-- A number times the identity has that number for every level. -/
theorem levelsAt_scalar [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (g : ℂ → M) (z : ℂ) :
    levelsAt g (z • LinearMap.id : V →ₗ[ℂ] V) = Module.finrank ℂ V • g z := by
  have hr : (LinearMap.charpoly (z • LinearMap.id : V →ₗ[ℂ] V)).roots = Multiset.replicate (Module.finrank ℂ V) z := by
    rw [Multiset.eq_replicate]
    constructor
    · rw [← LinearMap.charpoly_natDegree (z • LinearMap.id : V →ₗ[ℂ] V)]
      exact Polynomial.splits_iff_card_roots.mp (IsAlgClosed.splits _)
    · intro μ hμ
      obtain ⟨w, hne, h⟩ := (mem_roots_iff _ μ).mp hμ
      have h1 : z • w = μ • w := h
      have h2 : (μ - z) • w = 0 := by rw [sub_smul, h1, sub_self]
      exact sub_eq_zero.mp ((smul_eq_zero.mp h2).resolve_right hne)
  unfold levelsAt
  rw [hr, Multiset.map_replicate, Multiset.sum_replicate]

/-- The plane wave of number `q` on the torus of side `n`, at a site counted modulo `n`: `exp(2πi q·z / n)`. -/
def plane (n : ℕ) [NeZero n] (q z : Axis → ZMod n) : ℂ := ZMod.stdAddChar (∑ a, q a * z a)

theorem plane_zero (n : ℕ) [NeZero n] (q : Axis → ZMod n) : plane n q 0 = 1 := by
  simp [plane]

theorem plane_add (n : ℕ) [NeZero n] (q z w : Axis → ZMod n) :
    plane n q (z + w) = plane n q z * plane n q w := by
  unfold plane
  rw [← AddChar.map_add_eq_mul, ← Finset.sum_add_distrib]
  congr 1
  exact Finset.sum_congr rfl fun a _ => mul_add _ _ _

/-- A plane wave summed over the sites is zero unless its number is zero. -/
theorem plane_sum (n : ℕ) [NeZero n] (q : Axis → ZMod n) :
    ∑ z : Axis → ZMod n, plane n q z = if q = 0 then (n : ℂ) ^ 3 else 0 := by
  classical
  let χ : AddChar (Axis → ZMod n) ℂ :=
    { toFun := plane n q, map_zero_eq_one' := plane_zero n q, map_add_eq_mul' := plane_add n q }
  have hχ : χ = 0 ↔ q = 0 := by
    constructor
    · intro h
      funext a
      have h1 : χ (Pi.single a 1) = 1 := by rw [h]; rfl
      have h2 : χ (Pi.single a 1) = ZMod.stdAddChar (q a) := by
        show ZMod.stdAddChar (∑ b, q b * (Pi.single a (1 : ZMod n) : Axis → ZMod n) b) = _
        congr 1
        rw [Finset.sum_eq_single a]
        · simp
        · intro b _ hb
          simp [Pi.single_eq_of_ne hb]
        · simp
      rw [h2] at h1
      have h3 : ZMod.stdAddChar (q a) = ZMod.stdAddChar (0 : ZMod n) := by
        rw [h1, AddChar.map_zero_eq_one]
      exact ZMod.injective_stdAddChar h3
    · rintro rfl
      ext z
      show ZMod.stdAddChar (∑ b, (0 : Axis → ZMod n) b * z b) = 1
      simp
  have h := AddChar.sum_eq_ite χ
  show ∑ z, χ z = _
  rw [h]
  by_cases hq : q = 0
  · rw [if_pos (hχ.mpr hq), if_pos hq]
    simp [ZMod.card]
  · rw [if_neg (fun h' => hq (hχ.mp h')), if_neg hq]

/-- The sum of the plane waves with the given amplitudes. -/
def waveSum (n : ℕ) [NeZero n] (V : Type) [AddCommGroup V] [Module ℂ V] :
    ((Axis → ZMod n) → V) →ₗ[ℂ] ((Axis → ZMod n) → V) where
  toFun φ := fun z => ∑ q, plane n q z • φ q
  map_add' φ χ := by
    funext z
    show ∑ q, plane n q z • (φ q + χ q) = ∑ q, plane n q z • φ q + ∑ q, plane n q z • χ q
    rw [← Finset.sum_add_distrib]
    exact Finset.sum_congr rfl fun q _ => smul_add _ _ _
  map_smul' w φ := by
    funext z
    show ∑ q, plane n q z • (w • φ q) = w • ∑ q, plane n q z • φ q
    rw [Finset.smul_sum]
    exact Finset.sum_congr rfl fun q _ => smul_comm _ _ _

/-- The amplitudes are read back: the plane waves are independent. -/
theorem waveSum_back (n : ℕ) [NeZero n] (φ : (Axis → ZMod n) → V) (p : Axis → ZMod n) :
    ∑ z, plane n (-p) z • waveSum n V φ z = (n : ℂ) ^ 3 • φ p := by
  have h1 : ∀ z, plane n (-p) z • waveSum n V φ z = ∑ q, plane n (q - p) z • φ q := by
    intro z
    show plane n (-p) z • ∑ q, plane n q z • φ q = _
    rw [Finset.smul_sum]
    refine Finset.sum_congr rfl fun q _ => ?_
    rw [smul_smul]
    congr 1
    unfold plane
    rw [← AddChar.map_add_eq_mul, ← Finset.sum_add_distrib]
    congr 1
    refine Finset.sum_congr rfl fun a _ => ?_
    simp only [Pi.neg_apply, Pi.sub_apply]
    ring
  simp_rw [h1]
  rw [Finset.sum_comm]
  simp_rw [← Finset.sum_smul, plane_sum]
  rw [Finset.sum_eq_single p]
  · simp
  · intro q _ hq
    rw [if_neg (sub_ne_zero.mpr hq), zero_smul]
  · simp

theorem waveSum_injective (n : ℕ) [NeZero n] : Function.Injective (waveSum n V) := by
  have hn : ((n : ℂ) ^ 3) ≠ 0 := pow_ne_zero _ (Nat.cast_ne_zero.mpr (NeZero.ne n))
  intro φ χ h
  funext p
  have h1 := waveSum_back n φ p
  rw [h, waveSum_back n χ p] at h1
  exact (smul_right_injective V hn h1).symm

/-- **The torus's fields are the sums of plane waves.** -/
def waves (n : ℕ) [NeZero n] (V : Type) [AddCommGroup V] [Module ℂ V] [FiniteDimensional ℂ V] :
    ((Axis → ZMod n) → V) ≃ₗ[ℂ] Torus (n : ℤ) V :=
  (LinearEquiv.ofInjectiveEndo (waveSum n V) (waveSum_injective n)).trans (sites n V)

theorem waves_val (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (φ : (Axis → ZMod n) → V) (x : Site) :
    (waves n V φ).1 x = ∑ q, plane n q (fun a => ((x a : ℤ) : ZMod n)) • φ q := rfl

/-- The wave number of `q`, per half-cell: `2π q_a / n`, the grid `k = 2πn/L` of RCA-GAUGE-CONE-1. -/
def waveNumber (n : ℕ) [NeZero n] (q : Axis → ZMod n) : Axis → ℝ := fun a => 2 * Real.pi * ((q a).val : ℝ) / (n : ℝ)

/-- A plane wave `m` places along an axis is itself times `exp(i m k_a)`. -/
theorem plane_move (n : ℕ) [NeZero n] (q : Axis → ZMod n) (a : Axis) (m : ℤ) (x : Site) :
    plane n q (fun b => ((move a m x b : ℤ) : ZMod n))
      = plane n q (fun b => ((x b : ℤ) : ZMod n))
        * Complex.exp ((((m : ℝ) * waveNumber n q a : ℝ) : ℂ) * Complex.I) := by
  have e : (fun b => ((move a m x b : ℤ) : ZMod n))
      = (fun b => ((x b : ℤ) : ZMod n)) + Pi.single a ((m : ℤ) : ZMod n) := by
    funext b
    by_cases hb : b = a
    · subst hb
      simp [move]
    · simp [move, hb, Pi.single_eq_of_ne hb]
  rw [e, plane_add]
  congr 1
  unfold plane
  rw [Finset.sum_eq_single a]
  · have hq : q a * (Pi.single a ((m : ℤ) : ZMod n) : Axis → ZMod n) a = (((((q a).val : ℤ) * m : ℤ)) : ZMod n) := by
      simp
    rw [hq, ZMod.stdAddChar_coe]
    congr 1
    unfold waveNumber
    push_cast
    ring
  · intro b _ hb
    simp [Pi.single_eq_of_ne hb]
  · simp

/-- **One move at the wave number `k`.** A hop of `m` half-cells along axis `a` turns the part that moves up by
    `exp(-i m k_a)` and the part that moves down by `exp(i m k_a)`; a read acts as itself. -/
def moveAt (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (k : Axis → ℝ) :
    Move V → V →ₗ[ℂ] V
  | .hop s =>
    { toFun := fun v => Complex.exp (((-((s.size : ℝ) * k s.axis) : ℝ) : ℂ) * Complex.I) • S.up s.axis v
        + Complex.exp ((((s.size : ℝ) * k s.axis : ℝ) : ℂ) * Complex.I) • S.dn s.axis v
      map_add' := fun v w => by
        simp only [S.up_add, S.dn_add, smul_add]
        abel
      map_smul' := fun z v => by
        simp only [hup, hdn, RingHom.id_apply, smul_add]
        rw [smul_comm z, smul_comm z] }
  | .read R => R

/-- **The beat at the wave number `k`**: its moves in order, each at that wave number. -/
def beatAt (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (k : Axis → ℝ) :
    List (Move V) → V →ₗ[ℂ] V
  | [] => LinearMap.id
  | m :: l => beatAt S hup hdn k l ∘ₗ moveAt S hup hdn k m

theorem beatAt_nil {V : Type} [AddCommGroup V] [Module ℂ V] (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (k : Axis → ℝ) (v : V) :
    beatAt S hup hdn k [] v = v := rfl

theorem beatAt_cons {V : Type} [AddCommGroup V] [Module ℂ V] (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (k : Axis → ℝ) (m : Move V)
    (l : List (Move V)) (v : V) :
    beatAt S hup hdn k (m :: l) v = beatAt S hup hdn k l (moveAt S hup hdn k m v) := rfl

theorem moveAt_read {V : Type} [AddCommGroup V] [Module ℂ V] (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (k : Axis → ℝ) (R : V →ₗ[ℂ] V) (v : V) :
    moveAt S hup hdn k (.read R) v = R v := rfl

variable (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
  (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)

/-- One move of the torus's fields in the uniform link angle `θ` acts on the plane wave `k` as the move at
    `k - θ`. -/
theorem moveT_waves (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (θ : Axis → ℝ) (m : Move V)
    (φ : (Axis → ZMod n) → V) :
    moveT S (phaseCharge S hup hdn) (n : ℤ) θ m (waves n V φ)
      = waves n V (fun q => moveAt S hup hdn (fun a => waveNumber n q a - θ a) m (φ q)) := by
  let upL : Axis → V →ₗ[ℂ] V := fun a => ⟨⟨S.up a, S.up_add a⟩, fun z v => hup a z v⟩
  let dnL : Axis → V →ₗ[ℂ] V := fun a => ⟨⟨S.dn a, S.dn_add a⟩, fun z v => hdn a z v⟩
  apply Subtype.ext
  funext x
  cases m with
  | read R =>
    show R ((waves n V φ).1 x) = _
    rw [waves_val, waves_val, map_sum]
    exact Finset.sum_congr rfl fun q _ => R.map_smul _ _
  | hop s =>
    have hL : (moveT S (phaseCharge S hup hdn) (n : ℤ) θ (.hop s) (waves n V φ)).1 x
        = upL s.axis (Complex.exp (((s.size • θ s.axis : ℝ) : ℂ) * Complex.I)
            • (waves n V φ).1 (move s.axis (-(s.size : ℤ)) x))
          + dnL s.axis (Complex.exp (((-(s.size • θ s.axis) : ℝ) : ℂ) * Complex.I)
            • (waves n V φ).1 (move s.axis (s.size : ℤ) x)) := by
      show S.up s.axis (Complex.exp (((along (uniform θ) s.axis s.size (move s.axis (-(s.size : ℤ)) x) : ℝ) : ℂ)
              * Complex.I) • (waves n V φ).1 (move s.axis (-(s.size : ℤ)) x))
          + S.dn s.axis (Complex.exp (((-(along (uniform θ) s.axis s.size x) : ℝ) : ℂ) * Complex.I)
              • (waves n V φ).1 (move s.axis (s.size : ℤ) x)) = _
      rw [along_uniform, along_uniform]
      rfl
    rw [hL, waves_val, waves_val, waves_val, Finset.smul_sum, Finset.smul_sum, map_sum, map_sum,
      ← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun q _ => ?_
    show _ = plane n q (fun a => ((x a : ℤ) : ZMod n))
      • (Complex.exp (((-((s.size : ℝ) * (waveNumber n q s.axis - θ s.axis)) : ℝ) : ℂ) * Complex.I) • upL s.axis (φ q)
        + Complex.exp ((((s.size : ℝ) * (waveNumber n q s.axis - θ s.axis) : ℝ) : ℂ) * Complex.I) • dnL s.axis (φ q))
    rw [smul_smul, smul_smul, map_smul, map_smul, plane_move, plane_move, smul_add, smul_smul, smul_smul]
    congr 2
    · rw [mul_left_comm, ← Complex.exp_add]
      congr 2
      push_cast
      rw [nsmul_eq_mul]
      ring
    · rw [mul_left_comm, ← Complex.exp_add]
      congr 2
      push_cast
      rw [nsmul_eq_mul]
      ring

/-- **The torus's beat acts on the plane wave `k` as the beat at `k - θ`.** -/
theorem torusBeat_waves (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (θ : Axis → ℝ) :
    ∀ (l : List (Move V)) (φ : (Axis → ZMod n) → V),
      torusBeat S (phaseCharge S hup hdn) (n : ℤ) θ l (waves n V φ)
        = waves n V (fun q => beatAt S hup hdn (fun a => waveNumber n q a - θ a) l (φ q))
  | [], _ => rfl
  | m :: l, φ => by
    show torusBeat S (phaseCharge S hup hdn) (n : ℤ) θ l (moveT S (phaseCharge S hup hdn) (n : ℤ) θ m (waves n V φ)) = _
    rw [moveT_waves, torusBeat_waves n θ l]
    rfl

/-- **One wave number at a time.** A sum over the levels of the torus's beat in the uniform link angle `θ` is the sum,
    over the `n³` wave numbers `k` of the grid, of the sum over the levels of the beat at `k - θ`. -/
theorem levelSum_waves (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (g : ℂ → M)
    (θ : Axis → ℝ) (l : List (Move V)) :
    levelSum n g (torusBeat S (phaseCharge S hup hdn) (n : ℤ) θ l)
      = ∑ q : Axis → ZMod n, levelsAt g (beatAt S hup hdn (fun a => waveNumber n q a - θ a) l) := by
  exact levelSum_places n g (waves n V) _ _ (torusBeat_waves S hup hdn n θ l)

end Waves

/-! ## 5. The energy of the filled sea, and the twist -/

section Sea

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- The quasienergy of a level of modulus one: `ω` with `μ = exp(-i ω)`, in `[-π, π)` (`quasi_exp`). Of any other
    number it is minus the argument, `0` at `0`. -/
def quasi (μ : ℂ) : ℝ := -Complex.arg μ

theorem quasi_exp (ω : ℝ) (h : ω ∈ Set.Ico (-Real.pi) Real.pi) :
    quasi (Complex.exp (((-ω : ℝ) : ℂ) * Complex.I)) = ω := by
  unfold quasi
  rw [Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
  have h' : (-ω) ∈ Set.Ioc (-Real.pi) Real.pi := ⟨by linarith [h.2], by linarith [h.1]⟩
  have := Complex.arg_cos_add_sin_mul_I h'
  push_cast at this ⊢
  rw [this, neg_neg]

/-- What a level adds to the sea's energy: its quasienergy where that is negative, `0` elsewhere. -/
def seaShare (μ : ℂ) : ℝ := min (quasi μ) 0

/-- **The energy of the filled sea**: the sum of the negative quasienergies of the torus's map, each level as often
    as it is a root of the characteristic polynomial. -/
def seaEnergy (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (T : Torus (n : ℤ) V → Torus (n : ℤ) V) : ℝ :=
  levelSum n seaShare T

variable (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
  (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)

/-- Every on-site read of a complex-linear kind passes the phase. -/
theorem passes_phase (m : Move V) : m.Passes (phaseCharge S hup hdn) := by
  cases m with
  | hop s => trivial
  | read R => exact fun g v => R.map_smul _ v

theorem phase_lin (g : ℝ) (z : ℂ) (v : V) :
    (phaseCharge S hup hdn).act g (z • v) = z • (phaseCharge S hup hdn).act g v := smul_comm _ _ _

/-- The sea's energy of the beat as a function of the twist `t` along the axis `a`, about the link angle `θ`, the angle
    turning the whole value of a site by one phase (`phaseCharge`). -/
def seaAt (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ) (a : Axis) (t : ℝ) : ℝ :=
  seaEnergy n (torusBeat S (phaseCharge S hup hdn) (n : ℤ) (fun b => θ b + LinkTwist.alongAxis a t b) l)

/-- **The sea's energy has the period `2π/n` in the twist**, for every list of hops and on-site reads, about every
    uniform link angle. -/
theorem seaAt_period (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ) (a : Axis)
    (t : ℝ) : seaAt S hup hdn n l θ a (t + 2 * Real.pi / (n : ℝ)) = seaAt S hup hdn n l θ a t := by
  have hn : (n : ℤ) ≠ 0 := by exact_mod_cast NeZero.ne n
  have h := phase_twist_turns_nothing S hup hdn (n : ℤ) hn a
  have e : (fun b => θ b + LinkTwist.alongAxis a (t + 2 * Real.pi / (n : ℝ)) b)
      = fun b => (θ b + LinkTwist.alongAxis a t b) + LinkTwist.alongAxis a (2 * Real.pi / ((n : ℤ) : ℝ)) b := by
    funext b
    rw [LinkTwist.alongAxis_add, add_assoc]
    rfl
  unfold seaAt
  rw [e]
  exact torusBeat_twist_period S (phaseCharge S hup hdn) (n : ℤ) _ _ h l (fun m _ => passes_phase S hup hdn m)
    (seaEnergy n) (dressBlind_levelSum (phaseCharge S hup hdn) (phase_lin S hup hdn) n _ h seaShare)

/-- **The twist average of the sea's second differences is zero.** With `N` steps making one period `2π/n`, the
    second differences of the sea's energy at the `N` twists sum to zero, about every start `t`. No smoothness is
    asked: a level that crosses the zero of the quasienergy, or the cut at `π`, is allowed. The sum telescopes, and is
    zero for everything with a period (`LinkField.twist_average_zero`): it says no more of the sea than `seaAt_period`
    does. A test is of the period, the energy at `t + 2π/n` formed by itself against the energy at `t`; `N` numbers
    read round a ring give zero whatever they are. -/
theorem sea_differences_sum_zero (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ)
    (a : Axis) (N : ℕ) (hN : N ≠ 0) (t : ℝ) :
    ∑ j ∈ Finset.range N,
      ((seaAt S hup hdn n l θ a (t + ((j : ℤ) + 1 : ℤ) * (2 * Real.pi / (n : ℝ) / N))
          - seaAt S hup hdn n l θ a (t + (j : ℤ) * (2 * Real.pi / (n : ℝ) / N)))
        - (seaAt S hup hdn n l θ a (t + (j : ℤ) * (2 * Real.pi / (n : ℝ) / N))
          - seaAt S hup hdn n l θ a (t + ((j : ℤ) - 1 : ℤ) * (2 * Real.pi / (n : ℝ) / N)))) = 0 := by
  have hN' : (N : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr hN
  refine twist_average_zero (fun j : ℤ => seaAt S hup hdn n l θ a (t + (j : ℝ) * (2 * Real.pi / (n : ℝ) / N))) N ?_
  intro j
  have e : t + ((j + (N : ℤ) : ℤ) : ℝ) * (2 * Real.pi / (n : ℝ) / N)
      = (t + (j : ℝ) * (2 * Real.pi / (n : ℝ) / N)) + 2 * Real.pi / (n : ℝ) := by
    have h1 : (N : ℝ) * (2 * Real.pi / (n : ℝ) / N) = 2 * Real.pi / (n : ℝ) := mul_div_cancel₀ _ hN'
    push_cast
    rw [add_mul, h1, add_assoc]
  show seaAt S hup hdn n l θ a (t + ((j + (N : ℤ) : ℤ) : ℝ) * (2 * Real.pi / (n : ℝ) / N)) = _
  rw [e]
  exact seaAt_period S hup hdn n l θ a _

/-- **The twist average of the sea's curvature is zero where the energy is smooth.** Asked are that the first
    derivative in the twist is differentiable and the second continuous. -/
theorem sea_curvature_average_zero (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ)
    (a : Axis) (hd2 : Differentiable ℝ (deriv (seaAt S hup hdn n l θ a)))
    (hc : Continuous (deriv (deriv (seaAt S hup hdn n l θ a)))) :
    ∫ t in (0 : ℝ)..(2 * Real.pi / (n : ℝ)), deriv (deriv (seaAt S hup hdn n l θ a)) t = 0 :=
  curvature_average_zero _ _ (seaAt_period S hup hdn n l θ a) hd2 hc

/-- **The energy of the sea, one wave number at a time**: the sum over the grid's wave numbers `k` of the negative
    quasienergies of the beat at `k` less the link angle `θ` and the twist. -/
theorem seaAt_waves (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ) (a : Axis) (t : ℝ) :
    seaAt S hup hdn n l θ a t
      = ∑ q : Axis → ZMod n, levelsAt seaShare
          (beatAt S hup hdn (fun b => waveNumber n q b - (θ b + LinkTwist.alongAxis a t b)) l) :=
  levelSum_waves S hup hdn n seaShare _ l

end Sea

/-! ## 6. The exact Ward identity -/

section Ward

variable {V : Type} [AddCommGroup V] [Module ℂ V]
variable (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
  (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)

open Classical in
/-- **The sea's energy of the beat in a link field** of real angles with the torus's period, where the beat is a linear
    map (`beatIn_linear`) and `seaEnergy` a sum over its levels; `0` for a link field without that period. -/
def seaIn (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (u : Links ℝ) : ℝ :=
  if h : LinksOnTorus (n : ℤ) u then seaEnergy n (beatIn S (phaseCharge S hup hdn) (n : ℤ) u h l) else 0

/-- **In every link field with the torus's period the sea's energy is a sum over the beat's levels**: the beat is a
    linear map, and it has as many levels as the torus's fields have dimensions. -/
theorem seaIn_levels (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (u : Links ℝ)
    (hu : LinksOnTorus (n : ℤ) u) :
    ∃ f : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V, ⇑f = beatIn S (phaseCharge S hup hdn) (n : ℤ) u hu l
      ∧ seaIn S hup hdn n l u = ((LinearMap.charpoly f).roots.map seaShare).sum
      ∧ Multiset.card (LinearMap.charpoly f).roots = n ^ 3 * Module.finrank ℂ V := by
  obtain ⟨f, hf⟩ := beatIn_linear S hup hdn (phaseCharge S hup hdn) (phase_lin S hup hdn) (n : ℤ) u hu l
  refine ⟨f, hf, ?_, ?_⟩
  · unfold seaIn seaEnergy
    rw [dif_pos hu, ← hf, levelSum_linear]
  · have h := levelSum_count n f
    rw [levelSum_linear, Multiset.map_const', Multiset.sum_replicate, smul_eq_mul, mul_one] at h
    exact h

/-- In a uniform link angle it is the energy of the twist. -/
theorem seaIn_uniform (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ) (a : Axis)
    (t : ℝ) :
    seaIn S hup hdn n l (uniform fun b => θ b + LinkTwist.alongAxis a t b) = seaAt S hup hdn n l θ a t := by
  have h := uniform_onTorus (n : ℤ) (fun b => θ b + LinkTwist.alongAxis a t b)
  unfold seaIn seaAt
  rw [dif_pos h]
  congr 1
  exact funext fun ψ => beatIn_uniform S _ (n : ℤ) _ h l ψ

/-- **The exact Ward identity.** The sea's energy is the same in a link field and in the same field with the change
    of a site function from each site to the next added: for every link field, every site function with the torus's
    period, every list of hops and on-site reads and every side. At a link field without the torus's period both are
    `seaIn`'s `0`; at one with it the beat is linear (`beatIn_linear`) and both are sums over its levels. -/
theorem sea_ward (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (χ : Site → ℝ)
    (hχ : OnTorus (n : ℤ) χ) (u : Links ℝ) :
    seaIn S hup hdn n l (gaugeLinks χ u) = seaIn S hup hdn n l u := by
  unfold seaIn
  by_cases h : LinksOnTorus (n : ℤ) u
  · have h' := (gaugeLinks_onTorus (n : ℤ) χ hχ u).mpr h
    rw [dif_pos h, dif_pos h']
    exact levelSum_gauge S (phaseCharge S hup hdn) (phase_lin S hup hdn) n seaShare χ hχ u h h' l
      (fun m _ => passes_phase S hup hdn m)
  · have h' := mt (gaugeLinks_onTorus (n : ℤ) χ hχ u).mp h
    rw [dif_neg h, dif_neg h']

/- PLANTED FALSE (must fail): the identity claimed for a site function without the torus's period, a twist's among them.
theorem sea_ward_planted (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (χ : Site → ℝ)
    (u : Links ℝ) : seaIn S hup hdn n l (gaugeLinks χ u) = seaIn S hup hdn n l u :=
  sea_ward S hup hdn n l χ (fun _ _ => rfl) u
-/

/-- **The identity at every wave number of the torus.** The site function `A cos (2π (m · x) / n + φ)`, with a whole
    number `m b` of turns round the torus along each axis `b`, has the torus's period, so its change along the links
    moves the sea's energy in no link field and at no amplitude. -/
theorem sea_ward_wave (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (m : Axis → ℤ) (A φ : ℝ)
    (u : Links ℝ) :
    seaIn S hup hdn n l (gaugeLinks (fun x => A * Real.cos (2 * Real.pi * (∑ b, (m b : ℝ) * (x b : ℝ)) / n + φ)) u)
      = seaIn S hup hdn n l u := by
  refine sea_ward S hup hdn n l _ (fun a x => ?_) u
  have hn : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  have hb : ∀ b, (m b : ℝ) * ((move a (n : ℤ) x b : ℤ) : ℝ)
      = (m b : ℝ) * (x b : ℝ) + if b = a then (m b : ℝ) * n else 0 := by
    intro b
    by_cases hb : b = a
    · subst hb
      rw [LinkLedger.move_at, if_pos rfl]
      push_cast
      ring
    · rw [LinkLedger.move_off a _ x b hb, if_neg hb, add_zero]
  show A * Real.cos (2 * Real.pi * (∑ b, (m b : ℝ) * ((move a (n : ℤ) x b : ℤ) : ℝ)) / n + φ) = _
  rw [Finset.sum_congr rfl fun b _ => hb b, Finset.sum_add_distrib, Finset.sum_ite_eq' Finset.univ a,
    if_pos (Finset.mem_univ a),
    show 2 * Real.pi * ((∑ b, (m b : ℝ) * (x b : ℝ)) + (m a : ℝ) * n) / n + φ
      = (2 * Real.pi * (∑ b, (m b : ℝ) * (x b : ℝ)) / n + φ) + (m a : ℝ) * (2 * Real.pi) by field_simp; ring,
    Real.cos_add_int_mul_two_pi]

/-- **The Ward identity of the response.** The second response of the sea's energy, to the change along the links of a
    site function with the torus's period and to any other link field `w`, is zero, about every link field `u` and in
    either order. Both the current's part and the contact term's are in it, for the energy is differentiated as it
    stands: the contact term is the beat's own change at second order in the field.
    Nothing is asked of its smoothness: along the change of the site function the energy does not move (`sea_ward`).
    Where it has no slope along `w`, `deriv` is Lean's `0`; at a link field without the torus's period it is `seaIn`'s
    `0`. -/
theorem sea_ward_response (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (χ : Site → ℝ)
    (hχ : OnTorus (n : ℤ) χ) (u w : Links ℝ) :
    let E : ℝ → ℝ → ℝ := fun s t => seaIn S hup hdn n l fun a x => u a x + t * w a x + s * (χ (move a 1 x) - χ x)
    deriv (fun s => deriv (fun t => E s t) 0) 0 = 0 ∧ deriv (fun t => deriv (fun s => E s t) 0) 0 = 0 := by
  intro E
  have h : ∀ s t, E s t = E 0 t := by
    intro s t
    have hs : OnTorus (n : ℤ) (fun x => s * χ x) := fun a x => by
      show s * χ (move a (n : ℤ) x) = s * χ x
      rw [hχ a x]
    have e : (fun a x => u a x + t * w a x + s * (χ (move a 1 x) - χ x))
        = gaugeLinks (fun x => s * χ x) (fun a x => u a x + t * w a x) := by
      funext a x
      show _ = u a x + t * w a x + s * χ (move a 1 x) - s * χ x
      ring
    have e0 : (fun a x => u a x + t * w a x + 0 * (χ (move a 1 x) - χ x)) = fun a x => u a x + t * w a x := by
      funext a x
      ring
    show seaIn S hup hdn n l _ = seaIn S hup hdn n l _
    rw [e, e0, sea_ward S hup hdn n l _ hs]
  constructor
  · have e1 : (fun s => deriv (fun t => E s t) 0) = fun _ => deriv (fun t => E 0 t) 0 := by
      funext s
      congr 1
      exact funext fun t => h s t
    rw [e1, deriv_const]
  · have e1 : ∀ t, deriv (fun s => E s t) 0 = 0 := by
      intro t
      have e2 : (fun s => E s t) = fun _ => E 0 t := funext fun s => h s t
      rw [e2, deriv_const]
    simp_rw [e1]
    exact deriv_const _ _

end Ward

/-! ## 7. A field along its own axis -/

section Lengthwise

variable {V : Type} [AddCommGroup V] [Module ℂ V]
variable (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
  (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)

/-- The sum of `f` over `0, …, r - 1`, with `r` the place of `j` modulo `n`: for `f` of period `n`, its sum from the
    last multiple of `n` up to `j`, `j` left out. -/
def heap (n : ℕ) (f : ℤ → ℝ) (j : ℤ) : ℝ := ∑ i ∈ Finset.range (j % (n : ℤ)).toNat, f i

theorem heap_period (n : ℕ) (f : ℤ → ℝ) (j : ℤ) : heap n f (j + n) = heap n f j := by
  unfold heap
  rw [Int.add_emod_right]

theorem periodic_mod (n : ℕ) (f : ℤ → ℝ) (hf : ∀ j, f (j + n) = f j) (j : ℤ) : f (j % (n : ℤ)) = f j := by
  have h : ∀ (m : ℤ) (i : ℤ), f (i + m * n) = f i := by
    intro m
    induction m using Int.induction_on with
    | zero => intro i; rw [zero_mul, add_zero]
    | succ k ih => intro i; rw [show i + ((k : ℤ) + 1) * n = (i + k * n) + n by ring, hf, ih]
    | pred k ih =>
      intro i
      rw [← hf (i + (-(k : ℤ) - 1) * n), show i + (-(k : ℤ) - 1) * n + n = i + -(k : ℤ) * n by ring, ih]
  have e := h (-(j / n)) j
  rw [← e]
  congr 1
  have := Int.emod_add_mul_ediv j n
  linarith

/-- Where `f` has the period `n` and sums to zero over it, those sums step by `f`. -/
theorem heap_step (n : ℕ) [NeZero n] (f : ℤ → ℝ) (hf : ∀ j, f (j + n) = f j)
    (h0 : ∑ i ∈ Finset.range n, f i = 0) (j : ℤ) : heap n f (j + 1) - heap n f j = f j := by
  have hn : (0 : ℤ) < n := by exact_mod_cast Nat.pos_of_ne_zero (NeZero.ne n)
  have hr0 := Int.emod_nonneg j hn.ne'
  have hr1 := Int.emod_lt_of_pos j hn
  obtain ⟨r, hr⟩ := Int.eq_ofNat_of_zero_le hr0
  have hrn : r < n := by rw [hr] at hr1; exact_mod_cast hr1
  have hfj : f j = f (r : ℤ) := by rw [← hr]; exact (periodic_mod n f hf j).symm
  have h1 : heap n f j = ∑ i ∈ Finset.range r, f i := by
    unfold heap
    rw [hr]
    rfl
  have h2 : (j + 1) % (n : ℤ) = ((r : ℤ) + 1) % (n : ℤ) := by rw [← Int.emod_add_emod, hr]
  by_cases hlast : r + 1 < n
  · have h3 : (j + 1) % (n : ℤ) = ((r + 1 : ℕ) : ℤ) := by
      rw [h2]
      push_cast
      exact Int.emod_eq_of_lt (by positivity) (by exact_mod_cast hlast)
    have h4 : heap n f (j + 1) = ∑ i ∈ Finset.range (r + 1), f i := by
      unfold heap
      rw [h3]
      rfl
    rw [h4, h1, Finset.sum_range_succ, hfj]
    ring
  · have hlast' : r + 1 = n := by omega
    have h3 : (j + 1) % (n : ℤ) = 0 := by
      rw [h2, show (r : ℤ) + 1 = (n : ℤ) by exact_mod_cast hlast']
      exact Int.emod_self
    have h4 : heap n f (j + 1) = 0 := by
      unfold heap
      rw [h3]
      rfl
    have h5 : (∑ i ∈ Finset.range r, f i) + f (r : ℤ) = 0 := by
      rw [← Finset.sum_range_succ, hlast', h0]
    rw [h4, h1, hfj]
    linarith

/-- A link field along the axis `a` that depends on the place along `a` alone, over a uniform one. -/
def lengthwise (θ : Axis → ℝ) (a : Axis) (f : ℤ → ℝ) : Links ℝ := fun b x => θ b + if b = a then f (x a) else 0

/-- **A field along its own axis, for every charge in real angles** whose action passes complex numbers and which the
    reads pass: a link field along an axis that depends on the place along that axis and on no other, with the torus's
    period, has the sums over the levels of the twist by its mean. -/
theorem levelSum_lengthwise (S : Spin V) (c : Charge S ℝ) (hlin : ∀ g (z : ℂ) v, c.act g (z • v) = z • c.act g v)
    (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type} [AddCommMonoid M] (F : ℂ → M) (l : List (Move V))
    (hl : ∀ m ∈ l, m.Passes c) (θ : Axis → ℝ) (a : Axis) (f : ℤ → ℝ) (hf : ∀ j, f (j + n) = f j)
    (hu : LinksOnTorus (n : ℤ) (lengthwise θ a f)) :
    levelSum n F (beatIn S c (n : ℤ) (lengthwise θ a f) hu l)
      = levelSum n F (torusBeat S c (n : ℤ)
          (fun b => θ b + LinkTwist.alongAxis a ((∑ i ∈ Finset.range n, f i) / n) b) l) := by
  have hn : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  set μ : ℝ := (∑ i ∈ Finset.range n, f i) / n with hμ
  let f₀ : ℤ → ℝ := fun j => f j - μ
  have hf₀ : ∀ j, f₀ (j + n) = f₀ j := fun j => by
    show f (j + n) - μ = f j - μ
    rw [hf]
  have h0 : ∑ i ∈ Finset.range n, f₀ i = 0 := by
    show ∑ i ∈ Finset.range n, (f i - μ) = 0
    rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_range, nsmul_eq_mul, hμ, mul_div_cancel₀ _ hn, sub_self]
  let χ : Site → ℝ := fun x => heap n f₀ (x a)
  have hχ : OnTorus (n : ℤ) χ := by
    intro b x
    show heap n f₀ (move b (n : ℤ) x a) = heap n f₀ (x a)
    by_cases hb : b = a
    · rw [hb, LinkLedger.move_at, heap_period]
    · rw [LinkLedger.move_off b _ x a (fun h => hb h.symm)]
  have e : lengthwise θ a f = gaugeLinks χ (uniform fun b => θ b + LinkTwist.alongAxis a μ b) := by
    funext b x
    show θ b + (if b = a then f (x a) else 0)
      = θ b + (if b = a then μ else 0) + heap n f₀ (move b 1 x a) - heap n f₀ (x a)
    by_cases hb : b = a
    · have hs : heap n f₀ (x a + 1) - heap n f₀ (x a) = f (x a) - μ := heap_step n f₀ hf₀ h0 (x a)
      rw [hb, LinkLedger.move_at, if_pos rfl, if_pos rfl]
      have h2 : heap n f₀ (x a + 1) = heap n f₀ (x a) + (f (x a) - μ) := by linarith
      rw [h2]
      ring
    · rw [LinkLedger.move_off b _ x a (fun h => hb h.symm), if_neg hb, if_neg hb]
      ring
  have h' : ∀ (v : Links ℝ) (hv : LinksOnTorus (n : ℤ) v),
      v = gaugeLinks χ (uniform fun b => θ b + LinkTwist.alongAxis a μ b) →
      levelSum n F (beatIn S c (n : ℤ) v hv l)
        = levelSum n F (torusBeat S c (n : ℤ) (fun b => θ b + LinkTwist.alongAxis a μ b) l) := by
    rintro v hv rfl
    rw [levelSum_gauge S c hlin n F χ hχ _ (uniform_onTorus (n : ℤ) _) hv l hl]
    congr 1
    exact funext fun ψ => beatIn_uniform S c (n : ℤ) _ _ l ψ
  exact h' _ hu e

/-- **The sea sees a field along its own axis through its mean alone.** A link field along an axis that depends on the
    place along that axis and on no other, with the torus's period, has the sea's energy of the twist by its mean over
    the period: for every such field, every list of hops and on-site reads and every side. -/
theorem sea_lengthwise (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ) (a : Axis)
    (f : ℤ → ℝ) (hf : ∀ j, f (j + n) = f j) :
    seaIn S hup hdn n l (lengthwise θ a f) = seaAt S hup hdn n l θ a ((∑ i ∈ Finset.range n, f i) / n) := by
  have hn : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  set μ : ℝ := (∑ i ∈ Finset.range n, f i) / n with hμ
  let f₀ : ℤ → ℝ := fun j => f j - μ
  have hf₀ : ∀ j, f₀ (j + n) = f₀ j := fun j => by
    show f (j + n) - μ = f j - μ
    rw [hf]
  have h0 : ∑ i ∈ Finset.range n, f₀ i = 0 := by
    show ∑ i ∈ Finset.range n, (f i - μ) = 0
    rw [Finset.sum_sub_distrib, Finset.sum_const, Finset.card_range, nsmul_eq_mul, hμ, mul_div_cancel₀ _ hn, sub_self]
  let χ : Site → ℝ := fun x => heap n f₀ (x a)
  have hχ : OnTorus (n : ℤ) χ := by
    intro b x
    show heap n f₀ (move b (n : ℤ) x a) = heap n f₀ (x a)
    by_cases hb : b = a
    · rw [hb, LinkLedger.move_at, heap_period]
    · rw [LinkLedger.move_off b _ x a (fun h => hb h.symm)]
  have e : lengthwise θ a f = gaugeLinks χ (uniform fun b => θ b + LinkTwist.alongAxis a μ b) := by
    funext b x
    show θ b + (if b = a then f (x a) else 0)
      = θ b + (if b = a then μ else 0) + heap n f₀ (move b 1 x a) - heap n f₀ (x a)
    by_cases hb : b = a
    · have hs : heap n f₀ (x a + 1) - heap n f₀ (x a) = f (x a) - μ := heap_step n f₀ hf₀ h0 (x a)
      rw [hb, LinkLedger.move_at, if_pos rfl, if_pos rfl]
      have h2 : heap n f₀ (x a + 1) = heap n f₀ (x a) + (f (x a) - μ) := by linarith
      rw [h2]
      ring
    · rw [LinkLedger.move_off b _ x a (fun h => hb h.symm), if_neg hb, if_neg hb]
      ring
  rw [e, sea_ward S hup hdn n l χ hχ, seaIn_uniform]

/-- A wave of a whole number `m` of turns round the torus sums to zero over the period, unless `n` divides `m`. -/
theorem wave_sum (n : ℕ) [NeZero n] (m : ℤ) (hm : ¬ (n : ℤ) ∣ m) (A φ : ℝ) :
    ∑ i ∈ Finset.range n, A * Real.cos (2 * Real.pi * m * ((i : ℤ) : ℝ) / n + φ) = 0 := by
  have hn : (n : ℂ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  have hn' : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  set ω : ℂ := Complex.exp (2 * Real.pi * Complex.I * (m / n)) with hω
  have h1 : ω ^ n = 1 := by
    rw [hω, ← Complex.exp_nat_mul, show (n : ℂ) * (2 * Real.pi * Complex.I * (m / n)) = m * (2 * Real.pi * Complex.I) by
      field_simp]
    exact Complex.exp_int_mul_two_pi_mul_I m
  have h2 : ω ≠ 1 := by
    intro h
    rw [hω, Complex.exp_eq_one_iff] at h
    obtain ⟨k, hk⟩ := h
    apply hm
    refine ⟨k, ?_⟩
    have hpi : (2 * Real.pi * Complex.I : ℂ) ≠ 0 := Complex.two_pi_I_ne_zero
    have h3 : (m : ℂ) / n = k := by
      apply mul_left_cancel₀ hpi
      rw [hk]
      ring
    have h4 : (m : ℂ) = n * k := by
      rw [← h3]
      field_simp
    exact_mod_cast h4
  have h3 : ∑ i ∈ Finset.range n, ω ^ i = 0 := by
    have h := geom_sum_mul ω n
    rw [h1, sub_self] at h
    exact (mul_eq_zero.mp h).resolve_right (sub_ne_zero.mpr h2)
  have h4 : ∀ i ∈ Finset.range n, A * Real.cos (2 * Real.pi * m * ((i : ℤ) : ℝ) / n + φ)
      = ((A : ℂ) * Complex.exp (φ * Complex.I) * ω ^ i).re := by
    intro i _
    have e : (A : ℂ) * Complex.exp (φ * Complex.I) * ω ^ i
        = (A : ℂ) * Complex.exp (((2 * Real.pi * m * ((i : ℤ) : ℝ) / n + φ : ℝ) : ℂ) * Complex.I) := by
      rw [hω, ← Complex.exp_nat_mul, mul_assoc, ← Complex.exp_add]
      congr 2
      push_cast
      ring
    rw [e, Complex.re_ofReal_mul, Complex.exp_ofReal_mul_I_re]
  rw [Finset.sum_congr rfl h4, ← Complex.re_sum, ← Finset.mul_sum, h3, mul_zero, Complex.zero_re]

/-- **A wave along its own axis leaves the sea's energy where it was**: `A cos (2π m x_a / n + φ)` on the links of the
    axis `a`, at every amplitude `A`, for every whole number `m` that `n` does not divide. -/
theorem sea_lengthwise_wave (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V)) (θ : Axis → ℝ) (a : Axis)
    (m : ℤ) (hm : ¬ (n : ℤ) ∣ m) (A φ : ℝ) :
    seaIn S hup hdn n l (lengthwise θ a fun j => A * Real.cos (2 * Real.pi * m * (j : ℝ) / n + φ))
      = seaAt S hup hdn n l θ a 0 := by
  have hn' : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  rw [sea_lengthwise S hup hdn n l θ a _ (fun j => by
    push_cast
    rw [show 2 * Real.pi * m * ((j : ℝ) + n) / n + φ = (2 * Real.pi * m * (j : ℝ) / n + φ) + m * (2 * Real.pi) by
      field_simp; ring, Real.cos_add_int_mul_two_pi]), wave_sum n m hm A φ, zero_div]

/- PLANTED FALSE (must fail): the same claimed for the wave of no turns, which is a uniform field.
theorem sea_lengthwise_uniform_planted (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] (l : List (Move V))
    (θ : Axis → ℝ) (a : Axis) (A φ : ℝ) :
    seaIn S hup hdn n l (lengthwise θ a fun j => A * Real.cos (2 * Real.pi * (0 : ℤ) * (j : ℝ) / n + φ))
      = seaAt S hup hdn n l θ a 0 :=
  sea_lengthwise_wave S hup hdn n l θ a 0 (by simp) A φ
-/

end Lengthwise

/-! ## 8. Two seas in closed form: one with a gap, and one whose quasienergies meet at zero -/

section Witness

/-- The unit value of place `j`. -/
def unitAt (j : Fin 2) : C2 := (WithLp.equiv 2 (Fin 2 → ℂ)).symm (Pi.single j 1)

/-- The entry of a linear map of `C^2` in row `i` and column `j`. -/
def entry (A : C2 →ₗ[ℂ] C2) (i j : Fin 2) : ℂ := A (unitAt j) i

/-- **A map of `C^2` with determinant one and trace `2 cos ω` has the two levels `exp(iω)` and `exp(-iω)`.** -/
theorem levelsAt_C2 {M : Type} [AddCommMonoid M] (g : ℂ → M) (A : C2 →ₗ[ℂ] C2) (ω : ℝ)
    (htr : entry A 0 0 + entry A 1 1 = 2 * (Real.cos ω : ℂ))
    (hdet : entry A 0 0 * entry A 1 1 - entry A 0 1 * entry A 1 0 = 1) :
    levelsAt g A = g (Complex.exp ((ω : ℂ) * Complex.I)) + g (Complex.exp (((-ω : ℝ) : ℂ) * Complex.I)) := by
  classical
  have hent : ∀ i j, LinearMap.toMatrix (PiLp.basisFun 2 ℂ (Fin 2)) (PiLp.basisFun 2 ℂ (Fin 2)) A i j
      = entry A i j := by
    intro i j
    rw [LinearMap.toMatrix_apply, PiLp.basisFun_repr, PiLp.basisFun_apply]
    rfl
  have hz : Complex.exp ((ω : ℂ) * Complex.I) + Complex.exp (((-ω : ℝ) : ℂ) * Complex.I) = 2 * (Real.cos ω : ℂ) := by
    push_cast
    rw [Complex.exp_mul_I, Complex.exp_mul_I, Complex.cos_neg, Complex.sin_neg]
    ring
  have hz' : Complex.exp ((ω : ℂ) * Complex.I) * Complex.exp (((-ω : ℝ) : ℂ) * Complex.I) = 1 := by
    rw [← Complex.exp_add]
    push_cast
    rw [neg_mul, add_neg_cancel, Complex.exp_zero]
  have hp : LinearMap.charpoly A
      = (Polynomial.X - Polynomial.C (Complex.exp ((ω : ℂ) * Complex.I)))
        * (Polynomial.X - Polynomial.C (Complex.exp (((-ω : ℝ) : ℂ) * Complex.I))) := by
    have h1 : (Polynomial.C (entry A 0 0) + Polynomial.C (entry A 1 1) : Polynomial ℂ)
        = Polynomial.C (Complex.exp ((ω : ℂ) * Complex.I))
          + Polynomial.C (Complex.exp (((-ω : ℝ) : ℂ) * Complex.I)) := by
      rw [← Polynomial.C_add, ← Polynomial.C_add, htr, hz]
    have h2 : (Polynomial.C (entry A 0 0) * Polynomial.C (entry A 1 1)
        - Polynomial.C (entry A 0 1) * Polynomial.C (entry A 1 0) : Polynomial ℂ)
        = Polynomial.C (Complex.exp ((ω : ℂ) * Complex.I))
          * Polynomial.C (Complex.exp (((-ω : ℝ) : ℂ) * Complex.I)) := by
      rw [← Polynomial.C_mul, ← Polynomial.C_mul, ← Polynomial.C_mul, ← Polynomial.C_sub, hdet, hz']
    rw [← LinearMap.charpoly_toMatrix A (PiLp.basisFun 2 ℂ (Fin 2)), Matrix.charpoly, Matrix.det_fin_two,
      Matrix.charmatrix_apply_eq, Matrix.charmatrix_apply_eq, Matrix.charmatrix_apply_ne _ _ _ (by decide),
      Matrix.charmatrix_apply_ne _ _ _ (by decide), hent, hent, hent, hent]
    linear_combination (-Polynomial.X) * h1 + h2
  unfold levelsAt
  rw [hp, Polynomial.roots_mul (mul_ne_zero (Polynomial.X_sub_C_ne_zero _) (Polynomial.X_sub_C_ne_zero _)),
    Polynomial.roots_X_sub_C, Polynomial.roots_X_sub_C, Multiset.map_add, Multiset.sum_add, Multiset.map_singleton,
    Multiset.map_singleton, Multiset.sum_singleton, Multiset.sum_singleton]

/-- Of the two levels at the quasienergies `ω` and `-ω`, `ω` from `0` up to `π` with `π` left out, the sea holds the
    one at `-ω`. -/
theorem seaShare_pair (ω : ℝ) (h0 : 0 ≤ ω) (h1 : ω < Real.pi) :
    seaShare (Complex.exp ((ω : ℂ) * Complex.I)) + seaShare (Complex.exp (((-ω : ℝ) : ℂ) * Complex.I)) = -ω := by
  have e1 : quasi (Complex.exp ((ω : ℂ) * Complex.I)) = -ω := by
    have h := quasi_exp (-ω) ⟨by linarith, by linarith [Real.pi_pos]⟩
    rwa [neg_neg] at h
  have e2 : quasi (Complex.exp (((-ω : ℝ) : ℂ) * Complex.I)) = ω := quasi_exp ω ⟨by linarith [Real.pi_pos], h1⟩
  unfold seaShare
  rw [e1, e2, min_eq_left (by linarith), min_eq_right h0, add_zero]

/-- Where two levels meet at `-1` the sea holds both, each at `-π`. -/
theorem seaShare_cut :
    seaShare (Complex.exp ((Real.pi : ℂ) * Complex.I)) + seaShare (Complex.exp (((-Real.pi : ℝ) : ℂ) * Complex.I))
      = -(2 * Real.pi) := by
  have e2 : Complex.exp (((-Real.pi : ℝ) : ℂ) * Complex.I) = -1 := by
    push_cast
    rw [neg_mul, Complex.exp_neg, Complex.exp_pi_mul_I, inv_neg_one]
  have hq : seaShare (-1) = -Real.pi := by
    unfold seaShare quasi
    rw [Complex.arg_neg_one, min_eq_left (by linarith [Real.pi_pos])]
  rw [Complex.exp_pi_mul_I, e2, hq]
  ring

/-- The rotation of the two components by the angle `m`, `[a', b'] = [c a - s b, s a + c b]`: the encounter's form in
    RCA-GAUGE-CONE-1 (amendment 1, A1), on one copy. -/
def turnUD (m : ℝ) : C2 →ₗ[ℂ] C2 where
  toFun v := (WithLp.equiv 2 (Fin 2 → ℂ)).symm
    ![(Real.cos m : ℂ) * v 0 - (Real.sin m : ℂ) * v 1, (Real.sin m : ℂ) * v 0 + (Real.cos m : ℂ) * v 1]
  map_add' v w := by
    apply C2_ext <;> simp <;> ring
  map_smul' z v := by
    apply C2_ext <;> simp <;> ring

theorem turnUD_zero_place (m : ℝ) (v : C2) : turnUD m v 0 = (Real.cos m : ℂ) * v 0 - (Real.sin m : ℂ) * v 1 := rfl

theorem turnUD_one_place (m : ℝ) (v : C2) : turnUD m v 1 = (Real.sin m : ℂ) * v 0 + (Real.cos m : ℂ) * v 1 := rfl

/-- A beat of two hops of `n` along the third axis with a rotation after each. -/
def twoTurns (n : ℕ) (m m' : ℝ) : List (Move C2) := [.hop ⟨2, n⟩, .read (turnUD m), .hop ⟨2, n⟩, .read (turnUD m')]

/-- The hop along the third axis at one wave number turns the first place by `exp(iφ)` and the second by
    `exp(-iφ)`, `φ = -n k`. -/
theorem hop_z_places (n : ℕ) (k : Axis → ℝ) (v : C2) :
    moveAt pauli (half_smul 1) (half_smul (-1)) k (.hop ⟨2, n⟩) v 0
        = Complex.exp (((-((n : ℝ) * k 2) : ℝ) : ℂ) * Complex.I) * v 0
      ∧ moveAt pauli (half_smul 1) (half_smul (-1)) k (.hop ⟨2, n⟩) v 1
        = Complex.exp ((((n : ℝ) * k 2 : ℝ) : ℂ) * Complex.I) * v 1 := by
  obtain ⟨a1, a2, b3, b4⟩ := half_z v
  constructor
  · show Complex.exp _ * (half 1 2 v) 0 + Complex.exp _ * (half (-1) 2 v) 0 = _
    rw [a1, b3, mul_zero, add_zero]
  · show Complex.exp _ * (half 1 2 v) 1 + Complex.exp _ * (half (-1) 2 v) 1 = _
    rw [a2, b4, mul_zero, zero_add]

/-- The two-turn beat's value at one wave number, place by place. -/
theorem twoTurns_places (n : ℕ) (m m' : ℝ) (k : Axis → ℝ) (v : C2) :
    let p : ℂ := Complex.exp (((-((n : ℝ) * k 2) : ℝ) : ℂ) * Complex.I)
    let q : ℂ := Complex.exp ((((n : ℝ) * k 2 : ℝ) : ℂ) * Complex.I)
    beatAt pauli (half_smul 1) (half_smul (-1)) k (twoTurns n m m') v 0
        = (Real.cos m' : ℂ) * (p * ((Real.cos m : ℂ) * (p * v 0) - (Real.sin m : ℂ) * (q * v 1)))
          - (Real.sin m' : ℂ) * (q * ((Real.sin m : ℂ) * (p * v 0) + (Real.cos m : ℂ) * (q * v 1)))
      ∧ beatAt pauli (half_smul 1) (half_smul (-1)) k (twoTurns n m m') v 1
        = (Real.sin m' : ℂ) * (p * ((Real.cos m : ℂ) * (p * v 0) - (Real.sin m : ℂ) * (q * v 1)))
          + (Real.cos m' : ℂ) * (q * ((Real.sin m : ℂ) * (p * v 0) + (Real.cos m : ℂ) * (q * v 1))) := by
  intro p q
  unfold twoTurns
  obtain ⟨a0, a1⟩ := hop_z_places n k v
  obtain ⟨b0, b1⟩ := hop_z_places n k
    (turnUD m (moveAt pauli (half_smul 1) (half_smul (-1)) k (.hop ⟨2, n⟩) v))
  rw [beatAt_cons pauli (half_smul 1) (half_smul (-1)), beatAt_cons pauli (half_smul 1) (half_smul (-1)),
    beatAt_cons pauli (half_smul 1) (half_smul (-1)), beatAt_cons pauli (half_smul 1) (half_smul (-1)),
    beatAt_nil pauli (half_smul 1) (half_smul (-1)), moveAt_read pauli (half_smul 1) (half_smul (-1)),
    moveAt_read pauli (half_smul 1) (half_smul (-1))]
  constructor
  · rw [turnUD_zero_place, b0, b1, turnUD_zero_place, turnUD_one_place, a0, a1]
  · rw [turnUD_one_place, b0, b1, turnUD_zero_place, turnUD_one_place, a0, a1]

/-- The entries of the two-turn beat at the wave number `k`: its trace is `2 (cos m cos m' cos(2 n k) - sin m sin m')`
    and its determinant is one. -/
theorem twoTurns_entries (n : ℕ) (m m' : ℝ) (k : Axis → ℝ) :
    let A := beatAt pauli (half_smul 1) (half_smul (-1)) k (twoTurns n m m')
    entry A 0 0 + entry A 1 1
        = 2 * ((Real.cos m * Real.cos m' * Real.cos (2 * ((n : ℝ) * k 2)) - Real.sin m * Real.sin m' : ℝ) : ℂ)
      ∧ entry A 0 0 * entry A 1 1 - entry A 0 1 * entry A 1 0 = 1 := by
  intro A
  have hv := twoTurns_places n m m' k
  dsimp only at hv
  generalize hp : Complex.exp (((-((n : ℝ) * k 2) : ℝ) : ℂ) * Complex.I) = p at hv
  generalize hq : Complex.exp ((((n : ℝ) * k 2 : ℝ) : ℂ) * Complex.I) = q at hv
  have hpq : p * q = 1 := by
    rw [← hp, ← hq, ← Complex.exp_add]
    push_cast
    rw [neg_mul, neg_add_cancel, Complex.exp_zero]
  have hsq : p * p + q * q = 2 * ((Real.cos (2 * ((n : ℝ) * k 2)) : ℝ) : ℂ) := by
    rw [← hp, ← hq, ← Complex.exp_add, ← Complex.exp_add]
    push_cast
    rw [show -((n : ℂ) * (k 2 : ℂ)) * Complex.I + -((n : ℂ) * (k 2 : ℂ)) * Complex.I
        = -(2 * ((n : ℂ) * (k 2 : ℂ))) * Complex.I by ring,
      show (n : ℂ) * (k 2 : ℂ) * Complex.I + (n : ℂ) * (k 2 : ℂ) * Complex.I
        = 2 * ((n : ℂ) * (k 2 : ℂ)) * Complex.I by ring,
      Complex.exp_mul_I, Complex.exp_mul_I, Complex.cos_neg, Complex.sin_neg]
    ring
  have hcs : (Real.cos m : ℂ) ^ 2 + (Real.sin m : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add, Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  have hcs' : (Real.cos m' : ℂ) ^ 2 + (Real.sin m' : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add, Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  have u00 : unitAt 0 0 = 1 := by simp [unitAt]
  have u01 : unitAt 0 1 = 0 := by simp [unitAt]
  have u10 : unitAt 1 0 = 0 := by simp [unitAt]
  have u11 : unitAt 1 1 = 1 := by simp [unitAt]
  have E00 : entry A 0 0 = (Real.cos m' : ℂ) * (p * ((Real.cos m : ℂ) * p))
      - (Real.sin m' : ℂ) * (q * ((Real.sin m : ℂ) * p)) := by
    show A (unitAt 0) 0 = _
    rw [(hv (unitAt 0)).1, u00, u01]; ring
  have E10 : entry A 1 0 = (Real.sin m' : ℂ) * (p * ((Real.cos m : ℂ) * p))
      + (Real.cos m' : ℂ) * (q * ((Real.sin m : ℂ) * p)) := by
    show A (unitAt 0) 1 = _
    rw [(hv (unitAt 0)).2, u00, u01]; ring
  have E01 : entry A 0 1 = -(Real.cos m' : ℂ) * (p * ((Real.sin m : ℂ) * q))
      - (Real.sin m' : ℂ) * (q * ((Real.cos m : ℂ) * q)) := by
    show A (unitAt 1) 0 = _
    rw [(hv (unitAt 1)).1, u10, u11]; ring
  have E11 : entry A 1 1 = -(Real.sin m' : ℂ) * (p * ((Real.sin m : ℂ) * q))
      + (Real.cos m' : ℂ) * (q * ((Real.cos m : ℂ) * q)) := by
    show A (unitAt 1) 1 = _
    rw [(hv (unitAt 1)).2, u10, u11]; ring
  constructor
  · rw [E00, E11]
    simp only [Complex.ofReal_sub, Complex.ofReal_mul]
    linear_combination (Real.cos m' : ℂ) * (Real.cos m : ℂ) * hsq - 2 * (Real.sin m' : ℂ) * (Real.sin m : ℂ) * hpq
  · rw [E00, E01, E10, E11]
    linear_combination ((Real.cos m' : ℂ) ^ 2 + (Real.sin m' : ℂ) ^ 2)
        * ((Real.cos m : ℂ) ^ 2 + (Real.sin m : ℂ) ^ 2) * (p * q + 1) * hpq
      + ((Real.cos m' : ℂ) ^ 2 + (Real.sin m' : ℂ) ^ 2) * hcs + hcs'

/-- The cosine of the quasienergy of the two-turn beat on the torus of side `2n`, at the twist `t`. -/
def turnCos (n : ℕ) (m m' t : ℝ) : ℝ :=
  Real.cos m * Real.cos m' * Real.cos (((2 * n : ℕ) : ℝ) * t) - Real.sin m * Real.sin m'

/-- The cosine of the two-turn beat's quasienergy lies between `-1` and `1`. -/
theorem turnCos_mem (n : ℕ) (m m' t : ℝ) : -1 ≤ turnCos n m m' t ∧ turnCos n m m' t ≤ 1 := by
  unfold turnCos
  have h1 := Real.neg_one_le_cos (((2 * n : ℕ) : ℝ) * t)
  have h2 := Real.cos_le_one (((2 * n : ℕ) : ℝ) * t)
  generalize Real.cos (((2 * n : ℕ) : ℝ) * t) = c at h1 h2 ⊢
  have p1 := Real.neg_one_le_cos (m + m')
  have p2 := Real.cos_le_one (m + m')
  have q1 := Real.neg_one_le_cos (m - m')
  have q2 := Real.cos_le_one (m - m')
  rw [Real.cos_add] at p1 p2
  rw [Real.cos_sub] at q1 q2
  have hc : (0 : ℝ) ≤ 1 + c := by linarith
  have hc' : (0 : ℝ) ≤ 1 - c := by linarith
  have a1 := mul_nonneg hc (sub_nonneg.mpr p2)
  have a2 := mul_nonneg hc' (neg_le_iff_add_nonneg'.mp q1)
  have b1 := mul_nonneg hc (neg_le_iff_add_nonneg'.mp p1)
  have b2 := mul_nonneg hc' (sub_nonneg.mpr q2)
  constructor <;> nlinarith

/-- The untwisted link. -/
def still : Axis → ℝ := fun _ => 0

/-- **The two levels of the two-turn beat, at every wave number.** On the torus of side `2n`, at the twist `t` along the
    third axis, a sum over the levels at each wave number is over `exp(iω)` and `exp(-iω)` with
    `ω = arccos (turnCos n m m' t)`. -/
theorem twoTurns_levels (n : ℕ) [NeZero n] [NeZero (2 * n)] {M : Type} [AddCommMonoid M] (g : ℂ → M) (m m' t : ℝ)
    (q : Axis → ZMod (2 * n)) :
    levelsAt g (beatAt pauli (half_smul 1) (half_smul (-1))
        (fun b => waveNumber (2 * n) q b - (still b + LinkTwist.alongAxis 2 t b)) (twoTurns n m m'))
      = g (Complex.exp ((Real.arccos (turnCos n m m' t) : ℂ) * Complex.I))
        + g (Complex.exp (((-Real.arccos (turnCos n m m' t) : ℝ) : ℂ) * Complex.I)) := by
  obtain ⟨h, h'⟩ := turnCos_mem n m m' t
  have hcos : Real.cos (Real.arccos (turnCos n m m' t)) = turnCos n m m' t := Real.cos_arccos h h'
  obtain ⟨htr, hdet⟩ := twoTurns_entries n m m'
    (fun b => waveNumber (2 * n) q b - (still b + LinkTwist.alongAxis 2 t b))
  have hk : Real.cos (2 * ((n : ℝ) * (waveNumber (2 * n) q 2 - (still 2 + LinkTwist.alongAxis 2 t 2))))
      = Real.cos (((2 * n : ℕ) : ℝ) * t) := by
    have hn : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
    have e : 2 * ((n : ℝ) * (waveNumber (2 * n) q 2 - (still 2 + LinkTwist.alongAxis 2 t 2)))
        = ((q 2).val : ℝ) * (2 * Real.pi) - ((2 * n : ℕ) : ℝ) * t := by
      simp only [waveNumber, still, LinkTwist.alongAxis, if_true, zero_add]
      push_cast
      field_simp
    rw [e, Real.cos_nat_mul_two_pi_sub]
  rw [hk] at htr
  refine levelsAt_C2 g _ _ ?_ hdet
  rw [hcos]
  exact htr

/-- **The sea of the two-turn beat, in closed form.** On the torus of side `2n`, at the twist `t` along the third
    axis, the beat has at every wave number the two quasienergies `± arccos (turnCos n m m' t)` (`twoTurns_levels`).
    Where that cosine is above `-1` the sea's energy is `-arccos (turnCos n m m' t)`, once for every site; at `-1` both
    levels are on the cut and the energy is `-2π` a site (`twoTurns_sea_cut`). -/
theorem twoTurns_sea (n : ℕ) [NeZero n] [NeZero (2 * n)] (m m' t : ℝ) (h : -1 < turnCos n m m' t)
    (h' : turnCos n m m' t ≤ 1) :
    seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m m') still 2 t
      = -(((2 * n : ℕ) : ℝ) ^ 3 * Real.arccos (turnCos n m m' t)) := by
  have hcos : Real.cos (Real.arccos (turnCos n m m' t)) = turnCos n m m' t := Real.cos_arccos h.le h'
  have hlt : Real.arccos (turnCos n m m' t) < Real.pi := by
    refine lt_of_le_of_ne (Real.arccos_le_pi _) fun hpi => ?_
    have := Real.arccos_eq_pi.mp hpi
    linarith
  have hq : ∀ q : Axis → ZMod (2 * n), levelsAt seaShare
      (beatAt pauli (half_smul 1) (half_smul (-1))
        (fun b => waveNumber (2 * n) q b - (still b + LinkTwist.alongAxis 2 t b)) (twoTurns n m m'))
      = -Real.arccos (turnCos n m m' t) := by
    intro q
    obtain ⟨htr, hdet⟩ := twoTurns_entries n m m'
      (fun b => waveNumber (2 * n) q b - (still b + LinkTwist.alongAxis 2 t b))
    have hk : Real.cos (2 * ((n : ℝ) * (waveNumber (2 * n) q 2 - (still 2 + LinkTwist.alongAxis 2 t 2))))
        = Real.cos (((2 * n : ℕ) : ℝ) * t) := by
      have hn : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
      have e : 2 * ((n : ℝ) * (waveNumber (2 * n) q 2 - (still 2 + LinkTwist.alongAxis 2 t 2)))
          = ((q 2).val : ℝ) * (2 * Real.pi) - ((2 * n : ℕ) : ℝ) * t := by
        simp only [waveNumber, still, LinkTwist.alongAxis, if_true, zero_add]
        push_cast
        field_simp
      rw [e, Real.cos_nat_mul_two_pi_sub]
    rw [hk] at htr
    have htr' : entry (beatAt pauli (half_smul 1) (half_smul (-1))
        (fun b => waveNumber (2 * n) q b - (still b + LinkTwist.alongAxis 2 t b)) (twoTurns n m m')) 0 0
        + entry (beatAt pauli (half_smul 1) (half_smul (-1))
        (fun b => waveNumber (2 * n) q b - (still b + LinkTwist.alongAxis 2 t b)) (twoTurns n m m')) 1 1
        = 2 * ((Real.cos (Real.arccos (turnCos n m m' t)) : ℝ) : ℂ) := by
      rw [hcos]
      exact htr
    rw [levelsAt_C2 seaShare _ _ htr' hdet, seaShare_pair _ (Real.arccos_nonneg _) hlt]
  refine (seaAt_waves pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m m') still 2 t).trans ?_
  rw [Finset.sum_congr rfl fun q _ => hq q, Finset.sum_const, Finset.card_univ]
  simp [ZMod.card]

/-- **On the cut the sea holds both levels**: where the cosine is `-1` the two-turn beat's sea has the energy
    `-2π (2n)³`, twice the `-π (2n)³` that `twoTurns_sea`'s form has there. -/
theorem twoTurns_sea_cut (n : ℕ) [NeZero n] [NeZero (2 * n)] (m m' t : ℝ) (h : turnCos n m m' t = -1) :
    seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m m') still 2 t
      = -(((2 * n : ℕ) : ℝ) ^ 3 * (2 * Real.pi)) := by
  have hq : ∀ q : Axis → ZMod (2 * n), levelsAt seaShare
      (beatAt pauli (half_smul 1) (half_smul (-1))
        (fun b => waveNumber (2 * n) q b - (still b + LinkTwist.alongAxis 2 t b)) (twoTurns n m m'))
      = -(2 * Real.pi) := by
    intro q
    rw [twoTurns_levels n seaShare m m' t q, h, Real.arccos_neg_one]
    exact seaShare_cut
  refine (seaAt_waves pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m m') still 2 t).trans ?_
  rw [Finset.sum_congr rfl fun q _ => hq q, Finset.sum_const, Finset.card_univ]
  simp [ZMod.card]

/-- The side of the torus of side `2n`, as a real number. -/
def side (n : ℕ) : ℝ := ((2 * n : ℕ) : ℝ)

theorem side_pos (n : ℕ) [NeZero n] : 0 < side n := by
  have : 0 < n := Nat.pos_of_ne_zero (NeZero.ne n)
  unfold side
  exact_mod_cast (by omega : 0 < 2 * n)

theorem cos_sq_lt (m : ℝ) (hm : Real.sin m ≠ 0) : Real.cos m ^ 2 < 1 := by
  have h := Real.sin_sq_add_cos_sq m
  have h2 : 0 < Real.sin m ^ 2 := by positivity
  linarith

/-- Smooth twice: the first derivative is differentiable and the second continuous. -/
theorem smooth_twice (F : ℝ → ℝ) (hF : ContDiff ℝ 2 F) :
    Differentiable ℝ (deriv F) ∧ Continuous (deriv (deriv F)) := by
  have h1 : ContDiff ℝ (1 : ℕ) (deriv^[1] F) := ContDiff.iterate_deriv' 1 1 (by exact_mod_cast hF)
  have h2 : ContDiff ℝ (0 : ℕ) (deriv^[2] F) := ContDiff.iterate_deriv' 0 2 (by exact_mod_cast hF)
  exact ⟨h1.differentiable (by norm_num), h2.continuous⟩

/-! ### A sea with a gap -/

/-- The sea of the beat whose second rotation is none, for `sin m` not zero: `-(2n)³ arccos (cos m cos (2n t))`. -/
theorem gapped_sea (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0) :
    seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m 0) still 2
      = fun t => -(side n ^ 3 * Real.arccos (Real.cos m * Real.cos (side n * t))) := by
  funext t
  have hc := cos_sq_lt m hm
  have hb : (Real.cos m * Real.cos (side n * t)) ^ 2 < 1 := by
    rw [mul_pow]
    calc Real.cos m ^ 2 * Real.cos (side n * t) ^ 2 ≤ Real.cos m ^ 2 * 1 :=
          mul_le_mul_of_nonneg_left (Real.cos_sq_le_one _) (sq_nonneg _)
      _ < 1 := by linarith
  have he : turnCos n m 0 t = Real.cos m * Real.cos (side n * t) := by
    unfold turnCos side
    rw [Real.cos_zero, Real.sin_zero, mul_one, mul_zero, sub_zero]
  have hab := abs_lt.mp ((sq_lt_one_iff_abs_lt_one _).mp hb)
  rw [twoTurns_sea n m 0 t (by rw [he]; exact hab.1) (by rw [he]; exact hab.2.le), he]
  rfl

/-- The slope of the gapped sea in the twist. -/
theorem gapped_slope (N c t : ℝ) (hc : c ^ 2 < 1) :
    HasDerivAt (fun t : ℝ => -(N ^ 3 * Real.arccos (c * Real.cos (N * t))))
      (-(N ^ 4 * c) * (Real.sin (N * t) * (1 / √(1 - (c * Real.cos (N * t)) ^ 2)))) t := by
  have hb : (c * Real.cos (N * t)) ^ 2 < 1 := by
    rw [mul_pow]
    calc c ^ 2 * Real.cos (N * t) ^ 2 ≤ c ^ 2 * 1 := mul_le_mul_of_nonneg_left (Real.cos_sq_le_one _) (sq_nonneg _)
      _ < 1 := by linarith
  have hab := abs_lt.mp ((sq_lt_one_iff_abs_lt_one _).mp hb)
  have h1 : HasDerivAt (fun t : ℝ => c * Real.cos (N * t)) (c * (-Real.sin (N * t) * N)) t := by
    have := ((Real.hasDerivAt_cos (N * t)).comp t ((hasDerivAt_id t).const_mul N)).const_mul c
    simpa using this
  have h2 := (((Real.hasDerivAt_arccos hab.1.ne' hab.2.ne).comp t h1).const_mul (N ^ 3)).neg
  convert h2 using 1
  · rfl
  ring

theorem gapped_smooth (N c : ℝ) (hc : c ^ 2 < 1) :
    ContDiff ℝ 2 (fun t : ℝ => -(N ^ 3 * Real.arccos (c * Real.cos (N * t)))) := by
  refine contDiff_iff_contDiffAt.mpr fun t => ?_
  have hb : (c * Real.cos (N * t)) ^ 2 < 1 := by
    rw [mul_pow]
    calc c ^ 2 * Real.cos (N * t) ^ 2 ≤ c ^ 2 * 1 := mul_le_mul_of_nonneg_left (Real.cos_sq_le_one _) (sq_nonneg _)
      _ < 1 := by linarith
  have hab := abs_lt.mp ((sq_lt_one_iff_abs_lt_one _).mp hb)
  have h1 : ContDiffAt ℝ 2 (fun t : ℝ => c * Real.cos (N * t)) t :=
    (contDiff_const.mul (Real.contDiff_cos.comp (contDiff_const.mul contDiff_id))).contDiffAt
  exact ((contDiffAt_const).mul ((Real.contDiffAt_arccos hab.1.ne' hab.2.ne).comp t h1)).neg

/-- For `sin m` not zero the gapped beat's quasienergies are off `0` and off `π` at every twist. -/
theorem gapped_off (m x : ℝ) (hm : Real.sin m ≠ 0) :
    0 < Real.arccos (Real.cos m * Real.cos x) ∧ Real.arccos (Real.cos m * Real.cos x) < Real.pi := by
  have hb : (Real.cos m * Real.cos x) ^ 2 < 1 := by
    rw [mul_pow]
    calc Real.cos m ^ 2 * Real.cos x ^ 2 ≤ Real.cos m ^ 2 * 1 :=
          mul_le_mul_of_nonneg_left (Real.cos_sq_le_one _) (sq_nonneg _)
      _ < 1 := by linarith [cos_sq_lt m hm]
  have hab := abs_lt.mp ((sq_lt_one_iff_abs_lt_one _).mp hb)
  refine ⟨Real.arccos_pos.mpr hab.2, lt_of_le_of_ne (Real.arccos_le_pi _) fun hpi => ?_⟩
  linarith [Real.arccos_eq_pi.mp hpi]

/-- **A sea with a gap: its curvature averages to zero over the period, and is `-N⁵ cos m / |sin m|` at twist zero.** On
    the torus of side `N = 2n`, for `sin m` not zero, the beat of two hops along the third axis with one rotation by `m`
    between them has the quasienergies `± arccos (cos m cos (N t))` (`twoTurns_levels`), off `0` and off `π` at every
    twist (`gapped_off`). Its sea's energy has the second derivative `-N⁵ cos m / |sin m|` at twist zero,
    `-N² cos m / |sin m|` a site, not zero where `cos m` is not; and that second derivative integrates to zero over the
    period `2π/N`. -/
theorem gapped_sea_curvature (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0) :
    (∫ t in (0 : ℝ)..(2 * Real.pi / ((2 * n : ℕ) : ℝ)),
        deriv (deriv (seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m 0) still 2)) t = 0)
      ∧ deriv (deriv (seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m 0) still 2)) 0
          = -(side n ^ 5 * (Real.cos m / |Real.sin m|)) := by
  have hc := cos_sq_lt m hm
  have hE := gapped_sea n m hm
  have hsm := smooth_twice _ (gapped_smooth (side n) (Real.cos m) hc)
  refine ⟨?_, ?_⟩
  · exact sea_curvature_average_zero pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m 0) still 2
      (by rw [hE]; exact hsm.1) (by rw [hE]; exact hsm.2)
  · rw [hE]
    have hd : deriv (fun t : ℝ => -(side n ^ 3 * Real.arccos (Real.cos m * Real.cos (side n * t))))
        = fun t => -(side n ^ 4 * Real.cos m)
            * (Real.sin (side n * t) * (1 / √(1 - (Real.cos m * Real.cos (side n * t)) ^ 2))) :=
      funext fun t => (gapped_slope (side n) (Real.cos m) t hc).deriv
    rw [hd]
    have h0 : (1 : ℝ) - (Real.cos m * Real.cos (side n * 0)) ^ 2 = Real.sin m ^ 2 := by
      rw [mul_zero, Real.cos_zero, mul_one]
      linarith [Real.sin_sq_add_cos_sq m]
    have hs : HasDerivAt (fun t : ℝ => Real.sin (side n * t)) (side n) 0 := by
      have := (Real.hasDerivAt_sin (side n * 0)).comp (0 : ℝ) ((hasDerivAt_id (0 : ℝ)).const_mul (side n))
      simpa [Function.comp_def] using this
    have hin : DifferentiableAt ℝ (fun t : ℝ => 1 - (Real.cos m * Real.cos (side n * t)) ^ 2) 0 := by
      fun_prop
    have hne : (fun t : ℝ => 1 - (Real.cos m * Real.cos (side n * t)) ^ 2) 0 ≠ 0 := by
      show (1 : ℝ) - (Real.cos m * Real.cos (side n * 0)) ^ 2 ≠ 0
      rw [h0]
      positivity
    have hh : DifferentiableAt ℝ (fun t : ℝ => 1 / √(1 - (Real.cos m * Real.cos (side n * t)) ^ 2)) 0 := by
      refine (differentiableAt_const _).fun_div (hin.sqrt hne) ?_
      show √(1 - (Real.cos m * Real.cos (side n * 0)) ^ 2) ≠ 0
      rw [h0, Real.sqrt_sq_eq_abs]
      exact abs_ne_zero.mpr hm
    have hp := (hs.fun_mul hh.hasDerivAt).const_mul (-(side n ^ 4 * Real.cos m))
    rw [hp.deriv, h0, Real.sqrt_sq_eq_abs, mul_zero, Real.sin_zero]
    ring

/- PLANTED FALSE (must fail): the curvature at twist zero claimed to be zero.
theorem gapped_zero_planted (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0) (_ : 0 < Real.cos m) :
    deriv (deriv (seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m 0) still 2)) 0 = 0 := by
  rw [(gapped_sea_curvature n m hm).2]
-/

/-! ### A sea whose quasienergies meet at zero -/

/-- The sea of the beat whose second rotation undoes the first, for `sin m` not zero:
    `-(2n)³ arccos (cos² m cos (2n t) + sin² m)`. -/
theorem meeting_sea (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0) (t : ℝ) :
    seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2 t
      = -(side n ^ 3 * Real.arccos (Real.cos m ^ 2 * Real.cos (side n * t) + Real.sin m ^ 2)) := by
  have hc := cos_sq_lt m hm
  have hs := Real.sin_sq_add_cos_sq m
  have he : turnCos n m (-m) t = Real.cos m ^ 2 * Real.cos (side n * t) + Real.sin m ^ 2 := by
    unfold turnCos side
    rw [Real.cos_neg, Real.sin_neg]
    ring
  have hlo := mul_le_mul_of_nonneg_left (Real.neg_one_le_cos (side n * t)) (sq_nonneg (Real.cos m))
  have hhi := mul_le_mul_of_nonneg_left (Real.cos_le_one (side n * t)) (sq_nonneg (Real.cos m))
  rw [twoTurns_sea n m (-m) t (by rw [he]; linarith) (by rw [he]; linarith), he]
  rfl

/-- Over one period, for `sin m` not zero and `cos m` above zero, the same energy is a smooth function's:
    `-2 N³ arcsin (cos m sin (N t / 2))` (`meeting_arc`). -/
def arc (N c : ℝ) : ℝ → ℝ := fun t => -(N ^ 3 * (2 * Real.arcsin (c * Real.sin (N / 2 * t))))

theorem arccos_half (c x : ℝ) (hc0 : 0 ≤ c) (hc1 : c ≤ 1) (hx0 : 0 ≤ x) (hx1 : x ≤ Real.pi) :
    Real.arccos (c ^ 2 * Real.cos (2 * x) + (1 - c ^ 2)) = 2 * Real.arcsin (c * Real.sin x) := by
  have hs0 : 0 ≤ Real.sin x := Real.sin_nonneg_of_nonneg_of_le_pi hx0 hx1
  have hy0 : 0 ≤ c * Real.sin x := mul_nonneg hc0 hs0
  have hy1 : c * Real.sin x ≤ 1 := mul_le_one₀ hc1 hs0 (Real.sin_le_one _)
  have hcos : Real.cos (2 * Real.arcsin (c * Real.sin x)) = c ^ 2 * Real.cos (2 * x) + (1 - c ^ 2) := by
    rw [Real.cos_two_mul, Real.cos_sq', Real.sin_arcsin (by linarith) hy1, Real.cos_two_mul, Real.cos_sq' x]
    ring
  rw [← hcos, Real.arccos_cos (by linarith [Real.arcsin_nonneg.mpr hy0])
    (by linarith [Real.arcsin_le_pi_div_two (c * Real.sin x)])]

theorem meeting_arc (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0) (hc : 0 < Real.cos m) (t : ℝ)
    (h0 : 0 ≤ t) (h1 : t ≤ 2 * Real.pi / side n) :
    seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2 t = arc (side n) (Real.cos m) t := by
  have hN := side_pos n
  have hx0 : 0 ≤ side n / 2 * t := by positivity
  have hx1 : side n / 2 * t ≤ Real.pi := by
    calc side n / 2 * t ≤ side n / 2 * (2 * Real.pi / side n) := mul_le_mul_of_nonneg_left h1 (by positivity)
      _ = Real.pi := by
        field_simp
  rw [meeting_sea n m hm t]
  unfold arc
  rw [← arccos_half (Real.cos m) (side n / 2 * t) hc.le (Real.cos_le_one m) hx0 hx1]
  have e : Real.sin m ^ 2 = 1 - Real.cos m ^ 2 := Real.sin_sq m
  have hx : 2 * (side n / 2 * t) = side n * t := by ring
  rw [e, hx]

theorem arc_slope (N c t : ℝ) (hc : c ^ 2 < 1) :
    HasDerivAt (arc N c) (-(N ^ 4 * c) * (Real.cos (N / 2 * t) * (1 / √(1 - (c * Real.sin (N / 2 * t)) ^ 2)))) t := by
  have hb : (c * Real.sin (N / 2 * t)) ^ 2 < 1 := by
    rw [mul_pow]
    calc c ^ 2 * Real.sin (N / 2 * t) ^ 2 ≤ c ^ 2 * 1 := mul_le_mul_of_nonneg_left (Real.sin_sq_le_one _) (sq_nonneg _)
      _ < 1 := by linarith
  have hab := abs_lt.mp ((sq_lt_one_iff_abs_lt_one _).mp hb)
  have h1 : HasDerivAt (fun t : ℝ => c * Real.sin (N / 2 * t)) (c * (Real.cos (N / 2 * t) * (N / 2))) t := by
    have := ((Real.hasDerivAt_sin (N / 2 * t)).comp t ((hasDerivAt_id t).const_mul (N / 2))).const_mul c
    simpa using this
  have h2 := (((HasDerivAt.comp (h := fun t : ℝ => c * Real.sin (N / 2 * t)) t
    (Real.hasDerivAt_arcsin hab.1.ne' hab.2.ne) h1).const_mul 2).const_mul (N ^ 3)).neg
  unfold arc
  convert h2 using 1
  · rfl
  ring

theorem arc_smooth (N c : ℝ) (hc : c ^ 2 < 1) : ContDiff ℝ 2 (arc N c) := by
  refine contDiff_iff_contDiffAt.mpr fun t => ?_
  have hb : (c * Real.sin (N / 2 * t)) ^ 2 < 1 := by
    rw [mul_pow]
    calc c ^ 2 * Real.sin (N / 2 * t) ^ 2 ≤ c ^ 2 * 1 := mul_le_mul_of_nonneg_left (Real.sin_sq_le_one _) (sq_nonneg _)
      _ < 1 := by linarith
  have hab := abs_lt.mp ((sq_lt_one_iff_abs_lt_one _).mp hb)
  have h1 : ContDiffAt ℝ 2 (fun t : ℝ => c * Real.sin (N / 2 * t)) t :=
    (contDiff_const.mul (Real.contDiff_sin.comp (contDiff_const.mul contDiff_id))).contDiffAt
  have h2 : ContDiffAt ℝ 2 (fun t : ℝ => Real.arcsin (c * Real.sin (N / 2 * t))) t :=
    ContDiffAt.comp (f := fun t : ℝ => c * Real.sin (N / 2 * t)) t (Real.contDiffAt_arcsin hab.1.ne' hab.2.ne) h1
  exact (contDiffAt_const.mul (contDiffAt_const.mul h2)).neg

/-- **Where they meet**: for `cos m` not zero the two quasienergies `± arccos (cos² m cos (N t) + sin² m)` are `0`
    at twist zero and at no other twist of the period. -/
theorem meeting_only_at_zero (n : ℕ) [NeZero n] (m : ℝ) (hc : Real.cos m ≠ 0) (t : ℝ) (h0 : 0 ≤ t)
    (h1 : t < 2 * Real.pi / side n) :
    Real.arccos (Real.cos m ^ 2 * Real.cos (side n * t) + Real.sin m ^ 2) = 0 ↔ t = 0 := by
  have hN := side_pos n
  have hs := Real.sin_sq_add_cos_sq m
  have hc2 : 0 < Real.cos m ^ 2 := by positivity
  rw [Real.arccos_eq_zero]
  constructor
  · intro h
    have h2 : Real.cos m ^ 2 * (1 - Real.cos (side n * t)) ≤ 0 := by nlinarith
    have h3 : Real.cos (side n * t) = 1 := by
      have := Real.cos_le_one (side n * t)
      nlinarith
    have hx1 : side n * t < 2 * Real.pi := by
      have := (lt_div_iff₀ hN).mp h1
      linarith
    have hx0 : -(2 * Real.pi) < side n * t := by
      have : 0 ≤ side n * t := by positivity
      linarith [Real.pi_pos]
    have h4 := (Real.cos_eq_one_iff_of_lt_of_lt hx0 hx1).mp h3
    exact (mul_eq_zero.mp h4).resolve_left hN.ne'
  · rintro rfl
    rw [mul_zero, Real.cos_zero, mul_one]
    linarith

/-- **The corner**: for `sin m` not zero and `cos m` above zero the energy's slope at twist zero is `N⁴ cos m` from the
    left and `-N⁴ cos m` from the right. -/
theorem meeting_corner (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0) (hc : 0 < Real.cos m) :
    HasDerivWithinAt (seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2)
        (side n ^ 4 * Real.cos m) (Set.Iic 0) 0
      ∧ HasDerivWithinAt (seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2)
        (-(side n ^ 4 * Real.cos m)) (Set.Ici 0) 0 := by
  have hN := side_pos n
  have hc2 := cos_sq_lt m hm
  have hT : (0 : ℝ) < 2 * Real.pi / side n := div_pos (by positivity) hN
  set E := seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2 with hE
  have hright : ∀ t, 0 ≤ t → t ≤ 2 * Real.pi / side n → E t = arc (side n) (Real.cos m) t :=
    fun t h0 h1 => meeting_arc n m hm hc t h0 h1
  have heven : ∀ t, E (-t) = E t := by
    intro t
    rw [hE, meeting_sea n m hm, meeting_sea n m hm, mul_neg, Real.cos_neg]
  have hd : HasDerivAt (arc (side n) (Real.cos m)) (-(side n ^ 4 * Real.cos m)) 0 := by
    have h := arc_slope (side n) (Real.cos m) 0 hc2
    simpa using h
  have hd' : HasDerivAt (fun t => arc (side n) (Real.cos m) (-t)) (side n ^ 4 * Real.cos m) 0 := by
    have h0 : HasDerivAt (arc (side n) (Real.cos m)) (-(side n ^ 4 * Real.cos m)) (-(0 : ℝ)) := by
      rw [neg_zero]; exact hd
    have h := h0.comp (0 : ℝ) (hasDerivAt_neg (0 : ℝ))
    simpa [Function.comp_def] using h
  have hI := Ioo_mem_nhds (neg_neg_of_pos hT) hT
  constructor
  · refine hd'.hasDerivWithinAt.congr_of_eventuallyEq ?_ ?_
    · filter_upwards [self_mem_nhdsWithin, mem_nhdsWithin_of_mem_nhds hI] with t h1 h2
      have h1' : t ≤ 0 := h1
      rw [← heven t]
      exact hright (-t) (by linarith) (by linarith [h2.1])
    · show E 0 = arc (side n) (Real.cos m) (-0)
      rw [neg_zero]
      exact hright 0 le_rfl hT.le
  · refine hd.hasDerivWithinAt.congr_of_eventuallyEq ?_ ?_
    · filter_upwards [self_mem_nhdsWithin, mem_nhdsWithin_of_mem_nhds hI] with t h1 h2
      exact hright t h1 h2.2.le
    · exact hright 0 le_rfl hT.le

/-- **A sea whose quasienergies meet at zero, with a pointwise curvature that does not average to zero.** On the torus
    of side `N = 2n`, for `sin m` not zero and `cos m` above zero, the beat of two hops with a rotation by `m` after the
    first and its inverse after the second has the quasienergies `± arccos (cos² m cos (N t) + sin² m)`
    (`twoTurns_levels`), which meet at `0` at twist zero and nowhere else in the period (`meeting_only_at_zero`). The
    sea's energy has a corner there, with the slope `N⁴ cos m` before it and `-N⁴ cos m` after it (`meeting_corner`).
    Its second derivative, taken at each twist that has one, integrates to `2 N⁴ cos m` over the period `2π/N`, which
    is not zero; its second differences sum to zero over the same period (`sea_differences_sum_zero`), the corner's own
    share included. -/
theorem meeting_sea_curvature (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0) (hc : 0 < Real.cos m) :
    ∫ t in (0 : ℝ)..(2 * Real.pi / ((2 * n : ℕ) : ℝ)),
        deriv (deriv (seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2)) t
      = 2 * side n ^ 4 * Real.cos m := by
  have hN := side_pos n
  have hc2 := cos_sq_lt m hm
  set E := seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2 with hE
  have hT : (0 : ℝ) < 2 * Real.pi / side n := div_pos (by positivity) hN
  have hin : ∀ t ∈ Set.Ioo (0 : ℝ) (2 * Real.pi / side n),
      deriv (deriv E) t = deriv (deriv (arc (side n) (Real.cos m))) t := by
    intro t ht
    have h1 : E =ᶠ[nhds t] arc (side n) (Real.cos m) := by
      filter_upwards [Ioo_mem_nhds ht.1 ht.2] with s hs
      exact meeting_arc n m hm hc s hs.1.le hs.2.le
    exact Filter.EventuallyEq.deriv_eq h1.deriv
  have hae : ∀ᵐ t ∂MeasureTheory.volume, t ∈ Set.uIoc (0 : ℝ) (2 * Real.pi / side n) →
      deriv (deriv E) t = deriv (deriv (arc (side n) (Real.cos m))) t := by
    have hne : ∀ᵐ t ∂(MeasureTheory.volume : MeasureTheory.Measure ℝ), t ≠ 2 * Real.pi / side n := by
      simp [MeasureTheory.ae_iff, MeasureTheory.measure_singleton]
    filter_upwards [hne] with t ht htm
    rw [Set.uIoc_of_le hT.le] at htm
    exact hin t ⟨htm.1, lt_of_le_of_ne htm.2 ht⟩
  have hsm := smooth_twice _ (arc_smooth (side n) (Real.cos m) hc2)
  show ∫ t in (0 : ℝ)..(2 * Real.pi / side n), deriv (deriv E) t = _
  rw [intervalIntegral.integral_congr_ae hae,
    intervalIntegral.integral_deriv_eq_sub (fun x _ => hsm.1.differentiableAt) (hsm.2.intervalIntegrable _ _),
    (arc_slope (side n) (Real.cos m) _ hc2).deriv, (arc_slope (side n) (Real.cos m) _ hc2).deriv]
  have e : side n / 2 * (2 * Real.pi / side n) = Real.pi := by
    field_simp
  rw [e, mul_zero, Real.cos_pi, Real.sin_pi, Real.cos_zero, Real.sin_zero, mul_zero]
  norm_num
  rw [← two_mul, mul_assoc]

/- PLANTED FALSE (must fail): the pointwise average claimed to be zero where the levels meet.
theorem meeting_average_planted (n : ℕ) [NeZero n] [NeZero (2 * n)] (m : ℝ) (hm : Real.sin m ≠ 0)
    (hc : 0 < Real.cos m) :
    ∫ t in (0 : ℝ)..(2 * Real.pi / ((2 * n : ℕ) : ℝ)),
        deriv (deriv (seaAt pauli (half_smul 1) (half_smul (-1)) (2 * n) (twoTurns n m (-m)) still 2)) t = 0 := by
  rw [meeting_sea_curvature n m hm hc]
-/

end Witness

/-! ## 9. The beat of RCA-GAUGE-CONE-1 -/

section Run

/-- One layer of the encounter of RCA-GAUGE-CONE-1 (amendment 1, A1): the real rotation by `α` on the planes
    `(up, c), (down, c + j)` of the three copies, `[a', b'] = [cos α a - sin α b, sin α a + cos α b]`. -/
def rcaLayer (α : ℝ) (j : Fin 3) : (Fin 3 → C2) →ₗ[ℂ] (Fin 3 → C2) where
  toFun v := fun c => (WithLp.equiv 2 (Fin 2 → ℂ)).symm
    ![(Real.cos α : ℂ) * v c 0 - (Real.sin α : ℂ) * v (c + j) 1,
      (Real.sin α : ℂ) * v (c - j) 0 + (Real.cos α : ℂ) * v c 1]
  map_add' v w := by
    funext c
    apply C2_ext <;> simp <;> ring
  map_smul' z v := by
    funext c
    apply C2_ext <;> simp <;> ring

/-- The encounter of that run, `E = L₁ L₀`: the rotation by `α` within each copy, then the rotation by `β` between a
    copy's first place and the next copy's second. -/
def rcaEncounter (α β : ℝ) : (Fin 3 → C2) →ₗ[ℂ] (Fin 3 → C2) := rcaLayer β 1 ∘ₗ rcaLayer α 0

/-- **The beat of that run** (2026-12-15): the walk's fifteen hops, with the encounter after the hops 2, 3, 7, 8, 12
    and 13 counted from 0. The run took `α = θ q = -π/72` and `β = π/96`, a quarter of `θ`: `θ = π/24`, `q = -1/3` and
    the mix `1/4`. -/
def rcaBeat (α β : ℝ) : List (Move (Fin 3 → C2)) :=
  [.hop ⟨0, 1⟩, .hop ⟨1, 1⟩, .hop ⟨2, 2⟩, .read (rcaEncounter α β), .hop ⟨1, 1⟩, .read (rcaEncounter α β), .hop ⟨0, 1⟩,
   .hop ⟨1, 1⟩, .hop ⟨2, 1⟩, .hop ⟨0, 2⟩, .read (rcaEncounter α β), .hop ⟨2, 1⟩, .read (rcaEncounter α β), .hop ⟨1, 1⟩,
   .hop ⟨2, 1⟩, .hop ⟨0, 1⟩, .hop ⟨1, 2⟩, .read (rcaEncounter α β), .hop ⟨0, 1⟩, .read (rcaEncounter α β), .hop ⟨2, 1⟩]

/-- The hops of a list of moves, in order. -/
def hopsOf {V : Type} [AddCommGroup V] [Module ℂ V] : List (Move V) → List SubStep
  | [] => []
  | .hop s :: l => s :: hopsOf l
  | .read _ :: l => hopsOf l

/-- Its hops are the walk's own beat. -/
theorem rcaBeat_hops (α β : ℝ) : hopsOf (rcaBeat α β) = StraightLine.beat := rfl

/-- The kernel's spin rule on the run's three copies. -/
abbrev rcaSpin : Spin (Fin 3 → C2) := wordSpin (Fin 3) pauli

theorem rca_up (a : Axis) (z : ℂ) (v : Fin 3 → C2) : rcaSpin.up a (z • v) = z • rcaSpin.up a v :=
  funext fun c => half_smul 1 a z (v c)

theorem rca_dn (a : Axis) (z : ℂ) (v : Fin 3 → C2) : rcaSpin.dn a (z • v) = z • rcaSpin.dn a v :=
  funext fun c => half_smul (-1) a z (v c)

/-- **`E_sea` of RCA-GAUGE-CONE-1** on the torus of side `n`, with the uniform field `t` along the axis `a`. The run's
    `K_xx(0, 0)` is its second derivative at `t = 0` along the first axis, over `n³` (amendment 1, A3). -/
def rcaSea (n : ℕ) [NeZero n] (α β : ℝ) (a : Axis) : ℝ → ℝ := seaAt rcaSpin rca_up rca_dn n (rcaBeat α β) still a

/-- The sum whose second derivative the run takes, term by term (amendment 1, A4): over the wave numbers `k = 2πq/n` of
    the grid, the negative quasienergies of its beat at `k - t` along the axis. -/
theorem rcaSea_waves (n : ℕ) [NeZero n] (α β : ℝ) (a : Axis) (t : ℝ) :
    rcaSea n α β a t
      = ∑ q : Axis → ZMod n, levelsAt seaShare (beatAt rcaSpin rca_up rca_dn
          (fun b => waveNumber n q b - (still b + LinkTwist.alongAxis a t b)) (rcaBeat α β)) :=
  seaAt_waves rcaSpin rca_up rca_dn n (rcaBeat α β) still a t

/-- **The run's sea has the period `2π/n` in the field**, at every strength of the encounter. -/
theorem rcaSea_period (n : ℕ) [NeZero n] (α β : ℝ) (a : Axis) (t : ℝ) :
    rcaSea n α β a (t + 2 * Real.pi / (n : ℝ)) = rcaSea n α β a t :=
  seaAt_period rcaSpin rca_up rca_dn n (rcaBeat α β) still a t

/-- **The twist average of the run's second differences is zero**, on every side, along every axis, at every strength
    of the encounter and every number of steps of the period, about every start. -/
theorem rcaSea_differences (n : ℕ) [NeZero n] (α β : ℝ) (a : Axis) (N : ℕ) (hN : N ≠ 0) (t : ℝ) :
    ∑ j ∈ Finset.range N,
      ((rcaSea n α β a (t + ((j : ℤ) + 1 : ℤ) * (2 * Real.pi / (n : ℝ) / N))
          - rcaSea n α β a (t + (j : ℤ) * (2 * Real.pi / (n : ℝ) / N)))
        - (rcaSea n α β a (t + (j : ℤ) * (2 * Real.pi / (n : ℝ) / N))
          - rcaSea n α β a (t + ((j : ℤ) - 1 : ℤ) * (2 * Real.pi / (n : ℝ) / N)))) = 0 :=
  sea_differences_sum_zero rcaSpin rca_up rca_dn n (rcaBeat α β) still a N hN t

/-- **A wave along its own axis leaves the run's sea where it was.** The field `A cos (2π m x_a / n + φ)` on the links
    of the axis `a`, gathered link by link by every hop along `a`, at every amplitude: on every side `n` that does not
    divide `m`, along every axis, at every strength of the encounter. The run did not read this response. Its
    `K_xx(0, q)` is the response to a field on the links of one axis that varies along another (amendment 1, A3). -/
theorem rcaSea_lengthwise (n : ℕ) [NeZero n] (α β : ℝ) (a : Axis) (m : ℤ) (hm : ¬ (n : ℤ) ∣ m) (A φ : ℝ) :
    seaIn rcaSpin rca_up rca_dn n (rcaBeat α β)
        (lengthwise still a fun j => A * Real.cos (2 * Real.pi * m * (j : ℝ) / n + φ))
      = rcaSea n α β a 0 :=
  sea_lengthwise_wave rcaSpin rca_up rca_dn n (rcaBeat α β) still a m hm A φ

/-! ### The rerun's beat -/

/-- **The beat of that run's rerun** (2026-12-21, `conformance/unify/RCA_GAUGE_CONE1_RESULTS_places_amend.md`): the same
    fifteen hops, with the encounter after the hops 1, 2, 6, 7, 11 and 12 counted from 0. -/
def rcaPlaces (α β : ℝ) : List (Move (Fin 3 → C2)) :=
  [.hop ⟨0, 1⟩, .hop ⟨1, 1⟩, .read (rcaEncounter α β), .hop ⟨2, 2⟩, .read (rcaEncounter α β), .hop ⟨1, 1⟩, .hop ⟨0, 1⟩,
   .hop ⟨1, 1⟩, .hop ⟨2, 1⟩, .read (rcaEncounter α β), .hop ⟨0, 2⟩, .read (rcaEncounter α β), .hop ⟨2, 1⟩, .hop ⟨1, 1⟩,
   .hop ⟨2, 1⟩, .hop ⟨0, 1⟩, .read (rcaEncounter α β), .hop ⟨1, 2⟩, .read (rcaEncounter α β), .hop ⟨0, 1⟩, .hop ⟨2, 1⟩]

/-- Its hops are the walk's own beat too. -/
theorem rcaPlaces_hops (α β : ℝ) : hopsOf (rcaPlaces α β) = StraightLine.beat := rfl

/-- **The three identities hold of the rerun's sea**, on every side and at every strength of the encounter: the period
    `2π/n` in the twist; the wave of `m` turns along its own axis that leaves the energy where it was at every
    amplitude, where the side does not divide `m`; and the Ward identity, for the change of every site function with the
    torus's period and in every link field. -/
theorem rcaPlaces_sea (n : ℕ) [NeZero n] (α β : ℝ) :
    (∀ (a : Axis) (t : ℝ), seaAt rcaSpin rca_up rca_dn n (rcaPlaces α β) still a (t + 2 * Real.pi / (n : ℝ))
        = seaAt rcaSpin rca_up rca_dn n (rcaPlaces α β) still a t)
      ∧ (∀ (a : Axis) (m : ℤ), ¬ (n : ℤ) ∣ m → ∀ A φ : ℝ,
          seaIn rcaSpin rca_up rca_dn n (rcaPlaces α β)
              (lengthwise still a fun j => A * Real.cos (2 * Real.pi * m * (j : ℝ) / n + φ))
            = seaAt rcaSpin rca_up rca_dn n (rcaPlaces α β) still a 0)
      ∧ ∀ χ : Site → ℝ, OnTorus (n : ℤ) χ → ∀ u : Links ℝ,
          seaIn rcaSpin rca_up rca_dn n (rcaPlaces α β) (gaugeLinks χ u)
            = seaIn rcaSpin rca_up rca_dn n (rcaPlaces α β) u :=
  ⟨fun a t => seaAt_period rcaSpin rca_up rca_dn n (rcaPlaces α β) still a t,
    fun a m hm A φ => sea_lengthwise_wave rcaSpin rca_up rca_dn n (rcaPlaces α β) still a m hm A φ,
    fun χ hχ u => sea_ward rcaSpin rca_up rca_dn n (rcaPlaces α β) χ hχ u⟩

/-! ### The levels of the run's beat are on the unit circle -/

/-- The squared length of the values of the run's three copies. -/
def size3 (v : Fin 3 → C2) : ℝ := ∑ c, normSq (v c)

theorem size3_smul (z : ℂ) (v : Fin 3 → C2) : size3 (z • v) = ‖z‖ ^ 2 * size3 v := by
  unfold size3
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun c _ => ?_
  show ‖z • v c‖ ^ 2 = ‖z‖ ^ 2 * ‖v c‖ ^ 2
  rw [norm_smul, mul_pow]

theorem size3_eq_zero (v : Fin 3 → C2) (h : size3 v = 0) : v = 0 := by
  funext c
  have h1 := (Finset.sum_eq_zero_iff_of_nonneg fun c _ => sq_nonneg ‖v c‖).mp h c (Finset.mem_univ c)
  exact norm_eq_zero.mp (pow_eq_zero_iff two_ne_zero |>.mp h1)

/-- A hop at one wave number keeps the squared length. -/
theorem size3_hop (k : Axis → ℝ) (s : SubStep) (v : Fin 3 → C2) :
    size3 (moveAt rcaSpin rca_up rca_dn k (.hop s) v) = size3 v := by
  unfold size3
  refine Finset.sum_congr rfl fun c _ => ?_
  have hu : ∀ (r : ℝ) (w : C2), normSq (Complex.exp ((r : ℂ) * Complex.I) • w) = normSq w := by
    intro r w
    show ‖Complex.exp ((r : ℂ) * Complex.I) • w‖ ^ 2 = ‖w‖ ^ 2
    rw [norm_smul, Complex.norm_exp_ofReal_mul_I, one_mul]
  have e : moveAt rcaSpin rca_up rca_dn k (.hop s) v c
      = pauli.up s.axis (Complex.exp (((-((s.size : ℝ) * k s.axis) : ℝ) : ℂ) * Complex.I) • v c)
        + pauli.dn s.axis (Complex.exp ((((s.size : ℝ) * k s.axis : ℝ) : ℂ) * Complex.I) • v c) := by
    rw [pauli_up, pauli_dn, half_smul, half_smul]
    rfl
  rw [e, pauli_splits, pauli_up, pauli_dn, half_smul, half_smul, hu, hu, ← pauli_up, ← pauli_dn, ← pauli_splits,
    pauli.whole]

/-- A layer of the encounter keeps the squared length. -/
theorem size3_layer (α : ℝ) (j : Fin 3) (v : Fin 3 → C2) : size3 (rcaLayer α j v) = size3 v := by
  have hcs := Real.sin_sq_add_cos_sq α
  have hsq : ∀ (a b : ℂ), ‖(Real.cos α : ℂ) * a - (Real.sin α : ℂ) * b‖ ^ 2
        + ‖(Real.sin α : ℂ) * a + (Real.cos α : ℂ) * b‖ ^ 2
      = ‖a‖ ^ 2 + ‖b‖ ^ 2 := by
    intro a b
    simp only [Complex.sq_norm, Complex.normSq_apply, Complex.sub_re, Complex.sub_im,
      Complex.add_re, Complex.add_im, Complex.mul_re, Complex.mul_im, Complex.ofReal_re, Complex.ofReal_im, zero_mul,
      sub_zero, add_zero]
    linear_combination (a.re ^ 2 + a.im ^ 2 + b.re ^ 2 + b.im ^ 2) * hcs
  have h0 : ∀ c, normSq (rcaLayer α j v c) = ‖(Real.cos α : ℂ) * v c 0 - (Real.sin α : ℂ) * v (c + j) 1‖ ^ 2
      + ‖(Real.sin α : ℂ) * v (c - j) 0 + (Real.cos α : ℂ) * v c 1‖ ^ 2 := fun c => normSq_C2 _
  unfold size3
  simp_rw [h0, normSq_C2]
  rw [Finset.sum_add_distrib, Finset.sum_add_distrib,
    ← Equiv.sum_comp (Equiv.addRight j) (fun c => ‖(Real.sin α : ℂ) * v (c - j) 0 + (Real.cos α : ℂ) * v c 1‖ ^ 2),
    ← Equiv.sum_comp (Equiv.addRight j) (fun c => ‖v c 1‖ ^ 2), ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun c _ => ?_
  show ‖(Real.cos α : ℂ) * v c 0 - (Real.sin α : ℂ) * v (c + j) 1‖ ^ 2
      + ‖(Real.sin α : ℂ) * v (c + j - j) 0 + (Real.cos α : ℂ) * v (c + j) 1‖ ^ 2 = ‖v c 0‖ ^ 2 + ‖v (c + j) 1‖ ^ 2
  rw [add_sub_cancel_right]
  exact hsq _ _

/-- A list of moves whose reads keep the squared length keeps it, at every wave number. -/
theorem size3_beatAt (k : Axis → ℝ) :
    ∀ (l : List (Move (Fin 3 → C2))), (∀ R, Move.read R ∈ l → ∀ v, size3 (R v) = size3 v) → ∀ v,
      size3 (beatAt rcaSpin rca_up rca_dn k l v) = size3 v
  | [], _, _ => rfl
  | m :: l, hl, v => by
    rw [beatAt_cons, size3_beatAt k l (fun R hR => hl R (List.mem_cons_of_mem _ hR))]
    cases m with
    | hop s => exact size3_hop k s v
    | read R => exact hl R List.mem_cons_self v

theorem size3_rcaBeat (α β : ℝ) (k : Axis → ℝ) (v : Fin 3 → C2) :
    size3 (beatAt rcaSpin rca_up rca_dn k (rcaBeat α β) v) = size3 v := by
  refine size3_beatAt k _ (fun R hR w => ?_) v
  have hE : R = rcaEncounter α β := by
    simpa [rcaBeat] using hR
  rw [hE]
  show size3 (rcaLayer β 1 (rcaLayer α 0 w)) = size3 w
  rw [size3_layer, size3_layer]

/-- **Every level of the run's beat is `exp(-i ω)`, with `ω` its quasienergy**: it has modulus one. -/
theorem rca_level_circle (n : ℕ) [NeZero n] (α β : ℝ) (θ : Axis → ℝ) (μ : ℂ)
    (hμ : μ ∈ levels (n : ℤ) (torusBeat rcaSpin (phaseCharge rcaSpin rca_up rca_dn) (n : ℤ) θ (rcaBeat α β))) :
    μ = Complex.exp (((-(quasi μ) : ℝ) : ℂ) * Complex.I) := by
  obtain ⟨ψ, h, hne⟩ := hμ
  have hw := torusBeat_waves rcaSpin rca_up rca_dn n θ (rcaBeat α β) ((waves n (Fin 3 → C2)).symm ψ)
  rw [LinearEquiv.apply_symm_apply] at hw
  have hψ : torusBeat rcaSpin (phaseCharge rcaSpin rca_up rca_dn) (n : ℤ) θ (rcaBeat α β) ψ = μ • ψ := h
  rw [hψ] at hw
  have h1 := congrArg (waves n (Fin 3 → C2)).symm hw
  rw [LinearEquiv.symm_apply_apply, map_smul] at h1
  have hφ : (waves n (Fin 3 → C2)).symm ψ ≠ 0 := by
    intro h0
    apply hne
    have h2 : ψ = 0 := (LinearEquiv.map_eq_zero_iff _).mp h0
    rw [h2]
    rfl
  obtain ⟨q, hq⟩ : ∃ q, (waves n (Fin 3 → C2)).symm ψ q ≠ 0 := by
    by_contra hcon
    push_neg at hcon
    exact hφ (funext hcon)
  have h3 := congrFun h1 q
  have h4 := size3_rcaBeat α β (fun a => waveNumber n q a - θ a) ((waves n (Fin 3 → C2)).symm ψ q)
  rw [← h3, Pi.smul_apply, size3_smul] at h4
  have h5 : size3 ((waves n (Fin 3 → C2)).symm ψ q) ≠ 0 := fun h0 => hq (size3_eq_zero _ h0)
  have h6 : ‖μ‖ ^ 2 = 1 := mul_right_cancel₀ h5 (h4.trans (one_mul _).symm)
  have h7 : ‖μ‖ = 1 := (pow_eq_one_iff_of_nonneg (norm_nonneg μ) two_ne_zero).mp h6
  unfold quasi
  rw [neg_neg]
  have h8 := Complex.norm_mul_exp_arg_mul_I μ
  rw [h7, Complex.ofReal_one, one_mul] at h8
  exact h8.symm

/-! ### Two of them on the cut -/

/-- The wave number `(π/2, 0, 0)`, per half-cell. -/
def halfPi : Axis → ℝ := fun a => if a = 0 then Real.pi / 2 else 0

theorem turnUD_comp (γ δ : ℝ) (v : C2) : turnUD γ (turnUD δ v) = turnUD (γ + δ) v := by
  apply C2_ext
  · rw [turnUD_zero_place, turnUD_zero_place, turnUD_one_place, turnUD_zero_place, Real.cos_add, Real.sin_add]
    push_cast
    ring
  · rw [turnUD_one_place, turnUD_zero_place, turnUD_one_place, turnUD_one_place, Real.cos_add, Real.sin_add]
    push_cast
    ring

theorem turnUD_nought (v : C2) : turnUD 0 v = v := by
  apply C2_ext
  · rw [turnUD_zero_place, Real.cos_zero, Real.sin_zero]; simp
  · rw [turnUD_one_place, Real.cos_zero, Real.sin_zero]; simp

/-- `-i σ_x`: a hop of one half-cell along the first axis at `k = π/2`. -/
def crossX (v : C2) : C2 := (WithLp.equiv 2 (Fin 2 → ℂ)).symm ![-Complex.I * v 1, -Complex.I * v 0]

theorem crossX_zero_place (v : C2) : crossX v 0 = -Complex.I * v 1 := rfl

theorem crossX_one_place (v : C2) : crossX v 1 = -Complex.I * v 0 := rfl

theorem crossX_twice (v : C2) : crossX (crossX v) = -v := by
  apply C2_ext
  · rw [crossX_zero_place, crossX_one_place]
    show _ = -(v 0)
    linear_combination v 0 * Complex.I_mul_I
  · rw [crossX_one_place, crossX_zero_place]
    show _ = -(v 1)
    linear_combination v 1 * Complex.I_mul_I

theorem crossX_turn (γ : ℝ) (v : C2) : crossX (turnUD γ v) = turnUD (-γ) (crossX v) := by
  apply C2_ext
  · rw [crossX_zero_place, turnUD_one_place, turnUD_zero_place, crossX_zero_place, crossX_one_place, Real.cos_neg,
      Real.sin_neg]
    push_cast
    ring
  · rw [crossX_one_place, turnUD_zero_place, turnUD_one_place, crossX_zero_place, crossX_one_place, Real.cos_neg,
      Real.sin_neg]
    push_cast
    ring

/-- At the wave number `(π/2, 0, 0)` a hop of the kernel's rule along the second or the third axis, where the wave
    number is zero, moves nothing. -/
theorem hop_still (s : SubStep) (h : s.axis ≠ 0) (v : C2) :
    moveAt pauli (half_smul 1) (half_smul (-1)) halfPi (.hop s) v = v := by
  show Complex.exp (((-((s.size : ℝ) * halfPi s.axis) : ℝ) : ℂ) * Complex.I) • pauli.up s.axis v
      + Complex.exp ((((s.size : ℝ) * halfPi s.axis : ℝ) : ℂ) * Complex.I) • pauli.dn s.axis v = v
  have e : halfPi s.axis = 0 := if_neg h
  rw [e, mul_zero, neg_zero, Complex.ofReal_zero, zero_mul, Complex.exp_zero, one_smul, one_smul]
  exact pauli.whole _ v

theorem hop_one (v : C2) : moveAt pauli (half_smul 1) (half_smul (-1)) halfPi (.hop ⟨0, 1⟩) v = crossX v := by
  have hval : moveAt pauli (half_smul 1) (half_smul (-1)) halfPi (.hop ⟨0, 1⟩) v
      = Complex.exp (((-(((1 : ℕ) : ℝ) * halfPi 0) : ℝ) : ℂ) * Complex.I) • half 1 0 v
        + Complex.exp ((((((1 : ℕ) : ℝ) * halfPi 0) : ℝ) : ℂ) * Complex.I) • half (-1) 0 v := rfl
  have e : halfPi 0 = Real.pi / 2 := if_pos rfl
  have e1 : Complex.exp ((((((1 : ℕ) : ℝ) * (Real.pi / 2)) : ℝ) : ℂ) * Complex.I) = Complex.I := by
    push_cast
    rw [one_mul, Complex.exp_mul_I, Complex.cos_pi_div_two, Complex.sin_pi_div_two]
    ring
  have e2 : Complex.exp (((-(((1 : ℕ) : ℝ) * (Real.pi / 2)) : ℝ) : ℂ) * Complex.I) = -Complex.I := by
    push_cast
    rw [one_mul, neg_mul, Complex.exp_neg, Complex.exp_mul_I, Complex.cos_pi_div_two, Complex.sin_pi_div_two,
      zero_add, one_mul, Complex.inv_I]
  rw [hval, e, e1, e2]
  apply C2_ext
  · rw [crossX_zero_place]
    simp [half]
    ring
  · rw [crossX_one_place]
    simp [half]
    ring

theorem hop_two (v : C2) : moveAt pauli (half_smul 1) (half_smul (-1)) halfPi (.hop ⟨0, 2⟩) v = -v := by
  have hval : moveAt pauli (half_smul 1) (half_smul (-1)) halfPi (.hop ⟨0, 2⟩) v
      = Complex.exp (((-(((2 : ℕ) : ℝ) * halfPi 0) : ℝ) : ℂ) * Complex.I) • pauli.up 0 v
        + Complex.exp ((((((2 : ℕ) : ℝ) * halfPi 0) : ℝ) : ℂ) * Complex.I) • pauli.dn 0 v := rfl
  have e : ((2 : ℕ) : ℝ) * halfPi 0 = Real.pi := by
    show ((2 : ℕ) : ℝ) * (if (0 : Axis) = 0 then Real.pi / 2 else 0) = Real.pi
    rw [if_pos rfl]
    push_cast
    ring
  have e2 : Complex.exp (((-Real.pi : ℝ) : ℂ) * Complex.I) = -1 := by
    push_cast
    rw [neg_mul, Complex.exp_neg, Complex.exp_pi_mul_I, inv_neg_one]
  rw [hval, e, Complex.exp_pi_mul_I, e2, ← smul_add, pauli.whole, neg_one_smul]

/-- On three equal copies a hop acts on each copy as on one. -/
theorem hop_equal (k : Axis → ℝ) (s : SubStep) (v : C2) :
    moveAt rcaSpin rca_up rca_dn k (.hop s) (fun _ => v)
      = fun _ => moveAt pauli (half_smul 1) (half_smul (-1)) k (.hop s) v := rfl

/-- On three equal copies a layer of the encounter is one rotation of each copy, whichever copies it joins. -/
theorem layer_equal (α : ℝ) (j : Fin 3) (v : C2) : rcaLayer α j (fun _ => v) = fun _ => turnUD α v := rfl

/-- On three equal copies the encounter is one rotation by the sum of its two angles. -/
theorem encounter_equal (α β : ℝ) (v : C2) : rcaEncounter α β (fun _ => v) = fun _ => turnUD (β + α) v := by
  have h : rcaEncounter α β (fun _ => v) = rcaLayer β 1 (rcaLayer α 0 fun _ => v) := LinearMap.comp_apply _ _ _
  rw [h, layer_equal α 0 v, layer_equal β 1 (turnUD α v), turnUD_comp β α v]

/-- A move that acts on three equal copies as `f` acts on one. -/
def ActsEqual (k : Axis → ℝ) (m : Move (Fin 3 → C2)) (f : C2 → C2) : Prop :=
  ∀ w : C2, moveAt rcaSpin rca_up rca_dn k m (fun _ => w) = fun _ => f w

/-- A list of such moves acts on three equal copies as the list of the maps acts on one. -/
theorem beatAt_equal (k : Axis → ℝ) {l : List (Move (Fin 3 → C2))} {fs : List (C2 → C2)}
    (h : List.Forall₂ (ActsEqual k) l fs) :
    ∀ w : C2, beatAt rcaSpin rca_up rca_dn k l (fun _ => w) = fun _ => fs.foldl (fun x f => f x) w := by
  induction h with
  | nil => intro w; rfl
  | cons hm _ ih =>
    intro w
    rw [beatAt_cons, hm w, ih, List.foldl_cons]

theorem crossX_neg (v : C2) : crossX (-v) = -crossX v := by
  apply C2_ext
  · show -Complex.I * -(v 1) = -(-Complex.I * v 1)
    ring
  · show -Complex.I * -(v 0) = -(-Complex.I * v 0)
    ring

theorem turnUD_neg (γ : ℝ) (v : C2) : turnUD γ (-v) = -turnUD γ v := map_neg _ _

/-- **Two levels of the run's beat lie on the cut at `π`, at every strength of the encounter.** At the wave number
    `(π/2, 0, 0)` the beat multiplies every value with three equal copies by `-1`. -/
theorem rcaBeat_on_the_cut (α β : ℝ) (v : C2) :
    beatAt rcaSpin rca_up rca_dn halfPi (rcaBeat α β) (fun _ => v) = fun _ => -v := by
  have d1 : (1 : Axis) ≠ 0 := by decide
  have d2 : (2 : Axis) ≠ 0 := by decide
  have still1 : ∀ n : ℕ, ActsEqual halfPi (.hop ⟨1, n⟩) id := fun n w => by
    rw [hop_equal, hop_still ⟨1, n⟩ d1]
    rfl
  have still2 : ∀ n : ℕ, ActsEqual halfPi (.hop ⟨2, n⟩) id := fun n w => by
    rw [hop_equal, hop_still ⟨2, n⟩ d2]
    rfl
  have one : ActsEqual halfPi (.hop ⟨0, 1⟩) crossX := fun w => by rw [hop_equal, hop_one]
  have two : ActsEqual halfPi (.hop ⟨0, 2⟩) Neg.neg := fun w => by rw [hop_equal, hop_two]
  have read : ActsEqual halfPi (.read (rcaEncounter α β)) (turnUD (β + α)) := fun w => by
    rw [moveAt_read, encounter_equal]
  have h : List.Forall₂ (ActsEqual halfPi) (rcaBeat α β)
      [crossX, id, id, turnUD (β + α), id, turnUD (β + α), crossX, id, id, Neg.neg, turnUD (β + α), id,
        turnUD (β + α), id, id, crossX, id, turnUD (β + α), crossX, turnUD (β + α), id] :=
    .cons one (.cons (still1 1) (.cons (still2 2) (.cons read (.cons (still1 1) (.cons read (.cons one
      (.cons (still1 1) (.cons (still2 1) (.cons two (.cons read (.cons (still2 1) (.cons read (.cons (still1 1)
      (.cons (still2 1) (.cons one (.cons (still1 2) (.cons read (.cons one (.cons read (.cons (still2 1)
      .nil))))))))))))))))))))
  rw [beatAt_equal halfPi h]
  funext _
  generalize β + α = γ
  simp only [List.foldl_cons, List.foldl_nil, id, crossX_turn, turnUD_comp, crossX_twice, turnUD_neg, crossX_neg,
    neg_neg]
  have e : ∀ r : ℝ, r = 0 → turnUD r v = v := fun r hr => by rw [hr, turnUD_nought]
  rw [e _ (by ring)]

/-- **A level of the run's beat is on the cut inside the twist's period.** On the run's torus of side 6, at half the
    period along the first axis, `-1` is a level of its beat, at every strength of the encounter. -/
theorem rca_cut_at_half_period (α β : ℝ) :
    (-1 : ℂ) ∈ levels ((6 : ℕ) : ℤ) (torusBeat rcaSpin (phaseCharge rcaSpin rca_up rca_dn) ((6 : ℕ) : ℤ)
      (fun b => still b + LinkTwist.alongAxis 0 (2 * Real.pi / ((6 : ℕ) : ℝ) / 2) b) (rcaBeat α β)) := by
  classical
  let q₀ : Axis → ZMod 6 := fun a => if a = 0 then 2 else 0
  let φ : (Axis → ZMod 6) → (Fin 3 → C2) := fun q => if q = q₀ then fun _ => e₀ else 0
  obtain ⟨θ, hθ⟩ : ∃ θ : Axis → ℝ, (fun b => still b + LinkTwist.alongAxis 0 (2 * Real.pi / ((6 : ℕ) : ℝ) / 2) b) = θ :=
    ⟨_, rfl⟩
  have hθa : ∀ a, θ a = still a + LinkTwist.alongAxis 0 (2 * Real.pi / ((6 : ℕ) : ℝ) / 2) a := fun a => by rw [← hθ]
  rw [hθ]
  have hk : (fun a => waveNumber 6 q₀ a - θ a) = halfPi := by
    funext a
    rw [hθa]
    by_cases ha : a = 0
    · subst ha
      have h2 : ((2 : ZMod 6).val : ℝ) = 2 := by
        have : (2 : ZMod 6).val = 2 := by decide
        rw [this]
        norm_num
      simp only [waveNumber, q₀, still, LinkTwist.alongAxis, halfPi, if_true]
      rw [h2]
      push_cast
      ring
    · have h0 : ((0 : ZMod 6).val : ℝ) = 0 := by simp
      simp only [waveNumber, q₀, still, LinkTwist.alongAxis, halfPi, if_neg ha]
      rw [h0]
      ring
  have hw := torusBeat_waves rcaSpin rca_up rca_dn 6 θ (rcaBeat α β) φ
  have hb : (fun q => beatAt rcaSpin rca_up rca_dn (fun a => waveNumber 6 q a - θ a) (rcaBeat α β) (φ q))
      = (-1 : ℂ) • φ := by
    funext q
    rw [Pi.smul_apply]
    by_cases hq : q = q₀
    · rw [hq, hk]
      have hφ : φ q₀ = fun _ => e₀ := if_pos rfl
      rw [hφ, rcaBeat_on_the_cut]
      funext c
      rw [Pi.smul_apply, neg_one_smul]
    · have hφ : φ q = 0 := if_neg hq
      rw [hφ, map_zero, smul_zero]
  rw [hb, map_smul] at hw
  refine ⟨waves 6 (Fin 3 → C2) φ, hw, fun h0 => ?_⟩
  have h1 : waves 6 (Fin 3 → C2) φ = 0 := Subtype.ext h0
  have h2 : φ = 0 := (LinearEquiv.map_eq_zero_iff _).mp h1
  have h3 := congrFun (congrFun h2 q₀) 0
  have h4 : φ q₀ 0 = e₀ := by
    show (if q₀ = q₀ then fun _ => e₀ else 0 : Fin 3 → C2) 0 = e₀
    rw [if_pos rfl]
  rw [h4] at h3
  have h5 : e₀ 0 = (0 : ℂ) := congrFun (congrArg WithLp.ofLp h3) 0
  rw [e₀_zero] at h5
  exact one_ne_zero h5

end Run

/-! ## 10. An encounter that moves the charge, seen by both identities -/

section Moved

/-- On the torus's fields too, a number times the identity has that number for every level. -/
theorem levelSum_scalar {V : Type} [AddCommGroup V] [Module ℂ V] (n : ℕ) [NeZero n] [FiniteDimensional ℂ V] {M : Type}
    [AddCommMonoid M] (g : ℂ → M) (z : ℂ) :
    levelSum n g (fun ψ : Torus (n : ℤ) V => z • ψ) = (n ^ 3 * Module.finrank ℂ V) • g z := by
  have e : (fun ψ : Torus (n : ℤ) V => z • ψ) = ⇑(z • LinearMap.id : Torus (n : ℤ) V →ₗ[ℂ] Torus (n : ℤ) V) := rfl
  rw [e, levelSum_linear, ← finrank_torus n]
  exact levelsAt_scalar g z

/-- The read that exchanges the values of two words. -/
def swapWords : (Bool → C2) →ₗ[ℂ] (Bool → C2) := LinearMap.funLeft ℂ C2 not

theorem swapWords_apply (v : Bool → C2) (w : Bool) : swapWords v w = v (!w) := rfl

/-- One word carries one unit of the charge and the other none. -/
def oneUnit : Bool → ℤ := fun w => if w then 1 else 0

/-- The phase for those units. -/
abbrev oneCharge : Charge (wordSpin Bool pauli) ℝ := wordCharge pauli phaseKernel oneUnit

/-- Two hops of `n` along the third axis with the exchange after each. -/
def movedBeat (n : ℕ) : List (Move (Bool → C2)) :=
  [.hop ⟨2, n⟩, .read swapWords, .hop ⟨2, n⟩, .read swapWords]

theorem oneCharge_act (g : ℝ) (v : Bool → C2) (w : Bool) :
    oneCharge.act g v w = Complex.exp (((oneUnit w • g : ℝ) : ℂ) * Complex.I) • v w := rfl

/-- The exchange moves a unit from one word to the other, so it does not pass the charge. -/
theorem swap_not_passes : ¬ (Move.read swapWords).Passes oneCharge := by
  intro h
  have h1 := congrFun (h Real.pi (fun _ => e₀)) true
  have h2 : swapWords (oneCharge.act Real.pi fun _ => e₀) true = e₀ := by
    rw [swapWords_apply, oneCharge_act]
    simp [oneUnit]
  have h3 : oneCharge.act Real.pi (swapWords fun _ => e₀) true = -e₀ := by
    rw [oneCharge_act]
    show Complex.exp (((oneUnit true • Real.pi : ℝ) : ℂ) * Complex.I) • e₀ = -e₀
    simp [oneUnit, Complex.exp_pi_mul_I]
  rw [h2, h3] at h1
  have h4 : e₀ 0 = (-e₀) 0 := congrFun (congrArg WithLp.ofLp h1) 0
  have h5 : (-e₀) 0 = -(e₀ 0) := rfl
  rw [h5, e₀_zero] at h4
  norm_num at h4

/-- One hop of `n` on the torus of side `2n`, at a link angle whose `n`-fold turns each word by a sign. -/
theorem moved_hop (n : ℕ) (t : ℝ) (s : Bool → ℂ)
    (hs : ∀ w, Complex.exp (((oneUnit w • (n • t) : ℝ) : ℂ) * Complex.I) = s w)
    (hs' : ∀ w, Complex.exp (((oneUnit w • (-(n • t)) : ℝ) : ℂ) * Complex.I) = s w)
    (ψ : Torus ((2 * n : ℕ) : ℤ) (Bool → C2)) (x : Site) (w : Bool) :
    (moveT (wordSpin Bool pauli) oneCharge ((2 * n : ℕ) : ℤ) (LinkTwist.alongAxis 2 t) (.hop ⟨2, n⟩) ψ).1 x w
      = s w • ψ.1 (move 2 (n : ℤ) x) w := by
  have hback : ψ.1 (move 2 (-(n : ℤ)) x) = ψ.1 (move 2 (n : ℤ) x) := by
    have h := ψ.2 2 (move 2 (-(n : ℤ)) x)
    rw [move_move, show ((2 * n : ℕ) : ℤ) + -(n : ℤ) = (n : ℤ) by push_cast; ring] at h
    exact h.symm
  have hval : (moveT (wordSpin Bool pauli) oneCharge ((2 * n : ℕ) : ℤ) (LinkTwist.alongAxis 2 t) (.hop ⟨2, n⟩) ψ).1 x w
      = pauli.up 2 (oneCharge.act (along (uniform (LinkTwist.alongAxis 2 t)) 2 n (move 2 (-(n : ℤ)) x))
            (ψ.1 (move 2 (-(n : ℤ)) x)) w)
        + pauli.dn 2 (oneCharge.act (-(along (uniform (LinkTwist.alongAxis 2 t)) 2 n x))
            (ψ.1 (move 2 (n : ℤ) x)) w) := rfl
  have ht : LinkTwist.alongAxis 2 t 2 = t := by simp [LinkTwist.alongAxis]
  rw [hval, along_uniform, along_uniform, ht, oneCharge_act, oneCharge_act, hs, hs', hback, pauli_up, pauli_dn,
    half_smul, half_smul, ← smul_add]
  congr 1
  exact pauli.whole 2 _

/-- The beat with the exchange at such an angle multiplies every field by the product of the two signs. -/
theorem moved_beat (n : ℕ) (t : ℝ) (s : Bool → ℂ)
    (hs : ∀ w, Complex.exp (((oneUnit w • (n • t) : ℝ) : ℂ) * Complex.I) = s w)
    (hs' : ∀ w, Complex.exp (((oneUnit w • (-(n • t)) : ℝ) : ℂ) * Complex.I) = s w) :
    torusBeat (wordSpin Bool pauli) oneCharge ((2 * n : ℕ) : ℤ) (LinkTwist.alongAxis 2 t) (movedBeat n)
      = fun ψ => (s true * s false) • ψ := by
  funext ψ
  apply Subtype.ext
  funext x w
  let H := moveT (wordSpin Bool pauli) oneCharge ((2 * n : ℕ) : ℤ) (LinkTwist.alongAxis 2 t) (.hop ⟨2, n⟩)
  let R := readT ((2 * n : ℕ) : ℤ) swapWords
  have e : torusBeat (wordSpin Bool pauli) oneCharge ((2 * n : ℕ) : ℤ) (LinkTwist.alongAxis 2 t) (movedBeat n) ψ
      = R (H (R (H ψ))) := rfl
  have hR : ∀ (φ : Torus ((2 * n : ℕ) : ℤ) (Bool → C2)) y v, (R φ).1 y v = φ.1 y (!v) := fun _ _ _ => rfl
  rw [e, hR, moved_hop n t s hs hs', hR, moved_hop n t s hs hs', Bool.not_not, smul_smul]
  have hx : ψ.1 (move 2 (n : ℤ) (move 2 (n : ℤ) x)) = ψ.1 x := by
    rw [move_move, show (n : ℤ) + (n : ℤ) = ((2 * n : ℕ) : ℤ) by push_cast; ring]
    exact ψ.2 2 x
  rw [hx]
  show _ = (s true * s false) • ψ.1 x w
  cases w
  · rfl
  · rw [mul_comm]
    rfl

/-- **An encounter that moves a unit of the charge takes the twist's period away.** Two words, one with a unit of the
    charge and one with none, and a beat of two hops of `n` with their exchange after each, on the torus of side
    `2n`. The angle `2π/(2n)` turns nothing once round the torus, so it is a period of the twist for every beat whose
    reads pass the charge. Here the beat at twist zero is the identity and a period later it is minus the identity
    (`moved_beat`): the trace goes from `4 (2n)³` to `-4 (2n)³` and the sea's energy from `0` to `-4π (2n)³`. -/
theorem moved_no_period (n : ℕ) [NeZero n] [NeZero (2 * n)] :
    let T : ℝ → Torus ((2 * n : ℕ) : ℤ) (Bool → C2) → Torus ((2 * n : ℕ) : ℤ) (Bool → C2) := fun t =>
      torusBeat (wordSpin Bool pauli) oneCharge ((2 * n : ℕ) : ℤ) (LinkTwist.alongAxis 2 t) (movedBeat n)
    (∀ a v, oneCharge.act (((2 * n : ℕ) : ℤ) • LinkTwist.alongAxis 2 (2 * Real.pi / ((2 * n : ℕ) : ℝ)) a) v = v)
      ∧ levelSum (2 * n) (fun μ => μ) (T 0) = 4 * ((2 * n : ℕ) : ℂ) ^ 3
      ∧ levelSum (2 * n) (fun μ => μ) (T (2 * Real.pi / ((2 * n : ℕ) : ℝ))) = -(4 * ((2 * n : ℕ) : ℂ) ^ 3)
      ∧ seaEnergy (2 * n) (T 0) = 0
      ∧ seaEnergy (2 * n) (T (2 * Real.pi / ((2 * n : ℕ) : ℝ))) = -(4 * Real.pi * ((2 * n : ℕ) : ℝ) ^ 3) := by
  intro T
  have hn : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  have hd : Module.finrank ℂ (Bool → C2) = 4 := by
    rw [Module.finrank_pi_fintype]
    simp
  have h0 : T 0 = fun ψ => (1 : ℂ) • ψ := by
    have h := moved_beat n 0 (fun _ => 1) (fun w => by simp) (fun w => by simp)
    rw [one_mul] at h
    exact h
  have hnt : n • (2 * Real.pi / ((2 * n : ℕ) : ℝ)) = Real.pi := by
    rw [nsmul_eq_mul]
    push_cast
    field_simp
  have h1 : T (2 * Real.pi / ((2 * n : ℕ) : ℝ)) = fun ψ => (-1 : ℂ) • ψ := by
    have h := moved_beat n (2 * Real.pi / ((2 * n : ℕ) : ℝ)) (fun w => if w then -1 else 1)
      (fun w => by
        rw [hnt]
        cases w
        · simp [oneUnit]
        · simp [oneUnit, Complex.exp_pi_mul_I])
      (fun w => by
        rw [hnt]
        cases w
        · simp [oneUnit]
        · simp [oneUnit, Complex.exp_neg, Complex.exp_pi_mul_I, inv_neg_one])
    simpa [T] using h
  refine ⟨?_, ?_, ?_, ?_, ?_⟩
  · intro a v
    funext w
    rw [oneCharge_act]
    have hz : ∃ k : ℤ, (oneUnit w • (((2 * n : ℕ) : ℤ) • LinkTwist.alongAxis 2 (2 * Real.pi / ((2 * n : ℕ) : ℝ)) a) : ℝ)
        = (k : ℝ) * (2 * Real.pi) := by
      by_cases ha : a = 2
      · refine ⟨oneUnit w, ?_⟩
        simp only [LinkTwist.alongAxis, ha, if_true, zsmul_eq_mul]
        push_cast
        field_simp
      · exact ⟨0, by simp [LinkTwist.alongAxis, ha]⟩
    obtain ⟨k, hk⟩ := hz
    rw [hk]
    have e : (((k : ℝ) * (2 * Real.pi) : ℝ) : ℂ) * Complex.I = (k : ℂ) * (2 * (Real.pi : ℂ) * Complex.I) := by
      push_cast
      ring
    rw [e, Complex.exp_int_mul_two_pi_mul_I, one_smul]
  · rw [h0, levelSum_scalar, hd, nsmul_eq_mul]
    push_cast
    ring
  · rw [h1, levelSum_scalar, hd, nsmul_eq_mul]
    push_cast
    ring
  · rw [h0]
    unfold seaEnergy
    rw [levelSum_scalar, hd, nsmul_eq_mul]
    simp [seaShare, quasi]
  · rw [h1]
    unfold seaEnergy
    rw [levelSum_scalar, hd, nsmul_eq_mul]
    have hq : seaShare (-1) = -Real.pi := by
      unfold seaShare quasi
      rw [Complex.arg_neg_one, min_eq_left (by linarith [Real.pi_pos])]
    rw [hq]
    push_cast
    ring

/-- `A` at the even places of an axis and `-A` at the odd ones: the wave of one turn on the side 2. -/
def alternate (A : ℝ) : ℤ → ℝ := fun j => A * Real.cos (2 * Real.pi * (1 : ℤ) * (j : ℝ) / ((2 : ℕ) : ℝ) + 0)

theorem alternate_next (A : ℝ) (j : ℤ) : alternate A (j + 1) = -alternate A j := by
  unfold alternate
  rw [show 2 * Real.pi * (1 : ℤ) * ((j + 1 : ℤ) : ℝ) / ((2 : ℕ) : ℝ) + 0
    = (2 * Real.pi * (1 : ℤ) * (j : ℝ) / ((2 : ℕ) : ℝ) + 0) + Real.pi by push_cast; ring, Real.cos_add_pi, mul_neg]

theorem alternate_two (A : ℝ) (j : ℤ) : alternate A (j + 2) = alternate A j := by
  rw [show j + 2 = (j + 1) + 1 by ring, alternate_next, alternate_next, neg_neg]

theorem alternate_abs (A : ℝ) (j : ℤ) : |alternate A j| = |A| := by
  unfold alternate
  rw [show 2 * Real.pi * (1 : ℤ) * (j : ℝ) / ((2 : ℕ) : ℝ) + 0 = (j : ℝ) * Real.pi by push_cast; ring, abs_mul,
    Real.abs_cos_int_mul_pi, mul_one]

/-- The alternating field along the third axis. -/
def alternateLinks (A : ℝ) : Links ℝ := lengthwise still 2 (alternate A)

theorem alternateLinks_two (A : ℝ) (x : Site) : alternateLinks A 2 x = alternate A (x 2) := by
  simp [alternateLinks, lengthwise, still]

theorem alternateLinks_onTorus (A : ℝ) : LinksOnTorus ((2 : ℕ) : ℤ) (alternateLinks A) := by
  intro b a x
  unfold alternateLinks lengthwise
  by_cases ha : a = 2
  · rw [if_pos ha, if_pos ha]
    by_cases hb : b = 2
    · rw [hb, LinkLedger.move_at]
      exact congrArg (still a + ·) (alternate_two A (x 2))
    · rw [LinkLedger.move_off b _ x 2 (fun h => hb h.symm)]
  · rw [if_neg ha, if_neg ha]

/-- One hop of one half-cell along the third axis in the alternating field, on the side 2. -/
theorem alternate_hop (A : ℝ) (ψ : Torus ((2 : ℕ) : ℤ) (Bool → C2)) (x : Site) (w : Bool) :
    (moveIn (wordSpin Bool pauli) oneCharge ((2 : ℕ) : ℤ) (alternateLinks A) (alternateLinks_onTorus A)
        (.hop ⟨2, 1⟩) ψ).1 x w
      = Complex.exp (((oneUnit w • -(alternate A (x 2)) : ℝ) : ℂ) * Complex.I) • ψ.1 (move 2 1 x) w := by
  have hback : ψ.1 (move 2 (-((1 : ℕ) : ℤ)) x) = ψ.1 (move 2 1 x) := by
    have h := ψ.2 2 (move 2 (-((1 : ℕ) : ℤ)) x)
    rw [move_move, show ((2 : ℕ) : ℤ) + -((1 : ℕ) : ℤ) = 1 by norm_num] at h
    exact h.symm
  have hu : along (alternateLinks A) 2 1 (move 2 (-((1 : ℕ) : ℤ)) x) = -(alternate A (x 2)) := by
    rw [along_succ, along_zero, zero_add, Nat.cast_zero, move_zero, alternateLinks_two, LinkLedger.move_at]
    have h := alternate_next A (x 2 + -((1 : ℕ) : ℤ))
    rw [show x 2 + -((1 : ℕ) : ℤ) + 1 = x 2 by push_cast; ring] at h
    rw [h, neg_neg]
  have hd : along (alternateLinks A) 2 1 x = alternate A (x 2) := by
    rw [along_succ, along_zero, zero_add, Nat.cast_zero, move_zero, alternateLinks_two]
  have hval : (moveIn (wordSpin Bool pauli) oneCharge ((2 : ℕ) : ℤ) (alternateLinks A) (alternateLinks_onTorus A)
        (.hop ⟨2, 1⟩) ψ).1 x w
      = pauli.up 2 (oneCharge.act (along (alternateLinks A) 2 1 (move 2 (-((1 : ℕ) : ℤ)) x))
            (ψ.1 (move 2 (-((1 : ℕ) : ℤ)) x)) w)
        + pauli.dn 2 (oneCharge.act (-(along (alternateLinks A) 2 1 x)) (ψ.1 (move 2 ((1 : ℕ) : ℤ) x)) w) := rfl
  rw [hval, hu, hd, oneCharge_act, oneCharge_act, hback, pauli_up, pauli_dn, half_smul, half_smul, ← smul_add]
  congr 1
  exact pauli.whole 2 _

/-- **An encounter that moves a unit of the charge is seen by a field along its own axis.** Two words, one with a unit
    of the charge and one with none, on the torus of side 2, and a beat of two hops of one half-cell with the words'
    exchange after each. In the alternating field `A, -A` on the links of the third axis, a wave along its own axis
    whose mean is zero, the sea's energy is `-16 |A|`, for `|A|` below `π`; in no field it is `0`. Where the reads pass
    the charge such a field moves the sea's energy at no amplitude (`levelSum_lengthwise`). -/
theorem moved_lengthwise (A : ℝ) (hA : |A| < Real.pi) :
    seaEnergy 2 (beatIn (wordSpin Bool pauli) oneCharge ((2 : ℕ) : ℤ) (alternateLinks A) (alternateLinks_onTorus A)
      (movedBeat 1)) = -(16 * |A|) := by
  let s : (Axis → ZMod 2) → Bool → ℂ := fun z w =>
    Complex.exp ((((if w then 1 else -1) * alternate A ((z 2).val : ℤ) : ℝ) : ℂ) * Complex.I)
  let B : (Axis → ZMod 2) → (Bool → C2) →ₗ[ℂ] (Bool → C2) := fun z =>
    LinearMap.pi fun w => (s z w • LinearMap.id : C2 →ₗ[ℂ] C2) ∘ₗ LinearMap.proj w
  have hT : ∀ φ, beatIn (wordSpin Bool pauli) oneCharge ((2 : ℕ) : ℤ) (alternateLinks A) (alternateLinks_onTorus A)
      (movedBeat 1) (sites 2 (Bool → C2) φ) = sites 2 (Bool → C2) fun z => B z (φ z) := by
    intro φ
    apply Subtype.ext
    funext x w
    let ψ := sites 2 (Bool → C2) φ
    let H := moveIn (wordSpin Bool pauli) oneCharge ((2 : ℕ) : ℤ) (alternateLinks A) (alternateLinks_onTorus A)
      (.hop ⟨2, 1⟩)
    let R := readT ((2 : ℕ) : ℤ) swapWords
    show (R (H (R (H ψ)))).1 x w = s (fun a => ((x a : ℤ) : ZMod 2)) w • φ (fun a => ((x a : ℤ) : ZMod 2)) w
    have hR : ∀ (χ : Torus ((2 : ℕ) : ℤ) (Bool → C2)) y v, (R χ).1 y v = χ.1 y (!v) := fun _ _ _ => rfl
    rw [hR, alternate_hop, hR, alternate_hop, Bool.not_not, smul_smul, move_move]
    have hx : ψ.1 (move 2 (1 + 1) x) = ψ.1 x := ψ.2 2 x
    have hval : ψ.1 x w = φ (fun a => ((x a : ℤ) : ZMod 2)) w := rfl
    rw [hx, hval]
    congr 1
    have hmod : alternate A (((((x 2 : ℤ) : ZMod 2)).val : ℤ)) = alternate A (x 2) := by
      rw [ZMod.val_intCast]
      exact periodic_mod 2 (alternate A) (alternate_two A) (x 2)
    show _ = Complex.exp ((((if w then 1 else -1)
      * alternate A (((((x 2 : ℤ) : ZMod 2)).val : ℤ)) : ℝ) : ℂ) * Complex.I)
    rw [hmod, LinkLedger.move_at, alternate_next, ← Complex.exp_add]
    congr 1
    cases w
    · simp [oneUnit]
    · simp [oneUnit]
  have hs : ∀ z, levelsAt seaShare (B z) = -(2 * |A|) := by
    intro z
    show levelsAt seaShare (LinearMap.pi fun w => (s z w • LinearMap.id : C2 →ₗ[ℂ] C2) ∘ₗ LinearMap.proj w) = _
    rw [levelsAt_places]
    simp_rw [levelsAt_scalar]
    rw [Fintype.sum_bool]
    have hd : Module.finrank ℂ C2 = 2 := by simp
    have hq : ∀ r : ℝ, |r| < Real.pi → seaShare (Complex.exp ((r : ℂ) * Complex.I)) = min (-r) 0 := by
      intro r hr
      have h1 := abs_lt.mp hr
      have h2 := quasi_exp (-r) ⟨by linarith, by linarith⟩
      rw [neg_neg] at h2
      unfold seaShare
      rw [h2]
    have ha := alternate_abs A ((z 2).val : ℤ)
    have hb : |alternate A ((z 2).val : ℤ)| < Real.pi := by rw [ha]; exact hA
    have e1 : s z true = Complex.exp (((alternate A ((z 2).val : ℤ) : ℝ) : ℂ) * Complex.I) := by
      show Complex.exp _ = _
      simp
    have e2 : s z false = Complex.exp (((-(alternate A ((z 2).val : ℤ)) : ℝ) : ℂ) * Complex.I) := by
      show Complex.exp _ = _
      simp
    rw [hd, e1, e2, hq _ hb, hq _ (by rwa [abs_neg]), neg_neg, ← ha]
    rcases le_total 0 (alternate A ((z 2).val : ℤ)) with h | h
    · rw [min_eq_left (by linarith), min_eq_right h, abs_of_nonneg h]
      ring
    · rw [min_eq_right (by linarith), min_eq_left h, abs_of_nonpos h]
      ring
  unfold seaEnergy
  rw [levelSum_places 2 seaShare (sites 2 (Bool → C2)) B _ hT, Finset.sum_congr rfl fun z _ => hs z, Finset.sum_const,
    Finset.card_univ]
  simp [ZMod.card]
  ring

end Moved

end

end CIRISHolon.LinkSea
