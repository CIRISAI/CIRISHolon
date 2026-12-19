# SO10-FORCED-1 results: every rule read at its staked answer; a proof check, not forward evidence

2026-12-19. Stake `conformance/unify/SO10_FORCED_STAKE.md`, frozen at `7c4b7330d43687e7a51b32f2f1f8db4d73230e8e`
(committed alone; the stake's text is unchanged since, sha256 `187ae716...5e0ac`). Three amendments, each committed alone
and audited (below). Read by the CIRISHolon forward study of A12 (Claude), step 7 of the stake's order of work. No
person has reviewed this result.

## The result

**All three runs of the stake's block are made and agree: the frozen file `SO10Forced.lean` elaborates with 0 errors and
0 `sorry` twice (two draft oleans, byte-identical frozen oleans), and the separately written instrument agrees with
every integer G5 gates (AFC, PREFIX on its sampled maps, MAP's C96 and CAFF cells, SUMS, PLANTS, CLASS, and TARGET's
generation reading and reachable-plant count) in forward and reversed state order. INPUT, PARCLASS, MAP's CPAR and CALL
cells (2,592, 2 (8!)^2) and GROUP (6 of 1,920) rest on Lean alone. Every gate is green and every plant convicted, G3's
under amendment 1's widened criterion (below), with the final file's added import, 13 helpers and namespace
`maxHeartbeats 0` awaiting the research lead's ruling (below); until then every answer carries that condition. Each of the 10
owed statements is proved as stated, so every rule reads its staked answer, and MAP reads its staked answer in all 8
cells.** Every answer was known before the freeze (stake section 10). This is a proof check of work already seen.
None of it is forward evidence, and no answer counts as a prediction (M-RETRODICTION-AS-PREDICTION).

All answers below are a proof check of answers seen before the freeze, not forward evidence.

| rule | answer | expected | evidence (all in `so10_forced_runs/read/reads.txt` unless named) |
|---|---|---|---|
| INPUT | INPUT-AS-SORTED | INPUT-AS-SORTED | G6 walk (`logs/G6_inputs.log`): the PROVED row's deciding theorem `input_parity_is_quasi_energy` has 0 hypotheses and no member of I in its closure; FEWER 0, MORE 0 |
| AFC | AFC-PAIR | AFC-PAIR | `count_af_chiral` (= 2), `af_chiral_iff` (`bs = fA ∨ bs = cA`); G5 `afc_count` 2, readings `fA`, `cA` |
| PREFIX | PREFIX-INDEPENDENT | PREFIX-INDEPENDENT | `prefix_independent`, `prefix_generation_one` proved as stated (G4: sorry replaced, 0 differences); G5 on its sampled maps: 96 identifications (192 AFC readings, 96 generation readings), 1,000 random one-to-one maps (2,000; 1,000), every map both parity completions |
| PARCLASS | PARCLASS-AS-COUNTED | PARCLASS-AS-COUNTED | `parity_class_count` (= 2 · (8!)^2), with `card_maps` (16!) and `ident_in_parity_class` |
| MAP, C96, per state | MAP-FORCED-IN-CLASS (C96) | the same | `map96_per_state_axis_orders`; G5 `charge96_match_every_state` 6 |
| MAP, C96, per orbit | MAP-FORCED-IN-CLASS (C96) | the same | `orbit_six_of_96` (6); G5 `charge96_match_class_sums` 6 |
| MAP, CAFF, per state | MAP-FORCED-IN-CLASS (CAFF) | the same | G5: 322,560 affine one-to-one maps; 6 match on every state, the 6 distinct axis orders, all 6 in the parity class |
| MAP, CAFF, per orbit | MAP-FORCED-IN-CLASS (CAFF) | the same | G5 `affine_match_class_sums` 6, all in the parity class |
| MAP, CPAR, per state | MAP-UNDERDETERMINED (CPAR, N = 2,592) | the same | `parity_class_per_state` (= 2592) |
| MAP, CPAR, per orbit | MAP-UNDERDETERMINED (CPAR, N = 2,592) | the same | `parity_class_per_state` with `orbit_iff_per_state` |
| MAP, CALL, per state | MAP-UNDERDETERMINED (CALL, N = 2,592) | the same | `all_maps_per_state` (= 2592); `per_state_match_in_class` proved |
| MAP, CALL, per orbit | MAP-UNDERDETERMINED (CALL, N = 2,592) | the same | `all_maps_per_state` with `orbit_iff_per_state`; `per_state_match_in_class` proved |
| SUMS | SUMS-TWO | SUMS-TWO | `af_two_sums` (= 2); G5 `chiral_zero_subset[y1+y3]` 2 |
| TARGET | TARGET-ORIENTED | TARGET-ORIENTED | `compare_target`, `plant2_no_afc`; G5 generation reading `1001011001101001`, reachable plant's AFC count 0 |
| PLANTS | PLANTS-AS-COMPUTED | PLANTS-AS-COMPUTED | `plant2_count` (= 3), `code_plant_generic` (= 12), `code_plant_weak` (= 0); G5 3, 12, 0 |
| CLASS | CLASS-NESTED-PAIR | CLASS-NESTED-PAIR | `be_counts`, `bn_counts` (AFC rules 2, generation rules 1 in the 16 and the 256 rules), `count_gen` (1), `count_af_chiral` (2); G5 the same |
| GROUP | GROUP-SIX | GROUP-SIX | `walk_compatible_six` (6), `ty_preserving_six` (6) |

Every theorem named is in `lean/CIRISHolon/SO10Forced.lean` (sha256 `621cb832...984e3`, commit `fc022def`), pinned to
the standard three axioms by G2 (104 + 72 declarations, 0 `sorryAx`), and compared with the draft and owed files token for
token by G4 (112 declarations compared, 10 `sorry` replaced, 0 differences). No surprise of section 9 fired.

```
experiment: words.so10.forced
task: A12
stake: conformance/unify/SO10_FORCED_STAKE.md at 7c4b7330d43687e7a51b32f2f1f8db4d73230e8e
amendments: SO10_FORCED_AMEND1.md (2530da32), SO10_FORCED_AMEND2.md (ef501d7d), SO10_FORCED_AMEND3.md (129f0357)
commit_run: f69f8f6ff3b36033cc18f5e2569bcafbccd5e5bd
commit_frozen_file: fc022def (lean/CIRISHolon/SO10Forced.lean, sha256 621cb8322386951c74f6334bae270aa7354cea801ce96c94778a45a8fdc984e3)
commit_g5_run5: b01bcabd6938922b1bfaa9f3f39821ee0f06baaa
command: node conformance/unify/so10_forced_runs/read/read.mjs > conformance/unify/so10_forced_runs/read/reads.txt
command_runs: run 1 and run 2 (from lean/) lake env lean CIRISHolon/SO10Forced.lean against two draft oleans; run 3 node conformance/unify/so10_forced_runs/second.mjs, forward and reversed; gates per the stake's rerun line
machine: this Mac (CIRISHolon box, Apple M4), Lean 4.14.0, Node v26.3.0
started: 2026-12-19 06:07:17 -0600
ended: 2026-12-19 06:07:17 -0600
run1: 2026-12-19 04:03:01 to 04:07:26 -0600 (G1_run1.log)
run2: 2026-12-19, 251 s (G1_run2.log)
run3: 2026-12-19 06:02 to 06:05 -0600 (G5 run 5, G5_run5_gate.log)
runs_planned: 3
runs_made: 3
gates: G1-local G2 G3 G4 G5 G6 green, every plant convicted; G1-CI not run (gates nothing)
rule.INPUT: INPUT-AS-SORTED
rule.AFC: AFC-PAIR
rule.PREFIX: PREFIX-INDEPENDENT
rule.PARCLASS: PARCLASS-AS-COUNTED
rule.MAP.C96.per_state: MAP-FORCED-IN-CLASS (C96)
rule.MAP.C96.orbit: MAP-FORCED-IN-CLASS (C96)
rule.MAP.CAFF.per_state: MAP-FORCED-IN-CLASS (CAFF)
rule.MAP.CAFF.orbit: MAP-FORCED-IN-CLASS (CAFF)
rule.MAP.CPAR.per_state: MAP-UNDERDETERMINED (CPAR, N = 2592)
rule.MAP.CPAR.orbit: MAP-UNDERDETERMINED (CPAR, N = 2592)
rule.MAP.CALL.per_state: MAP-UNDERDETERMINED (CALL, N = 2592)
rule.MAP.CALL.orbit: MAP-UNDERDETERMINED (CALL, N = 2592)
rule.SUMS: SUMS-TWO
rule.TARGET: TARGET-ORIENTED
rule.PLANTS: PLANTS-AS-COMPUTED
rule.CLASS: CLASS-NESTED-PAIR
rule.GROUP: GROUP-SIX
kept: conformance/unify/so10_forced_runs/read/SHA256SUMS
kept.read.mjs: 5e04e1a474d4157dfa258394618d5a98bf74ffa1f15a00c805889c75dc1056b8
kept.reads.txt: 891d8e53c759e70588538d64507215d85f6dfc52100de08931c1a050d7313830
kept.read.log: 6f0c3e5d3f4c1eeb11f7278498c941ead30d3f5c762d2cdf14688bb2e0f86147
kept.SO10Forced.lean: 621cb8322386951c74f6334bae270aa7354cea801ce96c94778a45a8fdc984e3
kept.GATES.tsv: ec6b89040be2ae44b97549c9c05927108bfe588db506504a0f33e61023e46849
kept.G1_run1.log: 1ff64735f107731d71b884618ba6d48392e76fc3efaccf6d998af3bcdbfbc683
kept.G1_run2.log: a52b22c36464bf9f8aab2ea8dd0b887bc26ccf7d8466aa629b720067143e7f85
kept.G2_gate.log: 0a61fb45eb2f31acac033ee7e3a5867bc5ec34d3dde8d246be367dbf5fd2f4c4
kept.G3_plants_run2.log: 79ccb3cf924bef77913f7f314927d3832572812a20d3f87a654ee62ce26a1ec1
kept.G4_gate.log: ed02f8e896d5a5b1715907102800cabe9c0614cb8f41fe8f16f0a820927402da
kept.G5_run5_gate.log: 81b4130ea0e5f98cf88fc210fd1d045ab3635e939206c1d314c71556a32909e1
kept.G5_run5_compare.log: 752eadd738b19199dd9462a8f771e852c56279b9d959aabf51ea001f0670d390
kept.PG5_run5_plant_compare.log: d11206b12066f32ec792fa80a83f1c9a9d542bec1fae3e7764a20c79f52a39f8
kept.G6_inputs.log: c245865fa3fb889806f5022908cc8cead721f3ea5d5630da562353349d14b626
kept.second_forward.tsv: b11e830ad4cb1056d10c42f99cb7c4a79e2c1b12402baecc0303b5ba742638e1
kept.second_reversed.tsv: b11e830ad4cb1056d10c42f99cb7c4a79e2c1b12402baecc0303b5ba742638e1
kept.SO10_FORCED_STAKE.md: 187ae71653dbef55590dc9e89d2fc3a6ea961f63d3e99194e2ba4f72dbd5e0ac
kept.SO10_FORCED_AMEND1.md: acc026902696e3ff3072ba35654096ddf831d650486087ec789c7065ae2a3dda
kept.SO10_FORCED_AMEND2.md: 57985140f165acbfd2f456e16e0d3e2e87cae5b296379814bd083d0e444d4fd0
kept.SO10_FORCED_AMEND3.md: 511c2b66f66547380f3d3e7cd802711d8f47a99dc0e9261ca6a145c791eb0357
```

The read's own time is under a second: it reads committed logs and the frozen file. The times are the shell's clock;
the session brief gave 14:10 -0600 as its own time, and the shell's clock is quoted throughout.

## How each rule was read (section 5's order, the stake's words)

Gates first: every gate's standing row in `logs/GATES.tsv` is green with its plant convicted, so NOT-READ fires for no
rule. G4 found 0 differences in any staked statement, so no ADDED-HYPOTHESIS answer fires. Each owed statement is proved,
so no NOT-DECIDED answer fires.

- **INPUT.** Section 2's PROVED row (corner parity is the quasi-energy) is decided, by its own last column, by
  `input_parity_is_quasi_energy`: 0 hypotheses, closure free of I. Not a FEWER. Every row classed IDENTIFICATION,
  INHERITED, RECORD or CHOICE names a member of I or has no Lean statement: no MORE. INPUT-AS-SORTED. Reported beside it:
  `parityL_is_quasi_energy`, named in the same row's "where" column, has `wordOf` in its closure; the row's deciding column
  names the other theorem, and the rule reads that one. The 16-states row is a DEFINITION, a class the rule names in
  neither branch (`input_states`: 0 hypotheses, closure free of I). `input_parity_is_quasi_energy` is `Forced.odd_iff_phase`,
  an identity from definitions: `odd` and `corner` are built from the same three bits, `frameCos` is the product of the
  three cosines (StraightLine.lean:1264), and cos π = -1, cos 0 = 1. The physical content is GENERATIONS1 N1, that the
  states sit at the corner momenta, taken as generated; no statement here contains it.
- **AFC.** 2 readings, exactly `fA` and `cA`. AFC-PAIR.
- **PREFIX.** Both owed statements proved as stated, for every injective prefix map. PREFIX-INDEPENDENT. In words, the
  stake's: given a map in the parity class, the fifth bit is the code's, up to complement (`prefix_independent`: the
  parity completion or its complement).
- **PARCLASS.** `parity_class_count` proved as stated: 2 (8!)^2 = 3,251,404,800 maps of 16!. PARCLASS-AS-COUNTED.
- **MAP.** C96 and CAFF: the maps that reproduce `readQ6` are exactly the six axis orders, per state and per orbit. For
  the orbit cells the six per-state matches also match every orbit sum (an orbit sum is a sum of per-state values, so the
  orbit cells aggregate lone reads and do not read a joint object: M-LONE-READ-FOR-A-JOINT), and
  the orbit count is 6, so the orbit matches are the same six. CPAR and CALL: 2,592 maps, per state and per orbit
  (`orbit_iff_per_state`), every one in the parity class with the forced orientation (`per_state_match_in_class`).
  MAP-INCONSISTENT fires in no cell, as the stake says it cannot.
- **SUMS.** `af_two_sums` proved: 2. SUMS-TWO.
- **TARGET.** `compare_target` and `plant2_no_afc` stand as proved. TARGET-ORIENTED.
- **PLANTS.** 3, 12 and 0, all proved as stated. PLANTS-AS-COMPUTED.
- **CLASS.** In the 16 rules (beat and parity), the 256 rules (beat and number of pis) and all 65,536: 1 generation
  reading and 2 AFC readings. CLASS-NESTED-PAIR. The counts are Lean statements (`be_counts`, `bn_counts`, `count_gen`,
  `count_af_chiral`) and G5 integers; the rule reads its answer from the counts. No Lean statement says the one generation
  rule lies inside the AFC pair in each class.
- **GROUP.** 6 and 6 of 1,920. GROUP-SIX: the walk's labels keep 6 elements of W(D5); labels only, not the walk's step.
  `walk_compatible_six` and `ty_preserving_six` count 6. That the six are the colour permutations is checked by
  computation (the independent read's `g.mjs`), not stated in Lean.

## Runs

| run | what | made | logs |
|---|---|---|---|
| 1 | `lake env lean` on the frozen `SO10Forced.lean` against the step-3 draft olean | 2026-12-19 04:03:01 to 04:07:26 -0600; exit 0, 0 errors, 0 `sorry` | `logs/G1_run1.log` |
| 2 | the same, the draft olean rebuilt from source into a fresh scratch folder | 2026-12-19, 251 s; exit 0, 0 errors, 0 `sorry`; frozen olean byte-identical to run 1's (`e9187f9f...f19ead`) | `logs/G1_draftfresh.log`, `logs/G1_run2.log` |
| 3 | the second instrument, forward and reversed state order, Node v26.3.0 (G5 run 5, amendment 3) | 2026-12-19 06:02 to 06:05 -0600; forward = reversed byte for byte | `logs/G5_run5_gate.log`, `logs/G5_run5.log` |

No two runs differ in any answer. G1-CI is not run: it needs the session lead's push, and it gates nothing.

## The gates, with every red run and why

| gate | run | result | why |
|---|---|---|---|
| G1-local | attempts 1 and 2 of run 1 (`logs/G1_run1_attempt1.log`, `attempt2.log`) | exit 1 | kernel checks later in the one file stopped at the default heartbeat limit; each passed against the draft's olean. Fixed by the namespace-scoped `set_option maxHeartbeats 0` (one of the three differences below) before run 1 |
| G1-local | run 1, run 2 | GREEN | P-G1 convicted (10 `sorry` on the draft-3 owed file) |
| G1-CI | none | NOT RUN | needs the session lead's push; gates nothing |
| G2 AXIOM | 1 | GREEN | P-G2 convicted (`sorryAx` on `prefix_independent`) |
| G3 PLANTS | run 1 | RED | PD3 and PD4 not convicted by the runner as first written: PD3 broke theorems outside the must-break column's positions, PD4 stopped at an unpositioned error. Amendment 1 |
| G3 PLANTS | run 2 | GREEN | 6 of 6 convicted under amendment 1: PD1, PD2, PD5, PD6 by an error in a must-break theorem; PD3 by `sorryAx` upstream (b); PD4 by an unpositioned heartbeat stop (c) |
| G4 SIGNATURE AND BODY | 1 | GREEN | P-G4 convicted (1 difference: `parityBit` body) |
| G5 SECOND INSTRUMENT | run 3 | RED | `opened.log` held 6 of 8 lines forbidden by the sheet's letter (the instrument's own file under `conformance/unify/`), and the author's context carried `CLAUDE.md`; P-G5 drop-parity not convicted (it moved only `group_basis_size`). Amendment 2 |
| G5 SECOND INSTRUMENT | run 4 | RED, a gate fault | the sheet fixed no output names: 32 gating checks read nothing and `compare_generation_readings` had no line. P-G5 drop-chirality convicted. Amendment 3 |
| G5 SECOND INSTRUMENT | run 5, attempt 1 | VOID | the gate runner's shell passed the arguments as one word; `second.mjs` exited 2 and printed nothing; nothing read (`logs/G5_run5_attempt1.log`) |
| G5 SECOND INSTRUMENT | run 5 | GREEN | `opened.log` 0 of 18 forbidden; forward = reversed; the gate's reruns equal the author's outputs byte for byte; 32 gating lines and 3 structural checks hold; P-G5 convicted on 14 gating items (`afc_count` 2 to 1602) |
| G6 NOT-THE-TARGET | 1 | GREEN | 106 theorems walked, 0 refused; P-G6 convicted (1 refusal), P-G6b convicted |

Run 5 confirms what was already looked at: before it ran, amendment 3's author ran a format-only check (declared in
amendment 3) on run 4's outputs rewritten by hand into the addendum's names, and the run-4 log had matched every printed
value by hand. Between the delivered instrument of run 4 (`40214f5f...`) and run 5's (`58854ee2...`) only printing
changed (`logs/G5_run5_second_mjs_diff_vs_3c956842.diff`).

