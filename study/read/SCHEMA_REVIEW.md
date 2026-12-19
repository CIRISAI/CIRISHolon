# Outside review: what should a findings schema be?

Written by GPT-6.3 Astra on 2026-12-16, from the tables in `study/read/` and a shortened set of CIRIS documents.
It is advice, kept word for word below. Nothing in it has been adopted.

Checked: every finding, link and misfit id it cites exists, and the quotes and names sampled are in the documents it was given.
One point is settled. Its section 6.2 asks how RATX-008 (0.2 and 0.8) fits RAT-021 (0.60 and 0.70). The first is the
rule the code applies as it runs. The second is what that rule comes to in terms of the starting values
(RATCHET `CCA_PAPER/CORRECTIONS_v3.md`, C-8).

---

# Recommendation: one findings view, over several small record forms

Build the findings schema. **Do not build a master findings table that becomes another source of truth.**

Make a finding the smallest statement whose grounds, scope or standing could change without changing another statement. Give it a stable name, say exactly what it is about, and link it to its grounds. Keep the comparison with a prediction, the history of corrections, and the reason the study uses it separate.

Then generate the familiar question-and-answer table from those records.

The strongest example of why is already in the package:

- `ONT-011`: a repair mints one bit in a mathematical model. **Proved.**
- `ONT-012`: the hardware repair minted 0.6180 nat, below its predicted band. **Measured. Missed.**
- Both belong to the same native stance claim, `mint`, whose `native_status` is `proved`.

Those three statements can all be right. A schema that gives the hardware result the stance claim's strength is wrong. A schema that treats the hardware miss as withdrawing the theorem is also wrong.

That is the test I would keep in mind throughout the design.

---

# 1. What the three designs have in common, and where they differ

The three main tables contain 540 rows: 239 from Ontology, 172 from RATCHET and 129 from Agent. Their designers converged on a substantial common structure, although the earlier fixed-column exercise means this is not wholly independent evidence of convergence.

## 1.1 The common structure

| Question | CIRISOntology | RATCHET | CIRISAgent |
|---|---|---|---|
| Which finding? | `id` | `id`, `key` | `id` |
| What was asked and answered? | `question`, `answer` | `question`, `answer` | `question`, `answer` |
| What sort of statement? | `finding_type` | `finding_type` | `kind` |
| How strongly is it held? | `warrant` | `strength` | `strength` |
| Under what conditions? | `conditions` | `conditions`, `substrate` | `conditions`, `strength_scope` |
| How did the prediction fare? | `outcome` | `outcome` | `outcome` |
| Was it committed first? | `staked_before`, `staked_evidence` | `sealed`, `sealed_evidence` | `sealed` |
| Is it still maintained? | `standing`, `standing_note` | `standing`, `standing_note` | `standing` |
| Where did it come from? | `source` | `source` | `source` |
| Why does Holon care? | `study_part`, `holon_bearing` | `part`, `gantt` | `part`, `gantt` |
| What followed? | `led_to_note` | `led_to` | `led_to` |
| How does it relate to other findings? | Separate typed links | Separate typed links | Separate typed links |

All three designs also discovered that one row per answer was insufficient. Each added tables for relations and for something peculiar to the repository's own record.

That is good evidence for a common statement form and common reference machinery. It is not good evidence for putting all their columns in one table.

## 1.2 What Ontology saw best: the grounds are not the source's label

I would take Ontology as the starting point for the **epistemic discipline**.

Its most important invention is not `warrant` alone. It is the separation of `warrant`, `native_status` and `stance_key`.

| Rows | What the separation preserves |
|---|---|
| `ONT-011`, `ONT-012` | `mint` is proved; the result of trying it on hardware is measured, and missed. |
| `ONT-013`, `ONT-014` | The mathematical valve and its realization on a device have different grounds. One of five hardware criteria fired. |
| `ONT-076`, `ONT-079` | `wild-share` remains `openQuestion` while a particular water measurement is a measured null. |
| `ONT-085`–`ONT-089` | A dead native claim remains identifiable, along with the evidence that killed it. |
| `ONT-152`, `ONT-153`, Ontology `LNK-037` | The no-tail interpretation was corrected. The cliff reading survived. |
| `ONT-123`, `ONT-124`, Ontology `LNK-038` | An erratum changed the admissible domain from 148 to 144 before execution. Four excluded cases are not four missing observations. |

Three further contributions matter:

- **`void`**. `ONT-118`, `ONT-122` and `ONT-142` show that an instrument can fail to answer a question. That is not a negative answer.
- **`partial` and `not_applicable`** in `staked_before`. `ONT-043` combines a proved deterministic result with a measured stochastic result. A single yes/no flag is inadequate.
- **The defects registry.** `D-EPOCH`, `D-GATE`, `D-MATERIALIZE` and `D-UNITS` say what class of measurement a fault can poison, not merely which past result exposed it.

The weaknesses:

1. `warrant` adds `argued`, which is useful information but is not one of the four strengths in `epistemology.md`. I would retain **argument as a kind of ground**, not make it a fifth cross-project strength.
2. `substrate_auto` is explicitly a heuristic. `ONT-061`, about a working simulator, is classified `quantum_hardware`; `ONT-132`, about numerical limits, is classified `model_panel`. A convenience filter cannot decide the object of a scientific claim.
3. `staked_before=yes` has a looser meaning than RATCHET's `sealed=yes`. A ten-minute gap, a hash mentioned in prose and a demonstrably earlier commitment are different evidence.
4. Even this design attaches one warrant to compound answers. `ONT-047`, `ONT-049` and `ONT-188` contain expressly different kinds of support under one `proved` label.

**Verdict:** best treatment of the ledger, falsification and instrument validity. Keep the distinctions; make the unit of assertion smaller.

## 1.3 What RATCHET saw best: strong about what?

I would take RATCHET as the starting point for **the object of the claim and the dependency graph**.

`claim_on` is indispensable.

| Row | What it is actually about |
|---|---|
| `RAT-001` | An algebraic identity in a model. |
| `RAT-006`, `RAT-008` | What experimental code computed and what the paper called it. |
| `RAT-009` | Whether the identity's assumptions fit a particular instrument. |
| `RAT-010`, `RAT-011` | A comparison that clears a stated bar but carries a systematic one-sided residual. |
| `RAT-035` | An untested proposition about real systems. |

You cannot recover this distinction from strength, method or substrate alone.

RATCHET also came closest to describing the falling dominoes:

- `RATL-023`: `RAT-004 rests_on RAT-003`.
- `RATL-020`: `RAT-024 rests_on RAT-021`.
- `RATL-039`: `RAT-063 rests_on RAT-062`.

Those are different from `RATL-009` (`contradicts`), `RATL-011` (`opens`) and `RATL-057` (`replicates`).

The separate `RATX-` corrections and `RATC-` carriage records are valuable too. `RATX-001` preserves the location and severity of the original publication error. `RATC-011` records that a theorem was carried from Ontology into RATCHET; `RAT-048` makes clear that the theorem was cited but not read there. Carriage is not verification.

The weaknesses:

1. `finding_type=miss` and `outcome=missed` encode much the same thing twice.
2. There is no `void`. `RAT-086` says explicitly that the probes did not converge and were not scored, yet records `null`. `RAT-091` says the run was void by its own rule, also with `null`.
3. `RAT-073` loses the distinction between a frozen miss and a post-read amended pass in `outcome=mixed`. `RAT-096` headlines `met` while saying the frozen gate returned VOID.
4. Its `proved` is wider than the Ontology definition. `RAT-003` says SymPy rather than Lean; `RAT-120` says the quoted bound was not machine-checked there. The grounds must survive the translation.
5. Some `standing` values belong to the claim being described, not the statement in the row. `RAT-006` is a particularly clear example: the important surviving lesson is that the validation was circular. It is the old validation claim that was withdrawn.

**Verdict:** best protection against carrying a result to the wrong object. Keep `claim_on`, the directed support relation, the amendment history and the source-specific ledgers.

## 1.4 What Agent saw best: who read what, and what actually decided it?

I would take Agent as the starting point for **the read and the evidence trail**.

Its best contribution is the combination of `reader`, `evidence_type`, `decided_by`, `strength_scope` and `untested`.

- `AGT-026`: two stages of one pipeline have radically different access to the same feedback.
- `AGT-027`, `AGT-049`: a judge without relevant input can object to a correct output.
- `AGT-003`, `AGT-012`: the span match was observed; the proposed causal mechanism still awaits a controlled test.
- `AGT-033`, `AGT-062`: a model check proves something about the model, under explicit assumptions, not the running implementation.
- `AGT-037`, `AGT-063`: an owner chose a rule. That is not an experimental discovery.
- `AGT-107`–`AGT-109`: there is a design worth recording without a measurement.
- `AGT-082`, `AGT-087`, `AGT-094`: absence was recorded as a number or even as success.

Its separate release table captures another real distinction. `REL-007` and `REL-004` record the introduction and removal of the same attempted fix, associated with `AGT-053`. A change being proposed, implemented, released and shown to work are four different events.

The weaknesses:

1. `reader` is a role label, not an actual read. It cannot say whether a reader retained previous state, which calls it made, or what several readers held together.
2. `figures` is a useful display, but it is still text. `AGT-055` has gains and regressions across different denominators.
3. `untested` mixes test coverage, applicability and commentary. It should be recoverable from the tests actually linked and the questions still open.
4. Historical observations are sometimes marked `superseded` merely because the software changed. `AGT-066` can remain an accurate observation of 2.9.7 after a later gate ships.
5. `AGT-053`'s answer, outcome and correction describe different things. Agent `LNK-021` links it to `AGT-054`, which is about another judge improvement. That is not a safe automatic replacement of the original proposition.

**Verdict:** best account of how observations arise and how decisions differ from observations.

## 1.5 The distinction all three missed

They all use one finding row to hold some combination of:

> what was observed; what was expected; what someone concluded; what someone decided; what a later author corrected.

Those objects have different authors, different evidence and different lifetimes.

There is also already a cross-repository example of why this matters. `AGT-026` and `RAT-080` report the same 1,384/1,384 and 0/162 contrast from the 42,998-prompt investigation. They should be linked as accounts of the same underlying evidence unless inspection establishes otherwise. They are **not two independent replications**.

---

# 2. The schema I recommend

## 2.1 The unit

**One independently challengeable statement per finding.**

Split a statement when:

- its strength changes;
- its object or domain changes;
- its evidence changes materially;
- a prediction is judged under a different rule;
- part could be corrected or withdrawn while the rest survived.

Do not split merely because there are several numbers. A single measured contrast can require several numbers.

