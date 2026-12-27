# Brief 27: the cube's sheet in counts

Build mode. `COUNT.md` reads what the nuclei's counts add to a molecule at a few temperatures of ice and liquid, and
it moves the row. The cube stands on a sheet (`SHEET.md`), and that sheet is classical. This brief hears the count at
every place the sheet is made from, so that the density, the boiling, the melting and the heats move together. A
number "on trial" was read in scratch on law 6's draft, and the build reads none.

## 1. What it does

- **It hears where it already walks.** The boxes, the slabs, the row's columns and the ice are walked for the sheet.
  With `--count` the same steps are heard by `COUNT.md`'s calls, and no walk is made for the count alone.
- **It forms one free energy added**, for the fluid a function of density and temperature, for ice one of its volume
  and temperature. Each is least squares over what was heard.
- **It moves each reading by that function's own slope**: a pressure by the slope with density, an energy by the slope
  with temperature, ice's volume by the push, and the front's place to where the two counted free energies meet.
- **Both sheets are laid in one form.** The counted readings hold the count's own function and name the form of the
  classical sheet. `sheet5v` puts that function into the fluid as it stands and fits the form to what it leaves, so
  the two sheets differ by the count and by no second fit.
- **The demo.** `node count5v.mjs read`: each number of the sheet, classical and counted, beside real water's.
- **Not in it.** The structure's own answer to the count, which a ring of copies reads; the flow's conductivities.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| the count of a walk's motions, its free energy, energy and heat | 0.033 of a step | `S5N_RESULTS.md` |
| its first order is exact for any force: the mean square push over the mass | 2.078 and 2.124 kJ/mol | N4 there |
| the fluid's function, `a/RT = ln ρ − 3 ln T + Σ n_ij δ^i τ^j` | 24 places, 20 numbers | `SHEET.md`, B6 |
| nine numbers over gas and liquid at once, on 57 heard rows of a law's draft | 3.0 of the rows' errors missed | on trial |
| 18 powers on the same rows, the gas held by its second virial coefficient | 0.5 missed | on trial |
| the same powers under the coldest row of the whole pass | the count's slope turns there, and the liquid's push with it | on trial |
| a crystal that grows and softens: ice's push by the count at 240 K, from springs heard at 60 K and at 240 K | the two differ by 31% on the declared ice of D2 | `COUNTED_RESULTS.md` |
| the count beside path integrals of one published water, ice at 240 K | 3.7% off the density, and 2.8 ± 0.4% | `COUNTED_RESULTS.md` |
| the arms' half counts, which a law with them holds already | in each pair and third | `ARMS.md` |

**On trial**, law 6's draft with the arms, 600 molecules at 300 K, 16 ps a row, the first order alone:

| g/cm³ | travel, kJ/mol | turning, kJ/mol | together |
|---|---|---|---|
| 1.037 ± 0.003 | 0.286 ± 0.002 | 2.985 ± 0.010 | 3.271 |
| 1.166 ± 0.002 | 0.319 ± 0.002 | 3.041 ± 0.020 | 3.360 |

So the count pushes outward: 0.76 ± 0.20 kJ/mol a molecule for a unit of the density's logarithm, 42 MPa at the
liquid's own volume. It thins the liquid by 1.2 ± 0.3% at first order, and by a tenth less in whole counts. It takes
twice its free energy off the heat of boiling, 5.5 to 6 kJ/mol.

**The arithmetic that sizes it.** A take is 0.75 ms on 1,200 molecules, a step of law 6 some 60. The boxes, slabs and
columns of `RUNS.md` are heard at every step of 5 fs.

## 3. Choices made here

1. **The count is read where the sheet is read.** A free energy's slope with density at 24 places is the push, and no
   call for a counted pressure is needed.
2. **The liquid's count is a sum of springs' own counts.** Springs of 200, 600 and 1,500 K stand under `δ`, `δ²` and
   `δ³`, nine numbers. A spring's count is known at every temperature, so the function goes on under its coldest row
   as a liquid's does, where a sum of powers goes wherever its last row sends it. Four numbers more hold the gas,
   under `e^(−δ²)`. A molecule alone has no count, for the free turning's own part comes off. Each spring is laid on
   eight powers of `τ`, so the counted fluid is a function of `SHEET.md`'s form.