The read itself: attempt 1 (06:07:08 to 06:07:09 -0600) was void on the read script's own fault. It looked for the word
CONVICTED in G3's plant cell, which lists per-plant fractions; the conviction count is in G3's result cell. With that one
check failed it printed NOT-READ for every rule and no answer. Attempt 2 is the read (`read/read.log`).

## The three amendments

1. `SO10_FORCED_AMEND1.md` (2530da32): how G3's plant runner reads "broke" (an error in a must-break theorem, `sorryAx`
   after elaboration, or a truncation at an unpositioned stop). No mutation, must-break entry or rule changed.
2. `SO10_FORCED_AMEND2.md` (ef501d7d): G5's plant becomes drop-chirality (drop-parity is zero where G5 reads); the
   instrument's own files are exempt in `opened.log`; a new blind author writes `second.mjs`.
3. `SO10_FORCED_AMEND3.md` (129f0357), with the addendum `so10_forced_runs/SECOND_SPEC_AMEND3.md` (`f3fa7918...`): the
   sheet fixes output names and formats. No rule changed.

Each was committed alone and admitted by `Audit/prereg_audit.py`. None changes a rule, an answer or an expected value.
Amendment 1 changed a gate's conviction criterion: it widens what G3 counts as a plant broken (`sorryAx` dependence,
truncation at an unpositioned stop). Amendment 2 replaces P-G5 and exempts the instrument's own files in `opened.log`.

