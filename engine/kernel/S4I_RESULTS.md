# S4i results: the inner electrons and the speed of light

Built in build mode from its brief, `engine/kernel/briefs/INNER.md`; no stake. The module
`engine/kernel/kernel_s4i.wasm` (`build_s4i.sh`; 147,348 bytes, 0 imports, 4,368 pages, 81 exports) has the sha256
`083ad9b9f4f8cd7948eafe69b6836c1f109ae41302ff704f28b7750e894eb7eb`. `kernel_s4h.wasm` and `src_s4h/` are byte for byte
what they were.

## The finding

**The kernel solves a pair of waters with all twenty electrons, and with light's first order in the same solve.** By
second order in aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen a water has 77 functions. One solve gives two
sums, one over every filled orbital and one with each oxygen's inner orbital left out, and their difference is the
inner electrons' part. The light joins a solve by a share of its matrix, a mass that grows with an electron's speed
and the cloud at a nucleus, and the slope of the energy in the share is its part. Every part is in the pair's
functions. The spaces are declared, and so is the fine-structure number, 7.2973525693e-3. No share of a part is. The
bond at 2.92 Å, `node run4i.mjs show`, in kJ/mol, the pair less its two waters:

| the field | the outer electrons | the inner electrons | the light | the word |
|---|---|---|---|---|
| −14.984 | −4.482 | **−0.145** | **+0.046** | **−0.100** |

The light on the field alone is +0.052, and it takes 0.007 from the correlation. The word is the inner electrons' part
and the light's together, and law 7's pairs hold neither.

**On 600 pairs of the walked liquid, 300 pairs at two spreads of it, the word stands so**, `node run4i.mjs read`, in
kJ/mol. A pair at both spreads counts once in an error:

| the oxygens | pairs | the word | its error | before any run | twice the error | the inner electrons | the light |
|---|---|---|---|---|---|---|---|
| under 2.6 Å | 11 | −0.2776 | 0.0102 | −0.255 | **past** | −0.3085 | +0.0309 |
| 2.6 to 2.75 Å | 36 | −0.1702 | 0.0065 | −0.177 | in | −0.1980 | +0.0279 |
| 2.75 to 2.9 Å | 39 | −0.1129 | 0.0032 | −0.121 | **past** | −0.1407 | +0.0278 |
| 2.9 to 3.1 Å | 31 | −0.0716 | 0.0038 | −0.073 | in | −0.0933 | +0.0217 |
| 3.1 to 3.3 Å | 27 | −0.0348 | 0.0039 | −0.028 | in | −0.0603 | +0.0255 |
| 3.3 to 3.7 Å | 23 | −0.0081 | 0.0021 | −0.014 | **past** | −0.0066 | −0.0015 |
| 3.7 to 4.2 Å | 48 | −0.0031 | 0.0008 | −0.003 | in | −0.0044 | +0.0013 |
| 4.2 to 4.8 Å | 64 | −0.0020 | 0.0005 |  |  | −0.0049 | +0.0029 |
| 4.8 to 6.4 Å | 220 | −0.0006 | 0.0002 |  |  | −0.0015 | +0.0009 |
| past 6.4 Å | 101 | +0.0001 | 0.0001 |  |  | +0.0005 | −0.0004 |

Three of the seven rows that the brief foretells are past twice their error. The pairs under 2.60 Å are bound 0.023
kJ/mol harder than foretold, those from 2.75 to 2.90 Å 0.008 less hard and those from 3.30 to 3.70 Å 0.006 less hard.

**A molecule of that liquid holds −0.259 ± 0.009 kJ/mol of the word, and the same places push by −40.2 ± 1.2 MPa.**
The two are sums over the 300 pairs, each weighed by how many such pairs a molecule has. The pairs whose oxygens stand
under 3.30 Å hold −0.236 kJ/mol of the word. Far apart the two parts are of opposite signs and of either sign with the
pair's turning, as two dipoles are: each part moves a water's own cloud.

**Two numbers carry the word to the pairs left**, `node run4i.mjs rule`: a pair's word is −0.08300 times the sum of
`exp(−3(r − 2))` over its four contacts, an oxygen to a hydrogen of the other water, and −0.00083 times
`exp(−3(R − 3))`, `R` its two oxygens, in kJ/mol and angstrom. They leave 0.0102 kJ/mol rms of the 127 bonded pairs'
0.1448, each pair read by numbers formed on the other nine tenths of the 300. Over the liquid they leave −0.009 ±
0.004 kJ/mol a molecule.

**A lone water's rest moves by −0.0008 Å and +0.05° with both**, from 39 solves at `NEXT.md`'s thirteen shapes and the
three shares, on second order's own curve in this space. The inner electrons shorten an arm by 0.00083 Å and open the
angle by 0.117°. The light lengthens an arm by 0.00006 Å and closes the angle by 0.067°. In S4r's units the two
together are −0.001452 bohr an arm and +0.000870 radians.

