# S5k results: the bench is built, and the kernel's own row is not measured

Built in build mode from its brief, `engine/kernel/briefs/BENCH.md`; no stake. The bench module `engine/kernel/kernel_s5k.wasm` (`build_s5k.sh`; 122,610 bytes, sha256 `03e34bb347d318cd2760048b362c3b9cbad03c17392ac8eec241e9e2a5121929`, 0 imports, 1,180 pages, 142 exports) is ten fragments: seven the older modules own, unchanged (S5's water and its two tables, the fold, the clock, the reader of the phases and the flow), a memory fragment, one fragment typed by hand, `src_s5k/9i_bench5.wat`, of 26 functions in 646 lines, and the ice table `src_s5k/9j_table5k.wat`, which `pin5k.rs` writes. The work stopped on the research lead's word of 2026-12-25 with the bench built and one of its ten measurements read. This record says what is read and what is not.

## The finding

**The bench is built. The six numbers it was built to measure are not measured.** The bench lays the kernel's own molecules as a column of ice, 5 by 3 cells across and 1 to 10 cells up, holds layers of it at set temperatures, counts the heat each layer takes and reads the temperature in bins along the column. Of the brief's ten measurements one is read: R1, the lattice. The heat capacities of the ice and of the liquid, their two diffusivities of heat, the melting temperature and the heat of melting of the kernel's own water are not measured, and the clock has not run on them. The page runs on real water's row, as before.

**The kernel equals the referee by bits** at each of the 110 call records of the six scripts and at the six last states. A call record is the call's return, the refusal's code and the two counts of refusals, the digest of the state and the digest of the bench, the two energies, the four zones' heats and the energy the hold took; a last state is the column, every zone, and every bin. With every `k_steps(n)` taken as n calls of `k_steps(1)`, the places, the velocities, the header, the bench's words and the bins are at each of 130 steps those of a twin stepped by the older `m_advance(1)` with the bench's work done by the gate's own arithmetic, by bits. Nothing below the bench moved: the flow's own gate on this module reads its F1 and F3 to F12 green, and in each script the clock's, the phases' and the flow's regions are after the last call what they were after the boot.

**Every planted fault is caught**: 35 of 35, each of them by a test other than the comparison of bits, and six of them by no comparison of bits at all. Two faults of the list had no test when the gate was first written: a zone's upper end taken as inside the zone, and `k_reset` leaving the bins. Each was a missing test, and a test of the ends and a check of `k_reset` were added before the faults were run.

**A step with the bench's work costs 1.047 and 1.024 of the bare step** in two runs, each the median of five processes, against a bar of 1.05 and the brief's estimate of 1.01. In each run the five ratios spread wider than the margin under the bar: 0.965 to 1.099, and 0.957 to 1.158.

**R1, the lattice, is read, and it is off the brief's estimate.** A column of five cells has its lowest energy at a side of 21.647 Å, where the brief wrote 22.0 to 22.5 Å before the run. At that side its cells stand 7.989 Å apart along the column, 1.065 of `side*·√3/5`, where the brief wrote within 2%. R1's bar is held: the lowest point of the parabola through the three lowest sides lies inside the sides tried. The lowest side tried, 21.6 Å, read the lowest energy of the five; a scratch run after it reads a column of five at 21.3 Å 0.063 kJ/mol a molecule over 21.6's, so a higher energy is read on each side of the lowest point. Nothing was run again, and no later part was read.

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

`node row5k.mjs R1`, once on 2026-12-25 (`s5k_runs/out/R1.log`, `R1.json`). A column of five cells is laid at each side with `rise = side·√3/5` and 40 Å of room past each end, held, with the bath at 60 K and a time of 0.5 ps: 4 ps, then the mean energy of 6 ps in three blocks.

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

**A scratch run after it** (`s5k_runs/scratch/s10_bulk.mjs`, `out/bulk60.txt`; no reading of the brief) laid columns of five and of ten cells at six sides at 60 K, 6 ps and then 6 ps read. The column of five reads -42.893, -42.956, -42.945, -42.896, -42.815 and -42.722 kJ/mol a molecule at 21.3, 21.6, 21.9, 22.2, 22.5 and 22.8 Å, lowest at 21.6 Å as R1 reads it. The two columns' difference over 600 molecules, the part without the two ends, reads -43.824, -43.898, -43.914, -43.861, -43.771 and -43.643, lowest at 21.9 Å. The rise a column takes falls from 1.10 of `side·√3/5` at 21.3 Å to 0.96 at 22.8 Å. The energy of the columns of ten was falling while it was read, by up to 37 kJ/mol between the two halves of a read, so the run points at the two ends and measures nothing.

## What the build added to its brief

Each is written into `briefs/BENCH.md` in place.

1. K5 and K6 read the ends: a molecule's own height is made one zone's `hi`, the next zone's `lo` and the top of four bins, and the gate counts who is inside by its own arithmetic. `k_reset` is read after each of four scripts. Before them two planted faults had no test.
2. K10 stops early when the column's energy after `col10` is not under -40 kJ/mol a molecule; the unplanted module reads -43.30. A column that a planted fault has blown apart is red there, and no longer runs 1,600 steps at the constraint's cap of 200 sweeps.
3. The cost is read in four turns of 50 steps of each kind, in processor seconds, and K9 reads the median of the five processes' ratios.
4. The ice table's data segment stands at a literal address, 0x49B2000, which the module's text needs.

## Not built and not measured

1. R2 to R9 are not run. `engine/kernel/row5k.mjs` holds each part as the brief's B12 writes it. A trial of every part at a two-hundredth of its times ran each through to its file; no number of the trial is kept.
2. R10, the clock's front on the row, is not written.
3. The row, and `row5k.mjs read` on it, are not made.
4. `PRIOR_ART.md` carries no credit for the bench's methods; the brief's section 2 names them.
5. The brief counts about 4.6 million steps for R2 to R9, on columns of 600 to 1,200 molecules.

## Not claimed

- Any number of the kernel's own water but R1's two. The six of the row are not measured.
- That 21.647 Å is where ice without ends has its lowest energy. R1 reads a column of five cells with two free ends, and the scratch run after it puts the lowest energy of the part without ends at a larger side.
- What the brief wrote before the runs stands (`briefs/BENCH.md`, section 6): the row is the kernel's water law's, a fitted model of 1983 cut at 6 Å, not real water's and not a law derived from the walk.
- The cost is one rented machine's on one day, and its five ratios spread wider than its margin under the bar.
- The CI gate reads nine of the ten tests on the committed modules. K9, the cost, is a quiet-machine run that no CI gate times.
- The planted faults were run once.

## The research lead's

- Whether the measurements run on as the brief writes them, R2 next at `side*` 21.647 Å and `rise*` 7.989 Å, or R1 is read again first on the part without ends. R1's bar is held and its estimate is missed.
- Whether the page's cube takes the kernel's own row once it is measured. The page's defaults are real water's.
