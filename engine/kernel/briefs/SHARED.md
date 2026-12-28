# Brief 41: the arms' shared answer

Build mode. S4m (`SUMMED.md`) lets one molecule's arms answer the pull of all its neighbours at once, and every
neighbour's own arms stand at rest while it does. In a crowd they do not. Each arm grows in its neighbours' pull, a
longer arm pulls harder, and all of them answer together. This brief solves what the longer arms add, lets a molecule
answer that too, takes off once what two molecules would both count, and carries the whole on law 7's pairs and
triples. A number "on trial" was computed outside the tree before the build. It is built: `kernel_s4s.wasm`,
`S4S_RESULTS.md`, 8 of 8 tests. This file is edited in place as the build learns.

## 1. What it does
- **It solves the added pull.** For 24 molecules of kept frames, 12 of law 7's ice at 240 K and 12 of its liquid at
  300 K, each at two volumes, the kernel solves how the sixteen nearest pull the molecule's two arms, by pairs and by
  triples, with their own arms at rest and as long as they stand.
- **It answers it once.** The level of S4m's sum and the added pull, less half of what two molecules share, carried to
  the end of the passes.
- **It hears the turning.** A molecule that turns pulls its own arms outward. The walk's own heat of turning says how
  hard.
- **It lays both on the words** of S4r and S4m: one line of three numbers for ice and the liquid, and with it the
  arms' word of every pair and every triple of a file of rows.
- **The demo**, `node run4s.mjs molecule`: one molecule of ice, its pull, what its neighbours' longer arms add, its
  answer alone and shared.
