/-
CIRISHolon.InteractingCurrent: the current of the interacting walk. The exact local conservation law through any
schedule of hops with a read after each, for a walker that carries its reader, for the read taken as a channel on the
walker, and for two walkers with their reads and a contact where they meet, in any field on the links.

`WalkCurrent` proves the walk's own step has an exact local conservation law with a current on the links, and that an
on-site read which keeps the density adds no source. This file takes the walk with its interactions.

THE OBJECTS are the library's: the density `f` that `Splits` over the spin rule, the current and its `divergence`, the
on-site read `onSite` with `Keeps` (`WalkCurrent`); the step in a field on the links `linkHop`, the charge's action, the
pair's hops, its on-site maps and the contact, `pairStep`, `pairRun` (`LinkField`); the spin rule on a field with one
component a label and the charge-weighted density, `wordSpin`, `wordDensity` (`WordCurrent`).

PROVED (no sorry, no new axiom, no native_decide):
  A. ANY SCHEDULE: hops with a read after each.
  * `stepRun_local_law`, `stepRun_total`        reads that keep the density add no source: the change at a site is minus
                                the sum of the hops' divergences, each on the field before its hop; the total is kept.
  * `linkStepRun_local_law`, `linkStepRun_total` the same in every field on the links.
  B. THE KEPT READER. The joint value is `Fin 2 → V`, one value of the walker for each state of its reader bit.
  * `splits_lift`, `divergence_lift`   the joint density splits; the joint current is the sum over the reader's states
                                of the walker's current.
  * `readerRead_keeps_normSq`, `readerRead_keeps_charge`, `readerRead_add`, `readerRead_zero`   the read
                                `exp(-i θ (A ⊗ σ_x))` keeps the joint norm density and the joint charge density, for
                                every charge that commutes with `A`; two reads on one reader are one read of the summed
                                angle.
  * `kept_reader_local_law_normSq`, `kept_reader_local_law_charge`, `kept_reader_total_normSq`,
    `kept_reader_total_charge`  THE LAW WITH ITS READER KEPT: a read after every hop, the angle free at every site and
                                at every hop.
  * `readerRead_fresh`          on a fresh reader the joint density is the sum over the read's two branches.
  C. THE READ AS A CHANNEL on the walker: a family of branches, whose density is the branches' sum.
  * `ensRead_density`, `ensHop_local_law`, `ensRun_local_law`, `ensRun_total`   a channel that keeps the density in sum
                                adds no source; no one branch is asked to keep it.
  * `readBranches_keepsSum_normSq`, `readBranches_keepsSum_charge`   the read's two branches are such a channel.
  * `fresh_reader_local_law_normSq`, `fresh_reader_local_law_charge`  THE LAW WITH A FRESH READER AFTER EVERY HOP.
  D. TWO WALKERS, THEIR READS AND THE CONTACT, in any field on the links.
  * `pairLinkHop1_law`, `pairLinkHop1_other`, `pairLinkHop2_law`, `pairLinkHop2_other`   each walker's hop obeys its own
                                law and leaves the other walker's density as it is at every site.
  * `pairOnSite_density1`, `pairOnSite_density2`, `contact_pairCharge`   the reads keep each density. A contact that
                                keeps only the sum of the two where they meet keeps the pair's charge density at every
                                site: it adds no source.
  * `pairStep_local_law`, `pairRun_local_law`, `pairRun_total`   THE PAIR'S LAW, for a step and for any list of steps,
                                and the pair's total.
  * `word_pair_local_law`, `word_pair_total`, `exchange_moves`   the densities weighted by the two walkers' word
                                charges, with the contact that exchanges the two words: it moves charge from one walker
                                to the other and the law holds.
  * `sixteen_pair`              every hypothesis met: two two-component walkers with the sixteen's charges.

WHAT THIS DOES NOT GIVE. The contact is any on-site map of the pair's value that keeps the densities, or their sum where
the two meet. The walk's own encounter, linear and keeping the inner product, is such a map for a charge's density
exactly when it commutes with the total charge, which `LinkField.KeepsPair` and `LinkMeet` state for the transformation and this
file does not prove of any one encounter: `EncounterCurrent` proves it of the recorded one. The pole of the current's
correlator is a run. Totals are for fields of finite support on `Z^3`, and so is the pair's local law, whose densities
are sums over the other walker's sites. In part D the reads are on-site maps of the pair's value: a reader that a walker
carries is in that value. The pair's law with each read taken as a channel, and the match of the read's two branches
with `Antiparticle.dilatedRead_eq_kraus`, are in `FreshEncounter` (`fresh_encounter_local_law`,
`readBranches_dilatedRead`).
-/
import CIRISHolon.WordCurrent

namespace CIRISHolon.InteractingCurrent

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField CIRISHolon.WordCurrent
open scoped InnerProductSpace

noncomputable section

/-! ## A. Any schedule: a read after every hop -/

section Schedule

variable {V : Type} [AddCommGroup V] {M : Type} [AddCommGroup M]

/-- A schedule run in time order: each sub-step's hop, then the read taken after it. The identity map is a read. -/
def stepRun (S : Spin V) : List (SubStep × (Site → V → V)) → (Site → V) → Site → V
  | [], ψ => ψ
  | (s, R) :: l, ψ => stepRun S l (onSite R (hop S s.axis (s.size : ℤ) ψ))

/-- The sum of a schedule's divergences: each hop's, on the field before that hop. -/
def stepDiv (S : Spin V) (f : V → M) : List (SubStep × (Site → V → V)) → (Site → V) → Site → M
  | [], _, _ => 0
  | (s, R) :: l, ψ, x =>
      divergence S f s.axis s.size ψ x + stepDiv S f l (onSite R (hop S s.axis (s.size : ℤ) ψ)) x

/-- With the identity for every read a schedule is the walk's own run. -/
theorem stepRun_id (S : Spin V) :
    ∀ (l : List SubStep) (ψ : Site → V), stepRun S (l.map fun s => (s, fun _ v => v)) ψ = run S l ψ
  | [], _ => rfl
  | s :: l, ψ => stepRun_id S l (hop S s.axis (s.size : ℤ) ψ)

/-- **The law for any schedule**: reads that keep the density add no source. The change at `x` is minus the sum of the
    hops' divergences, each on the field before its hop. -/
theorem stepRun_local_law (S : Spin V) (f : V → M) (hf : Splits S f) :
    ∀ (l : List (SubStep × (Site → V → V))), (∀ p ∈ l, Keeps f p.2) → ∀ (ψ : Site → V) (x : Site),
      f (stepRun S l ψ x) - f (ψ x) = -stepDiv S f l ψ x
  | [], _, ψ, x => by simp [stepRun, stepDiv]
  | (s, R) :: l, hl, ψ, x => by
    have h1 := stepRun_local_law S f hf l (fun p hp => hl p (List.mem_cons_of_mem _ hp))
      (onSite R (hop S s.axis (s.size : ℤ) ψ)) x
    have h2 := local_law S f hf s.axis s.size ψ x
    have h3 : f (onSite R (hop S s.axis (s.size : ℤ) ψ) x) = f (hop S s.axis (s.size : ℤ) ψ x) :=
      hl (s, R) List.mem_cons_self x _
    rw [stepRun, stepDiv, neg_add, ← h1, ← h2, h3]
    abel

/-- **Any schedule conserves the total** of a finitely supported field, when every read keeps the density and sends
    zero to zero. -/
theorem stepRun_total (S : Spin V) (f : V → M) (hf : Splits S f) :
    ∀ (l : List (SubStep × (Site → V → V))), (∀ p ∈ l, Keeps f p.2) → (∀ p ∈ l, ∀ x, p.2 x 0 = 0) →
      ∀ ψ : Site → V, (Function.support ψ).Finite → ∑ᶠ x, f (stepRun S l ψ x) = ∑ᶠ x, f (ψ x)
  | [], _, _, _, _ => rfl
  | (s, R) :: l, hl, h0, ψ, hψ => by
    have hh := finite_hop S s.axis (s.size : ℤ) ψ hψ
    rw [stepRun, stepRun_total S f hf l (fun p hp => hl p (List.mem_cons_of_mem _ hp))
      (fun p hp => h0 p (List.mem_cons_of_mem _ hp)) _ (finite_onSite R (h0 (s, R) List.mem_cons_self) _ hh),
      ← total_hop S f hf s.axis (s.size : ℤ) ψ hψ]
    exact finsum_congr fun x => hl (s, R) List.mem_cons_self x _

variable {G : Type} [AddCommGroup G]

/-- A schedule run in a field on the links: each sub-step's hop in the links, then its read. -/
def linkStepRun (S : Spin V) (c : Charge S G) (u : Links G) :
    List (SubStep × (Site → V → V)) → (Site → V) → Site → V
  | [], ψ => ψ
  | (s, R) :: l, ψ => linkStepRun S c u l (onSite R (linkHop S c u s.axis s.size ψ))

/-- The sum of a schedule's divergences in a field on the links: each hop's, on the field before that hop. -/
def linkStepDiv (S : Spin V) (c : Charge S G) (u : Links G) (f : V → M) :
    List (SubStep × (Site → V → V)) → (Site → V) → Site → M
  | [], _, _ => 0
  | (s, R) :: l, ψ, x =>
      divergence S f s.axis s.size ψ x + linkStepDiv S c u f l (onSite R (linkHop S c u s.axis s.size ψ)) x

/-- **The law for any schedule in any field on the links.** -/
theorem linkStepRun_local_law (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) :
    ∀ (l : List (SubStep × (Site → V → V))), (∀ p ∈ l, Keeps f p.2) → ∀ (ψ : Site → V) (x : Site),
      f (linkStepRun S c u l ψ x) - f (ψ x) = -linkStepDiv S c u f l ψ x
  | [], _, ψ, x => by simp [linkStepRun, linkStepDiv]
  | (s, R) :: l, hl, ψ, x => by
    have h1 := linkStepRun_local_law S c f hf hc u l (fun p hp => hl p (List.mem_cons_of_mem _ hp))
      (onSite R (linkHop S c u s.axis s.size ψ)) x
    have h2 := coupled_local_law S c f hf hc u s.axis s.size ψ x
    have h3 : f (onSite R (linkHop S c u s.axis s.size ψ) x) = f (linkHop S c u s.axis s.size ψ x) :=
      hl (s, R) List.mem_cons_self x _
    rw [linkStepRun, linkStepDiv, neg_add, ← h1, ← h2, h3]
    abel

