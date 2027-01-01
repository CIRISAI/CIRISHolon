/-
# Walkers that are alike share one reader

`CrewMeet.lean` gives the walk's rule at every number of walkers, with a reader bit for each. At the end of a beat the
readers are read off and the next beat starts with fresh ones, as on HAND-9's carrier. This file takes walkers of one
kind, of the exchange's sign or of no sign, and finds which starts of the readers leave them of that kind.

## PROVED

1. TURNING READERS OVER PASSES THE WALK. Any of the reader bits turned over before the walk is the same as turned over
   after it, at every number of walkers (`walk_over`).
2. READERS AS ONE KEEP THE KIND. The readers are as one when their start knows the bits only through whether an odd or
   an even number of them is up (`AsOne`). Then a state of the walkers' places, words and spins of any kind leaves, at
   every reading of the readers, a state of the same kind (`as_one_keeps`): at every number of walkers, on the torus of
   every side, in every field on its links, for every table of angles, strengths and charges, and along every list of
   hops. A start that is a mixture keeps the kind when every state in it is as one.
3. TWO WALKERS KEEP IT ONLY SO. On every box of even side with no field on its links, over the beat's fifteen hops, two
   walkers of one word keep their kind if and only if their readers start as one (`two_alike_iff_as_one`), at every
   strength of a meeting. On colour's line at `π/60` it is `record_two_as_one`.
4. WHICH STARTS THESE ARE. A fresh reader of each walker's own is not as one, at two walkers and more
   (`fresh_not_as_one`). A walker alone has every reader as one (`lone_as_one`), so the walk of one is as it was.
5. THE READERS IN MARKS. Each walker's reader has two marks that its read keeps. With the readers in marks the crew's
   walk is a walk with no reader in it, where each spin turns one way or the other at every read (`walk_inMarks`).
   A start as one is a sum of two, every reader in the one mark and every reader in the other (`as_one_two_marks`): one
   reader between them. What the walk leaves of the walkers, the readers read off, is then the mean of two walks with no
   reader, one for each way to turn (`as_one_mean`).
6. ONE READER FOR EACH WORD KEEPS THE KIND TOO (`by_word_keeps`). It is a table of angles in which each word's angle has
   its mark's sign (`marks_by_word`).
7. THE COUNTS OF THE KIND THAT IS KEPT. It counts place, word and spin, and no reader bit: in the signed kind at most
   two walkers of one word share a site (`most_two_of_a_word`), and at most six of one charge word with three copies
   (`most_six_of_a_charge_word`).

## WHAT THIS DOES NOT GIVE

* Whether walkers of two different words share a reader. One for all of them and one for each word both keep the kind.
* 3 at three walkers and more, on a box of odd side, or in a field.
* That the walk's walkers of one word are of one kind. It is the hypothesis `KindOf` here.

## RELATIONAL

The thing is two walkers of one word and what reads them. A reader of its own that is then read off tells one from the
other, and what has been told apart is no longer of a kind. One reader between them knows only the two together.

## CREDIT

The read and its reader: HAND-9 (`conformance/unify/HAND9_STAKE.md`), and ENCOUNTER-1 for a reader bit of each walker's
own. The kind and its exchange: `LinkCrew.lean`. That nothing which treats particles alike takes them out of their kind:
A. M. L. Messiah and O. W. Greenberg (1964). One bath between several parts against a bath for each: G. M. Palma,
K.-A. Suominen and A. K. Ekert (1996), P. Zanardi and M. Rasetti (1997). A part read off as a sum over its readings:
K. Kraus (1971).
-/
import Mathlib
import CIRISHolon.CrewBeat
import CIRISHolon.CrewSectors
import CIRISHolon.ThreeAtSite

namespace CIRISHolon.CrewReader

open Matrix Complex
open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet
open CIRISHolon.CrewBeat CIRISHolon.CrewSectors

noncomputable section

/-! ## 1. Readers turned over -/

/-- A walker's own state with its reader bit turned over where `c` is true. -/
def turnBit (c : Bool) (p : SR) : SR := (p.1, xor c p.2)

theorem bit_twice (c : Bool) (p : SR) : turnBit c (turnBit c p) = p := by
  obtain ⟨i, b⟩ := p
  cases c <;> cases b <;> rfl

/-- The same as an exchange of a walker's own states. -/
def bitEquiv (c : Bool) : SR ≃ SR := ⟨turnBit c, turnBit c, bit_twice c, bit_twice c⟩

/-- A matrix on a walker's own state that is the same with its reader bit turned over before and after. -/
def Blind (M : Matrix SR SR ℂ) : Prop := ∀ c p q, M (turnBit c p) (turnBit c q) = M p q

theorem blind_block (H : Matrix (Fin 2) (Fin 2) ℂ) : Blind (Matrix.blockDiagonal fun _ : Bool => H) := by
  rintro c ⟨i, b⟩ ⟨j, b'⟩
  cases c <;> cases b <;> cases b' <;> simp [turnBit, Matrix.blockDiagonal_apply]

theorem blind_projOn (C : Matrix (Fin 2) (Fin 2) ℂ) (b : Bool) : Blind (projOn C b) := blind_block (half C b)

theorem blind_flipR (C : Matrix (Fin 2) (Fin 2) ℂ) : Blind (flipR C) := by
  rintro c ⟨i, b⟩ ⟨j, b'⟩
  cases c <;> cases b <;> cases b' <;> simp [turnBit, flipR]

