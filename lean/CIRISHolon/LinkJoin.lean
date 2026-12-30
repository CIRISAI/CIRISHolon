/-
CIRISHolon.LinkJoin: the joins between the link files.

`LinkField` holds the walker's field in given angles on the links, and the local transformation of sites and links.
`LinkGauss` holds the amplitude over the walker's site and the links' own field, and the constraint its step commutes
with. `LinkTurn` holds the read built of hops. A review of the brief for charge on the links (this repository's Study
step, 2026-12-29) listed the statements that no theorem joined. This file proves them.

PROVED (no sorry, no new axiom, no native_decide):
  * §1 THE CONSTRAINT GENERATES THE TRANSFORMATION, ON WAVES OF FINITELY MANY LINKS. `pairing E u` is the sum over
    the links of the links' own field times the angle; the pairing of the string a charge `q` lays is `q` times
    the angle along it, in every field of angles (`pairing_fluxString`). `wave c u ψ` is the field `ψ` in the
    angles `u`, as an amplitude over the walker's site and the links' own field: the value at `E` is turned by
    `pairing E u`. For angles that vanish off a finite set of links, and a charge `q` counted in whole numbers:
      - `fluxHop_wave`, `fluxRun_wave`  `LinkGauss`'s step on the wave of `u` is the wave of `LinkField`'s step in the
                              link field `u`, for the action of charge `q` (`scaled`);
      - `pairing_gauge`       for a site function that vanishes off a finite set of sites, the pairing with the
                              transformed angles is the pairing with the angles, less the links' divergence paired
                              with the site function;
      - `gauge_is_gaussMul`   THE LOCAL TRANSFORMATION OF SITES AND LINKS, on the wave, IS THE MULTIPLICATION BY THE
                              GAUSS FUNCTION paired with the site function (`gaussAngle`);
      - `gaussAngle_add`, `gaussMul_gaussAngle_add`  the angles add as the site functions do, so those
                              multiplications compose as the site functions add;
      - `gauss_generates_gauge`  the step of the transformed field's wave in the transformed angles is that
                              multiplication on the step of the field's wave. This is P27r's sentence: the
                              constraint the transformation generates. `fluxHop_gaussAngle` is the commuting alone,
                              for every site function;
      - `fluxHop_wave_fin`, `fluxRun_wave_fin`, `gauge_is_gaussMul_fin`, `gauss_generates_gauge_fin`,
                              `gaussMul_gaussAngle_add_fin`  THE SAME IN EVERY ANGLES AND FOR EVERY SITE FUNCTION,
                              at a field on the links that is on finitely many of them (`pairing_gauge_fin`):
                              nothing is asked of the angles, a uniform angle, the field of a twist, among them,
                              and nothing of the site function, a ramp among them.
  * §2 THE READ'S HOPS, WITH THE LINKS' OWN FIELD. `fluxCarryFwd`, `fluxCarryBack`, `fluxTwiceTurn`: the carried
    amplitudes and twice the read's turn, each laying or taking its string. Each commutes with every additive function
    of the Gauss constraint (`fluxCarryFwd_gaussMul`, `fluxCarryBack_gaussMul`, `fluxTwiceTurn_gaussMul`), and on the
    wave each is `LinkTurn`'s (`fluxCarryFwd_wave`, `fluxCarryBack_wave`, `fluxTwiceTurn_wave`). Twice the turn, as a
    map, takes a constant amplitude to zero (`fluxTwiceTurn_const`). A read that takes a share is the amplitude less a
    number times it, `fluxShare`, and it commutes with those of them that pass its number (`fluxShare_gaussMul`), as
    do sums and differences of moves that commute with an additive function (`fluxAdd_gaussMul`, `fluxSub_gaussMul`)
    and lists of them (`fluxMoves_gaussMul`). `fluxBeatRead_gaussMul`: THE BEAT WITH ITS READS, one walker over the
    links' own field: every list of sub-steps, each a travel, then the read that takes the share `z` of twice the turn
    at the read's hop `m s`, then an on-site read, commutes with the multiplication by every `φ` of the Gauss function
    that is additive, commutes with the spin rule, passes the number `z` and commutes with the on-site read. The
    read's hop is a parameter: the spine's read is `m s = 2 * s.size`, twice the travel's. The unit is the spine's
    (`StraightLine.wave_frame_re`, `Forced.corner_phase`, `Forced.Phi_corner`), and `LinkTurn.turn_is_gturn_at_twice`
    carries it to this grid. `fluxBeatRead_wave`: on the wave, for a charge whose action passes the share's number and
    commutes with the on-site read, that beat is `LinkField`'s travel with `LinkTurn`'s read in the link field
    (`linkStepRead`), for angles on finitely many links, and in every angles at a field on finitely many links
    (`fluxBeatRead_wave_fin`). `beatRead_gauge`: THE BEAT WITH ITS READS IS COVARIANT IN EVERY LINK FIELD, for every
    site function and the same charges.
  * §3 A CONTACT THAT MOVES CHARGE. Two walkers whose values carry labels, each label with its charge. Where an `exactly
  when` below speaks of the labels' charges alone, it is on a space with a value that is not zero; where zero is the
  only value every relabelling passes. The pair's Gauss function at a shared site holds the sum of the two charges alone
  (`pairSector_shared`). `KeepsTotal`: the contact takes a value of one total charge to a value of that total charge.
  `labelContact_commutes_iff`: A LINEAR CONTACT OVER FINITELY MANY LABELS COMMUTES WITH EVERY NUMBER READ OFF THE PAIR'S
  GAUSS CONSTRAINT IF AND ONLY IF IT KEEPS THE TOTAL CHARGE AT THE SITE. The functions there are the multiplications of
  each component by a number chosen by its own Gauss function, the projectors on the sectors among them. For a function
  that is not such a number (a matrix on the value, a conjugation) the contact passes it exactly when it commutes with
  it at every shared site and every field on the links (`CommutesAt`, `labelContact_commutes_iff_commutesAt`): the
  contact that multiplies by `i` keeps every total (`smul_keepsTotal`) and does not commute with the conjugation
  (`smul_I_not_commutes_conj`). A contact that hands charge from one walker to the other keeps the total exactly when
  the sum of the two charges is kept (`relabel_keepsTotal_iff`). Where one table of charges serves both walkers the
  exchange does (`swap_keepsTotal`), and so does the exchange with amplitudes (`exchange_keepsTotal`), which commutes at
  the site with every additive map chosen by the total that passes its two numbers, a matrix on the value among them
  (`exchange_commutesAt`). `labelBeat_commutes_gauss`: the labelled pair's steps, reads and contact, any list of
  sub-steps, for an additive function that commutes with the spin rules and the reads and that the contact commutes
  with; `labelBeat_commutes_scalar`: for every number read off the constraint and a linear contact over finitely many
  labels that keeps the total, with spin rules and reads that pass numbers. THE TRANSFORMATION READS THE TOTAL THROUGH
  THE ACTION. On the pair's wave, for a site function on finitely many sites in angles on finitely many links, the
  pair's transformation of sites and links is the multiplication by the turn the site function reads off the pair's
  Gauss function (`pair_gauge_is_labelMul`; in every angles and for every site function at a field on finitely many
  links, `pair_gauge_is_labelMul_fin`). That turn sees the charge through the action alone (`gaussTurn_congr`): where
  every `p`-fold angle turns no value it has the period `p` in the charge (`gaussTurn_period`), so a relabelling that
  moves the total by multiples of `p` passes it, for every site function and every field on the links
  (`relabel_passes_period`). For every charge a relabelling passes those turns exactly when the action turns the new
  total as the old (`relabel_passes_all_iff`; the site functions on finitely many sites are enough for the condition,
  `relabel_passes_iff`, and so are the fields on finitely many links, `relabel_passes_fin_iff`), which is when it meets
  `LinkField.contact_covariant_iff`'s criterion in given angles (`relabel_keepsPair_iff`). Where the action reads the
  whole multiples of the angle faithfully, as the phase with real angles does (`phaseCharge_faithful`), that is keeping
  the sum, and the two forms are one condition (`relabel_keepsPair_faithful`, `relabel_keepsPair_phase`). At the
  kernel's quarter turns for a third the period is four thirds: the exchange of the first walker's states 0 and 9, of
  `-3` and `1` thirds, does not keep the total (`fourSwap_not_keepsTotal`), passes the turn every site function reads
  off the constraint (`fourSwap_passes_quarter`) and meets the criterion (`fourSwap_keepsPair`), and at the first
  walker's state 0 the constraint tells the two totals apart (`fourSwap_sector_ne`): the whole number is the ledger's.
  Exactly: at the quarter turns a relabelling passes if and only if it moves the total by a multiple of four of the
  tables' unit, four thirds for the sixteen: in given angles, for every site function and every amplitude
  (`relabel_keepsPair_quarter_iff`, `relabel_covariant_quarter_iff`), and on the turns read off the constraint
  (`relabel_passes_quarter_all_iff`; `relabel_passes_quarter_iff` and `relabel_passes_quarter_fin_iff` for the site
  functions on finitely many sites and for the fields on finitely many links). On one field under the kernel's rule the
  contact that multiplies by `i` commutes with every additive function that passes the rule (`smul_I_commutes_kernel`,
  `LinkKernel.kernel_additive_passes_I`); the conjugation of `smul_I_not_commutes_conj` is on values in `ℂ`, and the
  conjugation of `C^2` does not pass the rule (`LinkKernel.conjC2_not_passes`). There the complex-linear functions the
  beat's theorems admit are the numbers (`LinkKernel.kernel_linear_is_number`), and so are the real-linear functions
  that pass the rule (`LinkKernel.kernel_real_linear_is_number`): beyond the numbers, `smul_I_commutes_kernel` covers
  additive maps that are not real-linear, and no such map is named here.
  * §4 THE CORNERS. `cornerWave κ` is the wave of the corner `κ` of the zone, `i^(κ · x)` on the grid of half-cells:
    a half turn a cell, the corner `Forced.corner` names and `CornerHands` reads the hands at
    (`cornerWave_eq_exp`). `linkHop_pattern`: a pattern of numbers on the sites passes through the step part by
    part, in EVERY link field, the two parts carried through the same links by the same action, for a spin rule and
    an action that pass numbers through;
    `gaugeField_pattern`: the transformation does not see it. `cornerWave_step`: the field at a corner steps to the
    corner's wave on the two parts of the field's own step, the forward part with `i^(-n κ_a)` and the back part
    with `i^(n κ_a)`; over a whole cell that is a sign on the step (`cornerWave_step_cell`), and over a half-cell
    at a corner that turns along the axis it is `i` times the back part less the forward part
    (`cornerWave_step_half`). The corner changes the walk and no part's charge: every corner of one component
    answers the links with that component's charge. `cornerSign`, `linkHop_corner`, `corner_step` are the same for
    the sign pattern of the half-cells, which is the corner's wave squared (`cornerSign_eq_sq`) and is `1` on whole
    cells (`cornerSign_cells`): it is `Forced.corner` read a half-cell (`cornerSign_eq_exp`), and it is not the
    corner the hands are read at.
  * §5 WHAT WAS HALF STATED. `links_needed_back`, `links_needed_both`: if the transformation of the sites alone
    passes through a step, the site angles at its two ends act alike on every value, not on the forward part
    alone. `sites_alone_fail`: under the kernel's rule and quarter turns, one quarter turn a half-cell along the
    third axis does not pass through the step of one half-cell with no field on the links; `sites_alone_pass_four`:
    four quarter turns a half-cell along an axis do, through every step along that axis and in every link field, with
    angles that differ at the two ends of every step of one half-cell or more (`four_ramp_differs`) and act alike: on
    fields that transformation is the identity. `current_counts_turns`: `WalkCurrent.current` written with the turns a
    unit of angle on one link gives the parts. `overlap_turns`, `current_is_response`,
    `current_is_derivative`: THE CURRENT IS THE STEP'S RESPONSE TO THE LINK. With the phase for the charge and a
    spin rule of orthogonal parts, the overlap of the step with the step in changed links is each part's density
    times the phase of its turn; with the angle `θ` more on one link, its imaginary part summed over the sites
    where the parts that cross the link arrive is `sin θ` times the current through that link, and its derivative
    in `θ` at zero is the current. `pair_ward_density`: where each walker's charge commutes with the other's spin rule
    and charge, and the reads and the contact pass the pair's turns (`KeepsPair`), a density that both charges' actions
    keep is unchanged by the transformation. `bare_pair_sector`: the bare pair `n > 0` apart is off Gauss's law by `-q`
    at the first walker.
  * §6 GAUSS'S LAW DOES NOT GIVE THE TRANSFORMATION. `ampere_gauge_iff`: a curl term passes the transformation exactly
    when its curl does not see it: so when its rule does not (`ampere_gauge`; `faceRule` is such a rule, and its move
    changes the links' own field at every state, `faceRule_moves`, `faceRule_passes`), and when the rule's change
    under the transformation is the same on a face's two orders (`ampere_change_symmetric_passes`; `seeRule`, which
    sees the transformation and moves the field, is one, `seeRule_sees`, `seeRule_moves`, `seeRule_passes`). A rule
    that is itself the same on the two orders has no curl, and its move is the identity (`ampere_symmetric_id`).
    `faraday_gauge_iff`: a change of the angles passes it exactly when its rule transforms as the angles do.
    `reset_keeps_gauss`, `reset_not_covariant_at`, `reset_orbit_only`: the move that sets every angle to zero keeps
    Gauss's law and breaks the transformation in the angles, at every state and for every site function that differs
    across a link (where the difference turns no value, as four quarter turns do, the two states' links act alike); a
    transformation that carries the reset state to the reset of the transformed state is constant along every link and
    acts on the field as the first does, and there is none where the field is the same at a link's two ends and the
    first's two values there turn it differently (`reset_no_mend`): there is one exactly when one angle acts on the
    field as the first does at every site (`reset_mend_iff`).
    So Gauss's law leaves the links' own step free and the transformation is a second condition on it.

WHAT THIS DOES NOT GIVE. The wave is one configuration of the angles; a sum over configurations of the angles (the
transform between the two amplitudes as a map of spaces) is not formed, so `gauge_is_gaussMul` is the relation on
every wave and not an isomorphism of state spaces. As equations of amplitudes over every field on the links, §1's
statements ask the angles and the site function to vanish off a finite set; at a field on finitely many links they
ask nothing of either (`gauge_is_gaussMul_fin`). §3's statements on the turns read off the constraint are for
every site function and every field on the links (`gaussTurn_congr`, `relabel_passes_period`,
`relabel_passes_all_iff`). That turn is the pair's transformation on the wave in §1's two regimes
(`pair_gauge_is_labelMul`, `pair_gauge_is_labelMul_fin`); where the site function's pairing with the Gauss
function runs over infinitely many sites, `gaussAngle` is `finsum`'s zero and the turn is the identity. At a field
on infinitely many links in angles on infinitely many links, as a torus's field in a torus's angles where neither is
zero, §1 joins neither the step (`fluxHop_wave`) nor the transformation (`gauge_is_gaussMul`), and under a site
function on infinitely many sites not the transformation; the commuting alone holds there (`fluxHop_gaussAngle`). On a
finite torus the sums are finite and nothing is asked of the angles, the site function or the links' field
(`LinkMeet.twave_gauge` for a pair, `LinkCrew.crewWave_gauge` for any number of walkers). The response `K_μν(Ω, q)` of
GANTT B7b is not stated: `current_is_response` is the response of one step to one link, and the response of a whole beat
is not summed here. The Ward identity of a whole beat's static response, for the energy of its filled sea on a torus,
under every site function with the torus's period and with the current's contact term in it (the beat's own change at
second order in the links' angles, and not the contact of §3), is `LinkSea.sea_ward_response`; in
a field that changes in time, for every read that the transformation leaves as it is, it is `LinkTime.time_ward`. A
read built of hops takes density (`LinkRead.taken`); where that is booked is not stated. The schedule of `fluxStepRead`,
a read after each sub-step, is one list; `fluxMoves_gaussMul` holds for every list of moves that commute. `Encounter` is
of one word. `LinkMeet` puts its rule on walkers with words, which it leaves as they are: there it is linear
(`LinkMeet.encounterAt_add`, `LinkMeet.encounterAt_smul`) and its beat commutes with every number read off the
constraint, the sectors' projectors among them (`LinkMeet.encounter_commutes_gauss`). Whether a meeting moves charge is
`GANTT.md`'s A10; for one that does, linear over finitely many labels, keeping the total is the condition for every
number read off the constraint (`labelContact_commutes_iff`; at any number of walkers
`LinkCrew.crewFluxRule_commutes_iff`). The transformation asks less where the action has a period in the charge: at the
quarter turns a relabelling passes it exactly when it moves the total by a multiple of four of the tables' unit
(`relabel_passes_quarter_all_iff`, `relabel_covariant_quarter_iff`).

RELATIONAL (`conformance/gravity/MISFITS.md`). One thing or the set: the set, the walker's value with the links'
own field, and for the pair both walkers with one field on the links; §3 is the statement that the contact's
condition is on the pair's total and on neither walker. Reader: the read is a map built of hops or an on-site map;
the reader's own state is in no state space here. Joint: `gauge_is_gaussMul` holds the walker's value and the links'
field in one phase, which neither part carries.

CREDIT. Gauss's law as the generator of the local transformation of a lattice gauge theory, and as an operator that the
evolution commutes with: Kogut and Susskind (1975). An automaton of many particles with a field on its links whose step
commutes with the gauge transformations, and Gauss's law as the condition on the physical states: Arrighi, Bény and
Farrelly (2020); one in three directions with exact gauge invariance: Eon, Di Molfetta, Magnifico and Arrighi (2023);
the generator of an automaton's gauge transformations, with which its step commutes: Gupta and Short (2026). The last
three are convergent findings. The phase on a link: Peierls (1933). The current as the derivative of the step in that
phase: the standard definition of a lattice current. The zone's corners as the doublers: Karsten and Smit (1981);
Nielsen and Ninomiya (1981), `PRIOR_ART.md` rows C22 and C67. The statements owed were listed, and several first checked
in scratch files, by this repository's Study review of the brief for charge on the links, 2026-12-29; the corner's
reading a cell, the read's hop and the contact's condition were found by that review's second read. What was read of
each source, and which has a row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/
import CIRISHolon.LinkGauss
import CIRISHolon.WordCurrent
import CIRISHolon.LinkTurn
import CIRISHolon.LinkKernel
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv

namespace CIRISHolon.LinkJoin

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField CIRISHolon.LinkGauss
  CIRISHolon.LinkTurn

noncomputable section

/-! ## 1. The constraint generates the transformation -/

section Dual

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- The action of a thing of charge `q`: the angle `g` turns it by `q g`. -/
def scaled {S : Spin V} (c : Charge S G) (q : ℤ) : Charge S G where
  act := fun g v => c.act (q • g) v
  act_zero := fun v => by
    show c.act (q • (0 : G)) v = v
    rw [smul_zero, c.act_zero]
  act_add := fun g h v => by
    show c.act (q • (g + h)) v = c.act (q • g) (c.act (q • h) v)
    rw [smul_add, c.act_add]
  act_map_add := fun g v w => c.act_map_add (q • g) v w
  act_up := fun g a v => c.act_up (q • g) a v
  act_dn := fun g a v => c.act_dn (q • g) a v

theorem scaled_act {S : Spin V} (c : Charge S G) (q : ℤ) (g : G) (v : V) :
    (scaled c q).act g v = c.act (q • g) v := rfl

/-- The pairing of a configuration of the links' own field with the angles on the links: the sum over the links of
    the field times the angle. -/
def pairing (E : Flux ℤ) (u : Links G) : G := ∑ b : Axis, ∑ᶠ z : Site, E b z • u b z

/-- Angles that vanish off a finite set of links. -/
def FiniteLinks (u : Links G) : Prop := ∀ b, (Function.support (u b)).Finite

theorem finite_pair (u : Site → G) (hu : (Function.support u).Finite) (e : Site → ℤ) :
    (Function.support fun z => e z • u z).Finite := by
  refine hu.subset fun z hz => ?_
  rw [Function.mem_support] at hz ⊢
  intro hc
  exact hz (by rw [hc, smul_zero])

theorem pairing_zero (u : Links G) : pairing (0 : Flux ℤ) u = 0 := by
  unfold pairing
  refine Finset.sum_eq_zero fun b _ => ?_
  have h : (fun z : Site => (0 : Flux ℤ) b z • u b z) = fun _ => (0 : G) := by
    funext z
    show (0 : ℤ) • u b z = 0
    rw [zero_smul]
  rw [h, finsum_zero]

theorem pairing_add (u : Links G) (hu : FiniteLinks u) (E F : Flux ℤ) :
    pairing (E + F) u = pairing E u + pairing F u := by
  unfold pairing
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← finsum_add_distrib (finite_pair (u b) (hu b) (E b)) (finite_pair (u b) (hu b) (F b))]
  refine finsum_congr fun z => ?_
  show (E b z + F b z) • u b z = E b z • u b z + F b z • u b z
  rw [add_smul]

theorem pairing_sub (u : Links G) (hu : FiniteLinks u) (E F : Flux ℤ) :
    pairing (E - F) u = pairing E u - pairing F u := by
  unfold pairing
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← finsum_sub_distrib (finite_pair (u b) (hu b) (E b)) (finite_pair (u b) (hu b) (F b))]
  refine finsum_congr fun z => ?_
  show (E b z - F b z) • u b z = E b z • u b z - F b z • u b z
  rw [sub_smul]

