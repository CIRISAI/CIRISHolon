# S5f results: the flow, water moved between composites in whole numbers

Built in build mode from its brief, `engine/kernel/briefs/FLOW.md`; no stake. The flow module `engine/kernel/kernel_s5f.wasm` (`build_s5f.sh`; 117,268 bytes, sha256 `22e72426dcba35b926616f35099651bbd07112cba21f41326d3ead4e912bda76`, 0 imports, 1,179 pages) is eight fragments: six the older modules own, unchanged (S5's water and its two tables, the fold, the clock and the reader of the phases), a memory fragment, and one fragment typed by hand, `src_s5f/9f_flow5.wat`, of 56 functions in 3,185 lines. It is 23,234 bytes over `kernel_s5p.wasm` and exports the phases' 107 names and 21 of its own. Its one input is the phases' sheet, `engine/kernel/sheet5.bin`. A composite's temperature, pressure and phases come from the phases' reader, its text unchanged (`S5P_RESULTS.md`): a full composite's from its volume and its energy, and a composite the water fills in part from the medium's pressure and its enthalpy.

## The finding

**Water moves as whole numbers and the ledgers close to 0.** A composite's mass and energy and each face's momentum are 64-bit integers. Every change takes one integer from one place and puts it in another, or books it to one of 33 named accounts. The referee sums five ledgers in 128 bits, of mass, of energy and of the three momenta, after each of 12,352,826 calls of 37 scripts: each is 0. The gate sums them again from the module's memory in its own integers at 43,988 readings: each is 0. Two of the scripts drive a store past 2^53, where the JavaScript run that came before the referee held its integers in doubles and opened its ledgers; on 64-bit integers they close.

**The kernel equals the referee by bits** at each of the 354 records of the 37 scripts, the pumped column's 12.2 million ticks among them. A record is the digest, the time's bits, five counts, the 33 accounts, the five ledgers and a hash of every kept array; the 26 short scripts and `refuse` carry a chain over every call's return as well. Nothing below the flow moved: the phases' own gate on this module, with no box laid, reads its P1 to P6 green.

**The scenes are water's.** A pool of 300 K at rest holds no momentum on a level face and stays within 1.14e-12 K. A pool pushed for 8 s swings with a period of 45.188 s at 9 composites a side and 45.470 s at 15, against the wave theory's 45.663 s: 1.04% and 0.42% under. Under a top held at 213 K the pool freezes from the top down, all ice at 120 s, and over a floor at 640 K the ice melts from below, none left at 210 s. Over a floor at 640 K steam forms and stands above the pool, and the lid returns 3.11% of the water. With the medium at 0.006 atmospheres and the faces at 273.16 K, ice, water and steam stand in one box, every composite within 0.183 K of the triple point. At 12,000 atmospheres the pool turns to ice VI and at 50,000 atmospheres to ice VII; at 260 atmospheres and 665 K one fluid fills every composite. A column of 9 cm whose vapour is let out to 300 Pa boils until it freezes, through in 36 s, with 16.26% of its water gone against a heat balance of 16.25%.

**Every planted fault is caught**: 68 of 68, and 55 of them by a test other than the comparison of bits. The first run of the faults left five uncaught. Each was a missing test; three short scripts and three calls of `refuse` were added, and the pins were written again once.

**At 27 composites a side the kernel keeps up with the water in two of nine scripts, and at 18 a side in all nine.** At 27, still water and waves run in 0.67 to 0.76 of the water's time. Freezing, boiling, the triple point, ice VI, ice VII, the one fluid and the thaw run over it: 1.04 to 2.01 times over the whole script, and up to 2.95 times in the worst ten seconds, ice VII's. F14 is red, and its bar stays where the brief set it. The same seven were over in each of five runs, though the host's own speed moved by up to a half between them. A script's cost goes as the fourth power of the side: at 18 a side every script runs under the water's time in every ten seconds, the worst at 0.585, and at 21 a side all but ice VII's worst ten seconds.

## The tests

`node gate5f.mjs`, twice on 2026-12-24 on a machine with nothing else of the session running: F1 to F13 green and F14 red in both, with every test line and read line of F1 to F13 equal but one time. F0 is `cargo test --release -p holon-kernel-ref --test kernel5f_ref`, 7 of 7 in 134 s. The five older modules are the bytes `S5P_RESULTS.md` was read on.

| test | reading |
|---|---|
| F0 the referee | 7 of 7: `pins5f.json` and `pins5p.json`, written again, are byte-unchanged (3,493,820 bytes); the five ledgers are 0 after each of 12,352,826 calls of 37 scripts, 12,342,912 ticks at their ends, `off5` and `clip5` with them; the digest and the ticks at each of 335 records of 35 scripts are `ref5f.json`'s; no kept number is a NaN after any of 12,352,159 calls; `refuse`: 74 calls, 57 refused, each with the brief's return and code, and the 31 refused with a box laid leave the digest, the state hash, the counts and the ledgers as they were; the ten scenes end at the brief's ticks; the referee's four planted faults are caught |
| F1 bits | `kernel_s5f.wasm` gives the referee's record in full at each of the 354 records of the 37 scripts (12,352,826 calls), the chain at every record of the 26 short scripts and of `refuse`, and `refuse`'s 74 answers |
| F2 nothing moved | the five older modules and the eleven fragments they are built from are the bytes `pins5f.sha256` lists, 14 of the sixteen in `pins5p.sha256` too with the same sha256; `gate5p.mjs --no-cost` on `kernel_s5f.wasm`, with no box laid, reads P1 to P6 green; in each of the 37 scripts the memory below 0x4110000 is, after the last call, what it was after the boot but for the reader's words at 0x23B0000; no byte of the flow's words past offset 1,587 is set; no entry of a kept array past the box's is set |
| F3 the ledgers | the five ledgers summed by the gate from memory are each 0, and `f_book` reads the same, at 43,988 readings: after each of the 43,864 calls of the 26 short scripts, after every call of `refuse` with a box laid, and at every record of the 10 scenes |
| F4 rest | `rest9`: no level face holds momentum; no z face holds more than 1 unit (bar 2); a full composite's pressure is the weight above it within 8.48e-13 (bar 1e-10); every composite within 1.14e-12 K of 300 K (bar 1e-6) |
| F5 waves | `wave9`: 5 periods, their mean 45.188 s against the wave theory's 45.663 s, 1.04% under (bar 6.09%); every period from 45.165 s to 45.216 s; the first swing 10.321 m against the push's 10.372 m, 0.49% under; the sixth swing 0.809 of the first (bar a half); 299.484 K to 300.143 K. `wave15`: 5 periods, their mean 45.470 s, 0.42% under (bar 2.19%); 45.375 s to 45.544 s; the first swing 10.363 m, 0.08% under; the sixth 0.861; 299.552 K to 300.102 K |
| F6 freeze and melt | `freeze9`: the ice is 36.70%, 59.06%, 80.20% and 100.00% of the water at 30, 60, 90 and 120 s, from the top down, 218.90 K to 263.66 K at 120 s; over the floor at 640 K it is 37.36%, 10.75% and 0.00% at 150, 180 and 210 s, from below; the only ice is phase 2, ice Ih; no steam at any record |
| F7 boil | `boil9`: steam is 0.47%, 0.76% and 1.04% of the water at 90, 120 and 150 s; layers from the sixth up hold it at each (4, 4 and 3 of them); the lid has returned 3.11% of the water (bar 1% to 10%); no ice; the warmest composite 578.2 K, 577.0 K and 574.2 K, under the floor's 640 K |
| F8 the triple point | `triple9`: the medium at 607.95 Pa; at 90 s the top layer is 26% ice and 74% steam by mass over five layers with neither; at 150 s 28 composites hold ice, 93 are mostly steam and 324 are liquid alone, every composite within 0.183 K of 273.16 K (bar 0.2 K) |
| F9 dense ices, one fluid | `ice6_9`: the medium at 1,215,900,000 Pa; the ice 1.79%, 21.08%, 52.25%, 79.46%, 95.04% and 100.00% over six records; the only ice is phase 4, ice VI; 310.00 K to 310.95 K. `ice7_9`: the medium at 5,066,250,000 Pa; 93.97% ice at 60 s and 100.00% at 150 s; the only ice is phase 5, ice VII; 449.981 K to 450.011 K. `sc9`: the medium at 26,344,500 Pa; steam over the liquid at 60 s, 0.23%; from 90 s all 729 composites full, one phase in each; 664.49 K to 668.31 K, 438.4 to 547.3 kg/m³ |
| F10 the pump | `pump`: the medium at 300 Pa; the ice 37.58%, 84.24% and 100.00% at 12, 24 and 36 s; 264.80 K to 264.84 K at 36 s; no heat through any face; the water gone 16.26% at 36 s against the heat balance's 16.25% (bar a tenth of it) |
| F11 kept and clean | 71 of 71 readings: in every scene but `pump` no water leaves and the water emptied is 6.3e-8 of the pool at most (bar 1e-6); in every scene `off`, `isoFail` and `bad` are 0 |
| F12 the refusals | `refuse`: 74 calls, 57 refused, each with B13's return and code; the 31 refused with a state held, the tall box's pool among them, leave the digest, the 36 kept arrays and every word of the flow but `frefusals`, `fwhy` and the pool's column as they were |
| F13 regime | no imports; the validator passes with relaxed-simd, bulk-memory, threads and reference-types off; memory `1179 1179`; the 61 bases are B1's, their regions disjoint and inside the memory; 128 exports, the phases' 107 and §1's 21 |
| F14 cost | red in both runs: `rest9` and `wave9` under the water's time, the other seven over it (the table below) |

Reported with the gate: F1 to F13 without the phases' run take 95 to 107 s by the wall clock, the pumped column 47 s of it and `wave15` 24 s; the phases' gate on this module 85 and 89 s; the cost's three processes 815 and 820 s. The times are one rented machine's on one day.

## The cost

The bar is the brief's: at 27 composites a side, in each of nine scripts, the host's seconds are at most the water's, over the whole script and in every window of 10 s of the water. The host's seconds are the process's own processor time. The gate times three scripts at once in three processes; still water timed alone reads 277.6 ns a composite a tick, and beside two others 276.4 and 288.7.

| script | ticks in 150 s of the water | run 1: whole script, worst window | run 2 | ns a composite a tick | under the water's time |
|---|---|---|---|---|---|
| `rest9`, still water | 18,596 | 0.674, 0.753 | 0.704, 0.791 | 276.35, 288.67 | yes |
| `wave9`, waves | 18,651 | 0.764, 0.874 | 0.710, 0.856 | 312.02, 290.16 | yes |
| `triple9`, the triple point | 17,026 | 1.044, 1.236 | 1.116, 1.360 | 467.44, 499.54 | no |
| `sc9`, the one fluid | 12,127 | 1.186, 2.274 | 1.219, 2.467 | 745.48, 766.16 | no |
| `boil9`, boiling | 18,287 | 1.274, 1.573 | 1.167, 1.443 | 531.07, 486.40 | no |
| `thaw`, ice over a hot floor | 24,207 | 1.437, 1.889 | 1.393, 1.922 | 452.53, 438.59 | no |
| `ice6_9`, ice VI | 38,932 | 1.603, 2.038 | 1.598, 2.083 | 313.80, 312.83 | no |
| `freeze9`, freezing | 36,364 | 1.685, 1.859 | 1.595, 1.854 | 353.13, 334.27 | no |
| `ice7_9`, ice VII | 49,198 | 2.010, 2.868 | 1.982, 2.954 | 311.36, 306.96 | no |

The cost was read five times in all: the gate's two runs above, one run of the cost's program before them, and the two controls of the planted faults. In each of the five, `rest9` and `wave9` are under the water's time in every window and each of the other seven has a window over it. The host's own speed moved between runs, by up to a half for one script. Over the whole script the three scripts nearest the bar read, in the three other runs, 0.92 to 1.22 (boiling), 0.83 to 1.15 (the triple point) and 0.96 to 1.31 (the thaw), with worst windows of 1.20 to 1.58, 1.01 to 1.47 and 1.28 to 1.92; ice VII's worst window read 3.06 to 4.28 there.

Two numbers set a script's ratio: the ticks a second of the water takes, and what a composite's tick costs. Ice VII takes 328 ticks a second, its sound the fastest in the box, at 309 ns a composite; boiling takes 122 at 509 ns. Before any run the brief put a composite's tick in ice VII at 100 to 200 ns against a need of 144.8 ns; it reads 307 to 311 ns.

**What the build did for the cost**, each change keeping every bit of the referee's record: a layer at rest is left out of the tick (the brief's B10a), and `N`, the nearest integer, is one addition where the number is under 2^51. Timed alone over the first ten seconds at 27 a side, three runs each, still water takes 0.64 to 0.65 of the water's time, and 0.86 to 1.09 on the text built with no layer ever at rest (`rest5f.mjs` builds it). Ice VII's first ten seconds read alike on the two, 1.63 to 2.20 and 1.67 to 2.11: that scene's cost is not in its still layers.