theorem blind_readR (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : Blind (readR C θ) := by
  intro c p q
  have h1 : (1 : Matrix SR SR ℂ) (turnBit c p) (turnBit c q) = (1 : Matrix SR SR ℂ) p q := by
    rw [Matrix.one_apply, Matrix.one_apply]
    exact if_congr (bitEquiv c).apply_eq_iff_eq rfl rfl
  simp only [readR, Matrix.sub_apply, Matrix.smul_apply, blind_flipR C c p q, h1]

section Crew

variable {κ : Type}

/-- Every walker's reader bit turned over where `b` is true. -/
def overAll (b : κ → Bool) (s : κ → SR) : κ → SR := fun k => turnBit (b k) (s k)

theorem overAll_overAll (b : κ → Bool) (s : κ → SR) : overAll b (overAll b s) = s :=
  funext fun k => bit_twice (b k) (s k)

/-- The same as an exchange of the crew's states. -/
def overAllEquiv (b : κ → Bool) : (κ → SR) ≃ (κ → SR) :=
  ⟨overAll b, overAll b, overAll_overAll b, overAll_overAll b⟩

variable [Fintype κ]

theorem tens_over (M : κ → Matrix SR SR ℂ) (hM : ∀ k, Blind (M k)) (b : κ → Bool) (s t : κ → SR) :
    tens M (overAll b s) (overAll b t) = tens M s t :=
  Finset.prod_congr rfl fun k _ => hM k (b k) (s k) (t k)

variable [DecidableEq κ]

theorem spec_over (C : Matrix (Fin 2) (Fin 2) ℂ) (f : (κ → Bool) → ℂ) (b : κ → Bool) (s t : κ → SR) :
    spec C f (overAll b s) (overAll b t) = spec C f s t := by
  simp only [spec, Matrix.sum_apply, Matrix.smul_apply]
  exact Finset.sum_congr rfl fun ε _ => by rw [tens_over _ (fun k => blind_projOn C (ε k))]

/-- **THE RULE IS THE SAME WITH ANY OF THE READERS TURNED OVER** before and after: at every number of walkers, every
    table of angles and of strengths. -/
theorem rule_over {τ ι : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ)
    (w : κ → ι) (b : κ → Bool) (s t : κ → SR) :
    crewRuleOn C ϑ g X w (overAll b s) (overAll b t) = crewRuleOn C ϑ g X w s t := by
  unfold crewRuleOn crewMeetOn
  rw [Matrix.mul_apply, Matrix.mul_apply, ← Equiv.sum_comp (overAllEquiv b)]
  refine Finset.sum_congr rfl fun r _ => ?_
  show tens _ (overAll b s) (overAll b r) * spec _ _ (overAll b r) (overAll b t) = _
  rw [tens_over _ (fun k => blind_readR C _), spec_over]

theorem rule_mulVec_over {τ ι : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (X : κ → τ) (w : κ → ι) (b : κ → Bool) (v : (κ → SR) → ℂ) :
    (crewRuleOn C ϑ g X w *ᵥ fun s => v (overAll b s)) = fun s => (crewRuleOn C ϑ g X w *ᵥ v) (overAll b s) := by
  funext s
  show ∑ t, crewRuleOn C ϑ g X w s t * v (overAll b t) = ∑ t, crewRuleOn C ϑ g X w (overAll b s) t * v t
  rw [← Equiv.sum_comp (overAllEquiv b) fun t => crewRuleOn C ϑ g X w (overAll b s) t * v t]
  refine Finset.sum_congr rfl fun t _ => ?_
  show _ = crewRuleOn C ϑ g X w (overAll b s) (overAll b t) * v (overAll b t)
  rw [rule_over]

omit [Fintype κ] in
theorem own_over (k : κ) (M : Matrix SR SR ℂ) (hM : Blind M) (b : κ → Bool) (v : (κ → SR) → ℂ) :
    own k M (fun s => v (overAll b s)) = fun s => own k M v (overAll b s) := by
  funext s
  show ∑ t, M (s k) t * v (overAll b (Function.update s k t))
    = ∑ t, M (turnBit (b k) (s k)) t * v (Function.update (overAll b s) k t)
  rw [← Equiv.sum_comp (bitEquiv (b k)) fun t => M (turnBit (b k) (s k)) t * v (Function.update (overAll b s) k t)]
  refine Finset.sum_congr rfl fun t _ => ?_
  show _ = M (turnBit (b k) (s k)) (turnBit (b k) t) * v (Function.update (overAll b s) k (turnBit (b k) t))
  rw [hM]
  congr 2
  funext j
  by_cases hj : j = k
  · subst hj
    rw [Function.update_self]
    show turnBit (b j) (Function.update s j t j) = _
    rw [Function.update_self]
  · rw [Function.update_of_ne hj]
    show turnBit (b j) (Function.update s k t j) = turnBit (b j) (s j)
    rw [Function.update_of_ne hj]

end Crew

/-! ## 2. A map of the value that the walk passes -/

section Map

variable {κ : Type} [Fintype κ] [DecidableEq κ] {W W' : Type} [AddCommGroup W] [Module ℂ W] [AddCommGroup W']
  [Module ℂ W'] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- A linear map of the value that takes each walker's two hop parts to the other's and one rule to the other takes the
    one walk to the other. -/
theorem walk_map (S : Spins κ W) (S' : Spins κ W') (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (K₀ : Places κ n → (κ → ι) → W → W) (K₀' : Places κ n → (κ → ι) → W' → W') (J : W → W')
    (hadd : ∀ v v', J (v + v') = J v + J v') (hsmul : ∀ (c : ℂ) v, J (c • v) = c • J v)
    (hup : ∀ k a v, (S'.spin k).up a (J v) = J ((S.spin k).up a v))
    (hdn : ∀ k a v, (S'.spin k).dn a (J v) = J ((S.spin k).dn a v))
    (hK : ∀ X w v, K₀' X w (J v) = J (K₀ X w v)) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (Ψ : Places κ n → (κ → ι) → W) :
    crewWalk (wordCrew S' z q) (wordwise K₀') ks u l (fun X w => J (Ψ X w))
      = fun X w => J (crewWalk (wordCrew S z q) (wordwise K₀) ks u l Ψ X w) := by
  have hop : ∀ a m k (Φ : Places κ n → (κ → ι) → W),
      crewHop (wordCrew S' z q) u a m k (fun X w => J (Φ X w))
        = fun X w => J (crewHop (wordCrew S z q) u a m k Φ X w) := by
    intro a m k Φ
    funext X w
    show (S'.spin k).up a (z _ • J (Φ _ w)) + (S'.spin k).dn a (z _ • J (Φ _ w))
      = J ((S.spin k).up a (z _ • Φ _ w) + (S.spin k).dn a (z _ • Φ _ w))
    rw [← hsmul, ← hsmul, hup, hdn, hadd]
  refine fold_passes (fun (Φ : Places κ n → (κ → ι) → W) X w => J (Φ X w))
    (crewStep (wordCrew S z q) (wordwise K₀) ks u) _ (fun s Φ => ?_) l Ψ
  show crewRule _ (ks.foldl (fun Φ k => crewHop (wordCrew S' z q) u s.axis s.size k Φ) fun X w => J (Φ X w)) = _
  rw [fold_passes (fun (Φ : Places κ n → (κ → ι) → W) X w => J (Φ X w))
    (fun k Φ => crewHop (wordCrew S z q) u s.axis s.size k Φ)
    (fun k Φ => crewHop (wordCrew S' z q) u s.axis s.size k Φ) (fun k Φ => hop _ _ k Φ)]
  exact funext fun X => funext fun w => hK X w _

end Map

/-! ## 3. Readers as one -/

section AsOne

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- Whether the number of reader bits that are up is odd. -/
def parity (r : κ → Bool) : ZMod 2 := ∑ k, if r k then 1 else 0

/-- **The readers are as one** when their start knows their bits only through whether an odd or an even number of them
    is up: turning any two over together leaves it as it is. -/
def AsOne (R : (κ → Bool) → ℂ) : Prop := ∀ r r', parity r = parity r' → R r = R r'

omit [DecidableEq κ] in
theorem parity_xor (b r : κ → Bool) : parity (fun k => xor (b k) (r k)) = parity b + parity r := by
  unfold parity
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun k _ => ?_
  show (if xor (b k) (r k) then (1 : ZMod 2) else 0) = (if b k then 1 else 0) + if r k then 1 else 0
  generalize b k = x
  generalize r k = y
  revert x y
  decide

omit [DecidableEq κ] in
theorem parity_moved (π : Equiv.Perm κ) (r : κ → Bool) : parity (r ∘ π) = parity r :=
  Equiv.sum_comp π fun k => if r k then (1 : ZMod 2) else 0

/-- A crew with its places, words and spins in the state `Φ` and its readers in the state `R`. -/
def withReaders (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (R : (κ → Bool) → ℂ) :
    Places κ n → (κ → ι) → (κ → SR) → ℂ :=
  fun X w s => Φ X w (fun k => (s k).1) * R fun k => (s k).2

/-- **What is left of a state when the readers are read off** at the bits `r`: the places, words and spins. The crew
    without its readers is the sum of these over the bits. -/
def left (r : κ → Bool) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  fun X w σ => Ψ X w fun k => (σ k, r k)

/-- **A state of the places, words and spins is of a kind** when every exchange of the walkers brings the kind's
    number. -/
def KindOf (ε : Equiv.Perm κ → ℂ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Prop :=
  ∀ (π : Equiv.Perm κ) X w σ, Φ (X ∘ π) (w ∘ π) (σ ∘ π) = ε π * Φ X w σ

/-- **TURNING ANY OF THE READERS OVER PASSES THE WALK**, at every number of walkers, in every field on the links. -/
theorem walk_over (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (ks : List κ) (u : TLinks n G) (l : List SubStep) (b : κ → Bool) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q ks u l (fun X w s => Ψ X w (overAll b s))
      = fun X w s => theWalk C ϑ g z q ks u l Ψ X w (overAll b s) :=
  walk_map (recordSpins κ) (recordSpins κ) z q _ _ (fun v s => v (overAll b s)) (fun _ _ => rfl) (fun _ _ => rfl)
    (fun k a v => own_over k (recordProj a true) (blind_block (Encounter.spinProj a true)) b v)
    (fun k a v => own_over k (recordProj a false) (blind_block (Encounter.spinProj a false)) b v)
    (fun X w v => rule_mulVec_over C ϑ g X w b v) ks u l Ψ

omit [DecidableEq κ] in
theorem withReaders_over (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (R : (κ → Bool) → ℂ) (hR : AsOne R)
    (b : κ → Bool) (hb : parity b = 0) :
    (fun X w s => withReaders Φ R X w (overAll b s)) = withReaders Φ R := by
  funext X w s
  show Φ X w (fun k => (s k).1) * R (fun k => xor (b k) (s k).2) = Φ X w (fun k => (s k).1) * R fun k => (s k).2
  rw [hR _ (fun k => (s k).2) (by rw [parity_xor, hb, zero_add])]

/-- **READERS AS ONE KEEP THE KIND**, at every number of walkers that are alike: a state of their places, words and
    spins of any kind, with the readers as one, leaves at every reading of the readers a state of the same kind. On the
    torus of every side, in every field on its links, for every table of angles, of strengths and of whole-number
    charges, and along every list of hops. -/
theorem as_one_keeps (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (u : TLinks n G) (l : List SubStep) (ε : Equiv.Perm κ → ℂ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)
    (hΦ : KindOf ε Φ) (R : (κ → Bool) → ℂ) (hR : AsOne R) (r : κ → Bool) :
    KindOf ε (left r (theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders Φ R))) := by
  have h1 : OfKind (recordAlike κ) ε (withReaders Φ R) := by
    intro π
    funext X w s
    show Φ (X ∘ π) (w ∘ π) ((fun k => (s k).1) ∘ π) * R ((fun k => (s k).2) ∘ π)
      = ε π * (Φ X w (fun k => (s k).1) * R fun k => (s k).2)
    rw [hΦ, hR _ _ (parity_moved π _), mul_assoc]
  have h2 := crew_kind_kept C ϑ g z q ε u l _ h1
  intro π X w σ
  have hb : parity (fun k => xor (r k) (r (π k))) = 0 := by
    have e : parity (fun k => xor (r k) (r (π k))) = parity r + parity r := by
      rw [parity_xor]
      exact congrArg _ (parity_moved π r)
    rw [e]
    exact CharTwo.add_self_eq_zero _
  have h3 := walk_over C ϑ g z (fun _ => q) (everyone κ) u l (fun k => xor (r k) (r (π k))) (withReaders Φ R)
  rw [withReaders_over Φ R hR _ hb] at h3
  have h4 := congrFun (congrFun (congrFun h3 (X ∘ π)) (w ∘ π)) fun k => (σ (π k), r k)
  have e5 : overAll (fun k => xor (r k) (r (π k))) (fun k => (σ (π k), r k)) = (fun k => (σ k, r k)) ∘ π := by
    funext k
    show (σ (π k), xor (xor (r k) (r (π k))) (r k)) = (σ (π k), r (π k))
    cases r k <;> cases r (π k) <;> rfl
  rw [e5] at h4
  exact h4.trans (congrFun (congrFun (congrFun (h2 π) X) w) fun k => (σ k, r k))

end AsOne

/-! ## 4. Walkers that never meet: each spread evenly over one half of an even box -/

section Halves

/-- Which half of an even box a site is in: whether its place along the first axis is even or odd. -/
def halfOf {n : ℕ} (hn : 2 ∣ n) (y : TSite n) : ZMod 2 := ZMod.castHom hn (ZMod 2) (y 0)

/-- How many halves a hop along `a` by `m` crosses, counted in twos. -/
def cross (a : Axis) (m : ℕ) : ZMod 2 := if a = 0 then (m : ZMod 2) else 0

theorem halfOf_tmove {n : ℕ} (hn : 2 ∣ n) (a : Axis) (m : ℤ) (y : TSite n) :
    halfOf hn (tmove a m y) = halfOf hn y + if a = 0 then (m : ZMod 2) else 0 := by
  unfold halfOf tmove
  rw [Pi.add_apply, map_add]
  congr 1
  by_cases ha : a = 0
  · subst ha
    rw [Pi.single_eq_same, map_intCast, ite_eq_left rfl]
  · rw [Pi.single_eq_of_ne (Ne.symm ha), map_zero, ite_eq_right ha]

theorem halfOf_ahead {n : ℕ} (hn : 2 ∣ n) (a : Axis) (m : ℕ) (y : TSite n) :
    halfOf hn (tmove a (m : ℤ) y) = halfOf hn y + cross a m := by
  rw [halfOf_tmove, Int.cast_natCast]
  rfl

theorem halfOf_back {n : ℕ} (hn : 2 ∣ n) (a : Axis) (m : ℕ) (y : TSite n) :
    halfOf hn (tmove a (-(m : ℤ)) y) = halfOf hn y + cross a m := by
  rw [halfOf_tmove, Int.cast_neg, Int.cast_natCast, ZMod.neg_eq_self_mod_two]
  rfl

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- A crew's state that asks of each walker's place only which half it is in. -/
def byHalves {V : Type} (hn : 2 ∣ n) (F : (κ → ZMod 2) → V) : Places κ n → V := fun X => F fun k => halfOf hn (X k)

omit [Fintype κ] in
/-- One walker's hop moves it from half to half and turns nothing. -/
theorem byHalves_hop {V : Type} [AddCommGroup V] (hn : 2 ∣ n) (C : Crew κ V G) (a : Axis) (m : ℕ) (k : κ)
    (F : (κ → ZMod 2) → V) :
    crewHop C (fun _ _ => 0) a m k (byHalves hn F)
      = byHalves hn fun p => F (Function.update p k (p k + cross a m)) := by
  funext X
  rw [crewHop_none]
  have at1 : ∀ y : TSite n, halfOf hn y = halfOf hn (X k) + cross a m →
      byHalves hn F (Function.update X k y)
        = F (Function.update (fun j => halfOf hn (X j)) k (halfOf hn (X k) + cross a m)) := by
    intro y hy
    refine congrArg F (funext fun j => ?_)
    by_cases hj : j = k
    · subst hj
      rw [Function.update_self, Function.update_self, hy]
    · rw [Function.update_of_ne hj, Function.update_of_ne hj]
  rw [at1 _ (halfOf_back hn a m (X k)), at1 _ (halfOf_ahead hn a m (X k)), (C.spin k).whole]
  rfl

omit [Fintype κ] in
theorem byHalves_hops {V : Type} [AddCommGroup V] (hn : 2 ∣ n) (C : Crew κ V G) (a : Axis) (m : ℕ) :
    ∀ (ks : List κ), ks.Nodup → ∀ F : (κ → ZMod 2) → V,
      ks.foldl (fun Φ k => crewHop C (fun _ _ => 0) a m k Φ) (byHalves hn F)
        = byHalves hn fun p => F fun j => if j ∈ ks then p j + cross a m else p j
  | [], _, F => by simp
  | k :: ks, hk, F => by
    rw [List.foldl_cons, byHalves_hop, byHalves_hops hn C a m ks (List.nodup_cons.mp hk).2]
    refine congrArg (byHalves hn) (funext fun p => congrArg F (funext fun j => ?_))
    by_cases hj : j = k
    · subst hj
      rw [Function.update_self]
      beta_reduce
      rw [ite_eq_right (List.nodup_cons.mp hk).1, ite_eq_left List.mem_cons_self]
    · rw [Function.update_of_ne hj]
      by_cases hm : j ∈ ks
      · rw [ite_eq_left hm, ite_eq_left (List.mem_cons_of_mem _ hm)]
      · rw [ite_eq_right hm, ite_eq_right (fun h => (List.mem_cons.mp h).elim hj hm)]

/-- The halves crossed along a list of hops. -/
def crossed (l : List SubStep) : ZMod 2 := (l.map fun s => cross s.axis s.size).sum

/-- **WALKERS THAT KEEP TO HALVES OF THEIR OWN ARE ONLY READ.** With no field on the links, a state that asks of each
    place only its half, and has no two walkers in one half, goes along every list of hops by the reads alone. -/
theorem byHalves_walk (hn : 2 ∣ n) (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) : ∀ (l : List SubStep) (F : (κ → ZMod 2) → (κ → ι) → (κ → SR) → ℂ),
      (∀ p, ¬ Function.Injective p → F p = 0) →
      theWalk C ϑ g z q (everyone κ) (fun _ _ => 0) l (byHalves hn F)
        = byHalves hn fun p w => (tens fun k => readR C (ϑ (w k))) ^ l.length *ᵥ F (fun k => p k + crossed l) w
  | [], F, _ => by
    funext X w
    show F _ w = (tens fun k => readR C (ϑ (w k))) ^ 0 *ᵥ F (fun k => halfOf hn (X k) + crossed []) w
    rw [pow_zero, Matrix.one_mulVec]
    simp only [crossed, List.map_nil, List.sum_nil, add_zero]
  | s :: l, F, hF => by
    have inj : ∀ (p : κ → ZMod 2) (c : ZMod 2), Function.Injective (fun k => p k + c) ↔ Function.Injective p :=
      fun p c => ⟨fun h a b hab => h (by show p a + c = p b + c; rw [hab]), fun h a b hab => h (add_right_cancel hab)⟩
    have step : crewStep (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) (everyone κ)
        (fun _ _ => 0) s (byHalves hn F)
        = byHalves hn fun p w => (tens fun k => readR C (ϑ (w k))) *ᵥ F (fun k => p k + cross s.axis s.size) w := by
      unfold crewStep
      rw [byHalves_hops hn _ s.axis s.size (everyone κ) (Finset.nodup_toList _)]
      have all : (fun p : κ → ZMod 2 => F fun j => if j ∈ everyone κ then p j + cross s.axis s.size else p j)
          = fun p => F fun j => p j + cross s.axis s.size :=
        funext fun p => congrArg F (funext fun j =>
          ite_eq_left (show j ∈ everyone κ from Finset.mem_toList.mpr (Finset.mem_univ j)))
      rw [all]
      funext X w
      show crewRuleOn C ϑ g X w *ᵥ F (fun k => halfOf hn (X k) + cross s.axis s.size) w = _ *ᵥ _
      by_cases h : Function.Injective fun k => halfOf hn (X k)
      · rw [crewRule_apart C ϑ g X w fun a b hab => h (by show halfOf hn (X a) = halfOf hn (X b); rw [hab])]
      · rw [show F (fun k => halfOf hn (X k) + cross s.axis s.size) = 0 from hF _ fun h' => h ((inj _ _).mp h')]
        show _ *ᵥ (0 : (κ → SR) → ℂ) = _ *ᵥ (0 : (κ → SR) → ℂ)
        rw [Matrix.mulVec_zero, Matrix.mulVec_zero]
    show crewWalk _ _ (everyone κ) _ (s :: l) (byHalves hn F) = _
    rw [crewWalk_cons, step]
    refine (byHalves_walk hn C ϑ g z q l _ fun p hp => ?_).trans ?_
    · funext w
      rw [show F (fun k => p k + cross s.axis s.size) = 0 from hF _ fun h => hp ((inj _ _).mp h)]
      exact Matrix.mulVec_zero _
    · refine congrArg (byHalves hn) (funext fun p => funext fun w => ?_)
      rw [Matrix.mulVec_mulVec, ← pow_succ]
      show _ = _ *ᵥ F (fun k => p k + crossed (s :: l)) w
      have e : (fun k => p k + crossed l + cross s.axis s.size) = fun k => p k + crossed (s :: l) := by
        funext k
        simp only [crossed, List.map_cons, List.sum_cons]
        ring
      rw [e]
      rfl

/-- The beat crosses back: each walker ends it in the half in which it began. -/
theorem crossed_beat : crossed beat = 0 := by decide

theorem flipR_sq (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) : flipR C * flipR C = 1 := by
  ext p q
  obtain ⟨i, b⟩ := p
  obtain ⟨j, b'⟩ := q
  have h := congrFun (congrFun hC i) j
  simp only [Matrix.mul_apply, Fin.sum_univ_two] at h
  simp only [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, flipR]
  cases b <;> cases b' <;> simp [h, Matrix.one_apply]

/-- Two reads by one reader bit, one after the other, are one read at the sum of their angles. -/
theorem readR_add (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (θ θ' : ℝ) :
    readR C θ * readR C θ' = readR C (θ + θ') := by
  have f := flipR_sq C hC
  have i2 : I * I = -1 := Complex.I_mul_I
  unfold readR
  rw [Matrix.sub_mul, Matrix.mul_sub, Matrix.mul_sub, Matrix.smul_mul, Matrix.smul_mul, Matrix.smul_mul,
    Matrix.smul_mul, Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_smul, Matrix.one_mul,
    Matrix.one_mul, Matrix.mul_one, f, Real.cos_add, Real.sin_add, Complex.ofReal_sub, Complex.ofReal_add,
    Complex.ofReal_mul, Complex.ofReal_mul, Complex.ofReal_mul, Complex.ofReal_mul]
  simp only [smul_smul]
  have u : I * ((Real.sin θ : ℝ) : ℂ) * (I * ((Real.sin θ' : ℝ) : ℂ))
      = -(((Real.sin θ : ℝ) : ℂ) * ((Real.sin θ' : ℝ) : ℂ)) := by
    linear_combination ((Real.sin θ : ℝ) : ℂ) * ((Real.sin θ' : ℝ) : ℂ) * i2
  rw [u]
  module

theorem reads_power (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (θs : κ → ℝ) :
    ∀ m : ℕ, (tens fun k => readR C (θs k)) ^ m = tens fun k => readR C (m * θs k)
  | 0 => by
    have e : ∀ θ : ℝ, readR C (((0 : ℕ) : ℝ) * θ) = 1 := fun θ => by
      rw [Nat.cast_zero, zero_mul]
      unfold readR
      rw [Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero, mul_zero, zero_smul, sub_zero,
        one_smul]
    simp only [e]
    rw [pow_zero, tens_one]
  | m + 1 => by
    rw [pow_succ, reads_power C hC θs m, tens_mul]
    refine congrArg tens (funext fun k => ?_)
    rw [readR_add C hC]
    congr 1
    push_cast
    ring

/-- **WHAT THE BEAT LEAVES OF SUCH A STATE**: each walker's spin and reader turned by the whole of its fifteen reads, at
    fifteen times its word's angle, and nothing else. -/
theorem byHalves_beat (hn : 2 ∣ n) (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (F : (κ → ZMod 2) → (κ → ι) → (κ → SR) → ℂ)
    (hF : ∀ p, ¬ Function.Injective p → F p = 0) :
    theWalk C ϑ g z q (everyone κ) (fun _ _ => 0) beat (byHalves hn F)
      = byHalves hn fun p w => (tens fun k => readR C (15 * ϑ (w k))) *ᵥ F p w := by
  rw [byHalves_walk hn C ϑ g z q beat F hF]
  refine congrArg (byHalves hn) (funext fun p => funext fun w => ?_)
  rw [crossed_beat, show beat.length = 15 from rfl, reads_power C hC (fun k => ϑ (w k)) 15]
  simp only [add_zero, Nat.cast_ofNat]

end Halves

/-! ## 5. Two walkers: the readers have to be as one -/

section Two

variable {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- Two walkers of one word with their spins along the first value, one spread evenly over each half of the box, and
    the same with the two exchanged, taken `e` times. -/
def splitState (i : ι) (e : ℂ) (p : Bool → ZMod 2) (w : Bool → ι) (σ : Bool → Fin 2) : ℂ :=
  open Classical in
  if (∀ k, w k = i) ∧ ∀ k, σ k = 0 then
    if p false = 0 ∧ p true = 1 then 1 else if p false = 1 ∧ p true = 0 then e else 0
  else 0

theorem perm_two (π : Equiv.Perm Bool) : π = 1 ∨ π = Equiv.boolNot := by
  revert π
  decide

theorem split_kind (hn : 2 ∣ n) (χ : Equiv.Perm Bool →* ℂ) (i : ι) :
    KindOf χ (byHalves (κ := Bool) hn (splitState i (χ Equiv.boolNot))) := by
  have e2 : χ Equiv.boolNot * χ Equiv.boolNot = 1 := by
    rw [← map_mul, show (Equiv.boolNot : Equiv.Perm Bool) * Equiv.boolNot = 1 by decide, map_one]
  intro π X w σ
  rcases perm_two π with rfl | rfl
  · rw [map_one, one_mul]
    rfl
  · show splitState i _ (fun k => halfOf hn (X (!k))) (fun k => w (!k)) (fun k => σ (!k))
      = _ * splitState i _ (fun k => halfOf hn (X k)) w σ
    have hw : (∀ k, w (!k) = i) ↔ ∀ k, w k = i := ⟨fun h k => by simpa using h (!k), fun h k => h _⟩
    have hs : (∀ k, σ (!k) = 0) ↔ ∀ k, σ k = 0 := ⟨fun h k => by simpa using h (!k), fun h k => h _⟩
    unfold splitState
    by_cases h : (∀ k, w k = i) ∧ ∀ k, σ k = 0
    · rw [ite_eq_left (show (∀ k, w (!k) = i) ∧ ∀ k, σ (!k) = 0 from ⟨hw.mpr h.1, hs.mpr h.2⟩), ite_eq_left h]
      show (if halfOf hn (X true) = 0 ∧ halfOf hn (X false) = 1 then (1 : ℂ)
          else if halfOf hn (X true) = 1 ∧ halfOf hn (X false) = 0 then _ else 0)
        = _ * if halfOf hn (X false) = 0 ∧ halfOf hn (X true) = 1 then (1 : ℂ)
          else if halfOf hn (X false) = 1 ∧ halfOf hn (X true) = 0 then _ else 0
      generalize halfOf hn (X true) = b
      generalize halfOf hn (X false) = a
      have two : ∀ c : ZMod 2, c = 0 ∨ c = 1 := by decide
      rcases two a with rfl | rfl <;> rcases two b with rfl | rfl <;> simp [e2]
    · rw [ite_eq_right (show ¬ ((∀ k, w (!k) = i) ∧ ∀ k, σ (!k) = 0) from fun h' => h ⟨hw.mp h'.1, hs.mp h'.2⟩),
        ite_eq_right h, mul_zero]

/-- What the whole of the reads makes of two spins along the first value with their readers in the state `R`: what is
    left at the bits `a` and `b`, where one of the two spins has been turned over. -/
theorem split_reads (C : Matrix (Fin 2) (Fin 2) ℂ) (α : ℝ) (e : ℂ) (R : (Bool → Bool) → ℂ) (a b : Bool) :
    ((tens fun _ : Bool => readR C α) *ᵥ fun s => (if ∀ k, (s k).1 = 0 then e else 0) * R fun k => (s k).2)
        (fun k => if k then (0, b) else (1, a))
      = e * (-(I * ((Real.sin α : ℝ) : ℂ)) * C 1 0)
        * (((Real.cos α : ℝ) : ℂ) * R (fun k => if k then b else !a)
          + -(I * ((Real.sin α : ℝ) : ℂ)) * C 0 0 * R (fun k => if k then !b else !a))
    ∧ ((tens fun _ : Bool => readR C α) *ᵥ fun s => (if ∀ k, (s k).1 = 0 then e else 0) * R fun k => (s k).2)
        (fun k => if k then (1, b) else (0, a))
      = e * (-(I * ((Real.sin α : ℝ) : ℂ)) * C 1 0)
        * (((Real.cos α : ℝ) : ℂ) * R (fun k => if k then !b else a)
          + -(I * ((Real.sin α : ℝ) : ℂ)) * C 0 0 * R (fun k => if k then !b else !a)) := by
  obtain ⟨R2, hR⟩ : ∃ R2 : Bool → Bool → ℂ, ∀ f : Bool → Bool, R f = R2 (f false) (f true) :=
    ⟨fun x y => R fun k => if k then y else x, fun f => congrArg R (funext fun k => by cases k <;> rfl)⟩
  constructor <;>
  · rw [tens_two]
    simp only [own, Fintype.sum_prod_type, Fin.sum_univ_two, Fintype.sum_bool, Bool.forall_bool, readR, flipR,
      Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply, smul_eq_mul, hR]
    cases a <;> cases b <;> simp <;> ring

theorem split_apart (i : ι) (e : ℂ) (p : Bool → ZMod 2) (hp : ¬ Function.Injective p) (w : Bool → ι)
    (σ : Bool → Fin 2) : splitState i e p w σ = 0 := by
  have hpq : p false = p true := by
    by_contra hne
    exact hp fun x y hxy => by
      cases x <;> cases y
      · rfl
      · exact absurd hxy hne
      · exact absurd hxy.symm hne
      · rfl
  unfold splitState
  rw [hpq]
  have two : ∀ c : ZMod 2, c = 0 ∨ c = 1 := by decide
  rcases two (p true) with hc | hc <;> rw [hc] <;> simp

/-- What is left of the state at the end of the beat, at the places `X`. -/
theorem split_left (hn : 2 ∣ n) (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (i : ι) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (q : ι → ℤ) (e : ℂ) (R : (Bool → Bool) → ℂ) (r : Bool → Bool) (X : Places Bool n)
    (σ : Bool → Fin 2) :
    left r (theWalk C ϑ g z (fun _ => q) (everyone Bool) (fun _ _ => 0) beat
        (withReaders (byHalves (κ := Bool) hn (splitState i e)) R)) X (fun _ => i) σ
      = ((tens fun _ : Bool => readR C (15 * ϑ i)) *ᵥ fun s =>
          splitState i e (fun k => halfOf hn (X k)) (fun _ => i) (fun k => (s k).1) * R fun k => (s k).2)
        fun k => (σ k, r k) := by
  have hw : withReaders (byHalves (κ := Bool) hn (splitState i e)) R
      = byHalves hn fun p w s => splitState i e p w (fun k => (s k).1) * R fun k => (s k).2 := rfl
  rw [hw, byHalves_beat hn C hC ϑ g z (fun _ => q) _ fun p hp => funext fun w => funext fun s => by
    rw [split_apart i e p hp, zero_mul]
    rfl]
  rfl

theorem split_at (i : ι) (e : ℂ) (p : Bool → ZMod 2) (σ : Bool → Fin 2) :
    splitState i e p (fun _ => i) σ
      = if ∀ k, σ k = 0 then (if p false = 0 ∧ p true = 1 then 1 else if p false = 1 ∧ p true = 0 then e else 0)
        else 0 := by
  unfold splitState
  by_cases h : ∀ k, σ k = 0
  · rw [ite_eq_left h, ite_eq_left ⟨fun _ => rfl, h⟩]
  · rw [ite_eq_right h, ite_eq_right fun h' => h h'.2]

/-- **TWO WALKERS THAT ARE ALIKE STAY ALIKE EXACTLY WHEN THEIR READERS ARE AS ONE.** On every box of even side with no
    field on its links, over the beat's fifteen hops, at every strength of a meeting and for either kind: every state of
    the two walkers' places, words and spins of the kind is left of the kind at every reading of the readers, if and
    only if the readers start as one. -/
theorem two_alike_iff_as_one (hn : 2 ∣ n) (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hC' : C 1 0 ≠ 0)
    (ϑ : ι → ℝ) (i : ι) (hs : Real.sin (15 * ϑ i) * Real.cos (15 * ϑ i) ≠ 0) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : ι → ℤ) (χ : Equiv.Perm Bool →* ℂ) (R : (Bool → Bool) → ℂ) :
    (∀ Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ, KindOf χ Φ → ∀ r,
        KindOf χ (left r (theWalk C ϑ g z (fun _ => q) (everyone Bool) (fun _ _ => 0) beat (withReaders Φ R))))
      ↔ AsOne R := by
  refine ⟨fun h => ?_, fun hR Φ hΦ r => as_one_keeps C ϑ g z q _ beat χ Φ hΦ R hR r⟩
  have e2 : χ Equiv.boolNot * χ Equiv.boolNot = 1 := by
    rw [← map_mul, show (Equiv.boolNot : Equiv.Perm Bool) * Equiv.boolNot = 1 by decide, map_one]
  have e0 : χ Equiv.boolNot ≠ 0 := fun h0 => by
    rw [h0, mul_zero] at e2
    exact zero_ne_one e2
  obtain ⟨y0, h0⟩ : ∃ y : TSite n, halfOf hn y = 0 := ⟨0, by unfold halfOf; rw [Pi.zero_apply, map_zero]⟩
  obtain ⟨y1, h1⟩ : ∃ y : TSite n, halfOf hn y = 1 :=
    ⟨Pi.single 0 1, by unfold halfOf; rw [Pi.single_eq_same, map_one]⟩
  have key : ∀ a b : Bool, R (fun k => if k then !b else a) = R fun k => if k then b else !a := by
    intro a b
    have hk := h _ (split_kind hn χ i) (fun k => if k then b else a) Equiv.boolNot
      (fun k => if k then y1 else y0) (fun _ => i) fun k => if k then 0 else 1
    have l1 := split_left hn C hC ϑ i g z q (χ Equiv.boolNot) R (fun k => if k then b else a)
      (fun k => if k then y0 else y1) fun k => if k then 1 else 0
    have l2 := split_left hn C hC ϑ i g z q (χ Equiv.boolNot) R (fun k => if k then b else a)
      (fun k => if k then y1 else y0) fun k => if k then 0 else 1
    have x1 : (fun k => if k then y1 else y0) ∘ (Equiv.boolNot : Equiv.Perm Bool) = fun k => if k then y0 else y1 :=
      funext fun k => by cases k <;> rfl
    have x2 : (fun k : Bool => if k then (0 : Fin 2) else 1) ∘ (Equiv.boolNot : Equiv.Perm Bool)
        = fun k => if k then 1 else 0 :=
      funext fun k => by cases k <;> rfl
    have x3 : (fun _ : Bool => i) ∘ (Equiv.boolNot : Equiv.Perm Bool) = fun _ => i := rfl
    have s1 : (fun k : Bool => ((if k then (1 : Fin 2) else 0), if k then b else a))
        = fun k => if k then (1, b) else (0, a) :=
      funext fun k => by cases k <;> rfl
    have s2 : (fun k : Bool => ((if k then (0 : Fin 2) else 1), if k then b else a))
        = fun k => if k then (0, b) else (1, a) :=
      funext fun k => by cases k <;> rfl
    have v1 : ∀ σ, splitState i (χ Equiv.boolNot) (fun k => halfOf hn (if k then y0 else y1)) (fun _ => i) σ
        = if ∀ k, σ k = 0 then χ Equiv.boolNot else 0 := fun σ => by
      rw [split_at]
      simp [h0, h1]
    have v2 : ∀ σ, splitState i (χ Equiv.boolNot) (fun k => halfOf hn (if k then y1 else y0)) (fun _ => i) σ
        = if ∀ k, σ k = 0 then 1 else 0 := fun σ => by
      rw [split_at]
      simp [h0, h1]
    simp only [v1, s1] at l1
    simp only [v2, s2] at l2
    rw [x1, x2, x3, l1, l2, (split_reads C _ _ R a b).1, (split_reads C _ _ R a b).2] at hk
    have sc : ((Real.sin (15 * ϑ i) : ℝ) : ℂ) * ((Real.cos (15 * ϑ i) : ℝ) : ℂ) ≠ 0 := by
      rw [← Complex.ofReal_mul]
      exact Complex.ofReal_ne_zero.mpr hs
    have big : χ Equiv.boolNot * (-I * C 1 0)
        * (((Real.sin (15 * ϑ i) : ℝ) : ℂ) * ((Real.cos (15 * ϑ i) : ℝ) : ℂ)) ≠ 0 :=
      mul_ne_zero (mul_ne_zero e0 (mul_ne_zero (neg_ne_zero.mpr Complex.I_ne_zero) hC')) sc
    refine sub_eq_zero.mp ((mul_eq_zero.mp ?_).resolve_left big)
    linear_combination hk
  intro r r' hrr
  have hr : ∀ f : Bool → Bool, R f = R fun k => if k then f true else f false := fun f =>
    congrArg R (funext fun k => by cases k <;> rfl)
  unfold parity at hrr
  rw [Fintype.sum_bool, Fintype.sum_bool] at hrr
  rw [hr r, hr r']
  generalize r true = a at hrr ⊢
  generalize r false = b at hrr ⊢
  generalize r' true = a' at hrr ⊢
  generalize r' false = b' at hrr ⊢
  cases a <;> cases b <;> cases a' <;> cases b' <;>
    first
      | rfl
      | exact key false true
      | exact key false false
      | exact key true true
      | exact key true false
      | exact absurd hrr (by decide)

end Two

/-! ## 6. Which readers are as one -/

section Which

variable {κ : Type} [Fintype κ]

theorem parity_lone [Subsingleton κ] (r r' : κ → Bool) (h : parity r = parity r') : r = r' := by
  funext k
  have one : ∀ f : κ → Bool, parity f = if f k then 1 else 0 := fun f =>
    Finset.sum_eq_single_of_mem k (Finset.mem_univ k) fun j _ hj => absurd (Subsingleton.elim j k) hj
  rw [one, one] at h
  generalize r k = a at h ⊢
  generalize r' k = b at h ⊢
  revert a b
  decide

/-- A walker alone has every reader as one, whatever its start: nothing here bears on the walk of one. -/
theorem lone_as_one [Subsingleton κ] (R : (κ → Bool) → ℂ) : AsOne R := fun r r' h => by rw [parity_lone r r' h]

/-- **A FRESH READER OF EACH WALKER'S OWN IS NOT AS ONE**, at two walkers and more. -/
theorem fresh_not_as_one [DecidableEq κ] [Nontrivial κ] :
    ¬ AsOne fun r : κ → Bool => if ∀ k, r k = false then (1 : ℂ) else 0 := by
  obtain ⟨j, k, hjk⟩ := exists_pair_ne κ
  have one : ∀ i : κ, parity (fun x => decide (x = i)) = 1 := fun i => by
    unfold parity
    simp
  have e : parity (fun _ : κ => false) = parity fun x => xor (decide (x = j)) (decide (x = k)) := by
    rw [parity_xor, one, one]
    unfold parity
    simp
    decide
  intro h
  have v := h _ _ e
  beta_reduce at v
  rw [ite_eq_left fun _ => rfl, ite_eq_right fun h' => by
    have t := h' j
    rw [decide_eq_true rfl, decide_eq_false hjk] at t
    exact absurd t (by decide)] at v
  exact one_ne_zero v

/-- **ONE START OF THE READERS THAT IS**: the bits all down together with every even number of them up. -/
theorem even_as_one : AsOne fun r : κ → Bool => if parity r = 0 then (1 : ℂ) else 0 := fun r r' h => by
  show (if parity r = 0 then (1 : ℂ) else 0) = if parity r' = 0 then 1 else 0
  rw [h]

end Which

/-! ## 7. The readers in marks: a walk with no reader in it -/

section Marks

/-- The sign that a reader in the mark `m` gives its bit `b`. -/
def markSign (m b : Bool) : ℂ := if m && b then -1 else 1

/-- **A walker's read where its reader is in the mark `m`**: a turn of its spin on the line `C`, one way or the
    other, and no reader. -/
def markRead (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (m : Bool) : Matrix (Fin 2) (Fin 2) ℂ :=
  ((Real.cos θ : ℝ) : ℂ) • 1 - (I * ((Real.sin θ : ℝ) : ℂ) * ((CrewMeet.sg m : ℝ) : ℂ)) • C

/-- A matrix on a walker's spin and reader bit that acts on the spin as `N` when the reader is in the mark `m`. -/
def InMark (m : Bool) (M : Matrix SR SR ℂ) (N : Matrix (Fin 2) (Fin 2) ℂ) : Prop :=
  ∀ p j, ∑ b, M p (j, b) * markSign m b = markSign m p.2 * N p.1 j

theorem inMark_block (m : Bool) (H : Matrix (Fin 2) (Fin 2) ℂ) :
    InMark m (Matrix.blockDiagonal fun _ : Bool => H) H := by
  rintro ⟨i, b⟩ j
  cases m <;> cases b <;> simp [markSign, Matrix.blockDiagonal_apply]

theorem inMark_one (m : Bool) : InMark m (1 : Matrix SR SR ℂ) 1 :=
  (congrArg (InMark m · 1) Matrix.blockDiagonal_one).mp (inMark_block m 1)

theorem inMark_readR (m : Bool) (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : InMark m (readR C θ) (markRead C θ m) := by
  rintro ⟨i, b⟩ j
  cases m <;> cases b
  · simp [markSign, markRead, readR, flipR, Matrix.one_apply, CrewMeet.sg]
  · simp [markSign, markRead, readR, flipR, Matrix.one_apply, CrewMeet.sg]
  · simp [markSign, markRead, readR, flipR, Matrix.one_apply, CrewMeet.sg]
    ring
  · simp [markSign, markRead, readR, flipR, Matrix.one_apply, CrewMeet.sg]
    ring

variable {κ : Type} [Fintype κ] [DecidableEq κ]

/-- The spins in the state `v` and the readers each in a mark of its own. -/
def spinsInMarks (m : κ → Bool) (v : (κ → Fin 2) → ℂ) : (κ → SR) → ℂ :=
  fun s => v (fun k => (s k).1) * ∏ k, markSign (m k) (s k).2

theorem tens_inMarks (m : κ → Bool) (M : κ → Matrix SR SR ℂ) (N : κ → Matrix (Fin 2) (Fin 2) ℂ)
    (h : ∀ k, InMark (m k) (M k) (N k)) (v : (κ → Fin 2) → ℂ) :
    tens M *ᵥ spinsInMarks m v = spinsInMarks m (tens N *ᵥ v) := by
  funext s
  show ∑ t : κ → SR, (∏ k, M k (s k) (t k)) * (v (fun k => (t k).1) * ∏ k, markSign (m k) (t k).2)
    = (∑ σ : κ → Fin 2, (∏ k, N k (s k).1 (σ k)) * v σ) * ∏ k, markSign (m k) (s k).2
  rw [← Equiv.sum_comp (Equiv.arrowProdEquivProdArrow κ (fun _ => Fin 2) fun _ => Bool).symm, Fintype.sum_prod_type,
    Finset.sum_mul]
  refine Finset.sum_congr rfl fun σ _ => ?_
  show ∑ r : κ → Bool, (∏ k, M k (s k) (σ k, r k)) * (v σ * ∏ k, markSign (m k) (r k)) = _
  have e : ∀ r : κ → Bool, (∏ k, M k (s k) (σ k, r k)) * (v σ * ∏ k, markSign (m k) (r k))
      = v σ * ∏ k, M k (s k) (σ k, r k) * markSign (m k) (r k) := fun r => by
    rw [Finset.prod_mul_distrib]
    ring
  simp only [e]
  rw [← Finset.mul_sum, ← Fintype.prod_sum fun k b => M k (s k) (σ k, b) * markSign (m k) b]
  simp only [h _ _ _]
  rw [Finset.prod_mul_distrib]
  ring

theorem own_inMarks (m : κ → Bool) (k : κ) (M : Matrix SR SR ℂ) (N : Matrix (Fin 2) (Fin 2) ℂ) (h : InMark (m k) M N)
    (v : (κ → Fin 2) → ℂ) : own k M (spinsInMarks m v) = spinsInMarks m (own k N v) := by
  rw [← tens_single, ← tens_single]
  refine tens_inMarks m _ _ (fun j => ?_) v
  by_cases hj : j = k
  · subst hj
    rw [Function.update_self, Function.update_self]
    exact h
  · rw [Function.update_of_ne hj, Function.update_of_ne hj]
    exact inMark_one _

/-- **The rule where every reader is in a mark**: on the spins alone, each turned on the line `C` one way or the other
    by its word's angle, after the meeting. -/
def markRule {τ ι : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (X : κ → τ) (w : κ → ι) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  (tens fun k => markRead C (ϑ (w k)) (m k))
    * ∑ ε : κ → Bool, turn (e2 (fun j k => g (w j) (w k)) X ε) • tens fun k => half C (ε k)

theorem rule_inMarks {τ ι : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (X : κ → τ) (w : κ → ι) (v : (κ → Fin 2) → ℂ) :
    crewRuleOn C ϑ g X w *ᵥ spinsInMarks m v = spinsInMarks m (markRule C ϑ g m X w *ᵥ v) := by
  have sum_in : ∀ f : (κ → Bool) → ℂ, spec C f *ᵥ spinsInMarks m v
      = spinsInMarks m ((∑ ε : κ → Bool, f ε • tens fun k => half C (ε k)) *ᵥ v) := by
    intro f
    unfold spec
    rw [Matrix.sum_mulVec, Matrix.sum_mulVec]
    funext s
    show (∑ ε, (f ε • tens fun k => projOn C (ε k)) *ᵥ spinsInMarks m v) s
      = (∑ ε, (f ε • tens fun k => half C (ε k)) *ᵥ v) (fun k => (s k).1) * _
    rw [Finset.sum_apply, Finset.sum_apply, Finset.sum_mul]
    refine Finset.sum_congr rfl fun ε _ => ?_
    rw [Matrix.smul_mulVec, Matrix.smul_mulVec,
      tens_inMarks m (fun k => projOn C (ε k)) (fun k => half C (ε k)) (fun k => inMark_block (m k) (half C (ε k))) v]
    exact (mul_assoc (f ε) _ _).symm
  unfold crewRuleOn crewMeetOn markRule
  rw [← Matrix.mulVec_mulVec, sum_in, ← Matrix.mulVec_mulVec]
  exact tens_inMarks m _ _ (fun k => inMark_readR (m k) C _) _

/-- Walkers with a spin each and no reader, hopping by the record's two projectors. -/
def spinsOnly (κ : Type) [DecidableEq κ] : Spins κ ((κ → Fin 2) → ℂ) :=
  ownSpins κ Encounter.spinProj spinProj_sq spinProj_off spinProj_whole

/-- **The crew's walk with no reader in it**: each walker's spin turned at every read one way or the other, by the
    mark `m` it is given. -/
def markWalk {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  crewWalk (wordCrew (spinsOnly κ) z q) (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v) ks u l Φ

/-- **WITH THE READERS IN MARKS THE CREW'S WALK IS A WALK WITH NO READER**: the marks are kept, and the places, words
    and spins go by the walk in which each spin turns the way its reader's mark says. At every number of walkers, in
    every field on the links, for every table, every charge and every list of hops. -/
theorem walk_inMarks {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    theWalk C ϑ g z q ks u l (withReaders Φ fun r => ∏ k, markSign (m k) (r k))
      = withReaders (markWalk C ϑ g m z q ks u l Φ) fun r => ∏ k, markSign (m k) (r k) :=
  walk_map (spinsOnly κ) (recordSpins κ) z q (fun X w v => markRule C ϑ g m X w *ᵥ v)
    (fun X w v => crewRuleOn C ϑ g X w *ᵥ v) (spinsInMarks m) (fun _ _ => funext fun _ => add_mul _ _ _)
    (fun _ _ => funext fun _ => mul_assoc _ _ _)
    (fun k a v => own_inMarks m k (recordProj a true) _ (inMark_block (m k) (Encounter.spinProj a true)) v)
    (fun k a v => own_inMarks m k (recordProj a false) _ (inMark_block (m k) (Encounter.spinProj a false)) v)
    (fun X w v => rule_inMarks C ϑ g m X w v) ks u l Φ

omit [Fintype κ] in
theorem up_sign_on (r : κ → Bool) (s : Finset κ) :
    ∏ k ∈ s, markSign true (r k) = if (∑ k ∈ s, if r k then (1 : ZMod 2) else 0) = 0 then 1 else -1 := by
  induction s using Finset.induction_on with
  | empty => simp
  | insert a s ha ih =>
    rw [Finset.prod_insert ha, Finset.sum_insert ha, ih]
    generalize (∑ k ∈ s, if r k then (1 : ZMod 2) else 0) = c
    have two : ∀ c : ZMod 2, c = 0 ∨ c = 1 := by decide
    have o : (1 : ZMod 2) + 1 = 0 := by decide
    cases r a <;> rcases two c with rfl | rfl <;> simp [markSign, o]

theorem up_sign (r : κ → Bool) : ∏ k, markSign true (r k) = if parity r = 0 then 1 else -1 := up_sign_on r Finset.univ

omit [DecidableEq κ] in
theorem down_sign (r : κ → Bool) : ∏ k, markSign false (r k) = 1 :=
  Finset.prod_eq_one fun _ _ => by simp [markSign]

/-- **READERS AS ONE ARE IN ONE MARK OR THE OTHER, ALL OF THEM THE SAME**: every such start is a sum of the two. -/
theorem as_one_two_marks [Nonempty κ] (R : (κ → Bool) → ℂ) (hR : AsOne R) :
    ∃ c c' : ℂ, ∀ r, R r = c * ∏ k, markSign false (r k) + c' * ∏ k, markSign true (r k) := by
  obtain ⟨k₀⟩ := ‹Nonempty κ›
  have even : parity (fun _ : κ => false) = 0 := by
    unfold parity
    simp
  have odd : parity (fun x : κ => decide (x = k₀)) = 1 := by
    unfold parity
    simp
  refine ⟨(R (fun _ => false) + R fun x => decide (x = k₀)) / 2, (R (fun _ => false) - R fun x => decide (x = k₀)) / 2,
    fun r => ?_⟩
  rw [down_sign, up_sign]
  have two : ∀ c : ZMod 2, c = 0 ∨ c = 1 := by decide
  rcases two (parity r) with h | h
  · rw [ite_eq_left h, hR r _ (h.trans even.symm)]
    ring
  · rw [ite_eq_right (by rw [h]; decide), hR r _ (h.trans odd.symm)]
    ring

/-- **WHAT THE WALK LEAVES OF ALIKE WALKERS IS THE MEAN OF TWO WALKS WITH NO READER**, one in which every spin is turned
    one way at each read and one in which every spin is turned the other way, where the readers start as one and are
    read off at the end: in every pair of entries, at every number of walkers from one up, in every field on the links.
    The two weights are the start's own, and they add up to its norm. -/
theorem as_one_mean [Nonempty κ] {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (R : (κ → Bool) → ℂ) (hR : AsOne R) :
    ∃ a b : ℝ, 0 ≤ a ∧ 0 ≤ b ∧ a + b = ∑ r, ‖R r‖ ^ 2 ∧
      ∀ (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) X w σ X' w' σ',
        ∑ r, left r (theWalk C ϑ g z q ks u l (withReaders Φ R)) X w σ
            * star (left r (theWalk C ϑ g z q ks u l (withReaders Φ R)) X' w' σ')
          = (a : ℂ) * (markWalk C ϑ g (fun _ => false) z q ks u l Φ X w σ
                * star (markWalk C ϑ g (fun _ => false) z q ks u l Φ X' w' σ'))
            + (b : ℂ) * (markWalk C ϑ g (fun _ => true) z q ks u l Φ X w σ
                * star (markWalk C ϑ g (fun _ => true) z q ks u l Φ X' w' σ')) := by
  obtain ⟨c, c', hc⟩ := as_one_two_marks R hR
  obtain ⟨k₀⟩ := ‹Nonempty κ›
  have none : ∑ r : κ → Bool, ∏ k, markSign true (r k) = 0 := by
    rw [← Fintype.prod_sum fun (_ : κ) b => markSign true b]
    exact Finset.prod_eq_zero (Finset.mem_univ k₀) (by simp [markSign])
  have sq : ∀ r : κ → Bool, (∏ k, markSign true (r k)) * ∏ k, markSign true (r k) = 1 := fun r => by
    rw [up_sign]
    split_ifs <;> norm_num
  have real : ∀ r : κ → Bool, star (∏ k, markSign true (r k)) = ∏ k, markSign true (r k) := fun r => by
    rw [up_sign]
    split_ifs <;> simp
  have out : ∀ (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) r X w σ,
      left r (theWalk C ϑ g z q ks u l (withReaders Φ R)) X w σ
        = c * markWalk C ϑ g (fun _ => false) z q ks u l Φ X w σ
          + c' * (∏ k, markSign true (r k)) * markWalk C ϑ g (fun _ => true) z q ks u l Φ X w σ := by
    intro Φ r X w σ
    have e : withReaders Φ R = c • withReaders Φ (fun r => ∏ k, markSign ((fun _ => false) k) (r k))
        + c' • withReaders Φ fun r => ∏ k, markSign ((fun _ => true) k) (r k) := by
      funext X w s
      show Φ X w _ * R _ = c * (Φ X w _ * _) + c' * (Φ X w _ * _)
      rw [hc]
      ring
    rw [e, theWalk_add, theWalk_smul, theWalk_smul, walk_inMarks, walk_inMarks]
    show c * (_ * ∏ k, markSign false (r k)) + c' * (_ * ∏ k, markSign true (r k)) = _
    rw [down_sign]
    ring
  have gen : ∀ A B A' B' : ℂ, ∑ r : κ → Bool, (c * A + c' * (∏ k, markSign true (r k)) * B)
        * star (c * A' + c' * (∏ k, markSign true (r k)) * B')
      = (2 : ℂ) ^ Fintype.card κ * (c * star c) * (A * star A')
        + (2 : ℂ) ^ Fintype.card κ * (c' * star c') * (B * star B') := by
    intro A B A' B'
    have t : ∀ r : κ → Bool, (c * A + c' * (∏ k, markSign true (r k)) * B)
          * star (c * A' + c' * (∏ k, markSign true (r k)) * B')
        = (c * star c * (A * star A') + c' * star c' * (B * star B'))
          + (∏ k, markSign true (r k)) * (c * star c' * (A * star B') + c' * star c * (B * star A')) := fun r => by
      rw [star_add, star_mul', star_mul', star_mul', real]
      linear_combination (c' * star c' * (B * star B')) * sq r
    simp only [t]
    rw [Finset.sum_add_distrib, ← Finset.sum_mul, none, zero_mul, add_zero, Finset.sum_const, Finset.card_univ,
      Fintype.card_fun, Fintype.card_bool, nsmul_eq_mul]
    push_cast
    ring
  have size : ∀ x : ℂ, ((‖x‖ ^ 2 : ℝ) : ℂ) = x * star x := fun x => by
    rw [Complex.star_def, Complex.mul_conj', Complex.ofReal_pow]
  refine ⟨2 ^ Fintype.card κ * ‖c‖ ^ 2, 2 ^ Fintype.card κ * ‖c'‖ ^ 2, by positivity, by positivity, ?_, ?_⟩
  · have g1 := gen 1 1 1 1
    simp only [mul_one, star_one] at g1
    have R1 : ∀ r, c + c' * ∏ k, markSign true (r k) = R r := fun r => by rw [hc, down_sign, mul_one]
    simp only [R1] at g1
    apply Complex.ofReal_injective
    rw [Complex.ofReal_add, Complex.ofReal_mul, Complex.ofReal_mul, size, size, Complex.ofReal_sum]
    simp only [size]
    rw [g1]
    push_cast
    ring
  · intro Φ X w σ X' w' σ'
    simp only [out]
    rw [gen, Complex.ofReal_mul, Complex.ofReal_mul, size, size]
    push_cast
    ring

/-- One walk with no reader keeps the kind, whichever way the spins turn together. -/
theorem alone_keeps {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (l : List SubStep) (ε : Equiv.Perm κ → ℂ)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (hΦ : KindOf ε Φ) :
    KindOf ε (markWalk C ϑ g (fun _ => false) z (fun _ => q) (everyone κ) u l Φ) := by
  have one : AsOne fun r : κ → Bool => ∏ k, markSign false (r k) := fun r r' _ => by
    show ∏ k, markSign false (r k) = ∏ k, markSign false (r' k)
    rw [down_sign, down_sign]
  have h := as_one_keeps C ϑ g z q u l ε Φ hΦ _ one fun _ => false
  rw [walk_inMarks C ϑ g (fun _ => false) z (fun _ => q)] at h
  have e : left (fun _ => false) (withReaders (markWalk C ϑ g (fun _ => false) z (fun _ => q) (everyone κ) u l Φ)
      fun r => ∏ k, markSign false (r k)) = markWalk C ϑ g (fun _ => false) z (fun _ => q) (everyone κ) u l Φ := by
    funext X w σ
    show _ * ∏ k, markSign false ((fun _ => false) k) = _
    rw [down_sign, mul_one]
  rwa [e] at h

theorem markRead_turned (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (m : Bool) :
    markRead C θ m = markRead C (CrewMeet.sg m * θ) false := by
  cases m
  · simp [CrewMeet.sg]
  · simp [markRead, CrewMeet.sg]

/-- **A mark for each word is a table of angles**: where the walkers of one word have one mark between them, the walk
    is the walk with no reader at the table in which that word's angle has its mark's sign. -/
theorem marks_by_word {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (μ : ι → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    crewWalk (wordCrew (spinsOnly κ) z q) (wordwise fun X w v => markRule C ϑ g (fun k => μ (w k)) X w *ᵥ v) ks u l Φ
      = markWalk C (fun i => CrewMeet.sg (μ i) * ϑ i) g (fun _ => false) z q ks u l Φ := by
  unfold markWalk
  have e : (fun (X : Places κ n) (w : κ → ι) (v : (κ → Fin 2) → ℂ) => markRule C ϑ g (fun k => μ (w k)) X w *ᵥ v)
      = fun X w v => markRule C (fun i => CrewMeet.sg (μ i) * ϑ i) g (fun _ => false) X w *ᵥ v := by
    funext X w v
    unfold markRule
    simp only [markRead_turned C (ϑ _) (μ _)]
  rw [e]

/-- **ONE READER FOR EACH WORD KEEPS THE KIND TOO**: where the walkers of each word share a reader in a mark of that
    word's own, a state of any kind stays of it. So the walkers' being alike asks for one reader among the walkers of a
    word, and leaves it open whether two words share theirs. -/
theorem by_word_keeps {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (μ : ι → Bool) (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (l : List SubStep)
    (ε : Equiv.Perm κ → ℂ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (hΦ : KindOf ε Φ) :
    KindOf ε (crewWalk (wordCrew (spinsOnly κ) z fun _ => q)
      (wordwise fun X w v => markRule C ϑ g (fun k => μ (w k)) X w *ᵥ v) (everyone κ) u l Φ) := by
  rw [marks_by_word C ϑ g μ z (fun _ => q)]
  exact alone_keeps C _ g z q u l ε Φ hΦ

end Marks

/-! ## 8. How many of one word a site holds -/

section Counts

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι : Type} {n : ℕ}

/-- **ONE TO A PLACE, A WORD AND A SPIN**: in the signed kind, which counts no reader bit, two walkers in one place with
    one word and one spin have no amplitude. -/
theorem one_to_a_spin (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (hΦ : KindOf (signed κ) Φ) (j k : κ) (hjk : j ≠ k)
    (X : Places κ n) (w : κ → ι) (σ : κ → Fin 2) (hX : X j = X k) (hw : w j = w k) (hs : σ j = σ k) :
    Φ X w σ = 0 := by
  have h := hΦ (Equiv.swap j k) X w σ
  rw [swap_same X j k hX, swap_same w j k hw, swap_same σ j k hs] at h
  have e : signed κ (Equiv.swap j k) = -1 := by
    show ((Equiv.Perm.sign (Equiv.swap j k) : ℤ) : ℂ) = -1
    rw [Equiv.Perm.sign_swap hjk]
    norm_num
  rw [e] at h
  linear_combination (1 / 2 : ℂ) * h

/-- **AT MOST TWO WALKERS OF ONE WORD ON A SITE**, one for each spin. -/
theorem most_two_of_a_word (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (hΦ : KindOf (signed κ) Φ) (T : Finset κ)
    (hT : 2 < T.card) (X : Places κ n) (w : κ → ι) (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k)
    (hw : ∀ j ∈ T, ∀ k ∈ T, w j = w k) : Φ X w = 0 := by
  funext σ
  have hc : (Finset.univ : Finset (Fin 2)).card < T.card := by
    rw [Finset.card_univ, Fintype.card_fin]
    exact hT
  obtain ⟨j, hj, k, hk, hjk, h⟩ := Finset.exists_ne_map_eq_of_card_lt_of_maps_to hc fun k _ => Finset.mem_univ (σ k)
  exact one_to_a_spin Φ hΦ j k hjk X w σ (hX j hj k hk) (hw j hj k hk) h

/-- **AT MOST SIX OF ONE CHARGE WORD, WITH THREE COPIES**: two of each copy. -/
theorem most_six_of_a_charge_word {B : Type} (Φ : Places κ n → (κ → B × Fin 3) → (κ → Fin 2) → ℂ)
    (hΦ : KindOf (signed κ) Φ) (T : Finset κ) (hT : 6 < T.card) (X : Places κ n) (w : κ → B × Fin 3)
    (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k) (hw : ∀ j ∈ T, ∀ k ∈ T, (w j).1 = (w k).1) : Φ X w = 0 := by
  have hc : (Finset.univ : Finset (Fin 3)).card * 2 < T.card := by
    rw [Finset.card_univ, Fintype.card_fin]
    exact hT
  obtain ⟨c, _, hc'⟩ := Finset.exists_lt_card_fiber_of_mul_lt_card_of_maps_to
    (f := fun k => (w k).2) (fun k _ => Finset.mem_univ _) hc
  refine most_two_of_a_word Φ hΦ (T.filter fun k => (w k).2 = c) hc' X w ?_ ?_
  · exact fun j hj k hk => hX j (Finset.mem_filter.mp hj).1 k (Finset.mem_filter.mp hk).1
  · exact fun j hj k hk => Prod.ext (hw j (Finset.mem_filter.mp hj).1 k (Finset.mem_filter.mp hk).1)
      ((Finset.mem_filter.mp hj).2.trans (Finset.mem_filter.mp hk).2.symm)

end Counts

/-! ## 9. The record's line and angle -/

section Record

theorem colour_10 : Encounter.colour 1 0 ≠ 0 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have e : Encounter.colour 1 0 = (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (1 + I) := by
    simp [Encounter.colour, Encounter.pauli]
  rw [e]
  refine mul_ne_zero (Complex.ofReal_ne_zero.mpr (inv_pos.mpr h3).ne') fun h => ?_
  have := congrArg Complex.re h
  simp at this

theorem whole_turn : Real.sin (15 * (Real.pi / 60)) * Real.cos (15 * (Real.pi / 60)) ≠ 0 := by
  rw [show (15 : ℝ) * (Real.pi / 60) = Real.pi / 4 by ring, Real.sin_pi_div_four, Real.cos_pi_div_four]
  have h2 : (0 : ℝ) < Real.sqrt 2 := Real.sqrt_pos.mpr (by norm_num)
  positivity

/-- **ON THE RECORD'S READ**, on colour's line at `π/60` after every hop, a quarter turn over the beat: two walkers that
    are alike stay alike exactly when their readers start as one, on every box of even side, at every strength of their
    meeting and for either kind. -/
theorem record_two_as_one {G : Type} [AddCommGroup G] {n : ℕ} (hn : 2 ∣ n) (κ₀ : ℝ) (z : AddChar G ℂ) (q : ℤ)
    (χ : Equiv.Perm Bool →* ℂ) (R : (Bool → Bool) → ℂ) :
    (∀ Φ : Places Bool n → (Bool → Unit) → (Bool → Fin 2) → ℂ, KindOf χ Φ → ∀ r,
        KindOf χ (left r (theWalk Encounter.colour (fun _ => Real.pi / 60) (fun _ _ => κ₀) z (fun _ _ => q)
          (everyone Bool) (fun _ _ => 0) beat (withReaders Φ R))))
      ↔ AsOne R :=
  two_alike_iff_as_one hn Encounter.colour ThreeAtSite.colour_mul_self colour_10 (fun _ => Real.pi / 60) () whole_turn
    (fun _ _ => κ₀) z (fun _ => q) χ R

end Record

/-! ## 10. Planted false forms

Each is refused by Lean. -/

/- PLANTED FALSE (must fail): any start of the readers keeps the kind, the readers as one dropped.
theorem as_one_keeps_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G)
    (l : List SubStep) (ε : Equiv.Perm κ → ℂ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (hΦ : KindOf ε Φ)
    (R : (κ → Bool) → ℂ) (r : κ → Bool) :
    KindOf ε (left r (theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders Φ R))) :=
  as_one_keeps C ϑ g z q u l ε Φ hΦ R (fun _ _ h => congrArg R h) r
-/

/- PLANTED FALSE (must fail): two walkers' fresh readers, each walker's own, as one.
theorem fresh_planted : AsOne fun r : Bool → Bool => if ∀ k, r k = false then (1 : ℂ) else 0 :=
  lone_as_one _
-/

/- PLANTED FALSE (must fail): two walkers keep their kind only with readers as one at every angle, the whole turn's
   sine and cosine dropped.
theorem two_alike_planted {ι G : Type} [AddCommGroup G] {n : ℕ} (hn : 2 ∣ n) (C : Matrix (Fin 2) (Fin 2) ℂ)
    (hC : C * C = 1) (hC' : C 1 0 ≠ 0) (ϑ : ι → ℝ) (i : ι) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (χ : Equiv.Perm Bool →* ℂ) (R : (Bool → Bool) → ℂ) :
    (∀ Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ, KindOf χ Φ → ∀ r,
        KindOf χ (left r (theWalk C ϑ g z (fun _ => q) (everyone Bool) (fun _ _ => 0) beat (withReaders Φ R))))
      ↔ AsOne R :=
  two_alike_iff_as_one hn C hC hC' ϑ i (mul_ne_zero (by positivity) (by positivity)) g z q χ R
-/

/- PLANTED FALSE (must fail): two reads by one bit as one read at the sum of the angles on every matrix, the line's
   square dropped.
theorem readR_add_planted (C : Matrix (Fin 2) (Fin 2) ℂ) (θ θ' : ℝ) : readR C θ * readR C θ' = readR C (θ + θ') := by
  rw [readR_add C rfl]
-/

/- PLANTED FALSE (must fail): walkers in one half of the box, or on one site of it, are only read.
theorem byHalves_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ} (hn : 2 ∣ n)
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (F : (κ → ZMod 2) → (κ → ι) → (κ → SR) → ℂ) :
    theWalk C ϑ g z q (everyone κ) (fun _ _ => 0) beat (byHalves hn F)
      = byHalves hn fun p w => (tens fun k => readR C (15 * ϑ (w k))) *ᵥ F p w :=
  byHalves_beat hn C hC ϑ g z q F fun _ _ => rfl
-/

/- PLANTED FALSE (must fail): with the readers in marks of their own, one walk for all marks.
theorem walk_inMarks_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (ks : List κ) (u : TLinks n G) (l : List SubStep) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    theWalk C ϑ g z q ks u l (withReaders Φ fun r => ∏ k, markSign (m k) (r k))
      = withReaders (markWalk C ϑ g (fun _ => false) z q ks u l Φ) fun r => ∏ k, markSign (m k) (r k) := by
  rw [walk_inMarks C ϑ g m z q]
-/

/- PLANTED FALSE (must fail): every start of two readers as a sum of the two in which their marks agree.
theorem two_marks_planted (R : (Bool → Bool) → ℂ) :
    ∃ c c' : ℂ, ∀ r, R r = c * ∏ k, markSign false (r k) + c' * ∏ k, markSign true (r k) :=
  as_one_two_marks R (lone_as_one R)
-/

/- PLANTED FALSE (must fail): two walkers of one word on a site, one for each spin, have no amplitude.
theorem most_one_planted {κ ι : Type} [Fintype κ] [DecidableEq κ] {n : ℕ} (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)
    (hΦ : KindOf (signed κ) Φ) (T : Finset κ) (hT : 1 < T.card) (X : Places κ n) (w : κ → ι)
    (hX : ∀ j ∈ T, ∀ k ∈ T, X j = X k) (hw : ∀ j ∈ T, ∀ k ∈ T, w j = w k) : Φ X w = 0 :=
  most_two_of_a_word Φ hΦ T hT X w hX hw
-/

/- PLANTED FALSE (must fail): a mark for each walker as a table of the words' angles.
theorem marks_by_word_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (μ : ι → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    markWalk C ϑ g m z q ks u l Φ = markWalk C (fun i => CrewMeet.sg (μ i) * ϑ i) g (fun _ => false) z q ks u l Φ := by
  rw [← marks_by_word C ϑ g μ z q]
-/

end

end CIRISHolon.CrewReader
