# Brief 13: the seventh column, and the law's numbers fitted in the kernel

Build mode. It is the fifth step up from the hadron. `LAW.md` lays a law of molecules with six columns, and its walls
and contacts are numbers the Rust engine fitted. `PAIR.md` has the kernel solve pairs of waters. This brief adds the
seventh column, an electron crossing from one molecule to the other, and has the kernel fit every number of the law on
the pairs it solved. After it no constant of the molecule's law is typed. This file is edited in place as the build
learns. `S5X_RESULTS.md` holds the readings.

## 1. What it does

- **It fits the law.** `x_fit` takes the map, 64 pairs of waters and 48 readings of the exclusion step, and forms the
  walls, the exponent, the table of the crossing, the contacts and the blend's rate, by the engine's own rules. It
  writes them as record 2 of the law's bank.
- **It serves the crossing.** A term on a pair of molecules in the pass: a spline on four coordinates of an H-O
  contact, blended over the pair's four contacts, with its force on all six sites.
- **What it hands up.** The whole law of the molecule's tier. Without the seventh column two waters hold no hydrogen
  bond (`LAW.md`, §2). With it the bench of `BENCH.md` reads water's constants from this law and from nothing typed.
- **The demo.** `node cross5x.mjs`: the fit, its numbers and its time; the bond of two waters under six columns and
  under seven; the drift and the step.
- **Exports.** `x_fit`, `x_law`; the readings `x_const`, `x_site`, `x_knots`, `x_hash`, `x_pair`, `x_source`,
  `x_refusals`, `x_why`; the bench's, the law's and S3c's exports as they stand.

Not in this capability: a flexible molecule, a crossing between three molecules, and the bench's own runs under the
law, which are measurements and come after.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| the crossing is most of the bond | six columns alone leave 12.37 thousandths of a hartree on the 65 pairs, all seven 2.10 | `LAW.md`, §2 |
| four coordinates serve it | 60 sites; the table is 2.49 times nearer than a fitted family on the pair held out | `CT3_RESULTS.md`, S1 |
| the walls' rule | least squares on 71 rates a class: 948.05 and 2.40, 22.586 and 2.20, 1.525 and 1.75 | `field9_harvest.rs`, `fit_wall3`; `FIELD9_RESULTS.md` |
| the contacts' rule | held under the walk that keeps the law bounded: 17.6437 and 2.36, 0.7451 and 2.34 | `ct3_harvest.rs`, `run_gate`, C1 |
| the whole fit on trial, in closed forms, from the engine's record | every number above, `c0` 1.40, 60 sites, the crossing at the 64 pairs within 5.5e-15 hartree, the rate 55.16353128; 2.6 s in one thread of JavaScript | `s5x_runs/trial/fit.txt` |
| the crossing is short | between −5.1e-8 and 1.8e-6 hartree at 10 bohr, over every angle; the farthest pair solved stands at 6.17 bohr | the same |
| the shortest contact alone jumps where two tie | 96.6% of a box's drift is those jumps | `seam.rs`, `CtServe`; `liquid2/DRIFT_NOTE.md` |
| the blend that replaces it, and its rate | 55.1635 a bohr, from the map's own resolution | `ct3/smooth/beta.json` |
| the pass's place for a term on a pair of molecules | after the site pairs, before the pair's energy is booked | `src_s5/99_water5.wat`, `$m_forces` |

**The arithmetic that sizes it.** One contact reads 60 sites, two at a time: 30 roots and about 700 other operations,
600 cycles. At a rate of 55 a bohr a contact 0.67 bohr longer than the shortest weighs under `2^-53` of it, so a pair
reads one contact or two. In water 18 pairs a molecule stand inside the cut of choice 2. That is 4 to 5 µs a molecule
a step at 2.5 GHz. The fit's deepest readings are 6.5 million readings of the spline at 60 sites.