**What it did not do.** The brief's two other remedies, one loop for the passes that walk the same arrays and two lanes at a time in the level passes, were not made. A profile of ice VII's first 20 s at 27 a side is flat: the transport takes 20.2% of the processor, the flow's read of a composite 11.6%, the reader of the phases under it 18.2% in all, the level kick 7.8%, `N` 6.3%, and no other function 5%. Real time there needs the tick two to three times cheaper, and no pass is more than a fifth of it.

**The side.** A tick's work goes as the cube of the side and the ticks a second as the side. `step_time5f.mjs --side n`, one run at each side, the three sides at once; with the host's speed moving by up to a half between runs, a reading from 0.67 to 1.5 is not settled by one run:

| side | composites | under the water's time in every window | under over the whole script, over in a window | over |
|---|---|---|---|---|
| 18 | 5,832 | all nine; the worst window 0.585, ice VII's | none | none |
| 21 | 9,261 | eight; the worst window 0.747, ice VI's | ice VII: 0.794 over the script, 1.375 in its worst window | none |
| 24 | 13,824 | still water, waves, the triple point and boiling: worst windows 0.503 to 0.900 | freezing, ice VI, the thaw and the one fluid: 0.641 to 0.941 over the script, 1.183 to 1.317 in the worst window | ice VII: 1.210 and 2.127 |
| 27 | 19,683 | still water and waves | none | the other seven |

