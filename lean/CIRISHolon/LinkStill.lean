/-
# The links have no step of their own

`LinkCrew.lean` carries any number of walkers over links that hold a field of their own: a walker that crosses a link
leaves its charge on it, and takes it off on the way back. The links' field moves with the walkers and has no term of
its own in that walk. This file proves what follows. No hop, read or meeting looks at the field, so the angle of every
link, and the angle round every closed path, is a constant of the walk. Light as a wave on the links is a change of
those angles, and the walk holds no step that changes them. The file also says what such a step has to read.

## PROVED

1. THE LINKS' OWN FIELD IS MOVED AND NEVER READ. Put any field more on the links before the walk or after it, and the
   state is the same (`hop_passes`, `step_passes_field`, `walk_passes`), for any number of walkers, every table of
   charges, every rule at the places, on the torus of every side and on the grid. A read built of hops passes it too
   (`hopRead_passes`), and reading the readers off (`reading_passes`), and every list of steps that each pass it
   (`passes_list`).
2. SO EVERY LINK'S ANGLE IS A CONSTANT OF THE WALK. On a finite torus a state that stands at the angles `u` along a
   field stands there after every linear step that passes the field (`stands_kept`, `walk_stands`, `beat_stands`). A
   state that stands at `u` along every field is a wave of the walkers' values at those angles, and nothing else is
   (`stands_everywhere_iff`).
3. THE ANGLE ROUND A CLOSED PATH IS KEPT EVEN BY A RULE THAT READS GAUSS'S LAW. A closed field leaves no charge at any
   site. What a state stands at along one is not moved by a site function (`stands_reset`), and a number read off the
   charge that the links' field leaves at each site passes it (`divergence_passes`).
4. WHAT A STEP HAS TO READ TO MOVE THE ANGLES. A linear step keeps a wave at its angles along a field exactly when it
   passes that field on that wave (`keeps_iff`). A number read off the links' field passes a field exactly when it is
   the same all along it (`byField_passes_iff`, `factor_keeps_iff`). So a step that moves light reads the links' own
   field, and reads it otherwise than through the charge it leaves at the sites. The square of the field on every link
   does both (`square_reads`): the electric term of a lattice gauge theory. Strings laid by themselves move the field
   and no angle (`shift_passes`, `strings_pass`): the magnetic term is a sum of closed ones. Gauss's law forbids
   neither half (`closed_gauss`, `factor_gauss`).