Keep the old IDs. If an old row needs splitting, keep its ID as the name of the source grouping and give its components qualified local names. The original row remains recoverable.

I recommend these forms:

| Form | What it records |
|---|---|
| **Statement** | A finding, including a proof, observation, interpretation, definition, choice or open question. |
| **Ground** | A particular source of support, or a reference to an existing Record. |
| **Comparison** | What happened under one version of one stake clause. |
| **Link** | A directed relation which the statement alone cannot express. |
| **Use** | Why this study uses the finding, including the task and decision hierarchy. |
| **Lesson and occurrence** | A statement profile for a recurring fault, and a separate record for each event. |

A quantity, a read and a gate are reusable subforms. Where HSL, HRL, a result file or an agent trace already supplies one, refer to it rather than re-enter it.

These are **Study forms**, not new CEG row types. They need not even be six files. A small authoring language could compile them into several CSV views.

## 2.2 Reference types

Use three different reference types throughout. This is more important than the choice between CSV, JSON or another syntax.

| Type | Contents | Use |
|---|---|---|
| `RowRef` | CEG edition and row digest | An exact signed act or assertion. |
| `BlobRef` | Hash algorithm and full digest of stored bytes; optional selector within those bytes | A stake, result, source file, proof artifact, policy, manifest or Study document. |
| `Locator` | Repository, revision, path and optional line range or native key | A recoverable source location, especially for importing old work. |

A `Locator` is not a `BlobRef`. A Git commit abbreviation is not a CEG row ID. A symbol in a Lean file is not a proof audit.

A reference can have a readable local alias. The machine resolves it to the appropriate immutable reference before signing. A native source which has not been fetched and hashed stays identified as such.

For the following tables:

- **A** means filled by the author or reviewer, human or AI.
- **M** means supplied or computed by a machine.
- **I** means imported verbatim from a source, not endorsed merely by importing it.
- **Required** means required for that form. Conditional fields are required when their condition holds.

## 2.3 Statement: the small common core

| Field | Plain meaning and type | Required | Writer | Evidence for having it |
|---|---|---|---|---|
| `id` | Stable, repository-qualified text handle | Yes | A/M | All three; especially RATCHET `key` and Agent `AGT-124` |
| `mode` | `reported` or `asserted` | Yes | A/I | `RAT-100`, `RAT-114`, `ONT-138` |
| `kind` | `observation`, `proof`, `conclusion`, `lesson`, `definition`, `design`, `question`, `choice`, `ruling`, `credit` | Yes | A | `ONT-038`, `ONT-126`, `AGT-037`, `AGT-107`, `RAT-106` |
| `question` | The question, text | Optional | A/I | All three; useful for retrieval, not necessary for every subsidiary assertion |
| `says` | One plain-language statement, text | Yes | A/I | All three `answer` columns |
| `claim_on` | `model`, `world`, `instrument`, `record`, `method`, `value` | Yes | A | `RAT-001/006/035`, `ONT-113` |
| `subject` | Named thing, text or reference to its declaration | Yes | A | `RAT-061`, `ONT-040`, `M-INSTRUMENT-NOT-THE-STATEMENT` |
| `conditions` | The domain, assumptions and exclusions, text or reference to a pinned declaration | Yes | A | `AGT-062`, `ONT-008`, `RAT-009` |
| `strength` | `proved`, `measured`, `open`, `wager` | Yes for assertions of belief; see below | A, checked by M | `ONT-011/012`, `RAT-122` |
| `grounds` | Nonempty list of Ground references | Yes | A/I, resolved by M | `ONT-047`, `AGT-025`, `RAT-114` |
| `defeater` | Reference to a falsifier, revision condition, or explicit statement of why empirical falsification does not apply | Required for an adopted claim, rule or choice | A | `ONT-191`, `ONT-203`, `ONT-207`, `RAT-111` |
| `native` | Reference to the source's own entry or entries, with their vocabulary intact | Required on import | I/M | Ontology `stance_key`, `native_status`; `RATX-001`; `REL-004` |

That is the common statement. It has no columns for a particular physics campaign, AI pipeline or audience.

### Two important rules for `strength`

First, `mode=reported` means **the source reports this**, not that Study has independently earned the label. The strength is the reported or translated assessment. A reviewer wishing to adopt it writes a new `asserted` statement with its own grounds. The two can point to the same original evidence.

Second, do not force an epistemic strength onto a pure stipulation. An adopted definition or ruling can omit `strength` when it is solely constitutive. An observation about whether someone issued that ruling is a separate claim that can be measured. A choice of values is ordinarily a `wager`, with stated revision conditions, not an empirical result.

Use the Ontology requirements for published, adopted strengths:

- `proved` requires a checked witness, its assumptions, the checker and its scope. A finite model check states its configuration and bound. A proof about a model does not transfer to the world.
- `measured` requires an observation record, domain and applicable precision.
- `open` is unresolved and cannot be an evidential premise for an affirmative conclusion.
- `wager` is avowed, not evidence.

An `argued` source such as `ONT-128` is retained as an argument. Translate its cross-project status as `open` unless someone explicitly adopts the position as a wager or supplies stronger evidence. Do not silently round up or silently discard the argument.

`dead` is not a fifth degree of confidence. It is the native disposition of a claim.

## 2.4 Ground: how the author knows

A Ground is a typed edge from the statement to its evidence. It need not be a second copy of that evidence.

| Field | Type | Required | Writer | Why |
|---|---|---|---|---|
| `role` | `source`, `record`, `witness`, `audit`, `premise`, `control`, `decision`, `search` | Yes | A | `ONT-006`, `AGT-013`, `AGT-085`, `RAT-114` |
| `ref` | `RowRef`, `BlobRef` or `Locator` | Yes | A/I → M | All three; `M-STALE-INSTRUMENT` |
| `how` | Namespaced method token, e.g. `prompt_census`, `replay`, `model_check`, `argument`, `document_reading` | Yes | A/I | Agent `evidence_type` across `AGT-003`, `AGT-025`, `AGT-033` |
| `origin` | `received`, `inspected`, `rederived`, `computed`, `unknown` | Yes | A/I | `RAT-100`, `RAT-114`, `ONT-138` |
| `substrate` | Named actual carrier or system, text or reference | When observed or computed | A/M | `RAT-009`, `ONT-069`, `M-DEVICE-CLASS` |
| `read` | Reference to one Read or a set of Reads | When the reader or view matters | A/M | `AGT-027`, `RAT-099`, `OCC-152` |
| `quantities` | List of quantities or selectors into an existing typed result | When there are machine-compared measurements | M, or I for historical work | `AGT-055`, `RAT-063`, `ONT-144` |

Keep the vocabularies for `how` in the relevant method profiles. It is unnecessary to give every future instrument its own reserved column.

This replaces the need for a universal `decided_by` column. If a ruling settles a matter, point to the ruling. If a checker settles it, point to the particular check. If nothing settles it, leave it open.

A published descriptive statement must have a genuine observation Record, not merely a citation to someone describing one. Historical imports are allowed to fall short of that standard, explicitly.

### Quantity

A value that is only displayed may remain in its native source. A value that Compare is expected to use must be typed.

| Field | Type | Required | Writer | Why |
|---|---|---|---|---|
| `quantity` | Named observable or statistic, with arm/cell identifier where applicable | Yes | A/M | `AGT-055`, `RAT-010` |
| `value` | Exact integer, decimal, rational, or lossless reference to a native numeric value | If measured | M/I | `ONT-144`, `M-FORMAT-FLOOR` |
| `unit` | Registered unit or explicit dimensionless token | Yes for a value | A/M | `OCC-142`, `OCC-143`, `D-UNITS` |
| `n` | Nonnegative integer with the sampling unit stated | When sampled | M/I | `AGT-047`, `RAT-022` |
| `interval` | Lower and upper limits plus interpretation and level, where applicable | When supplied or required | M/I | `RAT-063`, `RAT-071` |
| `floor` | Quantity or reference to its calibration | When a resolution or detection limit matters | M/I | `ONT-016`, `ONT-106`, `M-FLOOR-UNSTAKED` |
| `null_model` | Reference to the actual null construction | When inference uses a null | A/M | `ONT-108`, `ONT-200`, `RAT-020` |

The `conditions` of the enclosing statement or referenced read apply to each quantity. If two quantities have different regimes, give them different Grounds.

Do not store a display percentage when its numerator and denominator are the actual measurements. Generate it. Do not turn a missing value into zero.

## 2.5 Comparison: one rule version, one clause, one reading

This is where I would spend the most design effort after references.

| Field | Type | Required | Writer | Why |
|---|---|---|---|---|
| `finding` | Reference to the observation or result statement | Yes | A/M | `ONT-052`, `RAT-073` |
| `stake` | Exact stake version reference | Yes | A/I → M | `ONT-124`, `RAT-073` |
| `clause` | Stable arm, criterion or branch name in that stake | Yes | A/M | `ONT-014`, `ONT-052`, `RAT-168` |
| `inputs` | Ordered references to the Records used | Yes for an evaluated comparison | M | `AGT-055`, `ONT-164` |
| `procedure` | Pinned comparison rule or executable reference | Required for recomputation | A/M | `RAT-075`, `OCC-124`, `OCC-128` |
| `timing` | `before`, `after`, `unknown` relative to first relevant exposure | Yes | M where demonstrated; otherwise A/I | `RAT-010`, `RAT-073`, `ONT-164` |
| `timing_evidence` | References to commitments, access records or source statements supporting that classification | Required for `before` or `after` | M/I | `ONT-032`, `RAT-071` |
| `availability` | `measured`, `not_measured`, `not_run`, `incomplete`, `not_applicable`, `unknown` | Yes | M/I | `AGT-012`, `ONT-170`, `RAT-099` |
| `validity` | `eligible`, `void`, `undetermined` | Yes | M/I | `ONT-075`, `RAT-086` |
| `match` | `met`, `missed`, `undetermined` | When a prediction is being judged | M/I | `ONT-052`, `RAT-073` |
| `signal` | `detected`, `null`, `undetermined` | When an effect was sought | M/I | `ONT-021`, `ONT-077`, `RAT-063` |
| `verdict` | Native branch or verdict token, unchanged | When the native rule supplies one | M/I | `ONT-125`, `ONT-136` |
| `reason` | Text or reference explaining an exclusion, refusal or qualification | Required for gaps and invalid cases | M/I/A | `ONT-122`, `ONT-142`, `RAT-015` |

A Comparison with an unresolved historical reference is a reported comparison, not a recomputation. The `mode` of its finding and its unresolved references make that visible.

Four rules:

1. **An invalid instrument cannot give a scored scientific verdict.** It can give a perfectly valid observation about its own failure.
2. **A null is not the opposite of a hit.** A predicted null can be met. A detected effect can miss its predicted size.
3. **One comparison per rule version.** Never overwrite the frozen comparison with a re-score.
4. **No comparison is needed when nothing was predicted.** In the summary, that is `none`, not a missed prediction.

`mixed` becomes a generated summary, or the preserved native branch where that is literally the frozen verdict. It is not enough as a substitute for the underlying clauses.

`partial` staking becomes a summary of which clauses had which timing.

The expected branches, their thresholds, the aggregation rule and missing-result policy stay in the stake. Compare consumes them. Study must not infer a new pass rule from the answer text.

### The amendment rule

Every revision of a stake needs:

- its own digest;
- a reference to the earlier version;
- the change and its reason;
- the data, releases and previous results already seen when it was made.

The last item is new Study information, a list of references, required for an amendment. It is what `M-RETRODICTION-AS-PREDICTION`, `OCC-106` and `OCC-107` demand. An empty list is an assertion by the author, not proof that nobody peeked.

A re-score under an amended rule can be useful. It cannot become prospective evidence on data already seen.

## 2.6 Read: what is observed, by whom, and together with what

Use the existing HSL read vocabulary wherever it applies. A Study adapter needs these logical fields for readers outside the agent trace as well.

| Field | Type | Required | Writer | Why |
|---|---|---|---|---|
| `read` | Stable read identifier | Yes | A/M | `AGT-026`, `RAT-099` |
| `readers` | Set of reader identifiers | Yes | A/M | `AGT-043`, `OCC-153` |
| `of` | `reader` or `set` | Yes | A/M | `M-LONE-READ-FOR-A-JOINT` |
| `reader` | One reader identifier | If `of=reader` | A/M | `AGT-049` |
| `among` | `sequence`, `together`, `any` | For multiple readers | A/M | HSL, N7 |
| `order` | Ordered list of reader identifiers | If `among=sequence` | A/M | HSL, N7 |
| `joint` | `single`, `held`, `nothing`, `not_measured` | Yes | M/I | `RAT-099`, `OCC-153` |
| `continuation` | `fresh`, preceding read reference, or `unknown` | Yes | A/M | `OCC-152` |
| `lost` | What is discarded when the earlier reader or record is dropped, text or reference | When relevant | A | `M-READER-LEFT-OUT` |
| `shown`, `withheld` | References to the input selection and withheld selection, not necessarily their contents | When relevant | A for expectation; M for actual | `AGT-027/028/049` |
| `changes_subject` | `yes`, `no`, `unknown`, with evidence | Yes | A/M | N8; `D-MATERIALIZE` |
| `record` | Exact instrument Record or historical account reference | For an actual read | M/I | `AGT-099`, `ONT-070` |

Expected Reads belong to the stake. Actual Reads belong to the Record. Their references meet in Comparison; they never overwrite one another.

A reader can be a person, model, instrument or law. The scientific reader is not necessarily the author, signer, person reading the findings table, or Kernel's local key holder.

Three different reads are a Study default, not a universal scientific theorem. A smaller set needs the justification required by N5. Agreement, variation of reader and independence of evidence are three separate checks.

## 2.7 Links and uses

### Link

| Field | Type | Required | Writer | Why |
|---|---|---|---|---|
| `from` | Reference | Yes | A/M | All three link tables |
| `relation` | Typed relation | Yes | A | `RATL-023`, Agent `LNK-031` |
| `to` | Reference | Yes | A/M | All three |
| `scope` | Clause or component selector | When only part is affected | A | Ontology `LNK-037` |
| `because` | Source reference and, when necessary, explanation | Yes | A/I | Agent `LNK-022`, `RATL-039` |

Give links their own IDs when they need to be cited, disputed, signed or replaced independently. Otherwise their enclosing document and position suffice.

I would have a small common vocabulary, with a versioned extension vocabulary for repository-specific relations:

| Relation | Meaning |
|---|---|
| `rests_on` | The source assertion requires the target assertion as a premise. |
| `tests` | Puts the target to a test. |
| `supports`, `contradicts` | Evidence for or against; neither automatically disposes of the target. |
| `qualifies` | Narrows what may be inferred. |
| `corrects` | Identifies an error and supplies a correction. |
| `replicates` | Repeats a read; does not itself establish independence. |
| `same_evidence_as` | The accounts share underlying evidence. |
| `led_to`, `opens` | Historical consequence or new obligation. |
| `credits` | Attribution or prior work. |
| `part_of` | Membership, not necessarily dependence. |
| `instance_of`, `spoils`, `mitigates` | Lesson and defect relations. |

Normalize the direction of inverse spellings. Preserve the original relation at the native reference. Retain useful specialized links such as Agent's `modelled_by`, `exposed` and `not_swept_see` in that project's vocabulary.

**Only `rests_on` carries mandatory scientific dependency.** Require all listed mandatory premises, with alternatives expressed as separate support arguments. A causal or explanatory link is not automatically a dependency.

A scientific correction link is not itself a CEG `supersedes` or `recants`.

### Use

A use is a statement by the **consuming study**, not an extra property of what the source discovered.

| Field | Type | Required | Writer | Why |
|---|---|---|---|---|
| `finding` | Exact finding reference | Yes | A/M | All three |
| `task` | Reference to a versioned task or plan entry | For task-level work | A/M | `ONT-070`, `AGT-062`, `RAT-083` |
| `stake` | Stake reference | When the finding informs or scores a stake | A/M | `ONT-124`, `RAT-073` |
| `method` | Reference to the actual CC Method row | Required for operational use | A/M | CC 3.1.9.7; absence exposed by `RAT-082` |
| `role` | `premise`, `test`, `control`, `constraint`, `lesson`, `credit`, `background` | Yes | A | `ONT-029`, `RATC-007`, `RAT-105` |
| `why` | How this finding bears on this task, text | Yes | A | All three `part` and GANTT columns currently assert this inadequately |

A finding may have many uses or none yet. A historical import with none is legitimate research material. It must not be presented as a completed contribution to the current study.

An untested design can be a constraint or background. A wager can be a declared premise of a conditional argument. Neither becomes measured evidence because a Use cites it.

## 2.8 What is deliberately absent

There is no hand-maintained:

- `standing`;
- `current_version`;
- `withdrawn_by`;
- `final`;
- `authorized`;
- `visible_to`;
- `occurrence_count`;
- `led_to` summary;
- `mixed` summary;
- `sealed=yes` summary;
- `goal_id` copied down every finding;
- `M-1` score.

Some are computed by the Kernel. Some are Study projections or Compare outputs. They must not be confused.

The familiar CSV can still display all of them, including the original source's historical status. It must state which are original labels and which are computed, and against which revision or set of held rows.

---

# 3. Where the fields live

## 3.1 What already exists

The carriers below are not recommendations for new wire members. They are the ones already named in the supplied documents.

| Information | Existing home | What Study adds |
|---|---|---|
| Who signed | CEG protected `iss`, `kid`; payload `author` where authored; CC 2.4, 2.4.2 | Nothing. Do not infer the original scientist's identity from the importing signer's key. |
| Wire subject | CEG `sub`, `subject_key_ids`; CC 2.3.3, 2.4.2 | Scientific `claim_on` and `subject` are new Study semantics. A model need not be a federation identity. |
| When asserted | `asserted_at`, optionally `valid_from`, `valid_until`, `expires_at`; CC 2.5 and CEG's Instants | Experiment times, first exposure and stake chronology belong to the study and its Records. |
| Exact signed identity | CEG row ID, defined in CEG's `The Row Id`; CC 2.4 refers to CC 2.6.1.3 | `id` is a stable human handle, not a substitute. |
| Backing bytes | `evidence_refs`, an ordered sequence of content hashes; CC 2.4.2, 3.1.11 | Typed Ground roles, selectors, `how`, `origin`, locators and the Study document format. |
| Referenced signed rows | `refs`, particularly `refs.also.cites`, where the family permits; CEG `What a Row Names` | The scientific meaning of each citation. |
| Authority to act | `delegates_to`, `scope`, `delegation_purpose`, `delegation_valid_from`, `delegation_valid_until`; CC 2.4.1–2.4.1.3 | Bind the actual task to the authorization it exercised. Scientific support is not delegation. |
| Source formation | `epistemic_mode`, `witness_relation`, `oversight_mode`; CC 2.4.2, 2.5 | These do not express `strength`, proof type or experimental design. |
| Replacement and retraction | `supersedes`, `withdraws`, `recants`, `refs.target`, `reason`, `body.note`, `differs_in` where applicable; CC 2.4.1 | Scope of scientific correction, observed consequences, data seen before amendment. |
| Privacy | `cohort_scope`, `family_id`, `community_id`, `subject_key_ids`, `delivery_mode`, `history_on_join`; CC 2.3.3, 5.2 | A publication decision and separate authorized projections. |
| Goal chain | `goal:{scale}`, `approach:{goal_id}`, `method:{approach_id}:{substrate_rung}`, `progress_measure:{method_id}`; CC 3.1.9.7 | The Use binding between this study's findings, tasks and that hierarchy. |
| Claim and stake checks over HSL | `holon:claim:v1`, `holon:stake:v1`; CC 3.1.11 | Adapters and the comparisons not already carried by HSL. |
| Responsible deferral | `deferral:request`, `deferral:response:{outcome}`, `refs.answers`; CC 3.1.9.3 | Reference the resulting ruling when that is the actual decision mechanism. |
| What evidence the observer was entitled to see | `observation:access_assumption:v1`, `consent_basis`, `trace_level`, `occurrence_key_ids`, `window`, `window_from`, `window_to`, `channel_classes`; CC 3.1.9.4 | Only use this for its stated purpose. It is not a general laboratory read. |

The following are **new Study fields or semantics**, carried in the Study blob rather than assumed to be CEG members:

- Statement `mode`, `kind`, `question`, `says`, `claim_on`, `subject`, `conditions`, `strength`, `grounds`, `defeater`, `native`.
- The Ground form, including provenance of a number.
- General-purpose scientific quantities and their statistical interpretation.
- The Comparison form and first-exposure history.
- `continuation`, `lost`, `changes_subject`, and non-agent readers' input records where their native instrument does not supply them.
- Typed scientific Links and Uses.
- The Lesson enforcement profile described below.

The four strengths already have a **semantic** home in `ONTOLOGY_epistemology.md` §1. That does not mean they have a CEG wire field.

In particular:

- CEG `confidence` is not `strength`.
- CEG `score` is not the result of the study.
- CEG `stake` in CC 2.4.2 is the backing of the attester's claim (`free`, `reputational`, `capital`, `cryptoeconomic`), not a scientific prediction. CC 3.1.11 also uses the name `stake` for an HSL stake identifier. Do not build a generic mapper that assumes identical semantics.
- CEG `occurrence_id`, `occurrence_count`, and `occurrence_role` are not the Holon misfit register.
- CC's Governance `regime:{artifact}:{version}` in 3.1.9.2 is not a physical measurement regime.

## 3.2 Reuse the Holon claim and stake families exactly

CC 3.1.11 is important enough to treat as part of the existing design, not merely as a possible precedent.

It already has:

- `spec`, `declaration`, `cut`, `holon`, `read`, `readers`;
- `among`, `order`, `of`, `reader`, `joint`;
- `kind`, `unit`, `exact`;
- `bound`, or `bound_lo` and `bound_hi` for the enclosure described there;
- `stake` for the stake identifier;
- `refs.prev`, `refs.further_prev`, `refs.target`, and the claim's stake citation under `refs.also.cites`.

It also specifies the ordering of the declaration and cut digests and cited files in a claim's `evidence_refs`, and the stake statement, frozen stake file and amendments in a stake's `evidence_refs`.

Use these, byte-for-byte in meaning, for actual HSL records. Do not substitute a second Study read vocabulary.

The crucial limit in 3.1.11 is:

> “It does not say that the evidence supports the claim.”

A positive `holon:claim:v1` says the named signer says the language's checks held. A perfectly recorded falsification should be able to earn a positive check. A check the signer cannot decide produces no row under that family.

That last case is why a Study Record of an incomplete or unscorable attempt is still necessary.

Also, the existing HSL family expressly limits which rows it can name. You cannot add arbitrary scientific dependencies or Method references to an HSL claim's `refs`.

## 3.3 Do not duplicate the AI Record

For an agent-backed Ground, use the existing trace and context evidence.

| Needed by Study | Exact existing fields |
|---|---|
| The trace and run | `agent_id_hash`, `trace_id`, `thought_id`, `task_id`, `trace_schema_version`, `deployment_profile`, `trace_level`, `run_kind` |
| Engine and environment | `SNAPSHOT_AND_CONTEXT.data.agent_version`, `verify_version`, `binary_ok`, `env_ok`, `file_integrity_ok` and the other integrity members |
| Which attempt made a call | `event_type`, `attempt_index`, `parent_event_type`, `parent_attempt_index` |
| Who read | `LLM_CALL.data.context_manifest.call_id`, `stage`, `stage_role`, `retry_index`, `response_model` |
| Expected access | The policy's `version`, `ablated_stages`, `rule_blind_judges`, `kinds`, `rule_provenance`, `stages`, `stub_fields` |
| Actual access | `context_manifest.policy_sha256`, `policy_version`, `facts`, `segments`, `guard_mode`, `guard_violations` |
| What each segment was | `segment_id`, `kind`, `provenance`, `source`, `trust`, `lifecycle`, `authn`, `authz`, `acct` |
| What reached the call | `form`, `stub`, `withheld_sha256`, `message_index`, `span_start`, `span_end`, `sha256`, `truncated` |
| Origin and language | `derived_from`, `output_of`, `locale`, `locale_basis`, `language`, `locale_fallbacks` |
| Whether the account matches the sent call | `messages_sha256`, `sent_messages_match`, `provider_capture`; `LLM_CALL.data.prompt_hash` |
| Which calls informed a verdict | `CONSCIENCE_RESULT.data.verdict_read_stages`, `verdict_read_calls` |
| The decision and action | `judged_action_sha256`, `final_action_sha256`, `ACTION_RESULT.data.executed_action_sha256`, `effect_refs`, `execution_success`, `has_execution_error` |
| Manifest commitments | `manifest_digest_alg`, `call_manifest_digests`, `thought_manifests_digest`, `task_thought_manifests`, `task_policy_digests`, `task_manifests_digest` |
| Cost and omissions | `cost_cents`, `execution_time_ms`, `llm_calls`, `cost_usd`, `duration_ms`, `egress_alterations` |

These names are from the supplied 4.0.0 schema and drafts. Not all are required or available at every disclosure level.

Use the signed `trace:complete:v1` row when available, with the trace identified in indexes by **both** `agent_id_hash` and `trace_id`. Preserve the signature's coverage of the original trace. Do not turn a reconstructed subset into a trace claiming to be the original.

The `manifest` of `trace_manifest:v1` for an oversized trace is not a per-call `context_manifest`.

The purpose of a reference is to make a particular claim checkable. It is not enough to say that a trace somewhere contains the answer. The Ground must identify the calls, segments, result cells or aggregation procedure it relied on.

## 3.4 What the Kernel computes, and what it does not

The exact named answers are in `KERNEL_kernel.md` §5, corresponding to CC's listed heading 2.7.5.

| Kernel answer | Use for Study |
|---|---|
| `state` | Whether a signed row is admitted, withdrawn, recanted or superseded. |
| `stands` | Whether a key holds a relation over an object. |
| `may` | Whether a key may carry out an act, including what authorization is missing. |
| `audience` | Who may receive a row, subject to the family and the rows held. |
| `missing` | Missing named rows and receipts needed for the Kernel's answers. |
| `settled` | Finality of an act's count at its head, under its stated conditions. |
| `tally` | Whether a required count is met. |
| `owed` | What the node owes under the rules the Kernel understands. |
| `window` | Whether a clocked window has closed and with what outcome. |

Do not persist these answers as editable attributes of findings.

In particular, **Kernel `stands` is not “the scientific conclusion is supported.”** Nor is `settled` scientific finality.

The Kernel's `kept`, `concluded` and `derived` layers are not the same as the three Study concepts of observation, conclusion and confidence.

A consumer still needs a new computation for:

- whether the backing blobs were obtained and checked;
- whether a proof witness actually bears on the statement;
- whether the required scientific premises remain available;
- whether a comparison was prospective and valid;
- whether a lesson was discharged;
- whether the task-to-goal route is complete.

These are not among the nine named answers as supplied. Some could eventually be expressed using the Kernel's operators, but it would first take specified rules and tests. Rules that read scientific blobs are not currently Kernel rules merely because the blobs are named by rows.

## 3.5 Is a new CC family needed?

**Not for the first local experiment. Probably one for the general, federated Study overlay.**

The nearest existing families are:

1. `holon:claim` and `holon:stake`, CC 3.1.11. Excellent precedent for attesting the result of checking a document against pinned artifacts. They are specific to a holon, a read, a kind and a cut.
2. `progress_measure:{method_id}`, CC 3.1.9.7. The right place for a genuine progress measure. Not every theorem, credit, correction or historical finding is a progress measure.
3. `evidence:{suite}:{kind}:{cell}:{prefix}`, CC 3.1.5, as excerpted in `CC_goal_lines.md`. The supplied text limits its suite vocabulary and describes the special capture/interpret structure. It is not demonstrated to be an arbitrary research-record carrier.
4. `contribution:{subject_kind}`, CC 3.1.9.3, is a node's federation-scope Contribution in the consensus machinery. That is not a general private scientific statement.

I would prototype a **proposed** family named `study:record_check`, with wire leaf `study:record_check:v1`, using `scores`.

Suggested semantics: the signer states whether a specified Study document passed a particular published set of structural and reference checks over the cited bytes. The document says whether the author reports or adopts its statements.

- Polarity: `boolean-via-score`.
- Positive: the checks passed.
- Negative: the checks ran and failed.
- Undecidable: no check-verdict row; preserve the incomplete attempt separately.
- Authored, no special authority to decide scientific truth.
- Scope chosen explicitly.
- Only permitted citations and the signer's own revision relations.
- The Study blob and the ruleset/checker artifacts are pinned in `evidence_refs`.

An attestation checking another author's document is not an adoption of it. Specify the author and adoption convention explicitly before using the family for signed findings.

There is **no need for separate families for proof, miss, open question, lesson, or scientific truth**.

Before shipping such a family, satisfy CC 1.2:

- **T1:** publish and pin its rule set separately from its verdicts.
- **T2:** name the mechanism, document checking, not a subjective quality.
- **T3:** version the rule and preserve its evidence.
- **T4:** never permit its verdict as sole evidence for `slashing:*`.

Also follow CC 3.1.7 R1–R4: a CC 3.1 catalogue entry, provisional registration with the intended emitter rule at mint, the generated `manifests/namespace_registry.json` entry, declared polarity and the version/case rules.

For an experiment, use the `x_private:` range if needed. That range cannot federate or be promoted under the same name.

I would first inspect the full CC 3.1.5 evidence family and its family card before deciding that this new family is necessary. The supplied excerpts do not establish that another suitable general family is absent.

---

# 4. The goal link

This is the most important integration point, and it is already substantially designed.

## 4.1 Use the actual decision hierarchy

CC 3.1.9.7 states:

> “This tier binds every operational act back to M-1.”

The hierarchy is:

```text
Goal declaration
    goal:{scale}
       ↑
Approach
    approach:{goal_id}
       ↑
Method
    method:{approach_id}:{substrate_rung}
       ↑
Progress measure
    progress_measure:{method_id}
```

The arrows mean “serves”, not “scientifically depends on”.

The Goal is the declarer's signed `scores` row itself. Its `goal_id` is the `attestation_id` of that declaration. It is not the scale, a name from a document, a separate Goal object, or a score of the Goal by another signer.

The declaration carries `MetaGoalAlignment`, including:

- `meta_dimension`: one of `adaptivity`, `coherence`, `flourishing`, `justice`, `plurality`, `sustainability`, `wonder`;
- `meta_rationale`: the declarer's reason.

The supplied section requires the Goal text, canonical text and the relevant cohort identity where applicable. It does not give the precise wire member names of every body field, so I would not invent them.

Missing or malformed alignment is refused with `goal_meta_alignment_malformed`; the other described body failure is `goal_body_malformed`. The retired typed object is refused with `goal_typed_object_retired`.

A group Goal is cosigned under its `consensus_protocol`, with its `authority_id` and the applicable roster head. A member's personal Goal for a group does not bind the group. The same distinction applies to the other group-declared levels.

## 4.2 How the new bridge works

```text
Observation Record ───────────────┐
                                  ↓
Frozen stake → clause → Comparison → Finding
                                         │
                                      Study Use
                                      /      \
                            GANTT task      CC Method
                                              │
                                           Approach
                                              │
                                      Goal declaration
                                              │
                                   MetaGoalAlignment
                                              │
                                           M-1
```

The existing plan and stake remain in their existing repositories.

For an HSL campaign, the existing claim cites the HSL stake row under `refs.also.cites` as CC 3.1.11 requires. A separate Study Use binds that finding and stake to the GANTT task and CC Method.

