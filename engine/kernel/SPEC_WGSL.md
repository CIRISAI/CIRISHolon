# The kernel on WebGPU: WGSL, emulated binary64, and the minimum viable unit

**Review.** One adversarial review by a fresh agent (17 findings: 2 blocking, 8 major, 7 minor) is applied in
full in the commit after the first; the first commit holds the text it read. Frozen with that commit.

**Task.** Port CIRISHolon's GPU work from NVIDIA CUDA to WebGPU (WGSL), so that it runs on Macs, on any vendor's
card and in browsers. The research lead's direction, 2026-12-18: "we need to move to wgpl and certify minimum
viable, that way our .io consumers pick up the enhancement also. Holon-draw should be moved to using the new GPU
kernel." This file is the contract. It is committed alone, before any code. Base: `origin/land/tiers-b6`
(`9c31fd0b`). That branch is the only finished branch that holds the device tier: the translators
(`crates/holon-gpu/s1x/`, `kernel/gpu/translate*.mjs`) and the device code (`kernel/gpu/`, `kernel/h5e/gpu/`,
`crates/holon-gpu/ts/`). `main` does not have them, and `land/all-2026-12-18` is still being built. On this base
`src/*.wat` rebuilds `kernel.wasm` byte for byte (`9c0fd57e…`) with wasm-tools 1.263.0.

The WebAssembly kernel is the source of truth. A WGSL unit is certified when its bits equal the kernel's, as the
CUDA units are now.

## 0. What is there today (the survey)

### 0.1 The device units that are translated from the kernel

Each of these units is produced by a translator that reads the built kernel (`wasm-tools print`) and writes each
WebAssembly instruction as one C statement on a fresh temporary. Only the record loop and the launch are written by
hand. The f64 operations are IEEE add, sub, mul, div and sqrt, each rounded to nearest even and never fused, plus
`nearest`, `floor`, `ceil` and `trunc`, the bit casts and the integer conversions. No CUDA math function is named.
Sine, cosine, arctangent and exp are the kernel's own WebAssembly code (`$l1_sincos`, `$atan`, `$a_exp`), translated
like everything else. So a device that has exact IEEE add, sub, mul, div, sqrt and rounding to integers has
everything these units need.

| unit | translator | what it computes | memory | certificate (gate; plants) |
|---|---|---|---|---|
| S1X step 1 (`s1x/step1.cu`) | `s1x/translate.mjs` | `l1_sin`, `l1_cos`, `$atan`, `f64.sqrt`, `f64.div`, one record a thread | none (values only) | `gate_s1x/step1.mjs`: 2^22 arguments per function, EXACT at three launch shapes and twice over; PTX gate; XP22, XP26 (`S1X_RESULTS.md` step 1, GREEN) |
| S1X lane M (`sxm.cu`) | `s1x/translate.mjs` | the mode functions (products of unit quaternions) | none | XG6: scripts from `pinsx.json`, EXACT, at shapes and launch splits; XP22, XP25, XP26 |
| S1X lanes R, C, D, W (`sxr.cu`, `sxc.cu`, `sxd.cu`, `sxw.cu`) | `s1x/translate.mjs --slot` | the block, coherence, frame-kernel and walk lanes | a slot of the kernel's memory per thread (4 KB to 12 MB); the read-only tables EXP4, SC_POW3, SD_KTAB | XR*, XC*, XD*, XW* bits EXACT; XR-P13 to P22, XC-P7/P8, XD-P3, WP13 |
| TS (`ts/tsd.cu`) | `s1x/translate_ts.mjs` | the two-sector walk | one slot per walk | TSG7 EXACT; TP28 |
| L2 lane (`kernel/gpu/l2gpu.cu`, native layout `native.cuh`) | `kernel/gpu/translate.mjs` | the L2 point, fold and sums | 60 KB of local memory per instance, a read-only image, `__constant__` GL table | L2G6 bits EXACT (13,835 script calls); GP1 to GP7, LP14 |
| HAND-1 point (`hand1_gpu.cu`) | `kernel/gpu/translate.mjs` | the HAND-1 point | as L2 | `gate_hand1_gpu.mjs`: 65,536 pins EXACT |
| HAND-5 point and rules (`hand5_gpu.cu`, `hand5_rules.cu`) | `kernel/gpu/translate_h5.mjs` | the HAND-5 point; the batched rule driver | pages 499 and 500 per instance | `gate_hand5_gpu.mjs`: 16,384 pins, rules EXACT; P-W2 to P-W10 |
| HAND-5 electron (`h5e/gpu/h5egpu.cu`) | `kernel/gpu/translate.mjs` with this tier's roots | the electron point and sigma | as L2 | H5E-G1 on the device, EXACT; GP2, GP7 |

