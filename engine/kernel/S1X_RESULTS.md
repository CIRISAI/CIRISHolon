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
