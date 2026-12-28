# S4s results: the arms' shared answer

Built in build mode from its brief, `engine/kernel/briefs/SHARED.md`; no stake. The module
`engine/kernel/kernel_s4s.wasm` (`build_s4s.sh`; 2,032,990 bytes, 0 imports, 5,069 pages, 287 exports, sha256
`539f71da54f3cf67bb0122e38dce6b2db6f95038ad50a60e326fecc1ff08177d`) is S4m's fragments with the memory's map forked
and two new ones, `src_s4s/9t_shared4.wat` and its record `9m_shared4.wat`, digest 0xd0ef5b30426cffd9.

## The finding

**The kernel lets a water and its neighbours answer each other's longer arms, and counts what two of them share
once.** It solves by second order how the sixteen nearest pull a molecule's two arms with their own arms at rest and
as long as they stand, by pairs and by triples, at 24 molecules of law 7's kept frames, each at two volumes. kJ/mol a
molecule, and the slope in the logarithm of the volume:

| | ice at 240 K | the liquid at 300 K |
|---|---|---|
| molecules, places | 12, 24 | 12, 24 |
| the level in the summed pull | −4.008 ± 0.222 | −2.539 ± 0.270 |
| the shared answer, first pass | −0.244 ± 0.015 | −0.145 ± 0.022 |
| **the shared answer at its end** | **−0.261 ± 0.016** | **−0.155 ± 0.024** |
| its slope | 1.28 ± 0.09 | 0.67 ± 0.11 |
| **what the turning adds** | **−0.281 ± 0.009** | **−0.183 ± 0.017** |
| its slope | 0.52 ± 0.03 | 0.25 ± 0.04 |
| **what the neighbours' own spread adds** | **−0.036 ± 0.002** | **−0.024 ± 0.004** |
| its slope | 0.14 ± 0.01 | 0.09 ± 0.02 |
| an arm past the rigid one, alone and shared, bohr | 0.056, 0.060 | 0.043, 0.045 |
| the added slope on an arm, by pairs and by triples, kJ/mol a bohr | −1.58, −1.77 | −1.34, −1.07 |
| the added curve on an arm, kJ/mol a bohr squared | −4.16 | −2.97 |

An error is that of the mean over the 12 molecules.

**The line** lays the level, the shared answer, the turning and the spread on the words of pairs and triples. The
level's list is 608 molecules of the spread walk's own frames, 320 of ice and 288 of the liquid, each at three
volumes; the other three stand on the 48 places:

| | the constant, kJ/mol a molecule | the pairs' words | the triples' of two pulls | their own |
|---|---|---|---|---|
| **the line** | **−0.2483** | **0.5395** | **1.6222** | **1.5394** |
| the level | −0.0936 | 0.7124 | 1.5110 | 1.2126 |
| the shared answer | −0.0338 | −0.0927 | 0.0612 | 0.1783 |
| the turning | −0.1122 | −0.0654 | 0.0427 | 0.1238 |
| the neighbours' spread | −0.0087 | −0.0148 | 0.0074 | 0.0246 |

**The spread's two numbers** are r2 = 0.330 ± 0.040 a bohr of the pairs and r3 = 0.639 ± 0.030 a bohr of the triples,
the means of six places and 768 units, `node run4s.mjs spread`. The two places of ice read r2 at 0.43 and 0.45, and
the four of the liquid at 0.21 to 0.35. One number serves both phases.

**What the level's own line leaves** is larger than what the others leave, and no bar reads it: 0.186 kJ/mol rms of
its 1,824 rows. At the molecules' own volume, kJ/mol a molecule, and the slope in ln V:

| the line formed on | read on | ice at 240 K | the liquid at 300 K |
|---|---|---|---|
| the spread walk's frames | the same | 0.029 ± 0.011, −0.23 ± 0.05 | −0.032 ± 0.011, −0.11 ± 0.06 |
| the spread walk's frames | the classical walk's | −0.005 ± 0.010, 0.16 ± 0.07 | −0.047 ± 0.014, −0.02 ± 0.08 |
| the classical walk's frames | the same | 0.043 ± 0.010, −0.16 ± 0.07 | −0.037 ± 0.013, −0.22 ± 0.08 |
| the classical walk's frames | the spread walk's | 0.055 ± 0.011, −0.49 ± 0.05 | −0.039 ± 0.010, −0.26 ± 0.06 |

Here a mean's error is over the frames, and a slope's is over the molecules. One line for both phases so lays the two
levels 0.061 kJ/mol apart from where they stand, and 0.080 on the classical frames. The first edition of the record
held the classical frames' line and no spread, and was read before this one: −0.1787 kJ/mol, 0.5631, 1.6209, 1.5578.

