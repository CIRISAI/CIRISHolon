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

## Said at 17:35, when the first sheet stood
- THE COMMIT: `8fb8d741192743f38f5a06ad9fa4fe07e0b7a73c` on `claude/water-runs-53` (the first sheet is `water_runs/sheet/final/out`;
  the gate has a line N7 and its fault since `ef06ca4f`: read the count of tests and faults from the files, not from this brief).
- S5E_RESULTS.md there is the draft with the first sheet's column. `fillreal.py` fills 18 rows of real water (tried on it: 18 of
  18). Three rows more, by hand: conduction of the liquid `0.637` with "at 320 K" in the row's name (the reference equations, at
  the walk's 319.9 K and one atmosphere); of steam `0.057` with "at 634 K and 4.5 MPa" (the same source at the walk's own
  state); of ice: leave the cell empty and say under the table that no value was read on its page.
- Take out the line "DRAFT …" and every `·`. The table "Where the units stand" needs one commit alone, the one above, for every
  record is gathered there: drop its last column's marks rather than fill them.
- Its words "the leading session" go out as everywhere.
- What the table shows beside real water, for the results file's finding and the statements (say misses plainly): boiling
  +1.9 K, heat of boiling there -0.9%, the liquid at 300 K +1.2%, at 350 K +0.7%, steam's push at 300 K 3.43 ± 0.11 against
  3.54 kPa (sheet5v.json, `line at 300 K: pressure`, its error widened by 1.38), the melting -4.6 K inside its 4 K and a little,
  heat of melting -6%, heat capacity at 300 K -7%, expansion at 300 K 4.0 ± 0.3 against 2.7: a miss of 4 errors; the critical
  temperature inside its error, its pressure 1.2 errors low, its density 0.18 ± 0.07 against 0.322: 2 errors low and the least
  sure number of the sheet, for hardly a reading stands near that point. The slabs' own liquid at 420, 480, 530 and 570 K:
  0.9292, 0.8620, 0.7888, 0.7277 g/cm³ (W2 rows; errors 0.0017, 0.0029, 0.0049, 0.0046) beside 0.9199, 0.8565, 0.7885, 0.7185.
- "Expansion a miss" and "the liquid too dense, most in the cold" are one miss: the final walks' file has it as no densest place.
- THE SECOND SHEET (ten dense boxes at 0.1 a ps) comes some time after 19:00. Do not wait for it. If the lead names it before
  the first commit is made, it takes the first one's place (data files, the table, the evidence); after that it is a commit of
  its own.
- Hot slabs at 590, 610, 625 and 635 K for the critical point are walking on machine 24: one line in "Not done".
