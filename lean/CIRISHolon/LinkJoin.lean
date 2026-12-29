/-
CIRISHolon.LinkJoin: the joins between the link files.

`LinkField` holds the walker's field in given angles on the links, and the local transformation of sites and links.
`LinkGauss` holds the amplitude over the walker's site and the links' own field, and the constraint its step commutes
with. `LinkTurn` holds the read built of hops. A review of the brief for charge on the links (this repository's Study
step, 2026-12-29) listed the statements that no theorem joined. This file proves them.

PROVED (no sorry, no new axiom, no native_decide):
  * §1 THE CONSTRAINT GENERATES THE TRANSFORMATION. `pairing E u` is the sum over the links of the links' own field
    times the angle. `wave c u ψ` is the field `ψ` in the angles `u`, as an amplitude over the walker's site and the
    links' own field: the value at `E` is turned by `pairing E u`. For angles that vanish off a finite set of links:
      - `pairing_fluxString`  the pairing of the string a charge `q` lays is `q` times the angle along it;
      - `fluxHop_wave`, `fluxRun_wave`  `LinkGauss`'s step on the wave of `u` is the wave of `LinkField`'s step in the
                              link field `u`, for the action of charge `q` (`scaled`): the two files hold one step;
      - `pairing_gauge`       the pairing with the transformed angles is the pairing with the angles, less the
                              links' divergence paired with the site function;
      - `gauge_is_gaussMul`   THE LOCAL TRANSFORMATION OF SITES AND LINKS, on the wave, IS THE MULTIPLICATION BY THE
                              GAUSS FUNCTION paired with the site function (`gaussAngle`);
      - `gauss_generates_gauge`  and the step commutes with that multiplication. This is P27r's sentence: the
                              constraint the transformation generates.
  * §2 THE READ'S HOPS, WITH THE LINKS' OWN FIELD. `fluxCarryFwd`, `fluxCarryBack`, `fluxTwiceTurn`: the carried
    amplitudes and twice the read's turn, each laying or taking its string. Each commutes with every additive
    function of the Gauss constraint (`fluxCarryFwd_gaussMul`, `fluxCarryBack_gaussMul`, `fluxTwiceTurn_gaussMul`),
    and on the wave each is `LinkTurn`'s (`fluxCarryFwd_wave`, `fluxCarryBack_wave`, `fluxTwiceTurn_wave`).
    `fluxBeatRead_gaussMul`: THE BEAT WITH ITS READS, one walker over the links' own field, commutes with every
    function of the Gauss constraint; `fluxMoves_gaussMul` is the same for any list of moves that each commute.
  * §3 A CONTACT THAT MOVES CHARGE. Two walkers whose values carry labels, each label with its charge. The pair's
    Gauss function at a shared site holds the sum of the two charges alone (`pairSector_shared`), so
    `labelContact_commutes_iff`: THE CONTACT COMMUTES WITH EVERY FUNCTION OF THE PAIR'S GAUSS CONSTRAINT IF AND ONLY
    IF IT KEEPS THE TOTAL CHARGE AT THE SITE (`KeepsTotal`). A contact that hands charge from one walker to the other
    passes exactly when the sum of the two charges is kept (`relabel_keepsTotal_iff`; the exchange of the two,
    `swap_keepsTotal`), and a contact that keeps the total takes a value of one total charge to a value of that
    total charge (`keepsTotal_block`). `labelBeat_commutes_gauss`: the labelled pair's steps, reads and such a
    contact, any list of them.
  * §4 THE CORNERS. A sign `χ` on the sites that a step multiplies by `ε` passes through the step in EVERY link field
    as `ε` (`linkHop_corner`) and through the transformation unchanged (`gaugeField_corner`). `cornerSign κ` is the
    sign of the corner `κ` of the zone, and `corner_step` is the statement at it: every corner of one component
    answers the links with that component's charge.
  * §5 WHAT WAS HALF STATED. `links_needed_whole`, `links_needed_both`: the site angles at a step's two ends act
    alike on every value, not on the forward part alone. `current_is_response`: `WalkCurrent.current` is the sum,
    over the parts a link turns, of the turn times the part's density, as an equation. `pair_ward_density`: the
    pair's density with reads and contact is unchanged by the transformation. `bare_pair_sector`: the bare pair
    `n > 0` apart is off Gauss's law by `-q` at the first walker.
  * §6 GAUSS'S LAW DOES NOT GIVE THE TRANSFORMATION. `ampere_gauge`, `faraday_gauge`: a curl term or a change of the
    angles passes the transformation exactly when its own rule does. `reset_keeps_gauss`, `reset_not_covariant`: the
    move that sets every angle to zero keeps Gauss's law and breaks the transformation. So Gauss's law leaves the
    links' own step free and the transformation is a second condition on it.

