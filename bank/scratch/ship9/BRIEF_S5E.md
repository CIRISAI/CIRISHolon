# The batch after the final walks: tier S5e, the page's water read from the spread walk (the kept sheet)

S = /tmp/claude-0/s/584917408965/scratchpad; worktree A = S/wt/tip on claude/water-bench-row, on top of the final walks' two
commits. Every shell starts with `. S/tmp/ship5g/env.sh`. Voice, commits, statements and gates as in S/tmp/ship7/BRIEF.md
and S/tmp/gap/build/SHIP.md. Never push: the lead reads the commits and pushes.

## What is given
- The build and its sheet on `claude/water-runs-53`; the lead names the commit when the sheet stands. Its drafts:
  `engine/kernel/S5E_RESULTS.md` and `LAYING.md` (list of files, CI block, register's entry). The brief is
  `engine/kernel/briefs/KEPT.md` (38), parts 1 to 9.
- `S/tmp/ship9/s5e/fillreal.py FILE`: fills the column of real water of S5E_RESULTS.md by the rows' first cells (18 rows).
  The values are of the reference equations (CoolProp 8.2.0, IAPWS-95; the melting and ice's rows from the ice equation of
  2006). They are set beside a finished sheet and steer nothing.

## What to do
1. Lay the files of LAYING.md's part 1 from that commit with `git checkout COMMIT -- PATHS`, and nothing else of that branch
   (it stands on an older tip: its study records, register and other tiers' files must not come over). After it
   `git status --short` holds only what the list names.
2. Read `spread5g.rs`'s 50 changed lines yourself: with the flag clear S5g's file is the same by bits (`pins5g.sha256`,
   the referee's S5g test, `gate5g.mjs --no-cost`).
3. The module again from its sources (`build_s5e.sh`), the referee's test and pins, `gate5e.mjs --no-cost` whole, the cost
   by five processes on a quiet machine (say what else ran), the faults' run (23). Every red is told with its number; no bar moves.
4. S5E_RESULTS.md: real column by fillreal.py; check each printed number of the table against `final/out/readings.json`,
   `sheet5v.json` and `settled.txt`. The units that did not stand still are named with their numbers in "What is not done"
   or beside their row.
5. The CI block of part 2, timed; the register's entry of part 3 by the model of `kernel.ring_copies`; holonc --write;
   CAMPAIGNS.md at most six lines; DELTAS.md where a row names the counted sheet's number alone.
6. FIRST COMMIT "Tier S5e: the page's water read from the spread walk" (files, results, register, CI, documents).
7. STATEMENTS, group `kept`: the module and its bits; the whole energy and the springs against closed forms; the sheet's
   boiling and heat of boiling beside real water's; its melting place; its critical point; what misses; the gate; the
   faults. Links to `counted.*` (what the kept sheet takes the place of), `spread.*`, `final.*`, `walked.*`. Evidence
   `s5e_read.json` made from the files named above. SECOND COMMIT "Study: N statements of tier S5e", with the checker's count.
8. Light gates, holonc --check --vectors, the study checker. Report: the two commits, the counts, every number mended,
   what was not checked.
