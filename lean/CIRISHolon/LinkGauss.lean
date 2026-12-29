/-
CIRISHolon.LinkGauss: the links' own momentum, and the Gauss constraint the step commutes with.

`Paid0.unit_gauge` records what it does not state: "the constraint the transformation generates (Gauss) is not
stated: on the one-walker beat the link is a fixed site function with no dynamics of its own, so there is no link
momentum to constrain". This file gives the link its momentum and states the constraint.

THE OBJECTS. A configuration of the links' own field is a flux on every link, `E : Flux A`, with `A` the additive group
the charges live in (the integers, for charges counted in thirds). The amplitude is over the walker's site and the
links' field together, `Ψ : Site → Flux A → V`. The step `fluxHop S q a n` moves the walker as `StraightLine.hop` does
and moves the links' field with it: the forward part takes the charge `q` off each of the `n` links it crossed, the back
part puts `q` on each (`fluxString`). The step acts on the links' field by shifts alone (the record's M-ELECTRIC-BASIS).
It is the step of `LinkField.linkHop` with the link's angle and its flux exchanged: `LinkJoin.fluxHop_wave` proves that
on every wave of angles that vanish off a finite set of links, and `LinkJoin.gauge_is_gaussMul` that there `LinkField`'s
transformation of sites and links, by a site function that vanishes off a finite set of sites, is the multiplication by
the Gauss function. At a field on finitely many links both hold in every angles and for every site function
(`LinkJoin.fluxHop_wave_fin`, `LinkJoin.gauge_is_gaussMul_fin`). All are for charges counted in whole numbers. The
transform between the two amplitudes as a map of spaces is not formed.

THE GAUSS FUNCTION. `sector q x E` is, at every site `z`, the divergence of `E` at `z` minus the charge there
(`q` at `z = x`, zero elsewhere). For a pair, `pairSector` subtracts both walkers' charges.

PROVED (no sorry, no new axiom, no native_decide):
  * `divL_bump`, `divL_fluxString`: the divergence of a flux string is `q` at its tail and `-q` at its head.
  * `sector_fwd`, `sector_back`: the Gauss function of the configuration a part arrives in is the Gauss function
                            of the configuration it left, at every site.
  * `fluxHop_gaussMul`      THE STEP COMMUTES WITH EVERY FUNCTION OF THE GAUSS CONSTRAINT: for every
                            `φ : (Site → A) → V → V` additive and commuting with the spin rule, multiplying the
                            amplitude at `(x, E)` by `φ (sector q x E)` commutes with the step.
                            `fluxRun_gaussMul`: any list of steps, so a frame and the beat.
  * `fluxHop_gauge`         turning the amplitude by any angle read off the Gauss function, through the charge's
                            action, commutes with the step. Which of these turns are `LinkField`'s local
                            transformation is `LinkJoin.gauge_is_gaussMul`.
  * `sector_kept`           an amplitude that vanishes off one Gauss sector still does after the step.
  * `fluxHopPerm`           the step is a bijection of the amplitudes (the record's M-NONBIJECTIVE-STEP).
  * `fluxRead_gaussMul`     an on-site read that commutes with `φ` commutes with the constraint.
  * THE PAIR, CONTACT INCLUDED. `pairHop1_mul`, `pairHop2_mul`, `pairDiag_mul`, `contact_commutes`,
    `pairBeat_commutes_gauss`: for two walkers of charges `q₁`, `q₂` over one field on the links, and every
                            `φ` additive and commuting with both spin rules: each walker's step, every map of the
                            pair's value at each pair of sites that commutes with `φ` (the reads), and the
                            contact where the two share a site, where its map commutes with `φ`, commute with the
                            multiplication by `φ` of the pair's Gauss function; so does every list of such steps,
                            the beat among them. Each walker's charge is fixed here, so this contact changes no
                            walker's charge. A contact that moves charge from one walker to the other is
                            `LinkJoin`'s section 3: a linear contact over finitely many labels commutes with
                            every scalar function of the constraint exactly when it takes the values of each
                            total charge to values of that total charge (`LinkJoin.labelContact_commutes_iff`).
  * `dressed_pair`          a pair of opposite charges joined by its flux string solves Gauss's law at every site
                            (the record's M-BARE-CHARGE: a bare charge `q ≠ 0` does not, `bare_charge_sector`,
                            and the bare pair `n > 0` apart does not, `LinkJoin.bare_pair_sector`).

WHAT THIS DOES NOT GIVE. The links' field moves only with the walkers: no term of its own (no curl term, no change
of the angle from the flux) is in this step. Whether the links have such a term or an action induced by the walkers,
B7b's question, is not derived. The reads here are on-site; the read built of hops, with its string, is
`LinkJoin.fluxTwiceTurn_gaussMul`. The encounter's own contact and read are hypotheses here, in the form the theorems
need: maps at each pair of sites that commute with `φ`. For ENCOUNTER-1's rule and every number read off the constraint
they are proved in `LinkMeet`, and its beat, on walkers with words, commutes with every such number
(`LinkMeet.encounterAt_smul`, `LinkMeet.encounter_commutes_gauss`). The matrices of `Encounter`, on the box `Z_3^3`, are
joined there to the walk on the torus of side 3 and to the grid, with no field on the links (`LinkMeet.frozen_beat`,
`LinkMeet.frozen_on_grid`), and with the links' own field in the amplitude on the wave of no angles, by
`LinkMeet.torusFlux_wave`. Any number of walkers and any rule where they stand are `LinkCrew`'s
(`LinkCrew.crew_commutes_gauss`).

