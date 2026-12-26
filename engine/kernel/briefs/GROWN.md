# Brief 14: the law grown where the walk goes

Build mode. It is the sixth step up from the hadron. `CROSSING.md` gives the molecule's law all its columns, fitted in
the kernel on 64 pairs that the engine chose. `PAIR.md` has the kernel solve any pair of waters. This brief closes the
loop between them: the law walks, the pairs its walk visits are solved exactly, and the law is fitted again on them.
This file is edited in place as the build learns. `S5Y_RESULTS.md` holds the readings.

## 1. What it does

- **It fits.** `y_fit` takes the map, some hundreds of solved pairs, and forms one function of a hydrogen's contact
  with an oxygen, added over a pair's four contacts. The function is all that the field and the walls leave of the
  pair's exact energy: the contacts' columns and the crossing are one. It chooses its two free scales itself, by the
  error it makes on each pair left out of the fit.
- **It serves.** A term on a pair of molecules in the pass, with its force on all six sites. It has no blend, so the
  step in time is 2.5 fs again.
- **It says where it does not know.** `y_doubt` reads how far a pair stands from the pairs of the fit. The host
  solves the pairs of most doubt first.
- **What it hands up.** Law 3 of the molecule's tier. The bench of `BENCH.md` reads water's constants from it.
- **The demo.** `node grow5y.mjs`: the fit and its errors; one round of the loop, the walk, the pairs it visits, their
  exact answers by `kernel_s4p.wasm`, and how far the law and law 2 stood from them before the fit saw them.
- **Exports.** `y_fit`, `y_law`, `y_doubt`; the readings `y_const`, `y_number`, `y_left`, `y_hash`, `y_pair`,
  `y_refusals`, `y_why`; the exports of `CROSSING.md` as they stand.

Not in this capability: three molecules at once, a flexible molecule, and the bench's own runs under the law.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| all seven columns, fitted in the kernel | 5.44 kJ/mol from the exact answer over the 65 pairs | `S5X_RESULTS.md` |
| the blend's turn costs the step in time | the drift is 17.7 of the bar at 2.5 fs, so law 2 steps by 0.625 fs | `S5X_RESULTS.md`, FX3 |
| the kernel solves a pair | five energies of two waters, the engine's record within 1e-10 hartree on trial | `PAIR.md`; `s4p_runs/trial/solve.txt` |
| 336 pairs fix the function, on trial | the 120 pairs its walks then visited are read within 0.30 kJ/mol; law 2 reads them within 1.82 | `s5y_runs/trial/form.txt` |
| the numbers of all 456 pairs on 78 that their own walks visited afterwards, on trial | within 0.29 kJ/mol rms, the largest miss 1.64 | the same |
| no hole is left, on trial | 240,000 placed pairs: none under 0 kJ/mol inside 2.4 Å; 60 descents end in one place | the same |
| the law's own lowest pair, on trial | −21.46 kJ/mol foretold, −21.76 solved | the same |
| the drift at 2.5 fs, on trial | under 1e-3 kJ/mol a molecule a ps, inside its error, in three walks of 10 ps | the same |

**The arithmetic that sizes it.** The function has 34 monomials a power and four powers, 136 numbers. A contact reads
them two powers a vector: 68 vectors, each with a value and three slopes, about 350 vector operations. A molecule has
21 contacts inside 8 bohr in water, so 2 to 3 µs a molecule a step. The fit forms 456 rows of 136, one normal matrix a
rate at 4.2 million multiply-adds, and at each of 42 places of the grid a factor of 0.4 million and the left-out
errors at 4.2 million: 225 million in all. As built the function takes 1.2 µs a molecule in the timed column (part 6).

## 3. Choices made here

1. **One function for all that the field and the walls leave.** The split into contacts and crossing is the engine's
   bookkeeping, and the exact energy is what the pair feels. Law 2 stays in the bank for the split.
2. **Added over the contacts, not blended.** Each contact fades by its own switch, so nothing turns, and the force is
   the slope everywhere.
3. **The form: powers 1 to 4 of `e^(−a·r)`, times the monomials `c^i p^j w^k` with `i + j + 2k` at most 5.** On trial
   degree 4 reads the walks' pairs a third worse. Powers 5 and 6 and a longer cut give under 0.1 kJ/mol for up to
   twice the cost.
4. **The cut is 8 bohr, the band 2.** Twenty-one visited pairs have no contact inside it, and the field alone reads
   them within 0.06 kJ/mol.
5. **A pair's weight is `1/(1 + max(0, ΔE)/(4·kT))`**, with `CROSSING.md`'s `kT` at 293 K. The high pairs keep the
   function from falling where no walk stands, and the low ones carry the water.
