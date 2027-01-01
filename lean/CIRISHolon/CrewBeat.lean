/-
# The crew's beat at none, one, two, three and every number of walkers

`CrewMeet.lean` writes the meeting rule at every number of walkers and `LinkCrew.lean` the walk that carries it. The
stake A9b-2 (`conformance/unify/A9B_ENCOUNTER2_STAKE.md`, section 3) owes five statements that tie the whole beat, its
fifteen hops, to the record: O-LONE, O-PAIR, O-FREE3, O-SET-KIND and O-GRADED. This file proves the five.

The box is ENCOUNTER-1's, three cells a side, with no field on its links. Where a statement holds on the torus of
every side and in every field on its links, it says so.

## PROVED

1. O-LONE. One walker under the rule goes by `Encounter.loneBeat` at its word's read angle, over the beat's fifteen
   hops, for every state (`one_is_lone`; every state of a crew of one is such a state, `oneOf_bijective`).
2. O-PAIR. Two walkers under the rule, at one read angle and one strength, go by `Encounter.pairBeat`, for every state
   (`two_is_pair`, `twoOf_bijective`).
3. O-FREE3, AT EVERY NUMBER OF WALKERS. With no meeting, a start in which each walker has a state of its own stays one
   over the beat, and each walker's state goes by the lone beat at its own word's read angle (`free_beat`).
4. THE SET'S RULE AT EVERY NUMBER OF WALKERS (`setMeetOn`, `setRuleOn`). At each site with two walkers or more it is one
   factor `exp(-i κ₀ C C ⋯ C)` on all the walkers there. With all of them on one site it is `CrewMeet.crewSetOn`
   (`setMeet_together`). Where no site holds more than two it is the pairs' rule (`setMeet_few`), so the two readings are
   one rule at two walkers or fewer (`setRule_few`). At three they part only where all three share a site
   (`readings_agree_unless_three`, `sets_together`). The order of its meeting and the reads is no choice
   (`setRule_order`).
5. O-SET-KIND. The set's meeting and its rule commute with every exchange of the walkers (`renamed_setMeet`,
   `setRule_alike`), so a state of its kind stays of its kind (`set_kind_kept`): at every number of walkers, on the torus
   of every side, in every field on its links.
6. THE WALKERS' NAMES ARE NO CHOICE. The walk of the walkers under other names is the walk, under those names
   (`renamed_walk`), on the torus of every side and in every field on its links.
7. O-GRADED. The space of any number of walkers is one type (`Crowd`), and the beat on it (`crowdBeat`) keeps the number
   of walkers (`row_beat`). Under either reading the part with no walker stays as it is, the part with one goes by the
   lone beat and the part with two by the pair's (`crowd_rows`). With no meeting the part with `N` walkers, three among
   them, is the product of the lone outputs (`row_free`).

## WHAT THIS DOES NOT GIVE

* Which reading at three walkers on a site is the walk's. Both are written here, and every statement names the reading
  it is of.
* The outputs of a beat at three walkers that meet. Those are the run's (A9b-2).
* A weight for each number of walkers, a density or a stationary state. `Crowd` is the space they stand on (A11).
* The pair's strength at two different words: `two_is_pair` and the set's rule have one strength. `one_is_lone`,
  `free_beat` and the pairs' rule hold for every table.

## RELATIONAL

The thing is the crew on its box: every walker with its place, its word, its spin and its reader bit. What a walker
meets is who stands at its site after the hop, and nothing else; with nobody there its beat is the lone walker's, and
no name, order or count of the others enters it.

## CREDIT

The lone beat, the pair's beat and the box: ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`, `Encounter.lean`).
Its beat as a walk on the torus: `LinkMeet.frozen_beat`. The crew, its exchange and the kinds: `LinkCrew.lean`. The rule
and its two-walker case: `CrewMeet.lean`. A space with every number of walkers in it, with an evolution that keeps the
number, is a Fock space before the walkers are made alike (V. Fock, 1932).
-/
import Mathlib
import CIRISHolon.CrewMeet

namespace CIRISHolon.CrewBeat

open Matrix Complex
open CIRISHolon.StraightLine hiding sg turn
open CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet

/-! ## 1. Walkers each in a state of their own -/

section Product

variable {κ : Type} [Fintype κ] [DecidableEq κ]

/-- The product of one vector for each walker. -/
def prodVec {σ : Type} (h : κ → σ → ℂ) : (κ → σ) → ℂ := fun s => ∏ k, h k (s k)

theorem prodVec_split {σ : Type} (h : κ → σ → ℂ) (k : κ) (s : κ → σ) :
    prodVec h s = h k (s k) * ∏ j ∈ Finset.univ.erase k, h j (s j) :=
  (Finset.mul_prod_erase Finset.univ (fun j => h j (s j)) (Finset.mem_univ k)).symm

/-- One walker's vector put in place of another's. -/
theorem prodVec_update {σ : Type} (h : κ → σ → ℂ) (k : κ) (v : σ → ℂ) (s : κ → σ) :
    prodVec (Function.update h k v) s = v (s k) * ∏ j ∈ Finset.univ.erase k, h j (s j) := by
  rw [prodVec_split _ k, Function.update_self]
  exact congrArg _ (Finset.prod_congr rfl fun j hj => by rw [Function.update_of_ne (Finset.ne_of_mem_erase hj)])

theorem prodVec_update_add {σ : Type} (h : κ → σ → ℂ) (k : κ) (v v' : σ → ℂ) :
    prodVec (Function.update h k v) + prodVec (Function.update h k v') = prodVec (Function.update h k (v + v')) := by
  funext s
  show prodVec _ s + prodVec _ s = _
  rw [prodVec_update, prodVec_update, prodVec_update, ← add_mul]
  rfl

/-- A matrix on one walker's own state turns that walker's vector and no other. -/
theorem own_prodVec {σ : Type} [Fintype σ] (h : κ → σ → ℂ) (k : κ) (M : Matrix σ σ ℂ) :
    own k M (prodVec h) = prodVec (Function.update h k (M *ᵥ h k)) := by
  funext s
  rw [prodVec_update]
  show ∑ t, M (s k) t * prodVec h (Function.update s k t) = (∑ t, M (s k) t * h k t) * _
  rw [Finset.sum_mul]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [prodVec_split h k, Function.update_self, mul_assoc]
  refine congrArg _ (congrArg _ (Finset.prod_congr rfl fun j hj => ?_))
  rw [Function.update_of_ne (Finset.ne_of_mem_erase hj)]

/-- One matrix on each walker's own state turns each walker's vector by its own. -/
theorem tens_prodVec {σ : Type} [Fintype σ] (M : κ → Matrix σ σ ℂ) (h : κ → σ → ℂ) :
    tens M *ᵥ prodVec h = prodVec fun k => M k *ᵥ h k := by
  funext s
  show ∑ t : κ → σ, (∏ k, M k (s k) (t k)) * ∏ k, h k (t k) = ∏ k, ∑ t, M k (s k) t * h k t
  rw [Fintype.prod_sum]
  exact Finset.sum_congr rfl fun t _ => Finset.prod_mul_distrib.symm

end Product

/-! ## 2. One walker's hop and read, at a site -/

/-- One walker's amplitudes at a site, over its spin and its reader bit. -/
def atSite (f : Encounter.LR → ℂ) (y : TSite 3) : SR → ℂ := fun p => f ((y, p.1), p.2)

