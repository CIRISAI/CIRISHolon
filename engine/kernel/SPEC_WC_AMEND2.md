# SPEC_WC amendment 2: a read-kind selector; kind 1, the read as one host-written 3 x 3 matrix `one_read::bloch(n, e)`

Frozen 2026-12-07, after one blind review (`engine/kernel/wc_amend2_prefreeze/review/REVIEW.md`: five must-fix, seven should-fix,
ten builder's gaps), every item applied in one pass; the reviewed text is kept as `engine/kernel/wc_amend2_prefreeze/DRAFT_as_reviewed.md`.
Committed alone on `kernel/wc-build` before its build step. `SPEC_WC.md` (frozen, `80c36f10`), amendment 1 (`SPEC_WC_AMEND1.md`,
`60a42ad0`) and its binding (`SPEC_WC_AMEND1_BIND.md`, `4acaf9c7`) stay in force. This file adds a read kind, amends amendment 1's
WA4 (iii), and changes nothing else. Where it restates them, they bind unless this file says it changes them. Nothing here has been
written, built or run.

**Who uses it.** ONE-READ-1, amendment 2 (`conformance/omega/ONE_READ1_AMEND2.md`, committed alone on main at
`025662c4`): G1-op and G5-op, the operator-form second read of floors 1 and 5, are read on this
tier through kind 1, and the origin's row has one bar in both documents (section 6). Kind 1 is modelled on SPEC_TS's kind 1
(`engine/kernel/SPEC_TS.md`, `origin/kernel/ts-build`), with one difference: WC does not compute `bloch` on the kernel. The host
writes its nine entries as bits from the referee, as it writes the axis (amendment 1, section 1).

**The rule this tier keeps** (frozen): no gate here computes a row of ONE-READ-1 at a point of its grid (section 5).

## 0. The changes in one list

1. **A read kind in the header**, `rkind`: `0` the instrument order (`read_vec`, as frozen and as amendment 1; the default), `1` the
   matrix.
2. **Two matrix slots**, `BM0` and `BM1`, nine f64 each, written by the host from the referee's bits.
3. **Kind 1's read** replaces the three `read_vec` lines, at the same place in both modes, by `f <- read_bloch(B, f)`.
4. **Two exports**, `wc_kind` and `wc_bmat`; every setter that changes `n`, `h`, `s`, the mode or `t` also clears the slots' count.
5. **WA4 (iii)**, amendment 1's origin row, read in both kinds at the stake's bars (section 6).

Kind 0 changes no bit. Every pin of SPEC_WC and amendment 1 regenerates byte-identical (WB0).

## 1. The read, kind 1

`B` is `one_read::bloch(n, e)` (`holon_closure::one_read`, blob `b2884909be82ac7cfadf12a0284e9520de879146`, commit `8f96b5c4`), with
`n = (n0, +0.0, n2)`, the header's axis bits, and `e` the width's exponential as the kernel forms it in kind 0.
- **Stationary mode:** every state reads `BM0`. `BM0 = bloch(n, e)`, `e = exp(-h)`.
- **Moving mode:** a state with `b = 0` reads `BM0`. A state with `b = 1` (CORNERS' odd states, as frozen: `carrier = 1` and `i`
  odd) reads `BM1`. Before beat `t` the host writes `BM0 = bloch(n, e(ht(t)))` and `BM1 = bloch(n, e(ht1(t)))`, with `ht`, `ht1` the
  kernel's own expressions (SPEC_WC section 1; amendment 1's `ht <- s * ht`, `ht1 <- s * ht1` first).
- **The width bits** (review B5). Stationary: `e` is the referee's kernel-mode `exp` of `f64.neg(h)` (S4's `atom4`, the same bits as
  every state's WCE entry); platform mode, Rust's `(-h).exp()`. Moving: `exp(-ht)` after the scale, in the mode's `exp`. Past the end
  `ht1 = 0.0`, and `exp(-0.0)` is computed, not written as a literal: it is `1.0` in both modes, and `bloch(n, 1.0)` is `I` in every
  bit.
- **The moving script's span** (review B4): kind 1 moving runs end at `t = T`. Past the end kind 0's `ht` is not `0` and is negative
  past `1.5 T`, where `e > 1` and `bloch` refuses; so a kind 1 moving beat at `t >= T` is refused (section 3).

