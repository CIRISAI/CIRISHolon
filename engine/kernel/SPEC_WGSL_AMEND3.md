# SPEC_WGSL amendment 3: the marks' operations, and S0 on the GPU (G-D-MARKS)

Committed alone, before any code of the operations below and before any run that needs them. `SPEC_WGSL.md` and
amendments 1 and 2 are otherwise unchanged. No bar moves: every bar is EXACT. This binds tasks 2 and 3 of
`engine/crates/holon-draw/WGSL_MIGRATION.md` section 6.

## What was already seen

- G-W-MEM (amendment 2) is GREEN at `4a8e76bc`: two windows, the scripts straight and acuity, 6,120 calls and 2,040
  windows of 262,144 bytes equal to the kernel's, no device trap; XM-OFF and XM-GUARD caught. Its `refine` call (100
  steps in one invocation) ran inside one dispatch without a device loss.
- S0's `init` and `$alpha` use `f64.min`; `init` uses `f64.max`; `$write_instance` uses `f32.demote_f64` five times,
  each feeding an `f32.store`; `$alpha` is `i32.trunc_f64_u(min(d, 1.0) · 255.0)` with `d ≥ 0`.
- `i32.trunc_f64_u` is already in the library and in G-W-ARITH (operation 24, GREEN on the certified run).
- Nothing of this amendment's code has been written or run. G-W-ARITH has not been run on this base.

## 1. Three operations join the library (section 1.2)