theorem recordProj_mulVec (a : Axis) (b : Bool) (g : SR → ℂ) (t : Fin 2) (c : Bool) :
    (recordProj a b *ᵥ g) (t, c) = (Encounter.spinProj a b *ᵥ fun t' => g (t', c)) t := by
  show ∑ r : Fin 2 × Bool, (Matrix.blockDiagonal fun _ : Bool => Encounter.spinProj a b) (t, c) r * g r
    = ∑ t', Encounter.spinProj a b t t' * g (t', c)
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t' _ => ?_
  rw [Finset.sum_eq_single c (fun k _ hk => by
      rw [Matrix.blockDiagonal_apply, ite_eq_right (Ne.symm hk), zero_mul]) (fun h => absurd (Finset.mem_univ _) h),
    Matrix.blockDiagonal_apply, ite_eq_left rfl]

theorem atSite_apply (f : Encounter.LR → ℂ) (y : TSite 3) (t : Fin 2) (c : Bool) :
    atSite f y (t, c) = f ((y, t), c) := rfl

theorem atSite_hop (a : Axis) (m : ℕ) (f : Encounter.LR → ℂ) (y : TSite 3) :
    atSite (Encounter.liftM (Encounter.hop a m) *ᵥ f) y
      = recordProj a true *ᵥ atSite f (tmove a (-(m : ℤ)) y) + recordProj a false *ᵥ atSite f (tmove a (m : ℤ) y) := by
  funext p
  obtain ⟨t, c⟩ := p
  rw [atSite_apply, liftM_mulVec, hop_mulVec, Pi.add_apply, recordProj_mulVec, recordProj_mulVec, ← tmove_back,
    ← tmove_ahead]
  rfl

theorem flipR_mulVec (C : Matrix (Fin 2) (Fin 2) ℂ) (g : SR → ℂ) (t : Fin 2) (c : Bool) :
    (flipR C *ᵥ g) (t, c) = (C *ᵥ fun t' => g (t', !c)) t := by
  show ∑ r : Fin 2 × Bool, (if r.2 = !c then C t r.1 else 0) * g r = ∑ t', C t t' * g (t', !c)
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t' _ => ?_
  rw [Finset.sum_eq_single (!c) (fun k _ hk => by rw [ite_eq_right hk, zero_mul])
    (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl]

theorem atSite_read (θ : ℝ) (f : Encounter.LR → ℂ) (y : TSite 3) :
    atSite (Encounter.read θ *ᵥ f) y = readR Encounter.colour θ *ᵥ atSite f y := by
  funext p
  obtain ⟨t, c⟩ := p
  rw [atSite_apply, read_mulVec]
  unfold readR
  rw [Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, Pi.sub_apply, Pi.smul_apply,
    Pi.smul_apply, flipR_mulVec, smul_eq_mul, smul_eq_mul]
  rfl

/-! ## 3. The crew's walk on a product of walkers, with no field on the links -/

section Free

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G]

omit [Fintype κ] in
/-- With no field on the links a hop turns nothing: the part from behind and the part from ahead, and no charge. -/
theorem crewHop_none {V : Type} [AddCommGroup V] {n : ℕ} (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : Places κ n → V) (X : Places κ n) :
    crewHop C (fun _ _ => 0) a m k Ψ X
      = (C.spin k).up a (Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k))))
        + (C.spin k).dn a (Ψ (Function.update X k (tmove a (m : ℤ) (X k)))) := by
  unfold crewHop
  rw [talong_none, talong_none, neg_zero, Pi.single_zero, C.turn_zero, C.turn_zero]

/-- **The state in which every walker has one of its own**: at the words `w` walker `k` is in the state `f w k`. -/
def free (f : (κ → ι) → κ → Encounter.LR → ℂ) : Places κ 3 → (κ → ι) → (κ → SR) → ℂ :=
  fun X w => prodVec fun k => atSite (f w k) (X k)

/-- One walker's hop moves that walker's own state by ENCOUNTER-1's hop and leaves the others'. -/
theorem free_hop (z : AddChar G ℂ) (q : κ → ι → ℤ) (a : Axis) (m : ℕ) (k : κ)
    (f : (κ → ι) → κ → Encounter.LR → ℂ) :
    crewHop (wordCrew (recordSpins κ) z q) (fun _ _ => 0) a m k (free f)
      = free fun w => Function.update (f w) k (Encounter.liftM (Encounter.hop a m) *ᵥ f w k) := by
  funext X w
  rw [crewHop_none]
  show own k (recordProj a true) (free f (Function.update X k (tmove a (-(m : ℤ)) (X k))) w)
      + own k (recordProj a false) (free f (Function.update X k (tmove a (m : ℤ) (X k))) w) = _
  have at1 : ∀ (b : Bool) (y : TSite 3), own k (recordProj a b) (free f (Function.update X k y) w)
      = prodVec (Function.update (fun j => atSite (f w j) (X j)) k (recordProj a b *ᵥ atSite (f w k) y)) := by
    intro b y
    unfold free
    rw [own_prodVec, Function.update_self]
    refine congrArg prodVec (funext fun j => ?_)
    by_cases hj : j = k
    · subst hj
      rw [Function.update_self, Function.update_self]
    · rw [Function.update_of_ne hj, Function.update_of_ne hj, Function.update_of_ne hj]
  rw [at1, at1, prodVec_update_add, ← atSite_hop]
  unfold free
  refine congrArg prodVec (funext fun j => ?_)
  beta_reduce
  by_cases hj : j = k
  · subst hj
    rw [Function.update_self, Function.update_self]
  · rw [Function.update_of_ne hj, Function.update_of_ne hj]

/-- Every walker of a list with no repeats hops, and no other. -/
theorem free_hops (z : AddChar G ℂ) (q : κ → ι → ℤ) (a : Axis) (m : ℕ) :
    ∀ (ks : List κ), ks.Nodup → ∀ f : (κ → ι) → κ → Encounter.LR → ℂ,
      ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) (fun _ _ => 0) a m k Φ) (free f)
        = free fun w j => if j ∈ ks then Encounter.liftM (Encounter.hop a m) *ᵥ f w j else f w j
  | [], _, f => by simp
  | k :: ks, hk, f => by
    rw [List.foldl_cons, free_hop, free_hops z q a m ks (List.nodup_cons.mp hk).2]
    refine congrArg free (funext fun w => funext fun j => ?_)
    by_cases hj : j = k
    · subst hj
      rw [ite_eq_right (List.nodup_cons.mp hk).1, Function.update_self, ite_eq_left List.mem_cons_self]
    · rw [Function.update_of_ne hj]
      by_cases hm : j ∈ ks
      · rw [ite_eq_left hm, ite_eq_left (List.mem_cons_of_mem _ hm)]
      · rw [ite_eq_right hm, ite_eq_right (fun h => (List.mem_cons.mp h).elim hj hm)]

/-- **The reads alone**: every walker read by its own reader bit at its word's angle, and no meeting. -/
noncomputable def readsOnly (ϑ : ι → ℝ) : Places κ 3 → (κ → ι) → Matrix (κ → SR) (κ → SR) ℂ :=
  fun _ w => tens fun k => readR Encounter.colour (ϑ (w k))

/-- One sub-step with the reads alone: each walker's own state goes by ENCOUNTER-1's step. -/
theorem free_step (z : AddChar G ℂ) (q : κ → ι → ℤ) (ϑ : ι → ℝ) (s : SubStep)
    (f : (κ → ι) → κ → Encounter.LR → ℂ) :
    crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => readsOnly ϑ X w *ᵥ v) (everyone κ)
        (fun _ _ => 0) s (free f)
      = free fun w j => Encounter.step (ϑ (w j)) (s.axis, s.size) *ᵥ f w j := by
  unfold crewStep
  rw [free_hops z q s.axis s.size (everyone κ) (Finset.nodup_toList _)]
  funext X w
  show tens (fun k => readR Encounter.colour (ϑ (w k))) *ᵥ free _ X w = _
  unfold free
  rw [tens_prodVec]
  refine congrArg prodVec (funext fun j => ?_)
  beta_reduce
  rw [ite_eq_left (show j ∈ everyone κ from Finset.mem_toList.mpr (Finset.mem_univ j)), ← atSite_read,
    Matrix.mulVec_mulVec]
  rfl

