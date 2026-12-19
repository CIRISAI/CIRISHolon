The program ran once under `nice -n 19` with no errors. It took well under an hour.

- **Program:** `/private/tmp/claude-501/s/948155736116/scratchpad/a5-second-2/profile_second.mjs`
- **Output:** `/private/tmp/claude-501/s/948155736116/scratchpad/a5-second-2/profile_second.jsonl`
- **Node version:** v26.3.0

| Kind | Lines |
|---|---|
| meta | 1 |
| h | 190 |
| sample | 1140 |
| row | 57 |
| end | 1 |

**QUESTIONS.md:** I didn't write one, because the sheet was unambiguous for every case the run hit. One case it doesn't cover is `pairBasis` returning with `j >= norms.length`. My program would fall back to K2 there and print a note to stderr. That never happened.

**What my harness loaded at start:** I can't name any files. I got no CLAUDE.md or memory file contents, only the system prompt. `OPENED.log` therefore has no `# loaded by harness` lines. It lists just two opened files: BRIEF.md and PROFILE_SPEC.md. I opened nothing else in the repository, except that the program imports `pair_depth.mjs` when it runs. I didn't run git or spawn subagents.