**As read.** In a slab of 600 molecules near 300 K 72% of the pairs with a contact inside the cut read one contact and
23% two, 1.33 in the mean. The crossing costs 3.5 µs a molecule a step. The fit reads 18% of the 6.5 million places
(B3, step 4).

## 3. Choices made here

1. **The blend, not the shortest contact.** The force is then the slope of the energy everywhere. The shortest contact
   alone leaves a jump at each tie, and the bench reads heat from a ledger that has to close. The research lead can
   turn it: `x_law`'s mask has a bit for it, and one test reads both.
2. **The crossing's own cut is 10 bohr, its band 2.** Past 8 bohr the table is its tail and no solved pair. The six
   columns keep 14. A contact whose `β·(r_k − r_min)` is over 37 is not read, and its weight is 0.
3. **The kernel fits by the engine's rules, on the kernel's own pairs.** The fit was first built on the engine's
   record, where every number of it has one to meet. `PAIR.md`'s module solves the same 65 pairs and 48 readings
   (`map4p.json`), and the same call runs on them. `S5X_RESULTS.md` holds what moved.
4. **The amplitude a walk admits is a quotient.** The class's potential is linear in it. The engine finds it by
   bisection to 1e-6 of itself; the kernel forms it.
5. **The fit writes a record of the law's bank**, and `l_law` lays it with its text unchanged.
6. **The declared numbers that stay** are choices and not water's: the grids of rates, the weights' floor 5e-3
   hartree, the cuts with their bands, and the 9.278758e-4 hartree the walk allows, `kT` at 293 K.
7. **The step under law 2 is a quarter of law 1's**, 0.625 fs, and `x_fit` writes it. The blend turns the force from
   one contact to the next over `1/β`, 0.0096 Å. A hydrogen at 300 K moves 0.029 Å along an axis in 2.5 fs, and
   0.0072 Å in 0.625 fs. Part 6 halves the step while FX3 is over its bar: the drift is 17.7 of law 0's at 2.5 fs, 1.4
   of it at 1.25 fs and 0.3 of it at 0.625 fs. A picosecond then takes four times the steps. The other choice is 2.5
   fs with a bath on, for a reading that takes no heat from the ledger. The step is one word of record 2.

## 4. Build, precisely

**B1. Module.** `kernel_s5x.wasm`, by `build_s5x.sh [out.wasm] [dir]`: the law module's fragments as `build_s5l.sh`
stages them, with `src_s5x/00_memory.wat` in the place of the law's, the fork `src_s5x/99_water5.wat`, the term
`src_s5x/9x_cross5.wat`, the fit `src_s5x/9w_fit5.wat` and the map `src_s5x/9y_map5x.wat`. Memory `1354 1354`. The
build validates as the law's does.

| base | size (bytes) | name | holds |
|---|---|---|---|
| 0x5400000 | 64 | `$XW5` | `refusals` i32 @0, `why` i32 @4, `fitted` i32 @8, `argmin` i32 @12, the term's last sum of sizes f64 @16 |
| 0x5400100 | 768 | `$XSCR5` | the term's work: 64 bytes a contact, its vector 3 f64 @0 and its length @24 in Å, its weight @32, its energy @40; from @256 the six numbers `x_pair` reads by, and its two molecules' frames @320 and @512 |
| 0x5400400 | 3,072 | `$XTAB5` | the table the term reads: `n` i32 @0, `c0` f64 @8, `beta` @16, the box `lo` 4 f64 @32, `rng` 4 f64 @64, the tail `w_n` @96 and 4 f64 @104, then five columns of 64 f64 from @512: the sites' four scaled coordinates and `w`, zeros past `n` |
| 0x5401000 | 1,024 | `$XCON5` | what `x_const` reads, 48 f64, then the five steps' digests, i64 from @512 |
| 0x5402000 | 18,144 | `$XMAP5` | the map (B2) |
| 0x5410000 | 589,824 | `$XWORK5` | the fit's work; in a pass with a row of kind 6 a frame a molecule, 192 bytes each |

