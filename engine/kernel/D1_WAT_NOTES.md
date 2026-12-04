# D1 WAT notes (writer's notes for `src/c8_scene_d1.wat`, against the frozen `SPEC_D1.md`)

Files: `src/c8_scene_d1.wat` (new, 1127 lines), `src/00_memory.wat` (memory line 550 -> `900 900`; D1 globals `$D1HEAD`, `$D1CELLS_A`, `$D1CELLS_B`, `$D1SECT0`, `$D1SECT1`, `$D1RHO`, `$D1SOLID`, `$D1SHELL`).
`bash build.sh` assembles and validates: `size_bytes=131379`, `imports=0`. Nothing else was run (no gate, no node, no cargo).
Internal calls into earlier tiers: `$l1_sincos` (b0_loop1.wat), `$draw_begin`, `$draw_tagged`, `$draw_tile`, `$draw_end`, `$DRAW_COUNT` (b8_draw.wat). `acuity_apply` is not called by the kernel; the host calls it.

## Exports (spec section 8)

| export | signature | where (line) |
|---|---|---|
| `d1_new` | `()` | 112 |
| `d1_set_rate` | `(f64)` | 137 |
| `d1_frame` | `(f64) -> i32` | 658 |
| `d1_draw_build` | `(f64) -> i32` (-1 for non-finite) | 969 |
| `d1_walk_init` | `(i32)` | 146 |
| `d1_step` | `()` | 238 |
| `d1_braid_pt` | `(i32 dir, i32 q, f64 u, i32 out)` | 1101 |
| `d1_t` `d1_run` | `() -> i64` | 1058, 1059 |
| `d1_owed` `d1_idle` `d1_rate` `d1_cull` `d1_peak` | `() -> f64` | 1060-1064 |
| `d1_started` `d1_nsites` `d1_ncloud` | `() -> i32` | 1063-1067 |
| `d1_head_ptr` `d1_cells_ptr` `d1_solid_ptr` `d1_shell_ptr` | `() -> i32` | 1068-1071 |
| `d1_sect_ptr` | `(i32 which) -> i32` (0 prev, 1 cur) | 1074 |
| `d1_cells_digest` | `() -> i64` | 1082 |

## Spec step -> function

| spec | function (line) | Rust |
|---|---|---|
| 1 header, `d1_new` | `d1_new` (112) | `grid.rs:652` |
| 2 `d1_walk_init` | `$d1_walk_init` (146) | `walk3.rs:36-41`, `grid.rs:602-606` |
| 2 `sub` | `$d1_sub` (161) | `walk3.rs:44-82` |
| 2 `d1_step` | `$d1_step` (238) | `walk3.rs:87-113` |
| 3.1 | `d1_set_rate` | `grid.rs:754-758` |
| 3.2 | `d1_frame` | `grid.rs:761-771` |
| 3.3 | `$d1_ensure` (636) | `grid.rs:683-694` |
| 3.4 | `$d1_take` (620) | `grid.rs:714-722` |
| 3.5 steps 1-4 | `$d1_read` (576), `$d1_rho` (317), `$d1_select` (524) | `grid.rs:699-713`, `199-214` |
| 4.1 cloud | `$d1_sec_cloud` (328) | `grid.rs:271-297` |
| 4.2 shell | `$d1_sec_shell` (407) | `grid.rs:298-314` |
| 4.3 braid, `braid_pt`, `p32` | `$d1_sec_braid` (443), `$d1_bp` (278), `$d1_place`, `$d1_slot` | `grid.rs:137-143, 173-185, 315-332` |
| 4.4 beads, 4.5 holon | `$d1_sec_braid` | `grid.rs:333-345` |
| 5.1 | `$d1_ease_cloud` (720), `$d1_cmp` (706) | `grid.rs:473-505` |
| 5.2 | `$d1_ease_shell` (776) | `grid.rs:507-525` |
| 5.3 | `$d1_edges` (823) | `grid.rs:527-544` |
| 5.4 (i)-(iii) | in `d1_draw_build` | `grid.rs:797-806` |
| 5.4 (iv) | `$d1_vacuum` (858), `$d1_xs` (849) | `grid.rs:546-562` |
| 5.4 (v) | `$d1_ring` (885) | `beat.rs:543-572` with the shared sincos |
| 5.5 | `$d1_settings` (939) | `grid.rs:564-569, 813`, `draw lib.rs:383-397` |
| 5.6 | tail of `d1_draw_build` | `draw_begin/tagged/tile/end` |
| 8 `d1_braid_pt` | `d1_braid_pt` (1101) | `grid.rs:173-181` |

## Ambiguities and spec/Rust disagreements (reading taken)

