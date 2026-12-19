/-
CIRISHolon.LocalStateDraft: the intended definitions and statements of the A9a stake, second draft (LOCAL-STATE-2,
`conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`). DRAFT. NOT imported by `CIRISHolon.lean`, so outside the default
`lake build` target and outside `Audit/AxiomAudit.lean`. It is checked on its own with
`lake env lean CIRISHolon/LocalStateDraft.lean` from `lean/`: that it elaborates is what "typechecks" means here.

A `sorry` is allowed in THIS file only, and marks a statement the stake stakes as a theorem to be proved after the
freeze (section "OWED" below lists them). Every other declaration is proved here. When the stake is frozen the proved
part moves to `CIRISHolon/LocalState.lean`, imported by the root, and each `sorry` is either proved there or reported
REFUTED or NOT DECIDED under the stake's rules. Nothing here is reviewed.

THE OBJECT. The state of a cell is the state of the SET of its occupants WITH its reader. Each occupant has a mode
(fine site, spin, word); the copy is the site modulo 3 and is not carried (`ForcedThree.classPlace`). The reader is IN
the state, in one of two places, a listed choice:
  * `perWalker`: each occupant carries its own kept reader bit across the beat, and an exchange of two occupants
    exchanges their readers with them (`ReadStack.kept_stack` is one reader for one walker across the beat). The reader
    is counted in `N`: the state of `N` occupants carries `N` reader bits.
  * `perSite`: each fine site holds one kept reader bit, shared by the occupants there; an exchange leaves it in place.
The outside fresh reader (a new bit each frame, dropped after it: `Antiparticle.dilatedRead_eq_kraus`) is NOT a
placement in the state. It is the description `freshProj` the closure statements test, with a projector that is not
the identity.

THE INDEX AND THE SIGN, KEPT APART. What an index of `N` identical occupants decides is `IndexRule`: labelled,
multiset, exclusion. It decides no sign. The exchange sign is `Sign` (plus, minus), a parameter of the amplitude space
on the labelled index; the link "the minus sector of the labelled amplitudes has the size of the exclusion index" is a
statement owed (`sector_rank_minus`). No requirement in this file selects a sign; the requirements that can fail are
the commutations with relabelling of the lifted step, the encounter and the beat's read (section 5), each with a
labelled variant that is shown to fail.

PROVED HERE (no sorry):
  * `card_carried_perWalker`, `card_siteReaders_perSite`: the reader is in the type, `2 ^ N` and `2 ^ |V|`.
  * `card_labelled`, `card_multiset`, `card_exclusion`: the three index counts.
  * `card_cell_oneWord`: the type `CellIdx` of one word has the size `jointCount` gives, for each rule and placement.
  * `table_fine`, `table_walk`, `table_pair_ports`: the one joint table, rule x reader x words, N = 1, 2, 3, at the
    fine cell (1 site) and the walk's cell (3 sites), and the pair's ports on the six PAIR_B pulses.
  * `turnBy_neg`, `turnBy_record`, `overlap_record`: the read on a reader, on either eigenvalue of `A`.
  * `siteBeat_eq`, `site_overlap`: a per-site reader over a beat of 3 frames at `π/12` reads `π/4` times the SUM of
    the occupants' eigenvalues.
  * `walker_N1`, `walker_N2`, `walker_N3`, `site_N1`, `site_N2`, `site_N3`: N = 1, 2, 3 at one fine site, both
    placements. Per walker every two different eigenvalue lists leave orthogonal records; per site N = 2 leaves
    `(+,+)` and `(-,-)` with records of overlap `-1` (not told apart) and N = 3 leaves `(+,+,+)` and `(+,-,-)` so.
  * `fresh_beat_N`: the outside fresh reader leaves `(3 sqrt 3 / 8) ^ N`, not 0, for N = 1, 2, 3 occupants.
  * `closed_of_comm`, `lift_relabel`: the closure lemma, and the lifted free step commuting with relabelling.
