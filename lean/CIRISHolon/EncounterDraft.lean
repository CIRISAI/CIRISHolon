/-
CIRISHolon.EncounterDraft: the intended definitions and statements of A9b's first stake, ENCOUNTER-1
(`conformance/unify/A9B_ENCOUNTER1_STAKE.md`). DRAFT, written 2026-12-19 by the forward study of GANTT task A9b.
NOT imported by `CIRISHolon.lean`. Checked on its own with `lake env lean CIRISHolon/EncounterDraft.lean` from
`lean/`. A `sorry` is allowed in THIS file only and marks a statement the stake owes (its section 3, OWED); every
other declaration here is proved. Nothing here is reviewed.

THE OBJECT. Walkers on the smallest box, `Z_3^3` (periodic), each with a spin; the beat is the engine's fifteen hops
(`OrderBlind.subs`, the referee's SUBS, axis and weight in time order); the hop on axis `a` of weight `w` is the
spin-conditioned shift written as a unitary on site and spin: the part with spin `+1` along `a` moves `+w` cells
along `a`, the part with spin `-1` moves `-w` (`hop`). After each hop the read of HAND-9 (`HAND9_STAKE.md:36-44`,
taken as generated): `exp(-i θ (A ⊗ σ_x))`, `A` the spin along colour's axis `n = (1,1,1)/sqrt 3`, on the walker's
own reader bit, kept across the beat (`read`). At `θ = π/60` the fifteen turns add to `π/4`.

THE READER. Each walker carries its own reader bit, started at `false` at the beat's start, kept across the fifteen
hops, traced at the beat's end (`attach`, `traceR`, `keptR`). The fresh description is its own channel: a new bit
after every hop, traced after it (`freshR`). The once-a-frame placement (HAND-9's planted fault P-K4: `5 θ` after
hops 5, 10, 15) is `frameBeat`.

THE MEETING RULE (MEET-READ). "A read is a meeting" (`Meeting.lean`'s header, FRAME.md): when two walkers are at one
site after a hop, each is read by the other, with the other's colour spin in the reader's place: `exp(-i κ A ⊗ A)`
on the pair's spins at that site, the identity when they are at different sites (`meet`). The staked strength is the
read's own share, `κ = θ = π/60`, at every hop where they share a site. Order within a hop: the hop, then the
meeting, then each walker's read (`pairStep`). Two walkers only: what the rule gives at three is A9b-2's.
-/
import Mathlib
import CIRISHolon.OrderBlind

namespace CIRISHolon.EncounterDraft

open Matrix Complex
open scoped ComplexOrder

noncomputable section

/-! ## 1. The box, the spin, the hop -/

/-- A site of the smallest box: three cells along each of the three axes, periodic. -/
abbrev Site := Fin 3 → ZMod 3

/-- A walker's mode: a site and a spin (spin `0` is `+z`, spin `1` is `-z`). One word, not written. -/
abbrev Mode := Site × Fin 2

/-- The Pauli matrices `σ_x, σ_y, σ_z`. -/
def pauli : Fin 3 → Matrix (Fin 2) (Fin 2) ℂ :=
  ![!![0, 1; 1, 0], !![0, -I; I, 0], !![1, 0; 0, -1]]

/-- The spin along colour's axis `n = (1,1,1)/sqrt 3`: the read's `A` (HAND-9). -/
noncomputable def colour : Matrix (Fin 2) (Fin 2) ℂ :=
  (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) • (pauli 0 + pauli 1 + pauli 2)

/-- The projector on spin `+1` (`b = true`) or `-1` (`b = false`) along axis `a`. -/
noncomputable def spinProj (a : Fin 3) (b : Bool) : Matrix (Fin 2) (Fin 2) ℂ :=
  (1 / 2 : ℂ) • (1 + (if b then (1 : ℂ) else -1) • pauli a)

/-- The site moved by `d` cells along axis `a`. -/
def shiftBy (a : Fin 3) (d : ZMod 3) (x : Site) : Site := x + Pi.single a d

/-- **The hop** on axis `a`, weight `w`: the spin-conditioned shift as a unitary on site and spin. -/
noncomputable def hop (a : Fin 3) (w : ℕ) : Matrix Mode Mode ℂ := fun p q =>
  ∑ b : Bool, if p.1 = shiftBy a (if b then (w : ZMod 3) else -(w : ZMod 3)) q.1 then spinProj a b p.2 q.2 else 0

/-- The beat's fifteen hops in time order: the referee's SUBS (`OrderBlind.subs`). -/
def theHops : List (Fin 3 × ℕ) := OrderBlind.subs

theorem theHops_length : theHops.length = 15 := rfl

/-! ## 2. One walker with its kept reader -/

/-- A walker's mode with its reader bit. -/
abbrev LR := Mode × Bool

/-- **The read** `exp(-i θ (A ⊗ σ_x))` on the walker's spin and its own reader bit (`A = colour`, `A ^ 2 = 1`). -/
noncomputable def read (θ : ℝ) : Matrix LR LR ℂ := fun p q =>
  if p.1.1 = q.1.1 then
    (if p.1.2 = q.1.2 ∧ p.2 = q.2 then (Real.cos θ : ℂ) else 0)
      - I * (Real.sin θ : ℂ) * colour p.1.2 q.1.2 * (if p.2 = q.2 then 0 else 1)
  else 0

/-- An operator on the modes, the reader untouched. -/
def liftM (M : Matrix Mode Mode ℂ) : Matrix LR LR ℂ := fun p q => M p.1 q.1 * (if p.2 = q.2 then 1 else 0)

/-- One hop and its read. -/
noncomputable def step (θ : ℝ) (s : Fin 3 × ℕ) : Matrix LR LR ℂ := read θ * liftM (hop s.1 s.2)

/-- **The lone walker's beat with its kept reader**: fifteen hops, a read after each, later hops on the left. -/
noncomputable def loneBeat (θ : ℝ) : Matrix LR LR ℂ := (theHops.reverse.map (step θ)).prod

/-- The once-a-frame placement (HAND-9's P-K4): no read after hops 1-4, 6-9, 11-14; `5 θ` after hops 5, 10, 15. -/
noncomputable def stepF (θ : ℝ) (i : ℕ) (s : Fin 3 × ℕ) : Matrix LR LR ℂ :=
  if i % 5 = 4 then read (5 * θ) * liftM (hop s.1 s.2) else liftM (hop s.1 s.2)

/-- The once-a-frame beat, a planted fault. -/
noncomputable def frameBeat (θ : ℝ) : Matrix LR LR ℂ :=
  ((List.range 15).reverse.map (fun i => stepF θ i (theHops.getD i (0, 0)))).prod

/-- The modes with the reader in its start state `false`. -/
def attach : Matrix LR Mode ℂ := fun p m => if p = (m, false) then 1 else 0

/-- **The retained view R**: the reader traced out. -/
def traceR (ρ : Matrix LR LR ℂ) : Matrix Mode Mode ℂ := fun m m' => ∑ b : Bool, ρ (m, b) (m', b)

/-- What R becomes under `U` with a reader started at `false` and traced after `U`. -/
noncomputable def chan (U : Matrix LR LR ℂ) (ρ : Matrix Mode Mode ℂ) : Matrix Mode Mode ℂ :=
  traceR ((U * attach) * ρ * (U * attach)ᴴ)

/-- The kept reader across the beat. -/
noncomputable def keptR (θ : ℝ) (ρ : Matrix Mode Mode ℂ) : Matrix Mode Mode ℂ := chan (loneBeat θ) ρ

/-- **The fresh description**: a new reader after every hop, traced after it. -/
noncomputable def freshR (θ : ℝ) (ρ : Matrix Mode Mode ℂ) : Matrix Mode Mode ℂ :=
  theHops.foldl (fun σ s => chan (step θ s) σ) ρ

/-! ## 3. Two walkers, each with its kept reader, and the meeting rule -/

/-- Two walkers, each with its own reader bit. Labelled. -/
abbrev PR := LR × LR

/-- An operator on walker 1 and its reader. -/
def lift1 (M : Matrix LR LR ℂ) : Matrix PR PR ℂ := fun p q => M p.1 q.1 * (if p.2 = q.2 then 1 else 0)

/-- An operator on walker 2 and its reader. -/
def lift2 (M : Matrix LR LR ℂ) : Matrix PR PR ℂ := fun p q => (if p.1 = q.1 then 1 else 0) * M p.2 q.2

/-- **The meeting rule MEET-READ**: at one site, `exp(-i κ A ⊗ A)` on the two spins; elsewhere the identity. The
    readers and the sites are untouched. -/
noncomputable def meet (κ : ℝ) : Matrix PR PR ℂ := fun p q =>
  if p.1.2 = q.1.2 ∧ p.2.2 = q.2.2 ∧ p.1.1.1 = q.1.1.1 ∧ p.2.1.1 = q.2.1.1 then
    (if p.1.1.1 = p.2.1.1 then
      (if p.1.1.2 = q.1.1.2 ∧ p.2.1.2 = q.2.1.2 then (Real.cos κ : ℂ) else 0)
        - I * (Real.sin κ : ℂ) * colour p.1.1.2 q.1.1.2 * colour p.2.1.2 q.2.1.2
     else (if p.1.1.2 = q.1.1.2 ∧ p.2.1.2 = q.2.1.2 then 1 else 0))
  else 0

/-- One hop of the pair: both hop, then the meeting, then each walker's read. -/
noncomputable def pairStep (θ κ : ℝ) (s : Fin 3 × ℕ) : Matrix PR PR ℂ :=
  lift1 (read θ) * lift2 (read θ) * meet κ * lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2))

