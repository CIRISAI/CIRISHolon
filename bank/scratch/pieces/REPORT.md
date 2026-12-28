# Line pieces: the small pieces heard on kept places (issue #551; tasks 1, 4, 5 of report electrons)

State at 00:05 UTC on the next day: the gate is green (nine tests); eighteen boxes stand (480 frames); the table is read. The queue is full: its four slots are held and six jobs wait, the oldest first. This line's one job (`last.sh`) is the fifth by age and has waited over an hour. When it runs (about 32 min of a slot) it adds a last section to this file by itself: 1,440 more waters for the arms answering all at once, then the arms' words and the forming's doubt on the second batch of boxes. Rows that wait for it say so.

Every number here is on trial (computed outside the tree). This line has no worktree: nothing is added to the tree.
No number is chosen against measured water, and none is compared with it. Everything is classical, places at 294.7 K.

## The answer in short
1. The places stand: 18 boxes of law 7 between walls at three densities, 480 kept frames. A reader hears any piece on them.
2. The trial's errors were some five times too small (it took frames as apart and the density as exact). Its centres hold.
3. W15's pairs raise law 7's density at one pressure by 0.31 ± 0.06 %. The places keep 0.19 of their push at still places.
4. The rule of at least three shows in the density. A table of pairs for the arms keeps −37 ± 11 MPa. Two pair pulls
   answered together take +27 ± 4 MPa back with only +0.017 kJ/mol. The answer to all pair pulls at once keeps −10 ± 14 MPa.
   Past three, the pair pulls add −0.0045 kJ/mol and −0.6 ± 0.2 MPa. With the triples' own pulls, four waters and more add
   −0.03 ± 0.02 kJ/mol; their push kept is not resolved (+46 ± 29 MPa on 720 waters), and first order does not hold them.
5. The forming's own doubt of law 7 is ± 0.32 % of the density at one pressure; the triples carry ± 0.29 % of it.
   The small pieces not in law 7 that are resolved sum to +0.47 ± 0.07 %: the same size as the forming's doubt.
6. W15's pairs enter the walk by a forming alone. Law 7's map formed with the rule's word in its pairs' rows reads the rule's
   own on every kept frame within 4e-5 kJ/mol a molecule, and the kernel walks under the new record (`record_w15.bin`).
   Its own walk between the walls is one command (`chainR.sh`); the queue was full, and it is not run.

## What is built (all in this folder)
| file | what it does |
|---|---|
| `box.mjs`, `chainA.sh`, `chainB.sh`, `chainC.sh` | law 7 (kernel_s5s.wasm, classical, bath 300 K, 5 fs, every look whole), 600 waters between walls, a frame every 0.5 ps |
| `lib.mjs`, `read.mjs` | the reader: any piece as a line a frame; mean, slope in ln rho, push kept, density's move, push at still places, second order |
| `hear_w15.mjs`, `say_w15.mjs`, `w15rule.py`, `say_rule.mjs` | W15's pairs by the rule from 156 pairs, with the rule's own doubt (each pair left out in turn) |
| `hear_arms.mjs`, `arms_job.sh`, `sum_arms.mjs` | the arms' words of pairs (P1) and triples (W3, O), every pair pull at once (R3), the rest shape moved (D), by S4r's numbers |
| `tworule.py` | two waters' arms at once: a rule of two numbers on the 140 solved pairs (70 twins) of the earlier trial |
| `four_mid.py`, `nearslope0.mjs`, `four_read.mjs` | the arms answering every pair pull and own pull at once, by the earlier trial's forms (Python, trial only) |
| `doubt.mjs`, `doubt_read.mjs` | law 7 formed 30 times without one fold of its rows (`doubt_records.bin`), each heard on every kept frame |
| `hear_own.mjs`, `drift.mjs`, `halves.mjs`, `walls.mjs`, `walls_arms.mjs` | the boxes' own readings: the walls' push (its slope is the stiffness), law 7's energy, the drift, the walls' test |
| `hear_record.mjs` | a newly formed record of law 7's numbers heard as a piece: its energy less law 7's, before any walk of it |
| `form_rule.mjs`, `whole_rule.mjs` | law 7's map formed with a rule of the pairs' sums added to its pairs' rows: a new record (`record_w15.bin`, `record_w15_two.bin`); the rule heard on the whole box beside the record's piece |
| `walk_record.mjs`, `t_boxrec.mjs`, `chainR.sh`, `walk_read.mjs` | a walk under a new record: `box.mjs` takes the record's file; the chain of six boxes a set between law 7's walls; its reader beside law 7's boxes |
| `gate.mjs` | the gate, nine tests, each with a planted fault |
| `table.mjs`, `finish.sh`, `report.py` | the table and this report |

