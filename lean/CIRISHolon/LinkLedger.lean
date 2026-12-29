/-
CIRISHolon.LinkLedger: what a kernel's ledger of charge stands on. The quarter turns, the whole-number step, and
Gauss's law on a region.

`LinkField` proves that the step in a link field keeps Gauss's law when it takes its current off the links it crossed.
A kernel carries that law as whole numbers. Three things have to hold for it, and this file proves them.

PROVED (no sorry, no new axiom, no native_decide):
  * `quarterCharge`, `quarter_values`, `quarter_period`, `invariant_quarter`: THE QUARTER TURNS. With the angle a
                            whole number of quarter turns, `k` turns a value by `i^k`: a `Charge` with angles in
                            `Z`. A quarter turn takes a value to itself, `i` times it, minus it or `-i` times it, so
                            it takes a value with whole-number parts to one with whole-number parts, and it keeps the
                            norm density. Every theorem of `LinkField` holds for it.
  * `gauss_scale`, `gauss_kept_scaled`: THE WHOLE-NUMBER STEP. A kernel that keeps its values as whole numbers
                            carries them times a known factor, and a step multiplies that factor (the walk's exact
                            tier: by 2 at a step along the first or the second axis, so the density by 4). If the
                            values after the step are scaled on the site by a map that multiplies the density by `k`,
                            and the links' field after its deposit is multiplied by `k`, the Gauss residual is
                            multiplied by `k`: a residual of zero stays zero, in whole numbers.
  * `flux_of_region`, `charge_of_region`: GAUSS'S LAW ON A REGION. For every finite set of sites `B`, the sum of
                            the links' divergence over `B` is the links' field on the links that leave `B` minus
                            the field on the links that enter it (`fluxOut`, with `mem_leaving` and `mem_entering`).
                            Where Gauss's law holds on `B`, the charge in `B` is that flux.
  * `flux_of_union`         THE INNER FACES CANCEL. For two regions with no site in common the flux out of their
                            union is the sum of their fluxes. So a block's charge is the sum of its parts' charges
                            and its flux is the sum of their fluxes: the ledger closes at every level of a fold.

WHAT THIS DOES NOT GIVE. No kernel is built here and no number is read. The factor a step multiplies by is a
hypothesis (`hm`); for the walk's exact tier it is `engine/kernel/SPEC_S1.md`'s `2^(4t)`. A fold needs more than
closing sums: that like blocks stay alike is not stated here.

RELATIONAL (`conformance/gravity/MISFITS.md`). One thing or the set: the set. Gauss's law ties the links' field to the
charge, and a region's charge to the links through its boundary: no site and no link holds it alone. Reader: none
enters; the statements are identities of sums. Joint: `flux_of_union` is the joint of two regions, and it is proved.

CREDIT. Link phases that are fourth roots of unity: the `Z_4` gauge theories of Wegner (1971) and of Horn, Weinstein
and Yankielowicz (1979), convergent findings. The divergence theorem on a lattice region: standard. A deposit kept in
whole numbers so that a ledger closes to the unit: this repository's `engine/kernel/briefs/FLOW.md`.
-/
import CIRISHolon.LinkField

namespace CIRISHolon.LinkLedger

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField

noncomputable section

/-! ## 1. The quarter turns -/

section Quarter

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- **The quarter turns.** The angle is a whole number of quarter turns: `k` turns a value by `i^k`. -/
def quarterCharge (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) : Charge S ℤ where
  act := fun k v => (Complex.I ^ k) • v
  act_zero := fun v => by
    simp only [zpow_zero, one_smul]
  act_add := fun g h v => by
    simp only [zpow_add₀ Complex.I_ne_zero, mul_smul]
  act_map_add := fun g v w => smul_add _ v w
  act_up := fun g a v => (hup a _ v).symm
  act_dn := fun g a v => (hdn a _ v).symm

/-- **A quarter turn takes a value to one of four**: itself, `i` times it, minus it, `-i` times it. So it takes a
    value with whole-number parts to one with whole-number parts. -/