/-- **The pair's beat** under MEET-READ. -/
noncomputable def pairBeat (θ κ : ℝ) : Matrix PR PR ℂ := (theHops.reverse.map (pairStep θ κ)).prod

/-- A walker's start state with its reader at `false`. -/
def withReader (ψ : Mode → ℂ) : LR → ℂ := fun p => if p.2 = false then ψ p.1 else 0

/-- The pair started in the product of two walkers' states, both readers at `false`. -/
def start (ψ1 ψ2 : Mode → ℂ) : PR → ℂ := fun p => withReader ψ1 p.1 * withReader ψ2 p.2

/-- The pair (walkers and readers) after one beat. -/
noncomputable def out (θ κ : ℝ) (ψ1 ψ2 : Mode → ℂ) : PR → ℂ := (pairBeat θ κ).mulVec (start ψ1 ψ2)

/-- A state of the pair that is a product of walker 1 with its reader and walker 2 with its reader. -/
def IsProduct (Φ : PR → ℂ) : Prop := ∃ u v : LR → ℂ, ∀ p, Φ p = u p.1 * v p.2

/-- A unit vector of one walker. -/
def IsUnit (ψ : Mode → ℂ) : Prop := ∑ m, Complex.normSq (ψ m) = 1

/-- The two readers' joint state after the pair's beat (walkers traced). -/
def readersOf (Φ : PR → ℂ) : Matrix (Bool × Bool) (Bool × Bool) ℂ := fun b c =>
  ∑ m1 : Mode, ∑ m2 : Mode, Φ ((m1, b.1), (m2, b.2)) * star (Φ ((m1, c.1), (m2, c.2)))

