# S5m results: the element of elements on the ground, and the slab tiled 3 × 3

Stake: `engine/SCAFFOLD.md` §15.7; contract `SPEC_S5.md` Amendment 21 as Amendments 22 to 25 settle it. Two modules are built from one hand-written text, `src_s5/99_water5.wat`: `engine/kernel/kernel_s5.wasm` (`build_s5.sh`; 171,889 bytes, sha256 `aa11f17690de17d019ddaebc31c1739ad75751a313556f96674eed7830aa1e55`, 0 imports, 489 pages, room for 144 molecules) and the mesh module `engine/kernel/kernel_s5m.wasm` (`build_s5m.sh`, on `src_s5m/00_memory.wat`; 66,207 bytes, sha256 `115ccdf0dee7a1a0d64a13d37843a6999ece8bf6c6777730e2fa78298f9080af`, 0 imports, 503 pages, room for 1,296). S5r's module, `b1769a4f61f446a0f601a9f836adb4b018b910bbcd2cbf3b99a7988315a84da9` (170,118 bytes), is kept under that name in `s5r_runs/`. The referee is `Mirror` (`crates/holon-kernel-ref/src/water5.rs`, the scripts in `src/water5m.rs`); its pins are `pins5m.json`, held by `pins5m.sha256`. Logs: `s5m_runs/`.

## The finding

**Level 2 stands on the ground.** Nine slabs, 1,296 molecules. The coarse set is at rest as one object of the cube's mass (rule 3), and a molecule in no element is handed up alone one cell edge beyond the box (the guard). The framed liquid runs its 512 frames at both positions of the frame and under a frame that walks one slab side. Every pair that left the force pass returned with the energy it left with, by bits. Nothing beyond 24.993 Å of the frame's centre enters an evaluation: 269 and 250 molecules moved by 0.25 Å change no bit outside themselves from frame 17 to the end. A framed step costs 1.167, 1.150 and 1.320 ms in the three runs against `WaterMd`'s 5.200, 5.284 and 5.309 ms on the same 1,296 molecules.

**The price one level up is the slab's.** M5's ratio at 16 frames reads 0.5481 and 0.4426 on nine slabs, against `free6`, and 0.5444 and 0.4417 on one slab under the same law, against `free5`: 1.0068 and 1.0020 times the slab's. Both are under 1.0, which is L5. The floor over the same molecules reads 2.8e-12.

**The kernel equals the referee by bits** after 7,277 calls: the mesh module after 5,593 and `kernel_s5.wasm` after 1,684, and the mesh module reprints S5r's pins after 82. Nine gates are green on three runs with every gate line and read line equal but L10's two; 22 of 22 plants are caught. S5a's eight gates, S5b's six and S5r's six read green on the new `kernel_s5.wasm` with their pins unmoved, and 36 of 36, 12 of 12 and 12 of 12 of their plants are caught on the new source.

**The five framed runs** (`rest5(p)`: rule 3 on the slab, no guard; `mesh6(p)`: rule 3 on nine slabs with the guard, the frame in the middle copy; `walk6`: `mesh6(1)` with the frame's centre moved one slab side in x over the 512 frames, 0.0364 Å a frame; positions 1 and 2 and the half-width are S5r's):

