# FAST_NOTES: making scene 1 faster on the kernel without changing a bit

Tree `engine/kernel` (branch `kernel/d1`). Starting sources are in `build/src_before_fast/` (and the starting `kernel.wasm` built from
them is `build/before.wasm`). Files changed: `src/c8_scene_d1.wat`, `src/b9_acuity.wat` and the rebuilt `kernel.wasm`. Added:
`kbench/micro.mjs` (the instrument), `kbench/equiv_walk.mjs` and `kbench/equiv_acuity.mjs` (byte-for-byte equivalence of two kernels).
No spec, pins, gate or plant file was touched; `build.sh` is unchanged (core instructions only: no SIMD, no bulk memory, 0 imports).
Everything below was measured in Node (V8), not in Chrome, on a shared machine (load 8 to 20), so numbers carry noise: the "interleaved"
figures time the older and the newer kernel in the same process, alternating, and are the ones to trust.

## Equivalence: what was run, and what it covers

- `node gated1.mjs`: `D1 gates: 11 green, 0 red, 3 owed (DD9, DB1, DB2)`, as before and after every kept change. It does not call
  `acuity_apply` (the A1 gate is not in this tree), so acuity has its own check:
- `node kbench/equiv_acuity.mjs build/before.wasm kernel.wasm $PWD`: 764 cases, whole 58 MB memory compared byte for byte after every
  `acuity_apply` (except the 2 KiB of new scratch below): D1 frames with the Rust scene's camera block (cull 0 and 1, eps 0.01 to 40),
  60 perturbed cameras, 500 synthetic scenes through `acuity_test_build` (all ten kinds, tags, NaN and inf fields, rows over 2048
  records, cameras with the eye inside the scene so behind-kept, over-eps and non-finite marks all occur). Coverage of the certificate
  counters over the run: 485,092 emitted, 62,369 culled off, 10,956 culled behind, 121,076 outside-kept, 10,175 behind-kept, 16,061
  over-eps, 6,488 non-finite, levels 0..3 = 345,983 / 65,997 / 31,292 / 41,820. Planted faults (a plane's normal, the guard, the
  non-finite test, the class of a cull) are caught; two knife-edge plants (the `2^-48` guard term, `>` against `>=` on the depth clamp)
  are not, since no case lands on the edge.
- `node kbench/equiv_walk.mjs build/before.wasm kernel.wasm`: whole memory byte for byte after every third frame over: 70 frames at rate
  12 (four restarts), 200 frames at the page's rate, a build with no frame, a fully poked lattice (the gate's `poke` script), a sparse poke, `plain`
  (cycle 0), 12 random sparse pokes (-0.0, denormals, every parity, both cycles), 150 frames through ten restarts, ten pokes made in the
  middle of a run after fetching `d1_cells_ptr`, and `d1_step` called directly (22 steps from init with no read, and in the middle of frames).
  This includes the DEAD walk buffer, the draw buffer, both section blocks. Only header scratch `+0x700..+0x77F` is excepted.
  The harness found one bug of mine (`$d1_grow` read the valid flag from the wrong word on its second and third pass) that gated1 did not.

## Profile before (Node, same machine)

| piece | before |
|---|---|
| frame that takes an engine step (`d1_frame` returning 1), mean over whole 15-step cycles | 7.6 to 9.3 ms (Rust in the same run 7.8 to 13.7) |
| of which `d1_step` (5 passes over 262,144 sites x 32 bytes, 16 MiB per pass) | 4.5 to 4.9 ms: axis 0 and 1 passes 1.0 ms each, axis 2 (a copy) 0.72 ms |
| of which `d1_read`: density pass 0.8, cloud scan 1.0, radix select 0.1 to 0.4, braid/shell 0.03 | 1.5 to 2.3 ms |
| restart every 15th take: 16 MiB zeroing 0.65 ms, plus a read | |
| `d1_draw_build` on a non-step frame | 0.010 to 0.015 ms |
| `acuity_apply` on 560 marks (287 spheres, 216 rods, 53 lines, 2 boxes) | 0.155 to 0.28 ms |

Why acuity was slow: `$acu_mark` ran TWICE per mark (passes 1 and 3), and each run made about 100 calls to one-line helpers
(`$acu_m` 28 times for the matrix, `$acu_ld`, `$acu_cf`, the six-plane loop through `$acu_sk` and `$acu_ax`, `$acu_T` ...); V8 does
not inline wasm calls. Why the step was slow: per-site index arithmetic (shift, mask, three adds, two masks) around only 12 loads/stores
and about 16 flops, over 262,144 sites every step, though the walk's support is a small cube for 14 of its 15 steps.

## Changes kept, each with its gain and why it cannot change a bit

Gains are the interleaved Node figures; "x" is older over newer.

