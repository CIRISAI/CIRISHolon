/-
CIRISHolon.FreshEncounter: the pair's law with each walker's read taken as a channel. A fresh reader bit for each walker
after every hop, read out and replaced, and the read's two branches as the dilated read's.

`InteractingCurrent` proves the exact local conservation law for one walker whose read is a channel, and for two walkers
whose reads and contact are one on-site map of the pair's value. `EncounterCurrent` meets the second for the library's
recorded encounter, each walker read on its own kept reader bit. This file joins the two: two walkers, their meeting,
and each walker's read taken as a channel.

THE OBJECTS. A family is a list of pair fields, one for each branch. A channel on the pair is a list of on-site maps:
every member goes to one member for each map (`pairEnsRead`). `PairKeepsSum` is what such a list is asked to keep, in
sum over its maps: each walker's density where the two are apart, and the sum of the two where they share a site.
`freshEncounter` is `LinkMeet.encounterAt` (the meeting where the two are `near`, then both reads) followed by the
reading out of both reader bits, a fresh bit put in the place of each: four maps, one for each pair of outcomes.
`kraus1` and `kraus2` are the two maps of `InteractingCurrent.readBranches` on each walker's spin, `cos θ` and
`-i sin θ A`, with `A` the spin along colour's axis. `dens v` is the density matrix `v v†` of a two-component value.

PROVED (no sorry, no new axiom, no native_decide):
  * `pairKeepsSum_single`, `pairKeepsSum_reads`   one map that meets `PairKeeps` is a channel that meets `PairKeepsSum`;
                                maps that keep each walker's density in sum everywhere meet it.
  * `pairEnsRead_charge`        a channel that keeps the pair's charge in sum adds no source.
  * `pairEnsRun_local_law`, `pairEnsRun_total`   THE LAW AND THE TOTAL FOR A FAMILY, in any field on the links, for any
                                list of sub-steps with a channel on the pair after each.
  * `pairEnsRun_single`, `pairEnsDiv_single`   with one map after every hop and one member, the run and the divergence
                                are `LinkField.pairRun` and `InteractingCurrent.pairDivRun`.
  * `reset1_density_sum`, `reset2_density_sum`   the two outcomes of one reader bit carry the whole density.
  * `freshEncounter_keepsSum`, `freshEncounter_zero`   the recorded encounter with fresh readers is such a channel, for
                                every two tables of word charges.
  * `fresh_encounter_local_law`, `fresh_encounter_total`, `sixteen_fresh_encounter`   THE LAW AND THE TOTAL FOR THE
                                RECORDED ENCOUNTER WITH FRESH READERS, at every strength, angle and `near`; and for the
                                sixteen's charges with real angles on the links.
  * `fresh_branch`, `reset_fresh`   THE BRANCHES ARE THE READ'S TWO MAPS ON EACH WALKER, after the meeting, on fresh
                                reader bits; and every branch leaves both bits fresh.
  * `freshField_hop1`, `freshField_hop2`, `freshField_run`   a family that starts fresh stays fresh through both walkers'
                                hops and through any list of sub-steps, so `fresh_branch` applies at every step.
  * `colour_eq_pauli`           the read's `A` is `n·σ` for `n = (1,1,1)/√3`.
  * `readBranches_dilatedRead`  THE READ'S BRANCHES ARE THE DILATED READ'S: the density matrices of the two maps of
                                `readBranches` add to `Antiparticle.dilatedRead` of the value's density matrix, for
                                every axis and angle.
  * `colour_involutive`, `colour_selfAdjoint`, `colour_readBranches_keepsSum`   the read on colour's axis keeps the norm
                                density in sum, with no hypothesis left.

WHAT THIS DOES NOT GIVE. The law is on the grid `Z^3`, for families of pair fields of finite support; the torus is not
stated here. That MEET-READ is the walk's encounter is not claimed by ENCOUNTER-1 and not here (`LinkMeet`, "What this
does not give"). The pole of the current's correlator is a run. A family is a list of branches, each a pair field; its
density is the sum of the branches' densities. The branches' density matrix on the pair is not formed here:
`readBranches_dilatedRead` forms it for one walker's two-component value. The charges act by numbers of unit size.
-/
import CIRISHolon.EncounterCurrent
import CIRISHolon.Antiparticle

namespace CIRISHolon.FreshEncounter

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField CIRISHolon.WordCurrent
open CIRISHolon.InteractingCurrent CIRISHolon.LinkMeet CIRISHolon.EncounterCurrent
open CIRISHolon.Read (Vec)
open Matrix
open scoped InnerProductSpace

noncomputable section

/-! ## A. The pair's law for a family of pair fields -/

section Family

variable {V : Type} {M : Type} [AddCommGroup M]

/-- The pair's charge density of a family of pair fields: the sum of the members'. -/
def pairEnsCharge (f₁ f₂ : V → M) (E : List (Site → Site → V)) (x : Site) : M :=
  (E.map fun Ψ => pairCharge f₁ f₂ Ψ x).sum

/-- A channel on the pair, a list of on-site maps: every member goes to one member for each map of the list. -/
def pairEnsRead (Ks : List (Site → Site → V → V)) (E : List (Site → Site → V)) : List (Site → Site → V) :=
  E.flatMap fun Ψ => Ks.map fun K => pairOnSite K Ψ

/-- What a channel on the pair is asked to keep, in sum over its maps: each walker's density where the two are apart,
    and the sum of the two where they share a site. -/
def PairKeepsSum (f₁ f₂ : V → M) (Ks : List (Site → Site → V → V)) : Prop :=
  (∀ x₁ x₂ v, x₁ ≠ x₂ →
      (Ks.map fun K => f₁ (K x₁ x₂ v)).sum = f₁ v ∧ (Ks.map fun K => f₂ (K x₁ x₂ v)).sum = f₂ v) ∧
    ∀ x v, (Ks.map fun K => f₁ (K x x v) + f₂ (K x x v)).sum = f₁ v + f₂ v

/-- One map that keeps the pair's densities is a channel that keeps them in sum. -/
theorem pairKeepsSum_single (f₁ f₂ : V → M) (K : Site → Site → V → V) (hK : PairKeeps f₁ f₂ K) :
    PairKeepsSum f₁ f₂ [K] := by
  refine ⟨fun x₁ x₂ v hx => ?_, fun x v => ?_⟩
  · simpa using hK.1 x₁ x₂ v hx
  · simpa using hK.2 x v

