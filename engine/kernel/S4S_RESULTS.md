# S4s results: the arms' shared answer

Built in build mode from its brief, `engine/kernel/briefs/SHARED.md`; no stake. The module
`engine/kernel/kernel_s4s.wasm` (`build_s4s.sh`; 2,032,990 bytes, 0 imports, 5,069 pages, 287 exports, sha256
`3e0aad8efb38058b03935365e6c8915cab02792c3ff54f88d6523f133592b6e4`) is S4m's fragments with the memory's map forked
and two new ones, `src_s4s/9t_shared4.wat` and its record `9m_shared4.wat`, digest 0x5c4ecc38351b7b14.

## The finding

**The kernel lets a water and its neighbours answer each other's longer arms, and counts what two of them share once.**
It solves by second order how the sixteen nearest pull a molecule's two arms with their own arms at rest and as long
as they stand, by pairs and by triples, at 24 molecules of law 7's kept frames, each at two volumes. kJ/mol a
molecule, and the slope in the logarithm of the volume:

| | ice at 240 K | the liquid at 300 K |
|---|---|---|
| molecules, places | 12, 24 | 12, 24 |
| the level in the summed pull | −3.972 ± 0.220 | −2.515 ± 0.267 |
| the shared answer, first pass | −0.239 ± 0.014 | −0.142 ± 0.021 |
| **the shared answer at its end** | **−0.256 ± 0.016** | **−0.151 ± 0.023** |
| its slope | 1.25 ± 0.09 | 0.65 ± 0.11 |
| **what the turning adds** | **−0.277 ± 0.009** | **−0.180 ± 0.017** |
| its slope | 0.50 ± 0.03 | 0.24 ± 0.04 |
| an arm past the rigid one, alone and shared, bohr | 0.056, 0.059 | 0.043, 0.045 |
| the added slope on an arm, by pairs and by triples, kJ/mol a bohr | −1.58, −1.77 | −1.34, −1.07 |
| the added curve on an arm, kJ/mol a bohr squared | −4.16 | −2.97 |

An error is that of the mean over the 12 molecules.

**The line** lays the level, the shared answer and the turning on the words of pairs and triples:

| | the constant, kJ/mol a molecule | the pairs' words | the triples' of two pulls | their own |
|---|---|---|---|---|
| **the line** | **−0.1787** | **0.5631** | **1.6209** | **1.5578** |
| the level | −0.0342 | 0.7173 | 1.5191 | 1.2624 |
| the shared answer | −0.0337 | −0.0901 | 0.0599 | 0.1737 |
| the turning | −0.1108 | −0.0641 | 0.0420 | 0.1217 |
| the neighbours' spread | 0 | 0 | 0 | 0 |

The spread's two numbers are 0 in this record. Their solves, at eight places, are not read.

What the line leaves of the level is larger than what it leaves of the rest. The level's own line leaves 0.187 kJ/mol
rms of its 1,248 rows, +0.040 in the mean of ice and −0.037 in the mean of the liquid. One line for both phases lays
the level of the two 0.077 kJ/mol apart from where it stands.

## The tests

`node gate4s.mjs`: 8 of 8.

| test | bar | reading | |
|---|---|---|---|
| Q0 bits | the pins', and S4m's M0 on this module | six states, 48 places by the record's spread and by a laid one, the line, the record, a molecule's 127 calls and 22 rows are the referee's by bits; M0 green | pass |
| Q1 the state | 1e-7 bohr; by bits | 200 pulls: a growth 1.7e-11 off the slope of the answer; no answer off S4m's bits | pass |
| Q2 shared once | 1e-12 hartree; 1e-12 | 200 drawn sets of linear arms: the joint energy 8.7e-19 off; equal arms by the ratio 8.7e-19 off | pass |
| Q3 the passes | e 0.2; 0.01 kJ/mol | e 0.101 at the most; the ratio 5.8e-3 kJ/mol off the pull stretched by hand | pass |
| Q4 the solves | none refused; 0.02 kJ/mol; 0.015; 0.15 | 3,792 units stand; the other cut moves a mean by 0.0017 kJ/mol; the first pass 0.0045 off the trial's and its slope 0.054 | pass |
| Q5 the line | 0.06 kJ/mol rms; 0.02; 0.02 | 0.0473 kJ/mol rms is left of the 48 places and 0.0029 of a phase's mean; F at either end moves a mean by 0.0173 | pass |
| Q6 the words | 1e-9 kJ/mol; by bits | 2,300 rows of 24 waters: 1.1e-12 kJ/mol off the line on their molecules; 1,522 rows by 0, 1, 1, 1 are S4r's words by bits | pass |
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
| FQ1 the shared answer at its end, ice and the liquid; slopes | −0.26, −0.15; 1.32, 0.71 | −0.256 ± 0.016, −0.151 ± 0.023; 1.25 ± 0.09, 0.65 ± 0.11 |
| FQ2 the turning's | −0.240, −0.173; 0.42, 0.24 | −0.277 ± 0.009, −0.180 ± 0.017; 0.50 ± 0.03, 0.24 ± 0.04: ice misses the trial's by 0.037 |
| FQ3 the line | −0.21, 0.572, 1.538, 1.515 | −0.1787, 0.5631, 1.6209, 1.5578 |
| FQ4 the rms change of the arms' word on law 7's file | none | 0.179 kJ/mol over 7,837 pairs, 0.182 over 28,085 triples |
| FQ5 a unit of one and of two neighbours, s of a processor | 12.5, 37 | 12.8, 36.3 |

The words of law 7's rows stand in `s4s_runs/words5s.json`, a triple's own by S4m's pull. By S4r's own form,
`--form`, the triples' words change by 0.164 kJ/mol rms, and the two forms are 0.058 apart.

**The two ways to form a triple's own word** are no one number. At the frames' own volume the own words are −1.971 ±
0.025 kJ/mol a molecule of ice by S4m's pull and −1.940 ± 0.019 by S4r's form, −1.249 ± 0.038 and −1.338 ± 0.026 of
the liquid.

**The neighbours' spread is counted by its half**, as the added pull is. Two quantum arms solved to their end,
`node s4s_runs/two_arms.mjs`, give −0.0401, −0.0983 and −0.0642 kJ/mol an arm. The brief's lines give −0.0405,
−0.1008 and −0.0646 with the half, and −0.0519, −0.1306 and −0.0943 with the whole.

## What is not done

- The neighbours' spread: its two numbers are owed from the solves of eight places.
- No walk takes these words, and law 7's rows hold S4r's.
- What four waters add to the added pull past their triples.
- The hosts' own lines have no planted fault: every fault is in the module's text.