Where progress is actually being measured, the relevant `progress_measure:{method_id}` row must contain its required:

- `tracks[]`;
- `computation`;
- `validity_window`;
- `goodhart_resistance`.

A failed prediction can be progress under a measure such as “frozen tests completed with every result accounted for.” A passing prediction is not necessarily progress toward the stated Goal.

## 4.3 A concrete example from this package

`ONT-070` reports that a compiled hardware gate did not deliver the circuit as written. The table's `holon_bearing` says `F8`.

A candidate Study Use would say:

> Use the difference between the ideal circuit and the realized channel as a constraint on accepting a model-to-implementation claim at F8. A proof of the ideal map is not a certificate for a deployed physical channel.

That is an interpretation by Study, not something the Ontology source itself signed about F8.

A possible Goal declaration for the lead to consider would be:

- Belonging: `species`, if the intended beneficiaries are people generally.
- Dimension: `goal:species:v1`.
- Goal text: Determine which proposed limits on advanced artificial systems survive transfer from the candidate physical model to the systems on which people rely.
- `meta_dimension`: `flourishing`.
- `meta_rationale`: People must be able to decide whether to rely on a claimed safety limit using an honest account of its scope, rather than a promise invalidated by the physical implementation.

An Approach could be to establish the limits separately at each scale and test their transfer. A Method could require a checked model claim, a measured realization and a test of the bridge between them.

**These are proposals, not existing signed rows.** The package contains neither a resolved F8 task declaration nor a signed Goal, Approach or Method ID. It also does not establish which `substrate_rung` this Method should carry. The listed rungs are `Ph0/Ph1/Ph2/A0..A5`, not the software release tiers or Study's three parts.

No responsible migration can claim that this particular goal chain is already verified.

## 4.4 What M-1 adds

CC 1.1 is stronger and more specific than a requirement to write “serves safety”.

M-1 has no aggregation rule. It is not a quantity to maximize. Increased order counts as beneficial only when it supports at least one flourishing axis without suppressing another. The six principles are constraints, not exchangeable weights.

So the Goal rationale should explain:

- whose ability to flourish is served;
- which decision the research would let those people make more honestly;
- which harm or loss of agency could come from pursuing or disclosing it;
- what limits or refusals govern the work.

The last two are especially important for `STUDY_gut.md`.

CC 1.3 supplies the PDMA character of this judgment, including deferral where an efficiency gain conflicts with flourishing. The presence of a well-formed rationale is checkable. Its adequacy is not established by admission.

Also, the belonging scales are `self`, `family`, `community`, `affiliations`, `species`, `planet`, `biosphere`. `federation` is not one. The privacy scales are different. In particular, `planet` and `biosphere` are not interchangeable.

## 4.5 What is missing

The Constitution already has the upper hierarchy. What I cannot find in the supplied text is a general binding from a versioned research task, stake and finding to an identified Method.

The Goal lines from CC 8.10 say:

```text
when(has=references_attestation_id)
one goal:{scale}|approach:{goal_id}|method:{approach_id}:{substrate_rung}
@named[id=ref:references_attestation_id]
else void(evidence_reference_unresolved)
```

That is evidence of an existing resolution rule in CC 3.1.5.5. It is conditional, not proof that every research finding must be attached, and its complete family context is absent. The exact edition-2 binding of `references_attestation_id` also needs confirming against the CEG `refs` representation.

I would request CC 3.1.5.5, the relevant complete CC 8.10 cards, CC 2.1 and the generated family schemas before specifying wire bytes.

The other missing part is Study's own: a **declared, versioned task-to-Method mapping with a reason**. `part=upward` and `gantt=F8` do not substitute for it. Nor does the agent trace's `task_id` automatically identify a GANTT task.

---

# 5. Privacy

A finding does not have to be public to be properly recorded.

More importantly, **the bare assertion that a finding exists can itself be sensitive**.

## 5.1 What may need withholding

| Material | Likely initial `cohort_scope` | Reason |
|---|---|---|
| An investigator's unfinished hypothesis or suspected dangerous result | `self` | Not ready to disclose, even by title. |
| A household member's testimony | `self` or an appropriate `family` | Personal evidence and consent. |
| Unpublished research results and raw review material | A genuinely private `community` | Restricted collaboration. |
| Material for an organization with the relevant membership and duties | `affiliations` | Only if that roster is the appropriate audience. |
| Identifiable AI interactions, full traces, raw prompts | Normally `self` or a tightly authorized private cohort | The subjects did not necessarily agree to publication. |
| Independently cleared public result and appropriate public evidence | Explicit Commons placement, ordinarily `federation` | Deliberate publication. |

At CC 5.2, `species`, `biosphere` and `federation` are all Commons scopes. They are not privacy steps between a private room and public publication. A public room is also unsuitable for confidential research.

`self` is the owner's own nodes. It does **not** mean “the research lead can automatically read it”. If a discovering agent's narrowest legitimate audience does not include the lead, a separately authorized confidential communication is needed.

CC 2.3.3 keeps three things independent:

- visibility: `cohort_scope` and cohort identifiers;
- revocability: `subject_key_ids`;
- active delivery: `delivery_mode` and `history_on_join`.

Do not use one to simulate another.

## 5.2 A dangerous finding

Suppose a study discovers that an asserted physical limit on an advanced system may fail under a particular condition, and that reproducing the result could enable the very behavior the limit was meant to exclude.

The initial record should preserve privately:

- the exact proposition and affected claim;
- the condition and the evidence;
- the reproducible procedure;
- the affected downstream conclusions;
- the responsible reviewer and the decision on further work or disclosure.

Under `STUDY_gut.md` rules 5 and 6, it goes to the research lead first. Public release waits for a ruling. If a legally or constitutionally competent authority must be involved, use the applicable authorization or deferral mechanism; the lead's title alone does not create a CC seat.

An approved public statement might eventually be only:

> The stated limit is no longer supported over its previously published domain. Do not rely on it as a safety guarantee.

Even that statement can be withheld initially if its existence gives away the dangerous information.

This is also where I would insist on a private impact report: withholding the finding from general circulation must not allow a known unsafe assurance to continue being represented internally as established.

## 5.3 The metadata needs protecting too

Potentially sensitive material includes not only `says`, but also:

- `question`, `subject`, conditions and arm names;
- filenames, selectors and repository locations;
- references to the affected stake or theorem;
- links revealing that an investigation exists;
- raw counts from small populations;
- reviewer, subject and instrument identities;
- digest values of short, guessable material.

Do not put a restricted evidence digest in a public finding merely because a digest is not the original text. The context draft explicitly calls out guessable `withheld_sha256` values and stub digests.

CEG's `salt` protects the row ID of low-entropy content against confirming guesses. It does not automatically make every separate evidence digest safe to disclose.

Use distinct, authorized documents for distinct audiences. A public digest of a restricted document is not a substitute for an appropriately reviewed public evidence package.

Pay particular attention to CC 5.2's audience-carrying rules for named rows. References can affect who is entitled to receive their ancestors. Do not create a public citation chain that inadvertently carries private material or leaves a public assertion permanently waiting for inaccessible rows.

CC 8.1.5 is an example of widening while preserving the content hash. That is appropriate only when the **same bytes** may be released. A sanitized report is a new document with its own content hash, not a widening of the original bytes.

CEG's selective disclosure mechanism, including `redacted_claim_keys` and `sd_claims`, applies only to members the family explicitly admits as blind. It does not confer arbitrary field-level redaction rights over an already signed record.

## 5.4 Trace level is not audience

`generic`, `detailed` and `full_traces` describe the contents of a trace, not the parties entitled to receive it.

Even `generic` can link requests through `requester_id` and reveal timing, costs and activity patterns. `detailed` can reveal stable keyed pseudonyms, governance identifiers, content digests and call structure.

The context policy and a content-free manifest also do not prove that a particular model was effectively blind. `CONTEXT_draft.md` distinguishes V1–V7. V2 and the full byte-dependent V4 check need the relevant bytes. `provider_capture` can indicate that the manifest is incomplete. Residuals are explicitly permitted.

A public reader unable to run those checks should see “not checked at this disclosure level”, not “passed”.

## 5.5 What the Lock contributes

The division in `LOCK_INTEGRATION.md` is the right one:

- Kernel determines membership, standing, authorization and audience from rows.
- CEG provides attributable statements.
- Transport moves bytes.
- Lock and link protect secrets between endpoints under their assumptions.

The Lock does not:

- decide who should know a scientific result;
- enforce a research lead's ruling;
- prove that purportedly independent routes are independent;
- stop an authorized recipient copying plaintext;
- authenticate a scientific statement to a third party;
- make a withdrawn assertion disappear from every existing copy;
- replace at-rest protection, consent or retention policy.

Its design rests on assumptions including truly independent fresh randomness, endpoint state that cannot be read, altered or rolled back by others, spent material being gone, and the stated conditions on the first pad and its history.

The supplied integration note says the first-cut session work is built in CIRISVerify 24.1.0 and **no transport calls it yet**. The reference Lock is not hardened software. The proposed secrecy of a future link is therefore not an operational protection available to this findings system today.

Never place a pad, share, secret state or session secret in a finding or its CEG record.

---

# 6. Three real rows moved across

These examples are **complete historical imports in the proposed logical notation**, not purported CEG statements. The only evidence available to this review is the supplied material. No signatures, full source-file content digests, unpublished policies or underlying Records have been supplied.

In the examples, `loc` constructs a `Locator`; `csv` identifies a row in the supplied tables. These are proposed Study notation, not existing CEG syntax.

## 6.1 CIRISOntology: `ONT-070` — a miss that stands as a miss

```yaml
id: CIRISOntology/ONT-070
mode: reported
kind: observation
question: Does a compiled hardware gate deliver the circuit as written?
says: >
  On ibm_marrakesh a conserving gate split the fibers at
  105 times the floor where the ideal model required restored
  closure. A CRX composite gave 0.082 against an ideal 0.50.
claim_on: instrument
subject: The realized hardware channel for the tested circuits
conditions: >
  ibm_marrakesh. This is a test of realization, not a
  counterexample to the Lean theorems about the model map.
strength: measured

grounds:
  - role: source
    ref: loc(CIRISOntology,16273e2,
             scratchpad/temporal-share/RESTORATION_RESULTS.md,3)
    how: hardware_experiment
    origin: received
    substrate: ibm_marrakesh
    quantities:
      - quantity: conserving_gate_fiber_split_relative_to_floor
        value: "105"
        unit: ratio
      - quantity: CRX_composite_reading
        value: "0.082"
        unit: dimensionless
      - quantity: CRX_ideal_reference
        value: "0.50"
        unit: dimensionless

native:
  - csv(FINDINGS_ontology.csv,ONT-070)
```