theorem quarter_values (k : ℤ) :
    Complex.I ^ k = 1 ∨ Complex.I ^ k = Complex.I ∨ Complex.I ^ k = -1 ∨ Complex.I ^ k = -Complex.I := by
  have h4 : Complex.I ^ (4 : ℤ) = 1 := by
    have : Complex.I ^ (4 : ℕ) = 1 := Complex.I_pow_four
    exact_mod_cast this
  have hk : Complex.I ^ k = Complex.I ^ (k % 4) := by
    conv_lhs => rw [← Int.emod_add_ediv k 4]
    rw [zpow_add₀ Complex.I_ne_zero, zpow_mul, h4, one_zpow, mul_one]
  have hr : k % 4 = 0 ∨ k % 4 = 1 ∨ k % 4 = 2 ∨ k % 4 = 3 := by omega
  rcases hr with h | h | h | h
  · left; rw [hk, h, zpow_zero]
  · right; left; rw [hk, h, zpow_one]
  · right; right; left
    rw [hk, h]
    have : Complex.I ^ (2 : ℕ) = -1 := Complex.I_sq
    exact_mod_cast this
  · right; right; right
    rw [hk, h]
    have : Complex.I ^ (3 : ℕ) = -Complex.I := by
      rw [pow_succ, Complex.I_sq]; ring
    exact_mod_cast this