## Awaiting the research lead's ruling: three differences of the final Lean file from draft plus owed

The stake (section 3) says the frozen file is the draft followed by the owed file with every `sorry` replaced. The final
file differs in three ways, listed by G4 (`logs/G4_gate.log`) and named in amendment 1 as seen:

1. One added Mathlib import: `import Mathlib.GroupTheory.Perm.DomMulAct` (used by `all_maps_per_state`).
2. 13 added helper theorems in `CIRISHolon.SO10ForcedOwed` (`owed_sts_nodup` to `owed_orbit_weighted`), proof helpers
   that change no staked statement.
3. One `set_option maxHeartbeats 0` scoped to the namespace `CIRISHolon.SO10ForcedOwed`.

G4 compared all 112 declarations of both draft files and found 0 differences in any statement or body apart from the 10
replaced `sorry`. The answers above are read on that file. Whether these three stand inside "with every `sorry` replaced"
is the research lead's to rule; until then every answer above carries that condition.

## Open questions

- **Q5** (amendment 2, kept open in amendment 3): may the run-3 instrument (`674bd230...`), whose author's harness loaded
  `CLAUDE.md`, stand as G5's instrument instead of a new author's? Not ruled. G5 run 5 used the new author's instrument,
  as both amendments say until the ruling.
