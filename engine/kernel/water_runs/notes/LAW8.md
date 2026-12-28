# LAW8: an outline of the brief for law 8

An outline written for the leading session on 27 December 2026 by a reader of the tree and of the lines' branches.
Nothing was run for it and no web was searched. It is a note, and it changes no file of the tree.

**How to read its citations.** `T/` is the tree's root and `K/` is `engine/kernel/`. `N/` is
`engine/kernel/water_runs/notes/`, the notes of the lines. `Mn/` is `engine/kernel/` on machine n's branch,
`claude/water-runs-n`, at a commit of 27 December between 22:18 and 22:40 UTC: the branches have moved since.
`G/` and `I/` are the leading session's own notes and the issues' texts (#545 to #554). They are not in the tree:
read a citation of `G/` or `I/` as the leading session's word. `file:12-14` names lines 12 to 14 of a file.

**Briefs in work when it was written**, so their line numbers have moved: `INNER.md` (S4i, brief 36, the local
line w15, banked on `claude/water-runs-bank`), `SPREAD.md` (S5g, brief 34), `STEP.md` (S5c, brief 33), `RING.md`
(S5i, brief 35), `SUMMED.md` (S4m, shipped since), `LAG.md` (S4g, brief 37, machine 11), `ICE.md` (the ice line,
machine 9), `KEPT.md` (S5e, brief 38, machine 14).

**Standing of a number.** A number with a path under `K/` stands in the tree. "On trial" is computed outside the
tree. A published number was read in a search summary and is confirmed by no one here. "By arithmetic here" marks
a number that the reader formed. `X` stands for the tier's letter and `NN` for the brief's number.

**This file holds no number of heavy water.**

## 1. What it does

- **It is law 7's next edition** (`K/S4H_RESULTS.md:118-119` has the word). Law 7's rows are formed again with
  two words more a pair: the inner electrons with light's speed (`inner`), and the electrons' lag behind the
  nuclei (`lag`), which goes with each nucleus's mass.
- **It draws ice.** Pairs and triples at ice's own places join the map as draws by name.
- **A water's arms answer the summed pull of all its neighbours.** The arms line builds the tier S4m for it. By
  S4m law 7's words miss 0.036 ± 0.021 kJ/mol a molecule of its liquid and 0.198 ± 0.015 of its ice
  (`M6/S4M_RESULTS.md:15-23`).
- **It walks with the nuclei's spread kept** (S5g) and hears with the step right (S5c). A ring of copies (S5i)
  referees two states.
- **One pass, one sheet.** Every unit is walked under law 8, and one sheet stands where the classical and the
  counted sheet stand today (`I/law8.final.md:1`, `:5-8`). The tier S5e builds that pass and that sheet on law 7
  first, on machine 14 (`N/KEPTSHEET.md:8-11`, `:25-41`).
- **What it hands up**: the sheet for the cube, the rows of `DELTAS.md`, the page (`I/law8.final.md:9-13`).
- **The demo**, `node row5X.mjs read`: each row of the sheet beside real water's, told met or missed.
- **Its exports**: none new for the law where no part enters the pass. The walk's module holds S5s's 245, 13 of
  the count and 17 of the spread, 275 in all, and the book's (`K/S5S_RESULTS.md:4`; `G/build/kept/REPORT.md:10`).
- **Not in it**: what stands past CCSD(T); a pick that reads heat; the rest of the list that ends part 6.

## 2. Basis and justification

### 2a. How law 7's map holds a word today

- A pair's row of `map5s.bin` is 52 bytes: 7 numbers of the second water's body, four words, what a molecule
  meets, and one u32 of draw and flag, the numbers in 32 bits (`K/map5s.mjs:33-36`, `:45-46`, `:110-116`).
- A pair's four words are `solve`, `limit`, `step`, `arms`. A triple's are `third`, `arms`, `wide`, `deep`
  (`K/map5s.mjs:23-26`, `:45`). All four of a pair are taken, and a line of `--add` has 6 words before its places
  (`K/map5s.mjs:18-19`, `:47`).
- The host sums a pair's words into one line, `((solve + limit) + step) + arms` (`K/map5s.mjs:196-197`,
  `:236-238`). The kernel's forming reads that line @216 of a row of 256 bytes, and no part of it
  (`K/src_s5s/9e_form5.wat:28-33`, `:933-940`).
- So a pair word has no formed numbers of its own in the law. The pair's function, 287 numbers and 109 squares,
  is formed on the 7,837 lines (`K/briefs/FINE.md:123-136`, `:165`; `K/DELTAS.md:31`).
- A triple's `wide` is the one word with a form of its own: kind 1, on 1,747 rows, added to `C`
  (`K/briefs/FINE.md:147-148`; `K/map5s.json:184`).
- The map's head holds no mass (`K/map5s.mjs:247-248`; `K/src_s5s/9l_law7.wat:25-31`). The host types the masses
  of O and H once, where a row's middle is read (`K/map5s.mjs:362-366`).
- The forming of all 35,922 rows costs 9.4 s of a processor (`K/S5S_RESULTS.md:138`). The arms' words of all of
  them cost 0.9 s (`K/S4R_RESULTS.md:38`). A word of the rows enters at the cost of its solves.
- The spine: `Bodies.lean` splits a pair into its wholes, and `Fast.lean` and `Count.lean` stand behind the arms'
  answer and the count (`INNER.md:60`; `K/DELTAS.md:23-25`). `FirstOrder.lean`, `Mean.lean` and `Spread.lean` are
  tasks of #551 and #547 (`I/elec.final.md:34`; `I/kept.final.md:68`).

| a word of law 7 | solved on | carried to the other rows by | formed numbers of the carry |
|---|---|---|---|
| `solve` | every pair, S4b, CCSD(T) in aug-cc-pVDZ | nothing | 0 |
| `limit`, what the space's limit adds | 600 pairs, S4h | a rule on S4l's lines | 7 |
| `step`, CCSD(T)'s step in the wider space | 168 pairs, S4n | a rule on solves the pairs have, formed on 156 | 3 |
| `arms`, what the arms answer | 3,912 pairs, 4,640 triples, arms moved | S4r's forms on the 68 numbers | 9,224 |

Its places: `K/map5s.json:3`; `K/S4H_RESULTS.md:32-38`, `:118`; `K/S4N_RESULTS.md:34-35`, `:51-53`;
`K/DELTAS.md:25`; `K/s4r_runs/rows4r.json:96-100`. The 9,224 are the numbers of S4r's kinds 4 to 22: 734 four
times and 617 twice, 731 and 615 so, 28 and 20 so, and 748 (`K/src_s4r/9r_pulls4.wat:98-99`). They fill the
record from @5184 to its digest @78976 (`:32-33`), by arithmetic here.

### 2b. The new words

| # | new word | what it is | the tier that solves it |
|---|---|---|---|
| W1 | `inner` | the inner electrons and light's speed, one word a pair | S4i, brief 36, in work |
| W2 | `lag` | the electrons' lag behind the nuclei, a pair word by mass | S4g, brief 37, machine 11 |
| W3 | the crowd's level | the arms' level in the summed pull less the words, a molecule's word | S4m, machine 6 |
| W4 | ice's draws | pairs and triples at ice's own places | law 7's own tiers, the ice line |
| W5 | the kept spread | the nuclei's width, held in the walk; no word of the map | S5g, with S5c and S5i |
| W6 | one pass, one sheet | every unit walked under one law, one column | S5e, brief 38, machine 14 |

| # | its kind in law 7 today | the form | formed numbers | rows of solves |
|---|---|---|---|---|
| W1 | `limit` and `step` | solved on a part, a rule for the rest | 7 and 3 | 600 pairs; 156 of 168 |
| W2 | `arms`, at hydrogen's mass | ten levels in S4r's record | 9,224 | 3,912 pairs, 4,640 triples |
| W3 | `arms`, and the head's bendings | six pulls a neighbour, on ten states | the same, and 4 | the same |
| W4 | 7 draws of pairs, 9 of triples | a name, its twins, `ln` | none | 7,837 pairs, 28,085 triples |
| W5 | none: a classical walk | the count, read after the walk | 13 and 6 | 102 heard rows |
| W6 | two sheets | one function of the fluid, one of ice | 20, or 50 to 80 | the pass's units |

