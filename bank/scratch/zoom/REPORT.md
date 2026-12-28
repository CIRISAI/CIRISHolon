# Line zoom: the page's molecule view on supercritical water (a task of #553)

Worktree: /tmp/claude-0/s/584917408965/scratchpad/wt/page (uncommitted, nothing staged, no commit made).
Scratch: /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom (logs/, trial1/, shots_phone/, shots_wide/,
shots_tree/).

State at this edit (00:13 UTC on 2026-12-28): steps 1 to 6 done. The runs' check and the page's gate are green on
the final files, the fluid's seven planted faults are caught on the final files, and the phone dive and the wide
dive end in molecules of supercritical water and their pictures were looked at. WAITING IN THE QUEUE AT THIS EDIT,
NOT BEGUN: a third dive, by the tree's own `t_zoom.cjs` at 1000 x 760, with one read of the engine after it in
the same slot (runner pid 8299, waiting since 22:52 UTC behind two older waiters; its list is trial1/worker.sh,
its marks go to logs/worker.txt, the dive's log to logs/dive_tree_run.txt, its pictures to shots_tree/, the
read's log to logs/boil_9_690_100.txt). The dive's first try ended at once, because my script read the page's
state before the page had started (logs/dive_tree_failed_no_wait.txt); a 13 s run with a wait of 8 s first reads
the page with no page error (logs/dive_tree_hook.txt).

## Found first (the lead should know)

1. **The lead's 18 runs are 17.** `f_650_640_s` (a gas of 512 molecules at 650 K and 640 kg/m3) never ran: the
   engine's gas builder throws "no room for a gas this dense" (cube-atoms.js, `gas`: molecules placed by chance,
   none nearer than 3.4 angstroms, 200,000 tries for one molecule). The driver printed "done" for it all the
   same. The page never asks for that start: a fluid of 322 kg/m3 or more begins from the saved liquid. The list
   in the tree holds the 17 that ran; four states are begun from both sides (the check's bar is four). Issue #553
   says 18.
2. **An existing planted fault no longer planted.** `t_smoke_plants.mjs` edits the page's import line, and the
   lead's edit of that line (adding `isFluid`) changed the text it looks for. Three more plants looked for a smoke
   line whose words the lead changed ("ice, water, steam or air" is now "ice, water, steam, fluid or air").
   All four are mended in `t_smoke_plants.mjs` and caught again (logs/plants_b.txt).
3. **Two plants nothing caught; item 8 of `check_runs.mjs` is stricter by two tests, stated openly.**
   (i) Moving `split` (322 kg/m3) failed no line: item 8 now asks that the weight that parts the two starts is a
   state begun from both at each end of the temperatures (the lead's runs at 650 K and 690 K, 322 kg/m3, meet it).
   (ii) A thin fluid begun from the saved liquid failed no line, because item 8 kept its own copy of the rule
   "liquid at 322 kg/m3 or more": item 8 now asks the page's own `startOf` which start a corner has. No bar of
   the lead's is moved.
4. **On a phone the fluid's badge is cut.** "MOLECULES OF SUPERCRITICAL WATER · 0.25 ps A SECOND" is 51
   characters, about 340 px at the badge's 11 px, and the pill leaves about 329 px at a window 390 px wide: the
   last letter is cut at the pill's edge (shots_phone/b_badge_crop.png). The longest badge on main, ordinary
   ice's, is 44 characters and fits. At 1280 px the badge is whole. Not mended: the words and the pill's style
   are the lead's.
5. **The page names the fluid by temperature alone and then speaks of 218 atm.** See "What reads wrongly" (b).

## Steps

| step | state |
|---|---|
| 1. runs into `atoms/runs.list`, logs into `atoms/runs/` | done: 17 lines appended (69 in the list), 17 logs copied (72 logs with the 3 long ones) |
| 2. `node check_runs.mjs` | green: 11 of 11 lines, item 8 included |
| 3. README of the cube port | done (see "Files") |
| 4. `node docs/water-cube/smoke.mjs` through the queue | green: 78 lines ok, "water cube page: all lines hold", exit 0, 89 s beside a full queue; the clean copy passes again on the final files in the plant run C |
| 5. the dive in Chromium, phone and wide | both done, both end in molecules, 4 pictures each, looked at |
| 6. report | this file |

## Tests (bar, reading, pass or miss)

| test | bar | reading | |
|---|---|---|---|
| `node atoms/check_runs.mjs` on the final files | every line ok, exit 0 | 11 of 11 lines ok, "the runs behind the molecules: all lines hold" | pass |
| its item 8, the one fluid | the four corners (650 K and 690 K by 1 and 1,300 kg/m3) are runs begun as the page's `startOf` begins them; 322 kg/m3 begun from both at 650 K and at 690 K; at least 4 states begun from both; each pair under 3 errors apart | corners among 17 runs; 322 from both at both ends; 4 states; 1.3 errors apart at the most | pass |
| `node docs/water-cube/smoke.mjs` (logs/smoke_1.txt) | every line ok, exit 0 | 78 of 78 lines ok, exit 0, 89 s; "ok clean copy: the check passes" on the final files (logs/plants_c.txt) | pass |
| the fluid's seven planted faults on the final files, by the tree's `t_smoke_plants.mjs fluid` (run C, logs/plants_c.txt) | each fails the check on its own line | 7 of 7; six with 1 line failed, one with 2 (its own and item 8's); "every planted fault is caught on its own line", exit 0 | pass |
| the four planted faults mended after the lead's edits (run B, logs/plants_b.txt; before the last change to item 8, which their lines do not read) | each fails the check on its own line | 4 of 4, each with 1 line failed, exit 0 | pass |
| every plant of the list still plants (trial1/plants_dry.mjs, logs/plants_dry.txt; the check not run) | each of the 86 edits finds its text | 86 of 86 | pass |
| the dive at a phone's size, 390 x 844, device scale factor 2 (logs/dive_phone.txt) | the Supercritical scene's dive ends in molecules, with no page error | "MOLECULES OF SUPERCRITICAL WATER" 315 s after the page opened, 360 molecules, no console error, no page error | pass |
| the dive wide, 1280 x 800, device scale factor 2 (logs/dive_wide.txt) | the same | "MOLECULES OF SUPERCRITICAL WATER" by 693 s on a loaded machine, 360 molecules, no console error, no page error | pass |
| the dive by the tree's `t_zoom.cjs`, 1000 x 760 | the same | WAITING IN THE QUEUE AT THIS EDIT | |
| three reads of the cube's engine (trial; logs/sc_9_665_260.txt, sc_9_690_1.txt, sc_9_690_100.txt) | the fluid the scene makes lies inside the range | 434 to 546 kg/m3 at 664.8 to 665.2 K (inside); with every face at 690 K, 463 to 532 kg/m3 (inside) at 689.8 to 691.4 K (partly over the range's 690 K) | pass for the scene; see "What reads wrongly" (h) |

Not run: the whole list of 86 planted faults (about 100 s each beside a full queue). Run here: the 7 of the
fluid on the final files, the 4 mended ones, and the dry run of all 86. For the lead:
`node t_smoke_plants.mjs` beside the engine's sources, or in shares `node t_smoke_plants.mjs "" 1/3` and so on.

## Numbers (how each was got)

| what | value | how |
|---|---|---|
| runs added to `atoms/runs.list` | 17 (69 in the list, 72 logs with the 3 long ones) | the lead's list less `f_650_640_s`, which never ran |
| lines of `check_runs.mjs` | 11 of 11 ok | `node atoms/check_runs.mjs` in the worktree |
| states of the fluid begun from both sides | 4; 1.3 errors apart at the most | item 8's own line: 665 K and 435 kg/m3, 359 ± 5 atm from the liquid and 382 ± 17 from the gas; 650 K and 322, 261 ± 4 and 257 ± 3; 650 K and 200, 211 ± 3 and 214 ± 3; 690 K and 322, 377 ± 8 and 370 ± 7 |
| lines of the page's gate | 78 of 78 ok, exit 0, 89 s beside a full queue | `node docs/water-cube/smoke.mjs` through the queue (logs/smoke_1.txt) |
| planted faults in the list | 86 (79 on main): 19 of the molecules (15 on main), 13 of the runs (10 on main) | `t_smoke_plants.mjs`: 7 added for the fluid, 4 mended |
| the model's pressure over real water's at the runs' states | 0.896 to 1.446; 1.265 from the liquid and 1.330 from the gas at the scene's 665 K and 435 kg/m3 (365 atm and 384 atm for real water's 289 atm) | `node atoms/fluid_real.mjs` (in the tree; IAPWS-95 by `k5/iapws95.mjs`), log `atoms/more/fluid_real.txt` |
| the scene's fluid in the cube's engine, 9 cells a side | one fluid in all 729 cells from 90 s after the second step; at 300 s 434 to 546 kg/m3, 664.8 to 665.2 K, 289 to 379 atm | trial, logs/sc_9_665_260.txt |
| every face at 690 K, the slider at 1 atm and at 100 atm | every cell ends at 463 to 532 kg/m3, 689.8 to 691.4 K, 413 to 505 atm; 694.8 K at the most on the way; the engine's flag for the fluid stays false | trial, logs/sc_9_690_1.txt and logs/sc_9_690_100.txt |
| real water's pressure at the range's thin end | 2.95 atm at 650 K and 1 kg/m3; 218 atm is 185 kg/m3 at 650 K, 133 kg/m3 at 665 K and 107 kg/m3 at 690 K | trial with the tree's `k5/iapws95.mjs`, by bisection |
| the phone dive | badge SUPERCRITICAL FLUID 182 s after the page opened; molecules by 315 s; 360 molecules in a box 2.86 by 2.97 by 2.80 nm; the cell at 673.1 K under 331 atm, 454 kg/m3; at three readings 1.47 to 1.53 hydrogen bonds a molecule, the largest piece 91% to 93%, 2% to 4% alone, 0.21 to 0.27 ps a second, the box's own temperature 656 K, 685 K, 694 K; 16.7 ps shown by the last | logs/dive_phone.txt (trial1/shot2.mjs, Chromium on the software renderer) |
| the wide dive | the cube at 632 K to 666 K when Zoom in is pressed; molecules by 693 s (a loaded machine); 360 molecules in a box 2.71 by 2.82 by 2.66 nm; the cell at 656.1 K under 308 atm, 529 kg/m3; at three readings 1.69 to 1.81 hydrogen bonds a molecule, the largest piece 95% to 98%, 2% alone, 0.11 to 0.17 ps a second, the box's own temperature 616 K, 678 K, 692 K; 41.4 ps shown by the last | logs/dive_wide.txt (trial1/shot3.mjs with SMALL=1) |

## The pictures (looked at, each one)

Phone, 390 x 844 at device scale factor 2 (780 x 1688 px), `isMobile`, by trial1/shot2.mjs:
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_phone/a_cube.png: the cube is one pale haze
  with hot orange edges; violet badge "SUPERCRITICAL FLUID"; buttons Zoom in and Controls.
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_phone/b_molecules.png: 360 molecules, red
  oxygens and white hydrogens with thin blue hydrogen-bond lines and gaps between them, in a thin box frame; the
  zoom card reads "2.97 nm wide", "360 molecules of supercritical water · every atom", "One second shows 0.25
  picoseconds", with the scale from 1 km to 1 nm; Back out, Controls. The badge's last letter is cut.
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_phone/c_words.png: the readout open on the
  molecules' words (quoted under "What reads wrongly").
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_phone/d_later.png: about 40 s later, the
  molecules have moved, the same box.
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_phone/b_badge_crop.png: the right end of the
  badge, enlarged: "... A SECON" and a cut "D".

Wide, 1280 x 800 at device scale factor 2 (2560 x 1600 px), by trial1/shot3.mjs with SMALL=1:
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_wide/a_cube.png: the cube, one pale haze with
  orange edges over the dark grid; badge "SUPERCRITICAL FLUID" whole at the top right; Zoom in at the lower left,
  Controls at the lower right. The cube's nearest lower corner lies under the window's lower edge.
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_wide/b_molecules.png: 360 molecules in the box
  frame, hydrogen-bond lines, gaps; badge "MOLECULES OF SUPERCRITICAL WATER · 0.15 ps A SECOND" whole; the zoom
  card "2.82 nm wide", "360 molecules of supercritical water · every atom", "One second shows 0.15 picoseconds".
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_wide/c_words.png: the readout open at the
  right, the box redrawn whole in the room left of it. The words: "360 molecules of supercritical water in a box
  2.71 by 2.82 by 2.66 nm. ... That cell is 1.86 nm wide and at 656.1 K (383 °C). Over 647 K and 218 atm water
  and steam are one fluid: it has no surface and does not boil. The cube's cell around it (column 8, row 8, layer
  7 of 15 from the floor) is under 308 atm, and its fluid weighs 529 kg/m³." "Hydrogen bonds each molecule has
  now: 1.73 (4 in ice). The largest piece holds 97% of the molecules, and 1% fly alone. ... Their own temperature
  now: 665 K ... Time shown so far: 25.3 ps." "One second on your screen is 0.17 picoseconds here (asked 1.00;
  this device gives 0.17). Time runs 6.0 trillion times slower than real time."
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_wide/d_later.png: about 100 s later (41.4 ps
  shown), the molecules have moved and a gap has opened at the right of the middle; the same box and badge.
- /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom/shots_wide/a_corner_crop.png and b_corner_crop.png:
  the lower middle of a and b at the pictures' own scale: the cube's nearest lower corner is under the window's
  lower edge, and the molecule box's corner touches it.

How the wide dive departs from the lead's `shot.mjs`: at 1280 x 800 with device scale factor 2 a frame takes the
software renderer about 6 s, and the first try was still pressing the cold cube after 422 s (stopped by me,
logs/dive_wide_slow_stopped.txt). `shot3.mjs` keeps the device scale factor at 2 throughout and makes the window
320 x 200 between pictures; before each picture the window is 1280 x 800 again and three frames are drawn (the
log prints "full size: canvas 2560 x 1600, device scale factor 2, window 1280 x 800" each time). A screenshot at
that size takes about a minute, so the script gives it no time limit (a first try ended on Playwright's 30 s,
logs/dive_wide_timeout.txt). Both scripts add to the lead's: the readout opened (c_words.png), the panel's words
in the log, and a later look (d_later.png).

## What reads wrongly on the page (none mended; each is the lead's to decide)

(a) **The fluid's badge is cut on a phone** (found first, 4). At 390 px the last letter goes; at 360 px about
    six letters go. The pill's style asks for an ellipsis (`.ui-open`: `text-overflow: ellipsis`), and none is
    drawn, because the pill is a flex box and the words are a span in it. A trial of the page's own style and
    button alone (trial1/badge.cjs, 2 s; pictures in shots_badge/, the three at 390 px looked at): as it is, the
    words ask 342 px and the pill leaves 327 px; with `#phase-badge { min-width: 0; overflow: hidden;
    text-overflow: ellipsis; }` the badge ends "... 0.25 ps A SE..."; with `@media (max-width: 430px) {
    #ui-info-open { white-space: normal; border-radius: 14px; text-align: left; } }` it takes two lines, "SECOND"
    on the second, in a pill 44 px high. Neither is applied.
(b) **The fluid is named by temperature alone, and its words speak of 218 atm.** `isFluid(part, T)` in
    cube-molecules.js is true for water or steam at 650 K or more, whatever the pressure, and index.html line 975
    then names it "supercritical water" and line 1025 prints "Over 647 K and 218 atm water and steam are one
    fluid: it has no surface and does not boil. The cube's cell around it (...) is under P atm". The fluid's
    range reaches down to 1 kg/m3, which is 2.95 atm at 650 K for real water; by IAPWS-95 a fluid lighter than
    185 kg/m3 at 650 K, 133 kg/m3 at 665 K or 107 kg/m3 at 690 K is under 218 atm (trial with the tree's
    k5/iapws95.mjs). For such a cell the page says "supercritical water" and "Over 647 K and 218 atm" beside a
    pressure under 218 atm. Three of the 17 runs are of such states (`atoms/more/fluid_real.txt`): 650 K and
    100 kg/m3 (real water 179 atm, the model 160 atm), 650 K and 1 kg/m3 (2.95 atm) and 690 K and 1 kg/m3
    (3.13 atm). The page's own rule, asked directly: steam at 650 K and 40 kg/m3 is "shown as the fluid, begun
    from steam". Only a steam part gets there: a water part over 650 K weighs 322 kg/m3 or more and is
    over 225 atm. In both dives and in my three reads of the engine the fluid was over 218 atm; a read of a hot
    floor under a low pressure (the Boil scene with the floor at 690 K and the slider at 100 atm) was not run.
    Ways out: say "Over 647 K water and steam are one fluid", as the refusal's text does already, and name a cell
    under 218 atm "steam hotter than 647 K"; or name by pressure too, through a rule in cube-molecules.js with
    a line of three cases in the gate and a plant.
(c) **The cube's own badge misses the fluid when the pressure slider is under 218 atm.** With every face at 690 K
    and the slider at 1 atm or at 100 atm every cell ends at 690 K and 413 to 505 atm, the badge does not say
    SUPERCRITICAL FLUID (the engine's flag reads the slider's pressure, walk-engine.js), and a dive there says
    "supercritical water". Engine side, older than the lead's edits.
(d) **The cube's badge says SUPERCRITICAL FLUID while cells are still under 650 K.** The badge goes by the mean
    temperature. In the wide dive the cube was at 632 K to 666 K when Zoom in was pressed; the place the page chose
    was at 656.1 K and the dive ended in molecules. A cell between 620 K and 650 K is refused there, with its
    reason.
(e) **"Their own temperature now: 616 K (so few molecules swing some kelvins around the cell's)"** for a cell at
    656.1 K. The six readings of the two dives lie 40 K under to 36 K over the cell's temperature. For 360 stiff
    molecules at 660 K the scatter is about 20 K, so "some kelvins" says too little at this heat; one reading,
    694 K, is over the range's own 690 K.
(f) **The range ends where the slider ends.** The faces' slider goes to 690 K and so does the range. With every
    face at 690 K the cells settle at 689.8 K to 691.4 K and pass 694.8 K on the way (trial, 9 cells a side), so
    at the slider's end a dive is refused for every cell over 690.0 K, with its reason. Runs at 700 K would give
    the range a margin; that is new work.
(g) Thin hot steam is refused where cooler steam is shown: steam at 650 K to 690 K under 1 kg/m3 (under 3 atm) is
    outside the fluid's range, while steam at 640 K and 0.005 kg/m3 is inside the steam's. The page's own rule,
    asked directly: steam at 660 K and 0.5 kg/m3 is refused ("No molecules are shown for this fluid"), steam at
    630 K and 0.005 kg/m3 is shown, and steam at 645 K and 30 kg/m3 is refused as steam (no run from 640 K to
    650 K).
(h) Older than the lead's edits, in every molecule view: the readout's first words still say "It is drawn by the
    kernel's heat clock ... The view is 27 cells across, each 1.86 nm wide" over a picture of molecules 2.97 nm
    wide.
(i) At 1280 x 800 the cube's nearest lower corner lies under the window's lower edge, and the molecule box's
    corner touches it (shots_wide/a_corner_crop.png, b_corner_crop.png). With the readout open the box is whole.
    Not read on main.
(j) My one sentence in the page's note, for the lead to keep or strike: "Supercritical water was started both
    from the liquid and from a gas, and both came to the same pressure." No check reads the note.

## Files (the worktree; nothing committed)

`git diff --stat`: 7 files changed, 117 insertions(+), 30 deletions(-).

    conformance/water_observatory/cube_port/README.md                                          | 23
    conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/atoms/check_runs.mjs | 16
    conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/atoms/runs.list      | 17
    conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/t_smoke_plants.mjs   | 26
    docs/water-cube/cube-molecules.js                                                          | 20
    docs/water-cube/index.html                                                                 | 16
    docs/water-cube/smoke.mjs                                                                  | 29

`git status --short`: the 7 above as " M", and 19 new files as "??":
`atoms/fluid_real.mjs`, `atoms/more/fluid_real.txt`, and 17 logs `atoms/runs/f_*.txt` (f_650_100_s, f_650_1300,
f_650_1_s, f_650_200, f_650_200_s, f_650_322, f_650_322_s, f_650_640, f_650_900, f_665_435, f_665_435_s,
f_690_1300, f_690_1_s, f_690_200_s, f_690_322, f_690_322_s, f_690_640), all under
conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/.

Whose edits: `cube-molecules.js` is the lead's alone. `index.html` is the lead's plus my one sentence in the note.
`smoke.mjs` is the lead's plus header comments of mine (items 7b and 7f); no code of mine. `check_runs.mjs` is
the lead's item 8 plus my two tests in it and its comment. `runs.list`, the 17 logs, `fluid_real.mjs` and its
log, the 7 new plants and the 4 mended ones in `t_smoke_plants.mjs`, and the README's edits are mine.

README of the cube port: the table of starts (a row for the fluid), the sentence and the table of ranges (a row
for the fluid), the sentence of what is not shown (water from 620 K to 650 K and steam from 640 K to 650 K; the
Supercritical scene's fluid was refused until 2026-12-27), the counts (69 starts, 3 long, 72 logs, eleven lines,
86 planted faults), the fluid's rule and its two hand-chosen bars, the table of runs (two rows), "What the runs
found" (a point for the fluid, with the model's pressure against real water's), the dives' table (the row of
2026-12-24 marked as read before the fluid's range, and a new row), and the tables of files. One sentence of the
lead's is narrowed: "Its rules hold no number chosen by hand" now reads "Its rules for the ices, the water and
the steam hold no number chosen by hand", since the fluid's rule holds two.

## Not done, and why

- The 18th run, a gas at 650 K and 640 kg/m3: the engine builds no gas that dense, and the page never asks for
  one.
- The whole list of 86 planted faults in one run: about 2.5 hours of one slot at the queue's pace today.
- (b) and (c) above: naming by pressure is a choice of words and of a rule, the lead's.
- A read of the engine for a hot floor under a low pressure (reachability of (b) on the page): the queue served
  this line's three jobs in 2.5 hours, and the dives came first.
- The ship-side records outside this worktree (below).

## Ship note

The gates' own words: "the runs behind the molecules: all lines hold" (`atoms/check_runs.mjs`); "water cube page:
all lines hold" (`docs/water-cube/smoke.mjs`); "every planted fault is caught on its own line"
(`t_smoke_plants.mjs fluid`, 7 plants).

Outside this worktree, for the lead (line numbers are main's at aba3622151):
- `engine/ci-gates.sh` 1591: "seven starts from the engine's cells" is eight, with the fluid of the hot, pressed
  scene. 1594: "the logs of the 55 runs" is 72. 1607: "79 in all" is 86. 1620: "the fifteen plants of the
  molecules" is nineteen (added: the fluid shown however hot, started at half its weight, begun from a gas however
  heavy, begun from the saved liquid however thin). 1625: "the ten plants of the runs' logs" is thirteen (added:
  the fluid's range past its runs, the weight that parts its two starts the state of no run, a fluid begun from
  the gas ending at another pressure).
- `standard/registry/page.water_cube.json` 53 and 337 quote "79 of 79 ... in one run of all on the final files";
  327 gives the plants by kind; 393 says "the logs of the 55 runs". 86 of 86 is true only after one run of all.
- `engine/kernel/PAGE_RESULTS.md` is quoted with its digest and stays byte for byte; it says 76 lines and 79 of
  79. The gate now has 78 lines and the list 86 plants: a new results text carries those.
- Issue #553 says 18 runs; 17 ran.

What the register can say: the page shows the molecules of the one fluid over the critical point from 650 K to
690 K and 1 to 1,300 kg/m3, begun from the saved liquid at 322 kg/m3 or more and from a gas under that; 17 runs
stand behind the range; at four states a box begun from the liquid and a box begun from a gas come to one pressure,
1.3 errors apart at the most. Not claimed: that the model's fluid is real water's (the model presses 0.90 to 1.45
of real water's pressure at the runs' states, 1.27 at the scene's 665 K and 435 kg/m3); any molecules over 690 K.

One slip of mine to name: one `git show` of a file of the reference tree (wt/tip), which reads and changes
nothing; the rule there is no git at all.
