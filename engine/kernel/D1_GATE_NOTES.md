# D1 gate and plant notes (writer's notes for `gated1.mjs`, `plantsd1.mjs`, `plantsd1.edits.mjs`, against the frozen `SPEC_D1.md`)

Run: `node gated1.mjs [--json] [--wasm W] [--pins P] [--only L,..] [--run SECTIONS] [--scripts NAMES] [--no-dd10]` from `engine/kernel` (about 75 s on this machine). Exit 0 all green, 1 any red, 2 none red and some OWED.
`--run` (sections `DD10 DD1 DD2 DD2b DD7x DD8 DD9 SCRIPTS`) and `--scripts` (`straight fast cold dt rate weights owed caps`) exist for the plant runner; without them everything runs.
The gate is self-contained: it runs and edits no other gate, hard-codes the 900-page memory line, and reads the pins only inside the `pinView` block (`gated1.mjs` lines 41-52).
Every script runs from a fresh instance and `d1_new()`; each replays the pinned `op`/`arg` list and compares after every step.

## Result of the run on `engine/kernel/kernel.wasm` (131379 bytes) against `pinsd1.json`

10 leaves green, 1 red, 3 OWED (`DD9`, `DB1`, `DB2`). The one red is a genuine disagreement, not papered over:

- **DD7, `weights` step 6** (`d1_draw_build(NaN)`, ret -1): header field `refusals` (`$D1HEAD + 0x70`) is `0` in the kernel and `1` in the pins. The pin writer counts it in the referee wrapper (`D1Ref.refusals`, `holon-kernel-ref/src/d1.rs:454-459`, asserted at `d1.rs:857`); the Rust `Grid` has no such counter (no `refus` in `grid.rs`). The kernel follows DD8 ("changes no byte of any region or any header field", checked by the gate on the whole 900-page memory: green) and `D1_WAT_NOTES.md` ambiguity 2/3. SPEC_D1 section 1 says `+0x70` is "rejected calls" and DD8 says no header field changes on a refused build: the frozen text contradicts itself, and the pins took the first reading, the kernel the second. Neither Rust source decides it. The lead picks one (the cheapest is the pin writer: stop counting non-finite builds in `+0x70`, as `d1_braid_pt` is the only call the WAT counts); until then DD7 stays red on that one field and nothing else differs in any step of any script.

## Gates, leaf by leaf (function in `gated1.mjs`; the kernel function it exercises; the pin it reads)