| # | smallest change of the map | smallest change of the kernel's pass |
|---|---|---|
| W1 | a fifth word by `--inner FILE`; the moved rest in a fork of S4r's record | none |
| W2 | a sixth word by `--lag FILE`; two masses in the map's JSON head | none |
| W3 | none: no row holds a molecule's word | none: S4m's host hears it on the kept places |
| W4 | `--add FILE`, a draw by name; no text | none |
| W5 | none | S5g's fork of `99_water5.wat` and its `9z_spread5.wat` |
| W6 | none | none in the law; 17 words more on the spread's page |

**W1, `inner`.**
- What: second order with all twenty electrons of a pair, less the same with each oxygen's inner orbital left
  out, and the light's part by the slope of the energy in a share. The two are one word a pair
  (`INNER.md:8-15`). Triples take none: both parts are under a thousandth of a third (`INNER.md:76-77`).
- The carry: S4i solves S4h's 600 pairs, and a function of two terms carries the word to the other rows: the
  four contacts' `exp(−3(r − 2))` and the oxygens' `exp(−3(R − 3))`, Å (`INNER.md:71-73`, `:124-129`). On trial
  two contacts' numbers leave 0.006 of 0.111 kJ/mol rms on 156 pairs (`INNER.md:42`).
- The map: `WORDS.pairs` gains `inner`, a pair's row grows by 4 bytes, and `lineOf` and the room's line add the
  word after `arms` (`K/map5s.mjs:45-47`, `:196-197`, `:236-238`). `--inner FILE` has `--arms`'s form, a file
  bound to the rows (`K/map5s.mjs:369-389`, `:406-413`). `run4i.mjs rows` writes the word of every pair of a
  map's rows (`INNER.md:128-129`).
- Smaller yet: the word summed into `step`'s place, the row at 52 bytes. `INNER.md:130-132` does so on a copy
  outside the tree. The word is then read by no one alone.
- The rest: a lone water rests at 0.9578 Å and 104.48° with both parts, on trial (`INNER.md:43`). A fork of S4r's
  record takes `δ` with both moves, and S4r's forming runs again at the moved rest. Then `r_words` forms every
  row's arms' word again, and `--arms` lays them with the head's charge and bendings (`INNER.md:74-75`,
  `:132-134`; `S4I.md:88-90`; `K/briefs/PULLS.md:51-53`, `:94-97`; `K/map5s.mjs:387`). `kernel_s4r.wasm` and
  its pins stay byte for byte.
- The pass: no instruction changes. The pair's 396 numbers take the word through the line.

**W2, `lag`.**
- What: the sum over the nuclei of `⟨dΨ/dX│dΨ/dX⟩/2M`, the pair less its two waters (`N/LAG.md:3-6`). It falls
  as one over each nucleus's mass.
- The tier, S4g: each nucleus is moved by a step to each side along each axis, the mean field is solved at both
  places, and the two states' overlap gives the square of the state's slope. It solves one water, a pair and
  three, and it weighs the slopes by the nuclei's masses, so one solve reads every isotope
  (`M11/briefs/LAG.md:9-13`). Its `part` holds each nucleus's own term, and a nucleus of twice the mass halves
  its term by bits (`M11/briefs/LAG.md:62`, `:91`). The kernel's text stands, equal to its referee at 120
  records, with its tests G0 to G7 passed and 18 of 18 planted faults caught
  (`M11/water_runs/lag/REPORT.md:10-14`, `:23-31`).
- Read at the count's masses, 1 u for hydrogen and 16 u for oxygen, in aug-cc-pVDZ: a lone water 7.0757 kJ/mol,
  and one bond's part −0.0737 kJ/mol, each water in the pair's functions
  (`M11/water_runs/lag/REPORT.md:16-17`, `:42-45`). On trial, by an outside mean-field program: 7.064 kJ/mol,
  and the pair's part −0.063 kJ/mol at 2.83 Å and −0.086 at 2.58 Å (`N/LAG.md:9-11`).
- Its kind today: `arms` is the one word that goes with a nucleus's mass. S4r's record holds the lone water's ten
  levels at hydrogen's mass (`K/src_s4r/9r_pulls4.wat:28-34`), and a row holds the finished word. Another isotope
  is another record and another file of words (`N/HEAVY.md:19-21`).
- The map: `WORDS.pairs` gains `lag`. The file of `--lag` holds two numbers a pair, the hydrogens' sum and the
  oxygens' sum of `⟨dΨ/dX│dΨ/dX⟩/2`. The host forms the word as the first over hydrogen's mass plus the second
  over oxygen's, and the map's JSON head names both masses. One file of solves serves every isotope.
- The lag is a straight line in one over each mass, and the arms' word is not. The kernel's head of 128 bytes
  keeps its words, so law 7's rows form law 7's record by bits in the new host (test L1).
- The carry: a pair is 108 solves, 32 s by the referee in aug-cc-pVDZ (`M11/briefs/LAG.md:36-38`). The line
  solves 24 pairs of S4h's liquid list in two spaces and 189 more in aug-cc-pVDZ, and it forms a short function
  of the oxygens' distance and the turnings, which writes the word of every row
  (`M11/water_runs/lag/REPORT.md:51-53`; `N/LAG.md:35-37`).
- The masses: S4g takes the count's, and the map's host types 15.9949146196 and 1.00782503223 u. The declared
  ones move a lone water's lag by 0.1% (`M11/briefs/LAG.md:49-50`; `K/map5s.mjs:363`).
- The lone water's lag is the same in every phase of one isotope, and no row holds it.
- The pass: no instruction changes.

**W3, the crowd's level.**
- Today, near: S4r forms six numbers a neighbour, three slopes and three curves of the two arms and the angle,
  from the 68 numbers that law 7 gathers (`K/briefs/PULLS.md:9-12`, `:68-77`). `$r_answer`, `A` below, is the
  lowest level of ten states under a pull, and 0.0 under none (`K/briefs/PULLS.md:87-89`;
  `K/src_s4r/9r_pulls4.wat:739`). A pair's word is both waters' answers. A triple's is
  `Σ_w [A(both) − A(one) − A(other)]` and the own form (`K/briefs/PULLS.md:94-97`).
- Today, far: the head holds the held water's charge and three bendings. So the pass's own field, which is all
  the neighbours', carries the arms' answer past 14 bohr (`K/briefs/PULLS.md:14-15`, `:91-96`; `K/DELTAS.md:24`).
- What the words leave out: one triple's own pull against another neighbour's pull or another triple's own
  pull; three and more pair pulls together; the states past the ten (`M6/water_runs/arms/REPORT.md:81-84`).
- The trial's finding, on law 7's own places: the level whole on 343 states less the words is −0.071 ± 0.019
  kJ/mol a molecule of the liquid in a bath at 300 K, and −0.201 ± 0.016 of ice at 240 K
  (`M6/water_runs/arms/REPORT.md:93-103`). The liquid's is over the line's bar of 0.05, so the line builds the
  tier S4m (`:113`).
- The tier's own reading, on twenty states with the module's own pull: −0.036 ± 0.021 kJ/mol in the liquid and
  −0.198 ± 0.015 in ice. Its push at 1 g/cm³, at places that stand still, is −13.5 ± 5.3 MPa and
  −64.9 ± 4.4 MPa. The own pull's form leaves a doubt of 0.047 and 0.058 kJ/mol. So the liquid's part is under
  the bar and under its form's doubt, and ice's stands three of its doubts from 0 (`M6/S4M_RESULTS.md:15-28`).
- The tree names the same part with −0.03 kJ/mol and −11 ± 3 MPa a molecule of the liquid, on trial
  (`K/briefs/PULLS.md:134-135`; `K/S5S_RESULTS.md:176`). S4m's reading of the liquid agrees with it.
- The pair pulls alone, past second order, give −0.0040 ± 0.0008 kJ/mol, beside the lead's −0.0042 ± 0.0002
  (`M6/water_runs/arms/REPORT.md:36`; `I/elec.final.md:15`). So the own pulls among other pulls and the states
  past the ten carry the word (`M6/water_runs/arms/REPORT.md:88-91`, `:101-102`).