## How a piece is heard (task 2)
A small piece du adds dA(T, rho) = <du> over law 7's own places at that density (first order). The push it keeps is
n d<du>/d ln rho (n = 56.17 MPa a kJ/mol at 1.0119 g/cm3). The density at one pressure moves by −dp/K, K = 2,330 ± 100 MPa
(law 7's sheet, classical). The push at still places is −(n/3) d du/ds under a spread s of every oxygen's line (± 0.004).
The middle half's density wanders by 1.2 to 1.5 % a frame within its box, and the boxes of one set stand 0.5 to 0.9 % apart
(`wander.mjs`). The boxes run from 1.002 to 1.076 g/cm3. So every box is a point with its own density X (the
mean of ln rho of the layer of the middle 300 oxygens), and the fit is u = a + b (X − x0) + f dx over the frames, dx a frame's
own offset. b is the slope kept; f is what a quick squeeze answers. Errors leave each box out in turn. A second fit with
(X − x0)^2 says whether the line is straight. Second order is −n var(u of a frame)/2kT: where it is small beside the mean,
first order is the piece and the sheet can carry it; where it is not, only a walk hears the piece.
`node read.mjs FILE.jsonl` reads any file of lines {box, q, u: {piece: kJ/mol a molecule}, s: {piece: its slope in the spread}}.

## Tests (the gate: `node gate.mjs` prints "gate pieces: ok (9 tests, each with its planted fault caught)")
| test | bar (written before the run) | read | pass | planted fault, caught |
|---|---|---|---|---|
| G1 the reader finds a planted slope | within 3 of its errors of −0.2500 kJ/mol; 56.17 MPa a kJ/mol | −0.2252 ± 0.0144 (480 frames of 18 boxes); 56.17 | pass | densities mirrored: slope +0.2394 |
| G2 W15's pairs on the trial's own box | −0.2465 kJ/mol and −41.8 MPa within 0.0002 and 0.2 | −0.2465, −41.8 | pass | a pair whole to each water: −0.4930 |
| G3 a sixth power's slope under the spread | −6.000 times the sum within 0.002 | within 9.0e-4 on 480 frames | pass | a spread of two axes: −4 |
| G4 the arms' words on the trial's own frame | the trial's own line within 1e-9 kJ/mol | 2.2e-16 | pass | neighbours cut at 13 bohr: 7.7e-3 off |
| G5 law 7 formed whole; a kept frame's energy | 0 bytes of the record apart; the walk's energy within 0.001 kJ/mol | 0 bytes; −45.05526 for −45.05532 kJ/mol | pass | the densest set's walls: 1.527 off |
| G6 the jackknife's doubt | equals the mean's standard error within 1e-12 | 0.816468 both | pass | the factor (g − 1)/g left out |
| G7 a new record heard from a file | the record without fold 0, through a file, reads the doubt's own line on three frames within 1e-9 kJ/mol; law 7's own reads 0 | 0.0e+0; 0.0e+0 | pass | the record without fold 1 for fold 0: 6.1e-2 off |
| G8 the map's pairs' lines hold W15's rule | law 7's map formed with W15's rule added to its pairs' rows reads, on three kept frames, law 7's energy and the rule's own within 1e-4 kJ/mol a molecule | 9.7e-6, 1.2e-5, 8.8e-6 | pass | the rule of two waters' arms counted in the rule and not in the record: 3.1e-2 off |
| G9 a record's walk read beside law 7's | law 7's zero boxes of seeds 3 to 5 with 20 MPa planted on their walls' push, read beside seeds 0 to 2: +20 MPa within 3 of the reading's errors | +21.7 ± 3.6 MPa | pass | the two sides changed places: −21.7 MPa |
| the walls do not reach the middle half (`walls.mjs`) | W15's pairs, the inner 150 less the outer 150 of the middle half: zero within 2 errors at 1.0119 g/cm3 and in its slope | −0.0010 ± 0.0016 kJ/mol (0.7); slope +0.008 ± 0.037 (0.2): +0.2 ± 1.0 MPa on the push kept | pass | the 150 at the walls for the outer 150: −0.036 kJ/mol, 16 errors |
| the same for the arms, the densest set (`walls_arms.mjs`) | P1, W3 + O, the answer to every pair pull, W3 + R3: the inner 150 less the outer 150, each zero within 2 errors (6 boxes, 6 frames a box) | +0.007 ± 0.007 (1.0); +0.016 ± 0.011 (1.5); +0.006 ± 0.011 (0.6); −0.0004 ± 0.0076 (0.1) kJ/mol | pass | the 150 at the walls for the outer 150: −0.254 ± 0.019, 14 errors |
| the places do not drift (outside the gate) | a box's second half less its first within 2 errors, for the layer's ln rho | −0.59 ± 0.28 %: 2.1 errors | miss | |
| the same for law 7's energy and the walls' push | within 2 errors | −0.021 ± 0.030 kJ/mol; +0.7 ± 2.5 MPa | pass | |
| errors under half of the trial's (report electrons) | W15 ± 0.025 %, arms' pairs ± 0.15 %, triples ± 0.25 % | ± 0.06, ± 0.48, ± 0.77 % (on the first batch of boxes) | miss | |

The drift's miss, read: the middle half thins by 0.6 % through the first 10 ps kept, in both batches (10 ps kept: −0.64 ± 0.37 %;
20 ps kept: −0.49 ± 0.41 %). Every box is read at its own density, and a frame's offset has its own slope, so the thinning is
in the fit. Read from the first halves and from the second halves apart, each piece's push kept agrees within 1.7 of its errors
(W15: −8.8 ± 1.6 and −5.3 ± 1.3 MPa; `halves.mjs`).

