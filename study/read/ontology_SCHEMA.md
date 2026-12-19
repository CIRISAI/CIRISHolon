# CIRISOntology findings: the schema

Four CSV files, UTF-8, written with the Python csv module. Every row cites a line opened at
CIRISOntology commit `16273e2` as `path:line@16273e2`. Paths are relative to the repository
root. Lean sources sit under `CIRISOntology/`; root documents (`OBJECT.md`, `epistemology.md`
and the rest) sit at the root.

| file | rows | what a row is |
|---|---|---|
| `ontology.csv` | 239 | one question the repository answered, or left open |
| `ontology_links.csv` | 55 | one directed relation between two findings |
| `ontology_stance.csv` | 62 | one claim in the repository's own ledger, `CIRISOntology/Stance.lean` |
| `ontology_defects.csv` | 12 | one instrument defect from `DEFECTS_REGISTRY.md` and the findings it touched |

A script checks that ids are unique, that every source path exists at the commit, that every
line number falls inside its file, and that every link and every `ONT-` reference in free text
names a real id. The last run found 0 problems.

## ontology.csv

| column | allowed values | meaning |
|---|---|---|
| `id` | `ONT-001` to `ONT-239` | Stable id. Assigned in reading order, not ranked. |
| `question` | free text | The question the finding answers, in plain words. |
| `answer` | free text | The answer, with its numbers. No rounding up. |
| `finding_type` | `theorem`, `result`, `correction`, `lesson`, `definition`, `wager`, `conclusion`, `convergence`, `open_question`, `dead_claim` | What kind of thing the row is. `result` is an empirical or numerical outcome. `lesson` is a rule of method learned from a failure. `convergence` is a match with earlier published work. `dead_claim` is a ledger claim the repository killed and kept. |
| `native_status` | `proved`, `measured`, `wager`, `openQuestion`, `dead`, `n/a` | The status the repository's own ledger gives, parsed from the claim block that holds the cited line. `n/a` when the source is not the ledger. |
| `stance_key` | ledger key or `n/a` | The ledger claim's key, for example `pump-law`. |
| `warrant` | `proved`, `measured`, `argued`, `wager`, `open` | The strongest warrant the cited record supports for this row. `proved` means machine-checked in Lean, and about the model only unless `conditions` says otherwise. `argued` means reasoned in prose with no machine check and no run. |
| `outcome` | `met`, `missed`, `mixed`, `null`, `void`, `none` | What happened to a staked or tested prediction. `null` means no effect where one was looked for. `void` means the instrument failed its own gate, so no verdict either way. `none` means nothing was predicted, as for a theorem or a definition. |
| `staked_before` | `yes`, `partial`, `no`, `unknown`, `not_applicable` | Whether the prediction was committed before the result. See the rule below. |
| `staked_evidence` | free text | Commit hashes and times, or the record's own statement. |
| `standing` | `stands`, `corrected`, `superseded`, `dead` | The finding's state today, after every later document that corrects it. A correction row stands even when what it corrects does not. |
| `standing_note` | free text | Which later line corrects or supersedes it. |
| `conditions` | free text | Scope: model or world, regime, sample, what the proof assumes, what was not done. |
| `evidence_venue` | `stance_ledger`, `lean_core`, `campaign_record`, `engine_record`, `object_doc`, `method_doc`, `values_doc`, `handoff`, `readme`, `proposal` | Which part of the repository holds the source line. Set mechanically from the path. |
| `substrate_auto` | `formal_model`, `simulation`, `quantum_hardware`, `classical_hardware`, `public_data`, `model_panel`, `designed_substrate`, `production_traces`, `unspecified` | What the evidence was taken on. Set by a keyword rule over `conditions` and `answer`, and `formal_model` for theorems. It is a filter, not a reading: 105 rows fall to `unspecified`. |
| `study_part` | `possibilities`, `rules`, `upward`, `method`, `values` | Which part of the CIRISHolon study (`STUDY.md`) the row serves: the language of what can happen, the rules of change, carrying limits up a scale, method, or values. |
| `holon_bearing` | GANTT task ids, scorecard rows, or `none` | Where the row bears on Holon's plan. Judged by the reader, not stated by CIRISOntology. |
| `led_to_note` | free text or `unknown` | What the finding led to, with its own pointer where one was read. |
| `source` | `path:line@16273e2` | The line the row was read from. |

**The staking rule.** `yes` needs evidence that the stake existed first: a prereg commit at
least about ten minutes before the result commit, a hash named in the record, or the record's
explicit statement that the rule was frozen first. Gaps of seconds to a few minutes are
`unknown`, with the gap recorded. Files imported later in one commit are `unknown`. `partial`
is used once, where the stake covered one arm and not the rest.

## ontology_links.csv

`link_id`, `from_id`, `to_id`, `relation`, `source`, `note`.

Relations: `led_to`, `followed_by` (the next campaign in a named series), `corrected_by`,
`supersedes`, `scoped_by` (a later line narrows the claim without killing it), `tested_by`,
`replicated_by`, `credited_in`. Links come from two places. 36 are parsed from `ONT-` ids in
`led_to_note`. 19 are entered by hand, each with the line that shows the relation.

