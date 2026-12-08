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