WHAT THIS DOES NOT GIVE. The wave is one configuration of the angles; a sum over configurations of the angles (the
transform between the two amplitudes as a map of spaces) is not formed, so `gauge_is_gaussMul` is the relation on
every wave and not an isomorphism of state spaces. The angles and the site function vanish off a finite set of
sites: any finite region, and no torus. The response `K_μν` with its contact term at allowed momenta, which GANTT
B11 names, is not stated: what is here is the covariance it follows from. A read built of hops takes density
(`LinkRead.taken`); where that is booked is not stated.

RELATIONAL (`conformance/gravity/MISFITS.md`). One thing or the set: the set, the walker's value with the links'
own field, and for the pair both walkers with one field on the links; §3 is the statement that the contact's
condition is on the pair's total and on neither walker. Reader: the read is a map built of hops or an on-site map;
the reader's own state is in no state space here. Joint: `gauge_is_gaussMul` holds the walker's value and the links'
field in one phase, which neither part carries.

CREDIT. Gauss's law as the generator of the local transformation of a lattice gauge theory: Kogut and Susskind
(1975). Gauss's law as an operator a walk's or an automaton's step commutes with: Arrighi, Bény and Farrelly (2020);
Eon, Di Molfetta, Magnifico and Arrighi (2023), convergent findings. The statements owed were listed, and several
first checked in scratch files, by this repository's Study review of the brief for charge on the links, 2026-12-29.
-/
import CIRISHolon.LinkGauss
import CIRISHolon.WordCurrent
import CIRISHolon.LinkTurn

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

/-- **The pairing of a flux string is the charge times the angle along it.** -/
theorem pairing_fluxString (u : Links G) (hu : FiniteLinks u) (q : ℤ) (a : Axis) (s : Site) :
    ∀ n : ℕ, pairing (fluxString q a n s) u = q • along u a n s
  | 0 => by rw [fluxString_zero, pairing_zero, along_zero, smul_zero]
  | n + 1 => by
    rw [fluxString_succ, pairing_add u hu, pairing_fluxString u hu q a s n, pairing_bump, along_succ, smul_add]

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

/-- **The two files hold one step.** `LinkGauss`'s step, which lays the string of a charge `q` on the links' own
    field, takes the wave of the angles `u` to the wave of `LinkField`'s step in the link field `u`, for the action
    of charge `q`. -/
theorem fluxHop_wave (S : Spin V) (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis) (n : ℕ)
    (ψ : Site → V) : fluxHop S q a n (wave c u ψ) = wave c u (linkHop S (scaled c q) u a n ψ) := by
  funext x E
  show S.up a (c.act (pairing (E + fluxString q a n (move a (-(n : ℤ)) x)) u) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (pairing (E - fluxString q a n x) u) (ψ (move a (n : ℤ) x)))
    = c.act (pairing E u) (S.up a (c.act (q • along u a n (move a (-(n : ℤ)) x)) (ψ (move a (-(n : ℤ)) x)))
      + S.dn a (c.act (q • -(along u a n x)) (ψ (move a (n : ℤ) x))))
  rw [pairing_add u hu, pairing_sub u hu, pairing_fluxString u hu, pairing_fluxString u hu, c.act_map_add,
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
  rw [pairing_add u hu, pairing_sub u hu, pairing_fluxString u hu, pairing_fluxString u hu, c.act_map_add,
    c.act_up, c.act_dn, ← c.act_add, ← c.act_add, sub_eq_add_neg]
-/

/-- The angle a site function `g` reads off a Gauss function `σ`: minus the sum over the sites of `σ` times `g`. -/
def gaussAngle (g : Site → G) (σ : Site → ℤ) : G := -(∑ᶠ z : Site, σ z • g z)

/-- **The local transformation is the multiplication by the Gauss function.** The field `ψ` of charge `q`
    transformed by the site function `g`, in the angles transformed with it, is as an amplitude over the links' own
    field the wave of `ψ` in the angles, each value turned by the angle `g` reads off its own Gauss function. So
    `LinkField`'s transformation of sites and links is the transformation `LinkGauss`'s constraint generates. -/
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

/-- **The step commutes with the transformation the constraint generates**: `LinkGauss.fluxHop_gauge` at the angle
    a site function reads off the Gauss function. With `gauge_is_gaussMul`: the Gauss constraint generates the local
    transformation of sites and links, and the step with the links' own field commutes with it. -/
theorem gauss_generates_gauge (S : Spin V) (c : Charge S G) (q : ℤ) (g : Site → G) (a : Axis) (n : ℕ)
    (Ψ : Site → Flux ℤ → V) :
    fluxHop S q a n (gaussMul q (fun σ => c.act (gaussAngle g σ)) Ψ)
      = gaussMul q (fun σ => c.act (gaussAngle g σ)) (fluxHop S q a n Ψ) :=
  fluxHop_gauge S c q (gaussAngle g) a n Ψ

end Dual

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

/-- Twice the read's turn at a sub-step of `m` half-cells, with the links' own field: `LinkTurn.twiceTurn`'s form. -/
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
    rw [hl T (List.mem_cons_self T l) Ψ]
    exact ih (fun T' hT' => hl T' (List.mem_cons_of_mem T hT')) (T Ψ)

