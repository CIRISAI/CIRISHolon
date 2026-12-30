/-
CIRISHolon.EncounterOwed: four of the six statements that ENCOUNTER-1's stake still owes
(`conformance/unify/A9B_ENCOUNTER1_STAKE.md`, section 3; `conformance/unify/a9b_encounter/DECIDED.md` and
`DECIDED_2026-12-30.md` beside it). Every statement is on `Encounter.lean`'s definitions, and that file is unchanged.

The object. One walker on the box `Z_3^3` with a spin and a reader bit; one beat of fifteen hops, a read
`exp(-i θ A ⊗ σ_x)` after each. Kept: one reader bit across the beat, traced at its end. Fresh: a new reader bit
after every hop, traced after it. Once a frame: one kept bit, read at `5 θ` after hops 5, 10 and 15. The pair: two
such walkers, each with its own reader bit, and MEET-READ, `exp(-i κ A ⊗ A)` on the two spins where they share a site.

PROVED, the four owed statements.
  `meet_commutes_read`         as stated: the meeting commutes with each walker's read, at every `θ` and `κ`.
  `box_kept_ne_fresh`          as stated: kept and fresh leave different states of the walker, at `θ = π/60`.
  `box_kept_ne_frame`          as stated: kept and once a frame leave different states of the walker, at `θ = π/60`.
  `blind_readers_apart_false`  the statement `blind_readers_apart` is false as the draft has it: it asks for every start,
                               and the two sides are of second and of fourth degree in the start.
  `blind_readers_apart_unit`   the same statement with one added hypothesis, that each walker starts in a unit vector.

PROVED, the structure they rest on.
  `kept_is_one_sign`, `frame_is_one_sign`  the kept reader is the equal mixture of two beats, every read turned one way
                               in the first and the other way in the second; the once-a-frame reader likewise.
  `fresh_is_a_sign_each_hop`   the fresh reader is that equal mixture taken again after every hop.
  `hop_pw`, `colourM_pw`       a hop, and colour's spin, send a plane wave to the plane wave of the same momentum, a
                               two-by-two matrix on its spinor.
  `kept_waveState`, `frame_waveState`, `fresh_waveState`  so all three readers are two-by-two maps on the spinor.
  `fresh_floor`                on a positive state the fresh reader leaves at least `cos ^ 30 θ` of what the hops alone do.
  `kept_entry_le`, `fresh_entry_ge`, `frame_entry_ge`  at `k = (1,0,0)`, spin `+z`, the entry at the origin with spin
                               `+z`, times 27: at most 0.778 kept, at least 0.95 fresh, at least 0.81 once a frame.
  `product_readers_apart`      a product state has product readers, up to the state's weight.
  `blind_readers_weight`       the identity behind the last two owed statements, at every start: the product of the
                               readers' own records is `N₁ N₂` times the joint record.

WHAT IT DOES NOT GIVE.
  The box is `Z_3^3` and the time is one beat. The two lone statements are at the staked angle `π/60` only; the
  structure theorems and `meet_commutes_read` hold at every angle.
  The two lone statements have one witness, the start `k = (1,0,0)`, spin `+z`. Nothing is said of the other 51 staked
  lone starts, and the sizes of the two differences are bounded below at one entry, not computed.
  `pair_meet_not_product` and `pair_readers_see_meeting` are not decided here; the instrument's exact certificate stands
  for them (`conformance/unify/A9B_ENCOUNTER1_RESULTS.md`).
  That MEET-READ is the walk's encounter is not claimed by the stake and not here.

Imported by `CIRISHolon.lean`.
-/
import CIRISHolon.Encounter

namespace CIRISHolon.EncounterOwed

open CIRISHolon.Encounter
open Matrix Complex
open scoped ComplexOrder Kronecker

noncomputable section

/-! ## 0. Two facts on lists of matrices -/

/-- A rectangular matrix that carries each factor carries the product. -/
theorem carry_prod {ι m n : Type*} [Fintype m] [DecidableEq m] [Fintype n] [DecidableEq n]
    (P : Matrix n m ℂ) (f : ι → Matrix m m ℂ) (g : ι → Matrix n n ℂ) (h : ∀ i, P * f i = g i * P) (l : List ι) :
    P * (l.map f).prod = (l.map g).prod * P := by
  induction l with
  | nil => simp
  | cons a l ih =>
    rw [List.map_cons, List.map_cons, List.prod_cons, List.prod_cons, ← Matrix.mul_assoc, h, Matrix.mul_assoc, ih,
      Matrix.mul_assoc]

/-- Conjugations applied in time order are the conjugation by the product, later factors on the left. -/
theorem foldl_conj {ι n : Type*} [Fintype n] [DecidableEq n] (f : ι → Matrix n n ℂ) (l : List ι) :
    ∀ ρ : Matrix n n ℂ,
      l.foldl (fun σ s => f s * σ * (f s)ᴴ) ρ = (l.reverse.map f).prod * ρ * ((l.reverse.map f).prod)ᴴ := by
  induction l with
  | nil => intro ρ; simp
  | cons a l ih =>
    intro ρ
    rw [List.foldl_cons, ih]
    simp only [List.reverse_cons, List.map_append, List.prod_append, List.map_cons, List.map_nil,
      List.prod_cons, List.prod_nil, mul_one, Matrix.conjTranspose_mul, Matrix.mul_assoc]

/-! ## 1. The colour spin on the modes -/

/-- The read's `A` on a walker's mode: colour's spin, the site untouched. -/
def colourM : Matrix Mode Mode ℂ := fun p q => if p.1 = q.1 then colour p.2 q.2 else 0

theorem colourM_eq : colourM = (1 : Matrix Site Site ℂ) ⊗ₖ colour := by
  ext ⟨x, s⟩ ⟨y, t⟩
  simp [colourM, Matrix.kroneckerMap_apply, Matrix.one_apply]

theorem sqrt3_inv_sq : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) = 1 / 3 := by
  rw [← Complex.ofReal_mul, ← mul_inv, Real.mul_self_sqrt (by norm_num)]
  norm_num

/-- `A ^ 2 = 1` on the spin. -/
theorem colour_sq : colour * colour = 1 := by
  have h := sqrt3_inv_sq
  unfold colour
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, h]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [pauli] <;> ring_nf <;> simp <;> norm_num

/-- `A` is Hermitian. -/
theorem colour_herm : colourᴴ = colour := by
  unfold colour
  rw [Matrix.conjTranspose_smul]
  have hs : star (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) = (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) := Complex.conj_ofReal _
  rw [hs]
  congr 1
  · rw [Matrix.conjTranspose_add, Matrix.conjTranspose_add]
    ext i j
    fin_cases i <;> fin_cases j <;> simp [pauli, Matrix.conjTranspose_apply]

theorem colourM_sq : colourM * colourM = 1 := by
  rw [colourM_eq, ← Matrix.mul_kronecker_mul, colour_sq, Matrix.one_mul, Matrix.one_kronecker_one]

theorem colourM_herm : colourMᴴ = colourM := by
  rw [colourM_eq, Matrix.conjTranspose_kronecker, colour_herm, Matrix.conjTranspose_one]

/-! ## 2. The pair, walkers apart from readers (T4) -/

/-- The flip of a reader bit, `σ_x`. -/
def readerFlip : Matrix Bool Bool ℂ := fun b c => if b = c then 0 else 1

/-- An operator `g` on the two walkers' modes times an operator `f` on the two reader bits. -/
def onBoth (g : Matrix (Mode × Mode) (Mode × Mode) ℂ) (f : Matrix (Bool × Bool) (Bool × Bool) ℂ) : Matrix PR PR ℂ :=
  (g ⊗ₖ f).submatrix (Equiv.prodProdProdComm Mode Bool Mode Bool) (Equiv.prodProdProdComm Mode Bool Mode Bool)

theorem onBoth_apply (g : Matrix (Mode × Mode) (Mode × Mode) ℂ) (f : Matrix (Bool × Bool) (Bool × Bool) ℂ)
    (p q : PR) : onBoth g f p q = g (p.1.1, p.2.1) (q.1.1, q.2.1) * f (p.1.2, p.2.2) (q.1.2, q.2.2) := rfl

theorem onBoth_mul (g g' : Matrix (Mode × Mode) (Mode × Mode) ℂ) (f f' : Matrix (Bool × Bool) (Bool × Bool) ℂ) :
    onBoth g f * onBoth g' f' = onBoth (g * g') (f * f') := by
  rw [onBoth, onBoth, onBoth, Matrix.submatrix_mul_equiv, Matrix.mul_kronecker_mul]

theorem onBoth_one : onBoth 1 1 = 1 := by
  rw [onBoth, Matrix.one_kronecker_one, Matrix.submatrix_one_equiv]

/-- Colour's spin on walker 1. -/
def A1 : Matrix (Mode × Mode) (Mode × Mode) ℂ := colourM ⊗ₖ 1
/-- Colour's spin on walker 2. -/
def A2 : Matrix (Mode × Mode) (Mode × Mode) ℂ := 1 ⊗ₖ colourM
/-- The projector on coincident sites. -/
def sameSite : Matrix (Mode × Mode) (Mode × Mode) ℂ := Matrix.diagonal fun p => if p.1.1 = p.2.1 then 1 else 0

/-- The meeting on the two walkers' modes: `1 + D ((cos κ - 1) - i sin κ A₁ A₂)`. -/
def meetW (κ : ℝ) : Matrix (Mode × Mode) (Mode × Mode) ℂ :=
  1 + sameSite * (((Real.cos κ : ℂ) - 1) • 1 - (I * (Real.sin κ : ℂ)) • (A1 * A2))

theorem A1_comm_A2 : A1 * A2 = A2 * A1 := by
  simp [A1, A2, ← Matrix.mul_kronecker_mul]

theorem A1_sq : A1 * A1 = 1 := by simp [A1, ← Matrix.mul_kronecker_mul, colourM_sq]
theorem A2_sq : A2 * A2 = 1 := by simp [A2, ← Matrix.mul_kronecker_mul, colourM_sq]
theorem A1_herm : A1ᴴ = A1 := by rw [A1, Matrix.conjTranspose_kronecker, colourM_herm, Matrix.conjTranspose_one]
theorem A2_herm : A2ᴴ = A2 := by rw [A2, Matrix.conjTranspose_kronecker, colourM_herm, Matrix.conjTranspose_one]

theorem sameSite_comm_A1 : sameSite * A1 = A1 * sameSite := by
  ext ⟨⟨x1, s1⟩, m2⟩ ⟨⟨y1, t1⟩, n2⟩
  rw [sameSite, Matrix.diagonal_mul, Matrix.mul_diagonal]
  simp only [A1, Matrix.kroneckerMap_apply, colourM, Matrix.one_apply]
  by_cases h1 : x1 = y1 <;> by_cases h2 : m2 = n2 <;> simp [h1, h2]

theorem sameSite_comm_A2 : sameSite * A2 = A2 * sameSite := by
  ext ⟨m1, ⟨x2, s2⟩⟩ ⟨n1, ⟨y2, t2⟩⟩
  rw [sameSite, Matrix.diagonal_mul, Matrix.mul_diagonal]
  simp only [A2, Matrix.kroneckerMap_apply, colourM, Matrix.one_apply]
  by_cases h1 : x2 = y2 <;> by_cases h2 : m1 = n1 <;> simp [h1, h2]

theorem meetW_comm_A1 (κ : ℝ) : Commute (meetW κ) A1 := by
  have h1 : Commute sameSite A1 := sameSite_comm_A1
  have h2 : Commute A2 A1 := A1_comm_A2.symm
  exact (Commute.one_left _).add_left (h1.mul_left
    (((Commute.one_left _).smul_left _).sub_left (((Commute.refl A1).mul_left h2).smul_left _)))

theorem meetW_comm_A2 (κ : ℝ) : Commute (meetW κ) A2 := by
  have h1 : Commute sameSite A2 := sameSite_comm_A2
  have h2 : Commute A1 A2 := A1_comm_A2
  exact (Commute.one_left _).add_left (h1.mul_left
    (((Commute.one_left _).smul_left _).sub_left ((h2.mul_left (Commute.refl A2)).smul_left _)))

theorem A1A2_apply (p q : Mode × Mode) : (A1 * A2) p q = colourM p.1 q.1 * colourM p.2 q.2 := by
  rw [A1, A2, ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul, Matrix.kroneckerMap_apply]

/-- The meeting rule is `meetW` on the walkers, the readers untouched. -/
theorem meet_eq (κ : ℝ) : meet κ = onBoth (meetW κ) 1 := by
  ext ⟨⟨⟨x1, s1⟩, b1⟩, ⟨⟨x2, s2⟩, b2⟩⟩ ⟨⟨⟨y1, t1⟩, c1⟩, ⟨⟨y2, t2⟩, c2⟩⟩
  rw [onBoth_apply, meetW, sameSite, Matrix.add_apply, Matrix.diagonal_mul, Matrix.sub_apply, Matrix.smul_apply,
    Matrix.smul_apply, A1A2_apply]
  simp only [meet, colourM, Matrix.one_apply, Prod.mk.injEq, smul_eq_mul]
  by_cases h1 : b1 = c1 <;> by_cases h2 : b2 = c2 <;> by_cases h3 : x1 = y1 <;> by_cases h4 : x2 = y2 <;>
    simp only [h1, h2, h3, h4, and_true, true_and, and_false, false_and, ite_true, ite_false, mul_zero, zero_mul,
      mul_one, sub_zero, add_zero]
  by_cases h7 : y1 = y2 <;> by_cases h5 : s1 = t1 <;> by_cases h6 : s2 = t2 <;> simp [h5, h6, h7] <;> ring