## The places (task 1)
Eighteen boxes of 600 waters, 22.9 A wide, between walls (springs of 40 kJ/mol/A2 on a molecule's centre): six seeds at each
of three wall distances (35.65, 32.91, 31.69 A). Seeds 0 to 3 keep 10 ps, seeds 4 and 5 keep 20 ps; 8 ps at 300 K go before.
480 frames, a frame every 0.5 ps, 22 MB.
| set | the middle half, g/cm3 | walls push, MPa | law 7's energy, kJ/mol | places at, K |
|---|---|---|---|---|
| zero | 1.0197 ± 0.0038 | 15.6 ± 1.6 | −45.547 | 294.8 |
| mid | 1.0452 ± 0.0024 | 79.6 ± 1.9 | −45.625 | 294.6 |
| hi | 1.0698 ± 0.0020 | 126.8 ± 2.3 | −45.638 | 294.7 |

The walls' own stiffness, the slope of their push in ln rho over the boxes, is 2,175 ± 249 MPa, beside the sheet's 2,330 ± 100.

## The table (task 5), at 1.0119 g/cm3, classical, places at 294.7 K
Errors: the places' (boxes left out in turn), then the rule's own where a rule stands. "Share kept" is push kept over still.
"Bend" is the curve's second number in its own errors. The last column is the answer to "the walk or only the sheet".
| piece | in law 7 | energy, kJ/mol a molecule | push kept, MPa | density at one pressure, % | at still places, MPa | share kept | second order, kJ/mol | bend, errors | frames, boxes | enters |
|---|---|---|---|---|---|---|---|---|---|---|
| W15's pairs, the inner electrons and the light | no | −0.2398 ± 0.0012 ± 0.0019 | −7.1 ± 1.5 ± 0.3 | +0.31 ± 0.06 ± 0.01 | −38.1 ± 0.2 ± 0.3 | 0.19 | −0.0014 | -0.3 | 480, 18 | the walk by a new forming (the record stands); the sheet holds it too |
|   of it the inner electrons | no | −0.3025 ± 0.0013 | −9.3 ± 1.6 | +0.40 ± 0.07 | −41.8 ± 0.2 | 0.22 | −0.0017 | -0.3 | 480, 18 |  |
|   of it the light | no | +0.0669 ± 0.0001 | +2.0 ± 0.1 | −0.08 ± 0.01 | +2.8 ± 0.0 | 0.70 | −0.0000 | 0.1 | 480, 18 |  |
| the arms' words of pairs | yes | −1.2969 ± 0.0079 | −36.7 ± 11.1 | +1.58 ± 0.48 | −94.0 ± 0.7 | 0.39 | −0.0383 | -0.5 | 240, 12 | in the walk |
| the arms' words of triples | yes | −1.2618 ± 0.0153 | +12.9 ± 17.9 | −0.55 ± 0.77 | −202.0 ± 2.5 | -0.06 | −0.1408 | -1.4 | 240, 12 | in the walk |
|   of them two pair pulls together | yes | +0.0174 ± 0.0031 | +27.2 ± 3.8 | −1.17 ± 0.17 | +14.7 ± 0.5 | 1.85 | −0.0219 | -1.0 | 240, 12 |  |
|   of them the own part | yes | −1.2793 ± 0.0126 | −14.3 ± 14.7 | +0.61 ± 0.63 | −216.7 ± 2.1 | 0.07 | −0.0935 | -1.0 | 240, 12 |  |
| the arms, the answer to every pair pull at once | but for R3 | −1.2839 ± 0.0104 | −10.2 ± 13.9 | +0.44 ± 0.60 | −79.7 ± 1.0 | 0.13 | −0.0722 | -0.9 | 240, 12 | the walk: one answer a water in the stead of two words |
|   of it past two pulls together | no | −0.0045 ± 0.0001 | −0.6 ± 0.2 | +0.03 ± 0.01 | −0.4 ± 0.0 | 1.75 | −0.0000 | 1.8 | 240, 12 | neither needs it alone; it comes with the one answer |
| the arms, the rest shape moved (pair pulls) | no | +0.0482 ± 0.0001 | +0.4 ± 0.1 | −0.02 ± 0.00 | −0.8 ± 0.0 | -0.46 | −0.0000 | -0.1 | 240, 12 | the sheet for the energy; the walk at the next forming of the words |
| two waters' arms at once | no | −0.0283 ± 0.0001 ± 0.0038 | −3.6 ± 0.2 ± 0.4 | +0.15 ± 0.01 ± 0.02 | −6.3 ± 0.0 ± 0.8 | 0.57 | −0.0001 | 0.1 | 480, 18 | the walk by a new forming (the record stands); the rule is rough |
| law 7's map formed with W15's rule in its pairs' rows (the whole box) | a new record | −0.2308 ± 0.0008 | −7.1 ± 1.0 | +0.30 ± 0.04 | n/a | n/a | −0.0014 | 0.1 | 480, 18 | record_w15.bin, ready to walk |
|   the same with the rule of two waters' arms beside it | a new record | −0.2578 ± 0.0010 | −10.0 ± 1.2 | +0.43 ± 0.05 | n/a | n/a | −0.0017 | 0.0 | 480, 18 | record_w15_two.bin, ready to walk |
| the arms, every pair and own pull at once, past the words | no | −0.0338 ± 0.0229 | +46.1 ± 29.2 | −1.98 ± 1.26 | −15.5 ± 5.1 | -2.97 | −0.0123 | 1.5 | 36, 12 | the walk alone: first order does not hold it |
| the forming's own doubt, a fold of pairs and of triples left out | | ± 0.0676 | ± 7.4 | ± 0.32 | | | | | 320, 14 | the sheet's own error; new triples lower it |
|   a fold of the pairs alone | | ± 0.0466 | ± 2.3 | ± 0.10 | | | | | 320, 14 |  |
|   a fold of the triples alone | | ± 0.0461 | ± 6.7 | ± 0.29 | | | | | 320, 14 |  |

## What the readings say
1. **The trial's errors were too small.** The trial took its frames as apart and its density as exact. The boxes of one
   set stand 0.5 to 0.9 % apart in the middle half's density, so every box is one point. On 480 frames
   W15's pairs read +0.31 ± 0.06 % of the density, where the trial said +0.24 ± 0.05 on 32 frames: with fifteen times the
   frames the error is no smaller, so the trial's was understated some five times. The bar "errors under half of the
   trial's" is missed for every piece. The centres agree with the trial's.
2. **W15's pairs** (not in law 7): −0.240 ± 0.001 ± 0.002 kJ/mol; the push kept −7.1 ± 1.5 ± 0.3 MPa of −38.1 at still places
   (share 0.19); the density +0.31 ± 0.06 ± 0.01 %. The inner electrons give +0.40 ± 0.07 %, the light −0.08 ± 0.01 %.
   Second order is −0.0014 kJ/mol and the line is straight: first order is the piece, and the sheet can carry it.
3. **The arms' words** (in law 7), for their size: pairs −1.297 kJ/mol, −37 ± 11 MPa kept of −94 still; triples −1.262 kJ/mol,
   +13 ± 18 MPa kept of −202 still (240 frames of 12 boxes; the second batch is in the queue).
4. **The rule of at least three, by the pair pulls.** A water's answer is no straight line in its pull, so no table of pairs
   holds it. The table of pairs (P1) keeps −37 ± 11 MPa. Two pair pulls answered together (W3, three waters) hold only
   +0.017 ± 0.003 kJ/mol and keep +27 ± 4 MPa: 1.2 ± 0.2 % of the density. The answer to every pair pull at once keeps −10 ± 14 MPa.
   Past three (R3, not in law 7): −0.0045 ± 0.0001 kJ/mol; −0.6 ± 0.2 MPa kept; +0.03 ± 0.01 %.
   One answer to the summed pair pulls is P1 + W3 + R3 by construction: the words of pairs and the triples' pair-pull part
   are one answer a water, and R3 comes with it at no cost.
5. **The rule of at least three, with the triples' own pulls** (the earlier trial's forms, formed on its 482 solved triples;
   arm slopes left out 0.36 of 2.05, eighths by twin). On 720 waters of the kept places four waters and more
   add −0.034 ± 0.023 kJ/mol a molecule at 1.0119 g/cm3 (the mean over the three sets is −0.005 ± 0.011; by set −0.024 ± 0.021,
   −0.017 ± 0.018, +0.025 ± 0.015) and −15.5 ± 5.1 MPa at still places. The trial's 720 waters said −0.032 ± 0.010 and −11 ± 3:
   they stood on six frames of another box, a slab 23 A thick with every molecule taken, its surfaces with it.
   The push kept reads +46 ± 29 MPa: not resolved. A water's own scatter is 0.30 kJ/mol, so second order (−0.012 kJ/mol) is as
   large as the mean: first order does not hold this piece, and only a walk that answers the sum hears it.
   1,440 more waters, of the inner 150 at the two end sets, wait in the queue.
