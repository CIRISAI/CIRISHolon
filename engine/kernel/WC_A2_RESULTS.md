# SPEC_WC amendment 2: results, read with amendment 3

**Outcome (a), certified with the lane.** Read once, as amendment 3, section 6 says, after steps 1 to 5 of its section 7:
- every gate of (d)'s list is green;
- every plant of (d)'s list is caught;
- the landing's rerun is EXACT;
- every line of (b)'s list is green or caught.

Kind 1 is certified at `s = 1.0` and `s = 1.3` (amendment 2), and on matrices with all nine entries nonzero at `s = 0.7` and `1.3`
and held widths `0.03` and `0.1` (amendment 3).

The WC kernel now reads a flavour vector through any host-written 3 x 3 matrix (`wc_kind(1)`, `wc_bmat`), in the same bits as the
referee and the GPU lane:
- on amendment 2's 3,142 matrices, `bloch(n, e)` at the script axes, with both slots of the moving mode;
- on amendment 3's 3,078 matrices at three axes with `n1 != 0`, where the grouping of the three-term sum is exercised: 56 % of held
  applications and 45 % of moving ones round differently under the other grouping.

Kind 0 is unchanged in every bit: every pin of SPEC_WC and amendment 1 regenerates byte for byte, and the frozen gate scripts pass
unedited.

Records:
- kernel `kernel.wasm` `6fe2bdea`; lane PTX `wc.ptx` `1536b21c`;
- pins: `pinswcb.json` 1,142,601 B (`b8be7246`), `pinswcc.json` 990,011 B (`7b031e54`);
- matrices: `bmats_a2.json` (`31413ad9`), `bmats_a3.json` (`8f19456f`);
- branch `kernel/wc-build`: amendment 2 frozen at `47763e9c`; its build step `55bd3404`; the harness fix `b3e62c57`; amendment 3
  frozen at `69bb24a6`; its steps `b2865a15` (referee), `94987a88` (pins), `4901c287` (kernel), `557ffe9b` (the plant),
  `8233f8ad` (lane);
- run records: `kernel/wcb_runs/` (`a2_*` for amendment 2's run, `a3_*` for amendment 3's).

## How the outcome was read (amendment 3, section 6)

1. **(d) not certified** fires if any line of (d)'s list is red or not run, any of its plants is missed or not run, or the landing's
   rerun is not EXACT. None does: every gate below is green, every plant below is caught, and the landing's rerun gives the 69 lines
   of the landing taken before the freeze, line for line.
2. **(b) certified, the lane not** fires if WB4, WB4 (full), WB-P7, WB-P7 (on full) or WB-P3L is red, missed or not run. None is:
   WB4 and WB4 (full) are green byte for byte, and the three lane plants are caught.
3. **(a)** therefore fires, and it is the only outcome that does.

WB-P3's row in amendment 2 (against WB1 on amendment 2's sections) is not read. It was seen missed on 2026-12-08: the planted kernel
gave all ten sections byte for byte, because every one of the 3,142 matrices has `B01 = B10 = B12 = B21 = 0`. Amendment 3 replaced
it with the restaked row, which is caught (below). Amendment 3, section 5 states the fact as computed from the referee: amendment 2's
scripts make 481,510,900 applications, and 0 differ between the two groupings.

## Gates, (d)'s list

