/-
# What charge the crew's walk carries through each link

`CrewMeet.lean` is the crew's walk: any number of walkers that hop, are read at every hop, and meet wherever they share
a site. `CrewSignal.lean` finds how far its readings reach. This file finds the charge that the walk carries through
each link, as the walk's own answer to an angle on that link, and that none is lost or made at any site.

## PROVED

1. THE CURRENT IS THE WALK'S OWN RESPONSE TO THE LINKS' ANGLES. Move the angles of the links along a field, and the walk
   turns by `i` times what it takes through that field (`walk_turns`). For one link that is the current through it
   (`current_is_response`), and no other matrix is (`current_unique`). It is exact at every strength of the field
   already on the links, at every number of walkers, for every table of angles, strengths and charges. A walk's current
   is the sum of its hops', each read when its turn comes (`flow`).
2. NO CHARGE IS LOST OR MADE AT ANY SITE (`local_law`): what is there after the walk is what was there before it, and
   the current in through the three links that come to it, less the current out through the three that leave it. The
   reads and the meetings move no charge (`rule_keeps_load`). The law holds weighed by any number at each site
   (`walk_charge`), and the whole charge is kept (`whole_kept`).
3. THE CURRENT COUNTS THE WORDS' CHARGES. The whole charge is the sum of the walkers' word charges (`density_sum`,
   `whole_is_words`). The part of a walker that goes forward carries its word's charge once through each link of its
   hop, and the part that goes back carries it the other way (`taken_link`). `taken_mean` is that sum term by term, as a
   kernel adds it to a link's ledger at the hop. Over all the links of an axis the current of a hop is the charge, times
   the hop's length, times the spin along the axis (`taken_along`, `current_along`).
4. THE CURRENT IS A READING (`flow_herm`), TAKEN WITHIN THE WALK'S HOPS OF ITS LINK (`current_reach`), AND IT DOES NOT
   SEE HOW THE WALKERS' PHASES ARE SET (`walk_reset`, `flow_reset`).
5. WHAT ANY READING ANSWERS TO THE LINKS is `i` times its commutator with what the walk takes (`reading_turns`). The
   walk feels light through its current and through nothing else.
6. THE CURRENT'S OWN RESPONSE (`flow_turns`): a hop answers to the hops that come before it, by their commutator, and to
   nothing in its own hop. Its law is an identity of matrices (`response_law`).
7. THE BEAT, WHATEVER ITS READERS START AS. The beat is a mixture of reversible walks, its current is the mean of theirs
   at the weights of the mixture, which add to one (`weights_whole`), and with that current no charge is lost or made at
   any site, on every state (`beat_local_law`). It is read within the beat's hops of its link (`beatCurrent_reach`). On
   the record's beat, with the sixteen words' own charges: `record_local_law`.

## WHAT THIS DOES NOT GIVE

* The state the current is read in, and the source and the response `K_μν(Ω, q)` built on it. What rests under the beat
  is `CrewRest.lean`'s.
* What moves the links. Their angles are given here. That the walk keeps Gauss's law with the links' own field in the
  state, at every number of walkers, is `LinkCrew.crew_commutes_gauss`. A step of the links' own is `GANTT.md`'s B7b.
* A current of charges whose turns do not add: colour's three together, and the weak pair's. The angles here are of any
  group whose turns add, electric charge among them.
* A run. That a kernel's ledger keeps the law at rounding is that kernel's own test.

## RELATIONAL

The thing is the charge at a site, and what passes between it and its six neighbours. A current is not a second thing
beside the walk: it is how the walk as a whole turns when one link is turned.

## CREDIT

One walker's current, its law on the whole lattice and its response at one hop: `WalkCurrent.lean`, `LinkField.lean`,
`LinkJoin.current_is_response`; two walkers that meet: `InteractingCurrent.lean`; the words' charges:
`WordCurrent.lean`; the crew in a field on the links: `LinkCrew.lean`. A walk with exact local phases and a current that
is kept on the lattice: P. Arnault and F. Debbasch (2016); that current from the walk's action: P. Arnault and
C. Cedzich (2022); walks with exact local phases: P. Arrighi, C. Bény and T. Farrelly (2020), C. Cedzich, T. Geib,
A. H. Werner and R. F. Werner (2019). The phase on a link: R. Peierls (1933); the current as the derivative in it is the
standard definition of a lattice current. A response as a commutator: R. Kubo (1957). The law of the response:
J. C. Ward (1950), Y. Takahashi (1957).
-/
import Mathlib
import CIRISHolon.CrewSignal

namespace CIRISHolon.CrewCurrent

open Matrix Complex
open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet
open CIRISHolon.CrewBeat CIRISHolon.CrewSectors CIRISHolon.CrewReader CIRISHolon.CrewRest CIRISHolon.CrewSignal

noncomputable section

/-! ## 1. One walker: a move, a number at each site and word, and a matrix on the spin -/

section Alone

variable {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ} [NeZero n]

/-- One walker's matrix that takes the amplitude from the site `f x` to `x`, turns it by a number of the site and the
    word, and acts on the spin. -/
