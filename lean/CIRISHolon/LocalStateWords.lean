/-
CIRISHolon.LocalStateWords: A9a's owed clause "word" (LOCAL-STATE-2, `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`,
answers-table row 3 and section 5): "the multi-word rows are the formula only". `LocalState` puts a type behind
the one-word entries only (`card_cell_oneWord`, `card_cellNone_oneWord`). Here the multi-word rows `[1,1]`, `[2,1]`,
`[1,1,1]` get the same two things the one-word rows have:

  * a TYPE: `WordsIdx` (kept reader, per walker or per site) and `WordsIdxNone` (no reader), one index block a
    word, the occupants of word `i` being `ns[i]` many and told apart from other words by their word; its size is
    `jointCount` for EVERY list of word counts (`card_words`, `card_wordsNone`), so the table's multi-word rows are
    sizes of a typed state space (`table_words_typed`);
  * the SECTOR RANKS: on the labelled amplitudes, one word a factor, labels assigned to the words in a fixed order
    (section 8 of the stake), the exchange-sign projector is the Kronecker product of the one-word sector
    projectors (`LocalState.sectorProj`), times the identity on the site readers per site. Its rank is the multiset
    entry (plus) or the exclusion entry (minus) of `jointCount` (`sector_rank_words2`, `sector_rank_words3` and
    with the readers `table_words_sector`).

`LocalState.lean` is not edited. Nothing here is `sorry`, a new axiom or `native_decide`.
-/
import CIRISHolon.LocalState

namespace CIRISHolon.LocalStateWords

open CIRISHolon.LocalStateDraft Matrix
open scoped Kronecker

noncomputable section

/-! ## 1. The type behind the multi-word rows -/

