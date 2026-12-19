# III-rate: what kind of difference, and the Linux replay

2026-12-19, on `forward/m4-b`, Apple M4 (arm64, macOS 26), rustc 1.95.0 (`engine/rust-toolchain.toml`).
III-rate is paper III's one RUN row (papers/III.md:48, `CLAIMS.tsv`): "1,296 of 1,296 modes at L = 12 give rates
(Gamma, 0, 0)". This is MOVING-READ-1's `read-a 4 12` (record `conformance/omega/moving_read1_runs/read-a_L12.txt`,
commit `0c74eddc`). On this Mac it gives 1184 of 1296 (`../REPLAY_RESULTS.md`, point 1).

**Finding.** The two zero classes are not scatter around a true zero. They are a fixed rounding bias with a known
cause. The floating-point period quaternions of the walk are not unitary: `|q|^2 - 1` is a few eps. Over 512
beats this makes the dark state's fidelity grow by that much on every beat, and the staked Richardson rate
multiplies that drift by `3/h = 768`. The size depends on the last bits of the sines. On this Mac two sines, each
one ulp off in macOS libm, take the count from 1184 to 1289 (section 1b; the close-out agent found this first and
it is confirmed here). Every math library gives its own count: 1077 to 1289 on the builds here, 1296 on the
record's machine. No build on this Mac
reproduces the record byte for byte. Fused multiply-add is not the cause: Rust never fuses on its own, and forcing
fusion moves the count further away. The read class `Gamma_1 = 1.194707e-1` is the same to 7 figures on every
mode and every build.

## 1. The arithmetic

**What the read calls.** `read-a` runs `held_reads::beat_from_n`, which multiplies 15 quaternion factors
`rot(axis, k_a s / 2)`, each built from `cos` and `sin` (`SUBS`, 15 sub-steps). `C::cis` (cos, sin) gives the copy
phases and the plane's `phi(q)`. `two_p` calls `exp`, `rate_fit` calls `ln`, and there are square roots for norms. The
crate never calls `atan2`, `powf` or `mul_add` on this path (they appear only elsewhere in `held_reads.rs`). It has no
eigen-solver: the band vector is `up_along` of the normalised quaternion axis, in closed form. `+ - * / sqrt` are IEEE
correctly rounded on every target. So the only parts that can differ between platforms are the transcendental
calls, which come from the platform's libm, and any fusing of multiply-add.

**Builds.** These are all from a scratch copy of `engine/crates/holon-closure/src` with a one-line dump of each
mode's three class rates (to a file, under `MR1_DUMP`; stdout untouched). The default scratch build's log equals the
worktree build's log byte for byte. For build (b), every `.sin() .cos() .sin_cos() .exp() .ln() .atan2() .powf()` in
`held_reads.rs`, `moving_read.rs` and `bin/moving_read1.rs` went through a trait that calls the `libm` crate 0.2.16
(a Rust port of musl's libm). That patch exists only in the scratch copy. For wasm32, `par_map` runs serially (no
threads), which changes no arithmetic. Every build ran its own `g0` and then `read-a 4 12` with its own floor, as
`replay.sh` does.