/-- Walker 1's read is `cos θ - i sin θ A₁ X₁`. -/
theorem lift1_read (θ : ℝ) : lift1 (Encounter.read θ)
    = (Real.cos θ : ℂ) • onBoth 1 1 - (I * (Real.sin θ : ℂ)) • onBoth A1 (readerFlip ⊗ₖ 1) := by
  ext ⟨⟨⟨x1, s1⟩, b1⟩, ⟨m2, b2⟩⟩ ⟨⟨⟨y1, t1⟩, c1⟩, ⟨n2, c2⟩⟩
  rw [Matrix.sub_apply, Matrix.smul_apply, Matrix.smul_apply, onBoth_apply, onBoth_apply]
  simp only [lift1, Encounter.read, A1, readerFlip, colourM, Matrix.kroneckerMap_apply, Matrix.one_apply, Prod.mk.injEq,
    smul_eq_mul]
  by_cases h1 : b1 = c1 <;> by_cases h2 : b2 = c2 <;> by_cases h3 : x1 = y1 <;> by_cases h4 : m2 = n2 <;>
    simp [h1, h2, h3, h4]

/-- Walker 2's read is `cos θ - i sin θ A₂ X₂`. -/
theorem lift2_read (θ : ℝ) : lift2 (Encounter.read θ)
    = (Real.cos θ : ℂ) • onBoth 1 1 - (I * (Real.sin θ : ℂ)) • onBoth A2 (1 ⊗ₖ readerFlip) := by
  ext ⟨⟨m1, b1⟩, ⟨⟨x2, s2⟩, b2⟩⟩ ⟨⟨n1, c1⟩, ⟨⟨y2, t2⟩, c2⟩⟩
  rw [Matrix.sub_apply, Matrix.smul_apply, Matrix.smul_apply, onBoth_apply, onBoth_apply]
  simp only [lift2, Encounter.read, A2, readerFlip, colourM, Matrix.kroneckerMap_apply, Matrix.one_apply, Prod.mk.injEq,
    smul_eq_mul]
  by_cases h1 : b1 = c1 <;> by_cases h2 : b2 = c2 <;> by_cases h3 : x2 = y2 <;> by_cases h4 : m1 = n1 <;>
    simp [h1, h2, h3, h4]

/-- An operator on the walkers that commutes with `A₁` commutes with walker 1's read. -/
theorem comm_read1 (θ : ℝ) {g : Matrix (Mode × Mode) (Mode × Mode) ℂ} (h : Commute g A1) :
    Commute (onBoth g 1) (lift1 (Encounter.read θ)) := by
  rw [lift1_read, onBoth_one]
  refine ((Commute.one_right _).smul_right _).sub_right (Commute.smul_right ?_ _)
  show _ * _ = _ * _
  rw [onBoth_mul, onBoth_mul, h.eq, Matrix.one_mul, Matrix.mul_one]

/-- An operator on the walkers that commutes with `A₂` commutes with walker 2's read. -/
theorem comm_read2 (θ : ℝ) {g : Matrix (Mode × Mode) (Mode × Mode) ℂ} (h : Commute g A2) :
    Commute (onBoth g 1) (lift2 (Encounter.read θ)) := by
  rw [lift2_read, onBoth_one]
  refine ((Commute.one_right _).smul_right _).sub_right (Commute.smul_right ?_ _)
  show _ * _ = _ * _
  rw [onBoth_mul, onBoth_mul, h.eq, Matrix.one_mul, Matrix.mul_one]

/-- DECIDED, proved as stated (structural). The meeting commutes with each walker's read: both are functions of the
    colour spins and the sites. -/
theorem meet_commutes_read (θ κ : ℝ) :
    meet κ * lift1 (read θ) = lift1 (read θ) * meet κ ∧ meet κ * lift2 (read θ) = lift2 (read θ) * meet κ := by
  rw [meet_eq]
  exact ⟨comm_read1 θ (meetW_comm_A1 κ), comm_read2 θ (meetW_comm_A2 κ)⟩

/-! ## 3. The kept reader is one sign across the beat; the fresh reader is a sign at every hop (T1) -/

/-- The read with the reader's `σ_x` at `+1` (`ε = true`) or `-1` (`ε = false`): `exp(∓ i θ A)` on the mode. -/
def signRead (θ : ℝ) (ε : Bool) : Matrix Mode Mode ℂ :=
  (Real.cos θ : ℂ) • 1 - ((if ε then (1 : ℂ) else -1) * I * (Real.sin θ : ℂ)) • colourM

/-- The beat with every read turned one way. -/
def signBeat (θ : ℝ) (ε : Bool) : Matrix Mode Mode ℂ := (theHops.reverse.map fun s => signRead θ ε * hop s.1 s.2).prod

/-- The once-a-frame placement with every read turned one way. -/
def signFrame (θ : ℝ) (ε : Bool) : Matrix Mode Mode ℂ :=
  ((List.range 15).reverse.map fun i =>
    if i % 5 = 4 then signRead (5 * θ) ε * hop (theHops.getD i (0, 0)).1 (theHops.getD i (0, 0)).2
    else hop (theHops.getD i (0, 0)).1 (theHops.getD i (0, 0)).2).prod

/-- The row `(1, ±1)` on the reader bit, the `σ_x` eigenvector of sign `ε`, the mode untouched. -/
def readerRow (ε : Bool) : Matrix Mode LR ℂ := fun m p =>
  if m = p.1 then (if p.2 then (if ε then 1 else -1) else 1) else 0

theorem readerRow_mul {n : Type*} (ε : Bool) (M : Matrix LR n ℂ) (m : Mode) (q : n) :
    (readerRow ε * M) m q = (if ε then 1 else -1) * M (m, true) q + M (m, false) q := by
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  simp [readerRow]

theorem mul_readerRow (ε : Bool) (N : Matrix Mode Mode ℂ) (m : Mode) (q : LR) :
    (N * readerRow ε) m q = N m q.1 * (if q.2 then (if ε then 1 else -1) else 1) := by
  rw [Matrix.mul_apply]
  simp [readerRow]

theorem readerRow_read (θ : ℝ) (ε : Bool) : readerRow ε * Encounter.read θ = signRead θ ε * readerRow ε := by
  ext ⟨x, s⟩ ⟨⟨y, t⟩, c⟩
  rw [readerRow_mul, mul_readerRow]
  simp only [Encounter.read, signRead, colourM, Matrix.sub_apply, Matrix.smul_apply, Matrix.one_apply, Prod.mk.injEq,
    smul_eq_mul]
  by_cases h1 : x = y <;> by_cases h2 : s = t <;> cases ε <;> cases c <;> simp [h1, h2] <;> ring

theorem readerRow_liftM (ε : Bool) (M : Matrix Mode Mode ℂ) : readerRow ε * liftM M = M * readerRow ε := by
  ext m ⟨m', c⟩
  rw [readerRow_mul, mul_readerRow]
  cases c <;> simp [Encounter.liftM]

theorem readerRow_attach (ε : Bool) : readerRow ε * attach = 1 := by
  ext m m'
  rw [readerRow_mul]
  simp [attach, Matrix.one_apply]

