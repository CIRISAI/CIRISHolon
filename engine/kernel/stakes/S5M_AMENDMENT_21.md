## Amendment 21, S5m before its first build: the ground, the guard, and the slab tiled 3 × 3 on a larger memory (2026-12-22)

**The word.** The research lead's, 2026-12-22: "Update campaigns and push everything, then proceed please, go
autonomous from here, should be viable and a short path to the water cube on the walk". This amendment is the
session's under that word. Its stake is `engine/SCAFFOLD.md` §15.7; the two are committed alone, before any S5m
line of the referee, the pins or the kernel exists.

**What was seen** before it: `S5R_RESULTS.md`, and the scratch read of `s5r_runs/level2_scratch/` (a referee
patch kept out of the tree: the object's far mass and its rest, the guard, scene 6, a moving frame). No S5m
gate, pin or kernel line has run.

1. **Two modules from one text.** `src_s5/99_water5.wat` names every size that depends on the molecule count
   by a global of its memory fragment: `$N_MAX` (molecules), `$SITE_BYTES` (`72·N_MAX`: R5, V5, F5, RELV5, VB5),
   `$MOL_BYTES` (`32·N_MAX`), `$ELEM_BYTES` (`32·CELLS_MAX`), `$CELLS_MAX` (`4·ncx·ncx` at the largest
   partition), `$CAND_BYTES` (`48·N_MAX`), `$IDX_BYTES` (`4·N_MAX`: ORDER5, DEG5, MTYPE5) and `$MARK_BYTES`
   (`52·(4·N_MAX + 64)`). `src_s5/00_memory.wat` gives them S5a's values (144, 10368, 4608, 1152, 36, 6912,
   576, 33280): `kernel_s5.wasm` keeps its memory `489 489`, every base and every byte count it has.
   `src_s5m/00_memory.wat` is the mesh module's memory fragment, hand-written: memory `503 503`; `$HEAD0` 0 and
   `$LEDGER` 0x10000 as S5's; the tables where the generated fragments write them (`$CONST5` 0x1E60000,
   `$SPECIES5`, `$TERM5`, `$SCENE0`, `$SCENE1`, `$MOLTYPE5` 0x1E8F900); and above 0x1E90000, in this order,
   `$R5` 0x1E90000, `$V5` 0x1EA7000, `$F5` 0x1EBE000, `$RELV5` 0x1ED5000, `$VB5` 0x1EEC000 (0x17000 each),
   `$MOL5` 0x1F03000, `$ELEM5` 0x1F0E000, `$CAND5` 0x1F11000, `$ORDER5` 0x1F21000, `$ROW5` 0x1F23000, `$DEG5`
   0x1F24000, `$MTYPE5` 0x1F26000, `$SCR5` 0x1F28000, `$MARKS5` 0x1F29000, ending at 0x1F6C000; `N_MAX` 1296
   and `CELLS_MAX` 324. `build_s5m.sh` builds `kernel_s5m.wasm` from that fragment, `99_water5.wat`,
   `9a_table5.wat` and `9b_table5b.wat`; it holds no S0 to S4 text. With `n5 ≤ 144` every export of the mesh
   module does what `kernel_s5.wasm`'s does, to the bit.

2. **The header.** `guard5`, f64 at 936; `jg5`, three f64 at 944, 952, 960. S5's header is bytes 640 to 968;
   `m_boot` and `m_init`'s clear zero the 328 bytes from 640 (`m_init`'s keeps `init_refusals5`).

3. **Scene 6.** `m_init_m(scene, fnv) → i32` (export): refused (`init_refusals5 + 1`, return 0, nothing else
   changed) unless `scene = 6`, `N_MAX ≥ 1296`, `fnv` is SCENE1's digest, and neither the tables nor type row 0
   is refused; otherwise §4's start on these data, and 1. `n5 = 1296`; `side5 = 3.0·side_1`, `side_1`, the
   floor and the ceiling SCENE1's; every molecule of type 0. Molecule `m` takes SCENE1's row `m mod 144`: its
   nine coordinates are SHAKEn as scene 1's, and then each site below its `nsites` takes
   `x = x + f64(t mod 3)·s`, `y = y + f64(t div 3)·s` with `t = m div 144` and `s = side5 / 3.0`. The rest of
   §4 (the first force pass, the velocities from `cv` and `om`, the energies, `p0`) follows on those sites.
   The partition has `ncx` cells across: 9 when `scene5 = 6` and 3 otherwise. §5's close reads
   `E = side5 / f64(ncx)`, clamps `ix` and `iy` to `[0, ncx − 1]`, numbers a cell
   `c = (iz·ncx + iy)·ncx + ix`, and visits the cells `0` to `4·ncx·ncx − 1`. `m_use_alloc` on scene 6 is not
   offered: no script calls it and no gate reads it.