**The application**, in `one_read::read_bloch`'s order, from the old `f` (binding):
`f0' = ((B00 f0) + (B01 f1)) + (B02 f2)`; `f1' = ((B10 f0) + (B11 f1)) + (B12 f2)`; `f2' = ((B20 f0) + (B21 f1)) + (B22 f2)`.
It stands where kind 0 forms `d` and the three `read_vec` lines: in the stationary mode within the per-segment pass, after each turn
but the last; in the moving mode between the two turns. `wc_dot`'s `d` is not formed for the read in kind 1. Every other step (turns,
`bef`, the pump, `aft`, RENT, `pre_s`, `before`, `after`) is kind 0's, operation for operation. In the moving mode kind 1 does not
call `$a_exp`.

**Where the bits come from.** The referee (`holon-kernel-ref`, `pinwc.rs` stage `"a2"`) forms `e` in the mode in question and calls
`one_read::bloch(n, e)`. `bloch` uses `+`, `-`, `*`, `/` and `sqrt` only, each correctly rounded, so its bits from given `(n, e)` bits
are the same on any machine (the review's port reproduced them over 104,400 matrices: no entry above `1.0` in magnitude, `1.0` only at
`e = 1.0`, no `-0.0`, `B[i][j]` equal to `B[j][i]` in bits). It writes the nine entries row by row. The Node host loads them and
never forms a matrix. **Signed zeros on the wire** (B9): `wc_bmat` stores the argument's bits, `-0.0` included, and the pins record the
sign; none occurs at the script points.

## 2. Memory (offsets from `HEADWC`; no new page, `(memory 509 509)` unchanged)

| offset | size | name |
|---|---|---|
| `@104` | 4 | `rkind` i32 (`0` by default) |
| `@108` | 4 | `bcount` i32: matrix entries written since the last reset (section 3) |
| `0x91C00` | 72 | `BM0`, row-major |
| `0x91C48` | 72 | `BM1`, row-major, to `0x91C90` |