| gate | read | result |
|---|---|---|
| WB0 | `gatewc.mjs` and `gatewca.mjs` unedited on the amended kernel, plain and with `wc_kind(0)` after every `wc_init`; `c1_table_wc.wat` | PASS: WCG1, WCG3, WCG4, WCG5, WCG6 and WA1, WA6 green in all four runs; `wc_kind(0)` inserted after 123 and 76 `wc_init` calls; `65fc32f2` |
| WB1 | amendment 2's ten sections, kernel against the referee in kernel mode | PASS: matrices 15,966 chars, held_k1 366,252, held_k0 366,252, moving_k1 69,220, moving_k0 69,220, columns_k1 122,249, columns_k0 122,249, origin 7,529, after_init 3,090, refuse 532; the whole file byte for byte |
| WB2 | (a) 3,142 matrices against `bloch` called directly; (b) one kind 1 beat on `e_j` gives column `j`; the host check | PASS all three: 3,142 in every bit; 14 points, kernel and referee; 12 moving runs, 3,072 beats, `BM1(t) = BM0(t + 1)` and `BM1(T - 1) = I` |
| WB3 held | kind 1 against kind 0, platform mode, bar `sqrt 3 E'_r (min(N_on, 1/a) + N_off)` | PASS: worst at `0.0238` of its bar |
| WB3 moving | bar `sqrt 3 x 44 u x N` at beats 1, 2, 10, 100, 256, `s = 1.0` and `1.3` | PASS: worst at `0.0262` of its bar |
| WB3 columns | bar `sqrt 3 x 38 u = 7.307e-15` | PASS: worst entry `2.220e-16 = 2.00 u` |
| WB5 | regime | PASS: no import, no `memory.grow`, 509 pages before and after. With `regimewca.sh`: S0 9/9; S1 J1 to J7, Y1, Y2; S2 G1 to G8; S1P with Q5 red as recorded; S3 N1 to N7; S4 A1 to A8; S1R 6 of 6; L1 PASS. Every earlier pin and generated table byte-identical |
| WA4 (iii) kind 0 | NODES45 state 0, 14 points: `K <= 6 u`, `|Gamma| <= 6 u`, FLAV after 1,000 beats within `1e-14` of `n` | PASS: `K` at most `1.027e-16 = 0.93 u`; `|Gamma|` at most `8.898e-17`; FLAV exactly `n`; `Gamma` at its bracket's end at 7 of 14 |
| WA4 (iii) kind 1 | `K <= 129 u`, `|Gamma| <= 129 u` | PASS: `K` at most `3.095e-16 = 2.79 u`; `|Gamma|` at most `3.095e-16`; `Gamma` at its bracket's end at 0 of 14 |
| WCG4 in kind 1 | CORNERS pairs in kind 1, held | PASS: 140 pinned states, 0 pairs differ |
| WB1 (full) | amendment 3's section "full", kernel against the referee in kernel mode (`gatewcc.mjs`) | PASS: matrices 585,579 chars, held 212,445, moving 191,945; the whole `pinswcc.json` byte for byte; 24 held and 36 moving runs on 3,078 matrices |
| WB2 (full) | (i) against `bloch` re-formed from the file's bits; (ii) nine nonzero entries; (iii) the schedule | PASS all three: 3,078 of 3,078; 3,072 of 3,078 with nine nonzero entries (the 6 `BM1 = I` excepted); 6 of 6 lists |
| WB5 (full) | (i) 11 `*.sha256` against their blobs at `b3e62c57`; (ii) the 31 files they name; (iii) every earlier pin regenerated; (iv) 27 files against their blobs; (v) `gatewcb.mjs`'s lines | PASS all five |
| landing rerun | WB-P3's landing on the build's referee (`gatewcc_ref`, `GROUPING_COUNT`), against `wcc_landing.txt` | EXACT: 69 lines equal. Held: 234,278,202 of 415,641,600 applications differ, planted pins differ in 24 of 24 runs. Moving: 11,473,786 of 25,387,008, pins differ in 36 of 36 runs. `BM1`: 5,472 of 12,288; `b = 1` pins differ in 6 of 6 runs |

## Gates, (b)'s list

| gate | read | result |
|---|---|---|
| WB4 | amendment 2's pins on the lane | PASS: 1,142,601 B equal byte for byte. WCG7 (376,577 B) and WA5 (1,156,876 B) still pass on the amended lane; 72 to 75 C at start, 78 C at most, no pause |
| WB4 (full) | amendment 3's pins on the lane (`wcgpu pinsc`) | PASS: 990,011 B equal byte for byte; 74 C at start, 75 C at most, no pause |

## Plants