/-- The trace over the reader in the eigenbasis of `σ_x`. -/
theorem traceR_rows (Y : Matrix LR LR ℂ) :
    traceR Y = (1 / 2 : ℂ) • (readerRow true * Y * (readerRow true)ᴴ + readerRow false * Y * (readerRow false)ᴴ) := by
  have hc : ∀ (ε : Bool) (N : Matrix Mode LR ℂ) (m m' : Mode), (N * (readerRow ε)ᴴ) m m'
      = (if ε then 1 else -1) * N m (m', true) + N m (m', false) := by
    intro ε N m m'
    rw [Matrix.mul_apply, Fintype.sum_prod_type]
    simp only [readerRow, Matrix.conjTranspose_apply, Fintype.sum_bool, Finset.sum_add_distrib]
    cases ε <;> simp
  ext m m'
  rw [Matrix.smul_apply, Matrix.add_apply, hc, hc]
  simp only [readerRow_mul, traceR, Fintype.sum_bool, smul_eq_mul, ite_true, Bool.false_eq_true, ite_false]
  ring

/-- A walker and reader operator that is `V ε` on each reader sign gives the equal mixture of the two. -/
theorem chan_of_signs (U : Matrix LR LR ℂ) (V : Bool → Matrix Mode Mode ℂ)
    (h : ∀ ε, readerRow ε * U = V ε * readerRow ε) (ρ : Matrix Mode Mode ℂ) :
    chan U ρ = (1 / 2 : ℂ) • (V true * ρ * (V true)ᴴ + V false * ρ * (V false)ᴴ) := by
  have h2 : ∀ ε, readerRow ε * (U * attach * ρ * (U * attach)ᴴ) * (readerRow ε)ᴴ = V ε * ρ * (V ε)ᴴ := by
    intro ε
    have h3 : readerRow ε * (U * attach) = V ε := by
      rw [← Matrix.mul_assoc, h, Matrix.mul_assoc, readerRow_attach, Matrix.mul_one]
    calc readerRow ε * (U * attach * ρ * (U * attach)ᴴ) * (readerRow ε)ᴴ
        = readerRow ε * (U * attach) * ρ * (readerRow ε * (U * attach))ᴴ := by
          rw [Matrix.conjTranspose_mul (readerRow ε)]
          simp only [Matrix.mul_assoc]
      _ = _ := by rw [h3]
  rw [chan, traceR_rows, h2, h2]

theorem readerRow_step (θ : ℝ) (ε : Bool) (s : Fin 3 × ℕ) :
    readerRow ε * step θ s = signRead θ ε * hop s.1 s.2 * readerRow ε := by
  rw [step, ← Matrix.mul_assoc, readerRow_read, Matrix.mul_assoc, readerRow_liftM, Matrix.mul_assoc]

/-- **The kept reader is one sign across the beat**: the equal mixture of the two one-sign beats. -/
theorem kept_is_one_sign (θ : ℝ) (ρ : Matrix Mode Mode ℂ) :
    keptR θ ρ
      = (1 / 2 : ℂ) • (signBeat θ true * ρ * (signBeat θ true)ᴴ + signBeat θ false * ρ * (signBeat θ false)ᴴ) :=
  chan_of_signs _ (signBeat θ) (fun ε => carry_prod _ _ _ (readerRow_step θ ε) _) ρ

/-- The once-a-frame reader is one sign across the beat too. -/
theorem frame_is_one_sign (θ : ℝ) (ρ : Matrix Mode Mode ℂ) :
    chan (frameBeat θ) ρ
      = (1 / 2 : ℂ) • (signFrame θ true * ρ * (signFrame θ true)ᴴ + signFrame θ false * ρ * (signFrame θ false)ᴴ) := by
  refine chan_of_signs _ (signFrame θ) (fun ε => carry_prod _ _ _ (fun i => ?_) _) ρ
  rw [stepF]
  split_ifs
  · rw [← Matrix.mul_assoc, readerRow_read, Matrix.mul_assoc, readerRow_liftM, Matrix.mul_assoc]
  · rw [readerRow_liftM]

/-- **The fresh reader is a sign at every hop**: the equal mixture is taken again after each hop. -/
theorem fresh_is_a_sign_each_hop (θ : ℝ) (ρ : Matrix Mode Mode ℂ) :
    freshR θ ρ = theHops.foldl (fun σ s =>
      (1 / 2 : ℂ) • ((signRead θ true * hop s.1 s.2) * σ * (signRead θ true * hop s.1 s.2)ᴴ
                    + (signRead θ false * hop s.1 s.2) * σ * (signRead θ false * hop s.1 s.2)ᴴ)) ρ := by
  exact congrArg (fun F => theHops.foldl F ρ) (funext fun σ => funext fun s =>
    chan_of_signs _ (fun ε => signRead θ ε * hop s.1 s.2) (fun ε => readerRow_step θ ε s) σ)

/-! ## 4. On a plane wave everything is a two-by-two matter (T2) -/

/-- The phase `exp(2πi n/3)` of `n : ZMod 3`, as `pw` writes it. -/
def phase (n : ZMod 3) : ℂ := Complex.exp (2 * (Real.pi : ℂ) * I * ((n.val : ℕ) : ℂ) / 3)

theorem phase_eq (n : ZMod 3) : phase n = ZMod.stdAddChar n := by
  rw [ZMod.stdAddChar_apply, ZMod.toCircle_apply, phase]
  norm_num

theorem phase_add (m n : ZMod 3) : phase (m + n) = phase m * phase n := by
  rw [phase_eq, phase_eq, phase_eq, AddChar.map_add_eq_mul]

theorem phase_zero : phase 0 = 1 := by simp [phase]

/-- What the hop on axis `a`, weight `w`, does to the spinor of a plane wave of box momentum `k`. -/
def hopSpin (a : Fin 3) (w : ℕ) (k : Site) : Matrix (Fin 2) (Fin 2) ℂ :=
  ∑ b : Bool, phase (-(k a * (if b then (w : ZMod 3) else -(w : ZMod 3)))) • spinProj a b

/-- The plane wave of box momentum `k` as a map from spinors to modes: `pw k χ = waveIn k *ᵥ χ`. -/
def waveIn (k : Site) : Matrix Mode (Fin 2) ℂ := fun m t =>
  ((Real.sqrt 27)⁻¹ : ℂ) * phase (∑ a, k a * m.1 a) * (if m.2 = t then 1 else 0)

theorem waveIn_mulVec (k : Site) (χ : Fin 2 → ℂ) : (waveIn k).mulVec χ = pw k χ := by
  funext m
  simp [Matrix.mulVec, dotProduct, waveIn, pw, phase]

theorem hop_waveIn (a : Fin 3) (w : ℕ) (k : Site) : hop a w * waveIn k = waveIn k * hopSpin a w k := by
  have key : ∀ (d : ZMod 3) (P : Matrix (Fin 2) (Fin 2) ℂ) (x : Site) (s t : Fin 2),
      ∑ y : Site, ∑ u : Fin 2, (if x = shiftBy a d y then P s u else 0) * waveIn k (y, u) t
        = ((Real.sqrt 27)⁻¹ : ℂ) * phase (∑ i, k i * x i) * (phase (-(k a * d)) * P s t) := by
    intro d P x s t
    have h1 : ∀ y : Site, x = shiftBy a d y ↔ y = x - Pi.single a d := fun y => by
      rw [shiftBy, eq_sub_iff_add_eq, eq_comm]
    have h2 : ∑ i, k i * (x - Pi.single a d : Site) i = ∑ i, k i * x i + -(k a * d) := by
      have h3 : ∑ i, k i * (Pi.single a d : Site) i = k a * d := by
        rw [Finset.sum_eq_single a] <;> simp +contextual
      simp only [Pi.sub_apply, mul_sub]
      rw [Finset.sum_sub_distrib, h3, sub_eq_add_neg]
    rw [Finset.sum_eq_single (x - Pi.single a d)]
    · rw [Finset.sum_eq_single t]
      · simp only [h1, waveIn, h2, phase_add, ite_true]
        ring
      · intro u _ hu
        simp [waveIn, hu]
      · simp
    · intro y _ hy
      simp [h1, hy]
    · simp
  ext ⟨x, s⟩ t
  rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [hop, Fintype.sum_bool, add_mul, Finset.sum_add_distrib]
  rw [key, key]
  simp [waveIn, hopSpin]
  ring

theorem colourM_waveIn (k : Site) : colourM * waveIn k = waveIn k * colour := by
  ext ⟨x, s⟩ t
  rw [Matrix.mul_apply, Matrix.mul_apply, Fintype.sum_prod_type]
  simp [colourM, waveIn, mul_comm]

/-- A hop sends a plane wave to the plane wave of the same momentum, `hopSpin` on its spinor. -/
theorem hop_pw (a : Fin 3) (w : ℕ) (k : Site) (χ : Fin 2 → ℂ) :
    (hop a w).mulVec (pw k χ) = pw k ((hopSpin a w k).mulVec χ) := by
  rw [← waveIn_mulVec, ← waveIn_mulVec, Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, hop_waveIn]

/-- Colour's spin sends a plane wave to the plane wave of the same momentum, `colour` on its spinor. -/
theorem colourM_pw (k : Site) (χ : Fin 2 → ℂ) : colourM.mulVec (pw k χ) = pw k (colour.mulVec χ) := by
  rw [← waveIn_mulVec, ← waveIn_mulVec, Matrix.mulVec_mulVec, Matrix.mulVec_mulVec, colourM_waveIn]

/-- `signRead` on the spinor. -/
def signReadSpin (θ : ℝ) (ε : Bool) : Matrix (Fin 2) (Fin 2) ℂ :=
  (Real.cos θ : ℂ) • 1 - ((if ε then (1 : ℂ) else -1) * I * (Real.sin θ : ℂ)) • colour

/-- `signBeat` on the spinor of a plane wave of momentum `k`. -/
def signBeatSpin (θ : ℝ) (ε : Bool) (k : Site) : Matrix (Fin 2) (Fin 2) ℂ :=
  (theHops.reverse.map fun s => signReadSpin θ ε * hopSpin s.1 s.2 k).prod

/-- `signFrame` on the spinor of a plane wave of momentum `k`. -/
def signFrameSpin (θ : ℝ) (ε : Bool) (k : Site) : Matrix (Fin 2) (Fin 2) ℂ :=
  ((List.range 15).reverse.map fun i =>
    if i % 5 = 4 then signReadSpin (5 * θ) ε * hopSpin (theHops.getD i (0, 0)).1 (theHops.getD i (0, 0)).2 k
    else hopSpin (theHops.getD i (0, 0)).1 (theHops.getD i (0, 0)).2 k).prod

theorem signRead_waveIn (θ : ℝ) (ε : Bool) (k : Site) :
    signRead θ ε * waveIn k = waveIn k * signReadSpin θ ε := by
  simp only [signRead, signReadSpin, Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul,
    Matrix.one_mul, Matrix.mul_one, colourM_waveIn]

theorem signHop_waveIn (θ : ℝ) (ε : Bool) (k : Site) (s : Fin 3 × ℕ) :
    signRead θ ε * hop s.1 s.2 * waveIn k = waveIn k * (signReadSpin θ ε * hopSpin s.1 s.2 k) := by
  rw [Matrix.mul_assoc, hop_waveIn, ← Matrix.mul_assoc, signRead_waveIn, Matrix.mul_assoc]

theorem signBeat_waveIn (θ : ℝ) (ε : Bool) (k : Site) :
    signBeat θ ε * waveIn k = waveIn k * signBeatSpin θ ε k :=
  (carry_prod _ _ _ (fun s => (signHop_waveIn θ ε k s).symm) _).symm

theorem signFrame_waveIn (θ : ℝ) (ε : Bool) (k : Site) :
    signFrame θ ε * waveIn k = waveIn k * signFrameSpin θ ε k := by
  refine (carry_prod _ _ _ (fun i => ?_) _).symm
  split_ifs
  · exact (signHop_waveIn (5 * θ) ε k _).symm
  · exact (hop_waveIn _ _ k).symm

/-- The state `S` on the spinor, carried by the plane wave of momentum `k`. -/
def waveState (k : Site) (S : Matrix (Fin 2) (Fin 2) ℂ) : Matrix Mode Mode ℂ := waveIn k * S * (waveIn k)ᴴ

theorem pure_pw (k : Site) (χ : Fin 2 → ℂ) : Encounter.pure (pw k χ) = waveState k (vecMulVec χ (star χ)) := by
  rw [waveState, Matrix.mul_vecMulVec, Matrix.vecMulVec_mul, ← Matrix.star_mulVec, waveIn_mulVec]
  rfl

theorem conj_waveState {V : Matrix Mode Mode ℂ} {v : Matrix (Fin 2) (Fin 2) ℂ} {k : Site}
    (h : V * waveIn k = waveIn k * v) (S : Matrix (Fin 2) (Fin 2) ℂ) :
    V * waveState k S * Vᴴ = waveState k (v * S * vᴴ) := by
  calc V * waveState k S * Vᴴ = (V * waveIn k) * S * (V * waveIn k)ᴴ := by
        rw [waveState, Matrix.conjTranspose_mul]; simp only [Matrix.mul_assoc]
    _ = _ := by rw [h, waveState, Matrix.conjTranspose_mul]; simp only [Matrix.mul_assoc]

theorem waveState_mix (k : Site) (c : ℂ) (S T : Matrix (Fin 2) (Fin 2) ℂ) :
    c • (waveState k S + waveState k T) = waveState k (c • (S + T)) := by
  simp only [waveState, Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul]

/-- The kept reader on a plane wave's state is a two-by-two map on the spinor, at the same momentum. -/
theorem kept_waveState (θ : ℝ) (k : Site) (S : Matrix (Fin 2) (Fin 2) ℂ) :
    keptR θ (waveState k S) = waveState k ((1 / 2 : ℂ) •
      (signBeatSpin θ true k * S * (signBeatSpin θ true k)ᴴ + signBeatSpin θ false k * S * (signBeatSpin θ false k)ᴴ)) := by
  rw [kept_is_one_sign, conj_waveState (signBeat_waveIn θ true k), conj_waveState (signBeat_waveIn θ false k),
    waveState_mix]

/-- The once-a-frame reader on a plane wave's state is a two-by-two map on the spinor, at the same momentum. -/
theorem frame_waveState (θ : ℝ) (k : Site) (S : Matrix (Fin 2) (Fin 2) ℂ) :
    chan (frameBeat θ) (waveState k S) = waveState k ((1 / 2 : ℂ) •
      (signFrameSpin θ true k * S * (signFrameSpin θ true k)ᴴ
        + signFrameSpin θ false k * S * (signFrameSpin θ false k)ᴴ)) := by
  rw [frame_is_one_sign, conj_waveState (signFrame_waveIn θ true k), conj_waveState (signFrame_waveIn θ false k),
    waveState_mix]

/-- The fresh reader on a plane wave's state is a two-by-two map on the spinor, at the same momentum. -/
theorem fresh_waveState (θ : ℝ) (k : Site) (S : Matrix (Fin 2) (Fin 2) ℂ) :
    freshR θ (waveState k S) = waveState k (theHops.foldl (fun σ s => (1 / 2 : ℂ) •
      ((signReadSpin θ true * hopSpin s.1 s.2 k) * σ * (signReadSpin θ true * hopSpin s.1 s.2 k)ᴴ
        + (signReadSpin θ false * hopSpin s.1 s.2 k) * σ * (signReadSpin θ false * hopSpin s.1 s.2 k)ᴴ)) S) := by
  rw [fresh_is_a_sign_each_hop]
  generalize theHops = l
  induction l generalizing S with
  | nil => rfl
  | cons s l ih =>
    rw [List.foldl_cons, List.foldl_cons, conj_waveState (signHop_waveIn θ true k s),
      conj_waveState (signHop_waveIn θ false k s), waveState_mix, ih]

/-- The entry of a plane wave's state at the origin is the spinor's entry over the 27 sites. -/
theorem waveState_origin (k : Site) (S : Matrix (Fin 2) (Fin 2) ℂ) (i j : Fin 2) :
    waveState k S (0, i) (0, j) = (1 / 27 : ℂ) * S i j := by
  have hN : ((Real.sqrt 27)⁻¹ : ℂ) * ((Real.sqrt 27)⁻¹ : ℂ) = 1 / 27 := by
    rw [← Complex.ofReal_inv, ← Complex.ofReal_mul, ← mul_inv, Real.mul_self_sqrt (by norm_num)]
    norm_num
  rw [waveState, Matrix.mul_apply, ← hN]
  simp [Matrix.mul_apply, waveIn, phase_zero]
  ring

/-! ## 5. The fresh reader stays above the walk with no read -/

/-- One fresh hop in closed form: `cos² θ` of the hop alone and `sin² θ` of the hop followed by `A`. -/
theorem fresh_hop (θ : ℝ) (h σ : Matrix Mode Mode ℂ) :
    (1 / 2 : ℂ) • ((signRead θ true * h) * σ * (signRead θ true * h)ᴴ
        + (signRead θ false * h) * σ * (signRead θ false * h)ᴴ)
      = ((Real.cos θ ^ 2 : ℝ) : ℂ) • (h * σ * hᴴ)
        + ((Real.sin θ ^ 2 : ℝ) : ℂ) • ((colourM * h) * σ * (colourM * h)ᴴ) := by
  have h1 : ∀ ε, signRead θ ε * h
      = (Real.cos θ : ℂ) • h - ((if ε then (1 : ℂ) else -1) * I * (Real.sin θ : ℂ)) • (colourM * h) := by
    intro ε
    rw [signRead, Matrix.sub_mul, Matrix.smul_mul, Matrix.smul_mul, Matrix.one_mul]
  have hc : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := Complex.conj_ofReal _
  have hs : star (Real.sin θ : ℂ) = (Real.sin θ : ℂ) := Complex.conj_ofReal _
  have hI : star I = -I := Complex.conj_I
  have hI2 : I * I = -1 := Complex.I_mul_I
  rw [h1, h1]
  simp only [Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul,
    Matrix.mul_smul, star_mul', hc, hs, hI, star_one, star_neg, Complex.ofReal_pow, ite_true, Bool.false_eq_true,
    ite_false]
  generalize (Real.sin θ : ℂ) = s
  generalize (Real.cos θ : ℂ) = c
  match_scalars <;> first | ring1 | linear_combination (-s ^ 2) * hI2

/-- The fifteen hops alone. -/
def hopsOnly : Matrix Mode Mode ℂ := (theHops.reverse.map fun s => hop s.1 s.2).prod

/-- **The fresh reader's floor**: for a positive state, what the fresh reader leaves is at least `cos ^ 30 θ` of what
    the hops alone leave. -/
theorem fresh_floor (θ : ℝ) (ρ : Matrix Mode Mode ℂ) (hρ : ρ.PosSemidef) :
    (freshR θ ρ - ((Real.cos θ ^ 30 : ℝ) : ℂ) • (hopsOnly * ρ * hopsOnlyᴴ)).PosSemidef := by
  have key : ∀ (l : List (Fin 3 × ℕ)) (c : ℝ) (σ τ : Matrix Mode Mode ℂ), σ.PosSemidef →
      (σ - (c : ℂ) • τ).PosSemidef →
      (l.foldl (fun σ s => (1 / 2 : ℂ) • ((signRead θ true * hop s.1 s.2) * σ * (signRead θ true * hop s.1 s.2)ᴴ
        + (signRead θ false * hop s.1 s.2) * σ * (signRead θ false * hop s.1 s.2)ᴴ)) σ
        - ((Real.cos θ ^ (2 * l.length) * c : ℝ) : ℂ)
          • l.foldl (fun σ s => hop s.1 s.2 * σ * (hop s.1 s.2)ᴴ) τ).PosSemidef := by
    intro l
    induction l with
    | nil => intro c σ τ _ h; simpa using h
    | cons s l ih =>
      intro c σ τ hσ h
      have hc : (0 : ℂ) ≤ ((Real.cos θ ^ 2 : ℝ) : ℂ) := Complex.zero_le_real.mpr (sq_nonneg _)
      have hs : (0 : ℂ) ≤ ((Real.sin θ ^ 2 : ℝ) : ℂ) := Complex.zero_le_real.mpr (sq_nonneg _)
      have h2 := (hσ.mul_mul_conjTranspose_same (colourM * hop s.1 s.2)).smul hs
      have h3 := ih (Real.cos θ ^ 2 * c) _ (hop s.1 s.2 * τ * (hop s.1 s.2)ᴴ)
        (((hσ.mul_mul_conjTranspose_same (hop s.1 s.2)).smul hc).add h2)
        (by
          have h4 := ((h.mul_mul_conjTranspose_same (hop s.1 s.2)).smul hc).add h2
          convert h4 using 1
          rw [Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul, smul_sub, smul_smul,
            Complex.ofReal_mul]
          abel)
      rw [← fresh_hop] at h3
      rw [List.foldl_cons, List.foldl_cons, List.length_cons]
      convert h3 using 4
      ring
  have h := key theHops 1 ρ ρ hρ (by simpa using Matrix.PosSemidef.zero)
  rw [foldl_conj (fun s : Fin 3 × ℕ => hop s.1 s.2), ← fresh_is_a_sign_each_hop, theHops_length] at h
  simpa [hopsOnly] using h

/-! ## 6. The witness `ex = (1,0,0)`, spin `+z`: the hops, the angles, and the bounds -/

theorem hopSpin_of_zero (a : Fin 3) (w : ℕ) (k : Site) (h : k a = 0) : hopSpin a w k = 1 := by
  simp only [hopSpin, h, zero_mul, neg_zero, phase_zero, one_smul, Fintype.sum_bool, spinProj, ite_true,
    Bool.false_eq_true, ite_false]
  module

theorem phase_one : phase 1 = -1 / 2 + ((Real.sqrt 3 / 2 : ℝ) : ℂ) * I := by
  have h1 : phase 1 = Complex.exp (((Real.pi - Real.pi / 3 : ℝ) : ℂ) * I) := by
    rw [phase]
    congr 1
    have : ((1 : ZMod 3).val : ℂ) = 1 := by norm_num [show (1 : ZMod 3).val = 1 from rfl]
    rw [this]
    push_cast
    ring
  rw [h1, Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin, Real.cos_pi_sub, Real.sin_pi_sub,
    Real.cos_pi_div_three, Real.sin_pi_div_three]
  push_cast
  ring

theorem root3_sq : ((Real.sqrt 3 / 2 : ℝ) : ℂ) ^ 2 = 3 / 4 := by
  rw [← Complex.ofReal_pow, div_pow, Real.sq_sqrt (by norm_num)]
  norm_num

theorem phase_two : phase 2 = -1 / 2 - ((Real.sqrt 3 / 2 : ℝ) : ℂ) * I := by
  have h : phase 2 = phase 1 * phase 1 := by rw [← phase_add]; rfl
  rw [h, phase_one]
  linear_combination ((Real.sqrt 3 / 2 : ℝ) : ℂ) ^ 2 * Complex.I_sq - root3_sq

/-- The hop on axis 0, weight 1, at `ex`: `-1/2 - i (√3/2) σ_x`. -/
theorem hopSpin_ex_1 : hopSpin 0 1 ex = !![-1 / 2, -((Real.sqrt 3 / 2 : ℝ) : ℂ) * I;
    -((Real.sqrt 3 / 2 : ℝ) : ℂ) * I, -1 / 2] := by
  have h1 : -(ex 0 * ((1 : ℕ) : ZMod 3)) = 2 := by simp only [ex, Pi.single_eq_same]; rfl
  have h2 : -(ex 0 * -((1 : ℕ) : ZMod 3)) = 1 := by simp only [ex, Pi.single_eq_same]; rfl
  simp only [hopSpin, Fintype.sum_bool, ite_true, Bool.false_eq_true, ite_false, h1, h2, phase_one, phase_two]
  generalize ((Real.sqrt 3 / 2 : ℝ) : ℂ) = x
  ext i j
  fin_cases i <;> fin_cases j <;> simp [spinProj, pauli] <;> ring

/-- The hop on axis 0, weight 2, at `ex`: `-1/2 + i (√3/2) σ_x`. -/
theorem hopSpin_ex_2 : hopSpin 0 2 ex = !![-1 / 2, -((-(Real.sqrt 3 / 2) : ℝ) : ℂ) * I;
    -((-(Real.sqrt 3 / 2) : ℝ) : ℂ) * I, -1 / 2] := by
  have h1 : -(ex 0 * ((2 : ℕ) : ZMod 3)) = 1 := by simp only [ex, Pi.single_eq_same]; rfl
  have h2 : -(ex 0 * -((2 : ℕ) : ZMod 3)) = 2 := by simp only [ex, Pi.single_eq_same]; rfl
  simp only [hopSpin, Fintype.sum_bool, ite_true, Bool.false_eq_true, ite_false, h1, h2, phase_one, phase_two,
    Complex.ofReal_neg]
  generalize ((Real.sqrt 3 / 2 : ℝ) : ℂ) = x
  ext i j
  fin_cases i <;> fin_cases j <;> simp [spinProj, pauli] <;> ring

/-- Two reads of one sign add their angles. -/
theorem signReadSpin_add (α β : ℝ) (ε : Bool) :
    signReadSpin α ε * signReadSpin β ε = signReadSpin (α + β) ε := by
  simp only [signReadSpin, Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
    Matrix.mul_one, colour_sq, Real.cos_add, Real.sin_add, Complex.ofReal_sub, Complex.ofReal_add, Complex.ofReal_mul]
  generalize (Real.sin α : ℂ) = s
  generalize (Real.cos α : ℂ) = c
  generalize (Real.sin β : ℂ) = s'
  generalize (Real.cos β : ℂ) = c'
  cases ε <;> simp only [ite_true, Bool.false_eq_true, ite_false] <;> match_scalars <;>
    first | ring1 | linear_combination (s * s') * Complex.I_sq

/-- The one-sign beat at `ex`: only the five hops on axis 0 act, and the reads between them add. -/
theorem signBeatSpin_ex (θ : ℝ) (ε : Bool) : signBeatSpin θ ε ex =
    signReadSpin (2 * θ) ε * hopSpin 0 1 ex * signReadSpin (2 * θ) ε * hopSpin 0 1 ex * signReadSpin (4 * θ) ε
      * hopSpin 0 2 ex * signReadSpin (3 * θ) ε * hopSpin 0 1 ex * signReadSpin (4 * θ) ε * hopSpin 0 1 ex := by
  have h1 : ∀ w, hopSpin 1 w ex = 1 := fun w => hopSpin_of_zero 1 w ex rfl
  have h2 : ∀ w, hopSpin 2 w ex = 1 := fun w => hopSpin_of_zero 2 w ex rfl
  have r2 : signReadSpin (2 * θ) ε = signReadSpin θ ε * signReadSpin θ ε := by
    rw [signReadSpin_add]; congr 1; ring
  have r3 : signReadSpin (3 * θ) ε = signReadSpin θ ε * (signReadSpin θ ε * signReadSpin θ ε) := by
    rw [signReadSpin_add, signReadSpin_add]; congr 1; ring
  have r4 : signReadSpin (4 * θ) ε
      = signReadSpin θ ε * (signReadSpin θ ε * (signReadSpin θ ε * signReadSpin θ ε)) := by
    rw [signReadSpin_add, signReadSpin_add, signReadSpin_add]; congr 1; ring
  rw [r2, r3, r4]
  simp only [signBeatSpin, theHops, OrderBlind.subs, List.reverse_cons, List.reverse_nil, List.nil_append,
    List.cons_append, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, h1, h2, Matrix.mul_one,
    Matrix.mul_assoc]

/-- The one-sign once-a-frame beat at `ex`. -/
theorem signFrameSpin_ex (θ : ℝ) (ε : Bool) : signFrameSpin θ ε ex =
    signReadSpin (5 * θ) ε * hopSpin 0 1 ex * hopSpin 0 1 ex * signReadSpin (5 * θ) ε * hopSpin 0 2 ex
      * signReadSpin (5 * θ) ε * hopSpin 0 1 ex * hopSpin 0 1 ex := by
  have h1 : ∀ w, hopSpin 1 w ex = 1 := fun w => hopSpin_of_zero 1 w ex rfl
  have h2 : ∀ w, hopSpin 2 w ex = 1 := fun w => hopSpin_of_zero 2 w ex rfl
  have hl : (List.range 15).reverse = [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0] := by decide
  rw [signFrameSpin, hl]
  simp [theHops, OrderBlind.subs, h1, h2, Matrix.mul_assoc]

/-- The error of a product from the errors of its factors. -/
theorem prod_near {x x0 y y0 δ η : ℝ} (hx : |x - x0| ≤ δ) (hy : |y - y0| ≤ η) (h0 : |y0| ≤ 1) :
    |x * y - x0 * y0| ≤ δ * (1 + η) + |x0| * η := by
  have hy1 : |y| ≤ 1 + η := by
    calc |y| = |y0 + (y - y0)| := by ring_nf
      _ ≤ |y0| + |y - y0| := abs_add_le _ _
      _ ≤ 1 + η := add_le_add h0 hy
  have hδ : 0 ≤ δ := (abs_nonneg _).trans hx
  calc |x * y - x0 * y0| = |(x - x0) * y + x0 * (y - y0)| := by ring_nf
    _ ≤ |(x - x0) * y| + |x0 * (y - y0)| := abs_add_le _ _
    _ = |x - x0| * |y| + |x0| * |y - y0| := by rw [abs_mul, abs_mul]
    _ ≤ δ * (1 + η) + |x0| * η :=
        add_le_add (mul_le_mul hx hy1 (abs_nonneg _) hδ) (mul_le_mul_of_nonneg_left hy (abs_nonneg _))

/-- The spinor `v` is within `η` of `(a + i b, c + i d)`, part by part. -/
def Near (v : Fin 2 → ℂ) (a b c d η : ℝ) : Prop :=
  |(v 0).re - a| ≤ η ∧ |(v 0).im - b| ≤ η ∧ |(v 1).re - c| ≤ η ∧ |(v 1).im - d| ≤ η

theorem near_upZ : Near upZ 1 0 0 0 0 := by simp [Near, upZ]

/-- One hop on axis 0, with its error. -/
theorem Near.hop {v : Fin 2 → ℂ} {a b c d η x x0 a' b' c' d' η' : ℝ} {H : Matrix (Fin 2) (Fin 2) ℂ}
    (h : Near v a b c d η) (hH : H = !![-1 / 2, -(x : ℂ) * I; -(x : ℂ) * I, -1 / 2]) (hx : |x - x0| ≤ 1 / 10 ^ 7)
    (hs : |a| ≤ 1 ∧ |b| ≤ 1 ∧ |c| ≤ 1 ∧ |d| ≤ 1)
    (hr : |-a / 2 + x0 * d - a'| ≤ 1 / 10 ^ 7 ∧ |-b / 2 - x0 * c - b'| ≤ 1 / 10 ^ 7
      ∧ |-c / 2 + x0 * b - c'| ≤ 1 / 10 ^ 7 ∧ |-d / 2 - x0 * a - d'| ≤ 1 / 10 ^ 7)
    (hη : η / 2 + 1 / 10 ^ 7 * (1 + η) + |x0| * η + 1 / 10 ^ 7 ≤ η') :
    Near (H.mulVec v) a' b' c' d' η' := by
  obtain ⟨h1, h2, h3, h4⟩ := h
  obtain ⟨s1, s2, s3, s4⟩ := hs
  obtain ⟨r1, r2, r3, r4⟩ := hr
  have e1 := prod_near hx h1 s1
  have e2 := prod_near hx h2 s2
  have e3 := prod_near hx h3 s3
  have e4 := prod_near hx h4 s4
  have f1 : (H.mulVec v 0).re = -(v 0).re / 2 + x * (v 1).im := by
    simp [hH, Matrix.mulVec, dotProduct, Fin.sum_univ_two]; ring
  have f2 : (H.mulVec v 0).im = -(v 0).im / 2 - x * (v 1).re := by
    simp [hH, Matrix.mulVec, dotProduct, Fin.sum_univ_two]; ring
  have f3 : (H.mulVec v 1).re = -(v 1).re / 2 + x * (v 0).im := by
    simp [hH, Matrix.mulVec, dotProduct, Fin.sum_univ_two]; ring
  have f4 : (H.mulVec v 1).im = -(v 1).im / 2 - x * (v 0).re := by
    simp [hH, Matrix.mulVec, dotProduct, Fin.sum_univ_two]; ring
  rw [Near, f1, f2, f3, f4]
  rw [abs_le] at h1 h2 h3 h4 e1 e2 e3 e4 r1 r2 r3 r4
  refine ⟨abs_le.mpr ⟨?_, ?_⟩, abs_le.mpr ⟨?_, ?_⟩, abs_le.mpr ⟨?_, ?_⟩, abs_le.mpr ⟨?_, ?_⟩⟩ <;> linarith

/-- One read of sign `ε`, with its error. -/
theorem Near.turn {v : Fin 2 → ℂ} {a b c d η φ C0 t0 a' b' c' d' η' : ℝ} {ε : Bool}
    (h : Near v a b c d η) (hC : |Real.cos φ - C0| ≤ 5 / 10 ^ 6)
    (ht : |(if ε then (1 : ℝ) else -1) * ((Real.sqrt 3)⁻¹ * Real.sin φ) - t0| ≤ 5 / 10 ^ 6)
    (hs : |a| ≤ 1 ∧ |b| ≤ 1 ∧ |c| ≤ 1 ∧ |d| ≤ 1)
    (hr : |C0 * a + t0 * (b - c + d) - a'| ≤ 1 / 10 ^ 7 ∧ |C0 * b + t0 * (-a - c - d) - b'| ≤ 1 / 10 ^ 7
      ∧ |C0 * c + t0 * (a + b - d) - c'| ≤ 1 / 10 ^ 7 ∧ |C0 * d + t0 * (b - a + c) - d'| ≤ 1 / 10 ^ 7)
    (hη : (|C0| + 3 * |t0|) * η + 4 * (5 / 10 ^ 6 * (1 + η)) + 1 / 10 ^ 7 ≤ η') :
    Near ((signReadSpin φ ε).mulVec v) a' b' c' d' η' := by
  obtain ⟨h1, h2, h3, h4⟩ := h
  obtain ⟨s1, s2, s3, s4⟩ := hs
  obtain ⟨r1, r2, r3, r4⟩ := hr
  have c1 := prod_near hC h1 s1
  have c2 := prod_near hC h2 s2
  have c3 := prod_near hC h3 s3
  have c4 := prod_near hC h4 s4
  have e1 := prod_near ht h1 s1
  have e2 := prod_near ht h2 s2
  have e3 := prod_near ht h3 s3
  have e4 := prod_near ht h4 s4
  have hF : ∀ (C s u : ℝ), ((C : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ)
        - ((if ε then (1 : ℂ) else -1) * I * (s : ℂ)) • ((u : ℂ) • (pauli 0 + pauli 1 + pauli 2))).mulVec v
      = ![⟨C * (v 0).re + (if ε then (1 : ℝ) else -1) * (u * s) * ((v 0).im - (v 1).re + (v 1).im),
           C * (v 0).im + (if ε then (1 : ℝ) else -1) * (u * s) * (-(v 0).re - (v 1).re - (v 1).im)⟩,
          ⟨C * (v 1).re + (if ε then (1 : ℝ) else -1) * (u * s) * ((v 0).re + (v 0).im - (v 1).im),
           C * (v 1).im + (if ε then (1 : ℝ) else -1) * (u * s) * ((v 0).im - (v 0).re + (v 1).re)⟩] := by
    intro C s u
    ext i
    fin_cases i <;> apply Complex.ext <;> cases ε <;>
      simp [pauli, Matrix.mulVec, dotProduct, Fin.sum_univ_two] <;> ring
  rw [signReadSpin, colour, hF, Near]
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one]
  generalize (if ε then (1 : ℝ) else -1) * ((Real.sqrt 3)⁻¹ * Real.sin φ) = t at *
  rw [abs_le] at r1 r2 r3 r4 c1 c2 c3 c4 e1 e2 e3 e4
  refine ⟨abs_le.mpr ⟨?_, ?_⟩, abs_le.mpr ⟨?_, ?_⟩, abs_le.mpr ⟨?_, ?_⟩, abs_le.mpr ⟨?_, ?_⟩⟩ <;> linarith

/-- The weight on spin `+z`, with its error. -/
theorem Near.normSq_zero {v : Fin 2 → ℂ} {a b c d η z ζ : ℝ} (h : Near v a b c d η) (hs : |a| ≤ 1 ∧ |b| ≤ 1)
    (hz : |a * a + b * b - z| + 2 * (η * (1 + η)) + (|a| + |b|) * η ≤ ζ) : |Complex.normSq (v 0) - z| ≤ ζ := by
  obtain ⟨h1, h2, -, -⟩ := h
  have e1 := prod_near h1 h1 hs.1
  have e2 := prod_near h2 h2 hs.2
  have e3 := le_abs_self (a * a + b * b - z)
  have e4 := neg_abs_le (a * a + b * b - z)
  rw [Complex.normSq_apply]
  rw [abs_le] at e1 e2 ⊢
  constructor <;> linarith

theorem root3 : |Real.sqrt 3 / 2 - 4330127/5000000| ≤ 1 / 10 ^ 7 := by
  have h1 : 2 * (4330127/5000000 - 1 / 10 ^ 7) ≤ Real.sqrt 3 := Real.le_sqrt_of_sq_le (by norm_num)
  have h2 : Real.sqrt 3 ≤ 2 * (4330127/5000000 + 1 / 10 ^ 7) := Real.sqrt_le_iff.mpr (by norm_num)
  rw [abs_le]
  constructor <;> linarith

theorem root3_neg : |-(Real.sqrt 3 / 2) - (-4330127/5000000)| ≤ 1 / 10 ^ 7 := by
  rw [show -(Real.sqrt 3 / 2) - (-4330127/5000000) = -(Real.sqrt 3 / 2 - 4330127/5000000) by ring, abs_neg]
  exact root3

theorem root3_inv : |(Real.sqrt 3)⁻¹ - 5773503 / 10 ^ 7| ≤ 1 / 10 ^ 7 := by
  have h : (Real.sqrt 3)⁻¹ = Real.sqrt 3 / 2 * (2 / 3) := by
    have h3 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
    have h0 : Real.sqrt 3 ≠ 0 := by positivity
    field_simp
    linarith
  have h1 := abs_le.mp root3
  rw [h, abs_le]
  constructor <;> linarith [h1.1, h1.2]

theorem sin1 : |Real.sin (Real.pi / 60) - 3271/62500| ≤ 1 / 10 ^ 7 := by
  have p1 := Real.pi_gt_d6
  have p2 := Real.pi_lt_d6
  generalize hx : Real.pi / 60 = x
  have x1 : 3.141592 / 60 ≤ x := by rw [← hx]; linarith
  have x2 : x ≤ 3.141593 / 60 := by rw [← hx]; linarith
  have x0 : (0 : ℝ) ≤ x := by linarith
  have hb := Real.sin_bound (x := x) (by rw [abs_of_nonneg x0]; linarith)
  rw [abs_of_nonneg x0] at hb
  have q5 : x ^ 5 ≤ (3.141593 / 60) ^ 5 := pow_le_pow_left₀ x0 x2 5
  have q3 : x ^ 3 ≤ (3.141593 / 60) ^ 3 := pow_le_pow_left₀ x0 x2 3
  have l3 : (3.141592 / 60) ^ 3 ≤ x ^ 3 := pow_le_pow_left₀ (by norm_num) x1 3
  rw [abs_le] at hb ⊢
  norm_num at q5 q3 l3 x1 x2 ⊢
  constructor <;> linarith [hb.1, hb.2]

theorem cos1 : |Real.cos (Real.pi / 60) - 1997259/2000000| ≤ 5 / 10 ^ 7 := by
  have h1 := abs_le.mp sin1
  have h0 : 0 ≤ Real.cos (Real.pi / 60) :=
    Real.cos_nonneg_of_mem_Icc ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩
  have h2 := Real.sin_sq_add_cos_sq (Real.pi / 60)
  have u : Real.sin (Real.pi / 60) ^ 2 ≤ (3271/62500 + 1 / 10 ^ 7) ^ 2 :=
    pow_le_pow_left₀ (by linarith [h1.1]) (by linarith [h1.2]) 2
  have l : (3271/62500 - 1 / 10 ^ 7) ^ 2 ≤ Real.sin (Real.pi / 60) ^ 2 :=
    pow_le_pow_left₀ (by norm_num) (by linarith [h1.1]) 2
  have hu : Real.cos (Real.pi / 60) ≤ 1997259/2000000 + 5 / 10 ^ 7 :=
    abs_le_of_sq_le_sq' (by norm_num at l ⊢; linarith) (by norm_num) |>.2
  have hl : 1997259/2000000 - 5 / 10 ^ 7 ≤ Real.cos (Real.pi / 60) :=
    abs_le_of_sq_le_sq' (by norm_num at u ⊢; linarith) h0 |>.2
  rw [abs_le]
  constructor <;> linarith

theorem cos2 : |Real.cos (2 * (Real.pi / 60)) - 9945219/10000000| ≤ 12 / 10 ^ 7 := by
  rw [show 2 * (Real.pi / 60) = Real.pi / 60 + Real.pi / 60 by ring, Real.cos_add]
  have h1 := prod_near cos1 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 sin1 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

theorem sin2 : |Real.sin (2 * (Real.pi / 60)) - 209057/2000000| ≤ 4 / 10 ^ 7 := by
  rw [show 2 * (Real.pi / 60) = Real.pi / 60 + Real.pi / 60 by ring, Real.sin_add]
  have h1 := prod_near sin1 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 cos1 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

theorem cos3 : |Real.cos (3 * (Real.pi / 60)) - 9876883/10000000| ≤ 20 / 10 ^ 7 := by
  rw [show 3 * (Real.pi / 60) = 2 * (Real.pi / 60) + Real.pi / 60 by ring, Real.cos_add]
  have h1 := prod_near cos2 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 sin2 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

theorem sin3 : |Real.sin (3 * (Real.pi / 60)) - 312869/2000000| ≤ 8 / 10 ^ 7 := by
  rw [show 3 * (Real.pi / 60) = 2 * (Real.pi / 60) + Real.pi / 60 by ring, Real.sin_add]
  have h1 := prod_near sin2 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 cos2 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

theorem cos4 : |Real.cos (4 * (Real.pi / 60)) - 2445369/2500000| ≤ 28 / 10 ^ 7 := by
  rw [show 4 * (Real.pi / 60) = 3 * (Real.pi / 60) + Real.pi / 60 by ring, Real.cos_add]
  have h1 := prod_near cos3 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 sin3 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

theorem sin4 : |Real.sin (4 * (Real.pi / 60)) - 2079117/10000000| ≤ 12 / 10 ^ 7 := by
  rw [show 4 * (Real.pi / 60) = 3 * (Real.pi / 60) + Real.pi / 60 by ring, Real.sin_add]
  have h1 := prod_near sin3 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 cos3 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

theorem cos5 : |Real.cos (5 * (Real.pi / 60)) - 4829629/5000000| ≤ 36 / 10 ^ 7 := by
  rw [show 5 * (Real.pi / 60) = 4 * (Real.pi / 60) + Real.pi / 60 by ring, Real.cos_add]
  have h1 := prod_near cos4 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 sin4 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

theorem sin5 : |Real.sin (5 * (Real.pi / 60)) - 258819/1000000| ≤ 18 / 10 ^ 7 := by
  rw [show 5 * (Real.pi / 60) = 4 * (Real.pi / 60) + Real.pi / 60 by ring, Real.sin_add]
  have h1 := prod_near sin4 cos1 (by norm_num [abs_le])
  have h2 := prod_near sin1 cos4 (by norm_num [abs_le])
  rw [abs_le] at h1 h2 ⊢
  norm_num at h1 h2 ⊢
  constructor <;> linarith [h1.1, h1.2, h2.1, h2.2]

/-- The size of a one-sign read's off part, `± sin φ / √3`, from the sine. -/
theorem off_part {φ s0 η t : ℝ} (ε : Bool) (h : |Real.sin φ - s0| ≤ η) (hs : |s0| ≤ 1)
    (ht : |5773503 / 10 ^ 7 * s0 - t| + (1 / 10 ^ 7 * (1 + η) + 5773503 / 10 ^ 7 * η) ≤ 5 / 10 ^ 6) :
    |(if ε then (1 : ℝ) else -1) * ((Real.sqrt 3)⁻¹ * Real.sin φ) - (if ε then (1 : ℝ) else -1) * t|
      ≤ 5 / 10 ^ 6 := by
  have h1 := prod_near root3_inv h hs
  rw [abs_of_pos (show (0 : ℝ) < 5773503 / 10 ^ 7 by norm_num)] at h1
  have h2 : |(if ε then (1 : ℝ) else -1)| = 1 := by cases ε <;> simp
  rw [← mul_sub, abs_mul, h2, one_mul]
  have h3 := abs_sub_le ((Real.sqrt 3)⁻¹ * Real.sin φ) (5773503 / 10 ^ 7 * s0) t
  linarith

/-- The weight on spin `+z` after the beat, for one sign, enclosed. -/
theorem keptSpin_true : |Complex.normSq ((signBeatSpin (Real.pi / 60) true ex).mulVec upZ 0) - 79/100| ≤ 2 / 1000 := by
  rw [signBeatSpin_ex]
  simp only [← Matrix.mulVec_mulVec]
  have n0 := near_upZ
  have n1 := n0.hop hopSpin_ex_1 root3 (a' := (-1/2)) (b' := 0)
    (c' := 0) (d' := (-4330127/5000000)) (η' := 1/2500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n2 := n1.turn (cos4.trans (by norm_num)) (off_part (t := 1200379/10000000) true sin4
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-5930297/10000000)) (b' := 409937/2500000)
    (c' := 439369/10000000) (d' := (-7870817/10000000)) (η' := 207/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n3 := n2.hop hopSpin_ex_1 root3 (a' := (-3851179/10000000)) (b' := (-1200379/10000000))
    (c' := 1200379/10000000) (d' := 2267799/2500000) (η' := 143/5000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n4 := n3.turn (cos3.trans (by norm_num)) (off_part (t := 36127/400000) true sin3
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-3201307/10000000)) (b' := (-882737/5000000))
    (c' := (-22483/2500000)) (d' := 9307343/10000000) (η' := 561/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n5 := n4.hop hopSpin_ex_2 root3_neg (a' := (-3229871/5000000)) (b' := 402427/5000000)
    (c' := 1573911/10000000) (d' := (-1485217/2000000)) (η' := 77/1000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n6 := n5.turn (cos4.trans (by norm_num)) (off_part (t := 1200379/10000000) true sin4
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-7302309/10000000)) (b' := 2265163/10000000)
    (c' := 27377/156250) (d' := (-6202851/10000000)) (η' := 77/625000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n7 := n6.hop hopSpin_ex_1 root3 (a' := (-53771/312500)) (b' := (-2649969/10000000))
    (c' := 1737/16000) (d' := 9425411/10000000) (η' := 1687/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n8 := n7.turn (cos2.trans (by norm_num)) (off_part (t := 120699/2000000) true sin2
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-341967/2500000)) (b' := (-1582973/5000000))
    (c' := 247093/10000000) (d' := 2345803/2500000) (η' := 437/2000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n9 := n8.hop hopSpin_ex_1 root3 (a' := 4405017/5000000) (b' := 171123/1250000)
    (c' := (-358167/1250000)) (d' := (-1753499/5000000)) (η' := 747/2500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n10 := n9.turn (cos2.trans (by norm_num)) (off_part (t := 120699/2000000) true sin2
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := 1761133/2000000) (b' := 1214371/10000000)
    (c' := (-404739/2000000)) (d' := (-1027443/2500000)) (η' := 1857/5000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  exact n10.normSq_zero (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])

/-- The weight on spin `+z` after the beat, for one sign, enclosed. -/
theorem keptSpin_false : |Complex.normSq ((signBeatSpin (Real.pi / 60) false ex).mulVec upZ 0) - 19/25| ≤ 2 / 1000 := by
  rw [signBeatSpin_ex]
  simp only [← Matrix.mulVec_mulVec]
  have n0 := near_upZ
  have n1 := n0.hop hopSpin_ex_1 root3 (a' := (-1/2)) (b' := 0)
    (c' := 0) (d' := (-4330127/5000000)) (η' := 1/2500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n2 := n1.turn (cos4.trans (by norm_num)) (off_part (t := 1200379/10000000) false sin4
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-3851179/10000000)) (b' := (-409937/2500000))
    (c' := (-439369/10000000)) (d' := (-2267799/2500000)) (η' := 207/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n3 := n2.hop hopSpin_ex_1 root3 (a' := (-5930297/10000000)) (b' := 1200379/10000000)
    (c' := (-1200379/10000000)) (d' := 7870817/10000000) (η' := 143/5000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n4 := n3.turn (cos3.trans (by norm_num)) (off_part (t := 36127/400000) false sin3
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-1696247/2500000)) (b' := 39139/312500)
    (c' := (-47533/10000000)) (d' := 226197/312500) (η' := 561/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n5 := n4.hop hopSpin_ex_2 root3_neg (a' := (-2876061/10000000)) (b' := (-667389/10000000))
    (c' := (-212177/2000000)) (d' := (-2373781/2500000)) (η' := 77/1000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n6 := n5.turn (cos4.trans (by norm_num)) (off_part (t := 1200379/10000000) false sin4
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-53771/312500)) (b' := (-1132581/5000000))
    (c' := (-1752129/10000000)) (d' := (-9425411/10000000)) (η' := 77/625000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n7 := n6.hop hopSpin_ex_1 root3 (a' := (-7302309/10000000)) (b' := 2649969/10000000)
    (c' := (-1085623/10000000)) (d' := 6202851/10000000) (η' := 1687/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n8 := n7.turn (cos2.trans (by norm_num)) (off_part (t := 120699/2000000) false sin2
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-3931043/5000000)) (b' := 78237/312500)
    (c' := (-42457/1000000)) (d' := 5633773/10000000) (η' := 437/2000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n9 := n8.hop hopSpin_ex_1 root3 (a' := 4405017/5000000) (b' := (-110513/1250000))
    (c' := 595113/2500000) (d' := 99797/250000) (η' := 747/2500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n10 := n9.turn (cos2.trans (by norm_num)) (off_part (t := 120699/2000000) false sin2
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := 4358939/5000000) (b' := 36987/10000000)
    (c' := 1064997/5000000) (d' := 4411389/10000000) (η' := 1857/5000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  exact n10.normSq_zero (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])

/-- The weight on spin `+z` after the beat, for one sign, enclosed. -/
theorem frameSpin_true : |Complex.normSq ((signFrameSpin (Real.pi / 60) true ex).mulVec upZ 0) - 391/500| ≤ 2 / 1000 := by
  rw [signFrameSpin_ex]
  simp only [← Matrix.mulVec_mulVec]
  have n0 := near_upZ
  have n1 := n0.hop hopSpin_ex_1 root3 (a' := (-1/2)) (b' := 0)
    (c' := 0) (d' := (-4330127/5000000)) (η' := 1/2500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n2 := n1.hop hopSpin_ex_1 root3 (a' := (-1/2)) (b' := 0)
    (c' := 0) (d' := 4330127/5000000) (η' := 9/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n3 := n2.turn (cos5.trans (by norm_num)) (off_part (t := 373573/2500000) true sin5
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-1767767/5000000)) (b' := (-546949/10000000))
    (c' := (-2041241/10000000)) (d' := 9112309/10000000) (η' := 107/5000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n4 := n3.hop hopSpin_ex_2 root3_neg (a' := (-1530931/2500000)) (b' := (-373573/2500000))
    (c' := 373573/2500000) (d' := (-7618017/10000000)) (η' := 37/1250000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n5 := n4.turn (cos5.trans (by norm_num)) (off_part (t := 373573/2500000) true sin5
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-7499999/10000000)) (b' := 386751/10000000)
    (c' := 11547/80000) (d' := (-402711/625000)) (η' := 31/500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n6 := n5.hop hopSpin_ex_1 root3 (a' := (-114383/625000)) (b' := (-11547/80000))
    (c' := (-386751/10000000)) (d' := 4858439/5000000) (η' := 17/200000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n7 := n6.hop hopSpin_ex_1 root3 (a' := 9330127/10000000) (b' := 66039/625000)
    (c' := (-66039/625000)) (d' := (-1636751/5000000)) (η' := 233/2000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n8 := n7.turn (cos5.trans (by norm_num)) (off_part (t := 373573/2500000) true sin5
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := 1767767/2000000) (b' := 136737/5000000)
    (c' := 51031/500000) (d' := (-4556153/10000000)) (η' := 1849/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  exact n8.normSq_zero (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])

/-- The weight on spin `+z` after the beat, for one sign, enclosed. -/
theorem frameSpin_false : |Complex.normSq ((signFrameSpin (Real.pi / 60) false ex).mulVec upZ 0) - 211/250| ≤ 2 / 1000 := by
  rw [signFrameSpin_ex]
  simp only [← Matrix.mulVec_mulVec]
  have n0 := near_upZ
  have n1 := n0.hop hopSpin_ex_1 root3 (a' := (-1/2)) (b' := 0)
    (c' := 0) (d' := (-4330127/5000000)) (η' := 1/2500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n2 := n1.hop hopSpin_ex_1 root3 (a' := (-1/2)) (b' := 0)
    (c' := 0) (d' := 4330127/5000000) (η' := 9/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n3 := n2.turn (cos5.trans (by norm_num)) (off_part (t := 373573/2500000) false sin5
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-1530931/2500000)) (b' := 546949/10000000)
    (c' := 2041241/10000000) (d' := 7618017/10000000) (η' := 107/5000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n4 := n3.hop hopSpin_ex_2 root3_neg (a' := (-1767767/5000000)) (b' := 373573/2500000)
    (c' := (-373573/2500000)) (d' := (-9112309/10000000)) (η' := 37/1250000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n5 := n4.turn (cos5.trans (by norm_num)) (off_part (t := 373573/2500000) false sin5
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := (-1/4)) (b' := (-669873/10000000))
    (c' := (-2499999/10000000)) (d' := (-4665063/5000000)) (η' := 31/500000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n6 := n5.hop hopSpin_ex_1 root3 (a' := (-3415063/5000000)) (b' := 2499999/10000000)
    (c' := 41867/625000) (d' := 3415063/5000000) (η' := 17/200000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n7 := n6.hop hopSpin_ex_1 root3 (a' := 4665063/5000000) (b' := (-915063/5000000))
    (c' := 1830127/10000000) (d' := 1/4) (η' := 233/2000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  have n8 := n7.turn (cos5.trans (by norm_num)) (off_part (t := 373573/2500000) false sin5
      (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])) (a' := 1837117/2000000) (b' := 10939/400000)
    (c' := 1020621/10000000) (d' := 238063/625000) (η' := 1849/10000000)
    (by norm_num [abs_le]) (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])
  exact n8.normSq_zero (by norm_num [abs_le]) (by norm_num [abs_of_pos, abs_of_neg])

/-! ## 7. The two lone statements (T3) -/

theorem weight_at (M : Matrix (Fin 2) (Fin 2) ℂ) (χ : Fin 2 → ℂ) (i : Fin 2) :
    (M * vecMulVec χ (star χ) * Mᴴ) i i = ((Complex.normSq (M.mulVec χ i) : ℝ) : ℂ) := by
  rw [Matrix.mul_vecMulVec, Matrix.vecMulVec_mul, ← Matrix.star_mulVec, Matrix.vecMulVec_apply, Pi.star_apply]
  exact Complex.mul_conj _

theorem loneStart_ex : loneStart ex 0 = waveState ex (vecMulVec upZ (star upZ)) := by
  simp only [loneStart, ite_true, pure_pw]

theorem ex_ne_zero : ex ≠ 0 := fun h => by
  have h1 := congrFun h 0
  simp [ex] at h1

/-- The kept reader's entry at the origin, spin `+z`, times 27, is at most `0.778` (its floating value: 0.775086). -/
theorem kept_entry_le : (keptR (Real.pi / 60) (loneStart ex 0) (0, 0) (0, 0)).re ≤ 778 / 1000 / 27 := by
  rw [loneStart_ex, kept_waveState, waveState_origin, Matrix.smul_apply, Matrix.add_apply, weight_at, weight_at,
    smul_eq_mul]
  have h1 := (abs_le.mp keptSpin_true).2
  have h2 := (abs_le.mp keptSpin_false).2
  have h3 : ∀ x y : ℝ, ((1 / 27 : ℂ) * ((1 / 2 : ℂ) * ((x : ℂ) + (y : ℂ)))) = ((1 / 27 * (1 / 2 * (x + y)) : ℝ) : ℂ) := by
    intro x y; push_cast; ring
  rw [h3, Complex.ofReal_re]
  linarith

/-- The once-a-frame reader's entry there, times 27, is at least `0.81` (its floating value: 0.813248). -/
theorem frame_entry_ge :
    810 / 1000 / 27 ≤ (chan (frameBeat (Real.pi / 60)) (loneStart ex 0) (0, 0) (0, 0)).re := by
  rw [loneStart_ex, frame_waveState, waveState_origin, Matrix.smul_apply, Matrix.add_apply, weight_at, weight_at,
    smul_eq_mul]
  have h1 := (abs_le.mp frameSpin_true).1
  have h2 := (abs_le.mp frameSpin_false).1
  have h3 : ∀ x y : ℝ, ((1 / 27 : ℂ) * ((1 / 2 : ℂ) * ((x : ℂ) + (y : ℂ)))) = ((1 / 27 * (1 / 2 * (x + y)) : ℝ) : ℂ) := by
    intro x y; push_cast; ring
  rw [h3, Complex.ofReal_re]
  linarith

/-- With no read the fifteen hops send the plane wave at `ex` to itself. -/
theorem hopsOnly_ex : hopsOnly * waveIn ex = waveIn ex * (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  have h1 : ∀ w, hopSpin 1 w ex = 1 := fun w => hopSpin_of_zero 1 w ex rfl
  have h2 : ∀ w, hopSpin 2 w ex = 1 := fun w => hopSpin_of_zero 2 w ex rfl
  have h3 : hopSpin 0 1 ex * hopSpin 0 1 ex = hopSpin 0 2 ex := by
    rw [hopSpin_ex_1, hopSpin_ex_2]
    have h := root3_sq
    have hI := Complex.I_sq
    rw [Complex.ofReal_neg]
    generalize ((Real.sqrt 3 / 2 : ℝ) : ℂ) = x at *
    ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two] <;>
      first | ring1 | linear_combination x ^ 2 * hI - h
  have h4 : hopSpin 0 1 ex * hopSpin 0 2 ex = 1 := by
    rw [hopSpin_ex_1, hopSpin_ex_2]
    have h := root3_sq
    have hI := Complex.I_sq
    rw [Complex.ofReal_neg]
    generalize ((Real.sqrt 3 / 2 : ℝ) : ℂ) = x at *
    ext i j
    fin_cases i <;> fin_cases j <;> simp [Matrix.mul_apply, Fin.sum_univ_two] <;>
      first | ring1 | linear_combination -x ^ 2 * hI + h
  have h5 : (theHops.reverse.map fun s => hopSpin s.1 s.2 ex).prod = 1 := by
    simp only [theHops, OrderBlind.subs, List.reverse_cons, List.reverse_nil, List.nil_append,
      List.cons_append, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, h1, h2, Matrix.mul_one,
      Matrix.one_mul]
    rw [← Matrix.mul_assoc (hopSpin 0 2 ex), mul_eq_one_comm.mp h4, Matrix.one_mul, h3, h4]
  rw [← h5]
  exact (carry_prod _ _ _ (fun s : Fin 3 × ℕ => (hop_waveIn s.1 s.2 ex).symm) _).symm

/-- The fresh reader's entry there, times 27, is at least `0.95` (its floating value: 0.971048). -/
theorem fresh_entry_ge : 950 / 1000 / 27 ≤ (freshR (Real.pi / 60) (loneStart ex 0) (0, 0) (0, 0)).re := by
  have hρ : (loneStart ex 0).PosSemidef := by
    show (vecMulVec _ (star _)).PosSemidef
    exact Matrix.posSemidef_vecMulVec_self_star _
  have h := (fresh_floor (Real.pi / 60) (loneStart ex 0) hρ).diag_nonneg (i := ((0, 0) : Mode))
  rw [Matrix.sub_apply, Matrix.smul_apply, loneStart_ex, conj_waveState hopsOnly_ex, waveState_origin,
    weight_at, ← loneStart_ex] at h
  have h1 := (Complex.le_def.mp h).1
  have h2 : Complex.normSq ((1 : Matrix (Fin 2) (Fin 2) ℂ).mulVec upZ 0) = 1 := by simp [upZ]
  have h3 : ((Real.cos (Real.pi / 60) ^ 30 : ℝ) : ℂ) • ((1 / 27 : ℂ) * ((1 : ℝ) : ℂ))
      = ((Real.cos (Real.pi / 60) ^ 30 / 27 : ℝ) : ℂ) := by
    rw [smul_eq_mul]; push_cast; ring
  rw [h2, h3, Complex.sub_re, Complex.ofReal_re, Complex.zero_re] at h1
  have h4 := (abs_le.mp cos1).1
  have h5 : (9986 / 10000 : ℝ) ≤ Real.cos (Real.pi / 60) := by linarith
  have h6 : (9986 / 10000 : ℝ) ^ 30 ≤ Real.cos (Real.pi / 60) ^ 30 := pow_le_pow_left₀ (by norm_num) h5 30
  have h7 : (950 / 1000 : ℝ) ≤ (9986 / 10000 : ℝ) ^ 30 := by norm_num
  linarith

/-- DECIDED, proved as stated (rule LONE-BEAT, F). At a staked lone start with `k ≠ 0` the kept reader leaves R
    different from a fresh reader after every hop. The witness is `k = ex`, spin `+z`. -/
theorem box_kept_ne_fresh :
    ∃ k : Site, ∃ s : Fin 2, k ≠ 0 ∧ keptR (Real.pi / 60) (loneStart k s) ≠ freshR (Real.pi / 60) (loneStart k s) := by
  refine ⟨ex, 0, ex_ne_zero, fun h => ?_⟩
  have h1 := kept_entry_le
  have h2 := fresh_entry_ge
  rw [h] at h1
  linarith

/-- DECIDED, proved as stated (rule LONE-BEAT, K). At a staked lone start with `k ≠ 0` the read once a frame (P-K4's
    placement) leaves R different from the read after every hop. The witness is `k = ex`, spin `+z`. -/
theorem box_kept_ne_frame :
    ∃ k : Site, ∃ s : Fin 2, k ≠ 0 ∧
      keptR (Real.pi / 60) (loneStart k s) ≠ chan (frameBeat (Real.pi / 60)) (loneStart k s) := by
  refine ⟨ex, 0, ex_ne_zero, fun h => ?_⟩
  have h1 := kept_entry_le
  have h2 := frame_entry_ge
  rw [h] at h1
  linarith

/-! ## 8. A product has product readers (T6) -/

/-- The total weight of a pair's state. -/
def weight (Φ : PR → ℂ) : ℝ := ∑ p, Complex.normSq (Φ p)

/-- **A product has product readers**, up to its weight: `readersApart` is of fourth degree in the state and
    `readersOf` of second. -/
theorem product_readers_apart (Φ : PR → ℂ) (h : IsProduct Φ) :
    readersApart Φ = ((weight Φ : ℝ) : ℂ) • readersOf Φ := by
  obtain ⟨u, v, huv⟩ := h
  have h1 : ∀ b c, readersOf Φ b c
      = (∑ m : Mode, u (m, b.1) * star (u (m, c.1))) * ∑ m : Mode, v (m, b.2) * star (v (m, c.2)) := by
    intro b c
    rw [readersOf, Finset.sum_mul_sum]
    refine Finset.sum_congr rfl fun m1 _ => Finset.sum_congr rfl fun m2 _ => ?_
    rw [huv, huv, star_mul']
    ring
  have h2 : ((weight Φ : ℝ) : ℂ) = (∑ b : Bool, ∑ m : Mode, u (m, b) * star (u (m, b)))
      * ∑ b : Bool, ∑ m : Mode, v (m, b) * star (v (m, b)) := by
    have h3 : ∀ w : LR → ℂ, ∑ b : Bool, ∑ m : Mode, w (m, b) * star (w (m, b)) = ∑ p : LR, w p * star (w p) := by
      intro w
      rw [Finset.sum_comm]
      exact (Fintype.sum_prod_type fun p : LR => w p * star (w p)).symm
    rw [h3, h3, Finset.sum_mul_sum, weight, Complex.ofReal_sum, Fintype.sum_prod_type]
    refine Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun q _ => ?_
    rw [← Complex.mul_conj, huv]
    simp only [map_mul, starRingEnd_apply]
    ring
  ext b c
  rw [Matrix.smul_apply, readersApart, reader1, reader2, h2, h1]
  simp only [h1, Fintype.sum_bool, smul_eq_mul]
  ring

/-! ## 9. The spin-blind beat (T5) -/

/-- The pair's state as a matrix, walkers by readers. -/
def byReaders (Φ : PR → ℂ) : Matrix (Mode × Mode) (Bool × Bool) ℂ := fun m b => Φ ((m.1, b.1), (m.2, b.2))

theorem readersOf_eq (Φ : PR → ℂ) : readersOf Φ = ((byReaders Φ)ᴴ * byReaders Φ)ᵀ := by
  ext b c
  rw [Matrix.transpose_apply, Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [readersOf, byReaders, Matrix.conjTranspose_apply, mul_comm]

theorem byReaders_walkers (g : Matrix (Mode × Mode) (Mode × Mode) ℂ) (Φ : PR → ℂ) :
    byReaders ((onBoth g 1).mulVec Φ) = g * byReaders Φ := by
  ext ⟨m1, m2⟩ ⟨b1, b2⟩
  rw [Matrix.mul_apply, Fintype.sum_prod_type]
  simp only [byReaders, Matrix.mulVec, dotProduct, onBoth_apply, Matrix.one_apply, Prod.mk.injEq]
  rw [Fintype.sum_prod_type, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun x _ => ?_
  simp only [Fintype.sum_prod_type]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun y _ => ?_
  cases b1 <;> cases b2 <;> simp

/-- A unitary on the walkers leaves the readers' record as it was. -/
theorem readersOf_walkers {g : Matrix (Mode × Mode) (Mode × Mode) ℂ} (hg : gᴴ * g = 1) (Φ : PR → ℂ) :
    readersOf ((onBoth g 1).mulVec Φ) = readersOf Φ := by
  rw [readersOf_eq, readersOf_eq, byReaders_walkers, Matrix.conjTranspose_mul, Matrix.mul_assoc,
    ← Matrix.mul_assoc gᴴ, hg, Matrix.one_mul]

theorem weight_unitary {U : Matrix PR PR ℂ} (hU : Uᴴ * U = 1) (Φ : PR → ℂ) : weight (U.mulVec Φ) = weight Φ := by
  have h : ∀ Ψ : PR → ℂ, ((weight Ψ : ℝ) : ℂ) = star Ψ ⬝ᵥ Ψ := by
    intro Ψ
    rw [weight, Complex.ofReal_sum, dotProduct]
    exact Finset.sum_congr rfl fun p _ => Complex.normSq_eq_conj_mul_self
  apply Complex.ofReal_injective
  rw [h, h, Matrix.star_mulVec, ← Matrix.dotProduct_mulVec, Matrix.mulVec_mulVec, hU, Matrix.one_mulVec]

/-- The meeting is unitary. -/
theorem meetW_unitary (κ : ℝ) : (meetW κ)ᴴ * meetW κ = 1 := by
  have hD : sameSite * sameSite = sameSite := by
    rw [sameSite, Matrix.diagonal_mul_diagonal]
    congr 1
    funext p
    split_ifs <;> simp
  have hDh : sameSiteᴴ = sameSite := by
    rw [sameSite, Matrix.diagonal_conjTranspose]
    congr 1
    funext p
    rw [Pi.star_apply]
    split_ifs <;> simp
  have hBh : (A1 * A2)ᴴ = A1 * A2 := by
    rw [Matrix.conjTranspose_mul, A1_herm, A2_herm, A1_comm_A2]
  have hB : A1 * A2 * (A1 * A2) = 1 := by
    rw [Matrix.mul_assoc, ← Matrix.mul_assoc A2, ← A1_comm_A2, Matrix.mul_assoc A1, A2_sq, Matrix.mul_one, A1_sq]
  have hDB : A1 * A2 * sameSite = sameSite * (A1 * A2) := by
    rw [Matrix.mul_assoc, ← sameSite_comm_A2, ← Matrix.mul_assoc, ← sameSite_comm_A1, Matrix.mul_assoc]
  have hc : star (Real.cos κ : ℂ) = (Real.cos κ : ℂ) := Complex.conj_ofReal _
  have hs : star (Real.sin κ : ℂ) = (Real.sin κ : ℂ) := Complex.conj_ofReal _
  have hI : star I = -I := Complex.conj_I
  have hcs : (Real.cos κ : ℂ) ^ 2 + (Real.sin κ : ℂ) ^ 2 = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq κ
  have h1 : meetW κ = 1 + (((Real.cos κ : ℂ) - 1) • sameSite - (I * (Real.sin κ : ℂ)) • (sameSite * (A1 * A2))) := by
    rw [meetW, Matrix.mul_sub, Matrix.mul_smul, Matrix.mul_smul, Matrix.mul_one]
  have e1 : sameSite * (sameSite * (A1 * A2)) = sameSite * (A1 * A2) := by rw [← Matrix.mul_assoc, hD]
  have e2 : sameSite * (A1 * A2) * sameSite = sameSite * (A1 * A2) := by rw [Matrix.mul_assoc, hDB, e1]
  have e3 : sameSite * (A1 * A2) * (sameSite * (A1 * A2)) = sameSite := by
    rw [← Matrix.mul_assoc, e2, Matrix.mul_assoc, hB, Matrix.mul_one]
  have hEh : (sameSite * (A1 * A2))ᴴ = sameSite * (A1 * A2) := by
    rw [Matrix.conjTranspose_mul, hBh, hDh, hDB]
  rw [h1]
  simp only [Matrix.conjTranspose_add, Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_one,
    hDh, hEh, star_sub, star_mul', star_one, hc, hs, hI, Matrix.add_mul, Matrix.mul_add, Matrix.sub_mul,
    Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, hD, e1, e2, e3]
  generalize sameSite * (A1 * A2) = E
  generalize (Real.sin κ : ℂ) = s at *
  generalize (Real.cos κ : ℂ) = c at *
  match_scalars <;> first | ring1 | linear_combination hcs - s ^ 2 * Complex.I_sq

/-- The spin-blind shift acts on the site alone. -/
def shiftM (a : Fin 3) (w : ℕ) : Matrix Site Site ℂ := fun x y => if x = shiftBy a (w : ZMod 3) y then 1 else 0

theorem hopBlind_eq (a : Fin 3) (w : ℕ) : hopBlind a w = shiftM a w ⊗ₖ 1 := by
  ext ⟨x, s⟩ ⟨y, t⟩
  by_cases h1 : x = shiftBy a (w : ZMod 3) y <;> by_cases h2 : s = t <;>
    simp [hopBlind, shiftM, Matrix.kroneckerMap_apply, h1, h2]

theorem hopBlind_comm_colourM (a : Fin 3) (w : ℕ) : hopBlind a w * colourM = colourM * hopBlind a w := by
  rw [hopBlind_eq, colourM_eq, ← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul, Matrix.mul_one,
    Matrix.one_mul, Matrix.mul_one, Matrix.one_mul]

theorem hopBlind_unitary (a : Fin 3) (w : ℕ) : (hopBlind a w)ᴴ * hopBlind a w = 1 := by
  have h : (shiftM a w)ᴴ * shiftM a w = 1 := by
    ext x y
    rw [Matrix.mul_apply, Finset.sum_eq_single (shiftBy a (w : ZMod 3) y)]
    · have h1 : shiftBy a (w : ZMod 3) y = shiftBy a (w : ZMod 3) x ↔ x = y := by
        simp [shiftBy, eq_comm]
      simp [shiftM, Matrix.conjTranspose_apply, h1, Matrix.one_apply]
    · intro z _ hz
      simp [shiftM, hz]
    · simp
  rw [hopBlind_eq, Matrix.conjTranspose_kronecker, ← Matrix.mul_kronecker_mul, h, Matrix.conjTranspose_one,
    Matrix.mul_one, Matrix.one_kronecker_one]

/-- One blind hop of the pair with its meeting, on the walkers alone. -/
def blindW (κ : ℝ) (s : Fin 3 × ℕ) : Matrix (Mode × Mode) (Mode × Mode) ℂ :=
  meetW κ * (hopBlind s.1 s.2 ⊗ₖ hopBlind s.1 s.2)

theorem blindW_unitary (κ : ℝ) (s : Fin 3 × ℕ) : (blindW κ s)ᴴ * blindW κ s = 1 := by
  rw [blindW, Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc (meetW κ)ᴴ, meetW_unitary,
    Matrix.one_mul, Matrix.conjTranspose_kronecker, ← Matrix.mul_kronecker_mul, hopBlind_unitary,
    Matrix.one_kronecker_one]

theorem blindW_comm_A1 (κ : ℝ) (s : Fin 3 × ℕ) : Commute (blindW κ s) A1 := by
  refine (meetW_comm_A1 κ).mul_left ?_
  show _ * _ = _ * _
  rw [A1, ← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul, hopBlind_comm_colourM, Matrix.mul_one,
    Matrix.one_mul]

theorem blindW_comm_A2 (κ : ℝ) (s : Fin 3 × ℕ) : Commute (blindW κ s) A2 := by
  refine (meetW_comm_A2 κ).mul_left ?_
  show _ * _ = _ * _
  rw [A2, ← Matrix.mul_kronecker_mul, ← Matrix.mul_kronecker_mul, hopBlind_comm_colourM, Matrix.mul_one,
    Matrix.one_mul]

theorem lift1_liftM (M : Matrix Mode Mode ℂ) : lift1 (Encounter.liftM M) = onBoth (M ⊗ₖ 1) 1 := by
  ext ⟨⟨m1, b1⟩, ⟨m2, b2⟩⟩ ⟨⟨n1, c1⟩, ⟨n2, c2⟩⟩
  rw [onBoth_apply]
  simp only [lift1, Encounter.liftM, Matrix.kroneckerMap_apply, Matrix.one_apply, Prod.mk.injEq]
  by_cases h1 : b1 = c1 <;> by_cases h2 : b2 = c2 <;> by_cases h3 : m2 = n2 <;> simp [h1, h2, h3]

theorem lift2_liftM (M : Matrix Mode Mode ℂ) : lift2 (Encounter.liftM M) = onBoth (1 ⊗ₖ M) 1 := by
  ext ⟨⟨m1, b1⟩, ⟨m2, b2⟩⟩ ⟨⟨n1, c1⟩, ⟨n2, c2⟩⟩
  rw [onBoth_apply]
  simp only [lift2, Encounter.liftM, Matrix.kroneckerMap_apply, Matrix.one_apply, Prod.mk.injEq]
  by_cases h1 : b1 = c1 <;> by_cases h2 : b2 = c2 <;> by_cases h3 : m1 = n1 <;> simp [h1, h2, h3]

/-- Both walkers' reads. -/
def bothReads (θ : ℝ) : Matrix PR PR ℂ := lift1 (Encounter.read θ) * lift2 (Encounter.read θ)

/-- A read on one walker, `cos θ - i sin θ Y` with `Y` Hermitian and `Y ^ 2 = 1`, is unitary. -/
theorem turn_unitary (θ : ℝ) {Y : Matrix PR PR ℂ} (hY : Yᴴ = Y) (hY2 : Y * Y = 1) :
    ((Real.cos θ : ℂ) • (1 : Matrix PR PR ℂ) - (I * (Real.sin θ : ℂ)) • Y)ᴴ
      * ((Real.cos θ : ℂ) • (1 : Matrix PR PR ℂ) - (I * (Real.sin θ : ℂ)) • Y) = 1 := by
  have hc : star (Real.cos θ : ℂ) = (Real.cos θ : ℂ) := Complex.conj_ofReal _
  have hs : star (Real.sin θ : ℂ) = (Real.sin θ : ℂ) := Complex.conj_ofReal _
  have hI : star I = -I := Complex.conj_I
  have hcs : (Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2 = 1 := by
    exact_mod_cast Real.cos_sq_add_sin_sq θ
  simp only [Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_one, hY, star_mul', hc, hs, hI,
    Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, hY2]
  generalize (Real.sin θ : ℂ) = s at *
  generalize (Real.cos θ : ℂ) = c at *
  match_scalars <;> first | ring1 | linear_combination hcs - s ^ 2 * Complex.I_sq

theorem readerFlip_sq : readerFlip * readerFlip = 1 := by
  ext b c
  cases b <;> cases c <;> simp [readerFlip, Matrix.mul_apply]

theorem readerFlip_herm : readerFlipᴴ = readerFlip := by
  ext b c
  cases b <;> cases c <;> simp [readerFlip, Matrix.conjTranspose_apply]

theorem onBoth_herm (g : Matrix (Mode × Mode) (Mode × Mode) ℂ) (f : Matrix (Bool × Bool) (Bool × Bool) ℂ) :
    (onBoth g f)ᴴ = onBoth gᴴ fᴴ := by
  rw [onBoth, Matrix.conjTranspose_submatrix, Matrix.conjTranspose_kronecker, onBoth]

theorem bothReads_unitary (θ : ℝ) : (bothReads θ)ᴴ * bothReads θ = 1 := by
  have h1 : (lift1 (Encounter.read θ))ᴴ * lift1 (Encounter.read θ) = 1 := by
    rw [lift1_read, onBoth_one]
    refine turn_unitary θ ?_ ?_
    · rw [onBoth_herm, A1_herm, Matrix.conjTranspose_kronecker, readerFlip_herm, Matrix.conjTranspose_one]
    · rw [onBoth_mul, A1_sq, ← Matrix.mul_kronecker_mul, readerFlip_sq, Matrix.one_mul, Matrix.one_kronecker_one,
        onBoth_one]
  have h2 : (lift2 (Encounter.read θ))ᴴ * lift2 (Encounter.read θ) = 1 := by
    rw [lift2_read, onBoth_one]
    refine turn_unitary θ ?_ ?_
    · rw [onBoth_herm, A2_herm, Matrix.conjTranspose_kronecker, readerFlip_herm, Matrix.conjTranspose_one]
    · rw [onBoth_mul, A2_sq, ← Matrix.mul_kronecker_mul, readerFlip_sq, Matrix.one_mul, Matrix.one_kronecker_one,
        onBoth_one]
  rw [bothReads, Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc (lift1 (Encounter.read θ))ᴴ, h1,
    Matrix.one_mul, h2]

/-- **The blind beat is a unitary on the walkers after the thirty reads**: every operator of the beat commutes with
    `A₁` and `A₂`, so the reads gather on the right. -/
theorem blind_split (θ κ : ℝ) : ∃ g : Matrix (Mode × Mode) (Mode × Mode) ℂ, gᴴ * g = 1 ∧
    pairBeatBlind θ κ = onBoth g 1 * bothReads θ ^ 15 := by
  have hf : ∀ s : Fin 3 × ℕ, lift1 (Encounter.read θ) * lift2 (Encounter.read θ) * meet κ *
      lift1 (Encounter.liftM (hopBlind s.1 s.2)) * lift2 (Encounter.liftM (hopBlind s.1 s.2))
        = bothReads θ * onBoth (blindW κ s) 1 := by
    intro s
    rw [meet_eq, lift1_liftM, lift2_liftM, Matrix.mul_assoc, onBoth_mul, Matrix.mul_assoc, onBoth_mul,
      ← Matrix.mul_kronecker_mul, Matrix.mul_one, Matrix.one_mul, Matrix.mul_one, Matrix.mul_one, bothReads, blindW]
  have hc : ∀ s, Commute (onBoth (blindW κ s) 1) (bothReads θ) := fun s =>
    (comm_read1 θ (blindW_comm_A1 κ s)).mul_right (comm_read2 θ (blindW_comm_A2 κ s))
  have key : ∀ l : List (Fin 3 × ℕ), ∃ g : Matrix (Mode × Mode) (Mode × Mode) ℂ, gᴴ * g = 1 ∧
      Commute (onBoth g 1) (bothReads θ) ∧
      (l.map fun s => bothReads θ * onBoth (blindW κ s) 1).prod = onBoth g 1 * bothReads θ ^ l.length := by
    intro l
    induction l with
    | nil => exact ⟨1, by simp, by rw [onBoth_one]; exact Commute.one_left _, by simp [onBoth_one]⟩
    | cons s l ih =>
      obtain ⟨g, hg, hcg, hl⟩ := ih
      have hm : onBoth (blindW κ s * g) 1 = onBoth (blindW κ s) 1 * onBoth g 1 := by
        rw [onBoth_mul, Matrix.one_mul]
      refine ⟨blindW κ s * g, ?_, ?_, ?_⟩
      · rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc (blindW κ s)ᴴ, blindW_unitary,
          Matrix.one_mul, hg]
      · rw [hm]
        exact (hc s).mul_left hcg
      · rw [List.map_cons, List.prod_cons, hl, List.length_cons, pow_succ', hm, ← (hc s).eq, Matrix.mul_assoc,
          ← Matrix.mul_assoc (bothReads θ), ← hcg.eq]
        simp only [Matrix.mul_assoc]
  obtain ⟨g, hg, -, h⟩ := key theHops.reverse
  have hlen : theHops.reverse.length = 15 := by rw [List.length_reverse, theHops_length]
  rw [hlen] at h
  refine ⟨g, hg, ?_⟩
  unfold pairBeatBlind
  simp only [hf]
  exact h

theorem weight_start (ψ1 ψ2 : Mode → ℂ) :
    weight (start ψ1 ψ2) = (∑ m, Complex.normSq (ψ1 m)) * ∑ m, Complex.normSq (ψ2 m) := by
  have h : ∀ ψ : Mode → ℂ, ∑ p : LR, Complex.normSq (withReader ψ p) = ∑ m, Complex.normSq (ψ m) := by
    intro ψ
    rw [Fintype.sum_prod_type]
    simp [Encounter.withReader]
  rw [← h ψ1, ← h ψ2, Finset.sum_mul_sum, weight, Fintype.sum_prod_type]
  simp only [start, Complex.normSq_mul]

/-- **The blind beat's readers, at every start**: the product of the readers' own records is the joint record times
    the start's weight `N₁ N₂`. -/
theorem blind_readers_weight (θ κ : ℝ) (ψ1 ψ2 : Mode → ℂ) :
    readersApart ((pairBeatBlind θ κ).mulVec (start ψ1 ψ2))
      = (((∑ m, Complex.normSq (ψ1 m)) * ∑ m, Complex.normSq (ψ2 m) : ℝ) : ℂ)
        • readersOf ((pairBeatBlind θ κ).mulVec (start ψ1 ψ2)) := by
  obtain ⟨g, hg, h⟩ := blind_split θ κ
  have hn : ∀ n : ℕ, IsProduct ((bothReads θ ^ n).mulVec (start ψ1 ψ2))
      ∧ weight ((bothReads θ ^ n).mulVec (start ψ1 ψ2)) = weight (start ψ1 ψ2) := by
    intro n
    induction n with
    | zero => exact ⟨⟨withReader ψ1, withReader ψ2, fun p => by simp [start]⟩, by simp⟩
    | succ n ih =>
      obtain ⟨⟨u, v, huv⟩, hw⟩ := ih
      rw [pow_succ', ← Matrix.mulVec_mulVec]
      refine ⟨?_, by rw [weight_unitary (bothReads_unitary θ), hw]⟩
      rw [funext huv]
      exact product_keeps_product _ _ u v
  have hr := readersOf_walkers hg ((bothReads θ ^ 15).mulVec (start ψ1 ψ2))
  have ha : ∀ Φ Ψ : PR → ℂ, readersOf Φ = readersOf Ψ → readersApart Φ = readersApart Ψ := by
    intro Φ Ψ e
    ext b c
    simp only [readersApart, reader1, reader2, e]
  rw [h, ← Matrix.mulVec_mulVec, hr, ha _ _ hr, product_readers_apart _ (hn 15).1, (hn 15).2, weight_start]

/-- DECIDED, proved WITH AN ADDED HYPOTHESIS (control C-COMMUTE, the J2 half): each walker starts in a unit vector.
    With the spin-blind shift in place of the hop the readers' record is the product of their own. -/
theorem blind_readers_apart_unit (θ κ : ℝ) (ψ1 ψ2 : Mode → ℂ) (h1 : IsUnitVec ψ1) (h2 : IsUnitVec ψ2) :
    readersOf ((pairBeatBlind θ κ).mulVec (start ψ1 ψ2)) = readersApart ((pairBeatBlind θ κ).mulVec (start ψ1 ψ2)) := by
  rw [blind_readers_weight, h1, h2, mul_one, Complex.ofReal_one, one_smul]

/-- The trace of the readers' record is the state's weight. -/
theorem trace_readersOf (Φ : PR → ℂ) : ∑ b, readersOf Φ b b = ((weight Φ : ℝ) : ℂ) := by
  have e : ∀ z : ℂ, ((Complex.normSq z : ℝ) : ℂ) = z * star z := fun z => (Complex.mul_conj z).symm
  rw [weight, Complex.ofReal_sum]
  simp only [e, readersOf, Fintype.sum_prod_type, Fintype.sum_bool, Finset.sum_add_distrib]

/-- DECIDED, REFUTED as stated: for all starts, unit or not, the two records are not equal. The counterexample is
    `θ = κ = 0`, walker 1 at twice a basis vector, walker 2 at that basis vector: the joint record has trace `4` and
    the product of the readers' own records has trace `16`. -/
theorem blind_readers_apart_false :
    ¬ ∀ (θ κ : ℝ) (ψ1 ψ2 : Mode → ℂ),
        readersOf ((pairBeatBlind θ κ).mulVec (start ψ1 ψ2)) = readersApart ((pairBeatBlind θ κ).mulVec (start ψ1 ψ2)) := by
  intro h
  have h1 := h 0 0 (Pi.single (0, 0) 2) (Pi.single (0, 0) 1)
  have n1 : ∑ m, Complex.normSq ((Pi.single (0, 0) 2 : Mode → ℂ) m) = 4 := by
    rw [Finset.sum_eq_single (0, 0)]
    · rw [Pi.single_eq_same]; norm_num [Complex.normSq_apply]
    · intro m _ hm; rw [Pi.single_eq_of_ne hm, map_zero]
    · simp
  have n2 : ∑ m, Complex.normSq ((Pi.single (0, 0) 1 : Mode → ℂ) m) = 1 := by
    rw [Finset.sum_eq_single (0, 0)]
    · rw [Pi.single_eq_same, map_one]
    · intro m _ hm; rw [Pi.single_eq_of_ne hm, map_zero]
    · simp
  rw [blind_readers_weight, n1, n2] at h1
  obtain ⟨g, hg, hs⟩ := blind_split 0 0
  have hw : weight ((pairBeatBlind 0 0).mulVec (start (Pi.single (0, 0) 2) (Pi.single (0, 0) 1))) = 4 := by
    have hu : ∀ n : ℕ, (bothReads 0 ^ n)ᴴ * bothReads 0 ^ n = 1 := by
      intro n
      induction n with
      | zero => simp
      | succ n ih =>
        rw [pow_succ', Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc (bothReads 0)ᴴ,
          bothReads_unitary, Matrix.one_mul, ih]
    have hgu : (onBoth g 1)ᴴ * onBoth g 1 = 1 := by
      rw [onBoth_herm, onBoth_mul, hg, Matrix.conjTranspose_one, Matrix.one_mul, onBoth_one]
    rw [hs, ← Matrix.mulVec_mulVec, weight_unitary hgu, weight_unitary (hu 15), weight_start, n1, n2, mul_one]
  have h2 := congrArg (fun M : Matrix (Bool × Bool) (Bool × Bool) ℂ => ∑ b, M b b) h1
  simp only [Matrix.smul_apply, ← Finset.smul_sum, trace_readersOf, hw] at h2
  norm_num at h2

end

end CIRISHolon.EncounterOwed
