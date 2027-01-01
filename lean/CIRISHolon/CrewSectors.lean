/-
# The sectors of the meeting: word, charge, copy and kind, at every number of walkers

`CrewMeet.lean` writes the rule of a meeting and `LinkCrew.lean` the walkers, their charges and their exchange. The
ruling of 2027-01-01 (`conformance/unify/A9B_RULING_2027-01-01.md`) takes the pairs' reading: a meeting is a read, so
what two walkers do to each other at a site is turn each other's spin and reader bit. This file answers what such a walk
keeps. It decides the question of task A10: a meeting changes no charge and no copy.

`theWalk` is the walk: every hop of a list of sub-steps, each followed by the rule at every place, for walkers with one
table of read angles `ϑ`, one table of strengths `g` and a table of whole-number charges each.

## PROVED

1. THE WORDS ARE KEPT. Every question asked of the walkers' words has the same answer after the walk as before
   (`meeting_keeps`): each walker's word, its charge (`meeting_keeps_charge`), its copy (`meeting_keeps_copy`), the
   crew's charge (`meeting_keeps_total`). The answers' parts are projectors that add up to the whole (`sector_sector`,
   `sector_sum`), and a state that holds one answer holds it (`answer_kept`). At every number of walkers, on the torus
   of every side, in every field on its links, for every table of angles, strengths and charges.