- **Q6** (amendment 3) is moot: the run-4 author's session was resumed with the addendum.
- Q1 to Q4 of the stake stand as written there.

## A defect of the sheet: the H_k sign

`SECOND_SPEC.md`'s group part says qubit `|0>` is `b_k = true` and that `H_k = (i/2) G(2k) G(2k+1)` has eigenvalue
`+1/2` on `b_k = true`. With the sheet's Jordan-Wigner `G(2k)` and `G(2k+1)`, `G(2k) G(2k+1) = i Z` on qubit `k`, so
`H_k = -Z/2`, `-1/2` on `|0>`: the check fails as written. Both blind authors (run 3, run 4) found it independently,
printed the literal check false and took `|1>` as true; the run-4 author printed the group outputs under both choices,
identical. The group part gates nothing in G5, so no compared value moves. Recorded in amendment 3; the sheet is not
edited.

## What this does not show

- It is not forward evidence. Every answer was seen before the freeze (stake section 10); the run checks that the owed
  proofs go through as stated and that a separate program agrees.
- It does not show that the walk forces the map. The read charges select 2,592 maps of 16!, the relabellings of states of
  equal charge; the matching is not fixed by the charges. The six colour relabellings are selected only inside the 96
  identifications or the 322,560 affine maps, structures the walk does not supply.