| plant | named gate | result |
|---|---|---|
| WB-P1 the dispatch inverted | WB0 | caught (WCG1, WCG3, WCG5 red) |
| WB-P2 `b = 0` reading `BM1`, kernel and referee together | WB3 moving | caught: worst at `1.686e9` of its bar (referee plant 202). WB1 stays green, as section 7 records |
| WB-P3 (restaked) the sum regrouped in `$wc_brow` | WB1 (full) | caught: the held section first differs at char 966, beat 2 of the first run; beat 1 agrees, as section 4 says |
| WB-P3b amendment 1's axes in place of `A1 .. A3` | WB2 (full) (ii) | caught: 0 of 3,078 with nine nonzero entries |
| WB-P4 `B` from `read_matrix` | WB2a | caught |
| WB-P5 `B` at `h (1 + 1e-6)` | WB3 held, columns | caught: held at `9.96e5` of its bar, columns `8.71e7 u` |
| WB-P6 `bcount` not reset after a moving beat | WB1 (refuse) | caught: the moving_k1 script stopped at a refused `wc_bmat` (after the harness fix `b3e62c57`) |
| WB-P7 the lane reading `BM0` for `b = 1` | WB4 | caught: first difference at byte 766,703; 77 C at most |
| WB-P7 (on full) | WB4 (full) | caught: first difference at byte 820,665, the moving CORNERS run; 76 C at most |
| WB-P3L the lane's `wc_brow` regrouped | WB4 (full) | landed (its pins differ from the unplanted lane's from byte 586,586) and caught: first difference at byte 586,585, held run 1 at beat 2, the same `flav_digest` `d7581224` as the kernel's WB-P3; 77 C at most |
| WB-P8a an import | WB5 | caught (imports 1) |
| WB-P8b a `memory.grow` in a dead function | WB5 | caught (memory.grow 1) |
| WB-P8c the full pins written into `pinswcb.json` | WB5 (full) (ii) | caught: `pinswcb.json` `7b031e54` against the recorded `b8be7246`; restored from git |
| WB-P9a the kept term shrunk by `2^-48` | WA4 (iii) kind 0 | caught: `K` `65.76 u`, `|Gamma|` `7.300e-15`, FLAV `3.553e-12` from `n` |
| WB-P9b the kept term grown by `2^-48` | WA4 (iii) kind 0 through `K` | caught: `K` `65.24 u` (`10.87` times `6 u`). The `Gamma` row stays green at `1.556e-60` at 14 of 14, as section 7 records |
| WB-P10 `wc_params` not resetting `bcount` | WB1 (refuse) | caught: the refuse script stopped at a refused `wc_bmat` (after `b3e62c57`) |
| WB-P11 the origin's `B` times `(1 + 2^-45)` | WA4 (iii) kind 1 | caught: `K` `5.675e-14 = 511.2 u` (`3.96` times `129 u`); `Gamma` at its bracket's end at 14 of 14 |
| WB-P12 `wc_init` zeroing to `0x67` | WB1 (after_init) | caught |
| WB-P13 the host one beat late | WB3 moving, the host check | caught: both red (WB2a red too) |
| WB-P13 (on full) | WB2 (full) (iii) | caught ((i) and (ii) red too) |

Totals:
- amendment 2: kernel and host 10 of 10 read (WB-P1, P6, P8a, P8b, P9a, P9b, P10, P11, P12, P13), referee 3 of 3, lane 1 of 1;
- amendment 3: WB-P3, P3b, P8c, P13 on full, P3L and P7 on full, 6 of 6.

The harness fix `b3e62c57`, committed alone with what was already seen: in the first plant run, WB-P6 and WB-P10 made the host's
refuse script throw at a refused `wc_bmat`, and the gate stopped with no verdict. A script that stops is now WB1 red. No bar, script
or pin changed, and the unplanted gates read the same.

## Builder's choices, within the contracts

- **The lane's launch:** after `ht1`, `rkind` (int), then `BM0[0 .. 9]` and `BM1[0 .. 9]` (double), all eighteen at every launch,
  then `n0`, `n2`, `s`. `bcount` and the refusals are host logic, held by the refuse pins.
- **`bmats_a2.json` and `bmats_a3.json` are read positionally** (every hex token in order) by the kernel host, the referee and the
  lane.
- **The moving scripts' keys** in amendment 2 are `(22, 1.0)`, `(67, 1.0)` and `(37, 1.3)` (`MOVE_KEYS`).
- **The refuse script** ends with the stale-slot lines of section 5. Its pins record 16 refusals and `t = 0` at the end.
- **The device runs** go through `gpuwca.sh`: the scheduler; `flock` on `gpu.lock`; no start above 75 C or with another compute
  process; a pause at 82 C and a resume at 72 C (the lead's rule of 2026-12-08), which never fired; stopped at 83 C, never reached.
  The highest temperature of any run was 78 C.
- **WB-P3L is built from an edited copy of `wc.cu`,** named to `build.rs` by `WC_CU_SRC`. The committed `wc.cu` and `wc.ptx` are
  byte-identical to `b3e62c57`: the PTX carries `.loc` lines, so an in-place `#ifdef` would have moved its bytes.
- **The landing's counter** (`GROUPING_COUNT` in `words.rs`) is off unless set, and the result is the same bits either way. The
  referee's 4 library tests pass, and every earlier pin regenerates byte for byte on the referee as built (WB5 (full) (iii)).
