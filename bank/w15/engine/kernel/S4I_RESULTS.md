# S4i results: the inner electrons and the speed of light

Built in build mode from its brief, `engine/kernel/briefs/INNER.md`; no stake. The module
`engine/kernel/kernel_s4i.wasm` (`build_s4i.sh`; 147,348 bytes, 0 imports, 4,368 pages, 81 exports) has the sha256
`083ad9b9f4f8cd7948eafe69b6836c1f109ae41302ff704f28b7750e894eb7eb`. `kernel_s4h.wasm` and `src_s4h/` are byte for
byte what they were.

## The finding

**The kernel solves a pair of waters with all twenty electrons, and with light's first order in the same solve.** By
second order in aug-cc-pwCVTZ on oxygen and aug-cc-pVDZ on hydrogen a water has 77 functions. One solve gives two
sums, one over every filled orbital and one with each oxygen's inner orbital left out, and their difference is the
inner electrons' part. The light joins a solve by a share of its matrix, a mass that grows with an electron's speed
and the cloud at a nucleus, and the slope of the energy in the share is its part. Every part is in the pair's
functions, and no number is declared. The bond at 2.92 Å, `node run4i.mjs show`, in kJ/mol, the pair less its two
waters:

| the field | the outer electrons | the inner electrons | the light | the word |
|---|---|---|---|---|
| −14.984 | −4.482 | **−0.145** | **+0.046** | **−0.100** |

The light on the field alone is +0.052, and it takes 0.007 from the correlation. The word is what law 7's pairs
lack: the inner electrons' part and the light's together.

**On 600 pairs of the walked liquid, 300 pairs at two spreads of it, the word stands so**, `node run4i.mjs read`, in
kJ/mol. A pair at both spreads counts once in an error:

@@SHELLS@@

**A molecule of that liquid holds @@FI5@@ kJ/mol of the word, and the same places push by @@PUSH@@ MPa.** The two
are sums over the 300 pairs, each weighed by how many such pairs a molecule has. Far apart the two parts are of
opposite signs and of either sign with the pair's turning, as two dipoles are: each part moves a water's own cloud.

**Two numbers carry the word to the pairs left**, `node run4i.mjs rule`: @@RULE@@ They leave @@LEFT@@ kJ/mol rms
of the bonded pairs' @@SIZE@@.

**A lone water's rest moves by −0.0008 Å and +0.05° with both**, from 39 solves at `NEXT.md`'s thirteen shapes and the
three shares, on second order's own curve in this space. The inner electrons shorten an arm by 0.00083 Å and open the
angle by 0.117°. The light lengthens an arm by 0.00006 Å and closes the angle by 0.067°. In S4r's units the two
together are −0.001452 bohr an arm and +0.000870 radians.

## The tests

`PATH` holds `wasm-tools`. `node gate4i.mjs`, 8 of 8, pins at 169 records of 5 scripts. I0 is
`cargo test --release -p holon-kernel-ref --test kernel4i_ref`, 4 of 4.

| test | reading |
|---|---|
| I0 the referee | the momentum's fourth power is `4⟨Ka│Kb⟩` within 4.2e-15 and a function at a nucleus its own sum of Gaussians within 4.1e-16, the bars 1e-12; S4l's, S4w's, S4n's and S4h's records are what they were |
| I1 bits | the module is its pins, 91 fields a record, 169 records of 5 scripts |
| I1 refusals, regime | 63 refused calls, each with its code; no imports, no relaxed SIMD, 64 regions apart, a memory that does not grow |
| I2 known answers | S4b's rigid water against a published program: the field within 8.5e-7 hartree, the outer sum 6.3e-7, the whole sum 6.6e-7, the mass 2.2e-8, the contact 7.9e-9; the bar 1e-5 |
| I3 one solve, two sums | @@I3@@ |
| I4 the slope and the mean | @@I4@@ |
| I5 turned, apart | @@I5@@ |
| I6 the runs | @@I6@@ |

## First measurements

