# SPEC_WGSL amendment 2: the memory map, and its gate G-W-MEM

Committed alone, before any code of the map is written and before any run that needs it. `SPEC_WGSL.md` and
amendment 1 are otherwise unchanged. No bar moves: every bar is EXACT. This is `SPEC_WGSL.md` section 6, task 3
(the memory map), taken in the order `engine/crates/holon-draw/WGSL_MIGRATION.md` section 6 gives it (task 1 there):
the first tier to get the map is S0, whose `init`, `frame` and `digest` are what holon-draw's pages call.

## What was already seen

Nothing of the map has been built or run. What was read, on base `origin/main` `f942fa46`:

- `kernel.wasm` is `ce5ead1d…`. `build.sh` with wasm-tools 1.263.0 rebuilds it byte for byte on this Mac.
- The certified translation of S1X step 1 still holds here: `translate_wgsl.mjs` on this base's step-1 gate build
  (`96969d7b…`) writes leaves of sha256 `688897ea…`, the `leaves_sha256` of `wgsl/runs/unit/unit_record.json`.
- The kernel's memory is 1,786 pages, fixed. Its lowest data segment starts at `0x1E00000`, so the bytes
  `[0, 0x40000)` (S0's 4 pages, `SPEC.md` section 3) are zero at instantiation.
- S0's functions (`10_walk.wat`, `20_acuity.wat`, `30_coarse.wat`, `40_marks.wat`) read no mutable global. Their
  memory instructions are `i32.load`, `i64.load`, `f64.load`, `i64.load8_u`, `i32.store`, `i64.store`,
  `f64.store`, `i32.store8` and `f32.store`, all with a constant `offset=`. Beyond what section 1.2 holds, they also
  use `f64.min` (in `init` and in `$alpha`), `f64.max` (in `init`) and `f32.demote_f64` (in `$write_instance`).
  Those three are the library's, not the map's; they are bound by amendment 3, before their code.

## 1. The map

- **One storage buffer.** `mem: array<u32>` holds `n` instance windows of `W` bytes each. For S0, `W = 0x40000`
  (the 4 pages `SPEC.md` section 3 names: addresses `0` to `0x3FFFF` of the kernel's memory). Instance `k`'s window
  is the words `[k·W/4, (k+1)·W/4)`. The entry point sets the module-scope `var<private> mb: u32` to `k·W/4`
  before it calls a translated function. One invocation owns one window for the whole dispatch, so no two
  invocations touch the same word.
- **Initial contents.** A window starts as the bytes `[0, W)` of a fresh instance of the same `.wasm` (copied by
  bits from the referee in the gate; zero for `kernel.wasm` `ce5ead1d…`).
- **The address.** A load or store with immediate offset `o` at the i32 address `a` has effective address
  `e = a + o`, in u32 arithmetic.
- **The guard, as the CUDA lanes' maps** (`s1x/translate.mjs` `--slot`): the access goes ahead only when `e < W`
  and `e` is a multiple of the width `w` (`w` = 4 or 8; a one-byte access has no alignment condition). One
  condition is added, because WebAssembly's effective address has 33 bits: `e >= a` (no carry out of 32 bits).
  Otherwise the invocation's trap flag `fl` is set and the function returns at once (zeros for its results), as
  after a trapping truncation. So an access outside S0's 4 pages, or a misaligned one, is a trap on the device
  where WebAssembly does not trap: a difference the gate reads as RED, never a silent wrong value.
- **The forms**, little-endian as WebAssembly:
  - `i32.load`, `i32.store`, `f32.store` (amendment 3): the word `mem[mb + e/4]`;
  - `i64.load`, `f64.load`, `i64.store`, `f64.store`: the words `mem[mb + e/4]` (low) and `mem[mb + e/4 + 1]`
    (high), the bits of `vec2<u32>(lo, hi)` (section 1.1);
  - `i64.load8_u`: byte `e % 4` of the word `mem[mb + e/4]`, zero-extended;
  - `i32.store8`: the same byte replaced by the value's low 8 bits, the word's other three bytes kept (read, modify,
    write in the one owning invocation).
  - An `align=` hint is accepted when it is at most the natural alignment. Every other memory instruction
    (`load16`, the sign-extending loads, `memory.size`, `memory.grow`, the bulk instructions) stays refused, and so
    does every mutable global.
- **The translator.** `translate_wgsl.mjs` gains `--mem <W>`. With it, the forms above are translated against the
  map, and the output declares `@group(0) @binding(0) var<storage, read_write> mem: array<u32>;` and
  `var<private> mb: u32;`. Without it, every load and store is refused as before, and the output is byte for byte
  what it was: the step-1 leaves must keep sha256 `688897ea…`.

## 2. G-W-MEM: S0's memory functions against the WebAssembly kernel

`init` and `$marks` need `f64.min`, `f64.max` and `f32.demote_f64`, which come with amendment 3. G-W-MEM gates the
map on everything of `frame` and `digest` that needs no new operation. Its gate build is `src/*.wat` plus
`wgsl/s0mem_exports.wat`, which adds exports and nothing else: `$step_fine`, `$coarsen`, `$refine`, `$allocate`,
`$norm_fine`, `$m2_fine` and `$reach_fine`, as `g_step_fine` and so on. The translator's roots are those seven
exports and the kernel's own `digest`, `set_view`, `set_budget`, `t`, `norm`, `second_moment` and `reach`.

- **Instances.** Two windows, one per coin (`a = 1.0` and `a = 0.9`), in each dispatch. The kernel's `init(a)` runs
  in V8 and its window is copied to the device; from then on both sides take the same calls.
- **Scripts.**
  - straight: 300 × `step_fine`.
  - acuity: 100 × `step_fine`; `set_view(2, 300)`; `allocate`; `coarsen`; the host adds 50 to `t` (the i64 at
    offset 8) in both memories, as `frame`'s coarse branch does; `set_view(8, 75)`; `t += 50` the same way;
    `set_view(1, 601)`; `allocate`; `refine` (100 steps in one call); `set_budget(5, 600)`; `allocate`;
    `set_budget(1024, 601)`; 100 × `step_fine`.
  - After every call: `digest`, `t`, `norm`, `second_moment` and `reach` on both sides.
- **Bar.** EXACT. Every call's result bits equal the kernel's; no device trap flag is set (the kernel traps on none
  of these calls); and after every call all `W` bytes of each window equal the kernel's memory `[0, W)`.
- **The translation's own check.** The step-1 leaves, translated without `--mem` by the same file, have sha256
  `688897ea…`.
- **Plants.** Each must turn G-W-MEM red:
  - **XM-OFF:** the translator adds 8 to the offset of the first `f64.store` in `$step_fine` (the planted store
    offset of `WGSL_MIGRATION.md` section 6). The windows must differ.
  - **XM-GUARD:** the window bound in the guard is `0x10000` in place of `W`. The first access to the ledger
    (`0x10000`) must set the trap flag where the kernel has none.
- **Records.** `wgsl/runs/mem/` (`mem_record.json`, `.txt`), with the sha256 of the shader, the gate build and
  `kernel.wasm`, wasm-tools' version, the adapter, Dawn's and Node's versions, and the counts.