omit [Fintype κ] in
theorem crewWalk_cons {V : Type} [AddCommGroup V] {n : ℕ} (C : Crew κ V G) (K : Places κ n → V → V) (ks : List κ)
    (u : TLinks n G) (s : SubStep) (l : List SubStep) (Ψ : Places κ n → V) :
    crewWalk C K ks u (s :: l) Ψ = crewWalk C K ks u l (crewStep C K ks u s Ψ) := rfl

theorem free_walk (z : AddChar G ℂ) (q : κ → ι → ℤ) (ϑ : ι → ℝ) :
    ∀ (l : List SubStep) (f : (κ → ι) → κ → Encounter.LR → ℂ),
      crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => readsOnly ϑ X w *ᵥ v) (everyone κ)
          (fun _ _ => 0) l (free f)
        = free fun w j => l.foldl (fun v s => Encounter.step (ϑ (w j)) (s.axis, s.size) *ᵥ v) (f w j)
  | [], _ => rfl
  | s :: l, f => by
    rw [crewWalk_cons, free_step, free_walk z q ϑ l]
    simp only [List.foldl_cons]

theorem lone_fold (θ : ℝ) (v : Encounter.LR → ℂ) :
    beat.foldl (fun v s => Encounter.step θ (s.axis, s.size) *ᵥ v) v = Encounter.loneBeat θ *ᵥ v := by
  have hops : Encounter.theHops = beat.map (fun s => (s.axis, s.size)) := by decide
  unfold Encounter.loneBeat
  rw [prod_reverse_mulVec, hops, List.foldl_map]

/-- **WITH NO MEETING EVERY WALKER GOES ITS OWN WAY**, at every number of them: over the beat's fifteen hops a start in
    which each walker has a state of its own stays one, and each walker's state goes by the lone walker's beat at its
    own word's read angle. -/
theorem free_beat (z : AddChar G ℂ) (q : κ → ι → ℤ) (ϑ : ι → ℝ) (f : (κ → ι) → κ → Encounter.LR → ℂ) :
    crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => readsOnly ϑ X w *ᵥ v) (everyone κ)
        (fun _ _ => 0) beat (free f)
      = free fun w j => Encounter.loneBeat (ϑ (w j)) *ᵥ f w j := by
  rw [free_walk]
  simp only [lone_fold]

end Free

/-! ## 4. The set's rule at every number of walkers -/

section Sets

variable {κ : Type} [Fintype κ] [DecidableEq κ] {τ : Type} [DecidableEq τ]

/-- The walkers at a site. -/
def whoAt (X : κ → τ) (y : τ) : Finset κ := Finset.univ.filter fun k => X k = y

/-- The set's angle: at each site with two walkers or more, `κ₀` times the product of the values of all the walkers
    there, the sites added. -/
noncomputable def setAngle (κ₀ : ℝ) (X : κ → τ) (ε : κ → Bool) : ℝ :=
  κ₀ * ∑ y ∈ Finset.univ.image X, if 2 ≤ (whoAt X y).card then ∏ k ∈ whoAt X y, sg (ε k) else 0

/-- **THE SET'S MEETING AT EVERY NUMBER OF WALKERS**: at each site with two or more, one factor
    `exp(-i κ₀ C C ⋯ C)` on all the walkers there. -/
