# Line zoom: the page's molecule view on supercritical water (a task of #553)

Worktree: /tmp/claude-0/s/584917408965/scratchpad/wt/page (uncommitted, nothing staged, no commit made).
Scratch: /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/zoom (logs/, trial1/, shots_phone/, shots_wide/,
shots_tree/).

State at this edit (22:25 UTC): steps 1 to 4 green; the phone dive is done and its pictures were looked at.
WAITING IN THE QUEUE AT THIS EDIT, NOT BEGUN: the wide dive, the dive by the tree's own program, and the run of
the fluid's seven planted faults on the final files (the last change to `check_runs.mjs` and the seventh plant
came after the plant runs A and B below).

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
   ice's, is 44 characters and fits. Not mended: the words and the pill's style are the lead's.

## Steps

| step | state |
|---|---|
| 1. runs into `atoms/runs.list`, logs into `atoms/runs/` | done: 17 lines appended (69 in the list), 17 logs copied (72 logs with the 3 long ones) |
| 2. `node check_runs.mjs` | green: 11 of 11 lines, item 8 included |
| 3. README of the cube port | done (see "Files") |
| 4. `node docs/water-cube/smoke.mjs` | green: 78 lines ok, "water cube page: all lines hold", exit 0, 89 s beside a full queue |
| 5. the dive in Chromium | phone done and looked at; wide and the tree's program wait in the queue at this edit |
| 6. report | this file |

## Tests (bar, reading, pass or miss)

| test | bar | reading | |
|---|---|---|---|
| `node atoms/check_runs.mjs` on the final files | every line ok, exit 0 | 11 of 11 lines ok, "the runs behind the molecules: all lines hold" | pass |
| its item 8, the one fluid | the four corners (650 K and 690 K by 1 and 1,300 kg/m3) are runs begun as the page's `startOf` begins them; 322 kg/m3 begun from both at 650 K and at 690 K; at least 4 states begun from both; each pair under 3 errors apart | corners among 17 runs; 322 from both at both ends; 4 states; 1.3 errors apart at the most | pass |
| `node docs/water-cube/smoke.mjs` (logs/smoke_1.txt) | every line ok, exit 0 | 78 of 78 lines ok, exit 0, 89 s; the clean copy passes again in the plant runs A and B | pass |
| six planted faults of the fluid, by the tree's `t_smoke_plants.mjs fluid` (run A, logs/plants_a.txt) | each fails the check on its own line | 6 of 6, each with 1 line failed, "every planted fault is caught on its own line", exit 0 | pass |
| the four planted faults mended after the lead's edits (run B, logs/plants_b.txt) | each fails the check on its own line | 4 of 4, each with 1 line failed, exit 0 | pass |
| the seventh plant of the fluid (begun from the saved liquid however thin) and its mirror, by `check_runs.mjs` alone on a copy (logs/runplants2_trial.txt) | item 8 fails | item 8 fails for each: "no run from the liquid at 650 K and 1 kg/m3, as the page begins it" | pass |
| the fluid's seven plants on the final files (run C, logs/plants_c.txt) | each fails the check on its own line | WAITING IN THE QUEUE AT THIS EDIT | |
| every plant of the list still plants (trial1/plants_dry.mjs, logs/plants_dry.txt; the check not run) | each of the 86 edits finds its text | 86 of 86 | pass |
| the dive at a phone's size, 390 x 844, device scale factor 2 (logs/dive_phone.txt) | the Supercritical scene's dive ends in molecules, with no page error | "MOLECULES OF SUPERCRITICAL WATER" 315 s after the page opened, 360 molecules, no console error, no page error | pass |
| the dive wide, 1280 x 800, device scale factor 2 | the same | WAITING IN THE QUEUE AT THIS EDIT | |
| the dive by the tree's `t_zoom.cjs`, 1000 x 760 | the same | WAITING IN THE QUEUE AT THIS EDIT | |
| three reads of the cube's engine (trial; logs/sc_9_665_260.txt, sc_9_690_1.txt, sc_9_690_100.txt) | the fluid the scene makes lies inside the range | 434 to 546 kg/m3 at 664.8 to 665.2 K (inside); with every face at 690 K, 463 to 532 kg/m3 (inside) at 689.8 to 691.4 K (partly over the range's 690 K) | pass for the scene; see "What reads wrongly" (h) |

Not run: the whole list of 86 planted faults (about 90 s each beside a full queue). For the lead:
`node t_smoke_plants.mjs` beside the engine's sources, or in shares `node t_smoke_plants.mjs "" 1/3` and so on.

## Numbers (how each was got)

| what | value | how |
|---|---|---|
| runs added to `atoms/runs.list` | 17 (69 in the list, 72 logs with the 3 long ones) | the lead's list less `f_650_640_s`, which never ran |
| lines of `check_runs.mjs` | 11 of 11 ok | `node atoms/check_runs.mjs` in the worktree |
| states of the fluid begun from both sides | 4; 1.3 errors apart at the most | item 8's own line: 665 K and 435 kg/m3, 359 ± 5 atm from the liquid and 382 ± 17 from the gas; 650 K and 322, 261 ± 4 and 257 ± 3; 650 K and 200, 211 ± 3 and 214 ± 3; 690 K and 322, 377 ± 8 and 370 ± 7 |
| lines of the page's gate | 78 of 78 ok, exit 0, 89 s beside a full queue | `node docs/water-cube/smoke.mjs` through the queue (logs/smoke_1.txt) |
| planted faults in the list | 86 (79 on main) | `t_smoke_plants.mjs`: 7 added for the fluid, 4 mended |
| the model's pressure over real water's at the runs' states | 0.896 to 1.446; 1.265 from the liquid and 1.330 from the gas at the scene's 665 K and 435 kg/m3 (365 atm and 384 atm for real water's 289 atm) | `node atoms/fluid_real.mjs` (in the tree; IAPWS-95 by `k5/iapws95.mjs`), log `atoms/more/fluid_real.txt` |
| the scene's fluid in the cube's engine, 9 cells a side | one fluid in all 729 cells from 90 s after the second step; at 300 s 434 to 546 kg/m3, 664.8 to 665.2 K, 289 to 379 atm | trial, logs/sc_9_665_260.txt |
| every face at 690 K, the slider at 1 atm and at 100 atm | every cell ends at 463 to 532 kg/m3, 689.8 to 691.4 K, 413 to 505 atm; 694.4 K at the most on the way; the cube's badge never says SUPERCRITICAL FLUID | trial, logs/sc_9_690_1.txt and logs/sc_9_690_100.txt |
| real water's pressure at the range's thin end | 2.95 atm at 650 K and 1 kg/m3; 218 atm is 185 kg/m3 at 650 K, 133 kg/m3 at 665 K and 107 kg/m3 at 690 K | trial with the tree's `k5/iapws95.mjs`, by bisection |
| the phone dive | badge SUPERCRITICAL FLUID 182 s after the page opened; molecules by 315 s; 360 molecules in a box 2.86 by 2.97 by 2.80 nm; the cell under 331 atm, 454 kg/m3, 673.1 K; 1.47 to 1.53 hydrogen bonds a molecule, the largest piece 91% to 93%, 2% to 4% alone, 0.21 to 0.27 ps a second at three readings; no page error | logs/dive_phone.txt (trial1/shot2.mjs, Chromium on the software renderer) |