- Ice's offset: the arms' zero-point part takes 3.4% off the volume of law 7's ice, at rest and at 240 K. The
  lead foretells 6 ± 1.5% where the arms are held rightly and near 3.5% where the offset sits in them, and the
  reading is the second (`M6/water_runs/arms/REPORT.md:129-142`; `N/ARMS.md:21-23`). The variant that reads it
  keeps law 7's charge and bendings in the head (`M6/water_runs/arms/REPORT.md:205-206`). The solve of the arms
  in a crowd, #554's, has its bar written, and its solves run (`M6/water_runs/arms/REPORT.md:211-220`). Its reader
  sets three things side by side: the arms' lowest level by the solves of the crowd's pairs and triples, the
  same by the law's summed pull, and the words (`M6/water_runs/arms/crowd6.mjs:1-4`).
- The tier, S4m: it forms a triple's own pull as three slopes and three curves, adds every neighbour's pull and
  every triple's own pull of one molecule, answers the sum on twenty states, and takes off what S4r's words
  hold. `a_level` is that word of a molecule (`M6/briefs/SUMMED.md:3-6`, `:10-16`, `:62-64`). Its module has
  5,068 pages and 267 exports, its gate reads 7 of 7, and 12 of 12 planted faults are caught
  (`M6/S4M_RESULTS.md:4`, `:36`, `:55`).
- Its record of 133,528 bytes holds 2,969 numbers for each of four even targets and 1,195 for each of two odd
  ones: 14,266, by arithmetic here. The host forms them on S4r's 482 triples with nineteen places, solves that
  the tree has, in 58 s of a processor (`M6/briefs/SUMMED.md:44-45`, `:54-57`; `M6/S4M_RESULTS.md:71`).
- The tier builds no term of a law. What the words miss is a molecule's, of all its neighbours at once, and
  law 7's rows are pairs and triples (`M6/briefs/SUMMED.md:17-18`; `M6/S4M_RESULTS.md:92`). So no row takes it,
  and the map keeps its words.
- The smallest way in: the word is heard on the pass's kept places. `run4m.mjs read` takes kept frames and
  writes a line a molecule (`M6/briefs/SUMMED.md:65-66`), and the sheet takes its mean and its slope as a piece
  at first order (`G/build/pieces/REPORT.md:22-28`). The kernel's pass changes no instruction.
- The whole way in: the level in the walk, behind bit 65,536 of `off`, which law 7 refuses today
  (`K/src_s5s/9l_law7.wat:51`, `:229-230`; `K/gate5s.mjs:723`). It asks for the level's slopes in every
  neighbour's place. S4m forms none: its push is read on frames spread by `e^−0.015` and `e^+0.015`
  (`M6/S4M_RESULTS.md:30-32`). A molecule of 52 pairs and 600 triples costs 29 ms of a processor, and a
  molecule of the liquid has 55.7 neighbours and 3,054 triples (`M6/S4M_RESULTS.md:18`, `:70`). So a look at
  1,200 molecules costs 34.8 s at 600 triples a molecule and more at 3,054, by arithmetic here, where law 7's
  whole look costs 91 ms. It is a tier past S4m.
- On a row the level is small and not 0.0: it answers on twenty states where the words answer on ten, and its
  own pull is a formed one. The states past the ten matter where pulls sum, and not in a pair's word
  (`M6/water_runs/arms/REPORT.md:109-111`; `M6/briefs/SUMMED.md:36-37`). In the walk, each row's
  line then has the law's own level of that row taken off, one word more by the host, so the forming holds the
  solves (test L8).
- The own pull's doubt is the largest of the tier's numbers. It stands on 482 triples, twins of triples with
  nineteen places take it down, and none is solved (`M6/S4M_RESULTS.md:93-94`).
- Where #554 finds the formed pulls short at ice's places, the smallest change is S4r's forms formed again with
  the crowd's pairs and triples, a new edition of its record, and every row's arms' word laid again by `--arms`:
  this reader's reading. The kernel's pass changes no instruction. The crowd's solves are of pairs and triples,
  so no solve of four waters is asked.
- Memory: S4r's `$RNUM4` stands at 0x13C20000 (`K/src_s4r/00_memory.wat:8`, `:440`), and S5g lays `$GW5` at the
  same address (`SPREAD.md:71`). A module with both moves one of them.

**W4, ice's draws.**
- Today: 7 draws of pairs and 9 of triples (`K/map5s.json:28-152`). The ice line's task 1 is read: no draw of
  law 7's own is drawn from ice, and no twin is. Of law 6's own rows, 2,630 pairs and 3,040 triples, 84 triples
  are named for an ice. By shape 1,465 bonded pairs and 1,862 triples of the map stand in ice's ranges, 410 and
  572 of them rows of twins (`M9/water_runs/ice/REPORT.md:25-35`, `:45-50`). A kind holds 32 draws
  (`K/map5s.mjs:31`, `:140`).
- A draw is a name, how many twins it drew and the logarithm of its two spreads' ratio (`K/map5s.mjs:16-31`).
  The wall is a draw of 461 pairs that no liquid meets (`K/briefs/FINE.md:171-177`; `K/map5s.json:84-88`).
- A twin enters the forming as its sum and its difference, and the difference holds the slope
  (`K/briefs/FINE.md:151`). For the pairs, a draw of 20 twins or more has two rows more, its push and its energy
  over the draw (`K/briefs/FINE.md:159-160`; `K/src_s5s/9e_form5.wat:114`, `:1882-1884`). So ice's pairs hold
  ice's push in the forming.
- The map: `--add FILE` (`K/map5s.mjs:5`, `:414-430`). The words by rule, `arms`, `inner` and `lag`, are written
  for every row after ice's rows join. The pass: no instruction changes.
- To check in the build: `s_left` prints every draw's push by one number, 19.6 MPa a kJ/mol
  (`K/src_s5s/9e_form5.wat:115`, `:2445-2446`), and a molecule of ice has more room than one of the liquid.

**W5, the kept spread.**
- What: each molecule is laid to both sides of its place by its own four widths at every step, and the law is
  asked twice (`SPREAD.md:9-18`). No table of pairs holds it: the pairs' springs hold 0.72 of the word in law
  7's ice at 240 K and 0.774 ± 0.006 in its liquid at 300 K, on trial (`I/kept.final.md:34`).
- Today: law 7's nuclei are classical in every walk (`K/S5S_RESULTS.md:34-36`). The count is read after the walk
  and takes too much (`K/COUNTED_RESULTS.md:38-43`). The counted sheet moves the classical readings by functions
  of 13 and of 6 numbers, on law 7's 102 heard rows (`K/briefs/COUNTED.md:80-95`, `:106-107`; `STEP.md:79`).
- The pass: S5g's three edits of `99_water5.wat` and its fragment over the law's own (`SPREAD.md:69-73`). Widths
  of zero give S5s's walk by bits (`SPREAD.md:52-53`, `:128`). Mode 2 walks the classical twin on the same
  module and reads the gap there (`SPREAD.md:15-16`, `:93-96`). S5c's count stands where S5n's stands, and a
  step of zero gives S5n's reading by bits (`STEP.md:15`, `:82-84`).
- In work: the module's second edition, 1,817,465 bytes, under which a classical twin holds its own widths. The
  tier is not shipped, and its gate is not read (`N/SPREADK2.md:3-9`).
- Read on trial by the first edition: law 7's liquid in a bath of 300 K, four walks of 600 molecules, 50 ps each,
  at 0.9982 ± 0.0007 g/cm³ and −39.756 ± 0.063 kJ/mol a molecule. The potential falls over the 50 ps, by 0.1 to
  0.6 kJ/mol (`M13/water_runs/spread/REPORT_B.md:10-13`, `:22-26`, `:39-42`).

**W6, one pass, one sheet.**
- Today: `row5s.mjs pass` walks every unit, and `press5v.mjs` takes the law by `--law` (`K/row5s.mjs:347-394`).
  A unit's file names its module's sha256 and its law (`K/row5s.mjs:123`). The pass's module is the law's fold
  with the book and the count, 5,285 pages (`M7/water_runs/pass/REPORT.md:25-27`). `sheet5v` lays a sheet from
  one file of readings, by a function of 20 numbers or a wider one of 50, 55 or 80 terms
  (`K/briefs/SHEET.md:97-114`, `:122-127`).
- The host: `row5X.mjs` is `row5s.mjs` with S5g's and S5c's calls. Each unit is walked spread and classical, is
  heard on both, and keeps its places and its spectra (`N/PASS.md:5-6`, `:25-27`; `I/law8.final.md:7`). The free
  energy is the mean of the two counts, half each (`I/kept.final.md:57`).
