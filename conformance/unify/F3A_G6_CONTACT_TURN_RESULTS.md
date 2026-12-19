# F3a (G6) CONTACT-TURN results: all eight Lean rules PROVED-AS-STATED (1 of 2 runs), AFFINE SIGN-ONLY and FIBRES PENCIL (2 of 2)

2026-12-19. Stake `F3A_G6_STAKE.md`, frozen at `4036538e44329b7196c8393e62d96c332064c143` (committed alone; an
ancestor of every commit named here; the stake's blob is the same at the run's commits). Proofs `cebe8bf5`
(`lean/CIRISHolon/ContactTurn.lean`), instruments `22fdd9a4`, amendment 1 `bbfbf283` (committed alone), amendment 2 `59511dc7` (wording; committed alone), gates rerun
`9f317214`, gate logs `09136d1d`. Written by the forward study (Claude); no person has reviewed this result.

## The result

**Every staked declaration of the eight Lean rules, 28 in all, is in `ContactTurn.lean` built on this Mac with no
`sorry`, the comparator reads each SAME, and each is pinned with the standard axioms only. The exact enumerator, in
`Z[zeta]/(zeta^32 + 1)`, finds exactly the 131,072 staked affine triples `(m, eps m, c_eps)` and no other, and the
fibre histogram 7,200 x 4, 30 x 64, 2 x 1,024 (7,232 frames), the same in both orders and both frame keys.**

In the words of amendment 2 (`F3A_G6_AMEND2.md`, THE SENTENCE, which governs over the stake's quotable sentence
wherever the two differ): on the walk's 32-grid, at every setting m in Z^3, a contact that is the identity at every
place but one place of one walker, or at every pair of places but the meeting places of a pair, with its deviation
from the identity nonzero, applied once, does not put every mode it reaches in the driven frame's fibre: from every
mode it reaches every mode but at most one. With zero deviation it does so exactly at m ≡ (1,1,1) mod 32. For the pair
this is read on the tagged walker alone, the partner's incoming mode ranging over all and its outgoing mode not read.
The repeated contact is untouched and is F3b's. "Reaches" means the contact's kernel is nonzero; amplitudes are not
read.

The "expected" column below is the stake's, and the stake marks every entry "a CHECK, not a prediction" (its
`rule.*.expected` lines). For the eight Lean rules, PROVED-AS-STATED against PROVED-AS-STATED is a check of work whose
statements had already typechecked in the signatures file before the freeze, several of them closed there and the
rest checked by pencil (stake sections 19 and 20); they are not forward predictions. AFFINE's and FIBRES's are checks
too, decided by pencil after the float slice and the float histogram were seen.

| rule | answer | expected | reads (all in `f3a_runs/read/READS.txt`) |
|---|---|---|---|
| CLOSED | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | `frame_walk_closed`: in the library, G4 SAME, pinned; G1 plant (d) convicted |
| CONST | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | 5 of 5 (`constant_kick_iff`, `frame_eq_one_iff`, `kick_c1`, `kick_c2`, `kick_c3`) SAME and pinned; G1 (a), (b) convicted; G3 walk: 45 declarations, no forbidden name |
| AFFL | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | `affine_kick_iff` SAME and pinned; G3 walk: 43, none forbidden |
| MEMBER | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | 5 of 5 (both forms and three helpers) SAME and pinned; G3 walks 46 and 51, none forbidden |
| DELOC | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | 4 of 4 (`delocal_frame_turn_iff`, `frameZ_axis1_re`, `frameZ_three_distinct`, `frame_undriven_iff`) SAME and pinned; G1 (g) convicted; G3 walk 47, none forbidden |
| LONE | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | 3 of 3 (`lone_kernel_eq`, `lone_reach_dichotomy`, `lone_frame_turn_iff`) SAME and pinned; G1 (f) convicted; G3 walk 67, none forbidden |
| TAG | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | 2 of 2 (`meet_reach_dichotomy`, `meet_frame_turn_iff`) SAME and pinned; G1 (e) convicted; G3 walk 68, none forbidden |
| MEET | PROVED-AS-STATED (1 of 2) | PROVED-AS-STATED | 7 of 7 (`meetGen_kernel_eq`, `meetGen_one_to_one_iff`, `meet_kernel_eq`, `meet_one_to_one_iff`, `meet_transfer_only_identity`, `pairing_zmod`, `pairing_exists`) SAME and pinned; G1 (c) convicted |
| AFFINE | SIGN-ONLY (2 of 2) | SIGN-ONLY | 131,072 found, 131,072 staked, 0 extra, 0 missing; set sha256 `ae980dd9...94b5` in runs 1 and 3 |
| FIBRES | PENCIL (2 of 2) | PENCIL | 7,232 frames: 7,200 x 4, 30 x 64, 2 x 1,024 in runs 1 and 3 |