/-- Reader 1's state. -/
def reader1 (Φ : PR → ℂ) : Matrix Bool Bool ℂ := fun b c => ∑ d : Bool, readersOf Φ (b, d) (c, d)

/-- Reader 2's state. -/
def reader2 (Φ : PR → ℂ) : Matrix Bool Bool ℂ := fun b c => ∑ d : Bool, readersOf Φ (d, b) (d, c)

/-- The product of the two readers' own states: what any description that keeps the readers apart gives. -/
def readersApart (Φ : PR → ℂ) : Matrix (Bool × Bool) (Bool × Bool) ℂ := fun b c =>
  reader1 Φ b.1 c.1 * reader2 Φ b.2 c.2

/-! ## 4. Proved here: the product control, the off-site restriction -/

/-- **Any product description keeps a product state a product** (the control every PAIR-JOINT instance must beat):
    an operator acting on walker 1 with its reader, then one on walker 2 with its reader, maps a product to a
    product. Holds for every `U`, `V`: so no product of lone statements can carry a non-product output. -/
theorem product_keeps_product (U V : Matrix LR LR ℂ) (u v : LR → ℂ) :
    IsProduct ((lift1 U * lift2 V).mulVec (fun p => u p.1 * v p.2)) := by
  refine ⟨U.mulVec u, V.mulVec v, ?_⟩
  intro p
  have hUV : ∀ q : PR, (lift1 U * lift2 V) p q = U p.1 q.1 * V p.2 q.2 := by
    intro q
    have hr : ∀ r : PR, lift1 U p r * lift2 V r q =
        if r = (q.1, p.2) then U p.1 q.1 * V p.2 q.2 else 0 := by
      rintro ⟨r1, r2⟩
      simp only [lift1, lift2, Prod.mk.injEq]
      by_cases h1 : r1 = q.1 <;> by_cases h2 : r2 = p.2
      · subst h1; subst h2; simp
      · have h2' : ¬ p.2 = r2 := fun h => h2 h.symm
        simp [h1, h2, h2']
      · simp [h1, h2]
      · have h2' : ¬ p.2 = r2 := fun h => h2 h.symm
        simp [h1, h2, h2']
    rw [Matrix.mul_apply]
    simp_rw [hr]
    simp
  show ∑ q : PR, (lift1 U * lift2 V) p q * (u q.1 * v q.2) = (∑ a, U p.1 a * u a) * (∑ b, V p.2 b * v b)
  simp_rw [hUV]
  rw [Finset.sum_mul_sum, ← Finset.univ_product_univ, Finset.sum_product]
  refine Finset.sum_congr rfl (fun a _ => Finset.sum_congr rfl (fun b _ => by ring))

/-- **The off-site restriction of MEET-READ**: where the two walkers are at different sites the meeting is the
    identity (an off-site pair does not scatter at that hop). -/
theorem meet_offsite (κ : ℝ) (p q : PR) (h : p.1.1.1 ≠ p.2.1.1) :
    meet κ p q = (1 : Matrix PR PR ℂ) p q := by
  obtain ⟨⟨⟨x1, s1⟩, b1⟩, ⟨⟨x2, s2⟩, b2⟩⟩ := p
  obtain ⟨⟨⟨y1, t1⟩, c1⟩, ⟨⟨y2, t2⟩, c2⟩⟩ := q
  simp only at h
  simp only [meet, h, if_false, Matrix.one_apply, Prod.mk.injEq]
  by_cases h1 : b1 = c1 <;> by_cases h2 : b2 = c2 <;> by_cases h3 : x1 = y1 <;> by_cases h4 : x2 = y2 <;>
    by_cases h5 : s1 = t1 <;> by_cases h6 : s2 = t2 <;> simp [h1, h2, h3, h4, h5, h6]

/-! ## 5. OWED (each a staked statement; `sorry` until proved or refuted after the freeze) -/

/-- OWED (rule LONE-BEAT, the existence half). On the box, at the engine's cadence, the kept reader leaves R different
    from a fresh reader after every hop, for some state. -/
theorem box_kept_ne_fresh :
    ∃ ρ : Matrix Mode Mode ℂ, ρ.PosSemidef ∧ ρ.trace = 1 ∧ keptR (Real.pi / 60) ρ ≠ freshR (Real.pi / 60) ρ := by
  sorry

/-- OWED (rule LONE-BEAT, the cadence half). The kept reader read once a frame (P-K4's placement) leaves R different
    from the kept reader read after every hop, for some state. -/
theorem box_kept_ne_frame :
    ∃ ρ : Matrix Mode Mode ℂ, ρ.PosSemidef ∧ ρ.trace = 1 ∧
      keptR (Real.pi / 60) ρ ≠ chan (frameBeat (Real.pi / 60)) ρ := by
  sorry

/-- OWED (control of LONE-BEAT). With the reader inert (`θ = 0`) kept and fresh agree on every state. -/
theorem box_noread (ρ : Matrix Mode Mode ℂ) : keptR 0 ρ = freshR 0 ρ := by
  sorry

/-- OWED (control of PAIR-JOINT: the pair with no meeting is the lone walker carried to each). With `κ = 0` the pair's
    beat on a product start is the lone beat applied to each walker with its own reader. -/
theorem pair_free_is_lone (θ : ℝ) (ψ1 ψ2 : Mode → ℂ) :
    out θ 0 ψ1 ψ2 = fun p => (loneBeat θ).mulVec (withReader ψ1) p.1 * (loneBeat θ).mulVec (withReader ψ2) p.2 := by
  sorry

/-- OWED (rule PAIR-JOINT, the walkers-with-readers half). Under MEET-READ at the staked strength there are two unit
    walker states whose product start leaves the pair, after one beat, NOT a product of walker 1 with its reader and
    walker 2 with its reader. By `product_keeps_product` no product description can do this. -/
theorem pair_meet_not_product :
    ∃ ψ1 ψ2 : Mode → ℂ, IsUnit ψ1 ∧ IsUnit ψ2 ∧ ¬ IsProduct (out (Real.pi / 60) (Real.pi / 60) ψ1 ψ2) := by
  sorry

/-- OWED (rule PAIR-JOINT, the record half). Under MEET-READ there are two unit walker states whose product start
    leaves the two readers' joint record different from the product of their own records: the readers together hold
    the meeting. -/
theorem pair_readers_see_meeting :
    ∃ ψ1 ψ2 : Mode → ℂ, IsUnit ψ1 ∧ IsUnit ψ2 ∧
      readersOf (out (Real.pi / 60) (Real.pi / 60) ψ1 ψ2) ≠
        readersApart (out (Real.pi / 60) (Real.pi / 60) ψ1 ψ2) := by
  sorry

/-- OWED (structural, settled by proof before any read; stated so the instrument's reads are not re-tests). The
    meeting commutes with each walker's read: both are functions of the colour spins and the sites. -/
theorem meet_commutes_read (θ κ : ℝ) :
    meet κ * lift1 (read θ) = lift1 (read θ) * meet κ ∧ meet κ * lift2 (read θ) = lift2 (read θ) * meet κ := by
  sorry

end

end CIRISHolon.EncounterDraft
