# Two ships to the working branch: tier S4s (the arms' shared answer), and the results of the trial law's walks

S = /tmp/claude-0/s/584917408965/scratchpad. The worktree is A = S/wt/tip on branch claude/water-bench-row, clean at c1a9ba55c.
Start every shell with `. S/tmp/ship5g/env.sh` (PATH, targets, the git settings; it defines $S, $A and $G).
Every git command: git -c gc.auto=0 -c maintenance.auto=false. Never push: the lead reads the commits and pushes.
The general recipe is S/tmp/gap/build/SHIP.md; the numbers of its steps are used below. Other jobs run on this machine's four
cores: at most two heavy processes of yours at once, under nice 10. A command longer than 100 s goes to the background with
its output in a file, and you wait for it by short calls.

## Ship 1: tier S4s

It is built, gated and written up on the branch claude/water-runs-46, tip be21460521..., fetched here as
refs/remotes/origin/water-runs-46 (A shares its objects). Its merge base with A is 456234eaa. Read
`git show origin/water-runs-46:engine/kernel/S4S_RESULTS.md` first, whole.

1. TAKE: `git diff --name-status 456234eaa origin/water-runs-46` lists 76 files, 71 of them new. The new ones go in with
   `git checkout origin/water-runs-46 -- <files>`. The five changed ones (CAMPAIGNS.md, engine/ci-gates.sh,
   engine/crates/holon-kernel-ref/src/water5.rs, standard/HOLONS.md, standard/rows/claims.json) go in as edits:
   `git diff 456234eaa origin/water-runs-46 -- <file> | git apply --3way` for the first three, and the last two are written anew by
   `python3 ../standard/tools/holonc.py --write` from A/engine (they are generated). Look at the diff of each.
   Look over the new files as the recipe says: no scratch path, no Python, no model's name, line lengths, hedge words, "−".
   Mend prose where a rule is broken, never a number, and say what you mended.
2. In CAMPAIGNS.md the paragraph's last sentence reads "The work stands on the branch `claude/water-runs-46`." Look how the
   paragraphs of S4m and S5g name their state, and bring this one to that form (the tier stands in the tree now). The briefs/SHARED.md
   of the branch is the one to take. engine/kernel/DELTAS.md: the wire's row, if a row for the arms in a crowd stands there.
3. BUILD AND GATE in A: build_s4s.sh gives the committed module by bits (sha256
   539f71da54f3cf67bb0122e38dce6b2db6f95038ad50a60e326fecc1ff08177d); the referee's pin example pin4s; sha256sum -c
   pins4s.sha256; `node gate4s.mjs --no-cost` says 8/8; `node plants4s.mjs` says 13/13;
   `cargo test --release -p holon-kernel-ref --test kernel4s_ref`. The older pins that share water5.rs: pin4m by its sha256 file.
   If one is red, stop and tell the lead.
4. The register's entry standard/registry/kernel.arms_shared.json comes with the branch: check with
   `python3 ../standard/tools/holonc.py --check --vectors`.
5. FIRST COMMIT "S4s: the arms' shared answer, solved in the kernel", its body in plain sentences: what it does, the readings of
   the table's bold rows with their errors, 8 of 8 gates, 13 of 13 faults, what is not done (one line leaves 0.061 kJ/mol between the two
   phases' levels; no walk takes these words at this commit).
6. STATEMENTS (step 8): in study/forward/kernel.tiers_up/make_records.mjs, a group for this tier after the model of S4m's
   statements (find them: the group that states "a water answers all of its neighbours at once"). Three or four statements: the shared answer in
   both phases with its errors (measured); what the turning's own pull adds (measured); that the first pass is within 7% of the end and
   the joint answer is one (rests on `third.joint_answer`); one line for both phases and what it leaves (measured, with its miss
   told). Evidence: a small s4s_read.json. Run the maker ONLY with --only GROUP; put back every older record it rewrites; then the
   checker and the graph as in the recipe.
7. SECOND COMMIT "Study: N statements of the arms' shared answer", ending with the checker's count.

## Ship 2: engine/kernel/TRIAL_WALKS_RESULTS.md, the trial law's walks beside law 7 and real water

The lead's word is to bank this progress. The law called "the trial" is law 7 with other words of the arms: 0.5747 of the pairs',
1.5876 of the triples' of two pulls and 1.4266 of the triples' own, and −0.1425 kJ/mol a molecule that acts on no place. That line
was read from solves at 24 molecules by a program on trial, before S4s stood in the kernel; S4s's own line (S4S_RESULTS.md)
differs from it and takes its place in the next law. Say that in the file's first lines. The walks are S5g's
(`walk5g.mjs`, its fourth edition) on that record, walked on cloud machines. All numbers stand in
S/tmp/ship7/trial_numbers.md: take them from there and from nowhere else, with their errors, and keep every miss.
Voice and length: after S5G_RESULTS.md; at most some 110 lines. Then a paragraph of at most six lines in CAMPAIGNS.md after S4s's.
Commit "The trial law's walks beside law 7 and real water". Then two or three statements (kind measured) in a group `trial`:
the liquid's density over 260 to 340 K; the ice, its miss and the slab's faces; what is not matched (binding, heat capacity, the
faces' pull at 340 K). Evidence trial_read.json. Commit "Study: N statements of the trial law's walks".

## Voice and rules for every text
Present tense, one fact a sentence, "a" for "per", every number with its unit and regime. None of: may, might, suggests, appears, if
correct, toy, not yet, still to be, indicative; none of input, setting, fitted, put in. No we, us, our. "−" (U+2212) for minus in prose.
Lines of at most 118 characters in .md (tables exempt; `python3 S/tmp/reflow.py FILE.md` wraps prose), 100 in Lean. No scratch path, no
Python file, no name of an AI model anywhere but in the attribution lines. No bare @name. Commit messages end with
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01QhnFA8vgfGMmhr6W3U6Na1
Author and committer: `git log -1 --format=%an a7293fbd` and `%ae`. Never use rm with a pattern; use mv to a name ending .old.

## At the end
Light gates: from A/engine, `CI_AFFECTED="none" bash ci-gates.sh` (in the background; it takes longer than 105 s) and
`python3 ../standard/tools/holonc.py --check --vectors`. Report to the lead after Ship 1's two commits (send no wait: go on to
Ship 2), and at the end: the commit ids, the checker's count, the gates' last lines, everything you did not check, every
doubt. Do not push. Do not touch any other worktree, any issue or any pull request.