A composite's tick on the module costs what it costs the float prototype the page runs: the prototype takes 0.28 µs at 27 a side (the brief's §2) and the module 276 to 766 ns.

## The planted faults

`node plants5f.mjs`: 68 faults, each built into a module of its own and read by the gate. A fault is caught when any test is red. All 68 are caught.

| fault | red |
|---|---|
| the Courant clip at 0.6; a z face at rest between two full composites counted dry; the read's motion with 0.5 on a level face; an open top not seen under a shared composite in flight; steam's speed not capped; a sealed lid venting; the floor's touch with the composite's full height; the hot guard with its sign turned; a layer at rest keeping the old medium's pressure; the layers at rest kept past the tick; `f_pool` keeping the momentum; `f_ticks` with the tick before's `dt`; the digest without the accounts | F1 |
| the pull added on a z face | F1, F3, F4, F5, F6, F7, F8, F9, F10 |
| `IZ` from the level pressure | F1, F3, F4, F5, F8, F9, F11 |
| a layer over the floor's counted still whatever it holds | F1, F3, F5, F6, F7, F8, F9, F10 |
| the donor taken downwind | F1, F3, F5, F9, F11 |
| a pair's heat added to both | F1, F3, F6, F7, F8, F9 |
| the top's touch on an empty top composite | F1, F3, F6, F8, F9 |
| `f_medium` keeping the old `QV` | F1, F3, F8, F9, F10, F11 |
| the carried z momentum not added to its face; a full composite under the medium's pressure kept full though open; `E += QV` left out when a full composite turns shared | F1, F3, F8, F9, F11 |
| the limiter not applied to the energy; x momentum carried with the far face's speed; y momentum carried with the far face's speed; `f_medium` not moving a shared composite's energy | F1, F3, F9, F11 |
| an account's carry dropped | F1, F3, F11 |
| a thin face's momentum dropped and not booked; a wall's carried momentum not booked; `G2` rounded on its own; an emptied composite's energy not booked; `lostE += QV` left out when a full one is found empty; the moved share's momentum not booked at the floor; a push's work not booked; a wall's impulse not booked; a held face keeping its momentum; the damp's energy not booked; a guard counted and no energy moved; a layer at rest with one still layer on each side; the fluxes under a layer at rest not cleared; the walls' impulses of a layer at rest not booked; the impulse of a layer at rest not left for the layer over it; a layer at rest given the heat an earlier tick left; `N` by one addition up to 2^53; `f_pull` not booked; `f_pool` keeping the accounts; `f_book` without the full composites' `QV` | F1, F3 |
| the height left in the energy read | F1, F4, F5, F8, F9 |
| the squeeze term without its linear part | F1, F4, F6, F9, F10 |
| `f_settle` keeping its time | F1, F5, F6, F7, F8, F9 |
| a falling layer's flux without the water's volume | F1, F5, F6, F8, F9, F10 |
| the velocity of a z face with both shares 0.5; a settled shared composite's level pressure without its half weight | F1, F5, F9, F11 |
| the condenser returning at the steam's own enthalpy | F1, F7, F8 |
| a pair's heat not capped | F1, F8, F9, F11 |
| the medium's term with its sign turned | F1, F9, F11 |
| flying water rising at the face's speed; steam rising though the face already rises faster; the heavy phase sinking from 1.0 and not 1.02; the sinking phase's energy at the lower layer's height | F1, F9 |
| `f_dt` without its floor | F1, F10, F11 |
| `f_begin` laying 28 composites along x | F1, F12 |
| an older module with one byte changed; a tick writing a byte below the flow's words; an entry past the box written | F2 |
| a refused call changing the lid | F12 |
| an idle loop of 256 turns a composite in every tick | F14 |