The numeric labels above are local descriptive names. The underlying observable definitions and calibration still need resolving from the source. The above is not an independent measurement.

The comparison:

```yaml
finding: CIRISOntology/ONT-070
stake: loc(CIRISOntology,5024d5d,preregistration-file-not-supplied)
clause: reported restoration test; exact clause id unresolved
inputs:
  - loc(CIRISOntology,e06385e,
        scratchpad/temporal-share/RESTORATION_RESULTS.md)
timing: unknown
timing_evidence:
  - csv(FINDINGS_ontology.csv,ONT-070)
availability: measured
validity: eligible
match: missed
reason: >
  Source reports preregistration at 07-25 11:02 before results
  at 12:06. The source table says yes; first exposure and the
  frozen comparison procedure have not been independently checked.
```

Here `preregistration-file-not-supplied` denotes an unresolved locator, not a filename claimed to exist. The comparison remains a report. It cannot be recomputed from this package.

Additional records:

- `D-GATE` in `FINDINGS_ontology_defects.csv` identifies this finding as affected and records the standing mitigation.
- Candidate Use: task `F8`, role `constraint`, reason given in §4.3. Method unresolved.
- Original classification `method` is retained in the native source.

**What is not changed:** the theorem about the mathematical map.

If exact circuit or gate claims are later separated, the two measured quantities may need separate comparisons. The old summary does not establish whether they share a single frozen clause.

## 6.2 RATCHET: `RAT-021` — the classifier and its disputed description

```yaml
id: RATCHET/RAT-021
mode: reported
kind: observation
question: Does the institutional collapse classifier use k_eff?
says: >
  The classifier as inspected reads sigma and f, not k_eff.
  The reported reduction to sigma0 < 0.60 or f0 > 0.70
  reproduced the engine's 14 runs. Sweeping k and rho over
  400 combinations gave one outcome.
claim_on: record
subject: ratchet/engines/institutional.py as inspected
conditions: >
  The implementation described by the CCA correction record.
  Not a statement about the behavior of institutions generally.
strength: measured

grounds:
  - role: source
    ref: loc(RATCHET,8e3ae80b,CCA_PAPER/CORRECTIONS_v3.md,281)
    how: code_reading
    origin: received
    substrate: institutional engine code
    quantities:
      - quantity: reproduced_engine_runs
        value: "14"
        unit: runs
        n: 14
      - quantity: swept_parameter_combinations
        value: "400"
        unit: combinations
      - quantity: distinct_outcomes_in_sweep
        value: "1"
        unit: outcomes

native:
  - csv(FINDINGS_ratchet.csv,RAT-021)
  - csv(FINDINGS_ratchet_corrections.csv,RATX-008)
```

There is no prediction comparison associated with this source row.

The original `key` is `c8`; the native correction is `C-8`, severity `Critical`, at `§11 / institutional.py:292`.

There is a substantive discrepancy to preserve. `RATX-008` gives the collapse rule as `σ<0.2 or f>0.8`; `RAT-021` gives the reduced condition `sigma0 < 0.60 or f0 > 0.70`. Perhaps the source establishes how these correspond, but the supplied tables do not. Do not silently replace either expression with the other. The equivalence is an open check against the implementation.

Its real outgoing and incoming relations include:

```yaml
- from: RATCHET/RAT-024
  relation: rests_on
  to: RATCHET/RAT-021
  because: csv(FINDINGS_ratchet_links.csv,RATL-020)

- from: RATCHET/RAT-021
  relation: explains
  to: RATCHET/RAT-022
  because: csv(FINDINGS_ratchet_links.csv,RATL-018)
```

The second relation retains the RATCHET vocabulary, not the mandatory dependency semantics.

The candidate Use is task `F10`, role `lesson`: require evidence that the implementation actually reads the quantity said to determine its result. Its CC Method remains unresolved.

## 6.3 CIRISAgent: `AGT-026` — what two readers received

```yaml
id: CIRISAgent/AGT-026
mode: reported
kind: observation
question: Did the retry pass see why it was vetoed?
says: >
  The verb second pass received the veto reason in 0 of
  162 retry calls. Action selection received it in 1,384
  of 1,384 calls. In one episode the same vetoed ticket
  was proposed four times.
claim_on: world
subject: The distribution of veto feedback across retry stages
conditions: >
  CIRISAgent v2.22.1, one model. Retrospective prompt census,
  not an experiment establishing the cause of every retry.
strength: measured

grounds:
  - role: source
    ref: loc(CIRISAgent,2b909727a,
             formal/h3ere_ctxflow/ISSUE_BODY.md,12)
    how: prompt_census
    origin: received
    substrate: CIRISAgent v2.22.1
    read:
      - read: reported verb second-pass retry calls
        readers: [verb_second_pass]
        of: reader
        reader: verb_second_pass
        joint: single
        continuation: unknown
        changes_subject: unknown
        record: csv(FINDINGS_agent.csv,AGT-026)
      - read: reported action-selection retry calls
        readers: [action_selection]
        of: reader
        reader: action_selection
        joint: single
        continuation: unknown
        changes_subject: unknown
        record: csv(FINDINGS_agent.csv,AGT-026)
    quantities:
      - quantity: verb_second_pass_received_veto_reason
        value: "0"
        unit: calls
        n: 162
      - quantity: action_selection_received_veto_reason
        value: "1384"
        unit: calls
        n: 1384
      - quantity: repeated_proposals_in_reported_episode
        value: "4"
        unit: proposals

native:
  - csv(FINDINGS_agent.csv,AGT-026)
```

These are historical reader labels. They are not fabricated `call_id` values. `CONTEXT_draft.md`'s Measured Motivation expressly says the investigation preceded the manifest mechanism.

The original `reader=drafter` is insufficient to express the contrast: the reference context vocabulary distinguishes `drafter` and `second_pass`.

There was no sealed prediction and there is no GANTT task named in the source. The original `part=rules` survives as a source classification.

Its historical link:

```yaml
from: CIRISAgent/AGT-026
relation: led_to
to: CIRISAgent/AGT-036
because: csv(FINDINGS_agent_links.csv,LNK-014)
```

I would also propose a cross-project `same_evidence_as` link to `RATCHET/RAT-080`, pending validation of the underlying corpus.

## 6.4 What happens when a finding is withdrawn?

First, distinguish **withdrawing a source's scientific assertion**, **withdrawing Study's account of it**, and **withdrawing a check attestation**. They are not necessarily the same row. Withdrawing the last does not by itself make the source false.

Assume for illustration that the three imported statements have subsequently been adopted in signed Study records, with corresponding support links. This example does not assert that those records exist now.

A withdrawal of the adopted `RAT-021` record would use the existing CEG shape:

```text
attestation_type: withdraws
family:           the target's family id
sub:              the target's subject
refs.target:      the exact target row reference
asserted_at:      the withdrawal's own signed instant
reason:           an admitted reason code
body.note:        explanation, where supplied
```

No `dimension` is emitted on the `withdraws` row under the supplied CEG draft. The signer must qualify under CC 2.4.1.1. A counted row requires the applicable quorum. If the original signer admits that the assertion was false when issued, use `recants` instead.

Do not manufacture a withdrawal from an editor changing a CSV cell.

Now compute two separate answers.

### Answer A: what stands on the signed record?

Ask the Kernel for `state` and the applicable family fold. Preserve the difference among withdrawn, recanted, superseded, waiting and unverified.

The withdrawal does not rewind history. CC 2.4.1.1's rules for standing, heads, prior acts and receipts apply where authority is involved. For HSL claims the special causal-head rule in CC 3.1.11 applies rather than the default CC 3.5.1 rule.

### Answer B: what conclusions can still be used?

This is a new **Study dependency check**. It is not a presumed built-in Kernel effect.

For a given reader and the Records available to that reader:

1. Find the withdrawn assertion and all incoming `rests_on` edges.
2. Re-evaluate each affected assertion's complete support argument.
3. Where a required premise is no longer usable, mark that argument unsupported.
4. Repeat along reverse mandatory dependencies until nothing changes.
5. If a surviving, independently adequate support argument exists, retain it and show which argument was lost.
6. If the evidence is inaccessible or incomplete, report that, rather than declaring the proposition false.
7. Never automatically redirect a dependency to the successor of a withdrawn premise. The successor may say something different.
8. Require a fresh assertion, correction or review decision before clearing the impact.

A `rests_on` cycle with no independently supported entry cannot support itself. Reject such support arguments at checking time.

Applied to the examples:

| Withdrawn assertion | Mandatory consequence | What must not automatically fall |
|---|---|---|
| `RAT-021` | The support argument of `RAT-024` identified by `RATL-020` must be reopened. | `RAT-022`'s separately reported confusion matrix. `RATL-018` says `explains`, not `rests_on`. |
| `ONT-070` | Any adopted transfer conclusion relying on this particular hardware reading loses that ground. The `D-GATE` history needs review. | The mathematical theorem about the ideal channel, or every other occurrence of the defect. |
| `AGT-026` | Any conclusion requiring this census loses the corresponding ground. Check the apparently shared corpus behind `RAT-080`. | The historical fact that the later guidance change was made, or an independently supported rule in `AGT-036`. |

The supplied links do **not** establish further mandatory descendants of those examples. I would not invent them to make a larger cascade.

The resulting view should distinguish:

- signed and currently maintained;
- signed but support requires review;
- no longer asserted by the signer;
- evidence not available to this reader.

This allows an old assertion to remain attributable while ceasing to be usable as current scientific support.

---

# 7. Misfits

The misfits set is the best evidence that **a lesson is not an occurrence and an occurrence is not a verdict**.

Preserve that separation.

## 7.1 The pattern

A pattern is a `lesson` statement with the following additional fields.

| Field | Type | Required | Writer | Example |
|---|---|---|---|---|
| `id` | Namespaced stable identifier | Yes | A | `M-PLANT-OBS`, `D-EPOCH` |
| `pattern` | General failure mechanism; the lesson's `says` | Yes | A | `M-CONTROL-CANNOT-FAIL` |
| `applies_to` | Named instrument classes, claim shapes, plan features or versioned applicability rule | Yes for enforcement | A | `D-DET`, `D-UNITS` |
| `how_to_spot` | Detection procedure or reference; explicit `not_stated` permitted | Yes | A/I | `M-PLACEMENT-LOTTERY` |
| `what_to_do` | Remedy reference or explicit `not_stated` | Yes | A/I | `M-REFEREE-FIT-FORM` |
| `registered_by` | Reference to the original registration act or dated source | Required before claiming precedence | M/I | `M-PLANT-OBS` lacks a verifiable date |
| `attacks` | Set of Study steps or kinds affected | Optional | A | Holon's `closest_step` |
| `gate` | References to enforcement rules | Optional | A/M | `M-PLANT-SECTOR`, `M-VERDICT-DROPS-A-STAKE` |

