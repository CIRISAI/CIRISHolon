# SO10-FORCED-1 amendment 1: how the plant runner of G3 reads "broke"

Committed alone. Stake: `conformance/unify/SO10_FORCED_STAKE.md`, frozen at
`7c4b7330d43687e7a51b32f2f1f8db4d73230e8e`; its text is not edited. Written 2026-12-19 by the CIRISHolon forward study
(Claude), during the run, after G3's first run was red. No person has reviewed this amendment.

This amendment fixes a fault in the gate's runner, `conformance/unify/so10_forced_runs/plants.sh`. It changes no Lean
statement, no proof, no definition, no mutation PD1 to PD6, no entry of the stake's "must break" column, no rule, no
answer, no bar, and no other gate (G1-local, G2, G4, G5, G6) or plant.

## What was seen when this was written

Everything below is sealed `after`:

- The 10 owed statements proved in `lean/CIRISHolon/SO10Forced.lean` (commit `fc022def`), with 13 added helper
  theorems, the import `Mathlib.GroupTheory.Perm.DomMulAct`, and one `set_option maxHeartbeats 0` scoped to the
  namespace `CIRISHolon.SO10ForcedOwed` (seen: in the one file, later kernel checks stopped at the default limit while
  each passed against the draft's olean; logs `G1_run1_attempt1.log`, `G1_run1_attempt2.log`).
- G1-local runs 1 and 2: exit 0, 0 errors, 0 `sorry` (the two oleans byte-identical, sha256 `e9187f9f...f19ead`);
  P-G1 convicted (10 `sorry` on the draft-3 owed file). G2 green (104 and 72 declarations, standard axioms only); P-G2
  convicted (`sorryAx` on `prefix_independent`). G4 green (112 declarations compared, 10 `sorry` replaced, 0
  differences, both pins equal); P-G4 convicted (1 difference). Logs in `so10_forced_runs/logs/`, commits `fc022def`
  and `a49e696f`.
- G3 run 1 (`logs/G3_plants_run1.log`, commit `a49e696f`), with the runner as first written, which convicted a plant
  when the mutated file had 1 error or more positioned inside a theorem of the "must break" column:
  - PD1: 5 errors; `readQ6_is_code_charge`, `map96_per_state_axis_orders`, `orbit_six_of_96` each with an error.
    Convicted.
  - PD2: 3 errors; `parityBit_eq_forcedBit`, `ident_in_parity_class`, `charge_level_parity` each with an error.
    Convicted.
  - PD3: 3 errors, in `identUnprefix_left`, `ident_in_parity_class` and `map96_per_state_axis_orders`; none positioned
    in `identPrefix_injective`, the one theorem PD3 must break. Not convicted by the runner. `identPrefix_injective` is
    proved from `identUnprefix_left` (`fun a b h => ... identUnprefix_left ...`), and Lean, on an error, adds the failed
    theorem with `sorryAx` and goes on, so the theorem that uses it shows no error of its own.
  - PD4: exit 1, 0 positioned errors. Not convicted by the runner. The diagnostic rerun of the same mutated file
    (`logs/G3_PD4_diagnostic.log`, not a gate read) shows why: after the warning on the mutated `isChiral` itself, the
    elaboration stops with "(deterministic) timeout at `whnf`, maximum number of heartbeats (200000) has been reached
    ... (invalid MessageData.lazy, missing context)", a message with no position. The first declaration after
    `isChiral` that reads it is `count_af_chiral` (`count_gen` reads `isGen`, `count_af` reads `isAF`), whose
    `decide!` now meets 1,602 against 2; the stop is read here as the failure message of that `decide!` being too
    costly to print. That reading is checked by the truncation test of fault 2 below, not assumed.
  - PD5: 2 errors in `plant2_no_afc`. Convicted. PD6: 1 error in `hyper12_is_weight`. Convicted.
- So, when this was written, it was already seen that PD3 and PD4 would convict under the reading below. That is
  why the reading is fixed here before any rerun, and why every must-break theorem's status, not only the verdict,
  is reported by the amended runner.

## Fault 1: a theorem broken through the lemma its proof uses shows no error of its own (PD3)

The stake's G3: "Each mutated file must elaborate with 1 error or more, in a named theorem; the plant fails (convicts
nothing) if the mutated file elaborates with 0 errors", with the "must break (1 error or more in)" column. Lean's error
recovery puts the error in the lemma and `sorryAx` in every theorem that uses it.

Amended reading. A must-break theorem BROKE when (a) an error is positioned inside it, or (b) after the mutated file
elaborates, the theorem depends on `sorryAx`. For (b) the runner appends, after the mutated file's last line, one line
`#print axioms <the theorem's full name>` per must-break theorem: probe lines that define nothing; the mutated
definition stays the only change to the frozen file's declarations.