- It does not show that the fifth-bit result is the walk's. `prefix_independent` holds for every injective prefix map: it
  is a property of the code, and it fixes the fifth bit up to complement. What the walk adds is K1: on the record's
  labelling, with the states at the corner momenta (N1, taken as generated), the code's parity equals the sign of the
  frame's cosine product. The statement is an identity from the definitions of `corner` and `frameCos`; the physical
  content is N1, which no statement here contains.
- It does not read a joint object in the orbit cells. `orbit_six_of_96` and `orbit_iff_per_state` sum the code's lone
  per-state charges over classes; `orbit_six_of_96`'s docstring calls it a label aggregation, not the discharge of
  M-LONE-READ-FOR-A-JOINT. The CAFF orbit cell, read by G5, is the same sum.
- It does not show that `readQ6` is the walk's charge. `readQ6` is the code's `charge6` on the record's labels; that the
  walk reads it rests on FRAME-SIXTEEN-1's read under one kept reader that no statement contains (M-READER-LEFT-OUT, owed
  to B17a's current).
- It does not show that the 8 nodes and 2 beat sectors are one walk's states. Every rule is on the product State
  (M-JOINT-NOT-MEASURED, owed to campaign 90's joint run, read again on A11's state).
- It does not show a group action of the walk's step on the sixteen. GROUP is about labels (A14's `U_RCA`, B17b).
- It does not show the selection is independent of `hyper12` or of the four code sums: the code plants move it (12, 0).
- CI has checked nothing (G1-CI not run).

