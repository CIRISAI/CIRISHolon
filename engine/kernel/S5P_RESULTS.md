# S5p results: the phases, water's state read from a composite's volume and energy

Built in build mode from its brief, `engine/kernel/briefs/PHASES.md`; no stake. The phases module `engine/kernel/kernel_s5p.wasm` (`build_s5p.sh`; 94,034 bytes, sha256 `9134c916bedd7fb6a0123a063ac6bd33e6da72cd415bdeed37fb43a90b31091c`, 0 imports, 1,041 pages) is seven fragments: five the older modules own, unchanged (S5's water and its two tables, the fold and the clock), a memory fragment, and one hand-written fragment, `src_s5p/9e_phase5.wat`, of 45 functions. It is 13,330 bytes over `kernel_s5t.wasm` and exports the clock's 87 names and 20 of its own. Its one input is the sheet, `engine/kernel/sheet5.bin`: 2,118,808 bytes, sha256 `1a7edd5460cf21d9ff57e40ef3990810b6be1f8758502719f5936c89016d630d`, 31,227 nodes and 31,098 elements over steam, the liquid and ices Ih, II, III, V, VI and VII.

## The finding

**A composite's state is one read, and a read takes 32.7 ns.** Given a volume, an energy and the element that answered the composite's last read, the module returns the temperature, the pressure, the phases that stand there and the share of each. Timed from a module of its own, 2,097,152 reads in one call, the medians of five processes in two runs are 32.74 and 32.50 ns, against a bar of 48 ns; the referee takes 51.41 and 50.70 ns. A cube of 27 composites a side, 19,683 of them, reads every state in 0.64 ms.

**The kernel equals the referee by bits** after 1,102,876 calls of 12 scripts: 8,948 records in full of 28 readings each, 269 hashes of the four hashed scripts, and the digest after every boot and every last call. Nothing below the reader moved: the clock's own gate on this module, with no sheet booted, reads its C1 to C6 green. Eight tests are green on two whole runs with every test line and read line equal but the times; 41 of 41 planted faults are caught.

**The sheet is water's, to the brief's bars.** At 27,923 steam and liquid nodes IAPWS-95, written again in the gate, gives the node's energy within 2.858e-13 of its size and its pressure within 4.860e-14; at the middle of 27,708 steam and liquid elements the sheet's temperature is within 0.0949 K of IAPWS-95's at the same volume and energy. The eight triple points are the brief's table to its digits. Heated at one atmosphere, ice Ih stands with the liquid at 273.152382 K over 362 reads that agree within 1.137e-13 K, the heat of melting reads 333.426 kJ/kg, and steam stands with the liquid at 373.124831 K over 2,450 reads.

**Every planted fault is caught**: 41 of 41, and 38 of them by a test other than the comparison of bits. The first run of 35 left six uncaught. Each was a missing test; the scripts gained the reads that catch them and the pins were written again once.

## The tests

`node gate5p.mjs`, twice on 2026-12-24 on a machine with nothing else of the session running, each 8 of 8; P0 is `cargo test --release -p holon-kernel-ref --test kernel5p_ref`, 9 of 9. `kernel_s5.wasm`, `kernel_s5m.wasm`, `kernel_s5w.wasm` and `kernel_s5t.wasm` are the bytes `S5T_RESULTS.md` was read on.

| test | reading |
|---|---|
| P0 the referee | 9 of 9: `pins5p.json`, written again, is byte-unchanged (3,342,047 bytes); the two inverses agree at 279,810 states, the temperature within 1.819e-12 of the element's range of temperature and the volume within 8.984e-11 of its range of volume (bar 4.0e-9), none off the sheet and none answered by another element; the forward map gives the place back within 1.318e-11 at 273,123 places (bar 1.0e-9); no `OUT` is a NaN in any script and no refused call moves another word; the scripts make B12's numbers of calls; `refuse` is the brief's list; the demo's readings; on `bent`'s sheet the place covered twice reads `s = t = 0.517370732112997`, B5's first root; the referee's four planted faults are caught |
| P1 bits | equal to the referee's pins after 1,102,876 calls of 12 scripts (`heat`, `press`, `scenes`, `lines`, `each`, `search`, `corners`, `edge`, `chain`, `triple`, `refuse`, `bent`); `p_digest` is `0xdf9a23ddf30cb7c7` after every boot of the sheet and every last call on it, the pin's and the gate's own; on `bent`'s sheet it is `0x7834ae75f8f6d024` |
| P2 nothing moved | the four older modules and the nine fragments they are built from are the bytes `pins5p.sha256` lists; `gate5t.mjs --no-cost` on `kernel_s5p.wasm` reads C1 to C6 green, and no byte past the clock's end is set after any of its scripts; in each of the 12 scripts the memory below 0x23B0000 is the same before the boot and after the last call, the sheet's bytes in memory are the ones written, and the regions from `$PSHP5` up are after the last call what they were after the boot |
| P3 the sheet | 30,656 elements of one phase, 434 of two, 8 triangles; 61,445 sides shared by two elements, 751 on the outline, none by more; every element of shape 0 is convex, the least corner triangle 3.882e-4 of its box; `T` and `p` equal by bits along 434 pairs of tie-lines, at 8 triple points and at 136 nodes that are another's place; the boot's products and the table (30,347 rows held) are the gate's own by bits at 24 reads; IAPWS-95 at 27,923 nodes as above, and within 3.771e-8 of `p` at the 395 nodes on a line (bar 1e-6); the Gibbs energies at 242 ends of boiling tie-lines within 1.723e-13 of `R·T` (bar 1e-9); Clapeyron in 434 two-phase elements within 9.812e-14 of the slope (bar 1e-5), and 6.386e-4 in the one element that holds the declared step (bar 1e-3); the middles' temperature within 0.0949 K (bar 0.1 K), and 0.1192 K in the 327 elements between 646.85 K and 647.096 K (bar 0.246 K) |
| P4 the reads | 1,062,432 answered reads of `each`, `search`, `corners`, `chain` and `edge`: the shares give the volume back within 8.265e-10 of the element's box and the energy within 8.293e-10; a read by pressure and enthalpy gives the enthalpy back within 1.875e-13 and the pressure within 2.042e-12 (bar 4.0e-9 each); the three shares sum to 1 within 1.110e-16; the sound speed is within 1.37% of IAPWS-95's at 14,481 middles of steam and liquid elements under 600 K (bar 10%); at the 434 sides of two-phase elements `p_c2` is held at 0.0 from below in one, element 676, ices V and VI between 220 K and 222 K; no `p_c2` of any script is under 0; `edge` ends with `npass2` 128 and `nhint` 0; `chain` with `nnb` 394,758 and `nsearch` 0; `lines`: 41 of the 49 reads a thousandth over a lens's pressure fall in the step and are answered with the pressure asked by bits, 8 fall past it; `bent`: the place covered twice reads B5's first root by the hint's test and by the search's |
| P5 the demo | `heat`: 4,097 reads answer and the temperature falls by 1.705e-13 K at most from one read to the next (bar 1e-8); melting at 273.152382 K, 1.369e-4 K from 273.152519; the heat of melting 333.426 kJ/kg, 0.0011% from 333.43; boiling at 373.124831 K, where IAPWS-95 gives 101,325.044 Pa at steam's volume, the liquid's volume within 8.199e-8, and Gibbs energies 3.166 J/kg apart (bar 604.7). `press`: the liquid for `k` up to 24, ice VI from 25 to 53, ice VII from 54, the density rising at every step from 996.556 to 1,683.654 kg/m³. `scenes`: the first eleven states within 3.411e-13 K of the temperature asked, the next four off the sheet. `triple`: 24 places read their own element with shares within 3.442e-15 of the weights; 24 places on a side from outside read their hint with the first share 0.0. `lines`: steam's line at 49 of 64 pressures, rising from 207.642 K to 631.856 K; the melting line at 44, falling for 35 steps to 252.455 K and rising for 8 to 500.403 K |
| P6 the refusals | `refuse`: 35 calls, 28 refused, every return, `p_why` and `p_refusals` as B12 counts them; the fourteen refused boots' codes are the gate's own B4's on the same bytes; no refused call changes another byte of the reader's words, and seven are made while a state is held; after each of the 14 refused boots no byte of the table is set |
| P7 regime | no imports; the validator's flags pass; memory `1041 1041` at all 24 reads; the nine bases are B1's, 0x23B0000 to 0x4110000, in order, disjoint, above the clock's end; every global of the clock module is where the clock module has it; the 107 exports are the clock's 87 and B1's 20 |
| P8 cost | run 1: the module 32.37, 32.39, 32.74, 33.17, 34.06 ns a read, the referee 51.41, 51.41, 49.52, 50.24, 51.51; run 2: the module 32.61, 30.98, 33.04, 30.94, 32.50, the referee 50.70, 52.46, 49.60, 55.82, 50.67; the bar is 48 ns |

Reported with P8, medians of five in each run: the same count of hinted reads on records drawn from the whole sheet, 79.66 and 77.96 ns; the pool's reads with no hint, 2,408.8 and 2,402.0 ns; `p_tp(300.0, 101325.0)`, 16.85 and 16.07 µs; `p_boot`, 13.85 and 13.97 ms; `p_digest`, 3.33 and 3.31 ms. The gate's scripts take 25 ms to 1.7 s each.

The times are one rented machine's on one day.

## The cost, and what it is read on

The first text of the kernel formed an element's constants at every read, through B5's own function. On one element it took 52.8 ns a read, and on records drawn from the whole sheet 95.6 to 100.6 ns over four runs: it missed the bar of 48. A second text made the hint's test in `p_vu` itself, with no call: 35.7 ns on one element, 52.8 ns on a pool of 512 elements and 81 to 120 ns on the whole sheet, one run each in scratch.

The brief names the remedy for a miss, and the build made it: a table of 256 bytes an element, laid at the boot, that holds the constants of B5's inverse and the four corners' values. A read with a hint tests the hint from its row. The operations are B5's on the same numbers, so no reading moved; P1 proves it against the referee, which holds no table. The memory grew from 785 pages to 1,041. With the table, one run each in scratch: one element 22.7 ns; pools of 8, 64, 512 and 4,096 elements 26.5, 29.0, 32.3 and 40.8 ns; records drawn from the whole sheet 78.9 to 82.2 ns over three runs. The last number is the host's memory and not the read: those 65,536 records fall on 27,417 elements, so nearly every read takes its row from far memory.

So the build counted where an engine's reads fall. The cube engine of the page (`conformance/water_observatory/cube_port`), with a counter on its reads by volume and energy, the element that answers each:

| run | elements read in one tick, at most | elements read in the whole run |
|---|---|---|
| 15 composites a side, 150 s of the cube: the page's nine scenes | 20, the pool sloshing | 12 to 770, the most in the supercritical fluid |
| 27 a side, 40 s: the pool sloshing | 22 | 23 |
| 27 a side, 40 s: boiling | 18 | 358 |
| 27 a side, 40 s: the supercritical fluid | 12 | 564 |

The brief's cost program now draws its 65,536 records from a pool of 1,024 elements, above every scene's whole run. The bar stays 48 ns, and the whole-sheet time is printed beside it and gates nothing. Whether the bar is read on the pool or on the whole sheet is the research lead's: on the whole sheet the module's 78 to 80 ns misses it.

## The planted faults

`node plants5p.mjs`: 41 faults, each built into a module of its own and read by the gate. A fault is caught when any test is red. All 41 are caught, 38 of them by a test other than P1.

| fault | red |
|---|---|
| the discriminant read as `k1·k1 − 2·k0·k2`; a bucket's list read one entry short; slot 12 written with side `a`'s energy; a triangle's first share not held at 0 from below | P1, P4, P5 |
| the second root tried first; the first width read as 1e-9; the second width read as 1e-14; the hint's fourth neighbour not tried; steam's pressure interpolated as the others'; a two-phase element's shares swapped; the step at the dense side answered with the element's own pressure; `p_c2` with `p·pu + pv`; `p_c2` not held at 0 from below | P1, P4 |
| the hint's own text, eight faults: its discriminant with a 2; its second root tried first; its width read as 1e-9; its state with steam's pressure interpolated as the others', with the shares swapped, with slot 12 from side `a`, and with `T_b` taken from the row's `u_b`; its test taking `gy` for `gx` in `k1` | P1, P4 |
| an element's box grown by 0; the digest without `HHI` | P1, P3 |
| a hint above `ne` not turned away; `p_tp` with 79 halvings; `p_tp` returning the warm end | P1 |
| `p_lens` mode 1 taking steam's elements | P1, P5 |
| a node with `p = 0` booted; an element with `n1 = n0` booted | P1, P3, P6 |
| a sheet one byte short booted; a second boot not refused; a NaN read and not refused; a refused read clearing `OUT` | P1, P6 |
| the boot's counts not set to 0 before a grid is counted | P1, P2, P3, P4, P6 |
| a row's `c1` laid as `ex·fy + ey·fx` | P1, P3, P4 |
| the first element's row not laid | P3 |
| the table laid before a grid's list is counted | P6 |
| a read writing the clock's first word; `kernel_s5m.wasm` with one byte changed; the clock's tick writing a byte of the reader's words, read with `gate5t.mjs` | P2 |
| an idle loop of 200 turns in every read | P8 (263.65 ns against 48) |

Three faults are caught by P1 alone, the referee's bits: a hint above `ne`, and the two of `p_tp`. `p_tp`'s halvings and its last read were read against the brief by hand in both texts.

The first run was of 35 faults and caught 29. The six it left, and the test each got:

| fault left uncaught | why no test saw it | the read that sees it now |
|---|---|---|
| the second root tried first | every element of the sheet is convex (P3), so the two roots never both pass | `bent`: a sheet of one element with a corner inside the triangle of the other three; its covered-twice place is read by the hint's test and by the search's |
| a triangle's first share not held at 0 from below | no script read a triangle from outside its side | `triple`: three places on each triangle's side from `b` to `c`, 4.0e-15 outside it, with the hint |
| the step at the dense side answered with the element's own pressure | no read of any script fell in the step | `lines`: after each lens of steam, the read at its dense side a thousandth over its pressure; 41 of 49 fall in the step |
| `p_c2` not held at 0 from below | the term is under 0 at one side of two elements of the sheet and at no place a script read | `each`: the middle of the side from `b` to `c` of every two-phase element |
| a refused read clearing `OUT` | every refused read came before any state was read | `refuse`: the first good read moved ahead of the seven refused reads |
| the boot's counts not set to 0 | caught, but the gate threw in its own report and never printed its last line | P4 reads a halted script as red and goes on |

`edge` gained a read with the hint after each read with none, so that the hint's own width has a fault that turns a test red.

## What the build added to its brief

The table and the hint's test from it (B4, B8) and the memory of 1,041 pages. The cost's pool of 1,024 elements and the count of where a scene's reads fall (§2, B15). The script `bent` and the reads added to `lines`, `each`, `edge`, `triple` and `refuse` (B12), with their bars in P4, P5 and P6. Fourteen planted faults beyond the brief's 27: eleven of the table and the hint, an older module with one byte changed, the clock's tick writing the reader's words, and an idle loop in every read. A test of the clock's gate, `gate5t.mjs`: after each of its scripts no byte past the clock's end is set, which is empty on the clock module and read on this one. The brief carries all of them.

## Not claimed

That the sheet is water beyond its sources: steam and the liquid are IAPWS-95, the ices are the published potentials as two third-party packages evaluate them, and the sheet's distance from them is the brief's §2 (`PRIOR_ART.md`, "The sheet's sources"). The line of ice VI with ice VII is declared straight and ice VIII is absent. That a read is a state out of rest: water under its melting temperature reads as ice at once, and a seed, a first bubble and every rate are a flow's and not the sheet's. That the engine uses this module: the page's engine still reads the sheet in JavaScript, and the hand-over of composites to this read is brief 4's, the flow. That the time holds on another machine, or on reads that wander the whole sheet: 78 to 80 ns there. That the model's own constants give this sheet: the sheet is real water's, laid from published formulations, and the model's own constants are a later brief's.
