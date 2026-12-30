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
placement in the state. It is its own channel on the retained view R (`freshBeatW`, `freshBeatS`). The number of
occupants `N` is FIXED inside a cell here (an edge): a sum over occupancies is handed to A9b.

THE INDEX AND THE SIGN, KEPT APART. What an index of `N` identical occupants decides is `IndexRule`: labelled,
multiset, exclusion. It decides no sign. The exchange sign is `Sign` (plus, minus), a parameter of the amplitude space
on the labelled index; the link "the minus sector of the labelled amplitudes has the size of the exclusion index" is a
statement owed (`sector_rank_minus`). No requirement in this file selects a sign, and `sector_closed_of_relabel` shows
why: every requirement of the form "commutes with relabelling" closes both sectors. Their labelled variants fail for
both signs alike; they test the requirement, not the sign.

MEND (step 4, 2026-12-19), after three readers attacked draft 2. What changed, and why:
  * The reader theorem is now a statement on ONE retained view R (the set's modes, the reader traced), the same R
    for the kept reader per walker (`keptW`), the kept reader per site (`keptS`), the fresh reader as its own channel
    (`freshBeatW`, `freshBeatS`: a new bit each frame, traced after it) and the reader-free control (`θ = 0`).
    `walker_kept_not_divisible` / `site_kept_not_divisible` can fail; the controls `*_noread_divisible` must come
    out the other way. `beat_sector_closed` and `siteBeat_sector_closed` are STRUCTURAL symmetry lemmas (they hold
    with the reader deleted) and decide no rule branch.
  * The sign: `sector_closed_of_relabel` (proved from the owed `sectorProj_idem`) shows that every label-blind
    operator closes both sectors, so R1..R3 select no sign by a theorem; `active_exchange_eq_swap` (proved) shows the
    record's permutation travel imprints no exchange phase. SIGN is reported as structural, not as a rule outcome.
  * The travel acts on the modes only (`e × id_Bool`); the beat has three travels `e1 e2 e3`.
  * `readOne` is the dilation for `A ^ 3 = A`, covering `A ^ 2 = 1` and `A ^ 2 = P`.
  * The per-site placement has its operator (`siteReadOne`, `siteFrameRead`, `siteLift`, `siteBeatMat`), its
    relabelling and sector (`relabelS`, `sectorProjS`), its closure lemma and its reader theorem, written here.
  * The content is stated on states of the SET (sector states): `walker_sector_record` (the per-walker readers
    record the multiset of eigenvalues), `site_sector_record` (at any `θ`: the factor `cos (3 θ ΔΣ)`, a phase when
    it is `-1`). `walker_N2/N3`, `site_N2/N3` stay as LABELLED controls. `site_pairs_blind_triple_sees` and
    `walker_pairs_see`: the pair-against-triple question, both placements.
  * Q1 reading (b): `ExclModeIdx`, `card_exclMode`, `table_readingB`. The "none" column has its type
    (`CellIdxNone`, `card_cellNone_oneWord`).
  * R3 in two-body form: `pairEncW`, `pairEncW_relabel`, `labelPair_not_relabel`.
  * Removed: `freshProj`, `fresh_not_closed` (it measured "the kept reader leaves its start state", not a fresh
    reader). `fresh_beat_N` is arithmetic only.
MEND 2 (2026-12-19), after a fourth reader attacked mend 1:
  * The reader theorems are staked again on the walk's cell (`WalkMode`, three fine sites, two spins) with the walk's
    travel `walkTravel` between the reads, where occupants meet and separate (`walk_meets_and_separates`):
    `walker_kept_not_divisible_walk`, `site_kept_not_divisible_walk` (N = 2, 3; three site readers per site). The
    per-walker beat is a product over occupants for every travel; the stake says so, and reads the set per walker in
    CONTENT and JOINT.
  * JOINT is a rule: `walker_joint_triple_sees`, `site_joint_triple_sees` (pair marginals of the triple's own state
    against the triple's reader record), control `joint_noread_blind`, plant P-JT (`plant_JT_convicted`, a
    `#guard_msgs` block). `site_pairs_blind_triple_sees` and `walker_pairs_see` stay as labelled controls.
  * Plants written: `plant_H_convicted`, `plant_H_convicted_N2_N3`, `plant_H2_convicted`, `plant_HS_convicted`; their
    link to the operator is owed (`walker_coherence_still`, `site_fresh_record`, with `site_sector_record`).
MEND 3 (2026-12-19), after a fifth reader attacked mend 2:
  * The fifth reader's counterexample holds (computed exactly, `conformance/unify/a9a_local_state/degenerate_joint.mjs`):
    for a read that depends on the site only, the walk's readers end in one state whatever the modes. Kept as owed
    theorems (`siteOnly_kept_fixes_R`, `joint_siteOnly_blind`, the latter JOINT's control on the operator), with
    mend 2's "every `a`" JOINT shown false from it (`walker_joint_siteOnly_false`, `site_joint_siteOnly_false`).
  * The walk statements are staked per class of read operator (`AClass`, `classA`): `spin` (the spin sign), and the
    record's `A = P_on s_n` on one site (`walkOn`) or at every site (`walkAll`), `s_n` along the colour axis
    (`nAxis`). The still-regime statements keep "every diagonal `a`", which no travel can make degenerate.
  * The per-walker admission is a statement: `walker_walk_is_lone` (the set's kept per-walker beat is the lone walker's
    carried to each occupant, `loneCarriedW`). The per-site sharing (MEND 4: shared readers, not a simultaneous meeting) is read against the
    lone walker carried with private readers: `site_walk_not_lone` (`loneCarriedS`); N = 1 is now an instance of each walk reader theorem.
  * The still-regime bound `N + 1 ≤ card M` is for the minus sector only.
  * `pairMargW` is dropped (implied by `pairMargR`); JOINT is `JointSeesW`, `JointSeesS` at a class.
  * P-JT's link to the operator, class `spin` per walker: `walker_spin_record_patterns`.
Elaborated 2026-12-19 with `lake env lean`: 0 errors, 31 `sorry`, each an owed statement below.
OWED (sorry): `sectorProj_idem`, `sectorProj_relabel`, `sector_rank_plus`, `sector_rank_minus`, `sectorProj_ne_one`,
  `frameRead_relabel`, `labelRead_not_relabel`, `beat_sector_closed`, `walker_kept_not_divisible`,
  `walker_noread_divisible`, `walker_sector_record`, `siteBeat_sector_closed`, `site_kept_not_divisible`,
  `site_noread_divisible`, `site_sector_record`, `site_fresh_record`, `walker_coherence_still`,
  `walker_walk_is_lone`, `walker_kept_not_divisible_walk`, `site_kept_not_divisible_walk`, `site_walk_not_lone`,
  `siteOnly_kept_fixes_R`, `walker_joint_triple_sees`, `site_joint_triple_sees`, `joint_noread_blind`,
  `joint_siteOnly_blind`, `pairEnc_relabel`, `pairEncW_relabel`, `labelCharge_not_relabel`,
  `labelPair_not_relabel`, `walker_spin_record_patterns`. `sector_closed_of_relabel` is proved but rests on
  `sectorProj_idem`; `walker_joint_siteOnly_false` and `site_joint_siteOnly_false` are proved but rest on
  `joint_siteOnly_blind`.
-/
import Mathlib
import CIRISHolon.MatrixProduct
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

/-- The reader-free index (the "none" column): the set of `N` occupants' modes, no reader anywhere in the state. -/
abbrev CellIdxNone (rule : IndexRule) (V σ ω : Type) (N : ℕ) := SetIdx (Mode V σ ω) N rule

/-- The "none" column's one-word entries are the sizes of the reader-free type. -/
theorem card_cellNone_oneWord (rule : IndexRule) (V : Type) [Fintype V] [DecidableEq V] (N : ℕ) :
    Fintype.card (CellIdxNone rule V (Fin 2) Unit N) = jointCount rule none (Fintype.card V) [N] := by
  have hM : Fintype.card (Mode V (Fin 2) Unit) = Fintype.card V * 2 := by simp
  cases rule <;>
    simp only [CellIdxNone, card_labelled, card_multiset, card_exclusion, hM, jointCount, ruleCount, localModes,
      siteFactor, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, mul_one, one_mul,
      reduceCtorEq, if_false]

/-- **Q1 reading (b): exclusion on the mode, the per-walker reader bit free.** A set of `N` distinct modes, each
    occupant carrying its own reader bit. Under reading (a) (`SetIdx (M × Bool) N .exclusion`) the bit is part of the
    excluded mode. -/
abbrev ExclModeIdx (M : Type) (N : ℕ) := Σ s : {s : Finset M // s.card = N}, (s.1 → Bool)

theorem card_exclMode (M : Type) [Fintype M] [DecidableEq M] (N : ℕ) :
    Fintype.card (ExclModeIdx M N) = (Fintype.card M).choose N * 2 ^ N := by
  rw [Fintype.card_sigma]
  have h : ∀ s : {s : Finset M // s.card = N}, Fintype.card (s.1 → Bool) = 2 ^ N := by
    intro s
    rw [Fintype.card_fun, Fintype.card_bool, Fintype.card_coe, s.2]
  simp only [h, Finset.sum_const, Finset.card_univ, Fintype.card_finset_len, smul_eq_mul]

/-- The count of reading (b), one word, a cell of `s` fine sites, per walker. -/
def exclModeCount (s n : ℕ) : ℕ := (s * 2).choose n * 2 ^ n

theorem card_exclMode_oneWord (V : Type) [Fintype V] [DecidableEq V] (N : ℕ) :
    Fintype.card (ExclModeIdx (Mode V (Fin 2) Unit) N) = exclModeCount (Fintype.card V) N := by
  rw [card_exclMode]
  simp [exclModeCount]

/-- **The table under Q1 reading (b)**, exclusion, per walker, one word: fine cell N = 1, 2, 3, and the walk's cell
    N = 3. Set beside reading (a)'s 4 / 6 / 4 and 220 (`table_fine`, `table_walk`). -/
theorem table_readingB :
    (exclModeCount 1 1, exclModeCount 1 2, exclModeCount 1 3, exclModeCount 3 3) = (4, 4, 0, 160) := by
  decide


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
    have ha := h a (List.mem_cons_self)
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

/-- LABELLED CONTROL (labelled product eigenstates, not states of the set; for the set see `walker_sector_record`).
    **N = 2, per walker**: any two different pairs of eigenvalues leave orthogonal joint records. -/
theorem walker_N2 (a1 a2 b1 b2 : ℝ) (ha1 : a1 = 1 ∨ a1 = -1) (ha2 : a2 = 1 ∨ a2 = -1)
    (hb1 : b1 = 1 ∨ b1 = -1) (hb2 : b2 = 1 ∨ b2 = -1) (hne : (a1, a2) ≠ (b1, b2)) :
    overlap2 (walkerBeat (Real.pi / 12) a1) (walkerBeat (Real.pi / 12) a2)
      (walkerBeat (Real.pi / 12) b1) (walkerBeat (Real.pi / 12) b2) = 0 := by
  rw [fresh_two, walker_overlap _ _ ha1 hb1, walker_overlap _ _ ha2 hb2]
  by_cases h1 : a1 = b1
  · have h2 : a2 ≠ b2 := fun h => hne (by rw [h1, h])
    rw [cos_quarter_diff _ _ ha2 hb2 h2]; simp
  · rw [cos_quarter_diff _ _ ha1 hb1 h1]; simp

/-- LABELLED CONTROL (as `walker_N2`; it is three copies of `walker_N1` through `fresh_three`, no joint).
    **N = 3, per walker**: any two different triples of eigenvalues leave orthogonal joint records. -/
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

/-- LABELLED CONTROL (for the set see `site_sector_record`).
    **N = 2, per site**: `(+,+)` and `(-,-)` leave records of overlap `-1`: the shared reader does not tell them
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

/-- LABELLED CONTROL (for the set see `site_sector_record`).
    **N = 3, per site**: `(+,+,+)` and `(+,-,-)` (sums 3 and -1) leave records of overlap `-1`; `(+,+,+)` and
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

/-- **Pairs blind, the triple sees (per site, N = 3, at one fine site).** The global flip `(+,+,+)` against
    `(-,-,-)`: each pair's own record (the record a site reader would hold with that pair alone) is the same ray up to
    the sign `-1`, while the triple's records are orthogonal. The analogue of `Core/Third.lean`'s
    `pairwise_blind_to_parity` / `third_sees_parity` on the per-site record. -/
theorem site_pairs_blind_triple_sees :
    overlap (siteBeat (Real.pi / 12) [1, 1]) (siteBeat (Real.pi / 12) [-1, -1]) = -1 ∧
    overlap (siteBeat (Real.pi / 12) [1, 1, 1]) (siteBeat (Real.pi / 12) [-1, -1, -1]) = 0 := by
  refine ⟨site_N2.1, ?_⟩
  rw [site_overlap _ _ (by simp) (by simp),
    show ([1, 1, 1] : List ℝ).sum - ([-1, -1, -1] : List ℝ).sum = 6 by norm_num,
    show Real.pi / 4 * 6 = Real.pi / 2 + Real.pi by ring, Real.cos_add_pi, Real.cos_pi_div_two]
  simp

/-- **Per walker at N = 3 the pairs see what the triple sees** (on records that are orthogonal, as at `π/12`): the
    count `k` of `+` eigenvalues among three occupants, the whole of what a symmetric state's readers record
    (`walker_sector_record`, owed), is fixed by the pair marginal, the counts of ordered pairs of labels with
    `(+,+)`, one `+`, and `(-,-)`. Arithmetic on the counts; it stands on `walker_sector_record`. -/
theorem walker_pairs_see :
    Function.Injective (fun k : Fin 4 =>
      ((k : ℕ) * ((k : ℕ) - 1), 2 * (k : ℕ) * (3 - (k : ℕ)), (3 - (k : ℕ)) * (2 - (k : ℕ)))) := by
  decide


/-- ARITHMETIC ONLY: `(3 sqrt 3 / 8) ^ N ≠ 0`, from `ReadStack.fresh_three_thirds`. It is not a statement about the
    cell or about N occupants (that the N-occupant fresh overlap is this power is not stated here); the fresh reader
    on the cell is `freshBeatW` / `freshBeatS`. -/
theorem fresh_beat_N (N : ℕ) : (3 * Real.sqrt 3 / 8) ^ N ≠ 0 :=
  pow_ne_zero N (fresh_three_thirds.2.1)

/-! ## 5. The sector: what every label-blind operator does (structural), and the space that carries the sign -/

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

/-- An operator that commutes with every relabelling commutes with both sector projectors. -/
theorem comm_sectorProj (ε : Sign) (T : Matrix (Fin N → C) (Fin N → C) ℂ)
    (hT : ∀ π : Equiv.Perm (Fin N), relabelMat π * T = T * relabelMat π) :
    T * sectorProj ε = sectorProj ε * T := by
  unfold sectorProj
  rw [Matrix.mul_smul, Matrix.smul_mul, Finset.mul_sum, Finset.sum_mul]
  congr 1
  refine Finset.sum_congr rfl (fun π _ => ?_)
  rw [Matrix.mul_smul, Matrix.smul_mul, hT π]

/-- OWED. The sector projectors are projectors and commute with every relabelling. -/
theorem sectorProj_idem (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) * sectorProj ε = sectorProj ε := by
  sorry

theorem sectorProj_relabel (ε : Sign) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) = sectorProj ε * relabelMat π := by
  sorry

/-- **STRUCTURAL (the sign is not selected by any label-blind operator).** Every operator that commutes with every
    relabelling leaves BOTH sectors closed. Proved here from `comm_sectorProj` and the owed `sectorProj_idem`. So R1,
    R2, R3 (each a commutation with relabelling) select no sign, for either sign, by this lemma and not by a reading:
    SIGN-OPEN on R1..R3 is this theorem, not a rule outcome. -/
theorem sector_closed_of_relabel (ε : Sign) (T : Matrix (Fin N → C) (Fin N → C) ℂ)
    (hT : ∀ π : Equiv.Perm (Fin N), relabelMat π * T = T * relabelMat π) :
    sectorProj ε * T * (1 - sectorProj ε) = 0 :=
  closed_of_comm _ _ (sectorProj_idem ε) (comm_sectorProj ε T hT)

/-- OWED. **A space that carries the exchange sign**: the plus sector of the labelled amplitudes has the size of the
    multiset index, the minus sector that of the exclusion index. -/
theorem sector_rank_plus :
    (sectorProj .plus : Matrix (Fin N → C) (Fin N → C) ℂ).rank = Fintype.card (SetIdx C N .multiset) := by
  sorry

theorem sector_rank_minus :
    (sectorProj .minus : Matrix (Fin N → C) (Fin N → C) ℂ).rank = Fintype.card (SetIdx C N .exclusion) := by
  sorry

/-- OWED. At two or more occupants and two or more carried modes neither sector projector is the identity. -/
theorem sectorProj_ne_one (ε : Sign) (hN : 2 ≤ N) (hC : 2 ≤ Fintype.card C) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) ≠ 1 := by
  sorry

/-- The free step lifted: each occupant's mode moved by a permutation `e` of the modes. -/
def liftIdx (e : C ≃ C) (f : Fin N → C) : Fin N → C := e ∘ f

omit [Fintype C] [DecidableEq C] in
/-- **R1, holds**: the lifted free step commutes with relabelling, on the index. -/
theorem lift_relabel (e : C ≃ C) (π : Equiv.Perm (Fin N)) (f : Fin N → C) :
    liftIdx e (relabel π f) = relabel π (liftIdx e f) := rfl

/-- The lifted step as a matrix. -/
def liftMat (e : C ≃ C) : Matrix (Fin N → C) (Fin N → C) ℂ :=
  fun x y => if x = liftIdx e y then 1 else 0

omit [Fintype C] in
/-- **STRUCTURAL (the active exchange carries no phase on this space).** The walk's own travel that carries two
    occupants into each other's modes (`e = swap m1 m2`, the record's free step being a permutation of modes) moves
    the labelled amplitude exactly as the passive relabelling `swap 0 1` does, entry for entry, with factor `+1`:
    both are 0/1 matrices. So the record's travel, as a permutation, imprints no exchange sign. A sign could enter
    only through a phase on the travel, which the record's step does not carry (taken as generated:
    `StraightLine.Step1`, `Drive.shiftFn`). -/