/-- Maps that keep each walker's density in sum, at every pair of sites, keep the pair's. -/
theorem pairKeepsSum_reads (f₁ f₂ : V → M) (Ks : List (Site → Site → V → V))
    (h₁ : ∀ x₁ x₂ v, (Ks.map fun K => f₁ (K x₁ x₂ v)).sum = f₁ v)
    (h₂ : ∀ x₁ x₂ v, (Ks.map fun K => f₂ (K x₁ x₂ v)).sum = f₂ v) : PairKeepsSum f₁ f₂ Ks :=
  ⟨fun x₁ x₂ v _ => ⟨h₁ x₁ x₂ v, h₂ x₁ x₂ v⟩, fun x v => by rw [List.sum_map_add, h₁, h₂]⟩

/-- A finite list of sums over sites, each of finite support, is the sum over sites of the list's sum. -/
theorem list_sum_finsum {κ α : Type} (g : κ → α → M) :
    ∀ L : List κ, (∀ k ∈ L, (Function.support (g k)).Finite) →
      (Function.support fun a => (L.map fun k => g k a).sum).Finite ∧
        (L.map fun k => ∑ᶠ a, g k a).sum = ∑ᶠ a, (L.map fun k => g k a).sum
  | [], _ => by simp
  | k :: L, h => by
    have hk := h k List.mem_cons_self
    obtain ⟨hf, he⟩ := list_sum_finsum g L fun j hj => h j (List.mem_cons_of_mem _ hj)
    simp only [List.map_cons, List.sum_cons]
    refine ⟨(hk.union hf).subset fun a ha => ?_, ?_⟩
    · by_contra hc
      simp only [Set.mem_union, Function.mem_support, not_or, not_not] at hc
      exact ha (by
        show g k a + (L.map fun k => g k a).sum = 0
        rw [hc.1, hc.2, add_zero])
    · rw [he, ← finsum_add_distrib hk hf]

variable [AddCommGroup V]

/-- One member's branches: a channel that keeps the pair's charge in sum, each map sending zero to zero, gives members
    whose charge densities add to the member's own, at every site. -/
