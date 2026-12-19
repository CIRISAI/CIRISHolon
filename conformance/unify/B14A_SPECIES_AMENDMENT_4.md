# B14a SPECIES, amendment 4: with ConeQuant on the branch, where G4 checks the PLUG pair and how the local route builds SpeciesPlug

Written 2026-12-19 (shell clock 02:45 -0600) by the run of the frozen stake `B14A_SPECIES_STAKE.md` (frozen at
19c80c22, unchanged since; amendments 1 at 06cc3421, 2 at 34be13cb, 3 at 6223c7fe). Committed alone, before
`SpeciesPlug.lean` or any PLUG instrument file is written and before any gate is run on them. No person has reviewed
it. The stake's text is not changed; this file says how sections 3.3, 4.3 and 8 (G0, G4, G5) are built now that
ConeQuant is present.

**What was seen.** ConeQuant arrived between the two passes of this run: the first pass (gates G0 to G6, logs
`b14a_runs/logs/`, tally `GATES_run2.txt`) ran with ConeQuant absent, PLUG's branch NOT-DECIDED and the files of
section 3.3 not written; main, which holds `lean/CIRISHolon/ConeQuant.lean` (B16a, proved as staked), was then merged
into this branch (3904cb58). The stake provides for that case (sections 3.3, 4.3: PLUG read on its "present" branch),
but its instruments as built cannot reach it: (a) G4 asks for the PLUG pair to be checked ("20 with the PLUG pair when
ConeQuant is present", sections 7 and 8), while amendment 1 froze G4's instrument as two files at the generation-0
commit, neither of which names the pair, and a frozen file is not edited; (b) a statement file can check the pair by
name only if `SpeciesPlug.lean` is a built module, and `local_route.sh` runs `SpeciesPlug.lean` with `lake env lean`
and no `-o`, so no module is written; (c) CI's runs 1 and 3 build the whole library from the root file, which does not
import `SpeciesPlug`; (d) `BinderCheck.lean` imports only `CIRISHolon.Species`, so it cannot state the fixed terms at
`Bare`. Also seen, a look at the source, said here: `CIRISHolon.ConeQuant.cone_within` (:179) and `cone_within_uniform`
(:331) on this branch have the same signature text as at fwd-base 11ef6b31 (`diff` of the two files differs only in a
doc comment, :167-176), so G5's plant `plants/BinderNonempty.lean`, a copy of that signature with `[Nonempty S]`, stays a
copy of the real signature. No PLUG outcome has been seen: the fixed terms have not been elaborated on this branch and
the binder check has not been run on the built constants.

**The amendment.**

1. `lean/CIRISHolon/SpeciesPlug.lean` (namespace `CIRISHolon.Species.Plug`) holds the two statements of section 3.3 at
   `S := Species`, with the fixed terms of section 4.3 as their proofs, on ConeQuant's own `crossResidual`, `quad`,
   `coneBound` and `EffectiveConeWithin`. It is imported by the root file `lean/CIRISHolon.lean` (one added line), so
   CI's whole-library runs build it, and its two names are added to `lean/Audit/AxiomAudit.lean`'s pins (added lines
   only). The PLUG commit carries these three changes and the G5 lines of item 4.
2. G4's PLUG pair is checked in a third statement file, `b14a_runs/SpeciesStatementsPlug.lean`, two `#stmt_check`
   lines (`PLUG1` for `species_cone_within`, `PLUG2` for `species_cone_within_uniform`) against the staked types of
   section 3.3 written with `∀`, by the same command amendment 1 names. It is committed alone, BEFORE the PLUG commit,
   and frozen there; at that commit its import is absent and it cannot elaborate, as the generation-1 file could not at
   the generation-0 commit.
3. G4's work-count bar at the PLUG commit is section 7's 20, read as the sum over the three files: 13
   (`SpeciesStatements.lean`) + 5 (`SpeciesStatementsGen1.lean`) + 2 (`SpeciesStatementsPlug.lean`). Fewer than 20
   elaborated BLOCKS LEAN, EXTEND, PLUG as section 8 says. The G4 plant is unchanged.
4. G5 at the PLUG commit: `BinderCheck.lean` imports `CIRISHolon.ConeQuant` (one added line) and gains, below its
   existing lines, `inductive Bare where | b` (no `deriving`) and the two fixed-term statements at `S := Bare`, named
   `bare_cone_within` and `bare_cone_within_uniform`, with section 4.3's terms. Its `#binders` lines on
   `CIRISHolon.ConeQuant.cone_within` and `cone_within_uniform`, already in the file, now find the built constants.
   The known positive (`finite_uniform`), the known negative (`cone_sum_iff`) and the plant are unchanged.
5. `local_route.sh` (G0): when `lean/CIRISHolon/ConeQuant.lean` exists and `ConeQuant.olean` is built, it compiles
   `CIRISHolon/SpeciesPlug.lean` with `lake env lean -o .lake/build/lib/CIRISHolon/SpeciesPlug.olean` BEFORE the root
   file (which now imports it), instead of the later check without `-o`; and after `SpeciesStatementsGen1.lean` it runs
   `SpeciesStatementsPlug.lean`. Every other step and the order of section 8 are unchanged. ConeQuant itself and every
   other module the root imports are built beforehand with `lake build CIRISHolon` (logged), as they come from main.
6. Not made in this pass, and named as owed: the planned later edit of section 3.1 (remove `SpeciesCopies.lean` and
   its root import line in a commit of their own, restate L11 to L13 in `SpeciesPlug.lean` on ConeQuant's constants,
   run G4 again against ConeQuant's names). No rule reads it: LEAN is read at the generation-0 commit, where the copies
   are the graded statements, and PLUG's quantity is the binder check and the four fixed terms.
7. G7 and the PLUG pair: the second instrument was briefed with ConeQuant absent, so its PLUG part is NOT-DECIDED, in
   step with the rule as it stood then. A blind second account of the four fixed terms is owed to a separate agent;
   until then G7's comparison on PLUG reports the second's NOT-DECIDED beside the first's grade, as section 8 has a
   disagreement "reported, not resolved".

Nothing else in the stake changes: no rule, answer, bar, plant or rule order.

## Audit form

witness: `CIRISHolon.ConeQuant.cone_within` (item 1 and 4: the constant the fixed term `species_cone_within` applies and G5 inspects)
witness: `CIRISHolon.ConeQuant.cone_within_uniform` (item 1 and 4: the constant `species_cone_within_uniform` applies and G5 inspects)
witness: none (items 2, 3, 5: statement files, a count and a build route; instruments, no theorem)
witness: none (item 6, a planned edit named as owed; item 7, a second account owed; no theorem)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-STALE-INSTRUMENT, M-SCREEN-SCOPE-UNSTATED.
- M-PLANT-OBS: G5's plant is kept because it is a copy of the built constant's real signature (checked by `diff`,
  above), so it is still made for this instrument; G4's plant is unchanged and is read by the same command.
- M-PLANT-SECTOR: see the plants line below.
- M-HOMOG: judged not to apply, as the stake (section 12) judges it: "local" names the local route of section 8.
- M-STALE-INSTRUMENT: the instruments are brought to the branch as it now stands (ConeQuant merged at 3904cb58);
  the toolchain is pinned by `lean/lean-toolchain` and each run records the Mathlib revision loaded.
- M-SCREEN-SCOPE-UNSTATED: the second instrument's PLUG part is NOT-DECIDED because of what it was given; that is said
  in item 7, not read as agreement or disagreement.

plants: unchanged. G4's plant (L8 with `[Nonempty P]`) is nonzero in the binder list; G4 fails if it is not reported
as a difference, or if fewer than 20 lines elaborate at the PLUG commit (item 3). G5's plant (`cone_within`'s signature
with `[Nonempty S]`) is nonzero in the binder list, 1 instance binder mentioning `S`; G5 fails (BLOCKS PLUG) if the
binder check does not list it, does not list `finite_uniform`'s `[Fintype S]`, or lists any binder for `cone_sum_iff`.
