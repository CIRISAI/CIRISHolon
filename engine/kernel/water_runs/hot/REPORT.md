# Line hot (machine 4): the critical point's reading, issue #552

Branch `claude/water-runs-4`. The line's files stand in `engine/kernel/water_runs/hot/`, and its builder in
`engine/crates/holon-kernel-ref/examples/sheet5h/`. No kernel text is written and no file of main is changed. The
module is law 7's with the book and the count, built by `build_s5n.sh FILE "" s5v --law DIR` from
`node row5s.mjs fold DIR` with wasm-tools 1.264.0: sha256 `05f5b9df…`, the digest of main's pass.

## The finding

**By the universal law, law 7's classical critical point stands at 658.7 ± 3.8 K, 24.5 ± 1.2 MPa and
0.327 ± 0.008 g/cm³, and real water's at 647.1 K, 22.06 MPa and 0.322 g/cm³.** Main's sheet has 690.8 ± 14.3 K.
The same reader on real water's own densities at the same four temperatures reads 646.5 K. Of the 43.7 K between
main's sheet and real water, 32.1 K is the sheet's reading and 11.6 K is law 7's own, 3.1 of its errors. The
foretold range was 640 to 660 K: met. It is under 665 K.

The reading is of one walk of 500 ps a slab of 600 molecules. A second walk of each slab, a slab of twice the
molecules and the vapour's columns are walking; their rows below say so.

## Task 1: the slabs

`slab5h.mjs` walks a slab as `press5v.mjs` walks W2: R1's column of ice of 5 cells, 21.859 Å a side, melted under
the bath. The walls stand 118.77 Å apart, a head of 40 Å on each side where W2 has 25 Å. The bath is set so that
the places stand at the named temperature, by the row's `cool`: 596.64, 616.59, 631.55 and 641.51 K. A walk is 16 ps
of melting, 90 ps of waiting and 700 ps read, on law 7's clock of 5 fs. The first 200 ps of the read are left out.
`read5h.mjs` reads parts of 50 ps: each block of 2 ps is moved so that the slab's middle stands at one place, and
the profile of the oxygens in bins of 1 Å is met by two tanh skins. An error is the scatter of the ten parts.

| the places at, K | liquid, g/cm³ | steam, g/cm³ | the steam's push, MPa | the slab, Å | its skin's width, Å |
|---|---|---|---|---|---|
| 590 | 0.6899 ± 0.0038 | 0.0589 ± 0.0018 | 10.10 ± 0.31 | 48.5 ± 0.4 | 5.49 ± 0.15 |
| 610 | 0.6465 ± 0.0050 | 0.0731 ± 0.0040 | 13.71 ± 0.27 | 50.4 ± 0.7 | 6.36 ± 0.35 |
| 625 | 0.5969 ± 0.0111 | 0.1043 ± 0.0048 | 16.07 ± 0.28 | 51.8 ± 1.1 | 7.91 ± 0.65 |
| 635 | 0.5661 ± 0.0190 | 0.1242 ± 0.0159 | 18.62 ± 0.31 | 52.9 ± 3.4 | 8.86 ± 1.06 |

Real water (IAPWS-95, `iapws95.mjs`) has 0.6748 and 0.0612 g/cm³ and 10.82 MPa at 590 K, 0.6207, 0.0874 and 14.03
at 610 K, 0.5671, 0.1183 and 16.91 at 625 K, and 0.5167, 0.1513 and 19.09 at 635 K. Law 7's liquid stands 2.2, 4.2,
5.3 and 9.6% over it and its steam 4, 16, 12 and 18% under it. The push is the walls' gauge. The molecules' gauge
reads it within 0.3 of its errors.

- **The slab at 635 K is the least sure.** Its parts read the steam from 0.069 to 0.253 g/cm³. Its two halves stand
  2.0 errors apart in the steam, the most of the four.
- **Twice the molecules** at 625 K, 10 cells and a head of 80 Å, is walking. H7 holds its bar.
- **A walk is fixed by its calls.** A read moves no molecule, so a second walk with a longer wait is the first walk
  again. The first walks of 300 ps were that, and the walks of 700 ps hold them. A walk melted for 24 ps is another
  walk; one of each slab is queued, and `read5h.mjs` reads the two together.

## Task 2: the universal law's reader

`read5h.mjs`: `ρ_l − ρ_v = B (1 − T/Tc)^0.326`, so the gap's power `1/0.326` is a line in `T` that crosses 0 at
`Tc`. The diameter `(ρ_l + ρ_v)/2` is a line in `T` and gives the critical density at `Tc`. `ln p` is a line in
`1/T` and gives the critical pressure at `Tc`. Lines are drawn by the errors' squares, and an error is widened by
the root of chi2 a degree of freedom where that is over 1.

