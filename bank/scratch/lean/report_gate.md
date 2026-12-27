
## The gate

| test | bar | reading | pass |
|---|---|---|---|
| `Mean.lean` compiled by hand, as the lead compiles | exit 0 and no message | exit 0, no message, 17.3 s of a processor | yes |
| `Spread.lean` compiled by hand, as the lead compiles | exit 0 and no message | exit 0, no message, 16.0 s of a processor | yes |
| the tree's `Mean.lean` against the trial | the trial's 36 theorems, their code unchanged | 36 theorems; 427 of 427 lines of code alike | yes |
| the 108 names of the tree's new audit lines in one walk, on the final files | every name resolves; no `sorry`; no axiom past the standard three; exit 0 | `AUDIT: 108 names resolve; together they depend on [propext, Classical.choice, Quot.sound] and on no other axiom`, exit 0, 3.4 s of a processor | yes |
| the audit's 216 lines compiled as the model `audit_own.lean` does | exit 0 | exit 0 in three runs as the file grew: 182 lines with the two sweeps (3 min 41 s of a processor), the next 24 lines (20 s), the last 10 lines (9 s) | yes |
| the whole final audit file of 216 lines in one run | exit 0 and the two sweeps' lines | ONERUN | ONEPASS |
| the audit with one planted wrong name, `no_tablex` | the name refused, exit not 0 | `error: unknown constant 'CIRISHolon.Spread.no_tablex'`, exit 1, on the file of 182 lines; PLANTRUN | yes |
| a planted `sorry`, in a scratch module outside the tree | `assert_no_sorry` refuses it | `AUDIT FAILURE: CIRISHolon.Planted.gap transitively depends on sorryAx` | yes |
| a planted axiom, in the same scratch module | `assert_standard_axioms` refuses the theorem that leans on it | `AUDIT FAILURE: CIRISHolon.Planted.leans depends on non-standard axiom CIRISHolon.Planted.extra`, exit 1 | yes |
| the one walk on the planted `sorry`, the planted axiom and a wrong name | each refused, exit not 0 | `AUDIT FAILURE: the names depend on [sorryAx, CIRISHolon.Planted.extra]`; `[CIRISHolon.Planted.extra]`; `unknown constant 'CIRISHolon.Planted.leansx'`; exit 1 | yes |
| the text of the two files | lines of at most 118 characters; none of the barred words; a doc line on every theorem and definition | longest lines 116 and 109; no barred word; 43 of 43 and 65 of 65 with a doc line | yes |

**The audit's cost.** The model's audit of `Own` ends in seconds. This one does not: each of the tree's audit lines
walks its name's whole ground anew, and the Gaussian's names stand on Mathlib's measure theory. The file of 182
lines took 3 min 41 s of one processor. The final file of 216 lines takes more than 4 min 15 s with a load of 6
to 10 on the machine's 4 processors: the ship's own run of it (21:45:51 UTC, outside the queue) ended at 600 s of
the clock with an empty log, after 4 min 15 s of a processor, as a run cut by a limit does. A run of it goes
through the queue, in the background.
The one walk (`audit_fast.lean` in this scratch) reads the same two facts of all 108 names in 3.4 s: it resolves
each name as the audit's lines do and collects their axioms with one shared set of visited constants. The names
pass together exactly when each passes `assert_no_sorry` and `assert_standard_axioms` alone.

## Every theorem, in plain words

The words are each theorem's own doc line in the file.