| reading | `rest5(1)` | `rest5(2)` | `mesh6(1)` | `mesh6(2)` | `walk6` |
|---|---|---|---|---|---|
| molecules in memory | 144 | 144 | 1,296 | 1,296 | 1,296 |
| molecules wholly inside at the start, `\|S\|` | 18 | 20 | 18 | 20 | 18 |
| ratio at 16 frames | 0.5444 | 0.4417 | 0.5481 | 0.4426 | 0.5492 |
| at 32 | 0.8621 | 0.7693 | 0.8629 | 0.8103 | 0.8356 |
| at 64 | 0.9252 | 1.0114 | 0.9523 | 0.8818 | 0.9956 |
| at 128 | 0.9805 | 0.9505 | 1.0778 | 0.9176 | 1.0271 |
| at 256 | 1.0282 | 1.0154 | 1.0208 | 1.0012 | 1.0431 |
| at 512 | 1.1132 | 0.9555 | 1.0311 | 1.0469 | 1.0394 |
| first frame at 1.0 | 180 | 58 | 88 | 255 | 57 |
| fine molecules over frames 4 to 512: mean, most | 38.6, 117 | 51.4, 111 | 82.5, 180 | 85.9, 166 | 67.2, 182 |
| coarse molecules with a pair evaluated: mean, most | 105.4, 111 | 92.6, 97 | 393.1, 404 | 336.7, 366 | 302.5, 376 |
| molecules ever fine after frame 3 | 117 | 111 | 180 | 166 | 227 |
| share of pairs inside `R_MOL` not visited | 0.5279 | 0.4140 | 0.8869 | 0.8952 | 0.9124 |
| transitions | 111 | 97 | 1,221 | 1,217 | 1,609 |
| true energy change at 512 frames (kJ/mol) | −7.420473 | −8.731852 | −23.169274 | −25.425204 | −8.557063 |
| its least and most over the frames | −23.773708, +4.774582 | −17.539516, +7.901638 | −44.947462, −15.461558 | −48.350430, −10.414406 | −44.947462, −0.412099 |
| after the frame is opened | −6.421474 | −4.056838 | −34.960316 | −19.607674 | −8.765317 |
| `\|m_work\|` with everything refined (kJ/mol) | 1.364e-12 | 4.547e-13 | 7.276e-11 | 5.093e-11 | 7.276e-12 |
| `B` (kJ/mol) | 8.333e-6 | 6.497e-6 | 3.845e-4 | 3.905e-4 | 3.997e-4 |
| pairs returned, of those that left | 1,907 of 1,907 | 1,532 of 1,532 | 27,224 of 27,224 | 27,343 of 27,343 | 33,742 of 33,742 |
| sum of `\|u_in − u_out\|` (kJ/mol) | 0 | 0 | 0 | 0 | 0 |
| longest a pair was out (steps) | 4,136 | 4,136 | 4,160 | 4,160 | 4,160 |
| smallest O-O: coarse and coarse (Å) | 2.546 | 2.498 | 2.610 | 2.501 | 2.546 |
| coarse and fine | 2.449 | 2.441 | 2.413 | 2.444 | 2.445 |
| fine and fine | 2.443 | 2.473 | 2.446 | 2.464 | 2.450 |
| fine molecules' temperature, frames 17 to 512 (K) | 290.91 | 297.36 | 276.16 | 296.62 | 294.12 |
| temperature of the true kinetic energy (K) | 304.97 | 311.52 | 299.52 | 294.90 | 299.01 |
| molecules wholly inside the box, mean | 16.3 | 17.9 | 13.2 | 15.6 | 17.2 |
| coarse molecules before the 64 single steps | 111 | 97 | 1,221 | 1,217 | 1,247 |
| reach from frame 17: a fine molecule's oxygen (Å) | 9.315 | 8.781 | 11.723 | 11.663 | 11.807 |
| a molecule in an evaluated pair (Å) | 9.315 | 9.297 | 19.145 | 18.982 | 19.451 |
| the ground's impulse after 512 frames, x, y, z (kJ/mol/Å ps) | +6.447, −1.243, +1.085 | −8.393, +4.946, +10.258 | −3.883, +2.886, +20.418 | +17.137, +8.622, +34.563 | +41.471, +1.767, +34.325 |
| largest change of `Σ mass·V5 + ACCEL·jg5`, x and y (amu Å/ps) | 1.347e-8, 9.649e-9 | 1.336e-8, 1.119e-8 | 9.736e-8, 2.813e-8 | 2.904e-8, 6.192e-8 | 9.959e-8, 4.865e-8 |

The ratio is M5's: the rms distance of the molecules of `S` from where the unframed run has them, over the unframed run's own rms displacement. The unframed runs: `free5` changes its energy by −10.573365 kJ/mol over the 512 frames and reads 294.39 K over frames 17 to 512; `free6` starts at −30,435.442033 kJ/mol, changes by −79.518177 and reads 296.72 K; `floor6`, the same run with one coordinate moved by `1e-10` Å, changes by −92.623736 and reads 296.14 K. The floor's ratio over `mesh6`'s molecules reads 2.80e-12, 2.01e-10, 1.97e-6, 0.282, 0.638 and 0.976 at frames 16, 32, 64, 128, 256 and 512 at the first position and 2.75e-12, 3.97e-10, 1.93e-6, 0.288, 0.814 and 0.957 at the second, and reaches 1.0 in no frame. On the slab a frame meets its own images (half the side is 9.32 Å), so `rest5`'s reach is the slab's.