4. **Rule 3, the ground.** `m_set_rule(k)`: `rule5 ← k` when `k` is 1, 2 or 3, and 0 for any other; it also
   sets `guard5` and the three `jg5` to 0.0; under a frame −1 and no change, as before. Under rule 3 a framed
   step is Amendment 18 item 2's with rule 2's pair kind (item 3 there) and these changes:
   - *Step 2.* Only if a molecule is coarse: over the coarse molecules ascending, each one's sites ascending
     below its `nsites`, `F_c = F_c + (F5[s][c] + 0.0)` per axis from 0.0; then `jg5_c = jg5_c + (F_c · dt)`.
     No `V5` and no `R5` of a coarse site is written. The pass over the molecules passes over every coarse
     molecule.
   - *Step 3.* A coarse molecule: nothing.
   - *The force pass.* A pair of two molecules that are coarse now and were coarse at the last pass is not
     visited and `skip5` does not count it: under rule 3 `skip5` counts the Out pairs alone. Every other pair
     is visited in the order `i < j` and takes its kind, its counts and its arithmetic unchanged.
   The kernel leaves a pair of two molecules at rest untested for distance: it never changes and never
   accumulates. `Mirror` tests every pair and keeps the count the kernel does not (`skip_shadow`, referee
   only).

5. **The guard.** `m_set_guard(g) → i32` (export): −1 and no change if `framed5 ≠ 0`, or `rule5 < 2`, or not
   `g > 0.0`; otherwise `guard5 ← g` and 0. `m_guard() → f64` returns `guard5`; `m_ground(c) → f64` returns
   `jg5_c` for `c` 0, 1, 2 and 0.0 for any other. In §5's refresh, with `rule5 ≥ 2` and `guard5 > 0.0`, a
   composite that is not wanted fine and is not coarse is coarsened when it is an element (as before) or when
   it is a molecule in no element with no site inside the widened box: §5's box test with
   `fhalf + guard5` in place of `fhalf`, the sum formed once a refresh. A molecule handed up alone is a
   composite of one: the coarsen's arithmetic at one member, its row's price 1.0 a molecule as before. In
   §5's close an element is born only if every molecule of its cell has `dwell ≥ DWELL5`, `grp = −1` and
   `coarse = 0`. Under rules 0 and 1, and under rule 2 with `guard5 = 0.0`, a coarse molecule is in an element,
   so the added condition changes no birth there.

6. **The scripts** (`gate5m.mjs` and `pin5m.rs` run the same; a fresh module instance before each; S is
   `kernel_s5.wasm`, M is `kernel_s5m.wasm`).
   - **fence5m** (S and M): `fence5`'s calls with `m_set_rule(3)` after `m_init(2, 0)`. Pinned after every
     call that returns as `fence5`, with `m_rule`, `m_work` and the three `m_ground`; at the end the ledger.
   - **lone5** (S and M): `m_boot`; `m_init(2, 0)`; `m_set_guard(1.0)`, which returns −1; `m_set_rule(3)`;
     `m_set_guard(1.0)`; `m_set_frame(7.2, 9.0, 0.0, 3.0)`; `m_frame(1)`; `m_set_frame(7.2, 9.0, 0.0, 1.5)`;
     `m_frame(1)`; `m_set_frame(7.2, 18.3, 0.0, 1.0)`; `m_frame(1)`; `m_set_frame(7.2, 9.0, 0.0, 5.0)`;
     `m_frame(1)`; `m_set_frame(0.0, 0.0, 0.0, +∞)`; `m_frame(1)`. Pinned as `fence5m`, with `m_guard`.
   - **rest5(p)**, `p` = 1, 2 (S and M): `rescue5(3, p)`: Amendment 18 item 4's calls with rule 3 and no
     guard. Pinned as `rescue5`, with the three `m_ground` after every frame.
   - **free6** and **floor6** (M): `free5` and `floor5` with `m_init_m(6, fnv1)` in place of `m_init`.
   - **mesh6(p)**, `p` = 1, 2 (M): `m_boot`; `m_init_m(6, fnv1)`; `m_set_rule(3)`; `m_set_guard(side5/9.0)`;
     `m_set_frame(cx, cy, cz, 0.25·s)`, `s = side5/3.0`, `cz` the f64 mean of the 1,296 oxygen `z` (left to
     right, divided by 1296.0), `(cx, cy)` = `(1.5·s, 1.5·s)` for `p = 1` and `(1.25·s, 1.75·s)` for `p = 2`;
     then `rescue5`'s calls from its 512 frames on. Pinned as `rest5`, the ratio against `free6`.
   - **walk6** (M): `mesh6(1)` with, before frame `f` = 0 to 511, `m_set_frame(cx + f64(f)·(s/512.0), cy, cz,
     0.25·s)`. Pinned as `mesh6`; the ratio is not read.
   - **far6(p)**, `p` = 1, 2 (M): `mesh6(p)` with, after frame 16 and its drain, 0.25 added to the `x` of
     every site of every molecule of the far set: the molecules whose oxygen's minimum image from
     `(cx, cy)` has `|dx|` or `|dy|` above `0.25·s + 2.0·(side5/9.0) + R_MOL`, taken at that moment. The gate
     writes the sums into memory and `Mirror::lift_far` does the same. Pinned as `mesh6`, with the far set's
     count and FNV-1a of its indices, and after every frame FNV-1a over `R5` and `V5` of the molecules outside
     the far set, ascending.
   - On M also, against `pins5r.json`: `fence5r(1)`, `fence5r(2)` and the first 64 frames of `rescue5(2, 1)`.

