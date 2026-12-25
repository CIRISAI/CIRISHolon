# Brief 8: the bench, and the model's own row

Build mode (the research lead's word of 2026-12-23: "We can stop pre-registering stakes etc... since we know it
works, we are in build mode"). This file is the capability's basis, its exact build and its tests. It is edited in
place as the build learns. Nothing of it is built when it is first written. It is item 6 of `BUILD_MODE.md` §10:
"The model's own heat and ice constants, each a first measurement." The research lead's word of 2026-12-24 puts it
first of the three items left: "it requires item 6 done so everything comes from the walk".

## 1. What it does

The kernel's molecules are laid as a column and measured. The bench lays an ice column, holds layers of it at set
temperatures, counts the heat each layer takes, keeps the column in place, and reads the temperature by height. A
program on the host turns those readings into the six numbers the coarse clock runs on, the row `α_s`, `α_l`, `ℓ`,
`c_s`, `c_l`, `T_m`, for the kernel's own water. The row enters the clock through `c_law`, with no change to the
clock.

- **The demo.** `row5k.mjs read` prints the model's row beside WATER's, each number with its reading, its error
  and its bar, and runs the clock's front on the model's row against Neumann's solution for that row.
- **Exports.** `k_reset`, `k_column`, `k_zone`, `k_bins`, `k_hold`, `k_steps`; the readings `k_heat`, `k_held`,
  `k_zone_n`, `k_zone_t`, `k_count`, `k_refusals`, `k_why`, `k_digest`; the bins are read from memory at `$KBIN5`.
- **Any law the tables hold.** The bench reads sites, masses, constraints and degrees of freedom through the S5
  tables (MOLTYPE5, SPECIES5, TERM5) and steps by `$m_step`. A second substance is rows of those tables and a
  lattice table. No call of the bench changes for it.
- **Every reading is calls from the boot.** A part of the measuring program is one process and one fixed list of
  the kernel's calls. The host writes nothing into the kernel's memory, and a part run again gives the same bits.

Not in this capability: a second substance's law (a term for a computed pair curve is its own brief); the page's
cube and the clock's demo on the model's row (the research lead's choice); the model's steam, its pressure against
volume, its viscosity and its surface tension (the sheet's and the flow's constants); a lower bound of the melting
point by growth (§3 item 7).

## 2. Basis and justification

Scratch runs sized this brief. Their programs and logs are `s5k_runs/scratch/` (the host writes the kernel's
header and arrays there; the build does that work in the kernel). Each number below is one scratch reading on
`kernel_s5f.wasm`, an estimate before any run of the build.

| what the build stands on | number | where |
|---|---|---|
| The kernel's water law runs any start the arrays hold: a column of 1,200 molecules, side 22.025 Å, steps by `$m_step` | 8.9 and 10.4 ms a step | `s8_column.mjs` |
| The step keeps energy, so heat counted at two layers is the heat that crossed between them | −0.00022 kJ/mol a molecule a ps at 2.5 fs and 300 K; at 1,200 molecules 0.26 kJ/mol/ps against a conducted 24 | `s7_drift.mjs` |
| The slope of the energy against temperature is the heat capacity | liquid film of 144: 0.0887 and 0.0877 kJ/mol/K from 250 to 300 K and 200 to 250 K, 0.0799 from 150 to 200 K; ice column: 0.0509 from 60 to 100 K, where six quadratic freedoms a rigid molecule give `6·K_B` = 0.0499 | `s3_cold.mjs`, `s8_column.mjs` |
| The model has an ice that holds: ordinary ice, hydrogens by the ice rules | at 160 K the share of molecules with four neighbours stays 0.91 over 60 ps (0.97 inside, 0.70 at the two ends); at 200 K it falls 0.74, 0.61, 0.51 over 20, 40, 60 ps at every height; at 240 K it is 0.43 after 20 ps | `s9_heat.mjs` |
| The model's ice is soft near its melting: a tenth of its molecules lie more than 1 Å from where they were | an oxygen of the inner three cells of a column of 5 sits 0.34, 0.42 and 0.49 Å from its mean place at 100, 140 and 172 K; 0.5 to 1.4%, 4 to 7% and 9 to 13% of them lie past 1.0 Å after 2 to 14 ps. At 188 K the share past 1.0 Å grows from 15% at 2 ps to 40% at 14 ps and the inner cells' share with four neighbours is 0.85 after 24 ps: that column melts inside | `s10_stay.mjs`, on `kernel_s5k.wasm` by its exports, side 22.15 Å and rise 7.818 Å; read after this brief was first written and before any run of §6 |
| A column of ice laid by `k_column` takes 20 to 40 ps to come to rest, and its lowest energy lies at a narrower side than the ideal ratios give | a column of 5 at side 21.7 Å: −42.944 kJ/mol a molecule 10 ps after it is laid at 60 K and −42.958 from 20 ps on; at 40 K −43.955, −43.989 and −44.002 at 10, 20 and 30 ps. Settled at 60 K, 60 ps a side: −42.92, −42.99, −42.97, −42.91 and −42.84 at sides 21.3, 21.6, 21.9, 22.2 and 22.5 Å, the cells inside 8.13, 8.02, 7.92, 7.83 and 7.73 Å apart; at 21.0 Å the ice is damaged (0.93 with four neighbours). After 40 ps at 100 K the energy at 40 K is flat to 0.002 over 30 ps. The settled energy differs by up to 0.05 kJ/mol with the column's history | `s11_creep.mjs`, `s12_anneal.mjs`, on `kernel_s5k.wasm` by its exports; read after R1's first run |
| The bulk's own lowest energy is at the column's side, and its `b` is 1.83 to 1.85 of `a` there, not `√3` | columns of 5 and of 10 cells laid at their own spacing and held at 10 K, 16 ps: `(E_10 − E_5)/600` is −46.423, −46.469, −46.462, −46.399, −46.290 and −46.159 kJ/mol a molecule at sides 21.3 to 22.8 Å by 0.3; the parabolas through three neighbours have their lowest points at 21.71, 21.72 and 21.65 Å, curve 0.26 to 0.31 kJ/mol/Å² a molecule. At 21.657 Å the bulk lies 0.001 kJ/mol over its lowest. The two ends together hold 548 to 613 kJ/mol. The spacing along `b` at 10 K is 7.97 Å at side 21.6 Å and 7.76 Å at 22.2 Å: `b/a` 1.85 and 1.75 | `s12_anneal.mjs` at `10:16`, files `cold5_*` and `cold10_*`; read after R1's second run and before R2 |
| A settled column's energy differs from laying to laying by more than its blocks say | R1's seven settled columns lie 2 to 21 kJ/mol off the parabola through five of them, and the column at `side*` 12 kJ/mol over it, against block errors of 0.2 to 0.6 kJ/mol; `(E_10 − E_5)/600` at 60 K from one settled laying a side is −43.899, −43.867, −43.901 and −43.914 at sides 21.3 to 22.2 Å, a spread of 0.02 kJ/mol a molecule where the cold columns give a smooth curve. The ends settle by their own path in each laying | R1's second run; `s12_anneal.mjs` at `100:40 60:10 60:20`, files `bulk10_*` |
| Ice gives up little heat on melting in this model | liquid at 240 K −29.71 kJ/mol, ice at 160 K −37.88; carried to one temperature by the slopes above, 1.2 kJ/mol | `s9_heat.mjs` |
| The liquid slows as it cools, so ice grows too slowly to see: a molecule's travel in the plane | `D` 1.185, 0.495, 0.100, 0.0039 Å²/ps at 300, 250, 200, 150 K | `s3_cold.mjs` |
| A wave of temperature laid on the film sets the film moving, so the wave's decay is not the conduction | the wave's kinetic part: 56 K, 0.6 K at 2.8 ps, −36 K at 5.6 ps | `s2_transient.mjs` |
| A free surface along the gradient thins the film at its hot end | 68 molecules a column at 330 K against 91 at 270 K | `s6_steady.mjs` |
| Two layers held at two temperatures, the heat each takes counted, and the gradient between them give the conduction | the method is published | Tenenbaum, Ciccotti and Gallico 1982; Ikeshoji and Hafskjold 1994; Müller-Plathe 1997 |
| A crystal's face against its melt moves at the liquid's mobility times `1 − exp(−Δμ/kT)` | the rate law is published | Wilson 1900; Frenkel 1932 |
| Ice's hydrogens: one on every bond, two given and two taken by every molecule; laid by closed rounds turned at chance | the rules and the method are published | Bernal and Fowler 1933; Pauling 1935; Rahman and Stillinger 1972; Buch, Sandler and Sadlej 1998 |
| The fitted model the kernel's water law descends from melts far under real water | 146 K and 1.26 kJ/mol for TIP3P with long-range sums | Vega, Sanz and Abascal 2005; context: the kernel's law is cut at 6 Å by shifted force, and its own numbers are this brief's |

The papers named are on hosts the session cannot reach and are not read; each is credited in `PRIOR_ART.md` at the
ship.

**The arithmetic that sizes it.** A column 5 by 3 cells of ice across holds 120 molecules a cell of height, 1,200
at ten cells and 77 Å. *Conduction.* Heat between layers 50 Å apart and 60 K apart: `I = α·c·ρ·A·ΔT/Δz` = 14 ×
0.088 × 0.0334 × 484 × 1.2 = 24 kJ/mol/ps. A bin of 60 molecules reads its temperature to `T·sqrt(2/(6·60))` = 7.5%
a reading; 40,000 steps read every step, with a kinetic memory of 0.1 ps, leave 0.24%, 0.7 K at 300 K, and a slope
over 12 bins good to 2%. *The fronts.* The heat of melting grows with temperature, `Δe(T) = ℓ + (c_l − c_s)·(T −
T_m)`, 1.2 kJ/mol at 150 K and 2.4 at 180 K, so the drive is the integral `g(T) = (1/K_B)·∫ Δe/T² dT` from `T_m` to
`T`: 0.17 at 172 K, 0.24 at 180 K, 0.31 at 188 K. With `D` 0.021, 0.034 and 0.054 Å²/ps (the scratch's line of `ln
D` against `1/T`), a front's speed `(D/d)·(1 − exp(−g))`, `d` 3 Å, is 1.1, 2.4 and 4.7 Å/ns, and two fronts of 15.7
molecules an ångström melt 33, 75 and 149 molecules a ns. The energy is a weak reading of that: 960 molecules at
180 K wander by `sqrt(K_B·T²·C)` = 135 kJ/mol, the liquid's 69 of it as slowly as its structure, and the melting
takes in 179 kJ/mol a ns. A molecule's travel is a sharp one: over 100 ps a liquid molecule at 180 K travels 4.5 Å
and an ice molecule 0.7 Å at 172 K (`s10_stay.mjs`; this brief first took 0.3 Å), so 1.5% of the liquid stays
within 1 Å and a tenth of the ice does not. The ice's own share that stays is therefore read in every run, on the
middle two cells (R6). The count of molecules that stayed reads the ice to 7 molecules a reading by the fronts'
own roughness and to 7 more by the ice's own leaving, `sqrt(530 × 0.9 × 0.1)`: 10 together, and a line through ten
readings of 1 ns reads its slope to 11 molecules a ns. *Growth.* At 140 K the same law gives 0.03 Å/ns, one molecule a ns, and a
liquid molecule there travels 1 Å in 100 ps: growth is not read here. *The cost.* The measurements of §6 are 4.6
million steps: 1.6 million at 600 molecules, 2.5 million at 960 and 0.5 million at 1,200.

## 3. Choices made here

1. **A column, not the film.** The gradient lies along the column and its two free ends are across it, so no free
   surface runs along the gradient. The film (scenes 1 and 6) keeps its place in the window and is not changed.
2. **Free ends, held in place.** A wall on both ends fixes the volume, and the volume changes by a tenth from ice
   to warm liquid. The column floats between walls set far off, and `k_hold` takes the mean velocity out at every
   step so that it stays where it was laid. The energy that takes is counted.
3. **Ordinary ice with its hydrogens by the ice rules, from a table.** An ordered ice differs from the disordered
   one in energy by a share of 1.2 kJ/mol that would move the melting point by kelvins. The referee makes one table
   for 1,200 molecules with whole numbers and a seeded generator; the kernel carries its bytes and checks their
   hash.
4. **The column's side.** One side serves x and y, so the lattice's `a` along x and `c` along y are `side/5` and
   `side/3`, a ratio of 1.667 against the ideal 1.633. The ice is strained 1% each way. At 10 GPa that is 0.01
   kJ/mol a molecule, 1 K of melting at 1.2 kJ/mol. It is stated with the row.
5. **A zone is the S5 bath on its own molecules.** `lambda = sqrt(max(1.0 + ((DT/tau)·((t0/t) − 1.0)), 0.0))`, the
   bath's own line; `tau = DT` sets the zone's temperature at every step, and `tau = 1e30` makes the zone a
   thermometer that changes nothing.
6. **The step's own temperature.** The kernel's step keeps a site's velocity between two positions. A
   temperature, a zone's heat and the row are read on those velocities at the kernel's `DT`, 2.5 fs.
7. **The melting point is bounded above and estimated.** Melting above it is read in the runs of §6, by the count
   of molecules that stay in place; growth below it is not (§2). The row carries the bound, the estimate by the
   rate law with the measured heats in its drive, and the estimate's error. A lower bound by growth is a
   measurement of its own and is not run here.
8. **The row is the bulk's.** A column's energy is its molecules' and its two ends'. Columns of five and ten
   cells have the same ends, so the difference of their energies over 600 is the energy of a molecule inside.
9. **Structure is read by the host.** A molecule's travel and the count of molecules with four neighbours within
   3.3 Å, by height, are the measuring program's arithmetic on the kernel's positions. The kernel's own readings
   are the energies, the heats, the count and the bins.
10. **The page and the clock's demo stay on WATER.** The model's row is measured, kept and run through the clock
    by the measuring program. Which row the page shows is the research lead's.
11. **Names.** Module `kernel_s5k.wasm` on the flow's fragments, exports `k_`, fragment `src_s5k/9i_bench5.wat`,
    table `src_s5k/9j_table5k.wat`, scene number 7.

## 4. Build, precisely

**B1. Memory.** `kernel_s5k.wasm` is the flow module's seven fragments (`build_s5f.sh`'s: `99_water5.wat`,
`9a_table5.wat`, `9b_table5b.wat`, `9c_walk5.wat`, `9d_clock5.wat`, `9e_phase5.wat`, `9f_flow5.wat`), unchanged,
with `src_s5k/00_memory.wat` (the flow's with one page and three bases added), `9i_bench5.wat` and
`9j_table5k.wat`, assembled by `build_s5k.sh`. Memory `1180 1180`: the flow's 1,179 pages end at 0x49B0000.

| base | size (bytes) | name | holds |
|---|---|---|---|
| 0x49B0000 | 0x1000 | `$KB5` | the bench's words (B2) |
| 0x49B1000 | 64 × 24 | `$KBIN5` | a bin's `n` i64 @0, `dof` i64 @8, `ke` f64 @16 |
| 0x49B2000 | 0x1000 | `$KICE5` | the ice table (B3) |

**B2. The words** at `$KB5`: `krefusals` i32 @0, `kwhy` i32 @4, `khold` i32 @8, `knb` i32 @12, `kcount` i64 @16,
`kheld` f64 @24, `kblo` f64 @32, `kbw` f64 @40, then four zones of 64 bytes from @64: `on` i32 @0, `n` i32 @4
(members at the last step), `dof` i32 @8, `lo` f64 @16, `hi` f64 @24, `t0` f64 @32, `tau` f64 @40, `heat` f64 @48,
`tz` f64 @56 (the zone's temperature before the last reset). `k_reset()` zeroes `$KB5` and `$KBIN5`. `m_boot`,
`k_column` and every S5 init leave them.

**B3. The ice table** (`9j_table5k.wat`, one data segment at `$KICE5`, written by `pin5k.rs`). Ordinary ice's
cell `a × √3·a × √(8/3)·a` holds eight molecules, type `t` = 0 to 7, at twice, six times and sixteen times their
fractions: `X2 = (0, 0, 1, 1, 1, 1, 0, 0)`, `Y6 = (2, 2, 1, 1, 5, 5, 4, 4)`, `Z16 = (1, 7, 9, 15, 1, 7, 9, 15)`.
Bytes 0 to 127: for each type its four bonds in the referee's order, each `(di, dj, dl, t')` as four signed bytes:
the bonded molecule is of type `t'` in the cell `(i + di, j + dj, l + dl)`. Bytes 128 to 1,327: one code for
each of 1,200 molecules, `k1 + 4·k2` with `k1 < k2` the two bonds its hydrogens lie on. Molecule `m = 120·j + 8·(5·l
+ i) + t`, `i` = 0 to 4 along `a`, `l` = 0 to 2 along `c`, `j` = 0 to 9 along `b`. Bytes 1,328 to 4,095 are 0.

The referee makes the codes on the lattice closed in all three directions (5, 10 and 3 cells). (a) The bonds:
for each type the four nearest sites of the ideal lattice, found in whole numbers of `(a/2, b/6, c/16)` with the
squared distance `24·dx² + 8·dy² + dz²` (96 times the square in units of `a²`, each bond 36), ordered by `(dj, dl,
di, t')` ascending. The generator is `water5.rs`'s splitmix64 stream read as its 64 bits, from `seed` =
0x62656E63686B; a choice among `n` is the next value modulo `n`, and a value is drawn for every choice, a choice
among one too. (b) Rounds: for each molecule ascending, while it has a bond no walk has taken: walk such bonds
from it, the next chosen among the standing molecule's (in the bonds' order), until the walk is back at its start
with no such bond left there; every bond is given the walk's direction. (c) 20,000 turns: from a molecule chosen
among the 1,200 follow a hydrogen chosen among the standing molecule's two (in the bonds' order) until the walk
meets itself, and turn the closed part about. (d) The lean `(Dx, Dy, Dz)` is the sum over molecules of their two
hydrogens' bond vectors; up to 200,000 more turns of (c) are each kept only when `24·Dx² + 8·Dy² + Dz²` falls, and
the making stops at 0. The lean left is in the pins: `(0, 0, 0)`, after 2 turns kept. A column of `nz` cells takes
the first `120·nz` codes: a molecule whose hydrogen's bond leaves the column keeps the bond's direction. 30 bonds
cross each level between cells; with no lean along `b`, 15 hydrogens cross it upward and 15 downward, so a column
cut at any two levels has 30 hydrogens on the 60 bonds that leave it and none of its own lean.

**B4. `k_column(nz i32, side f64, rise f64, head f64, fnv i64) → i32`.** Refused (B9) with the first code that
holds, each range written so that a NaN is refused: 1 when `nz` is not 1 to 10 (or the module's `N_MAX` is under
`120·nz`: never in `kernel_s5k.wasm`, whose `N_MAX` is 1,440); 6 when S5's tables or type 0 are refused; 2 unless
`2.0·r_mol <= side <= 1.0e6`, `r_mol` the COULOMB row's cut and twice type 0's reach, 7.9144 Å; 3 unless `0.0 <
rise <= 1.0e6`; 4 unless `10.0 <= head <= 1.0e6`; 5 when the FNV-1a 64 of `$KICE5`'s 4,096 bytes is not `fnv`.
Else, as S5's `start`: the scene's state zeroed;
`scene5 ← 7`; `side5 ← side`; `floor5 ← 0.0 − head`; `ceil5 ← (f64(nz)·rise) + head`; `n5 ← 120·nz`; every
molecule's type 0; then for `m` ascending:

- oxygen `O = (((f64(2·i + X2[t]))·side)/10.0, ((f64(16·l + Z16[t]))·side)/48.0, ((f64(6·j + Y6[t]))·rise)/6.0)`;
- for its two bonds `k1`, `k2`: `d = (((f64(2·di + X2[t'] − X2[t]))·side)/10.0, ((f64(16·dl + Z16[t'] −
  Z16[t]))·side)/48.0, ((f64(6·dj + Y6[t'] − Y6[t]))·rise)/6.0)`, `u = d/sqrt(dot(d, d))` per axis;
- `s = u1 + u2`, `b = s/sqrt(dot(s, s))`; `w = u1 − u2`, `p = w/sqrt(dot(w, w))`;
- hydrogen 1 `= (O + (b·(OH·cosh))) + (p·(OH·sinh))`, hydrogen 2 `= (O + (b·(OH·cosh))) − (p·(OH·sinh))`, per
  axis, `sinh` and `cosh` CONST5's;
- `q` = the three sites, `p = q`, `$m_shake(p, q)`, `r ← p`, `v ← 0.0`.

Then `start`'s remaining lines unchanged: the list of neighbours; `$m_forces`; the bath on at the BATH row's
values; `ekin5`, `kb5`, `elf5`, `l0_5`, `p0`; every molecule's `cell ← −1`, `grp ← −1`; result 1. The bench's words
are left as they were.

**B5. `k_zone(i i32, on i32, lo f64, hi f64, t0 f64, tau f64) → i32`.** Refused when `i` is not 0 to 3 (7), or
`on` is not 0 and, the first that holds, each written so that a NaN is refused: not `hi > lo` (8); not `0.0 < t0
<= 1.0e6` (9); not `tau >= DT` (10). Else the zone's `on ← (on != 0)`, `lo`, `hi`, `t0`, `tau` are stored and its
`heat`, `n`, `dof` and `tz` set to 0; result 0.

**B6. `k_bins(nb i32, lo f64, hi f64) → i32`.** Refused when `nb` is not 0 to 64 (11), or `nb > 0` and not `hi >
lo` (12). Else `knb ← nb`, `kblo ← lo`, `kbw ← (hi − lo)/f64(nb)` (0.0 at `nb = 0`), `$KBIN5` zeroed; result 0.
`k_hold(on i32)`: `khold ← (on != 0)`.

**B7. `k_steps(n i32) → i32`.** Refused under a frame (`framed5 != 0`). Nothing at `n5 = 0`. Else `n` times, in
this order, and result 0:

1. `$m_step(DT)`.
2. Hold, if `khold`: `before = $m_ekin`; `P` = `$m_momentum`'s sum; `M` = the molecules' `mass_total` summed from
   0.0, `m` ascending; `vc = P/M` per axis; every site `v = v − vc`; `ekin5 ← $m_ekin`; `kheld = kheld + (ekin5 −
   before)`.
3. Zones, `i` ascending, each that is on: its members are the molecules `m` ascending with `lo <= z < hi`, `z`
   the height of the molecule's site 0. `ke` = `Σ ((0.5·mass)·dot(v, v))/ACCEL` over the members' sites from 0.0,
   molecule then site ascending; `dof` = the members' `3·nsites − ncons` summed; `n` = the members. With `dof >
   0`: `tz = (2.0·ke)/(K_B·f64(dof))`; `t = f64.max(tz, 1.0)`; `lambda = f64.sqrt(f64.max(1.0 + ((DT/tau)·((t0/t)
   − 1.0)), 0.0))`; every member site's `v = v·lambda`; `heat = heat + (ke·((lambda·lambda) − 1.0))`. With `dof =
   0`: `tz ← 0.0`. A molecule in two zones is reset by each in turn. After the zones, if any is on: `ekin5 ←
   $m_ekin`.
4. Bins, if `knb > 0`: for `m` ascending, `q = (z − kblo)/kbw`; with `q >= 0.0` and `q < f64(knb)`, `b =
   i32.trunc_f64_s(q)`: the bin's `n + 1`, `dof + (3·nsites − ncons)`, `ke + ke_m`, `ke_m` the molecule's own
   sum in the zone's form.
5. `kcount + 1`.

**B8. Readings.** `k_heat(i)`, `k_zone_n(i)`, `k_zone_t(i)` (`tz`), `k_held()`, `k_count()` (i64), `k_refusals()`,
`k_why()`; a zone index out of range reads 0. `k_digest() → i64`: FNV-1a 64 of `$KB5`'s bytes 8 to 319 and
`$KBIN5`'s 1,536: the two words of the refusals are left out, so a refused call moves no digest.

**B9. Refusals.** A refused call adds 1 to `krefusals`, stores its code in `kwhy`, changes nothing else and
returns −1 (`k_column` returns 0 and adds 1 to S5's `init_refusals5` as S5's inits do). Codes: 1 `nz`, 2 `side`,
3 `rise`, 4 `head`, 5 the table's hash, 6 S5's tables, 7 the zone's index, 8 the zone's range, 9 the zone's
temperature, 10 the zone's `tau`, 11 the bins' count, 12 the bins' range, 13 a frame.

**B10. The referee.** `holon-kernel-ref/src/water5/bench.rs`, a child of `water5`: `impl Mirror` with every call
above in the kernel's order of arithmetic, the bench's words as a struct on `Mirror`, and `ice_table()` (B3).
`src/water5k.rs` holds the scripts and the runs; `examples/pin5k.rs` writes `pins5k.json` and `9j_table5k.wat`;
`tests/kernel5k_ref.rs` is K0. `PINS5K_SHAPE.md` names every field of the pins. `pins5k.sha256` lists the pins,
the module, the older modules and every fragment.

**B11. The scripts** (`scripts5k.mjs`, one file for the gate; the referee's own copy in Rust). Each begins
`m_boot`, `k_reset`. A record after every call: `m_state_digest`, `k_digest`, `m_e_pot` and `m_e_kin` by bits, the
four heats, `kheld`. `W` is `m_set_bath(1, 100.0, 0.05)`, `k_hold(1)`, `k_steps(16)`: the column warmed from rest.

- `col2`: `k_column(2, 22.0, 7.62, 30.0, fnv)`; `W`; `k_steps(8)` three times.
- `zone3`: `k_column(3, 22.0, 7.62, 30.0, fnv)`; `W`; `m_set_bath(0, 100.0, 0.5)`; zone 0 `(0.0, 6.0, 140.0, DT)`,
  zone 1 `(16.0, 23.0, 60.0, 0.5)`, zone 2 `(8.0, 14.0, 100.0, 1e30)`; `k_bins(8, 0.0, 23.0)`; `k_steps(1)` eight
  times; `k_steps(8)` four times; the three zones off; `k_steps(1)` twice.
- `two3`: `zone3`'s column and `W`, the bath off, zones 0 and 1 overlapping, `(0.0, 12.0, 200.0, DT)` and `(8.0,
  23.0, 100.0, DT)`; `k_steps(1)` eight times.
- `film6`: `m_init_m(6, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; zones `(−11.0, −7.0, 330.0, DT)` and `(−3.0, 12.0,
  270.0, DT)`; `k_bins(16, −11.0, 5.0)`; `k_steps(1)` four times, `k_steps(4)`: the bench on the window's own scene.
- `col10`: `k_column(10, 22.0, 7.62, 30.0, fnv)`; `W`: every code of the table read.
- `refuse`: `col2`'s column and `W`; zone 0 `(0.0, 6.0, 140.0, DT)`; `k_steps(1)`; then every refusal of B9, each
  leaving the two digests as they were, the other arguments those of `col2`'s column, of a zone `(1, 1, 0.0, 5.0,
  100.0, DT)` and of `k_bins(4, 0.0, 1.0)`: `nz` 0 and 11 (1); the first TERM5 row's kind written 0 by the gate,
  `k_column`, the kind written back (6); `side` 10.0, NaN and 2.0e6 (2); `rise` 0.0 and NaN (3); `head` 5.0 and NaN
  (4); the hash with its lowest bit turned (5); a zone's index 4 and −1 (7); its range `(5.0, 5.0)` and `(5.0,
  NaN)` (8); its `t0` 0.0, NaN and 2.0e6 (9); its `tau` 0.001 and NaN (10); `k_bins(−1, …)` and `k_bins(65, …)`
  (11); `k_bins(4, 3.0, 3.0)` and `k_bins(4, 3.0, NaN)` (12); `k_steps(1)`, which is taken; `m_set_frame(0.0, 0.0,
  0.0, 4.0)`; `k_steps(1)` and `k_steps(4)` (13). 38 calls, 26 refused.

**B12. The measuring program** (`row5k.mjs <unit>`, one process a unit from the boot, each unit writing
`s5k_runs/out/<unit>.json` and a line a reading to `<unit>.txt`; `row5k.mjs read` makes the row from the files).
A unit is one column: R1, R4 and R5 are a unit each, and a part of several columns is a unit a column,
`R2:5:<k>`, `R2:10:<k>`, `R3:5`, `R3:10`, `R6:<T>` and `R8:<T>` (the colon is written `_` in a file's name). A column is laid
at `(side*, rise*)` of R1 with `head` 40 Å and held (`k_hold(1)`), with the S5 bath at the temperature named and
`tau` 0.5 ps, unless a part says otherwise. `E` is `m_e_pot + m_e_kin` read every 8 steps; a mean is over blocks
of 800 steps and its error is the blocks' standard error; every span is a whole number of blocks. A slope against
temperature takes each column's own mean temperature over its read. `melt` is 20 ps at 320 K, run on by 10 ps
while a layer of 16 has a share of four neighbours over 0.45. A layer's share is its mean over the five readings,
2 ps apart, of the last 10 ps: a layer of a column of 5 cells holds 37 molecules, and one reading of a liquid
layer at 0.37 scatters by 0.08. A unit stops with what it read if 30 runs-on do not bring every layer under. A column
of ice is settled before its part's first span: 40 ps at 100 K (§2: a column laid by `k_column` takes 20 to 40 ps
to come to rest). The
16 layers are of equal height between the slab's ends, the 2nd and 98th of a hundred of the oxygens' heights. A
unit's file holds its readings block by block, the FNV-1a 64 of the text of every call it made and the kernel's
two digests at its end: a unit run again is the same three numbers. `row5k.mjs read` does every fit from the
files, so a fit is formed again without a step of the kernel.

- **R1, the lattice.** Columns of 5 cells at `side` = 21.0, 21.3, 21.6, 21.9, 22.2, 22.5, 22.8, `rise` =
  `side·√3/5`: the settle, then at 60 K 10 ps and the mean energy of 20 ps. `side*` is the lowest point of the
  parabola through the three lowest, its error the three energies' errors carried through it (the blocks' errors:
  the spread between layings, §2, is not in it, and the results give the lowest points of the other parabolas
  beside). `rise*` is the mean
  spacing along z of the cells' centres, the two end cells left out, over a further 6 ps at `side*`, after that
  column's own settle, 10 ps and 20 ps. R1 was first run by this brief's first lines, five sides from 21.6 Å with
  4 ps and 6 ps and no settle: its files are kept as `R1_first` (the first program's, `.json` and `.log`), with
  this program's reading by the same lines beside them as `R1_first_again`, the same numbers. `S5K_RESULTS.md`
  says what the first reading read, and §2 why the lines changed.
- **R2, ice's energy and `c_s`.** Columns of 5 and of 10 cells, four layings of each: laying `k` = 0 to 3 is laid
  at `side*·(1 + k·10⁻⁴)`, so that its ends settle by their own path on a lattice that is the same to 0.03% (§2: a
  settled column's energy differs from laying to laying by more than its blocks say). Each goes through the
  settle, then 40, 80, 120 and 140 K in turn: 10 ps, then 20 ps read. A laying's `e_s(T) = (E_10 − E_5)/600`,
  its check of the method the slope from 40 to 80 K and its `c_s` the slope from 120 to 140 K. The part's
  `e_s`, check and `c_s` are the means over the four, each with the error of that mean from the four's spread; the
  blocks' own errors are printed beside. `e_s` above 140 K is each laying's own line, the mean and its error taken
  the same way. This part was first written with one laying and the blocks' errors.
- **R3, the liquid's energy and `c_l`.** Columns of 5 and of 10 cells: `melt`, then 300, 260, 220, 200 and 180 K
  in turn: a wait of 20 ps at 220 K and over, 100 ps at 200 K, 300 ps at 180 K, then 40 ps read. `e_l(T) = (E_10
  − E_5)/600`. A parabola through the five is `e_l`; the row's `c_l` is the least-squares line's slope from 200 to
  300 K, and the parabola's slopes at 180 and 300 K are given beside it. The read at 180 K is settled when the
  means of its first two and of its last two parts of ten, 4 ps a part, lie within the sum of their two errors,
  each the standard error of the pair's four blocks.
- **R4, `α_l`.** A column of 10 cells: `melt`, 20 ps at 300 K, the bath off. The slab's ends `z_b`, `z_t` are the
  2nd and 98th of a hundred of the oxygens' heights. Zone 0 `(z_b − 30, z_b + 8, 330.0, DT)`, zone 1 `(z_t − 8, z_t
  + 30, 270.0, DT)`; `k_bins(24, z_b, z_t)`. 40 ps, the heats and bins set to 0, then 100 ps. `I = (heat_0 −
  heat_1)/(2·t)`. `g` is the least-squares slope of the bins' temperatures over the bins 4 Å or more clear of both
  zones, `ρ` their molecules over their volume. `κ = I/(side²·abs(g))`, `α_l = κ/(ρ·c)`, `c` the slope of `e_l` at
  the bins' mean temperature. A second run goes on from 300 K by 20 ps at 260 K and 40 ps at 220 K, with zones at
  240 K and 200 K. The row's `α_l` is the second's. The errors of `I` and of `g` are the standard errors of their
  values block by block, and `α_l`'s is those two and `c`'s together. The bars are read after each 100 ps; the
  unit, which does not hold `c`, leaves a twentieth for it, R3's bar.
- **R5, `α_s`.** A column of 10 cells, 10 ps at 120 K, the bath off, zones at 140 K and 100 K by R4's lines: the
  same reading with `c_s`. It is the conduction over the column's own path, 45 Å, and a lower bound of the
  bulk's: the ice's waves travel a length of that order between meetings.
- **R6, the fronts.** For each `T` of 172, 176, 180, 184 and 188 K, a column of 8 cells: the settle; the
  bath off and zones `(z_b − 30, z_b + 14, 300.0, DT)`, `(z_b + 14, z_t − 14, 100.0, DT)`, `(z_t − 14, z_t + 30,
  300.0, DT)` for 20 ps (the ends melt); the three zones at `T` with `tau` 0.5 for 10 ps; the zones off and the
  bath at `T`: a wait of 200 ps, then 1,000 ps read in ten windows of 100 ps. A molecule stayed over a window
  when its oxygen ends within 1.0 Å of where it began, the mean travel of the middle two cells' oxygens taken
  off. `N_s` is the count that stayed. The ice's own share that stays, `p_s`, is the middle two cells' count over
  their 240, its mean over the run's windows (§2: a tenth of the ice lies past 1 Å at 172 K). The ice is `(N_s −
  p_f·N)/(p_s − p_f)`, `p_f` R8's share of a liquid that stays. `R` is minus the least-squares slope of the ice
  over the windows, its error from their scatter about the line; the front's speed is `v = (R·rise*)/240`. `R`
  and its error are the slope of `N_s` and its error over one number, so a unit reads whether `R` is over three
  of its errors on `N_s` alone. Two more readings of the same motion are kept beside it: `E`'s slope over the
  read, which is `R·Δe(T)` with `Δe = e_l − e_s`, and the share of molecules with four neighbours in 16 layers
  every 2 ps. A run is melting inside and is left out and named when `p_s` is under a half, or when the
  least-squares line through the middle two cells' counts falls over the run by more than 3 of the 240 and three
  of the fall's own error. The reading as this brief first had it, `p_s` = 1 and a run left out when a window's
  middle two cells lose more than 3 of their 240, is printed beside. The oxygens' places at every window's end
  are kept in the unit's file.
- **R7, `T_m`.** The bound: the lowest `T` of R6 whose `R` is over three of its errors. The estimate: `v/D = C·(1
  − exp(−g(T)))`, `g(T) = (1/K_B)·∫ Δe(T')/T'² dT'` from `T_m` to `T`, fitted for `C` and `T_m` by least squares
  weighted by the errors; `T_m`'s error is where the sum of squares rises by 1. `Δe` is R3's parabola less R2's
  line, the liquid's below 180 K from R8. `T_m` is tried from 100 to 195 K by 0.05 K with `C` the least-squares
  one at each; the integral is by Simpson's rule on 200 parts; a run's weight is from the errors of its `v` and
  its `D`.
- **R8, the liquid beside the fronts.** For each `T` of R6, a column of 5 cells: `melt`, the bath at `T`, a wait
  of 200 ps, then 400 ps read: `D`, a quarter of the slope of the mean square travel in the plane of the oxygens
  that start in the slab's middle half; `p_f`, the share of those oxygens that stay within 1.0 Å over a window of
  100 ps, the slab's mean travel taken off; `E`'s slope, the liquid's own settling; and `E`'s mean, which with
  R3's ends at 180 K gives `e_l(T)` below 180 K. The read is two halves of 200 ps, each with its own oxygens and
  its own start; the travel is read every 2 ps and its slope is the least-squares line's, and `D`'s error is half
  the two halves' difference. `p_f` is the mean of the four windows. `E`'s slope and its error are the line's
  through ten parts of the read. Below 180 K `e_l` is the line from the parabola's value at 180 K with the
  least-squares slope through that point and R8's at 172 and 176 K.
- **R9, `ℓ`.** `e_l(T_m) − e_s(T_m)` at R7's estimate, and at its bound.
- **R10, the clock on the row.** `c_law(α_s, α_l, ℓ, c_s, c_l, T_m)` on the module's clock; the clock gate's
  `front` script with the face 20 K under `T_m` and the water 4 K over it; the ice of a row against Neumann's
  solution for the row, the root found by the program's own arithmetic. Neumann's edge in composites is
  `2λ·sqrt(rs·ticks/12)`, `rs = α_s/max(α_s, α_l)`: the clock's tick is the larger diffusivity's (`CLOCK.md` B2, `al = f64.max(al_s, al_l)`).
  On WATER the program reads the clock gate's own numbers, `λ` 0.2363438 and 0.0538 composites at the most.

**B13. The cost's program.** `step_time5k.mjs`: `col10` and 400 more steps at 100 K, then 200 steps by
`m_advance` and 200 by `k_steps` with the hold, two zones and 24 bins on, in turns of 50 steps of each; the
seconds are the process's own processor seconds; five quiet processes one after another, the ratios' median.

## 5. Done when

`gate5k.mjs` (`--no-cost` leaves K9 unread; `--first` stops at the first red test); K0 is `cargo test --release -p
holon-kernel-ref --test kernel5k_ref`. `u` is `2^-53`.

| test | green iff |
|---|---|
| K0 the referee | (a) `pins5k.json` and `9j_table5k.wat` are what the referee computes (the pin files from `pins5.json` to `pins5f.json`, written again by this referee, are the older tiers' own first tests); (b) in the table every one of the 2,400 bonds carries one hydrogen and every molecule gives two and takes two; each type's four bonds have squared length 36 in B3's units and stand in B3's order; the lean is 0; (c) K3's readings on columns of 2, 3 and 10 cells; (d) K5's readings and (e) K6's on `zone3`, `two3` and `film6`, each single step against a twin that took the plain step; (f) K7's reading. Beside them the referee's eight planted faults are caught: a molecule's code read from the next molecule; the hydrogens laid at 1.01 of their reach and stored unshaken; the heat counted with `lambda − 1.0`; the hold's mean over the oxygens' mass; a zone's temperature over six freedoms too many; a zone's count one too many; a bin's freedoms counted as 3; a zone's `tau` refused only at or under 0.0; and one code of the table changed to a bond its neighbour holds |
| K1 bits | the module equals the referee's pins at every record of every script |
| K2 nothing moved | the six older modules and their fragments are the committed bytes (`pins5k.sha256`); `gate5f.mjs --no-cost --no-phases` on `kernel_s5k.wasm` reads F1 and F3 to F12 green (F2's run of the phases' gate and F13's regime are the flow module's own); in every script the regions of the clock, the phases and the flow are after the last call what they were after the boot |
| K3 the column | after `k_column` in `col2`, `zone3` and `col10`: `n5 = 120·nz`; `floor5`, `ceil5` and `side5` are B4's; every molecule's three constraints hold to SHAKE's bar, `abs((d·d) − (s·s))/(d·d) < 1e-12`; every site is within `1e-12` Å of B4's site by the gate's own arithmetic (SHAKE's bar on a bond of 0.9572 Å); the column read closed along x and y and open along z, each hydrogen whose bond's other molecule is in the column has that molecule's oxygen as its nearest oxygen but its own, hydrogen 1 on the code's first bond and hydrogen 2 on its second; no bond holds two hydrogens; 30 hydrogens lie on the 60 bonds that leave the column at its two ends |
| K4 the twin | for `col2`, `zone3`, `two3` and `film6`, each `k_steps(n)` run as `n` calls of `k_steps(1)`: a second instance takes `m_advance(1)` and the gate does B7's items 2 to 5 on its memory by its own arithmetic; after every step the bench's positions, velocities, words and bins are the twin's by bits, and at every record of the script the digests are the pins' |
| K5 the hold and the zones | Read at every single step of `zone3`, `two3` and `film6` against K4's twin, `P`, `E_k` and `S = Σ mass·abs(v)` (the three axes summed) the gate's own sums over the twin's velocities after its plain step, `abs(P)` the sum of its three axes' sizes, `M` the column's mass. (a) With the hold on, `kheld` rises by `−(0.5·dot(P, P)/M)/ACCEL` within `((2·(8·sites + 16) + 4)·u·E_k) + (((abs(P)·e) + (0.5·e·e))/(M·ACCEL)) + (2·u·abs(kheld))`, `e = (2·sites + 3)·u·S`: the two sums of kinetic energy, the gate's sum of `P`, and the word's own addition. (b) With the hold on and no zone on, each axis of the momentum after the step is under `(4·sites + n5 + 5)·u·(S' + abs(P))`, `S'` the same sum after the step. (c) For a zone on with `tz >= 1.0` and no later zone holding one of its members: the gate's own kinetic energy of the zone's members after the step is `0.5·K_B·dof·(tz + ((DT/tau)·(t0 − tz)))` within `2·(8·sites_z + 16)·u` of the larger of that and `0.5·K_B·dof·tz`, and the zone's `heat` has risen by that less `0.5·K_B·dof·tz` within the same and `4·u·abs(heat)`. (d) Zone 2 of `zone3`, a thermometer: `0.5·K_B·dof·tz` is the gate's own kinetic energy of its members within (c)'s bar, and its `heat` is 0.0 by bits. (e) Every zone's `n` is the gate's count of its members and its `dof` six times that. (f) The ends: on `col2` after its first six calls the twin takes the step first, so the gate holds a molecule's height after the step to the bit; with that height `h` as zone 0's `hi` and zone 1's `lo` (`(h − 4.0, h)` and `(h, h + 4.0)`), `k_steps(1)` leaves in zone 0 the gate's count of `h − 4.0 <= z < h` and in zone 1 its count of `h <= z < h + 4.0`, the molecule itself in zone 1 |
| K6 the bins | at every single step of `zone3` and `film6`, for every bin: its `n` rises by the gate's count of the molecules inside it, its `dof` by six times that, and its `ke` by the gate's own sum of their kinetic energy within `(count + 50)·u·ke` (an addition a molecule into the bin, and the two sums of eight roundings a site); no bin past the `knb` set holds a count. The ends: in K5's (f) step four bins from `h − 4.0` to `h` hold the gate's counts by `q = (z − kblo)/kbw` with `0.0 <= q < 4`, and no byte of the bins past the four is set while molecules stand at or over `h`. `k_reset` after the last call of each of K4's four scripts leaves every byte of the bench's words and of the bins 0 |
| K7 the refusals | `refuse`: every return, `kwhy` and `krefusals` as B9 counts them, and the digests unmoved |
| K8 regime | no imports; the validator's flags pass; memory `1180 1180`; every base B1's; every region pairwise disjoint and inside the memory; the exports are the flow's and §1's |
| K9 cost | `k_steps` with the hold, two zones and 24 bins costs at most 1.05 of `m_advance` a step (B13) |
| K10 the ice holds | `col10` run on at 100 K with `tau` 0.5 ps for 1,600 steps: the share of molecules with four neighbours, the two end cells left out, is 0.98 or more, and the energy a molecule is under −40 kJ/mol (the scratch column read 1.00 and −41.48 at 100 K). A column whose energy a molecule is not under −40 kJ/mol after `col10` itself is red there and its 1,600 steps are not taken |

**Planted faults** (`plants5k.mjs`; caught when any test is red; a plant nothing catches is a missing test). In the
kernel's text, one at a time. The column: `side/10.0` written `side/6.0` for x; `Z16` and `Y6` exchanged; `rise`
left out of a bond's z; hydrogen 2 with `+`; `sinh` and `cosh` exchanged; the code's `k2` read from bits 0 and 1;
the table's hash not checked; `ceil5` without `head`; `n5 ← 120·nz + 1`. The hold: `M` counted in sites; `vc` taken
from x alone; `kheld` not added. The zones: `lo <= z <= hi`; the height read from site 1; `dof` of all molecules;
`lambda` without its root; `DT/tau` written `tau/DT`; `heat` with `lambda − 1.0`; the second zone's heat added to
the first; `ekin5` not set after the zones; `tz` after the reset. The bins: the bin from `z/kbw`; `q < f64(knb)`
left out; `ke` of site 0 alone; `dof + 3`. The calls: `k_zone` keeping the old heat; a refused call storing its
range; `k_steps` under a frame; `k_steps` without the count; `k_reset` leaving the bins; `k_digest` without the
bins. Three more so that every part of K0 and K2 has a fault that turns it red: one code of the table changed to
a bond its neighbour already holds (in the table's bytes, the hash made to match); an older module with one byte
changed; a step writing a byte in the flow's region. And one for K9: an idle loop of 4,096 turns a molecule in
every step, read with the cost. Two of the list had no test that turned red when the gate was first written, a
zone's `lo <= z <= hi` and `k_reset` leaving the bins: no script puts a molecule on a zone's end or calls
`k_reset` on bins that hold a count. Each is answered by a test: K5's (f) and K6's ends, and K6's `k_reset`.

## 6. First measurements

Each is read once by `row5k.mjs`, its log kept in `s5k_runs/out/`. The estimates are §2's.

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| R1 `side*`, `rise*` | 22.0 to 22.5 Å (a slab with `c` free has its lowest energy at `a` 4.45 to 4.55 Å); `rise*` within 2% of `side*·√3/5` | the parabola's lowest point lies inside the sides tried | two sides are added on the side it lies beyond, and R1 is run again |
| R2 the method, `c_s` | the slope from 40 to 80 K is `6·K_B`, 0.0499 kJ/mol/K, the value of six quadratic freedoms; `c_s` 0.05 to 0.06 | the slope from 40 to 80 K within 4% of `6·K_B`; `c_s`'s error under 3% of it | the blocks, the two heights and the bath are read one by one at 40 K and 20 K is added: the result says which of the method and the ice's own softness it is, and nothing later is read until it does |
| R3 `c_l` | 0.088 kJ/mol/K from 200 to 300 K | its error under 5% of it; at 180 K the last two blocks of ten agree with the first two within their errors (the liquid has settled) | 180 K is run on by 300 ps at a time until they agree; if 900 ps do not settle it, 180 K is left out and the result says so |
| R4 `α_l` at 300 K and 220 K | 9 to 17 Å²/ps (two film readings) | `abs(heat_0 + heat_1)` at most a tenth of `0.5·(heat_0 − heat_1)`; the two halves' `I` agree within a tenth; the error of `α_l` under a tenth of it | the run is carried on by 100 ps at a time until the three hold; reported at 300 ps as read |
| R5 `α_s` at 120 K | none: the first reading | R4's first two bars | as R4; the number is the path's, a lower bound |
| R6 the fronts | 33, 75 and 149 molecules a ns at 172, 180 and 188 K (1.1, 2.4 and 4.7 Å/ns a front) | four or more of the five `R` are over three of their errors; no run is left out below 184 K; in each run that stands, `E`'s slope is `R·Δe(T)` within three of the two errors together | a run under three errors is carried on by 500 ps at a time to 2,500 ps read; with fewer than three `R` standing, the row carries the bound alone and the result says the estimate is not made |
| R7 `T_m` | 140 to 160 K | the estimate's error is 6 K or less, and the estimate lies under the bound | the result gives the bound and the estimate as read, and every use of the row's `T_m` names its error |
| R8 the liquid beside the fronts | `D` 0.021 to 0.054 Å²/ps and `p_f` 0.03 to 0.01 from 172 to 188 K | each `D`'s two halves agree within a fifth; the liquid's own slope of `E` is within two of its errors of 0 | that temperature's wait is doubled, in R8 and in R6 |
| R9 `ℓ` | 1.2 kJ/mol | its error, with `T_m`'s error carried through, is under a quarter of it | reported as read |
| R10 the clock's front on the row | Neumann's root for the row, by the program | the ice of a row within 0.5 composites of Neumann's at every read (the clock's own C5) | the clock refuses the row or the front misses: the result says which, and the row is not offered to the page |
| K9 the bench's cost a step | 1.01 of the bare step, from the counts of sites and pairs | 1.05 | the bins and the zones are folded into one pass over the sites |

**What is not claimed, written before the runs.** The row is the kernel's water law's, a fitted model of 1983 cut
at 6 Å, not real water's and not a law derived from the walk. `T_m` is an upper bound and an estimate by a rate
law, not a coexistence held from both sides. `α_s` is a column's, a lower bound. Every number is at zero pressure,
at the kernel's step of 2.5 fs, on a column 22 Å across with 1% of strain in its ice. Nothing here measures steam.

## 7. Tasks

1. Bank the scratch programs and their logs as `s5k_runs/scratch/`; this brief; commit and push to the session
   branch.
2. The referee: `bench.rs` (the words, `k_column`, the zones, the bins, the hold, `k_steps`, the readings, the
   refusals, `ice_table`), `water5k.rs` (scripts, runs), `pin5k.rs`, `kernel5k_ref.rs` (K0) with its planted faults.
3. The kernel by hand: `src_s5k/00_memory.wat`, `9i_bench5.wat`; the table file from `pin5k.rs`; `build_s5k.sh`;
   `scripts5k.mjs`, `gate5k.mjs`: K1 to K8 and K10.
4. `plants5k.mjs`; every fault caught, a missed one answered by a test.
5. `row5k.mjs`: the parts R1 to R10 and `read`; R1 and R2 first, R2's bar read before any later part.
6. The long parts R3, R6 and R8 as separate processes; their logs.
7. `step_time5k.mjs` on a quiet machine; K9.
8. `S5K_RESULTS.md`: the row beside WATER's, each number's reading, error and bar, what is not claimed.
9. Ship in one batch: the results, the register's statement by the generator and `holonc`, `CAMPAIGNS.md`,
   `BUILD_MODE.md`'s queue, `PRIOR_ART.md`'s credits, the CI block; the checks before a merge; the pull request to
   main on the research lead's standing word.