CREDIT. An automaton of many particles with a field on its links whose step commutes with the gauge transformations, and
Gauss's law as the condition on the physical states: Arrighi, Bény and Farrelly (2020); one in three directions with
exact gauge invariance: Eon, Di Molfetta, Magnifico and Arrighi (2023); the generator of an automaton's gauge
transformations, with which its step commutes: Gupta and Short (2026). Convergent findings. Gauss's law as an operator
that the evolution commutes with, and the flux string of a moving charge: Kogut and Susskind (1975). What was read of
each source, and which has a row of `PRIOR_ART.md`, is in `conformance/unify/LINK_FIELD_PAID.md`, "Credit".
-/
import CIRISHolon.LinkField

namespace CIRISHolon.LinkGauss

open CIRISHolon.StraightLine CIRISHolon.WalkCurrent CIRISHolon.LinkField

noncomputable section

variable {V : Type} [AddCommGroup V] {A : Type} [AddCommGroup A]

/-- A configuration of the links' own field: a flux on every link. -/
abbrev Flux (A : Type) := Axis → Site → A

/-! ## 1. Flux strings -/

/-- The divergence of the flux on one link: `q` leaves its tail and arrives at its head. -/
theorem divL_bump (a : Axis) (y : Site) (q : A) (z : Site) :
    divL (bump a y q) z = (if z = y then q else 0) - (if z = move a 1 y then q else 0) := by
  have h : ∀ b : Axis, bump a y q b z - bump a y q b (move b (-1) z)
      = if b = a then ((if z = y then q else 0) - (if z = move a 1 y then q else 0)) else 0 := by
    intro b
    by_cases hb : b = a
    · have e1 : bump a y q b z = if z = y then q else 0 := by
        show (if b = a ∧ z = y then q else 0) = _
        by_cases hz : z = y
        · rw [if_pos ⟨hb, hz⟩, if_pos hz]
        · rw [if_neg (fun hh => hz hh.2), if_neg hz]
      have i : move b (-1) z = y ↔ z = move a 1 y := by
        rw [hb]
        constructor
        · intro hh
          rw [← hh, move_back]
        · intro hh
          rw [hh, move_fwd]
      have e2 : bump a y q b (move b (-1) z) = if z = move a 1 y then q else 0 := by
        show (if b = a ∧ move b (-1) z = y then q else 0) = _
        by_cases hz : z = move a 1 y
        · rw [if_pos ⟨hb, i.mpr hz⟩, if_pos hz]
        · rw [if_neg (fun hh => hz (i.mp hh.2)), if_neg hz]
      rw [e1, e2, if_pos hb]
    · have e1 : bump a y q b z = 0 := by
        show (if b = a ∧ z = y then q else 0) = 0
        rw [if_neg (fun hh => hb hh.1)]
      have e2 : bump a y q b (move b (-1) z) = 0 := by
        show (if b = a ∧ move b (-1) z = y then q else 0) = 0
        rw [if_neg (fun hh => hb hh.1)]
      rw [e1, e2, if_neg hb, sub_zero]
  unfold divL
  simp only [h]
  rw [Finset.sum_ite_eq' Finset.univ a
    (fun _ => (if z = y then q else 0) - (if z = move a 1 y then q else 0))]
  simp only [Finset.mem_univ, if_true]