Two of the law's regions hold more here. `$SCR5`, the pass's work, takes 3,744 bytes of its page for the law's 144.
The bank `$LBANK5` takes 992 for 672, with record 2.

**B2. The map** (`9y_map5x.wat`, one data segment at `$XMAP5`, written by `map5x.rs`): 64 bytes of head, `pairs` i32
65, `fitted` i32 64, `walls` i32 48, `source` i32, 0 for the engine's record and 1 for the kernel's own pairs, the
charge `q` f64; then a row of 160 bytes a reading, 18 coordinates in bohr, the donor's O, H, H and the acceptor's, and
two numbers in hartree. For a pair they are `E − E_A − E_B` and `E − E_no`, and the pair held out stands last. For a
wall's reading they are `E_HL − E_A − E_B − E_es` and 0. The engine's record is `compare0/served.json` in its order,
and the 48 of `field7/orient_R{2.7,2.9,3.1,3.4}_t*.json`, `field8/orient_close_R2.5_t*.json` and
`field8/orient_twist_R{2.7,3.0,3.4}_t*.json`, in the order of the engine's own list.

**B3. `x_fit(fnv i64) → i32`.** Refused with code 1 on a live scene, 2 when the segment's FNV-1a 64 is not `fnv`, 3
when a system has no pivot. Code 3 stands too for no triple of the walls, an axis of the box without a width, a walk
of more than 128 separations and no pair that sets `β`. A refused fit leaves the table, the constants and the bank as
they were. The fits run in bohr and hartree, in this order, each sum in the map's order. A distance is
`sqrt((dx·dx + dy·dy) + dz·dz)`; an exponential is S4's.

1. *The walls.* `fit_wall3`. For each class the sums `Σ e^(−b·d)` at the 71 rates `f64(10 + i)·0.05`, the weights
   `1/(y·y)`, the six blocks of the normal matrix as tables, then all 357,911 triples. No amplitude is under 0: the
   most negative is dropped and the rest solved again. The least residual wins, the first on a tie. The least
   distance of each class over the 48 is kept for step 4.
2. *The exponent.* One amplitude a rate, 176 rates `f64(25 + i)·0.02`, on `−Σ e^(−c·r)·((1 − cos θ)/2)` over the four
   contacts, the weights `1/max(|ΔE|, 5e-3)²`. The rate with the least residual is `c0`.
3. *The table.* Each fitted pair's shortest contact gives four coordinates (B4). The box is their least and greatest
   on each axis, and every distance of the spline is taken in it. A pair nearer than 1e-9 to an earlier site joins it;
   the site's value is the mean, and the largest spread of a site is kept. With `S = −E_x·e^(c0·r)` at the sites,
   `S(y) = Σ w_i·ρ_i³ + w_60 + Σ w_(61+j)·y_j`: a system of 65, by elimination with the largest pivot.
4. *The contacts.* `run_gate`'s C1. The remainder of a pair is `ΔE` less the field, the walls and the table; the field
   is `Σ q_a·q_b·(1/r − 1/r')`, `r'` with the acceptor 40 bohr on along x. Two amplitudes, 176 rates a class, the
   weights of step 2. An amplitude's cap is the least of `(u(r) − u(r0) + kT)/(e^(−c·r) − e^(−c·r0))` over the walk
   from the class's least distance `r0` down to 0.5 bohr by 0.05, and of `u(0.5)/e^(−c·0.5)`; `u` is the class's wall
   and charges and, for H-O, the table's deepest reading at that separation, `deepest_served` at 41 points an axis.
   Along a line of its third axis the spline's third derivative is `6·Σ|w|` at the most, so every fifth or twentieth
   place of a line bounds the places between. They are read where the bound is over the best so far: 1,156,404 of the
   6,478,574, and the answer is the whole grid's by bits. For each pair of rates the least of the square over the box
   of the two caps: inside, else the best of its edges.
