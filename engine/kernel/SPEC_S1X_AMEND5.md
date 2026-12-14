# SPEC_S1X amendment 5: lane R's read through `one_read::kraus`, with the two Kraus weights written by the host

Frozen 2026-12-07, committed alone on `kernel/s1x-build` before its build step. One blind review was applied in full
(`engine/kernel/s1x_amend5_prefreeze/`: `REVIEW.md`, the draft as reviewed `SPEC_S1X_AMEND5_DRAFT.as_reviewed.md`, and the review's
off-point scratch). `SPEC_S1X.md` and amendments 1 to 4 stand in every line this file does not replace. This file adds one export,
`sxr_kread`. Nothing in it has been written, built or run.

**Who uses it.** ONE-READ-1, amendment 2, section 5 (d2): G4-op, floor 4's operator-form second read. Through it, `Gamma_1` and the
three class rates at AS1's point are read through `one_read::kraus(P_on s_n, 2 e^-h - 1)` on the lane. Lane R's own `sxr_read`
channel A is `Block::read`, the instrument's order, and stays as it is. **No gate here computes a row of ONE-READ-1 at a staked
point** (section 4).

**What the review found, in plain words.** For every width `h` from `0` to `ln 2`, the two weights `kraus` forms, `c0` and `s1`, are
the instrument's own `c` and `sqrt(2p)` in every bit. With `x = exp(-h)` in `[1/2, 1]`: `2x` is exact, `2x - 1` is exact (Sterbenz),
`(1 + e)/2` gives `x` back and `(1 - e)/2` gives `1 - x` exactly. So `c0 = 1 - sqrt(x)` and `s1 = sqrt(1 - x)`, the numbers
`Block::read` uses (checked over `10^6` widths in the review). Above `ln 2`, `e < 0` and `kraus` refuses. **On lane R the operator
form and the instrument use the same numbers and differ only in the order of the operations.** That order is all that G4-op
against G4 measures, and it is what `E_R(n, h)` (section 5) bounds.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-HOMOG.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 7 is read on section 4's scripts, and its row names the calls in which it
  is nonzero, with the review's landing.
- **M-DEVICE-CLASS.** The device is held to the kernel's bits (XK4), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** `one_read.rs` is named by blob and commit; a digest names bytes, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's timeout is a per-job limit, not a sensor (section 9).
- **M-LOOP-BLIND, M-HOMOG.** Contacted only by "loop" (a program loop over matrix indices; no holonomy or closed path is read)
  and by the scheduler's path `~/.local/bin`; nothing in the tier is placed in space.

witness: none (a kernel contract; its gates compare bits made by the kernel, the referee and the device lane, and two bars derived
in section 5 from the arithmetic; it states no Lean claim)

## 0. The bound source

`engine/crates/holon-closure/src/one_read.rs`, blob `b2884909be82ac7cfadf12a0284e9520de879146` (commit `8f96b5c4`):
`CMat::{mul, dag, add, scale, identity}`, `cmul`, `cadd`, `cconj`, `kraus`, `apply`. It is brought to `kernel/s1x-build`
unchanged, with its module line in `holon-closure`'s `lib.rs`.

## 1. The read, `sxr_kread(sigma2: i32, c0: f64, s1: f64) -> i32`