## How each rule was read (section 4, the stake's words)

- **Gates.** G0 to G6 green, every plant convicted (`f3a_runs/logs/GATES_SUMMARY.log`, commit `09136d1d`; G2 and G3
  after amendment 1). So no NOT-DECIDED clause of a scoped gate fires, and no G1 plant is red or unshown for CONST
  (a, b), MEET (c), CLOSED (d), TAG (e), LONE (f) or DELOC (g). AFFINE's and FIBRES's COULD-NOT does not fire on G6.
- **The Lean rules, in section 4's order.** REFUTED: no declaration in the library proves the negation of a staked
  declaration (READS.txt, "counterexamples 0" for each rule). PROVED-AS-STATED: every staked declaration of the rule is
  in the library, G4 reports SAME for each (54 of 54, ONE-K 0, OTHER 0, ABSENT 0, forbidden binders 0), each is pinned
  by `assert_standard_axioms` (53 pins), the audit passes (exit 0, 0 AUDIT FAILURE lines) and the gates scoped to the
  rule are green. It fires for each of the eight. No proving attempt failed, so the three-attempt stop did not act.
  Run 2, CI's job "Object contract (Lean)", needs a push the session lead makes; the stake block reads the Lean rules
  "1 of 2" without it.
- **What the Lean answers say, and no more.** MEET is structural and is not a turn statement; it does not discharge
  M-JOINT-NOT-MEASURED (G7's). A PROVED on TAG is not a result about the pair: the turn is read on the tagged
  walker alone, the partner's incoming mode ranging over all and its outgoing mode not read; the pair as a pair is not
  tested for the turn. MEMBER's turning contacts are plane-wave phases, local in position and not localised, and stand
  beside DELOC. Every statement is one application; the repeated contact on the kept reader is F3b's.
- **AFFINE and FIBRES.** Runs 1 and 3 print the same histogram, triple count, set digest and histogram digest; the
  enumeration took 6.6 s and 6.1 s, inside the hour. The triple set is exactly the staked 131,072: SIGN-ONLY. The
  histogram is exactly 7,200 fibres of 4, 30 of 64 and 2 of 1,024: PENCIL.

## Runs

| run | what | made | logs |
|---|---|---|---|
| 1 | this Mac: `lake env lean CIRISHolon/ContactTurn.lean`; the generated audit `f3a_runs/ContactTurnAudit.lean` with the G3 walk; the plants and twins (the gates, `09136d1d`); the enumerator in natural order, packed key | made: enumerator 2026-12-19 02:33:38 to 02:33:45 -0600 at `09136d1d`; Lean 02:41:40 to 02:42:13 -0600 at `f0f3f0a9` | `logs/READ_run1.log`, `logs/READ_lean_run1.log` |
| 2 | CI's job "Object contract (Lean)" on a fresh runner | **owed**: needs a push, the session lead's | none |
| 3 | this Mac: the enumerator in reversed order of m, sorted canonical string key | made, 2026-12-19 02:33:45 to 02:33:51 -0600 at `09136d1d` | `logs/READ_run3.log` |

HEAD moved during the run because other lanes committed in this shared worktree (B14a's amendments and merge-audit
logs, `0b2c4a77` to `2f5910ec`). None touches `lean/CIRISHolon/ContactTurn.lean`, `conformance/unify/f3a_runs/` or
the stake; the file checked at `f0f3f0a9` has the sha256 listed below, the same as at `cebe8bf5`.

The float twin `affine_float.mjs` is to be written by a separate agent (section 9; brief in the session's scratchpad).
It is not the read and gates nothing; it was not run.

```
experiment: contact.f3a.g6
task: F3a
stake: conformance/unify/F3A_G6_STAKE.md at 4036538e44329b7196c8393e62d96c332064c143
commit_run: 09136d1d71eb5bb4955ac78036a123cb8d2e9abd
commit_run_lean: f0f3f0a9414289af2dc1ff7ffdc1a89e3152d7dd
commit_proofs: cebe8bf5
commit_instruments: 22fdd9a4
commit_gates: 09136d1d
command: (from conformance/unify/f3a_runs) nice -n 19 node frame_exact.mjs --read --order natural; nice -n 19 node frame_exact.mjs --read --order reverse; (from lean/) nice -n 19 lake env lean CIRISHolon/ContactTurn.lean; nice -n 19 lake env lean ../conformance/unify/f3a_runs/ContactTurnAudit.lean; (from the root) node conformance/unify/f3a_runs/read/reads.mjs > conformance/unify/f3a_runs/read/READS.txt
machine: this Mac (CIRISHolon box, Apple M4), Lean 4.14.0, pinned Mathlib prebuilt, node
started: 2026-12-19 02:33:38 -0600
ended: 2026-12-19 02:42:13 -0600
runs_planned: 3
runs_made: 2 (run 1, run 3)
runs_owed: run 2 (CI Lean job)
gates: G0 G1 G2 G3 G4 G5 G6 green, every plant convicted
amendments: conformance/unify/F3A_G6_AMEND1.md (bbfbf283), conformance/unify/F3A_G6_AMEND2.md (59511dc7)
rule.CLOSED: PROVED-AS-STATED (1 of 2)
rule.CONST: PROVED-AS-STATED (1 of 2)
rule.AFFL: PROVED-AS-STATED (1 of 2)
rule.MEMBER: PROVED-AS-STATED (1 of 2)
rule.DELOC: PROVED-AS-STATED (1 of 2)
rule.LONE: PROVED-AS-STATED (1 of 2)
rule.TAG: PROVED-AS-STATED (1 of 2)
rule.MEET: PROVED-AS-STATED (1 of 2)
rule.AFFINE: SIGN-ONLY (2 of 2)
rule.FIBRES: PENCIL (2 of 2)
kept: conformance/unify/f3a_runs/read/SHA256SUMS
kept.conformance/unify/f3a_runs/logs/READ_run1.log: 4f70890e57422239f51b7cc026a73b275a2a7a2e435cfeb101186df08b79054c
kept.conformance/unify/f3a_runs/logs/READ_run3.log: c311a963f8c30769352db050beb0d3f4fd2df2181684ada9b72f5daee3c35175
kept.conformance/unify/f3a_runs/logs/READ_lean_run1.log: 59c84daafe24cf18c0262a556c6710b0f8fce38984619b7b2727e5aea7769f63
kept.conformance/unify/f3a_runs/read/READS.txt: b097ba4c6eb6614ee978b6e3b23ad7466e6c821a4e1145e4717929d8e6401e2b
kept.conformance/unify/f3a_runs/read/reads.mjs: ae81356c18dd1aff45152058721f5242b21a2f7c5d27a952accd55108e250569
kept.conformance/unify/f3a_runs/frame_exact.mjs: 16281c9be8171f4aaefc9fac69f965eb75b7746d986225f6b3fe976135a9ecfa
kept.lean/CIRISHolon/ContactTurn.lean: 24d0c4f2c1e237966477a881d3107208e28b8e71efbee79be6182f0cd1588d37
kept.conformance/unify/f3a_runs/ContactTurnAudit.lean: 880b1add58c466e65a088da8969e22c740d950d4138995d94abf155a537c94b4
kept.conformance/unify/f3a_runs/logs/GATES_SUMMARY.log: 6fbb7d620e042e9d6f383029a87595cf4838bfaef67d027de1d343ed4edbc8b4
kept.conformance/unify/f3a_runs/logs/G4_G5.log: a8f0cd6dc847c91998cda09ecccd6314e02e4e3cc8d6f93595e87743a5edf108
```

## Kept files

Every file this report's numbers come from, with its sha256, is listed in `f3a_runs/read/SHA256SUMS` (made with
`shasum -a 256` from the repository root and committed with this report): the three read logs, `READS.txt` and its
script, the enumerator, `ContactTurn.lean`, the generated audit, the walk, the comparator, the gate summary and every
gate log, and amendment 1.

## Which later task takes which outcome (section 13, as it stands there)

CLOSED, CONST and AFFL PROVED-AS-STATED: the corrected words go to the research lead for the ForcedThree docstring and
STEELMAN line 805. DELOC, LONE and TAG PROVED-AS-STATED: on the 32-grid, a contact of either localised class applied once does not turn,
the pair read on the tagged walker (amendment 2); F3b takes the repeated contact and the set. MEET PROVED-AS-STATED: F3b's and G7's model of a meeting contact. No root document is
changed here.

## Taken as generated, not re-checked

- The gate logs of `09136d1d` (G0 to G6) and amendment 1: made by the earlier attempt at this step in this session;
  read here, not rerun, except where run 1's read repeats a step (the file and the generated audit with the walk).
- The commit `dd678f4d` of another lane reports `Audit/AxiomAudit.lean`, which carries this run's 53 pins, exit 0
  after `lake build CIRISHolon` on this Mac. That is not run 2 (CI's fresh runner) and is not counted.
- Sections 0, 11 and 14 of the stake, as they stand there.