5. *The blend's rate.* `derive_beta`: with `f` the largest spread over the size of the pair's site value, the largest
   `ln(1/f − 1)/(r2 − r1)` over the pairs with `f` under 0.5 and `r2 − r1` over 1e-10 bohr.

Then record 2 is formed, law 1's words with these numbers, the map's charge, `dt` a quarter of law 1's (choice 7) and
`cols` 253, and the bank's `count` is 3. `x_const(k)` reads the constants, `x_site(i, j)` the sites and the weights.

**B4. The four coordinates** of a contact (H, the acceptor's O, the donor's O, the acceptor's two H), and their slopes
on the five sites, are `seam.rs`'s `ct_coords` line for line: the distance; the cosine at the hydrogen; the contact's
direction along the acceptor's bisector; and `2(u·n)² + (u·b)² − 1`. The four contacts of a pair stand in
`ct_pair_contacts`' order, the pass's `i` as unit A.

**B5. The fork.** `src_s5x/99_water5.wat` is `src_s5l/99_water5.wat` with three edits.

1. In `$m_forces`, after the pair's site loop and before its energy is booked, one call where a row of kind 6 stands,
   both molecules have three sites and the oxygens stand inside B6's reach by the pair test's own square:
   `$x_term(ra, rb, shx, shy, out) → f64` returns the pair's energy, adds the forces into `$SCR5` unless the pair is
   Out, and leaves the sum of their sizes for the pass's `asum`. Before the pairs `$x_frames(n)` forms each molecule's
   frame once: its two arms, its bisector and its normal.
2. In `$m_tables_bad`: a row of kind 6 stands at row 7 alone and under law 2 alone. The size of its unit of energy is
   1e300 or under, its three rates are over 0, its switch starts at 0 or over, and its cut is over that start and at
   the COULOMB row's or under. A NaN fails each rule. Law 0 and law 1 take neither path.
3. A pair's nine site pairs run in two lanes as five records, O-O in both lanes and the eight others two by two, their
   exponentials too. A mask stands where a lane is past the cut or in the switch's band. A row's pairs are found by
   blocks of sixteen molecules, and a block is passed over by its bounds in z. The law's scalar lines stand for every
   pass outside these conditions. The sums take the scalar order. No bit moves: the law's pins hold on this module.
   Lanes for the hydrogens alone, inside the switch's start alone, read 0.995 of the law module's step, over FX5's
   bar; the masks and the blocks bring it to 0.50.

**B6. `$x_term`.** A pair whose O-O distance is 1.1 Å or more over the row's cut holds no contact inside it, and the
pass makes no call for it. Then the four distances and the shortest; past the row's cut the term is 0. The weights
`e^(−β(r_k − r_min))` over their sum, a weight past choice 2 set to 0. For each contact left and inside the cut: the
coordinates, the spline over the sites two at a time, `E_k = −S·e^(−c0·r)`, its slope, and the switch of `LAW.md`'s
B6. The pair's energy is `Σ w_k·E_k`; its slope is `Σ w_k·∇E_k − β·Σ w_k·(E_k − E)·∇r_k`. With the mask's argmin bit
the shortest contact alone is read, with weight 1, the first on a tie.

**B7. `x_law(k, off, fnv) → i32`.** `l_law(k, off & 127, fnv)`, and once it is taken TERM5's row 7: zero for `k` under
2 or with bit 7 in `off`; else `kind` 6, `(ta, tb)` (7, 7), which no site pair takes, `p0` the unit of energy, `p1`
one over the unit of length, `p2` `c0`, `p3` `β`, `p4` and `p5` the switch's start and the cut in Å. Bit 8 of `off` is
the argmin, and `loff` holds all nine bits. `x_pair(k)` is one pair's energy of the crossing at the map's row `k`, in
hartree. `x_hash` is one FNV-1a 64 over `$XTAB5` and record 2. `x_law` refuses a mask past its nine bits with code 4,
and `x_pair` returns 0 with code 5 for a row that is no pair's or before a fit. What `l_law` refuses inside `x_law`
counts in the law's own words.

**B8. The referee.** `holon-kernel-ref/src/water5/fit5.rs` is the fit, from the map's bytes to `$XTAB5`, `$XCON5` and
record 2; `src/water5/cross.rs` is the term, the law's row and the Mirror's part; `src/water5x.rs` the scripts and the
runs. `examples/map5x.rs` writes `9y_map5x.wat`, with `--pairs map4p.json` from the kernel's pairs, which is the map
that stands, and without it from the engine's record; `examples/pin5x.rs` writes `pins5x.json`.

**B9. The scripts**, a record after every call, 894 in all. Each opens with `m_boot`, `k_reset` and, but for `refuse`,
the fit. `pins5x.json` carries every call with its arguments, so the gate repeats the scripts from the pins
(`PINS5X_SHAPE.md`). The bond is the pair `linear_R2.9`, row 5 of the 65.

| script | records | its declared numbers |
|---|---|---|
| `fit` | 135 | `x_pair` at the 65 pairs by the blend, then by the shortest contact (mask 256); the fit again; a digest a step of each fit |
| `nodes` | 271 | the 65 pairs and their forces under four masks: 0 and 256, all seven columns by each rule; 125 and 381, the crossing alone by each rule |
| `turn` | 207 | the bond's acceptor on an arc of 2.9 Å about the donor's oxygen, its orientation held. `t` is the tangent of half the angle from the donor's first arm: 0.4492 + 0.001·i for `i` from −40 to 40 and for ±50 to ±120 by 10, 97 places from 36.4° to 59.3°, by each rule; then a pair whose two contacts are equal by their bits, by each rule |
| `sweep` | 195 | the bond drawn along z by 1/16 Å, O-O from 2.2125 to 8.025 Å: 94 places under law 2 and, by mask 128, without the crossing |
| `box` | 31 | `k_column(1, 29.5, 10.22, 30.0)`, 120 waters, 300 K with a bath of 0.05 ps, the drift held, 160 steps; then the bath off, a window at (14.75, 14.75, 5.11) of 6 Å a side of its centre, 20 calls of 4 frames, a frame 8 steps |
| `back` | 17 | law 2 and the bond, law 1 and the bond, then law 0 and the law's own column of `law0`, whose records are those of `pins5l.json` |
| `refuse` | 38 | codes 1 to 5; the law's codes 1, 2, 3, 4 and 9 through `x_law` and `l_dimer`; code 10 for fourteen rows of kind 6 that break a rule, and for a row that `l_law(1)` leaves standing |

## 5. Done when

| test | green iff |
|---|---|
| T0 the referee | on the engine's map every number of the fit is the record's: the walls, `c0`, the 60 sites and `β` within the print of the map's coordinates, the H-O contact within the engine's bisection, 1e-6, and the H-H one, which answers it, within 3.5e-6; on the kernel's own pairs every rate is the record's and every other number of the fit stands within 7e-6 of it; `pins5x.json` is what the referee computes |
| T1 bits | the module equals the pins at every record of every script |
| T2 nothing moved | the law's own gate reads every test green on this module but its regime; the fork differs from the law's text in B5's three edits |
| T3 the reprint | the crossing alone at the 65 pairs, by the shortest contact as the record reads it, is `served.json`'s `ct_table`, and all seven columns its total, within the print and the field's cut on the engine's map, and within 1e-9 hartree on the kernel's |
| T4 the force | at `nodes`, `turn` and `sweep` the eighteen forces are the slope of the kernel's own energy by central differences, within the third derivative's part; they sum to 0 within the rounding |
| T5 the tie | through `turn` the blend's energy has no step over the slope's own, and the argmin's has |
| T6 the sites | at each of the 60 sites the spline is the site's value within 1e-12 hartree; the gate solves the system itself |
| T7 the bond | two waters under law 2 have a least energy between 2.6 and 3.1 Å under −4 thousandths of a hartree, and under law 1 none |
| T8 refusals and regime | as B3 says; no imports; the flags; memory; regions disjoint |
| T9 cost | the step under law 2 over law 1, and `x_fit`, under the bars of part 6 |

**Planted faults** (`plants5x.mjs`), 41, one edit each: a wall's weight `1/E`; the last rate not tried; a class with
an amplitude under 0 kept; the exponent's angle left out; the mean of a site as its first; the tail left out of the
system; a pivot not sought; the field left in the contacts' remainder; the far copy left out of the field; the cap not
applied; the walk's `kT` left out; the deepest reading at the coarse pass; `β` from the least; law 2's step left at
law 1's; a coordinate's slope on the acceptor's oxygen without its part through the bisector; `q` without its 2; the
donor's and the acceptor's oxygen exchanged; the third contact's hydrogens exchanged with the first's; a site's cube
as its square; the scale of one axis; `c0` left out of the slope; the switch's slope left out; the blend without its
second part; its sign; a weight not divided by the sum; the skip at 1 in place of 37; the last pair of sites dropped;
the force on one site left out; an Out pair that writes forces; the energy not booked; kind 6 left standing under law
1; the shift not taken; a refusal not counted; one lane of kind 5 with the other's exponential; a lane past the cut
kept; a pair's sum in another order; a block in reach passed over; the molecules of a block under `i` taken again; the
places past the last molecule taken; one byte of the map; one page more.

## 6. First measurements

| number | before any run | its bar | if it is missed | as read |
|---|---|---|---|---|
| FX1 the step under law 2 over law 1, 1,200 molecules | 1.3 to 1.8 | 2 | the pair of molecules whose crossing is under 1e-6 hartree is skipped by its O-O distance | 1.40; 13.5 ms and 9.4 |
| FX2 `x_fit` | 0.5 to 0.9 s | 1.5 s | the deepest readings are formed on fewer points, and the contacts are read again | 0.085 s |
| FX3 the drift under law 2 | law 1's within a factor of 2 | law 0's | the step is halved for this law | missed at 2.5 fs, 17.7 of law 0's, and at 1.25 fs, 1.4 of it; held at 0.625 fs, 0.3 of it (choice 7) |
| FX4 the bond's depth and length | −5 thousandths of a hartree at 2.8 Å | none | a finding | −5.95 thousandths at 2.862 Å |
| FX5 the step under law 1 on this module over the law module's | 0.7 to 0.85; the law module's is 19.4 ms at 1,200 molecules | 0.9 | B5's third edit is taken out | 0.50; 9.4 ms and 18.6 |

FX3 is the slope of `m_energy − m_work` a molecule over 10 ps free, 600 molecules, after 5 ps in a bath at 300 K. A
slope inside its error counts as its error, and law 0's does: 1.0e-3 kJ/mol a molecule a ps.

**What is not claimed.** The law is the declared basis's, and stands off real water by what that basis leaves. It
binds the pair held out 94% too deep (`CT3_RESULTS.md`, S2); with the field's cut the kernel reads 91%. Three bodies
are not in it. A liquid's constants are the bench's to read, and none is read here.

## 7. Tasks

1. The referee: the fits, the term, the pins and T0. 2. The kernel's text by hand, the module, `PINS5X_SHAPE.md`. 3.
`gate5x.mjs`, `plants5x.mjs`, `cross5x.mjs`. 4. The fit on the kernel's own pairs (`PAIR.md`, P6), and what moves. 5.
`S5X_RESULTS.md`, the register's statement, the CI block, the Study statements. These five stand. 6. The bench under
the law: heat capacities, diffusivities, the front. They are the liquid's numbers, and the walk's rows above take
them.