/-- The pairing of the field on one link is that link's angle, times the field. -/
theorem pairing_bump (a : Axis) (y : Site) (k : ℤ) (u : Links G) : pairing (bump a y k) u = k • u a y := by
  unfold pairing
  have h : ∀ b : Axis, ∑ᶠ z : Site, bump a y k b z • u b z = if b = a then k • u a y else 0 := by
    intro b
    by_cases hb : b = a
    · rw [if_pos hb, finsum_eq_single _ y]
      · show (if b = a ∧ y = y then k else 0) • u b y = k • u a y
        rw [if_pos ⟨hb, rfl⟩, hb]
      · intro z hz
        show (if b = a ∧ z = y then k else 0) • u b z = 0
        rw [if_neg (fun hh => hz hh.2), zero_smul]
    · rw [if_neg hb]
      have h0 : (fun z : Site => bump a y k b z • u b z) = fun _ => (0 : G) := by
        funext z
        show (if b = a ∧ z = y then k else 0) • u b z = 0
        rw [if_neg (fun hh => hb hh.1), zero_smul]
      rw [h0, finsum_zero]
  simp only [h]
  rw [Finset.sum_ite_eq' Finset.univ a (fun _ => k • u a y)]
  simp only [Finset.mem_univ, if_true]

theorem finite_bump (a : Axis) (y : Site) (θ : G) (b : Axis) : (Function.support (bump a y θ b)).Finite := by
  refine (Set.finite_singleton y).subset ?_
  intro z hz
  rw [Function.mem_support] at hz
  rw [Set.mem_singleton_iff]
  by_contra hne
  exact hz (if_neg (fun h => hne h.2))

/-- The pairing is additive in the links' own field where the two fields vanish off finite sets, whatever the
    angles. -/
theorem pairing_add_fin (u : Links G) (E F : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite)
    (hF : ∀ b, (Function.support (F b)).Finite) : pairing (E + F) u = pairing E u + pairing F u := by
  unfold pairing
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  have f1 : (Function.support fun z => E b z • u b z).Finite := by
    refine (hE b).subset fun z hz => ?_
    rw [Function.mem_support] at hz ⊢
    intro hc
    exact hz (by rw [hc, zero_smul])
  have f2 : (Function.support fun z => F b z • u b z).Finite := by
    refine (hF b).subset fun z hz => ?_
    rw [Function.mem_support] at hz ⊢
    intro hc
    exact hz (by rw [hc, zero_smul])
  rw [← finsum_add_distrib f1 f2]
  refine finsum_congr fun z => ?_
  show (E b z + F b z) • u b z = E b z • u b z + F b z • u b z
  rw [add_smul]

theorem finite_fluxString (q : ℤ) (a : Axis) (s : Site) :
    ∀ (n : ℕ) (b : Axis), (Function.support (fluxString q a n s b)).Finite
  | 0, b => by
    rw [fluxString_zero]
    exact Set.finite_empty.subset fun z hz => (hz rfl).elim
  | n + 1, b => by
    rw [fluxString_succ]
    exact ((finite_fluxString q a s n b).union (finite_bump a (move a (n : ℤ) s) q b)).subset
      (Function.support_add (fluxString q a n s b) (bump a (move a (n : ℤ) s) q b))

/-- **The pairing of a flux string is the charge times the angle along it**, in every field of angles: the uniform
    links of a twist among them. -/
theorem pairing_fluxString (u : Links G) (q : ℤ) (a : Axis) (s : Site) :
    ∀ n : ℕ, pairing (fluxString q a n s) u = q • along u a n s
  | 0 => by rw [fluxString_zero, pairing_zero, along_zero, smul_zero]
  | n + 1 => by
    rw [fluxString_succ,
      pairing_add_fin u _ _ (finite_fluxString q a s n) (finite_bump a (move a (n : ℤ) s) q),
      pairing_fluxString u q a s n, pairing_bump, along_succ, smul_add]

/-- **The pairing with the transformed angles.** For a site function that vanishes off a finite set, the pairing
    with the angles transformed by it is the pairing with the angles, less the links' divergence paired with the
    site function: a sum by parts. -/
theorem pairing_gauge (u : Links G) (hu : FiniteLinks u) (g : Site → G) (hg : (Function.support g).Finite)
    (E : Flux ℤ) :
    pairing E (gaugeLinks g u) = pairing E u - ∑ᶠ z : Site, divL E z • g z := by
  have hb : ∀ b : Axis, ∑ᶠ z : Site, E b z • gaugeLinks g u b z
      = ∑ᶠ z : Site, E b z • u b z - ∑ᶠ z : Site, (E b z - E b (move b (-1) z)) • g z := by
    intro b
    have hg' : (Function.support fun x => g (moveEquiv b 1 x)).Finite := by
      have := hg.preimage (moveEquiv b 1).injective.injOn
      exact this.subset fun x hx => hx
    have f1 := finite_pair (u b) (hu b) (E b)
    have f2 : (Function.support fun z => E b z • g (move b 1 z)).Finite :=
      finite_pair (fun z => g (moveEquiv b 1 z)) hg' (E b)
    have f3 := finite_pair g hg (E b)
    have f4 := finite_pair g hg (fun z => E b (move b (-1) z))
    have hre : ∑ᶠ z : Site, E b z • g (move b 1 z) = ∑ᶠ z : Site, E b (move b (-1) z) • g z := by
      have h := finsum_comp_equiv (moveEquiv b 1) (f := fun z : Site => E b (move b (-1) z) • g z)
      rw [← h]
      refine finsum_congr fun z => ?_
      show E b z • g (move b 1 z) = E b (move b (-1) (move b 1 z)) • g (move b 1 z)
      rw [move_fwd]
    have e1 : ∑ᶠ z : Site, E b z • gaugeLinks g u b z
        = ∑ᶠ z : Site, E b z • u b z + ∑ᶠ z : Site, E b z • g (move b 1 z) - ∑ᶠ z : Site, E b z • g z := by
      have hfun : (fun z : Site => E b z • gaugeLinks g u b z)
          = fun z => (E b z • u b z + E b z • g (move b 1 z)) - E b z • g z := by
        funext z
        show E b z • (u b z + g (move b 1 z) - g z) = _
        rw [smul_sub, smul_add]
      rw [hfun, finsum_sub_distrib ((f1.union f2).subset (Function.support_add _ _)) f3,
        finsum_add_distrib f1 f2]
    have e2 : ∑ᶠ z : Site, (E b z - E b (move b (-1) z)) • g z
        = ∑ᶠ z : Site, E b z • g z - ∑ᶠ z : Site, E b (move b (-1) z) • g z := by
      rw [← finsum_sub_distrib f3 f4]
      refine finsum_congr fun z => ?_
      rw [sub_smul]
    rw [e1, e2, hre]
    abel
  unfold pairing
  simp only [hb]
  rw [Finset.sum_sub_distrib]
  congr 1
  rw [← finsum_sum_comm Finset.univ (fun z b => (E b z - E b (move b (-1) z)) • g z)
    (fun b _ => finite_pair g hg (fun z => E b z - E b (move b (-1) z)))]
  refine finsum_congr fun z => ?_
  unfold divL
  rw [Finset.sum_smul]

/-- The field `ψ` in the angles `u`, as an amplitude over the walker's site and the links' own field: at the field
    `E` on the links the value is turned by the pairing of `E` with the angles. -/
def wave {S : Spin V} (c : Charge S G) (u : Links G) (ψ : Site → V) : Site → Flux ℤ → V :=
  fun x E => c.act (pairing E u) (ψ x)

/-- **The two files hold one step, on the wave of angles on finitely many links.** `LinkGauss`'s step, which lays
    the string of a charge `q` on the links' own field, takes the wave of the angles `u` to the wave of
    `LinkField`'s step in the link field `u`, for the action of charge `q`. -/
theorem fluxHop_wave (S : Spin V) (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis) (n : ℕ)
    (ψ : Site → V) : fluxHop S q a n (wave c u ψ) = wave c u (linkHop S (scaled c q) u a n ψ) := by
  funext x E
  show S.up a (c.act (pairing (E + fluxString q a n (move a (-(n : ℤ)) x)) u) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (pairing (E - fluxString q a n x) u) (ψ (move a (n : ℤ) x)))
    = c.act (pairing E u) (S.up a (c.act (q • along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (q • -(along u a n x)) (ψ (move a (n : ℤ) x))))
  rw [pairing_add u hu, pairing_sub u hu, pairing_fluxString u, pairing_fluxString u, c.act_map_add,
    c.act_up, c.act_dn, ← c.act_add, ← c.act_add, smul_neg, sub_eq_add_neg]

theorem fluxRun_cons (S : Spin V) (q : ℤ) (s : SubStep) (l : List SubStep) (Ψ : Site → Flux ℤ → V) :
    fluxRun S q (s :: l) Ψ = fluxRun S q l (fluxHop S q s.axis s.size Ψ) := rfl

/-- Any list of steps: a frame, the beat. -/
theorem fluxRun_wave (S : Spin V) (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) :
    ∀ (l : List SubStep) (ψ : Site → V),
      fluxRun S q l (wave c u ψ) = wave c u (linkRun S (scaled c q) u l ψ)
  | [], _ => rfl
  | s :: l, ψ => by
    rw [fluxRun_cons, fluxHop_wave S c q u hu, fluxRun_wave S c q u hu l, linkRun_cons]

/- PLANTED FALSE (must fail): the wave's step claimed for the action of charge 1, whatever the string's charge.
theorem fluxHop_wave_planted (S : Spin V) (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis)
    (n : ℕ) (ψ : Site → V) : fluxHop S q a n (wave c u ψ) = wave c u (linkHop S c u a n ψ) := by
  funext x E
  show S.up a (c.act (pairing (E + fluxString q a n (move a (-(n : ℤ)) x)) u) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (pairing (E - fluxString q a n x) u) (ψ (move a (n : ℤ) x)))
    = c.act (pairing E u) (S.up a (c.act (along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (-(along u a n x)) (ψ (move a (n : ℤ) x))))
  rw [pairing_add u hu, pairing_sub u hu, pairing_fluxString u, pairing_fluxString u, c.act_map_add,
    c.act_up, c.act_dn, ← c.act_add, ← c.act_add, sub_eq_add_neg]
-/

/-- The angle a site function `g` reads off a Gauss function `σ`: minus the sum over the sites of `σ` times `g`. -/
def gaussAngle (g : Site → G) (σ : Site → ℤ) : G := -(∑ᶠ z : Site, σ z • g z)

/-- **The local transformation is the multiplication by the Gauss function.** The field `ψ` of charge `q`
    transformed by the site function `g`, in the angles transformed with it, is as an amplitude over the links' own
    field the wave of `ψ` in the angles, each value turned by the angle `g` reads off its own Gauss function. So
    `LinkField`'s transformation of sites and links is the transformation `LinkGauss`'s constraint generates. The
    angles are on finitely many links, the site function on finitely many sites, the charge counted in whole
    numbers. -/
theorem gauge_is_gaussMul {S : Spin V} (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u)
    (g : Site → G) (hg : (Function.support g).Finite) (ψ : Site → V) :
    wave c (gaugeLinks g u) (gaugeField (scaled c q) g ψ)
      = gaussMul q (fun σ => c.act (gaussAngle g σ)) (wave c u ψ) := by
  funext x E
  show c.act (pairing E (gaugeLinks g u)) (c.act (q • g x) (ψ x))
    = c.act (gaussAngle g (sector q x E)) (c.act (pairing E u) (ψ x))
  have hs : ∑ᶠ z : Site, sector q x E z • g z = ∑ᶠ z : Site, divL E z • g z - q • g x := by
    have f1 := finite_pair g hg (fun z => divL E z)
    have f2 := finite_pair g hg (fun z => if z = x then q else 0)
    have hfun : (fun z : Site => sector q x E z • g z)
        = fun z => divL E z • g z - (if z = x then q else 0) • g z := by
      funext z
      show (divL E z - (if z = x then q else 0)) • g z = _
      rw [sub_smul]
    have hone : ∑ᶠ z : Site, (if z = x then q else 0) • g z = q • g x := by
      rw [finsum_eq_single (fun z : Site => (if z = x then q else 0) • g z) x]
      · show (if x = x then q else 0) • g x = q • g x
        rw [if_pos rfl]
      · intro z hz
        show (if z = x then q else 0) • g z = 0
        rw [if_neg hz, zero_smul]
    rw [hfun, finsum_sub_distrib f1 f2, hone]
  rw [pairing_gauge u hu g hg, ← c.act_add, ← c.act_add]
  unfold gaussAngle
  rw [hs]
  congr 1
  abel

omit [AddCommGroup V] in
/-- The site function that is zero reads the angle zero off every Gauss function. -/
theorem gaussAngle_zero (σ : Site → ℤ) : gaussAngle (fun _ => (0 : G)) σ = 0 := by
  unfold gaussAngle
  have h : (fun z : Site => σ z • (0 : G)) = fun _ => (0 : G) := by
    funext z
    rw [smul_zero]
  rw [h, finsum_zero, neg_zero]

omit [AddCommGroup V] in
/-- **The angles add as the site functions do.** For two site functions that vanish off a finite set of sites, the
    angle their sum reads off a Gauss function is the sum of the two angles. -/
theorem gaussAngle_add (g₁ g₂ : Site → G) (h₁ : (Function.support g₁).Finite)
    (h₂ : (Function.support g₂).Finite) (σ : Site → ℤ) :
    gaussAngle (fun z => g₁ z + g₂ z) σ = gaussAngle g₁ σ + gaussAngle g₂ σ := by
  unfold gaussAngle
  have h : (fun z : Site => σ z • (g₁ z + g₂ z)) = fun z => σ z • g₁ z + σ z • g₂ z := by
    funext z
    rw [smul_add]
  rw [h, finsum_add_distrib (finite_pair g₁ h₁ σ) (finite_pair g₂ h₂ σ), neg_add]

/-- **The multiplications by the Gauss function compose as the site functions add.** So the site functions that
    vanish off a finite set act on the amplitudes, each by the multiplication `gauge_is_gaussMul` names. -/
theorem gaussMul_gaussAngle_add {S : Spin V} (c : Charge S G) (q : ℤ) (g₁ g₂ : Site → G)
    (h₁ : (Function.support g₁).Finite) (h₂ : (Function.support g₂).Finite) (Ψ : Site → Flux ℤ → V) :
    gaussMul q (fun σ => c.act (gaussAngle (fun z => g₁ z + g₂ z) σ)) Ψ
      = gaussMul q (fun σ => c.act (gaussAngle g₁ σ)) (gaussMul q (fun σ => c.act (gaussAngle g₂ σ)) Ψ) := by
  funext x E
  show c.act (gaussAngle (fun z => g₁ z + g₂ z) (sector q x E)) (Ψ x E)
    = c.act (gaussAngle g₁ (sector q x E)) (c.act (gaussAngle g₂ (sector q x E)) (Ψ x E))
  rw [gaussAngle_add g₁ g₂ h₁ h₂, c.act_add]

/-- The step commutes with the multiplication by the angle any site function reads off the Gauss function:
    `LinkGauss.fluxHop_gauge` at `gaussAngle g`. It asks nothing of `g`. That multiplication is `LinkField`'s
    transformation on the waves where `g` and the angles vanish off a finite set (`gauge_is_gaussMul`) and, for
    every `g` and every angles, at the fields on finitely many links (`gauge_is_gaussMul_fin`). -/
theorem fluxHop_gaussAngle (S : Spin V) (c : Charge S G) (q : ℤ) (g : Site → G) (a : Axis) (n : ℕ)
    (Ψ : Site → Flux ℤ → V) :
    fluxHop S q a n (gaussMul q (fun σ => c.act (gaussAngle g σ)) Ψ)
      = gaussMul q (fun σ => c.act (gaussAngle g σ)) (fluxHop S q a n Ψ) :=
  fluxHop_gauge S c q (gaussAngle g) a n Ψ

/-- **The transformation the constraint generates passes through the step.** Angles on finitely many links, a
    site function on finitely many sites, a charge `q` counted in whole numbers: the step of the transformed field's
    wave in the transformed angles is the multiplication by the Gauss function on the step of the field's wave. -/
theorem gauss_generates_gauge (S : Spin V) (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u)
    (g : Site → G) (hg : (Function.support g).Finite) (a : Axis) (n : ℕ) (ψ : Site → V) :
    fluxHop S q a n (wave c (gaugeLinks g u) (gaugeField (scaled c q) g ψ))
      = gaussMul q (fun σ => c.act (gaussAngle g σ)) (fluxHop S q a n (wave c u ψ)) := by
  rw [gauge_is_gaussMul c q u hu g hg ψ]
  exact fluxHop_gaussAngle S c q g a n (wave c u ψ)

end Dual

/-! ### The same in every angles, at a field on finitely many links

`fluxHop_wave`, `gauge_is_gaussMul` and `gauss_generates_gauge` are equations of amplitudes over every field on the
links, and they ask the angles and the site function to vanish off a finite set. At one field on the links that is
on finitely many of them they ask nothing of the angles and nothing of the site function: a uniform angle, the field
of a twist, and a ramp among them. -/

section DualFin

theorem finite_pair_left {G : Type} [AddCommGroup G] (e : Site → ℤ) (he : (Function.support e).Finite)
    (v : Site → G) : (Function.support fun z => e z • v z).Finite := by
  refine he.subset fun z hz => ?_
  rw [Function.mem_support] at hz ⊢
  intro hc
  exact hz (by rw [hc, zero_smul])

theorem finite_fieldSub (e₁ e₂ : Site → ℤ) (h₁ : (Function.support e₁).Finite)
    (h₂ : (Function.support e₂).Finite) : (Function.support fun z => e₁ z - e₂ z).Finite := by
  refine (h₁.union h₂).subset fun z hz => ?_
  rw [Function.mem_support] at hz
  by_contra hc
  have h1 : e₁ z = 0 := by
    by_contra h
    exact hc ((Set.mem_union _ _ _).mpr (Or.inl (Function.mem_support.mpr h)))
  have h2 : e₂ z = 0 := by
    by_contra h
    exact hc ((Set.mem_union _ _ _).mpr (Or.inr (Function.mem_support.mpr h)))
  exact hz (by rw [h1, h2, sub_zero])

theorem finite_fieldShift (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) (b : Axis) :
    (Function.support fun z => E b (moveEquiv b (-1) z)).Finite := by
  have := (hE b).preimage (moveEquiv b (-1)).injective.injOn
  exact this.subset fun x hx => hx

theorem finite_divL (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) :
    (Function.support fun z => divL E z).Finite := by
  have hu : (⋃ b : Axis,
      (Function.support (E b) ∪ Function.support fun z => E b (moveEquiv b (-1) z))).Finite :=
    Set.finite_iUnion fun b => (hE b).union (finite_fieldShift E hE b)
  refine hu.subset fun z hz => ?_
  rw [Function.mem_support] at hz
  by_contra hc
  apply hz
  unfold divL
  refine Finset.sum_eq_zero fun b _ => ?_
  have h1 : E b z = 0 := by
    by_contra h
    exact hc (Set.mem_iUnion.mpr ⟨b, (Set.mem_union _ _ _).mpr (Or.inl (Function.mem_support.mpr h))⟩)
  have h2 : E b (move b (-1) z) = 0 := by
    by_contra h
    exact hc (Set.mem_iUnion.mpr ⟨b, (Set.mem_union _ _ _).mpr (Or.inr (Function.mem_support.mpr h))⟩)
  rw [h1, h2, sub_zero]

/-- A field on finitely many links with a string laid on it is on finitely many links. -/
theorem finite_add_string (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) (q : ℤ) (a : Axis) (n : ℕ)
    (s : Site) : ∀ b, (Function.support ((E + fluxString q a n s) b)).Finite := fun b =>
  ((hE b).union (finite_fluxString q a s n b)).subset (Function.support_add (E b) (fluxString q a n s b))

/-- And with a string taken off it. -/
theorem finite_sub_string (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) (q : ℤ) (a : Axis) (n : ℕ)
    (s : Site) : ∀ b, (Function.support ((E - fluxString q a n s) b)).Finite := fun b =>
  ((hE b).union (finite_fluxString q a s n b)).subset (Function.support_sub (E b) (fluxString q a n s b))

/-- The pairing of a difference of two fields on finitely many links, whatever the angles. -/
theorem pairing_sub_fin {G : Type} [AddCommGroup G] (u : Links G) (E F : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) (hF : ∀ b, (Function.support (F b)).Finite) :
    pairing (E - F) u = pairing E u - pairing F u := by
  unfold pairing
  rw [← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← finsum_sub_distrib (finite_pair_left (E b) (hE b) (u b)) (finite_pair_left (F b) (hF b) (u b))]
  refine finsum_congr fun z => ?_
  show (E b z - F b z) • u b z = E b z • u b z - F b z • u b z
  rw [sub_smul]

/-- **The two files hold one step in every angles**, at a field on finitely many links: `fluxHop_wave` with no
    hypothesis on the angles, a uniform angle, the field of a twist, among them. -/
theorem fluxHop_wave_fin {V G : Type} [AddCommGroup V] [AddCommGroup G] (S : Spin V) (c : Charge S G) (q : ℤ)
    (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    fluxHop S q a n (wave c u ψ) x E = wave c u (linkHop S (scaled c q) u a n ψ) x E := by
  show S.up a (c.act (pairing (E + fluxString q a n (move a (-(n : ℤ)) x)) u) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (pairing (E - fluxString q a n x) u) (ψ (move a (n : ℤ) x)))
    = c.act (pairing E u) (S.up a (c.act (q • along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (q • -(along u a n x)) (ψ (move a (n : ℤ) x))))
  rw [pairing_add_fin u _ _ hE (finite_fluxString q a _ n), pairing_sub_fin u _ _ hE (finite_fluxString q a x n),
    pairing_fluxString u, pairing_fluxString u, c.act_map_add,
    c.act_up, c.act_dn, ← c.act_add, ← c.act_add, smul_neg, sub_eq_add_neg]

/-- Two amplitudes that agree at every field on finitely many links agree there after the step. -/
theorem fluxHop_congr_fin {V : Type} [AddCommGroup V] (S : Spin V) (q : ℤ) (a : Axis) (n : ℕ)
    (Ψ₁ Ψ₂ : Site → Flux ℤ → V)
    (h : ∀ (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) → Ψ₁ x E = Ψ₂ x E)
    (x : Site) (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) :
    fluxHop S q a n Ψ₁ x E = fluxHop S q a n Ψ₂ x E := by
  show S.up a (Ψ₁ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x)))
      + S.dn a (Ψ₁ (move a (n : ℤ) x) (E - fluxString q a n x))
    = S.up a (Ψ₂ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x)))
      + S.dn a (Ψ₂ (move a (n : ℤ) x) (E - fluxString q a n x))
  rw [h _ _ (finite_add_string E hE q a n (move a (-(n : ℤ)) x)), h _ _ (finite_sub_string E hE q a n x)]

/-- And after any list of steps. -/
theorem fluxRun_congr_fin {V : Type} [AddCommGroup V] (S : Spin V) (q : ℤ) :
    ∀ (l : List SubStep) (Ψ₁ Ψ₂ : Site → Flux ℤ → V),
      (∀ (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) → Ψ₁ x E = Ψ₂ x E) →
      ∀ (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) →
        fluxRun S q l Ψ₁ x E = fluxRun S q l Ψ₂ x E
  | [], _, _, h => h
  | s :: l, Ψ₁, Ψ₂, h => by
    intro x E hE
    rw [fluxRun_cons, fluxRun_cons]
    exact fluxRun_congr_fin S q l _ _ (fluxHop_congr_fin S q s.axis s.size Ψ₁ Ψ₂ h) x E hE

/-- **Any list of steps, in every angles**: a frame, the beat, at a field on finitely many links. -/
theorem fluxRun_wave_fin {V G : Type} [AddCommGroup V] [AddCommGroup G] (S : Spin V) (c : Charge S G) (q : ℤ)
    (u : Links G) :
    ∀ (l : List SubStep) (ψ : Site → V) (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) →
      fluxRun S q l (wave c u ψ) x E = wave c u (linkRun S (scaled c q) u l ψ) x E
  | [], _, _, _, _ => rfl
  | s :: l, ψ, x, E, hE => by
    rw [fluxRun_cons, linkRun_cons, ← fluxRun_wave_fin S c q u l _ x E hE]
    exact fluxRun_congr_fin S q l _ _ (fun y F hF => fluxHop_wave_fin S c q u s.axis s.size ψ y F hF) x E hE

/-- `pairing_gauge` at a field on finitely many links: nothing is asked of the angles or of the site function. -/
theorem pairing_gauge_fin {G : Type} [AddCommGroup G] (u : Links G) (g : Site → G) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    pairing E (gaugeLinks g u) = pairing E u - ∑ᶠ z : Site, divL E z • g z := by
  have hb : ∀ b : Axis, ∑ᶠ z : Site, E b z • gaugeLinks g u b z
      = ∑ᶠ z : Site, E b z • u b z - ∑ᶠ z : Site, (E b z - E b (move b (-1) z)) • g z := by
    intro b
    have f1 : (Function.support fun z => E b z • u b z).Finite :=
      finite_pair_left (E b) (hE b) (u b)
    have f2 : (Function.support fun z => E b z • g (move b 1 z)).Finite :=
      finite_pair_left (E b) (hE b) (fun z => g (move b 1 z))
    have f3 : (Function.support fun z => E b z • g z).Finite :=
      finite_pair_left (E b) (hE b) g
    have f4 : (Function.support fun z => E b (move b (-1) z) • g z).Finite :=
      finite_pair_left (fun z => E b (moveEquiv b (-1) z)) (finite_fieldShift E hE b) g
    have hre : ∑ᶠ z : Site, E b z • g (move b 1 z) = ∑ᶠ z : Site, E b (move b (-1) z) • g z := by
      have h := finsum_comp_equiv (moveEquiv b 1) (f := fun z : Site => E b (move b (-1) z) • g z)
      rw [← h]
      refine finsum_congr fun z => ?_
      show E b z • g (move b 1 z) = E b (move b (-1) (move b 1 z)) • g (move b 1 z)
      rw [move_fwd]
    have e1 : ∑ᶠ z : Site, E b z • gaugeLinks g u b z
        = ∑ᶠ z : Site, E b z • u b z + ∑ᶠ z : Site, E b z • g (move b 1 z) - ∑ᶠ z : Site, E b z • g z := by
      have hfun : (fun z : Site => E b z • gaugeLinks g u b z)
          = fun z => (E b z • u b z + E b z • g (move b 1 z)) - E b z • g z := by
        funext z
        show E b z • (u b z + g (move b 1 z) - g z) = _
        rw [smul_sub, smul_add]
      rw [hfun, finsum_sub_distrib ((f1.union f2).subset (Function.support_add _ _)) f3,
        finsum_add_distrib f1 f2]
    have e2 : ∑ᶠ z : Site, (E b z - E b (move b (-1) z)) • g z
        = ∑ᶠ z : Site, E b z • g z - ∑ᶠ z : Site, E b (move b (-1) z) • g z := by
      rw [← finsum_sub_distrib f3 f4]
      refine finsum_congr fun z => ?_
      rw [sub_smul]
    rw [e1, e2, hre]
    abel
  unfold pairing
  simp only [hb]
  rw [Finset.sum_sub_distrib]
  congr 1
  rw [← finsum_sum_comm Finset.univ (fun z b => (E b z - E b (move b (-1) z)) • g z)
    (fun b _ => finite_pair_left (fun z => E b z - E b (move b (-1) z))
      (finite_fieldSub (E b) (fun z => E b (moveEquiv b (-1) z)) (hE b) (finite_fieldShift E hE b)) g)]
  refine finsum_congr fun z => ?_
  unfold divL
  rw [Finset.sum_smul]

/-- **The local transformation is the multiplication by the Gauss function, in every angles and for every site
    function**, at a field on finitely many links. `gauge_is_gaussMul` with the finiteness on the links' own field:
    nothing is asked of the angles, a uniform angle among them, and nothing of the site function, a ramp among
    them. -/
theorem gauge_is_gaussMul_fin {V G : Type} [AddCommGroup V] [AddCommGroup G] {S : Spin V}
    (c : Charge S G) (q : ℤ) (u : Links G) (g : Site → G) (ψ : Site → V) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    wave c (gaugeLinks g u) (gaugeField (scaled c q) g ψ) x E
      = gaussMul q (fun σ => c.act (gaussAngle g σ)) (wave c u ψ) x E := by
  show c.act (pairing E (gaugeLinks g u)) (c.act (q • g x) (ψ x))
    = c.act (gaussAngle g (sector q x E)) (c.act (pairing E u) (ψ x))
  have hs : ∑ᶠ z : Site, sector q x E z • g z = ∑ᶠ z : Site, divL E z • g z - q • g x := by
    have f1 : (Function.support fun z => divL E z • g z).Finite :=
      finite_pair_left (fun z => divL E z) (finite_divL E hE) g
    have f2 : (Function.support fun z : Site => (if z = x then q else 0) • g z).Finite := by
      refine (Set.finite_singleton x).subset fun z hz => ?_
      rw [Function.mem_support] at hz
      rw [Set.mem_singleton_iff]
      by_contra hc
      exact hz (by rw [if_neg hc, zero_smul])
    have hfun : (fun z : Site => sector q x E z • g z)
        = fun z => divL E z • g z - (if z = x then q else 0) • g z := by
      funext z
      show (divL E z - (if z = x then q else 0)) • g z = _
      rw [sub_smul]
    have hone : ∑ᶠ z : Site, (if z = x then q else 0) • g z = q • g x := by
      rw [finsum_eq_single (fun z : Site => (if z = x then q else 0) • g z) x]
      · show (if x = x then q else 0) • g x = q • g x
        rw [if_pos rfl]
      · intro z hz
        show (if z = x then q else 0) • g z = 0
        rw [if_neg hz, zero_smul]
    rw [hfun, finsum_sub_distrib f1 f2, hone]
  rw [pairing_gauge_fin u g E hE, ← c.act_add, ← c.act_add]
  unfold gaussAngle
  rw [hs]
  congr 1
  abel

/- PLANTED FALSE (must fail): the field transformed with charge 1, whatever the charge `q` the constraint counts.
theorem gauge_is_gaussMul_fin_planted {V G : Type} [AddCommGroup V] [AddCommGroup G] {S : Spin V}
    (c : Charge S G) (q : ℤ) (u : Links G) (g : Site → G) (ψ : Site → V) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    wave c (gaugeLinks g u) (gaugeField c g ψ) x E
      = gaussMul q (fun σ => c.act (gaussAngle g σ)) (wave c u ψ) x E := by
  show c.act (pairing E (gaugeLinks g u)) (c.act (g x) (ψ x))
    = c.act (gaussAngle g (sector q x E)) (c.act (pairing E u) (ψ x))
  have hs : ∑ᶠ z : Site, sector q x E z • g z = ∑ᶠ z : Site, divL E z • g z - q • g x := by
    have f1 : (Function.support fun z => divL E z • g z).Finite :=
      finite_pair_left (fun z => divL E z) (finite_divL E hE) g
    have f2 : (Function.support fun z : Site => (if z = x then q else 0) • g z).Finite := by
      refine (Set.finite_singleton x).subset fun z hz => ?_
      rw [Function.mem_support] at hz
      rw [Set.mem_singleton_iff]
      by_contra hc
      exact hz (by rw [if_neg hc, zero_smul])
    have hfun : (fun z : Site => sector q x E z • g z)
        = fun z => divL E z • g z - (if z = x then q else 0) • g z := by
      funext z
      show (divL E z - (if z = x then q else 0)) • g z = _
      rw [sub_smul]
    have hone : ∑ᶠ z : Site, (if z = x then q else 0) • g z = q • g x := by
      rw [finsum_eq_single (fun z : Site => (if z = x then q else 0) • g z) x]
      · show (if x = x then q else 0) • g x = q • g x
        rw [if_pos rfl]
      · intro z hz
        show (if z = x then q else 0) • g z = 0
        rw [if_neg hz, zero_smul]
    rw [hfun, finsum_sub_distrib f1 f2, hone]
  rw [pairing_gauge_fin u g E hE, ← c.act_add, ← c.act_add]
  unfold gaussAngle
  rw [hs]
  congr 1
  abel
-/

/-- **The transformation the constraint generates passes through the step, in every angles and for every site
    function**, at a field on finitely many links. -/
theorem gauss_generates_gauge_fin {V G : Type} [AddCommGroup V] [AddCommGroup G] (S : Spin V) (c : Charge S G)
    (q : ℤ) (u : Links G) (g : Site → G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    fluxHop S q a n (wave c (gaugeLinks g u) (gaugeField (scaled c q) g ψ)) x E
      = gaussMul q (fun σ => c.act (gaussAngle g σ)) (fluxHop S q a n (wave c u ψ)) x E := by
  rw [fluxHop_congr_fin S q a n _ _ (fun y F hF => gauge_is_gaussMul_fin c q u g ψ y F hF) x E hE]
  exact congrFun (congrFun (fluxHop_gaussAngle S c q g a n (wave c u ψ)) x) E

end DualFin

/-! ## 2. The read's hops, with the links' own field -/

section FluxCarry

variable {V : Type} [AddCommGroup V] {A : Type} [AddCommGroup A]

/-- The amplitude carried forward over `n` links along `a`: the string its charge lays is taken off the links. -/
def fluxCarryFwd (q : A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fun x E => Ψ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x))

/-- The amplitude carried back over `n` links along `a`. -/
def fluxCarryBack (q : A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fun x E => Ψ (move a (n : ℤ) x) (E - fluxString q a n x)

/-- The step with the links' own field is the spin rule on the two carried amplitudes. -/
theorem fluxHop_parts (S : Spin V) (q : A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) (x : Site) (E : Flux A) :
    fluxHop S q a n Ψ x E = S.up a (fluxCarryFwd q a n Ψ x E) + S.dn a (fluxCarryBack q a n Ψ x E) := rfl

omit [AddCommGroup V] in
theorem fluxCarryFwd_gaussMul (q : A) (φ : (Site → A) → V → V) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) :
    fluxCarryFwd q a n (gaussMul q φ Ψ) = gaussMul q φ (fluxCarryFwd q a n Ψ) := by
  funext x E
  simp only [fluxCarryFwd, gaussMul]
  rw [sector_fwd]

omit [AddCommGroup V] in
theorem fluxCarryBack_gaussMul (q : A) (φ : (Site → A) → V → V) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) :
    fluxCarryBack q a n (gaussMul q φ Ψ) = gaussMul q φ (fluxCarryBack q a n Ψ) := by
  funext x E
  simp only [fluxCarryBack, gaussMul]
  rw [sector_back]

/-- Twice the read's turn with the read's hop `m` half-cells, with the links' own field: `LinkTurn.twiceTurn`'s
    form. -/
def fluxTwiceTurn (q : A) (a : Axis) (m : ℕ) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fun x E => (Ψ x E + Ψ x E) - (fluxCarryFwd q a m Ψ x E + fluxCarryBack q a m Ψ x E)

/-- **The read built of hops commutes with every additive function of the Gauss constraint.** -/
theorem fluxTwiceTurn_gaussMul (q : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w) (a : Axis) (m : ℕ) (Ψ : Site → Flux A → V) :
    fluxTwiceTurn q a m (gaussMul q φ Ψ) = gaussMul q φ (fluxTwiceTurn q a m Ψ) := by
  have hsub : ∀ σ v w, φ σ (v - w) = φ σ v - φ σ w := fun σ v w =>
    map_sub (AddMonoidHom.mk' (φ σ) (hadd σ)) v w
  funext x E
  have hf := congrFun (congrFun (fluxCarryFwd_gaussMul q φ a m Ψ) x) E
  have hb := congrFun (congrFun (fluxCarryBack_gaussMul q φ a m Ψ) x) E
  show (gaussMul q φ Ψ x E + gaussMul q φ Ψ x E)
      - (fluxCarryFwd q a m (gaussMul q φ Ψ) x E + fluxCarryBack q a m (gaussMul q φ Ψ) x E)
    = φ (sector q x E) ((Ψ x E + Ψ x E) - (fluxCarryFwd q a m Ψ x E + fluxCarryBack q a m Ψ x E))
  rw [hf, hb, hsub, hadd, hadd]
  rfl

omit [AddCommGroup V] in
/-- **Any list of moves that each commute with a function of the Gauss constraint commutes with it.** -/
theorem fluxMoves_gaussMul (q : A) (φ : (Site → A) → V → V)
    (l : List ((Site → Flux A → V) → (Site → Flux A → V)))
    (hl : ∀ T ∈ l, ∀ Ψ, T (gaussMul q φ Ψ) = gaussMul q φ (T Ψ)) (Ψ : Site → Flux A → V) :
    l.foldl (fun Φ T => T Φ) (gaussMul q φ Ψ) = gaussMul q φ (l.foldl (fun Φ T => T Φ) Ψ) := by
  induction l generalizing Ψ with
  | nil => rfl
  | cons T l ih =>
    show l.foldl (fun Φ T => T Φ) (T (gaussMul q φ Ψ)) = gaussMul q φ (l.foldl (fun Φ T => T Φ) (T Ψ))
    rw [hl T List.mem_cons_self Ψ]
    exact ih (fun T' hT' => hl T' (List.mem_cons_of_mem T hT')) (T Ψ)