| on real water's own densities (IAPWS-95) | Tc, K | ρc, kg/m³ | pc, MPa |
|---|---|---|---|
| at 590, 610, 625 and 635 K | 646.52 | 326.0 | 21.76 |
| at 590, 610 and 625 K | 646.7 | 327.2 | 21.76 |
| real water | 647.096 | 322 | 22.064 |

**Bar: within 3 K of 647.1 K. Reading: 0.57 K under. Met.** The planted exponent 0.5 turns it red.

## Task 3: law 7's classical critical point

| | law 7, classical, by the slabs | main's sheet | real water |
|---|---|---|---|
| critical temperature, K | 658.7 ± 3.8 | 690.8 ± 14.3 | 647.1 |
| critical density, g/cm³ | 0.327 ± 0.008 | 0.279 ± 0.019 | 0.322 |
| critical pressure, MPa | 24.5 ± 1.2 | 30.3 ± 3.4 | 22.06 |

The three lines miss the four slabs by 1.14, 0.04 and 1.07 chi2 a degree of freedom. **Foretold: 640 to 660 K.
Read: 658.7 ± 3.8 K. Met, 1.3 K inside its upper end.** It is 1.7 errors under 665 K. The reader's own miss on
real water, 0.6 K, is not added.

## Task 4: the sheet's function held to that point

The builder is forked into `examples/sheet5h/` (`main.rs` of `sheet5v.rs`, `fluid5h.rs` of `fluid5v.rs`), and the
two files of main stand byte for byte. It takes one reading more, `critical`. The fit gains three rows: the push at
the critical point, and the isotherm's slope and curve there held to 0. A van der Waals fluid's slope at the
critical temperature's error and its curve at the critical density's error are the rows' errors.
`hold5h.mjs readings` adds three things to main's classical readings: `T0` is the slabs' critical temperature, the
four hot slabs join the fit, and `critical` holds the slabs' point with its errors.

- With no `critical` reading the forked builder gives main's `sheet5v.json` and `sheet5v.bin` byte for byte.
- `press5v.mjs readings` forms main's readings again from the units of `s5s_runs/`: every key the same but `B`,
  steam's pairs, which `virial5s.mjs` adds.
- A hold by readings alone was tried first: three boxes at the critical temperature pushed with the critical
  pressure. A loop passes through three equal pushes, and the function's own point stayed at 662 K. It is not kept.
- `sheetgate5v.mjs --water` on the held sheet: V4 and V5 green.

| | main's sheet, classical | held to the slabs' critical point | real water |
|---|---|---|---|
| the liquid at 280 K and one atmosphere, g/cm³ | 1.015 ± 0.002 | 1.015 ± 0.002 | 1.000 |
| at 300 K | 1.012 ± 0.001 | 1.012 ± 0.001 | 0.997 |
| at 350 K | 0.9888 ± 0.0005 | 0.9886 ± 0.0007 | 0.9737 |
| at 300 K and 600 atm | 1.037 ± 0.001 | 1.037 ± 0.001 | 1.022 |
| it boils at one atmosphere, K | 383.9 ± 0.7 | 382.7 ± 0.3 | 373.1 |
| its heat of boiling at 300 K, kJ/mol | 49.15 ± 0.04 | 49.14 ± 0.05 | 43.91 |
| the same where it boils at one atmosphere | 43.71 ± 0.06 | 43.78 ± 0.04 | 40.65 |
| its steam at 300 K, kPa | 1.67 ± 0.04 | 1.74 ± 0.02 | 3.54 |
| its heat at 300 K, J/kg/K | 5,567 ± 51 | 5,547 ± 66 | 4,181 |
| its expansion at 300 K, 1e-4 a K | 2.6 ± 0.3 | 2.6 ± 0.4 | 2.7 |
| its stiffness at 300 K, GPa | 2.33 ± 0.10 | 2.28 ± 0.17 | 2.22 |
| the critical point, K | 690.7 ± 14.3 | 658.9 ± 3.3 | 647.1 |
| its pressure, MPa | 30.3 ± 3.4 | 24.6 ± 0.8 | 22.1 |
| its density, g/cm³ | 0.279 ± 0.019 | 0.326 ± 0.012 | 0.322 |
| ice melts, K | 284 ± 4 | 284 ± 4 | 273.2 |
| the heat of melting, kJ/mol | 7.14 ± 0.21 | 7.15 ± 0.19 | 6.01 |
| ice where it melts, g/cm³ | 0.919 ± 0.002 | 0.919 ± 0.002 | 0.917 |
| ice's heat, J/kg/K | 3,067 ± 14 | 3,067 ± 18 | 1,476 |
| ice's expansion, 1e-4 a K | 2.39 ± 0.02 | 2.39 ± 0.02 | 0.99 |