1. PARAMS_NEUTRAL index ranges. Spec 5.5 writes `p[0..3] = 1, p[12..14] = 1, p[25..28] = 1`. `draw lib.rs:383-397` sets indices 0,1,2,3, 12,13,14 and 25,26,27,28. Rust taken as truth (inclusive). Read as half-open the spec would leave p[14] and p[28] zero.
2. `d1_new` and `refusals` (`0x70`). The spec lists the fields `d1_new` sets and says nothing of `refusals`; it is not reset (a count over the instance's life, as `draw_refusals`). Also reset by `d1_new`, since `Grid::new` has empty sections: `curblk`, `ncloud_cur`, `ncloud_prev`, `nsites`, `peak`, `cull`, `sy`, `cy`, `nsolid`, `nshell`, `prev_valid`, `cur`. Cells and blocks are untouched.
3. What counts as a refusal. Only `d1_braid_pt` refuses (dir > 2, q > 2, u not in [0,1] or NaN, `out` unaligned, or [out, out+24) meeting the ABI region `0x1F10000..0x2260000` or the D1 region `0x25B0000..0x3840000`); it bumps `refusals`, writes nothing. `d1_draw_build(NaN)` returns -1 and changes no byte, header included (DD8), so it does not bump `refusals`. `d1_set_rate(NaN)` ignores (spec). `d1_sect_ptr` with `which` not 0 or 1 returns 0 without counting (a getter). The A1 region `0x2260000..0x25B0000` is allowed for `out` (the spec excludes only D1 and ABI).
4. Scratch outside the spec's table, in the header page: the radix histogram at `$D1HEAD + 0x800..0xC00`, and one 52-byte record at `+0xC00` for `ease_shell`'s `o`. The spec says `0x400` of the page is used; these two lie above it. `$d1_settings` zero-fills each 0x100-byte settings block before writing, so unwritten settings bytes are 0.
5. Beads' `(dir, full)` list in 4.4 writes `(d0,F) (d1,F) (d2,T) ...`; read as F = not full (radius 2.4), T = full (3.2), matching `braid_substeps` (`grid.rs:147-151`) and the line below it.
6. Radix selection at byte 7: "bytes above `b` equal `prefix`" is a shift by 64 for `b = 7`, which wasm takes as 0. Handled by a `b == 7` test (every element matches). A `(unreachable)` guards the bucket walk running below 0 (cannot happen when `nsites > 1400`).
7. Float min/max. `f64.min`/`f64.max` used only where F9 says no NaN and no signed-zero tie arises: `min(idle + dt, 8.0)`, `clamp(rate)`, `min(owed - 1, 0.99)`, `clamp(owed, 0, 1)`, `clamp(weight, 0, 1)`, `min(.., 1.0)` for `u1`, `max(0.02, v/peak)`. The Rust `f64::max` and wasm `f64.max` differ only on NaN, which none of these can be. f32 uses no min/max (comparisons and `select`). `partial_cmp(..).unwrap_or(Equal)` in `ease_cloud` is a `<` then `>` test per key; NaN cannot occur.
8. `shell` Box and Line tests (5.2) use f32 `>` on `o.size[0]` and `o.aux[0] > o.pos[0]` after the lerps, as the Rust. Pos and aux are lerped for every kind; size only when the cur kind is Box (the Rust's `b.kind`).
9. Order of 5.4 parts. The spec's shell tile receives, in order, 5.2's pushes then the ring (its (v) says "after 5.2's pushes"); 5.3's edges go to solid after 5.2's corner spheres and before the rods. Implemented in that order.
10. `u8` casts are the trapping truncations (open choice 11); no clamp added. `i32.trunc_f32_u` of a lerp slightly below 0 (-1e-7) truncates to 0 and does not trap.
11. Constants given as bits in the spec are written `reinterpret` of the spec's bits where the decimal is not its nearest double or where the spec gives bits (`PI`, `BRAID_Z0 = 0xC03A333333333334`, f32 `0.2`, `0.12`, `0.14`, `1.3`, `0.6`, `TAU`). Decimal `f64.const` is used for `0.72, 0.28, 0.35, 0.30, 0.45, 0.2, 0.9, 0.01, 1.8, 2.4, 3.2, 16.8, 1.616255, 0.02`; wasm-tools rounds them to nearest, which is what the spec's bit patterns for these are (not re-derived by running anything; the gates will say).
12. The spec's `d1_braid_pt` and the sections both need `sy, cy`. Sections read the header's (written by `read` from `sincos(0.72)`); `d1_braid_pt` computes `sincos(0.72)` itself so it works on a fresh instance. `d1_draw_build` reads the header's `sy, cy` for the ring and calls `sincos(0.72)` again for the settings origin (F2: "`centre_shift` once per draw"); the values are the same bits.
13. `d1_draw_build` calls `$draw_tile` with coarse 0 for both tiles (spec 5.6). No `draw_set_cap` is touched; the cap and its counters are the ABI's.
14. 603 sites: none in this worktree. A1 is not merged here, so the memory line was 550 (not 603) and I changed `00_memory.wat:6` from 550 to 900. The 550 sites still to change when this lands (A1 turns them to 603 first, then D1 to 900): `gate.mjs:186`, `gate2.mjs:233`, `gate3.mjs:255`, `gate3n.mjs:219`, `gate3p.mjs:273`, `gate4.mjs:370`, `gate1r.mjs:56,273`, `gatel1.mjs:196-197`, `gatedraw.mjs:26`, `plants1r.mjs:36-37`, `plants4.mjs:54`, `plantsdraw.mjs:32`. Not edited (told not to). `b8_draw.wat:331-341` hard-codes `0x2260000` for the test export `draw_test_two_tiles` and is unchanged.
15. `kernel.wasm` in the worktree was overwritten by `build.sh`; `build/kernel.wat` was regenerated.
