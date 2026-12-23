# S5t results: the coarse clock, heat and ice on the whole cube

Built in build mode from its brief, `engine/kernel/briefs/CLOCK.md`; no stake. The clock module `engine/kernel/kernel_s5t.wasm` (`build_s5t.sh`; 80,704 bytes, sha256 `f7b3a19ae08661b1181466e8385cc0e6ddc9426463573cb8a823ec0c82f55ebc`, 0 imports, 571 pages) is the fold's five shared fragments unchanged, a memory fragment and one hand-written fragment, `src_s5t/9d_clock5.wat`, of 44 functions. It is 7,117 bytes over the fold's module. `kernel_s5.wasm`, `kernel_s5m.wasm` and `kernel_s5w.wasm` are the bytes `S5W_RESULTS.md` was read on. The pins are `pins5t.json`; `pins5t.sha256` holds them, the four modules and the seven shared fragments.

## The finding

**Heat and ice on the whole cube run faster than the water.** Every composite above the window holds one 64-bit integer of energy, and ice is read from it. A view 9 composites a side at level 11, 330 µm across at the cube's cold face, with the 1,578.6 m cube around it as 364 larger composites, steps in 10.529 and 10.369 µs a tick, the medians of five processes in two runs. One tick is 97.4 µs of the water's time: 9.25 and 9.39 times faster than the water. A view 27 a side, 990 µm across and 20,021 composites, reads 270.130 and 271.704 µs a tick: 0.36 of real time at level 11, 3.2 times real time one level up, and 9 times more at each level after that.

**Energy closes to the unit.** After each of 369 calls of 13 scripts the test's own whole numbers give the starting energy, difference 0, over every composite, register, remainder, book and wall of 25 levels. A composite handed down to 27 children and handed up again holds its integer by bits.

**Each level's clock is its law's.** With the tick halved and halved again, the distance from the test's own solution of the mesh's 131 equations falls by 0.4547 and 0.4789 at the first read, 0.4704 and 0.4857 at the second and 0.4864 and 0.4934 at the third, against a bar of 2/3.

**The freezing front is Neumann's.** The whole cube as 27 × 27 × 27 composites, one face held 20 K under melting and the water 4 K over it: at 60 reads the ice of a row is within 0.0538 composites of `2λ·sqrt(α_s·t)`, `λ` = 0.2363438, against a bar of half a composite, and the 729 rows are one row by bits.

**The kernel equals the referee by bits** after 398 calls of 13 scripts, with 115 reads of every word and every leaf and 1,312,257 readings of temperature and ice. The fold is unmoved: its own gate on this module, with no clock begun, reads W1 and W3 to W7 green, and with a clock ticking beside the window the fold's 194 frames and 2 placements are `pins5w.json`'s. Eight tests are green on two whole runs with every test line and read line equal but the times; 19 of 19 planted faults are caught.

## The tests

`node gate5t.mjs`, twice on 2026-12-23 on a machine with nothing else of the session running, each 8 of 8; C0 is `cargo test --release -p holon-kernel-ref --test kernel5t_ref`, 11 of 11.

