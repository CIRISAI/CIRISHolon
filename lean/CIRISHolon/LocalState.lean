/-
CIRISHolon.LocalState (moved from LocalStateDraft at the freeze 2082dcf2, statements and bodies unchanged;
proofs written after the freeze): the definitions and statements of the A9a stake, second draft (LOCAL-STATE-2,
`conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`). DRAFT. NOT imported by `CIRISHolon.lean`, so outside the default
`lake build` target and outside `Audit/AxiomAudit.lean`. It is checked on its own with
`lake env lean CIRISHolon/LocalStateDraft.lean` from `lean/`: that it elaborates is what "typechecks" means here.

STATUS AFTER THE SECOND PASS (2026-12-19, not reviewed): 26 of the 31 owed statements are proved here (19 in the
first pass, 731cc355; `sector_rank_plus`, `sector_rank_minus`, `frameRead_relabel`, `beat_sector_closed`,
`walker_sector_record`, `siteBeat_sector_closed`, `walker_walk_is_lone` in the second). Five stay owed, each with
`sorry`: `walker_kept_not_divisible_walk`, `site_kept_not_divisible_walk`, `site_walk_not_lone`,
`walker_joint_triple_sees`, `site_joint_triple_sees`. For the first three the instance at the class `spin` is proved
as a separate lemma (`walker_kept_not_divisible_walk_spin`, `site_kept_not_divisible_walk_spin`,
`site_walk_not_lone_spin`); the classes `walkOn`, `walkAll` are not done. So the file is not imported by the root.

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

lemma relabelMat_mul_apply {α : Type} (π : Equiv.Perm (Fin N)) (T : Matrix (Fin N → C) α ℂ)
    (x : Fin N → C) (y : α) : ((relabelMat π : Matrix (Fin N → C) (Fin N → C) ℂ) * T) x y = T (x ∘ π) y := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (x ∘ π)]
  · have : x = relabel π (x ∘ π) := by funext i; simp [relabel]
    simp [relabelMat, ← this]
  · intro z _ hz
    have : x ≠ relabel π z := by
      intro h; apply hz; rw [h]; funext i; simp [relabel]
    simp [relabelMat, this]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma mul_relabelMat_apply {α : Type} (π : Equiv.Perm (Fin N)) (T : Matrix α (Fin N → C) ℂ)
    (x : α) (y : Fin N → C) : (T * (relabelMat π : Matrix (Fin N → C) (Fin N → C) ℂ)) x y = T x (relabel π y) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (relabel π y)]
  · simp [relabelMat]
  · intro z _ hz; simp [relabelMat, hz]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma sectorProj_ne_zero_rel (ε : Sign) (x y : Fin N → C) (h : (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) x y ≠ 0) :
    ∃ π : Equiv.Perm (Fin N), x = relabel π y := by
  by_contra hc
  push_neg at hc
  apply h
  simp [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, hc]

lemma PEP_apply (ε : Sign) (f g x y : Fin N → C) :
    (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) x y =
      sectorProj ε x f * sectorProj ε g y := by
  simp [Matrix.mul_apply, Matrix.stdBasisMatrix, ite_and, Finset.sum_mul]

lemma PEP_support (ε : Sign) (f g x y : Fin N → C)
    (h : (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) x y ≠ 0) :
    (∃ π : Equiv.Perm (Fin N), x = f ∘ π.symm) ∧ (∃ π : Equiv.Perm (Fin N), y = g ∘ π) := by
  rw [PEP_apply] at h
  obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε x f (left_ne_zero_of_mul h)
  obtain ⟨σ, hσ⟩ := sectorProj_ne_zero_rel ε g y (right_ne_zero_of_mul h)
  refine ⟨⟨π, hπ⟩, ⟨σ, ?_⟩⟩
  rw [hσ]; funext i; simp [relabel]

omit [Fintype C] [DecidableEq C] in
lemma relabel_mul (π σ : Equiv.Perm (Fin N)) (f : Fin N → C) : relabel π (relabel σ f) = relabel (π * σ) f := by
  funext i; simp [relabel, Equiv.Perm.mul_def]

lemma relabelMat_mul (π σ : Equiv.Perm (Fin N)) :
    (relabelMat π * relabelMat σ : Matrix (Fin N → C) (Fin N → C) ℂ) = relabelMat (π * σ) := by
  ext x y
  rw [relabelMat_mul_apply]
  simp only [relabelMat]
  congr 1
  apply propext
  constructor
  · intro h; rw [← relabel_mul, ← h]; funext i; simp [relabel]
  · intro h; rw [h, ← relabel_mul]; funext i; simp [relabel]

omit [Fintype C] [DecidableEq C] in
lemma signC_mul (ε : Sign) (π σ : Equiv.Perm (Fin N)) : signC ε (π * σ) = signC ε π * signC ε σ := by
  cases ε <;> simp [signC, Equiv.Perm.sign_mul]

omit [Fintype C] [DecidableEq C] in
lemma signC_sq (ε : Sign) (π : Equiv.Perm (Fin N)) : signC ε π * signC ε π = 1 := by
  cases ε
  · simp [signC]
  · rcases Int.units_eq_one_or (Equiv.Perm.sign π) with h | h <;> simp [signC, h]

lemma sectorProj_idem_aux (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) * sectorProj ε = sectorProj ε := by
  unfold sectorProj
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Finset.sum_mul_sum]
  simp_rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, relabelMat_mul, ← signC_mul]
  have h : ∀ π : Equiv.Perm (Fin N), ∑ σ, signC ε (π * σ) • (relabelMat (π * σ) : Matrix (Fin N → C) (Fin N → C) ℂ) =
      ∑ τ, signC ε τ • relabelMat τ := fun π =>
    Equiv.sum_comp (Equiv.mulLeft π) (fun τ => signC ε τ • (relabelMat τ : Matrix (Fin N → C) (Fin N → C) ℂ))
  simp_rw [h]
  rw [Finset.sum_const, Finset.card_univ, Fintype.card_perm, Fintype.card_fin, ← Nat.cast_smul_eq_nsmul ℂ,
    smul_smul]
  congr 1
  have : (N.factorial : ℂ) ≠ 0 := by exact_mod_cast Nat.factorial_ne_zero N
  field_simp

lemma relabel_sectorProj (ε : Sign) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) = signC ε π • sectorProj ε := by
  unfold sectorProj
  rw [Matrix.mul_smul, Finset.mul_sum, smul_comm]
  congr 1
  simp_rw [Matrix.mul_smul, relabelMat_mul]
  rw [Finset.smul_sum]
  rw [← Equiv.sum_comp (Equiv.mulLeft π)
    (fun τ => signC ε π • signC ε τ • (relabelMat τ : Matrix (Fin N → C) (Fin N → C) ℂ))]
  refine Finset.sum_congr rfl (fun σ _ => ?_)
  simp only [Equiv.coe_mulLeft, smul_smul, signC_mul, ← mul_assoc, signC_sq, one_mul]

lemma sectorProj_relabelR (ε : Sign) (π : Equiv.Perm (Fin N)) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) * relabelMat π = signC ε π • sectorProj ε := by
  unfold sectorProj
  rw [Matrix.smul_mul, Finset.sum_mul, smul_comm]
  congr 1
  simp_rw [Matrix.smul_mul, relabelMat_mul]
  rw [Finset.smul_sum]
  rw [← Equiv.sum_comp (Equiv.mulRight π)
    (fun τ => signC ε π • signC ε τ • (relabelMat τ : Matrix (Fin N → C) (Fin N → C) ℂ))]
  refine Finset.sum_congr rfl (fun σ _ => ?_)
  simp only [Equiv.coe_mulRight, smul_smul, signC_mul]
  congr 1
  rw [mul_comm (signC ε σ), ← mul_assoc, signC_sq, one_mul]

lemma sectorProj_plus_diag (x : Fin N → C) : (sectorProj .plus : Matrix (Fin N → C) (Fin N → C) ℂ) x x ≠ 0 := by
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, signC, smul_eq_mul, one_mul]
  rw [Finset.sum_boole]
  have hfac : ((N.factorial : ℂ)⁻¹) ≠ 0 := inv_ne_zero (by exact_mod_cast Nat.factorial_ne_zero N)
  have hcard : (Finset.univ.filter (fun π : Equiv.Perm (Fin N) => x = relabel π x)).card ≠ 0 := by
    rw [← Nat.pos_iff_ne_zero, Finset.card_pos]
    exact ⟨1, Finset.mem_filter.2 ⟨Finset.mem_univ _, by funext i; simp [relabel]⟩⟩
  exact mul_ne_zero hfac (by exact_mod_cast hcard)

lemma sectorProj_minus_diag (x : Fin N → C) (hx : Function.Injective x) :
    (sectorProj .minus : Matrix (Fin N → C) (Fin N → C) ℂ) x x ≠ 0 := by
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, signC, smul_eq_mul, mul_ite, mul_one,
    mul_zero]
  rw [Finset.sum_eq_single 1]
  · have hfac : ((N.factorial : ℂ)⁻¹) ≠ 0 := inv_ne_zero (by exact_mod_cast Nat.factorial_ne_zero N)
    rw [if_pos (by funext i; simp [relabel])]
    simpa using hfac
  · intro π _ hπ
    rw [if_neg]
    intro h
    apply hπ
    ext i
    have := congrFun h (π i)
    simp only [relabel, Function.comp, Equiv.symm_apply_apply] at this
    simpa using congrArg Fin.val (hx this)
  · intro h; exact absurd (Finset.mem_univ _) h

lemma exists_not_mem_of_card (s : Finset C) (h : s.card < Fintype.card C) : ∃ m, m ∉ s := by
  by_contra hc
  push_neg at hc
  rw [Finset.eq_univ_of_forall hc, Finset.card_univ] at h
  exact lt_irrefl _ h

/-- The witness pair for the still reader theorems: two labelled mode lists that differ at one label only, on the
    eigenvalue `+1` against `-1` there, whose sector states are not zero. -/
lemma exists_witness (ε : Sign) (a : C → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (hboth : ∃ m m', a m ≠ a m')
    (hcard : ε = Sign.minus → N + 1 ≤ Fintype.card C) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ f g : Fin N → C, ∃ j0 : Fin N, a (f j0) = 1 ∧ a (g j0) = -1 ∧ (∀ j, j ≠ j0 → f j = g j) ∧
      (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) f f ≠ 0 ∧
      (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) g g ≠ 0 := by
  obtain ⟨mp, mm, hp, hm⟩ : ∃ mp mm, a mp = 1 ∧ a mm = -1 := by
    obtain ⟨m, m', h⟩ := hboth
    rcases ha m with h1 | h1 <;> rcases ha m' with h2 | h2
    · exact absurd (h1.trans h2.symm) h
    · exact ⟨m, m', h1, h2⟩
    · exact ⟨m', m, h2, h1⟩
    · exact absurd (h1.trans h2.symm) h
  have hpm : mp ≠ mm := fun e => by rw [e, hm] at hp; norm_num at hp
  let j0 : Fin N := ⟨0, by omega⟩
  cases ε with
  | plus =>
    refine ⟨fun _ => mp, Function.update (fun _ => mp) j0 mm, j0, hp, by simp [hm], fun j hj => by simp [hj],
      sectorProj_plus_diag _, sectorProj_plus_diag _⟩
  | minus =>
    have hc := hcard rfl
    obtain ⟨h1, h3⟩ := hN
    interval_cases N
    · refine ⟨fun _ => mp, fun _ => mm, 0, hp, hm, fun j hj => absurd (Subsingleton.elim j 0) hj, ?_, ?_⟩
      · exact sectorProj_minus_diag _ (fun i j _ => Subsingleton.elim i j)
      · exact sectorProj_minus_diag _ (fun i j _ => Subsingleton.elim i j)
    · obtain ⟨m3, h3⟩ := exists_not_mem_of_card ({mp, mm} : Finset C)
        (lt_of_le_of_lt Finset.card_le_two (by omega))
      simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at h3
      refine ⟨![mp, m3], ![mm, m3], 0, hp, hm, fun j hj => ?_, ?_, ?_⟩
      · fin_cases j
        · exact absurd rfl hj
        · rfl
      · apply sectorProj_minus_diag
        intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]
      · apply sectorProj_minus_diag
        intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]
    · obtain ⟨m3, h3⟩ := exists_not_mem_of_card ({mp, mm} : Finset C)
        (lt_of_le_of_lt Finset.card_le_two (by omega))
      obtain ⟨m4, h4⟩ := exists_not_mem_of_card ({mp, mm, m3} : Finset C)
        (lt_of_le_of_lt Finset.card_le_three (by omega))
      simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at h3 h4
      refine ⟨![mp, m3, m4], ![mm, m3, m4], 0, hp, hm, fun j hj => ?_, ?_, ?_⟩
      · fin_cases j
        · exact absurd rfl hj
        · rfl
        · rfl
      · apply sectorProj_minus_diag
        intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]
      · apply sectorProj_minus_diag
        intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]

/-- OWED. The sector projectors are projectors and commute with every relabelling. -/
theorem sectorProj_idem (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) * sectorProj ε = sectorProj ε := by
  exact sectorProj_idem_aux ε

theorem sectorProj_relabel (ε : Sign) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) = sectorProj ε * relabelMat π := by
  rw [relabel_sectorProj, sectorProj_relabelR]

/-- **STRUCTURAL (the sign is not selected by any label-blind operator).** Every operator that commutes with every
    relabelling leaves BOTH sectors closed. Proved here from `comm_sectorProj` and the owed `sectorProj_idem`. So R1,
    R2, R3 (each a commutation with relabelling) select no sign, for either sign, by this lemma and not by a reading:
    SIGN-OPEN on R1..R3 is this theorem, not a rule outcome. -/
theorem sector_closed_of_relabel (ε : Sign) (T : Matrix (Fin N → C) (Fin N → C) ℂ)
    (hT : ∀ π : Equiv.Perm (Fin N), relabelMat π * T = T * relabelMat π) :
    sectorProj ε * T * (1 - sectorProj ε) = 0 :=
  closed_of_comm _ _ (sectorProj_idem ε) (comm_sectorProj ε T hT)

/-! Second pass (2026-12-19): the rank of a sector projector is its trace; the trace counts the labelled lists that
each relabelling fixes, with the sign; Burnside's lemma (plus) and the vanishing of the signed sum over a stabiliser
that holds a transposition (minus) give the two counts. -/