5. THE CHANCE OF EACH CHOICE OF THE ANGLES IS KEPT, on every state of links and walkers together, one state or a mixture
   (`chance_kept`), over the ruled beat whatever its readers start as (`beat_chance`). What changes on the links is how
   two choices hold together, by the walkers' own factor `tr (W ρ W'ᴴ)` (`onLinks_after`).
6. WHAT THE WALKERS DRAW FROM A HISTORY OF THE LINKS, in the matrices that the factor of 5 is made of. Let the angles
   and a phase at every site change from step to step. Two histories that differ by a site function which is zero before
   the first step and after the last give one walk (`history_anew`, `history_same`), so one factor. It is
   `LinkTime.time_gauge`, the Ward identity at every order, written for these matrices. In one field for good it is the
   walk (`history_still`).
7. THE BEAT PASSES THE LOCAL TRANSFORMATION OF SITES AND LINKS, its readers read off (`beat_reset`), and KEEPS GAUSS'S
   LAW WITH ANY BACKGROUND, at each reading of its readers (`beat_gauss`). `LinkCrew.crew_gauge` and
   `LinkCrew.crew_commutes_gauss` hold both for the walk. With these, `GANTT.md`'s B7a holds for the beat, its meetings
   in it.

## WHAT THIS DOES NOT GIVE

* A step that moves the angles. The ruled rule holds none, and this file names what one has to read. What such a step
  has to meet beside is `LinkField.keepsGauss_faraday` and `LinkJoin.faraday_gauge_iff`. Whether the walk has one is the
  research lead's to rule.
* The action that the walkers' factor of 5 gives on a history of the links, in numbers: that is a filled sea's, and a
  read.
* Angles whose turns do not add: colour's three together and the weak pair's.

## RELATIONAL

The thing is the pair of a walker and the links it crosses. The links' angles turn the walkers as they cross, and no
walker turns an angle: what the walkers write on the links is how two choices of the angles hold together.

## CREDIT

The crew and its links: `LinkCrew.lean`, `CrewCurrent.lean`, `CrewSignal.lean`; that the links' field has no term of its
own there: `LinkGauss.lean`. The links' own field as an operator, and the angles moved by its square: J. Kogut and
L. Susskind (1975). Matter that moves through a gauge field which stands still: A. Kitaev (2006). A gauge model whose
many constants of the motion are a background for its matter: A. Smith, J. Knolle, D. L. Kovrizhin and R. Moessner
(2017). Walkers that draw strings on links, in a cellular automaton with a step of the links' own beside them:
K. Sellapillay, P. Arrighi and G. Di Molfetta (2022); in three directions, N. Eon, G. Di Molfetta, G. Magnifico and
P. Arrighi (2023), where that step is a walk at each plaquette. A force carried by matter alone: H. Terazawa,
Y. Chikashige and K. Akama (1977). The identity of 6: J. C. Ward (1950), Y. Takahashi (1957). What one system writes on
another, as a factor of two histories: R. P. Feynman and F. L. Vernon (1963).
-/
import Mathlib
import CIRISHolon.CrewCurrent

namespace CIRISHolon.LinkStill

open Matrix Complex
open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet
open CIRISHolon.CrewBeat CIRISHolon.CrewSectors CIRISHolon.CrewReader CIRISHolon.CrewRest CIRISHolon.CrewSignal
open CIRISHolon.CrewCurrent

noncomputable section

/-! ## 1. The links' own field is moved by the hops, and never read -/

section Shift

section Plain

variable {κ W W' W'' ι A : Type} [AddCommGroup A] {n : ℕ}

/-- The amplitude with `F` more on the links. -/
def shiftField (F : TLinks n A) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W := fun X E w => Ψ X (E + F) w

/-- **A step passes the field `F`**: put it on the links before the step or after it, the state is the same. -/
def Passes (F : TLinks n A) (T : CAmp κ n A ι W → CAmp κ n A ι W') : Prop :=
  ∀ Ψ, T (shiftField F Ψ) = shiftField F (T Ψ)

/-- **A closed field**: what it takes from each site it brings there, so it leaves no charge anywhere. -/
def Closed (F : TLinks n A) : Prop := ∀ y, tdiv F y = 0

theorem passes_after {F : TLinks n A} {T : CAmp κ n A ι W → CAmp κ n A ι W'} {T' : CAmp κ n A ι W' → CAmp κ n A ι W''}
    (h : Passes F T) (h' : Passes F T') : Passes F fun Ψ => T' (T Ψ) := fun Ψ => by
  show T' (T (shiftField F Ψ)) = _
  rw [h Ψ, h' (T Ψ)]

/-- A list of steps that each pass the field passes it. -/
theorem passes_list (F : TLinks n A) : ∀ (l : List (CAmp κ n A ι W → CAmp κ n A ι W)), (∀ T ∈ l, Passes F T) →
    Passes F fun Ψ => l.foldl (fun Φ T => T Φ) Ψ
  | [], _, _ => rfl
  | T :: l, hl, Ψ => by
    show l.foldl (fun Φ T => T Φ) (T (shiftField F Ψ)) = _
    rw [hl T List.mem_cons_self Ψ]
    exact passes_list F l (fun T' hT => hl T' (List.mem_cons_of_mem _ hT)) (T Ψ)

/-- What is done to each value at its places and words, the readers read off among it, passes every field. -/
theorem reading_passes (F : TLinks n A) (r : Places κ n → (κ → ι) → W → W') :
    Passes F fun (Ψ : CAmp κ n A ι W) X E w => r X w (Ψ X E w) := fun _ => rfl

/-- A string laid by itself passes every field. -/
theorem shift_passes (F D : TLinks n A) :
    Passes (κ := κ) (ι := ι) (W := W) (W' := W) F (shiftField D) := fun Ψ => by
  funext X E w
  show Ψ X (E + D + F) w = Ψ X (E + F + D) w
  rw [add_right_comm]

/-- **Every rule at the places passes every field on the links**: the reads, and a meeting of any number of walkers. -/
theorem rule_passes (F : TLinks n A) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) :
    Passes F (crewFluxRule (A := A) K) := fun _ => rfl

end Plain

section Walk

variable {κ : Type} [DecidableEq κ] {W : Type} [AddCommGroup W] [Module ℂ W] {ι A : Type} [AddCommGroup A] {n : ℕ}

/-- One walker's hop draws its string whatever the links hold. -/
theorem hop_passes (F : TLinks n A) (S : Spins κ W) (q : κ → ι → A) (a : Axis) (m : ℕ) (k : κ) :
    Passes F (crewFluxHop (n := n) S q a m k) := fun Ψ => by
  funext X E w
  show (S.spin k).up a (Ψ _ (E + tstring (q k (w k)) a m (tmove a (-(m : ℤ)) (X k)) + F) w)
      + (S.spin k).dn a (Ψ _ (E - tstring (q k (w k)) a m (X k) + F) w)
    = (S.spin k).up a (Ψ _ (E + F + tstring (q k (w k)) a m (tmove a (-(m : ℤ)) (X k))) w)
      + (S.spin k).dn a (Ψ _ (E + F - tstring (q k (w k)) a m (X k)) w)
  rw [add_right_comm, sub_add_eq_add_sub]

omit [Module ℂ W] in
/-- A walker's read built of hops, with its strings and its share, passes every field too. -/
theorem hopRead_passes (F : TLinks n A) (q : κ → ι → A) (T : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (a : Axis)
    (m : ℕ) (k : κ) : Passes F (crewFluxRead (n := n) q T a m k) := fun Ψ => by
  have f : crewFluxFwd q a m k (shiftField F Ψ) = shiftField F (crewFluxFwd q a m k Ψ) := by
    funext X E w
    show Ψ _ (E + _ + F) w = Ψ _ (E + F + _) w
    rw [add_right_comm]
  have b : crewFluxBack q a m k (shiftField F Ψ) = shiftField F (crewFluxBack q a m k Ψ) := by
    funext X E w
    show Ψ _ (E - _ + F) w = Ψ _ (E + F - _) w
    rw [sub_add_eq_add_sub]
  unfold crewFluxRead
  rw [f, b]
  rfl

/-- So does a sub-step of the whole crew, with any rule at the places. -/
theorem step_passes_field (F : TLinks n A) (S : Spins κ W) (q : κ → ι → A)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (ks : List κ) (s : SubStep) :
    Passes F (crewFluxStep (n := n) S q K ks s) := fun Ψ => by
  show crewFluxRule K (ks.foldl (fun Φ k => crewFluxHop S q s.axis s.size k Φ) (shiftField F Ψ)) = _
  rw [fold_passes (shiftField F) (crewFluxHop S q s.axis s.size) (crewFluxHop S q s.axis s.size)
    (fun k Φ => hop_passes F S q s.axis s.size k Φ)]
  rfl

/-- **THE WALK NEVER READS THE LINKS' OWN FIELD**: any field more on them before the walk is that field more on them
    after it, for every number of walkers, every table of charges, every rule at the places and every list of
    sub-steps. -/
theorem walk_passes (F : TLinks n A) (S : Spins κ W) (q : κ → ι → A)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (ks : List κ) (l : List SubStep) :
    Passes F fun Ψ : CAmp κ n A ι W => l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ :=
  fun Ψ => fold_passes (shiftField F) (crewFluxStep S q K ks) (crewFluxStep S q K ks)
    (fun s Φ => step_passes_field F S q K ks s Φ) l Ψ

/-- The walk passes complex numbers where its rule does. -/
theorem walk_scalar (S : Spins κ W) (q : κ → ι → A) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : ∀ X (c : ℂ) v, K X (c • v) = c • K X v) (ks : List κ) (l : List SubStep) (c : ℂ) (Ψ : CAmp κ n A ι W) :
    l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) (c • Ψ) = c • l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ := by
  refine fold_passes (c • ·) (crewFluxStep S q K ks) (crewFluxStep S q K ks) (fun s Φ => ?_) l Ψ
  show crewFluxRule K (ks.foldl (fun Φ k => crewFluxHop S q s.axis s.size k Φ) (c • Φ)) = _
  rw [fold_passes (c • ·) (crewFluxHop S q s.axis s.size) (crewFluxHop S q s.axis s.size) fun k Φ => ?_]
  · funext X E
    exact hK X c _
  · funext X E w
    show (S.spin k).up s.axis (c • Φ _ _ w) + (S.spin k).dn s.axis (c • Φ _ _ w) = c • (_ + _)
    rw [S.up_smul, S.dn_smul, smul_add]

end Walk

section Factor

variable {κ W ι A : Type} [AddCommGroup W] [Module ℂ W] [AddCommGroup A] {n : ℕ}

/-- Each component times a number read off the places, the words and the links' own field. -/
def byField (f : Places κ n → TLinks n A → (κ → ι) → ℂ) (Ψ : CAmp κ n A ι W) : CAmp κ n A ι W :=
  fun X E w => f X E w • Ψ X E w

/-- **A number read off the links' own field passes a field exactly when it is the same all along it.** -/
theorem byField_passes_iff [Nontrivial W] (F : TLinks n A) (f : Places κ n → TLinks n A → (κ → ι) → ℂ) :
    Passes (W := W) (W' := W) F (byField f) ↔ ∀ X E w, f X (E + F) w = f X E w := by
  constructor
  · intro h X E w
    obtain ⟨v, hv⟩ := exists_ne (0 : W)
    have e := congrFun (congrFun (congrFun (h fun _ _ _ => v) X) E) w
    exact (smul_left_injective ℂ hv e).symm
  · intro h Ψ
    funext X E w
    show f X E w • Ψ X (E + F) w = f X (E + F) w • Ψ X (E + F) w
    rw [h]

/-- **Strings laid by themselves, each with its number, move the links' field and no angle**: their sum passes every
    field. With closed strings round the faces it is the magnetic term of a lattice gauge theory. -/
theorem strings_pass {J : Type} [Fintype J] (F : TLinks n A) (c : J → ℂ) (D : J → TLinks n A) :
    Passes F fun (Ψ : CAmp κ n A ι W) => ∑ j, c j • shiftField (D j) Ψ := fun Ψ => by
  funext X E w
  show (∑ j, c j • shiftField (D j) (shiftField F Ψ)) X E w = (∑ j, c j • shiftField (D j) Ψ) X (E + F) w
  simp only [Finset.sum_apply, Pi.smul_apply]
  refine Finset.sum_congr rfl fun j _ => ?_
  show c j • Ψ X (E + D j + F) w = c j • Ψ X (E + F + D j) w
  rw [add_right_comm]

end Factor

end Shift

/-! ## 2. So the angles stand -/

section Angles

variable {κ : Type} {W W' : Type} [AddCommGroup W] [Module ℂ W] [AddCommGroup W'] [Module ℂ W'] {ι G : Type}
  [AddCommGroup G] {n : ℕ} [NeZero n]

/-- **The state stands at the angles `u` along the field `F`**: that field more on the links turns it by what the angles
    make of the field. -/
def Stands (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ) (Ψ : CAmp κ n ℤ ι W) : Prop :=
  shiftField F Ψ = z (tpairing F u) • Ψ

/-- A wave of the walkers' values at the angles `u` stands at them along every field. -/
theorem wave_stands (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ) (Φ : Places κ n → (κ → ι) → W) :
    Stands z u F (crewWave z u Φ) := by
  funext X E w
  show z (tpairing (E + F) u) • Φ X w = z (tpairing F u) • z (tpairing E u) • Φ X w
  rw [tpairing_add, AddChar.map_add_eq_mul, smul_smul, mul_comm]

/-- **A state that stands at angles along a field stands there after every linear step that passes the field.** -/
theorem stands_kept (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ)
    (T : CAmp κ n ℤ ι W → CAmp κ n ℤ ι W') (hT : Passes F T) (hc : ∀ (c : ℂ) Ψ, T (c • Ψ) = c • T Ψ)
    (Ψ : CAmp κ n ℤ ι W) (h : Stands z u F Ψ) : Stands z u F (T Ψ) := by
  show shiftField F (T Ψ) = _
  rw [← hT Ψ, h, hc]

/-- The states that stand at `u` along every field are the waves of the walkers' values at `u`. -/
theorem stands_everywhere_iff (z : AddChar G ℂ) (u : TLinks n G) (Ψ : CAmp κ n ℤ ι W) :
    (∀ F, Stands z u F Ψ) ↔ ∃ Φ, Ψ = crewWave z u Φ := by
  constructor
  · intro h
    refine ⟨fun X w => Ψ X 0 w, ?_⟩
    funext X E w
    have e := congrFun (congrFun (congrFun (h E) X) 0) w
    have e' : Ψ X (0 + E) w = z (tpairing E u) • Ψ X 0 w := e
    rwa [zero_add] at e'
  · rintro ⟨Φ, rfl⟩ F
    exact wave_stands z u F Φ

/-- What a state stands at along a closed field is not moved by a site function: it is the angle round the closed
    path. -/
theorem stands_reset (z : AddChar G ℂ) (u : TLinks n G) (g : TSite n → G) (F : TLinks n ℤ) (hF : Closed F)
    (Ψ : CAmp κ n ℤ ι W) : Stands z (tgauge g u) F Ψ ↔ Stands z u F Ψ := by
  have e : tpairing F (tgauge g u) = tpairing F u := by
    rw [tpairing_tgauge]
    simp only [hF _, zero_smul, Finset.sum_const_zero, sub_zero]
  unfold Stands
  rw [e]

omit [NeZero n] in
/-- **A number read off Gauss's law passes every closed field**: off the charge that the links' own field leaves at each
    site, and off the places and the words. -/
theorem divergence_passes (F : TLinks n ℤ) (hF : Closed F) (f : Places κ n → (TSite n → ℤ) → (κ → ι) → ℂ) :
    Passes (W := W) (W' := W) F (byField fun X E w => f X (tdiv E) w) := fun Ψ => by
  funext X E w
  show f X (tdiv E) w • Ψ X (E + F) w = f X (tdiv (E + F)) w • Ψ X (E + F) w
  have e : tdiv (E + F) = tdiv E := funext fun y => by rw [tdiv_add, hF y, add_zero]
  rw [e]

/-- **A linear step keeps a wave at its angles along a field exactly when it passes the field on that wave.** -/
theorem keeps_iff (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ) (T : CAmp κ n ℤ ι W → CAmp κ n ℤ ι W')
    (hc : ∀ (c : ℂ) Ψ, T (c • Ψ) = c • T Ψ) (Φ : Places κ n → (κ → ι) → W) :
    Stands z u F (T (crewWave z u Φ)) ↔ T (shiftField F (crewWave z u Φ)) = shiftField F (T (crewWave z u Φ)) := by
  have e : T (shiftField F (crewWave z u Φ)) = z (tpairing F u) • T (crewWave z u Φ) := by
    rw [show shiftField F (crewWave z u Φ) = z (tpairing F u) • crewWave z u Φ from wave_stands z u F Φ, hc]
  rw [e]
  exact eq_comm

/-- **A number read off the links' field keeps a wave at its angles along a field exactly when it is the same all along
    that field**, wherever the walkers have a value. -/
theorem factor_keeps_iff (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ)
    (f : Places κ n → TLinks n ℤ → (κ → ι) → ℂ) (Φ : Places κ n → (κ → ι) → W) :
    Stands z u F (byField f (crewWave z u Φ)) ↔ ∀ X E w, Φ X w ≠ 0 → f X (E + F) w = f X E w := by
  have hz : ∀ h, z h ≠ 0 := fun h => by
    intro h0
    have e : z (-h) * z h = 1 := by rw [← AddChar.map_add_eq_mul, neg_add_cancel, AddChar.map_zero_eq_one]
    rw [h0, mul_zero] at e
    exact zero_ne_one e
  have key : ∀ X E w, (shiftField F (byField f (crewWave z u Φ)) X E w
      = z (tpairing F u) • byField f (crewWave z u Φ) X E w)
        ↔ (f X (E + F) w - f X E w) • (z (tpairing (E + F) u) • Φ X w) = 0 := fun X E w => by
    show f X (E + F) w • z (tpairing (E + F) u) • Φ X w = z (tpairing F u) • f X E w • z (tpairing E u) • Φ X w ↔ _
    have r : z (tpairing F u) • f X E w • z (tpairing E u) • Φ X w = f X E w • z (tpairing (E + F) u) • Φ X w := by
      rw [tpairing_add, AddChar.map_add_eq_mul]
      simp only [smul_smul]
      congr 1
      ring
    rw [r, sub_smul, sub_eq_zero]
  constructor
  · intro h X E w hΦ
    have e := (key X E w).mp (congrFun (congrFun (congrFun h X) E) w)
    rcases smul_eq_zero.mp e with e | e
    · exact sub_eq_zero.mp e
    · rcases smul_eq_zero.mp e with e | e
      · exact absurd e (hz _)
      · exact absurd e hΦ
  · intro h
    funext X E w
    refine (key X E w).mpr ?_
    by_cases hΦ : Φ X w = 0
    · rw [hΦ, smul_zero, smul_zero]
    · rw [h X E w hΦ, sub_self, zero_smul]

/-- **EVERY LINK'S ANGLE IS A CONSTANT OF THE WALK**: a state that stands at the angles `u` along any field stands there
    after the walk, for any number of walkers and every rule at the places that passes complex numbers. -/
theorem walk_stands [DecidableEq κ] (S : Spins κ W) (q : κ → ι → ℤ) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : ∀ X (c : ℂ) v, K X (c • v) = c • K X v) (ks : List κ) (l : List SubStep) (z : AddChar G ℂ) (u : TLinks n G)
    (F : TLinks n ℤ) (Ψ : CAmp κ n ℤ ι W) (h : Stands z u F Ψ) :
    Stands z u F (l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ) :=
  stands_kept z u F (fun Ψ => l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ) (walk_passes F S q K ks l)
    (walk_scalar S q K hK ks l) Ψ h

/-- … and after each reading of the readers, a linear map of each value at its places and words. -/
theorem beat_stands [DecidableEq κ] (S : Spins κ W) (q : κ → ι → ℤ) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : ∀ X (c : ℂ) v, K X (c • v) = c • K X v) (ks : List κ) (l : List SubStep)
    (r : Places κ n → (κ → ι) → W →ₗ[ℂ] W') (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ)
    (Ψ : CAmp κ n ℤ ι W) (h : Stands z u F Ψ) :
    Stands z u F fun X E w => r X w (l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ X E w) :=
  stands_kept z u F (fun (Ψ : CAmp κ n ℤ ι W) X E w => r X w (Ψ X E w)) (reading_passes F fun X w => r X w)
    (fun c Ψ => funext fun X => funext fun E => funext fun w => (r X w).map_smul c (Ψ X E w)) _
    (walk_stands S q K hK ks l z u F Ψ h)

/-- The square of the links' own field, all links together, as a turn of `c` a unit: a lattice gauge theory's electric
    term. -/
def squareTurn (c : ℝ) (E : TLinks n ℤ) : ℂ := cexp (c * I * ∑ b : Axis, ∑ y : TSite n, ((E b y : ℤ) : ℂ) ^ 2)

omit [NeZero n] in
/-- **The square of the field reads it**: it passes one unit on one link only where its turn a unit is whole. -/
theorem square_reads [NeZero n] [Nontrivial W] (c : ℝ) (b : Axis) (y : TSite n) (X : Places κ n) (w : κ → ι)
    (h : Passes (κ := κ) (ι := ι) (W := W) (W' := W) (tbump b y (1 : ℤ)) (byField fun _ E _ => squareTurn c E)) :
    cexp (c * I) = 1 := by
  have e := (byField_passes_iff (W := W) (tbump b y (1 : ℤ))
    (fun (_ : Places κ n) E (_ : κ → ι) => squareTurn c E)).mp h X 0 w
  have one : ∑ a : Axis, ∑ x : TSite n, (((0 + tbump b y (1 : ℤ)) a x : ℤ) : ℂ) ^ 2 = 1 := by
    have t : ∀ (a : Axis) (x : TSite n), (((0 + tbump b y (1 : ℤ)) a x : ℤ) : ℂ) ^ 2 = if a = b ∧ x = y then 1 else 0 :=
      fun a x => by
        show (((0 : ℤ) + if a = b ∧ x = y then 1 else 0 : ℤ) : ℂ) ^ 2 = _
        by_cases h : a = b ∧ x = y
        · rw [ite_eq_left h, ite_eq_left h]
          norm_num
        · rw [ite_eq_right h, ite_eq_right h]
          norm_num
    simp only [t]
    rw [Finset.sum_eq_single b, Finset.sum_eq_single y]
    · rw [ite_eq_left ⟨rfl, rfl⟩]
    · exact fun x _ hx => ite_eq_right fun h => hx h.2
    · exact fun h => absurd (Finset.mem_univ y) h
    · exact fun a _ ha => Finset.sum_eq_zero fun x _ => ite_eq_right fun h => ha h.1
    · exact fun h => absurd (Finset.mem_univ b) h
  have none : ∑ a : Axis, ∑ x : TSite n, (((0 : TLinks n ℤ) a x : ℤ) : ℂ) ^ 2 = 0 :=
    Finset.sum_eq_zero fun a _ => Finset.sum_eq_zero fun x _ => by
      show (((0 : ℤ)) : ℂ) ^ 2 = 0
      norm_num
  unfold squareTurn at e
  rw [one, none, mul_one, mul_zero, Complex.exp_zero] at e
  exact e

end Angles

/-! ## 3. The chance of each choice of the angles -/

section Chance

variable {J S : Type} [Fintype J] [DecidableEq J] [Fintype S]

/-- A step that acts on the walkers by a matrix of its own for each choice of the links' angles: the walk, by 2. -/
def apart (W : J → Matrix S S ℂ) : Matrix (J × S) (J × S) ℂ := fun p p' => if p.1 = p'.1 then W p.1 p.2 p'.2 else 0

/-- What a state of the links and the walkers leaves on the links. -/
def onLinks (R : Matrix (J × S) (J × S) ℂ) : Matrix J J ℂ := fun j j' => ∑ s, R (j, s) (j', s)

/-- The part of a state between two choices. -/
def between (R : Matrix (J × S) (J × S) ℂ) (j j' : J) : Matrix S S ℂ := fun s t => R (j, s) (j', t)

theorem between_after (W : J → Matrix S S ℂ) (R : Matrix (J × S) (J × S) ℂ) (j j' : J) :
    between (apart W * R * (apart W)ᴴ) j j' = W j * between R j j' * (W j')ᴴ := by
  have l : ∀ (M : Matrix (J × S) (J × S) ℂ) (j j' : J), between (apart W * M) j j' = W j * between M j j' :=
    fun M j j' => by
      ext s t
      show ∑ p : J × S, apart W (j, s) p * M p (j', t) = ∑ r, W j s r * M (j, r) (j', t)
      rw [Fintype.sum_prod_type, Finset.sum_eq_single j]
      · exact Finset.sum_congr rfl fun r _ => by
          show (if j = j then W j s r else 0) * _ = _
          rw [ite_eq_left rfl]
      · intro i _ hi
        refine Finset.sum_eq_zero fun r _ => ?_
        show (if j = i then W j s r else 0) * _ = _
        rw [ite_eq_right (Ne.symm hi), zero_mul]
      · exact fun h => absurd (Finset.mem_univ j) h
  have r : ∀ (M : Matrix (J × S) (J × S) ℂ) (j j' : J), between (M * (apart W)ᴴ) j j' = between M j j' * (W j')ᴴ :=
    fun M j j' => by
      ext s t
      show ∑ p : J × S, M (j, s) p * (apart W)ᴴ p (j', t) = ∑ r, M (j, s) (j', r) * (W j')ᴴ r t
      rw [Fintype.sum_prod_type, Finset.sum_eq_single j']
      · exact Finset.sum_congr rfl fun r _ => by
          show _ * star (if j' = j' then W j' t r else 0) = _
          rw [ite_eq_left rfl]
          rfl
      · intro i _ hi
        refine Finset.sum_eq_zero fun r _ => ?_
        show _ * star (if j' = i then W j' t r else 0) = _
        rw [ite_eq_right (Ne.symm hi), star_zero, mul_zero]
      · exact fun h => absurd (Finset.mem_univ j') h
  rw [r, l]

omit [Fintype J] [DecidableEq J] in
theorem onLinks_trace (R : Matrix (J × S) (J × S) ℂ) (j j' : J) : onLinks R j j' = (between R j j').trace := rfl

/-- **What the walk does to the links**: how two choices hold together is taken through the walk in the one and back
    through the walk in the other. -/
theorem onLinks_after (W : J → Matrix S S ℂ) (R : Matrix (J × S) (J × S) ℂ) (j j' : J) :
    onLinks (apart W * R * (apart W)ᴴ) j j' = (W j * between R j j' * (W j')ᴴ).trace := by
  rw [onLinks_trace, between_after]

/-- **THE CHANCE OF EACH CHOICE OF THE ANGLES IS THE SAME AFTER A REVERSIBLE WALK AS BEFORE IT**, on every state of the
    links and the walkers together. -/
theorem chance_kept [DecidableEq S] (W : J → Matrix S S ℂ) (hW : ∀ j, (W j)ᴴ * W j = 1)
    (R : Matrix (J × S) (J × S) ℂ) (j : J) : onLinks (apart W * R * (apart W)ᴴ) j j = onLinks R j j := by
  rw [onLinks_after, Matrix.trace_mul_comm, ← Matrix.mul_assoc, hW, Matrix.one_mul, onLinks_trace]

end Chance

/-! ## 4. The beat on the walkers -/

section Beat

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

/-- The phases of the crew's states set anew at every site, each walker's by its own word's charge. -/
def setAnew (z : AddChar G ℂ) (q : ι → ℤ) (χ : TSite n → G) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  (reset z (fun _ : κ => q) χ).submatrix seat seat

theorem setAnew_unit (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (χ : TSite n → G) :
    (setAnew z q χ : Matrix (St κ n ι) (St κ n ι) ℂ)ᴴ * setAnew z q χ = 1 := by
  unfold setAnew
  rw [Matrix.conjTranspose_submatrix, Matrix.submatrix_mul_equiv, reset_unit z hz, Matrix.submatrix_one_equiv]

/-- The walk of one choice of marks in a field set anew. -/
theorem turning_reset (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (m : κ → Bool) (u : TLinks n G)
    (χ : TSite n → G) (l : List SubStep) :
    turningBy C ϑ g z q m (tgauge χ u) l
      = (setAnew z q χ * turningBy C ϑ g z q m u l * (setAnew z q χ)ᴴ : Matrix (St κ n ι) (St κ n ι) ℂ) := by
  rw [turningBy_seat C hC, turningBy_seat C hC, walk_reset C hC hH ϑ g m z hz (fun _ => q) u χ l]
  unfold setAnew
  rw [Matrix.conjTranspose_submatrix, Matrix.submatrix_mul_equiv, Matrix.submatrix_mul_equiv]

omit [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G] [NeZero n] in
theorem carried {A : Type} [Fintype A] [DecidableEq A] {V : Matrix A A ℂ} (h : Vᴴ * V = 1) (T ρ : Matrix A A ℂ) :
    V * T * Vᴴ * (V * ρ * Vᴴ) * (V * T * Vᴴ)ᴴ = V * (T * ρ * Tᴴ) * Vᴴ := by
  have e : (V * T * Vᴴ)ᴴ = V * Tᴴ * Vᴴ := by
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose, Matrix.mul_assoc]
  rw [e, set_after h, set_after h]

/-- **THE BEAT, ITS READERS READ OFF, PASSES THE LOCAL TRANSFORMATION OF SITES AND LINKS**, whatever its readers start
    as, its meetings in it: move the links' angles by a site function and set the walkers' phases anew, before the beat
    or after it, and the state is the same. -/
theorem beat_reset (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ) (u : TLinks n G)
    (χ : TSite n → G) (l : List SubStep) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R (tgauge χ u) l (setAnew z q χ * ρ * (setAnew z q χ)ᴴ)
      = setAnew z q χ * beatOn C ϑ g z q R u l ρ * (setAnew z q χ)ᴴ := by
  obtain ⟨c, hc⟩ := start_in_marks R
  rw [beat_is_mixture C ϑ g z q R c hc, beat_is_mixture C ϑ g z q R c hc, Matrix.mul_sum, Matrix.sum_mul]
  refine Finset.sum_congr rfl fun m _ => ?_
  rw [Matrix.mul_smul, Matrix.smul_mul]
  refine congrArg (fun M => ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m))) • M) ?_
  rw [turning_reset C hC hH ϑ g z hz q m u χ l]
  exact carried (setAnew_unit z hz q χ) _ _

/-- The walk of one choice of marks is reversible. -/
theorem turning_keeps (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (m : κ → Bool) (u : TLinks n G)
    (l : List SubStep) :
    (turningBy C ϑ g z q m u l : Matrix (St κ n ι) (St κ n ι) ℂ)ᴴ * turningBy C ϑ g z q m u l = 1 := by
  rw [turningBy_seat C hC, Matrix.conjTranspose_submatrix, Matrix.submatrix_mul_equiv, walkM_unit C hC hH ϑ g m z hz,
    Matrix.submatrix_one_equiv]

/-- **THE RULED BEAT KEEPS THE CHANCE OF EACH CHOICE OF THE LINKS' ANGLES**, whatever its readers start as, on every
    state of the links and the walkers together: the beat is a mixture of walks, one for each choice of marks, and each
    keeps it. -/
theorem beat_chance {J : Type} [Fintype J] [DecidableEq J] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C)
    (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R c : (κ → Bool) → ℂ)
    (hc : ∀ r, R r = ∑ m, c m * signOf m r) (hR : ∑ r, star (R r) * R r = 1) (u : J → TLinks n G) (l : List SubStep)
    (ρ : Matrix (J × St κ n ι) (J × St κ n ι) ℂ) (j : J) :
    onLinks (∑ m, ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
        • (apart (fun i => turningBy C ϑ g z q m (u i) l) * ρ * (apart fun i => turningBy C ϑ g z q m (u i) l)ᴴ)) j j
      = onLinks ρ j j := by
  have e : ∀ (w : (κ → Bool) → ℂ) (M : (κ → Bool) → Matrix (J × St κ n ι) (J × St κ n ι) ℂ),
      onLinks (∑ m, w m • M m) j j = ∑ m, w m * onLinks (M m) j j := fun w M => by
    unfold onLinks
    simp only [Matrix.sum_apply, Matrix.smul_apply, smul_eq_mul]
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun m _ => (Finset.mul_sum _ _ _).symm
  rw [e]
  simp only [chance_kept _ (fun i => turning_keeps C hC hH ϑ g z hz q _ (u i) l) ρ j]
  rw [← Finset.sum_mul, weights_whole R c hc, hR, one_mul]

end Beat

/-! ## 5. A history of the links -/

section History

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

theorem setOne_add (z : AddChar G ℂ) (q : ι → ℤ) (χ χ' : TSite n → G) :
    setOne z q χ * setOne z q χ' = (setOne z q (χ + χ') : Matrix (One n ι) (One n ι) ℂ) := by
  unfold setOne here
  rw [leap_mul, Matrix.one_mul]
  refine congrArg (fun φ => leap _ φ _) (funext fun x => funext fun w => ?_)
  show z (q w • χ x) * z (q w • χ' x) = z (q w • (χ x + χ' x))
  rw [smul_add, AddChar.map_add_eq_mul]

theorem reset_add (z : AddChar G ℂ) (q : κ → ι → ℤ) (χ χ' : TSite n → G) :
    reset z q χ * reset z q χ' = (reset z q (χ + χ') : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  unfold reset
  rw [tens_mul]
  exact congrArg tens (funext fun k => setOne_add z (q k) χ χ')

omit [DecidableEq κ] [Fintype ι] [NeZero n] in
theorem reset_zero (z : AddChar G ℂ) (q : κ → ι → ℤ) :
    reset z q (0 : TSite n → G) = (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  have e : ∀ k, setOne z (q k) (0 : TSite n → G) = (1 : Matrix (One n ι) (One n ι) ℂ) := fun k => by
    ext s t
    show (if t.1 = s.1 ∧ t.2.1 = s.2.1 then z (q k s.2.1 • (0 : G)) * (1 : Matrix (Fin 2) (Fin 2) ℂ) s.2.2 t.2.2
      else 0) = _
    rw [smul_zero, AddChar.map_zero_eq_one, one_mul]
    by_cases h : s = t
    · subst h
      rw [ite_eq_left ⟨rfl, rfl⟩, Matrix.one_apply_eq, Matrix.one_apply_eq]
    · rw [Matrix.one_apply_ne h]
      by_cases h' : t.1 = s.1 ∧ t.2.1 = s.2.1
      · rw [ite_eq_left h', Matrix.one_apply_ne fun e => h (Prod.ext h'.1.symm (Prod.ext h'.2.symm e))]
      · rw [ite_eq_right h']
  unfold reset
  simp only [e]
  exact tens_one

/-- One moment of a history: a sub-step, the angles on the links while it acts, a phase at every site after it. -/
structure Moment (n : ℕ) (G : Type) where
  sub : SubStep
  links : TLinks n G
  site : TSite n → G

/-- One moment of the walk. -/
def momentM (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (s : Moment n G) : Matrix (κ → One n ι) (κ → One n ι) ℂ :=
  reset z q s.site * stepM C ϑ g m z q s.links s.sub

/-- The walk through a history, its moments in time order. -/
def historyM (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) : List (Moment n G) → Matrix (κ → One n ι) (κ → One n ι) ℂ
  | [] => 1
  | s :: l => historyM C ϑ g m z q l * momentM C ϑ g m z q s

/-- A history set anew by a site function that changes from moment to moment: `χ` before the first, and beside each
    moment the one that stands after it. -/
def anew : (TSite n → G) → List (Moment n G × (TSite n → G)) → List (Moment n G)
  | _, [] => []
  | χ, p :: l => ⟨p.1.sub, tgauge χ p.1.links, p.1.site + p.2 - χ⟩ :: anew p.2 l

/-- The site function that stands at the end. -/
def atEnd : (TSite n → G) → List (Moment n G × (TSite n → G)) → (TSite n → G)
  | χ, [] => χ
  | _, p :: l => atEnd p.2 l

theorem moment_anew (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (χ χ' : TSite n → G)
    (s : Moment n G) : momentM C ϑ g m z q ⟨s.sub, tgauge χ s.links, s.site + χ' - χ⟩
      = (reset z q χ' * momentM C ϑ g m z q s * (reset z q χ)ᴴ : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  show reset z q (s.site + χ' - χ) * stepM C ϑ g m z q (tgauge χ s.links) s.sub
    = reset z q χ' * (reset z q s.site * stepM C ϑ g m z q s.links s.sub) * (reset z q χ)ᴴ
  rw [step_reset C hC hH ϑ g m z hz q s.links χ s.sub, ← Matrix.mul_assoc, ← Matrix.mul_assoc, ← Matrix.mul_assoc,
    reset_add, reset_add]
  congr 3
  abel

/-- **THE WALK THROUGH A HISTORY SET ANEW** is the walk through the history, between the first phases set back and the
    last set anew: a site function for each time, on the links between its sites and on the sites between its times. -/
theorem history_anew (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) :
    ∀ (l : List (Moment n G × (TSite n → G))) (χ : TSite n → G), historyM C ϑ g m z q (anew χ l)
      = (reset z q (atEnd χ l) * historyM C ϑ g m z q (l.map Prod.fst) * (reset z q χ)ᴴ
          : Matrix (κ → One n ι) (κ → One n ι) ℂ)
  | [], χ => by
    show (1 : Matrix (κ → One n ι) (κ → One n ι) ℂ) = reset z q χ * 1 * (reset z q χ)ᴴ
    rw [Matrix.mul_one, _root_.mul_eq_one_comm.mp (reset_unit z hz q χ)]
  | p :: l, χ => by
    show historyM C ϑ g m z q (anew p.2 l) * momentM C ϑ g m z q ⟨p.1.sub, tgauge χ p.1.links, p.1.site + p.2 - χ⟩
      = reset z q (atEnd p.2 l) * (historyM C ϑ g m z q (l.map Prod.fst) * momentM C ϑ g m z q p.1) * (reset z q χ)ᴴ
    rw [history_anew C hC hH ϑ g m z hz q l p.2, moment_anew C hC hH ϑ g m z hz q χ p.2 p.1]
    have h := reset_unit (κ := κ) z hz q p.2
    calc _ = reset z q (atEnd p.2 l) * historyM C ϑ g m z q (l.map Prod.fst) * ((reset z q p.2)ᴴ * reset z q p.2)
          * momentM C ϑ g m z q p.1 * (reset z q χ)ᴴ := by simp only [Matrix.mul_assoc]
      _ = _ := by rw [h, Matrix.mul_one]; simp only [Matrix.mul_assoc]

/-- **WHAT NO SITE FUNCTION UNDOES IS ALL THAT THE WALK DRAWS FROM A HISTORY OF THE LINKS**: two histories that differ
    by a site function which is zero before the first moment and after the last give one walk, so one number for
    everything read off it, at every order in the fields. -/
theorem history_same (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ)
    (l : List (Moment n G × (TSite n → G))) (h : atEnd 0 l = 0) :
    (historyM C ϑ g m z q (anew 0 l) : Matrix (κ → One n ι) (κ → One n ι) ℂ)
      = historyM C ϑ g m z q (l.map Prod.fst) := by
  rw [history_anew C hC hH ϑ g m z hz q l 0, h, reset_zero, Matrix.conjTranspose_one, Matrix.one_mul, Matrix.mul_one]

/-- In one field for good and with no phase at the sites, the walk through the history is the walk. -/
theorem history_still (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) : ∀ l : List SubStep,
      (historyM C ϑ g m z q (l.map fun s => ⟨s, u, 0⟩) : Matrix (κ → One n ι) (κ → One n ι) ℂ)
        = walkM C ϑ g m z q u l
  | [] => rfl
  | s :: l => by
    show historyM C ϑ g m z q (l.map fun s => ⟨s, u, 0⟩) * (reset z q 0 * stepM C ϑ g m z q u s) = _
    rw [history_still C ϑ g m z q u l, reset_zero, Matrix.one_mul]
    rfl

end History

/-! ## 6. Gauss's law over the beat -/

section Constraint

variable {κ : Type} {W W' : Type} [AddCommGroup W] [Module ℂ W] [AddCommGroup W'] [Module ℂ W'] {ι A : Type}
  [AddCommGroup A] {n : ℕ} [Fintype κ]

/-- **Gauss's law with the background `b`**: every component that is not zero has that Gauss function. -/
def HoldsGauss (q : κ → ι → A) (b : TSite n → A) (Ψ : CAmp κ n A ι W) : Prop :=
  ∀ X E w, Ψ X E w ≠ 0 → crewSector q X w E = b

theorem holdsGauss_iff [DecidableEq (TSite n → A)] (q : κ → ι → A) (b : TSite n → A) (Ψ : CAmp κ n A ι W) :
    HoldsGauss q b Ψ ↔ crewMul q (fun σ => if σ = b then 1 else 0) Ψ = Ψ := by
  constructor
  · intro h
    funext X E w
    show (if crewSector q X w E = b then (1 : ℂ) else 0) • Ψ X E w = Ψ X E w
    by_cases h0 : Ψ X E w = 0
    · rw [h0, smul_zero]
    · rw [ite_eq_left (h X E w h0), one_smul]
  · intro h X E w h0
    by_contra hb
    have e : (if crewSector q X w E = b then (1 : ℂ) else 0) • Ψ X E w = Ψ X E w :=
      congrFun (congrFun (congrFun h X) E) w
    rw [ite_eq_right hb, zero_smul] at e
    exact h0 e.symm

/-- Reading the readers off keeps it. -/
theorem reading_gauss (q : κ → ι → A) (b : TSite n → A) (r : Places κ n → (κ → ι) → W →ₗ[ℂ] W') (Ψ : CAmp κ n A ι W)
    (h : HoldsGauss q b Ψ) : HoldsGauss q b fun X E w => r X w (Ψ X E w) := fun X E w h0 =>
  h X E w fun e => h0 (by show r X w (Ψ X E w) = 0; rw [e, map_zero])

omit [Module ℂ W] in
/-- A closed string laid by itself keeps Gauss's law … -/
theorem closed_gauss (q : κ → ι → A) (b : TSite n → A) (D : TLinks n A) (hD : Closed D) (Ψ : CAmp κ n A ι W)
    (h : HoldsGauss q b Ψ) : HoldsGauss q b (shiftField D Ψ) := fun X E w h0 => by
  rw [← h X (E + D) w h0]
  funext y
  show tdiv E y - _ = tdiv (E + D) y - _
  rw [tdiv_add, hD y, add_zero]

/-- … and so does a number read off the links' field. So Gauss's law forbids neither half of a step of the links'
    own. -/
theorem factor_gauss (q : κ → ι → A) (b : TSite n → A) (f : Places κ n → TLinks n A → (κ → ι) → ℂ)
    (Ψ : CAmp κ n A ι W) (h : HoldsGauss q b Ψ) : HoldsGauss q b (byField f Ψ) := fun X E w h0 =>
  h X E w fun e => h0 (by show f X E w • Ψ X E w = 0; rw [e, smul_zero])

/-- **THE BEAT KEEPS GAUSS'S LAW WITH ANY BACKGROUND, AT EACH READING OF ITS READERS**, for every rule at the places
    that commutes with the constraint, as every rule that leaves the words as they are does
    (`LinkCrew.wordwise_commutes`). -/
theorem beat_gauss [DecidableEq κ] (S : Spins κ W) (q : κ → ι → A)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : ∀ (χ : (TSite n → A) → ℂ) (Ψ : CAmp κ n A ι W),
      crewFluxRule K (crewMul q χ Ψ) = crewMul q χ (crewFluxRule K Ψ))
    (ks : List κ) (l : List SubStep) (r : Places κ n → (κ → ι) → W →ₗ[ℂ] W') (b : TSite n → A) (Ψ : CAmp κ n A ι W)
    (h : HoldsGauss q b Ψ) :
    HoldsGauss q b fun X E w => r X w (l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ X E w) := by
  classical
  refine reading_gauss q b r _ ?_
  rw [holdsGauss_iff] at h ⊢
  rw [← crew_commutes_gauss S q K _ (hK _) ks l Ψ, h]

end Constraint

/-! ## Planted false forms -/

section Planted

variable {κ : Type} {W W' : Type} [AddCommGroup W] [Module ℂ W] [AddCommGroup W'] [Module ℂ W'] {ι G A : Type}
  [AddCommGroup G] [AddCommGroup A] {n : ℕ}

/- PLANTED FALSE (must fail): the walk passes a field that is a different one wherever the walkers stand.
theorem walk_passes_planted [DecidableEq κ] (F : Places κ n → TLinks n A) (S : Spins κ W) (q : κ → ι → A)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (ks : List κ) (l : List SubStep) (Ψ : CAmp κ n A ι W) :
    l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) (fun X E w => Ψ X (E + F X) w)
      = fun X E w => l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ X (E + F X) w := by
  with_reducible exact walk_passes F S q K ks l Ψ
-/

/- PLANTED FALSE (must fail): a field on the links before a hop comes out of it turned round.
theorem hop_passes_planted [DecidableEq κ] (F : TLinks n A) (S : Spins κ W) (q : κ → ι → A) (a : Axis) (m : ℕ) (k : κ)
    (Ψ : CAmp κ n A ι W) :
    crewFluxHop (n := n) S q a m k (shiftField F Ψ) = shiftField (-F) (crewFluxHop S q a m k Ψ) := by
  with_reducible exact hop_passes F S q a m k Ψ
-/

/- PLANTED FALSE (must fail): a number that agrees at the field and at none passes the field.
theorem byField_passes_planted [Nontrivial W] (F : TLinks n A) (f : Places κ n → TLinks n A → (κ → ι) → ℂ) :
    Passes (W := W) (W' := W) F (byField f) ↔ ∀ X w, f X F w = f X 0 w := by
  with_reducible exact byField_passes_iff F f
-/

/- PLANTED FALSE (must fail): a site function moves nothing that a state stands at along any field, closed or open.
theorem stands_reset_planted [NeZero n] (z : AddChar G ℂ) (u : TLinks n G) (g : TSite n → G) (F : TLinks n ℤ)
    (Ψ : CAmp κ n ℤ ι W) : Stands z (tgauge g u) F Ψ ↔ Stands z u F Ψ := by
  with_reducible exact stands_reset z u g F (fun _ => rfl) Ψ
-/

/- PLANTED FALSE (must fail): a number read off the links' field itself passes every closed field.
theorem divergence_passes_planted (F : TLinks n ℤ) (hF : Closed F) (f : Places κ n → TLinks n ℤ → (κ → ι) → ℂ) :
    Passes (W := W) (W' := W) F (byField fun X E w => f X E w) := by
  with_reducible exact divergence_passes F hF f
-/

/- PLANTED FALSE (must fail): a step keeps a wave at its angles exactly when the field does nothing to it there.
theorem keeps_planted [NeZero n] (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ)
    (T : CAmp κ n ℤ ι W → CAmp κ n ℤ ι W') (hc : ∀ (c : ℂ) Ψ, T (c • Ψ) = c • T Ψ) (Φ : Places κ n → (κ → ι) → W) :
    Stands z u F (T (crewWave z u Φ)) ↔ T (shiftField F (crewWave z u Φ)) = T (crewWave z u Φ) := by
  with_reducible exact keeps_iff z u F T hc Φ
-/

/- PLANTED FALSE (must fail): a number that is the same at the field and at none keeps the wave at its angles.
theorem factor_keeps_planted [NeZero n] (z : AddChar G ℂ) (u : TLinks n G) (F : TLinks n ℤ)
    (f : Places κ n → TLinks n ℤ → (κ → ι) → ℂ) (Φ : Places κ n → (κ → ι) → W) :
    Stands z u F (byField f (crewWave z u Φ)) ↔ ∀ X w, Φ X w ≠ 0 → f X F w = f X 0 w := by
  with_reducible exact factor_keeps_iff z u F f Φ
-/

/- PLANTED FALSE (must fail): the square of the field passes one unit at half a turn a unit.
theorem square_reads_planted [NeZero n] [Nontrivial W] (c : ℝ) (b : Axis) (y : TSite n) (X : Places κ n) (w : κ → ι)
    (h : Passes (κ := κ) (ι := ι) (W := W) (W' := W) (tbump b y (1 : ℤ)) (byField fun _ E _ => squareTurn c E)) :
    cexp (c * I) = -1 := by
  with_reducible exact square_reads (W := W) c b y X w h
-/

/- PLANTED FALSE (must fail): how two different choices hold together is kept too.
theorem chance_kept_planted {J S : Type} [Fintype J] [DecidableEq J] [Fintype S] [DecidableEq S] (W : J → Matrix S S ℂ)
    (hW : ∀ j, (W j)ᴴ * W j = 1) (R : Matrix (J × S) (J × S) ℂ) (j j' : J) :
    onLinks (apart W * R * (apart W)ᴴ) j j' = onLinks R j j' := by
  with_reducible exact chance_kept W hW R j
-/

/- PLANTED FALSE (must fail): two choices are taken through the walk in the first and back through the same.
theorem onLinks_after_planted {J S : Type} [Fintype J] [DecidableEq J] [Fintype S] (W : J → Matrix S S ℂ)
    (R : Matrix (J × S) (J × S) ℂ) (j j' : J) :
    onLinks (apart W * R * (apart W)ᴴ) j j' = (W j * between R j j' * (W j)ᴴ).trace := by
  with_reducible exact onLinks_after W R j j'
-/

/- PLANTED FALSE (must fail): the beat in a field set anew is the beat, with the walkers' phases left as they are.
theorem beat_reset_planted [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [NeZero n]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ) (u : TLinks n G) (χ : TSite n → G)
    (l : List SubStep) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R (tgauge χ u) l ρ = beatOn C ϑ g z q R u l ρ := by
  with_reducible exact beat_reset C hC hH ϑ g z hz q R u χ l ρ
-/

/- PLANTED FALSE (must fail): the chances are kept whatever the size of the readers' start.
theorem beat_chance_planted [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [NeZero n] {J : Type} [Fintype J]
    [DecidableEq J] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R c : (κ → Bool) → ℂ)
    (hc : ∀ r, R r = ∑ m, c m * signOf m r) (u : J → TLinks n G) (l : List SubStep)
    (ρ : Matrix (J × St κ n ι) (J × St κ n ι) ℂ) (j : J) :
    onLinks (∑ m, ((Fintype.card (κ → Bool) : ℂ) * (c m * star (c m)))
        • (apart (fun i => turningBy C ϑ g z q m (u i) l) * ρ * (apart fun i => turningBy C ϑ g z q m (u i) l)ᴴ)) j j
      = onLinks ρ j j := by
  with_reducible exact beat_chance C hC hH ϑ g z hz q R c hc rfl u l ρ j
-/

/- PLANTED FALSE (must fail): a history set anew is the walk between the last phases set back and the first set anew.
theorem history_anew_planted [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [NeZero n]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (l : List (Moment n G × (TSite n → G)))
    (χ : TSite n → G) : historyM C ϑ g m z q (anew χ l)
      = (reset z q χ * historyM C ϑ g m z q (l.map Prod.fst) * (reset z q (atEnd χ l))ᴴ
          : Matrix (κ → One n ι) (κ → One n ι) ℂ) := by
  with_reducible exact history_anew C hC hH ϑ g m z hz q l χ
-/

/- PLANTED FALSE (must fail): a site function that is zero before the first moment is never seen, whatever it ends at.
theorem history_same_planted [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [NeZero n]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (l : List (Moment n G × (TSite n → G))) :
    (historyM C ϑ g m z q (anew 0 l) : Matrix (κ → One n ι) (κ → One n ι) ℂ)
      = historyM C ϑ g m z q (l.map Prod.fst) := by
  with_reducible exact history_same C hC hH ϑ g m z hz q l rfl
-/

/- PLANTED FALSE (must fail): a string laid by itself keeps Gauss's law with its ends open.
theorem closed_gauss_planted [Fintype κ] (q : κ → ι → A) (b : TSite n → A) (D : TLinks n A) (Ψ : CAmp κ n A ι W)
    (h : HoldsGauss q b Ψ) : HoldsGauss q b (shiftField D Ψ) := by
  with_reducible exact closed_gauss q b D (fun _ => rfl) Ψ h
-/

/- PLANTED FALSE (must fail): every rule at the places keeps Gauss's law, one that hands charge from site to site too.
theorem beat_gauss_planted [Fintype κ] [DecidableEq κ] (S : Spins κ W) (q : κ → ι → A)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (ks : List κ) (l : List SubStep)
    (r : Places κ n → (κ → ι) → W →ₗ[ℂ] W') (b : TSite n → A) (Ψ : CAmp κ n A ι W) (h : HoldsGauss q b Ψ) :
    HoldsGauss q b fun X E w => r X w (l.foldl (fun Φ s => crewFluxStep S q K ks s Φ) Ψ X E w) := by
  with_reducible exact beat_gauss S q K (fun _ _ => rfl) ks l r b Ψ h
-/

end Planted

end

end CIRISHolon.LinkStill