## The tests

`node gate4s.mjs`: 8 of 8.

| test | bar | reading | |
|---|---|---|---|
| Q0 bits | the pins', and S4m's M0 on this module | six states, 48 places by the record's spread and by a laid one, the line, the record, a molecule's 127 calls and 22 rows are the referee's by bits; M0 green | pass |
| Q1 the state | 1e-7 bohr; by bits | 200 pulls: a growth 1.7e-11 off the slope of the answer; no answer off S4m's bits | pass |
| Q2 shared once | 1e-12 hartree; 1e-12 | 200 drawn sets of linear arms: the joint energy 8.7e-19 off; equal arms by the ratio 8.7e-19 off | pass |
| Q3 the passes | e 0.2; 0.01 kJ/mol | e 0.101 at the most; the ratio 5.8e-3 kJ/mol off the pull stretched by hand | pass |
| Q4 the solves | none refused; 0.02 kJ/mol; 0.015; 0.15 | 3,792 units stand; the other cut moves a mean by 0.0018 kJ/mol; the first pass 0.0014 off the trial's and its slope 0.023 | pass |
| Q5 the line | 0.06 kJ/mol rms; 0.02; 0.02 | 0.0519 kJ/mol rms is left of the 48 places and 0.0001 of a phase's mean; F at either end moves a mean by 0.0175 | pass |
| Q6 the words | 1e-9 kJ/mol; by bits | 2,300 rows of 24 waters: 9.4e-13 kJ/mol off the line on their molecules; 1,522 rows by 0, 1, 1, 1 are S4r's words by bits | pass |
| Q7 the rest | the pins' refusals, no import, 5,069 pages | 23 calls as the pins have them | pass |

No bar moved. Q3 reads the 48 places twice, by the record's spread and by 0.35 and 0.70 a bohr.

The referee's own checks, `cargo test --release -p holon-kernel-ref --test kernel4s_ref`: 6 of 6.

**Planted faults**, `node plants4s.mjs`: 13 of 13 caught. Each is one edit of `9t_shared4.wat`.

| fault | red beside Q0 |
|---|---|
| the half left on | Q2, Q3, Q5, Q7 |
| the half taken twice; the ratio with the signs exchanged | Q2, Q3, Q7 |
| the square's part without its half; the turning's pull inward; the half of the spread left on | Q3 |
| the turning's own free part left in; the added pull at rest not taken off | Q3, Q5 |
| the second lowest vector; the rest's move left out of a growth | Q1 |
| the turns not kept | Q1, Q5 |
| the line's constant left out; the triples' two words exchanged | Q6 |

## First measurements

| number | on trial | read |
|---|---|---|
| FQ1 the shared answer at its end, ice and the liquid; slopes | −0.26, −0.15; 1.32, 0.71 | −0.261 ± 0.016, −0.155 ± 0.024; 1.28 ± 0.09, 0.67 ± 0.11 |
| FQ2 the turning's | −0.240, −0.173; 0.42, 0.24 | −0.281 ± 0.009, −0.183 ± 0.017; 0.52 ± 0.03, 0.25 ± 0.04: ice misses the trial's by 0.041 |
| FQ3 the line | −0.21, 0.572, 1.538, 1.515 | −0.2483, 0.5395, 1.6222, 1.5394 |
| FQ4 the rms change of the arms' word on law 7's file | none | 0.189 kJ/mol over 7,837 pairs, 0.178 over 28,085 triples |
| FQ5 a unit of one and of two neighbours, s of a processor | 12.5, 37 | 12.8, 36.3 |

The words of law 7's rows stand in `s4s_runs/words5s.json`, a triple's own by S4m's pull. By S4r's own form,
`--form`, the triples' words change by 0.160 kJ/mol rms.

**The two ways to form a triple's own word** are no one number. At the spread walk's own volume the own words are
−1.566 ± 0.019 kJ/mol a molecule of ice by S4m's pull and −1.584 ± 0.015 by S4r's form, −0.949 ± 0.026 and −1.058 ±
0.018 of the liquid.

**The neighbours' spread is counted by its half**, as the added pull is. Two quantum arms solved to their end,
`node s4s_runs/two_arms.mjs`, give −0.0401, −0.0983 and −0.0642 kJ/mol an arm. The brief's lines give −0.0405,
−0.1008 and −0.0646 with the half, and −0.0519, −0.1306 and −0.0943 with the whole.

## What is not done

- One line for each phase, and a cause for the 0.061 kJ/mol that one line leaves between the two levels.
- No walk takes these words, and law 7's rows hold S4r's.
- What four waters add to the added pull past their triples.
- The hosts' own lines have no planted fault: every fault is in the module's text.
