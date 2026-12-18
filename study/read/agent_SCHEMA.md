# agent.csv: schema for the CIRISAgent findings

Source: CIRISAgent at commit `2b909727a` (origin/main; the tag `v3.0.11-stable` is the same commit).
Three files, UTF-8 CSV with quoting, header row first:

- `agent.csv`: one row per finding (129 rows).
- `agent_links.csv`: typed links between findings (45 rows).
- `agent_releases.csv`: which release carried which finding or fix (27 rows).

`agent.tsv` is the first version, made under the earlier fixed 13 columns. It is left in place. Rows AGT-001 to
AGT-103 in `agent.csv` are the same findings with the same ids, more columns, and one corrected answer (AGT-094).

## Why the design looks like this

CIRISAgent is a working AI agent. Its findings are mostly about **who reads what**. One model drafts an action,
other models judge it, and a person can be asked to decide. Most of the failures on record are not wrong judgments
by a judge that saw everything. They are right judgments by a judge that was shown the wrong things. So the main
table needs to say which reader a finding is about and what kind of evidence stands behind it, not only what was
found. The repository also has many design rules that shaped later work and were never tested. They are kept, and
the `untested` column marks them.

## agent.csv columns

| column | what it holds | allowed values |
|---|---|---|
| `id` | stable id | `AGT-001` onward |
| `topic` | the area the finding is about | `battery_results`, `battery_design`, `guidance_authoring`, `clinical_doctrine`, `context_flow`, `context_policy`, `identity_authority`, `judge_design`, `judge_measurement`, `formal_model`, `deferral`, `halting`, `authorization_controls`, `traces`, `evidence_and_claims`, `research_method`, `mission` |
| `question` | the question it answers, in plain words | free text |
| `answer` | what was found | free text |
| `figures` | the numbers, copied as the source gives them, so they can be checked without the prose | free text, may be empty |
| `kind` | what sort of finding it is | `fact` (an observation), `proof` (a model check), `conclusion` (a reasoned position), `lesson` (what a failure taught), `definition` (a term or vocabulary that did real work), `design_untested` (a rule built into the agent with no measurement found), `open_question` (asked and not answered) |
| `strength` | how strongly it is held, never rounded up | `proved`, `measured`, `open`, `wager`, as in CIRISOntology `epistemology.md` section 1 |
| `strength_scope` | what the strength is about | free text, for example "TLA+ model of the pipeline only", "one model, v2.22.1", "two cases" |
| `evidence_type` | how the finding was obtained | `battery_run`, `ab_test`, `planned_ab_test`, `replay`, `episode_review`, `prompt_census`, `span_diff`, `marker_probe`, `model_check`, `test_suite`, `validator`, `code_reading`, `document_reading`, `case_comparison`, `back_translation_review`, `single_case`, `cost_accounting`, `benchmark_run`, `release_gate`, `script_baseline`, `production_monitoring`, `external_audit`, `external_review`, `argument`, `design`, `owner_ruling` |
| `decided_by` | what settles it | `runs`, `code`, `model`, `owner_ruling`, `none` |
| `untested` | whether anything tests it | `no`, `yes`, `yes: <note>`, `partly: <note>`, `no: <note>`, `n/a: ruling` |
| `outcome` | the result against a stated prediction | `met`, `missed`, `null`, `mixed`, `none` (nothing was predicted) |
| `conditions` | where it holds and what it assumes: model, version, run ids, N | free text |
| `reader` | whose view the finding concerns | `drafter`, `evaluator`, `judge`, `ablated_judge`, `battery_judge`, `wise_authority`, `owner`, `operator`, `person`, `auditor`, `researcher`, `none` |
| `sealed` | was a prediction committed before the run | `yes`, `no`, `unknown`, each with its evidence after a colon where there is any |
| `standing` | is it still the record | `stands`, `corrected`, `superseded`, `withdrawn`, each followed by what replaced it and where |
| `source` | the line it rests on | `path:line@2b909727a` |
| `part` | the study part it serves | `possibilities`, `rules`, `upward`, `method`, `values` |
| `gantt` | CIRISHolon GANTT task or scorecard row it bears on | a task id such as `F8`, or `none` |
| `led_to` | what it changed next, with a source | free text with `path:line@commit`, or `unknown` |

Why some of these exist:

