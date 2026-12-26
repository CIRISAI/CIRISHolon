# S5k results: the bench is built, and four of the six numbers of the kernel's own row are read, two with their bars held and two with bars missed

Built in build mode from its brief, `engine/kernel/briefs/BENCH.md`; no stake. The bench module `engine/kernel/kernel_s5k.wasm` (`build_s5k.sh`; 122,610 bytes, sha256 `03e34bb347d318cd2760048b362c3b9cbad03c17392ac8eec241e9e2a5121929`, 0 imports, 1,180 pages, 142 exports) is ten fragments: seven the older modules own, unchanged (S5's water and its two tables, the fold, the clock, the reader of the phases and the flow), a memory fragment, one fragment typed by hand, `src_s5k/9i_bench5.wat`, of 26 functions in 646 lines, and the ice table `src_s5k/9j_table5k.wat`, which `pin5k.rs` writes. The measurements R1 to R6 and R8 were run by `row5k.mjs` on 2026-12-25, R1 twice, and its `read` formed four of the row's six numbers and 25 bars from their files (`s5k_runs/out/`). This record says what is read and what is not.

## The finding

**The bench is built. Of the six numbers it was built to measure, two are read with their bars held, two are read with bars missed and two are not read.** The bench lays the kernel's own molecules as a column of ice, 5 by 3 cells across and 1 to 10 cells up, holds layers of it at set temperatures, counts the kinetic energy that holding them gives or takes and reads the temperature in bins along the column. Of the brief's ten measurements seven are run, R1 to R6 and R8. `row5k.mjs read` forms 25 bars from their files, and 17 are held. The melting temperature (R7) and the heat of melting (R9) are not read, so the row is not whole and the clock has not run on it (R10). The page runs on real water's row, as before.

**The heat capacities are `c_s` = 0.05660 ± 0.00103 and `c_l` = 0.08288 ± 0.00053 kJ/mol/K, with their bars held.** `c_s` is the ice's between 120 and 140 K, from four layings of a column of 5 cells and of 10, and its error is from the spread of the layings. `c_l` is the liquid's between 200 and 300 K, from one column of each size, and its error is from the blocks alone. Before the runs the brief wrote 0.05 to 0.06 and 0.088 kJ/mol/K. Real water's row, the clock's WATER, has 0.0375 and 0.075 kJ/mol/K, near 273 K.

**The diffusivities of heat read `α_s` = 31.5 ± 3.1 and `α_l` = 16.9 ± 3.8 Å²/ps, with bars missed.** `α_s` is the ice's at 120.1 K over the column's own path, 60.0 Å between the two zones. `α_l` is the liquid's at 218.6 K, and at 299.8 K it reads 15.0 ± 3.9 Å²/ps. In each of the three runs the heats the two zones count do not balance. With the heat taken out counted under 0, their sum is 0.79, 1.51 and 1.64 of half their difference, in that order, against a bar of a tenth. The errors hold no share of that imbalance. `α_l`'s error is 0.225 of it at 218.6 K and 0.262 at 299.8 K, against a bar of a tenth. At 218.6 K the rates of heat in the read's two halves differ by 0.187 of the whole read's, against a tenth. Each run was carried on to 300 ps, the brief's branch, and is reported as read. The brief names `α_s` a lower bound of the bulk's. With the heats off balance the files do not show on which side of the bulk's it lies. Before the runs the brief wrote 9 to 17 Å²/ps for the liquid and no number for the ice. WATER has 115 Å²/ps for the ice and 14 Å²/ps for the liquid, near 273 K.

**No front is read, so the melting temperature and the heat of melting are not.** A column of ice, its two ends held at 300 K for 20 ps to melt them, was held at 172, 176, 180, 184 and 188 K in five runs. The brief sized the fronts on an ice that keeps nine tenths of its molecules within 1 Å of where they stood 100 ps before, a share its scratch run read over 2 to 14 ps. The middle two cells kept 0.175 ± 0.046 of theirs at 172 K and 0.040 ± 0.003 to 0.009 ± 0.001 at the other four, each the mean of a run's windows of 100 ps. The liquid at the same temperatures (R8) kept 0.042 ± 0.005 at 172 K and 0.058 ± 0.009 to 0.009 ± 0.003 at the other four. The measuring program leaves a run out when the middle's share is under a half, and it leaves out all five. No rate of melting is read, no bound on the melting temperature and no estimate of it.

**The kernel equals the referee by bits** at each of the 110 call records of the six scripts and at the six last states. A call record is the call's return, the refusal's code and the two counts of refusals, the digest of the state and the digest of the bench, the two energies, the four zones' heats and the energy the hold took; a last state is the column, every zone, and every bin. With every `k_steps(n)` taken as n calls of `k_steps(1)`, the places, the velocities, the header, the bench's words and the bins are at each of 130 steps those of a twin stepped by the older `m_advance(1)` with the bench's work done by the gate's own arithmetic, by bits. Nothing below the bench moved: the flow's own gate on this module reads its F1 and F3 to F12 green, and in each script the clock's, the phases' and the flow's regions are after the last call what they were after the boot.

**Every planted fault is caught**: 35 of 35, each of them by a test other than the comparison of bits, and six of them by no comparison of bits at all. Two faults of the list had no test when the gate was first written: a zone's upper end taken as inside the zone, and `k_reset` leaving the bins. Each was a missing test, and a test of the ends and a check of `k_reset` were added before the faults were run.

**A step with the bench's work costs 1.047 and 1.024 of the bare step** in two runs, each the median of five processes, against a bar of 1.05 and the brief's estimate of 1.01. In each run the five ratios spread wider than the margin under the bar: 0.965 to 1.099, and 0.957 to 1.158.

**R1, the lattice, is read, and it is off the brief's estimate.** At 60 K the parabola through the three lowest energies of settled columns of five cells has its lowest point at a side of 21.657 ± 0.007 Å by the blocks alone, where the brief wrote 22.0 to 22.5 Å before the run. The column laid at that side has its cells 7.998 ± 0.002 Å apart, 1.066 of `side*·√3/5`, where the brief wrote within 2%. R1's bar is held: the parabola's lowest point lies inside the sides tried. The two lowest energies read, at 21.6 and 21.9 Å, stand on its two sides, and every side beyond them reads higher. The column laid at 21.657 Å itself reads 0.044 kJ/mol a molecule over the one at 21.6 Å and 0.024 over the one at 21.9 Å. R1 was read twice. The first reading gave 21.647 Å and 7.989 Å on columns that had not come to rest, and the second is the one every later part is laid on.

## The tests

`node gate5k.mjs`, twice on 2026-12-25 on a machine with nothing else of the session running: 10 of 10 in both. `node gate5k.mjs --no-cost`, the form the CI gate runs, between them: 9 of 9 with K9 not read, and every test line and read line equal to the second whole run's but one time. K0 is `cargo test --release -p holon-kernel-ref --test kernel5k_ref`, 6 of 6. The six older modules are the bytes `S5F_RESULTS.md` was read on.

| test | reading |
|---|---|
| K0 the referee | 6 of 6: the pins are what the referee computes (`pins5k.json`, written again, is byte-unchanged); the ice table; the column; the hold and the zones; the bins; the refusals |
| K1 bits | the six scripts' 110 records and six last states are the pins' by bits; the module's ice table has the pins' digest `0xa429e2e1638f0a7b`; each script's text of its calls has the pins' `ops_fnv` |
| K2 nothing moved | the six older modules and the thirteen fragments they are built from are the bytes `pins5k.sha256` lists, each listed in `pins5f.sha256` too with the same sha256; `gate5f.mjs --no-cost --no-phases` on `kernel_s5k.wasm` reads F1 and F3 to F12 green (its F2 and F13 read the flow module's own list and its 1,179 pages, and are not this module's); in each of the six scripts the clock's, the phases' and the flow's regions, 0x22E0000 to 0x49B0000, are after the last call what they were after the boot |
| K3 the column | after `k_column` in `col2`, `zone3` and `col10`: `n5`, `side5`, `floor5` and `ceil5` are the brief's B4; the table's 32 bonds are the gate's own; every constraint holds to 1e-12; the farthest site from B4's by the gate's arithmetic is 3.6e-15 Å at 2 cells, 3.6e-15 Å at 3 and 7.1e-15 Å at 10; every hydrogen whose bond is in the column has its bond's oxygen nearest, no bond holds two, and 30 lie on the bonds that leave at the two ends |
| K4 the twin | `col2`, `zone3`, `two3` and `film6` with every `k_steps(n)` taken as n calls of `k_steps(1)`: at each of 130 steps the places, the velocities, the header, the bench's words and the bins are those of a twin stepped by `m_advance(1)` with B7's items 2 to 5 done by the gate, by bits; the 66 records are the pins' |
| K5 the hold and the zones | at the scripts' single steps: the hold's energy within 0.001 of its bar at 18 steps and its momentum within 0.001 at 2; a reset zone's kinetic energy within 0.002 of its bar and its heat within 0.002 at 32 readings; the thermometer's reading on its bar at 8 readings, its heat 0.0 by bits; every zone's count and freedoms the gate's. The ends: with a molecule's own height after the step as one zone's `hi` and the next zone's `lo`, the first zone holds 60 molecules and the second 90, the gate's counts, the molecule in the second |
| K6 the bins | at 14 single steps of `zone3` and `film6` every bin's count and freedoms rose by the gate's, and its kinetic energy within 0.092 of the bar; no bin past the set ones holds a count; `k_reset` after each of the four scripts leaves every byte of the bench's words and bins 0. The ends: with that height as the top of four bins they hold 30, 30, 0 and 0, the gate's counts, and the 120 molecules at or over the top are in no bin |
| K7 the refusals | `refuse`: 38 calls, 26 refused with B9's returns and the codes 1 to 13, 11 of them `k_column`'s, counted in `init_refusals5` too; no refused call moves `m_state_digest` or `k_digest` |
| K8 regime | no imports; the validator passes with relaxed-simd, bulk-memory, threads and reference-types off; memory 1180 1180; the three bases are B1's, their regions disjoint and inside the bench's page, and the one data segment above the flow's pages is the ice table's; 142 exports, the flow's 128 and the brief's 14 |
| K9 cost | five processes, twice: `m_advance` 10.333 ms a step and `k_steps` with the hold, two zones and 24 bins 10.790 ms, the ratio's median 1.0470 (the five: 1.0985, 1.0231, 0.9647, 1.0470, 1.0504); then 9.087 ms and 9.522 ms, the ratio's median 1.0240 (0.9568, 1.1579, 1.0240, 1.0882, 0.9814); the bar is 1.05 |
| K10 the ice holds | `col10` run on at 100 K with a bath of 0.5 ps for 1,600 steps: 958 of the 960 molecules of the eight cells inside have four neighbours within 3.3 Å, a share of 0.9979; -41.334 kJ/mol a molecule at 100.1 K |

The numbers under "within" in K5 and K6 are shares of each reading's own derived bar, the largest over the readings.

## The cost

`step_time5k.mjs`, a process a reading, five in turn, twice (the brief's B13): `col10`'s column of 1,200 molecules is brought to 100 K, and then four turns of 50 steps of `m_advance` and 50 steps of `k_steps` are timed in processor seconds, with the hold on, two zones of two cells' height at the column's ends and 24 bins.

| run | `m_advance`, ms a step | `k_steps`, ms a step | the five ratios | their median |
|---|---|---|---|---|
| 1 | 10.333 | 10.790 | 1.0985, 1.0231, 0.9647, 1.0470, 1.0504 | 1.0470 |
| 2 | 9.087 | 9.522 | 0.9568, 1.1579, 1.0240, 1.0882, 0.9814 | 1.0240 |

The bar is 1.05, and both medians are under it. The brief's estimate, from the counts of sites and pairs, is 1.01. The times are the medians of the five. A single ratio runs from 0.957 to 1.158, a wider spread than the 0.05 between the bare step and the bar: K9 is green twice, and neither reading places the cost closer than that spread.

## The planted faults

`node plants5k.mjs`, once on 2026-12-24, two builds at a time. Each fault is built into a copy of the module by `build_s5k.sh` and the whole gate is run on it; a fault is caught when any test is red. The control, the unplanted module, is green. The idle loop is read with the cost, against a control read with the cost.

| faults | red |
|---|---|
| the lattice: x taken on a sixth of the side; the two tables of heights exchanged; a bond's rise left out; the second hydrogen's sign; the half angle's sine and cosine exchanged; a code's second field read from the wrong bits; one more molecule than the column holds | K1, K3, K4, K5, and K10 in five of the seven |
| one code of the table changed to a bond its neighbour holds | K1, K3, K4, K5 |
| the table's hash not checked; a refused call storing its range; `k_steps` under a frame | K1, K7 |
| the ceiling without its room | K1, K3 |
| the hold: mass counted in sites; the centre's velocity from x alone; the hold's energy not added | K1, K4, K5, K6, and K10 in the first |
| the zones: the height read from a hydrogen; freedoms of all molecules; the scale without its root; the step over the time written the other way; the heat with the scale less 1; the second zone's heat added to the first; the zone's temperature read after the reset; `k_zone` keeping the old heat | K1, K4, K5, and K6 in all but the last |
| a zone's upper end taken as inside it | K5 alone |
| the kinetic energy not set after the zones | K4, K5, K6 and no bits |
| the bins: the bin from the height alone; the top bound left out; the kinetic energy of one site; three freedoms too many | K1, K4, K6, and K5 in the last two |
| `k_steps` without its count; `k_digest` without the bins | K1, K4, K5, K6 |
| `k_reset` leaving the bins | K6 alone |
| an older module with one byte changed; a step writing a byte in the flow's region | K2 alone |
| an idle loop of 4,096 turns a molecule in every step | K9 alone: 1.7301 of the bare step against the control's 1.0179 in the same run |

35 of 35 are caught, and each turns a test other than K1 red. The six that K1 does not see are the zone's upper end, the kinetic energy not set, `k_reset`, the two of K2 and the idle loop.

## R1 as read

**The first reading.** `node row5k.mjs R1` by the brief's first lines, once on 2026-12-25 (`s5k_runs/out/R1_first.log`, `R1_first.json`). A column of five cells is laid at each side with `rise = side·√3/5` and 40 Å of room past each end, held, with the bath at 60 K and a time of 0.5 ps: 4 ps, then the mean energy of 6 ps in three blocks.

| side, Å | energy, kJ/mol a molecule | its error | mean temperature, K |
|---|---|---|---|
| 21.6 | -42.94277 | 0.00882 | 60.09 |
| 21.9 | -42.93371 | 0.00758 | 60.06 |
| 22.2 | -42.89831 | 0.00388 | 59.96 |
| 22.5 | -42.82018 | 0.00329 | 59.91 |
| 22.8 | -42.72945 | 0.00691 | 59.88 |

The parabola through the three lowest, 21.6, 21.9 and 22.2 Å, has its lowest point at `side*` = 21.6467 Å. At `side*` the column reads -42.94559 ± 0.00577 kJ/mol a molecule, and over a further 6 ps its three inner cells stand `rise*` = 7.98885 ± 0.00595 Å apart, 1.06537 of `side*·√3/5`.

| | before the run | read |
|---|---|---|
| `side*` | 22.0 to 22.5 Å | 21.647 Å |
| `rise*` | within 2% of `side*·√3/5` | 6.5% over it |
| the bar: the parabola's lowest point inside the sides tried | | held: 21.647 Å lies between 21.6 and 22.8 Å |

The lowest side tried, 21.6 Å, read the lowest energy of the five; a scratch run after it reads a column of five at 21.3 Å 0.063 kJ/mol a molecule over 21.6's, so a higher energy is read on each side of the lowest point.

**A scratch run after it** (`s5k_runs/scratch/s10_bulk.mjs`, `out/bulk60.txt`; no reading of the brief) laid columns of five and of ten cells at six sides at 60 K, 6 ps and then 6 ps read. The column of five reads -42.893, -42.956, -42.945, -42.896, -42.815 and -42.722 kJ/mol a molecule at 21.3, 21.6, 21.9, 22.2, 22.5 and 22.8 Å, lowest at 21.6 Å as R1 reads it. The two columns' difference over 600 molecules, the part without the two ends, reads -43.824, -43.898, -43.914, -43.861, -43.771 and -43.643, lowest at 21.9 Å. The rise a column takes falls from 1.10 of `side·√3/5` at 21.3 Å to 0.96 at 22.8 Å. The energy of the columns of ten moved while it was read, from the first half of a read to the second by -37.2, -20.1, -10.9, -8.8, 6.5 and 20.8 kJ/mol in the order of the sides, so the run points at the two ends and measures nothing.

The measuring program as it stands, run by the first lines, reads the same numbers (`R1_first_again.txt`, `R1_first_again.json`). It carries the blocks' errors through the parabola, and by it the first reading's `side*` is 21.6467 ± 0.3588 Å.

**Why the lines changed.** A column laid by `k_column` takes 20 to 40 ps to come to rest, and the first reading read each column from 4 to 10 ps after it was laid. A settled column has its lowest energy at a narrower side than the ideal ratios give, so the sides start at 21.0 Å. The brief's section 2 holds the scratch readings behind both (`s11_creep.mjs`, `s12_anneal.mjs`). R1's estimate, its bar and its branch did not change.

**The second reading.** `node row5k.mjs R1` by the brief's lines as they stand, on 2026-12-25 (`s5k_runs/out/R1.txt`, `R1.json`). A column of five cells is laid the same way at each of seven sides: 40 ps at 100 K, then at 60 K 10 ps and the mean energy of 20 ps in ten blocks.

| side, Å | energy, kJ/mol a molecule | its error | mean temperature, K | the cells inside, Å apart | share with four neighbours |
|---|---|---|---|---|---|
| 21.0 | -42.69786 | 0.00094 | 59.98 | 8.240 | 0.868 |
| 21.3 | -42.90990 | 0.00032 | 60.00 | 8.126 | 0.951 |
| 21.6 | -43.01663 | 0.00103 | 60.02 | 8.041 | 0.951 |
| 21.9 | -42.99673 | 0.00029 | 59.99 | 7.934 | 0.955 |
| 22.2 | -42.91288 | 0.00093 | 59.99 | 7.825 | 0.951 |
| 22.5 | -42.86460 | 0.00052 | 60.04 | 7.739 | 0.957 |
| 22.8 | -42.74686 | 0.00041 | 60.00 | 7.562 | 0.948 |

The parabola through the three lowest, 21.6, 21.9 and 22.2 Å, has its lowest point at `side*` = 21.6566 ± 0.0068 Å. The error is the three energies' block errors carried through the parabola, and the spread from laying to laying is not in it. At `side*` the column reads -42.97250 ± 0.00044 kJ/mol a molecule, 0.044 over the column at 21.6 Å and 0.024 over the one at 21.9 Å, and over a further 6 ps its three inner cells stand `rise*` = 7.99818 ± 0.00225 Å apart, 1.06613 of `side*·√3/5`.

Settled columns do not lie on one parabola. The five from 21.3 to 22.5 Å lie 1.9 to 20.7 kJ/mol off the least-squares parabola through them, against block errors of 0.2 to 0.6 kJ/mol. The column at `side*` lies 11.6 kJ/mol over that parabola and 27.2 kJ/mol over the one through the three lowest. The other parabolas through three neighbouring sides have their lowest points at 21.75 Å (21.0 to 21.6), 21.70 Å (21.3 to 21.9) and 22.14 Å (22.2 to 22.8), and the one through 21.9, 22.2 and 22.5 Å curves down and has none. A scratch run after this reading (`s12_anneal.mjs`, no reading of the brief) held columns of five and of ten cells at 10 K. The part without the two ends has its lowest energy there at 21.71, 21.72 and 21.65 Å by the three parabolas the brief's section 2 gives.

## The row as read

`node row5k.mjs read` on 2026-12-25 formed the numbers and the bars of this table from the units' files, with no step of the kernel (`s5k_runs/out/read.txt`, `row.json`). The estimates, the bars and the branches are the brief's section 6, shortened here. That section is letter for letter the one of the brief's first commit, `ae01dbe5`.

| measurement | before any run | read | its bar | held or missed | the branch for a miss, and whether the program took it |
|---|---|---|---|---|---|
| R1 `side*`, `rise*` | 22.0 to 22.5 Å; within 2% of `side*·√3/5` | 21.6566 ± 0.0068 Å; 7.9982 ± 0.0022 Å, 1.066 of `side*·√3/5` | the parabola's lowest point lies inside the sides tried | held | two sides are added on the side it lies beyond and R1 is run again: not called for |
| R2 the method, `c_s` | the slope from 40 to 80 K is `6·K_B`, 0.0499 kJ/mol/K; `c_s` 0.05 to 0.06 | 0.05146 ± 0.00014 kJ/mol/K, 1.0316 of `6·K_B`; `c_s` 0.05660 ± 0.00103 kJ/mol/K from 120 to 140 K | the slope within 4% of `6·K_B`; `c_s`'s error under 3% of it | held; held, 1.81% | the blocks, the two heights and the bath are read one by one at 40 K, 20 K is added, and nothing later is read until the result says which it is: not called for |
| R3 `c_l` | 0.088 kJ/mol/K from 200 to 300 K | 0.08288 ± 0.00053 kJ/mol/K from 200 to 300 K | its error under 5% of it; at 180 K the last two parts of ten agree with the first two within their errors | held, 0.64%; held in both columns at the second read | 180 K is run on by 300 ps at a time and left out if 900 ps do not settle it: taken, run on once in each column |
| R4 `α_l` at 300 K | 9 to 17 Å²/ps, two film readings | 14.990 ± 3.929 Å²/ps at 299.8 K | the heats balance within a tenth; the two halves' `I` agree within a tenth; the error under a tenth of `α_l` | missed, 1.64; held, 0.068; missed, 0.262 | carried on by 100 ps at a time until the three hold, reported at 300 ps as read: taken, to 300 ps |
| R4 `α_l` at 220 K, the row's | 9 to 17 Å²/ps | 16.941 ± 3.819 Å²/ps at 218.6 K | the same three | missed, 1.51; missed, 0.187; missed, 0.225 | the same: taken, to 300 ps |
| R5 `α_s` at 120 K | none: the first reading | 31.517 ± 3.062 Å²/ps at 120.1 K | R4's first two | missed, 0.789; held, 0.085 | as R4, and the number is the path's, a lower bound: taken, to 300 ps |
| R6 the fronts | 33, 75 and 149 molecules a ns at 172, 180 and 188 K | no front: all five runs are left out | four or more of the five `R` over three of their errors; no run left out below 184 K; in each run that stands `E`'s slope is `R·Δe(T)` within three of the two errors together | missed: two of the five `R`, at 172 and 180 K, are over three of their errors, and both runs are left out, so the program counts none of five; missed, the runs at 172, 176 and 180 K; not formed, no run stands | a run under three errors is carried on by 500 ps at a time to 2,500 ps read: taken at 176, 184 and 188 K. With fewer than three `R` standing the row carries the bound alone and the result says that the estimate is not made: it is not made, and no run gives a bound |
| R7 `T_m` | 140 to 160 K | not made | the estimate's error 6 K or less, and the estimate under the bound | not formed | the result gives the bound and the estimate as read: there is neither |
| R8 the liquid beside the fronts | `D` 0.021 to 0.054 Å²/ps and `p_f` 0.03 to 0.01 from 172 to 188 K | `D` 0.0155 Å²/ps at 172 K, 0.0151 at 176 and 0.0503 at 188; `p_f` 0.042 at 172 K, 0.058 at 176 and 0.010 at 188 | each `D`'s two halves agree within a fifth; `E`'s own slope within two of its errors of 0 | held at all five; held at all five | that temperature's wait is doubled, in R8 and in R6: not called for |
| R9 `ℓ` | 1.2 kJ/mol | not read | its error, with `T_m`'s carried through, under a quarter of it | not formed | reported as read: there is no `T_m` and no bound to read it at |
| R10 the clock's front on the row | Neumann's root for the row, by the program | not run | the ice of a row within 0.5 composites of Neumann's at every read | not formed | the result says which of the clock's refusal and the front's miss it is, and the row is not offered to the page: R10 is not run |

Of the 25 bars formed 17 are held: R1's one, R2's two, R3's two, one of R4's six, one of R5's two, none of R6's two and R8's ten. R4 has three bars in each of two runs, and R8 two at each of five temperatures.

**The columns.** Those of R2 to R8 are laid at R1's `side*` and `rise*`, with 40 Å of room past each end and the hold on, and are stepped by the kernel's 2.5 fs. Every number is at zero pressure, the two ends free. One side serves both of the ice's axes across the column, so the ice is strained by 1% each way (`briefs/BENCH.md`, sections 3 and 6). A column of ice is settled for 40 ps at 100 K before its first read. A column of liquid is melted for 20 ps at 320 K, and none was run on for its melt. Every unit's file names the module by this record's sha256, and no unit holds a refused call. The units took 7,602,400 steps, R1's first reading not counted: 2,130,400 at 600 molecules, 4,340,000 at 960 and 1,132,000 at 1,200, where the brief counted 4.6 million. An error is the standard error of a mean over blocks of 2 ps, unless a line says otherwise. A number below that `read` does not print is formed from what the units' files hold.

**The ice's energy and `c_s` (R2).** `e_s` = `(E_10 - E_5)/600` is the energy of a molecule inside, the two ends taken off. A column of 5 cells and one of 10 were each laid four times, the side moved by 1e-4 of itself from laying to laying. Each laying was read for 20 ps after 10 ps at each of four temperatures. The errors are the standard errors of the mean of the four layings. From laying to laying one column's energy spreads by a standard deviation of 2.4 to 21.5 kJ/mol.

| mean temperature, K | `e_s`, kJ/mol a molecule | its error |
|---|---|---|
| 40.00 | -44.9465 | 0.0067 |
| 80.02 | -42.8867 | 0.0103 |
| 120.00 | -40.7253 | 0.0086 |
| 139.98 | -39.5944 | 0.0187 |

The slope from 40 to 80 K checks the method against `6·K_B`, the value of six quadratic freedoms a rigid molecule. `c_s` is the slope from 120 to 140 K, and the four layings give 0.05740, 0.05897, 0.05419 and 0.05584 kJ/mol/K. By the blocks alone its error is 0.00027. The first halves of the reads give 0.05629 ± 0.00120 and the second halves 0.05691 ± 0.00118. The share of molecules with four neighbours at a read's end is 0.938 to 0.982 at 120 K and 0.913 to 0.961 at 140 K, and from the one to the other it falls in seven of the eight columns and stays in one.

**The liquid's energy and `c_l` (R3).** One column of 5 cells and one of 10 were melted and then read for 40 ps at each of five temperatures in turn, after 20 ps at 300, 260 and 220 K, 100 ps at 200 K and 300 ps at 180 K. `e_l` is formed as `e_s` is, and its errors are the blocks' of the two columns.

| mean temperature, K | `e_l`, kJ/mol a molecule | its error |
|---|---|---|
| 299.99 | -25.0836 | 0.0494 |
| 260.02 | -28.3743 | 0.0323 |
| 220.03 | -31.6331 | 0.0391 |
| 200.02 | -33.4057 | 0.0252 |
| 180.10 | -35.1390 | 0.0226 |

`c_l` is the slope of the least-squares line through the four from 200 to 300 K, its error the four errors carried through the line. The first halves of the reads give 0.08412 ± 0.00072 and the second halves 0.08165 ± 0.00072, apart by 2.4 of their two errors in quadrature. These errors take the blocks of 2 ps as independent, and a block's energy follows the one before it, by a correlation of 0.3 to 0.9 in the eight reads of the line. By blocks of 8 ps `c_l`'s error is 0.00095 kJ/mol/K, 1.1% of it. The parabola through all five has a slope of 0.08776 at 180 K and of 0.07962 at 300 K. The first read at 180 K missed its bar in both columns. The last two parts of ten stood 81.34 kJ/mol from the first two in the column of 5 cells, against 27.82 for their errors, and 125.49 against 18.37 in the column of 10. Each column was run on by 300 ps and read again: 0.67 against 19.24, and 28.74 against 47.15. The second read's mean stands over the first's by 51.0 ± 23.1 kJ/mol at 5 cells and by 188.4 ± 33.4 at 10, with errors from parts of 8 ps, and `e_l` at 180 K is -35.368 kJ/mol a molecule by the first reads and -35.139 by the second. The test reads the drift inside one read of 40 ps. The brief puts this test on 180 K alone. The files hold it at the other four temperatures too, where no bar stands on it, and it passes there in 2 of 8 reads.

**Conduction (R4, R5).** Two zones with `τ = DT` hold the outer 8 Å at each end of a column of 10 cells at two temperatures. After 40 ps the heat each zone counts is read, with the temperature of 24 bins between the ends. R4's two runs are one column's, one after the other. `I` is half the difference of the two heats over the time. The slope is the least-squares line's through the 16 bins 4 Å or more clear of the zones. `α` is `I/(side²·abs(slope)·ρ·c)`, with `ρ` those bins' density and `c` the slope of R3's parabola at their temperature for the liquid and `c_s` for the ice. The errors of `I` and of the slope are the standard errors of their values block by block, and `α`'s is those two and `c`'s together. The balance is the size of the two heats' sum over half their difference.

| | R4, zones at 330 and 270 K | R4, zones at 240 and 200 K | R5, zones at 140 and 100 K |
|---|---|---|---|
| heat counted at the hot zone over 300 ps, kJ/mol | 7,580.33 | 6,772.56 | 6,312.27 |
| heat counted at the cold zone, kJ/mol | -741.60 | -941.09 | -2,741.39 |
| the balance at 100, 200 and 300 ps; the bar 0.1 | 1.728, 1.898, 1.644 | 1.356, 1.311, 1.512 | 0.968, 0.820, 0.789 |
| `I`, kJ/mol/ps | 13.870 ± 3.625 | 12.856 ± 2.879 | 15.089 ± 1.418 |
| `I` of the first half and of the second | 14.339 ± 5.079, 13.401 ± 5.208 | 14.055 ± 4.105, 11.657 ± 4.062 | 14.447 ± 2.038, 15.732 ± 1.984 |
| the halves' difference over `I` at 100, 200 and 300 ps; the bar 0.1 | 0.079, 0.058, 0.068 | 0.201, 0.164, 0.187 | 0.080, 0.059, 0.085 |
| the slope, K/Å | -0.8536 ± 0.0159 | -0.5987 ± 0.0148 | -0.5795 ± 0.0096 |
| the slope over each 100 ps of the read | -0.7800, -0.8643, -0.9173 | -0.4854, -0.6186, -0.6928 | -0.5605, -0.5832, -0.5948 |
| the inner edges of the zones, Å apart | 69.4 | 60.8 | 60.0 |
| `ρ`, molecules/Å³ | 0.02902 | 0.03174 | 0.03112 |
| `c`, kJ/mol/K | 0.07963 | 0.08514 | 0.05660 |
| `α`, Å²/ps | 14.990 ± 3.929 | 16.941 ± 3.819 | 31.517 ± 3.062 |
| at the bins' mean temperature, K | 299.8 | 218.6 | 120.1 |

Each run missed a bar at 100 ps and at 200 ps, was carried on by 100 ps each time and is reported at 300 ps as read, with the bars missed that the row's table names. That is the brief's branch. `α`'s error is `I`'s: 0.261, 0.224 and 0.094 of it, where the slope's is 0.019, 0.025 and 0.017 of it. The brief's section 2 sizes the slope's, at 2%, and gives no size for `I`'s.

**The errors depend on the length of the block.** Both errors take the blocks of 2 ps as independent. Neighbouring blocks of `I` stand against each other, by a correlation of -0.39, -0.27 and -0.38 in the three runs, and those of the slope follow each other, by 0.6 to 0.7. By parts of 20 ps `I`'s error is 1.57, 1.23 and 0.81 kJ/mol/ps, the slope's is 0.032, 0.031 and 0.020 K/Å, and `α`'s is 0.120, 0.109 and 0.066 of it. The liquid's two miss the bar of a tenth by these errors too. The difference of a read's two halves has twice the error of its `I`: 0.23, 0.19 and 0.11 of `I` by the same parts, against the bar of a tenth.

**The reads by spans of 100 ps.** The slope steepened from the first 100 ps of a read to the last, by 0.137 ± 0.080 and 0.207 ± 0.039 K/Å in R4's two runs and by 0.034 ± 0.024 in R5, with errors from parts of 20 ps. By each 100 ps in turn `α` is 16.4 ± 7.2, 14.1 ± 6.6 and 14.6 ± 6.8 Å²/ps in R4's first run, 22.6 ± 8.2, 15.1 ± 6.0 and 14.6 ± 6.1 in its second and 32.9 ± 5.4, 29.8 ± 5.8 and 31.9 ± 4.6 in R5, with errors from the blocks of 2 ps. `α` is formed on the whole read, and no bar of the brief stands on these changes.

**The zones counted heat that the columns did not keep.** Over the 300 ps the two heats sum to 6,838.73, 5,831.47 and 3,570.88 kJ/mol, which is 22.8, 19.4 and 11.9 kJ/mol a ps. The column's energy moved by 299.5 ± 99.4, 147.9 ± 81.9 and -37.4 ± 43.0 kJ/mol, the mean of the read's last 100 ps less that of its first 100 ps, with errors from parts of 20 ps. That is at most 4.4% of the heats' sum. Over the second 100 ps of the read at 330 and 270 K the count of the zone at 270 K rose from -189.65 to -138.84 kJ/mol: by its count the cold zone gave heat to the column over that span. The hold took 2.9, 2.4 and 1.6 kJ/mol out. The step's own drift is -0.26 kJ/mol a ps at 1,200 molecules and 300 K by the brief's scratch reading (`briefs/BENCH.md`, section 2).

**An inference on it, with its basis.** At `τ = DT` a zone counts more heat than the column keeps of it. `$m_step` is one leapfrog step: it leaves each velocity half a step behind the places at which it then forms the forces (`src_s5/99_water5.wat:2314-2319`, done at lines 2352 to 2594). `$k_zone_step` forms `λ` from the zone's temperature after the step, multiplies those velocities by `λ` and adds `ke·(λ² - 1)` to the zone's heat (`src_s5k/9i_bench5.wat:505-529`). The energy the steps keep is the potential energy at the places and the kinetic energy of the velocities carried half a step on to them. By the leapfrog's own sums a reset changes that energy by the count and by `½·DT·(λ - 1)·P` more, `P` the power of the new forces on the zone's molecules at their velocities before the reset. At `τ = DT`, `λ²` is the set temperature over the zone's, under 1 after a step that heated the zone and over 1 after one that cooled it. The new forces are one step of 2.5 fs on, and their power has the same sign on average, so the term is under 0 on average. The count then stands over the energy kept, at the hot zone and at the cold one. An excess equal at the two zones leaves `I` as it is, and an unequal one stays in `I` by half its difference. No file of the tree reads the term's size, or whether it is equal at the two.

**The fronts (R6).** Each run is one column of 8 cells, 960 molecules. The five are one and the same column for their first 60 ps, the settle and the melt of the ends, with the same energies block by block in the five files, and they part when the column is brought to `T`. After its settle 14 Å at each end were held at 300 K and the rest at 100 K for 20 ps. The share of molecules with four neighbours then read 1.00 in layers 7 to 11 of 16 and 0.16 to 0.63 in the four layers at each end. The whole column was brought to `T` in 10 ps, and after a wait of 200 ps at `T` it was read in windows of 100 ps. The words are the measuring program's:

- An oxygen *stayed* over a window when it ended within 1.0 Å of where it began, the mean travel of the middle two cells' 240 oxygens taken off. `N_s` is the count of the 960 that stayed.
- `p_s` is the middle two cells' share that stayed, its mean over the run's windows. `p_f` is the share that stays of R8's liquid at the same temperature.
- The ice is `(N_s - p_f·960)/(p_s - p_f)`, and `R` is minus the slope of its least-squares line over the windows: the molecules the two fronts melt a ns.
- A run is *left out* when `p_s` is under a half, the middle being no ice then, or when the least-squares line through the middle two cells' counts falls over the run by more than 3 of the 240 and three of the fall's own errors together, the middle melting then.
- *The bound* on `T_m` is the lowest `T` whose run stands and whose `R` is over three of its errors. The brief's line for R7 names the lowest `T` whose `R` is over three of its errors and has no word on a run left out. `read` prints `R` at 4.2 and 3.1 of its errors at 172 and 180 K, both left out, and forms no bound from them.

| `T`, K | of the middle two cells' 240, the count that stayed, window by window |
|---|---|
| 172 | 121, 63, 80, 27, 22, 8, 29, 22, 19, 28 |
| 176 | 11, 12, 14, 9, 11, 10, 11, 9, 10, 14, 14, 9, 11, 2, 5, 16, 5, 12, 17, 4, 7, 8, 5, 4, 8 |
| 180 | 5, 14, 14, 5, 7, 6, 5, 5, 6, 1 |
| 184 | 4, 3, 3, 3, 2, 6, 6, 4, 4, 2, 0, 3, 3, 4, 4, 4, 4, 2, 2, 2, 2, 2, 1, 1, 4 |
| 188 | 4, 3, 4, 1, 5, 0, 2, 2, 2, 0, 3, 3, 2, 2, 1, 1, 3, 1, 3, 2, 0, 1, 2, 5, 4 |

The errors of the means are the windows', and those of the fall and of `E`'s slope are from the scatter about their lines.

| `T`, K | read, ps | that count's mean | the same share of R8's liquid, of 240 | the fall of the count's line over the run | `p_s` | `E`'s slope, kJ/mol a ns |
|---|---|---|---|---|---|---|
| 172 | 1,000 | 41.9 ± 11.2 | 10.1 ± 1.3 | 78.7 ± 24.5 | 0.1746 | 337.2 ± 48.0 |
| 176 | 2,500 | 9.5 ± 0.8 | 13.9 ± 2.2 | 5.3 ± 2.4 | 0.0397 | -7.6 ± 18.7 |
| 180 | 1,000 | 6.8 ± 1.3 | 4.2 ± 1.0 | 7.5 ± 3.4 | 0.0283 | 10.3 ± 50.2 |
| 184 | 2,500 | 3.0 ± 0.3 | 2.3 ± 0.7 | 1.8 ± 0.9 | 0.0125 | 3.7 ± 14.3 |
| 188 | 2,500 | 2.2 ± 0.3 | 2.5 ± 1.7 | 0.4 ± 1.0 | 0.0093 | -11.7 ± 13.5 |

`E`'s slope and the share of molecules with four neighbours within 3.3 Å are the brief's two other readings of the same motion. Each cell gives the mean of the readings, one every 2 ps, of the share in layers 7 to 10 of 16, the heights of the middle two cells, and of the share in the eight layers at the ends:

| `T`, K | the wait's first 10 ps | the wait's last 20 ps | the last window |
|---|---|---|---|
| 172 | 0.91 and 0.59 | 0.81 and 0.66 | 0.67 and 0.64 |
| 176 | 0.90 and 0.60 | 0.71 and 0.61 | 0.65 and 0.63 |
| 180 | 0.86 and 0.55 | 0.60 and 0.63 | 0.62 and 0.60 |
| 184 | 0.89 and 0.58 | 0.60 and 0.56 | 0.60 and 0.60 |
| 188 | 0.89 and 0.55 | 0.62 and 0.58 | 0.58 and 0.59 |

**What the five runs show.** At 176, 180, 184 and 188 K the middle two cells kept 0 to 17 of their 240 in every window, the first included, and the mean count stands from 4.3 under the liquid's to 2.6 over it. At 172 K they kept 121 in the first window and 28 in the last, where the liquid's share is 10.1, and the column's energy rose by 337.2 ± 48.0 kJ/mol a ns. At 176 to 188 K the share of four neighbours at the middle's height fell within the wait and read 0.60 to 0.71 over its last 20 ps, where the ends read 0.56 to 0.63. At 172 K it read 0.81 over those 20 ps, where the ends read 0.66, and 0.65 to 0.67 from the fourth window on. By the program's measure no run holds an ice middle through its read, so no front between ice and liquid is read.

**Why every run is left out.** `p_s` is under a half in all five. At 172 K the second clause holds too: the count's line falls by 78.7, and 3 with three of its errors is 76.5. The rule as the brief first wrote it takes `p_s` as 1 and leaves a run out when a window's middle two cells lose more than 3 of their 240. The least they keep in a window is 8, 2, 1, 0 and 0 at the five temperatures, so that rule leaves out all five as well. By it `R` reads 190.8 ± 45.9, 1.4 ± 3.3, 11.0 ± 3.5, 1.2 ± 1.1 and 0.4 ± 0.9 molecules a ns.

**What was carried on.** The runs at 176, 184 and 188 K were carried on to 2,500 ps read, the slope of `N_s` being under three of its errors at every look. The runs at 172 and 180 K stopped at 1,000 ps, where `N_s` fell by 182.8 ± 44.0 and 10.8 ± 3.4 a ns, over three of its errors in each.

**The `R` that `read` prints for a run left out is no front's rate.** It is the fall of `N_s` over `p_s - p_f`. That divisor is 0.1325, -0.0180, 0.0108, 0.0031 and -0.0011 at the five temperatures, where an ice that keeps nine tenths gives 0.84 to 0.89. A divisor under 0 turns the sign of `R` and of its error, as in the print's -74.2 ± -172.9 molecules a ns at 176 K.

**The liquid beside the fronts (R8).** For each temperature one column of 5 cells was melted, held at `T` for 200 ps and read for 400 ps in two halves. The five start from one melt, that of R3's column of 5 cells. `D` is a quarter of the slope of the mean square travel in the plane, for the oxygens that start in the slab's middle half, and its error is half the two halves' difference. `p_f` is the mean of four windows of 100 ps, and its error is their standard error. `E`'s slope and its error are the least-squares line's through ten parts of the read.

| `T`, K | `D` of the halves, Å²/ps | `D`, Å²/ps | `D` before any run | `p_f` | `E`'s slope, kJ/mol a ns |
|---|---|---|---|---|---|
| 172 | 0.01455, 0.01646 | 0.01551 ± 0.00095 | 0.021 | 0.0421 ± 0.0054 | 92.8 ± 88.3 |
| 176 | 0.01388, 0.01634 | 0.01511 ± 0.00123 | | 0.0577 ± 0.0093 | -90.8 ± 138.7 |
| 180 | 0.02491, 0.02506 | 0.02499 ± 0.00007 | 0.034 | 0.0175 ± 0.0043 | -187.5 ± 108.4 |
| 184 | 0.03591, 0.03525 | 0.03558 ± 0.00033 | | 0.0094 ± 0.0029 | -59.7 ± 62.9 |
| 188 | 0.05396, 0.04674 | 0.05035 ± 0.00361 | 0.054 | 0.0104 ± 0.0071 | -105.4 ± 131.9 |

**The row beside real water's**, as `read.txt` prints it:

```
the row            the model's            WATER's
alpha_s (A^2/ps)   31.51727 +- 3.06215    115
alpha_l (A^2/ps)   16.94130 +- 3.81899    14
ell (kJ/mol)       not read               6
c_s (kJ/mol/K)     0.05660 +- 0.00103     0.0375
c_l (kJ/mol/K)     0.08288 +- 0.00053     0.075
T_m (K)            not read               273
R10 not run: the row is not whole
bars: 17 of 25 held
```

WATER is the clock's declared row, real water's values near melting in round numbers (`briefs/CLOCK.md`). The model's four are the kernel's water law's at zero pressure, each at the temperature it was read at. The ice's two are of ice strained 1% each way across, because one side of the column serves x and y (`briefs/BENCH.md`, section 3). The print does not name the bars: `alpha_s` and `alpha_l` stand in it with bars missed, the balance in both and the halves and the error too in `alpha_l`. The row is not whole, and neither the page nor the clock takes it. The program's note on R7 says that the row carries the bound alone, and `row.json` holds `"bound": null`.

## What the build added to its brief

Each is written into `briefs/BENCH.md` in place.

1. K5 and K6 read the ends: a molecule's own height is made one zone's `hi`, the next zone's `lo` and the top of four bins, and the gate counts who is inside by its own arithmetic. `k_reset` is read after each of four scripts. Before them two planted faults had no test.
2. K10 stops early when the column's energy after `col10` is not under -40 kJ/mol a molecule; the unplanted module reads -43.30. A column that a planted fault has blown apart is red there, and no longer runs 1,600 steps at the constraint's cap of 200 sweeps.
3. The cost is read in four turns of 50 steps of each kind, in processor seconds, and K9 reads the median of the five processes' ratios.
4. The ice table's data segment stands at a literal address, 0x49B2000, which the module's text needs.

## What the build changed after its first run

Each is written into `briefs/BENCH.md` in place.

1. R1 was run again by new lines after its first reading ("R1 as read"): seven sides from 21.0 Å in place of five from 21.6 Å, 40 ps at 100 K before the first read, and 10 ps and 20 ps in place of 4 ps and 6 ps. R2, R5 and R6, the other parts that read ice, have those 40 ps too.
2. R2 runs four layings of each column and takes its errors from their spread, because one settled column's energy differs from the next by more than its blocks say. Its first lines had one laying and the blocks' errors. The new lines were written 25 s after R2's first columns started and before any of them was read (`6b9362b6`).
3. R6 reads the ice's own share that stays on the middle two cells, because a scratch run (`s10_stay.mjs`) reads a tenth of the ice more than 1 Å from its places at 172 K after 2 to 14 ps. It leaves a run out by that share or by the fall of the middle's count. Its first lines took the share as 1 and left a run out when a window's middle two cells lose more than 3 of their 240. The new lines are in `6b9362b6`, made while R3 to R8 were running. `read` prints both, and both leave out all five runs.
4. The same commit writes out the melt's run-on, the settled read, each part's errors and fits, and R10's script. `row5k.mjs` was written again for these lines, and the first program is in history at `3f0218ca`. A trial of every part of that first program at a two-hundredth of its times ran each through to its file; no number of the trial is kept.

No estimate, no bar and no branch of the brief's section 6 changed.

## Not built and not measured

1. R7, the melting temperature, has no estimate and no bound. Both are formed from the runs of R6 that stand, and none stands.
2. R9, the heat of melting, is not read. It is `e_l - e_s` at `T_m`'s estimate and at its bound, and there is neither.
3. R10, the clock's front on the row, is not run: the row is not whole. Its part of the program is written, and on WATER it reads the clock gate's own numbers, `λ` 0.2363438 and 0.0538 composites at the most.
4. The bars of R7, R9 and R10 and the third bar of R6 are not formed. `engine/kernel/row5k.mjs` holds each part as the brief's B12 writes it. R1 to R6 and R8 are its units, and its `read` holds R7, R9, the row and R10.
5. `PRIOR_ART.md` carries no credit for the bench's methods; the brief's section 2 names them.

## Not claimed

- Any number of the kernel's own water but those read here. Its melting temperature, a bound on it, its heat of melting and the rate of a melting front are not read.
- That 21.657 Å is where ice without ends has its lowest energy, or where a column of five cells has. It is the lowest point of a parabola through three columns of five cells with two free ends, one laying a side. The column laid at `side*` reads a higher energy than those at 21.6 and 21.9 Å, and the error holds no spread between layings.
- What the brief wrote before the runs stands (`briefs/BENCH.md`, section 6): the row is the kernel's water law's, a fitted model of 1983 cut at 6 Å, not real water's and not a law derived from the walk.
- That the numbers hold outside what was run. The law is cut at 6 Å by shifted force. Every number is at zero pressure, and nothing here measures steam. The columns of R2 to R8 are 21.66 Å across at every temperature, with two free ends, and are stepped by 2.5 fs. Their ice is strained 1% each way across. The heat capacities stand on columns of 600 and 1,200 molecules, the diffusivities on 1,200, the fronts' runs on 960 and the liquid beside them on 600, at the temperatures and over the times that "The row as read" names.
- That `α_s` is the bulk's, or a bound on it. It is the column's own path's, which the brief names a lower bound of the bulk's. R5's heats miss their balance by 0.789 of `I`, and no file reads how much of that stands in `I`.
- That the liquid's column was steady over its two reads. At 218.6 K the slope of the bins steepened from the first 100 ps to the last by 0.207 ± 0.039 K/Å, with the error from parts of 20 ps, and `α_l` is 22.6 ± 8.2 Å²/ps by the first 100 ps and 14.6 ± 6.1 by the last. It is formed on the whole 300 ps.
- That the errors of `α_s` and `α_l` hold what the heats' imbalance does to them. They hold the blocks' scatter of `I` and of the slope and the heat capacity's error, and the imbalance's share is not read. By the hot zone's heat alone `α` is 27.3, 29.7 and 43.9 Å²/ps at 299.8, 218.6 and 120.1 K, and by the cold zone's alone 2.7, 4.1 and 19.1.
- That `c_l`'s error holds the spread between layings, which sets `c_s`'s. One column of each size was run for the liquid, and the halves of its reads stand 0.0025 kJ/mol/K apart.
- That the liquid was at rest where `c_l` is read. The test the brief puts on 180 K alone passes at 200, 220, 260 and 300 K in 2 of 8 reads, and no bar stands on it there.
- That the errors of `α_s`, `α_l`, `D`, `p_s` and `p_f` hold the spread between columns. Each is read on one column at a temperature. `D`'s error is half the difference of its read's two halves, 0.00007 Å²/ps at 180 K.
- That the five runs of R6 are five starts, or R8's five. R6's files hold the same numbers until the column is brought to `T`, and R8's until the melt ends, so each five are one column up to there. R8's melt is R3's of 5 cells, and R4's is R3's of 10.
- Where the model's ice melts. The five runs show what the middle two cells of a column of 8 cells with melted ends did at 172 to 188 K over the times read, and nothing is said of any other temperature.
- The cost is one rented machine's on one day, and its five ratios spread wider than its margin under the bar.
- The CI gate reads nine of the ten tests on the committed modules. K9, the cost, is a quiet-machine run that no CI gate times.
- No CI gate reads the units' files or the row.
- The planted faults were run once.

## The research lead's

A first measurement that misses its bar is a finding and goes to the research lead (`BUILD_MODE.md`, section 8). The choices below stand in no order, and none is taken here.

1. **The heats do not balance (R4, R5).** The bar is a tenth, and the three runs read 1.64, 1.51 and 0.79 at 300 ps. The brief's branch carries a run on, and from 100 ps to 300 ps the balance moved from 1.73, 1.36 and 0.97 to those. The cause is the zones' reset at every step: with both zones of a column of this ice at 150 K the column does not keep 14.68 ± 0.05 kJ/mol/ps of what they give, and with a reset over 0.2 ps 0.01 ± 0.01 (`s5y_runs/trial/phases.txt`). Open: the diffusivities as read, with the bar named as missed; the zones at a `τ` longer than `DT`, which `k_zone` takes; a count of the heat a column keeps, which changes the bench's text with its referee, its pins and its planted faults.
2. **`α_l`'s error is over its bar, and at 218.6 K its two halves miss theirs (R4).** The error is 0.262 of `α_l` at 299.8 K and 0.225 at 218.6 K against a tenth, down from 0.442 and 0.364 at 100 ps by the same branch. By parts of 20 ps it is 0.120 and 0.109. At 218.6 K the halves' `I` stand 0.187 of `I` apart, which is 2.4 ± 5.8 kJ/mol/ps by the blocks of 2 ps and 2.4 ± 2.5 by parts of 20 ps, against a bar of a tenth of `I`. At 218.6 K the slope of the bins steepened through the read. Open: a read past the brief's 300 ps, more columns, the errors formed on parts longer than 2 ps, or the number as read.
3. **By the program's measure no ice middle holds through a read from 172 to 188 K (R6).** Two bars are missed. One asks for four or more of the five `R` over three of their errors, and no run stands. The other asks that no run be left out below 184 K, and the runs at 172, 176 and 180 K are left out. The brief's branch carried the runs at 176, 184 and 188 K on to 2,500 ps, and they are left out too. Open: temperatures under 172 K, another column or another way to melt its ends, another distance or time for a molecule that stayed, another reading of the melting temperature, or a row without it. The brief's scratch runs read a column of ice that holds at 160 K over 60 ps and one that melts inside at 188 K (section 2), and its section 3 names a lower bound by growth as a measurement of its own.
4. **The brief has no branch for a row with no bound (R6, R7).** Its branch says that the row carries the bound alone, and by the program the five runs give none. Its line for the bound does not say whether a run left out gives one, and `R` is over three of its errors at 172 and 180 K. Open: which runs form the bound, and what R7, R9 and R10 read without one.
5. **Estimates are missed whose bars are held (R1, R3, R8).** The side is 21.657 ± 0.007 Å against 22.0 to 22.5 Å, and the rise is 6.6% over the ideal ratio's against 2%. `c_l` is 0.0829 ± 0.0005 kJ/mol/K against 0.088. `D` is 0.0155 ± 0.0010, 0.0250 ± 0.0001 and 0.0503 ± 0.0036 Å²/ps at 172, 180 and 188 K against 0.021, 0.034 and 0.054, on which the brief's rates for the fronts stand. `p_f` is 0.042 ± 0.005 at 172 K and 0.058 ± 0.009 at 176 K against the brief's 0.03 to 0.01 from 172 to 188 K. Open: whether the brief's sizing is formed again on the numbers read.
6. Whether the page's cube takes the kernel's own row once it is measured. The page's defaults are real water's.