/-- **The state index of a cell with several words.** Block `i` is the set of the `ns[i]` occupants of word `i`,
    each with what it carries (its site and spin; its word is the block's; per walker its own reader bit). The site
    readers (per site) are held once, shared by every word. -/
structure WordsIdx (rule : IndexRule) (r : ReaderPlace) (V : Type) (ns : List ℕ) where
  occ : (i : Fin ns.length) → SetIdx (Carried r (Mode V (Fin 2) Unit)) ns[i.1] rule
  sites : SiteReaders r V

/-- The reader-free multi-word index (the "none" column). -/
abbrev WordsIdxNone (rule : IndexRule) (V : Type) (ns : List ℕ) :=
  (i : Fin ns.length) → SetIdx (Mode V (Fin 2) Unit) ns[i.1] rule

def wordsEquiv (rule : IndexRule) (r : ReaderPlace) (V : Type) (ns : List ℕ) :
    WordsIdx rule r V ns ≃
      ((i : Fin ns.length) → SetIdx (Carried r (Mode V (Fin 2) Unit)) ns[i.1] rule) × SiteReaders r V where
  toFun c := (c.occ, c.sites)
  invFun p := ⟨p.1, p.2⟩
  left_inv _ := rfl
  right_inv _ := rfl

instance instFintypeWordsIdx (rule : IndexRule) (r : ReaderPlace) (V : Type) [Fintype V] [DecidableEq V]
    (ns : List ℕ) : Fintype (WordsIdx rule r V ns) :=
  Fintype.ofEquiv _ (wordsEquiv rule r V ns).symm

/-- One word's block has the one-word count of `jointCount` without the site factor. -/
theorem card_block (rule : IndexRule) (r : ReaderPlace) (V : Type) [Fintype V] [DecidableEq V] (n : ℕ) :
    Fintype.card (SetIdx (Carried r (Mode V (Fin 2) Unit)) n rule) =
      ruleCount rule (localModes (some r) (Fintype.card V)) n := by
  have hM : Fintype.card (Mode V (Fin 2) Unit) = Fintype.card V * 2 := by simp
  cases r <;> cases rule <;>
    simp only [card_labelled, card_multiset, card_exclusion, card_carried_perWalker, card_carried_perSite, hM,
      ruleCount, localModes, if_true, if_false, Option.some.injEq, reduceCtorEq, mul_one]

theorem card_blockNone (rule : IndexRule) (V : Type) [Fintype V] [DecidableEq V] (n : ℕ) :
    Fintype.card (SetIdx (Mode V (Fin 2) Unit) n rule) = ruleCount rule (localModes none (Fintype.card V)) n := by
  have hM : Fintype.card (Mode V (Fin 2) Unit) = Fintype.card V * 2 := by simp
  cases rule <;>
    simp only [card_labelled, card_multiset, card_exclusion, hM, ruleCount, localModes, reduceCtorEq, if_false,
      mul_one]

theorem card_siteReaders_eq (r : ReaderPlace) (V : Type) [Fintype V] [DecidableEq V] :
    Fintype.card (SiteReaders r V) = siteFactor (some r) (Fintype.card V) := by
  cases r
  · rw [card_siteReaders_perWalker]; simp [siteFactor]
  · rw [card_siteReaders_perSite]; simp [siteFactor]

/-- **The multi-word rows are sizes of a typed state space**, for every list of word counts, every index rule and
    every kept placement. -/
theorem card_words (rule : IndexRule) (r : ReaderPlace) (V : Type) [Fintype V] [DecidableEq V] (ns : List ℕ) :
    Fintype.card (WordsIdx rule r V ns) = jointCount rule (some r) (Fintype.card V) ns := by
  rw [Fintype.card_congr (wordsEquiv rule r V ns), Fintype.card_prod, Fintype.card_pi, card_siteReaders_eq,
    jointCount, mul_comm]
  congr 1
  simp only [card_block]
  exact Fin.prod_univ_fun_getElem ns (ruleCount rule (localModes (some r) (Fintype.card V)))

/-- The same for the "none" column. -/
theorem card_wordsNone (rule : IndexRule) (V : Type) [Fintype V] [DecidableEq V] (ns : List ℕ) :
    Fintype.card (WordsIdxNone rule V ns) = jointCount rule none (Fintype.card V) ns := by
  rw [Fintype.card_pi, jointCount]
  simp only [card_blockNone, siteFactor, reduceCtorEq, if_false, one_mul]
  exact Fin.prod_univ_fun_getElem ns (ruleCount rule (localModes none (Fintype.card V)))

/-- **The table's multi-word rows at the fine cell, as type sizes** (section 5: `[1,1]` 4/4/4, 8/8/8, 16/16/16;
    `[2,1]` 8/6/2, 16/12/4, 64/40/24; `[1,1,1]` 8/8/8, 16/16/16, 64/64/64; labelled / multiset / exclusion). -/
theorem table_words_typed :
    (Fintype.card (WordsIdxNone .labelled (Fin 1) [1, 1]), Fintype.card (WordsIdxNone .multiset (Fin 1) [1, 1]),
      Fintype.card (WordsIdxNone .exclusion (Fin 1) [1, 1])) = (4, 4, 4) ∧
    (Fintype.card (WordsIdx .labelled .perSite (Fin 1) [1, 1]),
      Fintype.card (WordsIdx .multiset .perSite (Fin 1) [1, 1]),
      Fintype.card (WordsIdx .exclusion .perSite (Fin 1) [1, 1])) = (8, 8, 8) ∧
    (Fintype.card (WordsIdx .labelled .perWalker (Fin 1) [1, 1]),
      Fintype.card (WordsIdx .multiset .perWalker (Fin 1) [1, 1]),
      Fintype.card (WordsIdx .exclusion .perWalker (Fin 1) [1, 1])) = (16, 16, 16) ∧
    (Fintype.card (WordsIdxNone .labelled (Fin 1) [2, 1]), Fintype.card (WordsIdxNone .multiset (Fin 1) [2, 1]),
      Fintype.card (WordsIdxNone .exclusion (Fin 1) [2, 1])) = (8, 6, 2) ∧
    (Fintype.card (WordsIdx .labelled .perSite (Fin 1) [2, 1]),
      Fintype.card (WordsIdx .multiset .perSite (Fin 1) [2, 1]),
      Fintype.card (WordsIdx .exclusion .perSite (Fin 1) [2, 1])) = (16, 12, 4) ∧
    (Fintype.card (WordsIdx .labelled .perWalker (Fin 1) [2, 1]),
      Fintype.card (WordsIdx .multiset .perWalker (Fin 1) [2, 1]),
      Fintype.card (WordsIdx .exclusion .perWalker (Fin 1) [2, 1])) = (64, 40, 24) ∧
    (Fintype.card (WordsIdxNone .labelled (Fin 1) [1, 1, 1]),
      Fintype.card (WordsIdxNone .multiset (Fin 1) [1, 1, 1]),
      Fintype.card (WordsIdxNone .exclusion (Fin 1) [1, 1, 1])) = (8, 8, 8) ∧
    (Fintype.card (WordsIdx .labelled .perSite (Fin 1) [1, 1, 1]),
      Fintype.card (WordsIdx .multiset .perSite (Fin 1) [1, 1, 1]),
      Fintype.card (WordsIdx .exclusion .perSite (Fin 1) [1, 1, 1])) = (16, 16, 16) ∧
    (Fintype.card (WordsIdx .labelled .perWalker (Fin 1) [1, 1, 1]),
      Fintype.card (WordsIdx .multiset .perWalker (Fin 1) [1, 1, 1]),
      Fintype.card (WordsIdx .exclusion .perWalker (Fin 1) [1, 1, 1])) = (64, 64, 64) := by
  simp only [card_words, card_wordsNone, Fintype.card_fin]
  decide

