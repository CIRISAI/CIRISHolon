# B14a SPECIES, amendment 1: G4's statement file is two files, and its count of 18 is read at the generation-1 commit

Written 2026-12-19 (shell clock 00:46 -0600) by the run of the frozen stake `B14A_SPECIES_STAKE.md` (frozen at
19c80c22, unchanged since). Committed alone, before the generation-0 commit and before any gate is run on committed
files. No person has reviewed it. The stake's text is not changed; this file says how its G4 is built and read.

**What was seen.** Section 8, G4, asks for ONE file, `b14a_runs/SpeciesStatements.lean`, "frozen at the run's first
commit", holding the 18 `example`s (L1 to L13, E1 to E5), and BLOCKS if fewer than 18 are elaborated. Section 3.2
puts E1 to E5 in `SpeciesGen1.lean`, committed only in a commit AFTER the generation-0 commit, and rule LEAN is read
from G4's outcome AT the generation-0 commit. A Lean file elaborates only if every module it imports exists, so one
file that checks E1 to E5 must import `SpeciesGen1`, and at the generation-0 commit it cannot elaborate at all: LEAN
could not be read from it there, and the count at that commit could not reach 18. This was seen while writing the
instrument, from the stake's text and Lean's import rule. In building the instrument the two statement files and the
gen-1 file were elaborated in the scratch area against uncommitted library files; every `#stmt_check` line there
answered SAME (13 of 13 and 5 of 5), the G4 plant answered DIFFERENCE, and `Species.lean` and `SpeciesCopies.lean`
elaborated with exit 0. That is a look at the outcomes before the run, said here.

**The amendment.**

1. G4's instrument is two files, both committed in the generation-0 commit (the run's first commit) and frozen there:
   `b14a_runs/SpeciesStatements.lean` (L1 to L13, importing `CIRISHolon.Species` and `CIRISHolon.SpeciesCopies`) and
   `b14a_runs/SpeciesStatementsGen1.lean` (E1 to E5, importing the module `b14a_runs.SpeciesGen1`, which
   `local_route.sh` compiles from `SpeciesGen1.lean` with `--root=../conformance/unify` when that file exists). Both
   use one command, `#stmt_check`, defined once in `b14a_runs/B14aCheck.lean`, which elaborates
   `example : <staked type> := by with_reducible exact @<name>` as section 8 states, prints SAME, DIFFERENCE or
   ABSENT per line, and `#stmt_count` prints the file's count.
2. At the generation-0 commit G4 reads L1 to L13 (13 lines; E1 to E5 are ABSENT, as section 3.2 has them). At the
   generation-1 commit G4 reads both files. G4's work-count bar, "fewer examples elaborated than the count of section
   7" (18), is read at the generation-1 commit as the sum over the two files; at the generation-0 commit the bar is
   13, the L lines. The bar is not widened: the 18 statements are all checked, each at the first commit where its
   name can exist.
3. The G4 plant (L8 with `[Nonempty P]`) is checked by the same `#stmt_check`, in `b14a_runs/plants/StatementsNonempty.lean`.

Nothing else in the stake changes.

## Audit form (added to bring this file to `Audit/prereg_audit.py`; no content changed)

The lines below restate, in the form the repository's audit reads, what the text above already says.

witness: none (item 1, G4's statement files: an elaboration check, `#stmt_check` in `b14a_runs/B14aCheck.lean`, of each staked type against a named constant; the instrument is a command, not a theorem)
witness: none (item 2, G4's work-count bar read at two commits: a count of `#stmt_check` lines elaborated; no theorem)
witness: none (item 3, G4's plant moved to `b14a_runs/plants/StatementsNonempty.lean`; a file location; no theorem)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-VOLUME-SCALE.
- M-PLANT-OBS: G4's plant is made for this instrument: it is checked by the same `#stmt_check` command the real lines use (item 3), not by a different tool.
- M-PLANT-SECTOR: see the plants line below.
- M-HOMOG: judged not to apply, as the stake (section 12) judges it: the word "local" here names the local route of section 8 (this Mac's build route), not a grid, a lattice or a field.
- M-VOLUME-SCALE: judged not to apply, as the stake (section 12) judges it: no grid, no lattice, no volume enters (the word "lattice" occurs only in the line above).

plants: G4's plant (L8 with `[Nonempty P]` added) is nonzero in the binder list of the statement it copies: it differs from L8's staked type by one instance binder and by nothing else. The gate fails (BLOCKS LEAN, EXTEND, PLUG) if `#stmt_check` does not print DIFFERENCE for it, or if fewer than 13 lines are elaborated at the generation-0 commit or fewer than 18 over the two files at the generation-1 commit (item 2). No plant is added or moved beyond item 3's file location.
