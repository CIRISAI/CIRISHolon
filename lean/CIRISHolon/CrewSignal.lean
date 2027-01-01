/-
# How far what is done at one place can be felt

`CrewMeet.lean` is the crew's walk: any number of walkers that hop, are read at every hop, and meet wherever they share
a site. `CrewReader.lean` puts one reader between walkers that are alike, and one reader ties them at any distance.
This file takes the crew's beat and finds how far from a place what is done there can be felt.

## PROVED

1. WHAT CAN BE DONE AND READ IN A REGION is everything made, by sums and products, from matrices on one walker each
   that are nothing outside it (`doings`, `Within`). Whether a walker stands at a site is read in every region that
   holds the site (`stands_within`). What is done in two regions with no site in common comes in either order
   (`within_comm`).
2. THE READS AND THE MEETING GO NOWHERE. What is read in a region after them is read in that region before them, for
   every table of angles and strengths (`takes_ruleM`), and under every rule that turns each walker by its own label
   and each two by theirs where they share a site (`takes_rule`).
3. A HOP BRINGS A READING FROM ONE HOP AWAY (`takes_step`), AND A WALK FROM ALL ITS HOPS TOGETHER (`takes_walk`).
4. THE BEAT IS A MIXTURE OF REVERSIBLE WALKS, WHATEVER ITS READERS START AS (`beat_is_mixture`).
5. WHAT IS READ IN A REGION AFTER ANY RUN OF BEATS IS ONE READING OF THE STATE BEFORE IT, in the region widened by the
   run's hops (`reaches_run`): at every number of walkers, on the torus of every side, for every table of angles,
   strengths and charges, in every field on the links, and whatever the readers start each beat as, each walker's own,
   one between them all, or any other start. So it is with one reader for each word (`reaches_by_word`) and with
   readers that are never read off (`reaches_kept`).
6. NO SIGNAL OUTRUNS THE WALK (`no_signal`). On the record's beat that is one cell a frame along every axis
   (`record_no_signal`, `spans_beats`).
7. A FIELD PUT WHERE THE HOPS DO NOT REACH IS NOT FELT (`field_unfelt`).
8. WHAT THE READER WOULD TELL. Two reads of a walker turn its reader's bit up with the chance `sin² 2θ`, and a kick of
   the walker between them makes that chance nothing (`reader_would_tell`).

## WHAT THIS DOES NOT GIVE

* A reading of the reader itself. 1 is what is done and read on the walkers. One reader between walkers far apart is at
  no one place, and 8 is what a place that could read it would know at once.
* The speed of a wave in a slanted direction. The bound here is a box, the same along each axis. That no wave of the
  free walk outruns one cell a frame in any direction is `Tower.never_faster_than_one`.
* A walker made or taken away. The number of walkers is kept.

## RELATIONAL

The thing is a crew, what is between its walkers, and two places. One reader makes what is read at the two places agree
more than chance does. The agreement is seen when the two readings are set side by side, and what brings them together
walks.

## CREDIT

The beat and its reader: HAND-9 (`conformance/unify/HAND9_STAKE.md`). One walker's reach, and that it is reached:
`StraightLine.reach_run` and `StraightLine.frame_moves_one_cell`. The units: `Paid0.signal_bound_units`. Reversible
steps that bring nothing from far, and that local ones make them: B. Schumacher and R. F. Werner (2004), P. Arrighi,
V. Nesme and R. Werner (2011). Steps that two parties make with something shared between them and no word passed, and
that these carry no signal: D. Beckman, D. Gottesman, M. A. Nielsen and J. Preskill (2001). Steps that carry no signal
and make far places agree, told apart from those that do not: L. Piroli and J. I. Cirac (2020). A bound on the speed of
what is felt, for spins in smooth time: E. H. Lieb and D. W. Robinson (1972).
-/
import Mathlib
import CIRISHolon.CrewRest

namespace CIRISHolon.CrewSignal

open Matrix Complex
open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet
open CIRISHolon.CrewBeat CIRISHolon.CrewSectors CIRISHolon.CrewReader CIRISHolon.CrewRest

noncomputable section

/-! ## 1. What can be done and read in a region -/

section Region

variable {κ σ τ : Type} [Fintype κ] [DecidableEq κ] [Fintype σ] [DecidableEq σ]

/-- One walker's matrix, the other walkers left as they are. -/
def put (k : κ) (b : Matrix σ σ ℂ) : Matrix (κ → σ) (κ → σ) ℂ := tens (Function.update (fun _ => 1) k b)

/-- A matrix on one walker's states that is nothing outside the region `Q`. -/
def Inside (pl : σ → τ) (Q : Set τ) (b : Matrix σ σ ℂ) : Prop := ∀ s t, b s t ≠ 0 → pl s ∈ Q ∧ pl t ∈ Q

/-- **What can be done and read in a region**: everything made, by sums and products, from matrices on one walker each
    that are nothing outside the region. -/
def doings (κ : Type) [Fintype κ] [DecidableEq κ] (pl : σ → τ) (Q : Set τ) :
    Subalgebra ℂ (Matrix (κ → σ) (κ → σ) ℂ) :=
  Algebra.adjoin ℂ {M | ∃ k b, Inside pl Q b ∧ M = put k b}

omit [Fintype σ] in
theorem put_apply (k : κ) (b : Matrix σ σ ℂ) (s t : κ → σ) :
    put k b s t = b (s k) (t k) * ∏ j ∈ Finset.univ.erase k, (1 : Matrix σ σ ℂ) (s j) (t j) := by
  unfold put
  rw [tens_apply, ← Finset.mul_prod_erase _ _ (Finset.mem_univ k), Function.update_self]
  congr 1
  refine Finset.prod_congr rfl fun j hj => ?_
  rw [Function.update_of_ne (Finset.ne_of_mem_erase hj)]

