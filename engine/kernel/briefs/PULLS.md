# Brief 32: what pulls an arm

Build mode. The arms' words are the least known part of law 7's rows (`FINE.md`). S4d reads a pair's by 14 numbers
formed on 120 pairs (`ARMS.md`) and a triple's by one share. This brief forms the pull itself, what a neighbour does
to a water's two arms and its angle, as a function of the two places, and lets the water answer. A number "on trial"
was computed outside the tree, and the build reads none. This file is edited in place as the build learns.

## 1. What it does
- **It reads a neighbour's pull**: three slopes and three curves of a water's arms and angle, from the 68 numbers that
  law 7 gathers of that neighbour.
- **A water answers all of its neighbours at once**, by S4d's ten states. A pair's word is its two waters' answers. A
  triple's is what each water answers to both others less to each alone, and what the third itself pulls.
- **The lone water rests where the wider space puts it**, an arm 0.0048 bohr shorter and the angle 0.0057 wider.
- **What it hands up**: the arms' word of every row of `map5s.bin`, by `map5s.mjs --arms`, and the charge and the
  bendings of the held water, for law 7's head. **The demo**, `node run4r.mjs bond`: one bond, each arm's growth, and
  what a third water adds to it.
- **Not in it**: arms that walk; what a water answers to three and more neighbours past their pairs and triples; two
  waters' arms moved together; the inner electrons' part of the rest shape. Part 6 has their sizes.

## 2. Basis and justification
On trial, kJ/mol. "Left out" is by tenths for pairs and by eighths for triples, twins together.

| what the build stands on | number |
|---|---|
| what a pair's two waters answer, 3,087 pairs of two walks, second order | 0.56 rms |
| left out by the 68 numbers alone; by contacts and a few fields, 170 numbers; by this brief's 734 and 617 | 0.090; 0.055; 0.033 |
| the last on fresh pairs, by the oxygens to 2.6, 2.75, 2.9, 3.1, 3.3, 3.7, 4.2, 4.8, 5.6, 6.4, 7.4 Å | 0.021, 0.013, 0.011, 0.010, 0.010, 0.008, 0.006, 0.004, 0.002, 0.001, 0.001 |
| what those misses hold of a molecule's energy and of the liquid's push, 500 twins | −0.001 ± 0.004; 0.3 ± 1.0 MPa |
| CCSD(T)'s step in a pair's answer, 432 pairs: its size, and what the form leaves out | 0.188; 0.003 |
| the next space's part, 48 pairs: its size, and what the 68 numbers alone leave out | 0.118; 0.026, in the mean −0.000 ± 0.004 |
| a triple's own pull, 482 triples, by the middle side to 2.9, 3.2, 3.6, 4.0, 4.6 Å and past it | 0.582, 0.318, 0.142, 0.066, 0.046, 0.018 |
| left out by law 7's 748 columns | 0.049, 0.039, 0.025, 0.023, 0.017, 0.003 |
| what that own pull holds of a molecule's energy and of the liquid's push | −1.59 ± 0.32; −300 ± 45 MPa |
| the same read by two solves a triple, with one number: what it leaves | 1.327 ± 0.008 times half the difference; 0.021, 0.020, 0.010, 0.005, 0.003, 0.001 |
| where a lone water rests, `ARMS.md`'s rule and `NEXT.md`'s; real water | 0.9611 Å, 104.10°; 0.9586, 104.43; 0.9578, 104.50 |

The own pull is what three waters do to an arm that no two of them do. It is the largest word of all, and it was read
by one share of the third's energy.

## 3. Choices made here
1. **The pull is formed, not the answer.** The pulls of several neighbours add and their answers do not. So one
   function gives every pair's word and the first part of every triple's.
2. **Its form is law 7's own square.** A longer arm changes the charge, the bending and the contact of its water, and
   the energy holds them times the partner's numbers and times their products. The 68 numbers and their products are
   therefore the pull's columns. The 48 even and 40 odd products of a second-size contact with a source are left out:
   they hold nothing, and without them no form is wider than the 748 columns of S5s's forming.
3. **Three forms, one on another**: second order in aug-cc-pVDZ on every pair; CCSD(T) less second order on 432; the
   limit of `NEXT.md` less the first on 48, whose form is the 68 numbers alone.
4. **The oxygens' pull at a distance is a column of its own.** An arm's length changes the far pull too, at every
   distance and by the way that the arm points.
