/-
# Any number of walkers that meet, in a field on the links

`LinkMeet` takes the two walkers of ENCOUNTER-1. This file takes any number of walkers, a crew, each with a word and a
charge, and any rule for what happens where they stand: the reads, and a meeting of two walkers or of more, at any
strength. It proves which rules pass the local transformation of sites and links and commute with the Gauss constraint.
A rule that leaves the walkers' words as they are does both, and is asked only to pass complex numbers. A linear rule
over finitely many words that hands charge from walker to walker does both when it keeps the charge held at each site.
For the rule that `GANTT.md`'s A9b, A10 and A14 land on, this one condition is enough for what B7a asks of it, wherever
that rule is a linear map of the words and the spins of a fixed number of walkers at their places. Each walker's read
built of hops, `LinkJoin.linkShare`'s with the links on its hops, passes both as well where the share it takes does.

The ground is the torus of side `n` with its own links, and side `0` is the grid (`side_zero`). The sum of 3
(`crewSector_total`), all of 4, the lengthwise field and the twist of 5 and 7, and the two forms of 9
(`crewFluxRead_wave`, `moves_wave`) are for a finite torus. All else holds on both.

## PROVED

1. `crew_gauge`: THE LOCAL TRANSFORMATION PASSES ANY NUMBER OF WALKERS THAT MEET, for every field on the links, every
   function of the sites, every list of sub-steps and every rule that passes the crew's turns: at every places it
   commutes with the angles that are equal for walkers that share a site (`KeepsCrew`). `crewRule_covariant_iff`: a rule
   is covariant exactly when it does.
2. `crew_gauge_words`, `wordwise_commutes`: A RULE THAT LEAVES THE WORDS AS THEY ARE PASSES BOTH, and is asked only to
   pass complex numbers. Its form and its strength are free at every places and words: on the charges of the walkers
   that meet, on how many they are, with an exchange of their spins or without. A copy index that a walker carries
   beside its word is a part of its state (`Spins.beside`), and a rule that acts on it is of this kind. `record_gauge`,
   `record_commutes`: so for the record's own walkers every matrix on their spins and reader bits passes both. The rules
   that ENCOUNTER-1's stake names for A9b-2 are of this kind: its two readings of three walkers at a site, pair by pair
   and as one set, and the full pair contact with its exchange term at the word charge.
3. `crew_commutes_gauss`, `crewFluxRule_commutes_iff`: THE CONSTRAINT. With the links' own field in the amplitude the
   walk commutes with every number read off the crew's Gauss function, a projector on a sector among them, for a rule
   that does so; and a linear rule over finitely many words does so exactly when it keeps the charge held at every site.
   `keepsHeld_keepsCrew`: the same condition gives 1, for whole-number charges and every character of the angles.
   `handover_keepsHeld`: where one table of charges serves the walkers, a meeting that hands the words of two of them at
   one site across, with any two numbers, meets it, whoever else is there. The transformation alone asks less where the
   character has a period: at quarter turns a relabelling of a pair passes it that moves the total by a multiple of four
   units (`LinkJoin.relabel_keepsPair_quarter_iff`), and the constraint does not let it by. `crewSector_total`: over a
   finite torus the crew's Gauss function sums to minus the crew's total charge, so there Gauss's law with no background
   holds only for a crew whose charges cancel.
4. `crewWave_gauge`, `crewFlux_wave`: ON A FINITE TORUS THE CONSTRAINT GENERATES THE TRANSFORMATION, with nothing asked
   of the angles, the site function or the links' own field; the charges and that field are counted in whole numbers. On
   the wave of any angles the walk with that field is the walk in those angles, for a rule that passes complex numbers.
5. `crew_level`, `crew_lengthwise`, `crew_twist_period`: WHAT `GANTT.md`'s B11 VERIFIES ON A RUN, HERE FOR THE LEVELS OF
   ANY NUMBER OF WALKERS THAT MEET, so at any density of them on a finite torus, for every rule that passes the crew's
   turns. No site function moves a level: the Ward identity in its finite form. The links' angles stand whole in the
   hop, so the current's contact term is in it. A field on the links along one axis that depends on the place along that
   axis alone and sums to zero round the torus, a wave along its own axis among them, moves none. A uniform angle more
   on every link moves none when its `n` steps round the torus turn no charge, as `2π/n` at the phase (`phase_twist`).
6. `crew_order`: the order in which the walkers hop is no choice.
7. `exchange_walk`, `kind_kept`, `exchange_gauge`, `held_exchanged`: THE STATISTICS. For alike walkers that all hop at
   every sub-step, with one table of charges and a rule that treats them alike, the exchange passes the walk, and where
   the rule passes complex numbers a state stays of its kind; the transformation commutes with the exchange and the
   constraint does not see it. `kindLevels_gauge`, `kindLevels_lengthwise`, `kindLevels_twist`: so 5 holds for the
   levels of each kind. `kind_states_onto`: and a site function takes the states of a kind at a level one to one onto
   those at that level in the changed field, so how many there are is the same too. `kindLevels_response`: the second
   response of every number read off the set of a kind's levels, to a site function's change of the links and to any
   other field on them, is zero. `one_to_a_mode`, `most_four_on_a_site`: in the kind that an exchange multiplies by its
   sign no two of the record's walkers share a site, a word and a state of spin and reader bit, so at most four of one
   word stand on a site.
8. `pair_is_crew`: ENCOUNTER-1's PAIR IS THE CREW OF TWO, for charges that act by numbers (`LinkMeet.ByNumbers`), on the
   torus of every side and in every field on its links. `recordSpins`, `recordAlike`: its walkers, any number of them,
   each with a spin and a reader bit of its own; `record_pair`: at two they are that pair. `pairRule_alike`,
   `pair_kind_kept`: its meeting and reads treat the two alike, so with one table of whole-number charges a state of
   that pair stays of its kind.
   `siteSpins`, `site_passes`: with one reader bit at every site instead, shared by whoever stands there, the other
   place that A9a's record gives a kept reader, 2 holds as it is; and in the kind of 7 at most two of one word stand on
   a site (`most_two_on_a_site`).
9. `moves_gauge`, `moves_commute`: THE TRANSFORMATION PASSES EVERY BEAT MADE OF MOVES THAT IT PASSES, each move its own,
   and with the links' own field in the amplitude every beat made of moves that commute with the constraint commutes
   with it. So a rule that changes from hop to hop, a read once a frame and a meeting between two walkers' hops are in 1
   where each rule passes the crew's turns (`step_passes`), and in 3 where each commutes with the constraint
   (`crew_commutes_gauss`, at one sub-step). `read_passes`, `crewFluxRead_mul`: and EACH WALKER'S READ BUILT OF HOPS is
   such a move where its share is such a rule, a number times the value for one, for every hop of the read, with the
   links on it: `LinkJoin.linkShare`'s read, at any number of walkers (`LinkTime.solo_share`). `crewFluxRead_wave`,
   `moves_wave`: on a finite torus, for whole-number charges, the two forms of a read are one where its share passes
   complex numbers, and the two forms of a beat are one where each move's are.

## WHAT THIS DOES NOT GIVE

* The rule. `GANTT.md`'s A9b derives the encounter at every occupancy, A10 whether a meeting acts on the copy index or
  changes a charge, and A14 the one rule; here the rule is free, and what is proved is the condition on it. The kind the
  walkers are of, the place of the reader bit and the modes of a cell are A9a's. Nothing here chooses a kind: 7 holds
  for each.
* A field that changes along the beat. The angles on the links stand still here; `LinkTime` has a field of its own at
  each sub-step, and links in time.
* The levels and the statistics of a beat with a read built of hops: 5 and 7 are of the walk with one rule where the
  walkers stand after every sub-step. For every beat of 9 `LinkTime.time_level` has the first line of 5, and
  `LinkTime.timeLevels_changed` has it for the levels of each kind. `LinkTime.time_kind`: a state stays of its kind
  where every move keeps the kind; that the reads of all the walkers, one after another, do so is not stated.
* The run of `GANTT.md`'s B11: its instrument, the planted fault that drops the current's contact term, and the twist's
  average. The contact term (`conformance/unify/RCA_GAUGE_CONE1_STAKE.md`, P-GC1) is, on RCA-GAUGE-CONE-1's instrument,
  the beat's own change at second order in the links' angles, as `LinkSea` has it, and not the walkers' meeting.
* A walk that makes or unmakes walkers. The number of walkers is the crew's, and it stays.
* A number. 5 says which changes of the links move no level; how far a field that is none of these moves one is a run's.
* Whether the links have a step of their own or an action induced by the walkers (`GANTT.md`, B7b).
* What the charge is. It is a label on a walker's components, as in the other link files.

## RELATIONAL

The thing is the set: all the walkers and the one field on the links. The transformation turns the walkers and the links
together; with the links left as they were it is a false claim, and it is planted (`crew_gauge_planted`). The reader is
in the state: each of the record's walkers has its own kept bit. Two joints are held, as in `LinkMeet`: the crew's own,
which a meeting writes in the walkers and their reader bits, and the links' own field, which every walker's charge
writes. The Gauss function that the walk commutes with is the crew's, and with the walkers' own charges left out of it
the claim is false (`crew_commutes_gauss_planted`). Two walkers' own charges are not kept where they hand one across;
the charge held at the site is.

## CREDIT

