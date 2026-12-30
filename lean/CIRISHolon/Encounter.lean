/-
CIRISHolon.Encounter: the frozen Lean file of A9b's first stake, ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`,
frozen at 0b819434; the text is draft 4). The definitions are `EncounterDraft.lean`'s, unchanged (sections 1-3b), with
the six theorems proved in the draft (sections 4, 4b), the three `#guard_msgs` blocks of gate G3 (section 4c), and
the owed statements of the stake's section 3 that were decided after the freeze, each as stated (section 5). The owed
statements not decided are left out of this file and stay owed in `EncounterDraft.lean`
(`conformance/unify/a9b_encounter/DECIDED.md`). Every declaration in this file is proved. NOT imported by `CIRISHolon.lean`; checked
with `lake env lean CIRISHolon/Encounter.lean` from `lean/` (gate G1).

The object, the reader and the meeting rule are as `EncounterDraft.lean`'s header states them: walkers on `Z_3^3`
with the fifteen hops of `OrderBlind.subs`, HAND-9's read `exp(-i θ (A ⊗ σ_x))` on each walker's own reader bit kept
across the beat, and MEET-READ, `exp(-i κ A ⊗ A)` on the pair's spins where the two share a site after a hop.
-/
import Mathlib
import CIRISHolon.OrderBlind

namespace CIRISHolon.Encounter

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

/-- A unit vector of one walker (named `IsUnitVec`, not Mathlib's `IsUnit`). -/
def IsUnitVec (ψ : Mode → ℂ) : Prop := ∑ m, Complex.normSq (ψ m) = 1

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

/-! ## 3b. The staked starts, the alternatives and the controls (mend 1) -/

/-- The plane wave of box momentum `k` (the momentum `(2π/3) k`, `k` an integer triple mod 3) with spinor `χ`:
    `ψ(x, t) = 27^{-1/2} exp(+2πi k·x/3) χ t`. -/
noncomputable def pw (k : Site) (χ : Fin 2 → ℂ) : Mode → ℂ := fun m =>
  ((Real.sqrt 27)⁻¹ : ℂ) * Complex.exp (2 * (Real.pi : ℂ) * I * (((∑ a, k a * m.1 a : ZMod 3)).val : ℂ) / 3) * χ m.2

/-- The staked spinors: `+z`, `-z`, `+x`, `+y`. -/
noncomputable def upZ : Fin 2 → ℂ := ![1, 0]
noncomputable def dnZ : Fin 2 → ℂ := ![0, 1]
noncomputable def upX : Fin 2 → ℂ := ![((Real.sqrt 2)⁻¹ : ℂ), ((Real.sqrt 2)⁻¹ : ℂ)]
noncomputable def upY : Fin 2 → ℂ := ![((Real.sqrt 2)⁻¹ : ℂ), I * ((Real.sqrt 2)⁻¹ : ℂ)]

/-- The pure state `|ψ⟩⟨ψ|` of one walker. -/
def pure (ψ : Mode → ℂ) : Matrix Mode Mode ℂ := fun m m' => ψ m * star (ψ m')

/-- The momentum `(2π/3)(1,0,0)`. -/
def ex : Site := Pi.single 0 1

