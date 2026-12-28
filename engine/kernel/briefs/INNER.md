# Brief 36: the inner electrons and the speed of light

Build mode. Every solve of law 7 leaves each oxygen's two inner electrons out of second order, and no electron weighs
more for its speed. `DELTAS.md`, W15, names both. This brief solves both on a pair and moves the lone water's rest by
both. A number "on trial" was computed outside the tree, and the build reads none. It is built: `kernel_s4i.wasm`,
`S4I_RESULTS.md`, 8 of 8 tests.

## 1. What it does
- **It solves a pair with all twenty electrons** by second order, every part in the pair's functions: aug-cc-pwCVTZ on
  oxygen, aug-cc-pVDZ on hydrogen, 77 functions a water.
- **One solve gives two sums**, one over every filled orbital and one with each oxygen's inner orbital left out. Their
  difference is the inner electrons' part.
- **The light joins a solve by a share.** Its matrix is a mass that grows with an electron's speed, and the cloud at a
  nucleus. The slope of the whole energy in the share is the light's part.
- **What it hands up.** To a law's map, one word a pair, the two parts together. To S4r's record, where a lone water
  rests with both, so that every arms' word is formed again there.
- **The demo**, `node run4i.mjs show`: one bond, its field, its outer electrons, its inner electrons, the light.
- **Not in it**: triples, where both together are under a thousandth of the third (choice 7); CCSD(T); the electrons'
  lag behind the nuclei; a walk; a law. Law 7 and its map stay byte for byte (choice 8).

## 2. Basis and justification
On trial, by a published program, second order, kJ/mol, every part in the pair's functions. Five bonded pairs of a
walked liquid, their oxygens at 2.58, 2.70, 2.83, 3.00 and 3.25 Å.

| oxygen; hydrogen | functions a pair | the inner electrons | the light, first order on the field |
|---|---|---|---|
| aug-cc-pCVDZ; aug-cc-pVDZ | 90 | −0.091 −0.028 −0.052 −0.029 −0.016 | +0.053 −0.013 +0.061 +0.046 +0.030 |
| aug-cc-pwCVDZ; aug-cc-pVDZ | 90 | −0.161 −0.040 −0.098 −0.057 −0.033 | +0.050 −0.016 +0.058 +0.043 +0.029 |
| **aug-cc-pwCVTZ; aug-cc-pVDZ** | 154 | −0.314 −0.092 −0.181 −0.103 −0.056 | +0.057 −0.015 +0.058 +0.042 +0.029 |
| aug-cc-pwCVTZ; aug-cc-pVTZ | 210 | −0.315 −0.092 −0.181 −0.103 −0.056 | +0.057 −0.015 +0.059 +0.043 +0.029 |
| aug-cc-pwCVQZ; aug-cc-pVTZ | 310 | the third pair, −0.201 | the third pair, +0.062 |
| X2C on the field, the fourth row's space | 210 | | +0.055 −0.015 +0.058 +0.042 +0.028 |

| what the build stands on, on trial | number |
|---|---|
| the third pair's inner part by the cubes, from the double and triple spaces; from the triple and quadruple | −0.216; −0.215 |
| CCSD(T)'s share of the inner part in aug-cc-pwCVDZ, at 2.58, 2.83 and 3.00 Å | 0.855, 0.861, 0.846 |
| the same at 2.83 Å in aug-cc-pwCVTZ without oxygen's f functions | 0.829 |
| so CCSD(T) at the limit over second order in this space, by the double space's shares | 1.03, 1.03, 1.00 |
| what the light moves in the correlation, five pairs, by X2C; by the slope in a share of a quarter each way | −0.008 −0.009 −0.006 −0.005 −0.001; −0.009 −0.010 −0.006 −0.005 −0.001 |
| the nearest of 104 near triples, its third −8.55, in this space: the inner part; the light | −0.014; +0.007 |
| three more in the double space, their thirds −3.4, −1.2 and +7.2: both parts together | −0.001 −0.001 −0.001 |
| both parts on 156 pairs of a liquid; what two contacts' numbers leave out | 0.111 rms; 0.006 |
| where a lone water rests, `NEXT.md`'s limit; with the inner electrons; with both; real water | 0.9586 Å, 104.43°; 0.9578, 104.54; 0.9578, 104.48; 0.9578, 104.50 |
| what the moved rest does to the arms' words of the liquid, in pairs and in triples | +0.048 and +0.044 kJ/mol a molecule; −0.9 and +8 MPa at still places |
| the word on law 7's own places at 1.007 g/cm³, a molecule; its push at places that stand still | −0.240 kJ/mol; −38 MPa |
| the same at 1.007, 1.015 and 1.078 g/cm³: its slope in the density's logarithm; what the density takes from it | −0.10 ± 0.02 kJ/mol; +0.24 ± 0.05% |
| what the density takes from the moved rest, read in the same way | −0.06 ± 0.02% |
| eight walks with the 156 pairs' two numbers, the old rest | +0.6 ± 0.2% |
| a lone water of S4b's rigid shape in this space, whole integrals: the field; the outer sum; the whole sum | −76.05559754; −0.26862724; −0.32001739 hartree |
| the same water: the mass's mean; the contact's; the field's slope in a share of a quarter each way | −0.25146258; +0.19989004; −0.05157328 hartree |

