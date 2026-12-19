# The forward store

Study records made at the time of a run, beside the harvested ones in CIRISStudy
(`fields/nature/holon`, `fields/nature/holon-documents`). The format is CIRISStudy's
`ciris/study/0`: statement, comparison, link, use.

## Where records go

- `study/forward/<experiment>/records/<id>.json`: one record a file, named by its id.
- `study/forward/<experiment>/cited/<id>.json`: copies of older records this experiment
  stands on. A copy is counted once: where a store holds the record, it is counted there.
- `study/forward/<experiment>/evidence/`: files a record names by digest that are not
  committed elsewhere. A record names a file by digest and `at` (path, and commit).
- A use ties a statement to a task as `CIRISHolon GANTT.md B4a: ...` or just `B4a`.
  A tie is where to read, not a finding.

## The graph

`graph.jsonl` here is written by code on every run of the tool and is never edited by hand.
One line per edge: `from`, `to`, `kind`, `role`, `source` (the record that states it).
Kinds: `use` (statement to task, role), `link` (relation), `rests_on`, `proof`, `run`,
`control`, `source`, `mentions` (statement to record, digest or place), `comparison`
(statement to stake clause; role says sealed and match), `experiment` (record to its
experiment), `file` (digest to the path where it resolves). Lean places become
`theorem:File.name`. Whether a record stands is worked out each time, never stored.

Regenerate (from a CIRISHolon worktree on `tools/evidence-chains`, which holds the tool):

    node tools/evidence/graph.mjs --forward <this folder>

The harvested stores come from `tools/evidence/config.json` (`store_default`, `also`).
`--no-write` leaves the file alone; `--json` gives any query whole.

## The queries

With no query the tool prints the short chain: `END_TO_END_SHORT.md` and `short_chain`, read from the
tree given, each step and hypothesis beside what the records say of it. Run it on main after each merge.

    graph.mjs --short --tree <checkout>       # the first view; --step 6 expands one step
    graph.mjs --task B4a                      # ties by role, comparisons, against, waiting, experiments
    graph.mjs --record kernel.wgsl.step1.scope  # rests on and rested on by (any depth), links, tasks
    graph.mjs --file conformance/unify/HAND_CARRIER1_STAKE.md   # who names it; do the bytes match
    graph.mjs --digest 0b214c933491950a...    # the same, by digest
    graph.mjs --theorem StraightLine.step2_three_frames_one_beat  # records grounding on it
    graph.mjs --falls kernel.wgsl.step1.scope   # what needs another look if it is taken back
    graph.mjs --orphans                       # untied statements, tasks with none, dangling rests_on
    graph.mjs --since 2026-12-18              # added since a commit or a date

The tool lists what the graph holds. It does not judge a standing and does not rank tasks.
Met is the most a count could be; a harvested statement is never a prediction.