- The sheet's rule: the widths change with temperature, and that slope enters every energy, heat and entropy
  row (`I/kept.final.md:77`; `G/PLAN.txt:41`). A note of this round works it out, by hand on one spring and on
  no walk (`G/lit/sheet_design.md`, parts 3 and 7). With each molecule's own widths the builder's functions keep
  their form. The energy handed gains the motion that the widths hold over 3kT, by 17 words more on the spread's
  page. The module of the pass is the book laid over a folder with S5g's files: `kernel_s5g.wasm` has no book.
- The tier S5e, brief 38, builds this on law 7, on machine 14: a fork `src_s5e/` of `src_s5g/` with the 17
  words; the book laid over law 7's folder with the count's file and the fork's three files; forks of the
  pass's hosts, whose energy adds the widths' motion; one gate, the design's tests S1 to S7; and the builder
  unchanged (`N/KEPTSHEET.md:25-41`). The lead's choices on the design's eight open points stand there
  (`N/KEPTSHEET.md:43-55`). The design's copy for that line is `N/SHEET_DESIGN.md`.
- So law 8's pass is S5e's module built over law 8's folder, and S5e's hosts with law 8's name: the smallest
  change, and this reader's reading. S5e's pass walks law 7's units from 200 K up, in the region 225 to 750 K
  and up to 100 MPa, and takes the classical pass's three conductivities (`N/KEPTSHEET.md:58-62`, `:68-70`).
- The builder's rule inside the dome is written before the readings (`I/law8.final.md:8`).

### 2c. What decides each word's form, and the fallback

| # | the result that decides | whose | in at this reading | the fallback |
|---|---|---|---|---|
| W1 | FI3 to FI5, FI7; CCSD(T)'s share in 0.80 to 0.90 | S4i | the share, on one pair | no word; W15 named |
| W2 | tasks 4 to 6: the pairs' form, ten triples | S4g, machine 11 | the gate; one bond | no word; the lag named |
| W3 | the level less the words, bar 0.05; #554's crowd | S4m, machine 6 | S4m; ice's 3.4% | law 7's words stand |
| W4 | task 3: the miss's push at ice's places, bar 50 MPa | the ice line | task 1 | no draw; ice's offset open |
| W5 | T1, T4 to T6; the ring in 0.91 to 0.97 | S5g and three lines | the liquid at 300 K | the count after the walk |
| W6 | S5e's gate; the builder held to the slabs | machines 14, 4, 7 | the hold's reader | the counted sheet's way |

- **W1.** FI3 is the word by distance. FI4 is what the function leaves out: 0.006 of 0.111 kJ/mol rms, bar
  0.012, and a miss adds a second rate. FI5 is the liquid's share and its slope: −0.240 and −0.10 kJ/mol, bars
  0.020 and 0.05. FI7 is the moved rest: +0.09 kJ/mol a molecule, bar 0.03 (`INNER.md:160-164`). CCSD(T)'s
  share of the inner part under 0.80 or over 0.90 opens "no share" again (`INNER.md:65-66`;
  `I/elec.final.md:27`). In: the module, equal to its pins by bits; FI2, the bond's word at −0.0997 kJ/mol; FI6,
  the rest's two moves; the share at 0.829 on one pair at 2.83 Å. In the queue: the 600 pairs, so FI3 to FI5,
  and the copies, so FI7 and FI8 (`G/build/w15/REPORT.md:3-4`, `:29-31`, `:35-36`). In as foretold: one word a
  pair, solved on 600, carried by the function. Fallback: no word. The trial's rule of 156 pairs is a published
  program's, and the build reads none of it (`INNER.md:5`, `:21`). W15 is then named left out. The tree names
  it with +0.6 ± 0.2% of the density and −0.41 ± 0.03 kJ/mol a molecule, eight walks on trial
  (`K/S5S_RESULTS.md:175`). The brief in work reads −0.240 kJ/mol and +0.24 ± 0.05% on kept places
  (`INNER.md:45-46`).
- **W2.** Task 4 solves the pair's part on at least twenty pairs of S4h's list in aug-cc-pVDZ and aug-cc-pVTZ.
  Task 6 forms it as a short function of the oxygens' distance and, where needed, the turnings. Task 5 reads
  ten triples and says whether pairs hold the three's part within 10% (`N/LAG.md:31-38`). In: the kernel's
  text with its gate and its faults, a lone water and one bond. The pairs' and the triples' solves run, and
  tasks 4 to 6 have no number (`M11/water_runs/lag/REPORT.md:23-33`, `:51-58`). Pairs hold: one word a pair,
  carried by the function. Pairs fall short: the three's part takes a second word of the triples with a form of
  its own, as `wide` has, or is named left out. Fallback: no word; the lag is named with −0.12 ± 0.04 kJ/mol a
  molecule of the liquid, foretold (`N/LAG.md:38`).
- **W3.** Task 2 reads the level whole in the summed pull on 200 molecules of the liquid and 200 of ice, the
  words as built beside it. Over 0.05 kJ/mol a molecule of the liquid it is a tier (`N/ARMS.md:17-20`,
  `:27-29`). In: the trial's −0.071 ± 0.019 kJ/mol in the liquid, over the bar, and the tier S4m built on it,
  whose own reading is −0.036 ± 0.021, under the bar and under its form's doubt. In ice both read 0.2 kJ/mol
  (`M6/water_runs/arms/REPORT.md:188-196`; `M6/S4M_RESULTS.md:66-74`). In: task 3, which seats ice's offset in
  the arms' zero-point part, at 3.4% of the volume (`M6/water_runs/arms/REPORT.md:141-142`). Not in: #554's
  solve of one water's stretch among one to four neighbours at 2.65 to 2.90 Å. There a slope of 1.3 to 1.6 times
  the word's at four neighbours seats ice's offset in the arms, and 1.0 ± 0.1 clears them
  (`I/ice0.final.md:21`, `:31`; `M6/water_runs/arms/REPORT.md:211-220`). The comparison that decides the form
  is the crowd's reader's: the level by the solves beside the words and beside the law's summed pull, each with
  its slope in the oxygens' distance (`M6/water_runs/arms/crowd6.mjs:1-4`; `M6/water_runs/arms/REPORT.md:215-217`).
  What follows is this reader's reading. The summed pull holds the
  solves' level: the form is S4m's, heard on the kept places. The summed pull falls short of it: the pulls'
  forms take the crowd's rows, and S4r's record is formed again. S4m's push in ice at ice's own density is 0.93
  of 64.9, so 60 MPa inward (`M6/S4M_RESULTS.md:23`, `:31-32`). That is 0.19 to 0.30 of the 260 ± 60 MPa that
  closes ice's offset on trial, by arithmetic here (`M9/briefs/ICE.md:3`). Its 0.198 kJ/mol is a tenth of the
  1.9 kJ/mol of zero-point energy that the plan asks of the ice issue (`G/PLAN.txt:66`). The two regimes differ:
  places at 240 K, and ice at 0 K. Fallback: law 7's words stand, and the part past them is named with S4m's
  sizes.
- **W4.** Task 2 solves 60 bonded pairs, 60 second neighbours and 60 triples of ice. Task 3 strains the lattice
  by −2% and +2% in volume and reads the miss's push. Over 50 MPa, task 8 hands the rows as a list in the map's
  own form (`N/ICE.md:18-26`, `:40-41`). In: task 1. The list of solves runs, at 227 solves by that commit's
  message, and task 8 waits for task 3's push (`M9/water_runs/ice/REPORT.md:8-18`). Closing ice's offset takes
  260 ± 60 MPa inward, on trial (`M9/briefs/ICE.md:3`). Fallback: no draw. The fresh twins stand as a test of
  S5's form (`K/briefs/FINE.md:199`), and ice's offset stays open by name (`K/DELTAS.md:51`, `:57-58`).