**The horizon (L5b: pinned, nothing gated).** The ratio first reaches 1.0 in frames 88 and 255 on nine slabs, 180 and 58 on the slab, and 57 under the walking frame.

**The ground is rule 2 at the cube's mass** (L0 (d), the referee). Rule 2 with a far mass of `6.0171e38` amu gives rule 3's state digest after each of 512 frames at both positions on the slab and at the first on nine slabs with the guard; its object ends at `1.827e-36` and `2.503e-36` Å/ps. With a far mass of 8 slabs the digests part at frame 4 and the object ends at 0.0637 Å/ps.

**Rest is exact** (L3, L4). Over 448 single steps, 262,494 molecule-steps coarse before and after hold their `R5` and `V5` by bits. No element has coarse and fine members at 477 readings, 12,364 elements. Under the guard none of 11,175 fine molecules in no element has every site outside the widened box, at 202 readings. The three `m_ground` after a step equal the gate's own `jg5 + (F·dt)` by bits at all 448 steps, `F` the gate's sum of the coarse sites' forces before the step.

**The fence and the lone molecule, by hand and by the kernel**, on both modules. `fence5m`: rows `q1 = −1.1721287511333` and `−U = −2.4162626807303` at `t = 33`, `q2 = +1.1721287511333` and `+U′ = +2.4162626807303` at `t = 41`, `U′ = U` by bits where S5r's rule 2 reads `…7304`; refusals 0, 0, 0, 8, 8, 16, 16, 24, 24; fine 48 and skip 1; `|m_work|` 0.0 against `B` 3.298e-11 kJ/mol; the three `m_ground` 0.0 at every call. Over steps 34 to 40, taken one at a time on a second instance, no word of `R5` or `V5` of either molecule changes, and `R5` holds through step 41, the refine's. `lone5`: rows at `t` 9, 17, 17, 25, 25: `q1 = −0.0535238888843`, `q2 = −0.1965663068146`, `−U = −3.2171908162444`, `q3 = +0.2500901956989`, `+U = +3.2171908162444`, the same `U` by bits; `m_ground(0)` 0.0 after frame 1, 6.965861e-2 after frame 2 and 7.929079e-2 after frame 3, held by bits after frames 4 and 5; `|m_work|` 4.441e-16 against `B` 3.565e-11. The stake counted the stamps, the refusals and the counts before the run.

**Beyond the reach nothing enters** (L7). `far6(p)` is `mesh6(p)` with every molecule farther than `fhalf + 2·E + R_MOL` = 24.993 Å from the centre in x or y, 269 and 250 molecules, moved 0.25 Å in x after frame 16 and put back before the box opens. Outside the set the digest of `R5` and `V5`, `m_work`, the drained rows, `m_fine`, `m_transitions` and the three `m_ground` are equal by bits after each of frames 17 to 512, each of the 64 single steps and the last step, while the whole-state digests differ. The referee's reach over the 4,032 force passes from frame 17 is 19.145 and 18.982 Å.

**The cost** (L10, staked). `mesh6(1)` over frames 17 to 48 on the mesh module against `WaterMd` on the same 1,296 molecules over 256 steps after 128, five processes of each in turn, the medians: 1.1669 against 5.2004 ms a step, 1.1502 against 5.2840, and 1.3200 against 5.3087: `WaterMd`'s step is 4.46, 4.59 and 4.02 times the mesh's.

**The branch is (h).** Every gate is green: level 2 stands on the ground. Above the reach a level is a record that enters no evaluation; the readings are banked; the next stake carries the records themselves (campaign 149's totals and campaign 150's certificate across a re-root).

## Branches, in the order of `SCAFFOLD.md` §15.7

| branch | condition | read |
|---|---|---|
| (a) | L0 red | **fired at the referee's first run** on L0 (b), a fault of the test's own record and no fault of `Mirror` (Amendment 23 item 1). The branch reads "fixed before any S5m pin is written": `pins5m.json` had been written in that run, from `Mirror` alone; the fix changed the test's record, and `pin5m` writes the same file since (`pins5m.sha256`). Five tests pass |
| (b) | L0 green and L1, L2 or L9 red | not met |
| (c) | L3, L4 or L6 red on `fence5m` or `lone5` | not met |
| (d) | the fences green and L6 red in the liquid | not met |
| (e) | L3, L4 and L6 green and L5 a MISS | not met |
| (f) | L7 red with the rest green | not met |
| (g) | every gate green but L10 | not met |
| (h) | every gate green | **met** |