3. **The readings move, not the fit.** One dome, the line, the tie and the doubts are then found on the counted water.
4. **A box's walls are left out.** The molecules named stand 6 Å and more from a wall, and are named again every 5 ps.
5. **The gas is held by steam's second virial coefficient.** In a thin gas the heard free energy is a small rest of
   two large numbers. The coefficient with its count, less the classical one, is the same rest read straight.
6. **Ice's push by the count is heard where ice meets water.** A crystal at 240 K is wider and softer than at rest,
   and its springs give way by more. Its strained sides are walked there too (`FINE.md`, `R1w`).
7. **Passed over**: the ring of copies, eight passes a step; a pressure by the spectrum of a strained walk.

## 4. Build, precisely

- **B1, the module**, `build_s5n.sh out.wasm "" s5v --law DIR`: the count past the last page of the book and the law.
  The arguments after the third go to the law's own build script. `DIR` holds the law's fragments in one folder, as
  `node row5j.mjs fold DIR` writes them for law 5. No new fragment: `v_*` books, `u_*` hears.
- **B2, the hearing.** `press5v.mjs` and the law's row program take `--count`, and `hear5v.mjs` hears for both.
  `u_start(gap, lo, hi)` stands at the first reading and at every 5 ps, `gap` the steps nearest 5 fs of the law's
  clock; after each `gap` steps of `v_steps` or `k_steps`, `u_take`. At the end of each 5 ps, `u_count(T)` at the
  walk's own temperature. A part is half the reading where that is under 5 ps, and 512 takes at the least. The unit's
  file gains a row `{t, rho, a, e, c, first, ps}`: the free energy, the energy with the spectrum held, its heat and
  the first order, kJ/mol and kJ/mol/K. Ice's row holds `side`, `rise` and `v` for `rho`. R1's strained sides are
  counted at 2.5 and 4.5 times their 60 K as well, and `R1w`'s at 0.625 and 1.125 of their 240 K, from the spectrum
  they are heard with. The gas's column, W3, is not heard.
- **B3, the functions**, `count5v.mjs`. The fluid's `Δa/RT` is 13 numbers over 13 functions. Nine are a spring's own
  count, `y/2 + ln((1 − e^−y)/y)` with `y` its quantum over `kT`, for springs of 200, 600 and 1,500 K, each under `δ`,
  `δ²` and `δ³`. Four are the gas's, `δ^i τ^j e^(−δ²)`, `i` = 1, 2 and `j` = 2, 4. A spring's count is laid on `τ⁰` to
  `τ⁷` from 0.68 of the coldest row's temperature to 1.12 of the hottest one's, so the whole is `Σ d_ijc δ^i τ^j` and
  those that carry `e^(−δ²)`. The numbers are least squares over the places' `a/RT`, each over its error, the boxes',
  the slabs' middles and the row's liquid together, with a ridge, none or one of nine from 1e-4 to 1e-1, the one that
  leaves the least left out. Where the readings hold steam's coefficients with their count, `counted` beside `B`, a
  coefficient's gain `ΔB` at 500 K and hotter is one row: `Σ d·τ^j` over the terms of `i` = 1 is `ΔB·0.3/M`, its error
  a tenth of it. The heard rows under 0.2 g/cm³ are then left out. A row of fewer than four parts takes the scatter of
  the parts of the rows within a quarter of its `ln ρ`. A row's doubt of its density counts as one of `a` by the
  function's own slope with `ln ρ`, formed once with `a·dρ/ρ` in its place. Ice's is
  `a/RT = Σ_j (p_j + s_j·ln(v/v*))·τ^j`, `j` = 1 to 3. The `s_j` come from the strained sides, a set for each heat
  they were walked at, R1's and `R1w`'s: by a set's slope with `ln v` at its own temperature and, a tenth as loud, at
  the counted ones that no other set was walked nearer. The `p_j` come from R2, W4 and the sets' middles where they
  stand over 0.4 of the hottest one's temperature: three powers of `τ` hold a spring's count no further. `v*` is the
  volume at which the heard R1 rests.