- **W5.** S5g's T1 is zero by bits, T4 a published ice at 0.925 ± 0.002 g/cm³, T5 each kind's heat within 1 K,
  T6 the cost, at most 2.2 of S5s's (`SPREAD.md:128-133`). In: the kernel walks, and a first look has widths of
  zero by bits (`G/build/kept/REPORT.md:3-4`, `:17-18`). S5c's G3, a step of zero by bits, is green, and its
  walks G1 and G2 wait (`G/build/count/REPORT.md:3-4`, `:19`, `:24`). Machine 12 walks T4 and T5, and machine 13
  walks law 7's liquid and ice, spread and classical (`N/SPREADK.md:8-9`, `:69-87`). In, from machine 12: widths
  of zero give the classical walk's lines, and doubled squares of the widths are caught
  (`M12/water_runs/spread/REPORT_A.md:26-32`). In, from machine 13: the liquid at 300 K, its density's error
  0.0007 g/cm³ under the bar of 0.003, each of sixteen mean heats within 0.19 K of 300 K, and a potential that
  falls over the 50 ps read; the classical twins walk (`M13/water_runs/spread/REPORT_B.md:22-26`, `:38-42`).
  The three line's B2 and B3 hold the kept word within 5% of the exact (`G/build/three/REPORT.md:56-57`). The
  ring of eight reads law 7's liquid at 300 K and its ice at 235 K, or at 240 K in the walks line's task.
  Outside 0.91 to 0.97 of the count with its step right, the mean of two ends falls for law 7
  (`G/PLAN.txt:54`; `N/WALKS.md:44-45`). In, on a published liquid at 300 K: the ring of eight stands
  0.05 ± 0.12 kJ/mol over the spread walk, and its bar of ± 0.08 is missed at two seeds
  (`M10/water_runs/walks/REPORT.md:66-73`). Fallback: the classical walk with S5c's count read after it, two
  columns as law 7 has, the step right.
- **W6.** S5e's gate, the design's tests S1 to S7 with their planted faults, decides the sheet's rule, and its
  pass of law 7 is the first sheet of one column (`N/KEPTSHEET.md:39-40`, `:71-77`). No file of S5e is seen.
  The hot line's task 4 holds the builder's function to the slabs' critical point, with a planted fault
  in its gate (`N/HOT.md:24-27`). In: its reader, which reads real water at 646.52 K, 0.57 K under 647.096 K,
  and the hold as built, by three readings more with the builder byte for byte. The slabs walk
  (`M4/water_runs/hot/REPORT.md:21`, `:25`, `:44-50`). The pass line's six boxes at 0.97 and 1.05 g/cm³ settle
  the density's slope (`N/PASS.md:32-33`; `I/kept.final.md:40`). Its module gives one part of a unit to the
  tree's last digit (`M7/water_runs/pass/REPORT.md:30-31`). Machine 13 reads the free energy that the spread
  adds (`N/SPREADK.md:80-81`). Fallback: the counted sheet's way on the classical pass with S5c's count, and
  the critical point told as the sheet's own place (`N/HOT.md:15`).

### 2d. The arithmetic that sizes it

- A pair by `h_pair` costs 67 s on one thread (`K/S4H_RESULTS.md:72`). `i_pair` is foretold at 9 s on one
  thread, its bar 18 s (`INNER.md:158`). A pair's lag is foretold at 32 s, its bar 64 s
  (`M11/briefs/LAG.md:106`).
- A step of the spread walk costs 2.0 of a classical one on trial, its bar 2.2 (`SPREAD.md:45`, `:133`). A unit
  walked spread and classical costs 3.0 to 3.2 of law 7's unit, by arithmetic here. Machine 13 reads 17.2 s of
  a processor a ps of 600 molecules, four walks at once (`M13/water_runs/spread/REPORT_B.md:43`).
- A ps of 1,200 molecules of law 7 costs 18.5 s, and a whole look 91 ms (`K/S5S_RESULTS.md:132`, `:142-143`).
- A molecule of law 7's liquid has 55.7 neighbours and 3,054 triples under 14 bohr, and one of its ice 49.1 and
  2,504 (`M6/water_runs/arms/REPORT.md:62`, `:70`). A look at 1,200 molecules of the liquid sums 3.7 million
  own pulls, by arithmetic here. The level costs 29 ms a molecule of 52 pairs and 600 triples
  (`M6/S4M_RESULTS.md:70`).
- The pass's module of law 7 has 5,285 pages, and law 7's own 5,058 (`M7/water_runs/pass/REPORT.md:25-26`;
  `K/S5S_RESULTS.md:4`). S5g's has 5,300, with the count and without the book (`SPREAD.md:70-71`).
- A pair's row of six words is 60 bytes, by arithmetic here from `K/map5s.mjs:33-36`.

## 3. Choices made here

1. **A word of the rows stays a word of the rows.** The kernel's forming reads one line a row, so `inner`, `lag`
   and ice's draws change a host and no kernel text.
2. **Law 8 is law 7's text on new numbers**, where no new part enters the pass: one fragment of data in a folder
   of its own, and the calls keep `k = 7`. Staged with law 7's numbers, the build writes `kernel_s5s.wasm` byte
   for byte, which is the test by bits.
3. **Each new word has its own place in a pair's row.** The sum alone serves the forming. A named word lets
   the gate take one word out, and lets another isotope read the same file.
4. **The lag's file holds the hydrogens' and the oxygens' parts apart**, and the map's JSON head names the
   masses.
5. **The crowd's level is heard on the kept places**, at first order, by S4m's host. It is a molecule's word,
   so no row takes it. In the walk it is a tier past S4m, and the pass does not wait for that tier. Where #554
   finds the pulls' forms short in a crowd, S4r's record is formed again and the rows' arms' words with it.
6. **Ice's places are draws by name**, as the wall's are.
7. **The spread stands in the pass, by S5e's module and hosts.** A classical twin by mode 2 stands beside each
   unit that feeds a free energy, as the lead chooses for S5e, and the classical column stays as the control
   (`N/KEPTSHEET.md:53-54`; `G/PLAN.txt:66`).
8. **Every unit keeps its places and its spectra.** A piece that ships after the module is read at first order
   on law 8's own places, with no second pass (`G/build/pieces/REPORT.md:22-28`; `I/elec.final.md:25`).
9. **The module is final before the first unit.** A word whose tier has not shipped by then is left out by
   name, with its size.
10. **Ice under 200 K is read by its modes or by the ring**, for the spread walk's range is 200 K and up
    (`I/kept.final.md:64`; `G/PLAN.txt:16`).
11. **The flow numbers are the classical column's.** A walk with draws and baths gives no diffusion
    (`I/kept.final.md:78`; `SPREAD.md:21`).
12. **Every row is foretold before the sheet is walked**, and no number moves toward real water
    (`G/PLAN.txt:66`; `T/BUILD_MODE.md:87-89`).

## 4. Build, precisely: the order that lets the pass start earliest

The text and the hosts do not wait for the words. They are built and gated on law 7's numbers, by bits, and the
words then change data alone. B1 and B2 need nothing that is in work; B3 and B4 need S5g and S5c, and S5e
builds both on law 7 (`N/KEPTSHEET.md:31-38`).

- **B1, the map's host**, `map5X.mjs`, a fork, with its own `map5X.json` and `.bin`: a pair's row of six words;
  `--inner` and `--lag`; the masses in the JSON head. The line adds the new words after `arms`, so law 7's sum
  keeps its order. A file of words is bound to the rows' bodies and not to their words. Today the binding is the
  SHA-256 of the whole `.bin` (`K/map5s.mjs:371-376`), under which a second file of words is refused once the
  first is laid. `r_words` reads a pair's solve with its limit (`K/briefs/PULLS.md:94-95`): `inner` and `lag`
  stay out of that line.
- **B2, the law's text.** A folder `src_s5X/` holds law 8's numbers as data, `9n_numbers5.wat` in `--lay`'s
  form, over `src_s5s/`'s in the fold (`K/row5s.mjs:280-292`; `K/briefs/FINE.md:165-167`). The hosts lay the law
  as they do (`K/row5s.mjs:61-66`). Where the level enters the walk, its fragments and a fork of `9l_law7.wat`
  stand there too, the referee first (`T/BUILD_MODE.md:68-70`).
- **B3, the walk's module**: the fold, the spread's three files and S5c's count over it, and the book over all
  (`SPREAD.md:69-73`; `STEP.md:82-84`, `:106-108`; `G/lit/sheet_design.md`, part 3.4). It is S5e's module of
  the pass with law 8's folder where law 7's stands (`N/KEPTSHEET.md:34-35`). The pass, walks and hot lines
  build law 7's module with the book and the count so today, by `build_s5n.sh FILE "" s5v --law DIR`
  (`M7/water_runs/pass/REPORT.md:25-27`; `M10/water_runs/walks/REPORT.md:8-9`;
  `M4/water_runs/hot/REPORT.md:3-5`).