**The two misses of this space cancel.** It holds 0.84 of second order's limit, and CCSD(T) takes 0.83 to 0.86 of
second order. So the sum as solved stands for CCSD(T) at the limit within 3%, and no share is declared.

**A push at places that stand still is no reading of the density.** The places answer it: of 38 MPa the liquid keeps 6
at one density. What counts is how the word goes with the density, over places that law 7 has walked.

**One theorem was owed, and it stands with the build**, `FirstOrder.lean`: of a least value over a set, the slope in
a small share is the mean of what is added, taken where the least stands (`deriv_eq_mean`). The slope by a share each
way is that mean within half the bend (`centred_slope_near_mean`). It is why the light is read on the field's own
density, and the gate holds the slope and the mean together. `Bodies.lean` splits a pair into its wholes, as for
every pair before.

## 3. Choices made here
1. **Tight functions of the triple space, on oxygen alone.** The double space holds half of the part. Hydrogen's wider
   set moves it by 0.001 kJ/mol.
2. **Second order, no share.** CCSD(T) is read again in this space on one pair, on trial, before a word is laid: 0.829
   at 2.83 Å. A share under 0.80 or over 0.90 opens this choice again.
3. **The light by its first order.** X2C agrees within 0.002 kJ/mol on every pair. A share of a quarter each way holds
   the field and the correlation in one number, so nothing of the light is left to a second reading.
4. **The pair's functions.** A water alone borrows its neighbour's tight functions, and the borrowed part is as large
   as the word.
5. **Some hundreds of pairs, and a function carries the word** to the rest of a map: the four contacts
   `exp(−3(r − 2))` and the oxygens' `exp(−3(R − 3))`, angstrom. The pairs are whole twins, so the word's push is read
   with its energy.
6. **The rest moves in S4r's record.** `δ` takes both moves, and `r_words` forms every row's word again. No pair is
   solved with its arms moved.
7. **Triples take no word.** Both parts together are −0.007 kJ/mol on the nearest of 104, whose third is −8.5 kJ/mol:
   under a thousandth of a third.
8. **Law 7 stays.** The word and the moved rest reach copies of law 7's map and of S4r's record outside the tree, and
   what is read there is on trial. A law that holds both is the next law's brief.
9. **S4h's order and tables.** The text is S4h's, to order 16, so the motion between two f shells has its whole
   factor. No shell of these spaces is a g shell, and the six kinds of one stand unused.
10. **The field of a pair's part starts as S4h's does.** Each water is solved alone in its own functions first, at the
    share 0, and its density starts every solve in the pair's functions. The repulsion's columns of the pair's
    functions are formed once and serve the nine solves that take them.

## 4. Build, precisely
- **B1, the module.** `kernel_s4i.wasm`, by `build_s4i.sh`, a copy of `build_s4h.sh`: no imports, no relaxed
  instruction, a memory that does not grow. S3's, S3c's and S4's four shared fragments as S4h takes them;
  `src_s4i/`: `00_memory.wat`, S4h's map on these limits: two sides, 154 functions, 10 filled, 149 empty, 58 shells,
  1,280 columns, a room of 200,000 numbers for the rows; `97b_wide4.wat` and `97l_squares4.wat`, S4h's text with
  the edits of B3 and B4; `97i_inner4.wat`, the light's two numbers, a function at a nucleus and the four new calls;
  `98b_table4i.wat`, by `pin4i.rs`. `src_s4h/` and `kernel_s4h.wasm` stay byte for byte.