/-- The staked lone starts read by LONE-BEAT: `k ≠ 0` (52 of the 54; `k = 0` is the spine's case, reported apart). -/
noncomputable def loneStart (k : Site) (s : Fin 2) : Matrix Mode Mode ℂ := pure (pw k (if s = 0 then upZ else dnZ))

/-- The seventeen staked pair inputs, in staked order: indices 0-15 nest `k1 ∈ [0, ex]`, `s1 ∈ [+z, -z]`,
    `k2 ∈ [0, ex]`, `s2 ∈ [+z, -z]` (outermost first); index 16 is the generic input, walker 1 at `k = (1,1,2)` with
    spin `+x`, walker 2 at `k = (1,2,2)` with spin `+y`. -/
noncomputable def pairInputs : List ((Mode → ℂ) × (Mode → ℂ)) :=
  ([(0 : Site), ex].flatMap fun k1 => [upZ, dnZ].flatMap fun s1 => [(0 : Site), ex].flatMap fun k2 =>
      [upZ, dnZ].map fun s2 => (pw k1 s1, pw k2 s2))
    ++ [(pw ![1, 1, 2] upX, pw ![1, 2, 2] upY)]

/-- MEET-CROSS (an alternative of MEET-WHEN, not the rule): after a hop on axis `a`, `exp(-i κ A ⊗ A)` on the two
    spins wherever the two walkers' post-hop sites are equal OR differ along axis `a` only. Diagonal in the sites, so
    unitary. On `L = 3`, `±w` along `a` covers both nonzero shifts, so this is "meeting anywhere on the hop's line". -/
noncomputable def meetCross (a : Fin 3) (κ : ℝ) : Matrix PR PR ℂ := fun p q =>
  if p.1.2 = q.1.2 ∧ p.2.2 = q.2.2 ∧ p.1.1.1 = q.1.1.1 ∧ p.2.1.1 = q.2.1.1 then
    (if ∀ b : Fin 3, b ≠ a → p.1.1.1 b = p.2.1.1 b then
      (if p.1.1.2 = q.1.1.2 ∧ p.2.1.2 = q.2.1.2 then (Real.cos κ : ℂ) else 0)
        - I * (Real.sin κ : ℂ) * colour p.1.1.2 q.1.1.2 * colour p.2.1.2 q.2.1.2
     else (if p.1.1.2 = q.1.1.2 ∧ p.2.1.2 = q.2.1.2 then 1 else 0))
  else 0

/-- MEET-SEQ (an alternative of MEET-WHEN): within a hop, walker 1 hops, the meeting, walker 2 hops, the meeting,
    then the reads. -/
noncomputable def pairStepSeq (θ κ : ℝ) (s : Fin 3 × ℕ) : Matrix PR PR ℂ :=
  lift1 (read θ) * lift2 (read θ) * meet κ * lift2 (liftM (hop s.1 s.2)) * meet κ * lift1 (liftM (hop s.1 s.2))

/-- The spin-blind shift (control C-COMMUTE): both spin parts move `+w` along `a`; it commutes with `A`. -/
noncomputable def hopBlind (a : Fin 3) (w : ℕ) : Matrix Mode Mode ℂ := fun p q =>
  if p.1 = shiftBy a (w : ZMod 3) q.1 ∧ p.2 = q.2 then 1 else 0

/-- The pair's beat with the spin-blind shift in place of the hop (C-COMMUTE). -/
noncomputable def pairBeatBlind (θ κ : ℝ) : Matrix PR PR ℂ :=
  (theHops.reverse.map (fun s => lift1 (read θ) * lift2 (read θ) * meet κ *
    lift1 (liftM (hopBlind s.1 s.2)) * lift2 (liftM (hopBlind s.1 s.2)))).prod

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


/-! ## 4b. The negations of G3's plants, proved before the freeze; none depends on any rule's answer -/

/-- P-L1 is false: the read at `π/60` is not the identity on its diagonal (`cos (π/60) ≠ 1`). -/
theorem plant_L1_false : ¬ ∀ p : LR, read (Real.pi / 60) p p = 1 := by
  intro h
  have h1 := h ((fun _ => 0, 0), false)
  simp [read, -Complex.ofReal_cos] at h1
  have hlt : Real.cos (Real.pi / 60) < Real.cos 0 :=
    Real.cos_lt_cos_of_nonneg_of_le_pi le_rfl (by linarith [Real.pi_pos]) (by positivity)
  rw [Real.cos_zero] at hlt
  have h2 : Real.cos (Real.pi / 60) = 1 := by exact_mod_cast h1
  linarith

/-- P-L2 is false: the hop on axis 0 of weight 1 is not the identity (its diagonal entry at the origin is 0). -/
theorem plant_L2_false : hop 0 1 ≠ 1 := by
  intro h
  have h1 := congrFun (congrFun h ((fun _ => 0, 0) : Mode)) ((fun _ => 0, 0) : Mode)
  have hne : ∀ d : ZMod 3, d ≠ 0 → ((fun _ => (0 : ZMod 3)) : Site) ≠ shiftBy 0 d (fun _ => 0) := by
    intro d hd heq
    have := congrFun heq 0
    simp [shiftBy] at this
    exact hd this.symm
  have hz1 : ((1 : ℕ) : ZMod 3) ≠ 0 := by decide
  have hz2 : -((1 : ℕ) : ZMod 3) ≠ 0 := by decide
  simp only [hop, Fintype.sum_bool, if_true, Bool.false_eq_true, if_false] at h1
  rw [if_neg (hne _ hz1), if_neg (hne _ hz2)] at h1
  simp at h1

/-- P-L3 is false: `meet_offsite` with its hypothesis dropped. At `κ = π` the coincident diagonal entry is `-1`. -/
theorem plant_L3_false : ¬ ∀ (κ : ℝ) (p q : PR), meet κ p q = (1 : Matrix PR PR ℂ) p q := by
  intro h
  have h1 := h Real.pi (((fun _ => 0, 0), false), ((fun _ => 0, 0), false))
    (((fun _ => 0, 0), false), ((fun _ => 0, 0), false))
  simp [meet, Real.cos_pi, Real.sin_pi] at h1
  norm_num at h1

/-! ## 4c. G3's mutated forms (mend 2): each negation's own proof, run on the operator with the plant's fault put in,
must fail BY AN ERROR, and `#guard_msgs` checks that error word for word. If a mutation let the proof through, or
it failed with another message, `#guard_msgs` itself reports an error and the file no longer elaborates clean (G1,
G3 red). P-L1: the read made the identity. P-L2: the hop made the identity. P-L3: the meeting made the identity
everywhere (the site condition dropped). The scripts are the scripts of `plant_L1_false`, `plant_L2_false`,
`plant_L3_false` with the operator's name replaced, nothing else. -/

/-- P-L1's fault: the read made the identity at every angle. -/
def readP (_θ : ℝ) : Matrix LR LR ℂ := 1

/-- P-L2's fault: the hop made the identity. -/
def hopP (_a : Fin 3) (_w : ℕ) : Matrix Mode Mode ℂ := 1

/-- P-L3's fault: the meeting made the identity everywhere. -/
def meetP (_κ : ℝ) : Matrix PR PR ℂ := 1

/- Metavariables print as `?_`, so no counter's value enters an expected message. -/
set_option pp.mvars false
set_option linter.deprecated false
set_option linter.unusedSimpArgs false

/--
error: mod_cast has type
  True
but is expected to have type
  Real.cos (Real.pi / 60) = 1
-/
#guard_msgs in
example : ¬ ∀ p : LR, readP (Real.pi / 60) p p = 1 := by
  intro h
  have h1 := h ((fun _ => 0, 0), false)
  simp [readP, -Complex.ofReal_cos] at h1
  have hlt : Real.cos (Real.pi / 60) < Real.cos 0 :=
    Real.cos_lt_cos_of_nonneg_of_le_pi le_rfl (by linarith [Real.pi_pos]) (by positivity)
  rw [Real.cos_zero] at hlt
  have h2 : Real.cos (Real.pi / 60) = 1 := by exact_mod_cast h1
  linarith

/--
error: Tactic `rewrite` failed: Did not find an occurrence of the pattern
  if (fun x => 0) = shiftBy 0 ↑1 fun x => 0 then ?_ else ?_
in the target expression
  True

h : hopP 0 1 = 1
hne : ∀ (d : ZMod 3), d ≠ 0 → (fun x => 0) ≠ shiftBy 0 d fun x => 0
hz1 : ↑1 ≠ 0
hz2 : -↑1 ≠ 0
h1 : True
⊢ False
-/
#guard_msgs in
example : hopP 0 1 ≠ 1 := by
  intro h
  have h1 := congrFun (congrFun h ((fun _ => 0, 0) : Mode)) ((fun _ => 0, 0) : Mode)
  have hne : ∀ d : ZMod 3, d ≠ 0 → ((fun _ => (0 : ZMod 3)) : Site) ≠ shiftBy 0 d (fun _ => 0) := by
    intro d hd heq
    have := congrFun heq 0
    simp [shiftBy] at this
    exact hd this.symm
  have hz1 : ((1 : ℕ) : ZMod 3) ≠ 0 := by decide
  have hz2 : -((1 : ℕ) : ZMod 3) ≠ 0 := by decide
  simp only [hopP, Fintype.sum_bool, if_true, Bool.false_eq_true, if_false] at h1
  rw [if_neg (hne _ hz1), if_neg (hne _ hz2)] at h1
  simp at h1

/--
error: unsolved goals
h : ∀ (κ : ℝ) (p q : PR), meetP κ p q = 1 p q
h1 : True
⊢ False
-/
#guard_msgs in
example : ¬ ∀ (κ : ℝ) (p q : PR), meetP κ p q = (1 : Matrix PR PR ℂ) p q := by
  intro h
  have h1 := h Real.pi (((fun _ => 0, 0), false), ((fun _ => 0, 0), false))
    (((fun _ => 0, 0), false), ((fun _ => 0, 0), false))
  simp [meetP, Real.cos_pi, Real.sin_pi] at h1
  norm_num at h1


/-! ## 5. The owed statements decided after the freeze (stake section 3), each proved as stated. Their helper facts
are stated inside each proof, so the file's theorems are the six of the draft and these. -/

/-- DECIDED, proved as stated (control C-INERT, the kept = fresh leg). With the reader inert (`θ = 0`) kept and fresh
    agree on every state: the read is the identity, so both are the hops' conjugation. -/
theorem box_noread (ρ : Matrix Mode Mode ℂ) : keptR 0 ρ = freshR 0 ρ := by
  have read_zero : read 0 = 1 := by
    ext ⟨⟨x, s⟩, b⟩ ⟨⟨y, t⟩, c⟩
    simp only [read, Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero, mul_zero, zero_mul,
      sub_zero, Matrix.one_apply, Prod.mk.injEq]
    by_cases h1 : x = y <;> by_cases h2 : s = t <;> by_cases h3 : b = c <;> simp [h1, h2, h3]
  have liftM_mul : ∀ M N : Matrix Mode Mode ℂ, liftM (M * N) = liftM M * liftM N := by
    intro M N
    ext ⟨m, b⟩ ⟨m', b'⟩
    simp only [liftM, Matrix.mul_apply, Fintype.sum_prod_type]
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl (fun x _ => ?_)
    cases b <;> cases b' <;> simp [Fintype.sum_bool]
  have liftM_one : liftM (1 : Matrix Mode Mode ℂ) = 1 := by
    ext ⟨m, b⟩ ⟨m', b'⟩
    simp only [liftM, Matrix.one_apply, Prod.mk.injEq]
    by_cases h1 : m = m' <;> by_cases h2 : b = b' <;> simp [h1, h2]
  have liftM_attach : ∀ V : Matrix Mode Mode ℂ, liftM V * attach = attach * V := by
    intro V
    ext ⟨m, b⟩ m'
    rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type]
    cases b <;> simp [liftM, attach, Fintype.sum_bool]
  have traceR_attach : ∀ X : Matrix Mode Mode ℂ, traceR (attach * X * attachᴴ) = X := by
    intro X
    ext m m'
    simp only [traceR, Matrix.mul_apply, Matrix.conjTranspose_apply, Fintype.sum_bool]
    simp [attach]
  have chan_liftM : ∀ V ρ : Matrix Mode Mode ℂ, chan (liftM V) ρ = V * ρ * Vᴴ := by
    intro V ρ
    unfold chan
    rw [liftM_attach, Matrix.conjTranspose_mul, ← traceR_attach (V * ρ * Vᴴ)]
    simp only [Matrix.mul_assoc]
  have liftM_prod : ∀ (l : List (Fin 3 × ℕ)) (f : Fin 3 × ℕ → Matrix Mode Mode ℂ),
      (l.map (fun s => liftM (f s))).prod = liftM ((l.map f).prod) := by
    intro l f
    induction l with
    | nil => simp [liftM_one]
    | cons a l ih => simp [List.prod_cons, ih, liftM_mul]
  have foldl_conj : ∀ (l : List (Fin 3 × ℕ)) (f : Fin 3 × ℕ → Matrix Mode Mode ℂ) (ρ : Matrix Mode Mode ℂ),
      l.foldl (fun σ s => f s * σ * (f s)ᴴ) ρ = (l.reverse.map f).prod * ρ * ((l.reverse.map f).prod)ᴴ := by
    intro l f
    induction l with
    | nil => intro ρ; simp
    | cons a l ih =>
      intro ρ
      simp only [List.foldl_cons]
      rw [ih]
      simp only [List.reverse_cons, List.map_append, List.prod_append, List.map_cons, List.map_nil,
        List.prod_cons, List.prod_nil, mul_one, Matrix.conjTranspose_mul, Matrix.mul_assoc]
  have hs : step 0 = fun s => liftM (hop s.1 s.2) := funext fun s => by simp [step, read_zero]
  unfold keptR freshR loneBeat
  rw [hs]
  simp only [chan_liftM]
  rw [liftM_prod theHops.reverse (fun s => hop s.1 s.2), chan_liftM]
  rw [foldl_conj theHops (fun s => hop s.1 s.2) ρ]