## Fault 2: an elaboration that stops with an unpositioned error places no error in any theorem (PD4)

Amended reading. When the mutated file's elaboration exits nonzero and some error carries no position, the runner
locates the stop for each must-break theorem by elaborating two truncations of the mutated file: (c1) its lines up to
the line before the theorem's block (the block starts at the theorem's `set_option ... in` and docstring lines, if any),
and (c2) its lines through the theorem's last line. The theorem BROKE when (c1) exits 0 with 0 errors and (c2) does
not. A must-break theorem that lies after the point where the full file stopped, and whose (c1) does not elaborate
cleanly, is reported "not reached", which is neither broke nor held. Truncations are elaborated one at a time, under
`nice -n 19`, like the plants.

## The verdict, unchanged in kind

A plant is CONVICTED when at least one theorem of its must-break column BROKE by (a), (b) or (c); the run 1 runner's
"1 error or more in a named theorem" meant exactly this with (a) alone. A plant FAILS (convicts nothing) when its
mutated file elaborates with exit 0 and 0 errors, as the stake says, and also when it has errors but no must-break
theorem broke. The runner reports, for every must-break theorem, BROKE (a), BROKE (b), BROKE (c), held, or not
reached, and every declaration that carries a positioned error. G3 is green when all six plants are convicted.

## What this amendment does not change

The mutations of PD1 to PD6 (the sed programs and the one line each changes); the must-break column; the stake's
"nonzero in" column; every Lean file; G1-local, G2, G4, G5, G6 and their plants; every rule (INPUT, AFC, PREFIX,
PARCLASS, MAP, SUMS, TARGET, PLANTS, CLASS, GROUP), every answer and every bar. No rule has been read.

## Audit form (to bring this file to `Audit/prereg_audit.py`; no content beyond the text above)

witness: `CIRISHolon.SO10ForcedOwed.identPrefix_injective` (PD3's must-break theorem; fault 1)
witness: `CIRISHolon.SO10ForcedOwed.identUnprefix_left` (the lemma PD3 breaks; fault 1)
witness: `CIRISHolon.SO10ForcedDraft.count_af_chiral` (PD4's first must-break theorem; fault 2)
witness: `CIRISHolon.SO10ForcedOwed.lone_word_not_afc` (PD4's second must-break theorem; fault 2)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-VACUOUS-SUCCESS, M-CONTROL-CANNOT-FAIL, M-INSTRUMENT-NOT-THE-STATEMENT,
M-IDLE-CALIBRATED-TIMEOUT, M-PROBE-THE-RESOURCE, M-PROVENANCE-OVERREACH, M-PARITY-PROTECT, M-BARE-CHARGE, M-HOMOG.
- M-PLANT-OBS, M-PLANT-SECTOR: the runner now reads each plant where it acts, the must-break theorem itself, by error,
  by `sorryAx` dependence, or by truncation.
- M-VACUOUS-SUCCESS: a plant whose errors all lie outside its must-break column still fails, as before.
- M-CONTROL-CANNOT-FAIL: a plant still fails at 0 errors, and now also when no must-break theorem broke.
- M-INSTRUMENT-NOT-THE-STATEMENT: what the runner reports is per theorem, not one count per file.
- M-IDLE-CALIBRATED-TIMEOUT: contacted by "timeout". The heartbeat limit is Lean's, not a timer of this gate; the
  runner does not lift it for plants (doing so could let a failure message run unbounded); an unpositioned stop is
  located by truncation (fault 2), never read as a pass: a nonzero exit is never "0 errors".
- M-PROBE-THE-RESOURCE: contacted by "heartbeat". The runner probes the thing a plant must break, the theorem, by its
  own error or its axioms, not the process's exit code alone.
- M-PROVENANCE-OVERREACH: contacted by "sha256". The olean hash named above is of the file the runs wrote, nothing more.
- M-PARITY-PROTECT, M-BARE-CHARGE, M-HOMOG: contacted by "parity", "singlet" and "local" as words of the stake's
  definitions (`parityBit`, the singlet word, G1-local); no protected sector, charged pair or grid is read here.

plants: unchanged from the stake's section 7, each nonzero where the stake says. PD1 `readQ6`, nonzero in every state's
charge (shifted by 2); PD2 `parityBit`, nonzero in 8 of the 16 prefixes; PD3 `identPrefix`, nonzero in the beat bit of
all 16 states; PD4 `isChiral`, nonzero in the 1,600 non-chiral anomaly-free readings and the singlet; PD5 `plant2`,
nonzero where `fA` carries the planted table; PD6 `wY`, nonzero in every word at the second weak bit. Each plant fails
(convicts nothing) when its mutated file elaborates with exit 0 and 0 errors, or when no theorem of its must-break
column broke by (a), (b) or (c).