/-- The flux string a charge `q` lays on the `n` links from `s` to `s + n e_a`. -/
def fluxString (q : A) (a : Axis) (n : ℕ) (s : Site) : Flux A :=
  ∑ k ∈ Finset.range n, bump a (move a (k : ℤ) s) q

theorem fluxString_zero (q : A) (a : Axis) (s : Site) : fluxString q a 0 s = 0 := by
  unfold fluxString
  exact Finset.sum_range_zero _

theorem fluxString_succ (q : A) (a : Axis) (n : ℕ) (s : Site) :
    fluxString q a (n + 1) s = fluxString q a n s + bump a (move a (n : ℤ) s) q := by
  unfold fluxString
  exact Finset.sum_range_succ _ _

/-- **The divergence of a flux string**: `q` at its tail `s`, `-q` at its head `s + n e_a`, zero between. -/
theorem divL_fluxString (q : A) (a : Axis) (s z : Site) :
    ∀ n : ℕ, divL (fluxString q a n s) z
      = (if z = s then q else 0) - (if z = move a (n : ℤ) s then q else 0)
  | 0 => by
    rw [fluxString_zero, divL_zero, Nat.cast_zero, move_zero, sub_self]
  | n + 1 => by
    have e : (1 : ℤ) + (n : ℤ) = ((n + 1 : ℕ) : ℤ) := by push_cast; ring
    have i : move a 1 (move a (n : ℤ) s) = move a ((n + 1 : ℕ) : ℤ) s := by
      rw [move_move, e]
    rw [fluxString_succ, divL_add, divL_fluxString q a s z n, divL_bump, i]
    abel

/-! ## 2. One walker: the step, the Gauss function, the constraint -/

/-- The Gauss function of a walker of charge `q` at `x` with the links' field `E`: at every site, the divergence
    of `E` minus the charge there. -/
def sector (q : A) (x : Site) (E : Flux A) : Site → A := fun z => divL E z - (if z = x then q else 0)

/-- The forward part's configuration before the step has the same Gauss function. -/
theorem sector_fwd (q : A) (a : Axis) (n : ℕ) (x : Site) (E : Flux A) :
    sector q (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x)) = sector q x E := by
  funext z
  simp only [sector]
  rw [divL_add, divL_fluxString, move_back]
  abel

/- PLANTED FALSE (must fail): the flux string left off the links.
theorem sector_fwd_planted (q : A) (a : Axis) (n : ℕ) (x : Site) (E : Flux A) :
    sector q (move a (-(n : ℤ)) x) E = sector q x E := by
  funext z
  simp only [sector]
  abel
-/

/-- The back part's configuration before the step has the same Gauss function. -/
theorem sector_back (q : A) (a : Axis) (n : ℕ) (x : Site) (E : Flux A) :
    sector q (move a (n : ℤ) x) (E - fluxString q a n x) = sector q x E := by
  funext z
  simp only [sector]
  rw [divL_sub, divL_fluxString]
  abel

