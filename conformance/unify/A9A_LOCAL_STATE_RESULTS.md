# A9a LOCAL-STATE-2 results: every rule read; the kept reader is needed per walker and per site, and the triple's record is not fixed by its pairs, at all three classes

2026-12-19. Stake `conformance/unify/A9A_LOCAL_STATE_STAKE_2.md`, frozen at `2082dcf2bc2f38e44e1b41c191664f66943bdc08`
(committed alone; the text is unchanged since: `git diff 2082dcf2 -- conformance/unify/A9A_LOCAL_STATE_STAKE_2.md` is
empty). Amendment 1 (`A9A_LOCAL_STATE_AMEND1.md`, 18811d81) added 21 plants for the walk regime; amendment 2
(`A9A_LOCAL_STATE_AMEND2.md`, e2868459) briefed the second instrument with G5's box. Neither changed a rule. Read by the
CIRISHolon forward study of A9a (Claude), steps 7 and 8 of the stake's order of work. No person has reviewed this result,
and the Lean proofs of the four walkAll cases (pass 5, commit 8c801136) have had no independent review.

## Finding after the independent read: a staked sentence of L-FINE-EXCL is contradicted per walker

The stake, section 2, named limit L-FINE-EXCL (`A9A_LOCAL_STATE_STAKE_2.md:197-201`): "In the MINUS sector at the fine
cell without a per-walker bit (2 modes) that excludes N = 2, 3, and the exclusion is forced: the minus sector has
dimension 1 at N = 2 and 0 at N = 3, so R in the sector is one state or none, and kept and fresh agree trivially (the
theorem would be false, not unproved)." The same reason is staked at `:303` ("L-FINE-EXCL says why it is forced in the
minus sector and absent in the plus"), in the mend table at `:942` ("at the fine cell under exclusion R in the sector is
one state (N = 2) or none (N = 3), so the theorem would be false, not unproved"), and in the docstring of
`walker_kept_not_divisible` (`lean/CIRISHolon/LocalState.lean:1670-1671`: "with `N` modes or fewer the sector is one
state or none and kept equals fresh").

Per walker at N = 2 these sentences are contradicted. The proved closed forms `keptW_still` (`LocalState.lean:1429`)
and `freshW_still` (`:1435`) hold for every `ρ`, with no bound on the modes. Take two modes with `a = +1, -1` and `ρ` the
one state of the minus sector, `(|+-> - |-+>)(<+-| - <-+|)/2`. At `θ = π/12` its coherence `ρ(+-, -+) = -1/2` is
multiplied by `cos(π/2) cos(-π/2) = 0` kept and by `(cos(π/6) cos(-π/6))^3 = 27/64` fresh: kept R is
`(|+-><+-| + |-+><-+|)/2`, fresh R keeps the coherence `-27/128`. Kept and fresh differ on the one state of the sector,
so the conclusion of `walker_kept_not_divisible` holds at N = 2, minus, `card M = 2`, the case its hypothesis `hcard`
excludes. The second instrument prints the same as an observation outside the stake (`logs/g5_run3_gate.log:52-57`:
`σz` and `σx`, per walker, still regime, fine cell, N = 2, minus sector, kept differs from fresh at T1 and T2, first at
`P|0,1><0,1|P`). The contradiction is arithmetic on two proved lemmas, matched by the instrument; it is not a Lean
statement of its own.

What stands: per site at N = 2 minus, kept equals fresh (one shared reader turned by the sum of the two eigenvalues, 0
in both branches: `siteBeat_still`, `siteFrame_still`, `:2427`, `:2435`; G5 `:56-57` the same), so the sentence holds
per site and the docstring of `site_kept_not_divisible` (`:2499`) stands; at N = 3 the minus sector at 2 modes is zero
and the sentence holds. `walker_kept_not_divisible` is proved as stated; its hypothesis `hcard` is stronger than its
per-walker conclusion needs at N = 2. No rule's answer, number or gate result changes. What follows for the frozen
stake and for what A9b may assume from L-FINE-EXCL is the session lead's; nothing in the stake is edited here.

Corrected by amendment 3 (`A9A_LOCAL_STATE_AMEND3.md`, committed alone at 56e30dee) and proved at ae75d98e in
`LocalState.lean`, section `Amend3`: `walker_kept_not_divisible_minus_two` (N = 2, minus, any `M` with both
eigenvalues, no `hcard`), `walker_kept_not_divisible_minus_three` (N = 3, `3 ≤ card M`), `walker_kept_not_divisible_le`
(the staked theorem with `hcard` weakened to `ε = minus → N ≤ card M`) and `walker_minus_two_fine_sizes` (the fine
cell's one minus state, trace 1, coherence `-1/2`: `0` kept against `-27/128` fresh at `π/12`, HS² `729/8192`). Gates:
G1-local 0 errors, 0 `sorry`; G2 no `sorryAx`, the new theorems on `propext`, `Classical.choice`, `Quot.sound`; G4
0 differences (the docstring of `walker_kept_not_divisible` corrected); plants P-A3-TWO, P-A3-THREE, P-A3-LE,
P-A3-KEPT, P-A3-FRESH 5 of 5 convicted by an error in the theorem (`a9a_local_state/plants_amend3/plants_amend3.log`);
G5's T1 and T2 values reproduced exactly from the closed forms (`plants_amend3/closed_form_check.log`). What A9b may
assume, corrected: in the minus sector, the still-regime reader result per walker wherever `N ≤ card M` (at the fine
cell N = 1, 2; the sector is zero at N = 3), per site only where `N + 1 ≤ card M`, as staked.

## The result

**Every gate is green and every plant convicted; all 31 owed statements are proved as stated in
`lean/CIRISHolon/LocalState.lean`, none refuted and none with an added hypothesis. So, at each of the three classes of
read operator (`spin`, `walkOn`, `walkAll`):** READER-W reads KEPT-NEEDED-PER-WALKER (lone, repeated), READER-S reads
KEPT-NEEDED-SET, JOINT reads JOINT-TRIPLE-SEES-BOTH; CONTENT reads CONTENT-DIFFERS; OCC3 reads OCC3-SPLIT-BOTH under Q1
reading (a) and OCC3-SPLIT-BY-CELL-ONLY under reading (b). The answers do not differ between the classes `walkOn` and
`walkAll`, so that surprise of section 9 did not fire; no other surprise of section 9 fired. OCC3's answers are a count
already seen at the freeze (`rule.OCC3.seen`; stake section 10), not a forecast. Every READER and JOINT answer rests
on existence statements at `π/12` on a three-site ring model, each with one witness whose size is given in "Sizes the
proofs exhibit" below; nothing here is measured on the engine. The observation outside the stake in the finding above
contradicts a staked reason (L-FINE-EXCL), not a rule's answer.

Which class counts for A9b is Q3 (ii), the research lead's, and is not ruled: the three classes are reported and none is
selected. Q3 (i), one `A` for every occupant, stands as the stake takes it, from `ONE_READ1_STAKE.md` and
`ReaderWalks.lean`, taken as generated. JOINT at `spin` per walker is a CONTROL-LIKE reading of the classical record of
the spin patterns (`walker_spin_record_patterns`), not a result about the set (stake section 5, mend 4). Every
per-walker answer is the lone walker's result carried to N occupants (`walker_walk_is_lone`).

What a reader can retell: a cell holds a set of up to three walkers, each read by a reader. If the reader is kept
across the beat instead of being reset each frame, the walkers' own state comes out different. That holds whether each
walker carries its own reader or each site has one shared reader. With shared site readers, the set also comes out
different from the same walkers each holding a private reader. And for three walkers there are two states with the same
pairs whose readers hold different records, so the pairs do not fix what the readers hold.

| rule | spin | walkOn | walkAll | instances (each class) | forecast at the freeze |
|---|---|---|---|---|---|
| READER-W | KEPT-NEEDED-PER-WALKER (lone, repeated) | the same | the same | 12 of 12 PROVED | `spin`: KEPT-NEEDED-PER-WALKER (lone, repeated); `walkOn`, `walkAll`: not forecast |
| READER-S | KEPT-NEEDED-SET | the same | the same | 16 of 16 PROVED | not forecast |
| JOINT | JOINT-TRIPLE-SEES-BOTH | the same | the same | 4 of 4 PROVED | no single answer forecast |
| CONTENT | CONTENT-DIFFERS (one answer, no class) | | | 12 of 12 PROVED | CONTENT-DIFFERS |
| OCC3 | (a) OCC3-SPLIT-BOTH; (b) OCC3-SPLIT-BY-CELL-ONLY (no class) | | | the table, proved | a count already seen, the same |

The instances, as section 5 lists them: READER-W `walker_kept_not_divisible` (6) and `walker_kept_not_divisible_walk`
(6); READER-S `site_kept_not_divisible` (6), `site_kept_not_divisible_walk` (6), `site_walk_not_lone` (4); JOINT
`walker_joint_triple_sees` (2), `site_joint_triple_sees` (2); CONTENT `walker_sector_record` (6), `site_sector_record`
(6). The controls, all proved: `walker_noread_divisible`, `walker_walk_is_lone`, `site_noread_divisible`,
`siteOnly_kept_fixes_R`, `joint_noread_blind`, `joint_siteOnly_blind`. Each answer was read by
`conformance/unify/a9a_local_state/read/read.mjs` from the committed logs and the frozen file, in the stake's order
(NOT-READ, CONTROL-BROKEN, NOT-DECIDED, then the rest); its output is `read/reads.txt`.

## The runs

The block plans three runs.

- **Run 1** (gates the read): `lake env lean CIRISHolon/LocalState.lean` from `lean/` at 38521d22, 2026-12-19 08:24:23 to
  08:27:49 -0600, 206 s wall, exit 0, 0 errors, 0 `sorry` (`read/run1_lean.log`).
- **Run 2** (CI's Lean job with `full=true`, confirming only): NOT MADE. It needs a push, which is the research lead's
  word. As the stake says, the read stands on G1-local: CI not run.
- **Run 3** (the second instrument in three orders): the program is `enumerate3.mjs`, as amendment 2 and G5 run 3 made
  it. Forward 08:24:36 to 08:27:01 (145 s) and `ORDER=reversed` 08:27:01 to 08:29:25 (144 s), both exit 0. Both outputs
  have sha256 `748fd64dfea1853123a18e91594dde7f49f12f85ef2d95e4a81e948b6a9629dd` (46,893,006 bytes) and are byte-equal
  to each other and to G5 run 3's output (`read/run3_second.log`, `logs/g5_run3_sha256.log`). The third order, a second
  Node major, was not made: the only Node on this machine is 26.3.0 (the Homebrew link `node@25` points to it).

So 2 of the 3 planned runs were made, and run 3 was made in 2 of its 3 orders. No run differs from another.

## The gates

| gate | state | log |
|---|---|---|
| G1-local | green: 0 errors, 0 `sorry`; P-G1 convicted (the draft reports 31 `sorry`) | `read/run1_lean.log`; `logs/g1_local.log`, `logs/pg1_draft.log` (86c42624) |
| G1-CI | not run (needs a push); confirming only | none |
| G2 | green: 736 declarations printed, every one on `propext`, `Classical.choice`, `Quot.sound` only; P-G2 convicted (34 of 87 draft declarations carry `sorryAx`) | `logs/g2_axioms_LocalState.log`, `logs/g2_axioms_LocalStateDraft.log` (86c42624) |
| G3 | green: the conviction theorems and the `#guard_msgs` blocks of `LocalState.lean` elaborate in run 1; their links (`walker_coherence_still`, `site_sector_record`, `site_fresh_record`, `walker_spin_record_patterns`) are proved; amendment 1's three Lean plants check (exit 0, no message); P-HW, P-HSW and amendment 1's 21 numeric plants are convicted by G5 | `read/run1_lean.log`, `read/g3_plants_amend1.log`, `logs/g5_run3_gate.log` |
| G4 | green: 0 differences against the draft at 2082dcf2, 31 `sorry` proofs replaced; P-K, P-L, P-Q convicted | `logs/g4_sigcheck.log`, `logs/g4_plants.log` (86c42624) |
| G5 | green (run 3, 3c4e4e93, not rerun here): 656 comparisons hold, 0 differ, 0 missing; 23 of 23 numeric plants and P-M convicted | `logs/g5_run3_gate.log`, `logs/g5_compare_run3.log` |
| G6 | green: the table below is complete, with both Q1 columns, no entry blank, the reader axis changes entries, and every entry equals Lean's; P-N (walker (a) copied from none) refused | `read/g6.log`, `read/g6_plant_PN.log` |

The gates G1-local, G2 and G4 were rerun after the proofs of pass 5 (commit 86c42624). G5 was not rerun: its
comparisons do not depend on how the owed statements are proved, and its verdict stands from 3c4e4e93. The pass-5 proofs
did not use G5's output. That is the prover's statement (`LocalState.lean:6296-6297`: "Every number here was found
first in scratch (pass5/*.mjs, exact arithmetic) and is checked here; the second instrument's output was not used").
The record also shows the order: amendment 1 (18811d81, 03:06) and G5 runs 2 and 3 (381487cc, 06:21; 3c4e4e93, 06:43)
came before pass 4 (5daebdec, 06:53) and pass 5 (8c801136, 08:11), so outcomes at the rational turns at `walkAll` were
in view before those statements were proved. A ruling of the session lead after G5 run 2 fixed how "not computed" in
amendment 2 is read (`logs/g5_run3_gate.log:7-8`); run 2 was red and run 3 green under it. It changed the reading of a
gate's criterion, not a rule.

## The joint table (section 5; G6 reads this table)

Each entry: labelled / multiset / exclusion, from `table_fine`, `table_walk` and `table_readingB` in `LocalState.lean`
(proved by `decide`). The walker (b) column is under Q1 reading (b), exclusion only.

| N | words | cell | none | site | walker (a) | walker (b), exclusion |
|---|---|---|---|---|---|---|
| 1 | one | fine | 2 / 2 / 2 | 4 / 4 / 4 | 4 / 4 / 4 | 4 |
| 2 | one | fine | 4 / 3 / 1 | 8 / 6 / 2 | 16 / 10 / 6 | 4 |
| 2 | two | fine | 4 / 4 / 4 | 8 / 8 / 8 | 16 / 16 / 16 | formula only, not staked |
| 3 | one | fine | 8 / 4 / 0 | 16 / 8 / 0 | 64 / 20 / 4 | 0 |
| 3 | 2 + 1 | fine | 8 / 6 / 2 | 16 / 12 / 4 | 64 / 40 / 24 | not staked |
| 3 | three | fine | 8 / 8 / 8 | 16 / 16 / 16 | 64 / 64 / 64 | not staked |
| 3 | one | walk's | 216 / 56 / 20 | 1728 / 448 / 160 | 1728 / 364 / 220 | 160 |

OCC3 reads the N = 3 one-word rows. Under (a): at the fine cell under exclusion, none 0 and site 0 against walker 4 (a
reader split), and with no reader under exclusion, fine 0 against walk's 20 (a cell split): OCC3-SPLIT-BOTH. Under (b),
with the walker column replaced by (b): at the fine cell under exclusion every reader gives 0 and at the walk's cell
none is 0 (20, 160, 160), so the reader split is gone and the cell split stays: OCC3-SPLIT-BY-CELL-ONLY. Both answers
were seen before the freeze: the entries were proved in the draft and the stake staked them as seen
(`rule.OCC3.seen`; stake section 10, "OCC3's answers are seen, not predicted").

## What this is and is not

The answers at `spin` for READER-W and CONTENT were forecast on paper at the freeze and are met. The other answers were
not forecast as answers; per rule, what was in view at the freeze (stake section 10 and the `expected` and `seen`
lines) is: JOINT per walker at `spin`, TRIPLE-SEES worked on paper as a CONTROL-LIKE reading (`rule.JOINT.expected`),
with no answer forecast for the rule; READER-S at `spin`, N = 1, worked on paper, with no answer forecast for any class
(`rule.READER-S.expected`); OCC3, a count already seen, its entries proved in the draft (`rule.OCC3.seen`); the controls
`siteOnly_kept_fixes_R` and `joint_siteOnly_blind`, seen on 36 of 36 cases by `degenerate_joint.mjs`. Before the read, amendment 1 and amendment 2 recorded outcomes seen at the rational turn `(4/5, 3/5)` that
bear on READER-W at `walkOn` and `walkAll`, READER-S and JOINT. Those amendments call every comparison they bear on
sealed after; none of those comparisons scores a forecast. The staked statements are at `pi/12`, and Lean proves them
there. This read is a proof check of statements staked before any of them was proved; apart from the two forecasts at
`spin` and OCC3's seen count, the outcomes of the walk-regime READER and JOINT statements had been seen at the rational
turns by amendment 1 (18811d81, 03:06), amendment 2 and G5 before their proofs (pass 2 at `spin`, 9fb88155, 03:30; pass
3 at `walkOn`, 24154322, 06:08; passes 4 and 5 at `walkAll`); the still-regime reader theorems were proved at
731cc355 (02:39), before amendment 1 (table "Seen before the proofs, and forecast, per rule" below). Which class counts for A9b, and
whether the walk's read is one `A` for every occupant, are the research lead's.

```
experiment: found.a9a.local_state_2
task: A9a
stake: conformance/unify/A9A_LOCAL_STATE_STAKE_2.md at 2082dcf2bc2f38e44e1b41c191664f66943bdc08
amendments: A9A_LOCAL_STATE_AMEND1.md (18811d81), A9A_LOCAL_STATE_AMEND2.md (e2868459)
commit_run: 38521d22cdd7e2af05a4d0cef692352b87abbf05
commit_proofs: 8c801136 (lean/CIRISHolon/LocalState.lean, sha256 f8fbbefcf3332354d3393881e62491583ae026371bed459c567a323282e3f735)
command: node conformance/unify/a9a_local_state/read/read.mjs > conformance/unify/a9a_local_state/read/reads.txt
command_runs: run 1 (from lean/) lake env lean CIRISHolon/LocalState.lean; run 3 node conformance/unify/a9a_local_state/enumerate3.mjs, forward and ORDER=reversed; G3 (from lean/) lake env lean ../conformance/unify/a9a_local_state/plants_amend1/PlantsAmend1.lean; G6 node conformance/unify/a9a_local_state/read/g6_check.mjs conformance/unify/A9A_LOCAL_STATE_RESULTS.md [--plant]
machine: this Mac (CIRISHolon box), Lean 4.14.0 with the pinned Mathlib, Node v26.3.0
started: 2026-12-19 08:24:23 -0600
ended: 2026-12-19 08:30:40 -0600
run1: 2026-12-19 08:24:23 to 08:27:49 -0600 (206 s; read/run1_lean.log)
run2: not made (CI's Lean job needs a push, the research lead's word); the read stands on G1-local, CI not run
run3: forward 2026-12-19 08:24:36 to 08:27:01 -0600, reversed 08:27:01 to 08:29:25 -0600, sha256 748fd64dfea1853123a18e91594dde7f49f12f85ef2d95e4a81e948b6a9629dd both, byte-equal; second Node major not available (read/run3_second.log)
runs_planned: 3
runs_made: 2
gates: G1-local G2 G3 G4 G5 G6 green, every plant convicted; G1-CI not run (confirming only)
q3: not ruled; answered per class, none selected
rule.READER-W.spin: KEPT-NEEDED-PER-WALKER (lone, repeated)
rule.READER-W.walkOn: KEPT-NEEDED-PER-WALKER (lone, repeated)
rule.READER-W.walkAll: KEPT-NEEDED-PER-WALKER (lone, repeated)
rule.READER-S.spin: KEPT-NEEDED-SET
rule.READER-S.walkOn: KEPT-NEEDED-SET
rule.READER-S.walkAll: KEPT-NEEDED-SET
rule.CONTENT: CONTENT-DIFFERS
rule.JOINT.spin: JOINT-TRIPLE-SEES-BOTH
rule.JOINT.walkOn: JOINT-TRIPLE-SEES-BOTH
rule.JOINT.walkAll: JOINT-TRIPLE-SEES-BOTH
rule.OCC3.a: OCC3-SPLIT-BOTH
rule.OCC3.b: OCC3-SPLIT-BY-CELL-ONLY
kept: conformance/unify/a9a_local_state/read/read.mjs sha256 c527946c60a0ab2801fcb5bee91f76197a1b495258e95bff8d3f6a6940f21ee0
kept: conformance/unify/a9a_local_state/read/reads.txt sha256 e7f3f383c466591da87100b8fe70f25bb23222990d9e6729a34b3c200c308c13
kept: conformance/unify/a9a_local_state/read/run1_lean.log sha256 baaac46b1ebb8a70057bcbeaa3a921369c637f88c7debc03e08a5df12c63ee42
kept: conformance/unify/a9a_local_state/read/run3_second.log sha256 178bdc8ef1f62b0ecb9c617cfb04c73d448c5b5f61a042bab2685d90f2a30bda
kept: conformance/unify/a9a_local_state/read/g3_plants_amend1.log sha256 10853cb4cda0e0fac86717eae9513820e379830d61d89c42c9064e106c0cbc5b
kept: conformance/unify/a9a_local_state/read/g6_check.mjs sha256 916ce033c0cac832ffb73bf0a6302914705e2c9cce1899c330cf893ad71c2ffd
kept: conformance/unify/a9a_local_state/read/g6.log sha256 a886f362264e5df7cffc891d4e877072316419aacfeb2dc92a4d220e150a6d1f
kept: conformance/unify/a9a_local_state/read/g6_plant_PN.log sha256 a947dd7794c01e7713c48b5208960ac32cb44aa571adfc8f07994856a900c017
kept: lean/CIRISHolon/LocalState.lean sha256 f8fbbefcf3332354d3393881e62491583ae026371bed459c567a323282e3f735
kept: conformance/unify/a9a_local_state/logs/g1_local.log sha256 929584bde5a423dd3150f9f36ac878e2f56048f86139f0dee8529ca4736918c1
kept: conformance/unify/a9a_local_state/logs/pg1_draft.log sha256 479a63eb28c4cecb323f975b70d8d953c2df8773b629aef15836005ac75d749b
kept: conformance/unify/a9a_local_state/logs/g2_axioms_LocalState.log sha256 aa14c1685ef4c3510cf9fe11a816543d05a35182632aad909fce23b3ef60f593
kept: conformance/unify/a9a_local_state/logs/g2_axioms_LocalStateDraft.log sha256 8ab4e0537c87534acdfded648fd8e02eafd25a2778047d03538563ac287aac7b
kept: conformance/unify/a9a_local_state/logs/g4_sigcheck.log sha256 203a51428c9fbeb2a737759601bb777bf9c525fffcac75450efd1183a97455f8
kept: conformance/unify/a9a_local_state/logs/g4_plants.log sha256 69d8681c2d36be384da2ebe3a76a30bbfacee24321111d5d4bad5e920c327648
kept: conformance/unify/a9a_local_state/logs/g5_run3_gate.log sha256 59fd3e215b9864526a314103e2b6e36f1a1a536166eb809eb104da5a95a65500
kept: conformance/unify/a9a_local_state/logs/g5_compare_run3.log sha256 e51f3158e9a9d80c5a16a1fc2c2ec7d04f05c785ccc6e5181866ed9878b2cd09
kept: conformance/unify/a9a_local_state/logs/g5_run3_sha256.log sha256 84c0a010b096ca54c3e5212a12c3e2a8172bf6345db3c1a481d5c1f0b2924825
```

## Sizes the proofs exhibit

Every READER and JOINT statement is an existence statement: `∃ ρ` in the sector with the kept map's output `≠` the
other map's (`LocalState.lean:1676`, `:2501`, `:8221`, `:8237`, `:8252`), or `∃ ρ ρ'` with equal pair marginals and
different records (`JointSeesW`, `JointSeesS`, `:3299`, `:3310`). The stake sets no size bar (`≠`). Each proof
exhibits one witness and one entry (or one linear functional) where the two sides differ; the table gives that
difference exactly, from the Lean file, at `θ = π/12`.

The READER witnesses are `P_ε E_fg P_ε`, a matrix unit projected into the sector (a sector operator, not a density
matrix); the value is the difference at the entry the proof reads, so it carries the projector's diagonal
`P_ε(f,f) P_ε(g,g)` (`PEP_apply`, `:633`; `1/N!` each for lists of distinct modes). The JOINT witnesses are states
(positive, trace one). Where a proof shows only `|·| < 1` or `≠ 0`, the exact value is computed here from the factor
formula the proof uses, and the row says so. Every value is the same for both signs unless two are given.

| statement (line) | class | N | sign | witness, what the two sides apply | exact difference | decimal |
|---|---|---|---|---|---|---|
| `walker_kept_not_divisible` (`:1676`), still regime | every diagonal `±1` `A` (no class) | 1 | both | `exists_witness` (`:748`): kept `cos(π/2) = 0`, fresh `cos(π/6)^3` (`:1686-1697`) | `3√3/8` | 0.6495 |
| same | same | 2, 3 | plus | f constant on a `+1` mode, g one `-1`: `P(f,f) = 1`, `P(g,g) = 1/2, 1/3` | `3√3/16`, `√3/8` | 0.3248, 0.2165 |
| same | same | 2, 3 | minus | distinct modes, `P = 1/N!` | `3√3/32`, `√3/96` | 0.1624, 0.0180 |
| `site_kept_not_divisible` (`:2501`), still, one shared reader | same | 1, 2, 3 | as above | kept `cos(3 · π/6) = 0`, fresh `cos(π/6)^3` (`:2515-2527`), same witness | as the row above, per N and sign | as above |
| `walker_kept_not_divisible_walk_spin` (`:2926`) | spin | 1, 2, 3 | both | the still theorem at `spinSign`, modes (0,0), (0,1) | as `walker_kept_not_divisible` | 0.6495 to 0.0180 |
| `walker_kept_not_divisible_walk_walkOn` (`:4214`) | walkOn | 1, 2, 3 | both | flipped outputs; kept `∏ CW` (`CW_v1`, `CW_v2`, `CW_v3`, `:4161-4180`), fresh 0 (`CF_flip_zero`, `:4144`) | `(2-√3)/6`, `(5-2√3)/144`, `(14-3√3)/7776` | 0.04466, 0.01067, 0.001132 |
| `walker_kept_not_divisible_walk_walkAll` (`:6265`) | walkAll | 1, 2, 3 | both | functional `ellW (Wob N)` (`:6033`, `:6102`): kept 0, fresh `(√3/2)^3 ell(ρ)`, `ell(ρ) = -1, -1/4, -1/18` (`ell_wit1..3`, `:6190-6250`) | `3√3/8`, `3√3/32`, `√3/48` | 0.6495, 0.1624, 0.0361 |
| `site_kept_not_divisible_walk_spin` (`:3198`; witnesses `:3151-3195`) | spin | 1, 2, 3 | both | kept 1; fresh, from `freshS_walk_spin` (`:2990-2995`; the proof shows only `< 1`): `cos^6(π/12)` at N = 1, 2, `(3/4) cos^4(π/12)` at N = 3 | `(38-15√3)/64`, `(38-15√3)/256`, `(43-12√3)/2304` | 0.1878, 0.04695, 0.009642 |
| `site_kept_not_divisible_walk_walkOn` (`:5405`) | walkOn | 1, 2, 3 | both | kept `K1..K3`, fresh `F1..F3` (`:5345-5395`) | `(2-√3)/6`, `1/96`, `(4+√3)/5184` | 0.04466, 0.01042, 0.001106 |
| `site_kept_not_divisible_walk_walkAll` (`:7678`) | walkAll | 1 | both | kept `13/108 - (5/24)/√3` (`kept1_val5`, `:7623`), fresh 0 (`fresh1_zero5`) | `13/108 - 5/(24√3)` | 8.906e-5 |
| same | walkAll | 2, 3 | both | the same entry on the one-occupant reduction (spectators traced; `wit2_N2`, `wit2_N3`, `:7640-7660`, factors 1/4, 1/18) | `(13/108 - 5/(24√3))/4`, `/18` | 2.227e-5, 4.948e-6 |
| `site_walk_not_lone_spin` (`:3088`) | spin | 2, 3 | both | shared kept 1 (`kept_one`), private `cos(π/6)^6 = 27/64` (`loneCarriedS_spin`, `:3018`; the proof shows only `< 1`) | `37/256`, `37/2304` | 0.1445, 0.01606 |
| `site_walk_not_lone_walkOn` (`:5508`) | walkOn | 2, 3 | both | shared `K2`, `K3`; private `CL_v1 CL_v2 (CL_v3)` (`:5472-5490`) | `1/96`, `(4+√3)/5184` | 0.01042, 0.001106 |
| `site_walk_not_lone_walkAll2` (`:7372`) | walkAll | 2 | plus | entry (`swx2`, `swy2`), with the `1/2!^2` of `sum_PEP5` (`:7273`): `1477/746496 - (71/20736)/√3` | as written | 1.732e-6 |
| same | walkAll | 2 | minus | `-4871/248832 + (703/20736)/√3` | as written | -1.901e-6 |
| `site_walk_not_lone_walkAll3` (`:7471`) | walkAll | 3 | plus, minus | the N = 2 entry on the two-occupant reduction (one spectator traced), one ninth of it (`linear_combination 9 * e`) | the two N = 2 values over 9 | 1.924e-7, -2.113e-7 |
| `walker_joint_triple_sees_spin` (`:4549`) | spin | 3 | both | `rhoPar ε false`, `rhoPar ε true`; record entry `fff ↦ ttt` is `∓ i/8` (`readersW_spin_entry`, `:4525`) | `1/4` | 0.25 |
| `site_joint_triple_sees_spin` (`:4632`) | spin | 3 | both | same pair; entry `fff ↦ ttt` is `∓ 5i/256` (`site_spin_sum`) | `5/128` | 0.0391 |
| `walker_joint_triple_sees_walkOn` (`:4758`) | walkOn | 3 | both | same pair; entry `fff ↦ ttt` is `± (i cos(π/12) sin(π/12)/√3)^3` (`Gr_kW_wb`) | `√3/288` | 0.006014 |
| `site_joint_triple_sees_walkOn` (`:5685`) | walkOn | 3 | both | same pair; entry `fff ↦ tff` is `∓ i/(48√3)` (`RS_wb`; the linear term cancels over each parity) | `√3/72` | 0.02406 |
| `walker_joint_triple_sees_walkAll`, `site_joint_triple_sees_walkAll` (`:8190`, `:8199`) | walkAll | 3 | plus | `rhoJ5 ε (±1)`; functional `Lfun5` (`:7726`, a fixed `±1` sum of record entries, `readersW_fun5` `:7894`, `readersS_fun5` `:7802`): `2 X^3`, `X = XrW5 (0,0) (1,0) = -3/(8√3) + i (1/12 - 1/(24√3))` (`:7748`, `Lfun5_diff` `:8114`) | `|2 X^3|` | 0.02262 |
| same | walkAll | 3 | minus | `6 i √(2/3) (25/288 - 7/(48√3))` (`LabJ5_minus`, `:8139`) | as written | 0.01278 |

So the witnesses the proofs exhibit give differences from 1.9e-7 (`site_walk_not_lone` at `walkAll`, N = 3, on the
reduction) to 0.6495 (the per-walker still and walk witnesses at N = 1, and `walkAll` per walker at N = 1). These are
the sizes of the chosen witnesses, not the largest the model allows.

A search, not a proof: the independent reader's float re-implementation (`sim.mjs`, `run1.mjs`), rerun here (0.2 s),
gives the largest Frobenius norm of kept minus fresh over the 36 matrix units at N = 1: per walker 0.6495 (`spin`),
0.0670 (`walkOn`), 0.3168 (`walkAll`); per site 0.1878 (`spin`), 0.0670 (`walkOn`), 0.1124 (`walkAll`). Its `spin`
values equal the Lean values above (0.6495, 0.1878).

## What READER-W's instances contain

Per walker the kept beat of N occupants is the lone walker's carried to each: `walker_walk_is_lone` (`:2843`) on the
walk's cell, and `beat_piT`, `beat_attach0_piT` (`:1589-1597`) in the still regime. The proof is the product form of
the definitions (each read acts on one occupant and its own reader, the travel moves each occupant by the same
permutation); it fails only if a definition is wrong (stake `:298-299`). The fresh channel is a product the same way.
So of READER-W's 12 instances at a class, the independent facts are two, the N = 1 still statement and the N = 1 walk
statement; the N = 2, 3 instances, both signs, carry them through the product form, with a sector witness whose entry
is not zero. At `spin` the two are one fact: `walker_kept_not_divisible_walk_spin` is proved by applying the still
theorem (`:2926-2934`, `keptW_walk_spin`).

## JOINT, as the theorem states it

`JointSeesW A ε` (`:3299`): there are two states `ρ`, `ρ'` of three occupants, positive, trace one, in the sector `ε`,
with `pairMargR k ρ = pairMargR k ρ'` for each `k` (one occupant traced out of the input, `:3254`), whose per-walker
reader records after the kept beat (every mode traced, the three reader bits kept, `:3246`) differ. `JointSeesS`
(`:3310`) is the same with the three site readers' record (`:3258`).

- Witnesses at `spin` and `walkOn`: `rhoPar ε false` and `rhoPar ε true` (`:4268`), `(3/2) Σ P E P` over the four
  patterns `wb β` of one parity, one occupant in each block, the member chosen by the spin bit. Equal: every pair
  marginal (`pairMarg_eq`, `:4357`). Different: the record entry that carries the product of the three spin bits
  (`prod_spin_wb`, `:4519`).
- Witnesses at `walkAll`: `rhoJ5 ε (±1)` (`:7951`), `κ P (|f> ± |h>)(<f| ± <h|) P`, GHZ-like, `f` and `h` differing at
  every occupant (`:7940-7948`). Equal: every pair marginal (`rhoJ5_pair`, `:8069`). Different: the coherence between
  `f` and `h`, read through `Lfun5`.
- Why the pair marginals do not fix the record here: per walker the kept beat on three occupants is a product of one
  isometry per occupant (`beat_attach0_piT`), so the record is a three-body expectation of one-body operators, and it
  depends on the part of the state the pair marginals leave free (the parity of the patterns; the `f`-`h` coherence).
  Per site at `spin` the entry is a function of the sum of the three spins (`readersS_spin_entry`, `:4580`).
- What the two controls exclude: `joint_noread_blind` (`:3324`, `θ = 0`) and `joint_siteOnly_blind` (`:3357`, a read
  that depends on the site only, at `π/12`) give one record for every trace-one state. They exclude a JOINT answer that
  would also hold for a read that does not depend on the mode. They do not include a mode-dependent read whose record
  the pairs fix; no statement here covers every mode-dependent read, and amendment 1 (`:53-57`) recorded a witness
  family (built on `(1 ± nAxis)/2`) whose records are equal at `walkOn` in the minus sector.
- Per walker at `spin` the record reads only the diagonal of `ρ` (`walker_spin_record_patterns`, `:3767`): the
  CONTROL-LIKE reading stated above.

## The model

The walk's cell is three fine sites and two spins (`WalkMode`, `:2656`). The travel `walkTravel` (`:2660`) moves spin 0
one site forward and spin 1 one site back each frame; every mode visits each site once and returns after three frames,
one beat (`walk_orbit_covers`, `:2682`); two occupants of opposite spin meet at one site and separate within a beat
(`walk_meets_and_separates`, `:2672`). The turn is `θ = π/12` per occupant per frame. Readers start at `false` at the
start of the beat (`attach0`), so the history a kept reader holds is the history within one beat. Three candidate read
operators (`classA`, `:2728`): `spin`, the spin sign, diagonal, commuting with the travel; `walkOn`, `P_0 ⊗ s_n`, the
spin along the colour axis at site 0 only; `walkAll`, `1 ⊗ s_n` at every site (`nAxis`, `:2712`, `n·z = 1/√3`). The
still-regime statements are on any finite mode set with a diagonal `±1` read and no travel. Every statement holds at
each of the three classes. Which of them, if any, is the engine's walk read is Q3 (ii), the research lead's; this stake
does not identify it, and it is the next task.

## What is not measured or tested

All 31 statements are about the definitions in `LocalState.lean`; none is measured on the engine or a kernel (stake
`:861`: "Not claimed: that any kernel runs this space"). Simultaneous meeting is tested by no statement:
`site_walk_not_lone` tests shared site readers against private ones (stake `:144-146`, `:842-845`).

## The second instrument

`enumerate3.mjs` runs at the rational turns `T1 = (4/5, 3/5)`, `T2 = (12/13, 5/13)`, `T0` (`θ = 0`) and `(3/5, 4/5)`
as an extra (amendment 2, `:102-103`), not at `π/12`. It checks the algebra, the integers (ranks, the joint table) and
the closed forms at those turns. The `π/12` existence statements are checked by Lean alone. Of its verdicts, 204
"equal" verdicts print no entries (`logs/g5_run3_gate.log:39-45`: 48 + 32 identical Kraus lists, control c6; 64 at
`T0`; 40 + 20 checked by the instrument's own comparison, c7 and per-site kept-against-lone "equal" cases); they rest on
the instrument's own comparisons and bear on the controls. Every "differs" verdict, 172 blocks, was checked against
printed entries (`:32-35`).

## Seen before the proofs, and forecast, per rule

| rule | forecast at the freeze | seen before the proofs |
|---|---|---|
| READER-W | `spin`: KEPT-NEEDED-PER-WALKER (lone, repeated), paper arithmetic at N = 1 (`rule.READER-W.expected`); met | `walkOn`, `walkAll`: kept differs from fresh, N = 1, at `(4/5, 3/5)` (amendment 1, `:45-52`); at N = 3, `(3/5, 4/5)`, every class (amendment 2, `:72-75`) |
| READER-S | none (`rule.READER-S.expected`); worked on paper at `spin`, N = 1 | per site at all three classes, N = 1; shared against private at all three, N = 2 (amendment 1); the `spin` closed forms on paper (amendment 1, `:58-63`); per site at N = 3 at `walkOn` plus and `walkAll`, none among its states at `spin` or `walkOn` minus (amendment 2, `:72-75`) |
| JOINT | none for the rule; per walker at `spin`, TRIPLE-SEES on paper, CONTROL-LIKE | records differ per site at all three classes, per walker at `walkOn`, `walkAll`, N = 3, both sectors (amendment 1); the blind `(1 ± nAxis)/2` family at `walkOn` minus (amendment 1) |
| CONTENT | CONTENT-DIFFERS, paper arithmetic; met | none beyond the forecast |
| OCC3 | none: a count already seen (`rule.OCC3.seen`) | the joint table proved in the draft before the freeze |
| controls | none | `siteOnly_kept_fixes_R`, `joint_siteOnly_blind`: 36 of 36 by `degenerate_joint.mjs` before staking |

## What A9b may build on

- The beat on R is not three fresh frames: per walker and per site, at each class, a kept reader within a beat gives R
  a channel that three applications of the one-frame fresh channel do not give (READER-W, READER-S).
- Per walker the description of N occupants is the product of single-walker ones, for every `A`, travel and N
  (`walker_walk_is_lone`; `beat_piT`).
- Per site, shared site readers give a channel that private readers do not, at each class, N = 2, 3
  (`site_walk_not_lone`).
- For the read operators of the three classes, each mode-dependent, the pair marginals do not fix the occupancy-three
  reader record (JOINT); for a read that depends on the site only, or with the reader inert, they do (the two controls).

## What A9b must settle itself

- The read class of the engine's walk (Q3 (ii)).
- Simultaneous meeting: no statement here tests it.
- The engine's travel: these statements are on the three-site ring with a period of one beat.
- Sizes: the witnesses above run from 1.9e-7 to 0.65; no size at the engine's regime is stated here.
- What L-FINE-EXCL lets it assume per walker in the minus sector at the fine cell (the finding at the head).

## Added after the independent read

The read is `READ.md` of the independent reader (a scratch file, not committed). Each claim was checked against the
file and line it cites before use.

Added:

1. The finding at the head: L-FINE-EXCL's staked reason is contradicted per walker at N = 2 (stake `:197-201`, `:303`,
   `:942`; `LocalState.lean:1670-1671`), from `keptW_still` and `freshW_still` and G5 `:52-57`.
2. In "The result": OCC3 marked as seen; the answers' scope (existence statements, the ring model, not measured); the
   finding named.
3. In "The gates": the order of amendment 1, G5 runs 2 and 3 and passes 4 and 5; the prover's statement quoted; the
   session lead's ruling after G5 run 2.
4. In the OCC3 paragraph: both answers seen before the freeze.
5. In "What this is and is not": what was in view at the freeze, per rule; which walk-regime outcomes were seen before
   their proofs, with the commits.
6. The sections "Sizes the proofs exhibit", "What READER-W's instances contain", "JOINT, as the theorem states it",
   "The model", "What is not measured or tested", "The second instrument", "Seen before the proofs, and forecast, per
   rule", "What A9b may build on", "What A9b must settle itself".

No rule's answer, number in the joint table, gate result or line of the machine block changed.

Left out, with why:

- The reader's size table where it does not hold against the Lean file: `site_kept_not_divisible_walk` at `walkOn`,
  N = 1, given as `sin^4(π/12)(2/9)(cos^2 + sin^2/3)` = 9.5e-4: that expression is `F3_val`, the fresh value at N = 3;
  the proof's N = 1 difference is `(2-√3)/6` = 0.0447 (`K1_val`, `F1_val`, `:5345-5349`). JOINT per site at `walkOn`
  "0.012 to 0.2": the proof's entry gives `√3/72` = 0.0241. Per site `spin` "order 0.1 to 0.3": replaced by the exact
  values. The range "5e-6 to 0.65", with the `walkAll` per-site witness as the smallest: `site_walk_not_lone` at
  `walkAll` exhibits 1.7e-6 (N = 2) and 1.9e-7 (N = 3, on the reduction).
- The `walkAll` JOINT sizes at `(4/5, 3/5)` from amendment 1 (1.0e-3, 1.3e-2): not at the staked turn; the `π/12`
  values are in the table.
- The reader's searches at N = 2 (`run2.mjs`, shared against private) and with the travel replaced by the identity
  (`run3.mjs`): not rerun here.
- That the parity witnesses differ under any mode-dependent read: no statement here says it, and amendment 1 recorded a
  witness family with equal records at `walkOn` minus; the section on JOINT states what the theorem and the controls
  give.
- The reader's replacement wording for the title, the retell paragraph and "needed": the answers stay in the stake's
  words, as staked and scored; the scope is added instead.
- The reader's note that OCC3's walker (a) column counts carried modes while the reader theorems' sectors act on modes:
  not among the facts asked for here; the table and its Lean values are unchanged.