| leaf | where in `gated1.mjs` | compares | bar | state |
|---|---|---|---|---|
| DD1 carrier | `runScript` 285-300 (every step of every script); standalone block 447-475 | `d1_cells_digest` vs `step.cells_fnv`; JS FNV of the 8388608 live bytes vs `d1_cells_digest` at each new `(run,t)`; vs `timeline[t].cells_fnv`; after `d1_walk_init(1)` (fresh, and after 15 steps) every word of A and B zero but the centre word `0x29D0400 = 0x3FF0000000000000`; the 16 timeline digests by a bare 15-step walk; `plain` (cycle 0) 5 digests | exact | green |
| DD2 trig | 477-497 | `l1_sin(0.72)`, `l1_cos(0.72)` vs the spec's two literals and `trig.home`; `l1_sin`, `l1_cos` at the 4096 points (`trig.xs_hex`) vs `sin_hex`, `cos_hex`; header `sy`, `cy` after `ensure` | exact | green; the sub-check "the L1 pins regenerate byte-identical" prints `OWED(part)` (needs `gatel1.mjs` run at 900 pages; this gate runs no other gate) and does not demote the leaf |
| DD2b braid | 499-518 | `d1_braid_pt(dir,q,u,out)` at the 468 points of `braid.points` (three f64 bits each), `out = 0x2300000` (inside A1's region, which the kernel allows) | exact | green; the `hl_braid_pt` third of the chain is DB2 (`OWED(part)`) |
| DD3 sections | `runScript` 302-329 | cur and prev block FNV (`[cloud 0..ncloud) ++ slots 1400..1631`, via `d1_sect_ptr(1)`, `d1_sect_ptr(0)`, header `ncloud_cur`, `ncloud_prev`) vs `step.cur_fnv`, `prev_fnv` and `timeline[t].block_fnv`; per new `(run,t)`, from the cells bytes in JS: `nsites`, `peak`, `ncloud = min(1400, sites with r/peak >= pinned cull)` vs the kernel's header and the timeline; `d1_cull` vs `timeline[t].cull` | exact | green |
| DD4 tiles | `runScript` 336-357 | `nsolid`, `nshell`; FNV of `$D1SOLID[0,52 nsolid)`, `$D1SHELL[0,52 nshell)`; both settings blocks field by field (`id`, `layer`, `screen`, `origin` f64 bits, `params` f32 bits) and by `block_fnv` | exact | green |
| DD5 buffer | `runScript` 358-389; `expectDraw` 165; `hostDigest` 151 | `draw_count`, rows (8 fields, pad zero, `pinned 0`, `coarse 0`), `rows_fnv`, `draw_dropped/skipped/zeroed/refusals`, `draw_digest` vs `digest` and `frame_digest`, the JS fold of rows and bytes, `bytes_fnv`; and an independent R4/R8/R9 simulation over the two native regions (stable kind partition, cap rule with `T`) against the kernel's rows and bytes; `dropped = skipped = 0` at the default cap | exact | green |
| DD6 cap | `runScript` 390-408 | every `cap` step of `caps`: `draw_set_cap` return vs `ret`, then DD5's comparisons under the cap, `draw_count = c` and `draw_dropped = n - c` for `c <= n`, and for `c >= T` every tagged record (corner-7 sphere, holon, world-line) in the buffer, by the independent simulation and by a scan of the kernel's buffer | exact | green |
| DD7 cadence | `runScript` 265-284; independent block 520-544 | every header field of `$D1HEAD` vs `step.hdr` (null skipped), the `d1_*` accessors vs the header, the call's return, `owed` in [0,1) after every call, `t = 1` at a restart, `t = 1 + late` after the first build with `late = min(u64(idle*rate),4)` read from the kernel BEFORE the build; independent of the pins: `d1_frame(100)` before start leaves `idle = 8.0`, `dt <= 0/NaN/inf` do nothing, `set_rate` clamps to [0.5, 12] and ignores NaN/inf, `late` cap gives `t = 5`, `d1_frame(100)` after start leaves `owed = 0.99`, the 16th take is `run 1, t 1` after `t = 15` | exact | RED on `refusals` only (above) |
| DD8 refuse | 546-566 | `d1_draw_build(NaN, +inf, -inf)` returns -1 and changes no byte of the whole 900-page memory (so header included), unstarted and after 40 frames; `d1_set_rate(NaN, +inf, -inf)` changes no byte | exact | green |
| DD9 original stands | 591-606 | every `pins*.sha256` line that names a `pins*.json` re-hashed (SHA-256) against the file; `pins.json` is not in this worktree (listed as absent, not hashed) | exact | `OWED`: needs every earlier gate run green at the 900-page line, and the pre-D1 digests from git for "byte-identical" |
| DD10 regime | 429-445 | module import count 0; the DG4 decoder (copied from `gatedraw.mjs`): no opcode `0x40`, every opcode accepted; `memory.buffer.byteLength` before and after 1000 `d1_frame(0.5)` + `d1_draw_build(1.0)` equal to 900 pages | exact | green |
| DD11 coverage | 568-589 | re-asserted from the pins and from the kernel's own run: `nsites > 1400`; ranks 1399/1400/1401 not all equal; a build whose prev block is `t = 0`; `cur` 0 and 1; `active` 0..4; Less, Equal, Greater branches; a restart; `cold` late = 4; weights outside [0,1]; `site_at_cull`, `site_in_gap` with a nonzero count in `timeline` | every item | green (11/11) |
| DB1 page | 608 | needs the browser/wasm harness: `hl_advance(dt)`, `hl_view_world(-35.72, 0.72, 0.5, W, H, 1, 0.0)`, `hl_pass_digest(0)` and every `hl_batch_*` kind/count/bytes against this gate's `draw_digest` and rows at each step of `straight`, `fast`, `cold` | exact | `OWED` |
| DB2 braid page | 609 | needs the same harness: `hl_braid_pt` on the 468 points (`braid.us`, `braid.points`) | exact | `OWED` |

## Needed from the referee (the pins lack, or I could not check)

1. Nothing blocks a leaf. `pinsd1.json` was written without `--bytes`, so no gate can print the first differing BYTE of a tile or block against the Rust (`solid_hex`, `shell_hex`, `block_hex` absent); the gates compare FNV values, and on a red the byte offset must come from a rerun with `--bytes`. Recommended: commit the `--bytes` file, or keep it beside the pins.
2. DD2's "L1 pins regenerate byte-identical" and DD9's "pins byte-identical to before D1" need `gatel1.mjs` and the earlier gates at the 900-page line and the pre-D1 pins from git; none of that is in the pins.
3. Rows carry `layer 0, screen 0` by the ABI, so the world tiles' layers 10/11 are checked only through `settings[].layer` (DD4).
4. The `refusals` field (above): the referee should drop it from the pinned header, or the spec should say a refused build counts.

## Ambiguities and readings taken

1. `refusals` at `+0x70` (above): pinned strictly in DD7; DD8 is read as "no byte changes", which the kernel meets.
2. `hdr.cycle` and `hdr.rate` before any call are read from `d1_new()`: every script begins with `d1_new()` (the pins' `cycle 1`, `rate 2.0` come from `Grid::new`).
3. The block hash (`PINSD1_SHAPE.md`) is the `ncloud` cloud records followed by slots 1400..1631, 52 bytes each; the gate reads `ncloud` from the kernel's own header and checks it again from the cells bytes (a kernel `ncloud` that is wrong fails both the hash and the JS count).
4. The JS `ncloud` uses the pinned cull (`timeline[t].cull`) and `r/peak >= cull` with `r > 0`; `d1_cull` is compared to the same pin separately. `rank`, `n_eq_cull`, `n_gap_cull` are used for coverage, not for a kernel comparison (the kernel has no accessor for them).
5. DD5's independent check re-implements R8 from the ABI text (tagged `taken < cap`; untagged `taken + T < cap`; `T` decremented after the test; bad kinds skipped first) over the native regions in call order solid then shell. It is a second route to the same bytes, not a copy of the pins.
6. DD6 reads the `cap` step's pinned `cap_n` as `n` (the count of the build before it); `c >= T` (T the tagged count of the build, 2 or 3) is the condition for "the tagged records are all present"; for `c = 1, 2` only counts and bytes are compared (the pins carry them).
7. `d1_braid_pt`'s `out` is `0x2300000`, in A1's region (the kernel refuses only the ABI and D1 regions; on a tree where A1 is live that region holds A1's state: the call does not touch it before the write, but if A1's gate shares an instance this address must move; it is a one-line constant `OUT` in the DD2b block).
8. DD7 "late": the check reads `idle` and `rate` from the header before the first build and expects `t = 1 + min(trunc(idle*rate), 4)` for run 0, which is 3.3's text (`take()` once, then `late` more).
9. `weights` outside [0, 1] for DD11 is counted from the pinned builds' `arg` (`1.5`, `-0.5`).
10. PD7..PD29 `run`/`scripts` choices (the cheapest script that reaches the plant): a plant that needs `nsites > 1400` (PD10, PD10b, PD11) uses `fast`; the Equal and Less branches (PD17, PD18) use `fast`; the `owed` script is the only one that moves `active` (PD15, PD16); `weights` for PD25; `dt` for PD26.

## Plants (`plantsd1.edits.mjs` `A`, `T`; runner `plantsd1.mjs`)

Mechanism as `plantsdraw.mjs`: a copy of `src/`, whitespace-tolerant anchors that must match exactly once (checked first, in the runner, with the paren balance of the edited file), `build.sh` on the copy, `gated1.mjs --wasm` with the plant's `--run` and `--scripts`, CAUGHT iff exit non-zero, every `red` leaf printed FAIL and every `green` leaf did not. The control (unplanted copy) runs first and must have no red leaf; its script list leaves out `weights` (the only script with a refused build) so the `refusals` disagreement does not stop it; after the lead's ruling add `weights` back.
The 32 fragment edits were checked offline (anchor count 1, balance unchanged) by a separate read-only script; no plant was built or run.

| plant | anchor (function in `c8_scene_d1.wat`) | red |
|---|---|---|
| PD1 | `(return (local.get $ks) (local.get $kc))` in `$l1_sincos` (`b0_loop1.wat`): cos at 0.72 returns `...E6` | DD2, DD2b |
| PD2 | `$d1_sub` axis 1, the `o[2]` store | DD1 |
| PD3 | `$d1_step` r = 1 branch (three-line anchor) | DD1 |
| PD4 | `$d1_sub`, the `cur` flip at its end | DD1 |
| PD5 | `$d1_step`, the `cycle` select | DD1 (standalone, `plain`) |
| PD6 | `$d1_bp`, `z` | DD3, DD2b, DD4, DD5 (DB1 would be red: OWED) |
| PD7 | `$d1_sec_cloud`, `$half` | DD3, DD4 |
| PD8 | `$d1_sec_cloud`, `$sum` | DD3 |
| PD9 | `$d1_sec_cloud`, alpha | DD3 |
| PD10 | `$d1_sec_cloud`, `v < cull` as `v > cull` (a site equal to `cull` drops) | DD3 (`site_at_cull` is true in the pins) |
| PD10b | same line, `cull * 1.0000000000000002` | DD3 (`site_in_gap` is true) |
| PD11 | `$d1_select`, `k = 1400` | DD3 |
| PD12 | `$d1_sec_shell`, corner x for `sg = -1` | DD3, DD4 (the `t = 0` prev block) |
| PD13 | `$d1_bp`, smoothstep | DD2b, DD3 |
| PD14 | `$d1_sec_braid`, `u1`'s `0.01` | DD3 |
| PD15 | `d1_draw_build`, the 1.3 constant | DD4 |
| PD16 | `d1_draw_build`, `active` | DD4 (`owed`) |
| PD17 | `$d1_lerp` | DD4 |
| PD18 | `$d1_ease_cloud`, Less branch `1.0 - s` | DD4 |
| PD19 | `$d1_xs`, third xorshift step | DD4 |
| PD20 | `$d1_vacuum`, the fourth and fifth `next()` swapped | DD4 |
| PD21 | `$d1_ring`, `a1` | DD4 |
| PD22 | `$d1_ring`, `sn1` and `cs1` by a short series | DD4 |
| PD23 | `d1_draw_build`, the edge width | DD4 |
| PD24 | `$d1_settings`, `origin[1]` | DD4 (settings), not DD5 |
| PD25 | `d1_draw_build`, `p3`'s second factor | DD4 (`weights`) |
| PD26 | `d1_frame`, the `min(.., 0.99)` | DD7 (`dt`) |
| PD27 | `d1_frame`, idle cap | DD7 (independent block) |
| PD28 | `$d1_ensure`, late cap | DD7, DD4 (`cold`) |
| PD29 | `$d1_take`, restart at 16 | DD7, DD1 (`fast`) |
| PD30, PD31, PD32 | the Rust (`grid.rs` lines 181, 849, 108 in this tree; the spec says 178, 809, 108) | OWED: need `cargo run --release --example pind1` on the edited Rust into a scratch pins file, then `gated1.mjs --pins`; the runner pre-checks each Rust anchor occurs once and prints the procedure. PD30 wants DD2b red and DD3 to DD5 green; PD31 and PD32 are recorded either way |
| PD33 | `(memory (export "memory") 900 900)` in `00_memory.wat`: an import before it | DD10 |
| PD34 | `d1_draw_build`, `(call $d1_ensure)`: a `memory.grow` before it | DD10 (decoder) |
| PD35 | the DB1 harness plus a Rust screen-tile mark | OWED (DB1) |

Plant notes: PD1 changes the shared `$l1_sincos`, so it also reddens `gatel1.mjs` and every earlier tier that uses it (as the spec means: "the shared routine differs on one side"); the gate reaches it through DD2 and DD2b. PD3's anchor is a three-line token sequence ending at `... (i32.const 1)))`; the trailing `)` stays outside the anchor so the edit is balanced. PD13's replacement leaves one `)` open on purpose, as its anchor does.


After the first plant run: PD11 is OWED (no pinned state shows rank 1399 against 1400; the referee must pin a poked-cells script, stated in `A.PD11.owed`). PD12 is now `+reach` for every corner (the old edit was an equivalent mutant). PD13's red column is DD2b only (the f32 packing absorbs a one-ulp change of `w`). PD26 and PD28 do not name DD1 green: a cadence fault changes which frames step, so the walk digest moves too.