2. WHAT ELSE ON THE WORDS COMMUTES, EXACTLY. An operator on the words alone passes the rule and every walker's hop, in
   every field of real angles, exactly when it joins only words that the rule treats alike and in which every walker has
   one charge (`commutant_iff`; the record's walkers have the forward part it asks for, `record_forward`).
3. THE COPIES AS A LABEL. Where the tables are blind to the copy, the walk of the walkers with copies is the walk of the
   walkers without them, with the copies' own state beside it as it was (`copies_stand_by`), and every operator on the
   copies of any number of walkers commutes with it (`onCopies_commutes`).
4. THE COPIES AS CLASSES OF SITES. On the walk whose hops are multiples of three half-cells each walker's class of sites
   is kept (`class_kept`) and walkers of two classes never meet (`two_classes_never_meet`), in every field on the links.
   With no field, the crew on the finer grid is, coset by coset, the crew of the walk itself (`crew_on_cosets`), and its
   rule is the rule with the coset as a label and a strength only where the cosets agree (`rule_on_cosets`).
5. WHAT COMMUTES THERE, EXACTLY. Where only one copy meets, an operator on the copies commutes with the meetings on the
   grid exactly when it joins only assignments in which the same pairs share a copy (`onCopies_gated_iff`), and then
   with the whole walk (`onCopies_gated_walk`). A permutation of the copies done on all the walkers together is one
   (`relabel_pattern`).
6. THE SAME IN WAVES. Written in the three waves on the classes, a meeting of one class hands the wave number across and
   keeps the pair's total: one third between any two pairs with one total, zero between two totals (`agree_eq`). It is a
   projector (`agreeM_sq`) of rank one on each total (`agreeM_rank`), the matrix of `Locks.rate` at class `0`
   (`agreeM_total`). One walker's own wave number is not kept (`copy_moves`); its class is.
7. THE KINDS. The mean over the exchanges is a projector on each kind (`kindPart_kind`, `kindPart_of_kind`), it commutes
   with the walk (`walk_kindPart`) and with every question that the exchanges do not change (`kindPart_sector`). In the
   signed kind that counts a reader bit of each walker's own, which the walk keeps inside a beat, at most twelve walkers
   of one charge word share a site, four of each of three copies (`most_twelve_on_a_site`). The kind that is kept from
   beat to beat counts no reader bit, and its number is six (`CrewReader.most_six_of_a_charge_word`).
8. THE OPERATOR OF THE SIX-COMPONENT FIELD IS ANOTHER. RCA-GAUGE-CONE-1's encounter carries a walker that is alone from
   copy to copy by `sin (π/96) cos (π/72)` (`six_moves_copy`). The rule does not, so that field's zero at `π/288` is not
   the walk's.

## WHAT THIS DOES NOT GIVE

* The table of strengths: what two copies of one charge word meet at is a number the theorems take as it comes. Item 3
  is for a table blind to the copy, item 5 for one that asks the same copy.
* The classes on the plain beat. Its hops are of one and two half-cells and take the class on (`tcls_moves`). The copies
  there are exact along each axis alone (`AxisCopies.lean`), and its return algebra is RRA-1's.
* The commutant of the whole walk: items 2 and 5 are about operators on the words and on the copies.
* One kernel with this rule, by digest: task A14. A stationary state inside these sectors: task A11.

## RELATIONAL

The thing is the crew with its places and its words. A word is what the links and the readers ask of a walker, and a
meeting asks two walkers for theirs and writes on their spins and reader bits alone. So the word is never what is
written. A copy, as a class of sites, is where a walker stands against the others: two walkers of one class can share a
site, and what the walk keeps of the copies is which walkers can meet.

## CREDIT

The copies as classes of sites: `CopiesAreClasses.lean` and `ForcedThree.lean`, with lattice copies as families in the
staggered fermions of J. Kogut and L. Susskind (1975, 1977). Sectors that a charge cuts a theory into: G.-C. Wick,
A. S. Wightman and E. P. Wigner (1952). The commutant of a set of operators: J. von Neumann (1930). The projector on a
one-dimensional kind as a mean over the group: F. G. Frobenius and I. Schur. A contact at one place hands momentum
across with the total kept, which is the conservation of momentum under a rule that is the same at every place. The
matrix of rank one on three copies: `Locks.rate`, the democratic matrix of H. Harari, H. Haut and J. Weyers (1978).
-/
import Mathlib
import CIRISHolon.CrewMeet
import CIRISHolon.CopiesAreClasses
import CIRISHolon.CrewCPT

namespace CIRISHolon.CrewSectors

open Matrix Complex
open CIRISHolon.StraightLine hiding sg turn
open CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet

noncomputable section

/-! ## 1. What the walk keeps -/

section Kept

variable {κ : Type} [Fintype κ] [DecidableEq κ] {W : Type} [AddCommGroup W] [Module ℂ W] {ι G : Type}
  [AddCommGroup G] {n : ℕ}

/-- A state times a number read off the places and the words. -/
def mark (χ : Places κ n → (κ → ι) → ℂ) (Ψ : Places κ n → (κ → ι) → W) : Places κ n → (κ → ι) → W :=
  fun X w => χ X w • Ψ X w

/-- The number is the same at both ends of every walker's hop of the sub-step `s`. -/
def HopBlind (χ : Places κ n → (κ → ι) → ℂ) (s : SubStep) : Prop :=
  ∀ k X w, χ (Function.update X k (tmove s.axis (-(s.size : ℤ)) (X k))) w = χ X w
    ∧ χ (Function.update X k (tmove s.axis (s.size : ℤ) (X k))) w = χ X w

omit [Fintype κ] in
/-- A number read off the words alone is the same at both ends of every hop. -/
theorem words_hopBlind (f : (κ → ι) → ℂ) (s : SubStep) : HopBlind (fun (_ : Places κ n) w => f w) s :=
  fun _ _ _ => ⟨rfl, rfl⟩

theorem hop_mark (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep) (k : κ)
    (χ : Places κ n → (κ → ι) → ℂ) (hχ : HopBlind χ s) (Ψ : Places κ n → (κ → ι) → W) :
    crewHop (wordCrew S z q) u s.axis s.size k (mark χ Ψ)
      = mark χ (crewHop (wordCrew S z q) u s.axis s.size k Ψ) := by
  funext X w
  show (S.spin k).up s.axis (z _ • χ (Function.update X k (tmove s.axis (-(s.size : ℤ)) (X k))) w • Ψ _ w)
      + (S.spin k).dn s.axis (z _ • χ (Function.update X k (tmove s.axis (s.size : ℤ) (X k))) w • Ψ _ w)
    = χ X w • ((S.spin k).up s.axis (z _ • Ψ _ w) + (S.spin k).dn s.axis (z _ • Ψ _ w))
  rw [(hχ k X w).1, (hχ k X w).2, smul_comm (z _) (χ X w), smul_comm (z _) (χ X w), S.up_smul, S.dn_smul, smul_add]

/-- **WHAT THE HOPS DO NOT CHANGE THE WALK KEEPS**: a number read off the places and the words that is the same at both
    ends of every hop passes the walk, in every field on the links, under every rule that leaves the words as they are
    and passes complex numbers, at every number of walkers. -/
theorem walk_mark (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (K₀ : Places κ n → (κ → ι) → W → W)
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) (ks : List κ) (u : TLinks n G)
    (χ : Places κ n → (κ → ι) → ℂ) :
    ∀ (l : List SubStep), (∀ s ∈ l, HopBlind χ s) → ∀ Ψ : Places κ n → (κ → ι) → W,
      crewWalk (wordCrew S z q) (wordwise K₀) ks u l (mark χ Ψ)
        = mark χ (crewWalk (wordCrew S z q) (wordwise K₀) ks u l Ψ)
  | [], _, _ => rfl
  | s :: l, h, Ψ => by
    have step : crewStep (wordCrew S z q) (wordwise K₀) ks u s (mark χ Ψ)
        = mark χ (crewStep (wordCrew S z q) (wordwise K₀) ks u s Ψ) := by
      show crewRule (wordwise K₀) (ks.foldl (fun Φ k => crewHop (wordCrew S z q) u s.axis s.size k Φ) (mark χ Ψ)) = _
      rw [fold_passes (mark χ) (crewHop (wordCrew S z q) u s.axis s.size)
        (crewHop (wordCrew S z q) u s.axis s.size)
        (fun k Φ => hop_mark S z q u s k χ (h s List.mem_cons_self) Φ)]
      exact funext fun X => funext fun w => hK X w (χ X w) _
    show crewWalk (wordCrew S z q) (wordwise K₀) ks u l
      (crewStep (wordCrew S z q) (wordwise K₀) ks u s (mark χ Ψ)) = _
    rw [step, walk_mark S z q K₀ hK ks u χ l (fun t ht => h t (List.mem_cons_of_mem _ ht))]
    rfl

/-! ### The sectors of a question asked of the words -/

variable {D : Type} [DecidableEq D]

/-- The part of a state where the words answer `d` to the question `f`. -/
def sector (f : (κ → ι) → D) (d : D) (Ψ : Places κ n → (κ → ι) → W) : Places κ n → (κ → ι) → W :=
  fun X w => if f w = d then Ψ X w else 0

omit [Fintype κ] [DecidableEq κ] in
theorem sector_is_mark (f : (κ → ι) → D) (d : D) (Ψ : Places κ n → (κ → ι) → W) :
    sector f d Ψ = mark (fun _ w => if f w = d then 1 else 0) Ψ := by
  funext X w
  show (if f w = d then Ψ X w else 0) = (if f w = d then (1 : ℂ) else 0) • Ψ X w
  split_ifs
  · rw [one_smul]
  · rw [zero_smul]

omit [Fintype κ] [DecidableEq κ] [Module ℂ W] in
/-- Two answers' parts: the part again for one answer, zero for two. -/
theorem sector_sector (f : (κ → ι) → D) (d d' : D) (Ψ : Places κ n → (κ → ι) → W) :
    sector f d (sector f d' Ψ) = if d = d' then sector f d Ψ else 0 := by
  funext X w
  by_cases h : d = d'
  · subst h
    rw [ite_eq_left rfl]
    show (if f w = d then (if f w = d then Ψ X w else 0) else 0) = if f w = d then Ψ X w else 0
    split_ifs <;> rfl
  · rw [ite_eq_right h]
    show (if f w = d then (if f w = d' then Ψ X w else 0) else 0) = (0 : W)
    split_ifs with h1 h2
    · exact absurd (h1.symm.trans h2) h
    · rfl
    · rfl

omit [Fintype κ] [DecidableEq κ] [Module ℂ W] in
/-- The parts of all the answers add up to the state. -/
theorem sector_sum [Fintype D] (f : (κ → ι) → D) (Ψ : Places κ n → (κ → ι) → W) : ∑ d, sector f d Ψ = Ψ := by
  funext X w
  rw [Finset.sum_apply, Finset.sum_apply]
  show ∑ d, (if f w = d then Ψ X w else 0) = Ψ X w
  rw [Finset.sum_ite_eq]
  exact ite_eq_left (Finset.mem_univ _)

/-- **EVERY SECTOR OF THE WORDS IS KEPT**: for every question `f` asked of the words and every answer `d`, the walk of
    the part is the part of the walk. Each walker's word, its copy, its charge, the crew's charge and the number of
    walkers of each word are such questions. -/
theorem walk_sector (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (K₀ : Places κ n → (κ → ι) → W → W)
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (f : (κ → ι) → D) (d : D) (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S z q) (wordwise K₀) ks u l (sector f d Ψ)
      = sector f d (crewWalk (wordCrew S z q) (wordwise K₀) ks u l Ψ) := by
  rw [sector_is_mark, sector_is_mark]
  exact walk_mark S z q K₀ hK ks u _ l (fun s _ => words_hopBlind (fun w => if f w = d then 1 else 0) s) Ψ

/-- A state that holds one answer holds it after the walk: where the words answer anything else the amplitude is zero
    before and after. -/
theorem answer_kept (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (K₀ : Places κ n → (κ → ι) → W → W)
    (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (f : (κ → ι) → D) (d : D) (Ψ : Places κ n → (κ → ι) → W) (h : ∀ X w, f w ≠ d → Ψ X w = 0) (X : Places κ n)
    (w : κ → ι) (hw : f w ≠ d) : crewWalk (wordCrew S z q) (wordwise K₀) ks u l Ψ X w = 0 := by
  have e : sector f d Ψ = Ψ := by
    funext Y v
    show (if f v = d then Ψ Y v else 0) = Ψ Y v
    split_ifs with hv
    · rfl
    · exact (h Y v hv).symm
  have k := walk_sector S z q K₀ hK ks u l f d Ψ
  rw [e] at k
  rw [k]
  exact ite_eq_right hw

end Kept

/-! ## 2. The walk under the ruled rule -/

section Ruled

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- **The walk under the rule of the meeting**: the record's walkers, each read by its own reader bit at its word's
    angle `ϑ`, and two that share a site meeting at the strength `g` of their two words (`CrewMeet.crewRuleOn`). -/
def theWalk (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (ks : List κ) (u : TLinks n G) (l : List SubStep) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    Places κ n → (κ → ι) → (κ → SR) → ℂ :=
  crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks u l Ψ

/-- **A MEETING CHANGES NO WORD**: for every question asked of the words, each walker's word among them, at every number
    of walkers, on the torus of every side, in every field on its links, for every table of read angles, of strengths
    and of whole-number charges. -/
theorem meeting_keeps {D : Type} [DecidableEq D] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) (f : (κ → ι) → D) (d : D)
    (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q ks u l (sector f d Ψ) = sector f d (theWalk C ϑ g z q ks u l Ψ) :=
  walk_sector (recordSpins κ) z q _ (fun X w c v => Matrix.mulVec_smul (crewRuleOn C ϑ g X w) c v) ks u l f d Ψ

/-- **A MEETING CHANGES NO CHARGE**: each walker's charge is what it was, whoever it met. -/
theorem meeting_keeps_charge (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) (d : κ → ℤ)
    (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q ks u l (sector (fun w k => q k (w k)) d Ψ)
      = sector (fun w k => q k (w k)) d (theWalk C ϑ g z q ks u l Ψ) :=
  meeting_keeps C ϑ g z q ks u l _ d Ψ

/-- **THE CREW'S CHARGE IS KEPT**: the sum of the walkers' charges, as an operator, commutes with the walk. -/
theorem meeting_keeps_total (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q ks u l (mark (fun _ w => ((∑ k, q k (w k) : ℤ) : ℂ)) Ψ)
      = mark (fun _ w => ((∑ k, q k (w k) : ℤ) : ℂ)) (theWalk C ϑ g z q ks u l Ψ) :=
  walk_mark (recordSpins κ) z q _ (fun X w c v => Matrix.mulVec_smul (crewRuleOn C ϑ g X w) c v) ks u _ l
    (fun s _ => words_hopBlind (fun w => ((∑ k, q k (w k) : ℤ) : ℂ)) s) Ψ

/-- **A MEETING CHANGES NO COPY**, where a word is a charge word with a copy: each walker's copy is what it was. -/
theorem meeting_keeps_copy {B Γ : Type} [DecidableEq Γ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : B × Γ → ℝ)
    (g : B × Γ → B × Γ → ℝ) (z : AddChar G ℂ) (q : κ → B × Γ → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (d : κ → Γ) (Ψ : Places κ n → (κ → B × Γ) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q ks u l (sector (fun w k => (w k).2) d Ψ)
      = sector (fun w k => (w k).2) d (theWalk C ϑ g z q ks u l Ψ) :=
  meeting_keeps C ϑ g z q ks u l _ d Ψ

end Ruled

/-! ## 3. What an operator on the words has to be to commute -/

section Commutant

variable {κ : Type} [Fintype κ] [DecidableEq κ] {W : Type} [AddCommGroup W] [Module ℂ W] {ι G : Type} [Fintype ι]
  [AddCommGroup G] {n : ℕ}

/-- An operator on the words alone: it leaves every walker's place, spin and reader bit as they are. -/
def onWords (M : Matrix (κ → ι) (κ → ι) ℂ) (Ψ : Places κ n → (κ → ι) → W) : Places κ n → (κ → ι) → W :=
  fun X w => ∑ w', M w w' • Ψ X w'

/-- **AN OPERATOR ON THE WORDS PASSES THE RULE EXACTLY WHEN IT JOINS ONLY WORDS THE RULE TREATS ALIKE**: where its entry
    between two assignments of words is not zero, the rule is the same for both at every places. -/
theorem onWords_rule_iff (K₀ : Places κ n → (κ → ι) → W →ₗ[ℂ] W) (M : Matrix (κ → ι) (κ → ι) ℂ) :
    (∀ Ψ : Places κ n → (κ → ι) → W, onWords M (crewRule (wordwise fun X w v => K₀ X w v) Ψ)
        = crewRule (wordwise fun X w v => K₀ X w v) (onWords M Ψ))
      ↔ ∀ w w', M w w' ≠ 0 → ∀ X, K₀ X w = K₀ X w' := by
  classical
  constructor
  · intro H w w' hM X
    ext v
    have key : ∑ w'', M w w'' • K₀ X w'' (if w'' = w' then v else 0)
        = K₀ X w (∑ w'', M w w'' • if w'' = w' then v else 0) :=
      congrFun (congrFun (H fun _ w'' => if w'' = w' then v else 0) X) w
    rw [Finset.sum_eq_single w' (fun w'' _ h => by rw [ite_eq_right h, map_zero, smul_zero])
        (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl,
      Finset.sum_eq_single w' (fun w'' _ h => by rw [ite_eq_right h, smul_zero])
        (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl, map_smul] at key
    exact (smul_right_injective W hM key).symm
  · intro H Ψ
    funext X w
    show ∑ w', M w w' • K₀ X w' (Ψ X w') = K₀ X w (∑ w', M w w' • Ψ X w')
    rw [map_sum]
    refine Finset.sum_congr rfl fun w' _ => ?_
    by_cases h : M w w' = 0
    · rw [h, zero_smul, zero_smul, map_zero]
    · rw [map_smul, H w w' h X]

/-- It passes a walker's hop, in every field on the links, where it joins only words in which that walker's charge turns
    alike. -/
theorem onWords_hop (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (M : Matrix (κ → ι) (κ → ι) ℂ) (k : κ)
    (hM : ∀ w w', M w w' ≠ 0 → ∀ g : G, z (q k (w k) • g) = z (q k (w' k) • g)) (u : TLinks n G) (a : Axis) (m : ℕ)
    (Ψ : Places κ n → (κ → ι) → W) :
    crewHop (wordCrew S z q) u a m k (onWords M Ψ) = onWords M (crewHop (wordCrew S z q) u a m k Ψ) := by
  funext X w
  show (S.spin k).up a (z (total q w (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k)))))
          • ∑ w', M w w' • Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w')
      + (S.spin k).dn a (z (total q w (Pi.single k (-(talong u a m (X k)))))
          • ∑ w', M w w' • Ψ (Function.update X k (tmove a (m : ℤ) (X k))) w')
    = ∑ w', M w w' • ((S.spin k).up a (z (total q w' (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k)))))
            • Ψ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w')
        + (S.spin k).dn a (z (total q w' (Pi.single k (-(talong u a m (X k)))))
            • Ψ (Function.update X k (tmove a (m : ℤ) (X k))) w'))
  have up : ∀ (F : (κ → ι) → W), (S.spin k).up a (∑ w', F w') = ∑ w', (S.spin k).up a (F w') := fun F =>
    map_sum (AddMonoidHom.mk' ((S.spin k).up a) ((S.spin k).up_add a)) F Finset.univ
  have dn : ∀ (F : (κ → ι) → W), (S.spin k).dn a (∑ w', F w') = ∑ w', (S.spin k).dn a (F w') := fun F =>
    map_sum (AddMonoidHom.mk' ((S.spin k).dn a) ((S.spin k).dn_add a)) F Finset.univ
  rw [Finset.smul_sum, Finset.smul_sum, up, dn, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun w' _ => ?_
  by_cases h : M w w' = 0
  · simp only [h, zero_smul, smul_zero]
    have z1 : (S.spin k).up a 0 = 0 := map_zero (AddMonoidHom.mk' ((S.spin k).up a) ((S.spin k).up_add a))
    have z2 : (S.spin k).dn a 0 = 0 := map_zero (AddMonoidHom.mk' ((S.spin k).dn a) ((S.spin k).dn_add a))
    rw [z1, z2, add_zero]
  · rw [total_single, total_single, total_single, total_single, hM w w' h, hM w w' h, smul_comm (z _) (M w w'),
      smul_comm (z _) (M w w'), S.up_smul, S.dn_smul, smul_add]

/-- **AN OPERATOR ON THE WORDS THAT JOINS ONLY WORDS WITH ONE RULE AND ONE CHARGE FOR EVERY WALKER COMMUTES WITH THE
    WALK**, in every field on the links. -/
theorem onWords_walk (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (K₀ : Places κ n → (κ → ι) → W →ₗ[ℂ] W)
    (M : Matrix (κ → ι) (κ → ι) ℂ)
    (hq : ∀ w w', M w w' ≠ 0 → ∀ k, ∀ g : G, z (q k (w k) • g) = z (q k (w' k) • g))
    (hK : ∀ w w', M w w' ≠ 0 → ∀ X, K₀ X w = K₀ X w') (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S z q) (wordwise fun X w v => K₀ X w v) ks u l (onWords M Ψ)
      = onWords M (crewWalk (wordCrew S z q) (wordwise fun X w v => K₀ X w v) ks u l Ψ) := by
  refine fold_passes (onWords M) (crewStep (wordCrew S z q) (wordwise fun X w v => K₀ X w v) ks u)
    (crewStep (wordCrew S z q) (wordwise fun X w v => K₀ X w v) ks u) (fun s Φ => ?_) l Ψ
  show crewRule (wordwise fun X w v => K₀ X w v)
    (ks.foldl (fun Φ k => crewHop (wordCrew S z q) u s.axis s.size k Φ) (onWords M Φ)) = _
  rw [fold_passes (onWords M) (crewHop (wordCrew S z q) u s.axis s.size) (crewHop (wordCrew S z q) u s.axis s.size)
    (fun k Φ => onWords_hop S z q M k (fun w w' h => hq w w' h k) u s.axis s.size Φ)]
  exact ((onWords_rule_iff K₀ M).mpr hK _).symm

/-- **AND ONLY SUCH AN OPERATOR PASSES THE HOPS**: one that passes walker `k`'s hop by one half-cell along an axis, in
    every field on the links, joins only words in which that walker's charge turns alike, wherever the hop has a
    forward part. -/
theorem charge_of_onWords_hop (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (M : Matrix (κ → ι) (κ → ι) ℂ) (k : κ)
    (a : Axis) (hS : ∃ v, (S.spin k).up a v ≠ 0) (X₀ : Places κ n)
    (H : ∀ (u : TLinks n G) (Ψ : Places κ n → (κ → ι) → W),
      crewHop (wordCrew S z q) u a 1 k (onWords M Ψ) = onWords M (crewHop (wordCrew S z q) u a 1 k Ψ))
    (w w' : κ → ι) (hM : M w w' ≠ 0) (g : G) : z (q k (w k) • g) = z (q k (w' k) • g) := by
  classical
  obtain ⟨v₀, hv₀⟩ := hS
  set v := (S.spin k).up a v₀ with hv
  have up_v : (S.spin k).up a v = v := (S.spin k).up_up a v₀
  have dn_v : (S.spin k).dn a v = 0 := (S.spin k).dn_up a v₀
  have up_c : ∀ c : ℂ, (S.spin k).up a (c • v) = c • v := fun c => by rw [S.up_smul, up_v]
  have dn_c : ∀ c : ℂ, (S.spin k).dn a (c • v) = 0 := fun c => by rw [S.dn_smul, dn_v, smul_zero]
  have al : ∀ y : TSite n, talong (fun _ _ => g : TLinks n G) a 1 y = g := fun y => by
    show ∑ i ∈ Finset.range 1, g = g
    rw [Finset.sum_range_one]
  have key := congrFun (congrFun (H (fun _ _ => g) fun _ w'' => if w'' = w' then v else 0) X₀) w
  have lhs : crewHop (wordCrew S z q) (fun _ _ => g : TLinks n G) a 1 k
      (onWords M fun _ w'' => if w'' = w' then v else 0) X₀ w = (z (q k (w k) • g) * M w w') • v := by
    show (S.spin k).up a (z (total q w (Pi.single k (talong (fun _ _ => g : TLinks n G) a 1 _)))
          • ∑ w'', M w w'' • if w'' = w' then v else 0)
        + (S.spin k).dn a (z (total q w (Pi.single k (-(talong (fun _ _ => g : TLinks n G) a 1 _))))
          • ∑ w'', M w w'' • if w'' = w' then v else 0) = _
    rw [Finset.sum_eq_single w' (fun w'' _ h => by rw [ite_eq_right h, smul_zero])
        (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl, smul_smul, smul_smul, up_c, dn_c, add_zero, al,
      total_single]
  have rhs : onWords M (crewHop (wordCrew S z q) (fun _ _ => g : TLinks n G) a 1 k
      fun _ w'' => if w'' = w' then v else 0) X₀ w = (M w w' * z (q k (w' k) • g)) • v := by
    show ∑ w'', M w w'' • ((S.spin k).up a (z (total q w'' (Pi.single k (talong (fun _ _ => g : TLinks n G) a 1 _)))
          • if w'' = w' then v else 0)
        + (S.spin k).dn a (z (total q w'' (Pi.single k (-(talong (fun _ _ => g : TLinks n G) a 1 _))))
          • if w'' = w' then v else 0)) = _
    have z1 : (S.spin k).up a 0 = 0 := map_zero (AddMonoidHom.mk' ((S.spin k).up a) ((S.spin k).up_add a))
    have z2 : (S.spin k).dn a 0 = 0 := map_zero (AddMonoidHom.mk' ((S.spin k).dn a) ((S.spin k).dn_add a))
    rw [Finset.sum_eq_single w'
        (fun w'' _ h => by rw [ite_eq_right h, smul_zero, smul_zero, z1, z2, add_zero, smul_zero])
        (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl, up_c, dn_c, add_zero, al, total_single, smul_smul]
  rw [lhs, rhs] at key
  have e : z (q k (w k) • g) * M w w' = M w w' * z (q k (w' k) • g) :=
    smul_left_injective ℂ hv₀ key
  exact mul_right_cancel₀ hM (e.trans (mul_comm _ _))

/-- With the phase of a real angle the charges themselves are told apart. -/
theorem phase_tells (a b : ℤ) : (∀ g : ℝ, phaseChar (a • g) = phaseChar (b • g)) ↔ a = b := by
  constructor
  · intro H
    by_contra hab
    have h := H (Real.pi / ((a : ℝ) - b))
    have hne : ((a : ℝ) - b) ≠ 0 := sub_ne_zero.mpr fun h' => hab (by exact_mod_cast h')
    have e : phaseChar (a • (Real.pi / ((a : ℝ) - b)) - b • (Real.pi / ((a : ℝ) - b))) = 1 := by
      rw [AddChar.map_sub_eq_div, h]
      refine div_self ?_
      show Complex.exp _ ≠ 0
      exact Complex.exp_ne_zero _
    have e' : a • (Real.pi / ((a : ℝ) - b)) - b • (Real.pi / ((a : ℝ) - b)) = Real.pi := by
      rw [zsmul_eq_mul, zsmul_eq_mul, ← sub_mul]
      field_simp
    rw [e'] at e
    have e2 : Complex.exp ((Real.pi : ℂ) * Complex.I) = 1 := e
    rw [Complex.exp_pi_mul_I] at e2
    norm_num at e2
  · intro h g
    rw [h]

/-- **THE COMMUTANT ON THE WORDS, EXACTLY**: an operator on the words passes the rule, and every walker's hop by one
    half-cell along every axis in every field of real angles on the links, exactly when it joins only words that the
    rule treats alike at every places and in which every walker has one charge. -/
theorem commutant_iff (S : Spins κ W) (hS : ∀ k, ∃ a v, (S.spin k).up a v ≠ 0) (q : κ → ι → ℤ)
    (K₀ : Places κ n → (κ → ι) → W →ₗ[ℂ] W) (M : Matrix (κ → ι) (κ → ι) ℂ) :
    ((∀ Ψ : Places κ n → (κ → ι) → W, onWords M (crewRule (wordwise fun X w v => K₀ X w v) Ψ)
          = crewRule (wordwise fun X w v => K₀ X w v) (onWords M Ψ))
        ∧ ∀ k a (u : TLinks n ℝ) (Ψ : Places κ n → (κ → ι) → W),
          crewHop (wordCrew S phaseChar q) u a 1 k (onWords M Ψ)
            = onWords M (crewHop (wordCrew S phaseChar q) u a 1 k Ψ))
      ↔ ∀ w w', M w w' ≠ 0 → (∀ X, K₀ X w = K₀ X w') ∧ ∀ k, q k (w k) = q k (w' k) := by
  constructor
  · rintro ⟨hK, hH⟩ w w' hM
    refine ⟨(onWords_rule_iff K₀ M).mp hK w w' hM, fun k => (phase_tells _ _).mp fun g => ?_⟩
    obtain ⟨a, v, hv⟩ := hS k
    exact charge_of_onWords_hop S phaseChar q M k a ⟨v, hv⟩ (fun _ => 0) (fun u Ψ => hH k a u Ψ) w w' hM g
  · intro H
    refine ⟨(onWords_rule_iff K₀ M).mpr fun w w' h => (H w w' h).1, fun k a u Ψ => ?_⟩
    exact onWords_hop S phaseChar q M k (fun w w' h g => by rw [(H w w' h).2 k]) u a 1 Ψ

end Commutant

/-! ### The record's walkers have a forward part on every axis -/

section Forward

variable {κ : Type} [DecidableEq κ]

theorem recordProj_ne (a : Axis) : ∃ p t, recordProj a true p t ≠ 0 := by
  have h : recordProj a true (0, true) (0, true) + recordProj a true (1, true) (1, true) = 1 := by
    show Matrix.blockDiagonal (fun _ : Bool => Encounter.spinProj a true) (0, true) (0, true)
      + Matrix.blockDiagonal (fun _ : Bool => Encounter.spinProj a true) (1, true) (1, true) = 1
    rw [Matrix.blockDiagonal_apply_eq, Matrix.blockDiagonal_apply_eq]
    fin_cases a <;> norm_num [Encounter.spinProj, Encounter.pauli]
  by_contra hn
  push Not at hn
  rw [hn, hn, add_zero] at h
  exact zero_ne_one h

theorem record_forward (k : κ) (a : Axis) : ∃ v, ((recordSpins κ).spin k).up a v ≠ 0 := by
  classical
  obtain ⟨p, t, h⟩ := recordProj_ne a
  set s₀ : κ → SR := fun _ => p with hs
  refine ⟨fun s => if s k = t ∧ ∀ j, j ≠ k → s j = p then 1 else 0, fun hz => h ?_⟩
  have e := congrFun hz s₀
  have e' : ∑ r, recordProj a true (s₀ k) r
      * (if Function.update s₀ k r k = t ∧ ∀ j, j ≠ k → Function.update s₀ k r j = p then (1 : ℂ) else 0) = 0 := e
  rw [Finset.sum_eq_single t] at e'
  · rw [ite_eq_left ⟨Function.update_self _ _ _, fun j hj => by rw [Function.update_of_ne hj]⟩, mul_one] at e'
    exact e'
  · intro r _ hr
    rw [ite_eq_right fun hh => hr (by rw [Function.update_self] at hh; exact hh.1), mul_zero]
  · exact fun hh => absurd (Finset.mem_univ _) hh

end Forward

/-! ## 4. The three copies as a label of the word -/

section Copies

variable {κ : Type} [Fintype κ] [DecidableEq κ] {B Γ G : Type} [AddCommGroup G] {n : ℕ}

/-- The charge words of an assignment of words with copies. -/
def charges (w : κ → B × Γ) : κ → B := fun k => (w k).1

/-- Its copies. -/
def copies (w : κ → B × Γ) : κ → Γ := fun k => (w k).2

/-- A state of the walkers with no copy, and one of their copies alone, side by side. -/
def beside {W : Type} [SMul ℂ W] (ξ : (κ → Γ) → ℂ) (Φ : Places κ n → (κ → B) → W) : Places κ n → (κ → B × Γ) → W :=
  fun X w => ξ (copies w) • Φ X (charges w)

/-- **WHERE THE READ ANGLES, THE STRENGTHS AND THE CHARGES ARE BLIND TO THE COPY THE COPIES STAND BY**: the walk of the
    walkers with copies is the walk of the walkers without them, with the copies' own state beside it as it was. At
    every number of walkers and every meeting of theirs, in every field on the links. -/
theorem copies_stand_by (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : B → ℝ) (g : B → B → ℝ) (z : AddChar G ℂ) (q : κ → B → ℤ)
    (ks : List κ) (u : TLinks n G) (l : List SubStep) (ξ : (κ → Γ) → ℂ) (Φ : Places κ n → (κ → B) → (κ → SR) → ℂ) :
    theWalk C (fun i : B × Γ => ϑ i.1) (fun i j => g i.1 j.1) z (fun k i => q k i.1) ks u l (beside ξ Φ)
      = beside ξ (theWalk C ϑ g z q ks u l Φ) := by
  refine fold_passes (beside ξ) (crewStep (wordCrew (recordSpins κ) z q)
      (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks u)
    (crewStep (wordCrew (recordSpins κ) z fun k (i : B × Γ) => q k i.1)
      (wordwise fun X w v => crewRuleOn C (fun i : B × Γ => ϑ i.1) (fun i j => g i.1 j.1) X w *ᵥ v) ks u)
    (fun s Φ => ?_) l Φ
  have hop : ∀ k (Φ : Places κ n → (κ → B) → (κ → SR) → ℂ),
      crewHop (wordCrew (recordSpins κ) z fun k (i : B × Γ) => q k i.1) u s.axis s.size k (beside ξ Φ)
        = beside ξ (crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ) := by
    intro k Φ
    funext X w
    show ((recordSpins κ).spin k).up s.axis (z _ • ξ (copies w) • Φ _ (charges w))
        + ((recordSpins κ).spin k).dn s.axis (z _ • ξ (copies w) • Φ _ (charges w))
      = ξ (copies w) • (((recordSpins κ).spin k).up s.axis (z _ • Φ _ (charges w))
        + ((recordSpins κ).spin k).dn s.axis (z _ • Φ _ (charges w)))
    rw [smul_comm (z _) (ξ (copies w)), smul_comm (z _) (ξ (copies w)), (recordSpins κ).up_smul,
      (recordSpins κ).dn_smul, smul_add]
    rfl
  show crewRule _ (ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z fun k (i : B × Γ) => q k i.1) u s.axis
    s.size k Φ) (beside ξ Φ)) = _
  rw [fold_passes (beside ξ) (crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size) _ hop]
  funext X w
  exact Matrix.mulVec_smul _ _ _

variable [Fintype B] [Fintype Γ] [DecidableEq B]

/-- An operator on the copies alone, of any number of walkers together: it leaves every charge word as it is. -/
def onCopies (U : Matrix (κ → Γ) (κ → Γ) ℂ) : Matrix (κ → B × Γ) (κ → B × Γ) ℂ :=
  fun w w' => if charges w = charges w' then U (copies w) (copies w') else 0

/-- **AND EVERY OPERATOR ON THE COPIES ALONE COMMUTES WITH THE WALK THERE**: a turn of one walker's three copies, each
    walker's turn its own, and every operator that mixes the copies of several walkers. -/
theorem onCopies_commutes (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : B → ℝ) (g : B → B → ℝ) (z : AddChar G ℂ)
    (q : κ → B → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) (U : Matrix (κ → Γ) (κ → Γ) ℂ)
    (Ψ : Places κ n → (κ → B × Γ) → (κ → SR) → ℂ) :
    theWalk C (fun i : B × Γ => ϑ i.1) (fun i j => g i.1 j.1) z (fun k i => q k i.1) ks u l (onWords (onCopies U) Ψ)
      = onWords (onCopies U)
          (theWalk C (fun i : B × Γ => ϑ i.1) (fun i j => g i.1 j.1) z (fun k i => q k i.1) ks u l Ψ) := by
  have same : ∀ w w' : κ → B × Γ, onCopies U w w' ≠ 0 → charges w = charges w' := fun w w' h => by
    by_contra hc
    exact h (ite_eq_right hc)
  exact onWords_walk (recordSpins κ) z (fun k (i : B × Γ) => q k i.1)
    (fun X w => (crewRuleOn C (fun i : B × Γ => ϑ i.1) (fun i j => g i.1 j.1) X w).mulVecLin) (onCopies U)
    (fun w w' h k a => by rw [show (w k).1 = (w' k).1 from congrFun (same w w' h) k])
    (fun w w' h X => by
      have e : crewRuleOn C (fun i : B × Γ => ϑ i.1) (fun i j => g i.1 j.1) X w
          = crewRuleOn C (fun i : B × Γ => ϑ i.1) (fun i j => g i.1 j.1) X w' := by
        show crewRuleOn C ϑ g X (charges w) = crewRuleOn C ϑ g X (charges w')
        rw [same w w' h]
      rw [e]) ks u l Ψ

end Copies

/-! ## 5. The copies as classes of sites, and who meets -/

section Classes

variable {n : ℕ}

/-- The class of a site of a torus whose side is a multiple of three, and of the grid: the sum of its coordinates mod
    three. -/
def tcls (h : 3 ∣ n) (x : TSite n) : ZMod 3 := ZMod.castHom h (ZMod 3) (x 0 + x 1 + x 2)

/-- On the grid it is the record's class (`KTNoMixing.cls`). -/
theorem tcls_grid (x : StraightLine.Site) : tcls (n := 0) (dvd_zero 3) x = KTNoMixing.cls x := by
  show ZMod.castHom (dvd_zero 3) (ZMod 3) ((x 0 : ZMod 0) + x 1 + x 2) = ((x 0 + x 1 + x 2 : ℤ) : ZMod 3)
  exact map_intCast (ZMod.castHom (dvd_zero 3) (ZMod 3)) (x 0 + x 1 + x 2)

/-- A move by `m` half-cells takes the class `m` places on, along every axis. So the plain beat's hops, of one and two
    half-cells, change it. -/
theorem tcls_moves (h : 3 ∣ n) (a : Axis) (m : ℤ) (x : TSite n) : tcls h (tmove a m x) = tcls h x + (m : ZMod 3) := by
  have e : (tmove a m x) 0 + (tmove a m x) 1 + (tmove a m x) 2 = x 0 + x 1 + x 2 + (m : ZMod n) := by
    fin_cases a <;> simp [tmove] <;> ring
  unfold tcls
  rw [e, map_add, map_intCast]

/-- A move by a multiple of three half-cells keeps the class. -/
theorem tcls_move (h : 3 ∣ n) (a : Axis) {m : ℤ} (hm : (3 : ℤ) ∣ m) (x : TSite n) :
    tcls h (tmove a m x) = tcls h x := by
  rw [tcls_moves, (ZMod.intCast_zmod_eq_zero_iff_dvd m 3).2 hm, add_zero]

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G]

omit [Fintype κ] in
/-- Every walker's class is the same at both ends of a hop by a multiple of three. -/
theorem classes_hopBlind (h : 3 ∣ n) (f : (κ → ZMod 3) → ℂ) (s : SubStep) (hs : 3 ∣ s.size) :
    HopBlind (fun (X : Places κ n) (_ : κ → ι) => f fun k => tcls h (X k)) s := by
  have hp : (3 : ℤ) ∣ (s.size : ℤ) := by exact_mod_cast hs
  have same : ∀ (X : Places κ n) (k : κ) (m : ℤ), (3 : ℤ) ∣ m →
      (fun j => tcls h (Function.update X k (tmove s.axis m (X k)) j)) = fun j => tcls h (X j) := by
    intro X k m hm
    funext j
    by_cases hj : j = k
    · subst hj
      rw [Function.update_self, tcls_move h s.axis hm]
    · rw [Function.update_of_ne hj]
  exact fun k X _ => ⟨congrArg f (same X k _ ((dvd_neg).2 hp)), congrArg f (same X k _ hp)⟩

/-- **WALKERS OF TWO CLASSES NEVER MEET**, on the walk whose hops are multiples of three half-cells, the walk of the
    three copies (`CopiesAreClasses`): a state in which walkers `j` and `k` stand on sites of two classes has them on
    sites of two classes ever after, so at no time on one site. At every number of walkers, in every field on the links,
    under the rule at every strength. -/
theorem two_classes_never_meet (h : 3 ∣ n) (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (hl : ∀ s ∈ l, 3 ∣ s.size) (j k : κ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    (hΨ : ∀ X w, tcls h (X j) = tcls h (X k) → Ψ X w = 0) (X : Places κ n) (w : κ → ι)
    (hX : tcls h (X j) = tcls h (X k)) : theWalk C ϑ g z q ks u l Ψ X w = 0 := by
  set χ : Places κ n → (κ → ι) → ℂ := fun X _ => if tcls h (X j) = tcls h (X k) then 0 else 1 with hχ
  have e : mark χ Ψ = Ψ := by
    funext Y v
    show (if tcls h (Y j) = tcls h (Y k) then (0 : ℂ) else 1) • Ψ Y v = Ψ Y v
    split_ifs with hY
    · rw [hΨ Y v hY, smul_zero]
    · rw [one_smul]
  have key := walk_mark (recordSpins κ) z q (fun X w v => crewRuleOn C ϑ g X w *ᵥ v)
    (fun X w c v => Matrix.mulVec_smul (crewRuleOn C ϑ g X w) c v) ks u χ l
    (fun s hs => classes_hopBlind h (fun c => if c j = c k then 0 else 1) s (hl s hs)) Ψ
  rw [e] at key
  show crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks u l Ψ X w = 0
  rw [key]
  show (if tcls h (X j) = tcls h (X k) then (0 : ℂ) else 1) • _ = (0 : (κ → SR) → ℂ)
  rw [ite_eq_left hX, zero_smul]

/-- **AND EACH WALKER'S CLASS IS KEPT** there, whoever it meets. -/
theorem class_kept (h : 3 ∣ n) (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) (hl : ∀ s ∈ l, 3 ∣ s.size)
    (f : (κ → ZMod 3) → ℂ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q ks u l (mark (fun X _ => f fun k => tcls h (X k)) Ψ)
      = mark (fun X _ => f fun k => tcls h (X k)) (theWalk C ϑ g z q ks u l Ψ) :=
  walk_mark (recordSpins κ) z q _ (fun X w c v => Matrix.mulVec_smul (crewRuleOn C ϑ g X w) c v) ks u _ l
    (fun s hs => classes_hopBlind h f s (hl s hs)) Ψ

end Classes

/-! ### The finer grid, seen coset by coset -/

section Fine

variable {κ : Type} [Fintype κ] [DecidableEq κ] {V G : Type} [AddCommGroup V] [AddCommGroup G]

/-- Each walker on its own coset of the finer grid: walker `k` at `3 Y k + r k`. -/
def seats (r : κ → StraightLine.Site) (Y : Places κ 0) : Places κ 0 :=
  fun k => (CopiesAreClasses.place (r k) (Y k) : StraightLine.Site)

omit [Fintype κ] in
/-- A move on the grid is a move three times as long on the finer one. -/
theorem seats_move (r : κ → StraightLine.Site) (Y : Places κ 0) (k : κ) (a : Axis) (m : ℤ) :
    seats r (Function.update Y k (tmove (n := 0) a m (Y k)))
      = Function.update (seats r Y) k (tmove (n := 0) a (3 * m) (seats r Y k)) := by
  funext j
  by_cases hj : j = k
  · subst hj
    rw [Function.update_self]
    show CopiesAreClasses.place (r j) (Function.update Y j (tmove (n := 0) a m (Y j)) j) = _
    rw [Function.update_self]
    exact ((congrArg (CopiesAreClasses.place (r j)) (side_zero a m (Y j))).trans
      (CopiesAreClasses.place_move (r j) a m (Y j))).trans
      (side_zero a (3 * m) (CopiesAreClasses.place (r j) (Y j))).symm
  · rw [Function.update_of_ne hj]
    show CopiesAreClasses.place (r j) (Function.update Y k (tmove (n := 0) a m (Y k)) j) = _
    rw [Function.update_of_ne hj]
    rfl

omit [Fintype κ] in
/-- The crew's hop on the finer grid, three times as long, is its hop on the grid. -/
theorem hop_seats (C : Crew κ V G) (r : κ → StraightLine.Site) (a : Axis) (m : ℕ) (k : κ) (Ψ : Places κ 0 → V) :
    crewHop C (0 : TLinks 0 G) a (3 * m) k Ψ ∘ seats r = crewHop C (0 : TLinks 0 G) a m k (Ψ ∘ seats r) := by
  have z : ∀ (w : ℕ) (y : TSite 0), talong (0 : TLinks 0 G) a w y = 0 := fun w y => Finset.sum_const_zero
  have c : (((3 * m : ℕ)) : ℤ) = 3 * (m : ℤ) := by push_cast; rfl
  funext Y
  show (C.spin k).up a (C.turn (Pi.single k (talong (0 : TLinks 0 G) a (3 * m) _))
          (Ψ (Function.update (seats r Y) k (tmove (n := 0) a (-((3 * m : ℕ) : ℤ)) (seats r Y k)))))
      + (C.spin k).dn a (C.turn (Pi.single k (-(talong (0 : TLinks 0 G) a (3 * m) _)))
          (Ψ (Function.update (seats r Y) k (tmove (n := 0) a ((3 * m : ℕ) : ℤ) (seats r Y k)))))
    = (C.spin k).up a (C.turn (Pi.single k (talong (0 : TLinks 0 G) a m _))
          (Ψ (seats r (Function.update Y k (tmove (n := 0) a (-(m : ℤ)) (Y k))))))
      + (C.spin k).dn a (C.turn (Pi.single k (-(talong (0 : TLinks 0 G) a m _)))
          (Ψ (seats r (Function.update Y k (tmove (n := 0) a (m : ℤ) (Y k))))))
  rw [z, z, z, z, seats_move, seats_move, c, mul_neg]

omit [Fintype κ] in
/-- **THE CREW ON THE FINER GRID IS, COSET BY COSET, THE CREW ON THE GRID**: with hops three times as long, each walker
    keeps its coset `r k`, and the crew seen there is the crew of the walk itself under the rule at its seats, with no
    field on the links. -/
theorem crew_on_cosets (C : Crew κ V G) (K : Places κ 0 → V → V) (ks : List κ) (r : κ → StraightLine.Site)
    (l : List SubStep) (Ψ : Places κ 0 → V) :
    crewWalk C K ks (0 : TLinks 0 G) (DriveGalois.longHops 3 l) Ψ ∘ seats r
      = crewWalk C (fun Y => K (seats r Y)) ks (0 : TLinks 0 G) l (Ψ ∘ seats r) := by
  have step : ∀ s (Φ : Places κ 0 → V),
      crewStep C (fun Y => K (seats r Y)) ks (0 : TLinks 0 G) s (Φ ∘ seats r)
        = crewStep C K ks (0 : TLinks 0 G) ⟨s.axis, 3 * s.size⟩ Φ ∘ seats r := by
    intro s Φ
    show crewRule _ (ks.foldl (fun Φ k => crewHop C (0 : TLinks 0 G) s.axis s.size k Φ) (Φ ∘ seats r)) = _
    rw [fold_passes (fun Φ : Places κ 0 → V => Φ ∘ seats r) (crewHop C (0 : TLinks 0 G) s.axis (3 * s.size))
      (crewHop C (0 : TLinks 0 G) s.axis s.size) (fun k Φ => (hop_seats C r s.axis s.size k Φ).symm)]
    rfl
  have e : crewWalk C K ks (0 : TLinks 0 G) (DriveGalois.longHops 3 l) Ψ
      = l.foldl (fun Φ s => crewStep C K ks (0 : TLinks 0 G) ⟨s.axis, 3 * s.size⟩ Φ) Ψ := by
    show (l.map fun s => (⟨s.axis, 3 * s.size⟩ : SubStep)).foldl _ Ψ = _
    rw [List.foldl_map]
  rw [e]
  exact (fold_passes (fun Φ : Places κ 0 → V => Φ ∘ seats r)
    (fun (s : SubStep) Φ => crewStep C K ks (0 : TLinks 0 G) ⟨s.axis, 3 * s.size⟩ Φ)
    (crewStep C (fun Y => K (seats r Y)) ks (0 : TLinks 0 G)) step l Ψ).symm

omit [Fintype κ] [DecidableEq κ] in
/-- Two walkers on the finer grid share a site where they share the coset and the site of the grid. -/
theorem same_seat_iff (r : κ → StraightLine.Site) (hr : ∀ k b, r k b % 3 = r k b) (Y : Places κ 0) (j k : κ) :
    seats r Y j = seats r Y k ↔ Y j = Y k ∧ r j = r k := by
  constructor
  · intro h
    have h1 := CopiesAreClasses.eq_of_place (hr j) (show CopiesAreClasses.place (r j) (Y j) = seats r Y k from h)
    have h2 := CopiesAreClasses.eq_of_place (hr k) (show CopiesAreClasses.place (r k) (Y k) = seats r Y k from rfl)
    exact ⟨h1.2.trans h2.2.symm, h1.1.trans h2.1.symm⟩
  · rintro ⟨h1, h2⟩
    show CopiesAreClasses.place (r j) (Y j) = CopiesAreClasses.place (r k) (Y k)
    rw [h1, h2]

variable {ι : Type}

/-- **THERE THE COPY IS A LABEL AND ONLY WALKERS OF ONE COPY MEET**: the rule at the seats is the rule of the words with
    the coset beside each, with the strength of a pair's two words where the cosets agree and none where they do
    not. -/
theorem rule_on_cosets (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (r : κ → StraightLine.Site)
    (hr : ∀ k b, r k b % 3 = r k b) (Y : Places κ 0) (w : κ → ι) :
    crewRuleOn C ϑ g (seats r Y) w
      = crewRuleOn C (fun i : ι × StraightLine.Site => ϑ i.1) (fun i j => if i.2 = j.2 then g i.1 j.1 else 0) Y
          (fun k => (w k, r k)) := by
  unfold crewRuleOn crewMeetOn
  refine congrArg (_ * spec C ·) (funext fun ε => congrArg turn ?_)
  unfold e2
  refine congrArg (· / 2) (Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_)
  by_cases hjk : j = k
  · rw [ite_eq_right (fun h => h.1 hjk), ite_eq_right (fun h => h.1 hjk)]
  · by_cases hY : Y j = Y k
    · by_cases h : r j = r k
      · rw [ite_eq_left ⟨hjk, (same_seat_iff r hr Y j k).mpr ⟨hY, h⟩⟩, ite_eq_left ⟨hjk, hY⟩]
        show _ = (if r j = r k then g (w j) (w k) else 0) * _
        rw [ite_eq_left h]
      · rw [ite_eq_right (fun h' => h ((same_seat_iff r hr Y j k).mp h'.2).2), ite_eq_left ⟨hjk, hY⟩]
        show _ = (if r j = r k then g (w j) (w k) else 0) * _
        rw [ite_eq_right h, zero_mul]
    · rw [ite_eq_right (fun h' => hY ((same_seat_iff r hr Y j k).mp h'.2).1), ite_eq_right (fun h => hY h.2)]

end Fine

/-! ## 6. What a meeting does to the copies, where only one class meets -/

section Across

open CIRISHolon.Locks (omega)

/-- Whether two walkers' classes agree, between copies `a`, `b` before and `a'`, `b'` after: copy `a` is the wave
    `ω^(a c) / √3` on the three classes, and `conj ω = ω²` (`PlaceMove.star_omega`). -/
def agree (a' b' a b : Fin 3) : ℂ :=
  (1 / 9) * ∑ c : Fin 3, ∑ c' : Fin 3, omega ^ (2 * a'.val * c.val) * omega ^ (2 * b'.val * c'.val)
    * (if c = c' then 1 else 0) * (omega ^ (a.val * c.val) * omega ^ (b.val * c'.val))

/-- **A MEETING OF ONE CLASS HANDS THE COPY ACROSS, AND THE PAIR'S TOTAL IS KEPT**: between any two pairs of copies with
    one total the entry is one third, and between two totals it is zero. -/
theorem agree_eq (a' b' a b : Fin 3) : agree a' b' a b = if a' + b' = a + b then 1 / 3 else 0 := by
  have inner : ∀ c : Fin 3, (∑ c' : Fin 3, omega ^ (2 * a'.val * c.val) * omega ^ (2 * b'.val * c'.val)
      * (if c = c' then 1 else 0) * (omega ^ (a.val * c.val) * omega ^ (b.val * c'.val)))
      = omega ^ ((2 * a'.val + 2 * b'.val + a.val + b.val) * c.val) := by
    intro c
    rw [Finset.sum_eq_single c (fun c' _ h => by rw [ite_eq_right (Ne.symm h), mul_zero, zero_mul])
      (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl, mul_one, ← pow_add, ← pow_add, ← pow_add]
    congr 1
    ring
  have tot : ∀ a' b' a b : Fin 3, 3 ∣ 2 * a'.val + 2 * b'.val + a.val + b.val ↔ a' + b' = a + b := by decide
  unfold agree
  simp only [inner]
  split_ifs with h
  · have h1 := (PlaceMove.omega_pow_eq_one_iff _).2 ((tot a' b' a b).2 h)
    simp only [pow_mul, h1, one_pow, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul, mul_one]
    norm_num
  · rw [PlaceMove.class_sum_zero _ fun h' => h ((tot a' b' a b).1 h'), mul_zero]

/-- The same as a matrix on the pairs of copies. -/
def agreeM : Matrix (Fin 3 × Fin 3) (Fin 3 × Fin 3) ℂ := fun p p' => agree p.1 p.2 p'.1 p'.2

/-- **IT IS A PROJECTOR** … -/
theorem agreeM_sq : agreeM * agreeM = agreeM := by
  ext ⟨a', b'⟩ ⟨a, b⟩
  simp only [Matrix.mul_apply, agreeM, agree_eq, Fintype.sum_prod_type, Fin.sum_univ_three]
  fin_cases a' <;> fin_cases b' <;> fin_cases a <;> fin_cases b <;> norm_num [Fin.ext_iff, Fin.val_add]

/-- … **ON ONE OF THE THREE PAIRS OF EACH TOTAL**: on the three pairs of copies with the total `t` every entry is one
    third, the matrix of `Locks.rate` at the class `0`. So of the three combinations with one total the meeting turns
    one and leaves two as they are. -/
theorem agreeM_total (t : Fin 3) : (Matrix.of fun a' a : Fin 3 => agreeM (a', t - a') (a, t - a)) = Locks.rate 1 0 := by
  ext a' a
  show agree a' (t - a') a (t - a) = 1 / 3 * omega ^ (0 * a'.val) * omega ^ (2 * 0 * a.val)
  rw [agree_eq, ite_eq_left ((by decide : ∀ t a' a : Fin 3, a' + (t - a') = a + (t - a)) t a' a)]
  norm_num

/-- So it has rank one there. -/
theorem agreeM_rank (t : Fin 3) : (Matrix.of fun a' a : Fin 3 => agreeM (a', t - a') (a, t - a)).rank = 1 := by
  rw [agreeM_total]
  exact Locks.rate_rank_one 1 one_ne_zero 0

/-- **ONE WALKER'S OWN COPY IS NOT KEPT**: two walkers of copy `0` leave as copies `1` and `2` at one third. -/
theorem copy_moves : agreeM (1, 2) (0, 0) = 1 / 3 := by
  show agree 1 2 0 0 = 1 / 3
  rw [agree_eq, ite_eq_left (by decide)]

end Across

/-! ## 7. The commutant on the copies, where only one copy meets -/

section Gated

variable {κ : Type} [Fintype κ] [DecidableEq κ] {B Γ : Type} [DecidableEq Γ]

/-- The strength of two words where their copies agree, and none where they do not: the strength of the walk of the
    three copies (`rule_on_cosets`). -/
def gated (g : B → B → ℝ) : B × Γ → B × Γ → ℝ := fun i j => if i.2 = j.2 then g i.1 j.1 else 0

/-- Two assignments of copies with one pattern: the same pairs of walkers share a copy in both. -/
def SamePattern (c c' : κ → Γ) : Prop := ∀ j k, c j = c k ↔ c' j = c' k

/-- The pair's meeting is nothing exactly at whole turns of its strength. -/
theorem pairM_one_iff (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (κ₀ : ℝ) (j k : κ) :
    pairM C κ₀ j k = 1 ↔ Real.cos κ₀ = 1 := by
  have hL : lineR C * lineR C = 1 := by
    unfold lineR
    rw [← Matrix.blockDiagonal_mul]
    simp only [hC]
    exact Matrix.blockDiagonal_one
  have hT : tens (pairFam C j k) * tens (pairFam C j k) = 1 := by
    rw [tens_mul]
    refine (congrArg tens (funext fun i => ?_)).trans tens_one
    unfold pairFam
    split_ifs
    · exact hL
    · exact Matrix.one_mul 1
  constructor
  · intro h
    have e : ((Real.cos κ₀ : ℂ) - 1) • (1 : Matrix (κ → SR) (κ → SR) ℂ)
        = (I * (Real.sin κ₀ : ℂ)) • tens (pairFam C j k) := by
      unfold pairM at h
      rw [sub_smul, one_smul]
      linear_combination (norm := abel) h
    have sq := congrArg (fun M => M * M) e
    simp only [Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, hT, smul_smul] at sq
    have ent := congrFun (congrFun sq fun _ => (0, true)) fun _ => (0, true)
    simp only [Matrix.smul_apply, Matrix.one_apply_eq, smul_eq_mul, mul_one] at ent
    have hI : (I * (Real.sin κ₀ : ℂ)) * (I * (Real.sin κ₀ : ℂ)) = -((Real.sin κ₀ : ℂ) * (Real.sin κ₀ : ℂ)) := by
      linear_combination ((Real.sin κ₀ : ℂ) * (Real.sin κ₀ : ℂ)) * Complex.I_mul_I
    rw [hI] at ent
    have r : (Real.cos κ₀ - 1) * (Real.cos κ₀ - 1) = -(Real.sin κ₀ * Real.sin κ₀) := by exact_mod_cast ent
    nlinarith [Real.sin_sq_add_cos_sq κ₀]
  · intro h
    have hs : Real.sin κ₀ = 0 := by nlinarith [Real.sin_sq_add_cos_sq κ₀]
    unfold pairM
    rw [h, hs]
    simp

/-- On the grid any two walkers can share a site with all the others apart. -/
theorem lonely_pair (j k : κ) (hjk : j ≠ k) :
    ∃ X : Places κ 0, ∀ a b, a ≠ b → (X a = X b ↔ (a = j ∧ b = k) ∨ (a = k ∧ b = j)) := by
  set e := Fintype.equivFin κ
  refine ⟨fun a _ => if a = k then (((e j).val : ℤ)) else (((e a).val : ℤ)), fun a b hab => ?_⟩
  have inj : ∀ x y : κ, (((e x).val : ℤ)) = ((e y).val : ℤ) ↔ x = y := fun x y =>
    ⟨fun h => e.injective (Fin.ext (by exact_mod_cast h)), fun h => by rw [h]⟩
  have red : ((fun _ => if a = k then (((e j).val : ℤ)) else ((e a).val : ℤ)) : Axis → ℤ)
      = (fun _ => if b = k then (((e j).val : ℤ)) else ((e b).val : ℤ))
      ↔ (if a = k then (((e j).val : ℤ)) else ((e a).val : ℤ))
        = if b = k then (((e j).val : ℤ)) else ((e b).val : ℤ) :=
    ⟨fun h => congrFun h 0, fun h => funext fun _ => h⟩
  refine Iff.trans red ?_
  by_cases ha : a = k
  · have hb : b ≠ k := fun h => hab (ha.trans h.symm)
    rw [ite_eq_left ha, ite_eq_right hb, inj]
    constructor
    · exact fun h => Or.inr ⟨ha, h.symm⟩
    · rintro (⟨h, _⟩ | ⟨_, h⟩)
      · exact absurd (h.symm.trans ha) hjk
      · exact h.symm
  · rw [ite_eq_right ha]
    by_cases hb : b = k
    · rw [ite_eq_left hb, inj]
      constructor
      · exact fun h => Or.inl ⟨h, hb⟩
      · rintro (⟨h, _⟩ | ⟨h, _⟩)
        · exact h
        · exact absurd h ha
    · rw [ite_eq_right hb, inj]
      constructor
      · exact fun h => absurd h hab
      · rintro (⟨_, h⟩ | ⟨h, _⟩)
        · exact absurd h hb
        · exact absurd h ha

/-- The rule asks the copies for their pattern alone. -/
theorem gated_same (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : B → ℝ) (g : B → B → ℝ) {τ : Type} [DecidableEq τ] (X : κ → τ)
    (w w' : κ → B × Γ) (hb : charges w = charges w') (hp : SamePattern (copies w) (copies w')) :
    crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w = crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w' := by
  have hb' : ∀ k, (w k).1 = (w' k).1 := fun k => congrFun hb k
  have hg : (fun j k => gated g (w j) (w k)) = fun j k => gated g (w' j) (w' k) := by
    funext j k
    unfold gated
    rw [hb' j, hb' k]
    exact if_congr (hp j k) rfl rfl
  unfold crewRuleOn
  rw [hg]
  simp only [hb']

/-- **AND IT TELLS EVERY TWO PATTERNS APART**, on the grid, where no pair's strength is a whole turn. -/
theorem gated_tells (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : B → ℝ) (g : B → B → ℝ)
    (hg : ∀ b b', Real.cos ((g b b' + g b' b) / 2) ≠ 1) (w w' : κ → B × Γ) (hb : charges w = charges w')
    (h : ∀ X : Places κ 0, crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w
      = crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w') : SamePattern (copies w) (copies w') := by
  have hb' : ∀ k, (w k).1 = (w' k).1 := fun k => congrFun hb k
  have inv : tens (fun k => readR C (-ϑ (w k).1)) * tens (fun k => readR C (ϑ (w k).1))
      = (1 : Matrix (κ → SR) (κ → SR) ℂ) := by
    rw [tens_mul]
    exact (congrArg tens (funext fun k => CrewCPT.readR_neg_mul C hC (ϑ (w k).1))).trans tens_one
  have meet : ∀ X : Places κ 0, crewMeetOn C (fun j k => gated g (w j) (w k)) X
      = crewMeetOn C (fun j k => gated g (w' j) (w' k)) X := by
    intro X
    have e := h X
    unfold crewRuleOn at e
    simp only [← hb'] at e
    have e' := congrArg (fun M => tens (fun k => readR C (-ϑ (w k).1)) * M) e
    simp only [← Matrix.mul_assoc, inv, Matrix.one_mul] at e'
    exact e'
  intro j k
  by_cases hjk : j = k
  · subst hjk
    exact ⟨fun _ => rfl, fun _ => rfl⟩
  obtain ⟨X, hX⟩ := lonely_pair j k hjk
  have e := meet X
  rw [crewMeet_one_pair C _ X hjk hX, crewMeet_one_pair C _ X hjk hX] at e
  have like : ∀ v : κ → B × Γ, copies v j = copies v k →
      (gated g (v j) (v k) + gated g (v k) (v j)) / 2 = (g (v j).1 (v k).1 + g (v k).1 (v j).1) / 2 := by
    intro v hv
    have hv' : (v j).2 = (v k).2 := hv
    unfold gated
    rw [ite_eq_left hv', ite_eq_left hv'.symm]
  have unlike : ∀ v : κ → B × Γ, copies v j ≠ copies v k → (gated g (v j) (v k) + gated g (v k) (v j)) / 2 = 0 := by
    intro v hv
    have hv' : (v j).2 ≠ (v k).2 := hv
    unfold gated
    rw [ite_eq_right hv', ite_eq_right hv'.symm, add_zero, zero_div]
  have none : pairM C 0 j k = 1 := (pairM_one_iff C hC 0 j k).mpr Real.cos_zero
  constructor
  · intro h1
    by_contra h2
    rw [like w h1, unlike w' h2, none] at e
    exact hg _ _ ((pairM_one_iff C hC _ j k).mp e)
  · intro h2
    by_contra h1
    rw [like w' h2, unlike w h1, none] at e
    exact hg _ _ ((pairM_one_iff C hC _ j k).mp e.symm)

variable [Fintype B] [Fintype Γ] [DecidableEq B]

/-- **THE COMMUTANT ON THE COPIES, WHERE ONLY ONE COPY MEETS, IS THE OPERATORS THAT KEEP THE PATTERN**: an operator on
    the copies of any number of walkers commutes with the meetings on the grid exactly when it joins only assignments in
    which the same pairs share a copy. Every permutation of the three copies done on all the walkers together is one,
    and every phase of each copy; a turn that mixes one walker's copies against another's is none. -/
theorem onCopies_gated_iff [Nonempty B] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : B → ℝ) (g : B → B → ℝ)
    (hg : ∀ b b', Real.cos ((g b b' + g b' b) / 2) ≠ 1) (U : Matrix (κ → Γ) (κ → Γ) ℂ) :
    (∀ Ψ : Places κ 0 → (κ → B × Γ) → (κ → SR) → ℂ,
        onWords (onCopies U) (crewRule (wordwise fun X w v =>
            crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w *ᵥ v) Ψ)
          = crewRule (wordwise fun X w v => crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w *ᵥ v)
              (onWords (onCopies U) Ψ))
      ↔ ∀ c c', U c c' ≠ 0 → SamePattern c c' := by
  have key := onWords_rule_iff (fun (X : Places κ 0) w =>
    (crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w).mulVecLin) (onCopies U)
  refine Iff.trans key ?_
  constructor
  · intro H c c' hU
    obtain ⟨b⟩ := ‹Nonempty B›
    have hw : onCopies U (fun k => (b, c k)) (fun k => (b, c' k)) ≠ 0 := by
      unfold onCopies
      rw [ite_eq_left (show charges (fun k => (b, c k)) = charges fun k => (b, c' k) from rfl)]
      exact hU
    exact gated_tells C hC ϑ g hg (fun k => (b, c k)) (fun k => (b, c' k)) rfl
      fun X => Matrix.mulVec_injective (congrArg DFunLike.coe (H _ _ hw X))
  · intro H w w' hw X
    have hb : charges w = charges w' := by
      by_contra hc
      exact hw (ite_eq_right hc)
    have hU : U (copies w) (copies w') ≠ 0 := by
      unfold onCopies at hw
      rwa [ite_eq_left hb] at hw
    show (crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w).mulVecLin = _
    rw [gated_same C ϑ g X w w' hb (H _ _ hU)]

/-- And so with the whole walk there, on the torus of every side and in every field on its links: a hop does not ask the
    copy. -/
theorem onCopies_gated_walk {G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : B → ℝ)
    (g : B → B → ℝ) (z : AddChar G ℂ) (q : κ → B → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (U : Matrix (κ → Γ) (κ → Γ) ℂ) (hU : ∀ c c', U c c' ≠ 0 → SamePattern c c')
    (Ψ : Places κ n → (κ → B × Γ) → (κ → SR) → ℂ) :
    theWalk C (fun i : B × Γ => ϑ i.1) (gated g) z (fun k i => q k i.1) ks u l (onWords (onCopies U) Ψ)
      = onWords (onCopies U) (theWalk C (fun i : B × Γ => ϑ i.1) (gated g) z (fun k i => q k i.1) ks u l Ψ) := by
  have same : ∀ w w' : κ → B × Γ, onCopies U w w' ≠ 0 →
      charges w = charges w' ∧ SamePattern (copies w) (copies w') := by
    intro w w' hw
    have hb : charges w = charges w' := by
      by_contra hc
      exact hw (ite_eq_right hc)
    refine ⟨hb, hU _ _ ?_⟩
    unfold onCopies at hw
    rwa [ite_eq_left hb] at hw
  exact onWords_walk (recordSpins κ) z (fun k (i : B × Γ) => q k i.1)
    (fun X w => (crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w).mulVecLin) (onCopies U)
    (fun w w' h k a => by rw [show (w k).1 = (w' k).1 from congrFun (same w w' h).1 k])
    (fun w w' h X => by
      show (crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w).mulVecLin = _
      rw [gated_same C ϑ g X w w' (same w w' h).1 (same w w' h).2]) ks u l Ψ

omit [Fintype κ] [DecidableEq κ] [DecidableEq Γ] [Fintype Γ] in
/-- Every permutation of the copies, done on all the walkers together, keeps the pattern. -/
theorem relabel_pattern (σ : Equiv.Perm Γ) (c : κ → Γ) : SamePattern (fun k => σ (c k)) c :=
  fun _ _ => σ.injective.eq_iff

end Gated

/-! ## 8. The kinds -/

section Kinds

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ}

omit [Fintype κ] [DecidableEq κ] in
/-- Two exchanges done one after the other are their product. -/
theorem exchange_mul {W : Type} [AddCommGroup W] [Module ℂ W] {S : Spins κ W} (P : Alike S) (π π' : Equiv.Perm κ)
    (Ψ : Places κ n → (κ → ι) → W) : exchange P (π * π') Ψ = exchange P π (exchange P π' Ψ) :=
  funext fun X => funext fun w => P.swap_mul π π' (Ψ (X ∘ (π * π')) (w ∘ (π * π')))

omit [Fintype κ] [DecidableEq κ] in
theorem exchange_one {W : Type} [AddCommGroup W] [Module ℂ W] {S : Spins κ W} (P : Alike S)
    (Ψ : Places κ n → (κ → ι) → W) : exchange P 1 Ψ = Ψ :=
  funext fun X => funext fun w => P.swap_one (Ψ X w)

omit [Fintype κ] [DecidableEq κ] in
theorem exchange_add {W : Type} [AddCommGroup W] [Module ℂ W] {S : Spins κ W} (P : Alike S) (π : Equiv.Perm κ)
    (Ψ Φ : Places κ n → (κ → ι) → W) : exchange P π (Ψ + Φ) = exchange P π Ψ + exchange P π Φ :=
  funext fun X => funext fun w => P.swap_add π (Ψ (X ∘ π) (w ∘ π)) (Φ (X ∘ π) (w ∘ π))

/-- The walk of a sum is the sum of the walks. -/
theorem theWalk_add (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (ks : List κ) (u : TLinks n G) :
    ∀ (l : List SubStep) (Ψ Φ : Places κ n → (κ → ι) → (κ → SR) → ℂ),
      theWalk C ϑ g z q ks u l (Ψ + Φ) = theWalk C ϑ g z q ks u l Ψ + theWalk C ϑ g z q ks u l Φ
  | [], _, _ => rfl
  | s :: l, Ψ, Φ => by
    have hop : ∀ k (Ψ Φ : Places κ n → (κ → ι) → (κ → SR) → ℂ),
        crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k (Ψ + Φ)
          = crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Ψ
            + crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ := by
      intro k Ψ Φ
      funext X w
      show ((recordSpins κ).spin k).up s.axis (z _ • (Ψ _ w + Φ _ w))
          + ((recordSpins κ).spin k).dn s.axis (z _ • (Ψ _ w + Φ _ w)) = (_ + _) + (_ + _)
      rw [smul_add, smul_add, ((recordSpins κ).spin k).up_add, ((recordSpins κ).spin k).dn_add, add_add_add_comm]
      rfl
    have hops : ∀ (ks : List κ) (Ψ Φ : Places κ n → (κ → ι) → (κ → SR) → ℂ),
        ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ) (Ψ + Φ)
          = ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ) Ψ
            + ks.foldl (fun Φ k => crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k Φ) Φ := by
      intro ks
      induction ks with
      | nil => exact fun _ _ => rfl
      | cons k ks ih =>
        intro Ψ Φ
        show ks.foldl _ (crewHop (wordCrew (recordSpins κ) z q) u s.axis s.size k (Ψ + Φ)) = _
        rw [hop, ih]
        rfl
    have step : crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks u s (Ψ + Φ)
        = crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks u s Ψ
          + crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks u s Φ := by
      show crewRule _ (ks.foldl _ (Ψ + Φ)) = _
      rw [hops]
      exact funext fun X => funext fun w => Matrix.mulVec_add _ _ _
    show theWalk C ϑ g z q ks u l (crewStep _ _ ks u s (Ψ + Φ)) = _
    rw [step, theWalk_add C ϑ g z q ks u l]
    rfl

/-- The walk of a number times a state. -/
theorem theWalk_smul (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (ks : List κ) (u : TLinks n G) (l : List SubStep) (c : ℂ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q ks u l (c • Ψ) = c • theWalk C ϑ g z q ks u l Ψ :=
  walk_mark (recordSpins κ) z q _ (fun X w c v => Matrix.mulVec_smul (crewRuleOn C ϑ g X w) c v) ks u (fun _ _ => c) l
    (fun _ _ _ _ _ => ⟨rfl, rfl⟩) Ψ

/-- **The part of a state of one kind**: the mean over the exchanges, each with the kind's number. -/
def kindPart (ε : Equiv.Perm κ →* ℂ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    Places κ n → (κ → ι) → (κ → SR) → ℂ :=
  (Fintype.card (Equiv.Perm κ) : ℂ)⁻¹ • ∑ π, ε π⁻¹ • exchange (recordAlike κ) π Ψ

/-- It is of the kind … -/
theorem kindPart_kind (ε : Equiv.Perm κ →* ℂ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    OfKind (recordAlike κ) ε (kindPart ε Ψ) := by
  intro σ
  have sum : ∀ F : Equiv.Perm κ → Places κ n → (κ → ι) → (κ → SR) → ℂ,
      exchange (recordAlike κ) σ (∑ π, F π) = ∑ π, exchange (recordAlike κ) σ (F π) := fun F =>
    map_sum (AddMonoidHom.mk' (exchange (recordAlike κ) σ) (exchange_add (recordAlike κ) σ)) F Finset.univ
  unfold kindPart
  rw [exchange_smul, sum, smul_comm (ε σ)]
  refine congrArg _ ?_
  rw [Finset.smul_sum, ← Equiv.sum_comp (Equiv.mulLeft σ) fun π => ε σ • ε π⁻¹ • exchange (recordAlike κ) π Ψ]
  refine Finset.sum_congr rfl fun π _ => ?_
  show exchange (recordAlike κ) σ (ε π⁻¹ • exchange (recordAlike κ) π Ψ)
    = ε σ • ε (σ * π)⁻¹ • exchange (recordAlike κ) (σ * π) Ψ
  have e : ε π⁻¹ = ε σ * ε (σ * π)⁻¹ := by
    rw [_root_.mul_inv_rev, map_mul, mul_left_comm, ← map_mul, mul_inv_cancel, map_one, mul_one]
  rw [exchange_smul, ← exchange_mul, smul_smul, ← e]

/-- … and a state of the kind is its own part: a projector on the kind. -/
theorem kindPart_of_kind (ε : Equiv.Perm κ →* ℂ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ)
    (h : OfKind (recordAlike κ) ε Ψ) : kindPart ε Ψ = Ψ := by
  have e : ∀ π : Equiv.Perm κ, ε π⁻¹ • exchange (recordAlike κ) π Ψ = Ψ := fun π => by
    rw [h π, smul_smul, ← map_mul, inv_mul_cancel, map_one, one_smul]
  unfold kindPart
  simp only [e, Finset.sum_const, Finset.card_univ]
  rw [← Nat.cast_smul_eq_nsmul ℂ, smul_smul, inv_mul_cancel₀ (Nat.cast_ne_zero.mpr Fintype.card_ne_zero), one_smul]

/-- **THE WALK KEEPS EVERY KIND**: the walk of a state's part of a kind is that part of its walk, for walkers with one
    table of charges, all of them hopping at every sub-step, under the rule, in every field on the links. -/
theorem walk_kindPart (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (u : TLinks n G) (l : List SubStep) (ε : Equiv.Perm κ →* ℂ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z (fun _ => q) (everyone κ) u l (kindPart ε Ψ)
      = kindPart ε (theWalk C ϑ g z (fun _ => q) (everyone κ) u l Ψ) := by
  have sum : ∀ F : Equiv.Perm κ → Places κ n → (κ → ι) → (κ → SR) → ℂ,
      theWalk C ϑ g z (fun _ => q) (everyone κ) u l (∑ π, F π)
        = ∑ π, theWalk C ϑ g z (fun _ => q) (everyone κ) u l (F π) := fun F =>
    map_sum (AddMonoidHom.mk' (theWalk C ϑ g z (fun _ => q) (everyone κ) u l)
      (theWalk_add C ϑ g z (fun _ => q) (everyone κ) u l)) F Finset.univ
  unfold kindPart
  rw [theWalk_smul, sum]
  refine congrArg _ (Finset.sum_congr rfl fun π _ => ?_)
  rw [theWalk_smul]
  exact congrArg _ (exchange_walk (recordAlike κ) z q π _ (crewRule_alike C ϑ g π) u l Ψ).symm

/-- A question that the exchanges do not change cuts a kind into kinds: the crew's charge and the number of walkers of
    each word are such questions. -/
theorem kindPart_sector {D : Type} [DecidableEq D] (ε : Equiv.Perm κ →* ℂ) (f : (κ → ι) → D)
    (hf : ∀ (π : Equiv.Perm κ) w, f (w ∘ π) = f w) (d : D) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    kindPart ε (sector f d Ψ) = sector f d (kindPart ε Ψ) := by
  have e : ∀ π : Equiv.Perm κ, exchange (recordAlike κ) π (sector f d Ψ)
      = sector f d (exchange (recordAlike κ) π Ψ) := by
    intro π
    funext X w
    show (recordAlike κ).swap π (if f (w ∘ π) = d then Ψ (X ∘ π) (w ∘ π) else 0)
      = if f w = d then (recordAlike κ).swap π (Ψ (X ∘ π) (w ∘ π)) else 0
    rw [hf]
    split_ifs
    · rfl
    · exact map_zero (AddMonoidHom.mk' ((recordAlike κ).swap π) ((recordAlike κ).swap_add π))
  unfold kindPart
  simp only [e]
  funext X w
  by_cases h : f w = d
  · simp [sector, h, Finset.sum_apply]
  · simp [sector, h, Finset.sum_apply]

/-- The signed kind, as a product rule. -/
def signed (κ : Type) [Fintype κ] [DecidableEq κ] : Equiv.Perm κ →* ℂ :=
  (Int.castRingHom ℂ).toMonoidHom.comp ((Units.coeHom ℤ).comp Equiv.Perm.sign)

/-- **AT MOST TWELVE OF ONE CHARGE WORD ON A SITE, WITH THREE COPIES**, in the signed kind, with a reader bit of each
    walker's own: four of each copy. -/
theorem most_twelve_on_a_site {B : Type} (Ψ : Places κ n → (κ → B × Fin 3) → (κ → SR) → ℂ)
    (hΨ : OfKind (recordAlike κ) (signed κ) Ψ) (T : Finset κ) (hT : 12 < T.card) (X : Places κ n)
    (w : κ → B × Fin 3) (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k) (hw : ∀ j ∈ T, ∀ k ∈ T, (w j).1 = (w k).1) :
    Ψ X w = 0 := by
  have hc : (Finset.univ : Finset (Fin 3)).card * 4 < T.card := by
    rw [Finset.card_univ, Fintype.card_fin]
    exact hT
  obtain ⟨c, _, hc'⟩ := Finset.exists_lt_card_fiber_of_mul_lt_card_of_maps_to
    (f := fun k => (w k).2) (fun k _ => Finset.mem_univ _) hc
  refine most_four_on_a_site Ψ (fun π => hΨ π) (T.filter fun k => (w k).2 = c) hc' X w ?_ ?_
  · exact fun j hj k hk => hX j (Finset.mem_filter.mp hj).1 k (Finset.mem_filter.mp hk).1
  · exact fun j hj k hk => Prod.ext (hw j (Finset.mem_filter.mp hj).1 k (Finset.mem_filter.mp hk).1)
      ((Finset.mem_filter.mp hj).2.trans (Finset.mem_filter.mp hk).2.symm)

end Kinds

/-! ## 9. The operator of the six-component field is another -/

section Six

/-- One layer of RCA-GAUGE-CONE-1's encounter on a walker's copy and spin: the real turn by `α` that joins spin up of
    copy `c` to spin down of copy `c + m`. -/
def sixLayer (α : ℝ) (m : Fin 3) : Matrix (Fin 3 × Fin 2) (Fin 3 × Fin 2) ℂ := fun p p' =>
  if p = p' then (Real.cos α : ℂ)
  else if p.2 = 0 ∧ p'.2 = 1 ∧ p'.1 = p.1 + m then -(Real.sin α : ℂ)
  else if p.2 = 1 ∧ p'.2 = 0 ∧ p.1 = p'.1 + m then (Real.sin α : ℂ) else 0

/-- Its encounter: the straight layer at `-1/3` of `π/24`, then the layer crossed by one copy at a quarter of it. -/
def sixEncounter : Matrix (Fin 3 × Fin 2) (Fin 3 × Fin 2) ℂ :=
  sixLayer (Real.pi / 24 * (1 / 4)) 1 * sixLayer (Real.pi / 24 * (-1 / 3)) 0

/-- **THAT ENCOUNTER CARRIES A WALKER THAT IS ALONE FROM COPY TO COPY**, by `sin (π/96) cos (π/72)`, which is not zero:
    the crew's rule does no such thing (`meeting_keeps_copy`, at one walker as at any number). So the zero that the
    six-component field has at `π/288` is that operator's and not the walk's. -/
theorem six_moves_copy : sixEncounter (0, 0) (1, 1) = -((Real.sin (Real.pi / 96) * Real.cos (Real.pi / 72) : ℝ) : ℂ)
    ∧ sixEncounter (0, 0) (1, 1) ≠ 0 := by
  have h1 : Real.pi / 24 * (1 / 4) = Real.pi / 96 := by ring
  have h2 : Real.pi / 24 * (-1 / 3) = -(Real.pi / 72) := by ring
  have e : sixEncounter (0, 0) (1, 1) = -((Real.sin (Real.pi / 96) * Real.cos (Real.pi / 72) : ℝ) : ℂ) := by
    unfold sixEncounter
    rw [h1, h2, Matrix.mul_apply, Fintype.sum_prod_type]
    simp only [Fin.sum_univ_three, Fin.sum_univ_two, sixLayer]
    simp [Real.cos_neg]
  refine ⟨e, ?_⟩
  rw [e, neg_ne_zero]
  have hp := Real.pi_pos
  have s : 0 < Real.sin (Real.pi / 96) := Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith)
  have c : 0 < Real.cos (Real.pi / 72) := Real.cos_pos_of_mem_Ioo ⟨by linarith, by linarith⟩
  exact_mod_cast (mul_pos s c).ne'

end Six

/-! ## 10. Planted false forms -/

/- PLANTED FALSE (must fail): a hop by two half-cells that keeps the class of sites.
theorem tcls_move_planted {n : ℕ} (h : 3 ∣ n) (a : Axis) (x : TSite n) : tcls h (tmove a 2 x) = tcls h x :=
  tcls_move h a (by decide) x
-/

/- PLANTED FALSE (must fail): every operator on the words passes the rule.
theorem onWords_rule_planted {κ W ι : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup W] [Module ℂ W] [Fintype ι]
    {n : ℕ} (K₀ : Places κ n → (κ → ι) → W →ₗ[ℂ] W) (M : Matrix (κ → ι) (κ → ι) ℂ)
    (Ψ : Places κ n → (κ → ι) → W) : onWords M (crewRule (wordwise fun X w v => K₀ X w v) Ψ)
      = crewRule (wordwise fun X w v => K₀ X w v) (onWords M Ψ) :=
  (onWords_rule_iff K₀ M).mpr (fun _ _ _ _ => rfl) Ψ
-/

/- PLANTED FALSE (must fail): every operator on the copies commutes with the meetings where only one copy meets.
theorem onCopies_planted {κ B Γ : Type} [Fintype κ] [DecidableEq κ] [Fintype B] [Fintype Γ] [DecidableEq B]
    [DecidableEq Γ] [Nonempty B] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : B → ℝ) (g : B → B → ℝ)
    (hg : ∀ b b', Real.cos ((g b b' + g b' b) / 2) ≠ 1) (U : Matrix (κ → Γ) (κ → Γ) ℂ)
    (Ψ : Places κ 0 → (κ → B × Γ) → (κ → SR) → ℂ) :
    onWords (onCopies U) (crewRule (wordwise fun X w v =>
        crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w *ᵥ v) Ψ)
      = crewRule (wordwise fun X w v => crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated g) X w *ᵥ v)
          (onWords (onCopies U) Ψ) :=
  (onCopies_gated_iff C hC ϑ g hg U).mpr (fun _ _ _ _ _ => Iff.rfl) Ψ
-/

/- PLANTED FALSE (must fail): the rule tells two patterns apart where the strength is zero.
theorem gated_tells_planted {κ B Γ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq Γ] (C : Matrix (Fin 2) (Fin 2) ℂ)
    (hC : C * C = 1) (ϑ : B → ℝ) (w w' : κ → B × Γ) (hb : charges w = charges w')
    (h : ∀ X : Places κ 0, crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated fun _ _ => 0) X w
      = crewRuleOn C (fun i : B × Γ => ϑ i.1) (gated fun _ _ => 0) X w') : SamePattern (copies w) (copies w') :=
  gated_tells C hC ϑ (fun _ _ => 0) (fun _ _ => by simp) w w' hb h
-/

/- PLANTED FALSE (must fail): a meeting that hands a wave number across and changes the total.
theorem agree_planted : agree 1 1 0 0 = 1 / 3 := by
  rw [agree_eq, ite_eq_left (by decide)]
-/

/- PLANTED FALSE (must fail): a meeting that keeps each walker's own wave number.
theorem copy_moves_planted : agreeM (1, 2) (0, 0) = 0 := by
  show agree 1 2 0 0 = 0
  rw [agree_eq, ite_eq_right (by decide)]
-/

/- PLANTED FALSE (must fail): the kinds kept where each walker has a table of charges of its own.
theorem walk_kindPart_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G)
    (l : List SubStep) (ε : Equiv.Perm κ →* ℂ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q (everyone κ) u l (kindPart ε Ψ) = kindPart ε (theWalk C ϑ g z q (everyone κ) u l Ψ) :=
  walk_kindPart C ϑ g z q u l ε Ψ
-/

/- PLANTED FALSE (must fail): at most nine of one charge word on a site, three of each copy.
theorem most_nine_planted {κ B : Type} [Fintype κ] [DecidableEq κ] {n : ℕ}
    (Ψ : Places κ n → (κ → B × Fin 3) → (κ → SR) → ℂ) (hΨ : OfKind (recordAlike κ) (signed κ) Ψ) (T : Finset κ)
    (hT : 9 < T.card) (X : Places κ n) (w : κ → B × Fin 3) (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k)
    (hw : ∀ j ∈ T, ∀ k ∈ T, (w j).1 = (w k).1) : Ψ X w = 0 :=
  most_twelve_on_a_site Ψ hΨ T hT X w hX hw
-/

/- PLANTED FALSE (must fail): the six-component encounter leaves a lone walker's copy as it is.
theorem six_moves_copy_planted : sixEncounter (0, 0) (1, 1) = 0 := by
  rw [six_moves_copy.1]
  norm_num
-/

end

end CIRISHolon.CrewSectors
