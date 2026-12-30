/-
# A field on the links that changes in time

`LinkCrew` takes any number of walkers that meet in a field on the links that stands still. Here the field changes from
sub-step to sub-step, and the sites have links in time: between one sub-step and the next every walker is turned by its
charge through the angle of the site it stands on. That is the field RCA-GAUGE-CONE-1's stake couples,
`k_a → k_a - A_a` on every hop and `ω → ω - A₀` in time: put into the walk's equation `exp (-i ω) = U(k)` at a unit
charge, `A_a` is a link's angle, and `A₀` is minus the angle in time summed over the beat (`walk_equation`). This file
proves that the transformation by a function of the sites and of the time passes the walk, and with it the Ward identity
at every wave number of the torus and every frequency, the contact terms in it. For a function that stands still it is
the identity that `GANTT.md`'s B11 asks of the instrument that B8, B9 and B10 use; at a frequency it is what B7b's
`K_μν(Ω, q)`, read in B8 and B10, is held to.

A walk is a list of moves (`LinkCrew.Move`), each its own: the hops of any of the walkers, a read or a meeting where
they stand, a read built of hops. The ground is `LinkCrew`'s, the torus of side `n`, and side `0` is the grid. The waves
of 4 are for a finite torus and 7 is for the grid; the rest holds on both.

## PROVED

1. `time_gauge`: THE TRANSFORMATION BY A FUNCTION OF THE SITES AND THE TIME PASSES THE WALK, at any number of walkers
   that meet, in every field that changes, for moves that the transformation passes (`Passes`); what 2 to 5 say of a
   walk, and 6 of its levels, asks the same of its moves. The hops are such moves, with every rule after them that
   passes the crew's turns (`LinkCrew.step_passes`), and so is each walker's read built of hops where its share passes
   them (`LinkCrew.read_passes`). The links of a sub-step gain the function's change along them, and the links in time
   gain its change to the next sub-step. `time_still`, `time_still_walk`: a field that stands still, with nothing on its
   links in time, gives the beats and the walk of `LinkCrew`.
2. `time_ward`, `time_ward_started`, `time_ward_sum`: THE WARD IDENTITY, AT EVERY ORDER IN THE FIELD. The change of a
   function of the sites and the time moves no read that the transformation leaves as it is, at any amplitude, after
   any number of sub-steps and from every start: the start transformed with it, and left as it is where the function
   starts at zero. Nor does it move the sum of such a read over the filled levels of a sea. At the phase the size of a
   value is such a read (`kept_at`); so is each part of a walker's current of a density that the charges keep
   (`kept_parts`), and so is every function of such reads (`Kept.map`).
3. `links_for_times`, `ward_response`: WHAT THE CHANGE ALONG THE LINKS DOES TO SUCH A READ, MINUS THE CHANGE IN TIME
   DOES, exactly, the start on the links' side the transformed one; so at the amplitude zero the read's slope in the one
   is minus its slope in the other.
4. `wave_for_wave`, `wave_by_beats`: AT EVERY WAVE NUMBER OF THE TORUS AND EVERY FREQUENCY the change along the links of
   a wave of the sites of size `s`, which is a wave of size `2 s sin (θ a / 2)` on the links along each axis `a`, does
   to such a read, from the start that the wave of the sites as it starts transforms, what minus its change in time, a
   wave of size `2 s sin (Ω / 2)` on the links in time, does from the start as it is, with `Ω` the frequency a sub-step,
   or a beat where the links are held through each beat. `uniform_time`: at wave number zero no such read answers an
   angle in time, at any frequency.
5. `electrics_changed`, `same_electric`: ONLY THE FIRST LINKS AND THE ELECTRIC PART ACT. The electric part, a link's
   change in time less the angles in time's change along it, does not see the transformation; and two fields under the
   same moves with the same first links and the same electric part give every such read one value. `no_time_links`: the
   links in time can be emptied, which is the form the walk has with the links' own field in the amplitude
   (`LinkCrew.moves_commute`). `still_electrics`, `slope_face`: a field that stands still, with nothing on its links in
   time, has no electric part, and the change of a function has no angle round a face. So a field at rest with an angle
   round some face is the change of no function, and 2 says nothing of it.
6. `time_level`, `timeLevels_changed`: a function of the sites and the time that comes back moves no level, nor a level
   of any kind of alike walkers: a potential on the sites that stands still is in the field here.
   `uniform_time_words`, `uniform_time_level`: a potential the same at every site turns each value by its words' total
   charge times the potential's sum over the walk, so at the phase it moves by that much a level whose state is on
   words of one total charge; `walk_equation`: and which way, in the walk's equation.
   `time_kind`, `step_kind`: a state of alike walkers with one table of charges stays of its kind in a field that
   changes, where every move keeps the kind, as the hops of all the walkers do with a rule after them that treats the
   walkers alike and passes complex numbers.
7. `solo_is_crew`: ONE WALKER OF `LinkField`, ON THE GRID, IS A CREW OF ONE, so 1, 2, 3, 5 and the `uniform_time` of 4
   hold of it where each read after a hop commutes with the charge's action (`solo_passes`). `solo_twice`,
   `solo_share`: twice the turn of its read built of hops is `LinkTurn.twiceTurn`, and with a number for its share the
   read is `LinkJoin.linkShare`. `solo_reads_kept`: a density that the charge's action keeps, and its current, are reads
   of the kind of 2. `time_local_law`, `time_local_law_read`: for such a density that splits over the spin rule, over a
   hop, a read after it that keeps the density, and the links in time, the change of its charge at a site is minus the
   divergence of the hop's current; the read and the links in time move none.
8. `left_unseen`, `side_two`, `half_side_wave`: WHERE THE LINKS IN TIME LEFT AS THEY WERE ARE NOT SEEN. Take a walk of
   hops with rules after them that pass every turn of the crew, at any number of walkers that meet, whichever of them
   hop, and a function that is at each time the same two links on along every axis. Its change along the links alone,
   from the start that it transforms, moves no read of a value that the turns keep, after any number of sub-steps. On
   side 2 every function is one, and so on a finite torus is a wave whose angle a site is zero or half a turn along each
   axis. A walk with a read built of hops among its moves is not in this.

## WHAT THIS DOES NOT GIVE

* The answer to a field that is not the change of a function. One kind has an electric part that is not zero: B8's pole
  and B10's `Z_E` are read from it. Another stands still with no electric part at all, and its first links are the
  change of no function: the crosswise wave at rest, which B10's `Z_B` is read from. The identities here are what such a
  read is held to.
* The run of B11: its instrument, the planted fault that drops the contact term, and the twist's average. A run whose
  second planted fault is the links in time left as they were convicts it only where 8 does not hold.
* The start. The identities hold from each one; which state the walkers fill is `GANTT.md`'s A11.
* A step of the links' own (`GANTT.md`, B7b), or the rule where the walkers stand (A9b, A10, A14): the moves are free.
  What is asked of each is `LinkCrew.MovePasses`, and in `time_kind` instead that it keeps the kind.
* What the charge is. It is a label on a walker's components, as in the other link files.

## RELATIONAL

The thing is the walkers, the links and the links in time together. The claim that every function that changes from
sub-step to sub-step passes with the links in time left as they were is planted (`time_gauge_planted`); so is the claim
that an angle in time which differs from site to site moves nothing (`site_time_planted`), and the claim that the change
of the links, with the links in time left out, is as it was (`links_change_planted`). What moves and what does not is
said of reads, and a read is of the crew's own values at its places. The joints held are the first links and the
electric part: how the electric part is shared between the links and the links in time is a choice, and no read of the
kind of 2 sees which.

## CREDIT

The field that is coupled: RCA-GAUGE-CONE-1 (`conformance/unify/RCA_GAUGE_CONE1_STAKE.md`). The identity: Ward (1950),
where the field hands over no momentum; at a wave number and a frequency that are not zero, Takahashi (1957); on a
lattice in space and imaginary time, Karsten and Smit (1981), and with each wave number as twice the sine of its half,
Bernecker and Meyer (2011). Links in time: Wilson (1974). The choice that empties them: Kogut and Susskind (1975), in
continuous time; from Wilson's links, Creutz (1977); for a walk, Cedzich, Geib, Werner and Werner (2019). A walk with a
phase that differs from site to site at every step: Wójcik, Łuczak, Kurzyński, Grudka and Bednarska (2004); as an
electric field, Cedzich, Rybár, Werner, Alberti, Genske and Werner (2013). A walk with an exact local phase symmetry on
the lattice, a current that is kept and a field that the symmetry does not see: Arnault and Debbasch (2016). That
translations in space and time, treated alike, have the same fields exactly when a gauge transformation takes one to
the other: Cedzich, Geib, Werner and Werner (2019). Convergent findings. What was read of each source, and which has a
row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/

import CIRISHolon.LinkCrew

namespace CIRISHolon.LinkTime

open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew

noncomputable section

/-! ## 1. A beat and a field that are free at every sub-step -/

/-- **One sub-step in a field that changes**: the move that is made, the angles of the links it is handed, and the
    angles of the links in time, one at each site, from this sub-step to the next. -/
structure Moment (κ V : Type) (n : ℕ) (G : Type) where
  move : Move κ V n G
  links : TLinks n G
  times : TSite n → G

/-- The change of a site function along each link. -/
def slope {n : ℕ} {G : Type} [AddCommGroup G] (g : TSite n → G) : TLinks n G := fun a y => g (tmove a 1 y) - g y

section Fields

variable {κ V G : Type} [AddCommGroup G] {n : ℕ}

/-- A field added to one that changes: at the sub-step `t`, `A t` on the links and `φ t` on the links in time. -/
def added : (ℕ → TLinks n G) → (ℕ → TSite n → G) → List (Moment κ V n G) → List (Moment κ V n G)
  | _, _, [] => []
  | A, φ, d :: l => ⟨d.move, d.links + A 0, d.times + φ 0⟩ :: added (fun t => A (t + 1)) (fun t => φ (t + 1)) l

/-- **The change of a function of the sites and the time, added to a field**: at each sub-step its change along the
    links, and on the links in time its change from the sub-step to the next. -/
def changed (g : ℕ → TSite n → G) (l : List (Moment κ V n G)) : List (Moment κ V n G) :=
  added (fun t => slope (g t)) (fun t => g (t + 1) - g t) l

theorem tgauge_slope (g : TSite n → G) (u : TLinks n G) : tgauge g u = u + slope g :=
  funext fun a => funext fun y => add_sub_assoc (u a y) (g (tmove a 1 y)) (g y)

