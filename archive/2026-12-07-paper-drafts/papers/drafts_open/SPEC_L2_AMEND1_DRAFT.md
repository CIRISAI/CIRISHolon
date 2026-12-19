# SPEC_L2, amendment 1: the kernel on the GPU, bit for bit, filling the card

FROZEN 2026-12-07, after one adversarial review (eight must-fix items and three notes, all applied). To be committed alone, after one review, before any GPU code of this tier
is written. `SPEC_L2.md`, its rulings (`SPEC_L2_RULINGS.md`) and amendment R7 stand in every line this file does not
replace. The research lead's word, which this amendment carries: the production kernel is the kernel on the GPU, every
campaign runs there, and "the kernel is not the win, filling the 4090 with parallel meshed kernels is".

Numbers marked (measured) are from the WASM build on kernel/l2-build and from the card itself (section 10), all
taken before any GPU code of this tier was written.

## 1. What changes

SPEC_L2 section 7 described `l2gpu` as a lane checked against the referee to `1e-13`. It is replaced: **`l2gpu` is the
kernel itself on the GPU.** Every exported value of SPEC_L2 section 5 that the GPU computes (`l2_sigma`, `l2_point`,
`l2_fold_dir`, `l2_vol_dir`, `l2_dir`, and the integral the host forms from the direction partials) carries the bits of
the WASM kernel and of the referee in kernel mode. The lane's tolerance gates become bit gates (section 5 below).

## 2. Arithmetic