- **B4, the readings moved**, on the functions, the classical one of `sheet5v.json` and that one with `Δa/RT`. A
  pressure gains `ρRT·Σ i·d_ij·δ^i·τ^j`; an energy `RT·Σ j·d_ij·δ^i·τ^j`. A density at a held pressure goes to where
  the counted function has the classical one's pressure, at first order the gain over the stiffness, and its energy
  goes with it. A slab's pressure and density move by the ratio of the two functions' lines. Ice's volume gains
  `v·p_q/K`, `p_q = −∂Δa/∂v`, with `K` on the line between the crystal's at 60 K and the one where ice meets water;
  its energies gain the slope of `Δa(v) − v·p_q²/2K`, ice at rest having given way, and in rows colder than the `p_j`
  hold, the heard row's own `e` stands for the first part of that slope. The front goes to where the two counted Gibbs
  energies meet, from where the classical ones do, at first order `ℓ(1 − T/T_m) =` the counted free energies'
  difference, ice less liquid. Each error is the reading's and the function's, squared and added; the function's by 20
  draws of the heard rows.
- **B5, the file**, `readings_counted.json`, in the shape `sheet5v` takes, with the 13 and 6 numbers and their doubts
  beside, the function's terms and the name of the classical sheet's form. A slab at whose temperature the counted
  function has no line is left out and named, and a front that is not found stands open, in which case `sheet5v` lays
  no sheet. With no front in the classical readings the counted ones have none. `cube5.mjs --water DIR` runs the cube
  on it.

## 5. Done when

| test | green iff |
|---|---|
| D0 the walk | a unit heard ends at the bytes of the unit unheard, and its book is the same; the ear names, takes and counts as B2 says, on a column that is no kernel |
| D1 a known water | rows drawn from a known `d`, with a scatter of 0.3% and one wild row, give it back: its pressures within 2 MPa, its energies within 0.05 kJ/mol; exact rows within 1e-9; a liquid of springs a fifth under its coldest row within 1% and its energy within 3% |
| D2 a spring | rows of one frequency that goes as `v^(−γ)` give `p_q = γ·ΔE/v` within 1e-6; where the spring softens with heat, within 2% at the heat it was heard at |
| D3 the tie | on two functions with a known crossing the front's place is found within 1e-6 K |
| D4 the push | the first order's slope between two boxes is the function's of the first order within 3 of its errors |
| D5 the sheet | `sheetgate5v.mjs --water DIR` is green on the counted readings |

**Planted faults**: `i` and `j` exchanged in the slopes; `RT` for one; the energy's sign; ice's push added to the
fluid; the tie by the classical heat alone; the walls' molecules named; the molecules named once; a row weighed by its
error's root; the free turning's part left in; the liquid's zero in g/cm³ beside an ice tied in kg/m³; a spring's half
count left out; ice's stiffness at rest taken at every temperature; the cold crystal's springs taken for the warm
one's.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FD1 the free energy added at 300 K beside its steam, kJ/mol | 2.8 to 3.1 | its error 0.03 | more ps |
| FD2 the liquid's density at 300 K and one atmosphere | 0.8 to 1.3% less | its error 0.3% | two places more |
| FD3 the heat of boiling at 300 K, kJ/mol | 5 to 6 less | its error 0.3 | reported as read |
| FD4 `T_m` | 15 to 30 K lower | its error 4 K | the colder columns heard longer |
| FD5 the liquid's heat, kJ/mol/K | 0.02 to 0.03 less | its error 0.004 | reported as read |

**What is not claimed.** The liquid's own answer to the count, the ring's to read. The arms' counts are the law's.

## 7. Tasks

1. `build_s5n.sh`'s argument, `--count` in the two run programs, D0. 2. `count5v.mjs`, D1 to D4, the faults. 3. The
   runs under law 7, FD1 to FD5. 4. The counted sheet, the cube on it, the ledger's column by hand. 5. The results,
   the statements.