| test | reading |
|---|---|
| C0 the referee | 11 of 11: `pins5t.json` is what this clock computes; a level's steps replay from its block and the six leaves it faces; errors add; the ledger closes and no `h` or weight leaves its range; the hand-overs hold what two meshes share; `still` is still; the refusals are the brief's by hand; the referee's own planted faults are caught; C4 and C5 on the referee |
| C1 bits | equal to the referee's pins after 398 calls of 13 scripts (`cool` at three ticks, `front`, `deep`, `move`, `still`, `both` beside two of the fold's scripts, `refuse`, `live` at three sizes); 115 reads of every word and every leaf; 1,312,257 readings of `c_temp` and `c_ice` equal to the test's own from `h` |
| C2 nothing moved | the three older modules and the seven fragments they are built from are the bytes `pins5t.sha256` lists; `gate5w.mjs --no-cost` on `kernel_s5t.wasm` reads W1 and W3 to W7 green; in `both(hop)` and `both(edge)`, with a clock begun before `m_boot` and ticked 81 times after every frame, the fold's 194 frames of 21 fields and 2 placements are `pins5w.json`'s and the clock's digests are those of the same ticks on an instance with no window; no clock call wrote a byte below `$CLK5` |
| C3 the ledger closes to the unit | difference 0 after 369 calls of 13 scripts, by the test's own integers; in `move` the two placements with no tick between share 25 and 25 leaves, each held by bits, and 1 composite handed down and up holds its `h`; in `still` every `h` is its start's after every call |
| C4 each level's clock is its law's | `cool` at `Fo` = 1/12, 1/24, 1/48 against the test's own solution of the mesh's 131 equations on 407 faces: read 1 `e` 1.171622e-1, 5.327368e-2, 2.551323e-2, ratios 0.4547 and 0.4789; read 2 7.021416e-2, 3.303067e-2, 1.604458e-2, ratios 0.4704 and 0.4857; read 3 3.482021e-2, 1.693566e-2, 8.355265e-3, ratios 0.4864 and 0.4934; the bar is 2/3 |
| C5 the front | `λ` 0.2363438; at 60 reads, ticks 512 to 4,288, the 729 rows are one row by bits and a row's ice is within 0.0538 composites of Neumann's (the most at tick 576; 8.9456 against 8.9353 at the last); the bar is 0.5 |
| C6 the refusals | `refuse`: 27 calls, 25 refused, every return, `c_why` and `c_refusals` as the brief counts them; no refused call of any script changes `c_digest`; a reading of a cell that is no leaf returns 0 and is counted |
| C7 regime | no imports; the validator's flags pass; memory `571 571` at all 35 reads; the six bases are the brief's, 0x22E0000 to 0x23A7718, in order, disjoint, above the fold's end and inside the memory |
| C8 cost | `live(2)`, run 1: the module 10.529, 10.692, 10.550, 10.505, 10.502 µs a tick, the referee 14.144, 14.202, 14.047, 15.744, 14.081; run 2: the module 10.369, 10.614, 10.548, 10.175, 9.629, the referee 13.970, 12.682, 13.978, 13.470, 14.409; the bar is 97.4 µs |

Reported with C8: `live(1)`, a view 3 a side, 1.110 and 1.116 µs a tick on the module against the referee's 0.792 and 0.797; `live(3)`, a view 27 a side, 270.130 and 271.704 against 378.195 and 373.830. A composite of the view costs 14.44 and 14.22 ns a tick at 9 a side and 13.72 and 13.80 ns at 27 a side. The gate's scripts take 19 ms to 5.4 s each.

The times are one rented machine's on one day.

## The live table

The brief's table of section 2, at the measured ticks (the larger median of the two runs: 1.116, 10.529 and 271.704 µs), in seconds of the water's time a wall second:

| finest level | its edge | the tick | view 3 a side | view 9 a side | view 27 a side |
|---|---|---|---|---|---|
| 9 | 4.07 µm | 1.20 µs | 1.08 | 0.114 | 0.0044 |
| 10 | 12.2 µm | 10.8 µs | 9.70 | 1.03 | 0.040 |
| 11 | 36.7 µm | 97.4 µs | 87.3 | **9.26** | 0.36 |
| 12 | 110 µm | 877 µs | 786 | 83.3 | 3.23 |
| 14 | 0.990 mm | 71.0 ms | 6.37e4 | 6,750 | 261 |
| 22 | 6.50 m | 3.06e6 s | 2.74e12 | 2.90e11 | 1.13e10 |

The costs are level 11's; a level's own cost differs by the composites above the view, 26 a level. The tick is 97.4485 µs, so the entry in bold is 9.26 where the gate, on its bar of 97.4 µs, prints 9.25. The brief's estimate before any run was 40 ns a composite; the bar was 133.6 ns.

## The planted faults

`node plants5t.mjs`: 19 faults, each built into a module of its own and read by the gate. A fault is caught when any test is red. All 19 are caught, 18 of them by a test other than C1.