/-- One sub-step with its reads, on the amplitude over the links' own field: the travel, then twice the read's turn
    built of the same hops with their strings, then an on-site read. -/
def fluxStepRead (S : Spin V) (q : A) (R : Site → V → V) (s : SubStep) (Ψ : Site → Flux A → V) :
    Site → Flux A → V :=
  fluxRead R (fluxTwiceTurn q s.axis s.size (fluxHop S q s.axis s.size Ψ))

/-- **The beat with its reads commutes with every function of the Gauss constraint.** One walker over the links'
    own field: the travel's sub-steps, each with the read built of its hops and an on-site read that commutes with
    the function. Any list of sub-steps: a frame, the beat. -/
theorem fluxBeatRead_gaussMul (S : Spin V) (q : A) (φ : (Site → A) → V → V)
    (hadd : ∀ σ v w, φ σ (v + w) = φ σ v + φ σ w)
    (hup : ∀ σ a v, φ σ (S.up a v) = S.up a (φ σ v))
    (hdn : ∀ σ a v, φ σ (S.dn a v) = S.dn a (φ σ v))
    (R : Site → V → V) (hR : ∀ σ x v, R x (φ σ v) = φ σ (R x v)) (l : List SubStep) (Ψ : Site → Flux A → V) :
    l.foldl (fun Φ s => fluxStepRead S q R s Φ) (gaussMul q φ Ψ)
      = gaussMul q φ (l.foldl (fun Φ s => fluxStepRead S q R s Φ) Ψ) := by
  refine fold_commutes (gaussMul q φ) (fun s => fluxStepRead S q R s) (fun s Ψ => ?_) l Ψ
  show fluxRead R (fluxTwiceTurn q s.axis s.size (fluxHop S q s.axis s.size (gaussMul q φ Ψ)))
    = gaussMul q φ (fluxRead R (fluxTwiceTurn q s.axis s.size (fluxHop S q s.axis s.size Ψ)))
  rw [fluxHop_gaussMul S q φ hadd hup hdn, fluxTwiceTurn_gaussMul q φ hadd, fluxRead_gaussMul q φ R hR]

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
  rw [pairing_add u hu, pairing_fluxString u hu, ← c.act_add]

theorem fluxCarryBack_wave {S : Spin V} (c : Charge S G) (q : ℤ) (u : Links G) (hu : FiniteLinks u) (a : Axis)
    (n : ℕ) (ψ : Site → V) :
    fluxCarryBack q a n (wave c u ψ) = wave c u (carryBack (scaled c q) u a n ψ) := by
  funext x E
  show c.act (pairing (E - fluxString q a n x) u) (ψ (move a (n : ℤ) x))
    = c.act (pairing E u) (c.act (q • -(along u a n x)) (ψ (move a (n : ℤ) x)))
  rw [pairing_sub u hu, pairing_fluxString u hu, ← c.act_add, smul_neg, sub_eq_add_neg]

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

end FluxCarryWave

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

/-- The first walker's step on a labelled pair: each component lays the string of its own first label's charge. -/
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

