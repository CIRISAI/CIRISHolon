/-
CIRISHolon.LinkLedger: what a kernel's ledger of charge stands on. The quarter turns, the scaled step, and
Gauss's law on a region.

`LinkField` proves that the step in a link field keeps Gauss's law when it takes its current off the links it crossed.
A kernel carries that law at a known scale. Three things have to hold for it, and this file proves them. That the
ledger's entries are whole numbers at that scale is `LinkKernel.whole_ledger_xy` and `LinkKernel.whole_ledger_z`.

PROVED (no sorry, no new axiom, no native_decide):
  * `quarterCharge`, `quarter_values`, `quarter_period`, `invariant_quarter`: THE QUARTER TURNS. With the angle a
                            whole number of quarter turns, `k` turns a value by `i^k`: a `Charge` with angles in
                            `Z`. A quarter turn takes a value to itself, `i` times it, minus it or `-i` times it, so
                            it takes a value with whole-number parts to one with whole-number parts, and it keeps the
                            norm density. Every theorem of `LinkField` holds for it.
  * `gauss_scale`, `gauss_kept_scaled`: THE SCALED STEP. A kernel that keeps its values as whole numbers
                            carries them times a known factor, and a step multiplies that factor (the walk's exact
                            tier: by 2 at a step along the first or the second axis, so the density by 4). If the
                            values after the step are scaled on the site by a map that multiplies the density by `k`,
                            and the links' field after its deposit is multiplied by `k`, the Gauss residual is
                            multiplied by `k`: a residual of zero stays zero.
  * `flux_of_region`, `charge_of_region`: GAUSS'S LAW ON A REGION. For every finite set of sites `B`, the sum of
                            the links' divergence over `B` is the links' field on the links that leave `B` minus
                            the field on the links that enter it (`fluxOut`, with `mem_leaving` and `mem_entering`).
                            Where Gauss's law holds on `B`, the charge in `B` is that flux.
  * `flux_of_union`         THE INNER FACES CANCEL. For two regions with no site in common the flux out of their
                            union is the sum of their fluxes. So a block's charge is the sum of its parts' charges
                            and its flux is the sum of their fluxes: the ledger closes at every level of a fold.
  * `box`, `fluxOut_box`, `torus_total_divL`, `torus_neutral`: A TORUS HOLDS A NEUTRAL TOTAL. With each component
                            of the links' field of period `L` along its own axis, the flux out of the box of one
                            period (side `L`; of side 0 the box is empty) is zero along
                            each axis: the move by `L` carries the links that enter the box onto the links that
                            leave it. So the links' divergence summed over the box is zero, and where Gauss's law
                            holds on the box the charge in it sums to zero. A set of charges whose total is not
                            zero has no ledger on a torus.

WHAT THIS DOES NOT GIVE. No kernel is built here and no number is read. The factor a step multiplies by is a
hypothesis (`hm`): at a doubled step of the walk's exact tier the density's factor is 4, and after `t` frames the
values carry `engine/kernel/SPEC_S1.md`'s `2^(4t)`. A fold needs more than closing sums: that like blocks stay alike
is not stated here.

RELATIONAL (`conformance/gravity/MISFITS.md`). One thing or the set: the set. Gauss's law ties the links' field to the
charge, and a region's charge to the links through its boundary: no site and no link holds it alone. Reader: none
enters; the statements are identities of sums. Joint: `flux_of_union` is the joint of two regions, and it is proved.