- **Not in it**: a formed law, and a walk (law 8's forming, `EIGHT.md`, takes the words). What four waters add to the
  added pull past their triples. Arms that walk.

## 2. Basis and justification
On trial, kJ/mol a molecule, second order in aug-cc-pVDZ; an error is that of the mean over 12 molecules:

| | ice at 240 K | the liquid at 300 K |
|---|---|---|
| the level in the summed pull | −4.011 ± 0.233 | −2.619 ± 0.253 |
| what the shared answer adds, first pass | −0.243 ± 0.015 | −0.146 ± 0.022 |
| its slope in ln V | 1.17 ± 0.08 | 0.62 ± 0.10 |
| of it by pairs, by triples | −0.107, −0.136 | −0.076, −0.070 |
| an arm's growth past the rigid one, bohr, alone and shared | 0.056, 0.060 | 0.044, 0.046 |
| what the turning adds, F of B6 at 3.40 | −0.240 ± 0.003 | −0.173 ± 0.004 |
| its slope in ln V | 0.42 | 0.24 |

A law with the trial's words, walked, moves ice at 240 K from 0.9053 ± 0.0004 to 0.9148 ± 0.0004 g/cm³, and the liquid
at 300 K from 0.9984 ± 0.0017 to 0.9912 ± 0.0020.

The spine is `CIRISHolon/SharedBit.lean` and `CIRISHolon/JointArms.lean`. `joint`: where every arm answers every
other, the energy is −½ Σ p x, pull times answer, and no sum over sets stands in it. `levels_once`: levels of answers
that pull on each other hold twice what two share, and half comes off. `one_answer`, `passes_close`: where an arm's
neighbours pull less than its own spring, there is one joint answer, and the passes reach it. `carried`: a line on
every body's words is the same line on the pairs and the triples. The theorems hold for linear springs. The level is
no spring, and Q2 and Q3 read what that leaves.

## 3. Choices made here
1. **The added pull is solved, not formed.** S4r's and S4m's forms know a neighbour with its arms at rest. A form of
   the added pull would need columns that are odd in the neighbour's two arms. 48 places carry a line of three
   numbers.
2. **The neighbours' arms stand where the formed pull holds them**, each in the pull of all of its own neighbours. The
   ratio of the second growth to the first carries the pass to its end (B5).
3. **Two neighbours count where one of them is under 6.8 bohr.** A place has 54 to 92 such pairs of neighbours.
4. **The rest and the longer arms by the same solves**, so what second order lacks drops out of the difference to
   first order.
5. **One line for both phases.** A line of a phase of its own would be a law that knows where it is.

## 4. Build, precisely
Bohr and hartree inside, kJ/mol where a line is told. The order of every operation is in the head of
`water5/shared4.rs`.
- **B1, the module.** `kernel_s4s.wasm`, by `build_s4s.sh`: S4m's fragments, `src_s4s/00_memory.wat` in the place of
  S4m's, `9t_shared4.wat` and the record `9m_shared4.wat`. Exports begin with `t_`: law 5's text holds
  `j_own`, `j_sheet`, `j_points` and `j_hash`. S4m's records hold by bits.
- **B2, the solves**, `node run4s.mjs solve a/b --places s4s_runs/places.json --runs s4s_runs` (it stands, and its
  head says what a line is). A unit is a place and a set of its neighbours: none, one, two. Ten bodies a unit: the
  neighbours at rest and longer, each at the molecule's five shapes: at rest, arm 1 at −h and +h, arm 2 at −h and +h,
  h = 0.2265398977419864. 3,792 units, 33 hours of a processor. Machines share them by slices.
- **B3, the added pull** of a place: for a set, the two slopes (E₊ − E₋)/2h and the two curves (E₊ + E₋ − 2 E₀)/h²
  of what the set holds past its parts, longer less at rest, summed over the sixteen and over the pairs of
  neighbours. What a set holds past its parts is the second number of a line: a pair less its two waters, a triple
  with every part in the triple's functions. The first number, each body in its own functions, is read beside it.
  The two kinds stand apart in a place's words, and D is their sum. **The neighbours' own spread.** An arm quivers
  about its mean with the mean square v = 0.131² = 0.017161 bohr², and the energy's curve in a neighbour's arm
  answers to that too. `t_spread(r2, r3, v, d)` lays its shares, s2 = r2 v/d of the pairs' slopes and s3 = r3 v/d of
  the triples' slopes and curves, d the mean growth of the sixteen neighbours' arms in the place's solves, 0.044 to
  0.059 bohr. The pull B that they make does not grow with d. r2 and r3 come from solves with the neighbours' arms
  0.131 bohr either way of their mean, `s4s_runs/spread4s.mjs`, read by `run4s.mjs spread`: r2 is d/v times what the
  mean over the signs adds to a place's pairs, as a share of their added slopes; r3 the same of the triples, as a
  share of what their added slopes and curves give at the place's state. Until those stand both are 0, and with 0
  every number is by bits what it is with no spread.
- **B4, the state**, `t_state(g, c)`: S4m's `A20` with its lowest vector, by the same ten sweeps with the turns kept;
  the mean growth of each arm and the mean of its square, from the record's `X` and `XX` and the rest's move.
- **B5, the shared answer**, `t_gain`: with S the sum of S4m, the spread's own part is `A20(S + B) − A20(S) − ½ (B_g
  · d + ½ B_c · q)`, d and q those of the state in S + B, and it is a number of its own. It is halved as D is. Take
  c x₁ x₂² of two arms. One water's level holds it as B, the pull of the other's v. The other's level holds it as
  the curve of D, whose mean square q has v in it. Two levels hold one energy, so half comes off each. Two quantum
  arms solved to their end (`s4s_runs/two_arms.mjs`) say the same: with K, c of −0.02, −0.02; −0.04, −0.05; −0.005,
  −0.05 hartree a bohr squared and cubed, the joint answer an arm is −0.0401, −0.0983, −0.0642 kJ/mol. With the
  spread halved the brief's lines give −0.0405, −0.1008, −0.0646; with it whole, −0.0519, −0.1306, −0.0943; with
  none, −0.0281, −0.0655, −0.0339. The added pull D stands on arms that S holds, and with B they stand g times as
  long, g the sum of a molecule's two growths in S + B over that in S. `G₁ = A20(S + B + g D) − A20(S + B) − ½ g
  (D_g · d + ½ D_c · q)`, d and q the growths and squares of the state in S + B + g D. With e the sum of the two
  growths there over that in S + B, less 1: `G = G₁ / (1 − e)`. With B = 0, g is 1. Springs k with a shared pull K
  between equal arms hold this exactly, e = K/k (Q2). A place with e past 0.5 is refused.
- **B6, the turning's pull**, `t_turn(F)`: `A20(U + T) − A20(U) − A20(T)`, U = S + B + D, T an outward slope F on
  each arm. F = K/r: K the kinetic energy of a molecule's turning in the spread walk, 3/2 R T and the turnings'
  share of V_s − V, and r the rigid arm. On trial 3.61 kJ/mol a bohr in ice at 240 K and 3.23 in the liquid at 300
  K; the record holds one number, their middle, 3.40, and Q5 reads both ends.
- **B7, the line**, `t_line`: least squares of a molecule's number on 1, its pairs' words, its triples' words, its
  triples' own words (S4m's parts of `acc`, kept apart by three sums). Four lines are added: the level's own over
  every molecule of the kept frames at three volumes, 1,248; the shared answer's, the turning's and the spread's
  over the 48 places. The record holds the four numbers, each line's own, F, r2, r3, v and the digest.
- **B8, the words**, `run4s.mjs words --file MAP.json --out FILE`: a pair's word is the second number times its two
  waters' answers; a triple's the third times its waters' words of two pulls and the fourth times their own words. A
  pair whose word in the file is not S4r's, by more than 1e-3 kJ/mol, keeps the file's, and their count is told. A
  triple's words are formed in one of two ways, `t_words(n, form)`. Form 0 is each water's own pull of S4m, the words
  that the line is formed on, and it is the one that `words` takes. Form 1 is S4r's own form of a triple, `--form`.
  The two are no one number: at the frames' own volume the own words are −1.971 ± 0.025 kJ/mol a molecule of ice by
  form 0 and −1.940 ± 0.019 by form 1, −1.249 ± 0.038 and −1.338 ± 0.026 of the liquid. A pair from 14 bohr on is in
  no molecule's sum, so it keeps S4r's word. The constant is a molecule's, has no push, and is told for the energies.
  It reads law 7's `map5s.json` and any file of `map5a.mjs`'s form.
- **B9, the hosts**: `solve`, `level` (S4m's reading of the kept frames `s4s_runs/frames_*.json` with the three words
  apart), `line [--lay]`, `words`, `molecule`, `tell`.
- **B10, the referee** is `water5/shared4.rs`; `examples/pin4s.rs` writes `pins4s.json` and `PINS4S_SHAPE.md`;
  `tests/kernel4s_ref.rs` are its own checks. The gate is `gate4s.mjs`, its faults `plants4s.mjs`.

## 5. Done when
| test | green iff |
|---|---|
| Q0 bits | the module is its pins on the 48 places' states, gains, turnings, the line and the record; S4m's M0 is green on it |
| Q1 the state | on 200 pulls a growth is the slope of `A20` with the pull, by the gate's own differences, within 1e-7 bohr; A20 is S4m's by bits |
| Q2 shared once | for 200 drawn sets of 2 to 6 linear arms with a shared pull, the gate's own exact joint energy is the sum of the arms' levels less half of what two share within 1e-12; equal arms hold `G₁ / (1 − e)` within 1e-12 |
| Q3 the passes | e is under 0.2 at all 48 places, by the record's spread and by a laid one of 0.35 and 0.70 a bohr, and G by the ratio stands within 0.01 kJ/mol of G with the added pull stretched by hand to its end |
| Q4 the solves | 3,792 units stand with no refusal; the two ways to cut a triple's part give the shared answer's mean of each phase within 0.02 kJ/mol; the kernel's means stand within 0.015 kJ/mol of the trial's, slopes within 0.15 |
| Q5 the line | it leaves 0.06 kJ/mol rms of the 48 places' numbers, the shared answer, the turning and the spread, at the most, and each phase's mean within 0.02; F at either end moves a phase's mean by 0.02 at the most |
| Q6 the words | the words of a body's rows under 14 bohr summed, form 0, are the line on its molecules within 1e-9 kJ/mol; the numbers 0, 1, 1, 1 give S4r's words by bits, form 1 |
| Q7 the rest | the refusals; no imports; memory's minimum its maximum |

What the build changed here. Q6 asked one form of a triple's words to do both of its parts. S4m's own pull and S4r's
own form differ, so each part takes the form that it holds for. The body is 24 waters cut from a frame of ice, all of
their 276 pairs and 2,024 triples, in the place of a whole frame of 600, which takes the same calls. Q5's numbers of
the 48 places are what the two lists of 48 hold; the level's own list is 1,248 molecules, and what the line leaves of
it is told beside. This was settled before the line was read.

The level's line moves to other frames, by a change that came after the line was read on the first ones. Law 7 is
walked by the spread walk, whose waters stand as far as their quiver takes them, and the first frames are a classical
walk's. On 96 molecules of ice of the spread walk the line of the classical frames reads 0.11 ± 0.02 kJ/mol a molecule
too low, and its slope in ln V is 0.6 ± 0.1 kJ/mol too steep. The level's list is so formed on the spread walk's own
frames, `s4s_runs/frames_*q.json`, `level --spread`, the same molecules a frame and the same three volumes. The
classical frames are a check that is told and moves nothing. No bar moves. The other three lists stay on the 48
places.

**Planted faults**, one edit each: the half left on; the half taken twice; the square's part without its half; the
state's second lowest vector; the turns not kept; the rest's move left out of a growth; the ratio with the signs
exchanged; the turning's pull inward; the turning's own free part left in; a line's constant left out; the triples'
two words exchanged; the added pull at rest not taken off; the half of the spread left on.

## 6. First measurements
| number | on trial | as the build reads it |
|---|---|---|
| FQ1 the shared answer at its end, ice and the liquid; slopes in ln V | −0.26, −0.15; 1.32, 0.71 | −0.261 ± 0.016, −0.155 ± 0.024; 1.28, 0.67 |
| FQ2 the turning's | −0.240, −0.173; 0.42, 0.24 | −0.281 ± 0.009, −0.183 ± 0.017; 0.52, 0.25; ice misses by 0.041 |
| FQ3 the line: 1, pairs, triples of two pulls, own | −0.21, 0.572, 1.538, 1.515 | −0.248, 0.540, 1.622, 1.539 |
| FQ4 the rms change of the arms' word, pairs and triples of law 7's file | none | 0.189 and 0.178 kJ/mol rms |
| FQ5 a unit of one and of two neighbours, s of a processor | 12.5, 37 | 12.8, 36.3 |

A missed row of part 6 is told as a miss, and no bar of part 5 moves after it is read.

## 7. Tasks
1. The solves, shared by slices. 2. The referee and its pins. 3. The text. 4. The hosts, the level's reading, the
   line.
5. The gate and its faults. 6. The words of law 7's file. 7. The results.