/-- A contact keeps the total charge at the site when it commutes with every additive map of the components that
    depends on the labels through the sum of their two charges alone. -/
def KeepsTotal (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) : Prop :=
  ∀ m : A → V → V, (∀ t v w, m t (v + w) = m t v + m t w) → ∀ v : ι₁ → ι₂ → V,
    K₀ (fun w₁ w₂ => m (q₁ w₁ + q₂ w₂) (v w₁ w₂)) = fun w₁ w₂ => m (q₁ w₁ + q₂ w₂) (K₀ v w₁ w₂)

/-- **The contact commutes with every function of the pair's Gauss constraint if and only if it keeps the total
    charge at the site.** A contact that moves charge from one walker to the other and keeps their sum commutes; one
    that changes the sum does not. This is `LinkField.contact_covariant_iff`, for the constraint. -/
theorem labelContact_commutes_iff (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) :
    (∀ φ : (Site → A) → V → V, (∀ σ v w, φ σ (v + w) = φ σ v + φ σ w) →
        ∀ Ψ : Site → Site → Flux A → ι₁ → ι₂ → V,
          labelContact K₀ (labelMul q₁ q₂ φ Ψ) = labelMul q₁ q₂ φ (labelContact K₀ Ψ))
      ↔ KeepsTotal q₁ q₂ K₀ := by
  constructor
  · intro h m hm v
    have key := congrFun (congrFun (congrFun
      (h (fun σ => m (-(σ (fun _ => 0)))) (fun σ => hm (-(σ (fun _ => 0)))) (fun _ _ _ => v))
      (fun _ => 0)) (fun _ => 0)) (0 : Flux A)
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
  · intro h φ hφ Ψ
    funext x₁ x₂ E
    by_cases hx : x₁ = x₂
    · subst hx
      have key := h (fun t => φ (sector t x₁ E)) (fun t => hφ (sector t x₁ E)) (Ψ x₁ x₁ E)
      rw [labelContact_shared, labelMul_apply, labelMul_apply, labelContact_shared]
      simp only [pairSector_shared]
      exact key
    · rw [labelContact_apart _ _ _ _ hx, labelMul_apply, labelMul_apply, labelContact_apart _ _ _ _ hx]

/-- **A relabelling that keeps the sum of the two charges keeps the total.** The contact that sends the component
    at the labels `w` to the component at `τ w`, where `τ` keeps the sum of the two charges: charge passes from one
    walker to the other. -/