/-! ## 2. The sector ranks on several words -/

/-- The index rule a sector's rank counts: plus the multiset, minus the exclusion. -/
def sectorRule : Sign → IndexRule
  | .plus => .multiset
  | .minus => .exclusion

/-- One word: the sector rank is the `ruleCount` of the sector's rule (`sector_rank_plus`, `sector_rank_minus`). -/
theorem sector_rank_ruleCount {C : Type} [Fintype C] [DecidableEq C] (N : ℕ) (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ).rank = ruleCount (sectorRule ε) (Fintype.card C) N := by
  cases ε
  · rw [sector_rank_plus, card_multiset]; rfl
  · rw [sector_rank_minus, card_exclusion]; rfl

/-- The Kronecker product of two projectors is a projector of rank the product of the ranks. -/
theorem rank_kronecker_idem {ι κ : Type} [Fintype ι] [DecidableEq ι] [Fintype κ] [DecidableEq κ]
    (P : Matrix ι ι ℂ) (Q : Matrix κ κ ℂ) (hP : P * P = P) (hQ : Q * Q = Q) :
    (P ⊗ₖ Q) * (P ⊗ₖ Q) = P ⊗ₖ Q ∧ (P ⊗ₖ Q).rank = P.rank * Q.rank := by
  have hPQ : (P ⊗ₖ Q) * (P ⊗ₖ Q) = P ⊗ₖ Q := by rw [← mul_kronecker_mul, hP, hQ]
  refine ⟨hPQ, ?_⟩
  apply Nat.cast_injective (R := ℂ)
  rw [rank_eq_trace_of_idem _ hPQ, trace_kronecker, Nat.cast_mul, rank_eq_trace_of_idem _ hP,
    rank_eq_trace_of_idem _ hQ]

theorem sectorProj_idem' {C : Type} [Fintype C] [DecidableEq C] (N : ℕ) (ε : Sign) :
    (sectorProj ε : Matrix (Fin N → C) (Fin N → C) ℂ) * sectorProj ε = sectorProj ε :=
  sectorProj_idem ε

/-- **Two words.** On the labelled amplitudes of `a` occupants of word 1 and `b` of word 2, the sector projector
    (relabelling within each word, with the sign) has rank the product of the one-word counts. -/
theorem sector_rank_words2 {C : Type} [Fintype C] [DecidableEq C] (a b : ℕ) (ε : Sign) :
    ((sectorProj ε : Matrix (Fin a → C) (Fin a → C) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin b → C) (Fin b → C) ℂ)).rank =
      ruleCount (sectorRule ε) (Fintype.card C) a * ruleCount (sectorRule ε) (Fintype.card C) b := by
  rw [(rank_kronecker_idem _ _ (sectorProj_idem' a ε) (sectorProj_idem' b ε)).2, sector_rank_ruleCount,
    sector_rank_ruleCount]