5. **The rest shape moves within the ten states.** A water whose arms rest at `δ` has S4d's states about that place.
   So a pull `g` with the curve `c` acts on them as `g + cδ`, with the constant `gδ + cδ²/2`. `δ` is second order's
   rest at the limit of `NEXT.md` less its rest by `ARMS.md`'s rule, both from S4h's 39 solves of a lone water.
6. **Two solves in the stead of nineteen.** Three waters are solved with every arm and angle moved at once by `+x` and
   by `−x`, where `x` is where the arms stand in the triple. Half the difference is the own pull's work. One number,
   formed on the triples that have both, carries it to the whole own word, the arms' softening with it.
7. **The own word is one more third**, so law 7's 748 columns form it, twins and slopes by S5s's rule.
8. **Second order's own pull takes CCSD(T)'s share** as one number, on 36 near triples solved both ways by both.

## 4. Build, precisely
Bohr and hartree. A water's coordinates are its two arms and its angle, from S4b's rigid molecule, whose arm is
1.826444 bohr. The moves are `h` = 0.2265398977419864 bohr and 0.2664712974193606, as in S4d.
- **B1, the module.** `kernel_s4r.wasm`, by `build_s4r.sh`: S5s's fragments, its `9e_form5.wat` with the kinds of B5,
  and `9r_pulls4.wat`. Seven pages past S5s's last, 5,065 in all. Exports begin with `r_`. S5s's records hold by bits.
  The numbers stand in one record, `$RNUM4`: S4d's ten levels and its two times three matrices, `δ`, the numbers of
  B8, the forms of B5 and their FNV-1a digest. `9n_pulls4.wat` is that record as data, written by `run4r.mjs form
  --lay`.
- **B2, the columns of a pull.** `φ` are the 68 numbers that the water gathers of its neighbour by S5s's `$sf_gather`
  with its plain ones whole, 28 even, 20 across, 15 out, 5 both, by the mirrors of the water. The far pull is
  `f = d₆(R)·(9/R)⁶`, `d₆` as in `FINE.md` B6, and `u` is the line to the neighbour's oxygen on the water's axes `x`
  and `z`. The **even** columns, 734: the 28; the products `φ_a φ_b`, `a ≤ b`, of even with even, across with across,
  out with out and both with both; `−f`, `−f·u_z²`, `−f·u_x²`. The **odd** ones, 617: the 20 across; even times
  across; out times both; `−f·u_z·u_x`, `−f·u_x`. A product of a second-size contact (even 13 to 18, across 8 to 11,
  out 6, 7) with a source (even 24 to 27, across 16 to 19, out 11 to 14) has no column.
- **B3, the targets.** Six numbers a water and neighbour: `g_k = (e₊ − e₋)/2h`, `c_k = (e₊ + e₋)/h²` for the two arms
  and the angle, `e` the pair's energy with that coordinate moved less at rest, less the lone water's same move. The
  even columns form `(g₁ + g₂)/2`, `g_θ`, `(c₁ + c₂)/2` and `c_θ`; the odd ones `(g₁ − g₂)/2` and `(c₁ − c₂)/2`.
- **B4, the rows** stand in S5s's room. A pull's row: the 18 coordinates, the answering water first; the six `e` @144;
  the draw, the flag and the logarithm as S5s has them. A pair makes two rows, its waters exchanged, ten units after
  one another, so that one fold holds both. Two folds hold two of the farthest pairs at the most, where the count of
  rows is no whole number of twenties.
- **B5, the forming** is S5s's, `s_open` to `s_form`, by new kinds: `4 + 6p + t` for the part `p` (0 second order, 1
  the step, 2 the limit) and the target `t` in B3's order, and 22 for the own word. Shells are the pairs' eleven, and
  the triples' for 22; no factor for a high energy. Parts 0 and 1 have B2's columns, 1 without the far pull's; part 2
  has the 28 or the 20 alone. `r_head` opens these kinds and lays the head in `$RNUM4`. The ridges are 1e-7 to 1e-4
  for part 0, 1e-4 to 1e-1 for the others.
- **B6, the answer.** `$r_answer(g, c) → f64`: the lowest level of `diag(L) + Σ_k (g_k + c_k δ_k)·X_k + ½ c_k·XX_k` of
  the ten states, less `L₀`, and `Σ_k (g_k δ_k + ½ c_k δ_k²)`. The level is found from the lowest state by solves
  shifted under it, until the square of what is left is 2⁻⁶⁶ hartree². `r_held(e, a₋, a₊, t₋, t₊) → f64` is `v_held`
  about the moved rest: with `g`, `c` of B3 the mean `e + Σ_k g_k(x̄_k + δ_k) + ½ c_k(⟨x_k²⟩ + 2x̄_k δ_k + δ_k²)` of
  the lowest state. The head's charge is the rigid one times the held dipole over the rigid one, and its bendings are
  the rigid ones less what `$r_answer` gives in a field, all from S4d's 42 solves in fields. On trial 0.57990 e, and
  10.329, 8.725 and 9.993 bohr³, where S4d's own rest has 0.58160, and 10.372, 8.742 and 10.028.