/-- DECIDED, proved as stated (control C-FREE). The pair with no meeting (`κ = 0`) is the lone walker, with its kept
    reader, carried to each: the meeting at `κ = 0` is the identity and every other operator of the step acts on one
    walker with its reader. -/
theorem pair_free_is_lone (θ : ℝ) (ψ1 ψ2 : Mode → ℂ) :
    out θ 0 ψ1 ψ2 = fun p => (loneBeat θ).mulVec (withReader ψ1) p.1 * (loneBeat θ).mulVec (withReader ψ2) p.2 := by
  have meet_zero : meet 0 = 1 := by
    ext ⟨⟨⟨x1, s1⟩, b1⟩, ⟨⟨x2, s2⟩, b2⟩⟩ ⟨⟨⟨y1, t1⟩, c1⟩, ⟨⟨y2, t2⟩, c2⟩⟩
    simp only [meet, Real.cos_zero, Real.sin_zero, Complex.ofReal_one, Complex.ofReal_zero, mul_zero, zero_mul,
      sub_zero, Matrix.one_apply, Prod.mk.injEq]
    by_cases h1 : b1 = c1 <;> by_cases h2 : b2 = c2 <;> by_cases h3 : x1 = y1 <;> by_cases h4 : x2 = y2 <;>
      by_cases h5 : s1 = t1 <;> by_cases h6 : s2 = t2 <;> by_cases h7 : x1 = x2 <;> simp [h1, h2, h3, h4, h5, h6, h7]
  have lift12_apply : ∀ (M N : Matrix LR LR ℂ) (p q : PR), (lift1 M * lift2 N) p q = M p.1 q.1 * N p.2 q.2 := by
    intro M N p q
    have hr : ∀ r : PR, lift1 M p r * lift2 N r q = if r = (q.1, p.2) then M p.1 q.1 * N p.2 q.2 else 0 := by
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
  have lift1_eq : ∀ M : Matrix LR LR ℂ, lift1 M = Matrix.kroneckerMap (· * ·) M 1 := by
    intro M
    ext ⟨u, v⟩ ⟨u', v'⟩
    simp [lift1, Matrix.kroneckerMap_apply, Matrix.one_apply]
  have lift2_eq : ∀ N : Matrix LR LR ℂ, lift2 N = Matrix.kroneckerMap (· * ·) 1 N := by
    intro N
    ext ⟨u, v⟩ ⟨u', v'⟩
    simp [lift2, Matrix.kroneckerMap_apply, Matrix.one_apply]
  have lift_comm : ∀ M N : Matrix LR LR ℂ, lift1 M * lift2 N = lift2 N * lift1 M := by
    intro M N
    rw [lift1_eq, lift2_eq, ← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul,
      Matrix.mul_one, Matrix.one_mul]
  have lift1_mul : ∀ M N : Matrix LR LR ℂ, lift1 (M * N) = lift1 M * lift1 N := by
    intro M N
    rw [lift1_eq, lift1_eq, lift1_eq, ← Matrix.mul_kronecker_mul, Matrix.mul_one]
  have lift2_mul : ∀ M N : Matrix LR LR ℂ, lift2 (M * N) = lift2 M * lift2 N := by
    intro M N
    rw [lift2_eq, lift2_eq, lift2_eq, ← Matrix.mul_kronecker_mul, Matrix.mul_one]
  have lift1_one : lift1 (1 : Matrix LR LR ℂ) = 1 := by
    rw [lift1_eq, Matrix.one_kronecker_one]
  have lift2_one : lift2 (1 : Matrix LR LR ℂ) = 1 := by
    rw [lift2_eq, Matrix.one_kronecker_one]
  have lift_prod : ∀ (l : List (Fin 3 × ℕ)) (f : Fin 3 × ℕ → Matrix LR LR ℂ),
      (l.map (fun s => lift1 (f s) * lift2 (f s))).prod = lift1 (l.map f).prod * lift2 (l.map f).prod := by
    intro l f
    induction l with
    | nil => simp [lift1_one, lift2_one]
    | cons a l ih =>
      simp only [List.map_cons, List.prod_cons, ih, lift1_mul, lift2_mul]
      calc lift1 (f a) * lift2 (f a) * (lift1 (l.map f).prod * lift2 (l.map f).prod)
          = lift1 (f a) * (lift2 (f a) * lift1 (l.map f).prod) * lift2 (l.map f).prod := by
            simp only [Matrix.mul_assoc]
        _ = lift1 (f a) * (lift1 (l.map f).prod * lift2 (f a)) * lift2 (l.map f).prod := by
            rw [lift_comm]
        _ = lift1 (f a) * lift1 (l.map f).prod * (lift2 (f a) * lift2 (l.map f).prod) := by
            simp only [Matrix.mul_assoc]
  have lift_mulVec : ∀ (U V : Matrix LR LR ℂ) (u v : LR → ℂ),
      (lift1 U * lift2 V).mulVec (fun p => u p.1 * v p.2) = fun p => U.mulVec u p.1 * V.mulVec v p.2 := by
    intro U V u v
    funext p
    show ∑ q : PR, (lift1 U * lift2 V) p q * (u q.1 * v q.2) = (∑ a, U p.1 a * u a) * (∑ b, V p.2 b * v b)
    simp_rw [lift12_apply]
    rw [Finset.sum_mul_sum, ← Finset.univ_product_univ, Finset.sum_product]
    refine Finset.sum_congr rfl (fun a _ => Finset.sum_congr rfl (fun b _ => by ring))
  have hs : pairStep θ 0 = fun s => lift1 (step θ s) * lift2 (step θ s) := by
    funext s
    rw [pairStep, meet_zero, Matrix.mul_one, step, lift1_mul, lift2_mul]
    calc lift1 (read θ) * lift2 (read θ) * lift1 (liftM (hop s.1 s.2)) * lift2 (liftM (hop s.1 s.2))
        = lift1 (read θ) * (lift2 (read θ) * lift1 (liftM (hop s.1 s.2))) * lift2 (liftM (hop s.1 s.2)) := by
          simp only [Matrix.mul_assoc]
      _ = lift1 (read θ) * (lift1 (liftM (hop s.1 s.2)) * lift2 (read θ)) * lift2 (liftM (hop s.1 s.2)) := by
          rw [lift_comm]
      _ = _ := by simp only [Matrix.mul_assoc]
  unfold out pairBeat
  rw [hs, lift_prod]
  exact lift_mulVec _ _ _ _

end

end CIRISHolon.Encounter