- **B4, the pass's host**, `row5X.mjs`: `row5s.mjs`'s verbs, the `g_` calls after the law (`SPREAD.md:117-120`),
  `u_step` (`STEP.md:88-89`), the energy with the widths' motion. It is S5e's fork of the pass's hosts with
  law 8's name (`N/KEPTSHEET.md:36-38`). One unit of law 7's pass is walked again with widths of zero and a
  step of zero, and its numbers are the tree's by bits (`N/PASS.md:22-24`).
- **B5, the words**, each a file as its tier ships. Ice's rows join first, by `--add`. Then, for every row: the
  arms' words with the moved rest, `inner` by `run4i.mjs rows`, and `lag`'s two parts. The crowd's level asks
  for no file of words.
- **B6, the forming and the laying**: `--form`, `--lay`, the build, the pins, the gate twice green, the faults.
- **B7, the foretelling**: every row of the sheet, from law 7's spread walks and the pieces heard at first order
  on kept places, in the brief before a unit is walked (`G/PLAN.txt:56`, `:66`).
- **B8, the pass**: the clock, R1's sides, the dense places first (`K/row5s.mjs:358-363`), spread and classical,
  places and spectra kept, the hot slabs of #552 with it (`I/law8.final.md:7`). Machines share a pass by
  `--only` (`K/row5s.mjs:344-346`).
- **B9, the ring** reads the liquid at 300 K and the ice at 235 K beside the pass (`I/ring.final.md:26`).
- **B10, the hearings on the kept places**: the crowd's level by S4m's host, and any piece that ships late.
- **B11, the readings, the sheet once, the gates once**, then the cube, `DELTAS.md`, the page.

The pass's start waits on S5g, S5c and S5e shipped, on the rows' words, and on no word of the crowd. The rows'
words wait on S4i's 600 pairs, on S4g's function and on the ice line's list. By choice 9 the pass waits on no
word that is late, and by choice 8 a late word is read on the kept places. The forming and the arms' words cost
seconds, so the last word's file is the last thing the pass awaits. An arms' word formed again after #554
changes every row's line. Where it comes after the pass's start, the law is formed again, and the kept places
are read under both editions at first order (choice 8).

## 5. Done when

`node gate5X.mjs` is green twice with equal lines but the cost's, and `node plants5X.mjs` catches every fault
(`T/BUILD_MODE.md:60-61`, `:73-78`). Each test names a planted fault. L0 to L4 hold law 8 to law 7 by bits where
nothing new enters. L2, L4, L10 and L11 are S5e's tests of the same things, held on law 8's module
(`N/KEPTSHEET.md:31-40`).

- **L0 the text.** Staged with law 7's numbers, the law's build writes `kernel_s5s.wasm` byte for byte, and
  S5s's 1,957 records hold on it (`K/S5S_RESULTS.md:4-5`, `:111`; `T/engine/ci-gates.sh:932`). Where the level
  enters the walk, the same records hold with its bit set. Fault: the term left on under its bit.
- **L1 the old file.** Law 7's rows in the new host, `inner` and `lag` at 0.0, form law 7's record, digest
  0x7f9d1a3a6df4f7e3, and `--lay` writes `src_s5s/9n_numbers5.wat` byte for byte (`K/S5S_RESULTS.md:7`;
  `K/briefs/FINE.md:166-167`). Fault: a word summed twice into the line.
- **L2 the walk.** The walk's module on law 7's numbers, widths of zero: 120 waters, 40 steps, the places,
  velocities, pushes and both energies are `kernel_s5s.wasm`'s by bits, on every look and on a beat of 2
  (`SPREAD.md:128`). Fault: one side only (`SPREAD.md:138`).
- **L3 the count.** A step of zero gives S5n's reading by bits (`STEP.md:15`, `:116`). Fault: the step's weight
  left in at a step of zero.
- **L4 a unit.** A unit of law 7's pass by the new hosts, widths of zero and a step of zero, writes the tree's
  file but for its list of calls (`N/PASS.md:22-24`; `G/lit/sheet_design.md`, part 3.9). Fault: the mode left
  off in a unit.
- **L5 the words' rows.** A file of words made for other rows is refused. Fault: the binding left out.
- **L6 the mass.** A nucleus of twice the mass halves its own part of the lag (`N/LAG.md:29`). A row's `lag` is
  the 32-bit number of the hydrogens' part over hydrogen's mass plus the oxygens' part over oxygen's, by bits.
  Fault: the oxygens' part over hydrogen's mass.
- **L7 the forming.** The whole file forms the record by bits, and a small set is the gate's own least squares
  within 1e-6 kJ/mol (`K/briefs/FINE.md:197`). An ice draw of 20 twins holds its push and its energy. Fault: the
  liquid's rows left out (`K/briefs/FINE.md:207`).
- **L8 the solves and the slope.** The pass on two waters and on three is the forming's reading within 1e-9
  kJ/mol, and the force and the turning are the energy's slope within 1e-9 (`K/briefs/FINE.md:195-196`). With
  the level in the walk, a row's line has the law's own level of that row taken off, and the same holds.
  Fault: a row's level left in its line.
- **L9 fresh twins.** Twins of law 8's own walk that no fold holds, the liquid's and ice's, miss a shell by
  under 1.5 of what the folds leave out (`K/briefs/FINE.md:199`). Fault: the folds by the row and not the twin.
- **L10 the sheet's rows.** On 120 waters free of each other, each in its own spring at 240 K, the energy handed
  is `(3ħω/2)·coth(ħω/2kT)` and the free turning's `3kT/2`, within 1% at `ħω/kT` of 1, 3 and 5 (`SPREAD.md:129`;
  `G/lit/sheet_design.md`, part 3.9). Fault: the widths' motion left out of the energy, which reads 2.6, 15.2
  and 25.3% short there by that note's arithmetic.
- **L11 it stands, and its cost.** S6's form (`K/briefs/FINE.md:200`); each kind's heat within 1 K of the bath
  (`SPREAD.md:132`); a step at most 2.2 of S5s's, the median of five processes (`SPREAD.md:133`). Fault: a whole
  look at every second step (`K/briefs/FINE.md:207-208`).
- **L12 the level's hearing.** S4m's own tests hold on the module that hears the kept places: `a_level` is the
  gate's own sums within 1e-9 kJ/mol, and a triple whose third water is 60 bohr off has a part under 1e-3
  kJ/mol (`M6/briefs/SUMMED.md:76-77`). Fault: what the words hold added (`M6/briefs/SUMMED.md:84-87`).

## 6. First measurements, the gates, and what stays left out

### 6a. First measurements, each with its bar before the run

- The forming of law 8's rows: 9.4 s of a processor today; the bar is FS7's, 180 s (`K/briefs/FINE.md:219`).
- What the folds leave out by shell, pairs and triples, beside law 7's (`K/map5s.json:158-211`).
- `inner`'s share of the liquid on law 8's own rows: −0.240 kJ/mol a molecule, bar 0.020 (`INNER.md:162`).
- The lag's share: −0.12 ± 0.04 kJ/mol a molecule, foretold (`N/LAG.md:38`).
- The crowd's level on the pass's kept places. On law 7's own, by S4m: −0.036 ± 0.021 kJ/mol and
  −13.5 ± 5.3 MPa in the liquid, −0.198 ± 0.015 kJ/mol and −64.9 ± 4.4 MPa in ice, the pushes at 1 g/cm³ and at
  places that stand still (`M6/S4M_RESULTS.md:66-69`). The trial reads −0.071 ± 0.019 and −29 ± 5 MPa, and
  −0.201 ± 0.016 and −91 ± 4 MPa (`M6/briefs/SUMMED.md:92-93`). The lead writes the bars. Places walked at two
  densities read the push whole, and none is read (`M6/S4M_RESULTS.md:32`).
- A ps of 1,200 molecules, spread: 2.0 to 2.2 of law 7's in the same five processes (`SPREAD.md:133`).
- The liquid at a bath of 300 K and the ice at 240 K by the spread walk. For law 7 they are foretold at
  0.996 ± 0.003 g/cm³ and, at 235 K, 0.902 ± 0.003 g/cm³ (`SPREAD.md:144-145`). Law 7's liquid reads
  0.9982 ± 0.0007 g/cm³ on trial (`M13/water_runs/spread/REPORT_B.md:22-26`). The pieces add to them.

### 6b. The gates against measured water, looked at once at the end

