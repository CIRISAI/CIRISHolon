# Line lean: the theorems (issue #547, first task)

Worktree: `/tmp/claude-0/s/584917408965/scratchpad/wt/b_lean` (changes uncommitted).
Scratch: `/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/lean/`.

## What is built

1. `lean/CIRISHolon/Mean.lean`, new: the trial's 36 theorems and 7 definitions in the house style. Its code is the
   trial's byte for byte (427 lines of code, comments left out, compared by `cmp`). The header is the house's, every
   theorem and definition has a doc line in plain words (14 theorems had none), and the prose says "road" where the
   trial said "path".
2. `lean/CIRISHolon/Spread.lean`, new: 60 theorems and 5 definitions in six sections.
   - The mean of the two sides (task i): `spring_sides`, `spring_push`, and the same for any number of springs
     that answer one another; the lay-off that gives the counted spring's width.
   - The Gaussian's means of powers: against Mathlib's own `gaussianReal`, by parts on the whole line.
   - A draw of lay-offs (task ii): the coin through the third power, `s⁴` against `3 s⁴` at the fourth, no draw of
     two values, three values through the fifth power, `9 s⁶` against `15 s⁶` at the sixth.
   - At least three waters (task iii): the root of a sum, the zero-point word of summed springs, `√n` words for
     `n` equal springs, no table of pairs.
   - At every temperature (past the task's list): the count's free energy of summed springs is less than the sum
     of the free energies, for two neighbours and for any number, so no table of pairs holds it, warm or cold.
     For a stiff turning the count's free energy is the zero-point word in `kT`, less `ln 2h`, and a part that
     dies as `h` grows.
   - At least three copies (past the task's list): a ring gives each copy two neighbours from three copies on.
3. `lean/CIRISHolon.lean`: `import CIRISHolon.Mean` and `import CIRISHolon.Spread` after `import CIRISHolon.Count`.
4. `lean/Audit/AxiomAudit.lean`: 216 lines after Own's, `assert_no_sorry` and `assert_standard_axioms` for each of
   the 108 names (96 theorems and 12 definitions), under a comment of three lines.
5. Outside the tree, for the lead's own reruns: `Mean.lean`, `Spread.lean` and their compiled files in
   `/tmp/claude-0/s/584917408965/scratchpad/lean/own/CIRISHolon/`, and the audit of the new names alone with its
   planted copy, `/tmp/claude-0/s/584917408965/scratchpad/lean/own/audit_spread.lean` and
   `/tmp/claude-0/s/584917408965/scratchpad/lean/own/audit_spread_bad.lean`, after the model `audit_own.lean`.