6. **Two waters' arms at once** (not in law 7): a rule of two numbers (0.02456 c4 − 0.02326 R4 kJ/mol a pair) on 70 solved
   twins reads −0.028 ± 0.004 kJ/mol, −3.6 ± 0.2 ± 0.4 MPa kept of −6.3 ± 0.8 still, +0.15 ± 0.01 ± 0.02 %. The rule is rough:
   it leaves half of the twins' rms out, and on its own draw it reads 0.014 ± 0.009 kJ/mol and 2.7 ± 1.0 MPa short of the
   solved sum (−0.052 ± 0.016 kJ/mol, −6.0 ± 1.8 MPa at still places, 140 pairs).
7. **The rest shape moved** (pair pulls; not in law 7): +0.0482 ± 0.0001 kJ/mol; +0.4 ± 0.1 MPa kept; −0.02 ± 0.00 %.
8. **The forming's own doubt** (task 4): law 7 formed without one fold of its rows, ten times, each heard on 320 frames of 14 boxes.
   The density at one pressure: ± 0.32 % (jackknife); the triples ± 0.29 %, the pairs ± 0.10 %. The energy:
   ± 0.068 kJ/mol a molecule. The push kept: ± 7.4 MPa. The trial's bar was ± 0.2 % for new twins to be worth their
   cost: the triples are over it. The places' own noise in a fold's reading is ± 0.3 MPa: the doubt is the forming's.
   First order holds for every fold: second order is −0.0002 to −0.0004 kJ/mol beside changes of up to 0.04 kJ/mol, and each
   line is straight (bends within 0.8 of their errors). The folds are heard on the whole box, the walls' layers with it.