## Gates

### The referee

`cargo test --release -p holon-kernel-ref --test kernel5m_ref -- --nocapture --test-threads=1` (`s5m_runs/l0_kernel5m_ref_release.log`): 5 passed, 0 failed.

- L0 (a): `pins5.json`, `pins5b.json`, `pins5b_h.json`, `pins5r.json` and the two generated tables, written again by the changed referee, are byte-unchanged (1,375,558 bytes).
- L0 (b): scene 6 unframed is `WaterMd::from_sites` handed the scene's bits, by bits after the init and over 64 steps: `r`, `v`, the site forces, `epot`, `ekin`. The record's second projection moved a site by at most `1.678e-13` Å (Amendment 23 item 1).
- L0 (c): rule 3 with `half = +∞` gives the unframed run's `R5` and `V5` by bits over 64 steps: scene 1, scene 6, scene 6 with the guard.
- L0 (d): the paragraph under the finding.
- L0 (e), (f): in every script no site at rest moved, every returned pair has `u_in = u_out` by bits and the minimum image it left with, no pair entered with no record and none is held at the close, and no pair was visited without a molecule fine now or at the last pass. Pairs visited: 6,493,584 and 8,164,866 on the slab, 14,295,315 and 13,210,923 on nine slabs, 11,051,281 under the walk.
- L0 (g): `m_set_guard` under a frame, under rule 0 or 1, or with a guard not above 0.0 returns −1 and changes nothing; `m_init_m(6, fnv1)` is refused where `N_MAX` is 144 and starts 1,296 molecules on the mesh module's memory.

`pin5m` (`s5m_runs/pin5m.log`) prints every script's readings and the digest of `pins5m.json`, `f9750b4f8b56287cbfb0e29885b8dba8d4f6b99cfd971f5839833fa99d1498a4`.

### The kernel gates (`gate5m.mjs`; `s5m_runs/gate5m_run1.log`, `gate5m_run2.log` and `gate5m_run3.log`, exit 0, 9 of 9 each)

| gate | result | numbers |
|---|---|---|
| L1 bits | **PASS** | the mesh module equals `Mirror`'s pins after 5,593 calls (`refuse6`, `fence5m`, `lone5`, `free5`, `rest5(1)`, `rest5(2)`, `free6`, `floor6`, `mesh6(1)`, `mesh6(2)`, `walk6`, `far6(1)`, `far6(2)`: a framed run is 512 frames, 64 single steps and the last step) and `kernel_s5.wasm` after 1,684 (`refuse6`, `fence5m`, `lone5`, `free5`, `rest5(1)`, `rest5(2)`); the mesh module reprints `pins5r.json` after 82 calls (`fence5r(1)`, `fence5r(2)` and the first 64 frames of `rescue5(2, 1)`); `ratio0`, formed from the gate's own `floor6` and `free6`, equals the pins at every frame of the five scene-6 runs |
| L2 nothing moved | **PASS** | on `kernel_s5.wasm`, inside every `gate5m.mjs` run: `gate5.mjs` 8 of 8, `gate5b.mjs` 6 of 6, `gate5r.mjs` 6 of 6, against `pins5.sha256`'s unmoved pins. The three plant files on the new source, run apart: `plants5.mjs` 36 of 36 (`plants5_run2.log`; 35 of 36 before Amendment 25 item 2, `plants5_run1.log`), `plants5b.mjs` 12 of 12, `plants5r.mjs` 12 of 12. S5a's joined-kernel half of M9 (`gate5_m9.sh`, `gate5_m9.log`): the fork base held, 10 of 10 gate and plant runs exit 0 |
| L3 at rest, whole or not at all | **PASS** | the paragraph "Rest is exact", and the fence's steps 34 to 41 |
| L4 the ground's impulse | **PASS** | 448 single steps by bits; at the first step of each window a molecule is coarse and no component of the sum is 0.0, and 0 of the 448 steps hold a zero on an axis; `fence5m` and `lone5` as above |
| L5 the price one level up | **PASS** | 0.5481 and 0.4426, under 1.0; over `rest5`'s 1.0068 and 1.0020; the three ratios pinned by bits |
| L5b the horizon | pinned | the table; nothing gated |
| L6 the frame returns what it borrowed | **PASS** | the fences as above on both modules. `rest5(p)` on both modules, `mesh6(p)`, `walk6`, `far6(p)`: each returns from 512 `m_frame(1)`; `m_work` equals the left-to-right sum of every drained row's quantity by bits; `ledger_count` is 0, 0, 2, 0 and 0 over the 64 single steps, at most `2·E` in each; after the frame is opened and one step taken no molecule is coarse and `\|m_work\|` is the table's against the table's `B` |
| L7 beyond the reach nothing enters | **PASS** | the paragraph under the finding; far sets of 269 and 250, each at least 100; reach 19.145 and 18.982 Å under 24.993 |
| L9 regime | **PASS** | `kernel_s5.wasm`: imports 0; memory 489 pages at all 14 reads; 21 of 21 bases by name equal the contract's; the validator's flags pass; 55 regions pairwise disjoint inside `[0, 0x1E90000)`; the header ends at 968, under `CELLS` at 4096. `kernel_s5m.wasm`: imports 0; memory 503 pages at all 34 reads; 22 of 22 bases; 20 regions pairwise disjoint inside `[0, 0x1F70000)`; the header ends at 968, under `LEDGER` at 65536 |
| L10 cost | **PASS** | the three pairs of medians under the finding; the ten numbers of each run below |