lemma rank_eq_trace_of_idem {ι : Type} [Fintype ι] [DecidableEq ι] (P : Matrix ι ι ℂ) (h : P * P = P) :
    ((P.rank : ℕ) : ℂ) = P.trace := by
  have hf : LinearMap.IsProj (LinearMap.range (Matrix.toLin' P)) (Matrix.toLin' P) := by
    refine ⟨fun x => LinearMap.mem_range_self _ x, ?_⟩
    rintro x ⟨y, rfl⟩
    rw [← Matrix.toLin'_mul_apply, h]
  have ht := hf.trace
  rw [LinearMap.trace_eq_matrix_trace ℂ (Pi.basisFun ℂ ι), LinearMap.toMatrix_eq_toMatrix',
    LinearMap.toMatrix'_toLin'] at ht
  rw [ht, Matrix.rank]
  rfl

lemma trace_sectorProj (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ).trace =
      ((N.factorial : ℂ)⁻¹) * ∑ π : Equiv.Perm (Fin N),
        signC ε π * ((Finset.univ.filter (fun x : Fin N → C => x = relabel π x)).card : ℂ) := by
  unfold sectorProj
  rw [Matrix.trace_smul, Matrix.trace_sum, smul_eq_mul]
  congr 1
  refine Finset.sum_congr rfl (fun π _ => ?_)
  rw [Matrix.trace_smul, smul_eq_mul]
  congr 1
  simp only [Matrix.trace, Matrix.diag, relabelMat]
  rw [Finset.sum_boole]

omit [Fintype C] in
lemma exists_perm_of_map {β : Type} [DecidableEq β] (u v : Fin N → β)
    (h : Finset.univ.val.map u = Finset.univ.val.map v) : ∃ τ : Equiv.Perm (Fin N), ∀ i, v (τ i) = u i := by
  have hc : ∀ c, Fintype.card {i // u i = c} = Fintype.card {i // v i = c} := by
    intro c
    have := congrArg (Multiset.count c) h
    rw [Multiset.count_map, Multiset.count_map] at this
    rw [Fintype.card_subtype, Fintype.card_subtype, Finset.card, Finset.card, Finset.filter_val,
      Finset.filter_val]
    have e1 : Multiset.filter (fun i : Fin N => u i = c) Finset.univ.val =
        Multiset.filter (fun i : Fin N => c = u i) Finset.univ.val := Multiset.filter_congr (fun _ _ => eq_comm)
    have e2 : Multiset.filter (fun i : Fin N => v i = c) Finset.univ.val =
        Multiset.filter (fun i : Fin N => c = v i) Finset.univ.val := Multiset.filter_congr (fun _ _ => eq_comm)
    rw [e1, e2]
    convert this
  exact ⟨Equiv.ofFiberEquiv (fun c => Fintype.equivOfCardEq (hc c)), fun i => Equiv.ofFiberEquiv_map _ i⟩

/-- The multiset of a labelled list. -/
def symOf (x : Fin N → C) : Sym C N := ⟨Finset.univ.val.map x, by simp⟩

omit [Fintype C] [DecidableEq C] in
lemma symOf_relabel (x : Fin N → C) (π : Equiv.Perm (Fin N)) : symOf (relabel π x) = symOf x := by
  apply Subtype.ext
  show Finset.univ.val.map (x ∘ π.symm) = Finset.univ.val.map x
  rw [← Multiset.map_map]
  simp

omit [Fintype C] in
lemma symOf_surj : Function.Surjective (symOf : (Fin N → C) → Sym C N) := by
  rintro ⟨s, hs⟩
  obtain ⟨l, rfl⟩ := Quot.exists_rep s
  have hl : l.length = N := by simpa using hs
  refine ⟨fun i => l.get (Fin.cast hl.symm i), Subtype.ext ?_⟩
  have : List.ofFn (fun i : Fin N => l.get (Fin.cast hl.symm i)) = l := by
    rw [← List.ofFn_congr hl, List.ofFn_get]
  show Finset.univ.val.map (fun i : Fin N => l.get (Fin.cast hl.symm i)) = Quot.mk _ l
  rw [Fin.univ_val_map, this]
  rfl

omit [Fintype C] in
lemma symOf_eq_iff (x y : Fin N → C) : symOf x = symOf y ↔ ∃ π : Equiv.Perm (Fin N), x = relabel π y := by
  constructor
  · intro h
    obtain ⟨τ, hτ⟩ := exists_perm_of_map x y (congrArg Subtype.val h)
    refine ⟨τ.symm, funext fun i => ?_⟩
    simp [relabel, ← hτ]
  · rintro ⟨π, rfl⟩
    exact symOf_relabel y π

/-- **Burnside, for the relabelling**: the fixed lists of the relabellings, summed, are `N!` times the multisets. -/
lemma sum_card_fixed_relabel :
    ∑ π : Equiv.Perm (Fin N), (Finset.univ.filter (fun x : Fin N → C => x = relabel π x)).card =
      Fintype.card (Sym C N) * N.factorial := by
  classical
  letI : MulAction (Equiv.Perm (Fin N)) (Fin N → C) := arrowAction
  have hsm : ∀ (π : Equiv.Perm (Fin N)) (x : Fin N → C), π • x = relabel π x := fun _ _ => rfl
  have hfix : ∀ π : Equiv.Perm (Fin N),
      (Finset.univ.filter (fun x : Fin N → C => x = relabel π x)).card =
        Fintype.card (MulAction.fixedBy (Fin N → C) π) := by
    intro π
    rw [Fintype.card_subtype]
    congr 1
    ext x
    simp only [Finset.mem_filter, Finset.mem_univ, true_and, MulAction.mem_fixedBy, hsm]
    exact eq_comm
  simp_rw [hfix]
  rw [MulAction.sum_card_fixedBy_eq_card_orbits_mul_card_group, Fintype.card_perm, Fintype.card_fin]
  congr 1
  apply Fintype.card_congr
  refine Equiv.ofBijective (Quotient.lift symOf (fun a b hab => ?_)) ⟨?_, ?_⟩
  · obtain ⟨π, hπ⟩ := hab
    rw [← hπ]; exact symOf_relabel b π
  · intro p q hpq
    induction p using Quotient.inductionOn
    induction q using Quotient.inductionOn
    apply Quotient.sound
    obtain ⟨π, hπ⟩ := (symOf_eq_iff _ _).1 hpq
    exact ⟨π, hπ.symm⟩
  · intro s
    obtain ⟨x, rfl⟩ := symOf_surj s
    exact ⟨Quotient.mk _ x, rfl⟩

/-- On a list with a repeated mode the signed count over its stabiliser is zero; on an injective list it is one. -/
lemma sum_sign_stab (x : Fin N → C) :
    ∑ π : Equiv.Perm (Fin N), (if x = relabel π x then ((Equiv.Perm.sign π : ℤ) : ℂ) else 0) =
      if Function.Injective x then 1 else 0 := by
  by_cases hx : Function.Injective x
  · rw [if_pos hx, Finset.sum_eq_single 1]
    · simp [relabel]
    · intro π _ hπ
      rw [if_neg]
      intro h
      apply hπ
      ext i
      have := congrFun h (π i)
      simp only [relabel, Function.comp, Equiv.symm_apply_apply] at this
      simpa using congrArg Fin.val (hx this)
    · intro h; exact absurd (Finset.mem_univ _) h
  · rw [if_neg hx]
    obtain ⟨i, j, hij, hne⟩ : ∃ i j, x i = x j ∧ i ≠ j := by
      unfold Function.Injective at hx; push_neg at hx; exact hx
    let t := Equiv.swap i j
    have ht : relabel t x = x := by
      funext k
      simp only [relabel, Function.comp, Equiv.symm_swap, t]
      by_cases hki : k = i
      · subst hki; rw [Equiv.swap_apply_left, hij]
      · by_cases hkj : k = j
        · subst hkj; rw [Equiv.swap_apply_right, hij]
        · rw [Equiv.swap_apply_of_ne_of_ne hki hkj]
    have key : ∑ π : Equiv.Perm (Fin N), (if x = relabel π x then ((Equiv.Perm.sign π : ℤ) : ℂ) else 0) =
        - ∑ π : Equiv.Perm (Fin N), (if x = relabel π x then ((Equiv.Perm.sign π : ℤ) : ℂ) else 0) := by
      have e1 := Equiv.sum_comp (Equiv.mulRight t)
        (fun π : Equiv.Perm (Fin N) => if x = relabel π x then ((Equiv.Perm.sign π : ℤ) : ℂ) else 0)
      have e2 : ∑ π : Equiv.Perm (Fin N), (if x = relabel (π * t) x then ((Equiv.Perm.sign (π * t) : ℤ) : ℂ) else 0) =
          - ∑ π : Equiv.Perm (Fin N), (if x = relabel π x then ((Equiv.Perm.sign π : ℤ) : ℂ) else 0) := by
        rw [← Finset.sum_neg_distrib]
        refine Finset.sum_congr rfl (fun π _ => ?_)
        have hrel : relabel (π * t) x = relabel π x := by rw [← relabel_mul, ht]
        rw [hrel, Equiv.Perm.sign_mul, Equiv.Perm.sign_swap hne]
        split_ifs <;> simp
      simp only [Equiv.coe_mulRight] at e1
      exact e1.symm.trans e2
    linear_combination key / 2

lemma sum_card_fixed_relabel_sign :
    ∑ π : Equiv.Perm (Fin N), ((Equiv.Perm.sign π : ℤ) : ℂ) *
        ((Finset.univ.filter (fun x : Fin N → C => x = relabel π x)).card : ℂ) =
      ((Fintype.card {s : Finset C // s.card = N} * N.factorial : ℕ) : ℂ) := by
  have h1 : ∀ π : Equiv.Perm (Fin N), ((Equiv.Perm.sign π : ℤ) : ℂ) *
      ((Finset.univ.filter (fun x : Fin N → C => x = relabel π x)).card : ℂ) =
      ∑ x : Fin N → C, (if x = relabel π x then ((Equiv.Perm.sign π : ℤ) : ℂ) else 0) := by
    intro π
    rw [Finset.sum_ite, Finset.sum_const_zero, add_zero, Finset.sum_const, nsmul_eq_mul, mul_comm]
  simp_rw [h1]
  rw [Finset.sum_comm]
  simp_rw [sum_sign_stab]
  rw [Finset.sum_boole]
  congr 1
  have hcard : (Finset.univ.filter (fun x : Fin N → C => Function.Injective x)).card = Fintype.card (Fin N ↪ C) := by
    rw [← Fintype.card_subtype]
    exact Fintype.card_congr (Equiv.subtypeInjectiveEquivEmbedding (Fin N) C)
  rw [hcard, Fintype.card_embedding_eq, Fintype.card_fin, Fintype.card_finset_len, Nat.descFactorial_eq_factorial_mul_choose,
    mul_comm]

/-- OWED. **A space that carries the exchange sign**: the plus sector of the labelled amplitudes has the size of the
    multiset index, the minus sector that of the exclusion index. -/
theorem sector_rank_plus :
    (sectorProj .plus : Matrix (Fin N → C) (Fin N → C) ℂ).rank = Fintype.card (SetIdx C N .multiset) := by
  have h := rank_eq_trace_of_idem _ (sectorProj_idem (C := C) (N := N) .plus)
  rw [trace_sectorProj] at h
  have hs : (∑ π : Equiv.Perm (Fin N), signC Sign.plus π *
      ((Finset.univ.filter (fun x : Fin N → C => x = relabel π x)).card : ℂ)) =
      ((Fintype.card (Sym C N) * N.factorial : ℕ) : ℂ) := by
    simp only [signC, one_mul]
    rw [← Nat.cast_sum, sum_card_fixed_relabel]
  rw [hs] at h
  have hc : Fintype.card (SetIdx C N .multiset) = Fintype.card (Sym C N) := Fintype.card_congr (Equiv.refl _)
  rw [hc]
  apply Nat.cast_injective (R := ℂ)
  rw [h]
  have hfac : (N.factorial : ℂ) ≠ 0 := by exact_mod_cast Nat.factorial_ne_zero N
  push_cast
  field_simp

theorem sector_rank_minus :
    (sectorProj .minus : Matrix (Fin N → C) (Fin N → C) ℂ).rank = Fintype.card (SetIdx C N .exclusion) := by
  have h := rank_eq_trace_of_idem _ (sectorProj_idem (C := C) (N := N) .minus)
  rw [trace_sectorProj] at h
  have hs : (∑ π : Equiv.Perm (Fin N), signC Sign.minus π *
      ((Finset.univ.filter (fun x : Fin N → C => x = relabel π x)).card : ℂ)) =
      ((Fintype.card {s : Finset C // s.card = N} * N.factorial : ℕ) : ℂ) := by
    simp only [signC]
    exact sum_card_fixed_relabel_sign
  rw [hs] at h
  have hc : Fintype.card (SetIdx C N .exclusion) = Fintype.card {s : Finset C // s.card = N} :=
    Fintype.card_congr (Equiv.refl _)
  rw [hc]
  apply Nat.cast_injective (R := ℂ)
  rw [h]
  have hfac : (N.factorial : ℂ) ≠ 0 := by exact_mod_cast Nat.factorial_ne_zero N
  push_cast
  field_simp

/-- OWED. At two or more occupants and two or more carried modes neither sector projector is the identity. -/
theorem sectorProj_ne_one (ε : Sign) (hN : 2 ≤ N) (hC : 2 ≤ Fintype.card C) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) ≠ 1 := by
  obtain ⟨c0, c1, hc⟩ := Fintype.exists_pair_of_one_lt_card hC
  let i0 : Fin N := ⟨0, by omega⟩
  let i1 : Fin N := ⟨1, by omega⟩
  have hi : i0 ≠ i1 := by simp [i0, i1, Fin.ext_iff]
  have hfac : ((N.factorial : ℂ)⁻¹) ≠ 0 := inv_ne_zero (by exact_mod_cast Nat.factorial_ne_zero N)
  intro h
  cases ε with
  | minus =>
    let f : Fin N → C := fun _ => c0
    have hf := congrFun (congrFun h f) f
    rw [Matrix.one_apply_eq] at hf
    have hs : ∑ π : Equiv.Perm (Fin N), ((Equiv.Perm.sign π : ℤ) : ℂ) = 0 := by
      have e := Equiv.sum_comp (Equiv.mulLeft (Equiv.swap i0 i1)) (fun π : Equiv.Perm (Fin N) => ((Equiv.Perm.sign π : ℤ) : ℂ))
      simp only [Equiv.coe_mulLeft, Equiv.Perm.sign_mul, Equiv.Perm.sign_swap hi] at e
      push_cast at e
      simp only [neg_one_mul, Finset.sum_neg_distrib] at e
      linear_combination (-1 / 2 : ℂ) * e
    have hrel : ∀ π : Equiv.Perm (Fin N), relabel π f = f := fun π => rfl
    simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, hrel, if_true, signC,
      smul_eq_mul, mul_one] at hf
    rw [hs, mul_zero] at hf
    exact zero_ne_one hf
  | plus =>
    let f : Fin N → C := fun i => if i = i0 then c0 else c1
    let g : Fin N → C := relabel (Equiv.swap i0 i1) f
    have hfg : f ≠ g := by
      intro e
      have := congrFun e i0
      simp [f, g, relabel, Equiv.swap_apply_left, hi.symm] at this
      exact hc this
    have hf := congrFun (congrFun h f) g
    rw [Matrix.one_apply_ne hfg] at hf
    simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, signC, smul_eq_mul, one_mul] at hf
    rw [Finset.sum_boole] at hf
    have hcard : (Finset.univ.filter (fun π : Equiv.Perm (Fin N) => f = relabel π g)).card ≠ 0 := by
      rw [← Nat.pos_iff_ne_zero, Finset.card_pos]
      refine ⟨Equiv.swap i0 i1, Finset.mem_filter.2 ⟨Finset.mem_univ _, ?_⟩⟩
      funext i; simp [g, relabel, Equiv.swap_apply_self]
    exact mul_ne_zero hfac (by exact_mod_cast hcard) hf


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

/-- A rotation of one reader bit by the phase `φ`. -/
def rot (φ : ℝ) (b b' : Bool) : ℂ := if b = b' then (Real.cos φ : ℂ) else -I * (Real.sin φ : ℂ)

lemma rot_mul (α β : ℝ) (b b' : Bool) : ∑ c : Bool, rot α b c * rot β c b' = rot (α + β) b b' := by
  rw [Fintype.sum_bool]
  cases b <;> cases b' <;> simp only [rot, Real.cos_add, Real.sin_add, if_true, if_false,
    Bool.true_eq_false, Bool.false_eq_true, ofReal_sub, ofReal_add, ofReal_mul]
  · linear_combination (Real.sin α * Real.sin β : ℂ) * I_sq
  · ring
  · ring
  · linear_combination (Real.sin α * Real.sin β : ℂ) * I_sq

lemma rot_zero (b b' : Bool) : rot 0 b b' = if b = b' then 1 else 0 := by
  simp [rot]

lemma rot_kept (α β : ℝ) : ∑ b : Bool, rot α b false * star (rot β b false) = (Real.cos (α - β) : ℂ) := by
  rw [Fintype.sum_bool]
  simp only [rot, if_true, Bool.true_eq_false, if_false, Real.cos_sub, ofReal_add, ofReal_mul, star_mul',
    star_neg, Complex.star_def, Complex.conj_I, Complex.conj_ofReal]
  linear_combination (-(Real.sin α * Real.sin β) : ℂ) * I_sq

/-- The modes of a per-walker index. -/
def modes (x : Fin N → M × Bool) : Fin N → M := fun j => (x j).1

/-- A mode-diagonal rotation of each occupant's reader bit, by a phase that may depend on the modes. -/
def RotW (φ : (Fin N → M) → Fin N → ℝ) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  fun x y => ∏ j, (if (x j).1 = (y j).1 then rot (φ (modes x) j) (x j).2 (y j).2 else 0)

lemma RotW_right (φ : (Fin N → M) → Fin N → ℝ) (x y : Fin N → M × Bool) :
    RotW φ x y = ∏ j, (if (x j).1 = (y j).1 then rot (φ (modes y) j) (x j).2 (y j).2 else 0) := by
  by_cases h : modes x = modes y
  · simp only [RotW, h]
  · obtain ⟨j, hj⟩ : ∃ j, (x j).1 ≠ (y j).1 := by
      by_contra hc; push_neg at hc; exact h (funext hc)
    rw [RotW, Finset.prod_eq_zero (Finset.mem_univ j) (by simp [hj]),
      Finset.prod_eq_zero (Finset.mem_univ j) (by simp [hj])]

lemma sum_prod_pi {ι κ : Type} [Fintype ι] [DecidableEq ι] [Fintype κ] (F : ι → κ → ℂ) :
    ∑ z : ι → κ, ∏ j, F j (z j) = ∏ j, ∑ c, F j c := by
  rw [Finset.prod_univ_sum]; simp [Fintype.piFinset_univ]

lemma sum_pair (m1 m2 : M) (b1 b2 : Bool) (α β : ℝ) :
    ∑ c : M × Bool, (if m1 = c.1 then rot α b1 c.2 else 0) * (if c.1 = m2 then rot β c.2 b2 else 0) =
      if m1 = m2 then rot (α + β) b1 b2 else 0 := by
  rw [Fintype.sum_prod_type, Finset.sum_eq_single m1]
  · by_cases h : m1 = m2
    · subst h; simp only [if_true, true_and]; rw [← rot_mul, Fintype.sum_bool]
    · simp [h]
  · intro m _ hm; simp [Ne.symm hm]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma RotW_mul (φ ψ : (Fin N → M) → Fin N → ℝ) :
    RotW φ * RotW ψ = RotW (fun f j => φ f j + ψ f j) := by
  ext x y
  rw [Matrix.mul_apply]
  simp_rw [RotW_right ψ, RotW]
  simp_rw [← Finset.prod_mul_distrib]
  refine Eq.trans (sum_prod_pi (fun j (c : M × Bool) =>
      (if (x j).1 = c.1 then rot (φ (modes x) j) (x j).2 c.2 else 0) *
        (if c.1 = (y j).1 then rot (ψ (modes y) j) c.2 (y j).2 else 0))) ?_
  simp_rw [sum_pair]
  by_cases h : modes x = modes y
  · rw [h]
  · obtain ⟨j, hj⟩ : ∃ j, (x j).1 ≠ (y j).1 := by
      by_contra hc; push_neg at hc; exact h (funext hc)
    rw [Finset.prod_eq_zero (Finset.mem_univ j) (by simp [hj]),
      Finset.prod_eq_zero (Finset.mem_univ j) (by simp [hj])]

lemma RotW_zero : (RotW (fun _ _ => 0) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = 1 := by
  ext x y
  simp only [RotW, rot_zero, Matrix.one_apply]
  by_cases h : x = y
  · subst h; simp
  · obtain ⟨j, hj⟩ : ∃ j, x j ≠ y j := by
      by_contra hc; push_neg at hc; exact h (funext hc)
    rw [if_neg h, Finset.prod_eq_zero (Finset.mem_univ j)]
    by_cases h1 : (x j).1 = (y j).1
    · have h2 : (x j).2 ≠ (y j).2 := fun h2 => hj (Prod.ext h1 h2)
      simp [h1, h2]
    · simp [h1]

lemma RotW_list (l : List (Fin N)) (φ : Fin N → (Fin N → M) → Fin N → ℝ) :
    (l.map (fun i => RotW (φ i))).prod = RotW (fun f j => (l.map (fun i => φ i f j)).sum) := by
  induction l with
  | nil => simpa using RotW_zero.symm
  | cons i l ih => rw [List.map_cons, List.prod_cons, ih, RotW_mul]; simp

lemma diag_sq (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) :
    (diagonal (fun m => (a m : ℂ))) * diagonal (fun m => (a m : ℂ)) = 1 := by
  ext i j
  rw [diagonal_mul_diagonal, diagonal_apply, Matrix.one_apply]
  split_ifs with h
  · rcases ha i with h' | h' <;> simp [h']
  · rfl

lemma rot_pm (θ a : ℝ) (ha : a = 1 ∨ a = -1) (b b' : Bool) :
    rot (θ * a) b b' = if b = b' then (Real.cos θ : ℂ) else -I * (Real.sin θ : ℂ) * (a : ℂ) := by
  rcases ha with rfl | rfl <;> simp [rot, Real.cos_neg, Real.sin_neg]

lemma readOne_diag (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (i : Fin N) :
    readOne (diagonal (fun m => (a m : ℂ))) θ i =
      RotW (fun f j => if j = i then θ * a (f j) else 0) := by
  ext x y
  simp only [readOne, diag_sq a ha]
  rw [RotW, Fintype.prod_eq_mul_prod_compl i]
  simp only [if_true]
  have hrest : ∏ j ∈ ({i}ᶜ : Finset (Fin N)),
      (if (x j).1 = (y j).1 then rot (if j = i then θ * a (modes x j) else 0) (x j).2 (y j).2 else 0) =
      if ∀ j, j ≠ i → x j = y j then 1 else 0 := by
    have hterm : ∀ j ∈ ({i}ᶜ : Finset (Fin N)),
        (if (x j).1 = (y j).1 then rot (if j = i then θ * a (modes x j) else 0) (x j).2 (y j).2 else 0) =
        if x j = y j then 1 else 0 := by
      intro j hj
      have hji : j ≠ i := by simpa using hj
      simp only [hji, if_false, rot_zero]
      by_cases h1 : (x j).1 = (y j).1
      · by_cases h2 : (x j).2 = (y j).2
        · simp [h1, h2, Prod.ext h1 h2]
        · have : x j ≠ y j := fun e => h2 (congrArg Prod.snd e)
          simp [h1, h2, this]
      · have : x j ≠ y j := fun e => h1 (congrArg Prod.fst e)
        simp [h1, this]
    rw [Finset.prod_congr rfl hterm]
    by_cases hc : ∀ j, j ≠ i → x j = y j
    · rw [if_pos hc]
      exact Finset.prod_eq_one (fun j hj => by rw [if_pos (hc j (by simpa using hj))])
    · rw [if_neg hc]
      push_neg at hc
      obtain ⟨j, hji, hj⟩ := hc
      exact Finset.prod_eq_zero (by simpa using hji) (by rw [if_neg hj])
  rw [hrest]
  by_cases hc : ∀ j, j ≠ i → x j = y j
  · rw [if_pos hc, if_pos hc, mul_one]
    simp only [diagonal_apply, Matrix.one_apply, modes]
    by_cases h1 : (x i).1 = (y i).1
    · rw [if_pos h1, rot_pm θ _ (ha _)]
      by_cases h2 : (x i).2 = (y i).2
      · have hxy : x i = y i := Prod.ext h1 h2
        simp only [hxy, h1, h2, if_true]
        ring
      · have hxy : x i ≠ y i := fun e => h2 (congrArg Prod.snd e)
        simp only [hxy, h1, h2, if_true, if_false]
        ring
    · have hxy : x i ≠ y i := fun e => h1 (congrArg Prod.fst e)
      simp [h1, hxy]
  · rw [if_neg hc, if_neg hc, mul_zero]

lemma frameRead_diag (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) :
    (frameRead (diagonal (fun m => (a m : ℂ))) θ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) =
      RotW (fun f j => θ * a (f j)) := by
  unfold frameRead
  have hr : (readOne (diagonal (fun m => (a m : ℂ))) θ : Fin N → Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) =
      fun i => RotW (fun f j => if j = i then θ * a (f j) else 0) := funext (readOne_diag a ha θ)
  rw [hr, RotW_list]
  have hs : (fun (f : Fin N → M) (j : Fin N) =>
      ((List.finRange N).map (fun i => if j = i then θ * a (f j) else 0)).sum) = fun f j => θ * a (f j) := by
    funext f j
    rw [← Fin.sum_univ_def]
    simp
  rw [hs]

/-- the per-walker lift of a travel -/
abbrev Lw (e : M ≃ M) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ :=
  liftMat (Equiv.prodCongr e (Equiv.refl Bool))

omit [Fintype M] [DecidableEq M] in
lemma mul_liftMat_apply {C α : Type} [Fintype C] [DecidableEq C] (T : Matrix α (Fin N → C) ℂ) (e : C ≃ C)
    (x : α) (y : Fin N → C) : (T * (liftMat e : Matrix (Fin N → C) (Fin N → C) ℂ)) x y = T x (liftIdx e y) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (liftIdx e y)]
  · simp [liftMat]
  · intro z _ hz; simp [liftMat, hz]
  · intro h; exact absurd (Finset.mem_univ _) h

omit [Fintype M] [DecidableEq M] in
lemma liftMat_mul_apply {C α : Type} [Fintype C] [DecidableEq C] (e : C ≃ C) (T : Matrix (Fin N → C) α ℂ)
    (x : Fin N → C) (y : α) : ((liftMat e : Matrix (Fin N → C) (Fin N → C) ℂ) * T) x y = T (liftIdx e.symm x) y := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (liftIdx e.symm x)]
  · have : x = liftIdx e (liftIdx e.symm x) := by funext i; simp [liftIdx]
    simp [liftMat, ← this]
  · intro z _ hz
    have : x ≠ liftIdx e z := by
      intro h; apply hz; rw [h]; funext i; simp [liftIdx]
    simp [liftMat, this]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma Lw_refl : (Lw (Equiv.refl M) : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = 1 := by
  ext x y
  simp only [liftMat, liftIdx, Matrix.one_apply]
  congr 1

lemma RotW_mul_lift (φ : (Fin N → M) → Fin N → ℝ) (e : M ≃ M) :
    RotW φ * Lw e = Lw e * RotW (fun f j => φ (e ∘ f) j) := by
  ext x y
  rw [mul_liftMat_apply, liftMat_mul_apply]
  simp only [RotW, liftIdx, Function.comp, Equiv.prodCongr_apply, Equiv.coe_refl, Prod.map, id,
    Equiv.prodCongr_symm, Equiv.refl_symm, modes]
  refine Finset.prod_congr rfl (fun j _ => ?_)
  have h1 : ((x j).1 = e (y j).1) ↔ (e.symm (x j).1 = (y j).1) := by
    constructor <;> intro h
    · rw [h]; simp
    · rw [← h]; simp
  have hm : (⇑e ∘ modes (Prod.map (⇑e.symm) id ∘ x)) = modes x := by funext i; simp [modes]
  simp only [h1, hm]

/-- `K` in product form: the kept map of a rotation after a travel. -/
lemma K_RotW (Φ : (Fin N → M) → Fin N → ℝ) (e : M ≃ M) (f : Fin N → M) (b : Fin N → Bool) (f' : Fin N → M) :
    (RotW Φ * Lw e * attach0 : Matrix (Fin N → M × Bool) (Fin N → M) ℂ) (fun i => (f i, b i)) f' =
      if f = e ∘ f' then ∏ j, rot (Φ f j) (b j) false else 0 := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (fun i => (f' i, false))]
  · rw [mul_liftMat_apply]
    simp only [attach0, if_true, mul_one, RotW, liftIdx, Function.comp, Equiv.prodCongr_apply, Equiv.coe_refl,
      Prod.map, id]
    have hm : modes (fun i => (f i, b i)) = f := rfl
    rw [hm]
    by_cases h : f = e ∘ f'
    · rw [if_pos h]
      refine Finset.prod_congr rfl (fun j _ => ?_)
      rw [if_pos (show f j = e (f' j) from congrFun h j)]
    · rw [if_neg h]
      obtain ⟨j, hj⟩ : ∃ j, f j ≠ e (f' j) := by
        by_contra hc; push_neg at hc; exact h (funext hc)
      exact Finset.prod_eq_zero (Finset.mem_univ j) (by simp only [hj, if_false])
  · intro z _ hz; simp [attach0, hz]
  · intro h; exact absurd (Finset.mem_univ _) h

omit [Fintype M] in
lemma sum_ite_comp (e : M ≃ M) (f : Fin N → M) (F : (Fin N → M) → ℂ) [Fintype (Fin N → M)] :
    ∑ f', (if f = e ∘ f' then F f' else 0) = F (e.symm ∘ f) := by
  rw [Finset.sum_eq_single (e.symm ∘ f)]
  · rw [if_pos (by funext i; simp)]
  · intro b _ hb; rw [if_neg]; intro h; apply hb; rw [h]; funext i; simp
  · intro h; exact absurd (Finset.mem_univ _) h

lemma star_ite0 (p : Prop) [Decidable p] (a : ℂ) : star (if p then a else 0) = if p then star a else 0 := by
  split_ifs <;> simp

lemma star_prod_C {ι : Type} [Fintype ι] (h : ι → ℂ) : star (∏ j, h j) = ∏ j, star (h j) := by
  simp [Complex.star_def, map_prod]

/-- The kept view of a rotation after a travel. -/
lemma keptW_RotW (Φ : (Fin N → M) → Fin N → ℝ) (e : M ≃ M) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    keptW (RotW Φ * Lw e) ρ = fun f g =>
      ρ (e.symm ∘ f) (e.symm ∘ g) * ∏ j, (Real.cos (Φ f j - Φ g j) : ℂ) := by
  funext f g
  have hK := K_RotW Φ e
  dsimp only [keptW]
  generalize (RotW Φ * Lw e * attach0 : Matrix (Fin N → M × Bool) (Fin N → M) ℂ) = K at hK ⊢
  simp only [traceW, Matrix.mul_apply, Matrix.conjTranspose_apply, hK, ite_mul, zero_mul,
    star_ite0, mul_ite, mul_zero, sum_ite_comp]
  simp_rw [mul_comm _ (ρ (e.symm ∘ f) (e.symm ∘ g)), mul_assoc, ← Finset.mul_sum]
  congr 1
  simp_rw [star_prod_C, ← Finset.prod_mul_distrib]
  rw [sum_prod_pi (fun j c => rot (Φ f j) c false * star (rot (Φ g j) c false))]
  simp_rw [rot_kept]

lemma frameW_diag (e : M ≃ M) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) :
    (frameW e (diagonal (fun m => (a m : ℂ))) θ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) =
      RotW (fun f j => θ * a (f j)) * Lw e := by
  rw [frameW, frameRead_diag a ha]

lemma beat_still (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) :
    (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ :
      Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) =
      RotW (fun f j => 3 * θ * a (f j)) * Lw (Equiv.refl M) := by
  rw [beat, frameW_diag _ a ha, Lw_refl]
  simp only [Matrix.mul_one, RotW_mul]
  apply congrArg RotW; funext f j; ring

lemma keptW_still (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ) ρ =
      fun f g => ρ f g * ∏ j, (Real.cos (3 * θ * a (f j) - 3 * θ * a (g j)) : ℂ) := by
  rw [beat_still a ha, keptW_RotW]
  rfl

lemma freshW_still (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ ρ =
      fun f g => ρ f g * (∏ j, (Real.cos (θ * a (f j) - θ * a (g j)) : ℂ)) ^ 3 := by
  rw [freshBeatW, frameW_diag _ a ha, keptW_RotW, keptW_RotW, keptW_RotW]
  funext f g
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
  ring

lemma readOne_theta0 (A : Matrix M M ℂ) (i : Fin N) : readOne A 0 i = 1 := by
  ext f g
  simp only [readOne, Matrix.one_apply]
  by_cases hfg : f = g
  · subst hfg; simp
  · rw [if_neg hfg]
    by_cases h1 : ∀ j, j ≠ i → f j = g j
    · have h2 : f i ≠ g i := fun h2 => hfg (funext fun j => by
          by_cases hj : j = i
          · subst hj; exact h2
          · exact h1 j hj)
      rw [if_pos h1, if_neg h2]
      simp
    · rw [if_neg h1]

lemma frameRead_theta0 (A : Matrix M M ℂ) :
    (frameRead A 0 : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = 1 := by
  unfold frameRead
  have : (readOne A 0 : Fin N → Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = fun _ => 1 :=
    funext (readOne_theta0 A)
  rw [this]; simp

lemma frameW_theta0 (e : M ≃ M) (A : Matrix M M ℂ) :
    (frameW e A 0 : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = RotW (fun _ _ => 0) * Lw e := by
  rw [frameW, frameRead_theta0, RotW_zero]

lemma Lw_mulN (e e' : M ≃ M) :
    (Lw e * Lw e' : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = Lw (e'.trans e) := by
  ext x y
  rw [liftMat_mul_apply]
  simp only [liftMat, liftIdx]
  have hc : ⇑((e'.trans e).prodCongr (Equiv.refl Bool)) ∘ y =
      ⇑(e.prodCongr (Equiv.refl Bool)) ∘ (⇑(e'.prodCongr (Equiv.refl Bool)) ∘ y) := by funext i; rfl
  congr 1
  apply propext
  rw [hc]
  constructor
  · intro h; rw [← h]; funext i; ext <;> simp
  · intro h; rw [h]; funext i; ext <;> simp

lemma cos_pi_div_six_cube_ne : (Real.cos (Real.pi / 6) : ℂ) ^ 3 ≠ 0 := by
  rw [Real.cos_pi_div_six]
  exact pow_ne_zero _ (by exact_mod_cast (div_pos (Real.sqrt_pos.2 (by norm_num : (0:ℝ) < 3)) two_pos).ne')

lemma PEP_idem (ε : Sign) (f g : Fin N → M) :
    (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) * (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) *
      sectorProj ε = sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε := by
  simp only [← Matrix.mul_assoc, sectorProj_idem_aux]
  rw [Matrix.mul_assoc _ (sectorProj ε) (sectorProj ε), sectorProj_idem_aux]

/-! Proofs written in the second pass (2026-12-19), after the freeze: the per-walker space is a product over the
occupants. `piT t` is the matrix that acts on occupant `i` by `t i`. -/

/-- A product matrix on labelled lists: occupant `i` acted on by `t i`. -/
def piT {α β : Type} (t : Fin N → Matrix α β ℂ) : Matrix (Fin N → α) (Fin N → β) ℂ :=
  fun x y => ∏ i, t i (x i) (y i)

omit [Fintype M] [DecidableEq M] in
lemma piT_mul {α β γ : Type} [Fintype β] [DecidableEq β] (t : Fin N → Matrix α β ℂ) (s : Fin N → Matrix β γ ℂ) :
    piT t * piT s = piT (fun i => t i * s i) := by
  ext x z
  simp only [piT, Matrix.mul_apply, ← Finset.prod_mul_distrib]
  exact sum_prod_pi (fun i c => t i (x i) c * s i c (z i))

omit [Fintype M] [DecidableEq M] in
lemma piT_one {α : Type} [DecidableEq α] : piT (fun _ => (1 : Matrix α α ℂ)) = (1 : Matrix (Fin N → α) (Fin N → α) ℂ) := by
  ext x y
  simp only [piT, Matrix.one_apply, Fintype.prod_boole]
  congr 1
  exact propext ⟨fun h => funext h, fun h i => congrFun h i⟩

/-- The one-walker read matrix on a mode and its reader bit. -/
noncomputable def read1 (A : Matrix M M ℂ) (θ : ℝ) : Matrix (M × Bool) (M × Bool) ℂ :=
  fun p q => (if p = q then 1 else 0) - (1 - Real.cos θ : ℂ) * (A * A) p.1 q.1 * (if p.2 = q.2 then 1 else 0)
    - I * (Real.sin θ : ℂ) * A p.1 q.1 * (if p.2 = q.2 then 0 else 1)

lemma readOne_piT (A : Matrix M M ℂ) (θ : ℝ) (i : Fin N) :
    readOne A θ i = piT (Function.update (fun _ => (1 : Matrix (M × Bool) (M × Bool) ℂ)) i (read1 A θ)) := by
  ext f g
  simp only [readOne, piT]
  by_cases h : ∀ j, j ≠ i → f j = g j
  · rw [if_pos h, Finset.prod_eq_single i]
    · simp [read1]
    · intro j _ hj
      rw [Function.update_noteq hj, Matrix.one_apply, if_pos (h j hj)]
    · intro h'; exact absurd (Finset.mem_univ _) h'
  · rw [if_neg h]
    push_neg at h
    obtain ⟨j, hj, hne⟩ := h
    symm
    apply Finset.prod_eq_zero (Finset.mem_univ j)
    rw [Function.update_noteq hj, Matrix.one_apply, if_neg hne]

lemma list_prod_piT (r : Matrix (M × Bool) (M × Bool) ℂ) (l : List (Fin N)) (hl : l.Nodup) :
    (l.map (fun i => piT (Function.update (fun _ => (1 : Matrix (M × Bool) (M × Bool) ℂ)) i r))).prod =
      piT (fun j => if j ∈ l then r else 1) := by
  induction l with
  | nil => simpa using piT_one.symm
  | cons i l ih =>
    rw [List.nodup_cons] at hl
    rw [List.map_cons, List.prod_cons, ih hl.2, piT_mul]
    refine congrArg piT (funext fun j => ?_)
    by_cases hj : j = i
    · subst hj; simp [hl.1]
    · simp [Function.update_noteq hj, hj]

lemma frameRead_piT (A : Matrix M M ℂ) (θ : ℝ) :
    (frameRead A θ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = piT (fun _ => read1 A θ) := by
  rw [frameRead]
  rw [show (readOne A θ : Fin N → Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = fun i => piT (Function.update (fun _ => (1 : Matrix (M × Bool) (M × Bool) ℂ)) i (read1 A θ)) from funext (readOne_piT A θ)]
  rw [list_prod_piT _ _ (List.nodup_finRange N)]
  simp

omit [Fintype M] [DecidableEq M] in
lemma liftMat_piT {C : Type} [DecidableEq C] (e : C ≃ C) :
    (liftMat e : Matrix (Fin N → C) (Fin N → C) ℂ) = piT (fun _ => fun p q => if p = e q then 1 else 0) := by
  ext x y
  simp only [liftMat, liftIdx, piT, Fintype.prod_boole]
  congr 1
  exact propext ⟨fun h i => congrFun h i, fun h => funext h⟩

/-- The one-walker travel on a mode and its reader bit, and the one-walker attach. -/
def travel1 (e : M ≃ M) : Matrix (M × Bool) (M × Bool) ℂ :=
  fun p q => if p = (Equiv.prodCongr e (Equiv.refl Bool)) q then 1 else 0

def att1 : Matrix (M × Bool) M ℂ := fun p m => if p = (m, false) then 1 else 0

omit [Fintype M] in
lemma attach0_piT :
    (attach0 : Matrix (Fin N → M × Bool) (Fin N → M) ℂ) = piT (fun _ => att1) := by
  ext x y
  simp only [attach0, att1, piT, Fintype.prod_boole]
  congr 1
  exact propext ⟨fun h i => congrFun h i, fun h => funext h⟩

/-- The one-walker frame and beat. -/
noncomputable def frame1 (e : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) : Matrix (M × Bool) (M × Bool) ℂ :=
  read1 A θ * travel1 e

noncomputable def beat1 (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) : Matrix (M × Bool) (M × Bool) ℂ :=
  frame1 e3 A θ * frame1 e2 A θ * frame1 e1 A θ

lemma frameW_piT (e : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    (frameW e A θ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = piT (fun _ => frame1 e A θ) := by
  rw [frameW, frameRead_piT, liftMat_piT, piT_mul]; rfl

lemma beat_piT (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    (beat e1 e2 e3 A θ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = piT (fun _ => beat1 e1 e2 e3 A θ) := by
  rw [beat, frameW_piT, frameW_piT, frameW_piT, piT_mul, piT_mul]; rfl

/-- The kept map of the beat, in product form: one isometry per occupant. -/
lemma beat_attach0_piT (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    (beat e1 e2 e3 A θ * attach0 : Matrix (Fin N → M × Bool) (Fin N → M) ℂ) =
      piT (fun _ => beat1 e1 e2 e3 A θ * att1) := by
  rw [beat_piT, attach0_piT, piT_mul]

omit [Fintype M] [DecidableEq M] in
lemma relabelMat_piT {α : Type} [Fintype α] [DecidableEq α] (t : Matrix α α ℂ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (piT (fun _ => t) : Matrix (Fin N → α) (Fin N → α) ℂ) = piT (fun _ => t) * relabelMat π := by
  ext x y
  rw [relabelMat_mul_apply, mul_relabelMat_apply]
  simp only [piT, relabel, Function.comp]
  rw [← Equiv.prod_comp π (fun i => t (x i) (y (π.symm i)))]
  simp

/-- OWED. **R2, the beat's read commutes with relabelling** when `A` is the same for every occupant. -/
theorem frameRead_relabel (A : Matrix M M ℂ) (θ : ℝ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (frameRead A θ : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) =
      frameRead A θ * relabelMat π := by
  rw [frameRead_piT, relabelMat_piT]

/-- OWED. **R2 can fail**: a generator that depends on the label does not commute with the swap of two occupants. -/
theorem labelRead_not_relabel :
    ∃ (A : Fin 2 → Matrix (Fin 2) (Fin 2) ℂ),
      relabelMat (Equiv.swap 0 1) * (labelRead A (Real.pi / 12) :
        Matrix (Fin 2 → Fin 2 × Bool) (Fin 2 → Fin 2 × Bool) ℂ) ≠
      labelRead A (Real.pi / 12) * relabelMat (Equiv.swap 0 1) := by
  refine ⟨![1, 0], ?_⟩
  have hL : (labelRead ![1, 0] (Real.pi / 12) : Matrix (Fin 2 → Fin 2 × Bool) (Fin 2 → Fin 2 × Bool) ℂ) =
      readOne (1 : Matrix (Fin 2) (Fin 2) ℂ) (Real.pi / 12) 0 *
        (readOne (0 : Matrix (Fin 2) (Fin 2) ℂ) (Real.pi / 12) 1 * 1) := rfl
  have h0 : (readOne (0 : Matrix (Fin 2) (Fin 2) ℂ) (Real.pi / 12) (1 : Fin 2) :
      Matrix (Fin 2 → Fin 2 × Bool) (Fin 2 → Fin 2 × Bool) ℂ) = 1 := by
    ext f g
    simp only [readOne, Matrix.zero_mul, Matrix.zero_apply, mul_zero, sub_zero, Matrix.one_apply]
    by_cases hfg : f = g
    · subst hfg; simp
    · rw [if_neg hfg]
      by_cases h1 : ∀ j, j ≠ 1 → f j = g j
      · have h2 : f 1 ≠ g 1 := fun h2 => hfg (funext fun j => by
          by_cases hj : j = 1
          · subst hj; exact h2
          · exact h1 j hj)
        rw [if_pos h1, if_neg h2]
        simp
      · rw [if_neg h1]
  rw [hL, h0, Matrix.mul_one, Matrix.mul_one]
  intro h
  let x : Fin 2 → Fin 2 × Bool := ![(0, true), (0, false)]
  let y : Fin 2 → Fin 2 × Bool := ![(0, false), (0, false)]
  have e := congrFun (congrFun h x) y
  rw [relabelMat_mul_apply, mul_relabelMat_apply] at e
  have hx : x ∘ Equiv.swap 0 1 = ![(0, false), (0, true)] := by funext i; fin_cases i <;> rfl
  have hy : relabel (Equiv.swap (0 : Fin 2) 1) y = y := by funext i; fin_cases i <;> rfl
  rw [hx, hy] at e
  have hs : Real.sin (Real.pi / 12) ≠ 0 :=
    (Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith [Real.pi_pos])).ne'
  have hs' : Complex.sin ((Real.pi : ℂ) / 12) ≠ 0 := by
    rw [show ((Real.pi : ℂ) / 12) = ((Real.pi / 12 : ℝ) : ℂ) by push_cast; ring, ← Complex.ofReal_sin]
    exact_mod_cast hs
  simp [readOne, x, y, Fin.forall_fin_two, Matrix.one_apply] at e
  exact hs' e


/-- OWED, STRUCTURAL (a symmetry lemma, not a reader theorem: it holds for every `A`, `θ`, travel, and with the
    reader factor deleted; it follows from `sector_closed_of_relabel` once R1 and R2 are proved). Each exchange
    sector of the per-walker space is closed over the beat. -/
theorem beat_sector_closed (ε : Sign) (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    (sectorProj ε : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) * beat e1 e2 e3 A θ *
      (1 - sectorProj ε) = 0 := by
  exact sector_closed_of_relabel ε _ (fun π => by rw [beat_piT]; exact relabelMat_piT _ π)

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
  obtain ⟨f, g, j0, hf0, hg0, hrest, hPf, hPg⟩ := exists_witness ε a ha hboth hcard hN
  refine ⟨sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε, PEP_idem ε f g, ?_⟩
  rw [keptW_still a ha, freshW_still a ha]
  intro h
  have e := congrFun (congrFun h f) g
  simp only at e
  have hk : ∏ j, (Real.cos (3 * (Real.pi / 12) * a (f j) - 3 * (Real.pi / 12) * a (g j)) : ℂ) = 0 := by
    apply Finset.prod_eq_zero (Finset.mem_univ j0)
    rw [hf0, hg0, show 3 * (Real.pi / 12) * 1 - 3 * (Real.pi / 12) * -1 = Real.pi / 2 by ring, Real.cos_pi_div_two]
    simp
  have hfr : ∏ j, (Real.cos (Real.pi / 12 * a (f j) - Real.pi / 12 * a (g j)) : ℂ) = Real.cos (Real.pi / 6) := by
    rw [Finset.prod_eq_single j0]
    · rw [hf0, hg0]; congr 2; ring
    · intro j _ hj; rw [hrest j hj]; simp
    · intro h; exact absurd (Finset.mem_univ _) h
  rw [hk, hfr, mul_zero, PEP_apply] at e
  exact mul_ne_zero (mul_ne_zero hPf hPg) cos_pi_div_six_cube_ne e.symm

/-- OWED. **The reader-free control, per walker**: the same beat with the reader inert (`θ = 0`) leaves R the same
    kept or fresh, for every state, every travel and every `A`. `walker_kept_not_divisible` must come out different
    from this; if this is REFUTED the definitions of `keptW` and `freshBeatW` are at fault and no rule is read. -/
theorem walker_noread_divisible (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    keptW (beat e1 e2 e3 A 0) ρ = freshBeatW e1 e2 e3 A 0 ρ := by
  rw [freshBeatW, beat, frameW_theta0, frameW_theta0, frameW_theta0]
  have hb : (RotW (fun _ _ => 0) * Lw e3 * (RotW (fun _ _ => 0) * Lw e2) * (RotW (fun _ _ => 0) * Lw e1) :
      Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) = RotW (fun _ _ => 0) * Lw (e1.trans (e2.trans e3)) := by
    simp only [RotW_zero, Matrix.one_mul, Lw_mulN]
  rw [hb, keptW_RotW, keptW_RotW, keptW_RotW, keptW_RotW]
  funext f g
  simp [Function.comp_def]

/-! Second pass (2026-12-19): the minus sector projector vanishes on a list with a repeated mode, so a nonzero entry
of a sector projector gives a nonzero diagonal; the multiset of a list's eigenvalues is blind to relabelling. -/

lemma sectorProj_minus_zero_right (x f : Fin N → M) (i j : Fin N) (hij : i ≠ j) (hf : f i = f j) :
    (sectorProj .minus : Matrix (Fin N → M) (Fin N → M) ℂ) x f = 0 := by
  have hrel : relabel (Equiv.swap i j) f = f := by
    funext k
    simp only [relabel, Function.comp, Equiv.symm_swap]
    by_cases hki : k = i
    · subst hki; rw [Equiv.swap_apply_left, hf]
    · by_cases hkj : k = j
      · subst hkj; rw [Equiv.swap_apply_right, hf]
      · rw [Equiv.swap_apply_of_ne_of_ne hki hkj]
  have e := congrFun (congrFun (sectorProj_relabelR (C := M) (N := N) .minus (Equiv.swap i j)) x) f
  rw [mul_relabelMat_apply, hrel, Matrix.smul_apply] at e
  have e2 : (sectorProj .minus : Matrix (Fin N → M) (Fin N → M) ℂ) x f =
      - (sectorProj .minus : Matrix (Fin N → M) (Fin N → M) ℂ) x f := by
    simpa [signC, Equiv.Perm.sign_swap hij] using e
  linear_combination e2 / 2

lemma sectorProj_minus_zero_left (g y : Fin N → M) (i j : Fin N) (hij : i ≠ j) (hg : g i = g j) :
    (sectorProj .minus : Matrix (Fin N → M) (Fin N → M) ℂ) g y = 0 := by
  have hrel : g ∘ (Equiv.swap i j) = g := by
    funext k
    simp only [Function.comp]
    by_cases hki : k = i
    · subst hki; rw [Equiv.swap_apply_left, hg]
    · by_cases hkj : k = j
      · subst hkj; rw [Equiv.swap_apply_right, hg]
      · rw [Equiv.swap_apply_of_ne_of_ne hki hkj]
  have e := congrFun (congrFun (relabel_sectorProj (C := M) (N := N) .minus (Equiv.swap i j)) g) y
  rw [relabelMat_mul_apply, hrel, Matrix.smul_apply] at e
  have e2 : (sectorProj .minus : Matrix (Fin N → M) (Fin N → M) ℂ) g y =
      - (sectorProj .minus : Matrix (Fin N → M) (Fin N → M) ℂ) g y := by
    simpa [signC, Equiv.Perm.sign_swap hij] using e
  linear_combination e2 / 2

lemma sectorProj_diag_of_right (ε : Sign) (x f : Fin N → M)
    (h : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x f ≠ 0) :
    (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) f f ≠ 0 := by
  cases ε
  · exact sectorProj_plus_diag f
  · apply sectorProj_minus_diag
    intro i j hij
    by_contra hne
    exact h (sectorProj_minus_zero_right x f i j hne hij)

lemma sectorProj_diag_of_left (ε : Sign) (g y : Fin N → M)
    (h : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g y ≠ 0) :
    (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g g ≠ 0 := by
  cases ε
  · exact sectorProj_plus_diag g
  · apply sectorProj_minus_diag
    intro i j hij
    by_contra hne
    exact h (sectorProj_minus_zero_left g y i j hne hij)

omit [Fintype M] [DecidableEq M] in
lemma multiset_relabel (h : M → ℝ) (f : Fin N → M) (π : Equiv.Perm (Fin N)) :
    Finset.univ.val.map (fun i => h (relabel π f i)) = Finset.univ.val.map (fun i => h (f i)) := by
  have : (fun i => h (relabel π f i)) = (fun i => h (f i)) ∘ π.symm := rfl
  rw [this, ← Multiset.map_map]
  simp

lemma exists_perm_of_multiset (u v : Fin N → ℝ) (h : Finset.univ.val.map u = Finset.univ.val.map v) :
    ∃ τ : Equiv.Perm (Fin N), ∀ i, v (τ i) = u i := by
  classical
  have hc : ∀ c, Fintype.card {i // u i = c} = Fintype.card {i // v i = c} := by
    intro c
    have := congrArg (Multiset.count c) h
    rw [Multiset.count_map, Multiset.count_map] at this
    rw [Fintype.card_subtype, Fintype.card_subtype, Finset.card, Finset.card, Finset.filter_val,
      Finset.filter_val]
    have e1 : Multiset.filter (fun i : Fin N => u i = c) Finset.univ.val =
        Multiset.filter (fun i : Fin N => c = u i) Finset.univ.val := Multiset.filter_congr (fun _ _ => eq_comm)
    have e2 : Multiset.filter (fun i : Fin N => v i = c) Finset.univ.val =
        Multiset.filter (fun i : Fin N => c = v i) Finset.univ.val := Multiset.filter_congr (fun _ _ => eq_comm)
    rw [e1, e2]
    convert this
  exact ⟨Equiv.ofFiberEquiv (fun c => Fintype.equivOfCardEq (hc c)), fun i => Equiv.ofFiberEquiv_map _ i⟩

lemma cos_quarter_ite (a b : ℝ) (ha : a = 1 ∨ a = -1) (hb : b = 1 ∨ b = -1) :
    (Real.cos (3 * (Real.pi / 12) * a - 3 * (Real.pi / 12) * b) : ℂ) = if a = b then 1 else 0 := by
  by_cases hab : a = b
  · rw [if_pos hab, hab]; simp
  · rw [if_neg hab, show 3 * (Real.pi / 12) * a - 3 * (Real.pi / 12) * b = Real.pi / 4 * (a - b) by ring,
      cos_quarter_diff a b ha hb hab]
    simp

/-- OWED. **The per-walker record on states of the SET (N = 1, 2, 3).** For two labelled mode lists `f`, `g` whose
    sector states are not zero, the kept beat erases R's coherence between the sector states of `f` and of `g` exactly
    when the MULTISETS of their eigenvalues differ. So in a sector state the per-walker readers record the multiset of
    eigenvalues of the set, not each label's bit (`walker_N2`'s `(+,-)` against `(-,+)` is one state of the set).
    Regime as `walker_kept_not_divisible`. -/
theorem walker_sector_record (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (hN : 1 ≤ N ∧ N ≤ 3)
    (f g : Fin N → M)
    (hfg : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) * stdBasisMatrix f g 1 * sectorProj ε ≠ 0) :
    keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12))
        (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) = 0 ↔
      Finset.univ.val.map (fun i => a (f i)) ≠ Finset.univ.val.map (fun i => a (g i)) := by
  rw [keptW_still a ha]
  have hfac : ∀ x y : Fin N → M,
      (∏ j, (Real.cos (3 * (Real.pi / 12) * a (x j) - 3 * (Real.pi / 12) * a (y j)) : ℂ)) =
        if ∀ j, a (x j) = a (y j) then 1 else 0 := by
    intro x y
    simp_rw [cos_quarter_ite _ _ (ha _) (ha _)]
    rw [Fintype.prod_boole]; congr 1
  simp_rw [hfac]
  obtain ⟨x0, y0, hxy⟩ : ∃ x y, (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε :
      Matrix (Fin N → M) (Fin N → M) ℂ) x y ≠ 0 := by
    by_contra hc
    push_neg at hc
    exact hfg (Matrix.ext hc)
  rw [PEP_apply] at hxy
  have hPf := sectorProj_diag_of_right ε x0 f (left_ne_zero_of_mul hxy)
  have hPg := sectorProj_diag_of_left ε g y0 (right_ne_zero_of_mul hxy)
  constructor
  · intro h hms
    obtain ⟨τ, hτ⟩ := exists_perm_of_multiset (fun i => a (f i)) (fun i => a (g i)) hms
    have e := congrFun (congrFun h f) (g ∘ τ)
    simp only [PEP_apply, Matrix.zero_apply] at e
    rw [if_pos (show ∀ j, a (f j) = a ((g ∘ τ) j) from fun j => (hτ j).symm)] at e
    have hg : g ∘ τ = relabel τ.symm g := by funext i; simp [relabel]
    have hP2 := mul_relabelMat_apply τ.symm (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g g
    rw [sectorProj_relabelR, Matrix.smul_apply, smul_eq_mul] at hP2
    rw [hg, ← hP2] at e
    have hs : signC ε τ.symm ≠ 0 := fun h0 => by
      have := signC_sq ε τ.symm
      rw [h0, zero_mul] at this
      exact zero_ne_one this
    exact mul_ne_zero (mul_ne_zero hPf (mul_ne_zero hs hPg)) one_ne_zero e
  · intro hms
    funext x y
    simp only [PEP_apply, Matrix.zero_apply]
    by_cases hx : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x f = 0
    · simp [hx]
    by_cases hy : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g y = 0
    · simp [hy]
    rw [if_neg]
    · simp
    intro hall
    obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε x f hx
    obtain ⟨σ, hσ⟩ := sectorProj_ne_zero_rel ε g y hy
    apply hms
    rw [← multiset_relabel a f π, ← hπ, hσ, multiset_relabel a y σ]
    congr 1
    funext j
    exact hall j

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

/-! Second pass (2026-12-19), after the freeze: the per-site read of one occupant is local to that occupant and the
bit of its own site (`locS`); two such reads of different occupants commute, and relabelling moves the read of `i`
to the read of `π i`. -/

/-- An operator local to occupant `i` and the bit of the site of its input mode. -/
noncomputable def locS (site : M → V) (i : Fin N) (g : M → M → Bool → Bool → ℂ) :
    Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  fun x y => if (∀ j, j ≠ i → x.1 j = y.1 j) ∧ (∀ v, v ≠ site (y.1 i) → x.2 v = y.2 v) then
    g (x.1 i) (y.1 i) (x.2 (site (y.1 i))) (y.2 (site (y.1 i))) else 0

/-- The one-occupant per-site read on its mode and the bit of its site. -/
noncomputable def wS (A : Matrix M M ℂ) (θ : ℝ) : M → M → Bool → Bool → ℂ :=
  fun m m' b b' => (if m = m' ∧ b = b' then 1 else 0)
    - (1 - Real.cos θ : ℂ) * (A * A) m m' * (if b = b' then 1 else 0)
    - I * (Real.sin θ : ℂ) * A m m' * (if b = b' then 0 else 1)

lemma siteReadOne_locS (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) (i : Fin N) :
    siteReadOne A θ site i = locS site i (wS A θ) := by
  ext x y
  simp only [siteReadOne, locS, wS]
  by_cases h : (∀ j, j ≠ i → x.1 j = y.1 j) ∧ (∀ v, v ≠ site (y.1 i) → x.2 v = y.2 v)
  · rw [if_pos h, if_pos h]
    have e1 : x = y ↔ (x.1 i = y.1 i ∧ x.2 (site (y.1 i)) = y.2 (site (y.1 i))) := by
      constructor
      · rintro rfl; exact ⟨rfl, rfl⟩
      · rintro ⟨h1, h2⟩
        refine Prod.ext (funext fun j => ?_) (funext fun v => ?_)
        · by_cases hj : j = i
          · subst hj; exact h1
          · exact h.1 j hj
        · by_cases hv : v = site (y.1 i)
          · subst hv; exact h2
          · exact h.2 v hv
    have e2 : x.2 = y.2 ↔ x.2 (site (y.1 i)) = y.2 (site (y.1 i)) := by
      constructor
      · intro h2; rw [h2]
      · intro h2
        funext v
        by_cases hv : v = site (y.1 i)
        · subst hv; exact h2
        · exact h.2 v hv
    simp only [e1, e2]
  · rw [if_neg h, if_neg h]

/-- A bit kernel that is blind to flipping both bits (the form `α 1 + β σ_x`). -/
def bitBlind (g : M → M → Bool → Bool → ℂ) : Prop := ∀ m m' b b', g m m' (!b) (!b') = g m m' b b'

lemma wS_bitBlind (A : Matrix M M ℂ) (θ : ℝ) : bitBlind (wS A θ) := by
  intro m m' b b'
  cases b <;> cases b' <;> simp [wS]

lemma bitBlind_comm (g h : M → M → Bool → Bool → ℂ) (hg : bitBlind g) (hh : bitBlind h) (m1 m1' m2 m2' : M)
    (b b' : Bool) :
    ∑ c : Bool, g m1 m1' b c * h m2 m2' c b' = ∑ c : Bool, h m2 m2' b c * g m1 m1' c b' := by
  have g1 := hg m1 m1' true true
  have g2 := hg m1 m1' true false
  have h1 := hh m2 m2' true true
  have h2 := hh m2 m2' true false
  simp only [Bool.not_true, Bool.not_false] at g1 g2 h1 h2
  cases b <;> cases b' <;> simp only [Fintype.sum_bool] <;>
    simp only [g1, g2, h1, h2, ← hg m1 m1' false true, ← hh m2 m2' false true, Bool.not_false] <;> ring

lemma locS_mul_apply (site : M → V) (i j : Fin N) (hij : i ≠ j) (g h : M → M → Bool → Bool → ℂ)
    (x y : (Fin N → M) × (V → Bool)) :
    (locS site i g * locS site j h) x y =
      if (∀ k, k ≠ i → k ≠ j → x.1 k = y.1 k) ∧
          (∀ v, v ≠ site (y.1 i) → v ≠ site (y.1 j) → x.2 v = y.2 v) then
        (if site (y.1 i) = site (y.1 j) then
          ∑ c : Bool, g (x.1 i) (y.1 i) (x.2 (site (y.1 i))) c * h (x.1 j) (y.1 j) c (y.2 (site (y.1 j)))
        else g (x.1 i) (y.1 i) (x.2 (site (y.1 i))) (y.2 (site (y.1 i))) *
          h (x.1 j) (y.1 j) (x.2 (site (y.1 j))) (y.2 (site (y.1 j))))
      else 0 := by
  rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single (Function.update y.1 j (x.1 j))]
  rotate_left
  · intro z1 _ hz1
    apply Finset.sum_eq_zero
    intro z2 _
    simp only [locS]
    split_ifs with h1 h2
    · exfalso; apply hz1; funext k
      by_cases hk : k = j
      · subst hk; rw [Function.update_same]; exact (h1.1 k (Ne.symm hij)).symm
      · rw [Function.update_noteq hk]; exact h2.1 k hk
    · simp
    · simp
    · simp
  · intro h; exact absurd (Finset.mem_univ _) h
  set u := Function.update y.1 j (x.1 j) with hu_def
  have hui : u i = y.1 i := Function.update_noteq hij _ _
  have huj : u j = x.1 j := Function.update_same _ _ _
  have hu : ∀ k, k ≠ j → u k = y.1 k := fun k hk => Function.update_noteq hk _ _
  have hP2 : ∀ k, k ≠ j → u k = y.1 k := hu
  simp only [locS, hui, huj]
  by_cases hc1 : ∀ k, k ≠ i → k ≠ j → x.1 k = y.1 k
  · have hP1 : ∀ k, k ≠ i → x.1 k = u k := by
      intro k hk
      by_cases hkj : k = j
      · subst hkj; rw [huj]
      · rw [hu k hkj]; exact hc1 k hk hkj
    simp only [show (∀ k, k ≠ i → x.1 k = u k) ↔ True from iff_true_intro hP1,
      show (∀ k, k ≠ j → u k = y.1 k) ↔ True from iff_true_intro hP2, true_and]
    by_cases hc2 : ∀ v, v ≠ site (y.1 i) → v ≠ site (y.1 j) → x.2 v = y.2 v
    · rw [if_pos ⟨hc1, hc2⟩]
      by_cases hs : site (y.1 i) = site (y.1 j)
      · rw [if_pos hs, Fintype.sum_bool]
        rw [Fintype.sum_eq_add (Function.update y.2 (site (y.1 j)) true)
          (Function.update y.2 (site (y.1 j)) false)]
        · have hq : ∀ c : Bool, ∀ v, v ≠ site (y.1 i) → x.2 v = Function.update y.2 (site (y.1 j)) c v := by
            intro c v hv
            rw [Function.update_noteq (hs ▸ hv)]
            exact hc2 v hv (hs ▸ hv)
          have hr : ∀ c : Bool, ∀ v, v ≠ site (y.1 j) → Function.update y.2 (site (y.1 j)) c v = y.2 v :=
            fun c v hv => Function.update_noteq hv _ _
          rw [if_pos (hq true), if_pos (hr true), if_pos (hq false), if_pos (hr false)]
          rw [hs]; simp only [Function.update_same]
        · intro e
          have := congrFun e (site (y.1 j))
          simp at this
        · rintro z2 ⟨hz1, hz2⟩
          rw [mul_eq_zero]; right
          rw [if_neg]
          intro hz
          cases hb : z2 (site (y.1 j))
          · apply hz2; funext v
            by_cases hv : v = site (y.1 j)
            · subst hv; rw [Function.update_same, hb]
            · rw [Function.update_noteq hv]; exact hz v hv
          · apply hz1; funext v
            by_cases hv : v = site (y.1 j)
            · subst hv; rw [Function.update_same, hb]
            · rw [Function.update_noteq hv]; exact hz v hv
      · rw [if_neg hs]
        rw [Finset.sum_eq_single (Function.update y.2 (site (y.1 j)) (x.2 (site (y.1 j))))]
        · have hq : ∀ v, v ≠ site (y.1 i) → x.2 v =
              Function.update y.2 (site (y.1 j)) (x.2 (site (y.1 j))) v := by
            intro v hv
            by_cases hvj : v = site (y.1 j)
            · subst hvj; rw [Function.update_same]
            · rw [Function.update_noteq hvj]; exact hc2 v hv hvj
          have hr : ∀ v, v ≠ site (y.1 j) →
              Function.update y.2 (site (y.1 j)) (x.2 (site (y.1 j))) v = y.2 v :=
            fun v hv => Function.update_noteq hv _ _
          rw [if_pos hq, if_pos hr, Function.update_noteq hs, Function.update_same]
        · intro z2 _ hz
          by_cases hr : ∀ v, v ≠ site (y.1 j) → z2 v = y.2 v
          · rw [mul_eq_zero]; left
            rw [if_neg]
            intro hq
            apply hz; funext v
            by_cases hv : v = site (y.1 j)
            · subst hv; rw [Function.update_same]; exact (hq _ (Ne.symm hs)).symm
            · rw [Function.update_noteq hv]; exact hr v hv
          · rw [mul_eq_zero]; right; rw [if_neg hr]
        · intro h; exact absurd (Finset.mem_univ _) h
    · rw [if_neg (fun h => hc2 h.2)]
      apply Finset.sum_eq_zero
      intro z2 _
      push_neg at hc2
      obtain ⟨v, hv1, hv2, hne⟩ := hc2
      by_cases hq : ∀ v, v ≠ site (y.1 i) → x.2 v = z2 v
      · rw [mul_eq_zero]; right; rw [if_neg]
        intro hr; exact hne ((hq v hv1).trans (hr v hv2))
      · rw [mul_eq_zero]; left; rw [if_neg hq]
  · rw [if_neg (fun h => hc1 h.1)]
    apply Finset.sum_eq_zero
    intro z2 _
    rw [mul_eq_zero]; left
    rw [if_neg]
    rintro ⟨h1, -⟩
    apply hc1
    intro k hk hkj
    rw [h1 k hk, hu k hkj]

lemma locS_comm (site : M → V) (i j : Fin N) (hij : i ≠ j) (g h : M → M → Bool → Bool → ℂ)
    (hg : bitBlind g) (hh : bitBlind h) :
    locS site i g * locS site j h = locS site j h * locS site i g := by
  ext x y
  rw [locS_mul_apply site i j hij, locS_mul_apply site j i (Ne.symm hij)]
  have c1 : (∀ k, k ≠ i → k ≠ j → x.1 k = y.1 k) ↔ (∀ k, k ≠ j → k ≠ i → x.1 k = y.1 k) :=
    ⟨fun h k a b => h k b a, fun h k a b => h k b a⟩
  have c2 : (∀ v, v ≠ site (y.1 i) → v ≠ site (y.1 j) → x.2 v = y.2 v) ↔
      (∀ v, v ≠ site (y.1 j) → v ≠ site (y.1 i) → x.2 v = y.2 v) :=
    ⟨fun h k a b => h k b a, fun h k a b => h k b a⟩
  simp only [c1, c2]
  split_ifs with h0 hs hs' hs'
  · rw [hs]; exact bitBlind_comm g h hg hh _ _ _ _ _ _
  · exact absurd hs.symm hs'
  · exact absurd hs'.symm hs
  · ring
  · rfl

lemma relabelS_mul_apply {α : Type} (π : Equiv.Perm (Fin N)) (T : Matrix ((Fin N → M) × (V → Bool)) α ℂ)
    (x : (Fin N → M) × (V → Bool)) (y : α) :
    ((relabelS π : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) * T) x y =
      T (x.1 ∘ π, x.2) y := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (x.1 ∘ π, x.2)]
  · have : x = (relabel π (x.1 ∘ π), x.2) := by ext i <;> simp [relabel]
    simp [relabelS, ← this]
  · intro z _ hz
    have : x ≠ (relabel π z.1, z.2) := by
      intro h; apply hz; rw [h]; ext i <;> simp [relabel]
    simp [relabelS, this]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma mul_relabelS_apply {α : Type} (π : Equiv.Perm (Fin N)) (T : Matrix α ((Fin N → M) × (V → Bool)) ℂ)
    (x : α) (y : (Fin N → M) × (V → Bool)) :
    (T * (relabelS π : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)) x y =
      T x (relabel π y.1, y.2) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (relabel π y.1, y.2)]
  · simp [relabelS]
  · intro z _ hz; simp [relabelS, hz]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma relabelS_mul (π σ : Equiv.Perm (Fin N)) :
    (relabelS π * relabelS σ : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      relabelS (π * σ) := by
  ext x y
  rw [relabelS_mul_apply]
  simp only [relabelS]
  congr 1
  apply propext
  constructor
  · intro h
    have h1 := congrArg Prod.fst h
    have h2 := congrArg Prod.snd h
    simp only at h1 h2
    refine Prod.ext ?_ h2
    rw [← relabel_mul, ← h1]; funext i; simp [relabel]
  · intro h
    rw [h]; ext i <;> simp [relabel, Equiv.Perm.mul_def]

lemma relabelS_locS (site : M → V) (π : Equiv.Perm (Fin N)) (i : Fin N) (g : M → M → Bool → Bool → ℂ) :
    relabelS π * locS site i g = locS site (π i) g * relabelS π := by
  ext x y
  rw [relabelS_mul_apply, mul_relabelS_apply]
  simp only [locS, relabel, Function.comp, Equiv.symm_apply_apply]
  have c1 : (∀ j, j ≠ i → x.1 (π j) = y.1 j) ↔ (∀ j, j ≠ π i → x.1 j = y.1 (π.symm j)) := by
    constructor
    · intro h j hj
      have := h (π.symm j) (fun e => hj (by rw [← e]; simp))
      simpa using this
    · intro h j hj
      have := h (π j) (fun e => hj (π.injective e))
      simpa using this
  simp only [c1]

lemma relabelS_siteLift (π : Equiv.Perm (Fin N)) (e : M ≃ M) :
    (relabelS π * siteLift e : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      siteLift e * relabelS π := by
  ext x y
  rw [relabelS_mul_apply, mul_relabelS_apply]
  simp only [siteLift, liftIdx, relabel]
  congr 1
  apply propext
  constructor
  · intro h
    have h1 := congrArg Prod.fst h
    have h2 := congrArg Prod.snd h
    simp only at h1 h2
    refine Prod.ext ?_ h2
    funext k
    have := congrFun h1 (π.symm k)
    simpa using this
  · intro h
    rw [h]; ext k <;> simp

lemma relabelS_list (site : M → V) (π : Equiv.Perm (Fin N)) (g : M → M → Bool → Bool → ℂ) (l : List (Fin N)) :
    relabelS π * (l.map (fun i => locS site i g)).prod =
      (l.map (fun i => locS site (π i) g)).prod * relabelS π := by
  induction l with
  | nil => simp
  | cons i l ih =>
    rw [List.map_cons, List.prod_cons, ← Matrix.mul_assoc, relabelS_locS, Matrix.mul_assoc, ih,
      List.map_cons, List.prod_cons, Matrix.mul_assoc]

lemma relabelS_siteFrameRead (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) (π : Equiv.Perm (Fin N)) :
    relabelS π * (siteFrameRead A θ site : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      siteFrameRead A θ site * relabelS π := by
  have hR : (siteReadOne A θ site : Fin N → Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      fun i => locS site i (wS A θ) := funext (siteReadOne_locS A θ site)
  rw [siteFrameRead, hR, relabelS_list]
  congr 1
  have hmap : (List.finRange N).map (fun i => locS site (π i) (wS A θ)) =
      ((List.finRange N).map π).map (fun i => locS site i (wS A θ)) := by
    rw [List.map_map]; rfl
  rw [hmap]
  have hnd : ((List.finRange N).map π).Nodup := (List.nodup_finRange N).map π.injective
  have hperm : List.Perm ((List.finRange N).map π) (List.finRange N) :=
    (List.perm_ext_iff_of_nodup hnd (List.nodup_finRange N)).2 (fun a => by
      simp only [List.mem_map, List.mem_finRange, true_and, iff_true]
      exact ⟨π.symm a, by simp⟩)
  apply List.Perm.prod_eq' (hperm.map _)
  rw [List.pairwise_map]
  exact hnd.imp (fun hne => locS_comm site _ _ hne _ _ (wS_bitBlind A θ) (wS_bitBlind A θ))

lemma sectorProjS_idem (ε : Sign) :
    (sectorProjS ε : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) * sectorProjS ε =
      sectorProjS ε := by
  unfold sectorProjS
  rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, Finset.sum_mul_sum]
  simp_rw [Matrix.smul_mul, Matrix.mul_smul, smul_smul, relabelS_mul, ← signC_mul]
  have h : ∀ π : Equiv.Perm (Fin N), ∑ σ, signC ε (π * σ) •
      (relabelS (π * σ) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      ∑ τ, signC ε τ • relabelS τ := fun π =>
    Equiv.sum_comp (Equiv.mulLeft π)
      (fun τ => signC ε τ • (relabelS τ : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ))
  simp_rw [h]
  rw [Finset.sum_const, Finset.card_univ, Fintype.card_perm, Fintype.card_fin, ← Nat.cast_smul_eq_nsmul ℂ,
    smul_smul]
  congr 1
  have : (N.factorial : ℂ) ≠ 0 := by exact_mod_cast Nat.factorial_ne_zero N
  field_simp

lemma comm_sectorProjS (ε : Sign) (T : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)
    (hT : ∀ π : Equiv.Perm (Fin N), relabelS π * T = T * relabelS π) :
    T * sectorProjS ε = sectorProjS ε * T := by
  unfold sectorProjS
  rw [Matrix.mul_smul, Matrix.smul_mul, Finset.mul_sum, Finset.sum_mul]
  congr 1
  refine Finset.sum_congr rfl (fun π _ => ?_)
  rw [Matrix.mul_smul, Matrix.smul_mul, hT π]

/-- OWED, STRUCTURAL (a symmetry lemma like `beat_sector_closed`, not a reader theorem). -/
theorem siteBeat_sector_closed (ε : Sign) (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) :
    (sectorProjS ε : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) *
      siteBeatMat e1 e2 e3 A θ site * (1 - sectorProjS ε) = 0 := by
  apply closed_of_comm _ _ (sectorProjS_idem ε)
  apply comm_sectorProjS
  intro π
  simp only [siteBeatMat, ← Matrix.mul_assoc]
  simp only [Matrix.mul_assoc]
  rw [← Matrix.mul_assoc (relabelS π), relabelS_siteFrameRead, Matrix.mul_assoc, ← Matrix.mul_assoc (relabelS π),
    relabelS_siteLift, Matrix.mul_assoc, ← Matrix.mul_assoc (relabelS π), relabelS_siteFrameRead, Matrix.mul_assoc,
    ← Matrix.mul_assoc (relabelS π), relabelS_siteLift, Matrix.mul_assoc, ← Matrix.mul_assoc (relabelS π),
    relabelS_siteFrameRead, Matrix.mul_assoc, relabelS_siteLift]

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

/-- A mode-diagonal rotation of the site readers, by phases that may depend on the modes. -/
def RotS (φ : (Fin N → M) → V → ℝ) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ :=
  fun x y => if x.1 = y.1 then ∏ v, rot (φ x.1 v) (x.2 v) (y.2 v) else 0

lemma RotS_mul (φ ψ : (Fin N → M) → V → ℝ) : RotS φ * RotS ψ = RotS (fun f v => φ f v + ψ f v) := by
  ext x y
  rw [Matrix.mul_apply, Fintype.sum_prod_type, Finset.sum_eq_single x.1]
  · simp only [RotS, if_true]
    by_cases h : x.1 = y.1
    · simp only [if_pos h]
      simp_rw [← Finset.prod_mul_distrib]
      rw [sum_prod_pi (fun v c => rot (φ x.1 v) (x.2 v) c * rot (ψ x.1 v) c (y.2 v))]
      simp_rw [rot_mul]
    · simp [h]
  · intro m _ hm; simp [RotS, Ne.symm hm]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma RotS_zero : (RotS (fun _ _ => 0) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) = 1 := by
  ext x y
  simp only [RotS, rot_zero, Matrix.one_apply]
  by_cases h1 : x.1 = y.1
  · rw [if_pos h1]
    by_cases h2 : x.2 = y.2
    · have : x = y := Prod.ext h1 h2
      rw [if_pos this]; exact Finset.prod_eq_one (fun v _ => by rw [if_pos (congrFun h2 v)])
    · have : x ≠ y := fun e => h2 (congrArg Prod.snd e)
      rw [if_neg this]
      obtain ⟨v, hv⟩ : ∃ v, x.2 v ≠ y.2 v := by
        by_contra hc; push_neg at hc; exact h2 (funext hc)
      exact Finset.prod_eq_zero (Finset.mem_univ v) (by rw [if_neg hv])
  · have : x ≠ y := fun e => h1 (congrArg Prod.fst e)
    rw [if_neg h1, if_neg this]

lemma RotS_list (l : List (Fin N)) (φ : Fin N → (Fin N → M) → V → ℝ) :
    (l.map (fun i => RotS (φ i))).prod = RotS (fun f v => (l.map (fun i => φ i f v)).sum) := by
  induction l with
  | nil => simpa using RotS_zero.symm
  | cons i l ih => rw [List.map_cons, List.prod_cons, ih, RotS_mul]; simp

lemma siteReadOne_diag (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (site : M → V) (i : Fin N) :
    siteReadOne (diagonal (fun m => (a m : ℂ))) θ site i =
      RotS (fun f v => if v = site (f i) then θ * a (f i) else 0) := by
  ext x y
  simp only [siteReadOne, diag_sq a ha, RotS]
  by_cases hm : x.1 = y.1
  · rw [if_pos hm]
    have hs : site (x.1 i) = site (y.1 i) := by rw [hm]
    rw [Fintype.prod_eq_mul_prod_compl (site (y.1 i))]
    simp only [← hs, if_true]
    have hterm : ∀ v ∈ ({site (x.1 i)}ᶜ : Finset V),
        rot (if v = site (x.1 i) then θ * a (x.1 i) else 0) (x.2 v) (y.2 v) = if x.2 v = y.2 v then 1 else 0 := by
      intro v hv
      have : v ≠ site (x.1 i) := by simpa using hv
      rw [if_neg this, rot_zero]
    rw [Finset.prod_congr rfl hterm]
    have hc1 : ∀ j, j ≠ i → x.1 j = y.1 j := fun j _ => by rw [hm]
    by_cases hc : ∀ v, v ≠ site (x.1 i) → x.2 v = y.2 v
    · rw [if_pos ⟨hc1, hc⟩]
      rw [Finset.prod_eq_one (fun v hv => by rw [if_pos (hc v (by simpa using hv))]), mul_one,
        rot_pm θ _ (ha _)]
      have hmi : y.1 i = x.1 i := by rw [hm]
      rw [hmi, Matrix.one_apply_eq, diagonal_apply_eq]
      by_cases h2 : x.2 (site (x.1 i)) = y.2 (site (x.1 i))
      · have h22 : x.2 = y.2 := funext fun v => by
          by_cases hv : v = site (x.1 i)
          · rw [hv]; exact h2
          · exact hc v hv
        have hxy : x = y := Prod.ext hm h22
        simp only [hxy, h22, h2, if_true]
        ring
      · have h22 : x.2 ≠ y.2 := fun e => h2 (congrFun e _)
        have hxy : x ≠ y := fun e => h22 (congrArg Prod.snd e)
        simp only [hxy, h22, h2, if_true, if_false]
        ring
    · have : ¬ ((∀ j, j ≠ i → x.1 j = y.1 j) ∧ (∀ v, v ≠ site (x.1 i) → x.2 v = y.2 v)) := by
        rintro ⟨-, h⟩; exact hc h
      rw [if_neg this]
      push_neg at hc
      obtain ⟨v, hv, hne⟩ := hc
      rw [Finset.prod_eq_zero (by simpa using hv) (by rw [if_neg hne]), mul_zero]
  · rw [if_neg hm]
    by_cases hc : (∀ j, j ≠ i → x.1 j = y.1 j) ∧ (∀ v, v ≠ site (y.1 i) → x.2 v = y.2 v)
    · rw [if_pos hc]
      have hi : x.1 i ≠ y.1 i := by
        intro e; apply hm; funext j
        by_cases hj : j = i
        · rw [hj]; exact e
        · exact hc.1 j hj
      have hxy : x ≠ y := fun e => hm (congrArg Prod.fst e)
      rw [if_neg hxy, Matrix.one_apply_ne hi, diagonal_apply_ne _ hi]
      ring
    · rw [if_neg hc]

lemma siteFrameRead_diag (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (site : M → V) :
    (siteFrameRead (diagonal (fun m => (a m : ℂ))) θ site :
      Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      RotS (fun f v => ∑ i, if v = site (f i) then θ * a (f i) else 0) := by
  unfold siteFrameRead
  have hr : (siteReadOne (diagonal (fun m => (a m : ℂ))) θ site :
      Fin N → Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      fun i => RotS (fun f v => if v = site (f i) then θ * a (f i) else 0) := funext (siteReadOne_diag a ha θ site)
  rw [hr, RotS_list]
  apply congrArg RotS
  funext f v
  rw [← Fin.sum_univ_def]

lemma mul_siteLift_apply {α : Type} (T : Matrix α ((Fin N → M) × (V → Bool)) ℂ) (e : M ≃ M) (x : α)
    (y : (Fin N → M) × (V → Bool)) :
    (T * (siteLift e : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)) x y =
      T x (liftIdx e y.1, y.2) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (liftIdx e y.1, y.2)]
  · simp [siteLift]
  · intro z _ hz; simp [siteLift, hz]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma siteLift_mul_apply {α : Type} (e : M ≃ M) (T : Matrix ((Fin N → M) × (V → Bool)) α ℂ)
    (x : (Fin N → M) × (V → Bool)) (y : α) :
    ((siteLift e : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) * T) x y =
      T (liftIdx e.symm x.1, x.2) y := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (liftIdx e.symm x.1, x.2)]
  · have : x = (liftIdx e (liftIdx e.symm x.1), x.2) := by
      ext i <;> simp [liftIdx]
    simp [siteLift, ← this]
  · intro z _ hz
    have : x ≠ (liftIdx e z.1, z.2) := by
      intro h; apply hz; rw [h]; ext i <;> simp [liftIdx]
    simp [siteLift, this]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma siteLift_refl : (siteLift (Equiv.refl M) : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) = 1 := by
  ext x y
  simp only [siteLift, liftIdx, Matrix.one_apply]
  congr 1

lemma RotS_mul_lift (φ : (Fin N → M) → V → ℝ) (e : M ≃ M) :
    RotS φ * siteLift e = siteLift e * RotS (fun f v => φ (e ∘ f) v) := by
  ext x y
  rw [mul_siteLift_apply, siteLift_mul_apply]
  simp only [RotS, liftIdx]
  have h1 : (x.1 = ⇑e ∘ y.1) ↔ (⇑e.symm ∘ x.1 = y.1) := by
    constructor <;> intro h
    · rw [h]; funext i; simp
    · rw [← h]; funext i; simp
  have hm : (⇑e ∘ (⇑e.symm ∘ x.1)) = x.1 := by funext i; simp
  simp only [h1, hm]

lemma KS_RotS (Φ : (Fin N → M) → V → ℝ) (e : M ≃ M) (f : Fin N → M) (b : V → Bool) (f' : Fin N → M) :
    (RotS Φ * siteLift e * attach0S : Matrix ((Fin N → M) × (V → Bool)) (Fin N → M) ℂ) (f, b) f' =
      if f = e ∘ f' then ∏ v, rot (Φ f v) (b v) false else 0 := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (f', fun _ => false)]
  · rw [mul_siteLift_apply]
    simp only [attach0S, if_true, mul_one, RotS, liftIdx]
  · intro z _ hz; simp [attach0S, hz]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma keptS_RotS (Φ : (Fin N → M) → V → ℝ) (e : M ≃ M) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    keptS (RotS Φ * siteLift e) ρ = fun f g =>
      ρ (e.symm ∘ f) (e.symm ∘ g) * ∏ v, (Real.cos (Φ f v - Φ g v) : ℂ) := by
  funext f g
  have hK := KS_RotS Φ e
  dsimp only [keptS]
  generalize (RotS Φ * siteLift e * attach0S : Matrix ((Fin N → M) × (V → Bool)) (Fin N → M) ℂ) = K at hK ⊢
  simp only [traceS, Matrix.mul_apply, Matrix.conjTranspose_apply, hK, ite_mul, zero_mul,
    star_ite0, mul_ite, mul_zero, sum_ite_comp]
  simp_rw [mul_comm _ (ρ (e.symm ∘ f) (e.symm ∘ g)), mul_assoc, ← Finset.mul_sum]
  congr 1
  simp_rw [star_prod_C, ← Finset.prod_mul_distrib]
  rw [sum_prod_pi (fun v c => rot (Φ f v) c false * star (rot (Φ g v) c false))]
  simp_rw [rot_kept]

lemma siteBeat_still (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) :
    (siteBeatMat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ (fun _ => ()) :
      Matrix ((Fin N → M) × (Unit → Bool)) ((Fin N → M) × (Unit → Bool)) ℂ) =
      RotS (fun f _ => 3 * ∑ i, θ * a (f i)) * siteLift (Equiv.refl M) := by
  rw [siteBeatMat, siteFrameRead_diag a ha, siteLift_refl]
  simp only [Matrix.mul_one, RotS_mul, if_true]
  apply congrArg RotS; funext f v; ring

lemma siteFrame_still (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) :
    (siteFrameRead (diagonal (fun m => (a m : ℂ))) θ (fun _ => ()) * siteLift (Equiv.refl M) :
      Matrix ((Fin N → M) × (Unit → Bool)) ((Fin N → M) × (Unit → Bool)) ℂ) =
      RotS (fun f _ => ∑ i, θ * a (f i)) * siteLift (Equiv.refl M) := by
  rw [siteFrameRead_diag a ha]
  simp only [if_true]

lemma sum_relabel (a : M → ℝ) (f : Fin N → M) (π : Equiv.Perm (Fin N)) :
    ∑ i, a ((f ∘ π) i) = ∑ i, a (f i) := Equiv.sum_comp π (fun i => a (f i))

lemma siteReadOne_theta0 (A : Matrix M M ℂ) (site : M → V) (i : Fin N) : siteReadOne A 0 site i = 1 := by
  ext x y
  simp only [siteReadOne, Matrix.one_apply]
  by_cases hxy : x = y
  · subst hxy; simp
  · rw [if_neg hxy]
    split_ifs <;> simp [hxy]

lemma siteFrameRead_theta0 (A : Matrix M M ℂ) (site : M → V) :
    (siteFrameRead A 0 site : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) = 1 := by
  unfold siteFrameRead
  have : (siteReadOne A 0 site : Fin N → Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      fun _ => 1 := funext (siteReadOne_theta0 A site)
  rw [this]; simp

lemma siteLift_mul (e e' : M ≃ M) :
    (siteLift e * siteLift e' : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      siteLift (e'.trans e) := by
  ext x y
  rw [siteLift_mul_apply]
  simp only [siteLift, liftIdx]
  congr 1
  apply propext
  constructor
  · intro h
    have h1 := congrArg Prod.fst h
    have h2 := congrArg Prod.snd h
    simp only at h1 h2
    refine Prod.ext ?_ h2
    rw [show (⇑(e'.trans e) ∘ y.1) = ⇑e ∘ (⇑e' ∘ y.1) by funext i; rfl, ← h1]
    funext i; simp
  · intro h
    rw [h]
    refine Prod.ext ?_ rfl
    funext i; simp

lemma siteLift_mul_RotS (e : M ≃ M) (ψ : (Fin N → M) → V → ℝ)
    (X : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) :
    siteLift e * (RotS ψ * X) = RotS (fun f v => ψ (e.symm ∘ f) v) * (siteLift e * X) := by
  rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, RotS_mul_lift]
  congr 2
  apply congrArg RotS
  funext f v
  congr 1; funext i; simp

lemma PEP_idemS {M : Type} [Fintype M] [DecidableEq M] {N : ℕ} (ε : Sign) (f g : Fin N → M) :
    (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) * (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) *
      sectorProj ε = sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε := by
  simp only [← Matrix.mul_assoc, sectorProj_idem_aux]
  rw [Matrix.mul_assoc _ (sectorProj ε) (sectorProj ε), sectorProj_idem_aux]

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
  obtain ⟨f, g, j0, hf0, hg0, hrest, hPf, hPg⟩ := exists_witness ε a ha hboth hcard hN
  refine ⟨sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε, PEP_idemS ε f g, ?_⟩
  rw [siteBeat_still a ha, keptS_RotS, freshBeatS, siteFrame_still a ha, keptS_RotS, keptS_RotS, keptS_RotS]
  intro h
  have e := congrFun (congrFun h f) g
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp, Fintype.prod_unique] at e
  have hd : ∑ i, Real.pi / 12 * a (f i) - ∑ i, Real.pi / 12 * a (g i) = Real.pi / 6 := by
    rw [← Finset.sum_sub_distrib, Finset.sum_eq_single j0]
    · rw [hf0, hg0]; ring
    · intro j _ hj; rw [hrest j hj]; ring
    · intro h; exact absurd (Finset.mem_univ _) h
  have hk : (Real.cos (3 * ∑ i, Real.pi / 12 * a (f i) - 3 * ∑ i, Real.pi / 12 * a (g i)) : ℂ) = 0 := by
    rw [show 3 * ∑ i, Real.pi / 12 * a (f i) - 3 * ∑ i, Real.pi / 12 * a (g i) =
      3 * (∑ i, Real.pi / 12 * a (f i) - ∑ i, Real.pi / 12 * a (g i)) by ring, hd,
      show 3 * (Real.pi / 6) = Real.pi / 2 by ring, Real.cos_pi_div_two]
    simp
  rw [hk, hd, mul_zero, PEP_apply] at e
  apply mul_ne_zero (mul_ne_zero hPf hPg) cos_pi_div_six_cube_ne
  linear_combination -e

/-- OWED. **The reader-free control, per site** (`θ = 0`). -/
theorem site_noread_divisible (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (site : M → V)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    keptS (siteBeatMat e1 e2 e3 A 0 site) ρ = freshBeatS e1 e2 e3 A 0 site ρ := by
  rw [freshBeatS, siteBeatMat, siteFrameRead_theta0, ← RotS_zero]
  have hb : (RotS (fun _ _ => 0) * siteLift e3 * (RotS (fun _ _ => 0) * siteLift e2) *
      (RotS (fun _ _ => 0) * siteLift e1) :
      Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) =
      RotS (fun _ _ => 0) * siteLift (e1.trans (e2.trans e3)) := by
    simp only [RotS_zero, Matrix.one_mul, siteLift_mul]
  rw [hb, keptS_RotS, keptS_RotS, keptS_RotS, keptS_RotS]
  funext f g
  simp [Function.comp_def]

/-- OWED. **The per-site record on states of the SET, at any turn `θ` (both normalisations: `π/12` per occupant,
    or `π/(12 N)` shared).** At one fine site, the kept beat multiplies R's coherence between the sector states of `f`
    and `g` by `cos (3 θ (Σ a∘f - Σ a∘g))`. At `θ = π/12` that is 0 when the sums differ by 2 modulo 4, and `-1` when
    they differ by 4: a phase imprinted between the two branches, not only "not told apart". -/
theorem site_sector_record (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (f g : Fin N → M) :
    keptS (V := Unit)
        (siteBeatMat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ (fun _ => ()))
        (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) =
      (Real.cos (3 * θ * (∑ i, a (f i) - ∑ i, a (g i))) : ℂ) • (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) := by
  rw [siteBeat_still a ha, keptS_RotS]
  ext x y
  rw [Matrix.smul_apply, smul_eq_mul]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp, Fintype.prod_unique]
  by_cases h0 : (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
  · rw [h0]; simp
  · obtain ⟨⟨π, hx⟩, ⟨σ, hy⟩⟩ := PEP_support ε f g x y h0
    rw [mul_comm]
    congr 2
    rw [hx, hy, ← Finset.mul_sum, ← Finset.mul_sum, sum_relabel a f π.symm, sum_relabel a g σ]
    ring


/-- OWED. **The per-site fresh channel on states of the SET, at one fine site, at any turn `θ`**: three frames, a new
    reader each frame, multiply R's coherence between the sector states of `f` and `g` by
    `cos (θ (Σ a∘f - Σ a∘g)) ^ 3`. With `site_sector_record` this is the link from plant P-HS's arithmetic to the
    operator. -/
theorem site_fresh_record (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (f g : Fin N → M) :
    freshBeatS (V := Unit) (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ
        (fun _ => ()) (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) =
      (Real.cos (θ * (∑ i, a (f i) - ∑ i, a (g i))) ^ 3 : ℂ) •
        (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) := by
  rw [freshBeatS, siteFrame_still a ha, keptS_RotS, keptS_RotS, keptS_RotS]
  ext x y
  rw [Matrix.smul_apply, smul_eq_mul]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp, Fintype.prod_unique]
  by_cases h0 : (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
  · rw [h0]; simp
  · obtain ⟨⟨π, hx⟩, ⟨σ, hy⟩⟩ := PEP_support ε f g x y h0
    have hc : (Real.cos (∑ i, θ * a (x i) - ∑ i, θ * a (y i)) : ℂ) =
        Real.cos (θ * (∑ i, a (f i) - ∑ i, a (g i))) := by
      congr 2
      rw [hx, hy, ← Finset.mul_sum, ← Finset.mul_sum, sum_relabel a f π.symm, sum_relabel a g σ]
      ring
    rw [hc]
    ring


end PerSite

/-- OWED. **The per-walker coherence of the planted witness (the link from plants P-H and P-H2 to the operator).**
    No travel, `A` diagonal `±1`, any turn `θ`, N occupants all on eigenvalue `+1` in `f` and all on `-1` in `g`:
    the kept beat multiplies R's coherence between their sector states by `cos (6 θ) ^ N`, the fresh channel by
    `cos (2 θ) ^ (3 N)`. -/
theorem walker_coherence_still {M : Type} [Fintype M] [DecidableEq M] {N : ℕ} (ε : Sign) (a : M → ℝ)
    (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (f g : Fin N → M) (hf : ∀ i, a (f i) = 1) (hg : ∀ i, a (g i) = -1) :
    keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ)
        (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) =
      (Real.cos (6 * θ) ^ N : ℂ) • (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) ∧
    freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ
        (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) =
      (Real.cos (2 * θ) ^ (3 * N) : ℂ) • (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε) := by
  constructor
  · rw [keptW_still a ha]
    ext x y
    rw [Matrix.smul_apply, smul_eq_mul]
    by_cases h0 : (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
    · rw [h0]; simp
    · obtain ⟨⟨π, hx⟩, ⟨σ, hy⟩⟩ := PEP_support ε f g x y h0
      have hfac : ∀ j, (Real.cos (3 * θ * a (x j) - 3 * θ * a (y j)) : ℂ) = Real.cos (6 * θ) := by
        intro j
        rw [hx, hy]
        simp only [Function.comp, hf, hg]
        congr 2; ring
      simp_rw [hfac]
      rw [Finset.prod_const, Finset.card_univ, Fintype.card_fin, mul_comm]
  · rw [freshW_still a ha]
    ext x y
    rw [Matrix.smul_apply, smul_eq_mul]
    by_cases h0 : (sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
    · rw [h0]; simp
    · obtain ⟨⟨π, hx⟩, ⟨σ, hy⟩⟩ := PEP_support ε f g x y h0
      have hfac : ∀ j, (Real.cos (θ * a (x j) - θ * a (y j)) : ℂ) = Real.cos (2 * θ) := by
        intro j
        rw [hx, hy]
        simp only [Function.comp, hf, hg]
        congr 2; ring
      simp_rw [hfac]
      rw [Finset.prod_const, Finset.card_univ, Fintype.card_fin, mul_comm, ← pow_mul, mul_comm N 3]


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

lemma walk_cube : walkTravel.trans (walkTravel.trans walkTravel) = Equiv.refl WalkMode :=
  Equiv.ext fun m => walk_orbit_covers.1 m

lemma walk_cube' : (walkTravel.trans walkTravel).trans walkTravel = Equiv.refl WalkMode :=
  Equiv.ext fun m => walk_orbit_covers.1 m


lemma Lw_mul_RotW {M : Type} [Fintype M] [DecidableEq M] {N : ℕ} (e : M ≃ M) (ψ : (Fin N → M) → Fin N → ℝ)
    (X : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) :
    Lw e * (RotW ψ * X) = RotW (fun f j => ψ (e.symm ∘ f) j) * (Lw e * X) := by
  rw [← Matrix.mul_assoc, ← Matrix.mul_assoc, RotW_mul_lift]
  congr 2
  apply congrArg RotW
  funext f j
  congr 1; funext i; simp

lemma siteOnly_cover (a : WalkMode → ℝ) (hsite : ∀ m m' : WalkMode, m.1 = m'.1 → a m = a m') (m : WalkMode) :
    a m + a (walkTravel.symm m) + a (walkTravel.symm (walkTravel.symm m)) = a (0, 0) + a (1, 0) + a (2, 0) := by
  have h' : ∀ m' : WalkMode, a m' = a (m'.1, 0) := fun m' => hsite _ _ rfl
  rw [h' m, h' (walkTravel.symm m), h' (walkTravel.symm (walkTravel.symm m))]
  have hp : ∀ m : WalkMode,
      (m.1 = 0 ∧ (walkTravel.symm m).1 = 1 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 2) ∨
      (m.1 = 0 ∧ (walkTravel.symm m).1 = 2 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 1) ∨
      (m.1 = 1 ∧ (walkTravel.symm m).1 = 0 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 2) ∨
      (m.1 = 1 ∧ (walkTravel.symm m).1 = 2 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 0) ∨
      (m.1 = 2 ∧ (walkTravel.symm m).1 = 0 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 1) ∨
      (m.1 = 2 ∧ (walkTravel.symm m).1 = 1 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 0) := by decide
  rcases hp m with ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ <;>
    rw [h0, h1, h2] <;> ring

lemma siteOnly_cover_site (a : WalkMode → ℝ) (hsite : ∀ m m' : WalkMode, m.1 = m'.1 → a m = a m') (θ : ℝ)
    (m : WalkMode) (v : Fin 3) :
    (if v = m.1 then θ * a m else 0) + (if v = (walkTravel.symm m).1 then θ * a (walkTravel.symm m) else 0) +
      (if v = (walkTravel.symm (walkTravel.symm m)).1 then θ * a (walkTravel.symm (walkTravel.symm m)) else 0) =
      θ * a (v, 0) := by
  have h' : ∀ m' : WalkMode, a m' = a (m'.1, 0) := fun m' => hsite _ _ rfl
  rw [h' m, h' (walkTravel.symm m), h' (walkTravel.symm (walkTravel.symm m))]
  have hp : ∀ m : WalkMode,
      (m.1 = 0 ∧ (walkTravel.symm m).1 = 1 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 2) ∨
      (m.1 = 0 ∧ (walkTravel.symm m).1 = 2 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 1) ∨
      (m.1 = 1 ∧ (walkTravel.symm m).1 = 0 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 2) ∨
      (m.1 = 1 ∧ (walkTravel.symm m).1 = 2 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 0) ∨
      (m.1 = 2 ∧ (walkTravel.symm m).1 = 0 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 1) ∨
      (m.1 = 2 ∧ (walkTravel.symm m).1 = 1 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 0) := by decide
  rcases hp m with ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ <;>
    rw [h0, h1, h2] <;> fin_cases v <;> simp

lemma walkBeatW_siteOnly {N : ℕ} (a : WalkMode → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hsite : ∀ m m' : WalkMode, m.1 = m'.1 → a m = a m') :
    (walkBeatW (diagonal (fun m => (a m : ℂ))) : Matrix (Fin N → WalkMode × Bool) (Fin N → WalkMode × Bool) ℂ) =
      RotW (fun _ _ => Real.pi / 12 * (a (0, 0) + a (1, 0) + a (2, 0))) * Lw (Equiv.refl WalkMode) := by
  show beat walkTravel walkTravel walkTravel _ _ = _
  rw [beat, frameW_diag _ a ha]
  simp only [Matrix.mul_assoc, Lw_mul_RotW]
  rw [Lw_mulN, Lw_mulN, walk_cube']
  simp only [← Matrix.mul_assoc, RotW_mul]
  refine congrArg (fun X => X * Lw (Equiv.refl WalkMode)) (congrArg RotW ?_)
  funext f j
  simp only [Function.comp_apply]
  rw [← siteOnly_cover a hsite (f j)]
  ring

lemma walkBeatS_siteOnly {N : ℕ} (a : WalkMode → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hsite : ∀ m m' : WalkMode, m.1 = m'.1 → a m = a m') :
    (walkBeatS (diagonal (fun m => (a m : ℂ))) :
      Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ) =
      RotS (fun _ v => ∑ _i : Fin N, Real.pi / 12 * a (v, 0)) * siteLift (Equiv.refl WalkMode) := by
  show siteBeatMat walkTravel walkTravel walkTravel _ _ _ = _
  rw [siteBeatMat, siteFrameRead_diag a ha]
  simp only [Matrix.mul_assoc, siteLift_mul_RotS]
  rw [siteLift_mul, siteLift_mul, walk_cube']
  simp only [← Matrix.mul_assoc, RotS_mul]
  refine congrArg (fun X => X * siteLift (Equiv.refl WalkMode)) (congrArg RotS ?_)
  funext f v
  simp only [Function.comp_apply]
  rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl (fun i _ => by rw [← add_assoc]; exact siteOnly_cover_site a hsite _ (f i) v)

/-- OWED, STRUCTURAL (the admission of the fifth reader's hole 2, as a statement). **Per walker the set's kept beat is
    the lone walker's carried to each occupant**, for every `A`, every `N` and every state: `readOne A θ i` acts on
    occupant `i` and its reader alone and the lifted travel moves each occupant by the same `e`. So every per-walker
    READER instance at N = 2, 3 is the lone walker's result repeated, and says nothing about the set. If REFUTED, a
    definition is at fault (CONTROL-BROKEN). -/
theorem walker_walk_is_lone {N : ℕ} (A : Matrix WalkMode WalkMode ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptW (walkBeatW A) ρ = loneCarriedW A ρ := by
  have hK : ∀ x m, loneKW A x m = (beat1 walkTravel walkTravel walkTravel A (Real.pi / 12) * att1 : Matrix (WalkMode × Bool) WalkMode ℂ) x m := by
    intro x m
    simp only [loneKW, walkBeatW, beat_attach0_piT, piT, Fin.prod_univ_one]
  funext f g
  simp only [keptW, walkBeatW, beat_attach0_piT, traceW, loneCarriedW, hK, Matrix.mul_apply,
    Matrix.conjTranspose_apply, piT, Finset.sum_mul]
  refine Finset.sum_congr rfl (fun b _ => ?_)
  rw [Finset.sum_comm]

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

/-! Second pass (2026-12-19): the three walk reader statements at the class `spin`, at N = 1, 2, 3 and both signs.
The class `spin` commutes with the travel: per walker the walk's beat is the still beat, and per site each occupant
meets each site reader once a beat with its own spin. These are the `spin` instances of
`walker_kept_not_divisible_walk`, `site_kept_not_divisible_walk` and `site_walk_not_lone`; the classes `walkOn` and
`walkAll` are not covered by them, so those three statements stay owed. -/

lemma spin_pm (m : WalkMode) : spinSign m = 1 ∨ spinSign m = -1 := by
  unfold spinSign; split_ifs <;> simp

lemma spin_travel_symm (m : WalkMode) : spinSign (walkTravel.symm m) = spinSign m := by
  unfold spinSign; rfl

lemma walk_cube_symm : ∀ m : WalkMode, walkTravel.symm (walkTravel.symm (walkTravel.symm m)) = m := by
  decide

lemma walk_cube_symm_comp {N : ℕ} (h : Fin N → WalkMode) :
    walkTravel.symm ∘ (walkTravel.symm ∘ (walkTravel.symm ∘ h)) = h := by
  funext i; exact walk_cube_symm (h i)

lemma walkBeatW_spinN {N : ℕ} :
    (walkBeatW (classA .spin) : Matrix (Fin N → WalkMode × Bool) (Fin N → WalkMode × Bool) ℂ) =
      RotW (fun f j => 3 * (Real.pi / 12 * spinSign (f j))) * Lw (Equiv.refl WalkMode) := by
  have hcomm : (RotW (fun f j => Real.pi / 12 * spinSign (f j)) * Lw walkTravel :
      Matrix (Fin N → WalkMode × Bool) (Fin N → WalkMode × Bool) ℂ) =
      Lw walkTravel * RotW (fun f j => Real.pi / 12 * spinSign (f j)) := by
    rw [RotW_mul_lift]; rfl
  have hc2 : ∀ X : Matrix (Fin N → WalkMode × Bool) (Fin N → WalkMode × Bool) ℂ,
      Lw walkTravel * (RotW (fun f j => Real.pi / 12 * spinSign (f j)) * X) =
      RotW (fun f j => Real.pi / 12 * spinSign (f j)) * (Lw walkTravel * X) := by
    intro X; rw [← Matrix.mul_assoc, ← hcomm, Matrix.mul_assoc]
  show beat walkTravel walkTravel walkTravel (diagonal (fun m => (spinSign m : ℂ))) (Real.pi / 12) = _
  rw [beat, frameW_diag _ spinSign spin_pm]
  simp only [Matrix.mul_assoc, hc2]
  rw [Lw_mulN, Lw_mulN]
  simp only [walk_cube, walk_cube', Lw_refl, Matrix.mul_one, RotW_mul]
  apply congrArg RotW; funext f j; ring

/-- At the class `spin` the walk's per-walker beat leaves R as the still beat does, kept and fresh. -/
lemma keptW_walk_spin {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptW (walkBeatW (classA .spin)) ρ =
      keptW (beat (Equiv.refl _) (Equiv.refl _) (Equiv.refl _) (diagonal fun m => (spinSign m : ℂ))
        (Real.pi / 12)) ρ := by
  rw [walkBeatW_spinN, keptW_RotW, keptW_still spinSign spin_pm]
  funext f g
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
  congr 1
  refine Finset.prod_congr rfl (fun j _ => ?_)
  congr 2; ring

lemma freshW_walk_spin {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    freshBeatW walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) ρ =
      freshBeatW (Equiv.refl _) (Equiv.refl _) (Equiv.refl _) (diagonal fun m => (spinSign m : ℂ))
        (Real.pi / 12) ρ := by
  show freshBeatW _ _ _ (diagonal fun m => (spinSign m : ℂ)) _ ρ = _
  rw [freshW_still spinSign spin_pm, freshBeatW, frameW_diag _ spinSign spin_pm, keptW_RotW, keptW_RotW,
    keptW_RotW]
  funext f g
  simp only [Function.comp_apply, spin_travel_symm, walk_cube_symm_comp]
  ring

/-- **`walker_kept_not_divisible_walk` at the class `spin`** (N = 1, 2, 3, both signs). -/
theorem walker_kept_not_divisible_walk_spin {N : ℕ} (ε : Sign) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (walkBeatW (classA .spin)) ρ ≠
      freshBeatW walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) ρ := by
  have hboth : ∃ m m' : WalkMode, spinSign m ≠ spinSign m' := ⟨(0, 0), (0, 1), by norm_num [spinSign]⟩
  have hcard : ε = Sign.minus → N + 1 ≤ Fintype.card WalkMode := fun _ => by
    simp only [Fintype.card_prod, Fintype.card_fin]; omega
  obtain ⟨ρ, hρ, hne⟩ := walker_kept_not_divisible ε spinSign spin_pm hboth hcard hN
  exact ⟨ρ, hρ, by rw [keptW_walk_spin, freshW_walk_spin]; exact hne⟩

/-- A witness from one entry: if two maps act on the entry `(f, g)` by different factors, the sector state of
    `(f, g)` separates them. -/
lemma witness_of_factors {N : ℕ} (ε : Sign)
    (K F : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ → Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ)
    (f g : Fin N → WalkMode) (hf : (sectorProj ε : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) f f ≠ 0)
    (hg : (sectorProj ε : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) g g ≠ 0) (kf ff : ℂ)
    (hK : ∀ ρ, K ρ f g = ρ f g * kf) (hF : ∀ ρ, F ρ f g = ρ f g * ff) (hne : kf ≠ ff) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧ K ρ ≠ F ρ := by
  refine ⟨sectorProj ε * stdBasisMatrix f g 1 * sectorProj ε, PEP_idem ε f g, fun h => hne ?_⟩
  have e := congrFun (congrFun h f) g
  rw [hK, hF, PEP_apply] at e
  exact mul_left_cancel₀ (mul_ne_zero hf hg) e

lemma spin_cover_site (θ : ℝ) (m : WalkMode) (v : Fin 3) :
    (if v = m.1 then θ * spinSign m else 0) +
      (if v = (walkTravel.symm m).1 then θ * spinSign (walkTravel.symm m) else 0) +
      (if v = (walkTravel.symm (walkTravel.symm m)).1 then θ * spinSign (walkTravel.symm (walkTravel.symm m))
        else 0) = θ * spinSign m := by
  simp only [spin_travel_symm]
  have hp : ∀ m : WalkMode,
      (m.1 = 0 ∧ (walkTravel.symm m).1 = 1 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 2) ∨
      (m.1 = 0 ∧ (walkTravel.symm m).1 = 2 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 1) ∨
      (m.1 = 1 ∧ (walkTravel.symm m).1 = 0 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 2) ∨
      (m.1 = 1 ∧ (walkTravel.symm m).1 = 2 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 0) ∨
      (m.1 = 2 ∧ (walkTravel.symm m).1 = 0 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 1) ∨
      (m.1 = 2 ∧ (walkTravel.symm m).1 = 1 ∧ (walkTravel.symm (walkTravel.symm m)).1 = 0) := by decide
  rcases hp m with ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ | ⟨h0, h1, h2⟩ <;>
    rw [h0, h1, h2] <;> fin_cases v <;> simp

lemma walkBeatS_spin {N : ℕ} :
    (walkBeatS (classA .spin) :
      Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ) =
      RotS (fun f _ => ∑ i : Fin N, Real.pi / 12 * spinSign (f i)) * siteLift (Equiv.refl WalkMode) := by
  show siteBeatMat walkTravel walkTravel walkTravel (diagonal fun m => (spinSign m : ℂ)) _ _ = _
  rw [siteBeatMat, siteFrameRead_diag spinSign spin_pm]
  simp only [Matrix.mul_assoc, siteLift_mul_RotS]
  rw [siteLift_mul, siteLift_mul, walk_cube']
  simp only [← Matrix.mul_assoc, RotS_mul]
  refine congrArg (fun X => X * siteLift (Equiv.refl WalkMode)) (congrArg RotS ?_)
  funext f v
  simp only [Function.comp_apply]
  rw [← Finset.sum_add_distrib, ← Finset.sum_add_distrib]
  exact Finset.sum_congr rfl (fun i _ => by rw [← add_assoc]; exact spin_cover_site _ (f i) v)

/-- The per-frame phase of the site readers at the class `spin`. -/
def spinPhase {N : ℕ} (f : Fin N → WalkMode) (v : Fin 3) : ℝ :=
  ∑ i, if v = (f i).1 then Real.pi / 12 * spinSign (f i) else 0

lemma keptS_walk_spin {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (f g : Fin N → WalkMode) :
    keptS (walkBeatS (classA .spin)) ρ f g =
      ρ f g * ∏ _v : Fin 3, (Real.cos (∑ i, Real.pi / 12 * spinSign (f i) - ∑ i, Real.pi / 12 * spinSign (g i)) : ℂ) := by
  rw [walkBeatS_spin, keptS_RotS]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]

lemma freshS_walk_spin {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (f g : Fin N → WalkMode) :
    freshBeatS walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) Prod.fst ρ f g =
      ρ f g * ((∏ v : Fin 3, (Real.cos (spinPhase (walkTravel.symm ∘ (walkTravel.symm ∘ f)) v -
          spinPhase (walkTravel.symm ∘ (walkTravel.symm ∘ g)) v) : ℂ)) *
        (∏ v : Fin 3, (Real.cos (spinPhase (walkTravel.symm ∘ f) v - spinPhase (walkTravel.symm ∘ g) v) : ℂ)) *
        (∏ v : Fin 3, (Real.cos (spinPhase f v - spinPhase g v) : ℂ))) := by
  show freshBeatS _ _ _ (diagonal fun m => (spinSign m : ℂ)) _ _ ρ f g = _
  rw [freshBeatS, siteFrameRead_diag spinSign spin_pm, keptS_RotS, keptS_RotS, keptS_RotS]
  simp only [walk_cube_symm_comp, spinPhase]
  ring

lemma loneKS_spin (x : WalkMode) (b : Fin 3 → Bool) (m : WalkMode) :
    loneKS (classA .spin) (x, b) m = if x = m then ∏ v, rot (Real.pi / 12 * spinSign x) (b v) false else 0 := by
  unfold loneKS
  rw [walkBeatS_spin, KS_RotS]
  by_cases h : x = m
  · subst h; simp
  · have h' : ¬ ((fun _ : Fin 1 => x) = (Equiv.refl WalkMode) ∘ fun _ => m) := fun e => h (congrFun e 0)
    rw [if_neg h', if_neg h]

lemma prod_ite_eq_fun {N : ℕ} (f f' : Fin N → WalkMode) (X : Fin N → ℂ) :
    ∏ i, (if f i = f' i then X i else 0) = if f = f' then ∏ i, X i else 0 := by
  by_cases h : f = f'
  · subst h; simp
  · rw [if_neg h]
    obtain ⟨j, hj⟩ : ∃ j, f j ≠ f' j := by by_contra hc; push_neg at hc; exact h (funext hc)
    exact Finset.prod_eq_zero (Finset.mem_univ j) (by rw [if_neg hj])

lemma loneCarriedS_spin {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (f g : Fin N → WalkMode) :
    loneCarriedS (classA .spin) ρ f g =
      ρ f g * ∏ i, ∏ _v : Fin 3, (Real.cos (Real.pi / 12 * spinSign (f i) - Real.pi / 12 * spinSign (g i)) : ℂ) := by
  unfold loneCarriedS
  simp only [loneKS_spin, prod_ite_eq_fun, ite_mul, zero_mul, star_ite0, mul_ite, mul_zero]
  simp only [Finset.sum_ite_eq, Finset.mem_univ, if_true]
  simp_rw [show ∀ (A B : ℂ), A * ρ f g * B = ρ f g * (A * B) from fun A B => by ring]
  rw [← Finset.mul_sum]
  congr 1
  simp_rw [star_prod_C, ← Finset.prod_mul_distrib]
  rw [sum_prod_pi (fun i (β : Fin 3 → Bool) => ∏ v, rot (Real.pi / 12 * spinSign (f i)) (β v) false *
    star (rot (Real.pi / 12 * spinSign (g i)) (β v) false))]
  refine Finset.prod_congr rfl (fun i _ => ?_)
  rw [sum_prod_pi (fun v (c : Bool) => rot (Real.pi / 12 * spinSign (f i)) c false *
    star (rot (Real.pi / 12 * spinSign (g i)) c false))]
  simp_rw [rot_kept]

lemma cos_pi12_pos : 0 < Real.cos (Real.pi / 12) :=
  Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩

lemma cos_pi12_lt_one : Real.cos (Real.pi / 12) < 1 := by
  rw [← Real.cos_zero]
  exact Real.cos_lt_cos_of_nonneg_of_le_pi le_rfl (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])

lemma cos_pi6_pos : 0 < Real.cos (Real.pi / 6) :=
  Real.cos_pos_of_mem_Ioo ⟨by linarith [Real.pi_pos], by linarith [Real.pi_pos]⟩

lemma cos_pi6_lt_one : Real.cos (Real.pi / 6) < 1 := by
  rw [← Real.cos_zero]
  exact Real.cos_lt_cos_of_nonneg_of_le_pi le_rfl (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])

lemma diag_ne_of_inj {N : ℕ} (ε : Sign) (f : Fin N → WalkMode) (hf : Function.Injective f) :
    (sectorProj ε : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) f f ≠ 0 := by
  cases ε
  · exact sectorProj_plus_diag f
  · exact sectorProj_minus_diag f hf


lemma spinSign_s0 (s : Fin 3) : spinSign (s, 0) = 1 := by simp [spinSign]
lemma spinSign_s1 (s : Fin 3) : spinSign (s, 1) = -1 := by simp [spinSign]

lemma norm_cos_prod_le {ι : Type} [Fintype ι] [DecidableEq ι] (x : ι → ℝ) (j : ι) :
    ‖∏ i, (Real.cos (x i) : ℂ)‖ ≤ |Real.cos (x j)| := by
  rw [norm_prod]
  simp only [Complex.norm_real, Real.norm_eq_abs]
  rw [← Finset.mul_prod_erase _ _ (Finset.mem_univ j)]
  exact mul_le_of_le_one_right (abs_nonneg _)
    (Finset.prod_le_one (fun _ _ => abs_nonneg _) (fun _ _ => Real.abs_cos_le_one _))

lemma norm_cos_prod_le_one {ι : Type} [Fintype ι] [DecidableEq ι] [Nonempty ι] (x : ι → ℝ) :
    ‖∏ i, (Real.cos (x i) : ℂ)‖ ≤ 1 :=
  (norm_cos_prod_le x (Classical.arbitrary ι)).trans (Real.abs_cos_le_one _)

lemma abs_cos_pi12_lt : |Real.cos (Real.pi / 12)| < 1 := by
  rw [abs_of_pos cos_pi12_pos]; exact cos_pi12_lt_one

lemma abs_cos_pi6_lt : |Real.cos (Real.pi / 6)| < 1 := by
  rw [abs_of_pos cos_pi6_pos]; exact cos_pi6_lt_one

/-- The kept factor is one and the other factor has norm below one: they differ. -/
lemma one_ne_of_norm_lt (z : ℂ) (h : ‖z‖ < 1) : (1 : ℂ) ≠ z := by
  rintro rfl; simp at h

lemma kept_one {N : ℕ} (f g : Fin N → WalkMode) (h : ∑ i, Real.pi / 12 * spinSign (f i) - ∑ i, Real.pi / 12 * spinSign (g i) = 0) :
    ∏ _v : Fin 3, (Real.cos (∑ i, Real.pi / 12 * spinSign (f i) - ∑ i, Real.pi / 12 * spinSign (g i)) : ℂ) = 1 := by
  rw [h]; simp

/-- **`site_walk_not_lone` at the class `spin`** (N = 2, 3, both signs): two occupants of opposite spin that swap
    spins leave the shared site readers turned by the sum of their spins, zero, so the kept factor is one, while the
    private readers each record a spin and damp the coherence. -/
theorem site_walk_not_lone_spin {N : ℕ} (ε : Sign) (hN : 2 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .spin)) ρ ≠ loneCarriedS (classA .spin) ρ := by
  have key : ∀ f g : Fin N → WalkMode, Function.Injective f → Function.Injective g →
      ∑ i, Real.pi / 12 * spinSign (f i) - ∑ i, Real.pi / 12 * spinSign (g i) = 0 →
      ∀ i0 : Fin N, |Real.cos (Real.pi / 12 * spinSign (f i0) - Real.pi / 12 * spinSign (g i0))| < 1 →
      ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
        keptS (walkBeatS (classA .spin)) ρ ≠ loneCarriedS (classA .spin) ρ := by
    intro f g hf hg h0 i0 hlt
    refine witness_of_factors ε _ _ f g (diag_ne_of_inj ε f hf) (diag_ne_of_inj ε g hg) _ _
      (fun ρ => keptS_walk_spin ρ f g) (fun ρ => loneCarriedS_spin ρ f g) ?_
    rw [kept_one f g h0]
    apply one_ne_of_norm_lt
    rw [norm_prod]
    calc ∏ i, ‖∏ _v : Fin 3, (Real.cos (Real.pi / 12 * spinSign (f i) - Real.pi / 12 * spinSign (g i)) : ℂ)‖
        ≤ ‖∏ _v : Fin 3, (Real.cos (Real.pi / 12 * spinSign (f i0) - Real.pi / 12 * spinSign (g i0)) : ℂ)‖ := by
          rw [← Finset.mul_prod_erase _ _ (Finset.mem_univ i0)]
          exact mul_le_of_le_one_right (norm_nonneg _)
            (Finset.prod_le_one (fun _ _ => norm_nonneg _) (fun i _ => norm_cos_prod_le_one
              (fun _ : Fin 3 => Real.pi / 12 * spinSign (f i) - Real.pi / 12 * spinSign (g i))))
      _ ≤ |Real.cos (Real.pi / 12 * spinSign (f i0) - Real.pi / 12 * spinSign (g i0))| :=
          norm_cos_prod_le (fun _ : Fin 3 => _) 0
      _ < 1 := hlt
  have h6 : |Real.cos (Real.pi / 12 * 1 - Real.pi / 12 * -1)| < 1 := by
    rw [show Real.pi / 12 * 1 - Real.pi / 12 * -1 = Real.pi / 6 by ring]; exact abs_cos_pi6_lt
  obtain ⟨h1, h3⟩ := hN
  interval_cases N
  · refine key ![(0, 0), (1, 1)] ![(0, 1), (1, 0)] (by decide) (by decide) ?_ 0 ?_
    · simp only [Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, spinSign_s0,
        spinSign_s1]; ring
    · simpa only [Matrix.cons_val_zero, spinSign_s0, spinSign_s1] using h6
  · refine key ![(0, 0), (1, 1), (2, 0)] ![(0, 1), (1, 0), (2, 0)] (by decide) (by decide) ?_ 0 ?_
    · simp only [Fin.sum_univ_three, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.head_cons, Matrix.tail_cons, spinSign_s0, spinSign_s1]; ring
    · simpa only [Matrix.cons_val_zero, spinSign_s0, spinSign_s1] using h6

lemma site_kept_spin_key {N : ℕ} (ε : Sign) (f g : Fin N → WalkMode) (hf : Function.Injective f)
    (hg : Function.Injective g)
    (h0 : ∑ i, Real.pi / 12 * spinSign (f i) - ∑ i, Real.pi / 12 * spinSign (g i) = 0)
    (hlt : |Real.cos (spinPhase f 0 - spinPhase g 0)| < 1) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .spin)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) Prod.fst ρ := by
  refine witness_of_factors ε _ _ f g (diag_ne_of_inj ε f hf) (diag_ne_of_inj ε g hg) _ _
    (fun ρ => keptS_walk_spin ρ f g) (fun ρ => freshS_walk_spin ρ f g) ?_
  rw [kept_one f g h0]
  apply one_ne_of_norm_lt
  rw [norm_mul, norm_mul]
  set A := ∏ v : Fin 3, (Real.cos (spinPhase (walkTravel.symm ∘ (walkTravel.symm ∘ f)) v -
    spinPhase (walkTravel.symm ∘ (walkTravel.symm ∘ g)) v) : ℂ) with hA
  set B := ∏ v : Fin 3, (Real.cos (spinPhase (walkTravel.symm ∘ f) v - spinPhase (walkTravel.symm ∘ g) v) : ℂ)
    with hB
  set C := ∏ v : Fin 3, (Real.cos (spinPhase f v - spinPhase g v) : ℂ) with hC
  have a1 : ‖A‖ ≤ 1 := norm_cos_prod_le_one _
  have a2 : ‖B‖ ≤ 1 := norm_cos_prod_le_one _
  have a3 : ‖C‖ ≤ |Real.cos (spinPhase f 0 - spinPhase g 0)| := norm_cos_prod_le (fun v : Fin 3 => _) 0
  have n1 := norm_nonneg A
  have n2 := norm_nonneg B
  have n3 := norm_nonneg C
  have : ‖A‖ * ‖B‖ ≤ 1 := mul_le_one₀ a1 n2 a2
  calc ‖A‖ * ‖B‖ * ‖C‖ ≤ 1 * ‖C‖ := mul_le_mul_of_nonneg_right this n3
    _ < 1 := by rw [one_mul]; exact lt_of_le_of_lt a3 hlt

lemma site_kept_spin_N1 (ε : Sign) :
    ∃ ρ : Matrix (Fin 1 → WalkMode) (Fin 1 → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .spin)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) Prod.fst ρ := by
  refine site_kept_spin_key ε ![(0, 0)] ![(1, 0)] (fun i j _ => Subsingleton.elim i j)
    (fun i j _ => Subsingleton.elim i j) ?_ ?_
  · simp only [Fin.sum_univ_one, Matrix.cons_val_zero, spinSign_s0]; ring
  · rw [show spinPhase ![((0 : Fin 3), (0 : Fin 2))] 0 - spinPhase ![((1 : Fin 3), (0 : Fin 2))] 0 =
        Real.pi / 12 by
      simp only [spinPhase, Fin.sum_univ_one, Matrix.cons_val_zero, spinSign_s0]
      norm_num]
    exact abs_cos_pi12_lt

lemma site_kept_spin_N2 (ε : Sign) :
    ∃ ρ : Matrix (Fin 2 → WalkMode) (Fin 2 → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .spin)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) Prod.fst ρ := by
  refine site_kept_spin_key ε ![(0, 0), (1, 0)] ![(1, 0), (2, 0)] (by decide) (by decide) ?_ ?_
  · simp only [Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, spinSign_s0]; ring
  · rw [show spinPhase ![((0 : Fin 3), (0 : Fin 2)), (1, 0)] 0 - spinPhase ![((1 : Fin 3), (0 : Fin 2)), (2, 0)] 0 =
        Real.pi / 12 by
      simp only [spinPhase, Fin.sum_univ_two, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons,
        spinSign_s0, show ((0 : Fin 3) = 1) ↔ False from by decide, show ((0 : Fin 3) = 2) ↔ False from by decide,
        if_false]
      norm_num]
    exact abs_cos_pi12_lt

lemma site_kept_spin_N3 (ε : Sign) :
    ∃ ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .spin)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) Prod.fst ρ := by
  refine site_kept_spin_key ε ![(0, 0), (1, 0), (2, 1)] ![(1, 0), (2, 0), (0, 1)] (by decide) (by decide) ?_ ?_
  · simp only [Fin.sum_univ_three, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
      Matrix.head_cons, Matrix.tail_cons, spinSign_s0, spinSign_s1]; ring
  · rw [show spinPhase ![((0 : Fin 3), (0 : Fin 2)), (1, 0), (2, 1)] 0 -
        spinPhase ![((1 : Fin 3), (0 : Fin 2)), (2, 0), (0, 1)] 0 = Real.pi / 6 by
      simp only [spinPhase, Fin.sum_univ_three, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.cons_val_two,
        Matrix.head_cons, Matrix.tail_cons, spinSign_s0, spinSign_s1, show ((0 : Fin 3) = 1) ↔ False from by decide,
        show ((0 : Fin 3) = 2) ↔ False from by decide, if_false]
      norm_num
      ring]
    exact abs_cos_pi6_lt

/-- **`site_kept_not_divisible_walk` at the class `spin`** (N = 1, 2, 3, both signs): the same spins shifted one site
    on. Kept factor one (every site reader is turned once a beat by each occupant, the same spins in both
    branches); the fresh factor has a factor `cos (π/12)` or `cos (π/6)` at site 0 in the last frame, so its norm is
    below one. -/
theorem site_kept_not_divisible_walk_spin {N : ℕ} (ε : Sign) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .spin)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .spin) (Real.pi / 12) Prod.fst ρ := by
  obtain ⟨h1, h3⟩ := hN
  interval_cases N
  · exact site_kept_spin_N1 ε
  · exact site_kept_spin_N2 ε
  · exact site_kept_spin_N3 ε

/-- OWED, THE FIFTH READER'S FINDING, kept (the site-degenerate class, part 1). For every `a` that is a function of
    the site only, the kept beat on the walk's cell leaves R unchanged, per walker and per site, every `N`: each
    occupant's read sum is `Σ_v a(v)` whatever its mode, so the readers end in one state and the modes return.
    Computed exactly before staking (`degenerate_joint.mjs`, N = 1, 2, 3, both placements, two rational turns and
    `π/12` in floating point): SEEN. -/
theorem siteOnly_kept_fixes_R {N : ℕ} (a : WalkMode → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hsite : ∀ m m' : WalkMode, m.1 = m'.1 → a m = a m') (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptW (walkBeatW (diagonal (fun m => (a m : ℂ)))) ρ = ρ ∧
    keptS (walkBeatS (diagonal (fun m => (a m : ℂ)))) ρ = ρ := by
  constructor
  · rw [walkBeatW_siteOnly a ha hsite, keptW_RotW]
    funext f g
    simp
  · rw [walkBeatS_siteOnly a ha hsite, keptS_RotS]
    funext f g
    simp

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

section Readers
variable {M : Type} [Fintype M] [DecidableEq M]

lemma readersW_RotW (Φ : (Fin 3 → M) → Fin 3 → ℝ) (e : M ≃ M) (ρ : Matrix (Fin 3 → M) (Fin 3 → M) ℂ)
    (b b' : Fin 3 → Bool) :
    readersW (keptStateW (RotW Φ * Lw e) ρ) b b' = ∑ f : Fin 3 → M,
      ρ (e.symm ∘ f) (e.symm ∘ f) * ((∏ j, rot (Φ f j) (b j) false) * star (∏ j, rot (Φ f j) (b' j) false)) := by
  have hK := K_RotW Φ e
  dsimp only [keptStateW]
  generalize (RotW Φ * Lw e * attach0 : Matrix (Fin 3 → M × Bool) (Fin 3 → M) ℂ) = K at hK ⊢
  simp only [readersW, Matrix.mul_apply, Matrix.conjTranspose_apply, hK, ite_mul, zero_mul,
    star_ite0, mul_ite, mul_zero, sum_ite_comp]
  refine Finset.sum_congr rfl (fun f _ => ?_)
  ring

end Readers

lemma readersS_RotS {M V : Type} [Fintype M] [DecidableEq M] [Fintype V] [DecidableEq V] {N : ℕ}
    (Φ : (Fin N → M) → V → ℝ) (e : M ≃ M) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) (b b' : V → Bool) :
    readersS (keptStateS (RotS Φ * siteLift e) ρ) b b' = ∑ f : Fin N → M,
      ρ (e.symm ∘ f) (e.symm ∘ f) * ((∏ v, rot (Φ f v) (b v) false) * star (∏ v, rot (Φ f v) (b' v) false)) := by
  have hK := KS_RotS Φ e
  dsimp only [keptStateS]
  generalize (RotS Φ * siteLift e * attach0S : Matrix ((Fin N → M) × (V → Bool)) (Fin N → M) ℂ) = K at hK ⊢
  simp only [readersS, Matrix.mul_apply, Matrix.conjTranspose_apply, hK, ite_mul, zero_mul,
    star_ite0, mul_ite, mul_zero, sum_ite_comp]
  refine Finset.sum_congr rfl (fun f _ => ?_)
  ring

lemma trace_sum {ι : Type} [Fintype ι] (ρ : Matrix ι ι ℂ) : ρ.trace = ∑ i, ρ i i := rfl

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
  have hW : (beat walkTravel walkTravel walkTravel A 0 : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode × Bool) ℂ) =
      RotW (fun _ _ => 0) * Lw (Equiv.refl WalkMode) := by
    rw [beat, frameW_theta0]
    simp only [RotW_zero, Matrix.one_mul, Lw_mulN, walk_cube, walk_cube']
  have hS : (siteBeatMat walkTravel walkTravel walkTravel A 0 Prod.fst :
      Matrix ((Fin 3 → WalkMode) × (Fin 3 → Bool)) ((Fin 3 → WalkMode) × (Fin 3 → Bool)) ℂ) =
      RotS (fun _ _ => 0) * siteLift (Equiv.refl WalkMode) := by
    rw [siteBeatMat, siteFrameRead_theta0, ← RotS_zero]
    simp only [RotS_zero, Matrix.one_mul, siteLift_mul, walk_cube, walk_cube']
  rw [trace_sum] at h1 h1'
  constructor
  · rw [hW]
    funext b b'
    rw [readersW_RotW, readersW_RotW]
    simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
    rw [← Finset.sum_mul, ← Finset.sum_mul, h1, h1']
  · rw [hS]
    funext b b'
    rw [readersS_RotS, readersS_RotS]
    simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
    rw [← Finset.sum_mul, ← Finset.sum_mul, h1, h1']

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
  rw [trace_sum] at h1 h1'
  constructor
  · rw [walkBeatW_siteOnly a ha hsite]
    funext b b'
    rw [readersW_RotW, readersW_RotW]
    simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
    rw [← Finset.sum_mul, ← Finset.sum_mul, h1, h1']
  · rw [walkBeatS_siteOnly a ha hsite]
    funext b b'
    rw [readersS_RotS, readersS_RotS]
    simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
    rw [← Finset.sum_mul, ← Finset.sum_mul, h1, h1']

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


lemma relabel_onOne (s : Matrix M M ℂ) (π : Equiv.Perm (Fin N)) (i : Fin N) :
    relabelMat π * (onOne s i : Matrix (Fin N → M) (Fin N → M) ℂ) = onOne s (π i) * relabelMat π := by
  ext x y
  rw [relabelMat_mul_apply, mul_relabelMat_apply]
  simp only [onOne, relabel, Function.comp, Equiv.symm_apply_apply]
  congr 1
  apply propext
  constructor
  · intro h j hj
    have := h (π.symm j) (fun e => hj (by rw [← e]; simp))
    simpa using this
  · intro h j hj
    have := h (π j) (fun e => hj (π.injective e))
    simpa using this

lemma relabel_onTwo (W : Matrix (M × M) (M × M) ℂ) (π : Equiv.Perm (Fin N)) (i j : Fin N) :
    relabelMat π * (onTwo W i j : Matrix (Fin N → M) (Fin N → M) ℂ) = onTwo W (π i) (π j) * relabelMat π := by
  ext x y
  rw [relabelMat_mul_apply, mul_relabelMat_apply]
  simp only [onTwo, relabel, Function.comp, Equiv.symm_apply_apply]
  congr 1
  apply propext
  constructor
  · intro h k hk1 hk2
    have := h (π.symm k) (fun e => hk1 (by rw [← e]; simp)) (fun e => hk2 (by rw [← e]; simp))
    simpa using this
  · intro h k hk1 hk2
    have := h (π k) (fun e => hk1 (π.injective e)) (fun e => hk2 (π.injective e))
    simpa using this

/-- OWED. **R3, one-body form**: the encounter with one `s` commutes with relabelling. -/
theorem pairEnc_relabel (s : Matrix M M ℂ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (pairEnc s : Matrix (Fin N → M) (Fin N → M) ℂ) = pairEnc s * relabelMat π := by
  unfold pairEnc
  rw [Finset.mul_sum, Finset.sum_mul]
  rw [← Equiv.sum_comp π (fun i => (∑ j, if i = j then (0 : Matrix (Fin N → M) (Fin N → M) ℂ)
    else onOne s i * onOne s j) * relabelMat π)]
  refine Finset.sum_congr rfl (fun i _ => ?_)
  rw [Finset.mul_sum, Finset.sum_mul]
  rw [← Equiv.sum_comp π (fun j => (if π i = j then (0 : Matrix (Fin N → M) (Fin N → M) ℂ)
    else onOne s (π i) * onOne s j) * relabelMat π)]
  refine Finset.sum_congr rfl (fun j _ => ?_)
  by_cases h : i = j
  · subst h; simp
  · have h' : π i ≠ π j := fun e => h (π.injective e)
    rw [if_neg h, if_neg h', ← Matrix.mul_assoc, relabel_onOne, Matrix.mul_assoc, relabel_onOne,
      Matrix.mul_assoc]

/-- OWED. **R3, two-body form**: one `W` for every ordered pair commutes with relabelling. -/
theorem pairEncW_relabel (W : Matrix (M × M) (M × M) ℂ) (π : Equiv.Perm (Fin N)) :
    relabelMat π * (pairEncW W : Matrix (Fin N → M) (Fin N → M) ℂ) = pairEncW W * relabelMat π := by
  unfold pairEncW
  rw [Finset.mul_sum, Finset.sum_mul]
  rw [← Equiv.sum_comp π (fun i => (∑ j, if i = j then (0 : Matrix (Fin N → M) (Fin N → M) ℂ)
    else onTwo W i j) * relabelMat π)]
  refine Finset.sum_congr rfl (fun i _ => ?_)
  rw [Finset.mul_sum, Finset.sum_mul]
  rw [← Equiv.sum_comp π (fun j => (if π i = j then (0 : Matrix (Fin N → M) (Fin N → M) ℂ)
    else onTwo W (π i) j) * relabelMat π)]
  refine Finset.sum_congr rfl (fun j _ => ?_)
  by_cases h : i = j
  · subst h; simp
  · have h' : π i ≠ π j := fun e => h (π.injective e)
    rw [if_neg h, if_neg h', relabel_onTwo]

/-- OWED. **R3 can fail, one-body**: a charge fixed to the LABEL, the word not carried, at N = 2. -/
theorem labelCharge_not_relabel :
    ∃ q : Fin 2 → ℂ, q 0 ≠ q 1 ∧
      relabelMat (Equiv.swap 0 1) * (diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ))) ≠
      diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ)) * relabelMat (Equiv.swap 0 1) := by
  refine ⟨![0, 1], by simp, ?_⟩
  intro h
  have e := congrFun (congrFun h ![1, 0]) ![0, 1]
  rw [relabelMat_mul_apply, mul_relabelMat_apply] at e
  have h1 : (![1, 0] : Fin 2 → Fin 2) ∘ Equiv.swap 0 1 = ![0, 1] := by
    funext i; fin_cases i <;> rfl
  have h2 : relabel (Equiv.swap (0 : Fin 2) 1) (![0, 1] : Fin 2 → Fin 2) = ![1, 0] := by
    funext i; fin_cases i <;> rfl
  rw [h1, h2, diagonal_apply_eq, diagonal_apply_eq] at e
  simp at e


/-- OWED. **R3 can fail, two-body, on encounter form**: a `W` that depends on the pair's labels, at N = 3. -/
theorem labelPair_not_relabel :
    ∃ W : Fin 3 → Fin 3 → Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ,
      relabelMat (Equiv.swap 0 1) * (pairEncLab W : Matrix (Fin 3 → Fin 2) (Fin 3 → Fin 2) ℂ) ≠
      pairEncLab W * relabelMat (Equiv.swap 0 1) := by
  let W0 : Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ := fun p q => if p = q ∧ p = (1, 0) then 1 else 0
  refine ⟨fun i j => if i = 0 ∧ j = 1 then W0 else 0, ?_⟩
  intro h
  let x : Fin 3 → Fin 2 := ![1, 0, 0]
  let y : Fin 3 → Fin 2 := ![0, 1, 0]
  have e := congrFun (congrFun h x) y
  rw [relabelMat_mul_apply, mul_relabelMat_apply] at e
  have hx : x ∘ Equiv.swap 0 1 = y := by funext i; fin_cases i <;> rfl
  have hy : relabel (Equiv.swap (0 : Fin 3) 1) y = x := by funext i; fin_cases i <;> rfl
  rw [hx, hy] at e
  simp [pairEncLab, onTwo, Matrix.sum_apply, Fin.sum_univ_three, x, y, W0, Fin.forall_fin_succ] at e


end Encounter



/-! G3 plants P-E, P-F, P-F2, P-G (written after the freeze, in the order of work the stake states): each is the
negation of its false claim, proved from the owed statement it pairs with. No `#guard_msgs` block is written for
them: the false claims are not decidable statements. -/

/-- P-E (a label-dependent read claimed to commute with the swap): convicted at N = 2. -/
theorem plant_E_convicted :
    ∃ (A : Fin 2 → Matrix (Fin 2) (Fin 2) ℂ),
      relabelMat (Equiv.swap 0 1) * (labelRead A (Real.pi / 12) :
        Matrix (Fin 2 → Fin 2 × Bool) (Fin 2 → Fin 2 × Bool) ℂ) ≠
      labelRead A (Real.pi / 12) * relabelMat (Equiv.swap 0 1) := labelRead_not_relabel

/-- P-F (a label charge claimed to commute with the swap): convicted at N = 2. -/
theorem plant_F_convicted :
    ∃ q : Fin 2 → ℂ, q 0 ≠ q 1 ∧
      relabelMat (Equiv.swap 0 1) * (diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ))) ≠
      diagonal (fun f : Fin 2 → Fin 2 => q 0 * (f 0 : ℂ) + q 1 * (f 1 : ℂ)) * relabelMat (Equiv.swap 0 1) :=
  labelCharge_not_relabel

/-- P-F2 (a label-dependent pair `W` claimed to commute with the swap): convicted at N = 3. -/
theorem plant_F2_convicted :
    ∃ W : Fin 3 → Fin 3 → Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ,
      relabelMat (Equiv.swap 0 1) * (pairEncLab W : Matrix (Fin 3 → Fin 2) (Fin 3 → Fin 2) ℂ) ≠
      pairEncLab W * relabelMat (Equiv.swap 0 1) := labelPair_not_relabel

/-- P-G (a sector projector claimed to be the identity at N = 2): convicted for both signs on two modes. -/
theorem plant_G_convicted (ε : Sign) :
    (sectorProj ε : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ) ≠ 1 :=
  sectorProj_ne_one ε le_rfl (by simp)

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


/-- P-P (Q1 reading (b) copied from reading (a)): exclusion per walker, one-word triple at the fine cell, the count
    with the reader bit free claimed equal to the count with the bit excluded. 0 against 4. -/
theorem plant_P_convicted : exclModeCount 1 3 ≠ jointCount .exclusion (some .perWalker) 1 [3] := by decide

/--
error: tactic 'decide' proved that the proposition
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
error: tactic 'decide' proved that the proposition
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


lemma spin_invariant : (fun (f : Fin 3 → WalkMode) (j : Fin 3) => Real.pi / 12 * spinSign ((⇑walkTravel ∘ f) j)) =
    fun f j => Real.pi / 12 * spinSign (f j) := rfl

lemma walkBeatW_spin :
    (walkBeatW (classA .spin) : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode × Bool) ℂ) =
      RotW (fun f j => 3 * (Real.pi / 12 * spinSign (f j))) * Lw (Equiv.refl WalkMode) := by
  have hpm : ∀ m, spinSign m = 1 ∨ spinSign m = -1 := fun m => by unfold spinSign; split_ifs <;> simp
  have hcomm : (RotW (fun f j => Real.pi / 12 * spinSign (f j)) * Lw walkTravel :
      Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode × Bool) ℂ) =
      Lw walkTravel * RotW (fun f j => Real.pi / 12 * spinSign (f j)) := by
    rw [RotW_mul_lift, spin_invariant]
  have hc2 : ∀ X : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode × Bool) ℂ,
      Lw walkTravel * (RotW (fun f j => Real.pi / 12 * spinSign (f j)) * X) =
      RotW (fun f j => Real.pi / 12 * spinSign (f j)) * (Lw walkTravel * X) := by
    intro X; rw [← Matrix.mul_assoc, ← hcomm, Matrix.mul_assoc]
  show beat walkTravel walkTravel walkTravel (diagonal (fun m => (spinSign m : ℂ))) (Real.pi / 12) = _
  rw [beat, frameW_diag _ spinSign hpm]
  simp only [Matrix.mul_assoc, hc2]
  rw [Lw_mulN, Lw_mulN]
  simp only [walk_cube, walk_cube', Lw_refl, Matrix.mul_one, RotW_mul]
  apply congrArg RotW; funext f j; ring

/-- the pattern of a list of three bits, as an index of `Fin 8`. -/
def patOf (v : Fin 3 → Bool) : Fin 8 :=
  ⟨(if v 0 then 1 else 0) + 2 * (if v 1 then 1 else 0) + 4 * (if v 2 then 1 else 0), by
    split_ifs <;> norm_num⟩

lemma patOf_bit : ∀ v : Fin 3 → Bool, ∀ i, bit3 (patOf v) i = v i := by decide

lemma patOf_unique : ∀ x : Fin 8, ∀ v : Fin 3 → Bool, (∀ i, v i = bit3 x i) → x = patOf v := by decide

lemma spin_factor (f : Fin 3 → WalkMode) (c : Bool) (i : Fin 3) :
    rot (3 * (Real.pi / 12 * spinSign (f i))) c false =
      ReadWidth.record (Real.pi / 4) (bitSign (patOf (fun i => decide ((f i).2 = 1))) i) (recIdx c) := by
  have hpm : spinSign (f i) = 1 ∨ spinSign (f i) = -1 := by unfold spinSign; split_ifs <;> simp
  have hb : bitSign (patOf (fun i => decide ((f i).2 = 1))) i = spinSign (f i) := by
    rw [bitSign, patOf_bit]
    show (if decide ((f i).2 = 1) then (-1 : ℝ) else 1) = if (f i).2 = 0 then 1 else -1
    generalize (f i).2 = t
    fin_cases t <;> simp
  rw [hb, show 3 * (Real.pi / 12 * spinSign (f i)) = Real.pi / 4 * spinSign (f i) by ring, rot_pm _ _ hpm]
  cases c <;> simp [ReadWidth.record, recIdx] <;> ring

/-- OWED. **P-JT's link to the operator (class `spin`, per walker)**: the triple's reader record after the kept beat is
    the pattern weights of `ρ`, each carried by the product of the three readers' records at `π/4`. If REFUTED, P-JT
    is void as a plant on the operator and G3 is red. -/
theorem walker_spin_record_patterns (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) :
    readersW (keptStateW (walkBeatW (classA .spin)) ρ) = fun b b' =>
      ∑ x : Fin 8, patW ρ x *
        ((∏ i, ReadWidth.record (Real.pi / 4) (bitSign x i) (recIdx (b i))) *
          star (∏ i, ReadWidth.record (Real.pi / 4) (bitSign x i) (recIdx (b' i)))) := by
  funext b b'
  rw [walkBeatW_spin, readersW_RotW]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp, patW, Finset.sum_mul, ite_mul, zero_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl (fun f _ => ?_)
  let v : Fin 3 → Bool := fun i => decide ((f i).2 = 1)
  rw [Finset.sum_eq_single (patOf v)]
  · rw [if_pos (fun i => by rw [patOf_bit])]
    congr 2
    · exact Finset.prod_congr rfl (fun i _ => spin_factor f (b i) i)
    · congr 1
      exact Finset.prod_congr rfl (fun i _ => spin_factor f (b' i) i)
  · intro x _ hx
    rw [if_neg]
    intro h
    exact hx (patOf_unique x v (fun i => (h i)))
  · intro h; exact absurd (Finset.mem_univ _) h


end

end CIRISHolon.LocalStateDraft