## ontology_stance.csv

`claim_key`, `native_status`, `witness_count`, `witnesses`, `finding_ids`, `source`.

One row for each claim block in `Stance.lean`, parsed mechanically: 24 wager, 18 proved,
14 measured, 5 dead and 1 openQuestion. Witnesses are the Lean names the claim lists. Nine
claims have no finding row of their own. Most of those are covered by a row that cites the Lean
file directly.

## ontology_defects.csv

`defect_id`, `defect`, `poisons`, `standing_mitigation`, `cost_so_far`, `finding_ids`, `source`.

Copied cell by cell from the registry table. `finding_ids` links each defect to the finding
whose cost cell names it, and to the registry lesson ONT-071.

## Why these columns

- **Native status and warrant are kept apart.** The repository has its own five-value status
  with an audit behind it. A study must not overwrite it. It also needs a warrant for rows that
  never entered the ledger. Keeping both shows where they differ.
- **Outcome is kept apart from standing.** A missed stake can stand as a valid miss. A met stake
  can later be corrected. Merging the two would lose the repository's main discipline: report
  the kill as loudly as the survival.
- **`void` is its own outcome.** The repository separates "the instrument could not decide"
  from "the claim was killed". Eleven panels and engine runs closed VOID. Counting them as nulls
  would turn instrument failure into evidence of absence.
- **Corrections are rows as well as states.** A correction is itself a finding, with its own
  cause: a binarisation artifact, a units mismatch, a wrong architecture. A study of how rules
  can be trusted needs those causes, not only the fact that a correction happened.
- **Defects are a separate table.** The registry is a set of instrument faults, each with the
  class of measurement it poisons. That is a relation between instruments and claims, and it
  does not fit in a finding row.

## What the repository forced

- `dead` as a native standing. The ledger keeps killed claims, each with what killed it. The
  13-column design had no place for that.
- `argued` as a warrant below `measured`. Some corrections and errata are settled by
  inspection, with no run and no proof.
- `not_applicable` as a staking value. A theorem predicts nothing, so "not staked" would be
  misleading.
- `partial` as a staking value, and `scoped_by` as a relation. Some stakes and some corrections
  cover only part of a claim.
- Model-only scope in `conditions`. Many proofs hold only about a model: the eleven kinds,
  the Ising and lattice families, a six-state coupling. The `proved` label alone would overstate
  them.

## What would not fit

- **The ledger's prose fields**: `confidence`, `promote` (the path to a stronger status) and
  `kill` (what would end the claim). Rows cite the confidence line. The kill and promotion
  texts are not carried as columns.
- **Native verdict words**: COHERENT-HOLONOMY, APPROXIMATION-UNCONTROLLED,
  DENSITY-SCALING NOT SUPPORTED (as opposed to REFUTED), INTERMEDIATE. These have exact frozen
  meanings in each prereg. They sit in `answer`. A shared vocabulary would flatten them.
- **Amendment chains.** One prereg can carry two amendments and an erratum, each committed at
  its own time. One `staked_evidence` cell cannot hold that timeline.
- **Cost.** QPU seconds, panel dollars, the number of judgments. The record states these, and
  they bear on whether a stake was posable.
- **More than one source.** A finding often rests on a result file, a ledger line and a Lean
  theorem together. Only one source is cited, and the others sit in prose.
- **Readings that must not be merged.** OBJECT.md keeps three holonomies apart. A flat
  `finding_type` cannot carry that constraint.
- **Questions closed as unanswered.** T5 is "UNANSWERED, not answered no". The row uses
  `open_question` with `outcome = void`. It is a close fit, not an exact one.

## What a shared CIRIS findings schema needs in order to keep this

1. A native status column and a cross-repository warrant column, side by side, with the
   repository's own vocabulary preserved.
2. `void` kept distinct from `null` and from `missed`.
3. A `dead` or `withdrawn` standing that keeps the row, plus a link to what killed it.
4. Scope as structured fields: model or world, and substrate. Free text and keyword rules are
   not enough for a proof that holds only about a model.
5. A staking record with commit, time and kind of evidence for each stake, amendment and
   erratum.
6. A defects table linked to the findings it touched, so an instrument fault travels with every
   claim it poisoned.
7. Many-to-many sources, and a relation vocabulary that includes `scoped_by` and `credited_in`
   as well as `corrected_by`.

## The schema in five lines

1. One finding is one question, answered with its numbers and cited to one opened line.
2. The repository's own status (proved, measured, wager, open, dead) is kept beside a common
   warrant. Neither is rounded up.
3. Outcome (met, missed, mixed, null, void) is kept apart from standing (stands, corrected,
   superseded, dead).
4. Staking needs commit evidence. Otherwise it is `unknown`. A theorem is `not_applicable`.
5. Links, ledger claims and instrument defects are separate tables keyed to the same ids.