The gate takes `B`, the pair counts and the reach from `pins5m.json`: the referee forms them in the run that wrote the pins.

### The runs, and what it took to read them

1. Amendment 22 (`80b2cc11`), before any S5m script ran: four faults of the stake's own text, found while the referee was built (`far6` puts its far set back before the box opens; the reach is read from frame 17 on; the guard's reading is taken after a step; `m_set_rule(3)` in S5r's referee test), the script `refuse6`, and what the pins hold.
2. The referee's first run. Every script ran once and wrote `pins5m.json`; L0 ran once: (a), (c), (d), (e), (f) and (g) held and (b) was red at its first comparison, "after the init: R5 is not WaterMd's r". The test had built its record through `WaterMd::from_sites`, which projects the sites a second time. Amendment 23 (`984c055a`) hands the record the scene's bits and names the kernel's three link values in bytes no gate reads. L0 has been green since.
3. The kernel. `gate5m.mjs` ran twice with `--no-l2 --no-cost` before the staked read, on a first draft of the text and on the text as it stands: 7 of 7 each. A profile of the first draft read 35 % of a mesh step in the scans of a composite's members and 8 % in the travel of one molecule alone; Amendment 24 item 4's three texts answer it, each bit for bit the operations it replaces.
4. Amendment 24 (`92dbe505`), before the staked read: L10's protocol, the fence read by single steps, the gated first step of L4, the lanes' second molecule, the 22 plants' lists with their derivations, and L2's plants. **L10's sign was seen before its protocol was written**: the two quantities had been timed at 1.27 to 3.96 ms and 5.12 to 7.26 ms a step on a shared machine. The amendment says so, and its protocol picks no reading out of several that differ in sign.
5. The staked read, on the modules of `1c05733f`: runs 1 and 2, 9 of 9 each, equal line for line outside L10's read and report.
6. The plant files, once each. `plants5b.mjs` 12 of 12, `plants5r.mjs` 12 of 12, `plants5.mjs` 35 of 36, `plants5m.mjs` 20 of 22 (`plants5_run1.log`, `plants5m_run1.log`). Of the three not caught, one is S5a's "`MOL5` over `VB5`", which on S5m's text traps in the hand-over and turns M2 red outside its list; two are S5m's, under which `gate5m.mjs` ended on an uncaught error in one read line of L5 and printed no gate line. Amendment 25 (`8a695b3b`) makes that line print "unread" where its list is cut short, and gives the S5a plant's list M2 with its derivation.
7. After Amendment 25: `gate5m.mjs` whole, run 3, 9 of 9, equal to runs 1 and 2 line for line outside L10's two lines; `plants5.mjs` 36 of 36; `plants5m.mjs` 22 of 22.

### L10 cost, the numbers

