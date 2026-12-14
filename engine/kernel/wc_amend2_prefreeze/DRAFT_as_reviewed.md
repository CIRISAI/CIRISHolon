# SPEC_WC amendment 2: a read-kind selector; kind 1, the read as one host-written 3 x 3 matrix `one_read::bloch(n, e)`

Draft of 2026-12-07, for one blind review; after it, frozen and committed alone on `kernel/wc-build` before its build step. `SPEC_WC.md` (frozen,
`80c36f10`) and amendment 1 (`engine/kernel/SPEC_WC_AMEND1.md`, `60a42ad0`) stay in force. This file adds a read kind and changes
nothing else. Where it restates them, they bind unless this file says it changes them. Nothing here has been written, built or run.

**Who uses it.** ONE-READ-1, amendment 2 (`conformance/omega/ONE_READ1_AMEND2.md`): G1-op and G5-op, the operator-form second read of
floors 1 and 5, are read on this tier through kind 1. Kind 1 is modelled on SPEC_TS's kind 1 (`engine/kernel/SPEC_TS.md`,
`origin/kernel/ts-build`), with one difference: WC does not compute `bloch` on the kernel. The host writes its nine entries as bits
from the referee, as it writes the axis (amendment 1, section 1).

**The rule this tier keeps** (frozen): no gate here computes a row of ONE-READ-1 at a point of its grid (section 5).

## 0. The changes in one list

1. **A read kind in the header**, `rkind`: `0` the instrument order (`read_vec`, as frozen and as amendment 1; the default), `1` the
   matrix.
2. **Two matrix slots**, `BM0` and `BM1`, nine f64 each, written by the host from the referee's bits.
3. **Kind 1's read** replaces the three `read_vec` lines, at the same place in both modes, by `f <- read_bloch(B, f)`.
4. **Two exports**, `wc_kind` and `wc_bmat`.

Kind 0 changes no bit. Every pin of SPEC_WC and amendment 1 regenerates byte-identical (WB0).

## 1. The read, kind 1

