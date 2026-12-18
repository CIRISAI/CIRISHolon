# Holon misfits as tables

Source: `conformance/gravity/MISFITS.md` at commit `323e325d` (the last commit to touch it). The armed column reads `Audit/prereg_audit.py` in the same tree. The tables are made by hand-extraction plus a script. A second script checks them (see the end).

Counts: 89 misfits, 153 occurrences, 28 links.

## holon_misfits.csv, one row per misfit

| column | in plain words |
|---|---|
| id | the register's M- name |
| pattern | the general way of going wrong, in one or two sentences |
| how_to_spot | the check the register states for noticing it (often after DETECT), or `not stated` |
| what_to_do | the fix or rule the register states (DETECT, DISCHARGE or the rule in the row), or `not stated` |
| armed | `yes` if the audit's CONTACT table maps a keyword to it; `partly` if only a structural text check reaches it; `no` otherwise |
| armed_reason | the keywords or the check, from the audit code. Added because the reason does not fit in one word and `armed` stays filterable |
| born_in | the row's third cell, cleaned of markup. Where the cell is missing or holds something else, the row text is used and the cell says so |
| category | one of twelve made-up groups: observable-blind, plant-and-control, bar-and-threshold, model-construction, inference-and-claim, record-and-provenance, regime-and-conditions, stake-integrity, search-and-reading, comparison-and-baseline, reader-and-joint, process-and-view |
| occurrence_count | rows in holon_occurrences.csv, or `unknown` when the register gives a number it does not list |
| closest_step | the step of CIRISStudy's PROCESS.md that the misfit attacks, a judgement call |
| source | path:line@commit of the misfit's row |

## holon_occurrences.csv, one row per time it happened

| column | in plain words |
|---|---|
| id | OCC-001 on |
| misfit | the M- name |
| where | the campaign, file or review |
| what_happened | the event, with its numbers |
| what_it_spoiled | the result it hit, or `unknown` |
| found_by | reviewer, plant, author, audit, or `unknown` |
| outcome | fixed, corrected, withdrawn, or `unknown` |
| source | path:line@commit. Occurrences added in the appended block point to lines 104 to 106 |

The founding case in each row's born-in cell counts as an occurrence. "Measured since" and "Settled since" notes count as `corrected`. A VOID run counts as `withdrawn`. "Retired" searches, "reported, not adopted" findings and drafts sent back stay `unknown`, with the words kept in what_happened.

## holon_misfit_links.csv

from, relation, to, source. Relations used, all from the register's words: kin_to, converse_of, general_form_of, sibling_of, narrower_than, distinct_from, one_level_down_of, occurrence_of, carries_the_check_for, shares_occurrence_with (one event named under both ids), shares_shape_with, co_occurred_with (found in the same review or run), occurred_through (one misfit caused the other's instance). One link (M-EXTRAPOLATED-HOLE to M-VACUOUS-SUCCESS) rests on the phrase "the vacuous-success shape", not the id.

## What would not fit

- Long narrative rows. M-STALE-INSTRUMENT, M-IDLE-CALIBRATED-TIMEOUT and M-PLACEMENT-LOTTERY hold case law, rejected mechanisms, rulings and remedies that were corrected and measured. Only the events and the final remedy are kept. Dead mechanisms, the "nine mutual retractions" note and the rejected blanket gate (167 of 594 unresolved) have no column.
- Remedy history. A remedy can be shipped, found wrong and replaced (M-PLACEMENT-LOTTERY). The tables keep only the current remedy.
- Rulings and owners. Who owns an id, and rulings on it (for example "the regime is ACCEPTED, not reverted"), have no column.
- Proposed but unadded keywords (register line 107).
- The register's names that are not misfits (21 branch and gate labels, lines 113 to 123) are left out.
- An occurrence that hits two misfits (the BARYO-0 eigenstate plant, the water-cube melting point) is entered once under each and joined by a link.

## Misfits with no stated way to spot them (53)

M-GAUGE-LAUNDER, M-PARITY-PROTECT, M-LOOP-BLIND, M-BAR-FROM-THE-READ, M-JOINT-PASS-REGION, M-PLANT-SECTOR, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-COND-PROBE, M-ONE-MODEL-DELTA, M-KINEMATIC-NONLOCAL, M-ELECTRIC-BASIS, M-NULL-MISSTAKE, M-PROBE-EIGENSTATE, M-RING-MIXING, M-GAUGE-UNIFORM-MOMENTUM, M-FIXED-POINT-TRAJECTORY, M-FINAL-VIEW-COLLISIONS, M-NONBIJECTIVE-STEP, M-TAG-AS-PROPERTY, M-BASE-RATE-OMITTED, M-PRESENTATION-VERDICT, M-POPULATION-CHOICE, M-CONJUNCTION-MONOTONE, M-EXIT-DISCRIMINATOR, M-MAX-OVER-SUCCESSES, M-BUDGET-LAUNDER, M-FOREIGN-DOMAIN-CORROBORATION, M-IMPORT-EXECUTES, M-VACUOUS-SUCCESS, M-CACHE-KIND, M-DEVICE-CLASS, M-IDLE-CALIBRATED-TIMEOUT, M-PROBE-THE-RESOURCE, M-PROVENANCE-OVERREACH, M-TRUNCATION-AS-ERRORBAR, M-FLOOR-UNSTAKED, M-FORMAT-FLOOR, M-EMPTY-SECTOR, M-EXTRAPOLATED-HOLE, M-FIRST-VIOLATION-ONLY, M-INEQUALITY-READ-AS-EQUALITY, M-BOUND-HYPOTHESIS-UNMET, M-RIGID-REFERENCE-PLACEMENT, M-VALIDATED-NOT-WIRED, M-BAND-FROM-A-SUPPRESSED-SCATTER, M-BAR-AGAINST-A-WORKING-THERMOSTAT, M-SPINE-UNREAD, M-REGIME, M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED.

