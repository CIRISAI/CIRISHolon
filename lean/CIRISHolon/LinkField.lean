/-
CIRISHolon.LinkField: the walk in a field on the links. The step with a link phase, its local gauge transformation,
its conserved current, Gauss's law, and the Ward identity with the twist.

`WalkCurrent` proves the walk's own step has an exact local conservation law with a current on the links, for every
charge that commutes with the spin rule. `LinkRead` and `Paid0.unit_gauge` prove, on finite matrices, that a dress by
site phases leaves the one-walker beat's spectrum unchanged, and `Paid0.unit_gauge` records what it does not state:
the constraint the transformation generates. This file puts a field on the links of the walk's own grid `Z^3`
(`StraightLine.Site`), lets the step carry its phase, and proves what follows for every such field.

THE OBJECTS. `ψ : Site → V` is the field, `S : Spin V` the spin rule, `G` the additive group of angles. A link field
`u : Links G` puts an angle on the link from `x` to `x + e_a` for every axis `a` and site `x`. The charge is its
action `c : Charge S G`: an angle turns a value, additively in the angle and in the value, and the turn commutes with
the spin rule (`act_up`, `act_dn`). That is `WalkCurrent.Commutes`'s hypothesis, for the group the charge generates.
A word's charge is such an action: `WordCurrent.wordCharge` turns word `w` by `q w` times the angle.

THE STEP. `linkHop S c u a n`: the forward part arrives from `n` half-cells behind, turned by the angle of the `n`
links it crossed (`along`); the back part arrives from `n` ahead, turned by minus the angle of the links it crossed.
With no field on the links it is `StraightLine.hop` (`linkHop_noLinks`).

PROVED (no sorry, no new axiom, no native_decide):
  * `linkHopPerm`           the step in a link field is a bijection of the states; its inverse is the step back.
  * `linkHop_gauge`         THE LOCAL GAUGE TRANSFORMATION, one step, exact: with `ψ'(x) = g(x) · ψ(x)` on the sites
                            and `u'_a(x) = u_a(x) + g(x + e_a) - g(x)` on the links, the step of the transformed
                            field in the transformed links is the transformed step. `linkRun_gauge`: any list of
                            steps, so a frame and the beat. `onSite_gauge`: an on-site read that commutes with the
                            charge's action is covariant.
  * `linkHop_linkHop`       TWO STEPS ALONG ONE AXIS ARE ONE STEP of the two sizes together, in any field on the
                            links: the part that went forward in one and back in the other is zero by the spin
                            rule, and the angle along a string is the sum over its pieces (`along_append`).
  * `pure_gauge_is_dress`   in the links of a site function alone the walk is the free walk dressed by the site
                            phases. It has the form of `LinkRead.beat_dress`, which is on a finite index type
                            and holds the read with the travel; `LinkTurn.pure_gauge_beat` holds the read
                            built of hops on the grid. No theorem takes `LinkRead`'s matrices to the walk on the
                            grid.
  * `ward_density`, `ward_pure`, `current_gauge`: THE WARD IDENTITY, exact at every order in the link field: a
                            density the charge's action keeps (`Invariant`), and its current, are unchanged by the
                            transformation; in a pure gauge they are the free walk's.
  * `uniform_is_pure`, `ramp_period`, `uniform_walk`, `twisted`, `ramp_keeps_periodic`, `ramp_dress_period`: A
                            UNIFORM LINK ANGLE IS A TWIST. The uniform field `θ` is the pure gauge of the site
                            function `x ↦ Σ_a x_a θ_a`. That function has period `L` along `a` exactly when
                            `L θ_a = 0` in the group of angles (`ramp_period`). Its dress of the fields has period
                            `L` exactly when the angle `L θ_a` turns no value (`ramp_dress_period`): for the phase
                            that is `L θ_a` a whole number of turns (`phase_whole_turns`; for a value that is not
                            zero, only then, `phase_turns_nothing_only`), which the real angles meet away from zero
                            (`phase_period`, `phase_period_ne_zero`; for a charge of `q` units the angle is
                            `2π/(q L)`, `phase_period_charge`); on a side of two or more the angle `2π/L`
                            turns every value that is not zero (`phase_period_turns`). So on a torus of side `L` a
                            uniform angle is a gauge transformation exactly at the angles whose `L`-fold turns
                            nothing: there the ramp removes it, and at every other angle no site function whose
                            dress keeps the torus's fields removes it (`uniform_removed_only`) or takes it to
                            links whose angles turn no value (`uniform_removed_only_act`); there it is the free
                            walk on fields whose boundary is turned by `L θ` (`twisted`).
  * `twist_period`, `twist_average_zero`: THE TWIST'S PERIOD AND ITS AVERAGE. On the torus of side `L` the walks in
                            the uniform angles `θ` and `θ + θ₀`, with `L θ₀` turning no value, are conjugate by a
                            bijection of the torus's fields. So every quantity a conjugation keeps is periodic in
                            the twist, and its second difference summed over the twists of one period is zero,
                            exactly. At one twist the second difference is the twist's curvature: no identity sets
                            it to zero.
  * `pairRun_gauge`         two walkers with their reads and their contact, where each walker's charge commutes with the
                            other's spin rule and charge: the pair's walk is covariant under the transformation, for
                            every on-site map of the pair (the contact among them) that passes the pair's turns
                            (`KeepsPair`).
  * `global_gauge_translate` an on-site charge does not see the corner: the same angle at every site commutes with
                            every translation.
  * `links_needed`, `gauss_without_deposit`, `contact_covariant_iff`: WHAT A PLANTED FAULT SHOWS. The transformation
                            of the sites without the links passes through a step only if the site angles at the
                            step's two ends act alike on every forward part (`LinkJoin.links_needed_both`: on
                            every value; `LinkJoin.sites_alone_fail` is a site function for which it does not
                            pass). A step that leaves the links' field alone moves the Gauss
                            residual by exactly the current's divergence. The contact is covariant if and only if
                            its map at a shared site commutes with the two charges' actions at one common angle
                            (`KeepsPair`). The actions read the pair's total charge up to their period: at quarter
                            turns for a third, on a space with a value that is not zero, a relabelling is covariant
                            exactly when it moves the total by a multiple of four thirds
                            (`LinkJoin.relabel_covariant_quarter_iff`). The exchange of the two walkers' labels,
                            where one table of charges serves both, moves charge from one to the other, keeps
                            their sum and meets `KeepsPair` (`LinkJoin.exchange_keepsPair`). For ENCOUNTER-1's
                            rule the hypotheses are proved (`LinkMeet.encounter_gauge`), and any number of walkers
                            and their one condition are `LinkCrew`'s (`LinkCrew.crewRule_covariant_iff`).
  * `covariant_list`        every list of covariant moves is covariant: the frame as a travel and then a read, the
                            beat with its reads.
  * `density_linkHop`, `coupled_local_law`, `linkRun_local_law`, `total_linkHop`, `total_linkRun`: THE CURRENT. For
                            every density that splits over the spin rule and is kept by the charge's action, the
                            step in ANY link field obeys `WalkCurrent.local_law` with the same current
                            `WalkCurrent.current`: `ρ_after(x) - ρ_before(x) = -(J_a(x) - J_a(x - e_a))`.
  * `link_turns_what_current_counts`: A LINK TURNS EXACTLY THE PARTS THE CURRENT COUNTS. The turn of every part
                            is additive in the links (`turnFwd_add`, `turnBack_add`). Adding `θ` to the one link
                            from `y` to `y + e_a` turns by `θ` exactly the forward parts that leave `y - k e_a`,
                            `k < n`, and by `-θ` exactly the back parts that leave `y + (k + 1) e_a`, `k < n`: the
                            terms of `WalkCurrent.current` at `y`, with their signs, and no other part. The
                            step's response to that link's angle is `LinkJoin.current_is_response`, and its
                            derivative at zero is `LinkJoin.current_is_derivative`.
  * `gauss_kept`, `keepsGauss_travel`, `keepsGauss_ampere`, `keepsGauss_faraday`, `keepsGauss_read`,
    `keepsGauss_list`: GAUSS'S LAW IS KEPT. With `E` the links' own field, the residual
                            `div E (x) - ρ(x)` is unchanged at every site by a step that takes its current off the
                            links it crossed (`travel`), by any curl added to `E` (`divL_curl`), by any change of the
                            angles, and by any on-site read that keeps the density; so by every list of such moves.
  * `travel_gauge`          the step with its deposit is covariant: the deposit does not see the transformation.
  * `closed_is_neutral`     A FIELD OF FINITE REACH CLOSES ON A NEUTRAL SET: if Gauss's law holds at every site and
                            `E` vanishes outside a finite set, the total charge is zero.
  * `linkHop_map`           spectators: the step commutes with every additive map that commutes with the spin rule
                            and the charge's action. With `V` a second walker's field this is the pair's travel.
  * The hypotheses are met: `phaseCharge` (on a complex space with a complex-linear spin rule, the angle `θ` turns
                            by `exp(i θ)`) is a `Charge`, and it keeps the norm density (`invariant_phase`);
                            `WalkCurrent.twoComp` is complex-linear (`twoComp_linear`).

WHAT THIS DOES NOT GIVE. The charge here is an action that commutes with the spin rule: a label on the field's
components (`LocalStateWords`: one index block a word). It is not shown that one component's corners carry different
charges under one link field: the same phase at every site commutes with every translation, and in every field on the
links the step carries a corner's wave part by part through the same links with the same action, for a spin rule and an
action that pass numbers through (`LinkJoin.cornerWave_step`; the corner there is `Forced.corner` as `CornerHands` reads
it, a momentum a cell, `LinkJoin.cornerWave_eq_exp`) and the transformation does not see it
(`LinkJoin.gaugeField_pattern`), so every corner of one component carries that component's charge. The Ward identity
here is the covariance form. That of a static response is `LinkSea.sea_ward_response`: the second response of a filled
sea's energy, in real angles on a torus, to the change of any site function with the torus's period and to any other
link field is zero. The current's contact term is in it, the beat's own change at second order in the links' angles; the
pair's contact is not, for that sea is of one walker. In a field that changes in time, the sites with links in time, it
is `LinkTime.time_ward`, and `LinkTime.wave_for_wave` at every wave number of a torus and every frequency. The response
`K_μν(Ω, q)` of GANTT B7b is not stated, and no run of B11's gate is made here. The links' own momentum as an operator,
with the constraint the step commutes with, is
`LinkGauss`; that the constraint generates this file's transformation is `LinkJoin.gauge_is_gaussMul`, for angles that
vanish off a finite set of links, a site function that vanishes off a finite set of sites, and a charge counted in
whole numbers; at a field on the links that is on finitely many of them it is `LinkJoin.gauge_is_gaussMul_fin`, for
every angles and every site function. The links' own action (what sets the curl term and the angles' change) is not
derived here: `keepsGauss_ampere` and `keepsGauss_faraday` hold for every choice, and Gauss's law does not restrict it;
the transformation does (`LinkJoin.ampere_gauge_iff`, `LinkJoin.faraday_gauge_iff`, `LinkJoin.reset_not_covariant_at`).
No pole is found. The read's own hops on the link are `LinkTurn`, what is read on a torus across the twist is
`LinkTwist`, the ledger's scale and the flux of a region are `LinkLedger`, the kernel's own spin rule, with its ledger
in whole numbers, is `LinkKernel`, the energy of a filled sea in a field on the links, with its Ward identity, is
`LinkSea`, ENCOUNTER-1's two walkers are `LinkMeet`, and any number of walkers that meet is `LinkCrew`.