- **Transcendentals.** Every sine, cosine, exponential, arctangent, `atan2` and `asin` is the kernel's own routine
  (L1's `l1_sincos`, S4's `$a_exp` with its table, S0's `$atan`, SPEC_L2 section 1's `atan2` and `asin`), transcribed
  as straight-line IEEE double operations in the order the contract states. CUDA's math library (`sin`, `cos`, `exp`,
  `atan`, `atan2`, `asin`, `sincos`, `__sinf` and their kin) is never called. Since `nvcc` links and inlines libdevice before
  the PTX is written, the absence of `__nv_` names in the PTX proves nothing; the regime is held instead by the device
  source and the PTX's own instructions (gate L2G4-GPU below). The two constants tables (the GL bits, `ln
  RMIN`, the cut points; S4's `EXP4`) are copied from `c1_table_l2.wat` and `98_table4.wat` into `__constant__` memory by
  bits, by the pin writer, not retyped.
- **No contraction.** Compiled with `-fmad=false -prec-div=true -prec-sqrt=true` (and `-ftz=false`, the default for
  double), `-Xcompiler -fno-fast-math,-ffp-contract=off` for host code. Why that is enough: on every NVIDIA GPU since
  compute capability 2.0, double-precision `add`, `sub`, `mul` are IEEE 754 round-to-nearest-even in hardware;
  `-prec-div=true` and `-prec-sqrt=true` make `/` and `sqrt` the IEEE correctly rounded operations (`div.rn.f64`,
  `sqrt.rn.f64`); double precision has no flush-to-zero; and `-fmad=false` forbids the compiler fusing a multiply and an
  add into `fma.rn.f64`, which rounds once instead of twice. With these, a straight-line transcription of the contract's
  operations computes the same bits as WebAssembly's `f64` operations, which are the same IEEE operations. `nearest`
  (ties to even) is `rint` (`cvt.rni.f64.f64`), `floor`/`ceil` are exact, integer conversions are `cvt.rzi`. Comparisons
  that the contract writes as `!(a < b)` keep that form (a NaN takes the same branch).
- **Traps.** The WASM kernel traps where the contract says it does (an `l1_sincos` argument with `|x| >= 64` or a NaN;
  an out-of-range truncation). CUDA traps on neither. Each instance therefore keeps an **error flag**, set at every
  place the WASM kernel would trap; the host reads every flag after every launch, and a run with any flag set is void
  and reported as void (plant GP7).
- **Operation order** is the contract's (SPEC_L2 sections 1 to 3, the instrument's source at `42ee7cfc`), with the
  same freedoms as the WASM fragment and no others: a value formed once and reused where the referee forms the same
  operation on the same operand bits; an operation with a structural zero left out only where every bit, the sign of a
  zero included, is the same (the specialised step products with the literal product as fallback, `L2_LESSONS.md`).

## 3. The unit of parallelism and the mesh rule

- **An instance is one point**: one GPU thread evaluates SPEC_L2 section 2 at one `(world, level, direction, radial
  index)`, with the kernel's exact operation order, and writes its 8 weighted channels `w v_k` and its tag. Thousands run
  at once. No instance depends on another's result. (A finer unit, one `Sigma` evaluation of the 16 per point, is
  allowed only if the stencil's combination is formed by one thread in the contract's order.)
- **Per-direction partials in fixed order.** For each direction, the 24 partials (`tot`, `inn`, `shell`) are formed by
  one thread adding its points' weighted channels in the referee's radial order (inner points, then the wedge), each
  `acc_k = acc_k + w v_k` as SPEC_L2 section 3. A sum in thread order, a tree reduction or an atomic add is forbidden.
- **Directions combined in index order on the host**, by SPEC_L2 section 3's Neumaier rule, from the per-direction
  partials, exactly as `l2run.mjs` does for the WASM kernel.
- This is the mesh rule of `engine/crates/holon-mesh`: a sharded run is bit-identical to the unsharded one, because
  every partial is formed in a fixed order by one owner and the partials are combined in index order. So the integral
  is the same bits for any block size, grid size, launch shape, number of concurrent worlds, or shard count (gate L2G8).

## 4. Batching across worlds, and the memory budget (16 GB card)

One launch carries work from many `(world, level)` pairs: a census stage, several ladder levels, or both. Per-world and
per-rule constants live in device memory as **tables**, formed once on the host (by the same code as the WASM kernel's
`l2_world` and `l2_rule`, bit for bit) and never as caches:

| table | per | size |
|---|---|---|
| the list (axis, frame, alpha), runs, wrapped, N, J | world | at most 36 x 16 B + header, under 1 KB |
| UW (`u`, `w_u`) and the directions' `(n, w_o)` | rule | at most 512 x 16 B and 418,176 x 32 B (13.4 MB at level 6) |
| RIN (`r`, `w_r`), ED_W | rule | at most 1024 x 16 B |
| fold radius per direction | world and rule | 8 B a direction: 0.5 MB at level 2, 3.3 MB at level 6 |
| the step matrices of the cut's own constants | none: steps depend on the point and are formed in the instance |
| direction partials (24 f64) and returned counts | world and rule | 196 B a direction: 11.8 MB a world at level 2, 82 MB at level 6 |
| point outputs (8 weighted channels and the tag) | point in flight | 65 B a point; never held for a whole level: a launch carries whole directions only, as many as fit the budget (level 6 of P is `195.7M x 65 B = 12.7 GB` in all, so it runs in chunks of directions) |

Per instance (one thread), the working set is the point's chains: about 37 x 64 B for each of the prefix, suffix,
out-vertex, in-vertex and W chains, about 15 KB, held in local memory. At 76 SMs x 1,536 resident threads (the 4090
Laptop's limit) that is at most 116,736 x 15 KB = 1.75 GB of local memory in flight. The budget is 12 GB of the card's 16 GB,
leaving the rest to the driver and to other users. The tables of every level-2 world of a census stage (789 worlds x
12.3 MB = 9.7 GB) fit it; the point outputs then do not, so such a stage runs as a sequence of launches over chunks of
whole directions, worlds interleaved, each chunk sized to the budget left. No launch shape changes a bit (section 3).

## 5. Gates (replacing L2G6 and L2G7; adding L2G4-GPU, L2G8, L2G9 and L2G5-GPU)

- **L2G4-GPU regime.** (i) The device source names no CUDA math API function (a `grep` over the `.cu` files against
  the CUDA Math API's function list, the list committed with the gate); `floor`, `rint` and `sqrt` are written as inline
  `cvt.rmi.f64.f64`, `cvt.rni.f64.f64` and `sqrt.rn.f64`. (ii) In the PTX, every `call` and every `.func` is one of the
  kernel's own routines by name. (iii) The PTX has no `fma`, `min.f64` or `max.f64` (min and max are written as the
  contract's compare and select), and every `f64` `add`, `sub`, `mul` and `div` carries `.rn` (without `.rn`, `ptxas` may
  fuse a pair). (iv) The build flags are the ones of section 2, read back from the build log. (v) The constants tables in
  device memory equal `c1_table_l2.wat`'s and `98_table4.wat`'s bits.
- **L2G6 bits (replaces the tolerance gate).** Every value the GPU computes at every point of SPEC_L2 section 8's
  scripts (`sigma`, `point`, `fold`, `dir`, `vol_dir`, every world of `W`, every level 1 to 6) equals the WASM kernel's
  and the kernel-mode referee's, bit for bit; and every L2G3 row the WASM kernel made (six, as `l2g3_kernel.sh` makes them: P at levels 2, 3 and 4; d6, d7 and d9 at level 2)
  has its integral (the 24 totals before the conversion to `X`) equal to the WASM kernel's bit for bit (the host's
  combination rule being the same); every L2G3 row the GPU makes is also within L2G3's bars as amended by R7.
- **L2G7 audit (every production run).** As SPEC_L2, with every comparison made in bits: each direction's 24 partials
  in the sample, and every direction's volume against `l2_vol_dir`, equal; coverage as frozen.
- **L2G8 the mesh rule.** For P at levels 1 and 2 and d9 at level 2: the 24 totals are the same bits under (a) four
  block sizes (32, 64, 128, 256 threads), (b) three grid shapes (one direction a block; a fixed number of points a
  block across directions; the whole level in one launch), (c) one, two and eight concurrent worlds in one launch (P with
  other pinned worlds of `W` at points only, no other world's integral formed; the other worlds' per-direction partials
  at the 38 directions of SPEC_L2 section 8's `dir` script are compared in bits with the WASM kernel's and reported only
  as equal or not, which catches a world-index fault and reads no price, since a single direction's partial is not a
  price (SPEC_L2 section 7); every other partial is discarded unread, as the census's blindness needs), and (d) the direction range split into 1, 3 and 7 shards run as separate launches and
  combined on the host.
- **L2G9 saturation.** Throughput in points a second against the number of concurrent instances (resident points),
  doubling from 1,024 until two successive doublings each add less than 5 %. The card counts as **filled** at the first
  such point; its throughput, the SM occupancy, the double-precision pipe utilisation and the memory throughput (Nsight
  Compute counters, or `nvidia-smi dmon` where Nsight is not available) are reported there. Run with the GPU otherwise
  idle (section 7's rule), on P and d9 only: no census world's totals are formed. **Red** if no plateau is reached
  before the 12 GB budget, or if the counters are not reported.
- **L2G5-GPU speed, staked now, before any GPU code exists.** Read on the filled card, on P and on d9 at level 2, over the
  **full level-2 point set, end to end** (the fold search, every point, the per-direction partials, the host's
  combination), as route R's `58,800` points a second is timed end to end; L2G2(b)'s 4096 points cannot fill the card
  and are not used for this gate. The bars: at least **100 times the instrument's single-thread rate** (P: at most `1.72 us` a
  point against the measured `172 us` on L2G2(b)'s points, the
  instrument's own single-thread rate over the full level-2 set timed in the same job and used if it differs) **and** at least **10 times the instrument on 16 threads** (P: at least `588,000`
  points a second against route R's logged `58,800`), the instrument timed in the same job as L2G5 times it.

## 6. Plants (adding to SPEC_L2 section 10)

| # | plant | must turn red |
|---|---|---|
| GP1 | one `l1_sincos` call site replaced by CUDA's `sincos` | L2G4-GPU (i) and (ii) and L2G6 |
| GP2 | built with `-fmad=true` | L2G4-GPU (iii) and (iv) and L2G6 |
| GP3 | the per-direction partial summed in thread order (a warp shuffle tree) | L2G8 and L2G6 (the integrals) |
| GP4 | the directions combined by `atomicAdd` | L2G8 |
| GP5 | one constant of the GL table retyped from its decimal with the last digit dropped | L2G4-GPU (v) |
| GP7 | one instance given an argument with `|x| >= 64` at one `l1_sincos` call | the error flag (section 2): the run is void and reported so |
| LP14 | as SPEC_L2: the second same-axis pair of each run left out of the contact, on the GPU kernel | L2G6 |
| LP15 | as SPEC_L2: the partials of the named direction `d*` zeroed (outside the audit's sample); and apart, `d*` not returned | L2G7 (ii) volume; (i) coverage |
| GP6 | the stencil's `st5` with `fp1` and `fm1` exchanged (LP3 on the GPU) | L2G6 |

## 7. Sharing the card

Every GPU job goes through `~/.local/bin/grace-sched run --owner holon --kind "l2gpu ..."` with a measured peak, one at
a time, and never while a LOCK-ENTROPY or ARRAY-DRIVE-1 GPU phase runs or is reserved (SPEC_L2 section 12, unchanged,
including what it cannot guarantee). L2G9 and L2G5-GPU are read only when `nvidia-smi --query-compute-apps` shows no other
process for the whole run; a run that sees one is repeated.

## 8. Outcomes (replacing SPEC_L2 section 11; exactly one, read in this order)

- **(d) not certified.** L2G1, L2G2, L2G3 (as amended by R7, the kernel's rows) or L2G4 red, or a plant of LP1 to LP13,
  LP16, LP18 missed. Nothing changes in either campaign.
- **(c-GPU) the WASM kernel certified, the GPU kernel not.** Not (d), and L2G4-GPU, L2G6, L2G8, L2G9 red, or GP1 to GP7,
  LP14 or LP15 missed, or L2G5-GPU missed. The campaigns do not move; the WASM kernel's L2G5 is reported as it reads.
  **SPEC_L2 section 11 (b) is withdrawn by this amendment, by the research lead's ruling** (the census's and the price's
  finer resolutions run on the GPU kernel): a certified WASM kernel with its L2G5 met no longer lets either campaign's
  long runs use the WASM kernel on sixteen threads. The WASM kernel stays the bit reference, the browser path and the
  `.io` demos.
- **(a-GPU) the GPU kernel certified.** Not (d) or (c-GPU): every bit gate green, the card filled, L2G5-GPU met. **The
  campaigns move to the GPU kernel whatever L2G5 (WASM) reads.** L2G5's own reading is reported unchanged beside the
  outcome; if it misses, the WASM path's speed stays owed and is not used for any campaign's long run.

## 9. The browser

WebGPU's shading language WGSL has no `f64` type (only `f32`, `f16` as an extension, and integers), so this tier cannot
run natively in a browser shader at the bits it is held to. The browser path stays the WASM kernel, which carries the
same bits on the CPU. (An emulation of `f64` in WGSL from `f32` pairs or `u32` arithmetic would be a different
instrument with its own contract; nothing here stakes one.)

## 10. Disclosure (what was seen before this amendment)

- WASM timings, single thread, pinned core, on L2G2(b)'s 4096 points of P (measured): the instrument `172 us` a point;
  the kernel's literal port `305 us`; after the step cache, the shared chains, the Z stencil formed once and the contact
  on walk(p)'s prefixes, `190 us`; the same with V8's wasm-into-wasm inlining switched on, `140 us`. The instrument on
  16 threads (route R's logs): `58,800` points a second at level 2, `37,500` at level 4.
- No GPU timing of this tier exists. The only GPU figure on record is L1's lane: `7e7` single-frame points a second.
  The "0.41 TFLOPS double" quoted from it earlier is that rate times L1's 5,900 counted operations a point: an achieved
  rate in L1's own operation units (compares, selects and conversions included), not the card's double-precision peak,
  and it is not used below.
- **Ceiling (measured).** The card's unfused double-precision rate was measured on this machine on 2026-12-07, before
  any GPU code of this tier: `engine/kernel/opcount/dp.cu` (to be committed with this amendment), 1,216 blocks of 256
  threads, eight independent chains a thread of `__dmul_rn` then `__dadd_rn` (built `-fmad=false`; the SASS holds `DADD`
  and `DMUL` only, no `DFMA`), 20,000 iterations, under grace-sched with the card otherwise idle: **`U = 3.0e11` unfused
  `f64` operations a second** (two warm repetitions, `2.999e11` and `2.997e11`; SM clock `2,355 MHz` read after the run,
  `3,105 MHz` maximum). It agrees with the arithmetic `152 lanes x about 2.0 GHz`. A point of P
  costs `F` operations, the floor that bit-identity forces. **`F` measured** (2026-12-07, before any GPU code): every
  `f64.add`, `f64.sub`, `f64.mul`, `f64.div` and `f64.sqrt` the kernel executes was counted on a copy of `kernel.wasm`
  whose only change is a counter after each such instruction (`wasm-tools print` of the build, one counter line inserted
  per instruction; the call-counting copy's fragments equal the kernel's but for counter lines), over L2G2(b)'s 4096
  points: **P `351,249`** a point (add `98,381`, sub `58,440`, mul `193,751`, div `659`, sqrt `17`); **d9 `824,221`**
  (add `232,828`, sub `130,306`, mul `460,412`, div `659`, sqrt `17`). Each figure is a per-point mean over the
  4096 points, rounded separately, so the parts may differ from the total by one. Each point is evaluated from its own
  inputs (no value is reused across points: the step cache is per point), so `F` is per point. `F` counts only `add`,
  `sub`, `mul`, `div` and `sqrt`; compares, selects and conversions are left out, so `F` is a lower bound on the
  instructions a point issues, and the ceiling below is an upper bound. The estimate before measurement (`2.3e5` to
  `2.8e5`) was low. `div` and `sqrt` cost several instructions each on the device (a short software sequence); at
  about 20 each they add under 4 % to P. So the ceiling is `U / F`: about **`8.5e5` points a second on P** and
  **`3.6e5` on d9**. The L2G5-GPU bar on P (`5.88e5` points a second) needs about **69 %** of the double-precision
  pipe's peak sustained; on d9 (bars `1.2e5` from the instrument on d9: `58,800 / 4.9` on 16 threads, `172 x 4.9` us
  single thread, both to be timed in the same job) about **33 %**. The bars were set before `F` and `U` were measured and are not changed by
  them; they stay as staked, the research lead's 100x. What limits it, in expected order (the review's reading: (ii) may
  bind first): (i) the double-precision pipe (the floor above); (ii) occupancy and local memory, since each instance holds about 15 KB of chains (registers spill: 1,536
  resident threads an SM need 23 MB of local memory per SM's worth of residents, served from L1/L2); (iii) divergence
  in the transcendentals' branches (quadrant selection, `atan2`'s cases) and in the clamps, small because points of one
  direction take the same branches almost always. d9 costs more per point than P on both sides (its list
  has 27 entries, P's 15; Part 1 logged the instrument at 4.9 times P's cost), and its bars are read against the
  instrument on d9 itself, so they scale with it.