Most of these state a fix, so the fix doubles as a check only when it is run. Four state neither a check nor a fix: M-GAUGE-LAUNDER, M-PARITY-PROTECT, M-BAND-FROM-A-SUPPRESSED-SCATTER (spot), and M-REFEREE-FIT-FORM (fix).

## Not armed (53 no, 4 partly, 32 yes)

Partly, by a text check only and only for freezes dated after 2026-11-29: M-CONTROL-CANNOT-FAIL, M-BASELINE-STARVED, M-BOUND-HYPOTHESIS-UNMET, M-VERDICT-DROPS-A-STAKE (this one reads a results file).

Not armed: every other id with `no` in the table. That includes the steps PROCESS.md names: M-BAR-FROM-THE-READ, M-REVIEW-AFTER-THE-MERGE, M-INSTRUMENT-NOT-THE-STATEMENT, M-REGIME, M-NORMALISATION-OPEN and M-STALE-STANDING-VIEW. M-STALE-STANDING-VIEW is unarmed by design. The seven frame-review ids have keywords proposed and not added. The three of 2026-12-16 have none.

## What keeps happening

M-IDLE-CALIBRATED-TIMEOUT (10 occurrences, a reference from one regime read in another), M-PLANT-OBS (9 listed), M-STALE-INSTRUMENT (7), M-PLACEMENT-LOTTERY (7), M-SORTS-NOT-SEPARATES (6), M-STALE-STANDING-VIEW and M-CONTROL-CANNOT-FAIL (4 each). Audits found 32 occurrences across 23 ids. Most came from the ACD, BARYO-0 and water-cube audits of 2026-11-29. M-REGIME, registered 2026-12-11 as the programme's recurring fault, has no occurrence described in its own row. Its events sit under M-IDLE-CALIBRATED-TIMEOUT.

## Where the register contradicts itself

- M-PLANT-OBS says "five ... and THREE MORE, eight in all" but lists nine, and labels two of them (viii).
- M-STALE-INSTRUMENT says "Five committed files": "two fixed by their owner ..., four re-pathed". That makes six. Two different passages are both headed "THIRD VARIANT".
- The appended block calls the regime occurrence "(g), the seventh". The row already holds (a) to (f) plus an unlettered water-cube occurrence, so it is the eighth.
- M-NORMALISATION-OPEN says "the status is OPEN" and then "Settled since". M-STALE-STANDING-VIEW's appended (a) and (b) restart lettering beside two unlettered founding cases.
- Line 3 says the registry is "grep-armed, not advisory". The audit arms 32 of 89 by keyword. The audit's own id regex also picks up the 21 bold non-misfit names, so its "N of M unarmed" note counts 110 ids, not 89.
- Line 107 says "the seven new ids" and proposes keywords for six.
- Table form: rows for M-INEQUALITY-READ-AS-EQUALITY, M-RIGID-REFERENCE-PLACEMENT and M-VALIDATED-NOT-WIRED have no born-in cell. M-BOUND-HYPOTHESIS-UNMET's born-in cell holds a later occurrence. M-SECTOR-VALUE-AS-WHOLE's unescaped pipes split its cells. A blank line 71 ends the table, so rows 72 to 98 do not render as table rows.

## What a shared CIRIS findings schema needs so misfits survive

1. A misfit is a pattern record kept apart from its occurrences, joined by id. Occurrences carry their own source line and date, and can be appended without editing the pattern. The register had to append a block because rows are cited by line number.
2. Separate fields for the tell (how to spot), the remedy (what to do) and the enforcement (armed, by what check, from what date). Each can say `not stated`. Enforcement needs a registration date that annotations cannot move.
3. A remedy history: each remedy with its date, whether it was measured, and what replaced it. A rejected mechanism or gate is kept as data, not deleted.
4. Typed links between misfits (kin, converse, general form, one level down, shared occurrence), and links from an occurrence to the result it spoiled and to the record that corrected it.
5. A finder and an outcome vocabulary wider than fixed, corrected and withdrawn. It needs VOID, retired, reported-not-adopted, owed and sent-back. It also needs a name space that keeps branch labels out of the misfit ids.

## The check

`/tmp/claude-1000/-home-emoore-CIRISHolon/4afa6569-9a6a-4f88-8de0-771da48b1613/scratchpad/misfits/check.py` printed:

```
misfits: 89 register rows: 89 unique: True equal to register: True
occurrences: 153 unique ids: True links: 28
errors: 0
```

It checks that every source line exists at the cited commit and holds the misfit's name. For links it checks both ends. It also checks that every count matches its rows and that no home path or personal name appears.