CREDIT. Links valued in a finite cyclic group: Wegner (1971) for `Z_2`; Horn, Weinstein and Yankielowicz (1979) for
`Z(N)`, of which the fourth roots of unity are `N = 4`, convergent findings. The divergence theorem on a lattice
region: standard. That a torus's total charge is zero under Gauss's law: standard. A ledger kept in whole numbers
so that it closes to the unit: Frisch, Hasslacher and Pomeau (1986); Levesque and Verlet (1993), convergent
findings (`PRIOR_ART.md` row C116). In this repository the coarse clock's registers came first
(`engine/kernel/briefs/CLOCK.md`, B4, row C112), then the flow's ledgers (`engine/kernel/briefs/FLOW.md`). What
was read of each source, and which has a row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`,
"Credit".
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
    conv_lhs => rw [← Int.emod_add_mul_ediv k 4]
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


/-! ## 2. The scaled step -/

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

/-- **The scaled step keeps Gauss's law.** The step in a link field, then the on-site scaling `m` that
    multiplies the density by `k`; the links' field takes its deposit and is multiplied by `k`. The residual after
    is `k` times the residual before, at every site: zero stays zero. -/
theorem gauss_kept_scaled (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (m : V → V) (k : ℕ) (hm : ∀ v, f (m v) = k • f v)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (E : Axis → Site → M) (x : Site) :
    gauss f (fun b y => k • (E - stepCurrent S f a n ψ) b y) (fun y => m (linkHop S c u a n ψ y)) x
      = k • gauss f E ψ x := by
  rw [gauss_scale f m k hm (E - stepCurrent S f a n ψ) (linkHop S c u a n ψ) x,
    gauss_kept S c f hf hc u a n ψ E x]

/-- A residual of zero stays zero through the scaled step. -/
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

/-! ## 4. A torus holds a neutral total -/

section Torus

/-- The box of one period of the torus of side `L`: the sites with every coordinate in `0 .. L - 1`. -/
def box (L : ℕ) : Finset Site := Fintype.piFinset fun _ : Axis => Finset.Ico (0 : ℤ) (L : ℤ)

/-- A site is in the box exactly when every coordinate is in `0 .. L - 1`. -/
theorem mem_box (L : ℕ) (x : Site) : x ∈ box L ↔ ∀ b : Axis, 0 ≤ x b ∧ x b < (L : ℤ) := by
  unfold box
  rw [Fintype.mem_piFinset]
  simp only [Finset.mem_Ico]

/-- A move along `a` adds its length to the `a` coordinate. -/
theorem move_at (a : Axis) (n : ℤ) (x : Site) : move a n x a = x a + n := by
  show (if a = a then x a + n else x a) = x a + n
  rw [if_pos rfl]

/-- A move along `a` leaves every other coordinate as it was. -/
theorem move_off (a : Axis) (n : ℤ) (x : Site) (b : Axis) (h : b ≠ a) : move a n x b = x b := by
  show (if b = a then x b + n else x b) = x b
  rw [if_neg h]

/-- A site moved along `a` is in the box exactly when its `a` coordinate lands in range and its other coordinates
    are in range. -/
theorem move_mem_box (L : ℕ) (a : Axis) (n : ℤ) (x : Site) :
    move a n x ∈ box L ↔
      (0 ≤ x a + n ∧ x a + n < (L : ℤ)) ∧ ∀ b : Axis, b ≠ a → 0 ≤ x b ∧ x b < (L : ℤ) := by
  rw [mem_box]
  constructor
  · intro h
    refine ⟨?_, fun b hb => ?_⟩
    · have ha := h a
      rwa [move_at] at ha
    · have hb' := h b
      rwa [move_off a n x b hb] at hb'
  · rintro ⟨ha, hrest⟩ b
    by_cases hb : b = a
    · rw [hb, move_at]
      exact ha
    · rw [move_off a n x b hb]
      exact hrest b hb

/-- The box, read along one axis: the `a` coordinate in range, and the other coordinates in range. -/
theorem mem_box_axis (L : ℕ) (a : Axis) (x : Site) :
    x ∈ box L ↔ (0 ≤ x a ∧ x a < (L : ℤ)) ∧ ∀ b : Axis, b ≠ a → 0 ≤ x b ∧ x b < (L : ℤ) := by
  have h := move_mem_box L a 0 x
  rwa [move_zero, add_zero] at h

/-- On a torus the links' field has no net flux out of one period. The period is asked of the component along
    `a`, along `a`. -/
theorem fluxOut_box {M : Type} [AddCommGroup M] (E : Axis → Site → M) (L : ℕ) (a : Axis)
    (hE : ∀ x : Site, E a (move a (L : ℤ) x) = E a x) : fluxOut E (box L) a = 0 := by
  unfold fluxOut
  rw [sub_eq_zero]
  symm
  -- the move by `L` along `a` carries the sites that enter (`y a = -1`) onto the sites that leave (`x a = L - 1`)
  refine Finset.sum_nbij' (move a (L : ℤ)) (move a (-(L : ℤ))) ?_ ?_ ?_ ?_ ?_
  · intro y hy
    rw [mem_entering, move_mem_box, mem_box_axis L a] at hy
    rw [mem_leaving, move_move, move_mem_box, move_mem_box]
    obtain ⟨⟨h1, hrest⟩, h2⟩ := hy
    have h3 : ¬ (0 ≤ y a ∧ y a < (L : ℤ)) := fun h => h2 ⟨h, hrest⟩
    refine ⟨⟨by omega, hrest⟩, ?_⟩
    rintro ⟨h4, -⟩
    omega
  · intro x hx
    rw [mem_leaving, move_mem_box, mem_box_axis L a] at hx
    rw [mem_entering, move_move, move_mem_box, move_mem_box]
    obtain ⟨⟨h1, hrest⟩, h2⟩ := hx
    have h3 : ¬ (0 ≤ x a + 1 ∧ x a + 1 < (L : ℤ)) := fun h => h2 ⟨h, hrest⟩
    refine ⟨⟨by omega, hrest⟩, ?_⟩
    rintro ⟨h4, -⟩
    omega
  · intro y _
    exact move_fwd a (L : ℤ) y
  · intro x _
    exact move_back a (L : ℤ) x
  · intro y _
    exact (hE y).symm

/-- **The total divergence over one period of a torus is zero.** -/
theorem torus_total_divL {M : Type} [AddCommGroup M] (E : Axis → Site → M) (L : ℕ)
    (hE : ∀ (a : Axis) (x : Site), E a (move a (L : ℤ) x) = E a x) :
    ∑ x ∈ box L, divL E x = 0 := by
  rw [flux_of_region]
  exact Finset.sum_eq_zero fun a _ => fluxOut_box E L a (hE a)

/-- **A torus holds a neutral total.** Where Gauss's law `div E = ρ` holds on one period of a torus, the total
    charge of the period is zero. Each component of the links' field has period `L` along its own axis. -/
theorem torus_neutral {M : Type} [AddCommGroup M] (ρ : Site → M) (E : Axis → Site → M) (L : ℕ)
    (hE : ∀ (a : Axis) (x : Site), E a (move a (L : ℤ) x) = E a x)
    (hG : ∀ x ∈ box L, divL E x = ρ x) : ∑ x ∈ box L, ρ x = 0 := by
  rw [charge_of_region ρ E (box L) hG]
  exact Finset.sum_eq_zero fun a _ => fluxOut_box E L a (hE a)

end Torus

end

end CIRISHolon.LinkLedger