Real water is looked at once, when the walked numbers are final, and each gate is told met or missed, of either
sign (`N/COMMON.md:36-37`; `SPREAD.md:150`). A row past three of its errors counts against the walk
(`I/law8.final.md:10`). Real water's column is IAPWS-95 and IAPWS's ice (`K/COUNTED_RESULTS.md:35`). Every
published number below is light water's, read in a search summary by the note named.

- **G1, the lone pair's depth.** Law 7's pair with all its motion: 1103.7 ± 1.2 cm⁻¹, by a walk of its lowest
  state, on trial (`I/elec.final.md:21`). Foretold with `inner`: 1109 ± 3 cm⁻¹; with the lag too: 1112 ± 3 cm⁻¹
  (`I/elec.final.md:30`; `G/PLAN.txt:53`). Measured: 1105 ± 10 cm⁻¹, a cold beam, the fragments imaged by their
  speeds: Rocher-Casterline, Ch'ng, Mollner and Reisler, J. Chem. Phys. 134, 211101 (2011),
  doi 10.1063/1.3598339 (`G/lit/clusters.md`, part 1). Planted fault: a walk at 100 times the mass.
- **G2, three waters.** The energy that takes one water off the ring of three, by the same walk
  (`N/WALKS.md:50-51`). No reading of law 7 stands: the walks line has it in its list
  (`M10/water_runs/walks/REPORT.md:81-82`). Measured: 2650 ± 150 cm⁻¹: Ch'ng, Samanta, Wang, Bowman and Reisler,
  J. Phys. Chem. A 117, 7207 (2013) (`G/lit/clusters.md`, part 1). Its error is 1.8 kJ/mol, so the gate is
  wide. A solved 2726 ± 30 cm⁻¹ (Wang and Bowman, J. Chem. Phys. 135, 131101 (2011); part 2) is no measurement.
  The second gate of three is steam's third virial coefficient (`G/PLAN.txt:39`). Near 500 K it is measured at
  −17,000 cm⁶/mol² (Kell, McLaurin and Whalley, Proc. R. Soc. Lond. A 425, 49 (1989)) and at −14,000 (Eubank,
  Joffrion, Patel and Warowny, J. Chem. Thermodyn. 20, 1009 (1988)), as a table of Garberoglio, Jankowski,
  Szalewicz and Harvey, Faraday Discuss. 212, 467 (2018), carries them. A published water of pairs alone is
  solved at +8,837 there (`G/lit/clusters.md`, part 6, which marks the table's rows "check before use").
- **G3, ice at 0 K.** Law 7: −44.9 kJ/mol a molecule, the lattice at rest plus half a quantum in each rigid
  mode, on trial; real ice −47.3; short by 2.4 ± 0.3 (`I/ice0.final.md:7`, `:11`; `G/PLAN.txt:17`). The measured
  heat of sublimation at 0 K is 47.341 ± 0.015 kJ/mol (Whalley, Trans. Faraday Soc. 53, 1578 (1957), as quoted
  in J. Glaciology 21(85), 13 (1978)), and 47.371 by modern tables (`G/lit/ice_energy.md`, part 1). The density
  near 10 K is 0.9104 g/cm³ on trial (`I/ice0.final.md:9`). Real ice: 0.9338 g/cm³ at 13 K by IAPWS's ice
  (Feistel and Wagner, J. Phys. Chem. Ref. Data 35, 1021 (2006), a handbook's table), and 0.9333 near 10 K by
  diffraction (Röttger and others, Acta Cryst. B50, 644 (1994) and B68, 91 (2012)) (`G/lit/ice_volume.md`, part
  1). The lattice without the arms' zero-point part: −59.0 kJ/mol at 31.7 Å³, on trial (`I/ice0.final.md:8`),
  against −59.45 ± 0.07 by diffusion Monte Carlo (Della Pia, Zen, Alfè and Michaelides, J. Chem. Phys. 157,
  134701 (2022)) and −58.9 from measurement less its zero-point part (Whalley 1978) (`G/lit/ice_energy.md`,
  parts 2 and 3). In the tree: ice at rest 0.970 g/cm³ and −63.09 kJ/mol, the arms' words in it
  (`K/S5S_RESULTS.md:25`; `K/DELTAS.md:59-60`). It is read by the modes (choice 10).
- **G4, steam's second virial coefficient.** Law 7, the nuclei's motion to first order, at 400, 450, 500, 600,
  700 and 800 K: −332.2 ± 1.6, −226.5 ± 1.0, −164.3 ± 0.8, −97.2 ± 0.5, −62.9 ± 0.4 and −42.7 ± 0.4 cm³/mol.
  Real steam by IAPWS-95: −348.8, −234.7, −169.6, −100.1, −64.7 and −43.8 (`K/S5S_RESULTS.md:38-45`). A second
  source, Harvey and Lemmon, J. Phys. Chem. Ref. Data 33, 369 (2004), doi 10.1063/1.1587731: −580.11 at 350 K,
  −351.1 at 400 K, −237.52 at 450 K, −171.97 at 500 K and −101.66 at 600 K cm³/mol, within 2% from 350 to 500 K
  (`G/lit/clusters.md`, part 5). The two stand 0.7 to 1.6% apart from 400 to 600 K, by arithmetic here, where
  law 7 is 2.8 to 4.8% weak. At 300 K they read −1201.3 and −1163.0 (`G/lit/clusters.md`, part 5), and the
  second one's data begin near 310 K (`G/PLAN.txt:18`, `:44`). With the motion whole, on trial, law 7 is short
  by 7.5% at 300 K, 4.6% at 350 K and 2.5 to 3.0% from 400 to 600 K (`I/elec.final.md:1`). The gate names one
  source and reads 350 to 800 K.
- **G5, the liquid at 300 K and one atmosphere.** Density: 1.012 ± 0.001 g/cm³ classical, 0.992 ± 0.001 in
  counts, real 0.997 (`K/COUNTED_RESULTS.md:17`); 0.9966 in `N/WALKS.md:46`. Foretold for law 7 with the step
  right and the spread kept: 0.994 ± 0.002, or 1.003 ± 0.004 where the boxes' slope stands
  (`I/kept.final.md:83`); 0.996 ± 0.003 (`N/WALKS.md:48`). Read under the spread walk in a bath of 300 K, on
  trial, a slab of 600 molecules: 0.9982 ± 0.0007 (`M13/water_runs/spread/REPORT_B.md:22-26`). The electrons'
  pieces add +0.70 ± 0.45% at first order
  (`I/elec.final.md:17`). Heat of boiling: 49.15 ± 0.04 kJ/mol classical, 41.03 ± 0.04 in counts, real 43.91
  (`K/COUNTED_RESULTS.md:21`). Foretold for law 7 so: 41.7 ± 0.3 (`I/kept.final.md:83`), 41.9 ± 0.6
  (`N/WALKS.md:48-49`). The pieces bind the liquid 0.32 ± 0.08 kJ/mol harder (`I/elec.final.md:17`). With them
  the liquid is foretold 0.3 to 0.4 kJ/mol short in free energy, steam near 4.1 kPa against 3.54
  (`G/PLAN.txt:56`, `:66`).
- **G6, melting.** 284 ± 4 K classical, 253 ± 4 K in counts, real 273.2 K (`K/COUNTED_RESULTS.md:29`). Foretold
  for law 7 with the spread: 29 ± 5 K under the classical column's (`I/kept.final.md:83`). W15 adds 1.2 K, on
  trial (`I/elec.final.md:12`). The row's own error is ± 4.2 K, and it hides steps of 1 to 3 K; longer runs of
  the free energies bring it under 2 K (`G/PLAN.txt:43`, `:66`).
- **G7, boiling at one atmosphere.** 383.9 ± 0.7 K classical, 365.8 ± 0.6 K in counts, real 373.1 K
  (`K/COUNTED_RESULTS.md:20`). The pieces raise it by 2.8 ± 0.7 K at first order (`I/elec.final.md:17`).
- **G8, the critical point.** 691 ± 14 K and 30.3 ± 3.4 MPa classical, 680 ± 13 K and 30.1 ± 3.1 MPa in counts,
  real 647.1 K and 22.06 MPa (`K/COUNTED_RESULTS.md:27-28`; `K/DELTAS.md:52`). Its reader is the universal law,
  the exponent 0.326 with a straight diameter, on slabs at 590 to 635 K. It is held first to real water's own
  densities within 3 K, with the exponent 0.5 as its planted fault (`N/HOT.md:12-14`, `:18-21`). Foretold for
  the classical law 7 by it: 640 to 660 K; over 665 K counts against the walk (`N/HOT.md:22-23`). A reader that
  takes real water's own curve is no foretelling (`G/PLAN.txt:32`).

### 6c. What stays left out, by name

- **Past CCSD(T).** −0.08 ± 0.04 kJ/mol a molecule of the liquid, from a published cluster of twenty waters read
  in a search summary (`I/elec.final.md:14`). Every tier under the map ends at CCSD(T) (`K/map5s.json:3`).
- **A pick that reads heat as well as noise**, so that `o_pick` sets a whole look at each step by itself
  (`K/S5S_RESULTS.md:186`). The hosts look whole at every step (`K/briefs/FINE.md:71-74`; `K/row5s.mjs:397-405`).
- What CCSD(T) adds near among three, past the far third: 0.03 ± 0.02 kJ/mol a molecule and 6 ± 4 MPa on 50
  twins (`K/S5S_RESULTS.md:178`).
- Four waters past the law's own answer: −7 ± 3 MPa on ten clusters (`K/S5S_RESULTS.md:179`). No module of the
  kernel solves four waters (`M9/water_runs/ice/REPORT.md:98-100`).
- The triples' own doubt, ± 9 MPa, and the rest of the drawn triples (`K/S5S_RESULTS.md:180`, `:187`).
- Two waters' arms moved together: −0.06 kJ/mol, −7 ± 2 MPa in the pairs, some −6 in the triples
  (`K/briefs/PULLS.md:135-136`; `K/S5S_RESULTS.md:177`).
- The crowd's level in the walk itself, where it is heard at first order; where it is not heard at all, the
  whole part. In the liquid: −11 ± 3 MPa in the tree, −13.5 ± 5.3 MPa by S4m, −29 ± 5 MPa by the trial. In ice:
  −64.9 ± 4.4 MPa by S4m, −91 ± 4 MPa by the trial (`K/S5S_RESULTS.md:176`; `M6/S4M_RESULTS.md:66-69`).
- The own pull's doubt, 0.047 kJ/mol a molecule of the liquid and 0.058 of ice (`M6/S4M_RESULTS.md:22`,
  `:93-94`). A pull that four or five waters form together, past the pairs' pulls and the triples' own pulls.
- The own pull in the wider space (`K/briefs/PULLS.md:136-137`; `K/S4R_RESULTS.md:79-80`).
- The limit past aug-cc-pVQZ: a pair 0.013 kJ/mol too shallow in the mean of 8 bonds (`K/S4H_RESULTS.md:125`).
- The inner part past its space and past second order, 3% of itself; the light past its first order, 0.002
  kJ/mol a pair; a triple's `inner` (`INNER.md:169-170`).
- The lag past the mean field, and the lag among three where pairs hold it within 10%
  (`M11/briefs/LAG.md:17`; `N/LAG.md:33-34`).
- Flow numbers of the spread walk, ice under 200 K by it, the dense ices, and the proton orders not walked
  (`I/kept.final.md:64`, `:78`; `K/briefs/SHEET.md:19`; `I/ice0.final.md:26`).
- Arms that walk: the molecule is rigid, and its arms' answer is a word (`K/briefs/PULLS.md:17`).

## 7. Tasks

1. The brief, with the lead's letter and number, every bar and every foretold row.
2. `map5X.mjs` and L1 on law 7's file.
3. The law's folder and its build, L0.
4. The walk's module and `row5X.mjs`, from S5e's, with the spread's and S5c's fragments and the book: L2, L3,
   L4, L10, L11.
5. The words as files: ice's rows, the arms' words with the moved rest, `inner`, `lag`; L5, L6.
6. The forming, the laying, L7, L8, L9, the gate twice, the faults.
7. The foretelling of every row, in the brief.
8. The pass, the ring's two states, the level heard on the kept places with L12, the readings, the sheet once.
9. The gates G1 to G8, each once; the cube; `DELTAS.md`; the results, the register, the CI block, the page.
10. Heavy water's gate is its own line's (#550, `I/law8.final.md:11`). This outline holds none of its numbers.

## For the lead

- **The arms line's findings are in.** S4m stands with its gate and its faults. By it law 7's words miss
  0.036 ± 0.021 kJ/mol a molecule of the liquid, under the form's doubt of 0.047, and 0.198 ± 0.015 of ice.
  The trial reads 0.071 ± 0.019 in the liquid, on 343 states and the host's gatherings, and the tier reads half
  of it (`M6/S4M_RESULTS.md:66-74`). The tree's −11 ± 3 MPa for the liquid agrees with S4m's −13.5 ± 5.3 MPa.
- **Ice's offset sits in the arms' zero-point part**, by the arms line's task 3: 3.4% of the volume, where near
  3.5% is foretold for that case. S4m's level gives 60 MPa inward in ice, 0.19 to 0.30 of the 260 ± 60 MPa on
  trial, by arithmetic here (2c, W3). So the summed pull by S4r's forms does not close it, and #554's crowd
  decides what does.
- **An arms' word formed again changes every row's line**, where a new pair word changes one word a row. Where
  it comes after the pass's start, the law is formed again and the kept places are read under both editions
  (part 4).
- **S5e, brief 38, builds the pass and the sheet on law 7** (machine 14). Law 8's pass is then S5e's module and
  hosts on law 8's folder. This reader has seen its note and no file of it.
- **Two briefs are headed 33**: `STEP.md` and `M6/briefs/SUMMED.md`.
- **Two tiers export `g_`**: S5g and S4g (`SPREAD.md:6`; `M11/briefs/LAG.md:14-15`).
- **A pair's row has no free word.** Four places, all taken (`K/map5s.mjs:45-46`).
- **The words' binding** refuses a second file of words once a first is laid (B1).
- **Two regions at one address**: `$RNUM4` and S5g's `$GW5`, 0x13C20000 (W3).
- **`kernel_s5g.wasm` has no book**, and `SPREAD.md:69` stages S5n's count, the one with the step's fault
  (`G/lit/sheet_design.md`, part 2.1). The pass's module needs the book and S5c's count.
- **The lag's masses**: S4g takes the count's, and the map's host types the declared ones (W2).
- **S4i's deciding readings wait**: FI3 to FI5, FI7 and FI8 are in the queue (`G/build/w15/REPORT.md:35-36`).
- **The draft `G/electrons/W15.md` is headed brief 34** and lays the word in law 7's own map. `INNER.md` is
  brief 36 and keeps law 7 as it stands (`INNER.md:78-79`, `:130-134`). This outline follows `INNER.md`.
- **Two sources differ** for real steam by 0.7 to 1.6% (G4), for real ice near 10 K by 0.05% (G3), and for the
  heat of sublimation at 0 K by 0.03 kJ/mol (G3). Each gate names one. W15's size differs between the tree and
  the brief in work (2c, W1).
- **The push's 19.6 MPa a kJ/mol** is one number for every draw (W4).
- **No reading of three waters stands**, of law 7 or of law 8, and its measured depth is 1.8 kJ/mol wide (G2).

## Open choices

1. Law 7's text on new numbers with `k = 7`, or `k = 8` with both records in one module. Record 8 of `$LBANK5`
   has room @2592 under @3840 (`K/src_s5s/00_memory.wat:29`). A second record of 25,376 bytes needs a region of
   its own: 3,296 bytes stand free behind `$SNUM5`, by arithmetic here from `K/src_s5s/00_memory.wat:11-14`.
2. A place of its own for each new word, 60 bytes a pair, or the words summed into `step`'s place, 52 bytes.
3. The lag: one word a pair at the law's isotope, or the two parts apart in the row itself; the count's masses
   or the declared ones.
4. The crowd's level: heard on the kept places at first order, in the walk by a tier past S4m, or left out by
   name. And, after #554's crowd: S4r's forms formed again with rows of the crowd, or the words as they stand;
   and the pass started before that reading, with the kept places read under both editions, or after it.
5. A classical twin of every unit, or of the units that the free energies need. The lead chooses the second
   for S5e (`N/KEPTSHEET.md:53-54`).
6. The sheet's rule: law 8 takes S5e's, with the lead's eight choices (`N/KEPTSHEET.md:43-55`), or its own.
7. The gate of three waters: the three's depth, or steam's third virial coefficient near 500 K.
8. The one source for real steam in G4, and for real ice near 10 K in G3.
9. The tier's letter and the brief's number.