/-- **Twice the turn, as a map, takes a constant amplitude to zero.** So it is the read's turn and not a read that
    keeps a share: that read is `fluxShare`. -/
theorem fluxTwiceTurn_const (q : A) (a : Axis) (m : ℕ) (v : V) :
    fluxTwiceTurn q a m (fun (_ : Site) (_ : Flux A) => v) = fun _ _ => 0 := by
  funext x E
  show (v + v) - (v + v) = 0
  exact sub_self _

/-- **The sum of two moves that commute with an additive function of the Gauss constraint commutes with it.** -/
theorem fluxAdd_gaussMul (q : A) (φ : (Site → A) → V → V) (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (T₁ T₂ : (Site → Flux A → V) → (Site → Flux A → V))
    (h₁ : ∀ Ψ, T₁ (gaussMul q φ Ψ) = gaussMul q φ (T₁ Ψ)) (h₂ : ∀ Ψ, T₂ (gaussMul q φ Ψ) = gaussMul q φ (T₂ Ψ))
    (Ψ : Site → Flux A → V) :
    (fun x E => T₁ (gaussMul q φ Ψ) x E + T₂ (gaussMul q φ Ψ) x E)
      = gaussMul q φ (fun x E => T₁ Ψ x E + T₂ Ψ x E) := by
  funext x E
  rw [h₁, h₂]
  show φ (sector q x E) (T₁ Ψ x E) + φ (sector q x E) (T₂ Ψ x E) = φ (sector q x E) (T₁ Ψ x E + T₂ Ψ x E)
  rw [hadd]

/-- **The difference of two moves that commute commutes.** -/
theorem fluxSub_gaussMul (q : A) (φ : (Site → A) → V → V) (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (T₁ T₂ : (Site → Flux A → V) → (Site → Flux A → V))
    (h₁ : ∀ Ψ, T₁ (gaussMul q φ Ψ) = gaussMul q φ (T₁ Ψ)) (h₂ : ∀ Ψ, T₂ (gaussMul q φ Ψ) = gaussMul q φ (T₂ Ψ))
    (Ψ : Site → Flux A → V) :
    (fun x E => T₁ (gaussMul q φ Ψ) x E - T₂ (gaussMul q φ Ψ) x E)
      = gaussMul q φ (fun x E => T₁ Ψ x E - T₂ Ψ x E) := by
  funext x E
  rw [h₁, h₂]
  show φ (sector q x E) (T₁ Ψ x E) - φ (sector q x E) (T₂ Ψ x E) = φ (sector q x E) (T₁ Ψ x E - T₂ Ψ x E)
  exact (map_sub (AddMonoidHom.mk' (φ (sector q x E)) (hadd (sector q x E))) _ _).symm

section Share

variable {Rg : Type} [Semiring Rg] [Module Rg V]

/-- The read that takes a share: the amplitude less the number `z` times twice the read's turn at the read's hop
    `m`. On a complex space, in given angles, `z = s/2` takes the share `s` of `LinkTurn.turn`
    (`linkShare_turn`). -/
def fluxShare (z : Rg) (q : A) (a : Axis) (m : ℕ) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fun x E => Ψ x E - z • fluxTwiceTurn q a m Ψ x E

/-- **The read that takes a share commutes with every additive function of the Gauss constraint that passes the
    share's number.** -/
theorem fluxShare_gaussMul (z : Rg) (q : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w) (hz : ∀ σ v, φ σ (z • v) = z • φ σ v)
    (a : Axis) (m : ℕ) (Ψ : Site → Flux A → V) :
    fluxShare z q a m (gaussMul q φ Ψ) = gaussMul q φ (fluxShare z q a m Ψ) := by
  funext x E
  have ht := congrFun (congrFun (fluxTwiceTurn_gaussMul q φ hadd a m Ψ) x) E
  have hsub : ∀ v w, φ (sector q x E) (v - w) = φ (sector q x E) v - φ (sector q x E) w := fun v w =>
    map_sub (AddMonoidHom.mk' (φ (sector q x E)) (hadd (sector q x E))) v w
  show gaussMul q φ Ψ x E - z • fluxTwiceTurn q a m (gaussMul q φ Ψ) x E
    = φ (sector q x E) (Ψ x E - z • fluxTwiceTurn q a m Ψ x E)
  rw [ht, hsub, hz]
  rfl

/-- One sub-step with its reads, on the amplitude over the links' own field: the travel, then the read that takes
    the share `z` of twice the turn at the read's hop `m s`, built of hops with their strings, then an on-site
    read. The read's hop is a parameter; the spine's read is `m s = 2 * s.size`, by the spine's unit
    (`StraightLine.wave_frame_re`, `Forced.corner_phase`, `Forced.Phi_corner`), which
    `LinkTurn.turn_is_gturn_at_twice` carries to this grid. -/
def fluxStepRead (S : Spin V) (q : A) (z : Rg) (m : SubStep → ℕ) (R : Site → V → V) (s : SubStep)
    (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fluxRead R (fluxShare z q s.axis (m s) (fluxHop S q s.axis s.size Ψ))

/-- **The beat with its reads commutes with the Gauss constraint.** One walker over the links' own field: the
    travel's sub-steps, each with the read that takes a share at the read's hop and an on-site read. For every `φ`
    additive, commuting with the spin rule, passing the share's number and commuting with the on-site read, the
    multiplication by `φ` of the Gauss function commutes with any list of sub-steps: a frame, the beat. -/
theorem fluxBeatRead_gaussMul (S : Spin V) (q : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (z : Rg) (hz : ∀ σ v, φ σ (z • v) = z • φ σ v) (m : SubStep → ℕ)
    (R : Site → V → V) (hR : ∀ σ x v, R x (φ σ v) = φ σ (R x v)) (l : List SubStep) (Ψ : Site → Flux A → V) :
    l.foldl (fun Φ s => fluxStepRead S q z m R s Φ) (gaussMul q φ Ψ)
      = gaussMul q φ (l.foldl (fun Φ s => fluxStepRead S q z m R s Φ) Ψ) := by
  refine fold_commutes (gaussMul q φ) (fun s => fluxStepRead S q z m R s) (fun s Ψ => ?_) l Ψ
  show fluxRead R (fluxShare z q s.axis (m s) (fluxHop S q s.axis s.size (gaussMul q φ Ψ)))
    = gaussMul q φ (fluxRead R (fluxShare z q s.axis (m s) (fluxHop S q s.axis s.size Ψ)))
  rw [fluxHop_gaussMul S q φ hadd hup hdn, fluxShare_gaussMul z q φ hadd hz, fluxRead_gaussMul q φ R hR]

end Share

end FluxCarry

section FluxCarryWave

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- On the wave, the amplitude carried forward is `LinkTurn`'s field carried forward in the link field. -/
theorem fluxCarryFwd_wave {S : Spin V} (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis)
    (n : ℕ) (ψ : Site → V) :
    fluxCarryFwd q a n (wave c u ψ) = wave c u (carryFwd (scaled c q) u a n ψ) := by
  funext x E
  show c.act (pairing (E + fluxString q a n (move a (-(n : ℤ)) x)) u) (ψ (move a (-(n : ℤ)) x))
    = c.act (pairing E u) (c.act (q • along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))
  rw [pairing_add u hu, pairing_fluxString u, ← c.act_add]

theorem fluxCarryBack_wave {S : Spin V} (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis)
    (n : ℕ) (ψ : Site → V) :
    fluxCarryBack q a n (wave c u ψ) = wave c u (carryBack (scaled c q) u a n ψ) := by
  funext x E
  show c.act (pairing (E - fluxString q a n x) u) (ψ (move a (n : ℤ) x))
    = c.act (pairing E u) (c.act (q • -(along u a n x)) (ψ (move a (n : ℤ) x)))
  rw [pairing_sub u hu, pairing_fluxString u, ← c.act_add, smul_neg, sub_eq_add_neg]

/-- **On the wave, the read built of hops with the links' own field is `LinkTurn`'s read in the link field.** -/
theorem fluxTwiceTurn_wave {S : Spin V} (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis)
    (m : ℕ) (ψ : Site → V) :
    fluxTwiceTurn q a m (wave c u ψ) = wave c u (twiceTurn (scaled c q) u a m ψ) := by
  funext x E
  have hf := congrFun (congrFun (fluxCarryFwd_wave c q u hu a m ψ) x) E
  have hb := congrFun (congrFun (fluxCarryBack_wave c q u hu a m ψ) x) E
  show (wave c u ψ x E + wave c u ψ x E)
      - (fluxCarryFwd q a m (wave c u ψ) x E + fluxCarryBack q a m (wave c u ψ) x E)
    = c.act (pairing E u) ((ψ x + ψ x)
      - (carryFwd (scaled c q) u a m ψ x + carryBack (scaled c q) u a m ψ x))
  rw [hf, hb, sub_eq_add_neg, sub_eq_add_neg, c.act_map_add, act_neg_value, c.act_map_add, c.act_map_add]
  rfl

/-- On the wave, an on-site read that commutes with the charge's action is the on-site read of the field. -/
theorem fluxRead_wave {S : Spin V} (c : Charge S G) (u : Links G) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) (ψ : Site → V) :
    fluxRead R (wave c u ψ) = wave c u (onSite R ψ) := by
  funext x E
  exact hR x (pairing E u) (ψ x)

section ShareWave

variable {Rg : Type} [Semiring Rg] [Module Rg V]

/-- The read that takes a share, in a link field: the field less the number `z` times `LinkTurn.twiceTurn`. -/
def linkShare {S : Spin V} (c : Charge S G) (z : Rg) (u : Links G) (a : Axis) (m : ℕ) (ψ : Site → V) : Site → V :=
  fun x => ψ x - z • twiceTurn c u a m ψ x

/-- **On the wave, the read that takes a share is `LinkTurn`'s in the link field**, for angles on finitely many links
    and a charge whose action passes the share's number. -/
theorem fluxShare_wave {S : Spin V} (c : Charge S G) (z : Rg) (hz : ∀ g v, c.act g (z • v) = z • c.act g v)
    (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis) (m : ℕ) (ψ : Site → V) :
    fluxShare z q a m (wave c u ψ) = wave c u (linkShare (scaled c q) z u a m ψ) := by
  funext x E
  have ht := congrFun (congrFun (fluxTwiceTurn_wave c q u hu a m ψ) x) E
  show wave c u ψ x E - z • fluxTwiceTurn q a m (wave c u ψ) x E
    = c.act (pairing E u) (ψ x - z • twiceTurn (scaled c q) u a m ψ x)
  rw [ht, sub_eq_add_neg, sub_eq_add_neg, c.act_map_add, act_neg_value, hz]
  rfl

/-- One sub-step with its reads, in a link field: the travel, the read that takes a share at the read's hop with
    the link on its hops, an on-site read. -/
def linkStepRead (S : Spin V) (c : Charge S G) (z : Rg) (m : SubStep → ℕ) (R : Site → V → V) (u : Links G)
    (s : SubStep) (ψ : Site → V) : Site → V :=
  onSite R (linkShare c z u s.axis (m s) (linkHop S c u s.axis s.size ψ))

/-- **On the wave, the step with its reads is the link field's step with its reads**, for angles on finitely many links
    and a charge whose action passes the share's number and commutes with the on-site read. -/
theorem fluxStepRead_wave (S : Spin V) (c : Charge S G) (z : Rg) (hz : ∀ g v, c.act g (z • v) = z • c.act g v)
    (q : ℤ) (u : Links G) (hu : FiniteLinks u) (m : SubStep → ℕ) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) (s : SubStep) (ψ : Site → V) :
    fluxStepRead S q z m R s (wave c u ψ) = wave c u (linkStepRead S (scaled c q) z m R u s ψ) := by
  show fluxRead R (fluxShare z q s.axis (m s) (fluxHop S q s.axis s.size (wave c u ψ))) = _
  rw [fluxHop_wave S c q u hu, fluxShare_wave c z hz q u hu, fluxRead_wave c u R hR]
  rfl

/-- **On the wave, the beat with its reads is the link field's**, for angles on finitely many links and a charge whose
    action passes the share's number and commutes with the on-site read. Any list of sub-steps: the amplitude's beat
    with its reads, on the wave of the angles `u`, is the wave of the field's beat with its reads in the link field
    `u`. With `fluxRun_wave` this is the read's half of the join of the two files. -/
theorem fluxBeatRead_wave (S : Spin V) (c : Charge S G) (z : Rg) (hz : ∀ g v, c.act g (z • v) = z • c.act g v)
    (q : ℤ) (u : Links G) (hu : FiniteLinks u) (m : SubStep → ℕ) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) :
    ∀ (l : List SubStep) (ψ : Site → V),
      l.foldl (fun Φ s => fluxStepRead S q z m R s Φ) (wave c u ψ)
        = wave c u (l.foldl (fun φ s => linkStepRead S (scaled c q) z m R u s φ) ψ)
  | [], _ => rfl
  | s :: l, ψ => by
    show l.foldl (fun Φ s => fluxStepRead S q z m R s Φ) (fluxStepRead S q z m R s (wave c u ψ)) = _
    rw [fluxStepRead_wave S c z hz q u hu m R hR s ψ]
    exact fluxBeatRead_wave S c z hz q u hu m R hR l _

/-- The read that takes a share is covariant in every link field, for a charge whose action passes the share's
    number. -/
theorem covariant_share {S : Spin V} (c : Charge S G) (z : Rg) (hz : ∀ g (v : V), c.act g (z • v) = z • c.act g v)
    (a : Axis) (m : ℕ) : Covariant c (fun u => linkShare c z u a m) :=
  covariant_sub c (fun _ ψ => ψ) (fun u ψ => onSite (fun _ v => z • v) (twiceTurn c u a m ψ)) (covariant_id c)
    (covariant_onSite c (fun _ v => z • v) (fun _ g v => (hz g v).symm) _ (covariant_twiceTurn c a m))

/-- One sub-step with its reads, the travel, the read that takes a share and the on-site read, is covariant in every
    link field, for a charge whose action passes the share's number and commutes with the on-site read. -/
theorem covariant_stepRead (S : Spin V) (c : Charge S G) (z : Rg)
    (hz : ∀ g (v : V), c.act g (z • v) = z • c.act g v) (m : SubStep → ℕ) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) (s : SubStep) :
    Covariant c (fun u => linkStepRead S c z m R u s) := by
  intro g u ψ
  show onSite R (linkShare c z (gaugeLinks g u) s.axis (m s)
      (linkHop S c (gaugeLinks g u) s.axis s.size (gaugeField c g ψ)))
    = gaugeField c g (onSite R (linkShare c z u s.axis (m s) (linkHop S c u s.axis s.size ψ)))
  have h : linkShare c z (gaugeLinks g u) s.axis (m s) (gaugeField c g (linkHop S c u s.axis s.size ψ))
      = gaugeField c g (linkShare c z u s.axis (m s) (linkHop S c u s.axis s.size ψ)) :=
    covariant_share c z hz s.axis (m s) g u _
  rw [linkHop_gauge S c g u s.axis s.size ψ, h]
  exact covariant_read c R hR g u _

/-- **The beat with its reads is covariant in every link field.** Every list of sub-steps, each a travel, then the
    read that takes a share at the read's hop with the link on its hops, then an on-site read: with the sites and
    the links transformed together it is the transformed beat, for every site function. The charge's action passes
    the share's number and commutes with the on-site read. -/
theorem beatRead_gauge (S : Spin V) (c : Charge S G) (z : Rg) (hz : ∀ g (v : V), c.act g (z • v) = z • c.act g v)
    (m : SubStep → ℕ) (R : Site → V → V) (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) (g : Site → G)
    (u : Links G) :
    ∀ (l : List SubStep) (ψ : Site → V),
      l.foldl (fun φ s => linkStepRead S c z m R (gaugeLinks g u) s φ) (gaugeField c g ψ)
        = gaugeField c g (l.foldl (fun φ s => linkStepRead S c z m R u s φ) ψ)
  | [], _ => rfl
  | s :: l, ψ => by
    have h : linkStepRead S c z m R (gaugeLinks g u) s (gaugeField c g ψ)
        = gaugeField c g (linkStepRead S c z m R u s ψ) := covariant_stepRead S c z hz m R hR s g u ψ
    show l.foldl (fun φ s => linkStepRead S c z m R (gaugeLinks g u) s φ)
      (linkStepRead S c z m R (gaugeLinks g u) s (gaugeField c g ψ)) = _
    rw [h]
    exact beatRead_gauge S c z hz m R hR g u l _

/-- `fluxShare_wave` at a field on finitely many links: nothing is asked of the angles. -/
theorem fluxShare_wave_fin {S : Spin V} (c : Charge S G) (z : Rg) (hz : ∀ g v, c.act g (z • v) = z • c.act g v)
    (q : ℤ) (u : Links G) (a : Axis) (m : ℕ) (ψ : Site → V) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    fluxShare z q a m (wave c u ψ) x E = wave c u (linkShare (scaled c q) z u a m ψ) x E := by
  have hf : fluxCarryFwd q a m (wave c u ψ) x E = wave c u (carryFwd (scaled c q) u a m ψ) x E := by
    show c.act (pairing (E + fluxString q a m (move a (-(m : ℤ)) x)) u) (ψ (move a (-(m : ℤ)) x))
      = c.act (pairing E u) (c.act (q • along u a m (move a (-(m : ℤ)) x)) (ψ (move a (-(m : ℤ)) x)))
    rw [pairing_add_fin u _ _ hE (finite_fluxString q a _ m), pairing_fluxString u, ← c.act_add]
  have hb : fluxCarryBack q a m (wave c u ψ) x E = wave c u (carryBack (scaled c q) u a m ψ) x E := by
    show c.act (pairing (E - fluxString q a m x) u) (ψ (move a (m : ℤ) x))
      = c.act (pairing E u) (c.act (q • -(along u a m x)) (ψ (move a (m : ℤ) x)))
    rw [pairing_sub_fin u _ _ hE (finite_fluxString q a x m), pairing_fluxString u, ← c.act_add, smul_neg,
      sub_eq_add_neg]
  have ht : fluxTwiceTurn q a m (wave c u ψ) x E = wave c u (twiceTurn (scaled c q) u a m ψ) x E := by
    show (wave c u ψ x E + wave c u ψ x E)
        - (fluxCarryFwd q a m (wave c u ψ) x E + fluxCarryBack q a m (wave c u ψ) x E)
      = c.act (pairing E u) ((ψ x + ψ x)
        - (carryFwd (scaled c q) u a m ψ x + carryBack (scaled c q) u a m ψ x))
    rw [hf, hb, sub_eq_add_neg, sub_eq_add_neg, c.act_map_add, act_neg_value, c.act_map_add, c.act_map_add]
    rfl
  show wave c u ψ x E - z • fluxTwiceTurn q a m (wave c u ψ) x E
    = c.act (pairing E u) (ψ x - z • twiceTurn (scaled c q) u a m ψ x)
  rw [ht, sub_eq_add_neg, sub_eq_add_neg, c.act_map_add, act_neg_value, hz]
  rfl

/-- The step with its reads, at a field on finitely many links, sees the amplitude at such fields alone. -/
theorem fluxStepRead_congr_fin (S : Spin V) (q : ℤ) (z : Rg) (m : SubStep → ℕ) (R : Site → V → V) (s : SubStep)
    (Ψ₁ Ψ₂ : Site → Flux ℤ → V) (h : ∀ x E, (∀ b, (Function.support (E b)).Finite) → Ψ₁ x E = Ψ₂ x E) (x : Site)
    (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) :
    fluxStepRead S q z m R s Ψ₁ x E = fluxStepRead S q z m R s Ψ₂ x E := by
  have hs := fluxHop_congr_fin S q s.axis s.size Ψ₁ Ψ₂ h
  show R x (fluxHop S q s.axis s.size Ψ₁ x E - z • ((fluxHop S q s.axis s.size Ψ₁ x E
        + fluxHop S q s.axis s.size Ψ₁ x E)
      - (fluxHop S q s.axis s.size Ψ₁ (move s.axis (-(m s : ℤ)) x)
            (E + fluxString q s.axis (m s) (move s.axis (-(m s : ℤ)) x))
          + fluxHop S q s.axis s.size Ψ₁ (move s.axis (m s : ℤ) x) (E - fluxString q s.axis (m s) x))))
    = R x (fluxHop S q s.axis s.size Ψ₂ x E - z • ((fluxHop S q s.axis s.size Ψ₂ x E
        + fluxHop S q s.axis s.size Ψ₂ x E)
      - (fluxHop S q s.axis s.size Ψ₂ (move s.axis (-(m s : ℤ)) x)
            (E + fluxString q s.axis (m s) (move s.axis (-(m s : ℤ)) x))
          + fluxHop S q s.axis s.size Ψ₂ (move s.axis (m s : ℤ) x) (E - fluxString q s.axis (m s) x))))
  rw [hs x E hE, hs _ _ (finite_add_string E hE q s.axis (m s) (move s.axis (-(m s : ℤ)) x)),
    hs _ _ (finite_sub_string E hE q s.axis (m s) x)]

/-- So does a list of them. -/
theorem fluxBeatRead_congr_fin (S : Spin V) (q : ℤ) (z : Rg) (m : SubStep → ℕ) (R : Site → V → V) :
    ∀ (l : List SubStep) (Ψ₁ Ψ₂ : Site → Flux ℤ → V),
      (∀ x E, (∀ b, (Function.support (E b)).Finite) → Ψ₁ x E = Ψ₂ x E) →
      ∀ (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) →
        l.foldl (fun Φ s => fluxStepRead S q z m R s Φ) Ψ₁ x E
          = l.foldl (fun Φ s => fluxStepRead S q z m R s Φ) Ψ₂ x E
  | [], _, _, h => h
  | s :: l, Ψ₁, Ψ₂, h => fun x E hE =>
    fluxBeatRead_congr_fin S q z m R l _ _ (fluxStepRead_congr_fin S q z m R s Ψ₁ Ψ₂ h) x E hE

/-- `fluxStepRead_wave` at a field on finitely many links: nothing is asked of the angles. -/
theorem fluxStepRead_wave_fin (S : Spin V) (c : Charge S G) (z : Rg) (hz : ∀ g v, c.act g (z • v) = z • c.act g v)
    (q : ℤ) (u : Links G) (m : SubStep → ℕ) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) (s : SubStep) (ψ : Site → V) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    fluxStepRead S q z m R s (wave c u ψ) x E = wave c u (linkStepRead S (scaled c q) z m R u s ψ) x E := by
  have h : ∀ y (F : Flux ℤ), (∀ b, (Function.support (F b)).Finite) →
      fluxHop S q s.axis s.size (wave c u ψ) y F = wave c u (linkHop S (scaled c q) u s.axis s.size ψ) y F :=
    fun y F hF => fluxHop_wave_fin S c q u s.axis s.size ψ y F hF
  show R x (fluxShare z q s.axis (m s) (fluxHop S q s.axis s.size (wave c u ψ)) x E)
    = c.act (pairing E u) (R x (linkShare (scaled c q) z u s.axis (m s)
        (linkHop S (scaled c q) u s.axis s.size ψ) x))
  have e : fluxShare z q s.axis (m s) (fluxHop S q s.axis s.size (wave c u ψ)) x E
      = fluxShare z q s.axis (m s) (wave c u (linkHop S (scaled c q) u s.axis s.size ψ)) x E := by
    show fluxHop S q s.axis s.size (wave c u ψ) x E - z • ((fluxHop S q s.axis s.size (wave c u ψ) x E
          + fluxHop S q s.axis s.size (wave c u ψ) x E)
        - (fluxHop S q s.axis s.size (wave c u ψ) (move s.axis (-(m s : ℤ)) x)
              (E + fluxString q s.axis (m s) (move s.axis (-(m s : ℤ)) x))
            + fluxHop S q s.axis s.size (wave c u ψ) (move s.axis (m s : ℤ) x)
              (E - fluxString q s.axis (m s) x))) = _
    rw [h x E hE, h _ _ (finite_add_string E hE q s.axis (m s) (move s.axis (-(m s : ℤ)) x)),
      h _ _ (finite_sub_string E hE q s.axis (m s) x)]
    rfl
  rw [e, fluxShare_wave_fin c z hz q u s.axis (m s) _ x E hE]
  exact hR x (pairing E u) _

/-- **The same in every angles.** At a field on finitely many links, for a charge whose action passes the share's number
    and commutes with the on-site read, the amplitude's beat with its reads, on the wave of any angles `u`, is the wave
    of the field's beat with its reads in the link field `u`: a uniform angle, the field of a twist, among them. -/
theorem fluxBeatRead_wave_fin (S : Spin V) (c : Charge S G) (z : Rg) (hz : ∀ g v, c.act g (z • v) = z • c.act g v)
    (q : ℤ) (u : Links G) (m : SubStep → ℕ) (R : Site → V → V)
    (hR : ∀ x g v, R x (c.act g v) = c.act g (R x v)) :
    ∀ (l : List SubStep) (ψ : Site → V) (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) →
      l.foldl (fun Φ s => fluxStepRead S q z m R s Φ) (wave c u ψ) x E
        = wave c u (l.foldl (fun φ s => linkStepRead S (scaled c q) z m R u s φ) ψ) x E
  | [], _, _, _, _ => rfl
  | s :: l, ψ, x, E, hE => by
    have h1 : ∀ y (F : Flux ℤ), (∀ b, (Function.support (F b)).Finite) →
        fluxStepRead S q z m R s (wave c u ψ) y F
          = wave c u (linkStepRead S (scaled c q) z m R u s ψ) y F :=
      fun y F hF => fluxStepRead_wave_fin S c z hz q u m R hR s ψ y F hF
    have h2 := fluxBeatRead_wave_fin S c z hz q u m R hR l (linkStepRead S (scaled c q) z m R u s ψ) x E hE
    exact (fluxBeatRead_congr_fin S q z m R l _ _ h1 x E hE).trans h2

end ShareWave

end FluxCarryWave

/-- On a complex space the share `s / 2` of twice the turn is the share `s` of `LinkTurn.turn`. -/
theorem linkShare_turn {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G] {S : Spin V}
    (c : Charge S G) (s : ℂ) (u : Links G) (a : Axis) (m : ℕ) (ψ : Site → V) (x : Site) :
    linkShare c (s / 2) u a m ψ x = ψ x - s • CIRISHolon.LinkTurn.turn c u a m ψ x := by
  show ψ x - (s / 2) • ((ψ x + ψ x) - (carryFwd c u a m ψ x + carryBack c u a m ψ x))
    = ψ x - s • (ψ x - (1 / 2 : ℂ) • (carryFwd c u a m ψ x + carryBack c u a m ψ x))
  have h2 : ψ x + ψ x = (2 : ℂ) • ψ x := (two_smul ℂ (ψ x)).symm
  have e1 : (s / 2 * 2 : ℂ) = s := by ring
  have e2 : (s * (1 / 2) : ℂ) = s / 2 := by ring
  rw [h2, smul_sub, smul_sub, smul_smul, smul_smul, e1, e2]

/-! ## 3. A contact that moves charge -/

section Label

variable {V : Type} [AddCommGroup V] {A : Type} [AddCommGroup A] {ι₁ ι₂ : Type}

/-- Where the two walkers share a site, the pair's Gauss function holds the sum of their charges and nothing else of
    them: it is the Gauss function of one walker of the total charge. -/
theorem pairSector_shared (q₁ q₂ : A) (x : Site) (E : Flux A) :
    pairSector q₁ q₂ x x E = sector (q₁ + q₂) x E := by
  funext z
  show divL E z - (if z = x then q₁ else 0) - (if z = x then q₂ else 0)
    = divL E z - (if z = x then q₁ + q₂ else 0)
  by_cases hz : z = x
  · rw [if_pos hz, if_pos hz, if_pos hz]
    abel
  · rw [if_neg hz, if_neg hz, if_neg hz]
    abel

/-- The Gauss multiplication on a labelled pair: each component, by `φ` of the Gauss function of its own labels'
    charges. -/
def labelMul (q₁ : ι₁ → A) (q₂ : ι₂ → A) (φ : (Site → A) → V → V)
    (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) : Site → Site → Flux A → ι₁ → ι₂ → V :=
  fun x₁ x₂ E w₁ w₂ => φ (pairSector (q₁ w₁) (q₂ w₂) x₁ x₂ E) (Ψ x₁ x₂ E w₁ w₂)

/-- The first walker's step on a labelled pair. In each component the forward part arrives from `n` behind, having taken
    its own first label's charge off each of the `n` links it crossed; the back part arrives from `n` ahead, having put
    it on each. -/
def labelHop1 (S : Spin V) (q₁ : ι₁ → A) (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    Site → Site → Flux A → ι₁ → ι₂ → V :=
  fun x₁ x₂ E w₁ w₂ =>
    S.up a (Ψ (move a (-(n : ℤ)) x₁) x₂ (E + fluxString (q₁ w₁) a n (move a (-(n : ℤ)) x₁)) w₁ w₂)
      + S.dn a (Ψ (move a (n : ℤ) x₁) x₂ (E - fluxString (q₁ w₁) a n x₁) w₁ w₂)

/-- The second walker's step on a labelled pair. -/
def labelHop2 (S : Spin V) (q₂ : ι₂ → A) (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    Site → Site → Flux A → ι₁ → ι₂ → V :=
  fun x₁ x₂ E w₁ w₂ =>
    S.up a (Ψ x₁ (move a (-(n : ℤ)) x₂) (E + fluxString (q₂ w₂) a n (move a (-(n : ℤ)) x₂)) w₁ w₂)
      + S.dn a (Ψ x₁ (move a (n : ℤ) x₂) (E - fluxString (q₂ w₂) a n x₂) w₁ w₂)

theorem labelHop1_mul (S : Spin V) (q₁ : ι₁ → A) (q₂ : ι₂ → A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    labelHop1 S q₁ a n (labelMul q₁ q₂ φ Ψ) = labelMul q₁ q₂ φ (labelHop1 S q₁ a n Ψ) := by
  funext x₁ x₂ E w₁ w₂
  simp only [labelHop1, labelMul]
  rw [pairSector_fwd1, pairSector_back1, hadd, hup, hdn]

theorem labelHop2_mul (S : Spin V) (q₁ : ι₁ → A) (q₂ : ι₂ → A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    labelHop2 S q₂ a n (labelMul q₁ q₂ φ Ψ) = labelMul q₁ q₂ φ (labelHop2 S q₂ a n Ψ) := by
  funext x₁ x₂ E w₁ w₂
  simp only [labelHop2, labelMul]
  rw [pairSector_fwd2, pairSector_back2, hadd, hup, hdn]

/-- A read of the labelled pair: a map of each component's value at each pair of sites. -/
def labelRead (R : Site → Site → V → V) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    Site → Site → Flux A → ι₁ → ι₂ → V :=
  fun x₁ x₂ E w₁ w₂ => R x₁ x₂ (Ψ x₁ x₂ E w₁ w₂)

omit [AddCommGroup V] in
theorem labelRead_mul (q₁ : ι₁ → A) (q₂ : ι₂ → A) (φ : (Site → A) → V → V) (R : Site → Site → V → V)
    (hR : ∀ σ x₁ x₂ v, R x₁ x₂ (φ σ v) = φ σ (R x₁ x₂ v)) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    labelRead R (labelMul q₁ q₂ φ Ψ) = labelMul q₁ q₂ φ (labelRead R Ψ) := by
  funext x₁ x₂ E w₁ w₂
  simp only [labelRead, labelMul, hR]

/-- The contact of a labelled pair: where the two share a site, a map of the whole labelled value. It is free to
    move value between labels, so between charges. -/
def labelContact (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    Site → Site → Flux A → ι₁ → ι₂ → V :=
  fun x₁ x₂ E => if x₁ = x₂ then K₀ (Ψ x₁ x₂ E) else Ψ x₁ x₂ E

omit [AddCommGroup V] [AddCommGroup A] in
theorem labelContact_shared (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V)
    (x : Site) (E : Flux A) : labelContact K₀ Ψ x x E = K₀ (Ψ x x E) := if_pos rfl

omit [AddCommGroup V] [AddCommGroup A] in
theorem labelContact_apart (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V)
    (x₁ x₂ : Site) (hx : x₁ ≠ x₂) (E : Flux A) : labelContact K₀ Ψ x₁ x₂ E = Ψ x₁ x₂ E := if_neg hx

omit [AddCommGroup V] in
theorem labelMul_apply (q₁ : ι₁ → A) (q₂ : ι₂ → A) (φ : (Site → A) → V → V)
    (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) (x₁ x₂ : Site) (E : Flux A) :
    labelMul q₁ q₂ φ Ψ x₁ x₂ E
      = fun w₁ w₂ => φ (pairSector (q₁ w₁) (q₂ w₂) x₁ x₂ E) (Ψ x₁ x₂ E w₁ w₂) := rfl

/-- A contact keeps the total charge at the site: it takes a value of one total charge to a value of that total
    charge. If the components vanish at every pair of labels whose charges do not sum to `t`, so do the components
    after the contact. -/
def KeepsTotal (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) : Prop :=
  ∀ (t : A) (v : ι₁ → ι₂ → V), (∀ w₁ w₂, q₁ w₁ + q₂ w₂ ≠ t → v w₁ w₂ = 0) →
    ∀ w₁ w₂, q₁ w₁ + q₂ w₂ ≠ t → K₀ v w₁ w₂ = 0

/-- The contact commutes with a map of the components that is chosen by the total charge of their labels. -/
def CommutesAt (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (m : A → V → V) : Prop :=
  ∀ v : ι₁ → ι₂ → V,
    K₀ (fun w₁ w₂ => m (q₁ w₁ + q₂ w₂) (v w₁ w₂)) = fun w₁ w₂ => m (q₁ w₁ + q₂ w₂) (K₀ v w₁ w₂)

omit [AddCommGroup V] in
/-- A contact that commutes, at every shared site and every field on the links, with a function of the Gauss
    constraint passes it. -/
theorem labelContact_commutes_of (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V))
    (φ : (Site → A) → V → V) (hK : ∀ (x : Site) (E : Flux A), CommutesAt q₁ q₂ K₀ (fun t => φ (sector t x E)))
    (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    labelContact K₀ (labelMul q₁ q₂ φ Ψ) = labelMul q₁ q₂ φ (labelContact K₀ Ψ) := by
  funext x₁ x₂ E
  by_cases hx : x₁ = x₂
  · subst hx
    have key := hK x₁ E (Ψ x₁ x₁ E)
    rw [labelContact_shared, labelMul_apply, labelMul_apply, labelContact_shared]
    simp only [pairSector_shared]
    exact key
  · rw [labelContact_apart _ _ _ _ hx, labelMul_apply, labelMul_apply, labelContact_apart _ _ _ _ hx]

omit [AddCommGroup V] in
/-- And where it passes a function of the Gauss constraint in every amplitude, it commutes at the total charge with
    that function read at the site with no field on the links. -/
theorem commutesAt_of_labelContact (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V))
    (m : A → V → V)
    (h : ∀ Ψ : Site → Site → Flux A → ι₁ → ι₂ → V,
      labelContact K₀ (labelMul q₁ q₂ (fun σ => m (-(σ (fun _ => 0)))) Ψ)
        = labelMul q₁ q₂ (fun σ => m (-(σ (fun _ => 0)))) (labelContact K₀ Ψ)) :
    CommutesAt q₁ q₂ K₀ m := by
  intro v
  have key := congrFun (congrFun (congrFun (h (fun _ _ _ => v)) (fun _ => 0)) (fun _ => 0)) (0 : Flux A)
  rw [labelContact_shared, labelMul_apply, labelMul_apply, labelContact_shared] at key
  have hsec : ∀ w₁ w₂, -(pairSector (q₁ w₁) (q₂ w₂) (fun _ => 0) (fun _ => 0) (0 : Flux A) (fun _ => 0))
      = q₁ w₁ + q₂ w₂ := by
    intro w₁ w₂
    rw [pairSector_shared]
    show -(divL (0 : Flux A) (fun _ => 0) - (if (fun _ => 0 : Site) = fun _ => 0 then q₁ w₁ + q₂ w₂ else 0))
      = q₁ w₁ + q₂ w₂
    rw [divL_zero, if_pos rfl, zero_sub, neg_neg]
  simp only [hsec] at key
  exact key

omit [AddCommGroup V] in
/-- The same for every function of the Gauss constraint, at every shared site and every field on the links: where
    the contact passes the function in every amplitude, it commutes with it there. -/
theorem commutesAt_of_labelContact_at (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V))
    (φ : (Site → A) → V → V)
    (h : ∀ Ψ : Site → Site → Flux A → ι₁ → ι₂ → V,
      labelContact K₀ (labelMul q₁ q₂ φ Ψ) = labelMul q₁ q₂ φ (labelContact K₀ Ψ))
    (x : Site) (E : Flux A) : CommutesAt q₁ q₂ K₀ (fun t => φ (sector t x E)) := by
  intro v
  have key := congrFun (congrFun (congrFun (h (fun _ _ _ => v)) x) x) E
  rw [labelContact_shared, labelMul_apply, labelMul_apply, labelContact_shared] at key
  simp only [pairSector_shared] at key
  exact key

omit [AddCommGroup V] in
/-- **A contact passes a function of the Gauss constraint in every amplitude exactly when it commutes with it at
    every shared site and every field on the links**, for every function: a matrix on the value and a conjugation
    among them. -/
theorem labelContact_commutes_iff_commutesAt (q₁ : ι₁ → A) (q₂ : ι₂ → A)
    (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (φ : (Site → A) → V → V) :
    (∀ Ψ : Site → Site → Flux A → ι₁ → ι₂ → V,
        labelContact K₀ (labelMul q₁ q₂ φ Ψ) = labelMul q₁ q₂ φ (labelContact K₀ Ψ))
      ↔ ∀ (x : Site) (E : Flux A), CommutesAt q₁ q₂ K₀ (fun t => φ (sector t x E)) :=
  ⟨fun h x E => commutesAt_of_labelContact_at q₁ q₂ K₀ φ h x E,
    fun hK Ψ => labelContact_commutes_of q₁ q₂ K₀ φ hK Ψ⟩

variable {Rg : Type} [Semiring Rg] [Module Rg V]

/-- **A contact that commutes with every number chosen by the total charge keeps the total.** -/
theorem keepsTotal_of_commutes (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V))
    (h : ∀ χ : A → Rg, CommutesAt q₁ q₂ K₀ (fun t v => χ t • v)) : KeepsTotal q₁ q₂ K₀ := by
  classical
  intro t v hv w₁ w₂ hw
  have key := h (fun s => if s = t then 1 else 0) v
  have hsame : (fun w₁ w₂ => (if q₁ w₁ + q₂ w₂ = t then (1 : Rg) else 0) • v w₁ w₂) = v := by
    funext a b
    by_cases hab : q₁ a + q₂ b = t
    · rw [if_pos hab, one_smul]
    · rw [if_neg hab, zero_smul, hv a b hab]
  rw [hsame] at key
  have key' := congrFun (congrFun key w₁) w₂
  rw [key']
  show (if q₁ w₁ + q₂ w₂ = t then (1 : Rg) else 0) • K₀ v w₁ w₂ = 0
  rw [if_neg hw, zero_smul]

/-- **A linear contact that keeps the total commutes with every number chosen by the total charge.** The labels are
    finitely many. -/
theorem commutes_of_keepsTotal [Finite ι₁] [Finite ι₂] (q₁ : ι₁ → A) (q₂ : ι₂ → A)
    (K₀ : (ι₁ → ι₂ → V) →ₗ[Rg] (ι₁ → ι₂ → V)) (hK : KeepsTotal q₁ q₂ K₀) (χ : A → Rg) :
    CommutesAt q₁ q₂ K₀ (fun t v => χ t • v) := by
  classical
  have := Fintype.ofFinite ι₁
  have := Fintype.ofFinite ι₂
  intro v
  -- the part of `v` of total charge `t`
  set P : A → (ι₁ → ι₂ → V) := fun t w₁ w₂ => if q₁ w₁ + q₂ w₂ = t then v w₁ w₂ else 0 with hP
  set T : Finset A := (Finset.univ : Finset (ι₁ × ι₂)).image (fun w => q₁ w.1 + q₂ w.2) with hT
  have hmem : ∀ w₁ w₂, q₁ w₁ + q₂ w₂ ∈ T := fun w₁ w₂ =>
    Finset.mem_image.mpr ⟨(w₁, w₂), Finset.mem_univ _, rfl⟩
  have hv : v = ∑ t ∈ T, P t := by
    funext w₁ w₂
    rw [Finset.sum_apply, Finset.sum_apply]
    simp only [hP]
    rw [Finset.sum_ite_eq T (q₁ w₁ + q₂ w₂) (fun _ => v w₁ w₂), if_pos (hmem w₁ w₂)]
  have hχv : (fun w₁ w₂ => χ (q₁ w₁ + q₂ w₂) • v w₁ w₂) = ∑ t ∈ T, χ t • P t := by
    funext w₁ w₂
    rw [Finset.sum_apply, Finset.sum_apply]
    have e : ∀ t ∈ T, (χ t • P t) w₁ w₂ = if q₁ w₁ + q₂ w₂ = t then χ (q₁ w₁ + q₂ w₂) • v w₁ w₂ else 0 := by
      intro t _
      show χ t • (if q₁ w₁ + q₂ w₂ = t then v w₁ w₂ else 0) = _
      by_cases h : q₁ w₁ + q₂ w₂ = t
      · rw [if_pos h, if_pos h, h]
      · rw [if_neg h, if_neg h, smul_zero]
    rw [Finset.sum_congr rfl e, Finset.sum_ite_eq T (q₁ w₁ + q₂ w₂) (fun _ => χ (q₁ w₁ + q₂ w₂) • v w₁ w₂),
      if_pos (hmem w₁ w₂)]
  have hblock : ∀ t w₁ w₂, q₁ w₁ + q₂ w₂ ≠ t → K₀ (P t) w₁ w₂ = 0 := by
    intro t w₁ w₂ hw
    refine hK t (P t) (fun a b hab => ?_) w₁ w₂ hw
    show (if q₁ a + q₂ b = t then v a b else 0) = 0
    rw [if_neg hab]
  have hone : ∀ w₁ w₂, K₀ v w₁ w₂ = K₀ (P (q₁ w₁ + q₂ w₂)) w₁ w₂ := by
    intro w₁ w₂
    conv_lhs => rw [hv]
    rw [map_sum, Finset.sum_apply, Finset.sum_apply]
    refine Finset.sum_eq_single (q₁ w₁ + q₂ w₂) (fun t _ ht => hblock t w₁ w₂ (Ne.symm ht))
      (fun hn => absurd (hmem w₁ w₂) hn)
  rw [hχv, map_sum]
  funext w₁ w₂
  rw [Finset.sum_apply, Finset.sum_apply, hone w₁ w₂]
  have e : ∀ t ∈ T, K₀ (χ t • P t) w₁ w₂ = χ t • K₀ (P t) w₁ w₂ := by
    intro t _
    rw [map_smul]
    rfl
  rw [Finset.sum_congr rfl e]
  refine Finset.sum_eq_single (q₁ w₁ + q₂ w₂) (fun t _ ht => ?_) (fun hn => absurd (hmem w₁ w₂) hn)
  rw [hblock t w₁ w₂ (Ne.symm ht), smul_zero]

/-- **A linear contact commutes with every number read off the pair's Gauss constraint if and only if it keeps the
    total charge at the site.** The functions are the multiplications of each component by a number that depends
    on the Gauss function of its own labels; the labels are finitely many. -/
theorem labelContact_commutes_iff [Finite ι₁] [Finite ι₂] (q₁ : ι₁ → A) (q₂ : ι₂ → A)
    (K₀ : (ι₁ → ι₂ → V) →ₗ[Rg] (ι₁ → ι₂ → V)) :
    (∀ (χ : (Site → A) → Rg) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V),
        labelContact K₀ (labelMul q₁ q₂ (fun σ v => χ σ • v) Ψ)
          = labelMul q₁ q₂ (fun σ v => χ σ • v) (labelContact K₀ Ψ))
      ↔ KeepsTotal q₁ q₂ K₀ := by
  constructor
  · intro h
    exact keepsTotal_of_commutes (Rg := Rg) q₁ q₂ K₀ fun χ =>
      commutesAt_of_labelContact q₁ q₂ K₀ (fun t v => χ t • v) (h fun σ => χ (-(σ (fun _ => 0))))
  · intro hK χ Ψ
    exact labelContact_commutes_of q₁ q₂ K₀ (fun σ v => χ σ • v)
      (fun x E => commutes_of_keepsTotal q₁ q₂ K₀ hK (fun t => χ (sector t x E))) Ψ

/-- **A relabelling that keeps the sum of the two charges keeps the total.** -/
theorem relabel_keepsTotal (q₁ : ι₁ → A) (q₂ : ι₂ → A) (τ : ι₁ × ι₂ → ι₁ × ι₂)
    (hτ : ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2) :
    KeepsTotal (V := V) q₁ q₂ (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2) := by
  intro t v hv w₁ w₂ hw
  exact hv _ _ (by rw [hτ (w₁, w₂)]; exact hw)

/-- **And only then**, on a space with a value that is not zero. -/
theorem relabel_keepsTotal_iff (q₁ : ι₁ → A) (q₂ : ι₂ → A) (τ : ι₁ × ι₂ → ι₁ × ι₂) (v₀ : V) (hv : v₀ ≠ 0) :
    KeepsTotal (V := V) q₁ q₂ (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
      ↔ ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2 := by
  classical
  constructor
  · rintro h ⟨w₁, w₂⟩
    by_contra hne
    have key := h (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2)
      (fun a b => if q₁ a + q₂ b = q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2 then v₀ else 0)
      (fun a b hab => if_neg hab) w₁ w₂ (fun hh => hne hh.symm)
    have key' : (if q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2 = q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2 then v₀ else 0)
        = 0 := key
    rw [if_pos rfl] at key'
    exact hv key'
  · exact relabel_keepsTotal q₁ q₂ τ

/-- A contact that changes no label keeps the total, whatever number it multiplies by. -/
theorem smul_keepsTotal (q₁ : ι₁ → A) (q₂ : ι₂ → A) (z : Rg) :
    KeepsTotal (V := V) q₁ q₂ (fun v w₁ w₂ => z • v w₁ w₂) := by
  intro t v hv w₁ w₂ hw
  show z • v w₁ w₂ = 0
  rw [hv w₁ w₂ hw, smul_zero]

/-- The sum of two contacts that keep the total keeps it. -/
theorem add_keepsTotal (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K L : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V))
    (hK : KeepsTotal q₁ q₂ K) (hL : KeepsTotal q₁ q₂ L) :
    KeepsTotal q₁ q₂ (fun v w₁ w₂ => K v w₁ w₂ + L v w₁ w₂) := by
  intro t v hv w₁ w₂ hw
  show K v w₁ w₂ + L v w₁ w₂ = 0
  rw [hK t v hv w₁ w₂ hw, hL t v hv w₁ w₂ hw, add_zero]

/-- The exchange of the two walkers' labels keeps the total, where one table of charges serves both walkers. -/
theorem swap_keepsTotal {ι : Type} (q : ι → A) :
    KeepsTotal (V := V) q q (fun v w₁ w₂ => v w₂ w₁) :=
  relabel_keepsTotal q q (fun w => (w.2, w.1)) (fun w => add_comm (q w.2) (q w.1))

/-- **A partial exchange keeps the total**, where one table of charges serves both walkers. The contact that leaves the
    labels with one number and exchanges them with another, the form of a meeting that hands charge across with some
    amplitude. -/
theorem exchange_keepsTotal {ι : Type} (q : ι → A) (z₀ z₁ : Rg) :
    KeepsTotal (V := V) q q (fun v w₁ w₂ => z₀ • v w₁ w₂ + z₁ • v w₂ w₁) := by
  intro t v hv w₁ w₂ hw
  show z₀ • v w₁ w₂ + z₁ • v w₂ w₁ = 0
  rw [hv w₁ w₂ hw, hv w₂ w₁ (by rw [add_comm]; exact hw), smul_zero, smul_zero, add_zero]

/-- **A partial exchange commutes with every additive map chosen by the total that passes its two numbers**, where one
    table of charges serves both walkers. The contact that leaves the labels with `z₀` and exchanges them with `z₁`
    commutes, at the site, with every additive map of the components that depends on the labels through the sum of the
    two charges and passes `z₀` and `z₁`: a matrix on the value among them, not a number alone. -/
theorem exchange_commutesAt {ι : Type} (q : ι → A) (z₀ z₁ : Rg) (m : A → V → V)
    (hadd : ∀ t v w, m t (v + w) = m t v + m t w)
    (hz₀ : ∀ t v, m t (z₀ • v) = z₀ • m t v) (hz₁ : ∀ t v, m t (z₁ • v) = z₁ • m t v) :
    CommutesAt q q (fun v w₁ w₂ => z₀ • v w₁ w₂ + z₁ • v w₂ w₁) m := by
  intro v
  funext w₁ w₂
  show z₀ • m (q w₁ + q w₂) (v w₁ w₂) + z₁ • m (q w₂ + q w₁) (v w₂ w₁)
    = m (q w₁ + q w₂) (z₀ • v w₁ w₂ + z₁ • v w₂ w₁)
  rw [hadd, hz₀, hz₁, add_comm (q w₂) (q w₁)]

/-- **The contact that multiplies by `i` does not commute with the conjugation.** It keeps every total
    (`smul_keepsTotal`): keeping the total is the condition for the numbers read off the constraint, and a function
    that is not such a number asks more of the contact. -/
theorem smul_I_not_commutes_conj [Nonempty ι₁] [Nonempty ι₂] (q₁ : ι₁ → A) (q₂ : ι₂ → A) :
    ¬ CommutesAt (V := ℂ) q₁ q₂ (fun v w₁ w₂ => Complex.I • v w₁ w₂) (fun _ v => (starRingEnd ℂ) v) := by
  intro h
  obtain ⟨w₁⟩ := ‹Nonempty ι₁›
  obtain ⟨w₂⟩ := ‹Nonempty ι₂›
  have key := congrFun (congrFun (h (fun _ _ => 1)) w₁) w₂
  have key' : Complex.I • (starRingEnd ℂ) (1 : ℂ) = (starRingEnd ℂ) (Complex.I • (1 : ℂ)) := key
  simp only [map_one, smul_eq_mul, mul_one, Complex.conj_I] at key'
  have h2 : (2 : ℂ) * Complex.I = 0 := by linear_combination key'
  rcases mul_eq_zero.mp h2 with h3 | h3
  · norm_num at h3
  · exact Complex.I_ne_zero h3

/- PLANTED FALSE (must fail): a relabelling claimed to keep the total with nothing asked of it.
theorem relabel_keepsTotal_planted (q₁ : ι₁ → A) (q₂ : ι₂ → A) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    KeepsTotal (V := V) q₁ q₂ (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2) := by
  intro t v hv w₁ w₂ hw
  exact hv _ _ hw
-/

/-- One step of the labelled pair with the links' own field: the first walker's step, the second's, the reads `R`,
    then the contact `K₀` where the two share a site. -/
def labelStep (S₁ S₂ : Spin V) (q₁ : ι₁ → A) (q₂ : ι₂ → A) (R : Site → Site → V → V)
    (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (s : SubStep) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    Site → Site → Flux A → ι₁ → ι₂ → V :=
  labelContact K₀ (labelRead R (labelHop2 S₂ q₂ s.axis s.size (labelHop1 S₁ q₁ s.axis s.size Ψ)))

/-- **The labelled pair's beat, with a contact that moves charge, commutes with a function of the pair's Gauss
    constraint that the contact commutes with.** Each walker's steps, the reads, and the contact: any list. The
    function `φ` is additive and commutes with the spin rules and the reads; the contact commutes with it at every
    shared site and every field on the links (`CommutesAt`). -/
theorem labelBeat_commutes_gauss (S₁ S₂ : Spin V) (q₁ : ι₁ → A) (q₂ : ι₂ → A) (R : Site → Site → V → V)
    (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (φ : (Site → A) → V → V)
    (hK : ∀ (x : Site) (E : Flux A), CommutesAt q₁ q₂ K₀ (fun t => φ (sector t x E)))
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup₁ : ∀ σ a v, φ σ (S₁.up a v) = S₁.up a (φ σ v))
    (hdn₁ : ∀ σ a v, φ σ (S₁.dn a v) = S₁.dn a (φ σ v))
    (hup₂ : ∀ σ a v, φ σ (S₂.up a v) = S₂.up a (φ σ v))
    (hdn₂ : ∀ σ a v, φ σ (S₂.dn a v) = S₂.dn a (φ σ v))
    (hR : ∀ σ x₁ x₂ v, R x₁ x₂ (φ σ v) = φ σ (R x₁ x₂ v))
    (l : List SubStep) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    l.foldl (fun Φ s => labelStep S₁ S₂ q₁ q₂ R K₀ s Φ) (labelMul q₁ q₂ φ Ψ)
      = labelMul q₁ q₂ φ (l.foldl (fun Φ s => labelStep S₁ S₂ q₁ q₂ R K₀ s Φ) Ψ) := by
  refine fold_commutes (labelMul q₁ q₂ φ) (fun s => labelStep S₁ S₂ q₁ q₂ R K₀ s) (fun s Ψ => ?_) l Ψ
  show labelContact K₀ (labelRead R (labelHop2 S₂ q₂ s.axis s.size
      (labelHop1 S₁ q₁ s.axis s.size (labelMul q₁ q₂ φ Ψ))))
    = labelMul q₁ q₂ φ (labelContact K₀ (labelRead R (labelHop2 S₂ q₂ s.axis s.size
      (labelHop1 S₁ q₁ s.axis s.size Ψ))))
  rw [labelHop1_mul S₁ q₁ q₂ φ hadd hup₁ hdn₁, labelHop2_mul S₂ q₁ q₂ φ hadd hup₂ hdn₂,
    labelRead_mul q₁ q₂ φ R hR, labelContact_commutes_of q₁ q₂ K₀ φ hK]

/-- **The labelled pair's beat, with a linear contact that keeps the total, commutes with every number read off
    the pair's Gauss constraint.** Finitely many labels; spin rules and reads that pass numbers through. The
    projector on a sector of the constraint is such a number: a beat whose contact keeps the total keeps every
    sector. -/
theorem labelBeat_commutes_scalar [Finite ι₁] [Finite ι₂] (S₁ S₂ : Spin V) (q₁ : ι₁ → A) (q₂ : ι₂ → A)
    (R : Site → Site → V → V) (K₀ : (ι₁ → ι₂ → V) →ₗ[Rg] (ι₁ → ι₂ → V)) (hK : KeepsTotal q₁ q₂ K₀)
    (χ : (Site → A) → Rg)
    (hup₁ : ∀ (z : Rg) a v, S₁.up a (z • v) = z • S₁.up a v)
    (hdn₁ : ∀ (z : Rg) a v, S₁.dn a (z • v) = z • S₁.dn a v)
    (hup₂ : ∀ (z : Rg) a v, S₂.up a (z • v) = z • S₂.up a v)
    (hdn₂ : ∀ (z : Rg) a v, S₂.dn a (z • v) = z • S₂.dn a v)
    (hR : ∀ (z : Rg) x₁ x₂ v, R x₁ x₂ (z • v) = z • R x₁ x₂ v)
    (l : List SubStep) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    l.foldl (fun Φ s => labelStep S₁ S₂ q₁ q₂ R K₀ s Φ) (labelMul q₁ q₂ (fun σ v => χ σ • v) Ψ)
      = labelMul q₁ q₂ (fun σ v => χ σ • v) (l.foldl (fun Φ s => labelStep S₁ S₂ q₁ q₂ R K₀ s Φ) Ψ) :=
  labelBeat_commutes_gauss S₁ S₂ q₁ q₂ R K₀ (fun σ v => χ σ • v)
    (fun x E => commutes_of_keepsTotal q₁ q₂ K₀ hK (fun t => χ (sector t x E)))
    (fun σ v w => smul_add (χ σ) v w)
    (fun σ a v => (hup₁ (χ σ) a v).symm) (fun σ a v => (hdn₁ (χ σ) a v).symm)
    (fun σ a v => (hup₂ (χ σ) a v).symm) (fun σ a v => (hdn₂ (χ σ) a v).symm)
    (fun σ x₁ x₂ v => hR (χ σ) x₁ x₂ v) l Ψ

end Label

section PairExchange

/-- **The exchange of two walkers' labels passes the pair's turns**, where one table of charges serves both walkers. On
    values labelled by the two walkers' labels, with the first walker's charge read off the first label and the second's
    off the second in that table, the contact that exchanges the two labels at a shared site is of
    `LinkField.KeepsPair`'s kind, for every spin rule, every charge and every such table: it moves charge from one
    walker to the other and keeps their sum. -/
theorem exchange_keepsPair {V G : Type} [AddCommGroup V] [AddCommGroup G] {ι : Type} (S : Spin V)
    (c : Charge S G) (q : ι → ℤ) :
    KeepsPair (CIRISHolon.WordCurrent.wordCharge S c (fun w : ι × ι => q w.1))
      (CIRISHolon.WordCurrent.wordCharge S c (fun w : ι × ι => q w.2))
      (contactMap (fun (v : ι × ι → V) (w : ι × ι) => v (w.2, w.1))) := by
  rw [contact_keepsPair_iff]
  intro g v
  funext w
  show c.act (q w.2 • g) (c.act (q w.1 • g) (v (w.2, w.1)))
    = c.act (q w.1 • g) (c.act (q w.2 • g) (v (w.2, w.1)))
  rw [← c.act_add, ← c.act_add, add_comm]

end PairExchange

/-! ### The transformation reads the total through the action

The transformation's multiplication is a turn by the action. The turn a site function reads off the Gauss function
sees the walker's charge through the action alone, so where the action has a period in the angle the turn has that
period in the charge, and a relabelling that moves the total by a whole number of periods passes it. The total as a
whole number is held by the numbers read off the constraint. -/

section Period

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {ι₁ ι₂ : Type}

/-- The angle a site function on finitely many sites reads off the Gauss function of a walker of charge `t`: the
    walker's own turn less the turn of the links' divergence. -/
theorem gaussAngle_sector (g : Site → G) (hg : (Function.support g).Finite) (t : ℤ) (x : Site) (E : Flux ℤ) :
    gaussAngle g (sector t x E) = t • g x - ∑ᶠ z : Site, divL E z • g z := by
  have hs : ∑ᶠ z : Site, sector t x E z • g z = ∑ᶠ z : Site, divL E z • g z - t • g x := by
    have f1 := finite_pair g hg (fun z => divL E z)
    have f2 := finite_pair g hg (fun z => if z = x then t else 0)
    have hfun : (fun z : Site => sector t x E z • g z)
        = fun z => divL E z • g z - (if z = x then t else 0) • g z := by
      funext z
      show (divL E z - (if z = x then t else 0)) • g z = _
      rw [sub_smul]
    have hone : ∑ᶠ z : Site, (if z = x then t else 0) • g z = t • g x := by
      rw [finsum_eq_single (fun z : Site => (if z = x then t else 0) • g z) x]
      · show (if x = x then t else 0) • g x = t • g x
        rw [if_pos rfl]
      · intro z hz
        show (if z = x then t else 0) • g z = 0
        rw [if_neg hz, zero_smul]
    rw [hfun, finsum_sub_distrib f1 f2, hone]
  unfold gaussAngle
  rw [hs, neg_sub]

/-- **The turn read off the constraint sees the walker's charge through the action alone.** If the action at the
    walker's site angle turns the charge `t'` as it turns `t`, the turn a site function reads off the Gauss
    function of a walker of charge `t'` is the turn it reads off that of charge `t`: for every site function and
    every field on the links. The two Gauss functions differ at the walker's site alone, so the site function's
    pairing with one runs over finitely many sites exactly when its pairing with the other does; where it does
    not, which needs infinitely many sites at which neither the site function nor the field's divergence is zero,
    `gaussAngle` is `finsum`'s zero at both charges. -/
theorem gaussTurn_congr {S : Spin V} (c : Charge S G) (g : Site → G) (x : Site) (E : Flux ℤ) (t t' : ℤ)
    (h : ∀ v : V, c.act (t' • g x) v = c.act (t • g x) v) (v : V) :
    c.act (gaussAngle g (sector t' x E)) v = c.act (gaussAngle g (sector t x E)) v := by
  have hpt : ∀ z : Site, sector t' x E z • g z
      = sector t x E z • g z - (if z = x then t' - t else 0) • g z := by
    intro z
    show (divL E z - (if z = x then t' else 0)) • g z
      = (divL E z - (if z = x then t else 0)) • g z - (if z = x then t' - t else 0) • g z
    by_cases hz : z = x
    · simp only [if_pos hz]
      rw [← sub_smul]
      have e : divL E z - t' = divL E z - t - (t' - t) := by ring
      rw [e]
    · simp only [if_neg hz, zero_smul, sub_zero]
  have hfun : (fun z : Site => sector t' x E z • g z)
      = fun z => sector t x E z • g z - (if z = x then t' - t else 0) • g z := funext hpt
  have f2 : (Function.support fun z : Site => (if z = x then t' - t else 0) • g z).Finite := by
    refine (Set.finite_singleton x).subset fun z hz => ?_
    rw [Function.mem_support] at hz
    rw [Set.mem_singleton_iff]
    by_contra hc
    exact hz (by rw [if_neg hc, zero_smul])
  have hone : ∑ᶠ z : Site, (if z = x then t' - t else 0) • g z = (t' - t) • g x := by
    rw [finsum_eq_single (fun z : Site => (if z = x then t' - t else 0) • g z) x]
    · show (if x = x then t' - t else 0) • g x = (t' - t) • g x
      rw [if_pos rfl]
    · intro z hz
      show (if z = x then t' - t else 0) • g z = 0
      rw [if_neg hz, zero_smul]
  by_cases hfin : (Function.support fun z : Site => sector t x E z • g z).Finite
  · have hs : ∑ᶠ z : Site, sector t' x E z • g z
        = ∑ᶠ z : Site, sector t x E z • g z - (t' - t) • g x := by
      rw [hfun, finsum_sub_distrib hfin f2, hone]
    have e : gaussAngle g (sector t' x E) = gaussAngle g (sector t x E) + (-(t • g x) + t' • g x) := by
      unfold gaussAngle
      rw [hs, sub_smul]
      abel
    rw [e, c.act_add, c.act_add, h, c.act_neg_act]
  · have hinf : ¬ (Function.support fun z : Site => sector t' x E z • g z).Finite := by
      intro h'
      apply hfin
      have hback : (fun z : Site => sector t x E z • g z)
          = fun z => sector t' x E z • g z + (if z = x then t' - t else 0) • g z := by
        funext z
        show sector t x E z • g z = sector t' x E z • g z + (if z = x then t' - t else 0) • g z
        rw [hpt z, sub_add_cancel]
      rw [hback]
      exact (h'.union f2).subset (Function.support_add _ _)
    unfold gaussAngle
    rw [finsum_of_infinite_support hfin, finsum_of_infinite_support hinf]

/- PLANTED FALSE (must fail): the turn claimed the same at two charges with nothing asked of the action.
theorem gaussTurn_congr_planted {S : Spin V} (c : Charge S G) (g : Site → G) (x : Site) (E : Flux ℤ) (t t' : ℤ)
    (v : V) : c.act (gaussAngle g (sector t' x E)) v = c.act (gaussAngle g (sector t x E)) v :=
  gaussTurn_congr c g x E t t' (fun _ => rfl) v
-/

/-- **The transformation's turn has the action's period in the charge.** Where every `p`-fold angle turns no
    value, the turn a site function reads off the Gauss function of a walker of charge `t + p j` is the turn it
    reads off that of charge `t`, for every site function and every field on the links (`gaussTurn_congr`). -/
theorem gaussTurn_period {S : Spin V} (c : Charge S G) (p : ℤ) (hp : ∀ (h : G) (v : V), c.act (p • h) v = v)
    (g : Site → G) (x : Site) (E : Flux ℤ) (t j : ℤ) (v : V) :
    c.act (gaussAngle g (sector (t + p * j) x E)) v = c.act (gaussAngle g (sector t x E)) v :=
  gaussTurn_congr c g x E t (t + p * j) (fun w => by
    rw [add_smul, mul_smul, add_comm (t • g x), c.act_add, hp]) v

/-- A relabelling that moves the sum of the two charges by multiples of the period commutes, at every shared
    site and every field on the links, with the turn every site function reads off the constraint. -/
theorem relabel_commutesAt_period {S : Spin V} (c : Charge S G) (p : ℤ)
    (hp : ∀ (h : G) (v : V), c.act (p • h) v = v) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂)
    (J : ι₁ × ι₂ → ℤ) (hτ : ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2 + p * J w)
    (g : Site → G) (x : Site) (E : Flux ℤ) :
    CommutesAt q₁ q₂ (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
      (fun t => c.act (gaussAngle g (sector t x E))) := by
  intro v
  funext w₁ w₂
  show c.act (gaussAngle g (sector (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) x E)) (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
    = c.act (gaussAngle g (sector (q₁ w₁ + q₂ w₂) x E)) (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
  rw [hτ (w₁, w₂)]
  exact gaussTurn_period c p hp g x E _ _ _

/-- **A relabelling that moves the total by multiples of the action's period passes the turn every site function
    reads off the constraint.** The multiplication by that turn passes, in every amplitude, through a contact that
    relabels the pair and moves the sum of the two charges by a multiple of `p`, where every `p`-fold angle turns
    no value. On the pair's wave the multiplication is the pair's transformation of sites and links: for a site
    function on finitely many sites in angles on finitely many links (`pair_gauge_is_labelMul`), and for every
    site function at a field on finitely many links (`pair_gauge_is_labelMul_fin`). A relabelling passes those
    turns exactly when the action turns the new total as the old (`relabel_passes_all_iff`); the total as a whole
    number is held by the numbers read off the constraint (`labelContact_commutes_iff`), which tell the two apart
    (`sector_ne`). -/
theorem relabel_passes_period {S : Spin V} (c : Charge S G) (p : ℤ)
    (hp : ∀ (h : G) (v : V), c.act (p • h) v = v) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂)
    (J : ι₁ × ι₂ → ℤ) (hτ : ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2 + p * J w)
    (g : Site → G) (Ψ : Site → Site → Flux ℤ → ι₁ → ι₂ → V) :
    labelContact (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
        (labelMul q₁ q₂ (fun σ => c.act (gaussAngle g σ)) Ψ)
      = labelMul q₁ q₂ (fun σ => c.act (gaussAngle g σ))
        (labelContact (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2) Ψ) :=
  labelContact_commutes_of q₁ q₂ _ (fun σ => c.act (gaussAngle g σ))
    (fun x E => relabel_commutesAt_period c p hp q₁ q₂ τ J hτ g x E) Ψ

omit [AddCommGroup V] in
/-- **The Gauss function tells two totals apart**, at the walker's own site. -/
theorem sector_ne {A : Type} [AddCommGroup A] (t t' : A) (h : t ≠ t') (x : Site) (E : Flux A) :
    sector t x E ≠ sector t' x E := by
  intro he
  have h1 : divL E x - (if x = x then t else 0) = divL E x - (if x = x then t' else 0) := congrFun he x
  rw [if_pos rfl, if_pos rfl] at h1
  exact h (sub_right_injective h1)

end Period

/-! ### The two forms of the condition, for a relabelling -/

section RelabelPair

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {ι₁ ι₂ : Type}

/-- **In given angles a relabelling is covariant exactly when the action turns the new total as the old.** The
    contact that relabels the pair where the two share a site meets the criterion of
    `LinkField.contact_covariant_iff` if and only if, at every angle, the action at the sum of the two charges
    after the relabelling is the action at their sum before it. -/
theorem relabel_keepsPair_iff (S : Spin V) (c : Charge S G) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ)
    (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    KeepsPair (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₁ w.1))
        (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₂ w.2))
        (contactMap (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w)))
      ↔ ∀ (g : G) (w : ι₁ × ι₂) (v : V),
          c.act ((q₁ (τ w).1 + q₂ (τ w).2) • g) v = c.act ((q₁ w.1 + q₂ w.2) • g) v := by
  rw [contact_keepsPair_iff]
  constructor
  · intro h g w v
    have key : c.act (q₁ (τ w).1 • g) (c.act (q₂ (τ w).2 • g) v)
        = c.act (q₁ w.1 • g) (c.act (q₂ w.2 • g) v) := congrFun (h g (fun _ => v)) w
    rw [add_smul, add_smul, c.act_add, c.act_add]
    exact key
  · intro h g v
    funext w
    have key := h g w (v (τ w))
    rw [add_smul, add_smul, c.act_add, c.act_add] at key
    exact key

/-- **Where the action reads the whole multiples of the angle faithfully, that is keeping the sum.** If no whole
    number but zero has all its multiples of every angle turn no value, a relabelling is covariant in given
    angles exactly when it keeps the sum of the two charges: the condition `relabel_keepsTotal_iff` gives for the
    numbers read off the constraint. The two forms are then one condition. -/
theorem relabel_keepsPair_faithful (S : Spin V) (c : Charge S G)
    (hf : ∀ n : ℤ, (∀ (g : G) (v : V), c.act (n • g) v = v) → n = 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    KeepsPair (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₁ w.1))
        (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₂ w.2))
        (contactMap (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w)))
      ↔ ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2 := by
  rw [relabel_keepsPair_iff]
  constructor
  · intro h w
    have h0 : q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) = 0 := by
      apply hf
      intro g v
      have key := h g w (c.act (-((q₁ w.1 + q₂ w.2) • g)) v)
      rw [c.act_act_neg] at key
      rw [sub_smul, sub_eq_add_neg, c.act_add]
      exact key
    exact sub_eq_zero.mp h0
  · intro h g w v
    rw [h w]

end RelabelPair

section PhaseFaithful

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- **The phase with real angles reads the whole multiples faithfully**, on a space with a value that is not
    zero: at the angle `π / n` the `n`-fold angle is a half turn. -/
theorem phaseCharge_faithful (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0) (n : ℤ)
    (h : ∀ (g : ℝ) (v : V), (phaseCharge S hup hdn).act (n • g) v = v) : n = 0 := by
  by_contra hn
  have hnr : (n : ℝ) ≠ 0 := by exact_mod_cast hn
  have key : Complex.exp ((((n • (Real.pi / (n : ℝ)) : ℝ)) : ℂ) * Complex.I) • v₀ = v₀ := h (Real.pi / (n : ℝ)) v₀
  have e : (n • (Real.pi / (n : ℝ)) : ℝ) = Real.pi := by
    rw [zsmul_eq_mul, mul_div_cancel₀ _ hnr]
  rw [e, Complex.exp_pi_mul_I, neg_one_smul] at key
  have h2 : (2 : ℂ) • v₀ = 0 := by
    rw [two_smul]
    nth_rewrite 1 [← key]
    exact neg_add_cancel v₀
  exact hv ((smul_eq_zero.mp h2).resolve_left two_ne_zero)

/-- **So at the phase with real angles a relabelling is covariant exactly when it keeps the sum of the two charges**,
    on a space with a value that is not zero. At the kernel's quarter turns for a third it is covariant exactly when
    it moves the sum by a multiple of four thirds (`relabel_keepsPair_quarter_iff`); the exchange `fourSwap` moves
    four thirds (`fourSwap_keepsPair`, `fourSwap_not_keepsTotal`). -/
theorem relabel_keepsPair_phase {ι₁ ι₂ : Type} (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    KeepsPair (WordCurrent.wordCharge S (phaseCharge S hup hdn) (fun w : ι₁ × ι₂ => q₁ w.1))
        (WordCurrent.wordCharge S (phaseCharge S hup hdn) (fun w : ι₁ × ι₂ => q₂ w.2))
        (contactMap (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w)))
      ↔ ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2 :=
  relabel_keepsPair_faithful S (phaseCharge S hup hdn) (phaseCharge_faithful S hup hdn v₀ hv) q₁ q₂ τ

end PhaseFaithful

/-! ### The kernel's quarter turns and the sixteen -/

section QuarterPeriod

variable {V : Type} [AddCommGroup V] [Module ℂ V]

/-- **Four quarter turns turn no value.** -/
theorem quarterCharge_period (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (h : ℤ) (v : V) :
    (LinkLedger.quarterCharge S hup hdn).act ((4 : ℤ) • h) v = v := by
  have h4 : Complex.I ^ (4 : ℤ) = 1 := by
    have h' : Complex.I ^ (4 : ℕ) = 1 := Complex.I_pow_four
    exact_mod_cast h'
  show (Complex.I ^ ((4 : ℤ) • h)) • v = v
  rw [smul_eq_mul, zpow_mul, h4, one_zpow, one_smul]

/-- The sixteen's charges in thirds: half the charges in sixths, which are even (`WordCurrent.charge_in_thirds`).
    A link's quarter turn is for a third of a charge. -/
def q16Thirds (i : Fin 16) : ℤ := WordCurrent.q16 i / 2

theorem q16Thirds_double : ∀ i : Fin 16, 2 * q16Thirds i = WordCurrent.q16 i := by decide

/-- The sixteen's states 0 and 9, of charges `-3` and `1` thirds, exchanged. -/
def fourSwap (w : Fin 16) : Fin 16 := if w = 0 then 9 else if w = 9 then 0 else w

/-- The number of periods the exchange moves a state's charge by. -/
def fourSwapJ (w : Fin 16) : ℤ := if w = 0 then 1 else if w = 9 then -1 else 0

theorem fourSwap_charges : q16Thirds 0 = -3 ∧ q16Thirds 9 = 1 := by decide

/-- The exchange moves a state's charge by a multiple of four thirds. -/
theorem fourSwap_step : ∀ w : Fin 16, q16Thirds (fourSwap w) = q16Thirds w + 4 * fourSwapJ w := by decide

omit [Module ℂ V] in
/-- **The contact that exchanges the first walker's states 0 and 9 does not keep the total**, on a space with a
    value that is not zero: it moves four thirds. -/
theorem fourSwap_not_keepsTotal (v₀ : V) (hv : v₀ ≠ 0) :
    ¬ KeepsTotal (V := V) q16Thirds q16Thirds (fun v w₁ w₂ => v (fourSwap w₁) w₂) := by
  intro h
  have h' := (relabel_keepsTotal_iff q16Thirds q16Thirds
    (fun w : Fin 16 × Fin 16 => (fourSwap w.1, w.2)) v₀ hv).mp h (0, 0)
  revert h'
  decide

/- PLANTED FALSE (must fail): the exchange that moves four thirds claimed to keep the total.
theorem fourSwap_keepsTotal_planted :
    KeepsTotal (V := V) q16Thirds q16Thirds (fun v w₁ w₂ => v (fourSwap w₁) w₂) :=
  relabel_keepsTotal q16Thirds q16Thirds (fun w : Fin 16 × Fin 16 => (fourSwap w.1, w.2)) (fun w => by
    show q16Thirds (fourSwap w.1) + q16Thirds w.2 = q16Thirds w.1 + q16Thirds w.2
    rw [fourSwap_step w.1])
-/

/-- **And at the quarter turns the turn every site function reads off the constraint passes it.** For every spin
    rule that carries the quarter turns, the kernel's among them (`LinkKernel.quarter` is
    `LinkLedger.quarterCharge` at `LinkKernel.pauli`), every site function and every amplitude: the links' quarter
    turns read a charge in thirds modulo four, and the contact moves four. On the pair's wave that turn is the
    pair's transformation for a site function on finitely many sites in angles on finitely many links
    (`pair_gauge_is_labelMul`), and in every angles and for every site function at a field on finitely many links
    (`pair_gauge_is_labelMul_fin`). -/
theorem fourSwap_passes_quarter (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (g : Site → ℤ) (Ψ : Site → Site → Flux ℤ → Fin 16 → Fin 16 → V) :
    labelContact (fun v w₁ w₂ => v (fourSwap w₁) w₂)
        (labelMul q16Thirds q16Thirds (fun σ => (LinkLedger.quarterCharge S hup hdn).act (gaussAngle g σ)) Ψ)
      = labelMul q16Thirds q16Thirds (fun σ => (LinkLedger.quarterCharge S hup hdn).act (gaussAngle g σ))
        (labelContact (fun v w₁ w₂ => v (fourSwap w₁) w₂) Ψ) :=
  relabel_passes_period (LinkLedger.quarterCharge S hup hdn) 4 (quarterCharge_period S hup hdn) q16Thirds q16Thirds
    (fun w => (fourSwap w.1, w.2)) (fun w => fourSwapJ w.1)
    (fun w => by
      show q16Thirds (fourSwap w.1) + q16Thirds w.2 = q16Thirds w.1 + q16Thirds w.2 + 4 * fourSwapJ w.1
      rw [fourSwap_step w.1]
      ring) g Ψ

/-- **The constraint tells the two totals apart.** Where the two share a site, at the first walker's state 0 and
    the second's state 0, the pair's Gauss function after the exchange differs from the one before: the ledger
    holds the four thirds the quarter turns do not read. -/
theorem fourSwap_sector_ne (x : Site) (E : Flux ℤ) :
    pairSector (q16Thirds (fourSwap 0)) (q16Thirds 0) x x E ≠ pairSector (q16Thirds 0) (q16Thirds 0) x x E := by
  rw [pairSector_shared, pairSector_shared]
  exact sector_ne _ _ (by decide) x E

/-- **In given angles the same contact meets the criterion of `LinkField.contact_covariant_iff`**: on values with
    the pair's two labels, the exchange commutes with the two walkers' quarter turns at one common angle. -/
theorem fourSwap_keepsPair (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) :
    KeepsPair (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : Fin 16 × Fin 16 => q16Thirds w.1))
      (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : Fin 16 × Fin 16 => q16Thirds w.2))
      (contactMap (fun (v : Fin 16 × Fin 16 → V) (w : Fin 16 × Fin 16) => v (fourSwap w.1, w.2))) := by
  refine (contact_keepsPair_iff _ _ _).mpr (fun g v => ?_)
  funext w
  show (LinkLedger.quarterCharge S hup hdn).act (q16Thirds (fourSwap w.1) • g)
      ((LinkLedger.quarterCharge S hup hdn).act (q16Thirds w.2 • g) (v (fourSwap w.1, w.2)))
    = (LinkLedger.quarterCharge S hup hdn).act (q16Thirds w.1 • g)
      ((LinkLedger.quarterCharge S hup hdn).act (q16Thirds w.2 • g) (v (fourSwap w.1, w.2)))
  have e : q16Thirds (fourSwap w.1) • g = (4 : ℤ) • (fourSwapJ w.1 * g) + q16Thirds w.1 • g := by
    rw [fourSwap_step w.1]
    simp only [smul_eq_mul]
    ring
  rw [e, (LinkLedger.quarterCharge S hup hdn).act_add, quarterCharge_period]

end QuarterPeriod

/-! ### At the quarter turns, exactly -/

section QuarterExact

variable {V : Type} [AddCommGroup V] [Module ℂ V] {ι₁ ι₂ : Type}

/-- A site function that is `g₀` at one site and zero elsewhere is on finitely many sites. -/
theorem finite_point {G : Type} [AddCommGroup G] (y : Site) (g₀ : G) :
    (Function.support (fun z : Site => if z = y then g₀ else 0)).Finite := by
  refine (Set.finite_singleton y).subset ?_
  intro z hz
  rw [Function.mem_support] at hz
  rw [Set.mem_singleton_iff]
  by_contra hne
  exact hz (if_neg hne)

/-- The site function that is one quarter turn at the origin and none elsewhere. -/
def originOne : Site → ℤ := fun z => if z = (fun _ => 0) then 1 else 0

theorem originOne_finite : (Function.support originOne).Finite := finite_point (fun _ => 0) 1

theorem originOne_at : originOne (fun _ => 0) = 1 := if_pos rfl

/-- Two quarter turns that turn one value that is not zero alike differ by a multiple of four. -/
theorem quarterCharge_act_eq_dvd (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0) (k₁ k₂ : ℤ)
    (h : (LinkLedger.quarterCharge S hup hdn).act k₁ v₀ = (LinkLedger.quarterCharge S hup hdn).act k₂ v₀) :
    (4 : ℤ) ∣ k₁ - k₂ := by
  have h' : (Complex.I ^ k₁) • v₀ = (Complex.I ^ k₂) • v₀ := h
  have hz : (Complex.I ^ k₁ - Complex.I ^ k₂) • v₀ = 0 := by rw [sub_smul, h', sub_self]
  have he : Complex.I ^ k₁ = Complex.I ^ k₂ := by
    rcases smul_eq_zero.mp hz with h0 | h0
    · exact sub_eq_zero.mp h0
    · exact absurd h0 hv
  refine (LinkKernel.I_zpow_eq_one_iff (k₁ - k₂)).mp ?_
  rw [zpow_sub₀ Complex.I_ne_zero, he]
  exact div_self (zpow_ne_zero _ Complex.I_ne_zero)

/-- **At the quarter turns a relabelling passes the transformation of every site function on finitely many sites
    exactly when it moves the total by a multiple of four.** For every spin rule that carries the quarter turns,
    on a space with a value that is not zero: the relabelling commutes, at every shared site and every field on
    the links, with the turn every site function on finitely many sites reads off the constraint, if and only if
    four divides the change of the sum of the two charges at every pair of labels. Four is in the tables' unit,
    four thirds for the sixteen's charges in thirds. `KeepsTotal` asks that the sum does not change
    (`relabel_keepsTotal_iff`). With every site function and every field on the links:
    `relabel_passes_quarter_all_iff`. -/
theorem relabel_passes_quarter_iff (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : Site → ℤ), (Function.support g).Finite → ∀ (x : Site) (E : Flux ℤ),
        CommutesAt q₁ q₂ (fun (v : ι₁ → ι₂ → V) w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
          (fun t => (LinkLedger.quarterCharge S hup hdn).act (gaussAngle g (sector t x E))))
      ↔ ∀ w, (4 : ℤ) ∣ q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) := by
  constructor
  · rintro h ⟨w₁, w₂⟩
    have key := congrFun (congrFun
      (h originOne originOne_finite (fun _ => 0) (fun _ _ => 0) (fun _ _ => v₀)) w₁) w₂
    have key' : (LinkLedger.quarterCharge S hup hdn).act
          (gaussAngle originOne (sector (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) (fun _ => 0) (fun _ _ => 0))) v₀
        = (LinkLedger.quarterCharge S hup hdn).act
          (gaussAngle originOne (sector (q₁ w₁ + q₂ w₂) (fun _ => 0) (fun _ _ => 0))) v₀ := key
    have hd := quarterCharge_act_eq_dvd S hup hdn v₀ hv _ _ key'
    rw [gaussAngle_sector originOne originOne_finite, gaussAngle_sector originOne originOne_finite,
      originOne_at] at hd
    have e : (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) • (1 : ℤ) - ∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • originOne z
        - ((q₁ w₁ + q₂ w₂) • (1 : ℤ) - ∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • originOne z)
        = q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2 - (q₁ w₁ + q₂ w₂) := by
      simp only [smul_eq_mul, mul_one]
      ring
    rw [e] at hd
    exact hd
  · intro h g _ x E
    exact relabel_commutesAt_period (LinkLedger.quarterCharge S hup hdn) 4 (quarterCharge_period S hup hdn) q₁ q₂ τ
      (fun w => (q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2)) / 4)
      (fun w => by
        show q₁ (τ w).1 + q₂ (τ w).2
          = q₁ w.1 + q₂ w.2 + 4 * ((q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2)) / 4)
        have h4 := h w
        omega) g x E

/-- At the quarter turns the action turns the new total as the old, at every angle and on every value, exactly when
    four divides the change of the total: on a space with a value that is not zero. -/
theorem quarter_total_iff (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : ℤ) (w : ι₁ × ι₂) (v : V),
        (LinkLedger.quarterCharge S hup hdn).act ((q₁ (τ w).1 + q₂ (τ w).2) • g) v
          = (LinkLedger.quarterCharge S hup hdn).act ((q₁ w.1 + q₂ w.2) • g) v)
      ↔ ∀ w, (4 : ℤ) ∣ q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) := by
  constructor
  · intro h w
    have key := h 1 w v₀
    have hd := quarterCharge_act_eq_dvd S hup hdn v₀ hv _ _ key
    have hd2 : (4 : ℤ) ∣ (q₁ (τ w).1 + q₂ (τ w).2) • (1 : ℤ) - (q₁ w.1 + q₂ w.2) • (1 : ℤ) := hd
    have e1 : (q₁ (τ w).1 + q₂ (τ w).2) • (1 : ℤ) - (q₁ w.1 + q₂ w.2) • (1 : ℤ)
        = q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) := by
      simp only [smul_eq_mul, mul_one]
    rw [e1] at hd2
    exact hd2
  · intro h g w v
    obtain ⟨j, hj⟩ := h w
    have e : (q₁ (τ w).1 + q₂ (τ w).2) • g = (4 : ℤ) • (j * g) + (q₁ w.1 + q₂ w.2) • g := by
      simp only [smul_eq_mul]
      linear_combination g * hj
    have e2 : (LinkLedger.quarterCharge S hup hdn).act ((4 : ℤ) • (j * g) + (q₁ w.1 + q₂ w.2) • g) v
        = (LinkLedger.quarterCharge S hup hdn).act ((q₁ w.1 + q₂ w.2) • g) v := by
      rw [(LinkLedger.quarterCharge S hup hdn).act_add, quarterCharge_period S hup hdn]
    exact (congrArg (fun k => (LinkLedger.quarterCharge S hup hdn).act k v) e).trans e2

/-- **In given angles, at the quarter turns, a relabelling passes the pair's turns exactly when it moves the total
    by a multiple of four.** For every spin rule that carries the quarter turns, on a space with a value that is
    not zero: the contact that relabels the pair where the two share a site commutes with the two walkers' quarter
    turns at one common angle (`KeepsPair`, the criterion of `LinkField.contact_covariant_iff`) if and only if four
    divides the change of the sum of the two charges at every pair of labels. Four is in the tables' unit: four
    thirds for the sixteen's charges in thirds. -/
theorem relabel_keepsPair_quarter_iff (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    KeepsPair (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₁ w.1))
        (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₂ w.2))
        (contactMap (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w)))
      ↔ ∀ w, (4 : ℤ) ∣ q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) :=
  (relabel_keepsPair_iff S (LinkLedger.quarterCharge S hup hdn) q₁ q₂ τ).trans
    (quarter_total_iff S hup hdn v₀ hv q₁ q₂ τ)

/-- **So at the quarter turns a relabelling is covariant, for every site function and every amplitude, exactly when it
    moves the total by a multiple of four.** On a space with a value that is not zero, the transformation passes
    through the contact that relabels the pair where the two share a site, for every choice of site angles, a uniform
    angle and a ramp among them, and every amplitude of the pair, if and only if four divides the change of the sum of
    the two charges at every pair of labels (`LinkField.contact_covariant_iff` with `relabel_keepsPair_quarter_iff`).
    -/
theorem relabel_covariant_quarter_iff (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : Site → ℤ) (Ψ : Site → Site → (ι₁ × ι₂ → V)),
        pairOnSite (contactMap (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w)))
            (pairGauge
              (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₁ w.1))
              (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₂ w.2)) g Ψ)
          = pairGauge
              (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₁ w.1))
              (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₂ w.2)) g
              (pairOnSite (contactMap (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w))) Ψ))
      ↔ ∀ w, (4 : ℤ) ∣ q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) :=
  (contact_covariant_iff
      (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₁ w.1))
      (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₂ w.2))
      (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w))).trans
    ((contact_keepsPair_iff
      (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₁ w.1))
      (WordCurrent.wordCharge S (LinkLedger.quarterCharge S hup hdn) (fun w : ι₁ × ι₂ => q₂ w.2))
      (fun (v : ι₁ × ι₂ → V) (w : ι₁ × ι₂) => v (τ w))).symm.trans
      (relabel_keepsPair_quarter_iff S hup hdn v₀ hv q₁ q₂ τ))

end QuarterExact

/-! ### The pair's transformation is the multiplication, and the condition for every charge

`gauge_is_gaussMul` is one walker's. On the pair's wave, for angles on finitely many links and a site function on
finitely many sites (`pair_gauge_is_labelMul`), or at a field on finitely many links (`pair_gauge_is_labelMul_fin`),
the transformation of sites and links is the multiplication by the turn the site function reads off the pair's Gauss
function. A relabelling commutes with the turns the site
functions read off the constraint exactly when the action turns the new total as the old, for every charge: the
right side of `relabel_keepsPair_iff`. -/

section PairTurn

/-- `gaussAngle_sector` at a field on finitely many links: nothing is asked of the site function. -/
theorem gaussAngle_sector_fin {G : Type} [AddCommGroup G] (g : Site → G) (t : ℤ) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    gaussAngle g (sector t x E) = t • g x - ∑ᶠ z : Site, divL E z • g z := by
  have hs : ∑ᶠ z : Site, sector t x E z • g z = ∑ᶠ z : Site, divL E z • g z - t • g x := by
    have f1 : (Function.support fun z => divL E z • g z).Finite :=
      finite_pair_left (fun z => divL E z) (finite_divL E hE) g
    have f2 : (Function.support fun z : Site => (if z = x then t else 0) • g z).Finite := by
      refine (Set.finite_singleton x).subset fun z hz => ?_
      rw [Function.mem_support] at hz
      rw [Set.mem_singleton_iff]
      by_contra hc
      exact hz (by rw [if_neg hc, zero_smul])
    have hfun : (fun z : Site => sector t x E z • g z)
        = fun z => divL E z • g z - (if z = x then t else 0) • g z := by
      funext z
      show (divL E z - (if z = x then t else 0)) • g z = _
      rw [sub_smul]
    have hone : ∑ᶠ z : Site, (if z = x then t else 0) • g z = t • g x := by
      rw [finsum_eq_single (fun z : Site => (if z = x then t else 0) • g z) x]
      · show (if x = x then t else 0) • g x = t • g x
        rw [if_pos rfl]
      · intro z hz
        show (if z = x then t else 0) • g z = 0
        rw [if_neg hz, zero_smul]
    rw [hfun, finsum_sub_distrib f1 f2, hone]
  unfold gaussAngle
  rw [hs, neg_sub]

/-- **The multiplications compose as the site functions add, for every two of them**, at a field on finitely many
    links. -/
theorem gaussMul_gaussAngle_add_fin {V G : Type} [AddCommGroup V] [AddCommGroup G] {S : Spin V} (c : Charge S G)
    (q : ℤ) (g₁ g₂ : Site → G) (Ψ : Site → Flux ℤ → V) (x : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    gaussMul q (fun σ => c.act (gaussAngle (fun z => g₁ z + g₂ z) σ)) Ψ x E
      = gaussMul q (fun σ => c.act (gaussAngle g₁ σ)) (gaussMul q (fun σ => c.act (gaussAngle g₂ σ)) Ψ) x E := by
  show c.act (gaussAngle (fun z => g₁ z + g₂ z) (sector q x E)) (Ψ x E)
    = c.act (gaussAngle g₁ (sector q x E)) (c.act (gaussAngle g₂ (sector q x E)) (Ψ x E))
  have f1 := finite_pair_left (fun z => divL E z) (finite_divL E hE) g₁
  have f2 := finite_pair_left (fun z => divL E z) (finite_divL E hE) g₂
  have h : (fun z : Site => divL E z • (g₁ z + g₂ z)) = fun z => divL E z • g₁ z + divL E z • g₂ z := by
    funext z
    rw [smul_add]
  rw [gaussAngle_sector_fin _ q x E hE, gaussAngle_sector_fin g₁ q x E hE, gaussAngle_sector_fin g₂ q x E hE,
    ← c.act_add, h, finsum_add_distrib f1 f2, smul_add]
  congr 1
  abel

/-- The angle a site function on finitely many sites reads off the pair's Gauss function: the two walkers' own
    turns less the turn of the links' divergence. -/
theorem gaussAngle_pairSector {G : Type} [AddCommGroup G] (g : Site → G) (hg : (Function.support g).Finite)
    (t₁ t₂ : ℤ) (x₁ x₂ : Site) (E : Flux ℤ) :
    gaussAngle g (pairSector t₁ t₂ x₁ x₂ E) = t₁ • g x₁ + t₂ • g x₂ - ∑ᶠ z : Site, divL E z • g z := by
  have f1 := finite_pair g hg (fun z => divL E z)
  have f3 := finite_pair g hg (fun z => if z = x₂ then t₂ else 0)
  have f2 := finite_pair g hg (fun z => if z = x₁ then t₁ else 0)
  have f12 : (Function.support fun z : Site => divL E z • g z - (if z = x₁ then t₁ else 0) • g z).Finite := by
    have e : (fun z : Site => divL E z • g z - (if z = x₁ then t₁ else 0) • g z)
        = fun z => (divL E z - (if z = x₁ then t₁ else 0)) • g z := by
      funext z
      rw [sub_smul]
    rw [e]
    exact finite_pair g hg (fun z => divL E z - (if z = x₁ then t₁ else 0))
  have hfun : (fun z : Site => pairSector t₁ t₂ x₁ x₂ E z • g z)
      = fun z => (divL E z • g z - (if z = x₁ then t₁ else 0) • g z) - (if z = x₂ then t₂ else 0) • g z := by
    funext z
    show (divL E z - (if z = x₁ then t₁ else 0) - (if z = x₂ then t₂ else 0)) • g z = _
    rw [sub_smul, sub_smul]
  have hone : ∀ (t : ℤ) (x : Site), ∑ᶠ z : Site, (if z = x then t else 0) • g z = t • g x := by
    intro t x
    rw [finsum_eq_single (fun z : Site => (if z = x then t else 0) • g z) x]
    · show (if x = x then t else 0) • g x = t • g x
      rw [if_pos rfl]
    · intro z hz
      show (if z = x then t else 0) • g z = 0
      rw [if_neg hz, zero_smul]
  have hs : ∑ᶠ z : Site, pairSector t₁ t₂ x₁ x₂ E z • g z
      = ∑ᶠ z : Site, divL E z • g z - t₁ • g x₁ - t₂ • g x₂ := by
    rw [hfun, finsum_sub_distrib f12 f3, finsum_sub_distrib f1 f2, hone, hone]
  unfold gaussAngle
  rw [hs]
  abel

/-- The same at a field on finitely many links, for every site function. -/
theorem gaussAngle_pairSector_fin {G : Type} [AddCommGroup G] (g : Site → G) (t₁ t₂ : ℤ) (x₁ x₂ : Site)
    (E : Flux ℤ) (hE : ∀ b, (Function.support (E b)).Finite) :
    gaussAngle g (pairSector t₁ t₂ x₁ x₂ E) = t₁ • g x₁ + t₂ • g x₂ - ∑ᶠ z : Site, divL E z • g z := by
  have f1 : (Function.support fun z => divL E z • g z).Finite :=
    finite_pair_left (fun z => divL E z) (finite_divL E hE) g
  have fp : ∀ (t : ℤ) (x : Site), (Function.support fun z : Site => (if z = x then t else 0) • g z).Finite := by
    intro t x
    refine (Set.finite_singleton x).subset fun z hz => ?_
    rw [Function.mem_support] at hz
    rw [Set.mem_singleton_iff]
    by_contra hc
    exact hz (by rw [if_neg hc, zero_smul])
  have f12 : (Function.support fun z : Site => divL E z • g z - (if z = x₁ then t₁ else 0) • g z).Finite := by
    have e : (fun z : Site => divL E z • g z - (if z = x₁ then t₁ else 0) • g z)
        = fun z => (divL E z - (if z = x₁ then t₁ else 0)) • g z := by
      funext z
      rw [sub_smul]
    rw [e]
    exact finite_pair_left (fun z => divL E z - (if z = x₁ then t₁ else 0))
      (finite_fieldSub (fun z => divL E z) (fun z => if z = x₁ then t₁ else 0) (finite_divL E hE)
        (finite_point x₁ t₁)) g
  have hfun : (fun z : Site => pairSector t₁ t₂ x₁ x₂ E z • g z)
      = fun z => (divL E z • g z - (if z = x₁ then t₁ else 0) • g z) - (if z = x₂ then t₂ else 0) • g z := by
    funext z
    show (divL E z - (if z = x₁ then t₁ else 0) - (if z = x₂ then t₂ else 0)) • g z = _
    rw [sub_smul, sub_smul]
  have hone : ∀ (t : ℤ) (x : Site), ∑ᶠ z : Site, (if z = x then t else 0) • g z = t • g x := by
    intro t x
    rw [finsum_eq_single (fun z : Site => (if z = x then t else 0) • g z) x]
    · show (if x = x then t else 0) • g x = t • g x
      rw [if_pos rfl]
    · intro z hz
      show (if z = x then t else 0) • g z = 0
      rw [if_neg hz, zero_smul]
  have hs : ∑ᶠ z : Site, pairSector t₁ t₂ x₁ x₂ E z • g z
      = ∑ᶠ z : Site, divL E z • g z - t₁ • g x₁ - t₂ • g x₂ := by
    rw [hfun, finsum_sub_distrib f12 (fp t₂ x₂), finsum_sub_distrib f1 (fp t₁ x₁), hone, hone]
  unfold gaussAngle
  rw [hs]
  abel

/-- The labelled pair's amplitude `Ψ` in the angles `u`, as an amplitude over the two sites and the links' own
    field: the value at `E` is turned by `pairing E u`, as one walker's `wave` is. -/
def pairWave {V G : Type} [AddCommGroup V] [AddCommGroup G] {ι₁ ι₂ : Type} {S : Spin V} (c : Charge S G)
    (u : Links G) (Ψ : Site → Site → (ι₁ × ι₂ → V)) : Site → Site → Flux ℤ → ι₁ → ι₂ → V :=
  fun x₁ x₂ E w₁ w₂ => c.act (pairing E u) (Ψ x₁ x₂ (w₁, w₂))

/-- **The pair's transformation of sites and links, on the pair's wave, is the multiplication by the turn read off
    the pair's Gauss function.** For angles on finitely many links and a site function on finitely many sites: the
    wave of the transformed amplitude in the transformed angles is the wave's `labelMul`, each pair of labels
    turned by the angle the site function reads off the pair's Gauss function at that pair's two charges.
    `gauge_is_gaussMul` is this for one walker. -/
theorem pair_gauge_is_labelMul {V G : Type} [AddCommGroup V] [AddCommGroup G] {ι₁ ι₂ : Type} (S : Spin V)
    (c : Charge S G) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (u : Links G) (hu : FiniteLinks u) (g : Site → G)
    (hg : (Function.support g).Finite) (Ψ : Site → Site → (ι₁ × ι₂ → V)) :
    pairWave c (gaugeLinks g u)
        (pairGauge (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₁ w.1))
          (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₂ w.2)) g Ψ)
      = labelMul q₁ q₂ (fun σ => c.act (gaussAngle g σ)) (pairWave c u Ψ) := by
  funext x₁ x₂ E w₁ w₂
  show c.act (pairing E (gaugeLinks g u)) (c.act (q₁ w₁ • g x₁) (c.act (q₂ w₂ • g x₂) (Ψ x₁ x₂ (w₁, w₂))))
    = c.act (gaussAngle g (pairSector (q₁ w₁) (q₂ w₂) x₁ x₂ E)) (c.act (pairing E u) (Ψ x₁ x₂ (w₁, w₂)))
  rw [pairing_gauge u hu g hg, gaussAngle_pairSector g hg, ← c.act_add, ← c.act_add, ← c.act_add]
  congr 1
  abel

/-- The same in every angles and for every site function, at a field on finitely many links. -/
theorem pair_gauge_is_labelMul_fin {V G : Type} [AddCommGroup V] [AddCommGroup G] {ι₁ ι₂ : Type} (S : Spin V)
    (c : Charge S G) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (u : Links G) (g : Site → G)
    (Ψ : Site → Site → (ι₁ × ι₂ → V)) (x₁ x₂ : Site) (E : Flux ℤ)
    (hE : ∀ b, (Function.support (E b)).Finite) :
    pairWave c (gaugeLinks g u)
        (pairGauge (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₁ w.1))
          (WordCurrent.wordCharge S c (fun w : ι₁ × ι₂ => q₂ w.2)) g Ψ) x₁ x₂ E
      = labelMul q₁ q₂ (fun σ => c.act (gaussAngle g σ)) (pairWave c u Ψ) x₁ x₂ E := by
  funext w₁ w₂
  show c.act (pairing E (gaugeLinks g u)) (c.act (q₁ w₁ • g x₁) (c.act (q₂ w₂ • g x₂) (Ψ x₁ x₂ (w₁, w₂))))
    = c.act (gaussAngle g (pairSector (q₁ w₁) (q₂ w₂) x₁ x₂ E)) (c.act (pairing E u) (Ψ x₁ x₂ (w₁, w₂)))
  rw [pairing_gauge_fin u g E hE, gaussAngle_pairSector_fin g (q₁ w₁) (q₂ w₂) x₁ x₂ E hE, ← c.act_add,
    ← c.act_add, ← c.act_add]
  congr 1
  abel