/-- **One step with the links' own momentum.** The forward part arrives from `n` half-cells behind, having taken
    the charge `q` off each of the `n` links it crossed; the back part arrives from `n` ahead, having put `q` on
    each link it crossed. -/
def fluxHop (S : Spin V) (q : A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fun x E => S.up a (Ψ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x)))
    + S.dn a (Ψ (move a (n : ℤ) x) (E - fluxString q a n x))

/-- The step back. -/
def fluxHopBack (S : Spin V) (q : A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fun x E => S.up a (Ψ (move a (n : ℤ) x) (E - fluxString q a n x))
    + S.dn a (Ψ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x)))

theorem flux_sub_add (E s : Flux A) : E - s + s = E := by abel

theorem flux_add_sub (E s : Flux A) : E + s - s = E := by abel

theorem fluxHopBack_fluxHop (S : Spin V) (q : A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) :
    fluxHopBack S q a n (fluxHop S q a n Ψ) = Ψ := by
  funext x E
  simp only [fluxHopBack, fluxHop, move_back, move_fwd, flux_sub_add, flux_add_sub, S.up_add, S.dn_add,
    S.up_up, S.dn_dn, S.up_dn, S.dn_up, add_zero, zero_add, S.whole]

theorem fluxHop_fluxHopBack (S : Spin V) (q : A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) :
    fluxHop S q a n (fluxHopBack S q a n Ψ) = Ψ := by
  funext x E
  simp only [fluxHopBack, fluxHop, move_back, move_fwd, flux_sub_add, flux_add_sub, S.up_add, S.dn_add,
    S.up_up, S.dn_dn, S.up_dn, S.dn_up, add_zero, zero_add, S.whole]

/-- **The step with the links' momentum is a bijection of the amplitudes.** -/
def fluxHopPerm (S : Spin V) (q : A) (a : Axis) (n : ℕ) : Equiv.Perm (Site → Flux A → V) where
  toFun := fluxHop S q a n
  invFun := fluxHopBack S q a n
  left_inv := fluxHopBack_fluxHop S q a n
  right_inv := fluxHop_fluxHopBack S q a n

/-- Multiply the amplitude by a function of the Gauss function: the projector on a sector, or the transformation
    the constraint generates. -/
def gaussMul (q : A) (φ : (Site → A) → V → V) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  fun x E => φ (sector q x E) (Ψ x E)

/-- **The step commutes with every function of the Gauss constraint** that is additive and commutes with the spin
    rule. -/
theorem fluxHop_gaussMul (S : Spin V) (q : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) :
    fluxHop S q a n (gaussMul q φ Ψ) = gaussMul q φ (fluxHop S q a n Ψ) := by
  funext x E
  simp only [fluxHop, gaussMul]
  rw [sector_fwd, sector_back, hadd, hup, hdn]

/-- A map that commutes with each step of a list commutes with the list. -/
theorem fold_commutes {X : Type} (m : X → X) (T : SubStep → X → X) (h : ∀ s Ψ, T s (m Ψ) = m (T s Ψ)) :
    ∀ (l : List SubStep) (Ψ : X), l.foldl (fun Φ s => T s Φ) (m Ψ) = m (l.foldl (fun Φ s => T s Φ) Ψ)
  | [], _ => rfl
  | s :: l, Ψ => by
    show l.foldl (fun Φ s => T s Φ) (T s (m Ψ)) = m (l.foldl (fun Φ s => T s Φ) (T s Ψ))
    rw [h s Ψ, fold_commutes m T h l (T s Ψ)]

/-- A walk with the links' momentum: the sub-steps of a list, in time order. -/
def fluxRun (S : Spin V) (q : A) (l : List SubStep) (Ψ : Site → Flux A → V) : Site → Flux A → V :=
  l.foldl (fun Φ s => fluxHop S q s.axis s.size Φ) Ψ

