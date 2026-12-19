# F3a (G6) CONTACT-TURN: amendment 1 (a gate fault in G2's generator), committed alone before the rerun

Written 2026-12-19 by the forward study of F3a, during steps 5 and 6 of the frozen stake
`conformance/unify/F3A_G6_STAKE.md` (frozen at 4036538e). No person has reviewed it. It changes no rule, no answer, no
bar, no staked statement and no plant. It fixes one fault in an instrument the stake marked "to be written".

## What was seen

G2 and G3, run 1, at 22fdd9a4 (`node conformance/unify/f3a_runs/audit_local.mjs`, log
`conformance/unify/f3a_runs/logs/G2_G3_run1_red.log`): the generated `f3a_runs/ContactTurnAudit.lean` exited 1 with 63
errors, all after the body of `ContactTurn.lean`: `unknown identifier 'liftCoreM'`, `'getEnv'`, `'logInfo'` in the
three copied `elab` commands, then `elaboration function for 'commandAssert_standard_axioms_' has not been
implemented` on each of the 53 pins. The body itself elaborated with no error and no `sorry` warning. G3's seven
`f3a_dep_walk` lines each printed "reaches neither FrameInjMod32 nor kick_turn_iff_of_inj" (43 to 68 declarations
walked), but the script reads G3 red when the file's exit is nonzero, so G3 was red too. No pin was evaluated, so no
answer about any axiom was seen.

## The fault

The stake (section 8, G2) says the audit file carries "the three `elab` commands copied verbatim from
AxiomAudit.lean:34 to 60". At fd430a56 those three commands sit on lines 34 to 74, and they need
`open Lean Elab Command`, which is line 29. `audit_local.mjs` copied lines 31 to 74, which leaves that `open` line out,
so the commands could not elaborate. It is a fault in the generator, not in the stake and not in the proofs.

## The amendment

`audit_local.mjs` copies lines 29 to 74 of AxiomAudit.lean at fd430a56: the `open Lean Elab Command` line and the
three `elab` commands, verbatim, with nothing else changed. The 53 pins, the G2 plant, G3's walk and its plant are
unchanged. G2 and G3 are then rerun in full (run 1 again), and the red log stays committed beside the new one.