`category`, `closest_step` and `born_in` can be useful indexes or historical annotations. They are not part of the scientific identity of the misfit.

Keep namespace distinctions between Holon's `M-`, Ontology's `D-`, and RATCHET's `KS-` and `G-` entries. `RAT-145`–`RAT-149` show actual adoption of Holon lessons across repositories. Link the adoption; do not count adoption as another independent discovery.

## 7.2 The event

An occurrence is a distinct observation with:

| Field | Type | Required | Writer |
|---|---|---|---|
| `id` | Stable event handle | Yes | A/M |
| `patterns` | One or more pattern references | Yes | A |
| `where` | Campaign, run, review or task reference | Yes | A/I |
| `when` | Event time or `unknown`, distinct from registration time | Yes | M/I |
| `what_happened` | Observed event, with Grounds and quantities | Yes | A/M |
| `found_by` | Finder reference or source role; `unknown` allowed | Yes | I/M |
| `spoils` | Links to the precise affected results, clauses, controls, claims or remedies | Required if known | A |
| `disposition` | `fixed`, `corrected`, `withdrawn`, `void`, `retired`, `reported_not_adopted`, `owed`, `sent_back`, `unknown` | Yes | A/I |
| `remedy` | Links to proposed, adopted or tested remedies | When present | A/M |

An occurrence can affect a control or a draft without having spoiled an executed result at all. `OCC-054` was caught pre-run. `OCC-085` says nothing was banked. That distinction must survive.

Use one event with several pattern links when identity is established. `OCC-028` and `OCC-121` describe the BARYO-0 eigenstate plant under two misfits. Preserve both imported IDs as aliases or source records; do not turn them into two independent failures.

The same caution applies to `OCC-073` and `OCC-139`. They concern the matter-excess epoch and the maximizing reader rate, but the exact event identity should be checked before merging.

Do not infer that `OCC-006` and `OCC-007` are distinct events merely because the register lists BRIDGE-6 twice.

## 7.3 What was spoiled

`what_it_spoiled` should become a qualified `spoils` relation, not just text.

For example:

```text
OCC-123
    instance_of → M-VERDICT-DROPS-A-STAKE
    spoils      → ACD-2 headline synthesis
    evidence    → omitted sub-stake: 0.569 against 0.60
```

The sub-stake was a miss. The misfit was omitting it from the synthesis. The miss is evidence of the problem with the synthesis and must not itself disappear.

Another:

```text
OCC-083
    instance_of → M-PLACEMENT-LOTTERY
    spoils      → the first proposed remedy
```

A remedy can fail. It therefore needs its own assertion, version, evidence, disposition and successor.

`M-IDLE-CALIBRATED-TIMEOUT` is especially instructive. Its founding explanation was corrected and withdrawn, but the broader pattern has numerous subsequent cases. The mechanism hypothesis, the original datum, the generalized lesson and its later applications require separate identities.

## 7.4 The gate that refuses a plan

The most relevant existing precedent is `GateSpec` in `ONTOLOGY_epistemology.md` §4. It requires a failure family, a case the gate must catch, a case it must pass, a power certificate and a domain. `Gate.mechanized` records whether CI genuinely enforces it.

Reuse that discipline. Do not create another text checklist and call it enforcement.

A gate needs, in addition to the pattern reference:

| Field | Meaning |
|---|---|
| `rule` | Pinned applicability and discharge rule. |
| `effective_from` | Registration or activation act from which the rule applies. |
| `checker` | Pinned checker and version, if automated. |
| `must_refuse`, `must_pass` | Negative and positive fixture references. |
| `power` | Evidence of what the gate detects and its domain. |
| `execution` | Record of the check actually running against the plan. |

The gate definition is authored; its pins, test results and execution are machine-supplied where possible.

For a plan `P`, with the registry snapshot it names:

```text
For each applicable registered pattern:
    require a cited mitigation and evidence of its discharge,
    or a signed, reviewable reason it does not apply.

If applicability cannot be determined:
    require review; do not silently classify it as inapplicable.

If a required mitigation or check is absent:
    refuse the freeze or dispatch.

If a supposed mechanical gate did not run:
    refuse any claim that the gate passed.
```

A concrete first implementation:

> A plan containing a control or planted fault is refused unless it names a failing outcome for that control and supplies a witness that the outcome is reachable on the actual carrier.

This operationalizes `M-CONTROL-CANNOT-FAIL`. Supplying a sentence containing the words “can fail” is not the witness.

For `M-VERDICT-DROPS-A-STAKE`, require an exact join from every frozen clause to its result, including failed, void and unmeasured clauses. Refuse a missing clause, even if the headline is otherwise correct.

For `M-PLANT-OBS`, require evidence of the plant's response on the carrier of record, rather than evidence from a different synthetic carrier.

An approved exception is not a passed mechanical check. Keep the distinction visible.

### What `armed` should become

The supplied 89 entries are classified as 32 `yes`, 4 `partly`, 53 `no`. That does not mean 32 have validated prevention.

I would generate separate answers:

1. Is there an applicability trigger?
2. Is there a discharge requirement?
3. Is there a checker?
4. Does it reject the fixture it must reject?
5. Does it accept the valid case?
6. Did it run on this plan?
7. Did it pass?

A keyword in `CONTACT` answers only part of the first question.

Keep historical enforcement snapshots. A rule activated later cannot be represented as a protection that existed during the founding occurrence. Similarly, a later correction of the remedy must not move the original registration date.

---

# 8. What does not fit, or fits only after changing the unit

I would publish this as the initial migration loss register.

| Rows or kind | Problem | Treatment |
|---|---|---|
| `ONT-043`, `ONT-047`, `ONT-049`, `ONT-058`, `ONT-188` | Several strengths inside one answer | Split proved, measured and interpretive components. |
| `AGT-003`, `AGT-048`, `AGT-060` | Observation plus inferred mechanism, estimate, or model check plus live evidence | Separate supportable statements. |
| `RAT-010/011`, `RAT-073`, `RAT-096` | Several judgments about the same data | Separate Comparisons by question and rule version. |
| `RAT-015`, `RAT-086`, `RAT-091` | Native `null` includes undecided or void cases | Preserve native wording; normalize validity separately. |
| `ONT-024`, `ONT-091`, `RAT-067`, `RAT-130` | Post-data interpretation alongside measurements | Keep altered interpretation; deny prospective credit for the earlier data. |
| `ONT-083`–`ONT-089`, `RAT-006`, `RAT-019`, `RAT-103` | The row describes a dead or withdrawn assertion but may itself be a valid correction | Make the old claim and the correction separate targets. |
| `AGT-015`, `AGT-020`, `AGT-066`, `AGT-101`, `AGT-125` | Historical truth versus present applicability | Version the subject and distinguish an outdated document from a false historical account. |
| `ONT-124`, `ONT-128`, `ONT-160`, `ONT-190` | `argued` is not a common strength | Preserve `argument` as a ground; require explicit adoption for a stronger stance. |
| `RAT-003`, `RAT-032`, `RAT-116`, `RAT-120` | Algebra, arithmetic, literature and machine checking share `proved` | Preserve the native claim; require an actual checked witness for the common adopted label. |
| `ONT-113/114/205–207`, `AGT-037/063/071` | Chosen commitments are not measurements | Choice or ruling, with reasons and revision conditions. |
| `AGT-104–106`, `AGT-118–124`, `RAT-121–123`, `ONT-180–186` | Definitions and standards have affected work but are not discoveries | Keep as statements, not experimental findings. |
| `ONT-126`, `ONT-204`, `RAT-032`, `RAT-144` | Prior-art coverage and novelty | Credit and search records. A negative search needs its searched domain. |
| `AGT-006`, `AGT-055`, `RAT-063`, `ONT-074` | Arms, contrasts, intervals and regressions are not fully described by prose | Reference native tables; cannot reconstruct missing cells. |
| `RATC-001–011`, `RATX-001–018`, `REL-001–027` | Repository-specific history | Preserve native ledgers and typed links, not universal columns. |
| `OCC-148` | There is a registration reference but no described occurrence | Keep the source assertion with an explicit missing-event detail. |
| `OCC-083`, `OCC-065`, `M-PLACEMENT-LOTTERY` | Remedy and mechanism histories were already compressed or omitted | Recover from the original register, not from this CSV alone. |
| `RAT-099`, `OCC-153`, `OCC-152` | The joint measurement or retained reader is missing | Record absence. No schema can supply the measurement. |

There are two kinds of loss here.

**Recoverable:** the original information exists in a native artifact, and the normalized view can point to it.

**Irrecoverable from this package:** the extraction omitted the information, the instrument never emitted it, or the underlying source is unavailable.

The second class must be listed as missing. It must not be reconstructed by an AI writer filling plausible-looking cells.

---

# 9. What I think is wrong in the materials or the question

## 9.1 “A finding is a fact, proof, conclusion or lesson” is too narrow for the actual data

The designs contain questions, proposals, definitions, decisions, credit, limits and retired ideas. These have legitimate roles.

I agree with not introducing a fourteenth conceptual thing in the Study process. But the findings **view** needs to include statements of several kinds beyond the original four if it is to preserve the history of discovery.

They should not all count as scientific evidence.

## 9.2 The word “fact” currently promises too much

`STUDYREPO_PROCESS.md` says that if three runs agree, you have a fact.

The package itself refutes that rule as a sufficient criterion:

- `OCC-130`: two instruments shared a transcription and integrator family.
- `RAT-006`: apparent perfect agreement arose from comparing a formula with itself.
- `AGT-043`: multiple judges passed the same defective drafts.
- `ONT-108`: a mismatched null generated a convincing artifact.

Three agreeing reads are evidence of agreement. What they establish depends on their power, independence, domain and controls.

I would call the underlying thing an **observation**. A conclusion that the observation supports a proposition is a separate step.

## 9.3 A lossless findings schema cannot be derived from the tables alone

The organizers' account correctly says that only samples of the cited sources were checked.

Several tables also contain machine-derived references and human judgments. Those are distinguishable from the original project's assertions.

For example, Ontology `LNK-030`–`LNK-034` were parsed from a note saying dead claims were kept. `led_to` here need not mean that the lesson historically caused the deaths of the claims.