### 0.2 The hand-written device units

37 tracked `.cu` files lie outside the translated tiers: in `crates/holon-gpu/kernels/`, under `conformance/`, and
`kernel/opcount/dp.cu`. Some are include stubs of shared `.cuh` headers. None is generated.

- **f64 and certified bit for bit against a CPU or kernel reference:** `lanes_sigma`, `vec`, `mps_blocks` (add and
  mul only; `-fmad=false`); `wc` (WCG7 against the kernel; it takes its sincos and exp as host-supplied constants);
  `array_walk`, `array_walk2`, `array_walk3` (G-W-BITS, G-D-BITS; they use `atomicCAS` to claim SMs and shared
  memory); `workloads_mtick_line`.
- **Integer only, exact by construction:** `fold` (u64, popcount, `__ffsll`, gated against the CPU); `stabfid*`
  except `complex_6q` (gated against exact CPU values or Fractions).
- **Certified to a tolerance:** `atomworld/s3_mesh/gpu/sigma.cu` (cuBLAS, 1e-12 relative); `unify/lorentz1q_runs`
  `l1gpu` (1e-10, 1e-9, 1e-6).
- **No gate against a reference on the device:** `freeze1_mw` (f64 `atomicAdd`), `stabfid_complex_6q`,
  `stabfid_mult`, `rm2_n9_*` (integer, exact by construction, no device gate found), `array_drive` and `array_medium` (f32 timing instruments), and the benchmarks
  `gemm`, `probe`, `dp.cu`, `workloads_record_cadence`, `workloads_xg6_split`, `workloads_box_halo`. (The last two
  check only that their bits agree across splits.)

### 0.3 holon-draw, and what "the kernel" means for it

- holon-draw is a drawing library. The Rust crate packs scenes into 52-byte instance records whose fields are f32,
  and answers picking. Three backends draw the records:
  - `web/draw.js`, WebGL 1 or 2, on every page today;
  - `web/draw-webgpu.js`, a 2,134-line WebGPU twin under "the same contract", checked against WebGL by
    `tools/webgpu_parity.py`; no page uses it yet;
  - canvas 2D, only for text atlases.
- "The kernel" for holon-draw is `engine/kernel/kernel.wasm`. `web/kernel.js` instantiates it in the page. Its
  `init`/`frame` exports compute on the CPU in f64 and write the picture as 52-byte mark records into the kernel's
  own memory, and `kernel.js` hands those bytes to `draw.js` unchanged. The check is `checks/kernel_marks.mjs`
  (pinned FNV-1a digests of the marks).
- The ladder page also runs Rust-compiled WASM physics on the CPU (`holon_draw_ladder.wasm`), and
  `fluid3d.js` runs a WebGL2 fluid in f32 (RGBA16F storage).
- So today the GPU only draws. All kernel arithmetic in the pages runs on the CPU.
- WGSL already in the repository: `engine/kernel/gpu/exact.wgsl` and `exact3.wgsl` (with `exact.html`,
  `exact3.html`), S0's and S1's exact arm, an i32 Hadamard walk checked against `kernel.wasm`'s exports in a
  browser. They use no float. They are the precedent for this contract's no-float rule.

### 0.4 The ".io consumers"

- **GitHub Pages.** `https://cirisai.github.io/CIRISHolon/` is served by `.github/workflows/pages.yml`, which
  uploads `docs/` on a push to `main` after the atoms and ladder `build-web.sh` scripts copy `draw.js`, `text.js`,
  `kernel.js` and the WASM into `docs/`. Pages load every file by relative path. There is no CNAME, no npm package
  and no CDN.
- **The CEWP twin** (CIRISAI/CEWP#24, #27) takes holon-draw's `build-web.sh` dist (`holon_draw.wasm`, `draw.js`,
  `draw-webgpu.js`, `text.js`, `kernel.js`).
- A WGSL kernel reaches both the same way the WASM does: as a file copied into `docs/` and into that dist, loaded
  by relative URL. Publishing it is the research lead's (section 9).

### 0.5 This machine

- Apple M4, 10-core GPU, Metal 4, 16 GB unified memory, macOS 26.5.1. No CUDA, and no 64-bit float in hardware.
- Dawn in Node (npm `webgpu` 0.6.2, installed in the worktree) gives one adapter: `apple`, `metal-3`, `apple-m4`.
  Limits: storage binding 4,294,967,292 bytes, 1,024 invocations per workgroup, 65,535 workgroups per dimension.
  There is no fallback (CPU) adapter.
- Headless Chrome 159 (`--headless=new`) gives WebGPU on the same Metal device.
- WGSL has no f64 type. wgpu's native `SHADER_F64` runs on Vulkan only, and there is no Vulkan here.

## 1. The arithmetic contract

