# LADDER results: the walk on copies and the meeting, in the ladder's own kernel

Contract: `SPEC_LADDER.md` (FROZEN 2026-12-13, its review in `SPEC_LADDER_REVIEW.md`). Kernel: `src_ladder/*.wat`,
assembled in name order by `build_ladder.sh` into `kernel_ladder.wasm`. Referee:
`engine/crates/holon-kernel-ref/src/ladder.rs`, `Ladder` (9 tests pass, one for each gate the referee carries); its
`examples/pin_ladder.rs` writes `pins_ladder.json` (43,404,554 bytes, not committed, as `pins.json` is not; its digest
is in `pins_ladder.sha256`). Gates: `node gate_ladder.mjs [--time]`. Plants: `node plants_ladder.mjs`.

## The module

| | |
|---|---|
| `kernel_ladder.wasm` | 8,656 bytes, sha256 `c6878c27c82901652af39cc918f7528295a2675658ade84c7c90f1fd2056cbe5` |
| imports | 0 |
| memory | 4 pages, minimum and maximum 4, exported |
| exports | the 25 names of section 7, and no other |
| `pins_ladder.json` | 128 scripts, 3,002 calls, sha256 `ce13b5fc91cfc488824d8ee724fa3a842bc89bbf17261afefa1cda0a2fdc7d5a` |

## The result

The hand-written module reproduces the Rust referee bit for bit on every call of the 128 pinned scripts, and with a
hop of one and the read on every cell it is the base kernel's walk bit for bit. Every gate is green.

| gate | number | verdict |
|---|---|---|
| G-L0 the build | `wasm-tools` accepts; 0 imports; 4 pages, does not grow; 25 exports, section 7 exactly | GREEN |
| G-L1 the pins | 3,002 calls of 128 scripts (64 WALK, 64 MEET), 0 differing: header, CELLS and FLASH or PAIR, OUT, STYLE, PAINT, MARKS, `ld_digest`, `ld_out` at 17 slots, the totals at k = -1 to 3, `ld_share` at 50 points | GREEN |
| G-L2 the base kernel's law | 900 of 900 comparisons of CELLS with `kernel.wasm`, a = 0.6, 0.8, 1.0, frames 1 to 300 | GREEN |
| G-L3 the count is kept | 64 WALK pins, worst `abs(ld_norm - N0)` = 4.00e-15 against 1e-12 | GREEN |
| G-L4 each class is a copy | the two other classes hold left `0.0` exact and one cell each, `270 + k`, at `r = (C3, 0)` exact; mean off by 0 against 1e-12; 600 read-class cells bit for bit with the hop-one run | GREEN |
| G-L5 the third | diagonal share worst 1.67e-16, the three diagonals' sum worst 4.44e-16, off-diagonal worst 6.94e-17, the walk's left part worst 9.71e-17 (bars 1e-15); `turned` equals `ld_left` exact in 9 of 9 runs | GREEN |
| G-L6 the whole and the line | first read: OUT0 error 0, OUT2 error 1.11e-16 (bar 1e-14); after 50 reads the whole is 3 within 6.22e-15 (bar 1e-12); `aT[2]`, `aP[2]` keep their bits; 50 back return within 2.89e-15 (bar 1e-12) | GREEN |
| G-L6b the sense of the turn | `aT = (c2, s2, 0)` error 0; `aT[0] = -0.36 s2`, `aP[0] = -0.64 s2` error 2.78e-17 (bar 1e-15, signed) | GREEN |
| G-L6c the step itself | the referee's own test, 64 pairs through the 4 by 4 matrix, 15 numbers each, worst 3.33e-16 (bar 1e-14) | GREEN |
| G-L6d the own turns keep a product | 8 pins, worst `abs(C - aT aP)` = 1.11e-16 (bar 1e-15) | GREEN |
| G-L6e letting go | 8 pins: GONE, the pumped `aT`, `aP0`, `C = aT aP0` exact; `gone_age` 0, `xP` 10, `met` 0 | GREEN |
| G-L7 the marks' fields | 215 marks: 200 combs at y 0, the cells in their lanes and paint (class 1: 64, 128, 255), 3 holons tagged 1 to 3 in their lanes and paint; budget 16 gives 11 marks, 8 untagged and 3 holons | GREEN |

## Plants

Ten of ten turn the gate they name red. The unplanted control is built and run first and is green.

| plant | gate | failing number |
|---|---|---|
| P-L1 one multiply of the WALK read dropped | G-L1 | 36,926 differing; first at script 0, call 4, header byte 152 (`turned`) |
| P-L1 | G-L2 | 598 of 900 differing; first at a = 0.6, frame 2, byte 9600 (cell 300's `r_re`) |
| P-L2 the read on class `cls + 1` | G-L4 | cls 0: class 1 holds a left part of 0.105; 8 failing |
| P-L3 a hop of 2 in place of 3 | G-L4 | cls 0: class 1 holds a left part of 0.0953; 172 failing |
| P-L4 the sign of `s2` flipped in the `C[2]` line | G-L6 | the whole leaves 3 by 3.59e+10 |
| P-L5 `ld_share` over every cell of the form | G-L5 | the diagonal share is 1.0000000000000007; 30 failing |
| P-L6 one byte of one pinned mark record | G-L1 | 3 differing; first at script 0, call 4, record 2, byte 41, where it was planted |
| P-L7 `s2` negated in every line of the MEET read | G-L6b | `aT` off `(c2, s2, 0)` by 0.779 |
| P-L8 FLASH and `turned` from the new `r` | G-L5 | `turned` 0.0768 against `ld_left` 0.12; 9 failing |
| P-L9 the comb on class 0 whatever `cls` is | G-L7 | the comb's y is -3; 200 failing |
| P-L10 the pump after the fresh partner's numbers | G-L6e | `C` is not `aT` with `aP0`; 48 failing |

## Time per frame

Node v20.20.2 on this machine, under `nice -n 19` through the scheduler, one frame with its OUT and marks
(`ld_frame(1)`), median of five runs:

| scene | per frame |
|---|---|
| WALK, hop 3, period 3, n 600, start 2 (three copies) | 58.7 us |
| WALK, hop 3, period 3, n 600, start 3 (a spread form, 48 cells lit) | 94.5 us |
| MEET, partner kept, own turns on | 1.32 us |

The contract stakes no benchmark against the referee, so this is a time, not a speed gate.

## What the contract did not say, and the reading taken

- MEET step 4, "the same three marks at `x(xP)` from `aP`, paint 6, `tag = 2`": the partner's sphere and arrow take
  paint 6; its mark for what it holds across the line keeps paint 4, as the thing's does.
- G-L1, `ld_paint(pick(8), the next 32 bits)`: the high 32 bits of the next splitmix64 output, as `u` takes its high
  53.
- G-L6e, "the vectors of 8 MEET pins": each pin's own `(c2, s2)` is the read, with no own turn, `pump = 0.25`,
  `kept = 0`.
- P-L8, "FLASH and `turned` taken from the new `r`": the right-mover after the turn, the left-mover before it. A
  plant that takes all four parts from after the turn gives, for a start with no left-mover, `(a^2 + b^2) b^2 |r|^2`,
  the same bits as the contract's `b^2 |r|^2` in G-L5's nine runs; G-L5 does not see that fault, and G-L1 convicts
  it (3,264 differing; first at script 0, call 4, FLASH byte 1232).
- The pin file is one JSON object per line (a head, then one line per script); a region equal to the same region
  after the previous call of its script is written `"="`, and regions are base64.