/-- The quarter turns have period four: the angle `k + 4` acts as the angle `k`. -/
theorem quarter_period (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (k : ℤ) (v : V) :
    (quarterCharge S hup hdn).act (k + 4) v = (quarterCharge S hup hdn).act k v := by
  have h4 : Complex.I ^ (4 : ℤ) = 1 := by
    have : Complex.I ^ (4 : ℕ) = 1 := Complex.I_pow_four
    exact_mod_cast this
  show (Complex.I ^ (k + 4)) • v = (Complex.I ^ k) • v
  rw [zpow_add₀ Complex.I_ne_zero, h4, mul_one]

end Quarter

section QuarterNorm

variable {V : Type} [NormedAddCommGroup V] [InnerProductSpace ℂ V]

/-- **A quarter turn keeps the norm density.** -/
theorem invariant_quarter (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) :
    Invariant (quarterCharge S hup hdn) (normSq (V := V)) := by
  intro k v
  show ‖(Complex.I ^ k) • v‖ ^ 2 = ‖v‖ ^ 2
  rw [norm_smul, norm_zpow, Complex.norm_I, one_zpow, one_mul]

end QuarterNorm


/-! ## 2. The whole-number step -/

section Scaled

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {M : Type} [AddCommGroup M]

omit [AddCommGroup V] in
/-- **Gauss's residual is scaled with the ledger.** Scale the values on each site by a map that multiplies the
    density by `k`, and the links' field by `k`: the residual is multiplied by `k`. -/
theorem gauss_scale (f : V → M) (m : V → V) (k : ℕ) (hm : ∀ v, f (m v) = k • f v)
    (E : Axis → Site → M) (ψ : Site → V) (x : Site) :
    gauss f (fun b y => k • E b y) (fun y => m (ψ y)) x = k • gauss f E ψ x := by
  unfold gauss divL
  rw [hm, smul_sub, Finset.smul_sum]
  congr 1
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [smul_sub]

/-- **The whole-number step keeps Gauss's law.** The step in a link field, then the on-site scaling `m` that
    multiplies the density by `k`; the links' field takes its deposit and is multiplied by `k`. The residual after
    is `k` times the residual before, at every site: zero stays zero. -/
theorem gauss_kept_scaled (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (m : V → V) (k : ℕ) (hm : ∀ v, f (m v) = k • f v)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (E : Axis → Site → M) (x : Site) :
    gauss f (fun b y => k • (E - stepCurrent S f a n ψ) b y) (fun y => m (linkHop S c u a n ψ y)) x
      = k • gauss f E ψ x := by
  rw [gauss_scale f m k hm (E - stepCurrent S f a n ψ) (linkHop S c u a n ψ) x,
    gauss_kept S c f hf hc u a n ψ E x]

/-- A residual of zero stays zero through the whole-number step. -/
theorem gauss_zero_kept_scaled (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (m : V → V) (k : ℕ) (hm : ∀ v, f (m v) = k • f v)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (E : Axis → Site → M)
    (h0 : ∀ x, gauss f E ψ x = 0) (x : Site) :
    gauss f (fun b y => k • (E - stepCurrent S f a n ψ) b y) (fun y => m (linkHop S c u a n ψ y)) x = 0 := by
  rw [gauss_kept_scaled S c f hf hc m k hm u a n ψ E x, h0 x, smul_zero]

end Scaled

/-! ## 3. Gauss's law on a region -/

section Region

variable {M : Type} [AddCommGroup M]

/-- The net flux of the links' field out of a finite region along one axis: the field on the links that leave the
    region, minus the field on the links that enter it. -/
def fluxOut (E : Axis → Site → M) (B : Finset Site) (a : Axis) : M :=
  ∑ x ∈ B \ B.image (move a (-1)), E a x - ∑ y ∈ B.image (move a (-1)) \ B, E a y

/-- `y` is one step behind a site of `B` exactly when the site one step ahead of `y` is in `B`. -/
theorem mem_image_back (B : Finset Site) (a : Axis) (y : Site) :
    y ∈ B.image (move a (-1)) ↔ move a 1 y ∈ B := by
  rw [Finset.mem_image]
  constructor
  · rintro ⟨x, hx, rfl⟩
    have h := move_back a 1 x
    rw [h]
    exact hx
  · intro h
    exact ⟨move a 1 y, h, move_fwd a 1 y⟩

/-- The links that leave `B` along `a`: from a site of `B` to a site outside it. -/
theorem mem_leaving (B : Finset Site) (a : Axis) (x : Site) :
    x ∈ B \ B.image (move a (-1)) ↔ x ∈ B ∧ move a 1 x ∉ B := by
  rw [Finset.mem_sdiff, mem_image_back]

/-- The links that enter `B` along `a`: from a site outside `B` to a site of it. -/
theorem mem_entering (B : Finset Site) (a : Axis) (y : Site) :
    y ∈ B.image (move a (-1)) \ B ↔ move a 1 y ∈ B ∧ y ∉ B := by
  rw [Finset.mem_sdiff, mem_image_back]

/-- One axis: the differences of the field summed over the region are the flux out along that axis. -/
theorem flux_of_region_axis (E : Axis → Site → M) (B : Finset Site) (a : Axis) :
    ∑ x ∈ B, (E a x - E a (move a (-1) x)) = fluxOut E B a := by
  have hinj : ∀ x ∈ B, ∀ y ∈ B, move a (-1) x = move a (-1) y → x = y := by
    intro x _ y _ h
    have h' := congrArg (move a 1) h
    rw [move_back a 1 x, move_back a 1 y] at h'
    exact h'
  have himg : ∑ y ∈ B.image (move a (-1)), E a y = ∑ x ∈ B, E a (move a (-1) x) :=
    Finset.sum_image hinj
  unfold fluxOut
  rw [Finset.sum_sub_distrib, ← himg]
  exact (Finset.sum_sdiff_sub_sum_sdiff (s₂ := B) (s₁ := B.image (move a (-1))) (f := fun x => E a x)).symm

/-- **Gauss's law on a region, the links' side.** The links' divergence summed over any finite set of sites is the
    flux out of it. -/
theorem flux_of_region (E : Axis → Site → M) (B : Finset Site) :
    ∑ x ∈ B, divL E x = ∑ a : Axis, fluxOut E B a := by
  unfold divL
  rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun a _ => flux_of_region_axis E B a

/-- **The charge in a region is the flux out of it**, wherever Gauss's law holds on the region. -/
theorem charge_of_region (ρ : Site → M) (E : Axis → Site → M) (B : Finset Site)
    (hG : ∀ x ∈ B, divL E x = ρ x) : ∑ x ∈ B, ρ x = ∑ a : Axis, fluxOut E B a := by
  rw [← flux_of_region E B]
  exact Finset.sum_congr rfl fun x hx => (hG x hx).symm

/-- **The inner faces cancel.** For two regions with no site in common, the flux out of their union is the sum of
    their fluxes. -/
theorem flux_of_union (E : Axis → Site → M) (B₁ B₂ : Finset Site) (h : Disjoint B₁ B₂) :
    ∑ a : Axis, fluxOut E (B₁ ∪ B₂) a = ∑ a : Axis, fluxOut E B₁ a + ∑ a : Axis, fluxOut E B₂ a := by
  rw [← flux_of_region, ← flux_of_region, ← flux_of_region, Finset.sum_union h]

/- PLANTED FALSE (must fail): the links that enter the region left out of the flux.
theorem flux_of_region_axis_planted (E : Axis → Site → M) (B : Finset Site) (a : Axis) :
    ∑ x ∈ B, (E a x - E a (move a (-1) x)) = ∑ x ∈ B \ B.image (move a (-1)), E a x := by
  have h := flux_of_region_axis E B a
  unfold fluxOut at h
  exact h
-/

end Region

end

end CIRISHolon.LinkLedger