- **`reader`** is the column this repository forced. The agent's own record shows that the same draft passes or
  fails depending on what the judge was shown: a judge without the rule calls a compliant reply invented policy
  (AGT-027), a judge without the request calls a correct reply hallucinated (AGT-049), a judge shown a quoted
  example copies it (AGT-003). A finding without its reader can't be reused.
- **`evidence_type` and `decided_by`** are separate from `strength`. A finding can be `measured` by a census of
  42,998 prompts, by one episode, or by span matching after the fact; those are not equally strong, and the four
  strengths alone hide it. `decided_by` separates what runs settled from what the owner ruled. Rulings are
  common here and are not evidence.
- **`strength_scope`** exists because `proved` in this repository always means proved about a TLA+ model, with
  stated assumptions such as "a judge given the evidence judges correctly". The column carries that every time.
- **`figures`** lets a reviewer check numbers against the source without parsing prose.
- **`kind = definition`** keeps vocabularies that did real work: the closed set of context kinds and trust levels,
  the stub fields, the three judge outcomes, the run kinds, the claim statuses, the fix-entry schema. They are not
  results, but later work was built on them.
- **`kind = design_untested`** and the `untested` column keep design rules that shaped later work and have no
  measurement in this repository (the hindsight reviewer, the second look after a veto, the second-model bounce).

## agent_links.csv

| column | values |
|---|---|
| `id` | `LNK-001` onward |
| `from_id`, `to_id` | ids in `agent.csv` |
| `relation` | `corrected_by`, `superseded_by`, `replaced_by`, `same_mechanism_as`, `same_failure_class_as`, `same_finding_as`, `same_lesson_as`, `explains`, `led_to`, `exposed` (a fix that showed another gap), `modelled_by` (a defect that is a switch in a formal model), `implements`, `consistent_with`, `contradicts`, `qualifies`, `bounds`, `control_for`, `would_test`, `blocked_by`, `extends`, `versions`, `not_swept_see`, `null_result_before`, `stale_against`, `related_to` |
| `note` | one line |
| `source` | the line that states the link |

Links carry what one row can't: a fix in one judge that exposed a gap in another (AGT-056 to AGT-057), a defect
that became a switch in a model (AGT-057 to AGT-062), the same failure class 15 months apart (AGT-030 and
AGT-029), and a document that has gone stale against a later change (AGT-101).

## agent_releases.csv

| column | values |
|---|---|
| `id` | `REL-001` onward |
| `release`, `date` | as the CHANGELOG gives them; 3.0.0 is marked unreleased there |
| `finding_id` | an id in `agent.csv` |
| `what_the_release_carried` | one line |
| `source` | the CHANGELOG or release-notes line |

The agent's findings mostly arrive as release notes. The release is when a fix reached the running system.

## What did not fit any column

- **Mechanism.** The guidance fixes classify each failure by mechanism (seven classes, AGT-018). Here that is a
  row, not a column. A shared schema would want `mechanism` as a column for every failure.
- **Arms and contrasts.** A/B results (AGT-006, AGT-055) have arms, N per arm, a judge prompt hash and regression
  cells. Here they are squeezed into `figures` and `conditions`.
- **The prompt the reader actually got.** The agent records it per call as a content-free signed manifest
  (segment kind, provenance, trust after taint, span, hash, locale). No finding row can carry that. A shared
  schema should link a finding to the manifest digests of the calls it rests on.
- **Owner rulings with dates.** Rulings decide many rows. The ruling's date and wording should be their own record,
  linked from the finding, not a value of `decided_by`.
- **Costs.** Some findings come with a cost in money or model calls (AGT-048, AGT-060). There is no column for it.
- **Locale.** Battery findings differ by language for reasons tied to the language (AGT-007). A `locale` column
  would be needed if these rows were reused per language.

## What a shared CIRIS findings schema needs so this is not lost

1. A **reader** field: which stage, person or tool read the evidence, and what it was shown or not shown.
2. **Evidence type** apart from **strength**, and **scope** on every `proved`.
3. **Decided by**: run, code, model or ruling, with rulings as their own dated records.
4. **Typed links** between findings: corrected by, superseded by, exposed, same failure class, modelled by.
5. Room for **definitions** and **untested design**, so the vocabulary and design choices that shaped later work
   are kept and clearly marked as not evidence.
6. A **release or version** link: when a fix reached the running system.
7. Optional **mechanism**, **arms** and **manifest digest** fields for failures, experiments and prompt contents.