/-- **Any schedule in any field on the links conserves the total.** -/
theorem linkStepRun_total (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) :
    ∀ (l : List (SubStep × (Site → V → V))), (∀ p ∈ l, Keeps f p.2) → (∀ p ∈ l, ∀ x, p.2 x 0 = 0) →
      ∀ ψ : Site → V, (Function.support ψ).Finite → ∑ᶠ x, f (linkStepRun S c u l ψ x) = ∑ᶠ x, f (ψ x)
  | [], _, _, _, _ => rfl
  | (s, R) :: l, hl, h0, ψ, hψ => by
    have hh := finite_linkHop S c u s.axis s.size ψ hψ
    rw [linkStepRun, linkStepRun_total S c f hf hc u l (fun p hp => hl p (List.mem_cons_of_mem _ hp))
      (fun p hp => h0 p (List.mem_cons_of_mem _ hp)) _ (finite_onSite R (h0 (s, R) List.mem_cons_self) _ hh),
      ← total_linkHop S c f hf hc u s.axis s.size ψ hψ]
    exact finsum_congr fun x => hl (s, R) List.mem_cons_self x _

end Schedule

/-! ## B. The walker that carries its reader -/

section Lift

variable {V : Type} [AddCommGroup V] {M : Type} [AddCommGroup M]

/-- The spin rule on the joint value of a walker and its reader: one value of the walker for each state of the reader,
    each moved by the walker's own rule. It is `WordCurrent.wordSpin`, with the reader's states for labels. -/
abbrev liftSpin (ι : Type) (S : Spin V) : Spin (ι → V) := wordSpin ι S

variable {ι : Type} [Fintype ι]

/-- The joint density: the walker's density summed over the reader's states. -/
def liftDensity (f : V → M) (w : ι → V) : M := ∑ b, f (w b)