theorem active_exchange_eq_swap (m1 m2 : C) (y : Fin 2 → C) :
    (liftMat (Equiv.swap m1 m2) : Matrix (Fin 2 → C) (Fin 2 → C) ℂ) y ![m1, m2] =
      relabelMat (Equiv.swap 0 1) y ![m1, m2] := by
  have h : liftIdx (Equiv.swap m1 m2) ![m1, m2] = relabel (Equiv.swap (0 : Fin 2) 1) ![m1, m2] := by
    funext i
    fin_cases i <;> simp [liftIdx, relabel, Equiv.swap_apply_left, Equiv.swap_apply_right]
  simp only [liftMat, relabelMat, h]

end Amplitudes

/-! ## 6. The read, per walker: the operator, the beat, and the retained view R -/

section Read

variable {M : Type} [Fintype M] [DecidableEq M] {N : ℕ}

/-- The read of occupant `i` on its own kept reader (`perWalker`): `exp (-i θ (A ⊗ σ_x))` on occupant `i` written for
    `A ^ 3 = A`, i.e. `1 - (1 - cos θ) (A A ⊗ 1) - i sin θ (A ⊗ σ_x)`, the identity on the others. It is unitary for
    `A ^ 2 = 1` (ONE_READ1_STAKE.md:92) and for `A ^ 2 = P` a projector (ONE_READ1_STAKE.md:124, ReaderWalks'
    `A ^ 2 = P`); at `A ^ 2 = 1` it is `cos θ - i sin θ (A ⊗ σ_x)`. `A` is one matrix for every occupant. -/