def leap (f : TSite n → TSite n) (φ : TSite n → ι → ℂ) (P : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix (One n ι) (One n ι) ℂ := fun s t =>
  if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * P s.2.2 t.2.2 else 0

/-- What one walker has where it stands: a number of its site and word, and a matrix on its spin. -/
def here (c : TSite n → ι → ℂ) (P : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (One n ι) (One n ι) ℂ := leap (fun x => x) c P

theorem leap_mul (f f' : TSite n → TSite n) (φ φ' : TSite n → ι → ℂ) (P P' : Matrix (Fin 2) (Fin 2) ℂ) :
    leap f φ P * leap f' φ' P' = leap (fun x => f' (f x)) (fun x w => φ x w * φ' (f x) w) (P * P') := by
  ext s t
  rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (f s.1)]
  · rw [Fintype.sum_prod_type, Finset.sum_eq_single s.2.1]
    · show ∑ c, (if f s.1 = f s.1 ∧ s.2.1 = s.2.1 then φ s.1 s.2.1 * P s.2.2 c else 0)
          * (if t.1 = f' (f s.1) ∧ t.2.1 = s.2.1 then φ' (f s.1) s.2.1 * P' c t.2.2 else 0)
        = if t.1 = f' (f s.1) ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * φ' (f s.1) s.2.1 * (P * P') s.2.2 t.2.2 else 0
      by_cases h : t.1 = f' (f s.1) ∧ t.2.1 = s.2.1
      · rw [ite_eq_left h, Matrix.mul_apply, Finset.mul_sum]
        refine Finset.sum_congr rfl fun c _ => ?_
        rw [ite_eq_left ⟨rfl, rfl⟩, ite_eq_left h]
        ring
      · rw [ite_eq_right h]
        refine Finset.sum_eq_zero fun c _ => ?_
        rw [ite_eq_right h, mul_zero]
    · intro i _ hi
      refine Finset.sum_eq_zero fun c _ => ?_
      show (if f s.1 = f s.1 ∧ i = s.2.1 then _ else (0 : ℂ)) * _ = 0
      rw [ite_eq_right fun h => hi h.2, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ _) h
  · intro y _ hy
    refine Finset.sum_eq_zero fun r _ => ?_
    show (if y = f s.1 ∧ r.1 = s.2.1 then _ else (0 : ℂ)) * _ = 0
    rw [ite_eq_right fun h => hy h.1, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ _) h

omit [Fintype ι] [NeZero n] in
theorem leap_star (f b : TSite n → TSite n) (hb : ∀ x, b (f x) = x) (hf : ∀ x, f (b x) = x) (φ : TSite n → ι → ℂ)
    (P : Matrix (Fin 2) (Fin 2) ℂ) : (leap f φ P)ᴴ = leap b (fun x w => star (φ (b x) w)) Pᴴ := by
  ext s t
  show star (if s.1 = f t.1 ∧ s.2.1 = t.2.1 then φ t.1 t.2.1 * P t.2.2 s.2.2 else 0)
    = if t.1 = b s.1 ∧ t.2.1 = s.2.1 then star (φ (b s.1) s.2.1) * star (P t.2.2 s.2.2) else 0
  by_cases h : s.1 = f t.1 ∧ s.2.1 = t.2.1
  · have h' : t.1 = b s.1 ∧ t.2.1 = s.2.1 := ⟨by rw [h.1, hb], h.2.symm⟩
    rw [ite_eq_left h, ite_eq_left h', star_mul', ← h'.1, ← h.2]
  · rw [ite_eq_right h, star_zero, ite_eq_right fun h' => h ⟨by rw [h'.1, hf], h'.2.symm⟩]

omit [Fintype ι] [NeZero n] in
theorem leap_none (f : TSite n → TSite n) (φ : TSite n → ι → ℂ) : leap f φ 0 = 0 := by
  ext s t
  show (if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * (0 : ℂ) else 0) = 0
  rw [mul_zero, ite_self]

omit [Fintype ι] [NeZero n] in
theorem leap_add (f : TSite n → TSite n) (φ φ' : TSite n → ι → ℂ) (P : Matrix (Fin 2) (Fin 2) ℂ) :
    leap f φ P + leap f φ' P = leap f (fun x w => φ x w + φ' x w) P := by
  ext s t
  show (if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * P s.2.2 t.2.2 else 0)
      + (if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ' s.1 s.2.1 * P s.2.2 t.2.2 else 0)
    = if t.1 = f s.1 ∧ t.2.1 = s.2.1 then (φ s.1 s.2.1 + φ' s.1 s.2.1) * P s.2.2 t.2.2 else 0
  split_ifs <;> ring

omit [Fintype ι] [NeZero n] in
theorem leap_spins (f : TSite n → TSite n) (φ : TSite n → ι → ℂ) (P P' : Matrix (Fin 2) (Fin 2) ℂ) :
    leap f φ P + leap f φ P' = leap f φ (P + P') := by
  ext s t
  show (if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * P s.2.2 t.2.2 else 0)
      + (if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * P' s.2.2 t.2.2 else 0)
    = if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * (P s.2.2 t.2.2 + P' s.2.2 t.2.2) else 0
  split_ifs <;> ring

omit [Fintype ι] [NeZero n] in
theorem leap_smul (c : ℂ) (f : TSite n → TSite n) (φ : TSite n → ι → ℂ) (P : Matrix (Fin 2) (Fin 2) ℂ) :
    c • leap f φ P = leap f (fun x w => c * φ x w) P := by
  ext s t
  show c * (if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * P s.2.2 t.2.2 else 0)
    = if t.1 = f s.1 ∧ t.2.1 = s.2.1 then c * φ s.1 s.2.1 * P s.2.2 t.2.2 else 0
  split_ifs <;> ring

omit [Fintype ι] [NeZero n] in
theorem leap_neg (f : TSite n → TSite n) (φ : TSite n → ι → ℂ) (P : Matrix (Fin 2) (Fin 2) ℂ) :
    -leap f φ P = leap f (fun x w => -φ x w) P := by
  ext s t
  show -(if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * P s.2.2 t.2.2 else 0)
    = if t.1 = f s.1 ∧ t.2.1 = s.2.1 then -φ s.1 s.2.1 * P s.2.2 t.2.2 else 0
  split_ifs <;> ring

/-! ### The hop, and what it takes through a field -/

/-- The charge one walker has, weighed by a number at each site. -/
def weighed (q : ι → ℤ) (g : TSite n → ℝ) : Matrix (One n ι) (One n ι) ℂ := here (fun x w => (q w : ℂ) * (g x : ℂ)) 1

/-- **What one walker's hop takes through a field `v` on the links**: its word's charge times the field's sum along the
    links the forward part crosses, less the same for the part that goes back. -/
def taken (q : ι → ℤ) (v : TLinks n ℝ) (a : Axis) (m : ℕ) : Matrix (One n ι) (One n ι) ℂ :=
  here (fun x w => (q w : ℂ) * ((talong v a m x : ℝ) : ℂ)) (Encounter.spinProj a true)
    - here (fun x w => (q w : ℂ) * ((talong v a m (tmove a (-(m : ℤ)) x) : ℝ) : ℂ)) (Encounter.spinProj a false)

/-- The steps of a number on the sites, one for each link. -/
def grad (g : TSite n → ℝ) : TLinks n ℝ := fun a x => g (tmove a 1 x) - g x

omit [NeZero n] in
theorem talong_grad (g : TSite n → ℝ) (a : Axis) (m : ℕ) (x : TSite n) :
    talong (grad g) a m x = g (tmove a (m : ℤ) x) - g x := by
  have h := talong_tgauge g (fun _ _ => (0 : ℝ)) a x m
  have e : tgauge g (fun _ _ => (0 : ℝ)) = grad g := by
    funext b y
    show (0 : ℝ) + g (tmove b 1 y) - g y = _
    rw [zero_add]
    rfl
  rw [e, talong_none, zero_add] at h
  exact h

omit [Fintype ι] [DecidableEq ι] [NeZero n] in
theorem hop_leaps (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) [DecidableEq ι] :
    (hopOne z q u a m : Matrix (One n ι) (One n ι) ℂ)
      = leap (tmove a (-(m : ℤ))) (fun x w => z (q w • talong u a m (tmove a (-(m : ℤ)) x))) (Encounter.spinProj a true)
        + leap (tmove a (m : ℤ)) (fun x w => z (q w • -(talong u a m x))) (Encounter.spinProj a false) := rfl

theorem proj_true_false (a : Axis) : Encounter.spinProj a true * Encounter.spinProj a false = 0 := spinProj_off a true

theorem proj_false_true (a : Axis) : Encounter.spinProj a false * Encounter.spinProj a true = 0 := spinProj_off a false

/-- **The charge after a hop is the charge before it and what the hop takes through the weights' steps.** -/
theorem hop_charge (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ)
    (g : TSite n → ℝ) :
    (hopOne z q u a m)ᴴ * weighed q g * hopOne z q u a m
      = weighed q g + (taken q (grad g) a m : Matrix (One n ι) _ ℂ) := by
  have split : (weighed q g : Matrix (One n ι) _ ℂ)
      = here (fun x w => (q w : ℂ) * (g x : ℂ)) (Encounter.spinProj a true)
      + here (fun x w => (q w : ℂ) * (g x : ℂ)) (Encounter.spinProj a false) := by
    unfold here
    rw [leap_spins, spinProj_whole]
    rfl
  have sT := leap_star (ι := ι) (tmove (n := n) a (-(m : ℤ))) (tmove a (m : ℤ)) (tmove_forth a _)
    (CrewRest.tmove_back a _)
    (fun x w => z (q w • talong u a m (tmove a (-(m : ℤ)) x))) (Encounter.spinProj a true)
  have sF := leap_star (ι := ι) (tmove (n := n) a (m : ℤ)) (tmove a (-(m : ℤ))) (CrewRest.tmove_back a _)
    (tmove_forth a _)
    (fun x w => z (q w • -(talong u a m x))) (Encounter.spinProj a false)
  rw [proj_herm] at sT sF
  rw [hop_leaps, Matrix.conjTranspose_add, sT, sF, split]
  unfold here taken here
  simp only [Matrix.add_mul, Matrix.mul_add, leap_mul, spinProj_sq, proj_true_false, proj_false_true,
    leap_none, add_zero, zero_add]
  rw [sub_eq_add_neg, leap_neg, add_add_add_comm, leap_add, leap_add]
  have back : ∀ x : TSite n, tmove a (-(m : ℤ)) (tmove a (m : ℤ) x) = x := CrewRest.tmove_back a _
  have forth : ∀ x : TSite n, tmove a (m : ℤ) (tmove a (-(m : ℤ)) x) = x := tmove_forth a _
  simp only [back, forth, talong_grad]
  congr 1
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
    rw [mul_right_comm, hz, one_mul, Complex.ofReal_sub]
    ring
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
    rw [mul_right_comm, hz, one_mul, Complex.ofReal_sub]
    ring

/-- The hop is itself, and then what it takes through a field, for the angles' own response. -/
theorem hop_taken (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (v : TLinks n ℝ) (a : Axis) (m : ℕ) :
    hopOne z q u a m * taken q v a m
      = leap (tmove a (-(m : ℤ))) (fun x w => z (q w • talong u a m (tmove a (-(m : ℤ)) x))
            * ((q w : ℂ) * ((talong v a m (tmove a (-(m : ℤ)) x) : ℝ) : ℂ))) (Encounter.spinProj a true)
        + leap (tmove a (m : ℤ)) (fun x w => z (q w • -(talong u a m x))
            * -((q w : ℂ) * ((talong v a m x : ℝ) : ℂ))) (Encounter.spinProj a false) := by
  rw [hop_leaps]
  unfold taken here
  have back : ∀ x : TSite n, tmove a (-(m : ℤ)) (tmove a (m : ℤ) x) = x := CrewRest.tmove_back a _
  rw [sub_eq_add_neg, leap_neg]
  simp only [Matrix.add_mul, Matrix.mul_add, leap_mul, spinProj_sq, proj_true_false, proj_false_true, leap_none,
    add_zero, zero_add, back]

end Alone

/-! ## 2. How a matrix turns as a number moves -/

section Turning

/-- **The matrix `M` turns at the rate `M'` as the number `τ` moves**, entry by entry. -/
def Turns {A B : Type} (M : ℝ → Matrix A B ℂ) (M' : Matrix A B ℂ) (τ : ℝ) : Prop :=
  ∀ i j, HasDerivAt (fun τ => M τ i j) (M' i j) τ

theorem turns_still {A B : Type} (M : Matrix A B ℂ) (τ : ℝ) : Turns (fun _ => M) 0 τ := fun i j =>
  hasDerivAt_const τ (M i j)

theorem turns_mul {A B D : Type} [Fintype B] {M : ℝ → Matrix A B ℂ} {N : ℝ → Matrix B D ℂ} {M' : Matrix A B ℂ}
    {N' : Matrix B D ℂ} {τ : ℝ} (hM : Turns M M' τ) (hN : Turns N N' τ) :
    Turns (fun τ => M τ * N τ) (M' * N τ + M τ * N') τ := fun i j => by
  have h := HasDerivAt.fun_sum (u := Finset.univ) fun b _ => (hM i b).mul (hN b j)
  rw [Finset.sum_add_distrib] at h
  exact h

theorem turns_left {A B D : Type} [Fintype B] (M : Matrix A B ℂ) {N : ℝ → Matrix B D ℂ} {N' : Matrix B D ℂ} {τ : ℝ}
    (hN : Turns N N' τ) : Turns (fun τ => M * N τ) (M * N') τ := by
  have h := turns_mul (turns_still M τ) hN
  rwa [Matrix.zero_mul, zero_add] at h

theorem turns_tens {κ σ : Type} [Fintype κ] [DecidableEq κ] [Fintype σ] [DecidableEq σ] {h : ℝ → κ → Matrix σ σ ℂ}
    {X : κ → Matrix σ σ ℂ} {τ : ℝ} (H : ∀ k, Turns (fun τ => h τ k) (h τ k * X k) τ) :
    Turns (fun τ => tens (h τ)) (tens (h τ) * ∑ k, put k (X k)) τ := fun s t => by
  have e := HasDerivAt.fun_finsetProd (u := Finset.univ) (f := fun k τ => h τ k (s k) (t k))
    (f' := fun k => (h τ k * X k) (s k) (t k)) (x := τ) fun k _ => H k (s k) (t k)
  have r : (tens (h τ) * ∑ k, put k (X k)) s t
      = ∑ k, (∏ j ∈ Finset.univ.erase k, h τ j (s j) (t j)) • (h τ k * X k) (s k) (t k) := by
    rw [Matrix.mul_sum, Matrix.sum_apply]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold put
    rw [tens_mul, tens_apply, ← Finset.mul_prod_erase _ _ (Finset.mem_univ k), Function.update_self, mul_comm,
      smul_eq_mul]
    congr 1
    refine Finset.prod_congr rfl fun j hj => ?_
    rw [Function.update_of_ne (Finset.ne_of_mem_erase hj), Matrix.mul_one]
  rw [r]
  exact e

theorem turns_add {A B : Type} {M N : ℝ → Matrix A B ℂ} {M' N' : Matrix A B ℂ} {τ : ℝ} (hM : Turns M M' τ)
    (hN : Turns N N' τ) : Turns (fun τ => M τ + N τ) (M' + N') τ := fun i j => (hM i j).add (hN i j)

/-- The phase of a whole-number charge turns at the charge times the angle's rate. -/
theorem phase_turns (k : ℤ) (α β τ : ℝ) :
    HasDerivAt (fun τ : ℝ => phaseChar (k • (α + τ * β))) (I * (phaseChar (k • (α + τ * β)) * ((k : ℂ) * (β : ℂ))))
      τ := by
  have h1 : HasDerivAt (fun τ : ℝ => k • (α + τ * β)) ((k : ℝ) * β) τ := by
    have h := (((hasDerivAt_id τ).mul_const β).const_add α).const_mul (k : ℝ)
    simpa only [zsmul_eq_mul, id, one_mul] using h
  have h2 := (h1.ofReal_comp.mul_const I).cexp
  have e : I * (phaseChar (k • (α + τ * β)) * ((k : ℂ) * (β : ℂ)))
      = Complex.exp (((k • (α + τ * β) : ℝ) : ℂ) * I) * ((((k : ℝ) * β : ℝ) : ℂ) * I) := by
    show I * (Complex.exp (((k • (α + τ * β) : ℝ) : ℂ) * I) * ((k : ℂ) * (β : ℂ))) = _
    push_cast
    ring
  rw [e]
  exact h2

/-- The same for the part that goes back: its angle runs the other way. -/
theorem phase_back (k : ℤ) (α β τ : ℝ) :
    HasDerivAt (fun τ : ℝ => phaseChar (k • -(α + τ * β)))
      (I * (phaseChar (k • -(α + τ * β)) * -((k : ℂ) * (β : ℂ)))) τ := by
  have h := phase_turns k (-α) (-β) τ
  have e : ∀ τ : ℝ, -α + τ * -β = -(α + τ * β) := fun τ => by ring
  have e' : (k : ℂ) * ((-β : ℝ) : ℂ) = -((k : ℂ) * (β : ℂ)) := by
    push_cast
    ring
  rw [e', e] at h
  have f : (fun τ : ℝ => phaseChar (k • (-α + τ * -β))) = fun τ : ℝ => phaseChar (k • -(α + τ * β)) := by
    funext τ
    rw [e]
  rw [f] at h
  exact h

variable {ι : Type} [Fintype ι] [DecidableEq ι] {n : ℕ} [NeZero n]

omit [Fintype ι] [NeZero n] in
theorem leap_turns (f : TSite n → TSite n) (φ : ℝ → TSite n → ι → ℂ) (φ' : TSite n → ι → ℂ)
    (P : Matrix (Fin 2) (Fin 2) ℂ) (τ : ℝ) (h : ∀ x w, HasDerivAt (fun τ => φ τ x w) (φ' x w) τ) :
    Turns (fun τ => leap f (φ τ) P) (leap f φ' P) τ := fun s t => by
  show HasDerivAt (fun τ => if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ τ s.1 s.2.1 * P s.2.2 t.2.2 else 0)
    (if t.1 = f s.1 ∧ t.2.1 = s.2.1 then φ' s.1 s.2.1 * P s.2.2 t.2.2 else 0) τ
  by_cases c : t.1 = f s.1 ∧ t.2.1 = s.2.1
  · simp only [ite_eq_left c]
    exact (h _ _).mul_const _
  · simp only [ite_eq_right c]
    exact hasDerivAt_const τ 0

omit [NeZero n] in
theorem talong_line (u v : TLinks n ℝ) (τ : ℝ) (a : Axis) (m : ℕ) (x : TSite n) :
    talong (u + τ • v) a m x = talong u a m x + τ * talong v a m x := by
  unfold talong
  rw [Finset.mul_sum, ← Finset.sum_add_distrib]
  rfl

/-- **ONE WALKER'S HOP TURNS, AS THE LINKS' ANGLES ARE MOVED, BY WHAT IT TAKES THROUGH THE FIELD THEY ARE MOVED BY.** -/
theorem hop_turns (q : ι → ℤ) (u v : TLinks n ℝ) (a : Axis) (m : ℕ) (τ : ℝ) :
    Turns (fun τ => (hopOne phaseChar q (u + τ • v) a m : Matrix (One n ι) (One n ι) ℂ))
      (hopOne phaseChar q (u + τ • v) a m * (I • taken q v a m)) τ := by
  rw [Matrix.mul_smul, hop_taken, smul_add, leap_smul, leap_smul]
  simp only [hop_leaps]
  refine turns_add (leap_turns _ _ _ _ τ fun x w => ?_) (leap_turns _ _ _ _ τ fun x w => ?_)
  · simp only [talong_line]
    exact phase_turns (q w) _ _ τ
  · simp only [talong_line]
    exact phase_back (q w) _ _ τ

end Turning

/-! ## 3. The crew: its charge, and what its walk takes through a field -/

section Crew

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

omit [Fintype κ] [DecidableEq κ] in
theorem put_sum {σ J : Type} [Fintype κ] [DecidableEq κ] [DecidableEq σ] (S : Finset J) (k : κ) (b : J → Matrix σ σ ℂ) :
    put k (∑ j ∈ S, b j) = (∑ j ∈ S, put k (b j) : Matrix (κ → σ) (κ → σ) ℂ) := by
  ext s t
  rw [put_apply, Matrix.sum_apply, Matrix.sum_apply, Finset.sum_mul]
  exact Finset.sum_congr rfl fun j _ => (put_apply k (b j) s t).symm

/-- **The crew's charge, weighed by a number at each site**: the sum over the walkers of each one's word's charge times
    the number where it stands. -/
def load (q : κ → ι → ℤ) (w : TSite n → ℝ) : Matrix (κ → One n ι) (κ → One n ι) ℂ := ∑ k, put k (weighed (q k) w)

/-- What the crew's hops take through a field in one sub-step. -/
def crewTaken (q : κ → ι → ℤ) (v : TLinks n ℝ) (s : SubStep) : Matrix (κ → One n ι) (κ → One n ι) ℂ :=
  ∑ k, put k (taken (q k) v s.axis s.size)

/-- **WHAT THE WALK TAKES THROUGH A FIELD `v` ON THE LINKS**, as a reading of the state before it: what each sub-step's
    hops take, read when its turn comes. -/
def flow (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (u : TLinks n G) : List SubStep → TLinks n ℝ → Matrix (κ → One n ι) (κ → One n ι) ℂ
  | [], _ => 0
  | s :: l, v => crewTaken q v s + (stepM C ϑ g m z q u s)ᴴ * flow C ϑ g m z q u l v * stepM C ϑ g m z q u s

omit [Fintype ι] [NeZero n] in
theorem weighed_diag (q : ι → ℤ) (w : TSite n → ℝ) :
    (weighed q w : Matrix (One n ι) (One n ι) ℂ) = Matrix.diagonal fun s => (q s.2.1 : ℂ) * (w s.1 : ℂ) := by
  ext s t
  show (if t.1 = s.1 ∧ t.2.1 = s.2.1
      then (q s.2.1 : ℂ) * (w s.1 : ℂ) * (1 : Matrix (Fin 2) (Fin 2) ℂ) s.2.2 t.2.2 else 0) = _
  by_cases h : s = t
  · subst h
    rw [Matrix.diagonal_apply_eq, ite_eq_left ⟨rfl, rfl⟩, Matrix.one_apply_eq, mul_one]
  · rw [Matrix.diagonal_apply_ne _ h]
    by_cases h' : t.1 = s.1 ∧ t.2.1 = s.2.1
    · have h3 : s.2.2 ≠ t.2.2 := fun e => h (Prod.ext h'.1.symm (Prod.ext h'.2.symm e))
      rw [ite_eq_left h', Matrix.one_apply_ne h3, mul_zero]
    · rw [ite_eq_right h']

theorem weighed_labels (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (q : ι → ℤ) (w : TSite n → ℝ) :
    (weighed q w : Matrix (One n ι) (One n ι) ℂ) = ∑ l : Label n ι, ((q l.2.1 : ℂ) * (w l.1 : ℂ)) • lab C l := by
  rw [← Matrix.mul_one (weighed q w), ← (lab_labels C hC hH).whole, Matrix.mul_sum]
  refine Finset.sum_congr rfl fun l _ => ?_
  rw [weighed_diag]
  ext s t
  rw [Matrix.diagonal_mul, Matrix.smul_apply, smul_eq_mul, lab_apply]
  by_cases h1 : l.1 = s.1 ∧ l.1 = t.1
  · by_cases h2 : l.2.1 = s.2.1 ∧ l.2.1 = t.2.1
    · rw [h1.1, h2.1]
    · rw [ite_eq_right h2, zero_mul, mul_zero, mul_zero, mul_zero]
  · rw [ite_eq_right h1, zero_mul, mul_zero, mul_zero]

/-- The crew's charge is a number for every choice of labels. -/
theorem load_labels (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (q : κ → ι → ℤ) (w : TSite n → ℝ) :
    (load q w : Matrix (κ → One n ι) (κ → One n ι) ℂ)
      = byLabel (lab C) fun Y : κ → Label n ι => ∑ k, (q k (Y k).2.1 : ℂ) * (w (Y k).1 : ℂ) := by
  have L := lab_labels (n := n) (ι := ι) C hC hH
  have e : (fun Y : κ → Label n ι => ∑ k, (q k (Y k).2.1 : ℂ) * (w (Y k).1 : ℂ))
      = ∑ k, ∑ l : Label n ι, ((q k l.2.1 : ℂ) * (w l.1 : ℂ))
          • fun Y : κ → Label n ι => if Y k = l then (1 : ℂ) else 0 := by
    funext Y
    simp only [Finset.sum_apply, Pi.smul_apply, smul_eq_mul, mul_ite, mul_one, mul_zero, Finset.sum_ite_eq,
      Finset.mem_univ, ite_true]
  have h : byLabel (lab C) (fun Y : κ → Label n ι => ∑ k, (q k (Y k).2.1 : ℂ) * (w (Y k).1 : ℂ))
      = labelHom L (∑ k, ∑ l : Label n ι, ((q k l.2.1 : ℂ) * (w l.1 : ℂ))
          • fun Y : κ → Label n ι => if Y k = l then (1 : ℂ) else 0) := by
    rw [← e]
    rfl
  rw [h, map_sum]
  unfold load
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [map_sum, weighed_labels C hC hH, put_sum]
  refine Finset.sum_congr rfl fun l _ => ?_
  rw [map_smul, put_smul]
  congr 1
  exact (byLabel_ind L.whole k l).symm

theorem ruleM_unit (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) : (ruleM C ϑ g m)ᴴ * ruleM C ϑ g m = (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  refine byLabel_unit (lab_labels C hC hH) ?_
  funext Y
  show star ((∏ k, readTurn ϑ m k (Y k)) * ∏ j, ∏ k, meetTurn g j k (Y j) (Y k))
    * ((∏ k, readTurn ϑ m k (Y k)) * ∏ j, ∏ k, meetTurn g j k (Y j) (Y k)) = 1
  have h1 : star (∏ k, readTurn ϑ m k (Y k)) * ∏ k, readTurn ϑ m k (Y k) = 1 := by
    rw [star_prod, ← Finset.prod_mul_distrib]
    exact Finset.prod_eq_one fun k _ => turn_star _
  have h2 : star (∏ j, ∏ k, meetTurn g j k (Y j) (Y k)) * ∏ j, ∏ k, meetTurn g j k (Y j) (Y k) = 1 := by
    rw [star_prod, ← Finset.prod_mul_distrib]
    refine Finset.prod_eq_one fun j _ => ?_
    rw [star_prod, ← Finset.prod_mul_distrib]
    exact Finset.prod_eq_one fun k _ => turn_star _
  rw [star_mul', mul_mul_mul_comm, h1, h2, mul_one]

/-- **The reads and the meetings move no charge.** -/
theorem rule_keeps_load (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (q : κ → ι → ℤ) (w : TSite n → ℝ) :
    (ruleM C ϑ g m)ᴴ * load q w * ruleM C ϑ g m = (load q w : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have c : load q w * ruleM C ϑ g m = (ruleM C ϑ g m * load q w : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
    rw [load_labels C hC hH]
    unfold ruleM
    rw [byLabel_mul (lab_labels C hC hH), byLabel_mul (lab_labels C hC hH), mul_comm]
  rw [Matrix.mul_assoc, c, ← Matrix.mul_assoc, ruleM_unit C hC hH, Matrix.one_mul]

theorem stepM_unit (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep) :
    (stepM C ϑ g m z q u s)ᴴ * stepM C ϑ g m z q u s = (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  unfold stepM
  rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc _ _ (tens _), ruleM_unit C hC hH, Matrix.one_mul]
  exact hop_unit _ fun k => hopOne_unit z hz (q k) u s.axis s.size

theorem walkM_unit (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) :
    ∀ l : List SubStep, (walkM C ϑ g m z q u l)ᴴ * walkM C ϑ g m z q u l = (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ)
  | [] => by
    show (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ)ᴴ * 1 = 1
    rw [Matrix.conjTranspose_one, Matrix.one_mul]
  | s :: l => by
    show (walkM C ϑ g m z q u l * stepM C ϑ g m z q u s)ᴴ * (walkM C ϑ g m z q u l * stepM C ϑ g m z q u s) = 1
    rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc _ _ (stepM C ϑ g m z q u s),
      walkM_unit C hC hH ϑ g m z hz q u l, Matrix.one_mul]
    exact stepM_unit C hC hH ϑ g m z hz q u s

/-- **One sub-step's charge**: what was there, and what its hops take through the weights' steps. -/
theorem step_charge (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep)
    (w : TSite n → ℝ) :
    (stepM C ϑ g m z q u s)ᴴ * load q w * stepM C ϑ g m z q u s
      = (load q w + crewTaken q (grad w) s : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have e : (stepM C ϑ g m z q u s)ᴴ * load q w * stepM C ϑ g m z q u s
      = (tens fun k => hopOne z (q k) u s.axis s.size)ᴴ * ((ruleM C ϑ g m)ᴴ * load q w * ruleM C ϑ g m)
        * tens fun k => hopOne z (q k) u s.axis s.size := by
    unfold stepM
    rw [Matrix.conjTranspose_mul]
    simp only [Matrix.mul_assoc]
  rw [e, rule_keeps_load C hC hH]
  unfold load crewTaken
  rw [Matrix.mul_sum, Matrix.sum_mul, ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [hop_through _ fun k => hopOne_unit z hz (q k) u s.axis s.size, hop_charge z hz, put_add]

/-- **THE LAW OF THE CHARGE, AT EVERY NUMBER OF WALKERS.** The charge after the walk, weighed by any number at each
    site, is the charge before it and what the walk takes through the weights' steps. -/
theorem walk_charge (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (w : TSite n → ℝ) : ∀ l : List SubStep,
    (walkM C ϑ g m z q u l)ᴴ * load q w * walkM C ϑ g m z q u l
      = (load q w + flow C ϑ g m z q u l (grad w) : Matrix (κ → One n ι) (κ → One n ι) ℂ)
  | [] => by
    show (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ)ᴴ * load q w * 1 = load q w + 0
    rw [Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one, add_zero]
  | s :: l => by
    have e : (walkM C ϑ g m z q u (s :: l))ᴴ * load q w * walkM C ϑ g m z q u (s :: l)
        = (stepM C ϑ g m z q u s)ᴴ * ((walkM C ϑ g m z q u l)ᴴ * load q w * walkM C ϑ g m z q u l)
          * stepM C ϑ g m z q u s := by
      show (walkM C ϑ g m z q u l * stepM C ϑ g m z q u s)ᴴ * load q w
        * (walkM C ϑ g m z q u l * stepM C ϑ g m z q u s) = _
      rw [Matrix.conjTranspose_mul]
      simp only [Matrix.mul_assoc]
    rw [e, walk_charge C hC hH ϑ g m z hz q u w l, Matrix.mul_add, Matrix.add_mul, step_charge C hC hH ϑ g m z hz,
      add_assoc]
    rfl

/-! ### The walk's own response -/

/-- The crew's hops turn, as the links' angles are moved, by what they take through the field the angles move by. -/
theorem step_turns (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (q : κ → ι → ℤ)
    (u v : TLinks n ℝ) (s : SubStep) (τ : ℝ) :
    Turns (fun τ => (stepM C ϑ g m phaseChar q (u + τ • v) s : Matrix (κ → One n ι) (κ → One n ι) ℂ))
      (stepM C ϑ g m phaseChar q (u + τ • v) s * (I • crewTaken q v s)) τ := by
  have h := turns_left (ruleM C ϑ g m) (turns_tens (h := fun τ k => hopOne phaseChar (q k) (u + τ • v) s.axis s.size)
    (X := fun k => I • taken (q k) v s.axis s.size) (τ := τ) fun k => hop_turns (q k) u v s.axis s.size τ)
  have e : (∑ k, put k (I • taken (q k) v s.axis s.size) : Matrix (κ → One n ι) (κ → One n ι) ℂ)
      = I • crewTaken q v s := by
    unfold crewTaken
    rw [Finset.smul_sum]
    exact Finset.sum_congr rfl fun k _ => put_smul _ _ _
  rw [e, ← Matrix.mul_assoc] at h
  exact h

theorem phase_star (θ : ℝ) : star (phaseChar θ) * phaseChar θ = 1 := by
  show (starRingEnd ℂ) (Complex.exp ((θ : ℂ) * I)) * Complex.exp ((θ : ℂ) * I) = 1
  rw [← Complex.exp_conj, ← Complex.exp_add, map_mul, Complex.conj_ofReal, Complex.conj_I]
  rw [mul_neg, neg_add_cancel, Complex.exp_zero]

/-- **THE CURRENT IS THE WALK'S OWN RESPONSE.** Move the angles of the links along a field `v`, and the walk turns by
    `i` times what it takes through `v`. This is exact at every strength of the field already on the links. -/
theorem walk_turns (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (q : κ → ι → ℤ) (u v : TLinks n ℝ) (τ : ℝ) : ∀ l : List SubStep,
    Turns (fun τ => (walkM C ϑ g m phaseChar q (u + τ • v) l : Matrix (κ → One n ι) (κ → One n ι) ℂ))
      (walkM C ϑ g m phaseChar q (u + τ • v) l * (I • flow C ϑ g m phaseChar q (u + τ • v) l v)) τ
  | [] => by
    have h := turns_still (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) τ
    have e : walkM C ϑ g m phaseChar q (u + τ • v) [] * (I • flow C ϑ g m phaseChar q (u + τ • v) [] v)
        = (0 : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
      show (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) * (I • (0 : Matrix (κ → One n ι) (κ → One n ι) ℂ)) = 0
      rw [smul_zero, Matrix.mul_zero]
    rw [e]
    exact h
  | s :: l => by
    have h := turns_mul (walk_turns C hC hH ϑ g m q u v τ l) (step_turns C ϑ g m q u v s τ)
    have S := _root_.mul_eq_one_comm.mp (stepM_unit C hC hH ϑ g m phaseChar phase_star q (u + τ • v) s)
    have e : walkM C ϑ g m phaseChar q (u + τ • v) (s :: l) * (I • flow C ϑ g m phaseChar q (u + τ • v) (s :: l) v)
        = walkM C ϑ g m phaseChar q (u + τ • v) l * (I • flow C ϑ g m phaseChar q (u + τ • v) l v)
            * stepM C ϑ g m phaseChar q (u + τ • v) s
          + walkM C ϑ g m phaseChar q (u + τ • v) l
              * (stepM C ϑ g m phaseChar q (u + τ • v) s * (I • crewTaken q v s)) := by
      show walkM C ϑ g m phaseChar q (u + τ • v) l * stepM C ϑ g m phaseChar q (u + τ • v) s
          * (I • (crewTaken q v s + (stepM C ϑ g m phaseChar q (u + τ • v) s)ᴴ
              * flow C ϑ g m phaseChar q (u + τ • v) l v * stepM C ϑ g m phaseChar q (u + τ • v) s)) = _
      generalize stepM C ϑ g m phaseChar q (u + τ • v) s = T at S ⊢
      generalize walkM C ϑ g m phaseChar q (u + τ • v) l = W
      generalize flow C ϑ g m phaseChar q (u + τ • v) l v = J
      generalize crewTaken q v s = K
      have r : W * T * (Tᴴ * J * T) = W * J * T := by
        calc W * T * (Tᴴ * J * T) = W * (T * Tᴴ) * J * T := by simp only [Matrix.mul_assoc]
          _ = W * J * T := by rw [S, Matrix.mul_one]
      rw [smul_add, Matrix.mul_add, Matrix.mul_smul, Matrix.mul_smul, r, Matrix.mul_smul, Matrix.mul_smul,
        Matrix.smul_mul, Matrix.mul_smul, Matrix.mul_assoc W T K, add_comm]
    rw [e]
    exact h

/-! ## 4. The current through one link, and the law at each site -/

/-- The field that is one on the link from `y` forward along `a`, and nothing elsewhere. -/
def linkAt (a : Axis) (y : TSite n) : TLinks n ℝ := fun b x => if b = a ∧ x = y then 1 else 0

/-- The weight that is one at the site `y`, and nothing elsewhere. -/
def siteAt (y : TSite n) : TSite n → ℝ := fun x => if x = y then 1 else 0

/-- **The crew's charge at a site.** -/
def density (q : κ → ι → ℤ) (y : TSite n) : Matrix (κ → One n ι) (κ → One n ι) ℂ := load q (siteAt y)

/-- **THE CREW'S CURRENT THROUGH A LINK**, over a walk: what the walk takes through that link. -/
def current (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (u : TLinks n G) (l : List SubStep) (a : Axis) (y : TSite n) : Matrix (κ → One n ι) (κ → One n ι) ℂ :=
  flow C ϑ g m z q u l (linkAt a y)

omit [Fintype ι] [NeZero n] in
theorem taken_add (q : ι → ℤ) (v v' : TLinks n ℝ) (a : Axis) (m : ℕ) :
    (taken q (v + v') a m : Matrix (One n ι) (One n ι) ℂ) = taken q v a m + taken q v' a m := by
  have t : ∀ x : TSite n, talong (v + v') a m x = talong v a m x + talong v' a m x := fun x =>
    Finset.sum_add_distrib
  unfold taken here
  rw [sub_eq_add_neg, sub_eq_add_neg, sub_eq_add_neg, leap_neg, leap_neg, leap_neg, add_add_add_comm, leap_add,
    leap_add]
  congr 1
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
    rw [t, Complex.ofReal_add]
    ring
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
    rw [t, Complex.ofReal_add]
    ring

omit [Fintype ι] [NeZero n] in
theorem taken_smul (q : ι → ℤ) (c : ℝ) (v : TLinks n ℝ) (a : Axis) (m : ℕ) :
    (taken q (c • v) a m : Matrix (One n ι) (One n ι) ℂ) = (c : ℂ) • taken q v a m := by
  have t : ∀ x : TSite n, talong (c • v) a m x = c * talong v a m x := fun x => (Finset.mul_sum _ _ _).symm
  unfold taken here
  rw [smul_sub, leap_smul, leap_smul]
  congr 1
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
    rw [t, Complex.ofReal_mul]
    ring
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
    rw [t, Complex.ofReal_mul]
    ring

/-- What a walk takes through a field, as a straight-line map of the field. -/
def flowMap (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (u : TLinks n G) : List SubStep → TLinks n ℝ →ₗ[ℝ] Matrix (κ → One n ι) (κ → One n ι) ℂ
  | [] => 0
  | s :: l =>
    { toFun := fun v => crewTaken q v s + (stepM C ϑ g m z q u s)ᴴ * flowMap C ϑ g m z q u l v * stepM C ϑ g m z q u s
      map_add' := fun v v' => by
        have e : (crewTaken q (v + v') s : Matrix (κ → One n ι) (κ → One n ι) ℂ)
            = crewTaken q v s + crewTaken q v' s := by
          unfold crewTaken
          rw [← Finset.sum_add_distrib]
          exact Finset.sum_congr rfl fun k _ => by rw [taken_add, put_add]
        rw [e, map_add, Matrix.mul_add, Matrix.add_mul, add_add_add_comm]
      map_smul' := fun c v => by
        have e : (crewTaken q (c • v) s : Matrix (κ → One n ι) (κ → One n ι) ℂ) = (c : ℂ) • crewTaken q v s := by
          unfold crewTaken
          rw [Finset.smul_sum]
          exact Finset.sum_congr rfl fun k _ => by rw [taken_smul, put_smul]
        rw [e, map_smul, RingHom.id_apply, smul_add, Matrix.mul_smul, Matrix.smul_mul]
        rfl }

theorem flowMap_apply (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) (v : TLinks n ℝ) : ∀ l : List SubStep,
    flowMap C ϑ g m z q u l v = (flow C ϑ g m z q u l v : Matrix (κ → One n ι) (κ → One n ι) ℂ)
  | [] => rfl
  | s :: l => by
    show crewTaken q v s + (stepM C ϑ g m z q u s)ᴴ * flowMap C ϑ g m z q u l v * stepM C ϑ g m z q u s = _
    rw [flowMap_apply C ϑ g m z q u v l]
    rfl

/-- **What a walk takes through a field is the sum over the links of the field there times the current there.** -/
theorem flow_links (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) (l : List SubStep) (v : TLinks n ℝ) :
    flow C ϑ g m z q u l v
      = (∑ a, ∑ y, (v a y : ℂ) • current C ϑ g m z q u l a y : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have e : v = ∑ a, ∑ y, v a y • linkAt a y := by
    funext b x
    simp only [Finset.sum_apply, Pi.smul_apply, linkAt, smul_eq_mul, mul_ite, mul_one, mul_zero]
    rw [Finset.sum_eq_single b, Finset.sum_eq_single x]
    · rw [ite_eq_left ⟨rfl, rfl⟩]
    · intro y _ hy
      rw [ite_eq_right fun h => hy h.2.symm]
    · intro h
      exact absurd (Finset.mem_univ _) h
    · intro a _ ha
      exact Finset.sum_eq_zero fun y _ => ite_eq_right fun h => ha h.1.symm
    · intro h
      exact absurd (Finset.mem_univ _) h
  have h := congrArg (flowMap C ϑ g m z q u l) e
  rw [map_sum] at h
  simp only [map_sum, map_smul, flowMap_apply] at h
  exact h

omit [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [NeZero n] in
/-- The steps of one site's weight: the link that comes into it, less the link that goes out, along each axis. -/
theorem grad_siteAt (y : TSite n) : grad (siteAt y) = ∑ a, (linkAt a (tmove a (-1) y) - linkAt a y) := by
  funext b x
  have e : (tmove b 1 x = y) = (x = tmove b (-1) y) := propext
    ⟨fun h => by rw [← h, CrewRest.tmove_back], fun h => by rw [h, tmove_forth]⟩
  simp only [grad, siteAt, Finset.sum_apply, Pi.sub_apply, linkAt, e]
  rw [Finset.sum_eq_single b]
  · simp only [true_and]
  · intro a _ ha
    rw [ite_eq_right fun h => ha h.1.symm, ite_eq_right fun h => ha h.1.symm, sub_self]
  · intro h
    exact absurd (Finset.mem_univ _) h

/-- **THE LOCAL LAW OF THE CHARGE, AT EVERY SITE AND EVERY NUMBER OF WALKERS.** The charge at a site after the walk is
    the charge there before it, and the current in through the three links that come to it, less the current out through
    the three that leave it. -/
theorem local_law (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (l : List SubStep) (y : TSite n) :
    (walkM C ϑ g m z q u l)ᴴ * density q y * walkM C ϑ g m z q u l
      = (density q y + ∑ a, (current C ϑ g m z q u l a (tmove a (-1) y) - current C ϑ g m z q u l a y)
          : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have h := walk_charge C hC hH ϑ g m z hz q u (siteAt y) l
  rw [grad_siteAt, ← flowMap_apply, map_sum] at h
  simp only [map_sub, flowMap_apply] at h
  exact h

/-- **The whole charge is kept**, exactly, by every walk of the crew. -/
theorem whole_kept (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (l : List SubStep) :
    (walkM C ϑ g m z q u l)ᴴ * load q (fun _ => 1) * walkM C ϑ g m z q u l
      = (load q fun _ => 1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have e : grad (fun _ : TSite n => (1 : ℝ)) = 0 := by
    funext a x
    exact sub_self _
  rw [walk_charge C hC hH ϑ g m z hz q u, e, ← flowMap_apply, map_zero, add_zero]

/-- **The current is the walk's response to one link's angle**: turn the angle of the link from `y` along `a`, and the
    walk turns by `i` times its current there. -/
theorem current_is_response (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (q : κ → ι → ℤ) (u : TLinks n ℝ) (l : List SubStep) (a : Axis) (y : TSite n) :
    Turns (fun τ => (walkM C ϑ g m phaseChar q (u + τ • linkAt a y) l : Matrix (κ → One n ι) (κ → One n ι) ℂ))
      (walkM C ϑ g m phaseChar q u l * (I • current C ϑ g m phaseChar q u l a y)) 0 := by
  have h := walk_turns C hC hH ϑ g m q u (linkAt a y) 0 l
  rw [zero_smul, add_zero] at h
  exact h

/-- No other matrix is the walk's response to that link's angle. -/
theorem current_unique (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (q : κ → ι → ℤ) (u : TLinks n ℝ) (l : List SubStep) (a : Axis) (y : TSite n)
    (J : Matrix (κ → One n ι) (κ → One n ι) ℂ)
    (h : Turns (fun τ => (walkM C ϑ g m phaseChar q (u + τ • linkAt a y) l : Matrix (κ → One n ι) (κ → One n ι) ℂ))
      (walkM C ϑ g m phaseChar q u l * (I • J)) 0) : J = current C ϑ g m phaseChar q u l a y := by
  have e : walkM C ϑ g m phaseChar q u l * (I • J)
      = walkM C ϑ g m phaseChar q u l * (I • current C ϑ g m phaseChar q u l a y) := by
    ext i j
    exact (h i j).unique (current_is_response C hC hH ϑ g m q u l a y i j)
  have U := walkM_unit C hC hH ϑ g m phaseChar phase_star q u l
  have e' := congrArg (fun M => (walkM C ϑ g m phaseChar q u l)ᴴ * M) e
  simp only [← Matrix.mul_assoc, U, Matrix.one_mul] at e'
  exact smul_right_injective _ Complex.I_ne_zero e'

/-! ### The current is a reading -/

omit [Fintype ι] [NeZero n] in
theorem here_herm (c : TSite n → ι → ℝ) (P : Matrix (Fin 2) (Fin 2) ℂ) (hP : Pᴴ = P) :
    (here (fun x w => ((c x w : ℝ) : ℂ)) P : Matrix (One n ι) (One n ι) ℂ)ᴴ
      = here (fun x w => ((c x w : ℝ) : ℂ)) P := by
  unfold here
  rw [leap_star (fun x => x) (fun x => x) (fun _ => rfl) (fun _ => rfl), hP]
  refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
  exact Complex.conj_ofReal _

omit [Fintype ι] [NeZero n] in
theorem taken_herm (q : ι → ℤ) (v : TLinks n ℝ) (a : Axis) (m : ℕ) :
    (taken q v a m : Matrix (One n ι) (One n ι) ℂ)ᴴ = taken q v a m := by
  have c : ∀ f : TSite n → ℝ, (fun (x : TSite n) (w : ι) => (q w : ℂ) * ((f x : ℝ) : ℂ))
      = fun x w => (((q w : ℝ) * f x : ℝ) : ℂ) := fun f => by
    funext x w
    push_cast
    ring
  unfold taken
  rw [Matrix.conjTranspose_sub, c (fun x => talong v a m x), c (fun x => talong v a m (tmove a (-(m : ℤ)) x)),
    here_herm _ _ (proj_herm a true), here_herm _ _ (proj_herm a false)]

/-- **What the walk takes through a field is a reading**: it is its own mirror. -/
theorem flow_herm (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) (v : TLinks n ℝ) : ∀ l : List SubStep,
    (flow C ϑ g m z q u l v)ᴴ = (flow C ϑ g m z q u l v : Matrix (κ → One n ι) (κ → One n ι) ℂ)
  | [] => Matrix.conjTranspose_zero
  | s :: l => by
    have e : (crewTaken q v s : Matrix (κ → One n ι) (κ → One n ι) ℂ)ᴴ = crewTaken q v s := by
      unfold crewTaken
      rw [Matrix.conjTranspose_sum]
      exact Finset.sum_congr rfl fun k _ => by rw [put_star, taken_herm]
    show (crewTaken q v s + (stepM C ϑ g m z q u s)ᴴ * flow C ϑ g m z q u l v * stepM C ϑ g m z q u s)ᴴ = _
    rw [Matrix.conjTranspose_add, e, Matrix.conjTranspose_mul, Matrix.conjTranspose_mul,
      Matrix.conjTranspose_conjTranspose, flow_herm C ϑ g m z q u v l, ← Matrix.mul_assoc]
    rfl

theorem turns_star {A B : Type} {M : ℝ → Matrix A B ℂ} {M' : Matrix A B ℂ} {τ : ℝ} (hM : Turns M M' τ) :
    Turns (fun τ => (M τ)ᴴ) M'ᴴ τ := fun i j => (hM j i).star

/-- **WHAT ANY READING TAKEN AFTER THE WALK ANSWERS TO THE LINKS' ANGLES**: `i` times its commutator with what the walk
    takes through the field they are moved by. The walk feels light through its current and through nothing else. -/
theorem reading_turns (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (q : κ → ι → ℤ) (u v : TLinks n ℝ) (l : List SubStep) (O : Matrix (κ → One n ι) (κ → One n ι) ℂ) :
    Turns (fun τ => (walkM C ϑ g m phaseChar q (u + τ • v) l)ᴴ * O * walkM C ϑ g m phaseChar q (u + τ • v) l)
      (I • ((walkM C ϑ g m phaseChar q u l)ᴴ * O * walkM C ϑ g m phaseChar q u l * flow C ϑ g m phaseChar q u l v
        - flow C ϑ g m phaseChar q u l v
          * ((walkM C ϑ g m phaseChar q u l)ᴴ * O * walkM C ϑ g m phaseChar q u l))) 0 := by
  have h := walk_turns C hC hH ϑ g m q u v 0 l
  have t := turns_mul (turns_mul (turns_star h) (turns_still O 0)) h
  simp only [zero_smul, add_zero, Matrix.mul_zero] at t
  have e : ((walkM C ϑ g m phaseChar q u l * (I • flow C ϑ g m phaseChar q u l v))ᴴ * O) * walkM C ϑ g m phaseChar q u l
      + (walkM C ϑ g m phaseChar q u l)ᴴ * O * (walkM C ϑ g m phaseChar q u l * (I • flow C ϑ g m phaseChar q u l v))
      = I • ((walkM C ϑ g m phaseChar q u l)ᴴ * O * walkM C ϑ g m phaseChar q u l * flow C ϑ g m phaseChar q u l v
        - flow C ϑ g m phaseChar q u l v * ((walkM C ϑ g m phaseChar q u l)ᴴ * O * walkM C ϑ g m phaseChar q u l)) := by
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_smul, flow_herm, Complex.star_def, Complex.conj_I]
    simp only [Matrix.mul_smul, Matrix.smul_mul, neg_smul, Matrix.neg_mul, Matrix.mul_assoc, smul_sub]
    abel
  rw [e] at t
  exact t

/-! ### How much charge, and how fast -/

omit [Fintype ι] [NeZero n] in
/-- **Which links one walker's hop takes its charge through**: the forward part carries its word's charge once through
    each link it crosses, and the part that goes back carries it the other way. `k` is how far along the hop the link
    is. -/
theorem taken_link (q : ι → ℤ) (a : Axis) (y : TSite n) (m : ℕ) (s t : One n ι) :
    taken q (linkAt a y) a m s t
      = if t.1 = s.1 ∧ t.2.1 = s.2.1 then
          (q s.2.1 : ℂ) * ((((Finset.range m).filter fun k : ℕ => tmove a (k : ℤ) s.1 = y).card : ℂ)
              * Encounter.spinProj a true s.2.2 t.2.2
            - (((Finset.range m).filter fun k : ℕ => tmove a (k : ℤ) (tmove a (-(m : ℤ)) s.1) = y).card : ℂ)
              * Encounter.spinProj a false s.2.2 t.2.2)
        else 0 := by
  have c : ∀ x : TSite n, ((talong (linkAt a y) a m x : ℝ) : ℂ)
      = (((Finset.range m).filter fun k : ℕ => tmove a (k : ℤ) x = y).card : ℂ) := fun x => by
    have e : talong (linkAt a y) a m x = ∑ k ∈ Finset.range m, if tmove a (k : ℤ) x = y then (1 : ℝ) else 0 :=
      Finset.sum_congr rfl fun k _ => by
        show (if a = a ∧ tmove a (k : ℤ) x = y then (1 : ℝ) else 0) = _
        simp only [true_and]
    rw [e, Finset.sum_boole, Complex.ofReal_natCast]
  show (if t.1 = s.1 ∧ t.2.1 = s.2.1 then (q s.2.1 : ℂ) * ((talong (linkAt a y) a m s.1 : ℝ) : ℂ)
        * Encounter.spinProj a true s.2.2 t.2.2 else 0)
      - (if t.1 = s.1 ∧ t.2.1 = s.2.1 then (q s.2.1 : ℂ)
        * ((talong (linkAt a y) a m (tmove a (-(m : ℤ)) s.1) : ℝ) : ℂ) * Encounter.spinProj a false s.2.2 t.2.2
        else 0) = _
  by_cases h : t.1 = s.1 ∧ t.2.1 = s.2.1
  · rw [ite_eq_left h, ite_eq_left h, ite_eq_left h, c, c]
    ring
  · rw [ite_eq_right h, ite_eq_right h, ite_eq_right h, sub_zero]

/-- The part of one walker's wave that goes forward along `a` (`b` true) or back (`b` false), at a site and a word. -/
def part (a : Axis) (b : Bool) (φ : One n ι → ℂ) (x : TSite n) (w : ι) : Fin 2 → ℂ :=
  Encounter.spinProj a b *ᵥ fun i => φ (x, w, i)

/-- How much of one walker is in that part, there. -/
def amount (a : Axis) (b : Bool) (φ : One n ι → ℂ) (x : TSite n) (w : ι) : ℂ := star (part a b φ x w) ⬝ᵥ part a b φ x w

theorem here_mean (c : TSite n → ι → ℂ) (a : Axis) (b : Bool) (φ : One n ι → ℂ) :
    star φ ⬝ᵥ (here c (Encounter.spinProj a b) *ᵥ φ) = ∑ x, ∑ w, c x w * amount a b φ x w := by
  have inner : ∀ x w i, (here c (Encounter.spinProj a b) *ᵥ φ) (x, w, i) = c x w * part a b φ x w i := fun x w i => by
    unfold part
    simp only [Matrix.mulVec, dotProduct]
    rw [Fintype.sum_prod_type, Finset.sum_eq_single x, Fintype.sum_prod_type, Finset.sum_eq_single w]
    · rw [Finset.mul_sum]
      refine Finset.sum_congr rfl fun j _ => ?_
      show (if x = x ∧ w = w then c x w * Encounter.spinProj a b i j else 0) * φ (x, w, j) = _
      rw [ite_eq_left ⟨rfl, rfl⟩, mul_assoc]
    · intro w' _ hw
      refine Finset.sum_eq_zero fun j _ => ?_
      show (if x = x ∧ w' = w then c x w * Encounter.spinProj a b i j else 0) * φ (x, w', j) = 0
      rw [ite_eq_right fun h => hw h.2, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ _) h
    · intro x' _ hx
      refine Finset.sum_eq_zero fun r _ => ?_
      show (if x' = x ∧ r.1 = w then c x w * Encounter.spinProj a b i r.2 else 0) * φ (x', r) = 0
      rw [ite_eq_right fun h => hx h.1, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ _) h
  have square : ∀ x w, ∑ i, star (φ (x, w, i)) * part a b φ x w i = amount a b φ x w := fun x w => by
    have e : star (part a b φ x w) ⬝ᵥ part a b φ x w
        = star (fun i => φ (x, w, i))
            ⬝ᵥ ((Encounter.spinProj a b)ᴴ * Encounter.spinProj a b) *ᵥ fun i => φ (x, w, i) := by
      unfold part
      rw [Matrix.star_mulVec, ← Matrix.dotProduct_mulVec, Matrix.mulVec_mulVec]
    unfold amount
    rw [e, proj_herm, spinProj_sq]
    rfl
  simp only [dotProduct, Pi.star_apply]
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun x _ => ?_
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [← square, Finset.mul_sum]
  refine Finset.sum_congr rfl fun i _ => ?_
  rw [inner]
  ring

/-- A sum over the sites of a field's count along a hop is a sum over the hop of the sites that reach the link. -/
theorem count_sites (a : Axis) (y : TSite n) (m : ℕ) (d : ℤ) (f : TSite n → ℂ) :
    ∑ x, ((talong (linkAt a y) a m (tmove a d x) : ℝ) : ℂ) * f x
      = ∑ k ∈ Finset.range m, f (tmove a (-((k : ℤ) + d)) y) := by
  have e : ∀ x : TSite n, ((talong (linkAt a y) a m (tmove a d x) : ℝ) : ℂ) * f x
      = ∑ k ∈ Finset.range m, if x = tmove a (-((k : ℤ) + d)) y then f x else 0 := fun x => by
    have i : ∀ k : ℕ, (tmove a (k : ℤ) (tmove a d x) = y) = (x = tmove a (-((k : ℤ) + d)) y) := fun k => by
      have e1 : d + ((k : ℤ) + -((k : ℤ) + d)) = 0 := by ring
      have e2 : -((k : ℤ) + d) + (d + (k : ℤ)) = 0 := by ring
      refine propext ⟨fun h => ?_, fun h => ?_⟩
      · rw [← h, tmove_tmove, tmove_tmove, e1, tmove_zero]
      · rw [h, tmove_tmove, tmove_tmove, e2, tmove_zero]
    have t : talong (linkAt a y) a m (tmove a d x)
        = ∑ k ∈ Finset.range m, if x = tmove a (-((k : ℤ) + d)) y then (1 : ℝ) else 0 :=
      Finset.sum_congr rfl fun k _ => by
        show (if a = a ∧ tmove a (k : ℤ) (tmove a d x) = y then (1 : ℝ) else 0) = _
        simp only [true_and, i]
    rw [t, Complex.ofReal_sum, Finset.sum_mul]
    refine Finset.sum_congr rfl fun k _ => ?_
    split_ifs <;> simp
  simp only [e]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [Finset.sum_ite_eq', ite_eq_left (Finset.mem_univ _)]

omit [DecidableEq ι] in
theorem count_fwd (q : ι → ℤ) (a : Axis) (y : TSite n) (m : ℕ) (F : TSite n → ι → ℂ) :
    ∑ x, ∑ w, (q w : ℂ) * ((talong (linkAt a y) a m x : ℝ) : ℂ) * F x w
      = ∑ w, (q w : ℂ) * ∑ k ∈ Finset.range m, F (tmove a (-(k : ℤ)) y) w := by
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun w _ => ?_
  have h := count_sites a y m 0 fun x => F x w
  simp only [tmove_zero, add_zero] at h
  rw [← h, Finset.mul_sum]
  exact Finset.sum_congr rfl fun x _ => mul_assoc _ _ _

omit [DecidableEq ι] in
theorem count_bwd (q : ι → ℤ) (a : Axis) (y : TSite n) (m : ℕ) (F : TSite n → ι → ℂ) :
    ∑ x, ∑ w, (q w : ℂ) * ((talong (linkAt a y) a m (tmove a (-(m : ℤ)) x) : ℝ) : ℂ) * F x w
      = ∑ w, (q w : ℂ) * ∑ k ∈ Finset.range m, F (tmove a ((k : ℤ) + 1) y) w := by
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun w _ => ?_
  have h := count_sites a y m (-(m : ℤ)) fun x => F x w
  have t : ∑ k ∈ Finset.range m, F (tmove a (-((k : ℤ) + -(m : ℤ))) y) w
      = ∑ k ∈ Finset.range m, F (tmove a ((k : ℤ) + 1) y) w := by
    rw [← Finset.sum_range_reflect]
    refine Finset.sum_congr rfl fun k hk => ?_
    have hk' := Finset.mem_range.mp hk
    have c : -(((m - 1 - k : ℕ) : ℤ) + -(m : ℤ)) = (k : ℤ) + 1 := by omega
    rw [c]
  rw [← t, ← h, Finset.mul_sum]
  exact Finset.sum_congr rfl fun x _ => mul_assoc _ _ _

/-- **THE CURRENT OF ONE HOP THROUGH ONE LINK, TERM BY TERM**: each word's charge times what the forward part brings
    from the `m` sites up to the link, less what the part that goes back brings from the `m` sites past it. This is the
    sum a kernel adds to the link's ledger at the hop. -/
theorem taken_mean (q : ι → ℤ) (a : Axis) (y : TSite n) (m : ℕ) (φ : One n ι → ℂ) :
    star φ ⬝ᵥ (taken q (linkAt a y) a m *ᵥ φ)
      = ∑ w, (q w : ℂ) * ∑ k ∈ Finset.range m,
          (amount a true φ (tmove a (-(k : ℤ)) y) w - amount a false φ (tmove a ((k : ℤ) + 1) y) w) := by
  have h1 := count_fwd q a y m fun x w => amount a true φ x w
  have h2 := count_bwd q a y m fun x w => amount a false φ x w
  unfold taken
  rw [Matrix.sub_mulVec, dotProduct_sub, here_mean, here_mean, h1, h2, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [Finset.sum_sub_distrib, mul_sub]

/-- The field that is one on every link along `a`. -/
def along (a : Axis) : TLinks n ℝ := fun b _ => if b = a then 1 else 0

omit [Fintype ι] [NeZero n] in
/-- **The whole current of one hop is its charge times its length times the spin along its axis.** -/
theorem taken_along (q : ι → ℤ) (a b : Axis) (m : ℕ) :
    (taken q (along a) b m : Matrix (One n ι) (One n ι) ℂ)
      = if b = a then here (fun _ w => (m : ℂ) * (q w : ℂ)) (Encounter.pauli b) else 0 := by
  have t : ∀ x : TSite n, talong (along a) b m x = if b = a then (m : ℝ) else 0 := fun x => by
    show ∑ k ∈ Finset.range m, (if b = a then (1 : ℝ) else 0) = _
    rw [Finset.sum_const, Finset.card_range, nsmul_eq_mul, mul_ite, mul_one, mul_zero]
  have p : Encounter.spinProj b true - Encounter.spinProj b false = Encounter.pauli b := by
    unfold Encounter.spinProj
    simp only [ite_true, Bool.false_eq_true, ite_false]
    module
  have n' : ∀ (φ : TSite n → ι → ℂ), (leap (fun x => x) φ (Encounter.spinProj b true)
      - leap (fun x => x) φ (Encounter.spinProj b false) : Matrix (One n ι) (One n ι) ℂ)
      = leap (fun x => x) φ (Encounter.pauli b) := fun φ => by
    rw [← p]
    ext s t
    show (if t.1 = s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * Encounter.spinProj b true s.2.2 t.2.2 else 0)
        - (if t.1 = s.1 ∧ t.2.1 = s.2.1 then φ s.1 s.2.1 * Encounter.spinProj b false s.2.2 t.2.2 else 0)
      = if t.1 = s.1 ∧ t.2.1 = s.2.1
          then φ s.1 s.2.1 * (Encounter.spinProj b true s.2.2 t.2.2 - Encounter.spinProj b false s.2.2 t.2.2) else 0
    split_ifs <;> ring
  unfold taken here
  simp only [t]
  rw [n']
  by_cases h : b = a
  · simp only [ite_eq_left h, Complex.ofReal_natCast, mul_comm]
  · simp only [ite_eq_right h, Complex.ofReal_zero, mul_zero]
    ext s t
    show (if t.1 = s.1 ∧ t.2.1 = s.2.1 then (0 : ℂ) * _ else 0) = 0
    rw [zero_mul, ite_self]

/-- **The current summed over the links of one axis is what the walk takes through the field that is one along it.** -/
theorem current_along (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) (l : List SubStep) (a : Axis) :
    ∑ y, current C ϑ g m z q u l a y = (flow C ϑ g m z q u l (along a) : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  rw [flow_links, Finset.sum_eq_single a]
  · refine Finset.sum_congr rfl fun y _ => ?_
    unfold along
    rw [ite_eq_left rfl, Complex.ofReal_one, one_smul]
  · intro b _ hb
    refine Finset.sum_eq_zero fun y _ => ?_
    unfold along
    rw [ite_eq_right hb, Complex.ofReal_zero, zero_smul]
  · intro h
    exact absurd (Finset.mem_univ _) h

/-! ## 5. Where the current is read -/

omit [Fintype ι] [NeZero n] in
/-- What one hop takes through a link is read on the walker within the hop of that link. -/
theorem taken_inside (q : ι → ℤ) (a b : Axis) (y : TSite n) (m : ℕ) :
    Inside (fun s : One n ι => s.1) (wide (fun c => if c = b then m else 0) {y}) (taken q (linkAt a y) b m) := by
  have near : ∀ x : TSite n, talong (linkAt a y) b m x ≠ 0 → ∃ k : ℕ, k < m ∧ tmove b (k : ℤ) x = y := fun x hx => by
    obtain ⟨k, hk, h⟩ := Finset.exists_ne_zero_of_sum_ne_zero hx
    refine ⟨k, Finset.mem_range.mp hk, ?_⟩
    by_contra hne
    exact h (ite_eq_right fun e => hne e.2)
  intro s t h
  have place : t.1 = s.1 := by
    by_contra hne
    refine h ?_
    show (if t.1 = s.1 ∧ t.2.1 = s.2.1 then _ else (0 : ℂ)) - (if t.1 = s.1 ∧ t.2.1 = s.2.1 then _ else (0 : ℂ)) = 0
    rw [ite_eq_right fun e => hne e.1, ite_eq_right fun e => hne e.1, sub_zero]
  have hs : s.1 ∈ wide (fun c => if c = b then m else 0) ({y} : Set (TSite n)) := by
    by_cases h1 : talong (linkAt a y) b m s.1 = 0
    · by_cases h2 : talong (linkAt a y) b m (tmove b (-(m : ℤ)) s.1) = 0
      · refine absurd ?_ h
        show (if t.1 = s.1 ∧ t.2.1 = s.2.1
              then (q s.2.1 : ℂ) * ((talong (linkAt a y) b m s.1 : ℝ) : ℂ) * _ else (0 : ℂ))
          - (if t.1 = s.1 ∧ t.2.1 = s.2.1
              then (q s.2.1 : ℂ) * ((talong (linkAt a y) b m (tmove b (-(m : ℤ)) s.1) : ℝ) : ℂ) * _ else (0 : ℂ)) = 0
        rw [h1, h2, Complex.ofReal_zero, mul_zero, zero_mul, zero_mul, ite_self, sub_zero]
      · obtain ⟨k, hk, e⟩ := near _ h2
        rw [tmove_tmove] at e
        have e' : s.1 = tmove b (-(-(m : ℤ) + (k : ℤ))) y := by rw [← e, CrewRest.tmove_back]
        rw [e']
        exact moved_wide (Set.mem_singleton y) b _ (by omega)
    · obtain ⟨k, hk, e⟩ := near _ h1
      have e' : s.1 = tmove b (-(k : ℤ)) y := by rw [← e, CrewRest.tmove_back]
      rw [e']
      exact moved_wide (Set.mem_singleton y) b _ (by omega)
  refine ⟨hs, ?_⟩
  show t.1 ∈ _
  rw [place]
  exact hs

/-- **THE CURRENT THROUGH A LINK IS READ WITHIN THE WALK'S REACH OF IT.** -/
theorem current_reach (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis)
    (y : TSite n) : ∀ l : List SubStep,
    current C ϑ g m z q u l a y ∈ doings κ (fun s : One n ι => s.1) (wide (span l) {y})
  | [] => zero_mem _
  | s :: l => by
    have here' : crewTaken q (linkAt a y) s ∈ doings κ (fun s : One n ι => s.1) (wide (span (s :: l)) {y}) := by
      refine sum_mem fun k _ => ?_
      refine doings_mono (wide_mono (fun b => ?_) _)
        (Algebra.subset_adjoin ⟨k, _, taken_inside (q k) a s.axis y s.size, rfl⟩)
      show (if b = s.axis then s.size else 0) ≤ (if b = s.axis then s.size else 0) + span l b
      exact Nat.le_add_right _ _
    have later := takes_step C hC hH ϑ g m z hz q u s (wide (span l) {y}) _ (current_reach C hC hH ϑ g m z hz q u a y l)
    exact add_mem here' (doings_mono (wide_wide _ _ _) later)

/-! ## 6. The current does not see how the phases are set -/

omit [Fintype ι] [NeZero n] [Fintype κ] [DecidableEq κ] in
theorem phase_mirror (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (h : G) : star (z h) = z (-h) := by
  have e : z (-h) * z h = 1 := by rw [← AddChar.map_add_eq_mul, neg_add_cancel, AddChar.map_zero_eq_one]
  have ne : z h ≠ 0 := fun h0 => by
    rw [h0, mul_zero] at e
    exact zero_ne_one e
  exact mul_right_cancel₀ ne ((hz h).trans e.symm)

/-- One walker's phase set anew at every site, by its word's charge. -/
def setOne (z : AddChar G ℂ) (q : ι → ℤ) (χ : TSite n → G) : Matrix (One n ι) (One n ι) ℂ :=
  here (fun x w => z (q w • χ x)) 1

/-- **The crew's phases set anew at every site**, each walker's by its own word's charge. -/
def reset (z : AddChar G ℂ) (q : κ → ι → ℤ) (χ : TSite n → G) : Matrix (κ → One n ι) (κ → One n ι) ℂ :=
  tens fun k => setOne z (q k) χ

theorem setOne_unit (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (χ : TSite n → G) :
    (setOne z q χ)ᴴ * setOne z q χ = (1 : Matrix (One n ι) (One n ι) ℂ) := by
  unfold setOne here
  rw [leap_star (fun x => x) (fun x => x) (fun _ => rfl) (fun _ => rfl), leap_mul, Matrix.conjTranspose_one,
    Matrix.one_mul]
  simp only [hz]
  ext s t
  show (if t.1 = s.1 ∧ t.2.1 = s.2.1 then 1 * (1 : Matrix (Fin 2) (Fin 2) ℂ) s.2.2 t.2.2 else 0) = _
  rw [one_mul]
  by_cases h : s = t
  · subst h
    rw [ite_eq_left ⟨rfl, rfl⟩, Matrix.one_apply_eq, Matrix.one_apply_eq]
  · rw [Matrix.one_apply_ne h]
    by_cases h' : t.1 = s.1 ∧ t.2.1 = s.2.1
    · rw [ite_eq_left h', Matrix.one_apply_ne fun e => h (Prod.ext h'.1.symm (Prod.ext h'.2.symm e))]
    · rw [ite_eq_right h']

theorem reset_unit (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (χ : TSite n → G) :
    (reset z q χ)ᴴ * reset z q χ = (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) :=
  hop_unit _ fun k => setOne_unit z hz (q k) χ

theorem hop_reset (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (u : TLinks n G) (χ : TSite n → G)
    (a : Axis) (m : ℕ) : hopOne z q (tgauge χ u) a m
      = (setOne z q χ * hopOne z q u a m * (setOne z q χ)ᴴ : Matrix (One n ι) (One n ι) ℂ) := by
  rw [hop_leaps, hop_leaps]
  unfold setOne here
  rw [leap_star (fun x => x) (fun x => x) (fun _ => rfl) (fun _ => rfl), Matrix.conjTranspose_one]
  simp only [Matrix.mul_add, Matrix.add_mul, leap_mul, Matrix.one_mul, Matrix.mul_one, phase_mirror z hz,
    ← AddChar.map_add_eq_mul, talong_tgauge]
  have forth : ∀ x : TSite n, tmove a (m : ℤ) (tmove a (-(m : ℤ)) x) = x := tmove_forth a _
  simp only [forth]
  congr 1
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => congrArg z ?_)
    simp only [smul_add, smul_sub]
    abel
  · refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => congrArg z ?_)
    simp only [smul_add, smul_sub, smul_neg]
    abel

/-- A product of numbers, one for each walker's label, is a number for the crew's labels. -/
theorem tens_labels {σ L : Type} [Fintype σ] [DecidableEq σ] [Fintype L] [DecidableEq L] (p : L → Matrix σ σ ℂ)
    (c : κ → L → ℂ) : tens (fun k => ∑ l, c k l • p l) = byLabel p fun Y : κ → L => ∏ k, c k (Y k) := by
  ext s t
  simp only [tens_apply, byLabel, Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul]
  rw [Fintype.prod_sum]
  exact Finset.sum_congr rfl fun Y _ => Finset.prod_mul_distrib

theorem setOne_labels (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (z : AddChar G ℂ) (q : ι → ℤ)
    (χ : TSite n → G) : (setOne z q χ : Matrix (One n ι) (One n ι) ℂ)
      = ∑ l : Label n ι, z (q l.2.1 • χ l.1) • lab C l := by
  have d : (setOne z q χ : Matrix (One n ι) (One n ι) ℂ) = Matrix.diagonal fun s => z (q s.2.1 • χ s.1) := by
    ext s t
    show (if t.1 = s.1 ∧ t.2.1 = s.2.1 then z (q s.2.1 • χ s.1) * (1 : Matrix (Fin 2) (Fin 2) ℂ) s.2.2 t.2.2 else 0) = _
    by_cases h : s = t
    · subst h
      rw [Matrix.diagonal_apply_eq, ite_eq_left ⟨rfl, rfl⟩, Matrix.one_apply_eq, mul_one]
    · rw [Matrix.diagonal_apply_ne _ h]
      by_cases h' : t.1 = s.1 ∧ t.2.1 = s.2.1
      · rw [ite_eq_left h', Matrix.one_apply_ne fun e => h (Prod.ext h'.1.symm (Prod.ext h'.2.symm e)), mul_zero]
      · rw [ite_eq_right h']
  rw [← Matrix.mul_one (setOne z q χ), ← (lab_labels C hC hH).whole, Matrix.mul_sum]
  refine Finset.sum_congr rfl fun l _ => ?_
  rw [d]
  ext s t
  rw [Matrix.diagonal_mul, Matrix.smul_apply, smul_eq_mul, lab_apply]
  by_cases h1 : l.1 = s.1 ∧ l.1 = t.1
  · by_cases h2 : l.2.1 = s.2.1 ∧ l.2.1 = t.2.1
    · rw [h1.1, h2.1]
    · rw [ite_eq_right h2, zero_mul, mul_zero, mul_zero, mul_zero]
  · rw [ite_eq_right h1, zero_mul, mul_zero, mul_zero]

theorem rule_reset (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ) (χ : TSite n → G) :
    ruleM C ϑ g m * reset z q χ = (reset z q χ * ruleM C ϑ g m : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have e : (reset z q χ : Matrix (κ → One n ι) (κ → One n ι) ℂ)
      = byLabel (lab C) fun Y : κ → Label n ι => ∏ k, z (q k (Y k).2.1 • χ (Y k).1) := by
    unfold reset
    simp only [setOne_labels C hC hH]
    exact tens_labels _ _
  rw [e]
  unfold ruleM
  rw [byLabel_mul (lab_labels C hC hH), byLabel_mul (lab_labels C hC hH), mul_comm]

theorem step_reset (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (χ : TSite n → G) (s : SubStep) : stepM C ϑ g m z q (tgauge χ u) s
      = (reset z q χ * stepM C ϑ g m z q u s * (reset z q χ)ᴴ : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have e : (tens fun k => hopOne z (q k) (tgauge χ u) s.axis s.size : Matrix (κ → One n ι) (κ → One n ι) ℂ)
      = reset z q χ * (tens fun k => hopOne z (q k) u s.axis s.size) * (reset z q χ)ᴴ := by
    unfold reset
    rw [tens_conj, tens_mul, tens_mul]
    exact congrArg tens (funext fun k => hop_reset z hz (q k) u χ s.axis s.size)
  unfold stepM
  rw [e, ← Matrix.mul_assoc, ← Matrix.mul_assoc, rule_reset C hC hH]
  simp only [Matrix.mul_assoc]

omit [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G] [NeZero n] in
theorem set_after {A : Type} [Fintype A] [DecidableEq A] {V : Matrix A A ℂ} (h : Vᴴ * V = 1) (W T : Matrix A A ℂ) :
    V * W * Vᴴ * (V * T * Vᴴ) = V * (W * T) * Vᴴ := by
  calc V * W * Vᴴ * (V * T * Vᴴ) = V * W * (Vᴴ * V) * T * Vᴴ := by simp only [Matrix.mul_assoc]
    _ = V * (W * T) * Vᴴ := by
      rw [h, Matrix.mul_one]
      simp only [Matrix.mul_assoc]

theorem set_through {A : Type} [Fintype A] [DecidableEq A] {V : Matrix A A ℂ} (h : Vᴴ * V = 1) (T J : Matrix A A ℂ) :
    (V * T * Vᴴ)ᴴ * (V * J * Vᴴ) * (V * T * Vᴴ) = V * (Tᴴ * J * T) * Vᴴ := by
  have e : (V * T * Vᴴ)ᴴ = V * Tᴴ * Vᴴ := by
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose, Matrix.mul_assoc]
  rw [e, set_after h, set_after h]

/-- **The walk in a field set anew is the walk, between the phases set back and the phases set anew.** -/
theorem walk_reset (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (χ : TSite n → G) : ∀ l : List SubStep, walkM C ϑ g m z q (tgauge χ u) l
      = (reset z q χ * walkM C ϑ g m z q u l * (reset z q χ)ᴴ : Matrix (κ → One n ι) (κ → One n ι) ℂ)
  | [] => by
    show (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) = reset z q χ * 1 * (reset z q χ)ᴴ
    rw [Matrix.mul_one, _root_.mul_eq_one_comm.mp (reset_unit z hz q χ)]
  | s :: l => by
    show walkM C ϑ g m z q (tgauge χ u) l * stepM C ϑ g m z q (tgauge χ u) s
      = reset z q χ * (walkM C ϑ g m z q u l * stepM C ϑ g m z q u s) * (reset z q χ)ᴴ
    rw [walk_reset C hC hH ϑ g m z hz q u χ l, step_reset C hC hH ϑ g m z hz q u χ s]
    exact set_after (reset_unit z hz q χ) _ _

theorem crewTaken_reset (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (χ : TSite n → G)
    (v : TLinks n ℝ) (s : SubStep) :
    reset z q χ * crewTaken q v s * (reset z q χ)ᴴ = (crewTaken q v s : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have one : ∀ k, setOne z (q k) χ * taken (q k) v s.axis s.size
      = (taken (q k) v s.axis s.size * setOne z (q k) χ : Matrix (One n ι) (One n ι) ℂ) := fun k => by
    unfold setOne taken here
    rw [Matrix.mul_sub, Matrix.sub_mul]
    simp only [leap_mul, Matrix.one_mul, Matrix.mul_one]
    congr 1 <;> exact congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => mul_comm _ _)
  have c : reset z q χ * crewTaken q v s = (crewTaken q v s * reset z q χ : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
    unfold crewTaken reset
    rw [Matrix.mul_sum, Matrix.sum_mul]
    refine Finset.sum_congr rfl fun k _ => ?_
    unfold put
    rw [tens_mul, tens_mul]
    refine congrArg tens (funext fun j => ?_)
    by_cases h : j = k
    · subst h
      rw [Function.update_self, one]
    · rw [Function.update_of_ne h, Matrix.one_mul, Matrix.mul_one]
  rw [c, Matrix.mul_assoc, _root_.mul_eq_one_comm.mp (reset_unit z hz q χ), Matrix.mul_one]

/-- **THE CURRENT DOES NOT SEE HOW THE PHASES ARE SET**: set the walkers' phases anew at every site and move the links'
    angles to match, and what the walk takes through every field reads the same on the state so set. -/
theorem flow_reset (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (χ : TSite n → G) (v : TLinks n ℝ) : ∀ l : List SubStep, flow C ϑ g m z q (tgauge χ u) l v
      = (reset z q χ * flow C ϑ g m z q u l v * (reset z q χ)ᴴ : Matrix (κ → One n ι) (κ → One n ι) ℂ)
  | [] => by
    show (0 : Matrix (κ → One n ι) (κ → One n ι) ℂ) = reset z q χ * 0 * (reset z q χ)ᴴ
    rw [Matrix.mul_zero, Matrix.zero_mul]
  | s :: l => by
    show crewTaken q v s + (stepM C ϑ g m z q (tgauge χ u) s)ᴴ * flow C ϑ g m z q (tgauge χ u) l v
        * stepM C ϑ g m z q (tgauge χ u) s
      = reset z q χ * (crewTaken q v s + (stepM C ϑ g m z q u s)ᴴ * flow C ϑ g m z q u l v * stepM C ϑ g m z q u s)
          * (reset z q χ)ᴴ
    rw [flow_reset C hC hH ϑ g m z hz q u χ v l, step_reset C hC hH ϑ g m z hz q u χ s, Matrix.mul_add, Matrix.add_mul,
      crewTaken_reset z hz q χ v s]
    exact congrArg (crewTaken q v s + ·) (set_through (reset_unit z hz q χ) _ _)

/-! ## 7. The current's own response, and its law -/

/-- **How what the walk takes through the field `v'` turns when the links' angles are moved along `v`**: a hop answers
    to the hops that came before it, by their commutator, and to nothing in its own hop. -/
def answer (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (u : TLinks n G) (v v' : TLinks n ℝ) : List SubStep → Matrix (κ → One n ι) (κ → One n ι) ℂ
  | [] => 0
  | s :: l =>
    (stepM C ϑ g m z q u s)ᴴ * answer C ϑ g m z q u v v' l * stepM C ϑ g m z q u s
      + I • ((stepM C ϑ g m z q u s)ᴴ * flow C ϑ g m z q u l v' * stepM C ϑ g m z q u s * crewTaken q v s
          - crewTaken q v s * ((stepM C ϑ g m z q u s)ᴴ * flow C ϑ g m z q u l v' * stepM C ϑ g m z q u s))

omit [Fintype ι] [NeZero n] in
theorem crewTaken_herm (q : κ → ι → ℤ) (v : TLinks n ℝ) (s : SubStep) :
    (crewTaken q v s)ᴴ = (crewTaken q v s : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  unfold crewTaken
  rw [Matrix.conjTranspose_sum]
  exact Finset.sum_congr rfl fun k _ => by rw [put_star, taken_herm]

theorem answer_step {A : Type} [Fintype A] (S K J J' : Matrix A A ℂ) (hK : Kᴴ = K) :
    ((S * (I • K))ᴴ * J + Sᴴ * J') * S + Sᴴ * J * (S * (I • K))
      = Sᴴ * J' * S + I • (Sᴴ * J * S * K - K * (Sᴴ * J * S)) := by
  rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_smul, hK, Complex.star_def, Complex.conj_I]
  simp only [Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul, neg_smul, Matrix.neg_mul, Matrix.mul_assoc, smul_sub]
  abel

/-- **THE CURRENT'S OWN RESPONSE.** -/
theorem flow_turns (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (q : κ → ι → ℤ)
    (u v v' : TLinks n ℝ) (τ : ℝ) : ∀ l : List SubStep,
    Turns (fun τ => (flow C ϑ g m phaseChar q (u + τ • v) l v' : Matrix (κ → One n ι) (κ → One n ι) ℂ))
      (answer C ϑ g m phaseChar q (u + τ • v) v v' l) τ
  | [] => turns_still 0 τ
  | s :: l => by
    have S := step_turns C ϑ g m q u v s τ
    have F := flow_turns C ϑ g m q u v v' τ l
    have t := turns_add (turns_still (crewTaken q v' s : Matrix (κ → One n ι) (κ → One n ι) ℂ) τ)
      (turns_mul (turns_mul (turns_star S) F) S)
    rw [zero_add, answer_step _ _ _ _ (crewTaken_herm q v s)] at t
    exact t

/-- **THE LAW OF THE RESPONSE, as an identity of matrices**: how the current through a weight's steps answers to the
    links is how the weighed charge after the walk answers to them. -/
theorem response_law (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (q : κ → ι → ℤ) (u v : TLinks n ℝ) (w : TSite n → ℝ) (l : List SubStep) :
    answer C ϑ g m phaseChar q u v (grad w) l
      = (I • ((load q w + flow C ϑ g m phaseChar q u l (grad w)) * flow C ϑ g m phaseChar q u l v
          - flow C ϑ g m phaseChar q u l v * (load q w + flow C ϑ g m phaseChar q u l (grad w)))
          : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have F := flow_turns C ϑ g m q u v (grad w) 0 l
  have R := reading_turns C hC hH ϑ g m q u v l (load q w)
  have W := fun u' => walk_charge C hC hH ϑ g m phaseChar phase_star q u' w l
  simp only [W] at R
  have R' := turns_add R (turns_still (-load q w) 0)
  simp only [add_neg_cancel_comm, add_zero, zero_smul] at F R'
  ext i j
  exact (F i j).unique (R' i j)

/-! ## 8. The beat, whatever its readers start as -/

omit [Fintype ι] in
theorem density_sum (q : κ → ι → ℤ) :
    ∑ y, density q y = (load q fun _ => 1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  unfold density load
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [← put_sum]
  congr 1
  simp only [weighed_diag]
  ext s t
  rw [Matrix.sum_apply]
  by_cases h : s = t
  · subst h
    simp only [Matrix.diagonal_apply_eq, siteAt]
    rw [Finset.sum_eq_single s.1]
    · rw [ite_eq_left rfl]
    · intro y _ hy
      rw [ite_eq_right fun e => hy e.symm, Complex.ofReal_zero, mul_zero]
    · intro h
      exact absurd (Finset.mem_univ _) h
  · simp only [Matrix.diagonal_apply_ne _ h, Finset.sum_const_zero]

omit [Fintype ι] [NeZero n] in
/-- **The whole charge is the sum of the walkers' word charges.** -/
theorem whole_is_words (q : κ → ι → ℤ) :
    (load q fun _ => 1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) = Matrix.diagonal fun s => ∑ k, (q k (s k).2.1 : ℂ) := by
  ext s t
  unfold load
  rw [Matrix.sum_apply]
  by_cases h : s = t
  · subst h
    rw [Matrix.diagonal_apply_eq]
    refine Finset.sum_congr rfl fun k _ => ?_
    rw [put_apply, weighed_diag, Matrix.diagonal_apply_eq, Finset.prod_eq_one fun j _ => Matrix.one_apply_eq (s j)]
    rw [Complex.ofReal_one, mul_one, mul_one]
  · rw [Matrix.diagonal_apply_ne _ h]
    refine Finset.sum_eq_zero fun k _ => ?_
    rw [put_apply, weighed_diag]
    obtain ⟨j, hj⟩ := Function.ne_iff.mp h
    by_cases hk : j = k
    · subst hk
      rw [Matrix.diagonal_apply_ne _ hj, zero_mul]
    · have z : ∏ i ∈ Finset.univ.erase k, (1 : Matrix (One n ι) (One n ι) ℂ) (s i) (t i) = 0 :=
        Finset.prod_eq_zero (Finset.mem_erase.mpr ⟨hk, Finset.mem_univ j⟩) (Matrix.one_apply_ne hj)
      rw [z, mul_zero]

/-- The crew's charge at a site, on the walkers' places, words and spins. -/
def chargeAt (q : ι → ℤ) (y : TSite n) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  (density (fun _ : κ => q) y).submatrix seat seat

/-- **THE BEAT'S CURRENT THROUGH A LINK**: the beat is a mixture of reversible walks, one for each choice of the
    readers' marks, and its current is the mean of theirs, each at its own weight. -/
def beatCurrent (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (c : (κ → Bool) → ℂ) (u : TLinks n G) (l : List SubStep) (a : Axis) (y : TSite n) :
    Matrix (St κ n ι) (St κ n ι) ℂ :=
  ∑ m, ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
    • (current C ϑ g m z (fun _ => q) u l a y).submatrix seat seat

/-- The weights of the marks add to the readers' whole. -/
theorem weights_whole (R c : (κ → Bool) → ℂ) (hc : ∀ r, R r = ∑ m, c m * signOf m r) :
    ∑ m, (Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)) = ∑ r, star (R r) * R r := by
  have e : ∀ r, star (R r) * R r = ∑ m, ∑ m', star (c m) * c m' * (signOf m r * signOf m' r) := fun r => by
    rw [hc, star_sum, Finset.sum_mul_sum]
    refine Finset.sum_congr rfl fun m _ => Finset.sum_congr rfl fun m' _ => ?_
    rw [star_mul', signOf_star]
    ring
  simp only [e]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun m _ => ?_
  rw [Finset.sum_comm]
  simp only [← Finset.mul_sum, signOf_pairs, mul_ite, mul_zero, Finset.sum_ite_eq, Finset.mem_univ, ite_true]
  ring

/-- **THE LOCAL LAW OF THE CHARGE OVER A BEAT, WHATEVER ITS READERS START AS**: on every state of the walkers, the mean
    charge at a site after the beat is the mean charge there before it, and the mean current in through the three links
    that come to it, less the mean current out through the three that leave it. -/
theorem beat_local_law (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R c : (κ → Bool) → ℂ)
    (hc : ∀ r, R r = ∑ m, c m * signOf m r) (whole : ∑ r, star (R r) * R r = 1) (u : TLinks n G) (l : List SubStep)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) (y : TSite n) :
    (chargeAt q y * beatOn C ϑ g z q R u l ρ).trace
      = (chargeAt q y * ρ).trace + ∑ a, ((beatCurrent C ϑ g z q c u l a (tmove a (-1) y) * ρ).trace
          - (beatCurrent C ϑ g z q c u l a y * ρ).trace) := by
  have one : ∀ m, (chargeAt q y * (turningBy C ϑ g z q m u l * ρ * (turningBy C ϑ g z q m u l)ᴴ)).trace
      = (chargeAt q y * ρ).trace
        + ∑ a, (((current C ϑ g m z (fun _ => q) u l a (tmove a (-1) y)).submatrix seat seat * ρ).trace
          - ((current C ϑ g m z (fun _ => q) u l a y).submatrix seat seat * ρ).trace) := fun m => by
    have e : (turningBy C ϑ g z q m u l)ᴴ * chargeAt q y * turningBy C ϑ g z q m u l
        = chargeAt q y + ∑ a, ((current C ϑ g m z (fun _ => q) u l a (tmove a (-1) y)).submatrix seat seat
            - (current C ϑ g m z (fun _ => q) u l a y).submatrix seat seat) := by
      rw [turningBy_seat C hC, Matrix.conjTranspose_submatrix]
      unfold chargeAt
      rw [Matrix.submatrix_mul_equiv, Matrix.submatrix_mul_equiv, local_law C hC hH ϑ g m z hz]
      ext s t
      simp only [Matrix.submatrix_apply, Matrix.add_apply, Matrix.sum_apply, Matrix.sub_apply]
    rw [trace_back, e, Matrix.add_mul, Matrix.trace_add, Matrix.sum_mul, Matrix.trace_sum]
    congr 1
    exact Finset.sum_congr rfl fun a _ => by rw [Matrix.sub_mul, Matrix.trace_sub]
  have mean : ∀ a y', (beatCurrent C ϑ g z q c u l a y' * ρ).trace
      = ∑ m, ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
          * ((current C ϑ g m z (fun _ => q) u l a y').submatrix seat seat * ρ).trace := fun a y' => by
    unfold beatCurrent
    rw [Matrix.sum_mul, Matrix.trace_sum]
    exact Finset.sum_congr rfl fun m _ => by rw [Matrix.smul_mul, Matrix.trace_smul, smul_eq_mul]
  rw [beat_is_mixture C ϑ g z q R c hc, Matrix.mul_sum, Matrix.trace_sum]
  have term : ∀ m, (chargeAt q y * (((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
        • (turningBy C ϑ g z q m u l * ρ * (turningBy C ϑ g z q m u l)ᴴ))).trace
      = ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m))) * (chargeAt q y * ρ).trace
        + ∑ a, (((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
            * ((current C ϑ g m z (fun _ => q) u l a (tmove a (-1) y)).submatrix seat seat * ρ).trace
          - ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
            * ((current C ϑ g m z (fun _ => q) u l a y).submatrix seat seat * ρ).trace) := fun m => by
    rw [Matrix.mul_smul, Matrix.trace_smul, smul_eq_mul, one, mul_add, Finset.mul_sum]
    congr 1
    exact Finset.sum_congr rfl fun a _ => mul_sub _ _ _
  simp only [term]
  rw [Finset.sum_add_distrib, ← Finset.sum_mul, weights_whole R c hc, whole, one_mul, Finset.sum_comm]
  congr 1
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [Finset.sum_sub_distrib, mean, mean]

/-- **The beat's current through a link is read within the beat's hops of it.** -/
theorem beatCurrent_reach (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (c : (κ → Bool) → ℂ) (u : TLinks n G)
    (l : List SubStep) (a : Axis) (y : TSite n) :
    Within (wide (span l) {y}) (beatCurrent C ϑ g z q c u l a y : Matrix (St κ n ι) (St κ n ι) ℂ) := by
  have e : (beatCurrent C ϑ g z q c u l a y : Matrix (St κ n ι) (St κ n ι) ℂ).submatrix seat.symm seat.symm
      = ∑ m, ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m))) • current C ϑ g m z (fun _ => q) u l a y := by
    unfold beatCurrent
    ext s t
    simp only [Matrix.submatrix_apply, Matrix.sum_apply, Matrix.smul_apply, Equiv.apply_symm_apply]
  unfold Within
  rw [e]
  exact sum_mem fun m _ => Subalgebra.smul_mem _ (current_reach C hC hH ϑ g m z hz (fun _ => q) u a y l) _

/-- **THE LAW ON THE RECORD'S OWN BEAT, IN THE WORDS' CHARGES**: walkers that carry the sixteen words, at the charges
    the walk gives them in sixths of the electron's (`WordCurrent.q6_table`), read on colour's line and meeting wherever
    they share a site. Whatever their readers start as, there are weights of the marks for which the law holds on every
    state, in every field on the links, at every site of the torus of every side. -/
theorem record_local_law (ϑ : Fin 16 → ℝ) (g : Fin 16 → Fin 16 → ℝ) (R : (κ → Bool) → ℂ)
    (whole : ∑ r, star (R r) * R r = 1) :
    ∃ c : (κ → Bool) → ℂ, (∀ r, R r = ∑ m, c m * signOf m r) ∧
      ∀ (u : TLinks n ℝ) (ρ : Matrix (St κ n (Fin 16)) (St κ n (Fin 16)) ℂ) (y : TSite n),
        (chargeAt WordCurrent.q16 y
            * beatOn Encounter.colour ϑ g phaseChar WordCurrent.q16 R u StraightLine.beat ρ).trace
          = (chargeAt WordCurrent.q16 y * ρ).trace
            + ∑ a, ((beatCurrent Encounter.colour ϑ g phaseChar WordCurrent.q16 c u StraightLine.beat a
                  (tmove a (-1) y) * ρ).trace
                - (beatCurrent Encounter.colour ϑ g phaseChar WordCurrent.q16 c u StraightLine.beat a y
                    * ρ).trace) := by
  obtain ⟨c, hc⟩ := start_in_marks R
  exact ⟨c, hc, fun u ρ y => beat_local_law _ ThreeAtSite.colour_mul_self colour_herm ϑ g phaseChar phase_star
    WordCurrent.q16 R c hc whole u StraightLine.beat ρ y⟩

end Crew

/-! ## 9. False forms, each refused

Each is refused by Lean. -/

/- PLANTED FALSE (must fail): a hop takes its charge the other way through the weights' steps.
theorem hop_charge_planted {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ} [NeZero n]
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ)
    (g : TSite n → ℝ) : (hopOne z q u a m)ᴴ * weighed q g * hopOne z q u a m
      = weighed q g - (taken q (grad g) a m : Matrix (One n ι) _ ℂ) := by
  rw [hop_charge z hz, sub_eq_add_neg]
-/

/- PLANTED FALSE (must fail): the hops move no charge either.
theorem hops_keep_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep)
    (w : TSite n → ℝ) : (stepM C ϑ g m z q u s)ᴴ * load q w * stepM C ϑ g m z q u s
      = (load q w : Matrix (κ → One n ι) (κ → One n ι) ℂ) :=
  step_charge C hC hH ϑ g m z hz q u s w
-/

/- PLANTED FALSE (must fail): the current into a site is what leaves it through its own three links.
theorem local_law_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (l : List SubStep) (y : TSite n) : (walkM C ϑ g m z q u l)ᴴ * density q y * walkM C ϑ g m z q u l
      = (density q y + ∑ a, (current C ϑ g m z q u l a y - current C ϑ g m z q u l a (tmove a (-1) y))
          : Matrix (κ → One n ι) (κ → One n ι) ℂ) :=
  local_law C hC hH ϑ g m z hz q u l y
-/

/- PLANTED FALSE (must fail): a walk takes its hops' currents all at its start.
theorem flow_at_once_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep) (l : List SubStep) (v : TLinks n ℝ) :
    flow C ϑ g m z q u (s :: l) v
      = (crewTaken q v s + flow C ϑ g m z q u l v : Matrix (κ → One n ι) (κ → One n ι) ℂ) := rfl
-/

/- PLANTED FALSE (must fail): the walk turns by what it takes, with no quarter turn.
theorem walk_turns_planted {κ ι : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] {n : ℕ} [NeZero n]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (q : κ → ι → ℤ) (u v : TLinks n ℝ) (τ : ℝ) (l : List SubStep) :
    Turns (fun τ => (walkM C ϑ g m phaseChar q (u + τ • v) l : Matrix (κ → One n ι) (κ → One n ι) ℂ))
      (walkM C ϑ g m phaseChar q (u + τ • v) l * flow C ϑ g m phaseChar q (u + τ • v) l v) τ :=
  walk_turns C hC hH ϑ g m q u v τ l
-/

/- PLANTED FALSE (must fail): a hop's whole current is its charge times its length, whichever way the spin points.
theorem taken_along_planted {ι : Type} [DecidableEq ι] {n : ℕ} (q : ι → ℤ) (a b : Axis) (m : ℕ) :
    (taken q (along a) b m : Matrix (One n ι) (One n ι) ℂ)
      = if b = a then here (fun _ w => (m : ℂ) * (q w : ℂ)) 1 else 0 :=
  taken_along q a b m
-/

/- PLANTED FALSE (must fail): the current through a link is read at the link's own site alone.
theorem current_reach_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis)
    (y : TSite n) (l : List SubStep) :
    current C ϑ g m z q u l a y ∈ doings κ (fun s : One n ι => s.1) ({y} : Set (TSite n)) :=
  current_reach C hC hH ϑ g m z hz q u a y l
-/

/- PLANTED FALSE (must fail): phases set anew leave the walk as it is.
theorem walk_reset_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (χ : TSite n → G) (l : List SubStep) : walkM C ϑ g m z q (tgauge χ u) l
      = (walkM C ϑ g m z q u l : Matrix (κ → One n ι) (κ → One n ι) ℂ) :=
  walk_reset C hC hH ϑ g m z hz q u χ l
-/

/- PLANTED FALSE (must fail): the current stands still while the links' angles move.
theorem flow_turns_planted {κ ι : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] {n : ℕ} [NeZero n]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (q : κ → ι → ℤ) (u v v' : TLinks n ℝ)
    (τ : ℝ) (l : List SubStep) :
    Turns (fun τ => (flow C ϑ g m phaseChar q (u + τ • v) l v' : Matrix (κ → One n ι) (κ → One n ι) ℂ)) 0 τ :=
  flow_turns C ϑ g m q u v v' τ l
-/

/- PLANTED FALSE (must fail): the marks' amounts, squared and added, are the readers' whole, with no count of the marks.
theorem weights_whole_planted {κ : Type} [Fintype κ] [DecidableEq κ] (R c : (κ → Bool) → ℂ)
    (hc : ∀ r, R r = ∑ m, c m * signOf m r) : ∑ m, c m * star (c m) = ∑ r, star (R r) * R r :=
  weights_whole R c hc
-/

end

end CIRISHolon.CrewCurrent