theorem slope_add (g h : TSite n → G) : slope (g + h) = slope g + slope h :=
  funext fun a => funext fun y => add_sub_add_comm (g (tmove a 1 y)) (h (tmove a 1 y)) (g y) (h y)

theorem slope_sub (g h : TSite n → G) : slope (g - h) = slope g - slope h :=
  funext fun a => funext fun y => sub_sub_sub_comm (g (tmove a 1 y)) (h (tmove a 1 y)) (g y) (h y)

/-- Two fields added one after the other are their sum added. -/
theorem added_added : ∀ (l : List (Moment κ V n G)) (A A' : ℕ → TLinks n G) (φ φ' : ℕ → TSite n → G),
    added A φ (added A' φ' l) = added (fun t => A' t + A t) (fun t => φ' t + φ t) l
  | [], _, _, _, _ => rfl
  | d :: l, A, A', φ, φ' => by
    show (⟨d.move, d.links + A' 0 + A 0, d.times + φ' 0 + φ 0⟩ : Moment κ V n G) :: added _ _ (added _ _ l)
      = ⟨d.move, d.links + (A' 0 + A 0), d.times + (φ' 0 + φ 0)⟩ :: added _ _ l
    rw [added_added l, add_assoc, add_assoc]

/-- What is added to the field leaves the moves as they are. -/
theorem added_moves : ∀ (l : List (Moment κ V n G)) (A : ℕ → TLinks n G) (φ : ℕ → TSite n → G),
    (added A φ l).map Moment.move = l.map Moment.move
  | [], _, _ => rfl
  | d :: l, _, _ => congrArg (d.move :: ·) (added_moves l _ _)

end Fields

section Walk