## The answer to the research lead, as the run leaves it

All four are a proof check of answers seen before the freeze, not forward evidence. The stake's four sentences
(section 19) stand, with "by a proof still owed" now "proved" and with the corrections below:

1. Inherited from the known code: the five-bit words, the one rule that allows sixteen of them, and the charges written on
   them; and, proved here (`prefix_independent`, `prefix_generation_one`), that code alone fixes the fifth bit, up to
   complement, for every one-to-one way of matching the walk's sixteen states to the code's first four bits.
2. What the walk adds: on the record's labelling, with the states at the corner momenta (N1, taken as generated), the
   code's parity equals the sign of the frame's cosine product, and the rule's second weak bit is that sign read against
   the beat (`forced_iff_phase`; the beat is the first weak bit by the definition of `wordOf`). The statement is an
   identity from definitions; the physical content is N1, which no statement here contains. The walk's labels keep 6 of
   the 1,920 symmetries of SO(10)'s Weyl group (proved, a count); that the six are the colour swaps is checked by
   computation.
3. The matching is not fixed by the charges: the charges, if they are the walk's, leave 2,592 matchings of the 16!, every
   reshuffling of states that carry the same charge (proved: `all_maps_per_state`, `orbit_iff_per_state`), and each of
   these puts the fifth bit at the walk's quasi-energy with the record's orientation (`per_state_match_in_class`), which
   comes from how the code's charge formula sits on the labels. Forcing would need a walk structure (the step's action on
   the sixteen, a joint read on the orbits and the beat) whose stabiliser on those 2,592 is the six colour relabellings.
4. What would pick one matching is something that tells states of equal charge apart; using the corner bits as the walk's
   momenta and the beat sector is the identification owed to B17a's current and campaign 90's joint run.

## Amendment 1's conviction criterion, for the research lead