noncomputable def readOne (A : Matrix M M ℂ) (θ : ℝ) (i : Fin N) :
    Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  fun f g => if ∀ j, j ≠ i → f j = g j then
    (if f i = g i then 1 else 0)
      - (1 - Real.cos θ : ℂ) * (A * A) (f i).1 (g i).1 * (if (f i).2 = (g i).2 then 1 else 0)
      - I * (Real.sin θ : ℂ) * A (f i).1 (g i).1 * (if (f i).2 = (g i).2 then 0 else 1)
  else 0

/-- One frame's read on the cell, per walker: every occupant reads its own reader. -/
noncomputable def frameRead (A : Matrix M M ℂ) (θ : ℝ) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  ((List.finRange N).map (readOne A θ)).prod

/-- The same read with a generator that depends on the LABEL: the variant the requirement must refuse. -/
noncomputable def labelRead (A : Fin N → Matrix M M ℂ) (θ : ℝ) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  ((List.finRange N).map (fun i => readOne (A i) θ i)).prod

/-- One frame: the travel `e` on the modes only (the reader bit untouched: `e × id`), then the read. -/
noncomputable def frameW (e : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  frameRead A θ * liftMat (Equiv.prodCongr e (Equiv.refl Bool))

/-- The beat: three frames, each with its own travel. -/
noncomputable def beat (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  frameW e3 A θ * frameW e2 A θ * frameW e1 A θ

/-- The set's modes with every per-walker reader in its start state `false`. -/
def attach0 : Matrix (Fin N → M × Bool) (Fin N → M) ℂ :=
  fun x f => if x = (fun i => (f i, false)) then 1 else 0

/-- **The retained view R**: the state of the set's modes, every per-walker reader traced out. The SAME R is used for
    the kept reader, the fresh reader and the reader-free control, and (as `traceS`) for the per-site reader. -/
def traceW (ρ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  fun f g => ∑ b : Fin N → Bool, ρ (fun i => (f i, b i)) (fun i => (g i, b i))

/-- What R becomes under `U` with the readers started at `false`, KEPT through `U`, and traced only at the end. -/
noncomputable def keptW (U : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  let K : Matrix (Fin N → M × Bool) (Fin N → M) ℂ := U * attach0
  traceW (K * ρ * Kᴴ)

/-- **The fresh description, its own channel**: a NEW reader each frame, traced out after the frame (the Kraus form
    of `Antiparticle.dilatedRead_eq_kraus`, taken as generated). On R it is the per-frame channel applied three
    times: divisible frame to frame BY DEFINITION. -/
noncomputable def freshBeatW (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  keptW (frameW e3 A θ) (keptW (frameW e2 A θ) (keptW (frameW e1 A θ) ρ))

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

/-- OWED, STRUCTURAL (a symmetry lemma, not a reader theorem: it holds for every `A`, `θ`, travel, and with the
    reader factor deleted; it follows from `sector_closed_of_relabel` once R1 and R2 are proved). Each exchange
    sector of the per-walker space is closed over the beat. -/
theorem beat_sector_closed (ε : Sign) (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    (sectorProj ε : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) * beat e1 e2 e3 A θ *
      (1 - sectorProj ε) = 0 := by
  sorry

/-- OWED. **THE READER THEOREM, per walker (closure on R, a statement that can fail).** With the reader KEPT across
    the beat, the reader-free view R of the set does NOT close frame to frame: there is a state of the set in the
    sector `ε` on which the kept beat leaves R different from the fresh description (the per-frame channel three
    times). Regime (M-REGIME): no travel, `A` diagonal with eigenvalues `±1` (`A ^ 2 = 1`), `θ = π/12` per occupant per
    frame (ReadStack's), N = 1, 2, 3, both eigenvalues present, and in the MINUS sector only at least `N + 1` modes
    (MEND 3: the bound is sign-dependent. In the minus sector it is forced: with `N` modes or fewer the sector is one
    state or none and kept equals fresh. In the plus sector a repeated mode is allowed, `(+,...,+)` against
    `(-,...,-)` needs two modes only, and no bound is assumed, so the fine cell's plus sector at N = 2, 3 is staked.)
    This "every `a`" form is kept in the still regime: with no travel every mode's read sum is `3 a(m)`, so no `a`
    with both values gives every mode one record (the fifth reader's degenerate `a` needs the travel). If REFUTED,
    the per-walker reader can be traced frame by frame without changing R: it holds no history R needs. -/
theorem walker_kept_not_divisible (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') (hcard : ε = Sign.minus → N + 1 ≤ Fintype.card M) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → M) (Fin N → M) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)) ρ ≠
      freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12) ρ := by
  sorry

/-- OWED. **The reader-free control, per walker**: the same beat with the reader inert (`θ = 0`) leaves R the same
    kept or fresh, for every state, every travel and every `A`. `walker_kept_not_divisible` must come out different
    from this; if this is REFUTED the definitions of `keptW` and `freshBeatW` are at fault and no rule is read. -/
theorem walker_noread_divisible (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    keptW (beat e1 e2 e3 A 0) ρ = freshBeatW e1 e2 e3 A 0 ρ := by
  sorry

/-- OWED. **The per-walker record on states of the SET (N = 1, 2, 3).** For two labelled mode lists `f`, `g` whose
    sector states are not zero, the kept beat erases R's coherence between the sector states of `f` and of `g` exactly
    when the MULTISETS of their eigenvalues differ. So in a sector state the per-walker readers record the multiset of
    eigenvalues of the set, not each label's bit (`walker_N2`'s `(+,-)` against `(-,+)` is one state of the set).
    Regime as `walker_kept_not_divisible`. -/
theorem walker_sector_record (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (hN : 1 ≤ N ∧ N ≤ 3)
    (f g : Fin N → M)
    (hfg : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) * Matrix.single f g 1 * sectorProj ε ≠ 0) :
    keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12))
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) = 0 ↔
      Finset.univ.val.map (fun i => a (f i)) ≠ Finset.univ.val.map (fun i => a (g i)) := by
  sorry

end Read

/-! ## 7. The read, per site: its operator, closure, the retained view R, and its record on states of the set -/

section PerSite

variable {M V : Type} [Fintype M] [DecidableEq M] [Fintype V] [DecidableEq V] {N : ℕ}

/-- The read of occupant `i` on the kept reader of ITS site (`site : M → V`), shared by the occupants there:
    `1 - (1 - cos θ) A A - i sin θ A ⊗ σ_x` on occupant `i`'s mode and the bit at `site (y.1 i)`, the identity on the
    other occupants and the other site readers. Read with `A` acting within a site. -/
noncomputable def siteReadOne (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) (i : Fin N) :
    Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  fun x y => if (∀ j, j ≠ i → x.1 j = y.1 j) ∧ (∀ v, v ≠ site (y.1 i) → x.2 v = y.2 v) then
    (if x = y then 1 else 0)
      - (1 - Real.cos θ : ℂ) * (A * A) (x.1 i) (y.1 i) * (if x.2 = y.2 then 1 else 0)
      - I * (Real.sin θ : ℂ) * A (x.1 i) (y.1 i) *
          (if x.2 (site (y.1 i)) = y.2 (site (y.1 i)) then 0 else 1)
  else 0

/-- One frame's per-site read: every occupant reads its site's reader, in label order. -/
noncomputable def siteFrameRead (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) :
    Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  ((List.finRange N).map (siteReadOne A θ site)).prod

/-- The travel on the per-site space: the occupants' modes move, the site readers stay. -/
def siteLift (e : M ≃ M) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  fun x y => if x = (liftIdx e y.1, y.2) then 1 else 0

/-- The per-site beat: three frames, travel then read. -/
noncomputable def siteBeatMat (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) :
    Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  (siteFrameRead A θ site * siteLift e3) * (siteFrameRead A θ site * siteLift e2) *
    (siteFrameRead A θ site * siteLift e1)

/-- Relabelling on the per-site space: the occupants are relabelled, the site readers stay in place. -/
def relabelS (π : Equiv.Perm (Fin N)) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  fun x y => if x = (relabel π y.1, y.2) then 1 else 0

noncomputable def sectorProjS (ε : Sign) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  ((N.factorial : ℂ)⁻¹) • ∑ π : Equiv.Perm (Fin N), signC ε π • relabelS π

/-- OWED, STRUCTURAL (a symmetry lemma like `beat_sector_closed`, not a reader theorem). -/
theorem siteBeat_sector_closed (ε : Sign) (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) :
    (sectorProjS ε : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) *
      siteBeatMat e1 e2 e3 A θ site * (1 - sectorProjS ε) = 0 := by
  sorry

def attach0S : Matrix ((Fin N → M) × (V → Bool)) (Fin N → M) ℂ :=
  fun x f => if x = (f, fun _ => false) then 1 else 0

/-- The SAME retained view R: the set's modes, the site readers traced out. -/
def traceS (ρ : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) :
    Matrix (Fin N → M) (Fin N → M) ℂ :=
  fun f g => ∑ b : V → Bool, ρ (f, b) (g, b)

noncomputable def keptS (U : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  let K : Matrix ((Fin N → M) × (V → Bool)) (Fin N → M) ℂ := U * attach0S
  traceS (K * ρ * Kᴴ)

noncomputable def freshBeatS (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) (site : M → V)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  keptS (siteFrameRead A θ site * siteLift e3)
    (keptS (siteFrameRead A θ site * siteLift e2) (keptS (siteFrameRead A θ site * siteLift e1) ρ))

/-- OWED. **THE READER THEOREM, per site (closure on the same R).** At one fine site (`V = Unit`), the kept shared
    reader leaves R different from the fresh description on some sector state. Regime as
    `walker_kept_not_divisible`. Under exclusion with one word at the fine cell (2 modes) the minus-sector hypothesis
    `N + 1 ≤ card M` fails at N = 2, 3: R there is one state or none and nothing can be told apart. The plus sector
    carries no bound (MEND 3). -/
theorem site_kept_not_divisible (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') (hcard : ε = Sign.minus → N + 1 ≤ Fintype.card M) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → M) (Fin N → M) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (V := Unit)
        (siteBeatMat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)
          (fun _ => ())) ρ ≠
      freshBeatS (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)
        (fun _ => ()) ρ := by
  sorry

/-- OWED. **The reader-free control, per site** (`θ = 0`). -/
theorem site_noread_divisible (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (site : M → V)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    keptS (siteBeatMat e1 e2 e3 A 0 site) ρ = freshBeatS e1 e2 e3 A 0 site ρ := by
  sorry

/-- OWED. **The per-site record on states of the SET, at any turn `θ` (both normalisations: `π/12` per occupant,
    or `π/(12 N)` shared).** At one fine site, the kept beat multiplies R's coherence between the sector states of `f`
    and `g` by `cos (3 θ (Σ a∘f - Σ a∘g))`. At `θ = π/12` that is 0 when the sums differ by 2 modulo 4, and `-1` when
    they differ by 4: a phase imprinted between the two branches, not only "not told apart". -/
theorem site_sector_record (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (f g : Fin N → M) :
    keptS (V := Unit)
        (siteBeatMat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ (fun _ => ()))
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (3 * θ * (∑ i, a (f i) - ∑ i, a (g i))) : ℂ) • (sectorProj ε * Matrix.single f g 1 * sectorProj ε) := by
  sorry

/-- OWED. **The per-site fresh channel on states of the SET, at one fine site, at any turn `θ`**: three frames, a new
    reader each frame, multiply R's coherence between the sector states of `f` and `g` by
    `cos (θ (Σ a∘f - Σ a∘g)) ^ 3`. With `site_sector_record` this is the link from plant P-HS's arithmetic to the
    operator. -/
theorem site_fresh_record (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (f g : Fin N → M) :
    freshBeatS (V := Unit) (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ
        (fun _ => ()) (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (θ * (∑ i, a (f i) - ∑ i, a (g i))) ^ 3 : ℂ) •
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) := by
  sorry

end PerSite

/-- OWED. **The per-walker coherence of the planted witness (the link from plants P-H and P-H2 to the operator).**
    No travel, `A` diagonal `±1`, any turn `θ`, N occupants all on eigenvalue `+1` in `f` and all on `-1` in `g`:
    the kept beat multiplies R's coherence between their sector states by `cos (6 θ) ^ N`, the fresh channel by
    `cos (2 θ) ^ (3 N)`. -/
theorem walker_coherence_still {M : Type} [Fintype M] [DecidableEq M] {N : ℕ} (ε : Sign) (a : M → ℝ)
    (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (f g : Fin N → M) (hf : ∀ i, a (f i) = 1) (hg : ∀ i, a (g i) = -1) :
    keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ)
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (6 * θ) ^ N : ℂ) • (sectorProj ε * Matrix.single f g 1 * sectorProj ε) ∧
    freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (2 * θ) ^ (3 * N) : ℂ) • (sectorProj ε * Matrix.single f g 1 * sectorProj ε) := by
  sorry

/-! ## 7b. The walk's cell: three fine sites, the walk's travel, occupants that meet and separate inside the beat

MEND 2 (a fourth reader, 2026-12-19). The reader theorems of sections 6 and 7 have no travel, so their beat is one
rotation by `3 θ` and per walker at N = 2, 3 it is N copies of N = 1; the per-site one is at one fine site, where
exclusion at N = 2, 3 leaves R one-dimensional. Here they are stated again on the walk's cell (three fine sites, one
of each copy, two spins: 6 modes) with the walk's travel between the reads: spin `0` moves one site forward, spin `1`
one site back, so two occupants of opposite spin meet at a site and separate inside the beat, and per site they
share, then leave, a site's reader.

MEND 3 (a fifth reader, 2026-12-19). Mend 2 staked the walk statements for EVERY diagonal `±1` `a` with both values.
A site-degenerate `a` (a function of the site only) refutes both JOINT statements: every mode's orbit covers the three
sites once a beat, so every occupant's read sum is `Σ_v a(v)`, the readers end in ONE state whatever the modes, and
their record is blind (`joint_siteOnly_blind`, owed; computed exactly in
`conformance/unify/a9a_local_state/degenerate_joint.mjs` before staking, so SEEN). That finding is kept as a theorem
and becomes JOINT's control on the operator. The walk statements are now staked per CLASS of read operator
(`AClass`), each a named matrix: the spin sign (the paper forecast's `A`, diagonal, commuting with the travel), and
two forms of the record's own read `A = P_on s_n` (ReaderWalks; ONE_READ1_STAKE.md floor 4): `s_n` the spin along the
colour axis `n = ±(1,1,1)/sqrt 3`, which meets the walk's one hop axis at `n·z = 1/sqrt 3` (azimuth free, A2; taken
real, `n_y = 0`, the T-even class), with `P_on` the projector on one class of sites (one fine site of the walk's
cell: `walkOn`) or the identity (`A ^ 2 = 1`, ONE_READ1_STAKE.md:92 and ReadStack's read at every frame:
`walkAll`). Which class is the walk's is the research lead's ruling (the stake's Q3). -/

/-- A mode of the walk's cell: one of three fine sites, a spin. One word, not written. -/
abbrev WalkMode := Fin 3 × Fin 2

/-- **The walk's travel on the walk's cell**: the conditional shift, written as a permutation of the modes. Spin `0`
    moves one site forward, spin `1` one site back, cyclically on the three sites; the spin is untouched. -/
def walkTravel : WalkMode ≃ WalkMode where
  toFun m := (if m.2 = 0 then m.1 + 1 else m.1 - 1, m.2)
  invFun m := (if m.2 = 0 then m.1 - 1 else m.1 + 1, m.2)
  left_inv := by
    rintro ⟨s, t⟩
    fin_cases s <;> fin_cases t <;> rfl
  right_inv := by
    rintro ⟨s, t⟩
    fin_cases s <;> fin_cases t <;> rfl

/-- The travel is not trivial on the cell: every mode changes site every frame, and two occupants of opposite spin
    started at sites 0 and 2 are at ONE site (site 1) after one frame and at two different sites after the next.
    Inside a beat of three frames they meet and separate. -/
theorem walk_meets_and_separates :
    (∀ m : WalkMode, (walkTravel m).1 ≠ m.1) ∧
    (walkTravel (0, 0)).1 = (walkTravel (2, 1)).1 ∧
    (walkTravel (walkTravel (0, 0))).1 ≠ (walkTravel (walkTravel (2, 1))).1 := by
  decide

/-- MEND 3. Every mode's orbit under the travel visits each of the three sites exactly once in a beat (after the
    first, second and third travel), and returns to its start. This is why a site-only `a` gives every mode one read
    sum, and why a lone occupant meets each site reader once a beat. -/
theorem walk_orbit_covers :
    (∀ m : WalkMode, walkTravel (walkTravel (walkTravel m)) = m) ∧
    (∀ m : WalkMode, ∀ v : Fin 3, (walkTravel m).1 = v ∨ (walkTravel (walkTravel m)).1 = v ∨
      (walkTravel (walkTravel (walkTravel m))).1 = v) := by
  decide

/-- MEND 3. The per-walker beat of the walk's cell at a read operator `A` (one matrix for every occupant): the walk's
    travel before each of the three reads, `θ = π/12`. -/
noncomputable def walkBeatW {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) :
    Matrix (Fin N → WalkMode × Bool) (Fin N → WalkMode × Bool) ℂ :=
  beat walkTravel walkTravel walkTravel A (Real.pi / 12)

/-- MEND 3. The per-site beat of the walk's cell at `A`: three site readers, one at each fine site; an occupant reads
    the reader of the site it is at after the travel. -/
noncomputable def walkBeatS {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) :
    Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ :=
  siteBeatMat walkTravel walkTravel walkTravel A (Real.pi / 12) Prod.fst

/-! ### The classes of read operator on the walk's cell (MEND 3) -/

/-- The spin sign: `+1` on spin `0` (the forward mover), `-1` on spin `1`. -/
def spinSign (m : WalkMode) : ℝ := if m.2 = 0 then 1 else -1

/-- The fifth reader's site-degenerate `a`: `+1` at site 0, `-1` at sites 1 and 2, on both spins. -/
def aDeg (m : WalkMode) : ℝ := if m.1 = 0 then 1 else -1

/-- The spin along the colour axis, in the basis where the walk's travel is a permutation (spin `0` = `+z`, the hop
    axis): `n·z = 1/sqrt 3` (the colour axis `(1,1,1)/sqrt 3` against one hop axis), the rest along `x`
    (azimuth free by ONE_READ1_STAKE.md's A2, since the conditional shift commutes with turns about `z`; `n_y = 0`
    keeps the read in the T-even class `C_T`). Eigenvalues `±1`. -/
noncomputable def nAxis : Matrix (Fin 2) (Fin 2) ℂ :=
  !![((1 / Real.sqrt 3 : ℝ) : ℂ), ((Real.sqrt (2 / 3) : ℝ) : ℂ);
     ((Real.sqrt (2 / 3) : ℝ) : ℂ), ((-(1 / Real.sqrt 3) : ℝ) : ℂ)]

/-- The classes of read operator each walk statement is staked at. `spin`: the spin sign, diagonal, the `A` of the
    paper forecast; it commutes with the travel (a read along the hop axis). `walkOn`: the record's
    `A = P_on s_n` (ReaderWalks, `A ^ 2 = P`; ONE_READ1_STAKE.md:124, floor 4), `P_on` on ONE fine site of the cell
    (site 0; the three are alike under the cell's translation, which commutes with the travel). `walkAll`: the
    record's `A = s_n` at every site (`A ^ 2 = 1`, ONE_READ1_STAKE.md:92; ReadStack's read at every frame). -/
inductive AClass
  | spin
  | walkOn
  | walkAll
  deriving DecidableEq, Fintype

/-- The read operator of each class. -/
noncomputable def classA : AClass → Matrix WalkMode WalkMode ℂ
  | .spin => diagonal (fun m => (spinSign m : ℂ))
  | .walkOn => fun m m' => if m.1 = 0 ∧ m'.1 = 0 then nAxis m.2 m'.2 else 0
  | .walkAll => fun m m' => if m.1 = m'.1 then nAxis m.2 m'.2 else 0

/-! ### The lone walker carried to `N` occupants (MEND 3: the comparison with N = 1) -/

/-- The lone walker's kept per-walker beat as a map from its start mode to its mode and reader. -/
noncomputable def loneKW (A : Matrix WalkMode WalkMode ℂ) : Matrix (WalkMode × Bool) WalkMode ℂ :=
  fun x m => (walkBeatW (N := 1) A * (attach0 : Matrix (Fin 1 → WalkMode × Bool) (Fin 1 → WalkMode) ℂ))
    (fun _ => x) (fun _ => m)

/-- **The lone walker's kept per-walker beat carried to each of `N` occupants**, each with its own reader, and R
    read after it. -/
noncomputable def loneCarriedW {N : ℕ} (A : Matrix WalkMode WalkMode ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ :=
  fun f g => ∑ b : Fin N → Bool, ∑ f' : Fin N → WalkMode, ∑ g' : Fin N → WalkMode,
    (∏ i, loneKW A (f i, b i) (f' i)) * ρ f' g' * star (∏ i, loneKW A (g i, b i) (g' i))

/-- The lone walker's kept per-site beat (three site readers) as a map from its start mode. -/
noncomputable def loneKS (A : Matrix WalkMode WalkMode ℂ) : Matrix (WalkMode × (Fin 3 → Bool)) WalkMode ℂ :=
  fun x m => (walkBeatS (N := 1) A *
    (attach0S : Matrix ((Fin 1 → WalkMode) × (Fin 3 → Bool)) (Fin 1 → WalkMode) ℂ)) (fun _ => x.1, x.2) (fun _ => m)

/-- **The lone walker's kept per-site beat carried to each of `N` occupants**: each occupant with its OWN three site
    readers, so no two occupants ever share a reader. What the set's per-site beat adds to this is the
    sharing of readers (MEND 4: not simultaneity; every mode visits every site once a beat and diagonal reads commute). -/
noncomputable def loneCarriedS {N : ℕ} (A : Matrix WalkMode WalkMode ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ :=
  fun f g => ∑ b : Fin N → Fin 3 → Bool, ∑ f' : Fin N → WalkMode, ∑ g' : Fin N → WalkMode,
    (∏ i, loneKS A (f i, b i) (f' i)) * ρ f' g' * star (∏ i, loneKS A (g i, b i) (g' i))

/-- OWED, STRUCTURAL (the admission of the fifth reader's hole 2, as a statement). **Per walker the set's kept beat is
    the lone walker's carried to each occupant**, for every `A`, every `N` and every state: `readOne A θ i` acts on
    occupant `i` and its reader alone and the lifted travel moves each occupant by the same `e`. So every per-walker
    READER instance at N = 2, 3 is the lone walker's result repeated, and says nothing about the set. If REFUTED, a
    definition is at fault (CONTROL-BROKEN). -/
theorem walker_walk_is_lone {N : ℕ} (A : Matrix WalkMode WalkMode ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptW (walkBeatW A) ρ = loneCarriedW A ρ := by
  sorry

/-! ### The reader theorems on the walk's cell, per class (MEND 3) -/

/-- OWED. **THE READER THEOREM, per walker, on the walk's cell with the walk's travel, at the class `c` (N = 1, 2,
    3).** On some state of the set in the sector `ε`, the kept beat leaves R different from the fresh channel with the
    same travels. N = 1 is the lone walker; by `walker_walk_is_lone` N = 2, 3 carry it to each occupant. -/
theorem walker_kept_not_divisible_walk {N : ℕ} (ε : Sign) (c : AClass) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (walkBeatW (classA c)) ρ ≠
      freshBeatW walkTravel walkTravel walkTravel (classA c) (Real.pi / 12) ρ := by
  sorry

/-- OWED. **THE READER THEOREM, per site, on the walk's cell with the walk's travel, at the class `c` (N = 1, 2, 3).**
    Three site readers; occupants move between them, meet at a site and share its reader, then separate. On some
    sector state the kept site readers leave R different from the fresh channel. N = 1 is the CONTROL at the same
    `A`: a lone walker meets each site reader once a beat (`walk_orbit_covers`), yet two branches of it can meet one
    reader at different frames, so N = 1 can already separate kept from fresh; what N = 2, 3 add is read by
    `site_walk_not_lone`. -/
theorem site_kept_not_divisible_walk {N : ℕ} (ε : Sign) (c : AClass) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA c)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA c) (Real.pi / 12) Prod.fst ρ := by
  sorry

/-- OWED. **THE SHARING, per site, at the class `c` (N = 2, 3): what N = 2, 3 show that N = 1 does not.** (MEND 4:
    renamed from "the meeting"; it tests SHARED readers, not that occupants are at a site at once, and the theorem's
    name stays.) On some
    sector state the set's kept per-site beat leaves R different from the lone walker's kept beat carried to each
    occupant with readers of its own. PROVED: occupants that share a site reader leave a record of the set that no
    lone walker's leaves. REFUTED: on this cell the shared readers act on R as private ones do. -/
theorem site_walk_not_lone {N : ℕ} (ε : Sign) (c : AClass) (hN : 2 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA c)) ρ ≠ loneCarriedS (classA c) ρ := by
  sorry

/-- OWED, THE FIFTH READER'S FINDING, kept (the site-degenerate class, part 1). For every `a` that is a function of
    the site only, the kept beat on the walk's cell leaves R unchanged, per walker and per site, every `N`: each
    occupant's read sum is `Σ_v a(v)` whatever its mode, so the readers end in one state and the modes return.
    Computed exactly before staking (`degenerate_joint.mjs`, N = 1, 2, 3, both placements, two rational turns and
    `π/12` in floating point): SEEN. -/
theorem siteOnly_kept_fixes_R {N : ℕ} (a : WalkMode → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hsite : ∀ m m' : WalkMode, m.1 = m'.1 → a m = a m') (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptW (walkBeatW (diagonal (fun m => (a m : ℂ)))) ρ = ρ ∧
    keptS (walkBeatS (diagonal (fun m => (a m : ℂ)))) ρ = ρ := by
  sorry

/-! ## 7c. The joint: pair marginals of the triple's own state against the triple's reader record (rule JOINT) -/

section Joint

open scoped ComplexOrder

variable {M V : Type} [Fintype M] [DecidableEq M] [Fintype V] [DecidableEq V]

/-- The whole state after the kept per-walker beat, readers not traced: `K ρ Kᴴ`, `K = U * attach0`. -/
noncomputable def keptStateW {N : ℕ} (U : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  let K : Matrix (Fin N → M × Bool) (Fin N → M) ℂ := U * attach0
  K * ρ * Kᴴ

/-- The whole state after the kept per-site beat, site readers not traced. -/
noncomputable def keptStateS {N : ℕ} (U : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  let K : Matrix ((Fin N → M) × (V → Bool)) (Fin N → M) ℂ := U * attach0S
  K * ρ * Kᴴ

/-- **The triple's reader record, per walker**: the three readers' joint state, every mode traced. -/
def readersW (Φ : Matrix (Fin 3 → M × Bool) (Fin 3 → M × Bool) ℂ) : Matrix (Fin 3 → Bool) (Fin 3 → Bool) ℂ :=
  fun b b' => ∑ f : Fin 3 → M, Φ (fun i => (f i, b i)) (fun i => (f i, b' i))

/-- **The pair marginal of the triple's own sector state on the modes** (occupant `k` traced out of R's input).
    MEND 3: mend 2's second pair marginal `pairMargW` (after the kept beat, readers in) is dropped: per walker the
    kept beat is a product of one isometry per occupant (`walker_walk_is_lone`), so tracing occupant `k` with its
    reader after it gives the two others' isometries applied to `pairMargR k ρ`, and its equality follows from
    `pairMargR`'s. It added nothing. -/
def pairMargR (k : Fin 3) (ρ : Matrix (Fin 3 → M) (Fin 3 → M) ℂ) : Matrix (Fin 2 → M) (Fin 2 → M) ℂ :=
  fun x y => ∑ c : M, ρ (Fin.insertNth (α := fun _ => M) k c x) (Fin.insertNth (α := fun _ => M) k c y)

/-- **The triple's reader record, per site**: the site readers' joint state, every mode traced. -/
def readersS {N : ℕ} (Φ : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) :
    Matrix (V → Bool) (V → Bool) ℂ :=
  fun b b' => ∑ f : Fin N → M, Φ (f, b) (f, b')

end Joint

open scoped ComplexOrder in
/-- MEND 3. **JOINT, per walker, at a read operator `A`**: two states of the set of three occupants in the sector `ε`
    (positive, trace one) whose pair marginals are equal for every pair, while the triple's reader record after the
    kept beat differs. -/
def JointSeesW (A : Matrix WalkMode WalkMode ℂ) (ε : Sign) : Prop :=
  ∃ ρ ρ' : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ,
    ρ.PosSemidef ∧ ρ'.PosSemidef ∧ ρ.trace = 1 ∧ ρ'.trace = 1 ∧
    sectorProj ε * ρ * sectorProj ε = ρ ∧ sectorProj ε * ρ' * sectorProj ε = ρ' ∧
    (∀ k, pairMargR k ρ = pairMargR k ρ') ∧
    readersW (keptStateW (walkBeatW A) ρ) ≠ readersW (keptStateW (walkBeatW A) ρ')

open scoped ComplexOrder in
/-- MEND 3. **JOINT, per site, at a read operator `A`**: the same, with the three site readers' record. (A per-site
    pair marginal cannot keep "its" readers: the site readers are no occupant's. So per site the pairs are the pair
    marginals of the set's state, and the record is the readers' one.) -/
def JointSeesS (A : Matrix WalkMode WalkMode ℂ) (ε : Sign) : Prop :=
  ∃ ρ ρ' : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ,
    ρ.PosSemidef ∧ ρ'.PosSemidef ∧ ρ.trace = 1 ∧ ρ'.trace = 1 ∧
    sectorProj ε * ρ * sectorProj ε = ρ ∧ sectorProj ε * ρ' * sectorProj ε = ρ' ∧
    (∀ k, pairMargR k ρ = pairMargR k ρ') ∧
    readersS (keptStateS (walkBeatS A) ρ) ≠ readersS (keptStateS (walkBeatS A) ρ')

/-- OWED. **JOINT, per walker, on the walk's cell with the walk's travel (N = 3), at the class `c`.** PROVED: the kept
    readers hold a three-body record no pair holds. REFUTED: at that class, the pairs fix the triple's reader record. -/
theorem walker_joint_triple_sees (ε : Sign) (c : AClass) : JointSeesW (classA c) ε := by
  sorry

/-- OWED. **JOINT, per site, on the walk's cell with the walk's travel (N = 3), at the class `c`.** PROVED: the shared
    site readers hold a three-body record of the set that no pair of the set holds. REFUTED: the pairs fix it. -/
theorem site_joint_triple_sees (ε : Sign) (c : AClass) : JointSeesS (classA c) ε := by
  sorry

/-- OWED. **The JOINT controls: with the reader inert (`θ = 0`) no reader record can tell any two states apart**,
    per walker and per site, on the walk's cell, every `A`. If REFUTED the record maps are at fault and JOINT is not
    read. -/
theorem joint_noread_blind (A : Matrix WalkMode WalkMode ℂ) (ρ ρ' : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ)
    (h1 : ρ.trace = 1) (h1' : ρ'.trace = 1) :
    readersW (keptStateW (beat walkTravel walkTravel walkTravel A 0) ρ) =
      readersW (keptStateW (beat walkTravel walkTravel walkTravel A 0) ρ') ∧
    readersS (keptStateS (siteBeatMat walkTravel walkTravel walkTravel A 0 Prod.fst) ρ) =
      readersS (keptStateS (siteBeatMat walkTravel walkTravel walkTravel A 0 Prod.fst) ρ') := by
  sorry

/-- OWED, THE FIFTH READER'S FINDING, kept (the site-degenerate class, part 2), and JOINT's control on the operator
    with the reader ACTIVE (`θ = π/12`). **For a read that depends on the site only, the joint is not seen**: per walker
    and per site, the triple's reader record after the kept beat is the same for every trace-one state. Computed
    exactly before staking (`degenerate_joint.mjs`): SEEN. If REFUTED, the record maps or the beat are at fault
    (CONTROL-BROKEN). -/
theorem joint_siteOnly_blind (a : WalkMode → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hsite : ∀ m m' : WalkMode, m.1 = m'.1 → a m = a m')
    (ρ ρ' : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) (h1 : ρ.trace = 1) (h1' : ρ'.trace = 1) :
    readersW (keptStateW (walkBeatW (diagonal (fun m => (a m : ℂ)))) ρ) =
      readersW (keptStateW (walkBeatW (diagonal (fun m => (a m : ℂ)))) ρ') ∧
    readersS (keptStateS (walkBeatS (diagonal (fun m => (a m : ℂ)))) ρ) =
      readersS (keptStateS (walkBeatS (diagonal (fun m => (a m : ℂ)))) ρ') := by
  sorry

lemma aDeg_pm (m : WalkMode) : aDeg m = 1 ∨ aDeg m = -1 := by
  unfold aDeg; split_ifs <;> simp

lemma aDeg_site (m m' : WalkMode) (h : m.1 = m'.1) : aDeg m = aDeg m' := by
  unfold aDeg; rw [h]

/-- PROVED FROM THE OWED `joint_siteOnly_blind`. **Mend 2's "every `a`" JOINT, per walker, is false**: at the fifth
    reader's `aDeg` (both values, site only) no two states have different records. -/
theorem walker_joint_siteOnly_false (ε : Sign) : ¬ JointSeesW (diagonal (fun m => (aDeg m : ℂ))) ε := by
  rintro ⟨ρ, ρ', -, -, h1, h1', -, -, -, hne⟩
  exact hne (joint_siteOnly_blind aDeg aDeg_pm aDeg_site ρ ρ' h1 h1').1

/-- PROVED FROM THE OWED `joint_siteOnly_blind`. The same, per site. -/
theorem site_joint_siteOnly_false (ε : Sign) : ¬ JointSeesS (diagonal (fun m => (aDeg m : ℂ))) ε := by
  rintro ⟨ρ, ρ', -, -, h1, h1', -, -, -, hne⟩
  exact hne (joint_siteOnly_blind aDeg aDeg_pm aDeg_site ρ ρ' h1 h1').2

/-! ## 8. The encounter: the requirement R3 and its failure, in one-body and in two-body form -/

section Encounter

variable {M : Type} [Fintype M] [DecidableEq M] {N : ℕ}

/-- Occupant `i`'s copy of a one-occupant operator `s` on the labelled index. -/
def onOne (s : Matrix M M ℂ) (i : Fin N) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  fun f g => if ∀ j, j ≠ i → f j = g j then s (f i) (g i) else 0

/-- The pair-additive encounter in `ContactDensity.pairs`' form with ONE `s` for every occupant (a CHOICE: the record's
    `pairs` takes label-dependent `s`), lifted: `Σ_{i ≠ j} s_i s_j`. -/
def pairEnc (s : Matrix M M ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  ∑ i, ∑ j, if i = j then 0 else onOne s i * onOne s j

/-- The pair `(i, j)`'s copy of a two-body operator `W` on `M × M`. -/
def onTwo (W : Matrix (M × M) (M × M) ℂ) (i j : Fin N) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  fun f g => if ∀ k, k ≠ i → k ≠ j → f k = g k then W (f i, f j) (g i, g j) else 0

/-- A two-body encounter, one `W` for every ordered pair: `Σ_{i ≠ j} W_{ij}`. -/
def pairEncW (W : Matrix (M × M) (M × M) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  ∑ i, ∑ j, if i = j then 0 else onTwo W i j

/-- The same with `W` depending on the labels of the pair: the variant the requirement must refuse. -/
def pairEncLab (W : Fin N → Fin N → Matrix (M × M) (M × M) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  ∑ i, ∑ j, if i = j then 0 else onTwo (W i j) i j

/-- OWED. **R3, one-body form**: the encounter with one `s` commutes with relabelling. -/
theorem pairEnc_relabel (s : Matrix M M ℂ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (pairEnc s : Matrix (Fin N → M) (Fin N → M) ℂ) = pairEnc s * relabelMat π := by
  sorry

/-- OWED. **R3, two-body form**: one `W` for every ordered pair commutes with relabelling. -/
theorem pairEncW_relabel (W : Matrix (M × M) (M × M) ℂ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (pairEncW W : Matrix (Fin N → M) (Fin N → M) ℂ) = pairEncW W * relabelMat π := by
  sorry

/-- OWED. **R3 can fail, one-body**: a charge fixed to the LABEL, the word not carried, at N = 2. -/
theorem labelCharge_not_relabel :
    ∃ q : Fin 2 → ℂ, q 0 ≠ q 1 ∧
      relabelMat (Equiv.swap 0 1) * (diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ))) ≠
      diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ)) * relabelMat (Equiv.swap 0 1) := by
  sorry

/-- OWED. **R3 can fail, two-body, on encounter form**: a `W` that depends on the pair's labels, at N = 3. -/
theorem labelPair_not_relabel :
    ∃ W : Fin 3 → Fin 3 → Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ,
      relabelMat (Equiv.swap 0 1) * (pairEncLab W : Matrix (Fin 3 → Fin 2) (Fin 3 → Fin 2) ℂ) ≠
      pairEncLab W * relabelMat (Equiv.swap 0 1) := by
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
error: Tactic `decide` proved that the proposition
  jointCount IndexRule.exclusion (some ReaderPlace.perWalker) 1 [3] = 0
is false
-/
#guard_msgs in
example : jointCount .exclusion (some .perWalker) 1 [3] = 0 := by decide

/--
error: Tactic `decide` proved that the proposition
  jointCount IndexRule.exclusion (some ReaderPlace.perSite) 1 [2] =
    jointCount IndexRule.exclusion (some ReaderPlace.perWalker) 1 [2]
is false
-/
#guard_msgs in
example : jointCount .exclusion (some .perSite) 1 [2] = jointCount .exclusion (some .perWalker) 1 [2] := by decide

/--
error: Tactic `decide` proved that the proposition
  jointCount IndexRule.exclusion none 3 [3] = jointCount IndexRule.exclusion none 1 [3]
is false
-/
#guard_msgs in
example : jointCount .exclusion none 3 [3] = jointCount .exclusion none 1 [3] := by decide


/-- P-P (Q1 reading (b) copied from reading (a)): exclusion per walker, one-word triple at the fine cell, the count
    with the reader bit free claimed equal to the count with the bit excluded. 0 against 4. -/
theorem plant_P_convicted : exclModeCount 1 3 ≠ jointCount .exclusion (some .perWalker) 1 [3] := by decide

/--
error: Tactic `decide` proved that the proposition
  exclModeCount 1 3 = jointCount IndexRule.exclusion (some ReaderPlace.perWalker) 1 [3]
is false
-/
#guard_msgs in
example : exclModeCount 1 3 = jointCount .exclusion (some .perWalker) 1 [3] := by decide

/-! MEND 2: the reader plants written now (P-H, P-H2 per walker at N = 2 and 3; P-HS per site at N = 2 and 3), and
the joint plant P-JT. Each is a negation theorem; P-JT also fails in its own `#guard_msgs` block. P-H, P-H2, P-HS
convict the false claim on the coherence of the planted witness; the link from that coherence to the operator is
the owed `walker_coherence_still` (per walker) and `site_sector_record` with `site_fresh_record` (per site). -/

lemma cos_pi_div_six_pow_ne_zero (n : ℕ) : Real.cos (Real.pi / 6) ^ n ≠ 0 := by
  rw [Real.cos_pi_div_six]
  exact pow_ne_zero _ (div_pos (Real.sqrt_pos.2 (by norm_num)) two_pos).ne'

/-- P-H (the kept per-walker reader claimed divisible on R): on the witness (`N` occupants on `+1` against `N` on
    `-1`, no travel, `θ = π/12`), the kept coherence `cos (6 θ) ^ N` claimed equal to the fresh `cos (2 θ) ^ (3 N)`.
    0 against `(sqrt 3 / 2) ^ (3 N)`, at N = 1, 2, 3. -/
theorem plant_H_convicted (N : ℕ) (hN : 1 ≤ N) :
    Real.cos (6 * (Real.pi / 12)) ^ N ≠ Real.cos (2 * (Real.pi / 12)) ^ (3 * N) := by
  rw [show 6 * (Real.pi / 12) = Real.pi / 2 by ring, Real.cos_pi_div_two, zero_pow (by omega),
    show 2 * (Real.pi / 12) = Real.pi / 6 by ring]
  exact (cos_pi_div_six_pow_ne_zero _).symm

theorem plant_H_convicted_N2_N3 :
    Real.cos (6 * (Real.pi / 12)) ^ 2 ≠ Real.cos (2 * (Real.pi / 12)) ^ 6 ∧
    Real.cos (6 * (Real.pi / 12)) ^ 3 ≠ Real.cos (2 * (Real.pi / 12)) ^ 9 :=
  ⟨plant_H_convicted 2 (by norm_num), plant_H_convicted 3 (by norm_num)⟩

/-- P-H2 (the reader-free control computed with the reader active): at `θ = 0` kept and fresh agree on the witness
    (the control's outcome), and at `θ = π/12` the same claim is false (the control CAN fail), N = 2 and 3. -/
theorem plant_H2_convicted :
    (Real.cos (6 * 0) ^ 2 = Real.cos (2 * 0) ^ 6 ∧ Real.cos (6 * 0) ^ 3 = Real.cos (2 * 0) ^ 9) ∧
    (Real.cos (6 * (Real.pi / 12)) ^ 2 ≠ Real.cos (2 * (Real.pi / 12)) ^ 6 ∧
      Real.cos (6 * (Real.pi / 12)) ^ 3 ≠ Real.cos (2 * (Real.pi / 12)) ^ 9) :=
  ⟨by simp, plant_H_convicted_N2_N3⟩

/-- P-HS (the kept per-site reader claimed divisible on R, one fine site, `θ = π/12`): at N = 2 the witness `(+,+)`
    against `(-,-)` (sums differ by 4): kept `cos (3 θ 4) = -1` against fresh `cos (θ 4) ^ 3 = 1/8`; at N = 3 the
    witness `(+,+,+)` against `(+,+,-)` (sums differ by 2): kept `cos (3 θ 2) = 0` against `cos (θ 2) ^ 3 ≠ 0`. -/
theorem plant_HS_convicted :
    Real.cos (3 * (Real.pi / 12) * 4) ≠ Real.cos (Real.pi / 12 * 4) ^ 3 ∧
    Real.cos (3 * (Real.pi / 12) * 2) ≠ Real.cos (Real.pi / 12 * 2) ^ 3 := by
  constructor
  · rw [show 3 * (Real.pi / 12) * 4 = Real.pi by ring, Real.cos_pi,
      show Real.pi / 12 * 4 = Real.pi / 3 by ring, Real.cos_pi_div_three]
    norm_num
  · rw [show 3 * (Real.pi / 12) * 2 = Real.pi / 2 by ring, Real.cos_pi_div_two,
      show Real.pi / 12 * 2 = Real.pi / 6 by ring]
    exact (cos_pi_div_six_pow_ne_zero 3).symm

/-- Bit `i` of a pattern `x` of three reader bits. -/
def bit3 (x : Fin 8) (i : Fin 3) : Bool := (x.val / 2 ^ i.val) % 2 == 1

/-- The number of `true` bits of a pattern. -/
def ones3 (x : Fin 8) : ℕ := ((List.finRange 3).filter (fun i => bit3 x i)).length

/-- A diagonal record of three readers as a weight on the eight patterns: all patterns with an even number of
    `true` bits, weight 1 each; and all with an odd number. -/
def evenRec (x : Fin 8) : ℕ := if ones3 x % 2 = 0 then 1 else 0
def oddRec (x : Fin 8) : ℕ := if ones3 x % 2 = 1 then 1 else 0

/-- The pair marginal of a diagonal record: reader `k` summed out; the pattern `p`'s bit `k` is ignored. -/
def pairMarg8 (k : Fin 3) (w : Fin 8 → ℕ) (p : Fin 8) : ℕ :=
  (((List.finRange 8).filter (fun x => (List.finRange 3).all (fun i => i == k || bit3 x i == bit3 p i))).map w).sum

/-- P-JT (the triple's reader record read off its pair marginals): convicted on the record type itself. The even
    and odd records have equal pair marginals for every pair and every pattern, and differ as triples. So a report
    that rebuilds the triple's record from its pairs is wrong on this type, and JOINT's branch TRIPLE-SEES is
    reachable. -/
theorem plant_JT_convicted :
    (∀ k : Fin 3, ∀ p : Fin 8, pairMarg8 k evenRec p = pairMarg8 k oddRec p) ∧ evenRec 0 ≠ oddRec 0 := by
  decide


-- P-JT in the block form: the false claim "equal pair marginals give an equal triple record" fails to check.
/--
error: Tactic `decide` proved that the proposition
  (∀ (k : Fin 3) (p : Fin 8), pairMarg8 k evenRec p = pairMarg8 k oddRec p) → evenRec 0 = oddRec 0
is false
-/
#guard_msgs in
example : (∀ k : Fin 3, ∀ p : Fin 8, pairMarg8 k evenRec p = pairMarg8 k oddRec p) → evenRec 0 = oddRec 0 := by
  decide

/-! MEND 3: the tie of P-JT to the operator (the fifth reader's hole 5). P-JT convicts on abstract weights over the
eight patterns of three reader bits. For the class `spin`, per walker, the triple's reader record after the kept beat
IS a weighting of those eight patterns: each occupant's reader ends at `record (π/4) a` with `a` its spin sign (three
reads of `π/12`, the read commuting with the travel, the modes back after the beat), and the weight of a pattern is
the total of `ρ`'s DIAGONAL over the labelled mode lists with that spin pattern. The two records at `π/4` are
orthogonal (`ReadWidth.record_overlap`, `cos (π/2) = 0`), so the record fixes the weights and the weights fix the
record. With this statement P-JT is a plant on the operator's record for the class `spin` per walker; it shows
nothing per site and nothing for the classes `walkOn`, `walkAll`. It also says that per walker at the class `spin`
JOINT reads only `ρ`'s diagonal: a classical statistic of the spin patterns, which uses neither the travel nor any
coherence. -/

/-- The weight of the spin pattern `x` (bit `i` true = occupant `i` on spin `1`) in a state of three occupants: the
    sum of `ρ`'s diagonal over the labelled mode lists with that pattern. -/
def patW (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) (x : Fin 8) : ℂ :=
  ∑ f : Fin 3 → WalkMode, if (∀ i, decide ((f i).2 = 1) = bit3 x i) then ρ f f else 0

/-- The spin sign of bit `i` of a pattern. -/
def bitSign (x : Fin 8) (i : Fin 3) : ℝ := if bit3 x i then -1 else 1

/-- A reader bit as an index of `ReadWidth.record`. -/
def recIdx (b : Bool) : Fin 2 := if b then 1 else 0

/-- OWED. **P-JT's link to the operator (class `spin`, per walker)**: the triple's reader record after the kept beat is
    the pattern weights of `ρ`, each carried by the product of the three readers' records at `π/4`. If REFUTED, P-JT
    is void as a plant on the operator and G3 is red. -/
theorem walker_spin_record_patterns (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) :
    readersW (keptStateW (walkBeatW (classA .spin)) ρ) = fun b b' =>
      ∑ x : Fin 8, patW ρ x *
        ((∏ i, ReadWidth.record (Real.pi / 4) (bitSign x i) (recIdx (b i))) *
          star (∏ i, ReadWidth.record (Real.pi / 4) (bitSign x i) (recIdx (b' i)))) := by
  sorry

end

end CIRISHolon.LocalStateDraft