/-- **Three words.** -/
theorem sector_rank_words3 {C : Type} [Fintype C] [DecidableEq C] (a b c : ℕ) (ε : Sign) :
    (((sectorProj ε : Matrix (Fin a → C) (Fin a → C) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin b → C) (Fin b → C) ℂ)) ⊗ₖ
        (sectorProj ε : Matrix (Fin c → C) (Fin c → C) ℂ)).rank =
      ruleCount (sectorRule ε) (Fintype.card C) a * ruleCount (sectorRule ε) (Fintype.card C) b *
        ruleCount (sectorRule ε) (Fintype.card C) c := by
  have h2 := rank_kronecker_idem _ _ (sectorProj_idem' (C := C) a ε) (sectorProj_idem' (C := C) b ε)
  rw [(rank_kronecker_idem _ _ h2.1 (sectorProj_idem' c ε)).2, h2.2, sector_rank_ruleCount,
    sector_rank_ruleCount, sector_rank_ruleCount]

/-- Per site: the sector projector times the identity on the site readers. -/
theorem rank_kronecker_one {ι κ : Type} [Fintype ι] [DecidableEq ι] [Fintype κ] [DecidableEq κ]
    (P : Matrix ι ι ℂ) (hP : P * P = P) :
    (P ⊗ₖ (1 : Matrix κ κ ℂ)) * (P ⊗ₖ (1 : Matrix κ κ ℂ)) = P ⊗ₖ (1 : Matrix κ κ ℂ) ∧
      (P ⊗ₖ (1 : Matrix κ κ ℂ)).rank = P.rank * Fintype.card κ := by
  have h := rank_kronecker_idem P (1 : Matrix κ κ ℂ) hP (mul_one 1)
  exact ⟨h.1, by rw [h.2, rank_one]⟩

/-- **The table's multi-word rows at the fine cell, as sector ranks** (multiset entry = plus, exclusion entry =
    minus): `none` on the modes, `site` on the modes with the identity on the one site reader, `walker` on the
    modes with each occupant's bit. The ranks are `jointCount (sectorRule ε)` and the numbers of section 5. -/
theorem table_words_sector (ε : Sign) :
    let Mo := Mode (Fin 1) (Fin 2) Unit
    let W := Carried .perWalker Mo
    ((sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)).rank = jointCount (sectorRule ε) none 1 [1, 1] ∧
    (((sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)) ⊗ₖ (1 : Matrix (Fin 1 → Bool) (Fin 1 → Bool) ℂ)).rank =
        jointCount (sectorRule ε) (some .perSite) 1 [1, 1] ∧
    ((sectorProj ε : Matrix (Fin 1 → W) (Fin 1 → W) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → W) (Fin 1 → W) ℂ)).rank =
        jointCount (sectorRule ε) (some .perWalker) 1 [1, 1] ∧
    ((sectorProj ε : Matrix (Fin 2 → Mo) (Fin 2 → Mo) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)).rank = jointCount (sectorRule ε) none 1 [2, 1] ∧
    (((sectorProj ε : Matrix (Fin 2 → Mo) (Fin 2 → Mo) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)) ⊗ₖ (1 : Matrix (Fin 1 → Bool) (Fin 1 → Bool) ℂ)).rank =
        jointCount (sectorRule ε) (some .perSite) 1 [2, 1] ∧
    ((sectorProj ε : Matrix (Fin 2 → W) (Fin 2 → W) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → W) (Fin 1 → W) ℂ)).rank =
        jointCount (sectorRule ε) (some .perWalker) 1 [2, 1] ∧
    (((sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)).rank = jointCount (sectorRule ε) none 1 [1, 1, 1] ∧
    ((((sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → Mo) (Fin 1 → Mo) ℂ)) ⊗ₖ
        (1 : Matrix (Fin 1 → Bool) (Fin 1 → Bool) ℂ)).rank = jointCount (sectorRule ε) (some .perSite) 1 [1, 1, 1] ∧
    (((sectorProj ε : Matrix (Fin 1 → W) (Fin 1 → W) ℂ) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → W) (Fin 1 → W) ℂ)) ⊗ₖ
        (sectorProj ε : Matrix (Fin 1 → W) (Fin 1 → W) ℂ)).rank =
        jointCount (sectorRule ε) (some .perWalker) 1 [1, 1, 1] := by
  intro Mo W
  have hMo : Fintype.card Mo = localModes none 1 := by simp [Mo, localModes]
  have hW : Fintype.card W = localModes (some .perWalker) 1 := by
    simp only [W, card_carried_perWalker, Mo]; simp [localModes]
  have hR : Fintype.card (Fin 1 → Bool) = siteFactor (some .perSite) 1 := by simp [siteFactor]
  have hMoS : Fintype.card Mo = localModes (some .perSite) 1 := by simp [Mo, localModes]
  have i11 := (rank_kronecker_idem _ _ (sectorProj_idem' (C := Mo) 1 ε) (sectorProj_idem' (C := Mo) 1 ε))
  have i21 := (rank_kronecker_idem _ _ (sectorProj_idem' (C := Mo) 2 ε) (sectorProj_idem' (C := Mo) 1 ε))
  have i111 := rank_kronecker_idem _ _ i11.1 (sectorProj_idem' (C := Mo) 1 ε)
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · rw [sector_rank_words2, hMo]; simp [jointCount, siteFactor]
  · rw [(rank_kronecker_one (κ := Fin 1 → Bool) _ i11.1).2, sector_rank_words2, hMoS, hR]
    simp [jointCount, mul_comm]
  · rw [sector_rank_words2, hW]; simp [jointCount, siteFactor]
  · rw [sector_rank_words2, hMo]; simp [jointCount, siteFactor]
  · rw [(rank_kronecker_one (κ := Fin 1 → Bool) _ i21.1).2, sector_rank_words2, hMoS, hR]
    simp [jointCount, mul_comm]
  · rw [sector_rank_words2, hW]; simp [jointCount, siteFactor]
  · rw [sector_rank_words3, hMo]; simp [jointCount, siteFactor, mul_assoc]
  · rw [(rank_kronecker_one (κ := Fin 1 → Bool) _ i111.1).2, sector_rank_words3, hMoS, hR]
    simp [jointCount, mul_comm, mul_assoc]
  · rw [sector_rank_words3, hW]; simp [jointCount, siteFactor, mul_assoc]

/-- The sector-rank rows, read as numbers: plus gives the multiset entries, minus the exclusion entries of
    section 5 (`table_fine`). -/
theorem table_words_sector_numbers :
    (jointCount (sectorRule .plus) none 1 [1, 1], jointCount (sectorRule .minus) none 1 [1, 1],
      jointCount (sectorRule .plus) (some .perSite) 1 [1, 1], jointCount (sectorRule .minus) (some .perSite) 1 [1, 1],
      jointCount (sectorRule .plus) (some .perWalker) 1 [1, 1],
      jointCount (sectorRule .minus) (some .perWalker) 1 [1, 1]) = (4, 4, 8, 8, 16, 16) ∧
    (jointCount (sectorRule .plus) none 1 [2, 1], jointCount (sectorRule .minus) none 1 [2, 1],
      jointCount (sectorRule .plus) (some .perSite) 1 [2, 1], jointCount (sectorRule .minus) (some .perSite) 1 [2, 1],
      jointCount (sectorRule .plus) (some .perWalker) 1 [2, 1],
      jointCount (sectorRule .minus) (some .perWalker) 1 [2, 1]) = (6, 2, 12, 4, 40, 24) ∧
    (jointCount (sectorRule .plus) none 1 [1, 1, 1], jointCount (sectorRule .minus) none 1 [1, 1, 1],
      jointCount (sectorRule .plus) (some .perSite) 1 [1, 1, 1],
      jointCount (sectorRule .minus) (some .perSite) 1 [1, 1, 1],
      jointCount (sectorRule .plus) (some .perWalker) 1 [1, 1, 1],
      jointCount (sectorRule .minus) (some .perWalker) 1 [1, 1, 1]) = (8, 8, 16, 16, 64, 64) := by
  decide

end

end CIRISHolon.LocalStateWords