- **B7, the words.** `r_words(n) → i32` writes the word of each row of the room @224. A pair's, both waters' answers,
  is 0.0 where its solve with its limit @216 is 30 kJ/mol and over. Past 14 bohr between the oxygens it is what the
  head's charges and bendings give the pair less what the rigid water's give. A triple's is `Σ_w [A(both) − A(one) −
  A(other)]` and the own form.
- **B8, the own words.** `r_moved(n)` turns a row with `T₋` and `T₊` @216 and @224 into its own word `k·s·(T₊ −
  T₋)/2`. `r_own(n)` gives a triple with nineteen places its own word whole, by the forms' pulls and the eighteen
  moves of its third; `s` multiplies it as the host lays it. `k` is the least squares of the second on the first over
  the triples that have both, and `s` that of CCSD(T)'s half difference on second order's, each weighed by one over
  its shell's size.
- **B9, the solves.** `run4r.mjs pairs|triples|deep a/b --places FILE --runs DIR` solve the moved places with S4b's,
  S4l's and S4c's modules, a line a place. `rows` makes `s4r_runs/rows4r.bin` of the lines, 32-bit places and
  energies' differences, with its head `rows4r.json`: what solved each part, how many, the digests.
- **B10, the referee** is `water5/pull4.rs`, and `form5.rs` has the kinds. `PINS4R_SHAPE.md` has the scripts.

## 5. Done when
| test | green iff |
|---|---|
| R0 bits | the module is its pins at every record; S5s's records hold by bits |
| R1 the states | with `δ` at 0 the answers to S4d's 120 pairs, from their own solves, are S4d's within 1e-9 kJ/mol |
| R2 turned | a pair turned, mirrored or exchanged and a triple with its waters in another order keep their word within 1e-9 kJ/mol |
| R3 the forming | a small set's form says every row as the gate's own least squares within 1e-6 kJ/mol, and the whole file's numbers are the record's bits |
| R4 fresh rows | pairs and twins of triples that no fold holds miss a shell by under 1.5 of what the folds leave out |
| R5 alone | a triple whose third water is 60 bohr off has a word under 1e-3 kJ/mol; a pair 60 bohr off, under 1e-3 |
| R6 two for nineteen | on the triples that have both, the two solves' word misses the whole one by under 0.03 kJ/mol in the nearest shell |
| R7 the rest | the refusals; no imports; memory's minimum its maximum |

**Planted faults**, one edit each: the curve without its half; `δ` left out of the slope; `δ` with the other sign; an
odd target formed on the even columns; the difference of the arms with the sign of the sum; the lone water's move left
in; the pair's two rows in two folds; the step on the aug-cc-pVTZ part; a triple's word without one of its singles;
the own word by the sum of its two solves; the far pull undamped; `k` left out.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FR1 a pair's answer left out, of 0.56 kJ/mol rms | 0.033 | 0.045 | pairs join |
| FR2 a triple's own word left out, by shell | 0.045, 0.035, 0.020, 0.018, 0.012, 0.003 | 1.5 of each | twins join |
| FR3 CCSD(T)'s share of the own pull | 0.999 | 0.01 either way | the own word takes the share |
| FR4 what the words hold of the liquid, the pairs' and the triples', kJ/mol a molecule; MPa | −1.26, −1.51; −92, −259 | | reported as read |
| FR5 the forming; the words of 56,000 triples and 8,000 pairs, s of a processor | 40; 20 | 120; 60 | reported as read |

**What is not claimed**, with its size on trial, a molecule of the liquid. What a water answers to three and more
neighbours past their pairs and triples: −0.03 kJ/mol, −11 ± 3 MPa. Two waters' arms moved together: −0.06 kJ/mol, −7
± 2 MPa for pairs and some −6 for triples. The inner electrons take 0.0008 Å more off an arm: some 2 MPa. The own pull
in the wider space is not solved. The own pull's own doubt after the new twins is 4 MPa.

## 7. Tasks
1. The referee and its pins. 2. The text. 3. The solves' host, the file of rows. 4. The gate and its faults. 5. The
   forming whole, the record laid. 6. The words of law 7's rows, FR1 to FR5. 7. `S4R_RESULTS.md`, the register, the
   statements.