6. **The two free scales, the rate `a` and the ridge, are chosen by the left-out error** on a grid that is declared:
   0.4 to 1.0 by 0.1 a bohr, and 1e-10 to 1e-5 by tens. On trial the error moves by 0.04 kJ/mol over the rates 0.4 to
   0.8.
7. **The pairs of the map** are 65 of the engine's record, 80 visited under earlier laws, 160 of most doubt, 30
   before a fall, the lowest pair and 120 visited by the law. A pair's place says where the walk looked, and its
   energy is the kernel's: `kernel_s4p.wasm` solves all 456 again, `map5y.json` holds them, and the map's source is 1.
   They stand within 4.7e-7 hartree of the trial's.
8. **The remainder is taken from the field without a cut.** The pass serves its field with one, as law 1 does.

## 4. Build, precisely

**B1. Module.** `kernel_s5y.wasm`, by `build_s5y.sh [out.wasm] [dir]`: the fragments of `build_s5x.sh`, with
`src_s5y/00_memory.wat` in the place of S5x's, the fork `src_s5y/99_water5.wat`, the term `src_s5y/9p_poly5.wat`, the
fit `src_s5y/9q_fit5y.wat` and the map `src_s5y/9r_map5y.wat`. S5x's term, fit and map stand unchanged. Memory's
minimum and maximum are equal.

**B2. Regions**, 64-byte aligned, past S5x's, in this order: `$YW5` the words; `$YTAB5` the table the term reads, the
rate @8 and the numbers from @64 in two blocks of 34 rows of two f64, powers 1 and 2, then 3 and 4; `$YSCR5` the
term's work; `$YCON5` what `y_const` reads; `$YMAP5` the map, 64 bytes of head and 1,024 rows; `$YWORK5` the fit's
work. The bank `$LBANK5` takes a fourth record. The map's head holds the rows laid `n` i32 @0, the source i32 @4, 0
for the trial's pairs and 1 for the kernel's, and the charge `q` f64 @8. A row is 160 bytes: 18 coordinates in bohr,
`E − E_A − E_B` in hartree, and where the pair came from, as an f64 from 0 to 5. The host writes rows, and a fit names
their digest.

| base | size (bytes) | name | holds |
|---|---|---|---|
| 0x54A0000 | 64 | `$YW5` | `refusals` i32 @0, `why` i32 @4, `fitted` i32 @8, `n` i32 @12, the pairs of the last fit |
| 0x54A0100 | 1,152 | `$YTAB5` | the table the term reads: `n` i32 @0, the rate f64 @8, the 136 numbers from @64 |
| 0x54A0580 | 640 | `$YSCR5` | the term's work: 32 bytes a contact, its vector 3 f64 @0 and its length @24; the six numbers `y_pair` reads by @128 and its two molecules' frames @192 and @384; three running values @576, a contact's switch @624 and its slope @632 |
| 0x54A0800 | 1,024 | `$YCON5` | what `y_const` reads, 64 f64, then the fit's ten digests, i64 from @512 |
| 0x54A1000 | 163,904 | `$YMAP5` | the map: its head and 1,024 rows |
| 0x54D0000 | 1,959,616 | `$YWORK5` | the fit's work, 244,952 f64; `9q_fit5y.wat` lists it. The last 13,248 bytes are the kernel's own: it takes twelve pairs side by side down the factor |

Memory is `1387 1387` and ends at 0x56B0000. The bank `$LBANK5` takes 1,312 bytes for 992, with record 3.

**B3. `y_fit(n, fnv i64) → i32`** fits the first `n` rows. Refused, by the first that holds of these in this order,
with code 1 on a live scene, 5 before `x_fit`, 3 for `n` under 137 or past the rows the region holds, 2 when the
FNV-1a 64 over the head and `n` rows is not `fnv`, 4 when a factor has no pivot over 0 or no place of the grid has an
error that is a number. A refused fit leaves the table, the constants and the bank as they were. In bohr and hartree,
each sum in the map's order:

1. *The remainder.* `y_i = ΔE_i − Σ q_a·q_b/r − Σ A_c·e^(−b_c·r)` over the nine site pairs in the pass's order, with
   the walls of `x_fit` and the map's charge.
2. *The rows.* For each contact in `CROSSING.md` B4's order with `r` under 8, its four coordinates by B4, the switch
   from 6 to 8, `x = e^(−a·r)`, and its 136 monomials: power, then `w`'s exponent, then `p`'s, then `c`'s, the last
   fastest. The row is their sum over the contacts.
3. *The scales.* `s_j = 1/sqrt((Σ_i v_ij²)/n)`, 1 where the sum is 0; `z_ij = v_ij·s_j·w_i`.
4. *The normal matrix* `ZᵀZ`, its lower half, and `Zᵀ(w·y)`, once a rate. The ridge adds `λ·136` to the diagonal.
5. *Cholesky's factor*, column by column, each entry less the products in rising order of the column; then the two
   triangles.