The walkers, their reader bits and the box: ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`). The two places of
the kept reader, that an operator blind to the labels keeps both kinds on a cell of finitely many modes, and the count
of the states of each kind there: A9a's LOCAL-STATE-2 (`LocalState.lean`: `LocalStateDraft.ReaderPlace`,
`LocalStateDraft.sector_closed_of_relabel`, `LocalStateDraft.sector_rank_plus`, `LocalStateDraft.sector_rank_minus`).
Any number of particles that move on a lattice by unitary steps and act on each other: Meyer (1996);
Boghosian and Taylor (1997); at a site they share, Bisio, D'Ariano, Perinotti and Tosini (2018), and for two of them the
sources that `LinkMeet` names. An automaton of many particles with a field on its links whose step commutes with the
gauge transformations, and Gauss's law as the condition on the physical states: Arrighi, Bény and Farrelly (2020); one
in three directions with exact gauge invariance: Eon, Di Molfetta, Magnifico and Arrighi (2023); the generator of an
automaton's gauge transformations, with which its step commutes: Gupta and Short (2026). Convergent findings. Gauss's
law as the operator that the evolution commutes with and as the generator of the local transformation: Kogut and
Susskind (1975). The Ward identity: Ward (1950); Takahashi (1957). The period of the levels of electrons that act on
each other in the flux through a ring: Byers and Yang (1961). One to a mode: Pauli (1925); as the property of a state
that an exchange multiplies by its sign: Heisenberg (1926); Dirac (1926). What was read of each source, and which has a
row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/

import CIRISHolon.LinkMeet

namespace CIRISHolon.LinkCrew

open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet

noncomputable section

/-! ## 1. The ground: the torus of every side, side 0 the grid -/

/-- **The torus of side `0` is the grid**: a move there is the grid's move. -/
theorem side_zero (a : Axis) (m : ℤ) (x : Site) : tmove (n := 0) a m x = move a m x := by
  funext b
  show tmove (n := 0) a m x b = if b = a then x b + m else x b
  by_cases hb : b = a
  · subst hb
    rw [if_pos rfl]
    exact congrArg (fun t : ℤ => x b + t) (Pi.single_eq_same (f := fun _ : Axis => ZMod 0) b (Int.cast m))
  · rw [if_neg hb]
    exact (congrArg (fun t : ℤ => x b + t)
      (Pi.single_eq_of_ne (f := fun _ : Axis => ZMod 0) hb (Int.cast m))).trans (add_zero (x b))

/-- There the angles of a walker's links are the grid's. -/
theorem side_zero_along {G : Type} [AddCommGroup G] (u : Links G) (a : Axis) (w : ℕ) (x : Site) :
    talong (n := 0) u a w x = along u a w x :=
  Finset.sum_congr rfl fun k _ => congrArg (u a) (side_zero a (k : ℤ) x)

/-- There what leaves a site on the links is the grid's divergence. -/
theorem side_zero_div {A : Type} [AddCommGroup A] (E : LinkGauss.Flux A) (x : Site) : tdiv (n := 0) E x = divL E x :=
  Finset.sum_congr rfl fun b _ => congrArg (fun y => E b x - E b y) (side_zero b (-1) x)

/-- The angles of `w` links in the transformed field: the site function at the far end more, at the near end less. -/
theorem talong_tgauge {n : ℕ} {G : Type} [AddCommGroup G] (g : TSite n → G) (u : TLinks n G) (a : Axis)
    (y : TSite n) : ∀ w : ℕ, talong (tgauge g u) a w y = talong u a w y + g (tmove a (w : ℤ) y) - g y
  | 0 => by
    have h : ∀ u' : TLinks n G, talong u' a 0 y = 0 := fun u' => Finset.sum_range_zero _
    rw [h, h, Nat.cast_zero, tmove_zero, zero_add, sub_self]
  | w + 1 => by
    have h : ∀ u' : TLinks n G, talong u' a (w + 1) y = talong u' a w y + u' a (tmove a (w : ℤ) y) :=
      fun u' => Finset.sum_range_succ _ _
    rw [h, h, talong_tgauge g u a y w, Nat.cast_succ]
    show _ + (u a (tmove a (w : ℤ) y) + g (tmove a 1 (tmove a (w : ℤ) y)) - g (tmove a (w : ℤ) y)) = _
    rw [tmove_tmove]
    abel

/-- A map that every step passes, into another list of steps, passes the list. -/
theorem fold_passes {X Y σ : Type} (m : X → Y) (T : σ → X → X) (T' : σ → Y → Y)
    (h : ∀ s Ψ, T' s (m Ψ) = m (T s Ψ)) :
    ∀ (l : List σ) (Ψ : X), l.foldl (fun Φ s => T' s Φ) (m Ψ) = m (l.foldl (fun Φ s => T s Φ) Ψ)
  | [], _ => rfl
  | s :: l, Ψ => by
    show l.foldl (fun Φ s => T' s Φ) (T' s (m Ψ)) = _
    rw [h, fold_passes m T T' h l]
    rfl

/-! ## 2. A crew of walkers in a field on the links -/

/-- **A crew**: any number of walkers `κ` on one value. Each walker has a spin rule of its own and two walkers' rules
    commute. `turn h` is what the angles `h`, one for each walker, do to the value together. -/
structure Crew (κ V G : Type) [AddCommGroup V] [AddCommGroup G] where
  spin : κ → Spin V
  turn : (κ → G) → V → V
  turn_zero : ∀ v, turn 0 v = v
  turn_add : ∀ h h' v, turn (h + h') v = turn h (turn h' v)
  turn_map_add : ∀ h v w, turn h (v + w) = turn h v + turn h w
  turn_up : ∀ h k a v, turn h ((spin k).up a v) = (spin k).up a (turn h v)
  turn_dn : ∀ h k a v, turn h ((spin k).dn a v) = (spin k).dn a (turn h v)
  up_up : ∀ j k, j ≠ k → ∀ a b v, (spin j).up a ((spin k).up b v) = (spin k).up b ((spin j).up a v)
  up_dn : ∀ j k, j ≠ k → ∀ a b v, (spin j).up a ((spin k).dn b v) = (spin k).dn b ((spin j).up a v)
  dn_dn : ∀ j k, j ≠ k → ∀ a b v, (spin j).dn a ((spin k).dn b v) = (spin k).dn b ((spin j).dn a v)

/-- The places of the walkers on the torus of side `n`. -/
abbrev Places (κ : Type) (n : ℕ) := κ → TSite n

section Walk

variable {κ : Type} [DecidableEq κ] {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {n : ℕ}

/-- One walker's hop by `w` along `a` in the angles `u`; the others stay. The part from behind and the part from ahead
    are each turned by that walker's charge through the links it crossed. -/
def crewHop (C : Crew κ V G) (u : TLinks n G) (a : Axis) (w : ℕ) (k : κ) (Ψ : Places κ n → V) : Places κ n → V :=
  fun X =>
    (C.spin k).up a (C.turn (Pi.single k (talong u a w (tmove a (-(w : ℤ)) (X k))))
        (Ψ (Function.update X k (tmove a (-(w : ℤ)) (X k)))))
      + (C.spin k).dn a (C.turn (Pi.single k (-(talong u a w (X k))))
        (Ψ (Function.update X k (tmove a (w : ℤ) (X k)))))

/-- The transformation: every walker's site angle, all of them together. -/
def crewGauge (C : Crew κ V G) (g : TSite n → G) (Ψ : Places κ n → V) : Places κ n → V :=
  fun X => C.turn (fun k => g (X k)) (Ψ X)

/-- The rule at the places: the reads, and the meeting of the walkers that share a site, any number of them. The
    definition asks nothing of a shared site: a coupling of walkers that stand apart is a rule too. -/
def crewRule (K : Places κ n → V → V) (Ψ : Places κ n → V) : Places κ n → V := fun X => K X (Ψ X)

/-- One sub-step: every walker of the list `ks` hops, then the rule acts. -/
def crewStep (C : Crew κ V G) (K : Places κ n → V → V) (ks : List κ) (u : TLinks n G) (s : SubStep)
    (Ψ : Places κ n → V) : Places κ n → V :=
  crewRule K (ks.foldl (fun Φ k => crewHop C u s.axis s.size k Φ) Ψ)

/-- **The crew's walk** along a list of sub-steps in time order; the beat is the list `StraightLine.beat`. -/
def crewWalk (C : Crew κ V G) (K : Places κ n → V → V) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (Ψ : Places κ n → V) : Places κ n → V :=
  l.foldl (fun Φ s => crewStep C K ks u s Φ) Ψ

/-- One walker's angle and the site angles after its move, against the site angles before it. -/
theorem angles_moved (g : TSite n → G) (X : Places κ n) (k : κ) (y : TSite n) (α β : G)
    (h : α + g y = g (X k) + β) :
    ((Pi.single k α : κ → G) + fun j => g (Function.update X k y j)) = (fun j => g (X j)) + Pi.single k β := by
  funext j
  show (Pi.single k α : κ → G) j + g (Function.update X k y j) = g (X j) + (Pi.single k β : κ → G) j
  by_cases hj : j = k
  · subst hj
    rw [Pi.single_eq_same, Pi.single_eq_same, Function.update_same]
    exact h
  · rw [Pi.single_eq_of_ne hj, Pi.single_eq_of_ne hj, Function.update_noteq hj, zero_add, add_zero]

/-- One walker's hop passes the transformation of all the walkers with the links. -/
theorem crewHop_gauge (C : Crew κ V G) (g : TSite n → G) (u : TLinks n G) (a : Axis) (w : ℕ) (k : κ)
    (Ψ : Places κ n → V) :
    crewHop C (tgauge g u) a w k (crewGauge C g Ψ) = crewGauge C g (crewHop C u a w k Ψ) := by
  funext X
  have f := angles_moved g X k (tmove a (-(w : ℤ)) (X k)) (talong (tgauge g u) a w (tmove a (-(w : ℤ)) (X k)))
    (talong u a w (tmove a (-(w : ℤ)) (X k)))
    (by rw [talong_tgauge, tmove_tmove, neg_add_cancel, tmove_zero]; abel)
  have b := angles_moved g X k (tmove a (w : ℤ) (X k)) (-(talong (tgauge g u) a w (X k))) (-(talong u a w (X k)))
    (by rw [talong_tgauge]; abel)
  simp only [crewHop, crewGauge]
  rw [← C.turn_add, ← C.turn_add, f, b, C.turn_add, C.turn_add, C.turn_map_add, C.turn_up, C.turn_dn]

/-- **A rule passes the crew's turns**: at every places it commutes with the angles that are equal for walkers that
    share a site. For the walkers at one site that is their total turn. -/
def KeepsCrew (C : Crew κ V G) (K : Places κ n → V → V) : Prop :=
  ∀ (X : Places κ n) (h : κ → G), (∀ i j, X i = X j → h i = h j) → ∀ v, K X (C.turn h v) = C.turn h (K X v)

omit [DecidableEq κ] in
/-- Angles that are equal for walkers that share a site are read off a function of the sites. -/
theorem angles_of_sites (X : Places κ n) (h : κ → G) (hX : ∀ i j, X i = X j → h i = h j) :
    ∃ g : TSite n → G, (fun k => g (X k)) = h := by
  classical
  refine ⟨fun y => if hy : ∃ j, X j = y then h hy.choose else 0, funext fun k => ?_⟩
  have hk : ∃ j, X j = X k := ⟨k, rfl⟩
  show (if hy : ∃ j, X j = X k then h hy.choose else 0) = h k
  rw [dif_pos hk]
  exact hX _ _ hk.choose_spec

omit [DecidableEq κ] in
/-- **THE RULE IS COVARIANT EXACTLY WHEN IT PASSES THE CREW'S TURNS**, at every number of walkers and at every number of
    them at one site. -/
theorem crewRule_covariant_iff (C : Crew κ V G) (K : Places κ n → V → V) :
    (∀ (g : TSite n → G) (Ψ : Places κ n → V), crewRule K (crewGauge C g Ψ) = crewGauge C g (crewRule K Ψ))
      ↔ KeepsCrew C K := by
  constructor
  · intro H X h hX v
    obtain ⟨g, hg⟩ := angles_of_sites X h hX
    have key : K X (C.turn (fun k => g (X k)) v) = C.turn (fun k => g (X k)) (K X v) :=
      congrFun (H g fun _ => v) X
    rw [hg] at key
    exact key
  · intro hK g Ψ
    funext X
    exact hK X (fun k => g (X k)) (fun i j hij => congrArg g hij) (Ψ X)

/-- **THE LOCAL TRANSFORMATION PASSES ANY NUMBER OF WALKERS THAT MEET.** For every crew, every field on the links, every
    site function, every list of sub-steps and every rule that passes the crew's turns: the walk of the transformed
    crew in the transformed links is the transformed walk. -/
theorem crew_gauge (C : Crew κ V G) (K : Places κ n → V → V) (hK : KeepsCrew C K) (ks : List κ) (g : TSite n → G)
    (u : TLinks n G) (l : List SubStep) (Ψ : Places κ n → V) :
    crewWalk C K ks (tgauge g u) l (crewGauge C g Ψ) = crewGauge C g (crewWalk C K ks u l Ψ) := by
  refine fold_passes (crewGauge C g) (crewStep C K ks u) (crewStep C K ks (tgauge g u)) (fun s Φ => ?_) l Ψ
  show crewRule K (ks.foldl (fun Φ k => crewHop C (tgauge g u) s.axis s.size k Φ) (crewGauge C g Φ)) = _
  rw [fold_passes (crewGauge C g) (crewHop C u s.axis s.size) (crewHop C (tgauge g u) s.axis s.size)
    (fun k Φ => crewHop_gauge C g u s.axis s.size k Φ), (crewRule_covariant_iff C K).mpr hK]
  rfl

/- PLANTED FALSE (must fail): the walkers transformed and the links left as they were.
theorem crew_gauge_planted (C : Crew κ V G) (K : Places κ n → V → V) (hK : KeepsCrew C K) (ks : List κ)
    (g : TSite n → G) (u : TLinks n G) (l : List SubStep) (Ψ : Places κ n → V) :
    crewWalk C K ks u l (crewGauge C g Ψ) = crewGauge C g (crewWalk C K ks u l Ψ) := by
  refine fold_passes (crewGauge C g) (crewStep C K ks u) (crewStep C K ks u) (fun s Φ => ?_) l Ψ
  show crewRule K (ks.foldl (fun Φ k => crewHop C u s.axis s.size k Φ) (crewGauge C g Φ)) = _
  rw [fold_passes (crewGauge C g) (crewHop C u s.axis s.size) (crewHop C u s.axis s.size)
    (fun k Φ => crewHop_gauge C g u s.axis s.size k Φ), (crewRule_covariant_iff C K).mpr hK]
  rfl
-/

/-- Two walkers' hops commute, in every field on the links. -/
theorem crewHop_comm (C : Crew κ V G) (u : TLinks n G) (a b : Axis) (m w : ℕ) (j k : κ) (hjk : j ≠ k)
    (Ψ : Places κ n → V) : crewHop C u a m j (crewHop C u b w k Ψ) = crewHop C u b w k (crewHop C u a m j Ψ) := by
  funext X
  have tt : ∀ (α β : G) v, C.turn (Pi.single j α) (C.turn (Pi.single k β) v)
      = C.turn (Pi.single k β) (C.turn (Pi.single j α) v) := fun α β v => by
    rw [← C.turn_add, ← C.turn_add, add_comm]
  have uu : ∀ (y z : TSite n), Function.update (Function.update X j y) k z
      = Function.update (Function.update X k z) j y := fun y z => Function.update_comm hjk y z X
  simp only [crewHop, Function.update_noteq hjk, Function.update_noteq hjk.symm]
  simp only [C.turn_map_add, C.turn_up, C.turn_dn, Spin.up_add, Spin.dn_add, tt, uu]
  rw [C.up_up j k hjk, C.up_dn j k hjk, ← C.up_dn k j hjk.symm, C.dn_dn j k hjk]
  abel

/-- **The order in which the walkers hop is no choice**: a list of walkers taken in any order gives the same step. -/
theorem crew_order (C : Crew κ V G) (K : Places κ n → V → V) {ks ks' : List κ} (h : ks.Perm ks') (u : TLinks n G)
    (l : List SubStep) (Ψ : Places κ n → V) : crewWalk C K ks u l Ψ = crewWalk C K ks' u l Ψ := by
  have hs : ∀ s Φ, crewStep C K ks u s Φ = crewStep C K ks' u s Φ := by
    intro s Φ
    have : RightCommutative fun (Φ : Places κ n → V) (k : κ) => crewHop C u s.axis s.size k Φ :=
      ⟨fun Φ i j => by
        by_cases hij : i = j
        · rw [hij]
        · exact crewHop_comm C u _ _ _ _ j i (Ne.symm hij) Φ⟩
    exact congrArg (crewRule K) (h.foldl_eq Φ)
  exact fold_passes id (crewStep C K ks' u) (crewStep C K ks u) (fun s Φ => hs s Φ) l Ψ

omit [DecidableEq κ] in
/-- The opposite site function undoes the transformation. -/
theorem crewGauge_neg (C : Crew κ V G) (g : TSite n → G) (Ψ : Places κ n → V) :
    crewGauge C (-g) (crewGauge C g Ψ) = Ψ := by
  funext X
  show C.turn (fun k => (-g) (X k)) (C.turn (fun k => g (X k)) (Ψ X)) = Ψ X
  rw [← C.turn_add]
  have h : ((fun k => (-g) (X k)) + fun k => g (X k)) = (0 : κ → G) := funext fun k => neg_add_cancel (g (X k))
  rw [h, C.turn_zero]

/-! ### A beat made of any moves, a read built of hops among them -/

/-- A move of the crew: it is handed the angles on the links and the crew's values. -/
abbrev Move (κ V : Type) (n : ℕ) (G : Type) := TLinks n G → (Places κ n → V) → (Places κ n → V)

/-- **The transformation passes the move**, the sites and the links together. -/
def MovePasses (C : Crew κ V G) (M : Move κ V n G) : Prop :=
  ∀ (g : TSite n → G) (u : TLinks n G) (Ψ : Places κ n → V), M (tgauge g u) (crewGauge C g Ψ) = crewGauge C g (M u Ψ)

omit [DecidableEq κ] in
/-- **THE TRANSFORMATION PASSES EVERY BEAT MADE OF MOVES THAT IT PASSES**, each move its own: a rule that changes from
    hop to hop, a read once a frame, a meeting between two walkers' hops, a read built of hops. -/
theorem moves_gauge (C : Crew κ V G) (g : TSite n → G) (u : TLinks n G) :
    ∀ (l : List (Move κ V n G)), (∀ M ∈ l, MovePasses C M) → ∀ Ψ : Places κ n → V,
      l.foldl (fun Φ M => M (tgauge g u) Φ) (crewGauge C g Ψ) = crewGauge C g (l.foldl (fun Φ M => M u Φ) Ψ)
  | [], _, _ => rfl
  | M :: l, hl, Ψ => by
    show l.foldl (fun Φ M => M (tgauge g u) Φ) (M (tgauge g u) (crewGauge C g Ψ)) = _
    rw [hl M (List.mem_cons_self _ _) g u Ψ]
    exact moves_gauge C g u l (fun M' hM => hl M' (List.mem_cons_of_mem _ hM)) (M u Ψ)

/-- **The hops of any walkers, with a rule after them that passes the crew's turns, are such a move.** -/
theorem step_passes (C : Crew κ V G) (K : Places κ n → V → V) (hK : KeepsCrew C K) (ks : List κ) (s : SubStep) :
    MovePasses C fun u => crewStep C K ks u s := fun g u Ψ => crew_gauge C K hK ks g u [s] Ψ

/-- The crew's value carried forward along a hop of walker `k`, the links' angles on the way (`LinkTurn.carryFwd`, at
    any number of walkers): what the hop's forward part is taken of. -/
def crewFwd (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ) : Move κ V n G := fun u Ψ X =>
  C.turn (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k)))) (Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k))))

/-- And carried back (`LinkTurn.carryBack`). -/
def crewBack (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ) : Move κ V n G := fun u Ψ X =>
  C.turn (Pi.single k (-(talong u a m (X k)))) (Ψ (Function.update X k (tmove a (m : ℤ) (X k))))

/-- A walker's hop is its spin's two parts of the two. -/
theorem crewHop_parts (C : Crew κ V G) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ) (Ψ : Places κ n → V) :
    crewHop C u a m k Ψ
      = fun X => (C.spin k).up a (crewFwd C a m k u Ψ X) + (C.spin k).dn a (crewBack C a m k u Ψ X) := rfl

/-- The value carried forward passes, in every field on the links. -/
theorem fwd_passes (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ) : MovePasses (n := n) C (crewFwd C a m k) := by
  intro g u Ψ
  funext X
  have f := angles_moved g X k (tmove a (-(m : ℤ)) (X k)) (talong (tgauge g u) a m (tmove a (-(m : ℤ)) (X k)))
    (talong u a m (tmove a (-(m : ℤ)) (X k)))
    (by rw [talong_tgauge, tmove_tmove, neg_add_cancel, tmove_zero]; abel)
  simp only [crewFwd, crewGauge]
  rw [← C.turn_add, f, C.turn_add]

/-- And carried back. -/
theorem back_passes (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ) : MovePasses (n := n) C (crewBack C a m k) := by
  intro g u Ψ
  funext X
  have b := angles_moved g X k (tmove a (m : ℤ) (X k)) (-(talong (tgauge g u) a m (X k))) (-(talong u a m (X k)))
    (by rw [talong_tgauge]; abel)
  simp only [crewBack, crewGauge]
  rw [← C.turn_add, b, C.turn_add]

/-- **Twice the turn of walker `k`'s read**, the read's hop `m` half-cells, with the links on its hops
    (`LinkTurn.twiceTurn`, at any number of walkers): twice the value, less the value carried forward and the value
    carried back. -/
def crewTwice (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ) : Move κ V n G := fun u Ψ X =>
  (Ψ X + Ψ X) - (crewFwd C a m k u Ψ X + crewBack C a m k u Ψ X)

omit [DecidableEq κ] in
/-- The crew's turn passes a difference. -/
theorem turn_sub (C : Crew κ V G) (h : κ → G) (v w : V) : C.turn h (v - w) = C.turn h v - C.turn h w :=
  (AddMonoidHom.mk' (C.turn h) (C.turn_map_add h)).map_sub v w

theorem twice_passes (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ) : MovePasses (n := n) C (crewTwice C a m k) := by
  intro g u Ψ
  funext X
  have f := congrFun (fwd_passes C a m k g u Ψ) X
  have b := congrFun (back_passes C a m k g u Ψ) X
  show (crewGauge C g Ψ X + crewGauge C g Ψ X)
      - (crewFwd C a m k (tgauge g u) (crewGauge C g Ψ) X + crewBack C a m k (tgauge g u) (crewGauge C g Ψ) X)
    = C.turn (fun j => g (X j)) ((Ψ X + Ψ X) - (crewFwd C a m k u Ψ X + crewBack C a m k u Ψ X))
  rw [f, b, turn_sub, C.turn_map_add, C.turn_map_add]
  rfl

/-- **A read of walker `k` built of hops**: the value less a share of twice its turn. The share `T` is a rule at the
    places, a number times the value for one. -/
def crewRead (C : Crew κ V G) (T : Places κ n → V → V) (a : Axis) (m : ℕ) (k : κ) : Move κ V n G := fun u Ψ X =>
  Ψ X - T X (crewTwice C a m k u Ψ X)

/-- **EACH WALKER'S READ BUILT OF HOPS PASSES**, in every field on the links and for every hop of the read, where its
    share passes the crew's turns: `LinkJoin.linkShare`'s read, at any number of walkers. -/
theorem read_passes (C : Crew κ V G) (T : Places κ n → V → V) (hT : KeepsCrew C T) (a : Axis) (m : ℕ) (k : κ) :
    MovePasses C (crewRead C T a m k) := by
  intro g u Ψ
  funext X
  have t := congrFun (twice_passes C a m k g u Ψ) X
  show crewGauge C g Ψ X - T X (crewTwice C a m k (tgauge g u) (crewGauge C g Ψ) X)
    = C.turn (fun j => g (X j)) (Ψ X - T X (crewTwice C a m k u Ψ X))
  rw [t, turn_sub]
  exact congrArg (crewGauge C g Ψ X - ·) (hT X (fun j => g (X j)) (fun i j hij => congrArg g hij) _)

/- PLANTED FALSE (must fail): the read's hops left bare, while the walkers and the links are transformed.
theorem read_passes_planted (C : Crew κ V G) (T : Places κ n → V → V) (hT : KeepsCrew C T) (a : Axis) (m : ℕ)
    (k : κ) : MovePasses C (fun _ => crewRead C T a m k (0 : TLinks n G)) := by
  intro g u Ψ
  funext X
  have t := congrFun (twice_passes C a m k g u Ψ) X
  show crewGauge C g Ψ X - T X (crewTwice C a m k 0 (crewGauge C g Ψ) X)
    = C.turn (fun j => g (X j)) (Ψ X - T X (crewTwice C a m k 0 Ψ X))
  rw [t, turn_sub]
  exact congrArg (crewGauge C g Ψ X - ·) (hT X (fun j => g (X j)) (fun i j hij => congrArg g hij) _)
-/

end Walk

/-! ### The two walkers of ENCOUNTER-1 are a crew of two -/

section Pair

variable {G : Type} [AddCommGroup G] {ι : Type} {n : ℕ}

/-- The two walkers of `LinkMeet`, with their words and two charges that act by numbers, as a crew. -/
def pairCrew (c₁ : Charge (WordCurrent.wordSpin ι walker1) G) (c₂ : Charge (WordCurrent.wordSpin ι walker2) G)
    (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) : Crew Bool (ι → PV) G where
  spin := fun b => if b then WordCurrent.wordSpin ι walker1 else WordCurrent.wordSpin ι walker2
  turn := fun h v => c₁.act (h true) (c₂.act (h false) v)
  turn_zero := fun v => by
    show c₁.act 0 (c₂.act 0 v) = v
    rw [c₂.act_zero, c₁.act_zero]
  turn_add := fun h h' v => by
    show c₁.act (h true + h' true) (c₂.act (h false + h' false) v)
      = c₁.act (h true) (c₂.act (h false) (c₁.act (h' true) (c₂.act (h' false) v)))
    rw [c₁.act_add, c₂.act_add, h₂.comm h₁]
  turn_map_add := fun h v w => by
    show c₁.act (h true) (c₂.act (h false) (v + w)) = _
    rw [c₂.act_map_add, c₁.act_map_add]
  turn_up := fun h k a v => by
    funext w
    obtain ⟨z, hz⟩ := h₁ (h true) w
    obtain ⟨z', hz'⟩ := h₂ (h false) w
    cases k
    · show c₁.act (h true) (c₂.act (h false) ((WordCurrent.wordSpin ι walker2).up a v)) w
        = spin2 _ (c₁.act (h true) (c₂.act (h false) v) w)
      rw [hz, hz', hz, hz', spin2_smul, spin2_smul]
      rfl
    · show c₁.act (h true) (c₂.act (h false) ((WordCurrent.wordSpin ι walker1).up a v)) w
        = spin1 _ (c₁.act (h true) (c₂.act (h false) v) w)
      rw [hz, hz', hz, hz', spin1_smul, spin1_smul]
      rfl
  turn_dn := fun h k a v => by
    funext w
    obtain ⟨z, hz⟩ := h₁ (h true) w
    obtain ⟨z', hz'⟩ := h₂ (h false) w
    cases k
    · show c₁.act (h true) (c₂.act (h false) ((WordCurrent.wordSpin ι walker2).dn a v)) w
        = spin2 _ (c₁.act (h true) (c₂.act (h false) v) w)
      rw [hz, hz', hz, hz', spin2_smul, spin2_smul]
      rfl
    · show c₁.act (h true) (c₂.act (h false) ((WordCurrent.wordSpin ι walker1).dn a v)) w
        = spin1 _ (c₁.act (h true) (c₂.act (h false) v) w)
      rw [hz, hz', hz, hz', spin1_smul, spin1_smul]
      rfl
  up_up := fun j k hjk a b v => by
    funext w
    cases j <;> cases k
    · exact absurd rfl hjk
    · exact (spin1_spin2 _ _ (v w)).symm
    · exact spin1_spin2 _ _ (v w)
    · exact absurd rfl hjk
  up_dn := fun j k hjk a b v => by
    funext w
    cases j <;> cases k
    · exact absurd rfl hjk
    · exact (spin1_spin2 _ _ (v w)).symm
    · exact spin1_spin2 _ _ (v w)
    · exact absurd rfl hjk
  dn_dn := fun j k hjk a b v => by
    funext w
    cases j <;> cases k
    · exact absurd rfl hjk
    · exact (spin1_spin2 _ _ (v w)).symm
    · exact spin1_spin2 _ _ (v w)
    · exact absurd rfl hjk

/-- **ENCOUNTER-1's walk is the crew of two's**, for every two charges that act by numbers, on the torus of every side
    and in every field on its links: the walk of `LinkMeet.torusEncounter`, whose beat at side 3 with no field on the
    links is the frozen file's matrix (`LinkMeet.frozen_beat`). -/
theorem pair_is_crew (θ κ₀ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (u : TLinks n G)
    (l : List SubStep) (Φ : TSite n → TSite n → ι → PV) :
    crewWalk (pairCrew c₁ c₂ h₁ h₂) (fun X v w => encounterAt (decide (X true = X false)) θ κ₀ (v w)) [true, false] u l
        (fun X => Φ (X true) (X false))
      = fun X => torusEncounter θ κ₀ c₁ c₂ u l Φ (X true) (X false) := by
  refine fold_passes (fun (Φ : TSite n → TSite n → ι → PV) (X : Places Bool n) => Φ (X true) (X false))
    (torusStep θ κ₀ c₁ c₂ u) _ (fun s Φ => ?_) l Φ
  have t1 : ∀ (α : G) (v : ι → PV), (pairCrew c₁ c₂ h₁ h₂).turn (Pi.single true α) v = c₁.act α v := by
    intro α v
    show c₁.act ((Pi.single true α : Bool → G) true) (c₂.act ((Pi.single true α : Bool → G) false) v) = c₁.act α v
    rw [Pi.single_eq_same, Pi.single_eq_of_ne (by decide), c₂.act_zero]
  have t2 : ∀ (α : G) (v : ι → PV), (pairCrew c₁ c₂ h₁ h₂).turn (Pi.single false α) v = c₂.act α v := by
    intro α v
    show c₁.act ((Pi.single false α : Bool → G) true) (c₂.act ((Pi.single false α : Bool → G) false) v) = c₂.act α v
    rw [Pi.single_eq_same, Pi.single_eq_of_ne (by decide), c₁.act_zero]
  have e1 : crewHop (pairCrew c₁ c₂ h₁ h₂) u s.axis s.size true (fun X => Φ (X true) (X false))
      = fun X => tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size Φ (X true) (X false) := by
    funext X
    simp only [crewHop, t1, Function.update_same, Function.update_noteq (show (false : Bool) ≠ true by decide)]
    rfl
  have e2 : ∀ Φ' : TSite n → TSite n → ι → PV,
      crewHop (pairCrew c₁ c₂ h₁ h₂) u s.axis s.size false (fun X => Φ' (X true) (X false))
        = fun X => tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size Φ' (X true) (X false) := by
    intro Φ'
    funext X
    simp only [crewHop, t2, Function.update_same, Function.update_noteq (show (true : Bool) ≠ false by decide)]
    rfl
  show crewRule _ (crewHop _ u s.axis s.size false (crewHop _ u s.axis s.size true fun X => Φ (X true) (X false))) = _
  rw [e1, e2]
  rfl

end Pair

/-! ## 3. Walkers with words -/

/-- The spin rules of any number of walkers on one complex value: each passes complex numbers, and two walkers' rules
    commute. -/
structure Spins (κ W : Type) [AddCommGroup W] [Module ℂ W] where
  spin : κ → Spin W
  up_smul : ∀ k a (c : ℂ) v, (spin k).up a (c • v) = c • (spin k).up a v
  dn_smul : ∀ k a (c : ℂ) v, (spin k).dn a (c • v) = c • (spin k).dn a v
  up_up : ∀ j k, j ≠ k → ∀ a b v, (spin j).up a ((spin k).up b v) = (spin k).up b ((spin j).up a v)
  up_dn : ∀ j k, j ≠ k → ∀ a b v, (spin j).up a ((spin k).dn b v) = (spin k).dn b ((spin j).up a v)
  dn_dn : ∀ j k, j ≠ k → ∀ a b v, (spin j).dn a ((spin k).dn b v) = (spin k).dn b ((spin j).dn a v)

/-! ### A rule and a table of the components -/

section Table

variable {Λ D W : Type} [AddCommGroup W] [Module ℂ W]

/-- A map of the components keeps a table `t` of theirs: where every component that is not zero has the entry `d`, so it
    is after the map. -/
def KeepsTable (t : Λ → D) (K₀ : (Λ → W) → (Λ → W)) : Prop :=
  ∀ (d : D) (v : Λ → W), (∀ w, t w ≠ d → v w = 0) → ∀ w, t w ≠ d → K₀ v w = 0

/-- A linear map of finitely many components that keeps the table commutes with every number read off it. -/
theorem table_commutes [Finite Λ] (t : Λ → D) (K₀ : (Λ → W) →ₗ[ℂ] (Λ → W)) (hK : KeepsTable t K₀) (χ : D → ℂ)
    (v : Λ → W) : K₀ (fun w => χ (t w) • v w) = fun w => χ (t w) • K₀ v w := by
  classical
  have := Fintype.ofFinite Λ
  funext w
  have e : (fun w' => χ (t w') • v w') - χ (t w) • v = ∑ w', Pi.single w' ((χ (t w') - χ (t w)) • v w') := by
    rw [Finset.univ_sum_single]
    funext w'
    exact (sub_smul _ _ _).symm
  have h0 : K₀ ((fun w' => χ (t w') • v w') - χ (t w) • v) w = 0 := by
    rw [e, map_sum, Finset.sum_apply]
    refine Finset.sum_eq_zero fun w' _ => ?_
    by_cases h : t w' = t w
    · rw [h, sub_self, zero_smul, Pi.single_zero, map_zero]
      rfl
    · exact hK (t w') _ (fun x hx => Pi.single_eq_of_ne (fun hxw => hx (by rw [hxw])) _) w (Ne.symm h)
  rw [map_sub, map_smul] at h0
  exact sub_eq_zero.mp h0

/-- And a map that commutes with every number read off the table keeps it. -/
theorem table_of_commutes (t : Λ → D) (K₀ : (Λ → W) → (Λ → W))
    (h : ∀ (χ : D → ℂ) (v : Λ → W), K₀ (fun w => χ (t w) • v w) = fun w => χ (t w) • K₀ v w) : KeepsTable t K₀ := by
  classical
  intro d v hv w hw
  have same : (fun w => (if t w = d then (1 : ℂ) else 0) • v w) = v := by
    funext x
    by_cases hx : t x = d
    · rw [if_pos hx, one_smul]
    · rw [if_neg hx, zero_smul, hv x hx]
  have key := congrFun (h (fun s => if s = d then 1 else 0) v) w
  rw [same] at key
  rw [key]
  show (if t w = d then (1 : ℂ) else 0) • K₀ v w = 0
  rw [if_neg hw, zero_smul]

end Table

section Words

variable {κ : Type} [Fintype κ] {W : Type} [AddCommGroup W] [Module ℂ W] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- The turn of a component: each walker's word charge times its angle, summed over the walkers. -/
def total (q : κ → ι → ℤ) (w : κ → ι) (h : κ → G) : G := ∑ k, q k (w k) • h k

theorem total_zero (q : κ → ι → ℤ) (w : κ → ι) : total q w (0 : κ → G) = 0 :=
  Finset.sum_eq_zero fun _ _ => smul_zero _

theorem total_add (q : κ → ι → ℤ) (w : κ → ι) (h h' : κ → G) : total q w (h + h') = total q w h + total q w h' := by
  unfold total
  rw [← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl fun k _ => smul_add _ _ _

variable [DecidableEq κ]

theorem total_single (q : κ → ι → ℤ) (w : κ → ι) (k : κ) (g : G) :
    total q w (Pi.single k g) = q k (w k) • g := by
  unfold total
  rw [Finset.sum_eq_single k (fun j _ hj => by rw [Pi.single_eq_of_ne hj, smul_zero])
    (fun h => absurd (Finset.mem_univ k) h), Pi.single_eq_same]

/-- **Walkers with words**: a component `w` gives each walker a word, walker `k` with the word `i` has the charge
    `q k i`, and the angles multiply the component by the number of its turn. -/
def wordCrew (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) : Crew κ ((κ → ι) → W) G where
  spin := fun k => WordCurrent.wordSpin (κ → ι) (S.spin k)
  turn := fun h v w => z (total q w h) • v w
  turn_zero := fun v => by
    funext w
    show z (total q w 0) • v w = v w
    rw [total_zero, AddChar.map_zero_eq_one, one_smul]
  turn_add := fun h h' v => by
    funext w
    show z (total q w (h + h')) • v w = z (total q w h) • z (total q w h') • v w
    rw [total_add, AddChar.map_add_eq_mul, smul_smul]
  turn_map_add := fun h v v' => funext fun w => smul_add _ (v w) (v' w)
  turn_up := fun h k a v => funext fun w => (S.up_smul k a _ (v w)).symm
  turn_dn := fun h k a v => funext fun w => (S.dn_smul k a _ (v w)).symm
  up_up := fun j k hjk a b v => funext fun w => S.up_up j k hjk a b (v w)
  up_dn := fun j k hjk a b v => funext fun w => S.up_dn j k hjk a b (v w)
  dn_dn := fun j k hjk a b v => funext fun w => S.dn_dn j k hjk a b (v w)

/-- **A rule that leaves the words as they are**: at the places `X` and the words `w`, a map of the spins' value. Its
    form and its strength are free at each: on the charges of the walkers that meet, on how many they are, and with an
    exchange of their spins or without. -/
def wordwise (K₀ : Places κ n → (κ → ι) → W → W) : Places κ n → ((κ → ι) → W) → ((κ → ι) → W) :=
  fun X v w => K₀ X w (v w)

omit [DecidableEq κ] in
/-- Such a rule passes the crew's turns, and is asked only to pass complex numbers. -/
theorem wordwise_keepsCrew (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (K₀ : Places κ n → (κ → ι) → W → W)
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) : KeepsCrew (wordCrew S z q) (wordwise K₀) :=
  fun X h _ v => funext fun w => hK X w (z (total q w h)) (v w)

/-- **THE LOCAL TRANSFORMATION PASSES EVERY MEETING THAT LEAVES THE WORDS AS THEY ARE** and passes complex numbers, at
    every number of walkers and every number of them at one site, for every table of whole-number charges and every
    character of the angles, the phase with real angles (`LinkMeet.phaseChar`) and the kernel's quarter turns
    (`LinkMeet.quarterChar`) among them. -/
theorem crew_gauge_words (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (K₀ : Places κ n → (κ → ι) → W → W)
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) (ks : List κ) (g : TSite n → G) (u : TLinks n G)
    (l : List SubStep) (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S z q) (wordwise K₀) ks (tgauge g u) l
        (fun X w => z (∑ k, q k (w k) • g (X k)) • Ψ X w)
      = fun X w => z (∑ k, q k (w k) • g (X k)) • crewWalk (wordCrew S z q) (wordwise K₀) ks u l Ψ X w :=
  crew_gauge (wordCrew S z q) (wordwise K₀) (wordwise_keepsCrew S z q K₀ hK) ks g u l Ψ

/-! ## 4. The constraint -/

section Constraint

variable {A : Type} [AddCommGroup A]

/-- **The charge held at a site**: the charges of the words of the walkers that stand there, summed. -/
def held (q : κ → ι → A) (X : Places κ n) (w : κ → ι) : TSite n → A :=
  fun y => ∑ k, if y = X k then q k (w k) else 0

/-- When one walker moves its charge leaves the one site and arrives at the other. -/
theorem held_moved (q : κ → ι → A) (X : Places κ n) (w : κ → ι) (k : κ) (y' y : TSite n) :
    held q (Function.update X k y') w y
      = held q X w y - (if y = X k then q k (w k) else 0) + (if y = y' then q k (w k) else 0) := by
  unfold held
  rw [← Finset.add_sum_erase Finset.univ (fun j => if y = Function.update X k y' j then q j (w j) else 0)
      (Finset.mem_univ k),
    ← Finset.add_sum_erase Finset.univ (fun j => if y = X j then q j (w j) else 0) (Finset.mem_univ k)]
  have h : ∑ j ∈ Finset.univ.erase k, (if y = Function.update X k y' j then q j (w j) else 0)
      = ∑ j ∈ Finset.univ.erase k, if y = X j then q j (w j) else 0 :=
    Finset.sum_congr rfl fun j hj => by rw [Function.update_noteq (Finset.ne_of_mem_erase hj)]
  simp only [Function.update_same]
  rw [h]
  abel

/-- **The crew's Gauss function**: what leaves a site on the links' own field, less the charge held there. -/
def crewSector (q : κ → ι → A) (X : Places κ n) (w : κ → ι) (E : TLinks n A) : TSite n → A :=
  fun y => tdiv E y - held q X w y

omit [DecidableEq κ] in
/-- **Over a finite torus the crew's Gauss function sums to minus the crew's total charge**: Gauss's law, the function
    zero at every site, holds for a crew on a torus only where its charges cancel. -/
theorem crewSector_total [NeZero n] (q : κ → ι → A) (X : Places κ n) (w : κ → ι) (E : TLinks n A) :
    ∑ y : TSite n, crewSector q X w E y = -∑ k, q k (w k) := by
  unfold crewSector held
  rw [Finset.sum_sub_distrib, tdiv_total, zero_sub, Finset.sum_comm]
  exact congrArg Neg.neg (Finset.sum_congr rfl fun k _ =>
    (Finset.sum_ite_eq' Finset.univ (X k) fun _ => q k (w k)).trans (if_pos (Finset.mem_univ _)))

/-- The amplitudes of a crew over its places, the links' own field and its words. -/
abbrev CAmp (κ : Type) (n : ℕ) (A ι W : Type) := Places κ n → TLinks n A → (κ → ι) → W

/-- One walker's hop with the links' own field. The part from behind has taken its own word's charge off each link it
    crossed; the part from ahead has put it on each. -/
def crewFluxHop (S : Spins κ W) (q : κ → ι → A) (a : Axis) (m : ℕ) (k : κ) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W :=
  fun X E w =>
    (S.spin k).up a (Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k)))
        (E + tstring (q k (w k)) a m (tmove a (-(m : ℤ)) (X k))) w)
      + (S.spin k).dn a (Ψ (Function.update X k (tmove a (m : ℤ) (X k))) (E - tstring (q k (w k)) a m (X k)) w)

/-- The rule at the places, with the links' own field: it leaves the field as it is. -/
def crewFluxRule (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W :=
  fun X E => K X (Ψ X E)

/-- One sub-step with the links' own field: every walker of the list hops, then the rule acts. -/
def crewFluxStep (S : Spins κ W) (q : κ → ι → A) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (ks : List κ)
    (s : SubStep) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W :=
  crewFluxRule K (ks.foldl (fun Φ k => crewFluxHop S q s.axis s.size k Φ) Ψ)

/-- Each component multiplied by a number read off its own Gauss function; a projector on a sector is one of these. -/
def crewMul (q : κ → ι → A) (χ : (TSite n → A) → ℂ) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W :=
  fun X E w => χ (crewSector q X w E) • Ψ X E w

theorem crewSector_fwd (q : κ → ι → A) (X : Places κ n) (w : κ → ι) (E : TLinks n A) (a : Axis) (m : ℕ) (k : κ) :
    crewSector q (Function.update X k (tmove a (-(m : ℤ)) (X k))) w
        (E + tstring (q k (w k)) a m (tmove a (-(m : ℤ)) (X k))) = crewSector q X w E := by
  funext y
  unfold crewSector
  rw [tdiv_add, tdiv_tstring, tmove_tmove, neg_add_cancel, tmove_zero, held_moved]
  abel

theorem crewSector_back (q : κ → ι → A) (X : Places κ n) (w : κ → ι) (E : TLinks n A) (a : Axis) (m : ℕ) (k : κ) :
    crewSector q (Function.update X k (tmove a (m : ℤ) (X k))) w (E - tstring (q k (w k)) a m (X k))
      = crewSector q X w E := by
  funext y
  unfold crewSector
  rw [tdiv_sub, tdiv_tstring, held_moved]
  abel

theorem crewFluxHop_mul (S : Spins κ W) (q : κ → ι → A) (χ : (TSite n → A) → ℂ) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : CAmp κ n A ι W) : crewFluxHop S q a m k (crewMul q χ Ψ) = crewMul q χ (crewFluxHop S q a m k Ψ) := by
  funext X E w
  simp only [crewFluxHop, crewMul]
  rw [crewSector_fwd, crewSector_back, S.up_smul, S.dn_smul, smul_add]

/-- **THE WALK OF ANY NUMBER OF WALKERS COMMUTES WITH THE GAUSS CONSTRAINT**: with every number `χ` read off the crew's
    Gauss function, for every list of sub-steps, every table of charges in every additive group and every rule that does
    so itself. -/
theorem crew_commutes_gauss (S : Spins κ W) (q : κ → ι → A) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (χ : (TSite n → A) → ℂ)
    (hK : ∀ Ψ : CAmp κ n A ι W, crewFluxRule K (crewMul q χ Ψ) = crewMul q χ (crewFluxRule K Ψ)) (ks : List κ)
    (l : List SubStep) (Ψ : CAmp κ n A ι W) :
    l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) (crewMul q χ Ψ)
      = crewMul q χ (l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ) := by
  refine fold_passes (crewMul q χ) (crewFluxStep S q K ks) (crewFluxStep S q K ks) (fun s Φ => ?_) l Ψ
  show crewFluxRule K (ks.foldl (fun Φ k => crewFluxHop S q s.axis s.size k Φ) (crewMul q χ Φ)) = _
  rw [fold_passes (crewMul q χ) (crewFluxHop S q s.axis s.size) (crewFluxHop S q s.axis s.size)
    (fun k Φ => crewFluxHop_mul S q χ s.axis s.size k Φ), hK]
  rfl

omit [DecidableEq κ] in
/-- **A rule that leaves the words as they are commutes with the constraint**, and is asked only to pass complex
    numbers. -/
theorem wordwise_commutes (q : κ → ι → A) (K₀ : Places κ n → (κ → ι) → W → W)
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) (χ : (TSite n → A) → ℂ) (Ψ : CAmp κ n A ι W) :
    crewFluxRule (wordwise K₀) (crewMul q χ Ψ) = crewMul q χ (crewFluxRule (wordwise K₀) Ψ) :=
  funext fun X => funext fun E => funext fun w => hK X w (χ (crewSector q X w E)) (Ψ X E w)

omit [DecidableEq κ] in
/-- **A LINEAR RULE COMMUTES WITH THE CONSTRAINT EXACTLY WHEN IT KEEPS THE CHARGE HELD AT EVERY SITE.** It is free to
    hand charge from one walker to another at the same site, at every number of walkers there. The words are finitely
    many. -/
theorem crewFluxRule_commutes_iff [Finite ι] (q : κ → ι → A)
    (K : Places κ n → ((κ → ι) → W) →ₗ[ℂ] ((κ → ι) → W)) :
    (∀ (χ : (TSite n → A) → ℂ) (Ψ : CAmp κ n A ι W),
        crewFluxRule (fun X => K X) (crewMul q χ Ψ) = crewMul q χ (crewFluxRule (fun X => K X) Ψ))
      ↔ ∀ X, KeepsTable (held q X) (K X) := by
  constructor
  · intro h X
    refine table_of_commutes (held q X) (K X) fun χ v => ?_
    have key : K X (fun w => χ (fun y => -(crewSector q X w (0 : TLinks n A) y)) • v w)
        = fun w => χ (fun y => -(crewSector q X w (0 : TLinks n A) y)) • K X v w :=
      congrFun (congrFun (h (fun σ => χ fun y => -(σ y)) fun _ _ => v) X) 0
    have e : ∀ w : κ → ι, (fun y => -(crewSector q X w (0 : TLinks n A) y)) = held q X w := by
      intro w
      funext y
      have h0 : tdiv (0 : TLinks n A) y = 0 := Finset.sum_eq_zero fun b _ => sub_self _
      show -(tdiv (0 : TLinks n A) y - held q X w y) = held q X w y
      rw [h0, zero_sub, neg_neg]
    simp only [e] at key
    exact key
  · intro hK χ Ψ
    funext X E
    exact table_commutes (held q X) (K X) (hK X) (fun d => χ fun y => tdiv E y - d y) (Ψ X E)

omit [DecidableEq κ] in
/-- **Every beat made of moves that commute with the constraint does**, each move its own. -/
theorem moves_commute (q : κ → ι → A) (χ : (TSite n → A) → ℂ) : ∀ (l : List (CAmp κ n A ι W → CAmp κ n A ι W)),
    (∀ M ∈ l, ∀ Ψ, M (crewMul q χ Ψ) = crewMul q χ (M Ψ)) → ∀ Ψ : CAmp κ n A ι W,
      l.foldl (fun Φ M => M Φ) (crewMul q χ Ψ) = crewMul q χ (l.foldl (fun Φ M => M Φ) Ψ)
  | [], _, _ => rfl
  | M :: l, hl, Ψ => by
    show l.foldl (fun Φ M => M Φ) (M (crewMul q χ Ψ)) = _
    rw [hl M (List.mem_cons_self _ _) Ψ]
    exact moves_commute q χ l (fun M' hM => hl M' (List.mem_cons_of_mem _ hM)) (M Ψ)

/-- The amplitude carried forward along a hop of walker `k`: the string of its word's charge is off the links again. -/
def crewFluxFwd (q : κ → ι → A) (a : Axis) (m : ℕ) (k : κ) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W := fun X E w =>
  Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k))) (E + tstring (q k (w k)) a m (tmove a (-(m : ℤ)) (X k))) w

/-- And carried back. -/
def crewFluxBack (q : κ → ι → A) (a : Axis) (m : ℕ) (k : κ) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W := fun X E w =>
  Ψ (Function.update X k (tmove a (m : ℤ) (X k))) (E - tstring (q k (w k)) a m (X k)) w

/-- **A read of walker `k` built of hops, with the links' own field** (`LinkJoin.fluxShare`, at any number of walkers):
    its hops leave their strings on the links. -/
def crewFluxRead (q : κ → ι → A) (T : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W := fun X E =>
  Ψ X E - T X fun w => (Ψ X E w + Ψ X E w) - (crewFluxFwd q a m k Ψ X E w + crewFluxBack q a m k Ψ X E w)

/-- **EACH WALKER'S READ BUILT OF HOPS COMMUTES WITH THE CONSTRAINT**, with every number read off it that the read's
    share passes. -/
theorem crewFluxRead_mul (q : κ → ι → A) (T : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (χ : (TSite n → A) → ℂ)
    (hT : ∀ Ψ : CAmp κ n A ι W, crewFluxRule T (crewMul q χ Ψ) = crewMul q χ (crewFluxRule T Ψ)) (a : Axis) (m : ℕ)
    (k : κ) (Ψ : CAmp κ n A ι W) : crewFluxRead q T a m k (crewMul q χ Ψ) = crewMul q χ (crewFluxRead q T a m k Ψ) := by
  funext X E w
  have twice : (fun w => (crewMul q χ Ψ X E w + crewMul q χ Ψ X E w)
        - (crewFluxFwd q a m k (crewMul q χ Ψ) X E w + crewFluxBack q a m k (crewMul q χ Ψ) X E w))
      = crewMul q χ (fun X E w => (Ψ X E w + Ψ X E w)
        - (crewFluxFwd q a m k Ψ X E w + crewFluxBack q a m k Ψ X E w)) X E := by
    funext w
    simp only [crewFluxFwd, crewFluxBack, crewMul]
    rw [crewSector_fwd, crewSector_back, smul_sub, smul_add, smul_add]
  show crewMul q χ Ψ X E w - T X (fun w => (crewMul q χ Ψ X E w + crewMul q χ Ψ X E w)
      - (crewFluxFwd q a m k (crewMul q χ Ψ) X E w + crewFluxBack q a m k (crewMul q χ Ψ) X E w)) w = _
  rw [twice]
  have h := congrFun (congrFun (congrFun (hT fun X E w => (Ψ X E w + Ψ X E w)
    - (crewFluxFwd q a m k Ψ X E w + crewFluxBack q a m k Ψ X E w)) X) E) w
  exact (congrArg (crewMul q χ Ψ X E w - ·) h).trans (smul_sub _ _ _).symm

/- PLANTED FALSE (must fail): the walkers' own charges left out of the constraint.
theorem crew_commutes_gauss_planted (S : Spins κ W) (q : κ → ι → A) (K₀ : Places κ n → (κ → ι) → W → W)
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) (χ : (TSite n → A) → ℂ) (ks : List κ) (l : List SubStep)
    (Ψ : CAmp κ n A ι W) :
    l.foldl (fun Φ s => crewFluxStep S q (wordwise K₀) ks s Φ) (fun X E w => χ (tdiv E) • Ψ X E w)
      = fun X E w => χ (tdiv E) • l.foldl (fun Φ s => crewFluxStep S q (wordwise K₀) ks s Φ) Ψ X E w :=
  crew_commutes_gauss S q (wordwise K₀) χ (wordwise_commutes q K₀ hK χ) ks l Ψ
-/

end Constraint

/-! ### One condition for both, and the constraint that generates the transformation -/

omit [DecidableEq κ] in
/-- Summed against a function of the sites, over any sites that hold all the walkers, the held charge is the turn. -/
theorem held_sum (q : κ → ι → ℤ) (X : Places κ n) (w : κ → ι) (g : TSite n → G) (T : Finset (TSite n))
    (hT : ∀ k, X k ∈ T) : ∑ y ∈ T, held q X w y • g y = total q w fun k => g (X k) := by
  unfold held total
  simp only [Finset.sum_smul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [Finset.sum_eq_single (X k) (fun y _ hy => by rw [if_neg hy, zero_smul]) (fun h => absurd (hT k) h), if_pos rfl]

omit [DecidableEq κ] in
/-- **ONE CONDITION GIVES BOTH.** A linear rule over finitely many words that keeps the charge held at every site, which
    is what commuting with the constraint asks (`crewFluxRule_commutes_iff`), passes the crew's turns too, for
    whole-number charges and every character of the angles: so the local transformation passes the walk. -/
theorem keepsHeld_keepsCrew [Finite ι] (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) →ₗ[ℂ] ((κ → ι) → W)) (hK : ∀ X, KeepsTable (held q X) (K X)) :
    KeepsCrew (wordCrew S z q) fun X => K X := by
  classical
  intro X h hX v
  obtain ⟨g, hg⟩ := angles_of_sites X h hX
  have e : ∀ w : κ → ι, total q w h = ∑ y ∈ Finset.univ.image X, held q X w y • g y := by
    intro w
    rw [held_sum q X w g _ (fun k => Finset.mem_image_of_mem X (Finset.mem_univ k)), hg]
  show K X (fun w => z (total q w h) • v w) = fun w => z (total q w h) • K X v w
  simp only [e]
  exact table_commutes (held q X) (K X) (hK X) (fun d => z (∑ y ∈ Finset.univ.image X, d y • g y)) v

/-- The wave of a crew's values in the angles `u`: over the links' own field, each value turned by the pairing. -/
def crewWave [NeZero n] (z : AddChar G ℂ) (u : TLinks n G) (Φ : Places κ n → (κ → ι) → W) : CAmp κ n ℤ ι W :=
  fun X E w => z (tpairing E u) • Φ X w

omit [DecidableEq κ] in
/-- **ON A FINITE TORUS THE CONSTRAINT GENERATES THE TRANSFORMATION OF ANY NUMBER OF WALKERS**, with nothing asked of
    the angles, the site function or the links' own field. For every table of whole-number charges and every character
    of the angles, at every field of whole numbers on the links: the wave of the crew transformed with its links is the
    wave multiplied by the turn that the site function reads off the crew's Gauss function. -/
theorem crewWave_gauge [NeZero n] (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (g : TSite n → G)
    (u : TLinks n G) (Φ : Places κ n → (κ → ι) → W) :
    crewWave z (tgauge g u) (crewGauge (wordCrew S z q) g Φ)
      = crewMul q (fun σ => z (tangle g σ)) (crewWave z u Φ) := by
  funext X E w
  show z (tpairing E (tgauge g u)) • z (total q w fun k => g (X k)) • Φ X w
    = z (tangle g (crewSector q X w E)) • z (tpairing E u) • Φ X w
  rw [smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul]
  congr 2
  rw [tpairing_tgauge, ← held_sum q X w g Finset.univ (fun k => Finset.mem_univ (X k))]
  unfold tangle crewSector
  simp only [sub_smul]
  rw [Finset.sum_sub_distrib]
  abel

/-- **On a finite torus the two forms of the walk are one**, for whole-number charges and a rule that passes complex
    numbers: with the links' own field, counted in whole numbers, in the amplitude, the crew's walk on the wave of any
    angles is the wave of its walk in those angles. -/
theorem crewFlux_wave [NeZero n] (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : ∀ X (c : ℂ) v, K X (c • v) = c • K X v) (ks : List κ)
    (u : TLinks n G) (l : List SubStep) (Φ : Places κ n → (κ → ι) → W) :
    l.foldl (fun Ψ s => crewFluxStep S q K ks s Ψ) (crewWave z u Φ)
      = crewWave z u (crewWalk (wordCrew S z q) K ks u l Φ) := by
  have hop : ∀ (a : Axis) (m : ℕ) (k : κ) (Φ : Places κ n → (κ → ι) → W),
      crewFluxHop S q a m k (crewWave z u Φ) = crewWave z u (crewHop (wordCrew S z q) u a m k Φ) := by
    intro a m k Φ
    funext X E w
    show (S.spin k).up a (z (tpairing (E + tstring (q k (w k)) a m (tmove a (-(m : ℤ)) (X k))) u)
          • Φ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w)
        + (S.spin k).dn a (z (tpairing (E - tstring (q k (w k)) a m (X k)) u)
          • Φ (Function.update X k (tmove a (m : ℤ) (X k))) w)
      = z (tpairing E u) • ((S.spin k).up a (z (total q w (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k)))))
            • Φ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w)
          + (S.spin k).dn a (z (total q w (Pi.single k (-(talong u a m (X k)))))
            • Φ (Function.update X k (tmove a (m : ℤ) (X k))) w))
    rw [tpairing_add, tpairing_sub, tpairing_tstring, tpairing_tstring, total_single, total_single, smul_add,
      ← S.up_smul, ← S.dn_smul, smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, smul_neg,
      sub_eq_add_neg]
  refine fold_passes (crewWave z u) (crewStep (wordCrew S z q) K ks u) (crewFluxStep S q K ks) (fun s Φ => ?_) l Φ
  show crewFluxRule K (ks.foldl (fun Φ k => crewFluxHop S q s.axis s.size k Φ) (crewWave z u Φ)) = _
  rw [fold_passes (crewWave z u) (crewHop (wordCrew S z q) u s.axis s.size) (crewFluxHop S q s.axis s.size)
    (fun k Φ => hop s.axis s.size k Φ)]
  funext X E
  exact hK X (z (tpairing E u)) _

/-- **On a finite torus the two forms of a read built of hops are one**: on every wave of the angles, for whole-number
    charges and a share that passes complex numbers. -/
theorem crewFluxRead_wave [NeZero n] (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (T : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hT : ∀ X (c : ℂ) v, T X (c • v) = c • T X v) (a : Axis) (m : ℕ)
    (k : κ) (u : TLinks n G) (Φ : Places κ n → (κ → ι) → W) :
    crewFluxRead q T a m k (crewWave z u Φ) = crewWave z u (crewRead (wordCrew S z q) T a m k u Φ) := by
  funext X E
  have twice : (fun w => (crewWave z u Φ X E w + crewWave z u Φ X E w)
        - (crewFluxFwd q a m k (crewWave z u Φ) X E w + crewFluxBack q a m k (crewWave z u Φ) X E w))
      = z (tpairing E u) • crewTwice (wordCrew S z q) a m k u Φ X := by
    funext w
    show (z (tpairing E u) • Φ X w + z (tpairing E u) • Φ X w)
        - (z (tpairing (E + tstring (q k (w k)) a m (tmove a (-(m : ℤ)) (X k))) u)
              • Φ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w
            + z (tpairing (E - tstring (q k (w k)) a m (X k)) u) • Φ (Function.update X k (tmove a (m : ℤ) (X k))) w)
      = z (tpairing E u) • ((Φ X w + Φ X w)
          - (z (total q w (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k)))))
                • Φ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w
              + z (total q w (Pi.single k (-(talong u a m (X k)))))
                • Φ (Function.update X k (tmove a (m : ℤ) (X k))) w))
    rw [tpairing_add, tpairing_sub, tpairing_tstring, tpairing_tstring, total_single, total_single, smul_sub, smul_add,
      smul_add, smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, smul_neg, ← sub_eq_add_neg]
  show crewWave z u Φ X E - T X (fun w => (crewWave z u Φ X E w + crewWave z u Φ X E w)
      - (crewFluxFwd q a m k (crewWave z u Φ) X E w + crewFluxBack q a m k (crewWave z u Φ) X E w)) = _
  rw [twice, hT]
  exact funext fun w => (smul_sub (z (tpairing E u)) (Φ X w) (T X (crewTwice (wordCrew S z q) a m k u Φ X) w)).symm

omit [Fintype κ] [DecidableEq κ] in
/-- **And the two forms of every beat made of moves are one** on a finite torus, where each move's two forms are: the
    first of each pair acts with the links' own field in the amplitude, the second in the angles. -/
theorem moves_wave [NeZero n] (z : AddChar G ℂ) (u : TLinks n G) :
    ∀ (l : List ((CAmp κ n ℤ ι W → CAmp κ n ℤ ι W) × Move κ ((κ → ι) → W) n G)),
      (∀ M ∈ l, ∀ Φ, M.1 (crewWave z u Φ) = crewWave z u (M.2 u Φ)) → ∀ Φ : Places κ n → (κ → ι) → W,
        l.foldl (fun Ψ M => M.1 Ψ) (crewWave z u Φ) = crewWave z u (l.foldl (fun Φ M => M.2 u Φ) Φ)
  | [], _, _ => rfl
  | M :: l, hl, Φ => by
    show l.foldl (fun Ψ M => M.1 Ψ) (M.1 (crewWave z u Φ)) = _
    rw [hl M (List.mem_cons_self _ _) Φ]
    exact moves_wave z u l (fun M' hM => hl M' (List.mem_cons_of_mem _ hM)) (M.2 u Φ)

/-! ## 5. The levels: no site function moves one, and a twist brings them back -/

/-- **NO SITE FUNCTION MOVES A LEVEL OF THE CREW**, at any number of walkers that meet, so at any density of them on a
    finite torus, for every rule that passes the crew's turns: a state is at the level `c` of the walk in a field on the
    links exactly when the transformed state is at `c` in that field with the site function's change added. -/
theorem crew_level (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : KeepsCrew (wordCrew S z q) K) (ks : List κ) (g : TSite n → G) (u : TLinks n G) (l : List SubStep) (c : ℂ)
    (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S z q) K ks (tgauge g u) l (crewGauge (wordCrew S z q) g Ψ) = c • crewGauge (wordCrew S z q) g Ψ
      ↔ crewWalk (wordCrew S z q) K ks u l Ψ = c • Ψ := by
  have pass : ∀ (g : TSite n → G) (Φ : Places κ n → (κ → ι) → W),
      crewGauge (wordCrew S z q) g (c • Φ) = c • crewGauge (wordCrew S z q) g Φ :=
    fun g Φ => funext fun X => funext fun w => smul_comm _ c (Φ X w)
  rw [crew_gauge _ _ hK, ← pass]
  constructor
  · intro h
    rw [← crewGauge_neg (wordCrew S z q) g (crewWalk (wordCrew S z q) K ks u l Ψ), h, crewGauge_neg]
  · intro h
    rw [h]

/-- In two fields on the links that turn every walker's every word alike the walk is the same. -/
theorem crewWalk_congr (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (ks : List κ) (u u' : TLinks n G)
    (h : ∀ k i a y, z (q k i • u a y) = z (q k i • u' a y)) (l : List SubStep) (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S z q) K ks u l Ψ = crewWalk (wordCrew S z q) K ks u' l Ψ := by
  have along : ∀ k i a y (m : ℕ), z (q k i • talong u a m y) = z (q k i • talong u' a m y) := by
    intro k i a y m
    induction m with
    | zero => rfl
    | succ m ih =>
      have e : ∀ u : TLinks n G, talong u a (m + 1) y = talong u a m y + u a (tmove a (m : ℤ) y) :=
        fun u => Finset.sum_range_succ _ _
      rw [e, e, smul_add, smul_add, AddChar.map_add_eq_mul, AddChar.map_add_eq_mul, ih, h]
  have back : ∀ k i a y (m : ℕ), z (q k i • -(talong u a m y)) = z (q k i • -(talong u' a m y)) := by
    intro k i a y m
    rw [smul_neg, smul_neg, AddChar.map_neg_eq_inv, AddChar.map_neg_eq_inv, along]
  have hop : ∀ (a : Axis) (m : ℕ) (k : κ) (Φ : Places κ n → (κ → ι) → W),
      crewHop (wordCrew S z q) u a m k Φ = crewHop (wordCrew S z q) u' a m k Φ := by
    intro a m k Φ
    funext X w
    show (S.spin k).up a (z (total q w (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k))))) • _)
        + (S.spin k).dn a (z (total q w (Pi.single k (-(talong u a m (X k))))) • _)
      = (S.spin k).up a (z (total q w (Pi.single k (talong u' a m (tmove a (-(m : ℤ)) (X k))))) • _)
        + (S.spin k).dn a (z (total q w (Pi.single k (-(talong u' a m (X k))))) • _)
    rw [total_single, total_single, total_single, total_single, along, back]
  refine fold_passes id (crewStep (wordCrew S z q) K ks u') (crewStep (wordCrew S z q) K ks u) (fun s Φ => ?_) l Ψ
  exact congrArg (crewRule K) (fold_passes id (crewHop (wordCrew S z q) u' s.axis s.size)
    (crewHop (wordCrew S z q) u s.axis s.size) (fun k Φ => hop s.axis s.size k Φ) ks Φ)

/-- The sum of `f` over the places of the ring before `j`, counted from the seam. -/
def ringHeap [NeZero n] (f : ZMod n → G) (j : ZMod n) : G := ∑ i ∈ Finset.range j.val, f (i : ZMod n)

/-- Where `f` sums to zero round the ring its heap has no seam: one step on it grows by `f` at every place. -/
theorem ringHeap_step [NeZero n] (f : ZMod n → G) (h0 : ∑ i, f i = 0) (j : ZMod n) :
    ringHeap f (j + 1) = ringHeap f j + f j := by
  have grow : ∑ i ∈ Finset.range (j.val + 1), f (i : ZMod n) = ringHeap f j + f j := by
    rw [Finset.sum_range_succ, ZMod.natCast_zmod_val]
    rfl
  have hv : ((j + 1).val : ℕ) = (j.val + 1) % n := by
    rw [ZMod.val_add, ZMod.val_one_eq_one_mod, Nat.add_mod_mod]
  rcases Nat.lt_or_ge (j.val + 1) n with h | h
  · rw [← grow]
    unfold ringHeap
    rw [hv, Nat.mod_eq_of_lt h]
  · have hn : j.val + 1 = n := le_antisymm (ZMod.val_lt j) h
    have round : ∑ i ∈ Finset.range n, f (i : ZMod n) = ∑ i, f i :=
      Finset.sum_bij' (fun i _ => (i : ZMod n)) (fun i _ => i.val) (fun _ _ => Finset.mem_univ _)
        (fun i _ => Finset.mem_range.mpr (ZMod.val_lt i)) (fun i hi => ZMod.val_cast_of_lt (Finset.mem_range.mp hi))
        (fun i _ => ZMod.natCast_zmod_val i) (fun _ _ => rfl)
    rw [← grow, hn, round, h0]
    unfold ringHeap
    rw [hv, hn, Nat.mod_self]
    exact Finset.sum_range_zero _

/-- **A FIELD ALONG ITS OWN AXIS MOVES NO LEVEL OF THE CREW** where it sums to zero round the torus: an angle more on
    the links along `a` that depends on the place along `a` alone, a wave along its own axis among them, at any number
    of walkers that meet, for every rule that passes the crew's turns. -/
theorem crew_lengthwise [NeZero n] (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : KeepsCrew (wordCrew S z q) K) (ks : List κ) (a : Axis)
    (f : ZMod n → G) (h0 : ∑ i, f i = 0) (u : TLinks n G) (l : List SubStep) (c : ℂ)
    (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S z q) K ks (fun b y => u b y + if b = a then f (y a) else 0) l
        (crewGauge (wordCrew S z q) (fun y => ringHeap f (y a)) Ψ)
        = c • crewGauge (wordCrew S z q) (fun y => ringHeap f (y a)) Ψ
      ↔ crewWalk (wordCrew S z q) K ks u l Ψ = c • Ψ := by
  have e : (fun b y => u b y + if b = a then f (y a) else 0) = tgauge (fun y : TSite n => ringHeap f (y a)) u := by
    funext b y
    show u b y + (if b = a then f (y a) else 0) = u b y + ringHeap f (tmove b 1 y a) - ringHeap f (y a)
    by_cases hb : b = a
    · subst hb
      have m : tmove b 1 y b = y b + 1 := by
        show y b + (Pi.single b ((1 : ℤ) : ZMod n) : TSite n) b = y b + 1
        rw [Pi.single_eq_same, Int.cast_one]
      rw [if_pos rfl, m, ringHeap_step f h0]
      abel
    · have m : tmove b 1 y a = y a := by
        show y a + (Pi.single b ((1 : ℤ) : ZMod n) : TSite n) a = y a
        rw [Pi.single_eq_of_ne (Ne.symm hb), add_zero]
      rw [if_neg hb, m]
      abel
  rw [e]
  exact crew_level S z q K hK ks _ u l c Ψ

/-- The site function that grows by `θ a` a site along each axis, counted from the seam. -/
def seam [NeZero n] (θ : Axis → G) (y : TSite n) : G := ∑ a : Axis, (y a).val • θ a

theorem seam_move [NeZero n] (θ : Axis → G) (a : Axis) (y : TSite n) :
    ∃ r : ℕ, seam θ (tmove a 1 y) + r • n • θ a = seam θ y + θ a := by
  have others : ∀ b, b ≠ a → (tmove a 1 y b).val • θ b = (y b).val • θ b := by
    intro b hb
    have e : tmove a 1 y b = y b := by
      show y b + (Pi.single a ((1 : ℤ) : ZMod n) : TSite n) b = y b
      rw [Pi.single_eq_of_ne hb, add_zero]
    rw [e]
  have itself : tmove a 1 y a = y a + 1 := by
    show y a + (Pi.single a ((1 : ℤ) : ZMod n) : TSite n) a = y a + 1
    rw [Pi.single_eq_same, Int.cast_one]
  have hv : ((y a + 1).val : ℕ) = ((y a).val + 1) % n := by
    rw [ZMod.val_add, ZMod.val_one_eq_one_mod, Nat.add_mod_mod]
  refine ⟨((y a).val + 1) / n, ?_⟩
  unfold seam
  rw [← Finset.add_sum_erase Finset.univ (fun b => (tmove a 1 y b).val • θ b) (Finset.mem_univ a),
    ← Finset.add_sum_erase Finset.univ (fun b => (y b).val • θ b) (Finset.mem_univ a),
    Finset.sum_congr rfl fun b hb => others b (Finset.ne_of_mem_erase hb), itself, hv]
  have key : (((y a).val + 1) % n) • θ a + (((y a).val + 1) / n) • n • θ a = (y a).val • θ a + θ a := by
    rw [smul_smul, ← add_smul, Nat.mul_comm, Nat.mod_add_div, add_smul, one_smul]
  calc _ = ((((y a).val + 1) % n) • θ a + (((y a).val + 1) / n) • n • θ a)
        + ∑ b ∈ Finset.univ.erase a, (y b).val • θ b := by abel
    _ = _ := by rw [key]; abel

/-- **A TWIST BRINGS THE CREW'S LEVELS BACK.** A uniform angle `θ` more on every link, whose `n` steps round the torus
    turn no charge, leaves every level where it is, at any number of walkers that meet, for every rule that passes the
    crew's turns. At the phase `2π/n` along any axes is such an angle (`phase_twist`). -/
theorem crew_twist_period [NeZero n] (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : KeepsCrew (wordCrew S z q) K) (ks : List κ) (θ : Axis → G)
    (hθ : ∀ k i a, z (q k i • n • θ a) = 1) (u : TLinks n G) (l : List SubStep) (c : ℂ)
    (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S z q) K ks (fun a y => u a y + θ a) l (crewGauge (wordCrew S z q) (seam θ) Ψ)
        = c • crewGauge (wordCrew S z q) (seam θ) Ψ
      ↔ crewWalk (wordCrew S z q) K ks u l Ψ = c • Ψ := by
  have same : ∀ k i a y, z (q k i • (u a y + θ a)) = z (q k i • tgauge (seam θ) u a y) := by
    intro k i a y
    obtain ⟨r, hr⟩ := seam_move θ a y
    have e : u a y + θ a = tgauge (seam θ) u a y + r • n • θ a := by
      show u a y + θ a = u a y + seam θ (tmove a 1 y) - seam θ y + r • n • θ a
      have h : θ a = seam θ (tmove a 1 y) + r • n • θ a - seam θ y := by rw [hr]; abel
      conv_lhs => rw [h]
      abel
    have one : z (q k i • r • n • θ a) = 1 := by
      rw [smul_comm (q k i) r, AddChar.map_nsmul_eq_pow, hθ, one_pow]
    rw [e, smul_add, AddChar.map_add_eq_mul, one, mul_one]
  rw [crewWalk_congr S z q K ks _ (tgauge (seam θ) u) same]
  exact crew_level S z q K hK ks (seam θ) u l c Ψ

omit [Fintype κ] [DecidableEq κ] in
/-- At the phase with real angles the `n` steps of `2π/n` round the torus turn no whole-number charge. -/
theorem phase_twist (n : ℕ) [NeZero n] (q : ℤ) : phaseChar (q • n • (2 * Real.pi / n)) = 1 := by
  have hn : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (NeZero.ne n)
  have e : (q • n • (2 * Real.pi / n) : ℝ) = q * (2 * Real.pi) := by
    rw [nsmul_eq_mul, mul_div_cancel₀ _ hn, zsmul_eq_mul]
  rw [e]
  show Complex.exp ((((q : ℝ) * (2 * Real.pi) : ℝ) : ℂ) * Complex.I) = 1
  rw [Complex.exp_eq_one_iff]
  exact ⟨q, by push_cast; ring⟩

end Words

/-! ## 6. Alike walkers that all hop: the exchange passes the walk, and a state stays of its kind -/

section Alike

variable {κ : Type} [Fintype κ] {W : Type} [AddCommGroup W] [Module ℂ W] {ι G A : Type} [AddCommGroup G]
  [AddCommGroup A] {n : ℕ}

/-- **The walkers are alike**: what an exchange `π` of the walkers does to the spins' value. The exchange that moves no
    walker does nothing, one exchange after another is the two together, and `π` takes the spin rule of walker `k` to
    that of walker `π k`. -/
structure Alike (S : Spins κ W) where
  swap : Equiv.Perm κ → W → W
  swap_one : ∀ v, swap 1 v = v
  swap_mul : ∀ π π' v, swap (π * π') v = swap π (swap π' v)
  swap_add : ∀ π v v', swap π (v + v') = swap π v + swap π v'
  swap_smul : ∀ π (c : ℂ) v, swap π (c • v) = c • swap π v
  swap_up : ∀ π k a v, swap π ((S.spin k).up a v) = (S.spin (π k)).up a (swap π v)
  swap_dn : ∀ π k a v, swap π ((S.spin k).dn a v) = (S.spin (π k)).dn a (swap π v)

/-- **The exchange of the walkers**: walker `π k` takes the place, the word and the spin of walker `k`. -/
def exchange {S : Spins κ W} (P : Alike S) (π : Equiv.Perm κ) (Ψ : Places κ n → (κ → ι) → W) :
    Places κ n → (κ → ι) → W := fun X w => P.swap π (Ψ (X ∘ π) (w ∘ π))

omit [Fintype κ] in
/-- The exchange of two walkers that agree in something leaves it as it is. -/
theorem swap_same [DecidableEq κ] {β : Type} (f : κ → β) (j k : κ) (h : f j = f k) : f ∘ Equiv.swap j k = f := by
  funext i
  show f (Equiv.swap j k i) = f i
  by_cases hj : i = j
  · rw [hj, Equiv.swap_apply_left, h]
  · by_cases hk : i = k
    · rw [hk, Equiv.swap_apply_right, h]
    · rw [Equiv.swap_apply_of_ne_of_ne hj hk]

omit [Fintype κ] in
/-- A walker moved after the exchange is that walker's partner moved before it. -/
theorem moved_exchanged [DecidableEq κ] {β : Type} (π : Equiv.Perm κ) (X : κ → β) (k : κ) (y : β) :
    Function.update X (π k) y ∘ π = Function.update (X ∘ π) k y :=
  Function.update_comp_eq_of_injective X π.injective k y

variable [DecidableEq κ]

/-- The exchange takes one walker's hop to its partner's, where one table of charges serves all the walkers. -/
theorem exchange_hop {S : Spins κ W} (P : Alike S) (z : AddChar G ℂ) (q : ι → ℤ) (π : Equiv.Perm κ) (u : TLinks n G)
    (a : Axis) (m : ℕ) (k : κ) (Ψ : Places κ n → (κ → ι) → W) :
    exchange P π (crewHop (wordCrew S z fun _ => q) u a m k Ψ)
      = crewHop (wordCrew S z fun _ => q) u a m (π k) (exchange P π Ψ) := by
  funext X w
  show P.swap π ((S.spin k).up a (z (total (fun _ => q) (w ∘ π) (Pi.single k (talong u a m (tmove a (-(m : ℤ))
          (X (π k)))))) • Ψ (Function.update (X ∘ π) k (tmove a (-(m : ℤ)) (X (π k)))) (w ∘ π))
        + (S.spin k).dn a (z (total (fun _ => q) (w ∘ π) (Pi.single k (-(talong u a m (X (π k))))))
          • Ψ (Function.update (X ∘ π) k (tmove a (m : ℤ) (X (π k)))) (w ∘ π)))
    = (S.spin (π k)).up a (z (total (fun _ => q) w (Pi.single (π k) (talong u a m (tmove a (-(m : ℤ)) (X (π k))))))
          • P.swap π (Ψ (Function.update X (π k) (tmove a (-(m : ℤ)) (X (π k))) ∘ π) (w ∘ π)))
        + (S.spin (π k)).dn a (z (total (fun _ => q) w (Pi.single (π k) (-(talong u a m (X (π k))))))
          • P.swap π (Ψ (Function.update X (π k) (tmove a (m : ℤ) (X (π k))) ∘ π) (w ∘ π)))
  rw [P.swap_add, P.swap_up, P.swap_dn, P.swap_smul, P.swap_smul, moved_exchanged, moved_exchanged, total_single,
    total_single, total_single, total_single]
  rfl

/-- Every walker once. -/
def everyone (κ : Type) [Fintype κ] : List κ := (Finset.univ : Finset κ).toList

omit [DecidableEq κ] in
theorem everyone_exchanged (π : Equiv.Perm κ) : ((everyone κ).map π).Perm (everyone κ) := by
  classical
  refine (List.perm_ext_iff_of_nodup ((Finset.nodup_toList _).map π.injective) (Finset.nodup_toList _)).mpr fun k => ?_
  constructor
  · intro _
    exact Finset.mem_toList.mpr (Finset.mem_univ k)
  · intro _
    exact List.mem_map.mpr ⟨π.symm k, Finset.mem_toList.mpr (Finset.mem_univ _), π.apply_symm_apply k⟩

/-- **THE EXCHANGE OF ALIKE WALKERS PASSES THE WALK** in which they all hop at every sub-step, in every field on the
    links, where one table of charges serves all the walkers and the exchange passes the rule. -/
theorem exchange_walk {S : Spins κ W} (P : Alike S) (z : AddChar G ℂ) (q : ι → ℤ) (π : Equiv.Perm κ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : ∀ Ψ : Places κ n → (κ → ι) → W, exchange P π (crewRule K Ψ) = crewRule K (exchange P π Ψ)) (u : TLinks n G)
    (l : List SubStep) (Ψ : Places κ n → (κ → ι) → W) :
    exchange P π (crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l Ψ)
      = crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l (exchange P π Ψ) := by
  have hops : ∀ (s : SubStep) (ks : List κ) (Φ : Places κ n → (κ → ι) → W),
      exchange P π (ks.foldl (fun Φ k => crewHop (wordCrew S z fun _ => q) u s.axis s.size k Φ) Φ)
        = (ks.map π).foldl (fun Φ k => crewHop (wordCrew S z fun _ => q) u s.axis s.size k Φ) (exchange P π Φ) := by
    intro s ks Φ
    rw [List.foldl_map]
    exact (fold_passes (exchange P π) (crewHop (wordCrew S z fun _ => q) u s.axis s.size)
      (fun k => crewHop (wordCrew S z fun _ => q) u s.axis s.size (π k))
      (fun k Φ => (exchange_hop P z q π u s.axis s.size k Φ).symm) ks Φ).symm
  have step : ∀ s Φ, crewStep (wordCrew S z fun _ => q) K (everyone κ) u s (exchange P π Φ)
      = exchange P π (crewStep (wordCrew S z fun _ => q) K (everyone κ) u s Φ) := by
    intro s Φ
    have h := crew_order (wordCrew S z fun _ => q) K (everyone_exchanged π) u [s] (exchange P π Φ)
    show crewStep _ K (everyone κ) u s (exchange P π Φ) = exchange P π (crewRule K _)
    rw [hK, hops]
    exact h.symm
  exact (fold_passes (exchange P π) (crewStep (wordCrew S z fun _ => q) K (everyone κ) u)
    (crewStep (wordCrew S z fun _ => q) K (everyone κ) u) step l Ψ).symm

/-- A state of the kind `ε`: every exchange of the walkers multiplies it by a number of its own. With `1` for every
    exchange it is the kind that no exchange changes. With the exchange's sign it is, for the record's walkers and their
    exchange (`recordAlike`), the kind of the exclusion (`one_to_a_mode`). -/
def OfKind {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (Ψ : Places κ n → (κ → ι) → W) : Prop :=
  ∀ π, exchange P π Ψ = ε π • Ψ

/-- **A STATE STAYS OF ITS KIND**, along the walk in which all the walkers hop at every sub-step, in every field on the
    links, for alike walkers with one table of charges and a rule that treats them alike and passes complex numbers. -/
theorem kind_kept {S : Spins κ W} (P : Alike S) (z : AddChar G ℂ) (q : ι → ℤ) (ε : Equiv.Perm κ → ℂ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : ∀ π (Ψ : Places κ n → (κ → ι) → W), exchange P π (crewRule K Ψ) = crewRule K (exchange P π Ψ))
    (hz : ∀ X (c : ℂ) v, K X (c • v) = c • K X v) (u : TLinks n G) (l : List SubStep)
    (Ψ : Places κ n → (κ → ι) → W) (hΨ : OfKind P ε Ψ) :
    OfKind P ε (crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l Ψ) := by
  intro π
  have hop : ∀ (c : ℂ) a m k (Φ : Places κ n → (κ → ι) → W), crewHop (wordCrew S z fun _ => q) u a m k (c • Φ)
      = c • crewHop (wordCrew S z fun _ => q) u a m k Φ := by
    intro c a m k Φ
    funext X w
    show (S.spin k).up a (z _ • c • Φ _ w) + (S.spin k).dn a (z _ • c • Φ _ w)
      = c • ((S.spin k).up a (z _ • Φ _ w) + (S.spin k).dn a (z _ • Φ _ w))
    rw [smul_comm _ c, smul_comm _ c, S.up_smul, S.dn_smul, smul_add]
  have walk : ∀ c : ℂ, crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l (c • Ψ)
      = c • crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l Ψ := by
    intro c
    refine fold_passes (fun Φ : Places κ n → (κ → ι) → W => c • Φ)
      (crewStep (wordCrew S z fun _ => q) K (everyone κ) u) _ (fun s Φ => ?_) l Ψ
    show crewRule K ((everyone κ).foldl (fun Φ k => crewHop _ u s.axis s.size k Φ) (c • Φ)) = _
    rw [fold_passes (fun Φ : Places κ n → (κ → ι) → W => c • Φ) (crewHop (wordCrew S z fun _ => q) u s.axis s.size) _
      (fun k Φ => hop c s.axis s.size k Φ)]
    exact funext fun X => hz X c _
  rw [exchange_walk P z q π K (hK π), hΨ π, walk]

omit [DecidableEq κ] in
/-- **The transformation keeps the kind**, where one table of charges serves all the walkers: it commutes with every
    exchange of them. -/
theorem exchange_gauge {S : Spins κ W} (P : Alike S) (z : AddChar G ℂ) (q : ι → ℤ) (π : Equiv.Perm κ)
    (g : TSite n → G) (Ψ : Places κ n → (κ → ι) → W) :
    exchange P π (crewGauge (wordCrew S z fun _ => q) g Ψ)
      = crewGauge (wordCrew S z fun _ => q) g (exchange P π Ψ) := by
  funext X w
  show P.swap π (z (∑ k, q (w (π k)) • g (X (π k))) • Ψ (X ∘ π) (w ∘ π))
    = z (∑ k, q (w k) • g (X k)) • P.swap π (Ψ (X ∘ π) (w ∘ π))
  rw [P.swap_smul, Equiv.sum_comp π fun k => q (w k) • g (X k)]

omit [DecidableEq κ] in
/-- **And the constraint does not see the exchange** of walkers with one table of charges: the charge held at every site
    is the same. -/
theorem held_exchanged (q : ι → A) (π : Equiv.Perm κ) (X : Places κ n) (w : κ → ι) :
    held (fun _ => q) (X ∘ π) (w ∘ π) = held (fun _ => q) X w :=
  funext fun y => Equiv.sum_comp π fun k => if y = X k then q (w k) else 0

omit [Fintype κ] [DecidableEq κ] in
theorem exchange_smul {S : Spins κ W} (P : Alike S) (π : Equiv.Perm κ) (c : ℂ) (Ψ : Places κ n → (κ → ι) → W) :
    exchange P π (c • Ψ) = c • exchange P π Ψ :=
  funext fun X => funext fun w => P.swap_smul π c (Ψ (X ∘ π) (w ∘ π))

/-- **The levels of a kind**: the numbers at which the walk of alike walkers with one table of charges, all of them
    hopping at every sub-step, has a state of the kind `ε` that is not zero. The set says which numbers are levels and
    not how many states each has; `kind_states_onto` speaks of the states. A level `exp (-i ω)` holds its energy `ω` up
    to whole turns. The set is empty where zero is the only state of the kind. On the grid a state is any function of
    the places, however it grows: there every number but zero is in the set for one free walker that always goes
    forward. -/
def kindLevels {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (u : TLinks n G) (l : List SubStep) : Set ℂ :=
  {c | ∃ Ψ : Places κ n → (κ → ι) → W, Ψ ≠ 0 ∧ OfKind P ε Ψ
    ∧ crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l Ψ = c • Ψ}

/-- Where a site function carries the levels of the walk in one field to those in another, the levels of each kind are
    the same in both. -/
theorem kindLevels_same {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (u u' : TLinks n G) (l : List SubStep) (g : TSite n → G)
    (h : ∀ (c : ℂ) (Ψ : Places κ n → (κ → ι) → W),
      crewWalk (wordCrew S z fun _ => q) K (everyone κ) u' l (crewGauge (wordCrew S z fun _ => q) g Ψ)
          = c • crewGauge (wordCrew S z fun _ => q) g Ψ
        ↔ crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l Ψ = c • Ψ) :
    kindLevels P ε z q K u' l = kindLevels P ε z q K u l := by
  have zero : ∀ g : TSite n → G, crewGauge (wordCrew S z fun _ => q) g (0 : Places κ n → (κ → ι) → W) = 0 :=
    fun g => funext fun X => funext fun w => smul_zero _
  have kind : ∀ (g : TSite n → G) (Ψ : Places κ n → (κ → ι) → W), OfKind P ε Ψ →
      OfKind P ε (crewGauge (wordCrew S z fun _ => q) g Ψ) := fun g Ψ hΨ π => by
    rw [exchange_gauge, hΨ π]
    exact funext fun X => funext fun w => smul_comm _ (ε π) (Ψ X w)
  have back : ∀ Ψ : Places κ n → (κ → ι) → W,
      crewGauge (wordCrew S z fun _ => q) g (crewGauge (wordCrew S z fun _ => q) (-g) Ψ) = Ψ := fun Ψ => by
    have := crewGauge_neg (wordCrew S z fun _ => q) (-g) Ψ
    rwa [neg_neg] at this
  ext c
  constructor
  · rintro ⟨Ψ, h0, hΨ, hc⟩
    refine ⟨crewGauge (wordCrew S z fun _ => q) (-g) Ψ, fun h1 => h0 ?_, kind _ Ψ hΨ, (h c _).mp ?_⟩
    · rw [← back Ψ, h1, zero]
    · rw [back]
      exact hc
  · rintro ⟨Ψ, h0, hΨ, hc⟩
    refine ⟨crewGauge (wordCrew S z fun _ => q) g Ψ, fun h1 => h0 ?_, kind _ Ψ hΨ, (h c Ψ).mpr hc⟩
    rw [← crewGauge_neg (wordCrew S z fun _ => q) g Ψ, h1, zero]

/-- **THE WARD IDENTITY OF WALKERS THAT MEET, IN EACH KIND**: the levels of a kind are the same in a field on the links
    and in that field with a site function's change added, at any number of alike walkers with one table of charges and
    for every rule that passes the crew's turns. -/
theorem kindLevels_gauge {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : KeepsCrew (wordCrew S z fun _ => q) K) (g : TSite n → G)
    (u : TLinks n G) (l : List SubStep) :
    kindLevels P ε z q K (tgauge g u) l = kindLevels P ε z q K u l :=
  kindLevels_same P ε z q K u _ l g fun c Ψ => crew_level S z (fun _ => q) K hK (everyone κ) g u l c Ψ

/-- **THE STATES OF A KIND AT A LEVEL GO ONE TO ONE ONTO THOSE AT THAT LEVEL**, by the transformation, for every rule
    that passes the crew's turns: from the walk in a field on the links to the walk in that field with the site
    function's change added. So how many there are is the same too, which the set `kindLevels` does not say. -/
theorem kind_states_onto {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : KeepsCrew (wordCrew S z fun _ => q) K) (g : TSite n → G)
    (u : TLinks n G) (l : List SubStep) (c : ℂ) :
    Set.BijOn (crewGauge (wordCrew S z fun _ => q) g)
      {Ψ | OfKind P ε Ψ ∧ crewWalk (wordCrew S z fun _ => q) K (everyone κ) u l Ψ = c • Ψ}
      {Ψ | OfKind P ε Ψ ∧ crewWalk (wordCrew S z fun _ => q) K (everyone κ) (tgauge g u) l Ψ = c • Ψ} := by
  have kind : ∀ (g : TSite n → G) (Ψ : Places κ n → (κ → ι) → W), OfKind P ε Ψ →
      OfKind P ε (crewGauge (wordCrew S z fun _ => q) g Ψ) := fun g Ψ hΨ π => by
    rw [exchange_gauge, hΨ π]
    exact funext fun X => funext fun w => smul_comm _ (ε π) (Ψ X w)
  have back : ∀ Ψ : Places κ n → (κ → ι) → W,
      crewGauge (wordCrew S z fun _ => q) g (crewGauge (wordCrew S z fun _ => q) (-g) Ψ) = Ψ := fun Ψ => by
    have := crewGauge_neg (wordCrew S z fun _ => q) (-g) Ψ
    rwa [neg_neg] at this
  refine ⟨fun Ψ h => ⟨kind g Ψ h.1, (crew_level S z _ K hK _ g u l c Ψ).mpr h.2⟩, fun Ψ _ Φ _ h => ?_, fun Ψ h => ?_⟩
  · rw [← crewGauge_neg (wordCrew S z fun _ => q) g Ψ, h, crewGauge_neg]
  · refine ⟨crewGauge (wordCrew S z fun _ => q) (-g) Ψ, ⟨kind (-g) Ψ h.1, ?_⟩, back Ψ⟩
    refine (crew_level S z _ K hK _ g u l c _).mp ?_
    rw [back]
    exact h.2

/-- **A field along its own axis moves no level of a kind** where it sums to zero round the torus: an angle more on the
    links along `a` that depends on the place along `a` alone, for every rule that passes the crew's turns. -/
theorem kindLevels_lengthwise [NeZero n] {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ)
    (q : ι → ℤ) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : KeepsCrew (wordCrew S z fun _ => q) K)
    (a : Axis) (f : ZMod n → G) (h0 : ∑ i, f i = 0) (u : TLinks n G) (l : List SubStep) :
    kindLevels P ε z q K (fun b y => u b y + if b = a then f (y a) else 0) l = kindLevels P ε z q K u l :=
  kindLevels_same P ε z q K u _ l (fun y => ringHeap f (y a)) fun c Ψ =>
    crew_lengthwise S z (fun _ => q) K hK (everyone κ) a f h0 u l c Ψ

/-- **The levels of a kind have the twist's period**, for every rule that passes the crew's turns: a uniform angle more
    on every link, whose `n` steps round the torus turn no charge, leaves them as they are. -/
theorem kindLevels_twist [NeZero n] {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ)
    (q : ι → ℤ) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : KeepsCrew (wordCrew S z fun _ => q) K)
    (θ : Axis → G) (hθ : ∀ i a, z (q i • n • θ a) = 1) (u : TLinks n G) (l : List SubStep) :
    kindLevels P ε z q K (fun a y => u a y + θ a) l = kindLevels P ε z q K u l :=
  kindLevels_same P ε z q K u _ l (seam θ) fun c Ψ =>
    crew_twist_period S z (fun _ => q) K hK (everyone κ) θ (fun _ => hθ) u l c Ψ

/-- **THE WARD IDENTITY OF THE RESPONSE, FOR WALKERS THAT MEET**: the second response of every real number `F` read off
    the set of a kind's levels, to a site function's change of the links and to any other field `w` on them, is zero, in
    either order and about every field `u`, for every rule that passes the crew's turns. The levels are those of the
    walk in the whole angles, so the current's part and the contact term are both in it. Where `F` has no slope along
    `w`, `deriv` is Lean's `0`. -/
theorem kindLevels_response {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar ℝ ℂ) (q : ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (hK : KeepsCrew (wordCrew S z fun _ => q) K) (F : Set ℂ → ℝ)
    (g : TSite n → ℝ) (u w : TLinks n ℝ) (l : List SubStep) :
    deriv (fun t : ℝ => deriv (fun s : ℝ =>
        F (kindLevels P ε z q K (tgauge (fun y => s * g y) fun a y => u a y + t * w a y) l)) 0) 0 = 0
      ∧ deriv (fun s : ℝ => deriv (fun t : ℝ =>
        F (kindLevels P ε z q K (tgauge (fun y => s * g y) fun a y => u a y + t * w a y) l)) 0) 0 = 0 := by
  simp only [kindLevels_gauge P ε z q K hK, deriv_const, and_self]

/- PLANTED FALSE (must fail): a field along its own axis with nothing asked of its sum, a twist among them.
theorem kindLevels_lengthwise_planted [NeZero n] {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ)
    (z : AddChar G ℂ) (q : ι → ℤ) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : KeepsCrew (wordCrew S z fun _ => q) K) (a : Axis) (f : ZMod n → G) (u : TLinks n G) (l : List SubStep) :
    kindLevels P ε z q K (fun b y => u b y + if b = a then f (y a) else 0) l = kindLevels P ε z q K u l :=
  kindLevels_same P ε z q K u _ l (fun y => ringHeap f (y a)) fun c Ψ =>
    crew_lengthwise S z (fun _ => q) K hK (everyone κ) a f (Finset.sum_eq_zero fun _ _ => rfl) u l c Ψ
-/

/-- **A MEETING THAT HANDS THE WORDS ACROSS KEEPS THE CHARGE AT EVERY SITE**, for walkers with one table of charges:
    where walkers `j` and `k` share a site, the number `a` times the value and the number `b` times the value with their
    two words exchanged, whoever else is there. -/
theorem handover_keepsHeld (q : ι → A) (j k : κ) (a b : ℂ) (X : Places κ n) (hX : X j = X k) :
    KeepsTable (held (fun _ => q) X) fun (v : (κ → ι) → W) w => a • v w + b • v (w ∘ Equiv.swap j k) := by
  intro d v hv w hw
  have e : held (fun _ => q) X (w ∘ Equiv.swap j k) = held (fun _ => q) X w := by
    have h := held_exchanged q (Equiv.swap j k) X w
    rw [swap_same X j k hX] at h
    exact h
  show a • v w + b • v (w ∘ Equiv.swap j k) = 0
  rw [hv w hw, hv _ (by rw [e]; exact hw), smul_zero, smul_zero, add_zero]

/- PLANTED FALSE (must fail): the words handed across between two walkers wherever they stand.
theorem handover_keepsHeld_planted (q : ι → A) (j k : κ) (a b : ℂ) (X : Places κ n) :
    KeepsTable (held (fun _ => q) X) fun (v : (κ → ι) → W) w => a • v w + b • v (w ∘ Equiv.swap j k) := by
  intro d v hv w hw
  have e : held (fun _ => q) X (w ∘ Equiv.swap j k) = held (fun _ => q) X w := by
    have h := held_exchanged q (Equiv.swap j k) X w
    rw [swap_same X j k rfl] at h
    exact h
  show a • v w + b • v (w ∘ Equiv.swap j k) = 0
  rw [hv w hw, hv _ (by rw [e]; exact hw), smul_zero, smul_zero, add_zero]
-/

end Alike

/-! ## 7. The record's walkers, any number of them -/

section Own

open Matrix

variable {κ : Type} [DecidableEq κ] {σ : Type} [Fintype σ]

/-- A matrix on one walker's own state, the others' states left as they are. -/
def own (k : κ) (M : Matrix σ σ ℂ) (v : (κ → σ) → ℂ) : (κ → σ) → ℂ :=
  fun s => ∑ t, M (s k) t * v (Function.update s k t)

theorem own_add (k : κ) (M : Matrix σ σ ℂ) (v v' : (κ → σ) → ℂ) : own k M (v + v') = own k M v + own k M v' := by
  funext s
  exact (Finset.sum_congr rfl fun t _ => mul_add _ _ _).trans Finset.sum_add_distrib

theorem own_smul (k : κ) (M : Matrix σ σ ℂ) (c : ℂ) (v : (κ → σ) → ℂ) : own k M (c • v) = c • own k M v := by
  funext s
  show ∑ t, M (s k) t * (c * v (Function.update s k t)) = c * ∑ t, M (s k) t * v (Function.update s k t)
  rw [Finset.mul_sum]
  exact Finset.sum_congr rfl fun t _ => mul_left_comm _ _ _

theorem own_mul (k : κ) (M N : Matrix σ σ ℂ) (v : (κ → σ) → ℂ) : own k M (own k N v) = own k (M * N) v := by
  funext s
  simp only [own, Function.update_same, Function.update_idem, Matrix.mul_apply, Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun t' _ => Finset.sum_congr rfl fun t _ => (mul_assoc _ _ _).symm

theorem own_one [DecidableEq σ] (k : κ) (v : (κ → σ) → ℂ) : own k 1 v = v := by
  funext s
  unfold own
  rw [Finset.sum_eq_single (s k) (fun t _ ht => by rw [Matrix.one_apply_ne (Ne.symm ht), zero_mul])
    (fun h => absurd (Finset.mem_univ _) h), Matrix.one_apply_eq, one_mul, Function.update_eq_self]

theorem own_zero (k : κ) (v : (κ → σ) → ℂ) : own k 0 v = 0 :=
  funext fun _ => Finset.sum_eq_zero fun _ _ => zero_mul _

theorem own_sum (k : κ) (M N : Matrix σ σ ℂ) (v : (κ → σ) → ℂ) : own k M v + own k N v = own k (M + N) v := by
  funext s
  exact (Finset.sum_add_distrib.symm).trans (Finset.sum_congr rfl fun t _ => (add_mul _ _ _).symm)

/-- Matrices on two walkers' own states commute. -/
theorem own_comm (j k : κ) (hjk : j ≠ k) (M N : Matrix σ σ ℂ) (v : (κ → σ) → ℂ) :
    own j M (own k N v) = own k N (own j M v) := by
  funext s
  simp only [own, Function.update_noteq hjk, Function.update_noteq hjk.symm, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun t' _ => Finset.sum_congr rfl fun t _ => ?_
  rw [Function.update_comm hjk, mul_left_comm]

/-- The encounter's projector on a walker's spin, its reader bit left as it is. -/
def recordProj (a : Axis) (b : Bool) : Matrix SR SR ℂ := Matrix.blockDiagonal fun _ : Bool => Encounter.spinProj a b

theorem recordProj_sq (a : Axis) (b : Bool) : recordProj a b * recordProj a b = recordProj a b := by
  unfold recordProj
  rw [← Matrix.blockDiagonal_mul]
  exact congrArg Matrix.blockDiagonal (funext fun _ => spinProj_sq a b)

theorem recordProj_off (a : Axis) (b : Bool) : recordProj a b * recordProj a (!b) = 0 := by
  unfold recordProj
  rw [← Matrix.blockDiagonal_mul]
  exact (congrArg Matrix.blockDiagonal (funext fun _ => spinProj_off a b)).trans Matrix.blockDiagonal_zero

theorem recordProj_whole (a : Axis) : recordProj a true + recordProj a false = 1 := by
  unfold recordProj
  rw [← Matrix.blockDiagonal_add]
  exact (congrArg Matrix.blockDiagonal (funext fun _ => spinProj_whole a)).trans Matrix.blockDiagonal_one

/-- **Walkers with a state of their own each**, any number of them: walker `k` hops by two projectors `Q a true` and
    `Q a false` on its own state, the others' left as they are. -/
def ownSpins [DecidableEq σ] (κ : Type) [DecidableEq κ] (Q : Axis → Bool → Matrix σ σ ℂ)
    (sq : ∀ a b, Q a b * Q a b = Q a b) (off : ∀ a b, Q a b * Q a (!b) = 0) (whole : ∀ a, Q a true + Q a false = 1) :
    Spins κ ((κ → σ) → ℂ) where
  spin := fun k =>
    { up := fun a => own k (Q a true)
      dn := fun a => own k (Q a false)
      up_add := fun _ => own_add k _
      dn_add := fun _ => own_add k _
      up_up := fun a v => (own_mul k _ _ v).trans (congrArg (fun M => own k M v) (sq a true))
      dn_dn := fun a v => (own_mul k _ _ v).trans (congrArg (fun M => own k M v) (sq a false))
      up_dn := fun a v => (own_mul k _ _ v).trans ((congrArg (fun M => own k M v) (off a true)).trans (own_zero k v))
      dn_up := fun a v => (own_mul k _ _ v).trans ((congrArg (fun M => own k M v) (off a false)).trans (own_zero k v))
      whole := fun a v => (own_sum k _ _ v).trans ((congrArg (fun M => own k M v) (whole a)).trans (own_one k v)) }
  up_smul := fun k _ => own_smul k _
  dn_smul := fun k _ => own_smul k _
  up_up := fun j k hjk _ _ => own_comm j k hjk _ _
  up_dn := fun j k hjk _ _ => own_comm j k hjk _ _
  dn_dn := fun j k hjk _ _ => own_comm j k hjk _ _

/-- **The record's walkers, any number of them**: each has a spin and a reader bit of its own, as in ENCOUNTER-1, and
    hops by the encounter's two projectors on its own spin. -/
def recordSpins (κ : Type) [DecidableEq κ] : Spins κ ((κ → SR) → ℂ) :=
  ownSpins κ recordProj recordProj_sq recordProj_off recordProj_whole

/-- An exchange of the walkers takes a matrix on one walker's own state to the same matrix on its partner's. -/
theorem own_exchanged (π : Equiv.Perm κ) (k : κ) (M : Matrix σ σ ℂ) (v : (κ → σ) → ℂ) :
    (fun s => own k M v (s ∘ π)) = own (π k) M fun s => v (s ∘ π) := by
  funext s
  exact Finset.sum_congr rfl fun t _ => congrArg (fun f => M (s (π k)) t * v f) (moved_exchanged π s k t).symm

/-- Walkers whose own states have one pair of projectors are alike. -/
def ownAlike [DecidableEq σ] (κ : Type) [DecidableEq κ] (Q : Axis → Bool → Matrix σ σ ℂ)
    (sq : ∀ a b, Q a b * Q a b = Q a b) (off : ∀ a b, Q a b * Q a (!b) = 0) (whole : ∀ a, Q a true + Q a false = 1) :
    Alike (ownSpins κ Q sq off whole) where
  swap := fun π v s => v (s ∘ π)
  swap_one := fun _ => rfl
  swap_mul := fun _ _ _ => rfl
  swap_add := fun _ _ _ => rfl
  swap_smul := fun _ _ _ => rfl
  swap_up := fun π k a v => own_exchanged π k (Q a true) v
  swap_dn := fun π k a v => own_exchanged π k (Q a false) v

/-- The record's walkers are alike. -/
def recordAlike (κ : Type) [DecidableEq κ] : Alike (recordSpins κ) :=
  ownAlike κ recordProj recordProj_sq recordProj_off recordProj_whole

/-- **EVERY RULE OF THE RECORD'S WALKERS THAT IS A MATRIX ON THEIR SPINS AND READER BITS PASSES THE TRANSFORMATION**, a
    matrix of its own at every places and words: a meeting of any number of them, pair by pair or as one set, at a
    strength read off their charges, with an exchange term or without. -/
theorem record_gauge {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ} (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (M : Places κ n → (κ → ι) → Matrix (κ → SR) (κ → SR) ℂ) (ks : List κ) (g : TSite n → G)
    (u : TLinks n G) (l : List SubStep) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => M X w *ᵥ v) ks (tgauge g u) l
        (fun X w => z (∑ k, q k (w k) • g (X k)) • Ψ X w)
      = fun X w => z (∑ k, q k (w k) • g (X k))
          • crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => M X w *ᵥ v) ks u l Ψ X w :=
  crew_gauge_words (recordSpins κ) z q (fun X w v => M X w *ᵥ v) (fun X w c v => Matrix.mulVec_smul (M X w) c v)
    ks g u l Ψ

/-- **And its walk commutes with the Gauss constraint**: with every number read off the crew's Gauss function. -/
theorem record_commutes {κ : Type} [Fintype κ] [DecidableEq κ] {ι A : Type} [AddCommGroup A] {n : ℕ} (q : κ → ι → A)
    (M : Places κ n → (κ → ι) → Matrix (κ → SR) (κ → SR) ℂ) (χ : (TSite n → A) → ℂ) (ks : List κ) (l : List SubStep)
    (Ψ : CAmp κ n A ι ((κ → SR) → ℂ)) :
    l.foldl (fun Φ s => crewFluxStep (recordSpins κ) q (wordwise fun X w v => M X w *ᵥ v) ks s Φ) (crewMul q χ Ψ)
      = crewMul q χ (l.foldl (fun Φ s =>
          crewFluxStep (recordSpins κ) q (wordwise fun X w v => M X w *ᵥ v) ks s Φ) Ψ) :=
  crew_commutes_gauss (recordSpins κ) q _ χ
    (wordwise_commutes q (fun X w v => M X w *ᵥ v) (fun X w c v => Matrix.mulVec_smul (M X w) c v) χ) ks l Ψ

/-- A value of the record's two walkers as the pair's value of `LinkMeet`. -/
def asPair (v : (Bool → SR) → ℂ) : PV := fun p => v fun b => if b then p.1 else p.2

/-- The first of the two hops as `LinkMeet`'s first walker does. -/
theorem asPair_first (a : Axis) (b : Bool) (v : (Bool → SR) → ℂ) :
    asPair (own true (recordProj a b) v) = spin1 (Encounter.spinProj a b) (asPair v) := by
  funext p
  show ∑ t : Fin 2 × Bool, (Matrix.blockDiagonal fun _ : Bool => Encounter.spinProj a b) p.1 t
      * v (Function.update (fun b : Bool => if b then p.1 else p.2) true t)
    = ∑ t : Fin 2, Encounter.spinProj a b p.1.1 t * v fun b : Bool => if b then (t, p.1.2) else p.2
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_eq_single p.1.2 (fun k _ hk => by
      rw [Matrix.blockDiagonal_apply, if_neg (Ne.symm hk), zero_mul]) (fun h => absurd (Finset.mem_univ _) h),
    Matrix.blockDiagonal_apply, if_pos rfl]
  congr 2
  funext c
  cases c <;> rfl

/-- And the second as its second. -/
theorem asPair_second (a : Axis) (b : Bool) (v : (Bool → SR) → ℂ) :
    asPair (own false (recordProj a b) v) = spin2 (Encounter.spinProj a b) (asPair v) := by
  funext p
  show ∑ t : Fin 2 × Bool, (Matrix.blockDiagonal fun _ : Bool => Encounter.spinProj a b) p.2 t
      * v (Function.update (fun b : Bool => if b then p.1 else p.2) false t)
    = ∑ t : Fin 2, Encounter.spinProj a b p.2.1 t * v fun b : Bool => if b then p.1 else (t, p.2.2)
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_eq_single p.2.2 (fun k _ hk => by
      rw [Matrix.blockDiagonal_apply, if_neg (Ne.symm hk), zero_mul]) (fun h => absurd (Finset.mem_univ _) h),
    Matrix.blockDiagonal_apply, if_pos rfl]
  congr 2
  funext c
  cases c <;> rfl

/-- ENCOUNTER-1's meeting and reads (`LinkMeet.encounterAt`), on the record's two walkers. -/
def pairRule {ι : Type} {n : ℕ} (θ κ₀ : ℝ) :
    Places Bool n → (Bool → ι) → ((Bool → SR) → ℂ) → ((Bool → SR) → ℂ) :=
  fun X _ v s => encounterAt (decide (X true = X false)) θ κ₀ (asPair v) (s true, s false)

/-- **TWO OF THE RECORD'S WALKERS ARE ENCOUNTER-1's PAIR**, on the torus of every side, in every field on its links and
    for every two tables of whole-number charges: the walk of `recordSpins` at two walkers is
    `LinkMeet.torusEncounter`. -/
theorem record_pair {ι G : Type} [AddCommGroup G] {n : ℕ} (θ κ₀ : ℝ) (z : AddChar G ℂ) (q : Bool → ι → ℤ)
    (u : TLinks n G) (l : List SubStep) (Φ : TSite n → TSite n → (Bool → ι) → (Bool → SR) → ℂ) :
    (fun X w => asPair (crewWalk (wordCrew (recordSpins Bool) z q) (wordwise (pairRule θ κ₀)) [true, false] u l
        (fun X => Φ (X true) (X false)) X w))
      = fun X => torusEncounter θ κ₀ (WordCurrent.wordCharge walker1 (number1 z) fun w : Bool → ι => q true (w true))
          (WordCurrent.wordCharge walker2 (number2 z) fun w : Bool → ι => q false (w false)) u l
          (fun y₁ y₂ w => asPair (Φ y₁ y₂ w)) (X true) (X false) := by
  rw [← pair_is_crew θ κ₀ _ _ (number1_byNumbers z _) (number2_byNumbers z _)]
  refine (fold_passes (fun (Ψ : Places Bool n → (Bool → ι) → (Bool → SR) → ℂ) X w => asPair (Ψ X w))
    (crewStep (wordCrew (recordSpins Bool) z q) (wordwise (pairRule θ κ₀)) [true, false] u) _ (fun s Ψ => ?_) l
    fun X => Φ (X true) (X false)).symm
  have t1 : ∀ (α : G) (v : (Bool → ι) → PV) (w : Bool → ι),
      (pairCrew _ _ (number1_byNumbers z fun w : Bool → ι => q true (w true))
        (number2_byNumbers z fun w : Bool → ι => q false (w false))).turn (Pi.single true α) v w
        = z (q true (w true) • α) • v w := by
    intro α v w
    show z (q true (w true) • (Pi.single true α : Bool → G) true)
      • z (q false (w false) • (Pi.single true α : Bool → G) false) • v w = _
    rw [Pi.single_eq_same, Pi.single_eq_of_ne (by decide), smul_zero, AddChar.map_zero_eq_one, one_smul]
  have t2 : ∀ (α : G) (v : (Bool → ι) → PV) (w : Bool → ι),
      (pairCrew _ _ (number1_byNumbers z fun w : Bool → ι => q true (w true))
        (number2_byNumbers z fun w : Bool → ι => q false (w false))).turn (Pi.single false α) v w
        = z (q false (w false) • α) • v w := by
    intro α v w
    show z (q true (w true) • (Pi.single false α : Bool → G) true)
      • z (q false (w false) • (Pi.single false α : Bool → G) false) • v w = _
    rw [Pi.single_eq_same, Pi.single_eq_of_ne (by decide), smul_zero, AddChar.map_zero_eq_one, one_smul]
  have h1 : ∀ Ψ : Places Bool n → (Bool → ι) → (Bool → SR) → ℂ,
      crewHop (pairCrew _ _ (number1_byNumbers z fun w : Bool → ι => q true (w true))
          (number2_byNumbers z fun w : Bool → ι => q false (w false))) u s.axis s.size true (fun X w => asPair (Ψ X w))
        = fun X w => asPair (crewHop (wordCrew (recordSpins Bool) z q) u s.axis s.size true Ψ X w) := by
    intro Ψ
    funext X w
    show spin1 _ ((pairCrew _ _ (number1_byNumbers z _) (number2_byNumbers z _)).turn (Pi.single true _) _ w)
        + spin1 _ ((pairCrew _ _ (number1_byNumbers z _) (number2_byNumbers z _)).turn (Pi.single true _) _ w)
      = asPair (own true (recordProj s.axis true) (z (total q w (Pi.single true _)) • Ψ _ w))
        + asPair (own true (recordProj s.axis false) (z (total q w (Pi.single true _)) • Ψ _ w))
    rw [asPair_first, asPair_first, total_single, total_single, t1, t1]
    rfl
  have h2 : ∀ Ψ : Places Bool n → (Bool → ι) → (Bool → SR) → ℂ,
      crewHop (pairCrew _ _ (number1_byNumbers z fun w : Bool → ι => q true (w true))
          (number2_byNumbers z fun w : Bool → ι => q false (w false))) u s.axis s.size false (fun X w => asPair (Ψ X w))
        = fun X w => asPair (crewHop (wordCrew (recordSpins Bool) z q) u s.axis s.size false Ψ X w) := by
    intro Ψ
    funext X w
    show spin2 _ ((pairCrew _ _ (number1_byNumbers z _) (number2_byNumbers z _)).turn (Pi.single false _) _ w)
        + spin2 _ ((pairCrew _ _ (number1_byNumbers z _) (number2_byNumbers z _)).turn (Pi.single false _) _ w)
      = asPair (own false (recordProj s.axis true) (z (total q w (Pi.single false _)) • Ψ _ w))
        + asPair (own false (recordProj s.axis false) (z (total q w (Pi.single false _)) • Ψ _ w))
    rw [asPair_second, asPair_second, total_single, total_single, t2, t2]
    rfl
  show crewRule _ (crewHop _ u s.axis s.size false (crewHop _ u s.axis s.size true fun X w => asPair (Ψ X w))) = _
  rw [h1, h2]
  rfl

/-- The pair's value with its two walkers exchanged. -/
def exchanged (v : PV) : PV := fun p => v p.swap

/-- The two walkers' reads commute: each is on its own spin and bit. -/
theorem reads_comm (θ : ℝ) (v : PV) : readAt1 θ (readAt2 θ v) = readAt2 θ (readAt1 θ v) := by
  funext p
  obtain ⟨⟨a, b⟩, ⟨c, d⟩⟩ := p
  simp only [readAt1, readAt2, spin1, spin2, flip1, flip2, Matrix.mulVec, Matrix.dotProduct, Fin.sum_univ_two,
    Pi.sub_apply, Pi.smul_apply, smul_eq_mul]
  ring

/-- ENCOUNTER-1's meeting and reads treat the two walkers alike. -/
theorem encounterAt_exchanged (near : Bool) (θ κ₀ : ℝ) (v : PV) :
    encounterAt near θ κ₀ (exchanged v) = exchanged (encounterAt near θ κ₀ v) := by
  have m : meetAt κ₀ (exchanged v) = exchanged (meetAt κ₀ v) := by
    have h : spin1 Encounter.colour (spin2 Encounter.colour (exchanged v))
        = exchanged (spin1 Encounter.colour (spin2 Encounter.colour v)) := by
      rw [spin1_spin2 Encounter.colour Encounter.colour v]
      rfl
    show (Real.cos κ₀ : ℂ) • exchanged v - (Complex.I * (Real.sin κ₀ : ℂ))
      • spin1 Encounter.colour (spin2 Encounter.colour (exchanged v)) = _
    rw [h]
    rfl
  have r1 : ∀ v : PV, readAt1 θ (exchanged v) = exchanged (readAt2 θ v) := fun _ => rfl
  have r2 : ∀ v : PV, readAt2 θ (exchanged v) = exchanged (readAt1 θ v) := fun _ => rfl
  cases near
  · show readAt1 θ (readAt2 θ (exchanged v)) = exchanged (readAt1 θ (readAt2 θ v))
    rw [r2, r1, reads_comm]
  · show readAt1 θ (readAt2 θ (meetAt κ₀ (exchanged v))) = exchanged (readAt1 θ (readAt2 θ (meetAt κ₀ v)))
    rw [m, r2, r1, reads_comm]

/-- So the exchange of the record's two walkers passes their rule. -/
theorem pairRule_alike {ι : Type} {n : ℕ} (θ κ₀ : ℝ) (π : Equiv.Perm Bool)
    (Ψ : Places Bool n → (Bool → ι) → (Bool → SR) → ℂ) :
    exchange (recordAlike Bool) π (crewRule (wordwise (pairRule θ κ₀)) Ψ)
      = crewRule (wordwise (pairRule θ κ₀)) (exchange (recordAlike Bool) π Ψ) := by
  have two : ∀ π : Equiv.Perm Bool, π = 1 ∨ π = Equiv.swap true false := by decide
  rcases two π with rfl | rfl
  · rfl
  · funext X w s
    show encounterAt (decide (X false = X true)) θ κ₀
        (asPair (Ψ (X ∘ Equiv.swap true false) (w ∘ Equiv.swap true false))) (s false, s true)
      = encounterAt (decide (X true = X false)) θ κ₀ (asPair fun s =>
          Ψ (X ∘ Equiv.swap true false) (w ∘ Equiv.swap true false) (s ∘ Equiv.swap true false)) (s true, s false)
    have e : (asPair fun s => Ψ (X ∘ Equiv.swap true false) (w ∘ Equiv.swap true false) (s ∘ Equiv.swap true false))
        = exchanged (asPair (Ψ (X ∘ Equiv.swap true false) (w ∘ Equiv.swap true false))) := by
      funext p
      refine congrArg (Ψ (X ∘ Equiv.swap true false) (w ∘ Equiv.swap true false)) (funext fun b => ?_)
      cases b <;> rfl
    have d : decide (X false = X true) = decide (X true = X false) := decide_eq_decide.mpr eq_comm
    rw [e, encounterAt_exchanged, d]
    rfl

/-- **A STATE OF ENCOUNTER-1's PAIR STAYS OF ITS KIND**, where one table of whole-number charges serves its two walkers:
    a state that the exchange of the two multiplies by `e` is such a state after the walk, on the torus of every side
    and in every field on its links. -/
theorem pair_kind_kept {ι G : Type} [AddCommGroup G] {n : ℕ} (θ κ₀ : ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (e : ℂ)
    (u : TLinks n G) (l : List SubStep) (Φ : TSite n → TSite n → (Bool → ι) → PV)
    (hΦ : ∀ y₁ y₂ w p, Φ y₂ y₁ (w ∘ Equiv.swap true false) p.swap = e * Φ y₁ y₂ w p) (y₁ y₂ : TSite n)
    (w : Bool → ι) (p : SR × SR) :
    torusEncounter θ κ₀ (WordCurrent.wordCharge walker1 (number1 z) fun w : Bool → ι => q (w true))
        (WordCurrent.wordCharge walker2 (number2 z) fun w : Bool → ι => q (w false)) u l Φ y₂ y₁
        (w ∘ Equiv.swap true false) p.swap
      = e * torusEncounter θ κ₀ (WordCurrent.wordCharge walker1 (number1 z) fun w : Bool → ι => q (w true))
        (WordCurrent.wordCharge walker2 (number2 z) fun w : Bool → ι => q (w false)) u l Φ y₁ y₂ w p := by
  have two : ∀ π : Equiv.Perm Bool, π = 1 ∨ π = Equiv.swap true false := by decide
  have kind : OfKind (recordAlike Bool) (fun π => if π = 1 then 1 else e)
      fun (X : Places Bool n) (w : Bool → ι) (s : Bool → SR) => Φ (X true) (X false) w (s true, s false) := by
    intro π
    rcases two π with rfl | rfl
    · show _ = (if (1 : Equiv.Perm Bool) = 1 then (1 : ℂ) else e) • _
      rw [if_pos rfl, one_smul]
      rfl
    · show _ = (if Equiv.swap true false = 1 then (1 : ℂ) else e) • _
      rw [if_neg (by decide)]
      exact funext fun X => funext fun w => funext fun s => hΦ (X true) (X false) w (s true, s false)
  have walk := kind_kept (recordAlike Bool) z q _ (wordwise (pairRule θ κ₀)) (pairRule_alike θ κ₀)
    (fun X c v => funext fun w => funext fun s =>
      congrFun (encounterAt_smul (decide (X true = X false)) θ κ₀ c (asPair (v w))) (s true, s false)) u l _ kind
    (Equiv.swap true false)
  have perm : (everyone Bool).Perm [true, false] :=
    (List.perm_ext_iff_of_nodup (Finset.nodup_toList _) (by decide)).mpr fun k =>
      ⟨fun _ => by cases k <;> decide, fun _ => Finset.mem_toList.mpr (Finset.mem_univ k)⟩
  rw [crew_order _ _ perm, if_neg (show ¬ (Equiv.swap true false : Equiv.Perm Bool) = 1 by decide)] at walk
  have pair := record_pair θ κ₀ z (fun _ => q) u l fun y₁ y₂ w s => Φ y₁ y₂ w (s true, s false)
  have here := congrFun (congrFun (congrFun pair fun b => if b then y₁ else y₂) w) p
  have there := congrFun (congrFun (congrFun pair ((fun b => if b then y₁ else y₂) ∘ Equiv.swap true false))
    (w ∘ Equiv.swap true false)) p.swap
  have key := congrFun (congrFun (congrFun walk fun b => if b then y₁ else y₂) w) fun b => if b then p.1 else p.2
  have turn : ∀ v : (Bool → SR) → ℂ,
      asPair v p.swap = v ((fun b : Bool => if b then p.1 else p.2) ∘ Equiv.swap true false) :=
    fun v => congrArg v (funext fun b => by cases b <;> rfl)
  rw [turn] at there
  exact there.symm.trans (key.trans (congrArg (e * ·) here))

/-- **ONE TO A MODE**: in a state of the kind that an exchange multiplies by its sign, no two of the record's walkers
    share a site, a word and a state of spin and reader bit: the amplitude is zero there. -/
theorem one_to_a_mode [Fintype κ] {ι : Type} {n : ℕ} (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    (hΨ : OfKind (recordAlike κ) (fun π => ((Equiv.Perm.sign π : ℤ) : ℂ)) Ψ) (j k : κ) (hjk : j ≠ k)
    (X : Places κ n) (w : κ → ι) (s : κ → SR) (hX : X j = X k) (hw : w j = w k) (hs : s j = s k) : Ψ X w s = 0 := by
  have h : Ψ (X ∘ Equiv.swap j k) (w ∘ Equiv.swap j k) (s ∘ Equiv.swap j k)
      = ((Equiv.Perm.sign (Equiv.swap j k) : ℤ) : ℂ) * Ψ X w s :=
    congrFun (congrFun (congrFun (hΨ (Equiv.swap j k)) X) w) s
  rw [swap_same X j k hX, swap_same w j k hw, swap_same s j k hs, Equiv.Perm.sign_swap hjk] at h
  push_cast at h
  linear_combination (1 / 2 : ℂ) * h

/- PLANTED FALSE (must fail): the kind that no exchange changes, for which two walkers can share a mode.
theorem one_to_a_mode_planted [Fintype κ] {ι : Type} {n : ℕ} (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    (hΨ : OfKind (recordAlike κ) (fun _ => 1) Ψ) (j k : κ) (hjk : j ≠ k) (X : Places κ n) (w : κ → ι) (s : κ → SR)
    (hX : X j = X k) (hw : w j = w k) (hs : s j = s k) : Ψ X w s = 0 :=
  one_to_a_mode Ψ hΨ j k hjk X w s hX hw hs
-/

/-! ### A reader bit at each site instead -/

/-- **Walkers with a further state beside them** that their hops leave as it is, `R` its values: the value is one of
    `W` for each of them. -/
def Spins.beside {W : Type} [AddCommGroup W] [Module ℂ W] (S : Spins κ W) (R : Type) : Spins κ (R → W) where
  spin := fun k =>
    { up := fun a v r => (S.spin k).up a (v r)
      dn := fun a v r => (S.spin k).dn a (v r)
      up_add := fun a v w => funext fun r => (S.spin k).up_add a (v r) (w r)
      dn_add := fun a v w => funext fun r => (S.spin k).dn_add a (v r) (w r)
      up_up := fun a v => funext fun r => (S.spin k).up_up a (v r)
      dn_dn := fun a v => funext fun r => (S.spin k).dn_dn a (v r)
      up_dn := fun a v => funext fun r => (S.spin k).up_dn a (v r)
      dn_up := fun a v => funext fun r => (S.spin k).dn_up a (v r)
      whole := fun a v => funext fun r => (S.spin k).whole a (v r) }
  up_smul := fun k a c v => funext fun r => S.up_smul k a c (v r)
  dn_smul := fun k a c v => funext fun r => S.dn_smul k a c (v r)
  up_up := fun j k hjk a b v => funext fun r => S.up_up j k hjk a b (v r)
  up_dn := fun j k hjk a b v => funext fun r => S.up_dn j k hjk a b (v r)
  dn_dn := fun j k hjk a b v => funext fun r => S.dn_dn j k hjk a b (v r)

/-- An exchange of the walkers leaves it where it is, and they are alike as before. -/
def Alike.beside {W : Type} [AddCommGroup W] [Module ℂ W] {S : Spins κ W} (P : Alike S) (R : Type) :
    Alike (S.beside R) where
  swap := fun π v r => P.swap π (v r)
  swap_one := fun v => funext fun r => P.swap_one (v r)
  swap_mul := fun π π' v => funext fun r => P.swap_mul π π' (v r)
  swap_add := fun π v w => funext fun r => P.swap_add π (v r) (w r)
  swap_smul := fun π c v => funext fun r => P.swap_smul π c (v r)
  swap_up := fun π k a v => funext fun r => P.swap_up π k a (v r)
  swap_dn := fun π k a v => funext fun r => P.swap_dn π k a (v r)

/-- **Walkers with a spin each and one reader bit at every site**, which whoever stands there shares: the second of the
    two places that A9a's record gives a kept reader (`LocalStateDraft.ReaderPlace.perSite`, in `LocalState.lean`). -/
def siteSpins (κ : Type) [DecidableEq κ] (n : ℕ) : Spins κ ((TSite n → Bool) → (κ → Fin 2) → ℂ) :=
  (ownSpins κ Encounter.spinProj spinProj_sq spinProj_off spinProj_whole).beside (TSite n → Bool)

/-- These walkers are alike too, and an exchange of them leaves the sites' bits where they are. -/
def siteAlike (κ : Type) [DecidableEq κ] (n : ℕ) : Alike (siteSpins κ n) :=
  (ownAlike κ Encounter.spinProj spinProj_sq spinProj_off spinProj_whole).beside (TSite n → Bool)

/-- **WITH THE READER BITS AT THE SITES EVERY RULE THAT LEAVES THE WORDS AS THEY ARE PASSES BOTH AS WELL**, and is asked
    only to pass complex numbers: the transformation of sites and links, and every number read off the constraint. -/
theorem site_passes {κ : Type} [Fintype κ] [DecidableEq κ] {ι : Type} {n : ℕ}
    (K₀ : Places κ n → (κ → ι) → ((TSite n → Bool) → (κ → Fin 2) → ℂ) → ((TSite n → Bool) → (κ → Fin 2) → ℂ))
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) (ks : List κ) (l : List SubStep) :
    (∀ {G : Type} [AddCommGroup G] (z : AddChar G ℂ) (q : κ → ι → ℤ) (g : TSite n → G) (u : TLinks n G)
        (Ψ : Places κ n → (κ → ι) → (TSite n → Bool) → (κ → Fin 2) → ℂ),
        crewWalk (wordCrew (siteSpins κ n) z q) (wordwise K₀) ks (tgauge g u) l
            (fun X w => z (∑ k, q k (w k) • g (X k)) • Ψ X w)
          = fun X w => z (∑ k, q k (w k) • g (X k))
              • crewWalk (wordCrew (siteSpins κ n) z q) (wordwise K₀) ks u l Ψ X w)
      ∧ ∀ {A : Type} [AddCommGroup A] (q : κ → ι → A) (χ : (TSite n → A) → ℂ)
          (Ψ : CAmp κ n A ι ((TSite n → Bool) → (κ → Fin 2) → ℂ)),
          l.foldl (fun Φ s => crewFluxStep (siteSpins κ n) q (wordwise K₀) ks s Φ) (crewMul q χ Ψ)
            = crewMul q χ (l.foldl (fun Φ s => crewFluxStep (siteSpins κ n) q (wordwise K₀) ks s Φ) Ψ) :=
  ⟨fun z q g u Ψ => crew_gauge_words (siteSpins κ n) z q K₀ hK ks g u l Ψ,
    fun q χ Ψ => crew_commutes_gauss (siteSpins κ n) q _ χ (wordwise_commutes q K₀ hK χ) ks l Ψ⟩

/-- **ONE TO A MODE WITH THE READER BITS AT THE SITES**: in a state of the kind that an exchange multiplies by its sign
    no two walkers share a site, a word and a spin, whatever the sites' bits are. -/
theorem site_one_to_a_mode [Fintype κ] {ι : Type} {n : ℕ}
    (Ψ : Places κ n → (κ → ι) → (TSite n → Bool) → (κ → Fin 2) → ℂ)
    (hΨ : OfKind (siteAlike κ n) (fun π => ((Equiv.Perm.sign π : ℤ) : ℂ)) Ψ) (j k : κ) (hjk : j ≠ k)
    (X : Places κ n) (w : κ → ι) (r : TSite n → Bool) (s : κ → Fin 2) (hX : X j = X k) (hw : w j = w k)
    (hs : s j = s k) : Ψ X w r s = 0 := by
  have h : Ψ (X ∘ Equiv.swap j k) (w ∘ Equiv.swap j k) r (s ∘ Equiv.swap j k)
      = ((Equiv.Perm.sign (Equiv.swap j k) : ℤ) : ℂ) * Ψ X w r s :=
    congrFun (congrFun (congrFun (congrFun (hΨ (Equiv.swap j k)) X) w) r) s
  rw [swap_same X j k hX, swap_same w j k hw, swap_same s j k hs, Equiv.Perm.sign_swap hjk] at h
  push_cast at h
  linear_combination (1 / 2 : ℂ) * h

/-- **AT MOST FOUR OF ONE WORD ON A SITE** in that kind, with a reader bit of each walker's own: where more walkers of
    one word share a site the state is zero. -/
theorem most_four_on_a_site [Fintype κ] {ι : Type} {n : ℕ} (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    (hΨ : OfKind (recordAlike κ) (fun π => ((Equiv.Perm.sign π : ℤ) : ℂ)) Ψ) (T : Finset κ) (hT : 4 < T.card)
    (X : Places κ n) (w : κ → ι) (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k) (hw : ∀ j ∈ T, ∀ k ∈ T, w j = w k) :
    Ψ X w = 0 := by
  funext s
  have hc : (Finset.univ : Finset SR).card < T.card := by
    rw [Finset.card_univ]
    exact hT
  obtain ⟨j, hj, k, hk, hjk, h⟩ := Finset.exists_ne_map_eq_of_card_lt_of_maps_to hc fun k _ => Finset.mem_univ (s k)
  exact one_to_a_mode Ψ hΨ j k hjk X w s (hX j hj k hk) (hw j hj k hk) h

/-- **AND AT MOST TWO** with the reader bits at the sites. -/
theorem most_two_on_a_site [Fintype κ] {ι : Type} {n : ℕ}
    (Ψ : Places κ n → (κ → ι) → (TSite n → Bool) → (κ → Fin 2) → ℂ)
    (hΨ : OfKind (siteAlike κ n) (fun π => ((Equiv.Perm.sign π : ℤ) : ℂ)) Ψ) (T : Finset κ) (hT : 2 < T.card)
    (X : Places κ n) (w : κ → ι) (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k) (hw : ∀ j ∈ T, ∀ k ∈ T, w j = w k) :
    Ψ X w = 0 := by
  funext r s
  have hc : (Finset.univ : Finset (Fin 2)).card < T.card := by
    rw [Finset.card_univ, Fintype.card_fin]
    exact hT
  obtain ⟨j, hj, k, hk, hjk, h⟩ := Finset.exists_ne_map_eq_of_card_lt_of_maps_to hc fun k _ => Finset.mem_univ (s k)
  exact site_one_to_a_mode Ψ hΨ j k hjk X w r s (hX j hj k hk) (hw j hj k hk) h

/- PLANTED FALSE (must fail): three walkers of one word on a site with a reader bit of each walker's own.
theorem most_four_on_a_site_planted [Fintype κ] {ι : Type} {n : ℕ} (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    (hΨ : OfKind (recordAlike κ) (fun π => ((Equiv.Perm.sign π : ℤ) : ℂ)) Ψ) (T : Finset κ) (hT : 2 < T.card)
    (X : Places κ n) (w : κ → ι) (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k) (hw : ∀ j ∈ T, ∀ k ∈ T, w j = w k) :
    Ψ X w = 0 :=
  most_four_on_a_site Ψ hΨ T hT X w hX hw
-/

end Own

end

end CIRISHolon.LinkCrew