- **Staked**, ms a step, five processes of each in turn. Run 1: the mesh 1.1329, 1.1876, 1.1669, 1.1538, 1.1896; `WaterMd` 5.7839, 5.3196, 5.1962, 5.2004, 5.1916. Run 2: 1.1548, 1.1161, 1.1502, 1.1152, 1.8992; 5.1517, 5.2840, 5.2374, 5.5391, 6.0194. Run 3: 1.1074, 2.0686, 1.2734, 1.7471, 1.3200; 5.1308, 5.2939, 6.4710, 6.2159, 5.3087. The mesh's largest of fifteen, 2.0686, is under `WaterMd`'s least, 5.1308.
- **The mesh module unframed on scene 6**, reported: 8 batches of 32 steps after 32, least and median 6.888 and 6.935, 6.946 and 10.867, 6.892 and 6.970 ms a step. It is above `WaterMd`'s 5.2. Unframed, the kernel's pass tests every pair of molecules, 839,160 on scene 6; `WaterMd` keeps a pair list. The framed step's median is 0.17 to 0.19 of the unframed step's least.
- **`kernel_s5.wasm` unframed on scene 1 beside S5r's module**, reported: 16 alternating batches of 200 steps of `m_advance` in one process after 400 steps each, the state digests equal. Least and median, µs a step: 503.8 and 515.9 against 488.1 and 500.7; 499.1 and 521.0 against 496.6 and 510.3; 499.5 and 518.3 against 487.0 and 506.3. The new module's least batch is 1.005 to 1.032 of S5r's.
- **Bytes.** `kernel_s5.wasm` 171,889: 1,771 over S5r's 170,118, under the stake's estimate of 3,000 to 6,000 (S5 code bodies 20,098; S5 data segments 39,430, unchanged). `kernel_s5m.wasm` 66,207, inside the estimate of 60,000 to 80,000 (S5 code bodies 19,753).
- **Whole scripts** in the gate, with its reads between the calls, run 1: `free6` 38.7 s and `floor6` 38.2 s for 4,096 unframed steps; `mesh6(1)` 6.3 s, `mesh6(2)` 5.7 s and `walk6` 5.3 s for 4,161 framed steps.

## Plants

`plants5m.mjs` (`s5m_runs/plants5m_run2.log`, exit 0): **22 of 22 caught**; each turns its first-named gate red and no gate outside its list (Amendment 24 item 5); 22 of 22 change a gate line or read line of the control. The control and every plant run `gate5m.mjs --no-l2 --no-cost`. The first run (`plants5m_run1.log`) read 20 of 22: under the two plants marked † the gate ended without a verdict (Amendment 25 item 1). The last four are the session's, added by Amendment 24 for the texts it added.