/-- **Any list of steps commutes with every function of the Gauss constraint** that is additive and commutes with the
    spin rule: a frame, the beat. -/
theorem fluxRun_gaussMul (S : Spin V) (q : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (l : List SubStep) (Ψ : Site → Flux A → V) :
    fluxRun S q l (gaussMul q φ Ψ) = gaussMul q φ (fluxRun S q l Ψ) :=
  fold_commutes (gaussMul q φ) (fun s => fluxHop S q s.axis s.size)
    (fun s Ψ => fluxHop_gaussMul S q φ hadd hup hdn s.axis s.size Ψ) l Ψ

/-- **The beat commutes with every function of the Gauss constraint** that is additive and commutes with the spin
    rule. -/
theorem fluxBeat_gaussMul (S : Spin V) (q : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v)) (Ψ : Site → Flux A → V) :
    fluxRun S q beat (gaussMul q φ Ψ) = gaussMul q φ (fluxRun S q beat Ψ) :=
  fluxRun_gaussMul S q φ hadd hup hdn beat Ψ

/-- **Turning by an angle read off the Gauss function commutes with the step**: for any angle read off the Gauss
    function, turning the amplitude by it through the charge's action commutes with the step. Which of these turns
    are `LinkField`'s local transformation is `LinkJoin.gauge_is_gaussMul`. -/
theorem fluxHop_gauge {G : Type} [AddCommGroup G] (S : Spin V) (c : Charge S G) (q : A) (γ : (Site → A) → G)
    (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V) :
    fluxHop S q a n (gaussMul q (fun σ => c.act (γ σ)) Ψ)
      = gaussMul q (fun σ => c.act (γ σ)) (fluxHop S q a n Ψ) :=
  fluxHop_gaussMul S q (fun σ => c.act (γ σ)) (fun σ => c.act_map_add (γ σ)) (fun σ => c.act_up (γ σ))
    (fun σ => c.act_dn (γ σ)) a n Ψ

/-- **A Gauss sector is kept.** If the amplitude vanishes off the configurations whose Gauss function is `σ₀`, so
    does the amplitude after the step. -/
theorem sector_kept (S : Spin V) (q : A) (σ₀ : Site → A) (a : Axis) (n : ℕ) (Ψ : Site → Flux A → V)
    (h : ∀ x E, sector q x E ≠ σ₀ → Ψ x E = 0) (x : Site) (E : Flux A) (hx : sector q x E ≠ σ₀) :
    fluxHop S q a n Ψ x E = 0 := by
  have h1 : Ψ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x)) = 0 :=
    h _ _ (by rw [sector_fwd]; exact hx)
  have h2 : Ψ (move a (n : ℤ) x) (E - fluxString q a n x) = 0 :=
    h _ _ (by rw [sector_back]; exact hx)
  show S.up a (Ψ (move a (-(n : ℤ)) x) (E + fluxString q a n (move a (-(n : ℤ)) x)))
    + S.dn a (Ψ (move a (n : ℤ) x) (E - fluxString q a n x)) = 0
  rw [h1, h2, up_zero, dn_zero, add_zero]

/-- An on-site read of the walker's value; the links' field is not touched. -/
def fluxRead (R : Site → V → V) (Ψ : Site → Flux A → V) : Site → Flux A → V := fun x E => R x (Ψ x E)

omit [AddCommGroup V] in
/-- **An on-site read that commutes with `φ` commutes with the constraint.** -/
theorem fluxRead_gaussMul (q : A) (φ : (Site → A) → V → V) (R : Site → V → V)
    (hR : ∀ σ x v, R x (φ σ v) = φ σ (R x v)) (Ψ : Site → Flux A → V) :
    fluxRead R (gaussMul q φ Ψ) = gaussMul q φ (fluxRead R Ψ) := by
  funext x E
  simp only [fluxRead, gaussMul, hR]