/-- **The joint density splits** over the joint spin rule. -/
theorem splits_lift (S : Spin V) (f : V → M) (hf : Splits S f) : Splits (liftSpin ι S) (liftDensity f) := by
  intro a v w
  show ∑ b, f (S.up a (v b) + S.dn a (w b)) = ∑ b, f (S.up a (v b)) + ∑ b, f (S.dn a (w b))
  rw [← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl fun b _ => hf a _ _

/-- The joint current is the sum over the reader's states of the walker's current. -/
theorem current_lift (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (Ψ : Site → ι → V) (x : Site) :
    current (liftSpin ι S) (liftDensity f) a n Ψ x = ∑ b, current S f a n (fun y => Ψ y b) x := by
  unfold current
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [Finset.sum_sub_distrib]
  rfl

/-- **The joint divergence is the sum over the reader's states of the walker's divergence.** -/
theorem divergence_lift (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (Ψ : Site → ι → V) (x : Site) :
    divergence (liftSpin ι S) (liftDensity f) a n Ψ x = ∑ b, divergence S f a n (fun y => Ψ y b) x := by
  unfold divergence
  rw [current_lift, current_lift, Finset.sum_sub_distrib]

end Lift

section Reader

variable {V : Type} [NormedAddCommGroup V] [InnerProductSpace ℂ V]

/-- **The read on the walker's own reader bit**, `exp(-i θ (A ⊗ σ_x))` when `A` squares to one: the value at the
    reader's state `b` keeps `cos θ` of itself and takes `-i sin θ` of `A` on the value at the other state. -/
def readerRead (θ : ℝ) (A : V →ₗ[ℂ] V) (w : Fin 2 → V) : Fin 2 → V :=
  fun b => (Real.cos θ : ℂ) • w b - (Complex.I * (Real.sin θ : ℂ)) • A (w (b + 1))

theorem readerRead_map_zero (θ : ℝ) (A : V →ₗ[ℂ] V) : readerRead θ A 0 = 0 := by
  funext b
  simp [readerRead]

/-- **The read at angle zero is the identity.** -/
theorem readerRead_zero (A : V →ₗ[ℂ] V) (w : Fin 2 → V) : readerRead 0 A w = w := by
  funext b
  simp [readerRead]

/-- **Two reads on one reader are one read of the summed angle.** -/
theorem readerRead_add (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v) (θ θ' : ℝ) (w : Fin 2 → V) :
    readerRead θ A (readerRead θ' A w) = readerRead (θ + θ') A w := by
  funext b
  have hb : b + 1 + 1 = b := by fin_cases b <;> rfl
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  simp only [readerRead, map_sub, map_smul, hA2, hb, Real.cos_add, Real.sin_add, Complex.ofReal_sub,
    Complex.ofReal_add, Complex.ofReal_mul]
  match_scalars
  · linear_combination Complex.sin θ * Complex.sin θ' * hI
  · ring

/-- **The read keeps the joint charge density**, for every charge `Q` that passes complex numbers and commutes with
    `A`. -/
theorem readerRead_keeps_charge (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (Q : V →+ V) (hQs : ∀ (c : ℂ) v, Q (c • v) = c • Q v)
    (hQA : ∀ v, A (Q v) = Q (A v)) (θ : ℝ) (w : Fin 2 → V) :
    liftDensity (chargeDensity (𝕜 := ℂ) Q) (readerRead θ A w) = liftDensity (chargeDensity (𝕜 := ℂ) Q) w := by
  have hI : Complex.I * Complex.I = -1 := Complex.I_mul_I
  have hcs : (Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2 = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  have key : ∀ v u : V, ⟪(Real.cos θ : ℂ) • v - (Complex.I * (Real.sin θ : ℂ)) • A u,
      Q ((Real.cos θ : ℂ) • v - (Complex.I * (Real.sin θ : ℂ)) • A u)⟫_ℂ
      = (Real.cos θ : ℂ) ^ 2 * ⟪v, Q v⟫_ℂ + (Real.sin θ : ℂ) ^ 2 * ⟪u, Q u⟫_ℂ
        + Complex.I * (Real.sin θ : ℂ) * (Real.cos θ : ℂ) * (⟪u, A (Q v)⟫_ℂ - ⟪v, A (Q u)⟫_ℂ) := by
    intro v u
    have h1 : ⟪A u, Q (A u)⟫_ℂ = ⟪u, Q u⟫_ℂ := by rw [hAsa, hQA, hA2]
    have h2 : ⟪A u, Q v⟫_ℂ = ⟪u, A (Q v)⟫_ℂ := hAsa u (Q v)
    have h3 : ⟪v, Q (A u)⟫_ℂ = ⟪v, A (Q u)⟫_ℂ := by rw [hQA]
    simp only [map_sub, hQs, inner_sub_left, inner_sub_right, inner_smul_left, inner_smul_right, h1, h2, h3,
      map_mul, Complex.conj_I, Complex.conj_ofReal]
    linear_combination -(Real.sin θ : ℂ) ^ 2 * ⟪u, Q u⟫_ℂ * hI
  simp only [liftDensity, chargeDensity, readerRead, Fin.sum_univ_two, key]
  have e : (1 : Fin 2) + 1 = 0 := rfl
  rw [zero_add, e]
  linear_combination (⟪w 0, Q (w 0)⟫_ℂ + ⟪w 1, Q (w 1)⟫_ℂ) * hcs

/-- The charge that counts everything has the norm density. -/
theorem chargeDensity_id (v : V) : chargeDensity (𝕜 := ℂ) (AddMonoidHom.id V) v = ((normSq v : ℝ) : ℂ) := by
  have h := inner_self_eq_norm_sq_to_K (𝕜 := ℂ) v
  simp only [chargeDensity, normSq, AddMonoidHom.id_apply]
  rw [h]
  push_cast
  rfl

/-- **The read keeps the joint norm density.** -/
theorem readerRead_keeps_normSq (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (θ : ℝ) (w : Fin 2 → V) :
    liftDensity normSq (readerRead θ A w) = liftDensity normSq w := by
  have h := readerRead_keeps_charge A hA2 hAsa (AddMonoidHom.id V) (fun _ _ => rfl) (fun _ => rfl) θ w
  simp only [liftDensity, chargeDensity_id] at h
  exact_mod_cast h

/-- The schedule of a walker whose reader is read after every hop: the read of angle `θ x` at the site `x`. -/
def readerSchedule (A : V →ₗ[ℂ] V) (l : List (SubStep × (Site → ℝ))) :
    List (SubStep × (Site → (Fin 2 → V) → (Fin 2 → V))) :=
  l.map fun p => (p.1, fun x => readerRead (p.2 x) A)

/-- The sum of the divergences of a walk that carries its reader: at each hop, the walker's own divergence summed over
    the reader's states, on the joint field before that hop. -/
def keptDiv {M : Type} [AddCommGroup M] (S : Spin V) (A : V →ₗ[ℂ] V) (f : V → M) :
    List (SubStep × (Site → ℝ)) → (Site → Fin 2 → V) → Site → M
  | [], _, _ => 0
  | (s, θ) :: l, Ψ, x => ∑ b, divergence S f s.axis s.size (fun y => Ψ y b) x
      + keptDiv S A f l (onSite (fun z => readerRead (θ z) A) (hop (liftSpin (Fin 2) S) s.axis (s.size : ℤ) Ψ)) x

theorem stepDiv_readerSchedule {M : Type} [AddCommGroup M] (S : Spin V) (A : V →ₗ[ℂ] V) (f : V → M) :
    ∀ (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → V) (x : Site),
      stepDiv (liftSpin (Fin 2) S) (liftDensity f) (readerSchedule A l) Ψ x = keptDiv S A f l Ψ x
  | [], _, _ => rfl
  | (s, θ) :: l, Ψ, x => by
    rw [keptDiv, ← stepDiv_readerSchedule S A f l, ← divergence_lift]
    rfl

/-- The law with the reader kept, for any density the read keeps. -/
theorem kept_reader_law {M : Type} [AddCommGroup M] (S : Spin V) (A : V →ₗ[ℂ] V) (f : V → M) (hf : Splits S f)
    (hR : ∀ (θ : ℝ) (w : Fin 2 → V), liftDensity f (readerRead θ A w) = liftDensity f w)
    (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → V) (x : Site) :
    liftDensity f (stepRun (liftSpin (Fin 2) S) (readerSchedule A l) Ψ x) - liftDensity f (Ψ x)
      = -keptDiv S A f l Ψ x := by
  rw [← stepDiv_readerSchedule]
  refine stepRun_local_law _ _ (splits_lift S f hf) _ (fun p hp => ?_) Ψ x
  obtain ⟨q, _, rfl⟩ := List.mem_map.mp hp
  exact fun y w => hR (q.2 y) w

/-- The total with the reader kept, for any density the read keeps. -/
theorem kept_reader_tot {M : Type} [AddCommGroup M] (S : Spin V) (A : V →ₗ[ℂ] V) (f : V → M) (hf : Splits S f)
    (hR : ∀ (θ : ℝ) (w : Fin 2 → V), liftDensity f (readerRead θ A w) = liftDensity f w)
    (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → V) (hΨ : (Function.support Ψ).Finite) :
    ∑ᶠ x, liftDensity f (stepRun (liftSpin (Fin 2) S) (readerSchedule A l) Ψ x) = ∑ᶠ x, liftDensity f (Ψ x) := by
  refine stepRun_total _ _ (splits_lift S f hf) _ (fun p hp => ?_) (fun p hp y => ?_) Ψ hΨ
  · obtain ⟨q, _, rfl⟩ := List.mem_map.mp hp
    exact fun y w => hR (q.2 y) w
  · obtain ⟨q, _, rfl⟩ := List.mem_map.mp hp
    exact readerRead_map_zero (q.2 y) A

/-- **The law of the walker that carries its reader, for the norm density.** A read after every hop, on one reader never
    traced, the angle free at every site and at every hop: the change of `Σ_b |Ψ_b(x)|^2` is minus the sum over the
    hops of the walker's divergence summed over the reader's states. -/
theorem kept_reader_local_law_normSq (S : Spin V) (hS : Orth (𝕜 := ℂ) S) (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → V) (x : Site) :
    liftDensity normSq (stepRun (liftSpin (Fin 2) S) (readerSchedule A l) Ψ x) - liftDensity normSq (Ψ x)
      = -keptDiv S A normSq l Ψ x :=
  kept_reader_law S A normSq (splits_normSq S hS) (readerRead_keeps_normSq A hA2 hAsa) l Ψ x

/-- **The law of the walker that carries its reader, for every charge** that commutes with the spin rule and with the
    read's `A`. -/
theorem kept_reader_local_law_charge (S : Spin V) (hS : Orth (𝕜 := ℂ) S) (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (Q : V →+ V) (hQ : Commutes S Q)
    (hQs : ∀ (c : ℂ) v, Q (c • v) = c • Q v) (hQA : ∀ v, A (Q v) = Q (A v))
    (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → V) (x : Site) :
    liftDensity (chargeDensity (𝕜 := ℂ) Q) (stepRun (liftSpin (Fin 2) S) (readerSchedule A l) Ψ x)
        - liftDensity (chargeDensity (𝕜 := ℂ) Q) (Ψ x)
      = -keptDiv S A (chargeDensity (𝕜 := ℂ) Q) l Ψ x :=
  kept_reader_law S A _ (splits_charge S hS Q hQ) (readerRead_keeps_charge A hA2 hAsa Q hQs hQA) l Ψ x

/-- **The total norm of the walker that carries its reader is conserved.** -/
theorem kept_reader_total_normSq (S : Spin V) (hS : Orth (𝕜 := ℂ) S) (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → V)
    (hΨ : (Function.support Ψ).Finite) :
    ∑ᶠ x, liftDensity normSq (stepRun (liftSpin (Fin 2) S) (readerSchedule A l) Ψ x)
      = ∑ᶠ x, liftDensity normSq (Ψ x) :=
  kept_reader_tot S A normSq (splits_normSq S hS) (readerRead_keeps_normSq A hA2 hAsa) l Ψ hΨ

/-- **The total charge of the walker that carries its reader is conserved.** -/
theorem kept_reader_total_charge (S : Spin V) (hS : Orth (𝕜 := ℂ) S) (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (Q : V →+ V) (hQ : Commutes S Q)
    (hQs : ∀ (c : ℂ) v, Q (c • v) = c • Q v) (hQA : ∀ v, A (Q v) = Q (A v))
    (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → V) (hΨ : (Function.support Ψ).Finite) :
    ∑ᶠ x, liftDensity (chargeDensity (𝕜 := ℂ) Q) (stepRun (liftSpin (Fin 2) S) (readerSchedule A l) Ψ x)
      = ∑ᶠ x, liftDensity (chargeDensity (𝕜 := ℂ) Q) (Ψ x) :=
  kept_reader_tot S A _ (splits_charge S hS Q hQ) (readerRead_keeps_charge A hA2 hAsa Q hQs hQA) l Ψ hΨ

/-- **A fresh reader gives the channel's two branches**: with the reader at its state `0` before the read, the joint
    density after the read is the density of `cos θ · v` plus that of `-i sin θ · A v`. -/
theorem readerRead_fresh {M : Type} [AddCommGroup M] (f : V → M) (θ : ℝ) (A : V →ₗ[ℂ] V) (v : V) :
    liftDensity f (readerRead θ A (fun b => if b = 0 then v else 0))
      = f ((Real.cos θ : ℂ) • v) + f (-(Complex.I * (Real.sin θ : ℂ)) • A v) := by
  have e : (1 : Fin 2) + 1 = 0 := rfl
  have e1 : (1 : Fin 2) ≠ 0 := by decide
  simp only [liftDensity, Fin.sum_univ_two, readerRead, zero_add, e, ite_true, ite_eq_right e1, map_zero, smul_zero,
    sub_zero, zero_sub, neg_smul]

/-- The swap of the two components of `C^2`. -/
def swapMap : EuclideanSpace ℂ (Fin 2) →ₗ[ℂ] EuclideanSpace ℂ (Fin 2) where
  toFun := fun v => EuclideanSpace.single 0 (v 1) + EuclideanSpace.single 1 (v 0)
  map_add' := fun v w => by ext i; fin_cases i <;> simp
  map_smul' := fun c v => by ext i; fin_cases i <;> simp

/-- **The read's hypotheses are met** by a map that is not the identity: the swap squares to one and passes across the
    inner product. -/
theorem swapMap_meets : (∀ v, swapMap (swapMap v) = v) ∧ (∀ v w, ⟪swapMap v, w⟫_ℂ = ⟪v, swapMap w⟫_ℂ) ∧
    swapMap ≠ LinearMap.id := by
  refine ⟨fun v => ?_, fun v w => ?_, fun h => ?_⟩
  · ext i; fin_cases i <;> simp [swapMap]
  · simp [swapMap, PiLp.inner_apply, Fin.sum_univ_two, add_comm]
  · have h' := congrArg (fun v : EuclideanSpace ℂ (Fin 2) => v 1)
      (LinearMap.congr_fun h (EuclideanSpace.single 0 (1 : ℂ)))
    simp [swapMap] at h'

/-- **The law on the two-component walk with its reader kept**, the read being the swap's. -/
theorem twoComp_kept_reader (l : List (SubStep × (Site → ℝ))) (Ψ : Site → Fin 2 → EuclideanSpace ℂ (Fin 2))
    (x : Site) :
    liftDensity normSq (stepRun (liftSpin (Fin 2) twoComp) (readerSchedule swapMap l) Ψ x) - liftDensity normSq (Ψ x)
      = -keptDiv twoComp swapMap normSq l Ψ x :=
  kept_reader_local_law_normSq twoComp orth_twoComp swapMap swapMap_meets.1 swapMap_meets.2.1 l Ψ x

end Reader

/-! ## C. The read as a channel on the walker: branches -/

section Channel

variable {V : Type} {M : Type} [AddCommGroup M]

/-- The density of a family of branches: the sum of the branches' densities. -/
def ensDensity (f : V → M) (E : List (Site → V)) (x : Site) : M := (E.map fun ψ => f (ψ x)).sum

/-- A channel, a list of on-site maps: every branch goes to one branch for each map of the list. -/
def ensRead (Ks : List (Site → V → V)) (E : List (Site → V)) : List (Site → V) :=
  E.flatMap fun ψ => Ks.map fun K => onSite K ψ

/-- A channel keeps a density in sum: the densities of a value's branches add to the value's own. -/
def KeepsSum (f : V → M) (Ks : List (Site → V → V)) : Prop := ∀ x v, (Ks.map fun K => f (K x v)).sum = f v

/-- **A channel that keeps the density in sum keeps the family's density at every site.** -/
theorem ensRead_density (f : V → M) (Ks : List (Site → V → V)) (hK : KeepsSum f Ks) (x : Site) :
    ∀ E : List (Site → V), ensDensity f (ensRead Ks E) x = ensDensity f E x
  | [] => rfl
  | ψ :: E => by
    have ih := ensRead_density f Ks hK x E
    have h : ((Ks.map fun K => onSite K ψ).map fun φ => f (φ x)).sum = f (ψ x) := by
      rw [List.map_map]
      exact hK x (ψ x)
    simp only [ensDensity, ensRead, List.flatMap_cons, List.map_append, List.sum_append, List.map_cons,
      List.sum_cons] at ih ⊢
    rw [ih, h]

variable [AddCommGroup V]

/-- Every branch hops. -/
def ensHop (S : Spin V) (a : Axis) (n : ℕ) (E : List (Site → V)) : List (Site → V) := E.map (hop S a (n : ℤ))

/-- **The law of a family's hop**: the change of its density is minus the sum of the branches' divergences. -/
theorem ensHop_local_law (S : Spin V) (f : V → M) (hf : Splits S f) (a : Axis) (n : ℕ) (x : Site) :
    ∀ E : List (Site → V), ensDensity f (ensHop S a n E) x - ensDensity f E x
      = -(E.map fun ψ => divergence S f a n ψ x).sum
  | [] => by simp [ensDensity, ensHop]
  | ψ :: E => by
    have ih := ensHop_local_law S f hf a n x E
    have h := local_law S f hf a n ψ x
    simp only [ensDensity, ensHop, List.map_cons, List.sum_cons] at ih ⊢
    rw [neg_add, ← h, ← ih]
    abel

/-- A schedule of hops with a channel after each, run in time order. -/
def ensRun (S : Spin V) : List (SubStep × List (Site → V → V)) → List (Site → V) → List (Site → V)
  | [], E => E
  | (s, Ks) :: l, E => ensRun S l (ensRead Ks (ensHop S s.axis s.size E))

/-- The sum of such a schedule's divergences: at each hop, the branches' sum, on the family before that hop. -/
def ensDiv (S : Spin V) (f : V → M) : List (SubStep × List (Site → V → V)) → List (Site → V) → Site → M
  | [], _, _ => 0
  | (s, Ks) :: l, E, x =>
      (E.map fun ψ => divergence S f s.axis s.size ψ x).sum + ensDiv S f l (ensRead Ks (ensHop S s.axis s.size E)) x

/-- **The law for any schedule of hops and channels**: channels that keep the density in sum add no source. -/
theorem ensRun_local_law (S : Spin V) (f : V → M) (hf : Splits S f) :
    ∀ (l : List (SubStep × List (Site → V → V))), (∀ p ∈ l, KeepsSum f p.2) →
      ∀ (E : List (Site → V)) (x : Site),
        ensDensity f (ensRun S l E) x - ensDensity f E x = -ensDiv S f l E x
  | [], _, E, x => by simp [ensRun, ensDiv]
  | (s, Ks) :: l, hl, E, x => by
    have h1 := ensRun_local_law S f hf l (fun p hp => hl p (List.mem_cons_of_mem _ hp))
      (ensRead Ks (ensHop S s.axis s.size E)) x
    have h2 := ensHop_local_law S f hf s.axis s.size x E
    have h3 := ensRead_density f Ks (hl (s, Ks) List.mem_cons_self) x (ensHop S s.axis s.size E)
    rw [ensRun, ensDiv, neg_add, ← h1, ← h2, h3]
    abel

/-- The density of a family of finitely supported branches has finite support. -/
theorem finite_ensDensity (f : V → M) (f0 : f 0 = 0) :
    ∀ E : List (Site → V), (∀ ψ ∈ E, (Function.support ψ).Finite) → (Function.support (ensDensity f E)).Finite
  | [], _ => by
    have h : ensDensity f ([] : List (Site → V)) = 0 := rfl
    rw [h, Function.support_zero]
    exact Set.finite_empty
  | ψ :: E, h => by
    have h1 := h ψ List.mem_cons_self
    have h2 := finite_ensDensity f f0 E fun φ hφ => h φ (List.mem_cons_of_mem _ hφ)
    refine (h1.union h2).subset fun x hx => ?_
    by_contra hc
    simp only [Set.mem_union, Function.mem_support, not_or, not_not] at hc
    apply hx
    show f (ψ x) + ensDensity f E x = 0
    rw [hc.1, hc.2, f0, add_zero]

/-- The total of a family of finitely supported branches is the sum of the branches' totals. -/
theorem ensDensity_total (f : V → M) (f0 : f 0 = 0) :
    ∀ E : List (Site → V), (∀ ψ ∈ E, (Function.support ψ).Finite) →
      ∑ᶠ x, ensDensity f E x = (E.map fun ψ => ∑ᶠ x, f (ψ x)).sum
  | [], _ => by simp [ensDensity]
  | ψ :: E, h => by
    have h1 : (Function.support fun x => f (ψ x)).Finite :=
      (h ψ List.mem_cons_self).subset fun x hx h0 => hx (by
        show f (ψ x) = 0
        rw [show ψ x = 0 from h0, f0])
    have hE : ∀ φ ∈ E, (Function.support φ).Finite := fun φ hφ => h φ (List.mem_cons_of_mem _ hφ)
    rw [List.map_cons, List.sum_cons, ← ensDensity_total f f0 E hE]
    exact finsum_add_distrib h1 (finite_ensDensity f f0 E hE)

/-- **Any schedule of hops and channels conserves the total** of a family of finitely supported branches, when every
    channel keeps the density in sum and each of its maps sends zero to zero. -/
theorem ensRun_total (S : Spin V) (f : V → M) (hf : Splits S f) :
    ∀ (l : List (SubStep × List (Site → V → V))), (∀ p ∈ l, KeepsSum f p.2) →
      (∀ p ∈ l, ∀ K ∈ p.2, ∀ x, K x 0 = 0) → ∀ E : List (Site → V), (∀ ψ ∈ E, (Function.support ψ).Finite) →
        ∑ᶠ x, ensDensity f (ensRun S l E) x = ∑ᶠ x, ensDensity f E x
  | [], _, _, _, _ => rfl
  | (s, Ks) :: l, hl, h0, E, hE => by
    have f0 := density_zero S f hf
    have hH : ∀ φ ∈ ensHop S s.axis s.size E, (Function.support φ).Finite := by
      intro φ hφ
      obtain ⟨ψ, hψ, rfl⟩ := List.mem_map.mp hφ
      exact finite_hop S s.axis _ ψ (hE ψ hψ)
    have hR : ∀ φ ∈ ensRead Ks (ensHop S s.axis s.size E), (Function.support φ).Finite := by
      intro φ hφ
      obtain ⟨ψ, hψ, hφ'⟩ := List.mem_flatMap.mp hφ
      obtain ⟨K, hK, rfl⟩ := List.mem_map.mp hφ'
      exact finite_onSite K (h0 (s, Ks) List.mem_cons_self K hK) ψ (hH ψ hψ)
    rw [ensRun, ensRun_total S f hf l (fun p hp => hl p (List.mem_cons_of_mem _ hp))
      (fun p hp => h0 p (List.mem_cons_of_mem _ hp)) _ hR,
      finsum_congr fun x => ensRead_density f Ks (hl (s, Ks) List.mem_cons_self) x _,
      ensDensity_total f f0 _ hH, ensDensity_total f f0 E hE, ensHop, List.map_map]
    exact congrArg List.sum (List.map_congr_left fun ψ hψ => total_hop S f hf s.axis _ ψ (hE ψ hψ))

end Channel

section ReadChannel

variable {V : Type} [NormedAddCommGroup V] [InnerProductSpace ℂ V]

/-- **The read's two branches on the walker**, once its fresh reader is traced: `cos θ` of the value, and `-i sin θ` of
    `A` on it, the angle free at every site. They are the two terms of `Antiparticle.dilatedRead_eq_kraus`,
    `cos² θ · ρ + sin² θ · (n·σ) ρ (n·σ)` with `A = n·σ`: on `ρ = v v†` the first is the first branch's density matrix
    and the second the second's. -/
def readBranches (θ : Site → ℝ) (A : V →ₗ[ℂ] V) : List (Site → V → V) :=
  [fun x v => (Real.cos (θ x) : ℂ) • v, fun x v => -(Complex.I * (Real.sin (θ x) : ℂ)) • A v]

/-- The two branches' densities add to the joint density after a read on a fresh reader. -/
theorem readBranches_sum {M : Type} [AddCommGroup M] (f : V → M) (θ : Site → ℝ) (A : V →ₗ[ℂ] V) (x : Site) (v : V) :
    ((readBranches θ A).map fun K => f (K x v)).sum
      = liftDensity f (readerRead (θ x) A (fun b => if b = 0 then v else 0)) := by
  rw [readerRead_fresh]
  simp [readBranches]

omit [InnerProductSpace ℂ V] in
/-- The joint density of a fresh reader before its read is the walker's own. -/
theorem liftDensity_fresh {M : Type} [AddCommGroup M] (f : V → M) (f0 : f 0 = 0) (v : V) :
    liftDensity f (fun b : Fin 2 => if b = 0 then v else 0) = f v := by
  have e1 : (1 : Fin 2) ≠ 0 := by decide
  simp only [liftDensity, Fin.sum_univ_two, ite_true, ite_eq_right e1, f0, add_zero]

/-- **The read as a channel keeps the norm density in sum.** The two maps are the two terms of
    `Antiparticle.dilatedRead_eq_kraus`. -/
theorem readBranches_keepsSum_normSq (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (θ : Site → ℝ) : KeepsSum normSq (readBranches θ A) := by
  intro x v
  rw [readBranches_sum, readerRead_keeps_normSq A hA2 hAsa, liftDensity_fresh _ (by simp [normSq])]

/-- **The read as a channel keeps in sum the density of every charge** that passes complex numbers and commutes with
    `A`. The two maps are the two terms of `Antiparticle.dilatedRead_eq_kraus`. -/
theorem readBranches_keepsSum_charge (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (Q : V →+ V) (hQs : ∀ (c : ℂ) v, Q (c • v) = c • Q v)
    (hQA : ∀ v, A (Q v) = Q (A v)) (θ : Site → ℝ) :
    KeepsSum (chargeDensity (𝕜 := ℂ) Q) (readBranches θ A) := by
  intro x v
  rw [readBranches_sum, readerRead_keeps_charge A hA2 hAsa Q hQs hQA, liftDensity_fresh _ (by simp [chargeDensity])]

/-- The schedule of a walk read by a fresh reader after every hop, each reader traced. -/
def freshSchedule (A : V →ₗ[ℂ] V) (l : List (SubStep × (Site → ℝ))) : List (SubStep × List (Site → V → V)) :=
  l.map fun p => (p.1, readBranches p.2 A)

/-- **The law with a fresh reader after every hop, for the norm density**, each reader traced, from any family of
    branches. -/
theorem fresh_reader_local_law_normSq (S : Spin V) (hS : Orth (𝕜 := ℂ) S) (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (l : List (SubStep × (Site → ℝ))) (E : List (Site → V)) (x : Site) :
    ensDensity normSq (ensRun S (freshSchedule A l) E) x - ensDensity normSq E x
      = -ensDiv S normSq (freshSchedule A l) E x := by
  refine ensRun_local_law S _ (splits_normSq S hS) _ (fun p hp => ?_) E x
  obtain ⟨q, _, rfl⟩ := List.mem_map.mp hp
  exact readBranches_keepsSum_normSq A hA2 hAsa q.2

/-- **The law with a fresh reader after every hop, for every charge** that commutes with the spin rule and with the
    read's `A`. -/
theorem fresh_reader_local_law_charge (S : Spin V) (hS : Orth (𝕜 := ℂ) S) (A : V →ₗ[ℂ] V) (hA2 : ∀ v, A (A v) = v)
    (hAsa : ∀ v w, ⟪A v, w⟫_ℂ = ⟪v, A w⟫_ℂ) (Q : V →+ V) (hQ : Commutes S Q)
    (hQs : ∀ (c : ℂ) v, Q (c • v) = c • Q v) (hQA : ∀ v, A (Q v) = Q (A v))
    (l : List (SubStep × (Site → ℝ))) (E : List (Site → V)) (x : Site) :
    ensDensity (chargeDensity (𝕜 := ℂ) Q) (ensRun S (freshSchedule A l) E) x
        - ensDensity (chargeDensity (𝕜 := ℂ) Q) E x
      = -ensDiv S (chargeDensity (𝕜 := ℂ) Q) (freshSchedule A l) E x := by
  refine ensRun_local_law S _ (splits_charge S hS Q hQ) _ (fun p hp => ?_) E x
  obtain ⟨q, _, rfl⟩ := List.mem_map.mp hp
  exact readBranches_keepsSum_charge A hA2 hAsa Q hQs hQA q.2

end ReadChannel

/-! ## D. Two walkers, their reads and the contact, in any field on the links -/

section Pair

variable {V : Type} {M : Type} [AddCommGroup M]

/-- The first walker's density at `x`: the density `f` of the pair's value summed over the second walker's sites. -/
def pairDensity1 (f : V → M) (Ψ : Site → Site → V) (x : Site) : M := ∑ᶠ y, f (Ψ x y)

/-- The second walker's density at `y`: summed over the first walker's sites. -/
def pairDensity2 (f : V → M) (Ψ : Site → Site → V) (y : Site) : M := ∑ᶠ x, f (Ψ x y)

/-- The pair's charge density at `x`: the first walker's there plus the second's there. -/
def pairCharge (f₁ f₂ : V → M) (Ψ : Site → Site → V) (x : Site) : M := pairDensity1 f₁ Ψ x + pairDensity2 f₂ Ψ x

/-- What the reads and the contact are asked to keep: each walker's density where the two are apart, and the sum of the
    two where they share a site. Reads that keep each density are of this kind (`pairKeeps_reads`), a contact that keeps
    the sum is (`pairKeeps_contact`), and so is one after the other (`pairKeeps_comp`). -/
def PairKeeps (f₁ f₂ : V → M) (K : Site → Site → V → V) : Prop :=
  (∀ x₁ x₂ v, x₁ ≠ x₂ → f₁ (K x₁ x₂ v) = f₁ v ∧ f₂ (K x₁ x₂ v) = f₂ v) ∧
    ∀ x v, f₁ (K x x v) + f₂ (K x x v) = f₁ v + f₂ v

theorem pairKeeps_reads (f₁ f₂ : V → M) (K : Site → Site → V → V) (h₁ : ∀ x₁ x₂ v, f₁ (K x₁ x₂ v) = f₁ v)
    (h₂ : ∀ x₁ x₂ v, f₂ (K x₁ x₂ v) = f₂ v) : PairKeeps f₁ f₂ K :=
  ⟨fun x₁ x₂ v _ => ⟨h₁ x₁ x₂ v, h₂ x₁ x₂ v⟩, fun x v => by rw [h₁, h₂]⟩

theorem pairKeeps_contact (f₁ f₂ : V → M) (K₀ : V → V) (h : ∀ v, f₁ (K₀ v) + f₂ (K₀ v) = f₁ v + f₂ v) :
    PairKeeps f₁ f₂ (contactMap K₀) := by
  refine ⟨fun x₁ x₂ v hx => ?_, fun x v => ?_⟩
  · have e : contactMap K₀ x₁ x₂ v = v := ite_eq_right hx
    rw [e]
    exact ⟨rfl, rfl⟩
  · have e : contactMap K₀ x x v = K₀ v := ite_eq_left rfl
    rw [e]
    exact h v

theorem pairKeeps_comp (f₁ f₂ : V → M) (K K' : Site → Site → V → V) (hK : PairKeeps f₁ f₂ K)
    (hK' : PairKeeps f₁ f₂ K') : PairKeeps f₁ f₂ (fun x₁ x₂ v => K' x₁ x₂ (K x₁ x₂ v)) :=
  ⟨fun x₁ x₂ v hx => ⟨((hK'.1 x₁ x₂ _ hx).1).trans (hK.1 x₁ x₂ v hx).1,
      ((hK'.1 x₁ x₂ _ hx).2).trans (hK.1 x₁ x₂ v hx).2⟩,
    fun x v => (hK'.2 x _).trans (hK.2 x v)⟩

/-- **The reads keep the first walker's density** at every site, when they keep `f`. -/
theorem pairOnSite_density1 (f : V → M) (K : Site → Site → V → V) (hK : ∀ x₁ x₂ v, f (K x₁ x₂ v) = f v)
    (Ψ : Site → Site → V) (x : Site) : pairDensity1 f (pairOnSite K Ψ) x = pairDensity1 f Ψ x :=
  finsum_congr fun y => hK x y (Ψ x y)

/-- **The reads keep the second walker's density** at every site, when they keep `f`. -/
theorem pairOnSite_density2 (f : V → M) (K : Site → Site → V → V) (hK : ∀ x₁ x₂ v, f (K x₁ x₂ v) = f v)
    (Ψ : Site → Site → V) (y : Site) : pairDensity2 f (pairOnSite K Ψ) y = pairDensity2 f Ψ y :=
  finsum_congr fun x => hK x y (Ψ x y)

variable [AddCommGroup V]

/-- A pair's field with finitely many pairs of sites where it is not zero. -/
def PairFinite (Ψ : Site → Site → V) : Prop := (Function.support fun p : Site × Site => Ψ p.1 p.2).Finite

omit [AddCommGroup M] in
theorem PairFinite.slice1 {Ψ : Site → Site → V} (h : PairFinite Ψ) (x : Site) :
    (Function.support (Ψ x)).Finite :=
  Set.Finite.preimage (f := fun y : Site => (x, y)) (fun _ _ _ _ e => (Prod.mk.inj e).2) h

omit [AddCommGroup M] in
theorem PairFinite.slice2 {Ψ : Site → Site → V} (h : PairFinite Ψ) (y : Site) :
    (Function.support fun x => Ψ x y).Finite :=
  Set.Finite.preimage (f := fun x : Site => (x, y)) (fun _ _ _ _ e => (Prod.mk.inj e).1) h

/-- A density that vanishes at zero has finite support on a field that has. -/
theorem finite_comp {α : Type} (f : V → M) (f0 : f 0 = 0) {ψ : α → V} (h : (Function.support ψ).Finite) :
    (Function.support fun a => f (ψ a)).Finite :=
  h.subset fun a ha h0 => ha (by
    show f (ψ a) = 0
    rw [show ψ a = 0 from h0, f0])

omit [AddCommGroup M] in
/-- The reads and the contact keep a pair's field finite when they send zero to zero. -/
theorem pairFinite_onSite (K : Site → Site → V → V) (h0 : ∀ x₁ x₂, K x₁ x₂ 0 = 0) {Ψ : Site → Site → V}
    (h : PairFinite Ψ) : PairFinite (pairOnSite K Ψ) :=
  h.subset fun p hp hz => hp (by
    show K p.1 p.2 (Ψ p.1 p.2) = 0
    rw [show Ψ p.1 p.2 = 0 from hz, h0])

/-- **The reads and the contact add no source.** On-site maps that keep each walker's density where the two are apart,
    and the sum of the two where they share a site, keep the pair's charge density at every site. -/
theorem pairOnSite_pairCharge (f₁ f₂ : V → M) (f₁0 : f₁ 0 = 0) (f₂0 : f₂ 0 = 0) (K : Site → Site → V → V)
    (hK : PairKeeps f₁ f₂ K) {Ψ : Site → Site → V} (h : PairFinite Ψ) (x : Site) :
    pairCharge f₁ f₂ (pairOnSite K Ψ) x = pairCharge f₁ f₂ Ψ x := by
  have s1 := finite_comp f₁ f₁0 (h.slice1 x)
  have s2 := finite_comp f₂ f₂0 (h.slice2 x)
  have t1 : (Function.support fun y => f₁ (pairOnSite K Ψ x y)).Finite := by
    refine (s1.union (Set.finite_singleton x)).subset fun y hy => ?_
    by_cases hx : y = x
    · exact Or.inr hx
    · refine Or.inl fun hz => hy ?_
      exact ((hK.1 x y _ (Ne.symm hx)).1).trans hz
  have t2 : (Function.support fun y => f₂ (pairOnSite K Ψ y x)).Finite := by
    refine (s2.union (Set.finite_singleton x)).subset fun y hy => ?_
    by_cases hx : y = x
    · exact Or.inr hx
    · refine Or.inl fun hz => hy ?_
      exact ((hK.1 y x _ hx).2).trans hz
  unfold pairCharge pairDensity1 pairDensity2
  rw [← finsum_add_distrib t1 t2, ← finsum_add_distrib s1 s2]
  refine finsum_congr fun y => ?_
  by_cases hx : y = x
  · rw [hx]
    exact hK.2 x (Ψ x x)
  · exact congrArg₂ (· + ·) (hK.1 x y _ (Ne.symm hx)).1 (hK.1 y x _ hx).2

/-- **A contact that keeps only the total adds no source.** Where the two walkers share a site the contact is free to
    move charge from one to the other; if it keeps the sum of the two densities there, the pair's charge density is
    unchanged at every site. -/
theorem contact_pairCharge (f₁ f₂ : V → M) (f₁0 : f₁ 0 = 0) (f₂0 : f₂ 0 = 0) (K₀ : V → V)
    (hK : ∀ v, f₁ (K₀ v) + f₂ (K₀ v) = f₁ v + f₂ v) {Ψ : Site → Site → V} (h : PairFinite Ψ) (x : Site) :
    pairCharge f₁ f₂ (pairOnSite (contactMap K₀) Ψ) x = pairCharge f₁ f₂ Ψ x :=
  pairOnSite_pairCharge f₁ f₂ f₁0 f₂0 _ (pairKeeps_contact f₁ f₂ K₀ hK) h x

/-- The first walker's density and the second's, of one and the same `f`, have one total. -/
theorem pairDensity_swap (f : V → M) (f0 : f 0 = 0) {Ψ : Site → Site → V} (h : PairFinite Ψ) :
    ∑ᶠ x, pairDensity1 f Ψ x = ∑ᶠ y, pairDensity2 f Ψ y := by
  have s1 : (Function.support fun p : Site × Site => f (Ψ p.1 p.2)).Finite := finite_comp f f0 h
  have s2 : (Function.support fun p : Site × Site => f (Ψ p.2 p.1)).Finite :=
    s1.preimage (Equiv.prodComm Site Site).injective.injOn
  have e1 := finsum_curry (fun p : Site × Site => f (Ψ p.1 p.2)) s1
  have e2 := finsum_curry (fun p : Site × Site => f (Ψ p.2 p.1)) s2
  have e3 := finsum_comp_equiv (Equiv.prodComm Site Site) (f := fun p : Site × Site => f (Ψ p.1 p.2))
  exact e1.symm.trans (e3.symm.trans e2)

theorem finite_pairDensity1 (f : V → M) (f0 : f 0 = 0) {Ψ : Site → Site → V} (h : PairFinite Ψ) :
    (Function.support (pairDensity1 f Ψ)).Finite := by
  refine (h.image Prod.fst).subset fun x hx => ?_
  by_contra hc
  refine hx (finsum_eq_zero_of_forall_eq_zero fun y => ?_)
  have hz : Ψ x y = 0 := by
    by_contra hne
    exact hc ⟨(x, y), hne, rfl⟩
  rw [hz, f0]

theorem finite_pairDensity2 (f : V → M) (f0 : f 0 = 0) {Ψ : Site → Site → V} (h : PairFinite Ψ) :
    (Function.support (pairDensity2 f Ψ)).Finite := by
  refine (h.image Prod.snd).subset fun y hy => ?_
  by_contra hc
  refine hy (finsum_eq_zero_of_forall_eq_zero fun x => ?_)
  have hz : Ψ x y = 0 := by
    by_contra hne
    exact hc ⟨(x, y), hne, rfl⟩
  rw [hz, f0]

/-- The pair's total charge is the first walker's total plus the second's. -/
theorem pairCharge_total (f₁ f₂ : V → M) (f₁0 : f₁ 0 = 0) (f₂0 : f₂ 0 = 0) {Ψ : Site → Site → V}
    (h : PairFinite Ψ) :
    ∑ᶠ x, pairCharge f₁ f₂ Ψ x = ∑ᶠ x, pairDensity1 f₁ Ψ x + ∑ᶠ x, pairDensity2 f₂ Ψ x :=
  finsum_add_distrib (finite_pairDensity1 f₁ f₁0 h) (finite_pairDensity2 f₂ f₂0 h)

variable {G : Type} [AddCommGroup G]

omit [AddCommGroup M] in
/-- The first walker's hop keeps a pair's field finite. -/
theorem pairFinite_hop1 (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → V}
    (h : PairFinite Ψ) : PairFinite (pairLinkHop1 S c u a n Ψ) := by
  have key : ∀ m : ℤ, ((fun p : Site × Site => (move a m p.1, p.2)) ⁻¹'
      Function.support fun p : Site × Site => Ψ p.1 p.2).Finite := fun m =>
    h.preimage (fun p _ p' _ e =>
      Prod.ext ((moveEquiv a m).injective (Prod.mk.inj e).1) (Prod.mk.inj e).2)
  refine ((key (-(n : ℤ))).union (key (n : ℤ))).subset fun p hp => ?_
  by_contra hc
  simp only [Set.mem_union, Set.mem_preimage, Function.mem_support, not_or, not_not] at hc
  apply hp
  simp only [pairLinkHop1, linkHop]
  rw [hc.1, hc.2, c.act_at_zero, c.act_at_zero, up_zero, dn_zero, add_zero]

omit [AddCommGroup M] in
/-- The second walker's hop keeps a pair's field finite. -/
theorem pairFinite_hop2 (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → V}
    (h : PairFinite Ψ) : PairFinite (pairLinkHop2 S c u a n Ψ) := by
  have key : ∀ m : ℤ, ((fun p : Site × Site => (p.1, move a m p.2)) ⁻¹'
      Function.support fun p : Site × Site => Ψ p.1 p.2).Finite := fun m =>
    h.preimage (fun p _ p' _ e =>
      Prod.ext (Prod.mk.inj e).1 ((moveEquiv a m).injective (Prod.mk.inj e).2))
  refine ((key (-(n : ℤ))).union (key (n : ℤ))).subset fun p hp => ?_
  by_contra hc
  simp only [Set.mem_union, Set.mem_preimage, Function.mem_support, not_or, not_not] at hc
  apply hp
  simp only [pairLinkHop2, linkHop]
  rw [hc.1, hc.2, c.act_at_zero, c.act_at_zero, up_zero, dn_zero, add_zero]

/-- **The first walker's hop obeys its own law**: the change of its density at `x` is minus the divergence of its
    current there, summed over the second walker's sites. -/
theorem pairLinkHop1_law (S₁ : Spin V) (c₁ : Charge S₁ G) (f₁ : V → M) (hf : Splits S₁ f₁) (hc : Invariant c₁ f₁)
    (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → V} (h : PairFinite Ψ) (x : Site) :
    pairDensity1 f₁ (pairLinkHop1 S₁ c₁ u a n Ψ) x - pairDensity1 f₁ Ψ x
      = -∑ᶠ y, divergence S₁ f₁ a n (fun z => Ψ z y) x := by
  have f0 := density_zero S₁ f₁ hf
  unfold pairDensity1
  rw [← finsum_sub_distrib (finite_comp f₁ f0 ((pairFinite_hop1 S₁ c₁ u a n h).slice1 x))
    (finite_comp f₁ f0 (h.slice1 x)), ← finsum_neg_distrib]
  exact finsum_congr fun y => coupled_local_law S₁ c₁ f₁ hf hc u a n (fun z => Ψ z y) x

/-- **The first walker's hop leaves the second walker's density as it is**, at every site. -/
theorem pairLinkHop1_other (S₁ : Spin V) (c₁ : Charge S₁ G) (f₂ : V → M) (hf : Splits S₁ f₂) (hc : Invariant c₁ f₂)
    (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → V} (h : PairFinite Ψ) (y : Site) :
    pairDensity2 f₂ (pairLinkHop1 S₁ c₁ u a n Ψ) y = pairDensity2 f₂ Ψ y :=
  total_linkHop S₁ c₁ f₂ hf hc u a n (fun z => Ψ z y) (h.slice2 y)

/-- **The second walker's hop obeys its own law.** -/
theorem pairLinkHop2_law (S₂ : Spin V) (c₂ : Charge S₂ G) (f₂ : V → M) (hf : Splits S₂ f₂) (hc : Invariant c₂ f₂)
    (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → V} (h : PairFinite Ψ) (x : Site) :
    pairDensity2 f₂ (pairLinkHop2 S₂ c₂ u a n Ψ) x - pairDensity2 f₂ Ψ x
      = -∑ᶠ y, divergence S₂ f₂ a n (fun z => Ψ y z) x := by
  have f0 := density_zero S₂ f₂ hf
  unfold pairDensity2
  rw [← finsum_sub_distrib (finite_comp f₂ f0 ((pairFinite_hop2 S₂ c₂ u a n h).slice2 x))
    (finite_comp f₂ f0 (h.slice2 x)), ← finsum_neg_distrib]
  exact finsum_congr fun y => coupled_local_law S₂ c₂ f₂ hf hc u a n (fun z => Ψ y z) x

/-- **The second walker's hop leaves the first walker's density as it is**, at every site. -/
theorem pairLinkHop2_other (S₂ : Spin V) (c₂ : Charge S₂ G) (f₁ : V → M) (hf : Splits S₂ f₁) (hc : Invariant c₂ f₁)
    (u : Links G) (a : Axis) (n : ℕ) {Ψ : Site → Site → V} (h : PairFinite Ψ) (x : Site) :
    pairDensity1 f₁ (pairLinkHop2 S₂ c₂ u a n Ψ) x = pairDensity1 f₁ Ψ x :=
  total_linkHop S₂ c₂ f₁ hf hc u a n (Ψ x) (h.slice1 x)

/-- The divergence of the pair's current in one sub-step: the first walker's, on the pair's field before the step, and
    the second's, on the field after the first walker's hop. -/
def pairStepDiv (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (f₁ f₂ : V → M) (u : Links G) (s : SubStep)
    (Ψ : Site → Site → V) (x : Site) : M :=
  ∑ᶠ y, divergence S₁ f₁ s.axis s.size (fun z => Ψ z y) x
    + ∑ᶠ y, divergence S₂ f₂ s.axis s.size (fun z => pairLinkHop1 S₁ c₁ u s.axis s.size Ψ y z) x

/-- **The pair's law for one sub-step**, in any field on the links: both walkers hop, then the reads and the contact
    act. The change of the pair's charge density at `x` is minus the divergence of the two walkers' currents. The reads
    and the contact add nothing (`PairKeeps`), whether or not the contact moves charge from one walker to the other. -/
theorem pairStep_local_law (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M)
    (h₁₁ : Splits S₁ f₁) (h₁₂ : Splits S₁ f₂) (h₂₁ : Splits S₂ f₁) (h₂₂ : Splits S₂ f₂)
    (i₁₁ : Invariant c₁ f₁) (i₁₂ : Invariant c₁ f₂) (i₂₁ : Invariant c₂ f₁) (i₂₂ : Invariant c₂ f₂)
    (K : Site → Site → V → V) (hK : PairKeeps f₁ f₂ K) (u : Links G) (s : SubStep) {Ψ : Site → Site → V}
    (h : PairFinite Ψ) (x : Site) :
    pairCharge f₁ f₂ (pairStep S₁ S₂ c₁ c₂ K u s Ψ) x - pairCharge f₁ f₂ Ψ x
      = -(∑ᶠ y, divergence S₁ f₁ s.axis s.size (fun z => Ψ z y) x
          + ∑ᶠ y, divergence S₂ f₂ s.axis s.size (fun z => pairLinkHop1 S₁ c₁ u s.axis s.size Ψ y z) x) := by
  have hF := pairFinite_hop1 S₁ c₁ u s.axis s.size h
  have a1 := pairLinkHop1_law S₁ c₁ f₁ h₁₁ i₁₁ u s.axis s.size h x
  have a2 := pairLinkHop1_other S₁ c₁ f₂ h₁₂ i₁₂ u s.axis s.size h x
  have b1 := pairLinkHop2_other S₂ c₂ f₁ h₂₁ i₂₁ u s.axis s.size hF x
  have b2 := pairLinkHop2_law S₂ c₂ f₂ h₂₂ i₂₂ u s.axis s.size hF x
  unfold pairStep
  rw [pairOnSite_pairCharge f₁ f₂ (density_zero S₁ f₁ h₁₁) (density_zero S₂ f₂ h₂₂) K hK
    (pairFinite_hop2 S₂ c₂ u s.axis s.size hF)]
  unfold pairCharge
  rw [neg_add, ← a1, ← b2, b1, a2]
  abel

omit [AddCommGroup M] in
/-- A pair's step keeps its field finite when the reads and the contact send zero to zero. -/
theorem pairFinite_step (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V)
    (h0 : ∀ x₁ x₂, K x₁ x₂ 0 = 0) (u : Links G) (s : SubStep) {Ψ : Site → Site → V} (h : PairFinite Ψ) :
    PairFinite (pairStep S₁ S₂ c₁ c₂ K u s Ψ) :=
  pairFinite_onSite K h0 (pairFinite_hop2 S₂ c₂ u _ _ (pairFinite_hop1 S₁ c₁ u _ _ h))

/-- The sum of a pair's divergences over a list of sub-steps: each sub-step's, on the pair's field before it. -/
def pairDivRun (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V) (f₁ f₂ : V → M)
    (u : Links G) : List SubStep → (Site → Site → V) → Site → M
  | [], _, _ => 0
  | s :: l, Ψ, x => pairStepDiv S₁ S₂ c₁ f₁ f₂ u s Ψ x
      + pairDivRun S₁ S₂ c₁ c₂ K f₁ f₂ u l (pairStep S₁ S₂ c₁ c₂ K u s Ψ) x

/-- **The pair's law for any list of sub-steps**, so for a frame and for the beat. -/
theorem pairRun_local_law (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M)
    (h₁₁ : Splits S₁ f₁) (h₁₂ : Splits S₁ f₂) (h₂₁ : Splits S₂ f₁) (h₂₂ : Splits S₂ f₂)
    (i₁₁ : Invariant c₁ f₁) (i₁₂ : Invariant c₁ f₂) (i₂₁ : Invariant c₂ f₁) (i₂₂ : Invariant c₂ f₂)
    (K : Site → Site → V → V) (hK : PairKeeps f₁ f₂ K) (h0 : ∀ x₁ x₂, K x₁ x₂ 0 = 0) (u : Links G) :
    ∀ (l : List SubStep) (Ψ : Site → Site → V), PairFinite Ψ → ∀ x : Site,
      pairCharge f₁ f₂ (pairRun S₁ S₂ c₁ c₂ K u l Ψ) x - pairCharge f₁ f₂ Ψ x
        = -pairDivRun S₁ S₂ c₁ c₂ K f₁ f₂ u l Ψ x
  | [], Ψ, _, x => by simp [pairRun, pairDivRun]
  | s :: l, Ψ, h, x => by
    have r : pairRun S₁ S₂ c₁ c₂ K u (s :: l) Ψ
        = pairRun S₁ S₂ c₁ c₂ K u l (pairStep S₁ S₂ c₁ c₂ K u s Ψ) := rfl
    have e1 := pairRun_local_law S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ K hK h0 u l _
      (pairFinite_step S₁ S₂ c₁ c₂ K h0 u s h) x
    have e2 := pairStep_local_law S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ K hK u s h x
    rw [r, pairDivRun, pairStepDiv, neg_add, ← e1, ← e2]
    abel

/-- One sub-step conserves the pair's total charge. -/
theorem pairStep_total (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M)
    (h₁₁ : Splits S₁ f₁) (h₁₂ : Splits S₁ f₂) (h₂₁ : Splits S₂ f₁) (h₂₂ : Splits S₂ f₂)
    (i₁₁ : Invariant c₁ f₁) (i₁₂ : Invariant c₁ f₂) (i₂₁ : Invariant c₂ f₁) (i₂₂ : Invariant c₂ f₂)
    (K : Site → Site → V → V) (hK : PairKeeps f₁ f₂ K) (u : Links G) (s : SubStep) {Ψ : Site → Site → V}
    (h : PairFinite Ψ) :
    ∑ᶠ x, pairCharge f₁ f₂ (pairStep S₁ S₂ c₁ c₂ K u s Ψ) x = ∑ᶠ x, pairCharge f₁ f₂ Ψ x := by
  have f₁0 := density_zero S₁ f₁ h₁₁
  have f₂0 := density_zero S₂ f₂ h₂₂
  have hF := pairFinite_hop1 S₁ c₁ u s.axis s.size h
  have hF' := pairFinite_hop2 S₂ c₂ u s.axis s.size hF
  unfold pairStep
  rw [finsum_congr fun x => pairOnSite_pairCharge f₁ f₂ f₁0 f₂0 K hK hF' x, pairCharge_total f₁ f₂ f₁0 f₂0 hF',
    pairCharge_total f₁ f₂ f₁0 f₂0 h]
  congr 1
  · rw [finsum_congr fun x => pairLinkHop2_other S₂ c₂ f₁ h₂₁ i₂₁ u s.axis s.size hF x, pairDensity_swap f₁ f₁0 hF,
      finsum_congr fun y => pairLinkHop1_other S₁ c₁ f₁ h₁₁ i₁₁ u s.axis s.size h y, ← pairDensity_swap f₁ f₁0 h]
  · rw [← pairDensity_swap f₂ f₂0 hF', finsum_congr fun x => pairLinkHop2_other S₂ c₂ f₂ h₂₂ i₂₂ u s.axis s.size hF x,
      pairDensity_swap f₂ f₂0 hF, finsum_congr fun y => pairLinkHop1_other S₁ c₁ f₂ h₁₂ i₁₂ u s.axis s.size h y]

/-- **Any list of sub-steps conserves the pair's total charge**, in any field on the links, with the reads and the
    contact after each. -/
theorem pairRun_total (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f₁ f₂ : V → M)
    (h₁₁ : Splits S₁ f₁) (h₁₂ : Splits S₁ f₂) (h₂₁ : Splits S₂ f₁) (h₂₂ : Splits S₂ f₂)
    (i₁₁ : Invariant c₁ f₁) (i₁₂ : Invariant c₁ f₂) (i₂₁ : Invariant c₂ f₁) (i₂₂ : Invariant c₂ f₂)
    (K : Site → Site → V → V) (hK : PairKeeps f₁ f₂ K) (h0 : ∀ x₁ x₂, K x₁ x₂ 0 = 0) (u : Links G) :
    ∀ (l : List SubStep) (Ψ : Site → Site → V), PairFinite Ψ →
      ∑ᶠ x, pairCharge f₁ f₂ (pairRun S₁ S₂ c₁ c₂ K u l Ψ) x = ∑ᶠ x, pairCharge f₁ f₂ Ψ x
  | [], _, _ => rfl
  | s :: l, _, h =>
    (pairRun_total S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ K hK h0 u l _
      (pairFinite_step S₁ S₂ c₁ c₂ K h0 u s h)).trans
      (pairStep_total S₁ S₂ c₁ c₂ f₁ f₂ h₁₁ h₁₂ h₂₁ h₂₂ i₁₁ i₁₂ i₂₁ i₂₂ K hK u s h)

end Pair

/-! ### The hypotheses are met: the densities of the two walkers' word charges

The pair's value has one component for each pair of words, the first walker's and the second's, as in
`LinkJoin.exchange_keepsPair`. One table `q` of whole-number charges serves both walkers. -/

section PairWords

variable {V : Type} [AddCommGroup V] {M : Type} [AddCommGroup M] {G : Type} [AddCommGroup G]
  {ι : Type} [Fintype ι]

/-- The first walker's charge density: the density of each pair of words, weighted by the first word's charge. -/
def wordFirst (q : ι → ℤ) (f : V → M) : (ι × ι → V) → M := wordDensity (fun w => q w.1) f

/-- The second walker's charge density: weighted by the second word's charge. -/
def wordSecond (q : ι → ℤ) (f : V → M) : (ι × ι → V) → M := wordDensity (fun w => q w.2) f

/-- The contact that exchanges the two walkers' words where they meet (`LinkJoin.exchange_keepsPair`'s). -/
def exchangeWords (v : ι × ι → V) : ι × ι → V := fun w => v (w.2, w.1)

/-- The action of one table's charges keeps the density weighted by any other table. -/
theorem invariant_word_any {κ : Type} [Fintype κ] (S : Spin V) (c : Charge S G) (f : V → M) (hc : Invariant c f)
    (q q' : κ → ℤ) : Invariant (wordCharge S c q) (wordDensity q' f) := fun g v =>
  Finset.sum_congr rfl fun w _ => congrArg (q' w • ·) (hc (q w • g) (v w))

omit [AddCommGroup V] in
/-- The exchange gives each walker's density the other's value. -/
theorem exchange_swaps (q : ι → ℤ) (f : V → M) (v : ι × ι → V) :
    wordFirst q f (exchangeWords v) = wordSecond q f v ∧ wordSecond q f (exchangeWords v) = wordFirst q f v :=
  ⟨(Equiv.prodComm ι ι).sum_comp fun w => q w.2 • f (v w), (Equiv.prodComm ι ι).sum_comp fun w => q w.1 • f (v w)⟩

omit [AddCommGroup V] in
/-- **The exchange keeps the sum of the two walkers' charges where they meet.** -/
theorem exchange_keeps (q : ι → ℤ) (f : V → M) :
    PairKeeps (wordFirst q f) (wordSecond q f) (contactMap (exchangeWords (V := V))) :=
  pairKeeps_contact _ _ _ fun v => by rw [(exchange_swaps q f v).1, (exchange_swaps q f v).2, add_comm]

/-- **The exchange moves charge** from one walker to the other: a value in the pair of words `(w₁, w₂)` alone, of
    density `f v₀`, has the first walker's charge `q w₁ • f v₀` before it and `q w₂ • f v₀` after it. -/
theorem exchange_moves [DecidableEq ι] (S : Spin V) (f : V → M) (hf : Splits S f) (q : ι → ℤ) (w₁ w₂ : ι) (v₀ : V) :
    wordFirst q f (Pi.single (w₁, w₂) v₀) = q w₁ • f v₀ ∧
      wordFirst q f (exchangeWords (Pi.single (w₁, w₂) v₀)) = q w₂ • f v₀ := by
  have hv : ∀ w', w' ≠ (w₁, w₂) → (Pi.single (w₁, w₂) v₀ : ι × ι → V) w' = 0 := fun w' h => by
    rw [Pi.single_apply, ite_eq_right h]
  constructor
  · have h := wordDensity_single S f hf (fun w : ι × ι => q w.1) (w₁, w₂) _ hv
    rwa [Pi.single_eq_same] at h
  · rw [(exchange_swaps q f _).1]
    have h := wordDensity_single S f hf (fun w : ι × ι => q w.2) (w₁, w₂) _ hv
    rwa [Pi.single_eq_same] at h

/-- **The pair's law for the word charges, with a contact that exchanges the words**, in any field on the links coupled
    to each walker's own word charge: the hypotheses of `pairStep_local_law` are met by every spin rule of each walker
    over which `f` splits and every action that keeps `f`. -/
theorem word_pair_local_law (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f : V → M)
    (h₁ : Splits S₁ f) (h₂ : Splits S₂ f) (i₁ : Invariant c₁ f) (i₂ : Invariant c₂ f) (q : ι → ℤ) (u : Links G)
    (l : List SubStep) (Ψ : Site → Site → ι × ι → V) (h : PairFinite Ψ) (x : Site) :
    pairCharge (wordFirst q f) (wordSecond q f)
        (pairRun (wordSpin (ι × ι) S₁) (wordSpin (ι × ι) S₂) (wordCharge S₁ c₁ fun w => q w.1)
          (wordCharge S₂ c₂ fun w => q w.2) (contactMap exchangeWords) u l Ψ) x
        - pairCharge (wordFirst q f) (wordSecond q f) Ψ x
      = -pairDivRun (wordSpin (ι × ι) S₁) (wordSpin (ι × ι) S₂) (wordCharge S₁ c₁ fun w => q w.1)
          (wordCharge S₂ c₂ fun w => q w.2) (contactMap exchangeWords) (wordFirst q f) (wordSecond q f) u l Ψ x :=
  pairRun_local_law _ _ _ _ _ _ (splits_word S₁ f h₁ _) (splits_word S₁ f h₁ _) (splits_word S₂ f h₂ _)
    (splits_word S₂ f h₂ _) (invariant_word_any S₁ c₁ f i₁ _ _) (invariant_word_any S₁ c₁ f i₁ _ _)
    (invariant_word_any S₂ c₂ f i₂ _ _) (invariant_word_any S₂ c₂ f i₂ _ _) _ (exchange_keeps q f)
    (fun _ _ => ite_self _) u l Ψ h x

/-- **The pair's total word charge is conserved** through the same walk. -/
theorem word_pair_total (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (f : V → M)
    (h₁ : Splits S₁ f) (h₂ : Splits S₂ f) (i₁ : Invariant c₁ f) (i₂ : Invariant c₂ f) (q : ι → ℤ) (u : Links G)
    (l : List SubStep) (Ψ : Site → Site → ι × ι → V) (h : PairFinite Ψ) :
    ∑ᶠ x, pairCharge (wordFirst q f) (wordSecond q f)
        (pairRun (wordSpin (ι × ι) S₁) (wordSpin (ι × ι) S₂) (wordCharge S₁ c₁ fun w => q w.1)
          (wordCharge S₂ c₂ fun w => q w.2) (contactMap exchangeWords) u l Ψ) x
      = ∑ᶠ x, pairCharge (wordFirst q f) (wordSecond q f) Ψ x :=
  pairRun_total _ _ _ _ _ _ (splits_word S₁ f h₁ _) (splits_word S₁ f h₁ _) (splits_word S₂ f h₂ _)
    (splits_word S₂ f h₂ _) (invariant_word_any S₁ c₁ f i₁ _ _) (invariant_word_any S₁ c₁ f i₁ _ _)
    (invariant_word_any S₂ c₂ f i₂ _ _) (invariant_word_any S₂ c₂ f i₂ _ _) _ (exchange_keeps q f)
    (fun _ _ => ite_self _) u l Ψ h

end PairWords

section PairInstance

/-- A spin rule on numbers labelled by `κ`: on every axis the components with `s k` true ride forward, the others back.
    With `κ` the pair of two walkers' components and `s` read off one of the two, it moves that walker alone. -/
def sideSpin {κ : Type} (s : κ → Bool) : Spin (EuclideanSpace ℂ κ) where
  up := fun _ v => WithLp.toLp 2 fun k => if s k then v k else 0
  dn := fun _ v => WithLp.toLp 2 fun k => if s k then 0 else v k
  up_add := fun _ v w => by ext k; by_cases h : s k <;> simp [h]
  dn_add := fun _ v w => by ext k; by_cases h : s k <;> simp [h]
  up_up := fun _ v => by ext k; by_cases h : s k <;> simp [h]
  dn_dn := fun _ v => by ext k; by_cases h : s k <;> simp [h]
  up_dn := fun _ v => by ext k; by_cases h : s k <;> simp [h]
  dn_up := fun _ v => by ext k; by_cases h : s k <;> simp [h]
  whole := fun _ v => by ext k; by_cases h : s k <;> simp [h]

theorem orth_sideSpin {κ : Type} [Fintype κ] (s : κ → Bool) : Orth (𝕜 := ℂ) (sideSpin s) := by
  intro a v w
  rw [PiLp.inner_apply]
  refine Finset.sum_eq_zero fun k _ => ?_
  by_cases h : s k <;> simp [sideSpin, h]

theorem sideSpin_linear {κ : Type} (s : κ → Bool) :
    (∀ (a : Axis) (z : ℂ) (v : EuclideanSpace ℂ κ), (sideSpin s).up a (z • v) = z • (sideSpin s).up a v) ∧
    (∀ (a : Axis) (z : ℂ) (v : EuclideanSpace ℂ κ), (sideSpin s).dn a (z • v) = z • (sideSpin s).dn a v) := by
  constructor <;> (intro a z v; ext k; by_cases h : s k <;> simp [sideSpin, h])

/-- The first of two two-component walkers rides forward on its own component `0`, as in `WalkCurrent.twoComp`. -/
abbrev first2 : Spin (EuclideanSpace ℂ (Fin 2 × Fin 2)) := sideSpin fun k => decide (k.1 = 0)

/-- The second of the two rides forward on its own component `0`. -/
abbrev second2 : Spin (EuclideanSpace ℂ (Fin 2 × Fin 2)) := sideSpin fun k => decide (k.2 = 0)

/-- **Every hypothesis of the pair's law is met by the sixteen's charges** (`WordCurrent.q16`): two two-component
    walkers, each with a word of the sixteen, each coupled by the phase of its own word's charge to any field of real
    angles on the links, their words exchanged where they meet. The law and the total hold through any list of
    sub-steps, and the contact moves charge: between the words `0` and `8`, of charges `-6` and `0` in sixths, the first
    walker's charge density goes from `-6` to `0`. -/
theorem sixteen_pair (u : Links ℝ) (l : List SubStep)
    (Ψ : Site → Site → Fin 16 × Fin 16 → EuclideanSpace ℂ (Fin 2 × Fin 2)) (h : PairFinite Ψ) :
    let c₁ := wordCharge first2 (phaseCharge first2 (sideSpin_linear _).1 (sideSpin_linear _).2)
      (fun w : Fin 16 × Fin 16 => q16 w.1)
    let c₂ := wordCharge second2 (phaseCharge second2 (sideSpin_linear _).1 (sideSpin_linear _).2)
      (fun w : Fin 16 × Fin 16 => q16 w.2)
    let S₁ := wordSpin (Fin 16 × Fin 16) first2
    let S₂ := wordSpin (Fin 16 × Fin 16) second2
    let f₁ := wordFirst q16 (normSq (V := EuclideanSpace ℂ (Fin 2 × Fin 2)))
    let f₂ := wordSecond q16 (normSq (V := EuclideanSpace ℂ (Fin 2 × Fin 2)))
    (∀ x, pairCharge f₁ f₂ (pairRun S₁ S₂ c₁ c₂ (contactMap exchangeWords) u l Ψ) x - pairCharge f₁ f₂ Ψ x
        = -pairDivRun S₁ S₂ c₁ c₂ (contactMap exchangeWords) f₁ f₂ u l Ψ x) ∧
    ∑ᶠ x, pairCharge f₁ f₂ (pairRun S₁ S₂ c₁ c₂ (contactMap exchangeWords) u l Ψ) x = ∑ᶠ x, pairCharge f₁ f₂ Ψ x ∧
    ∃ v, f₁ v = -6 ∧ f₁ (exchangeWords v) = 0 := by
  have hs1 := splits_normSq first2 (orth_sideSpin _)
  have hs2 := splits_normSq second2 (orth_sideSpin _)
  have hi1 := invariant_phase first2 (sideSpin_linear _).1 (sideSpin_linear _).2
  have hi2 := invariant_phase second2 (sideSpin_linear _).1 (sideSpin_linear _).2
  refine ⟨word_pair_local_law first2 second2 _ _ normSq hs1 hs2 hi1 hi2 q16 u l Ψ h,
    word_pair_total first2 second2 _ _ normSq hs1 hs2 hi1 hi2 q16 u l Ψ h,
    Pi.single (0, 8) (EuclideanSpace.single (0, 0) (1 : ℂ)), ?_⟩
  have m := exchange_moves first2 normSq hs1 q16 0 8 (EuclideanSpace.single (0, 0) (1 : ℂ))
  have q0 : q16 0 = -6 := by decide
  have q8 : q16 8 = 0 := by decide
  rw [q0, q8] at m
  refine ⟨m.1.trans ?_, m.2.trans (zero_smul _ _)⟩
  norm_num [normSq]

end PairInstance

end

end CIRISHolon.InteractingCurrent