### 1.1 Representation

- A binary64 value is `vec2<u32>(lo, hi)`: the low and high 32-bit words of its IEEE bit pattern. Those are the
  bytes of a `Float64Array` element, so device buffers and the kernel's memory hold the same bytes.
- An i64 is `vec2<u32>(lo, hi)` in two's complement. An i32 is `u32`; signed operations bitcast to `i32` where
  WGSL's signed semantics equal WebAssembly's, and otherwise use explicit u32 code.
- **No native float type appears in a certified shader**: no `f32`, `f16`, float literal or float builtin. This
  closes off the driver's fast-math, flush-to-zero and contraction, which touch floats only. WGSL u32 arithmetic is
  exact and wraps, on every conforming implementation.

### 1.2 The operations

The library is `engine/kernel/wgsl/f64e.wgsl`, hand-written. Every operation is bit-identical to WebAssembly's
operation of the same name, which is IEEE 754-2019 binary64 with rounding to nearest, ties to even, subnormal
inputs and outputs kept (no flush), and no exception flags.

| group | operations | rule |
|---|---|---|
| arithmetic | `add`, `sub`, `mul`, `div`, `sqrt` | correctly rounded, ties to even. An exact zero sum is `+0`, except `(-0) + (-0) = -0`. The sign of `mul` and `div` is the XOR of the operand signs, zeros and infinities included. `sqrt(-0) = -0`. Overflow gives ±inf, underflow a subnormal or a zero of the result's sign. |
| fused | `fma(a, b, c)` | `a*b + c` with one rounding. WebAssembly has no such instruction and no translated unit calls it. It exists for G-W-ARITH (checked against an exact referee), for the plants XP22-W and PA-FMA, and to check native f64 hardware (section 1.4). |
| integer rounding | `nearest`, `floor`, `ceil`, `trunc` | as WebAssembly: the sign of a zero result is the operand's (`nearest(-0.4) = -0`); values with `\|x\| >= 2^52`, ±inf and ±0 come back unchanged. |
| bit operations | `abs`, `neg`, `copysign`, `reinterpret` | on the sign bit and the words only. Exact for every input, NaN included. |
| comparisons | `eq`, `ne`, `lt`, `le`, `gt`, `ge` | IEEE: `+0 == -0`; any NaN makes `ne` true and the others false. |
| conversions to f64 | `convert_i32_s`, `convert_i32_u` (exact); `convert_i64_s`, `convert_i64_u` (rounded, ties to even) | as WebAssembly |
| conversions from f64 | `trunc_f64_s` and `trunc_f64_u`, to i32 and to i64 | as WebAssembly, including its traps: a NaN, or a value whose truncation is out of range, sets the invocation's trap flag and returns 0 |
| i64 | `add`, `sub`, `mul`, `and`, `or`, `xor`, `shl`, `shr_u`, `shr_s` (count mod 64), `eq`, `ne`, `lt/le/gt/ge` `_s` and `_u`, `eqz`, `extend_i32_s/u`, `wrap` | as WebAssembly. In WGSL a runtime shift count of 32 or more is taken mod 32, so every 64-bit shift branches on `count < 32` and never shifts a word by 32 or more |
| i32 | `add`, `sub`, `mul`, `and`, `or`, `xor`, `shl`, `shr_u`, `shr_s` (count mod 32), `eq`, `ne`, `lt/le/gt/ge` `_s` and `_u`, `eqz` | native WGSL `u32` (wrapping), signed forms through `bitcast<i32>`; the translator writes them inline. `div` and `rem` are refused (no unit in section 4 has one) until an amendment adds them with WebAssembly's traps |
| values and control | `const`, `global.get` of an immutable global (its bits), `local.get/set/tee`, `drop`, `nop`, `select`, `block`, `loop`, `if`, `else`, `br`, `br_if`, `br_table`, `return`, `unreachable`, `call` | section 2. `select` evaluates both operands; WGSL's `select(f, t, c)` takes the false value first, and the translator writes it in that order. A mutable global, any load or store, `call_indirect` and `memory.*` are refused (section 6) |