| plant | list | red | first reading that moves |
|---|---|---|---|
| rule 3's coarse sites moved by rule 2's `V dt` | L3; L1, L6, L7 | L1, L3, L6, L7 | at the first single step of `rest5(1)` molecule 0, coarse before and after, holds another `R5` word |
| rule 3's coarse sites kicked by rule 2's `dv`, positions held | L3; L1 | L1, L3 | the same molecule holds another `V5` word |
| the impulse summed without `dt` | L4; L1 | L1, L4 | `m_ground(0)` after the first single step of `rest5(1)` is `0x40a411d65fadf5e2` where the gate's `jg5 + (F·dt)` is `0x40a425af971b2031` |
| the impulse summed over every site, fine and coarse | L4; L1 | L1, L4 | `fence5m`'s `m_ground(0)` after its first frame reads `0x3c547ae147ae147a` where the pin holds 0.0 |
| `m_set_rule(3)` stores 2 | L3; L1, L4, L5, L6, L7 | L1, L3, L4, L6, L7 | `m_rule` reads 2 where the pin holds 3 |
| the guard's widened box read as the box | L6; L1, L4, L5 | L1, L4, L6 | `lone5`'s first row is stamped `t = 1` where the stake counts 9 |
| no molecule handed up alone | L6; L1, L7, L3, L4 | L1, L3, L4, L6, L7 | `lone5` drains no row where the stake counts five; transitions 0 for 4 |
| the widened box without its bound in y | L7; L1, L3, L4, L6 | L1, L3, L4, L6, L7 | outside the far set, after frame 17, `far6(1)`'s digest is `0x38b9162c7ceb0df0` and `mesh6(1)`'s `0x31a0dc08fab8a580` |
| a birth allowed in a cell that holds a coarse molecule | L1; L3, L6, L7 | L1, L3, L6 | `lone5`'s third `m_frame` returns 1 where the pin holds 2 |
| the walk: a row whose first molecule is at rest visits nothing | L1; L6, L5 | L1, L6 | `rest5(1)`'s state digest after frame 4 |
| the walk: "fine now or before" read as "fine now" | L6; L1 | L1, L6 | `fence5m`: skip 0 where the stake counts 1, the row `−U` at `t = 33` absent, `\|m_work\|` 2.416 kJ/mol over `B` 3.298e-11 |
| the walk: a row at rest visits its partners from the second on | L1; L5, L6 | L1, L6 | `rest5(1)`'s state digest after frame 4 |
| scene 6's copy moved by `(t div 3, t mod 3)` † | L1 | L1 | `free6`'s state digest after its first frame |
| the partition of scene 6 read with 3 cells across | L1; L5 | L1 | `mesh6(1)`'s state digest after frame 4 |
| the mesh module's `SITE_BYTES` left at S5's 10,368 | L1; L3, L4, L5, L6, L7 | L1, L3, L4, L5, L6, L7 | `free6` traps: "float unrepresentable in integer range" |
| the mesh module's `$F5` at `$RELV5`'s base | L9; L1, L4, L5, L6, L7 | L1, L4, L6, L9 | bases by name: `F5` `0x1ed5000` where the contract holds `0x1ebe000` |
| the fine molecules of a rule-3 frame not moved | L5; L1 | L1, L5 | the ratio at 16 frames reads 1.0000 at both positions |
| `m_init_m` not refused on S5's memory | L1 | L1 | `refuse6` on `kernel_s5.wasm` traps: "memory access out of bounds" |
| a row at rest: the second lane reads the molecule next in memory | L1; L5, L6, L7 | L1, L5, L6, L7 | `rest5(1)` halts in frame 13 and `rest5(2)` in frame 11, where the pins hold no halt |
| the pair row passes two molecules on the first lane's distance alone | L1; L3, L4, L5, L6, L7 | L1, L3, L4, L5, L6, L7 | `free5` traps on both modules: "float unrepresentable in integer range" |
| the travel's second lane travels again on its own turn † | L1; L5, L6 | L1 | `fence5m`'s state digest after its first frame; `free5`'s after its first |
| a composite's scan stops at its lowest member | L1; L3, L4, L5, L6, L7 | L1, L3, L4, L6 | `fence5m`'s marks digest after its second frame |

On S5m's source the earlier plant files read: `plants5.mjs` 36 of 36 (`plants5_run2.log`), `plants5b.mjs` 12 of 12 (`plants5b_run1.log`), `plants5r.mjs` 12 of 12 (`plants5r_run1.log`).

## Amendments made in this run, each committed alone before the run it governs

- Amendment 21 (`91540dad`, with `SCAFFOLD.md` §15.7), before any S5m line of the referee, the pins or the kernel: the stake's contract.
- Amendment 22 (`80b2cc11`), before any S5m script ran: four faults of the stake's own text, `refuse6`, the pins' contents.
- Amendment 23 (`984c055a`), after the referee's first run: L0 (b)'s record, and the kernel's links.
- Amendment 24 (`92dbe505`), after the kernel's first two bit runs and before the staked read: L10's protocol, three readings of the gate, the lanes' second molecule, the plants' lists.
- Amendment 25 (`8a695b3b`), after the plant files' first run: one read line of the gate, and one list of S5a's plants on the new text.

## What the session added, for the research lead's eye

The stake itself is the session's, written on the research lead's word of 2026-12-22, "go autonomous from here", and reviewed once by the session. Beyond it:

- Amendments 22 to 25, each the session's under the same word.
- In the kernel's text: the links of Amendment 23 item 2 (MOL5 @28, ELEM5 @8, the hop in DEG5's upper bits) and the three speed texts of Amendment 24 item 4. `Mirror` holds none of them and no pin moved.
- In the gate: L3 reads the fence a step at a time on a second instance; L4 gates the first step of each window; `ratio0` is formed from the kernel's own two unframed runs; L10 runs each program five times in turn.
- In the tree: the committed `kernel_s5.wasm` is S5m's build of the shared text and `kernel_s5m.wasm` is new; `pins5.sha256` and `pins5m.sha256` hold them; `ci-gates.sh` runs `pin5m`, the digests and `gate5m.mjs --no-l2 --no-cost`; `tools/regen_platform_files.sh` runs the same. Whether S5m ships is the research lead's ruling. The register holds the read as `kernel.water_ground` and the stake as `kernel.stake_s5m`, scored at (h); the stake and Amendments 21 to 25 are frozen files in `stakes/`, each its freeze commit's text (`stakes/check.sh`).

