# SPEC_S1X amendment 5: lane R's read through `one_read::kraus`, with the two Kraus weights written by the host

Draft of 2026-12-07, for one blind review; after it, frozen and committed alone on `kernel/s1x-build` before its build step.
`SPEC_S1X.md` and amendments 1 to 4 stand in every line this file does not replace. This file adds one export, `sxr_kread`. Nothing
in it has been written, built or run.

**Who uses it.** ONE-READ-1, amendment 2, section 5 (d2): G4-op, floor 4's operator-form second read. Through it, `Gamma_1` and the
three class rates at AS1's point are read through `one_read::kraus(P_on s_n, 2 e^-h - 1)` on the lane. Lane R's own `sxr_read`
channel A is `Block::read`, the instrument's order, and stays as it is. **No gate here computes a row of ONE-READ-1 at a staked
point** (section 4).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-HOMOG.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 6 is read on section 4's scripts, and its row names the calls in which it
  is nonzero.
- **M-DEVICE-CLASS.** The device is held to the kernel's bits (XK4), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** `one_read.rs` is named by blob and commit; a digest names bytes, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's timeout is a per-job limit, not a sensor (section 8).
- **M-LOOP-BLIND, M-HOMOG.** Contacted only by "loop" (a program loop over matrix indices; no holonomy or closed path is read)
  and by the scheduler's path `~/.local/bin`; nothing in the tier is placed in space.