6. *The errors.* `e_i = z_i·x − w_i·y_i`, and left out `e_i/(1 − |L⁻¹z_i|²)`. The grid's order is the rates rising and
   within each the ridges rising. The least mean square of the left-out errors wins, the first on a tie.

Then `$YTAB5` holds `x_j·s_j`, and record 3 is formed: law 2's words, the two contacts' amplitudes 0 and their columns
off, `dt` law 1's. The bank's `count` is 4. `$YCON5` keeps the winner's rate, ridge, left-out error and its factor's
digest; the factor stands for `y_doubt`.

**B4. The term, `$y_term(ra, rb, shx, shy, out) → f64`**, where a row of kind 7 stands. It reads the frames
`$x_frames` forms. For each contact inside the cut, in B4's order: the coordinates by `CROSSING.md`'s lines, `x`, and
`E_k = sw·Σ x^k·A_k(c, p, w)` with its slopes. A block runs Horner in `c` within a row, in `p` over the rows, in `w`
over the three groups, two powers side by side; the second block's factor is `x²` times the first's. The forces go to
the five sites as the crossing's do. The pair's energy is the sum over `k`, times the unit.

**B5. The fork.** `src_s5y/99_water5.wat` is S5x's with two edits. `$m_forces` calls `$y_term` where the row at 7 is
of kind 7, and `$x_term` where it is of kind 6. `$m_tables_bad` takes kind 7 at row 7 under law 3 alone, with kind
6's rules for its unit, its rates and its switch; the rules are a function of their own, `$m_grown_bad`.

**B6. `y_law(k, off, fnv) → i32`.** For `k` under 3 it is `x_law`. For 3, `l_law` lays the record and row 7 takes kind
7, its species as kind 6 has them, `p0` the unit of energy, `p1` one over the unit of length, `p2` the rate, `p4` and
`p5` the switch's start and the cut in Å; bit 7 of `off` leaves the row out, and an `off` past eight bits is code 7.
`y_pair(i)` is one pair's energy of the term at any of the 1,024 rows, in hartree. `y_doubt(i)` is `|L⁻¹z|²` of such a
row under the last fit, by the weight of the energy the row holds. `y_left(i)` is the left-out error of a pair of the
last fit, times its weight. `y_number(j)` is one of the 136, `y_const(k)` one of 64 constants, and `y_hash` one FNV-1a
64 over `$YTAB5` and record 3. A reading out of its range or before a fit is 0 and code 6. `y_refusals` counts the
refused calls and `y_why` is the last code.

**B7. The referee.** `holon-kernel-ref/src/water5/{poly5.rs,fit5y.rs}` and `src/water5y.rs`; `examples/map5y.rs`
writes the map's fragment from a file of pairs, `map5y -- --pairs kernel/map5y.json`; `examples/pin5y.rs` writes
`pins5y.json`, whose form is `PINS5Y_SHAPE.md`; `tests/kernel5y_ref.rs` is Y0.

**B8. The scripts**, a record after every call, 2,369 in all. `fit`: the whole map and every reading of it; the first
336 rows; the first 336 again; the first 341, for the kernel takes its pairs four and twelve at a time, and 341 leaves
a rest of both. `nodes`: every fourth row of the map, energy and forces, with the term and without. `turn` and
`sweep`: S5x's places under law 3. `box`: S5x's 120 waters under law 3, 2 ps. `back`: laws 3, 2, 1 and 0 in turn, the
last three with S5x's records. `refuse`: each code, and the rules of B5.

**B9. The loop, `grow5y.mjs`.** One round: fit; `k_column(5, 29.5, 10.22, 10.0)` under law 3, 10 ps at 500 K, 10 ps at
300 K; ten frames a picosecond apart, whose pairs under 6 Å go to five shells, 0, 2.75, 3.1, 3.6, 4.5 and 6.0 Å; a
seeded draw of the same number a shell; `p_solve(3)` on each in processes of its own; the law's miss on them, shell by
shell, and law 2's; the rows added to the map, and the fit made again. A walk whose energy falls to −65 kJ/mol a
molecule, or that brings two oxygens under 2.2 Å, ends there, and its pairs are the last frame's before the fall. With
`--doubt n` it takes instead, one by one, the `n` pairs of most doubt among 6,000 seeded placements from 2.25 to
5.85 Å whose field and walls stand under 120 kJ/mol; it fits again after each, and a placement stands at the lower of
the field and walls' energy and the law's until it is solved. `--again` solves every pair of the map again. `--fit`
reads the fit's errors beside law 2's, `--drift` FY3, and `--step` FY1 and FY2. `--pair` names the module that solves
a pair, `--map` a file of pairs in the place of the module's own, and `--out` the folder of the readings,
`s5y_runs/out`.