- **B2, the calls.** S4h's keep their contracts, `h_pair`, `l_pair`, `l_third` and `l_part` left out. `b_basis`: 0
  STO-3G, 1 aug-cc-pVDZ, 2 aug-cc-pwCVTZ on oxygen with aug-cc-pVDZ on hydrogen, 3 aug-cc-pwCVDZ with the same.
  `b_light(s)` is the share of the light in every solve until the next init, 0 after one. `b_level(j, k)` of a solve:
  0 the field, with the share's light in it; 1 with second order's outer sum, the inner orbitals left out as S4h
  leaves them; 2 with the whole sum; 3 the light's mean on the solve's own density, the mass and the contact
  together at a whole share. `e_light(k)` is the last solve's mean of the mass at 0 and of the contact at 1.
  `i_pair() → i32` solves in space 2 by second order, whatever the space, the reach and the share stand at:
  `p_solve(4)`'s five at the share 0, then the pair and each water in the pair's functions at the shares +¼ and −¼,
  eleven solves; the space and the share stand again at its end. `i_part(k) → f64`, hartree, each the pair less its
  two waters in the pair's functions: 0 the word; 1 the inner electrons', the whole sum less the outer; 2 the light's
  by the slope of the field with the whole sum; 3 the slope of the field alone; 4 the light's mean on the field's
  density; 5 the field; 6 the outer sum; 7 the whole sum; 0.0 for any other `k`. New codes: none.
- **B3, two sums of one solve.** `$b_lay_shells` freezes nothing, so all filled orbitals take the steps and the
  repulsion, and it writes how many oxygens have a charge, 0 in STO-3G. The levels rise, so that many orbitals at
  the front are the inner ones. `$l_second` adds every pair `(i, j ≤ i)` to the whole sum, and to the outer sum where
  `j` is past them.
- **B4, the light's matrix** is `−(α²/8)·P + (πα²/2)·Σ_A Z_A φ(A)φ(A)ᵀ`, `α` = 7.2973525693e-3. `P`, the momentum's
  fourth power, is a tenth triangle of `$ONE4B`: `Σ_d Q_d S_e S_f + 8 Σ_{d<e} K_d K_e S_f`, with `S` the overlap and
  `K` the motion along an axis. `$b_lay_axis` runs the second's powers to `lb + 4` and forms `Q`, the fourth
  derivative of `x^j·exp(−b x²)`: `j(j−1)(j−2)(j−3)`, `−4b·j(j−1)(2j−1)`, `12b²(2j²+2j+1)`, `−16b³(2j+3)` and `16b⁴`
  times the overlaps at `j−4`, `j−2`, `j`, `j+2` and `j+4`. A pair of powers has 14 orders, a row of powers 9, an
  axis 45. `$i_lay_touch` writes `φ(A)`, each function at a nucleus that has a charge, and `$i_lay_contact` the
  eleventh triangle, `Σ_A Z_A φ(A)φ(A)ᵀ`, the nuclei rising. The share times the matrix joins the motion and the
  attraction in `$CORE4B`.
- **B5, the referee** is `lim4.rs` with `S4I` beside `S4H`, the table's five shells more an oxygen, and `lay_touch`,
  the fourth derivative in `lay_axis`, the two sums of `lay_second` and `inner_pair`. The pins of S4l, S4w, S4n and
  S4h stay byte for byte. `examples/pin4i.rs` writes `pins4i.json` (`PINS4I_SHAPE.md`). The scripts: `water`, a
  water at the three shares, at one moved shape and in the other three spaces; `beside`, the bond's two waters, each
  beside the other without its charge, with a quarter of the light; `pair`, a water and a hydrogen pair by `i_pair`,
  as they are, moved and turned; `bond`, the bond by `i_pair` from STO-3G, the mean field alone and half of the
  light, then S4l's calls with that half; `refuse`, every code that can be reached.
- **B6, the runs**, `run4i.mjs`: `pairs a/b` solves a slice of `--places FILE`, a line a place bound to the module's
  digest, as `run4h.mjs` keeps them, on S4h's 600 pairs; `gather` lays the slices' lines in the places' order;
  `water` solves a lone water at `NEXT.md`'s thirteen shapes at the three shares and reads the two moves of its rest
  on second order's own curve; `rule` forms choice 5's numbers on the whole twins; `read` prints part 6's table;
  `rows` writes the word of every pair of a map's rows, as solved where the pair is among the lines and by the
  function elsewhere; `show` is the demo.