| number | before any run | bar | read |
|---|---|---|---|
| FI1 a pair by `i_pair`, one thread | 9 s | 18 s | @@FI1@@ |
| FI2 the bond at 2.92 Å: the inner electrons; the light on the field; the word | −0.145; +0.052; −0.100 kJ/mol | 0.003 each | −0.1454; +0.0523; −0.0997 |
| FI3 the word, by the oxygens | part 6's row of the brief | twice its error | @@FI3@@ |
| FI4 what the function leaves out | 0.006 of 0.111 rms | 0.012 | @@FI4@@ |
| FI5 what a molecule of the liquid holds of the word; its slope in the density's logarithm | −0.240; −0.10 kJ/mol | 0.020; 0.05 | @@FI5ROW@@ |
| FI6 the two moves of a lone water's rest | −0.0008 Å; +0.05° | 0.0001; 0.01 | −0.00077 Å; +0.050° |
| FI7 what the moved rest does to the arms' words, on trial | +0.09 kJ/mol a molecule | 0.03 | @@FI7@@ |
| FI8 the liquid at 300 K with both and the moved rest, denser by, on trial | 0.20% | 0.15 | @@FI8@@ |

Times are a processor's.

## The way to a law, on trial

Law 7 and its map stay byte for byte. What follows is read outside the tree on copies, as the brief's B7 says.

@@TRIAL@@

## The planted faults

`node plants4i.mjs`. @@PLANTS@@

## What was set after a reading

- **I3's second clause.** The gate holds `i_part` to the levels of solves made by hand. At no share they are equal by
  bits. A slope is 1.7e-12 hartree off, for `i_pair` starts a share's three solves on the columns that stand and the
  hand starts each in the water's own functions. The bar on a slope, 1e-10 hartree, was set after that reading.
- **FI7's forming.** B7 moved `δ` under the numbers that stand. That reads @@FI7A@@ kJ/mol a molecule and misses the
  bar, for the three's own form and the held water are formed at the rest. With S4r's forming run again at the moved
  rest the reading is @@FI7B@@. The bar did not move.
- **Four planted faults** joined the brief's eleven with the gate, each for a clause that no fault of the eleven
  turned red.
- **I6's lines.** The gate solves three kept lines again: the strongest word, the middle one and the weakest. The
  brief's first text had two.

## What the build changed in the brief

The light's two numbers, a function at a nucleus and the four new calls stand in a fragment of their own,
`97i_inner4.wat`. The rows' room is 200,000 numbers. `run4i.mjs gather` is new. A pair's word joins the third word of
a map's row, CCSD(T)'s step, for a row has four words. CCSD(T)'s share of the inner part was read in the triple space
without oxygen's f functions, on trial: @@SHARE@@

## The theorem

`lean/CIRISHolon/FirstOrder.lean` holds the theorem that the brief owed. A solve's field is the least energy over
the states it keeps. With a share of a second quantity joined, the least value lies under a line: the least at no
share, and the share times that quantity where the least stands (`least_le_line`). So the slope ahead is at most
that mean and the slope behind is at least it, and the slope by a share each way is the mean within half the bend
(`centred_slope_near_mean`). Where the least value has a slope at no share, the slope is the mean
(`deriv_eq_mean`). I4 holds the kernel to it: the light's slope of a field by a quarter each way against the
light's mean on the field's own density. The file checks with no `sorry`, and its eleven names stand on the three
standard axioms alone.

## The files

`src_s4i/` holds the memory, S4h's two texts with the edits of B3 and B4, `97i_inner4.wat` and the table of the four
spaces, which `pin4i.rs` writes with `pins4i.json` (`PINS4I_SHAPE.md`). The referee is `lim4.rs` on S4i's limits.
`pins4i.sha256` lists the pins, the module and the fragments. `s4i_runs/` holds the lines: `pairs_liquid.jsonl` the
600 pairs, twin after twin, with `twins.json` their weights and `rule.json` the two numbers, `pairs_1of1.jsonl` the
bond, and `water_1of1.jsonl` the lone water.

## What this tier owes upward

- **To the law's map**, the word of these 600 pairs and the two numbers for the rest.
- **To the arms' answer**, the lone water's rest with both moves. S4r's forming runs again at it.
- **To the next law's brief**, a map and a record that hold both. On trial they stand outside the tree.

## What is not claimed

The inner part past this space and past second order, 3% of itself by the trial's shares. The light past its first
order, and what the speeds of two electrons do to each other. A triple's word. The electrons' lag behind the nuclei.
A law with the word in it, and a walk of one: the density's reading is first order on places that law 7 walked.