## 5. Done when

| test | green iff |
|---|---|
| Y0 the referee | against a second arithmetic, a QR of the rows and the ridge together, every fitted value agrees within 1e-9 hartree; the left-out errors of three pairs are those of a fit without each; `pins5y.json` is what the referee computes |
| Y1 bits | the module equals the pins at every record of every script |
| Y2 nothing moved | S5x's gate reads every test green on this module but its regime; the fork differs from S5x's in B5's two edits |
| Y3 the fit | in the gate's own arithmetic the slope of the weighted square at the 136 numbers is 0 within the rounding, and no other place of the grid has a lower left-out error |
| Y4 the walks' pairs | the numbers formed on the first 336 rows read the last 120 within 0.61 kJ/mol rms, a quarter of `kT`, the field without its cut |
| Y5 the force | at `nodes`, `turn` and `sweep` the eighteen forces are the slope of the kernel's own energy by central differences; they sum to 0 within the rounding |
| Y6 no hole | of 1,000 seeded placements a shell from 1.8 to 2.4 Å by 0.1 none reads under 0; 12 seeded descents from under 30 kJ/mol end in one place |
| Y7 refusals and regime | as B3 and B6 say; no imports; the flags; memory; regions disjoint |
| Y8 cost | the step under law 3 over law 2's, and `y_fit`, under the bars of part 6 |

**Planted faults** (`plants5y.mjs`), 34, one fault each. In the fit, 21: a pair's weight 1; the field left in the
remainder; a wall's class left out; the switch not taken in a row; one contact left out; `w` without its 2; a
monomial's exponents exchanged; the scale of a column 1; the rows past the last pair left as they stood; the ridge not
added; the ridge without its 136; a product left out of the factor; the back triangle for the forward; the left-out
error without its divisor; the greatest error taken for the least; the last rate not tried; the numbers without their
scales; record 3's step a quarter; a contact's column left on; the digest over the head alone; a refused fit that
writes. In the term, 7: a block's powers exchanged; the second block without its `x²`; the slope in `c` left out; the
slope in `r` without the power; the switch's slope left out; the azimuth's slope left out; an Out pair that writes. In
the law's row and the fork, 4: the energy not booked; kind 7 left standing under law 2; kind 7 taken for kind 6; a
refusal not counted. In the files, 2: one byte of the map; one page more.

## 6. First measurements

| number | before any run | its bar | if it is missed | as read |
|---|---|---|---|---|
| FY1 the step under law 3 over law 2's, 1,200 molecules | 0.8 to 0.9 | 1 | the contacts under the switch's end are read in two lanes | 0.74: 10.1 ms over 13.8, 1.3 of them the function |
| FY2 `y_fit` on 456 rows | 0.1 to 0.3 s | 1 s | the grid's rates are read from the matrices of one factor | 0.034 s |
| FY3 the drift under law 3 at 2.5 fs | inside its error, 1e-3 kJ/mol a molecule a ps | law 0's, as FX3 | the switch's band is widened | 0.70 of law 0's, both inside their errors: 0.04e-4 ± 0.37e-4 |
| FY4 the miss on 60 pairs of a new walk, solved by the kernel after | 0.3 to 0.4 kJ/mol rms | 0.61, a quarter of `kT` | their pairs join the map and the round runs again | 0.27, the largest 0.78; law 2 misses them by 2.52 |

FY3 is the slope of `m_energy − m_work` a molecule, 600 molecules, after a bath at 300 K, over eight walks of 40 ps a
law; the larger of a slope and its error stands for it. One walk does not part the two laws: single walks read from
0.65 to 1.40 of the bar. `S5Y_RESULTS.md` has each slope with its error.

**What is not claimed.** The law is the declared basis's, and stands off real water by what that basis leaves. Three
bodies are not in it. On trial a slab of 600 molecules under it thins to under half of ice's density at 300 K, so its
liquid boils lower than water does. The bench reads that, and no constant of a liquid is read here.

## 7. Tasks

Built: the referee, the map's writer, the pins and Y0; the kernel's text by hand, the module, `PINS5Y_SHAPE.md`;
`gate5y.mjs`, `plants5y.mjs`, `grow5y.mjs`, `step_time5y.mjs`; the map solved again by `kernel_s4p.wasm`,
`map5y.json`; FY1 to FY4; `S5Y_RESULTS.md` and `pins5y.sha256`; the register's statement, the CI block and the Study
statements. The bench under law 3 is the next step up (`ROW.md`).
