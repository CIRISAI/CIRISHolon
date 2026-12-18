# D1 referee notes: the spec's sections mapped to code, and every ambiguity with the reading taken

Written without compiling or running anything (the lead builds). `D` is `engine/crates/holon-kernel-ref/src/d1.rs`; `G` is `engine/crates/holon-draw-ladder/src/scenes/frame/grid.rs`; `A` is `.../holon-draw-ladder/src/abi.rs`;
`S` is `engine/crates/holon-closure/src/sincos.rs`; `P` is `engine/crates/holon-kernel-ref/examples/pind1.rs`.

## Map

| SPEC_D1 | where |
|---|---|
| 0, change 1 (`sin`, `sin_cos` of libm) | `G` `braid_pt` (line 176; `sincos(PI * w).0` at 180, `sincos(HOME_YAW)` at 181), `braid_axis` (167), `centre_shift` (117), all through `holon_closure::sincos::sincos` (import at 48) |
| 0, change 2 (`push_ring`) | `G` `push_ring_k` (569), called at 849; `beat.rs` and scene 6 untouched |
| 0, change 3 (`cell_units`) | `G` `cell_units` (108): `f64::from_bits(0x3FF9_DC2E_33EF_F195)`; test `d1_tests::cell_units_is_the_literal_within_one_ulp_of_the_quotient` (1099 on) |
| 0, "the referee is the real Rust scene object" | `D::D1Ref` (303): `new` 320, `set_rate` 325, `frame` 331, `tiles` 387, `build` 457 |
| 1 header, `d1_new` | `D::Head` (257), `D1Ref::head` (424), `D::built` (356), `D::t_live` (360) (read through `walk_rc`, which does not build the walk; `Grid::walk()` would) |
| 2 walk (`d1_walk_init`, `d1_step`) | `D::timeline` (157) / `Timeline::build` steps a `Walk3` with `cycle = true`; `D::run_plain` (660) steps one with `cycle = false`; `D::cells_fnv` (365) is DD1's carrier digest |
| 3.1 `set_rate` | `D1Ref::set_rate` -> `Scene::set_control` |
| 3.2 `d1_frame` | `D1Ref::frame` -> `Scene::advance`; the return (0 or 1) is whether `(run, t)` moved on a started scene |
| 3.3 `ensure`, 3.4 `take` | inside `Grid` (not transcribed); observed through `Head` and the timeline |
| 3.5 `read`, the cull | `D::cull_of` (98): the referee's own full descending sort; `rank_values` (113); the radix route is the kernel's and is not modelled |
| 4 sections | `D::block_bytes` (122) = `scene1_marks(walk, Scene1Params {cell, cap: 65536, cull})` packed (DD3's certified subset); `Timeline::frame_of` records it per `t` |
| 5.1 to 5.5 tiles | `Grid::tiles_in` itself, via `D1Ref::tiles` (387); `D::pack` (50); `D::Settings` (60) with `block()` (79) the kernel's 0x100-byte layout |
| 5.6 draw buffer | `D1Ref::build` (457): `Draw::build` over the two packed tiles, `digest == frame_digest` asserted |
| 6 F1 to F3 | `S::sincos`; `G` as above; the 468-point grid `D::braid_grid` (789), `braid_us` (768) |
| 6 shared routine | `S` (new, zero dependencies); `loop1::sincos` delegates (`holon-kernel-ref/src/loop1.rs`, the `/// l1_sincos` function); test `loop1::sincos_tests::the_two_decimal_sets_are_bit_equal` |
| 7 amendment | `kernel/DRAW_ABI_AMEND1.md` |
| 9 bridge | `A` `hl_view_world` (254), `hl_pass_digest` (265), `hl_braid_pt` (271) |
| 9 referee accessors | `G` `Grid::started` (695), `owed` (699), `rate` (703), `idle` (707); `run()` and `walk()` existed |
| 11 scripts | `D::scripts` (523), `run_script` (607), `run_plain` (660); `D::trig_points` (754) for DD2 |
| 11 DD11 | `D::Coverage` (675), asserted by `P::write_pins` |
| 11 JSON | `P`; shape in `kernel/PINSD1_SHAPE.md` |

## Answers to the lead's four questions

- Shared `sincos`: the body of `loop1.rs`'s `sincos` is MOVED to `holon-closure/src/sincos.rs` (new `pub mod sincos;` in `holon-closure/src/lib.rs`), with the SPEC_L1 section 7 decimals as f64 literals (`pub const INVPIO2 ... S ... C`).
  `loop1::sincos` now calls it; `loop1`'s `CONSTANTS` table and `kc()` stay (used by `wrap`, the images and the Gauss nodes), and a test asserts the table's parsed decimals and the literals are bit-equal. No third copy.
- Dependency: `holon-kernel-ref` gains `holon-draw-ladder` as a `[target.'cfg(not(target_arch = "wasm32"))'.dependencies]` entry; `pub mod d1;` is under the same cfg. Cycle-free: `holon-draw-ladder` depends on `holon-draw`,
  `holon-draw-atoms`, `holon-closure`, `holon-render`, `ciris-sim-core`; nothing in that set depends on `holon-kernel-ref` (only `holon-kernel-cmp` does, and nothing depends on it). `engine/Cargo.lock` will gain one edge.
- The ladder's `Grid` needed: `braid_pt` made `pub` and re-exported from `frame/mod.rs` (section 6 change 5); four read-only accessors; nothing else.
- No existing mark changes beyond the last-bit effects the spec describes (no `.wat`, `gate*.mjs` or `plants*.mjs` was touched).

## Ambiguities and the reading taken

1. **File name.** Spec section 9 says `src/scene_d1.rs`; the brief says `src/d1.rs` and `pub mod d1;`. Taken: the brief's. (Rename is a one-line change.)
2. **DD2's 4096 points.** "4096 points of [0, 2 pi] (the L1 generator, seed 0x4C312026)": L1's own generator yields `(g - 0.5) * 40`. Taken: the same generator and seed, `x = g * 6.283185307179586` (half-open), so the points lie in [0, 2 pi).
3. **`cold` has no builds after its five `d1_frame(0.05)`.** DD4 compares tiles "at every step of every script", and a frame alone has no tile. Taken: a build after each of the five frames (plus the one before them, where `late = 4` is observed).
4. **`owed` script values.** The spec names `owed` reaching "0.0, 0.2, 0.2000..., 0.99" and each `active` index 0 to 4. Taken: rate 1.0, then cumulative targets `0.1999999999, 0.2, 0.3999999999, 0.4, 0.5, 0.6, 0.7999999999, 0.8, 0.9, 0.99`
   (so the f32 edge `0.2f * 5.0f = 1.0` is exercised from both sides); the frame's `dt` is `target - previous` and the referee's `owed` is what the Grid then holds, pinned as bits.
5. **`caps` script.** DD6 names the caps but the section 11 script list has no script for them. Taken: a script `caps` (state at `owed` 0.2 so the world line is present, then `draw_set_cap` of `{1, 2, 3, 4, 100, n-1, n, n+1}`, then 65536, each followed by a build of the unchanged scene), `n` = the count of the last default-cap build.
6. **Row `layer`, `screen`.** DD5 lists them among the row fields; the ABI's `Draw` writes layer 0, screen 0 in every row (R3). Taken: the referee's rows as `Draw` makes them (both 0); the tiles' layers 10 and 11 are in `settings`.
7. **Tile coarse.** The page's `Scene::frame` takes the tile's coarse bit from the acuity allocator (`Acuity { eps_px: 1.0 }`); the spec fixes it 0 for the kernel and notes records of `detail 0` pack identically fine or coarse (`draw lib.rs:880`). Taken: the referee packs with `coarse = false`.
   If at the home view the page's tile is coarse the flags byte of its batch would carry bit 1: DB1 would show it, not DD5.
8. **`hl_view_world` sets `s.vp`.** The spec says it is "the first statement of `hl_view` only". Taken: that statement plus `s.vp = ...camera.relative()` (not a draw effect), so `hl_pass_weight` and `hl_pass_vp` do not panic on a stale `vp`. `hl_view`'s `inset_right` line is not run (it is 0 here either way).
9. **`hl_braid_pt` signature.** `(dir: u32, q: u32, u: f64, out_ptr: *mut f64)`, writing three f64 with an unaligned store (the kernel's `d1_braid_pt` asks 8-alignment); a null pointer writes nothing. `hl_pass_digest(p)` panics on a missing pass, as `hl_batch_*` do.
10. **`Grid::walk()` builds the walk.** The referee needs the walk's `t` and bytes without starting the scene, so it reads `walk_rc()` (a clone of the `Rc`) and never calls `walk()` before `started`.
11. **prev and cur blocks.** `Grid.prev`/`.cur` are private and the spec's accessors do not include them. Taken: the referee's cur block is `scene1_marks` of the walk at `t`, the prev block that at `t - 1` (a `take` is `prev := cur; step; cur := read`, so this holds across the restart too, where prev is the fresh walk at `t = 0`), from a
    16-frame `Timeline` of a fresh walk. Each time a new `(run, t)` is seen the live walk's cell bytes are checked against the timeline's, so the timeline is the Grid's walk; the tiles (DD4) are the independent witness of the blocks.
12. **Block hash layout.** "the FNV-1a of each of the cur block, the prev block": defined as the `ncloud` cloud records then the 232 others, contiguous (slots `[0, ncloud) ++ [1400, 1632)`), not the 1632-slot image with its gap.
13. **Header fields before the first draw.** `d1_new` is specified to set only `started`, `owed`, `rate`, `run`, `idle`, `built`, `t`, `cycle`. The fields of a read (`ncloud_*`, `nsites`, `peak`, `cull`, `sy`, `cy`) are `null` in the file until `started`; the gate must not compare a `null`. `nsolid`, `nshell` are `null`
    until the first build of the script. Recommended to the WAT writer: `d1_new` zeroes the whole header (`0x400` bytes) so a reused instance cannot carry the last script's values.
14. **`cur` (`+0x0C`).** Pinned as `t mod 2` (five sub-steps a frame flip the buffer five times); `curblk` (`+0x38`) and the kernel's other implementation details are not pinned.
15. **`refusals` (`+0x70`).** The spec: "rejected calls (`d1_set_rate` with a non-finite value is not a refusal)". Taken: counts `d1_draw_build` calls with a non-finite weight since `d1_new`, the only refusal in the spec.
16. **DD11 "`t = 0` (negative zeros)".** A started scene is never at `t = 0` when tiles are built (`ensure` takes first). Taken: a build whose PREV block is the walk at `t = 0` (reach 0, the `-1.0 * +0.0 = -0.0` corners), which is every first build of a script.
17. **`fast` "three restarts".** The script as written (40 x `d1_frame(0.1)` + build, rate 12) takes 41 engine frames (the first build's `ensure` takes one and `late = 1`, then one a call), which restarts at the 16th and 31st: two, not three.
    Taken: the script as written; the coverage needs at least one. (With 46 takes there would be three.)
18. **Cap relative to `n`.** `n-1`, `n`, `n+1` are resolved by the writer and written as integers; `n+1` is at most 65536 (n is about 2.5 thousand).
19. **`ncloud_cull`.** Counted from the densities as `min(1400, sites with (r / peak) >= cull)`; the gate counts it from the cells bytes by the same rule; the writer asserts it equals the cur block's cloud length at every `t`.
20. **`push_ring_k` tolerance test.** The unit test compares it with `push_ring` to 4 f32 ulps of the radius (the two sines differ in the last bit of an f32 at most); it asserts no equality because the platform's `f32::sin` is not the shared routine.
21. **`grid.rs` file header** still says "the only functions called are sqrt, sin and cos" and scene 2 (`Gap`, lines near 420 and 1044) still calls libm `sin_cos`/`cos`: untouched ("change nothing else"); D2's.
22. **A sentence the amendment makes untrue** (`DRAW_ABI.md` line 24, `$draw_put` "used only by new tiers (D1, W1)"): listed in `DRAW_ABI_AMEND1.md` section A6 for the lead; it is not in SPEC_D1 section 7's list.
23. **Spec line numbers.** Section 7's "lines 334-335 of DRAW_ABI.md" for the D1 row do not match this tree (the row is line 190, F-N4 is 345); the amendment quotes the sentences.
24. **PD10 reachability.** The writer prints and records `site_at_cull` and `site_in_gap`; if `site_at_cull` is false the writer fails (PD10 unreachable, to be replaced by PD10b by the spec's own rule, and the writer then needs the lead's ruling to relax that check).
25. **Run time.** `pind1` steps a walk 15 times and reads 8 MiB per new `(run, t)`; run it with `--release`.
26. **Ruling (lead, DD8): `refusals` (+0x70).** A refused build (`d1_draw_build(NaN)`) changes no byte, header included; the field counts `d1_braid_pt` rejections only (the `Grid` has no such counter and the referee never makes one), so the referee's `refusals` is always 0. Supersedes reading 15.
27. **The `poke` script (lead's request, PD11).** `D1Ref::new_poked` (d1.rs) swaps the Grid's shared walk, before the first draw, for `Walk3::from_cells(poke_cells(), 0, true)`; `poke_cells` is the L1 generator's recurrence (`Gen`) at seed `0x44315045` ("D1PE"), `(g - 0.5) * 2.0`, 1048576 f64 in cell order. `Walk3::from_cells` is the one addition outside the referee wrapper (holon-closure); the scene is untouched. A build cannot see the poked state unstepped: `ensure` always takes one frame, so the first pinned state is the poked walk after one step (prev block = the poked cells), and the script takes a second. `poked_timeline` asserts, at `t = 0, 1, 2`, `nsites > 1400`, distinct rank-1399 and rank-1400 densities, and rank-1400 over peak above 0.02. The script is excluded from DD11's coverage. Layout and gate steps: `PINSD1_SHAPE.md`, "`poke`".