witness: none (a kernel contract; its gates compare bits made by the kernel, the referee and the device lane, and one bar taken
from amendment 2's XR2 (b); it states no Lean claim)

## 0. The bound source

`engine/crates/holon-closure/src/one_read.rs`, blob `b2884909be82ac7cfadf12a0284e9520de879146` (commit `8f96b5c4`):
`CMat::{mul, dag, add, scale, identity}`, `cmul`, `cadd`, `cconj`, `kraus`, `apply`. It is brought to `kernel/s1x-build`
unchanged, with its module line in `holon-closure`'s `lib.rs`.

## 1. The read, `sxr_kread(sigma2, c0, s1) -> i32`

`c0` and `s1` are written by the host as bits from the referee: `e = 2.0 * exp(-h) - 1.0`, `c0 = 1.0 - sqrt((1.0 + e) / 2.0)`,
`s1 = sqrt((1.0 - e) / 2.0)`, `kraus`'s own expressions, with `exp` the mode's (`$a_exp` in kernel mode, Rust's in platform mode).
The kernel never forms `e`. On the current block (`n = 4L`, `nq = 2L`), in this order (binding; every product is `CMat::mul`'s
loop: `i`, then `k`, then `j`, a left factor equal to `[0.0, 0.0]` skipped, which is true for `+0` and `-0`, each sum from
`[+0, +0]` by `cadd`):
1. `PHI <- phi(sigma2 / 2)`, as `sxr_read` channel A forms it (amendment 2, closed-list entry 5 in kernel mode).
2. `A[2i + s][2j + t] = [p.re * v0 - p.im * v1, p.re * v1 + p.im * v0]`, with `p = PHI[i] * conj(PHI[j])` (`C`'s product:
   `(a.re b.re - a.im b.im, a.re b.im + a.im b.re)`) and `v = pauli_dot(n)[s][t]` from the header's axis: the G4 harness's
   `a_on` (`one_read1.rs`, `g4`).
3. `A2 = A.mul(A)`.
4. `K0 = identity(n).add(A2.scale([-c0, 0.0]))`; `K1 = A.scale([s1, 0.0])`.
5. `Y = (K0.mul(RHO)).mul(K0.dag())`; `Z = (K1.mul(RHO)).mul(K1.dag())`; `RHO <- Y.add(Z)`. `dag` is read on the fly as
   `conj(K[j][k])`; `cconj` is exact, so the bits are `apply`'s.

`kraus`'s refusal checks (Hermitian, projector, within `1e-12`) are the referee's: the host calls `one_read::kraus` on the same
`A`, in the same mode, at every distinct `(sigma2, h)` of a script or a run, and a refusal there refuses the run. The kernel does
not repeat them.

**Refused where** the block or the state is not ready (as `sxr_read`); `L > 16`; `|sigma2| > 2^24`; `c0` or `s1` not finite, `c0`
not in `[0, 1)`, `s1` not in `[0, 1]`. A refused call changes nothing, adds 1 to `refusals_r`, returns `0`.

## 2. Memory

No new page; `(memory 525 525)` unchanged. `sxr_kread` works in `T1` and `T2` (amendment 2, `0x90000` and `0xD0000`), which only
`sxr_deriv` uses, with packed `n x n` stride `n` (so `n <= 64`, `L <= 16`): `A` at `T1`, `A2` then `K0` at `T1 + 0x10000`, `K1` at
`T1 + 0x20000`, the left product at `T1 + 0x30000`, `Y` at `T2`, `Z` at `T2 + 0x10000`. `K0` is written over `A2` entry by entry
(each entry reads only its own `A2` entry); `K1` is written to its own slot. `sxr_deriv` after `sxr_kread`, and `sxr_kread` after
`sxr_deriv`, each overwrite the other's scratch; neither reads the other's. `OUT`, `out_ok` and `RHO`'s other uses are unchanged.

## 3. The referee and the device

- `holon-kernel-ref/src/walkr/`: `kread` in both modes, calling `one_read`'s functions directly in platform mode and on the
  kernel-mode `PHI` in kernel mode.
- The device: `sxr_kread` translated from the fragment's text, as amendment 2's ruling 5 sets for every lane R export.

## 4. Scripts (`gatek.mjs`, `pinr.rs` stage `"k"`; pins `pinsrk.json`, `pinsrk.sha256`)

**Off every ONE-READ-1 staked point** (its floor 4 grid is V-C, `L = 12`, place 0, `d = +3`, the four spin axes, `h` in
`{1, 2, 4, 16}/512`): `L` in `{4, 8, 16}`; V-C at place 1 and the frame list; plane `d = +1`; axis `(2, 2, 1)/3`; `h` in
`{3/512, 5/512}`. Nothing is drawn.

- **kread:** for each `L`, from `block_vec` pure states of each class: 16 periods of `sxr_kread` then `sxr_walk`, with `sigma2`
  from the plane per period; `RHO` digested after periods 1, 2, 16 and in full at `L = 4`; `sxr_fid` per period.
- **beside the instrument:** the same periods through `sxr_read(0, sigma2, h)`, for XK3.
- **refuse:** `sxr_kread` before `sxr_block`, before `sxr_pure`; at `L = 17`; `c0 = 1.0`, `c0 = -1e-300`, `s1 = 1.0000000000000002`,
  NaN; `sigma2 = 2^24 + 1`. Returns, `refusals_r` and the state digest pinned.
- **record:** every earlier lane R script, unedited.

## 5. Gates

- **XK0 the earlier pins.** Every pin of amendments 2 and 4 regenerates byte-identical; in every earlier `pins*.sha256` only the
  `kernel.wasm` line changes. EXACT.
- **XK1 bits.** Every pin of section 4 from the kernel equals the referee's in kernel mode. EXACT.
- **XK2 the referee against the shared path.** In platform mode, `kread` equals `one_read::apply(&one_read::kraus(&A, e)?, &RHO)`
  called directly, with `A` built as the G4 harness builds it, at every call of the kread script. EXACT. (It holds by construction:
  the referee calls those functions. Kept as a check; XK1 and XK3 carry the weight.)
- **XK3 kernel mode against platform mode**: amendment 2's XR2 (b) bar, `1.4e-14 T` absolute on every part of every `RHO` entry and
  on a fidelity after `T` periods, with the ratio's median, 99.9th percentile and largest printed. The kernel-mode `PHI` is the
  only source of a difference.
- **XK4 the device.** Every pin of section 4 from the device equals the kernel's, bit for bit. GPU runs within
  `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, refused to start if `nvidia-smi` lists another compute process or the
  card is above 75 C, stopped at 83 C.
- **XK5 regime.** No import, no `memory.grow`, `(memory 525 525)` before and after.

## 6. Plants (each a one-line change to a copy)

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| XK-P1 | `K0`'s weight taken as `+c0` | XK1 | every `RHO` entry on the read class's sites at every period |
| XK-P2 | `Z` formed with `K1`, not `K1.dag()`, on the right | XK1 | every state with a nonzero `K1 RHO` (`K1` is Hermitian only to rounding; the pins name the entries that change) |
| XK-P3 | the skip dropped in `A.mul(A)` (a `-0` left factor multiplied) | XK1 | the entries whose sum meets a signed zero; the pins name them |
| XK-P4 | the host's `c0` from `1.0 - sqrt(1.0 - (1.0 - exp(-h)))` (the instrument's `c`) in place of `kraus`'s | XK2 | every call where the two expressions differ in bits |
| XK-P5 | `l1_sincos`'s `C1` moved `1e-12` relative in `PHI` (XR-P10's), fragment and referee alike | XK3 | every period's `RHO` on the read sites |
| XK-P6 | the device summing `A.mul(A)`'s `k` in falling order | XK4 | every `A2` entry with more than one nonzero term |
| XK-P7 | an import; a `memory.grow` in a dead function | XK5 | the module |
| XK-P8 | `sxr_kread` writing `Y` over `RHO` before `Z` is formed | XK1 | every period |

## 7. Outcomes (exactly one, read in this order, after the build step)

- **(d) not certified.** Any of XK0 to XK3 or XK5 red, or a plant of XK-P1 to XK-P5, XK-P7 or XK-P8 missed. ONE-READ-1's G4-op is
  read on the referee, and its branch says so.
- **(b) certified, the device not.** Not (d), and XK4 red or XK-P6 missed. G4-op is read on the kernel.
- **(a) certified with the device.** Every gate green and every plant caught.

## 8. The build, one certified step after lane R's letter

`one_read.rs` brought unchanged; the referee's `kread`; the fragment's `sxr_kread`; XK0, XK1 to XK3, XK5; the device and XK4; the
plants' run; the letter. Every job through
`~/.local/bin/grace-sched run --owner holon --kind "S1X-A5 <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; `CARGO_TARGET_DIR` under `/home/emoore/CIRISHolon/.claude/`.

## 9. Disclosure

Read while drafting: `SPEC_S1X_AMEND2.md` (sections 2, 3, 7, 8, 10, 11) and the drafted amendment 4
(`.claude/drafts/s1x_lane_r/SPEC_S1X_AMEND4_ROWS_DRAFT.md`) on `origin/kernel/s1x-build`; `one_read.rs` at `8f96b5c4`;
`moving_read.rs`'s `Block::read`, `rate_fit`, `rates`; the G4 harness of `one_read1.rs`; ONE-READ-1's stake and amendments 1 and 2.
Computed for ONE-READ-1 on the referee, not for this tier: `one_read1/g4_kraus.txt` and `one_read1/amend2_g4.txt` (G4 at AS1's point
through `kraus` and through `Block::read`). Nothing for this file was built or run.

**A choice for the review.** The host writes the two weights, as asked, and the kernel builds `A`, `A2`, `K0` and `K1` itself. The
other way, the host writing `K0` and `K1` whole (`2 n^2` complex entries per distinct `(sigma2, h)`), would leave the kernel only
`apply`, at the cost of a host copy per read. This draft takes the weights.