**NaN.** WebAssembly fixes only part of a NaN that arithmetic produces (core spec, section 4.3.3, NaN
propagation): the sign is free; when every NaN operand is canonical (or there is none) the payload is the
canonical one; otherwise the result is an arithmetic NaN (quiet bit set, payload free). In this library every
arithmetic operation that returns a NaN returns exactly `0x7FF8000000000000`, which meets WebAssembly's rule in
every case. The gate for a NaN result is therefore two checks, both exact: the referee's result is a NaN, and the
device's bits are `0x7FF8000000000000`. Nothing is compared loosely; the only freedom used is the one WebAssembly
leaves (the referee's own NaN bits are not compared). The bit operations (`abs`, `neg`, `copysign`, `reinterpret`)
pass NaN bits through exactly and are compared by all 64 bits, NaN included. The units' certification inputs hold
no argument whose kernel result is a NaN (S1X section 10), so G-W-UNIT compares every result by its bits.

### 1.3 The algorithms

- The words are u32. A product of 32-bit operands is formed from 16-bit halves, so every partial product is exact
  in u32.
- `mul` forms the exact 106-bit product.
- `add` aligns the operands with a sticky bit.
- `div` and `sqrt` are restoring bit-serial (one quotient or root bit per step), followed by the remainder test,
  which gives the sticky bit.
- `fma` forms the exact 106-bit product and adds the addend, aligned with a sticky bit.
- All of these round through one routine, `round_pack(sign, exp, sig, sticky)`, as Berkeley SoftFloat's
  `softfloat_roundPackToF64` does, specialised to round-to-nearest-even.
- The order of the steps is free, because the result is exact by contract. G-W-ARITH is what certifies it.

### 1.4 The second mode: native f64

Where a backend has native f64 (wgpu with `SHADER_F64`, on Vulkan), a build may map an operation to the native
instruction. That is mode N, and it is certified per adapter and per driver, by the same G-W-ARITH test sets
against the same bits.

- Vulkan only guarantees single-precision accuracy for double-precision division and square root, and SPIR-V may
  contract a multiply and an add unless they carry `NoContraction`. So in mode N, `div`, `sqrt` and every
  multiply-add pair stay emulated unless G-W-ARITH passes them natively on that adapter, and the build's SPIR-V
  carries `NoContraction` on every f64 multiply and add, and the execution modes `DenormPreserve` and
  `RoundingModeRTE` for 64-bit floats (the analogue of the PTX gate).
- This Mac has no f64. Mode N is specified here and is not run here.

### 1.5 What the minimum viable unit needs

S1X step 1 (section 4) reaches these WebAssembly instructions, counted on the gate build `kernel_step1.wasm`:

- f64: `add` (26), `sub` (19), `mul` (41), `div` (5), `sqrt` (1), `abs` (2), `neg` (6), `nearest` (1), `lt` (7),
  `ge` (1), `const`/`reinterpret_i64` (constants)
- i64: `i64.trunc_f64_s` (1), `i64.and` (1)
- i32: `i32.wrap_i64` (1), `eq`, `eqz`, `lt_s`, `const`
- control: `block`, `if`, `else`, `br_table`, `return`, `unreachable`, `call` with two results

The whole of section 1.2 is built and goes through G-W-ARITH. The unit needs only the operations listed here.

### 1.6 holon-draw's precision

There are two parts, and they need different things.

- **The drawing shaders** (vertex and fragment, in `draw.js` and `draw-webgpu.js`): f32 is enough. What they
  compute are screen positions and colours, which end as 8-bit pixels. The evidence is in the code:
  - The records are f32 by contract (`draw.js`'s THE RECORD).
  - The WebGL path already runs lighting at `mediump`, and `highp` only for the field, screen distances and atlas
    coordinates (`draw.js`'s precision note).
  - `webgpu_parity.py` gates the WebGPU drawing against WebGL by pixel statistics, not bits.
- **The kernel that makes the marks** (`kernel.wasm`'s `init`/`frame`, today on the CPU): this needs emulated
  binary64. Its state is f64, and its marks are pinned bit for bit (`kernel_marks.mjs`'s digests). An f32
  computation would change the state's bits, then the marks, then the digests. So when the marks move to the GPU,
  they are computed in emulated f64 and converted to f32 by WebAssembly's `f32.demote_f64`, which the library
  emulates on bits. They go to the drawing shader as the same 52-byte records. f32 hardware arithmetic never
  touches the kernel's state.

## 2. The translation route

**A second backend of the existing translator, `engine/kernel/wgsl/translate_wgsl.mjs`.** It is a new file. Its
front end is copied from `crates/holon-gpu/s1x/translate.mjs`: the hexadecimal float parser, the module and
function reader, the reachability from roots, and the operand-stack discipline with fresh temporaries.
`s1x/translate.mjs` is not edited, because its outputs are pinned by digest (`leaves_sha256`). The back end
writes WGSL:

- Every instruction is one statement on a fresh temporary. Every f64 operation is one call into `f64e.wgsl`, and
  the translator writes no other arithmetic on f64 words.
- Constants are `vec2<u32>` of the literal's bits.
- Multi-value results return a struct.
- The trap flag is a module-scope `var<private> fl: u32`. It is tested after every call and after every library
  operation that can trap (the truncations), and a set flag returns at once, as the CUDA lanes' guard does, so no
  loop runs on a trapped value.
- **Control flow.** WGSL has no `goto`. WebAssembly's control flow is structured, so the translator maps it onto
  WGSL `loop` statements:
  - Every `block`, `loop` and `if` with frame number `k` (per function, from 1) becomes a WGSL `loop { …; break; }`
    wrapper.
  - A branch `br` to frame `k` assigns the frame's result variables, sets the function's `var br: u32 = k`, and
    `break`s.
  - After each wrapper closes:
    - for a `block` or an `if`: `if (br == k) { br = 0u; }`, then, only when the frame has an enclosing wrapper,
      `if (br != 0u) { break; }` (outward propagation). A frame at the top of a function emits no propagation: a
      `break` outside a loop is a WGSL error, and no branch can leave the function's top level except `return`.
    - for a `loop`: a second, outer wrapper does `if (br == k) { br = 0u; continue; }` (back to the loop's
      head), then `break;`, and after it the same outward propagation rule.
  - A function with results always ends with a `return` statement (of its results, or of zeros where the
    translator knows the end is unreachable), because WGSL rejects a function whose end it can reach without one.
  - A branch to the function frame is a `return`.
  - `br_table` becomes an `if`/`else if` chain, never a `switch`: in WGSL, `break` inside a `switch` leaves the
    switch, not the loop.
- **Refusals.** The translator refuses what WGSL cannot hold: recursion (any cycle in the call graph), and every
  instruction outside section 1.2's table. Memory and the read-only tables are refused too, until an amendment
  binds their map (section 6).

**Why this route and not hand-written WGSL.** The units that matter are already translated, and their
certificates rest on the device running the kernel's own sequence of operations. A WGSL backend inherits that
property and those certification scripts unchanged. Hand-written WGSL would be a second program to certify for
every unit. Hand-written WGSL is kept for what the translator does not reach: the arithmetic library, the record
loop and the dispatch (as `step1.cu` is hand-written today), and later the hand-written CUDA units of section 0.2,
each against its own existing gate.

## 3. The host

**Dawn, in Node for the gates and in the browser for the pages, running one WGSL source.**

- The gates' referee is already Node. `gate_s1x/step1.mjs` runs the kernel in V8 and generates its scripts in
  JavaScript. Dawn's Node binding (npm `webgpu` 0.6.2, in `engine/kernel/wgsl/node_modules`, not committed) puts
  the device in the same process as the referee, so the kernel's bits and the device's bits are compared in
  memory.
- Chrome's WebGPU is Dawn, and its WGSL compiler is Tint, as in the Node binding. The two are not the same
  revision (npm `webgpu` 0.6.2 against Chrome 159's), so G-W-DET runs the identical shader text in headless Chrome
  as its own check, and each record names both versions. The lockfile (`package-lock.json`), not `package.json`'s
  range, pins the binding.
- The shader is one text file: the library, the translated leaves and the unit's entry point, concatenated by the
  build into `build/<unit>.wgsl`. Its sha256 is in every record. The same bytes are what a page loads.

**wgpu in Rust is the second host, owed.** It runs a different WGSL compiler (Naga, Firefox's), and it is the route
to mode N on Vulkan. Building it costs disk this machine does not have to spare (8 GB free against a 5 GB floor,
shared with other agents' builds). It is staked here and built on the first machine with room. Safari's compiler
(WebKit's) needs `safaridriver --enable`, a machine setting; that is the research lead's to grant.

## 4. The minimum viable unit: S1X step 1

The five functions of `SPEC_S1X.md` section 10 step 1: `l1_sin`, `l1_cos` (through `$l1_sincos`, two results),
S0's `$atan`, and the one-instruction leaves `g_sqrt` and `g_div`, from the gate build that `gate_s1x/step1.mjs`
makes (`src/*.wat` plus `gate_s1x/step1_exports.wat`, exports and nothing else).

**Why this one.**

- It is the smallest certified unit. It is leaves only, with no memory map, so the first certificate is the
  arithmetic and the translator, and nothing else.
- It exercises nearly all of section 1.5 at once: add, sub and mul in Horner chains (where a fused multiply-add
  shows), div, sqrt, `nearest` (where ties to even and ties away from zero part), an i64 truncation, the bit
  casts, branches, `br_table`, a two-result call, and a trap.
- Its certification inputs already exist and are generated, not stored: `step1.mjs`'s seeded generator, 2^22
  arguments per function, with pins, half-integer and near-half arguments, subnormals, edges and traps.
- The CUDA lane passed it (`S1X_RESULTS.md` step 1, GREEN), so the WGSL lane faces the same kernel, the same
  scripts and the same plants.
- Lane C's band evaluation and the HAND-5/HAND-8 electron slice need the memory map (section 6), which is a second
  contract. They come after this unit.

**Its device code.** `translate_wgsl.mjs` on the gate build, with roots
`export:l1_sin,export:l1_cos,export:g_atan,export:g_sqrt,export:g_div`, writes the leaves. The hand-written entry
`engine/kernel/wgsl/step1_main.wgsl` (the analogue of `step1.cu`) does the following:

- It reads `fn`, `n` and a record offset from a uniform.
- Invocation `i` handles records `i, i + T, i + 2T, …` (with `T` invocations in the dispatch), so it gathers only.
- For each record `r` it clears `fl`, calls the export, and writes `out[r]` (the f64's two words) and `flag[r]`,
  indexed by the record, never by the invocation.
- The workgroup size is a pipeline-overridable constant.

A record whose flag is set is a trap. It matches the kernel only where the kernel traps.

## 5. The gates

All three gates run on this Mac's GPU through Dawn in Node. Every bar is EXACT, and the one exception (NaN by
class) is derived in section 1.2. A red gate stops the work and is reported. A bar is never moved.

**The source gate (the analogue of the PTX gate, rule 1)** runs on every build, on the shader's lexical tokens
with comments removed. The emitted shader must contain:

- no `f32`, `f16` or `f64` token (whole tokens: `f64e_add` is one identifier and does not match), no float
  literal, and no float builtin;
- no `f64e_fma` call outside `f64e.wgsl` itself;
- in the translated leaves, exactly as many `f64e_` arithmetic calls of each kind as the translator counted f64
  instructions of that kind (the translator prints its counts; the gate counts the text).

Its plant is XP22-W, below: the build must turn red.

### G-W-ARITH: each operation against the CPU

- **Referee.**
  - For every operation WebAssembly has, the referee is WebAssembly itself in V8: a committed module of
    one-instruction exports (`wgsl/arith_ref.wat`, built by `build.sh`'s `wasm-tools`), the same engine that runs
    the kernel. Each export takes and returns i64 and reinterprets inside WebAssembly, so no value crosses a
    JavaScript Number and no NaN's bits can be changed on the way.
  - For `fma`, WebAssembly has no instruction. There are two referees, and both must agree with the device:
    exact rational arithmetic in BigInt (`a*b + c` exactly, rounded once to binary64), written in the gate; and
    the M4 CPU's fused multiply-add through Rust's `f64::mul_add` (`wgsl/fma_ref/`, a dependency-free binary that
    reads and writes the bits). A case where the two referees disagree stops the gate.
- **Test sets.** Every set is derived, and generated from a fixed seed. Per operation:
  - (a) **Edges.** Every pair (or single, or triple for `fma` over a reduced list) from the edge list: ±0;
    ±2^-1074; the largest subnormal; ±2^-1022 and its neighbours; ±1 and its neighbours; ±(1 - 2^-53); ±2^52,
    ±(2^52 - 0.5), ±(2^52 - 1.5), ±(2^53 - 1), ±(2^53 + 2), ±0.5, ±1.5, ±2.5 (rounding to integer); for the
    conversions ±2^31, ±(2^31 + 1), -2^31 - 2^-21, 2^32, ±2^63, -2^63 - 2048, 2^64, each with its float
    neighbours, and -1; the largest finite value; ±inf; NaN (canonical, negative, a payload, and signalling).
  - (a') **Integer edges** for the i32 and i64 operations and the conversions from integers: 0, ±1, the minimum and
    maximum of each width, 2^31 ± 1, 2^32 ± 1, 2^53 ± 1, 2^63 - 1; shift counts 0, 1, 31, 32, 33, 63, 64, 65; all
    pairs, plus 2^20 random pairs of bit patterns.
  - (b) **Ties and near-ties.** Operands with short mantissas (1 to 27 significant bits, random) at random
    exponents. Their exact results put bits at the rounding position, so ties, half-ulp neighbours and exact
    results occur by construction.
  - (c) **Cancellation.** `add` and `sub` (and `fma` with `c ≈ -a*b`) with operands within 2^0 to 2^60 ulp of
    each other's negation.
  - (d) **Overflow and underflow.** Operands whose exact result lies within ±64 binary orders of `2^1024`, of
    `2^-1022` and of `2^-1074`, including the ties at the subnormal boundary. For `div` this is the set where exact
    ties exist (a quotient of two doubles is a tie only when it is subnormal).
  - (e) **2^20 uniform random 64-bit patterns per operand**, so at least 1,048,576 per operation (1e6 or more,
    as the brief asks).
  - (f) **2^20 random finite values** whose exponents are drawn near each other (for `add`, `sub`, `fma`) or
    across the range (for `mul`, `div`, `sqrt`, and the conversions on their own input type).
- **Bar.** EXACT: the device's 64 bits, or the 32 bits for i32 results, equal the referee's for every case; the
  trap flag equals the referee's trap; a NaN from arithmetic is compared by class.
- **Plants.** Each is a constant switched on in a copy of `f64e.wgsl`. Each must turn G-W-ARITH red on the
  operations named:
  - PA-TIE: `round_pack` rounds ties away from zero (add, sub, mul, div by set (d), fma, convert_i64; not sqrt,
    whose exact result is never a tie);
  - PA-FTZ: subnormal results flushed to zero (add, mul, div, fma);
  - PA-STICKY: `add` drops the sticky bit on alignment (add, sub);
  - PA-DIV: `div`'s last quotient bit is not corrected by the remainder test (div);
  - PA-SQRT: the same for `sqrt` (sqrt);
  - PA-ZERO: `x + (-x)` gives `-0` (add, sub);
  - PA-NEAR: `nearest` rounds half away from zero (nearest);
  - PA-FMA: `fma` rounds the product before adding (fma);
  - PA-TRUNC: `trunc_f64_s` to i32 accepts `-2^31 - 1` (trunc_f64_s);
  - PA-I64: `i64.mul` drops the high partial product (i64.mul);
  - PA-SHIFT: the 64-bit shifts write `lo << (32 - s)` without the `s == 0` branch (i64.shl, shr_u, shr_s, and
    through the library's own alignment, add);
  - PA-CMP: `lt` orders `-0` before `+0` (lt; and, in G-W-UNIT, `$atan(-0)`).

### G-W-UNIT: the minimum viable unit against the WebAssembly kernel

- **Inputs.** `gate_s1x/step1.mjs`'s five scripts. That file cannot be imported (loading it runs the CUDA build),
  so its `gen`, `logUniform`, `EDGES` and `script()` are copied verbatim into the WGSL gate, and each function's
  input file must have the sha256 the CUDA run recorded in `s1x_runs/step1_record.json` (`l1_sin` and `l1_cos`
  `ca3d79aa…`, `g_atan` `fe81df6b…`, `g_sqrt` `1363179e…`, `g_div` `72d63a53…`) before any comparison. That is
  2^22 arguments per function, 20,971,520 in all. The kernel's bits come from the gate build instantiated in V8 in
  the same process.
- **The kernel.** The CUDA certificate was on gate build `1ffaf3fd…` (from `kernel.wasm` `fcb2b1be…`). Here the
  gate build is made from this base (`kernel.wasm` `9c0fd57e…`). The record names its digest, and shows that the
  printed text of the six reached functions equals that of the gate build made from `fcb2b1be…`'s sources
  (`git show`), so both certificates are on the same functions.
- **Bar.** EXACT. For every argument, the device's 64 bits equal the kernel's, and the flag is set exactly where
  the kernel traps. The check runs at three dispatch shapes: workgroup 64 with 1,024 workgroups (grid-stride);
  workgroup 256 with 127 workgroups (grid-stride); and workgroup 256 with one invocation per record.
- **Plants.** Both must turn G-W-UNIT red:
  - **XP22-W:** the translator writes `f64e_fma(a, b, c)` wherever an `f64.mul` feeds an `f64.add` directly. The
    source gate must go red, and so must the bits.
  - **XP26-W:** `f64.nearest` is translated as round-half-away. The bits must go red; the source gate stays green,
    as XP26's PTX gate did not (here a library call is legal).

### G-W-DET: the same bits again, across shapes and adapters

- **Bar.** EXACT, as a sha256 of the whole output (values and flags) for each function.
- **Checks.**
  - (a) Each dispatch shape of G-W-UNIT, run twice.
  - (b) The records split over 1, 2 and 5 dispatches.
  - (c) Every adapter available here, with the identical shader text:
    - Dawn in Node on Metal;
    - headless Chrome's WebGPU on Metal. The page fetches the shader and the inputs from a local server, runs the
      five functions at the third shape, and returns the sha256 digests.
- **Plants.** One for each kind of check:
  - PD1 (convicted by the checks across shapes and splits): the record loop flips the lowest bit of the output
    when `local_invocation_id.x == 0`. Repeats of one shape stay equal.
  - PD2 (convicted by (a), the repeat): each invocation writes its records to the slot an `atomicAdd` on a
    counter hands it, not to the record's own index, so the output's order follows the device's scheduling.
  - PD3 (convicted by (c), across adapters): the shader the Chrome page loads has one constant changed by one
    bit (`L1_S1`'s lowest bit).

**Measured beside the gates, deciding nothing:**

- points a second on the GPU with emulated f64, per function, at the third shape, timed over the dispatch and the
  readback, and reported without them too;
- the WebAssembly kernel in V8 on 1 thread and on 8 worker threads, over the same arguments.

**Running.**

- One GPU job at a time, under `nice -n 19`.
- This machine has no `nvidia-smi`, so the record carries the adapter's info strings, the macOS version and
  Dawn's package version instead.
- Each record carries: the shader's sha256, the gate build's sha256, `kernel.wasm`'s sha256, wasm-tools' version,
  the Node and Chrome versions, and the counts.
- The records are `engine/kernel/wgsl/runs/*.txt` and `.json`. The summary is `engine/kernel/WGSL_RESULTS.md`.

## 6. After the minimum

These are tasks, in order. Each is bound by an amendment committed alone before its first build step.

1. **Mode N** (native f64) on wgpu and Vulkan, and wgpu in Rust as the second host (section 3), certified by
   G-W-ARITH and G-W-UNIT on that machine.
2. **S1X lane M** (`sxm`), leaves only: XG6's scripts on WGSL.
3. **The memory map.** A thread's slot of the kernel's memory becomes a range of one storage buffer, indexed by
   invocation. The read-only tables (EXP4, SC_POW3, SD_KTAB) become read-only storage, copied by bits from the
   built kernel. The guard (the address outside the slot traps) is kept. Then lanes R, C, D, W and TS, each with
   its existing gate and plants.
4. **The instance units:** the L2 lane, the HAND-1 point, the HAND-5 point and rules, and the HAND-5 electron.
   Each instance gets a window of a storage buffer for its local memory (60 KB on L2), with the image and the GL
   table as read-only storage. Their gates (L2G6, the HAND-1 and HAND-5 pin gates, H5E-G1) are replayed through
   Dawn.
5. **The hand-written f64 units with bit gates**, ported by hand on `f64e.wgsl` against their existing CPU twins:
   `lanes_sigma`, `vec`, `mps_blocks`, `wc`, `array_walk*`. WGSL has no `atomicCAS` on 64 bits; the SM claim
   becomes an `atomicCompareExchangeWeak` on u32.
6. **The integer units** (`fold`, `stabfid*`, `rm2_n9_*`): u64 as u32 pairs, popcount as `countOneBits` on each
   word. Their own gates.
7. **holon-draw**: `engine/crates/holon-draw/WGSL_MIGRATION.md` states what moves (the kernel's `frame`, writing
   the marks into a storage buffer that `draw-webgpu.js` draws from directly), what stays (the drawing shaders, in
   f32), the fallback (WebGL with `kernel.wasm` on the CPU wherever `navigator.gpu` gives no adapter), and the
   gates. Those gates are: the marks' FNV-1a digests equal `kernel_marks.mjs`'s pins, and the drawn frames equal
   today's under `webgpu_parity.py`'s bars.

Units with tolerance certificates or no device gate (section 0.2) move only with a stake of their own.

## 7. Files

| path | what |
|---|---|
| `engine/kernel/SPEC_WGSL.md` | this contract |
| `engine/kernel/wgsl/f64e.wgsl` | the emulated binary64 and i64 library (hand-written) |
| `engine/kernel/wgsl/translate_wgsl.mjs` | the translator's WGSL backend |
| `engine/kernel/wgsl/step1_main.wgsl` | the unit's record loop and entry point (hand-written) |
| `engine/kernel/wgsl/host.mjs` | Dawn in Node: device, build, dispatch, readback |
| `engine/kernel/wgsl/arith_ref.wat`, `gate_arith.mjs`, `fma_ref/` | G-W-ARITH, its plants, the fma referee in Rust |
| `engine/kernel/wgsl/gate_unit_step1.mjs` | the source gate, G-W-UNIT, its plants and the throughput |
| `engine/kernel/wgsl/gate_det.mjs`, `wgsl/browser/` | G-W-DET, the Chrome page and PD1 |
| `engine/kernel/wgsl/package.json`, `package-lock.json` | Dawn's pinned version (`node_modules/` ignored) |
| `engine/kernel/WGSL_RESULTS.md`, `engine/kernel/wgsl/runs/` | the records |

## 8. What would make this red, and what follows

- If G-W-ARITH is red, the report names the first differing operands and the operation. No unit runs.
- If G-W-UNIT is red while G-W-ARITH is green, the fault is in the translator or the record loop. The report names
  the first differing argument, its instruction class (as S1X section 10 asks), and the source gate's state.
- If G-W-DET is red, the shader is not deterministic on this device or compiler. The adapter and the function are
  reported, and no consumer gets the shader.

In each case the research lead is told, and nothing is adjusted.

## 9. What is the research lead's

- Publishing any WGSL file to the pages or to the CEWP dist, and any change to `pages.yml` or to holon-draw's
  `build-web.sh`.
- Enabling `safaridriver` on this machine.
- A push.
- Any change to a frozen stake: `SPEC_S1X` is read here, never edited.