| build | how | fused ops in binary | g0 floor `phi` | g0 = record | modes passing (own bar) | at the record's bar `3.543e-13` | largest zero-class value | read-a log sha256 | = record |
|---|---|---:|---|---|---:|---:|---|---|---|
| record | the record's machine | | `3.543173e-15` | | **1296** | 1296 | `3.248e-13` | `6a82814301f11516` | |
| arm64, default | worktree flags | 0 | `3.543173e-15` | yes | 1184 | 1184 | `6.863e-13` | `29c4c7556bee4f39` | no |
| (a) arm64, contraction off | `-C llvm-args=-fp-contract=off` | 0 | `3.543173e-15` | yes | 1184 | 1184 | `6.863e-13` | `29c4c7556bee4f39` | no |
| (a) arm64, contraction forced | `-C llvm-args=-fp-contract=fast` | 336 | `2.655862e-15` | no | 1077 | 1193 | `7.802e-13` | `858c6c2c96ddf761` | no |
| (b) arm64, libm crate | feature `softm` | 0 | `3.219647e-15` | no | 1288 | 1289 | `4.580e-13` | `c63bf495cbd87b16` | no |
| (b) arm64, libm crate, contraction forced | both | 460 | `2.442491e-15` | no | 1260 | 1295 | `3.654e-13` | `393d7680987d47d9` | no |
| (c) wasm32-wasip1, std (wasi-libc, musl) | node 26 WASI | | `3.219647e-15` | no | 1288 | 1289 | `4.580e-13` | `c63bf495cbd87b16` | no |
| (c) wasm32-wasip1, libm crate | node 26 WASI | | `3.219647e-15` | no | 1288 | 1289 | `4.580e-13` | `c63bf495cbd87b16` | no |
| x86-64 macOS libm, Rosetta 2 | `--target x86_64-apple-darwin` | 0 | `3.543173e-15` | yes | 1236 | 1236 | `5.465e-13` | `6b942f8efa7f1bf7` | no |
| x86-64, libm crate, Rosetta 2 | both | 0 | `3.219647e-15` | no | 1288 | 1289 | `4.580e-13` | `c63bf495cbd87b16` | no |
| x86-64 macOS libm, FMA forced, Rosetta 2 | `+fma`, `-fp-contract=fast` | | `2.876172e-15` | no | 1174 | 1224 | `6.426e-13` | `77ed01d8c87c53e3` | no |

What the table shows:

- **No build reproduces the record**, so the table does not identify the record's arithmetic. The record's `g0`
  (floor `3.543173e-15`) matches macOS libm on both arm64 and x86-64, and does not match musl. That fits a libm
  that gets the few `g0` calls to the last bit the way Apple's does and the 15-factor products differently: glibc
  on x86-64 Linux is the candidate. The record's machine was the old box (`/home/emoore`, Linux x86-64), but its
  platform is not written in the record. The CI job settles it (section 4).
- **FMA is not the cause.** Rust does not turn `a * b + c` into a fused multiply-add on its own, on arm64 or
  anywhere else: the default arm64 binary contains 0 `fmadd`/`fmsub` instructions, and turning contraction off
  explicitly gives the same bytes. Forcing contraction (336 fused ops) moves both `g0` and the count further from the
  record (1077).
- **The libm decides.** The libm crate, wasm's musl and the libm crate under Rosetta all give one log byte for byte
  (`c63bf495...`). That is the portable arithmetic: the same bits on every machine. Each platform libm gives its own
  count: Apple arm64 1184, Apple x86-64 1236, musl 1288, the record 1296.

## 1b. The sine decides (the close-out agent's result, checked)

The close-out agent switched each function to the libm crate on its own and found that only `sin` moves the
count. The three arguments where macOS libm and the libm crate differ are `fl(11 pi/4)`, `fl(25 pi/4)` and
`fl(-4 pi/3)`. Checked here independently, with the true sine of each double from `bc -l` at 50 digits:

| argument (bits) | macOS libm | libm crate | correctly rounded | true `sin(x)` |
|---|---|---|---|---|
| `fl(11 pi/4)` `4021475cc9eedf00` | `3fe6a09e667f3bd5` (0.63 ulp off) | `3fe6a09e667f3bd4` | `...3bd4` | `0.70710678118654839058` |
| `fl(25 pi/4)` `4033a28c59d5433b` | `3fe6a09e667f3bce` (0.65 ulp off) | `3fe6a09e667f3bcd` | `...3bcd` | `0.70710678118654761122` |
| `fl(-4 pi/3)` `c010c152382d7365` | `3febb67ae8584ca8` | `3febb67ae8584ca9` (0.62 ulp off) | `...4ca8` | `0.86602540378443841709` |