| WebAssembly | library | rule |
|---|---|---|
| `f64.min`, `f64.max` | `f64e_min`, `f64e_max` | as WebAssembly: a NaN operand gives a NaN; `min(-0, +0) = -0` and `max(-0, +0) = +0` in either order; otherwise the smaller or larger value, exactly |
| `f32.demote_f64` | `f64e_demote` → `u32` (the f32's bits) | binary64 to binary32, rounded to nearest, ties to even; subnormal results kept; a result beyond the largest f32 is ±inf; ±0, ±inf keep their sign |

- **NaN**, as section 1.2: `f64e_min` and `f64e_max` return `0x7FF8000000000000` for every NaN result, and
  `f64e_demote` returns `0x7FC00000`, the canonical binary32 NaN. WebAssembly leaves the payload free in each case;
  the gate checks a NaN result by class (the referee's is a NaN, the device's bits are the canonical ones).
- **An f32 is its 32 bits.** In a translated shader an f32 value is a `u32`. The only f32 instructions translated
  are `f32.demote_f64` and `f32.store` (amendment 2's map); every other f32 instruction stays refused. No `f32`
  token appears in a shader: the source gate's rule is unchanged.
- **`i32.trunc_f64_u`** is the library's certified operation. The marks call it on `min(d, 1.0) · 255.0` in
  `[0, 255]`, which G-W-ARITH's sets (a), (b) and (f) already cover; it is rerun with the library.

### G-W-ARITH with the new operations

- Three operations are appended to the table, after the 70 (their ids 70, 71, 72; the earlier ids do not move):
  `f64.min` and `f64.max` with the sets of `f64.copysign` (edges, short mantissas, 2^20 random bit patterns, 2^20
  random finite values); `f32.demote_f64` with (a) the edge list plus the binary32 edges (the largest f32 and the
  halfway point above it, `2^-126` and its neighbours, `2^-149`, `2^-150` and its neighbours, `1 ± 2^-24`), (b) short
  mantissas of 1 to 30 bits at biased exponents `1023 - 160` to `1023 + 130` (ties at binary32's rounding position
  occur by construction), (d) operands within 64 binary orders of `2^128`, `2^-126` and `2^-149`, (e) 2^20 random bit
  patterns, (f) 2^20 random finite values at those exponents.
- **Referee:** WebAssembly in V8, the same `arith_ref.wat` module, regenerated from the gate's table:
  `f32.demote_f64` as `i64.extend_i32_u(i32.reinterpret_f32(f32.demote_f64(x)))`, compared on 32 bits.
- **The certified run is the whole gate again** (all 73 operations, plants on), because `f64e.wgsl`'s digest
  changes. The fma referee binary is built in scratch space; `gate_arith.mjs` takes its path and its i/o folder
  from `WGSL_FMA_REF` and `WGSL_FMA_IO`.
- **Plants**, each a constant in a copy of `f64e.wgsl`, each convicted on the operations named:
  - **PA-DEMOTE:** `f64e_demote` rounds ties away from zero (`f32.demote_f64`). This is the plant task 2 names.
  - **PA-MINZ:** `f64e_min` and `f64e_max` ignore the sign of a zero (`f64.min`, `f64.max`).
  - The twelve plants of section 5 and amendment 1 are run again on their operations.

## 2. S0 on the GPU

- **The shader.** `translate_wgsl.mjs --mem 262144` on `kernel.wasm` itself (no gate build), roots
  `export:init,export:frame,export:digest,export:set_view`, then `f64e.wgsl` and the hand-written entry
  `wgsl/s0_main.wgsl`. The entry is G-W-MEM's: invocation `k` owns window `k`, sets `mb`, clears `fl`, makes one
  call (`init(a)`, `frame(n)`, `digest()` or `set_view(cpp, w)`) and writes the result and the flag. The source gate
  applies with the new library names.
- **The scripts** are `SPEC.md` section 10's straight and zoom, exactly as `docs/holon-draw/checks/kernel_marks.mjs`
  runs them, for `a = 1.0` and `a = 0.9`: 1,004 frames per coin. The two coins are two windows of one dispatch.

### G-D-MARKS

- **Referee.** `kernel.wasm` in V8 in the same process, one instance per coin, taking the same calls.
  `kernel_marks.mjs` itself is run on `kernel.wasm` first and must exit 0 (its pins hold on this kernel).
- **Bar, in Node (Dawn), EXACT, after every `frame`:**
  - (a) `frame`'s result (the mark count) equals the kernel's; the device's `digest()` equals the kernel's; at the
    four script ends it equals `kernel_marks.mjs`'s pinned digest (`0xfce021f9525ae63c`, `0xc1d59104aac9539e`,
    `0x979ecea16f0ccd9d`, `0x291325dea087d0af`);
  - (b) FNV-1a 64 over the device's mark bytes (`0x12000`, `mark_count · 52` bytes, read back) continued over its
    ledger (`0x10000`, `ledger_count · 32` bytes) equals the device's `digest()`;
  - (c) all 262,144 bytes of each window equal the kernel's memory `[0, 0x40000)`, so every mark byte and every
    state bit is compared, not only the digest;
  - no device trap flag is set.
- **Bar, in headless Chrome, EXACT.** A page (`wgsl/browser/s0.html`) is given the identical shader text, whose
  sha256 it reports, and runs the same scripts on two windows. After every `frame` it reads back the result, the
  mark bytes and the ledger, and returns `frame`'s result, the `digest()` bits and the FNV-1a of (b). Every value
  equals the kernel's, frame by frame.
- **Plants.** Each must turn G-D-MARKS red:
  - **PA-TIE in Node:** the shader built on the PA-TIE copy of `f64e.wgsl`. Some digest must differ from the
    kernel's.
  - **KM-PLANT (`kernel_marks.mjs --plant` on the GPU path):** after frame 300 of straight at `a = 0.9`, the host
    flips the kind byte of record 0 in the device's window (`0x12000 + 48`, xor `0x80`) before the reads. The
    pinned digest of (a) must fail.
  - **PC-TIE in Chrome:** the page is given the PA-TIE shader. Its values must differ from the kernel's.
- **Records.** `wgsl/runs/marks/` (`marks_record.json`, `.txt`, the shader `s0.wgsl`), naming the sha256 of the
  shader, `kernel.wasm` and `f64e.wgsl`, wasm-tools', Dawn's, Node's and Chrome's versions, and the counts.

### Speed, measured beside the gate, deciding nothing

- **GPU:** wall time per `frame(1)` of straight at `a = 0.9` over its 300 frames, one window, from submit to the
  queue's completion; and the same with the readback of the mark count and the mark bytes. Also the throughput
  with many windows in one dispatch (frames a second over all windows).
- **WebAssembly:** `kernel.wasm` in V8 on one thread, the same 300 frames, with and without copying the mark bytes
  out.
- The repository's rule is that a tier ships when it matches the referee bit for bit and beats it on a staked
  benchmark. This measurement is not that stake; it says which is faster for S0 and by how much.
