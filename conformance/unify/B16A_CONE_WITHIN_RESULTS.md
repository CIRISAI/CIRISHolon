# B16a CONE-WITHIN results: the cone theorem with residuals proved as staked, run 2 of 3 made (1 of 3)

2026-12-19. Stake `B16A_CONE_THEOREM_STAKE.md`, frozen at `530c4e2b68bf0939bb174e40479f2f66b2ca1097` (committed alone,
2026-12-18 23:03:38 -0600; an ancestor of every commit named here; the stake's blob is unchanged since). Instrument
`11ef6b31` (`lean/CIRISHolon/ConeQuant.lean`, the audit's added lines, the gate scripts and plants), gate logs
`7448771c`. No amendment. Written by the forward study (Claude); no person has reviewed this result.

## The result

**`cone_within`, as section 3.2 states it with section 3.1's four definitions, is in the library built on this Mac, the
comparator reads it SAME, and the audit's named pin on it passes with the standard three axioms. The second instrument
found no violation of the staked `coneBound` on 3 seeds, 8 families, 1,000,000 draws per family on each seed (read S = 0). Every one of the
35 staked declarations is in the file and pinned.** These are the reads of run 2 only. Runs 1 and 3 are CI's Lean job
on a push, which this lane does not make: they are owed, and every answer below is marked "1 of 3".

| rule | answer (1 of 3) | expected | reads |
|---|---|---|---|
| MAIN | PROVED-AS-STATED | PROVED-AS-STATED | I1 exit 0; I2 SAME; I3 audit exit 0 with `assert_standard_axioms ...cone_within`; I4 absent (no `cone_within_staked_false`, read S = 0) |
| ZERO | ZERO-RECOVERED | ZERO-RECOVERED | `within_zero_iff`, `quad_eq_cyclicQuad`, `cross_gives_cone_again` in the file and pinned; the walk finds neither `cone_iff_cross` nor `contact_end_to_end` under `cross_gives_cone_again` (26 walked) or `cone_within` (13 walked); source grep 0 |
| JOINT | JOINT-AS-STATED (11 of 11) | JOINT-AS-STATED | J1 to J11 in the file under their staked names, each pinned |
| NEED | ALL-NEEDED (5 of 5) | ALL-NEEDED | N1 to N5 (`need_cross`, `need_axis`, `need_symm`, `need_cyc`, `need_refl`) in the file and pinned; no `cone_without_<name>` |
| TIGHT | TIGHT-BUT-REFL | TIGHT-BUT-REFL | checked ratios: eps 1, da 1, dc 1, ds 1, dr 7/10; `dr_term_sharp` (the upper side, `8 b^2 <= dr^2`) in the file and pinned; T-mix ratio 1 beside them |

Every number in this table is in `b16a_runs/run2/reads.txt`, tabulated by `run2/reads.mjs` from the run's logs and the
two Lean files.

## How each rule was read (section 4's order, the stake's words)

- **Gates.** G0 to G7 all green, each plant convicted (`b16a_runs/logs/GATES.tsv`, commit `7448771c`). So line 1 of
  MAIN and the NOT-DECIDED clause of every other rule do not fire.
- **MAIN.** Line 2 needs I4: not held (no checked counterexample in the file; read S = 0 on seeds 1, 2, 3). Line 3
  needs I4: not held. Line 4: I1 (exit 0), I2 = SAME, I3 (audit exit 0; the pin on `cone_within` is
  `AxiomAudit.lean:214`). PROVED-AS-STATED. What it means, the stake's words and no more: for real matrices and scalars,
  per-member bounds against one shared pair put every member's matrix within `f_s` of one `c^2 I`. It says nothing
  about reads unless every `eps s` and `delta` comes from the joint run the docstring names.
- **ZERO.** The three theorems are present and pinned; G4b's `assert_not_uses` lines report "does not reach" for both
  forbidden names under both theorems; `ConeQuant.lean`'s source names neither. ZERO-RECOVERED.
- **JOINT.** 11 of 11 present under the staked names and pinned. The comparator of G4 covers `cone_within` and the four
  definitions only; that each J statement is the staked one was checked by eye against section 3.3, reading `P` as the
  positivity binders of the members' and pairs' arguments (J2, J7, J8: each `x`, `t`, and in J7 `ZE`, `ZB`; J9: `x`,
  `t`, `ZE`, `ZB`, `ZE'`, `ZB'`, not the shift `kappa`). JOINT-AS-STATED. As the stake says, this tests the pencil of
  the relational numbers (`g`, `(e1+e2)/(1-e2)`, `8/9`, `4/5`); it does not test whether the walk's set holds one cone.
- **NEED.** N1 to N5 present and pinned, each with its hypothesis deleted and the other bounds 0. ALL-NEEDED.
- **TIGHT.** eps, da, dc, ds at ratio 1; dr's largest checked ratio is `7/10`, at least `1/2` and below 1.
  TIGHT-BUT-REFL. Beside it, deciding nothing: the second instrument's largest ratios are `1.00000000000` on F1, F3 to
  F6 and F8, and `1.00000000041` to `1.00000000045` (F2) and `1.00000000027` to `1.00000000035` (F7), float rounding on
  draws its exact check confirmed as no violation.

## Runs

| run | what | made | logs |
|---|---|---|---|
| 1 | CI's job "Object contract (Lean)" on the commit | **owed**: needs a push, the session lead's | none |
| 2 | this Mac, Lean 4.14.0, pinned Mathlib prebuilt; the stake's `rerun` line by hand | made, 2026-12-19 00:18:11 to 00:26:58 -0600 | `b16a_runs/run2/*.log` |
| 3 | a second CI run of the same commit on a fresh runner | **owed** | none |

Section 10's paragraph "until then every rule reads NOT-DECIDED" was written when run 2 had no machine; the stake block
and section 10's own earlier paragraph read the rules from the runs made, marked "1 of 3", and say a missing run does
not by itself make a rule NOT-DECIDED. The answers are read that way. If a reader takes the later sentence instead,
every rule reads NOT-DECIDED until run 1 lands, and nothing else here changes.

Run 2's Lean steps ran at `514f5a0e`; the search steps at `136e9183`, after another lane's commits landed in the
shared worktree. Neither touched the instrument: the `lean/` tree is `c6031700` at both `7448771c` and `514f5a0e`, and
`conformance/unify/b16a_runs/` is `ba8ae041` at both `7448771c` and `136e9183`. The second instrument's three outputs
are byte-equal to the blind agent's (`second_blind_agent/seed1.txt` to `seed3.txt`).

```
experiment: cone.b16a.quantitative
task: B16a
stake: conformance/unify/B16A_CONE_THEOREM_STAKE.md at 530c4e2b68bf0939bb174e40479f2f66b2ca1097
commit_run: 514f5a0e9c96efe087120f29321a9359ccfd62dd
commit_run_search: 136e91835eb77bdb36370ecb5d12f7174a295930
commit_instrument: 11ef6b31231e0569fe784a7506e47760bc7c8d82
commit_gates: 7448771c
command: conformance/unify/b16a_runs/run2/run2.sh
command_steps: (from lean/) nice -n 19 lake build CIRISHolon.ConeQuant; LEAN_NUM_THREADS=4 nice -n 19 lake env lean CIRISHolon/ConeQuant.lean; nice -n 19 lake env lean Audit/AxiomAudit.lean; (from the root) node conformance/unify/b16a_runs/statement_check.mjs; nice -n 19 node conformance/unify/b16a_runs/cone_within_search.mjs --seed 1, 2, 3; then node conformance/unify/b16a_runs/run2/reads.mjs
machine: this Mac (CIRISHolon box, Apple M4), Lean 4.14.0, pinned Mathlib prebuilt
started: 2026-12-19 00:18:11 -0600
ended: 2026-12-19 00:26:58 -0600
gates_started: 2026-12-18 23:28:19 -0600
gates_ended: 2026-12-19 00:11:27 -0600
runs_planned: 3
runs_made: 1 (run 2)
runs_owed: run 1 (CI Lean job), run 3 (second CI run, fresh runner)
gates: G0 G1 G2 G3 G4 G4b G5 G6 G7 green, every plant convicted
amendments: none
rule.MAIN: PROVED-AS-STATED (1 of 3)
rule.ZERO: ZERO-RECOVERED (1 of 3)
rule.JOINT: JOINT-AS-STATED (11 of 11) (1 of 3)
rule.NEED: ALL-NEEDED (5 of 5) (1 of 3)
rule.TIGHT: TIGHT-BUT-REFL (1 of 3)
kept: conformance/unify/b16a_runs/run2/SHA256SUMS
```

## Notes on the record

- The step `lake build CIRISHolon.ConeQuant` was made on the task's instruction, though CLAUDE.md asks for one file at a
  time with `lake env lean`; it replayed what was built ("Build completed successfully", 2 s) so the audit could import
  the module. The read I1 is the one-file check, `lake env lean CIRISHolon/ConeQuant.lean`, exit 0.

## Kept files

Every file this report's numbers come from, with its sha256, is listed in `b16a_runs/run2/SHA256SUMS` (made with
`shasum -a 256` from the repository root, and committed with this report).

## Taken as generated, not re-checked

- The gate logs of `7448771c` (G0 to G7): made by the earlier attempt at this step in this session; read here, not rerun
  except where run 2 repeats a step (the file, the audit, the comparator, the three seeds).
- The second instrument and its blind agent's return (`second_blind_agent/RETURN.md`): not read for the proof, not
  rewritten.
- Section 14 of the stake, as it stands there.