| fault | red |
|---|---|
| a register emptied when it is delivered; a register delivered with the divisor 26 | C1, C2, C3 |
| a side's flux taken from the composite and not put in the register | C1, C2, C3, C4 |
| a hand-up's remainder dropped; a hand-down gives a child the parent's `h` plus one unit | C1, C3 |
| a settle steps a level by its whole step | C1 |
| a level above the finest exchanges with its equals at `Fo/9`; the distance to a coarser leaf read as `a_L`; the latent heat read as `1.5·ℓ` | C1, C2, C4 |
| a held wall read at a whole edge | C1, C4, C5 |
| a coarser leaf's value read after its step | C1, C2 |
| the solid's `w` read with the liquid's `α` | C1, C2, C5 |
| `Fo` above 1/12 not refused; a refined child painted | C1, C6 |
| the clock's words written over the bank's last record | C2, C3, C7 |
| a tick writes `epot5` | C2 |
| `kernel_s5m.wasm` with one byte changed | C2 |
| the fold's bank at the scratch window's base, inside the clock module | C2, C7 |
| an idle loop of 200,000 turns in every tick | C8 (256.736 µs against 97.4) |

A settle has no test of its own arithmetic: its planted fault is caught by C1 alone, the referee's bits. Its rule, `e = (digit + e_below)/radix`, was read against the brief by hand in both texts.

## What the mesh costs a front

Measured on the committed module through its exports, with the `front` scene's temperatures on a view 27 a side; not a test. A row's ice less Neumann's, in composites; negative is behind.

- The view at level 11 at the middle of the cold face, `(4, (3^26 − 1)/2, 423,644,304,721)`. The row through the view's middle, when Neumann's edge stands at 3, 6, 9, 12, 15, 18 and 21 composites: 0.001, 0.001, 0.000, −0.058, −0.225, −0.544, −0.991. The row at the view's side: −0.053 at 3 and −1.961 at 21.
- The view at level 11 at the cube's corner, `(4, 4, 0)`, where two of the view's sides are the cube's own faces. Rows 0, 4, 8, 13 and 26 of the layer at the cube's face, at 12 composites: 0.001, −0.000, −0.000, −0.015, −0.635; at 18: 0.000, −0.008, −0.054, −0.191, −1.319; at 24: −0.185, −0.230, −0.355, −0.645, −2.225.
- The view at level 24, the whole cube: 0.001 to 0.012 up to 15 composites, 0.076 at 18 and 0.227 at 21. The ice runs ahead there: the cube ends and Neumann's water does not.
- The corner view widened by one level each time its corner row holds 12 composites of ice: over 13 widenings, from level 11 to the whole cube, the corner row stays within 0.0544 composites of Neumann's edge, and the whole cube is ice after 127,188 ticks, 294,442 years of the water's time.

A composite beside the view is 27 of the view's composites wide and holds one energy, so an edge inside it is spread over its width and the view's rows beside it are fed its mean. The ledger is exact all the while (C3) and the law converges (C4): this is the mesh's resolution of an edge, and a reader of a front keeps the front in the near half of the view, away from the view's sides, or widens.

## What the build added to its brief

The script `live(p)` and the address `C3` at the cube's cold face, so that the cost is read on the demo's own scene. Three planted faults, so that each part of C2 and C8 has a fault that turns it red: an older module with one byte changed, the fold's bank moved inside the clock module, and an idle loop in every tick. The brief carries all of them.

## Not claimed

That the row WATER is the model's: it is real water's values near melting in round numbers, declared, read against the published formulations through an implementation (`PRIOR_ART.md`, "The declared row WATER"); the model's own heat constants are a later brief's first measurements. Flow, momentum, sound, pressure, vapour, or any ice but ordinary ice: none is in this clock, and the change of volume on freezing is left out. That the window's molecules are set from their composite's temperature and phase: the hand-down is the next brief's. That a stack of walled films is the milestone's cube (`kz` = 9/16 is the brief's choice), or that this build reads campaign 152, whose walk-side clause it does not touch: both are the research lead's.