/-- **A bare charge is not in the sector of Gauss's law**: with no flux on the links, the Gauss function at the
    walker's own site is `-q`. -/
theorem bare_charge_sector (q : A) (x : Site) : sector q x (0 : Flux A) x = -q := by
  show divL (0 : Flux A) x - (if x = x then q else 0) = -q
  rw [divL_zero, if_pos rfl, zero_sub]

/-! ## 3. The pair: two walkers, their contact, one field on the links -/

/-- The Gauss function of two walkers of charges `q₁` at `x₁` and `q₂` at `x₂`. -/
def pairSector (q₁ q₂ : A) (x₁ x₂ : Site) (E : Flux A) : Site → A :=
  fun z => divL E z - (if z = x₁ then q₁ else 0) - (if z = x₂ then q₂ else 0)

/-- **A pair of opposite charges joined by its flux string solves Gauss's law at every site.** -/
theorem dressed_pair (q : A) (a : Axis) (n : ℕ) (s : Site) :
    pairSector q (-q) s (move a (n : ℤ) s) (fluxString q a n s) = 0 := by
  funext z
  show divL (fluxString q a n s) z - (if z = s then q else 0) - (if z = move a (n : ℤ) s then -q else 0) = 0
  rw [divL_fluxString]
  by_cases hz : z = move a (n : ℤ) s
  · rw [if_pos hz, if_pos hz]
    abel
  · rw [if_neg hz, if_neg hz]
    abel

/- PLANTED FALSE (must fail): the pair with no flux string between them. False for `q ≠ 0` and `n > 0`
   (`LinkJoin.bare_pair_sector`); each rewrite below finds its pattern, and `abel` is the step that fails.
theorem dressed_pair_planted (q : A) (a : Axis) (n : ℕ) (s : Site) :
    pairSector q (-q) s (move a (n : ℤ) s) (0 : Flux A) = 0 := by
  funext z
  show divL (0 : Flux A) z - (if z = s then q else 0) - (if z = move a (n : ℤ) s then -q else 0) = 0
  rw [divL_zero]
  by_cases hz : z = move a (n : ℤ) s
  · rw [if_pos hz]
    abel
  · rw [if_neg hz]
    abel
-/

/-- The first walker's step with the links' momentum; the second walker stays. -/
def pairHop1 (S : Spin V) (q₁ : A) (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → V) :
    Site → Site → Flux A → V :=
  fun x₁ x₂ E => S.up a (Ψ (move a (-(n : ℤ)) x₁) x₂ (E + fluxString q₁ a n (move a (-(n : ℤ)) x₁)))
    + S.dn a (Ψ (move a (n : ℤ) x₁) x₂ (E - fluxString q₁ a n x₁))

/-- The second walker's step with the links' momentum; the first walker stays. -/
def pairHop2 (S : Spin V) (q₂ : A) (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → V) :
    Site → Site → Flux A → V :=
  fun x₁ x₂ E => S.up a (Ψ x₁ (move a (-(n : ℤ)) x₂) (E + fluxString q₂ a n (move a (-(n : ℤ)) x₂)))
    + S.dn a (Ψ x₁ (move a (n : ℤ) x₂) (E - fluxString q₂ a n x₂))

theorem pairSector_fwd1 (q₁ q₂ : A) (a : Axis) (n : ℕ) (x₁ x₂ : Site) (E : Flux A) :
    pairSector q₁ q₂ (move a (-(n : ℤ)) x₁) x₂ (E + fluxString q₁ a n (move a (-(n : ℤ)) x₁))
      = pairSector q₁ q₂ x₁ x₂ E := by
  funext z
  simp only [pairSector]
  rw [divL_add, divL_fluxString, move_back]
  abel

