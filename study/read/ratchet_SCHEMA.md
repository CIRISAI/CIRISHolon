# RATCHET findings: schema

Four CSV files (UTF-8, quoted by Python's csv module, header row first) record what the RATCHET repository answered, at commit `8e3ae80b`. Every row cites one line that was opened at that commit.

| file | rows | one row is |
|---|---|---|
| `ratchet.csv` | 172 | one answered or opened question |
| `ratchet_links.csv` | 65 | one typed relation between two findings |
| `ratchet_corrections.csv` | 18 | one defect in the published CCA v3 paper, as RATCHET's own correction ledger lists it |
| `ratchet_carried.csv` | 11 | one thing carried between RATCHET and CIRISHolon or CIRISOntology |

Ids: `RAT-nnn` for findings, `RATL-nnn` for links, `RATX-nnn` for corrections, `RATC-nnn` for things carried. A source has the form `path:line@commit`. RATCHET sources are all at `8e3ae80b`. A source in another repository carries a prefix, `CIRISHolon:path:line@2ddf27fd`. A check script confirms all of this: ids are unique and run in order, every value is allowed, every path exists at its commit, every line number is inside its file, and every link points to a real finding id.

## ratchet.csv

| column | meaning | allowed values |
|---|---|---|
| `id` | the finding's id | `RAT-001` onward |
| `key` | a short, stable handle used to build the links. Ids can be renumbered; the key does not change | free text, unique |
| `programme` | which RATCHET line of work the finding belongs to | CCA; Lean formalization and audit; GPU oscillator and timing array; CRC and agent N_eff experiments; TORQUE and the safety battery; Market 4 and HRL; Kindscope; Framework design |
| `question` | the question, written as a question | free text |
| `answer` | the answer with its numbers. It says what was found, including a miss | free text |
| `finding_type` | what sort of thing the row is | `result` (a measured answer), `null` (no effect within the stated bound), `miss` (a staked prediction that failed), `proof` (a machine- or algebra-checked statement), `conclusion` (a reading that rests on several rows), `lesson` (a rule for method learned from a failure), `correction` (a published claim found wrong), `limit` (a stated limit of the framework), `definition` (a term or rule that did real work), `design` (how an instrument or language is built), `open_question` (asked and left open), `replication` (the same read made again) |
| `strength` | how strongly the record supports it, using CIRISOntology's four labels and never rounding up | `proved` (checked from stated assumptions; it says nothing about whether the model fits the world), `measured` (observed on the stated domain), `open` (named, not resolved, not leaned on), `wager` (a choice the authors avow) |
| `claim_on` | what the claim is about. This is the column RATCHET most needed | `world` (a real system: an agent, a country, a trained network), `instrument` (the measuring device or its estimator), `model` (a mathematical or simulated model), `record` (a paper, data file or script in the corpus), `method` (how to test) |
| `outcome` | how a staked prediction came out | `met`, `missed`, `null`, `mixed`, `none` (nothing was staked) |
| `conditions` | the domain, sample, substrate and assumptions the result holds under | free text |
| `substrate` | the physical or software object measured | free text, for example "GPU timing array (one RTX 4090 class)" or "GoldWorm v6" |
| `sealed` | whether the prediction was committed before the result | `yes` (git shows the prereg committed before the results), `no`, `unknown` |
| `sealed_evidence` | the commit hashes or the file text behind `sealed` | free text |
| `standing` | where the finding stands now, after any correction | `stands`, `corrected`, `withdrawn`, `superseded` |
| `standing_note` | what corrected or replaced it, with its place | free text |
| `part` | which part of the study the finding bears on | `possibilities`, `rules`, `upward`, `method`, `values` |
| `gantt` | the CIRISHolon GANTT task it informs | `F8`, `F9`, `F10`, `A12`, or `none` |
| `led_to` | what the finding changed next, with a source where one was found | free text, or `unknown` |
| `source` | the line the finding was read from | `path:line@8e3ae80b` |

## ratchet_links.csv

The columns are `link_id`, `from_id`, `to_id`, `relation`, `note` and `source`. Each relation reads "from relation to":

- `tests`: the first finding puts the second to a test.
- `corrects`, `supersedes`: the first replaces the second.
- `contradicts`: both stand in the corpus, and they disagree.
- `same_defect_as`: both findings fail the same way.
- `rests_on`: the first holds only because the second does.
- `explains`: the first gives the reason for the second.
- `refines`: the first narrows or sharpens the second.
- `extends`: the first carries the second further.
- `qualifies`: the first limits the second without withdrawing it.
- `limits`: the first sets a bound on what the second can show.
- `opens`: the first leaves the second as an open question.
- `led_to`: the first produced the second.
- `replicates`: the first repeats the second.
- `corroborates`: the first agrees with the second from outside.
- `reinterprets`: the first re-reads the second after the data.
- `part_of`, `contains`: one finding is a piece of the other.
- `follows`: the first comes after the second in a series.

## ratchet_corrections.csv

The columns are `correction_id`, `defect` (C-1 to C-18), `location_as_published`, `defect_text`, `severity` and `finding_id`, plus `source`. The rows are a direct copy of the summary table in `CCA_PAPER/CORRECTIONS_v3.md`, lines 42 to 59, each joined to the finding that carries it. RATCHET keeps a numbered ledger of defects, each with a severity grade. That structure is the repository's own, so it got its own table and was not folded into `standing`.

## ratchet_carried.csv

The columns are `carry_id`, `finding_id`, `direction`, `what` and `source`. The direction is one of `ratchet_to_holon`, `holon_to_ratchet` or `ontology_to_ratchet`.

## Why these choices

- **`claim_on` is separate from `strength`.** RATCHET's central lesson is that a strong label was attached to the wrong object. Kish's identity is proved. Its GPU "validation" (r = 1.000) was a test of the code against itself. And no measurement shows that rho predicts fragility in any real system. A single strength column would mark all three "proved" or "measured" and hide the gap. `claim_on` makes the gap visible: proved about the model, measured about the instrument, open about the world.
- **`finding_type` keeps `miss`, `null`, `correction` and `lesson` apart.** About a third of RATCHET is its own failures, and each kind does different work. A miss is a prediction that failed. A null is an effect bounded to zero. A correction finds a published claim wrong. A lesson is the method rule the failure produced: for example, every correlation needs a shuffle null, and a fragility measure must be checked for k_eff-independence before use.
- **`sealed` is separate from `sealed_evidence`.** For the CCA replication, git shows each prereg committed in the same commit as its result (d8a52386, 48abeeb5, a01217cd). The prereg text claims an earlier freeze, but git cannot confirm that, so those rows are marked `unknown`. Kindscope's preregs were committed before their results (for example CAL-1 at 87d8e389, results at 7c3cdaba), so those rows are marked `yes`. Where the claim rests only on a file's own text, the row says so and is marked `unknown`.
- **`standing` plus a note, and a links table.** RATCHET corrects in layers: v3, then CORRECTIONS_v3, then v5, then the Lean audit. Its documents also contradict each other across files. A single standing column can name only one successor. The links table records the whole chain, and the contradictions that were never resolved.
- **`substrate` and `programme`.** Almost every number holds on one device class, one model or one benchmark. Moving it to another substrate is exactly what CCA's falsification condition 5 says has never been done.

## What the repository forced me to invent

- `claim_on`, explained above.
- `same_defect_as`, because three separate results share one failure: Exp 86, the C1 sweep and Exp 103's lockstep all test a formula against itself.
- `opens`, because v5 turns fired conditions into new obligations (conditions 7, 8 and 9). A finding can create a debt without being wrong.
- The corrections ledger as its own table, because RATCHET grades its defects by severity.
- The `limit` and `definition` types. RATCHET keeps a formal register of limitations (L-01 to L-11, I-01 to I-03). It also keeps rules such as the axiom allow-list and the four labels. These are neither results nor lessons.
- The `misfit` rows. Kindscope turns each failed prediction into a named rule, with obligations an auditor checks on every later stake. I recorded these as lessons, with the misfit id in the answer.

## What would not fit in any column

- **Effect sizes and intervals.** The numbers sit in `answer` as text. They have no typed value, interval, unit or sample-size fields, so they cannot be compared by machine.
- **A two-sided outcome.** F-1 passed its bar but carries a one-sided bias, and a single `outcome` value cannot hold both. The `mixed` value loses which half went which way.
- **Amendments written after the run was read.** The g5 result was met under an amended rule and missed as frozen. That needs a pair of fields: outcome as frozen, and outcome as amended, with the amendment's commit.
- **Status lifecycles.** Kindscope misfits move from candidate to registered, recanted or replaced, and the row stays. Lean axioms move from axiom to theorem, allowed stake or removed. Neither path fits `standing`.
- **Tables inside documents.** Examples are the nine falsification conditions with their states, the claims table in CLAUDE.md, and the TORQUE arms. Each became several rows or a summary in prose.
- **Label conflicts within one file.** KNOWN_LIMITATIONS lists "polynomial-time deceptive agents make consistency errors" as unconditional, while the same file ties the gap to P != NP. The C-8 summary row gives the collapse rule as sigma < 0.2 or f > 0.8, while its body gives the reduced condition sigma0 < 0.60 or f0 > 0.70. Neither conflict has a column. Both are recorded as text.
- **Who reviewed.** RATCHET separates received numbers from re-derived ones. The table has no field for "re-derived at the primary artifact: yes or no".

## What a shared CIRIS findings schema would need

1. The object of the claim (`claim_on`), separate from its strength.
2. A typed result: value, interval, n, unit, the null used, and the measured floor.
3. Two outcomes, one under the frozen rule and one under any amendment. Each needs a commit and a time, plus whether the amendment was written before or after the read.
4. Sealing proved by git (the prereg commit, the result commit, their order), not by what the document says about itself.
5. A typed link graph covering at least corrects, supersedes, contradicts, same_defect_as, rests_on, opens and replicates. It should be allowed to hold contradictions that are never resolved.
6. A lifecycle state for rules and axioms (candidate, registered, recanted, replaced, removed) that keeps the old row.
7. The substrate as its own field, and a transfer field that records whether the result has been carried to a second substrate.
8. The provenance of a number: received, re-derived or computed here.
