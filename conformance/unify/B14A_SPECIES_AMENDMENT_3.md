# B14a SPECIES, amendment 3: "the three standard axioms" means no axiom beyond the three standard ones

Written 2026-12-19 (shell clock 02:40 -0600) by the run of the frozen stake `B14A_SPECIES_STAKE.md` (frozen at
19c80c22, unchanged since; amendment 1 at 06cc3421, amendment 2 at 34be13cb). Committed alone, before gate G7 is run
and before any rule is read. No person has reviewed it. The stake's text is not changed; this file says how its
axiom condition is read.

**What was seen.** The second instrument (`b14a_runs/second_blind/SpeciesIndep.lean`, commit d6e3f03e, written blind
by a separate agent) builds, and its own `#print axioms` lines, in the return that agent wrote, say that its proofs of
L2 (`Species.forall_iff`) and E5 (`gen1_reader`) "do not depend on any axioms", and that every other statement and
the G0 plant's refutation depend on `propext`, `Classical.choice`, `Quot.sound`. The stake's axiom condition is worded
three ways: section 8, G7, "its file builds with the 3 standard axioms"; section 4.1, grade AS-STATED, "its axioms are
exactly `propext`, `Classical.choice`, `Quot.sound`"; section 7's bar, "axioms | the three standard | EXACT", derived
from CLAUDE.md and `lean/Audit/AxiomAudit.lean`. Read literally as "exactly these three", G7 would be red on L2 and E5
only because those proofs use fewer axioms, and an AS-STATED statement whose proof needs no axiom at all would fall to
NOT-DECIDED (adding an instance hypothesis does not add an axiom). The instrument the bar cites does not read it so:
`AxiomAudit.lean`'s `assert_standard_axioms` (:43-48) refuses a declaration only for an axiom outside the three, and
passes one that uses a subset. The literal word and the cited instrument disagree; that is a fault in the gate's
wording, not a finding about the statements. Also seen, said here: the source text of the first instrument's L2
(`lean/CIRISHolon/Species.lean:43-47`, a `constructor`, `intro`, `rintro`, `cases` proof) was looked at while writing
this; its axiom list was not printed, and no LEAN grade was read.

**The amendment.**

1. Wherever the stake says the axioms are "the three standard ones" (section 8, G7: "builds with the 3 standard
   axioms"; section 4.1, AS-STATED: "its axioms are exactly `propext`, `Classical.choice`, `Quot.sound`"; section 7's
   bar "the three standard, EXACT"), it is read as: **no axiom beyond the three standard ones** (`propext`,
   `Classical.choice`, `Quot.sound`), and no `sorryAx`. A proof that uses a subset of the three, the empty set
   included, meets the condition. This is how `AxiomAudit.lean`, the instrument section 7 derives the bar from,
   already reads it on the local route and on CI.
2. G1's plant and its failing outcome are unchanged: an axiom outside the three (`planted`) must be refused by name.
   G7's other condition is unchanged: the second instrument must refute the G0 plant's statement with a checked
   counterexample.
3. The results file reports, beside each statement graded AS-STATED, its printed axiom list as found (three, or fewer,
   named), so a reader can compare the grade with the literal word of section 4.1.

Nothing else in the stake changes. This amendment bears on the wording of rule LEAN's grade AS-STATED and of EXTEND's
"build as stated" (which inherits G0's build outcome): for a statement whose proof uses fewer than three axioms, the
grade under this reading is AS-STATED where the literal word would give NOT-DECIDED. That is said here so the
research lead can rule on it; the result keeps the literal reading's grade beside this one for any statement where
the two differ.

## Audit form

witness: none (item 1, the axiom condition: a reading of `#print axioms` and of `AxiomAudit.lean`'s `assert_standard_axioms`; no new theorem)
witness: none (item 2, G1's and G7's plants unchanged; no theorem)
witness: none (item 3, a reporting rule for the results file; no theorem)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL.
- M-PLANT-OBS: no plant is changed; G1's plant stays in the audit's own self-test, made for that instrument.
- M-PLANT-SECTOR: see the plants line below.
- M-BAR-FROM-THE-READ: written after the second instrument's axiom lists were seen (above). The bar's value is not
  moved: it was derived from `AxiomAudit.lean`, and this amendment states the reading that instrument already makes.
  No first-instrument grade was read before it.
- M-CONTROL-CANNOT-FAIL: the axiom condition still fails, with a number, on one axiom outside the three (G1's plant,
  1 non-standard axiom, must be refused by name), and on any `sorryAx`.

plants: unchanged. G1's plant (`axiom planted : False`, `species_card_planted`) is nonzero in the axiom list, one axiom
outside the three; the gate fails (BLOCKS LEAN) if AxiomAudit.lean does not exit 0 on its `#guard_msgs` refusing
`planted` by name. G7's plant (the G0 plant's statement, L6 cut to the first member's equation) is nonzero in the
transverse conjunct; G7 fails if the second instrument does not refute it with a checked counterexample.

## Audit form, added (no content changed)

misfits, added: M-HOMOG, judged not to apply, as the stake (section 12) judges it: the word "local" above names the
local route of section 8 (this Mac's build route), not a grid or a field.