Thirteen faults are caught by F1 alone, the referee's bits: the first row of the table.

The idle loop is read with the cost, against the unplanted module timed in the same run: F14 is red in both, and the fault is caught by the scripts that turn. In that run the unplanted module reads `rest9` at 0.561 of the water's time and `wave9` at 0.729; with the loop they read 1.595 and 1.602, at 654 ns a composite a tick against 230 and 298.

The first run was of 67 faults, the idle loop apart, and caught 62. The five it left, and the test each got:

| fault left uncaught | why no test saw it | the test that sees it now |
|---|---|---|
| the floor's touch with the composite's full height | no held floor stood under a composite the water fills in part | `shallow5`: a pool laid again half a layer deep with every face held at 350 K |
| a layer at rest with one still layer on each side | no script moved water two layers past the layers that were not still within one tick | `rise`: a column of 9 with its top at 201 K and the medium let down to 0.5 Pa; at tick 250 water flies from the third layer into the fourth, and the momentum of its steam lands on the fifth |
| the impulse of a layer at rest not left for the layer over it | no script had a layer at rest under a layer that is not | `aloft`: a column of 18 with the medium raised to 10 atmospheres; water is left at the lid over empty layers |
| a layer at rest given the heat an earlier tick left | no script laid a pool again lower with the clock of heat on | `shallow5` |
| `f_begin` laying 28 composites along x | `refuse` asked 28 of `ny` alone | `refuse`: 28 along x, none along y, 28 along z |