`node hold5h.mjs table` prints it from `s5s_runs/press/sheet5v.json` and `held/sheet5v.json`. The held function has
80 numbers, the ridge 0.005 and the smoothness 0.1. Of its 78 readings 3 stand over 3 errors from it, and a reading
left out is missed by 1.92 of its errors, where main's is missed by 2.13. 20 of 20 draws stand. The boiling at one
atmosphere moves by 1.2 K, 1.7 of main's errors. No other row moves by more than its error.

## Task 5: the vapour's conduction

Four columns of `press5v.mjs`'s W3 are walking: 240 molecules, mixed for 15, 16, 17 and 18 ps, read for 2,500 ps
each. Main's one column read 0.0313 ± 0.0098 W/m/K over 400 ps, 31%. Bar: under 10%. Foretold: 6%.

## The gate

`node gate5h.mjs`, with `CARGO_TARGET_DIR` or `--builder FILE` naming the built `sheet5h`. Nine of eleven tests are
green. H7 and H9 are red: their walks are not ended.

| test | bar | reading | |
|---|---|---|---|
| H1 real water's two densities | push and Gibbs energy within 1e-9; one atmosphere within 0.1% | 5.0e-14; 0.101324 MPa at 373.124 K | met |
| H2 the law on real water, 590 to 635 K | within 3 K of 647.096 K | 646.52 K | met |
| H3 a declared law | 1e-9; the gate's own line 1e-9; the stated error 0.7 to 1.4 of 400 draws' scatter | 9.3e-16; 7.6e-15; 1.12 and 1.13 | met |
| H4 a declared slab | 1e-7; 3 errors under scatter | 8.9e-16; under 1 error | met |
| H4 a slab that wanders 2 Å a block | its skin within 0.1 Å, its densities within 1e-3 g/cm³ | 0.045 Å; 7.5e-5 | met |
| H5 the errors of parts that hold 0.8 of their neighbour | the stated error over 0.6 of the true one | 0.73; single parts alone give 0.35 | met |
| H5 a bin's density | 1e-12 | exact | met |
| H6 the walked slabs | the kernel's bins within 2% of the oxygens'; the gauges and the halves within 3 errors | 0.06%; 0.3; 2.0 | met |
| H7 twice the molecules at 625 K | both densities and the push within 3 errors | walking | |
| H8 the hold | Tc within the slabs' error, 3.8 K; pressure and density within 2 errors; slope under 3.9e-2 and curve under 2.4e-1; the hot slabs within 3 errors; a sure point within 0.5 K and 1% | 0.2 K; 0.1 and 0.0; −4.8e-4 and 4.1e-4; 2.7; 0.00 K and 0.00% | met |
| H9 the vapour conducts | its error under 10% | walking | |

H8's slope and curve are the gate's own sum of the function's 80 terms.

**The planted faults**, `node plants5h.mjs`: 21 of 22 caught. Sixteen are edits of `read5h.mjs`, three of
`hold5h.mjs` and three of the builder, each built as the example `sheet5h_plant`. A fault counts as caught by a
test that is green with no fault. The one left is the vapour's, and H9 reads it when the columns stand.

## What the build changed after a run

- **The hold.** The bar on H8 was written for a hold by readings alone. That hold missed it on the first slabs, by
  8.7 K against 4.9 K. The builder is forked since, and the bar stands as written.
- **The slabs' reader.** Parts of 10 ps, each met alone, gave a liquid of 1.72 ± 1.21 g/cm³ at 625 K on the first
  130 ps. Parts are 50 ps since, each block is centred, and a part that is no slab is counted and enters no mean.
  None of the 40 parts of the long walks is such a part.
- **The first 200 ps of a read are left out.** At 635 K the steam rose from 0.09 to 0.15 g/cm³ over the first
  150 ps of the first walk. The rule is one for the four slabs.
- **The centre.** A block was first centred on the middle of all its molecules. H4's wandering slab read its skin
  7.01 Å wide for a declared 4.5 Å, for the steam's mass holds that middle back. It is centred on the slab's own
  bins since.
- **The errors.** A mean's error is the scatter of its parts, or of their means by threes or sixes where that is
  more.
- **A curve with no test.** The planted fault that leaves the curve's row out of the builder was caught by nothing.
  H8 gained the sure point, and it is caught.
- **The vapour's columns** were first set to 1,000 ps each. Main's 31% over 400 ps gives 9.9% over 4,000 ps, at
  the bar. They are read for 2,500 ps each, set before any column began.

## Not done, and why

- H7, H9 and the second walks: walking.
- The counted column of the table: `HOT.md` asks for the classical sheet.
- No brief stands in `engine/kernel/briefs/`: `notes/HOT.md` is this line's brief, and no kernel text is written.
- `rustfmt` is not on this machine, and the forked builder's added lines are formatted by hand.
- The cost: no budget is named for these hosts. A slab's step of 600 molecules takes 32 to 37 ms of a processor.

## Not claimed

A match with real water. A critical point surer than its error. The nuclei are classical in every walk.