7. **The readings of L3 and L4** (the gate's, before and after each of the 64 single steps that end `rest5`,
   `mesh6` and `walk6`; the second also after every `m_frame` of `fence5m` and `lone5`).
   - *At rest.* Every site of a molecule coarse before and after a step holds its `R5` and `V5` by bits
     across the step.
   - *Whole or not at all.* The members of an element are all coarse or all fine. Under a guard, no molecule
     that is fine and in no element has every site outside the widened box; the gate forms the test with
     §5's operations.
   - *The impulse.* The gate reads `F5` and the flags before a step and forms item 4's sum and product; the
     three `m_ground` after the step equal `jg5 + (F·dt)` by bits, `jg5` read before the step. Each window
     starts with at least one coarse molecule and the sum is not zero on every axis.

8. **The referee's readings** (`Mirror` only).
   - Amendment 18 item 6's records and `B`, kept under rule 3 as under rule 2. Under rule 3 the referee also
     asserts that every returned pair has `u_in = u_out` by bits, and that every site coarse before and after
     a step is unmoved.
   - *The shadow of the walk.* At every force pass under rule 3: every pair inside `R_MOL` that is not a
     Skip has a molecule that is fine now or was fine at the last pass; `skip_shadow` counts the Skips.
   - *The far mass* (the read of L0 only; no kernel state): rule 2's object with `M + mfar` as its mass and
     `P_c + mfar·vfar_c` as its momentum, `vfar` the sum of its `dv` from 0.0. `mfar` is the cube's,
     `3.34e37 · 18.0154`.
   - *The reach.* Over every force pass of `mesh6`, `walk6` and `far6`: the largest `|dx|` and `|dy|` of a
     fine molecule's oxygen from the frame's centre by the minimum image, and the largest of a molecule in a
     pair that is evaluated.
   - The readings of R5 (Amendment 18 item 6's last entry), and beside them: the fine molecules' count, mean
     and most, over frames 4 to 512; the coarse molecules with a pair evaluated, mean and most; the molecules
     ever fine after frame 3.

9. **The files.** `Mirror` in `crates/holon-kernel-ref/src/water5.rs`; the scripts in `src/water5m.rs`;
   `examples/pin5m.rs` writes `kernel/pins5m.json`, its shape in `kernel/PINS5M_SHAPE.md`; L0 is
   `tests/kernel5m_ref.rs`; the gate is `kernel/gate5m.mjs` and the plants `kernel/plants5m.mjs`.
   `src_s5/99_water5.wat` changes in its sizes, in `$m_start` and the close (scene 6 and `ncx`), in the
   refresh (the guard), in `$m_step` and `$m_forces` (rule 3 and its walk) and in `m_set_rule`, and gains
   `m_init_m`, `m_set_guard`, `m_guard` and `m_ground`. `src_s5/00_memory.wat` gains the size globals and
   names the header fields. No region is added to S5's module.

10. **The gates, the plants and the branches** are §15.7's. A plant's list is read on `gate5m.mjs`; S5a's,
    S5b's and S5r's gate and plant files are run whole for L2. Red gates follow this file's rule: no staked
    read is taken, and a fault in a gate or an underived bar is fixed by an amendment committed alone before
    the rerun, saying what was already seen.