- **Two sines decide.** macOS libm with only the first two values replaced by their correctly rounded doubles, and
  nothing else changed, gives **1289 of 1296**, largest zero class `4.580e-13`. Its log is byte-equal to the libm
  crate's at the record's floor (`919560254084bbb8`). Without the replacement the same binary gives `29c4c755...`
  (1184).
- **The third does not matter.** `sin(fl(-4 pi/3))` is reached in read-a (the copy phase `cis(-4 pi/3)`), but
  replacing the libm crate's value with the correctly rounded one changes no byte of the log. So the libm crate
  equals a correctly rounded sine for this read, as the close-out agent found.
- **One ulp moves a rate by up to `4.84e-13`.** The per-mode zero classes of macOS libm and of the libm crate differ
  by up to `4.839e-13` (median `1.2e-16`: most modes do not use those sines). That is above the bar `3.543e-13`.
- **The libm crate's count depends on the floor.** At the record's floor (the manifest injects
  `MR1_PHI=3.543173e-15`) it is 1289. At its own `g0` floor `3.219647e-15` (the stake's procedure) it is 1288.
- **Four arithmetics.** macOS arm64 (1184), macOS x86-64 (1236), the libm crate, musl and a correctly rounded sine
  (1288 at their own floor, 1289 at the record's), and the record's (1296). Only the record's clears the bar on all
  1296 modes.

## 2. The zero classes: a fixed bias, not noise

Per-mode values (`dumps/*.dump.gz`; `zero_classes.mjs`, output `zero_classes.txt`; `z` = the two zero-class rates,
2592 values per build):

| build | min `|z|` | median | p90 | max | mean `z` | `z > 0` | in `[bar/2, 2 bar]` | failing modes | `max |z1 - z2|` |
|---|---|---|---|---|---|---|---:|---:|---|
| Apple arm64 | `0` | `9.33e-14` | `3.19e-13` | `6.86e-13` | `-1.28e-13` | 588 of 2592 | 1054 | 112 | `2.5e-14` |
| Apple x86-64 | `4.5e-20` | `9.18e-14` | `2.90e-13` | `5.47e-13` | `-7.81e-14` | 950 | 824 | 60 | `1.3e-14` |
| libm crate / musl | `0` | `9.05e-14` | `2.26e-13` | `4.58e-13` | `-4.87e-14` | 984 | 526 | 8 | `1.3e-14` |
| arm64, fused | `2.0e-19` | `9.65e-14` | `3.23e-13` | `7.80e-13` | `-1.23e-13` | 588 | 1024 | 219 | `1.2e-14` |
| libm crate, fused | `2.6e-19` | `8.82e-14` | `1.90e-13` | `3.65e-13` | `-5.55e-15` | 1308 | 486 | 36 | `1.2e-14` |
| x86-64, fused | `3.8e-19` | `9.19e-14` | `2.40e-13` | `6.43e-13` | `-7.14e-14` | 977 | 806 | 122 | `1.3e-14` |

**Which modes fail and why.** Every failing mode fails on size (`|z| > bar`). None fails on `|z1 - z2|`: within a
mode the two zero classes agree to `2.5e-14`. On Apple arm64 the 112 modes are spread over 30 of the 54 patterns of
`k` (in units of `2 pi / 12`). They are densest at `(1,1,6)` (5 of 12), `(1,5,6)` (8 of 24) and `(1,4,5)` (11 of 48).
No pattern fails whole, and the lattice gives no reason for a mode to fail. Which modes fail changes with the
arithmetic: of x86-64's 60, only 3 are among arm64's 112, and of the fused build's 72, only 5. The values come in
steps (`-9.19e-14`, `-1.84e-13`, `-2.26e-13`, `-3.18e-13`, `-4.53e-13` recur hundreds of times), and they lean
negative (588 of 2592 positive on arm64). Both facts point to whole ulps, not to random noise.

**The cause, measured.** For the worst mode (index 1292, `k = (5.7596, 5.7596, 2.0944)`), the fidelity of a zero
class does not stay at 1. It rises by 8 ulp(1^-) on every beat (`(F - 1)/ulp`: `+516` at beat 64, `+4108` at beat
512), at both `h` and `h/2`. So `G(h) = G(h/2) = -8.9e-16`, and the rate `(4 G(h/2) - G(h)) / h = 3G/h = -6.86e-13`.
The same probe on the libm crate gives `+1346` at beat 512 and `-2.24e-13`. The drift does not depend on `h`, so the
read does not cause it. The walk causes it. `B_q = su2(q)` has `B_q^dag B_q = |q|^2 I` exactly, so a state carried at
the three copies grows by `|q_r|^2 - 1` per beat. The probe `qnorm` computes `delta_r = |q_r|^2 - 1` in
double-double for the three copies `q_r = r 4pi/3`. The prediction `-(3/h) mean_r delta_r` matches the dumped zero
classes with correlation **0.992** (Apple arm64), **0.991** (Apple x86-64) and **0.985** (libm crate), mean miss
`1.2e-14` to `1.7e-14`. The mean `delta` runs from `-1.7` to `+4.0` eps (arm64), `-2.0` to `+3.3` (x86-64) and `-1.7`
to `+2.7` (libm crate), and a single copy reaches 8 eps.

**What this means.** In exact arithmetic `|q| = 1` and the zero classes are exactly zero (the copies are dark: the
cube roots of unity cancel `phi^dag psi`). The computed values are `768 x` the rounding error of a product of 15
unit quaternions. This is a rounding-level quantity with a structure: a per-mode bias fixed by the libm's last bits
in `cos` and `sin`, amplified by `3/h`. There is no ill-conditioned eigenproblem. The only amplification is the
Richardson factor `3/h = 768`, which turns `1 eps` of per-beat norm error into `1.7e-13` of rate. Across the six
arithmetics the zero classes reach `3.7e-13` to `7.8e-13`, and the per-mode values move between arithmetics by up to
`7.8e-13` (median `9e-14`). That is the honest noise floor of this read at `h = 2/512`. It is reported here and is
not a bar. The read class sits `1.5e11` times above it.

## 3. The bar

**Its derivation, quoted.** MOVING-READ-1's stake (`conformance/omega/MOVING_READ1_STAKE.md:318-319`): "The floor
`phi` is the largest residual of G0's reproductions. Every "zero" bar is `100 phi`. Every "distinct" bar is
`> 100 phi`. If `100 phi > 1e-8`, G0 is red." Ruling 2 (`MOVING_READ1_RULINGS.md:36-37`), as implemented: "The
largest residual of D2's checks (`M n = n`, the trace, the determinant) over every free (mode, place) at `L = 16` and
`32`, floored at machine epsilon if the residual is smaller." KEYSTONE-1's stake takes the zero bar as `100 phi`
(`KEYSTONE1_STAKE.md:174-176`: "two below the zero bar and equal within it"), and "The bars are the frozen stakes'
own. KEYSTONE-1 adds none to these reads." Its amendment 1 "changes two reading rules ... and nothing else: no
branch, no bar, no expected outcome." The bar was fixed before the run, and neither amendment touched it.

**What `phi` measures.** `phi` is the largest one-shot residual of 3x3 rotation identities on the period matrices:
`3.543e-15 = 16 eps` on Apple libm, `3.220e-15` on musl, `2.66e-15` fused. It is itself platform-dependent, so the
bar moves with the platform too (`3.543e-13`, `3.220e-13`, `2.656e-13`).

**Whether it bounds this.** No. A one-shot residual of one product, times 100, does not bound a drift summed over
512 beats and multiplied by `768`. A mode passes only if `|mean_r delta_r| <= 100 phi h / 3 = 4.6e-16 = 2.08 eps`.
That asks a product of 15 rounded rotations to be unitary to about 2 eps. No error analysis promises that: the
standard worst-case estimate grows with the 15 factors and their 14 products, and reaches tens of eps. On the
evidence it is not met: arm64 reaches 4.0 eps on the mean and 8 eps on one copy. The record's 1296 of 1296 cleared
the bar by 8 % on its machine's libm, and four other arithmetics miss it on 8 to 219 modes. Changing the bar is the
research lead's call, and this page proposes none.

**What the record establishes and what it does not.** It establishes, on every arithmetic tried, that one class
rate is `Gamma_1 = 1.194707e-1` on all 1296 modes, the two others agree with each other to `2.5e-14`, and both are
at most `7.8e-13` (`6.5e-12` of `Gamma_1`), with that size explained to correlation 0.99 by the walk's rounding.
That is rank one at a separation of eleven orders of magnitude, on two machines and six arithmetics. It does not
establish "1296 of 1296 below `100 phi`" as a property of the read: that count is a property of one libm. At
`3e-13` precision, the evidence says the other two classes are zero up to the walk's own floating-point drift and
says nothing finer. A statement "zero to `x`" with `x` below `~8e-13` needs the walk in other arithmetic: exact
quaternions on the record's rational angles, double-double, or renormalising `q` each beat (each a change to the
instrument, and the stake's owner's call).

## 4. The Linux replay (CI)

`.github/workflows/m1-replay.yml` runs on a pull request touching `conformance/m1/**` or the workflow file, and on
`workflow_dispatch`. It has one job on `ubuntu-latest` (x86-64, glibc) with the toolchain pinned by
`engine/rust-toolchain.toml` and a 20-minute limit. It builds `moving_read1` twice: with default flags, and with
`-C target-feature=+fma -C llvm-args=-fp-contract=fast`, because `+fma` alone fuses nothing in Rust. For each build it
runs `g0`, then `read-a 4 12` with `MR1_PHI` from that `g0`, twice. If `g0`'s floor differs from the manifest's
`3.543173e-15`, it also runs read-a with the manifest's floor, as `replay.sh` does through the manifest. It also builds a third
binary from a copy of the crate patched in the runner to use the libm crate (the repository's crate stays
untouched), to see whether Linux then gives this Mac's `c63bf495...` (1288) and `91956025...` (1289). A small C
program prints glibc's `sin` at the three disputed arguments in hex beside the macOS, libm-crate and correctly
rounded values; `volatile` and `-fno-builtin` keep gcc from folding them at compile time. It prints
the platform (glibc version, whether the CPU has FMA), both logs' sha256, whether the two passes are equal, whether
the log is byte-equal to the record (else the first differing lines), the count of modes passing, the largest
zero-class value, and one line `III-rate (<build>): REPRODUCED` or `NOT REPRODUCED`. It exits 0 either way and
uploads the logs as the artifact `m1-replay-iii-rate`. On this Mac, a dry run of its replay step on the arm64 binaries
(with `sha256sum` and `ldd` shims) printed `NOT REPRODUCED` with 1184 and 1077 and exited 0.

**How to read its output.**

- `default: REPRODUCED`: the record's arithmetic is x86-64 glibc. III-rate is replayed on its platform, and
  `1296 of 1296` stands as a fact about that platform. Section 3 still applies: the margin is 8 %, and other libms
  read 1184 to 1289.
- `default: NOT REPRODUCED` with the count printed: the record matches none of the seven arithmetics here and not
  CI's. A glibc version older than the runner's would be the next suspect (the old box's glibc version is owed from
  its machine record when it returns). The log's sha256 can be checked against the known logs the job lists.
- The `sin(...)` lines show in one look whether glibc rounds the two deciding sines like macOS (`...3bd5`,
  `...3bce`), like the libm crate (`...3bd4`, `...3bcd`), or splits them. If glibc matches neither and the default
  build REPRODUCES, glibc is the fourth arithmetic, and the sines account for it.
- `libm` should print `c63bf495...` and, at the record's floor, `1289`, exactly as here. That checks that the
  portable arithmetic is portable across operating systems.
- `fma` gives this Mac's `1184` only if this Mac fused, and it does not (0 fused ops). Expect the `fma` build to give
  a fifth count, near the Rosetta FMA build's `1174` if glibc behaves like Apple's x86-64 libm. Its purpose is to show
  that fusion is one more arithmetic, not the explanation.
- Pass 1 equal to pass 2 shows determinism. On this Mac the bytes are equal at 1 and 4 threads and across passes.

The job has not run: dispatching it, or opening the pull request that triggers it, is the research lead's call
(`gh workflow run m1-replay`).

## Exact sines: a proposal for an instrument amendment (not done)

Every `sin` and `cos` argument in read-a is an integer multiple of `pi/24`. A probe logged all 103 distinct
arguments, and none falls outside that set. The instrument now evaluates `sin(fl(n pi/24))`: the sine of the double
nearest the angle, which is not the angle. For example `sin(fl(11 pi/4)) = 0.70710678118654839`, 8 ulp away from
`sin(11 pi/4) = sqrt(2)/2`. Replacing these calls with the exact values of the angle, rounded once (`sin(n pi/24)`
and `cos(n pi/24)` take closed forms in `sqrt 2`, `sqrt 3`, `sqrt 6`; 48 constants, or a correctly rounded `sinpi`
on the rational argument), would make every trigonometric value the same bits on every IEEE machine. It would remove
the libm dependence that moves the count. Three limits:

- It is a fifth arithmetic. It reproduces neither the record nor this Mac, and it gives its own count, so it is an
  instrument amendment, committed before a rerun.
- `exp(-h)` (one value) and `ln F` stay libm calls. They did not move the count here. They could be pinned the same
  way (the libm crate, or correctly rounded functions).
- It does not make the zero classes zero. The 15-factor quaternion product still rounds, so the drift `768 x
  (|q|^2 - 1)` stays at about `1e-13`, the same on every machine. Making the zeros vanish takes renormalising `q`
  each beat or an exact period (the angles are cyclotomic). Either changes the read, and either is the stake owner's
  call.

## What paper III may say about III-rate today

"1,296 of 1,296" holds on one arithmetic, the record's, and fails on three: macOS arm64 1184, macOS x86-64 1236, and
the libm crate, musl and a correctly rounded sine 1288 (1289 at the record's floor). The bar `100 phi = 3.543e-13`
sits below the effect of a single last-bit change in one sine (up to `4.84e-13` on a zero-class rate). So the bar does
not bound the arithmetic's own noise, and the count of modes under it is a property of the libm, not of the read.
The read does establish, on all four arithmetics, that on every one of the 1,296 modes one class has the rate
`Gamma = 0.1194707` and the other two are below `6.9e-13` (the record prints `3.248e-13`). On the three arithmetics
here, where each mode was dumped, the two also agree with each other to `2.5e-14`. Including the
forced-fusion builds, they stay below `7.8e-13`, about `6.5e-12` of `Gamma`. That size is explained mode by mode
(correlation 0.99) as `768` times the floating-point non-unitarity of the period quaternion. That is an observation
of this read's noise, not a new bar. Paper III can state rank one, `(Gamma, 0, 0)` on every mode, with the zeros
zero to the walk's rounding (`<= 6.9e-13` on four arithmetics), and the count 1,296 of 1,296 as the record's
machine's. A restated bar, or the exact-sine amendment above, is the research lead's call.

## Files

- `zero_classes.mjs`: the per-mode analysis (`node zero_classes.mjs NAME=DUMP:PHI ... --qnorm NAME=DUMP:QNORM ...`).
  Its output is `zero_classes.txt`; the command that wrote it is its first line (the dumps below, with each
  build's floor).
- `dumps/<build>.dump.gz`: per mode `k0 k1 k2 r0 r1 r2` (read order) for six builds (the wasm builds' dumps equal
  `libm-crate`'s). `dumps/<build>.qnorm.gz`: per mode `delta_0 delta_1 delta_2 mean pred`. Both come from the scratch
  build, which is not in the worktree.
- `.github/workflows/m1-replay.yml`: the Linux replay.
