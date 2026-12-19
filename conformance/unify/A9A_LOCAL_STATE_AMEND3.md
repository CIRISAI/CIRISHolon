# A9a LOCAL-STATE-2, amendment 3: the reason given for the named limit L-FINE-EXCL is wrong per walker at N = 2; the limit is corrected and the stronger statement is staked

2026-12-19. Stake `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`, frozen at `2082dcf2bc2f38e44e1b41c191664f66943bdc08`
and not edited here. Amendment 1 (`A9A_LOCAL_STATE_AMEND1.md`, 18811d81) and amendment 2 (`A9A_LOCAL_STATE_AMEND2.md`,
e2868459) stand. Written by the CIRISHolon forward study of A9a (Claude) at the session lead's direction, after the
results (`A9A_LOCAL_STATE_RESULTS.md`, finding section, 71fc7dde). Committed alone, before any proof of the statements
in section 5. No person has reviewed it.

## 1. The staked sentence, in its four places

- Section 2, named limit L-FINE-EXCL (`A9A_LOCAL_STATE_STAKE_2.md:197-201`): "In the MINUS sector at the fine cell
  without a per-walker bit (2 modes) that excludes N = 2, 3, and the exclusion is forced: the minus sector has
  dimension 1 at N = 2 and 0 at N = 3, so R in the sector is one state or none, and kept and fresh agree trivially
  (the theorem would be false, not unproved)."
- Section 3, what the statements must not assume (`:303`): "`ε = minus → N + 1 ≤ card M` (still regime only;
  L-FINE-EXCL says why it is forced in the minus sector and absent in the plus)".
- Section 16, hole 2 of the fourth reader (`:942`): "at the fine cell under exclusion R in the sector is one state
  (N = 2) or none (N = 3), so the theorem would be false, not unproved."
- The docstring of `walker_kept_not_divisible` (`lean/CIRISHolon/LocalState.lean:1670-1671`): "In the minus sector it
  is forced: with `N` modes or fewer the sector is one state or none and kept equals fresh."