## The tests

`PATH` holds `wasm-tools`. `node gate4i.mjs`, 8 of 8, pins at 169 records of 5 scripts. I0 is
`cargo test --release -p holon-kernel-ref --test kernel4i_ref`, 4 of 4.

| test | reading |
|---|---|
| I0 the referee | the momentum's fourth power is `4⟨Ka│Kb⟩` within 4.2e-15 and a function at a nucleus its own sum of Gaussians within 4.1e-16, the bars 1e-12; S4l's, S4w's, S4n's, S4h's and S4g's records are what they were |
| I1 bits | the module is its pins, 91 fields a record, 169 records of 5 scripts |
| I1 refusals, regime | 63 refused calls, each with its code; no imports, no relaxed SIMD, 64 regions apart, a memory that does not grow |
| I2 known answers | S4b's rigid water against a published program: the field within 8.5e-7 hartree, the outer sum 6.3e-7, the whole sum 6.6e-7, the mass 2.2e-8, the contact 7.9e-9; the bar 1e-5 |
| I3 one solve, two sums | the outer sum is second order of `kernel_s4h.wasm` in aug-cc-pVDZ, 0.0 hartree off for a lone water and for the five solves of two waters and of a water beside H2, the bar 1e-9; `i_part` is the levels of solves made by hand, by bits at no share and 1.7e-12 hartree off in a slope, the bar 1e-10; two H2 hold no inner part |
| I4 the slope and the mean | the light's slope of the field less its mean: a lone water 7.4e-7 hartree, two waters 4.2e-10, a water beside H2 4.2e-11; the bar 2e-6 |
| I5 turned, apart | turned, the word is 3.4e-8 kJ/mol off for two waters and 3.0e-7 for a water beside H2, the bar 0.002; 200 bohr apart it is 3.5e-7 and 1.4e-10, and no part is over 1.3e-6, the bar 1e-4 |
| I6 the runs | 640 lines, each of this module; the pairs at 2.434, 5.737 and 3.911 Å solved again to their bits |

## First measurements

| number | before any run | bar | read |
|---|---|---|---|
| FI1 a pair by `i_pair`, one thread | 9 s | 18 s | 8.7 s, the median of 601 lines, 7.7 to 13.8; 9.2, 9.7 and 9.2 s in three runs of the gate |
| FI2 the bond at 2.92 Å: the inner electrons; the light on the field; the word | −0.145; +0.052; −0.100 kJ/mol | 0.003 each | −0.1454; +0.0523; −0.0997 |
| FI3 the word, by the oxygens | part 6's row of the brief | twice its error | four of seven rows in; under 2.60 Å, 2.75 to 2.90 Å and 3.30 to 3.70 Å **past** |
| FI4 what the function leaves out | 0.006 of 0.111 rms | 0.012 | 0.0102 of 0.1448 rms |
| FI5 what a molecule of the liquid holds of the word; its slope in the density's logarithm | −0.240; −0.10 kJ/mol | 0.020; 0.05 | −0.259 ± 0.009; −0.0699 ± 0.0233, the slope on trial |
| FI6 the two moves of a lone water's rest | −0.0008 Å; +0.05° | 0.0001; 0.01 | −0.00077 Å; +0.050° |
| FI7 what the moved rest does to the arms' words, on trial | +0.09 kJ/mol a molecule | 0.03 | as B7 is written +0.047, **past**; with S4r's forming run again +0.100, in |
| FI8 the liquid at 300 K with both and the moved rest, denser by, on trial | 0.20% | 0.15 | +0.10 ± 0.06% |

Times are a processor's.

## The way to a law, on trial

Law 7 and its map stay byte for byte. What follows is read outside the tree on copies, as the brief's B7 says.

