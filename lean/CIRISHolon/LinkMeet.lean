/-
# ENCOUNTER-1's two walkers, in a field on the links

ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_RESULTS.md`) runs two walkers that meet. At each of the beat's fifteen
hops both move; where the two then share a site their spins turn together by `exp(-i κ A ⊗ A)`, the meeting rule its
stake names MEET-READ; then each is read by a reader bit of its own, kept across the beat. Its frozen file,
`Encounter.lean`, holds one beat as a matrix on the box `Z_3^3`. This file gives each walker a word with a charge, puts
a field on the links the two hop along, and proves that the rule passes the local transformation and commutes with the
Gauss constraint, its meeting included. `LinkField.pairRun_gauge` takes as a hypothesis that the reads and the contact
pass the pair's turns, and `LinkGauss.pairBeat_commutes_gauss` that they commute with the function of the constraint in
hand. Here the reads are ENCOUNTER-1's and the contact is MEET-READ, and both are proved (`encounterAt_smul`): the first
for charges that act by numbers, the second for every number read off the constraint. `LinkCrew` takes any number of
walkers and any rule where they stand; for charges that act by numbers this pair is its crew of two
(`LinkCrew.pair_is_crew`).

## PROVED

1. `encounterAt_smul`, `encounterAt_add`: THE MEETING AND THE READS ARE LINEAR over the complex numbers, at every
   strength `κ` of the meeting and every angle `θ` of the reads.
2. `encounter_gauge`: THE LOCAL TRANSFORMATION PASSES THE ENCOUNTER. On the grid, for every function of the sites,
   every field on the links, every list of hops, every pair of charges that act by numbers (`ByNumbers`), and
   wherever the two are taken to meet, the walk of the transformed pair in the transformed links is the transformed
   walk. `encounter_gauge_words`: so it is for every table of the words' whole-number charges and every character of
   the angles, the phase with real angles (`phaseChar`) and the kernel's quarter turns (`quarterChar`) among them.
3. `encounter_commutes_gauss`: THE ENCOUNTER'S BEAT COMMUTES WITH THE GAUSS CONSTRAINT, with the links' own field in the
   amplitude: with every number read off the pair's Gauss function, a projector on one of its sectors among them.
   `encounterFlux_wave`, `encounterFlux_wave_fin`: with the charges and that field counted in whole numbers this walk
   is, on the wave of given angles, the walk of 2 in those angles, for angles on finitely many links or at a field on
   finitely many links; at such a field the constraint generates the pair's transformation (`gridWave_gauge_fin`).
4. `torusEncounter`, `torusEncounter_gauge`: THE TRANSFORMATION PASSES IT ON THE TORUS OF EVERY SIDE, for the same
   charges, in a field on the torus's own links. `unrolled_encounter`: the torus's walk is the grid's, on the fields
   and links with the torus's period, the two meeting where they share a site of the torus.
5. `pairMap_levels`: NO SITE FUNCTION MOVES A LEVEL OF THE PAIR, for the same charges. On a finite torus with finitely
   many words the characteristic polynomial of the encounter's walk is the same in a field on the links and in that
   field with a site function's change added.
6. `tdiv_tstring`, `torusFlux_commutes_gauss`: THE TORUS'S LINKS WITH A FIELD OF THEIR OWN. The charge of a string is
   at its two ends, on every torus and for a string longer than the side too, and the encounter's beat commutes with
   every number read off the pair's Gauss function on the torus. `tsector_total`: over a finite torus that function
   sums to minus the pair's total charge.
7. `twave_gauge`, `torusFlux_wave`: ON A FINITE TORUS THE CONSTRAINT GENERATES THE TRANSFORMATION, WITH NOTHING ASKED
   OF THE ANGLES, THE SITE FUNCTION OR THE LINKS' OWN FIELD. The charges and that field are counted in whole numbers,
   and the angles act by the numbers of a character. In the wave of any angles, transforming the pair with its links
   is multiplying by the turn the site function reads off the pair's Gauss function. On that wave the encounter with
   the links' own field is the encounter in those angles. The grid has infinitely many links. There the transformation
   asks that the angles be on finitely many links and the site function on finitely many sites, or that the links' own
   field be on finitely many links (`LinkJoin`, §1 for one walker and §3 for a pair).
8. `frozen_beat`, `frozen_on_grid`: THE FROZEN ENCOUNTER IS THIS WALK, on the torus of side 3 with no field on the
   links: the matrix `Encounter.pairBeat θ κ` on each word's state, along the fifteen hops of `StraightLine.beat`. So at
   side 3 what 4 to 7 say of the encounter's walk is said of ENCOUNTER-1's own beat with a field put on its box's links.

## WHAT THIS DOES NOT GIVE

* That MEET-READ is the walk's encounter. ENCOUNTER-1 does not claim it: the question is the research lead's (QB of its
  stake). MEET-READ's generator is the charge-axis term of the record's pair contact at two walkers
  (`ContactDensity.eightContact`), with the charge axis on colour's axis and no exchange term; the full contact and the
  word charge are A9b-2's.
* How the rule depends on the words. ENCOUNTER-1 is of one word, which its file does not write. Here every pair of words
  meets at one strength `κ`, is read at one angle `θ` and keeps its words: that is this file's definition
  (`encounterRun`). A strength that depends on the charges, and an exchange term, pass as well
  (`LinkCrew.crew_gauge_words`, `LinkCrew.wordwise_commutes`).
* Whether a meeting moves charge (`GANTT.md`, A10). For one that does there are two tests. With the links' own field in
  the amplitude, a linear contact over finitely many labels commutes with every number read off the constraint exactly
  when it keeps the pair's total at the shared site (`LinkJoin.labelContact_commutes_iff`). In given angles the
  transformation passes a contact exactly when its map commutes with the pair's total turn
  (`LinkField.contact_covariant_iff`): for a relabelling of the pair's words with real angles, when it keeps the total
  (`LinkJoin.relabel_keepsPair_phase`); at the quarter turns, when it moves the total by a multiple of four of the
  tables' unit, four thirds for charges in thirds (`LinkJoin.relabel_keepsPair_quarter_iff`).
* The statistics. The two walkers are labelled, as in ENCOUNTER-1. The theorems are for every state of the labelled
  pair, those that the exchange of the two walkers with their words keeps and those that it turns by `-1` among them;
  which of them the walk has, and the modes of a cell, is A9a's. `LinkCrew.pair_kind_kept`: where one table of
  whole-number charges serves the two, a state of this pair stays of its kind on the torus of every side.
* A number of ENCOUNTER-1. Its runs are of one word with no field on the links, and none of its reads is proved here.
* Gauss's law for two walkers of one charge on a torus. By `tsector_total` a field on the links makes the pair's Gauss
  function zero at every site only where the two charges cancel. Two walkers of one word, as ENCOUNTER-1's are, with a
  whole-number charge `c` that is not zero have no state in the sector zero: each sector of 6 that holds one of their
  states has a background of total charge `-2c`. `LinkLedger.torus_neutral` is this for a ledger.
* Whether the links have a step of their own or an action induced by the walkers, and that action (`GANTT.md`, B7b). In
  sections 3 and 5 the angles on the links are given and do not change; in sections 4 and 6 the links' own field changes
  where a walker crosses and nowhere else.
* What the charge is. It is a label on a walker's components, as in the other link files.

## RELATIONAL

The thing is the set: the two walkers, their reader bits and the one field on the links. The transformation turns the
walkers and the links together; with the links left as they were it is a false claim, and it is planted
(`encounter_gauge_planted`). The reader is in the state: each walker's own kept bit, which the transformation leaves
as it is. Two joints are held. One is the pair's own: the meeting writes it in the two walkers and their reader bits
with no field on the links at all. That is ENCOUNTER-1's read (JOINT-WRITTEN, at each of its seventeen inputs); without
the meeting a product of two walkers comes out as the product of the two lone ones (`Encounter.pair_free_is_lone`). The
other is the links' own field, in the amplitude of sections 4 and 6, which both walkers' charges write: the Gauss
function that the beat commutes with is the pair's.

## CREDIT

The walkers, their reader bits, the meeting rule and the box: ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`),
whose Lean file is imported as it was frozen, so the library builds it from here on; its own header, which the freeze
keeps, says how it was checked before, by itself. The read is HAND-9's (`conformance/unify/HAND9_STAKE.md`), as that
stake takes it. Two walkers of a discrete-time walk that act on each other: Berry and Wang (2011); where they share a
site, by a phase, Ahlbrecht, Alberti, Meschede, Scholz, Werner and Werner (2012), and in a static force besides, Wang
and Li (2016); on an automaton that keeps their number, Bisio, D'Ariano, Perinotti and Tosini (2018); by any unitary of
their two spins, Mittal and Sowiński (2025). Any number of particles on a lattice that act on each other: Meyer (1996);
with any interaction between them: Boghosian and Taylor (1997). An automaton of many particles with a field on its links
whose step commutes with the gauge transformations, and Gauss's law as the condition on the physical states: Arrighi,
Bény and Farrelly (2020); one in three directions with exact gauge invariance: Eon, Di Molfetta, Magnifico and Arrighi
(2023); the generator of an automaton's gauge transformations, with which its step commutes: Gupta and Short (2026).
Convergent findings. Gauss's law as the generator of the local transformation and as an operator that the evolution
commutes with, and the flux string of a moving charge: Kogut and Susskind (1975). The phase on a link: Peierls (1933).
What was read of each source, and which has a row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`,
"Credit".
-/

import CIRISHolon.LinkJoin
import CIRISHolon.Encounter

namespace CIRISHolon.LinkMeet

open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkGauss CIRISHolon.LinkJoin
open Matrix

noncomputable section

/-! ## 1. The pair's value and the two walkers' spin rules -/

/-- A walker's own state at a site: its spin and its reader bit, as in `Encounter.LR`. -/
abbrev SR := Fin 2 × Bool

/-- The pair's value at a pair of sites: a number for each walker's spin and reader bit. -/
abbrev PV := SR × SR → ℂ

/-- A 2 by 2 matrix on the first walker's spin. -/
def spin1 (M : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : PV :=
  fun p => (M *ᵥ fun t => v ((t, p.1.2), p.2)) p.1.1

/-- A 2 by 2 matrix on the second walker's spin. -/
def spin2 (M : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : PV :=
  fun p => (M *ᵥ fun t => v (p.1, (t, p.2.2))) p.2.1

theorem spin1_add (M : Matrix (Fin 2) (Fin 2) ℂ) (v w : PV) : spin1 M (v + w) = spin1 M v + spin1 M w := by
  funext p
  exact congrFun (Matrix.mulVec_add M (fun t => v ((t, p.1.2), p.2)) (fun t => w ((t, p.1.2), p.2))) p.1.1

theorem spin2_add (M : Matrix (Fin 2) (Fin 2) ℂ) (v w : PV) : spin2 M (v + w) = spin2 M v + spin2 M w := by
  funext p
  exact congrFun (Matrix.mulVec_add M (fun t => v (p.1, (t, p.2.2))) (fun t => w (p.1, (t, p.2.2)))) p.2.1

theorem spin1_smul (M : Matrix (Fin 2) (Fin 2) ℂ) (z : ℂ) (v : PV) : spin1 M (z • v) = z • spin1 M v := by
  funext p
  exact congrFun (Matrix.mulVec_smul M z (fun t => v ((t, p.1.2), p.2))) p.1.1

theorem spin2_smul (M : Matrix (Fin 2) (Fin 2) ℂ) (z : ℂ) (v : PV) : spin2 M (z • v) = z • spin2 M v := by
  funext p
  exact congrFun (Matrix.mulVec_smul M z (fun t => v (p.1, (t, p.2.2)))) p.2.1

theorem spin1_mul (M N : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : spin1 M (spin1 N v) = spin1 (M * N) v := by
  funext p
  exact congrFun (Matrix.mulVec_mulVec (fun t => v ((t, p.1.2), p.2)) M N) p.1.1

theorem spin2_mul (M N : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : spin2 M (spin2 N v) = spin2 (M * N) v := by
  funext p
  exact congrFun (Matrix.mulVec_mulVec (fun t => v (p.1, (t, p.2.2))) M N) p.2.1

theorem spin1_one (v : PV) : spin1 1 v = v := by
  funext p
  exact congrFun (Matrix.one_mulVec (fun t => v ((t, p.1.2), p.2))) p.1.1

theorem spin2_one (v : PV) : spin2 1 v = v := by
  funext p
  exact congrFun (Matrix.one_mulVec (fun t => v (p.1, (t, p.2.2)))) p.2.1

theorem spin1_zero (v : PV) : spin1 0 v = 0 := by
  funext p
  exact congrFun (Matrix.zero_mulVec (fun t => v ((t, p.1.2), p.2))) p.1.1

theorem spin2_zero (v : PV) : spin2 0 v = 0 := by
  funext p
  exact congrFun (Matrix.zero_mulVec (fun t => v (p.1, (t, p.2.2)))) p.2.1

theorem spin1_sum (M N : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : spin1 M v + spin1 N v = spin1 (M + N) v := by
  funext p
  exact (congrFun (Matrix.add_mulVec M N (fun t => v ((t, p.1.2), p.2))) p.1.1).symm

theorem spin2_sum (M N : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : spin2 M v + spin2 N v = spin2 (M + N) v := by
  funext p
  exact (congrFun (Matrix.add_mulVec M N (fun t => v (p.1, (t, p.2.2)))) p.2.1).symm

/-! ### The encounter's projectors -/

theorem pauli_sq (a : Fin 3) : Encounter.pauli a * Encounter.pauli a = 1 := by
  fin_cases a <;> ext i j <;> fin_cases i <;> fin_cases j <;>
    simp [Encounter.pauli, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply]

theorem spinProj_whole (a : Fin 3) : Encounter.spinProj a true + Encounter.spinProj a false = 1 := by
  simp only [Encounter.spinProj, if_true, Bool.false_eq_true, if_false]
  rw [← smul_add, one_smul, neg_one_smul]
  have h : (1 : Matrix (Fin 2) (Fin 2) ℂ) + Encounter.pauli a + (1 + -Encounter.pauli a) = (2 : ℂ) • 1 := by
    rw [two_smul]; abel
  rw [h, smul_smul]
  norm_num

theorem spinProj_sq (a : Fin 3) (b : Bool) :
    Encounter.spinProj a b * Encounter.spinProj a b = Encounter.spinProj a b := by
  simp only [Encounter.spinProj]
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Matrix.add_mul, Matrix.mul_add, Matrix.mul_add, Matrix.one_mul,
    Matrix.one_mul, Matrix.mul_one, Matrix.smul_mul, Matrix.mul_smul, smul_smul, pauli_sq]
  have hb : (if b then (1 : ℂ) else -1) * (if b then (1 : ℂ) else -1) = 1 := by cases b <;> norm_num
  rw [hb, one_smul]
  have h : (1 : Matrix (Fin 2) (Fin 2) ℂ) + (if b then (1 : ℂ) else -1) • Encounter.pauli a
      + ((if b then (1 : ℂ) else -1) • Encounter.pauli a + 1)
      = (2 : ℂ) • (1 + (if b then (1 : ℂ) else -1) • Encounter.pauli a) := by
    rw [two_smul]; abel
  rw [h, smul_smul]
  norm_num

theorem spinProj_off (a : Fin 3) (b : Bool) : Encounter.spinProj a b * Encounter.spinProj a (!b) = 0 := by
  have h := spinProj_whole a
  have h' : Encounter.spinProj a b + Encounter.spinProj a (!b) = 1 := by
    cases b
    · rw [add_comm]; exact h
    · exact h
  have e : Encounter.spinProj a (!b) = 1 - Encounter.spinProj a b := by
    rw [← h']; abel
  rw [e, Matrix.mul_sub, Matrix.mul_one, spinProj_sq, sub_self]

/-- The first walker's spin rule on the pair: the encounter's two projectors on its spin. -/
def walker1 : Spin PV where
  up := fun a => spin1 (Encounter.spinProj a true)
  dn := fun a => spin1 (Encounter.spinProj a false)
  up_add := fun a => spin1_add _
  dn_add := fun a => spin1_add _
  up_up := fun a v => (spin1_mul _ _ v).trans (by rw [spinProj_sq])
  dn_dn := fun a v => (spin1_mul _ _ v).trans (by rw [spinProj_sq])
  up_dn := fun a v =>
    (spin1_mul _ _ v).trans ((congrArg (fun M => spin1 M v) (spinProj_off a true)).trans (spin1_zero v))
  dn_up := fun a v =>
    (spin1_mul _ _ v).trans ((congrArg (fun M => spin1 M v) (spinProj_off a false)).trans (spin1_zero v))
  whole := fun a v => (spin1_sum _ _ v).trans ((congrArg (fun M => spin1 M v) (spinProj_whole a)).trans (spin1_one v))

/-- The second walker's spin rule on the pair. -/
def walker2 : Spin PV where
  up := fun a => spin2 (Encounter.spinProj a true)
  dn := fun a => spin2 (Encounter.spinProj a false)
  up_add := fun a => spin2_add _
  dn_add := fun a => spin2_add _
  up_up := fun a v => (spin2_mul _ _ v).trans (by rw [spinProj_sq])
  dn_dn := fun a v => (spin2_mul _ _ v).trans (by rw [spinProj_sq])
  up_dn := fun a v =>
    (spin2_mul _ _ v).trans ((congrArg (fun M => spin2 M v) (spinProj_off a true)).trans (spin2_zero v))
  dn_up := fun a v =>
    (spin2_mul _ _ v).trans ((congrArg (fun M => spin2 M v) (spinProj_off a false)).trans (spin2_zero v))
  whole := fun a v => (spin2_sum _ _ v).trans ((congrArg (fun M => spin2 M v) (spinProj_whole a)).trans (spin2_one v))

/-! ## 2. The meeting and the reads, on the pair's value -/

/-- The first walker's reader bit, flipped. -/
def flip1 (v : PV) : PV := fun p => v ((p.1.1, !p.1.2), p.2)

/-- The second walker's reader bit, flipped. -/
def flip2 (v : PV) : PV := fun p => v (p.1, (p.2.1, !p.2.2))

/-- **The meeting** `exp(-i κ A ⊗ A)` on the two spins, `A` the spin along colour's axis: `Encounter.meet` where the
    two share a site. -/
def meetAt (κ : ℝ) (v : PV) : PV :=
  (Real.cos κ : ℂ) • v - (Complex.I * (Real.sin κ : ℂ)) • spin1 Encounter.colour (spin2 Encounter.colour v)

/-- The first walker's read `exp(-i θ A ⊗ σ_x)` of its spin on its own reader bit: `Encounter.read`. -/
def readAt1 (θ : ℝ) (v : PV) : PV :=
  (Real.cos θ : ℂ) • v - (Complex.I * (Real.sin θ : ℂ)) • spin1 Encounter.colour (flip1 v)

/-- The second walker's read on its own reader bit. -/
def readAt2 (θ : ℝ) (v : PV) : PV :=
  (Real.cos θ : ℂ) • v - (Complex.I * (Real.sin θ : ℂ)) • spin2 Encounter.colour (flip2 v)

/-- What happens to the pair's value after a hop: the meeting where the two are `near` (sharing a site), then each
    walker's read. -/
def encounterAt (near : Bool) (θ κ : ℝ) (v : PV) : PV := readAt1 θ (readAt2 θ (if near then meetAt κ v else v))

theorem meetAt_smul (κ : ℝ) (z : ℂ) (v : PV) : meetAt κ (z • v) = z • meetAt κ v := by
  simp only [meetAt]
  rw [spin2_smul, spin1_smul, smul_sub, smul_comm z, smul_comm z]

theorem readAt1_smul (θ : ℝ) (z : ℂ) (v : PV) : readAt1 θ (z • v) = z • readAt1 θ v := by
  have h : flip1 (z • v) = z • flip1 v := rfl
  simp only [readAt1]
  rw [h, spin1_smul, smul_sub, smul_comm z, smul_comm z]

theorem readAt2_smul (θ : ℝ) (z : ℂ) (v : PV) : readAt2 θ (z • v) = z • readAt2 θ v := by
  have h : flip2 (z • v) = z • flip2 v := rfl
  simp only [readAt2]
  rw [h, spin2_smul, smul_sub, smul_comm z, smul_comm z]

/-- **The meeting and the reads pass complex numbers**, at every strength. -/
theorem encounterAt_smul (near : Bool) (θ κ : ℝ) (z : ℂ) (v : PV) :
    encounterAt near θ κ (z • v) = z • encounterAt near θ κ v := by
  cases near
  · simp only [encounterAt, Bool.false_eq_true, if_false]
    rw [readAt2_smul, readAt1_smul]
  · simp only [encounterAt, if_true]
    rw [meetAt_smul, readAt2_smul, readAt1_smul]

theorem meetAt_add (κ : ℝ) (v w : PV) : meetAt κ (v + w) = meetAt κ v + meetAt κ w := by
  simp only [meetAt]
  rw [spin2_add, spin1_add, smul_add, smul_add]
  abel

theorem readAt1_add (θ : ℝ) (v w : PV) : readAt1 θ (v + w) = readAt1 θ v + readAt1 θ w := by
  have h : flip1 (v + w) = flip1 v + flip1 w := rfl
  simp only [readAt1]
  rw [h, spin1_add, smul_add, smul_add]
  abel

theorem readAt2_add (θ : ℝ) (v w : PV) : readAt2 θ (v + w) = readAt2 θ v + readAt2 θ w := by
  have h : flip2 (v + w) = flip2 v + flip2 w := rfl
  simp only [readAt2]
  rw [h, spin2_add, smul_add, smul_add]
  abel

/-- The meeting and the reads add. -/
theorem encounterAt_add (near : Bool) (θ κ : ℝ) (v w : PV) :
    encounterAt near θ κ (v + w) = encounterAt near θ κ v + encounterAt near θ κ w := by
  cases near
  · simp only [encounterAt, Bool.false_eq_true, if_false]
    rw [readAt2_add, readAt1_add]
  · simp only [encounterAt, if_true]
    rw [meetAt_add, readAt2_add, readAt1_add]

/-! ## 3. The encounter's walk in a field on the links -/

section Walk

variable {G : Type} [AddCommGroup G] {ι : Type}

/-- **The encounter's walk in a field on the links**, each component of the pair carrying a word `w : ι`: both walkers
    hop in the same links, each turned by its own charge; then the meeting where the two are near, and each walker's
    read on its own reader bit. The meeting and the reads leave the words alone. -/
def encounterRun (near : Site → Site → Bool) (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (u : Links G) (l : List SubStep) (Ψ : Site → Site → ι → PV) :
    Site → Site → ι → PV :=
  pairRun (WordCurrent.wordSpin ι walker1) (WordCurrent.wordSpin ι walker2) c₁ c₂
    (fun x₁ x₂ v w => encounterAt (near x₁ x₂) θ κ (v w)) u l Ψ

/-- A charge that acts by numbers: the angle multiplies each word's value by a complex number. The phase with real
    angles and the quarter turns are of this kind, for every table of the words' whole-number charges
    (`number1_byNumbers`, `number2_byNumbers`). -/
def ByNumbers {S : Spin (ι → PV)} (c : Charge S G) : Prop :=
  ∀ (g : G) (w : ι), ∃ z : ℂ, ∀ v : ι → PV, c.act g v w = z • v w

/-- **THE LOCAL TRANSFORMATION PASSES THE ENCOUNTER.** For every pair of charges that act by numbers, every field on
    the links, every site function and every list of hops: the encounter's walk of the transformed pair in the
    transformed links is the transformed walk. Nothing is asked of the meeting: its strength, the reads' angle and
    where the two are near are free. -/
theorem encounter_gauge (near : Site → Site → Bool) (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (g : Site → G)
    (u : Links G) (l : List SubStep) (Ψ : Site → Site → ι → PV) :
    encounterRun near θ κ c₁ c₂ (gaugeLinks g u) l (pairGauge c₁ c₂ g Ψ)
      = pairGauge c₁ c₂ g (encounterRun near θ κ c₁ c₂ u l Ψ) := by
  refine pairRun_gauge _ _ c₁ c₂ _ ?_ ?_ ?_ ?_ ?_ ?_ g u l Ψ
  · intro h a v
    funext w
    obtain ⟨z, hz⟩ := h₂ h w
    rw [hz]
    show z • spin1 _ (v w) = spin1 _ (c₂.act h v w)
    rw [hz, spin1_smul]
  · intro h a v
    funext w
    obtain ⟨z, hz⟩ := h₂ h w
    rw [hz]
    show z • spin1 _ (v w) = spin1 _ (c₂.act h v w)
    rw [hz, spin1_smul]
  · intro h a v
    funext w
    obtain ⟨z, hz⟩ := h₁ h w
    rw [hz]
    show z • spin2 _ (v w) = spin2 _ (c₁.act h v w)
    rw [hz, spin2_smul]
  · intro h a v
    funext w
    obtain ⟨z, hz⟩ := h₁ h w
    rw [hz]
    show z • spin2 _ (v w) = spin2 _ (c₁.act h v w)
    rw [hz, spin2_smul]
  · intro h h' v
    funext w
    obtain ⟨z, hz⟩ := h₁ h' w
    obtain ⟨z', hz'⟩ := h₂ h w
    rw [hz', hz, hz, hz', smul_comm]
  · intro x₁ x₂ g₁ g₂ _ v
    funext w
    obtain ⟨z, hz⟩ := h₁ g₁ w
    obtain ⟨z', hz'⟩ := h₂ g₂ w
    show encounterAt (near x₁ x₂) θ κ (c₁.act g₁ (c₂.act g₂ v) w) = _
    rw [hz, hz', hz, hz', encounterAt_smul, encounterAt_smul]

/- PLANTED FALSE (must fail): the walkers transformed and the links left as they were.
theorem encounter_gauge_planted (near : Site → Site → Bool) (θ κ : ℝ)
    (c₁ : Charge (WordCurrent.wordSpin ι walker1) G) (c₂ : Charge (WordCurrent.wordSpin ι walker2) G)
    (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (g : Site → G) (u : Links G) (l : List SubStep)
    (Ψ : Site → Site → ι → PV) :
    encounterRun near θ κ c₁ c₂ u l (pairGauge c₁ c₂ g Ψ)
      = pairGauge c₁ c₂ g (encounterRun near θ κ c₁ c₂ u l Ψ) :=
  encounter_gauge near θ κ c₁ c₂ h₁ h₂ g u l Ψ
-/

/-- The first walker's charge that acts by the numbers of a character `z` of the angles: the angle `g` multiplies a
    value by `z g`. The phase with real angles is `phaseChar`, the kernel's quarter turns `quarterChar`. -/
def number1 (z : AddChar G ℂ) : Charge walker1 G where
  act := fun g v => z g • v
  act_zero := fun v => by
    show z 0 • v = v
    rw [AddChar.map_zero_eq_one, one_smul]
  act_add := fun g h v => by
    show z (g + h) • v = z g • z h • v
    rw [AddChar.map_add_eq_mul, smul_smul]
  act_map_add := fun g v w => smul_add _ v w
  act_up := fun g a v => (spin1_smul _ _ v).symm
  act_dn := fun g a v => (spin1_smul _ _ v).symm

/-- The second walker's charge that acts by the numbers of a character of the angles. -/
def number2 (z : AddChar G ℂ) : Charge walker2 G where
  act := fun g v => z g • v
  act_zero := fun v => by
    show z 0 • v = v
    rw [AddChar.map_zero_eq_one, one_smul]
  act_add := fun g h v => by
    show z (g + h) • v = z g • z h • v
    rw [AddChar.map_add_eq_mul, smul_smul]
  act_map_add := fun g v w => smul_add _ v w
  act_up := fun g a v => (spin2_smul _ _ v).symm
  act_dn := fun g a v => (spin2_smul _ _ v).symm

/-- The phase: a real angle `θ` is the number `exp(i θ)`. -/
def phaseChar : AddChar ℝ ℂ where
  toFun := fun θ => Complex.exp ((θ : ℂ) * Complex.I)
  map_zero_eq_one' := by
    show Complex.exp (((0 : ℝ) : ℂ) * Complex.I) = 1
    rw [Complex.ofReal_zero, zero_mul, Complex.exp_zero]
  map_add_eq_mul' := fun a b => by
    show Complex.exp (((a + b : ℝ) : ℂ) * Complex.I) = Complex.exp (a * Complex.I) * Complex.exp (b * Complex.I)
    rw [Complex.ofReal_add, add_mul, Complex.exp_add]

/-- The kernel's quarter turns: `k` of them are the number `i ^ k`. -/
def quarterChar : AddChar ℤ ℂ where
  toFun := fun k => Complex.I ^ k
  map_zero_eq_one' := zpow_zero _
  map_add_eq_mul' := fun a b => zpow_add₀ Complex.I_ne_zero a b

theorem number1_byNumbers (z : AddChar G ℂ) (q : ι → ℤ) : ByNumbers (WordCurrent.wordCharge walker1 (number1 z) q) :=
  fun g w => ⟨z (q w • g), fun _ => rfl⟩

theorem number2_byNumbers (z : AddChar G ℂ) (q : ι → ℤ) : ByNumbers (WordCurrent.wordCharge walker2 (number2 z) q) :=
  fun g w => ⟨z (q w • g), fun _ => rfl⟩

/-- **With a word on each walker, every table of whole-number charges.** A component `w` of the pair carries the first
    walker's charge `q₁ w` and the second's `q₂ w`; with `w` a pair of words, `q₁` is read off the first and `q₂` off
    the second. The encounter's walk passes the local transformation of sites and links, contact included. -/
theorem encounter_gauge_words (near : Site → Site → Bool) (θ κ : ℝ) (z : AddChar G ℂ) (q₁ q₂ : ι → ℤ) (g : Site → G)
    (u : Links G) (l : List SubStep) (Ψ : Site → Site → ι → PV) :
    encounterRun near θ κ (WordCurrent.wordCharge walker1 (number1 z) q₁)
        (WordCurrent.wordCharge walker2 (number2 z) q₂) (gaugeLinks g u) l
        (fun x₁ x₂ w => z (q₁ w • g x₁) • z (q₂ w • g x₂) • Ψ x₁ x₂ w)
      = fun x₁ x₂ w => z (q₁ w • g x₁) • z (q₂ w • g x₂) •
          encounterRun near θ κ (WordCurrent.wordCharge walker1 (number1 z) q₁)
            (WordCurrent.wordCharge walker2 (number2 z) q₂) u l Ψ x₁ x₂ w :=
  encounter_gauge near θ κ _ _ (number1_byNumbers z q₁) (number2_byNumbers z q₂) g u l Ψ

end Walk

/-! ## 4. The constraint the encounter's beat commutes with, on the grid -/

section Gauss

variable {A : Type} [AddCommGroup A] {ι₁ ι₂ : Type}

/-- One step of the encounter with the links' own field: each walker's hop, its forward part having taken its own
    word's charge off each link it crossed and its back part having put it on each, then the meeting where the two are
    near, and the reads. -/
def encounterFluxStep (near : Site → Site → Bool) (θ κ : ℝ) (q₁ : ι₁ → A) (q₂ : ι₂ → A) (s : SubStep)
    (Ψ : Site → Site → Flux A → ι₁ → ι₂ → PV) : Site → Site → Flux A → ι₁ → ι₂ → PV :=
  labelRead (fun x₁ x₂ => encounterAt (near x₁ x₂) θ κ)
    (labelHop2 walker2 q₂ s.axis s.size (labelHop1 walker1 q₁ s.axis s.size Ψ))

/-- **THE ENCOUNTER'S BEAT COMMUTES WITH THE GAUSS CONSTRAINT**: with every number `χ` read off the pair's Gauss
    function, a projector on a sector of the constraint among them; any list of hops, so the beat; every table of the
    words' charges, in every additive group; every strength of the meeting and of the reads. -/
theorem encounter_commutes_gauss (near : Site → Site → Bool) (θ κ : ℝ) (q₁ : ι₁ → A) (q₂ : ι₂ → A)
    (χ : (Site → A) → ℂ) (l : List SubStep) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → PV) :
    l.foldl (fun Φ s => encounterFluxStep near θ κ q₁ q₂ s Φ) (labelMul q₁ q₂ (fun σ v => χ σ • v) Ψ)
      = labelMul q₁ q₂ (fun σ v => χ σ • v) (l.foldl (fun Φ s => encounterFluxStep near θ κ q₁ q₂ s Φ) Ψ) := by
  refine fold_commutes (labelMul q₁ q₂ fun σ v => χ σ • v) (fun s => encounterFluxStep near θ κ q₁ q₂ s)
    (fun s Φ => ?_) l Ψ
  show labelRead (fun x₁ x₂ => encounterAt (near x₁ x₂) θ κ) (labelHop2 walker2 q₂ s.axis s.size
      (labelHop1 walker1 q₁ s.axis s.size (labelMul q₁ q₂ (fun σ v => χ σ • v) Φ))) = _
  rw [labelHop1_mul walker1 q₁ q₂ _ (fun σ v w => smul_add (χ σ) v w) (fun σ a v => (spin1_smul _ (χ σ) v).symm)
      (fun σ a v => (spin1_smul _ (χ σ) v).symm),
    labelHop2_mul walker2 q₁ q₂ _ (fun σ v w => smul_add (χ σ) v w) (fun σ a v => (spin2_smul _ (χ σ) v).symm)
      (fun σ a v => (spin2_smul _ (χ σ) v).symm),
    labelRead_mul q₁ q₂ _ (fun x₁ x₂ => encounterAt (near x₁ x₂) θ κ)
      (fun σ x₁ x₂ v => encounterAt_smul (near x₁ x₂) θ κ (χ σ) v)]
  rfl

end Gauss

/-! ### On the grid the two forms of the encounter are one, on the wave of given angles -/

section GridWave
variable {G : Type} [AddCommGroup G] {ι₁ ι₂ : Type}

/-- The wave of the pair's values in the angles `u` on the grid: over the links' own field too, each value turned by
    the pairing. -/
def gridWave (z : AddChar G ℂ) (u : Links G) (Φ : Site → Site → ι₁ × ι₂ → PV) :
    Site → Site → Flux ℤ → ι₁ → ι₂ → PV := fun x₁ x₂ E w₁ w₂ => z (pairing E u) • Φ x₁ x₂ (w₁, w₂)

/-- One step, at every field where the pairing adds over the strings the step lays. -/
theorem encounterFluxStep_wave_at (near : Site → Site → Bool) (θ κ : ℝ) (z : AddChar G ℂ) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ)
    (u : Links G) (P : Flux ℤ → Prop)
    (hadd : ∀ E, P E → ∀ q a n s, pairing (E + fluxString q a n s) u = pairing E u + pairing (fluxString q a n s) u)
    (hsub : ∀ E, P E → ∀ q a n s, pairing (E - fluxString q a n s) u = pairing E u - pairing (fluxString q a n s) u)
    (hP : ∀ E, P E → ∀ q a n s, P (E + fluxString q a n s)) (hP' : ∀ E, P E → ∀ q a n s, P (E - fluxString q a n s))
    (s : SubStep) (Ψ : Site → Site → Flux ℤ → ι₁ → ι₂ → PV) (Φ : Site → Site → ι₁ × ι₂ → PV)
    (h : ∀ x₁ x₂ E, P E → Ψ x₁ x₂ E = gridWave z u Φ x₁ x₂ E) (x₁ x₂ : Site) (E : Flux ℤ) (hE : P E) :
    encounterFluxStep near θ κ q₁ q₂ s Ψ x₁ x₂ E
      = gridWave z u (pairStep (WordCurrent.wordSpin (ι₁ × ι₂) walker1) (WordCurrent.wordSpin (ι₁ × ι₂) walker2)
          (WordCurrent.wordCharge walker1 (number1 z) fun w : ι₁ × ι₂ => q₁ w.1)
          (WordCurrent.wordCharge walker2 (number2 z) fun w : ι₁ × ι₂ => q₂ w.2)
          (fun x₁ x₂ v w => encounterAt (near x₁ x₂) θ κ (v w)) u s Φ) x₁ x₂ E := by
  have h1 : ∀ x₁ x₂ E, P E → labelHop1 walker1 q₁ s.axis s.size Ψ x₁ x₂ E
      = gridWave z u (pairLinkHop1 (WordCurrent.wordSpin (ι₁ × ι₂) walker1)
          (WordCurrent.wordCharge walker1 (number1 z) fun w : ι₁ × ι₂ => q₁ w.1) u s.axis s.size Φ) x₁ x₂ E := by
    intro x₁ x₂ E hE
    funext w₁ w₂
    show spin1 _ (Ψ (move s.axis (-(s.size : ℤ)) x₁) x₂
            (E + fluxString (q₁ w₁) s.axis s.size (move s.axis (-(s.size : ℤ)) x₁)) w₁ w₂)
          + spin1 _ (Ψ (move s.axis (s.size : ℤ) x₁) x₂ (E - fluxString (q₁ w₁) s.axis s.size x₁) w₁ w₂) = _
    rw [h _ _ _ (hP E hE _ _ _ _), h _ _ _ (hP' E hE _ _ _ _)]
    show spin1 _ (z (pairing (E + fluxString (q₁ w₁) s.axis s.size (move s.axis (-(s.size : ℤ)) x₁)) u)
            • Φ (move s.axis (-(s.size : ℤ)) x₁) x₂ (w₁, w₂))
          + spin1 _ (z (pairing (E - fluxString (q₁ w₁) s.axis s.size x₁) u)
            • Φ (move s.axis (s.size : ℤ) x₁) x₂ (w₁, w₂))
        = z (pairing E u) • (spin1 _ (z (q₁ w₁ • along u s.axis s.size (move s.axis (-(s.size : ℤ)) x₁))
            • Φ (move s.axis (-(s.size : ℤ)) x₁) x₂ (w₁, w₂))
          + spin1 _ (z (q₁ w₁ • -(along u s.axis s.size x₁)) • Φ (move s.axis (s.size : ℤ) x₁) x₂ (w₁, w₂)))
    rw [hadd E hE, hsub E hE, pairing_fluxString, pairing_fluxString, smul_add, ← spin1_smul, ← spin1_smul,
      smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, smul_neg, sub_eq_add_neg]
  have h2 : labelHop2 walker2 q₂ s.axis s.size (labelHop1 walker1 q₁ s.axis s.size Ψ) x₁ x₂ E
      = gridWave z u (pairLinkHop2 (WordCurrent.wordSpin (ι₁ × ι₂) walker2)
          (WordCurrent.wordCharge walker2 (number2 z) fun w : ι₁ × ι₂ => q₂ w.2) u s.axis s.size
          (pairLinkHop1 (WordCurrent.wordSpin (ι₁ × ι₂) walker1)
            (WordCurrent.wordCharge walker1 (number1 z) fun w : ι₁ × ι₂ => q₁ w.1) u s.axis s.size Φ)) x₁ x₂ E := by
    generalize hΘ : pairLinkHop1 (WordCurrent.wordSpin (ι₁ × ι₂) walker1)
            (WordCurrent.wordCharge walker1 (number1 z) fun w : ι₁ × ι₂ => q₁ w.1) u s.axis s.size Φ = Θ at h1
    funext w₁ w₂
    show spin2 _ (labelHop1 walker1 q₁ s.axis s.size Ψ x₁ (move s.axis (-(s.size : ℤ)) x₂)
            (E + fluxString (q₂ w₂) s.axis s.size (move s.axis (-(s.size : ℤ)) x₂)) w₁ w₂)
          + spin2 _ (labelHop1 walker1 q₁ s.axis s.size Ψ x₁ (move s.axis (s.size : ℤ) x₂)
            (E - fluxString (q₂ w₂) s.axis s.size x₂) w₁ w₂) = _
    rw [h1 _ _ _ (hP E hE _ _ _ _), h1 _ _ _ (hP' E hE _ _ _ _)]
    show spin2 _ (z (pairing (E + fluxString (q₂ w₂) s.axis s.size (move s.axis (-(s.size : ℤ)) x₂)) u)
            • Θ x₁ (move s.axis (-(s.size : ℤ)) x₂) (w₁, w₂))
          + spin2 _ (z (pairing (E - fluxString (q₂ w₂) s.axis s.size x₂) u)
            • Θ x₁ (move s.axis (s.size : ℤ) x₂) (w₁, w₂))
        = z (pairing E u) • (spin2 _ (z (q₂ w₂ • along u s.axis s.size (move s.axis (-(s.size : ℤ)) x₂))
            • Θ x₁ (move s.axis (-(s.size : ℤ)) x₂) (w₁, w₂))
          + spin2 _ (z (q₂ w₂ • -(along u s.axis s.size x₂)) • Θ x₁ (move s.axis (s.size : ℤ) x₂) (w₁, w₂)))
    rw [hadd E hE, hsub E hE, pairing_fluxString, pairing_fluxString, smul_add, ← spin2_smul, ← spin2_smul,
      smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, smul_neg, sub_eq_add_neg]
  funext w₁ w₂
  show encounterAt (near x₁ x₂) θ κ
    (labelHop2 walker2 q₂ s.axis s.size (labelHop1 walker1 q₁ s.axis s.size Ψ) x₁ x₂ E w₁ w₂) = _
  rw [h2]
  exact encounterAt_smul (near x₁ x₂) θ κ _ _

/-- **On the grid the two forms of the encounter are one**, for whole-number charges, on the wave of angles on finitely
    many links: the walk with the links' own field, counted in whole numbers, is the walk in those angles. -/
theorem encounterFlux_wave (near : Site → Site → Bool) (θ κ : ℝ) (z : AddChar G ℂ) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ)
    (u : Links G) (hu : FiniteLinks u) :
    ∀ (l : List SubStep) (Φ : Site → Site → ι₁ × ι₂ → PV),
      l.foldl (fun Ψ s => encounterFluxStep near θ κ q₁ q₂ s Ψ) (gridWave z u Φ)
        = gridWave z u (encounterRun near θ κ (WordCurrent.wordCharge walker1 (number1 z) fun w : ι₁ × ι₂ => q₁ w.1)
            (WordCurrent.wordCharge walker2 (number2 z) fun w : ι₁ × ι₂ => q₂ w.2) u l Φ)
  | [], _ => rfl
  | s :: l, Φ => by
    have hs : encounterFluxStep near θ κ q₁ q₂ s (gridWave z u Φ) = gridWave z u _ :=
      funext fun x₁ => funext fun x₂ => funext fun E =>
        encounterFluxStep_wave_at near θ κ z q₁ q₂ u (fun _ => True) (fun E _ q a n s => pairing_add u hu E _)
          (fun E _ q a n s => pairing_sub u hu E _) (fun _ _ _ _ _ _ => trivial) (fun _ _ _ _ _ _ => trivial) s
          (gridWave z u Φ) Φ (fun _ _ _ _ => rfl) x₁ x₂ E trivial
    rw [List.foldl_cons, hs, encounterFlux_wave near θ κ z q₁ q₂ u hu l]
    rfl

/-- **The same in every angles**, at a field on finitely many links. -/
theorem encounterFlux_wave_fin (near : Site → Site → Bool) (θ κ : ℝ) (z : AddChar G ℂ) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ)
    (u : Links G) :
    ∀ (l : List SubStep) (Ψ : Site → Site → Flux ℤ → ι₁ → ι₂ → PV) (Φ : Site → Site → ι₁ × ι₂ → PV),
      (∀ x₁ x₂ E, (∀ b, (Function.support (E b)).Finite) → Ψ x₁ x₂ E = gridWave z u Φ x₁ x₂ E) →
      ∀ (x₁ x₂ : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) →
      l.foldl (fun Ψ s => encounterFluxStep near θ κ q₁ q₂ s Ψ) Ψ x₁ x₂ E
        = gridWave z u (encounterRun near θ κ (WordCurrent.wordCharge walker1 (number1 z) fun w : ι₁ × ι₂ => q₁ w.1)
            (WordCurrent.wordCharge walker2 (number2 z) fun w : ι₁ × ι₂ => q₂ w.2) u l Φ) x₁ x₂ E
  | [], _, _, h, x₁, x₂, E, hE => h x₁ x₂ E hE
  | s :: l, Ψ, Φ, h, x₁, x₂, E, hE => by
    rw [List.foldl_cons]
    exact encounterFlux_wave_fin near θ κ z q₁ q₂ u l _ _ (fun y₁ y₂ F hF =>
      encounterFluxStep_wave_at near θ κ z q₁ q₂ u (fun E => ∀ b, (Function.support (E b)).Finite)
        (fun E hE q a n s => pairing_add_fin u E _ hE (finite_fluxString q a s n))
        (fun E hE q a n s => pairing_sub_fin u E _ hE (finite_fluxString q a s n))
        (fun E hE q a n s => finite_add_string E hE q a n s) (fun E hE q a n s => finite_sub_string E hE q a n s) s
        Ψ Φ h y₁ y₂ F hF) x₁ x₂ E hE

/-- **On the grid the constraint generates the pair's transformation**, at a field on finitely many links, for every
    angles and every site function. -/
theorem gridWave_gauge_fin (z : AddChar G ℂ) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (g : Site → G) (u : Links G)
    (Φ : Site → Site → ι₁ × ι₂ → PV) (x₁ x₂ : Site) (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) :
    gridWave z (gaugeLinks g u) (pairGauge (WordCurrent.wordCharge walker1 (number1 z) fun w : ι₁ × ι₂ => q₁ w.1)
        (WordCurrent.wordCharge walker2 (number2 z) fun w : ι₁ × ι₂ => q₂ w.2) g Φ) x₁ x₂ E
      = labelMul q₁ q₂ (fun σ v => z (gaussAngle g σ) • v) (gridWave z u Φ) x₁ x₂ E := by
  funext w₁ w₂
  show z (pairing E (gaugeLinks g u)) • z (q₁ w₁ • g x₁) • z (q₂ w₂ • g x₂) • Φ x₁ x₂ (w₁, w₂)
    = z (gaussAngle g (pairSector (q₁ w₁) (q₂ w₂) x₁ x₂ E)) • z (pairing E u) • Φ x₁ x₂ (w₁, w₂)
  rw [pairing_gauge_fin u g E hE, gaussAngle_pairSector_fin g (q₁ w₁) (q₂ w₂) x₁ x₂ E hE, smul_smul, smul_smul,
    smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul]
  congr 2
  abel
end GridWave

/-! ## 5. The encounter on a finite torus, in a field on the torus's own links -/

section Torus

variable {n : ℕ}

/-- A site of the torus of side `n`, the side counted in the grid's half-cells: the three cells of `Encounter`'s box
    are three of them. `ZMod 0` is the integers, so at `n = 0` this is the grid itself; at `n = 1` there is one site,
    and every link joins it to itself. -/
abbrev TSite (n : ℕ) := Axis → ZMod n

/-- A field on the torus's links, for the links' own field or for their angles. -/
abbrev TLinks (n : ℕ) (A : Type) := Axis → TSite n → A

/-- A site of the torus moved by `m` along an axis. -/
def tmove (a : Axis) (m : ℤ) (y : TSite n) : TSite n := y + Pi.single a (m : ZMod n)

theorem tmove_tmove (a : Axis) (m m' : ℤ) (y : TSite n) : tmove a m (tmove a m' y) = tmove a (m' + m) y := by
  unfold tmove
  rw [add_assoc, ← Pi.single_add, Int.cast_add]

theorem tmove_zero (a : Axis) (y : TSite n) : tmove a 0 y = y := by
  unfold tmove
  rw [Int.cast_zero, Pi.single_zero, add_zero]

theorem tmove_iff (a : Axis) (m : ℤ) (y z : TSite n) : tmove a (-m) z = y ↔ z = tmove a m y := by
  constructor
  · intro h
    rw [← h, tmove_tmove, neg_add_cancel, tmove_zero]
  · intro h
    rw [h, tmove_tmove, add_neg_cancel, tmove_zero]

/-- The angle a walker of charge 1 gathers along the `w` links from `y` to `y + w e_a`. -/
def talong {G : Type} [AddCommGroup G] (u : TLinks n G) (a : Axis) (w : ℕ) (y : TSite n) : G :=
  ∑ k ∈ Finset.range w, u a (tmove a (k : ℤ) y)

/-- The transformation of the angles by a function of the torus's sites. -/
def tgauge {G : Type} [AddCommGroup G] (g : TSite n → G) (u : TLinks n G) : TLinks n G :=
  fun a y => u a y + g (tmove a 1 y) - g y

/-- The first walker's hop on the torus, in the angles `u`. -/
def tLink1 {W G : Type} [AddCommGroup W] [AddCommGroup G] (S : Spin W) (c : Charge S G) (u : TLinks n G) (a : Axis)
    (w : ℕ) (Φ : TSite n → TSite n → W) : TSite n → TSite n → W := fun y₁ y₂ =>
  S.up a (c.act (talong u a w (tmove a (-(w : ℤ)) y₁)) (Φ (tmove a (-(w : ℤ)) y₁) y₂))
    + S.dn a (c.act (-(talong u a w y₁)) (Φ (tmove a (w : ℤ) y₁) y₂))

/-- The second walker's hop on the torus, in the same angles. -/
def tLink2 {W G : Type} [AddCommGroup W] [AddCommGroup G] (S : Spin W) (c : Charge S G) (u : TLinks n G) (a : Axis)
    (w : ℕ) (Φ : TSite n → TSite n → W) : TSite n → TSite n → W := fun y₁ y₂ =>
  S.up a (c.act (talong u a w (tmove a (-(w : ℤ)) y₂)) (Φ y₁ (tmove a (-(w : ℤ)) y₂)))
    + S.dn a (c.act (-(talong u a w y₂)) (Φ y₁ (tmove a (w : ℤ) y₂)))

variable {G : Type} [AddCommGroup G] {ι : Type}

/-- One step of the encounter on the torus: both walkers hop in the angles `u`, the meeting where the two share a
    site of the torus, then each walker's read. -/
def torusStep (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (u : TLinks n G) (s : SubStep)
    (Φ : TSite n → TSite n → ι → PV) : TSite n → TSite n → ι → PV := fun y₁ y₂ w =>
  encounterAt (decide (y₁ = y₂)) θ κ
    (tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size
      (tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size Φ) y₁ y₂ w)

/-- **The encounter's walk on the torus of side `n`, in a field on the torus's own links.** -/
def torusEncounter (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (u : TLinks n G) (l : List SubStep)
    (Φ : TSite n → TSite n → ι → PV) : TSite n → TSite n → ι → PV :=
  l.foldl (fun Φ s => torusStep θ κ c₁ c₂ u s Φ) Φ

/-! ### The torus is the grid's fields with the torus's period -/

/-- The torus's site under a site of the grid: each coordinate counted modulo the side. -/
def cell (n : ℕ) (x : Site) : TSite n := fun a => ((x a : ℤ) : ZMod n)

theorem cell_move (a : Axis) (m : ℤ) (x : Site) : cell n (move a m x) = tmove a m (cell n x) := by
  funext b
  show ((move a m x b : ℤ) : ZMod n) = ((x b : ℤ) : ZMod n) + (Pi.single a (m : ZMod n) : TSite n) b
  by_cases hb : b = a
  · rw [hb, Pi.single_eq_same]
    simp only [move, if_true]
    push_cast
    rfl
  · rw [Pi.single_eq_of_ne hb, add_zero]
    simp only [move, if_neg hb]

theorem cell_surjective (n : ℕ) : Function.Surjective (cell n) := fun y =>
  ⟨fun a => (ZMod.intCast_surjective (y a)).choose, funext fun a => (ZMod.intCast_surjective (y a)).choose_spec⟩

/-- A pair's values on the torus, read on the grid with the torus's period in each walker's site. -/
def unrolled {W : Type} (Φ : TSite n → TSite n → W) : Site → Site → W := fun x₁ x₂ => Φ (cell n x₁) (cell n x₂)

/-- The reading loses nothing. -/
theorem unrolled_injective {W : Type} :
    Function.Injective (unrolled : (TSite n → TSite n → W) → Site → Site → W) := by
  intro Φ Φ' h
  funext y₁ y₂
  obtain ⟨x₁, h₁⟩ := cell_surjective n y₁
  obtain ⟨x₂, h₂⟩ := cell_surjective n y₂
  rw [← h₁, ← h₂]
  exact congrFun (congrFun h x₁) x₂

theorem along_cell (u : TLinks n G) (a : Axis) (w : ℕ) (x : Site) :
    along (fun a x => u a (cell n x)) a w x = talong u a w (cell n x) :=
  Finset.sum_congr rfl fun k _ => congrArg (u a) (cell_move a (k : ℤ) x)

theorem unrolled_step (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (u : TLinks n G) (s : SubStep)
    (Φ : TSite n → TSite n → ι → PV) :
    pairStep (WordCurrent.wordSpin ι walker1) (WordCurrent.wordSpin ι walker2) c₁ c₂
        (fun x₁ x₂ v w => encounterAt (decide (cell n x₁ = cell n x₂)) θ κ (v w)) (fun a x => u a (cell n x)) s
        (unrolled Φ)
      = unrolled (torusStep θ κ c₁ c₂ u s Φ) := by
  have h1 : pairLinkHop1 (WordCurrent.wordSpin ι walker1) c₁ (fun a x => u a (cell n x)) s.axis s.size (unrolled Φ)
      = unrolled (tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size Φ) := by
    funext x₁ x₂
    simp only [pairLinkHop1, linkHop, unrolled, tLink1, along_cell, cell_move]
  have h2 : ∀ Φ' : TSite n → TSite n → ι → PV,
      pairLinkHop2 (WordCurrent.wordSpin ι walker2) c₂ (fun a x => u a (cell n x)) s.axis s.size (unrolled Φ')
        = unrolled (tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size Φ') := by
    intro Φ'
    funext x₁ x₂
    simp only [pairLinkHop2, linkHop, unrolled, tLink2, along_cell, cell_move]
  unfold pairStep
  rw [h1, h2]
  rfl

/-- **The torus's encounter is the grid's**, on the fields and links with the torus's period, the two walkers meeting
    where they share a site of the torus. -/
theorem unrolled_encounter (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (u : TLinks n G) :
    ∀ (l : List SubStep) (Φ : TSite n → TSite n → ι → PV),
      encounterRun (fun x₁ x₂ => decide (cell n x₁ = cell n x₂)) θ κ c₁ c₂ (fun a x => u a (cell n x)) l (unrolled Φ)
        = unrolled (torusEncounter θ κ c₁ c₂ u l Φ)
  | [], _ => rfl
  | s :: l, Φ => by
    show encounterRun (fun x₁ x₂ => decide (cell n x₁ = cell n x₂)) θ κ c₁ c₂ (fun a x => u a (cell n x)) l
        (pairStep (WordCurrent.wordSpin ι walker1) (WordCurrent.wordSpin ι walker2) c₁ c₂
          (fun x₁ x₂ v w => encounterAt (decide (cell n x₁ = cell n x₂)) θ κ (v w)) (fun a x => u a (cell n x)) s
          (unrolled Φ)) = _
    rw [unrolled_step, unrolled_encounter θ κ c₁ c₂ u l]
    rfl

/-- The transformation of a pair's values on the torus: each walker's site angle, by its own charge's action. -/
def tpairGauge (c₁ : Charge (WordCurrent.wordSpin ι walker1) G) (c₂ : Charge (WordCurrent.wordSpin ι walker2) G)
    (g : TSite n → G) (Φ : TSite n → TSite n → ι → PV) : TSite n → TSite n → ι → PV := fun y₁ y₂ =>
  c₁.act (g y₁) (c₂.act (g y₂) (Φ y₁ y₂))

/-- **THE LOCAL TRANSFORMATION PASSES THE ENCOUNTER ON EVERY TORUS**, contact included: for every function of the
    torus's sites, every field on its links, every pair of charges that act by numbers, every strength of the meeting
    and of the reads, and every list of hops. -/
theorem torusEncounter_gauge (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (g : TSite n → G)
    (u : TLinks n G) (l : List SubStep) (Φ : TSite n → TSite n → ι → PV) :
    torusEncounter θ κ c₁ c₂ (tgauge g u) l (tpairGauge c₁ c₂ g Φ)
      = tpairGauge c₁ c₂ g (torusEncounter θ κ c₁ c₂ u l Φ) := by
  have hl : (fun a x => tgauge g u a (cell n x)) = gaugeLinks (fun x => g (cell n x)) (fun a x => u a (cell n x)) := by
    funext a x
    show u a (cell n x) + g (tmove a 1 (cell n x)) - g (cell n x)
      = u a (cell n x) + g (cell n (move a 1 x)) - g (cell n x)
    rw [cell_move]
  have hg : ∀ Φ' : TSite n → TSite n → ι → PV,
      unrolled (tpairGauge c₁ c₂ g Φ') = pairGauge c₁ c₂ (fun x => g (cell n x)) (unrolled Φ') := fun _ => rfl
  refine unrolled_injective ?_
  rw [← unrolled_encounter, hg, hg, hl, encounter_gauge _ θ κ c₁ c₂ h₁ h₂, unrolled_encounter]

/-! ### The pair's levels -/

/-- A charge that acts by numbers passes complex numbers. -/
theorem ByNumbers.smul {S : Spin (ι → PV)} {c : Charge S G} (h : ByNumbers c) (g : G) (z : ℂ) (v : ι → PV) :
    c.act g (z • v) = z • c.act g v := by
  funext w
  obtain ⟨a, ha⟩ := h g w
  show c.act g (z • v) w = z • c.act g v w
  rw [ha, ha]
  exact smul_comm a z (v w)

/-- Two charges that act by numbers commute. -/
theorem ByNumbers.comm {S S' : Spin (ι → PV)} {c : Charge S G} {c' : Charge S' G} (h : ByNumbers c)
    (h' : ByNumbers c') (g g' : G) (v : ι → PV) : c.act g (c'.act g' v) = c'.act g' (c.act g v) := by
  funext w
  obtain ⟨a, ha⟩ := h g w
  obtain ⟨b, hb⟩ := h' g' w
  rw [ha, hb, hb, ha]
  exact smul_comm a b (v w)

theorem torusStep_linear (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (u : TLinks n G)
    (s : SubStep) : IsLinearMap ℂ (torusStep θ κ c₁ c₂ u s) := by
  have add1 : ∀ Φ Φ' : TSite n → TSite n → ι → PV,
      tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size (Φ + Φ')
        = tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size Φ
          + tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size Φ' := by
    intro Φ Φ'
    funext y₁ y₂
    simp only [tLink1, Pi.add_apply]
    rw [c₁.act_map_add, c₁.act_map_add, (WordCurrent.wordSpin ι walker1).up_add,
      (WordCurrent.wordSpin ι walker1).dn_add]
    abel
  have add2 : ∀ Φ Φ' : TSite n → TSite n → ι → PV,
      tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size (Φ + Φ')
        = tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size Φ
          + tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size Φ' := by
    intro Φ Φ'
    funext y₁ y₂
    simp only [tLink2, Pi.add_apply]
    rw [c₂.act_map_add, c₂.act_map_add, (WordCurrent.wordSpin ι walker2).up_add,
      (WordCurrent.wordSpin ι walker2).dn_add]
    abel
  have smul1 : ∀ (z : ℂ) (Φ : TSite n → TSite n → ι → PV),
      tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size (z • Φ)
        = z • tLink1 (WordCurrent.wordSpin ι walker1) c₁ u s.axis s.size Φ := by
    intro z Φ
    funext y₁ y₂ w
    simp only [tLink1, Pi.smul_apply]
    rw [h₁.smul, h₁.smul]
    show spin1 _ (z • _) + spin1 _ (z • _) = z • (spin1 _ _ + spin1 _ _)
    rw [spin1_smul, spin1_smul, smul_add]
  have smul2 : ∀ (z : ℂ) (Φ : TSite n → TSite n → ι → PV),
      tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size (z • Φ)
        = z • tLink2 (WordCurrent.wordSpin ι walker2) c₂ u s.axis s.size Φ := by
    intro z Φ
    funext y₁ y₂ w
    simp only [tLink2, Pi.smul_apply]
    rw [h₂.smul, h₂.smul]
    show spin2 _ (z • _) + spin2 _ (z • _) = z • (spin2 _ _ + spin2 _ _)
    rw [spin2_smul, spin2_smul, smul_add]
  constructor
  · intro Φ Φ'
    funext y₁ y₂ w
    simp only [torusStep, add1, add2, Pi.add_apply]
    exact encounterAt_add _ θ κ _ _
  · intro z Φ
    funext y₁ y₂ w
    simp only [torusStep, smul1, smul2, Pi.smul_apply]
    exact encounterAt_smul _ θ κ z _

theorem torusEncounter_linear (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (u : TLinks n G) :
    ∀ l : List SubStep, IsLinearMap ℂ (torusEncounter θ κ c₁ c₂ u l)
  | [] => ⟨fun _ _ => rfl, fun _ _ => rfl⟩
  | s :: l => by
    have hs := torusStep_linear θ κ c₁ c₂ h₁ h₂ u s
    have hl := torusEncounter_linear θ κ c₁ c₂ h₁ h₂ u l
    constructor
    · intro Φ Φ'
      show torusEncounter θ κ c₁ c₂ u l (torusStep θ κ c₁ c₂ u s (Φ + Φ')) = _
      rw [hs.map_add, hl.map_add]
      rfl
    · intro z Φ
      show torusEncounter θ κ c₁ c₂ u l (torusStep θ κ c₁ c₂ u s (z • Φ)) = _
      rw [hs.map_smul, hl.map_smul]
      rfl

/-- The encounter's walk on the torus as a linear map of the pair's states. -/
def pairMap (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (u : TLinks n G)
    (l : List SubStep) : (TSite n → TSite n → ι → PV) →ₗ[ℂ] (TSite n → TSite n → ι → PV) :=
  (torusEncounter_linear θ κ c₁ c₂ h₁ h₂ u l).mk' _

/-- The transformation of the pair's states as a linear bijection: the opposite site function undoes it. -/
def pairDress (c₁ : Charge (WordCurrent.wordSpin ι walker1) G) (c₂ : Charge (WordCurrent.wordSpin ι walker2) G)
    (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (g : TSite n → G) :
    (TSite n → TSite n → ι → PV) ≃ₗ[ℂ] (TSite n → TSite n → ι → PV) where
  toFun := tpairGauge c₁ c₂ g
  invFun := tpairGauge c₁ c₂ (-g)
  map_add' := fun Φ Φ' => by
    funext y₁ y₂
    show c₁.act (g y₁) (c₂.act (g y₂) (Φ y₁ y₂ + Φ' y₁ y₂)) = _
    rw [c₂.act_map_add, c₁.act_map_add]
    rfl
  map_smul' := fun z Φ => by
    funext y₁ y₂
    show c₁.act (g y₁) (c₂.act (g y₂) (z • Φ y₁ y₂)) = _
    rw [h₂.smul, h₁.smul]
    rfl
  left_inv := fun Φ => by
    funext y₁ y₂
    show c₁.act (-g y₁) (c₂.act (-g y₂) (c₁.act (g y₁) (c₂.act (g y₂) (Φ y₁ y₂)))) = Φ y₁ y₂
    rw [h₂.comm h₁, ← c₂.act_add, neg_add_cancel, c₂.act_zero, ← c₁.act_add, neg_add_cancel, c₁.act_zero]
  right_inv := fun Φ => by
    funext y₁ y₂
    show c₁.act (g y₁) (c₂.act (g y₂) (c₁.act (-g y₁) (c₂.act (-g y₂) (Φ y₁ y₂)))) = Φ y₁ y₂
    rw [h₂.comm h₁, ← c₂.act_add, add_neg_cancel, c₂.act_zero, ← c₁.act_add, add_neg_cancel, c₁.act_zero]

/-- **NO SITE FUNCTION MOVES A LEVEL OF THE PAIR.** On every finite torus, for every finite set of words and every pair
    of charges that act by numbers: the characteristic polynomial of the encounter's walk is the same in a field on the
    links and in that field with a site function's change added, the meeting included. So every level is the same, as
    often as it occurs. -/
theorem pairMap_levels [NeZero n] [Finite ι] (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (h₁ : ByNumbers c₁) (h₂ : ByNumbers c₂) (g : TSite n → G)
    (u : TLinks n G) (l : List SubStep) :
    (pairMap θ κ c₁ c₂ h₁ h₂ (tgauge g u) l).charpoly = (pairMap θ κ c₁ c₂ h₁ h₂ u l).charpoly := by
  have h : pairMap θ κ c₁ c₂ h₁ h₂ (tgauge g u) l
      = (pairDress c₁ c₂ h₁ h₂ g).conj (pairMap θ κ c₁ c₂ h₁ h₂ u l) := by
    refine LinearMap.ext fun Φ => ?_
    have e := torusEncounter_gauge θ κ c₁ c₂ h₁ h₂ g u l ((pairDress c₁ c₂ h₁ h₂ g).symm Φ)
    have r : tpairGauge c₁ c₂ g ((pairDress c₁ c₂ h₁ h₂ g).symm Φ) = Φ :=
      (pairDress c₁ c₂ h₁ h₂ g).apply_symm_apply Φ
    rw [r] at e
    exact e
  rw [h, LinearEquiv.charpoly_conj]

end Torus

/-! ## 6. The torus's links' own field: the constraint, and that it generates the transformation -/

section TorusFlux

variable {n : ℕ} {A : Type} [AddCommGroup A]

/-- The number `q` on the one link that leaves `y` along `a`. -/
def tbump (a : Axis) (y : TSite n) (q : A) : TLinks n A := fun b z => if b = a ∧ z = y then q else 0

/-- What leaves a site less what enters it. -/
def tdiv (E : TLinks n A) (z : TSite n) : A := ∑ b : Axis, (E b z - E b (tmove b (-1) z))

theorem tdiv_add (E F : TLinks n A) (z : TSite n) : tdiv (E + F) z = tdiv E z + tdiv F z := by
  unfold tdiv
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  simp only [Pi.add_apply]
  abel

theorem tdiv_sub (E F : TLinks n A) (z : TSite n) : tdiv (E - F) z = tdiv E z - tdiv F z := by
  unfold tdiv
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  simp only [Pi.sub_apply]
  abel

theorem tdiv_tbump (a : Axis) (y : TSite n) (q : A) (z : TSite n) :
    tdiv (tbump a y q) z = (if z = y then q else 0) - (if z = tmove a 1 y then q else 0) := by
  unfold tdiv
  rw [Finset.sum_eq_single a (fun b _ hb => by
      simp only [tbump, if_neg (fun h : b = a ∧ _ => hb h.1), sub_zero])
    (fun h => absurd (Finset.mem_univ a) h)]
  have e1 : tbump a y q a z = if z = y then q else 0 := by
    by_cases h : z = y
    · rw [if_pos h]; exact if_pos ⟨rfl, h⟩
    · rw [if_neg h]; exact if_neg fun h' => h h'.2
  have e2 : tbump a y q a (tmove a (-1) z) = if z = tmove a 1 y then q else 0 := by
    by_cases h : z = tmove a 1 y
    · rw [if_pos h]; exact if_pos ⟨rfl, (tmove_iff a 1 y z).mpr h⟩
    · rw [if_neg h]; exact if_neg fun h' => h ((tmove_iff a 1 y z).mp h'.2)
  rw [e1, e2]

/-- The string of `q` on the `w` links from `y` to `y + w e_a`, each as often as it is crossed. -/
def tstring (q : A) (a : Axis) (w : ℕ) (y : TSite n) : TLinks n A :=
  ∑ k ∈ Finset.range w, tbump a (tmove a (k : ℤ) y) q

theorem tstring_succ (q : A) (a : Axis) (w : ℕ) (y : TSite n) :
    tstring q a (w + 1) y = tstring q a w y + tbump a (tmove a (w : ℤ) y) q := Finset.sum_range_succ _ _

/-- **The string's charge is at its two ends**, on every torus, a string longer than the side among them. -/
theorem tdiv_tstring (q : A) (a : Axis) (y z : TSite n) :
    ∀ w : ℕ, tdiv (tstring q a w y) z = (if z = y then q else 0) - (if z = tmove a (w : ℤ) y then q else 0)
  | 0 => by
    have h : tstring q a 0 y = 0 := Finset.sum_range_zero _
    have h0 : tdiv (0 : TLinks n A) z = 0 := by
      unfold tdiv
      exact Finset.sum_eq_zero fun b _ => sub_self _
    rw [h, h0, Nat.cast_zero, tmove_zero, sub_self]
  | w + 1 => by
    rw [tstring_succ, tdiv_add, tdiv_tstring q a y z w, tdiv_tbump, tmove_tmove, Nat.cast_succ]
    abel

/-- The pair's Gauss function on the torus: the divergence of the links' own field less the two walkers' charges. -/
def tsector (q₁ q₂ : A) (y₁ y₂ : TSite n) (E : TLinks n A) : TSite n → A := fun z =>
  tdiv E z - (if z = y₁ then q₁ else 0) - (if z = y₂ then q₂ else 0)

theorem tsector_fwd1 (q₁ q₂ : A) (a : Axis) (w : ℕ) (y₁ y₂ : TSite n) (E : TLinks n A) :
    tsector q₁ q₂ (tmove a (-(w : ℤ)) y₁) y₂ (E + tstring q₁ a w (tmove a (-(w : ℤ)) y₁)) = tsector q₁ q₂ y₁ y₂ E := by
  funext z
  simp only [tsector]
  rw [tdiv_add, tdiv_tstring, tmove_tmove, neg_add_cancel, tmove_zero]
  abel

theorem tsector_back1 (q₁ q₂ : A) (a : Axis) (w : ℕ) (y₁ y₂ : TSite n) (E : TLinks n A) :
    tsector q₁ q₂ (tmove a (w : ℤ) y₁) y₂ (E - tstring q₁ a w y₁) = tsector q₁ q₂ y₁ y₂ E := by
  funext z
  simp only [tsector]
  rw [tdiv_sub, tdiv_tstring]
  abel

theorem tsector_fwd2 (q₁ q₂ : A) (a : Axis) (w : ℕ) (y₁ y₂ : TSite n) (E : TLinks n A) :
    tsector q₁ q₂ y₁ (tmove a (-(w : ℤ)) y₂) (E + tstring q₂ a w (tmove a (-(w : ℤ)) y₂)) = tsector q₁ q₂ y₁ y₂ E := by
  funext z
  simp only [tsector]
  rw [tdiv_add, tdiv_tstring, tmove_tmove, neg_add_cancel, tmove_zero]
  abel

theorem tsector_back2 (q₁ q₂ : A) (a : Axis) (w : ℕ) (y₁ y₂ : TSite n) (E : TLinks n A) :
    tsector q₁ q₂ y₁ (tmove a (w : ℤ) y₂) (E - tstring q₂ a w y₂) = tsector q₁ q₂ y₁ y₂ E := by
  funext z
  simp only [tsector]
  rw [tdiv_sub, tdiv_tstring]
  abel

/-- Over a finite torus the divergence sums to zero: every link leaves one site and enters one. -/
theorem tdiv_total [NeZero n] (E : TLinks n A) : ∑ z : TSite n, tdiv E z = 0 := by
  unfold tdiv
  rw [Finset.sum_comm]
  refine Finset.sum_eq_zero fun b _ => ?_
  rw [Finset.sum_sub_distrib, sub_eq_zero]
  refine Fintype.sum_equiv (Equiv.addRight (Pi.single b ((1 : ℤ) : ZMod n))) _ _ fun y => ?_
  show E b y = E b (tmove b (-1) (tmove b 1 y))
  rw [tmove_tmove, add_neg_cancel, tmove_zero]

/-- **Over a finite torus the pair's Gauss function sums to minus the pair's total charge**: Gauss's law, the function
    zero at every site, holds for a pair on a torus only where the two charges cancel. -/
theorem tsector_total [NeZero n] (q₁ q₂ : A) (y₁ y₂ : TSite n) (E : TLinks n A) :
    ∑ z : TSite n, tsector q₁ q₂ y₁ y₂ E z = -(q₁ + q₂) := by
  unfold tsector
  rw [Finset.sum_sub_distrib, Finset.sum_sub_distrib, tdiv_total, Finset.sum_ite_eq' Finset.univ y₁ (fun _ => q₁),
    Finset.sum_ite_eq' Finset.univ y₂ (fun _ => q₂)]
  simp only [Finset.mem_univ, if_true]
  abel

variable {V : Type} [AddCommGroup V] {ι : Type}

/-- The amplitudes of a pair over its two sites, the torus's links' own field and its word label. -/
abbrev TAmp (n : ℕ) (A ι V : Type) := TSite n → TSite n → TLinks n A → ι → V

/-- The first walker's hop with the links' own field. The forward part arrives from `w` behind, having taken its own
    word's charge off each link as often as it crossed it; the back part arrives from `w` ahead, having put it on each
    as often. -/
def tHop1 (S : Spin V) (q₁ : ι → A) (a : Axis) (w : ℕ) (Ψ : TAmp n A ι V) : TAmp n A ι V := fun y₁ y₂ E i =>
  S.up a (Ψ (tmove a (-(w : ℤ)) y₁) y₂ (E + tstring (q₁ i) a w (tmove a (-(w : ℤ)) y₁)) i)
    + S.dn a (Ψ (tmove a (w : ℤ) y₁) y₂ (E - tstring (q₁ i) a w y₁) i)

/-- The second walker's hop with the links' own field. -/
def tHop2 (S : Spin V) (q₂ : ι → A) (a : Axis) (w : ℕ) (Ψ : TAmp n A ι V) : TAmp n A ι V := fun y₁ y₂ E i =>
  S.up a (Ψ y₁ (tmove a (-(w : ℤ)) y₂) (E + tstring (q₂ i) a w (tmove a (-(w : ℤ)) y₂)) i)
    + S.dn a (Ψ y₁ (tmove a (w : ℤ) y₂) (E - tstring (q₂ i) a w y₂) i)

/-- The multiplication by a function of the pair's Gauss function on the torus. -/
def tMul (q₁ q₂ : ι → A) (φ : (TSite n → A) → V → V) (Ψ : TAmp n A ι V) : TAmp n A ι V := fun y₁ y₂ E i =>
  φ (tsector (q₁ i) (q₂ i) y₁ y₂ E) (Ψ y₁ y₂ E i)

theorem tHop1_mul (S : Spin V) (q₁ q₂ : ι → A) (φ : (TSite n → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w) (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v)) (a : Axis) (w : ℕ) (Ψ : TAmp n A ι V) :
    tHop1 S q₁ a w (tMul q₁ q₂ φ Ψ) = tMul q₁ q₂ φ (tHop1 S q₁ a w Ψ) := by
  funext y₁ y₂ E i
  simp only [tHop1, tMul]
  rw [tsector_fwd1, tsector_back1, hadd, hup, hdn]

theorem tHop2_mul (S : Spin V) (q₁ q₂ : ι → A) (φ : (TSite n → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w) (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v)) (a : Axis) (w : ℕ) (Ψ : TAmp n A ι V) :
    tHop2 S q₂ a w (tMul q₁ q₂ φ Ψ) = tMul q₁ q₂ φ (tHop2 S q₂ a w Ψ) := by
  funext y₁ y₂ E i
  simp only [tHop2, tMul]
  rw [tsector_fwd2, tsector_back2, hadd, hup, hdn]

/-- One step of the encounter on the torus with the links' own field. -/
def torusFluxStep (θ κ : ℝ) (q₁ q₂ : ι → A) (s : SubStep) (Ψ : TAmp n A ι PV) : TAmp n A ι PV := fun y₁ y₂ E i =>
  encounterAt (decide (y₁ = y₂)) θ κ (tHop2 walker2 q₂ s.axis s.size (tHop1 walker1 q₁ s.axis s.size Ψ) y₁ y₂ E i)

/-- **THE ENCOUNTER'S BEAT COMMUTES WITH THE TORUS'S GAUSS CONSTRAINT**: with every number `χ` read off the pair's
    Gauss function, a projector on a sector among them; every side, every list of hops, every table of the words'
    charges in every additive group, every strength of the meeting and of the reads. -/
theorem torusFlux_commutes_gauss (θ κ : ℝ) (q₁ q₂ : ι → A) (χ : (TSite n → A) → ℂ) (l : List SubStep)
    (Ψ : TAmp n A ι PV) :
    l.foldl (fun Φ s => torusFluxStep θ κ q₁ q₂ s Φ) (tMul q₁ q₂ (fun σ v => χ σ • v) Ψ)
      = tMul q₁ q₂ (fun σ v => χ σ • v) (l.foldl (fun Φ s => torusFluxStep θ κ q₁ q₂ s Φ) Ψ) := by
  refine fold_commutes (tMul q₁ q₂ fun σ v => χ σ • v) (fun s => torusFluxStep θ κ q₁ q₂ s) (fun s Φ => ?_) l Ψ
  funext y₁ y₂ E i
  show encounterAt _ θ κ (tHop2 walker2 q₂ s.axis s.size (tHop1 walker1 q₁ s.axis s.size
    (tMul q₁ q₂ (fun σ v => χ σ • v) Φ)) y₁ y₂ E i) = _
  rw [tHop1_mul walker1 q₁ q₂ _ (fun σ v w => smul_add (χ σ) v w) (fun σ a v => (spin1_smul _ (χ σ) v).symm)
      (fun σ a v => (spin1_smul _ (χ σ) v).symm),
    tHop2_mul walker2 q₁ q₂ _ (fun σ v w => smul_add (χ σ) v w) (fun σ a v => (spin2_smul _ (χ σ) v).symm)
      (fun σ a v => (spin2_smul _ (χ σ) v).symm)]
  exact encounterAt_smul _ θ κ _ _

/- PLANTED FALSE (must fail): the walkers' own charges left out of the constraint.
theorem torusFlux_commutes_gauss_planted (θ κ : ℝ) (q₁ q₂ : ι → A) (χ : (TSite n → A) → ℂ) (l : List SubStep)
    (Ψ : TAmp n A ι PV) :
    l.foldl (fun Φ s => torusFluxStep θ κ q₁ q₂ s Φ) (fun y₁ y₂ E i => χ (tdiv E) • Ψ y₁ y₂ E i)
      = fun y₁ y₂ E i => χ (tdiv E) • l.foldl (fun Φ s => torusFluxStep θ κ q₁ q₂ s Φ) Ψ y₁ y₂ E i :=
  torusFlux_commutes_gauss θ κ q₁ q₂ χ l Ψ
-/

/-! ### On a finite torus the constraint generates the transformation -/

variable {G : Type} [AddCommGroup G]

/-- The links' own field against the angles, summed over the torus's links. -/
def tpairing [NeZero n] (E : TLinks n ℤ) (u : TLinks n G) : G := ∑ b : Axis, ∑ y : TSite n, E b y • u b y

theorem tpairing_add [NeZero n] (E F : TLinks n ℤ) (u : TLinks n G) :
    tpairing (E + F) u = tpairing E u + tpairing F u := by
  unfold tpairing
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl fun y _ => add_smul _ _ _

theorem tpairing_sub [NeZero n] (E F : TLinks n ℤ) (u : TLinks n G) :
    tpairing (E - F) u = tpairing E u - tpairing F u := by
  have h := tpairing_add (E - F) F u
  rw [sub_add_cancel] at h
  rw [h, add_sub_cancel_right]

theorem tpairing_tbump [NeZero n] (a : Axis) (y : TSite n) (q : ℤ) (u : TLinks n G) :
    tpairing (tbump a y q) u = q • u a y := by
  unfold tpairing
  rw [Finset.sum_eq_single a (fun b _ hb => Finset.sum_eq_zero fun z _ => by
      simp only [tbump, if_neg (fun h : b = a ∧ _ => hb h.1), zero_smul]) (fun h => absurd (Finset.mem_univ a) h),
    Finset.sum_eq_single y (fun z _ hz => by
      rw [show tbump a y q a z = 0 from if_neg fun h => hz h.2, zero_smul]) (fun h => absurd (Finset.mem_univ y) h),
    show tbump a y q a y = q from if_pos ⟨rfl, rfl⟩]

theorem tpairing_tstring [NeZero n] (q : ℤ) (a : Axis) (y : TSite n) (u : TLinks n G) :
    ∀ w : ℕ, tpairing (tstring q a w y) u = q • talong u a w y
  | 0 => by
    have h : tstring q a 0 y = 0 := Finset.sum_range_zero _
    have h0 : tpairing (0 : TLinks n ℤ) u = 0 := by
      unfold tpairing
      exact Finset.sum_eq_zero fun b _ => Finset.sum_eq_zero fun z _ => zero_smul _ _
    have h1 : talong u a 0 y = 0 := Finset.sum_range_zero _
    rw [h, h0, h1, smul_zero]
  | w + 1 => by
    have h1 : talong u a (w + 1) y = talong u a w y + u a (tmove a (w : ℤ) y) := Finset.sum_range_succ _ _
    rw [tstring_succ, tpairing_add, tpairing_tstring q a y u w, tpairing_tbump, h1, smul_add]

/-- **Summed by parts over the torus**: the pairing with the transformed angles is less by the site function against
    the divergence. Every angles, every site function. -/
theorem tpairing_tgauge [NeZero n] (E : TLinks n ℤ) (g : TSite n → G) (u : TLinks n G) :
    tpairing E (tgauge g u) = tpairing E u - ∑ z : TSite n, tdiv E z • g z := by
  have shift : ∀ b : Axis, ∑ y : TSite n, E b y • g (tmove b 1 y) = ∑ z : TSite n, E b (tmove b (-1) z) • g z := by
    intro b
    refine Fintype.sum_equiv (Equiv.addRight (Pi.single b ((1 : ℤ) : ZMod n))) _ _ fun y => ?_
    show E b y • g (tmove b 1 y) = E b (tmove b (-1) (tmove b 1 y)) • g (tmove b 1 y)
    rw [tmove_tmove, add_neg_cancel, tmove_zero]
  have hdiv : ∑ z : TSite n, tdiv E z • g z
      = ∑ b : Axis, (∑ z : TSite n, E b z • g z - ∑ z : TSite n, E b (tmove b (-1) z) • g z) := by
    unfold tdiv
    simp only [Finset.sum_smul, sub_smul]
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun b _ => Finset.sum_sub_distrib _ _
  rw [hdiv]
  unfold tpairing tgauge
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← shift b, ← Finset.sum_sub_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun y _ => ?_
  rw [smul_sub, smul_add]
  abel

/-- The wave of a pair's values in the angles `u`: over the links' own field too, each value turned by the pairing. -/
def twave [NeZero n] (z : AddChar G ℂ) (u : TLinks n G) (Φ : TSite n → TSite n → ι → PV) : TAmp n ℤ ι PV :=
  fun y₁ y₂ E i => z (tpairing E u) • Φ y₁ y₂ i

/-- The angle a site function `g` reads off a Gauss function `σ` on the torus: minus the sum over the sites of `σ` times
    `g`, as `LinkJoin.gaussAngle` is on the grid. The turn is the character's number at this angle. -/
def tangle [NeZero n] (g : TSite n → G) (σ : TSite n → ℤ) : G := -(∑ y : TSite n, σ y • g y)

/-- **ON A FINITE TORUS THE CONSTRAINT GENERATES THE TRANSFORMATION**, with nothing asked of the angles, the site
    function or the links' own field. For every table of the words' whole-number charges and every character `z` of the
    angles, at every field of whole numbers on the links: the wave of the pair's values transformed with its links is
    the wave multiplied by the turn the site function reads off the pair's Gauss function. -/
theorem twave_gauge [NeZero n] (z : AddChar G ℂ) (q₁ q₂ : ι → ℤ) (g : TSite n → G) (u : TLinks n G)
    (Φ : TSite n → TSite n → ι → PV) :
    twave z (tgauge g u) (tpairGauge (WordCurrent.wordCharge walker1 (number1 z) q₁)
        (WordCurrent.wordCharge walker2 (number2 z) q₂) g Φ)
      = tMul q₁ q₂ (fun σ v => z (tangle g σ) • v) (twave z u Φ) := by
  funext y₁ y₂ E i
  show z (tpairing E (tgauge g u)) • z (q₁ i • g y₁) • z (q₂ i • g y₂) • Φ y₁ y₂ i
    = z (tangle g (tsector (q₁ i) (q₂ i) y₁ y₂ E)) • z (tpairing E u) • Φ y₁ y₂ i
  rw [smul_smul, smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul]
  congr 2
  have point : ∀ (q : ℤ) (y : TSite n), ∑ x : TSite n, (if x = y then q else 0) • g x = q • g y := by
    intro q y
    rw [Finset.sum_eq_single y (fun x _ hx => by rw [if_neg hx, zero_smul]) (fun h => absurd (Finset.mem_univ y) h),
      if_pos rfl]
  rw [tpairing_tgauge]
  unfold tangle tsector
  simp only [sub_smul]
  rw [Finset.sum_sub_distrib, Finset.sum_sub_distrib, point, point]
  abel

/-- **The two forms of the encounter on a finite torus are one**: with the links' own field in the amplitude, counted in
    whole numbers as the words' charges are, the encounter's walk on the wave of any angles is the wave of its walk in
    those angles, the angles acting by the numbers of a character `z`. -/
theorem torusFlux_wave [NeZero n] (θ κ : ℝ) (z : AddChar G ℂ) (q₁ q₂ : ι → ℤ) (u : TLinks n G) :
    ∀ (l : List SubStep) (Φ : TSite n → TSite n → ι → PV),
      l.foldl (fun Ψ s => torusFluxStep θ κ q₁ q₂ s Ψ) (twave z u Φ)
        = twave z u (torusEncounter θ κ (WordCurrent.wordCharge walker1 (number1 z) q₁)
            (WordCurrent.wordCharge walker2 (number2 z) q₂) u l Φ)
  | [], _ => rfl
  | s :: l, Φ => by
    have h1 : ∀ (a : Axis) (w : ℕ) (Φ : TSite n → TSite n → ι → PV), tHop1 walker1 q₁ a w (twave z u Φ)
        = twave z u (tLink1 (WordCurrent.wordSpin ι walker1) (WordCurrent.wordCharge walker1 (number1 z) q₁) u a w
            Φ) := by
      intro a w Φ
      funext y₁ y₂ E i
      show spin1 _ (z (tpairing (E + tstring (q₁ i) a w (tmove a (-(w : ℤ)) y₁)) u) • Φ (tmove a (-(w : ℤ)) y₁) y₂ i)
          + spin1 _ (z (tpairing (E - tstring (q₁ i) a w y₁) u) • Φ (tmove a (w : ℤ) y₁) y₂ i)
        = z (tpairing E u) • (spin1 _ (z (q₁ i • talong u a w (tmove a (-(w : ℤ)) y₁)) • Φ (tmove a (-(w : ℤ)) y₁) y₂ i)
          + spin1 _ (z (q₁ i • -(talong u a w y₁)) • Φ (tmove a (w : ℤ) y₁) y₂ i))
      rw [tpairing_add, tpairing_sub, tpairing_tstring, tpairing_tstring, smul_add, ← spin1_smul, ← spin1_smul,
        smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, smul_neg, sub_eq_add_neg]
    have h2 : ∀ (a : Axis) (w : ℕ) (Φ : TSite n → TSite n → ι → PV), tHop2 walker2 q₂ a w (twave z u Φ)
        = twave z u (tLink2 (WordCurrent.wordSpin ι walker2) (WordCurrent.wordCharge walker2 (number2 z) q₂) u a w
            Φ) := by
      intro a w Φ
      funext y₁ y₂ E i
      show spin2 _ (z (tpairing (E + tstring (q₂ i) a w (tmove a (-(w : ℤ)) y₂)) u) • Φ y₁ (tmove a (-(w : ℤ)) y₂) i)
          + spin2 _ (z (tpairing (E - tstring (q₂ i) a w y₂) u) • Φ y₁ (tmove a (w : ℤ) y₂) i)
        = z (tpairing E u) • (spin2 _ (z (q₂ i • talong u a w (tmove a (-(w : ℤ)) y₂)) • Φ y₁ (tmove a (-(w : ℤ)) y₂) i)
          + spin2 _ (z (q₂ i • -(talong u a w y₂)) • Φ y₁ (tmove a (w : ℤ) y₂) i))
      rw [tpairing_add, tpairing_sub, tpairing_tstring, tpairing_tstring, smul_add, ← spin2_smul, ← spin2_smul,
        smul_smul, smul_smul, ← AddChar.map_add_eq_mul, ← AddChar.map_add_eq_mul, smul_neg, sub_eq_add_neg]
    have hs : torusFluxStep θ κ q₁ q₂ s (twave z u Φ)
        = twave z u (torusStep θ κ (WordCurrent.wordCharge walker1 (number1 z) q₁)
            (WordCurrent.wordCharge walker2 (number2 z) q₂) u s Φ) := by
      funext y₁ y₂ E i
      show encounterAt _ θ κ
        (tHop2 walker2 q₂ s.axis s.size (tHop1 walker1 q₁ s.axis s.size (twave z u Φ)) y₁ y₂ E i) = _
      rw [h1, h2]
      exact encounterAt_smul _ θ κ _ _
    show l.foldl (fun Ψ s => torusFluxStep θ κ q₁ q₂ s Ψ) (torusFluxStep θ κ q₁ q₂ s (twave z u Φ)) = _
    rw [hs, torusFlux_wave θ κ z q₁ q₂ u l]
    rfl

end TorusFlux

/-! ## 7. The frozen encounter is this walk on the torus of side 3 -/

section Frozen

/-- A state of the frozen file's pair, as the pair's values at each two sites of the torus of side 3. -/
def onSites (Φ : Encounter.PR → ℂ) : TSite 3 → TSite 3 → PV :=
  fun y₁ y₂ p => Φ (((y₁, p.1.1), p.1.2), ((y₂, p.2.1), p.2.2))

theorem onSites_apply (Φ : Encounter.PR → ℂ) (y₁ y₂ : TSite 3) (p : SR × SR) :
    onSites Φ y₁ y₂ p = Φ (((y₁, p.1.1), p.1.2), ((y₂, p.2.1), p.2.2)) := rfl

/-- The reading loses nothing. -/
theorem onSites_injective : Function.Injective onSites := by
  intro Φ Φ' h
  funext q
  obtain ⟨⟨⟨y₁, t₁⟩, c₁⟩, ⟨⟨y₂, t₂⟩, c₂⟩⟩ := q
  exact congrFun (congrFun (congrFun h y₁) y₂) ((t₁, c₁), (t₂, c₂))

/-! ### The frozen file's matrices, on a state -/

theorem lift1_mulVec (M : Matrix Encounter.LR Encounter.LR ℂ) (Φ : Encounter.PR → ℂ) (p₁ p₂ : Encounter.LR) :
    (Encounter.lift1 M *ᵥ Φ) (p₁, p₂) = (M *ᵥ fun q => Φ (q, p₂)) p₁ := by
  show (∑ q : Encounter.LR × Encounter.LR, (M p₁ q.1 * (if p₂ = q.2 then (1 : ℂ) else 0)) * Φ q)
    = ∑ q₁, M p₁ q₁ * Φ (q₁, p₂)
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun q₁ _ => ?_
  rw [Finset.sum_eq_single p₂ (fun r _ hr => by rw [if_neg (Ne.symm hr), mul_zero, zero_mul])
    (fun h => absurd (Finset.mem_univ _) h), if_pos rfl, mul_one]

theorem lift2_mulVec (M : Matrix Encounter.LR Encounter.LR ℂ) (Φ : Encounter.PR → ℂ) (p₁ p₂ : Encounter.LR) :
    (Encounter.lift2 M *ᵥ Φ) (p₁, p₂) = (M *ᵥ fun q => Φ (p₁, q)) p₂ := by
  show (∑ q : Encounter.LR × Encounter.LR, ((if p₁ = q.1 then (1 : ℂ) else 0) * M p₂ q.2) * Φ q)
    = ∑ q₂, M p₂ q₂ * Φ (p₁, q₂)
  rw [Fintype.sum_prod_type, Finset.sum_eq_single p₁
    (fun r _ hr => Finset.sum_eq_zero fun q₂ _ => by rw [if_neg (Ne.symm hr), zero_mul, zero_mul])
    (fun h => absurd (Finset.mem_univ _) h)]
  refine Finset.sum_congr rfl fun q₂ _ => ?_
  rw [if_pos rfl, one_mul]

theorem liftM_mulVec (M : Matrix Encounter.Mode Encounter.Mode ℂ) (f : Encounter.LR → ℂ) (m : Encounter.Mode)
    (b : Bool) : (Encounter.liftM M *ᵥ f) (m, b) = (M *ᵥ fun q => f (q, b)) m := by
  show (∑ q : Encounter.Mode × Bool, (M m q.1 * (if b = q.2 then (1 : ℂ) else 0)) * f q) = ∑ q₁, M m q₁ * f (q₁, b)
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun q₁ _ => ?_
  rw [Finset.sum_eq_single b (fun r _ hr => by rw [if_neg (Ne.symm hr), mul_zero, zero_mul])
    (fun h => absurd (Finset.mem_univ _) h), if_pos rfl, mul_one]

theorem shiftBy_iff (a : Fin 3) (d : ZMod 3) (x y : Encounter.Site) :
    x = Encounter.shiftBy a d y ↔ y = Encounter.shiftBy a (-d) x := by
  unfold Encounter.shiftBy
  rw [Pi.single_neg, ← sub_eq_add_neg]
  constructor
  · intro h
    rw [h, add_sub_cancel_right]
  · intro h
    rw [h, sub_add_cancel]

/-- The frozen hop on a state: the forward part arrives from behind, the back part from ahead. -/
theorem hop_mulVec (a : Fin 3) (w : ℕ) (f : Encounter.Mode → ℂ) (x : Encounter.Site) (s : Fin 2) :
    (Encounter.hop a w *ᵥ f) (x, s)
      = (Encounter.spinProj a true *ᵥ fun t => f (Encounter.shiftBy a (-(w : ZMod 3)) x, t)) s
        + (Encounter.spinProj a false *ᵥ fun t => f (Encounter.shiftBy a (w : ZMod 3) x, t)) s := by
  have one : ∀ (d : ZMod 3) (P : Matrix (Fin 2) (Fin 2) ℂ),
      (∑ q : Encounter.Site × Fin 2, (if x = Encounter.shiftBy a d q.1 then P s q.2 else 0) * f q)
        = (P *ᵥ fun t => f (Encounter.shiftBy a (-d) x, t)) s := by
    intro d P
    show _ = ∑ t, P s t * f (Encounter.shiftBy a (-d) x, t)
    rw [Fintype.sum_prod_type, Finset.sum_eq_single (Encounter.shiftBy a (-d) x)
      (fun y _ hy => Finset.sum_eq_zero fun t _ => by
        rw [if_neg (fun h => hy ((shiftBy_iff a d x y).mp h)), zero_mul])
      (fun h => absurd (Finset.mem_univ _) h)]
    refine Finset.sum_congr rfl fun t _ => ?_
    rw [if_pos ((shiftBy_iff a d x _).mpr rfl)]
  show (∑ q : Encounter.Site × Fin 2, (∑ b : Bool,
      if x = Encounter.shiftBy a (if b then (w : ZMod 3) else -(w : ZMod 3)) q.1
      then Encounter.spinProj a b s q.2 else 0) * f q) = _
  simp only [Fintype.sum_bool, if_true, Bool.false_eq_true, if_false, add_mul]
  rw [Finset.sum_add_distrib, one (w : ZMod 3), one (-(w : ZMod 3)), neg_neg]

/-- The frozen read on a state. -/
theorem read_mulVec (θ : ℝ) (f : Encounter.LR → ℂ) (x : Encounter.Site) (s : Fin 2) (b : Bool) :
    (Encounter.read θ *ᵥ f) ((x, s), b)
      = (Real.cos θ : ℂ) * f ((x, s), b)
        - Complex.I * (Real.sin θ : ℂ) * (Encounter.colour *ᵥ fun t => f ((x, t), !b)) s := by
  show (∑ q : (Encounter.Site × Fin 2) × Bool, (if x = q.1.1 then
      (if s = q.1.2 ∧ b = q.2 then (Real.cos θ : ℂ) else 0)
        - Complex.I * (Real.sin θ : ℂ) * Encounter.colour s q.1.2 * (if b = q.2 then 0 else 1) else 0) * f q)
    = (Real.cos θ : ℂ) * f ((x, s), b)
        - Complex.I * (Real.sin θ : ℂ) * ∑ t, Encounter.colour s t * f ((x, t), !b)
  rw [Fintype.sum_prod_type, Fintype.sum_prod_type, Finset.sum_eq_single x
    (fun y _ hy => Finset.sum_eq_zero fun t _ => Finset.sum_eq_zero fun c _ => by
      rw [if_neg (Ne.symm hy), zero_mul])
    (fun h => absurd (Finset.mem_univ _) h)]
  simp only [if_true, Fin.sum_univ_two, Fintype.sum_bool]
  fin_cases s <;> cases b <;> simp <;> ring

/-- The frozen meeting on a state: `meetAt` on the pair's spins where the two share a site, nothing elsewhere. -/
theorem meet_mulVec (κ : ℝ) (Φ : Encounter.PR → ℂ) (x₁ x₂ : Encounter.Site) (p : SR × SR) :
    (Encounter.meet κ *ᵥ Φ) (((x₁, p.1.1), p.1.2), ((x₂, p.2.1), p.2.2))
      = (if x₁ = x₂ then meetAt κ fun q => Φ (((x₁, q.1.1), q.1.2), ((x₂, q.2.1), q.2.2))
          else fun q => Φ (((x₁, q.1.1), q.1.2), ((x₂, q.2.1), q.2.2))) p := by
  obtain ⟨⟨s₁, b₁⟩, ⟨s₂, b₂⟩⟩ := p
  have agree : ∀ T : Fin 2 → Fin 2 → ℂ,
      (∑ q : ((Encounter.Site × Fin 2) × Bool) × ((Encounter.Site × Fin 2) × Bool),
        (if b₁ = q.1.2 ∧ b₂ = q.2.2 ∧ x₁ = q.1.1.1 ∧ x₂ = q.2.1.1 then T q.1.1.2 q.2.1.2 else 0) * Φ q)
        = ∑ t₁, ∑ t₂, T t₁ t₂ * Φ (((x₁, t₁), b₁), ((x₂, t₂), b₂)) := by
    intro T
    simp only [Fintype.sum_prod_type]
    rw [Finset.sum_eq_single x₁ (fun y _ hy => Finset.sum_eq_zero fun t _ => Finset.sum_eq_zero fun c _ =>
        Finset.sum_eq_zero fun y' _ => Finset.sum_eq_zero fun t' _ => Finset.sum_eq_zero fun c' _ => by
          rw [if_neg (fun h => hy h.2.2.1.symm), zero_mul]) (fun h => absurd (Finset.mem_univ _) h)]
    refine Finset.sum_congr rfl fun t₁ _ => ?_
    rw [Finset.sum_eq_single b₁ (fun c _ hc => Finset.sum_eq_zero fun y' _ => Finset.sum_eq_zero fun t' _ =>
        Finset.sum_eq_zero fun c' _ => by rw [if_neg (fun h => hc h.1.symm), zero_mul])
        (fun h => absurd (Finset.mem_univ _) h),
      Finset.sum_eq_single x₂ (fun y' _ hy => Finset.sum_eq_zero fun t' _ => Finset.sum_eq_zero fun c' _ => by
        rw [if_neg (fun h => hy h.2.2.2.symm), zero_mul]) (fun h => absurd (Finset.mem_univ _) h)]
    refine Finset.sum_congr rfl fun t₂ _ => ?_
    rw [Finset.sum_eq_single b₂ (fun c' _ hc => by rw [if_neg (fun h => hc h.2.1.symm), zero_mul])
      (fun h => absurd (Finset.mem_univ _) h), if_pos ⟨rfl, rfl, rfl, rfl⟩]
  by_cases hx : x₁ = x₂
  · rw [if_pos hx]
    have h := agree fun t₁ t₂ => (if s₁ = t₁ ∧ s₂ = t₂ then (Real.cos κ : ℂ) else 0)
      - Complex.I * (Real.sin κ : ℂ) * Encounter.colour s₁ t₁ * Encounter.colour s₂ t₂
    have e : (Encounter.meet κ *ᵥ Φ) (((x₁, s₁), b₁), ((x₂, s₂), b₂))
        = ∑ q : ((Encounter.Site × Fin 2) × Bool) × ((Encounter.Site × Fin 2) × Bool),
          (if b₁ = q.1.2 ∧ b₂ = q.2.2 ∧ x₁ = q.1.1.1 ∧ x₂ = q.2.1.1 then
            (if s₁ = q.1.1.2 ∧ s₂ = q.2.1.2 then (Real.cos κ : ℂ) else 0)
              - Complex.I * (Real.sin κ : ℂ) * Encounter.colour s₁ q.1.1.2 * Encounter.colour s₂ q.2.1.2
            else 0) * Φ q := by
      show (∑ q : ((Encounter.Site × Fin 2) × Bool) × ((Encounter.Site × Fin 2) × Bool),
        Encounter.meet κ (((x₁, s₁), b₁), ((x₂, s₂), b₂)) q * Φ q) = _
      refine Finset.sum_congr rfl fun q _ => ?_
      simp only [Encounter.meet]
      rw [if_pos hx]
    show (Encounter.meet κ *ᵥ Φ) (((x₁, s₁), b₁), ((x₂, s₂), b₂)) = _
    rw [e, h]
    show _ = (Real.cos κ : ℂ) * Φ (((x₁, s₁), b₁), ((x₂, s₂), b₂))
      - (Complex.I * (Real.sin κ : ℂ)) * ∑ t₁, Encounter.colour s₁ t₁ * ∑ t₂, Encounter.colour s₂ t₂
          * Φ (((x₁, t₁), b₁), ((x₂, t₂), b₂))
    simp only [Fin.sum_univ_two]
    fin_cases s₁ <;> fin_cases s₂ <;> simp <;> ring
  · rw [if_neg hx]
    have h := agree fun t₁ t₂ => if s₁ = t₁ ∧ s₂ = t₂ then (1 : ℂ) else 0
    have e : (Encounter.meet κ *ᵥ Φ) (((x₁, s₁), b₁), ((x₂, s₂), b₂))
        = ∑ q : ((Encounter.Site × Fin 2) × Bool) × ((Encounter.Site × Fin 2) × Bool),
          (if b₁ = q.1.2 ∧ b₂ = q.2.2 ∧ x₁ = q.1.1.1 ∧ x₂ = q.2.1.1 then
            (if s₁ = q.1.1.2 ∧ s₂ = q.2.1.2 then (1 : ℂ) else 0) else 0) * Φ q := by
      show (∑ q : ((Encounter.Site × Fin 2) × Bool) × ((Encounter.Site × Fin 2) × Bool),
        Encounter.meet κ (((x₁, s₁), b₁), ((x₂, s₂), b₂)) q * Φ q) = _
      refine Finset.sum_congr rfl fun q _ => ?_
      simp only [Encounter.meet]
      rw [if_neg hx]
    show (Encounter.meet κ *ᵥ Φ) (((x₁, s₁), b₁), ((x₂, s₂), b₂)) = Φ (((x₁, s₁), b₁), ((x₂, s₂), b₂))
    rw [e, h]
    simp only [Fin.sum_univ_two]
    fin_cases s₁ <;> fin_cases s₂ <;> simp

/-! ### The step, the beat -/

/-- The first walker's hop on the pair's values, with no field on the links. -/
def plain1 {n : ℕ} (a : Axis) (w : ℕ) (Ψ : TSite n → TSite n → PV) : TSite n → TSite n → PV := fun y₁ y₂ =>
  walker1.up a (Ψ (tmove a (-(w : ℤ)) y₁) y₂) + walker1.dn a (Ψ (tmove a (w : ℤ) y₁) y₂)

/-- The second walker's hop on the pair's values, with no field on the links. -/
def plain2 {n : ℕ} (a : Axis) (w : ℕ) (Ψ : TSite n → TSite n → PV) : TSite n → TSite n → PV := fun y₁ y₂ =>
  walker2.up a (Ψ y₁ (tmove a (-(w : ℤ)) y₂)) + walker2.dn a (Ψ y₁ (tmove a (w : ℤ) y₂))

theorem tmove_back (a : Axis) (w : ℕ) (y : Encounter.Site) :
    tmove a (-(w : ℤ)) y = Encounter.shiftBy a (-(w : ZMod 3)) y := by
  unfold tmove Encounter.shiftBy
  rw [Int.cast_neg, Int.cast_natCast]

theorem tmove_ahead (a : Axis) (w : ℕ) (y : Encounter.Site) :
    tmove a (w : ℤ) y = Encounter.shiftBy a (w : ZMod 3) y := by
  unfold tmove Encounter.shiftBy
  rw [Int.cast_natCast]

theorem onSites_hop1 (a : Axis) (w : ℕ) (Φ : Encounter.PR → ℂ) :
    onSites (Encounter.lift1 (Encounter.liftM (Encounter.hop a w)) *ᵥ Φ) = plain1 a w (onSites Φ) := by
  funext y₁ y₂ p
  rw [onSites_apply, lift1_mulVec, liftM_mulVec, hop_mulVec, ← tmove_back, ← tmove_ahead]
  rfl

theorem onSites_hop2 (a : Axis) (w : ℕ) (Φ : Encounter.PR → ℂ) :
    onSites (Encounter.lift2 (Encounter.liftM (Encounter.hop a w)) *ᵥ Φ) = plain2 a w (onSites Φ) := by
  funext y₁ y₂ p
  rw [onSites_apply, lift2_mulVec, liftM_mulVec, hop_mulVec, ← tmove_back, ← tmove_ahead]
  rfl

theorem onSites_meet (κ : ℝ) (Φ : Encounter.PR → ℂ) (y₁ y₂ : TSite 3) :
    onSites (Encounter.meet κ *ᵥ Φ) y₁ y₂
      = if decide (y₁ = y₂) then meetAt κ (onSites Φ y₁ y₂) else onSites Φ y₁ y₂ := by
  funext p
  rw [onSites_apply, meet_mulVec]
  by_cases h : y₁ = y₂
  · rw [if_pos h, if_pos (decide_eq_true h)]
    rfl
  · rw [if_neg h, if_neg (fun h' => h (of_decide_eq_true h'))]
    rfl

theorem onSites_read1 (θ : ℝ) (Φ : Encounter.PR → ℂ) (y₁ y₂ : TSite 3) :
    onSites (Encounter.lift1 (Encounter.read θ) *ᵥ Φ) y₁ y₂ = readAt1 θ (onSites Φ y₁ y₂) := by
  funext p
  rw [onSites_apply, lift1_mulVec, read_mulVec]
  rfl

theorem onSites_read2 (θ : ℝ) (Φ : Encounter.PR → ℂ) (y₁ y₂ : TSite 3) :
    onSites (Encounter.lift2 (Encounter.read θ) *ᵥ Φ) y₁ y₂ = readAt2 θ (onSites Φ y₁ y₂) := by
  funext p
  rw [onSites_apply, lift2_mulVec, read_mulVec]
  rfl

/-- The two walkers' projectors commute: each acts on its own spin. -/
theorem spin1_spin2 (M N : Matrix (Fin 2) (Fin 2) ℂ) (v : PV) : spin1 M (spin2 N v) = spin2 N (spin1 M v) := by
  funext p
  show ∑ t, M p.1.1 t * ∑ t', N p.2.1 t' * v ((t, p.1.2), (t', p.2.2))
    = ∑ t', N p.2.1 t' * ∑ t, M p.1.1 t * v ((t, p.1.2), (t', p.2.2))
  simp only [Fin.sum_univ_two]
  ring

/-- The two walkers' hops commute: each acts on its own site and spin. -/
theorem plain_comm {n : ℕ} (a b : Axis) (w w' : ℕ) (Ψ : TSite n → TSite n → PV) :
    plain1 a w (plain2 b w' Ψ) = plain2 b w' (plain1 a w Ψ) := by
  funext y₁ y₂
  simp only [plain1, plain2, walker1, walker2]
  rw [spin1_add, spin1_add, spin2_add, spin2_add, spin1_spin2, spin1_spin2, spin1_spin2, spin1_spin2]
  abel

/-- One step of the frozen encounter, on the pair's values at two sites of the box. -/
theorem onSites_pairStep (θ κ : ℝ) (a : Axis) (w : ℕ) (Φ : Encounter.PR → ℂ) (y₁ y₂ : TSite 3) :
    onSites (Encounter.pairStep θ κ (a, w) *ᵥ Φ) y₁ y₂
      = encounterAt (decide (y₁ = y₂)) θ κ (plain2 a w (plain1 a w (onSites Φ)) y₁ y₂) := by
  show onSites ((Encounter.lift1 (Encounter.read θ) * Encounter.lift2 (Encounter.read θ) * Encounter.meet κ
      * Encounter.lift1 (Encounter.liftM (Encounter.hop a w))
      * Encounter.lift2 (Encounter.liftM (Encounter.hop a w))) *ᵥ Φ) y₁ y₂ = _
  rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, onSites_read1,
    onSites_read2, onSites_meet, onSites_hop1, onSites_hop2, plain_comm]
  rfl

variable {G : Type} [AddCommGroup G] {ι : Type}

theorem talong_none {n : ℕ} (a : Axis) (w : ℕ) (y : TSite n) : talong (fun _ _ => (0 : G)) a w y = 0 :=
  Finset.sum_const_zero

theorem tLink1_none {n : ℕ} (c₁ : Charge (WordCurrent.wordSpin ι walker1) G) (a : Axis) (w : ℕ)
    (Φ : TSite n → TSite n → ι → PV) (y₁ y₂ : TSite n) (i : ι) :
    tLink1 (WordCurrent.wordSpin ι walker1) c₁ (fun _ _ => (0 : G)) a w Φ y₁ y₂ i
      = plain1 a w (fun y₁ y₂ => Φ y₁ y₂ i) y₁ y₂ := by
  simp only [tLink1, talong_none, neg_zero, c₁.act_zero]
  rfl

theorem tLink2_none {n : ℕ} (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (a : Axis) (w : ℕ)
    (Φ : TSite n → TSite n → ι → PV) (y₁ y₂ : TSite n) (i : ι) :
    tLink2 (WordCurrent.wordSpin ι walker2) c₂ (fun _ _ => (0 : G)) a w Φ y₁ y₂ i
      = plain2 a w (fun y₁ y₂ => Φ y₁ y₂ i) y₁ y₂ := by
  simp only [tLink2, talong_none, neg_zero, c₂.act_zero]
  rfl

/-- **One step of the frozen encounter is one step of this walk** on the torus of side 3, with no field on the links. -/
theorem frozen_step (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (s : SubStep) (Φ : ι → Encounter.PR → ℂ) :
    torusStep θ κ c₁ c₂ (fun _ _ => 0) s (fun y₁ y₂ w => onSites (Φ w) y₁ y₂)
      = fun y₁ y₂ w => onSites (Encounter.pairStep θ κ (s.axis, s.size) *ᵥ Φ w) y₁ y₂ := by
  funext y₁ y₂ w
  rw [onSites_pairStep]
  unfold torusStep
  rw [tLink2_none]
  have h : (fun y₁ y₂ => tLink1 (WordCurrent.wordSpin ι walker1) c₁ (fun _ _ => (0 : G)) s.axis s.size
      (fun y₁ y₂ w => onSites (Φ w) y₁ y₂) y₁ y₂ w) = plain1 s.axis s.size (onSites (Φ w)) := by
    funext z₁ z₂
    exact tLink1_none c₁ s.axis s.size _ z₁ z₂ w
  rw [h]

/-- A product of matrices, later ones on the left, acts as its factors in time order. -/
theorem prod_reverse_mulVec {m : Type} [Fintype m] [DecidableEq m] {α : Type} (f : α → Matrix m m ℂ) :
    ∀ (l : List α) (Φ : m → ℂ), (l.reverse.map f).prod *ᵥ Φ = l.foldl (fun Φ s => f s *ᵥ Φ) Φ
  | [], Φ => by
    show (1 : Matrix m m ℂ) *ᵥ Φ = Φ
    exact Matrix.one_mulVec Φ
  | s :: l, Φ => by
    rw [List.reverse_cons, List.map_append, List.prod_append, List.map_singleton, List.prod_singleton,
      ← Matrix.mulVec_mulVec, prod_reverse_mulVec f l]
    rfl

theorem frozen_run (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) :
    ∀ (l : List SubStep) (Φ : ι → Encounter.PR → ℂ),
      torusEncounter θ κ c₁ c₂ (fun _ _ => 0) l (fun y₁ y₂ w => onSites (Φ w) y₁ y₂)
        = fun y₁ y₂ w => onSites (l.foldl (fun Φ s => Encounter.pairStep θ κ (s.axis, s.size) *ᵥ Φ) (Φ w)) y₁ y₂
  | [], _ => rfl
  | s :: l, Φ => by
    show torusEncounter θ κ c₁ c₂ (fun _ _ => 0) l
      (torusStep θ κ c₁ c₂ (fun _ _ => 0) s (fun y₁ y₂ w => onSites (Φ w) y₁ y₂)) = _
    rw [frozen_step, frozen_run θ κ c₁ c₂ l]
    simp only [List.foldl_cons]

/-- **THE FROZEN ENCOUNTER'S BEAT IS THIS WALK'S, WITH NO FIELD ON THE LINKS.** The matrix `Encounter.pairBeat θ κ` of
    ENCOUNTER-1's frozen file, on each word's state, is the walk of `torusEncounter` on the torus of side 3 along the
    fifteen hops of `StraightLine.beat`. So `torusEncounter_gauge`, `pairMap_levels`, `torusFlux_commutes_gauss` and
    `torusFlux_wave` at side 3 are statements about the frozen encounter in a field on its own box's links, and
    `twave_gauge` is one about the pair's states there. -/
theorem frozen_beat (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (Φ : ι → Encounter.PR → ℂ) :
    torusEncounter θ κ c₁ c₂ (fun _ _ => 0) beat (fun y₁ y₂ w => onSites (Φ w) y₁ y₂)
      = fun y₁ y₂ w => onSites (Encounter.pairBeat θ κ *ᵥ Φ w) y₁ y₂ := by
  rw [frozen_run]
  funext y₁ y₂ w
  have hops : Encounter.theHops = beat.map (fun s => (s.axis, s.size)) := by decide
  unfold Encounter.pairBeat
  rw [prod_reverse_mulVec, hops, List.foldl_map]

/-- One site of the box is many sites of the grid: three half-cells along an axis bring a site back to its place in
    the box and to another place of the grid. -/
theorem one_cell_two_sites (x : Site) : cell 3 (move 0 3 x) = cell 3 x ∧ move 0 3 x ≠ x := by
  constructor
  · funext a
    fin_cases a
    · show ((x 0 + 3 : ℤ) : ZMod 3) = ((x 0 : ℤ) : ZMod 3)
      push_cast
      rw [show (3 : ZMod 3) = 0 from by decide, add_zero]
    · rfl
    · rfl
  · intro h
    have h0 := congrFun h 0
    simp [move] at h0

/-- **And it is the grid's walk**, on the fields with period 3 along every axis for each walker, the two meeting where
    they share a site of the box. On the grid that is more than sharing a site (`one_cell_two_sites`). -/
theorem frozen_on_grid (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (Φ : ι → Encounter.PR → ℂ) :
    encounterRun (fun x₁ x₂ => decide (cell 3 x₁ = cell 3 x₂)) θ κ c₁ c₂ noLinks beat
        (unrolled fun y₁ y₂ w => onSites (Φ w) y₁ y₂)
      = unrolled fun y₁ y₂ w => onSites (Encounter.pairBeat θ κ *ᵥ Φ w) y₁ y₂ := by
  rw [← frozen_beat θ κ c₁ c₂ Φ, ← unrolled_encounter]
  exact congrArg (fun near => encounterRun near θ κ c₁ c₂ noLinks beat _)
    (funext fun x₁ => funext fun x₂ => decide_eq_decide.mpr (Iff.refl (cell 3 x₁ = cell 3 x₂)))

/- PLANTED FALSE (must fail): the two meeting only where they share a site of the grid.
theorem frozen_on_grid_planted (θ κ : ℝ) (c₁ : Charge (WordCurrent.wordSpin ι walker1) G)
    (c₂ : Charge (WordCurrent.wordSpin ι walker2) G) (Φ : ι → Encounter.PR → ℂ) :
    encounterRun (fun x₁ x₂ => decide (x₁ = x₂)) θ κ c₁ c₂ noLinks beat
        (unrolled fun y₁ y₂ w => onSites (Φ w) y₁ y₂)
      = unrolled fun y₁ y₂ w => onSites (Encounter.pairBeat θ κ *ᵥ Φ w) y₁ y₂ := by
  with_reducible exact frozen_on_grid θ κ c₁ c₂ Φ
-/

end Frozen

end

end CIRISHolon.LinkMeet