## Limits named

- **Every molecule is in memory.** The far field is at rest and enters no evaluation, and its 1,296 rows are still held. A composite carried without its members is the next stake.
- **The frame's walk is one slab side in 512 frames**, 1.82 Å/ps. No faster walk, and no walk across the scene's edge, is read.
- **L10's protocol was written after its sign was seen** (item 4 above).
- **L7 moves the far set by 0.25 Å in x.** It reads that the far bits enter nothing. What the liquid inside the reach loses by standing against molecules at rest is L5's ratio and is not L7's.
- **The fine region's temperature has no derived bar.** It reads 276.16 K at the first position on nine slabs and 290.91 to 297.36 K in the other four runs, against 294.39 and 296.72 K unframed.
- **`B` is far above the reading**: `|m_work|` is 5e-11 to 7e-11 kJ/mol on nine slabs and `B` 3.8e-4 to 4.0e-4; the bound's largest term is the returned pairs' (`b_ret`, 2.6e-4 to 2.7e-4). What that term bounds, the sum of `|u_in − u_out|`, is 0 under rule 3; the term stays in `B` as Amendment 18 forms it.
- **The true energy drifts in the unframed run too**: −79.52 kJ/mol over 512 frames on nine slabs and −10.57 on one, against −23.17, −25.43 and −8.56 framed.
- **Unframed, the mesh module's step is slower than `WaterMd`'s** on 1,296 molecules (6.9 against 5.2 ms): the pair search is every pair.
- **`kernel_s5.wasm` unframed on scene 1 reads 0.5 to 3.2 % above S5r's module** by the least batch. Its cause is not read.
- **The referee's readings in the gate's lines are the pins'.** Under a plant those lines still quote the unplanted referee.
- **Under two plants the gate once ended without a verdict** (Amendment 25 item 1). The plant file reads such a run as not caught.

## Not claimed

As the stake. A composite carried without its members. A certificate across a re-root, or anything at 1 km. A scene tiled in z: nine slabs are a film. A walk longer than one slab side, or the allocator on scene 6. The locality test across boundary families (RESPONSE-2) and the allocator's price a composite. That the fine region samples the unframed liquid. That the ratio's compounding from one slab to nine holds one level higher. That TIP3P is derived. Any horizon beyond 512 frames.

## Owed

1. The research lead's ruling on whether S5m ships, beside the rulings S5b and S5r wait on.
2. The next stake, on branch (h): the records themselves, campaign 149's totals and campaign 150's certificate across a re-root.
3. `SCAFFOLD.md` §15.7 stands as staked; Amendments 22 to 25 govern its scripts, L0 (b), L10's protocol and the plants' lists. Carrying them into §15.7's text is the research lead's word.
4. A second reader for the stake: its one review was the session's own.
5. A pair search for the unframed step on 1,296 molecules that keeps the `i < j` order, and the 0.5 to 3.2 % on scene 1: each a restake of the kernel's speed.
6. Campaign 151's two instruments that S5m does not build: RESPONSE-2 and the allocator's price.

## Replay

From `engine/`, with `wasm-tools` and Node on the path:

```
cargo run --release -p holon-kernel-ref --example pin5m
cargo run --release -p holon-kernel-ref --example pin5m -- --print
cargo test --release -p holon-kernel-ref --test kernel5m_ref -- --nocapture --test-threads=1
cd kernel
sha256sum -c pins5.sha256 pins5m.sha256
bash build_s5.sh && bash build_s5m.sh
node gate5m.mjs
node plants5m.mjs
node plants5.mjs
node plants5b.mjs
node plants5r.mjs
bash gate5_m9.sh
```

`gate5m.mjs` runs L2 (`gate5r.mjs --no-cost` on `kernel_s5.wasm`) and L10 (`step_time5m.mjs` and `cargo run --release -p holon-kernel-ref --example step_time5m`, five times each in turn) itself; `--no-l2 --no-cost` leaves both unread, which is CI's run. The four plant files, `gate5_m9.sh`, `build_s5.sh` and `build_s5m.sh` share one build directory and are run one at a time. L10 is read with nothing else running.