| reading | number |
|---|---|
| the copy of law 7's map | 7,837 pairs take the word in the third word of their row, 600 of them as solved |
| the word on the 600 pairs; law 7 formed again on that copy, less law 7 | −0.259; −0.255 kJ/mol a molecule |
| a pair's change in that law less its word, over the 600 pairs | 0.0045 kJ/mol rms, the word itself 0.0668 |
| FI7, the rest's three words and the seal formed again, the other numbers as they stand | pairs +0.0466 ± 0.0004, triples +0.0005 ± 0.0001: +0.047 kJ/mol a molecule |
| FI7, S4r's forming run again at the moved rest | pairs +0.0466 ± 0.0004, triples +0.0535 ± 0.0041: +0.100 kJ/mol a molecule |
| the moved rest under the old seal | refused, code 13 |
| the word by the two numbers on law 7's kept places, at 1.007, 1.015 and 1.078 g/cm³ | −0.2432 ± 0.0008, −0.2421 ± 0.0016, −0.2478 ± 0.0014 kJ/mol a molecule |
| the moved rest on the same places, S4r's forming run again | +0.0930 ± 0.0003, +0.0925 ± 0.0005, +0.0947 ± 0.0003 kJ/mol a molecule |
| the slopes in the density's logarithm: the word's; the moved rest's | −0.0699 ± 0.0233; +0.0288 ± 0.0063 kJ/mol |
| FI8, what the density at one pressure takes: from the word; from the moved rest; from both | +0.169 ± 0.056%; −0.069 ± 0.015%; +0.10 ± 0.06% |
| 101 pairs past 6.4 Å, each part over the pair's field: the inner electrons; the light; the word | +0.00481; −0.00356; +0.00125 |
| the same three in the product of two lone waters' moments, read by the slope in a field | +0.00487; −0.00377; +0.00110 |

FI8 is first order, on places that do not answer. Eight walks with the old rest and the two numbers of 156 pairs, on
trial before the build, read the liquid 0.6 ± 0.2% denser.

## The planted faults

`node plants4i.mjs`. **Every planted fault is caught**: 15 of 15, the text without a fault green.

## What was set after a reading

- **I3's second clause.** The gate holds `i_part` to the levels of solves made by hand. At no share they are equal by
  bits. A slope is 1.7e-12 hartree off, for `i_pair` starts a share's three solves on the columns that stand and the
  hand starts each in the water's own functions. The bar on a slope, 1e-10 hartree, was set after that reading.
- **FI7's forming.** B7 moved `δ` under the numbers that stand. That reads +0.047 kJ/mol a molecule and misses the
  bar, for the three's own form and the held water are formed at the rest. With S4r's forming run again at the moved
  rest the reading is +0.100. The bar did not move.
- **Four planted faults** joined the brief's eleven with the gate, each for a clause that no fault of the eleven
  turned red.
- **I6's lines.** The gate solves three kept lines again: the strongest word, the middle one and the weakest. The
  brief's first text had two.

## What the build changed in the brief

The light's two numbers, a function at a nucleus and the four new calls stand in a fragment of their own,
`97i_inner4.wat`. The rows' room is 200,000 numbers. `run4i.mjs gather` is new. A pair's word joins the third word of
a map's row, CCSD(T)'s step, for a row has four words. CCSD(T)'s share of the inner part was read in the triple space
without oxygen's f functions, on trial: 0.842, 0.829 and 0.809 at 2.58, 2.83 and 3.00 Å, inside choice 2's 0.80 to
0.90. With these shares the part as solved stands for CCSD(T) at the limit within 4%, where the double space's shares
give the brief its 3%.

## The theorem

`lean/CIRISHolon/FirstOrder.lean` holds the theorem that the brief owed. A solve's field is the least energy over the
states it keeps. With a share of a second quantity joined, the least value lies under a line: the least at no share,
and the share times that quantity where the least stands (`least_le_line`). So the slope ahead is at most that mean
and the slope behind is at least it, and the slope by a share each way is the mean within half the bend
(`centred_slope_near_mean`). Where the least value has a slope at no share, the slope is the mean (`deriv_eq_mean`).
I4 holds the kernel to it: the light's slope of a field by a quarter each way against the light's mean on the field's
own density. The file checks with no `sorry`, and its eleven names stand on the three standard axioms alone.

## The files

`src_s4i/` holds the memory, S4h's two texts with the edits of B3 and B4, `97i_inner4.wat` and the table of the four
spaces, which `pin4i.rs` writes with `pins4i.json` (`PINS4I_SHAPE.md`). The referee is `lim4.rs` on S4i's limits.
`pins4i.sha256` lists the pins, the module and the fragments. `s4i_runs/` holds the lines: `pairs_liquid.jsonl` the
600 pairs, twin after twin, with `twins.json` their weights and `rule.json` the two numbers, `pairs_1of1.jsonl` the
bond, and `water_1of1.jsonl` the lone water.

## What this tier owes upward

- **To the law's map**, the word of these 600 pairs and the two numbers for the rest. The final law's rows hold them.
- **To the arms' answer**, the lone water's rest with both moves. S4f's records hold it (`S4F_RESULTS.md`).
- **To the next law's brief**, a map and a record that hold both. They are the final law's (S5a, `S5A_RESULTS.md`).

## What is not claimed

The inner part past this space and past second order, up to 4% of itself on trial. The light past its first order, and
what the speeds of two electrons do to each other. A triple's word. The electrons' lag behind the nuclei. What the
word alone does to a walk: the density's reading is first order on places that law 7 walked. The final law holds the
word with its others, and its walks stand in `FINAL_WALKS_RESULTS.md`.