1. Walk pass in rows (`$d1_rows`, `$d1_sub`). The spec's per-site `c, base, mi, pi` become row and plane base addresses; the inner loop
   steps pointers. Same two source sites per output site, same operations in the same order, scalar f64 (no reassociation, no fused
   operation, no SIMD). `d1_step` 4.8 ms to 3.2 ms (x1.5); the take (frame) 8.2 to 5.9 ms.
2. Support box (`$d1_grow`, `$d1_measure`, box loops in `$d1_sub`, `$d1_read`, `$d1_sec_cloud`). A box `ext` such that every site outside
   it is four +0.0 words in BOTH walk buffers. `$d1_measure` (first read after `d1_walk_init`, so once per 15 takes) scans both
   buffers whole for the bounding box of the nonzero BYTES (a -0.0 counts as nonzero); each step grows it by 2 per axis (the five `sub`
   shifts of every `r` sum to 2 on each axis; an output site reads only the sites n from it along its axis; from +0.0 inputs every output
   is +0.0: sums, differences and 0.5-products of +0.0 are +0.0), and to the whole axis once the growth would leave [0, 63] (the lattice
   wraps). A sub then runs over the box only: every site of dst that is not +0.0 is inside it and gets the spec's value; outside, dst
   already holds the +0.0 the spec would write, so BOTH buffers are byte-identical at all times (checked). `$d1_read` and the cloud scan
   only visit the box: a site outside has density +0.0, not > 0, which the spec's scan skips too, and the box is walked in the same
   ascending site order, so the compacted density list and the first 1400 cloud sites are the same. Not valid (after `d1_walk_init`, before the first read, or after
   `d1_cells_ptr`): the whole lattice, as before. Take mean 5.9 to 1.86 ms (x3.2).
3. Zero test before the density (`$d1_read`, `$d1_sec_cloud`): four i64 loads, or, shift left 1, equals zero: the four words are +-0.0 so
   `((u_re u_re + u_im u_im) + d_re d_re) + d_im d_im` is +0.0, not > 0, and the arithmetic is skipped. A nonzero word goes through
   `$d1_rho` unchanged (an underflowing square still gives 0.0 there). Take 1.97 to 1.86 ms.