theorem relabel_keepsTotal (q₁ : ι₁ → A) (q₂ : ι₂ → A) (τ : ι₁ × ι₂ → ι₁ × ι₂)
    (hτ : ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2) :
    KeepsTotal (V := V) q₁ q₂ (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2) := by
  intro m _ v
  funext w₁ w₂
  show m (q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2) (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
    = m (q₁ w₁ + q₂ w₂) (v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
  rw [hτ (w₁, w₂)]

/-- **And only then.** Where a value is not zero, the relabelling by `τ` keeps the total exactly when `τ` keeps the
    sum of the two charges at every pair of labels. A contact that changes the pair's total charge does not commute
    with the pair's Gauss constraint. -/
theorem relabel_keepsTotal_iff (q₁ : ι₁ → A) (q₂ : ι₂ → A) (τ : ι₁ × ι₂ → ι₁ × ι₂) (v₀ : V) (hv : v₀ ≠ 0) :
    KeepsTotal (V := V) q₁ q₂ (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2)
      ↔ ∀ w, q₁ (τ w).1 + q₂ (τ w).2 = q₁ w.1 + q₂ w.2 := by
  classical
  constructor
  · rintro h ⟨w₁, w₂⟩
    by_contra hne
    have hm : ∀ (t : A) (x y : V), (if t = q₁ w₁ + q₂ w₂ then x + y else 0)
        = (if t = q₁ w₁ + q₂ w₂ then x else 0) + (if t = q₁ w₁ + q₂ w₂ then y else 0) := by
      intro t x y
      by_cases ht : t = q₁ w₁ + q₂ w₂
      · rw [if_pos ht, if_pos ht, if_pos ht]
      · rw [if_neg ht, if_neg ht, if_neg ht, add_zero]
    have key := congrFun (congrFun
      (h (fun t x => if t = q₁ w₁ + q₂ w₂ then x else 0) hm (fun _ _ => v₀)) w₁) w₂
    have key' : (if q₁ (τ (w₁, w₂)).1 + q₂ (τ (w₁, w₂)).2 = q₁ w₁ + q₂ w₂ then v₀ else 0)
        = (if q₁ w₁ + q₂ w₂ = q₁ w₁ + q₂ w₂ then v₀ else 0) := key
    rw [if_neg hne, if_pos rfl] at key'
    exact hv key'.symm
  · exact relabel_keepsTotal q₁ q₂ τ

/-- **A contact that keeps the total takes a value of one total charge to a value of that total charge.** If the
    components vanish at every pair of labels whose charges do not sum to `t`, so do the components after the
    contact. -/
theorem keepsTotal_block (q₁ : ι₁ → A) (q₂ : ι₂ → A) (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V))
    (hK : KeepsTotal q₁ q₂ K₀) (t : A) (v : ι₁ → ι₂ → V) (hv : ∀ w₁ w₂, q₁ w₁ + q₂ w₂ ≠ t → v w₁ w₂ = 0)
    (w₁ : ι₁) (w₂ : ι₂) (hw : q₁ w₁ + q₂ w₂ ≠ t) : K₀ v w₁ w₂ = 0 := by
  classical
  have hm : ∀ (s : A) (x y : V), (if s = t then x + y else 0) = (if s = t then x else 0) + (if s = t then y else 0) := by
    intro s x y
    by_cases hs : s = t
    · rw [if_pos hs, if_pos hs, if_pos hs]
    · rw [if_neg hs, if_neg hs, if_neg hs, add_zero]
  have key := hK (fun s x => if s = t then x else 0) hm v
  have hsame : (fun w₁ w₂ => if q₁ w₁ + q₂ w₂ = t then v w₁ w₂ else 0) = v := by
    funext a b
    by_cases hab : q₁ a + q₂ b = t
    · rw [if_pos hab]
    · rw [if_neg hab, hv a b hab]
  rw [hsame] at key
  have key' := congrFun (congrFun key w₁) w₂
  rw [key']
  exact if_neg hw

/-- The exchange of the two walkers' labels keeps the total: the two hand their charges to each other. -/
theorem swap_keepsTotal {ι : Type} (q : ι → A) :
    KeepsTotal (V := V) q q (fun v w₁ w₂ => v w₂ w₁) :=
  relabel_keepsTotal q q (fun w => (w.2, w.1)) (fun w => add_comm (q w.2) (q w.1))

/- PLANTED FALSE (must fail): a relabelling claimed to keep the total with nothing asked of it.
theorem relabel_keepsTotal_planted (q₁ : ι₁ → A) (q₂ : ι₂ → A) (τ : ι₁ × ι₂ → ι₁ × ι₂) :
    KeepsTotal (V := V) q₁ q₂ (fun v w₁ w₂ => v (τ (w₁, w₂)).1 (τ (w₁, w₂)).2) := by
  intro m _ v
  funext w₁ w₂
  rfl
-/

/-- One step of the labelled pair with the links' own field: the first walker's step, the second's, the reads `R`,
    then the contact `K₀` where the two share a site. -/
def labelStep (S₁ S₂ : Spin V) (q₁ : ι₁ → A) (q₂ : ι₂ → A) (R : Site → Site → V → V)
    (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (s : SubStep) (Ψ : Site → Site → Flux A → ι₁ → ι₂ → V) :
    Site → Site → Flux A → ι₁ → ι₂ → V :=
  labelContact K₀ (labelRead R (labelHop2 S₂ q₂ s.axis s.size (labelHop1 S₁ q₁ s.axis s.size Ψ)))

/-- **The labelled pair's beat, with a contact that moves charge, commutes with every function of the pair's Gauss
    constraint.** Each walker's steps, the reads, and a contact that keeps the total charge at the site: any list. -/
theorem labelBeat_commutes_gauss (S₁ S₂ : Spin V) (q₁ : ι₁ → A) (q₂ : ι₂ → A) (R : Site → Site → V → V)
    (K₀ : (ι₁ → ι₂ → V) → (ι₁ → ι₂ → V)) (hK : KeepsTotal q₁ q₂ K₀)
    (φ : (Site → A) → V → V)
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
    labelRead_mul q₁ q₂ φ R hR, ((labelContact_commutes_iff q₁ q₂ K₀).mpr hK) φ hadd]

end Label

/-! ## 4. The corners -/

section Corner

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- **A sign on the sites passes through the step in every link field.** If a move of `n` half-cells along `a`
    multiplies the sign `χ` by `ε`, the step of the field with the sign on it is `ε` times the sign on the step of
    the field: the same links, the same charge. -/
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

/-- The sign of the corner `κ` of the zone at the site `x`: `(-1)^(κ · x)`. The eight corners are the `κ` with
    entries `0` and `1`. -/
def cornerSign (κ : Axis → ℤ) (x : Site) : ℤ := (((-1 : ℤˣ) ^ ramp κ x : ℤˣ) : ℤ)

theorem cornerSign_move (κ : Axis → ℤ) (a : Axis) (n : ℤ) (x : Site) :
    cornerSign κ (move a n x) = (((-1 : ℤˣ) ^ (n • κ a) : ℤˣ) : ℤ) * cornerSign κ x := by
  unfold cornerSign
  rw [ramp_move, zpow_add, Units.val_mul, mul_comm]

/-- **Every corner answers the links with the component's own charge.** The field at the corner `κ` (the sign of
    `κ` on a field `ψ`) steps, in every link field `u` and with the one action `c`, to a sign times the corner's sign
    on the step of `ψ`. -/
theorem corner_step (S : Spin V) (c : Charge S G) (κ : Axis → ℤ) (a : Axis) (n : ℕ) (u : Links G)
    (ψ : Site → V) (x : Site) :
    linkHop S c u a n (fun y => cornerSign κ y • ψ y) x
      = ((((-1 : ℤˣ) ^ ((n : ℤ) • κ a) : ℤˣ) : ℤ) * cornerSign κ x) • linkHop S c u a n ψ x := by
  refine linkHop_corner S c (cornerSign κ) a n _ (fun y => ?_) (fun y => cornerSign_move κ a (n : ℤ) y) u ψ x
  rw [cornerSign_move, neg_smul, zpow_neg, Int.units_inv_eq_self]

end Corner

/-! ## 5. What was half stated -/

section Half

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G]