theorem pairSector_back1 (q₁ q₂ : A) (a : Axis) (n : ℕ) (x₁ x₂ : Site) (E : Flux A) :
    pairSector q₁ q₂ (move a (n : ℤ) x₁) x₂ (E - fluxString q₁ a n x₁) = pairSector q₁ q₂ x₁ x₂ E := by
  funext z
  simp only [pairSector]
  rw [divL_sub, divL_fluxString]
  abel

theorem pairSector_fwd2 (q₁ q₂ : A) (a : Axis) (n : ℕ) (x₁ x₂ : Site) (E : Flux A) :
    pairSector q₁ q₂ x₁ (move a (-(n : ℤ)) x₂) (E + fluxString q₂ a n (move a (-(n : ℤ)) x₂))
      = pairSector q₁ q₂ x₁ x₂ E := by
  funext z
  simp only [pairSector]
  rw [divL_add, divL_fluxString, move_back]
  abel

theorem pairSector_back2 (q₁ q₂ : A) (a : Axis) (n : ℕ) (x₁ x₂ : Site) (E : Flux A) :
    pairSector q₁ q₂ x₁ (move a (n : ℤ) x₂) (E - fluxString q₂ a n x₂) = pairSector q₁ q₂ x₁ x₂ E := by
  funext z
  simp only [pairSector]
  rw [divL_sub, divL_fluxString]
  abel

/-- Multiply the pair's amplitude by a function of the pair's Gauss function. -/
def pairMul (q₁ q₂ : A) (φ : (Site → A) → V → V) (Ψ : Site → Site → Flux A → V) : Site → Site → Flux A → V :=
  fun x₁ x₂ E => φ (pairSector q₁ q₂ x₁ x₂ E) (Ψ x₁ x₂ E)

theorem pairHop1_mul (S : Spin V) (q₁ q₂ : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → V) :
    pairHop1 S q₁ a n (pairMul q₁ q₂ φ Ψ) = pairMul q₁ q₂ φ (pairHop1 S q₁ a n Ψ) := by
  funext x₁ x₂ E
  simp only [pairHop1, pairMul]
  rw [pairSector_fwd1, pairSector_back1, hadd, hup, hdn]