Amendment 1 widened what counts as a plant breaking a theorem: an error in the theorem; or `sorryAx` upstream; or a
located unpositioned stop. It was written after it was seen that PD3 and PD4 would convict under it (amendment 1, "What
was seen when this was written"). Under the stake's original criterion, an error in a must-break theorem, PD3 and PD4 do
not convict (`logs/G3_plants_run2.log`: PD3's errors lie outside its must-break theorem, PD4 has 0 positioned errors).
PD4 is convicted by a heartbeat stop (200,000) inside `count_af_chiral`'s block. That shows the proof got slower; it
does not show the mutated statement false. So G3's green, which every rule's read waits on, rests on four plants convicted by error (PD1, PD2, PD5,
PD6), one by a missing proof upstream (PD3), and one disputed (PD4), until the lead rules. Amendment 1's sentence that it
changes no bar is corrected here: it changed a gate's conviction criterion.

## Taken as generated, not re-checked

- The gate logs of the earlier passes (G1-local, G2, G3 run 2, G4, G6, G5 run 5): read here, not rerun.
- The second author's readings of the addendum (C written c0 c1 c2; `maprand[K]` in draw order). Neither moves a compared
  value.
- The stake's section 2 classes and section 10's account of what was seen.

## Records

Forward Study records for each rule: `study/forward/words.so10.forced/records/words.so10.forced.result.<rule>.json`
(statements) and `words.so10.forced.result.<rule>.vs.<rule>.json` (comparisons).

## Corrections after the independent read

The independent read (`/private/tmp/claude-501/s/948155736116/scratchpad/so10-read/READ.md`, verdict AMEND WORDING:
proofs, counts and gates stand) proposed 11 replacements. Each was checked against the Lean statement or log it cites
before it was applied; all 11 hold, and read 1 is applied tightened (G5 also gates TARGET's two rows,
`g5check.mjs`). No number, no rule's answer and no gate result changed. The sentences changed, old
and new:

1. The result, instrument sentence (read 1, tightened: TARGET's two G5 rows added; Lean-only rules named)  and plants sentence (read 2).
   - Old: 0 `sorry` twice (two draft oleans, byte-identical frozen oleans), and the separately written instrument agrees with every staked integer in forward and reversed state order. Every gate is green and every plant convicted. Each of the 10
   - New: 0 `sorry` twice (two draft oleans, byte-identical frozen oleans), and the separately written instrument agrees with every integer G5 gates (AFC, PREFIX on its sampled maps, MAP's C96 and CAFF cells, SUMS, PLANTS, CLASS, and TARGET's generation reading and reachable-plant count) in forward and reversed state order. INPUT, PARCLASS, MAP's CPAR and CALL cells (2,592, 2 (8!)^2) and GROUP (6 of 1,920) rest on Lean alone. Every gate is green and every plant convicted, G3's under amendment 1's widened criterion (below), with the final file's added import, 13 helpers and namespace `maxHeartbeats 0` awaiting the research lead's ruling (below); until then every answer carries that condition. Each of the 10
2. Answer table, head (read 9, at the table).
   - Old: | rule | answer | expected | evidence (all in
   - New: All answers below are a proof check of answers seen before the freeze, not forward evidence. | rule | answer | expected | evidence (all in
3. How each rule was read, INPUT (the lead's K1 wording).
   - Old: names the other theorem, and the rule reads that one. The 16-states row is a DEFINITION, a class the rule names in neither branch (`input_states`: 0 hypotheses, closure free of I).
   - New: names the other theorem, and the rule reads that one. The 16-states row is a DEFINITION, a class the rule names in neither branch (`input_states`: 0 hypotheses, closure free of I). `input_parity_is_quasi_energy` is `Forced.odd_iff_phase`, an identity from definitions: `odd` and `corner` are built from the same three bits, `frameCos` is the product of the three cosines (StraightLine.lean:1264), and cos π = -1, cos 0 = 1. The physical content is GENERATIONS1 N1, that the states sit at the corner momenta, taken as generated; no statement here contains it.
4. How each rule was read, PREFIX (read 6).
   - Old: stake's: given a map in the parity class, the fifth bit is the code's.
   - New: stake's: given a map in the parity class, the fifth bit is the code's, up to complement (`prefix_independent`: the parity completion or its complement).
5. How each rule was read, MAP (read 3).
   - Old: the orbit cells the six per-state matches also match every orbit sum (an orbit sum is a sum of per-state values), and
   - New: the orbit cells the six per-state matches also match every orbit sum (an orbit sum is a sum of per-state values, so the orbit cells aggregate lone reads and do not read a joint object: M-LONE-READ-FOR-A-JOINT), and
6. How each rule was read, CLASS (the lead's item).
   - Old: reading and 2 AFC readings. CLASS-NESTED-PAIR.
   - New: reading and 2 AFC readings. CLASS-NESTED-PAIR. The counts are Lean statements (`be_counts`, `bn_counts`, `count_gen`, `count_af_chiral`) and G5 integers; the rule reads its answer from the counts. No Lean statement says the one generation rule lies inside the AFC pair in each class.
7. How each rule was read, GROUP (read 11).
   - Old: **GROUP.** 6 and 6 of 1,920. GROUP-SIX: the walk's labels keep the colour Weyl group and nothing more of W(D5); labels only, not the walk's step.
   - New: **GROUP.** 6 and 6 of 1,920. GROUP-SIX: the walk's labels keep 6 elements of W(D5); labels only, not the walk's step. `walk_compatible_six` and `ty_preserving_six` count 6. That the six are the colour permutations is checked by computation (the independent read's `g.mjs`), not stated in Lean.
8. Gates table, G3 run 2 (the lead's item).
   - Old: | G3 PLANTS | run 2 | GREEN | 6 of 6 convicted under amendment 1 |
   - New: | G3 PLANTS | run 2 | GREEN | 6 of 6 convicted under amendment 1: PD1, PD2, PD5, PD6 by an error in a must-break theorem; PD3 by `sorryAx` upstream (b); PD4 by an unpositioned heartbeat stop (c) |
9. The three amendments (read 4).
   - Old: Each was committed alone and admitted by `Audit/prereg_audit.py`; none changes a rule, an answer, a bar or an expected value.
   - New: Each was committed alone and admitted by `Audit/prereg_audit.py`. None changes a rule, an answer or an expected value. Amendment 1 changed a gate's conviction criterion: it widens what G3 counts as a plant broken (`sorryAx` dependence, truncation at an unpositioned stop). Amendment 2 replaces P-G5 and exempts the instrument's own files in `opened.log`.
10. What this does not show, fifth bit and K1 (read 5, in the lead's wording), and a new M-LONE-READ-FOR-A-JOINT bullet (read 10).
   - Old: is a property of the code. What the walk adds is K1, that on the record's matching the code's parity is the walk's quasi-energy at the node.
   - New: is a property of the code, and it fixes the fifth bit up to complement. What the walk adds is K1: on the record's labelling, with the states at the corner momenta (N1, taken as generated), the code's parity equals the sign of the frame's cosine product. The statement is an identity from the definitions of `corner` and `frameCos`; the physical content is N1, which no statement here contains. - It does not read a joint object in the orbit cells. `orbit_six_of_96` and `orbit_iff_per_state` sum the code's lone per-state charges over classes; `orbit_six_of_96`'s docstring calls it a label aggregation, not the discharge of M-LONE-READ-FOR-A-JOINT. The CAFF orbit cell, read by G5, is the same sum.
11. What this does not show, the map (read 8's phrase).
   - Old: It does not show that the walk forces the map. The read charges select 2,592 maps of 16!, the relabellings of states of equal charge.
   - New: It does not show that the walk forces the map. The read charges select 2,592 maps of 16!, the relabellings of states of equal charge; the matching is not fixed by the charges.
12. The answer to the research lead, opening (read 9).
   - Old: The stake's four sentences (section 19) stand, with "by a proof still owed" now "proved":
   - New: All four are a proof check of answers seen before the freeze, not forward evidence. The stake's four sentences (section 19) stand, with "by a proof still owed" now "proved" and with the corrections below:
13. Answer, sentence 1 (read 6).
   - Old: them; and, proved here (`prefix_independent`, `prefix_generation_one`), that code alone fixes the fifth bit for every one-to-one way of matching the walk's sixteen states to the code's first four bits.
   - New: them; and, proved here (`prefix_independent`, `prefix_generation_one`), that code alone fixes the fifth bit, up to complement, for every one-to-one way of matching the walk's sixteen states to the code's first four bits.
14. Answer, sentence 2 (read 7, in the lead's wording).
   - Old: 2. What the walk adds, proved: on the record's own matching, the rule's parity is the walk's quasi-energy at the node read against the beat, and the walk's labels keep only 6 of the 1,920 symmetries of SO(10)'s Weyl group, the colour swaps.
   - New: 2. What the walk adds: on the record's labelling, with the states at the corner momenta (N1, taken as generated), the code's parity equals the sign of the frame's cosine product, and the rule's second weak bit is that sign read against the beat (`forced_iff_phase`; the beat is the first weak bit by the definition of `wordOf`). The statement is an identity from definitions; the physical content is N1, which no statement here contains. The walk's labels keep 6 of the 1,920 symmetries of SO(10)'s Weyl group (proved, a count); that the six are the colour swaps is checked by computation.
15. Answer, sentence 3 opening (read 8).
   - Old: 3. The matching is chosen, not forced: the charges, if they are the walk's, allow 2,592 matchings of the 16!, every
   - New: 3. The matching is not fixed by the charges: the charges, if they are the walk's, leave 2,592 matchings of the 16!, every
16. Answer, sentence 3 close (what forcing would need).
   - Old: comes from how the code's charge formula sits on the labels.
   - New: comes from how the code's charge formula sits on the labels. Forcing would need a walk structure (the step's action on the sixteen, a joint read on the orbits and the beat) whose stabiliser on those 2,592 is the six colour relabellings.
17. New section "Amendment 1's conviction criterion, for the research lead" (the lead's item). Old: none. New: the section above "Taken as generated, not re-checked".