noncomputable def setMeetOn (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (X : κ → τ) : Matrix (κ → SR) (κ → SR) ℂ :=
  spec C fun ε => turn (setAngle κ₀ X ε)

/-- **THE SET'S RULE**: its meeting, then every walker's read by its own reader bit at its word's angle. -/
noncomputable def setRuleOn {ι : Type} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (κ₀ : ℝ) (X : κ → τ) (w : κ → ι) :
    Matrix (κ → SR) (κ → SR) ℂ :=
  tens (fun k => readR C (ϑ (w k))) * setMeetOn C κ₀ X

/-- With all the walkers, two or more, on one site it is `CrewMeet.crewSetOn`. -/
theorem setMeet_together (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (X : κ → τ) (hX : ∀ j k, X j = X k)
    (h2 : 2 ≤ Fintype.card κ) : setMeetOn C κ₀ X = crewSetOn C κ₀ := by
  unfold setMeetOn crewSetOn
  refine congrArg (spec C) (funext fun ε => congrArg turn ?_)
  have hne : Nonempty κ := Fintype.card_pos_iff.mp (by omega)
  obtain ⟨k₀⟩ := hne
  have im : Finset.univ.image X = {X k₀} := by
    ext y
    simp only [Finset.mem_image, Finset.mem_univ, true_and, Finset.mem_singleton]
    exact ⟨fun ⟨k, hk⟩ => hk ▸ hX k k₀, fun h => ⟨k₀, h.symm⟩⟩
  have all : whoAt X (X k₀) = Finset.univ := Finset.filter_true_of_mem fun k _ => hX k k₀
  unfold setAngle
  rw [im, Finset.sum_singleton, all, ite_eq_left (by rwa [Finset.card_univ])]

omit [Fintype κ] in
/-- On a set of two walkers or fewer, twice the product of their values is the sum over its pairs, each counted
    twice. -/
theorem pairs_of_few (S : Finset κ) (hS : S.card ≤ 2) (a : κ → ℝ) :
    (∑ j ∈ S, ∑ k ∈ S, if j ≠ k then a j * a k else 0) = 2 * if 2 ≤ S.card then ∏ k ∈ S, a k else 0 := by
  rcases Nat.lt_or_ge S.card 2 with h | h
  · rw [ite_eq_right (by omega), mul_zero]
    have h1 : S.card ≤ 1 := by omega
    refine Finset.sum_eq_zero fun j hj => Finset.sum_eq_zero fun k hk => ?_
    rw [ite_eq_right (not_not.mpr (Finset.card_le_one.mp h1 j hj k hk))]
  · obtain ⟨b, c, hbc, rfl⟩ := Finset.card_eq_two.mp (le_antisymm hS h)
    rw [ite_eq_left h, Finset.sum_pair hbc, Finset.sum_pair hbc, Finset.sum_pair hbc, Finset.prod_pair hbc]
    simp only [ne_eq, not_true_eq_false, hbc, hbc.symm, not_false_eq_true, ite_true, ite_false]
    ring

/-- **THE TWO READINGS ARE ONE WHERE NO SITE HOLDS MORE THAN TWO**, at every number of walkers: the set's meeting is
    the pairs' at one strength. They part at three on a site. -/
theorem setMeet_few (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (X : κ → τ) (hX : ∀ y, (whoAt X y).card ≤ 2) :
    setMeetOn C κ₀ X = crewMeetOn C (fun _ _ => κ₀) X := by
  unfold setMeetOn crewMeetOn
  refine congrArg (spec C) (funext fun ε => congrArg turn ?_)
  have inner : ∀ y, ∀ j ∈ whoAt X y, (∑ k, if j ≠ k ∧ X j = X k then κ₀ * (sg (ε j) * sg (ε k)) else 0)
      = κ₀ * ∑ k ∈ whoAt X y, if j ≠ k then sg (ε j) * sg (ε k) else 0 := by
    intro y j hj
    have hy : X j = y := (Finset.mem_filter.mp hj).2
    rw [Finset.mul_sum, whoAt, Finset.sum_filter]
    refine Finset.sum_congr rfl fun k _ => ?_
    by_cases h1 : j ≠ k
    · by_cases h2 : X k = y
      · rw [ite_eq_left ⟨h1, hy.trans h2.symm⟩, ite_eq_left h2, ite_eq_left h1]
      · rw [ite_eq_right (fun h => h2 (h.2.symm.trans hy)), ite_eq_right h2]
    · rw [ite_eq_right (fun h => h1 h.1), ite_eq_right h1, mul_zero, ite_self]
  unfold setAngle e2
  rw [← Finset.sum_fiberwise_of_maps_to (s := Finset.univ) (t := Finset.univ.image X) (g := X)
    fun j _ => Finset.mem_image_of_mem X (Finset.mem_univ j), Finset.mul_sum, Finset.sum_div]
  refine Finset.sum_congr rfl fun y _ => ?_
  have s1 : (∑ j ∈ Finset.univ.filter (fun j => X j = y), ∑ k, if j ≠ k ∧ X j = X k then κ₀ * (sg (ε j) * sg (ε k)) else 0)
      = κ₀ * ∑ j ∈ whoAt X y, ∑ k ∈ whoAt X y, if j ≠ k then sg (ε j) * sg (ε k) else 0 := by
    rw [Finset.mul_sum]
    exact Finset.sum_congr rfl (inner y)
  rw [s1, pairs_of_few (whoAt X y) (hX y) fun k => sg (ε k)]
  ring

/-- So at two walkers or fewer the two readings are one rule. -/
theorem setRule_few {ι : Type} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (κ₀ : ℝ) (X : κ → τ) (w : κ → ι)
    (h : Fintype.card κ ≤ 2) : setRuleOn C ϑ κ₀ X w = crewRuleOn C ϑ (fun _ _ => κ₀) X w := by
  unfold setRuleOn crewRuleOn
  rw [setMeet_few C κ₀ X fun y => (Finset.card_le_univ _).trans h]

/-- At the strength zero the set's meeting does nothing. -/
theorem setMeet_zero (C : Matrix (Fin 2) (Fin 2) ℂ) (X : κ → τ) : setMeetOn C 0 X = 1 := by
  unfold setMeetOn setAngle
  simp only [zero_mul, turn_zero]
  exact spec_one C

/-- **THE ORDER OF THE SET'S MEETING AND THE READS IS NO CHOICE**, at every number of walkers and every placement. -/
theorem setRule_order {ι : Type} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (κ₀ : ℝ) (X : κ → τ) (w : κ → ι) :
    setRuleOn C ϑ κ₀ X w = setMeetOn C κ₀ X * tens (fun k => readR C (ϑ (w k))) :=
  reads_spec C (fun k => ϑ (w k)) _

end Sets

/-! ## 5. The walkers under other names -/

section Names

variable {κ κ' : Type} [Fintype κ] [DecidableEq κ] [Fintype κ'] [DecidableEq κ']

/-- A matrix on the walkers' own states, with the walkers under other names. With `κ' = κ` it is `CrewMeet.moved`. -/
def renamed (e : κ ≃ κ') (A : Matrix (κ → SR) (κ → SR) ℂ) : Matrix (κ' → SR) (κ' → SR) ℂ :=
  fun s t => A (s ∘ e) (t ∘ e)

omit [Fintype κ] [DecidableEq κ] in
theorem renamed_eq_moved (π : Equiv.Perm κ) (A : Matrix (κ → SR) (κ → SR) ℂ) : renamed π A = moved π A := rfl

theorem renamed_mul (e : κ ≃ κ') (A B : Matrix (κ → SR) (κ → SR) ℂ) :
    renamed e (A * B) = renamed e A * renamed e B := by
  ext s t
  show ∑ r, A (s ∘ e) r * B r (t ∘ e) = ∑ r : κ' → SR, A (s ∘ e) (r ∘ e) * B (r ∘ e) (t ∘ e)
  exact (Equiv.sum_comp (Equiv.arrowCongr e.symm (Equiv.refl SR)) fun r => A (s ∘ e) r * B r (t ∘ e)).symm

theorem renamed_mulVec (e : κ ≃ κ') (A : Matrix (κ → SR) (κ → SR) ℂ) (v : (κ → SR) → ℂ) :
    (renamed e A *ᵥ fun s => v (s ∘ e)) = fun s => (A *ᵥ v) (s ∘ e) := by
  funext s
  show ∑ r : κ' → SR, A (s ∘ e) (r ∘ e) * v (r ∘ e) = ∑ r, A (s ∘ e) r * v r
  exact Equiv.sum_comp (Equiv.arrowCongr e.symm (Equiv.refl SR)) fun r => A (s ∘ e) r * v r

omit [DecidableEq κ] [DecidableEq κ'] in
theorem renamed_tens (e : κ ≃ κ') (M : κ → Matrix SR SR ℂ) : renamed e (tens M) = tens fun k => M (e.symm k) := by
  ext s t
  show ∏ k, M k (s (e k)) (t (e k)) = ∏ k, M (e.symm k) (s k) (t k)
  refine Fintype.prod_equiv e _ _ fun k => ?_
  rw [Equiv.symm_apply_apply]

theorem renamed_spec (C : Matrix (Fin 2) (Fin 2) ℂ) (e : κ ≃ κ') (f : (κ → Bool) → ℂ) :
    renamed e (spec C f) = spec C fun ε => f (ε ∘ e) := by
  ext s t
  show (∑ ε : κ → Bool, f ε • tens fun k => projOn C (ε k)) (s ∘ e) (t ∘ e)
    = (∑ ε : κ' → Bool, f (ε ∘ e) • tens fun k => projOn C (ε k)) s t
  rw [Matrix.sum_apply, Matrix.sum_apply]
  refine Fintype.sum_equiv (Equiv.arrowCongr e (Equiv.refl Bool)) _ _ fun ε => ?_
  have e1 : (Equiv.arrowCongr e (Equiv.refl Bool)) ε ∘ e = ε := by
    funext k
    show ε (e.symm (e k)) = ε k
    rw [Equiv.symm_apply_apply]
  have e2 : (tens fun k => projOn C ((Equiv.arrowCongr e (Equiv.refl Bool)) ε k)) s t
      = (tens fun k => projOn C (ε k)) (s ∘ e) (t ∘ e) :=
    (congrFun (congrFun (renamed_tens e fun k => projOn C (ε k)) s) t).symm
  show f ε * (tens fun k => projOn C (ε k)) (s ∘ e) (t ∘ e)
    = f ((Equiv.arrowCongr e (Equiv.refl Bool)) ε ∘ e)
      * (tens fun k => projOn C ((Equiv.arrowCongr e (Equiv.refl Bool)) ε k)) s t
  rw [e1, e2]

variable {τ : Type} [DecidableEq τ] {ι : Type}

omit [DecidableEq κ] [DecidableEq κ'] in
/-- The walkers at a site, under their other names. -/
theorem whoAt_renamed (e : κ ≃ κ') (X : κ' → τ) (y : τ) : (whoAt (X ∘ e) y).map e.toEmbedding = whoAt X y := by
  ext k
  simp only [whoAt, Finset.mem_map_equiv, Finset.mem_filter, Finset.mem_univ, true_and, Function.comp_apply,
    Equiv.apply_symm_apply]

omit [DecidableEq κ] [DecidableEq κ'] in
theorem setAngle_renamed (e : κ ≃ κ') (κ₀ : ℝ) (X : κ' → τ) (ε : κ' → Bool) :
    setAngle κ₀ (X ∘ e) (ε ∘ e) = setAngle κ₀ X ε := by
  unfold setAngle
  have im : Finset.univ.image (X ∘ e) = Finset.univ.image X := by
    ext y
    simp only [Finset.mem_image, Finset.mem_univ, true_and, Function.comp_apply]
    exact (e.surjective.exists (p := fun a => X a = y)).symm
  rw [im]
  refine congrArg _ (Finset.sum_congr rfl fun y _ => ?_)
  rw [← whoAt_renamed e X y, Finset.card_map, Finset.prod_map]
  rfl

/-- **THE SET'S MEETING COMMUTES WITH EVERY EXCHANGE OF THE WALKERS**: with the walkers under other names, an exchange
    among them, it is the set's meeting. -/
theorem renamed_setMeet (C : Matrix (Fin 2) (Fin 2) ℂ) (e : κ ≃ κ') (κ₀ : ℝ) (X : κ' → τ) :
    renamed e (setMeetOn C κ₀ (X ∘ e)) = setMeetOn C κ₀ X := by
  unfold setMeetOn
  rw [renamed_spec]
  simp only [setAngle_renamed]

/-- The set's rule with the walkers under other names is the set's rule. -/
theorem renamed_setRule (C : Matrix (Fin 2) (Fin 2) ℂ) (e : κ ≃ κ') (ϑ : ι → ℝ) (κ₀ : ℝ) (X : κ' → τ)
    (w : κ' → ι) : renamed e (setRuleOn C ϑ κ₀ (X ∘ e) (w ∘ e)) = setRuleOn C ϑ κ₀ X w := by
  unfold setRuleOn
  rw [renamed_mul, renamed_tens, renamed_setMeet]
  simp only [Function.comp_apply, Equiv.apply_symm_apply]

/-- And so is the pairs'. -/
theorem renamed_crewRule (C : Matrix (Fin 2) (Fin 2) ℂ) (e : κ ≃ κ') (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ' → τ)
    (w : κ' → ι) : renamed e (crewRuleOn C ϑ g (X ∘ e) (w ∘ e)) = crewRuleOn C ϑ g X w := by
  have h : ∀ ε : κ' → Bool, e2 (fun j k => g (w (e j)) (w (e k))) (X ∘ e) (ε ∘ e)
      = e2 (fun j k => g (w j) (w k)) X ε := by
    intro ε
    unfold e2
    congr 1
    refine Fintype.sum_equiv e _ _ fun j => Fintype.sum_equiv e _ _ fun k => ?_
    simp only [Function.comp_apply, ne_eq, EmbeddingLike.apply_eq_iff_eq]
  unfold crewRuleOn crewMeetOn
  rw [renamed_mul, renamed_tens, renamed_spec]
  simp only [Function.comp_apply, Equiv.apply_symm_apply, h]

variable {G : Type} [AddCommGroup G] {n : ℕ}

/-- A state of the walkers under other names: each keeps its place, its word, its spin and its reader bit. -/
def renamedState (e : κ ≃ κ') (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    Places κ' n → (κ' → ι) → (κ' → SR) → ℂ := fun X w s => Ψ (X ∘ e) (w ∘ e) (s ∘ e)

theorem renamed_hop (e : κ ≃ κ') (z : AddChar G ℂ) (q : κ' → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    crewHop (wordCrew (recordSpins κ') z q) u a m (e k) (renamedState e Ψ)
      = renamedState e (crewHop (wordCrew (recordSpins κ) z fun k => q (e k)) u a m k Ψ) := by
  funext X w s
  have one : ∀ (b : Bool) (α : G) (y : TSite n),
      own (e k) (recordProj a b) (z (total q w (Pi.single (e k) α))
          • renamedState e Ψ (Function.update X (e k) y) w) s
        = own k (recordProj a b) (z (total (fun k => q (e k)) (w ∘ e) (Pi.single k α))
          • Ψ (Function.update (X ∘ e) k y) (w ∘ e)) (s ∘ e) := by
    intro b α y
    refine Finset.sum_congr rfl fun t _ => ?_
    show _ * (z _ * Ψ (Function.update X (e k) y ∘ e) (w ∘ e) (Function.update s (e k) t ∘ e))
      = _ * (z _ * Ψ (Function.update (X ∘ e) k y) (w ∘ e) (Function.update (s ∘ e) k t))
    rw [Function.update_comp_eq_of_injective X e.injective, Function.update_comp_eq_of_injective s e.injective,
      total_single, total_single]
    rfl
  exact congrArg₂ (· + ·) (one true _ _) (one false _ _)

/-- **THE WALKERS' NAMES ARE NO CHOICE**: the walk of the walkers under other names is the walk, under those names, in
    every field on the links, for every table of charges and for a rule that is the same rule under them. -/
theorem renamed_walk (e : κ ≃ κ') (z : AddChar G ℂ) (q : κ' → ι → ℤ)
    (R : Places κ n → (κ → ι) → Matrix (κ → SR) (κ → SR) ℂ)
    (R' : Places κ' n → (κ' → ι) → Matrix (κ' → SR) (κ' → SR) ℂ)
    (hR : ∀ X w, renamed e (R (X ∘ e) (w ∘ e)) = R' X w) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    crewWalk (wordCrew (recordSpins κ') z q) (wordwise fun X w v => R' X w *ᵥ v) (ks.map e) u l (renamedState e Ψ)
      = renamedState e (crewWalk (wordCrew (recordSpins κ) z fun k => q (e k))
          (wordwise fun X w v => R X w *ᵥ v) ks u l Ψ) := by
  refine fold_passes (renamedState e) (crewStep _ _ ks u) (crewStep _ _ (ks.map e) u) (fun s Φ => ?_) l Ψ
  unfold crewStep
  rw [List.foldl_map]
  have hops := fold_passes (renamedState e)
    (fun k Φ => crewHop (wordCrew (recordSpins κ) z fun k => q (e k)) u s.axis s.size k Φ)
    (fun k Φ => crewHop (wordCrew (recordSpins κ') z q) u s.axis s.size (e k) Φ)
    (fun k Φ => renamed_hop e z q u s.axis s.size k Φ) ks Φ
  rw [hops]
  funext X w
  show R' X w *ᵥ (fun s => _) = fun s => (R (X ∘ e) (w ∘ e) *ᵥ _) (s ∘ e)
  rw [← hR, ← renamed_mulVec]
  rfl

/-- **THE SET'S RULE TREATS THE WALKERS ALIKE, AT EVERY NUMBER OF THEM**: it commutes with every exchange of the
    record's walkers. -/
theorem setRule_alike (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (κ₀ : ℝ) (π : Equiv.Perm κ)
    (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    exchange (recordAlike κ) π (crewRule (wordwise fun X w v => setRuleOn C ϑ κ₀ X w *ᵥ v) Ψ)
      = crewRule (wordwise fun X w v => setRuleOn C ϑ κ₀ X w *ᵥ v) (exchange (recordAlike κ) π Ψ) := by
  funext X w
  show (fun s => (setRuleOn C ϑ κ₀ (X ∘ π) (w ∘ π) *ᵥ Ψ (X ∘ π) (w ∘ π)) (s ∘ π))
    = setRuleOn C ϑ κ₀ X w *ᵥ fun s => Ψ (X ∘ π) (w ∘ π) (s ∘ π)
  rw [← renamed_mulVec, renamed_setRule]

/-- **SO A STATE STAYS OF ITS KIND UNDER THE SET'S RULE TOO**, at every number of the record's walkers, where one table
    of whole-number charges serves them all: on the torus of every side, in every field on its links. -/
theorem set_kind_kept (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (κ₀ : ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (ε : Equiv.Perm κ → ℂ) (u : TLinks n G) (l : List SubStep) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    (hΨ : OfKind (recordAlike κ) ε Ψ) :
    OfKind (recordAlike κ) ε (crewWalk (wordCrew (recordSpins κ) z fun _ => q)
      (wordwise fun X w v => setRuleOn C ϑ κ₀ X w *ᵥ v) (everyone κ) u l Ψ) :=
  kind_kept (recordAlike κ) z q ε _ (setRule_alike C ϑ κ₀)
    (fun X c v => funext fun w => Matrix.mulVec_smul (setRuleOn C ϑ κ₀ X w) c (v w)) u l Ψ hΨ

end Names

/-! ## 6. One walker, two walkers -/

section Few

variable {ι G : Type} [AddCommGroup G]

/-- ENCOUNTER-1's one walker with its reader, as a crew of one: a state for every word. -/
def oneOf (F : (Fin 1 → ι) → Encounter.LR → ℂ) : Places (Fin 1) 3 → (Fin 1 → ι) → (Fin 1 → SR) → ℂ :=
  fun X w s => F w ((X 0, (s 0).1), (s 0).2)

/-- Every state of a crew of one is such a state, of one `F` and no other. -/
theorem oneOf_bijective : Function.Bijective (oneOf (ι := ι)) := by
  constructor
  · intro F F' h
    funext w p
    obtain ⟨⟨y, t⟩, c⟩ := p
    exact congrFun (congrFun (congrFun h fun _ => y) w) fun _ => (t, c)
  · intro Ψ
    refine ⟨fun w p => Ψ (fun _ => p.1.1) w fun _ => (p.1.2, p.2), ?_⟩
    funext X w s
    show Ψ (fun _ => X 0) w (fun _ => ((s 0).1, (s 0).2)) = Ψ X w s
    have h1 : (fun _ : Fin 1 => X 0) = X := funext fun k => congrArg X (Subsingleton.elim 0 k)
    have h2 : (fun _ : Fin 1 => ((s 0).1, (s 0).2)) = s := funext fun k => congrArg s (Subsingleton.elim 0 k)
    rw [h1, h2]

theorem oneOf_free (F : (Fin 1 → ι) → Encounter.LR → ℂ) : oneOf F = free fun w _ => F w := by
  funext X w s
  show _ = ∏ k : Fin 1, atSite (F w) (X k) (s k)
  rw [Fin.prod_univ_one]
  rfl

/-- **ONE WALKER UNDER THE RULE IS ENCOUNTER-1's LONE WALKER**, over the beat's fifteen hops, for every state, at every
    table of read angles and of strengths: the matrix is `Encounter.loneBeat` at the word's read angle. -/
theorem one_is_lone (z : AddChar G ℂ) (q : Fin 1 → ι → ℤ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (F : (Fin 1 → ι) → Encounter.LR → ℂ) :
    crewWalk (wordCrew (recordSpins (Fin 1)) z q) (wordwise fun X w v => crewRuleOn Encounter.colour ϑ g X w *ᵥ v)
        (everyone (Fin 1)) (fun _ _ => 0) beat (oneOf F)
      = oneOf fun w => Encounter.loneBeat (ϑ (w 0)) *ᵥ F w := by
  have r : (fun (X : Places (Fin 1) 3) (w : Fin 1 → ι) (v : (Fin 1 → SR) → ℂ) =>
      crewRuleOn Encounter.colour ϑ g X w *ᵥ v) = fun X w v => readsOnly ϑ X w *ᵥ v := by
    funext X w v
    rw [crewRule_lone]
    rfl
  rw [r, oneOf_free, oneOf_free, free_beat]
  refine congrArg free (funext fun w => funext fun j => ?_)
  rw [Subsingleton.elim j 0]

/-- The first of the two walkers under the name `0`, the second under `1`. -/
def firstSecond : Bool ≃ Fin 2 where
  toFun b := if b then 0 else 1
  invFun k := decide (k = 0)
  left_inv b := by cases b <;> rfl
  right_inv k := by fin_cases k <;> rfl

/-- ENCOUNTER-1's pair, as a crew of two: a state for every two words. -/
def twoOf (F : (Fin 2 → ι) → Encounter.PR → ℂ) : Places (Fin 2) 3 → (Fin 2 → ι) → (Fin 2 → SR) → ℂ :=
  fun X w s => F w (((X 0, (s 0).1), (s 0).2), ((X 1, (s 1).1), (s 1).2))

theorem pair_eta {α : Type} (f : Fin 2 → α) : (fun k : Fin 2 => if k = 0 then f 0 else f 1) = f := by
  funext k
  fin_cases k <;> rfl

/-- Every state of a crew of two is such a state, of one `F` and no other. -/
theorem twoOf_bijective : Function.Bijective (twoOf (ι := ι)) := by
  constructor
  · intro F F' h
    funext w p
    obtain ⟨⟨⟨y₁, t₁⟩, c₁⟩, ⟨⟨y₂, t₂⟩, c₂⟩⟩ := p
    exact congrFun (congrFun (congrFun h fun k => if k = 0 then y₁ else y₂) w)
      fun k => if k = 0 then (t₁, c₁) else (t₂, c₂)
  · intro Ψ
    refine ⟨fun w p => Ψ (fun k => if k = 0 then p.1.1.1 else p.2.1.1) w
      fun k => if k = 0 then (p.1.1.2, p.1.2) else (p.2.1.2, p.2.2), ?_⟩
    funext X w s
    show Ψ (fun k => if k = 0 then X 0 else X 1) w (fun k => if k = 0 then s 0 else s 1) = Ψ X w s
    rw [pair_eta, pair_eta]

/-- The crew of two at its two sites is the pair's state there. -/
theorem onSites_twoOf (F : (Fin 2 → ι) → Encounter.PR → ℂ) (X : Places (Fin 2) 3) (w : Fin 2 → ι) (s : Fin 2 → SR) :
    onSites (F w) ((X ∘ firstSecond) true) ((X ∘ firstSecond) false) (s 0, s 1) = twoOf F X w s := rfl

/-- **TWO WALKERS UNDER THE RULE ARE ENCOUNTER-1's PAIR**, over the beat's fifteen hops, for every state, at one read
    angle and one strength: the matrix is `Encounter.pairBeat`. -/
theorem two_is_pair (z : AddChar G ℂ) (q : Fin 2 → ι → ℤ) (θ κ₀ : ℝ) (F : (Fin 2 → ι) → Encounter.PR → ℂ) :
    crewWalk (wordCrew (recordSpins (Fin 2)) z q)
        (wordwise fun X w v => crewRuleOn Encounter.colour (fun _ => θ) (fun _ _ => κ₀) X w *ᵥ v)
        (everyone (Fin 2)) (fun _ _ => 0) beat (twoOf F)
      = twoOf fun w => Encounter.pairBeat θ κ₀ *ᵥ F w := by
  let Φ : TSite 3 → TSite 3 → (Bool → ι) → (Bool → SR) → ℂ := fun y₁ y₂ w s =>
    F (w ∘ firstSecond.symm) (((y₁, (s true).1), (s true).2), ((y₂, (s false).1), (s false).2))
  have back : ∀ w : Fin 2 → ι, (w ∘ firstSecond) ∘ firstSecond.symm = w := fun w => by
    funext k
    exact congrArg w (firstSecond.apply_symm_apply k)
  have start : twoOf F = renamedState firstSecond fun X => Φ (X true) (X false) := by
    funext X w s
    show F w _ = F ((w ∘ firstSecond) ∘ firstSecond.symm) _
    rw [back]
    rfl
  have perm : (everyone (Fin 2)).Perm ([true, false].map firstSecond) := by
    refine (List.perm_ext_iff_of_nodup (Finset.nodup_toList _) (by decide)).mpr fun k => ?_
    refine ⟨fun _ => ?_, fun _ => Finset.mem_toList.mpr (Finset.mem_univ k)⟩
    fin_cases k <;> decide
  rw [crew_order _ _ perm, start,
    renamed_walk firstSecond z q (fun X w => crewRuleOn Encounter.colour (fun _ => θ) (fun _ _ => κ₀) X w)
      (fun X w => crewRuleOn Encounter.colour (fun _ => θ) (fun _ _ => κ₀) X w)
      (fun X w => renamed_crewRule Encounter.colour firstSecond (fun _ => θ) (fun _ _ => κ₀) X w)]
  funext X w s
  have pair := congrFun (congrFun (congrFun (crew_two_is_encounter θ κ₀ z (fun b => q (firstSecond b))
    (fun _ _ => (0 : G)) beat Φ) (X ∘ firstSecond)) (w ∘ firstSecond)) (s 0, s 1)
  have sites : (fun (y₁ y₂ : TSite 3) (w : Bool → ι) => asPair (Φ y₁ y₂ w))
      = fun y₁ y₂ w => onSites (F (w ∘ firstSecond.symm)) y₁ y₂ := rfl
  rw [sites, frozen_beat] at pair
  have spins : (fun b : Bool => if b then s 0 else s 1) = s ∘ firstSecond := by
    funext b
    cases b <;> rfl
  have named : ∀ Ψ : Places Bool 3 → (Bool → ι) → (Bool → SR) → ℂ,
      renamedState firstSecond Ψ X w s = asPair (Ψ (X ∘ firstSecond) (w ∘ firstSecond)) (s 0, s 1) := by
    intro Ψ
    show Ψ _ _ (s ∘ firstSecond) = Ψ _ _ fun b : Bool => if b then s 0 else s 1
    rw [spins]
  rw [named]
  refine pair.trans ?_
  beta_reduce
  rw [back]
  exact onSites_twoOf (fun w => Encounter.pairBeat θ κ₀ *ᵥ F w) X w s

end Few

/-! ## 7. The space of any number of walkers as one type -/

section Crowd

variable {ι G : Type} [AddCommGroup G]

/-- **The box with any number of walkers on it**: how many there are, and where each stands, with its word, its spin and
    its reader bit. A function on it is the finite-density state's amplitudes, `H_0 + H_1 + H_2 + H_3 + ...`. -/
abbrev Crowd (ι : Type) := Σ N : ℕ, Places (Fin N) 3 × (Fin N → ι) × (Fin N → SR)

/-- A rule at every number of walkers. -/
abbrev Rules (ι : Type) := ∀ N : ℕ, Places (Fin N) 3 → (Fin N → ι) → Matrix (Fin N → SR) (Fin N → SR) ℂ

/-- The pairs' reading at every number of walkers. -/
noncomputable def pairsRule (ϑ : ι → ℝ) (g : ι → ι → ℝ) : Rules ι :=
  fun _ X w => crewRuleOn Encounter.colour ϑ g X w

/-- The set's reading at every number of walkers. -/
noncomputable def setsRule (ϑ : ι → ℝ) (κ₀ : ℝ) : Rules ι := fun _ X w => setRuleOn Encounter.colour ϑ κ₀ X w

/-- The part of a state with `N` walkers. -/
def row (N : ℕ) (Φ : Crowd ι → ℂ) : Places (Fin N) 3 → (Fin N → ι) → (Fin N → SR) → ℂ := fun X w s => Φ ⟨N, X, w, s⟩

/-- **ONE BEAT ON THE WHOLE SPACE**: at every number of walkers, all of them hop and the rule acts, fifteen times. -/
noncomputable def crowdBeat (z : AddChar G ℂ) (q : ι → ℤ) (R : Rules ι) (Φ : Crowd ι → ℂ) : Crowd ι → ℂ :=
  fun c => crewWalk (wordCrew (recordSpins (Fin c.1)) z fun _ => q) (wordwise fun X w v => R c.1 X w *ᵥ v)
    (everyone (Fin c.1)) (fun _ _ => 0) beat (row c.1 Φ) c.2.1 c.2.2.1 c.2.2.2

/-- **THE BEAT KEEPS THE NUMBER OF WALKERS**: the part with `N` of them goes by the walk of `N`, and by nothing else. -/
theorem row_beat (z : AddChar G ℂ) (q : ι → ℤ) (R : Rules ι) (Φ : Crowd ι → ℂ) (N : ℕ) :
    row N (crowdBeat z q R Φ)
      = crewWalk (wordCrew (recordSpins (Fin N)) z fun _ => q) (wordwise fun X w v => R N X w *ᵥ v)
          (everyone (Fin N)) (fun _ _ => 0) beat (row N Φ) := rfl

/-- A state is its parts. -/
theorem rows_ext (Φ Φ' : Crowd ι → ℂ) (h : ∀ N, row N Φ = row N Φ') : Φ = Φ' := by
  funext c
  obtain ⟨N, X, w, s⟩ := c
  exact congrFun (congrFun (congrFun (h N) X) w) s

/-- **THE TWO READINGS ARE ONE RULE AT NONE, ONE AND TWO WALKERS.** -/
theorem readings_agree (ϑ : ι → ℝ) (κ₀ : ℝ) (N : ℕ) (hN : N ≤ 2) :
    setsRule ϑ κ₀ N = pairsRule ϑ (fun _ _ => κ₀) N := by
  funext X w
  exact setRule_few Encounter.colour ϑ κ₀ X w (by rwa [Fintype.card_fin])

/-- **ROW 0: WITH NO WALKER THERE IS NOTHING TO DO.** -/
theorem row_none (z : AddChar G ℂ) (q : ι → ℤ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (Φ : Crowd ι → ℂ) :
    row 0 (crowdBeat z q (pairsRule ϑ g) Φ) = row 0 Φ := by
  have rule : ∀ (X : Places (Fin 0) 3) (w : Fin 0 → ι), pairsRule ϑ g 0 X w = 1 := by
    intro X w
    unfold pairsRule
    rw [crewRule_lone]
    have e : (fun k : Fin 0 => readR Encounter.colour (ϑ (w k))) = fun _ => 1 := funext fun k => k.elim0
    rw [e, tens_one]
  have none : everyone (Fin 0) = [] := List.eq_nil_iff_forall_not_mem.mpr fun k => k.elim0
  rw [row_beat, none]
  have step : ∀ (s : SubStep) (Ψ : Places (Fin 0) 3 → (Fin 0 → ι) → (Fin 0 → SR) → ℂ),
      crewStep (wordCrew (recordSpins (Fin 0)) z fun _ => q) (wordwise fun X w v => pairsRule ϑ g 0 X w *ᵥ v) []
        (fun _ _ => (0 : G)) s Ψ = Ψ := by
    intro s Ψ
    funext X w
    show pairsRule ϑ g 0 X w *ᵥ Ψ X w = Ψ X w
    rw [rule, Matrix.one_mulVec]
  have all : ∀ (l : List SubStep) (Ψ : Places (Fin 0) 3 → (Fin 0 → ι) → (Fin 0 → SR) → ℂ),
      crewWalk (wordCrew (recordSpins (Fin 0)) z fun _ => q) (wordwise fun X w v => pairsRule ϑ g 0 X w *ᵥ v) []
        (fun _ _ => (0 : G)) l Ψ = Ψ := by
    intro l
    induction l with
    | nil => exact fun _ => rfl
    | cons s l ih => exact fun Ψ => by rw [crewWalk_cons, step, ih]
  exact all beat _

/-- **WITH NO MEETING THE PART WITH `N` WALKERS IS THE LONE WALKERS' PRODUCT**, at every `N`, three among them: a start
    in which each walker has a state of its own goes, each by the lone beat at its own word's read angle. Both readings
    at strength zero are that rule. -/
theorem row_free (z : AddChar G ℂ) (q : ι → ℤ) (ϑ : ι → ℝ) (Φ : Crowd ι → ℂ) (N : ℕ)
    (f : (Fin N → ι) → Fin N → Encounter.LR → ℂ) (h : row N Φ = free f) :
    row N (crowdBeat z q (pairsRule ϑ fun _ _ => 0) Φ) = (free fun w j => Encounter.loneBeat (ϑ (w j)) *ᵥ f w j)
      ∧ row N (crowdBeat z q (setsRule ϑ 0) Φ) = free fun w j => Encounter.loneBeat (ϑ (w j)) *ᵥ f w j := by
  have rp : pairsRule ϑ (fun _ _ => 0) N = readsOnly ϑ := by
    funext X w
    show tens _ * crewMeetOn Encounter.colour (fun _ _ => (0 : ℝ)) X = _
    rw [crewMeet_zero, Matrix.mul_one]
    rfl
  have rs : setsRule ϑ 0 N = readsOnly ϑ := by
    funext X w
    show tens _ * setMeetOn Encounter.colour 0 X = _
    rw [setMeet_zero, Matrix.mul_one]
    rfl
  rw [row_beat, row_beat, rp, rs, h, free_beat]
  exact ⟨rfl, rfl⟩

/-- **THE ROWS OF THE WHOLE SPACE, UNDER EITHER READING**, at one read angle and one strength: with no walker nothing
    happens, one walker goes by `Encounter.loneBeat`, two by `Encounter.pairBeat`. -/
theorem crowd_rows (z : AddChar G ℂ) (q : ι → ℤ) (θ κ₀ : ℝ) (Φ : Crowd ι → ℂ) (R : Rules ι)
    (hR : R = pairsRule (fun _ => θ) (fun _ _ => κ₀) ∨ R = setsRule (fun _ => θ) κ₀) :
    row 0 (crowdBeat z q R Φ) = row 0 Φ
      ∧ (∀ F, row 1 Φ = oneOf F → row 1 (crowdBeat z q R Φ) = oneOf fun w => Encounter.loneBeat θ *ᵥ F w)
      ∧ (∀ F, row 2 Φ = twoOf F → row 2 (crowdBeat z q R Φ) = twoOf fun w => Encounter.pairBeat θ κ₀ *ᵥ F w) := by
  have few : ∀ N ≤ 2, row N (crowdBeat z q R Φ)
      = row N (crowdBeat z q (pairsRule (fun _ => θ) fun _ _ => κ₀) Φ) := by
    intro N hN
    rcases hR with rfl | rfl
    · rfl
    · rw [row_beat, row_beat, readings_agree (fun _ => θ) κ₀ N hN]
  refine ⟨?_, fun F h => ?_, fun F h => ?_⟩
  · rw [few 0 (by omega), row_none]
  · rw [few 1 (by omega), row_beat, h]
    exact one_is_lone z (fun _ => q) (fun _ => θ) (fun _ _ => κ₀) F
  · rw [few 2 (by omega), row_beat, h]
    exact two_is_pair z (fun _ => q) θ κ₀ F

/-- **AND THREE WALKERS: THE READINGS PART ONLY WHERE ALL THREE SHARE A SITE.** At every other placement they are one
    rule. -/
theorem readings_agree_unless_three (ϑ : ι → ℝ) (κ₀ : ℝ) (X : Places (Fin 3) 3) (w : Fin 3 → ι)
    (hX : ¬ (X 0 = X 1 ∧ X 1 = X 2)) : setsRule ϑ κ₀ 3 X w = pairsRule ϑ (fun _ _ => κ₀) 3 X w := by
  show tens _ * setMeetOn Encounter.colour κ₀ X = tens _ * crewMeetOn Encounter.colour (fun _ _ => κ₀) X
  rw [setMeet_few Encounter.colour κ₀ X]
  intro y
  by_contra h
  have full : whoAt X y = Finset.univ := Finset.eq_univ_of_card _ (le_antisymm (Finset.card_le_univ _)
    (by rw [Fintype.card_fin]; omega))
  have here : ∀ k, X k = y := fun k => (Finset.mem_filter.mp (full ▸ Finset.mem_univ k : k ∈ whoAt X y)).2
  exact hX ⟨(here 0).trans (here 1).symm, (here 1).trans (here 2).symm⟩

/-- Where all three share a site the set's rule is the reads after `CrewMeet.crewSetOn`. -/
theorem sets_together (ϑ : ι → ℝ) (κ₀ : ℝ) (X : Places (Fin 3) 3) (w : Fin 3 → ι) (hX : ∀ j k, X j = X k) :
    setsRule ϑ κ₀ 3 X w = tens (fun k => readR Encounter.colour (ϑ (w k))) * crewSetOn Encounter.colour κ₀ := by
  show tens _ * setMeetOn Encounter.colour κ₀ X = _
  rw [setMeet_together Encounter.colour κ₀ X hX (by rw [Fintype.card_fin]; omega)]

end Crowd

/-! ## 8. Planted false forms

Each is refused by Lean. -/

/- PLANTED FALSE (must fail): each walker by the lone beat of the first walker's word.
theorem free_beat_planted {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ϑ : ι → ℝ) (k₀ : κ) (f : (κ → ι) → κ → Encounter.LR → ℂ) :
    crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => readsOnly ϑ X w *ᵥ v) (everyone κ)
        (fun _ _ => 0) beat (free f)
      = free fun w j => Encounter.loneBeat (ϑ (w k₀)) *ᵥ f w j := by
  with_reducible exact free_beat z q ϑ f
-/

/- PLANTED FALSE (must fail): the two readings one rule at every placement.
theorem setMeet_few_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (X : κ → τ) :
    setMeetOn C κ₀ X = crewMeetOn C (fun _ _ => κ₀) X := by
  with_reducible exact setMeet_few C κ₀ X
-/

/- PLANTED FALSE (must fail): the two readings one rule at three walkers.
theorem readings_agree_planted {ι : Type} (ϑ : ι → ℝ) (κ₀ : ℝ) (N : ℕ) (hN : N ≤ 3) :
    setsRule ϑ κ₀ N = pairsRule ϑ (fun _ _ => κ₀) N := by
  with_reducible exact readings_agree ϑ κ₀ N hN
-/

/- PLANTED FALSE (must fail): the walkers' places renamed and their words left.
theorem renamed_setRule_planted {κ κ' τ ι : Type} [Fintype κ] [DecidableEq κ] [Fintype κ'] [DecidableEq κ']
    [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (e : κ ≃ κ') (ϑ : ι → ℝ) (κ₀ : ℝ) (X : κ' → τ) (w : κ' → ι)
    (w' : κ → ι) : renamed e (setRuleOn C ϑ κ₀ (X ∘ e) w') = setRuleOn C ϑ κ₀ X w := by
  with_reducible exact renamed_setRule C e ϑ κ₀ X w
-/

/- PLANTED FALSE (must fail): two walkers, the pair's beat at twice the strength.
theorem two_is_pair_planted {ι G : Type} [AddCommGroup G] (z : AddChar G ℂ) (q : Fin 2 → ι → ℤ) (θ κ₀ : ℝ)
    (F : (Fin 2 → ι) → Encounter.PR → ℂ) :
    crewWalk (wordCrew (recordSpins (Fin 2)) z q)
        (wordwise fun X w v => crewRuleOn Encounter.colour (fun _ => θ) (fun _ _ => κ₀) X w *ᵥ v)
        (everyone (Fin 2)) (fun _ _ => 0) beat (twoOf F)
      = twoOf fun w => Encounter.pairBeat θ (2 * κ₀) *ᵥ F w := by
  with_reducible exact two_is_pair z q θ κ₀ F
-/

/- PLANTED FALSE (must fail): one walker that the meeting's strength reaches.
theorem one_is_lone_planted {ι G : Type} [AddCommGroup G] (z : AddChar G ℂ) (q : Fin 1 → ι → ℤ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (F : (Fin 1 → ι) → Encounter.LR → ℂ) :
    crewWalk (wordCrew (recordSpins (Fin 1)) z q) (wordwise fun X w v => crewRuleOn Encounter.colour ϑ g X w *ᵥ v)
        (everyone (Fin 1)) (fun _ _ => 0) beat (oneOf F)
      = oneOf fun w => Encounter.loneBeat (ϑ (w 0) + g (w 0) (w 0)) *ᵥ F w := by
  with_reducible exact one_is_lone z q ϑ g F
-/

/- PLANTED FALSE (must fail): the beat leaves the part with any number of walkers as it is.
theorem row_none_planted {ι G : Type} [AddCommGroup G] (z : AddChar G ℂ) (q : ι → ℤ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (Φ : Crowd ι → ℂ) (N : ℕ) : row N (crowdBeat z q (pairsRule ϑ g) Φ) = row N Φ := by
  with_reducible exact row_none z q ϑ g Φ
-/

end CIRISHolon.CrewBeat