OWED (sorry, the stake's theorems to be proved after the freeze): `sector_rank_plus`, `sector_rank_minus`,
  `sectorProj_idem`, `sectorProj_relabel`, `sectorProj_ne_one`, `frameRead_relabel`, `labelRead_not_relabel`,
  `beat_sector_closed`, `fresh_not_closed`, `pairEnc_relabel`, `labelCharge_not_relabel`.
-/
import Mathlib
import CIRISHolon.ReadWidth
import CIRISHolon.ReadStack
import CIRISHolon.RelationalEndToEnd

namespace CIRISHolon.LocalStateDraft

open Matrix Complex

noncomputable section

/-! ## 1. The axes of the one joint table -/

/-- What an index of `N` identical occupants decides. No sign. -/
inductive IndexRule
  | labelled
  | multiset
  | exclusion
  deriving DecidableEq, Fintype, Repr

/-- The exchange sign of the amplitudes on the labelled index. OPEN: a parameter, chosen by nothing in this file. -/
inductive Sign
  | plus
  | minus
  deriving DecidableEq, Fintype, Repr

/-- Where the kept reader is held. Both places are IN the state. -/
inductive ReaderPlace
  | perWalker
  | perSite
  deriving DecidableEq, Fintype, Repr

/-- A mode: a fine site, a spin, a word. No copy field: the copy is the site modulo 3. -/
abbrev Mode (V σ ω : Type) := V × σ × ω

/-- What one occupant carries: its mode, and under `perWalker` its own kept reader bit. -/
def Carried : ReaderPlace → Type → Type
  | .perWalker, M => M × Bool
  | .perSite, M => M

/-- The readers held by the sites. -/
def SiteReaders : ReaderPlace → Type → Type
  | .perWalker, _ => Unit
  | .perSite, V => V → Bool

instance instFintypeCarried (r : ReaderPlace) (M : Type) [Fintype M] : Fintype (Carried r M) := by
  cases r <;> unfold Carried <;> infer_instance

instance instDecEqCarried (r : ReaderPlace) (M : Type) [DecidableEq M] : DecidableEq (Carried r M) := by
  cases r <;> unfold Carried <;> infer_instance

instance instFintypeSiteReaders (r : ReaderPlace) (V : Type) [Fintype V] [DecidableEq V] :
    Fintype (SiteReaders r V) := by
  cases r <;> unfold SiteReaders <;> infer_instance

/-- The index of the SET of `N` occupants under an index rule. -/
def SetIdx (C : Type) (N : ℕ) : IndexRule → Type
  | .labelled => Fin N → C
  | .multiset => Sym C N
  | .exclusion => {s : Finset C // s.card = N}

instance instFintypeSetIdx (C : Type) [Fintype C] [DecidableEq C] (N : ℕ) (rule : IndexRule) :
    Fintype (SetIdx C N rule) := by
  cases rule <;> unfold SetIdx <;> infer_instance

/-- **The state index of a cell**: the set of `N` occupants, each with what it carries, and the site readers. -/
structure CellIdx (rule : IndexRule) (r : ReaderPlace) (V σ ω : Type) (N : ℕ) where
  occ : SetIdx (Carried r (Mode V σ ω)) N rule
  sites : SiteReaders r V

/-- `CellIdx` is the product of its two fields. -/
def cellEquiv (rule : IndexRule) (r : ReaderPlace) (V σ ω : Type) (N : ℕ) :
    CellIdx rule r V σ ω N ≃ SetIdx (Carried r (Mode V σ ω)) N rule × SiteReaders r V where
  toFun c := (c.occ, c.sites)
  invFun p := ⟨p.1, p.2⟩
  left_inv _ := rfl
  right_inv _ := rfl

instance instFintypeCellIdx (rule : IndexRule) (r : ReaderPlace) (V σ ω : Type)
    [Fintype V] [DecidableEq V] [Fintype σ] [DecidableEq σ] [Fintype ω] [DecidableEq ω] (N : ℕ) :
    Fintype (CellIdx rule r V σ ω N) :=
  Fintype.ofEquiv _ (cellEquiv rule r V σ ω N).symm

/-! ## 2. Counts: the reader is in the type, and the three index rules -/

theorem card_carried_perWalker (M : Type) [Fintype M] :
    Fintype.card (Carried .perWalker M) = Fintype.card M * 2 := by
  show Fintype.card (M × Bool) = _
  simp

theorem card_carried_perSite (M : Type) [Fintype M] :
    Fintype.card (Carried .perSite M) = Fintype.card M := rfl

theorem card_siteReaders_perSite (V : Type) [Fintype V] [DecidableEq V] :
    Fintype.card (SiteReaders .perSite V) = 2 ^ Fintype.card V := by
  show Fintype.card (V → Bool) = _
  simp

theorem card_siteReaders_perWalker (V : Type) [Fintype V] [DecidableEq V] :
    Fintype.card (SiteReaders .perWalker V) = 1 := rfl

theorem card_labelled (C : Type) [Fintype C] [DecidableEq C] (N : ℕ) :
    Fintype.card (SetIdx C N .labelled) = Fintype.card C ^ N := by
  show Fintype.card (Fin N → C) = _
  simp

theorem card_multiset (C : Type) [Fintype C] [DecidableEq C] (N : ℕ) :
    Fintype.card (SetIdx C N .multiset) = (Fintype.card C + N - 1).choose N := by
  show Fintype.card (Sym C N) = _
  exact Sym.card_sym_eq_choose N

theorem card_exclusion (C : Type) [Fintype C] [DecidableEq C] (N : ℕ) :
    Fintype.card (SetIdx C N .exclusion) = (Fintype.card C).choose N := by
  show Fintype.card {s : Finset C // s.card = N} = _
  exact Fintype.card_finset_len N

/-! ## 3. The one joint table: index rule x reader x words, at the fine cell and at the walk's cell -/

/-- The count of an index rule on `d` local modes and `n` occupants of ONE word. -/
def ruleCount : IndexRule → ℕ → ℕ → ℕ
  | .labelled, d, n => d ^ n
  | .multiset, d, n => (d + n - 1).choose n
  | .exclusion, d, n => d.choose n

/-- Local modes of one occupant of one word in a cell of `s` fine sites with spin of 2 values; `none` is the
    outside fresh description, with no reader in the state. -/
def localModes (r : Option ReaderPlace) (s : ℕ) : ℕ :=
  s * 2 * (if r = some .perWalker then 2 else 1)

/-- The site readers of a cell of `s` fine sites. -/
def siteFactor (r : Option ReaderPlace) (s : ℕ) : ℕ :=
  if r = some .perSite then 2 ^ s else 1

/-- **The joint table.** States of the cell with `ns` occupants of each word present (a list, one entry a word; all
    occupants inside the cell). Occupants of different words are told apart by their word; for `labelled` the labels
    are assigned to the words in a fixed order. -/
def jointCount (rule : IndexRule) (r : Option ReaderPlace) (s : ℕ) (ns : List ℕ) : ℕ :=
  siteFactor r s * (ns.map (ruleCount rule (localModes r s))).prod

/-- The table's one-word entries are the sizes of the type `CellIdx` itself, for each rule and kept placement. -/
theorem card_cell_oneWord (rule : IndexRule) (r : ReaderPlace) (V : Type) [Fintype V] [DecidableEq V] (N : ℕ) :
    Fintype.card (CellIdx rule r V (Fin 2) Unit N) = jointCount rule (some r) (Fintype.card V) [N] := by
  rw [Fintype.card_congr (cellEquiv rule r V (Fin 2) Unit N), Fintype.card_prod]
  have hM : Fintype.card (Mode V (Fin 2) Unit) = Fintype.card V * 2 := by simp
  cases r <;> cases rule <;>
    simp only [card_labelled, card_multiset, card_exclusion, card_carried_perWalker, card_carried_perSite,
      card_siteReaders_perSite, card_siteReaders_perWalker, hM, jointCount, ruleCount, localModes, siteFactor,
      List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, mul_one, one_mul, if_true, if_false,
      Option.some.injEq, reduceCtorEq] <;> ring_nf

/-- **The fine cell (one site).** N = 1, 2, 3; words as `[N]` (one word), `[2,1]`, `[1,1,1]`; readers
    none (outside fresh), per site, per walker. Each line: labelled, multiset, exclusion. -/
theorem table_fine :
    -- N = 1
    (jointCount .labelled none 1 [1], jointCount .multiset none 1 [1], jointCount .exclusion none 1 [1]) = (2, 2, 2) ∧
    (jointCount .labelled (some .perSite) 1 [1], jointCount .multiset (some .perSite) 1 [1],
      jointCount .exclusion (some .perSite) 1 [1]) = (4, 4, 4) ∧
    (jointCount .labelled (some .perWalker) 1 [1], jointCount .multiset (some .perWalker) 1 [1],
      jointCount .exclusion (some .perWalker) 1 [1]) = (4, 4, 4) ∧
    -- N = 2, one word
    (jointCount .labelled none 1 [2], jointCount .multiset none 1 [2], jointCount .exclusion none 1 [2]) = (4, 3, 1) ∧
    (jointCount .labelled (some .perSite) 1 [2], jointCount .multiset (some .perSite) 1 [2],
      jointCount .exclusion (some .perSite) 1 [2]) = (8, 6, 2) ∧
    (jointCount .labelled (some .perWalker) 1 [2], jointCount .multiset (some .perWalker) 1 [2],
      jointCount .exclusion (some .perWalker) 1 [2]) = (16, 10, 6) ∧
    -- N = 2, two words
    (jointCount .labelled none 1 [1, 1], jointCount .multiset none 1 [1, 1],
      jointCount .exclusion none 1 [1, 1]) = (4, 4, 4) ∧
    (jointCount .labelled (some .perSite) 1 [1, 1], jointCount .multiset (some .perSite) 1 [1, 1],
      jointCount .exclusion (some .perSite) 1 [1, 1]) = (8, 8, 8) ∧
    (jointCount .labelled (some .perWalker) 1 [1, 1], jointCount .multiset (some .perWalker) 1 [1, 1],
      jointCount .exclusion (some .perWalker) 1 [1, 1]) = (16, 16, 16) ∧
    -- N = 3, one word
    (jointCount .labelled none 1 [3], jointCount .multiset none 1 [3], jointCount .exclusion none 1 [3]) = (8, 4, 0) ∧
    (jointCount .labelled (some .perSite) 1 [3], jointCount .multiset (some .perSite) 1 [3],
      jointCount .exclusion (some .perSite) 1 [3]) = (16, 8, 0) ∧
    (jointCount .labelled (some .perWalker) 1 [3], jointCount .multiset (some .perWalker) 1 [3],
      jointCount .exclusion (some .perWalker) 1 [3]) = (64, 20, 4) ∧
    -- N = 3, words 2 + 1
    (jointCount .labelled none 1 [2, 1], jointCount .multiset none 1 [2, 1],
      jointCount .exclusion none 1 [2, 1]) = (8, 6, 2) ∧
    (jointCount .labelled (some .perSite) 1 [2, 1], jointCount .multiset (some .perSite) 1 [2, 1],
      jointCount .exclusion (some .perSite) 1 [2, 1]) = (16, 12, 4) ∧
    (jointCount .labelled (some .perWalker) 1 [2, 1], jointCount .multiset (some .perWalker) 1 [2, 1],
      jointCount .exclusion (some .perWalker) 1 [2, 1]) = (64, 40, 24) ∧
    -- N = 3, three words
    (jointCount .labelled none 1 [1, 1, 1], jointCount .multiset none 1 [1, 1, 1],
      jointCount .exclusion none 1 [1, 1, 1]) = (8, 8, 8) ∧
    (jointCount .labelled (some .perSite) 1 [1, 1, 1], jointCount .multiset (some .perSite) 1 [1, 1, 1],
      jointCount .exclusion (some .perSite) 1 [1, 1, 1]) = (16, 16, 16) ∧
    (jointCount .labelled (some .perWalker) 1 [1, 1, 1], jointCount .multiset (some .perWalker) 1 [1, 1, 1],
      jointCount .exclusion (some .perWalker) 1 [1, 1, 1]) = (64, 64, 64) := by
  decide

/-- **The walk's cell (three fine sites, one of each copy).** N = 3, one word. -/
theorem table_walk :
    (jointCount .labelled none 3 [3], jointCount .multiset none 3 [3], jointCount .exclusion none 3 [3]) =
      (216, 56, 20) ∧
    (jointCount .labelled (some .perSite) 3 [3], jointCount .multiset (some .perSite) 3 [3],
      jointCount .exclusion (some .perSite) 3 [3]) = (1728, 448, 160) ∧
    (jointCount .labelled (some .perWalker) 3 [3], jointCount .multiset (some .perWalker) 3 [3],
      jointCount .exclusion (some .perWalker) 3 [3]) = (1728, 364, 220) := by
  decide

/-- **The pair's ports.** `ContactEndToEnd.port_count` is the six PAIR_B pulses times `Fin 4`, the labelled pair of
    two spins with no reader. At coincidence, one fine site, the same six pulses times each entry of the table at
    N = 2: one word `[2]`, and two words `[1,1]`. -/
theorem table_pair_ports :
    (RelationalEndToEnd.schedule RelationalEndToEnd.pairB).length = 6 ∧
    (6 * jointCount .labelled none 1 [2], 6 * jointCount .multiset none 1 [2],
      6 * jointCount .exclusion none 1 [2]) = (24, 18, 6) ∧
    (6 * jointCount .labelled (some .perSite) 1 [2], 6 * jointCount .multiset (some .perSite) 1 [2],
      6 * jointCount .exclusion (some .perSite) 1 [2]) = (48, 36, 12) ∧
    (6 * jointCount .labelled (some .perWalker) 1 [2], 6 * jointCount .multiset (some .perWalker) 1 [2],
      6 * jointCount .exclusion (some .perWalker) 1 [2]) = (96, 60, 36) ∧
    (6 * jointCount .labelled none 1 [1, 1], 6 * jointCount .exclusion none 1 [1, 1]) = (24, 24) := by
  refine ⟨RelationalEndToEnd.six_pulse_geometry.2.2.2, ?_⟩
  decide

/-! ## 4. The reader's content over a beat of three frames, N = 1, 2, 3 -/

open ReadWidth ReadStack

/-- A read on the eigenvalue `-1` is the read on `+1` turned back. -/
theorem turnBy_neg (θ : ℝ) : turnBy θ (-1) = turnBy (-θ) 1 := by
  funext v i
  fin_cases i <;> simp [turnBy, Real.cos_neg, Real.sin_neg]

/-- A read of turn `θ` on the eigenvalue `a = ±1` of the walk's `A` turns the reader by `a θ`. -/
theorem turnBy_record (θ φ a : ℝ) (ha : a = 1 ∨ a = -1) :
    turnBy θ a (record φ 1) = record (a * θ + φ) 1 := by
  rcases ha with rfl | rfl
  · rw [turn_step θ φ 1 (by norm_num), one_mul]
  · rw [turnBy_neg, turn_step (-θ) φ 1 (by norm_num)]
    ring_nf

/-- Two records of one reader overlap by the cosine of the difference of their turns. -/
theorem overlap_record (α β : ℝ) : overlap (record α 1) (record β 1) = (Real.cos (α - β) : ℂ) := by
  simp only [overlap, record, Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons,
    Real.cos_sub, Complex.star_def, Complex.ofReal_add, Complex.ofReal_mul, ofReal_one, mul_one]
  simp only [_root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal]
  ring_nf
  rw [Complex.I_sq]
  ring

/-- One frame on a per-site reader: each occupant at the site, in turn, reads it by `θ` on its eigenvalue. -/
noncomputable def siteFrame (θ : ℝ) (as : List ℝ) (v : Fin 2 → ℂ) : Fin 2 → ℂ :=
  as.foldl (fun w a => turnBy θ a w) v

/-- A beat of three frames on a per-site reader started in `|0>`. -/
noncomputable def siteBeat (θ : ℝ) (as : List ℝ) : Fin 2 → ℂ :=
  siteFrame θ as (siteFrame θ as (siteFrame θ as (record 0 1)))

theorem siteFrame_record (θ : ℝ) (as : List ℝ) (h : ∀ a ∈ as, a = 1 ∨ a = -1) (φ : ℝ) :
    siteFrame θ as (record φ 1) = record (θ * as.sum + φ) 1 := by
  induction as generalizing φ with
  | nil => simp [siteFrame]
  | cons a as ih =>
    have ha := h a (List.mem_cons_self a as)
    have hs : ∀ b ∈ as, b = 1 ∨ b = -1 := fun b hb => h b (List.mem_cons_of_mem a hb)
    show siteFrame θ as (turnBy θ a (record φ 1)) = _
    rw [turnBy_record θ φ a ha, ih hs, List.sum_cons]
    ring_nf

/-- **The per-site reader over a beat turns by three times `θ` times the SUM of the eigenvalues.** -/
theorem siteBeat_eq (θ : ℝ) (as : List ℝ) (h : ∀ a ∈ as, a = 1 ∨ a = -1) :
    siteBeat θ as = record (3 * θ * as.sum) 1 := by
  simp only [siteBeat, siteFrame_record θ as h]
  ring_nf

/-- At the beat's turn `π/12` a frame, two per-site records overlap by `cos (π/4 (Σa - Σb))`. -/
theorem site_overlap (as bs : List ℝ) (ha : ∀ a ∈ as, a = 1 ∨ a = -1) (hb : ∀ b ∈ bs, b = 1 ∨ b = -1) :
    overlap (siteBeat (Real.pi / 12) as) (siteBeat (Real.pi / 12) bs) =
      (Real.cos (Real.pi / 4 * (as.sum - bs.sum)) : ℂ) := by
  rw [siteBeat_eq _ _ ha, siteBeat_eq _ _ hb, overlap_record]
  congr 2; ring

/-- A per-walker reader: the occupant's own bit over the beat. -/
noncomputable def walkerBeat (θ a : ℝ) : Fin 2 → ℂ := siteBeat θ [a]

/-- The overlap of the joint records of three readers. -/
noncomputable def overlap3 (u1 u2 u3 v1 v2 v3 : Fin 2 → ℂ) : ℂ :=
  ∑ i, ∑ j, ∑ k, star (u1 i * u2 j * u3 k) * (v1 i * v2 j * v3 k)

theorem fresh_three (u1 u2 u3 v1 v2 v3 : Fin 2 → ℂ) :
    overlap3 u1 u2 u3 v1 v2 v3 = overlap u1 v1 * overlap u2 v2 * overlap u3 v3 := by
  simp only [overlap3, overlap, Fin.sum_univ_two, star_mul']
  ring

lemma pm1_cons {a : ℝ} (ha : a = 1 ∨ a = -1) {as : List ℝ} (h : ∀ b ∈ as, b = 1 ∨ b = -1) :
    ∀ b ∈ a :: as, b = 1 ∨ b = -1 := by
  intro b hb
  rcases List.mem_cons.1 hb with rfl | hb
  · exact ha
  · exact h b hb

lemma walker_overlap (a b : ℝ) (ha : a = 1 ∨ a = -1) (hb : b = 1 ∨ b = -1) :
    overlap (walkerBeat (Real.pi / 12) a) (walkerBeat (Real.pi / 12) b) =
      (Real.cos (Real.pi / 4 * (a - b)) : ℂ) := by
  have := site_overlap [a] [b] (pm1_cons ha (by simp)) (pm1_cons hb (by simp))
  simpa [walkerBeat] using this

lemma cos_quarter_diff (a b : ℝ) (ha : a = 1 ∨ a = -1) (hb : b = 1 ∨ b = -1) (hne : a ≠ b) :
    Real.cos (Real.pi / 4 * (a - b)) = 0 := by
  rcases ha with rfl | rfl <;> rcases hb with rfl | rfl
  · exact absurd rfl hne
  · rw [show Real.pi / 4 * (1 - -1) = Real.pi / 2 by ring, Real.cos_pi_div_two]
  · rw [show Real.pi / 4 * (-1 - 1) = -(Real.pi / 2) by ring, Real.cos_neg, Real.cos_pi_div_two]
  · exact absurd rfl hne

/-- **N = 1, per walker** (= per site with one occupant): the two eigenvalues leave orthogonal records; the bit is
    whole at the beat (`ReadStack.kept_three_thirds`, now on the cell's reader). -/
theorem walker_N1 : overlap (walkerBeat (Real.pi / 12) 1) (walkerBeat (Real.pi / 12) (-1)) = 0 := by
  rw [walker_overlap 1 (-1) (Or.inl rfl) (Or.inr rfl), cos_quarter_diff 1 (-1) (Or.inl rfl) (Or.inr rfl) (by norm_num)]
  simp

/-- **N = 2, per walker**: any two different pairs of eigenvalues leave orthogonal joint records. -/
theorem walker_N2 (a1 a2 b1 b2 : ℝ) (ha1 : a1 = 1 ∨ a1 = -1) (ha2 : a2 = 1 ∨ a2 = -1)
    (hb1 : b1 = 1 ∨ b1 = -1) (hb2 : b2 = 1 ∨ b2 = -1) (hne : (a1, a2) ≠ (b1, b2)) :
    overlap2 (walkerBeat (Real.pi / 12) a1) (walkerBeat (Real.pi / 12) a2)
      (walkerBeat (Real.pi / 12) b1) (walkerBeat (Real.pi / 12) b2) = 0 := by
  rw [fresh_two, walker_overlap _ _ ha1 hb1, walker_overlap _ _ ha2 hb2]
  by_cases h1 : a1 = b1
  · have h2 : a2 ≠ b2 := fun h => hne (by rw [h1, h])
    rw [cos_quarter_diff _ _ ha2 hb2 h2]; simp
  · rw [cos_quarter_diff _ _ ha1 hb1 h1]; simp

/-- **N = 3, per walker**: any two different triples of eigenvalues leave orthogonal joint records. -/
theorem walker_N3 (a1 a2 a3 b1 b2 b3 : ℝ) (ha1 : a1 = 1 ∨ a1 = -1) (ha2 : a2 = 1 ∨ a2 = -1)
    (ha3 : a3 = 1 ∨ a3 = -1) (hb1 : b1 = 1 ∨ b1 = -1) (hb2 : b2 = 1 ∨ b2 = -1) (hb3 : b3 = 1 ∨ b3 = -1)
    (hne : (a1, a2, a3) ≠ (b1, b2, b3)) :
    overlap3 (walkerBeat (Real.pi / 12) a1) (walkerBeat (Real.pi / 12) a2) (walkerBeat (Real.pi / 12) a3)
      (walkerBeat (Real.pi / 12) b1) (walkerBeat (Real.pi / 12) b2) (walkerBeat (Real.pi / 12) b3) = 0 := by
  rw [fresh_three, walker_overlap _ _ ha1 hb1, walker_overlap _ _ ha2 hb2, walker_overlap _ _ ha3 hb3]
  by_cases h1 : a1 = b1
  · by_cases h2 : a2 = b2
    · have h3 : a3 ≠ b3 := fun h => hne (by rw [h1, h2, h])
      rw [cos_quarter_diff _ _ ha3 hb3 h3]; simp
    · rw [cos_quarter_diff _ _ ha2 hb2 h2]; simp
  · rw [cos_quarter_diff _ _ ha1 hb1 h1]; simp

/-- **N = 1, per site**: the same as per walker. -/
theorem site_N1 : overlap (siteBeat (Real.pi / 12) [1]) (siteBeat (Real.pi / 12) [-1]) = 0 := walker_N1

/-- **N = 2, per site**: `(+,+)` and `(-,-)` leave records of overlap `-1`: the shared reader does not tell them
    apart; `(+,+)` and `(+,-)` are told apart. The per-site reader reads the sum, a joint of the pair. -/
theorem site_N2 :
    overlap (siteBeat (Real.pi / 12) [1, 1]) (siteBeat (Real.pi / 12) [-1, -1]) = -1 ∧
    overlap (siteBeat (Real.pi / 12) [1, 1]) (siteBeat (Real.pi / 12) [1, -1]) = 0 := by
  constructor
  · rw [site_overlap _ _ (by simp) (by simp),
      show ([1, 1] : List ℝ).sum - ([-1, -1] : List ℝ).sum = 4 by norm_num,
      show Real.pi / 4 * 4 = Real.pi by ring, Real.cos_pi]
    push_cast; ring
  · rw [site_overlap _ _ (by simp) (by simp),
      show ([1, 1] : List ℝ).sum - ([1, -1] : List ℝ).sum = 2 by norm_num,
      show Real.pi / 4 * 2 = Real.pi / 2 by ring, Real.cos_pi_div_two]
    push_cast; ring

/-- **N = 3, per site**: `(+,+,+)` and `(+,-,-)` (sums 3 and -1) leave records of overlap `-1`; `(+,+,+)` and
    `(+,+,-)` (sums 3 and 1) are told apart. The record is the sum modulo 4. -/
theorem site_N3 :
    overlap (siteBeat (Real.pi / 12) [1, 1, 1]) (siteBeat (Real.pi / 12) [1, -1, -1]) = -1 ∧
    overlap (siteBeat (Real.pi / 12) [1, 1, 1]) (siteBeat (Real.pi / 12) [1, 1, -1]) = 0 := by
  constructor
  · rw [site_overlap _ _ (by simp) (by simp),
      show ([1, 1, 1] : List ℝ).sum - ([1, -1, -1] : List ℝ).sum = 4 by norm_num,
      show Real.pi / 4 * 4 = Real.pi by ring, Real.cos_pi]
    push_cast; ring
  · rw [site_overlap _ _ (by simp) (by simp),
      show ([1, 1, 1] : List ℝ).sum - ([1, 1, -1] : List ℝ).sum = 2 by norm_num,
      show Real.pi / 4 * 2 = Real.pi / 2 by ring, Real.cos_pi_div_two]
    push_cast; ring

/-- **The outside fresh reader, N = 1, 2, 3**: three frames at a third on a new reader each frame leave each
    occupant's records overlapping by `3 sqrt 3 / 8` (`ReadStack.fresh_three_thirds`); `N` occupants by its `N`-th
    power, not 0. -/
theorem fresh_beat_N (N : ℕ) : (3 * Real.sqrt 3 / 8) ^ N ≠ 0 :=
  pow_ne_zero N (fresh_three_thirds.2.1)

/-! ## 5. Closure on the cell's amplitudes; the requirements that can fail -/

section Amplitudes

variable {C : Type} [Fintype C] [DecidableEq C] {N : ℕ}

/-- Relabelling the occupants: the labelled index moved by a permutation of the labels. -/
def relabel (π : Equiv.Perm (Fin N)) (f : Fin N → C) : Fin N → C := f ∘ π.symm

/-- Relabelling as a matrix on the labelled amplitudes. -/
def relabelMat (π : Equiv.Perm (Fin N)) : Matrix (Fin N → C) (Fin N → C) ℂ :=
  fun x y => if x = relabel π y then 1 else 0

/-- The sign of a permutation under the chosen exchange sign. -/
def signC : Sign → Equiv.Perm (Fin N) → ℂ
  | .plus, _ => 1
  | .minus, π => ((Equiv.Perm.sign π : ℤ) : ℂ)

/-- **The sector projector** of the exchange sign `ε`. -/
noncomputable def sectorProj (ε : Sign) : Matrix (Fin N → C) (Fin N → C) ℂ :=
  ((N.factorial : ℂ)⁻¹) • ∑ π : Equiv.Perm (Fin N), signC ε π • relabelMat π

/-- **The closure lemma**: a description `P` (a projector) that commutes with the step fixes its own next state,
    `P T (1 - P) = 0` (`RelationalEndToEnd.closure_iff`'s condition). -/
theorem closed_of_comm {ι : Type} [Fintype ι] [DecidableEq ι] (P T : Matrix ι ι ℂ) (hP : P * P = P)
    (hT : T * P = P * T) : P * T * (1 - P) = 0 := by
  rw [mul_sub, mul_one, mul_assoc, hT, ← mul_assoc, hP, sub_self]

/-- The free step lifted: each occupant's mode moved by a permutation `e` of the carried modes. -/
def liftIdx (e : C ≃ C) (f : Fin N → C) : Fin N → C := e ∘ f

omit [Fintype C] [DecidableEq C] in
/-- **R1, holds**: the lifted free step commutes with relabelling, on the index. -/
theorem lift_relabel (e : C ≃ C) (π : Equiv.Perm (Fin N)) (f : Fin N → C) :
    liftIdx e (relabel π f) = relabel π (liftIdx e f) := rfl

/-- The lifted step as a matrix. -/
def liftMat (e : C ≃ C) : Matrix (Fin N → C) (Fin N → C) ℂ :=
  fun x y => if x = liftIdx e y then 1 else 0

/-- OWED. The sector projectors are projectors and commute with every relabelling. -/
theorem sectorProj_idem (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) * sectorProj ε = sectorProj ε := by
  sorry

theorem sectorProj_relabel (ε : Sign) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) = sectorProj ε * relabelMat π := by
  sorry

/-- OWED. **A space that carries the exchange sign**: the plus sector of the labelled amplitudes has the size of the
    multiset index, the minus sector that of the exclusion index. -/
theorem sector_rank_plus :
    (sectorProj .plus : Matrix (Fin N → C) (Fin N → C) ℂ).rank = Fintype.card (SetIdx C N .multiset) := by
  sorry

theorem sector_rank_minus :
    (sectorProj .minus : Matrix (Fin N → C) (Fin N → C) ℂ).rank = Fintype.card (SetIdx C N .exclusion) := by
  sorry

/-- OWED. At two or more occupants and two or more carried modes neither sector projector is the identity: the
    closure statements below are not read at `P = 1`. -/
theorem sectorProj_ne_one (ε : Sign) (hN : 2 ≤ N) (hC : 2 ≤ Fintype.card C) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) ≠ 1 := by
  sorry

end Amplitudes

section Read

variable {M : Type} [Fintype M] [DecidableEq M] {N : ℕ}

/-- The read of occupant `i` on its own kept reader (`perWalker`): `cos θ - i sin θ (A ⊗ σ_x)` on occupant `i`,
    the identity on the others. `A` is the walk's read generator, the same matrix for every occupant
    (`conformance/omega/ONE_READ1_STAKE.md:92`, `A = n . σ`, `A^2 = 1`; `:124`, `A = P_on (n . σ)`). -/
noncomputable def readOne (A : Matrix M M ℂ) (θ : ℝ) (i : Fin N) :
    Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  fun f g => if ∀ j, j ≠ i → f j = g j then
    (Real.cos θ : ℂ) * (if f i = g i then 1 else 0) -
      I * (Real.sin θ : ℂ) * A (f i).1 (g i).1 * (if (f i).2 = (g i).2 then 0 else 1)
  else 0

/-- One frame's read on the cell, per walker: every occupant reads its own reader. -/
noncomputable def frameRead (A : Matrix M M ℂ) (θ : ℝ) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  ((List.finRange N).map (readOne A θ)).prod

/-- The same read with a generator that depends on the LABEL: the variant the requirement must refuse. -/
noncomputable def labelRead (A : Fin N → Matrix M M ℂ) (θ : ℝ) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  ((List.finRange N).map (fun i => readOne (A i) θ i)).prod

/-- A frame is a travel and then a read; the beat is three frames. -/
noncomputable def beat (e : M × Bool ≃ M × Bool) (A : Matrix M M ℂ) (θ : ℝ) :
    Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  (frameRead A θ * liftMat e) ^ 3

/-- The outside fresh description: every occupant's reader in its start state. Not the identity at `N ≥ 1`. -/
def freshProj : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  diagonal (fun f => if ∀ i, (f i).2 = false then 1 else 0)

/-- OWED. **R2, the beat's read commutes with relabelling** when `A` is the same for every occupant. -/
theorem frameRead_relabel (A : Matrix M M ℂ) (θ : ℝ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (frameRead A θ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) =
      frameRead A θ * relabelMat π := by
  sorry

/-- OWED. **R2 can fail**: a generator that depends on the label does not commute with the swap of two occupants. -/
theorem labelRead_not_relabel :
    ∃ (A : Fin 2 → Matrix (Fin 2) (Fin 2) ℂ),
      relabelMat (Equiv.swap 0 1) * (labelRead A (Real.pi / 12) :
        Matrix (Fin 2 → Fin 2 × Bool) (Fin 2 → Fin 2 × Bool) ℂ) ≠
      labelRead A (Real.pi / 12) * relabelMat (Equiv.swap 0 1) := by
  sorry

/-- OWED. **The reader theorem on the cell's index over a beat, kept reader per walker**: each sector of the
    exchange sign is closed over the beat, `P T (1 - P) = 0`, with `P` not the identity at N = 2, 3
    (`sectorProj_ne_one`). At N = 1 `P` is the identity and the statement is not read (see `fresh_not_closed`). -/
theorem beat_sector_closed (ε : Sign) (e : M × Bool ≃ M × Bool) (A : Matrix M M ℂ) (θ : ℝ) :
    (sectorProj ε : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) * beat e A θ * (1 - sectorProj ε) = 0 := by
  sorry

/-- OWED. **The outside fresh description is not closed over the beat**, N = 1, 2, 3, `A ^ 2 = 1`, at the beat's
    turn with no travel (`e = 1`): the discarded reader returns to the kept view. -/
theorem fresh_not_closed [Nonempty M] (A : Matrix M M ℂ) (hA : A * A = 1) (hN : 1 ≤ N ∧ N ≤ 3) :
    (freshProj : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) * beat (Equiv.refl _) A (Real.pi / 12) *
      (1 - freshProj) ≠ 0 := by
  sorry

end Read

section Encounter

variable {M : Type} [Fintype M] [DecidableEq M] {N : ℕ}

/-- Occupant `i`'s copy of a one-occupant operator `s` on the labelled index. -/
def onOne (s : Matrix M M ℂ) (i : Fin N) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  fun f g => if ∀ j, j ≠ i → f j = g j then s (f i) (g i) else 0

/-- The record's pair-additive encounter (`ContactDensity.pairs`), lifted: `Σ_{i ≠ j} s_i s_j`. -/
def pairEnc (s : Matrix M M ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  ∑ i, ∑ j, if i = j then 0 else onOne s i * onOne s j

/-- OWED. **R3, the encounter commutes with relabelling** when `s` is the same for every occupant. -/
theorem pairEnc_relabel (s : Matrix M M ℂ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (pairEnc s : Matrix (Fin N → M) (Fin N → M) ℂ) = pairEnc s * relabelMat π := by
  sorry

/-- OWED. **R3 can fail**: a charge fixed to the LABEL, the word not carried, at N = 2. -/
theorem labelCharge_not_relabel :
    ∃ q : Fin 2 → ℂ, q 0 ≠ q 1 ∧
      relabelMat (Equiv.swap 0 1) * (diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ))) ≠
      diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ)) * relabelMat (Equiv.swap 0 1) := by
  sorry

end Encounter

/-! ## 6. Planted false variants, one a block; each must be convicted -/

/-- P-A (the reader left out of the triple): the one-word triple at the fine cell under exclusion, per walker,
    claimed void. The true entry is 4 (`table_fine`). -/
theorem plant_A_convicted : jointCount .exclusion (some .perWalker) 1 [3] ≠ 0 := by decide

/-- P-B (the reader axis inert): per site and per walker claimed to give the same one-word pair at the fine cell. -/
theorem plant_B_convicted : jointCount .exclusion (some .perSite) 1 [2] ≠ jointCount .exclusion (some .perWalker) 1 [2] := by
  decide

/-- P-C (the per-site reader claimed to write each bit at N = 2): its records of `(+,+)` and `(-,-)` claimed
    orthogonal. Convicted by `site_N2`. -/
theorem plant_C_convicted : overlap (siteBeat (Real.pi / 12) [1, 1]) (siteBeat (Real.pi / 12) [-1, -1]) ≠ 0 := by
  rw [site_N2.1]; norm_num

/-- P-D (the reader left out of the type): a reader placement of size 1. Convicted at every placement. -/
theorem plant_D_convicted (V : Type) [Fintype V] [DecidableEq V] [Nonempty V] (M : Type) [Fintype M] [Nonempty M] :
    Fintype.card (Carried .perWalker M) ≠ Fintype.card M ∧ Fintype.card (SiteReaders .perSite V) ≠ 1 := by
  rw [card_carried_perWalker, card_siteReaders_perSite]
  have hM := Fintype.card_pos (α := M)
  have hV := Fintype.card_pos (α := V)
  constructor
  · omega
  · exact (Nat.one_lt_two_pow (by omega)).ne'

-- The same plants in the block form a gate reads: the false statement must fail to check.
/--
error: tactic 'decide' proved that the proposition
  jointCount IndexRule.exclusion (some ReaderPlace.perWalker) 1 [3] = 0
is false
-/
#guard_msgs in
example : jointCount .exclusion (some .perWalker) 1 [3] = 0 := by decide

/--
error: tactic 'decide' proved that the proposition
  jointCount IndexRule.exclusion (some ReaderPlace.perSite) 1 [2] =
    jointCount IndexRule.exclusion (some ReaderPlace.perWalker) 1 [2]
is false
-/
#guard_msgs in
example : jointCount .exclusion (some .perSite) 1 [2] = jointCount .exclusion (some .perWalker) 1 [2] := by decide

/--
error: tactic 'decide' proved that the proposition
  jointCount IndexRule.exclusion none 3 [3] = jointCount IndexRule.exclusion none 1 [3]
is false
-/
#guard_msgs in
example : jointCount .exclusion none 3 [3] = jointCount .exclusion none 1 [3] := by decide

end

end CIRISHolon.LocalStateDraft