variable {κ : Type} {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {n : ℕ}

/-- The crew's sub-step there: the move in its links, and then every walker is turned by its charge through the angle
    in time of the site it stands on. -/
def momentStep (C : Crew κ V G) (d : Moment κ V n G) (Ψ : Places κ n → V) : Places κ n → V :=
  crewGauge C d.times (d.move d.links Ψ)

/-- **The crew's walk in a field that changes**, sub-step after sub-step. -/
def timeWalk (C : Crew κ V G) (l : List (Moment κ V n G)) (Ψ : Places κ n → V) : Places κ n → V :=
  l.foldl (fun Φ d => momentStep C d Φ) Ψ

/-- **The transformation passes every move of the walk** (`LinkCrew.MovePasses`). The hops of any walkers do, with a
    rule after them that passes the crew's turns (`LinkCrew.step_passes`), and so does each walker's read built of hops
    where its share passes them (`LinkCrew.read_passes`). Every theorem of sections 2 to 6 on a walk whose field is
    changed asks it. -/
def Passes (C : Crew κ V G) (l : List (Moment κ V n G)) : Prop := ∀ M ∈ l.map Moment.move, MovePasses C M

theorem passes_added {C : Crew κ V G} {l : List (Moment κ V n G)} (hl : Passes C l) (A : ℕ → TLinks n G)
    (φ : ℕ → TSite n → G) : Passes C (added A φ l) := fun M hM => hl M (by rwa [added_moves] at hM)

theorem crewGauge_zero (C : Crew κ V G) (Ψ : Places κ n → V) : crewGauge C 0 Ψ = Ψ :=
  funext fun X => C.turn_zero (Ψ X)

/-- Two transformations one after the other are their sum's. -/
theorem crewGauge_add (C : Crew κ V G) (g h : TSite n → G) (Ψ : Places κ n → V) :
    crewGauge C g (crewGauge C h Ψ) = crewGauge C (g + h) Ψ :=
  funext fun X => (C.turn_add (fun k => g (X k)) (fun k => h (X k)) (Ψ X)).symm

/-- **A field that stands still**, with nothing on its links in time, gives the beat made of the same moves
    (`LinkCrew.moves_gauge`). -/
theorem time_still (C : Crew κ V G) (u : TLinks n G) : ∀ (l : List (Move κ V n G)) (Ψ : Places κ n → V),
    timeWalk C (l.map fun M => ⟨M, u, 0⟩) Ψ = l.foldl (fun Φ M => M u Φ) Ψ
  | [], _ => rfl
  | M :: l, Ψ => by
    show timeWalk C (l.map fun M => ⟨M, u, 0⟩) (crewGauge C 0 (M u Ψ)) = l.foldl (fun Φ M => M u Φ) (M u Ψ)
    rw [crewGauge_zero, time_still C u l]

/-- And with the same walkers and one rule at every sub-step, the crew's walk of `LinkCrew`. -/
theorem time_still_walk [DecidableEq κ] (C : Crew κ V G) (K : Places κ n → V → V) (ks : List κ) (u : TLinks n G)
    (l : List SubStep) (Ψ : Places κ n → V) :
    timeWalk C (l.map fun s => ⟨fun u => crewStep C K ks u s, u, 0⟩) Ψ = crewWalk C K ks u l Ψ := by
  have h := time_still C u (l.map fun s => fun u => crewStep C K ks u s) Ψ
  rw [List.map_map, List.foldl_map] at h
  exact h

/-! ## 2. The transformation in space and time -/

/-- **THE TRANSFORMATION BY A FUNCTION OF THE SITES AND THE TIME PASSES THE WALK**, at any number of walkers that meet,
    whichever move is made at each sub-step, in every field that changes, for moves that the transformation passes: the
    crew transformed at the start walks, in the field with the function's change added, to the walk's end transformed by
    the function as it then is. -/
theorem time_gauge (C : Crew κ V G) : ∀ (l : List (Moment κ V n G)), Passes C l →
    ∀ (g : ℕ → TSite n → G) (Ψ : Places κ n → V),
      timeWalk C (changed g l) (crewGauge C (g 0) Ψ) = crewGauge C (g l.length) (timeWalk C l Ψ)
  | [], _, _, _ => rfl
  | d :: l, hl, g, Ψ => by
    have move : d.move (d.links + slope (g 0)) (crewGauge C (g 0) Ψ) = crewGauge C (g 0) (d.move d.links Ψ) := by
      rw [← tgauge_slope]
      exact hl d.move (List.mem_cons_self _ _) (g 0) d.links Ψ
    have step : crewGauge C (d.times + (g 1 - g 0)) (d.move (d.links + slope (g 0)) (crewGauge C (g 0) Ψ))
        = crewGauge C (g 1) (momentStep C d Ψ) := by
      have e : d.times + (g 1 - g 0) + g 0 = g 1 + d.times := by abel
      rw [move, crewGauge_add, e, ← crewGauge_add]
      rfl
    show timeWalk C (changed (fun t => g (t + 1)) l)
      (crewGauge C (d.times + (g 1 - g 0)) (d.move (d.links + slope (g 0)) (crewGauge C (g 0) Ψ))) = _
    rw [step]
    exact time_gauge C l (fun M hM => hl M (List.mem_cons_of_mem _ hM)) (fun t => g (t + 1)) (momentStep C d Ψ)

/- PLANTED FALSE (must fail): the links in time left as they were, while the function changes from sub-step to sub-step.
theorem time_gauge_planted (C : Crew κ V G) : ∀ (l : List (Moment κ V n G)), Passes C l →
    ∀ (g : ℕ → TSite n → G) (Ψ : Places κ n → V),
      timeWalk C (added (fun t => slope (g t)) 0 l) (crewGauge C (g 0) Ψ) = crewGauge C (g l.length) (timeWalk C l Ψ)
  | [], _, _, _ => rfl
  | d :: l, hl, g, Ψ => by
    have move : d.move (d.links + slope (g 0)) (crewGauge C (g 0) Ψ) = crewGauge C (g 0) (d.move d.links Ψ) := by
      rw [← tgauge_slope]
      exact hl d.move (List.mem_cons_self _ _) (g 0) d.links Ψ
    have step : crewGauge C (d.times + 0) (d.move (d.links + slope (g 0)) (crewGauge C (g 0) Ψ))
        = crewGauge C (g 1) (momentStep C d Ψ) := by
      have e : d.times + 0 + g 0 = g 1 + d.times := by abel
      rw [move, crewGauge_add, e, ← crewGauge_add]
      rfl
    show timeWalk C (added (fun t => slope (g (t + 1))) 0 l)
      (crewGauge C (d.times + 0) (d.move (d.links + slope (g 0)) (crewGauge C (g 0) Ψ))) = _
    rw [step]
    exact time_gauge_planted C l (fun M hM => hl M (List.mem_cons_of_mem _ hM)) (fun t => g (t + 1))
      (momentStep C d Ψ)
-/

/-! ## 3. The Ward identity, at every order in the field -/

/-- **A read that the transformation leaves as it is.** At the phase the size of a value is one (`kept_at`); so is each
    part of a walker's current of a density that the charges keep (`kept_parts`), and so is every function of such reads
    (`Kept.map`). -/
def Kept {M : Type} (C : Crew κ V G) (R : (Places κ n → V) → M) : Prop :=
  ∀ (g : TSite n → G) (Ψ : Places κ n → V), R (crewGauge C g Ψ) = R Ψ

/-- A function of reads that are kept is kept. -/
theorem Kept.map {M N I : Type} {C : Crew κ V G} {R : I → (Places κ n → V) → M} (h : ∀ i, Kept C (R i))
    (F : (I → M) → N) : Kept C fun Ψ => F fun i => R i Ψ :=
  fun g Ψ => congrArg F (funext fun i => h i g Ψ)

/-- **A density that the charges keep, and the parts of each walker's current of it, are kept reads**: `f` at the
    places `X`, and `f` of the part of walker `k` that moves up an axis there, or down it. -/
theorem kept_parts {M : Type} (C : Crew κ V G) (f : V → M) (hf : ∀ h v, f (C.turn h v) = f v) (X : Places κ n) (k : κ)
    (a : Axis) :
    Kept C (fun Ψ : Places κ n → V => f (Ψ X)) ∧ Kept C (fun Ψ : Places κ n → V => f ((C.spin k).up a (Ψ X)))
      ∧ Kept C (fun Ψ : Places κ n → V => f ((C.spin k).dn a (Ψ X))) :=
  ⟨fun _ _ => hf _ _, fun g Ψ => by
    show f ((C.spin k).up a (C.turn (fun j => g (X j)) (Ψ X))) = _
    rw [← C.turn_up, hf], fun g Ψ => by
    show f ((C.spin k).dn a (C.turn (fun j => g (X j)) (Ψ X))) = _
    rw [← C.turn_dn, hf]⟩

/-- **THE WARD IDENTITY IN SPACE AND TIME, AT EVERY ORDER IN THE FIELD.** For moves that the transformation passes, the
    change of a function of the sites and the time moves no kept read of the crew's walk, at any amplitude, in any field
    that changes, from the start that the function as it starts transforms. The angles stand whole in the hop and on the
    links in time, so every order is in it, the contact terms among them. -/
theorem time_ward {M : Type} (C : Crew κ V G) (R : (Places κ n → V) → M) (hR : Kept C R) (l : List (Moment κ V n G))
    (hl : Passes C l) (g : ℕ → TSite n → G) (Ψ : Places κ n → V) :
    R (timeWalk C (changed g l) (crewGauge C (g 0) Ψ)) = R (timeWalk C l Ψ) := by
  rw [time_gauge C l hl, hR]

/-- **The same for a function that starts at zero**: the start is left as it is. -/
theorem time_ward_started {M : Type} (C : Crew κ V G) (R : (Places κ n → V) → M) (hR : Kept C R)
    (l : List (Moment κ V n G)) (hl : Passes C l) (g : ℕ → TSite n → G) (h0 : g 0 = 0) (Ψ : Places κ n → V) :
    R (timeWalk C (changed g l) Ψ) = R (timeWalk C l Ψ) := by
  have h := time_ward C R hR l hl g Ψ
  rwa [h0, crewGauge_zero] at h

/-- **For a filled sea**: the sum of a kept read over any finite set of starts, the filled levels of a walk among them,
    does not move, each start transformed by the function as it starts. -/
theorem time_ward_sum {M I : Type} [AddCommMonoid M] (C : Crew κ V G) (R : (Places κ n → V) → M) (hR : Kept C R)
    (l : List (Moment κ V n G)) (hl : Passes C l) (g : ℕ → TSite n → G) (F : Finset I) (Ψ : I → Places κ n → V) :
    ∑ i ∈ F, R (timeWalk C (changed g l) (crewGauge C (g 0) (Ψ i))) = ∑ i ∈ F, R (timeWalk C l (Ψ i)) :=
  Finset.sum_congr rfl fun i _ => time_ward C R hR l hl g (Ψ i)

/-- **WHAT THE CHANGE ALONG THE LINKS DOES TO A KEPT READ, MINUS THE CHANGE IN TIME DOES**, exactly and at every
    amplitude: the function's change laid on the links alone, from the start that the function as it starts transforms,
    and minus its change from sub-step to sub-step laid on the links in time alone, from the start as it is, give the
    read one value. -/
theorem links_for_times {M : Type} (C : Crew κ V G) (R : (Places κ n → V) → M) (hR : Kept C R)
    (l : List (Moment κ V n G)) (hl : Passes C l) (g : ℕ → TSite n → G) (Ψ : Places κ n → V) :
    R (timeWalk C (added (fun t => slope (g t)) 0 l) (crewGauge C (g 0) Ψ))
      = R (timeWalk C (added 0 (fun t => g t - g (t + 1)) l) Ψ) := by
  have e : changed g (added 0 (fun t => g t - g (t + 1)) l) = added (fun t => slope (g t)) 0 l := by
    unfold changed
    rw [added_added]
    have e1 : (fun t => (0 : ℕ → TLinks n G) t + slope (g t)) = fun t => slope (g t) :=
      funext fun t => zero_add (slope (g t))
    have e2 : (fun t => g t - g (t + 1) + (g (t + 1) - g t)) = (0 : ℕ → TSite n → G) :=
      funext fun t => by
        show g t - g (t + 1) + (g (t + 1) - g t) = 0
        abel
    rw [e1, e2]
  rw [← e]
  exact time_ward C R hR _ (passes_added hl _ _) g Ψ

/-- **The identity of the responses**, the slopes at the amplitude zero: the slope of a kept read in the amplitude of
    `h`'s change along the links, the start transformed by `h` as it starts at that amplitude, is minus its slope in the
    amplitude of `h`'s change in time, the start left as it is. It holds where the read has no slope too: there both are
    Lean's `0`. -/
theorem ward_response (C : Crew κ V ℝ) (R : (Places κ n → V) → ℝ) (hR : Kept C R) (l : List (Moment κ V n ℝ))
    (hl : Passes C l) (h : ℕ → TSite n → ℝ) (Ψ : Places κ n → V) :
    deriv (fun s : ℝ => R (timeWalk C (added (fun t => slope (s • h t)) 0 l) (crewGauge C (s • h 0) Ψ))) 0
      = -deriv (fun s : ℝ => R (timeWalk C (added 0 (fun t => s • (h (t + 1) - h t)) l) Ψ)) 0 := by
  have e : (fun s : ℝ => R (timeWalk C (added (fun t => slope (s • h t)) 0 l) (crewGauge C (s • h 0) Ψ)))
      = fun s : ℝ => (fun s : ℝ => R (timeWalk C (added 0 (fun t => s • (h (t + 1) - h t)) l) Ψ)) (-s) := by
    funext s
    have hs : (fun t => (-s) • (h (t + 1) - h t)) = fun t => s • h t - s • h (t + 1) :=
      funext fun t => by rw [neg_smul, ← smul_neg, neg_sub, smul_sub]
    show _ = R (timeWalk C (added 0 (fun t => (-s) • (h (t + 1) - h t)) l) Ψ)
    rw [hs]
    exact links_for_times C R hR l hl (fun t => s • h t) Ψ
  rw [e]
  refine (deriv_comp_neg (fun s : ℝ => R (timeWalk C (added 0 (fun t => s • (h (t + 1) - h t)) l) Ψ)) 0).trans ?_
  rw [neg_zero]

/-! ## 4. At every wave number of the torus and every frequency -/

/-- A wave of the torus in space and time: `θ` its angle a site along each axis, `τ t` its angle at the sub-step `t`,
    `s` its amplitude. With `τ t = Ω * t` it has the frequency `Ω` a sub-step. -/
def wave [NeZero n] (θ : Axis → ℝ) (τ : ℕ → ℝ) (s : ℝ) (t : ℕ) (y : TSite n) : ℝ := s * Real.sin (seam θ y - τ t)

/-- The wave's change along a link, for a wave number of the torus: the factor is `2 sin (θ a / 2)`, exactly. -/
theorem wave_slope [NeZero n] (θ : Axis → ℝ) (hθ : ∀ a, ∃ m : ℤ, (n : ℝ) * θ a = m * (2 * Real.pi)) (τ : ℕ → ℝ)
    (s : ℝ) (t : ℕ) (a : Axis) (y : TSite n) :
    slope (wave θ τ s t) a y = 2 * s * Real.sin (θ a / 2) * Real.cos (seam θ y + θ a / 2 - τ t) := by
  obtain ⟨r, hr⟩ := seam_move θ a y
  obtain ⟨m, hm⟩ := hθ a
  have e : seam θ (tmove a 1 y) - τ t = seam θ y + θ a - τ t - ((r * m : ℤ) : ℝ) * (2 * Real.pi) := by
    have h : seam θ (tmove a 1 y) + r * (n * θ a) = seam θ y + θ a := by
      rw [← hr, nsmul_eq_mul, nsmul_eq_mul]
    rw [hm] at h
    push_cast
    linear_combination h
  show s * Real.sin (seam θ (tmove a 1 y) - τ t) - s * Real.sin (seam θ y - τ t) = _
  rw [e, Real.sin_sub_int_mul_two_pi, ← mul_sub, Real.sin_sub_sin,
    show (seam θ y + θ a - τ t - (seam θ y - τ t)) / 2 = θ a / 2 by ring,
    show (seam θ y + θ a - τ t + (seam θ y - τ t)) / 2 = seam θ y + θ a / 2 - τ t by ring]
  ring

/-- The wave's change in time, turned round: the factor is twice the sine of half its angle's step, exactly. -/
theorem wave_change [NeZero n] (θ : Axis → ℝ) (τ : ℕ → ℝ) (s : ℝ) (t : ℕ) (y : TSite n) :
    wave θ τ s t y - wave θ τ s (t + 1) y
      = 2 * s * Real.sin ((τ (t + 1) - τ t) / 2) * Real.cos (seam θ y - τ t - (τ (t + 1) - τ t) / 2) := by
  show s * Real.sin (seam θ y - τ t) - s * Real.sin (seam θ y - τ (t + 1)) = _
  rw [← mul_sub, Real.sin_sub_sin,
    show (seam θ y - τ t - (seam θ y - τ (t + 1))) / 2 = (τ (t + 1) - τ t) / 2 by ring,
    show (seam θ y - τ t + (seam θ y - τ (t + 1))) / 2 = seam θ y - τ t - (τ (t + 1) - τ t) / 2 by ring]
  ring

/-- **A wave on the links for a wave on the links in time, for every course `τ` of its angle in time**, the start on the
    links' side the one that the wave of the sites, as it starts, transforms. -/
theorem wave_course [NeZero n] {M : Type} (C : Crew κ V ℝ) (R : (Places κ n → V) → M) (hR : Kept C R)
    (l : List (Moment κ V n ℝ)) (hl : Passes C l) (θ : Axis → ℝ)
    (hθ : ∀ a, ∃ m : ℤ, (n : ℝ) * θ a = m * (2 * Real.pi)) (τ : ℕ → ℝ) (s : ℝ) (Ψ : Places κ n → V) :
    R (timeWalk C (added (fun t a y => 2 * s * Real.sin (θ a / 2) * Real.cos (seam θ y + θ a / 2 - τ t)) 0 l)
        (crewGauge C (wave θ τ s 0) Ψ))
      = R (timeWalk C (added 0 (fun t y =>
          2 * s * Real.sin ((τ (t + 1) - τ t) / 2) * Real.cos (seam θ y - τ t - (τ (t + 1) - τ t) / 2)) l) Ψ) := by
  have e1 : (fun (t : ℕ) (a : Axis) (y : TSite n) =>
      2 * s * Real.sin (θ a / 2) * Real.cos (seam θ y + θ a / 2 - τ t)) = fun t => slope (wave θ τ s t) :=
    funext fun t => funext fun a => funext fun y => (wave_slope θ hθ τ s t a y).symm
  have e2 : (fun (t : ℕ) (y : TSite n) =>
      2 * s * Real.sin ((τ (t + 1) - τ t) / 2) * Real.cos (seam θ y - τ t - (τ (t + 1) - τ t) / 2))
      = fun t => wave θ τ s t - wave θ τ s (t + 1) :=
    funext fun t => funext fun y => (wave_change θ τ s t y).symm
  rw [e1, e2]
  exact links_for_times C R hR l hl (wave θ τ s) Ψ

/-- **THE WARD IDENTITY AT EVERY WAVE NUMBER OF THE TORUS AND EVERY FREQUENCY.** A wave on the links that is the change
    of a wave of the sites, `2 s sin (θ a / 2)` its size on the links along `a`, does to every kept read exactly what
    the wave of size `2 s sin (Ω / 2)` on the links in time does, `Ω` the frequency a sub-step, at any number of walkers
    that meet and at every amplitude `s`. The start on the links' side is the one that the wave of the sites, as it
    starts, transforms. -/
theorem wave_for_wave [NeZero n] {M : Type} (C : Crew κ V ℝ) (R : (Places κ n → V) → M) (hR : Kept C R)
    (l : List (Moment κ V n ℝ)) (hl : Passes C l) (θ : Axis → ℝ)
    (hθ : ∀ a, ∃ m : ℤ, (n : ℝ) * θ a = m * (2 * Real.pi)) (Ω s : ℝ) (Ψ : Places κ n → V) :
    R (timeWalk C
        (added (fun t a y => 2 * s * Real.sin (θ a / 2) * Real.cos (seam θ y + θ a / 2 - Ω * t)) 0 l)
        (crewGauge C (wave θ (fun t => Ω * t) s 0) Ψ))
      = R (timeWalk C
        (added 0 (fun t y => 2 * s * Real.sin (Ω / 2) * Real.cos (seam θ y - Ω * t - Ω / 2)) l) Ψ) := by
  have e : ∀ t : ℕ, Ω * ((t + 1 : ℕ) : ℝ) - Ω * t = Ω := fun t => by push_cast; ring
  have h := wave_course C R hR l hl θ hθ (fun t => Ω * t) s Ψ
  simp only [e] at h
  exact h

/-- **The same for a field that is held through a beat of `m` sub-steps**, `Ω` the frequency a beat: the wave on the
    links stands still through each beat, and the links in time hold their wave, of size `2 s sin (Ω / 2)`, only from
    one beat to the next. An instrument that turns the links once a beat reads this one. -/
theorem wave_by_beats [NeZero n] {M : Type} (C : Crew κ V ℝ) (R : (Places κ n → V) → M) (hR : Kept C R)
    (l : List (Moment κ V n ℝ)) (hl : Passes C l) (θ : Axis → ℝ)
    (hθ : ∀ a, ∃ m : ℤ, (n : ℝ) * θ a = m * (2 * Real.pi)) (m : ℕ) (Ω s : ℝ) (Ψ : Places κ n → V) :
    R (timeWalk C
        (added (fun t a y => 2 * s * Real.sin (θ a / 2) * Real.cos (seam θ y + θ a / 2 - Ω * (t / m : ℕ))) 0 l)
        (crewGauge C (wave θ (fun t => Ω * (t / m : ℕ)) s 0) Ψ))
      = R (timeWalk C (added 0 (fun t y =>
          if m ∣ t + 1 then 2 * s * Real.sin (Ω / 2) * Real.cos (seam θ y - Ω * (t / m : ℕ) - Ω / 2) else 0) l) Ψ) := by
  have e : ∀ t : ℕ, Ω * (((t + 1) / m : ℕ) : ℝ) - Ω * ((t / m : ℕ) : ℝ) = if m ∣ t + 1 then Ω else 0 := by
    intro t
    rw [Nat.succ_div]
    split_ifs
    · push_cast
      ring
    · push_cast
      ring
  have h := wave_course C R hR l hl θ hθ (fun t => Ω * (t / m : ℕ)) s Ψ
  have e' : (fun (t : ℕ) (y : TSite n) => 2 * s * Real.sin ((Ω * (((t + 1) / m : ℕ) : ℝ) - Ω * ((t / m : ℕ) : ℝ)) / 2)
        * Real.cos (seam θ y - Ω * ((t / m : ℕ) : ℝ) - (Ω * (((t + 1) / m : ℕ) : ℝ) - Ω * ((t / m : ℕ) : ℝ)) / 2))
      = fun t y =>
        if m ∣ t + 1 then 2 * s * Real.sin (Ω / 2) * Real.cos (seam θ y - Ω * ((t / m : ℕ) : ℝ) - Ω / 2) else 0 := by
    funext t y
    rw [e]
    split_ifs
    · rfl
    · rw [zero_div, Real.sin_zero, mul_zero, zero_mul]
  rw [e'] at h
  exact h

/-- **AN ANGLE IN TIME THAT IS THE SAME AT EVERY SITE TURNS THE WHOLE CREW AND DOES NOTHING ELSE**, however it changes
    from sub-step to sub-step, for moves that the transformation passes. So at wave number zero no kept read answers an
    angle in time, at any frequency. -/
theorem uniform_time (C : Crew κ V G) (c : ℕ → G) (l : List (Moment κ V n G)) (hl : Passes C l) (Ψ : Places κ n → V) :
    timeWalk C (added 0 (fun t _ => c t) l) Ψ
      = crewGauge C (fun _ => ∑ t ∈ Finset.range l.length, c t) (timeWalk C l Ψ) := by
  have h := time_gauge C l hl (fun t _ => ∑ i ∈ Finset.range t, c i) Ψ
  have h0 : (fun _ : TSite n => ∑ i ∈ Finset.range 0, c i) = 0 := funext fun _ => Finset.sum_range_zero c
  have e : changed (fun t (_ : TSite n) => ∑ i ∈ Finset.range t, c i) l = added 0 (fun t _ => c t) l := by
    unfold changed
    have e1 : (fun t => slope (fun _ : TSite n => ∑ i ∈ Finset.range t, c i)) = (0 : ℕ → TLinks n G) :=
      funext fun t => funext fun a => funext fun y => sub_self (∑ i ∈ Finset.range t, c i)
    have e2 : (fun t => (fun _ : TSite n => ∑ i ∈ Finset.range (t + 1), c i) - fun _ => ∑ i ∈ Finset.range t, c i)
        = fun t (_ : TSite n) => c t :=
      funext fun t => funext fun _ => Finset.sum_range_succ_sub_sum c
    rw [e1, e2]
  rw [e] at h
  simpa only [h0, crewGauge_zero] using h

/- PLANTED FALSE (must fail): an angle in time that differs from site to site moves no kept read.
theorem site_time_planted {M : Type} (C : Crew κ V G) (R : (Places κ n → V) → M) (hR : Kept C R) (φ : ℕ → TSite n → G)
    (l : List (Moment κ V n G)) (hl : Passes C l) (Ψ : Places κ n → V) :
    R (timeWalk C (added 0 φ l) Ψ) = R (timeWalk C l Ψ) := by
  have h := time_ward_started C R hR l hl (fun t => ∑ i ∈ Finset.range t, φ i) (Finset.sum_range_zero φ) Ψ
  have e : changed (fun t => ∑ i ∈ Finset.range t, φ i) l = added 0 φ l := by
    unfold changed
    have e1 : (fun t => slope (∑ i ∈ Finset.range t, φ i)) = (0 : ℕ → TLinks n G) :=
      funext fun t => funext fun a => funext fun y => sub_self _
    have e2 : (fun t => ∑ i ∈ Finset.range (t + 1), φ i - ∑ i ∈ Finset.range t, φ i) = φ :=
      funext fun t => Finset.sum_range_succ_sub_sum φ
    rw [e1, e2]
  rwa [e] at h
-/

/-! ## 5. What of a field that changes acts: its first links and its electric part -/

/-- **The electric part of a field that changes**, on every link from one sub-step to the next: the change of the
    link's angle, less the change along the link of the angles in time between the two. -/
def electric (d d' : Moment κ V n G) : TLinks n G := d'.links - d.links - slope d.times

/-- The electric parts of a field, sub-step after sub-step. The last links in time have no sub-step after them: they
    turn the walk's end and do no more. -/
def electrics : List (Moment κ V n G) → List (TLinks n G)
  | [] => []
  | [_] => []
  | d :: d' :: l => electric d d' :: electrics (d' :: l)

omit [AddCommGroup V] in
/-- **The electric part does not see the transformation in space and time.** -/
theorem electrics_changed : ∀ (l : List (Moment κ V n G)) (g : ℕ → TSite n → G),
    electrics (changed g l) = electrics l
  | [], _ => rfl
  | [_], _ => rfl
  | d :: d' :: l, g => by
    have e : electric (⟨d.move, d.links + slope (g 0), d.times + (g 1 - g 0)⟩ : Moment κ V n G)
        ⟨d'.move, d'.links + slope (g 1), d'.times + (g 2 - g 1)⟩ = electric d d' := by
      show d'.links + slope (g 1) - (d.links + slope (g 0)) - slope (d.times + (g 1 - g 0))
        = d'.links - d.links - slope d.times
      rw [slope_add, slope_sub]
      abel
    show electric _ _ :: electrics (changed (fun t => g (t + 1)) (d' :: l)) = electric d d' :: electrics (d' :: l)
    rw [electrics_changed (d' :: l)]
    exact congrArg (· :: electrics (d' :: l)) e

omit [AddCommGroup V] in
/-- **A field that stands still, with nothing on its links in time, has no electric part.** -/
theorem still_electrics (u : TLinks n G) : ∀ l : List (Move κ V n G),
    ∀ e ∈ electrics (l.map fun M => (⟨M, u, 0⟩ : Moment κ V n G)), e = 0
  | [], _, h => absurd h (List.not_mem_nil _)
  | [_], _, h => absurd h (List.not_mem_nil _)
  | M :: M' :: l, e, h => by
    rcases List.mem_cons.mp h with rfl | h
    · show u - u - slope (0 : TSite n → G) = 0
      rw [show slope (0 : TSite n → G) = 0 from funext fun _ => funext fun _ => sub_self 0, sub_self, sub_zero]
    · exact still_electrics u (M' :: l) e h

omit [AddCommGroup V] in
/-- **The change of a function has no angle round a face**: the four links of a face, taken round it, add up to
    nothing. -/
theorem slope_face (g : TSite n → G) (a b : Axis) (y : TSite n) :
    slope g a y + slope g b (tmove a 1 y) - slope g a (tmove b 1 y) - slope g b y = 0 := by
  have e : tmove a 1 (tmove b 1 y) = tmove b 1 (tmove a 1 y) := add_right_comm _ _ _
  show (g (tmove a 1 y) - g y) + (g (tmove b 1 (tmove a 1 y)) - g (tmove a 1 y))
    - (g (tmove a 1 (tmove b 1 y)) - g (tmove b 1 y)) - (g (tmove b 1 y) - g y) = 0
  rw [e]
  abel

/- PLANTED FALSE (must fail): the change of the links alone, with the links in time left out, is as it was.
theorem links_change_planted (d d' : Moment κ V n G) (g : ℕ → TSite n → G) :
    ((d'.links + slope (g 1)) - (d.links + slope (g 0)) : TLinks n G) = d'.links - d.links := by
  abel
-/

omit [AddCommGroup V] in
/-- Two fields under the same moves with the same electric part, whose first links differ by the change of `γ`, differ
    by the change of a function of the sites and the time that starts at `γ`. -/
theorem same_electric_from : ∀ (l l' : List (Moment κ V n G)) (γ : TSite n → G),
    l.map Moment.move = l'.map Moment.move → (∀ d ∈ l.head?, ∀ d' ∈ l'.head?, d'.links = d.links + slope γ) →
      electrics l' = electrics l → ∃ g : ℕ → TSite n → G, g 0 = γ ∧ l' = changed g l
  | [], [], γ, _, _, _ => ⟨fun _ => γ, rfl, rfl⟩
  | [], _ :: _, _, h, _, _ => absurd h (by simp)
  | _ :: _, [], _, h, _, _ => absurd h (by simp)
  | d :: l, d' :: l', γ, h, first, e => by
    have move : d.move = d'.move := (List.cons.inj h).1
    have rest : l.map Moment.move = l'.map Moment.move := (List.cons.inj h).2
    have links : d'.links = d.links + slope γ := first d rfl d' rfl
    have next : (∀ b ∈ l.head?, ∀ b' ∈ l'.head?, b'.links = b.links + slope (γ + (d'.times - d.times)))
        ∧ electrics l' = electrics l := by
      match l, l', rest, e with
      | [], [], _, _ => exact ⟨fun b hb => absurd hb (by simp), rfl⟩
      | b :: m, b' :: m', _, e =>
        have e1 : electric d' b' = electric d b := (List.cons.inj e).1
        refine ⟨fun x hx x' hx' => ?_, (List.cons.inj e).2⟩
        obtain rfl : b = x := Option.some.inj hx
        obtain rfl : b' = x' := Option.some.inj hx'
        have e2 : b'.links = (b'.links - d'.links - slope d'.times) + d'.links + slope d'.times := by abel
        have e3 : b'.links - d'.links - slope d'.times = b.links - d.links - slope d.times := e1
        rw [e2, e3, links, slope_add, slope_sub]
        abel
    obtain ⟨g, hg, hl⟩ := same_electric_from l l' (γ + (d'.times - d.times)) rest next.1 next.2
    refine ⟨fun t => Nat.casesOn t γ g, rfl, ?_⟩
    show d' :: l' = (⟨d.move, d.links + slope γ, d.times + (g 0 - γ)⟩ : Moment κ V n G) :: changed g l
    rw [← hl, hg]
    refine congrArg (· :: l') ?_
    have times : d.times + (γ + (d'.times - d.times) - γ) = d'.times := by abel
    rw [times, ← links, move]

/-- **A FIELD THAT CHANGES ACTS BY ITS FIRST LINKS AND ITS ELECTRIC PART ALONE**, for moves that the transformation
    passes. Two fields under the same moves with the same links at the first sub-step and the same electric part give
    every kept read one value, at any number of walkers that meet: how the electric part is shared between the links and
    the links in time is a choice. -/
theorem same_electric {M : Type} (C : Crew κ V G) (R : (Places κ n → V) → M) (hR : Kept C R)
    (l l' : List (Moment κ V n G)) (hl : Passes C l) (moves : l.map Moment.move = l'.map Moment.move)
    (first : ∀ d ∈ l.head?, ∀ d' ∈ l'.head?, d'.links = d.links) (e : electrics l' = electrics l)
    (Ψ : Places κ n → V) : R (timeWalk C l' Ψ) = R (timeWalk C l Ψ) := by
  have zero : slope (0 : TSite n → G) = 0 := funext fun _ => funext fun _ => sub_self 0
  obtain ⟨g, h0, rfl⟩ := same_electric_from l l' 0 moves
    (fun d hd d' hd' => by rw [zero, add_zero]; exact first d hd d' hd') e
  exact time_ward_started C R hR l hl g h0 Ψ

omit [AddCommGroup V] in
/-- **The links in time can be emptied**: for every field there is a function of the sites and the time, zero at the
    start or any `γ` there, whose change leaves nothing on the links in time. -/
theorem no_time_links : ∀ (l : List (Moment κ V n G)) (γ : TSite n → G),
    ∃ g : ℕ → TSite n → G, g 0 = γ ∧ ∀ d ∈ changed g l, d.times = 0
  | [], γ => ⟨fun _ => γ, rfl, fun _ h => absurd h (List.not_mem_nil _)⟩
  | d :: l, γ => by
    obtain ⟨g, h0, h⟩ := no_time_links l (γ - d.times)
    refine ⟨fun t => Nat.casesOn t γ g, rfl, fun b hb => ?_⟩
    rcases List.mem_cons.mp hb with rfl | hb
    · show d.times + (g 0 - γ) = 0
      rw [h0]
      abel
    · exact h b hb

end Walk

/-! ## 6. Walkers with words: the reads of the phase, the kind and the levels -/

section Words

variable {κ : Type} [Fintype κ] {W : Type} [AddCommGroup W] [Module ℂ W] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- **At the phase every read of a value that no number of size one moves is kept**, at every places and words: the
    size of the value, of one entry of it, or of a part of a walker's current. -/
theorem kept_at {M : Type} (S : Spins κ W) (q : κ → ι → ℤ) (X : Places κ n) (w : κ → ι) (f : W → M)
    (hf : ∀ (c : ℂ) v, ‖c‖ = 1 → f (c • v) = f v) :
    Kept (wordCrew S phaseChar q) fun Ψ : Places κ n → (κ → ι) → W => f (Ψ X w) :=
  fun g _ => hf _ _ (Complex.norm_exp_ofReal_mul_I (total q w fun k => g (X k)))

/-- **A potential the same at every site turns every value by its words' total charge**, for moves that the
    transformation passes: on the component `w` the walk is multiplied by the number of the turn `Q c`, `Q` the sum of
    the walkers' charges there and `c` the sum of the angles in time over the walk, at any number of walkers that meet.
    So a state at a level, on words of one total charge, stays at a level (`uniform_time_level`). -/
theorem uniform_time_words (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (c : ℕ → G)
    (l : List (Moment κ ((κ → ι) → W) n G)) (hl : Passes (wordCrew S z q) l) (Ψ : Places κ n → (κ → ι) → W)
    (X : Places κ n) (w : κ → ι) :
    timeWalk (wordCrew S z q) (added 0 (fun t _ => c t) l) Ψ X w
      = z ((∑ k, q k (w k)) • ∑ t ∈ Finset.range l.length, c t) • timeWalk (wordCrew S z q) l Ψ X w := by
  rw [uniform_time _ c l hl]
  show z (total q w fun _ => ∑ t ∈ Finset.range l.length, c t) • _ = _
  unfold total
  rw [Finset.sum_smul]

/-- **A level whose state has the one total charge `Q` moves by `Q` times the sum of the angles in time**, for moves
    that the transformation passes: the state at the level `μ` stands, with the potential `c` added, at the number of
    the turn `Q c` times `μ`. -/
theorem uniform_time_level (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (Q : ℤ) (c : ℕ → G)
    (l : List (Moment κ ((κ → ι) → W) n G)) (hl : Passes (wordCrew S z q) l) (μ : ℂ) (Ψ : Places κ n → (κ → ι) → W)
    (hQ : ∀ X w, Ψ X w ≠ 0 → ∑ k, q k (w k) = Q) (h : timeWalk (wordCrew S z q) l Ψ = μ • Ψ) :
    timeWalk (wordCrew S z q) (added 0 (fun t _ => c t) l) Ψ
      = (z (Q • ∑ t ∈ Finset.range l.length, c t) * μ) • Ψ := by
  funext X w
  rw [uniform_time_words S z q c l hl Ψ X w, h]
  show z _ • μ • Ψ X w = (z _ * μ) • Ψ X w
  by_cases h0 : Ψ X w = 0
  · rw [h0, smul_zero, smul_zero, smul_zero]
  · rw [hQ X w h0, smul_smul]

/-- **Which way a potential moves a level.** The walk's equation `exp (-i ω) Ψ = U Ψ`, with a potential the same at
    every site, is the equation without it at `ω - A₀` in place of `ω`, where `A₀` is minus the total charge times the
    potential's sum over the walk. A field the same on every link of an axis is in the same equation at `k - A`
    (`LinkSea.torusBeat_waves`). So the joint run's stake, which has `k_a → k_a - A_a` and `ω → ω - A₀`, has at a unit
    charge a link's angle for `A_a` and minus the angle in time for `A₀`. -/
theorem walk_equation (S : Spins κ W) (q : κ → ι → ℤ) (c : ℕ → ℝ) (l : List (Moment κ ((κ → ι) → W) n ℝ))
    (hl : Passes (wordCrew S phaseChar q) l) (Q : ℤ) (Ψ : Places κ n → (κ → ι) → W)
    (hQ : ∀ X w, Ψ X w ≠ 0 → ∑ k, q k (w k) = Q) (ω : ℝ) :
    timeWalk (wordCrew S phaseChar q) (added 0 (fun t _ => c t) l) Ψ = phaseChar (-ω) • Ψ
      ↔ timeWalk (wordCrew S phaseChar q) l Ψ
          = phaseChar (-(ω - -(Q * ∑ t ∈ Finset.range l.length, c t))) • Ψ := by
  constructor
  · intro h
    funext X w
    have h1 : timeWalk (wordCrew S phaseChar q) (added 0 (fun t _ => c t) l) Ψ X w = phaseChar (-ω) • Ψ X w :=
      congrFun (congrFun h X) w
    rw [uniform_time_words S phaseChar q c l hl] at h1
    have h2 : timeWalk (wordCrew S phaseChar q) l Ψ X w
        = phaseChar (-((∑ k, q k (w k)) • ∑ t ∈ Finset.range l.length, c t)) • phaseChar (-ω) • Ψ X w := by
      rw [← h1, smul_smul, ← AddChar.map_add_eq_mul, neg_add_cancel, AddChar.map_zero_eq_one, one_smul]
    show _ = phaseChar (-(ω - -(Q * ∑ t ∈ Finset.range l.length, c t))) • Ψ X w
    rw [h2]
    by_cases h0 : Ψ X w = 0
    · rw [h0, smul_zero, smul_zero, smul_zero]
    · rw [hQ X w h0, smul_smul, ← AddChar.map_add_eq_mul, zsmul_eq_mul]
      congr 2
      ring
  · intro h
    rw [uniform_time_level S phaseChar q Q c l hl _ Ψ hQ h, ← AddChar.map_add_eq_mul, zsmul_eq_mul]
    congr 2
    ring

/-- **NO FUNCTION OF THE SITES AND THE TIME THAT COMES BACK MOVES A LEVEL**, for moves that the transformation passes: a
    state is at the level `c` of the walk through a stretch of a field that changes exactly when the transformed state
    is at `c` in that field with the function's change added, for a function that is at the stretch's end what it was at
    its start. A potential on the sites that stands still, as the angles in time, is such a field. -/
theorem time_level (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ) (l : List (Moment κ ((κ → ι) → W) n G))
    (hl : Passes (wordCrew S z q) l) (g : ℕ → TSite n → G) (back : g l.length = g 0) (c : ℂ)
    (Ψ : Places κ n → (κ → ι) → W) :
    timeWalk (wordCrew S z q) (changed g l) (crewGauge (wordCrew S z q) (g 0) Ψ)
        = c • crewGauge (wordCrew S z q) (g 0) Ψ
      ↔ timeWalk (wordCrew S z q) l Ψ = c • Ψ := by
  have pass : crewGauge (wordCrew S z q) (g 0) (c • Ψ) = c • crewGauge (wordCrew S z q) (g 0) Ψ :=
    funext fun X => funext fun w => smul_comm _ c (Ψ X w)
  rw [time_gauge _ l hl, back, ← pass]
  constructor
  · intro h
    rw [← crewGauge_neg (wordCrew S z q) (g 0) (timeWalk (wordCrew S z q) l Ψ), h, crewGauge_neg]
  · intro h
    rw [h]

/-- The transformation leaves a state of the kind it is of, for alike walkers with one table of charges. -/
theorem gauge_kind {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ) (g : TSite n → G)
    (Ψ : Places κ n → (κ → ι) → W) (hΨ : OfKind P ε Ψ) : OfKind P ε (crewGauge (wordCrew S z fun _ => q) g Ψ) :=
  fun π => by
    rw [exchange_gauge, hΨ π]
    exact funext fun X => funext fun w => smul_comm _ (ε π) (Ψ X w)

/-- **A STATE STAYS OF ITS KIND IN A FIELD THAT CHANGES**, for alike walkers with one table of charges, where every move
    keeps the kind, in whatever links it is made. -/
theorem time_kind {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ) :
    ∀ (l : List (Moment κ ((κ → ι) → W) n G)),
      (∀ M ∈ l.map Moment.move, ∀ u (Φ : Places κ n → (κ → ι) → W), OfKind P ε Φ → OfKind P ε (M u Φ)) →
      ∀ Ψ : Places κ n → (κ → ι) → W, OfKind P ε Ψ → OfKind P ε (timeWalk (wordCrew S z fun _ => q) l Ψ)
  | [], _, _, hΨ => hΨ
  | d :: l, hl, Ψ, hΨ =>
    time_kind P ε z q l (fun M hM => hl M (List.mem_cons_of_mem _ hM)) _
      (gauge_kind P ε z q d.times _ (hl d.move (List.mem_cons_self _ _) d.links Ψ hΨ))

/-- The hops of every walker keep the kind, for alike walkers with one table of charges and a rule after the hops that
    treats the walkers alike and passes complex numbers. -/
theorem step_kind [DecidableEq κ] {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W))
    (hK : ∀ π (Φ : Places κ n → (κ → ι) → W), exchange P π (crewRule K Φ) = crewRule K (exchange P π Φ))
    (hz : ∀ X (c : ℂ) v, K X (c • v) = c • K X v) (s : SubStep) (u : TLinks n G) (Φ : Places κ n → (κ → ι) → W)
    (hΦ : OfKind P ε Φ) : OfKind P ε (crewStep (wordCrew S z fun _ => q) K (everyone κ) u s Φ) :=
  kind_kept P z q ε K hK hz u [s] Φ hΦ

/-- The levels of a kind of alike walkers, through a stretch of a field that changes: the numbers at which that walk has
    a state of the kind `ε` that is not zero. -/
def timeLevels {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (l : List (Moment κ ((κ → ι) → W) n G)) : Set ℂ :=
  {c | ∃ Ψ : Places κ n → (κ → ι) → W, Ψ ≠ 0 ∧ OfKind P ε Ψ ∧ timeWalk (wordCrew S z fun _ => q) l Ψ = c • Ψ}

/-- In a field that stands still, with nothing on its links in time, every walker hopping and one rule after every
    sub-step, they are the levels of `LinkCrew`. -/
theorem timeLevels_still [DecidableEq κ] {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ)
    (q : ι → ℤ) (K : Places κ n → ((κ → ι) → W) → ((κ → ι) → W)) (u : TLinks n G) (l : List SubStep) :
    timeLevels P ε z q (l.map fun s => ⟨fun u => crewStep (wordCrew S z fun _ => q) K (everyone κ) u s, u, 0⟩)
      = kindLevels P ε z q K u l :=
  Set.ext fun c => by
    unfold timeLevels kindLevels
    simp only [Set.mem_setOf_eq, time_still_walk]

/-- **The levels of each kind do not move** under the change of a function of the sites and the time that comes back,
    for moves that the transformation passes. -/
theorem timeLevels_changed {S : Spins κ W} (P : Alike S) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (l : List (Moment κ ((κ → ι) → W) n G)) (hl : Passes (wordCrew S z fun _ => q) l) (g : ℕ → TSite n → G)
    (back : g l.length = g 0) : timeLevels P ε z q (changed g l) = timeLevels P ε z q l := by
  have zero : ∀ g : TSite n → G, crewGauge (wordCrew S z fun _ => q) g (0 : Places κ n → (κ → ι) → W) = 0 :=
    fun g => funext fun X => funext fun w => smul_zero _
  have forth : ∀ Ψ : Places κ n → (κ → ι) → W,
      crewGauge (wordCrew S z fun _ => q) (g 0) (crewGauge (wordCrew S z fun _ => q) (-(g 0)) Ψ) = Ψ := fun Ψ => by
    have h := crewGauge_neg (wordCrew S z fun _ => q) (-(g 0)) Ψ
    rwa [neg_neg] at h
  have level := time_level S z (fun _ => q) l hl g back
  ext c
  constructor
  · rintro ⟨Ψ, h0, hΨ, hc⟩
    refine ⟨crewGauge (wordCrew S z fun _ => q) (-(g 0)) Ψ, fun h1 => h0 ?_, gauge_kind P ε z q _ Ψ hΨ, ?_⟩
    · rw [← forth Ψ, h1, zero]
    · rw [← level, forth]
      exact hc
  · rintro ⟨Ψ, h0, hΨ, hc⟩
    refine ⟨crewGauge (wordCrew S z fun _ => q) (g 0) Ψ, fun h1 => h0 ?_, gauge_kind P ε z q _ Ψ hΨ, (level c Ψ).mpr hc⟩
    rw [← crewGauge_neg (wordCrew S z fun _ => q) (g 0) Ψ, h1, zero]

end Words

/-! ## 7. One walker of `LinkField` is a crew of one -/

section Solo

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- One walker with a spin rule and a charge's action, as a crew. -/
def soloCrew {S : Spin V} (c : Charge S G) : Crew Unit V G where
  spin := fun _ => S
  turn := fun h v => c.act (h ()) v
  turn_zero := c.act_zero
  turn_add := fun h h' v => c.act_add (h ()) (h' ()) v
  turn_map_add := fun h v w => c.act_map_add (h ()) v w
  turn_up := fun h _ a v => c.act_up (h ()) a v
  turn_dn := fun h _ a v => c.act_dn (h ()) a v
  up_up := fun j k h => absurd (Subsingleton.elim j k) h
  up_dn := fun j k h => absurd (Subsingleton.elim j k) h
  dn_dn := fun j k h => absurd (Subsingleton.elim j k) h

/-- One sub-step of one walker on the grid: its hop, the links, the read that acts after the hop, the links in time. -/
def soloMoment {S : Spin V} (c : Charge S G) (s : SubStep) (u : Links G) (R : Site → V → V) (φ : Site → G) :
    Moment Unit V 0 G :=
  ⟨fun u => crewStep (soloCrew c) (fun X => R (X ())) [()] u s, u, φ⟩

/-- Its walk in that sub-step, written with `LinkField`'s hop and transformation. -/
theorem solo_step {S : Spin V} (c : Charge S G) (s : SubStep) (u : Links G) (R : Site → V → V) (φ : Site → G)
    (ψ : Site → V) :
    momentStep (soloCrew c) (soloMoment c s u R φ) (fun X => ψ (X ()))
      = fun X => gaugeField c φ (WalkCurrent.onSite R (linkHop S c u s.axis s.size ψ)) (X ()) := by
  funext X
  show c.act (φ (X ())) (R (X ()) (S.up s.axis (c.act ((Pi.single () (talong (n := 0) u s.axis s.size
      (tmove (n := 0) s.axis (-(s.size : ℤ)) (X ()))) : Unit → G) ())
      (ψ (Function.update X () (tmove (n := 0) s.axis (-(s.size : ℤ)) (X ())) ())))
    + S.dn s.axis (c.act ((Pi.single () (-(talong (n := 0) u s.axis s.size (X ()))) : Unit → G) ())
      (ψ (Function.update X () (tmove (n := 0) s.axis (s.size : ℤ) (X ())) ()))))) = _
  rw [Pi.single_eq_same, Pi.single_eq_same, Function.update_same, Function.update_same, side_zero, side_zero,
    side_zero_along, side_zero_along]
  rfl

/-- **ONE WALKER ON THE GRID IS A CREW OF ONE**, in every field that changes and with a read of its own after each hop.
    So sections 2, 3 and 5 and `uniform_time`, on side `0`, hold of `LinkField`'s walk where each of its reads commutes
    with the charge's action (`solo_passes`). The waves of section 4 ask a finite torus. -/
theorem solo_is_crew {S : Spin V} (c : Charge S G) : ∀ (l : List (SubStep × Links G × (Site → V → V) × (Site → G)))
    (ψ : Site → V),
    timeWalk (soloCrew c) (l.map fun m => soloMoment c m.1 m.2.1 m.2.2.1 m.2.2.2) (fun X => ψ (X ()))
      = fun X => l.foldl (fun φ m => gaugeField c m.2.2.2
          (WalkCurrent.onSite m.2.2.1 (linkHop S c m.2.1 m.1.axis m.1.size φ))) ψ (X ())
  | [], _ => rfl
  | m :: l, ψ => by
    show timeWalk (soloCrew c) (l.map fun m => soloMoment c m.1 m.2.1 m.2.2.1 m.2.2.2)
      (momentStep (soloCrew c) (soloMoment c m.1 m.2.1 m.2.2.1 m.2.2.2) fun X => ψ (X ())) = _
    rw [solo_step, solo_is_crew c l]
    rfl

/-- **And twice the turn of the crew's read is, for one walker on the grid, `LinkTurn`'s**: the read built of hops, with
    the links on them. -/
theorem solo_twice {S : Spin V} (c : Charge S G) (u : Links G) (a : Axis) (m : ℕ) (ψ : Site → V) :
    crewTwice (n := 0) (soloCrew c) a m () u (fun X => ψ (X ())) = fun X => LinkTurn.twiceTurn c u a m ψ (X ()) := by
  funext X
  show (ψ (X ()) + ψ (X ())) - (c.act ((Pi.single () (talong (n := 0) u a m (tmove (n := 0) a (-(m : ℤ)) (X ()))) :
        Unit → G) ()) (ψ (Function.update X () (tmove (n := 0) a (-(m : ℤ)) (X ())) ()))
      + c.act ((Pi.single () (-(talong (n := 0) u a m (X ()))) : Unit → G) ())
        (ψ (Function.update X () (tmove (n := 0) a (m : ℤ) (X ())) ()))) = _
  rw [Pi.single_eq_same, Pi.single_eq_same, Function.update_same, Function.update_same, side_zero, side_zero,
    side_zero_along, side_zero_along]
  rfl

/-- And the read that takes a share of it, a number `z` times the value, is `LinkJoin.linkShare`. -/
theorem solo_share {Rg : Type} [Semiring Rg] [Module Rg V] {S : Spin V} (c : Charge S G) (z : Rg) (u : Links G)
    (a : Axis) (m : ℕ) (ψ : Site → V) :
    crewRead (n := 0) (soloCrew c) (fun _ v => z • v) a m () u (fun X => ψ (X ()))
      = fun X => LinkJoin.linkShare c z u a m ψ (X ()) :=
  funext fun X => congrArg (fun v => ψ (X ()) - z • v) (congrFun (solo_twice c u a m ψ) X)

/-- Its read passes the crew's turns exactly when it commutes with the charge's action. -/
theorem solo_keeps {S : Spin V} (c : Charge S G) (R : Site → V → V) :
    KeepsCrew (n := 0) (soloCrew c) (fun X => R (X ())) ↔ ∀ x g v, R x (c.act g v) = c.act g (R x v) :=
  ⟨fun h x g v => h (fun _ => x) (fun _ => g) (fun _ _ _ => rfl) v, fun h X g _ v => h (X ()) (g ()) v⟩

/-- So the transformation passes every sub-step of its walk, where each read after a hop commutes with the charge's
    action. -/
theorem solo_passes {S : Spin V} (c : Charge S G) (l : List (SubStep × Links G × (Site → V → V) × (Site → G)))
    (hl : ∀ m ∈ l, ∀ x g v, m.2.2.1 x (c.act g v) = c.act g (m.2.2.1 x v)) :
    Passes (soloCrew c) (l.map fun m => soloMoment c m.1 m.2.1 m.2.2.1 m.2.2.2) := fun M hM => by
  rw [List.map_map, List.mem_map] at hM
  obtain ⟨m, hm, rfl⟩ := hM
  exact step_passes (soloCrew c) (fun X : Places Unit 0 => m.2.2.1 (X ()))
    ((solo_keeps c m.2.2.1).mpr (hl m hm)) [()] m.1

/-- **A walker's density and its current are kept reads**, for every density that the charge's action keeps. So by
    `time_ward`, where each read after a hop commutes with that action (`solo_passes`), its current answers no change of
    a function of the sites and the time, at any order and at any frequency, from the start that the function as it
    starts transforms. -/
theorem solo_reads_kept {M : Type} [AddCommGroup M] {S : Spin V} (c : Charge S G) (f : V → M) (hc : Invariant c f)
    (a : Axis) (m : ℕ) (x : Site) :
    Kept (n := 0) (soloCrew c) (fun Ψ => f (Ψ fun _ => x))
      ∧ Kept (n := 0) (soloCrew c) (fun Ψ => WalkCurrent.current S f a m (fun y => Ψ fun _ => y) x) :=
  ⟨fun _ _ => hc _ _, fun g Ψ => current_gauge S c f hc g a m (fun y => Ψ fun _ => y) x⟩

/-- **The local law in a field that changes**, one hop and the links in time after it, for a density that splits over
    the spin rule (`WalkCurrent.Splits`) and that the charge's action keeps: the change of the charge at a site is minus
    the divergence of that hop's current, and the links in time move no charge. -/
theorem time_local_law {M : Type} [AddCommGroup M] {S : Spin V} (c : Charge S G) (f : V → M)
    (hf : WalkCurrent.Splits S f) (hc : Invariant c f) (s : SubStep) (u : Links G) (φ : Site → G) (ψ : Site → V)
    (x : Site) :
    f (gaugeField c φ (linkHop S c u s.axis s.size ψ) x) - f (ψ x)
      = -WalkCurrent.divergence S f s.axis s.size ψ x := by
  show f (c.act (φ x) (linkHop S c u s.axis s.size ψ x)) - f (ψ x) = _
  rw [hc]
  exact coupled_local_law S c f hf hc u s.axis s.size ψ x

/-- **The same over a whole sub-step of `solo_is_crew`'s walk**, its hop, a read after it that keeps the density, and
    the links in time: the read moves no charge either. -/
theorem time_local_law_read {M : Type} [AddCommGroup M] {S : Spin V} (c : Charge S G) (f : V → M)
    (hf : WalkCurrent.Splits S f) (hc : Invariant c f) (s : SubStep) (u : Links G) (R : Site → V → V)
    (hR : WalkCurrent.Keeps f R) (φ : Site → G) (ψ : Site → V) (x : Site) :
    f (gaugeField c φ (WalkCurrent.onSite R (linkHop S c u s.axis s.size ψ)) x) - f (ψ x)
      = -WalkCurrent.divergence S f s.axis s.size ψ x := by
  show f (c.act (φ x) (R x (linkHop S c u s.axis s.size ψ x))) - f (ψ x) = _
  rw [hc, hR]
  exact coupled_local_law S c f hf hc u s.axis s.size ψ x

end Solo

/-! ## 8. Where the links in time left as they were are not seen -/

section Blind

variable {κ : Type} [DecidableEq κ] {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {n : ℕ}

/-- A function of the sites that is the same two links on along every axis. -/
def TwoOn (h : TSite n → G) : Prop := ∀ a y, h (tmove a 2 y) = h y

omit [AddCommGroup G] in
/-- Such a function is as many links ahead what it is as many behind. -/
theorem TwoOn.both {h : TSite n → G} (hh : TwoOn h) (a : Axis) (w : ℕ) (y : TSite n) :
    h (tmove a (w : ℤ) y) = h (tmove a (-(w : ℤ)) y) := by
  have many : ∀ (m : ℕ) (z : TSite n), h (tmove a (2 * (m : ℤ)) z) = h z := by
    intro m
    induction m with
    | zero => intro z; rw [Nat.cast_zero, mul_zero, tmove_zero]
    | succ m ih =>
      intro z
      have e : tmove a (2 * ((m + 1 : ℕ) : ℤ)) z = tmove a 2 (tmove a (2 * (m : ℤ)) z) := by
        rw [tmove_tmove, show 2 * ((m + 1 : ℕ) : ℤ) = 2 * (m : ℤ) + 2 by push_cast; ring]
      rw [e, hh, ih]
  have e : tmove a (w : ℤ) y = tmove a (2 * (w : ℤ)) (tmove a (-(w : ℤ)) y) := by
    rw [tmove_tmove, show -(w : ℤ) + 2 * (w : ℤ) = w by ring]
  rw [e, many]

omit [AddCommGroup G] in
theorem TwoOn.shift {h : TSite n → G} (hh : TwoOn h) (a : Axis) (w : ℤ) : TwoOn fun y => h (tmove a w y) :=
  fun b y => by
    have e : tmove a w (tmove b 2 y) = tmove b 2 (tmove a w y) := add_right_comm _ _ _
    show h (tmove a w (tmove b 2 y)) = h (tmove a w y)
    rw [e, hh]

theorem TwoOn.add {g h : TSite n → G} (hg : TwoOn g) (hh : TwoOn h) : TwoOn (g + h) := fun a y => by
  show g _ + h _ = g y + h y
  rw [hg, hh]

theorem TwoOn.sub {g h : TSite n → G} (hg : TwoOn g) (hh : TwoOn h) : TwoOn (g - h) := fun a y => by
  show g _ - h _ = g y - h y
  rw [hg, hh]

/-- Every walker turned by a function of the sites of its own. -/
def eachGauge (C : Crew κ V G) (h : κ → TSite n → G) (Ψ : Places κ n → V) : Places κ n → V :=
  fun X => C.turn (fun k => h k (X k)) (Ψ X)

/-- One walker's hop passes it where that walker's function is the same two links on: the function moves with the hop,
    and the part from behind and the part from ahead agree on it. -/
theorem hop_each (C : Crew κ V G) (u : TLinks n G) (a : Axis) (w : ℕ) (j : κ) (h : κ → TSite n → G)
    (hj : TwoOn (h j)) (Ψ : Places κ n → V) :
    crewHop C u a w j (eachGauge C h Ψ)
      = eachGauge C (Function.update h j fun y => h j (tmove a (w : ℤ) y)) (crewHop C u a w j Ψ) := by
  funext X
  have one : ∀ (y : TSite n) (α : G), h j y = h j (tmove a (w : ℤ) (X j)) → ∀ v : V,
      C.turn (Pi.single j α) (C.turn (fun k => h k (Function.update X j y k)) v)
        = C.turn (fun k => Function.update h j (fun y => h j (tmove a (w : ℤ) y)) k (X k))
            (C.turn (Pi.single j α) v) := by
    intro y α e v
    have f : (fun k => h k (Function.update X j y k))
        = fun k => Function.update h j (fun y => h j (tmove a (w : ℤ) y)) k (X k) :=
      funext fun k => by
        by_cases hk : k = j
        · rw [hk, Function.update_same, Function.update_same]
          exact e
        · rw [Function.update_noteq hk, Function.update_noteq hk]
    rw [f, ← C.turn_add, add_comm, C.turn_add]
  simp only [crewHop, eachGauge]
  rw [one _ _ (hj.both a w (X j)).symm, one _ _ rfl, C.turn_map_add, C.turn_up, C.turn_dn]

/-- And so do the hops of any walkers, one after the other. -/
theorem hops_each (C : Crew κ V G) (u : TLinks n G) (a : Axis) (w : ℕ) : ∀ (ks : List κ) (h : κ → TSite n → G),
    (∀ k, TwoOn (h k)) → ∃ h' : κ → TSite n → G, (∀ k, TwoOn (h' k)) ∧ ∀ Ψ : Places κ n → V,
      ks.foldl (fun Φ k => crewHop C u a w k Φ) (eachGauge C h Ψ)
        = eachGauge C h' (ks.foldl (fun Φ k => crewHop C u a w k Φ) Ψ)
  | [], h, hh => ⟨h, hh, fun _ => rfl⟩
  | j :: ks, h, hh => by
    have moved : ∀ k, TwoOn (Function.update h j (fun y => h j (tmove a (w : ℤ) y)) k) := fun k => by
      by_cases hk : k = j
      · rw [hk, Function.update_same]
        exact (hh j).shift a w
      · rw [Function.update_noteq hk]
        exact hh k
    obtain ⟨h', two, pass⟩ := hops_each C u a w ks _ moved
    refine ⟨h', two, fun Ψ => ?_⟩
    show ks.foldl (fun Φ k => crewHop C u a w k Φ) (crewHop C u a w j (eachGauge C h Ψ)) = _
    rw [hop_each C u a w j h (hh j), pass]
    rfl

/-- One sub-step of the crew: some of the walkers hop, a rule acts where all of them stand, the links, the links in
    time. -/
def crewMoment (C : Crew κ V G) (m : (Places κ n → V → V) × List κ × SubStep × TLinks n G × (TSite n → G)) :
    Moment κ V n G := ⟨fun u => crewStep C m.1 m.2.1 u m.2.2.1, m.2.2.2.1, m.2.2.2.2⟩

/-- The walk with angles more in time that are the same two links on is the walk with every walker turned at its end. -/
theorem walk_each (C : Crew κ V G) :
    ∀ (l : List ((Places κ n → V → V) × List κ × SubStep × TLinks n G × (TSite n → G))),
      (∀ m ∈ l, ∀ X h v, m.1 X (C.turn h v) = C.turn h (m.1 X v)) →
      ∀ φ : ℕ → TSite n → G, (∀ t, TwoOn (φ t)) → ∀ h : κ → TSite n → G, (∀ k, TwoOn (h k)) →
        ∃ h' : κ → TSite n → G, ∀ Ψ : Places κ n → V,
          timeWalk C (added 0 φ (l.map (crewMoment C))) (eachGauge C h Ψ)
            = eachGauge C h' (timeWalk C (l.map (crewMoment C)) Ψ)
  | [], _, _, _, h, _ => ⟨h, fun _ => rfl⟩
  | m :: l, hl, φ, hφ, h, hh => by
    obtain ⟨h₁, two, pass⟩ := hops_each C m.2.2.2.1 m.2.2.1.axis m.2.2.1.size m.2.1 h hh
    obtain ⟨h', rest⟩ := walk_each C l (fun m' hm => hl m' (List.mem_cons_of_mem _ hm)) (fun t => φ (t + 1))
      (fun t => hφ (t + 1)) (fun k => φ 0 + h₁ k) (fun k => (hφ 0).add (two k))
    refine ⟨h', fun Ψ => ?_⟩
    have step : crewGauge C (m.2.2.2.2 + φ 0) (crewStep C m.1 m.2.1 (m.2.2.2.1 + 0) m.2.2.1 (eachGauge C h Ψ))
        = eachGauge C (fun k => φ 0 + h₁ k) (momentStep C (crewMoment C m) Ψ) := by
      rw [add_zero]
      funext X
      show C.turn (fun k => (m.2.2.2.2 + φ 0) (X k)) (m.1 X
          (m.2.1.foldl (fun Φ k => crewHop C m.2.2.2.1 m.2.2.1.axis m.2.2.1.size k Φ) (eachGauge C h Ψ) X)) = _
      rw [pass]
      show C.turn (fun k => (m.2.2.2.2 + φ 0) (X k)) (m.1 X (C.turn (fun k => h₁ k (X k)) _)) = _
      rw [hl m (List.mem_cons_self _ _), ← C.turn_add]
      show _ = C.turn (fun k => (φ 0 + h₁ k) (X k)) (C.turn (fun k => m.2.2.2.2 (X k)) _)
      rw [← C.turn_add]
      refine congrArg (fun g => C.turn g _) (funext fun k => ?_)
      show m.2.2.2.2 (X k) + φ 0 (X k) + h₁ k (X k) = φ 0 (X k) + h₁ k (X k) + m.2.2.2.2 (X k)
      abel
    show timeWalk C (added 0 (fun t => φ (t + 1)) (l.map (crewMoment C)))
      (crewGauge C (m.2.2.2.2 + φ 0) (crewStep C m.1 m.2.1 (m.2.2.2.1 + 0) m.2.2.1 (eachGauge C h Ψ))) = _
    rw [step, rest]
    rfl

/-- **THE LINKS IN TIME LEFT AS THEY WERE ARE SEEN BY NO READ OF A VALUE THAT THE TURNS KEEP**, in a walk of hops with
    rules after them that pass every turn of the crew (`wordwise_turns`), for a function of the sites and the time that
    is at each time the same two links on along every axis: at any number of walkers that meet, whichever of them hop,
    in every field that changes, after any number of sub-steps and at any amplitude. So there the plant of
    `time_gauge_planted` convicts nothing. -/
theorem left_unseen {M : Type} (C : Crew κ V G) (f : V → M) (hf : ∀ h v, f (C.turn h v) = f v) (X : Places κ n)
    (l : List ((Places κ n → V → V) × List κ × SubStep × TLinks n G × (TSite n → G)))
    (hl : ∀ m ∈ l, ∀ X h v, m.1 X (C.turn h v) = C.turn h (m.1 X v)) (g : ℕ → TSite n → G) (hg : ∀ t, TwoOn (g t))
    (Ψ : Places κ n → V) :
    f (timeWalk C (added (fun t => slope (g t)) 0 (l.map (crewMoment C))) (crewGauge C (g 0) Ψ) X)
      = f (timeWalk C (l.map (crewMoment C)) Ψ X) := by
  have pass : Passes C (l.map (crewMoment C)) := by
    intro M hM
    rw [List.map_map] at hM
    obtain ⟨m, hm, rfl⟩ := List.mem_map.mp hM
    exact step_passes C m.1 (fun X h _ v => hl m hm X h v) m.2.1 m.2.2.1
  refine (links_for_times C (fun Ψ => f (Ψ X)) (fun _ _ => hf _ _) _ pass g Ψ).trans ?_
  obtain ⟨h', walk⟩ := walk_each C l hl (fun t => g t - g (t + 1)) (fun t => (hg t).sub (hg (t + 1))) 0
    (fun _ _ _ => rfl)
  have zero : eachGauge C (0 : κ → TSite n → G) Ψ = Ψ := funext fun X => C.turn_zero (Ψ X)
  have h := congrFun (walk Ψ) X
  rw [zero] at h
  show f (timeWalk C (added 0 (fun t => g t - g (t + 1)) (l.map (crewMoment C))) Ψ X) = _
  rw [h]
  exact hf _ _

omit [DecidableEq κ] in
/-- A rule that leaves the words as they are and passes complex numbers passes every turn of the crew. -/
theorem wordwise_turns [Fintype κ] {W ι : Type} [AddCommGroup W] [Module ℂ W] (S : Spins κ W) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (K₀ : Places κ n → (κ → ι) → W → W) (hK : ∀ X w (c : ℂ) v, K₀ X w (c • v) = c • K₀ X w v)
    (X : Places κ n) (h : κ → G) (v : (κ → ι) → W) :
    wordwise K₀ X ((wordCrew S z q).turn h v) = (wordCrew S z q).turn h (wordwise K₀ X v) :=
  funext fun w => hK X w (z (total q w h)) (v w)

omit [AddCommGroup G] in
/-- On side 2 every function of the sites is the same two links on. -/
theorem side_two (h : TSite 2 → G) : TwoOn h := fun a y => congrArg h (by
  show y + Pi.single a (((2 : ℤ)) : ZMod 2) = y
  rw [show ((2 : ℤ) : ZMod 2) = 0 from rfl, Pi.single_zero, add_zero])

/-- And so is a wave whose angle a site is zero or half a turn along each axis: half the side of an even side. -/
theorem half_side_wave [NeZero n] (θ : Axis → ℝ) (h2 : ∀ a, ∃ m : ℤ, 2 * θ a = m * (2 * Real.pi))
    (hn : ∀ a, ∃ m : ℤ, (n : ℝ) * θ a = m * (2 * Real.pi)) (τ : ℕ → ℝ) (s : ℝ) (t : ℕ) :
    TwoOn (wave (n := n) θ τ s t) := by
  intro a y
  have e : tmove a 2 y = tmove a 1 (tmove a 1 y) := by rw [tmove_tmove]; rfl
  obtain ⟨r, hr⟩ := seam_move θ a y
  obtain ⟨r', hr'⟩ := seam_move θ a (tmove a 1 y)
  obtain ⟨m, hm⟩ := h2 a
  obtain ⟨k, hk⟩ := hn a
  rw [nsmul_eq_mul, nsmul_eq_mul, hk] at hr hr'
  have key : seam θ (tmove a 2 y) - τ t = seam θ y - τ t + ((m - (r + r') * k : ℤ) : ℝ) * (2 * Real.pi) := by
    rw [e]
    push_cast
    linear_combination hr + hr' + hm
  show s * Real.sin (seam θ (tmove a 2 y) - τ t) = s * Real.sin (seam θ y - τ t)
  rw [key, Real.sin_add_int_mul_two_pi]

end Blind

end

end CIRISHolon.LinkTime