4. Parity classes (`$d1_flip`, class masks at header `+0x73C` for buffer A and `+0x740` for B, row stride in `$d1_rows`, the read and the
   cloud). The class of a site is `(x&1) | (y&1)<<1 | (z&1)<<2`. `$d1_measure` also records which classes of each buffer hold a nonzero
   byte (the walk's support from one site is on one class at step boundaries: 24,389 = 29^3 nonzero sites inside a 57^3 box). A
   `sub(axis, n)` sends class c to c with bit `axis` flipped when n is odd, else to c (output at a site reads only the sites n away
   along the axis), so Cout is known; dst is written on Cout and on the classes dst may already hold (Cout | Cdst), every other
   class of dst is already +0.0 (and the spec's sub writes +0.0 there); then Cdst = Cout. A row visits every x, or every second x from
   the first of the wanted parity, ascending. The read and cloud scans use the live buffer's classes in the same ascending order.
   Take mean 1.86 to 1.02 ms (x1.8). Together with 2 and 3: 8.2 to 1.0 ms (x8) interleaved.
5. `$d1_cells_ptr` clears the valid flag: it is the call after which a host may write the lattice (the gate's `poke` does), so the next
   read measures again. Its return value is unchanged. (See ruling 1.)
6. Acuity, frame constants in globals. `m[0..15]`, `N_0..N_5`, `scale`, `wnear`, `eps` are read once per frame into globals; `$acu_c` and
   `$acu_u` are written out per row with the same operand order, `$acu_ld` is `f64.promote_f32 (f32.load)` in place, the six-plane loop is
   unrolled (constants for the plane value, the axis row and the BEHIND/OFF class), and M0's test "some widened field has x - x != 0"
   is the integer test "the exponent bits of some of the nine f32 words are all ones" (a widened f32 is non-finite iff its exponent is all ones). 0.217 to 0.031 ms with item 7.
7. Acuity, one evaluation per mark. A mark's verdict is a pure function of its record and the frame constants (spec section 2), so pass 1
   now also updates the certificate (the counters, `err_max` and `reach_px_max` are order-free: sums, counts, maxima without NaN) and keeps
   a byte (bit 2 culled, bits 0..1 level) for each of the first 2048 records of a row at `ACUSCR + 0x100`; pass 3 reads it. Records past 2048
   are evaluated again in pass 3 (tested with 2600-record rows). This is where most of the 7x comes from.
8. Acuity, no useless guard. `g` is at least 0 (every term is a magnitude sum times a nonnegative constant), so a plane with `v >= 0` (or `v`
   NaN, for which the test `v + g < 0` is false anyway) cannot cull; `g` and the `u` sums are formed only when `v < 0`. 0.0231 to 0.0176 ms.
9. Acuity, calls removed: the level thresholds `T` unrolled, `$acu_err` for non-arcs, `$acu_culled`, the certificate bumps, `$acu_copy52`,
   and for kinds 7 and 8 (sphere 287, rod 216 of the 560 marks) the bound, `rho` and class inline, exactly as `$acu_bound`, `$acu_max3`,
   `$acu_reach`, `$acu_rho` and `$acu_class` compute them (other kinds still call them). 0.0176 to 0.0153 ms, and with the copy 0.0239 to 0.015 in a noisier run.

Tried and not kept: (a) 2-lane f64x2 SIMD for the step (bit-identical, since lane ops are IEEE; and a - b is a + (-b) so the sign-bit xor form
is exact) took the unfused step from 3.2 to 2.95 ms only (the loop is load/store bound), and the gate's DD10 decoder rejects opcode 0xfd,
which `build.sh` also forbids, so it would need a bar changed: dropped. (b) Fusing the first two and the last two sub's over plane/column/slab
tiles (the two flips cancel; both buffers end byte-identical): no measurable gain (2.85 vs 2.97 ms min): dropped. (c) A tighter
per-buffer box measured at each read: no gain (the box is already the exact bounding cube, radius 2t): dropped.

## Final micro table (`KBEFORE=build/before.wasm node kbench/micro.mjs`, three runs, Node)

| | Rust | kernel before | kernel now | now / Rust | now vs before |
|---|---|---|---|---|---|
| (a) frame that takes an engine step, mean (ms) | 7.8 | 7.6 to 7.7 | 0.95 to 0.96 | 0.12 | x8.0 |
| (a) same, median (ms) | 7.6 | | 0.65 to 0.75 | 0.09 | |
| (b) build + acuity, non-step frame, median (ms) | 0.034 to 0.036 | 0.24 | 0.026 to 0.027 | 0.74 to 0.78 | x9 |
| mean frame = step/30 + build+acuity (ms) | 0.293 to 0.297 | | 0.057 to 0.059 | 0.20 | |

In Node the Rust build is faster than the 0.105 to 0.146 ms KBENCH-1 saw in Chrome, so (b)'s ratio to Rust is the number to re-read in
the browser; against its own earlier self the kernel's build+acuity is 9x faster (0.155 to 0.28 down to 0.015 to 0.027).
Walk-step share of the kernel's mean frame is now 0.032 of 0.057 ms. Not run: Chrome, kbench.mjs, cargo, the other tiers' gates.

## Rulings needed

1. A host contract the optimisation relies on. The box and the parity classes are valid only if the walk buffers change by `d1_walk_init` and
   `d1_step` alone. Nothing in the page writes the lattice; the gate's `poke` script does, and a host that gets the pointer from
   `d1_cells_ptr` and then writes is handled (the getter now invalidates, item 5; ten mid-run pokes pass). A host that fetches the
   pointer once and writes to it after later reads or steps without fetching again is NOT handled (it would see different bytes than
   the spec's kernel). If that must be honoured, the boxes go (item 2 and 4: take mean 0.95 back to 5.9 ms, build and acuity unaffected);
   if "pointer, then write" is the contract, nothing else is needed. Decide whether `d1_cells_ptr` may carry this side effect.
2. Scratch bytes outside every table of the specs: header page `+0x700..+0x77F` (the spec's table uses `0x400` bytes; the kernel's own
   scratch already sits at `+0x800..+0xC34`), and `0x25A0700..0x25A0EFF` (2 KiB in A1's unused gap between `ACUSCR`'s `+0x70` and `ACUTAB`;
   SPEC_A1 section 1 lists only `0x25A2800..0x25B0000` as unused). They are never read by the host and no pinned byte lies there, but they are
   bytes the spec does not name.
3. Not done, each needing a spec or bar change: (a) SIMD v128 in the step: ~10% of the unboxed step, needs DD10's decoder to accept `0xfd`;
   after items 2 and 4 the step is a small part of the frame (about 0.5 ms per take) so the gain would be about 0.05 ms per take, not worth it.
   (b) Skipping the 16 MiB zeroing of the second buffer in `d1_walk_init`: DD1 pins "every other word of A and B is zero", so it stays;
   it costs 0.65 ms per restart, 0.04 ms per take (4% of it). (c) A cloud-site index list to avoid the second scan of the box: about 0.3 ms
   per late take, needs 1 MiB of memory that SPEC_D1's table does not give (the upper half of `$D1RHO` would do when `nsites <= 131072`).

## Other notes for whoever reads the diff

- `kernel.wasm` is rebuilt from the sources here, so the `kernel.wasm` lines of `pins*.sha256` no longer match; I did not touch them.
- Early in the work I wrote a few scratch scripts straight into the shared scratchpad before moving them to `scratchpad/fast_d1/`; a file
  of the same name written by someone else could have been overwritten (`ab.mjs`, `cmp.mjs`, `prof.mjs`, `fr.mjs` are the names).