/-- `LinkField.links_needed`, for the back part: the site angle `n` half-cells ahead acts as the site angle here on
    every back part. -/
theorem links_needed_whole (S : Spin V) (c : Charge S G) (g : Site → G) (u : Links G) (a : Axis) (n : ℕ)
    (hn : 0 < n)
    (h : ∀ ψ : Site → V, linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ))
    (x : Site) (v : V) : S.dn a (c.act (g (move a (n : ℤ) x)) v) = S.dn a (c.act (g x) v) := by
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
    (hn : 0 < n)
    (h : ∀ ψ : Site → V, linkHop S c u a n (gaugeField c g ψ) = gaugeField c g (linkHop S c u a n ψ))
    (x : Site) (v : V) : c.act (g (move a (-(n : ℤ)) x)) v = c.act (g x) v := by
  have h1 := links_needed S c g u a n hn h x v
  have h2 := links_needed_whole S c g u a n hn h (move a (-(n : ℤ)) x) v
  rw [move_back] at h2
  rw [← S.whole a (c.act (g (move a (-(n : ℤ)) x)) v), ← S.whole a (c.act (g x) v), h1, h2]

/-- **The current is the step's response to the link, as an equation.** `WalkCurrent.current` at the link from `y`
    is the sum, over the parts of the step, of the turn one unit of angle on that link gives the part, times the
    part's density. No derivative is taken: the turn is additive in the links (`LinkField.turnFwd_add`), so this
    sum is the first-order response exactly. -/
theorem current_is_response {M : Type} [AddCommGroup M] (S : Spin V) (f : V → M) (a : Axis) (n : ℕ)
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

/-- **The pair's Ward identity, for the density.** Two walkers with their reads and their contact: a density that
    both charges' actions keep is unchanged by the transformation of sites and links, after any list of steps. -/
theorem pair_ward_density {M : Type} [AddCommGroup M] (S₁ S₂ : Spin V) (c₁ : Charge S₁ G) (c₂ : Charge S₂ G)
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

/-! ## 6. Gauss's law does not give the transformation -/

section Free

variable {V : Type} [AddCommGroup V] {G : Type} [AddCommGroup G] {M : Type} [AddCommGroup M]

/-- A curl term whose rule does not see the transformation passes it. -/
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

end Free

end

end CIRISHolon.LinkJoin