`B` is `one_read::bloch(n, e)` (`holon_closure::one_read`, blob `b2884909be82ac7cfadf12a0284e9520de879146`, commit `8f96b5c4`), with
`n = (n0, +0.0, n2)`, the header's axis bits, and `e` the width's exponential as the kernel forms it in kind 0 (`$a_exp` in kernel mode,
Rust's `exp` in platform mode).
- **Stationary mode:** every state reads `BM0`. `BM0 = bloch(n, e)`, `e = exp(-h)`.
- **Moving mode:** a state with `b = 0` reads `BM0`. A state with `b = 1` (CORNERS' odd states, as frozen) reads `BM1`. Before beat
  `t` the host writes `BM0 = bloch(n, e(ht(t)))` and `BM1 = bloch(n, e(ht1(t)))`, with `ht`, `ht1` the kernel's own expressions
  (SPEC_WC section 1, amendment 1's width scale `s` included), and `e = 1.0` where the width is `0.0` past the end.

**The application**, in `one_read::read_bloch`'s order, from the old `f` (binding):
`f0' = ((B00 f0) + (B01 f1)) + (B02 f2)`; `f1' = ((B10 f0) + (B11 f1)) + (B12 f2)`; `f2' = ((B20 f0) + (B21 f1)) + (B22 f2)`.
It stands where kind 0 forms `d` and the three `read_vec` lines: in the stationary mode within the per-segment pass, after each turn but
the last; in the moving mode between the two turns. `wc_dot`'s `d` is not formed for the read in kind 1. Every other step (turns,
`bef`, the pump, `aft`, RENT, `pre_s`, `before`, `after`) is kind 0's, operation for operation. In the moving mode kind 1 does not
call `$a_exp`.

**Where the bits come from.** The referee (`holon-kernel-ref`, `pinwc.rs` stage `"a2"`) forms `e` in the mode in question and calls
`one_read::bloch(n, e)`. `bloch` uses `+`, `-`, `*`, `/` and `sqrt` only, each correctly rounded, so its bits from given `(n, e)` bits
are the same on any machine. It writes the nine entries row by row. The Node host loads them and never forms a matrix.

## 2. Memory (offsets from `HEADWC`; no new page, `(memory 509 509)` unchanged)

| offset | size | name |
|---|---|---|
| `@104` | 4 | `rkind` i32 (`0` by default) |
| `@108` | 4 | `bcount` i32: matrix entries written since the last accepted `wc_kind` or moving-mode beat |
| `0x91C00` | 72 | `BM0`, row-major |
| `0x91C48` | 72 | `BM1`, row-major, to `0x91C90` |

`@104 .. @111` lie in the free `0x68 .. 0xFF`. `BM0` and `BM1` lie above amendment 1's MTAB (ends `0x91C00`) and below the region's end
`0xA0000`. **`wc_init`** zeroes header bytes `0x0 .. 0x6F` (amendment 1's `0x0 .. 0x67` and the two new fields), then writes amendment 1's
defaults. `BM0` and `BM1` are not touched. No frozen offset moves; amendment 1's state digest (header bytes `0 .. 0x67`) is
unchanged.

## 3. Exports (added; every earlier export keeps its signature)

An accepted i32 export returns `1`. A refused call changes nothing, adds 1 to `refusals`, and returns `0` (i32) or `0.0` (f64).
"Finite" is `abs(x) < inf`.

| export | what it does | refused where (in this order) |
|---|---|---|
| `wc_kind(k i32) -> i32` | `rkind <- k`; `bcount <- 0` | `k` not `0` or `1` |
| `wc_bmat(slot i32, q i32, x f64) -> i32` | entry `q` (row-major, `0 .. 8`) of `BM<slot>` `<- x`; `bcount += 1`. Entries are written in order: slot 0's nine, then slot 1's | `rkind != 1`; `slot` not `0` or `1`; `q` not in `0 .. 8`; `slot * 9 + q != bcount`; `x` not finite; `abs(x) > 1.0` |
| `wc_beat(pump)` (frozen signature) | kind 1, stationary: needs `bcount >= 9`. Kind 1, moving: needs `bcount = 18`, and sets `bcount <- 0` after the beat | kind 1 stationary with `bcount < 9`; kind 1 moving with `bcount != 18`. Refused: no state changes, `t` does not advance, returns `0.0` |

Kind 0's `wc_beat` has no new refusal.

## 4. The referee and the lane

- **`holon-kernel-ref/src/words.rs`**: `Words` gains `rkind`, `bcount`, `BM0`, `BM1`, `wc_kind`, `wc_bmat` and kind 1's read, in
  both modes, in the kernel's order.
- **`pinwc.rs` stage `"a2"`** forms `B` as section 1 says, writes the script's matrix lists (`bmats_a2.json`) and `pinswcb.json`.
- **The lane `wcgpu`** gains `rkind` and the eighteen entries as kernel arguments, set per launch; a beat is one launch. Bit equality
  with the kernel, no fused multiply-add, WCG7's flags.

## 5. Scripts (`gatewcb.mjs`, `pinwc.rs` stage `"a2"`; pins `pinswcb.json`, `pinswcb.sha256`)

**Off every ONE-READ-1 staked point**: axes at `d` in `{7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5}` (amendment 1's); node-law widths
`h` in `{3/512, 5/512}`, `delta = 1.5 h`; `T = 256` in the moving mode; `s = 1.0`. Nothing is drawn.

- **matrices:** at every script axis and width, the referee's `B` bits (kernel mode and platform mode), pinned in full.
- **held, kind 1:** at each script axis, HALF16 and CORNERS under masks `{0}` and `{0, 5, 10}`, `wc_params(0.02, 0.02, 0.01, 0, 1)`:
  FLAV after beats 1, 2, 10, 100, 4,000 with the pump on, then 100 with it off; RENT and the returns. Pinned in full for CORNERS,
  digested (FNV-1a 64, plus the first 8 states) for HALF16.
- **moving, kind 1:** HALF16 with one read at place `p` in `{0, 5, 10, 15}` and CORNERS mask `{0}` (its `b = 1` states read `BM1`),
  at axes `22.0` and `67.0`, `T = 256`, 256 beats, the matrices written before each beat; FLAV and the returns after beats 1, 2, 10,
  100, 256. Digested for HALF16, in full for CORNERS.
- **columns, kind 1:** NODES45 at every script axis and width, mask `{0}`, no pump: `wc_fset` every state to `e_j`, one beat, the
  three `wc_flav`; pinned in full.
- **kinds side by side:** the held and columns scripts again in kind 0, for WB3.
- **refuse:** `wc_kind(2)`, `wc_kind(-1)`; `wc_bmat` in kind 0, out of order, at `slot = 2`, at `q = 9`, with NaN, with
  `1.0000000000000002`; a stationary kind 1 beat with 8 entries written; a moving kind 1 beat with 17; a second moving beat with
  no new entries. Returns, `refusals`, `t` and the state digest (amendment 1's, extended to header bytes `0 .. 0x6F`) pinned.
- **record:** every script of SPEC_WC section 8 and amendment 1 section 6 as it stands, with no `wc_kind` call, and again with
  `wc_kind(0)` inserted immediately after every `wc_init`.

## 6. Gates

- **WB0 kind 0, byte for byte.** Before any other gate: every pin of `pinswc.json` and `pinswca.json` regenerates byte-identical,
  with no `wc_kind` call and with `wc_kind(0)`; `src/c1_table_wc.wat` byte-identical; in every earlier `pins*.sha256` only the
  `kernel.wasm` line changes; `gatewc.mjs` and `gatewca.mjs`, unedited, pass on the amended `kernel.wasm`. EXACT.
- **WB1 bits.** Every pin of section 5 from the kernel equals the referee's in kernel mode. EXACT.
- **WB2 the matrix against the shared path.** In both modes, every `B` the referee writes equals `one_read::bloch(n, e)` called
  directly with the same `(n, e)` bits, in every bit; and at NODES45's state 0 (every `g = 0.0`, so every turn is by `(1.0, +0.0)`),
  one kind 1 beat on `e_j` returns column `j` of `B` in every bit, on the kernel and on the referee. EXACT. (Both hold by
  construction: the first is a copy of bits, the second exact arithmetic on a basis vector. Kept as checks; WB1 and WB3 carry the
  weight.)
- **WB3 kind 1 against kind 0**, platform mode, the held and columns scripts. **Bar, derived:** one application of either kind moves
  a unit-bounded flavour vector by at most `E = 32 u` per component, `u = 2^-53` (ONE-READ-1 amendment 1: `bloch` within `5.1 u` of
  the exact read, the product's three multiplications and two additions, `read_vec`'s own rounding); every other step is the same
  bits in both kinds and is non-expansive in the Euclidean norm (turns are isometries, the read contracts, the pump contracts by
  `1 - a`). So after `N_on` beats with the pump on and then `N_off` with it off, `r` reads each,
  `|f_1 - f_0|_2 <= sqrt 3 E r (min(N_on, 1/a) + N_off)`. Held: every FLAV entry within that bound after each pinned beat. Columns: every entry within `sqrt 3 E`.
- **WB4 the lane.** Every pin of section 5 from the lane equals the kernel's, bit for bit. EXACT. GPU runs within
  `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, refused to start if `nvidia-smi` lists another compute process or the card
  is above 75 C, stopped at 83 C.
- **WB5 regime.** No import, no `memory.grow`, `(memory 509 509)` before and after; every earlier tier's gate script in its recorded
  state; every earlier pin byte-identical.

**WA4 (iii), amendment 1's origin row, read in both kinds:** beside `slowest_rate`, `K = 2 |n^T D n| / (n . n)` (double-double from
`D`'s bits) at most `6 u` in kind 0 and `129 u` in kind 1, derived in ONE-READ-1 amendment 2, section 1. `slowest_rate`'s bracket ends
at `+1e-300`, so a positive kept eigenvalue reads as `1.556e-60`; `K` reads either sign.

## 7. Plants (each a one-line change to a copy; `plantswcb.mjs`, `plantswcb_ref.rs`, `plantswcb_gpu.sh`)

A plant fails if its named gate stays green.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| WB-P1 | the dispatch inverted: kind 0 takes the matrix path | WB0 | every frozen and amendment-1 pin with a read |
| WB-P2 | in the moving mode, `b = 0` states read `BM1` (the width one beat ahead) | WB1 (moving) | every HALF16 state at every beat before the last |
| WB-P3 | the application's sum reassociated, `(B_q0 f0) + ((B_q1 f1) + (B_q2 f2))` | WB1 (held, moving) | the states whose three products round differently under the two groupings; the pins name them |
| WB-P4 | the host's `B` taken from `held_reads::read_matrix(n, e)` in place of `bloch` | WB2 | every entry where the two differ in bits (G0 (i): within `5.7e-16`, not equal) |
| WB-P5 | kind 1's `B` built at width `h (1 + 1e-6)` | WB3 | every state with a read: the entries move by about `1e-6 beta`, above `sqrt 3 E` at these widths |
| WB-P6 | `bcount` not reset after a moving beat | WB1 (refuse: the second beat with no new entries accepted) | the refuse script |
| WB-P7 | the lane reading `BM0` for `b = 1` states | WB4 | CORNERS' odd states in the moving script |
| WB-P8 | WP6's two variants (an import; a `memory.grow` in a dead function), on the amended kernel | WB5 | the module |
| WB-P9 | WA4 (iii)'s `K` dropped, the kept term of kind 0's read shrunk by `2^-48` at state 0 (ONE-READ-1's A2-P1) | WA4 (iii) through `K` | NODES45 state 0 at every script axis and width |

## 8. Outcomes (exactly one, read in this order, after the build step)

- **(d) not certified.** Any of WB0 to WB3 or WB5 red, or a plant of WB-P1 to WB-P6, WB-P8 or WB-P9 missed. ONE-READ-1's G1-op and
  G5-op do not run on the kernel.
- **(b) certified, the lane not.** Not (d), and WB4 red or WB-P7 missed.
- **(a) certified with the lane.** Every gate green and every plant caught.

## 9. The build, one certified step after amendment 1's letter

Committed and pushed on `kernel/wc-build`: the referee (section 4, stage `"a2"`); the fragment (`rkind`, `bcount`, `BM0`, `BM1`,
`wc_kind`, `wc_bmat`, kind 1's read, `wc_init`'s range); WB0 first, then WB1 to WB3, WB5; the lane and WB4; the plants' run; the
letter. Every job through
`~/.local/bin/grace-sched run --owner holon --kind "WC-A2 <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; `CARGO_TARGET_DIR` under `/home/emoore/CIRISHolon/.claude/`.

## 10. Disclosure

Read while drafting: `SPEC_WC.md`, `SPEC_WC_AMEND1.md` (`60a42ad0`), `src/c0_words.wat` at `60a42ad0` (`wc_beat`'s two read sites),
`SPEC_TS.md` on `origin/kernel/ts-build` (kind 1's form), `one_read.rs` at `8f96b5c4` (`bloch`, `read_bloch`), ONE-READ-1's stake and
amendments 1 and 2. Computed for ONE-READ-1, not for this tier, on the referee: `one_read1/amend2_origin.txt` (`7453ce5d`), kind 1's
columns at the origin at the record's point and off the grid. Nothing for this file was built or run.

misfits: M-HOMOG (contacted only through the scheduler's path `~/.local/bin`; nothing in the tier is placed in space), M-DEVICE-CLASS
(contacted: the lane is held to bit equality with the kernel, WB4), M-IDLE-CALIBRATED-TIMEOUT (contacted: the scheduler's timeout is a
per-job limit, section 9), M-PLANT-OBS (each plant read on this tier's scripts, section 7), M-PLANT-SECTOR (each plant's nonzero states
named in its row), M-PROVENANCE-OVERREACH (contacted: WB0 compares pin bytes with recorded digests; a digest names bytes, not which
build ran).

witness: none (a kernel contract for an instrument tier; its gates are bit comparisons with the referee and the record, and one derived
rounding bar; it states no Lean claim)
