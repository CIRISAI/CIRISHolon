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

STATUS AFTER THE THIRD PASS (2026-12-19, not reviewed): the five stay owed, each with `sorry`, because of the class
`walkAll` alone. Proved as separate lemmas at the end of the file (section `Pass3`): the three walk reader statements
at the class `walkOn`, N = 1, 2, 3 (2, 3 for the sharing), both signs (`walker_kept_not_divisible_walk_walkOn`,
`site_kept_not_divisible_walk_walkOn`, `site_walk_not_lone_walkOn`); the two JOINT statements at the classes `spin`
and `walkOn`, both signs (`walker_joint_triple_sees_spin`, `site_joint_triple_sees_spin`,
`walker_joint_triple_sees_walkOn`, `site_joint_triple_sees_walkOn`); and each of the five at every class but `walkAll`
(`*_of_ne_walkAll`). No statement is refuted. The class `walkAll` was not attempted beyond a numerical check that
all five hold there (scratch, not an instrument).

STATUS AFTER THE FOURTH PASS (2026-12-19, not reviewed): `walker_kept_not_divisible_walk` is PROVED at the class
`walkAll` (`walker_kept_not_divisible_walk_walkAll`, section `Pass4`, N = 1, 2, 3, both signs), and the staked theorem
is closed by cases on the class; it was moved, statement unchanged, to the end of the file so that its proof can use
the three class lemmas. Four stay owed, each with `sorry`, because of the class `walkAll` alone:
`site_kept_not_divisible_walk`, `site_walk_not_lone`, `walker_joint_triple_sees`, `site_joint_triple_sees`. None is
refuted.

STATUS AFTER THE FIFTH PASS (2026-12-19, not reviewed): ALL 31 owed statements are proved; the file has no `sorry`
and is imported by the root (`lean/CIRISHolon.lean`). The four owed at the class `walkAll` are proved there (section
`Pass5`: `site_kept_not_divisible_walk_walkAll`, `site_walk_not_lone_walkAll`, `walker_joint_triple_sees_walkAll`,
`site_joint_triple_sees_walkAll`, both signs, N = 1, 2, 3 / 2, 3 / 3), and the four staked theorems were moved,
statements unchanged, to the end of the file and closed by cases on the class. None is refuted. The route: in the
readers' `x` basis every read is diagonal, so each kept or fresh map is a sign-averaged product of one-walker unitaries;
the witnesses' values were found exactly in scratch and are checked here entry by entry (no `native_decide`).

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
    (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) x y =
      sectorProj ε x f * sectorProj ε g y := by
  simp [Matrix.mul_apply, Matrix.single, ite_and, Finset.sum_mul]

lemma PEP_support (ε : Sign) (f g x y : Fin N → C)
    (h : (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) x y ≠ 0) :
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
    exact ⟨1, Finset.mem_filter.2 ⟨Finset.mem_univ _, rfl⟩⟩
  exact mul_ne_zero hfac (by exact_mod_cast hcard)

lemma sectorProj_minus_diag (x : Fin N → C) (hx : Function.Injective x) :
    (sectorProj .minus : Matrix (Fin N → C) (Fin N → C) ℂ) x x ≠ 0 := by
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, signC, smul_eq_mul, mul_ite, mul_one,
    mul_zero]
  rw [Finset.sum_eq_single 1]
  · have hfac : ((N.factorial : ℂ)⁻¹) ≠ 0 := inv_ne_zero (by exact_mod_cast Nat.factorial_ne_zero N)
    rw [if_pos (show x = relabel 1 x from rfl)]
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
  rw [ht, ← Matrix.finrank_range_mulVecLin]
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
    · rw [if_pos (show x = relabel 1 x from rfl)]; simp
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
    (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) * (sectorProj ε * Matrix.single f g 1 * sectorProj ε) *
      sectorProj ε = sectorProj ε * Matrix.single f g 1 * sectorProj ε := by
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
      rw [Function.update_of_ne hj, Matrix.one_apply, if_pos (h j hj)]
    · intro h'; exact absurd (Finset.mem_univ _) h'
  · rw [if_neg h]
    push_neg at h
    obtain ⟨j, hj, hne⟩ := h
    symm
    apply Finset.prod_eq_zero (Finset.mem_univ j)
    rw [Function.update_of_ne hj, Matrix.one_apply, if_neg hne]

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
    · simp [Function.update_of_ne hj, hj]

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
  rw [frameW, frameRead_piT, liftMat_piT]; exact piT_mul _ _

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
    (MEND 3: the bound is sign-dependent. In the minus sector it is forced only below `N` modes: with fewer than `N`
    modes the sector is zero and kept equals fresh; with exactly `N` modes the sector is one state and kept still
    differs from fresh per walker, so `N + 1` is stronger than needed there (amendment 3:
    `walker_kept_not_divisible_le`, `walker_minus_two_fine_sizes`). In the plus sector a repeated mode is allowed, `(+,...,+)` against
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
  refine ⟨sectorProj ε * Matrix.single f g 1 * sectorProj ε, PEP_idem ε f g, ?_⟩
  rw [keptW_still a ha, freshW_still a ha]
  intro h
  have e := congrFun (congrFun h f) g
  try simp only at e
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
    (hfg : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) * Matrix.single f g 1 * sectorProj ε ≠ 0) :
    keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12))
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) = 0 ↔
      Finset.univ.val.map (fun i => a (f i)) ≠ Finset.univ.val.map (fun i => a (g i)) := by
  rw [keptW_still a ha]
  have hfac : ∀ x y : Fin N → M,
      (∏ j, (Real.cos (3 * (Real.pi / 12) * a (x j) - 3 * (Real.pi / 12) * a (y j)) : ℂ)) =
        if ∀ j, a (x j) = a (y j) then 1 else 0 := by
    intro x y
    simp_rw [cos_quarter_ite _ _ (ha _) (ha _)]
    rw [Fintype.prod_boole]; congr 1
  simp_rw [hfac]
  obtain ⟨x0, y0, hxy⟩ : ∃ x y, (sectorProj ε * Matrix.single f g 1 * sectorProj ε :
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
      · subst hk; rw [Function.update_self]; exact (h1.1 k (Ne.symm hij)).symm
      · rw [Function.update_of_ne hk]; exact h2.1 k hk
    · simp
    · simp
    · simp
  · intro h; exact absurd (Finset.mem_univ _) h
  set u := Function.update y.1 j (x.1 j) with hu_def
  have hui : u i = y.1 i := Function.update_of_ne hij _ _
  have huj : u j = x.1 j := Function.update_self _ _ _
  have hu : ∀ k, k ≠ j → u k = y.1 k := fun k hk => Function.update_of_ne hk _ _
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
            rw [Function.update_of_ne (hs ▸ hv)]
            exact hc2 v hv (hs ▸ hv)
          have hr : ∀ c : Bool, ∀ v, v ≠ site (y.1 j) → Function.update y.2 (site (y.1 j)) c v = y.2 v :=
            fun c v hv => Function.update_of_ne hv _ _
          rw [if_pos (hq true), if_pos (hr true), if_pos (hq false), if_pos (hr false)]
          rw [hs]; simp only [Function.update_self]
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
            · subst hv; rw [Function.update_self, hb]
            · rw [Function.update_of_ne hv]; exact hz v hv
          · apply hz1; funext v
            by_cases hv : v = site (y.1 j)
            · subst hv; rw [Function.update_self, hb]
            · rw [Function.update_of_ne hv]; exact hz v hv
      · rw [if_neg hs]
        rw [Finset.sum_eq_single (Function.update y.2 (site (y.1 j)) (x.2 (site (y.1 j))))]
        · have hq : ∀ v, v ≠ site (y.1 i) → x.2 v =
              Function.update y.2 (site (y.1 j)) (x.2 (site (y.1 j))) v := by
            intro v hv
            by_cases hvj : v = site (y.1 j)
            · subst hvj; rw [Function.update_self]
            · rw [Function.update_of_ne hvj]; exact hc2 v hv hvj
          have hr : ∀ v, v ≠ site (y.1 j) →
              Function.update y.2 (site (y.1 j)) (x.2 (site (y.1 j))) v = y.2 v :=
            fun v hv => Function.update_of_ne hv _ _
          rw [if_pos hq, if_pos hr, Function.update_of_ne hs, Function.update_self]
        · intro z2 _ hz
          by_cases hr : ∀ v, v ≠ site (y.1 j) → z2 v = y.2 v
          · rw [mul_eq_zero]; left
            rw [if_neg]
            intro hq
            apply hz; funext v
            by_cases hv : v = site (y.1 j)
            · subst hv; rw [Function.update_self]; exact (hq _ (Ne.symm hs)).symm
            · rw [Function.update_of_ne hv]; exact hr v hv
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
  refine congrArg (fun Y => siteLift e * RotS Y * X) ?_
  funext f v
  congr 1; funext i; simp

lemma PEP_idemS {M : Type} [Fintype M] [DecidableEq M] {N : ℕ} (ε : Sign) (f g : Fin N → M) :
    (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) * (sectorProj ε * Matrix.single f g 1 * sectorProj ε) *
      sectorProj ε = sectorProj ε * Matrix.single f g 1 * sectorProj ε := by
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
  refine ⟨sectorProj ε * Matrix.single f g 1 * sectorProj ε, PEP_idemS ε f g, ?_⟩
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
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (3 * θ * (∑ i, a (f i) - ∑ i, a (g i))) : ℂ) • (sectorProj ε * Matrix.single f g 1 * sectorProj ε) := by
  rw [siteBeat_still a ha, keptS_RotS]
  ext x y
  rw [Matrix.smul_apply, smul_eq_mul]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp, Fintype.prod_unique]
  by_cases h0 : (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
  · rw [h0]; simp
  · obtain ⟨⟨π, hx⟩, ⟨σ, hy⟩⟩ := PEP_support ε f g x y h0
    rw [mul_comm]
    refine congrArg (fun r : ℝ => ((Real.cos r : ℝ) : ℂ) * _) ?_
    rw [hx, hy, ← Finset.mul_sum, ← Finset.mul_sum, sum_relabel a f π.symm, sum_relabel a g σ]
    ring


/-- OWED. **The per-site fresh channel on states of the SET, at one fine site, at any turn `θ`**: three frames, a new
    reader each frame, multiply R's coherence between the sector states of `f` and `g` by
    `cos (θ (Σ a∘f - Σ a∘g)) ^ 3`. With `site_sector_record` this is the link from plant P-HS's arithmetic to the
    operator. -/
theorem site_fresh_record (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (θ : ℝ) (f g : Fin N → M) :
    freshBeatS (V := Unit) (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ
        (fun _ => ()) (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (θ * (∑ i, a (f i) - ∑ i, a (g i))) ^ 3 : ℂ) •
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) := by
  rw [freshBeatS, siteFrame_still a ha, keptS_RotS, keptS_RotS, keptS_RotS]
  ext x y
  rw [Matrix.smul_apply, smul_eq_mul]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp, Fintype.prod_unique]
  by_cases h0 : (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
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
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (6 * θ) ^ N : ℂ) • (sectorProj ε * Matrix.single f g 1 * sectorProj ε) ∧
    freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) θ
        (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      (Real.cos (2 * θ) ^ (3 * N) : ℂ) • (sectorProj ε * Matrix.single f g 1 * sectorProj ε) := by
  constructor
  · rw [keptW_still a ha]
    ext x y
    rw [Matrix.smul_apply, smul_eq_mul]
    by_cases h0 : (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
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
    by_cases h0 : (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) x y = 0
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
  refine congrArg (fun Y => Lw e * RotW Y * X) ?_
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

/-! `walker_kept_not_divisible_walk` (the reader theorem per walker on the walk's cell, at the class `c`) stood here.
Pass 4 (2026-12-19) moved it, statement unchanged token for token, to the end of the file (after section `Pass4`),
where its proof by cases on the class can use the three class lemmas. -/

/-! `site_kept_not_divisible_walk` and `site_walk_not_lone` (the per-site walk reader statements at the class `c`)
stood here. Pass 5 (2026-12-19) moved them, statements unchanged token for token, to the end of the file (after section
`Pass5`), where their proofs by cases on the class can use the three class lemmas. -/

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
  refine congrArg (fun Y => _ * Y) ?_
  refine Finset.prod_congr rfl (fun j _ => ?_)
  refine congrArg (fun r : ℝ => ((Real.cos r : ℝ) : ℂ)) ?_
  ring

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
  refine ⟨sectorProj ε * Matrix.single f g 1 * sectorProj ε, PEP_idem ε f g, fun h => hne ?_⟩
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
    (Finset.prod_le_one₀ (fun _ _ => abs_nonneg _) (fun _ _ => Real.abs_cos_le_one _))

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
            (Finset.prod_le_one₀ (fun _ _ => norm_nonneg _) (fun i _ => norm_cos_prod_le_one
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

/-! `walker_joint_triple_sees` and `site_joint_triple_sees` (JOINT on the walk's cell at the class `c`) stood here.
Pass 5 (2026-12-19) moved them, statements unchanged token for token, to the end of the file (after section `Pass5`),
where their proofs by cases on the class can use the three class lemmas. -/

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



/-! ## Pass 3 (2026-12-19, not reviewed): the classes `walkOn` (all five walk statements) and `spin` (the two JOINT
statements), proved as separate lemmas; the class `walkAll` is not done. -/

section Pass3

open scoped ComplexOrder

/-! ### Pass 3: product superoperators on the per-walker space -/

section SPsec

variable {M : Type} [Fintype M] [DecidableEq M] {N : ℕ}

/-- A product superoperator on the labelled index: occupant `i`'s entry `(m, m')` goes to `(x i, y i)` with the
    coefficient `C (x i) (y i) m m'`. -/
def SP (C : M → M → M → M → ℂ) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  fun x y => ∑ f, ∑ g, ρ f g * ∏ i, C (x i) (y i) (f i) (g i)

/-- The one-walker coefficient of a kept map with one-walker Kraus column `k`. -/
def coefOf (k : Matrix (M × Bool) M ℂ) : M → M → M → M → ℂ :=
  fun x y m m' => ∑ r : Bool, k (x, r) m * star (k (y, r) m')

lemma keptW_eq_SP (U : Matrix (Fin N → M × Bool) (Fin N → M × Bool) ℂ) (k : Matrix (M × Bool) M ℂ)
    (hU : (U * attach0 : Matrix (Fin N → M × Bool) (Fin N → M) ℂ) = piT (fun _ => k))
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) : keptW U ρ = SP (coefOf k) ρ := by
  funext x y
  have key : ∀ f' g' : Fin N → M, ∑ b : Fin N → Bool,
      (∏ i, k (x i, b i) (f' i)) * star (∏ i, k (y i, b i) (g' i)) =
      ∏ i, ∑ r : Bool, k (x i, r) (f' i) * star (k (y i, r) (g' i)) := by
    intro f' g'
    rw [← sum_prod_pi (fun i (r : Bool) => k (x i, r) (f' i) * star (k (y i, r) (g' i)))]
    refine Finset.sum_congr rfl (fun b _ => ?_)
    rw [star_prod_C, ← Finset.prod_mul_distrib]
  simp only [keptW, hU, traceW, SP, coefOf, Matrix.mul_apply, Matrix.conjTranspose_apply, piT]
  simp_rw [← key, Finset.sum_mul, Finset.mul_sum]
  conv_lhs => rw [Finset.sum_comm]; arg 2; ext g'; rw [Finset.sum_comm]
  conv_rhs => rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring

lemma prod_sum_sum {ι : Type} [Fintype ι] [DecidableEq ι] (H : ι → M → M → ℂ) :
    ∏ i, ∑ a, ∑ b, H i a b = ∑ u : ι → M, ∑ v : ι → M, ∏ i, H i (u i) (v i) := by
  rw [← sum_prod_pi (fun i a => ∑ b, H i a b)]
  refine Finset.sum_congr rfl (fun u _ => ?_)
  rw [← sum_prod_pi (fun i b => H i (u i) b)]

lemma SP_comp (C1 C2 : M → M → M → M → ℂ) (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) :
    SP C2 (SP C1 ρ) = SP (fun x y m m' => ∑ u, ∑ v, C2 x y u v * C1 u v m m') ρ := by
  funext x y
  simp only [SP]
  simp_rw [prod_sum_sum, Finset.sum_mul, Finset.mul_sum]
  conv_lhs => arg 2; ext u; rw [Finset.sum_comm]
  conv_lhs => rw [Finset.sum_comm]
  conv_lhs => arg 2; ext f; arg 2; ext u; rw [Finset.sum_comm]
  conv_lhs => arg 2; ext f; rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun f _ => Finset.sum_congr rfl fun g _ => Finset.sum_congr rfl fun u _ =>
    Finset.sum_congr rfl fun v _ => ?_
  rw [Finset.prod_mul_distrib]
  ring

/-- **The block lemma.** If the coefficient keeps a block label `β` and the labelled lists `f`, `g` have one
    occupant per block, the product superoperator acts on the sector state of `(f, g)` at an entry with the same
    block pattern as `(f, g)` only through `(f, g)` itself. -/
lemma SP_PEP {B : Type} [DecidableEq B] (C : M → M → M → M → ℂ) (β : M → B)
    (hC : ∀ x y m m', C x y m m' ≠ 0 → β x = β m ∧ β y = β m') (ε : Sign) (f g x y : Fin N → M)
    (hf : Function.Injective (β ∘ f)) (hg : Function.Injective (β ∘ g)) (hx : β ∘ x = β ∘ f)
    (hy : β ∘ y = β ∘ g) :
    SP C (sectorProj ε * Matrix.single f g 1 * sectorProj ε) x y =
      sectorProj ε f f * sectorProj ε g g * ∏ i, C (x i) (y i) (f i) (g i) := by
  simp only [SP, PEP_apply]
  have hf' : ∀ f' : Fin N → M, (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) f' f ≠ 0 →
      (∀ i, β (x i) = β (f' i)) → f' = f := by
    intro f' h1 h2
    obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε f' f h1
    subst hπ
    have : ∀ i, π.symm i = i := by
      intro i
      apply hf
      show β (f (π.symm i)) = β (f i)
      have h3 := h2 i
      have hx' := congrFun hx i
      simp only [relabel, Function.comp_apply] at h3 hx'
      exact h3.symm.trans hx'
    funext i; simp [relabel, this]
  have hg' : ∀ g' : Fin N → M, (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g g' ≠ 0 →
      (∀ i, β (y i) = β (g' i)) → g' = g := by
    intro g' h1 h2
    obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε g g' h1
    have hπ' : g' = g ∘ π := by
      funext i; rw [hπ]; simp [relabel]
    subst hπ'
    have : ∀ i, π i = i := by
      intro i
      apply hg
      show β (g (π i)) = β (g i)
      have h3 := h2 i
      have hy' := congrFun hy i
      simp only [Function.comp_apply] at h3 hy'
      exact h3.symm.trans hy'
    funext i; simp [this]
  rw [Finset.sum_eq_single f, Finset.sum_eq_single g]
  · intro g' _ hne
    by_cases h1 : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g g' = 0
    · simp [h1]
    by_cases h2 : ∏ i, C (x i) (y i) (f i) (g' i) = 0
    · simp [h2]
    exfalso; apply hne
    exact hg' g' h1 (fun i => (hC _ _ _ _ ((Finset.prod_ne_zero_iff.1 h2) i (Finset.mem_univ i))).2)
  · intro h; exact absurd (Finset.mem_univ _) h
  · intro f' _ hne
    apply Finset.sum_eq_zero
    intro g' _
    by_cases h1 : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) f' f = 0
    · simp [h1]
    by_cases h2 : ∏ i, C (x i) (y i) (f' i) (g' i) = 0
    · simp [h2]
    exfalso; apply hne
    exact hf' f' h1 (fun i => (hC _ _ _ _ ((Finset.prod_ne_zero_iff.1 h2) i (Finset.mem_univ i))).1)
  · intro h; exact absurd (Finset.mem_univ _) h

end SPsec

/-! ### Pass 3: the class `walkOn` on one walker -/

/-- The block of a mode under the class `walkOn`: the frame (mod 3) at which the mode is at site 0. Spin `0` at site
    `s` and spin `1` at site `-s` share a block; the travel lowers the block by one. -/
def blk (m : WalkMode) : Fin 3 := if m.2 = 0 then -m.1 else m.1

lemma blk_travel : ∀ m : WalkMode, blk (walkTravel m) = blk m - 1 := by decide

lemma blk_site0 : ∀ m : WalkMode, m.1 = 0 → blk m = 0 := by decide

lemma fin3_sub3 : ∀ a : Fin 3, a - 1 - 1 - 1 = a := by decide

/-- `nAxis` in block coordinates (the spin labels the two members of a block). -/
def nB (m m' : WalkMode) : ℂ := if blk m = blk m' then nAxis m.2 m'.2 else 0

lemma sqrt3_sq : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
lemma sqrt23_sq : Real.sqrt (2 / 3) ^ 2 = 2 / 3 := Real.sq_sqrt (by norm_num)
lemma sqrt3_pos : 0 < Real.sqrt 3 := Real.sqrt_pos.2 (by norm_num)

lemma nAxis_mul_self : nAxis * nAxis = 1 := by
  have h3 := sqrt3_sq
  have h23 := sqrt23_sq
  have hne : Real.sqrt 3 ≠ 0 := sqrt3_pos.ne'
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [nAxis, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;> norm_cast <;> field_simp <;>
    nlinarith [Real.sq_sqrt (show (0 : ℝ) ≤ 2 by norm_num)]

lemma walkOn_sq (m m' : WalkMode) : (classA .walkOn * classA .walkOn) m m' =
    if m.1 = 0 ∧ m'.1 = 0 then (if m.2 = m'.2 then 1 else 0) else 0 := by
  obtain ⟨s, t⟩ := m
  obtain ⟨s', t'⟩ := m'
  have hn := congrFun (congrFun nAxis_mul_self t) t'
  rw [Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] at hn
  rw [Matrix.mul_apply]
  simp only [Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two, classA]
  by_cases hs : s = 0 <;> by_cases hs' : s' = 0 <;> simp [hs, hs', hn]

lemma mul_travel1_apply {M α : Type} [Fintype M] [DecidableEq M] (X : Matrix α (M × Bool) ℂ) (e : M ≃ M)
    (p : α) (m : M) (b : Bool) : (X * travel1 e) p (m, b) = X p (e m, b) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (e m, b)]
  · simp [travel1]
  · intro q _ hq; simp [travel1, hq]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma mul_frame1_apply {M α : Type} [Fintype M] [DecidableEq M] (X : Matrix α (M × Bool) ℂ) (e : M ≃ M)
    (A : Matrix M M ℂ) (θ : ℝ) (p : α) (m : M) (b : Bool) :
    (X * frame1 e A θ) p (m, b) = (X * read1 A θ) p (e m, b) := by
  rw [frame1, ← Matrix.mul_assoc, mul_travel1_apply]

lemma read1_walkOn (θ : ℝ) (q : WalkMode × Bool) (y : WalkMode) (b : Bool) :
    read1 (classA .walkOn) θ q (y, b) =
      if y.1 = 0 then
        (if q.2 = b then (if q.1 = y then (Real.cos θ : ℂ) else 0)
          else (if q.1.1 = 0 then -I * (Real.sin θ : ℂ) * nAxis q.1.2 y.2 else 0))
      else (if q = (y, b) then 1 else 0) := by
  obtain ⟨⟨s, t⟩, b'⟩ := q
  obtain ⟨ys, yt⟩ := y
  simp only [read1, walkOn_sq]
  simp only [classA]
  by_cases hy : ys = 0 <;> by_cases hs : s = 0 <;> by_cases hb : b' = b <;> by_cases ht : t = yt <;>
    simp [hy, hs, hb, ht] <;> ring

lemma mul_read1_walkOn {α : Type} (X : Matrix α (WalkMode × Bool) ℂ) (θ : ℝ) (p : α) (y : WalkMode) (b : Bool) :
    (X * read1 (classA .walkOn) θ) p (y, b) =
      if y.1 = 0 then (Real.cos θ : ℂ) * X p (y, b) +
        ∑ t : Fin 2, X p ((0, t), !b) * (-I * (Real.sin θ : ℂ) * nAxis t y.2)
      else X p (y, b) := by
  obtain ⟨ys, yt⟩ := y
  simp only [Matrix.mul_apply, read1_walkOn]
  split_ifs with hy
  · try simp only at hy
    subst hy
    cases b <;> fin_cases yt <;>
      simp [Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two] <;> ring
  · rw [Finset.sum_eq_single ((ys, yt), b)]
    · simp
    · intro q _ hq; simp [hq]
    · intro h; exact absurd (Finset.mem_univ _) h

lemma walkTravel_apply (m : WalkMode) : walkTravel m = (if m.2 = 0 then m.1 + 1 else m.1 - 1, m.2) := rfl

lemma att1_col {M α : Type} [Fintype M] [DecidableEq M] (X : Matrix α (M × Bool) ℂ) (p : α) (m : M) :
    (X * att1 : Matrix α M ℂ) p m = X p (m, false) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (m, false)]
  · simp [att1]
  · intro q _ hq; simp [att1, hq]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma beat1_one {M : Type} [Fintype M] [DecidableEq M] (e1 e2 e3 : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    beat1 e1 e2 e3 A θ = 1 * frame1 e3 A θ * frame1 e2 A θ * frame1 e1 A θ := by
  rw [beat1, Matrix.one_mul]

/-- The one-walker Kraus column of the class `walkOn`, three frames: every mode is read once a beat, in its block. -/
def kW (θ : ℝ) (p : WalkMode × Bool) (m : WalkMode) : ℂ :=
  if p.2 = false then (if p.1 = m then (Real.cos θ : ℂ) else 0) else -I * (Real.sin θ : ℂ) * nB p.1 m

lemma wt00 : walkTravel ((0 : Fin 3), (0 : Fin 2)) = (1, 0) := rfl
lemma wt10 : walkTravel ((1 : Fin 3), (0 : Fin 2)) = (2, 0) := rfl
lemma wt20 : walkTravel ((2 : Fin 3), (0 : Fin 2)) = (0, 0) := rfl
lemma wt01 : walkTravel ((0 : Fin 3), (1 : Fin 2)) = (2, 1) := rfl
lemma wt11 : walkTravel ((1 : Fin 3), (1 : Fin 2)) = (0, 1) := rfl
lemma wt21 : walkTravel ((2 : Fin 3), (1 : Fin 2)) = (1, 1) := rfl

lemma fin3_neg1 : (-1 : Fin 3) = 2 := rfl
lemma fin3_neg2 : (-2 : Fin 3) = 1 := rfl

lemma kW_eq (θ : ℝ) : beat1 walkTravel walkTravel walkTravel (classA .walkOn) θ * att1 = kW θ := by
  funext p m
  refine (att1_col _ p m).trans ?_
  rw [beat1_one]
  fin_cases m <;>
    simp (config := {decide := true}) only [Fin.zero_eta, Fin.mk_one, mul_frame1_apply, mul_read1_walkOn,
      wt00, wt10, wt20, wt01, wt11, wt21, if_true, if_false, Fin.sum_univ_two, Bool.not_false,
      Bool.not_true] <;>
    obtain ⟨x, r⟩ := p <;> fin_cases x <;> cases r <;>
    simp [-Prod.mk_zero_zero, -Prod.mk_one_one, Matrix.one_apply, kW, nB, blk, wt00, wt10, wt20, wt01, wt11,
      wt21, Prod.ext_iff, fin3_neg1, fin3_neg2]

lemma kF_apply (θ : ℝ) (p : WalkMode × Bool) (m : WalkMode) :
    (frame1 walkTravel (classA .walkOn) θ * att1 : Matrix (WalkMode × Bool) WalkMode ℂ) p m =
      ((1 : Matrix (WalkMode × Bool) (WalkMode × Bool) ℂ) * read1 (classA .walkOn) θ) p (walkTravel m, false) := by
  rw [att1_col, ← Matrix.one_mul (frame1 walkTravel (classA .walkOn) θ), mul_frame1_apply]

lemma kF_blk (θ : ℝ) (p : WalkMode × Bool) (m : WalkMode)
    (h : (frame1 walkTravel (classA .walkOn) θ * att1 : Matrix (WalkMode × Bool) WalkMode ℂ) p m ≠ 0) :
    blk p.1 = blk (walkTravel m) := by
  rw [kF_apply, mul_read1_walkOn] at h
  split_ifs at h with h0
  · by_contra hne
    apply h
    have h1 : (1 : Matrix (WalkMode × Bool) (WalkMode × Bool) ℂ) p (walkTravel m, false) = 0 := by
      rw [Matrix.one_apply_ne]; intro e; apply hne; rw [e]
    have h2 : ∀ (t : Fin 2) (b : Bool), (1 : Matrix (WalkMode × Bool) (WalkMode × Bool) ℂ) p ((0, t), b) = 0 := by
      intro t b; rw [Matrix.one_apply_ne]; intro e; apply hne; rw [e]
      rw [blk_site0 _ h0]; exact blk_site0 _ rfl
    simp only [h1, h2, mul_zero, zero_mul, Finset.sum_const_zero, add_zero]
  · by_contra hne; apply h; rw [Matrix.one_apply_ne]; intro e; apply hne; rw [e]

/-- The per-walker coefficients of the class `walkOn`: kept (three frames, one reader) and one fresh frame. -/
def CW : WalkMode → WalkMode → WalkMode → WalkMode → ℂ := coefOf (kW (Real.pi / 12))
def CFr : WalkMode → WalkMode → WalkMode → WalkMode → ℂ :=
  coefOf (frame1 walkTravel (classA .walkOn) (Real.pi / 12) * att1)
def compC (C2 C1 : WalkMode → WalkMode → WalkMode → WalkMode → ℂ) : WalkMode → WalkMode → WalkMode → WalkMode → ℂ :=
  fun x y m m' => ∑ u, ∑ v, C2 x y u v * C1 u v m m'
def CF : WalkMode → WalkMode → WalkMode → WalkMode → ℂ := compC (compC CFr CFr) CFr

lemma keptW_walkOn {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptW (walkBeatW (classA .walkOn)) ρ = SP CW ρ := by
  apply keptW_eq_SP
  rw [walkBeatW, beat_attach0_piT]
  exact congrArg piT (funext fun _ => kW_eq _)

lemma frameW_attach0 {M : Type} [Fintype M] [DecidableEq M] {N : ℕ} (e : M ≃ M) (A : Matrix M M ℂ) (θ : ℝ) :
    (frameW e A θ * attach0 : Matrix (Fin N → M × Bool) (Fin N → M) ℂ) = piT (fun _ => frame1 e A θ * att1) := by
  rw [frameW_piT, attach0_piT, piT_mul]

lemma freshW_walkOn {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    freshBeatW walkTravel walkTravel walkTravel (classA .walkOn) (Real.pi / 12) ρ = SP CF ρ := by
  rw [freshBeatW, keptW_eq_SP _ _ (frameW_attach0 _ _ _), keptW_eq_SP _ _ (frameW_attach0 _ _ _),
    keptW_eq_SP _ _ (frameW_attach0 _ _ _), SP_comp, SP_comp]
  unfold CF compC CFr
  rfl

lemma kW_blk (θ : ℝ) (x : WalkMode) (r : Bool) (m : WalkMode) (h : kW θ (x, r) m ≠ 0) : blk x = blk m := by
  unfold kW nB at h
  split_ifs at h with h1 h2 h3
  · simp only at h2; rw [h2]
  · exact absurd rfl h
  · exact h3
  · simp at h

lemma coefOf_ne {M : Type} [Fintype M] (k : Matrix (M × Bool) M ℂ) (x y m m' : M) (h : coefOf k x y m m' ≠ 0) :
    ∃ r, k (x, r) m ≠ 0 ∧ k (y, r) m' ≠ 0 := by
  obtain ⟨r, _, hr⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  exact ⟨r, left_ne_zero_of_mul hr, fun h0 => hr (by rw [h0, star_zero, mul_zero])⟩

lemma CW_blk (x y m m' : WalkMode) (h : CW x y m m' ≠ 0) : blk x = blk m ∧ blk y = blk m' := by
  obtain ⟨r, h1, h2⟩ := coefOf_ne _ _ _ _ _ h
  exact ⟨kW_blk _ _ _ _ h1, kW_blk _ _ _ _ h2⟩

lemma CFr_blk (x y m m' : WalkMode) (h : CFr x y m m' ≠ 0) : blk x = blk m - 1 ∧ blk y = blk m' - 1 := by
  obtain ⟨r, h1, h2⟩ := coefOf_ne _ _ _ _ _ h
  exact ⟨(kF_blk _ _ _ h1).trans (blk_travel m), (kF_blk _ _ _ h2).trans (blk_travel m')⟩

lemma compC_ne (C2 C1 : WalkMode → WalkMode → WalkMode → WalkMode → ℂ) (x y m m' : WalkMode)
    (h : compC C2 C1 x y m m' ≠ 0) : ∃ u v, C2 x y u v ≠ 0 ∧ C1 u v m m' ≠ 0 := by
  obtain ⟨u, _, hu⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  obtain ⟨v, _, hv⟩ := Finset.exists_ne_zero_of_sum_ne_zero hu
  exact ⟨u, v, left_ne_zero_of_mul hv, right_ne_zero_of_mul hv⟩

lemma CF_blk (x y m m' : WalkMode) (h : CF x y m m' ≠ 0) : blk x = blk m ∧ blk y = blk m' := by
  obtain ⟨u, v, h1, h2⟩ := compC_ne _ _ _ _ _ _ h
  obtain ⟨u', v', h3, h4⟩ := compC_ne _ _ _ _ _ _ h1
  obtain ⟨a1, a2⟩ := CFr_blk _ _ _ _ h3
  obtain ⟨a3, a4⟩ := CFr_blk _ _ _ _ h4
  obtain ⟨a5, a6⟩ := CFr_blk _ _ _ _ h2
  constructor
  · rw [a1, a3, a5, fin3_sub3]
  · rw [a2, a4, a6, fin3_sub3]

lemma CFr_v1 (u v : WalkMode) : CFr u v (2, 0) (1, 0) =
    if u = (0, 0) ∧ v = (2, 0) then (Real.cos (Real.pi / 12) : ℂ) else 0 := by
  unfold CFr coefOf
  rw [Fintype.sum_bool]
  simp only [kF_apply, mul_read1_walkOn, wt20, wt10, Matrix.one_apply, Fin.sum_univ_two]
  fin_cases u <;> fin_cases v <;>
    simp (config := {decide := true}) [Prod.ext_iff, -Complex.ofReal_cos, -Complex.ofReal_sin]

lemma CFr_v2 (u v : WalkMode) : CFr u v (0, 0) (2, 0) =
    if u = (1, 0) ∧ v = (0, 0) then (Real.cos (Real.pi / 12) : ℂ) else 0 := by
  unfold CFr coefOf
  rw [Fintype.sum_bool]
  simp only [kF_apply, mul_read1_walkOn, wt20, wt00, Matrix.one_apply, Fin.sum_univ_two]
  fin_cases u <;> fin_cases v <;>
    simp (config := {decide := true}) [Prod.ext_iff, -Complex.ofReal_cos, -Complex.ofReal_sin]

lemma CFr_v3 (u v : WalkMode) : CFr u v (1, 0) (0, 0) = if u = (2, 0) ∧ v = (1, 0) then 1 else 0 := by
  unfold CFr coefOf
  rw [Fintype.sum_bool]
  simp only [kF_apply, mul_read1_walkOn, wt10, wt00, Matrix.one_apply, Fin.sum_univ_two]
  fin_cases u <;> fin_cases v <;>
    simp (config := {decide := true}) [Prod.ext_iff, -Complex.ofReal_cos, -Complex.ofReal_sin]

lemma sum2_single (F : WalkMode → WalkMode → ℂ) (a b : WalkMode) (z : ℂ) :
    (∑ u, ∑ v, F u v * (if u = a ∧ v = b then z else 0)) = F a b * z := by
  rw [Finset.sum_eq_single a]
  · rw [Finset.sum_eq_single b]
    · simp
    · intro v _ hv; simp [hv]
    · intro h; exact absurd (Finset.mem_univ _) h
  · intro u _ hu; apply Finset.sum_eq_zero; intro v _; simp [hu]
  · intro h; exact absurd (Finset.mem_univ _) h

/-- The fresh coefficient at the flipped outputs of two modes read in different frames: zero. -/
lemma CF_flip_zero : CF (1, 1) (2, 1) (2, 0) (1, 0) = 0 := by
  unfold CF compC
  simp only [CFr_v1]
  rw [sum2_single]
  simp only [CFr_v2]
  rw [sum2_single, CFr_v3]
  simp (config := {decide := true}) [Prod.ext_iff]

lemma sin_pi12_pos : 0 < Real.sin (Real.pi / 12) :=
  Real.sin_pos_of_pos_of_lt_pi (by linarith [Real.pi_pos]) (by linarith [Real.pi_pos])

lemma sqrt23_C : ((Real.sqrt (2 / 3) : ℝ) : ℂ) ^ 2 = 2 / 3 := by
  rw [← ofReal_pow, sqrt23_sq]; push_cast; ring

lemma inv_sqrt3_C : ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 2 = 1 / 3 := by
  rw [← ofReal_pow, div_pow, sqrt3_sq]; push_cast; ring

lemma CW_v1 : CW (1, 1) (2, 1) (2, 0) (1, 0) = ((Real.sin (Real.pi / 12) ^ 2 * (2 / 3) : ℝ) : ℂ) := by
  simp (config := {decide := true}) [CW, coefOf, kW, nB, blk, nAxis, Prod.ext_iff, fin3_neg1, fin3_neg2,
    -Complex.ofReal_cos, -Complex.ofReal_sin, Complex.star_def]
  have hq : ((Real.sqrt 2 : ℂ) / (Real.sqrt 3 : ℂ)) ^ 2 = 2 / 3 := by
    rw [div_pow, ← ofReal_pow, ← ofReal_pow, Real.sq_sqrt (by norm_num), Real.sq_sqrt (by norm_num)]; norm_num
  linear_combination (-(Real.sin (Real.pi / 12) : ℂ) ^ 2 * ((Real.sqrt 2 : ℂ) / (Real.sqrt 3 : ℂ)) ^ 2) * I_sq +
    (Real.sin (Real.pi / 12) : ℂ) ^ 2 * hq

lemma CW_v2 : CW (1, 0) (2, 0) (1, 0) (2, 0) =
    ((Real.cos (Real.pi / 12) ^ 2 + Real.sin (Real.pi / 12) ^ 2 / 3 : ℝ) : ℂ) := by
  simp (config := {decide := true}) [CW, coefOf, kW, nB, blk, nAxis, Prod.ext_iff, fin3_neg1, fin3_neg2,
    -Complex.ofReal_cos, -Complex.ofReal_sin, Complex.star_def]
  have hq : ((Real.sqrt 3 : ℂ)⁻¹) ^ 2 = 1 / 3 := by
    rw [inv_pow, ← ofReal_pow, Real.sq_sqrt (by norm_num)]; norm_num
  linear_combination (-(Real.sin (Real.pi / 12) : ℂ) ^ 2 * ((Real.sqrt 3 : ℂ)⁻¹) ^ 2) * I_sq +
    (Real.sin (Real.pi / 12) : ℂ) ^ 2 * hq

lemma CW_v3 : CW (0, 0) (0, 0) (0, 0) (0, 0) =
    ((Real.cos (Real.pi / 12) ^ 2 + Real.sin (Real.pi / 12) ^ 2 / 3 : ℝ) : ℂ) := by
  simp (config := {decide := true}) [CW, coefOf, kW, nB, blk, nAxis, Prod.ext_iff, fin3_neg1, fin3_neg2,
    -Complex.ofReal_cos, -Complex.ofReal_sin, Complex.star_def]
  have hq : ((Real.sqrt 3 : ℂ)⁻¹) ^ 2 = 1 / 3 := by
    rw [inv_pow, ← ofReal_pow, Real.sq_sqrt (by norm_num)]; norm_num
  linear_combination (-(Real.sin (Real.pi / 12) : ℂ) ^ 2 * ((Real.sqrt 3 : ℂ)⁻¹) ^ 2) * I_sq +
    (Real.sin (Real.pi / 12) : ℂ) ^ 2 * hq

lemma CW_v1_ne : CW (1, 1) (2, 1) (2, 0) (1, 0) ≠ 0 := by
  rw [CW_v1]; exact_mod_cast (by have := sin_pi12_pos; positivity)

lemma CW_v2_ne : CW (1, 0) (2, 0) (1, 0) (2, 0) ≠ 0 := by
  rw [CW_v2]; exact_mod_cast (by have := cos_pi12_pos; positivity)

lemma CW_v3_ne : CW (0, 0) (0, 0) (0, 0) (0, 0) ≠ 0 := by
  rw [CW_v3]; exact_mod_cast (by have := cos_pi12_pos; positivity)

lemma walkOn_walker_key {N : ℕ} (ε : Sign) (f g x y : Fin N → WalkMode) (hf : Function.Injective (blk ∘ f))
    (hg : Function.Injective (blk ∘ g)) (hx : blk ∘ x = blk ∘ f) (hy : blk ∘ y = blk ∘ g) (i0 : Fin N)
    (hF : CF (x i0) (y i0) (f i0) (g i0) = 0) (hK : ∀ i, CW (x i) (y i) (f i) (g i) ≠ 0) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (walkBeatW (classA .walkOn)) ρ ≠
      freshBeatW walkTravel walkTravel walkTravel (classA .walkOn) (Real.pi / 12) ρ := by
  refine ⟨sectorProj ε * Matrix.single f g 1 * sectorProj ε, PEP_idem ε f g, fun h => ?_⟩
  have e := congrFun (congrFun h x) y
  rw [keptW_walkOn, freshW_walkOn, SP_PEP CW blk CW_blk ε f g x y hf hg hx hy,
    SP_PEP CF blk CF_blk ε f g x y hf hg hx hy] at e
  rw [Finset.prod_eq_zero (f := fun i => CF (x i) (y i) (f i) (g i)) (Finset.mem_univ i0) hF, mul_zero] at e
  exact mul_ne_zero (mul_ne_zero (diag_ne_of_inj ε f hf.of_comp) (diag_ne_of_inj ε g hg.of_comp))
    (Finset.prod_ne_zero_iff.2 (fun i _ => hK i)) e

/-- **`walker_kept_not_divisible_walk` at the class `walkOn`** (N = 1, 2, 3, both signs). One occupant carries the
    coherence between a mode read in frame 1 and a mode read in frame 2 to the flipped outputs: the kept reader
    keeps `sin² (π/12) · 2/3` of it, the fresh readers none (a reader written in one frame and not in the other).
    The other occupants sit in the other blocks. -/
theorem walker_kept_not_divisible_walk_walkOn {N : ℕ} (ε : Sign) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (walkBeatW (classA .walkOn)) ρ ≠
      freshBeatW walkTravel walkTravel walkTravel (classA .walkOn) (Real.pi / 12) ρ := by
  obtain ⟨h1, h3⟩ := hN
  interval_cases N
  · exact walkOn_walker_key ε ![(2, 0)] ![(1, 0)] ![(1, 1)] ![(2, 1)] (by decide) (by decide) (by decide)
      (by decide) 0 CF_flip_zero (fun i => by fin_cases i; exact CW_v1_ne)
  · exact walkOn_walker_key ε ![(2, 0), (1, 0)] ![(1, 0), (2, 0)] ![(1, 1), (1, 0)] ![(2, 1), (2, 0)]
      (by decide) (by decide) (by decide) (by decide) 0 CF_flip_zero
      (fun i => by fin_cases i; exacts [CW_v1_ne, CW_v2_ne])
  · exact walkOn_walker_key ε ![(2, 0), (1, 0), (0, 0)] ![(1, 0), (2, 0), (0, 0)] ![(1, 1), (1, 0), (0, 0)]
      ![(2, 1), (2, 0), (0, 0)] (by decide) (by decide) (by decide) (by decide) 0 CF_flip_zero
      (fun i => by fin_cases i; exacts [CW_v1_ne, CW_v2_ne, CW_v3_ne])

/-! ### Pass 3: the JOINT witness (class-independent part)

Three occupants, one in each `walkOn` block, the member of block `i` chosen by a bit `β i` (its spin). `rhoPar ε par`
is the sector mixture of the eight such lists with spin-bit parity `par`. Even and odd mixtures have equal pair
marginals: swapping the two members of the block that a pair does not occupy maps one to the other. -/

/-- The member of block `i` with spin bit `β i`. -/
def wb (β : Fin 3 → Bool) : Fin 3 → WalkMode := fun i => if β i then (i, 1) else (-i, 0)

lemma blk_wb : ∀ (β : Fin 3 → Bool) (i : Fin 3), blk (wb β i) = i := by decide

lemma wb_inj (β : Fin 3 → Bool) : Function.Injective (blk ∘ wb β) := by
  intro i j h; simpa [blk_wb] using h

def parB (β : Fin 3 → Bool) : Bool := xor (β 0) (xor (β 1) (β 2))

lemma card_parB (par : Bool) : (Finset.univ.filter (fun β : Fin 3 → Bool => parB β = par)).card = 4 := by
  cases par <;> decide

/-- The swap of the two members of block `r`. -/
def psiF (r : Fin 3) (m : WalkMode) : WalkMode := if blk m = r then (-m.1, 1 - m.2) else m

lemma psiF_invol : ∀ (r : Fin 3) (m : WalkMode), psiF r (psiF r m) = m := by decide

def psi (r : Fin 3) : WalkMode ≃ WalkMode :=
  ⟨psiF r, psiF r, psiF_invol r, psiF_invol r⟩

def flipB (r : Fin 3) (β : Fin 3 → Bool) : Fin 3 → Bool := fun i => if i = r then !β i else β i

lemma flipB_invol : ∀ (r : Fin 3) (β : Fin 3 → Bool), flipB r (flipB r β) = β := by decide

lemma psi_wb : ∀ (r : Fin 3) (β : Fin 3 → Bool), psiF r ∘ wb β = wb (flipB r β) := by decide

lemma parB_flip : ∀ (r : Fin 3) (β : Fin 3 → Bool), parB (flipB r β) = !parB β := by decide

lemma psiF_off (r : Fin 3) (m : WalkMode) (h : blk m ≠ r) : psiF r m = m := by
  simp [psiF, h]

/-- The JOINT witness states. -/
def rhoPar (ε : Sign) (par : Bool) : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ :=
  ((3 / 2 : ℝ) : ℂ) • ∑ β : Fin 3 → Bool,
    if parB β = par then sectorProj ε * Matrix.single (wb β) (wb β) 1 * sectorProj ε else 0

lemma rhoPar_apply (ε : Sign) (par : Bool) (f g : Fin 3 → WalkMode) :
    rhoPar ε par f g = ((3 / 2 : ℝ) : ℂ) * ∑ β : Fin 3 → Bool,
      if parB β = par then sectorProj ε f (wb β) * sectorProj ε (wb β) g else 0 := by
  simp only [rhoPar, Matrix.smul_apply, Matrix.sum_apply, smul_eq_mul]
  congr 1
  refine Finset.sum_congr rfl (fun β _ => ?_)
  split_ifs
  · rw [PEP_apply]
  · rfl

lemma sectorProj_equiv {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (ψ : C ≃ C)
    (f g : Fin N → C) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) (ψ ∘ f) (ψ ∘ g) = sectorProj ε f g := by
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat]
  congr 1
  refine Finset.sum_congr rfl (fun π _ => ?_)
  have : (ψ ∘ f = relabel π (ψ ∘ g)) ↔ (f = relabel π g) := by
    constructor
    · intro h; funext i; have := congrFun h i; simpa [relabel] using this
    · intro h; rw [h]; rfl
  simp only [Matrix.smul_apply, this]

lemma rhoPar_swap (ε : Sign) (par : Bool) (r : Fin 3) (f g : Fin 3 → WalkMode) :
    rhoPar ε (!par) f g = rhoPar ε par (psiF r ∘ f) (psiF r ∘ g) := by
  rw [rhoPar_apply, rhoPar_apply]
  congr 1
  have hP : ∀ β, (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f (wb β) *
      sectorProj ε (wb β) g = sectorProj ε (psiF r ∘ f) (wb (flipB r β)) *
      sectorProj ε (wb (flipB r β)) (psiF r ∘ g) := by
    intro β
    rw [← psi_wb]
    exact (congrArg₂ (· * ·) (sectorProj_equiv ε (psi r) f (wb β))
      (sectorProj_equiv ε (psi r) (wb β) g)).symm
  simp_rw [hP]
  let e : (Fin 3 → Bool) ≃ (Fin 3 → Bool) := ⟨flipB r, flipB r, flipB_invol r, flipB_invol r⟩
  rw [← Equiv.sum_comp e]
  refine Finset.sum_congr rfl (fun β _ => ?_)
  simp only [e, Equiv.coe_fn_mk, parB_flip, flipB_invol, Bool.not_inj_iff]

lemma comp_insertNth {α β : Type} (ψ : α → β) (k : Fin 3) (c : α) (x : Fin 2 → α) :
    ψ ∘ Fin.insertNth (α := fun _ => α) k c x = Fin.insertNth (α := fun _ => β) k (ψ c) (ψ ∘ x) := by
  funext j
  refine Fin.succAboveCases k ?_ (fun j => ?_) j
  · simp
  · simp

lemma pairMarg_swap (ε : Sign) (par : Bool) (r : Fin 3) (k : Fin 3) (x y : Fin 2 → WalkMode) :
    pairMargR k (rhoPar ε (!par)) x y = pairMargR k (rhoPar ε par) (psiF r ∘ x) (psiF r ∘ y) := by
  simp only [pairMargR, rhoPar_swap ε par r, comp_insertNth]
  exact Equiv.sum_comp (psi r) (fun c => rhoPar ε par (Fin.insertNth k c (psiF r ∘ x))
    (Fin.insertNth k c (psiF r ∘ y)))

lemma pairMarg_support (ε : Sign) (par : Bool) (k : Fin 3) (x y : Fin 2 → WalkMode)
    (h : pairMargR k (rhoPar ε par) x y ≠ 0) : ∃ r : Fin 3, ∀ j, blk (x j) ≠ r ∧ blk (y j) ≠ r := by
  obtain ⟨c, _, hc⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  rw [rhoPar_apply] at hc
  obtain ⟨β, _, hβ⟩ := Finset.exists_ne_zero_of_sum_ne_zero (right_ne_zero_of_mul hc)
  split_ifs at hβ
  · obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε _ _ (left_ne_zero_of_mul hβ)
    obtain ⟨σ, hσ⟩ := sectorProj_ne_zero_rel ε _ _ (right_ne_zero_of_mul hβ)
    have bx : ∀ j', blk (Fin.insertNth (α := fun _ => WalkMode) k c x j') = π.symm j' := by
      intro j'; rw [hπ]; simp [relabel, blk_wb]
    have by' : ∀ j', blk (Fin.insertNth (α := fun _ => WalkMode) k c y j') = σ j' := by
      intro j'
      have : Fin.insertNth (α := fun _ => WalkMode) k c y = wb β ∘ σ := by
        rw [hσ]; funext i; simp [relabel]
      rw [this]; simp [blk_wb]
    refine ⟨blk c, fun j => ⟨?_, ?_⟩⟩
    · have h1 := bx (k.succAbove j)
      have h2 := bx k
      simp only [Fin.insertNth_apply_succAbove, Fin.insertNth_apply_same] at h1 h2
      rw [h1, h2]
      intro e
      exact Fin.succAbove_ne k j (π.symm.injective e)
    · have h1 := by' (k.succAbove j)
      have h2 := by' k
      simp only [Fin.insertNth_apply_succAbove, Fin.insertNth_apply_same] at h1 h2
      rw [h1]
      have h3 := bx k
      simp only [Fin.insertNth_apply_same] at h3
      rw [h2]
      intro e
      exact Fin.succAbove_ne k j (σ.injective e)
  · exact absurd rfl hβ

lemma pairMarg_eq (ε : Sign) (k : Fin 3) :
    pairMargR k (rhoPar ε false) = pairMargR k (rhoPar ε true) := by
  funext x y
  have key : ∀ r : Fin 3, (∀ j, blk (x j) ≠ r ∧ blk (y j) ≠ r) →
      pairMargR k (rhoPar ε true) x y = pairMargR k (rhoPar ε false) x y := by
    intro r hr
    have hx : psiF r ∘ x = x := funext fun j => psiF_off r _ (hr j).1
    have hy : psiF r ∘ y = y := funext fun j => psiF_off r _ (hr j).2
    have := pairMarg_swap ε false r k x y
    rw [hx, hy] at this
    exact this
  by_cases h : pairMargR k (rhoPar ε false) x y = 0
  · by_cases h' : pairMargR k (rhoPar ε true) x y = 0
    · rw [h, h']
    · obtain ⟨r, hr⟩ := pairMarg_support ε true k x y h'
      exact absurd ((key r hr).trans h) h'
  · obtain ⟨r, hr⟩ := pairMarg_support ε false k x y h
    exact (key r hr).symm

lemma star_signC {N : ℕ} (ε : Sign) (π : Equiv.Perm (Fin N)) : star (signC ε π) = signC ε π := by
  cases ε <;> simp [signC]

lemma signC_inv {N : ℕ} (ε : Sign) (π : Equiv.Perm (Fin N)) : signC ε π⁻¹ = signC ε π := by
  cases ε <;> simp [signC]

lemma sectorProj_conjTranspose {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ)ᴴ = sectorProj ε := by
  ext f g
  rw [Matrix.conjTranspose_apply]
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, smul_eq_mul, mul_ite, mul_one,
    mul_zero]
  rw [star_mul', star_sum]
  simp only [star_ite0, star_signC, star_inv₀, star_natCast]
  congr 1
  rw [← Equiv.sum_comp (Equiv.inv (Equiv.Perm (Fin N)))]
  refine Finset.sum_congr rfl (fun π _ => ?_)
  simp only [Equiv.inv_apply, signC_inv]
  have : (g = relabel π⁻¹ f) ↔ (f = relabel π g) := by
    constructor
    · intro h; rw [h, relabel_mul, mul_inv_cancel]; rfl
    · intro h; rw [h, relabel_mul, inv_mul_cancel]; rfl
  simp only [this]

lemma stdBasis_conjTranspose {ι : Type} [Fintype ι] [DecidableEq ι] (w : ι) :
    (Matrix.single w w (1 : ℂ))ᴴ = Matrix.single w w 1 := by
  ext a b
  simp only [Matrix.conjTranspose_apply, Matrix.single]
  by_cases h1 : w = a <;> by_cases h2 : w = b <;> simp [h1, h2, and_comm]

lemma PEP_psd {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (w : Fin N → C) :
    (sectorProj ε * Matrix.single w w 1 * sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ).PosSemidef := by
  have h : (sectorProj ε * Matrix.single w w 1) * (sectorProj ε * Matrix.single w w 1)ᴴ =
      (sectorProj ε * Matrix.single w w 1 * sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) := by
    rw [Matrix.conjTranspose_mul, stdBasis_conjTranspose, sectorProj_conjTranspose,
      Matrix.mul_assoc (sectorProj ε) (Matrix.single w w 1), ← Matrix.mul_assoc (Matrix.single w w 1),
      Matrix.single_mul_single_same, mul_one, Matrix.mul_assoc]
  rw [← h]
  exact Matrix.posSemidef_self_mul_conjTranspose _

lemma posSemidef_smul_real {ι : Type} [Fintype ι] (A : Matrix ι ι ℂ) (hA : A.PosSemidef) (r : ℝ) (hr : 0 ≤ r) :
    ((r : ℂ) • A).PosSemidef :=
  hA.smul (Complex.zero_le_real.2 hr)

lemma rhoPar_psd (ε : Sign) (par : Bool) : (rhoPar ε par).PosSemidef := by
  unfold rhoPar
  refine posSemidef_smul_real _ ?_ _ (by norm_num)
  refine Finset.sum_induction _ (fun M : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ => M.PosSemidef)
    (fun _ _ ha hb => ha.add hb) Matrix.PosSemidef.zero (fun β _ => ?_)
  split_ifs
  · exact PEP_psd ε _
  · exact Matrix.PosSemidef.zero

lemma sectorProj_diag_inj {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (x : Fin N → C)
    (hx : Function.Injective x) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) x x = (N.factorial : ℂ)⁻¹ := by
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, smul_eq_mul, mul_ite, mul_one,
    mul_zero]
  rw [Finset.sum_eq_single 1]
  · rw [if_pos (show x = relabel 1 x from rfl)]
    cases ε <;> simp [signC]
  · intro π _ hπ
    rw [if_neg]
    intro h
    apply hπ
    ext i
    have := congrFun h (π i)
    simp only [relabel, Function.comp, Equiv.symm_apply_apply] at this
    simpa using congrArg Fin.val (hx this)
  · intro h; exact absurd (Finset.mem_univ _) h

lemma wb_injective (β : Fin 3 → Bool) : Function.Injective (wb β) := (wb_inj β).of_comp

lemma PP_diag {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (w : Fin N → C) :
    ∑ f, (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) w f * sectorProj ε f w = sectorProj ε w w := by
  have := congrFun (congrFun (sectorProj_idem_aux (C := C) (N := N) ε) w) w
  rw [Matrix.mul_apply] at this
  exact this

lemma sum_parB (par : Bool) (F : Bool → ℂ) :
    ∑ β : Fin 3 → Bool, (if parB β = par then F (parB β) else 0) = 4 * F par := by
  rw [← Finset.sum_filter]
  rw [Finset.sum_congr rfl (fun β hβ => by rw [(Finset.mem_filter.1 hβ).2])]
  rw [Finset.sum_const, card_parB, nsmul_eq_mul]; norm_num

lemma rhoPar_trace (ε : Sign) (par : Bool) : (rhoPar ε par).trace = 1 := by
  rw [trace_sum]
  simp only [rhoPar_apply]
  rw [← Finset.mul_sum, Finset.sum_comm]
  have : ∀ β : Fin 3 → Bool, ∑ f, (if parB β = par then
      (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f (wb β) * sectorProj ε (wb β) f else 0) =
      if parB β = par then (fun _ => (6 : ℂ)⁻¹) (parB β) else 0 := by
    intro β
    split_ifs
    · simp_rw [mul_comm ((sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) _ (wb β))]
      rw [PP_diag, sectorProj_diag_inj ε _ (wb_injective β)]
      norm_num [Nat.factorial]
    · simp
  simp_rw [this]
  have h4 := sum_parB par (fun _ => (6 : ℂ)⁻¹)
  try simp only at h4
  rw [h4]
  push_cast; norm_num

lemma rhoPar_sector (ε : Sign) (par : Bool) : sectorProj ε * rhoPar ε par * sectorProj ε = rhoPar ε par := by
  unfold rhoPar
  rw [Matrix.mul_smul, Matrix.smul_mul, Finset.mul_sum, Finset.sum_mul]
  refine congrArg (fun Y => _ • Y) ?_
  refine Finset.sum_congr rfl (fun β _ => ?_)
  split_ifs
  · exact PEP_idem ε _ _
  · simp

/-- The record functional: a relabelling-invariant weight `h` of the diagonal, summed against `rhoPar`. -/
lemma rhoPar_diag_sum (ε : Sign) (par : Bool) (h : (Fin 3 → WalkMode) → ℂ)
    (hh : ∀ (π : Equiv.Perm (Fin 3)) f, h (relabel π f) = h f) :
    ∑ f, rhoPar ε par f f * h f = ((3 / 2 : ℝ) : ℂ) * ∑ β : Fin 3 → Bool,
      (if parB β = par then (6 : ℂ)⁻¹ * h (wb β) else 0) := by
  simp only [rhoPar_apply, Finset.sum_mul, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl (fun β _ => ?_)
  split_ifs
  · have : ∀ f, ((3 / 2 : ℝ) : ℂ) * ((sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f (wb β) *
        sectorProj ε (wb β) f) * h f = ((3 / 2 : ℝ) : ℂ) * ((sectorProj ε : Matrix (Fin 3 → WalkMode)
        (Fin 3 → WalkMode) ℂ) (wb β) f * sectorProj ε f (wb β)) * h (wb β) := by
      intro f
      by_cases h0 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f (wb β) = 0
      · simp [h0]
      · obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε _ _ h0
        rw [hπ, hh]; ring
    simp_rw [this]
    rw [← Finset.sum_mul, ← Finset.mul_sum, PP_diag, sectorProj_diag_inj ε _ (wb_injective β)]
    norm_num [Nat.factorial]; ring
  · simp

lemma spinSign_wb (β : Fin 3 → Bool) (j : Fin 3) : spinSign (wb β j) = if β j then -1 else 1 := by
  unfold spinSign wb; split_ifs <;> simp_all

lemma prod_spin_wb (β : Fin 3 → Bool) : ∏ j, (spinSign (wb β j) : ℂ) = if parB β then -1 else 1 := by
  simp only [spinSign_wb, Fin.prod_univ_three, parB]
  rcases Bool.eq_false_or_eq_true (β 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (β 1) with h1 | h1 <;>
    rcases Bool.eq_false_or_eq_true (β 2) with h2 | h2 <;> simp [h0, h1, h2]

/-- The per-walker record of the class `spin` at the readers' entry `(false, false, false) ↦ (true, true, true)`. -/
lemma readersW_spin_entry (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) :
    readersW (keptStateW (walkBeatW (classA .spin)) ρ) (fun _ => false) (fun _ => true) =
      ∑ f, ρ f f * (-I / 8 * ∏ j, (spinSign (f j) : ℂ)) := by
  rw [walkBeatW_spin, readersW_RotW]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
  refine Finset.sum_congr rfl (fun f _ => ?_)
  congr 1
  have hr : ∀ j, rot (3 * (Real.pi / 12 * spinSign (f j))) = rot (Real.pi / 4 * spinSign (f j)) := by
    intro j; congr 1; ring
  simp only [hr, rot_pm _ _ (spin_pm _), if_true, Bool.true_eq_false, if_false, Finset.prod_const,
    Finset.card_univ, Fintype.card_fin, star_prod_C]
  rw [Real.cos_pi_div_four, Real.sin_pi_div_four]
  simp only [star_mul', star_neg, Complex.star_def, Complex.conj_I, Complex.conj_ofReal]
  rw [Finset.prod_mul_distrib, Finset.prod_const, Finset.card_univ, Fintype.card_fin]
  have h2 : ((Real.sqrt 2 / 2 : ℝ) : ℂ) ^ 2 = 1 / 2 := by
    rw [← ofReal_pow, div_pow, Real.sq_sqrt (by norm_num)]; norm_num
  have : ((Real.sqrt 2 / 2 : ℝ) : ℂ) ^ 3 * (-(-I * ((Real.sqrt 2 / 2 : ℝ) : ℂ))) ^ 3 = -I / 8 := by
    have : ((Real.sqrt 2 / 2 : ℝ) : ℂ) ^ 3 * (-(-I * ((Real.sqrt 2 / 2 : ℝ) : ℂ))) ^ 3 =
        (((Real.sqrt 2 / 2 : ℝ) : ℂ) ^ 2) ^ 3 * I ^ 3 := by ring
    rw [this, h2, pow_three I, I_mul_I]; ring
  rw [← this]
  ring

/-- **`walker_joint_triple_sees` at the class `spin`** (both signs). -/
theorem walker_joint_triple_sees_spin (ε : Sign) : JointSeesW (classA .spin) ε := by
  refine ⟨rhoPar ε false, rhoPar ε true, rhoPar_psd ε false, rhoPar_psd ε true, rhoPar_trace ε false, rhoPar_trace ε true,
    rhoPar_sector ε false, rhoPar_sector ε true, fun k => pairMarg_eq ε k, fun h => ?_⟩
  have e := congrFun (congrFun h (fun _ => false)) (fun _ => true)
  have hinv : ∀ (π : Equiv.Perm (Fin 3)) (f : Fin 3 → WalkMode),
      (-I / 8 * ∏ j, (spinSign (relabel π f j) : ℂ)) = -I / 8 * ∏ j, (spinSign (f j) : ℂ) := by
    intro π f; refine congrArg (fun Y => -I / 8 * Y) ?_
    exact Equiv.prod_comp π.symm (fun j => (spinSign (f j) : ℂ))
  rw [readersW_spin_entry, readersW_spin_entry, rhoPar_diag_sum ε false _ hinv, rhoPar_diag_sum ε true _ hinv] at e
  simp only [prod_spin_wb] at e
  have e2 : ∀ par : Bool, ∑ β : Fin 3 → Bool, (if parB β = par then (6 : ℂ)⁻¹ * (-I / 8 *
      (if parB β then -1 else 1)) else 0) = 4 * ((6 : ℂ)⁻¹ * (-I / 8 * (if par then -1 else 1))) :=
    fun par => sum_parB par (fun b => (6 : ℂ)⁻¹ * (-I / 8 * (if b then -1 else 1)))
  rw [e2, e2] at e
  simp only [Bool.false_eq_true, ↓reduceIte] at e
  push_cast at e
  exact I_ne_zero (by linear_combination -4 * e)

lemma sum_bool3 (F : (Fin 3 → Bool) → ℂ) : ∑ β, F β = ∑ a, ∑ b, ∑ c, F ![a, b, c] := by
  rw [← (Fin.consEquiv fun _ : Fin 3 => Bool).sum_comp, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun a _ => ?_
  rw [← (Fin.consEquiv fun _ : Fin 2 => Bool).sum_comp, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [← (Fin.consEquiv fun _ : Fin 1 => Bool).sum_comp, Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Fintype.sum_unique]
  congr 1

/-- The per-site phase of the class `spin`: every site reader turned by the sum of the spins. -/
def phiSp (f : Fin 3 → WalkMode) : ℝ := ∑ i, Real.pi / 12 * spinSign (f i)

lemma readersS_spin_entry (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) :
    readersS (keptStateS (walkBeatS (classA .spin)) ρ) (fun _ => false) (fun _ => true) =
      ∑ f, ρ f f * (I * ((Real.sin (2 * phiSp f) : ℂ) / 2)) ^ 3 := by
  rw [walkBeatS_spin, readersS_RotS]
  simp only [Equiv.refl_symm, Equiv.coe_refl, Function.id_comp]
  refine Finset.sum_congr rfl (fun f _ => ?_)
  congr 1
  simp only [rot, if_true, Bool.true_eq_false, if_false, Finset.prod_const, Finset.card_univ, Fintype.card_fin]
  rw [Real.sin_two_mul]
  simp only [star_pow, star_mul', star_neg, Complex.star_def, Complex.conj_I, Complex.conj_ofReal, phiSp]
  push_cast
  ring

lemma phiSp_relabel (π : Equiv.Perm (Fin 3)) (f : Fin 3 → WalkMode) : phiSp (relabel π f) = phiSp f := by
  unfold phiSp relabel
  exact Equiv.sum_comp π.symm (fun i => Real.pi / 12 * spinSign (f i))

lemma phiSp_wb (a b c : Bool) : 2 * phiSp (wb ![a, b, c]) =
    Real.pi / 6 * ((if a then -1 else 1) + (if b then -1 else 1) + (if c then -1 else 1)) := by
  simp only [phiSp, Fin.sum_univ_three, spinSign_wb]
  simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
    Matrix.tail_cons]
  cases a <;> cases b <;> cases c <;> norm_num <;> ring

lemma sin_S3 : Real.sin (Real.pi / 6 * (1 + 1 + 1)) = 1 := by
  rw [show Real.pi / 6 * (1 + 1 + 1) = Real.pi / 2 by ring, Real.sin_pi_div_two]
lemma sin_S1 : Real.sin (Real.pi / 6 * (-1 + 1 + 1)) = 1 / 2 := by
  rw [show Real.pi / 6 * (-1 + 1 + 1) = Real.pi / 6 by ring, Real.sin_pi_div_six]
lemma sin_S1b : Real.sin (Real.pi / 6 * (1 + -1 + 1)) = 1 / 2 := by
  rw [show Real.pi / 6 * (1 + -1 + 1) = Real.pi / 6 by ring, Real.sin_pi_div_six]
lemma sin_S1c : Real.sin (Real.pi / 6 * (1 + 1 + -1)) = 1 / 2 := by
  rw [show Real.pi / 6 * (1 + 1 + -1) = Real.pi / 6 by ring, Real.sin_pi_div_six]
lemma sin_Sm1 : Real.sin (Real.pi / 6 * (-1 + -1 + 1)) = -(1 / 2) := by
  rw [show Real.pi / 6 * (-1 + -1 + 1) = -(Real.pi / 6) by ring, Real.sin_neg, Real.sin_pi_div_six]
lemma sin_Sm1b : Real.sin (Real.pi / 6 * (-1 + 1 + -1)) = -(1 / 2) := by
  rw [show Real.pi / 6 * (-1 + 1 + -1) = -(Real.pi / 6) by ring, Real.sin_neg, Real.sin_pi_div_six]
lemma sin_Sm1c : Real.sin (Real.pi / 6 * (1 + -1 + -1)) = -(1 / 2) := by
  rw [show Real.pi / 6 * (1 + -1 + -1) = -(Real.pi / 6) by ring, Real.sin_neg, Real.sin_pi_div_six]
lemma sin_Sm3 : Real.sin (Real.pi / 6 * (-1 + -1 + -1)) = -1 := by
  rw [show Real.pi / 6 * (-1 + -1 + -1) = -(Real.pi / 2) by ring, Real.sin_neg, Real.sin_pi_div_two]

lemma site_spin_sum (par : Bool) : ∑ β : Fin 3 → Bool, (if parB β = par then (6 : ℂ)⁻¹ *
    (I * ((Real.sin (2 * phiSp (wb β)) : ℂ) / 2)) ^ 3 else 0) =
    (6 : ℂ)⁻¹ * (I / 2) ^ 3 * (if par then -(5 / 8) else 5 / 8) := by
  rw [sum_bool3]
  simp only [Fintype.sum_bool, phiSp_wb, parB, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons,
    Matrix.cons_val_two, Matrix.tail_cons, if_true, if_false, Bool.false_eq_true, ↓reduceIte, Bool.xor_true,
    Bool.xor_false, Bool.not_true, Bool.not_false, sin_S3, sin_S1, sin_S1b, sin_S1c, sin_Sm1, sin_Sm1b,
    sin_Sm1c, sin_Sm3]
  cases par <;> simp <;> ring

/-- **`site_joint_triple_sees` at the class `spin`** (both signs). -/
theorem site_joint_triple_sees_spin (ε : Sign) : JointSeesS (classA .spin) ε := by
  refine ⟨rhoPar ε false, rhoPar ε true, rhoPar_psd ε false, rhoPar_psd ε true, rhoPar_trace ε false, rhoPar_trace ε true,
    rhoPar_sector ε false, rhoPar_sector ε true, fun k => pairMarg_eq ε k, fun h => ?_⟩
  have e := congrFun (congrFun h (fun _ => false)) (fun _ => true)
  have hinv : ∀ (π : Equiv.Perm (Fin 3)) (f : Fin 3 → WalkMode),
      (I * ((Real.sin (2 * phiSp (relabel π f)) : ℂ) / 2)) ^ 3 = (I * ((Real.sin (2 * phiSp f) : ℂ) / 2)) ^ 3 := by
    intro π f; rw [phiSp_relabel]
  rw [readersS_spin_entry, readersS_spin_entry, rhoPar_diag_sum ε false _ hinv, rhoPar_diag_sum ε true _ hinv,
    site_spin_sum, site_spin_sum] at e
  simp only [Bool.false_eq_true, ↓reduceIte] at e
  push_cast at e
  have hI : I ^ 3 = -I := by rw [pow_three, ← mul_assoc, I_mul_I]; ring
  rw [div_pow, hI] at e
  exact I_ne_zero (by linear_combination (-128 / 5 : ℂ) * e)

/-- The one-walker reader-record coefficient of a kept map with Kraus column `k`. -/
def Gr {M : Type} [Fintype M] (k : Matrix (M × Bool) M ℂ) (r r' : Bool) (m m' : M) : ℂ :=
  ∑ x, k (x, r) m * star (k (x, r') m')

lemma readersW_piT (U : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode × Bool) ℂ)
    (k : Matrix (WalkMode × Bool) WalkMode ℂ)
    (hU : (U * attach0 : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode) ℂ) = piT (fun _ => k))
    (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) (b b' : Fin 3 → Bool) :
    readersW (keptStateW U ρ) b b' = ∑ f', ∑ g', ρ f' g' * ∏ i, Gr k (b i) (b' i) (f' i) (g' i) := by
  have key : ∀ f' g' : Fin 3 → WalkMode, ∑ f : Fin 3 → WalkMode,
      (∏ i, k (f i, b i) (f' i)) * star (∏ i, k (f i, b' i) (g' i)) = ∏ i, Gr k (b i) (b' i) (f' i) (g' i) := by
    intro f' g'
    unfold Gr
    rw [← sum_prod_pi (fun i x => k (x, b i) (f' i) * star (k (x, b' i) (g' i)))]
    refine Finset.sum_congr rfl (fun f _ => ?_)
    rw [star_prod_C, ← Finset.prod_mul_distrib]
  simp only [readersW, keptStateW, hU, Matrix.mul_apply, Matrix.conjTranspose_apply, piT]
  simp_rw [← key, Finset.sum_mul, Finset.mul_sum]
  conv_lhs => rw [Finset.sum_comm]; arg 2; ext g'; rw [Finset.sum_comm]
  conv_rhs => rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring

lemma diag_inv_sum (ε : Sign) (w : Fin 3 → WalkMode) (hw : Function.Injective w)
    (h : (Fin 3 → WalkMode) → ℂ) (hh : ∀ (π : Equiv.Perm (Fin 3)) f, h (relabel π f) = h f) :
    ∑ f, (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f w * sectorProj ε w f * h f =
      (6 : ℂ)⁻¹ * h w := by
  have : ∀ f, (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f w * sectorProj ε w f * h f =
      (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) w f * sectorProj ε f w * h w := by
    intro f
    by_cases h0 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f w = 0
    · simp [h0]
    · obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε _ _ h0
      rw [hπ, hh]; ring
  simp_rw [this]
  rw [← Finset.sum_mul, PP_diag, sectorProj_diag_inj ε _ hw]
  norm_num [Nat.factorial]

lemma readers_PEP (ε : Sign) (G : Bool → Bool → WalkMode → WalkMode → ℂ)
    (hG : ∀ r r' m m', G r r' m m' ≠ 0 → blk m = blk m') (b0 b1 : Bool) (β : Fin 3 → Bool) :
    ∑ f', ∑ g', (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) *
      sectorProj ε (wb β) g' * ∏ i, G b0 b1 (f' i) (g' i) = (6 : ℂ)⁻¹ * ∏ i, G b0 b1 (wb β i) (wb β i) := by
  have hsingle : ∀ f', ∑ g', (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) *
      sectorProj ε (wb β) g' * ∏ i, G b0 b1 (f' i) (g' i) =
      (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) *
      sectorProj ε (wb β) f' * ∏ i, G b0 b1 (f' i) (f' i) := by
    intro f'
    rw [Finset.sum_eq_single f']
    · intro g' _ hne
      by_cases h1 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) = 0
      · simp [h1]
      by_cases h2 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) (wb β) g' = 0
      · simp [h2]
      by_cases h3 : ∏ i, G b0 b1 (f' i) (g' i) = 0
      · simp [h3]
      exfalso; apply hne
      obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε _ _ h1
      obtain ⟨σ, hσ⟩ := sectorProj_ne_zero_rel ε _ _ h2
      have hg' : g' = wb β ∘ σ := by rw [hσ]; funext i; simp [relabel]
      funext i
      have hb := hG _ _ _ _ ((Finset.prod_ne_zero_iff.1 h3) i (Finset.mem_univ i))
      rw [hπ, hg'] at hb ⊢
      simp only [relabel, Function.comp_apply, blk_wb] at hb ⊢
      rw [hb]
    · intro h; exact absurd (Finset.mem_univ _) h
  simp_rw [hsingle]
  exact diag_inv_sum ε (wb β) (wb_injective β) (fun f => ∏ i, G b0 b1 (f i) (f i))
    (fun π f => Equiv.prod_comp π.symm (fun i => G b0 b1 (f i) (f i)))

lemma readersW_rhoPar (ε : Sign) (par : Bool) (U : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode × Bool) ℂ)
    (k : Matrix (WalkMode × Bool) WalkMode ℂ)
    (hU : (U * attach0 : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode) ℂ) = piT (fun _ => k))
    (hk : ∀ x r m, k (x, r) m ≠ 0 → blk x = blk m) (b0 b1 : Bool) :
    readersW (keptStateW U (rhoPar ε par)) (fun _ => b0) (fun _ => b1) = ((3 / 2 : ℝ) : ℂ) *
      ∑ β : Fin 3 → Bool, (if parB β = par then (6 : ℂ)⁻¹ * ∏ i, Gr k b0 b1 (wb β i) (wb β i) else 0) := by
  have hG : ∀ r r' m m', Gr k r r' m m' ≠ 0 → blk m = blk m' := by
    intro r r' m m' h
    obtain ⟨x, _, hx⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
    have h1 := hk x r m (left_ne_zero_of_mul hx)
    have h2 := hk x r' m' (fun h0 => hx (by simp [h0]))
    exact h1.symm.trans h2
  rw [readersW_piT U k hU]
  simp only [rhoPar_apply, Finset.sum_mul, Finset.mul_sum]
  rw [Finset.sum_comm]
  conv_lhs => arg 2; ext g'; rw [Finset.sum_comm]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl (fun β _ => ?_)
  split_ifs
  · rw [← readers_PEP ε (Gr k) hG b0 b1 β]
    simp only [Finset.mul_sum]
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring
  · simp

lemma kW_walkOn_attach0 :
    (walkBeatW (classA .walkOn) * attach0 : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode) ℂ) =
      piT (fun _ => kW (Real.pi / 12)) := by
  rw [walkBeatW, beat_attach0_piT]
  exact congrArg piT (funext fun _ => kW_eq _)

lemma Gr_kW_wb (β : Fin 3 → Bool) (i : Fin 3) : Gr (kW (Real.pi / 12)) false true (wb β i) (wb β i) =
    I * (Real.cos (Real.pi / 12) : ℂ) * (Real.sin (Real.pi / 12) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
      (if β i then -1 else 1) := by
  unfold Gr
  rw [Finset.sum_eq_single (wb β i)]
  · simp only [kW, if_true, Bool.true_eq_false, if_false, nB, star_mul', star_neg, Complex.star_def,
      Complex.conj_I, Complex.conj_ofReal]
    unfold wb nAxis
    split_ifs <;> simp [-Complex.ofReal_cos, -Complex.ofReal_sin, Complex.conj_ofReal] <;> ring
  · intro x _ hx; simp [kW, hx]
  · intro h; exact absurd (Finset.mem_univ _) h

/-- **`walker_joint_triple_sees` at the class `walkOn`** (both signs). -/
theorem walker_joint_triple_sees_walkOn (ε : Sign) : JointSeesW (classA .walkOn) ε := by
  refine ⟨rhoPar ε false, rhoPar ε true, rhoPar_psd ε false, rhoPar_psd ε true, rhoPar_trace ε false, rhoPar_trace ε true,
    rhoPar_sector ε false, rhoPar_sector ε true, fun k => pairMarg_eq ε k, fun h => ?_⟩
  have e := congrFun (congrFun h (fun _ => false)) (fun _ => true)
  rw [readersW_rhoPar ε false _ _ kW_walkOn_attach0 (fun x r m h => kW_blk _ x r m h),
    readersW_rhoPar ε true _ _ kW_walkOn_attach0 (fun x r m h => kW_blk _ x r m h)] at e
  have hprod : ∀ β : Fin 3 → Bool, ∏ i, Gr (kW (Real.pi / 12)) false true (wb β i) (wb β i) =
      (I * (Real.cos (Real.pi / 12) : ℂ) * (Real.sin (Real.pi / 12) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) ^ 3 *
        (if parB β then -1 else 1) := by
    intro β
    simp only [Gr_kW_wb, Fin.prod_univ_three, parB]
    rcases Bool.eq_false_or_eq_true (β 0) with h0 | h0 <;> rcases Bool.eq_false_or_eq_true (β 1) with h1 | h1 <;>
      rcases Bool.eq_false_or_eq_true (β 2) with h2 | h2 <;> simp only [h0, h1, h2] <;> simp <;> ring
  simp only [hprod] at e
  have e2 := fun par => sum_parB par (fun b => (6 : ℂ)⁻¹ * ((I * (Real.cos (Real.pi / 12) : ℂ) *
    (Real.sin (Real.pi / 12) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ)) ^ 3 * (if b then -1 else 1)))
  try simp only at e2
  rw [e2, e2] at e
  simp only [Bool.false_eq_true, ↓reduceIte] at e
  have hκ0 : I * (Real.cos (Real.pi / 12) : ℂ) * (Real.sin (Real.pi / 12) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) ≠ 0 := by
    refine mul_ne_zero (mul_ne_zero (mul_ne_zero I_ne_zero ?_) ?_) ?_
    · exact_mod_cast cos_pi12_pos.ne'
    · exact_mod_cast sin_pi12_pos.ne'
    · exact_mod_cast (one_div_pos.2 sqrt3_pos).ne'
  push_cast at e hκ0
  exact pow_ne_zero 3 hκ0 (by linear_combination e / 2)

/-! ### Pass 3: the per-site space, columns and coefficients -/

section PerSiteCol

variable {M V : Type} [Fintype M] [DecidableEq M] [Fintype V] [DecidableEq V] {N : ℕ}

lemma mul_locS_apply {α : Type} (X : Matrix α ((Fin N → M) × (V → Bool)) ℂ) (site : M → V) (i : Fin N)
    (g : M → M → Bool → Bool → ℂ) (z0 : α) (w : (Fin N → M) × (V → Bool)) :
    (X * locS site i g) z0 w = ∑ m : M, ∑ b : Bool,
      X z0 (Function.update w.1 i m, Function.update w.2 (site (w.1 i)) b) * g m (w.1 i) b (w.2 (site (w.1 i))) := by
  set s := site (w.1 i) with hs
  let φ : M × Bool → (Fin N → M) × (V → Bool) := fun p => (Function.update w.1 i p.1, Function.update w.2 s p.2)
  have hinj : Function.Injective φ := by
    intro p q h
    simp only [φ, Prod.mk.injEq] at h
    have h1 := congrFun h.1 i
    have h2 := congrFun h.2 s
    simp only [Function.update_self] at h1 h2
    exact Prod.ext h1 h2
  have hloc : ∀ p : M × Bool, locS site i g (φ p) w = g p.1 (w.1 i) p.2 (w.2 s) := by
    intro p
    simp only [locS, φ, ← hs]
    rw [if_pos ⟨fun j hj => Function.update_of_ne hj _ _, fun v hv => Function.update_of_ne hv _ _⟩]
    simp
  have hout : ∀ z, z ∉ Finset.univ.image φ → locS site i g z w = 0 := by
    intro z hz
    simp only [locS, ← hs]
    rw [if_neg]
    rintro ⟨h1, h2⟩
    apply hz
    refine Finset.mem_image.2 ⟨(z.1 i, z.2 s), Finset.mem_univ _, ?_⟩
    refine Prod.ext (funext fun j => ?_) (funext fun v => ?_)
    · by_cases hj : j = i
      · subst hj; simp [φ]
      · simp only [φ, Function.update_of_ne hj]; exact (h1 j hj).symm
    · by_cases hv : v = s
      · subst hv; simp [φ]
      · simp only [φ, Function.update_of_ne hv]; exact (h2 v hv).symm
  rw [Matrix.mul_apply, ← Finset.sum_subset (Finset.subset_univ (Finset.univ.image φ))
    (fun z _ hz => by rw [hout z hz, mul_zero]), Finset.sum_image (fun p _ q _ h => hinj h),
    Fintype.sum_prod_type]
  simp only [hloc]
  rfl

lemma sum_single2 {ι : Type} [Fintype ι] [DecidableEq ι] (F : ι → ι → ℂ) (a b : ι) (z : ℂ) :
    (∑ u, ∑ v, F u v * (if u = a ∧ v = b then z else 0)) = F a b * z := by
  rw [Finset.sum_eq_single a]
  · rw [Finset.sum_eq_single b]
    · simp
    · intro v _ hv; simp [hv]
    · intro h; exact absurd (Finset.mem_univ _) h
  · intro u _ hu; apply Finset.sum_eq_zero; intro v _; simp [hu]
  · intro h; exact absurd (Finset.mem_univ _) h

/-- The coefficient form of a kept per-site map. -/
def WS (U : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) (x y f g : Fin N → M) : ℂ :=
  ∑ b : V → Bool, U (x, b) (f, fun _ => false) * star (U (y, b) (g, fun _ => false))

lemma keptS_eq_WS (U : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) (x y : Fin N → M) :
    keptS U ρ x y = ∑ f, ∑ g, ρ f g * WS U x y f g := by
  have hK : ∀ p f, (U * attach0S : Matrix ((Fin N → M) × (V → Bool)) (Fin N → M) ℂ) p f =
      U p (f, fun _ => false) := by
    intro p f
    rw [Matrix.mul_apply, Finset.sum_eq_single (f, fun _ => false)]
    · simp [attach0S]
    · intro q _ hq; simp [attach0S, hq]
    · intro h; exact absurd (Finset.mem_univ _) h
  simp only [keptS, traceS, WS, Matrix.mul_apply, Matrix.conjTranspose_apply, hK]
  simp_rw [Finset.sum_mul, Finset.mul_sum]
  conv_lhs => rw [Finset.sum_comm]; arg 2; ext g'; rw [Finset.sum_comm]
  conv_rhs => rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring

lemma W_comp (W1 W2 : (Fin N → M) → (Fin N → M) → (Fin N → M) → (Fin N → M) → ℂ)
    (ρ : Matrix (Fin N → M) (Fin N → M) ℂ) (x y : Fin N → M) :
    (∑ u, ∑ v, (∑ f, ∑ g, ρ f g * W1 u v f g) * W2 x y u v) =
      ∑ f, ∑ g, ρ f g * ∑ u, ∑ v, W2 x y u v * W1 u v f g := by
  simp_rw [Finset.sum_mul, Finset.mul_sum]
  conv_lhs => arg 2; ext u; rw [Finset.sum_comm]
  conv_lhs => rw [Finset.sum_comm]
  conv_lhs => arg 2; ext f; arg 2; ext u; rw [Finset.sum_comm]
  conv_lhs => arg 2; ext f; rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ =>
    Finset.sum_congr rfl fun _ _ => by ring

/-- The block lemma in coefficient form. -/
lemma W_PEP {B : Type} [DecidableEq B] (β : M → B) (ε : Sign) (f g x y : Fin N → M)
    (W : (Fin N → M) → (Fin N → M) → ℂ)
    (hW : ∀ f' g', W f' g' ≠ 0 → (∀ i, β (x i) = β (f' i)) ∧ (∀ i, β (y i) = β (g' i)))
    (hf : Function.Injective (β ∘ f)) (hg : Function.Injective (β ∘ g)) (hx : β ∘ x = β ∘ f)
    (hy : β ∘ y = β ∘ g) :
    ∑ f', ∑ g', (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) f' g' *
      W f' g' =
      sectorProj ε f f * sectorProj ε g g * W f g := by
  simp only [PEP_apply]
  have hf' : ∀ f' : Fin N → M, (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) f' f ≠ 0 →
      (∀ i, β (x i) = β (f' i)) → f' = f := by
    intro f' h1 h2
    obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε f' f h1
    subst hπ
    have : ∀ i, π.symm i = i := by
      intro i
      apply hf
      show β (f (π.symm i)) = β (f i)
      have h3 := h2 i
      have hx' := congrFun hx i
      simp only [relabel, Function.comp_apply] at h3 hx'
      exact h3.symm.trans hx'
    funext i; simp [relabel, this]
  have hg' : ∀ g' : Fin N → M, (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g g' ≠ 0 →
      (∀ i, β (y i) = β (g' i)) → g' = g := by
    intro g' h1 h2
    obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε g g' h1
    have hπ' : g' = g ∘ π := by
      funext i; rw [hπ]; simp [relabel]
    subst hπ'
    have : ∀ i, π i = i := by
      intro i
      apply hg
      show β (g (π i)) = β (g i)
      have h3 := h2 i
      have hy' := congrFun hy i
      simp only [Function.comp_apply] at h3 hy'
      exact h3.symm.trans hy'
    funext i; simp [this]
  rw [Finset.sum_eq_single f, Finset.sum_eq_single g]
  · intro g' _ hne
    by_cases h1 : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) g g' = 0
    · simp [h1]
    by_cases h2 : W f g' = 0
    · simp [h2]
    exfalso; exact hne (hg' g' h1 (hW _ _ h2).2)
  · intro h; exact absurd (Finset.mem_univ _) h
  · intro f' _ hne
    apply Finset.sum_eq_zero
    intro g' _
    by_cases h1 : (sectorProj ε : Matrix (Fin N → M) (Fin N → M) ℂ) f' f = 0
    · simp [h1]
    by_cases h2 : W f' g' = 0
    · simp [h2]
    exfalso; exact hne (hf' f' h1 (hW _ _ h2).1)
  · intro h; exact absurd (Finset.mem_univ _) h

end PerSiteCol

lemma wS_walkOn_on (θ : ℝ) (m m' : WalkMode) (hm' : m'.1 = 0) (b b' : Bool) :
    wS (classA .walkOn) θ m m' b b' =
      if b = b' then (if m = m' then (Real.cos θ : ℂ) else 0)
      else (if m.1 = 0 then -I * (Real.sin θ : ℂ) * nAxis m.2 m'.2 else 0) := by
  obtain ⟨s, t⟩ := m
  obtain ⟨s', t'⟩ := m'
  simp only at hm'
  subst hm'
  simp only [wS, walkOn_sq]
  simp only [classA]
  by_cases hs : s = 0 <;> by_cases hb : b = b' <;> by_cases ht : t = t' <;> simp [hs, hb, ht]

lemma wS_walkOn_off (θ : ℝ) (m m' : WalkMode) (hm' : m'.1 ≠ 0) (b b' : Bool) :
    wS (classA .walkOn) θ m m' b b' = if m = m' ∧ b = b' then 1 else 0 := by
  simp only [wS, walkOn_sq]
  simp only [classA]
  simp [hm']

lemma sum_bool_split (c0 : Bool) (F : Bool → ℂ) : ∑ b : Bool, F b = F c0 + F (!c0) := by
  cases c0 <;> simp [add_comm]

lemma mul_siteReadOne_walkOn {N : ℕ} {α : Type} (X : Matrix α ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ)
    (θ : ℝ) (i : Fin N) (z0 : α) (w : (Fin N → WalkMode) × (Fin 3 → Bool)) :
    (X * siteReadOne (classA .walkOn) θ Prod.fst i) z0 w =
      if (w.1 i).1 = 0 then (Real.cos θ : ℂ) * X z0 w + ∑ t : Fin 2,
        X z0 (Function.update w.1 i (0, t), Function.update w.2 0 (!w.2 0)) * (-I * (Real.sin θ : ℂ) * nAxis t (w.1 i).2)
      else X z0 w := by
  rw [siteReadOne_locS, mul_locS_apply]
  split_ifs with h
  · simp only [wS_walkOn_on θ _ _ h, h]
    rw [Finset.sum_comm, sum_bool_split (w.2 0)]
    simp only [if_true, show ((!w.2 0) = w.2 0) ↔ False from by cases w.2 0 <;> simp, if_false, mul_ite, mul_zero]
    rw [Finset.sum_ite_eq' Finset.univ (w.1 i)]
    simp only [Finset.mem_univ, if_true, Function.update_eq_self]
    congr 1
    · ring
    · rw [Fintype.sum_prod_type, Fin.sum_univ_three]
      simp
  · simp only [wS_walkOn_off θ _ _ h, mul_ite, mul_one, mul_zero, ite_and]
    rw [Finset.sum_eq_single (w.1 i)]
    · simp [Function.update_eq_self]
    · intro m _ hm; simp [hm]
    · intro h'; exact absurd (Finset.mem_univ _) h'

/-! ### Pass 3: the per-site beat of the class `walkOn`: blocks and columns -/

lemma siteReadOne_walkOn_blk {N : ℕ} (θ : ℝ) (i : Fin N) (z w : (Fin N → WalkMode) × (Fin 3 → Bool))
    (h : siteReadOne (classA .walkOn) θ Prod.fst i z w ≠ 0) : ∀ j, blk (z.1 j) = blk (w.1 j) := by
  rw [siteReadOne_locS] at h
  unfold locS at h
  split_ifs at h with hc
  · intro j
    by_cases hj : j = i
    · subst hj
      by_cases h0 : (w.1 j).1 = 0
      · rw [wS_walkOn_on θ _ _ h0] at h
        split_ifs at h with h1 h2 h3
        · rw [h2]
        · exact absurd rfl h
        · rw [blk_site0 _ h3, blk_site0 _ h0]
        · exact absurd rfl h
      · rw [wS_walkOn_off θ _ _ h0] at h
        split_ifs at h with h1
        · rw [h1.1]
        · exact absurd rfl h
    · rw [hc.1 j hj]
  · exact absurd rfl h

lemma blkPres_mul {ι : Type} [Fintype ι] (μ : ι → Fin 3 → Fin 3) (d1 d2 : Fin 3)
    (X Y : Matrix ι ι ℂ) (hX : ∀ z w, X z w ≠ 0 → ∀ j, μ z j = μ w j - d1)
    (hY : ∀ z w, Y z w ≠ 0 → ∀ j, μ z j = μ w j - d2) :
    ∀ z w, (X * Y) z w ≠ 0 → ∀ j, μ z j = μ w j - d2 - d1 := by
  intro z w h j
  rw [Matrix.mul_apply] at h
  obtain ⟨u, _, hu⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  rw [hX z u (left_ne_zero_of_mul hu) j, hY u w (right_ne_zero_of_mul hu) j]

lemma siteFrameRead_walkOn_blk {N : ℕ} (θ : ℝ) (z w : (Fin N → WalkMode) × (Fin 3 → Bool))
    (h : siteFrameRead (classA .walkOn) θ Prod.fst z w ≠ 0) : ∀ j, blk (z.1 j) = blk (w.1 j) := by
  revert z w h
  unfold siteFrameRead
  apply List.prod_induction (fun X : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool))
    ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ => ∀ z w, X z w ≠ 0 → ∀ j, blk (z.1 j) = blk (w.1 j))
  · intro X Y hX hY z w h j
    rw [Matrix.mul_apply] at h
    obtain ⟨u, _, hu⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
    rw [hX z u (left_ne_zero_of_mul hu) j, hY u w (right_ne_zero_of_mul hu) j]
  · intro z w h j
    rw [Matrix.one_apply] at h
    split_ifs at h with hzw
    · rw [hzw]
    · exact absurd rfl h
  · intro X hX
    obtain ⟨i, _, rfl⟩ := List.mem_map.1 hX
    exact siteReadOne_walkOn_blk θ i

lemma siteFrameW_walkOn_blk {N : ℕ} (θ : ℝ) (z w : (Fin N → WalkMode) × (Fin 3 → Bool))
    (h : (siteFrameRead (classA .walkOn) θ Prod.fst * siteLift walkTravel :
      Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ) z w ≠ 0) :
    ∀ j, blk (z.1 j) = blk (w.1 j) - 1 := by
  rw [mul_siteLift_apply] at h
  intro j
  rw [siteFrameRead_walkOn_blk θ _ _ h j]
  simp only [liftIdx, Function.comp_apply, blk_travel]

lemma walkBeatS_walkOn_blk {N : ℕ} (z w : (Fin N → WalkMode) × (Fin 3 → Bool))
    (h : (walkBeatS (classA .walkOn) : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool))
      ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ) z w ≠ 0) : ∀ j, blk (z.1 j) = blk (w.1 j) := by
  intro j
  unfold walkBeatS siteBeatMat at h
  rw [Matrix.mul_apply] at h
  obtain ⟨u, _, hu⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  have h1 := left_ne_zero_of_mul hu
  rw [Matrix.mul_apply] at h1
  obtain ⟨v, _, hv⟩ := Finset.exists_ne_zero_of_sum_ne_zero h1
  rw [siteFrameW_walkOn_blk _ _ _ (left_ne_zero_of_mul hv) j,
    siteFrameW_walkOn_blk _ _ _ (right_ne_zero_of_mul hv) j,
    siteFrameW_walkOn_blk _ _ _ (right_ne_zero_of_mul hu) j, fin3_sub3]

lemma mul_RL_apply {N : ℕ} {α : Type} (X : Matrix α ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ) (θ : ℝ) (z0 : α)
    (h : Fin N → WalkMode) (b : Fin 3 → Bool) :
    (X * (siteFrameRead (classA .walkOn) θ Prod.fst * siteLift walkTravel : Matrix ((Fin N → WalkMode) ×
      (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ)) z0 (h, b) =
      (X * (siteFrameRead (classA .walkOn) θ Prod.fst : Matrix ((Fin N → WalkMode) ×
      (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ)) z0 (liftIdx walkTravel h, b) := by
  rw [← Matrix.mul_assoc, mul_siteLift_apply]

lemma siteFrameRead_1 (A : Matrix WalkMode WalkMode ℂ) (θ : ℝ) :
    (siteFrameRead A θ Prod.fst : Matrix ((Fin 1 → WalkMode) × (Fin 3 → Bool))
      ((Fin 1 → WalkMode) × (Fin 3 → Bool)) ℂ) = 1 * siteReadOne A θ Prod.fst 0 := by
  simp [siteFrameRead, List.finRange_succ]

lemma siteFrameRead_2 (A : Matrix WalkMode WalkMode ℂ) (θ : ℝ) :
    (siteFrameRead A θ Prod.fst : Matrix ((Fin 2 → WalkMode) × (Fin 3 → Bool))
      ((Fin 2 → WalkMode) × (Fin 3 → Bool)) ℂ) = 1 * siteReadOne A θ Prod.fst 0 * siteReadOne A θ Prod.fst 1 := by
  simp [siteFrameRead, List.finRange_succ]

lemma siteFrameRead_3 (A : Matrix WalkMode WalkMode ℂ) (θ : ℝ) :
    (siteFrameRead A θ Prod.fst : Matrix ((Fin 3 → WalkMode) × (Fin 3 → Bool))
      ((Fin 3 → WalkMode) × (Fin 3 → Bool)) ℂ) =
      1 * siteReadOne A θ Prod.fst 0 * siteReadOne A θ Prod.fst 1 * siteReadOne A θ Prod.fst 2 := by
  simp [siteFrameRead, List.finRange_succ, Matrix.mul_assoc]

lemma walkBeatS_one {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) :
    (walkBeatS A : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ) =
      1 * (siteFrameRead A (Real.pi / 12) Prod.fst * siteLift walkTravel) *
        (siteFrameRead A (Real.pi / 12) Prod.fst * siteLift walkTravel) *
        (siteFrameRead A (Real.pi / 12) Prod.fst * siteLift walkTravel) := by
  rw [walkBeatS, siteBeatMat, Matrix.one_mul]

local notation "MS[" n "]" => Matrix ((Fin n → WalkMode) × (Fin 3 → Bool)) ((Fin n → WalkMode) × (Fin 3 → Bool)) ℂ

lemma mul_F_apply1 {α : Type} (X : Matrix α ((Fin 1 → WalkMode) × (Fin 3 → Bool)) ℂ) (z0 : α)
    (h : Fin 1 → WalkMode) (b : Fin 3 → Bool) :
    (X * (siteFrameRead (classA .walkOn) (Real.pi / 12) Prod.fst * siteLift walkTravel : MS[1])) z0 (h, b) =
      (X * (siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 0 : MS[1])) z0 (liftIdx walkTravel h, b) := by
  rw [mul_RL_apply, siteFrameRead_1, Matrix.one_mul]

lemma mul_F_apply2 {α : Type} (X : Matrix α ((Fin 2 → WalkMode) × (Fin 3 → Bool)) ℂ) (z0 : α)
    (h : Fin 2 → WalkMode) (b : Fin 3 → Bool) :
    (X * (siteFrameRead (classA .walkOn) (Real.pi / 12) Prod.fst * siteLift walkTravel : MS[2])) z0 (h, b) =
      (X * (siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 0 : MS[2]) *
        (siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 1 : MS[2])) z0 (liftIdx walkTravel h, b) := by
  rw [mul_RL_apply, siteFrameRead_2, Matrix.one_mul, ← Matrix.mul_assoc]

lemma mul_F_apply3 {α : Type} (X : Matrix α ((Fin 3 → WalkMode) × (Fin 3 → Bool)) ℂ) (z0 : α)
    (h : Fin 3 → WalkMode) (b : Fin 3 → Bool) :
    (X * (siteFrameRead (classA .walkOn) (Real.pi / 12) Prod.fst * siteLift walkTravel : MS[3])) z0 (h, b) =
      (X * (siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 0 : MS[3]) *
        (siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 1 : MS[3]) *
        (siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 2 : MS[3])) z0 (liftIdx walkTravel h, b) := by
  rw [mul_RL_apply, siteFrameRead_3, Matrix.one_mul, ← Matrix.mul_assoc, ← Matrix.mul_assoc]

/-- One per-site frame of the walk (travel then read). -/
abbrev FS (N : ℕ) : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ :=
  siteFrameRead (classA .walkOn) (Real.pi / 12) Prod.fst * siteLift walkTravel

/-- The fresh per-site coefficient: three frames, each with its own readers. -/
def WFS (N : ℕ) (x y f g : Fin N → WalkMode) : ℂ :=
  ∑ u, ∑ v, WS (FS N) x y u v * ∑ u', ∑ v', WS (FS N) u v u' v' * WS (FS N) u' v' f g

lemma freshS_walkOn_eq {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (x y : Fin N → WalkMode) :
    freshBeatS walkTravel walkTravel walkTravel (classA .walkOn) (Real.pi / 12) Prod.fst ρ x y =
      ∑ f, ∑ g, ρ f g * WFS N x y f g := by
  unfold freshBeatS WFS
  rw [keptS_eq_WS]
  simp_rw [keptS_eq_WS]
  have h1 : ∀ u v, (∑ f, ∑ g, (∑ f', ∑ g', ρ f' g' * WS (FS N) f g f' g') * WS (FS N) u v f g) =
      ∑ f', ∑ g', ρ f' g' * ∑ f, ∑ g, WS (FS N) u v f g * WS (FS N) f g f' g' := fun u v =>
    W_comp (fun f g f' g' => WS (FS N) f g f' g') (fun u v f g => WS (FS N) u v f g) ρ u v
  simp_rw [h1]
  exact W_comp _ (fun x y u v => WS (FS N) x y u v) ρ x y

lemma WS_kept_blk {N : ℕ} (x y f g : Fin N → WalkMode) (h : WS (walkBeatS (classA .walkOn)) x y f g ≠ 0) :
    (∀ i, blk (x i) = blk (f i)) ∧ (∀ i, blk (y i) = blk (g i)) := by
  obtain ⟨b, _, hb⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  exact ⟨walkBeatS_walkOn_blk _ _ (left_ne_zero_of_mul hb),
    walkBeatS_walkOn_blk (y, b) (g, fun _ => false) (fun h0 => hb (by simp [h0]))⟩

lemma WS_frame_blk {N : ℕ} (x y f g : Fin N → WalkMode) (h : WS (FS N) x y f g ≠ 0) :
    (∀ i, blk (x i) = blk (f i) - 1) ∧ (∀ i, blk (y i) = blk (g i) - 1) := by
  obtain ⟨b, _, hb⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  exact ⟨siteFrameW_walkOn_blk _ _ _ (left_ne_zero_of_mul hb),
    siteFrameW_walkOn_blk (Real.pi / 12) (y, b) (g, fun _ => false) (fun h0 => hb (by simp [FS, h0]))⟩

lemma WFS_blk {N : ℕ} (x y f g : Fin N → WalkMode) (h : WFS N x y f g ≠ 0) :
    (∀ i, blk (x i) = blk (f i)) ∧ (∀ i, blk (y i) = blk (g i)) := by
  obtain ⟨u, _, hu⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  obtain ⟨v, _, hv⟩ := Finset.exists_ne_zero_of_sum_ne_zero hu
  obtain ⟨a1, a2⟩ := WS_frame_blk _ _ _ _ (left_ne_zero_of_mul hv)
  obtain ⟨u', _, hu'⟩ := Finset.exists_ne_zero_of_sum_ne_zero (right_ne_zero_of_mul hv)
  obtain ⟨v', _, hv'⟩ := Finset.exists_ne_zero_of_sum_ne_zero hu'
  obtain ⟨a3, a4⟩ := WS_frame_blk _ _ _ _ (left_ne_zero_of_mul hv')
  obtain ⟨a5, a6⟩ := WS_frame_blk _ _ _ _ (right_ne_zero_of_mul hv')
  exact ⟨fun i => by rw [a1, a3, a5, fin3_sub3], fun i => by rw [a2, a4, a6, fin3_sub3]⟩

lemma walkOn_site_key {N : ℕ} (ε : Sign) (f g x y : Fin N → WalkMode) (hf : Function.Injective (blk ∘ f))
    (hg : Function.Injective (blk ∘ g)) (hx : blk ∘ x = blk ∘ f) (hy : blk ∘ y = blk ∘ g)
    (hne : WS (walkBeatS (classA .walkOn)) x y f g ≠ WFS N x y f g) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkOn)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .walkOn) (Real.pi / 12) Prod.fst ρ := by
  refine ⟨sectorProj ε * Matrix.single f g 1 * sectorProj ε, PEP_idem ε f g, fun h => ?_⟩
  have e := congrFun (congrFun h x) y
  rw [keptS_eq_WS, freshS_walkOn_eq,
    W_PEP blk ε f g x y _ (fun f' g' h => WS_kept_blk x y f' g' h) hf hg hx hy,
    W_PEP blk ε f g x y _ (fun f' g' h => WFS_blk x y f' g' h) hf hg hx hy] at e
  exact hne (mul_left_cancel₀ (mul_ne_zero (diag_ne_of_inj ε f hf.of_comp) (diag_ne_of_inj ε g hg.of_comp)) e)

lemma FS_one (N : ℕ) (z w : (Fin N → WalkMode) × (Fin 3 → Bool)) : FS N z w = ((1 : MS[N]) * FS N) z w := by
  rw [Matrix.one_mul]

lemma wS_walkOn_symm (θ : ℝ) (m m' : WalkMode) (b b' : Bool) :
    wS (classA .walkOn) θ m m' b b' = wS (classA .walkOn) θ m' m b' b := by
  have hn : ∀ t t' : Fin 2, nAxis t t' = nAxis t' t := by
    intro t t'; fin_cases t <;> fin_cases t' <;> simp [nAxis]
  simp only [wS, walkOn_sq]
  simp only [classA]
  by_cases h1 : m.1 = 0 <;> by_cases h2 : m'.1 = 0 <;> by_cases h3 : m = m' <;> by_cases h4 : b = b' <;>
    simp [h1, h2, h3, h4, eq_comm, hn, and_comm]

lemma siteReadOne_walkOn_symm {N : ℕ} (θ : ℝ) (i : Fin N) (z w : (Fin N → WalkMode) × (Fin 3 → Bool)) :
    siteReadOne (classA .walkOn) θ Prod.fst i z w = siteReadOne (classA .walkOn) θ Prod.fst i w z := by
  rw [siteReadOne_locS]
  unfold locS
  by_cases hs : (z.1 i).1 = (w.1 i).1
  · have c1 : ((∀ j, j ≠ i → z.1 j = w.1 j) ∧ (∀ v, v ≠ (w.1 i).1 → z.2 v = w.2 v)) ↔
        ((∀ j, j ≠ i → w.1 j = z.1 j) ∧ (∀ v, v ≠ (z.1 i).1 → w.2 v = z.2 v)) := by
      rw [hs]
      exact ⟨fun ⟨a, b⟩ => ⟨fun j hj => (a j hj).symm, fun v hv => (b v hv).symm⟩,
        fun ⟨a, b⟩ => ⟨fun j hj => (a j hj).symm, fun v hv => (b v hv).symm⟩⟩
    simp only [c1, hs]
    split_ifs
    · exact wS_walkOn_symm θ _ _ _ _
    · rfl
  · have h0 : ∀ (m m' : WalkMode) (b b' : Bool), m.1 ≠ m'.1 → wS (classA .walkOn) θ m m' b b' = 0 := by
      intro m m' b b' hm
      simp only [wS, walkOn_sq]
      simp only [classA]
      have : m ≠ m' := fun e => hm (by rw [e])
      by_cases h1 : m.1 = 0 <;> by_cases h2 : m'.1 = 0 <;> simp [h1, h2, this] <;> simp_all
    rw [h0 _ _ _ _ hs, h0 _ _ _ _ (Ne.symm hs)]
    simp

lemma siteReadOne_mul_walkOn {N : ℕ} {α : Type} (X : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) α ℂ)
    (θ : ℝ) (i : Fin N) (z : (Fin N → WalkMode) × (Fin 3 → Bool)) (w0 : α) :
    (siteReadOne (classA .walkOn) θ Prod.fst i * X) z w0 =
      if (z.1 i).1 = 0 then (Real.cos θ : ℂ) * X z w0 + ∑ t : Fin 2,
        X (Function.update z.1 i (0, t), Function.update z.2 0 (!z.2 0)) w0 * (-I * (Real.sin θ : ℂ) * nAxis t (z.1 i).2)
      else X z w0 := by
  have h := mul_siteReadOne_walkOn (Xᵀ) θ i w0 z
  rw [Matrix.mul_apply] at h ⊢
  simp only [Matrix.transpose_apply] at h
  rw [show (∑ j, siteReadOne (classA .walkOn) θ Prod.fst i z j * X j w0) =
    ∑ j, X j w0 * siteReadOne (classA .walkOn) θ Prod.fst i j z from
    Finset.sum_congr rfl (fun j _ => by rw [siteReadOne_walkOn_symm, mul_comm]), h]

lemma FS_mul_1 {α : Type} (X : Matrix ((Fin 1 → WalkMode) × (Fin 3 → Bool)) α ℂ) (z) (w0 : α) :
    (FS 1 * X) z w0 = ((siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 0 : MS[1]) *
      ((siteLift walkTravel : MS[1]) * X)) z w0 := by
  rw [FS, siteFrameRead_1, Matrix.one_mul, Matrix.mul_assoc]

lemma FS_mul_2 {α : Type} (X : Matrix ((Fin 2 → WalkMode) × (Fin 3 → Bool)) α ℂ) (z) (w0 : α) :
    (FS 2 * X) z w0 = ((siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 0 : MS[2]) *
      ((siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 1 : MS[2]) * ((siteLift walkTravel : MS[2]) * X))) z w0 := by
  rw [FS, siteFrameRead_2, Matrix.one_mul, Matrix.mul_assoc, Matrix.mul_assoc]

lemma FS_mul_3 {α : Type} (X : Matrix ((Fin 3 → WalkMode) × (Fin 3 → Bool)) α ℂ) (z) (w0 : α) :
    (FS 3 * X) z w0 = ((siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 0 : MS[3]) *
      ((siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 1 : MS[3]) *
        ((siteReadOne (classA .walkOn) (Real.pi / 12) Prod.fst 2 : MS[3]) * ((siteLift walkTravel : MS[3]) * X)))) z w0 := by
  rw [FS, siteFrameRead_3, Matrix.one_mul, Matrix.mul_assoc, Matrix.mul_assoc, Matrix.mul_assoc]

lemma FS_mul_one (N : ℕ) (z w : (Fin N → WalkMode) × (Fin 3 → Bool)) : FS N z w = (FS N * (1 : MS[N])) z w := by
  rw [Matrix.mul_one]

/-- The innermost stage of the fresh coefficient, kept folded until its rows are closed terms. -/
def WSo (N : ℕ) (u v f g : Fin N → WalkMode) : ℂ := WS (FS N) u v f g

/-- The second stage of the fresh coefficient. -/
def G1 (N : ℕ) (u v f g : Fin N → WalkMode) : ℂ := ∑ u', ∑ v', WS (FS N) u v u' v' * WSo N u' v' f g

lemma WFS_G1 (N : ℕ) (x y f g : Fin N → WalkMode) : WFS N x y f g = ∑ u, ∑ v, WS (FS N) x y u v * G1 N u v f g :=
  rfl

lemma wts00 : walkTravel.symm ((0 : Fin 3), (0 : Fin 2)) = (2, 0) := rfl
lemma wts10 : walkTravel.symm ((1 : Fin 3), (0 : Fin 2)) = (0, 0) := rfl
lemma wts20 : walkTravel.symm ((2 : Fin 3), (0 : Fin 2)) = (1, 0) := rfl
lemma wts01 : walkTravel.symm ((0 : Fin 3), (1 : Fin 2)) = (1, 1) := rfl
lemma wts11 : walkTravel.symm ((1 : Fin 3), (1 : Fin 2)) = (2, 1) := rfl
lemma wts21 : walkTravel.symm ((2 : Fin 3), (1 : Fin 2)) = (0, 1) := rfl


section VecNorm
variable {α β : Type}
lemma liftIdx_vec1 (e : α ≃ α) (a : α) : liftIdx e ![a] = ![e a] := by
  funext i; fin_cases i; rfl
lemma liftIdx_vec2 (e : α ≃ α) (a b : α) : liftIdx e ![a, b] = ![e a, e b] := by
  funext i; fin_cases i <;> rfl
lemma liftIdx_vec3 (e : α ≃ α) (a b c : α) : liftIdx e ![a, b, c] = ![e a, e b, e c] := by
  funext i; fin_cases i <;> rfl
lemma update_vec1_0 (a v : α) : Function.update ![a] 0 v = ![v] := by
  funext i; fin_cases i; rfl
lemma update_vec2_0 (a b v : α) : Function.update ![a, b] 0 v = ![v, b] := by
  funext i; fin_cases i <;> rfl
lemma update_vec2_1 (a b v : α) : Function.update ![a, b] 1 v = ![a, v] := by
  funext i; fin_cases i <;> rfl
lemma update_vec3_0 (a b c v : α) : Function.update ![a, b, c] 0 v = ![v, b, c] := by
  funext i; fin_cases i <;> rfl
lemma update_vec3_1 (a b c v : α) : Function.update ![a, b, c] 1 v = ![a, v, c] := by
  funext i; fin_cases i <;> rfl
lemma update_vec3_2 (a b c v : α) : Function.update ![a, b, c] 2 v = ![a, b, v] := by
  funext i; fin_cases i <;> rfl
lemma vec3_0 (a b c : α) : ![a, b, c] 0 = a := rfl
lemma vec3_1 (a b c : α) : ![a, b, c] 1 = b := rfl
lemma vec3_2 (a b c : α) : ![a, b, c] 2 = c := rfl
lemma vec2_0 (a b : α) : ![a, b] 0 = a := rfl
lemma vec2_1 (a b : α) : ![a, b] 1 = b := rfl
lemma vec1_0 (a : α) : ![a] 0 = a := rfl
lemma const_false3 : (fun _ : Fin 3 => false) = ![false, false, false] := by
  funext i; fin_cases i <;> rfl
end VecNorm

/-- One stage: expand an outer `WS (FS N)` with closed rows by rows, decide, and collapse the sums. -/
macro "ws_stage" : tactic => `(tactic| (
  unfold WS
  simp only [sum_bool3, Fintype.sum_bool]
  simp only [FS_mul_one]
  simp (config := {decide := true, maxSteps := 4000000}) only [FS_mul_1, FS_mul_2, FS_mul_3,
    siteReadOne_mul_walkOn, siteLift_mul_apply, Matrix.one_apply, Fin.sum_univ_two, if_true, if_false,
    ↓reduceIte, mul_zero, zero_mul, add_zero, zero_add, Prod.mk.injEq, and_true, and_false, true_and, false_and,
    const_false3, liftIdx_vec1, liftIdx_vec2, liftIdx_vec3, update_vec1_0, update_vec2_0, update_vec2_1, update_vec3_0, update_vec3_1, update_vec3_2, vec3_0, vec3_1, vec3_2, vec2_0, vec2_1, vec1_0, wts00, wts10, wts20, wts01, wts11, wts21, Bool.not_true, Bool.not_false]
  try simp only [mul_one, one_mul, star_one]
  simp only [star_add, star_ite0, star_one, star_zero, add_mul, mul_add, mul_ite, ite_mul, mul_one, one_mul,
    mul_zero, zero_mul, add_zero, zero_add, Finset.sum_add_distrib, Finset.sum_ite_irrel, Finset.sum_const_zero,
    Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, if_true]))

lemma WFS1_v : WFS 1 ![(1, 1)] ![(2, 1)] ![(2, 0)] ![(1, 0)] = 0 := by
  rw [WFS_G1]
  ws_stage
  unfold G1
  ws_stage
  unfold WSo
  ws_stage
  done

lemma walkBeatS_rows (N : ℕ) : (walkBeatS (classA .walkOn) : MS[N]) = FS N * (FS N * (FS N * (1 : MS[N]))) := by
  rw [walkBeatS, siteBeatMat, Matrix.mul_one, Matrix.mul_assoc]

macro "wk_expand" : tactic => `(tactic| (
  unfold WS
  simp only [sum_bool3, Fintype.sum_bool, walkBeatS_rows]
  simp (config := {decide := true, maxSteps := 4000000}) only [FS_mul_1, FS_mul_2, FS_mul_3,
    siteReadOne_mul_walkOn, siteLift_mul_apply, Matrix.one_apply, Fin.sum_univ_two, if_true, if_false,
    ↓reduceIte, mul_zero, zero_mul, add_zero, zero_add, star_zero, Prod.mk.injEq,
    and_true, and_false, true_and, false_and, const_false3, liftIdx_vec1, liftIdx_vec2, liftIdx_vec3, update_vec1_0, update_vec2_0, update_vec2_1, update_vec3_0, update_vec3_1, update_vec3_2, vec3_0, vec3_1, vec3_2, vec2_0, vec2_1, vec1_0, wts00, wts10, wts20, wts01, wts11, wts21, Bool.not_true, Bool.not_false]
  try simp only [mul_one, one_mul, star_one]))

macro "eval_modes" : tactic => `(tactic| (
  try simp only [liftIdx, Function.comp_apply, Function.update_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons, wts00, wts10, wts20, wts01, wts11, wts21,
    Fin.isValue]
  try simp (config := {decide := true}) only [if_true, if_false, ↓reduceIte, wts00, wts10, wts20, wts01, wts11,
    wts21, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
  try simp only [nAxis, Matrix.of_apply, Matrix.cons_val', Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.head_cons, Matrix.empty_val', Matrix.cons_val_fin_one, star_mul', star_neg, Complex.star_def,
    Complex.conj_I, Complex.conj_ofReal]))

lemma I_pow3 : I ^ 3 = -I := by rw [pow_three, ← mul_assoc, I_mul_I]; ring
lemma I_pow4 : I ^ 4 = 1 := by rw [show (4 : ℕ) = 2 * 2 by rfl, pow_mul, I_sq]; norm_num
lemma I_pow6 : I ^ 6 = -1 := by rw [show (6 : ℕ) = 2 * 3 by rfl, pow_mul, I_sq]; norm_num
lemma I_pow8 : I ^ 8 = 1 := by rw [show (8 : ℕ) = 2 * 4 by rfl, pow_mul, I_sq]; norm_num
lemma sqrt23_C4 : ((Real.sqrt (2 / 3) : ℝ) : ℂ) ^ 4 = 4 / 9 := by
  rw [show (4 : ℕ) = 2 * 2 by rfl, pow_mul, sqrt23_C]; norm_num
lemma inv_sqrt3_C4 : ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 4 = 1 / 9 := by
  rw [show (4 : ℕ) = 2 * 2 by rfl, pow_mul, inv_sqrt3_C]; norm_num

lemma inv_sqrt3_Cc : ((Real.sqrt 3)⁻¹ : ℂ) ^ 2 = 1 / 3 := by
  rw [inv_pow, ← ofReal_pow, sqrt3_sq]; norm_num
lemma inv_sqrt3_Cr : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) ^ 2 = 1 / 3 := by
  rw [← ofReal_pow, inv_pow, sqrt3_sq]; norm_num
lemma inv_sqrt3_C4r : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) ^ 4 = 1 / 9 := by
  rw [show (4 : ℕ) = 2 * 2 by rfl, pow_mul, inv_sqrt3_Cr]; norm_num

macro "close_val" : tactic => `(tactic| (
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  ring_nf))

/-- The per-site kept and fresh coefficients at the witnesses (class `walkOn`). -/
lemma K1_val : WS (walkBeatS (N := 1) (classA .walkOn)) ![(1, 1)] ![(2, 1)] ![(2, 0)] ![(1, 0)] =
    (Real.sin (Real.pi / 12) : ℂ) ^ 2 * (2 / 3) := by
  wk_expand
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

lemma F1_val : WFS 1 ![(1, 1)] ![(2, 1)] ![(2, 0)] ![(1, 0)] = 0 := WFS1_v

set_option maxHeartbeats 4000000 in
lemma K2_val : WS (walkBeatS (N := 2) (classA .walkOn)) ![(1, 1), (1, 0)] ![(2, 0), (2, 1)] ![(2, 0), (1, 0)]
    ![(2, 0), (1, 0)] = (Real.sin (Real.pi / 12) : ℂ) ^ 2 * (2 / 3) *
      ((Real.cos (Real.pi / 12) : ℂ) ^ 2 + (Real.sin (Real.pi / 12) : ℂ) ^ 2 / 3) := by
  wk_expand
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

set_option backward.isDefEq.respectTransparency false in
set_option maxHeartbeats 4000000 in
lemma F2_val : WFS 2 ![(1, 1), (1, 0)] ![(2, 0), (2, 1)] ![(2, 0), (1, 0)] ![(2, 0), (1, 0)] =
    (Real.sin (Real.pi / 12) : ℂ) ^ 4 * (2 / 9) := by
  rw [WFS_G1]
  ws_stage
  unfold G1
  ws_stage
  unfold WSo
  ws_stage
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

set_option maxHeartbeats 4000000 in
lemma K3_val : WS (walkBeatS (N := 3) (classA .walkOn)) ![(1, 1), (1, 0), (0, 0)] ![(2, 0), (2, 1), (0, 0)]
    ![(2, 0), (1, 0), (0, 0)] ![(2, 0), (1, 0), (0, 0)] = (Real.sin (Real.pi / 12) : ℂ) ^ 2 * (2 / 3) *
      ((Real.cos (Real.pi / 12) : ℂ) ^ 2 + (Real.sin (Real.pi / 12) : ℂ) ^ 2 / 3) ^ 2 := by
  wk_expand
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

set_option backward.isDefEq.respectTransparency false in
set_option maxHeartbeats 4000000 in
lemma F3_val : WFS 3 ![(1, 1), (1, 0), (0, 0)] ![(2, 0), (2, 1), (0, 0)] ![(2, 0), (1, 0), (0, 0)]
    ![(2, 0), (1, 0), (0, 0)] = (Real.sin (Real.pi / 12) : ℂ) ^ 4 * (2 / 9) *
      ((Real.cos (Real.pi / 12) : ℂ) ^ 2 + (Real.sin (Real.pi / 12) : ℂ) ^ 2 / 3) := by
  rw [WFS_G1]
  ws_stage
  unfold G1
  ws_stage
  unfold WSo
  ws_stage
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

lemma c2s2_ne : (Real.sin (Real.pi / 12) : ℂ) ^ 2 * (2 / 3) * (Real.cos (Real.pi / 12) : ℂ) ^ 2 ≠ 0 := by
  have hs : (Real.sin (Real.pi / 12) : ℂ) ≠ 0 := by exact_mod_cast sin_pi12_pos.ne'
  have hc : (Real.cos (Real.pi / 12) : ℂ) ≠ 0 := by exact_mod_cast cos_pi12_pos.ne'
  exact mul_ne_zero (mul_ne_zero (pow_ne_zero 2 hs) (by norm_num)) (pow_ne_zero 2 hc)

lemma cs3_ne : (Real.cos (Real.pi / 12) : ℂ) ^ 2 + (Real.sin (Real.pi / 12) : ℂ) ^ 2 / 3 ≠ 0 := by
  have : (0 : ℝ) < Real.cos (Real.pi / 12) ^ 2 + Real.sin (Real.pi / 12) ^ 2 / 3 := by
    have := cos_pi12_pos; positivity
  exact_mod_cast this.ne'

/-- **`site_kept_not_divisible_walk` at the class `walkOn`** (N = 1, 2, 3, both signs). -/
theorem site_kept_not_divisible_walk_walkOn {N : ℕ} (ε : Sign) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkOn)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .walkOn) (Real.pi / 12) Prod.fst ρ := by
  obtain ⟨h1, h3⟩ := hN
  interval_cases N
  · refine walkOn_site_key ε ![(2, 0)] ![(1, 0)] ![(1, 1)] ![(2, 1)] (by decide) (by decide) (by decide)
      (by decide) ?_
    rw [K1_val, F1_val]
    have hs : (Real.sin (Real.pi / 12) : ℂ) ≠ 0 := by exact_mod_cast sin_pi12_pos.ne'
    exact mul_ne_zero (pow_ne_zero 2 hs) (by norm_num)
  · refine walkOn_site_key ε ![(2, 0), (1, 0)] ![(2, 0), (1, 0)] ![(1, 1), (1, 0)] ![(2, 0), (2, 1)]
      (by decide) (by decide) (by decide) (by decide) ?_
    rw [K2_val, F2_val]
    intro h
    exact c2s2_ne (by linear_combination h)
  · refine walkOn_site_key ε ![(2, 0), (1, 0), (0, 0)] ![(2, 0), (1, 0), (0, 0)] ![(1, 1), (1, 0), (0, 0)]
      ![(2, 0), (2, 1), (0, 0)] (by decide) (by decide) (by decide) (by decide) ?_
    rw [K3_val, F3_val]
    intro h
    exact mul_ne_zero c2s2_ne cs3_ne (by linear_combination h)

/-! The per-site lone walker carried to each occupant, class `walkOn`. -/

lemma fun_eq_vec1 {α : Type} (a : α) : (fun _ : Fin 1 => a) = ![a] := by
  funext i; fin_cases i; rfl

/-- The coefficient of the lone walker's kept per-site beat. -/
def CL (x y m m' : WalkMode) : ℂ :=
  ∑ b3 : Fin 3 → Bool, loneKS (classA .walkOn) (x, b3) m * star (loneKS (classA .walkOn) (y, b3) m')

lemma loneKS_eq (x : WalkMode) (b3 : Fin 3 → Bool) (m : WalkMode) :
    loneKS (classA .walkOn) (x, b3) m = walkBeatS (N := 1) (classA .walkOn) (![x], b3) (![m], fun _ => false) := by
  unfold loneKS
  rw [Matrix.mul_apply, Finset.sum_eq_single ((fun _ => m), fun _ => false)]
  · simp [attach0S, fun_eq_vec1]
  · intro q _ hq; simp [attach0S, hq]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma CL_eq (x y m m' : WalkMode) : CL x y m m' = WS (walkBeatS (N := 1) (classA .walkOn)) ![x] ![y] ![m] ![m'] := by
  simp only [CL, WS, loneKS_eq]

lemma loneCarriedS_eq_SP {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    loneCarriedS (classA .walkOn) ρ = SP CL ρ := by
  funext x y
  have key : ∀ f' g' : Fin N → WalkMode, ∑ b : Fin N → Fin 3 → Bool,
      (∏ i, loneKS (classA .walkOn) (x i, b i) (f' i)) * star (∏ i, loneKS (classA .walkOn) (y i, b i) (g' i)) =
      ∏ i, CL (x i) (y i) (f' i) (g' i) := by
    intro f' g'
    unfold CL
    rw [← sum_prod_pi (fun i (b3 : Fin 3 → Bool) => loneKS (classA .walkOn) (x i, b3) (f' i) *
      star (loneKS (classA .walkOn) (y i, b3) (g' i)))]
    refine Finset.sum_congr rfl (fun b _ => ?_)
    rw [star_prod_C, ← Finset.prod_mul_distrib]
  simp only [loneCarriedS, SP]
  simp_rw [← key, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun f' _ => ?_
  rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun g' _ => Finset.sum_congr rfl fun b _ => by ring

lemma CL_blk (x y m m' : WalkMode) (h : CL x y m m' ≠ 0) : blk x = blk m ∧ blk y = blk m' := by
  rw [CL_eq] at h
  obtain ⟨b, _, hb⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  exact ⟨walkBeatS_walkOn_blk _ _ (left_ne_zero_of_mul hb) 0,
    walkBeatS_walkOn_blk (![y], b) (![m'], fun _ => false) (fun h0 => hb (by simp [h0])) 0⟩

lemma CL_v1 : CL (1, 1) (2, 0) (2, 0) (2, 0) = (Real.sin (Real.pi / 12) : ℂ) ^ 2 *
    ((Real.sqrt (2 / 3) : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) := by
  rw [CL_eq]
  wk_expand
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

lemma CL_v2 : CL (1, 0) (2, 1) (1, 0) (1, 0) = (Real.sin (Real.pi / 12) : ℂ) ^ 2 *
    ((Real.sqrt (2 / 3) : ℝ) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) := by
  rw [CL_eq]
  wk_expand
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

lemma CL_v3 : CL (0, 0) (0, 0) (0, 0) (0, 0) =
    (Real.cos (Real.pi / 12) : ℂ) ^ 2 + (Real.sin (Real.pi / 12) : ℂ) ^ 2 / 3 := by
  rw [CL_eq]
  wk_expand
  eval_modes
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I,
    Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg]
  try ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow6, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4, inv_sqrt3_C4,
    inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r]
  try ring_nf

lemma walkOn_lone_key {N : ℕ} (ε : Sign) (f g x y : Fin N → WalkMode) (hf : Function.Injective (blk ∘ f))
    (hg : Function.Injective (blk ∘ g)) (hx : blk ∘ x = blk ∘ f) (hy : blk ∘ y = blk ∘ g)
    (hne : WS (walkBeatS (classA .walkOn)) x y f g ≠ ∏ i, CL (x i) (y i) (f i) (g i)) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkOn)) ρ ≠ loneCarriedS (classA .walkOn) ρ := by
  refine ⟨sectorProj ε * Matrix.single f g 1 * sectorProj ε, PEP_idem ε f g, fun h => ?_⟩
  have e := congrFun (congrFun h x) y
  rw [keptS_eq_WS, loneCarriedS_eq_SP,
    W_PEP blk ε f g x y _ (fun f' g' h => WS_kept_blk x y f' g' h) hf hg hx hy,
    SP_PEP CL blk CL_blk ε f g x y hf hg hx hy] at e
  exact hne (mul_left_cancel₀ (mul_ne_zero (diag_ne_of_inj ε f hf.of_comp) (diag_ne_of_inj ε g hg.of_comp)) e)

/-- **`site_walk_not_lone` at the class `walkOn`** (N = 2, 3, both signs). Two occupants read in different frames
    by the one site reader: the shared reader keeps the coherence of one occupant's flip against the other's
    no-flip (the reader parity agrees), the private readers do not. -/
theorem site_walk_not_lone_walkOn {N : ℕ} (ε : Sign) (hN : 2 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkOn)) ρ ≠ loneCarriedS (classA .walkOn) ρ := by
  obtain ⟨h1, h3⟩ := hN
  interval_cases N
  · refine walkOn_lone_key ε ![(2, 0), (1, 0)] ![(2, 0), (1, 0)] ![(1, 1), (1, 0)] ![(2, 0), (2, 1)]
      (by decide) (by decide) (by decide) (by decide) ?_
    rw [K2_val, Fin.prod_univ_two]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, CL_v1, CL_v2]
    intro h
    exact c2s2_ne (by linear_combination h + (Real.sin (Real.pi / 12) : ℂ) ^ 4 *
      ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 2 * sqrt23_C + (2 / 3) * (Real.sin (Real.pi / 12) : ℂ) ^ 4 * inv_sqrt3_C)
  · refine walkOn_lone_key ε ![(2, 0), (1, 0), (0, 0)] ![(2, 0), (1, 0), (0, 0)] ![(1, 1), (1, 0), (0, 0)]
      ![(2, 0), (2, 1), (0, 0)] (by decide) (by decide) (by decide) (by decide) ?_
    rw [K3_val, Fin.prod_univ_three]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
      Matrix.tail_cons, CL_v1, CL_v2, CL_v3]
    intro h
    exact mul_ne_zero c2s2_ne cs3_ne (by linear_combination h + (Real.sin (Real.pi / 12) : ℂ) ^ 4 *
      ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 2 * ((Real.cos (Real.pi / 12) : ℂ) ^ 2 + (Real.sin (Real.pi / 12) : ℂ) ^ 2 / 3) *
      sqrt23_C + (2 / 3) * (Real.sin (Real.pi / 12) : ℂ) ^ 4 *
      ((Real.cos (Real.pi / 12) : ℂ) ^ 2 + (Real.sin (Real.pi / 12) : ℂ) ^ 2 / 3) * inv_sqrt3_C)

/-! ### JOINT per site, class `walkOn` -/

def RS {N : ℕ} (U : MS[N]) (b b' : Fin 3 → Bool) (f g : Fin N → WalkMode) : ℂ :=
  ∑ x, U (x, b) (f, fun _ => false) * star (U (x, b') (g, fun _ => false))

lemma readersS_eq {N : ℕ} (U : MS[N]) (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (b b' : Fin 3 → Bool) :
    readersS (keptStateS U ρ) b b' = ∑ f', ∑ g', ρ f' g' * RS U b b' f' g' := by
  have hK : ∀ p f, (U * attach0S : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) (Fin N → WalkMode) ℂ) p f =
      U p (f, fun _ => false) := by
    intro p f
    rw [Matrix.mul_apply, Finset.sum_eq_single (f, fun _ => false)]
    · simp [attach0S]
    · intro q _ hq; simp [attach0S, hq]
    · intro h; exact absurd (Finset.mem_univ _) h
  simp only [readersS, keptStateS, RS, Matrix.mul_apply, Matrix.conjTranspose_apply, hK]
  simp_rw [Finset.sum_mul, Finset.mul_sum]
  conv_lhs => rw [Finset.sum_comm]; arg 2; ext g'; rw [Finset.sum_comm]
  conv_rhs => rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring

lemma relabelS_walkBeatS {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) (π : Equiv.Perm (Fin N)) :
    (relabelS π : MS[N]) * walkBeatS A = walkBeatS A * relabelS π := by
  show relabelS π * siteBeatMat walkTravel walkTravel walkTravel A (Real.pi / 12) Prod.fst =
    siteBeatMat walkTravel walkTravel walkTravel A (Real.pi / 12) Prod.fst * relabelS π
  simp only [siteBeatMat, ← Matrix.mul_assoc]
  simp only [Matrix.mul_assoc]
  rw [← Matrix.mul_assoc (relabelS π), relabelS_siteFrameRead, Matrix.mul_assoc, ← Matrix.mul_assoc (relabelS π),
    relabelS_siteLift, Matrix.mul_assoc, ← Matrix.mul_assoc (relabelS π), relabelS_siteFrameRead, Matrix.mul_assoc,
    ← Matrix.mul_assoc (relabelS π), relabelS_siteLift, Matrix.mul_assoc, ← Matrix.mul_assoc (relabelS π),
    relabelS_siteFrameRead, Matrix.mul_assoc, relabelS_siteLift]

lemma walkBeatS_relabel {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) (π : Equiv.Perm (Fin N))
    (x : (Fin N → WalkMode) × (Fin 3 → Bool)) (f : Fin N → WalkMode) (b0 : Fin 3 → Bool) :
    (walkBeatS A : MS[N]) x (relabel π f, b0) = (walkBeatS A : MS[N]) (x.1 ∘ π, x.2) (f, b0) := by
  have := congrFun (congrFun (relabelS_walkBeatS A π) x) (f, b0)
  rw [relabelS_mul_apply, mul_relabelS_apply] at this
  exact this.symm

lemma RS_relabel (b b' : Fin 3 → Bool) (π : Equiv.Perm (Fin 3)) (f : Fin 3 → WalkMode) :
    RS (walkBeatS (classA .walkOn)) b b' (relabel π f) (relabel π f) = RS (walkBeatS (classA .walkOn)) b b' f f := by
  unfold RS
  simp only [walkBeatS_relabel]
  exact Equiv.sum_comp (Equiv.arrowCongr π (Equiv.refl WalkMode)).symm
    (fun x => (walkBeatS (classA .walkOn) : MS[3]) (x, b) (f, fun _ => false) *
      star ((walkBeatS (classA .walkOn) : MS[3]) (x, b') (f, fun _ => false))) |>.trans rfl |> fun h => by
    convert h using 2 <;> rfl

lemma RS_blk (b b' : Fin 3 → Bool) (f g : Fin 3 → WalkMode) (h : RS (walkBeatS (classA .walkOn)) b b' f g ≠ 0) :
    ∀ i, blk (f i) = blk (g i) := by
  obtain ⟨x, _, hx⟩ := Finset.exists_ne_zero_of_sum_ne_zero h
  intro i
  rw [← walkBeatS_walkOn_blk _ _ (left_ne_zero_of_mul hx) i,
    walkBeatS_walkOn_blk (x, b') (g, fun _ => false) (fun h0 => hx (by simp [h0])) i]

lemma readers_PEP_gen (ε : Sign) (R : (Fin 3 → WalkMode) → (Fin 3 → WalkMode) → ℂ)
    (hR : ∀ f g, R f g ≠ 0 → ∀ i, blk (f i) = blk (g i))
    (hinv : ∀ (π : Equiv.Perm (Fin 3)) f, R (relabel π f) (relabel π f) = R f f) (β : Fin 3 → Bool) :
    ∑ f', ∑ g', (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) *
      sectorProj ε (wb β) g' * R f' g' = (6 : ℂ)⁻¹ * R (wb β) (wb β) := by
  have hsingle : ∀ f', ∑ g', (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) *
      sectorProj ε (wb β) g' * R f' g' =
      (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) * sectorProj ε (wb β) f' * R f' f' := by
    intro f'
    rw [Finset.sum_eq_single f']
    · intro g' _ hne
      by_cases h1 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) f' (wb β) = 0
      · simp [h1]
      by_cases h2 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) (wb β) g' = 0
      · simp [h2]
      by_cases h3 : R f' g' = 0
      · simp [h3]
      exfalso; apply hne
      obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε _ _ h1
      obtain ⟨σ, hσ⟩ := sectorProj_ne_zero_rel ε _ _ h2
      have hg' : g' = wb β ∘ σ := by rw [hσ]; funext i; simp [relabel]
      funext i
      have hb := hR _ _ h3 i
      rw [hπ, hg'] at hb ⊢
      simp only [relabel, Function.comp_apply, blk_wb] at hb ⊢
      rw [hb]
    · intro h; exact absurd (Finset.mem_univ _) h
  simp_rw [hsingle]
  exact diag_inv_sum ε (wb β) (wb_injective β) (fun f => R f f) hinv

lemma readersS_rhoPar (ε : Sign) (par : Bool) (b b' : Fin 3 → Bool) :
    readersS (keptStateS (walkBeatS (classA .walkOn)) (rhoPar ε par)) b b' = ((3 / 2 : ℝ) : ℂ) *
      ∑ β : Fin 3 → Bool, (if parB β = par then (6 : ℂ)⁻¹ *
        RS (walkBeatS (classA .walkOn)) b b' (wb β) (wb β) else 0) := by
  rw [readersS_eq]
  simp only [rhoPar_apply, Finset.sum_mul, Finset.mul_sum]
  rw [Finset.sum_comm]
  conv_lhs => arg 2; ext g'; rw [Finset.sum_comm]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl (fun β _ => ?_)
  split_ifs
  · rw [← readers_PEP_gen ε (RS (walkBeatS (classA .walkOn)) b b') (RS_blk b b') (RS_relabel b b') β]
    simp only [Finset.mul_sum]
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring
  · simp

lemma wb_vec (a b c : Bool) : wb ![a, b, c] =
    ![if a then (0, 1) else (0, 0), if b then (1, 1) else (2, 0), if c then (2, 1) else (1, 0)] := by
  funext i; fin_cases i <;> simp [wb] <;> rfl

macro "rs_expand" : tactic => `(tactic| (
  unfold RS
  simp only [walkBeatS_one]
  simp (config := {decide := true, maxSteps := 4000000}) only [mul_F_apply3, mul_siteReadOne_walkOn,
    Matrix.one_apply, Fin.sum_univ_two, if_true, if_false, ↓reduceIte, mul_zero, zero_mul, add_zero, zero_add,
    star_zero, Prod.mk.injEq, and_true, and_false, true_and, false_and, const_false3, liftIdx_vec3,
    update_vec3_0, update_vec3_1, update_vec3_2, vec3_0, vec3_1, vec3_2, wt00, wt10, wt20, wt01, wt11, wt21,
    Bool.not_true, Bool.not_false]
  try simp only [mul_one, one_mul, star_one]
  simp only [star_add, star_ite0, star_one, star_zero, add_mul, mul_add, mul_ite, ite_mul, mul_one, one_mul,
    mul_zero, zero_mul, add_zero, zero_add, Finset.sum_add_distrib, Finset.sum_ite_irrel, Finset.sum_const_zero,
    Finset.sum_ite_eq, Finset.sum_ite_eq', Finset.mem_univ, if_true]))

lemma I_pow5 : I ^ 5 = I := by rw [show (5 : ℕ) = 4 + 1 by rfl, pow_succ, I_pow4, one_mul]
lemma I_pow7 : I ^ 7 = -I := by rw [show (7 : ℕ) = 6 + 1 by rfl, pow_succ, I_pow6]; ring
lemma inv_sqrt3_cube : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) ^ 3 = (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (1 / 3) := by
  rw [pow_succ, inv_sqrt3_Cr]; ring
lemma inv_sqrt3_fifth : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) ^ 5 = (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) * (1 / 9) := by
  rw [pow_succ, inv_sqrt3_C4r]; ring

macro "close_val2" : tactic => `(tactic| (
  try simp only [Matrix.vecHead, Matrix.vecTail]
  try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul,
    _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg, Complex.ofReal_neg]
  ring_nf
  try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg, Complex.ofReal_neg]
  ring_nf
  try simp only [I_sq, I_pow3, I_pow4, I_pow5, I_pow6, I_pow7, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4,
    inv_sqrt3_C4, inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r, inv_sqrt3_cube, inv_sqrt3_fifth]
  ring_nf))

/-- The sign of a spin bit. -/
def sgB (b : Bool) : ℂ := if b then -1 else 1

set_option backward.isDefEq.respectTransparency false in
set_option maxHeartbeats 16000000 in
/-- The per-site record of the class `walkOn` for one occupant in each block (bits `a b c`), at the readers'
    entry `(false, false, false) ↦ (true, false, false)`. -/
lemma RS_wb (a b c : Bool) : RS (walkBeatS (classA .walkOn)) ![false, false, false] ![true, false, false]
    (wb ![a, b, c]) (wb ![a, b, c]) = I * (((Real.cos (Real.pi / 12) : ℂ) ^ 2 - (Real.sin (Real.pi / 12) : ℂ) ^ 2) ^ 2 *
      (Real.cos (Real.pi / 12) : ℂ) * (Real.sin (Real.pi / 12) : ℂ) * ((1 / Real.sqrt 3 : ℝ) : ℂ) *
        (sgB a + sgB b + sgB c) - 4 * (Real.cos (Real.pi / 12) : ℂ) ^ 3 * (Real.sin (Real.pi / 12) : ℂ) ^ 3 *
        ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 3 * (sgB a * sgB b * sgB c)) := by
  cases a <;> cases b <;> cases c <;>
  · simp only [wb_vec, if_false, if_true, Bool.false_eq_true, ↓reduceIte, sgB]
    rs_expand
    eval_modes
    try simp only [Matrix.vecHead, Matrix.vecTail]
    try simp only [star_add, star_mul', star_neg, Complex.star_def, _root_.map_add, _root_.map_mul,
      _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg, Complex.ofReal_neg]
    try ring_nf
    try simp only [_root_.map_add, _root_.map_mul, _root_.map_neg, Complex.conj_I, Complex.conj_ofReal, neg_neg, Complex.ofReal_neg]
    try ring_nf
    try simp only [I_sq, I_pow3, I_pow4, I_pow5, I_pow6, I_pow7, I_pow8, sqrt23_C, inv_sqrt3_C, sqrt23_C4,
      inv_sqrt3_C4, inv_sqrt3_Cc, inv_sqrt3_Cr, inv_sqrt3_C4r, inv_sqrt3_cube, inv_sqrt3_fifth]
    try ring_nf

/-- **`site_joint_triple_sees` at the class `walkOn`** (both signs). -/
theorem site_joint_triple_sees_walkOn (ε : Sign) : JointSeesS (classA .walkOn) ε := by
  refine ⟨rhoPar ε false, rhoPar ε true, rhoPar_psd ε false, rhoPar_psd ε true, rhoPar_trace ε false, rhoPar_trace ε true,
    rhoPar_sector ε false, rhoPar_sector ε true, fun k => pairMarg_eq ε k, fun h => ?_⟩
  have e := congrFun (congrFun h ![false, false, false]) ![true, false, false]
  rw [readersS_rhoPar, readersS_rhoPar] at e
  simp only [sum_bool3, Fintype.sum_bool, parB, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons,
    Matrix.cons_val_two, Matrix.tail_cons, Bool.xor_true, Bool.xor_false, Bool.not_true, Bool.not_false,
    Bool.true_xor, Bool.false_xor, ↓reduceIte, Bool.false_eq_true, Bool.true_eq_false, RS_wb, sgB, if_true, if_false,
    add_zero, zero_add] at e
  have h32 : ((3 / 2 : ℝ) : ℂ) = 3 / 2 := by push_cast; ring
  rw [h32] at e
  have hc : (Real.cos (Real.pi / 12) : ℂ) ≠ 0 := by exact_mod_cast cos_pi12_pos.ne'
  have hs : (Real.sin (Real.pi / 12) : ℂ) ≠ 0 := by exact_mod_cast sin_pi12_pos.ne'
  have hq : ((1 / Real.sqrt 3 : ℝ) : ℂ) ≠ 0 := by exact_mod_cast (one_div_pos.2 sqrt3_pos).ne'
  have key : I * (Real.cos (Real.pi / 12) : ℂ) ^ 3 * (Real.sin (Real.pi / 12) : ℂ) ^ 3 *
      ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 3 ≠ 0 :=
    mul_ne_zero (mul_ne_zero (mul_ne_zero I_ne_zero (pow_ne_zero 3 hc)) (pow_ne_zero 3 hs)) (pow_ne_zero 3 hq)
  exact key (by linear_combination (-1 / 8 : ℂ) * e)


/-! ### Pass 3: the five walk statements at every class but `walkAll`

The class `walkAll` is not covered by this pass: the five statements stay owed (with `sorry`) because of it alone.
-/

theorem walker_kept_not_divisible_walk_of_ne_walkAll {N : ℕ} (ε : Sign) (c : AClass) (hc : c ≠ .walkAll)
    (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (walkBeatW (classA c)) ρ ≠
      freshBeatW walkTravel walkTravel walkTravel (classA c) (Real.pi / 12) ρ := by
  cases c with
  | spin => exact walker_kept_not_divisible_walk_spin ε hN
  | walkOn => exact walker_kept_not_divisible_walk_walkOn ε hN
  | walkAll => exact absurd rfl hc

theorem site_kept_not_divisible_walk_of_ne_walkAll {N : ℕ} (ε : Sign) (c : AClass) (hc : c ≠ .walkAll)
    (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA c)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA c) (Real.pi / 12) Prod.fst ρ := by
  cases c with
  | spin => exact site_kept_not_divisible_walk_spin ε hN
  | walkOn => exact site_kept_not_divisible_walk_walkOn ε hN
  | walkAll => exact absurd rfl hc

theorem site_walk_not_lone_of_ne_walkAll {N : ℕ} (ε : Sign) (c : AClass) (hc : c ≠ .walkAll)
    (hN : 2 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA c)) ρ ≠ loneCarriedS (classA c) ρ := by
  cases c with
  | spin => exact site_walk_not_lone_spin ε hN
  | walkOn => exact site_walk_not_lone_walkOn ε hN
  | walkAll => exact absurd rfl hc

theorem walker_joint_triple_sees_of_ne_walkAll (ε : Sign) (c : AClass) (hc : c ≠ .walkAll) :
    JointSeesW (classA c) ε := by
  cases c with
  | spin => exact walker_joint_triple_sees_spin ε
  | walkOn => exact walker_joint_triple_sees_walkOn ε
  | walkAll => exact absurd rfl hc

theorem site_joint_triple_sees_of_ne_walkAll (ε : Sign) (c : AClass) (hc : c ≠ .walkAll) :
    JointSeesS (classA c) ε := by
  cases c with
  | spin => exact site_joint_triple_sees_spin ε
  | walkOn => exact site_joint_triple_sees_walkOn ε
  | walkAll => exact absurd rfl hc

end Pass3


/-! ## Pass 4 (2026-12-19, not reviewed): the class `walkAll` per walker

At the class `walkAll` every one-walker coefficient is nonzero, so the block lemmas of Pass 3 do not apply. The route
here avoids the expansion over paths. It works with the ADJOINT (Heisenberg) action of the one-walker kept map on an
observable, `Hs`, and with the functional `ellW` of a product observable `⊗ W i`. On a site-uniform row vector
(the zero-momentum spin space, where the walk's travel acts as the identity) the read at `walkAll` acts as
`cos θ - i sin θ (n ⊗ σ_x)` on (spin, reader), so three frames turn it by `3 θ = π/4` (`colS_kept`) and one frame by
`θ` (`colS_frame`). The site-uniform spin form `WJ` (`J` antisymmetric, `n J n = -J`) is then sent to
`(cos² φ - sin² φ) WJ`: to `0` by the kept beat (`φ = π/4`) and to `(√3/2) WJ` by each fresh frame. With `WJ` on
occupant `0` and the identity on the others (`Wob`), the kept R gives `0` and the fresh R gives `(√3/2)^3` times the
value on the input, which is not `0` on the sector witnesses `wf1 wg1`, `wf2 wg2`, `wf3 wg3`. -/

section Pass4

lemma nAxis_symm (t t' : Fin 2) : nAxis t t' = nAxis t' t := by
  fin_cases t <;> fin_cases t' <;> simp [nAxis]

lemma nAxis_star (t t' : Fin 2) : star (nAxis t t') = nAxis t t' := by
  fin_cases t <;> fin_cases t' <;> simp [nAxis, Complex.conj_ofReal]

lemma nAxis_qp : ((1 / Real.sqrt 3 : ℝ) : ℂ) ^ 2 + ((Real.sqrt (2 / 3) : ℝ) : ℂ) ^ 2 = 1 := by
  have h : (1 / Real.sqrt 3) ^ 2 + Real.sqrt (2 / 3) ^ 2 = 1 := by
    rw [div_pow, sqrt3_sq, sqrt23_sq]; norm_num
  exact_mod_cast h

lemma nAxis_colsq (t t' : Fin 2) : ∑ k, nAxis k t * nAxis k t' = if t = t' then 1 else 0 := by
  have h := congrFun (congrFun nAxis_mul_self t) t'
  rw [Matrix.mul_apply, Matrix.one_apply] at h
  rw [← h]; exact Finset.sum_congr rfl (fun k _ => by rw [nAxis_symm k t])

/-- The spin form `J` (antisymmetric), site-uniform on the walk's cell. -/
def J2 (t t' : Fin 2) : ℂ := if t = t' then 0 else if t = 0 then 1 else -1

lemma nAxis_00 : nAxis 0 0 = ((1 / Real.sqrt 3 : ℝ) : ℂ) := rfl
lemma nAxis_01 : nAxis 0 1 = ((Real.sqrt (2 / 3) : ℝ) : ℂ) := rfl
lemma nAxis_10 : nAxis 1 0 = ((Real.sqrt (2 / 3) : ℝ) : ℂ) := rfl
lemma nAxis_11 : nAxis 1 1 = -((1 / Real.sqrt 3 : ℝ) : ℂ) := by
  show ((-(1 / Real.sqrt 3) : ℝ) : ℂ) = _; push_cast; ring

lemma nAxis_J2 (a b : Fin 2) : ∑ t', ∑ t, nAxis a t' * J2 t' t * nAxis t b = - J2 a b := by
  have key := nAxis_qp
  fin_cases a <;> fin_cases b <;>
    simp only [Fin.sum_univ_two, J2, nAxis_00, nAxis_01, nAxis_10, nAxis_11, Fin.zero_eta, Fin.mk_one,
      Fin.isValue, if_true, if_false, one_ne_zero, zero_ne_one, reduceCtorEq] <;>
    first | linear_combination key | linear_combination (-1 : ℂ) * key | ring1

lemma walkAll_sq : classA .walkAll * classA .walkAll = 1 := by
  ext m m'
  obtain ⟨s, t⟩ := m
  obtain ⟨s', t'⟩ := m'
  have hn := congrFun (congrFun nAxis_mul_self t) t'
  rw [Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] at hn
  rw [Matrix.mul_apply]
  simp only [Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two, classA,
    Matrix.one_apply, Prod.ext_iff]
  by_cases hs : s = s'
  · subst hs; fin_cases s <;> simp [hn]
  · fin_cases s <;> fin_cases s' <;> simp_all

lemma read1_walkAll (θ : ℝ) (p q : WalkMode × Bool) :
    read1 (classA .walkAll) θ p q = (if p = q then (Real.cos θ : ℂ) else 0) -
      I * (Real.sin θ : ℂ) * (if p.1.1 = q.1.1 then nAxis p.1.2 q.1.2 else 0) * (if p.2 = q.2 then 0 else 1) := by
  unfold read1
  rw [walkAll_sq, Matrix.one_apply]
  by_cases h : p = q
  · subst h; simp [classA]
  · have : ¬ (p.1 = q.1 ∧ p.2 = q.2) := fun h' => h (Prod.ext h'.1 h'.2)
    by_cases h1 : p.1 = q.1
    · have h2 : p.2 ≠ q.2 := fun h2 => this ⟨h1, h2⟩
      simp [h, h1, h2, classA]
    · simp [h, h1, classA]

/-! ### Site-uniform row vectors through the walkAll frame -/

/-- One frame's read on a site-uniform row vector (spin, reader bit) at the class `walkAll`. -/
def stepV (θ : ℝ) (w : Fin 2 → Bool → ℂ) (t : Fin 2) (b : Bool) : ℂ :=
  (Real.cos θ : ℂ) * w t b + (-I * (Real.sin θ : ℂ)) * ∑ k, nAxis k t * w k (!b)

lemma row_read1 (θ : ℝ) (w : Fin 2 → Bool → ℂ) (q : WalkMode × Bool) :
    ∑ p : WalkMode × Bool, w p.1.2 p.2 * read1 (classA .walkAll) θ p q = stepV θ w q.1.2 q.2 := by
  obtain ⟨⟨s, t⟩, b⟩ := q
  simp only [Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two, Fintype.sum_bool, read1_walkAll,
    stepV, Prod.mk.injEq]
  fin_cases s <;> fin_cases t <;> cases b <;> simp <;> ring

lemma row_mul {α : Type} (u : WalkMode × Bool → ℂ) (X : Matrix (WalkMode × Bool) (WalkMode × Bool) ℂ)
    (Y : Matrix (WalkMode × Bool) α ℂ) (m : α) :
    ∑ p, u p * (X * Y) p m = ∑ q, (∑ p, u p * X p q) * Y q m := by
  simp only [Matrix.mul_apply, Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring

lemma row_frame1 {α : Type} (θ : ℝ) (w : Fin 2 → Bool → ℂ) (Y : Matrix (WalkMode × Bool) α ℂ) (m : α) :
    ∑ p : WalkMode × Bool, w p.1.2 p.2 * (frame1 walkTravel (classA .walkAll) θ * Y) p m =
      ∑ q : WalkMode × Bool, stepV θ w q.1.2 q.2 * Y q m := by
  rw [frame1, Matrix.mul_assoc, row_mul]
  simp only [row_read1]
  rw [row_mul]
  refine Finset.sum_congr rfl (fun q _ => ?_)
  congr 1
  rw [Finset.sum_eq_single (walkTravel q.1, q.2)]
  · simp only [travel1, Equiv.prodCongr_apply, Prod.map, Equiv.refl_apply, if_true, mul_one]; rfl
  · intro p _ hp
    simp only [travel1, Equiv.prodCongr_apply, Prod.map, Equiv.refl_apply, mul_ite, mul_one, mul_zero]
    rw [if_neg]; intro h; exact hp h
  · intro h; exact absurd (Finset.mem_univ _) h

lemma row_att1 (w : Fin 2 → Bool → ℂ) (m : WalkMode) :
    ∑ q : WalkMode × Bool, w q.1.2 q.2 * att1 q m = w m.2 false := by
  rw [Finset.sum_eq_single (m, false)]
  · simp [att1]
  · intro q _ hq; simp [att1, hq]
  · intro h; exact absurd (Finset.mem_univ _) h

/-- The site-uniform row vectors of the walkAll read: the reader at `r0` and spin `σ0` turned by `φ`. -/
def Vphi (φ : ℝ) (σ0 : Fin 2) (r0 : Bool) (t : Fin 2) (b : Bool) : ℂ :=
  if b = r0 then (Real.cos φ : ℂ) * (if t = σ0 then 1 else 0) else -I * (Real.sin φ : ℂ) * nAxis t σ0

lemma stepV_Vphi (θ φ : ℝ) (σ0 : Fin 2) (r0 : Bool) :
    stepV θ (Vphi φ σ0 r0) = Vphi (φ + θ) σ0 r0 := by
  funext t b
  have h1 : ∀ c : ℂ, ∑ k, nAxis k t * (c * nAxis k σ0) = c * (if t = σ0 then 1 else 0) := by
    intro c; rw [← nAxis_colsq, Finset.mul_sum]
    exact Finset.sum_congr rfl fun _ _ => by ring
  have h2 : ∀ c : ℂ, ∑ k, nAxis k t * (c * (if k = σ0 then 1 else 0)) = c * nAxis t σ0 := by
    intro c; simp [nAxis_symm σ0 t, mul_comm]
  by_cases hb : b = r0
  · subst hb
    have hn : (!b) ≠ b := by cases b <;> decide
    simp only [stepV, Vphi, if_true, if_neg hn]
    rw [show (fun k => nAxis k t * (-I * (Real.sin φ : ℂ) * nAxis k σ0)) =
      fun k => nAxis k t * ((-I * (Real.sin φ : ℂ)) * nAxis k σ0) from rfl, h1]
    rw [Real.cos_add]
    simp only [Complex.ofReal_sub, Complex.ofReal_mul]
    have hI : I * I = -1 := I_mul_I
    linear_combination ((Real.sin θ : ℂ) * (Real.sin φ : ℂ) * (if t = σ0 then 1 else 0)) * hI
  · have hn : (!b) = r0 := by cases b <;> cases r0 <;> simp_all
    simp only [stepV, Vphi, if_neg hb, hn, if_true]
    rw [h2, Real.sin_add]
    simp only [Complex.ofReal_add, Complex.ofReal_mul]
    ring

lemma Vphi_zero (σ0 : Fin 2) (r0 : Bool) (t : Fin 2) (b : Bool) :
    Vphi 0 σ0 r0 t b = if t = σ0 ∧ b = r0 then 1 else 0 := by
  unfold Vphi
  by_cases hb : b = r0 <;> by_cases ht : t = σ0 <;> simp [hb, ht]

/-- The column sums of a one-walker Kraus column over the sites, at a spin and a reader value. -/
def colS (k : Matrix (WalkMode × Bool) WalkMode ℂ) (σ : Fin 2) (r : Bool) (m : WalkMode) : ℂ :=
  ∑ s : Fin 3, k ((s, σ), r) m

lemma colS_row (k : Matrix (WalkMode × Bool) WalkMode ℂ) (σ : Fin 2) (r : Bool) (m : WalkMode) :
    colS k σ r m = ∑ p : WalkMode × Bool, Vphi 0 σ r p.1.2 p.2 * k p m := by
  simp only [Vphi_zero, colS, Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two, Fintype.sum_bool]
  fin_cases σ <;> cases r <;> simp

lemma colS_kept (σ : Fin 2) (r : Bool) (m : WalkMode) :
    colS (beat1 walkTravel walkTravel walkTravel (classA .walkAll) (Real.pi / 12) * att1) σ r m =
      Vphi (Real.pi / 4) σ r m.2 false := by
  rw [colS_row, beat1, Matrix.mul_assoc, Matrix.mul_assoc, row_frame1, stepV_Vphi, row_frame1, stepV_Vphi,
    row_frame1, stepV_Vphi, row_att1]
  congr 1; ring

lemma colS_frame (σ : Fin 2) (r : Bool) (m : WalkMode) :
    colS (frame1 walkTravel (classA .walkAll) (Real.pi / 12) * att1) σ r m =
      Vphi (Real.pi / 12) σ r m.2 false := by
  rw [colS_row, row_frame1, stepV_Vphi, row_att1]
  congr 1; ring

/-! ### The Heisenberg form of a one-walker kept map, and the functional of a product observable -/

/-- The adjoint action of a one-walker coefficient on an observable `W`. -/
def Hs (C : WalkMode → WalkMode → WalkMode → WalkMode → ℂ) (W : Matrix WalkMode WalkMode ℂ) :
    Matrix WalkMode WalkMode ℂ :=
  fun m' m => ∑ x, ∑ y, W y x * C x y m m'

/-- The site-uniform spin form. -/
def WJ : Matrix WalkMode WalkMode ℂ := fun m m' => J2 m.2 m'.2

lemma Hs_WJ (k : Matrix (WalkMode × Bool) WalkMode ℂ) (m' m : WalkMode) :
    Hs (coefOf k) WJ m' m = ∑ r, ∑ σ, ∑ σ', J2 σ' σ * colS k σ r m * star (colS k σ' r m') := by
  simp only [Hs, coefOf, WJ, colS, Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two,
    Fintype.sum_bool, star_add]
  ring

lemma Hs_WJ_V (k : Matrix (WalkMode × Bool) WalkMode ℂ) (φ : ℝ)
    (hk : ∀ σ r m, colS k σ r m = Vphi φ σ r m.2 false) :
    Hs (coefOf k) WJ = ((Real.cos φ : ℂ) ^ 2 - (Real.sin φ : ℂ) ^ 2) • WJ := by
  have key : (((Real.sqrt 3)⁻¹ : ℝ) : ℂ) ^ 2 + ((Real.sqrt (2 / 3) : ℝ) : ℂ) ^ 2 = 1 := by
    have := nAxis_qp; rwa [one_div] at this
  ext m' m
  rw [Hs_WJ]
  simp only [hk, Matrix.smul_apply, smul_eq_mul, WJ]
  obtain ⟨s, t⟩ := m
  obtain ⟨s', t'⟩ := m'
  simp only [Vphi, Fintype.sum_bool, Fin.sum_univ_two, if_true, Bool.false_eq_true, if_false]
  fin_cases t <;> fin_cases t' <;>
    simp only [J2, nAxis_00, nAxis_01, nAxis_10, nAxis_11, Fin.zero_eta, Fin.mk_one, Fin.isValue, if_true,
      if_false, one_ne_zero, zero_ne_one, reduceCtorEq, star_mul', star_neg, star_one, star_zero,
      Complex.star_def, Complex.conj_I, Complex.conj_ofReal, mul_one, mul_zero, zero_mul, add_zero, zero_add] <;>
    ring_nf <;> (try simp only [Complex.I_sq]) <;>
    first
      | ring1
      | linear_combination (Real.sin φ : ℂ) ^ 2 * key
      | linear_combination -(Real.sin φ : ℂ) ^ 2 * key

lemma frame1_att1_walkAll (θ : ℝ) (p : WalkMode × Bool) (m : WalkMode) :
    (frame1 walkTravel (classA .walkAll) θ * att1 : Matrix (WalkMode × Bool) WalkMode ℂ) p m = read1 (classA .walkAll) θ p (walkTravel m, false) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (m, false)]
  · rw [frame1, mul_travel1_apply]; simp [att1]
  · intro q _ hq; simp [att1, hq]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma classA_walkAll_col_orth (a a' : WalkMode) :
    ∑ x : WalkMode, (if x.1 = a.1 then nAxis x.2 a.2 else 0) * (if x.1 = a'.1 then nAxis x.2 a'.2 else 0) =
      if a = a' then 1 else 0 := by
  obtain ⟨s, t⟩ := a
  obtain ⟨s', t'⟩ := a'
  have h := nAxis_colsq t t'
  simp only [Fintype.sum_prod_type, Fin.sum_univ_three, Prod.mk.injEq] at h ⊢
  fin_cases s <;> fin_cases s' <;> simp [h]

lemma read1_col_orth (θ : ℝ) (a a' : WalkMode) :
    ∑ x : WalkMode, ∑ r : Bool, read1 (classA .walkAll) θ (x, r) (a, false) *
      star (read1 (classA .walkAll) θ (x, r) (a', false)) = if a = a' then 1 else 0 := by
  have hcs : (Real.cos θ : ℂ) ^ 2 + (Real.sin θ : ℂ) ^ 2 = 1 := by exact_mod_cast Real.cos_sq_add_sin_sq θ
  have hterm : ∀ x : WalkMode, ∑ r : Bool, read1 (classA .walkAll) θ (x, r) (a, false) *
      star (read1 (classA .walkAll) θ (x, r) (a', false)) =
      (Real.sin θ : ℂ) ^ 2 * ((if x.1 = a.1 then nAxis x.2 a.2 else 0) * (if x.1 = a'.1 then nAxis x.2 a'.2 else 0))
        + (if x = a then (Real.cos θ : ℂ) else 0) * (if x = a' then (Real.cos θ : ℂ) else 0) := by
    intro x
    have sα : star (if x.1 = a.1 then nAxis x.2 a.2 else 0) = (if x.1 = a.1 then nAxis x.2 a.2 else 0) := by
      split_ifs <;> simp [nAxis_star]
    have sβ : star (if x.1 = a'.1 then nAxis x.2 a'.2 else 0) = (if x.1 = a'.1 then nAxis x.2 a'.2 else 0) := by
      split_ifs <;> simp [nAxis_star]
    have sγ : star (if x = a' then (Real.cos θ : ℂ) else 0) = (if x = a' then (Real.cos θ : ℂ) else 0) := by
      split_ifs <;> simp only [Complex.star_def, Complex.conj_ofReal, map_zero]
    have sI : star I = -I := by rw [Complex.star_def, Complex.conj_I]
    have sR : ∀ r : ℝ, star (r : ℂ) = r := fun r => by rw [Complex.star_def, Complex.conj_ofReal]
    rw [Fintype.sum_bool]
    simp only [read1_walkAll, Prod.mk.injEq, and_false, if_false, and_true, Bool.true_eq_false,
      Bool.false_eq_true, if_true, mul_zero, sub_zero, zero_sub, mul_one, star_sub, star_mul', star_neg,
      sα, sβ, sγ, sI, sR]
    ring_nf; rw [Complex.I_sq]; ring
  simp only [hterm, Finset.sum_add_distrib, ← Finset.mul_sum, classA_walkAll_col_orth]
  simp only [ite_mul, zero_mul, mul_ite, mul_zero, Finset.sum_ite_eq', Finset.mem_univ, if_true]
  by_cases h : a = a'
  · subst h; simp only [if_true]; linear_combination hcs
  · have h' : ¬ a' = a := fun e => h e.symm
    simp [h, h']

lemma Hs_one_frame :
    Hs (coefOf (frame1 walkTravel (classA .walkAll) (Real.pi / 12) * att1)) 1 = 1 := by
  ext m' m
  have h : Hs (coefOf (frame1 walkTravel (classA .walkAll) (Real.pi / 12) * att1)) 1 m' m =
      ∑ x : WalkMode, ∑ r : Bool, read1 (classA .walkAll) (Real.pi / 12) (x, r) (walkTravel m, false) *
        star (read1 (classA .walkAll) (Real.pi / 12) (x, r) (walkTravel m', false)) := by
    simp only [Hs, coefOf, Matrix.one_apply, ite_mul, one_mul, zero_mul, Finset.sum_ite_eq', Finset.mem_univ,
      if_true]
    simp only [frame1_att1_walkAll]
  rw [h, read1_col_orth, Matrix.one_apply]
  by_cases hm : m = m'
  · subst hm; simp
  · rw [if_neg (fun h => hm (walkTravel.injective h)), if_neg (Ne.symm hm)]

lemma Hs_compC (C2 C1 : WalkMode → WalkMode → WalkMode → WalkMode → ℂ) (W : Matrix WalkMode WalkMode ℂ) :
    Hs (compC C2 C1) W = Hs C1 (Hs C2 W) := by
  ext m' m
  simp only [Hs, compC, Finset.mul_sum, Finset.sum_mul]
  conv_rhs => arg 2; ext u; rw [Finset.sum_comm]
  conv_rhs => arg 2; ext u; arg 2; ext x; rw [Finset.sum_comm]
  conv_rhs => rw [Finset.sum_comm]
  conv_rhs => arg 2; ext x; rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun x _ => Finset.sum_congr rfl fun y _ => Finset.sum_congr rfl fun u _ =>
    Finset.sum_congr rfl fun v _ => ?_
  ring

/-- The functional of a product observable `⊗ W i` on the labelled index. -/
def ellW {N : ℕ} (W : Fin N → Matrix WalkMode WalkMode ℂ) (Y : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    ℂ := ∑ x, ∑ y, (∏ i, W i (y i) (x i)) * Y x y

lemma ellW_SP {N : ℕ} (W : Fin N → Matrix WalkMode WalkMode ℂ) (C : WalkMode → WalkMode → WalkMode → WalkMode → ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    ellW W (SP C ρ) = ∑ f, ∑ g, ρ f g * ∏ i, Hs C (W i) (g i) (f i) := by
  have hR : ∀ f g : Fin N → WalkMode, ∏ i, Hs C (W i) (g i) (f i) =
      ∑ x : Fin N → WalkMode, ∑ y : Fin N → WalkMode, ∏ i, (W i (y i) (x i) * C (x i) (y i) (f i) (g i)) := by
    intro f g
    exact prod_sum_sum (fun i a b => W i b a * C a b (f i) (g i))
  simp only [hR, ellW, SP, Finset.mul_sum, Finset.sum_mul]
  conv_rhs => arg 2; ext f; rw [Finset.sum_comm]
  conv_rhs => rw [Finset.sum_comm]
  conv_rhs => arg 2; ext x; arg 2; ext f; rw [Finset.sum_comm]
  conv_rhs => arg 2; ext x; rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun x _ => Finset.sum_congr rfl fun y _ => Finset.sum_congr rfl fun f _ =>
    Finset.sum_congr rfl fun g _ => ?_
  rw [Finset.prod_mul_distrib]
  ring

/-! ### Pass 4: the class `walkAll` per walker -/

/-- The per-walker coefficients of the class `walkAll`: kept (three frames, one reader) and one fresh frame. -/
def CKa : WalkMode → WalkMode → WalkMode → WalkMode → ℂ :=
  coefOf (beat1 walkTravel walkTravel walkTravel (classA .walkAll) (Real.pi / 12) * att1)
def CFra : WalkMode → WalkMode → WalkMode → WalkMode → ℂ :=
  coefOf (frame1 walkTravel (classA .walkAll) (Real.pi / 12) * att1)

lemma keptW_walkAll {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptW (walkBeatW (classA .walkAll)) ρ = SP CKa ρ := by
  apply keptW_eq_SP
  rw [walkBeatW, beat_attach0_piT]

lemma freshW_walkAll {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    freshBeatW walkTravel walkTravel walkTravel (classA .walkAll) (Real.pi / 12) ρ =
      SP (compC (compC CFra CFra) CFra) ρ := by
  rw [freshBeatW, keptW_eq_SP _ _ (frameW_attach0 _ _ _), keptW_eq_SP _ _ (frameW_attach0 _ _ _),
    keptW_eq_SP _ _ (frameW_attach0 _ _ _), SP_comp, SP_comp]
  rfl

lemma Hs_CKa_WJ : Hs CKa WJ = 0 := by
  rw [CKa, Hs_WJ_V _ (Real.pi / 4) colS_kept, Real.cos_pi_div_four, Real.sin_pi_div_four, sub_self, zero_smul]

/-- `cos² (π/12) - sin² (π/12) = cos (π/6) = √3/2`. -/
def kap : ℂ := ((Real.sqrt 3 / 2 : ℝ) : ℂ)

lemma kap_ne : kap ≠ 0 := by
  unfold kap; exact_mod_cast (div_pos sqrt3_pos two_pos).ne'

lemma Hs_CFra_WJ : Hs CFra WJ = kap • WJ := by
  rw [CFra, Hs_WJ_V _ (Real.pi / 12) colS_frame]
  congr 1
  have h : Real.cos (Real.pi / 12) ^ 2 - Real.sin (Real.pi / 12) ^ 2 = Real.sqrt 3 / 2 := by
    rw [← Real.cos_pi_div_six, show Real.pi / 6 = 2 * (Real.pi / 12) by ring, Real.cos_two_mul, Real.sin_sq]
    ring
  unfold kap; rw [← h]; push_cast; ring

lemma Hs_CF_WJ : Hs (compC (compC CFra CFra) CFra) WJ = (kap ^ 3) • WJ := by
  rw [Hs_compC, Hs_compC, Hs_CFra_WJ]
  have hl : ∀ (c : ℂ) (W : Matrix WalkMode WalkMode ℂ), Hs CFra (c • W) = c • Hs CFra W := by
    intro c W; ext m' m; simp only [Hs, Matrix.smul_apply, smul_eq_mul, Finset.mul_sum]
    exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring
  simp only [hl, Hs_CFra_WJ, smul_smul]
  congr 1; ring

lemma Hs_CF_one : Hs (compC (compC CFra CFra) CFra) 1 = 1 := by
  rw [Hs_compC, Hs_compC, CFra, Hs_one_frame, Hs_one_frame, Hs_one_frame]

/-- The observable of the per-walker witness: the spin form on occupant `0`, the identity on the others. -/
def Wob (N : ℕ) : Fin N → Matrix WalkMode WalkMode ℂ := fun i => if i.val = 0 then WJ else 1

lemma ell_kept_walkAll {N : ℕ} (hN : 1 ≤ N) (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    ellW (Wob N) (keptW (walkBeatW (classA .walkAll)) ρ) = 0 := by
  rw [keptW_walkAll, ellW_SP]
  refine Finset.sum_eq_zero fun f _ => Finset.sum_eq_zero fun g _ => ?_
  rw [Finset.prod_eq_zero (Finset.mem_univ (⟨0, hN⟩ : Fin N))]
  · ring
  · simp [Wob, Hs_CKa_WJ]

lemma ell_fresh_walkAll {N : ℕ} (hN : 1 ≤ N) (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    ellW (Wob N) (freshBeatW walkTravel walkTravel walkTravel (classA .walkAll) (Real.pi / 12) ρ) =
      kap ^ 3 * ellW (Wob N) ρ := by
  rw [freshW_walkAll, ellW_SP]
  have hW : ∀ i : Fin N, Hs (compC (compC CFra CFra) CFra) (Wob N i) =
      (if i.val = 0 then kap ^ 3 else 1) • Wob N i := by
    intro i; by_cases h : i.val = 0 <;> simp [Wob, h, Hs_CF_WJ, Hs_CF_one]
  have hp : ∏ i : Fin N, (if i.val = 0 then kap ^ 3 else 1) = kap ^ 3 := by
    rw [Finset.prod_eq_single (⟨0, hN⟩ : Fin N)]
    · simp
    · intro i _ hi; rw [if_neg]; intro h; exact hi (Fin.ext h)
    · intro h; exact absurd (Finset.mem_univ _) h
  simp only [hW, Matrix.smul_apply, smul_eq_mul, Finset.prod_mul_distrib, hp, ellW, Finset.mul_sum]
  refine Finset.sum_congr rfl fun g _ => Finset.sum_congr rfl fun f _ => ?_
  ring

/-! ### Pass 4: the per-walker witness is not zero under the observable -/

lemma ell_PEP_support {N : ℕ} (ε : Sign) (W : Fin N → Matrix WalkMode WalkMode ℂ) (f g : Fin N → WalkMode)
    (S : Finset ((Fin N → WalkMode) × (Fin N → WalkMode)))
    (hS : ∀ x y : Fin N → WalkMode, (∃ p : Equiv.Perm (Fin N), x = relabel p f) →
      (∃ q : Equiv.Perm (Fin N), g = relabel q y) → (∏ i, W i (y i) (x i)) ≠ 0 → (x, y) ∈ S) :
    ellW W (sectorProj ε * Matrix.single f g 1 * sectorProj ε) =
      ∑ z ∈ S, (∏ i, W i (z.2 i) (z.1 i)) * (sectorProj ε z.1 f * sectorProj ε g z.2) := by
  simp only [ellW, PEP_apply]
  rw [← Fintype.sum_prod_type' (fun x y => (∏ i, W i (y i) (x i)) * (sectorProj ε x f * sectorProj ε g y))]
  symm
  apply Finset.sum_subset (Finset.subset_univ S)
  intro z _ hz
  by_contra hne
  apply hz
  have h1 := left_ne_zero_of_mul hne
  have h2 := right_ne_zero_of_mul hne
  exact hS z.1 z.2 (sectorProj_ne_zero_rel ε _ _ (left_ne_zero_of_mul h2))
    (sectorProj_ne_zero_rel ε _ _ (right_ne_zero_of_mul h2)) h1

lemma Wob_prod_ne {N : ℕ} (hN : 1 ≤ N) (x y : Fin N → WalkMode) (h : ∏ i, Wob N i (y i) (x i) ≠ 0) :
    (y ⟨0, hN⟩).2 ≠ (x ⟨0, hN⟩).2 ∧ ∀ i : Fin N, i.val ≠ 0 → y i = x i := by
  have hi := Finset.prod_ne_zero_iff.1 h
  refine ⟨fun e => ?_, fun i hi0 => ?_⟩
  · have := hi ⟨0, hN⟩ (Finset.mem_univ _)
    simp only [Wob, if_true, WJ, J2, e] at this
    exact this rfl
  · have := hi i (Finset.mem_univ _)
    simp only [Wob, hi0, if_false] at this
    by_contra hne
    exact this (Matrix.one_apply_ne hne)

lemma sectorProj_diag_ne {N : ℕ} (ε : Sign) (x : Fin N → WalkMode) (hx : Function.Injective x) :
    (sectorProj ε : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) x x ≠ 0 := by
  cases ε
  · exact sectorProj_plus_diag x
  · exact sectorProj_minus_diag x hx

lemma relabel_eq_comp {N : ℕ} (q : Equiv.Perm (Fin N)) (g y : Fin N → WalkMode) (h : g = relabel q y) :
    y = g ∘ q := by
  funext i; rw [h]; simp [relabel]

def wf1 : Fin 1 → WalkMode := ![(0, 0)]
def wg1 : Fin 1 → WalkMode := ![(0, 1)]
def wf2 : Fin 2 → WalkMode := ![(0, 0), (1, 0)]
def wg2 : Fin 2 → WalkMode := ![(0, 1), (1, 0)]
def wf3 : Fin 3 → WalkMode := ![(0, 0), (1, 0), (2, 0)]
def wg3 : Fin 3 → WalkMode := ![(0, 1), (1, 0), (2, 0)]

lemma wit_dec1 : ∀ p q : Equiv.Perm (Fin 1), (wg1 (q 0)).2 ≠ (wf1 (p.symm 0)).2 →
    (∀ i : Fin 1, i.val ≠ 0 → wg1 (q i) = wf1 (p.symm i)) →
    (∀ i, wf1 (p.symm i) = wf1 i) ∧ (∀ i, wg1 (q i) = wg1 i) := by decide

lemma wit_dec2 : ∀ p q : Equiv.Perm (Fin 2), (wg2 (q 0)).2 ≠ (wf2 (p.symm 0)).2 →
    (∀ i : Fin 2, i.val ≠ 0 → wg2 (q i) = wf2 (p.symm i)) →
    (∀ i, wf2 (p.symm i) = wf2 i) ∧ (∀ i, wg2 (q i) = wg2 i) := by decide

lemma wit_dec3 : ∀ p q : Equiv.Perm (Fin 3), (wg3 (q 0)).2 ≠ (wf3 (p.symm 0)).2 →
    (∀ i : Fin 3, i.val ≠ 0 → wg3 (q i) = wf3 (p.symm i)) →
    ((∀ i, wf3 (p.symm i) = wf3 i) ∧ (∀ i, wg3 (q i) = wg3 i)) ∨
      ((∀ i, wf3 (p.symm i) = wf3 (Equiv.swap 1 2 i)) ∧ (∀ i, wg3 (q i) = wg3 (Equiv.swap 1 2 i))) := by decide

lemma ell_wit1 (ε : Sign) : ellW (Wob 1) (sectorProj ε * Matrix.single wf1 wg1 1 * sectorProj ε) ≠ 0 := by
  rw [ell_PEP_support ε _ wf1 wg1 {(wf1, wg1)}]
  · rw [Finset.sum_singleton]
    have hv : ∏ i, Wob 1 i (wg1 i) (wf1 i) = -1 := by simp [Wob, WJ, J2, wf1, wg1]
    rw [hv]
    exact mul_ne_zero (by norm_num) (mul_ne_zero (sectorProj_diag_ne ε _ (by decide))
      (sectorProj_diag_ne ε _ (by decide)))
  · rintro x y ⟨p, hx⟩ ⟨q, hy⟩ hW
    have hy' := relabel_eq_comp q wg1 y hy
    subst hx hy'
    obtain ⟨h0, hi⟩ := Wob_prod_ne (le_refl 1) _ _ hW
    obtain ⟨h1, h2⟩ := wit_dec1 p q h0 hi
    simp only [Finset.mem_singleton, Prod.mk.injEq]
    exact ⟨funext h1, funext h2⟩

lemma ell_wit2 (ε : Sign) : ellW (Wob 2) (sectorProj ε * Matrix.single wf2 wg2 1 * sectorProj ε) ≠ 0 := by
  rw [ell_PEP_support ε _ wf2 wg2 {(wf2, wg2)}]
  · rw [Finset.sum_singleton]
    have hv : ∏ i, Wob 2 i (wg2 i) (wf2 i) = -1 := by
      simp [Wob, WJ, J2, wf2, wg2, Fin.prod_univ_two, Matrix.one_apply, Matrix.cons_val_one, Matrix.head_cons]
    rw [hv]
    exact mul_ne_zero (by norm_num) (mul_ne_zero (sectorProj_diag_ne ε _ (by decide))
      (sectorProj_diag_ne ε _ (by decide)))
  · rintro x y ⟨p, hx⟩ ⟨q, hy⟩ hW
    have hy' := relabel_eq_comp q wg2 y hy
    subst hx hy'
    obtain ⟨h0, hi⟩ := Wob_prod_ne (by norm_num) _ _ hW
    obtain ⟨h1, h2⟩ := wit_dec2 p q h0 hi
    simp only [Finset.mem_singleton, Prod.mk.injEq]
    exact ⟨funext h1, funext h2⟩

lemma ell_wit3 (ε : Sign) : ellW (Wob 3) (sectorProj ε * Matrix.single wf3 wg3 1 * sectorProj ε) ≠ 0 := by
  have hne : (wf3, wg3) ≠ (wf3 ∘ Equiv.swap 1 2, wg3 ∘ Equiv.swap 1 2) := by
    intro h; have := congrFun (congrArg Prod.fst h) 1; revert this; decide
  rw [ell_PEP_support ε _ wf3 wg3 {(wf3, wg3), (wf3 ∘ Equiv.swap 1 2, wg3 ∘ Equiv.swap 1 2)}]
  · rw [Finset.sum_pair hne]
    have hv1 : ∏ i, Wob 3 i (wg3 i) (wf3 i) = -1 := by
      simp [Wob, WJ, J2, wf3, wg3, Fin.prod_univ_three, Matrix.one_apply, Matrix.cons_val_one, Matrix.head_cons,
        Matrix.cons_val_two, Matrix.tail_cons]
    have hv2 : ∏ i, Wob 3 i ((wg3 ∘ Equiv.swap 1 2) i) ((wf3 ∘ Equiv.swap 1 2) i) = -1 := by
      have e1 : Equiv.swap (1 : Fin 3) 2 1 = 2 := Equiv.swap_apply_left _ _
      have e2 : Equiv.swap (1 : Fin 3) 2 2 = 1 := Equiv.swap_apply_right _ _
      have e0 : Equiv.swap (1 : Fin 3) 2 0 = 0 := by decide
      simp [Wob, WJ, J2, wf3, wg3, Fin.prod_univ_three, e0, e1, e2, Matrix.one_apply, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
        Matrix.tail_cons]
    have hp1 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) (wf3 ∘ Equiv.swap 1 2) wf3 =
        signC ε (Equiv.swap (1 : Fin 3) 2) * sectorProj ε wf3 wf3 := by
      have e := congrFun (congrFun (relabel_sectorProj (C := WalkMode) (N := 3) ε (Equiv.swap 1 2)) wf3) wf3
      rw [relabelMat_mul_apply, Matrix.smul_apply, smul_eq_mul] at e
      exact e
    have hp2 : (sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) wg3 (wg3 ∘ Equiv.swap 1 2) =
        signC ε (Equiv.swap (1 : Fin 3) 2) * sectorProj ε wg3 wg3 := by
      have e := congrFun (congrFun (sectorProj_relabelR (C := WalkMode) (N := 3) ε (Equiv.swap 1 2)) wg3) wg3
      rw [mul_relabelMat_apply, Matrix.smul_apply, smul_eq_mul] at e
      rw [← e]; congr 1
    simp only at hv2 hp1 hp2 ⊢
    rw [hv1, hv2, hp1, hp2]
    have hs := signC_sq (N := 3) ε (Equiv.swap 1 2)
    have hd := mul_ne_zero (sectorProj_diag_ne ε wf3 (by decide)) (sectorProj_diag_ne ε wg3 (by decide))
    intro h
    apply hd
    linear_combination (-1 / 2 : ℂ) * h + (-1 / 2 : ℂ) * (sectorProj ε wf3 wf3 * sectorProj ε wg3 wg3) * hs
  · rintro x y ⟨p, hx⟩ ⟨q, hy⟩ hW
    have hy' := relabel_eq_comp q wg3 y hy
    subst hx hy'
    obtain ⟨h0, hi⟩ := Wob_prod_ne (by norm_num) _ _ hW
    simp only [Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq]
    rcases wit_dec3 p q h0 hi with ⟨h1, h2⟩ | ⟨h1, h2⟩
    · left; exact ⟨funext h1, funext h2⟩
    · right; exact ⟨funext h1, funext h2⟩

/-- **`walker_kept_not_divisible_walk` at the class `walkAll`** (N = 1, 2, 3, both signs). The observable `Wob`
    (the site-uniform spin form `J` on occupant `0`, the identity on the others) is sent to `0` by the kept
    beat's adjoint (`Hs_CKa_WJ`: on the zero-momentum spin space the kept beat is `exp (-i (π/4) n ⊗ σ_x)`, and
    `J` is odd under `n`) and to `(√3/2)^3 Wob` by the fresh beat's; the sector witness has a nonzero value. -/
theorem walker_kept_not_divisible_walk_walkAll {N : ℕ} (ε : Sign) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (walkBeatW (classA .walkAll)) ρ ≠
      freshBeatW walkTravel walkTravel walkTravel (classA .walkAll) (Real.pi / 12) ρ := by
  obtain ⟨f, g, hfg⟩ : ∃ f g : Fin N → WalkMode,
      ellW (Wob N) (sectorProj ε * Matrix.single f g 1 * sectorProj ε) ≠ 0 := by
    obtain ⟨h1, h3⟩ := hN
    interval_cases N
    · exact ⟨_, _, ell_wit1 ε⟩
    · exact ⟨_, _, ell_wit2 ε⟩
    · exact ⟨_, _, ell_wit3 ε⟩
  refine ⟨sectorProj ε * Matrix.single f g 1 * sectorProj ε, PEP_idem ε f g, fun h => ?_⟩
  have e := congrArg (ellW (Wob N)) h
  rw [ell_kept_walkAll hN.1, ell_fresh_walkAll hN.1] at e
  exact hfg ((mul_eq_zero.1 e.symm).resolve_left (pow_ne_zero 3 kap_ne))

end Pass4

/-! ## Pass 5 (2026-12-19, after the freeze; not reviewed): the four statements at the class `walkAll`

All reads of the class `walkAll` are `σ_x` on a reader bit, so in the readers' `x` basis every kept or fresh map is a
sign-averaged product of one-walker unitaries (`LES`, `LE1`: the reader characters are left eigenvectors of every read
and every travel). The per-site kept beat is the average over the 8 sign patterns `χ` of `uS5 χ ^ ⊗N ρ uS5 χ ^ ⊗N †`
(`keptS_walkBeatS5`), the fresh channel the threefold average of one frame (`freshS_walk5`), the lone walker's the
product of the one-occupant averages (`loneCarriedS_eq5`). The 36 entries of `uS5` are computed exactly
(`u5_s_t`, in `Q(√2, √3, i)` written with `1/√3` and `√(2/3)`), the one-walker maps are unitary (`colU5_uS5`,
`colU5_fS5`), so tracing an occupant commutes with every map (`tr05_KP5`, `tr05_SP`). The witnesses: per site
`site_walk_not_lone_walkAll2/3` (two shared site readers against private ones; N = 3 through a spectator traced out),
`site_kept_not_divisible_walk_walkAll` (a spin coherence at site 0: the fresh channel leaves nothing between sites 1 and
2, the kept readers leave `13/108 - (5/24)/√3`), and JOINT through the record functional `Lfun5`
(`readersW_fun5`, `readersS_fun5`: both records determine the three-body expectation of `XrW5 = u₋† u₊`), on GHZ-like
pairs whose pair marginals agree (`rhoJ5`). Every number here was found first in scratch (pass5/*.mjs, exact
arithmetic) and is checked here; the second instrument's output was not used. -/

section Pass5

/-! ### Pass 5: the readers' x basis (sign characters) -/

/-- The sign `(-1) ^ b`. -/
def sg5 (b : Bool) : ℂ := if b then -1 else 1

lemma sg5_mul_self (b : Bool) : sg5 b * sg5 b = 1 := by cases b <;> simp [sg5]
lemma star_sg5 (b : Bool) : star (sg5 b) = sg5 b := by cases b <;> simp [sg5]
lemma sg5_false : sg5 false = 1 := rfl
lemma sg5_true : sg5 true = -1 := rfl

/-- The character of the reader pattern `b` at the sign pattern `χ`: `∏ v, (-1) ^ (χ v ∧ b v)`. -/
def hS5 {V : Type} [Fintype V] (χ b : V → Bool) : ℂ := ∏ v, sg5 (χ v && b v)

lemma hS5_false {V : Type} [Fintype V] (χ : V → Bool) : hS5 χ (fun _ => false) = 1 := by
  simp [hS5, sg5]

lemma star_hS5 {V : Type} [Fintype V] (χ b : V → Bool) : star (hS5 χ b) = hS5 χ b := by
  simp only [hS5, star_prod_C, star_sg5]

lemma hS5_comm {V : Type} [Fintype V] (χ b : V → Bool) : hS5 χ b = hS5 b χ := by
  simp only [hS5, Bool.and_comm]

lemma sum_sg5_pair (b b' : Bool) : ∑ c : Bool, sg5 (c && b) * sg5 (c && b') = if b = b' then 2 else 0 := by
  cases b <;> cases b' <;> simp [sg5] <;> norm_num

lemma hS5_ortho {V : Type} [Fintype V] [DecidableEq V] (b b' : V → Bool) :
    ∑ χ : V → Bool, hS5 χ b * hS5 χ b' = if b = b' then (2 : ℂ) ^ Fintype.card V else 0 := by
  have h1 : ∀ χ : V → Bool, hS5 χ b * hS5 χ b' = ∏ v, (sg5 (χ v && b v) * sg5 (χ v && b' v)) := by
    intro χ; simp only [hS5, ← Finset.prod_mul_distrib]
  simp_rw [h1]
  rw [sum_prod_pi (fun v c => sg5 (c && b v) * sg5 (c && b' v))]
  simp_rw [sum_sg5_pair]
  split_ifs with h
  · subst h; simp
  · obtain ⟨v, hv⟩ : ∃ v, b v ≠ b' v := by
      by_contra hc; push_neg at hc; exact h (funext hc)
    exact Finset.prod_eq_zero (Finset.mem_univ v) (by simp [hv])

lemma hS5_ortho' {V : Type} [Fintype V] [DecidableEq V] (χ χ' : V → Bool) :
    ∑ b : V → Bool, hS5 χ b * hS5 χ' b = if χ = χ' then (2 : ℂ) ^ Fintype.card V else 0 := by
  simp_rw [hS5_comm χ, hS5_comm χ']
  exact hS5_ortho χ χ'

lemma hS5_flip {V : Type} [Fintype V] [DecidableEq V] (χ b : V → Bool) (s : V) :
    hS5 χ (Function.update b s (!b s)) = sg5 (χ s) * hS5 χ b := by
  unfold hS5
  rw [Fintype.prod_eq_mul_prod_compl s, Fintype.prod_eq_mul_prod_compl s (fun v => sg5 (χ v && b v))]
  rw [Function.update_self]
  have hrest : ∏ v ∈ ({s}ᶜ : Finset V), sg5 (χ v && Function.update b s (!b s) v) =
      ∏ v ∈ ({s}ᶜ : Finset V), sg5 (χ v && b v) := by
    refine Finset.prod_congr rfl fun v hv => ?_
    rw [Function.update_of_ne (by simpa using hv)]
  rw [hrest, ← mul_assoc]
  congr 1
  cases χ s <;> cases b s <;> simp [sg5]

/-! ### Pass 5: the left eigen relation of the per-site maps in the readers' x basis -/

variable {M V : Type} [Fintype M] [DecidableEq M] [Fintype V] [DecidableEq V] {N : ℕ}

/-- `X` acts on the reader character `χ` as the mode operator `Y χ`. -/
def LES (X : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)
    (Y : (V → Bool) → Matrix (Fin N → M) (Fin N → M) ℂ) : Prop :=
  ∀ χ f g b', ∑ b, hS5 χ b * X (f, b) (g, b') = Y χ f g * hS5 χ b'

lemma LES_mul {X X' : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ}
    {Y Y' : (V → Bool) → Matrix (Fin N → M) (Fin N → M) ℂ} (h : LES X Y) (h' : LES X' Y') :
    LES (X * X') (fun χ => Y χ * Y' χ) := by
  intro χ f g b'
  have e1 : ∑ b, hS5 χ b * (X * X') (f, b) (g, b') =
      ∑ q : Fin N → M, ∑ c : V → Bool, (∑ b, hS5 χ b * X (f, b) (q, c)) * X' (q, c) (g, b') := by
    simp only [Matrix.mul_apply, Fintype.sum_prod_type, Finset.mul_sum, Finset.sum_mul]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun q _ => ?_
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun c _ => Finset.sum_congr rfl fun b _ => by ring
  rw [e1]
  simp_rw [h χ f]
  have e2 : ∀ q : Fin N → M, ∑ c : V → Bool, Y χ f q * hS5 χ c * X' (q, c) (g, b') =
      Y χ f q * (Y' χ q g * hS5 χ b') := by
    intro q
    rw [← h' χ q g b', Finset.mul_sum]
    exact Finset.sum_congr rfl fun c _ => by ring
  simp_rw [e2]
  rw [Matrix.mul_apply, Finset.sum_mul]
  exact Finset.sum_congr rfl fun q _ => by ring

lemma LES_one : LES (1 : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) (fun _ => 1) := by
  intro χ f g b'
  simp only [Matrix.one_apply, Prod.mk.injEq, mul_ite, mul_one, mul_zero, ite_and]
  by_cases hfg : f = g
  · simp [hfg]
  · simp [hfg]

lemma LES_siteLift (e : M ≃ M) :
    LES (siteLift e : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ) (fun _ => liftMat e) := by
  intro χ f g b'
  simp only [siteLift, liftMat, Prod.mk.injEq, mul_ite, mul_one, mul_zero, ite_and]
  by_cases hfg : f = liftIdx e g
  · simp [hfg]
  · simp [hfg]

/-- The one-occupant read with a reader sign `σ` attached to the input mode. -/
def rG5 (A : Matrix M M ℂ) (θ : ℝ) (σ : M → ℂ) : Matrix M M ℂ := fun m m' =>
  (if m = m' then 1 else 0) - (1 - Real.cos θ : ℂ) * (A * A) m m' - I * (Real.sin θ : ℂ) * σ m' * A m m'

/-- A mode operator on occupant `i` alone. -/
def onI5 (i : Fin N) (r : Matrix M M ℂ) : Matrix (Fin N → M) (Fin N → M) ℂ :=
  piT (Function.update (fun _ => (1 : Matrix M M ℂ)) i r)

lemma onI5_apply (i : Fin N) (r : Matrix M M ℂ) (f g : Fin N → M) :
    onI5 i r f g = if ∀ j, j ≠ i → f j = g j then r (f i) (g i) else 0 := by
  unfold onI5 piT
  split_ifs with h
  · rw [Finset.prod_eq_single i]
    · simp
    · intro j _ hj
      rw [Function.update_of_ne hj, Matrix.one_apply, if_pos (h j hj)]
    · intro h'; exact absurd (Finset.mem_univ _) h'
  · push_neg at h
    obtain ⟨j, hj, hne⟩ := h
    apply Finset.prod_eq_zero (Finset.mem_univ j)
    rw [Function.update_of_ne hj, Matrix.one_apply, if_neg hne]

lemma LES_siteReadOne (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) (i : Fin N) :
    LES (siteReadOne A θ site i) (fun χ => onI5 i (rG5 A θ (fun m => sg5 (χ (site m))))) := by
  intro χ f g b'
  dsimp only
  rw [onI5_apply]
  set s := site (g i) with hs
  by_cases hfg : ∀ j, j ≠ i → f j = g j
  · rw [if_pos hfg]
    have hne : b' ≠ Function.update b' s (!b' s) := by
      intro h; have := congrFun h s; simp at this
    rw [Fintype.sum_eq_add b' (Function.update b' s (!b' s)) hne]
    · rw [hS5_flip]
      have hffg : (f = g) ↔ f i = g i := by
        constructor
        · intro h; rw [h]
        · intro h; funext j; by_cases hj : j = i
          · rw [hj]; exact h
          · exact hfg j hj
      unfold siteReadOne
      dsimp only
      rw [← hs, if_pos (And.intro hfg (fun v _ => rfl)),
        if_pos (And.intro hfg (fun v hv => Function.update_of_ne hv _ _))]
      have hb1 : (Function.update b' s (!b' s) = b') ↔ False := by
        constructor
        · intro h; exact hne h.symm
        · intro h; exact h.elim
      simp only [hb1, and_false, if_false, if_true, and_true, Function.update_self]
      have hb2 : ((!b' s) = b' s) ↔ False := by cases b' s <;> simp
      simp only [hb2, if_false, rG5, hffg]
      simp only [Prod.mk.injEq, hb1, hffg, and_true, and_false, if_false]
      ring
    · intro b hb
      simp only [siteReadOne, ← hs]
      rw [if_neg, mul_zero]
      rintro ⟨_, h2⟩
      apply hb.2
      funext v
      by_cases hv : v = s
      · subst hv
        rw [Function.update_self]
        have : b (site (g i)) ≠ b' (site (g i)) := by
          intro h3; apply hb.1; funext w
          by_cases hw : w = site (g i)
          · rw [hw]; exact h3
          · exact h2 w hw
        cases hb' : b' (site (g i)) <;> cases hbb : b (site (g i)) <;> simp_all
      · rw [Function.update_of_ne hv]; exact h2 v hv
  · rw [if_neg hfg, zero_mul]
    refine Finset.sum_eq_zero fun b _ => ?_
    simp only [siteReadOne]
    rw [if_neg (fun h => hfg h.1), mul_zero]

lemma LES_list (F : Fin N → Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)
    (G : Fin N → (V → Bool) → Matrix (Fin N → M) (Fin N → M) ℂ) (h : ∀ i, LES (F i) (G i))
    (l : List (Fin N)) : LES ((l.map F).prod) (fun χ => (l.map (fun i => G i χ)).prod) := by
  induction l with
  | nil => simpa using (LES_one (M := M) (V := V) (N := N))
  | cons i l ih =>
    simp only [List.map_cons, List.prod_cons]
    exact LES_mul (h i) ih

lemma list_prod_piT5 {α : Type} [Fintype α] [DecidableEq α] (r : Matrix α α ℂ) (l : List (Fin N)) (hl : l.Nodup) :
    (l.map (fun i => piT (Function.update (fun _ => (1 : Matrix α α ℂ)) i r))).prod =
      piT (fun j => if j ∈ l then r else 1) := by
  induction l with
  | nil => simpa using piT_one.symm
  | cons i l ih =>
    rw [List.nodup_cons] at hl
    rw [List.map_cons, List.prod_cons, ih hl.2, piT_mul]
    refine congrArg piT (funext fun j => ?_)
    by_cases hj : j = i
    · subst hj; simp [hl.1]
    · simp [Function.update_of_ne hj, hj]

lemma LES_siteFrameRead (A : Matrix M M ℂ) (θ : ℝ) (site : M → V) :
    LES (siteFrameRead A θ site : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ)
      (fun χ => piT (fun _ => rG5 A θ (fun m => sg5 (χ (site m))))) := by
  have h := LES_list (siteReadOne A θ site) (fun i χ => onI5 i (rG5 A θ (fun m => sg5 (χ (site m)))))
    (LES_siteReadOne A θ site) (List.finRange N)
  intro χ f g b'
  have e := h χ f g b'
  simp only [onI5] at e
  rw [list_prod_piT5 _ _ (List.nodup_finRange N)] at e
  simpa [siteFrameRead] using e

/-- The one-walker travel matrix of the walk. -/
def Tm5 : Matrix WalkMode WalkMode ℂ := fun p q => if p = walkTravel q then 1 else 0

/-- The one-walker beat of the walk at the reader signs `σ` (a sign per input mode). -/
def uB5 (A : Matrix WalkMode WalkMode ℂ) (σ : WalkMode → ℂ) : Matrix WalkMode WalkMode ℂ :=
  (rG5 A (Real.pi / 12) σ * Tm5) * (rG5 A (Real.pi / 12) σ * Tm5) * (rG5 A (Real.pi / 12) σ * Tm5)

/-- The per-site beat at the sign pattern `χ` of the three site readers. -/
def uS5 (A : Matrix WalkMode WalkMode ℂ) (χ : Fin 3 → Bool) : Matrix WalkMode WalkMode ℂ :=
  uB5 A (fun m => sg5 (χ m.1))

lemma LES_walkBeatS (A : Matrix WalkMode WalkMode ℂ) :
    LES (walkBeatS (N := N) A) (fun χ => piT (fun _ => uS5 A χ)) := by
  have hF := LES_siteFrameRead (N := N) A (Real.pi / 12) (Prod.fst : WalkMode → Fin 3)
  have hL := LES_siteLift (N := N) (V := Fin 3) walkTravel
  have h1 := LES_mul hF hL
  have h3 := LES_mul (LES_mul h1 h1) h1
  intro χ f g b'
  have e := h3 χ f g b'
  have hP : piT (fun _ : Fin N => rG5 A (Real.pi / 12) (fun m => sg5 (χ m.1))) * liftMat walkTravel =
      piT (fun _ => rG5 A (Real.pi / 12) (fun m => sg5 (χ m.1)) * Tm5) := by
    rw [liftMat_piT]; exact piT_mul _ _
  refine e.trans (congrArg (fun Y : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ => Y f g * hS5 χ b') ?_)
  refine (congrArg (fun Y => Y * Y * Y) hP).trans ?_
  rw [piT_mul, piT_mul]; rfl

/-! ### Pass 5: the kept per-site coefficient from the left eigen relation -/

lemma col_of_LES {X : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ}
    {Y : (V → Bool) → Matrix (Fin N → M) (Fin N → M) ℂ} (h : LES X Y) (x f : Fin N → M) (b : V → Bool) :
    X (x, b) (f, fun _ => false) = ((2 : ℂ) ^ Fintype.card V)⁻¹ * ∑ χ, hS5 χ b * Y χ x f := by
  have e : ∀ χ, Y χ x f = ∑ b'', hS5 χ b'' * X (x, b'') (f, fun _ => false) := by
    intro χ; rw [← mul_one (Y χ x f), ← hS5_false χ, ← h χ x f]
  symm
  calc ((2 : ℂ) ^ Fintype.card V)⁻¹ * ∑ χ, hS5 χ b * Y χ x f
      = ((2 : ℂ) ^ Fintype.card V)⁻¹ * ∑ b'', (∑ χ, hS5 χ b * hS5 χ b'') * X (x, b'') (f, fun _ => false) := by
        congr 1
        simp_rw [e, Finset.mul_sum, Finset.sum_mul]
        rw [Finset.sum_comm]
        exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring
    _ = X (x, b) (f, fun _ => false) := by
        simp_rw [hS5_ortho, ite_mul, zero_mul, Finset.sum_ite_eq, Finset.mem_univ, if_true]
        rw [← mul_assoc, inv_mul_cancel₀ (pow_ne_zero _ two_ne_zero), one_mul]

lemma star_inv_two_pow (n : ℕ) : star (((2 : ℂ) ^ n)⁻¹) = ((2 : ℂ) ^ n)⁻¹ := by
  simp

lemma WS_of_LES {X : Matrix ((Fin N → M) × (V → Bool)) ((Fin N → M) × (V → Bool)) ℂ}
    {Y : (V → Bool) → Matrix (Fin N → M) (Fin N → M) ℂ} (h : LES X Y) (x y f g : Fin N → M) :
    WS X x y f g = ((2 : ℂ) ^ Fintype.card V)⁻¹ * ∑ χ, Y χ x f * star (Y χ y g) := by
  set c : ℂ := ((2 : ℂ) ^ Fintype.card V)⁻¹ with hc
  have hb : ∀ b : V → Bool, X (x, b) (f, fun _ => false) * star (X (y, b) (g, fun _ => false)) =
      c * c * ∑ χ, ∑ χ', (hS5 χ b * hS5 χ' b) * (Y χ x f * star (Y χ' y g)) := by
    intro b
    rw [col_of_LES h x f b, col_of_LES h y g b, star_mul', star_sum, star_inv_two_pow, ← hc]
    simp_rw [star_mul', star_hS5]
    rw [mul_mul_mul_comm, Finset.sum_mul_sum]
    congr 1
    exact Finset.sum_congr rfl fun _ _ => Finset.sum_congr rfl fun _ _ => by ring
  unfold WS
  simp_rw [hb]
  rw [← Finset.mul_sum, Finset.sum_comm]
  have e2 : ∀ χ : V → Bool, ∑ χ' : V → Bool, ∑ b : V → Bool, (hS5 χ b * hS5 χ' b) * (Y χ x f * star (Y χ' y g)) =
      (2 : ℂ) ^ Fintype.card V * (Y χ x f * star (Y χ y g)) := by
    intro χ
    simp_rw [← Finset.sum_mul, hS5_ortho', ite_mul, zero_mul, Finset.sum_ite_eq, Finset.mem_univ, if_true]
  rw [Finset.sum_congr rfl fun χ _ => (Finset.sum_comm.trans (e2 χ)), ← Finset.mul_sum, ← mul_assoc, hc,
    mul_assoc (((2 : ℂ) ^ Fintype.card V)⁻¹), inv_mul_cancel₀ (pow_ne_zero _ two_ne_zero), mul_one]

local notation "pp" => ((1 / Real.sqrt 3 : ℝ) : ℂ)
local notation "qq" => ((Real.sqrt (2 / 3) : ℝ) : ℂ)

lemma cos_pi12_R : Real.cos (Real.pi / 12) = (Real.sqrt 2 * Real.sqrt 3 + Real.sqrt 2) / 4 := by
  have h : Real.pi / 12 = Real.pi / 4 - Real.pi / 6 := by ring
  rw [h, Real.cos_sub, Real.cos_pi_div_four, Real.cos_pi_div_six, Real.sin_pi_div_four, Real.sin_pi_div_six]
  ring

lemma sin_pi12_R : Real.sin (Real.pi / 12) = (Real.sqrt 2 * Real.sqrt 3 - Real.sqrt 2) / 4 := by
  have h : Real.pi / 12 = Real.pi / 4 - Real.pi / 6 := by ring
  rw [h, Real.sin_sub, Real.cos_pi_div_four, Real.cos_pi_div_six, Real.sin_pi_div_four, Real.sin_pi_div_six]
  ring

lemma sqrt23_R : Real.sqrt (2 / 3) = Real.sqrt 2 * Real.sqrt 3 / 3 := by
  rw [Real.sqrt_div' _ (by norm_num : (0:ℝ) ≤ 3)]
  have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hp : 0 < Real.sqrt 3 := Real.sqrt_pos.2 (by norm_num)
  have h33 : Real.sqrt 3 * Real.sqrt 3 = 3 := Real.mul_self_sqrt (by norm_num)
  field_simp
  first | linear_combination h3 | linear_combination -h3 | linear_combination (Real.sqrt 2) * h33 | linear_combination (-Real.sqrt 2) * h33

lemma cos_pi12_C : ((Real.cos (Real.pi / 12) : ℝ) : ℂ) = 3 * qq * (1 + pp) / 4 := by
  have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hp : 0 < Real.sqrt 3 := Real.sqrt_pos.2 (by norm_num)
  have : Real.cos (Real.pi / 12) = 3 * Real.sqrt (2 / 3) * (1 + 1 / Real.sqrt 3) / 4 := by
    rw [cos_pi12_R, sqrt23_R]; field_simp
  rw [this]; push_cast; ring

lemma sin_pi12_C : ((Real.sin (Real.pi / 12) : ℝ) : ℂ) = 3 * qq * (1 - pp) / 4 := by
  have h3 : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hp : 0 < Real.sqrt 3 := Real.sqrt_pos.2 (by norm_num)
  have : Real.sin (Real.pi / 12) = 3 * Real.sqrt (2 / 3) * (1 - 1 / Real.sqrt 3) / 4 := by
    rw [sin_pi12_R, sqrt23_R]; field_simp
  rw [this]; push_cast; ring

lemma rG5_walkAll (θ : ℝ) (σ : WalkMode → ℂ) (m m' : WalkMode) :
    rG5 (classA .walkAll) θ σ m m' = (if m = m' then (Real.cos θ : ℂ) else 0) -
      I * (Real.sin θ : ℂ) * σ m' * classA .walkAll m m' := by
  rw [rG5, walkAll_sq, Matrix.one_apply]; split_ifs <;> ring

lemma mul_Tm5 (X : Matrix WalkMode WalkMode ℂ) (m a : WalkMode) : (X * Tm5) m a = X m (walkTravel a) := by
  rw [Matrix.mul_apply, Finset.sum_eq_single (walkTravel a)]
  · simp [Tm5]
  · intro b _ hb; simp [Tm5, hb]
  · intro h; exact absurd (Finset.mem_univ _) h


lemma pp2 : pp ^ 2 = 1 / 3 := by
  rw [← ofReal_pow, div_pow, Real.sq_sqrt (by norm_num : (0:ℝ) ≤ 3)]; push_cast; ring
lemma qq2 : qq ^ 2 = 2 / 3 := by
  rw [← ofReal_pow, Real.sq_sqrt (by norm_num : (0:ℝ) ≤ 2 / 3)]; push_cast; ring

lemma uB5_apply (A : Matrix WalkMode WalkMode ℂ) (σ : WalkMode → ℂ) (x a : WalkMode) :
    uB5 A σ x a = ∑ j, ∑ l, rG5 A (Real.pi / 12) σ x (walkTravel l) * rG5 A (Real.pi / 12) σ l (walkTravel j) *
      rG5 A (Real.pi / 12) σ j (walkTravel a) := by
  unfold uB5
  rw [Matrix.mul_apply]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [mul_Tm5, Matrix.mul_apply, Finset.sum_mul]
  refine Finset.sum_congr rfl fun l _ => ?_
  rw [mul_Tm5, mul_Tm5]

lemma pw5 (x c : ℂ) (h : x ^ 2 = c) : x ^ 3 = c * x ∧ x ^ 4 = c ^ 2 ∧ x ^ 5 = c ^ 2 * x ∧ x ^ 6 = c ^ 3 ∧
    x ^ 7 = c ^ 3 * x ∧ x ^ 8 = c ^ 4 := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_⟩ <;> rw [← h] <;> ring

lemma sg5_sq (b : Bool) : sg5 b ^ 2 = 1 := by cases b <;> simp [sg5]
lemma sg5_pow3 (b : Bool) : sg5 b ^ 3 = sg5 b := by cases b <;> norm_num [sg5]
lemma sg5_pow4 (b : Bool) : sg5 b ^ 4 = 1 := by cases b <;> norm_num [sg5]
lemma I_pow3' : I ^ 3 = -I := by rw [pow_three, ← mul_assoc, I_mul_I]; ring
lemma I_pow4' : I ^ 4 = 1 := by rw [show (4 : ℕ) = 2 * 2 by rfl, pow_mul, I_sq]; norm_num

lemma classA_walkAll_apply (s s' : Fin 3) (t t' : Fin 2) :
    classA .walkAll (s, t) (s', t') = if s = s' then nAxis t t' else 0 := rfl

macro "u5_tac" : tactic => `(tactic| (
  unfold uS5
  rw [uB5_apply]
  simp only [rG5_walkAll]
  simp only [Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two, wt00, wt10, wt20, wt01,
    wt11, wt21, classA_walkAll_apply]
  try simp (config := {decide := true}) only [if_true, if_false, ↓reduceIte, Prod.mk.injEq, mul_zero, zero_mul,
    sub_zero, zero_sub, add_zero, zero_add, Fin.isValue]
  try simp only [nAxis_00, nAxis_01, nAxis_10, nAxis_11]
  rw [cos_pi12_C, sin_pi12_C]
  have h1 := pp2
  have h2 := qq2
  generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 ⊢
  generalize ((Real.sqrt (2 / 3) : ℝ) : ℂ) = q at h2 ⊢
  obtain ⟨p3, p4, p5, p6, p7, p8⟩ := pw5 p _ h1
  obtain ⟨q3, q4, q5, q6, q7, q8⟩ := pw5 q _ h2
  ring_nf
  try simp only [h1, p3, p4, p5, p6, p7, p8, h2, q3, q4, q5, q6, q7, q8, I_sq, I_pow3', I_pow4', sg5_sq, sg5_pow3,
    sg5_pow4]
  ring_nf
  ))

lemma u5_0_0 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 0) (0, 0) =
    (((9/16) * qq + (15/16) * pp * qq)) * 1 +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 0) +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 1) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((-5/48) * qq + (3/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_0_1 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 0) (0, 1) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 0) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_0_2 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 0) (1, 0) =
    (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_0_3 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 0) (1, 1) =
    (I * ((1/4) + (-5/12) * pp)) * sg5 (χ 1) +
      (I * ((-1/4) + (1/12) * pp)) * sg5 (χ 2) := by
  u5_tac

lemma u5_0_4 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 0) (2, 0) =
    (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 1) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 2) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) := by
  u5_tac

lemma u5_0_5 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 0) (2, 1) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 1) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_1_0 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 1) (0, 0) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 0) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_1_1 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 1) (0, 1) =
    (((9/16) * qq + (15/16) * pp * qq)) * 1 +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 0) +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 1) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((5/48) * qq + (-3/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_1_2 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 1) (1, 0) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 2) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_1_3 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 1) (1, 1) =
    (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 1) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 2) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) := by
  u5_tac

lemma u5_1_4 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 1) (2, 0) =
    (I * ((-1/4) + (1/12) * pp)) * sg5 (χ 1) +
      (I * ((1/4) + (-5/12) * pp)) * sg5 (χ 2) := by
  u5_tac

lemma u5_1_5 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (0, 1) (2, 1) =
    (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_2_0 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 0) (0, 0) =
    (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 0) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 2) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_2_1 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 0) (0, 1) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 2) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_2_2 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 0) (1, 0) =
    (((9/16) * qq + (15/16) * pp * qq)) * 1 +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 0) +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 1) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((-5/48) * qq + (3/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_2_3 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 0) (1, 1) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 1) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_2_4 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 0) (2, 0) =
    (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_2_5 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 0) (2, 1) =
    (I * ((-1/4) + (1/12) * pp)) * sg5 (χ 0) +
      (I * ((1/4) + (-5/12) * pp)) * sg5 (χ 2) := by
  u5_tac

lemma u5_3_0 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 1) (0, 0) =
    (I * ((1/4) + (-5/12) * pp)) * sg5 (χ 0) +
      (I * ((-1/4) + (1/12) * pp)) * sg5 (χ 2) := by
  u5_tac

lemma u5_3_1 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 1) (0, 1) =
    (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_3_2 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 1) (1, 0) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 1) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_3_3 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 1) (1, 1) =
    (((9/16) * qq + (15/16) * pp * qq)) * 1 +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 0) +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 1) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((5/48) * qq + (-3/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_3_4 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 1) (2, 0) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 0) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_3_5 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (1, 1) (2, 1) =
    (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 0) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 2) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_4_0 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 0) (0, 0) =
    (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_4_1 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 0) (0, 1) =
    (I * ((1/4) + (-5/12) * pp)) * sg5 (χ 0) +
      (I * ((-1/4) + (1/12) * pp)) * sg5 (χ 1) := by
  u5_tac

lemma u5_4_2 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 0) (1, 0) =
    (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 0) +
      (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 1) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_4_3 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 0) (1, 1) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 0) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_4_4 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 0) (2, 0) =
    (((9/16) * qq + (15/16) * pp * qq)) * 1 +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 0) +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 1) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((-1/16) * qq + (-3/16) * pp * qq)) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((-5/48) * qq + (3/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_4_5 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 0) (2, 1) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 2) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_5_0 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 1) (0, 0) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 1) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 0) * sg5 (χ 1) +
      (((-1/24) + (1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_5_1 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 1) (0, 1) =
    (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 0) +
      (I * ((5/24) * qq + (-3/8) * pp * qq)) * sg5 (χ 1) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_5_2 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 1) (1, 0) =
    (I * ((-1/4) + (1/12) * pp)) * sg5 (χ 0) +
      (I * ((1/4) + (-5/12) * pp)) * sg5 (χ 1) := by
  u5_tac

lemma u5_5_3 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 1) (1, 1) =
    (((-1/8) * qq + (1/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (I * ((-5/24) * qq + (3/8) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_5_4 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 1) (2, 0) =
    (I * ((-1/8) + (-1/8) * pp)) * sg5 (χ 2) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 0) * sg5 (χ 2) +
      (((1/24) + (-1/8) * pp)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((1/8) + (-5/24) * pp)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac

lemma u5_5_5 (χ : Fin 3 → Bool) : uS5 (classA .walkAll) χ (2, 1) (2, 1) =
    (((9/16) * qq + (15/16) * pp * qq)) * 1 +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 0) +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 1) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) +
      (I * ((1/16) * qq + (3/16) * pp * qq)) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 2) +
      (((-1/16) * qq + (1/16) * pp * qq)) * sg5 (χ 1) * sg5 (χ 2) +
      (I * ((5/48) * qq + (-3/16) * pp * qq)) * sg5 (χ 0) * sg5 (χ 1) * sg5 (χ 2) := by
  u5_tac



/-! ### Pass 5: kept, fresh and lone per site as sign-averaged product channels -/

/-- The sign-averaged product channel: occupant `i` carried by `u χ`, the same `χ` for all, averaged with weight
    `w`. -/
def KP5 {N : ℕ} (w : ℂ) (u : (Fin 3 → Bool) → Matrix WalkMode WalkMode ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ :=
  fun x y => ∑ f, ∑ g, ρ f g * (w * ∑ χ, (∏ i, u χ (x i) (f i)) * star (∏ i, u χ (y i) (g i)))

lemma keptS_walkBeatS5 {N : ℕ} (A : Matrix WalkMode WalkMode ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptS (walkBeatS A) ρ = KP5 (8 : ℂ)⁻¹ (uS5 A) ρ := by
  funext x y
  rw [keptS_eq_WS]
  unfold KP5
  refine Finset.sum_congr rfl fun f _ => Finset.sum_congr rfl fun g _ => ?_
  rw [WS_of_LES (LES_walkBeatS A)]
  simp only [piT, Fintype.card_fin]
  norm_num

/-- One per-site frame of the walk at the sign pattern `χ`. -/
def fS5 (A : Matrix WalkMode WalkMode ℂ) (χ : Fin 3 → Bool) : Matrix WalkMode WalkMode ℂ :=
  rG5 A (Real.pi / 12) (fun m => sg5 (χ m.1)) * Tm5

lemma LES_frame5 {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) :
    LES (siteFrameRead (N := N) A (Real.pi / 12) Prod.fst * siteLift walkTravel) (fun χ => piT (fun _ => fS5 A χ)) := by
  have h1 := LES_mul (LES_siteFrameRead (N := N) A (Real.pi / 12) (Prod.fst : WalkMode → Fin 3))
    (LES_siteLift (N := N) (V := Fin 3) walkTravel)
  intro χ f g b'
  have e := h1 χ f g b'
  have hP : piT (fun _ : Fin N => rG5 A (Real.pi / 12) (fun m => sg5 (χ m.1))) * liftMat walkTravel =
      piT (fun _ => rG5 A (Real.pi / 12) (fun m => sg5 (χ m.1)) * Tm5) := by
    rw [liftMat_piT]; exact piT_mul _ _
  exact e.trans (congrArg (fun Y : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ => Y f g * hS5 χ b') hP)

lemma keptS_frame5 {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    keptS (siteFrameRead (N := N) A (Real.pi / 12) Prod.fst * siteLift walkTravel) ρ = KP5 (8 : ℂ)⁻¹ (fS5 A) ρ := by
  funext x y
  rw [keptS_eq_WS]
  unfold KP5
  refine Finset.sum_congr rfl fun f _ => Finset.sum_congr rfl fun g _ => ?_
  rw [WS_of_LES (LES_frame5 A)]
  simp only [piT, Fintype.card_fin]
  norm_num

lemma freshS_walk5 {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    freshBeatS walkTravel walkTravel walkTravel A (Real.pi / 12) Prod.fst ρ =
      KP5 (8 : ℂ)⁻¹ (fS5 A) (KP5 (8 : ℂ)⁻¹ (fS5 A) (KP5 (8 : ℂ)⁻¹ (fS5 A) ρ)) := by
  unfold freshBeatS
  rw [keptS_frame5, keptS_frame5, keptS_frame5]

/-- The lone walker's kept per-site coefficient. -/
def CL5 (A : Matrix WalkMode WalkMode ℂ) (x y m m' : WalkMode) : ℂ :=
  (8 : ℂ)⁻¹ * ∑ χ, uS5 A χ x m * star (uS5 A χ y m')

lemma loneKS_eq5 (A : Matrix WalkMode WalkMode ℂ) (x : WalkMode) (b3 : Fin 3 → Bool) (m : WalkMode) :
    loneKS A (x, b3) m = walkBeatS (N := 1) A (![x], b3) (![m], fun _ => false) := by
  unfold loneKS
  rw [Matrix.mul_apply, Finset.sum_eq_single ((fun _ => m), fun _ => false)]
  · simp [attach0S, fun_eq_vec1]
  · intro q _ hq; simp [attach0S, hq]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma CL5_eq (A : Matrix WalkMode WalkMode ℂ) (x y m m' : WalkMode) :
    ∑ b3 : Fin 3 → Bool, loneKS A (x, b3) m * star (loneKS A (y, b3) m') = CL5 A x y m m' := by
  simp only [loneKS_eq5]
  have e := WS_of_LES (LES_walkBeatS (N := 1) A) ![x] ![y] ![m] ![m']
  unfold WS at e
  rw [e]
  simp only [piT, Fintype.card_fin, CL5, Fin.prod_univ_one, Matrix.cons_val_zero]
  norm_num

lemma loneCarriedS_eq5 {N : ℕ} (A : Matrix WalkMode WalkMode ℂ) (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    loneCarriedS A ρ = SP (CL5 A) ρ := by
  funext x y
  have key : ∀ f' g' : Fin N → WalkMode, ∑ b : Fin N → Fin 3 → Bool,
      (∏ i, loneKS A (x i, b i) (f' i)) * star (∏ i, loneKS A (y i, b i) (g' i)) =
      ∏ i, CL5 A (x i) (y i) (f' i) (g' i) := by
    intro f' g'
    simp_rw [← CL5_eq]
    rw [← sum_prod_pi (fun i (b3 : Fin 3 → Bool) => loneKS A (x i, b3) (f' i) * star (loneKS A (y i, b3) (g' i)))]
    refine Finset.sum_congr rfl (fun b _ => ?_)
    rw [star_prod_C, ← Finset.prod_mul_distrib]
  simp only [loneCarriedS, SP]
  simp_rw [← key, Finset.mul_sum]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun f' _ => ?_
  rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun g' _ => Finset.sum_congr rfl fun b _ => by ring

/-! ### Pass 5: tracing one occupant -/

/-- Trace occupant `0` out of a state of `n + 1` occupants. -/
def tr05 {n : ℕ} (X : Matrix (Fin (n + 1) → WalkMode) (Fin (n + 1) → WalkMode) ℂ) :
    Matrix (Fin n → WalkMode) (Fin n → WalkMode) ℂ :=
  fun x y => ∑ z, X (Fin.cons z x) (Fin.cons z y)

lemma sum_cons5 {n : ℕ} (F : (Fin (n + 1) → WalkMode) → ℂ) :
    ∑ f, F f = ∑ a, ∑ f' : Fin n → WalkMode, F (Fin.cons a f') := by
  rw [← (Fin.consEquiv fun _ : Fin (n + 1) => WalkMode).sum_comp, Fintype.sum_prod_type]
  rfl

lemma prod_cons5 {n : ℕ} (u : Matrix WalkMode WalkMode ℂ) (z a : WalkMode) (x f : Fin n → WalkMode) :
    ∏ i, u ((Fin.cons z x : Fin (n + 1) → WalkMode) i) ((Fin.cons a f : Fin (n + 1) → WalkMode) i) =
      u z a * ∏ i, u (x i) (f i) := by
  rw [Fin.prod_univ_succ]; simp

lemma tr05_KP5 {n : ℕ} (w : ℂ) (u : (Fin 3 → Bool) → Matrix WalkMode WalkMode ℂ)
    (hu : ∀ χ a b, ∑ z, u χ z a * star (u χ z b) = if a = b then 1 else 0)
    (ρ : Matrix (Fin (n + 1) → WalkMode) (Fin (n + 1) → WalkMode) ℂ) :
    tr05 (KP5 w u ρ) = KP5 w u (tr05 ρ) := by
  funext x y
  unfold tr05 KP5
  simp_rw [sum_cons5, prod_cons5]
  -- move the traced mode `z` innermost
  have inner : ∀ a f' b g', ∑ z, ρ (Fin.cons a f') (Fin.cons b g') * (w * ∑ χ,
      (u χ z a * ∏ i, u χ (x i) (f' i)) * star (u χ z b * ∏ i, u χ (y i) (g' i))) =
      if a = b then ρ (Fin.cons a f') (Fin.cons a g') * (w * ∑ χ,
        (∏ i, u χ (x i) (f' i)) * star (∏ i, u χ (y i) (g' i))) else 0 := by
    intro a f' b g'
    simp_rw [Finset.mul_sum]
    rw [Finset.sum_comm]
    have : ∀ χ, ∑ z, ρ (Fin.cons a f') (Fin.cons b g') * (w * ((u χ z a * ∏ i, u χ (x i) (f' i)) *
        star (u χ z b * ∏ i, u χ (y i) (g' i)))) = ρ (Fin.cons a f') (Fin.cons b g') * (w *
        ((∑ z, u χ z a * star (u χ z b)) * ((∏ i, u χ (x i) (f' i)) * star (∏ i, u χ (y i) (g' i))))) := by
      intro χ
      rw [Finset.sum_mul, Finset.mul_sum, Finset.mul_sum]
      refine Finset.sum_congr rfl fun z _ => ?_
      rw [star_mul']; ring
    simp_rw [this, hu]
    split_ifs with h
    · subst h; simp
    · simp
  calc ∑ z, ∑ a, ∑ f', ∑ b, ∑ g', ρ (Fin.cons a f') (Fin.cons b g') * (w * ∑ χ,
        (u χ z a * ∏ i, u χ (x i) (f' i)) * star (u χ z b * ∏ i, u χ (y i) (g' i)))
      = ∑ a, ∑ f', ∑ b, ∑ g', ∑ z, ρ (Fin.cons a f') (Fin.cons b g') * (w * ∑ χ,
        (u χ z a * ∏ i, u χ (x i) (f' i)) * star (u χ z b * ∏ i, u χ (y i) (g' i))) := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun a _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun f' _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun b _ => ?_
        rw [Finset.sum_comm]
    _ = ∑ a, ∑ f', ∑ g', ρ (Fin.cons a f') (Fin.cons a g') * (w * ∑ χ,
        (∏ i, u χ (x i) (f' i)) * star (∏ i, u χ (y i) (g' i))) := by
        refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun f' _ => ?_
        simp_rw [inner]
        rw [Finset.sum_comm]
        simp
    _ = _ := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun f' _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun g' _ => ?_
        rw [Finset.sum_mul]

lemma tr05_SP {n : ℕ} (C : WalkMode → WalkMode → WalkMode → WalkMode → ℂ)
    (hC : ∀ a b, ∑ z, C z z a b = if a = b then 1 else 0)
    (ρ : Matrix (Fin (n + 1) → WalkMode) (Fin (n + 1) → WalkMode) ℂ) :
    tr05 (SP C ρ) = SP C (tr05 ρ) := by
  funext x y
  unfold tr05 SP
  simp_rw [sum_cons5]
  have hp : ∀ (z a b : WalkMode) (f' g' : Fin n → WalkMode),
      ∏ i, C ((Fin.cons z x : Fin (n + 1) → WalkMode) i) ((Fin.cons z y : Fin (n + 1) → WalkMode) i)
        ((Fin.cons a f' : Fin (n + 1) → WalkMode) i) ((Fin.cons b g' : Fin (n + 1) → WalkMode) i) =
      C z z a b * ∏ i, C (x i) (y i) (f' i) (g' i) := by
    intro z a b f' g'; rw [Fin.prod_univ_succ]; simp
  simp_rw [hp]
  have inner : ∀ a f' b g', ∑ z, ρ (Fin.cons a f') (Fin.cons b g') * (C z z a b * ∏ i, C (x i) (y i) (f' i) (g' i)) =
      if a = b then ρ (Fin.cons a f') (Fin.cons a g') * ∏ i, C (x i) (y i) (f' i) (g' i) else 0 := by
    intro a f' b g'
    have : ∑ z, ρ (Fin.cons a f') (Fin.cons b g') * (C z z a b * ∏ i, C (x i) (y i) (f' i) (g' i)) =
        ρ (Fin.cons a f') (Fin.cons b g') * ((∑ z, C z z a b) * ∏ i, C (x i) (y i) (f' i) (g' i)) := by
      rw [Finset.sum_mul, Finset.mul_sum]
    rw [this, hC]
    split_ifs with h
    · subst h; simp
    · simp
  calc ∑ z, ∑ a, ∑ f', ∑ b, ∑ g', ρ (Fin.cons a f') (Fin.cons b g') * (C z z a b * ∏ i, C (x i) (y i) (f' i) (g' i))
      = ∑ a, ∑ f', ∑ b, ∑ g', ∑ z, ρ (Fin.cons a f') (Fin.cons b g') *
          (C z z a b * ∏ i, C (x i) (y i) (f' i) (g' i)) := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun a _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun f' _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun b _ => ?_
        rw [Finset.sum_comm]
    _ = ∑ a, ∑ f', ∑ g', ρ (Fin.cons a f') (Fin.cons a g') * ∏ i, C (x i) (y i) (f' i) (g' i) := by
        refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun f' _ => ?_
        simp_rw [inner]
        rw [Finset.sum_comm]
        simp
    _ = _ := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun f' _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun g' _ => ?_
        rw [Finset.sum_mul]

/-! ### Pass 5: the one-walker maps of the class `walkAll` are unitary -/

def colU5 (X : Matrix WalkMode WalkMode ℂ) : Prop := ∀ a b, ∑ z, X z a * star (X z b) = if a = b then 1 else 0

lemma colU5_mul {X Y : Matrix WalkMode WalkMode ℂ} (hX : colU5 X) (hY : colU5 Y) : colU5 (X * Y) := by
  unfold colU5 at hX hY ⊢
  intro a b
  have e : ∑ z, (X * Y) z a * star ((X * Y) z b) =
      ∑ k, ∑ l, (∑ z, X z l * star (X z k)) * (Y l a * star (Y k b)) := by
    simp only [Matrix.mul_apply, star_sum, star_mul', Finset.sum_mul, Finset.mul_sum]
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun k _ => ?_
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun l _ => ?_
    refine Finset.sum_congr rfl fun z _ => ?_
    ring
  have e' : ∑ k, ∑ l, (∑ z, X z l * star (X z k)) * (Y l a * star (Y k b)) =
      ∑ k, Y k a * star (Y k b) := by
    refine Finset.sum_congr rfl fun k _ => ?_
    simp only [hX, ite_mul, one_mul, zero_mul, Finset.sum_ite_eq', Finset.mem_univ, if_true]
  rw [e, e']
  exact hY a b

lemma colU5_Tm5 : colU5 Tm5 := by
  intro a b
  rw [Finset.sum_eq_single (walkTravel a)]
  · by_cases h : a = b
    · subst h; simp [Tm5]
    · have h' : walkTravel a ≠ walkTravel b := fun e => h (walkTravel.injective e)
      simp [Tm5, h, h']
  · intro z _ hz; simp [Tm5, hz]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma classA_walkAll_symm (a b : WalkMode) : classA .walkAll a b = classA .walkAll b a := by
  obtain ⟨s, t⟩ := a; obtain ⟨s', t'⟩ := b
  rw [classA_walkAll_apply, classA_walkAll_apply, nAxis_symm]
  by_cases h : s = s'
  · subst h; simp
  · simp [h, Ne.symm h]

lemma classA_walkAll_star (a b : WalkMode) : star (classA .walkAll a b) = classA .walkAll a b := by
  obtain ⟨s, t⟩ := a; obtain ⟨s', t'⟩ := b
  rw [classA_walkAll_apply]
  split_ifs
  · exact nAxis_star t t'
  · simp

lemma classA_walkAll_site (σ : Fin 3 → ℂ) (a b : WalkMode) :
    σ b.1 * classA .walkAll a b = σ a.1 * classA .walkAll a b := by
  obtain ⟨s, t⟩ := a; obtain ⟨s', t'⟩ := b
  rw [classA_walkAll_apply]
  split_ifs with h
  · simp only; rw [h]
  · simp

lemma classA_walkAll_sq_apply (a b : WalkMode) :
    ∑ z, classA .walkAll z a * classA .walkAll z b = if a = b then 1 else 0 := by
  have h := congrFun (congrFun walkAll_sq a) b
  rw [Matrix.mul_apply, Matrix.one_apply] at h
  rw [← h]
  exact Finset.sum_congr rfl fun z _ => by rw [classA_walkAll_symm z a]

lemma colU5_rG5 (χ : Fin 3 → Bool) :
    colU5 (rG5 (classA .walkAll) (Real.pi / 12) (fun m => sg5 (χ m.1))) := by
  intro a b
  have hcs : ((Real.cos (Real.pi / 12) : ℝ) : ℂ) ^ 2 + ((Real.sin (Real.pi / 12) : ℝ) : ℂ) ^ 2 = 1 := by
    rw [← ofReal_pow, ← ofReal_pow, ← ofReal_add, Real.cos_sq_add_sin_sq]; simp
  have key : ∀ z, rG5 (classA .walkAll) (Real.pi / 12) (fun m => sg5 (χ m.1)) z a *
      star (rG5 (classA .walkAll) (Real.pi / 12) (fun m => sg5 (χ m.1)) z b) =
      ((Real.cos (Real.pi / 12) : ℝ) : ℂ) ^ 2 * ((if z = a then 1 else 0) * (if z = b then 1 else 0)) +
      I * ((Real.sin (Real.pi / 12) : ℝ) : ℂ) * ((Real.cos (Real.pi / 12) : ℝ) : ℂ) *
        (sg5 (χ b.1) * ((if z = a then 1 else 0) * classA .walkAll z b)) -
      I * ((Real.sin (Real.pi / 12) : ℝ) : ℂ) * ((Real.cos (Real.pi / 12) : ℝ) : ℂ) *
        (sg5 (χ a.1) * (classA .walkAll z a * (if z = b then 1 else 0))) +
      ((Real.sin (Real.pi / 12) : ℝ) : ℂ) ^ 2 * (sg5 (χ a.1) * sg5 (χ b.1)) *
        (classA .walkAll z a * classA .walkAll z b) := by
    intro z
    rw [rG5_walkAll, rG5_walkAll]
    simp only [star_sub, star_mul', star_ite0, star_zero, Complex.star_def, Complex.conj_I, Complex.conj_ofReal]
    rw [show (starRingEnd ℂ) (sg5 (χ b.1)) = sg5 (χ b.1) from star_sg5 _,
      show (starRingEnd ℂ) (classA .walkAll z b) = classA .walkAll z b from classA_walkAll_star z b]
    split_ifs <;> ring_nf <;> simp only [I_sq] <;> ring
  simp_rw [key]
  rw [Finset.sum_add_distrib, Finset.sum_sub_distrib, Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum,
    ← Finset.mul_sum, ← Finset.mul_sum, ← Finset.mul_sum, ← Finset.mul_sum, classA_walkAll_sq_apply]
  have h1 : ∑ z : WalkMode, (if z = a then (1 : ℂ) else 0) * (if z = b then 1 else 0) = if a = b then 1 else 0 := by
    simp only [ite_mul, one_mul, zero_mul]; rw [Finset.sum_ite_eq']; simp
  have h2 : ∑ z : WalkMode, (if z = a then (1 : ℂ) else 0) * classA .walkAll z b = classA .walkAll a b := by
    simp only [ite_mul, one_mul, zero_mul]; rw [Finset.sum_ite_eq']; simp
  have h3 : ∑ z : WalkMode, classA .walkAll z a * (if z = b then (1 : ℂ) else 0) = classA .walkAll b a := by
    simp only [mul_ite, mul_one, mul_zero]; rw [Finset.sum_ite_eq']; simp
  rw [h1, h2, h3, classA_walkAll_symm b a, classA_walkAll_site (fun v => sg5 (χ v)) a b]
  split_ifs with h
  · subst h; rw [sg5_mul_self]; linear_combination hcs
  · ring

lemma colU5_uS5 (χ : Fin 3 → Bool) : colU5 (uS5 (classA .walkAll) χ) := by
  have h := colU5_mul (colU5_rG5 χ) colU5_Tm5
  exact colU5_mul (colU5_mul h h) h

lemma colU5_fS5 (χ : Fin 3 → Bool) : colU5 (fS5 (classA .walkAll) χ) := colU5_mul (colU5_rG5 χ) colU5_Tm5

lemma CL5_tr (a b : WalkMode) : ∑ z, CL5 (classA .walkAll) z z a b = if a = b then 1 else 0 := by
  unfold CL5
  rw [← Finset.mul_sum, Finset.sum_comm]
  simp_rw [colU5_uS5 _ a b]
  split_ifs <;> simp


/-! ### Pass 5: sums against a sector witness -/

lemma sectorProj_left5 {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (u f : Fin N → C) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) u f =
      (N.factorial : ℂ)⁻¹ * ∑ π : Equiv.Perm (Fin N), signC ε π * (if u = relabel π f then 1 else 0) := by
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, relabelMat, smul_eq_mul]

lemma sectorProj_right5 {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (g v : Fin N → C) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) g v =
      (N.factorial : ℂ)⁻¹ * ∑ π : Equiv.Perm (Fin N), signC ε π * (if v = relabel π g then 1 else 0) := by
  have h := congrFun (congrFun (sectorProj_conjTranspose (C := C) (N := N) ε) g) v
  rw [Matrix.conjTranspose_apply] at h
  rw [← h, sectorProj_left5, star_mul', star_sum]
  simp only [star_mul', star_signC, star_ite0, star_one, star_zero, star_inv₀, star_natCast]

lemma sum_left5 {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (f : Fin N → C) (K : (Fin N → C) → ℂ) :
    ∑ u, (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) u f * K u =
      (N.factorial : ℂ)⁻¹ * ∑ π : Equiv.Perm (Fin N), signC ε π * K (relabel π f) := by
  simp only [sectorProj_left5, Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun π _ => ?_
  simp only [mul_ite, ite_mul, mul_one, mul_zero, zero_mul]
  rw [Finset.sum_ite_eq']
  simp only [Finset.mem_univ, if_true]
  ring

lemma sum_right5 {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (g : Fin N → C) (K : (Fin N → C) → ℂ) :
    ∑ v, (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) g v * K v =
      (N.factorial : ℂ)⁻¹ * ∑ π : Equiv.Perm (Fin N), signC ε π * K (relabel π g) := by
  simp only [sectorProj_right5, Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun π _ => ?_
  simp only [mul_ite, ite_mul, mul_one, mul_zero, zero_mul]
  rw [Finset.sum_ite_eq']
  simp only [Finset.mem_univ, if_true]
  ring

lemma sum_PEP5 {C : Type} [Fintype C] [DecidableEq C] {N : ℕ} (ε : Sign) (f g : Fin N → C)
    (H : (Fin N → C) → (Fin N → C) → ℂ) :
    ∑ u, ∑ v, (sectorProj ε * Matrix.single f g 1 * sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) u v * H u v =
      ((N.factorial : ℂ)⁻¹) ^ 2 * ∑ π : Equiv.Perm (Fin N), ∑ σ : Equiv.Perm (Fin N),
        signC ε π * signC ε σ * H (relabel π f) (relabel σ g) := by
  simp only [PEP_apply]
  have e1 : ∀ u, ∑ v, (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) u f * sectorProj ε g v * H u v =
      (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) u f *
        ((N.factorial : ℂ)⁻¹ * ∑ σ : Equiv.Perm (Fin N), signC ε σ * H u (relabel σ g)) := by
    intro u
    rw [← sum_right5 ε g (H u), Finset.mul_sum]
    exact Finset.sum_congr rfl fun v _ => by ring
  simp_rw [e1]
  rw [sum_left5 ε f (fun u => (N.factorial : ℂ)⁻¹ * ∑ σ : Equiv.Perm (Fin N), signC ε σ * H u (relabel σ g))]
  simp only [Finset.mul_sum]
  refine Finset.sum_congr rfl fun π _ => Finset.sum_congr rfl fun σ _ => ?_
  ring

lemma sum_perm2 (F : Equiv.Perm (Fin 2) → ℂ) : ∑ π, F π = F 1 + F (Equiv.swap 0 1) := by
  rw [show (Finset.univ : Finset (Equiv.Perm (Fin 2))) = {1, Equiv.swap 0 1} from by decide,
    Finset.sum_pair (by decide)]

lemma relabel_one5 {C : Type} {N : ℕ} (f : Fin N → C) : relabel 1 f = f := by
  funext i; rfl

lemma relabel_swap5 {C : Type} (a b : C) : relabel (Equiv.swap (0 : Fin 2) 1) ![a, b] = ![b, a] := by
  funext i; fin_cases i <;> rfl

lemma signC_one5 {N : ℕ} (ε : Sign) : signC ε (1 : Equiv.Perm (Fin N)) = 1 := by
  cases ε <;> simp [signC]

lemma signC_swap5 (ε : Sign) : signC ε (Equiv.swap (0 : Fin 2) 1) = (match ε with | .plus => 1 | .minus => -1) := by
  cases ε <;> simp [signC, Equiv.Perm.sign_swap]

/-- The kept per-site coefficient of the class `walkAll`. -/
def W5 {N : ℕ} (x y f g : Fin N → WalkMode) : ℂ :=
  (8 : ℂ)⁻¹ * ∑ χ, (∏ i, uS5 (classA .walkAll) χ (x i) (f i)) * star (∏ i, uS5 (classA .walkAll) χ (y i) (g i))

lemma KP5_eq_W5 {N : ℕ} (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (x y : Fin N → WalkMode) :
    KP5 (8 : ℂ)⁻¹ (uS5 (classA .walkAll)) ρ x y = ∑ f, ∑ g, ρ f g * W5 x y f g := rfl

macro "val5_tac" : tactic => `(tactic| (
  simp only [W5, CL5, Fin.prod_univ_two, Fin.prod_univ_three, Fin.prod_univ_one, Matrix.cons_val_zero,
    Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons]
  simp only [u5_0_0, u5_0_1, u5_0_2, u5_0_3, u5_0_4, u5_0_5, u5_1_0, u5_1_1, u5_1_2, u5_1_3, u5_1_4, u5_1_5,
    u5_2_0, u5_2_1, u5_2_2, u5_2_3, u5_2_4, u5_2_5, u5_3_0, u5_3_1, u5_3_2, u5_3_3, u5_3_4, u5_3_5,
    u5_4_0, u5_4_1, u5_4_2, u5_4_3, u5_4_4, u5_4_5, u5_5_0, u5_5_1, u5_5_2, u5_5_3, u5_5_4, u5_5_5]
  rw [sum_bool3]
  simp only [Fintype.sum_bool, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
    Matrix.tail_cons, sg5_true, sg5_false]
  simp only [star_add, star_mul', star_neg, star_sub, star_one, Complex.star_def, _root_.map_add, _root_.map_mul, _root_.map_neg,
    _root_.map_sub, Complex.conj_I, Complex.conj_ofReal, _root_.map_one, map_ofNat, map_div₀, map_inv₀]
  have h1 := pp2
  have h2 := qq2
  generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 ⊢
  generalize ((Real.sqrt (2 / 3) : ℝ) : ℂ) = q at h2 ⊢
  obtain ⟨p3, p4, p5, p6, p7, p8⟩ := pw5 p _ h1
  obtain ⟨q3, q4, q5, q6, q7, q8⟩ := pw5 q _ h2
  ring_nf
  try simp only [h1, p3, p4, p5, p6, p7, p8, h2, q3, q4, q5, q6, q7, q8, I_sq, I_pow3', I_pow4']
  try ring_nf))

/-! ### Pass 5: `site_walk_not_lone` at the class `walkAll`, N = 2 -/

def swx2 : Fin 2 → WalkMode := ![(1, 1), (2, 0)]
def swy2 : Fin 2 → WalkMode := ![(0, 0), (2, 1)]
def swf2 : Fin 2 → WalkMode := ![(0, 0), (0, 1)]
def swg2 : Fin 2 → WalkMode := ![(1, 0), (1, 1)]

lemma sw_W1 : W5 swx2 swy2 ![(0, 0), (0, 1)] ![(1, 0), (1, 1)] = (-821/46656) + (79/2592) * pp := by
  simp only [swx2, swy2]; val5_tac
lemma sw_W2 : W5 swx2 swy2 ![(0, 0), (0, 1)] ![(1, 1), (1, 0)] = (155/5832) + (-5/108) * pp := by
  simp only [swx2, swy2]; val5_tac
lemma sw_W3 : W5 swx2 swy2 ![(0, 1), (0, 0)] ![(1, 0), (1, 1)] = (499/46656) + (-1/54) * pp := by
  simp only [swx2, swy2]; val5_tac
lemma sw_W4 : W5 swx2 swy2 ![(0, 1), (0, 0)] ![(1, 1), (1, 0)] = (-821/46656) + (79/2592) * pp := by
  simp only [swx2, swy2]; val5_tac

lemma sw_C1 : CL5 (classA .walkAll) (1, 1) (0, 0) (0, 0) (1, 0) = 0 := by val5_tac
lemma sw_C2 : CL5 (classA .walkAll) (1, 1) (0, 0) (0, 0) (1, 1) = (7/108) + (-1/24) * pp := by val5_tac
lemma sw_C3 : CL5 (classA .walkAll) (2, 0) (2, 1) (0, 1) (1, 0) = (-4/27) + (1/4) * pp := by val5_tac
lemma sw_C4 : CL5 (classA .walkAll) (1, 1) (0, 0) (0, 1) (1, 0) = (-13/216) + (5/48) * pp := by val5_tac
lemma sw_C5 : CL5 (classA .walkAll) (2, 0) (2, 1) (0, 0) (1, 1) = (-13/216) + (5/48) * pp := by val5_tac
lemma sw_C6 : CL5 (classA .walkAll) (1, 1) (0, 0) (0, 1) (1, 1) = 0 := by val5_tac

lemma lin_p_ne (p : ℂ) (hp : p ^ 2 = 1 / 3) (a b : ℚ) (h3 : 3 * a ^ 2 ≠ b ^ 2) : (a : ℂ) + (b : ℂ) * p ≠ 0 := by
  intro h
  apply h3
  have e : ((3 * a ^ 2 : ℚ) : ℂ) = ((b ^ 2 : ℚ) : ℂ) := by
    push_cast
    have ha : (a : ℂ) = -((b : ℂ) * p) := by linear_combination h
    rw [ha]
    linear_combination (3 * (b : ℂ) ^ 2) * hp
  exact_mod_cast e

lemma fact2_C : ((Nat.factorial 2 : ℕ) : ℂ) = 2 := by norm_num [Nat.factorial]
lemma fact3_C : ((Nat.factorial 3 : ℕ) : ℂ) = 6 := by norm_num [Nat.factorial]

/-- **`site_walk_not_lone` at the class `walkAll`, N = 2** (both signs). -/
theorem site_walk_not_lone_walkAll2 (ε : Sign) :
    ∃ ρ : Matrix (Fin 2 → WalkMode) (Fin 2 → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkAll)) ρ ≠ loneCarriedS (classA .walkAll) ρ := by
  refine ⟨sectorProj ε * Matrix.single swf2 swg2 1 * sectorProj ε, PEP_idem ε _ _, fun h => ?_⟩
  have e := congrFun (congrFun h swx2) swy2
  rw [keptS_walkBeatS5, loneCarriedS_eq5, KP5_eq_W5] at e
  simp only [SP] at e
  rw [sum_PEP5 ε swf2 swg2 (fun u v => W5 swx2 swy2 u v),
    sum_PEP5 ε swf2 swg2 (fun u v => ∏ i, CL5 (classA .walkAll) (swx2 i) (swy2 i) (u i) (v i))] at e
  simp only [sum_perm2, relabel_one5, swf2, swg2, relabel_swap5, signC_one5, signC_swap5, fact2_C] at e
  rw [sw_W1, sw_W2, sw_W3, sw_W4] at e
  simp only [Fin.prod_univ_two, swx2, swy2, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons] at e
  rw [sw_C1, sw_C2, sw_C3, sw_C4, sw_C5, sw_C6] at e
  have h1 := pp2
  generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 e
  cases ε
  · exact lin_p_ne p h1 (1477/746496) (-71/20736) (by norm_num)
      (by push_cast; linear_combination e + (1 / 9216 : ℂ) * h1)
  · exact lin_p_ne p h1 (-4871/248832) (703/20736) (by norm_num)
      (by push_cast; linear_combination e - (1 / 9216 : ℂ) * h1)

/-! ### Pass 5: the three-occupant witness through the trace of one occupant -/

lemma sum_tr05 {n : ℕ} (ρ : Matrix (Fin (n + 1) → WalkMode) (Fin (n + 1) → WalkMode) ℂ)
    (H : (Fin n → WalkMode) → (Fin n → WalkMode) → ℂ) :
    ∑ u, ∑ v, tr05 ρ u v * H u v =
      ∑ U, ∑ V, ρ U V * (if U 0 = V 0 then H (Fin.tail U) (Fin.tail V) else 0) := by
  symm
  calc ∑ U, ∑ V, ρ U V * (if U 0 = V 0 then H (Fin.tail U) (Fin.tail V) else 0)
      = ∑ a, ∑ u, ∑ b, ∑ v, ρ (Fin.cons a u) (Fin.cons b v) * (if a = b then H u v else 0) := by
        rw [sum_cons5]
        refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun u _ => ?_
        rw [sum_cons5]
        simp only [Fin.cons_zero, Fin.tail_cons]
    _ = ∑ a, ∑ u, ∑ v, ρ (Fin.cons a u) (Fin.cons a v) * H u v := by
        refine Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun u _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun v _ => ?_
        simp only [mul_ite, mul_zero]
        rw [Finset.sum_ite_eq]; simp
    _ = ∑ u, ∑ v, tr05 ρ u v * H u v := by
        simp only [tr05, Finset.sum_mul]
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun u _ => ?_
        rw [Finset.sum_comm]
lemma sum_tr05_3 (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ)
    (H : (Fin 2 → WalkMode) → (Fin 2 → WalkMode) → ℂ) :
    ∑ u, ∑ v, tr05 (n := 2) ρ u v * H u v =
      ∑ U : Fin 3 → WalkMode, ∑ V : Fin 3 → WalkMode, ρ U V * (if U 0 = V 0 then H (Fin.tail U) (Fin.tail V) else 0) :=
  sum_tr05 ρ H

lemma perm3_univ : (Finset.univ : Finset (Equiv.Perm (Fin 3))) =
    {1, Equiv.swap 0 1, Equiv.swap 0 2, Equiv.swap 1 2, Equiv.swap 0 1 * Equiv.swap 0 2,
      Equiv.swap 0 2 * Equiv.swap 0 1} := by decide

lemma sum_perm3 (F : Equiv.Perm (Fin 3) → ℂ) : ∑ π, F π = F 1 + (F (Equiv.swap 0 1) + (F (Equiv.swap 0 2) +
    (F (Equiv.swap 1 2) + (F (Equiv.swap 0 1 * Equiv.swap 0 2) + F (Equiv.swap 0 2 * Equiv.swap 0 1))))) := by
  rw [perm3_univ, Finset.sum_insert (by decide), Finset.sum_insert (by decide), Finset.sum_insert (by decide),
    Finset.sum_insert (by decide), Finset.sum_pair (by decide)]

section R3
variable {α : Type} (a b c : α)
lemma rl3_1 : relabel (1 : Equiv.Perm (Fin 3)) ![a, b, c] = ![a, b, c] := by funext i; fin_cases i <;> rfl
lemma rl3_01 : relabel (Equiv.swap (0 : Fin 3) 1) ![a, b, c] = ![b, a, c] := by funext i; fin_cases i <;> rfl
lemma rl3_02 : relabel (Equiv.swap (0 : Fin 3) 2) ![a, b, c] = ![c, b, a] := by funext i; fin_cases i <;> rfl
lemma rl3_12 : relabel (Equiv.swap (1 : Fin 3) 2) ![a, b, c] = ![a, c, b] := by funext i; fin_cases i <;> rfl
lemma rl3_c1 : relabel (Equiv.swap (0 : Fin 3) 1 * Equiv.swap 0 2) ![a, b, c] = ![b, c, a] := by
  funext i; fin_cases i <;> rfl
lemma rl3_c2 : relabel (Equiv.swap (0 : Fin 3) 2 * Equiv.swap 0 1) ![a, b, c] = ![c, a, b] := by
  funext i; fin_cases i <;> rfl
lemma tail3 : Fin.tail (![a, b, c] : Fin 3 → α) = ![b, c] := by funext i; fin_cases i <;> rfl
end R3

lemma signC_swap12 (ε : Sign) : signC ε (Equiv.swap (1 : Fin 3) 2) = (match ε with | .plus => 1 | .minus => -1) := by
  cases ε <;> simp [signC, Equiv.Perm.sign_swap]

/-- The functional of a three-occupant sector witness with a spectator `m` in occupant `0`, read after tracing
    occupant `0`: the two-occupant witness's functional, scaled by `1/9`. -/
lemma sum_tr05_PEP3 (ε : Sign) (m a b c d : WalkMode) (hma : m ≠ a) (hmb : m ≠ b) (hmc : m ≠ c) (hmd : m ≠ d)
    (hac : a ≠ c) (had : a ≠ d) (hbc : b ≠ c) (hbd : b ≠ d)
    (H : (Fin 2 → WalkMode) → (Fin 2 → WalkMode) → ℂ) :
    ∑ u, ∑ v, tr05 (n := 2) (sectorProj ε * Matrix.single ![m, a, b] ![m, c, d] 1 * sectorProj ε :
      Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) u v * H u v =
      (36 : ℂ)⁻¹ * (H ![a, b] ![c, d] + signC ε (Equiv.swap (0 : Fin 2) 1) * H ![a, b] ![d, c] +
        signC ε (Equiv.swap (0 : Fin 2) 1) * H ![b, a] ![c, d] + H ![b, a] ![d, c]) := by
  rw [sum_tr05_3, sum_PEP5]
  simp only [sum_perm3]
  simp only [rl3_1, rl3_01, rl3_02, rl3_12, rl3_c1, rl3_c2, tail3, Matrix.cons_val_zero, fact3_C]
  simp only [hma, hmb, hmc, hmd, hac, had, hbc, hbd, hma.symm, hmb.symm, hmc.symm, hmd.symm, hac.symm, had.symm,
    hbc.symm, hbd.symm, if_true, if_false, mul_zero, add_zero, zero_add, signC_one5, signC_swap12, signC_swap5]
  cases ε <;> simp <;> ring

lemma pairs3_ne : ((2 : Fin 3), (0 : Fin 2)) ≠ (0, 0) ∧ ((2 : Fin 3), (0 : Fin 2)) ≠ (0, 1) ∧
    ((2 : Fin 3), (0 : Fin 2)) ≠ (1, 0) ∧ ((2 : Fin 3), (0 : Fin 2)) ≠ (1, 1) ∧
    ((0 : Fin 3), (0 : Fin 2)) ≠ (1, 0) ∧ ((0 : Fin 3), (0 : Fin 2)) ≠ (1, 1) ∧
    ((0 : Fin 3), (1 : Fin 2)) ≠ (1, 0) ∧ ((0 : Fin 3), (1 : Fin 2)) ≠ (1, 1) := by decide

/-- **`site_walk_not_lone` at the class `walkAll`, N = 3** (both signs): the N = 2 witness with a spectator in
    occupant `0`, read after tracing occupant `0` (the one-walker maps are unitary). -/
theorem site_walk_not_lone_walkAll3 (ε : Sign) :
    ∃ ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkAll)) ρ ≠ loneCarriedS (classA .walkAll) ρ := by
  obtain ⟨n1, n2, n3, n4, n5, n6, n7, n8⟩ := pairs3_ne
  refine ⟨sectorProj ε * Matrix.single ![(2, 0), (0, 0), (0, 1)] ![(2, 0), (1, 0), (1, 1)] 1 * sectorProj ε,
    PEP_idem ε _ _, fun h => ?_⟩
  have h' := congrArg (tr05 (n := 2)) h
  rw [keptS_walkBeatS5, loneCarriedS_eq5, tr05_KP5 _ _ (fun χ a b => colU5_uS5 χ a b),
    tr05_SP _ CL5_tr] at h'
  have e := congrFun (congrFun h' swx2) swy2
  rw [KP5_eq_W5] at e
  simp only [SP] at e
  rw [sum_tr05_PEP3 ε _ _ _ _ _ n1 n2 n3 n4 n5 n6 n7 n8 (fun u v => W5 swx2 swy2 u v),
    sum_tr05_PEP3 ε _ _ _ _ _ n1 n2 n3 n4 n5 n6 n7 n8
      (fun u v => ∏ i, CL5 (classA .walkAll) (swx2 i) (swy2 i) (u i) (v i))] at e
  simp only [signC_swap5] at e
  rw [sw_W1, sw_W2, sw_W3, sw_W4] at e
  simp only [Fin.prod_univ_two, swx2, swy2, Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons] at e
  rw [sw_C1, sw_C2, sw_C3, sw_C4, sw_C5, sw_C6] at e
  have h1 := pp2
  generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 e
  cases ε
  · exact lin_p_ne p h1 (1477/746496) (-71/20736) (by norm_num)
      (by push_cast; linear_combination 9 * e + (1 / 9216 : ℂ) * h1)
  · exact lin_p_ne p h1 (-4871/248832) (703/20736) (by norm_num)
      (by push_cast; linear_combination 9 * e - (1 / 9216 : ℂ) * h1)


/-! ### Pass 5: `site_kept_not_divisible_walk` at the class `walkAll` -/

/-- A map on states of `N` occupants is given entry by entry by its values on matrix units. -/
def LinRep5 {N : ℕ} (Φ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ → Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) :
    Prop := ∀ σ x y, Φ σ x y = ∑ u, ∑ v, σ u v * Φ (Matrix.single u v 1) x y

lemma KP5_std {N : ℕ} (w : ℂ) (u : (Fin 3 → Bool) → Matrix WalkMode WalkMode ℂ) (f g : Fin N → WalkMode) (c : ℂ)
    (x y : Fin N → WalkMode) :
    KP5 w u (Matrix.single f g c) x y = c * (w * ∑ χ, (∏ i, u χ (x i) (f i)) * star (∏ i, u χ (y i) (g i))) := by
  unfold KP5
  rw [Finset.sum_eq_single f]
  · rw [Finset.sum_eq_single g]
    · simp [Matrix.single]
    · intro b _ hb; simp [Matrix.single, Ne.symm hb]
    · intro h; exact absurd (Finset.mem_univ _) h
  · intro b _ hb
    refine Finset.sum_eq_zero fun v _ => ?_
    simp [Matrix.single, Ne.symm hb]
  · intro h; exact absurd (Finset.mem_univ _) h

lemma LinRep5_KP5 {N : ℕ} (w : ℂ) (u : (Fin 3 → Bool) → Matrix WalkMode WalkMode ℂ) :
    LinRep5 (KP5 (N := N) w u) := by
  intro σ x y
  refine Finset.sum_congr rfl fun f _ => Finset.sum_congr rfl fun g _ => ?_
  rw [KP5_std, one_mul]

lemma sum_swap4 {α β γ δ : Type} [Fintype α] [Fintype β] [Fintype γ] [Fintype δ] (F : α → β → γ → δ → ℂ) :
    ∑ a, ∑ b, ∑ c, ∑ d, F a b c d = ∑ c, ∑ d, ∑ a, ∑ b, F a b c d := by
  calc ∑ a, ∑ b, ∑ c, ∑ d, F a b c d = ∑ a, ∑ c, ∑ b, ∑ d, F a b c d :=
        Finset.sum_congr rfl fun a _ => Finset.sum_comm
    _ = ∑ a, ∑ c, ∑ d, ∑ b, F a b c d :=
        Finset.sum_congr rfl fun a _ => Finset.sum_congr rfl fun c _ => Finset.sum_comm
    _ = ∑ c, ∑ a, ∑ d, ∑ b, F a b c d := Finset.sum_comm
    _ = ∑ c, ∑ d, ∑ a, ∑ b, F a b c d := Finset.sum_congr rfl fun c _ => Finset.sum_comm

lemma LinRep5_comp {N : ℕ} {Φ Ψ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ → Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ}
    (hΦ : LinRep5 Φ) (hΨ : LinRep5 Ψ) : LinRep5 (fun σ => Ψ (Φ σ)) := by
  intro σ x y
  dsimp only
  calc Ψ (Φ σ) x y = ∑ u', ∑ v', Φ σ u' v' * Ψ (Matrix.single u' v' 1) x y := hΨ _ x y
    _ = ∑ u', ∑ v', ∑ u, ∑ v, σ u v * Φ (Matrix.single u v 1) u' v' * Ψ (Matrix.single u' v' 1) x y := by
        refine Finset.sum_congr rfl fun u' _ => Finset.sum_congr rfl fun v' _ => ?_
        rw [hΦ σ u' v', Finset.sum_mul]
        exact Finset.sum_congr rfl fun u _ => by rw [Finset.sum_mul]
    _ = ∑ u, ∑ v, ∑ u', ∑ v', σ u v * Φ (Matrix.single u v 1) u' v' * Ψ (Matrix.single u' v' 1) x y :=
        sum_swap4 _
    _ = ∑ u, ∑ v, σ u v * Ψ (Φ (Matrix.single u v 1)) x y := by
        refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
        rw [hΨ (Φ (Matrix.single u v 1)) x y, Finset.mul_sum]
        refine Finset.sum_congr rfl fun u' _ => ?_
        rw [Finset.mul_sum]
        exact Finset.sum_congr rfl fun v' _ => by ring

lemma sum_sg5_one (s : Fin 3) : ∑ χ : Fin 3 → Bool, sg5 (χ s) = 0 := by
  rw [sum_bool3]; fin_cases s <;> simp [sg5] <;> norm_num

lemma sum_sg5_two (s t : Fin 3) (h : s ≠ t) : ∑ χ : Fin 3 → Bool, sg5 (χ s) * sg5 (χ t) = 0 := by
  rw [sum_bool3]; fin_cases s <;> fin_cases t <;> simp_all [sg5] <;> norm_num

lemma fun_eq_vec1' {α : Type} (x : Fin 1 → α) : x = ![x 0] := by funext i; fin_cases i; rfl

/-- One fresh per-site frame of a lone walker of the class `walkAll` on a matrix unit whose two modes are carried to
    different sites: only the no-flip branch survives the sign average. -/
lemma vec1_eq_iff {α : Type} (p : α) (x : Fin 1 → α) : (![p] = x) ↔ p = x 0 := by
  constructor
  · intro h; rw [← h]; rfl
  · intro h; funext i; fin_cases i; exact h

lemma frame_E5 (a b : WalkMode) (c : ℂ) (hab : (walkTravel a).1 ≠ (walkTravel b).1) :
    KP5 (N := 1) (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (Matrix.single ![a] ![b] c) =
      Matrix.single ![walkTravel a] ![walkTravel b] (c * ((Real.cos (Real.pi / 12) : ℝ) : ℂ) ^ 2) := by
  ext x y
  rw [KP5_std]
  simp only [Fin.prod_univ_one, Matrix.cons_val_zero, fS5, mul_Tm5]
  have hs1 := sum_sg5_one (walkTravel a).1
  have hs2 := sum_sg5_one (walkTravel b).1
  have hs12 := sum_sg5_two _ _ hab
  have e : ∀ χ : Fin 3 → Bool,
      rG5 (classA .walkAll) (Real.pi / 12) (fun m => sg5 (χ m.1)) (x 0) (walkTravel a) *
        star (rG5 (classA .walkAll) (Real.pi / 12) (fun m => sg5 (χ m.1)) (y 0) (walkTravel b)) =
      (if x 0 = walkTravel a then ((Real.cos (Real.pi / 12) : ℝ) : ℂ) else 0) *
        (if y 0 = walkTravel b then ((Real.cos (Real.pi / 12) : ℝ) : ℂ) else 0) +
      (if x 0 = walkTravel a then ((Real.cos (Real.pi / 12) : ℝ) : ℂ) else 0) * (I * ((Real.sin (Real.pi / 12) : ℝ) : ℂ) *
        classA .walkAll (y 0) (walkTravel b)) * sg5 (χ (walkTravel b).1) -
      (if y 0 = walkTravel b then ((Real.cos (Real.pi / 12) : ℝ) : ℂ) else 0) * (I * ((Real.sin (Real.pi / 12) : ℝ) : ℂ) *
        classA .walkAll (x 0) (walkTravel a)) * sg5 (χ (walkTravel a).1) +
      (((Real.sin (Real.pi / 12) : ℝ) : ℂ) ^ 2 * classA .walkAll (x 0) (walkTravel a) *
        classA .walkAll (y 0) (walkTravel b)) * (sg5 (χ (walkTravel a).1) * sg5 (χ (walkTravel b).1)) := by
    intro χ
    rw [rG5_walkAll, rG5_walkAll]
    simp only [star_sub, star_mul', star_ite0, star_zero, Complex.star_def, Complex.conj_I, Complex.conj_ofReal]
    rw [show (starRingEnd ℂ) (sg5 (χ (walkTravel b).1)) = sg5 (χ (walkTravel b).1) from star_sg5 _,
      show (starRingEnd ℂ) (classA .walkAll (y 0) (walkTravel b)) = classA .walkAll (y 0) (walkTravel b) from
        classA_walkAll_star _ _]
    split_ifs <;> ring_nf <;> simp only [I_sq] <;> ring
  simp_rw [e]
  simp only [Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum, hs1, hs2, hs12, mul_zero, sub_zero,
    add_zero]
  simp only [Finset.sum_const, Finset.card_univ, Fintype.card_fun, Fintype.card_bool, Fintype.card_fin,
    nsmul_eq_mul, Matrix.single, Matrix.of_apply, vec1_eq_iff]
  by_cases hx : walkTravel a = x 0 <;> by_cases hy : walkTravel b = y 0
  · simp only [hx, hy, if_true, and_self]
    push_cast; ring
  · simp [hy, Ne.symm hy]
  · simp [hx, Ne.symm hx]
  · simp [hx, Ne.symm hx]

lemma frame_E5_zero (a b x y : WalkMode) (c : ℂ) (hx : x.1 ≠ (walkTravel a).1) :
    KP5 (N := 1) (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (Matrix.single ![a] ![b] c) ![x] ![y] = 0 := by
  rw [KP5_std]
  simp only [Fin.prod_univ_one, Matrix.cons_val_zero, fS5, mul_Tm5, rG5_walkAll]
  have h1 : x ≠ walkTravel a := fun h => hx (by rw [h])
  have h2 : classA .walkAll x (walkTravel a) = 0 := by
    show (if x.1 = (walkTravel a).1 then _ else _) = 0
    exact if_neg hx
  simp [h1, h2]

lemma fresh1_zero5 :
    KP5 (N := 1) (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll))
      (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (Matrix.single ![(0, 0)] ![(0, 1)] 1))) ![(1, 1)] ![(2, 0)] = 0 := by
  rw [frame_E5 _ _ _ (by decide), wt00, wt01, frame_E5 _ _ _ (by decide), wt10, wt21]
  exact frame_E5_zero _ _ _ _ _ (by decide)

lemma kept1_val5 : W5 ![((1 : Fin 3), (1 : Fin 2))] ![((2 : Fin 3), (0 : Fin 2))] ![(0, 0)] ![(0, 1)] =
    (13/108) + (-5/24) * pp := by val5_tac

lemma LinRep5_fresh {N : ℕ} :
    LinRep5 (fun σ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ => KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll))
      (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) σ))) :=
  LinRep5_comp (LinRep5_comp (LinRep5_KP5 _ _) (LinRep5_KP5 _ _)) (LinRep5_KP5 _ _)

lemma fresh_lin5 {N : ℕ} (σ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (x y : Fin N → WalkMode) :
    KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll))
      (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) σ)) x y = ∑ u, ∑ v, σ u v *
      KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll))
        (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (Matrix.single u v 1))) x y :=
  LinRep5_fresh σ x y

lemma tail2 {α : Type} (a b : α) : Fin.tail (![a, b] : Fin 2 → α) = ![b] := by funext i; fin_cases i; rfl

lemma sum_tr05_2 (ρ : Matrix (Fin 2 → WalkMode) (Fin 2 → WalkMode) ℂ)
    (H : (Fin 1 → WalkMode) → (Fin 1 → WalkMode) → ℂ) :
    ∑ u, ∑ v, tr05 (n := 1) ρ u v * H u v =
      ∑ U : Fin 2 → WalkMode, ∑ V : Fin 2 → WalkMode, ρ U V * (if U 0 = V 0 then H (Fin.tail U) (Fin.tail V) else 0) :=
  sum_tr05 ρ H

lemma sum_perm1 (F : Equiv.Perm (Fin 1) → ℂ) : ∑ π, F π = F 1 := by
  rw [Fintype.sum_unique]; congr 1

lemma wit2_N1 (ε : Sign) (H : (Fin 1 → WalkMode) → (Fin 1 → WalkMode) → ℂ) :
    ∑ u, ∑ v, (sectorProj ε * Matrix.single ![((0 : Fin 3), (0 : Fin 2))] ![((0 : Fin 3), (1 : Fin 2))] 1 *
      sectorProj ε : Matrix (Fin 1 → WalkMode) (Fin 1 → WalkMode) ℂ) u v * H u v = H ![(0, 0)] ![(0, 1)] := by
  rw [sum_PEP5, sum_perm1, sum_perm1, relabel_one5, relabel_one5, signC_one5]
  simp [Nat.factorial]

lemma wit2_N2 (ε : Sign) (H : (Fin 1 → WalkMode) → (Fin 1 → WalkMode) → ℂ) :
    ∑ u, ∑ v, tr05 (n := 1) (sectorProj ε * Matrix.single ![((2 : Fin 3), (0 : Fin 2)), (0, 0)] ![(2, 0), (0, 1)] 1 *
      sectorProj ε : Matrix (Fin 2 → WalkMode) (Fin 2 → WalkMode) ℂ) u v * H u v = (4 : ℂ)⁻¹ * H ![(0, 0)] ![(0, 1)] := by
  rw [sum_tr05_2, sum_PEP5]
  simp only [sum_perm2, relabel_one5, relabel_swap5, tail2, Matrix.cons_val_zero, fact2_C, signC_one5]
  simp (config := {decide := true}) only [if_true, if_false, ↓reduceIte, mul_zero, add_zero, zero_add, mul_one]
  ring

lemma wit2_N3 (ε : Sign) (H : (Fin 1 → WalkMode) → (Fin 1 → WalkMode) → ℂ) :
    ∑ u, ∑ v, tr05 (n := 1) (tr05 (n := 2) (sectorProj ε * Matrix.single ![((2 : Fin 3), (0 : Fin 2)), (1, 1), (0, 0)]
      ![(2, 0), (1, 1), (0, 1)] 1 * sectorProj ε : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ)) u v * H u v =
      (18 : ℂ)⁻¹ * H ![(0, 0)] ![(0, 1)] := by
  rw [sum_tr05_2, sum_tr05_3, sum_PEP5]
  simp only [sum_perm3, rl3_1, rl3_01, rl3_02, rl3_12, rl3_c1, rl3_c2, tail3, tail2, Matrix.cons_val_zero,
    Matrix.cons_val_one, Matrix.head_cons, fact3_C, signC_one5]
  simp (config := {decide := true}) only [if_true, if_false, ↓reduceIte, mul_zero, add_zero, zero_add, mul_one]
  have hs : signC ε (Equiv.swap (0 : Fin 3) 1) * signC ε (Equiv.swap (0 : Fin 3) 1) = 1 := signC_sq ε _
  linear_combination (36 : ℂ)⁻¹ * H ![(0, 0)] ![(0, 1)] * hs

/-- **`site_kept_not_divisible_walk` at the class `walkAll`** (N = 1, 2, 3, both signs). The witness is the matrix
    unit between the two spins at site 0 (with spectators at N = 2, 3, traced out: the one-walker maps are unitary).
    The fresh channel carries it to the matrix unit between sites 2 and 1 after two frames (the two branches are at
    different sites, so the sign average keeps only the no-flip branch), and the third frame leaves nothing between
    site 1 and site 2; the kept readers leave `13/108 - (5/24)/√3` there. -/
theorem site_kept_not_divisible_walk_walkAll {N : ℕ} (ε : Sign) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkAll)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA .walkAll) (Real.pi / 12) Prod.fst ρ := by
  have hK : W5 ![((1 : Fin 3), (1 : Fin 2))] ![((2 : Fin 3), (0 : Fin 2))] ![(0, 0)] ![(0, 1)] ≠ 0 := by
    rw [kept1_val5]
    intro h0
    have h1 := pp2
    generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 h0
    exact lin_p_ne p h1 (13/108) (-5/24) (by norm_num) (by push_cast; linear_combination h0)
  have key : ∀ σ : Matrix (Fin 1 → WalkMode) (Fin 1 → WalkMode) ℂ, ∀ c : ℂ, c ≠ 0 →
      (∀ H : (Fin 1 → WalkMode) → (Fin 1 → WalkMode) → ℂ, ∑ u, ∑ v, σ u v * H u v = c * H ![(0, 0)] ![(0, 1)]) →
      KP5 (8 : ℂ)⁻¹ (uS5 (classA .walkAll)) σ ![(1, 1)] ![(2, 0)] ≠
        KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll))
          (KP5 (8 : ℂ)⁻¹ (fS5 (classA .walkAll)) σ)) ![(1, 1)] ![(2, 0)] := by
    intro σ c hc hσ e
    rw [LinRep5_KP5 _ _ σ, fresh_lin5 σ, hσ, hσ, fresh1_zero5, mul_zero, KP5_std, one_mul] at e
    exact hK ((mul_eq_zero.mp e).resolve_left hc)
  obtain ⟨h1, h3⟩ := hN
  interval_cases N
  · refine ⟨_, PEP_idem ε ![((0 : Fin 3), (0 : Fin 2))] ![((0 : Fin 3), (1 : Fin 2))], fun h => ?_⟩
    have e := congrFun (congrFun h ![(1, 1)]) ![(2, 0)]
    rw [keptS_walkBeatS5, freshS_walk5] at e
    exact key _ 1 one_ne_zero (fun H => by rw [wit2_N1, one_mul]) e
  · refine ⟨_, PEP_idem ε ![((2 : Fin 3), (0 : Fin 2)), (0, 0)] ![((2 : Fin 3), (0 : Fin 2)), (0, 1)], fun h => ?_⟩
    have h' := congrArg (tr05 (n := 1)) h
    rw [keptS_walkBeatS5, freshS_walk5] at h'
    simp only [tr05_KP5 _ _ (fun χ a b => colU5_uS5 χ a b), tr05_KP5 _ _ (fun χ a b => colU5_fS5 χ a b)] at h'
    have e := congrFun (congrFun h' ![(1, 1)]) ![(2, 0)]
    exact key _ (4 : ℂ)⁻¹ (by norm_num) (fun H => wit2_N2 ε H) e
  · refine ⟨_, PEP_idem ε ![((2 : Fin 3), (0 : Fin 2)), (1, 1), (0, 0)] ![((2 : Fin 3), (0 : Fin 2)), (1, 1), (0, 1)],
      fun h => ?_⟩
    have h' := congrArg (fun X => tr05 (n := 1) (tr05 (n := 2) X)) h
    simp only [keptS_walkBeatS5, freshS_walk5] at h'
    simp only [tr05_KP5 _ _ (fun χ a b => colU5_uS5 χ a b), tr05_KP5 _ _ (fun χ a b => colU5_fS5 χ a b)] at h'
    have e := congrFun (congrFun h' ![(1, 1)]) ![(2, 0)]
    exact key _ (18 : ℂ)⁻¹ (by norm_num) (fun H => wit2_N3 ε H) e


open scoped ComplexOrder

/-! ### Pass 5: JOINT at the class `walkAll` -/

/-- The record coefficient of the two uniform reader characters (all `+`, all `-`). -/
def XrW5 (a b : WalkMode) : ℂ :=
  ∑ z, uS5 (classA .walkAll) (fun _ => false) z a * star (uS5 (classA .walkAll) (fun _ => true) z b)

/-- The record functional: the three-body expectation of `XrW5`. -/
def Lfun5 (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ) : ℂ := ∑ u, ∑ v, ρ u v * ∏ i, XrW5 (u i) (v i)

macro "xr5_tac" : tactic => `(tactic| (
  unfold XrW5
  simp only [Fintype.sum_prod_type, Fin.sum_univ_three, Fin.sum_univ_two]
  simp only [u5_0_0, u5_0_1, u5_0_2, u5_0_3, u5_0_4, u5_0_5, u5_1_0, u5_1_1, u5_1_2, u5_1_3, u5_1_4, u5_1_5,
    u5_2_0, u5_2_1, u5_2_2, u5_2_3, u5_2_4, u5_2_5, u5_3_0, u5_3_1, u5_3_2, u5_3_3, u5_3_4, u5_3_5,
    u5_4_0, u5_4_1, u5_4_2, u5_4_3, u5_4_4, u5_4_5, u5_5_0, u5_5_1, u5_5_2, u5_5_3, u5_5_4, u5_5_5]
  simp only [sg5_true, sg5_false]
  simp only [star_add, star_mul', star_neg, star_sub, star_one, Complex.star_def, _root_.map_add, _root_.map_mul,
    _root_.map_neg, _root_.map_sub, Complex.conj_I, Complex.conj_ofReal, _root_.map_one, map_ofNat, map_div₀,
    map_inv₀]
  have h1 := pp2
  have h2 := qq2
  generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 ⊢
  generalize ((Real.sqrt (2 / 3) : ℝ) : ℂ) = q at h2 ⊢
  obtain ⟨p3, p4, p5, p6, p7, p8⟩ := pw5 p _ h1
  obtain ⟨q3, q4, q5, q6, q7, q8⟩ := pw5 q _ h2
  ring_nf
  try simp only [h1, p3, p4, p5, p6, p7, p8, h2, q3, q4, q5, q6, q7, q8, I_sq, I_pow3', I_pow4']
  try ring_nf))

lemma xr5_0_2 : XrW5 (0, 0) (1, 0) = ((-3/8) * pp) + I * ((1/12) + (-1/24) * pp) := by xr5_tac
lemma xr5_2_0 : XrW5 (1, 0) (0, 0) = ((-3/8) * pp) + I * ((1/12) + (-1/24) * pp) := by xr5_tac
lemma xr5_0_1 : XrW5 (0, 0) (0, 1) = I * ((-13/24) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_1_0 : XrW5 (0, 1) (0, 0) = I * ((-13/24) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_0_3 : XrW5 (0, 0) (1, 1) = I * ((-1/24) * qq + (-1/2) * pp * qq) := by xr5_tac
lemma xr5_3_0 : XrW5 (1, 1) (0, 0) = I * ((-1/24) * qq + (-1/2) * pp * qq) := by xr5_tac
lemma xr5_0_5 : XrW5 (0, 0) (2, 1) = I * ((-5/12) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_5_0 : XrW5 (2, 1) (0, 0) = I * ((-5/12) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_2_1 : XrW5 (1, 0) (0, 1) = I * ((-5/12) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_1_2 : XrW5 (0, 1) (1, 0) = I * ((-5/12) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_2_3 : XrW5 (1, 0) (1, 1) = I * ((-13/24) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_3_2 : XrW5 (1, 1) (1, 0) = I * ((-13/24) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_2_5 : XrW5 (1, 0) (2, 1) = I * ((-1/24) * qq + (-1/2) * pp * qq) := by xr5_tac
lemma xr5_5_2 : XrW5 (2, 1) (1, 0) = I * ((-1/24) * qq + (-1/2) * pp * qq) := by xr5_tac
lemma xr5_4_1 : XrW5 (2, 0) (0, 1) = I * ((-1/24) * qq + (-1/2) * pp * qq) := by xr5_tac
lemma xr5_1_4 : XrW5 (0, 1) (2, 0) = I * ((-1/24) * qq + (-1/2) * pp * qq) := by xr5_tac
lemma xr5_4_3 : XrW5 (2, 0) (1, 1) = I * ((-5/12) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_3_4 : XrW5 (1, 1) (2, 0) = I * ((-5/12) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_4_5 : XrW5 (2, 0) (2, 1) = I * ((-13/24) * qq + (1/4) * pp * qq) := by xr5_tac
lemma xr5_5_4 : XrW5 (2, 1) (2, 0) = I * ((-13/24) * qq + (1/4) * pp * qq) := by xr5_tac


/-! #### The functionals of the two reader records -/

lemma sum_rot4 {α β γ δ : Type} [Fintype α] [Fintype β] [Fintype γ] [Fintype δ] (F : α → β → γ → δ → ℂ) :
    ∑ a, ∑ b, ∑ c, ∑ d, F a b c d = ∑ b, ∑ c, ∑ d, ∑ a, F a b c d := by
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun c _ => ?_
  rw [Finset.sum_comm]

lemma sum_rot5 {α β γ δ ε : Type} [Fintype α] [Fintype β] [Fintype γ] [Fintype δ] [Fintype ε]
    (F : α → β → γ → δ → ε → ℂ) :
    ∑ a, ∑ b, ∑ c, ∑ d, ∑ e, F a b c d e = ∑ b, ∑ c, ∑ d, ∑ e, ∑ a, F a b c d e := by
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [sum_rot4]

lemma readersS_expand5 {N : ℕ} (U : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) ((Fin N → WalkMode) × (Fin 3 → Bool)) ℂ)
    (ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ) (b b' : Fin 3 → Bool) :
    readersS (keptStateS U ρ) b b' = ∑ f, ∑ f', ∑ g', U (f, b) (f', fun _ => false) * ρ f' g' *
      star (U (f, b') (g', fun _ => false)) := by
  have hK : ∀ p f', (U * attach0S : Matrix ((Fin N → WalkMode) × (Fin 3 → Bool)) (Fin N → WalkMode) ℂ) p f' =
      U p (f', fun _ => false) := by
    intro p f'
    rw [Matrix.mul_apply, Finset.sum_eq_single (f', fun _ => false)]
    · simp [attach0S]
    · intro q _ hq; simp [attach0S, hq]
    · intro h; exact absurd (Finset.mem_univ _) h
  simp only [readersS, keptStateS, Matrix.mul_apply, Matrix.conjTranspose_apply, hK, Finset.sum_mul]
  refine Finset.sum_congr rfl fun f _ => ?_
  rw [Finset.sum_comm]

lemma readersS_fun5 (A : Matrix WalkMode WalkMode ℂ) (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ)
    (χ0 χ1 : Fin 3 → Bool) :
    ∑ b, ∑ b', hS5 χ0 b * hS5 χ1 b' * readersS (keptStateS (walkBeatS A) ρ) b b' =
      ∑ u, ∑ v, ρ u v * ∏ i, ∑ z, uS5 A χ0 z (u i) * star (uS5 A χ1 z (v i)) := by
  have hL : ∀ (χ : Fin 3 → Bool) (f f' : Fin 3 → WalkMode),
      ∑ b, hS5 χ b * walkBeatS A (f, b) (f', fun _ => false) = ∏ i, uS5 A χ (f i) (f' i) := by
    intro χ f f'
    rw [LES_walkBeatS A χ f f' _, hS5_false, mul_one]; rfl
  calc ∑ b, ∑ b', hS5 χ0 b * hS5 χ1 b' * readersS (keptStateS (walkBeatS A) ρ) b b'
      = ∑ f : Fin 3 → WalkMode, ∑ f' : Fin 3 → WalkMode, ∑ g' : Fin 3 → WalkMode, ∑ b' : Fin 3 → Bool,
          ∑ b : Fin 3 → Bool, hS5 χ0 b * hS5 χ1 b' * (walkBeatS A (f, b) (f', fun _ => false) * ρ f' g' *
          star (walkBeatS A (f, b') (g', fun _ => false))) := by
        simp only [readersS_expand5, Finset.mul_sum]
        rw [sum_rot5, sum_rot4]
    _ = ∑ f : Fin 3 → WalkMode, ∑ f' : Fin 3 → WalkMode, ∑ g' : Fin 3 → WalkMode, ρ f' g' * ((∑ b, hS5 χ0 b * walkBeatS A (f, b) (f', fun _ => false)) *
          star (∑ b', hS5 χ1 b' * walkBeatS A (f, b') (g', fun _ => false))) := by
        refine Finset.sum_congr rfl fun f _ => Finset.sum_congr rfl fun f' _ => Finset.sum_congr rfl fun g' _ => ?_
        rw [star_sum, Finset.sum_mul_sum, Finset.mul_sum, Finset.sum_comm]
        refine Finset.sum_congr rfl fun b _ => ?_
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun b' _ => ?_
        rw [star_mul', star_hS5]; ring
    _ = ∑ f : Fin 3 → WalkMode, ∑ f' : Fin 3 → WalkMode, ∑ g' : Fin 3 → WalkMode,
          ρ f' g' * ((∏ i, uS5 A χ0 (f i) (f' i)) * star (∏ i, uS5 A χ1 (f i) (g' i))) := by
        simp_rw [hL]
    _ = ∑ u, ∑ v, ρ u v * ∏ i, ∑ z, uS5 A χ0 z (u i) * star (uS5 A χ1 z (v i)) := by
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun u _ => ?_
        rw [Finset.sum_comm]
        refine Finset.sum_congr rfl fun v _ => ?_
        rw [← Finset.mul_sum]
        refine congrArg (fun Y => ρ u v * Y) ?_
        rw [← sum_prod_pi (fun i z => uS5 A χ0 z (u i) * star (uS5 A χ1 z (v i)))]
        refine Finset.sum_congr rfl fun f _ => ?_
        rw [star_prod_C, ← Finset.prod_mul_distrib]

/-- The one-walker left eigen relation per walker (one reader bit). -/
def LE1 (X : Matrix (WalkMode × Bool) (WalkMode × Bool) ℂ) (Y : Bool → Matrix WalkMode WalkMode ℂ) : Prop :=
  ∀ χ m m' b', ∑ b, sg5 (χ && b) * X (m, b) (m', b') = Y χ m m' * sg5 (χ && b')

lemma LE1_mul {X X' : Matrix (WalkMode × Bool) (WalkMode × Bool) ℂ} {Y Y' : Bool → Matrix WalkMode WalkMode ℂ}
    (h : LE1 X Y) (h' : LE1 X' Y') : LE1 (X * X') (fun χ => Y χ * Y' χ) := by
  intro χ m m' b'
  have e1 : ∑ b, sg5 (χ && b) * (X * X') (m, b) (m', b') =
      ∑ p : WalkMode × Bool, (∑ b, sg5 (χ && b) * X (m, b) p) * X' p (m', b') := by
    simp only [Matrix.mul_apply, Finset.mul_sum, Finset.sum_mul]
    rw [Finset.sum_comm]
    exact Finset.sum_congr rfl fun p _ => Finset.sum_congr rfl fun b _ => by ring
  rw [e1, Fintype.sum_prod_type]
  simp_rw [h χ m]
  have e2 : ∀ q : WalkMode, ∑ c : Bool, Y χ m q * sg5 (χ && c) * X' (q, c) (m', b') =
      Y χ m q * (Y' χ q m' * sg5 (χ && b')) := by
    intro q
    rw [← h' χ q m' b', Finset.mul_sum]
    exact Finset.sum_congr rfl fun c _ => by ring
  simp_rw [e2]
  rw [Matrix.mul_apply, Finset.sum_mul]
  exact Finset.sum_congr rfl fun q _ => by ring

lemma LE1_read1 (A : Matrix WalkMode WalkMode ℂ) (θ : ℝ) : LE1 (read1 A θ) (fun χ => rG5 A θ (fun _ => sg5 χ)) := by
  intro χ m m' b'
  simp only [Fintype.sum_bool, read1, rG5, Prod.mk.injEq]
  cases χ <;> cases b' <;> by_cases hm : m = m' <;> simp [hm, sg5] <;> ring

lemma LE1_travel1 : LE1 (travel1 walkTravel) (fun _ => Tm5) := by
  intro χ m m' b'
  simp only [Fintype.sum_bool, travel1, Tm5, Equiv.prodCongr_apply, Equiv.coe_refl, Prod.map, id, Prod.mk.injEq]
  by_cases hm : m = walkTravel m' <;> cases b' <;> simp [hm]

lemma LE1_beat1 (A : Matrix WalkMode WalkMode ℂ) :
    LE1 (beat1 walkTravel walkTravel walkTravel A (Real.pi / 12)) (fun χ => uS5 A (fun _ => χ)) := by
  have h := LE1_mul (LE1_read1 A (Real.pi / 12)) LE1_travel1
  have h3 := LE1_mul (LE1_mul h h) h
  intro χ m m' b'
  exact h3 χ m m' b'

/-- The one-walker kept column per walker. -/
def kW5 (A : Matrix WalkMode WalkMode ℂ) : Matrix (WalkMode × Bool) WalkMode ℂ :=
  beat1 walkTravel walkTravel walkTravel A (Real.pi / 12) * att1

lemma sum_rot3 {α β γ : Type} [Fintype α] [Fintype β] [Fintype γ] (F : α → β → γ → ℂ) :
    ∑ a, ∑ b, ∑ c, F a b c = ∑ b, ∑ c, ∑ a, F a b c := by
  rw [Finset.sum_comm]
  exact Finset.sum_congr rfl fun b _ => Finset.sum_comm

lemma sum_prod_pi2 (F : Fin 3 → Bool → Bool → ℂ) :
    ∑ b : Fin 3 → Bool, ∑ b' : Fin 3 → Bool, ∏ i, F i (b i) (b' i) = ∏ i, ∑ r, ∑ r', F i r r' := by
  have e : ∀ b : Fin 3 → Bool, ∑ b' : Fin 3 → Bool, ∏ i, F i (b i) (b' i) = ∏ i, ∑ r', F i (b i) r' :=
    fun b => sum_prod_pi (fun i r' => F i (b i) r')
  simp_rw [e]
  exact sum_prod_pi (fun i r => ∑ r', F i r r')

lemma readersW_fun5 (A : Matrix WalkMode WalkMode ℂ) (ρ : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ)
    (χ0 χ1 : Bool) :
    ∑ b, ∑ b', (∏ i, sg5 (χ0 && b i)) * (∏ i, sg5 (χ1 && b' i)) * readersW (keptStateW (walkBeatW A) ρ) b b' =
      ∑ u, ∑ v, ρ u v * ∏ i, ∑ z, uS5 A (fun _ => χ0) z (u i) * star (uS5 A (fun _ => χ1) z (v i)) := by
  have hU : (walkBeatW A * attach0 : Matrix (Fin 3 → WalkMode × Bool) (Fin 3 → WalkMode) ℂ) = piT (fun _ => kW5 A) :=
    beat_attach0_piT (N := 3) walkTravel walkTravel walkTravel A (Real.pi / 12)
  have hk : ∀ (χ : Bool) (x m : WalkMode), ∑ r, sg5 (χ && r) * kW5 A (x, r) m = uS5 A (fun _ => χ) x m := by
    intro χ x m
    have e : ∀ r, kW5 A (x, r) m = beat1 walkTravel walkTravel walkTravel A (Real.pi / 12) (x, r) (m, false) := by
      intro r
      rw [kW5, Matrix.mul_apply, Finset.sum_eq_single (m, false)]
      · simp [att1]
      · intro q _ hq; simp [att1, hq]
      · intro h; exact absurd (Finset.mem_univ _) h
    simp_rw [e]
    rw [LE1_beat1 A χ x m false]
    simp [sg5]
  have hG : ∀ m m' : WalkMode, ∑ r, ∑ r', sg5 (χ0 && r) * sg5 (χ1 && r') * Gr (kW5 A) r r' m m' =
      ∑ z, uS5 A (fun _ => χ0) z m * star (uS5 A (fun _ => χ1) z m') := by
    intro m m'
    calc ∑ r, ∑ r', sg5 (χ0 && r) * sg5 (χ1 && r') * Gr (kW5 A) r r' m m'
        = ∑ r, ∑ r', ∑ z, (sg5 (χ0 && r) * kW5 A (z, r) m) * star (sg5 (χ1 && r') * kW5 A (z, r') m') := by
          simp only [Gr, Finset.mul_sum]
          refine Finset.sum_congr rfl fun r _ => Finset.sum_congr rfl fun r' _ => Finset.sum_congr rfl fun z _ => ?_
          rw [star_mul', star_sg5]; ring
      _ = ∑ z, ∑ r, ∑ r', (sg5 (χ0 && r) * kW5 A (z, r) m) * star (sg5 (χ1 && r') * kW5 A (z, r') m') := by
          rw [sum_rot3, sum_rot3]
      _ = ∑ z, (∑ r, sg5 (χ0 && r) * kW5 A (z, r) m) * star (∑ r', sg5 (χ1 && r') * kW5 A (z, r') m') := by
          refine Finset.sum_congr rfl fun z _ => ?_
          rw [star_sum, Finset.sum_mul_sum]
      _ = ∑ z, uS5 A (fun _ => χ0) z m * star (uS5 A (fun _ => χ1) z m') := by
          simp_rw [hk]
  simp only [readersW_piT _ _ hU, Finset.mul_sum]
  rw [sum_rot4, sum_rot3]
  refine Finset.sum_congr rfl fun u _ => Finset.sum_congr rfl fun v _ => ?_
  rw [← Finset.prod_congr rfl (fun i _ => hG (u i) (v i)), ← sum_prod_pi2, Finset.mul_sum, Finset.sum_comm]
  refine Finset.sum_congr rfl fun b _ => ?_
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl fun b' _ => ?_
  rw [Finset.prod_mul_distrib, Finset.prod_mul_distrib]
  ring

/-! #### The JOINT witness states at the class `walkAll` -/

/-- The two triples: all three occupants at one mode (plus: `(0,0)` and `(1,0)`), or the three spin-0 modes and
    the three spin-1 modes (minus). -/
def fJ5 : Sign → Fin 3 → WalkMode
  | .plus => fun _ => (0, 0)
  | .minus => ![(0, 0), (1, 0), (2, 0)]
def hJ5 : Sign → Fin 3 → WalkMode
  | .plus => fun _ => (1, 0)
  | .minus => ![(0, 1), (1, 1), (2, 1)]
def kJ5 : Sign → ℝ
  | .plus => 1 / 2
  | .minus => 3

/-- The GHZ-like pair: `κ P (|f⟩ + c |h⟩)(⟨f| + c ⟨h|) P`, `c = ±1`. -/
def rhoJ5 (ε : Sign) (c : ℂ) : Matrix (Fin 3 → WalkMode) (Fin 3 → WalkMode) ℂ :=
  ((kJ5 ε : ℝ) : ℂ) • (sectorProj ε * (Matrix.single (fJ5 ε) (fJ5 ε) 1 + c • Matrix.single (fJ5 ε) (hJ5 ε) 1 +
    c • Matrix.single (hJ5 ε) (fJ5 ε) 1 + Matrix.single (hJ5 ε) (hJ5 ε) 1) * sectorProj ε)

local notation "PJ" => (sectorProj (C := WalkMode) (N := 3))

lemma rhoJ5_apply (ε : Sign) (c : ℂ) (u v : Fin 3 → WalkMode) :
    rhoJ5 ε c u v = ((kJ5 ε : ℝ) : ℂ) * (PJ ε u (fJ5 ε) * PJ ε (fJ5 ε) v + c * (PJ ε u (fJ5 ε) * PJ ε (hJ5 ε) v) +
      c * (PJ ε u (hJ5 ε) * PJ ε (fJ5 ε) v) + PJ ε u (hJ5 ε) * PJ ε (hJ5 ε) v) := by
  unfold rhoJ5
  simp only [Matrix.mul_add, Matrix.add_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.smul_apply, Matrix.add_apply,
    PEP_apply, smul_eq_mul]

/-- The spin (minus) or site (plus) of every mode of `fJ5` differs from that of every mode of `hJ5`. -/
def phJ5 : Sign → WalkMode → ℕ
  | .plus => fun m => m.1.val
  | .minus => fun m => m.2.val

lemma phJ5_f : ∀ (ε : Sign) (i : Fin 3), phJ5 ε (fJ5 ε i) = 0 := by
  intro ε i; cases ε <;> fin_cases i <;> rfl
lemma phJ5_h : ∀ (ε : Sign) (i : Fin 3), phJ5 ε (hJ5 ε i) = 1 := by
  intro ε i; cases ε <;> fin_cases i <;> rfl

lemma P_ph5 (ε : Sign) (u w : Fin 3 → WalkMode) (n : ℕ) (hw : ∀ i, phJ5 ε (w i) = n)
    (h : PJ ε u w ≠ 0) (j : Fin 3) : phJ5 ε (u j) = n := by
  obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε u w h
  rw [hπ]; exact hw _

lemma P_ph5' (ε : Sign) (u w : Fin 3 → WalkMode) (n : ℕ) (hw : ∀ i, phJ5 ε (w i) = n)
    (h : PJ ε w u ≠ 0) (j : Fin 3) : phJ5 ε (u j) = n := by
  obtain ⟨π, hπ⟩ := sectorProj_ne_zero_rel ε w u h
  have : u = relabel π⁻¹ w := by rw [hπ, relabel_mul, inv_mul_cancel]; rfl
  rw [this]; exact hw _

lemma P_fh5 (ε : Sign) : PJ ε (fJ5 ε) (hJ5 ε) = 0 := by
  by_contra h
  have := P_ph5 ε _ _ 1 (phJ5_h ε) h 0
  rw [phJ5_f] at this; exact absurd this (by norm_num)

lemma P_hf5 (ε : Sign) : PJ ε (hJ5 ε) (fJ5 ε) = 0 := by
  by_contra h
  have := P_ph5 ε _ _ 0 (phJ5_f ε) h 0
  rw [phJ5_h] at this; exact absurd this (by norm_num)

lemma relabel_const5 {C : Type} {N : ℕ} (π : Equiv.Perm (Fin N)) (a : C) : relabel π (fun _ => a) = fun _ => a := rfl

lemma P_ff5 (ε : Sign) : PJ ε (fJ5 ε) (fJ5 ε) = ((2 * kJ5 ε : ℝ) : ℂ)⁻¹ := by
  cases ε
  · rw [sectorProj_left5]
    simp only [fJ5, relabel_const5, if_true, mul_one, signC, Finset.sum_const, Finset.card_univ, Fintype.card_perm,
      Fintype.card_fin, kJ5]
    norm_num [Nat.factorial]
  · rw [sectorProj_diag_inj _ _ (by decide)]
    simp [kJ5, Nat.factorial]; norm_num

lemma P_hh5 (ε : Sign) : PJ ε (hJ5 ε) (hJ5 ε) = ((2 * kJ5 ε : ℝ) : ℂ)⁻¹ := by
  cases ε
  · rw [sectorProj_left5]
    simp only [hJ5, relabel_const5, if_true, mul_one, signC, Finset.sum_const, Finset.card_univ, Fintype.card_perm,
      Fintype.card_fin, kJ5]
    norm_num [Nat.factorial]
  · rw [sectorProj_diag_inj _ _ (by decide)]
    simp [kJ5, Nat.factorial]; norm_num

lemma trace_PEP5 (ε : Sign) (a b : Fin 3 → WalkMode) :
    ∑ u, PJ ε u a * PJ ε b u = PJ ε b a := by
  have := congrFun (congrFun (sectorProj_idem_aux (C := WalkMode) (N := 3) ε) b) a
  rw [Matrix.mul_apply] at this
  rw [← this]; exact Finset.sum_congr rfl fun u _ => by ring

lemma rhoJ5_trace (ε : Sign) (c : ℂ) : (rhoJ5 ε c).trace = 1 := by
  rw [trace_sum]
  simp only [rhoJ5_apply, ← Finset.mul_sum, Finset.sum_add_distrib, trace_PEP5, P_fh5, P_hf5, P_ff5, P_hh5,
    mul_zero, add_zero]
  have hk : (kJ5 ε : ℂ) ≠ 0 := by cases ε <;> norm_num [kJ5]
  push_cast
  field_simp
  ring

lemma rhoJ5_sector (ε : Sign) (c : ℂ) : PJ ε * rhoJ5 ε c * PJ ε = rhoJ5 ε c := by
  unfold rhoJ5
  rw [Matrix.mul_smul, Matrix.smul_mul]
  refine congrArg (fun Y => _ • Y) ?_
  simp only [← Matrix.mul_assoc, sectorProj_idem_aux]
  rw [Matrix.mul_assoc _ (sectorProj ε) (sectorProj ε), sectorProj_idem_aux]

lemma std5 {ι : Type} [DecidableEq ι] (i j a b : ι) (c : ℂ) :
    Matrix.single i j c a b = if a = i ∧ b = j then c else 0 := by
  unfold Matrix.single
  simp only [Matrix.of_apply]
  by_cases h1 : a = i <;> by_cases h2 : b = j
  · simp [h1, h2]
  · simp [h1, h2, Ne.symm h2]
  · simp [h1, h2, Ne.symm h1]
  · simp [h1, Ne.symm h1]

lemma rhoJ5_psd (ε : Sign) (c : ℂ) (hc : star c = c) (hc2 : c * c = 1) : (rhoJ5 ε c).PosSemidef := by
  have hfh : fJ5 ε ≠ hJ5 ε := by
    intro h; have := congrArg (fun w => phJ5 ε (w 0)) h; simp only [phJ5_f, phJ5_h] at this
    exact absurd this (by norm_num)
  have hhf : hJ5 ε ≠ fJ5 ε := Ne.symm hfh
  let w : Matrix (Fin 3 → WalkMode) Unit ℂ := fun u _ => (if u = fJ5 ε then 1 else 0) + c * (if u = hJ5 ε then 1 else 0)
  have hM : Matrix.single (fJ5 ε) (fJ5 ε) 1 + c • Matrix.single (fJ5 ε) (hJ5 ε) 1 +
      c • Matrix.single (hJ5 ε) (fJ5 ε) 1 + Matrix.single (hJ5 ε) (hJ5 ε) 1 = w * wᴴ := by
    ext u v
    rw [Matrix.mul_apply]
    simp only [Matrix.conjTranspose_apply]
    simp only [w, Matrix.conjTranspose_apply, Fintype.sum_unique, Matrix.add_apply,
      Matrix.smul_apply, std5, smul_eq_mul, star_add, star_mul', star_ite0, star_one, star_zero, hc]
    by_cases h1 : u = fJ5 ε <;> by_cases h2 : v = fJ5 ε <;> by_cases h3 : u = hJ5 ε <;> by_cases h4 : v = hJ5 ε <;>
      simp_all
  have hthis : PJ ε * (w * wᴴ) * PJ ε = (PJ ε * w) * (PJ ε * w)ᴴ := by
    rw [Matrix.conjTranspose_mul, sectorProj_conjTranspose, ← Matrix.mul_assoc, ← Matrix.mul_assoc]
  have hP : (PJ ε * (w * wᴴ) * PJ ε).PosSemidef := by
    rw [hthis]; exact Matrix.posSemidef_self_mul_conjTranspose _
  have hk : (0 : ℝ) ≤ kJ5 ε := by cases ε <;> norm_num [kJ5]
  unfold rhoJ5
  rw [hM]
  exact posSemidef_smul_real _ hP _ hk

lemma rhoJ5_pair (ε : Sign) (k : Fin 3) : pairMargR k (rhoJ5 ε 1) = pairMargR k (rhoJ5 ε (-1)) := by
  funext x y
  unfold pairMargR
  refine Finset.sum_congr rfl fun z _ => ?_
  have c1 : PJ ε (Fin.insertNth (α := fun _ => WalkMode) k z x) (fJ5 ε) *
      PJ ε (hJ5 ε) (Fin.insertNth (α := fun _ => WalkMode) k z y) = 0 := by
    by_contra hne
    have a1 := P_ph5 ε _ _ 0 (phJ5_f ε) (left_ne_zero_of_mul hne) k
    have a2 := P_ph5' ε _ _ 1 (phJ5_h ε) (right_ne_zero_of_mul hne) k
    simp only [Fin.insertNth_apply_same] at a1 a2
    rw [a1] at a2; exact absurd a2 (by norm_num)
  have c2 : PJ ε (Fin.insertNth (α := fun _ => WalkMode) k z x) (hJ5 ε) *
      PJ ε (fJ5 ε) (Fin.insertNth (α := fun _ => WalkMode) k z y) = 0 := by
    by_contra hne
    have a1 := P_ph5 ε _ _ 1 (phJ5_h ε) (left_ne_zero_of_mul hne) k
    have a2 := P_ph5' ε _ _ 0 (phJ5_f ε) (right_ne_zero_of_mul hne) k
    simp only [Fin.insertNth_apply_same] at a1 a2
    rw [a1] at a2; exact absurd a2 (by norm_num)
  rw [rhoJ5_apply, rhoJ5_apply, c1, c2]
  ring

/-! #### The record functional on the witness states -/

/-- The functional of the sector witness between two triples. -/
def LabJ5 (ε : Sign) (a b : Fin 3 → WalkMode) : ℂ := ∑ u, ∑ v, PJ ε u a * PJ ε b v * ∏ i, XrW5 (u i) (v i)

lemma Lfun5_rhoJ5 (ε : Sign) (c : ℂ) : Lfun5 (rhoJ5 ε c) = ((kJ5 ε : ℝ) : ℂ) * (LabJ5 ε (fJ5 ε) (fJ5 ε) +
    c * LabJ5 ε (fJ5 ε) (hJ5 ε) + c * LabJ5 ε (hJ5 ε) (fJ5 ε) + LabJ5 ε (hJ5 ε) (hJ5 ε)) := by
  unfold Lfun5 LabJ5
  have e : ∀ u v : Fin 3 → WalkMode, rhoJ5 ε c u v * ∏ i, XrW5 (u i) (v i) =
      ((kJ5 ε : ℝ) : ℂ) * (PJ ε u (fJ5 ε) * PJ ε (fJ5 ε) v * ∏ i, XrW5 (u i) (v i)) +
      (((kJ5 ε : ℝ) : ℂ) * c) * (PJ ε u (fJ5 ε) * PJ ε (hJ5 ε) v * ∏ i, XrW5 (u i) (v i)) +
      (((kJ5 ε : ℝ) : ℂ) * c) * (PJ ε u (hJ5 ε) * PJ ε (fJ5 ε) v * ∏ i, XrW5 (u i) (v i)) +
      ((kJ5 ε : ℝ) : ℂ) * (PJ ε u (hJ5 ε) * PJ ε (hJ5 ε) v * ∏ i, XrW5 (u i) (v i)) := by
    intro u v; rw [rhoJ5_apply]; ring
  simp_rw [e, Finset.sum_add_distrib, ← Finset.mul_sum]
  ring

lemma LabJ5_PEP (ε : Sign) (a b : Fin 3 → WalkMode) : LabJ5 ε a b =
    ((Nat.factorial 3 : ℂ)⁻¹) ^ 2 * ∑ π : Equiv.Perm (Fin 3), ∑ σ : Equiv.Perm (Fin 3),
      signC ε π * signC ε σ * ∏ i, XrW5 (relabel π a i) (relabel σ b i) := by
  rw [← sum_PEP5 ε a b (fun u v => ∏ i, XrW5 (u i) (v i))]
  unfold LabJ5
  simp only [PEP_apply]

lemma Lfun5_diff (ε : Sign) : Lfun5 (rhoJ5 ε 1) - Lfun5 (rhoJ5 ε (-1)) =
    2 * ((kJ5 ε : ℝ) : ℂ) * (LabJ5 ε (fJ5 ε) (hJ5 ε) + LabJ5 ε (hJ5 ε) (fJ5 ε)) := by
  rw [Lfun5_rhoJ5, Lfun5_rhoJ5]; ring

lemma LabJ5_plus : LabJ5 .plus (fJ5 .plus) (hJ5 .plus) + LabJ5 .plus (hJ5 .plus) (fJ5 .plus) =
    XrW5 (0, 0) (1, 0) ^ 3 + XrW5 (1, 0) (0, 0) ^ 3 := by
  rw [LabJ5_PEP, LabJ5_PEP]
  simp only [fJ5, hJ5, relabel_const5, signC, mul_one, Fin.prod_univ_three, Finset.sum_const, Finset.card_univ,
    Fintype.card_perm, Fintype.card_fin, nsmul_eq_mul]
  norm_num [Nat.factorial]
  ring

lemma sgn3_1 : signC Sign.minus (1 : Equiv.Perm (Fin 3)) = 1 := by simp [signC]
lemma sgn3_01 : signC Sign.minus (Equiv.swap (0 : Fin 3) 1) = -1 := by
  simp only [signC]; rw [show Equiv.Perm.sign (Equiv.swap (0 : Fin 3) 1) = -1 from by decide]; norm_num
lemma sgn3_02 : signC Sign.minus (Equiv.swap (0 : Fin 3) 2) = -1 := by
  simp only [signC]; rw [show Equiv.Perm.sign (Equiv.swap (0 : Fin 3) 2) = -1 from by decide]; norm_num
lemma sgn3_12 : signC Sign.minus (Equiv.swap (1 : Fin 3) 2) = -1 := by
  simp only [signC]; rw [show Equiv.Perm.sign (Equiv.swap (1 : Fin 3) 2) = -1 from by decide]; norm_num
lemma sgn3_c1 : signC Sign.minus (Equiv.swap (0 : Fin 3) 1 * Equiv.swap 0 2) = 1 := by
  simp only [signC]; rw [show Equiv.Perm.sign (Equiv.swap (0 : Fin 3) 1 * Equiv.swap 0 2) = 1 from by decide]; norm_num
lemma sgn3_c2 : signC Sign.minus (Equiv.swap (0 : Fin 3) 2 * Equiv.swap 0 1) = 1 := by
  simp only [signC]; rw [show Equiv.Perm.sign (Equiv.swap (0 : Fin 3) 2 * Equiv.swap 0 1) = 1 from by decide]; norm_num

set_option maxHeartbeats 1000000 in
lemma LabJ5_minus : LabJ5 .minus (fJ5 .minus) (hJ5 .minus) + LabJ5 .minus (hJ5 .minus) (fJ5 .minus) =
    I * qq * ((25 / 288 : ℂ) + (-7 / 48 : ℂ) * pp) := by
  rw [LabJ5_PEP, LabJ5_PEP]
  simp only [fJ5, hJ5, sum_perm3, rl3_1, rl3_01, rl3_02, rl3_12, rl3_c1, rl3_c2, Fin.prod_univ_three,
    Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two, Matrix.tail_cons,
    sgn3_1, sgn3_01, sgn3_02, sgn3_12, sgn3_c1, sgn3_c2, fact3_C]
  simp only [xr5_0_1, xr5_1_0, xr5_0_3, xr5_3_0, xr5_0_5, xr5_5_0, xr5_2_1, xr5_1_2, xr5_2_3, xr5_3_2, xr5_2_5,
    xr5_5_2, xr5_4_1, xr5_1_4, xr5_4_3, xr5_3_4, xr5_4_5, xr5_5_4]
  have h1 := pp2
  have h2 := qq2
  generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 ⊢
  generalize ((Real.sqrt (2 / 3) : ℝ) : ℂ) = q at h2 ⊢
  obtain ⟨p3, p4, p5, p6, p7, p8⟩ := pw5 p _ h1
  obtain ⟨q3, q4, q5, q6, q7, q8⟩ := pw5 q _ h2
  ring_nf
  try simp only [h1, p3, p4, p5, p6, p7, p8, h2, q3, q4, q5, q6, q7, q8, I_sq, I_pow3', I_pow4']
  ring_nf

lemma XrW5_02_ne : XrW5 (0, 0) (1, 0) ≠ 0 := by
  rw [xr5_0_2]
  intro h
  have hr := congrArg Complex.re h
  simp only [Complex.add_re, Complex.mul_re, Complex.I_re, Complex.I_im, Complex.ofReal_re, Complex.ofReal_im,
    Complex.zero_re, Complex.add_im, Complex.mul_im] at hr
  norm_num at hr

lemma Lfun5_ne (ε : Sign) : Lfun5 (rhoJ5 ε 1) ≠ Lfun5 (rhoJ5 ε (-1)) := by
  intro h
  have e := Lfun5_diff ε
  rw [h, sub_self] at e
  have hk : (kJ5 ε : ℂ) ≠ 0 := by cases ε <;> norm_num [kJ5]
  have hs : LabJ5 ε (fJ5 ε) (hJ5 ε) + LabJ5 ε (hJ5 ε) (fJ5 ε) = 0 := by
    have := e.symm
    rcases mul_eq_zero.mp this with h0 | h0
    · exact absurd h0 (mul_ne_zero two_ne_zero hk)
    · exact h0
  cases ε
  · rw [LabJ5_plus, xr5_2_0, ← xr5_0_2] at hs
    exact XrW5_02_ne (pow_eq_zero_iff (n := 3) (by norm_num) |>.mp (by linear_combination hs / 2))
  · rw [LabJ5_minus] at hs
    have hq : qq ≠ 0 := by
      have : (0 : ℝ) < Real.sqrt (2 / 3) := Real.sqrt_pos.2 (by norm_num)
      exact_mod_cast this.ne'
    have hl : (25 / 288 : ℂ) + (-7 / 48 : ℂ) * pp ≠ 0 := by
      intro h0
      have h1 := pp2
      generalize ((1 / Real.sqrt 3 : ℝ) : ℂ) = p at h1 h0
      exact lin_p_ne p h1 (25/288) (-7/48) (by norm_num) (by push_cast; linear_combination h0)
    exact mul_ne_zero (mul_ne_zero I_ne_zero hq) hl hs

/-- **`walker_joint_triple_sees` at the class `walkAll`** (both signs). -/
theorem walker_joint_triple_sees_walkAll (ε : Sign) : JointSeesW (classA .walkAll) ε := by
  refine ⟨rhoJ5 ε 1, rhoJ5 ε (-1), rhoJ5_psd ε 1 (by simp) (by ring), rhoJ5_psd ε (-1) (by simp) (by ring),
    rhoJ5_trace ε 1, rhoJ5_trace ε (-1), rhoJ5_sector ε 1, rhoJ5_sector ε (-1), fun k => rhoJ5_pair ε k,
    fun h => ?_⟩
  have e := congrArg (fun R => ∑ b, ∑ b', (∏ i, sg5 (false && b i)) * (∏ i, sg5 (true && b' i)) * R b b') h
  simp only [readersW_fun5] at e
  exact Lfun5_ne ε e

/-- **`site_joint_triple_sees` at the class `walkAll`** (both signs). -/
theorem site_joint_triple_sees_walkAll (ε : Sign) : JointSeesS (classA .walkAll) ε := by
  refine ⟨rhoJ5 ε 1, rhoJ5 ε (-1), rhoJ5_psd ε 1 (by simp) (by ring), rhoJ5_psd ε (-1) (by simp) (by ring),
    rhoJ5_trace ε 1, rhoJ5_trace ε (-1), rhoJ5_sector ε 1, rhoJ5_sector ε (-1), fun k => rhoJ5_pair ε k,
    fun h => ?_⟩
  have e := congrArg (fun R => ∑ b, ∑ b', hS5 (fun _ => false) b * hS5 (fun _ => true) b' * R b b') h
  simp only [readersS_fun5] at e
  exact Lfun5_ne ε e

theorem site_walk_not_lone_walkAll {N : ℕ} (ε : Sign) (hN : 2 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA .walkAll)) ρ ≠ loneCarriedS (classA .walkAll) ρ := by
  obtain ⟨h1, h3⟩ := hN
  interval_cases N
  · exact site_walk_not_lone_walkAll2 ε
  · exact site_walk_not_lone_walkAll3 ε

end Pass5

/-- OWED, PROVED in pass 4 (moved here from section 7b, statement unchanged). **THE READER THEOREM, per walker, on
    the walk's cell with the walk's travel, at the class `c` (N = 1, 2, 3).** On some state of the set in the sector
    `ε`, the kept beat leaves R different from the fresh channel with the same travels. N = 1 is the lone walker; by
    `walker_walk_is_lone` N = 2, 3 carry it to each occupant. -/
theorem walker_kept_not_divisible_walk {N : ℕ} (ε : Sign) (c : AClass) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (walkBeatW (classA c)) ρ ≠
      freshBeatW walkTravel walkTravel walkTravel (classA c) (Real.pi / 12) ρ := by
  cases c with
  | spin => exact walker_kept_not_divisible_walk_spin ε hN
  | walkOn => exact walker_kept_not_divisible_walk_walkOn ε hN
  | walkAll => exact walker_kept_not_divisible_walk_walkAll ε hN


/-- OWED, PROVED in pass 5 (moved here from section 7b, statement unchanged). **THE READER THEOREM, per site, on the walk's cell with the walk's travel, at the class `c` (N = 1, 2, 3).**
    Three site readers; occupants move between them, meet at a site and share its reader, then separate. On some
    sector state the kept site readers leave R different from the fresh channel. N = 1 is the CONTROL at the same
    `A`: a lone walker meets each site reader once a beat (`walk_orbit_covers`), yet two branches of it can meet one
    reader at different frames, so N = 1 can already separate kept from fresh; what N = 2, 3 add is read by
    `site_walk_not_lone`. -/
theorem site_kept_not_divisible_walk {N : ℕ} (ε : Sign) (c : AClass) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA c)) ρ ≠
      freshBeatS walkTravel walkTravel walkTravel (classA c) (Real.pi / 12) Prod.fst ρ := by
  cases c with
  | spin => exact site_kept_not_divisible_walk_spin ε hN
  | walkOn => exact site_kept_not_divisible_walk_walkOn ε hN
  | walkAll => exact site_kept_not_divisible_walk_walkAll ε hN

/-- OWED, PROVED in pass 5 (moved here from section 7b, statement unchanged). **THE SHARING, per site, at the class `c` (N = 2, 3): what N = 2, 3 show that N = 1 does not.** (MEND 4:
    renamed from "the meeting"; it tests SHARED readers, not that occupants are at a site at once, and the theorem's
    name stays.) On some
    sector state the set's kept per-site beat leaves R different from the lone walker's kept beat carried to each
    occupant with readers of its own. PROVED: occupants that share a site reader leave a record of the set that no
    lone walker's leaves. REFUTED: on this cell the shared readers act on R as private ones do. -/
theorem site_walk_not_lone {N : ℕ} (ε : Sign) (c : AClass) (hN : 2 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → WalkMode) (Fin N → WalkMode) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptS (walkBeatS (classA c)) ρ ≠ loneCarriedS (classA c) ρ := by
  cases c with
  | spin => exact site_walk_not_lone_spin ε hN
  | walkOn => exact site_walk_not_lone_walkOn ε hN
  | walkAll => exact site_walk_not_lone_walkAll ε hN

/-- OWED, PROVED in pass 5 (moved here from section 9, statement unchanged). **JOINT, per walker, on the walk's cell with the walk's travel (N = 3), at the class `c`.** PROVED: the kept
    readers hold a three-body record no pair holds. REFUTED: at that class, the pairs fix the triple's reader record. -/
theorem walker_joint_triple_sees (ε : Sign) (c : AClass) : JointSeesW (classA c) ε := by
  cases c with
  | spin => exact walker_joint_triple_sees_spin ε
  | walkOn => exact walker_joint_triple_sees_walkOn ε
  | walkAll => exact walker_joint_triple_sees_walkAll ε

/-- OWED, PROVED in pass 5 (moved here from section 9, statement unchanged). **JOINT, per site, on the walk's cell with the walk's travel (N = 3), at the class `c`.** PROVED: the shared
    site readers hold a three-body record of the set that no pair of the set holds. REFUTED: the pairs fix it. -/
theorem site_joint_triple_sees (ε : Sign) (c : AClass) : JointSeesS (classA c) ε := by
  cases c with
  | spin => exact site_joint_triple_sees_spin ε
  | walkOn => exact site_joint_triple_sees_walkOn ε
  | walkAll => exact site_joint_triple_sees_walkAll ε


/-! ## Amendment 3 (`conformance/unify/A9A_LOCAL_STATE_AMEND3.md`, committed alone at 56e30dee, 2026-12-19)

Per walker, still regime, the minus sector with exactly `N` modes. The staked named limit L-FINE-EXCL gave as its reason
that at the fine cell (two modes) the minus sector at N = 2 is one state, "so kept and fresh agree trivially". One state
is enough: its coherence between `(+,-)` and `(-,+)` is destroyed by the kept reader and kept by the fresh ones
(`keptW_still`, `freshW_still`). These statements were written in the amendment before their proofs; the proofs below
were written after it. `walker_kept_not_divisible` stands as staked, its `hcard` stronger than needed where
`card M = N`. -/

section Amend3

variable {M : Type} [Fintype M] [DecidableEq M]

lemma amend3_pm (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1) (hboth : ∃ m m', a m ≠ a m') :
    ∃ mp mm, a mp = 1 ∧ a mm = -1 := by
  obtain ⟨m, m', h⟩ := hboth
  rcases ha m with h1 | h1 <;> rcases ha m' with h2 | h2
  · exact absurd (h1.trans h2.symm) h
  · exact ⟨m, m', h1, h2⟩
  · exact ⟨m', m, h2, h1⟩
  · exact absurd (h1.trans h2.symm) h

lemma amend3_cos_ne : (Real.cos (Real.pi / 6) : ℂ) ≠ 0 :=
  fun h => cos_pi_div_six_cube_ne (by rw [h]; norm_num)

/-- AMENDMENT 3. **The reader theorem per walker at N = 2 in the minus sector, with no bound on the modes beyond
    both eigenvalues.** `walker_kept_not_divisible` at `N = 2`, `ε = minus`, without `hcard`: any `M` holding both
    eigenvalues (so at least two modes; the fine cell has exactly two). Witness `P|(m+,m-)><(m-,m+)|P`: its entry at
    `((m+,m-), (m-,m+))` is `(1/2)^2`, multiplied by `0` kept and by `(cos (π/6))^6 = 27/64` fresh. -/
theorem walker_kept_not_divisible_minus_two (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') :
    ∃ ρ : Matrix (Fin 2 → M) (Fin 2 → M) ℂ, sectorProj Sign.minus * ρ * sectorProj Sign.minus = ρ ∧
      keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)) ρ ≠
      freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12) ρ := by
  obtain ⟨mp, mm, hp, hm⟩ := amend3_pm a ha hboth
  have hpm : mp ≠ mm := fun e => by rw [e, hm] at hp; norm_num at hp
  have hPf : (sectorProj Sign.minus : Matrix (Fin 2 → M) (Fin 2 → M) ℂ) ![mp, mm] ![mp, mm] ≠ 0 := by
    apply sectorProj_minus_diag
    intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]
  have hPg : (sectorProj Sign.minus : Matrix (Fin 2 → M) (Fin 2 → M) ℂ) ![mm, mp] ![mm, mp] ≠ 0 := by
    apply sectorProj_minus_diag
    intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]
  refine ⟨sectorProj Sign.minus * Matrix.single ![mp, mm] ![mm, mp] 1 * sectorProj Sign.minus,
    PEP_idem _ _ _, ?_⟩
  rw [keptW_still a ha, freshW_still a ha]
  intro h
  have e := congrFun (congrFun h ![mp, mm]) ![mm, mp]
  try simp only at e
  have hk : ∏ j, (Real.cos (3 * (Real.pi / 12) * a (![mp, mm] j) - 3 * (Real.pi / 12) * a (![mm, mp] j)) : ℂ)
      = 0 := by
    rw [Fin.prod_univ_two]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons]
    rw [hp, hm, show 3 * (Real.pi / 12) * 1 - 3 * (Real.pi / 12) * -1 = Real.pi / 2 by ring, Real.cos_pi_div_two]
    simp
  have hfr : ∏ j, (Real.cos (Real.pi / 12 * a (![mp, mm] j) - Real.pi / 12 * a (![mm, mp] j)) : ℂ)
      = (Real.cos (Real.pi / 6) : ℂ) ^ 2 := by
    rw [Fin.prod_univ_two]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons]
    rw [hp, hm, show Real.pi / 12 * 1 - Real.pi / 12 * -1 = Real.pi / 6 by ring,
      show Real.pi / 12 * -1 - Real.pi / 12 * 1 = -(Real.pi / 6) by ring, Real.cos_neg]
    ring
  rw [hk, hfr, mul_zero, PEP_apply] at e
  exact mul_ne_zero (mul_ne_zero hPf hPg) (pow_ne_zero 3 (pow_ne_zero 2 amend3_cos_ne)) e.symm

/-- AMENDMENT 3. **The same at N = 3 with exactly three modes or more** (`3 ≤ card M` in place of `4 ≤ card M`).
    Witness `P|(m+,m-,m3)><(m-,m+,m3)|P`: entry `(1/6)^2`, multiplied by `0` kept and by `(cos (π/6))^6` fresh. -/
theorem walker_kept_not_divisible_minus_three (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') (h3 : 3 ≤ Fintype.card M) :
    ∃ ρ : Matrix (Fin 3 → M) (Fin 3 → M) ℂ, sectorProj Sign.minus * ρ * sectorProj Sign.minus = ρ ∧
      keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)) ρ ≠
      freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12) ρ := by
  obtain ⟨mp, mm, hp, hm⟩ := amend3_pm a ha hboth
  have hpm : mp ≠ mm := fun e => by rw [e, hm] at hp; norm_num at hp
  obtain ⟨m3, hm3⟩ := exists_not_mem_of_card ({mp, mm} : Finset M)
    (lt_of_le_of_lt Finset.card_le_two (by omega))
  simp only [Finset.mem_insert, Finset.mem_singleton, not_or] at hm3
  have hPf : (sectorProj Sign.minus : Matrix (Fin 3 → M) (Fin 3 → M) ℂ) ![mp, mm, m3] ![mp, mm, m3] ≠ 0 := by
    apply sectorProj_minus_diag
    intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]
  have hPg : (sectorProj Sign.minus : Matrix (Fin 3 → M) (Fin 3 → M) ℂ) ![mm, mp, m3] ![mm, mp, m3] ≠ 0 := by
    apply sectorProj_minus_diag
    intro i j h; fin_cases i <;> fin_cases j <;> simp_all [eq_comm]
  refine ⟨sectorProj Sign.minus * Matrix.single ![mp, mm, m3] ![mm, mp, m3] 1 * sectorProj Sign.minus,
    PEP_idem _ _ _, ?_⟩
  rw [keptW_still a ha, freshW_still a ha]
  intro h
  have e := congrFun (congrFun h ![mp, mm, m3]) ![mm, mp, m3]
  try simp only at e
  have hk : ∏ j, (Real.cos (3 * (Real.pi / 12) * a (![mp, mm, m3] j) -
      3 * (Real.pi / 12) * a (![mm, mp, m3] j)) : ℂ) = 0 := by
    rw [Fin.prod_univ_three]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons]
    rw [hp, hm, show 3 * (Real.pi / 12) * 1 - 3 * (Real.pi / 12) * -1 = Real.pi / 2 by ring, Real.cos_pi_div_two]
    simp
  have hfr : ∏ j, (Real.cos (Real.pi / 12 * a (![mp, mm, m3] j) - Real.pi / 12 * a (![mm, mp, m3] j)) : ℂ)
      = (Real.cos (Real.pi / 6) : ℂ) ^ 2 := by
    rw [Fin.prod_univ_three]
    simp only [Matrix.cons_val_zero, Matrix.cons_val_one, Matrix.head_cons, Matrix.cons_val_two,
      Matrix.tail_cons, sub_self, Real.cos_zero, Complex.ofReal_one, mul_one]
    rw [hp, hm, show Real.pi / 12 * 1 - Real.pi / 12 * -1 = Real.pi / 6 by ring,
      show Real.pi / 12 * -1 - Real.pi / 12 * 1 = -(Real.pi / 6) by ring, Real.cos_neg]
    ring
  rw [hk, hfr, mul_zero, PEP_apply] at e
  exact mul_ne_zero (mul_ne_zero hPf hPg) (pow_ne_zero 3 (pow_ne_zero 2 amend3_cos_ne)) e.symm

/-- AMENDMENT 3. **The reader theorem per walker with the corrected bound**: `walker_kept_not_divisible` with
    `hcard` weakened from `N + 1 ≤ card M` to `N ≤ card M` (the minus sector not zero). Below `N` modes the minus
    sector is zero and the bound is forced (plant P-A3-LE). -/
theorem walker_kept_not_divisible_le {N : ℕ} (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') (hcard : ε = Sign.minus → N ≤ Fintype.card M) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → M) (Fin N → M) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)) ρ ≠
      freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12) ρ := by
  by_cases hc : ε = Sign.minus → N + 1 ≤ Fintype.card M
  · exact walker_kept_not_divisible ε a ha hboth hc hN
  · push_neg at hc
    obtain ⟨hε, hlt⟩ := hc
    subst hε
    have hle := hcard rfl
    have h2 : 1 < Fintype.card M := by
      obtain ⟨m, m', h⟩ := hboth
      exact Fintype.one_lt_card_iff.2 ⟨m, m', fun e => h (e ▸ rfl)⟩
    obtain ⟨h1, h3⟩ := hN
    interval_cases N
    · omega
    · exact walker_kept_not_divisible_minus_two a ha hboth
    · exact walker_kept_not_divisible_minus_three a ha hboth hle

/-- The fine cell's eigenvalues `+1, -1` (`σz`), and its two-walker lists `(+,-)` and `(-,+)`. -/
def walkerFineA : Fin 2 → ℝ := ![1, -1]
def walkerFineF : Fin 2 → Fin 2 := ![0, 1]
def walkerFineG : Fin 2 → Fin 2 := ![1, 0]

/-- The one state of the minus sector at the fine cell, N = 2: `(|+-> - |-+>)(<+-| - <-+|) / 2`. -/
noncomputable def walkerFineRho : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ :=
  (2 : ℂ) • (sectorProj Sign.minus * Matrix.single walkerFineF walkerFineF 1 * sectorProj Sign.minus)

lemma walkerFine_Pff : (sectorProj Sign.minus : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ) walkerFineF walkerFineF
    = 1 / 2 := by
  rw [sectorProj_diag_inj Sign.minus walkerFineF (by decide)]
  norm_num [Nat.factorial]

lemma walkerFine_P_off (x y : Fin 2 → Fin 2) (hxy : x ≠ y) (hs : relabel (Equiv.swap (0 : Fin 2) 1) y = x) :
    (sectorProj Sign.minus : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ) x y = -1 / 2 := by
  simp only [sectorProj, Matrix.smul_apply, Matrix.sum_apply, smul_eq_mul]
  rw [sum_perm2]
  simp only [Matrix.smul_apply, relabelMat, relabel_one5, hs, if_neg hxy, if_true, signC, smul_eq_mul,
    Equiv.Perm.sign_swap (show (0 : Fin 2) ≠ 1 by decide)]
  norm_num [Nat.factorial]

lemma walkerFine_Pfg : (sectorProj Sign.minus : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ) walkerFineF walkerFineG
    = -1 / 2 :=
  walkerFine_P_off _ _ (by decide) (relabel_swap5 1 0)

lemma walkerFine_Pgf : (sectorProj Sign.minus : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ) walkerFineG walkerFineF
    = -1 / 2 :=
  walkerFine_P_off _ _ (by decide) (relabel_swap5 0 1)

lemma walkerFineRho_apply (x y : Fin 2 → Fin 2) :
    walkerFineRho x y = 2 * ((sectorProj Sign.minus : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ) x walkerFineF *
      sectorProj Sign.minus walkerFineF y) := by
  rw [walkerFineRho, Matrix.smul_apply, PEP_apply, smul_eq_mul]

/-- AMENDMENT 3. **The sizes at the fine cell, N = 2, minus sector, `θ = π/12`**: the one state of the sector (trace
    `1/2 + 1/2 = 1`, coherence `-1/2`); its coherence is `0` after the kept beat and `-27/128` after the fresh one
    (`-1/2` times `cos (π/2) cos (-π/2) = 0` against `-1/2` times `(cos (π/6) cos (-π/6)) ^ 3 = 27/64`). The `(g, f)`
    entry is the same by the same closed forms, and the diagonal is unchanged by both, so kept minus fresh has
    Hilbert-Schmidt square `2 (27/128) ^ 2 = 729/8192`. -/
theorem walker_minus_two_fine_sizes :
    sectorProj Sign.minus * walkerFineRho * sectorProj Sign.minus = walkerFineRho ∧
      walkerFineRho walkerFineF walkerFineF = 1 / 2 ∧ walkerFineRho walkerFineG walkerFineG = 1 / 2 ∧
      walkerFineRho walkerFineF walkerFineG = -1 / 2 ∧
      keptW (beat (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2))
        (diagonal (fun m => (walkerFineA m : ℂ))) (Real.pi / 12)) walkerFineRho walkerFineF walkerFineG = 0 ∧
      freshBeatW (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2))
        (diagonal (fun m => (walkerFineA m : ℂ))) (Real.pi / 12) walkerFineRho walkerFineF walkerFineG = -27 / 128 := by
  have hA : ∀ m, walkerFineA m = 1 ∨ walkerFineA m = -1 := by
    intro m; fin_cases m <;> simp [walkerFineA]
  have a0 : walkerFineA (walkerFineF 0) = 1 := by simp [walkerFineA, walkerFineF]
  have a1 : walkerFineA (walkerFineF 1) = -1 := by simp [walkerFineA, walkerFineF]
  have b0 : walkerFineA (walkerFineG 0) = -1 := by simp [walkerFineA, walkerFineG]
  have b1 : walkerFineA (walkerFineG 1) = 1 := by simp [walkerFineA, walkerFineG]
  have hfg : walkerFineRho walkerFineF walkerFineG = -1 / 2 := by
    rw [walkerFineRho_apply, walkerFine_Pff, walkerFine_Pfg]; norm_num
  refine ⟨?_, ?_, ?_, hfg, ?_, ?_⟩
  · rw [walkerFineRho, Matrix.mul_smul, Matrix.smul_mul, PEP_idem]
  · rw [walkerFineRho_apply, walkerFine_Pff]; norm_num
  · rw [walkerFineRho_apply, walkerFine_Pgf, walkerFine_Pfg]; norm_num
  · rw [keptW_still walkerFineA hA]
    simp only
    rw [Fin.prod_univ_two, a0, a1, b0, b1,
      show 3 * (Real.pi / 12) * 1 - 3 * (Real.pi / 12) * -1 = Real.pi / 2 by ring, Real.cos_pi_div_two]
    simp
  · rw [freshW_still walkerFineA hA]
    simp only
    rw [Fin.prod_univ_two, a0, a1, b0, b1, show Real.pi / 12 * 1 - Real.pi / 12 * -1 = Real.pi / 6 by ring,
      show Real.pi / 12 * -1 - Real.pi / 12 * 1 = -(Real.pi / 6) by ring, Real.cos_neg, Real.cos_pi_div_six, hfg]
    have hs : ((Real.sqrt 3 : ℝ) : ℂ) ^ 2 = 3 := by
      rw [← Complex.ofReal_pow, Real.sq_sqrt (by norm_num)]; norm_num
    push_cast
    linear_combination (-(((Real.sqrt 3 : ℝ) : ℂ) ^ 4 + 3 * ((Real.sqrt 3 : ℝ) : ℂ) ^ 2 + 9) / 128) * hs

end Amend3
end

end CIRISHolon.LocalStateDraft