/-- The angle the site function that is `h` at the origin and zero elsewhere reads off a walker of charge `t` at
    the origin. -/
theorem point_angle {G : Type} [AddCommGroup G] (h : G) (t : ℤ) (E : Flux ℤ) :
    gaussAngle (fun z : Site => if z = (fun _ => 0) then h else 0) (sector t (fun _ => 0) E)
      = t • h - ∑ᶠ z : Site, divL E z • (if z = (fun _ => 0) then h else 0) := by
  have e := gaussAngle_sector (fun z : Site => if z = (fun _ => 0) then h else 0)
    (finite_point (fun _ => 0) h) t (fun _ => 0) E
  have e' : gaussAngle (fun z : Site => if z = (fun _ => 0) then h else 0) (sector t (fun _ => 0) E)
      = t • (if (fun _ => 0 : Site) = (fun _ => 0) then h else 0)
        - ∑ᶠ z : Site, divL E z • (if z = (fun _ => 0) then h else 0) := e
  rw [e', if_pos rfl]

/-- **For every charge, a relabelling commutes with the turns read off the constraint exactly when the action
    turns the new total as the old.** The relabelling commutes, at every shared site and every field on the links,
    with the turn every site function on finitely many sites reads off the constraint, if and only if, at every
    angle, the action at the sum of the two charges after the relabelling is the action at their sum before it:
    the right side of `relabel_keepsPair_iff`. So for a relabelling the criterion in given angles
    (`LinkField.contact_covariant_iff`) and the condition on the turns read off the constraint are one, for every
    charge. -/
theorem relabel_passes_iff {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {ι₁ ι₂ : Type}
    {S : Spin V} (c : Charge S G) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : Site → G), (Function.support g).Finite → ∀ (x : Site) (E : Flux ℤ),
        CommutesAt q₁ q₂ (fun (v : ι₁ → ι₂ → V) w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
          (fun t => c.act (gaussAngle g (sector t x E))))
      ↔ ∀ (h : G) (w : ι₁ × ι₂) (v : V),
          c.act ((q₁ (τ w).1 + q₂ (τ w).2) • h) v = c.act ((q₁ w.1 + q₂ w.2) • h) v := by
  constructor
  · rintro H h ⟨w₁, w₂⟩ v
    have key := congrFun (congrFun
      (H (fun z : Site => if z = (fun _ => 0) then h else 0) (finite_point (fun _ => 0) h) (fun _ => 0)
        (fun _ _ => (0 : ℤ))
        (fun _ _ => c.act (∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • (if z = (fun _ => 0) then h else 0)) v))
      w₁) w₂
    have key' : c.act (gaussAngle (fun z : Site => if z = (fun _ => 0) then h else 0)
            (sector (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) (fun _ => 0) (fun _ _ => (0 : ℤ))))
          (c.act (∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • (if z = (fun _ => 0) then h else 0)) v)
        = c.act (gaussAngle (fun z : Site => if z = (fun _ => 0) then h else 0)
            (sector (q₁ w₁ + q₂ w₂) (fun _ => 0) (fun _ _ => (0 : ℤ))))
          (c.act (∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • (if z = (fun _ => 0) then h else 0)) v) := key
    rw [point_angle, point_angle, ← c.act_add, ← c.act_add, sub_add_cancel, sub_add_cancel] at key'
    exact key'
  · intro hcrit g hg x E v
    funext w₁ w₂
    show c.act (gaussAngle g (sector (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) x E))
        (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
      = c.act (gaussAngle g (sector (q₁ w₁ + q₂ w₂) x E)) (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
    have e : ∀ t : ℤ, gaussAngle g (sector t x E) = -(∑ᶠ z : Site, divL E z • g z) + t • g x := by
      intro t
      rw [gaussAngle_sector g hg]
      abel
    rw [e, e, c.act_add, c.act_add]
    exact congrArg (c.act (-(∑ᶠ z : Site, divL E z • g z))) (hcrit (g x) (w₁, w₂) _)

/-- The field on the links that is zero on every link is on finitely many links. -/
theorem zero_flux_finite (b : Axis) : (Function.support ((fun _ _ => (0 : ℤ) : Flux ℤ) b)).Finite := by
  refine Set.finite_empty.subset fun z hz => ?_
  rw [Function.mem_support] at hz
  exact absurd rfl hz

/-- The angle the uniform site function `h` reads off a walker of charge `t` at the origin, in the zero field. -/
theorem uniform_angle {G : Type} [AddCommGroup G] (h : G) (t : ℤ) :
    gaussAngle (fun _ : Site => h) (sector t (fun _ => 0) (fun _ _ => (0 : ℤ)))
      = t • h - ∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • h :=
  gaussAngle_sector_fin (fun _ : Site => h) t (fun _ => 0) (fun _ _ => (0 : ℤ)) zero_flux_finite

/-- **The same with every site function, at every field on finitely many links.** For every charge a relabelling
    commutes, at every shared site and every field on finitely many links, with the turn every site function
    reads off the constraint, a uniform angle and a ramp among them, exactly when the action turns the new total
    as the old. The uniform site functions at the zero field are enough for the condition. -/
theorem relabel_passes_fin_iff {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {ι₁ ι₂ : Type}
    {S : Spin V} (c : Charge S G) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : Site → G) (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) →
        CommutesAt q₁ q₂ (fun (v : ι₁ → ι₂ → V) w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
          (fun t => c.act (gaussAngle g (sector t x E))))
      ↔ ∀ (h : G) (w : ι₁ × ι₂) (v : V),
          c.act ((q₁ (τ w).1 + q₂ (τ w).2) • h) v = c.act ((q₁ w.1 + q₂ w.2) • h) v := by
  constructor
  · rintro H h ⟨w₁, w₂⟩ v
    have key := congrFun (congrFun
      (H (fun _ : Site => h) (fun _ => 0) (fun _ _ => (0 : ℤ)) zero_flux_finite
        (fun _ _ => c.act (∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • h) v))
      w₁) w₂
    have key' : c.act (gaussAngle (fun _ : Site => h)
            (sector (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) (fun _ => 0) (fun _ _ => (0 : ℤ))))
          (c.act (∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • h) v)
        = c.act (gaussAngle (fun _ : Site => h)
            (sector (q₁ w₁ + q₂ w₂) (fun _ => 0) (fun _ _ => (0 : ℤ))))
          (c.act (∑ᶠ z : Site, divL (fun _ _ => (0 : ℤ)) z • h) v) := key
    rw [uniform_angle, uniform_angle, ← c.act_add, ← c.act_add, sub_add_cancel, sub_add_cancel] at key'
    exact key'
  · intro hcrit g x E hE v
    funext w₁ w₂
    show c.act (gaussAngle g (sector (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) x E))
        (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
      = c.act (gaussAngle g (sector (q₁ w₁ + q₂ w₂) x E)) (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
    have e : ∀ t : ℤ, gaussAngle g (sector t x E) = -(∑ᶠ z : Site, divL E z • g z) + t • g x := by
      intro t
      rw [gaussAngle_sector_fin g t x E hE]
      abel
    rw [e, e, c.act_add, c.act_add]
    exact congrArg (c.act (-(∑ᶠ z : Site, divL E z • g z))) (hcrit (g x) (w₁, w₂) _)

/-- **`relabel_passes_quarter_iff` with every site function, at every field on finitely many links.** At the quarter
    turns, on a space with a value that is not zero, a relabelling commutes with the turn every site function reads
    off the constraint, at every shared site and every field on finitely many links, exactly when four divides the
    change of the sum of the two charges at every pair of labels. -/
theorem relabel_passes_quarter_fin_iff {V : Type} [AddCommGroup V] [Module ℂ V] {ι₁ ι₂ : Type} (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : Site → ℤ) (x : Site) (E : Flux ℤ), (∀ b, (Function.support (E b)).Finite) →
        CommutesAt q₁ q₂ (fun (v : ι₁ → ι₂ → V) w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
          (fun t => (LinkLedger.quarterCharge S hup hdn).act (gaussAngle g (sector t x E))))
      ↔ ∀ w, (4 : ℤ) ∣ q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) :=
  (relabel_passes_fin_iff (LinkLedger.quarterCharge S hup hdn) q₁ q₂ τ).trans
    (quarter_total_iff S hup hdn v₀ hv q₁ q₂ τ)

/-- **With every site function and every field on the links.** For every charge a relabelling commutes, at every
    shared site and every field on the links, with the turn every site function reads off the constraint, exactly
    when the action turns the new total as the old. The site functions on finitely many sites are enough for the
    condition (`relabel_passes_iff`), and the condition gives every site function and every field
    (`gaussTurn_congr`). -/
theorem relabel_passes_all_iff {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {ι₁ ι₂ : Type}
    {S : Spin V} (c : Charge S G) (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : Site → G) (x : Site) (E : Flux ℤ),
        CommutesAt q₁ q₂ (fun (v : ι₁ → ι₂ → V) w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
          (fun t => c.act (gaussAngle g (sector t x E))))
      ↔ ∀ (h : G) (w : ι₁ × ι₂) (v : V),
          c.act ((q₁ (τ w).1 + q₂ (τ w).2) • h) v = c.act ((q₁ w.1 + q₂ w.2) • h) v := by
  constructor
  · intro H
    exact (relabel_passes_iff c q₁ q₂ τ).mp (fun g _ x E => H g x E)
  · intro hcrit g x E v
    funext w₁ w₂
    show c.act (gaussAngle g (sector (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) x E))
        (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
      = c.act (gaussAngle g (sector (q₁ w₁ + q₂ w₂) x E)) (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
    exact gaussTurn_congr c g x E (q₁ w₁ + q₂ w₂) (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2)
      (fun u => hcrit (g x) (w₁, w₂) u) _

/-- **At the quarter turns, with every site function and every field on the links.** On a space with a value that is
    not zero, a relabelling commutes with
    the turn every site function reads off the constraint, at every shared site and every field on the links,
    exactly when four divides the change of the sum of the two charges at every pair of labels. -/
theorem relabel_passes_quarter_all_iff {V : Type} [AddCommGroup V] [Module ℂ V] {ι₁ ι₂ : Type} (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    (∀ (g : Site → ℤ) (x : Site) (E : Flux ℤ),
        CommutesAt q₁ q₂ (fun (v : ι₁ → ι₂ → V) w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
          (fun t => (LinkLedger.quarterCharge S hup hdn).act (gaussAngle g (sector t x E))))
      ↔ ∀ w, (4 : ℤ) ∣ q₁ (τ w).1 + q₂ (τ w).2 - (q₁ w.1 + q₂ w.2) :=
  (relabel_passes_all_iff (LinkLedger.quarterCharge S hup hdn) q₁ q₂ τ).trans
    (quarter_total_iff S hup hdn v₀ hv q₁ q₂ τ)

/- PLANTED FALSE (must fail): a relabelling claimed to pass at the quarter turns with nothing asked of it.
theorem relabel_passes_quarter_planted {V : Type} [AddCommGroup V] [Module ℂ V] {ι₁ ι₂ : Type} (S : Spin V)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (v₀ : V) (hv : v₀ ≠ 0)
    (q₁ : ι₁ → ℤ) (q₂ : ι₂ → ℤ) (τ : ι₁ × ι₂ → ι₁ × ι₂) (g : Site → ℤ) (x : Site) (E : Flux ℤ) :
    CommutesAt q₁ q₂ (fun (v : ι₁ → ι₂ → V) w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
      (fun t => (LinkLedger.quarterCharge S hup hdn).act (gaussAngle g (sector t x E))) :=
  (relabel_passes_quarter_all_iff S hup hdn v₀ hv q₁ q₂ τ).mpr (fun w => dvd_refl _) g x E
-/

end PairTurn

/-- **Under the kernel's rule the contact that multiplies by `i` commutes with every additive function that
    passes the rule.** With values in `C^2`, the contact of `smul_I_not_commutes_conj` commutes at the site with
    every function chosen by the total that is additive and passes the kernel's rule
    (`LinkKernel.kernel_additive_passes_I`): the conjugation, on values in `ℂ`, is no such function. Where such a
    function is real-linear it is a number (`LinkKernel.kernel_real_linear_is_number`), which commutes with `i`
    in every space: beyond the numbers this covers additive maps that are not real-linear. -/
theorem smul_I_commutes_kernel {A ι₁ ι₂ : Type} [AddCommGroup A] (q₁ : ι₁ → A) (q₂ : ι₂ → A)
    (m : A → LinkKernel.C2 → LinkKernel.C2) (hadd : ∀ t v w, m t (v + w) = m t v + m t w)
    (hup : ∀ t a v, m t (LinkKernel.pauli.up a v) = LinkKernel.pauli.up a (m t v)) :
    CommutesAt (V := LinkKernel.C2) q₁ q₂ (fun v w₁ w₂ => Complex.I • v w₁ w₂) m := by
  intro v
  funext w₁ w₂
  exact (LinkKernel.kernel_additive_passes_I (m (q₁ w₁ + q₂ w₂)) (hadd _) (hup _) (v w₁ w₂)).symm

/-! ## 4. The corners -/

section Pattern

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {R : Type} [Semiring R] [Module R V]

/-- **A pattern on the sites passes through the step part by part, in every link field.** A number `χ` at each
    site, with a spin rule and an action that pass numbers through: the step of the field with the pattern on it
    has the pattern's number `n` half-cells behind on the forward part of the field's own step, and its number `n`
    ahead on the back part. The two parts are the field's own, carried through the same links by the same action. -/
theorem linkHop_pattern (S : Spin V) (c : Charge S G)
    (hup : ∀ (a : Axis) (z : R) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : R) (v : V), S.dn a (z • v) = z • S.dn a v)
    (hact : ∀ (g : G) (z : R) (v : V), c.act g (z • v) = z • c.act g v)
    (χ : Site → R) (u : Links G) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    linkHop S c u a n (fun y => χ y • ψ y) x
      = χ (move a (-(n : ℤ)) x) • S.up a (carryFwd c u a n ψ x)
        + χ (move a (n : ℤ) x) • S.dn a (carryBack c u a n ψ x) := by
  simp only [linkHop, carryFwd, carryBack, hact, hup, hdn]

/-- **The transformation does not see the pattern**, for an action that passes numbers through. -/
theorem gaugeField_pattern {S : Spin V} (c : Charge S G)
    (hact : ∀ (g : G) (z : R) (v : V), c.act g (z • v) = z • c.act g v)
    (g : Site → G) (χ : Site → R) (ψ : Site → V) :
    gaugeField c g (fun y => χ y • ψ y) = fun y => χ y • gaugeField c g ψ y := by
  funext y
  exact hact (g y) (χ y) (ψ y)

end Pattern

section Wave

variable {V : Type} [AddCommGroup V] [Module ℂ V] {G : Type} [AddCommGroup G]

/-- The wave of the corner `κ` of the zone at the site `x`: `i^(κ · x)`, a quarter turn for each half-cell along an
    axis where `κ` is `1`, so a half turn a cell. The eight corners are the `κ` with entries `0` and `1`. This is
    the corner as `Forced.corner_phase`, `NuWeakRead.walkOf` and `CornerHands` read it, a momentum a cell
    (`cornerWave_eq_exp`). -/
def cornerWave (κ : Axis → ℤ) (x : Site) : ℂ := Complex.I ^ ramp κ x

theorem cornerWave_move (κ : Axis → ℤ) (a : Axis) (n : ℤ) (x : Site) :
    cornerWave κ (move a n x) = Complex.I ^ (n * κ a) * cornerWave κ x := by
  unfold cornerWave
  rw [ramp_move, zpow_add₀ Complex.I_ne_zero, mul_comm, smul_eq_mul]

/-- **Every corner answers the links with the component's own charge**, for a spin rule and an action that pass complex
    numbers. The field at the corner `κ` (the corner's wave on a field `ψ`) steps, in every link field `u` and with the
    one action `c`, to the corner's wave on the two parts of the step of `ψ`, the forward part with `i^(-n κ_a)` and the
    back part with `i^(n κ_a)`. The links turn each part as they turn it in the step of `ψ`: the corner changes the walk
    and no part's charge. -/
theorem cornerWave_step (S : Spin V) (c : Charge S G)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (hact : ∀ (g : G) (z : ℂ) (v : V), c.act g (z • v) = z • c.act g v)
    (κ : Axis → ℤ) (a : Axis) (n : ℕ) (u : Links G) (ψ : Site → V) (x : Site) :
    linkHop S c u a n (fun y => cornerWave κ y • ψ y) x
      = cornerWave κ x • (Complex.I ^ (-((n : ℤ) * κ a)) • S.up a (carryFwd c u a n ψ x)
          + Complex.I ^ ((n : ℤ) * κ a) • S.dn a (carryBack c u a n ψ x)) := by
  rw [linkHop_pattern S c hup hdn hact, cornerWave_move, cornerWave_move, smul_add, smul_smul, smul_smul,
    neg_mul, mul_comm (cornerWave κ x), mul_comm (cornerWave κ x)]

theorem I_zpow_two : Complex.I ^ (2 : ℤ) = -1 := by
  have h : Complex.I ^ (2 : ℤ) = Complex.I ^ (2 : ℕ) := zpow_natCast Complex.I 2
  rw [h, Complex.I_sq]

theorem neg_one_zpow_neg (k : ℤ) : (-1 : ℂ) ^ (-k) = (-1 : ℂ) ^ k := by
  rw [zpow_neg, ← inv_zpow, inv_neg_one]

/-- **A sub-step of one cell at a corner**, for a spin rule and an action that pass complex numbers. Over two
    half-cells the corner's wave is a sign on the whole step: the step of the field at the corner is `(-1)^(κ_a)` times
    the corner's wave on the step of the field. -/
theorem cornerWave_step_cell (S : Spin V) (c : Charge S G)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (hact : ∀ (g : G) (z : ℂ) (v : V), c.act g (z • v) = z • c.act g v)
    (κ : Axis → ℤ) (a : Axis) (u : Links G) (ψ : Site → V) (x : Site) :
    linkHop S c u a 2 (fun y => cornerWave κ y • ψ y) x
      = (cornerWave κ x * (-1 : ℂ) ^ κ a) • linkHop S c u a 2 ψ x := by
  have e2 : Complex.I ^ (((2 : ℕ) : ℤ) * κ a) = (-1 : ℂ) ^ κ a := by
    rw [Nat.cast_ofNat, zpow_mul, I_zpow_two]
  have e1 : Complex.I ^ (-(((2 : ℕ) : ℤ) * κ a)) = (-1 : ℂ) ^ κ a := by
    rw [Nat.cast_ofNat, ← mul_neg, zpow_mul, I_zpow_two, neg_one_zpow_neg]
  rw [cornerWave_step S c hup hdn hact, e1, e2, ← smul_add, smul_smul, linkHop_parts]

/-- **A sub-step of one half-cell at a corner that turns along its axis**, for a spin rule and an action that pass
    complex numbers. Where `κ_a = 1` the forward part takes `-i` and the back part `i`: the step of the field at the
    corner is `i` times the corner's wave on the back part less the forward part. -/
theorem cornerWave_step_half (S : Spin V) (c : Charge S G)
    (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (hact : ∀ (g : G) (z : ℂ) (v : V), c.act g (z • v) = z • c.act g v)
    (κ : Axis → ℤ) (a : Axis) (hκ : κ a = 1) (u : Links G) (ψ : Site → V) (x : Site) :
    linkHop S c u a 1 (fun y => cornerWave κ y • ψ y) x
      = (cornerWave κ x * Complex.I) • (S.dn a (carryBack c u a 1 ψ x) - S.up a (carryFwd c u a 1 ψ x)) := by
  have e2 : Complex.I ^ (((1 : ℕ) : ℤ) * κ a) = Complex.I := by
    rw [hκ, Nat.cast_one, mul_one, zpow_one]
  have e1 : Complex.I ^ (-(((1 : ℕ) : ℤ) * κ a)) = -Complex.I := by
    rw [hκ, Nat.cast_one, mul_one, zpow_neg, zpow_one, Complex.inv_I]
  rw [cornerWave_step S c hup hdn hact, e1, e2, neg_smul, ← sub_eq_neg_add, ← smul_sub, smul_smul]

/-- `i` is the quarter turn. -/
theorem I_eq_exp : Complex.I = Complex.exp (((Real.pi / 2 : ℝ) : ℂ) * Complex.I) := by
  rw [Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin, Real.cos_pi_div_two, Real.sin_pi_div_two]
  simp

/-- **The corner's wave is the plane wave at the spine's corner, read a cell.** For a corner `n` of
    `Forced.corner`, the wave `cornerWave` with `κ_a = 1` where `n a` holds is the plane wave whose momentum a
    half-cell is `Forced.corner n a / 2`: the momentum `NuWeakRead.walkOf (Forced.corner n)` gives the walk, at
    which `CornerHands` reads the hands. -/
theorem cornerWave_eq_exp (n : Axis → Bool) (x : Site) :
    cornerWave (fun a => if n a then 1 else 0) x
      = Complex.exp (Complex.I * ((∑ a : Axis, CIRISHolon.Forced.corner n a / 2 * (x a : ℝ) : ℝ) : ℂ)) := by
  unfold cornerWave
  conv_lhs => rw [I_eq_exp]
  rw [← Complex.exp_int_mul]
  congr 1
  have h : ((ramp (fun a => if n a then (1 : ℤ) else 0) x : ℤ) : ℝ) * (Real.pi / 2)
      = ∑ a : Axis, CIRISHolon.Forced.corner n a / 2 * (x a : ℝ) := by
    unfold ramp CIRISHolon.Forced.corner
    rw [Fin.sum_univ_three, Fin.sum_univ_three]
    cases h0 : n 0 <;> cases h1 : n 1 <;> cases h2 : n 2 <;> simp [h0, h1, h2] <;> ring
  rw [← h]
  push_cast
  ring

end Wave

section Corner

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- **A sign on the sites passes through the step in every link field.** If a move of `n` half-cells along `a`
    multiplies the sign `χ` by `ε`, the step of the field with the sign on it is `ε` times the sign on the step of
    the field: the same links, the same charge. The corner's wave is no such sign at a sub-step of one half-cell
    (`cornerWave_step_half`); `linkHop_pattern` is the statement that covers it. -/
theorem linkHop_corner (S : Spin V) (c : Charge S G) (χ : Site → ℤ) (a : Axis) (n : ℕ) (ε : ℤ)
    (h₁ : ∀ x, χ (move a (-(n : ℤ)) x) = ε * χ x) (h₂ : ∀ x, χ (move a (n : ℤ) x) = ε * χ x)
    (u : Links G) (ψ : Site → V) (x : Site) :
    linkHop S c u a n (fun y => χ y • ψ y) x = (ε * χ x) • linkHop S c u a n ψ x := by
  have hz : ∀ (T : V → V), (∀ v w, T (v + w) = T v + T w) → ∀ (k : ℤ) v, T (k • v) = k • T v := by
    intro T hT k v
    exact map_zsmul (AddMonoidHom.mk' T hT) k v
  simp only [linkHop, h₁, h₂]
  rw [hz _ (c.act_map_add _), hz _ (c.act_map_add _), hz _ (S.up_add a), hz _ (S.dn_add a), smul_add]

/-- **The transformation does not see the sign**: it acts on the field with the sign on it as on the field. -/
theorem gaugeField_corner {S : Spin V} (c : Charge S G) (g : Site → G) (χ : Site → ℤ) (ψ : Site → V) :
    gaugeField c g (fun y => χ y • ψ y) = fun y => χ y • gaugeField c g ψ y := by
  funext y
  exact map_zsmul (AddMonoidHom.mk' (c.act (g y)) (c.act_map_add (g y))) (χ y) (ψ y)

/-- The sign pattern of the half-cells: `(-1)^(κ · x)`, a half turn a half-cell. It is the corner's wave squared
    (`cornerSign_eq_sq`) and it is `1` on whole cells (`cornerSign_cells`). It is `Forced.corner` read a half-cell
    (`cornerSign_eq_exp`), and it is not the corner the hands are read at: that corner's wave is `cornerWave`. -/
def cornerSign (κ : Axis → ℤ) (x : Site) : ℤ := (((-1 : ℤˣ) ^ ramp κ x : ℤˣ) : ℤ)

theorem cornerSign_move (κ : Axis → ℤ) (a : Axis) (n : ℤ) (x : Site) :
    cornerSign κ (move a n x) = (((-1 : ℤˣ) ^ (n • κ a) : ℤˣ) : ℤ) * cornerSign κ x := by
  unfold cornerSign
  rw [ramp_move, zpow_add, Units.val_mul, mul_comm]

/-- The sign pattern of the half-cells passes through the step as a sign, in every link field. -/
theorem corner_step (S : Spin V) (c : Charge S G) (κ : Axis → ℤ) (a : Axis) (n : ℕ) (u : Links G)
    (ψ : Site → V) (x : Site) :
    linkHop S c u a n (fun y => cornerSign κ y • ψ y) x
      = ((((-1 : ℤˣ) ^ ((n : ℤ) • κ a) : ℤˣ) : ℤ) * cornerSign κ x) • linkHop S c u a n ψ x := by
  refine linkHop_corner S c (cornerSign κ) a n _ (fun y => ?_) (fun y => cornerSign_move κ a (n : ℤ) y) u ψ x
  rw [cornerSign_move, neg_smul, zpow_neg, Int.units_inv_eq_self]

theorem neg_one_units_sq : ((-1 : ℤˣ)) ^ (2 : ℤ) = 1 := by
  rw [zpow_ofNat]
  exact neg_one_sq

/-- **On whole cells the sign pattern is `1`**, at every `κ`. -/
theorem cornerSign_cells (κ : Axis → ℤ) (X : Site) : cornerSign κ (fun a => 2 * X a) = 1 := by
  have h : ramp κ (fun a => 2 * X a) = 2 * ramp κ X := by
    unfold ramp
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun b _ => ?_
    show (2 * X b) • κ b = 2 * (X b • κ b)
    rw [smul_eq_mul, smul_eq_mul, mul_assoc]
  unfold cornerSign
  rw [h, zpow_mul, neg_one_units_sq, one_zpow, Units.val_one]

theorem neg_one_units_cast (m : ℤ) : ((((-1 : ℤˣ) ^ m : ℤˣ) : ℤ) : ℂ) = (-1 : ℂ) ^ m := by
  have hc : ((-1 : ℂ)) ^ (2 : ℤ) = 1 := by
    rw [zpow_ofNat]
    exact neg_one_sq
  rcases Int.even_or_odd' m with ⟨k, rfl | rfl⟩
  · rw [zpow_mul, neg_one_units_sq, one_zpow, zpow_mul, hc, one_zpow]
    simp
  · rw [zpow_add, zpow_mul, neg_one_units_sq, one_zpow, zpow_one, zpow_add₀ (by norm_num : (-1 : ℂ) ≠ 0),
      zpow_mul, hc, one_zpow, zpow_one]
    simp

/-- **The sign pattern is the corner's wave squared**: twice the corner's momentum. -/
theorem cornerSign_eq_sq (κ : Axis → ℤ) (x : Site) : ((cornerSign κ x : ℤ) : ℂ) = cornerWave κ x ^ 2 := by
  unfold cornerSign cornerWave
  rw [neg_one_units_cast, ← zpow_natCast, ← zpow_mul, mul_comm, zpow_mul]
  congr 1
  exact I_zpow_two.symm

/-- **The sign pattern of the half-cells is `Forced.corner` read a half-cell.** The sign `cornerSign` of the corner
    `n` is the wave whose phase is the corner's momentum times the site's half-cells. The corner the hands are read
    at is `cornerWave`, the same momentum a cell (`cornerWave_eq_exp`). -/
theorem cornerSign_eq_exp (n : Axis → Bool) (x : Site) :
    ((cornerSign (fun a => if n a then 1 else 0) x : ℤ) : ℂ)
      = Complex.exp (Complex.I * ((∑ a : Axis, CIRISHolon.Forced.corner n a * (x a : ℝ) : ℝ) : ℂ)) := by
  have h : (2 : ℝ) * ∑ a : Axis, CIRISHolon.Forced.corner n a / 2 * (x a : ℝ)
      = ∑ a : Axis, CIRISHolon.Forced.corner n a * (x a : ℝ) := by
    rw [Finset.mul_sum]
    exact Finset.sum_congr rfl fun a _ => by ring
  rw [cornerSign_eq_sq, cornerWave_eq_exp n x, ← Complex.exp_nat_mul, ← h]
  congr 1
  push_cast
  ring

end Corner

/-! ## 5. What was half stated -/

section Half

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- `LinkField.links_needed`, for the back part: the site angle `n` half-cells ahead acts as the site angle here on
    every back part. -/
theorem links_needed_back (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ)
    (h : ∀ ψ : Site → V, linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ))
    (x : Site) (v : V) : S.dn a (c.act (g (move a (n : ℤ) x)) v) = S.dn a (c.act (g x) v) := by
  by_cases hn : 0 < n
  swap
  · have h0 : n = 0 := by omega
    subst h0
    rw [Nat.cast_zero, move_zero]
  have hne : move a (-(n : ℤ)) x ≠ move a (n : ℤ) x := by
    intro hh
    have h' := congrFun hh a
    simp only [move, if_true] at h'
    omega
  have key := congrFun (h (fun y => if y = move a (n : ℤ) x then c.act (along u a n x) v else 0)) x
  have hcomm : c.act (-(along u a n x)) (c.act (g (move a (n : ℤ) x)) (c.act (along u a n x) v))
      = c.act (g (move a (n : ℤ) x)) v := by
    rw [← c.act_add, ← c.act_add]
    have e : -(along u a n x) + g (move a (n : ℤ) x) + along u a n x = g (move a (n : ℤ) x) := by abel
    rw [e]
  simp only [linkHop, gaugeField, if_true, if_neg hne, c.act_at_zero, up_zero, zero_add, c.act_neg_act] at key
  rw [hcomm, c.act_dn] at key
  exact key

/-- **The links are needed, on every value.** If the transformation of the sites alone passed through one step, the
    site angles at the two ends of every step would act alike on every value. -/
theorem links_needed_both (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ)
    (h : ∀ ψ : Site → V, linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ))
    (x : Site) (v : V) : c.act (g (move a (-(n : ℤ)) x)) v = c.act (g x) v := by
  have h1 := links_needed S c g u a n h x v
  have h2 := links_needed_back S c g u a n h (move a (-(n : ℤ)) x) v
  rw [move_back] at h2
  rw [← S.whole a (c.act (g (move a (-(n : ℤ)) x)) v), ← S.whole a (c.act (g x) v), h1, h2]

/-- **A site function whose transformation of the sites alone does not pass.** Under the kernel's rule and quarter
    turns, with no field on the links: the site function of one quarter turn a half-cell along the third axis does
    not pass through the step of one half-cell along that axis. -/
theorem sites_alone_fail :
    ¬ ∀ ψ : Site → LinkKernel.C2,
        linkHop LinkKernel.pauli LinkKernel.quarter (noLinks : Links ℤ) 2 1
            (gaugeField LinkKernel.quarter (fun x : Site => x 2) ψ)
          = gaugeField LinkKernel.quarter (fun x : Site => x 2)
            (linkHop LinkKernel.pauli LinkKernel.quarter (noLinks : Links ℤ) 2 1 ψ) := by
  intro h
  have key := links_needed_both LinkKernel.pauli LinkKernel.quarter (fun x : Site => x 2) (noLinks : Links ℤ) 2 1
    h (fun _ => 0) LinkKernel.e₀
  have hm : move (2 : Axis) (-((1 : ℕ) : ℤ)) (fun _ => (0 : ℤ)) 2 = -1 := by
    show (if (2 : Axis) = 2 then (0 : ℤ) + -((1 : ℕ) : ℤ) else 0) = -1
    rw [if_pos rfl]
    norm_num
  have key' : LinkKernel.quarter.act (-1 : ℤ) LinkKernel.e₀ = LinkKernel.quarter.act (0 : ℤ) LinkKernel.e₀ :=
    (congrArg (fun k : ℤ => LinkKernel.quarter.act k LinkKernel.e₀) hm).symm.trans key
  have key'' : Complex.I ^ (-1 : ℤ) • LinkKernel.e₀ = Complex.I ^ (0 : ℤ) • LinkKernel.e₀ := key'
  have k0 := congrFun (congrArg WithLp.ofLp key'') 0
  simp only [PiLp.smul_apply, smul_eq_mul, LinkKernel.e₀_zero, mul_one, zpow_zero] at k0
  obtain ⟨c, hc⟩ := (LinkKernel.I_zpow_eq_one_iff (-1)).mp k0
  omega

/-- **And one whose angles differ at a step's two ends and whose sites alone pass.** Under the kernel's rule and
    quarter turns, the site function of four quarter turns a half-cell along an axis passes through every step along
    that axis, in every link field: the angles at the two ends of a step of one half-cell or more differ
    (`four_ramp_differs`) and act alike. On fields this transformation is the identity, since four quarter turns turn
    no value. -/
theorem sites_alone_pass_four (u : Links ℤ) (a : Axis) (n : ℕ) (ψ : Site → LinkKernel.C2) :
    linkHop LinkKernel.pauli LinkKernel.quarter u a n (gaugeField LinkKernel.quarter (fun x => 4 * x a) ψ)
      = gaugeField LinkKernel.quarter (fun x => 4 * x a) (linkHop LinkKernel.pauli LinkKernel.quarter u a n ψ) := by
  have e : ∀ φ : Site → LinkKernel.C2, gaugeField LinkKernel.quarter (fun x => 4 * x a) φ = φ := by
    intro φ
    funext x
    show LinkKernel.quarter.act (4 * x a) (φ x) = φ x
    rw [LinkKernel.quarter_act, (LinkKernel.I_zpow_eq_one_iff (4 * x a)).mpr ⟨x a, rfl⟩, one_smul]
  rw [e, e]

/-- The site function of four quarter turns a half-cell along an axis differs at the two ends of every step of one
    half-cell or more along that axis. -/
theorem four_ramp_differs (a : Axis) (n : ℕ) (hn : n ≠ 0) (x : Site) : 4 * (move a (n : ℤ) x) a ≠ 4 * x a := by
  have h : move a (n : ℤ) x a = x a + n := by
    show (if a = a then x a + (n : ℤ) else x a) = x a + n
    rw [if_pos rfl]
  rw [h]
  omega

/-- **The current, written with the turns.** `WalkCurrent.current` at the link from `y` is the sum, over the parts
    of the step, of the turn one unit of angle on that link gives the part, times the part's density. The step's
    response to the link's angle, with its derivative, is `current_is_response` and `current_is_derivative`. -/
theorem current_counts_turns {M : Type} [AddCommGroup M] (S : Spin V) (f : V → M) (a : Axis) (n : ℕ)
    (ψ : Site → V) (y : Site) :
    current S f a n ψ y = ∑ k ∈ Finset.range n,
      (turnFwd (bump a y (1 : ℤ)) a n (move a (-(k : ℤ)) y) • f (S.up a (ψ (move a (-(k : ℤ)) y)))
        + turnBack (bump a y (1 : ℤ)) a n (move a ((k : ℤ) + 1) y)
          • f (S.dn a (ψ (move a ((k : ℤ) + 1) y)))) := by
  unfold current
  refine Finset.sum_congr rfl fun k hk => ?_
  have h := link_turns_what_current_counts a y (1 : ℤ) n
  rw [h.1 k (Finset.mem_range.mp hk), h.2.1 k (Finset.mem_range.mp hk), one_smul, neg_smul, one_smul,
    sub_eq_add_neg]

/-- **The pair's Ward identity, for the density.** Each walker's charge commutes with the other's spin rule and charge,
    and the reads and the contact pass the pair's turns (`KeepsPair`): a density that both charges' actions keep is then
    unchanged by the transformation of sites and links, after any list of steps. -/
theorem pair_ward_density {M : Type} (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G)
    (K : Site → Site → V → V)
    (hup₁ : ∀ g a v, c₂.act g (S₁.up a v) = S₁.up a (c₂.act g v))
    (hdn₁ : ∀ g a v, c₂.act g (S₁.dn a v) = S₁.dn a (c₂.act g v))
    (hup₂ : ∀ g a v, c₁.act g (S₂.up a v) = S₂.up a (c₁.act g v))
    (hdn₂ : ∀ g a v, c₁.act g (S₂.dn a v) = S₂.dn a (c₁.act g v))
    (hcomm : ∀ g h v, c₂.act g (c₁.act h v) = c₁.act h (c₂.act g v))
    (hK : KeepsPair c₁ c₂ K) (g : Site → G) (u : Links G) (l : List SubStep) (Ψ : Site → Site → V)
    (f : V → M) (hf₁ : Invariant c₁ f) (hf₂ : Invariant c₂ f) (x₁ x₂ : Site) :
    f (pairRun S₁ S₂ c₁ c₂ K (gaugeLinks g u) l (pairGauge c₁ c₂ g Ψ) x₁ x₂)
      = f (pairRun S₁ S₂ c₁ c₂ K u l Ψ x₁ x₂) := by
  rw [pairRun_gauge S₁ S₂ c₁ c₂ K hup₁ hdn₁ hup₂ hdn₂ hcomm hK g u l Ψ]
  show f (c₁.act (g x₁) (c₂.act (g x₂) _)) = _
  rw [hf₁, hf₂]

end Half

section Bare

variable {A : Type} [AddCommGroup A]

/-- **The bare pair is off Gauss's law.** Opposite charges `n > 0` half-cells apart with no field on the links: the
    Gauss function at the first walker is `-q`. For `q ≠ 0` that is not zero; `LinkGauss.dressed_pair` is the pair
    with its string. -/
theorem bare_pair_sector (q : A) (a : Axis) (n : ℕ) (hn : 0 < n) (s : Site) :
    pairSector q (-q) s (move a (n : ℤ) s) (0 : Flux A) s = -q := by
  have hne : s ≠ move a (n : ℤ) s := by
    intro hh
    have h' := congrFun hh a
    simp only [move, if_true] at h'
    omega
  show divL (0 : Flux A) s - (if s = s then q else 0) - (if s = move a (n : ℤ) s then -q else 0) = -q
  rw [divL_zero, if_pos rfl, if_neg hne]
  abel

end Bare

section Response

variable {V : Type} [NormedAddCommGroup V] [InnerProductSpace ℂ V]

/-- The overlap, at the site `x`, of the step in the links `u` with the step in the links `u + w`. -/
def overlap (S : Spin V) (c : Charge S ℝ) (u w : Links ℝ) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) : ℂ :=
  inner ℂ (linkHop S c u a n ψ x) (linkHop S c (fun b z => u b z + w b z) a n ψ x)

theorem conj_exp_mul_exp (s t : ℝ) :
    (starRingEnd ℂ) (Complex.exp ((s : ℂ) * Complex.I)) * Complex.exp (((s + t : ℝ) : ℂ) * Complex.I)
      = Complex.exp ((t : ℂ) * Complex.I) := by
  rw [← Complex.exp_conj, ← Complex.exp_add]
  congr 1
  simp only [map_mul, Complex.conj_ofReal, Complex.conj_I, Complex.ofReal_add]
  ring

/-- **The overlap, part by part.** With the phase for the charge and a spin rule whose two parts are orthogonal:
    the overlap of the step in `u` with the step in `u + w` is each part's density where it left, times the phase
    of the turn `w` alone gives that part. The links `u` drop out. -/
theorem overlap_turns (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (hS : Orth (𝕜 := ℂ) S)
    (u w : Links ℝ) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    overlap S (phaseCharge S hup hdn) u w a n ψ x
      = Complex.exp (((turnFwd w a n (move a (-(n : ℤ)) x) : ℝ) : ℂ) * Complex.I)
          * ((normSq (S.up a (ψ (move a (-(n : ℤ)) x))) : ℝ) : ℂ)
        + Complex.exp (((turnBack w a n (move a (n : ℤ) x) : ℝ) : ℂ) * Complex.I)
          * ((normSq (S.dn a (ψ (move a (n : ℤ) x))) : ℝ) : ℂ) := by
  unfold overlap
  rw [linkHop_turns, linkHop_turns, turnFwd_add, turnBack_add]
  show inner ℂ
      (S.up a (Complex.exp (((turnFwd u a n (move a (-(n : ℤ)) x) : ℝ) : ℂ) * Complex.I) • ψ (move a (-(n : ℤ)) x))
        + S.dn a (Complex.exp (((turnBack u a n (move a (n : ℤ) x) : ℝ) : ℂ) * Complex.I) • ψ (move a (n : ℤ) x)))
      (S.up a (Complex.exp (((turnFwd u a n (move a (-(n : ℤ)) x) + turnFwd w a n (move a (-(n : ℤ)) x) : ℝ) : ℂ)
          * Complex.I) • ψ (move a (-(n : ℤ)) x))
        + S.dn a (Complex.exp (((turnBack u a n (move a (n : ℤ) x) + turnBack w a n (move a (n : ℤ) x) : ℝ) : ℂ)
          * Complex.I) • ψ (move a (n : ℤ) x))) = _
  rw [hup, hdn, hup, hdn, inner_add_left, inner_add_right, inner_add_right, inner_smul_left, inner_smul_right,
    inner_smul_left, inner_smul_right, inner_smul_left, inner_smul_right, inner_smul_left, inner_smul_right,
    hS a _ _, inner_eq_zero_symm.mp (hS a _ _), mul_zero, mul_zero, mul_zero, mul_zero, add_zero, zero_add,
    ← mul_assoc, ← mul_assoc, conj_exp_mul_exp, conj_exp_mul_exp, inner_self_eq_norm_sq_to_K,
    inner_self_eq_norm_sq_to_K]
  simp only [normSq]
  push_cast
  rfl

/-- The imaginary part of that overlap, under the same conditions: each part's density times the sine of the turn `w`
    gives it. -/
theorem overlap_im (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (hS : Orth (𝕜 := ℂ) S)
    (u w : Links ℝ) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site) :
    (overlap S (phaseCharge S hup hdn) u w a n ψ x).im
      = Real.sin (turnFwd w a n (move a (-(n : ℤ)) x)) * normSq (S.up a (ψ (move a (-(n : ℤ)) x)))
        + Real.sin (turnBack w a n (move a (n : ℤ) x)) * normSq (S.dn a (ψ (move a (n : ℤ) x))) := by
  rw [overlap_turns S hup hdn hS, Complex.add_im, Complex.mul_im, Complex.mul_im, Complex.ofReal_im,
    Complex.ofReal_im, Complex.ofReal_re, Complex.ofReal_re, mul_zero, mul_zero, zero_add, zero_add,
    Complex.exp_ofReal_mul_I_im, Complex.exp_ofReal_mul_I_im]

theorem move_inj_shift (a : Axis) (i j : ℤ) (y : Site) (h : move a i y = move a j y) : i = j := by
  have h' := congrFun h a
  simp only [move, if_true] at h'
  omega

/-- **The current is the step's response to the link**, for the phase and a spin rule whose two parts pass complex
    numbers and are orthogonal. Put the angle `θ` on the one link from `y` to `y + e_a`, on any links `u`. The imaginary
    part of the overlap of the step with the step in the changed links, summed over the sites where the `2n` parts that
    cross that link arrive, is `sin θ` times `WalkCurrent.current` through the link, for the norm density. At every
    other site the overlap's imaginary part is zero (`overlap_im_off`). -/
theorem current_is_response (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (hS : Orth (𝕜 := ℂ) S)
    (u : Links ℝ) (a : Axis) (n : ℕ) (y : Site) (θ : ℝ) (ψ : Site → V) :
    ∑ k ∈ Finset.range n,
        ((overlap S (phaseCharge S hup hdn) u (bump a y θ) a n ψ (move a ((n : ℤ) - (k : ℤ)) y)).im
          + (overlap S (phaseCharge S hup hdn) u (bump a y θ) a n ψ (move a ((k : ℤ) + 1 - (n : ℤ)) y)).im)
      = Real.sin θ * current S (normSq (V := V)) a n ψ y := by
  unfold current
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun k hk => ?_
  have hk' : k < n := Finset.mem_range.mp hk
  obtain ⟨hF, hB, hF0, hB0, -⟩ := link_turns_what_current_counts a y θ n
  have e1 : move a (-(n : ℤ)) (move a ((n : ℤ) - (k : ℤ)) y) = move a (-(k : ℤ)) y := by
    rw [move_move]
    exact congrArg (fun i => move a i y) (by ring)
  have e2 : move a (n : ℤ) (move a ((k : ℤ) + 1 - (n : ℤ)) y) = move a ((k : ℤ) + 1) y := by
    rw [move_move]
    exact congrArg (fun i => move a i y) (by ring)
  have z1 : turnBack (bump a y θ) a n (move a (n : ℤ) (move a ((n : ℤ) - (k : ℤ)) y)) = 0 := by
    refine hB0 _ fun k' hk'' hh => ?_
    rw [move_move] at hh
    have := move_inj_shift a _ _ y hh
    omega
  have z2 : turnFwd (bump a y θ) a n (move a (-(n : ℤ)) (move a ((k : ℤ) + 1 - (n : ℤ)) y)) = 0 := by
    refine hF0 _ fun k' hk'' hh => ?_
    rw [move_move] at hh
    have := move_inj_shift a _ _ y hh
    omega
  rw [overlap_im S hup hdn hS, overlap_im S hup hdn hS, z1, z2, e1, e2, hF k hk', hB k hk', Real.sin_zero,
    Real.sin_neg]
  ring

/-- Where the changed links turn neither part that arrives at `x`, the overlap there is the inner product of the
    step with itself, which has no imaginary part. The spin rule's parts pass complex numbers,
    as the phase asks, and need not be orthogonal. -/
theorem overlap_im_zero (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (u w : Links ℝ) (a : Axis) (n : ℕ) (ψ : Site → V) (x : Site)
    (z1 : turnFwd w a n (move a (-(n : ℤ)) x) = 0) (z2 : turnBack w a n (move a (n : ℤ) x) = 0) :
    (overlap S (phaseCharge S hup hdn) u w a n ψ x).im = 0 := by
  unfold overlap
  rw [linkHop_turns, linkHop_turns, turnFwd_add, turnBack_add, z1, z2, add_zero, add_zero]
  exact inner_self_im (𝕜 := ℂ) _

/-- **Off the link's parts the overlap has no imaginary part.** At a site where none of the `2n` parts that cross the
    link from `y` arrives, the imaginary part of the overlap is zero, for every spin rule whose parts pass complex
    numbers: they need not be orthogonal. So the sum of `current_is_response` is the whole of the step's response to
    that link. -/
theorem overlap_im_off (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v)
    (u : Links ℝ) (a : Axis) (n : ℕ) (y : Site) (θ : ℝ) (ψ : Site → V) (x : Site)
    (h1 : ∀ k : ℕ, k < n → x ≠ move a ((n : ℤ) - (k : ℤ)) y)
    (h2 : ∀ k : ℕ, k < n → x ≠ move a ((k : ℤ) + 1 - (n : ℤ)) y) :
    (overlap S (phaseCharge S hup hdn) u (bump a y θ) a n ψ x).im = 0 := by
  obtain ⟨-, -, hF0, hB0, -⟩ := link_turns_what_current_counts a y θ n
  have z1 : turnFwd (bump a y θ) a n (move a (-(n : ℤ)) x) = 0 := by
    refine hF0 _ fun k hk hh => h1 k hk ?_
    funext b
    have hb := congrFun hh b
    simp only [move] at hb ⊢
    split_ifs at hb ⊢ <;> omega
  have z2 : turnBack (bump a y θ) a n (move a (n : ℤ) x) = 0 := by
    refine hB0 _ fun k hk hh => h2 k hk ?_
    funext b
    have hb := congrFun hh b
    simp only [move] at hb ⊢
    split_ifs at hb ⊢ <;> omega
  exact overlap_im_zero S hup hdn u (bump a y θ) a n ψ x z1 z2

/-- **The current is the derivative, at angle zero, of the overlap's imaginary part** summed over the sites where
    the parts that cross the link arrive, for the phase and a spin rule whose two parts pass complex numbers and are
    orthogonal. The first-order response of the step to the angle of one link is the current through that link. -/
theorem current_is_derivative (S : Spin V) (hup : ∀ (a : Axis) (z : ℂ) (v : V), S.up a (z • v) = z • S.up a v)
    (hdn : ∀ (a : Axis) (z : ℂ) (v : V), S.dn a (z • v) = z • S.dn a v) (hS : Orth (𝕜 := ℂ) S)
    (u : Links ℝ) (a : Axis) (n : ℕ) (y : Site) (ψ : Site → V) :
    HasDerivAt (fun θ : ℝ => ∑ k ∈ Finset.range n,
        ((overlap S (phaseCharge S hup hdn) u (bump a y θ) a n ψ (move a ((n : ℤ) - (k : ℤ)) y)).im
          + (overlap S (phaseCharge S hup hdn) u (bump a y θ) a n ψ (move a ((k : ℤ) + 1 - (n : ℤ)) y)).im))
      (current S (normSq (V := V)) a n ψ y) 0 := by
  have h : (fun θ : ℝ => ∑ k ∈ Finset.range n,
        ((overlap S (phaseCharge S hup hdn) u (bump a y θ) a n ψ (move a ((n : ℤ) - (k : ℤ)) y)).im
          + (overlap S (phaseCharge S hup hdn) u (bump a y θ) a n ψ (move a ((k : ℤ) + 1 - (n : ℤ)) y)).im))
      = fun θ : ℝ => Real.sin θ * current S (normSq (V := V)) a n ψ y :=
    funext fun θ => current_is_response S hup hdn hS u a n y θ ψ
  rw [h]
  have := (Real.hasDerivAt_sin 0).mul_const (current S (normSq (V := V)) a n ψ y)
  rwa [Real.cos_zero, one_mul] at this

end Response

/-! ## 6. Gauss's law does not give the transformation -/

section Free

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {M : Type} [AddCommGroup M]

/-- A curl term whose rule does not see the transformation passes it. The condition on the curl alone is
    `ampere_gauge_iff`. -/
theorem ampere_gauge {S : Spin V} (c : Charge S G) (g : Site → G)
    (P : LState V G M → Axis → Axis → Site → M) (hP : ∀ σ, P (gaugeState c g σ) = P σ) (σ : LState V G M) :
    ampere P (gaugeState c g σ) = gaugeState c g (ampere P σ) := by
  simp only [ampere, hP]
  rfl

omit [AddCommGroup M] in
/-- A change of the angles whose rule transforms as the angles do passes the transformation. -/
theorem faraday_gauge {S : Spin V} (c : Charge S G) (g : Site → G)
    (Φ : LState V G M → Links G) (hΦ : ∀ σ, Φ (gaugeState c g σ) = gaugeLinks g (Φ σ)) (σ : LState V G M) :
    faraday Φ (gaugeState c g σ) = gaugeState c g (faraday Φ σ) := by
  simp only [faraday, hΦ]
  rfl

/-- **A curl term passes the transformation exactly when its curl does not see it.** So a rule passes when its
    change under the transformation is the same on a face's two orders (`ampere_change_symmetric_passes`). A rule
    that is itself the same on the two orders has no curl: its move is the identity (`ampere_symmetric_id`), and
    it passes whatever it sees of the transformation (`ampere_symmetric_passes`). -/
theorem ampere_gauge_iff {S : Spin V} (c : Charge S G) (g : Site → G)
    (P : LState V G M → Axis → Axis → Site → M) :
    (∀ σ, ampere P (gaugeState c g σ) = gaugeState c g (ampere P σ))
      ↔ ∀ σ, curlTerm (P (gaugeState c g σ)) = curlTerm (P σ) := by
  constructor
  · intro h σ
    have h1 : σ.E + curlTerm (P (gaugeState c g σ)) = σ.E + curlTerm (P σ) := congrArg LState.E (h σ)
    exact add_left_cancel h1
  · intro h σ
    simp only [ampere, h]
    rfl

/-- **A rule that is the same on a face's two orders passes, whatever it sees of the transformation.** Such a rule
    has no curl, in the links as they stand and in the transformed links, and its move changes nothing
    (`ampere_symmetric_id`). A rule that moves the links' own field and passes is `faceRule` (`faceRule_moves`,
    `faceRule_passes`). -/
theorem ampere_symmetric_passes {S : Spin V} (c : Charge S G) (g : Site → G)
    (P : LState V G M → Axis → Axis → Site → M) (hsym : ∀ σ a b, P σ a b = P σ b a) (σ : LState V G M) :
    ampere P (gaugeState c g σ) = gaugeState c g (ampere P σ) := by
  have h0 : ∀ τ : LState V G M, curlTerm (P τ) = 0 := by
    intro τ
    funext a x
    show ∑ b : Axis, (dback b (P τ a b) x - dback b (P τ b a) x) = 0
    refine Finset.sum_eq_zero fun b _ => ?_
    rw [hsym τ a b, sub_self]
  refine (ampere_gauge_iff c g P).mpr (fun τ => ?_) σ
  rw [h0, h0]

omit [AddCommGroup V] [AddCommGroup G] in
/-- **Under a rule that is the same on a face's two orders the move changes nothing**: its curl term is zero, in
    every state. So `ampere_symmetric_passes` is the statement that the identity passes. -/
theorem ampere_symmetric_id (P : LState V G M → Axis → Axis → Site → M) (hsym : ∀ σ a b, P σ a b = P σ b a)
    (σ : LState V G M) : ampere P σ = σ := by
  have h0 : curlTerm (P σ) = 0 := by
    funext a x
    show ∑ b : Axis, (dback b (P σ a b) x - dback b (P σ b a) x) = 0
    refine Finset.sum_eq_zero fun b _ => ?_
    rw [hsym σ a b, sub_self]
  show (⟨σ.u, σ.E + curlTerm (P σ), σ.ψ⟩ : LState V G M) = σ
  rw [h0, add_zero]

/-- **A rule whose change under the transformation is the same on a face's two orders passes.** The change has no
    curl, so the curl term of the transformed state is the curl term of the state, whatever the rule sees of the
    transformation and whatever its own curl is: `seeRule` sees it (`seeRule_sees`), has a curl (`seeRule_moves`) and
    passes (`seeRule_passes`). A rule that does not see the transformation (`ampere_gauge`) and a rule that is the
    same on a face's two orders (`ampere_symmetric_passes`) are both of this kind. -/
theorem ampere_change_symmetric_passes {S : Spin V} (c : Charge S G) (g : Site → G)
    (P : LState V G M → Axis → Axis → Site → M)
    (hch : ∀ σ a b x, P (gaugeState c g σ) a b x - P σ a b x = P (gaugeState c g σ) b a x - P σ b a x)
    (σ : LState V G M) : ampere P (gaugeState c g σ) = gaugeState c g (ampere P σ) := by
  refine (ampere_gauge_iff c g P).mpr (fun τ => ?_) σ
  funext a x
  show ∑ b : Axis, (dback b (P (gaugeState c g τ) a b) x - dback b (P (gaugeState c g τ) b a) x)
    = ∑ b : Axis, (dback b (P τ a b) x - dback b (P τ b a) x)
  refine Finset.sum_congr rfl fun b _ => ?_
  have h1 := hch τ a b x
  have h2 := hch τ a b (move b (-1) x)
  have e1 : P (gaugeState c g τ) a b x = P (gaugeState c g τ) b a x - P τ b a x + P τ a b x := by
    rw [← h1]
    abel
  have e2 : P (gaugeState c g τ) a b (move b (-1) x)
      = P (gaugeState c g τ) b a (move b (-1) x) - P τ b a (move b (-1) x) + P τ a b (move b (-1) x) := by
    rw [← h2]
    abel
  simp only [dback]
  rw [e1, e2]
  abel

/- PLANTED FALSE (must fail): a curl term claimed to pass whatever its rule sees of the transformation.
theorem ampere_passes_planted {S : Spin V} (c : Charge S G) (g : Site → G)
    (P : LState V G M → Axis → Axis → Site → M) (σ : LState V G M) :
    ampere P (gaugeState c g σ) = gaugeState c g (ampere P σ) :=
  ampere_change_symmetric_passes c g P (fun _ _ _ _ => rfl) σ
-/

omit [AddCommGroup M] in
/-- **A change of the angles passes the transformation exactly when its rule transforms as the angles do.** -/
theorem faraday_gauge_iff {S : Spin V} (c : Charge S G) (g : Site → G) (Φ : LState V G M → Links G) :
    (∀ σ, faraday Φ (gaugeState c g σ) = gaugeState c g (faraday Φ σ))
      ↔ ∀ σ, Φ (gaugeState c g σ) = gaugeLinks g (Φ σ) := by
  constructor
  · intro h σ
    exact congrArg LState.u (h σ)
  · intro h σ
    exact faraday_gauge c g Φ h σ

omit [AddCommGroup V] in
/-- The move that sets every angle to zero keeps Gauss's law: `LinkField.keepsGauss_faraday` asks nothing. -/
theorem reset_keeps_gauss (f : V → M) :
    KeepsGauss f (faraday (fun _ => noLinks) : LState V G M → LState V G M) :=
  keepsGauss_faraday f _

/-- **And it breaks the transformation.** So keeping Gauss's law is not keeping the transformation: the links' own
    step is free of the first and held by the second. -/
theorem reset_not_covariant {S : Spin V} (c : Charge S ℤ) :
    ∃ (g : Site → ℤ) (σ : LState V ℤ M),
      faraday (fun _ => noLinks) (gaugeState c g σ) ≠ gaugeState c g (faraday (fun _ => noLinks) σ) := by
  refine ⟨fun x => x 0, ⟨noLinks, 0, 0⟩, fun h => ?_⟩
  have h1 : (noLinks : Links ℤ) 0 (fun _ => 0) = gaugeLinks (fun x : Site => x 0) noLinks 0 (fun _ => 0) :=
    congrFun (congrFun (congrArg LState.u h) 0) (fun _ => 0)
  simp [noLinks, gaugeLinks, move] at h1

omit [AddCommGroup M] in
/-- **The reset breaks the transformation at every state**, for every group of angles and every action, wherever
    the site function differs across one link. The difference is in the angles. -/
theorem reset_not_covariant_at {S : Spin V} (c : Charge S G) (g : Site → G) (a : Axis) (x : Site)
    (hg : g (move a 1 x) ≠ g x) (σ : LState V G M) :
    faraday (fun _ => noLinks) (gaugeState c g σ) ≠ gaugeState c g (faraday (fun _ => noLinks) σ) := by
  intro h
  have h1 : (noLinks : Links G) a x = gaugeLinks g noLinks a x :=
    congrFun (congrFun (congrArg LState.u h) a) x
  have h2 : (0 : G) = 0 + g (move a 1 x) - g x := h1
  rw [zero_add] at h2
  exact hg (sub_eq_zero.mp h2.symm)

/- PLANTED FALSE (must fail): the move that sets every angle to zero claimed to pass the transformation.
theorem reset_covariant_planted {S : Spin V} (c : Charge S G) (g : Site → G) (σ : LState V G M) :
    faraday (fun _ => noLinks) (gaugeState c g σ) = gaugeState c g (faraday (fun _ => noLinks) σ) :=
  faraday_gauge c g (fun _ => noLinks) (fun _ => rfl) σ
-/

omit [AddCommGroup M] in
/-- **And no transformation mends it, but one that is constant along every link.** If the transformation by `h`
    carries the reset of a state to the reset of the state transformed by `g`, then `h` is the same at the two ends
    of every link and acts on the state's field as `g` does. Where the field has one value at the two ends of a
    link and the two values of `g` there turn it differently, there is no such `h` (`reset_no_mend`); there is one
    exactly when one angle acts on the state's field as `g` does at every site (`reset_mend_iff`). -/
theorem reset_orbit_only {S : Spin V} (c : Charge S G) (g h : Site → G) (σ : LState V G M)
    (heq : gaugeState c h (faraday (fun _ => noLinks) σ) = faraday (fun _ => noLinks) (gaugeState c g σ)) :
    (∀ a x, h (move a 1 x) = h x) ∧ ∀ x, c.act (h x) (σ.ψ x) = c.act (g x) (σ.ψ x) := by
  refine ⟨fun a x => ?_, fun x => ?_⟩
  · have h1 : gaugeLinks h noLinks a x = (noLinks : Links G) a x :=
      congrFun (congrFun (congrArg LState.u heq) a) x
    have h2 : (0 : G) + h (move a 1 x) - h x = 0 := h1
    rw [zero_add] at h2
    exact sub_eq_zero.mp h2
  · exact congrFun (congrArg LState.ψ heq) x

omit [AddCommGroup M] in
/-- **Where the field is the same at a link's two ends and the two values of `g` there turn it differently, no
    transformation mends the reset.** -/
theorem reset_no_mend {S : Spin V} (c : Charge S G) (g h : Site → G) (σ : LState V G M) (a : Axis) (x : Site)
    (hψ : σ.ψ (move a 1 x) = σ.ψ x)
    (hg : c.act (g (move a 1 x)) (σ.ψ x) ≠ c.act (g x) (σ.ψ x)) :
    gaugeState c h (faraday (fun _ => noLinks) σ) ≠ faraday (fun _ => noLinks) (gaugeState c g σ) := by
  intro heq
  obtain ⟨h1, h2⟩ := reset_orbit_only c g h σ heq
  apply hg
  have e1 := h2 (move a 1 x)
  rw [h1 a x, hψ] at e1
  rw [← e1]
  exact h2 x

/-- **A site function with one value at the two ends of every link has one value along each axis.** -/
theorem const_along_links {T : Type} (h : Site → T) (hl : ∀ a x, h (move a 1 x) = h x) (a : Axis) :
    ∀ (n : ℤ) (x : Site), h (move a n x) = h x := by
  intro n
  induction n using Int.induction_on with
  | zero =>
    intro x
    rw [move_zero]
  | succ k ih =>
    intro x
    have e : move a ((k : ℤ) + 1) x = move a 1 (move a (k : ℤ) x) := by
      rw [move_move]
      exact congrArg (fun t => move a t x) (by ring)
    rw [e, hl, ih]
  | pred k ih =>
    intro x
    have e : move a 1 (move a (-(k : ℤ) - 1) x) = move a (-(k : ℤ)) x := by
      rw [move_move]
      exact congrArg (fun t => move a t x) (by ring)
    have h1 := hl a (move a (-(k : ℤ) - 1) x)
    rw [e] at h1
    rw [← h1]
    exact ih x

/-- Every site is reached from the origin by one move along each axis. -/
theorem site_from_origin (x : Site) :
    move 0 (x 0) (move 1 (x 1) (move 2 (x 2) (fun _ => 0))) = x := by
  funext b
  fin_cases b <;> simp [move]

/-- **A site function with one value at the two ends of every link is constant.** -/
theorem const_of_links {T : Type} (h : Site → T) (hl : ∀ a x, h (move a 1 x) = h x) (x : Site) :
    h x = h (fun _ => 0) := by
  have e := site_from_origin x
  calc h x = h (move 0 (x 0) (move 1 (x 1) (move 2 (x 2) (fun _ => 0)))) := by rw [e]
    _ = h (move 1 (x 1) (move 2 (x 2) (fun _ => 0))) := const_along_links h hl 0 (x 0) _
    _ = h (move 2 (x 2) (fun _ => 0)) := const_along_links h hl 1 (x 1) _
    _ = h (fun _ => 0) := const_along_links h hl 2 (x 2) _

omit [AddCommGroup M] in
/-- **One angle that acts on every site's value as `g` does mends the reset.** -/
theorem reset_mended {S : Spin V} (c : Charge S G) (g : Site → G) (h₀ : G) (σ : LState V G M)
    (hact : ∀ x, c.act h₀ (σ.ψ x) = c.act (g x) (σ.ψ x)) :
    gaugeState c (fun _ => h₀) (faraday (fun _ => noLinks) σ)
      = faraday (fun _ => noLinks) (gaugeState c g σ) := by
  have hu : gaugeLinks (fun _ : Site => h₀) (noLinks : Links G) = noLinks := by
    funext a x
    show (0 : G) + h₀ - h₀ = 0
    abel
  have hψ : gaugeField c (fun _ => h₀) σ.ψ = gaugeField c g σ.ψ := funext hact
  show (⟨gaugeLinks (fun _ => h₀) noLinks, σ.E, gaugeField c (fun _ => h₀) σ.ψ⟩ : LState V G M)
    = ⟨noLinks, σ.E, gaugeField c g σ.ψ⟩
  rw [hu, hψ]

omit [AddCommGroup M] in
/-- **The exact condition.** Some transformation carries the reset of a state to the reset of the state transformed
    by `g` exactly when one angle acts on the state's field as `g` does at every site. -/
theorem reset_mend_iff {S : Spin V} (c : Charge S G) (g : Site → G) (σ : LState V G M) :
    (∃ h : Site → G,
        gaugeState c h (faraday (fun _ => noLinks) σ) = faraday (fun _ => noLinks) (gaugeState c g σ))
      ↔ ∃ h₀ : G, ∀ x, c.act h₀ (σ.ψ x) = c.act (g x) (σ.ψ x) := by
  constructor
  · rintro ⟨h, heq⟩
    obtain ⟨h1, h2⟩ := reset_orbit_only c g h σ heq
    refine ⟨h (fun _ => 0), fun x => ?_⟩
    rw [← const_of_links h h1 x]
    exact h2 x
  · rintro ⟨h₀, hact⟩
    exact ⟨fun _ => h₀, reset_mended c g h₀ σ hact⟩

end Free

/-! ### A rule that moves the links' own field and passes -/

section FaceRule

/-- A rule that is not the same on a face's two orders and does not see the state: on the face of the first two
    axes, in that order, the second place of the site; zero on every other pair. -/
def faceRule {V G : Type} (_ : LState V G ℤ) (a b : Axis) (x : Site) : ℤ := if a = 0 ∧ b = 1 then x 1 else 0

/-- Its curl term along the first axis is one at every site. -/
theorem faceRule_curl {V G : Type} (σ : LState V G ℤ) (x : Site) : curlTerm (faceRule σ) 0 x = 1 := by
  have h01 : ∀ y : Site, faceRule σ 0 1 y = y 1 := by
    intro y
    show (if (0 : Axis) = 0 ∧ (1 : Axis) = 1 then y 1 else 0) = y 1
    rw [if_pos ⟨rfl, rfl⟩]
  have h10 : ∀ y : Site, faceRule σ 1 0 y = 0 := by
    intro y
    show (if (1 : Axis) = 0 ∧ (0 : Axis) = 1 then y 1 else 0) = 0
    rw [if_neg (by decide)]
  have h00 : ∀ y : Site, faceRule σ 0 0 y = 0 := by
    intro y
    show (if (0 : Axis) = 0 ∧ (0 : Axis) = 1 then y 1 else 0) = 0
    rw [if_neg (by decide)]
  have h02 : ∀ y : Site, faceRule σ 0 2 y = 0 := by
    intro y
    show (if (0 : Axis) = 0 ∧ (2 : Axis) = 1 then y 1 else 0) = 0
    rw [if_neg (by decide)]
  have h20 : ∀ y : Site, faceRule σ 2 0 y = 0 := by
    intro y
    show (if (2 : Axis) = 0 ∧ (0 : Axis) = 1 then y 1 else 0) = 0
    rw [if_neg (by decide)]
  have hm : (move (1 : Axis) (-1) x) 1 = x 1 + -1 := by
    show (if (1 : Axis) = 1 then x 1 + -1 else x 1) = x 1 + -1
    rw [if_pos rfl]
  show ∑ b : Axis, (dback b (faceRule σ 0 b) x - dback b (faceRule σ b 0) x) = 1
  rw [Fin.sum_univ_three]
  simp only [dback, h01, h10, h00, h02, h20, hm]
  ring

/-- **The move by that rule changes the links' own field**, at every state. -/
theorem faceRule_moves {V G : Type} (σ : LState V G ℤ) : ampere faceRule σ ≠ σ := by
  intro h
  have hE : σ.E + curlTerm (faceRule σ) = σ.E := congrArg LState.E h
  have h1 := congrFun (congrFun hE 0) (fun _ => 0)
  simp only [Pi.add_apply] at h1
  rw [faceRule_curl] at h1
  omega

/-- **And it passes the transformation**, for every charge and every site function: the rule does not see the
    state (`ampere_gauge`). So the curl terms that pass are not the identity alone. -/
theorem faceRule_passes {V G : Type} [AddCommGroup V] [AddCommGroup G] {S : Spin V} (c : Charge S G)
    (g : Site → G) (σ : LState V G ℤ) :
    ampere faceRule (gaugeState c g σ) = gaugeState c g (ampere faceRule σ) :=
  ampere_gauge c g faceRule (fun _ => rfl) σ

/-- A rule that sees the transformation and has a curl: `faceRule` with the angle of the link along the first axis
    added on every pair of axes. Its change under the transformation is the same on a face's two orders. -/
def seeRule {V : Type} (σ : LState V ℤ ℤ) (a b : Axis) (x : Site) : ℤ := faceRule σ a b x + σ.u 0 x

/-- The transformation by the first place of the site changes the rule, so `ampere_gauge` does not reach it. -/
theorem seeRule_sees {V : Type} [AddCommGroup V] {S : Spin V} (c : Charge S ℤ) (σ : LState V ℤ ℤ) :
    seeRule (gaugeState c (fun x => x 0) σ) ≠ seeRule σ := by
  intro h
  have h1 := congrFun (congrFun (congrFun h 2) 2) (fun _ => 0)
  have h2 : faceRule σ 2 2 (fun _ => 0) + (σ.u 0 (fun _ => 0) + (move 0 1 (fun _ => (0 : ℤ))) 0 - (0 : ℤ))
      = faceRule σ 2 2 (fun _ => 0) + σ.u 0 (fun _ => 0) := h1
  have h3 : (move (0 : Axis) 1 (fun _ => (0 : ℤ))) 0 = 1 := by
    show (if (0 : Axis) = 0 then (0 : ℤ) + 1 else 0) = 1
    rw [if_pos rfl, zero_add]
  rw [h3] at h2
  have h4 : (1 : ℤ) = 0 := by linear_combination h2
  exact one_ne_zero h4

/-- The move by it changes the links' own field, at every state: its curl is `faceRule`'s. -/
theorem seeRule_moves {V : Type} (σ : LState V ℤ ℤ) : ampere seeRule σ ≠ σ := by
  have hc : curlTerm (seeRule σ) = curlTerm (faceRule σ) := by
    funext a x
    show ∑ b : Axis, (dback b (seeRule σ a b) x - dback b (seeRule σ b a) x)
      = ∑ b : Axis, (dback b (faceRule σ a b) x - dback b (faceRule σ b a) x)
    refine Finset.sum_congr rfl fun b _ => ?_
    simp only [dback, seeRule]
    ring
  intro h
  apply faceRule_moves σ
  show (⟨σ.u, σ.E + curlTerm (faceRule σ), σ.ψ⟩ : LState V ℤ ℤ) = σ
  rw [← hc]
  exact h

/-- And it passes the transformation, for every charge and every site function (`ampere_change_symmetric_passes`). -/
theorem seeRule_passes {V : Type} [AddCommGroup V] {S : Spin V} (c : Charge S ℤ) (g : Site → ℤ)
    (σ : LState V ℤ ℤ) : ampere seeRule (gaugeState c g σ) = gaugeState c g (ampere seeRule σ) :=
  ampere_change_symmetric_passes c g seeRule (fun σ a b x => by
    have e : ∀ a b, faceRule (gaugeState c g σ) a b x = faceRule σ a b x := fun _ _ => rfl
    show faceRule (gaugeState c g σ) a b x + (gaugeState c g σ).u 0 x - (faceRule σ a b x + σ.u 0 x)
      = faceRule (gaugeState c g σ) b a x + (gaugeState c g σ).u 0 x - (faceRule σ b a x + σ.u 0 x)
    rw [e, e]
    ring) σ

end FaceRule

end

end CIRISHolon.LinkJoin