9. **Together.** The pieces not in law 7 that first order resolves move the density at one pressure by
   +0.31 (W15) +0.15 (two waters' arms) +0.03 (R3) −0.02 (the rest shape) = +0.47 ± 0.07 %.
10. **W15's pairs in the walk** (a forming on trial). Law 7's map is formed anew with the rule's word added to every pair's row
   (`form_rule.mjs`, 9 s of a processor; 2,931 of the record's 25,376 bytes change). The new record's energy less law 7's is
   the rule's own on every one of the 480 kept frames: 4.6e-6 kJ/mol a molecule apart in the mean, 3.8e-5 at the furthest
   (`whole_rule.mjs`). The pairs' lines of the law hold W15's word with no new function. Heard as a piece on the whole box the
   record reads −0.2308 ± 0.0008 kJ/mol a molecule, −7.05 ± 0.97 MPa kept and +0.30 ± 0.04 % of the density: the middle
   half's reading again (−7.1 ± 1.5 MPa). The kernel walks under the record: a box between the walls keeps −45.09511 kJ/mol
   where the record laid anew reads −45.09514, and the record less law 7 is −0.23016 for the rule's −0.23017 (`t_boxrec.mjs`).
   With the rule of two waters' arms beside it the record reads −0.2578 ± 0.0010 kJ/mol, −10.0 ± 1.2 MPa and +0.43 ± 0.05 %
   (6.1e-5 kJ/mol from the two rules at the furthest frame). The record holds a rule's word from 156 pairs, and no solved
   word of the map's own pairs: it is for a trial walk. Line w15's brief reads a triple's share of W15 on the nearest of 104
   near triples: −0.007 kJ/mol beside its third of −8.5 kJ/mol.

## Each number, how it was got
| number | value | how |
|---|---|---|
| a set's density | 1.0197, 1.0452, 1.0698 g/cm3 | the middle 300 oxygens' layer, mean over frames and boxes; error over 6 boxes |
| the walls' stiffness | 2,175 ± 249 MPa | `read.mjs heard/own.jsonl`: slope of the walls' push in ln rho, 18 boxes, boxes left out in turn |
| n | 56.17 MPa a kJ/mol | 1.0119 g/cm3 over 18.015 g/mol |
| K | 2,330 ± 100 MPa | law 7's sheet (classical, 300 K); its error is not carried into the moves' errors |
| W15's pairs | −0.2398 ± 0.0012 ± 0.0019 kJ/mol; −7.11 ± 1.46 ± 0.35 MPa | `hear_w15.mjs`, `say_rule.mjs w15rule.json`; 480 frames; the rule's doubt by 156 pairs left out in turn |
| the arms' words | the table | `hear_arms.mjs` (S4r's record: r_pull, r_answer, r_third), the 300 waters of the middle half a frame; spreads on the first batch |
| two waters' arms | −0.0283 ± 0.0001 ± 0.0038 kJ/mol | `tworule.py` on the trial's 70 solved twins; `say_rule.mjs tworule.json`; 480 frames |
| four waters and more | the table | `four_mid.py`: 20 waters of the middle half a frame; `four_read.mjs`; `read.mjs heard/four.jsonl` |
| the forming's doubt | ± 0.32 % | `doubt.mjs`: fold = a unit's index mod 10 (a twin stays whole); `doubt_read.mjs`; sqrt(9/10 sum of squares) |
| cost, the arms' words | 2.70 s of a processor a frame with two spreads | median of five processes (2.62 2.67 2.70 2.70 2.73) |
| cost, W15's pairs | 1.33 s for 16 frames | median of five processes (1.31 1.31 1.33 1.33 1.36) |
| cost, the forming's doubt | 8 s a forming; 0.04 s a frame a law | one run each |
| cost, a new record heard | 27 s of a processor for 480 frames | one run (`hear_record.mjs` on the record without fold 4 of the triples: +4.12 ± 0.30 MPa kept) |
| W15's pairs in the map's pairs' lines | −0.2308 ± 0.0008 kJ/mol; −7.05 ± 0.97 MPa; +0.303 ± 0.044 % | `form_rule.mjs record_w15.bin w15rule.json`, then `hear_record.mjs`: the whole box, 480 frames of 18 boxes |
| the record less the rule | 4.6e-6 in the mean, 3.8e-5 kJ/mol a molecule at the furthest of 480 frames | `whole_rule.mjs`: every pair under 9 A of the whole box |
| cost, a forming with a rule | 9 s of a processor | one run (`form_rule.mjs`) |
| cost, a box walked | 204 to 246 s of a processor for 10 ps kept; 306 to 377 s for 20 ps kept | `boxes.log`, 18 boxes |
| cost, the gate | 10 s | one run |
| cost, the arms all at once | 2.9 s a water with three spreads, 1.0 s without | `four_A.log`, `four_B.log` |

## What is not done, and why
1. **The triples' own pull is not formed in the kernel.** This line has no worktree. The arms answering all at once are heard
   with the earlier trial's forms in Python. S4r forms the pair pull and the own word; the own pull's slopes stand only on
   the 482 solved triples (rows4r.bin, part `own`).
2. **The push kept by four waters and more is not resolved**, and first order does not hold that piece (item 5 above).
3. **Four waters past the law's answer** (ten clusters): its numbers are not at hand. Looked for under the scratch by file name
   and by text; only the summary (−0.02 ± 0.02 kJ/mol, −7 ± 3 MPa) stands, in DELTAS.md, S5S_RESULTS.md and the issue's text.
4. **The rest shape moved in the triples' own word** (+0.044 kJ/mol in the trial) is read by row programs, not on places.
   The pair pulls' part keeps +0.4 ± 0.1 MPa.
5. **The bar "errors under half of the trial's"** is missed: the trial's errors were understated.
6. **The drift's bar** is missed by a hair (2.1 errors for 2).
7. **The record's own walk between the walls is not run.** It is the direct reading of the push W15's pairs keep: six boxes a set,
   204 to 246 s of a processor a box, each through the queue (`chainR.sh record_w15.bin w15 zero`, full paths), read by
   `node walk_read.mjs w15 -0.1255 0.0173`. The reader's forecast at the first set is −7.1 ± 1.0 MPa on the walls' push. Six boxes
   of the record beside law 7's six read it to about ± 2.5 MPa (G9 reads ± 3.6 on three boxes a side). The queue was full.
   The record holds a rule's word, so the walk is the lead's to call.
8. **Waiting in the queue when this was written** (`last.sh`, one job, process 15279): 1,440 waters of the inner 150 at the two end
   sets for the arms all at once; the arms' words on the six boxes of the second batch; the forming's doubt on its last four boxes.
   It ends with `late.sh`: the readings again, a last section of this file, and the words "last ended" in `train.log`.
   Where no such words stand and no such process runs, the job is one command:
   `(setsid nohup /tmp/claude-0/s/584917408965/scratchpad/bin/slot bash /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces/last.sh > /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/pieces/last.out 2>&1 < /dev/null &)`.
   A background waiter for the doubt's log was stopped by the harness at its time limit; nothing of the doubt was lost.

## Ship note
- Files added or changed in a worktree: none. This line has no worktree; all of it stands in this folder.
- The gate's own words: `gate pieces: ok (9 tests, each with its planted fault caught)`.
- What the register should say (on trial; text in the tree's style):

  > Law 7's small pieces are heard on law 7's own kept places: 18 boxes of 600 waters between walls, 480 frames,
  > classical, places at 294.7 K, read at 1.0119 g/cm³. Every box is one point with its own density. The push a
  > piece keeps is the number density times the slope of its mean energy in the logarithm of the density.
  > W15's pairs hold −0.240 ± 0.002 kJ/mol a molecule. They push −38.1 ± 0.4 MPa at still places. The places
  > keep −7.1 ± 1.5 MPa of it. The density at one pressure rises by 0.31 ± 0.06 %.
  > The arms' words of pairs keep −37 ± 11 MPa. Two pair pulls answered together keep +27 ± 4 MPa. The answer
  > to every pair pull at once keeps −10 ± 14 MPa.
  > Law 7 formed ten times, each without one fold of its rows, moves the density at one pressure by ± 0.32 %.
  > The triples carry ± 0.29 % of it and the pairs ± 0.10 %.
  > Law 7's map formed with W15's rule in its pairs' rows holds the rule within 0.00004 kJ/mol a molecule on each
  > of the 480 kept frames.

- What the statements should say:

  > A small piece of the law moves the logarithm of the liquid's density at one pressure by the push it keeps
  > over the stiffness, with the other sign.
  > The push kept is the number density times the slope of the piece's mean energy on the law's own places in the
  > logarithm of the density.
  > The push at still places is no measure of it: the places keep 0.19 of W15's pairs' push at still places.
  > The arms' answer is no straight line in the pull. A table of pairs keeps −37 ± 11 MPa at 1.0119 g/cm³
  > and 294.7 K.
  > The answer to every pair pull at once keeps −10 ± 14 MPa. A water answers the sum of at least three.

## For the lead
1. **W15's pairs**: +0.31 ± 0.06 % in density at one pressure, by first order. The sheet can carry it now. The walk
   carries it by a forming alone: the pairs' lines hold the rule's word within 4e-5 kJ/mol a molecule on the kept places
   (G8), `record_w15.bin` stands and the kernel walks under it. The solved words of line w15's pairs enter the map's rows
   the same way (`form_rule.mjs` adds a word to a row's step). The record's own walk between the walls is not run.
2. **New triples**: the forming's doubt (± 0.32 %) is the triples' (± 0.29 %). It is as large as every resolved small piece
   together (+0.47 ± 0.07 %). More twins of triples lower it; more pairs do little (± 0.10 %).
3. **One answer a water** (a proposal; not built, not tested in a walk). Two collapses, each with its evidence here.
   (a) The words of pairs and the triples' pair-pull words are one thing: a water's answer to the sum of its pair pulls
   (P1 + W3 + R3 by construction). R3 is −0.0045 of −1.284 kJ/mol, so the answer is a quadratic form in the summed pull
   within 0.4 %: the same shape as law 7's near third, F C F on the sum of a water's gathers. The same sum takes the triples'
   own pulls and then holds every order from three up. In the kernel: gather a water's pulls (r_pull), add, answer once
   (r_answer). The cost is one answer a water a look.
   (b) The pull is the law's own slope by the arm's moves. The kernel lacks the triple's own pull as a formed function. Law 7's
   near third, formed on rest shapes alone, already gives it by its own slope: on the 482 solved triples one number times
   that slope leaves 1.18 of 2.05 of the arm's slope (a third of the variance), and with the bending third's four numbers
   0.36 (eighths by twin left out, `ownform.py`). Formed with S4r's rows of moved arms beside its rows at rest, the law's slope is the pull,
   and no second form stands beside the law. Then the pair pull, the own pull and the law are one form.
4. **The trial's kept pushes** in issue #551 carry errors some five times too small. This table's errors replace them.
5. **What stands ready for what comes next.** `node say_rule.mjs RULE.json "name"` hears a new rule of the pairs' sums
   (line w15's 600 pairs give one) on the 480 frames at once. `node hear_record.mjs RECORD.bin "name"` hears a new forming of
   law 7's map (25,376 bytes of its record) as a piece, in 27 s of a processor: its energy, its push kept and the density's
   move, before any walk of it. `node form_rule.mjs OUT.bin RULE.json` forms the map with a rule's word in its pairs' rows.
   `chainR.sh RECORD.bin NAME zero` walks a record between law 7's walls, six boxes through the queue, and
   `node walk_read.mjs NAME SLOPE ERR` reads its walls' push beside law 7's boxes and beside the reader's forecast.

## Read after the report: the queue's last job of this line ended at 02:19 UTC
The job heard 1,440 more waters (the inner 150 of the two end sets) for the arms all at once, the arms' words on the six
boxes of the second batch, and the forming's doubt on its last four boxes. The lines below are the programs' own prints:
no one has read them against the text above. The text above stands as it was written. A row here is on more places.

| piece | in law 7 | energy, kJ/mol a molecule | push kept, MPa | density at one pressure, % | at still places, MPa | share kept | second order, kJ/mol | bend, errors | frames, boxes | enters |
|---|---|---|---|---|---|---|---|---|---|---|
| W15's pairs, the inner electrons and the light | no | −0.2398 ± 0.0012 ± 0.0019 | −7.1 ± 1.5 ± 0.3 | +0.31 ± 0.06 ± 0.01 | −38.1 ± 0.2 ± 0.3 | 0.19 | −0.0014 | -0.3 | 480, 18 | the walk by a new forming (the record stands); the sheet holds it too |
|   of it the inner electrons | no | −0.3025 ± 0.0013 | −9.3 ± 1.6 | +0.40 ± 0.07 | −41.8 ± 0.2 | 0.22 | −0.0017 | -0.3 | 480, 18 |  |
|   of it the light | no | +0.0669 ± 0.0001 | +2.0 ± 0.1 | −0.08 ± 0.01 | +2.8 ± 0.0 | 0.70 | −0.0000 | 0.1 | 480, 18 |  |
| the arms' words of pairs | yes | −1.2971 ± 0.0045 | −39.1 ± 5.8 | +1.68 ± 0.26 | −94.0 ± 0.7 | 0.42 | −0.0356 | -0.2 | 480, 18 | in the walk |
| the arms' words of triples | yes | −1.2498 ± 0.0124 | −10.1 ± 15.2 | +0.43 ± 0.65 | −202.0 ± 2.5 | 0.05 | −0.1335 | -0.8 | 480, 18 | in the walk |
|   of them two pair pulls together | yes | +0.0190 ± 0.0021 | +24.2 ± 2.7 | −1.04 ± 0.13 | +14.7 ± 0.5 | 1.65 | −0.0224 | -2.5 | 480, 18 |  |
|   of them the own part | yes | −1.2689 ± 0.0109 | −34.3 ± 13.1 | +1.47 ± 0.57 | −216.7 ± 2.1 | 0.16 | −0.0888 | -0.5 | 480, 18 |  |
| the arms, the answer to every pair pull at once | but for R3 | −1.2825 ± 0.0060 | −15.4 ± 7.9 | +0.66 ± 0.34 | −79.7 ± 1.0 | 0.19 | −0.0635 | -0.6 | 480, 18 | the walk: one answer a water in the stead of two words |
|   of it past two pulls together | no | −0.0045 ± 0.0001 | −0.5 ± 0.1 | +0.02 ± 0.01 | −0.4 ± 0.0 | 1.50 | −0.0000 | 2.2 | 480, 18 | neither needs it alone; it comes with the one answer |
| the arms, the rest shape moved (pair pulls) | no | +0.0481 ± 0.0001 | +0.4 ± 0.1 | −0.02 ± 0.00 | −0.8 ± 0.0 | -0.54 | −0.0000 | 0.1 | 480, 18 | the sheet for the energy; the walk at the next forming of the words |
| two waters' arms at once | no | −0.0283 ± 0.0001 ± 0.0038 | −3.6 ± 0.2 ± 0.4 | +0.15 ± 0.01 ± 0.02 | −6.3 ± 0.0 ± 0.8 | 0.57 | −0.0001 | 0.1 | 480, 18 | the walk by a new forming (the record stands); the rule is rough |
| law 7's map formed with W15's rule in its pairs' rows (the whole box) | a new record | −0.2308 ± 0.0008 | −7.1 ± 1.0 | +0.30 ± 0.04 | n/a | n/a | −0.0014 | 0.1 | 480, 18 | record_w15.bin, ready to walk |
|   the same with the rule of two waters' arms beside it | a new record | −0.2578 ± 0.0010 | −10.0 ± 1.2 | +0.43 ± 0.05 | n/a | n/a | −0.0017 | 0.0 | 480, 18 | record_w15_two.bin, ready to walk |
| the arms, every pair and own pull at once, past the words | no | −0.0232 ± 0.0148 | +32.2 ± 20.3 | −1.38 ± 0.87 | −15.5 ± 5.1 | -2.08 | −0.0148 | 0.7 | 108, 16 | the walk alone: first order does not hold it |
| the forming's own doubt, a fold of pairs and of triples left out | | ± 0.0675 | ± 7.3 | ± 0.31 | | | | | 480, 18 | the sheet's own error; new triples lower it |
|   a fold of the pairs alone | | ± 0.0466 | ± 2.4 | ± 0.10 | | | | | 480, 18 |  |
|   a fold of the triples alone | | ± 0.0460 | ± 6.7 | ± 0.29 | | | | | 480, 18 |  |

The arms all at once, the reader's own lines (four_read.mjs A B Ci0 ):

    2160 waters; four waters and more: -0.0057 ± 0.0063 kJ/mol a molecule (a water's own scatter 0.295); at still places -2.9 ± 3.1 MPa at 1.0119 g/cm3 on 720 of them (waters taken as apart)
      zero: the inner 150 -0.0245 ± 0.0101 (849 waters), the outer 150 0.0048 ± 0.0286 (111); inner less outer -0.0293 ± 0.0303 kJ/mol
      mid: the inner 150 -0.0214 ± 0.0266 (120 waters), the outer 150 -0.0115 ± 0.0273 (120); inner less outer -0.0099 ± 0.0381 kJ/mol
      hi: the inner 150 0.0112 ± 0.0100 (830 waters), the outer 150 0.0202 ± 0.0287 (130); inner less outer -0.0091 ± 0.0303 kJ/mol
      all sets: inner less outer -0.0128 ± 0.0177 kJ/mol (1799 and 361 waters)

The forming's doubt, the reader's own lines (doubt_read.mjs):

    a fold of the pairs and of the triples left out, ten times, heard on 480 frames of 18 boxes (the whole box a molecule):
      the energy at 1.0119 g/cm3: doubt ± 0.0675 kJ/mol a molecule (a fold's mean change -0.0004; the places give each ± 0.0002)
      the push kept: doubt ± 7.33 MPa (mean change 0.23; the places give each ± 0.28); the density at one pressure: doubt ± 0.314 % (mean change -0.010)
    a fold of the pairs alone left out, ten times, heard on 480 frames of 18 boxes (the whole box a molecule):
      the energy at 1.0119 g/cm3: doubt ± 0.0466 kJ/mol a molecule (a fold's mean change 0.0006; the places give each ± 0.0001)
      the push kept: doubt ± 2.38 MPa (mean change -0.08; the places give each ± 0.10); the density at one pressure: doubt ± 0.102 % (mean change 0.003)
    a fold of the triples alone left out, ten times, heard on 480 frames of 18 boxes (the whole box a molecule):
      the energy at 1.0119 g/cm3: doubt ± 0.0460 kJ/mol a molecule (a fold's mean change -0.0010; the places give each ± 0.0002)
      the push kept: doubt ± 6.66 MPa (mean change 0.31; the places give each ± 0.24); the density at one pressure: doubt ± 0.286 % (mean change -0.013)

The gate after it: gate pieces: ok (9 tests, each with its planted fault caught)