The three scripts were found by running the planted modules beside the unplanted one on random scripts, each record's digest against the other's, and shrinking the first script that parted. The layers' rule itself was read the same way against the kernel's text built with no layer ever at rest: 3,000 of 3,000 random scripts are equal at every record, 20,982 records and 6,015,500 ticks (`rest5f.mjs`). With one still layer on each side in place of two, 6 of the first 1,200 part; with the impulse not left, 54.

The idle loop was first written as 5,000,000 turns a tick, which the pumped column's 12.2 million ticks cannot run in the gate; it is 256 turns for each composite of the box.

## What the build added to its brief

The layers at rest with their two layers of margin, and `N` by one addition (B10a; §4, the arithmetic), each keeping every bit. The scripts `shallow5`, `aloft` and `rise` and three calls of `refuse` (B13). The cost's program's rules (B16): an aiming step's factor at 27 a side, the host's seconds as the process's own processor time, three processes at once, the three counts printed, `--side`. The planted faults made exact, 68 for the brief's "one plant for every rule of B4 to B12", with those of the layers at rest, of `N`, and four so that each part of F2 and F14 has a fault that turns it red. The gate's `--no-phases`, `--first` and `--older-from`, which the planted faults use, and `pins5f.sha256`. `rest5f.mjs`, the layers' rule on random scripts. The brief carries all of them.

## Not claimed

That the flow is the model's. The chart, the donor-cell flux, the squeeze term and the tick's bound are published methods (`PRIOR_ART.md`, "The flow's methods"), and the squeeze term, the slip, the caps and the clock of heat are declared numbers; the model's own constants are queue item 6. That a rate is water's: the sheet reads a state at rest, so water under its melting temperature is ice at once and freezing goes as fast as the heat leaves; a seed, a first bubble and every rate between phases are left out. That the kernel keeps up with the water at 27 composites a side: it does in two of nine scripts on the host of the record. That the page runs this module: the page runs the float prototype, and the page on the kernel's modules is queue item 3. A clean start of the one fluid at sides over 9: in `sc9` laid at 27 a side, between 1.22 s and 1.52 s of the water, 817 reads leave the sheet, 363 reads at the medium's pressure fail and 113 guards act; at 18 a side 16 and 12, and at 9 a side, the gate's scene, none. The five ledgers are 0 after every tick of the first 1,500 at each of the three sides. That the times hold on another machine: they are one rented machine's on one day, and ice VII's worst window read 2.87 to 4.28 across five runs. `TIERS.md` fences the cube's dynamics until the rungs beneath certify; the flow stands inside that fence as a declared model.

## The research lead's

The cube's side on the page and what a scene over the water's time does there: 27 a side at the ratio read, a smaller side, or a brief for the tick's cost (identical columns computed once, the ice on a clock of its own, two lanes at a time). The brief's §3: whether a scene's faces, clock of heat and guards are the page's defaults; whether the squeeze term and the slip stay declared or are read from the model's own row; whether `pump` is shown at the bench's size beside the kilometre cube. The CI minutes this gate adds: the referee's pins and F0, and F1 to F13 with the phases' gate on this module.