theorem put_mul (k : κ) (b b' : Matrix σ σ ℂ) : put k b * put k b' = (put k (b * b') : Matrix (κ → σ) _ ℂ) := by
  unfold put
  rw [tens_mul]
  congr 1
  funext j
  by_cases hj : j = k
  · subst hj
    simp only [Function.update_self]
  · simp only [Function.update_of_ne hj, Matrix.one_mul]

theorem put_comm (j k : κ) (hjk : j ≠ k) (b b' : Matrix σ σ ℂ) :
    put j b * put k b' = (put k b' * put j b : Matrix (κ → σ) _ ℂ) := by
  unfold put
  rw [tens_mul, tens_mul]
  congr 1
  funext i
  by_cases hj : i = j
  · subst hj
    simp only [Function.update_self, Function.update_of_ne hjk, Matrix.one_mul, Matrix.mul_one]
  · by_cases hk : i = k
    · subst hk
      simp only [Function.update_self, Function.update_of_ne hj, Matrix.one_mul, Matrix.mul_one]
    · simp only [Function.update_of_ne hj, Function.update_of_ne hk]

omit [Fintype σ] in
theorem put_one (k : κ) : (put k 1 : Matrix (κ → σ) _ ℂ) = 1 := by
  unfold put
  rw [Function.update_eq_self_iff.mpr rfl, tens_one]

omit [Fintype σ] in
theorem put_add (k : κ) (b b' : Matrix σ σ ℂ) : put k (b + b') = (put k b + put k b' : Matrix (κ → σ) _ ℂ) := by
  ext s t
  rw [Matrix.add_apply, put_apply, put_apply, put_apply, Matrix.add_apply, add_mul]

omit [Fintype σ] in
theorem put_smul (k : κ) (c : ℂ) (b : Matrix σ σ ℂ) : put k (c • b) = (c • put k b : Matrix (κ → σ) _ ℂ) := by
  ext s t
  rw [Matrix.smul_apply, put_apply, put_apply, Matrix.smul_apply, smul_eq_mul, smul_eq_mul, mul_assoc]

omit [Fintype σ] in
theorem put_star (k : κ) (b : Matrix σ σ ℂ) : (put k b : Matrix (κ → σ) _ ℂ)ᴴ = put k bᴴ := by
  unfold put
  rw [tens_conj]
  congr 1
  funext j
  by_cases hj : j = k
  · subst hj
    simp only [Function.update_self]
  · simp only [Function.update_of_ne hj, Matrix.conjTranspose_one]

omit [Fintype σ] [DecidableEq σ] in
theorem inside_star {pl : σ → τ} {Q : Set τ} {b : Matrix σ σ ℂ} (h : Inside pl Q b) : Inside pl Q bᴴ := fun s t hst =>
  (h t s fun h0 => hst (by rw [Matrix.conjTranspose_apply, h0, star_zero])).symm

theorem put_mem {pl : σ → τ} {Q : Set τ} (k : κ) {b : Matrix σ σ ℂ} (h : Inside pl Q b) : put k b ∈ doings κ pl Q :=
  Algebra.subset_adjoin ⟨k, b, h, rfl⟩

/-- What is done in a region is done in every wider one. -/
theorem doings_mono {pl : σ → τ} {Q Q' : Set τ} (h : Q ⊆ Q') : doings κ pl Q ≤ doings κ pl Q' :=
  Algebra.adjoin_mono fun _ ⟨k, b, hb, e⟩ => ⟨k, b, fun s t hst => ⟨h (hb s t hst).1, h (hb s t hst).2⟩, e⟩

/-- The mirror of what is done in a region is done there too. -/
theorem doings_star {pl : σ → τ} {Q : Set τ} {M : Matrix (κ → σ) (κ → σ) ℂ} (h : M ∈ doings κ pl Q) :
    Mᴴ ∈ doings κ pl Q := by
  induction h using Algebra.adjoin_induction with
  | mem x hx =>
    obtain ⟨k, b, hb, rfl⟩ := hx
    rw [put_star]
    exact put_mem k (inside_star hb)
  | algebraMap c =>
    rw [Algebra.algebraMap_eq_smul_one, Matrix.conjTranspose_smul, Matrix.conjTranspose_one]
    exact Subalgebra.smul_mem _ (one_mem _) _
  | add x y _ _ hx hy =>
    rw [Matrix.conjTranspose_add]
    exact add_mem hx hy
  | mul x y _ _ hx hy =>
    rw [Matrix.conjTranspose_mul]
    exact mul_mem hy hx

/-- **What is done in one region and what is done in another that does not touch it come in either order.** -/
theorem doings_comm {pl : σ → τ} {Q Q' : Set τ} (hQ : Disjoint Q Q') {M N : Matrix (κ → σ) (κ → σ) ℂ}
    (hM : M ∈ doings κ pl Q) (hN : N ∈ doings κ pl Q') : M * N = N * M := by
  have none : ∀ (b b' : Matrix σ σ ℂ), Inside pl Q b → Inside pl Q' b' → b * b' = 0 ∧ b' * b = 0 := by
    intro b b' hb hb'
    constructor
    · ext s t
      rw [Matrix.mul_apply, Matrix.zero_apply]
      refine Finset.sum_eq_zero fun r _ => ?_
      by_contra h
      exact Set.disjoint_left.mp hQ (hb s r (left_ne_zero_of_mul h)).2 (hb' r t (right_ne_zero_of_mul h)).1
    · ext s t
      rw [Matrix.mul_apply, Matrix.zero_apply]
      refine Finset.sum_eq_zero fun r _ => ?_
      by_contra h
      exact Set.disjoint_left.mp hQ (hb r t (right_ne_zero_of_mul h)).1 (hb' s r (left_ne_zero_of_mul h)).2
  refine Algebra.commute_of_mem_adjoin_of_forall_mem_commute hN ?_
  rintro _ ⟨j, b', hb', rfl⟩
  refine Commute.symm (Algebra.commute_of_mem_adjoin_of_forall_mem_commute hM ?_)
  rintro _ ⟨k, b, hb, rfl⟩
  show put j b' * put k b = put k b * put j b'
  by_cases h : j = k
  · subst h
    rw [put_mul, put_mul, (none b b' hb hb').1, (none b b' hb hb').2]
  · exact put_comm j k h b' b

end Region

/-! ## 2. Steps, and where they take a reading -/

section Steps

variable {κ σ τ : Type} [Fintype κ] [DecidableEq κ] [Fintype σ] [DecidableEq σ]

/-- **Where a step takes a reading**: what is read in `Q` after the step `U` is a reading in `Q'` before it. -/
def Takes (pl : σ → τ) (U : Matrix (κ → σ) (κ → σ) ℂ) (Q Q' : Set τ) : Prop :=
  ∀ M ∈ doings κ pl Q, Uᴴ * M * U ∈ doings κ pl Q'

theorem takes_after {pl : σ → τ} {U V : Matrix (κ → σ) (κ → σ) ℂ} {Q Q' Q'' : Set τ} (hU : Takes pl U Q Q')
    (hV : Takes pl V Q' Q'') : Takes pl (U * V) Q Q'' := by
  intro M hM
  have e : (U * V)ᴴ * M * (U * V) = Vᴴ * (Uᴴ * M * U) * V := by
    rw [Matrix.conjTranspose_mul]
    simp only [Matrix.mul_assoc]
  rw [e]
  exact hV _ (hU _ hM)

theorem takes_wider {pl : σ → τ} {U : Matrix (κ → σ) (κ → σ) ℂ} {Q Q' Q'' : Set τ} (h : Takes pl U Q Q')
    (hQ : Q' ⊆ Q'') : Takes pl U Q Q'' := fun M hM => doings_mono hQ (h M hM)

/-- What is read after a reversible step, as read before it. It passes sums and products. -/
def through {A : Type} [Fintype A] [DecidableEq A] (U : Matrix A A ℂ) (hU : Uᴴ * U = 1) :
    Matrix A A ℂ →ₐ[ℂ] Matrix A A ℂ where
  toFun := fun M => Uᴴ * M * U
  map_one' := by rw [Matrix.mul_one, hU]
  map_mul' := fun M N => by
    calc Uᴴ * (M * N) * U = Uᴴ * M * 1 * N * U := by simp only [Matrix.mul_assoc, Matrix.one_mul]
      _ = Uᴴ * M * (U * Uᴴ) * N * U := by rw [_root_.mul_eq_one_comm.mp hU]
      _ = Uᴴ * M * U * (Uᴴ * N * U) := by simp only [Matrix.mul_assoc]
  map_zero' := by rw [Matrix.mul_zero, Matrix.zero_mul]
  map_add' := fun M N => by rw [Matrix.mul_add, Matrix.add_mul]
  commutes' := fun c => by
    rw [Algebra.algebraMap_eq_smul_one, Matrix.mul_smul, Matrix.mul_one, Matrix.smul_mul, hU]

/-- A reversible step is known by where it takes one walker's readings. -/
theorem takes_of {pl : σ → τ} {U : Matrix (κ → σ) (κ → σ) ℂ} (hU : Uᴴ * U = 1) {Q Q' : Set τ}
    (h : ∀ k b, Inside pl Q b → Uᴴ * put k b * U ∈ doings κ pl Q') : Takes pl U Q Q' := by
  have le : doings κ pl Q ≤ (doings κ pl Q').comap (through U hU) :=
    Algebra.adjoin_le fun _ ⟨k, b, hb, e⟩ => by
      rw [e]
      exact h k b hb
  exact fun M hM => le hM

/-- Every walker hops, each by its own matrix: one walker's reading goes through its own hop alone. -/
theorem hop_through (h : κ → Matrix σ σ ℂ) (hh : ∀ k, (h k)ᴴ * h k = 1) (j : κ) (b : Matrix σ σ ℂ) :
    (tens h)ᴴ * put j b * tens h = put j ((h j)ᴴ * b * h j) := by
  unfold put
  rw [tens_conj, tens_mul, tens_mul]
  congr 1
  funext k
  by_cases hk : k = j
  · subst hk
    simp only [Function.update_self]
  · simp only [Function.update_of_ne hk, Matrix.mul_one, hh]

theorem hop_unit (h : κ → Matrix σ σ ℂ) (hh : ∀ k, (h k)ᴴ * h k = 1) : (tens h)ᴴ * tens h = 1 := by
  rw [tens_conj, tens_mul]
  simp only [hh]
  exact tens_one

omit [DecidableEq σ] in
/-- A matrix inside a region, seen through a hop, is inside every region that holds all the hop comes from. -/
theorem inside_through {pl : σ → τ} {Q Q' : Set τ} {h b : Matrix σ σ ℂ}
    (reach : ∀ s t, h s t ≠ 0 → pl s ∈ Q → pl t ∈ Q') (hb : Inside pl Q b) : Inside pl Q' (hᴴ * b * h) := by
  intro s t hst
  rw [Matrix.mul_apply] at hst
  obtain ⟨y, _, hy⟩ := Finset.exists_ne_zero_of_sum_ne_zero hst
  have hy1 := left_ne_zero_of_mul hy
  rw [Matrix.mul_apply] at hy1
  obtain ⟨x, _, hx⟩ := Finset.exists_ne_zero_of_sum_ne_zero hy1
  have hxs : h x s ≠ 0 := fun h0 => left_ne_zero_of_mul hx (by rw [Matrix.conjTranspose_apply, h0, star_zero])
  have hxy := hb x y (right_ne_zero_of_mul hx)
  exact ⟨reach x s hxs hxy.1, reach y t (right_ne_zero_of_mul hy) hxy.2⟩

/-- **Every walker hops at once**: a reading in `Q` after the hop is one, before it, where the hop comes from. -/
theorem takes_hop {pl : σ → τ} {Q Q' : Set τ} (h : κ → Matrix σ σ ℂ) (hh : ∀ k, (h k)ᴴ * h k = 1)
    (reach : ∀ k s t, h k s t ≠ 0 → pl s ∈ Q → pl t ∈ Q') : Takes pl (tens h) Q Q' :=
  takes_of (hop_unit h hh) fun k b hb => by
    rw [hop_through h hh]
    exact put_mem k (inside_through (reach k) hb)

/-- Two hops that are the same wherever they come into a region take its readings to the same ones. -/
theorem hop_agree {pl : σ → τ} {Q : Set τ} (h h' : κ → Matrix σ σ ℂ) (hh : ∀ k, (h k)ᴴ * h k = 1)
    (hh' : ∀ k, (h' k)ᴴ * h' k = 1) (same : ∀ k s t, pl s ∈ Q → h k s t = h' k s t) {M : Matrix (κ → σ) (κ → σ) ℂ}
    (hM : M ∈ doings κ pl Q) : (tens h)ᴴ * M * tens h = (tens h')ᴴ * M * tens h' := by
  have le : doings κ pl Q ≤ AlgHom.equalizer (through (tens h) (hop_unit h hh)) (through (tens h') (hop_unit h' hh')) :=
    AlgHom.adjoin_le_equalizer _ _ fun _ ⟨k, b, hb, e⟩ => by
      rw [e]
      show (tens h)ᴴ * put k b * tens h = (tens h')ᴴ * put k b * tens h'
      rw [hop_through h hh, hop_through h' hh']
      congr 1
      have right : b * h k = b * h' k := by
        ext s t
        rw [Matrix.mul_apply, Matrix.mul_apply]
        refine Finset.sum_congr rfl fun r _ => ?_
        by_cases hr : b s r = 0
        · rw [hr, zero_mul, zero_mul]
        · rw [same k r t (hb s r hr).2]
      have left : (h k)ᴴ * b = (h' k)ᴴ * b := by
        ext s t
        rw [Matrix.mul_apply, Matrix.mul_apply]
        refine Finset.sum_congr rfl fun r _ => ?_
        by_cases hr : b r t = 0
        · rw [hr, mul_zero, mul_zero]
        · rw [Matrix.conjTranspose_apply, Matrix.conjTranspose_apply, same k r s (hb r t hr).1]
      rw [Matrix.mul_assoc, right, ← Matrix.mul_assoc, left]
  exact le hM

end Steps

/-! ## 3. A step that leaves every walker where it is, and turns those that share a site -/

section Labels

variable {κ σ τ L : Type} [Fintype κ] [DecidableEq κ] [Fintype σ] [DecidableEq σ] [Fintype L] [DecidableEq L]

/-- **One walker's labels**: projectors, each its own mirror, no two with a state in common, whole together. -/
structure Labels (p : L → Matrix σ σ ℂ) : Prop where
  herm : ∀ l, (p l)ᴴ = p l
  sq : ∀ l, p l * p l = p l
  off : ∀ l l', l ≠ l' → p l * p l' = 0
  whole : ∑ l, p l = 1

/-- A number for every choice of a label for each walker, as a matrix. -/
def byLabel (p : L → Matrix σ σ ℂ) (f : (κ → L) → ℂ) : Matrix (κ → σ) (κ → σ) ℂ :=
  ∑ Y, f Y • tens fun k => p (Y k)

omit [Fintype σ] in
/-- The choices that give one walker one label. -/
theorem byLabel_ind {p : L → Matrix σ σ ℂ} (hp : ∑ l, p l = 1) (k : κ) (l : L) :
    byLabel p (fun Y => if Y k = l then 1 else 0) = put k (p l) := by
  ext s t
  have e : ∀ j, (Function.update (fun _ : κ => (1 : Matrix σ σ ℂ)) k (p l)) j (s j) (t j)
      = ∑ l', if j = k then (if l' = l then p l' (s j) (t j) else 0) else p l' (s j) (t j) := by
    intro j
    by_cases hj : j = k
    · subst hj
      simp
    · rw [Function.update_of_ne hj, ← hp, Matrix.sum_apply]
      simp only [hj, ite_false]
  unfold put byLabel
  rw [tens_apply, Finset.prod_congr rfl fun j _ => e j, Fintype.prod_sum, Matrix.sum_apply]
  refine Finset.sum_congr rfl fun Y _ => ?_
  rw [Matrix.smul_apply, tens_apply, smul_eq_mul]
  by_cases hY : Y k = l
  · simp only [hY, ite_true, one_mul]
    refine Finset.prod_congr rfl fun j _ => ?_
    by_cases hj : j = k
    · subst hj
      simp [hY]
    · simp [hj]
  · simp only [hY, ite_false, zero_mul]
    refine (Finset.prod_eq_zero (Finset.mem_univ k) ?_).symm
    simp [hY]

omit [Fintype σ] [DecidableEq L] in
theorem byLabel_one {p : L → Matrix σ σ ℂ} (hp : ∑ l, p l = 1) : byLabel p (fun _ : κ → L => 1) = 1 := by
  have h : byLabel p (fun _ : κ → L => 1) = tens fun _ : κ => ∑ l, p l := by
    ext s t
    simp only [byLabel, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul, one_mul]
    rw [Fintype.prod_sum]
  rw [h, hp, tens_one]

omit [DecidableEq L] in
theorem byLabel_mul {p : L → Matrix σ σ ℂ} (hp : Labels p) (f g : (κ → L) → ℂ) :
    byLabel p f * byLabel p g = byLabel p (f * g) := by
  have same : ∀ Y : κ → L, (tens fun k => p (Y k)) * (tens fun k => p (Y k)) = tens fun k => p (Y k) := by
    intro Y
    rw [tens_mul]
    exact congrArg tens (funext fun k => hp.sq (Y k))
  have apart : ∀ Y Y' : κ → L, Y' ≠ Y → (tens fun k => p (Y k)) * (tens fun k => p (Y' k)) = 0 := by
    intro Y Y' h
    rw [tens_mul]
    obtain ⟨k, hk⟩ := Function.ne_iff.mp h
    exact tens_eq_zero _ k (hp.off _ _ (Ne.symm hk))
  unfold byLabel
  rw [Matrix.sum_mul]
  refine Finset.sum_congr rfl fun Y _ => ?_
  rw [Matrix.mul_sum, Finset.sum_eq_single Y]
  · rw [Matrix.smul_mul, Matrix.mul_smul, same, smul_smul]
    rfl
  · intro Y' _ h
    rw [Matrix.smul_mul, Matrix.mul_smul, apart Y Y' h, smul_zero, smul_zero]
  · intro h
    exact absurd (Finset.mem_univ _) h

omit [Fintype σ] [DecidableEq σ] [DecidableEq L] in
theorem byLabel_star {p : L → Matrix σ σ ℂ} (hp : ∀ l, (p l)ᴴ = p l) (f : (κ → L) → ℂ) :
    (byLabel p f)ᴴ = byLabel p (star f) := by
  unfold byLabel
  rw [Matrix.conjTranspose_sum]
  refine Finset.sum_congr rfl fun Y _ => ?_
  rw [Matrix.conjTranspose_smul, tens_conj]
  simp only [hp, Pi.star_apply]

/-- The numbers over the walkers' labels, as matrices: sums go to sums and products to products. -/
def labelHom {p : L → Matrix σ σ ℂ} (hp : Labels p) : ((κ → L) → ℂ) →ₐ[ℂ] Matrix (κ → σ) (κ → σ) ℂ where
  toFun := byLabel p
  map_one' := byLabel_one hp.whole
  map_mul' := fun f g => (byLabel_mul hp f g).symm
  map_zero' := by
    unfold byLabel
    simp only [Pi.zero_apply, zero_smul, Finset.sum_const_zero]
  map_add' := fun f g => by
    unfold byLabel
    simp only [Pi.add_apply, add_smul, Finset.sum_add_distrib]
  commutes' := fun c => by
    have e : byLabel p (algebraMap ℂ ((κ → L) → ℂ) c) = c • byLabel p (fun _ : κ → L => 1) := by
      unfold byLabel
      rw [Finset.smul_sum]
      refine Finset.sum_congr rfl fun Y _ => ?_
      rw [smul_smul, mul_one]
      rfl
    rw [e, byLabel_one hp.whole, Algebra.algebraMap_eq_smul_one]

/-- The numbers over the walkers' labels whose matrix is done in the region `Q`. -/
def readIn (κ : Type) [Fintype κ] [DecidableEq κ] {p : L → Matrix σ σ ℂ} (hp : Labels p) (pl : σ → τ) (Q : Set τ) :
    Subalgebra ℂ ((κ → L) → ℂ) := (doings κ pl Q).comap (labelHom hp)

variable {p : L → Matrix σ σ ℂ} (hp : Labels p) {pl : σ → τ} {site : L → τ}
  (hs : ∀ l s t, p l s t ≠ 0 → pl s = site l ∧ pl t = site l)

include hs in
theorem ind_mem {Q : Set τ} (k : κ) {l : L} (hl : site l ∈ Q) :
    (fun Y : κ → L => if Y k = l then (1 : ℂ) else 0) ∈ readIn κ hp pl Q := by
  show byLabel p (fun Y => if Y k = l then 1 else 0) ∈ doings κ pl Q
  rw [byLabel_ind hp.whole]
  exact put_mem k fun s t h => by
    rw [(hs l s t h).1, (hs l s t h).2]
    exact ⟨hl, hl⟩

open Classical in
include hs in
/-- A number read off one walker where it is in the region, and one where it is not. -/
theorem lone_mem (Q : Set τ) (a : L → ℂ) (k : κ) :
    (fun Y : κ → L => if site (Y k) ∈ Q then a (Y k) else 1) ∈ readIn κ hp pl Q := by
  have e : (fun Y : κ → L => if site (Y k) ∈ Q then a (Y k) else 1)
      = 1 + ∑ l, (if site l ∈ Q then a l - 1 else 0) • fun Y : κ → L => if Y k = l then (1 : ℂ) else 0 := by
    funext Y
    simp only [Pi.add_apply, Pi.one_apply, Finset.sum_apply, Pi.smul_apply, smul_eq_mul, mul_ite, mul_one, mul_zero,
      Finset.sum_ite_eq, Finset.mem_univ, ite_true]
    split_ifs <;> ring
  rw [e]
  refine add_mem (one_mem _) (sum_mem fun l _ => ?_)
  by_cases hl : site l ∈ Q
  · exact Subalgebra.smul_mem _ (ind_mem hp hs k hl) _
  · rw [ite_eq_right hl, zero_smul]
    exact zero_mem _

open Classical in
include hs in
/-- A number read off two walkers where both are in the region, and one where they are not. -/
theorem pair_mem (Q : Set τ) (φ : L → L → ℂ) (j k : κ) :
    (fun Y : κ → L => if site (Y j) ∈ Q ∧ site (Y k) ∈ Q then φ (Y j) (Y k) else 1) ∈ readIn κ hp pl Q := by
  have e : (fun Y : κ → L => if site (Y j) ∈ Q ∧ site (Y k) ∈ Q then φ (Y j) (Y k) else 1)
      = 1 + ∑ l, ∑ l', (if site l ∈ Q ∧ site l' ∈ Q then φ l l' - 1 else 0)
          • ((fun Y : κ → L => if Y j = l then (1 : ℂ) else 0) * fun Y : κ → L => if Y k = l' then (1 : ℂ) else 0) := by
    funext Y
    simp only [Pi.add_apply, Pi.one_apply, Finset.sum_apply, Pi.smul_apply, Pi.mul_apply, smul_eq_mul, mul_ite, mul_one,
      mul_zero, Finset.sum_ite_eq, Finset.mem_univ, ite_true]
    split_ifs <;> ring
  rw [e]
  refine add_mem (one_mem _) (sum_mem fun l _ => sum_mem fun l' _ => ?_)
  by_cases hl : site l ∈ Q ∧ site l' ∈ Q
  · exact Subalgebra.smul_mem _ (mul_mem (ind_mem hp hs j hl.1) (ind_mem hp hs k hl.2)) _
  · rw [ite_eq_right hl, zero_smul]
    exact zero_mem _

omit [DecidableEq L] in
include hp in
theorem byLabel_unit {f : (κ → L) → ℂ} (hf : star f * f = 1) : (byLabel p f)ᴴ * byLabel p f = 1 := by
  rw [byLabel_star hp.herm, byLabel_mul hp, hf]
  exact byLabel_one hp.whole

omit [DecidableEq L] in
/-- A step that is one part done in the region after another done outside it takes the region's readings to its own. -/
theorem takes_parts {Q : Set τ} {f g : (κ → L) → ℂ} (hf : f ∈ readIn κ hp pl Q) (hg : g ∈ readIn κ hp pl Qᶜ)
    (h1 : star g * g = 1) : Takes pl (byLabel p (f * g) : Matrix (κ → σ) (κ → σ) ℂ) Q Q := by
  intro M hM
  have hA : (byLabel p f)ᴴ * M * byLabel p f ∈ doings κ pl Q := mul_mem (mul_mem (doings_star hf) hM) hf
  have hB : byLabel p g ∈ doings κ pl Qᶜ := hg
  have e : (byLabel p (f * g))ᴴ * M * byLabel p (f * g) = (byLabel p f)ᴴ * M * byLabel p f := by
    rw [← byLabel_mul hp, Matrix.conjTranspose_mul]
    calc (byLabel p g)ᴴ * (byLabel p f)ᴴ * M * (byLabel p f * byLabel p g)
        = (byLabel p g)ᴴ * ((byLabel p f)ᴴ * M * byLabel p f * byLabel p g) := by simp only [Matrix.mul_assoc]
      _ = (byLabel p g)ᴴ * (byLabel p g * ((byLabel p f)ᴴ * M * byLabel p f)) := by
          rw [doings_comm disjoint_compl_right hA hB]
      _ = (byLabel p f)ᴴ * M * byLabel p f := by rw [← Matrix.mul_assoc, byLabel_unit hp h1, Matrix.one_mul]
  rw [e]
  exact hA

open Classical in
/-- What the walkers in the region `R` do of a rule: each turned by a number of its own label, each two of them by a
    number of their labels. -/
def rulePart (site : L → τ) (a : κ → L → ℂ) (φ : κ → κ → L → L → ℂ) (R : Set τ) : (κ → L) → ℂ := fun Y =>
  (∏ k, if site (Y k) ∈ R then a k (Y k) else 1)
    * ∏ j, ∏ k, if site (Y j) ∈ R ∧ site (Y k) ∈ R then φ j k (Y j) (Y k) else 1

include hs in
theorem rulePart_mem (a : κ → L → ℂ) (φ : κ → κ → L → L → ℂ) (R : Set τ) :
    rulePart site a φ R ∈ readIn κ hp pl R := by
  classical
  have e : rulePart site a φ R = (∏ k, fun Y : κ → L => if site (Y k) ∈ R then a k (Y k) else 1)
      * ∏ j, ∏ k, fun Y : κ → L => if site (Y j) ∈ R ∧ site (Y k) ∈ R then φ j k (Y j) (Y k) else 1 := by
    funext Y
    simp only [rulePart, Pi.mul_apply, Finset.prod_apply]
  rw [e]
  exact mul_mem (prod_mem fun k _ => lone_mem hp hs R (a k) k)
    (prod_mem fun j _ => prod_mem fun k _ => pair_mem hp hs R (φ j k) j k)

omit [DecidableEq κ] [Fintype L] [DecidableEq L] in
theorem rulePart_unit (a : κ → L → ℂ) (φ : κ → κ → L → L → ℂ) (ha : ∀ k l, star (a k l) * a k l = 1)
    (hφ : ∀ j k l l', star (φ j k l l') * φ j k l l' = 1) (R : Set τ) :
    star (rulePart site a φ R) * rulePart site a φ R = 1 := by
  classical
  have one : ∀ (P : Prop) [Decidable P] (c : ℂ), star c * c = 1 →
      star (if P then c else 1) * (if P then c else 1) = 1 := by
    intro P _ c hc
    split_ifs
    · exact hc
    · rw [star_one, one_mul]
  funext Y
  simp only [rulePart, Pi.mul_apply, Pi.star_apply, star_mul', star_prod, Pi.one_apply]
  rw [mul_mul_mul_comm, ← Finset.prod_mul_distrib, ← Finset.prod_mul_distrib,
    Finset.prod_eq_one fun k _ => one _ _ (ha k (Y k)), one_mul]
  refine Finset.prod_eq_one fun j _ => ?_
  rw [← Finset.prod_mul_distrib]
  exact Finset.prod_eq_one fun k _ => one _ _ (hφ j k (Y j) (Y k))

open Classical in
omit [DecidableEq κ] [Fintype L] [DecidableEq L] in
/-- Where two walkers turn each other only at one site, the rule is the region's part and the part of all that is
    outside it. -/
theorem rule_parts (Q : Set τ) (a : κ → L → ℂ) (φ : κ → κ → L → L → ℂ)
    (hap : ∀ j k l l', site l ≠ site l' → φ j k l l' = 1) :
    (fun Y : κ → L => (∏ k, a k (Y k)) * ∏ j, ∏ k, φ j k (Y j) (Y k))
      = rulePart site a φ Q * rulePart site a φ Qᶜ := by
  funext Y
  have lone : ∏ k, a k (Y k) = (∏ k, if site (Y k) ∈ Q then a k (Y k) else 1)
      * ∏ k, if site (Y k) ∈ Qᶜ then a k (Y k) else 1 := by
    rw [← Finset.prod_mul_distrib]
    refine Finset.prod_congr rfl fun k _ => ?_
    by_cases h : site (Y k) ∈ Q <;> simp [h]
  have pairs : ∏ j, ∏ k, φ j k (Y j) (Y k)
      = (∏ j, ∏ k, if site (Y j) ∈ Q ∧ site (Y k) ∈ Q then φ j k (Y j) (Y k) else 1)
        * ∏ j, ∏ k, if site (Y j) ∈ Qᶜ ∧ site (Y k) ∈ Qᶜ then φ j k (Y j) (Y k) else 1 := by
    rw [← Finset.prod_mul_distrib]
    refine Finset.prod_congr rfl fun j _ => ?_
    rw [← Finset.prod_mul_distrib]
    refine Finset.prod_congr rfl fun k _ => ?_
    by_cases h : site (Y j) = site (Y k)
    · by_cases hj : site (Y k) ∈ Q <;> simp [h, hj]
    · rw [hap j k _ _ h]
      simp
  show (∏ k, a k (Y k)) * ∏ j, ∏ k, φ j k (Y j) (Y k) = _
  rw [lone, pairs, mul_mul_mul_comm]
  show _ = rulePart site a φ Q Y * rulePart site a φ Qᶜ Y
  unfold rulePart
  congr!

include hp hs in
/-- **WALKERS READ WHERE THEY ARE AND MEETING WHERE THEY SHARE A SITE CARRY NO READING OUT OF A REGION**: each walker
    turned by a number of its own label, each two by a number of their labels that is one where their sites are two. -/
theorem takes_rule (Q : Set τ) (a : κ → L → ℂ) (φ : κ → κ → L → L → ℂ) (ha : ∀ k l, star (a k l) * a k l = 1)
    (hφ : ∀ j k l l', star (φ j k l l') * φ j k l l' = 1) (hap : ∀ j k l l', site l ≠ site l' → φ j k l l' = 1) :
    Takes pl (byLabel p fun Y : κ → L => (∏ k, a k (Y k)) * ∏ j, ∏ k, φ j k (Y j) (Y k)) Q Q := by
  rw [rule_parts (site := site) Q a φ hap]
  exact takes_parts hp (rulePart_mem hp hs a φ Q) (rulePart_mem hp hs a φ Qᶜ) (rulePart_unit a φ ha hφ Qᶜ)

end Labels

/-! ## 4. The crew's walk, walker by walker -/

section Crew

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

/-- One walker's place, word and spin. -/
abbrev One (n : ℕ) (ι : Type) := TSite n × ι × Fin 2

/-- The walkers' places, words and spins, read walker by walker. -/
def seat : St κ n ι ≃ (κ → One n ι) where
  toFun := fun s k => (s.1 k, s.2.1 k, s.2.2 k)
  invFun := fun s => (fun k => (s k).1, fun k => (s k).2.1, fun k => (s k).2.2)
  left_inv := fun _ => rfl
  right_inv := fun _ => rfl

/-- A state of the walkers as one list of numbers, walker by walker. -/
def seated (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : (κ → One n ι) → ℂ :=
  fun s => Φ (fun k => (s k).1) (fun k => (s k).2.1) (fun k => (s k).2.2)

/-- The matrix `M` does what the map `T` of the states does. -/
def Is (M : Matrix (κ → One n ι) (κ → One n ι) ℂ)
    (T : (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)) : Prop :=
  ∀ Φ, M *ᵥ seated Φ = seated (T Φ)

omit [DecidableEq ι] in
theorem is_after {M N : Matrix (κ → One n ι) (κ → One n ι) ℂ}
    {T T' : (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)} (h : Is M T)
    (h' : Is N T') : Is (M * N) fun Φ => T (T' Φ) := fun Φ => by
  rw [← Matrix.mulVec_mulVec, h' Φ, h]

/-- One walker carried from the site `f x` to the site `x`, its word kept, its spin met by `P`, and turned by its
    word's charge times the angle `θ x`. -/
def jump (z : AddChar G ℂ) (q : ι → ℤ) (f : TSite n → TSite n) (θ : TSite n → G) (P : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix (One n ι) (One n ι) ℂ := fun s t =>
  if t.1 = f s.1 ∧ t.2.1 = s.2.1 then z (q s.2.1 • θ s.1) * P s.2.2 t.2.2 else 0

/-- **One walker's hop** by `m` along `a` in the field `u`: the part from behind and the part from ahead. -/
def hopOne (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) : Matrix (One n ι) (One n ι) ℂ :=
  jump z q (tmove a (-(m : ℤ))) (fun x => talong u a m (tmove a (-(m : ℤ)) x)) (Encounter.spinProj a true)
    + jump z q (tmove a (m : ℤ)) (fun x => -(talong u a m x)) (Encounter.spinProj a false)

omit [Fintype κ] [Fintype ι] [NeZero n] [DecidableEq ι] in
theorem seated_update (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (s : κ → One n ι) (k : κ) (t : One n ι) :
    seated Φ (Function.update s k t) = Φ (Function.update (fun j => (s j).1) k t.1)
      (Function.update (fun j => (s j).2.1) k t.2.1) (Function.update (fun j => (s j).2.2) k t.2.2) := by
  have e1 : (fun j => (Function.update s k t j).1) = Function.update (fun j => (s j).1) k t.1 := by
    funext j
    by_cases hj : j = k
    · subst hj
      simp only [Function.update_self]
    · simp only [Function.update_of_ne hj]
  have e2 : (fun j => (Function.update s k t j).2.1) = Function.update (fun j => (s j).2.1) k t.2.1 := by
    funext j
    by_cases hj : j = k
    · subst hj
      simp only [Function.update_self]
    · simp only [Function.update_of_ne hj]
  have e3 : (fun j => (Function.update s k t j).2.2) = Function.update (fun j => (s j).2.2) k t.2.2 := by
    funext j
    by_cases hj : j = k
    · subst hj
      simp only [Function.update_self]
    · simp only [Function.update_of_ne hj]
  unfold seated
  rw [e1, e2, e3]

omit [Fintype κ] in
theorem own_jump (z : AddChar G ℂ) (q : ι → ℤ) (f : TSite n → TSite n) (θ : TSite n → G)
    (P : Matrix (Fin 2) (Fin 2) ℂ) (k : κ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (s : κ → One n ι) :
    own k (jump z q f θ P) (seated Φ) s
      = own k P (z (q (s k).2.1 • θ (s k).1) • Φ (Function.update (fun j => (s j).1) k (f (s k).1))
          (fun j => (s j).2.1)) (fun j => (s j).2.2) := by
  unfold own
  rw [Fintype.sum_prod_type, Finset.sum_eq_single (f (s k).1), Fintype.sum_prod_type,
    Finset.sum_eq_single (s k).2.1]
  · refine Finset.sum_congr rfl fun c _ => ?_
    rw [seated_update]
    show (if f (s k).1 = f (s k).1 ∧ (s k).2.1 = (s k).2.1 then _ else 0) * _ = _
    rw [ite_eq_left ⟨rfl, rfl⟩]
    have w : Function.update (fun j => (s j).2.1) k (s k).2.1 = fun j => (s j).2.1 := Function.update_eq_self k _
    show _ * Φ _ (Function.update (fun j => (s j).2.1) k (s k).2.1) _ = P (s k).2.2 c * (z _ * _)
    rw [w]
    ring
  · intro i _ hi
    refine Finset.sum_eq_zero fun c _ => ?_
    show (if f (s k).1 = f (s k).1 ∧ i = (s k).2.1 then _ else 0) * _ = _
    rw [ite_eq_right fun h => hi h.2, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ _) h
  · intro y _ hy
    refine Finset.sum_eq_zero fun c _ => ?_
    show (if y = f (s k).1 ∧ c.1 = (s k).2.1 then _ else 0) * _ = _
    rw [ite_eq_right fun h => hy h.1, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ _) h

/-- **The matrix of one walker's hop is the crew's hop of that walker.** -/
theorem is_hop (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ) :
    Is (put k (hopOne z (q k) u a m)) (crewHop (wordCrew (spinsOnly κ) z q) u a m k) := by
  intro Φ
  unfold put
  rw [tens_single]
  funext s
  rw [hopOne, ← own_sum]
  show own k _ (seated Φ) s + own k _ (seated Φ) s = _
  rw [own_jump, own_jump, ← total_single q (fun j => (s j).2.1) k, ← total_single q (fun j => (s j).2.1) k]
  rfl

/-- All the walkers of a list hop, one after another: one matrix, each walker's own hop on it. -/
theorem is_hops (h : κ → Matrix (One n ι) (One n ι) ℂ)
    (T : κ → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ))
    (hT : ∀ k, Is (put k (h k)) (T k)) :
    ∀ ks : List κ, ks.Nodup → Is (tens fun k => if k ∈ ks then h k else 1) fun Φ => ks.foldl (fun Φ k => T k Φ) Φ
  | [], _ => fun Φ => by
    simp only [List.not_mem_nil, ite_false]
    rw [tens_one, Matrix.one_mulVec]
    rfl
  | k :: ks, hk => by
    have hk' := List.nodup_cons.mp hk
    have e : (tens fun j => if j ∈ k :: ks then h j else 1)
        = (tens fun j => if j ∈ ks then h j else 1) * put k (h k) := by
      unfold put
      rw [tens_mul]
      congr 1
      funext j
      by_cases hj : j = k
      · subst hj
        rw [Function.update_self, ite_eq_left List.mem_cons_self, ite_eq_right hk'.1, Matrix.one_mul]
      · rw [Function.update_of_ne hj, Matrix.mul_one]
        simp only [List.mem_cons, hj, false_or]
    rw [e]
    exact is_after (is_hops h T hT ks hk'.2) (hT k)

end Crew

/-! ## 5. The reads and the meeting, by the walkers' labels -/

section Rule

open scoped Kronecker

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

/-- **A walker's label**: its site, its word and its value on the line that is read. -/
abbrev Label (n : ℕ) (ι : Type) := TSite n × ι × Bool

/-- The projector on a label. -/
def lab (C : Matrix (Fin 2) (Fin 2) ℂ) (l : Label n ι) : Matrix (One n ι) (One n ι) ℂ :=
  Matrix.single l.1 l.1 1 ⊗ₖ (Matrix.single l.2.1 l.2.1 1 ⊗ₖ half C l.2.2)

omit [Fintype ι] [NeZero n] in
theorem lab_apply (C : Matrix (Fin 2) (Fin 2) ℂ) (l : Label n ι) (s t : One n ι) :
    lab C l s t = (if l.1 = s.1 ∧ l.1 = t.1 then 1 else 0)
      * ((if l.2.1 = s.2.1 ∧ l.2.1 = t.2.1 then 1 else 0) * half C l.2.2 s.2.2 t.2.2) := by
  unfold lab
  rw [Matrix.kroneckerMap_apply, Matrix.kroneckerMap_apply, Matrix.single_apply, Matrix.single_apply]

omit [Fintype ι] [NeZero n] in
theorem lab_at (C : Matrix (Fin 2) (Fin 2) ℂ) (l : Label n ι) (s t : One n ι) (h : lab C l s t ≠ 0) :
    s.1 = l.1 ∧ t.1 = l.1 := by
  rw [lab_apply] at h
  by_cases h1 : l.1 = s.1 ∧ l.1 = t.1
  · exact ⟨h1.1.symm, h1.2.symm⟩
  · rw [ite_eq_right h1, zero_mul] at h
    exact absurd rfl h

theorem lab_labels (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) :
    Labels (lab C : Label n ι → Matrix (One n ι) (One n ι) ℂ) where
  herm := fun l => by
    unfold lab
    rw [Matrix.conjTranspose_kronecker, Matrix.conjTranspose_kronecker, Matrix.conjTranspose_single,
      Matrix.conjTranspose_single, star_one, half_herm C hH]
  sq := fun l => by
    unfold lab
    rw [← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul, Matrix.single_mul_single_same,
      Matrix.single_mul_single_same, mul_one, half_sq C hC]
  off := by
    rintro ⟨y, i, b⟩ ⟨y', i', b'⟩ h
    unfold lab
    rw [← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul]
    by_cases hy : y = y'
    · subst hy
      by_cases hi : i = i'
      · subst hi
        have hb : b' = !b := by
          cases b <;> cases b' <;> simp_all
        subst hb
        rw [half_off C hC, Matrix.kronecker_zero, Matrix.kronecker_zero]
      · rw [Matrix.single_mul_single_of_ne _ _ _ _ hi, Matrix.zero_kronecker, Matrix.kronecker_zero]
    · rw [Matrix.single_mul_single_of_ne _ _ _ _ hy, Matrix.zero_kronecker]
  whole := by
    ext s t
    rw [Matrix.sum_apply]
    simp only [lab_apply]
    rw [Fintype.sum_prod_type, Finset.sum_eq_single s.1]
    · rw [Fintype.sum_prod_type, Finset.sum_eq_single s.2.1]
      · rw [Fintype.sum_bool]
        have w : half C true s.2.2 t.2.2 + half C false s.2.2 t.2.2 = (1 : Matrix (Fin 2) (Fin 2) ℂ) s.2.2 t.2.2 := by
          rw [← half_whole C, Matrix.add_apply, add_comm]
        show (if s.1 = s.1 ∧ s.1 = t.1 then (1 : ℂ) else 0)
              * ((if s.2.1 = s.2.1 ∧ s.2.1 = t.2.1 then (1 : ℂ) else 0) * half C true s.2.2 t.2.2)
            + (if s.1 = s.1 ∧ s.1 = t.1 then (1 : ℂ) else 0)
              * ((if s.2.1 = s.2.1 ∧ s.2.1 = t.2.1 then (1 : ℂ) else 0) * half C false s.2.2 t.2.2) = _
        rw [← mul_add, ← mul_add, w]
        by_cases h1 : s.1 = t.1
        · by_cases h2 : s.2.1 = t.2.1
          · by_cases h3 : s.2.2 = t.2.2
            · have h : s = t := Prod.ext h1 (Prod.ext h2 h3)
              subst h
              simp
            · rw [Matrix.one_apply_ne h3, Matrix.one_apply_ne fun h => h3 (congrArg (fun x => x.2.2) h), mul_zero,
                mul_zero]
          · rw [ite_eq_right (c := s.2.1 = s.2.1 ∧ s.2.1 = t.2.1) fun h => h2 h.2, zero_mul, mul_zero,
              Matrix.one_apply_ne fun h => h2 (congrArg (fun x => x.2.1) h)]
        · rw [ite_eq_right fun h => h1 h.2, zero_mul, Matrix.one_apply_ne fun h => h1 (congrArg (fun x => x.1) h)]
      · intro i _ hi
        refine Finset.sum_eq_zero fun b _ => ?_
        show (if s.1 = s.1 ∧ s.1 = t.1 then (1 : ℂ) else 0) * ((if i = s.2.1 ∧ i = t.2.1 then (1 : ℂ) else 0) * _) = 0
        rw [ite_eq_right (c := i = s.2.1 ∧ i = t.2.1) fun h => hi h.1, zero_mul, mul_zero]
      · intro h
        exact absurd (Finset.mem_univ _) h
    · intro y _ hy
      refine Finset.sum_eq_zero fun l _ => ?_
      show (if y = s.1 ∧ y = t.1 then (1 : ℂ) else 0) * _ = 0
      rw [ite_eq_right fun h => hy h.1, zero_mul]
    · intro h
      exact absurd (Finset.mem_univ _) h

/-- What one walker's read turns its label by. -/
def readTurn (ϑ : ι → ℝ) (m : κ → Bool) (k : κ) (l : Label n ι) : ℂ :=
  CrewMeet.turn (ϑ l.2.1 * (CrewMeet.sg (m k) * CrewMeet.sg l.2.2))

/-- What two walkers turn each other by: one where their sites are two. -/
def meetTurn (g : ι → ι → ℝ) (j k : κ) (l l' : Label n ι) : ℂ :=
  CrewMeet.turn (if j ≠ k ∧ l.1 = l'.1 then g l.2.1 l'.2.1 * (CrewMeet.sg l.2.2 * CrewMeet.sg l'.2.2) / 2 else 0)

/-- **The reads and the meeting as one matrix on the walkers**: every walker turned by its own label, every two by
    theirs. -/
def ruleM (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) :
    Matrix (κ → One n ι) (κ → One n ι) ℂ :=
  byLabel (lab C) fun Y => (∏ k, readTurn ϑ m k (Y k)) * ∏ j, ∏ k, meetTurn g j k (Y j) (Y k)

theorem turn_sum {J : Type} (S : Finset J) (f : J → ℝ) :
    CrewMeet.turn (∑ j ∈ S, f j) = ∏ j ∈ S, CrewMeet.turn (f j) := by
  classical
  induction S using Finset.induction_on with
  | empty => exact CrewMeet.turn_zero
  | insert a S ha ih => rw [Finset.sum_insert ha, Finset.prod_insert ha, CrewMeet.turn_add, ih]

/-- A read on the line `C` turns each of the line's two values by its own angle. -/
theorem markRead_half (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (θ : ℝ) (m b : Bool) :
    markRead C θ m * half C b = CrewMeet.turn (θ * (CrewMeet.sg m * CrewMeet.sg b)) • half C b := by
  have hl : C * half C b = ((CrewMeet.sg b : ℝ) : ℂ) • half C b := by
    cases b
    · simp only [half, CrewMeet.sg_false, Complex.ofReal_one, one_smul, Matrix.mul_smul, mul_add, Matrix.mul_one, hC]
      rw [add_comm]
    · simp only [half, CrewMeet.sg_true, Complex.ofReal_neg, Complex.ofReal_one, neg_smul, one_smul, Matrix.mul_smul,
        mul_add, Matrix.mul_one, mul_neg, hC]
      module
  rw [CrewMeet.turn_pm _ _ (CrewMeet.sg_mul_pm m b)]
  unfold markRead
  rw [Matrix.sub_mul, Matrix.smul_mul, Matrix.smul_mul, Matrix.one_mul, hl, smul_smul, ← sub_smul, Complex.ofReal_mul]
  congr 1
  ring

omit [Fintype ι] [DecidableEq ι] [NeZero n] in
/-- **The rule where the walkers stand, by the values of the line**: each choice of a value for every walker is turned
    by every walker's read and every two walkers' meeting. -/
theorem markRule_sum (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (X : Places κ n) (w : κ → ι) :
    markRule C ϑ g m X w = ∑ ε : κ → Bool, ((∏ k, readTurn ϑ m k (X k, w k, ε k))
      * ∏ j, ∏ k, meetTurn g j k (X j, w j, ε j) (X k, w k, ε k)) • tens fun k => half C (ε k) := by
  unfold markRule
  rw [Matrix.mul_sum]
  refine Finset.sum_congr rfl fun ε _ => ?_
  have reads : (tens fun k => markRead C (ϑ (w k)) (m k)) * (tens fun k => half C (ε k))
      = (∏ k, readTurn ϑ m k (X k, w k, ε k)) • tens fun k => half C (ε k) := by
    rw [tens_mul]
    simp only [markRead_half C hC]
    ext s t
    simp only [tens_apply, Matrix.smul_apply, smul_eq_mul]
    exact Finset.prod_mul_distrib
  have meets : CrewMeet.turn (e2 (fun j k => g (w j) (w k)) X ε)
      = ∏ j, ∏ k, meetTurn g j k (X j, w j, ε j) (X k, w k, ε k) := by
    unfold e2
    rw [Finset.sum_div, turn_sum]
    refine Finset.prod_congr rfl fun j _ => ?_
    rw [Finset.sum_div, turn_sum]
    refine Finset.prod_congr rfl fun k _ => ?_
    unfold meetTurn
    congr 1
    show (if j ≠ k ∧ X j = X k then _ else (0 : ℝ)) / 2 = if j ≠ k ∧ X j = X k then _ else 0
    split_ifs
    · rfl
    · exact zero_div 2
  rw [Matrix.mul_smul, reads, smul_smul, meets, mul_comm]

/-- **The matrix of the reads and the meeting is the crew's rule.** -/
theorem is_rule (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) :
    Is (ruleM C ϑ g m : Matrix (κ → One n ι) (κ → One n ι) ℂ)
      (crewRule (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v)) := by
  intro Φ
  funext s
  let at' : (κ → Fin 2) → (κ → One n ι) := fun σ k => ((s k).1, (s k).2.1, σ k)
  let on' : (κ → Bool) → (κ → Label n ι) := fun ε k => ((s k).1, (s k).2.1, ε k)
  have at_inj : Function.Injective at' := fun σ σ' h =>
    funext fun k => congrArg (fun x : One n ι => x.2.2) (congrFun h k)
  have on_inj : Function.Injective on' := fun ε ε' h =>
    funext fun k => congrArg (fun x : Label n ι => x.2.2) (congrFun h k)
  have at_out : ∀ t : κ → One n ι, t ∉ Set.range at' → ∃ k, ¬((t k).1 = (s k).1 ∧ (t k).2.1 = (s k).2.1) := by
    intro t ht
    by_contra h
    push Not at h
    exact ht ⟨fun k => (t k).2.2, funext fun k => Prod.ext (h k).1.symm (Prod.ext (h k).2.symm rfl)⟩
  have on_out : ∀ Y : κ → Label n ι, Y ∉ Set.range on' → ∃ k, ¬((Y k).1 = (s k).1 ∧ (Y k).2.1 = (s k).2.1) := by
    intro Y hY
    by_contra h
    push Not at h
    exact hY ⟨fun k => (Y k).2.2, funext fun k => Prod.ext (h k).1.symm (Prod.ext (h k).2.symm rfl)⟩
  show ∑ t, ruleM C ϑ g m s t * seated Φ t
    = ∑ σ, markRule C ϑ g m (fun k => (s k).1) (fun k => (s k).2.1) (fun k => (s k).2.2) σ
        * Φ (fun k => (s k).1) (fun k => (s k).2.1) σ
  symm
  refine Fintype.sum_of_injective at' at_inj _ _ (fun t ht => ?_) fun σ => ?_
  · obtain ⟨k, hk⟩ := at_out t ht
    have z : ruleM C ϑ g m s t = 0 := by
      unfold ruleM byLabel
      rw [Matrix.sum_apply]
      refine Finset.sum_eq_zero fun Y _ => ?_
      rw [Matrix.smul_apply, tens_apply, Finset.prod_eq_zero (Finset.mem_univ k), smul_zero]
      rw [lab_apply]
      by_cases h1 : (Y k).1 = (s k).1 ∧ (Y k).1 = (t k).1
      · by_cases h2 : (Y k).2.1 = (s k).2.1 ∧ (Y k).2.1 = (t k).2.1
        · exact absurd ⟨h1.2.symm.trans h1.1, h2.2.symm.trans h2.1⟩ hk
        · rw [ite_eq_right h2, zero_mul, mul_zero]
      · rw [ite_eq_right h1, zero_mul]
    rw [z, zero_mul]
  · show markRule C ϑ g m (fun k => (s k).1) (fun k => (s k).2.1) (fun k => (s k).2.2) σ * _
      = ruleM C ϑ g m s (at' σ) * Φ (fun k => (s k).1) (fun k => (s k).2.1) σ
    congr 1
    rw [markRule_sum C hC]
    unfold ruleM byLabel
    rw [Matrix.sum_apply, Matrix.sum_apply]
    refine Fintype.sum_of_injective on' on_inj _ _ (fun Y hY => ?_) fun ε => ?_
    · obtain ⟨k, hk⟩ := on_out Y hY
      rw [Matrix.smul_apply, tens_apply, Finset.prod_eq_zero (Finset.mem_univ k), smul_zero]
      rw [lab_apply]
      by_cases h1 : (Y k).1 = (s k).1
      · rw [ite_eq_right (c := (Y k).2.1 = (s k).2.1 ∧ _) fun h => hk ⟨h1, h.1⟩, zero_mul, mul_zero]
      · rw [ite_eq_right fun h => h1 h.1, zero_mul]
    · rw [Matrix.smul_apply, Matrix.smul_apply, tens_apply, tens_apply]
      congr 1
      refine Finset.prod_congr rfl fun k _ => ?_
      rw [lab_apply]
      show _ = (if (s k).1 = (s k).1 ∧ (s k).1 = (s k).1 then (1 : ℂ) else 0)
        * ((if (s k).2.1 = (s k).2.1 ∧ (s k).2.1 = (s k).2.1 then 1 else 0) * half C (ε k) (s k).2.2 (σ k))
      rw [ite_eq_left ⟨rfl, rfl⟩, ite_eq_left ⟨rfl, rfl⟩, one_mul, one_mul]

/-- **THE READS AND THE MEETING CARRY NO READING OUT OF A REGION**, for every table of angles and strengths. -/
theorem takes_ruleM (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (Q : Set (TSite n)) :
    Takes (fun s : One n ι => s.1) (ruleM C ϑ g m : Matrix (κ → One n ι) (κ → One n ι) ℂ) Q Q :=
  takes_rule (lab_labels C hC hH) (site := fun l => l.1) (fun l s t h => lab_at C l s t h) Q (readTurn ϑ m)
    (meetTurn g) (fun _ _ => turn_star _) (fun _ _ _ _ => turn_star _) fun j k l l' h => by
      unfold meetTurn
      rw [ite_eq_right fun h' => h h'.2, CrewMeet.turn_zero]

end Rule

/-! ## 6. The walk of all the walkers, and where it takes a reading -/

section Walk

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

omit [NeZero n] in
/-- Two parts of a hop, one with its mirror taken: their spins' matrices meet, at each site they both come to. -/
theorem jump_star [Fintype (TSite n)] (z : AddChar G ℂ) (q : ι → ℤ) (f f' : TSite n → TSite n) (θ θ' : TSite n → G)
    (P P' : Matrix (Fin 2) (Fin 2) ℂ) (s t : One n ι) :
    ((jump z q f θ P)ᴴ * jump z q f' θ' P') s t
      = ∑ y, if s.1 = f y ∧ t.1 = f' y ∧ s.2.1 = t.2.1 then
          star (z (q s.2.1 • θ y)) * z (q s.2.1 • θ' y) * (Pᴴ * P') s.2.2 t.2.2 else 0 := by
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun y _ => ?_
  rw [Fintype.sum_prod_type, Finset.sum_eq_single s.2.1]
  · show ∑ c, star (if s.1 = f y ∧ s.2.1 = s.2.1 then z (q s.2.1 • θ y) * P c s.2.2 else 0)
        * (if t.1 = f' y ∧ t.2.1 = s.2.1 then z (q s.2.1 • θ' y) * P' c t.2.2 else 0) = _
    by_cases h : s.1 = f y ∧ t.1 = f' y ∧ s.2.1 = t.2.1
    · rw [ite_eq_left h, Matrix.mul_apply, Finset.mul_sum]
      refine Finset.sum_congr rfl fun c _ => ?_
      rw [ite_eq_left ⟨h.1, rfl⟩, ite_eq_left ⟨h.2.1, h.2.2.symm⟩, star_mul', Matrix.conjTranspose_apply]
      ring
    · rw [ite_eq_right h]
      refine Finset.sum_eq_zero fun c _ => ?_
      by_cases h1 : s.1 = f y
      · rw [ite_eq_right (c := t.1 = f' y ∧ t.2.1 = s.2.1) fun h' => h ⟨h1, h'.1, h'.2.symm⟩, mul_zero]
      · rw [ite_eq_right (c := s.1 = f y ∧ s.2.1 = s.2.1) fun h' => h1 h'.1, star_zero, zero_mul]
  · intro i _ hi
    refine Finset.sum_eq_zero fun c _ => ?_
    show star (if s.1 = f y ∧ s.2.1 = i then z (q i • θ y) * P c s.2.2 else 0) * _ = 0
    rw [ite_eq_right (c := s.1 = f y ∧ s.2.1 = i) fun h => hi h.2.symm, star_zero, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ _) h

/-- **One walker's hop is reversible**, in every field on the links. -/
theorem hopOne_unit (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) :
    (hopOne z q u a m)ᴴ * hopOne z q u a m = (1 : Matrix (One n ι) (One n ι) ℂ) := by
  have cross : ∀ b, (Encounter.spinProj a b)ᴴ * Encounter.spinProj a (!b) = 0 := fun b => by
    rw [proj_herm]
    exact spinProj_off a b
  have keep : ∀ b, (Encounter.spinProj a b)ᴴ * Encounter.spinProj a b = Encounter.spinProj a b := fun b => by
    rw [proj_herm]
    exact spinProj_sq a b
  have back : ∀ (k : ℤ) (s t : One n ι) (θ : TSite n → G) (P : Matrix (Fin 2) (Fin 2) ℂ),
      (∑ y, if s.1 = tmove a k y ∧ t.1 = tmove a k y ∧ s.2.1 = t.2.1 then
          star (z (q s.2.1 • θ y)) * z (q s.2.1 • θ y) * P s.2.2 t.2.2 else 0)
        = if s.1 = t.1 ∧ s.2.1 = t.2.1 then P s.2.2 t.2.2 else 0 := by
    intro k s t θ P
    rw [Finset.sum_eq_single (tmove a (-k) s.1)]
    · rw [tmove_forth]
      by_cases h : s.1 = t.1 ∧ s.2.1 = t.2.1
      · rw [ite_eq_left h, ite_eq_left ⟨rfl, h.1.symm, h.2⟩, hz, one_mul]
      · rw [ite_eq_right h, ite_eq_right fun h' => h ⟨h'.2.1.symm, h'.2.2⟩]
    · intro y _ hy
      refine ite_eq_right fun h => hy ?_
      rw [h.1, CrewRest.tmove_back]
    · intro h
      exact absurd (Finset.mem_univ _) h
  ext s t
  unfold hopOne
  rw [Matrix.conjTranspose_add, Matrix.add_mul, Matrix.mul_add, Matrix.mul_add, Matrix.add_apply, Matrix.add_apply,
    Matrix.add_apply, jump_star, jump_star, jump_star, jump_star, keep, keep, show false = !true from rfl, cross true,
    show true = !false from rfl]
  rw [show (!(!false)) = false from rfl, cross false, back, back]
  simp only [Matrix.zero_apply, mul_zero, ite_self, Finset.sum_const_zero, add_zero, zero_add]
  have w : Encounter.spinProj a true s.2.2 t.2.2 + Encounter.spinProj a false s.2.2 t.2.2
      = (1 : Matrix (Fin 2) (Fin 2) ℂ) s.2.2 t.2.2 := by rw [← spinProj_whole a, Matrix.add_apply]
  by_cases h : s.1 = t.1 ∧ s.2.1 = t.2.1
  · rw [ite_eq_left h, ite_eq_left h]
    show Encounter.spinProj a true s.2.2 t.2.2 + Encounter.spinProj a false s.2.2 t.2.2 = _
    rw [w]
    by_cases h3 : s.2.2 = t.2.2
    · have e : s = t := Prod.ext h.1 (Prod.ext h.2 h3)
      rw [e, Matrix.one_apply_eq, Matrix.one_apply_eq]
    · rw [Matrix.one_apply_ne h3, Matrix.one_apply_ne fun e => h3 (congrArg (fun x => x.2.2) e)]
  · rw [ite_eq_right h, ite_eq_right h, add_zero,
      Matrix.one_apply_ne fun e => h ⟨congrArg (fun x => x.1) e, congrArg (fun x => x.2.1) e⟩]

/-- **One sub-step as a matrix**: every walker hops, then the reads and the meeting. -/
def stepM (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep) : Matrix (κ → One n ι) (κ → One n ι) ℂ :=
  ruleM C ϑ g m * tens fun k => hopOne z (q k) u s.axis s.size

/-- **The walk as a matrix**, its sub-steps in time order. -/
def walkM (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) : List SubStep → Matrix (κ → One n ι) (κ → One n ι) ℂ
  | [] => 1
  | s :: l => walkM C ϑ g m z q u l * stepM C ϑ g m z q u s

theorem is_step (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep) :
    Is (stepM C ϑ g m z q u s) (crewStep (wordCrew (spinsOnly κ) z q)
      (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v) (everyone κ) u s) := by
  have hops := is_hops (fun k => hopOne z (q k) u s.axis s.size)
    (fun k => crewHop (wordCrew (spinsOnly κ) z q) u s.axis s.size k) (fun k => is_hop z q u s.axis s.size k)
    (everyone κ) (Finset.nodup_toList _)
  have all : (tens fun k => if k ∈ everyone κ then hopOne z (q k) u s.axis s.size else 1)
      = (tens fun k => hopOne z (q k) u s.axis s.size : Matrix (κ → One n ι) (κ → One n ι) ℂ) :=
    congrArg tens (funext fun k => ite_eq_left (Finset.mem_toList.mpr (Finset.mem_univ k)))
  rw [all] at hops
  intro Φ
  show (ruleM C ϑ g m * tens fun k => hopOne z (q k) u s.axis s.size) *ᵥ seated Φ = _
  rw [← Matrix.mulVec_mulVec, hops Φ]
  exact is_rule C hC ϑ g m _

/-- **The matrix of the walk is the crew's walk.** -/
theorem is_walk (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) :
    ∀ l : List SubStep, Is (walkM C ϑ g m z q u l) (markWalk C ϑ g m z q (everyone κ) u l)
  | [] => fun Φ => Matrix.one_mulVec _
  | s :: l => fun Φ => by
    show (walkM C ϑ g m z q u l * stepM C ϑ g m z q u s) *ᵥ seated Φ = _
    rw [← Matrix.mulVec_mulVec, is_step C hC ϑ g m z q u s Φ]
    exact is_walk C hC ϑ g m z q u l _

/-- **A region widened**: every site within `r a` of a site of it along every axis `a`, on the torus. -/
def wide (r : Axis → ℕ) (Q : Set (TSite n)) : Set (TSite n) :=
  {y | ∃ x ∈ Q, ∃ d : Axis → ℤ, (∀ a, (d a).natAbs ≤ r a) ∧ y = x + fun a => (d a : ZMod n)}

omit [NeZero n] in
theorem wide_self (r : Axis → ℕ) (Q : Set (TSite n)) : Q ⊆ wide r Q := fun x hx =>
  ⟨x, hx, 0, fun _ => by simp, by
    funext a
    simp⟩

omit [NeZero n] in
theorem wide_wide (r r' : Axis → ℕ) (Q : Set (TSite n)) : wide r (wide r' Q) ⊆ wide (fun a => r a + r' a) Q := by
  rintro y ⟨x', ⟨x, hx, d, hd, rfl⟩, d', hd', rfl⟩
  refine ⟨x, hx, fun a => d a + d' a, fun a => ?_, ?_⟩
  · exact (Int.natAbs_add_le _ _).trans ((add_le_add (hd a) (hd' a)).trans (add_comm _ _).le)
  · funext a
    show x a + (d a : ZMod n) + (d' a : ZMod n) = x a + ((d a + d' a : ℤ) : ZMod n)
    rw [Int.cast_add, add_assoc]

omit [NeZero n] in
theorem wide_mono {r r' : Axis → ℕ} (h : ∀ a, r a ≤ r' a) (Q : Set (TSite n)) : wide r Q ⊆ wide r' Q :=
  fun _ ⟨x, hx, d, hd, e⟩ => ⟨x, hx, d, fun a => (hd a).trans (h a), e⟩

omit [NeZero n] in
/-- A site moved along one axis is within that move of where it was. -/
theorem moved_wide {Q : Set (TSite n)} {x : TSite n} (hx : x ∈ Q) (a : Axis) (k : ℤ) {m : ℕ} (hk : k.natAbs ≤ m) :
    tmove a k x ∈ wide (fun b => if b = a then m else 0) Q := by
  refine ⟨x, hx, fun b => if b = a then k else 0, fun b => ?_, ?_⟩
  · by_cases h : b = a
    · simp only [h, ite_true]
      exact hk
    · simp only [h, ite_false]
      exact le_refl 0
  · unfold tmove
    congr 1
    funext b
    by_cases h : b = a
    · subst h
      simp
    · simp [h]

omit [Fintype ι] [NeZero n] in
/-- **Where a hop comes from**: a walker in a region after its hop was in the region widened by the hop before it. -/
theorem hopOne_reach (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (Q : Set (TSite n))
    (s t : One n ι) (h : hopOne z q u a m s t ≠ 0) (hs : s.1 ∈ Q) :
    t.1 ∈ wide (fun b => if b = a then m else 0) Q := by
  have h' : jump z q (tmove a (-(m : ℤ))) (fun x => talong u a m (tmove a (-(m : ℤ)) x)) (Encounter.spinProj a true) s t
      + jump z q (tmove a (m : ℤ)) (fun x => -(talong u a m x)) (Encounter.spinProj a false) s t ≠ 0 := h
  by_cases h1 : t.1 = tmove a (-(m : ℤ)) s.1
  · rw [h1]
    exact moved_wide hs a _ (by simp)
  · by_cases h2 : t.1 = tmove a (m : ℤ) s.1
    · rw [h2]
      exact moved_wide hs a _ (by simp)
    · refine absurd ?_ h'
      unfold jump
      rw [ite_eq_right fun e => h1 e.1, ite_eq_right fun e => h2 e.1, add_zero]

omit [Fintype ι] [NeZero n] in
/-- Two fields that are the same on the links that a hop into a region crosses give the same hop into it. -/
theorem hopOne_agree (z : AddChar G ℂ) (q : ι → ℤ) (u u' : TLinks n G) (a : Axis) (m : ℕ) (Q : Set (TSite n))
    (h : ∀ y ∈ wide (fun b => if b = a then m else 0) Q, u a y = u' a y) (s t : One n ι) (hs : s.1 ∈ Q) :
    hopOne z q u a m s t = hopOne z q u' a m s t := by
  have ahead : talong u a m s.1 = talong u' a m s.1 := Finset.sum_congr rfl fun k hk =>
    h _ (moved_wide hs a _ (by simpa using (Finset.mem_range.mp hk).le))
  have behind : talong u a m (tmove a (-(m : ℤ)) s.1) = talong u' a m (tmove a (-(m : ℤ)) s.1) :=
    Finset.sum_congr rfl fun k hk => by
      rw [tmove_tmove]
      have hk' := Finset.mem_range.mp hk
      exact h _ (moved_wide hs a _ (by omega))
  have back :
      jump z q (tmove a (-(m : ℤ))) (fun x => talong u a m (tmove a (-(m : ℤ)) x)) (Encounter.spinProj a true) s t
        = jump z q (tmove a (-(m : ℤ))) (fun x => talong u' a m (tmove a (-(m : ℤ)) x)) (Encounter.spinProj a true)
            s t := by
    unfold jump
    beta_reduce
    rw [behind]
  have front : jump z q (tmove a (m : ℤ)) (fun x => -(talong u a m x)) (Encounter.spinProj a false) s t
      = jump z q (tmove a (m : ℤ)) (fun x => -(talong u' a m x)) (Encounter.spinProj a false) s t := by
    unfold jump
    beta_reduce
    rw [ahead]
  exact congrArg₂ (· + ·) back front

/-- **One sub-step widens a region by its hop.** -/
theorem takes_step (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (s : SubStep)
    (Q : Set (TSite n)) :
    Takes (fun x : One n ι => x.1) (stepM C ϑ g m z q u s) Q (wide (fun b => if b = s.axis then s.size else 0) Q) :=
  takes_after (takes_ruleM C hC hH ϑ g m Q)
    (takes_hop _ (fun k => hopOne_unit z hz (q k) u s.axis s.size) fun k x y h hx =>
      hopOne_reach z (q k) u s.axis s.size Q x y h hx)

/-- **THE WALK OF ANY NUMBER OF WALKERS, READ AND MEETING, WIDENS A REGION BY ITS HOPS**: what is read in `Q` after the
    walk is a reading, before it, in `Q` widened by the walk's total hop along each axis. -/
theorem takes_walk (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (Q : Set (TSite n)) :
    ∀ l : List SubStep, Takes (fun x : One n ι => x.1) (walkM C ϑ g m z q u l) Q (wide (span l) Q)
  | [] => fun M hM => by
    have e : (walkM C ϑ g m z q u [])ᴴ * M * walkM C ϑ g m z q u [] = M := by
      show (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ)ᴴ * M * 1 = M
      rw [Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one]
    rw [e]
    exact doings_mono (wide_self _ Q) hM
  | s :: l => takes_wider (takes_after (takes_walk C hC hH ϑ g m z hz q u Q l)
      (takes_step C hC hH ϑ g m z hz q u s (wide (span l) Q))) (wide_wide _ _ Q)

/-- **Fields that are the same on the links within the walk's reach of a region give its readings the same past.** -/
theorem walk_agree (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u u' : TLinks n G)
    (Q : Set (TSite n)) {M : Matrix (κ → One n ι) (κ → One n ι) ℂ} (hM : M ∈ doings κ (fun x : One n ι => x.1) Q) :
    ∀ l : List SubStep, (∀ a, ∀ y ∈ wide (span l) Q, u a y = u' a y) →
      (walkM C ϑ g m z q u l)ᴴ * M * walkM C ϑ g m z q u l = (walkM C ϑ g m z q u' l)ᴴ * M * walkM C ϑ g m z q u' l
  | [], _ => rfl
  | s :: l, h => by
    have wider : wide (fun b => if b = s.axis then s.size else 0) (wide (span l) Q) ⊆ wide (span (s :: l)) Q :=
      wide_wide _ _ Q
    have ih := walk_agree C hC hH ϑ g m z hz q u u' Q hM l fun a y hy => h a y (wider (wide_self _ _ hy))
    have inner := takes_ruleM C hC hH ϑ g m _ _ (takes_walk C hC hH ϑ g m z hz q u Q l M hM)
    have open' : ∀ v : TLinks n G, (walkM C ϑ g m z q v (s :: l))ᴴ * M * walkM C ϑ g m z q v (s :: l)
        = (tens fun k => hopOne z (q k) v s.axis s.size)ᴴ
          * ((ruleM C ϑ g m)ᴴ * ((walkM C ϑ g m z q v l)ᴴ * M * walkM C ϑ g m z q v l) * ruleM C ϑ g m)
          * tens fun k => hopOne z (q k) v s.axis s.size := by
      intro v
      show (walkM C ϑ g m z q v l * (ruleM C ϑ g m * _))ᴴ * M * (walkM C ϑ g m z q v l * (ruleM C ϑ g m * _)) = _
      rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul]
      simp only [Matrix.mul_assoc]
    rw [open' u, open' u', ← ih]
    exact hop_agree _ _ (fun k => hopOne_unit z hz (q k) u s.axis s.size)
      (fun k => hopOne_unit z hz (q k) u' s.axis s.size)
      (fun k x y hx => hopOne_agree z (q k) u u' s.axis s.size _ (fun y hy => h _ y (wider hy)) x y hx) inner

end Walk

/-! ## 7. No signal -/

section Signal

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

/-- **What can be done and read in the region `Q`**, on the walkers' places, words and spins: everything made, by sums
    and products, from matrices on one walker each that are nothing outside `Q`. -/
def Within (Q : Set (TSite n)) (O : Matrix (St κ n ι) (St κ n ι) ℂ) : Prop :=
  O.submatrix seat.symm seat.symm ∈ doings κ (fun s : One n ι => s.1) Q

theorem within_mono {Q Q' : Set (TSite n)} (h : Q ⊆ Q') {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within Q O) :
    Within Q' O := doings_mono h hO

theorem within_one (Q : Set (TSite n)) : Within Q (1 : Matrix (St κ n ι) (St κ n ι) ℂ) := by
  unfold Within
  rw [Matrix.submatrix_one_equiv]
  exact one_mem _

theorem within_add {Q : Set (TSite n)} {O O' : Matrix (St κ n ι) (St κ n ι) ℂ} (h : Within Q O) (h' : Within Q O') :
    Within Q (O + O') := add_mem (S := Subalgebra ℂ (Matrix (κ → One n ι) (κ → One n ι) ℂ)) h h'

theorem within_smul {Q : Set (TSite n)} (c : ℂ) {O : Matrix (St κ n ι) (St κ n ι) ℂ} (h : Within Q O) :
    Within Q (c • O) := Subalgebra.smul_mem _ h c

theorem within_mul {Q : Set (TSite n)} {O O' : Matrix (St κ n ι) (St κ n ι) ℂ} (h : Within Q O) (h' : Within Q O') :
    Within Q (O * O') := by
  unfold Within
  rw [← Matrix.submatrix_mul_equiv O O' seat.symm seat.symm seat.symm]
  exact mul_mem h h'

theorem within_star {Q : Set (TSite n)} {O : Matrix (St κ n ι) (St κ n ι) ℂ} (h : Within Q O) : Within Q Oᴴ := by
  unfold Within
  rw [← Matrix.conjTranspose_submatrix]
  exact doings_star h

/-- What is done in two regions with no site in common comes in either order. -/
theorem within_comm {Q Q' : Set (TSite n)} (hQ : Disjoint Q Q') {O O' : Matrix (St κ n ι) (St κ n ι) ℂ}
    (h : Within Q O) (h' : Within Q' O') : O * O' = O' * O := by
  have e := doings_comm hQ h h'
  rw [Matrix.submatrix_mul_equiv, Matrix.submatrix_mul_equiv] at e
  have back := congrArg (fun M => M.submatrix (seat : St κ n ι ≃ (κ → One n ι)) seat) e
  simpa only [Matrix.submatrix_submatrix, Equiv.symm_comp_self, Matrix.submatrix_id_id] using back

/-- **Whether a walker stands at a site** is read in every region that holds the site. -/
theorem stands_within (k : κ) {y : TSite n} {Q : Set (TSite n)} (hy : y ∈ Q) :
    Within Q (Matrix.diagonal fun s : St κ n ι => if s.1 k = y then (1 : ℂ) else 0) := by
  have e : (Matrix.diagonal fun s : St κ n ι => if s.1 k = y then (1 : ℂ) else 0).submatrix seat.symm seat.symm
      = put k (Matrix.diagonal fun s : One n ι => if s.1 = y then (1 : ℂ) else 0) := by
    ext s t
    rw [put_apply, Matrix.submatrix_apply]
    by_cases h : s = t
    · subst h
      rw [Matrix.diagonal_apply_eq, Matrix.diagonal_apply_eq,
        Finset.prod_eq_one fun j _ => Matrix.one_apply_eq (s j), mul_one]
      rfl
    · rw [Matrix.diagonal_apply_ne _ fun h' => h (seat.symm.injective h')]
      obtain ⟨j, hj⟩ := Function.ne_iff.mp h
      by_cases hk : j = k
      · subst hk
        rw [Matrix.diagonal_apply_ne _ hj, zero_mul]
      · have z : ∏ i ∈ Finset.univ.erase k, (1 : Matrix (One n ι) (One n ι) ℂ) (s i) (t i) = 0 :=
          Finset.prod_eq_zero (Finset.mem_erase.mpr ⟨hk, Finset.mem_univ j⟩) (Matrix.one_apply_ne hj)
        rw [z, mul_zero]
  unfold Within
  rw [e]
  refine put_mem k fun s t hst => ?_
  by_cases h : s = t
  · subst h
    rw [Matrix.diagonal_apply_eq] at hst
    have hs : s.1 = y := by
      by_contra h'
      exact hst (ite_eq_right h')
    rw [hs]
    exact ⟨hy, hy⟩
  · exact absurd (Matrix.diagonal_apply_ne _ h) hst

/-- **The walk with no reader, each spin turning the way of its own reader's mark**, as one matrix. -/
def turningBy (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (m : κ → Bool)
    (u : TLinks n G) (l : List SubStep) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  matrixOf (markWalk C ϑ g m z (fun _ => q) (everyone κ) u l)

theorem turningBy_seat (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : ι → ℤ) (m : κ → Bool) (u : TLinks n G) (l : List SubStep) :
    (turningBy C ϑ g z q m u l : Matrix (St κ n ι) (St κ n ι) ℂ)
      = (walkM C ϑ g m z (fun _ => q) u l).submatrix seat seat := by
  refine eq_of_mulVec _ _ fun v => ?_
  have h1 : turningBy C ϑ g z q m u l *ᵥ v = flat (markWalk C ϑ g m z (fun _ => q) (everyone κ) u l (unflat v)) :=
    matrixOf_mulVec _ (markWalk_linear C ϑ g _ z _ _ u l) (unflat v)
  have h2 := is_walk C hC ϑ g m z (fun _ : κ => q) u l (unflat v)
  rw [h1]
  funext s
  have h3 : ((walkM C ϑ g m z (fun _ : κ => q) u l).submatrix seat seat *ᵥ v) s
      = (walkM C ϑ g m z (fun _ : κ => q) u l *ᵥ seated (unflat v)) (seat s) :=
    Equiv.sum_comp seat fun t => walkM C ϑ g m z (fun _ : κ => q) u l (seat s) t * seated (unflat v) t
  rw [h3, h2]
  rfl

omit [DecidableEq ι] in
theorem seated_through (M : Matrix (κ → One n ι) (κ → One n ι) ℂ) (O : Matrix (St κ n ι) (St κ n ι) ℂ) :
    ((M.submatrix seat seat)ᴴ * O * M.submatrix seat seat).submatrix seat.symm seat.symm
      = Mᴴ * O.submatrix seat.symm seat.symm * M := by
  have e : ∀ N : Matrix (κ → One n ι) (κ → One n ι) ℂ,
      (N.submatrix (seat : St κ n ι ≃ _) (seat : St κ n ι ≃ _)).submatrix seat.symm seat.symm = N := fun N => by
    simp only [Matrix.submatrix_submatrix, Equiv.self_comp_symm, Matrix.submatrix_id_id]
  rw [← Matrix.submatrix_mul_equiv _ _ seat.symm seat.symm seat.symm,
    ← Matrix.submatrix_mul_equiv _ _ seat.symm seat.symm seat.symm, Matrix.conjTranspose_submatrix, e, e]

/-- **A reading after the walk is a reading before it, where the walk's hops come from.** -/
theorem within_walk (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (m : κ → Bool) (u : TLinks n G) (l : List SubStep)
    {Q : Set (TSite n)} {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within Q O) :
    Within (wide (span l) Q) ((turningBy C ϑ g z q m u l)ᴴ * O * turningBy C ϑ g z q m u l) := by
  unfold Within
  rw [turningBy_seat C hC, seated_through]
  exact takes_walk C hC hH ϑ g _ z hz _ u Q l _ hO

/-- … and the same one in two fields that are the same on the links within the walk's reach. -/
theorem within_agree (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (m : κ → Bool) (u u' : TLinks n G)
    (l : List SubStep) {Q : Set (TSite n)} {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within Q O)
    (h : ∀ a, ∀ y ∈ wide (span l) Q, u a y = u' a y) :
    (turningBy C ϑ g z q m u l)ᴴ * O * turningBy C ϑ g z q m u l
      = (turningBy C ϑ g z q m u' l)ᴴ * O * turningBy C ϑ g z q m u' l := by
  have e := walk_agree C hC hH ϑ g m z hz (fun _ : κ => q) u u' Q hO l h
  rw [← seated_through, ← seated_through, ← turningBy_seat C hC, ← turningBy_seat C hC] at e
  have back := congrArg (fun M => M.submatrix (seat : St κ n ι ≃ (κ → One n ι)) seat) e
  simpa only [Matrix.submatrix_submatrix, Equiv.symm_comp_self, Matrix.submatrix_id_id] using back

/-! ### The beat, whatever its readers start as -/

/-- The sign that the readers' bits `r` carry where each reader is in its own mark `m`. -/
def signOf (m r : κ → Bool) : ℂ := ∏ k, markSign (m k) (r k)

omit [DecidableEq κ] in
theorem signOf_swap (m r : κ → Bool) : signOf m r = signOf r m :=
  Finset.prod_congr rfl fun k _ => by
    unfold markSign
    rw [Bool.and_comm]

omit [DecidableEq κ] in
theorem signOf_star (m r : κ → Bool) : star (signOf m r) = signOf m r := by
  unfold signOf
  rw [star_prod]
  refine Finset.prod_congr rfl fun k _ => ?_
  unfold markSign
  split_ifs <;> simp

/-- **No two choices of the readers' marks have anything in common**, over all their bits. -/
theorem signOf_pairs (m m' : κ → Bool) :
    ∑ r, signOf m r * signOf m' r = if m = m' then (Fintype.card (κ → Bool) : ℂ) else 0 := by
  have one : ∀ a b : Bool, ∑ c, markSign a c * markSign b c = if a = b then 2 else 0 := by
    intro a b
    cases a <;> cases b <;> norm_num [markSign]
  have e : ∑ r, signOf m r * signOf m' r = ∏ k, if m k = m' k then (2 : ℂ) else 0 := by
    unfold signOf
    simp only [← Finset.prod_mul_distrib]
    rw [← Fintype.prod_sum fun k c => markSign (m k) c * markSign (m' k) c]
    exact Finset.prod_congr rfl fun k _ => one _ _
  rw [e]
  by_cases h : m = m'
  · subst h
    simp
  · rw [ite_eq_right h]
    obtain ⟨k, hk⟩ := Function.ne_iff.mp h
    exact Finset.prod_eq_zero (Finset.mem_univ k) (ite_eq_right hk)

/-- **Every start of the readers is a sum of starts in which each is in a mark.** -/
theorem start_in_marks (R : (κ → Bool) → ℂ) : ∃ c : (κ → Bool) → ℂ, ∀ r, R r = ∑ m, c m * signOf m r := by
  have N : (Fintype.card (κ → Bool) : ℂ) ≠ 0 := Nat.cast_ne_zero.mpr Fintype.card_ne_zero
  refine ⟨fun m => (Fintype.card (κ → Bool) : ℂ)⁻¹ * ∑ r', R r' * signOf m r', fun r => ?_⟩
  have e : ∀ m, (Fintype.card (κ → Bool) : ℂ)⁻¹ * (∑ r', R r' * signOf m r') * signOf m r
      = (Fintype.card (κ → Bool) : ℂ)⁻¹ * ∑ r', R r' * (signOf r' m * signOf r m) := fun m => by
    rw [mul_assoc, Finset.sum_mul]
    congr 1
    refine Finset.sum_congr rfl fun r' _ => ?_
    rw [signOf_swap m r', signOf_swap m r, mul_assoc]
  simp only [e]
  rw [← Finset.mul_sum, Finset.sum_comm]
  simp only [← Finset.mul_sum, signOf_pairs, mul_ite, mul_zero, Finset.sum_ite_eq', Finset.mem_univ, ite_true]
  rw [mul_comm (R r), inv_mul_cancel_left₀ N]

omit [Fintype ι] [NeZero n] in
/-- What is left at each reading is a sum over the marks of the walks with no reader. -/
theorem readPart_marks (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (R c : (κ → Bool) → ℂ) (hc : ∀ r, R r = ∑ m, c m * signOf m r) (u : TLinks n G) (l : List SubStep)
    (r : κ → Bool) :
    (readPart C ϑ g z q R u l r : Matrix (St κ n ι) (St κ n ι) ℂ)
      = ∑ m, (c m * signOf m r) • turningBy C ϑ g z q m u l := by
  have out : ∀ Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ,
      left r (theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders Φ R))
        = ∑ m, (c m * signOf m r) • markWalk C ϑ g m z (fun _ => q) (everyone κ) u l Φ := by
    intro Φ
    let L : (Places κ n → (κ → ι) → (κ → SR) → ℂ) →ₗ[ℂ] (Places κ n → (κ → ι) → (κ → SR) → ℂ) :=
      { toFun := theWalk C ϑ g z (fun _ => q) (everyone κ) u l
        map_add' := theWalk_add C ϑ g z (fun _ => q) (everyone κ) u l
        map_smul' := theWalk_smul C ϑ g z (fun _ => q) (everyone κ) u l }
    have e : withReaders Φ R = ∑ m, c m • withReaders Φ fun r => ∏ k, markSign (m k) (r k) := by
      funext X w s
      rw [Finset.sum_apply, Finset.sum_apply, Finset.sum_apply]
      show Φ X w _ * R _ = ∑ m, c m * (Φ X w _ * signOf m _)
      rw [hc, Finset.mul_sum]
      exact Finset.sum_congr rfl fun m _ => by ring
    have e' : theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders Φ R)
        = ∑ m, c m • withReaders (markWalk C ϑ g m z (fun _ => q) (everyone κ) u l Φ)
            fun r => ∏ k, markSign (m k) (r k) := by
      show L (withReaders Φ R) = _
      rw [e, map_sum]
      refine Finset.sum_congr rfl fun m _ => ?_
      rw [map_smul]
      exact congrArg (c m • ·) (walk_inMarks C ϑ g m z (fun _ => q) (everyone κ) u l Φ)
    funext X w σ
    rw [e', Finset.sum_apply, Finset.sum_apply, Finset.sum_apply]
    show (∑ m, c m • withReaders _ _) X w (fun k => (σ k, r k)) = _
    rw [Finset.sum_apply, Finset.sum_apply, Finset.sum_apply]
    refine Finset.sum_congr rfl fun m _ => ?_
    show c m * (_ * signOf m r) = c m * signOf m r * _
    ring
  ext s t
  show flat (left r (theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders (unflat (Pi.single t 1)) R))) s = _
  rw [out, Matrix.sum_apply]
  show (∑ m, (c m * signOf m r) • markWalk C ϑ g m z (fun _ => q) (everyone κ) u l (unflat (Pi.single t 1))) s.1 s.2.1
    s.2.2 = _
  rw [Finset.sum_apply, Finset.sum_apply, Finset.sum_apply]
  rfl

omit [Fintype κ] [DecidableEq κ] in
/-- Steps added up with numbers that have nothing in common, over all the readings, are mixed and not added. -/
theorem mixture_of {A J K : Type} [Fintype A] [Fintype J] [DecidableEq J] [Fintype K] (a : J → K → ℂ) (w : J → ℂ)
    (h : ∀ j j', ∑ r, a j r * star (a j' r) = if j = j' then w j else 0) (U : J → Matrix A A ℂ) (ρ : Matrix A A ℂ) :
    ∑ r, (∑ j, a j r • U j) * ρ * (∑ j, a j r • U j)ᴴ = ∑ j, w j • (U j * ρ * (U j)ᴴ) := by
  have e : ∀ r, (∑ j, a j r • U j) * ρ * (∑ j, a j r • U j)ᴴ
      = ∑ j, ∑ j', (a j r * star (a j' r)) • (U j * ρ * (U j')ᴴ) := by
    intro r
    rw [Matrix.conjTranspose_sum, Matrix.sum_mul, Matrix.sum_mul]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Matrix.mul_sum]
    refine Finset.sum_congr rfl fun j' _ => ?_
    rw [Matrix.conjTranspose_smul, Matrix.smul_mul, Matrix.smul_mul, Matrix.mul_smul, smul_smul]
  simp only [e]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Finset.sum_comm]
  simp only [← Finset.sum_smul, h, ite_smul, zero_smul, Finset.sum_ite_eq, Finset.mem_univ, ite_true]

/-- **THE BEAT IS A MIXTURE OF REVERSIBLE WALKS, WHATEVER ITS READERS START AS**: one walk for each choice of the
    readers' marks, each spin turning the way of its own reader's mark, at the weight the start gives that choice. -/
theorem beat_is_mixture (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (R c : (κ → Bool) → ℂ) (hc : ∀ r, R r = ∑ m, c m * signOf m r) (u : TLinks n G) (l : List SubStep)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R u l ρ
      = ∑ m, ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
          • (turningBy C ϑ g z q m u l * ρ * (turningBy C ϑ g z q m u l)ᴴ) := by
  unfold beatOn
  simp only [readPart_marks C ϑ g z q R c hc]
  refine mixture_of (fun m r => c m * signOf m r) _ (fun m m' => ?_) _ ρ
  have t : ∀ r : κ → Bool, c m * signOf m r * star (c m' * signOf m' r)
      = c m * star (c m') * (signOf m r * signOf m' r) := fun r => by
    rw [star_mul', signOf_star]
    ring
  simp only [t]
  rw [← Finset.mul_sum, signOf_pairs]
  by_cases h : m = m'
  · subst h
    rw [ite_eq_left rfl, ite_eq_left rfl, mul_comm]
  · rw [ite_eq_right h, ite_eq_right h, mul_zero]

/-! ### What a step brings from far -/

omit [DecidableEq ι] in
theorem trace_back (T O ρ : Matrix (St κ n ι) (St κ n ι) ℂ) : (O * (T * ρ * Tᴴ)).trace = (Tᴴ * O * T * ρ).trace := by
  rw [← Matrix.mul_assoc, Matrix.trace_mul_comm]
  simp only [Matrix.mul_assoc]

/-- **A step on the states that brings nothing from farther than `r`**: what is read in a region after it is one reading
    of the state before it, in the region widened by `r`. -/
def Reaches (r : Axis → ℕ) (E : Matrix (St κ n ι) (St κ n ι) ℂ → Matrix (St κ n ι) (St κ n ι) ℂ) : Prop :=
  ∀ (Q : Set (TSite n)) (O : Matrix (St κ n ι) (St κ n ι) ℂ), Within Q O →
    ∃ O', Within (wide r Q) O' ∧ ∀ ρ, (O * E ρ).trace = (O' * ρ).trace

/-- **WHAT BRINGS NOTHING FROM FAR CARRIES NO SIGNAL FROM FAR**: whatever is done in one region before the step, nothing
    read after it in another is changed by it, where the step's reach does not join the two. -/
theorem no_signal_of {r : Axis → ℕ} {E : Matrix (St κ n ι) (St κ n ι) ℂ → Matrix (St κ n ι) (St κ n ι) ℂ}
    (h : Reaches r E) {A B : Set (TSite n)} (far : Disjoint (wide r A) B) {O : Matrix (St κ n ι) (St κ n ι) ℂ}
    (hO : Within A O) {J : Type} [Fintype J] (V : J → Matrix (St κ n ι) (St κ n ι) ℂ) (hV : ∀ j, Within B (V j))
    (whole : ∑ j, (V j)ᴴ * V j = 1) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (O * E (∑ j, V j * ρ * (V j)ᴴ)).trace = (O * E ρ).trace := by
  obtain ⟨O', hO', back⟩ := h A O hO
  rw [back, back, Matrix.mul_sum, Matrix.trace_sum]
  have term : ∀ j, (O' * (V j * ρ * (V j)ᴴ)).trace = (O' * ((V j)ᴴ * V j) * ρ).trace := fun j => by
    rw [trace_back, ← within_comm far hO' (within_star (hV j))]
    simp only [Matrix.mul_assoc]
  simp only [term]
  rw [← Matrix.trace_sum, ← Matrix.sum_mul, ← Matrix.mul_sum, whole, Matrix.mul_one]

theorem reaches_none : Reaches (fun _ => 0) fun ρ : Matrix (St κ n ι) (St κ n ι) ℂ => ρ := fun Q O hO =>
  ⟨O, within_mono (wide_self _ Q) hO, fun _ => rfl⟩

theorem reaches_after {r r' : Axis → ℕ} {E E' : Matrix (St κ n ι) (St κ n ι) ℂ → Matrix (St κ n ι) (St κ n ι) ℂ}
    (h : Reaches r E) (h' : Reaches r' E') : Reaches (fun a => r a + r' a) fun ρ => E' (E ρ) := by
  intro Q O hO
  obtain ⟨O₁, hO₁, back₁⟩ := h' Q O hO
  obtain ⟨O₂, hO₂, back₂⟩ := h _ O₁ hO₁
  exact ⟨O₂, within_mono (wide_wide _ _ Q) hO₂, fun ρ => (back₁ _).trans (back₂ ρ)⟩

/-- Steps mixed at any weights reach no farther than each of them. -/
theorem reaches_mix {r : Axis → ℕ} {J : Type} [Fintype J] (c : J → ℂ)
    (E : J → Matrix (St κ n ι) (St κ n ι) ℂ → Matrix (St κ n ι) (St κ n ι) ℂ) (h : ∀ j, Reaches r (E j)) :
    Reaches r fun ρ => ∑ j, c j • E j ρ := by
  intro Q O hO
  choose O' hO' back using fun j => h j Q O hO
  refine ⟨∑ j, c j • O' j, ?_, fun ρ => ?_⟩
  · have sum_in : ∀ s : Finset J, Within (wide r Q) (∑ j ∈ s, c j • O' j) := by
      classical
      intro s
      induction s using Finset.induction_on with
      | empty =>
        rw [Finset.sum_empty, ← zero_smul ℂ (1 : Matrix (St κ n ι) (St κ n ι) ℂ)]
        exact within_smul 0 (within_one _)
      | insert j s hj ih =>
        rw [Finset.sum_insert hj]
        exact within_add (within_smul _ (hO' j)) ih
    exact sum_in Finset.univ
  · rw [Matrix.mul_sum, Matrix.trace_sum, Matrix.sum_mul, Matrix.trace_sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Matrix.mul_smul, Matrix.trace_smul, Matrix.smul_mul, Matrix.trace_smul, back]

/-- **THE WALK OF ANY NUMBER OF WALKERS, READ AND MEETING, BRINGS NOTHING FROM FARTHER THAN ITS HOPS.** -/
theorem reaches_turning (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (m : κ → Bool) (u : TLinks n G) (l : List SubStep) :
    Reaches (span l) fun ρ : Matrix (St κ n ι) (St κ n ι) ℂ =>
      turningBy C ϑ g z q m u l * ρ * (turningBy C ϑ g z q m u l)ᴴ := fun _ O hO =>
  ⟨_, within_walk C hC hH ϑ g z hz q m u l hO, fun ρ => trace_back _ O ρ⟩

/-- **… NOR DOES THE BEAT, WHATEVER ITS READERS START AS**: each walker's own, one between them all, or any other start,
    read off at the beat's end. -/
theorem reaches_beat (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ) (u : TLinks n G)
    (l : List SubStep) : Reaches (span l) (beatOn C ϑ g z q R u l : Matrix (St κ n ι) (St κ n ι) ℂ → _) := by
  obtain ⟨c, hc⟩ := start_in_marks R
  have mix := reaches_mix (κ := κ) (n := n) (ι := ι) (fun m => (Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
    (fun m ρ => turningBy C ϑ g z q m u l * ρ * (turningBy C ϑ g z q m u l)ᴴ)
    fun m => reaches_turning C hC hH ϑ g z hz q m u l
  rw [show (beatOn C ϑ g z q R u l : Matrix (St κ n ι) (St κ n ι) ℂ → _) = _ from
    funext fun ρ => beat_is_mixture C ϑ g z q R c hc u l ρ]
  exact mix

/-- The hops of a run of beats along each axis, in half-cells. -/
def spans : List (BeatOf κ n G) → Axis → ℕ
  | [], _ => 0
  | b :: beats, a => span b.2.2 a + spans beats a

/-- **WHAT IS READ IN A REGION AFTER ANY RUN OF BEATS IS ONE READING OF THE STATE BEFORE IT, IN THE REGION WIDENED BY
    THE RUN'S HOPS**, at every number of walkers, for every table of angles, strengths and charges, in every field on
    the links, the walkers read and meeting at every hop, and whatever the readers start each beat as. -/
theorem reaches_run (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) :
    ∀ beats : List (BeatOf κ n G),
      Reaches (spans beats) (CrewRest.run C ϑ g z q beats : Matrix (St κ n ι) (St κ n ι) ℂ → _)
  | [] => reaches_none
  | b :: beats =>
    reaches_after (E := beatOn C ϑ g z q b.1 b.2.1 b.2.2) (E' := CrewRest.run C ϑ g z q beats)
      (reaches_beat C hC hH ϑ g z hz q b.1 b.2.1 b.2.2) (reaches_run C hC hH ϑ g z hz q beats)

/-- **NO SIGNAL OUTRUNS THE WALK**: whatever is done in one region before a run of beats, nothing read after it in
    another is changed by it, where the run's hops do not join the two. -/
theorem no_signal (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (beats : List (BeatOf κ n G)) {A B : Set (TSite n)}
    (far : Disjoint (wide (spans beats) A) B) {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within A O) {J : Type}
    [Fintype J] (V : J → Matrix (St κ n ι) (St κ n ι) ℂ) (hV : ∀ j, Within B (V j)) (whole : ∑ j, (V j)ᴴ * V j = 1)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (O * CrewRest.run C ϑ g z q beats (∑ j, V j * ρ * (V j)ᴴ)).trace = (O * CrewRest.run C ϑ g z q beats ρ).trace :=
  no_signal_of (reaches_run C hC hH ϑ g z hz q beats) far hO V hV whole ρ

/-- **… NOR WITH ONE READER FOR EACH WORD**, at any weights over the words' marks. -/
theorem reaches_by_word (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (p : (ι → Bool) → ℂ) (u : TLinks n G)
    (l : List SubStep) :
    Reaches (span l) fun ρ : Matrix (St κ n ι) (St κ n ι) ℂ =>
      ∑ μ, p μ • (turningByWord C ϑ g z q μ u l * ρ * (turningByWord C ϑ g z q μ u l)ᴴ) := by
  refine reaches_mix p _ fun μ => ?_
  rw [turningByWord_table]
  exact reaches_turning C hC hH _ g z hz q (fun _ => false) u l

/-- Beats one after another on readers that are never read off, each in its own mark. -/
def keptRun (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (m : κ → Bool)
    (beats : List (BeatOf κ n G)) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  beats.foldl (fun ρ x => turningBy C ϑ g z q m x.2.1 x.2.2 * ρ * (turningBy C ϑ g z q m x.2.1 x.2.2)ᴴ) ρ

theorem reaches_keptRun (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (m : κ → Bool) :
    ∀ beats : List (BeatOf κ n G),
      Reaches (spans beats) (keptRun C ϑ g z q m beats : Matrix (St κ n ι) (St κ n ι) ℂ → _)
  | [] => reaches_none
  | x :: beats =>
    reaches_after (E := fun ρ => turningBy C ϑ g z q m x.2.1 x.2.2 * ρ * (turningBy C ϑ g z q m x.2.1 x.2.2)ᴴ)
      (E' := keptRun C ϑ g z q m beats) (reaches_turning C hC hH ϑ g z hz q m x.2.1 x.2.2)
      (reaches_keptRun C hC hH ϑ g z hz q m beats)

/-- **… NOR WITH READERS KEPT FOR GOOD**, at any weights over their marks. -/
theorem reaches_kept (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (p : (κ → Bool) → ℂ) (beats : List (BeatOf κ n G)) :
    Reaches (spans beats) fun ρ : Matrix (St κ n ι) (St κ n ι) ℂ => ∑ m, p m • keptRun C ϑ g z q m beats ρ :=
  reaches_mix p _ fun m => reaches_keptRun C hC hH ϑ g z hz q m beats

/-! ### The record's beat -/

omit [Fintype κ] [DecidableEq κ] [AddCommGroup G] [NeZero n] in
/-- **THE RECORD'S BEATS**: `N` of them are `3 N` frames, and their hops along each axis come to `6 N` half-cells, which
    is `3 N` cells. -/
theorem spans_beats (beats : List (BeatOf κ n G)) (h : ∀ b ∈ beats, b.2.2 = StraightLine.beat) (a : Axis) :
    spans beats a = 6 * beats.length := by
  induction beats with
  | nil => rfl
  | cons b beats ih =>
    show span b.2.2 a + spans beats a = 6 * (beats.length + 1)
    rw [h b List.mem_cons_self, span_beat, ih fun b' hb' => h b' (List.mem_cons_of_mem _ hb')]
    ring

/-- The colour's line is its own mirror. -/
theorem colour_herm : Encounter.colourᴴ = Encounter.colour := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [Encounter.colour, Encounter.pauli]

/-- **NO SIGNAL OUTRUNS ONE CELL A FRAME ALONG ANY AXIS ON THE RECORD'S WALK**, the walkers read on the colour's line
    and meeting wherever they share a site, whatever their readers start each beat as: after `N` beats nothing read in a
    region knows what was done, before them, farther than `6 N` half-cells from it along some axis. -/
theorem record_no_signal (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ)
    (beats : List (BeatOf κ n G)) (h : ∀ b ∈ beats, b.2.2 = StraightLine.beat) {A B : Set (TSite n)}
    (far : Disjoint (wide (fun _ => 6 * beats.length) A) B) {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within A O)
    {J : Type} [Fintype J] (V : J → Matrix (St κ n ι) (St κ n ι) ℂ) (hV : ∀ j, Within B (V j))
    (whole : ∑ j, (V j)ᴴ * V j = 1) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (O * CrewRest.run Encounter.colour ϑ g z q beats (∑ j, V j * ρ * (V j)ᴴ)).trace
      = (O * CrewRest.run Encounter.colour ϑ g z q beats ρ).trace := by
  have e : spans beats = fun _ => 6 * beats.length := funext fun a => spans_beats beats h a
  rw [← e] at far
  exact no_signal _ ThreeAtSite.colour_mul_self colour_herm ϑ g z hz q beats far hO V hV whole ρ

/-! ### A field put far away -/

/-- The same beat in its second field. -/
def other (b : BeatOf κ n G × TLinks n G) : BeatOf κ n G := (b.1.1, b.2, b.1.2.2)

/-- **The two fields of every beat are the same near the region `Q`**: on every link from which the hops that are left
    still reach it. -/
def SameNear (Q : Set (TSite n)) : List (BeatOf κ n G × TLinks n G) → Prop
  | [] => True
  | b :: beats =>
    (∀ a, ∀ y ∈ wide (spans ((b :: beats).map Prod.fst)) Q, b.1.2.1 a y = b.2 a y) ∧ SameNear Q beats

/-- A beat in two fields that are the same on the links within its reach of a region gives the region's readings the
    same. -/
theorem beat_unfelt (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ) (u u' : TLinks n G)
    (l : List SubStep) {Q : Set (TSite n)} {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within Q O)
    (h : ∀ a, ∀ y ∈ wide (span l) Q, u a y = u' a y) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (O * beatOn C ϑ g z q R u l ρ).trace = (O * beatOn C ϑ g z q R u' l ρ).trace := by
  obtain ⟨c, hc⟩ := start_in_marks R
  rw [beat_is_mixture C ϑ g z q R c hc, beat_is_mixture C ϑ g z q R c hc, Matrix.mul_sum, Matrix.mul_sum,
    Matrix.trace_sum, Matrix.trace_sum]
  refine Finset.sum_congr rfl fun m _ => ?_
  rw [Matrix.mul_smul, Matrix.mul_smul, Matrix.trace_smul, Matrix.trace_smul, trace_back, trace_back,
    within_agree C hC hH ϑ g z hz q m u u' l hO h]

/-- **A FIELD PUT WHERE THE RUN'S HOPS DO NOT REACH IS NOT FELT**: two runs whose fields are the same, at each beat,
    near a region give every reading in it the same. -/
theorem field_unfelt (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) {Q : Set (TSite n)}
    {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within Q O) :
    ∀ beats : List (BeatOf κ n G × TLinks n G), SameNear Q beats → ∀ ρ,
      (O * CrewRest.run C ϑ g z q (beats.map Prod.fst) ρ).trace
        = (O * CrewRest.run C ϑ g z q (beats.map other) ρ).trace
  | [], _, _ => rfl
  | b :: beats, near, ρ => by
    obtain ⟨O₁, hO₁, back⟩ := reaches_run C hC hH ϑ g z hz q (beats.map Prod.fst) Q O hO
    show (O * CrewRest.run C ϑ g z q (beats.map Prod.fst) (beatOn C ϑ g z q b.1.1 b.1.2.1 b.1.2.2 ρ)).trace
      = (O * CrewRest.run C ϑ g z q (beats.map other) (beatOn C ϑ g z q b.1.1 b.2 b.1.2.2 ρ)).trace
    rw [← field_unfelt C hC hH ϑ g z hz q hO beats near.2, back, back]
    exact beat_unfelt C hC hH ϑ g z hz q b.1.1 b.1.2.1 b.2 b.1.2.2 hO₁
      (fun a y hy => near.1 a y (wide_wide _ _ Q hy)) ρ

end Signal

/-! ## 8. What the reader would tell -/

section Told

/-- The chance that a walker's reader bit is up after `M`, from the spin `v` and the bit down. -/
def upChance (M : Matrix SR SR ℂ) (v : Fin 2 → ℂ) : ℝ :=
  ∑ i, ‖(M *ᵥ fun p : SR => if p.2 then 0 else v p.1) (i, true)‖ ^ 2

theorem flipR_up (C : Matrix (Fin 2) (Fin 2) ℂ) (v : Fin 2 → ℂ) (i : Fin 2) :
    (flipR C *ᵥ fun p : SR => if p.2 then 0 else v p.1) (i, true) = (C *ᵥ v) i := by
  show ∑ p : SR, flipR C (i, true) p * (if p.2 then 0 else v p.1) = ∑ j, C i j * v j
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Fintype.sum_bool]
  simp [flipR]

/-- A kick that turns the line over turns a read back. -/
theorem read_past_kick (C V : Matrix (Fin 2) (Fin 2) ℂ) (hV : C * V = -(V * C)) (θ : ℝ) :
    readR C θ * (Matrix.blockDiagonal fun _ : Bool => V) = (Matrix.blockDiagonal fun _ : Bool => V) * readR C (-θ) := by
  have f : flipR C * (Matrix.blockDiagonal fun _ : Bool => V)
      = -((Matrix.blockDiagonal fun _ : Bool => V) * flipR C) := by
    ext ⟨i, b⟩ ⟨j, b'⟩
    have e := congrFun (congrFun hV i) j
    rw [Matrix.neg_apply, Matrix.mul_apply, Matrix.mul_apply, Fin.sum_univ_two, Fin.sum_univ_two] at e
    rw [Matrix.neg_apply, Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type, Fintype.sum_prod_type]
    simp only [Fin.sum_univ_two, Fintype.sum_bool, flipR, Matrix.blockDiagonal_apply]
    cases b <;> cases b' <;> simp <;> linear_combination e
  unfold readR
  rw [Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul, Matrix.smul_mul, Matrix.mul_smul, Matrix.mul_smul, f,
    Matrix.one_mul, Matrix.mul_one, Real.cos_neg, Real.sin_neg, Complex.ofReal_neg]
  module

/-- **A READER THAT COULD BE READ WOULD TELL**: two reads of a walker turn its reader's bit up with the chance
    `sin² 2θ`, and a kick of its spin between them, one that turns the line over, makes that chance nothing. Where one
    reader is between walkers at any distance, a place that could read its bit would know of the kick at once. The bound
    above is for what is done and read on the walkers, the reader read at no place. -/
theorem reader_would_tell (C V : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (hV : C * V = -(V * C))
    (θ : ℝ) (v : Fin 2 → ℂ) (hv : ∑ i, ‖v i‖ ^ 2 = 1) :
    upChance (readR C θ * readR C θ) v = Real.sin (2 * θ) ^ 2
      ∧ upChance (readR C θ * (Matrix.blockDiagonal fun _ : Bool => V) * readR C θ) v = 0 := by
  have size : ∑ i, ‖(C *ᵥ v) i‖ ^ 2 = 1 := by
    have e : ∀ w : Fin 2 → ℂ, ((∑ i, ‖w i‖ ^ 2 : ℝ) : ℂ) = star w ⬝ᵥ w := by
      intro w
      rw [Complex.ofReal_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Pi.star_apply, Complex.star_def, ← Complex.normSq_eq_conj_mul_self, Complex.normSq_eq_norm_sq]
    apply Complex.ofReal_injective
    rw [e, Matrix.star_mulVec, hH, ← Matrix.dotProduct_mulVec, Matrix.mulVec_mulVec, hC, Matrix.one_mulVec, ← e, hv]
  constructor
  · rw [readR_add C hC, ← two_mul]
    unfold upChance
    have term : ∀ i, ‖(readR C (2 * θ) *ᵥ fun p : SR => if p.2 then 0 else v p.1) (i, true)‖ ^ 2
        = Real.sin (2 * θ) ^ 2 * ‖(C *ᵥ v) i‖ ^ 2 := by
      intro i
      have u : (readR C (2 * θ) *ᵥ fun p : SR => if p.2 then 0 else v p.1) (i, true)
          = -(I * ((Real.sin (2 * θ) : ℝ) : ℂ)) * (C *ᵥ v) i := by
        unfold readR
        rw [Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, Pi.sub_apply, Pi.smul_apply,
          Pi.smul_apply, flipR_up]
        simp
      rw [u, norm_mul, norm_neg, norm_mul, Complex.norm_I, one_mul, Complex.norm_real, mul_pow, Real.norm_eq_abs,
        sq_abs]
    simp only [term]
    rw [← Finset.mul_sum, size, mul_one]
  · have k : readR C θ * (Matrix.blockDiagonal fun _ : Bool => V) * readR C θ
        = (Matrix.blockDiagonal fun _ : Bool => V) := by
      rw [read_past_kick C V hV, Matrix.mul_assoc, readR_add C hC, neg_add_cancel]
      simp [readR]
    rw [k]
    unfold upChance
    refine Finset.sum_eq_zero fun i _ => ?_
    have z : ((Matrix.blockDiagonal fun _ : Bool => V) *ᵥ fun p : SR => if p.2 then 0 else v p.1) (i, true) = 0 := by
      show ∑ p : SR, (Matrix.blockDiagonal fun _ : Bool => V) (i, true) p * (if p.2 then 0 else v p.1) = 0
      rw [Fintype.sum_prod_type]
      refine Finset.sum_eq_zero fun j _ => ?_
      rw [Fintype.sum_bool]
      simp [Matrix.blockDiagonal_apply]
    rw [z]
    simp

end Told


/-! ## 9. False forms, each refused

Each is refused by Lean. -/

/- PLANTED FALSE (must fail): what is done twice in one region comes in either order.
theorem within_comm_planted {κ ι : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] {n : ℕ} [NeZero n]
    {Q : Set (TSite n)} {O O' : Matrix (St κ n ι) (St κ n ι) ℂ} (h : Within Q O) (h' : Within Q O') :
    O * O' = O' * O :=
  within_comm (disjoint_self.mpr rfl) h h'
-/

/- PLANTED FALSE (must fail): walkers that turn each other at any distance carry no reading out of a region.
theorem takes_rule_planted {κ σ τ L : Type} [Fintype κ] [DecidableEq κ] [Fintype σ] [DecidableEq σ] [Fintype L]
    [DecidableEq L] {p : L → Matrix σ σ ℂ} (hp : Labels p) {pl : σ → τ} {site : L → τ}
    (hs : ∀ l s t, p l s t ≠ 0 → pl s = site l ∧ pl t = site l) (Q : Set τ) (a : κ → L → ℂ) (φ : κ → κ → L → L → ℂ)
    (ha : ∀ k l, star (a k l) * a k l = 1) (hφ : ∀ j k l l', star (φ j k l l') * φ j k l l' = 1) :
    Takes pl (byLabel p fun Y : κ → L => (∏ k, a k (Y k)) * ∏ j, ∏ k, φ j k (Y j) (Y k)) Q Q :=
  takes_rule hp hs Q a φ ha hφ fun _ _ _ _ h => absurd rfl h
-/

/- PLANTED FALSE (must fail): a walk brings a reading from nowhere but its own region.
theorem takes_walk_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (Q : Set (TSite n)) (l : List SubStep) : Takes (fun x : One n ι => x.1) (walkM C ϑ g m z q u l) Q Q :=
  takes_walk C hC hH ϑ g m z hz q u Q l
-/

/- PLANTED FALSE (must fail): the readers' marks have all their bits in common.
theorem signOf_pairs_planted {κ : Type} [Fintype κ] [DecidableEq κ] (m m' : κ → Bool) :
    ∑ r, signOf m r * signOf m' r = (Fintype.card (κ → Bool) : ℂ) := by
  rw [signOf_pairs, ite_eq_left]
-/

/- PLANTED FALSE (must fail): each choice of the marks weighs what the start gives it, and not its size squared.
theorem beat_is_mixture_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (R c : (κ → Bool) → ℂ) (hc : ∀ r, R r = ∑ m, c m * signOf m r) (u : TLinks n G) (l : List SubStep)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R u l ρ
      = ∑ m, c m • (turningBy C ϑ g z q m u l * ρ * (turningBy C ϑ g z q m u l)ᴴ) :=
  beat_is_mixture C ϑ g z q R c hc u l ρ
-/

/- PLANTED FALSE (must fail): what is done beside a region is not felt in it after the walk has hopped.
theorem no_signal_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (beats : List (BeatOf κ n G)) {A B : Set (TSite n)}
    (far : Disjoint A B) {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within A O) {J : Type} [Fintype J]
    (V : J → Matrix (St κ n ι) (St κ n ι) ℂ) (hV : ∀ j, Within B (V j)) (whole : ∑ j, (V j)ᴴ * V j = 1)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (O * CrewRest.run C ϑ g z q beats (∑ j, V j * ρ * (V j)ᴴ)).trace = (O * CrewRest.run C ϑ g z q beats ρ).trace :=
  no_signal C hC hH ϑ g z hz q beats far hO V hV whole ρ
-/

/- PLANTED FALSE (must fail): a doing that loses some of the state is not felt far away.
theorem not_whole_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (beats : List (BeatOf κ n G)) {A B : Set (TSite n)}
    (far : Disjoint (wide (spans beats) A) B) {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within A O) {J : Type}
    [Fintype J] (V : J → Matrix (St κ n ι) (St κ n ι) ℂ) (hV : ∀ j, Within B (V j))
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (O * CrewRest.run C ϑ g z q beats (∑ j, V j * ρ * (V j)ᴴ)).trace = (O * CrewRest.run C ϑ g z q beats ρ).trace :=
  no_signal C hC hH ϑ g z hz q beats far hO V hV (by simp) ρ
-/

/- PLANTED FALSE (must fail): a beat's hops come to five half-cells along an axis.
theorem spans_beats_planted {κ G : Type} {n : ℕ} (beats : List (BeatOf κ n G))
    (h : ∀ b ∈ beats, b.2.2 = StraightLine.beat) (a : Axis) : spans beats a = 5 * beats.length :=
  spans_beats beats h a
-/

/- PLANTED FALSE (must fail): a field that is the same inside a region is the same for it, whatever comes from outside.
theorem field_unfelt_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) {Q : Set (TSite n)}
    {O : Matrix (St κ n ι) (St κ n ι) ℂ} (hO : Within Q O) (beats : List (BeatOf κ n G × TLinks n G))
    (same : ∀ b ∈ beats, ∀ a, ∀ y ∈ Q, b.1.2.1 a y = b.2 a y) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (O * CrewRest.run C ϑ g z q (beats.map Prod.fst) ρ).trace
      = (O * CrewRest.run C ϑ g z q (beats.map other) ρ).trace :=
  field_unfelt C hC hH ϑ g z hz q hO beats same ρ
-/

/- PLANTED FALSE (must fail): a kick that passes the line turns the reader back too.
theorem reader_would_tell_planted (C V : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (hV : C * V = V * C)
    (θ : ℝ) (v : Fin 2 → ℂ) (hv : ∑ i, ‖v i‖ ^ 2 = 1) :
    upChance (readR C θ * (Matrix.blockDiagonal fun _ : Bool => V) * readR C θ) v = 0 :=
  (reader_would_tell C V hC hH hV θ v hv).2
-/

end

end CIRISHolon.CrewSignal
