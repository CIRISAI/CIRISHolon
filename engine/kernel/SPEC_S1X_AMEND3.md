# SPEC_S1X, amendment 3: rule 1 is a rule about floating-point rounding

2026-12-07. **The research lead's ruling** on the stop reported at lane R's step 4 (`S1X_RESULTS.md`, "Step R4 (in progress)",
commit `53116cda` on `kernel/s1x-build`): "rule 1 is a rule about floating-point rounding, and it is amended, not bent."
`SPEC_S1X.md` (frozen at `10ac1d5f`), amendment 1 (`d4e99e73`) and amendment 2 (`a8079d1a`) stand in every line this file
does not replace. This file is committed alone, before any device run of lane R. It has had no adversarial reader.

misfits: M-PLANT-OBS, M-PLANT-SECTOR. This amendment adds one bit gate (XR0r) and two plants (XR-P21, XR-P22). Each plant is
read on the new gate's own carrier.
- XR-P21's carrier is every `1.0 / x` argument, which is nonzero in the sector the plant acts on: `rcp.approx.ftz.f64` is
  about 2^-23 from correct and is not rounded.
- XR-P22's carrier is the drawn quotients `x / y`. It is nonzero in the sector the plant acts on: `x * rcp(y)` rounds twice, and
  the gate must find and print one argument where that changes the bits.

witness: none (a kernel contract: its gates compare bits made by the kernel and the device lane; no Lean statement is cited
or needed)

## 1. Rule 1, replaced

**Replaced.** In `SPEC_S1X.md` section 5, "The bit rules", item 1:

> *The emitted PTX is gated at build:* every f64 `add`, `sub`, `mul`, `div`, `sqrt` carries `.rn`; no `fma`, `mad`, `rcp` or
> `.approx` instruction appears anywhere.

**with:**

> *The emitted PTX is gated at build:* every f64 `add`, `sub`, `mul`, `div`, `sqrt` carries `.rn`. Anywhere in the PTX of a gate
> or production build:
> - **banned:** floating-point `fma` or `mad` (f32 or f64), any `.approx` instruction, and any `rcp` without `.rn`;
> - **allowed, each counted and printed by the PTX gate:** integer `mad.lo` and `mad.hi` (address and index arithmetic, exact
>   modulo 2^32), and `rcp.rn.f64` only where the kernel's text divides the constant `1.0` by a value.
>
> The gate refuses every other `fma`, `mad`, `rcp` and `.approx` form.

**The largest index lane R forms** is `|m sigma2| <= 63 x 2^24 = 1,056,964,608` in `phi`'s residue (`m <= 2L - 1 = 63`, and
`|sigma2| <= 2^24` by section 2's check). That is below `2^31 = 2,147,483,648`. Every address it forms lies below
`HEADR + 0x110000 + 56 = 0x20D0038`. The index products `r n + c` reach at most `127 x 128 + 127 = 16,383` before the shift by 4.
So integer `mad.lo` forms its result exactly, with no wrap, in every reachable call.

**How the gate checks "only where".** The translator counts the divisions in the translated leaves whose dividend is the constant
`1.0`, and prints the count. The PTX gate accepts `rcp.rn.f64` only when that count is at least one, and refuses it otherwise.
NVVM's inlining may copy a site, so the gate does not equate the two counts. It prints both. The bits are XR0r's to prove
(section 2).

## 2. Gate XR0r, before any `sxr_` device run

**Step 1's form.** A gate build adds exports and nothing else, plus one leaf `$xr_div(x, y, k)`: `k = 0` returns `f64.div 1.0 x`,
and `k = 1` returns `f64.div x y`. The leaf is translated by the translator's table like every leaf. It runs at `2^22` argument
pairs, drawn as follows:
- across the range, from random finite bit patterns of both signs;
- the lane's own operands: `2L` for every `L` from 1 to 32 (the scripts' `4, 5, 10, 14` and the campaigns' `6, 12, 15` among
  them) and their neighbours one ulp either side; and the lane's own quotients `TWO_PI r / (2L)`, `q / L`, `x / 2.0` and
  `(1 +- e) / 2.0` at their scripted values;
- operands and results that are subnormal (`|x| < 2^-1022`, and `|x| > 2^1022` for `1.0 / x`);
- the edges the NaN rule allows: `+-0`, `+-inf` and NaN.

**Bar.** The device's bits equal the kernel's (WebAssembly) at every argument, NaN against NaN by class (amendment 1). This holds
at three launch shapes (blocks of 64, 256 and 1024 threads; grids of 1, 127 and the largest), and twice: zero differences.

**Its plants, on copies:**
- **XR-P21:** `rcp.approx.ftz.f64` in place of `rcp.rn.f64`, at the leaf's `1.0 / x`. PTX has no `rcp.approx.f64` without
  `.ftz`; this is its one f64 approximate reciprocal. It must turn XR0r red, and the PTX gate red.
- **XR-P22:** the quotient `x / y` emitted as `x * rcp.rn(y)`. It must turn XR0r red at some argument, and the gate prints one.

XR0r is a gate of class (c) in section 9's outcomes, as XR0 and XR0e are. A red XR0r, or XR-P21 or XR-P22 missed, gives (c).

## 3. Lane M's leaves, re-read under the amended rule

Lane M's certified device build is `tgt-s1x/xg6/dev`: kernel `35fa0825…`, leaves `da44a397…`, PTX `1a1e9861…`. Its PTX was
re-read under this rule. It holds 101,796 f64 `add`, `sub`, `mul`, `div` and `sqrt` operations, all `.rn`. It has no `rcp`,
no `fma`, no `.approx` and no `mad` of any kind, integer or floating; integer `mad.lo` and `mad.hi` count 0. The translator
with lane R's additions emits lane M's leaves byte-identical when run without `--slot` (checked by `cmp` at step R4). Lane M's
certification is untouched.

## 4. Disclosure

What had been seen when this was written:
- **The XR0 gate build's PTX** (lane R's leaves translated with `--slot`, kernel `dc5d19d7…`, PTX `5a0e6d99…`): 1,458 f64
  `add`, `sub`, `mul`, `div` and `sqrt` operations, all `.rn` (420 `add`, 246 `sub`, 781 `mul`, 4 `div`, 7 `sqrt`); 5
  `rcp.rn.f64`; 10 `mad.lo.s32`. Nothing else in the banned list.
- **No device run of lane R had been made.**
- XR1 (all four scripts), XR2 (b) and XR4 were green on the kernel `6e83934a…`.

The bits stay certified by XR0, XR0e, XR6 and the fused-multiply plant XR-P13 (`-fmad=true`). This amendment does not touch
them. It narrows rule 1 to what rule 1 protects, floating-point rounding, and adds XR0r and its two plants for the one
floating-point form it newly allows.
