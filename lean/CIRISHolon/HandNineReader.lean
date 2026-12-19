/-
CIRISHolon.HandNineReader: HAND-9's reader on the walk's fifteen hops, kept across the beat and turned after every
hop by `π/60` (`conformance/unify/HAND9_STAKE.md`, section 2, "The read"; the order of
`engine/crates/holon-unify/src/kept9.rs`).

THE DEFINITIONS are copied word for word from `CIRISHolon/EncounterDraft.lean` sections 1 and 2 (A9b's ENCOUNTER-1
draft, identical on this branch and on `forward/m4-base` at 44e62ab4): the box `Z_3^3`, the spin, the hop, the
fifteen hops in time order (`OrderBlind.subs`), the read `exp(-i θ (A ⊗ σ_x))` with `A` the spin along colour's axis
`n = (1,1,1)/sqrt 3` on the walker's own reader bit, the step (the hop, then its read), the lone beat with its kept
reader, the reader attached at `false` and traced at the beat's end (`keptR`), and the fresh description (`freshR`).
EncounterDraft is not imported (it holds the stake's owed `sorry`s); the copy is checked against it by text.

PROVED (no sorry, no new axiom):
  * `theHops_beat`     the fifteen hops are the paper's beat (`StraightLine.beat`), axis and size, in time order.
  * `colour_sq`        `A ^ 2 = 1`: the spin along colour's axis squares to one.
  * `read_zero`, `read_add`   the read at angle `0` is the identity, and two reads on one reader are one read of the
                       summed angle: `read θ * read θ' = read (θ + θ')`.
  * `read_branch`      on a spin of eigenvalue `a` of `A`, the read acts on the reader bit alone as
                       `ReadStack.turnBy θ a` (the operator meets the paper's Definition 1.7).
  * `reads_fifteen`    fifteen reads of `π/60` on one reader are the one read of `π/4`.
  * `kept_fifteen`     KEPT, every hop: on one kept reader, fifteen turns of `π/60` leave the branches' records at
                       `record (π/4) (±1)`, overlap `0`: one bit whole at the beat's end.
  * `fresh_fifteen`    FRESH, every hop: a new reader after each hop, fifteen readers each turned `π/60`: the joint
                       records overlap by `cos (π/30) ^ 15`, which is not `0` (it is positive): the bit is not whole.
  The every-hop forms of `ReadStack.kept_three_thirds` and `ReadStack.fresh_three_thirds`.
-/
import Mathlib
import CIRISHolon.OrderBlind
import CIRISHolon.StraightLine
import CIRISHolon.ReadStack

namespace CIRISHolon.HandNineReader

open Matrix Complex
open scoped ComplexOrder

noncomputable section

/-! ## 1. The box, the spin, the hop (copied from `EncounterDraft`, section 1) -/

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

/-! ## 2. One walker with its kept reader (copied from `EncounterDraft`, section 2) -/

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

/-! ## 3. The fifteen hops are the paper's beat -/

/-- **The fifteen hops are the beat** of `StraightLine` (the paper's Definition 1.6), axis and size, in time order. -/
theorem theHops_beat : theHops = StraightLine.beat.map (fun s => (s.axis, s.size)) := by decide

/-! ## 4. The read: `A ^ 2 = 1`, and reads on one reader add their angles -/

/-- **The spin along colour's axis squares to one.** -/
theorem colour_sq : colour * colour = 1 := by
  have h3 : ((Real.sqrt 3)⁻¹ : ℝ) ^ 2 = 1 / 3 := by
    rw [inv_pow, Real.sq_sqrt (by norm_num)]; norm_num
  have hc : ((((Real.sqrt 3)⁻¹ : ℝ) : ℂ)) * (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) = 1 / 3 := by
    rw [← Complex.ofReal_mul, ← sq, h3]; push_cast; ring
  have hS : (pauli 0 + pauli 1 + pauli 2) * (pauli 0 + pauli 1 + pauli 2) = (3 : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
    ext i j
    fin_cases i <;> fin_cases j <;>
      simp [pauli, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;> ring_nf <;> simp [Complex.I_sq] <;> ring
  rw [colour, Matrix.smul_mul, Matrix.mul_smul, smul_smul, hS, smul_smul, hc]
  norm_num

/-- The reader-flipping part of the read: `A ⊗ σ_x`, at one site. -/
def flip : Matrix LR LR ℂ := fun p q =>
  if p.1.1 = q.1.1 then colour p.1.2 q.1.2 * (if p.2 = q.2 then 0 else 1) else 0

theorem one_LR (p q : LR) : (1 : Matrix LR LR ℂ) p q =
    if p.1.1 = q.1.1 then (if p.1.2 = q.1.2 ∧ p.2 = q.2 then 1 else 0) else 0 := by
  rw [Matrix.one_apply]
  obtain ⟨⟨x, s⟩, b⟩ := p
  obtain ⟨⟨y, t⟩, c⟩ := q
  simp only [Prod.mk.injEq]
  by_cases h1 : x = y <;> by_cases h2 : s = t <;> by_cases h3 : b = c <;> simp [h1, h2, h3]

/-- The read is `cos θ` on the identity less `i sin θ` on `A ⊗ σ_x`. -/
theorem read_eq (θ : ℝ) : read θ = (Real.cos θ : ℂ) • (1 : Matrix LR LR ℂ) - (I * Real.sin θ) • flip := by
  ext p q
  simp only [read, flip, Matrix.sub_apply, Matrix.smul_apply, one_LR, smul_eq_mul]
  split_ifs <;> ring

/-- `A ⊗ σ_x` squares to one. -/
theorem flip_sq : flip * flip = 1 := by
  ext ⟨⟨x, s⟩, b⟩ ⟨⟨z, u⟩, d⟩
  rw [Matrix.mul_apply, one_LR]
  simp only [flip]
  rw [Fintype.sum_prod_type, Fintype.sum_prod_type]
  simp only [ite_mul, zero_mul, mul_ite, mul_zero]
  rw [Finset.sum_eq_single x]
  · simp only [if_true]
    by_cases hxz : x = z
    · subst hxz
      simp only [if_true]
      have key : ∀ t : Fin 2, (∑ c : Bool, if c = d then 0 else if b = c then 0 else
          colour s t * 1 * (colour t u * 1)) = colour s t * colour t u * (if b = d then 1 else 0) := by
        intro t
        cases b <;> cases d <;> simp [Fintype.sum_bool]
      simp only [key]
      rw [← Finset.sum_mul]
      have hcc : (∑ t : Fin 2, colour s t * colour t u) = (1 : Matrix (Fin 2) (Fin 2) ℂ) s u := by
        rw [← colour_sq, Matrix.mul_apply]
      rw [hcc, Matrix.one_apply]
      by_cases hsu : s = u <;> by_cases hbd : b = d <;> simp [hsu, hbd]
    · simp [hxz]
  · intro y _ hy
    simp [Ne.symm hy]
  · intro h; exact absurd (Finset.mem_univ x) h

/-- The read at angle `0` is the identity. -/
theorem read_zero : read 0 = 1 := by
  rw [read_eq]; simp

/-- **Two reads on one reader are one read of the summed angle.** -/
theorem read_add (θ θ' : ℝ) : read θ * read θ' = read (θ + θ') := by
  rw [read_eq, read_eq, read_eq, Real.cos_add, Real.sin_add]
  simp only [sub_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, smul_smul,
    flip_sq]
  ext p q
  simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, Complex.ofReal_mul, Complex.ofReal_add,
    Complex.ofReal_sub]
  linear_combination ((Real.sin θ : ℂ) * (Real.sin θ' : ℂ) * (1 : Matrix LR LR ℂ) p q) * Complex.I_sq

/-- `n` reads of angle `θ` on one reader are the one read of angle `n θ`. -/
theorem reads_pow (θ : ℝ) (n : ℕ) : (List.replicate n (read θ)).prod = read (n * θ) := by
  induction n with
  | zero => simp [read_zero]
  | succ n ih =>
    rw [List.replicate_succ, List.prod_cons, ih, read_add]
    push_cast; ring_nf

/-- **Fifteen reads of `π/60` on one reader are the one read of `π/4`.** -/
theorem reads_fifteen : (List.replicate 15 (read (Real.pi / 60))).prod = read (Real.pi / 4) := by
  rw [reads_pow]; push_cast; ring_nf

/-- **On a spin of eigenvalue `a` of `A` the read turns the reader bit alone, by `ReadStack.turnBy θ a`.** For a
    state `f x χ s v b` with `A χ = a χ`, the read leaves `f x χ s (turnBy θ a v) b`. -/
theorem read_branch (θ a : ℝ) (f : Site → ℂ) (χ : Fin 2 → ℂ) (hχ : colour.mulVec χ = (a : ℂ) • χ)
    (v : Fin 2 → ℂ) (p : LR) :
    (read θ).mulVec (fun q => f q.1.1 * χ q.1.2 * v (if q.2 then 1 else 0)) p =
      f p.1.1 * χ p.1.2 * ReadStack.turnBy θ a v (if p.2 then 1 else 0) := by
  obtain ⟨⟨x, s⟩, b⟩ := p
  have hs : (∑ t : Fin 2, colour s t * χ t) = (a : ℂ) * χ s := by
    have := congrFun hχ s
    simpa [Matrix.mulVec, Matrix.dotProduct] using this
  simp only [Matrix.mulVec, Matrix.dotProduct, read]
  rw [Fintype.sum_prod_type, Fintype.sum_prod_type]
  simp only [ite_mul, zero_mul]
  rw [Finset.sum_eq_single x]
  · simp only [if_true]
    have e : ∀ t : Fin 2, (∑ c : Bool,
        ((if s = t ∧ b = c then (Real.cos θ : ℂ) else 0) - I * (Real.sin θ : ℂ) * colour s t *
          (if b = c then 0 else 1)) * (f x * χ t * v (if c then 1 else 0))) =
        f x * ((if s = t then (Real.cos θ : ℂ) else 0) * χ t * v (if b then 1 else 0)
          - I * (Real.sin θ : ℂ) * (colour s t * χ t) * v (if b then 0 else 1)) := by
      intro t
      by_cases hst : s = t <;> cases b <;> simp [Fintype.sum_bool, hst] <;> ring
    simp only [e]
    rw [← Finset.mul_sum, Finset.sum_sub_distrib, ← Finset.sum_mul, ← Finset.sum_mul, ← Finset.mul_sum, hs]
    simp only [ite_mul, zero_mul, Finset.sum_ite_eq, Finset.mem_univ, if_true]
    cases b <;> simp [ReadStack.turnBy] <;> ring
  · intro y _ hy
    simp [Ne.symm hy]
  · intro h; exact absurd (Finset.mem_univ x) h

/-! ## 5. Kept and fresh, every hop -/

open ReadWidth in
/-- `n` further reads of `θ` on a kept reader left at `record φ a` leave it at `record (n θ + φ) a`. -/
theorem kept_iter (θ φ a : ℝ) (ha : a ^ 2 = 1) (n : ℕ) :
    (ReadStack.turnBy θ a)^[n] (record φ a) = record (n * θ + φ) a := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [Function.iterate_succ_apply', ih, ReadStack.turn_step θ _ a ha]
    push_cast; ring_nf

open ReadWidth in
/-- **KEPT, every hop: fifteen turns of `π/60` on one kept reader make one bit whole.** From the reader's start
    (`record 0 a`, the bit `|0>`), fifteen reads leave each branch at `record (π/4) a`, and the branches' records
    overlap by `0`. -/
theorem kept_fifteen :
    (15 : ℝ) * (Real.pi / 60) = Real.pi / 4 ∧
    (∀ a : ℝ, a ^ 2 = 1 → (ReadStack.turnBy (Real.pi / 60) a)^[15] (record 0 a) = record (Real.pi / 4) a) ∧
    overlap ((ReadStack.turnBy (Real.pi / 60) 1)^[15] (record 0 1))
      ((ReadStack.turnBy (Real.pi / 60) (-1))^[15] (record 0 (-1))) = 0 := by
  have e : ((15 : ℕ) : ℝ) * (Real.pi / 60) + 0 = Real.pi / 4 := by push_cast; ring
  have hk : ∀ a : ℝ, a ^ 2 = 1 → (ReadStack.turnBy (Real.pi / 60) a)^[15] (record 0 a) = record (Real.pi / 4) a :=
    fun a ha => by rw [kept_iter _ _ _ ha, e]
  refine ⟨by ring, hk, ?_⟩
  rw [hk 1 (by norm_num), hk (-1) (by norm_num)]
  exact quarter_turn

/-- The overlap of the joint records of `n` readers, one record each. -/
def overlapN {n : ℕ} (u v : Fin n → Fin 2 → ℂ) : ℂ := ∑ i : Fin n → Fin 2, ∏ k, star (u k (i k)) * v k (i k)

/-- **Fresh readers multiply their overlaps**, any number of them. -/
theorem overlapN_eq {n : ℕ} (u v : Fin n → Fin 2 → ℂ) : overlapN u v = ∏ k, ReadWidth.overlap (u k) (v k) := by
  simp only [overlapN, ReadWidth.overlap]
  rw [Finset.prod_univ_sum]
  simp

open ReadWidth in
/-- **FRESH, every hop: fifteen readers each turned `π/60` do not make the bit whole.** A new reader after each of
    the fifteen hops, each left at `record (π/60) (±1)`: the joint records overlap by `cos (π/30) ^ 15`, which is
    positive. -/
theorem fresh_fifteen :
    overlapN (fun _ : Fin 15 => record (Real.pi / 60) 1) (fun _ => record (Real.pi / 60) (-1)) =
      ((Real.cos (Real.pi / 30) ^ 15 : ℝ) : ℂ) ∧
    0 < Real.cos (Real.pi / 30) ^ 15 := by
  refine ⟨?_, ?_⟩
  · rw [overlapN_eq]
    simp only [record_overlap, Finset.prod_const, Finset.card_univ, Fintype.card_fin]
    push_cast; congr 2; ring
  · apply pow_pos
    apply Real.cos_pos_of_mem_Ioo
    constructor <;> linarith [Real.pi_pos]

end

end CIRISHolon.HandNineReader