`c0` and `s1` are written by the host as bits: `e = 2.0 * exp(-h) - 1.0`, `c0 = 1.0 - sqrt((1.0 + e) / 2.0)`,
`s1 = sqrt((1.0 - e) / 2.0)`, `kraus`'s own expressions, with `exp` the mode's (`$a_exp` in kernel mode, Rust's in platform mode).
By the review's finding these are `Block::read`'s `c` and `sqrt(2p)` in every bit. The kernel never forms `e`. On the current block
(`n = 4L`, `nq = 2L`), in this order (binding; every product is `CMat::mul`'s loop: `i`, then `k`, then `j`, a left factor equal to
`[0.0, 0.0]` skipped, which is true for `+0` and `-0`, each sum from `[+0, +0]` by `cadd`):
1. `PHI <- phi(sigma2 / 2)`, as `sxr_read` channel A forms it (amendment 2, closed-list entry 5 in kernel mode): the same call,
   `r_phi_set`.
2. `A[2i + s][2j + t] = [p.re * v0 - p.im * v1, p.re * v1 + p.im * v0]`, with `p = PHI[i] * conj(PHI[j])` (`C`'s product:
   `(a.re b.re - a.im b.im, a.re b.im + a.im b.re)`) and `v = pauli_dot(n)[s][t]` from the header's axis: the G4 harness's
   `a_on` (`one_read1.rs`, `g4`).
3. `A2 = A.mul(A)`.
4. `K0[a][b] = cadd(I[a][b], cmul(A2[a][b], [-c0, +0.0]))`, the product's four multiplications all formed
   (`a.re (-c0) - a.im 0.0`, `a.re 0.0 + a.im (-c0)`), with `-c0` formed by `f64.neg` (never `0.0 - c0`, which turns `-0` into
   `+0`); `K1[a][b] = cmul(A[a][b], [s1, +0.0])` likewise. This is `identity(n).add(A2.scale([-c0, 0.0]))` and `A.scale([s1, 0.0])`
   in bits.
5. `Y = (K0.mul(RHO)).mul(K0.dag())`; `Z = (K1.mul(RHO)).mul(K1.dag())`; `RHO <- Y.add(Z)`. `dag` is read on the fly as
   `conj(K[j][k])`; `cconj` is exact, so the bits are `apply`'s.

**Two facts of this arithmetic, from the review.**
- **`K0` and `K1` are Hermitian in value.** `A[2j+t][2i+s]` is `conj(A[2i+s][2j+t])` exactly (the same two products in the real
  part, `fl(b - a) = -fl(a - b)` in the imaginary part, `pauli_dot`'s `v_ts = conj(v_st)`), so `A`, `A2`, `K0` and `K1` equal their
  adjoints by value; their bits differ only in the sign of zeros, which never survives a sum that starts at `+0`. So `dag` and
  no `dag` give the same bits. The binding text keeps `dag` for `apply`'s form; no plant can convict its absence, and none is staked
  on it.
- **The skip is bit-irrelevant for finite operands** (amendment 2, section 1): a skipped product is `+-0` into a sum that is never
  `-0`. It is kept so the device's loop is the referee's. The order of each sum is what the binding text protects (XK-P3).

`kraus`'s refusal checks (Hermitian, projector, within `1e-12`) are the referee's: `pinr` stage `k` calls `one_read::kraus` on the
same `A`, in the same mode (the kernel-mode `A` and `e` in kernel mode), at every distinct `(sigma2, h)` of a script or a run; a
refusal there stops the script with a printed line. The kernel does not repeat them.

**Returns** `1` when accepted (as `sxr_read`). An accepted call leaves `PHI` at its `sigma2`, as `sxr_read` does, and sets
`out_ok <- 0` before it writes `RHO`, as `sxr_read` does; `OUT` is not written.

**Refused**, in this order: the block or the state not ready (`block_ok`, `state_ok`, as `sxr_read`); `L > 16`; `|sigma2| > 2^24`;
`c0` not finite or not in `[0, C0MAX]`; `s1` not finite or not in `[0, S1MAX]`; the pair:
`|fl(fl(fl((1 - c0)(1 - c0)) + fl(s1 s1)) - 1)| > 4 u` in that order of operations. `C0MAX = fl(1 - sqrt(0.5))` and
`S1MAX = fl(sqrt(0.5))` are the ends of `kraus`'s domain (`e >= 0`); they are literal `f64.const` in the fragment, so
`d5_table_s1x_r.wat` is unchanged. **The pair's bar is derived:** `1 - c0 = r = fl(sqrt x)` exactly (Sterbenz) and
`s1 = fl(sqrt(1 - x))`, so `r^2 + s1^2 = 1 + 2 x d1 + 2 (1 - x) d2` with `|d| <= u`, within `2 u`; the check's own two squares and
sum add at most `2 u`, and the `- 1` is exact. So `4 u = 4.44e-16`, the same at every width (review: at most `2.00 u` over `10^6`
widths). It refuses any pair not from one `e` (for example `s1` from `h/2`); a consistent pair from the wrong `h` passes, and XK1
convicts that (XK-P4). A refused call writes nothing (no `PHI`, no scratch, no `out_ok`, no `RHO`), adds 1 to `refusals_r` and
returns `0`.

**Why `L <= 16`.** The packed stride-`n` scratch in `T1` and `T2` holds six `64 x 64` complex matrices. Campaign 131 and
MOVING-READ-1 run at `L = 12` and `L = 6`, so nothing staked is excluded.

## 2. Memory

No new page; `(memory 525 525)` unchanged. `sxr_kread` works in `T1` and `T2` (amendment 2, `0x90000` and `0xD0000`), which
`sxr_deriv` uses and `sxr_read` channel A uses for `core` (64 bytes at `T1`, written and read within one call), with packed
`n x n` stride `n` (so `n <= 64`): `A` at `T1`, `A2` then `K0` at `T1 + 0x10000`, `K1` at `T1 + 0x20000`, the left product at
`T1 + 0x30000`, `Y` at `T2`, `Z` at `T2 + 0x10000`. The largest entry offset is `0xFFF0` at `n = 64`; `T1 + 0x40000 = T2` and
`T2 + 0x20000 = 0xF0000 < 0x110000`. `K0` is written over `A2` entry by entry (each entry reads only its own `A2` entry); `K1` is
written to its own slot. `sxr_kread`, `sxr_deriv` and `sxr_read` each overwrite the others' scratch; none reads another's. `RHO`'s
other uses are unchanged.

## 3. The referee and the device

- `holon-kernel-ref/src/walkr/`: `kread(sigma2, h)` in both modes: `A` built as step 2 builds it from the mode's `PHI`;
  `one_read::apply(&one_read::kraus(&A, e)?, &RHO)` with `e = 2.0 * exp(-h) - 1.0` and `exp` the mode's. The pin script hands the
  kernel `(c0, s1)` formed from the same `e` by `kraus`'s two expressions, and records `h` beside them. So XK1 compares the kernel,
  run from host-written weights, with `kraus`'s own weights: a wrong host weight turns XK1 red.
- **The device.** `sxr_kread` is translated from the fragment's text, as amendment 2's ruling 5 sets for every lane R export. It is
  **one launch**: one thread owns the block's slot for the whole call, as for every lane R call in `sxr.cu`, so no matrix is read by a
  thread other than the one that finished it (amendment 2's launch-boundary rule: `A`, `A2`/`K0`, `K1`, the two left products, `Y`
  and `Z` are each finished and read by the same thread). A new `OP_KREAD` carries `i0 = sigma2`, `f[0] = c0`, `f[1] = s1`. Every
  instruction it needs is a certified row of the translator (`f64.load/store`, `i32.load` at slot offsets,
  `f64.add/sub/mul/neg/eq`, `i32` arithmetic, `call $r_phi_set`, `$sx_cmul`).

## 4. Scripts (`engine/kernel/gate_s1x/gatek.mjs`; `pinr.rs` stage `"k"`; pins `pinsrk.json`, `pinsrk.sha256`)

**Off every ONE-READ-1 staked point** (its floor 4 grid is V-C, `L = 12`, place 0, `d = +3`, the four spin axes, `h` in
`{1, 2, 4, 16}/512` and their halves): `L` in `{3, 9, 16}` (3 and 9 carry the three classes, which need `3 | L`; 16 is the largest
`L` `sxr_kread` takes); V-C at place 1 and the frame at place 0, the places where `2 sigma` is an integer at `d = +1`; plane
`d = +1`, with `sigma2 = 2 sigma` computed by the host in integers: V-C place 1, `sigma2 = (18 b + 1) mod 2L`; the frame at place 0,
`sigma2 = (2 b) mod 2L`. The host checks `2 sigma == sigma2` against `Plane::sigma` at every call and refuses the script if it
fails. Axes `(0.6, 0, 0.8)` (its exact zero in `n_1` exercises the skip and the signed-zero paths) and `(2, 2, 1)/3`; `h` in
`{3/512, 5/512}`. `k` from L1's generator, seed `0x5358_2026`, restarted per script, as amendment 2, section 6.
**States:** at every `L`, `block_vec(band_plus, qi)` at two drawn `qi`; at `L = 3` and `9` also the three class states `psi_lc`
(G4's, `qi = r (2L/3)`); and one drawn mixed state per `L`, entered by `sxr_rho_set`, which is the referee's `G G^dag / tr`.

- **kread:** for each `L`, axis, `h`, carrier and state: 16 periods of `sxr_kread` then `sxr_walk`, `sigma2` from the plane per
  period; `RHO` digested after periods 1, 2 and 16, and in full at the smallest `L`; the scratch digested after period 1 (FNV-1a
  over `T1 .. T1 + 3 n^2 x 16`), so an `A2`-only fault shows directly; `sxr_fid` per period. And at `c0 = s1 = 0` (`h = 0`): `RHO`
  unchanged in every bit except the sign of zeros, EXACT (`K0 = I`, `K1 = 0`, every product by `1` or `0` exact); it convicts any
  weight sign error.
- **beside the instrument (XK6):** the same periods through `sxr_read(0, sigma2, h)` on the same starting state, both in kernel
  mode.
- **refuse:** `sxr_kread` before `sxr_block`, before `sxr_pure`; at `L = 17`; `c0 = 0.5`; `c0 = -1e-300`; `s1 = 0.7072`;
  `s1` of `h = 5/512` with `c0` of `h = 3/512`; NaN in each; `sigma2 = 2^24 + 1`; and `c0 = -0.0` with its `s1 = 0` (accepted:
  `-0 >= 0`, and `K0 = I` in bits). Then `sxr_deriv`, `sxr_kread`, `sxr_fid_out`: the last returns `-1.0` and adds 1 to
  `refusals_r`. Returns, `refusals_r` and the state digest pinned.
- **record:** every earlier lane R script, unedited.

## 5. The two bars, derived

Frobenius norm, per unit `|rho|_F` (`|rho|_F <= 1` for a density matrix). `u = 2^-53`, `gamma = sqrt 2 (n + 2) u`,
`sigma_n = |n_2| + (n_0^2 + n_1^2)^(1/2)` (the 2-norm bound of `|s_n|`), `c0 = 1 - sqrt(exp(-h))`, `s1 = sqrt(1 - exp(-h))`.
`|P| = |phi| |phi|^T` with `| |phi| | = 1`, so `| |P| |_2 = 1` and `| |A| |_2 <= sigma_n <= sqrt 2`; `| |K0| |_2 <= 1 + c0 sigma_n^2`,
`| |K1| |_2 <= s1 sigma_n`. Each `n x n` complex product rounds by at most `gamma |X| |Y|` entrywise.

**`E_K(n, h)`, one `sxr_kread` against exact arithmetic on the same inputs:**
`E_K = 2 gamma (1 + c0 sigma_n^2)^2 + 2 gamma s1^2 sigma_n^2 + 2 c0 sigma_n^2 (gamma + 12 u)(1 + c0 sigma_n^2) + 20 u`
(`Y`'s two products, `Z`'s two, `A2` and the entries of `K0` and `K1` with the final sum).

**`E_R(n, h)`, one period of the two orders on the same state:** `E_R = E_K + 4 u + 32 u` (`Block::read`'s update `4 u`; the walk on
two different states `32 u`). At `n = 48`, `h = 2/512`, the diagonal axis: `200 u = 2.22e-14`. At `n = 64`, `h = 5/512`: `252 u =
2.80e-14`.

**An erratum in ONE-READ-1 amendment 2 (d2), the bar unchanged.** (d2) took `| |P| |_2 = (sum |phi_i|)^2 = 24`; that is the sum of
`|P|`'s entries, and `| |P| |_2 = 1`. Its `| |K1| |_2 <= 2.09` and `K1` term `0.26 gamma` do not agree with each other. With the
right norm the terms are `2 gamma (1 + c0 sigma^2)^2 = 2.015 gamma` and `2 gamma s1^2 sigma^2 = 0.015 gamma`, and the total is
`200 u`, below the committed `E_R = 256 u`. The committed bar stands; the derivation above is the correct one.

**Propagation.** The exact walk is unitary and the exact read is a unital channel with Hermitian Kraus operators, so both are
non-expansive in the Frobenius norm: two trajectories that start equal stay within `t E_R` after `t` periods, and a fidelity within
`t E_R` (`|psi psi^dag|_F = 1`).

**`X3(n, h)`, kernel mode against platform mode, one `kread` on the same input bits:** `X3 = 2 E_K + I`, with `I` the inputs'
difference: each mode's `l1_sincos` and libm are within 1 ulp of the exact `cos` and `sin` (amendment 4, AS1 (ii)), and the `sf`
product rounds in each, so each `PHI` entry differs by at most `6 u |phi_i|`, `| delta phi | <= 6 u`, `| delta P |_2 <= 12 u`,
`| delta A |_2 <= 12 u sigma_n`; `$a_exp` and libm are within 1 ulp (S4, A2: `1` ulp at most on 4,100 arguments), so `x` differs
by at most `u`, `c0` by at most `2 u` and `s1` by at most `(1/(2 s1) + 1) u`. Then
`I = 2 (1 + c0 sigma_n^2)(24 c0 + 2) sigma_n^2 u + (24 s1^2 sigma_n^2 + sigma_n + 2 s1 sigma_n) u`.

| `n` | `h` | axis `sigma_n` | `E_K` | `E_R` | `I` | `X3` |
|---|---|---|---|---|---|---|
| 12 | 5/512 | 1.4 | `61.7 u` | `97.7 u` | `10.5 u` | `134.0 u = 1.49e-14` |
| 36 | 5/512 | 1.4 | `132.9 u` | `168.9 u` | `10.5 u` | `276.2 u = 3.07e-14` |
| 64 | 3/512 | 1.4 | `212.2 u` | `248.2 u` | `10.1 u` | `434.4 u = 4.82e-14` |
| 64 | 5/512 | 1.4 | `215.8 u` | `251.8 u` | `10.5 u` | `442.2 u = 4.91e-14` |
| 48 | 2/512 | 1.394 (diagonal) | `164.2 u` | `200.2 u` | `9.7 u` | `338.1 u` |

The gates compute `E_R(n, h)` and `X3(n, h)` per call from the script's own `n`, `h` and axis; the table is their value at the
named points. In the review's stand-in, one application differed by at most `2.0 u` on pure states and `11.7 u` on mixed states.

## 6. Gates

- **XK0 the earlier pins.** Every earlier pin and table file (the 17 of XR4, `pinsr.json` and `d5_table_s1x_r.wat` included)
  regenerates byte-identical, and none is edited in git. A `pins*.sha256` file's `kernel.wasm` line names the kernel that lane was
  pinned on and is not rewritten. `pinr.rs`'s default `--scripts` list stays `trig,block,read,refuse`. Stage `k` runs only when
  named, restarts the generator, and writes `pinsrk.json` and `pinsrk.sha256` (`pinsrk.json`, `kernel.wasm`), never `pinsr.json`.
  EXACT.
- **XK1 bits.** Every pin of section 4 from the kernel, run from host-written weights, equals the referee's in kernel mode, run
  from `kraus`'s own weights. EXACT.
- **XK2 the referee against the shared path** (by construction). Platform-mode `kread` is
  `one_read::apply(&one_read::kraus(&A, e)?, &RHO)`. It is printed and decides nothing.
- **XK3 kernel mode against platform mode, per application.** At every call of the kread script, platform-mode `kread` is applied
  to the kernel-mode state before the call; every real and imaginary part of every `RHO` entry, and the fidelity, of the two results
  within `X3(n, h) |RHO|_F` (section 5). The ratio's median, 99.9th percentile and largest are printed. The kernel-mode `PHI`
  (closed-list entries 1 and 5) and the kernel-mode `exp` in the host's weights are the only sources of a difference.
- **XK4 the device.** Every pin of section 4 from the device equals the kernel's, bit for bit; and the PTX build gate (amendment 3):
  every f64 operation `.rn`, no `fma` or `mad`, the count printed. GPU runs within
  `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, through `engine/kernel/gate_s1x/gpu_run.sh bit`, refused to start if
  `nvidia-smi` lists another compute process or the card is above 75 C, stopped at 83 C.
- **XK5 regime.** No import, no `memory.grow`, `(memory 525 525)` before and after.
- **XK6 the two orders on the kernel.** On the kread script's periods, `sxr_kread` against `sxr_read(0, sigma2, h)` on the same
  starting state, both in kernel mode: every part of every `RHO` entry, and the fidelity, within `t E_R(n, h)` after `t` periods
  (section 5). The two have the same `PHI` bits and, by the review's finding, the same weight bits, so only the operation order
  differs. The ratio's median, 99.9th percentile and largest are printed. This is G4-op's comparison on the tier, read here off the
  staked point.

## 7. Plants (each a one-line change to a copy; landings from the review's stand-in, 48 records, `RHO` parts at periods 1, 2, 16)

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| XK-P1 | `K0`'s weight taken as `+c0` | XK1 and XK6 | every period (343,755 of 480,384 parts; 48 of 48 records) |
| XK-P2 | `dag` read on the fly without the conjugate (`K[j][k]` in place of `conj(K[j][k])`), in `Y` and `Z` | XK1 | every period: the Kraus operators are complex, so `K^T != K^dag` (477,845 of 480,384; 48 of 48) |
| XK-P3 | the fragment summing `K0.mul(RHO)`'s `k` in falling order (the referee unchanged) | XK1 | every period (269,837 of 480,384; 48 of 48) |
| XK-P4 | the host writing the weights of `h/2` at a call whose `h` is `h` | XK1 | every call (`1.76e-4` on the largest `RHO` part after one period) |
| XK-P5 | `l1_sincos`'s `C1` moved `1e-8` relative, fragment and referee alike | XK3 | every application on the read's sites. The review's scaling (`1e-9` gives `2.75` times `1.4e-14` a period) puts `1e-8` near `3.9e-13` an application, about `8` times the largest `X3` (`4.91e-14`). The landing is computed on the referee (platform mode against planted kernel mode) before the plants are read |
| XK-P6 | the device summing `A.mul(A)`'s `k` in falling order | XK4 | 194,831 parts; 48 of 48; `A2`: 2,650 of 10,752 in the scratch digest |
| XK-P7 | an import; a `memory.grow` in a dead function | XK5 | the module |
| XK-P8 | `sxr_kread` writing `Y` over `RHO` before `Z` is formed | XK1 | every period (480,167; 48 of 48) |
| XK-P9 | the device built with `-fmad=true` | XK4 (the PTX gate) | every `cmul`'s `a*b - c*d` |

Every gate that can turn red keeps a plant: XK0 by its own regeneration, XK1 (P1 to P4, P8), XK3 (P5), XK4 (P6, P9), XK5 (P7), XK6
(P1). XK2 decides nothing.

## 8. Outcomes (exactly one, read in this order, after the build step)

- **(d) not certified.** Any of XK0, XK1, XK3, XK5 or XK6 red, or a plant of XK-P1 to XK-P5, XK-P7 or XK-P8 missed. ONE-READ-1's
  G4-op is read on the referee, and its branch says so.
- **(b) certified, the device not.** Not (d), and XK4 red or XK-P6 or XK-P9 missed. G4-op is read on the kernel.
- **(a) certified with the device.** Every gate green and every plant caught.

XK2 is printed in every outcome.

## 9. The build

One certified step, built after lane R's letter, so that its outcome composes with the lane's: (b) or (a) here needs lane R at
(c) or better, and (a) here needs lane R's device lane certified. In order: `one_read.rs` brought unchanged; the referee's `kread`;
the fragment's `sxr_kread`; XK0, XK1, XK3, XK5, XK6; the device and XK4; the plants' run; the letter. Every job through
`~/.local/bin/grace-sched run --owner holon --kind "S1X-A5 <what>" --peak <GB> --priority low --timeout 7200 --wait 86400 -- <cmd>`,
one at a time, never detached; `--peak 2` for the Node gates, `--peak 4` for `pinr` stage `k`; `CARGO_TARGET_DIR` under
`/home/emoore/CIRISHolon/.claude/`. The device runs through `gate_s1x/gpu_run.sh bit`.

## 10. Disclosure

Read while drafting: `SPEC_S1X_AMEND2.md` (sections 2, 3, 7, 8, 10, 11), `SPEC_S1X_AMEND3.md`, `SPEC_S1X_AMEND4.md` (`193f9142`),
`S4_RESULTS.md` (A2) on `origin/kernel/s1x-build`; `one_read.rs` at `8f96b5c4`; `moving_read.rs`'s `Block::read`, `rate_fit`,
`rates`; the G4 harness of `one_read1.rs`; ONE-READ-1's stake and amendments 1, 2 and 3. Computed for ONE-READ-1 on the referee, not
for this tier: `one_read1/g4_kraus.txt` and `one_read1/amend2_g4.txt` (G4 at AS1's point through `kraus` and through `Block::read`).
The review ran a Node stand-in off the staked point (`L` in `{4, 8, 9, 16}`, `h` in `{3, 5}/512`, `d = +1`); its landings are
quoted above as the stand-in's. Nothing for this file was built or run.

**The host writes the two weights**, as asked. The review weighed two other forms: the host writing `K0` and `K1` whole (rejected:
it moves `A`, `A2` and the scale arithmetic out of the kernel and out of XK1's sight) and `sxr_kread(sigma2, h)` with the kernel
forming `c0` and `s1` from its own `$a_exp` (equal to `kraus`'s bits by the finding above; it would remove the pair check and
XK-P4). The weights stay as asked.