CREDIT. Link phases on a walk's steps with exact discrete gauge invariance: Arrighi, Bény and Farrelly (2020);
Cedzich, Geib, Werner and Werner (2019); Márquez-Martín, Arnault, Di Molfetta and Pérez (2018); Eon, Di Molfetta,
Magnifico and Arrighi (2023), convergent findings. A deposit that keeps Gauss's law at rounding: Villasenor and
Buneman (1992), Esirkepov (2001). The phase on a hop: Peierls (1933). The uniform angle as a twist of the boundary:
Byers and Yang (1961), Kohn (1964). What was read of each source, and which has a row of `PRIOR_ART.md`, is in
`conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/
import CIRISHolon.WalkCurrent
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic

namespace CIRISHolon.LinkField

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent

noncomputable section

/-! ## 1. Links, the charge's action, the step in a link field -/

section Step

variable {V : Type} [AddCommGroup V]

/-- A field on the links: `u a x` is the angle on the link from `x` to `x + e_a`. -/
abbrev Links (G : Type) := Axis → Site → G

/-- The charge's action: an angle turns a value, additively in the angle and in the value, and the turn commutes
    with the spin rule. -/
structure Charge (S : Spin V) (G : Type) [AddCommGroup G] where
  act : G → V → V
  act_zero : ∀ v, act 0 v = v
  act_add : ∀ g h v, act (g + h) v = act g (act h v)
  act_map_add : ∀ g v w, act g (v + w) = act g v + act g w
  act_up : ∀ g a v, act g (S.up a v) = S.up a (act g v)
  act_dn : ∀ g a v, act g (S.dn a v) = S.dn a (act g v)

variable {G : Type} [AddCommGroup G]

theorem Charge.act_neg_act {S : Spin V} (c : Charge S G) (g : G) (v : V) : c.act (-g) (c.act g v) = v := by
  rw [← c.act_add]
  have h : -g + g = 0 := by abel
  rw [h, c.act_zero]

theorem Charge.act_act_neg {S : Spin V} (c : Charge S G) (g : G) (v : V) : c.act g (c.act (-g) v) = v := by
  rw [← c.act_add]
  have h : g + -g = 0 := by abel
  rw [h, c.act_zero]

theorem Charge.act_at_zero {S : Spin V} (c : Charge S G) (g : G) : c.act g (0 : V) = 0 := by
  have h := c.act_map_add g 0 0
  rw [add_zero] at h
  exact self_eq_add_right.mp h

/-- Back along an axis and forward again. -/
theorem move_back (a : Axis) (n : ℤ) (x : Site) : move a n (move a (-n) x) = x := by
  rw [move_move]
  have h : n + -n = 0 := by ring
  rw [h, move_zero]

/-- Forward along an axis and back again. -/
theorem move_fwd (a : Axis) (n : ℤ) (x : Site) : move a (-n) (move a n x) = x := by
  rw [move_move]
  have h : -n + n = 0 := by ring
  rw [h, move_zero]

/-- Moves along two axes commute. -/
theorem move_comm (a b : Axis) (m n : ℤ) (x : Site) : move a m (move b n x) = move b n (move a m x) := by
  funext c
  simp only [move]
  split_ifs <;> ring

/-- The angle gathered along the `n` links from `x` to `x + n e_a`. -/
def along (u : Links G) (a : Axis) (n : ℕ) (x : Site) : G :=
  ∑ k ∈ Finset.range n, u a (move a (k : ℤ) x)

theorem along_zero (u : Links G) (a : Axis) (x : Site) : along u a 0 x = 0 := by
  unfold along
  exact Finset.sum_range_zero _

theorem along_succ (u : Links G) (a : Axis) (n : ℕ) (x : Site) :
    along u a (n + 1) x = along u a n x + u a (move a (n : ℤ) x) := by
  unfold along
  exact Finset.sum_range_succ _ _

/-- The angle along a string of `n + m` links is the angle along its first `n` and then along the `m` after them. -/
theorem along_append (u : Links G) (a : Axis) (n m : ℕ) (x : Site) :
    along u a (n + m) x = along u a n x + along u a m (move a (n : ℤ) x) := by
  unfold along
  rw [Finset.sum_range_add]
  congr 1
  refine Finset.sum_congr rfl fun k _ => ?_
  have e : ((k : ℤ) + (n : ℤ)) = ((n + k : ℕ) : ℤ) := by
    push_cast
    ring
  rw [move_move, e]

/-- **One step in a link field.** The forward part arrives from `n` half-cells behind, turned by the angle of the
    `n` links it crossed; the back part arrives from `n` ahead, turned by minus the angle of the links it crossed. -/
def linkHop (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) : Site → V :=
  fun x => S.up a (c.act (along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))
    + S.dn a (c.act (-(along u a n x)) (ψ (move a (n : ℤ) x)))

/-- **Two steps along one axis are one step of the two sizes together**, in any field on the links. The part that
    went forward in one step and back in the other is zero, by the spin rule, and each part that went the same way
    twice is turned by the angle of the whole string it crossed. -/
theorem linkHop_linkHop (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (m n : ℕ) (ψ : Site → V) :
    linkHop S c u a m (linkHop S c u a n ψ) = linkHop S c u a (n + m) ψ := by
  funext x
  have hF : along u a (n + m) (move a (-((n + m : ℕ) : ℤ)) x)
      = along u a m (move a (-(m : ℤ)) x) + along u a n (move a (-(n : ℤ)) (move a (-(m : ℤ)) x)) := by
    have e1 : ((n : ℤ) + -((n + m : ℕ) : ℤ)) = -(m : ℤ) := by
      push_cast
      ring
    have e2 : (-(n : ℤ) + -(m : ℤ)) = -((n + m : ℕ) : ℤ) := by
      push_cast
      ring
    rw [along_append, move_move, move_move, add_comm, e1, e2]
  have hB : along u a (n + m) x = along u a m x + along u a n (move a (m : ℤ) x) := by
    rw [Nat.add_comm, along_append]
  have e2 : (-(n : ℤ) + -(m : ℤ)) = -((n + m : ℕ) : ℤ) := by
    push_cast
    ring
  have hsF : move a (-(n : ℤ)) (move a (-(m : ℤ)) x) = move a (-((n + m : ℕ) : ℤ)) x := by
    rw [move_move, e2]
  have hsB : move a (n : ℤ) (move a (m : ℤ) x) = move a ((n + m : ℕ) : ℤ) x := by
    rw [move_move, Nat.cast_add]
  show S.up a (c.act (along u a m (move a (-(m : ℤ)) x)) (linkHop S c u a n ψ (move a (-(m : ℤ)) x)))
      + S.dn a (c.act (-(along u a m x)) (linkHop S c u a n ψ (move a (m : ℤ) x)))
    = S.up a (c.act (along u a (n + m) (move a (-((n + m : ℕ) : ℤ)) x)) (ψ (move a (-((n + m : ℕ) : ℤ)) x)))
      + S.dn a (c.act (-(along u a (n + m) x)) (ψ (move a ((n + m : ℕ) : ℤ) x)))
  have i1 : linkHop S c u a n ψ (move a (-(m : ℤ)) x)
      = S.up a (c.act (along u a n (move a (-(n : ℤ)) (move a (-(m : ℤ)) x)))
          (ψ (move a (-(n : ℤ)) (move a (-(m : ℤ)) x))))
        + S.dn a (c.act (-(along u a n (move a (-(m : ℤ)) x))) (ψ (move a (n : ℤ) (move a (-(m : ℤ)) x)))) := rfl
  have i2 : linkHop S c u a n ψ (move a (m : ℤ) x)
      = S.up a (c.act (along u a n (move a (-(n : ℤ)) (move a (m : ℤ) x)))
          (ψ (move a (-(n : ℤ)) (move a (m : ℤ) x))))
        + S.dn a (c.act (-(along u a n (move a (m : ℤ) x))) (ψ (move a (n : ℤ) (move a (m : ℤ) x)))) := rfl
  rw [i1, i2, c.act_map_add, c.act_map_add, S.up_add, S.dn_add, c.act_up, c.act_dn, c.act_up, c.act_dn,
    S.up_up, S.up_dn, S.dn_up, S.dn_dn, add_zero, zero_add, ← c.act_add, ← c.act_add, hF, hB, hsF, hsB, neg_add]

/-- The step back in the same link field. -/
def linkHopBack (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) : Site → V :=
  fun x => S.up a (c.act (-(along u a n x)) (ψ (move a (n : ℤ) x)))
    + S.dn a (c.act (along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))

theorem linkHopBack_linkHop (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) :
    linkHopBack S c u a n (linkHop S c u a n ψ) = ψ := by
  funext x
  simp only [linkHopBack, linkHop, move_back, move_fwd, c.act_map_add, c.act_up, c.act_dn, S.up_add, S.dn_add,
    S.up_up, S.dn_dn, S.up_dn, S.dn_up, c.act_neg_act, c.act_act_neg, add_zero, zero_add, S.whole]

theorem linkHop_linkHopBack (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) :
    linkHop S c u a n (linkHopBack S c u a n ψ) = ψ := by
  funext x
  simp only [linkHopBack, linkHop, move_back, move_fwd, c.act_map_add, c.act_up, c.act_dn, S.up_add, S.dn_add,
    S.up_up, S.dn_dn, S.up_dn, S.dn_up, c.act_neg_act, c.act_act_neg, add_zero, zero_add, S.whole]

/-- **The step in a link field is a bijection of the states**: its inverse is the step back. -/
def linkHopPerm (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) : Equiv.Perm (Site → V) where
  toFun := linkHop S c u a n
  invFun := linkHopBack S c u a n
  left_inv := linkHopBack_linkHop S c u a n
  right_inv := linkHop_linkHopBack S c u a n

/-- No field on the links. -/
def noLinks : Links G := fun _ _ => 0

theorem along_noLinks (a : Axis) (n : ℕ) (x : Site) : along (noLinks : Links G) a n x = 0 := by
  simp [along, noLinks]

/-- **With no field on the links the step is the walk's own.** -/
theorem linkHop_noLinks (S : Spin V) (c : Charge S G) (a : Axis) (n : ℕ) (ψ : Site → V) :
    linkHop S c noLinks a n ψ = hop S a (n : ℤ) ψ := by
  funext x
  simp only [linkHop, hop, along_noLinks, neg_zero, c.act_zero]

/-- A walk in a link field: the sub-steps of a list, run in time order. -/
def linkRun (S : Spin V) (c : Charge S G) (u : Links G) (l : List SubStep) (ψ : Site → V) : Site → V :=
  l.foldl (fun φ s => linkHop S c u s.axis s.size φ) ψ

theorem linkRun_nil (S : Spin V) (c : Charge S G) (u : Links G) (ψ : Site → V) : linkRun S c u [] ψ = ψ := rfl

theorem linkRun_cons (S : Spin V) (c : Charge S G) (u : Links G) (s : SubStep) (l : List SubStep)
    (ψ : Site → V) : linkRun S c u (s :: l) ψ = linkRun S c u l (linkHop S c u s.axis s.size ψ) := rfl

theorem linkRun_noLinks (S : Spin V) (c : Charge S G) :
    ∀ (l : List SubStep) (ψ : Site → V), linkRun S c noLinks l ψ = run S l ψ
  | [], _ => rfl
  | s :: l, ψ => by
    rw [linkRun_cons, run_cons, linkHop_noLinks, linkRun_noLinks S c l]

/-! ## 2. The local gauge transformation -/

/-- The transformation on the links: the link from `x` to `x + e_a` gains `g (x + e_a) - g x`. -/
def gaugeLinks (g : Site → G) (u : Links G) : Links G := fun a x => u a x + g (move a 1 x) - g x

/-- The transformation on the sites: the value at `x` is turned by `g x`. -/
def gaugeField {S : Spin V} (c : Charge S G) (g : Site → G) (ψ : Site → V) : Site → V :=
  fun x => c.act (g x) (ψ x)

theorem gaugeField_neg {S : Spin V} (c : Charge S G) (g : Site → G) (ψ : Site → V) :
    gaugeField c (fun x => -(g x)) (gaugeField c g ψ) = ψ := by
  funext x
  simp only [gaugeField, c.act_neg_act]

theorem gaugeField_neg' {S : Spin V} (c : Charge S G) (g : Site → G) (ψ : Site → V) :
    gaugeField c g (gaugeField c (fun x => -(g x)) ψ) = ψ := by
  funext x
  simp only [gaugeField, c.act_act_neg]

/-- The transformed angle along `n` links: the ends' site angles, and nothing of the sites between. -/
theorem along_gauge (g : Site → G) (u : Links G) (a : Axis) (x : Site) :
    ∀ n : ℕ, along (gaugeLinks g u) a n x = along u a n x + g (move a (n : ℤ) x) - g x
  | 0 => by
    rw [along_zero, along_zero, Nat.cast_zero, move_zero]
    abel
  | n + 1 => by
    have e : (1 : ℤ) + (n : ℤ) = ((n + 1 : ℕ) : ℤ) := by push_cast; ring
    have hm : move a 1 (move a (n : ℤ) x) = move a ((n + 1 : ℕ) : ℤ) x := by
      rw [move_move, e]
    rw [along_succ, along_succ, along_gauge g u a x n]
    simp only [gaugeLinks]
    rw [hm]
    abel

/-- **The local gauge transformation, one step, exact.** The step of the transformed field in the transformed
    links is the transformed step. -/
theorem linkHop_gauge (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ)
    (ψ : Site → V) :
    linkHop S c (gaugeLinks g u) a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ) := by
  funext x
  have h1 : along (gaugeLinks g u) a n (move a (-(n : ℤ)) x) + g (move a (-(n : ℤ)) x)
      = g x + along u a n (move a (-(n : ℤ)) x) := by
    rw [along_gauge, move_back]
    abel
  have h2 : -(along (gaugeLinks g u) a n x) + g (move a (n : ℤ) x) = g x + -(along u a n x) := by
    rw [along_gauge]
    abel
  simp only [linkHop, gaugeField]
  rw [← c.act_add, ← c.act_add, h1, h2, c.act_add, c.act_add, c.act_map_add, c.act_up, c.act_dn]

/-- **The local gauge transformation for any list of steps**, so for a frame and for the beat. -/
theorem linkRun_gauge (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) :
    ∀ (l : List SubStep) (ψ : Site → V),
      linkRun S c (gaugeLinks g u) l (gaugeField c g ψ) = gaugeField c g (linkRun S c u l ψ)
  | [], _ => rfl
  | s :: l, ψ => by
    rw [linkRun_cons, linkRun_cons, linkHop_gauge, linkRun_gauge S c g u l]

/-- **An on-site read that commutes with the charge's action is covariant.** -/
theorem onSite_gauge {S : Spin V} (c : Charge S G) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) (g : Site → G) (ψ : Site → V) :
    onSite R (gaugeField c g ψ) = gaugeField c g (onSite R ψ) := by
  funext x
  simp only [onSite, gaugeField, hR]

/- PLANTED FALSE (must fail): the links not transformed.
theorem linkHop_gauge_planted (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ)
    (ψ : Site → V) :
    linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ) := by
  funext x
  have h1 : along u a n (move a (-(n : ℤ)) x) + g (move a (-(n : ℤ)) x)
      = g x + along u a n (move a (-(n : ℤ)) x) := by
    abel
  have h2 : -(along u a n x) + g (move a (n : ℤ) x) = g x + -(along u a n x) := by
    abel
  simp only [linkHop, gaugeField]
  rw [← c.act_add, ← c.act_add, h1, h2, c.act_add, c.act_add, c.act_map_add, c.act_up, c.act_dn]
-/

/-- **The links are needed.** If the transformation of the sites alone passed through one step, the site angles at
    the two ends of every step would act alike on every forward part. So a site function whose angles at the two
    ends of a step act differently on a forward part is a symmetry only with its links: one quarter turn a
    half-cell is such a function (`LinkJoin.sites_alone_fail`), and four quarter turns a half-cell, whose angles
    differ and act alike, is not (`LinkJoin.sites_alone_pass_four`). A step of no half-cells has one end, and
    nothing is asked. -/
theorem links_needed (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ)
    (h : ∀ ψ : Site → V, linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ))
    (x : Site) (v : V) :
    S.up a (c.act (g (move a (-(n : ℤ)) x)) v) = S.up a (c.act (g x) v) := by
  by_cases hn : 0 < n
  swap
  · have h0 : n = 0 := by omega
    subst h0
    rw [Nat.cast_zero, neg_zero, move_zero]
  have hne : move a (n : ℤ) x ≠ move a (-(n : ℤ)) x := by
    intro hh
    have h' : (if a = a then x a + (n : ℤ) else x a) = (if a = a then x a + -(n : ℤ) else x a) := congrFun hh a
    rw [if_pos rfl, if_pos rfl] at h'
    omega
  have key := congrFun (h (fun y => if y = move a (-(n : ℤ)) x
    then c.act (-(along u a n (move a (-(n : ℤ)) x))) v else 0)) x
  have hcomm : c.act (along u a n (move a (-(n : ℤ)) x)) (c.act (g (move a (-(n : ℤ)) x))
      (c.act (-(along u a n (move a (-(n : ℤ)) x))) v)) = c.act (g (move a (-(n : ℤ)) x)) v := by
    rw [← c.act_add, ← c.act_add]
    have e : along u a n (move a (-(n : ℤ)) x) + g (move a (-(n : ℤ)) x)
        + -(along u a n (move a (-(n : ℤ)) x)) = g (move a (-(n : ℤ)) x) := by abel
    rw [e]
  simp only [linkHop, gaugeField, if_true, if_neg hne, c.act_at_zero, dn_zero, add_zero, c.act_act_neg] at key
  rw [hcomm, c.act_up] at key
  exact key

/-- A move of the walker's field in a link field is covariant when the transformation of the links and the sites
    passes through it. -/
def Covariant {S : Spin V} (c : Charge S G) (T : Links G → (Site → V) → (Site → V)) : Prop :=
  ∀ (g : Site → G) (u : Links G) (ψ : Site → V), T (gaugeLinks g u) (gaugeField c g ψ) = gaugeField c g (T u ψ)

theorem covariant_step (S : Spin V) (c : Charge S G) (a : Axis) (n : ℕ) :
    Covariant c (fun u => linkHop S c u a n) := fun g u ψ => linkHop_gauge S c g u a n ψ

theorem covariant_read {S : Spin V} (c : Charge S G) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) : Covariant c (fun _ => onSite R) :=
  fun g _ ψ => onSite_gauge c R hR g ψ

/-- **Every list of covariant moves is covariant**: a frame as a travel and then a read, a frame as a read and then
    a travel, the beat with its reads, any number of beats. -/
theorem covariant_list {S : Spin V} (c : Charge S G) :
    ∀ (l : List (Links G → (Site → V) → (Site → V))), (∀ T ∈ l, Covariant c T) →
      Covariant c (fun u ψ => l.foldl (fun φ T => T u φ) ψ)
  | [], _ => fun _ _ _ => rfl
  | T :: l, h => by
    intro g u ψ
    have hT : Covariant c T := h T (List.mem_cons_self T l)
    have hl : Covariant c (fun u ψ => l.foldl (fun φ T => T u φ) ψ) :=
      covariant_list c l (fun T' hT' => h T' (List.mem_cons_of_mem T hT'))
    show l.foldl (fun φ T => T (gaugeLinks g u) φ) (T (gaugeLinks g u) (gaugeField c g ψ))
      = gaugeField c g (l.foldl (fun φ T => T u φ) (T u ψ))
    rw [hT g u ψ]
    exact hl g u (T u ψ)

/-- The links of a site function alone: a pure gauge. -/
def pureGauge (g : Site → G) : Links G := gaugeLinks g noLinks

theorem linkRun_pureGauge (S : Spin V) (c : Charge S G) (g : Site → G) (l : List SubStep) (ψ : Site → V) :
    linkRun S c (pureGauge g) l (gaugeField c g ψ) = gaugeField c g (run S l ψ) := by
  rw [pureGauge, linkRun_gauge, linkRun_noLinks]

/-- **In a pure gauge the walk is the free walk dressed by the site phases** (the form of `LinkRead.beat_dress`,
    here for the travel on `Z^3`). -/
theorem pure_gauge_is_dress (S : Spin V) (c : Charge S G) (g : Site → G) (l : List SubStep) (ψ : Site → V) :
    linkRun S c (pureGauge g) l ψ = gaugeField c g (run S l (gaugeField c (fun x => -(g x)) ψ)) := by
  have h := linkRun_pureGauge S c g l (gaugeField c (fun x => -(g x)) ψ)
  rw [gaugeField_neg'] at h
  exact h

/-- **An on-site charge does not see the corner.** The same angle at every site acts on a translate of a field as
    on the field: it commutes with every translation, so it acts alike on every translation eigenspace. The corners
    of a zone are told apart by their translation eigenvalues alone. That every corner of one component carries
    that component's charge in every field on the links is `LinkJoin.cornerWave_step`. -/
theorem global_gauge_translate {S : Spin V} (c : Charge S G) (g : G) (a : Axis) (n : ℤ) (ψ : Site → V) (x : Site) :
    gaugeField c (fun _ => g) (fun y => ψ (move a n y)) x = gaugeField c (fun _ => g) ψ (move a n x) := rfl

/-- **Spectators.** The step commutes with every additive map that commutes with the spin rule and with the
    charge's action. -/
theorem linkHop_map (S : Spin V) (c : Charge S G) (T : V → V) (hadd : ∀ v w, T (v + w) = T v + T w)
    (hup : ∀ a v, T (S.up a v) = S.up a (T v)) (hdn : ∀ a v, T (S.dn a v) = S.dn a (T v))
    (hact : ∀ g v, T (c.act g v) = c.act g (T v)) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) :
    linkHop S c u a n (fun x => T (ψ x)) = fun x => T (linkHop S c u a n ψ x) := by
  funext x
  simp only [linkHop]
  rw [hadd, hup, hdn, hact, hact]

/-! ### Two walkers and their contact -/

/-- The transformation of a pair's amplitude: each walker's site angle, by its own charge's action. -/
def pairGauge {S₁ S₂ : Spin V} (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (g : Site → G) (Ψ : Site → Site → V) :
    Site → Site → V := fun x₁ x₂ => c₁.act (g x₁) (c₂.act (g x₂) (Ψ x₁ x₂))

/-- The first walker's step in the link field; the second walker stays. -/
def pairLinkHop1 (S₁ : Spin V) (c₁ : Charge S₁ G) (u : Links G) (a : Axis) (n : ℕ) (Ψ : Site → Site → V) :
    Site → Site → V := fun x₁ x₂ => linkHop S₁ c₁ u a n (fun y => Ψ y x₂) x₁

/-- The second walker's step in the same link field; the first walker stays. -/
def pairLinkHop2 (S₂ : Spin V) (c₂ : Charge S₂ G) (u : Links G) (a : Axis) (n : ℕ) (Ψ : Site → Site → V) :
    Site → Site → V := fun x₁ x₂ => linkHop S₂ c₂ u a n (Ψ x₁) x₂

/-- A map of the pair's value at each pair of sites: the reads, and the contact where the two meet. -/
def pairOnSite (K : Site → Site → V → V) (Ψ : Site → Site → V) : Site → Site → V :=
  fun x₁ x₂ => K x₁ x₂ (Ψ x₁ x₂)

/-- The contact: a map `K₀` of the pair's value where the two share a site, nothing elsewhere. -/
def contactMap (K₀ : V → V) : Site → Site → V → V := fun x₁ x₂ v => if x₁ = x₂ then K₀ v else v

theorem pairLinkHop1_gauge (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G)
    (hup : ∀ g a v, c₂.act g (S₁.up a v) = S₁.up a (c₂.act g v))
    (hdn : ∀ g a v, c₂.act g (S₁.dn a v) = S₁.dn a (c₂.act g v))
    (hcomm : ∀ g h v, c₂.act g (c₁.act h v) = c₁.act h (c₂.act g v))
    (g : Site → G) (u : Links G) (a : Axis) (n : ℕ) (Ψ : Site → Site → V) :
    pairLinkHop1 S₁ c₁ (gaugeLinks g u) a n (pairGauge c₁ c₂ g Ψ)
      = pairGauge c₁ c₂ g (pairLinkHop1 S₁ c₁ u a n Ψ) := by
  funext x₁ x₂
  have h1 := congrFun (linkHop_gauge S₁ c₁ g u a n (fun y => c₂.act (g x₂) (Ψ y x₂))) x₁
  have h2 := congrFun (linkHop_map S₁ c₁ (c₂.act (g x₂)) (c₂.act_map_add (g x₂)) (hup (g x₂)) (hdn (g x₂))
    (fun h v => hcomm (g x₂) h v) u a n (fun y => Ψ y x₂)) x₁
  show linkHop S₁ c₁ (gaugeLinks g u) a n (gaugeField c₁ g (fun y => c₂.act (g x₂) (Ψ y x₂))) x₁
    = c₁.act (g x₁) (c₂.act (g x₂) (linkHop S₁ c₁ u a n (fun y => Ψ y x₂) x₁))
  rw [h1]
  show c₁.act (g x₁) (linkHop S₁ c₁ u a n (fun y => c₂.act (g x₂) (Ψ y x₂)) x₁) = _
  rw [h2]

theorem pairLinkHop2_gauge (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G)
    (hup : ∀ g a v, c₁.act g (S₂.up a v) = S₂.up a (c₁.act g v))
    (hdn : ∀ g a v, c₁.act g (S₂.dn a v) = S₂.dn a (c₁.act g v))
    (hcomm : ∀ g h v, c₂.act g (c₁.act h v) = c₁.act h (c₂.act g v))
    (g : Site → G) (u : Links G) (a : Axis) (n : ℕ) (Ψ : Site → Site → V) :
    pairLinkHop2 S₂ c₂ (gaugeLinks g u) a n (pairGauge c₁ c₂ g Ψ)
      = pairGauge c₁ c₂ g (pairLinkHop2 S₂ c₂ u a n Ψ) := by
  funext x₁ x₂
  have h1 := congrFun (linkHop_map S₂ c₂ (c₁.act (g x₁)) (c₁.act_map_add (g x₁)) (hup (g x₁)) (hdn (g x₁))
    (fun h v => (hcomm h (g x₁) v).symm) (gaugeLinks g u) a n (gaugeField c₂ g (Ψ x₁))) x₂
  have h2 := congrFun (linkHop_gauge S₂ c₂ g u a n (Ψ x₁)) x₂
  show linkHop S₂ c₂ (gaugeLinks g u) a n (fun y => c₁.act (g x₁) (gaugeField c₂ g (Ψ x₁) y)) x₂
    = c₁.act (g x₁) (c₂.act (g x₂) (linkHop S₂ c₂ u a n (Ψ x₁) x₂))
  rw [h1, h2]
  rfl

/-- A map of the pair's value passes the pair's turns: at two different sites it commutes with the two actions at any
    two angles; where the two share a site it commutes with the two actions at one common angle. That is the pair's
    total charge as the actions read it: at quarter turns for a third, on a space with a value that is not zero, a
    relabelling is of this kind exactly when it moves the total by a multiple of four thirds
    (`LinkJoin.relabel_keepsPair_quarter_iff`). The exchange of the two walkers' labels, where one table of charges
    serves both, moves charge from one walker to the other, keeps their sum and is of this kind
    (`LinkJoin.exchange_keepsPair`). -/
def KeepsPair {S₁ S₂ : Spin V} (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V) : Prop :=
  ∀ (x₁ x₂ : Site) (g₁ g₂ : G), (x₁ = x₂ → g₁ = g₂) →
    ∀ v, K x₁ x₂ (c₁.act g₁ (c₂.act g₂ v)) = c₁.act g₁ (c₂.act g₂ (K x₁ x₂ v))

theorem pairOnSite_gauge {S₁ S₂ : Spin V} (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V)
    (hK : KeepsPair c₁ c₂ K) (g : Site → G) (Ψ : Site → Site → V) :
    pairOnSite K (pairGauge c₁ c₂ g Ψ) = pairGauge c₁ c₂ g (pairOnSite K Ψ) := by
  funext x₁ x₂
  exact hK x₁ x₂ (g x₁) (g x₂) (fun h => by rw [h]) (Ψ x₁ x₂)

/-- The contact passes the pair's turns exactly when its map at a shared site commutes with the two actions at one
    common angle: with the pair's total turn. -/
theorem contact_keepsPair_iff {S₁ S₂ : Spin V} (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K₀ : V → V) :
    KeepsPair c₁ c₂ (contactMap K₀) ↔ ∀ g v, K₀ (c₁.act g (c₂.act g v)) = c₁.act g (c₂.act g (K₀ v)) := by
  have e : ∀ (x : Site) (w : V), contactMap K₀ x x w = K₀ w := fun x w => if_pos rfl
  constructor
  · intro h g v
    have h' := h (fun _ => 0) (fun _ => 0) g g (fun _ => rfl) v
    rw [e, e] at h'
    exact h'
  · intro h x₁ x₂ g₁ g₂ hg v
    by_cases hx : x₁ = x₂
    · have e' : ∀ w : V, contactMap K₀ x₁ x₂ w = K₀ w := fun w => if_pos hx
      rw [e', e', hg hx]
      exact h g₂ v
    · have e' : ∀ w : V, contactMap K₀ x₁ x₂ w = w := fun w => if_neg hx
      rw [e', e']

/-- **The contact is covariant exactly when its map commutes with the pair's total turn.** The transformation passes
    through the contact, for every choice of site angles and every amplitude, if and only if the contact's map at a
    shared site commutes with the two charges' actions at one common angle. A contact whose map does not commute with
    them is not covariant. The actions read the total charge up to their period: on a space with a value that is not
    zero, at the phase with real angles a relabelling is covariant exactly when it keeps the sum of the two charges
    (`LinkJoin.relabel_keepsPair_phase`); at quarter turns for a third it is covariant exactly when it moves the sum
    by a multiple of four thirds (`LinkJoin.relabel_covariant_quarter_iff`), and the contact that moves four thirds is
    covariant (`LinkJoin.fourSwap_keepsPair`) and does not keep the total (`LinkJoin.fourSwap_not_keepsTotal`). -/
theorem contact_covariant_iff {S₁ S₂ : Spin V} (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K₀ : V → V) :
    (∀ (g : Site → G) (Ψ : Site → Site → V),
        pairOnSite (contactMap K₀) (pairGauge c₁ c₂ g Ψ) = pairGauge c₁ c₂ g (pairOnSite (contactMap K₀) Ψ))
      ↔ ∀ g v, K₀ (c₁.act g (c₂.act g v)) = c₁.act g (c₂.act g (K₀ v)) := by
  have e : ∀ (x : Site) (w : V), contactMap K₀ x x w = K₀ w := fun x w => if_pos rfl
  constructor
  · intro h g v
    have h' := congrFun (congrFun (h (fun _ => g) (fun _ _ => v)) (fun _ => 0)) (fun _ => 0)
    have h'' : contactMap K₀ (fun _ => 0) (fun _ => 0) (c₁.act g (c₂.act g v))
        = c₁.act g (c₂.act g (contactMap K₀ (fun _ => 0) (fun _ => 0) v)) := h'
    rw [e, e] at h''
    exact h''
  · intro h g Ψ
    exact pairOnSite_gauge c₁ c₂ (contactMap K₀) ((contact_keepsPair_iff c₁ c₂ K₀).mpr h) g Ψ

/-- One step of a pair: the first walker's step, the second's, then the on-site maps (the reads and the contact). -/
def pairStep (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V) (u : Links G)
    (s : SubStep) (Ψ : Site → Site → V) : Site → Site → V :=
  pairOnSite K (pairLinkHop2 S₂ c₂ u s.axis s.size (pairLinkHop1 S₁ c₁ u s.axis s.size Ψ))

/-- A pair's walk in a link field: the steps of a list, in time order. -/
def pairRun (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V) (u : Links G)
    (l : List SubStep) (Ψ : Site → Site → V) : Site → Site → V :=
  l.foldl (fun Φ s => pairStep S₁ S₂ c₁ c₂ K u s Φ) Ψ

/-- **The local gauge transformation of a pair with its contact**, for any list of steps, so for the beat. Each
    walker's spin rule and charge commute with the other's charge, and the on-site maps (the reads, the contact) pass
    the pair's turns (`KeepsPair`). Then the pair's walk of the transformed amplitude in the transformed links is the
    transformed walk. -/
theorem pairRun_gauge (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G) (K : Site → Site → V → V)
    (hup₁ : ∀ g a v, c₂.act g (S₁.up a v) = S₁.up a (c₂.act g v))
    (hdn₁ : ∀ g a v, c₂.act g (S₁.dn a v) = S₁.dn a (c₂.act g v))
    (hup₂ : ∀ g a v, c₁.act g (S₂.up a v) = S₂.up a (c₁.act g v))
    (hdn₂ : ∀ g a v, c₁.act g (S₂.dn a v) = S₂.dn a (c₁.act g v))
    (hcomm : ∀ g h v, c₂.act g (c₁.act h v) = c₁.act h (c₂.act g v))
    (hK : KeepsPair c₁ c₂ K) (g : Site → G) (u : Links G) :
    ∀ (l : List SubStep) (Ψ : Site → Site → V),
      pairRun S₁ S₂ c₁ c₂ K (gaugeLinks g u) l (pairGauge c₁ c₂ g Ψ)
        = pairGauge c₁ c₂ g (pairRun S₁ S₂ c₁ c₂ K u l Ψ)
  | [], _ => rfl
  | s :: l, Ψ => by
    have hs : pairStep S₁ S₂ c₁ c₂ K (gaugeLinks g u) s (pairGauge c₁ c₂ g Ψ)
        = pairGauge c₁ c₂ g (pairStep S₁ S₂ c₁ c₂ K u s Ψ) := by
      unfold pairStep
      rw [pairLinkHop1_gauge S₁ S₂ c₁ c₂ hup₁ hdn₁ hcomm, pairLinkHop2_gauge S₁ S₂ c₁ c₂ hup₂ hdn₂ hcomm,
        pairOnSite_gauge c₁ c₂ K hK]
    show pairRun S₁ S₂ c₁ c₂ K (gaugeLinks g u) l (pairStep S₁ S₂ c₁ c₂ K (gaugeLinks g u) s (pairGauge c₁ c₂ g Ψ))
      = pairGauge c₁ c₂ g (pairRun S₁ S₂ c₁ c₂ K u l (pairStep S₁ S₂ c₁ c₂ K u s Ψ))
    rw [hs, pairRun_gauge S₁ S₂ c₁ c₂ K hup₁ hdn₁ hup₂ hdn₂ hcomm hK g u l]

/-! ## 3. A uniform link angle is a twist -/

/-- The site function that grows by `θ a` for each half-cell along `a`. -/
def ramp (θ : Axis → G) (x : Site) : G := ∑ b : Axis, x b • θ b

theorem ramp_move (θ : Axis → G) (a : Axis) (n : ℤ) (x : Site) :
    ramp θ (move a n x) = ramp θ x + n • θ a := by
  have h : ∀ b : Axis, move a n x b • θ b = x b • θ b + (if b = a then n • θ a else 0) := by
    intro b
    by_cases hb : b = a
    · have e : move a n x b = x b + n := by
        show (if b = a then x b + n else x b) = x b + n
        rw [if_pos hb]
      rw [if_pos hb, e, add_zsmul, hb]
    · have e : move a n x b = x b := by
        show (if b = a then x b + n else x b) = x b
        rw [if_neg hb]
      rw [if_neg hb, e, add_zero]
  unfold ramp
  simp only [h]
  rw [Finset.sum_add_distrib, Finset.sum_ite_eq' Finset.univ a (fun _ => n • θ a)]
  simp only [Finset.mem_univ, if_true]

/-- A uniform field on the links: the angle `θ a` on every link along `a`. -/
def uniform (θ : Axis → G) : Links G := fun a _ => θ a

/-- **A uniform link angle is the pure gauge of the ramp.** -/
theorem uniform_is_pure (θ : Axis → G) : uniform θ = pureGauge (ramp θ) := by
  funext a x
  simp only [uniform, pureGauge, gaugeLinks, noLinks, ramp_move, one_zsmul]
  abel

/-- **The ramp has period `L` along `a` exactly when `L θ_a = 0`.** -/
theorem ramp_period (θ : Axis → G) (a : Axis) (L : ℤ) (x : Site) :
    ramp θ (move a L x) = ramp θ x ↔ L • θ a = 0 := by
  rw [ramp_move]
  constructor
  · intro h
    have h' : ramp θ x + L • θ a = ramp θ x + 0 := by rw [add_zero]; exact h
    exact add_left_cancel h'
  · intro h
    rw [h, add_zero]

/- PLANTED FALSE (must fail): the period claimed at every angle.
theorem ramp_period_planted (θ : Axis → G) (a : Axis) (L : ℤ) (x : Site) :
    ramp θ (move a L x) = ramp θ x := by
  rw [ramp_move, add_zero]
-/

/-- **The walk in a uniform link angle is the free walk dressed by the ramp.** -/
theorem uniform_walk (S : Spin V) (c : Charge S G) (θ : Axis → G) (l : List SubStep) (ψ : Site → V) :
    linkRun S c (uniform θ) l ψ
      = gaugeField c (ramp θ) (run S l (gaugeField c (fun x => -(ramp θ x)) ψ)) := by
  rw [uniform_is_pure]
  exact pure_gauge_is_dress S c (ramp θ) l ψ

/-- **The dressed field of a periodic field has its boundary turned by `L θ`.** If `ψ` has period `L` along `a`,
    the field the free walk carries in `uniform_walk` returns after `L` turned by `-(L θ_a)`. -/
theorem twisted {S : Spin V} (c : Charge S G) (θ : Axis → G) (a : Axis) (L : ℤ) (ψ : Site → V)
    (hψ : ∀ x, ψ (move a L x) = ψ x) (x : Site) :
    gaugeField c (fun y => -(ramp θ y)) ψ (move a L x)
      = c.act (-(L • θ a)) (gaugeField c (fun y => -(ramp θ y)) ψ x) := by
  show c.act (-(ramp θ (move a L x))) (ψ (move a L x)) = c.act (-(L • θ a)) (c.act (-(ramp θ x)) (ψ x))
  rw [hψ, ramp_move, ← c.act_add]
  have e : -(ramp θ x + L • θ a) = -(L • θ a) + -(ramp θ x) := by abel
  rw [e]

/-- **At the angles whose `L`-fold turns no value the dress keeps the period**: there the uniform field is a gauge
    transformation of the torus of side `L`. The hypothesis is on the charge's action and not on the group of
    angles: the real angles and the whole numbers of quarter turns have no `θ ≠ 0` with `L θ = 0`, and both have
    angles whose `L`-fold turns nothing (`phase_period`, `LinkKernel.quarter_turns_nothing`). -/
theorem ramp_keeps_periodic {S : Spin V} (c : Charge S G) (θ : Axis → G) (L : ℤ)
    (hθ : ∀ a v, c.act (L • θ a) v = v)
    (ψ : Site → V) (hψ : ∀ a x, ψ (move a L x) = ψ x) (a : Axis) (x : Site) :
    gaugeField c (ramp θ) ψ (move a L x) = gaugeField c (ramp θ) ψ x := by
  show c.act (ramp θ (move a L x)) (ψ (move a L x)) = c.act (ramp θ x) (ψ x)
  rw [hψ, ramp_move, c.act_add, hθ]

/-! ### The torus of side `L`, and the period of the twist -/

/-- A field of the torus of side `L`: period `L` along every axis. -/
def OnTorus (L : ℤ) (ψ : Site → V) : Prop := ∀ a x, ψ (move a L x) = ψ x

/-- **The ramp's dress keeps the torus's fields exactly when `L θ` turns no value.** Both directions, on fields. -/
theorem ramp_dress_period {S : Spin V} (c : Charge S G) (θ : Axis → G) (L : ℤ) :
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c (ramp θ) ψ)) ↔ ∀ a v, c.act (L • θ a) v = v := by
  constructor
  · intro h a v
    have h1 : c.act (ramp θ (move a L (fun _ => 0))) v = c.act (ramp θ (fun _ => 0)) v :=
      h (fun _ => v) (fun _ _ => rfl) a (fun _ => 0)
    rw [ramp_move, c.act_add] at h1
    have h2 := congrArg (c.act (-(ramp θ (fun _ => 0)))) h1
    rwa [c.act_neg_act, c.act_neg_act] at h2
  · intro h ψ hψ a x
    exact ramp_keeps_periodic c θ L h ψ hψ a x

/- PLANTED FALSE (must fail): the dress's period claimed at every angle.
theorem ramp_dress_period_planted {S : Spin V} (c : Charge S G) (θ : Axis → G) (L : ℤ) (ψ : Site → V)
    (hψ : OnTorus L ψ) : OnTorus L (gaugeField c (ramp θ) ψ) := by
  intro a x
  show c.act (ramp θ (move a L x)) (ψ (move a L x)) = c.act (ramp θ x) (ψ x)
  rw [hψ, ramp_move, c.act_add]
-/

omit [AddCommGroup V] in
/-- A site function that takes a uniform link off falls by the link's angle at every step along the axis. -/
theorem removes_uniform_ramp (θ : Axis → G) (g : Site → G) (hoff : gaugeLinks g (uniform θ) = noLinks)
    (a : Axis) (x : Site) (j : ℤ) : g (move a j x) + j • θ a = g x := by
  have h1 : ∀ y : Site, g (move a 1 y) + θ a = g y := by
    intro y
    have h := congrFun (congrFun hoff a) y
    have h' : θ a + g (move a 1 y) - g y = 0 := h
    have e : g (move a 1 y) + θ a = (θ a + g (move a 1 y) - g y) + g y := by abel
    rw [e, h', zero_add]
  induction j using Int.induction_on with
  | hz => rw [move_zero, zero_smul, add_zero]
  | hp i ih =>
    have e : move a ((i : ℤ) + 1) x = move a 1 (move a (i : ℤ) x) := by
      rw [move_move, add_comm]
    rw [e, add_smul, one_smul, ← ih]
    have := h1 (move a (i : ℤ) x)
    rw [← this]
    abel
  | hn i ih =>
    have e : move a (-(i : ℤ)) x = move a 1 (move a (-(i : ℤ) - 1) x) := by
      rw [move_move]
      exact congrArg (fun k => move a k x) (by ring)
    have := h1 (move a (-(i : ℤ) - 1) x)
    rw [← e] at this
    rw [sub_smul, one_smul, ← ih, ← this]
    abel

/-- **Only then, for every site function.** If a site function takes the uniform link `θ` off every link, and its
    dress keeps the torus's fields the torus's, then `L θ` turns no value. So at every other angle no site phase of
    the torus removes the uniform link: with `ramp_dress_period` and `uniform_is_pure`, a uniform link is a gauge
    transformation of the torus of side `L` exactly when its `L`-fold turns no value. -/
theorem uniform_removed_only {S : Spin V} (c : Charge S G) (θ : Axis → G) (L : ℤ) (g : Site → G)
    (hoff : gaugeLinks g (uniform θ) = noLinks)
    (hper : ∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c g ψ)) (a : Axis) (v : V) :
    c.act (L • θ a) v = v := by
  have h1 : c.act (g (move a L (fun _ => 0))) (c.act (L • θ a) v) = c.act (g (fun _ => 0)) (c.act (L • θ a) v) :=
    hper (fun _ => c.act (L • θ a) v) (fun _ _ => rfl) a (fun _ => 0)
  rw [← c.act_add, removes_uniform_ramp θ g hoff a (fun _ => 0) L] at h1
  have h2 := congrArg (c.act (-(g (fun _ => 0)))) h1
  rw [c.act_neg_act, c.act_neg_act] at h2
  exact h2.symm

/-- A site function that leaves on every link of a uniform angle an angle that turns no value: along the axis its
    own turn with the link's falls back to its turn at the start. `removes_uniform_ramp` is the case in which the
    angles left are zero. -/
theorem removes_uniform_ramp_act {S : Spin V} (c : Charge S G) (θ : Axis → G) (g : Site → G)
    (hoff : ∀ a x v, c.act (gaugeLinks g (uniform θ) a x) v = v) (a : Axis) (j : ℤ) :
    ∀ (x : Site) (v : V), c.act (g (move a j x) + j • θ a) v = c.act (g x) v := by
  have h1 : ∀ (y : Site) (v : V), c.act (g (move a 1 y) + θ a) v = c.act (g y) v := by
    intro y v
    have e : g (move a 1 y) + θ a = gaugeLinks g (uniform θ) a y + g y := by
      show _ = (θ a + g (move a 1 y) - g y) + g y
      abel
    rw [e, c.act_add, hoff]
  induction j using Int.induction_on with
  | hz =>
    intro x v
    rw [move_zero, zero_smul, add_zero]
  | hp i ih =>
    intro x v
    have e : g (move a ((i : ℤ) + 1) x) + ((i : ℤ) + 1) • θ a
        = (g (move a 1 (move a (i : ℤ) x)) + θ a) + (i : ℤ) • θ a := by
      rw [move_move, add_comm (1 : ℤ) (i : ℤ), add_smul, one_smul]
      abel
    rw [e, c.act_add, h1, ← c.act_add]
    exact ih x v
  | hn i ih =>
    intro x v
    have e1 : move a 1 (move a (-(i : ℤ) - 1) x) = move a (-(i : ℤ)) x := by
      rw [move_move]
      exact congrArg (fun k => move a k x) (by ring)
    have h2 := h1 (move a (-(i : ℤ) - 1) x) (c.act ((-(i : ℤ) - 1) • θ a) v)
    rw [e1, ← c.act_add, ← c.act_add] at h2
    have e2 : g (move a (-(i : ℤ)) x) + θ a + (-(i : ℤ) - 1) • θ a
        = g (move a (-(i : ℤ)) x) + (-(i : ℤ)) • θ a := by
      rw [sub_smul, one_smul]
      abel
    rw [e2] at h2
    rw [← h2]
    exact ih x v

/-- **Only then, for every site function that leaves on the links angles that turn no value.** If a site function
    takes the uniform link `θ` to links whose angles turn no value, and its dress keeps the torus's fields the
    torus's, then `L θ` turns no value. `uniform_removed_only` is the case in which the angles left are zero; a
    site function that leaves a whole turn on every link is covered here and not there. -/
theorem uniform_removed_only_act {S : Spin V} (c : Charge S G) (θ : Axis → G) (L : ℤ) (g : Site → G)
    (hoff : ∀ a x v, c.act (gaugeLinks g (uniform θ) a x) v = v)
    (hper : ∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c g ψ)) (a : Axis) (v : V) :
    c.act (L • θ a) v = v := by
  have h1 : c.act (g (move a L (fun _ => 0))) (c.act (L • θ a) v)
      = c.act (g (fun _ => 0)) (c.act (L • θ a) v) :=
    hper (fun _ => c.act (L • θ a) v) (fun _ _ => rfl) a (fun _ => 0)
  rw [← c.act_add, removes_uniform_ramp_act c θ g hoff a L (fun _ => 0) v] at h1
  have h2 := congrArg (c.act (-(g (fun _ => 0)))) h1
  rw [c.act_neg_act, c.act_neg_act] at h2
  exact h2.symm

/- PLANTED FALSE (must fail): the "only" claimed with nothing asked of the dress on the torus's fields.
theorem uniform_removed_only_planted {S : Spin V} (c : Charge S G) (θ : Axis → G) (L : ℤ) (g : Site → G)
    (hoff : ∀ a x v, c.act (gaugeLinks g (uniform θ) a x) v = v) (a : Axis) (v : V) :
    c.act (L • θ a) v = v := by
  exact removes_uniform_ramp_act c θ g hoff a L (fun _ => 0) v
-/

theorem along_uniform (θ : Axis → G) (a : Axis) (n : ℕ) (x : Site) : along (uniform θ) a n x = n • θ a := by
  unfold along
  simp only [uniform]
  rw [Finset.sum_const, Finset.card_range]

/-- The step in a uniform link angle commutes with every translation. -/
theorem linkHop_uniform_translate (S : Spin V) (c : Charge S G) (θ : Axis → G) (a : Axis) (n : ℕ)
    (ψ : Site → V) (b : Axis) (m : ℤ) (x : Site) :
    linkHop S c (uniform θ) a n (fun y => ψ (move b m y)) x = linkHop S c (uniform θ) a n ψ (move b m x) := by
  simp only [linkHop, along_uniform]
  rw [move_comm b a m (-(n : ℤ)) x, move_comm b a m (n : ℤ) x]

/-- The step in a uniform link angle takes a field of the torus to a field of the torus. -/
theorem onTorus_linkHop (S : Spin V) (c : Charge S G) (θ : Axis → G) (L : ℤ) (a : Axis) (n : ℕ) (ψ : Site → V)
    (hψ : OnTorus L ψ) : OnTorus L (linkHop S c (uniform θ) a n ψ) := by
  intro b x
  rw [← linkHop_uniform_translate]
  have h : (fun y => ψ (move b L y)) = ψ := funext fun y => hψ b y
  rw [h]

theorem onTorus_linkRun (S : Spin V) (c : Charge S G) (θ : Axis → G) (L : ℤ) :
    ∀ (l : List SubStep) (ψ : Site → V), OnTorus L ψ → OnTorus L (linkRun S c (uniform θ) l ψ)
  | [], _, h => h
  | s :: l, ψ, h => by
    rw [linkRun_cons]
    exact onTorus_linkRun S c θ L l _ (onTorus_linkHop S c θ L s.axis s.size ψ h)

/-- A uniform angle `θ + θ₀` is the uniform angle `θ` transformed by the ramp of `θ₀`. -/
theorem uniform_add (θ θ₀ : Axis → G) :
    uniform (fun a => θ a + θ₀ a) = gaugeLinks (ramp θ₀) (uniform θ) := by
  funext a x
  simp only [uniform, gaugeLinks, ramp_move, one_zsmul]
  abel

/-- The walk in the uniform angle `θ + θ₀` is the walk in `θ` dressed by the ramp of `θ₀`. -/
theorem uniform_shift (S : Spin V) (c : Charge S G) (θ θ₀ : Axis → G) (l : List SubStep) (ψ : Site → V) :
    linkRun S c (uniform fun a => θ a + θ₀ a) l (gaugeField c (ramp θ₀) ψ)
      = gaugeField c (ramp θ₀) (linkRun S c (uniform θ) l ψ) := by
  rw [uniform_add, linkRun_gauge]

/-- **The twist has the periods `θ₀` whose `L`-fold turns no value.** On the torus of side `L`, for every such `θ₀`,
    the dress by the ramp of `θ₀` is a bijection of the torus's fields, and it carries the walk in the uniform angle
    `θ` to the walk in `θ + θ₀`. So the two walks on the torus are conjugate, and everything a conjugation leaves
    unchanged has the period `θ₀` in the twist (`LinkTwist`). For the phase, the angles with `L θ₀` a whole number
    of turns meet the hypothesis; for quarter turns, those with `L θ₀` a multiple of four, and no others
    (`LinkKernel.quarter_turns_nothing_only`). -/
theorem twist_period (S : Spin V) (c : Charge S G) (L : ℤ) (θ θ₀ : Axis → G)
    (hθ₀ : ∀ a v, c.act (L • θ₀ a) v = v) (l : List SubStep) :
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c (ramp θ₀) ψ)) ∧
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (gaugeField c (fun x => -(ramp θ₀ x)) ψ)) ∧
    (∀ ψ : Site → V, gaugeField c (fun x => -(ramp θ₀ x)) (gaugeField c (ramp θ₀) ψ) = ψ) ∧
    (∀ ψ : Site → V, gaugeField c (ramp θ₀) (gaugeField c (fun x => -(ramp θ₀ x)) ψ) = ψ) ∧
    (∀ ψ : Site → V, OnTorus L ψ → OnTorus L (linkRun S c (uniform θ) l ψ)) ∧
    (∀ ψ : Site → V, linkRun S c (uniform fun a => θ a + θ₀ a) l (gaugeField c (ramp θ₀) ψ)
        = gaugeField c (ramp θ₀) (linkRun S c (uniform θ) l ψ)) := by
  refine ⟨fun ψ hψ a x => ramp_keeps_periodic c θ₀ L hθ₀ ψ hψ a x, ?_, gaugeField_neg c (ramp θ₀),
    gaugeField_neg' c (ramp θ₀), fun ψ hψ => onTorus_linkRun S c θ L l ψ hψ, uniform_shift S c θ θ₀ l⟩
  intro ψ hψ a x
  have hneg : c.act (-(L • θ₀ a)) (ψ x) = ψ x := by
    have e := c.act_neg_act (L • θ₀ a) (ψ x)
    rwa [hθ₀ a (ψ x)] at e
  show c.act (-(ramp θ₀ (move a L x))) (ψ (move a L x)) = c.act (-(ramp θ₀ x)) (ψ x)
  rw [hψ, ramp_move, neg_add, c.act_add, hneg]

/-- **The twist average of a second difference is zero**, exactly, for everything periodic in the twist. With `F j`
    a quantity of the walk at the uniform angle `θ + j δ`, `N δ = θ₀` and `L θ₀` turning no value (`twist_period`),
    the second difference in the twist summed over the `N` twists of one period vanishes. At one twist the second
    difference is the twist's curvature, and no identity sets it to zero. -/
theorem twist_average_zero {M : Type} [AddCommGroup M] (F : ℤ → M) (N : ℕ) (hF : ∀ j, F (j + N) = F j) :
    ∑ j ∈ Finset.range N, ((F ((j : ℤ) + 1) - F j) - (F j - F ((j : ℤ) - 1))) = 0 := by
  have h1 : ∑ j ∈ Finset.range N, (F ((j : ℤ) + 1) - F j) = F N - F 0 := by
    have h := Finset.sum_range_sub (fun j : ℕ => F (j : ℤ)) N
    simp only [Nat.cast_add, Nat.cast_one, Nat.cast_zero] at h
    exact h
  have h2 : ∑ j ∈ Finset.range N, (F (j : ℤ) - F ((j : ℤ) - 1)) = F ((N : ℤ) - 1) - F (-1) := by
    have h := Finset.sum_range_sub (fun j : ℕ => F ((j : ℤ) - 1)) N
    simp only [Nat.cast_add, Nat.cast_one, Nat.cast_zero, add_sub_cancel_right, zero_sub] at h
    exact h
  have e1 : F (N : ℤ) = F 0 := by
    have h := hF 0
    rwa [zero_add] at h
  have e2 : F ((N : ℤ) - 1) = F (-1) := by
    have h := hF (-1)
    have i : (-1 : ℤ) + (N : ℤ) = (N : ℤ) - 1 := by ring
    rwa [i] at h
  rw [Finset.sum_sub_distrib, h1, h2, e1, e2]
  abel

end Step

/-! ## 4. The current: the same in every link field -/

section Current

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {M : Type} [AddCommGroup M]

/-- A density is kept by the charge's action. -/
def Invariant {S : Spin V} (c : Charge S G) (f : V → M) : Prop := ∀ g v, f (c.act g v) = f v

/-- **The density after a step does not see the links.** -/
theorem density_linkHop (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    f (linkHop S c u a n ψ x) = f (hop S a (n : ℤ) ψ x) := by
  have e1 : f (S.up a (c.act (along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x))))
      = f (S.up a (ψ (move a (-(n : ℤ)) x))) := by
    rw [← c.act_up]
    exact hc _ _
  have e2 : f (S.dn a (c.act (-(along u a n x)) (ψ (move a (n : ℤ) x))))
      = f (S.dn a (ψ (move a (n : ℤ) x))) := by
    rw [← c.act_dn]
    exact hc _ _
  calc f (linkHop S c u a n ψ x)
      = f (S.up a (c.act (along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x))))
        + f (S.dn a (c.act (-(along u a n x)) (ψ (move a (n : ℤ) x)))) := hf a _ _
    _ = f (S.up a (ψ (move a (-(n : ℤ)) x))) + f (S.dn a (ψ (move a (n : ℤ) x))) := by rw [e1, e2]
    _ = f (hop S a (n : ℤ) ψ x) := (hf a _ _).symm

/-- **The local conservation law in a link field, one step, exact.** The change of the density at `x` is minus the
    divergence of `WalkCurrent.current`: the same current in every link field. -/
theorem coupled_local_law (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    f (linkHop S c u a n ψ x) - f (ψ x) = -divergence S f a n ψ x := by
  rw [density_linkHop S c f hf hc, local_law S f hf]

/-- The telescoped divergence of a list of steps in a link field: each step's divergence, on the field before
    that step. -/
def linkDivRun (S : Spin V) (c : Charge S G) (u : Links G) (f : V → M) :
    List SubStep → (Site → V) → Site → M
  | [], _, _ => 0
  | s :: l, ψ, x => divergence S f s.axis s.size ψ x + linkDivRun S c u f l (linkHop S c u s.axis s.size ψ) x

/-- **The law for any list of steps in a link field**, so for a frame and for the beat. -/
theorem linkRun_local_law (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) :
    ∀ (l : List SubStep) (ψ : Site → V) (x : Site),
      f (linkRun S c u l ψ x) - f (ψ x) = -linkDivRun S c u f l ψ x
  | [], ψ, x => by simp [linkRun_nil, linkDivRun]
  | s :: l, ψ, x => by
    rw [linkRun_cons, linkDivRun]
    have h1 := linkRun_local_law S c f hf hc u l (linkHop S c u s.axis s.size ψ) x
    have h2 := coupled_local_law S c f hf hc u s.axis s.size ψ x
    rw [neg_add, ← h1, ← h2]
    abel

/-- A step in a link field keeps a field finitely supported. -/
theorem finite_linkHop (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V)
    (hψ : (Function.support ψ).Finite) : (Function.support (linkHop S c u a n ψ)).Finite := by
  have h1 : ((moveEquiv a (-(n : ℤ))) ⁻¹' Function.support ψ).Finite :=
    hψ.preimage (moveEquiv a (-(n : ℤ))).injective.injOn
  have h2 : ((moveEquiv a (n : ℤ)) ⁻¹' Function.support ψ).Finite :=
    hψ.preimage (moveEquiv a (n : ℤ)).injective.injOn
  refine (h1.union h2).subset ?_
  intro x hx
  by_contra hc
  simp only [Set.mem_union, Set.mem_preimage, Function.mem_support, not_or, not_not] at hc
  apply hx
  have e1 : ψ (move a (-(n : ℤ)) x) = 0 := hc.1
  have e2 : ψ (move a (n : ℤ) x) = 0 := hc.2
  simp only [linkHop]
  rw [e1, e2, c.act_at_zero, c.act_at_zero, up_zero, dn_zero, add_zero]

theorem finite_linkRun (S : Spin V) (c : Charge S G) (u : Links G) :
    ∀ (l : List SubStep) (ψ : Site → V), (Function.support ψ).Finite →
      (Function.support (linkRun S c u l ψ)).Finite
  | [], _, h => h
  | s :: l, ψ, h => by
    rw [linkRun_cons]
    exact finite_linkRun S c u l _ (finite_linkHop S c u s.axis s.size ψ h)

/-- **One step in a link field conserves the total** of a finitely supported field. -/
theorem total_linkHop (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (hψ : (Function.support ψ).Finite) :
    ∑ᶠ x, f (linkHop S c u a n ψ x) = ∑ᶠ x, f (ψ x) := by
  rw [← total_hop S f hf a (n : ℤ) ψ hψ]
  exact finsum_congr fun x => density_linkHop S c f hf hc u a n ψ x

/-- **Any list of steps in a link field conserves the total.** -/
theorem total_linkRun (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) :
    ∀ (l : List SubStep) (ψ : Site → V), (Function.support ψ).Finite →
      ∑ᶠ x, f (linkRun S c u l ψ x) = ∑ᶠ x, f (ψ x)
  | [], _, _ => rfl
  | s :: l, ψ, h => by
    rw [linkRun_cons, total_linkRun S c f hf hc u l _ (finite_linkHop S c u s.axis s.size ψ h),
      total_linkHop S c f hf hc u _ _ ψ h]

/-! ### The Ward identity -/

omit [AddCommGroup M] in
/-- **The Ward identity for a density, exact at every order in the link field**: the transformation of the links
    and the sites together changes no density the charge's action keeps. -/
theorem ward_density (S : Spin V) (c : Charge S G) (f : V → M) (hc : Invariant c f) (g : Site → G)
    (u : Links G) (l : List SubStep) (ψ : Site → V) (x : Site) :
    f (linkRun S c (gaugeLinks g u) l (gaugeField c g ψ) x) = f (linkRun S c u l ψ x) := by
  rw [linkRun_gauge]
  exact hc _ _

omit [AddCommGroup M] in
/-- **In a pure gauge every kept density is the free walk's.** -/
theorem ward_pure (S : Spin V) (c : Charge S G) (f : V → M) (hc : Invariant c f) (g : Site → G)
    (l : List SubStep) (ψ : Site → V) (x : Site) :
    f (linkRun S c (pureGauge g) l (gaugeField c g ψ) x) = f (run S l ψ x) := by
  rw [linkRun_pureGauge]
  exact hc _ _

/-- **The current does not see the transformation.** -/
theorem current_gauge (S : Spin V) (c : Charge S G) (f : V → M) (hc : Invariant c f) (g : Site → G) (a : Axis)
    (n : ℕ) (ψ : Site → V) (x : Site) :
    current S f a n (gaugeField c g ψ) x = current S f a n ψ x := by
  unfold current
  refine Finset.sum_congr rfl fun k _ => ?_
  have e1 : f (S.up a (gaugeField c g ψ (move a (-(k : ℤ)) x))) = f (S.up a (ψ (move a (-(k : ℤ)) x))) := by
    show f (S.up a (c.act (g (move a (-(k : ℤ)) x)) (ψ (move a (-(k : ℤ)) x)))) = _
    rw [← c.act_up]
    exact hc _ _
  have e2 : f (S.dn a (gaugeField c g ψ (move a ((k : ℤ) + 1) x)))
      = f (S.dn a (ψ (move a ((k : ℤ) + 1) x))) := by
    show f (S.dn a (c.act (g (move a ((k : ℤ) + 1) x)) (ψ (move a ((k : ℤ) + 1) x)))) = _
    rw [← c.act_dn]
    exact hc _ _
  rw [e1, e2]

/-! ## 5. A link turns exactly the parts the current counts -/

/-- The turn of the forward part that leaves `s`: the angle of the `n` links it crosses. -/
def turnFwd (u : Links G) (a : Axis) (n : ℕ) (s : Site) : G := along u a n s

/-- The turn of the back part that leaves `s`: minus the angle of the `n` links it crosses. -/
def turnBack (u : Links G) (a : Axis) (n : ℕ) (s : Site) : G := -(along u a n (move a (-(n : ℤ)) s))

/-- **The step, part by part.** Each part is turned by its own turn and by nothing else. -/
theorem linkHop_turns (S : Spin V) (c : Charge S G) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    linkHop S c u a n ψ x
      = S.up a (c.act (turnFwd u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))
        + S.dn a (c.act (turnBack u a n (move a (n : ℤ) x)) (ψ (move a (n : ℤ) x))) := by
  simp only [linkHop, turnFwd, turnBack, move_fwd]

theorem along_add (u v : Links G) (a : Axis) (n : ℕ) (x : Site) :
    along (fun b z => u b z + v b z) a n x = along u a n x + along v a n x := by
  unfold along
  exact Finset.sum_add_distrib

/-- **The turns are additive in the links.** -/
theorem turnFwd_add (u v : Links G) (a : Axis) (n : ℕ) (s : Site) :
    turnFwd (fun b z => u b z + v b z) a n s = turnFwd u a n s + turnFwd v a n s :=
  along_add u v a n s

theorem turnBack_add (u v : Links G) (a : Axis) (n : ℕ) (s : Site) :
    turnBack (fun b z => u b z + v b z) a n s = turnBack u a n s + turnBack v a n s := by
  unfold turnBack
  rw [along_add]
  abel

/-- The link field that is `θ` on the one link from `y` to `y + e_a` and zero on every other link. -/
def bump (a : Axis) (y : Site) (θ : G) : Links G := fun b z => if b = a ∧ z = y then θ else 0

theorem move_eq_self_iff (a : Axis) (m : ℤ) (y : Site) : move a m y = y ↔ m = 0 := by
  constructor
  · intro h
    have h' : (if a = a then y a + m else y a) = y a := congrFun h a
    rw [if_pos rfl] at h'
    omega
  · intro h
    rw [h, move_zero]

/-- The link at `y` is one of the `n` links from `y - k e_a`, for `k < n`. -/
theorem along_bump_on (a : Axis) (y : Site) (θ : G) (n k : ℕ) (hk : k < n) :
    along (bump a y θ) a n (move a (-(k : ℤ)) y) = θ := by
  have h : ∀ j : ℕ, bump a y θ a (move a (j : ℤ) (move a (-(k : ℤ)) y)) = if j = k then θ else 0 := by
    intro j
    have e : (move a (j : ℤ) (move a (-(k : ℤ)) y) = y) ↔ j = k := by
      rw [move_move, move_eq_self_iff]
      omega
    show (if a = a ∧ move a (j : ℤ) (move a (-(k : ℤ)) y) = y then θ else 0) = if j = k then θ else 0
    by_cases hj : j = k
    · rw [if_pos hj, if_pos ⟨rfl, e.mpr hj⟩]
    · rw [if_neg hj, if_neg (fun hh => hj (e.mp hh.2))]
  unfold along
  simp only [h]
  rw [Finset.sum_ite_eq' (Finset.range n) k (fun _ => θ), if_pos (Finset.mem_range.mpr hk)]

/-- The link at `y` is none of the `n` links from `s`. -/
theorem along_bump_off (a : Axis) (y : Site) (θ : G) (n : ℕ) (s : Site)
    (h : ∀ k : ℕ, k < n → move a (k : ℤ) s ≠ y) : along (bump a y θ) a n s = 0 := by
  unfold along
  refine Finset.sum_eq_zero fun k hk => ?_
  show (if a = a ∧ move a (k : ℤ) s = y then θ else 0) = 0
  rw [if_neg (fun hh => h k (Finset.mem_range.mp hk) hh.2)]

/-- A link along `a` is none of the links along another axis. -/
theorem along_bump_other (a b : Axis) (y : Site) (θ : G) (n : ℕ) (s : Site) (hb : b ≠ a) :
    along (bump a y θ) b n s = 0 := by
  unfold along
  refine Finset.sum_eq_zero fun k _ => ?_
  show (if b = a ∧ move b (k : ℤ) s = y then θ else 0) = 0
  rw [if_neg (fun hh => hb hh.1)]

/-- **A link turns exactly the parts the current counts.** Put the angle `θ` on the one link from `y` to
    `y + e_a`. In a step of `n` half-cells along `a`: the forward part that leaves `y - k e_a` (`k < n`) is turned
    by `θ`; the back part that leaves `y + (k + 1) e_a` (`k < n`) is turned by `-θ`; no other part is turned, and
    no part of a step along another axis. These are the terms of `WalkCurrent.current S f a n ψ y`, with their
    signs. With `turnFwd_add` and `turnBack_add` the same holds on every background. -/
theorem link_turns_what_current_counts (a : Axis) (y : Site) (θ : G) (n : ℕ) :
    (∀ k : ℕ, k < n → turnFwd (bump a y θ) a n (move a (-(k : ℤ)) y) = θ) ∧
    (∀ k : ℕ, k < n → turnBack (bump a y θ) a n (move a ((k : ℤ) + 1) y) = -θ) ∧
    (∀ s : Site, (∀ k : ℕ, k < n → s ≠ move a (-(k : ℤ)) y) → turnFwd (bump a y θ) a n s = 0) ∧
    (∀ s : Site, (∀ k : ℕ, k < n → s ≠ move a ((k : ℤ) + 1) y) → turnBack (bump a y θ) a n s = 0) ∧
    (∀ (b : Axis) (s : Site), b ≠ a → turnFwd (bump a y θ) b n s = 0 ∧ turnBack (bump a y θ) b n s = 0) := by
  refine ⟨fun k hk => along_bump_on a y θ n k hk, ?_, ?_, ?_, ?_⟩
  · intro k hk
    have i : -(n : ℤ) + ((k : ℤ) + 1) = -((n - 1 - k : ℕ) : ℤ) := by omega
    have e : move a (-(n : ℤ)) (move a ((k : ℤ) + 1) y) = move a (-((n - 1 - k : ℕ) : ℤ)) y := by
      rw [move_move, i]
    unfold turnBack
    rw [e, along_bump_on a y θ n (n - 1 - k) (by omega)]
  · intro s hs
    refine along_bump_off a y θ n s fun k hk hh => hs k hk ?_
    rw [← hh, move_fwd]
  · intro s hs
    unfold turnBack
    rw [along_bump_off a y θ n (move a (-(n : ℤ)) s), neg_zero]
    intro j hj hh
    refine hs (n - 1 - j) (by omega) ?_
    have z : ((n - 1 - j : ℕ) : ℤ) + 1 + (j : ℤ) + -(n : ℤ) = 0 := by omega
    rw [← hh, move_move, move_move, z, move_zero]
  · intro b s hb
    refine ⟨along_bump_other a b y θ n s hb, ?_⟩
    unfold turnBack
    rw [along_bump_other a b y θ n _ hb, neg_zero]

end Current

/-! ## 6. Gauss's law -/

section Gauss

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {M : Type} [AddCommGroup M]

/-- The divergence at `x` of a field on the links: what leaves `x` minus what arrives, over the three axes. -/
def divL (E : Axis → Site → M) (x : Site) : M := ∑ b : Axis, (E b x - E b (move b (-1) x))

theorem divL_add (E F : Axis → Site → M) (x : Site) : divL (E + F) x = divL E x + divL F x := by
  unfold divL
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  simp only [Pi.add_apply]
  abel

theorem divL_sub (E F : Axis → Site → M) (x : Site) : divL (E - F) x = divL E x - divL F x := by
  unfold divL
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  simp only [Pi.sub_apply]
  abel

theorem divL_zero (x : Site) : divL (0 : Axis → Site → M) x = 0 := by
  unfold divL
  simp

/-- The step's current as a field on the links: `WalkCurrent.current` on the links along the step's axis, zero on
    the others. -/
def stepCurrent (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (ψ : Site → V) : Axis → Site → M :=
  fun b x => if b = a then current S f a n ψ x else 0

/-- The divergence of the step's current is `WalkCurrent.divergence`. -/
theorem divL_stepCurrent (S : Spin V) (f : V → M) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    divL (stepCurrent S f a n ψ) x = divergence S f a n ψ x := by
  have h : ∀ b : Axis, stepCurrent S f a n ψ b x - stepCurrent S f a n ψ b (move b (-1) x)
      = if b = a then divergence S f a n ψ x else 0 := by
    intro b
    by_cases hb : b = a
    · have e1 : stepCurrent S f a n ψ b x = current S f a n ψ x := by
        show (if b = a then current S f a n ψ x else 0) = _
        rw [if_pos hb]
      have e2 : stepCurrent S f a n ψ b (move b (-1) x) = current S f a n ψ (move a (-1) x) := by
        show (if b = a then current S f a n ψ (move b (-1) x) else 0) = _
        rw [if_pos hb, hb]
      rw [e1, e2, if_pos hb]
      rfl
    · have e1 : stepCurrent S f a n ψ b x = 0 := by
        show (if b = a then current S f a n ψ x else 0) = _
        rw [if_neg hb]
      have e2 : stepCurrent S f a n ψ b (move b (-1) x) = 0 := by
        show (if b = a then current S f a n ψ (move b (-1) x) else 0) = _
        rw [if_neg hb]
      rw [e1, e2, if_neg hb, sub_zero]
  unfold divL
  simp only [h]
  rw [Finset.sum_ite_eq' Finset.univ a (fun _ => divergence S f a n ψ x)]
  simp only [Finset.mem_univ, if_true]

/-- The Gauss residual at `x`: the divergence of the links' field minus the charge density. -/
def gauss (f : V → M) (E : Axis → Site → M) (ψ : Site → V) (x : Site) : M := divL E x - f (ψ x)

/-- The density after a step in a link field: the density before, less the current's divergence. -/
theorem density_after (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    f (linkHop S c u a n ψ x) = f (ψ x) - divergence S f a n ψ x := by
  have h := coupled_local_law S c f hf hc u a n ψ x
  calc f (linkHop S c u a n ψ x)
      = (f (linkHop S c u a n ψ x) - f (ψ x)) + f (ψ x) := by abel
    _ = -divergence S f a n ψ x + f (ψ x) := by rw [h]
    _ = f (ψ x) - divergence S f a n ψ x := by abel

/-- **Gauss's law is kept by the step**, at every site, in every link field: the step takes its current off the
    links it crossed, and the residual does not change. -/
theorem gauss_kept (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (E : Axis → Site → M) (x : Site) :
    gauss f (E - stepCurrent S f a n ψ) (linkHop S c u a n ψ) x = gauss f E ψ x := by
  unfold gauss
  rw [divL_sub, divL_stepCurrent, density_after S c f hf hc]
  abel

/- PLANTED FALSE (must fail): the deposit dropped.
theorem gauss_kept_planted (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (E : Axis → Site → M) (x : Site) :
    gauss f E (linkHop S c u a n ψ) x = gauss f E ψ x := by
  unfold gauss
  rw [density_after S c f hf hc]
  abel
-/

/-- **Without the deposit the residual moves by the current's divergence**, exactly: what a step that leaves the
    links' field alone shows at every site. -/
theorem gauss_without_deposit (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (E : Axis → Site → M) (x : Site) :
    gauss f E (linkHop S c u a n ψ) x = gauss f E ψ x + divergence S f a n ψ x := by
  unfold gauss
  rw [density_after S c f hf hc]
  abel

/-! ### The curl term -/

/-- The backward difference along `b`. -/
def dback (b : Axis) (g : Site → M) (x : Site) : M := g x - g (move b (-1) x)

theorem dback_comm (a b : Axis) (g : Site → M) (x : Site) :
    dback a (dback b g) x = dback b (dback a g) x := by
  simp only [dback]
  rw [move_comm b a (-1) (-1) x]
  abel

/-- The curl term of a field on the faces: on the link along `a`, the backward differences of the faces through
    it, antisymmetrised. -/
def curlTerm (P : Axis → Axis → Site → M) : Axis → Site → M :=
  fun a x => ∑ b : Axis, (dback b (P a b) x - dback b (P b a) x)

/-- **The divergence of a curl term is zero**, at every site, for every field on the faces. -/
theorem divL_curl (P : Axis → Axis → Site → M) (x : Site) : divL (curlTerm P) x = 0 := by
  have h1 : divL (curlTerm P) x
      = ∑ a : Axis, ∑ b : Axis, (dback a (dback b (P a b)) x - dback a (dback b (P b a)) x) := by
    unfold divL
    refine Finset.sum_congr rfl fun a _ => ?_
    simp only [curlTerm, dback]
    rw [← Finset.sum_sub_distrib]
    refine Finset.sum_congr rfl fun b _ => ?_
    abel
  have h2 : ∑ a : Axis, ∑ b : Axis, dback a (dback b (P b a)) x
      = ∑ a : Axis, ∑ b : Axis, dback a (dback b (P a b)) x := by
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun b _ => ?_
    exact dback_comm b a (P a b) x
  rw [h1]
  simp only [Finset.sum_sub_distrib]
  rw [h2, sub_self]

/-! ### Every move of a beat with links keeps Gauss's law -/

/-- The state of the walk with its links: the angles, the links' own field, and the walker's field. -/
structure LState (V G M : Type) where
  u : Links G
  E : Axis → Site → M
  ψ : Site → V

/-- The Gauss residual of a state at `x`. -/
def gaussAt (f : V → M) (σ : LState V G M) (x : Site) : M := gauss f σ.E σ.ψ x

/-- A move keeps Gauss's law when it changes the residual at no site. -/
def KeepsGauss (f : V → M) (T : LState V G M → LState V G M) : Prop :=
  ∀ σ x, gaussAt f (T σ) x = gaussAt f σ x

/-- The travel: one step in the state's own links, its current taken off the links it crossed. -/
def travel (S : Spin V) (c : Charge S G) (f : V → M) (s : SubStep) (σ : LState V G M) : LState V G M :=
  { u := σ.u, E := σ.E - stepCurrent S f s.axis s.size σ.ψ, ψ := linkHop S c σ.u s.axis s.size σ.ψ }

/-- Ampère's move: any curl term added to the links' field. -/
def ampere (P : LState V G M → Axis → Axis → Site → M) (σ : LState V G M) : LState V G M :=
  { u := σ.u, E := σ.E + curlTerm (P σ), ψ := σ.ψ }

/-- Faraday's move: any change of the angles. -/
def faraday (Φ : LState V G M → Links G) (σ : LState V G M) : LState V G M :=
  { u := Φ σ, E := σ.E, ψ := σ.ψ }

/-- The read: an on-site map of the walker's field. -/
def readMove (R : LState V G M → Site → V → V) (σ : LState V G M) : LState V G M :=
  { u := σ.u, E := σ.E, ψ := onSite (R σ) σ.ψ }

theorem keepsGauss_travel (S : Spin V) (c : Charge S G) (f : V → M) (hf : Splits S f) (hc : Invariant c f)
    (s : SubStep) : KeepsGauss f (travel S c f s : LState V G M → LState V G M) :=
  fun σ x => gauss_kept S c f hf hc σ.u s.axis s.size σ.ψ σ.E x

omit [AddCommGroup V] [AddCommGroup G] in
theorem keepsGauss_ampere (f : V → M) (P : LState V G M → Axis → Axis → Site → M) :
    KeepsGauss f (ampere P) := by
  intro σ x
  show divL (σ.E + curlTerm (P σ)) x - f (σ.ψ x) = divL σ.E x - f (σ.ψ x)
  rw [divL_add, divL_curl, add_zero]

omit [AddCommGroup V] [AddCommGroup G] in
theorem keepsGauss_faraday (f : V → M) (Φ : LState V G M → Links G) : KeepsGauss f (faraday Φ) :=
  fun _ _ => rfl

omit [AddCommGroup V] [AddCommGroup G] in
theorem keepsGauss_read (f : V → M) (R : LState V G M → Site → V → V) (hR : ∀ σ, Keeps f (R σ)) :
    KeepsGauss f (readMove R) := by
  intro σ x
  show divL σ.E x - f (R σ x (σ.ψ x)) = divL σ.E x - f (σ.ψ x)
  rw [hR σ x]

omit [AddCommGroup V] [AddCommGroup G] in
/-- **Every list of moves that each keep Gauss's law keeps it**: a frame, the beat, any number of beats. -/
theorem keepsGauss_list (f : V → M) :
    ∀ (l : List (LState V G M → LState V G M)), (∀ T ∈ l, KeepsGauss f T) →
      KeepsGauss f (fun σ => l.foldl (fun τ T => T τ) σ)
  | [], _ => fun _ _ => rfl
  | T :: l, h => by
    intro σ x
    have hT : KeepsGauss f T := h T (List.mem_cons_self T l)
    have hl : KeepsGauss f (fun σ => l.foldl (fun τ T => T τ) σ) :=
      keepsGauss_list f l (fun T' hT' => h T' (List.mem_cons_of_mem T hT'))
    show gaussAt f (l.foldl (fun τ T => T τ) (T σ)) x = gaussAt f σ x
    rw [hl (T σ) x, hT σ x]

/-- The transformation of a state: the angles and the walker's field together; the links' own field is unchanged. -/
def gaugeState {S : Spin V} (c : Charge S G) (g : Site → G) (σ : LState V G M) : LState V G M :=
  { u := gaugeLinks g σ.u, E := σ.E, ψ := gaugeField c g σ.ψ }

/-- **The travel with its deposit is covariant**: the deposit does not see the transformation. -/
theorem travel_gauge (S : Spin V) (c : Charge S G) (f : V → M) (hc : Invariant c f) (g : Site → G) (s : SubStep)
    (σ : LState V G M) : travel S c f s (gaugeState c g σ) = gaugeState c g (travel S c f s σ) := by
  have hJ : stepCurrent S f s.axis s.size (gaugeField c g σ.ψ) = stepCurrent S f s.axis s.size σ.ψ := by
    funext b x
    simp only [stepCurrent, current_gauge S c f hc]
  simp only [travel, gaugeState, hJ, linkHop_gauge]

/-! ### A field of finite reach closes on a neutral set -/

theorem finite_dback (b : Axis) (g : Site → M) (hg : (Function.support g).Finite) :
    (Function.support fun x => g x - g (move b (-1) x)).Finite := by
  have h1 : ((moveEquiv b (-1)) ⁻¹' Function.support g).Finite :=
    hg.preimage (moveEquiv b (-1)).injective.injOn
  refine (hg.union h1).subset ?_
  intro x hx
  by_contra hc
  simp only [Set.mem_union, Set.mem_preimage, Function.mem_support, not_or, not_not] at hc
  apply hx
  have e1 : g x = 0 := hc.1
  have e2 : g (move b (-1) x) = 0 := hc.2
  show g x - g (move b (-1) x) = 0
  rw [e1, e2, sub_zero]

theorem finsum_dback (b : Axis) (g : Site → M) (hg : (Function.support g).Finite) :
    ∑ᶠ x, (g x - g (move b (-1) x)) = 0 := by
  have hg' : (Function.support fun x => g (moveEquiv b (-1) x)).Finite := by
    have := hg.preimage (moveEquiv b (-1)).injective.injOn
    exact this.subset fun x hx => hx
  show ∑ᶠ x, (g x - g (moveEquiv b (-1) x)) = 0
  rw [finsum_sub_distrib hg hg', finsum_comp_equiv (moveEquiv b (-1)) (f := g), sub_self]

/-- **The total divergence of a field of finite reach is zero.** -/
theorem total_divL (E : Axis → Site → M) (hE : ∀ b, (Function.support (E b)).Finite) :
    ∑ᶠ x, divL E x = 0 := by
  unfold divL
  rw [finsum_sum_comm Finset.univ (fun x b => E b x - E b (move b (-1) x))
    (fun b _ => finite_dback b (E b) (hE b))]
  exact Finset.sum_eq_zero fun b _ => finsum_dback b (E b) (hE b)

/-- **A field of finite reach closes on a neutral set.** If Gauss's law `div E = ρ` holds at every site and the
    links' field vanishes outside a finite set, the total charge is zero. -/
theorem closed_is_neutral (ρ : Site → M) (E : Axis → Site → M) (hE : ∀ b, (Function.support (E b)).Finite)
    (hG : ∀ x, divL E x = ρ x) : ∑ᶠ x, ρ x = 0 := by
  rw [← total_divL E hE]
  exact finsum_congr fun x => (hG x).symm

end Gauss

/-! ## 7. The hypotheses are met: the phase on a complex space -/

section Phase

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- **The phase.** On a complex space whose spin rule is complex-linear, the angle `θ` turns a value by
    `exp(i θ)`. -/
def phaseCharge (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) : Charge S ℝ where
  act := fun θ v => Complex.exp ((θ : ℂ) * Complex.I) • v
  act_zero := fun v => by
    simp only [Complex.ofReal_zero, zero_mul, Complex.exp_zero, one_smul]
  act_add := fun g h v => by
    simp only [Complex.ofReal_add, add_mul, Complex.exp_add, mul_smul]
  act_map_add := fun g v w => smul_add _ v w
  act_up := fun g a v => (hup a _ v).symm
  act_dn := fun g a v => (hdn a _ v).symm

/-- The phase's period on a torus of side `L` is not the zero angle. -/
theorem phase_period_ne_zero (L : ℤ) (hL : L ≠ 0) : 2 * Real.pi / (L : ℝ) ≠ 0 :=
  div_ne_zero (mul_ne_zero two_ne_zero Real.pi_ne_zero) (Int.cast_ne_zero.mpr hL)

/-- **The phase's period on a torus of side `L`.** `L` times the angle `2π/L` turns no value, and that angle is not
    zero (`phase_period_ne_zero`): the hypothesis of `twist_period` is met away from zero. -/
theorem phase_period (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L : ℤ) (hL : L ≠ 0) (v : V) :
    (phaseCharge S hup hdn).act (L • (2 * Real.pi / (L : ℝ))) v = v := by
  have hL' : (L : ℝ) ≠ 0 := Int.cast_ne_zero.mpr hL
  have e : L • (2 * Real.pi / (L : ℝ)) = 2 * Real.pi := by
    rw [zsmul_eq_mul]
    field_simp
  show Complex.exp (((L • (2 * Real.pi / (L : ℝ)) : ℝ) : ℂ) * Complex.I) • v = v
  rw [e]
  push_cast
  rw [Complex.exp_two_pi_mul_I, one_smul]

/-- `m` whole turns turn no value. A value that is not zero is turned by every other angle
    (`phase_turns_nothing_only`). -/
theorem phase_whole_turns (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (m : ℤ) (v : V) :
    (phaseCharge S hup hdn).act ((m : ℝ) * (2 * Real.pi)) v = v := by
  show Complex.exp ((((m : ℝ) * (2 * Real.pi) : ℝ) : ℂ) * Complex.I) • v = v
  have e : (((m : ℝ) * (2 * Real.pi) : ℝ) : ℂ) * Complex.I = (m : ℂ) * (2 * (Real.pi : ℂ) * Complex.I) := by
    push_cast
    ring
  rw [e, Complex.exp_int_mul_two_pi_mul_I, one_smul]

/-- **The phase's period for a charge of `q` units, on a torus of side `L`.** The action of a walker of charge `q`
    at the angle `g` is the phase's at `q g` (`LinkJoin.scaled`). At the angle `2π / (q L)` its `L`-fold turns no
    value, so `2π / (q L)` is a period of the twist in the uniform angle for that walker (`twist_period`). On a space
    with a value that is not zero the angles whose `L`-fold turns no value for that walker are the whole multiples of
    `2π / (q L)` and no others (`phase_period_charge_only`). -/
theorem phase_period_charge (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (q L : ℤ) (hq : q ≠ 0) (hL : L ≠ 0)
    (v : V) : (phaseCharge S hup hdn).act (q • (L • (2 * Real.pi / ((q : ℝ) * (L : ℝ))))) v = v := by
  have hq' : (q : ℝ) ≠ 0 := Int.cast_ne_zero.mpr hq
  have hL' : (L : ℝ) ≠ 0 := Int.cast_ne_zero.mpr hL
  have e : q • (L • (2 * Real.pi / ((q : ℝ) * (L : ℝ)))) = ((1 : ℤ) : ℝ) * (2 * Real.pi) := by
    simp only [zsmul_eq_mul, Int.cast_one, one_mul]
    field_simp
    ring
  rw [e]
  exact phase_whole_turns S hup hdn 1 v

/-- **The phase leaves a value that is not zero in place only at whole turns.** The converse of
    `phase_whole_turns`, on a space with a value that is not zero. -/
theorem phase_turns_nothing_only (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (φ : ℝ) (v₀ : V) (hv : v₀ ≠ 0)
    (h : (phaseCharge S hup hdn).act φ v₀ = v₀) : ∃ m : ℤ, φ = (m : ℝ) * (2 * Real.pi) := by
  have h1 : Complex.exp ((φ : ℂ) * Complex.I) • v₀ = v₀ := h
  have h2 : (Complex.exp ((φ : ℂ) * Complex.I) - 1) • v₀ = 0 := by rw [sub_smul, h1, one_smul, sub_self]
  have h3 : Complex.exp ((φ : ℂ) * Complex.I) = 1 := by
    rcases smul_eq_zero.mp h2 with h | h
    · exact sub_eq_zero.mp h
    · exact absurd h hv
  obtain ⟨m, hm⟩ := Complex.exp_eq_one_iff.mp h3
  refine ⟨m, ?_⟩
  have h4 : ((φ : ℝ) : ℂ) = (((m : ℝ) * (2 * Real.pi) : ℝ) : ℂ) := by
    apply mul_right_cancel₀ Complex.I_ne_zero
    rw [hm]
    push_cast
    ring
  exact_mod_cast h4

/-- **And no others.** For a walker of charge `q` on a torus of side `L`, neither zero, the angles whose `L`-fold leaves
    a value that is not zero in place are the whole multiples of `2π / (q L)`. -/
theorem phase_period_charge_only (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (q L : ℤ) (hq : q ≠ 0) (hL : L ≠ 0)
    (θ : ℝ) (v₀ : V) (hv : v₀ ≠ 0) :
    (phaseCharge S hup hdn).act (q • (L • θ)) v₀ = v₀
      ↔ ∃ m : ℤ, θ = (m : ℝ) * (2 * Real.pi / ((q : ℝ) * (L : ℝ))) := by
  have hq' : (q : ℝ) ≠ 0 := Int.cast_ne_zero.mpr hq
  have hL' : (L : ℝ) ≠ 0 := Int.cast_ne_zero.mpr hL
  constructor
  · intro h
    obtain ⟨m, hm⟩ := phase_turns_nothing_only S hup hdn _ v₀ hv h
    refine ⟨m, ?_⟩
    simp only [zsmul_eq_mul] at hm
    field_simp
    linear_combination hm
  · rintro ⟨m, rfl⟩
    have e : q • (L • ((m : ℝ) * (2 * Real.pi / ((q : ℝ) * (L : ℝ))))) = (m : ℝ) * (2 * Real.pi) := by
      simp only [zsmul_eq_mul]
      field_simp
      ring
    rw [e]
    exact phase_whole_turns S hup hdn m v₀

/-- **On a side of two or more the phase's period turns every value that is not zero.** So the walks of the torus
    in `θ` and in `θ + 2π/L` are walks in different links. On a side of one the period is a whole turn. -/
theorem phase_period_turns (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (L : ℤ) (hL : 2 ≤ |L|) (v₀ : V)
    (hv : v₀ ≠ 0) : (phaseCharge S hup hdn).act (2 * Real.pi / (L : ℝ)) v₀ ≠ v₀ := by
  intro h
  obtain ⟨m, hm⟩ := phase_turns_nothing_only S hup hdn _ v₀ hv h
  have hL0 : L ≠ 0 := by
    rintro rfl
    simp at hL
  have hLr : (L : ℝ) ≠ 0 := Int.cast_ne_zero.mpr hL0
  have hpi : (2 * Real.pi) ≠ 0 := mul_ne_zero two_ne_zero Real.pi_ne_zero
  have h2 : 2 * Real.pi = (m : ℝ) * (2 * Real.pi) * (L : ℝ) := by
    rw [← hm]
    field_simp
  have h1 : (1 : ℝ) = (m : ℝ) * (L : ℝ) :=
    mul_left_cancel₀ hpi (by linear_combination h2)
  have h4 : (1 : ℤ) = m * L := by exact_mod_cast h1
  rcases Int.isUnit_iff.mp (isUnit_of_mul_eq_one L m (by rw [mul_comm]; exact h4.symm)) with rfl | rfl <;>
    norm_num at hL

end Phase

section PhaseNorm

variable {V : Type} [NormedAddCommGroup V] [InnerProductSpace ℂ V]

/-- **The phase keeps the norm density.** -/
theorem invariant_phase (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) :
    Invariant (phaseCharge S hup hdn) (normSq (V := V)) := by
  intro θ v
  show ‖Complex.exp ((θ : ℂ) * Complex.I) • v‖ ^ 2 = ‖v‖ ^ 2
  rw [norm_smul, Complex.norm_exp_ofReal_mul_I, one_mul]

/-- `WalkCurrent.twoComp` is complex-linear. -/
theorem twoComp_linear :
    (∀ (a : Axis) (z : ℂ) (v : EuclideanSpace ℂ (Fin 2)), twoComp.up a (z • v) = z • twoComp.up a v) ∧
    (∀ (a : Axis) (z : ℂ) (v : EuclideanSpace ℂ (Fin 2)), twoComp.dn a (z • v) = z • twoComp.dn a v) := by
  constructor <;> (intro a z v; ext i; fin_cases i <;> simp [twoComp])

/-- **The two-component walk in a link field keeps Gauss's law for `|ψ|^2`**: the hypotheses of `gauss_kept` are
    met by the phase on `C^2`. -/
theorem twoComp_gauss_kept (u : Links ℝ) (a : Axis) (n : ℕ) (ψ : Site → EuclideanSpace ℂ (Fin 2))
    (E : Axis → Site → ℝ) (x : Site) :
    gauss normSq (E - stepCurrent twoComp normSq a n ψ)
        (linkHop twoComp (phaseCharge twoComp twoComp_linear.1 twoComp_linear.2) u a n ψ) x
      = gauss normSq E ψ x :=
  gauss_kept twoComp (phaseCharge twoComp twoComp_linear.1 twoComp_linear.2) normSq
    (splits_normSq twoComp orth_twoComp) (invariant_phase twoComp twoComp_linear.1 twoComp_linear.2) u a n ψ E x

end PhaseNorm

end

end CIRISHolon.LinkField