theorem pairHop2_mul (S : Spin V) (q₁ q₂ : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (a : Axis) (n : ℕ) (Ψ : Site → Site → Flux A → V) :
    pairHop2 S q₂ a n (pairMul q₁ q₂ φ Ψ) = pairMul q₁ q₂ φ (pairHop2 S q₂ a n Ψ) := by
  funext x₁ x₂ E
  simp only [pairHop2, pairMul]
  rw [pairSector_fwd2, pairSector_back2, hadd, hup, hdn]

/-- A map of the pair's value at each pair of sites; the links' field is not touched. The reads and the contact
    are of this form. -/
def pairDiag (K : Site → Site → V → V) (Ψ : Site → Site → Flux A → V) : Site → Site → Flux A → V :=
  fun x₁ x₂ E => K x₁ x₂ (Ψ x₁ x₂ E)

omit [AddCommGroup V] in
theorem pairDiag_mul (q₁ q₂ : A) (φ : (Site → A) → V → V) (K : Site → Site → V → V)
    (hK : ∀ σ x₁ x₂ v, K x₁ x₂ (φ σ v) = φ σ (K x₁ x₂ v)) (Ψ : Site → Site → Flux A → V) :
    pairDiag K (pairMul q₁ q₂ φ Ψ) = pairMul q₁ q₂ φ (pairDiag K Ψ) := by
  funext x₁ x₂ E
  simp only [pairDiag, pairMul, hK]

omit [AddCommGroup V] [AddCommGroup A] in
/-- **The contact commutes with `φ` when its map at a shared site does.** -/
theorem contact_commutes (φ : (Site → A) → V → V) (K₀ : V → V) (h : ∀ σ v, K₀ (φ σ v) = φ σ (K₀ v))
    (σ : Site → A) (x₁ x₂ : Site) (v : V) :
    contactMap K₀ x₁ x₂ (φ σ v) = φ σ (contactMap K₀ x₁ x₂ v) := by
  by_cases hx : x₁ = x₂
  · show (if x₁ = x₂ then K₀ (φ σ v) else φ σ v) = φ σ (if x₁ = x₂ then K₀ v else v)
    rw [if_pos hx, if_pos hx, h]
  · show (if x₁ = x₂ then K₀ (φ σ v) else φ σ v) = φ σ (if x₁ = x₂ then K₀ v else v)
    rw [if_neg hx, if_neg hx]

/-- One step of the pair with the links' momentum: the first walker's step, the second's, the reads `R`, then the
    contact `K₀` where the two share a site. -/
def pairFluxStep (S₁ S₂ : Spin V) (q₁ q₂ : A) (R : Site → Site → V → V) (K₀ : V → V) (s : SubStep)
    (Ψ : Site → Site → Flux A → V) : Site → Site → Flux A → V :=
  pairDiag (contactMap K₀) (pairDiag R (pairHop2 S₂ q₂ s.axis s.size (pairHop1 S₁ q₁ s.axis s.size Ψ)))

/-- **The pair's beat, contact included, commutes with every function of the pair's Gauss constraint.** Two
    walkers of charges `q₁`, `q₂` over one field on the links; each has its own spin rule; after every step come the
    reads `R` and the contact `K₀` where the two share a site. For every `φ` additive, commuting with both spin
    rules, with the reads and with the contact's map, multiplying the amplitude by `φ` of the pair's Gauss function
    commutes with any list of steps. -/
theorem pairBeat_commutes_gauss (S₁ S₂ : Spin V) (q₁ q₂ : A) (R : Site → Site → V → V) (K₀ : V → V)
    (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup₁ : ∀ σ a v, φ σ (S₁.up a v) = S₁.up a (φ σ v))
    (hdn₁ : ∀ σ a v, φ σ (S₁.dn a v) = S₁.dn a (φ σ v))
    (hup₂ : ∀ σ a v, φ σ (S₂.up a v) = S₂.up a (φ σ v))
    (hdn₂ : ∀ σ a v, φ σ (S₂.dn a v) = S₂.dn a (φ σ v))
    (hR : ∀ σ x₁ x₂ v, R x₁ x₂ (φ σ v) = φ σ (R x₁ x₂ v))
    (hK : ∀ σ v, K₀ (φ σ v) = φ σ (K₀ v))
    (l : List SubStep) (Ψ : Site → Site → Flux A → V) :
    l.foldl (fun Φ s => pairFluxStep S₁ S₂ q₁ q₂ R K₀ s Φ) (pairMul q₁ q₂ φ Ψ)
      = pairMul q₁ q₂ φ (l.foldl (fun Φ s => pairFluxStep S₁ S₂ q₁ q₂ R K₀ s Φ) Ψ) := by
  refine fold_commutes (pairMul q₁ q₂ φ) (fun s => pairFluxStep S₁ S₂ q₁ q₂ R K₀ s) (fun s Ψ => ?_) l Ψ
  show pairDiag (contactMap K₀) (pairDiag R (pairHop2 S₂ q₂ s.axis s.size
      (pairHop1 S₁ q₁ s.axis s.size (pairMul q₁ q₂ φ Ψ))))
    = pairMul q₁ q₂ φ (pairDiag (contactMap K₀) (pairDiag R (pairHop2 S₂ q₂ s.axis s.size
      (pairHop1 S₁ q₁ s.axis s.size Ψ))))
  rw [pairHop1_mul S₁ q₁ q₂ φ hadd hup₁ hdn₁, pairHop2_mul S₂ q₁ q₂ φ hadd hup₂ hdn₂,
    pairDiag_mul q₁ q₂ φ R hR, pairDiag_mul q₁ q₂ φ (contactMap K₀) (contact_commutes φ K₀ hK)]

end

end CIRISHolon.LinkGauss