`@104 .. @111` lie in the free `0x68 .. 0xFF`, after amendment 1's last field. `BM0` starts where amendment 1's MTAB ends
(`0x8DC00 + 0x4000`); `BM1` ends at `0x91C90`, below the region's end `0xA0000`. **`wc_init`** zeroes header bytes `0x0 .. 0x6F`
(amendment 1's `0x0 .. 0x67` and the two new fields), then writes amendment 1's defaults; `BM0` and `BM1` are not touched. No frozen
offset moves; amendment 1's state digest (header bytes `0 .. 0x67`) is unchanged, and nothing earlier reads `0x68 .. 0x6F`.

## 3. Exports (added; every earlier export keeps its signature)

An accepted i32 export returns `1`. A refused call changes nothing (`bcount` included), adds 1 to `refusals`, and returns `0` (i32)
or `0.0` (f64). "Finite" is `abs(x) < inf`.

| export | what it does, in this order | refused where (in this order) |
|---|---|---|
| `wc_kind(k i32) -> i32` | the checks; `rkind <- k`; `bcount <- 0` | `k` not `0` or `1` |
| `wc_bmat(slot i32, q i32, x f64) -> i32` | the checks; entry `q` (row-major, `0 .. 8`) of `BM<slot>` `<- x` (its bits); `bcount += 1`. Entries are written in order: slot 0's nine, then slot 1's | `rkind != 1`; `slot` not `0` or `1`; `q` not in `0 .. 8`; `slot * 9 + q != bcount`; `x` not finite; `abs(x) > 1.0` |
| `wc_beat(pump)` (frozen signature) | kind 1, stationary: needs `bcount >= 9`. Kind 1, moving: needs `bcount = 18` and `t < T`, and sets `bcount <- 0` after the beat | kind 1 stationary with `bcount < 9`; kind 1 moving with `bcount != 18` or `t >= T`. Refused: no state changes, `t` does not advance, returns `0.0` |

**Every accepted `wc_axis`, `wc_params`, `wc_wscale`, `wc_carrier` and `wc_init` also sets `bcount <- 0`** (review M1), so `B` must
be rewritten after any change of `n`, `h`, `s`, the mode or `t`. In kind 0 `bcount` is already `0` (every `wc_bmat` is refused
there), so this store changes no byte any earlier pin reads (WB0). **A refused `wc_beat` is told from an accepted one by `refusals`
and `t`, never by its return** (S7): an accepted beat with the pump off also returns `+0.0`. Kind 0's `wc_beat` has no new refusal.

**The host's call order in kind 1** (B3): `wc_init`, `wc_axis`, `wc_carrier`, `wc_params`, `wc_reads`, `wc_wscale` if any,
`wc_kind(1)`, then the entries; in the moving mode, eighteen entries before every beat. Any later `wc_axis`, `wc_params`, `wc_wscale`
or `wc_carrier` requires the entries again.

## 4. The referee and the lane

- **`holon-kernel-ref/src/words.rs`**: `Words` gains `rkind`, `bcount`, `BM0`, `BM1`, `wc_kind`, `wc_bmat`, the resets of section 3
  and kind 1's read, in both modes, in the kernel's order.
- **Files and stages** (B8): `pinwc.rs` stage `"a2"` forms `B` as section 1 says and writes `bmats_a2.json` (kernel-mode and
  platform-mode lists, keyed by `(axis, h)` for the stationary scripts and by `(axis, s, t)` for the moving ones) and `pinswcb.json`;
  `gatewcb.mjs` imports `wclib.mjs`; pins `pinswcb.json`, `pinswcb.sha256`. In WB0 `gatewc.mjs` and `gatewca.mjs` run unedited against
  `pinswc.json` and `pinswca.json`.
- **`K`** (B1) is computed in `holon-kernel-ref/examples/words_nodes.rs`, beside its text-pinned `slowest_rate`, from `D`'s and
  `n`'s bits: `sum_i sum_j n_i n_j D_ij` in double-double, `i` then `j` rising, each product's error by TwoProduct (exact: a fused
  multiply-add or Dekker's split at `0x1p27 + 1` give the same bits), `n . n` the same way, the quotient of the two leading parts
  rounded once, doubled, in magnitude.
- **The lane `wcgpu`** (B7): the launch gains, after `ht1`, `rkind` (int) and then `BM0[0 .. 9]`, `BM1[0 .. 9]` (double), all eighteen
  passed at every launch, slot 1 unread in the stationary mode; a beat is one launch (as now). `bcount` and the refusals are host
  logic mirrored from the kernel, held by WB4's refuse pins. Bit equality with the kernel, no fused multiply-add, WCG7's flags.

## 5. Scripts (`gatewcb.mjs`, `pinwc.rs` stage `"a2"`)

**Off every ONE-READ-1 staked point**: axes at `d` in `{7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5}` (amendment 1's); node-law widths
`h` in `{3/512, 5/512}`, `delta = 1.5 h`; `T = 256` in the moving mode; `s` in `{1.0, 1.3}`. Nothing is drawn.

- **matrices:** at every script axis and width, the referee's `B` bits (kernel mode and platform mode), pinned in full. (The kernel
  never forms `B`: these pins are the host's bytes read back, and hold by construction.)
- **held, kind 1:** at each script axis, HALF16 and CORNERS under masks `{0}` and `{0, 5, 10}`, `wc_params(0.02, 0.02, 0.01, 0, 1)`:
  FLAV after beats 1, 2, 10, 100, 4,000 with the pump on, then 100 with it off; RENT and the returns. Pinned in full for CORNERS,
  digested (FNV-1a 64, plus the first 8 states) for HALF16.
- **moving, kind 1:** HALF16 with one read at place `p` in `{0, 5, 10, 15}` and CORNERS mask `{0}` (its `b = 1` states read `BM1`),
  at axes `22.0` and `67.0`, `T = 256`, `s = 1.0`, 256 beats, the matrices written before each beat; FLAV and the returns after beats
  1, 2, 10, 100, 256. Digested for HALF16, in full for CORNERS. **And at `s = 1.3`** (S4): CORNERS at `37.0`, mask `{0}`, 256 beats,
  pinned in full; HALF16 at `37.0`, `p = 5`, digested.
- **columns, kind 1:** NODES45 at every script axis and width, mask `{0}`, no pump: `wc_fset` every state to `e_j`, one beat, the
  three `wc_flav`; pinned in full.
- **origin, both kinds:** NODES45 state 0 at every script axis and width: the three columns, `K` and `Gamma` (WA4 (iii)); in kind 0
  also FLAV after 1,000 beats.
- **kinds side by side:** the held, moving and columns scripts again in kind 0, for WB3.
- **after `wc_init`** (S4): kind 1, eighteen entries written, `wc_init`, then the record's axes script for 10 beats; pinned, equal to
  its kind 0 pin.
- **refuse:** `wc_kind(2)`, `wc_kind(-1)`; `wc_bmat` in kind 0, out of order, at `slot = 2`, at `q = 9`, with NaN, with
  `1.0000000000000002`, with `bcount` pinned after each (unchanged); a stationary kind 1 beat with 8 entries written; a moving kind 1
  beat with 17; a second moving beat with no new entries; a moving kind 1 beat at `t = T`; and (M1) kind 1 stationary with 9 entries
  written, then `wc_axis` to another script axis and `wc_beat(1)`, refused; the same after `wc_params`, after `wc_wscale(1.3)` (moving)
  and after `wc_carrier(1)`. Returns, `refusals`, `t` and the state digest pinned. **The state digest** (B6) is amendment 1's, extended
  to header bytes `0 .. 0x6F` and to `BM0` and `BM1` (144 bytes).
- **record:** every script of SPEC_WC section 8 and amendment 1 section 6 as it stands, with no `wc_kind` call, and again with
  `wc_kind(0)` inserted immediately after every `wc_init`.

## 6. Gates

- **WB0 kind 0, byte for byte.** Before any other gate: every pin of `pinswc.json` and `pinswca.json` regenerates byte-identical,
  with no `wc_kind` call and with `wc_kind(0)`; `src/c1_table_wc.wat` byte-identical; in every earlier `pins*.sha256` only the
  `kernel.wasm` line changes; `gatewc.mjs` and `gatewca.mjs`, unedited, pass on the amended `kernel.wasm`. EXACT.
- **WB1 bits.** Every pin of section 5 from the kernel equals the referee's in kernel mode. EXACT. (The matrices pins hold by
  construction; the weight is on the FLAV, RENT and refuse pins.)
- **WB2 the matrix against the shared path.** In both modes, every `B` the referee writes equals `one_read::bloch(n, e)` called
  directly with the same `(n, e)` bits, in every bit; and at NODES45's state 0 (every `g = 0.0`, every turn by `(1.0, +0.0)`), one
  kind 1 beat on `e_j` returns column `j` of `B` in every bit, on the kernel and on the referee. EXACT. **Both parts hold by
  construction** (a copy of bits; exact arithmetic on a basis vector); kept as checks. **The host check that carries weight**
  (S3), EXACT: in the CORNERS moving script, `BM1` written before beat `t` equals `BM0` written before beat `t + 1` in every bit for
  `t < T - 1`, and `BM1` before beat `T - 1` is `I`.
- **WB3 kind 1 against kind 0**, platform mode, the held, moving and columns scripts. **The bar, derived** (review S1; ONE-READ-1
  amendment 2, section 2): one application of kind 1 and one of kind 0, on the same unit-bounded vector, differ by at most `E = 32 u`
  per component, `u = 2^-53` (measured off the grid: `3 u`). The exact turns, read and pump are non-expansive in the Euclidean norm;
  the computed ones add their own rounding on each trajectory, at most `3 u` per component per turn and `2 u` per pump. So per beat the
  difference grows by at most `sqrt 3 E'`, with:
  - held, `r` reads and `r + 1` turns a beat, the pump on: `E'_r = E r + (6 r + 10) u`; after `N_on` beats with the pump on and `N_off`
    with it off, every FLAV entry within `sqrt 3 E'_r (min(N_on, 1/a) + N_off)`;
  - moving, one read between two turns, no pump: `E' = E + 12 u = 44 u`; after `N` beats, every FLAV entry within `sqrt 3 E' N`, read
    at beats 1, 2, 10, 100, 256 (B10), at `s = 1.0` and `s = 1.3`;
  - columns, one beat from `e_j`: the turn before the read is by `delta x 0`, exact; one turn after it: every entry within
    `sqrt 3 (E + 6 u) = sqrt 3 x 38 u`.

  Measured by the review off the grid, against the draft's smaller bars: held at most `3.6 %`, moving at most `2.9e-3`, columns `3 u`
  against `55.4 u`.
- **WB4 the lane.** Every pin of section 5 from the lane equals the kernel's, bit for bit. EXACT. GPU runs within
  `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, refused to start if `nvidia-smi` lists another compute process or the card
  is above 75 C, stopped at 83 C.
- **WB5 regime.** No import, no `memory.grow`, `(memory 509 509)` before and after; every earlier tier's gate script in its recorded
  state; every earlier pin byte-identical.
- **WA4 (iii), the origin, amended** (review M2, S6; the same bars as ONE-READ-1 amendment 2, section 1). NODES45 state 0 at every
  script axis and width. `K = 2 |n^T D n| / (n . n)` (section 4) and `Gamma = slowest_rate(D)`, `D = M - I`:
  - **kind 0:** `K <= 6 u` and `|Gamma| <= 6 u` (`6.661e-16`, derived for `h <= 5/512`: bound `5.13 u`; this replaces amendment 1's
    `1e-15`), and FLAV after 1,000 beats within `1e-14` of `n` (amendment 1's clause, kind 0 only);
  - **kind 1:** `K <= 129 u` and `|Gamma| <= 129 u` (`1.432e-14`, derived: bound `128.2 u`). The FLAV clause is not read in kind 1:
    `B n` is not `n` in bits, and kind 1 drifts from `n` linearly, up to `2.2e-13` after 1,000 beats off the grid (the review); a
    derived bar for it would be `1000 sqrt 3 E = 6.2e-12`, which tests nothing the columns do not;
  - where the kept eigenvalue is positive, `slowest_rate` returns its bracket's end (`1.556e-60`) and `K` carries the row (the review:
    514 of 1,035 off-grid points in kind 0, 313 in kind 1).
- **WCG4 and WCG5 in kind 1** (S2). WCG4 holds by construction in kind 1 (both sectors read `BM0` in the stationary mode) and is read.
  WCG5 (the free corner) is a kind 0 gate and is not read in kind 1: `B n` is not `n`, and `|rho - 1|` reaches `1.72e-14` off the grid.

## 7. Plants (each a one-line change to a copy; `plantswcb.mjs`, `plantswcb_ref.rs`, `plantswcb_gpu.sh`)

A plant fails if its named gate stays green.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| WB-P1 | the dispatch inverted: kind 0 takes the matrix path | WB0 | every frozen and amendment-1 pin with a read |
| WB-P2 | in the moving mode, `b = 0` states read `BM1` (the width one beat ahead), in the fragment and the referee together | WB3 (moving); WB1 cannot see it, and the run records that | every HALF16 state at every beat before the last |
| WB-P3 | the application's sum reassociated, `(B_q0 f0) + ((B_q1 f1) + (B_q2 f2))` | WB1 (held, moving) | the states whose three products round differently under the two groupings; the pins name them |
| WB-P4 | the host's `B` taken from `held_reads::read_matrix(n, e)` in place of `bloch` | WB2 | every entry where the two differ in bits (G0 (i): within `5.7e-16`, not equal) |
| WB-P5 | kind 1's `B` built at width `h (1 + 1e-6)` | WB3 (held, columns) | every state with a read: the entries move by about `1e-6 beta`, above the bars at these widths |
| WB-P6 | `bcount` not reset after a moving beat | WB1 (refuse: the second beat with no new entries accepted) | the refuse script |
| WB-P7 | the lane reading `BM0` for `b = 1` states | WB4 | CORNERS' odd states in the moving script |
| WB-P8 | WP6's two variants (an import; a `memory.grow` in a dead function), on the amended kernel | WB5 | the module |
| WB-P9a | the kept term of kind 0's read shrunk by `2^-48`: `n_q (d (1.0 - 2^-48))` (ONE-READ-1's A2-P1) | WA4 (iii) kind 0, through `K` and through `Gamma` | NODES45 state 0 at every script axis and width |
| WB-P9b | the same term grown by `2^-48`: `n_q (d (1.0 + 2^-48))` (ONE-READ-1's A2-P5) | WA4 (iii) kind 0 through `K` (`10.36` to `10.87` times `6 u`); the `Gamma` row stays green (`slowest_rate` returns `1.556e-60`), and the run records that it did | the same |
| WB-P10 | `wc_params` not resetting `bcount` | WB1 (refuse) | the refuse script's stale-slot lines |
| WB-P11 | the host's `B` for the origin script multiplied by `(1.0 + 2^-45)` entry by entry (ONE-READ-1's A2-P4; largest planted entry `0.999999555`) | WA4 (iii) kind 1 through `K` (`3.95` to `3.99` times `129 u`); `slowest_rate` reads its bracket's end | NODES45 state 0 at every script axis and width |
| WB-P12 | `wc_init` zeroing only `0x0 .. 0x67` | WB1 (after `wc_init`: `rkind` stays `1`) | the after-`wc_init` script |
| WB-P13 | the host one beat late in the moving mode (`BM0 = bloch(n, e(ht(t - 1)))`, `BM1` likewise) | WB3 (moving), and the host check of WB2 | every moving state after beat 1 (the review: FLAV moves `1.06e-3` to `3.51e-3`) |

## 8. Outcomes (exactly one, read in this order, after the build step)

- **(d) not certified.** Any of WB0 to WB3, WB5, or WA4 (iii) in either kind red, or a plant of WB-P1 to WB-P6 or WB-P8 to WB-P13
  missed. ONE-READ-1's G1-op and G5-op do not run on the kernel.
- **(b) certified, the lane not.** Not (d), and WB4 red or WB-P7 missed.
- **(a) certified with the lane.** Every gate green and every plant caught.

Kind 1 is certified at `s = 1.0` and `s = 1.3`.

## 9. The build, one certified step after amendment 1's letter

Committed and pushed on `kernel/wc-build`: the referee (section 4, stage `"a2"`, `K` in `words_nodes.rs`); the fragment (`rkind`,
`bcount`, `BM0`, `BM1`, `wc_kind`, `wc_bmat`, the resets, kind 1's read, `wc_init`'s range); WB0 first, then WB1 to WB3, WA4 (iii),
WB5; the lane and WB4; the plants' run; the letter. Every job through
`~/.local/bin/grace-sched run --owner holon --kind "WC-A2 <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; `CARGO_TARGET_DIR` under `/home/emoore/CIRISHolon/.claude/`.

## 10. Disclosure

Read while drafting: `SPEC_WC.md`, `SPEC_WC_AMEND1.md` (`60a42ad0`), `src/c0_words.wat` at `60a42ad0` (`wc_beat`'s two read sites),
`SPEC_TS.md` on `origin/kernel/ts-build` (kind 1's form), `one_read.rs` at `8f96b5c4` (`bloch`, `read_bloch`), ONE-READ-1's stake and
amendments 1 and 2. Computed for ONE-READ-1, not for this tier, on the referee: `one_read1/amend2_origin.txt` (`7453ce5d`, `4daab4f5`),
the origin's columns in both kinds and the landings of A2-P1, A2-P4 and A2-P5 at the record's point and off the grid. The review's
numbers (Node, V8's libm as stand-in, off the grid) are quoted where used. The review also noted that from `bloch`'s measured `5.1 u`
per entry the kind 1 origin bound would read about `21 u`; `5.1 u` is a measured value, not a derived one, so `129 u` (from
amendment 1's `E = 32 u`) stands, and WB-P11 is its plant. Nothing for this file was built or run.

misfits: M-HOMOG (contacted only through the scheduler's path `~/.local/bin`; nothing in the tier is placed in space), M-DEVICE-CLASS
(contacted: the lane is held to bit equality with the kernel, WB4), M-IDLE-CALIBRATED-TIMEOUT (contacted: the scheduler's timeout is a
per-job limit, section 9), M-PLANT-OBS (each plant read on this tier's scripts, section 7; the origin plants' landings are the
referee's, `amend2_origin.txt`), M-PLANT-SECTOR (each plant's nonzero states named in its row), M-PROVENANCE-OVERREACH (contacted:
WB0 compares pin bytes with recorded digests; a digest names bytes, not which build ran).

witness: none (a kernel contract for an instrument tier; its gates are bit comparisons with the referee and the record, and derived
rounding bars; it states no Lean claim)
