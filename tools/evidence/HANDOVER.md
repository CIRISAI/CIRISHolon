# Evidence tool: handover (2026-12-19)

Branch `tools/evidence-chains`, last commit before this file `1af73391`. Nothing is pushed. Node `.mjs` only, no npm
dependencies (Node 26). Entry point: `node tools/evidence/graph.mjs [query] --tree <checkout> [--plan-tree <dir>]
[--forward <study/forward>]`; `-h` prints the query list from the head of `graph.mjs`.

## The goals work, item by item

| Item | State | Where |
|---|---|---|
| `--goals` as a reader of Study's chain (M-1 → mission → Study's ten studies → our milestones, tasks, legs) | **Not done.** What exists is the earlier design the lead corrected: M-1 and its commitments read from `engine/MISSION.md`, the schema's seven dimensions, Goal/Approach/Method declarations (none signed; proposals read from `<forward>/goals/*.json`), then milestones. It does **not** yet read `/Users/macmini/CIRISStudy/harness/studies.json` (meta, missions, studies), `docs/data/index.json`, `history.json` or `harness/conclusions.json`, and shows no Study confidence column, no study-to-experiment attachment rule, no "since Study's last harvest" list. Replace the M-1/mission head of `buildGoals` with a reader of those files, keep Study's words (mission, study, round, finding, statement, confidence), and hang milestones under the study `holon-papers`. Read only: run none of Study's harness scripts. | `goals.mjs` (`parseMission`, `declarations`, `buildGoals`, `renderGoals`); wired in `graph.mjs` (`--goals`, `--down NODE`, and as the first section of the default view) |
| Ledger tables from `papers/CLAIMS.tsv` | **Done.** Rows by paper from the `source` column; counts PROVED, NARROWER, RUN, ABSENT, OWED; theorem found in the tree; Lean file changed since the row (git blame of the ledger line against git log of the Lean file); chain core / proved-and-identified when `ShortChain2.lean` and its page are in the tree. A test reproduces Study's M1 line at fd430a56 (28, 21, 1, 6, 0). | `goals.mjs` (`parseLedger`, `tally`, `rowView` inside `buildGoals`) |
| Per-result readiness | **Done.** `path.mjs` `buildPlan` parses a Requires cell "Per result; for M4, …" as a check that starts on what exists plus a node `F8·M4` requiring what the words name; `--path` says this is the row's wording. `goals.mjs` marks a milestone ready when every task it adds needs nothing outside the milestone (or only met tasks); parts that need a later milestone (`v.milestones[].past`, e.g. F10c) are listed as later parts, not blockers. On main: M1 and M2 READY, M3 and M4 not ready. Note: the "inside the milestone" reading makes M2 ready too; the lead's words ("needs nothing first") read strictly would fail M1 on F10b → F10a. | `path.mjs` (`buildPlan`, `task()`, `renderPath`), `goals.mjs` |
| `--papers`, `--paper ID` | **Done** as specified (readers' proposals shown only if `<forward>/papers_reevaluation.json` exists). | `goals.mjs` (`renderPapers`, `renderPaper`), `graph.mjs` |
| WHY block (six lines: M-1, mission, study, milestone and its evidence, the task's row, what it unblocks; then WHAT COUNTS) in `--task --brief`, the task picture, the big picture, `--picture-pair`, `--goals --down <task>` | **Not done.** Depends on the Study reader above (M-1, mission and study come from `studies.json`). The big picture has a goals strip today (M-1 from `engine/MISSION.md`, goal line, M1–M4 boxes with READY in words and border style, the task's milestone outlined blue): replace its source with Study's chain. A test asked for: the brief of a task under each of two studies opens with that study's question. Re-render pairs for A9a, B16a, A12 when done. | strip: `taskpic.mjs` `bigPicture` (`goals` option); brief: `brief.mjs` `renderBrief`; task picture header: `taskpic.mjs` `taskPicture` |
| "Vacuous" wording in the relational-three reviewer lines | **Done but loose.** `task.mjs` counts a record against a relational misfit when one of its sentences names the misfit with "not discharged", "repeated", "refused", "vacuous", "cannot", "does not" or "fails", excluding "chosen to answer". It prints "reviewers: not discharged (N records)" for all of these, so a "vacuous" finding is reported with the words "not discharged". Consider printing the matched word. | `task.mjs` (`reviewers` inside `buildTask`, render in `renderTask`) |
| Whether "axiology" appears in Study's page source or data | **Not checked.** `grep -rn -i axiology /Users/macmini/CIRISStudy/docs /Users/macmini/CIRISStudy/harness/*.json` answers it. | |

## Running

- Tests: `TMPDIR=<a scratch dir> node tools/evidence/test.mjs` (45 tests, node:test; fixtures in a temp dir, removed on
  exit). One test reads `git show fd430a56:papers/CLAIMS.tsv` from this repository and skips that assertion if absent.
- The forward store for current work: `/Users/macmini/CIRISHolon-wt/fwd-base/study/forward`. Main's content:
  `/Users/macmini/CIRISHolon-wt/land-all-a` (identical to origin/main b8779ad7 when written).
- `graph.mjs` writes `graph.jsonl` into the forward store on every run unless `--no-write` is given. Pass `--no-write`
  when reading someone else's store.

## Pictures

- SVG is self-contained (no script, no external request). PNG by headless Chrome: `taskpic.mjs` `renderPng`, path in
  `config.json` `picture.chrome` or `$CHROME`; it uses a temporary profile dir and the SVG's own width and height.
- `--picture-pair ID --out DIR` writes `big-ID.{svg,png}`, `task-ID.{svg,png}`, `task-ID.brief.txt`.
- Design target: read at about 1,500 px on the long side, no text under 16 px (a test checks the SVG). Several images
  run 1,490–1,570 px tall; trim content before shrinking fonts.
- Colour reservation: red, amber, green (`taskpic.mjs` `RAG`, `RAG_TINT`) only on strength marks, each element carrying
  `data-s`; a test fails on any other use (`ragLeaks`). Standing is border style; the critical chain a thick black
  outline; identifications an "id" tag; the task a blue fill.
- 52 titled boxes do not read at 1,500 px, so the big picture is lanes as rows of id chips plus the task's own lane opened
  into titled boxes; `--picture-lane NAME` draws one lane.

## Trip points

- Leg weights (`legs.mjs` `weighLeg`) follow fixed rules printed in every view; ties count (links of supports, tests,
  repeats, same_evidence, case_of; re-tie uses matched by the link's `native` "for the leg …"); qualifies, corrects,
  contradicts count against. Under the lead's rule a cited checked theorem is taken as stating the claim: every green
  leg carries `statementNotCompared`.
- "Proved and identified" (class theory with a clean checked theorem) is drawn thick green with an id tag; a pure
  identification stays grey.
- Near clusters join only within a campaign family and quantity name or a shared theorem; claim records never join.
- Theorems resolve from a place by "theorem NAME" in `at`, else the declaration at or above the line, else the record
  id (`task.mjs` `resolveTheorem`); the Lean index is per tree (`clusters.mjs` `leanIndex`, memoised by tree path).
- A forward experiment is a task's plan when most of its uses name the task. A blind stake (its head says blind or
  holds sealed answers) is never opened.
- `--lean-standing --build` runs `lake build CIRISHolon.<Module>` in `<tree>/lean` (PATH gets `~/.elan/bin`) and caches
  by file digest in `lean_builds.json` (git-ignored). Only with `--build`.
- `ShortChain2.lean` and its page were on branch `lean/short-chain-2`; the `chain2` worktree was removed during this
  work, so main's tree has no chain page and the chain columns read "no short chain page in the tree".
- Everything CIRIS-specific is in `config.json`; keep it there.