theorem pairOnSite_charge_sum (f₁ f₂ : V → M) (f₁0 : f₁ 0 = 0) (f₂0 : f₂ 0 = 0) (Ks : List (Site → Site → V → V))
    (hK : PairKeepsSum f₁ f₂ Ks) (h0 : ∀ K ∈ Ks, ∀ x₁ x₂, K x₁ x₂ 0 = 0) (x : Site) {Ψ : Site → Site → V}
    (h : PairFinite Ψ) :
    (Ks.map fun K => pairCharge f₁ f₂ (pairOnSite K Ψ) x).sum = pairCharge f₁ f₂ Ψ x := by
  have t1 : ∀ K ∈ Ks, (Function.support fun y => f₁ (pairOnSite K Ψ x y)).Finite := fun K hK' =>
    finite_comp f₁ f₁0 ((pairFinite_onSite K (h0 K hK') h).slice1 x)
  have t2 : ∀ K ∈ Ks, (Function.support fun y => f₂ (pairOnSite K Ψ y x)).Finite := fun K hK' =>
    finite_comp f₂ f₂0 ((pairFinite_onSite K (h0 K hK') h).slice2 x)
  have s1 := finite_comp f₁ f₁0 (h.slice1 x)
  have s2 := finite_comp f₂ f₂0 (h.slice2 x)
  obtain ⟨u1, e1⟩ := list_sum_finsum (fun K y => f₁ (pairOnSite K Ψ x y)) Ks t1
  obtain ⟨u2, e2⟩ := list_sum_finsum (fun K y => f₂ (pairOnSite K Ψ y x)) Ks t2
  unfold pairCharge pairDensity1 pairDensity2
  rw [List.sum_map_add, e1, e2, ← finsum_add_distrib u1 u2, ← finsum_add_distrib s1 s2]
  refine finsum_congr fun y => ?_
  by_cases hx : y = x
  · rw [hx, ← List.sum_map_add]
    exact hK.2 x (Ψ x x)
  · exact congrArg₂ (· + ·) (hK.1 x y _ (Ne.symm hx)).1 (hK.1 y x _ hx).2

/-- **A channel on the pair adds no source**: when it keeps the pair's charge in sum and each of its maps sends zero to
    zero, the family's charge density is unchanged at every site. -/
theorem pairEnsRead_charge (f₁ f₂ : V → M) (f₁0 : f₁ 0 = 0) (f₂0 : f₂ 0 = 0) (Ks : List (Site → Site → V → V))
    (hK : PairKeepsSum f₁ f₂ Ks) (h0 : ∀ K ∈ Ks, ∀ x₁ x₂, K x₁ x₂ 0 = 0) (x : Site) :
    ∀ E : List (Site → Site → V), (∀ Ψ ∈ E, PairFinite Ψ) →
      pairEnsCharge f₁ f₂ (pairEnsRead Ks E) x = pairEnsCharge f₁ f₂ E x
  | [], _ => rfl
  | Ψ :: E, hE => by
    have ih := pairEnsRead_charge f₁ f₂ f₁0 f₂0 Ks hK h0 x E fun Φ hΦ => hE Φ (List.mem_cons_of_mem _ hΦ)
    have h := pairOnSite_charge_sum f₁ f₂ f₁0 f₂0 Ks hK h0 x (hE Ψ List.mem_cons_self)
    have h' : ((Ks.map fun K => pairOnSite K Ψ).map fun Φ => pairCharge f₁ f₂ Φ x).sum = pairCharge f₁ f₂ Ψ x := by
      rw [List.map_map]
      exact h
    simp only [pairEnsCharge, pairEnsRead, List.flatMap_cons, List.map_append, List.sum_append, List.map_cons,
      List.sum_cons] at ih ⊢
    rw [ih, h']

omit [AddCommGroup M] in
/-- A channel whose maps send zero to zero keeps every member finite. -/
theorem pairFinite_ensRead (Ks : List (Site → Site → V → V)) (h0 : ∀ K ∈ Ks, ∀ x₁ x₂, K x₁ x₂ 0 = 0)
    (E : List (Site → Site → V)) (hE : ∀ Ψ ∈ E, PairFinite Ψ) : ∀ Φ ∈ pairEnsRead Ks E, PairFinite Φ := by
  intro Φ hΦ
  obtain ⟨Ψ, hΨ, hΦ'⟩ := List.mem_flatMap.mp hΦ
  obtain ⟨K, hK, rfl⟩ := List.mem_map.mp hΦ'
  exact pairFinite_onSite K (h0 K hK) (hE Ψ hΨ)

/-- The total of a family of finite members is the sum of the members' totals. -/
theorem pairEnsCharge_total (f₁ f₂ : V → M) (f₁0 : f₁ 0 = 0) (f₂0 : f₂ 0 = 0) (E : List (Site → Site → V))
    (hE : ∀ Ψ ∈ E, PairFinite Ψ) :
    ∑ᶠ x, pairEnsCharge f₁ f₂ E x = (E.map fun Ψ => ∑ᶠ x, pairCharge f₁ f₂ Ψ x).sum :=
  ((list_sum_finsum (fun Ψ x => pairCharge f₁ f₂ Ψ x) E fun Ψ hΨ =>
    ((finite_pairDensity1 f₁ f₁0 (hE Ψ hΨ)).union (finite_pairDensity2 f₂ f₂0 (hE Ψ hΨ))).subset
      (Function.support_add _ _)).2).symm

variable {G : Type} [AddCommGroup G]

/-- One sub-step of a family: both walkers hop in the links, in every member, then the channel. -/
def pairEnsStep (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (u : Links G) (s : SubStep)
    (Ks : List (Site → Site → V → V)) (E : List (Site → Site → V)) : List (Site → Site → V) :=
  pairEnsRead Ks (E.map fun Ψ => pairLinkHop2 S₂ c₂ u s.axis s.size (pairLinkHop1 S₁ c₁ u s.axis s.size Ψ))

/-- A schedule of sub-steps with a channel on the pair after each, run in time order. -/
def pairEnsRun (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (u : Links G) :
    List (SubStep × List (Site → Site → V → V)) → List (Site → Site → V) → List (Site → Site → V)
  | [], E => E
  | (s, Ks) :: l, E => pairEnsRun S₁ S₂ c₁ c₂ u l (pairEnsStep S₁ S₂ c₁ c₂ u s Ks E)

/-- The sum of such a schedule's divergences: at each sub-step, the members' sum, on the family before it. -/
def pairEnsDiv (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M) (u : Links G) :
    List (SubStep × List (Site → Site → V → V)) → List (Site → Site → V) → Site → M
  | [], _, _ => 0
  | (s, Ks) :: l, E, x => (E.map fun Ψ => pairStepDiv S₁ S₂ c₁ f₁ f₂ u s Ψ x).sum
      + pairEnsDiv S₁ S₂ c₁ c₂ f₁ f₂ u l (pairEnsStep S₁ S₂ c₁ c₂ u s Ks E) x

omit [AddCommGroup M] in
/-- Both walkers' hops keep every member finite. -/
theorem pairFinite_ensHop (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (u : Links G) (s : SubStep)
    (E : List (Site → Site → V)) (hE : ∀ Ψ ∈ E, PairFinite Ψ) :
    ∀ Φ ∈ E.map fun Ψ => pairLinkHop2 S₂ c₂ u s.axis s.size (pairLinkHop1 S₁ c₁ u s.axis s.size Ψ),
      PairFinite Φ := by
  intro Φ hΦ
  obtain ⟨Ψ, hΨ, rfl⟩ := List.mem_map.mp hΦ
  exact pairFinite_hop2 S₂ c₂ u _ _ (pairFinite_hop1 S₁ c₁ u _ _ (hE Ψ hΨ))

/-- **The law of a family's hops**: the change of its charge density is minus the sum of the members' divergences. -/
theorem pairEnsHop_local_law (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M)
    (h₁₁ : Splits S₁ f₁) (h₁₂ : Splits S₁ f₂) (h₂₁ : Splits S₂ f₁) (h₂₂ : Splits S₂ f₂)
    (i₁₁ : Invariant c₁ f₁) (i₁₂ : Invariant c₁ f₂) (i₂₁ : Invariant c₂ f₁) (i₂₂ : Invariant c₂ f₂) (u : Links G)
    (s : SubStep) (x : Site) :
    ∀ E : List (Site → Site → V), (∀ Ψ ∈ E, PairFinite Ψ) →
      pairEnsCharge f₁ f₂
          (E.map fun Ψ => pairLinkHop2 S₂ c₂ u s.axis s.size (pairLinkHop1 S₁ c₁ u s.axis s.size Ψ)) x
        - pairEnsCharge f₁ f₂ E x
        = -(E.map fun Ψ => pairStepDiv S₁ S₂ c₁ f₁ f₂ u s Ψ x).sum
  | [], _ => by simp [pairEnsCharge]
  | Ψ :: E, hE => by
    have ih := pairEnsHop_local_law S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ u s x E
      fun Φ hΦ => hE Φ (List.mem_cons_of_mem _ hΦ)
    have h : pairCharge f₁ f₂ (pairLinkHop2 S₂ c₂ u s.axis s.size (pairLinkHop1 S₁ c₁ u s.axis s.size Ψ)) x
        - pairCharge f₁ f₂ Ψ x = -pairStepDiv S₁ S₂ c₁ f₁ f₂ u s Ψ x :=
      pairStep_local_law S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ (fun _ _ v => v)
        (pairKeeps_reads f₁ f₂ _ (fun _ _ _ => rfl) fun _ _ _ => rfl) u s (hE Ψ List.mem_cons_self) x
    simp only [pairEnsCharge, List.map_cons, List.sum_cons] at ih ⊢
    rw [neg_add, ← h, ← ih]
    abel

/-- **THE PAIR'S LAW FOR A FAMILY**, in any field on the links, for any list of sub-steps with a channel on the pair
    after each: the change of the family's charge density at `x` is minus the divergence of the two walkers' currents,
    summed over the members and the sub-steps. Channels that keep the pair's charge in sum add no source. -/
theorem pairEnsRun_local_law (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M)
    (h₁₁ : Splits S₁ f₁) (h₁₂ : Splits S₁ f₂) (h₂₁ : Splits S₂ f₁) (h₂₂ : Splits S₂ f₂)
    (i₁₁ : Invariant c₁ f₁) (i₁₂ : Invariant c₁ f₂) (i₂₁ : Invariant c₂ f₁) (i₂₂ : Invariant c₂ f₂) (u : Links G) :
    ∀ (l : List (SubStep × List (Site → Site → V → V))), (∀ p ∈ l, PairKeepsSum f₁ f₂ p.2) →
      (∀ p ∈ l, ∀ K ∈ p.2, ∀ x₁ x₂, K x₁ x₂ 0 = 0) →
      ∀ (E : List (Site → Site → V)), (∀ Ψ ∈ E, PairFinite Ψ) → ∀ x : Site,
        pairEnsCharge f₁ f₂ (pairEnsRun S₁ S₂ c₁ c₂ u l E) x - pairEnsCharge f₁ f₂ E x
          = -pairEnsDiv S₁ S₂ c₁ c₂ f₁ f₂ u l E x
  | [], _, _, E, _, x => by simp [pairEnsRun, pairEnsDiv]
  | (s, Ks) :: l, hl, h0, E, hE, x => by
    have hH := pairFinite_ensHop S₁ S₂ c₁ c₂ u s E hE
    have k0 := h0 (s, Ks) List.mem_cons_self
    have e1 := pairEnsRun_local_law S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ u l
      (fun p hp => hl p (List.mem_cons_of_mem _ hp)) (fun p hp => h0 p (List.mem_cons_of_mem _ hp))
      (pairEnsStep S₁ S₂ c₁ c₂ u s Ks E) (pairFinite_ensRead Ks k0 _ hH) x
    have e2 := pairEnsHop_local_law S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ u s x E hE
    have e3 : pairEnsCharge f₁ f₂ (pairEnsStep S₁ S₂ c₁ c₂ u s Ks E) x = _ :=
      pairEnsRead_charge f₁ f₂ (density_zero S₁ f₁ h₁₁) (density_zero S₂ f₂ h₂₂) Ks (hl (s, Ks) List.mem_cons_self)
        k0 x _ hH
    rw [pairEnsRun, pairEnsDiv, neg_add, ← e1, ← e2, e3]
    abel

/-- **Any list of sub-steps with a channel on the pair after each conserves the family's total charge.** -/
theorem pairEnsRun_total (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M)
    (h₁₁ : Splits S₁ f₁) (h₁₂ : Splits S₁ f₂) (h₂₁ : Splits S₂ f₁) (h₂₂ : Splits S₂ f₂)
    (i₁₁ : Invariant c₁ f₁) (i₁₂ : Invariant c₁ f₂) (i₂₁ : Invariant c₂ f₁) (i₂₂ : Invariant c₂ f₂) (u : Links G) :
    ∀ (l : List (SubStep × List (Site → Site → V → V))), (∀ p ∈ l, PairKeepsSum f₁ f₂ p.2) →
      (∀ p ∈ l, ∀ K ∈ p.2, ∀ x₁ x₂, K x₁ x₂ 0 = 0) →
      ∀ (E : List (Site → Site → V)), (∀ Ψ ∈ E, PairFinite Ψ) →
        ∑ᶠ x, pairEnsCharge f₁ f₂ (pairEnsRun S₁ S₂ c₁ c₂ u l E) x = ∑ᶠ x, pairEnsCharge f₁ f₂ E x
  | [], _, _, _, _ => rfl
  | (s, Ks) :: l, hl, h0, E, hE => by
    have f₁0 := density_zero S₁ f₁ h₁₁
    have f₂0 := density_zero S₂ f₂ h₂₂
    have hH := pairFinite_ensHop S₁ S₂ c₁ c₂ u s E hE
    have k0 := h0 (s, Ks) List.mem_cons_self
    have e1 := pairEnsRun_total S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ u l
      (fun p hp => hl p (List.mem_cons_of_mem _ hp)) (fun p hp => h0 p (List.mem_cons_of_mem _ hp))
      (pairEnsStep S₁ S₂ c₁ c₂ u s Ks E) (pairFinite_ensRead Ks k0 _ hH)
    have e2 : ∑ᶠ x, pairEnsCharge f₁ f₂ (pairEnsStep S₁ S₂ c₁ c₂ u s Ks E) x = _ := finsum_congr fun x =>
      pairEnsRead_charge f₁ f₂ f₁0 f₂0 Ks (hl (s, Ks) List.mem_cons_self) k0 x _ hH
    rw [pairEnsRun, e1, e2, pairEnsCharge_total f₁ f₂ f₁0 f₂0 _ hH, pairEnsCharge_total f₁ f₂ f₁0 f₂0 E hE,
      List.map_map]
    exact congrArg List.sum (List.map_congr_left fun Ψ hΨ =>
      pairStep_total S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ (fun _ _ v => v)
        (pairKeeps_reads f₁ f₂ _ (fun _ _ _ => rfl) fun _ _ _ => rfl) u s (hE Ψ hΨ))

omit [AddCommGroup M] in
/-- With one map after every sub-step and one member, the family's run is `LinkField.pairRun`. -/
theorem pairEnsRun_single (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V)
    (u : Links G) : ∀ (l : List SubStep) (Ψ : Site → Site → V),
      pairEnsRun S₁ S₂ c₁ c₂ u (l.map fun s => (s, [K])) [Ψ] = [pairRun S₁ S₂ c₁ c₂ K u l Ψ]
  | [], _ => rfl
  | s :: l, Ψ => pairEnsRun_single S₁ S₂ c₁ c₂ K u l (pairStep S₁ S₂ c₁ c₂ K u s Ψ)

/-- And its divergence is `InteractingCurrent.pairDivRun`. -/
theorem pairEnsDiv_single (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V)
    (f₁ f₂ : V → M) (u : Links G) (x : Site) : ∀ (l : List SubStep) (Ψ : Site → Site → V),
      pairEnsDiv S₁ S₂ c₁ c₂ f₁ f₂ u (l.map fun s => (s, [K])) [Ψ] x = pairDivRun S₁ S₂ c₁ c₂ K f₁ f₂ u l Ψ x
  | [], _ => rfl
  | s :: l, Ψ => by
    have ih := pairEnsDiv_single S₁ S₂ c₁ c₂ K f₁ f₂ u x l (pairStep S₁ S₂ c₁ c₂ K u s Ψ)
    rw [pairDivRun, ← ih]
    exact congrArg (· + _) List.sum_singleton

end Family

/-! ## B. The recorded encounter with a fresh reader for each walker after every hop -/

/-- The part of the pair's value whose first reader bit is `b`, put at reader bit `false`: that reader is read out at
    `b` and a fresh one takes its place. -/
def reset1 (b : Bool) (v : PV) : PV := fun p => if p.1.2 = false then v ((p.1.1, b), p.2) else 0

/-- The same for the second walker's reader bit. -/
def reset2 (b : Bool) (v : PV) : PV := fun p => if p.2.2 = false then v (p.1, (p.2.1, b)) else 0

/-- The recorded encounter as a channel on the pair: the meeting and both reads, then each walker's reader read out
    and replaced by a fresh one. Four maps, one for each pair of outcomes. -/
def freshEncounter {ι : Type} (near : Site → Site → Bool) (θ κ : ℝ) : List (Site → Site → (ι → PV) → ι → PV) :=
  [(false, false), (false, true), (true, false), (true, true)].map fun b x₁ x₂ v w =>
    reset1 b.1 (reset2 b.2 (encounterAt (near x₁ x₂) θ κ (v w)))

/-- Both reader bits fresh: the value is zero wherever a reader bit is `true`. -/
def Fresh (v : PV) : Prop := ∀ p : SR × SR, (p.1.2 = true ∨ p.2.2 = true) → v p = 0

/-- The read's two maps on the first walker's spin: `readBranches`' two expressions with `A = spin1 colour`. -/
def kraus1 (θ : ℝ) (b : Bool) (v : PV) : PV :=
  if b then -(Complex.I * (Real.sin θ : ℂ)) • spin1 Encounter.colour v else (Real.cos θ : ℂ) • v

/-- The same on the second walker's spin, with `A = spin2 colour`. -/
def kraus2 (θ : ℝ) (b : Bool) (v : PV) : PV :=
  if b then -(Complex.I * (Real.sin θ : ℂ)) • spin2 Encounter.colour v else (Real.cos θ : ℂ) • v

/-! ### The two outcomes of a reader carry the whole density -/

/-- **The two outcomes of the first walker's reader carry the whole density.** -/
theorem reset1_density_sum (v : PV) : pvDensity (reset1 false v) + pvDensity (reset1 true v) = pvDensity v := by
  unfold pvDensity reset1
  simp only [Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Bool.true_eq_false, ite_true, ite_false,
    map_zero]
  ring

/-- **The two outcomes of the second walker's reader carry the whole density.** -/
theorem reset2_density_sum (v : PV) : pvDensity (reset2 false v) + pvDensity (reset2 true v) = pvDensity v := by
  unfold pvDensity reset2
  simp only [Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Bool.true_eq_false, ite_true, ite_false,
    map_zero]
  ring

theorem reset1_zero (b : Bool) : reset1 b 0 = 0 := funext fun _ => ite_self _

theorem reset2_zero (b : Bool) : reset2 b 0 = 0 := funext fun _ => ite_self _

/-- The four outcomes' densities add to the value's own. -/
theorem fresh_density_sum (near : Bool) (θ κ : ℝ) (v : PV) :
    pvDensity (reset1 false (reset2 false (encounterAt near θ κ v)))
        + (pvDensity (reset1 false (reset2 true (encounterAt near θ κ v)))
          + (pvDensity (reset1 true (reset2 false (encounterAt near θ κ v)))
            + pvDensity (reset1 true (reset2 true (encounterAt near θ κ v))))) = pvDensity v := by
  have a := reset1_density_sum (reset2 false (encounterAt near θ κ v))
  have b := reset1_density_sum (reset2 true (encounterAt near θ κ v))
  have c := reset2_density_sum (encounterAt near θ κ v)
  have d := encounterAt_density near θ κ v
  linarith

/-- The recorded encounter with fresh readers keeps in sum the density weighted by any table of word charges. -/
theorem freshEncounter_keeps_each {ι : Type} [Fintype ι] (q : ι → ℤ) (near : Site → Site → Bool) (θ κ : ℝ)
    (x₁ x₂ : Site) (v : ι → PV) :
    ((freshEncounter near θ κ).map fun K => wordDensity q pvDensity (K x₁ x₂ v)).sum = wordDensity q pvDensity v := by
  simp only [freshEncounter, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero, wordDensity]
  rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [← smul_add, ← smul_add, ← smul_add, fresh_density_sum]

/-- **The recorded encounter with fresh readers keeps the pair's charge in sum**, for every two tables of word
    charges, every `near`, every angle and every strength. -/
theorem freshEncounter_keepsSum {ι : Type} [Fintype ι] (q₁ q₂ : ι → ℤ) (near : Site → Site → Bool) (θ κ : ℝ) :
    PairKeepsSum (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity) (freshEncounter near θ κ) :=
  pairKeepsSum_reads _ _ _ (freshEncounter_keeps_each q₁ near θ κ) (freshEncounter_keeps_each q₂ near θ κ)

/-- Every map of the channel sends zero to zero. -/
theorem freshEncounter_zero {ι : Type} (near : Site → Site → Bool) (θ κ : ℝ) :
    ∀ K ∈ (freshEncounter near θ κ : List (Site → Site → (ι → PV) → ι → PV)), ∀ x₁ x₂, K x₁ x₂ 0 = 0 := by
  intro K hK x₁ x₂
  obtain ⟨b, _, rfl⟩ := List.mem_map.mp hK
  funext w
  show reset1 b.1 (reset2 b.2 (encounterAt (near x₁ x₂) θ κ 0)) = 0
  rw [encounterAt_zero, reset2_zero, reset1_zero]

/-! ### The law and the total -/

section Law

variable {G : Type} [AddCommGroup G] {ι : Type} [Fintype ι]

/-- **THE RECORDED ENCOUNTER WITH FRESH READERS OBEYS THE PAIR'S LAW.** After every hop the two walkers meet where they
    are `near`, each is read on its own reader bit, and each bit is read out and replaced by a fresh one. The change of
    the family's charge density at `x` is minus the divergence of the two walkers' currents. The hypotheses are finite
    support of each member and charges that act by numbers of unit size. -/
theorem fresh_encounter_local_law (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) (q₁ q₂ : ι → ℤ)
    (near : Site → Site → Bool) (θ κ : ℝ) (u : Links G) (l : List SubStep) (E : List (Site → Site → ι → PV))
    (hE : ∀ Ψ ∈ E, PairFinite Ψ) (x : Site) :
    pairEnsCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity)
        (pairEnsRun (wordSpin ι walker1) (wordSpin ι walker2) (wordCharge walker1 (number1 z) q₁)
          (wordCharge walker2 (number2 z) q₂) u (l.map fun s => (s, freshEncounter near θ κ)) E) x
        - pairEnsCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity) E x
      = -pairEnsDiv (wordSpin ι walker1) (wordSpin ι walker2) (wordCharge walker1 (number1 z) q₁)
          (wordCharge walker2 (number2 z) q₂) (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity) u
          (l.map fun s => (s, freshEncounter near θ κ)) E x := by
  refine pairEnsRun_local_law _ _ _ _ _ _ (splits_word walker1 pvDensity splits_walker1 q₁)
    (splits_word walker1 pvDensity splits_walker1 q₂) (splits_word walker2 pvDensity splits_walker2 q₁)
    (splits_word walker2 pvDensity splits_walker2 q₂)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₁)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₂)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₁)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₂) u _
    (fun p hp => ?_) (fun p hp => ?_) E hE x
  · obtain ⟨s, _, rfl⟩ := List.mem_map.mp hp
    exact freshEncounter_keepsSum q₁ q₂ near θ κ
  · obtain ⟨s, _, rfl⟩ := List.mem_map.mp hp
    exact freshEncounter_zero near θ κ

/-- **The recorded encounter with fresh readers conserves the family's total charge.** -/
theorem fresh_encounter_total (z : AddChar G ℂ) (hz : ∀ g, ‖z g‖ = 1) (q₁ q₂ : ι → ℤ)
    (near : Site → Site → Bool) (θ κ : ℝ) (u : Links G) (l : List SubStep) (E : List (Site → Site → ι → PV))
    (hE : ∀ Ψ ∈ E, PairFinite Ψ) :
    ∑ᶠ x, pairEnsCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity)
        (pairEnsRun (wordSpin ι walker1) (wordSpin ι walker2) (wordCharge walker1 (number1 z) q₁)
          (wordCharge walker2 (number2 z) q₂) u (l.map fun s => (s, freshEncounter near θ κ)) E) x
      = ∑ᶠ x, pairEnsCharge (wordDensity q₁ pvDensity) (wordDensity q₂ pvDensity) E x := by
  refine pairEnsRun_total _ _ _ _ _ _ (splits_word walker1 pvDensity splits_walker1 q₁)
    (splits_word walker1 pvDensity splits_walker1 q₂) (splits_word walker2 pvDensity splits_walker2 q₁)
    (splits_word walker2 pvDensity splits_walker2 q₂)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₁)
    (invariant_word_any walker1 (number1 z) pvDensity (invariant_number1 z hz) q₁ q₂)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₁)
    (invariant_word_any walker2 (number2 z) pvDensity (invariant_number2 z hz) q₂ q₂) u _
    (fun p hp => ?_) (fun p hp => ?_) E hE
  · obtain ⟨s, _, rfl⟩ := List.mem_map.mp hp
    exact freshEncounter_keepsSum q₁ q₂ near θ κ
  · obtain ⟨s, _, rfl⟩ := List.mem_map.mp hp
    exact freshEncounter_zero near θ κ

end Law

/-- **The law and the total for the sixteen's charges** (`WordCurrent.q16`, in sixths), each walker with a word of the
    sixteen and a fresh reader after every hop, coupled by the phase of its own word's charge to any field of real
    angles on the links. -/
theorem sixteen_fresh_encounter (near : Site → Site → Bool) (θ κ : ℝ) (u : Links ℝ) (l : List SubStep)
    (E : List (Site → Site → Fin 16 × Fin 16 → PV)) (hE : ∀ Ψ ∈ E, PairFinite Ψ) :
    let q₁ : Fin 16 × Fin 16 → ℤ := fun w => q16 w.1
    let q₂ : Fin 16 × Fin 16 → ℤ := fun w => q16 w.2
    let S₁ := wordSpin (Fin 16 × Fin 16) walker1
    let S₂ := wordSpin (Fin 16 × Fin 16) walker2
    let c₁ := wordCharge walker1 (number1 phaseChar) q₁
    let c₂ := wordCharge walker2 (number2 phaseChar) q₂
    let f₁ := wordDensity q₁ pvDensity
    let f₂ := wordDensity q₂ pvDensity
    let r := l.map fun s => (s, freshEncounter near θ κ)
    (∀ x, pairEnsCharge f₁ f₂ (pairEnsRun S₁ S₂ c₁ c₂ u r E) x - pairEnsCharge f₁ f₂ E x
        = -pairEnsDiv S₁ S₂ c₁ c₂ f₁ f₂ u r E x) ∧
      ∑ᶠ x, pairEnsCharge f₁ f₂ (pairEnsRun S₁ S₂ c₁ c₂ u r E) x = ∑ᶠ x, pairEnsCharge f₁ f₂ E x :=
  ⟨fresh_encounter_local_law phaseChar phaseChar_unit _ _ near θ κ u l E hE,
    fresh_encounter_total phaseChar phaseChar_unit _ _ near θ κ u l E hE⟩

/-! ### On fresh reader bits the branches are the read's two maps -/

theorem Fresh.zero : Fresh 0 := fun _ _ => rfl

theorem Fresh.add {v w : PV} (hv : Fresh v) (hw : Fresh w) : Fresh (v + w) := fun p hp => by
  rw [Pi.add_apply, hv p hp, hw p hp, add_zero]

theorem Fresh.smul (z : ℂ) {v : PV} (hv : Fresh v) : Fresh (z • v) := fun p hp => by
  rw [Pi.smul_apply, hv p hp, smul_zero]

/-- A matrix on the first walker's spin leaves fresh bits fresh. -/
theorem Fresh.spin1 (A : Matrix (Fin 2) (Fin 2) ℂ) {v : PV} (hv : Fresh v) : Fresh (LinkMeet.spin1 A v) :=
  fun p hp => by
    have h : (fun t => v ((t, p.1.2), p.2)) = 0 := funext fun t => hv ((t, p.1.2), p.2) hp
    show (A *ᵥ fun t => v ((t, p.1.2), p.2)) p.1.1 = 0
    rw [h, Matrix.mulVec_zero, Pi.zero_apply]

/-- A matrix on the second walker's spin leaves fresh bits fresh. -/
theorem Fresh.spin2 (A : Matrix (Fin 2) (Fin 2) ℂ) {v : PV} (hv : Fresh v) : Fresh (LinkMeet.spin2 A v) :=
  fun p hp => by
    have h : (fun t => v (p.1, (t, p.2.2))) = 0 := funext fun t => hv (p.1, (t, p.2.2)) hp
    show (A *ᵥ fun t => v (p.1, (t, p.2.2))) p.2.1 = 0
    rw [h, Matrix.mulVec_zero, Pi.zero_apply]

/-- The meeting leaves fresh bits fresh. -/
theorem Fresh.meetAt (κ : ℝ) {v : PV} (hv : Fresh v) : Fresh (LinkMeet.meetAt κ v) := by
  have h := (hv.smul (Real.cos κ : ℂ)).add
    (((hv.spin2 Encounter.colour).spin1 Encounter.colour).smul (-(Complex.I * (Real.sin κ : ℂ))))
  rwa [neg_smul, ← sub_eq_add_neg] at h

/-- The second walker's read map leaves fresh bits fresh. -/
theorem Fresh.kraus2 (θ : ℝ) (b : Bool) {v : PV} (hv : Fresh v) : Fresh (FreshEncounter.kraus2 θ b v) := by
  cases b
  · exact hv.smul _
  · exact (hv.spin2 _).smul _

/-- Reading out the second walker's reader passes the first walker's read. -/
theorem reset2_readAt1 (θ : ℝ) (b : Bool) (v : PV) : reset2 b (readAt1 θ v) = readAt1 θ (reset2 b v) := by
  funext p
  obtain ⟨⟨s, r⟩, ⟨t, r'⟩⟩ := p
  cases r' <;>
    simp [reset2, readAt1, spin1, flip1, Matrix.mulVec, dotProduct, Fin.sum_univ_two]

/-- **On a fresh first reader the read's two outcomes are its two maps**, on the first walker. -/
theorem reset1_readAt1 (θ : ℝ) (b : Bool) (v : PV) (hv : Fresh v) : reset1 b (readAt1 θ v) = kraus1 θ b v := by
  have h : ∀ s q, v ((s, true), q) = 0 := fun s q => hv _ (Or.inl rfl)
  funext p
  obtain ⟨⟨s, r⟩, q⟩ := p
  cases r <;> cases b <;>
    simp [reset1, readAt1, kraus1, spin1, flip1, Matrix.mulVec, dotProduct, Fin.sum_univ_two, h]

/-- **On a fresh second reader the read's two outcomes are its two maps**, on the second walker. -/
theorem reset2_readAt2 (θ : ℝ) (b : Bool) (v : PV) (hv : Fresh v) : reset2 b (readAt2 θ v) = kraus2 θ b v := by
  have h : ∀ q s, v (q, (s, true)) = 0 := fun q s => hv _ (Or.inr rfl)
  funext p
  obtain ⟨q, ⟨s, r⟩⟩ := p
  cases r <;> cases b <;>
    simp [reset2, readAt2, kraus2, spin2, flip2, Matrix.mulVec, dotProduct, Fin.sum_univ_two, h]

/-- **THE BRANCHES ARE THE READ'S TWO MAPS ON EACH WALKER.** On fresh reader bits, the recorded encounter with both
    readers read out at `b₁` and `b₂` is the meeting where the two are near, then the second walker's map `b₂`, then the
    first walker's map `b₁`: `cos θ` at `false` and `-i sin θ A` at `true`. -/
theorem fresh_branch (near : Bool) (θ κ : ℝ) (b₁ b₂ : Bool) (v : PV) (hv : Fresh v) :
    reset1 b₁ (reset2 b₂ (encounterAt near θ κ v))
      = kraus1 θ b₁ (kraus2 θ b₂ (if near then meetAt κ v else v)) := by
  have hm : Fresh (if near then meetAt κ v else v) := by
    cases near
    · exact hv
    · exact hv.meetAt κ
  unfold encounterAt
  rw [reset2_readAt1, reset2_readAt2 θ b₂ _ hm, reset1_readAt1 θ b₁ _ (hm.kraus2 θ b₂)]

/-- **Every branch leaves both reader bits fresh.** -/
theorem reset_fresh (b₁ b₂ : Bool) (v : PV) : Fresh (reset1 b₁ (reset2 b₂ v)) := by
  rintro ⟨⟨s, r⟩, ⟨t, r'⟩⟩ hp
  cases r <;> cases r' <;> simp_all [reset1, reset2]

/-! ### A family that starts fresh stays fresh -/

section Stay

variable {G : Type} [AddCommGroup G] {ι : Type}

/-- Both reader bits fresh at every pair of sites and in every word. -/
def FreshField (Ψ : Site → Site → ι → PV) : Prop := ∀ x₁ x₂ w, Fresh (Ψ x₁ x₂ w)

/-- The first walker's hop leaves fresh bits fresh. -/
theorem freshField_hop1 (z : AddChar G ℂ) (q₁ : ι → ℤ) (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → ι → PV}
    (h : FreshField Ψ) :
    FreshField (pairLinkHop1 (wordSpin ι walker1) (wordCharge walker1 (number1 z) q₁) u a n Ψ) := fun _ _ _ =>
  (((h _ _ _).smul _).spin1 _).add (((h _ _ _).smul _).spin1 _)

/-- The second walker's hop leaves fresh bits fresh. -/
theorem freshField_hop2 (z : AddChar G ℂ) (q₂ : ι → ℤ) (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → ι → PV}
    (h : FreshField Ψ) :
    FreshField (pairLinkHop2 (wordSpin ι walker2) (wordCharge walker2 (number2 z) q₂) u a n Ψ) := fun _ _ _ =>
  (((h _ _ _).smul _).spin2 _).add (((h _ _ _).smul _).spin2 _)

/-- The channel's members are fresh, whatever it acts on. -/
theorem freshField_read (near : Site → Site → Bool) (θ κ : ℝ) (E : List (Site → Site → ι → PV)) :
    ∀ Φ ∈ pairEnsRead (freshEncounter near θ κ) E, FreshField Φ := by
  intro Φ hΦ x₁ x₂ w
  obtain ⟨Ψ, _, hΦ'⟩ := List.mem_flatMap.mp hΦ
  obtain ⟨K, hK, rfl⟩ := List.mem_map.mp hΦ'
  obtain ⟨b, _, rfl⟩ := List.mem_map.mp hK
  exact reset_fresh b.1 b.2 _

/-- **A family that starts fresh stays fresh** through any list of sub-steps. With `freshField_hop1` and
    `freshField_hop2` on the family before a sub-step, each read of the run is taken on fresh reader bits, where
    `fresh_branch` applies. -/
theorem freshField_run (z : AddChar G ℂ) (q₁ q₂ : ι → ℤ) (near : Site → Site → Bool) (θ κ : ℝ) (u : Links G) :
    ∀ (l : List SubStep) (E : List (Site → Site → ι → PV)), (∀ Ψ ∈ E, FreshField Ψ) →
      ∀ Φ ∈ pairEnsRun (wordSpin ι walker1) (wordSpin ι walker2) (wordCharge walker1 (number1 z) q₁)
        (wordCharge walker2 (number2 z) q₂) u (l.map fun s => (s, freshEncounter near θ κ)) E, FreshField Φ
  | [], _, hE => hE
  | _ :: l, _, _ => freshField_run z q₁ q₂ near θ κ u l _ (freshField_read near θ κ _)

end Stay

/-! ## C. The read's branches are the dilated read's -/

/-- **The read's `A` is `n·σ`** for the axis `n = (1,1,1)/√3`. -/
theorem colour_eq_pauli : Encounter.colour = ReadEdges.pauli (fun _ => (Real.sqrt 3)⁻¹) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [Encounter.colour, Encounter.pauli, ReadEdges.pauli] <;> ring

/-- The density matrix `v v†` of a two-component value. -/
def dens (v : EuclideanSpace ℂ (Fin 2)) : Matrix (Fin 2) (Fin 2) ℂ := Matrix.of fun i j => v i * star (v j)

/-- A number multiplies the density matrix by its squared size. -/
theorem dens_smul (z : ℂ) (v : EuclideanSpace ℂ (Fin 2)) : dens (z • v) = (z * star z) • dens v := by
  ext i j
  simp only [dens, Matrix.of_apply, Matrix.smul_apply, PiLp.smul_apply, smul_eq_mul, star_mul']
  ring

/-- A matrix on the value acts on both sides of its density matrix. -/
theorem dens_mulVec (A : Matrix (Fin 2) (Fin 2) ℂ) (v : EuclideanSpace ℂ (Fin 2)) :
    dens (Matrix.toEuclideanLin A v) = A * dens v * Aᴴ := by
  have h : ∀ i, Matrix.toEuclideanLin A v i = A i 0 * v 0 + A i 1 * v 1 := fun i => by
    show (A *ᵥ v.ofLp) i = _
    simp [Matrix.mulVec, dotProduct, Fin.sum_univ_two]
  ext i j
  simp only [dens, Matrix.of_apply, h, Matrix.mul_apply, Fin.sum_univ_two, Matrix.conjTranspose_apply, star_add,
    star_mul']
  ring

/-- **THE READ'S BRANCHES ARE THE DILATED READ'S.** The density matrices of the two maps of
    `InteractingCurrent.readBranches`, with `A = n·σ`, add to `Antiparticle.dilatedRead` of the value's density matrix:
    couple a fresh reader, turn by `exp(-i θ (n·σ) ⊗ σ_x)`, trace the reader. For every axis `n` and every angle. -/
theorem readBranches_dilatedRead (n : Vec) (θ : Site → ℝ) (x : Site) (v : EuclideanSpace ℂ (Fin 2)) :
    ((readBranches θ (Matrix.toEuclideanLin (ReadEdges.pauli n))).map fun K => dens (K x v)).sum
      = Antiparticle.dilatedRead n (θ x) (dens v) := by
  have hc : (Real.cos (θ x) : ℂ) * star (Real.cos (θ x) : ℂ) = ((Real.cos (θ x) ^ 2 : ℝ) : ℂ) := by
    rw [Complex.star_def, Complex.conj_ofReal, ← Complex.ofReal_mul, sq]
  have hs : -(Complex.I * (Real.sin (θ x) : ℂ)) * star (-(Complex.I * (Real.sin (θ x) : ℂ)))
      = ((Real.sin (θ x) ^ 2 : ℝ) : ℂ) := by
    rw [star_neg, star_mul', Complex.star_def, Complex.conj_I, Complex.conj_ofReal, sq, Complex.ofReal_mul]
    linear_combination -(Real.sin (θ x) : ℂ) * (Real.sin (θ x) : ℂ) * Complex.I_mul_I
  rw [Antiparticle.dilatedRead_eq_kraus]
  simp only [readBranches, List.map_cons, List.map_nil, List.sum_cons, List.sum_nil, add_zero]
  rw [dens_smul, dens_smul, dens_mulVec, Antiparticle.pauli_hermitian, hc, hs]

/-- The read's `A` on the two-component value, applied twice, is the identity. -/
theorem colour_involutive (v : EuclideanSpace ℂ (Fin 2)) :
    Matrix.toEuclideanLin Encounter.colour (Matrix.toEuclideanLin Encounter.colour v) = v := by
  ext i
  show (Encounter.colour *ᵥ (Encounter.colour *ᵥ v.ofLp)) i = v.ofLp i
  rw [Matrix.mulVec_mulVec, colour_sq, Matrix.one_mulVec]

/-- The read's `A` is self-adjoint for the inner product. -/
theorem colour_selfAdjoint (v w : EuclideanSpace ℂ (Fin 2)) :
    ⟪Matrix.toEuclideanLin Encounter.colour v, w⟫_ℂ = ⟪v, Matrix.toEuclideanLin Encounter.colour w⟫_ℂ :=
  Matrix.isSymmetric_toEuclideanLin_iff.mpr colour_hermitian v w

/-- **The read on colour's axis keeps the norm density in sum**, with no hypothesis left. -/
theorem colour_readBranches_keepsSum (θ : Site → ℝ) :
    KeepsSum normSq (readBranches θ (Matrix.toEuclideanLin Encounter.colour)) :=
  readBranches_keepsSum_normSq _ colour_involutive colour_selfAdjoint θ

end

end CIRISHolon.FreshEncounter
