# S1X part M (the mode lane): results, step by step

The contract is `SPEC_S1X.md` (frozen at `10ac1d5f`). Each step below is certified before the next. Records are in
`s1x_runs/`. Scripts: `gate_s1x/` (Node `.mjs`, the gates), `../crates/holon-gpu/s1x/` (the translator and the
device's hand-written loop and launch).

## Step 1. The device's first bits: GREEN

The translator (`holon-gpu/s1x/translate.mjs`, section 5's table) took `l1_sin`, `l1_cos` (through `$l1_sincos`),
S0's `$atan`, and the two one-instruction leaves `f64.sqrt` and `f64.div` from a gate build that adds exports and
those two leaves and nothing else (`gate_s1x/step1_exports.wat`). Six device functions, 776 C statements. The device
lane was built with `nvcc -O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89 -Xcompiler
-fno-fast-math,-ffp-contract=off` (nvcc 12.0.140, driver 580.142) into a binary carrying `sm_89` code, so nothing
is compiled at run time.

| item | read | verdict |
|---|---|---|
| PTX build gate (rule 1) | 91 f64 add/sub/mul/div/sqrt, every one `.rn`; no `fma`, `mad`, `rcp`, `.approx` | GREEN |
| `l1_sin`, 2^22 arguments (4,107 pins, 90 half-integer and 10,488 near-half arguments, 10 edges, 5 traps, the rest drawn) | 0 differ at 64x1, 256x127, 1024x(largest), and twice more at 1024x(largest); the 5 traps (NaN, +-inf, +-64) set the flag | GREEN |
| `l1_cos`, the same arguments | 0 differ at every shape and twice over | GREEN |
| `$atan`, 2^22 (8 edges, 206 at its branch points and +-inf, the rest drawn over the whole range) | 0 differ | GREEN |
| `f64.sqrt`, 2^22 (9 edges, 65,536 subnormal operands, the rest drawn over the whole range) | 0 differ | GREEN |
| `f64.div`, 2^22 (248 edge pairs, 131,072 with a subnormal operand, 131,072 with a subnormal result, the rest drawn) | 0 differ | GREEN |
| XP22, fused multiply-add on | PTX gate RED (22 fused instructions, 41 f64 ops without `.rn`); 40,043 arguments differ (sin 17,704, cos 17,550, atan 4,789) | CAUGHT |
| XP26, `round` for `f64.nearest` | PTX gate RED (one `add.rz.f64`); 10 arguments differ, all at half-integer `x * INVPIO2` (sin 8, cos 2) | CAUGHT |

Builds: gate kernel `1ffaf3fd…` (from `kernel.wasm` `fcb2b1be…`), leaves `bec5c049…`, PTX `8dab778f…`, binary
`0bb7f386…` (`s1x_runs/step1_device_build.log`).

Read honestly: `nvidia-smi` printed throttle reasons `0x24` (software power cap and software thermal slowdown, at
72 C) the moment the run ended; at the start and a minute later it was `0x1` (idle). Clock state changes no bit
here.

**Departures from the letter, step 1.**
- The translator reads the fragments' text as `wasm-tools print` prints the joined kernel (flat form), not the
  folded `.wat` files directly. It is the same instruction sequence, read from the parser's own print.
- "4096 of each function's own pins": only `l1_sin` and `l1_cos` have pins (`pinsl1.json`'s trig script, 4,096
  plus its 11 specials). `$atan`, `sqrt` and `div` have no pins of their own in any committed pin file; their
  arguments are drawn and edge arguments only.
- `sqrt` has no "operands whose results are subnormal": the square root of the smallest subnormal is `2^-537`.
  Negative edge arguments of `sqrt` other than `-0` are left out (their result is NaN, which section 10 excludes).
- `div` edge pairs whose quotient is NaN (`0/0`, `inf/inf`) are left out by the same rule.
- The gate build's leaves are named `g_sqrt`, `g_div`, and `$atan` is exported as `g_atan`.

## Step 2. The frozen crate, the two modes, XG2(a), XG3(0): GREEN

The frozen crate `frozen/drift1/` is the bank snapshot's (`refs/bank/2026-12-07/kernel/spec-s1x`), checked file by file before use:
every file of section 1's table has the digest section 1 gives and equals `git show 10559da8:<path>`, and `git branch -r --contains
10559da8` names `origin/omega/drift1` (FG1). Its own `Cargo.toml` and `lib.rs` hold only the four modules; `engine/Cargo.toml` excludes
it. The referee is `holon-kernel-ref/src/walkx/` (`trig.rs` the mode switch, `quat.rs` and `drift.rs` the bound functions moved source
for source, `record.rs` section 2's record and its refusals, `scripts.rs` section 6's scripts and the exports' bookkeeping). The moved
host is `holon-kernel-ref/examples/drift1x/` (`main.rs` is `drift1.rs` with its imports, a `--backend` switch and a request file
changed, nothing else; `bx.rs` answers every call to a bound function from the chosen backend).

| gate or plant | read | verdict |
|---|---|---|
| FG1 / XG2(a) digests | 9 of 9 files equal to section 1 and to `10559da8` | GREEN |
| XG2(a) bits, platform mode against the frozen crate | mode script 13 x 1,024 records, edge script 13 x 36, schedule script 3 x 48: 0 differ | GREEN |
| XG3(0), frozen crate | `modes` and `tb` at lattice 32 and 16: 265 + 265 + 14 + 14 VALUES and BRANCH lines, byte for byte | GREEN |
| XG3(0), the moved host with the referee in platform mode | the same 558 lines, byte for byte | GREEN |
| XP15 (platform mode calling the kernel's sine in `rot`) | XG2(a) red on every function of the mode script | CAUGHT |
| XP16 (one character of `src/drift.rs` changed in a copy) | XG2(a) red on the digest | CAUGHT |
| XP19b (one character of one VALUES line changed) | XG3(0) red | CAUGHT |

Reported: `beat` with `p = 1` against `driven` with `lambda = 0`: 1,024 of 1,024 equal in bits (nothing depends on it). This
machine: glibc 2.39, rustc 1.95.0. Records: `s1x_runs/step2_xg2a.txt`, `step2_xg3_0.txt`, `step2_plants.txt`.

**Departures from the letter, step 2.**
- **NaN outputs.** At the edge script's `k = 0` (and wherever `|u| = 0` or `s = 0`) the instrument's own functions return NaN (`eig_plus`
  divides by `|u| = 0`; the jets divide by `s = 0`): 324 NaN outputs over the edge script's 13 functions. Two NaNs of different sign
  bits occur (fn 9 at `k = 0`: `0xfff8…` against `0x7ff8…`, the same source compiled in two crates). XG2(a) counts a NaN against a NaN
  as equal, by section 10's rule that NaN results are outside every bit comparison, and prints the count. SPEC.md section 2 says no
  routine may return or store a NaN; section 2 of SPEC_S1X lists no refusal for an output that is NaN. This is a gap in the contract;
  the kernel (step 3 on) stores what the bound order computes, NaN included, unless the research lead rules otherwise.
- `l2_atan2` at `y = -0` (which `sx_atan2` passes on, "`-0` included") follows fdlibm's quadrant word as L2's built `$b2_atan2` does
  (`-0` for `x >= +0`, `-PI` for `x <= -0`); SPEC_L2's text names only `y >= +0`. On `y >= +0` the two are the same.
- The section 6 scripts' choices the contract leaves open are written in `scripts.rs` (the mode script's per-function draws, the
  edge script's points `0.7 e_a`, the faces with the other components `0.4`, `-0.9`, the strengths `0` and `0.35`).
- The moved host reads host arithmetic from the frozen crate (the held patterns, the schedules, the campaign's gates and the
  functions section 2 does not bind, such as `c1c2_check` and the walker); every direct call to a function of section 2 goes through
  `bx`. Inside the frozen crate's unbound functions, calls to bound functions stay the frozen crate's.

## Step 3. M1: functions 1 and 2, `sx_acos`, `sx_atan2`, the record and the batch: GREEN

`src/d0_modex.wat` (hand-written) and `src/d4_table_s1x.wat` (generated by `pinx.rs`). The fragment's leaves take and return values
only; a sine argument that fails section 1's check is never passed to `l1_sincos` and raises a `bad` result that every leaf passes up,
so the record is refused, never trapped. `$sx_atan2p` is written from SPEC_L2's text (L2's fragment is not joined on this branch).
`(memory 508 508)`; `$HEADX = 0x1F30000`. Pins: `pinsx.json` (written by `pinx.rs --fns 1,2`, kernel mode), digests `pinsx.sha256`.

| gate or plant | read | verdict |
|---|---|---|
| XG1 trig | `sx_acos` and `sx_atan2` digests over 4,096 each equal; 19 of 19 specials equal | GREEN |
| XG1 mode | fns 1, 2: 1,024 records each, digest and the first four records equal | GREEN |
| XG1 edge | fns 1, 2: 36 records each, value by value | GREEN |
| XG1 refuse | 8 of 8 calls (unknown fn, count 0 and 1025, `sxm_lams(4097)`, a NaN in LAMS, a good LAMS, the record cases of fns 1 and 2) | GREEN |
| XG2(b) trig | `sx_acos` worst `4.4e-16`, `sx_atan2` worst `4.4e-16` (bar `1e-15`) | GREEN |
| XG2(b) fns 1, 2 | ratio to bar: median 0, 99.9th percentile `5.6e-3` and `6.7e-3`, largest `6.7e-3` and `1.1e-2` (mode); edge largest `2.0e-3` | GREEN |
| XG4 | 15 earlier pin and table files regenerated byte-identical; gates of S0, S1R, S2, S1, S3, S4, L1 green and S1P in its recorded state (branch (b), Q5 red with the same line); no import, no `memory.grow`, `(memory 508 508)` | GREEN |
| XP9 (the frame's product order) | XG1 red: mode fns 1 and 2, edge | CAUGHT |
| XP10 (`omega_of` as `sx_acos(w)`) | XG1 red: `O4` of fns 1 and 2 | CAUGHT |
| XP11 (driven scaling only the half-angle sub-steps) | XG1 red: fn 2 mode, edge, refuse | CAUGHT |
| XP14 (the refused record let through to `l1_sincos`) | XG1 refuse red: a trap in place of the refusal | CAUGHT |
| XP17 (C1 moved `1e-12` relative, fragment and referee alike) | XG2(b) red (fn 2); XG1 of the planted kernel against the planted referee's pins green, as the contract expects | CAUGHT |
| XP20a (an import), XP20b (a `memory.grow` in a dead function) | XG4 red (the kernel does not instantiate without the import; the static count finds the `memory.grow`) | CAUGHT |

Kernel `kernel.wasm` `240c722d…` (123,931 bytes). The gates and plants of earlier tiers that name the page count moved from 497 to 508
(`gate.mjs`, `gate1r.mjs`, `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate3p.mjs`, `gate4.mjs`, `gatel1.mjs`, `plants1r.mjs`,
`plants4.mjs`), and the `kernel.wasm` line of each digest file that carried the current kernel. Records: `s1x_runs/step3_*.txt`.

**Departures from the letter, step 3.**
- XP9 is planted in `$sx_frame`, which both `beat` and `driven`'s `frame_d` call (the fragment writes the frame once); it turns fn 1
  red as well as fn 2.
- XG2(b)'s bars for functions the contract's list does not name are written in `gatex_tol.rs`: `beat_grad`'s derivative quaternions
  take the quaternion bar; `u1`, `u2` of the jets take `1e-13 max(1, |value|)`; fn 8 (a sum of `T` velocity differences times 3) takes
  `6 T e_v` with `e_v = 1e-13 / s`, the (ii) row's form.
- The plants of earlier tiers that name the page count were edited, not rerun.

## Step 4. M1 on the device: GREEN

The record functions are now leaves too (`$sxm_r1`, `$sxm_r2`: inputs and `lams_n` in, outputs and `refused` out), so the kernel's
record loop and the device's (`holon-gpu/s1x/sxm.cu`, hand-written: the loop over records and the launch) only load, call and store.
The translator took 25 functions (`sxm_r1`, `sxm_r2`, `sx_acos`, `sx_atan2` and everything they reach). XG1 was read again on the
rebuilt kernel (`kernel.wasm` `b083eb50…`): green (`s1x_runs/step4_xg1.txt`).

| gate or plant | read | verdict |
|---|---|---|
| PTX build gate | 144 f64 operations, all `.rn`; no `fma`, `mad`, `rcp`, `.approx` | GREEN |
| XG6 trig (8,211: `sx_acos`, `sx_atan2`, their specials) | 0 differ at 64x1, 256x127, 1024x(largest), split over 2 and 5 launches; twice the same | GREEN |
| XG6 mode (2,048), edge (72), refuse (10) | 0 differ at every shape and split; twice the same | GREEN |
| XG6 momenta formed on the device against handed in (mode and edge, `I0..2 = r n`, `I3 = 1`) | 0 differ | GREEN |
| XP22 (fused multiply-add on) | PTX gate red (29 fused, 79 without `.rn`); 1,940 of 2,048 mode records differ, and trig, edge, refuse | CAUGHT |
| XP26 (`round` for `f64.nearest`) | PTX gate red (one `add.rz`); 8 edge records differ (the faces at `k_a = pi`, where `x * INVPIO2` is a half-integer) | CAUGHT |

Device build: PTX `face0b97…`, leaves `b835d178…`. `nvidia-smi` again showed throttle reasons `0x24` at the end of the run (`0x1` at
the start). Records: `s1x_runs/step4_*`.

**Departures from the letter, step 4.**
- The device kernel carries `__launch_bounds__(1024)` so that blocks of 1,024 threads launch at all (without it the launch is refused
  for registers); registers spill to local memory, which changes no operation.
- Two pseudo-functions of the device loop, 101 and 102, call the kernel's exports `sx_acos` and `sx_atan2` so the trig script runs on
  the device; they exist only in the device's hand-written loop.

## Step 5. M2: functions 3 to 13, kernel and device: bits GREEN, XG5 RED (the staked ratio missed)

Functions 3 to 13 are in `src/d0_modex.wat` (`kernel.wasm` `36f539a7…`, 170,569 bytes). Leaves cannot load or store, so `beat_grad`'s
fifteen sub-steps, the jets' products and the record loop are straight-line code over locals. They were typed once with an authoring
aid, `gate_s1x/author_unrolled.mjs` (committed for the record; it is not a build step). Functions 8 and 10 are split into an init leaf,
a beat leaf and an end leaf; the record loop (kernel and device alike) carries the state across the LAMS range. Pins: `pinsx.json`
(fns 1 to 13).

| gate or plant | read | verdict |
|---|---|---|
| XG1 | trig; mode 13 x 1,024; edge 13 x 36; schedule fns 8, 10, 11 x 48; refuse 19 calls: every pin equal | GREEN |
| XG2(a) | the frozen crate against platform mode, all 13 functions, every script: 0 differ (NaN against NaN by class) | GREEN |
| XG2(b) | kernel mode against platform mode: no output over its bar; largest ratio to bar `6.2e-2` (fn 4, mode); edge points at a branch counted, not failed | GREEN |
| XG4 | earlier pins byte-identical; earlier gates in their recorded state; regime | GREEN |
| XG6 | 35,983 records (trig, mode, edge, schedule, refuse, momenta handed in): 0 differ at 64x1, 128x(largest), 256x127, 1024x(largest), split over 2 and 5 launches, twice | GREEN |
| PTX gate | 91,874 f64 operations, all `.rn`, no `fma`, `mad`, `rcp`, `.approx` | GREEN |
| XP12 (`run` reading `p_minus` against band +) | XG1 red: fn 10 | CAUGHT |
| XP13 (`jets` with `f3 = -(1 + u0 u0) / s^5`) | XG1 red: fns 4, 7 | CAUGHT |
| XP9, XP10, XP11, XP14, XP20 (again, on the M2 kernel) | XG1 / XG4 red | CAUGHT |
| XP22 (fused multiply-add) | PTX gate red; 12,971 of 13,312 mode records differ | CAUGHT |
| XP25 (the launch's largest beat count for every record) | XG6 schedule red | CAUGHT |
| XP26 (`round` for `nearest`) | PTX gate red; 61 edge records differ | CAUGHT |
| **XG5 saturation** | throughput doubles with records in flight to 8,192 (one block of 128 per SM pair), then flat: `1.09e8` beats a second, 2,301 times one record's | scales |
| **XG5 staked** (five alternations, ten-second passes) | device median `1.067e8`, instrument median `2.014e7` beats a second: **ratio 5.30, staked at least 10** | **RED** |

Printed beside XG5: fn 11 at `tau = 64` 7.50; at DRIFT-1's own 1,044 records the device is 0.71 of the instrument (the card is not
full); one WebAssembly thread `1.85e6` beats a second against one instrument thread `1.88e6` (0.99), `3.1e4` beats of an exact run in a
16.7 ms frame. The instrument's five passes ran `2.37e7`, `2.14e7`, `2.01e7`, `1.43e7`, `1.41e7` (other jobs shared the box during the
last two; `grace-sched status` is in the record at start and end); the device's `1.08e8` to `1.05e8`.

Why the ratio is 5.3 and not 12: the instrument runs at `2.0e7` to `2.4e7` beats a second on 16 threads, at or above the contract's
high estimate (`2e7`). The device lane runs the kernel's general quaternion product (28 operations) everywhere. The contract's count
of about 1,700 operations a beat assumed the 12-operation product with a turn's two structural zeros. The kernel does not use it,
because L1's structural-zero rule needs every sign of zero shown to be the same. With 255 registers a thread the state of
`exact_run` still spills (18.9 KB of spill stores). The production kernel is the same code with `__launch_bounds__(128)`, so a
thread may use more registers. Both kernels are in XG6. A faster build (the specialised turn product, with its proof) is owed.

**Departures and notes, step 5.**
- A compute process of another session (`build_native/l2gpu`) was on the device when the first M2 XG6 run started; the run
  lasted about 20 s. It was reported to the lead at once. Every device script now imports `gate_s1x/gpu_guard.mjs`, which refuses to
  start (exit 75) when any other compute process is present, and `gate_s1x/when_gpu_free.sh` waits for a free device before
  submitting. All step 5 device records in `s1x_runs/` are from runs after the guard.
- The straight-line sections of the fragment were typed by `author_unrolled.mjs`; the jets' and `sjmul`'s pair lists leave out the
  pairs whose factor is a structural `+0`, whose products (`+-0`) cannot change any sum's bits (a sum that starts at `+0` is never
  `-0`; XG1 holds it on every pin).
- XG2(b)'s bars where the contract's list is silent: an output whose bar is not finite (`s = 0` at the edge script's `k = 0`) is
  compared by class and counted; two equal infinities differ by nothing.
- The device kernel's leaves are inlined (`SX_INLINE=all`, a code placement only; XG6 and the PTX gate read that build).

## Step 6. XG3(1), the first record: DRIFT-1 part 1 through the kernel: GREEN

The moved host (`drift1x`) ran `modes` and `tb` at lattice 32 and 16 with `--backend table:<T>`. Every call it makes to a function of
section 2 is a record. The records it could not find were run on the kernel (`gate_s1x/table_run.mjs`) and the host was run again. Two
passes converged: 850,850 distinct records in 63 LAMS groups, 0 refused, and the final passes made no request
(`gate_s1x/xg3_1.sh`). The same 850,850 records run on the device lane give the kernel's bits exactly (`gate_s1x/table_device.mjs`),
so the host prints the same lines from the device.

| file | lines | byte-equal | differ, within their bars | red |
|---|---|---|---|---|
| `modes_L32` | 265 | 202 | 63 | 0 |
| `modes_L16` | 265 | 202 | 63 | 0 |
| `tb_L32` | 14 | 14 | 0 | 0 |
| `tb_L16` | 14 | 14 | 0 | 0 |

No word differs: every branch name, count and pair is equal, so no edge of the edge rule arises and no row waits on the campaign. The 63
lines that differ are of three rows only:
- (ii) exact: largest `|d|` = 1.0e-10 (bar `e_D(256)` = 1.0e-7);
- (ii) adiabatic: largest `|d|` = 8.3e-16 (the eps-odd part of profile S, class R, bar 1e-12);
- (v) per axis and profile: `D exact` 2.96e-12 and its eps-odd part 2.44e-12 (class R, bar `e_D(N)` >= 6.4e-9); `D adiabatic` 5.3e-15
  (bar 1e-12); `D_tot`, `p_minus` and `W` equal.

The test applied (`gate_s1x/xg3_1_judge.mjs`) is `|kernel printed - banked| <= e_row`, which implies the contract's
`|kernel - banked| <= u/2 + e_row`. The BRANCH lines, every VALUES line of the time-boundary set, and every (i), (iii), (iv), (v)
reference, sudden turn-on and `BRANCH Z` and `TB3` number are byte-equal.

| plant | read | verdict |
|---|---|---|
| XP12 (`run` reading `p_minus` against band +) | under the planted kernel the campaign's own gate G-0 goes red; the record is `BRANCH gates: B0` with no VALUES lines | CAUGHT |
| XP18 (`R_k` largest at 0.05, `1.766714e-2`, handed in for 0.025) | red | CAUGHT |
| XP19 (one class-V value moved by twice its bar) | red; moved by a tenth of its remaining margin it stays green, as required | CAUGHT |

Records: `s1x_runs/step6/` (the kernel's VALUES and BRANCH lines, the comparisons, the judgements, `summary.txt` with the table's
digest; the table itself, 377 MB, is not committed).

**Departures and notes, step 6.**
- The judge holds the bars of the rows that differ here ((ii), (iii), (v) per axis and profile, the time-boundary `R_k`). Every other
  row would be red on any difference, which is stricter than section 8. No such row differed.
- The moved host's gates call some bound functions directly; those calls went to the kernel too. The gates' calls inside the
  frozen crate's unbound functions (`c1c2_check`, the walker, `lambdas`) stay the frozen crate's (step 2's note).

## Step 7. Amendment 2, SHIFT: functions 20 and 21: GREEN

`walkx/amend2.rs` (the referee, both modes) and the fragment's `$sx_shift`, `$sx_phase` are written together from section 2's table
(there is no instrument). The order both follow is written at the head of `amend2.rs`. fn 21 forms the driven beat once, carries
`u_+` by it for `beats` beats, and sums `-sx_atan2(Im z_t, Re z_t)` of the successive overlaps; `O1` is that sum over `beats`. Pins:
`pinsx.json` with fns 1 to 13, 20, 21 (the new `amend2` script and fns 20, 21 in the edge and refuse scripts).

| gate or plant | read | verdict |
|---|---|---|
| XG1 | every pin of fns 1 to 13 as before; edge fns 20, 21 (36 each); amend2 fns 20, 21 (256 each); refuse 21 calls | GREEN |
| XG6 | 36,649 records, fns 20 and 21 among them, every shape and split, twice | GREEN |
| G-SHIFT (a), platform and kernel modes alike | fn 21's `O1` against fn 20's `O1` over 64 beats, 64 drawn points: worst `4.4e-15` (bar `1e-9`); on the axis (`k = 0.3 e_a`, `v_a^2 = 1` to `4.4e-16`), `O0 = eps` to `2.1e-16` (bar `1e-12`); at strength `+-0.01` on 64 long-wave points, `|O0 - eps v_a^2|` at most `0.072` of `2 eps^2`; the sign of `O0` is the sign of `eps` at 118 of 118 reads with `v_a^2 > 0.01` | GREEN |
| G-SHIFT (d), host | the textbook solver (A13; M1, `rho_n = 1/(1 + eps)`) after a sudden step: phase rate of `d_+` against `w0 (1 + eps)` at 46 points times the eight bench strengths, worst `1.7e-15` relative (bar `1e-12`) | GREEN |
| plant 75, the kernel (shift returning `eps`) | XG1 red: fn 20, edge and amend2 | CAUGHT |
| plant 75, the referee (`S1X_PLANT=P75`) | G-SHIFT (a) red in both modes (`|O0 - eps v_a^2|` at 50 times `2 eps^2`) | CAUGHT |
| plant 28, the host (`rho_n = 1 + eps` for `1/(1 + eps)`) | G-SHIFT (d) red: worst relative `7.06` | CAUGHT |

Kernel `kernel.wasm` with fns 20 and 21; G-SHIFT (b) is printed as the residual of the third clause. Records: `s1x_runs/step7_*`.

**Departures, step 7.**
- G-SHIFT's first-order clauses (`|O0 - eps v_a^2| <= 2 eps^2`, the sign) hold only at long wave, where `k_a d_a omega / omega` is
  `v_a^2`. At momenta drawn over the whole zone they do not hold, and they did not hold in a first read: `315` times the bar, the sign
  wrong at 54 of 102. So those clauses are read at 64 points drawn in the continuum regime the amendment reads (`|k|` in
  `[0.01, 0.05]`). The fn 21 against fn 20 clause is read at points drawn over the whole zone. The on-axis momentum is `0.3 e_a`,
  because at `0.7 e_a` the band's phase `omega (1 + eps)` passes `pi` at `eps = 0.6` and wraps.
- G-SHIFT (d) is read where one beat's phase `w0 (1 + |eps|)` stays below `pi` (46 of 64 points), so that it can be unwrapped beat by
  beat.
- The host's textbook solver and gates live in `holon-kernel-ref/examples/xg2e.rs`, not in a DRIFT-2 crate. No DRIFT-2 crate with
  the kernel's reads exists on this branch.

## Step 8. Amendment 2, TRAIN and BENCH-POS: function 22: GREEN

fn 22 carries `u_+(k; lam_start)` by the beats of a LAMS range and reads `<u_-(lam_end)|psi>`. In the kernel and on the device it is an
init, a beat and an end leaf, as fn 10 is. Pins: `pinsx.json` with fns 1 to 13, 20 to 22.

| gate or plant | read | verdict |
|---|---|---|
| XG1 | every pin; fn 22 in the edge (36), schedule (48), amend2 (64 trains on four alternating schedules, 64 with an empty range) and refuse scripts; 22 refuse calls | GREEN |
| XG6 | 36,967 records, every shape and split, twice; PTX gate 101,796 f64 operations, all `.rn` | GREEN |
| XG4 | earlier pins byte-identical, earlier gates in their recorded state, no import, `(memory 508 508)` | GREEN |
| G-TRAIN (a), both modes | fn 22 with no beat against fn 11 at `tau = 0`: 0 of 64 differ in bits | GREEN |
| G-TRAIN (b), both modes | 256 trains (64 points, `N = 1, 2, 4, 8`, `Delta = T/4` rounded) at 0.01: the walk's complex amplitude into `u_-` against the first-order phasor at the staked whole-beat boundaries, worst 0.059 of the residual | GREEN |
| G-TRAIN (d), both modes | the norm of `psi` within `e_amp(T)` of 1: worst 0.068 of the bar | GREEN |
| G-TRAIN (c), host | textbook trains (M1, tuned spacing `T_bar/4`, `|eps| = 0.4, 0.6`, `N <= 8`): the invariant `|d_+|^2 - |d_-|^2` equals the product of the step factors to `1.8e-15` relative; `R_text < 1/2` at 512 of 512 | GREEN |
| plant 70 (the walk's boundaries at `T/2` where `T/4` is staked) | G-TRAIN (b) red: 45,033 times the residual | CAUGHT |
| plant 71 (the textbook fraction as `|d_-|^2/|d_+|^2`) | G-TRAIN (c) red: `R_text >= 1/2` at 137 of 512 | CAUGHT |
| plant 28 (again, on the step 8 build) | G-SHIFT (d) red | CAUGHT |
| XP21 (the speed gate fed the instrument's time as the device's; the saturation read fed one instance's throughput) | ratio 1.00, red; "does not scale", red (`gate_s1x/xp21.mjs` on XG5's record) | CAUGHT |

XG3(1) read again on the final kernel (`kernel.wasm` `35fa0825…`): all 850,850 records of the step 6 table give the same outputs as
the kernel that made the record (`s1x_runs/step8_xg3_1_recheck.txt`).

**Departures, step 8.**
- G-TRAIN (b)'s residual: the amendment writes `1.3 M2 N^2 eps^2/2`, with `M2` the DRIFT-2 engine's per-pattern second-order element.
  No S1X function computes `M2`. The bar used is the same Dyson bound with the first-order couplings in its place:
  `1.3 (sum_j |c_j|)^2 / 2`, where `c_j` is each boundary's exact `<u_-(after)|u_+(before)>`. The first-order phasor takes the exact
  band overlaps and the walk's own `omega` in each interval, at the staked whole-beat spacing.
- BENCH-POS and PB1 are reads of the campaign, made when the arm runs (section 2: fn 22 over the four shapes' schedules at
  `eps = +0.4, +0.6`). This build makes no campaign read.

## Lane M's outcome: (b), certified with the device, speed owed

Read in section 9's order:
- **(d), not.** XG1, XG2 (a), (b), (e), XG3(0), XG3(1) and XG4 are green. XP9 to XP20 (XP19b included), 75 and 70 are caught.
- **(c), not.** XG6 is green, and XP22, XP25 and XP26 are caught.
- **(b), yes.** XG5's staked bar is missed: the device makes `1.07e8` beats a second against the instrument's `2.01e7` on 16 threads,
  a ratio of 5.30 against the staked 10. The lane scales (saturated at 8,192 records, 2,301 times one record's throughput), and XP21
  is caught.

What (b) allows (section 9):
- Amendment 2's SHIFT, TRAIN and BENCH-POS arms have no Rust instrument. They may be read on the certified WebAssembly kernel, and on
  the device with each run's bits checked against the kernel (every record `s0 + 1009 i`).
- DRIFT-1's mode arms keep their Rust instrument: they move to the kernel only at (a).
- The banked DRIFT-1 part 1 results may carry the line "reproduced on S1X to the classes of XG3" (step 6).

What is owed for (a): a faster device build. The open route is the turn's structural zeros (a 12-operation product in place of 28,
with L1's sign-of-zero proof). XG1 and XG6 hold whatever it changes.

## After step 8: the lead's device rules, and XG5 under them (not read)

The lead's rules reached this run after step 8. A device run now takes one lock (`flock` on `.claude/gpu.lock`, inside the
scheduler), refuses to start if another compute process is present, and does not start above 75 C. It stops at 85 C. A timed read
starts at or below 70 C and counts only with no thermal or power throttle flag during it. `gate_s1x/gpu_run.sh` does all of this:
it samples temperature and throttle reasons every 200 ms and records each attempt.

Every device run of steps 1 to 8 was made before these rules. Their temperatures and throttle reasons, where recorded, are in their
records (`0x24` at the end of several bit runs, at 70 to 74 C). By the lead's ruling the bit gates stand: bits certify.

**XG5 under the rules could not be read on this card.** On the rerun, the saturation read's two-second passes at one record set
`0x24` (software power cap and software thermal slowdown) on 7 of 8 attempts, at 72 to 74 C peak, and the eighth came clean. At two
records the first attempt flagged at a 70 C peak. Its software thermal slowdown sets at about 70 to 72 C even at the lightest load,
and the card idles at 68 to 71 C. So the ten-second full-load passes of the staked read cannot run without a flag. The rerun was
stopped by exact PID (`s1x_runs/step8_xg5_rerun_stopped.txt`).

The XG5 numbers of step 5 (ratio 5.30) were read with throttle flags set during the device passes. Under the lead's rule they do not
count. XG5 is therefore **not read**, rather than read and missed. Lane M's letter is still (b): section 9's (b) is "XG5's staked bar
missed", and it is not shown met. What a clean read needs is the card below its slowdown point for ten seconds at full load, such as
a cooler room, a raised fan curve or a lower power limit set by the lead. That is the lead's call.

**Lane M under SPEC_S1X amendment 1 (`d4e99e73`): letter (a).** XG5 is reported and decides no letter (not read cleanly: this card sets its slowdown flag near 70 C under any load; the figure taken under that flag is 5.30, a lower bound on the card's unthrottled ratio), and every bit gate is green and every plant caught.

# Lane R (the block lane), under SPEC_S1X amendment 2 (`a8079d1a`)

## Step R1. The frozen crate, the referee `walkr` in two modes, XR2 (a), XR3(0): GREEN

The frozen crate `frozen/moving_read1/` holds MOVING-READ-1's instrument at `0c74eddc`:
- `src/held_reads.rs` (`4e24b016…`) and `src/moving_read.rs` (`b09054d6…`);
- the record's driver as `examples/moving_read1.rs` (`4ebadd34…`);
- the build files under `bound/`;
- `DIGESTS`.

It is its own workspace, excluded from the engine's. The referee is `holon-kernel-ref/src/walkr/`: the bound functions moved source
for source with lane M's `Mode`; kernel mode differs in closed-list entries (1) (`sin`, `cos`, `exp`) and (5) (the phase reduced in
integers). The exports' bookkeeping and section 6's scripts are in `walkr/record.rs`.

| gate or plant | read | verdict |
|---|---|---|
| digests (section 1) | 7 of 7 equal to amendment 2 and to `0c74eddc` | GREEN |
| XR2 (a), platform mode against the frozen instrument | block script 792 calls, read script 2,792 calls (every call the referee accepts): 0 differ | GREEN |
| XR3(0) | `g0.txt`, `gates.txt`, `read-a_L12.txt`, `read-b.txt.gz` (1,557 lines), `barx.txt`: byte for byte, threads 4, `MR1_PHI` as `g0` prints it | GREEN |
| XR-P8 (platform mode reducing the phase in integers) | XR2 (a) red: 510 read-script calls differ | CAUGHT |
| XR-P9 (one character of a frozen file changed) | the digest red | CAUGHT |

Reported: `read-a.txt` (`L = 6`) is not in XR3(0)'s list. Its header was printed by the driver before `8c3b34b3`, so the frozen
driver prints one more phrase on that line ("(box per MOVING_READ1_AMEND2)"); its four other lines are byte-equal. The driver's
later stages read the floor from the environment (`MR1_PHI`), which `xr3_0.sh` takes from `g0.txt` as printed (`3.543173e-15`).
Records: `s1x_runs/lane_r/step1_*`.

## Step R2: the block, the state, the walk, the fidelity; the table; XR1 (trig, block), XR2 (b), XR4

The fragment is `src/d1_blockx.wat`. Every function takes its slot's base, so the device can reuse it (step R4). The exports
`sxr_subs`, `sxr_block`, `sxr_pure`, `sxr_rho_set`, `sxr_walk` and `sxr_fid` are there. `src/d5_table_s1x_r.wat` is generated by `pinr`
and holds `SX_TWO_PI`, bits `0x401921fb54442d18`. Memory is `(memory 525 525)`. `sx_refusals` returns lane M's count plus
`refusals_r`. The pins are `pinsr.json`, sha256 `b0230878…4b34`. The kernel is `kernel.wasm`, sha256 `00eb556f…b73a`.

| gate | result |
|---|---|
| XR1 trig | PASS: 1,928 of 1,928 calls as pinned, refusal counts equal |
| XR1 block | PASS: 792 of 792 |
| XR1 refuse (run beside it) | PASS: 28 of 28 |
| XR2 (b) | PASS: on the read script's 1,256 reads, the ratio to the bar `1.4e-14 T` has median 1.82e-3, 99.9th percentile 3.17e-2 and largest 4.76e-2. Nothing is over the bar. The block script pins `BQ` only, so it has no entry under the bar. `BQ`'s largest kernel-to-platform difference is 9.99e-16 (printed). |
| XR4 | PASS: all 17 earlier pin and table files are byte-identical when regenerated, and none changed in git. Every earlier gate is green on the joined kernel; `gate3p` is in its recorded branch (b) state. Lane M's `pinsx.json` and `d4_table_s1x.wat` are byte-identical. There are no imports and no `memory.grow`, and memory is `(memory 525 525)`. |

| plant | gate | result |
|---|---|---|
| XR-P3 (phase mod `L`) | XR1 trig | caught: 1,674 of 1,928 calls as pinned |
| XR-P7 (`B_q` at `k - q`) | XR1 block | caught: 408 of 792 |
| XR-P10 (`C1` moved `1e-12` relative, fragment and referee alike) | XR2 (b) | caught: 197 reads over the bar, the largest at 4.72 times it. The kernel half, run against the planted referee's pins, stays green under XR1, as the table says it must. |
| XR-P12 (an import; a `memory.grow` in a dead function) | XR4 | caught, both: the import fails instantiation and the regime line turns red |

Departures:
- The amendment's trig script reads `PHI` through `sxr_read`. So step 3's functions (`sxr_read`, `sxr_deriv`, `sxr_fid_out`,
  `sxr_branch`) are in the same fragment now. Their gates (XR1 read, refuse) and their plants are certified in step R3. The read
  script is already 2,792 of 2,792 as pinned.
- Every earlier gate script's page count moved from 508 to 525. That is the amendment's own memory line; no pin changed.
- `gater.mjs` starts each script on a fresh instance, just as the referee starts each on a fresh `ApiR`.

Runs are in `s1x_runs/lane_r/step2_*.txt`.

## Step R3: the read (A, Global, Diluted), its derivative, the fidelity of OUT, one branch; XR1 (read, refuse), XR2 (b)

This step uses the same kernel as step R2 (`00eb556f…b73a`).

| gate | result |
|---|---|
| XR1 read | PASS: 2,792 of 2,792 calls as pinned, refusal counts equal |
| XR1 refuse | PASS: 28 of 28 |
| XR2 (b) | PASS: on the read script's 1,256 reads, the largest ratio to the bar is 4.76e-2 (step R2's run, same kernel and referee) |

| plant | gate | result |
|---|---|---|
| XR-P1 (`walk` with `B_j` for `B_j^dag`) | XR1 read | caught: 1,584 of 2,792 as pinned |
| XR-P2 (`phi` with `+ i q sigma`; the planted `x` is `|x|`, which is `-x` since `r >= 0`) | XR1 read | caught: 2,232 of 2,792 |
| XR-P4 (`c` taken as `sqrt(2p)`) | XR1 read | caught: 1,984 of 2,792 |
| XR-P5 (branch 1 without `s_n`) | XR1 read (`sxr_branch`) | caught: 2,768 of 2,792 |
| XR-P6 (`read_deriv`'s `0.5` dropped, A and Global/Diluted alike) | XR1 read (`sxr_deriv`) | caught: 2,744 of 2,792 |
| XR-P19 (`sxr_fid_out` reading `RHO`) | XR1 read (`sxr_fid_out`) | caught: 2,768 of 2,792 |

Departures: none. Runs are in `s1x_runs/lane_r/step3_*.txt`.

## Step R4 (in progress): the device lane; the PTX gate red as written (rule 1), stopped and reported

Built so far:
- `translate.mjs --slot` adds the slot row and section 5's read-only table row (EXP4, a `__device__` constant array read from
  the built kernel). Without `--slot` its output is byte-identical to before (lane M's leaves were checked by `cmp`).
- `sxr.cu`: modes `calls` (XR6), `x0` (XR0) and `exp` (XR0e).
- The gate leaf `gate_s1x/xr0/e0_slot_gate.wat`.
- `build.sh` accepts the `sxr` unit and lane R's plants.

The fragment changed only where section 5's row requires it. Channel A's read is now three functions, one per launch
(`sxr_read_l1`, `r_read_a2`, `r_read_a3`), and `core` is carried in `T1`. `r_zero` and `r_copy64` use `f64` loads and stores,
since the row has no `i64` form. On the new kernel `6e83934a…0481`, XR1 is green (all four scripts) and XR4 is green.

**The PTX build gate (rule 1) is red as written.** The XR0 gate build emits 5 `rcp.rn.f64` and 10 `mad.lo.s32`.
- The `rcp.rn.f64` are NVVM's form of `1.0 / x` under `-prec-div=true`. Lane R has that form where amendment 2 binds it:
  `sf = sqrt(1.0 / (2.0 f64(L)))` and the Diluted weight `1/(2L)`.
- The `mad.lo.s32` are integer address arithmetic (`row * n + col`).
- Every f64 `add`, `sub`, `mul`, `div` and `sqrt` carries `.rn`: 1,458 of them, none without.

No device run was made. Record: `s1x_runs/lane_r/step4_ptx_gate_red.log` and `step4_ptx_gate_red_lines.txt`.

## Step R4: the device lane, under amendment 3 (6f8d6801); XR0r, XR0, XR0e, XR6 and the PTX gate green; XR-P13 to XR-P18 and XR-P20 to XR-P22 caught

Amendment 3 was committed alone at `6f8d6801`, before any device run of lane R. It reads rule 1 as a rule about floating-point
rounding: integer `mad.lo` and `mad.hi` are allowed and counted, and `rcp.rn.f64` is allowed only where the text divides 1.0.
The PTX gate in `build.sh` now prints these counts. `translate.mjs` counts the divisions of the constant 1.0
(`div_one_sites`). Lane M's leaves are still byte-identical when translated without `--slot`.

Production build: kernel `6e83934a…0481`, leaves `d1746710…ac7e`, PTX `4a444cec…befe`, nvcc 12.0 V12.0.140, driver 580.142.
Its PTX has 1,457 f64 `add`, `sub`, `mul`, `div` and `sqrt` operations, all `.rn`, plus 5 `rcp.rn.f64` (3 sites of 1.0
divided by a value) and 10 `mad.lo.s32`. There is nothing else from the banned list.

| gate | result |
|---|---|
| PTX build gate (rule 1, amendment 3) | PASS in every unplanted build: production, XR0's gate build and XR0e's |
| XR0r (amendment 3): `rcp.rn.f64` and `x / y` against the kernel's `f64.div` | PASS: 4,194,304 arguments (2,027,330 of `1.0 / x`, 2,166,974 of `x / y`). They include the lane's operands `2L` (`L` = 1 to 32) with neighbours, its quotients, subnormal operands and results, and `+-0`, `+-inf` and NaN. 0 differ at shapes (64, 1), (128, largest), (256, 127) and (1024, largest); the same launch twice is identical. |
| XR0, the slot row | PASS: 64 drawn slots, 4,194,304 operations in two launches (the second reads entries the first stored). Every form lane R uses is exercised: `f64` at offsets 0 to 56, `i32` at 0 to 36, and `+=`. 0 operations differ, and all 65,153 guard operations (out of range and misaligned) set the flag. All 64 final slots are byte-equal to the kernel's at all six shapes, with blocks split over 1, 2 and 5 launches, and twice. |
| XR0e, `$a_exp` | PASS: 9,046,428 arguments: `2^22` over `[-2^-3, 0]`, `2^22` over `[-708, 0]`, the 4,101 S4 sweep pins, `-708`, `-707.5`, `-0` and `+0`, and 5 around each of the 130,743 `nearest` boundaries. 0 differ at four shapes and twice. At the S4 trap argument the kernel traps and the device sets the flag. |
| XR6, the device's bits | PASS: section 6's four scripts in 33 segments, 5,540 calls, blocks of mixed `L` (4, 5, 10, 14, and 33 in the refuse script). Trig 1,928/1,928, block 792/792, read 2,792/2,792 and refuse 28/28 at all six shapes (1, 2 and 5 launches); the two runs are byte-identical. |

| plant | gate | result |
|---|---|---|
| XR-P13 (`-fmad=true`) | PTX gate; XR6 | caught: PTX gate red (244 `fma.rn.f64`); 1,736 calls differ at every shape |
| XR-P14 (channel A's `2L` terms summed in falling order, device copy only) | XR6 | caught: 362 read calls differ at every shape |
| XR-P15 (`round` for `nearest`) | XR6 (trig) | caught: 24 trig calls differ; the PTX gate is also red (14 f64 ops without `.rn`) |
| XR-P16 (the launch's largest `L` for every block) | XR6 | caught: 1,412, 1,322 and 1,286 calls differ with 1, 2 and 5 launches |
| XR-P17 (a store crossing into the next slot) | XR0 | caught: 166,536 operations and all 64 slots differ; the two runs differ too |
| XR-P18 (the slot guard dropped) | XR0 (refuse lines) | caught: 65,153 of 65,153 guard operations without the flag |
| XR-P20 (one `EXP4` entry moved one ulp) | XR0e | caught: 38,735 arguments differ by one ulp |
| XR-P21 (`rcp.approx.ftz.f64`) | XR0r; PTX gate | caught: PTX gate red; 2,010,695 arguments differ |
| XR-P22 (`x / y` as `x * rcp.rn(y)`) | XR0r | caught: 413,031 arguments differ. The first printed is `x = +0`, `y = 2^-1074`: the device gives NaN, the kernel `+0`. |

Thermal: every device run went through `gpu_run.sh` and the lock. Peak temperature was 81 C. The slowdown flag 0x24 was set,
as amendment 1 records for this card; it does not bear on bit gates. Departures: none beyond step R4's fragment changes
already recorded above. Runs: `s1x_runs/lane_r/step4_*.txt`.

## Step R5: XR5, speed, reported (decides no letter)

The pinned workload is one period (`read`, `walk`, `fidelity_vec`) of V-C (start 0), place 0, channel A, `h = 2/512`, `sigma = 0`.
Blocks use drawn `k`, with the same splitmix64 draws on both sides, in ten-second passes. The instrument is the frozen crate's
`Block` through its `par_map` on 16 threads (`examples/xr5_inst.rs`). The machine's load average was 8.8 at the time, from other
jobs. The device is the production build (PTX `4a444cec…`, the one XR6 certified), `sxr bench`, 64 threads a block, channel A in
its three launches. Device runs used `gpu_run.sh timed1`: started at or below 70 C, made once, throttle flags reported.

| workload | instrument (block-periods/s) | device (block-periods/s) | device / instrument |
|---|---|---|---|
| `L = 32`, 256 blocks | | 6.39e3 | |
| `L = 32`, 1,024 blocks | | 2.12e4 | |
| **`L = 32`, 4,096 blocks (pinned)** | **8.20e4** | **5.70e4** | **0.69** |
| `L = 32`, 8,192 blocks | | 5.27e4 | |
| `L = 32`, 12,000 blocks | | 4.48e4 | |
| `L = 12`, 1,296 (MOVING-READ-1's modes) | 5.48e5 | 2.22e5 | 0.40 |
| `L = 12`, 12,960 (campaign 131: 1,296 x 5 x 2) | 5.46e5 | 4.16e5 | 0.76 |

- **Saturation.** The device peaks at 4,096 blocks in flight; the cap on this card is 13,797. One thread owns a block, so beyond
  that point the rate falls as each pass carries more 1.1 MB slots.
- **The appendix's expectation (5 to 11) is printed and not staked.** On this lane, one thread a block, it is not met.
- **Thermal.** The slowdown flag (0x24, and 0x4 in the saturation run) was set in every timed run, so each device figure is a
  lower bound, as amendment 1 records for lane M. The saturation run was stopped by the 83 C watchdog at 84 C, after its five
  `L = 32` points. The two `L = 12` points were then made separately, each started at or below 70 C, with peaks of 76 C and 75 C.

Runs are in `s1x_runs/lane_r/step5_xr5_inst.txt` and `step5_xr5_dev.txt`.

## Step R6: XR3 (1) on MOVING-READ-1's rows, under amendment 4 (193f9142): the kernel GREEN, the device in progress

**On the WebAssembly kernel** (`kernel.wasm` `6e83934a…`), through the moved host `mr1x` and the runner `mr1_run.mjs`: 15,904
requests (read-a 11,664, read-b 4,240), every call accepted, no refusal.

- **Every class-V and class-E row prints identical to the record** (`read-a_L12.txt`, the `SUMMARY` lines and items 4 and 5 of
  `read-b.txt.gz`, at `06285766`). So `|kernel - printed| <= 0.5u` on every class-V row, without using `e_row`. The rows are:
  - AS1 (i) and (ii);
  - `Gamma_1` in `[1.194707e-1, 1.194707e-1]`;
  - both places' `first/f` ranges, deviations, spared counts, pattern dependence, `g` groups and spreads, and `Gamma_1 L`
    ranges;
  - items 4 and 5: the four classes, both frozen-triple lines, and the fourth state `1.546489e-2`, above.
- **Class R.**
  - AS1 (i): `1.555e-18`, ratio `4.4e-6` to the bare bar, against `bar + e_row = 3.823e-13`.
  - AS1 (iii)'s unread classes: **`4.579e-13`, 1.292 times the bare bar `3.543e-13`**, against `bar + e_row = 3.484e-11`
    (`e_row = 3.448e-11`). The count is **1296 of 1296 under the class-R rule**, and 1289 of 1296 under the bare bar (printed
    beside). The record read `3.248e-13` at 92 %, and the referee through `kraus` `3.341e-13` at 94 %.
  - The two edge rows decided by a zero bar ("spared", at both places) both read 0 under the class-R rule, as the record does.
- **Beside, not rows:** line B's per-mode table lines. 104 of 1,536 differ in the last digits, by at most `3.50e-11` in
  `first/f`, against that row's bar of `1.134e-9`.
- **The bars, from the kernel's own series** (printed as `XR3BAR`):
  - `e_first / f = 1.134e-9` at `L = 16` and `2.237e-9` at `L = 32`;
  - the triple's ratio bars `9.07e-9` (first order) and up to `2.86e-5` (second order);
  - the triple count's margin `13.6` and up.
- **Plants:**
  - XR-P23 (Richardson `2 G(h/2) - G(h)`) moves `Gamma_1` to `5.337721e-3` against the printed `1.194707e-1`, so the row is
    red: **caught**.
  - XR-P24 (unread classes lifted to twice `bar + e_row`) gives 0 of 1296 at `6.967e-11`, above `3.484e-11`, so the row and
    the count are red: **caught**.

Runs are in `s1x_runs/lane_r/step6_kernel_read-a.txt`, `step6_kernel_read-b.txt.gz` and `step6_plants.txt`.

### Step R6 on the device: GREEN

All 15,904 records of the kernel's run went through the device lane, one segment a record, at `sxr` PTX `4a444cec` (the XR6 build).
Every one equals the kernel's answer bit for bit: the fidelity series and `PHI` word for word, and `RHO` by the device's FNV
digest against the digest of the kernel's words. Every call was accepted, with no flag and no refusal. The host printed both stages
from the device's table (its `R` answers carry the kernel's words, admitted only where the digests were equal). The printouts are
**byte-identical to the kernel's**, so every row, bar and plant of XR3 (1) reads the same on the device.

**Thermal.** The run was made in three parts. The 83 C watchdog stopped the first at 14,336 records and the second at 392, every
record before each stop equal. The last 1,176 were run in 12 slices of 98, each started at or below 75 C, and every slice was
equal. No temperature mark was moved. Log: `s1x_runs/lane_r/step6_device.txt`.

## Step R7: campaign 131's referee stage, written and bound by digest: DONE

The referee stage `holon-kernel-ref/examples/br1ref.rs`, its Node host `gate_s1x/br1_host.mjs` and the lane's runner
`gate_s1x/mr1_run.mjs` are bound by sha256 at `49f61e95` by BREAK-RANK-ONE-1 amendment 1 (`2458a2e8` on main, merged
`bcf9b277`). The same amendment replaces G-PIN's plant, which could not be built, with carrier X.

The checks off the campaign's point were:
- `L = 9`, 8 beats: 3,240 `B` and `D` requests bit-equal between the WebAssembly kernel and walkr's kernel mode, and within
  `5.44e-15` of the frozen referee.
- Carrier X: 1,620 requests, bit-equal between the same two.

The campaign's gates belong to the campaign.

## Lane R's outcome: (a), certified with the device

Read under amendment 2, section 9, with amendments 3 and 4:

- **Bits:**
  - XR1 green: trig 1928, block 792, read 2792 and refuse 28, every call as pinned.
  - XR2 (a) green, and XR2 (b) green with its largest ratio `4.76e-2`.
  - XR3(0) green; XR3 (1) green on the kernel and on the device (step R6); XR4 green.
  - Every plant of XR1 to XR4 caught: XR-P1 to P10, P12, P19, P23 and P24.
- **The device:**
  - The PTX gate green under amendment 3.
  - XR0, XR0e (9,046,428 arguments), XR0r (0 of `2^22` differing) and XR6 (5,540 calls, six shapes, twice) green.
  - XR-P13 to P18 and P20 to P22 caught.
- **Speed (XR5), reported, deciding no letter:** the device runs at 0.69 times the instrument on the pinned workload, and 0.40 and
  0.76 at the campaigns' counts. These are lower bounds under the slowdown flag.

**Outcome (a).** Lane R is a certified block lane, WebAssembly and device, bit for bit with its referee. MOVING-READ-1's rows read
through it as the record prints them. AS1 (iii)'s unread classes sit at `4.579e-13` on the lane (the class-R rule; 1.292 times
the bare bar). Campaign 131 runs on it as its stake names it.

## SPEC_S1X amendment 5 (`sxr_kread`): the kernel half

`one_read.rs` is brought unchanged (blob `b2884909`) with its module line. The referee's `kread` runs in both modes, and the
fragment's `sxr_kread` is `src/d2_kreadx.wat`. The kernel is `kernel.wasm` `7a6214de…f1cf6c`, 184,711 bytes. Stage `k`'s pins are
`pinsrk.json` (`b66c883a…`): kread 6,702 calls, beside 6,582 and krefuse 28. `kraus` refused at no `(sigma2, h)` of the scripts, and
the host's `2 sigma == sigma2` check held at every call.

| gate | read |
|---|---|
| XK0 | Every earlier pin and table file regenerated byte-identical: xr4.sh's whole list, `pinsr.json` and `d5_table_s1x_r.wat`. None changed in git; XR1 green on this kernel (`s1x_runs/amend5/xk0_xk5.txt`). |
| XK1 | 6,702 + 6,582 + 28 calls as pinned. The `h = 0` row: 12 of 12 leave `RHO` unchanged in every bit but the sign of zeros. |
| XK2 | Printed: platform-mode `kread` is `one_read::apply(&one_read::kraus(&A, e)?, &RHO)` by construction. |
| XK3 | 1,920 applications. The ratio to `X3 |RHO|_F` has median `7.27e-6`, 99.9th percentile `4.61e-3` and largest `4.65e-3`; the fidelity's largest is `7.64e-3`. |
| XK5 | No import and no `memory.grow`; 525 pages before and after. |
| XK6 | 1,920 periods. The ratio to `t E_R |RHO_0|_F` has median `3.20e-3`, 99.9th percentile `3.10e-2` and largest `4.14e-2`. |

The gates print section 5's table and reproduce it to its last digit: `X3 = 134.0 u`, `276.2 u`, `434.4 u` and `442.2 u`.

During the first XK0 pass, a load spike briefly sent one speed line red: L1's LG5 read 1,463 ns against a 1,000 ns bar. It
passes on the certified kernel `6e83934a` and on this kernel, alternately: 791, 778, 855 and 876 ns. XK0 itself is pins only.
The rerun is green throughout.

**XK-P5's landing, computed on the referee before any plant is read.** The plant is `C1` moved `1e-8` relative in kernel mode;
the referee is built with `S1X_PLANT=XK-P5` and read by `gatek_tol`, platform mode against planted kernel mode. Two things fire:

- **`kraus` refuses the planted kernel-mode `A`.** At the first call, `|A2 A2 - A2|` reaches `1.205e-11` against its `1e-12` bar, so
  under this plant `pinr` stage `k` stops with a printed line.
- **XK3 turns red when read past that refusal.** Using `kraus`'s arithmetic without its checks, 861 of 1,920 applications are over
  the bar. The largest is `7.27` times `X3 |RHO|_F`, and the fidelity's largest is `23.0` times. The review's scaling put it at
  about 8 times.

### Amendment 5: the device (XK4): GREEN

The device lane carries `OP_KREAD = 19`, translated from the fragment's `$sxr_kread_s`. It is one launch, and one thread owns the
block's slot. The host pins the scratch (`OP_PINSCR = 22`) and `RHO` in full (`OP_PINRHOFULL = 23`); amendment 6 holds 20 and 21.

The build is PTX `c91ada04…`, leaves `7272cc51…`, from kernel `7a6214de`. The PTX gate is green: 1,621 f64 operations, all
`.rn`, and no `fma` or `mad` on f64.

All 13,312 calls of stage `k` (kread 6,702, beside 6,582, krefuse 28) equal the kernel's bit for bit at all six launch shapes, and
the first shape's two runs are byte-identical.

The run was made in slices, because the 83 C watchdog stopped the first whole run after 80 seconds. There were 7 slices of one to
four segments, each slice at the seven shape runs, each run its own device job started at or below 75 C. The watchdog stopped 6
of the 49 runs, and each passed on its rerun. No temperature mark was moved. The record is `s1x_runs/amend5/xk4_slices.txt`.

### Amendment 5: the plants: every one caught

| plant | gate | read |
|---|---|---|
| XK-P1 (`K0`'s weight `+c0`) | XK1 and XK6 | XK1: kread 4,186 of 6,702 as pinned, the first difference at the first scratch pin; XK6 red |
| XK-P2 (`dag` without the conjugate) | XK1 | kread 4,579 of 6,702 as pinned |
| XK-P3 (`K0.mul(RHO)`'s `k` falling) | XK1 | kread 4,841 of 6,702 as pinned |
| XK-P4 (the host's weights of `h/2`) | XK1 | The unplanted kernel against the planted writer's pins: kread 4,198 of 6,702 as pinned |
| XK-P5 (`C1` moved `1e-8`, kernel mode) | XK3 | 861 of 1,920 applications over `X3 \|RHO\|_F`; the largest is `7.27` times, the fidelity's largest `23.0` times |
| XK-P6 (the device's `A.mul(A)` with `k` falling) | XK4 | 339 of 2,762 calls differ on slice 0:2, the first at the first scratch pin |
| XK-P7 (an import; a `memory.grow` in a dead function) | XK5 | Both caught: the import fails instantiation, and the regime line turns red |
| XK-P8 (`Y` written over `RHO` before `Z`) | XK1 | kread 4,550 of 6,702 as pinned |
| XK-P9 (the device built with `-fmad=true`) | XK4 (the PTX gate) | 270 `fma.rn.f64` and 1,076 f64 operations without `.rn`: RED |

The controls, the unplanted copy through the same scripts, are green. The kernel plants are in
`s1x_runs/amend5/plants_kernel.txt`.

**What convicts XK-P5.** XK3 convicts it, on its own read. At every application, XK3 compares platform-mode `kread` with planted
kernel-mode `kread` on the same state. Both sides use `kraus`'s arithmetic: `K0 = I + A2 (-c0)` and `K1 = A s1`, then `apply`. The
read takes that arithmetic without `kraus`'s refusal checks, so the comparison is the gate's comparison and nothing else. It is
over the bar at 861 of 1,920 applications.

`kraus`'s own projector check also refuses the planted `A`, at `|A2 A2 - A2| = 1.205e-11` against its `1e-12`. That is a second
conviction, independent of XK3. The plant's conviction does not rest on it.

## Amendment 5's outcome: (a), certified with the device

XK0, XK1, XK3, XK4, XK5 and XK6 are green, and every plant from XK-P1 to XK-P9 is caught. XK2 is printed: platform-mode `kread` is
`one_read::apply(&one_read::kraus(&A, e)?, &RHO)` by construction.

Lane R now reads through `sxr_kread` on the kernel (`7a6214de`) and on the device, bit for bit with the referee. On the kernel,
the two operation orders, `kread` and `Block::read`, agree within `4.1e-2` of `t E_R` after `t` periods (XK6), off ONE-READ-1's
staked points. ONE-READ-1's G4-op is read on this tier.

## SPEC_S1X amendment 6 (`sxr_axis`): the kernel half

The referee gains `Block::set_axis` (`n_axis <- n`, `sn <- pauli_dot(n)`, in both modes), `ApiR::sxr_axis` (refused with no block
or a component not finite; otherwise the axis set and `out_ok <- false`), `Call::Axis`, `Call::PinAx` and `pinax`. The fragment's
`sxr_axis` is `src/d3_axisx.wat`: it refuses before writing anything when `block_ok = 0` or a component fails `$r_fin`, and
otherwise writes the header's f64 at 40, 48 and 56 and `out_ok <- 0`, nothing else. The kernel is `kernel.wasm` `c2e47b50…1502`,
184,869 bytes. Stage `a`'s pins are `pinsra.json`: turn 5,922 calls, akread 432, eps0axis 5,922, eps0plain 4,770 and arefuse 17,
with section 2's plant bits (`turned(-t)` for `t = 0..63` and `turned(64)`, per direction) kept as plant inputs. The host's
`2 sigma == 2 Plane::sigma` check held at every call.

| gate | read |
|---|---|
| XA0 | Every earlier pin and table file regenerated byte-identical: xk0.sh's whole list (xr4.sh's, `pinsr.json`, `d5_table_s1x_r.wat`, XR1 on this kernel) and amendment 5's `pinsrk.json`, equal to git and to `pinsrk.sha256`. XK1 green on this kernel, the `h = 0` row 12 of 12 (`s1x_runs/amend6/xa0_xa5.txt`) |
| XA1 | 5,886 calls of the turn script, every `pinrho` and fidelity at every period of all 18 records, as pinned |
| XA2 | `eps = 0`: the path with `sxr_axis(n0)` every beat against the path with none, 2,340 pins each, 0 differ |
| XA3 | The refuse script, 17 calls, as pinned: the three non-finite axes return 0 and add 1 each, `pinax` holds `(0, 0.6, 0.8)` after each, the `pinrho` after the read is `f43b5338507f72e7`, and `sxr_fid_out` after `sxr_deriv, sxr_axis` returns `-1.0` with `refusals_r` 5 |
| XA5 | No import, no `memory.grow`; 525 pages before and after |
| XA6 | 468 calls as pinned: period 40's `pinout` after `sxr_deriv` and `pinvec` after `sxr_branch(1, ...)` in all 18 records, and the `sxr_kread` line's `pinrho` |

**XA-P12's landing, on the referee in kernel mode before any gate was read.** The akread script with `s_n` taken from the base axis
at each `sxr_kread`: the kread line's `pinrho` is `e2e6e5f8…` in place of `ca9ba4ea…` (direction A) and `c032fdc4…` in place of
`ed21603c…` (direction B). Nonzero on both.

### Amendment 6: the device (XA4): GREEN

The device lane carries `OP_AXIS = 20`, translated from `$sxr_axis_s`, one launch phase; the host op `OP_PINAX = 21` pins the
axis. The leaves are regenerated with the root `sxr_axis_s` added (leaves `f1d78d9a…`, PTX `a4dffc60…`, from kernel `c2e47b50`). The
PTX gate is green: 1,624 f64 operations, all `.rn`, no `fma` or `mad` on f64.

- **XA-P6d first, convicted:** the device with `OP_AXIS` storing `n1` at 56 and `n2` at 48, on turn records 0 and 1: 193 of 658
  calls differ, the first at the first `pinrho`, `274b19cb2b74e46c`, the same bits as XA-P6k on the kernel.
- **Stage `a`:** all 17,063 calls equal the kernel's bit for bit at all six launch shapes, `pinax` included, and the first shape's
  two runs are byte-identical.
- **Amendment 5's stage `k` on the same build:** all 13,312 calls likewise.
- **Lane R's earlier device scripts on the new leaves:** XR6's trig (1,928), block (792), read (2,792) and refuse (28) at every
  shape, 0 differ; step R6's 15,904 records, every one equal to the kernel bit for bit (`RHO` by digest).

The run was made in slices under the shared lock, each device job started at or below 75 C: stage `a` in 6 slices of up to 10
segments, stage `k` in 7 slices of one to four segments, each slice at the seven shape runs; R6 in 163 slices of 98 records. The
watchdog stopped 2 of 93 XA4 runs, both on stage `k`'s slice 5:6, and each passed on its rerun. R6 waited at the start mark while the
idle card read 76 to 78 C under the box's CPU load, and resumed when it read 75 C. No temperature mark was moved. The record is
`s1x_runs/amend6/xa4_device.txt`, driven by `s1x_runs/amend6/a6_dev.sh`.

### Amendment 6: the plants: every one caught

| plant | gate | read |
|---|---|---|
| XA-P1 (the host skips `sxr_axis` at beat 32) | XA1 | 5,100 of 5,868 as pinned |
| XA-P2 (the turn's sign reversed, `turned(-t)`) | XA1 | 4,354 of 5,886 |
| XA-P3 (the beat index off by one, `turned(t + 1)`) | XA1 | 4,350 of 5,886 |
| XA-P4 (`sxr_axis` zeroes `RHO`) | XA2 and XA1 | XA2: 2,322 of 2,340 pins differ; XA1: 3,582 of 5,886 |
| XA-P5 (`sxr_axis` keeps `out_ok`) | XA3 | `sxr_fid_out` returns `-5.341377093489437e-2` in place of `-1.0`, `refusals_r` 4 in place of 5 |
| XA-P6k (the kernel's `n1` at 56, `n2` at 48) | XA1 | 4,363 of 5,886, the first `pinrho` `274b19cb2b74e46c` |
| XA-P6d (the device's `n1` at 56, `n2` at 48) | XA4 | 193 of 658 on turn records 0 and 1, the first the same `pinrho` |
| XA-P7 (an import; a `memory.grow` in a dead function) | XA5 | both caught: the import fails instantiation, and the regime line turns red |
| XA-P8 (no `$r_fin` test) | XA3 | 6 of 17 as pinned: the non-finite axes accepted |
| XA-P9 (the axis stored before the checks) | XA3 | 13 of 17: `pinax` holds the refused bits |
| XA-P10 (`sxr_deriv` takes `s_n` from the base axis) | XA6 | 448 of 468, the first at period 40's `pinout` |
| XA-P11 (`sxr_branch` takes `s_n` from the base axis) | XA6 | 448 of 468, the first at period 40's `pinvec` |
| XA-P12 (`sxr_kread` takes `s_n` from the base axis) | XA6 | 466 of 468: the kread line's `pinrho` on both directions |

The controls (the unplanted copy through the same gates and the regime) are green. XA-P10's copy takes the base axis at both
places `sxr_deriv` reads it: through `$r_sxs` on channels B and C and through sfull's entries (`$r_sent`, used only by channel A's
derivative). The first copy replaced only the first, and the gate read it green, because the turn records read channel A; the
corrected copy is caught. The kernel plants are in `s1x_runs/amend6/plants_kernel.txt`.

## Amendment 6's outcome: (a), certified with the device

XA0 to XA6 are green, and every plant from XA-P1 to XA-P12, XA-P6d included, is caught. Lane R's block turns its read's axis in
place, on the kernel (`c2e47b50`) and on the device, bit for bit with the referee, and at `eps = 0` the turned path is the plain
path exactly. Every later read takes the turned axis: the derivative, the branch and `sxr_kread`. ONE-READ-1's lane 4 is read on
this tier, and G-ORDER's plant can now be built on the lane itself (BREAK-RANK-ONE-1 amendment 2's way 1, a reported repeat that
decides nothing).

## SPEC_S1X amendment 7 (lanes C and D, RIPPLES-1 and RIPPLES-2): steps 1 to 3: GREEN

The contract is `SPEC_S1X_AMEND7.md`, with rulings 1 to 4 (`conformance/omega/RIPPLES_LANES_RULING1.md` to `RULING4.md`). Records
are in `ripples_runs/step1/`, `step2/`, `step3/`, and `LANES_LOG.md`.

### Step 1: the referee (`ripples_c.rs`, `ripples_d.rs`, `walkc.rs`) — CERTIFIED

| gate or plant | read | verdict |
|---|---|---|
| XC0 (referee half, `ln_fdlibm` vs Rust `ln`) | 8,201 points, worst 1 ulp | GREEN |
| XC2 (T, tree vs `exact_sum`) | cascade equals tree on every length; worst ratio to `(gamma_h + u) sum \|a\|` is `0.029` up to `n = 2^20` | GREEN |
| XC2 (J, Jacobi vs `cell.rs` `eig_herm`) | 147 chain matrices up to `n = 128`, largest `diff/bar = 4.371e-5` (after NaN-safe RED row fix `52f7c67f`) | GREEN |
| XC2 (F, `fft3_cube` at `N = 27` vs direct sum) | worst relative `8.999e-16` (bar `1e-13`) | GREEN |
| XC2 (M / W) | `0` differ; window continuum and lattice forms printed | GREEN |
| XD2 (`KTAB`, `KBLD`, unitarity, turn, mover) | all clauses exact; SplitMix64 published vector passes (ruling 2) | GREEN |
| XC-P3 (`Lg1` moved `1e-12` relative) | XC0 RED, worst `61` ulp | CAUGHT |
| XC-P4 (Jacobi `A_kp` without conjugate) | XC2 (J) RED: 73/147 RED rows including 1 non-finite eigenvalue, largest `diff/bar = 1.275e10` | CAUGHT |
| XC-P5 (`c1` and `c2` exchanged in radix-3 FFT) | XC2 (F) RED, relative `1.478e0` | CAUGHT |
| XD-P2 (`KTAB` with `P_1^+-` conjugated) | XD2 RED, 28 entries differ | CAUGHT |

### Step 2: the joined 950-page WebAssembly kernel (`d6_corrx.wat`, `d7_digitx.wat`, `01_splitmix.wat`) — CERTIFIED

Joined kernel `kernel.wasm` sha256 `60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9` (227,674 bytes, 0 imports,
`(memory 950 950)`). Pins: `pinsc.json` (`306213934a82...`), `pinsd.json` (`6f7aa29406bc...`, after ruling 3 domain-line fix
`7b101782`).

| gate or plant | read | verdict |
|---|---|---|
| XC0t (`translate.mjs` `112cfc20...` vs `fd2de602...`) | 16/16 `.cuh` sha256-equal on lane M and lane R builds; 3/3 CLI refusals | GREEN |
| XC0 (kernel half) & XC1 (`gatec.mjs`) | `POW3` 81/81; 144,052 script records (`c-band`..`refuse`, including 8,201 `c-ln`); 298 export pins (`pairsum`, `slab`, `chain`, `fft`, `line`); 14 export refusals; regime exact | GREEN |
| XD1 (`gated.mjs`) | `KTAB` 864/864; `KBLD` unplanted & planted exact; 13,897 script records (`d-kernel`..`refuse`); 9 exports (`coh`, `pctl`); 8 export refusals; regime exact | GREEN |
| XC4 / XD4 (`xc4_xd4.log`, `gatets.log`) | every earlier pin and table regenerated byte-identical; S0..L1, lane M, lane R (amendments 5 & 6) and TS (`GATETS`) GREEN at 950 pages | GREEN |
| XC-P1, XC-P2, XC-P6a/b, XC-P10, XC-P11 | every lane C step-2 plant convicts its gate (6/6) | CAUGHT |
| XD-P1a, XD-P1b, XD-P1c (ruling 4), XD-P4, XD-P5, XD-P6, XD-P7 | every gating lane D step-2 plant convicts its gate (7/7); frozen `XD-P1` retained as control with its Hermiticity proof (`M-CONTROL-CANNOT-FAIL`, ruling 4 `f6307c3f`) | CAUGHT |

### Step 3: the device tier (`sxc.cu`, `sxd.cu`) — GREEN

Compiler `nvcc` 12.0.140, driver `580.142`, RTX 4090 Laptop GPU, `-O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89`.
Every device run went through `gate_s1x/gpu_run.sh` (scheduler + GPU lock + thermal monitor). Launch shapes: `64x1/1L`,
`256x127/1L`, `1024xlargest/1L`, `256xlargest/2L`, `256xlargest/5L`, plus twice at `1024xlargest/1L`.

- **`sxc` (lane C):** `leaves 5b5faeb1...`, `ptx 364f20c5...`, `bin 9c424d88...`; 66 + 7 + 5 + 38 translated functions across
  section-5 slot sizes `0x1000` (`sxc_rec`), `0x4000` (`sxc_line`), `0x6000` (`sxc_pairsum`), `0xCF000` (`sxc_chain`), base
  `0x38E0000`, with `TAB_SC_POW3[81]`.
- **`sxd` (lane D):** `leaves 87b1f32b...`, `ptx b5a66e70...`, `bin c01cd4db...`; 45 translated functions at `--slot-base
  0x3AE0000 --slot-bytes 0x1000`, with `TAB_SD_KTAB[864]` and clean device refusal on source 1 (`KBLD`).

| gate or plant | read | verdict |
|---|---|---|
| `sxc` PTX build gate | 902 f64 ops, 0 without `.rn`, 0 disallowed ops (`mad.lo.s32=8`, `rcp.rn.f64=4`, `div_one_sites=4` under amendment 3) | GREEN |
| XC6 (`ripples_runs/step3/xc6.log`) | 144,052 records + 14 `pairsum` + 128 `line` (`N = 729`) + 147 `chain` (to `n = 128`): 0 differ, 0 guard flags across all 5 shapes, twice identical; `27^3` 3-pass `cube` fwd `diff = 0`, inv `diff = 0`, `flags = 0`; peak 70 C | GREEN |
| `sxd` PTX build gate | 180 f64 ops, 0 without `.rn`, 0 disallowed ops (`mad.lo.s32=2`, `rcp.rn.f64=0`, `div_one_sites=0`) | GREEN |
| XD6 (`ripples_runs/step3/xd6.log`) | 13,897 records (13,701 bit-for-bit with kernel, 196 `src=1` refused cleanly): 0 differ, 0 guard flags across all 5 shapes, twice identical; peak 68 C | GREEN |
| XC-P7 (`-fmad=true` on `sxc`) | PTX gate RED (`152` `fma.rn.f64`, `512` without `.rn`); bit diffs across scripts, `line`, `chain`, `cube` | CAUGHT |
| XC-P8 (launch's largest `b` for every block) | PTX gate GREEN; XC6 RED on `c-term` (664 diffs) and `c-r6` (23 diffs) at every shape | CAUGHT |
| XC-P9 (slot store past `0x1000` from `bsum`) | PTX gate GREEN; XC6 RED on `c-term` (`1,764` records flagged per shape, `8,820` guard flags total, `guard flag 1`) | CAUGHT |
| XC-P10 (`--slot-base` default `HEADC`) | XC0t RED (`2/16` equal, `14/14` lane R `--slot` outputs differ) | CAUGHT |
| XD-P3 (`-fmad=true` on `sxd`) | PTX gate RED (`27` `fma.rn.f64`, `116` without `.rn`); bit diffs on `d-kernel` (184) and `d-spec` (2) | CAUGHT |

Thermal: peak device temperatures were 67 C to 76 C across all runs (limit 83 C stop / 85 C kill). Throttle flags `0x24` were
present as amendment 1 records for this card; clock state changes no bit.

## Lane C's outcome: (a), certified with the device

Read in `SPEC_S1X_AMEND7.md` section 9's order:
- **(d), not.** XC0, XC0t, XC1, XC2 (T/J/F/W/M) and XC4 are GREEN, and XC-P1, XC-P2, XC-P3, XC-P4, XC-P5, XC-P6a/b, XC-P10 and
  XC-P11 are all caught.
- **(c), not.** XC6 and the PTX build gate are GREEN, and XC-P7, XC-P8 and XC-P9 are all caught.
- **(a), yes.** Lane C is certified on both the WebAssembly kernel (`60a46681...`) and the device (`sxc`, PTX `364f20c5...`), bit
  for bit with its referee. RIPPLES-1's gates (section 7, including `G-BIT` and `G-BIT-P`) run next on this tier (step 4).

## Lane D's outcome: (a), certified with the device

Read in `SPEC_S1X_AMEND7.md` section 9's order, under ruling 4 (`f6307c3f`):
- **(d), not.** XD1, XD2 and XD4 are GREEN (with `01_splitmix.wat`'s published vector check, ruling 2), and XD-P1a, XD-P1b,
  XD-P1c, XD-P2, XD-P4, XD-P5, XD-P6 and XD-P7 are all caught (frozen `XD-P1` kept as control per ruling 4).
- **(c), not.** XD6 and the PTX build gate are GREEN, and XD-P3 is caught.
- **(a), yes.** Lane D is certified on both the WebAssembly kernel (`60a46681...`) and the device (`sxd`, PTX `b5a66e70...`), bit
  for bit with its referee. RIPPLES-2's gates (section 7, including `G-BIT` and `G-BIT-P`) run next on this tier (step 6).

## Lane W (amendment 8): the baryo walk's lane, steps 1 to 4

Contract `SPEC_S1X_AMEND8.md` (frozen `cc49ef9e` after its blind review; amendment 1 `e33ab3b4`: XW2 (0) masks the J2 (b) line's
`S_IO`, which `frame.rs` changed at `e9d95e79` after FRAME-JOIN-1's record). The step-by-step record is `LANE_W_LOG.md` and
`lane_w_runs/step1` to `step4`.

| gate | read | result |
|---|---|---|
| XW2 (0) | crate 4 (`frame_join.rs` at `2e497157`, the `x_join` and `x_heat` spans): 5 digests, 7 spans and 2 token diffs equal to git; `FRAME_JOIN1_RUN.txt` reprinted, 46 lines byte for byte with `S_IO` masked (45 unmasked); glibc 2.39-0ubuntu8.13, rustc 1.95.0 | GREEN |
| XW2 (a) | the referee in platform mode against the frozen instrument, bit for bit: 177 nets, 40 `a_phys` (8 against `rich_on`), 22 grids, 175 bounds and `FSCAN`s, 174 `solve_with` root sets, 8 verbatim `solve` root sets, 11,073 `rhs` | GREEN |
| XW2 (b) | FRAME-JOIN-1's 32 row lines (seven rows' upper bound, roots, joining and band lines) and FIRST-HEAT-2's `A_late`, `A_th` at `a = 1`, `3.53`, byte for byte | GREEN |
| XW3 | 17,491 excess, net and `A` values within their bars, largest `6.17e-5` of the bar; printed: `LNK` `4.6e-14`, `FSCAN` `3.1e-7`, roots `5.0e-10` relative; 0 root counts differ | GREEN |
| XW1 | kernel `488faa8a...` (233,166 B, 0 imports): all 12,170 calls of the five scripts bit for bit with `pinsw.json` (`13ff9b34...`) | GREEN |
| XW4 | memory 1784 pages before and after, 0 imports, 0 `memory.grow`; every earlier pin, sha256 file, table and call file regenerated byte-identical (0 changed in git); every earlier gate green or in its recorded branch (`gate3p.mjs` branch (b)); `gatets` GREEN | GREEN |
| XW5 | `kappa = 0`, `p = 0`, `p = 1` nets `+-0`: 48/48; `sxw_aphys` from two `sxw_net`: 40/40; grid `A[i]` against `sxw_aphys(KAP[i])`: 4,140/4,140; printed: roots' own residual at most `2.2e-13` | GREEN |
| `sxw` PTX build gate | 321 f64 ops, 0 without `.rn`, 0 disallowed (`mad.lo.s32 = 1`) | GREEN |
| XW6 | 11,883 WALK records (23 tables; the kernel oracle against the replay's own nets 11,843/11,843) and 373 region records (GRID 23, SOLVE 176, TAIL 174): 0 differ, 0 guard flags, twice identical, at blocks 1, 64, 256, grids 1, 7 and the largest, split over 1, 2, 5 launches (six shapes, one device job each); peak 80 C | GREEN |
| XW7 (reported) | kernel `sxw_net` on `cap_t256`: 22.78 ns per frame-step; instrument `sector_walk` on `cap_tau384`: 15.11 ns; device: 23,766 walks in 16.5 s at blocks of 64 | reported |

Plants: WP9 (XW2 (0)), WP8 and WP15 (XW2 (a), (b)), WP1 to WP7, WP10a, WP10b, WP11, WP12, WP16, WP17 (XW1, XW4), WP13 (the PTX gate
RED: 49 fused ops, 199 without `.rn`) and WP14 (XW6 RED: 176 guard flags): every one caught.

Departures from the letter, step 4: `$w_gi` converts its integers with `f64.convert_i32_s` in place of `_u` (the translator has no
`_u` row; for `0 <= i < 4096` the two give the same bits; XW1 and XW4 were rerun on the rebuilt kernel `488faa8a`). The device runs
each launch as sub-launches of at most 512 WALK or 64 region records, waiting before each while `dev_guard.sh`'s pause file exists
(80 C on, 74 C off); records, slots and outputs are unchanged by the split. The first XW6 run (`xw6_first_83C_stop.log`) was stopped
at 83 C by `gpu_run.sh`, which stopped the harness but not its device child: that process ran on to 87 C before it was killed by
its PID; `dev_guard.sh` now kills the device process itself at 83 C and when its harness is gone. The single-thread shape (block 1,
grid 1) was replaced by block 1 at the largest grid and block 64 at grid 1 (one thread would hold the card about two hours).

## Lane W's outcome: (a), certified with the device

Read in `SPEC_S1X_AMEND8.md` section 10's order:
- **(d), not.** XW1, XW2 (0), (a), (b), XW4 and XW5 are GREEN, and WP1 to WP12 and WP15 to WP17 are all caught.
- **(c), not.** XW6 and the PTX build gate are GREEN, and WP13 and WP14 are caught.
- **(a), yes.** Lane W is certified on the WebAssembly kernel (`488faa8a...`) and the device (`sxw`, PTX `270ec233...`), bit for
  bit with its referee. RANK-JOIN-1 (amendment 1) and FIRST-HEAT-3 (amendment 1) read on it.