- **B7, the way to a law**, outside the tree (choice 8). A copy of `map5s.bin` takes each pair's word into its line.
  A copy of S4r's record takes `δ` with both moves and its seal, and every row's arms' word is formed again there.
  Law 7's forming runs on the copy. A row has four words, so the pair's word joins the third, CCSD(T)'s step. After
  FI7's first reading S4r's forming runs again at the moved rest as well: the three's own form and the held water
  are formed at the rest, and the numbers that stand keep the old one (`S4I_RESULTS.md`).

## 5. Done when
| test | green iff |
|---|---|
| I0 the referee | `P` is what the motion on both sides gives, `4⟨Ka│Kb⟩`, within 1e-12; a function at a nucleus is its own sum of Gaussians within 1e-12; the four older records are what they were |
| I1 bits, regime | the module equals `pins4i.json` at every record; the codes; no imports; regions apart |
| I2 known answers | S4b's rigid water has its field at −76.055598, its outer sum at −0.268627, its whole sum at −0.320017, its mass at −0.251463 and its contact at +0.199890 hartree, a published program's, within 1e-5 |
| I3 one solve, two sums | the outer sum is that of a solve with the inner orbitals frozen, `kernel_s4h.wasm`'s in aug-cc-pVDZ, within 1e-9 hartree; `i_part` is the levels of its solves, by bits at no share and within 1e-10 hartree in a slope; two hydrogen pairs hold no inner part |
| I4 the slope and the mean | the light's slope of the field is its mean on the field's density within 2e-6 hartree |
| I5 turned, apart | a pair turned keeps its word within 0.002 kJ/mol; two waters 200 bohr apart hold none within 1e-4 |
| I6 the runs | every line is its module's; three are solved again to their bits |

**Planted faults**, one edit each: `12b²` as `6b²`; the products of two axes once and not twice; the mass with the
contact's sign; `α` for `α²`; a nucleus with no charge in the contact; the inner orbitals taken by their place, the
last of the filled, and not by their level; the outer sum with `j` at the last inner one; a pair of two inner
electrons twice; a water solved in its own functions; the tight d shell left out; a page more. Four more join them
with the gate: the contact left out of the core; an inner orbital counted for a nucleus without its charge; the
space left at the third after a refusal; a line of another module among the runs. The seal of S4r's record is no
part of this module: that fault is planted where the record is moved, outside the tree.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FI1 a pair by `i_pair`, one thread | 9 s | 18 s | the two shares start from the density at 0 |
| FI2 the bond at 2.92 Å: the inner electrons; the light on the field; the word | −0.145; +0.052; −0.100 kJ/mol | 0.003 each | a finding, stage by stage |
| FI3 the word, by the oxygens to 2.60, 2.75, 2.90, 3.10, 3.30, 3.70, 4.20 Å | −0.255 −0.177 −0.121 −0.073 −0.028 −0.014 −0.003 | twice its own error | reported by row |
| FI4 what the function leaves out | 0.006 of 0.111 rms | 0.012 | a second rate joins |
| FI5 what a molecule of the liquid holds of the word; its slope in the density's logarithm | −0.240; −0.10 kJ/mol | 0.020; 0.05 | reported as read |
| FI6 the two moves of a lone water's rest | −0.0008 Å; +0.05° | 0.0001; 0.01 | a finding |
| FI7 what the moved rest does to the arms' words | +0.09 kJ/mol a molecule | 0.03 | reported as read |
| FI8 the liquid at 300 K with both and the moved rest, denser by | 0.20% | 0.15 | reported as read |

FI7 and FI8 are read on the copies of B7, on trial.

**What is not claimed.** The inner part past this space and past second order, 3% of itself. The light past its first
order, 0.002 kJ/mol a pair, and what the speeds of two electrons do to each other. A triple's word. The electrons' lag
behind the nuclei: it falls as one over the nuclei's mass, so it goes with their motion. A law with the word in it.

## 7. Tasks
1. The referee, I0, the pins. 2. The text, the build, the gate, its faults. 3. The runs, FI1 to FI5. 4. The lone
   water, FI6. 5. The copies: S4r's record, the words, FI7; the word in law 7's rows, the forming, FI8. 6. The
   results, the register, CI, the statements.