Two further places carry the limit and are true as written: section 13 (`:829-830`, "Not claimed: anything at the fine
cell in the minus sector at N = 2, 3 from the still-regime reader theorems (L-FINE-EXCL: R there is one state or
none)") disclaims only; section 14 (`:890`) and section 2 (`:202`) give what A9b may assume, corrected in section 4.

## 2. What had been seen when this was written (all of it)

1. The two closed forms, proved for every `ρ` with no bound on the modes: `keptW_still` (`LocalState.lean:1429`), the
   kept beat multiplies the entry `ρ f g` by `∏ j, cos (3θ a(f j) - 3θ a(g j))`; `freshW_still` (`:1435`), the fresh
   beat by `(∏ j, cos (θ a(f j) - θ a(g j)))^3`.
2. The arithmetic of the results' finding: at the fine cell (`V = Unit`, two modes, `a = +1, -1`, `σz`), N = 2, minus
   sector, `θ = π/12`, the one state of the sector `(|+-> - |-+>)(<+-| - <-+|)/2` has coherence `ρ(+-, -+) = -1/2`;
   kept multiplies it by `cos (π/2) cos (-π/2) = 0`, fresh by `(cos (π/6) cos (-π/6))^3 = 27/64`, giving `0` against
   `-27/128`. Kept minus fresh has Hilbert-Schmidt square `2 (27/128)^2 = 729/8192`.
3. The second instrument's observation outside the stake (`a9a_local_state/logs/g5_run3_gate.log:52-57`), computed
   blind to this amendment, before it: per walker, still regime, fine cell, N = 2, minus sector, `σz`: kept differs
   from fresh at T1 = (4/5, 3/5) and T2 = (12/13, 5/13), first at `P|0,1><0,1|P`, HS² `95241197979648/2384185791015625`
   at T1 and `10355103902887583857920000/542800770374370512771595361` at T2; `σx` gives the same values; per site at
   N = 2 minus, kept equals fresh for `σz` and `σx`.
4. Before writing this, the session reproduced both of the instrument's values exactly from the two closed forms: the
   input `P|0,1><0,1|P` has entry `-1/4` at `(01, 10)`, so HS² is `2 (1/4)^2 (cos² 6θ - cos⁶ 2θ)^2`, with
   `cos 2θ = 7/25` at T1 and `119/169` at T2 (exact rationals; section 6 commits the check as a script).
5. The independent reader's read and the results' finding (71fc7dde): per site at N = 2 minus kept equals fresh
   (`siteBeat_still`, `siteFrame_still`; the shared reader is turned by the sum of the two eigenvalues, 0), so the
   sentence holds per site; at N = 3 with two modes the minus sector is zero and the sentence holds.
6. The session's own working beyond the finding: the same witness works per walker with any `M` that holds both
   eigenvalues at N = 2, and at N = 3 with exactly three modes (`f = (m+, m-, m3)`, `g = (m-, m+, m3)`: kept factor 0
   at the first label, fresh factor `(cos (π/6)^2)^3`, entry `ρ f g = (1/3!)^2 ≠ 0`). Arithmetic on the closed forms,
   on paper, before the statements below were written.
7. The statements of section 5 were elaborated with `sorry` bodies, no proof attempted, in a scratch copy of
   `LocalState.lean` (`lake env lean`, exit 0, four `sorry` warnings, no error) before this commit, to fix their
   text. No proof of any of them has been attempted.

## 3. What this is

An error in the stated REASON of a NAMED LIMIT. It is not an error in any rule, answer, bar, gate or staked theorem.
Every staked theorem is true as stated: `walker_kept_not_divisible` carries `hcard : ε = minus → N + 1 ≤ card M`, a
hypothesis stronger than its per-walker conclusion needs where `card M = N`; a stronger hypothesis makes a true
theorem narrower, not false. The sentence "kept and fresh agree trivially (the theorem would be false, not unproved)"
is wrong per walker at N = 2 on two modes: the minus sector there is one state, but one state is enough, because R is
a density matrix of the set's modes and the one state has a coherence between `(+,-)` and `(-,+)` that the kept reader
destroys and the fresh readers keep. The sentence counted states where it had to count entries. "Dimension 1, so R is
one state" is true; "so kept and fresh agree" does not follow. No rule's answer changes: READER-W reads
KEPT-NEEDED-PER-WALKER at every class, and this case adds an instance in its favour that the rule did not stake.

## 4. The correction of the limit

L-FINE-EXCL, as corrected (per walker, still regime, minus sector):

- With fewer than `N` modes the minus sector is zero: R in it is `0`, kept and fresh agree, and the exclusion is forced.
  At the fine cell this is N = 3 only.
- With `N` modes or more and both eigenvalues present, kept differs from fresh on a sector state: the exclusion is not
  forced. At the fine cell this is N = 2 (and N = 1), where `hcard` excluded it. The bound `N + 1 ≤ card M` is replaced
  per walker by `N ≤ card M` (section 5, `walker_kept_not_divisible_le`).
- Per site the limit stands as staked: at N = 2 minus on the fine cell per site kept equals fresh (finding, item 5),
  so the sentence is true per site there and `site_kept_not_divisible` keeps its bound and its docstring. Per site at
  N = 3 with exactly three modes nothing is claimed here.

**What A9b may now assume in that sector** (replacing the minus-sector clause of `:202` and `:890`): in the minus
sector, the still-regime reader result per walker wherever `N ≤ card M` with both eigenvalues present, so at the fine
cell for N = 1, 2 (the sector is zero at N = 3); per site, only where `N + 1 ≤ card M`, as staked (at the fine cell
N = 2 minus the shared site reader is not needed). The plus-sector clause and the walk's cell clause are unchanged.

## 5. The statements to be proved (written out exactly; `lean/CIRISHolon/LocalState.lean`, a new section `Amend3` at the end of the file, namespace `CIRISHolon.LocalStateDraft`)

```lean
section Amend3

variable {M : Type} [Fintype M] [DecidableEq M]

theorem walker_kept_not_divisible_minus_two (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') :
    ∃ ρ : Matrix (Fin 2 → M) (Fin 2 → M) ℂ, sectorProj Sign.minus * ρ * sectorProj Sign.minus = ρ ∧
      keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)) ρ ≠
      freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12) ρ

theorem walker_kept_not_divisible_minus_three (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') (h3 : 3 ≤ Fintype.card M) :
    ∃ ρ : Matrix (Fin 3 → M) (Fin 3 → M) ℂ, sectorProj Sign.minus * ρ * sectorProj Sign.minus = ρ ∧
      keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)) ρ ≠
      freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12) ρ

theorem walker_kept_not_divisible_le {N : ℕ} (ε : Sign) (a : M → ℝ) (ha : ∀ m, a m = 1 ∨ a m = -1)
    (hboth : ∃ m m', a m ≠ a m') (hcard : ε = Sign.minus → N ≤ Fintype.card M) (hN : 1 ≤ N ∧ N ≤ 3) :
    ∃ ρ : Matrix (Fin N → M) (Fin N → M) ℂ, sectorProj ε * ρ * sectorProj ε = ρ ∧
      keptW (beat (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12)) ρ ≠
      freshBeatW (Equiv.refl M) (Equiv.refl M) (Equiv.refl M) (diagonal (fun m => (a m : ℂ))) (Real.pi / 12) ρ

def walkerFineA : Fin 2 → ℝ := ![1, -1]
def walkerFineF : Fin 2 → Fin 2 := ![0, 1]
def walkerFineG : Fin 2 → Fin 2 := ![1, 0]

noncomputable def walkerFineRho : Matrix (Fin 2 → Fin 2) (Fin 2 → Fin 2) ℂ :=
  (2 : ℂ) • (sectorProj Sign.minus * stdBasisMatrix walkerFineF walkerFineF 1 * sectorProj Sign.minus)

theorem walker_minus_two_fine_sizes :
    sectorProj Sign.minus * walkerFineRho * sectorProj Sign.minus = walkerFineRho ∧
      walkerFineRho walkerFineF walkerFineF = 1 / 2 ∧ walkerFineRho walkerFineG walkerFineG = 1 / 2 ∧
      walkerFineRho walkerFineF walkerFineG = -1 / 2 ∧
      keptW (beat (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2))
        (diagonal (fun m => (walkerFineA m : ℂ))) (Real.pi / 12)) walkerFineRho walkerFineF walkerFineG = 0 ∧
      freshBeatW (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2)) (Equiv.refl (Fin 2))
        (diagonal (fun m => (walkerFineA m : ℂ))) (Real.pi / 12) walkerFineRho walkerFineF walkerFineG = -27 / 128

end Amend3
```

Which hypotheses each statement CONSTRUCTS (M-BOUND-HYPOTHESIS-UNMET): the regime of `walker_kept_not_divisible`
(no travel, `A` diagonal `±1`, `θ = π/12`) is constructed in each statement, not assumed: the travels are
`Equiv.refl`, `A` is `diagonal a` with `ha`, and the turn is the literal `Real.pi / 12`. The fine cell is constructed
in `walker_minus_two_fine_sizes` (`Fin 2` modes, `a = ![1, -1]`, `σz`) and its state is built as `2 P|+-><+-|P`, whose
trace `1/2 + 1/2 = 1` is stated. `hboth` and `h3` are the only hypotheses on `M`; `hcard` of the staked theorem is
weakened, in `walker_kept_not_divisible_le`, to the minus sector being nonzero.

`σx` is covered by the second instrument only (item 3 of section 2); the Lean statements are at diagonal `A`. The size
of the difference is stated in `walker_minus_two_fine_sizes` (kept `0`, fresh `-27/128` at the entry `(+-, -+)`); the
HS² `729/8192` is beside it, in its docstring.

## 6. The plants, and the independent check

Each plant is a mutation of one statement of section 5, applied by `a9a_local_state/plants_amend3/run_plants.sh` to a
temporary copy of `LocalState.lean` (after the proofs are written) and elaborated with `lake env lean`, one at a time.
A plant is CONVICTED when the copy exits nonzero with at least one `error` reported on a line inside the mutated
theorem, within 600 s. A plant FAILS (is not convicted) if the copy elaborates with exit 0, if no error falls inside
the mutated theorem, or if the run is stopped at 600 s: a timeout convicts nothing. Each mutated statement is false,
so no proof of it exists; the plant shows the proof refuses it by an error, not by running out of time. Each plant is
nonzero in the minus sector at the entry `(f, g)` it names: the coherence of a sector state between two orderings of
distinct modes, the carrier sector the statements read.

| plant | statement | mutation | why the mutated statement is false |
|---|---|---|---|
| P-A3-TWO | `walker_kept_not_divisible_minus_two` | `(Real.pi / 12)` → `0`, both places | at `θ = 0` kept equals fresh for every state (`walker_noread_divisible`) |
| P-A3-THREE | `walker_kept_not_divisible_minus_three` | `(Real.pi / 12)` → `0`, both places | the same |
| P-A3-LE | `walker_kept_not_divisible_le` | `N ≤ Fintype.card M` → `N ≤ Fintype.card M + 1` | at `M = Fin 2`, `N = 3`, minus, the sector is zero, so `ρ = 0` and kept equals fresh |
| P-A3-KEPT | `walker_minus_two_fine_sizes` | kept entry `= 0` → `= -1 / 2` | kept is `-1/2 · 0 = 0` by `keptW_still`; `-1/2` would be a reader that holds nothing |
| P-A3-FRESH | `walker_minus_two_fine_sizes` | `-27 / 128` → `-3 / 8` | `-3/8` is one frame's channel (`-1/2 · 3/4`), not three: fresh is `-27/128` by `freshW_still` |

The independent check: the second instrument's two values of item 3, section 2, computed blind to this amendment and
seen before the statements were written. `a9a_local_state/plants_amend3/closed_form_check.mjs` recomputes both from
`keptW_still` and `freshW_still` in exact rationals at T1 and T2 with the input `P|0,1><0,1|P` and compares them with
the strings printed in `g5_run3_gate.log`. EXACT: the check FAILS if either value differs in any digit. It checks the
closed forms against the instrument at the instrument's turns; the Lean statements are at `π/12`, where the instrument
has no value (M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME).

After the proofs: G1-local (0 errors, 0 `sorry` warnings in `LocalState.lean`), G2 (no declaration depends on
`sorryAx`; the new theorems on `propext`, `Classical.choice`, `Quot.sound` only; no new axiom, no `native_decide`),
G4 (`sigcheck.mjs`: 0 differences on signatures and bodies; the docstring of `walker_kept_not_divisible` is corrected
in the same commit as the proofs, a docstring and not a statement), each run by `run_gates.sh` with logs committed.

## 7. Audit form

The misfits this amendment contacts, as `conformance/gravity/MISFITS.md` states them. M-BOUND-HYPOTHESIS-UNMET: the
staked limit called a hypothesis forced that was not; section 5 says which hypotheses each new statement constructs.
M-UNTESTED-GAP: the case was excluded on a reason no one computed; it is now a statement with plants. M-VACUOUS-SUCCESS
and M-CONTROL-CANNOT-FAIL: each plant states the outcome that would count as it failing (section 6), and a mutated
statement must be refused by an error. M-PLANT-OBS and M-PLANT-SECTOR: each plant names its entry and its carrier
sector. M-RETRODICTION-AS-PREDICTION: everything seen before writing is listed in section 2; nothing here is a
forecast, and the new statements are read as proved or not, not as a hit. M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME:
the instrument's values are at its rational turns, the statements at `π/12`, and both are said. M-FIRST-VIOLATION-ONLY:
every place the sentence stands is listed (section 1).

The three relational misfits, discharged. M-READER-LEFT-OUT: the reader is in the state; the statements compare the
kept reader (in the state across the beat) with the fresh one, and the finding is that the kept reader is needed in a
case the stake excluded. M-LONE-READ-FOR-A-JOINT: the per-walker beat is a product over occupants
(`walker_walk_is_lone`), and the case is read on the set's own minus-sector state, whose coherence between `(+,-)` and
`(-,+)` no lone walker has; the per-site result (the shared reader) is kept apart and unchanged. M-JOINT-NOT-MEASURED:
the readers are traced together (`traceW` over every reader at once) and the set's R is compared entry by entry, not
one reader at a time.

M-IDLE-CALIBRATED-TIMEOUT: the plants' 600 s limit is set from the regime it runs in, the elaboration of the whole of
`LocalState.lean` on this machine (G1-local wall 195 s, `logs/summary.txt`; the scratch elaboration of item 7, section
2, 240 s), and it errs only toward convicting nothing: a plant stopped at the limit is not convicted. Considered and
judged not to apply, as in the stake and amendments 1 and 2: M-HOMOG (no Floquet family or locality claim here; the
word is the file's name), M-BARE-CHARGE (no charged pair; the word is "discharged"), M-COND-PROBE (no operator applied
after the step: the reader is inside the beat in both the kept and the fresh description).

misfits: M-BOUND-HYPOTHESIS-UNMET, M-UNTESTED-GAP, M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR,
M-RETRODICTION-AS-PREDICTION, M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME, M-FIRST-VIOLATION-ONLY, M-READER-LEFT-OUT,
M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-IDLE-CALIBRATED-TIMEOUT, M-HOMOG, M-BARE-CHARGE, M-COND-PROBE

plants: P-A3-TWO, P-A3-THREE, P-A3-LE, P-A3-KEPT, P-A3-FRESH (section 6); the closed-form check against G5's two values.
witness: `keptW_still` (the kept closed form the correction rests on; `freshW_still` beside it)
