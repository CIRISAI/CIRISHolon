# SPEC_WGSL amendment 4: the map's alignment condition for 8-byte accesses is 4 bytes

Committed alone, after the first run of G-D-MARKS and before its rerun. `SPEC_WGSL.md` and amendments 1 to 3 are
otherwise unchanged. No bar moves: every bar is still EXACT.

## What was already seen

`gate_marks.mjs` was run once (G-D-MARKS, amendment 3) on this Mac, shader `95fb992f…`, `f64e.wgsl` `6c010ec2…`:

- `kernel_marks.mjs` holds on `kernel.wasm` (159,902 lines, the four end digests).
- The source gate is GREEN.
- In Node and in Chrome the device sets its trap flag on the first `frame` of every script (1,004 of 1,004 frames
  differ in Chrome; in Node every frame differs from the first on), so G-D-MARKS is RED. The plants PA-TIE, KM-PLANT
  and PC-TIE turned it red too, which convicts nothing, because the main run was already red.
- The cause is the guard of amendment 2, not the arithmetic. `$write_instance` clears a 52-byte record at
  `MARKS + 52·k` with six `i64.store`s. For odd `k` that address is a multiple of 4 and not of 8. WebAssembly does
  not trap on a misaligned access (an `align=` immediate is a hint), so the kernel writes the record; amendment 2's
  guard required `e % 8 == 0` for an 8-byte access and trapped.
- A speed measurement printed by that run timed trapping frames and is discarded.

## The change

- The guard's alignment condition is `e % 4 == 0` for every access of 4 or 8 bytes. A one-byte access has none, as
  before. `e >= a` and `e < W` are unchanged.
- This is exact, not a widening: an 8-byte value at a multiple of 4 is the two whole words `mem[mb + e/4]` (low) and
  `mem[mb + e/4 + 1]` (high), which are its bytes in WebAssembly's little-endian memory, the same as at a multiple
  of 8. The guard still traps on an address that is not a multiple of 4, which the map does not represent and S0
  does not use.
- `e < W` with `e % 4 == 0` and `W % 8 == 0` leaves the last word of an 8-byte access at `e/4 + 1 < W/4 + 1`. So
  the bound becomes `e <= W - w` for every width `w` (for 4 and 1 byte it is the same as `e < W`).
- G-W-MEM is rerun under this guard on the same scripts and plants. G-D-MARKS is then rerun as amendment 3
  states it.