Likewise, an agent's judgment that a finding bears on `F8` is not an approved mapping by the owner of that task.

This is why the source/import/adoption distinction must be explicit.

## 9.4 Names and dates cannot establish independence or blindness

Ontology's approximate ten-minute rule is a useful triage heuristic, not a basis for a scientific status.

RATCHET's Git distinction is better but still limited. A commit proves something about the recorded artifacts and their history. A SCITT Receipt can add independent evidence of registration by a particular time.

Neither proves that a researcher did not already know what the data would say.

A Study gate should distinguish at least:

- an asserted prior freeze;
- demonstrable artifact order;
- independently witnessed registration;
- recorded access to the relevant test data;
- human assurance and known limitations concerning prior exposure.

`ONT-164` relies on file modification times. `RAT-010` has a preregistration and result in one commit. `RAT-073` expressly gives a post-read amendment. They should not be flattened into one kind of `sealed`.

## 9.5 There are concrete inconsistencies to address before implementation

### The supplied trace sources are not one release description

- `TRACE_draft.md` says agent 3.0 is not built and describes the transition as planned.
- `FINDINGS_agent_SCHEMA.md` identifies commit `2b909727a` with `v3.0.11-stable` and the table contains later release history.
- The trace draft's current-form envelope includes its own signature members; the supplied 4.0.0 JSON Schema forbids the five listed signature members at the top level.
- `completed_at` and `trace_level` are required in the draft's envelope table but not in the top-level `required` array of the supplied slim schema.
- `attempt_index` is described as universal in the draft. The slim schema generally gives it a property definition without making it required.
- The context draft defines `messages_digest_form`; the supplied `ContextManifest` JSON Schema is closed with `additionalProperties:false` and does not list that member.
- `AGT-105` and `AGT-106` describe a context policy in which fidelity is rule-blind and governance sees the request. The context draft's reference policy describes fidelity receiving applicable rules and governance receiving no request.

These may reflect different branches or dates rather than implementation faults. The package does not establish which artifact governs a particular run. Resolve by **version and digest**, never by choosing whichever document reads newest.

`AGT-041` is a finding about precisely that problem: a policy version number alone previously failed to identify the bytes.

### The CEG/CC excerpts need an edition reconciliation

CC 3.5 describes references through `evidence_refs[]` or `context`, and uses the name `references_attestation_id`. The supplied edition-2 CEG draft states that row references are in `refs` alone and `evidence_refs` names blobs only.

CC 2.4.2 illustrates free-form `context`; the CEG draft states that no free text stands outside `body.note`.

CC 8.1.5's illustrated scored dimensions omit the version tail that CC 3.1.7 R3 generally requires. Its promotion example and the separate discussion of widening also need reconciling before using it as a byte-level template.

I would not resolve those discrepancies by inventing another compatibility column. Obtain the exact pinned CC edition, `signed_object.cddl` and generated registry. The supplied CEG draft includes a directive to include that CDDL, not its contents.

### The strength vocabulary has drifted

`epistemology.md` §1 says `Status` is a four-way sum. The supplied stance extraction contains five `dead` entries, and `ONT-111` itself notes the fifth status.

That may be a stale prose description. Either way, distinguish the four epistemic strengths from native claim lifecycle.

Also, `ONT-071` says eleven defects are registered, while the supplied defects CSV contains twelve. That could be a change between the cited prose and registry. It is exactly the kind of count that should be generated.

### The Holon extraction has internal limitations

The schema note says four misfits state neither a check nor a fix. The actual table has three with both fields `not stated`: `M-GAUGE-LAUNDER`, `M-PARITY-PROTECT` and `M-BAND-FROM-A-SUPPRESSED-SCATTER`. `M-REFEREE-FIT-FORM` has a stated way to spot the problem.

`M-PLANT-OBS` has nine listed occurrence records, while the register's own count is disputed. `M-REGIME` has an occurrence row which expressly says the event is not described.

The reported validation script can establish that extracted references resolve and that certain counts agree with its rules. It does not establish independent event identity, validity of attribution or efficacy of a gate.

## 9.6 A missing trace is not a complete attempt ledger

This is the largest outstanding Record gap.

The trace draft's action-anchor rule, attributed there to CC 1.13.6, deliberately excludes unfinished internal reasoning from durable traces. `AGT-069` identifies the totality of effect recording as an untested wager. `AGT-099` reports a trace missing its start.

`OCC-112` and `ONT-170` require an external account of work that never completed or was never attempted.

I would add a minimal **experiment attempt ledger**, emitted by the scheduler or instrument controller, separate from internal reasoning:

```text
attempt identifier
planned cell and frozen plan reference
authorization reference
instrument/build reference
start or dispatch receipt, if any
terminal disposition, if any
result reference, if any
```

The planned cells come from the existing plan. The machine emits the operational records. A reconciliation identifies planned, not started, running, completed, failed, timed out, cancelled and missing-terminal cases without inventing them from silence.

An external dispatch is an operational event, not a reason to archive private unexecuted thought. The ledger should record the minimum necessary, with its own privacy rules.

Without it, a finding schema cannot establish that all attempts were included.

## 9.7 “Nothing ever gets rubbed out” needs qualification

The scientific principle is right: corrections and failures should not be silently deleted to improve the apparent record.

But CC 2.4.1.1 contains withdrawal, retention limits, purges, exemptions and duties to delete. CEG has erasable disclosures. The trace draft describes orphan purging and consent-triggered deletion.

Study cannot promise permanent retention of every original byte.

The right commitment is:

> Never silently rewrite the scientific history. Preserve attribution, correction and the reason evidence is no longer available to the extent that the applicable consent, retention and deletion rules permit.

A tombstone or withdrawal is not a scientific refutation. Neither is a hidden artifact evidence available to a reader who cannot retrieve it.

## 9.8 The Kernel is not yet the whole promised checker

`STUDYREPO_LANGUAGE.md` describes the Kernel as built and proved. The Kernel document itself is much more careful: it distinguishes proved, run, measured and open results. It describes unimplemented answers, translation losses, unevaluated defaults and specific open cases.

Use that discipline in describing the new Study integration too.

The existing Kernel is valuable precisely because you need not reimplement its record-ordering and authority semantics. That does not make its scientific dependency behavior proved or even specified.

## 9.9 A failed prediction is not necessarily a misfit

`RAT-098` says each failed prediction becomes a named misfit. I would change that rule.

A stake that was honest, well powered, correctly run and correctly reported can fail because an idea was wrong. There may be nothing to fix in the method.

Require a diagnosis after a significant miss, not a mandatory new pattern of methodological wrongdoing.

This matters for the stated purpose of the physics study. If every falsification must be turned into a process defect, the process becomes a means of protecting the candidate theory.

## 9.10 The central physics motivation needs two independent claim chains

`STUDY_gut.md` correctly distinguishes the belief being tested from the candidate being tried. I would make that separation structural.

1. **Necessity claim:** a sound assurance about a superintelligence requires a complete language of possibilities and accurate dynamics.
2. **Candidate claim:** this particular theory supplies such a language and dynamics, with limits that carry upward.

A result supporting the candidate does not establish the necessity claim. A result falsifying the candidate need not falsify the necessity claim. A bounded, sound assurance obtained without a complete world model would bear on the necessity claim independently of Holon's physics.

Also keep the ethical commitment separate: the factual success or failure of the theory cannot derive the chosen value of honest assurance.

That is consistent with `axiomology.md` §0 and §9, and with the limits in `CC_scope.md`.

I would want all three statements to have separate identifiers, grounds and revision conditions before treating the goal chain as complete.

---

# 10. The smallest test that could show this schema is worse

Use a case where an existing table already gets the important distinction right.

**Start with `ONT-011`, `ONT-012` and the native `mint` stance entry.** Nothing else is needed for the first test.

Have one person or agent import them into the proposed schema. Give a different reader only the generated normalized view and the referenced source records. Ask:

1. What was proved?
2. What was measured?
3. Did the hardware meet its predicted band?
4. Was the prior commitment independently established?
5. Does the hardware miss invalidate the theorem?

The required answers are:

1. A theorem about the specified repair model.
2. A hardware result of 0.6180 nat from 0.00025, with the reported control and measurement conditions.
3. No.
4. Not established by the supplied evidence.
5. No.

**Reject my design if the normalized representation makes any of those answers harder to recover or permits a stronger answer than the Ontology table.** In particular, reject it if an ordinary query returns `proved` for the hardware measurement merely by joining through `stance_key=mint`.

That is the smallest comparative test.

Before adopting it across projects, I would add five more deliberately small fixtures:

| Fixture | What must survive |
|---|---|
| `RAT-073` | Frozen miss and later amended pass remain separately queryable. |
| `RAT-086`, `ONT-142` | An unscorable run is not a measured absence. |
| `RAT-021`, `RAT-024`, `RATL-020` | Withdrawing the premise flags the dependent conclusion but does not forge its withdrawal. |
| `AGT-026`, `RAT-080` | Same reported census does not appear as two independent confirmations. |
| `OCC-028`, `OCC-121`, `M-CONTROL-CANNOT-FAIL` | One underlying event can instantiate two patterns; a new plan ignoring the applicable control obligation is refused. |

Then make a one-field mutation of each valid fixture, as described for HRL in `RAT-140`: remove a ground, change a rule reference, drop a failed clause, change the domain, or claim a check ran without its Record. The checker must catch the relevant mutation, and the unmodified historical record must remain importable.

Add one privacy fixture before any network deployment: an authorized reader can resolve a restricted finding and its dependencies; an unauthorized reader receives neither the content nor a holding claim revealing its existence.

---

# What I would build first

In order:

1. **A reference resolver** for native entries, source locations, file digests and CEG row IDs.
2. **The Statement and Ground forms**, with a read-only import of all 540 existing findings and their native ledgers.
3. **The Comparison form**, beginning with the frozen/amended and void/null counterexamples.
4. **The mandatory dependency check**, with the three existing RATCHET `rests_on` links as the first fixtures.
5. **The Use form**, resolving a real GANTT task through an actual signed CC Method, Approach and Goal.
6. **One genuinely enforced misfit rule**, with a must-pass and must-refuse fixture.
7. Only then, decide whether to register the general Study family.

Do not begin by hand-converting the other Holon results, or by adding a dozen dimensions to the Constitution.

The most valuable output of the first build would be a generated table that can say, without contradiction:

> This is what was claimed. This is what it was about. These are the grounds. This part was never measured. This prediction missed. This later revision does not erase the miss. These conclusions require the result. This is the task it serves, and this is the signed reason that task serves M-1.

If the system can produce that account from the original records, as seen by the reader entitled to see them, it is doing something none of the three tables can yet do alone.