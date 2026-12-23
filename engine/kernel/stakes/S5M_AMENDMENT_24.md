## Amendment 24, S5m before its staked read: L10's protocol, three readings of the gate, the lanes' second molecule, and the plants' lists (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone.

**What was seen** before it. The kernel's S5m text is written by hand: `src_s5/99_water5.wat`, one text for
both modules, and `src_s5m/00_memory.wat`. `kernel_s5.wasm` builds at 171,889 bytes (1,771 over S5r's
170,118, under §15.7's estimate of 3,000 to 6,000) and `kernel_s5m.wasm` at 66,207, each with no import.
`gate5m.mjs` ran twice with `--no-l2 --no-cost`, on a first draft of the text (171,645 and 65,976 bytes) and
on the text as it stands: each time 7 of 7 gates green, L2 and L10 unread. L1: the mesh module equals the
pins after 5,593 calls and `kernel_s5.wasm` after 1,684; L5: 0.5481 and 0.4426; L6: `|m_work|` 7.3e-11 and
5.1e-11 kJ/mol against `B` 3.8e-4 and 3.9e-4; L7: far sets of 269 and 250 molecules, equal by bits from
frame 17 on. `gate5.mjs` (8 of 8) and `gate5r.mjs --no-cost` (6 of 6, S5b's 6 of 6 inside it) ran green on the
first draft's `kernel_s5.wasm` and have not run on the text as it stands. Every edit of `plants5.mjs`,
`plants5b.mjs` and `plants5r.mjs` (60) and of `plants5m.mjs` (22) applies to the text as it stands and
builds; no planted module has been run on any gate.

L10's two quantities were timed before this amendment fixed how they are read, on a machine that other
work shares: `mesh6(1)` over frames 17 to 48 on the mesh module read 2.31, 2.85 and 3.96 ms a step on the
first draft, 1.60, 1.65 and 1.73 with item 4's scans and the row's pass in it, and 1.27, 1.30 and 1.70 on the
text as it stands; `WaterMd` on the same 1,296 molecules read 5.12, 5.28 and 7.26 ms a step. The mesh
module's unframed step on scene 6 read 6.8 to 10.9 ms, and `kernel_s5.wasm`'s on scene 1 a least of 503 to
558 µs beside 499 to 518 for S5r's module. A profile of the first draft's mesh step (`node --cpu-prof`)
read 35 % of it in the scans of a composite's members (`$m_member`, `$m_marks`, `$m_centre` and the record
accessor they call) and 8 % in the travel of one molecule alone (`$m_con`, `$m_shake`); item 4's texts
answer it. So the sign of L10 was seen before item 1 was written: item 1 picks no reading out of several
that differ in sign.

1. **L10's protocol.** §15.7 reads L10 as "ms a step of `mesh6(1)` over frames 17 to 48 on the mesh module"
   against "`WaterMd`'s ms a step on the same 1,296 molecules over as many steps".
   - *The kernel's number* (`step_time5m.mjs`): `mesh6(1)`'s calls on `kernel_s5m.wasm` through frame 48;
     the `m_frame(1)` of each of frames 17 to 48 is timed alone, 32 frames of 8 steps, and the frame's
     `m_drain` is not; the 32 times summed, over 256. The program prints the state digest after frame 48
     beside the pin's.
   - *The record's number* (`examples/step_time5m.rs`): `WaterMd` built as Amendment 23 item 1 builds L0
     (b)'s record, the bath off; 128 steps, as many as 16 frames, then 256 steps timed as one batch, over
     256. The record keeps or rebuilds its pair list by its own rule inside those steps.
   - `gate5m.mjs` runs the two programs in turn, each in a process of its own, the kernel's first, five
     times. L10 is a HIT when the median of the kernel's five is under the median of the record's five.
   - REPORTED: the ten numbers, the two medians and their quotient; the mesh module's unframed step on
     scene 6 (8 batches of 32 steps after 32, least and median); `kernel_s5.wasm`'s unframed step on scene 1
     beside S5r's module, 16 alternating batches of 200 steps after 400 in one process, with the two state
     digests compared; both modules' bytes. S5r's module is kept as
     `s5r_runs/b1769a4f61f446a0f601a9f836adb4b018b910bbcd2cbf3b99a7988315a84da9.wasm`, the bytes commit
     68fd7dc0 holds as `kernel_s5.wasm`.
   - The staked read is taken with nothing else of the session's running. The gate does not measure the
     machine.

2. **The fence between its coarsen and its refine** (L3) is read on a second instance, a step at a time:
   `fence5m`'s calls through its third frame call, then `m_set_frame(7.2, 18.3, 0.0, 1.0)` and eight
   `m_advance(1)`, steps 33 to 40. After each, both molecules are coarse; after steps 34 to 40 the 18 words
   of `R5` and the 18 of `V5` are their bits after step 33; the state digest after step 40 is the digest
   after `fence5m`'s fourth frame call. Then `m_set_frame(7.2, 9.0, 0.0, 1.9)` and one step, 41, whose
   hand-over refines: neither molecule is coarse, and `R5` is its bits after step 33, the kick and the
   travel of step 41 having met the pair coarse.

3. **Amendment 21 item 7's "the sum is not zero on every axis"** is gated at the first of each window's 64
   single steps: a molecule is coarse and no component of the sum is 0.0. Over all the steps the gate
   counts those with a component at 0.0 and prints the count, which gates nothing.

4. **The lanes' second molecule, and two shorter walks** (the kernel's text; `Mirror` holds none of them and
   no pin moves).
   - Amendment 9 item 1's pair in the travel is `m` and the next molecule above it that travels: `m + 1`
     with no rule, and under a rule the next molecule above `m` that is not coarse. The coarse molecules
     between keep their own turn of the loop, which then passes over the second molecule. A lane is its
     molecule's travel bit for bit, and a coarse molecule gives `bsum_step` no term, so the terms stand in
     the order they had.
   - Amendment 12 item 1's pair test holds in its second lane the row's next molecule: `j + 1`, or in a
     row at rest the next of `j`'s chain (Amendment 23 item 2). When neither lane's molecule is inside
     `R_MOL` the row passes both at once.
   - A scan over a composite's members steps from member to member by MOL5 @28, as Amendment 23 item 2
     walks a composite, in the refresh's sums, the element's kick, the centre of the marks and the
     allocator's: the same molecules in the same order.

   Each pair, each molecule and each sum keeps its operations and their order.

5. **The plants' lists.** §15.7's table names each plant's first gate and some others. A plant is read by
   S5a's rule: the first-named gate red, and no gate outside the list red. A gate is red when its line reads
   FAIL, whatever the cause: a run that is not made because `free5` or `free6` trapped is red for the gates
   that read it. `plants5m.mjs` builds both modules for each plant, one plant at a time, and runs
   `gate5m.mjs --no-l2 --no-cost` on them, three plants at a time, no cost being read. Derived from the
   gates' rows before any planted run; a change from the stake's table is in bold.

   | plant | list, first-named first | the derivation |
   |---|---|---|
   | rule 3's coarse sites moved by rule 2's `V·dt` | L3, L1; **L6, L7** | the coarse set drifts by `V·dt` a step: L3 reads it at the first single step and on the fence. L6: the fence's pair is moved by one vector and each site rounds alone, so `U′` leaves `U`'s bits. L7: `far6` puts its far set back to the bytes of frame 16 and `mesh6`'s has drifted since, so the last step parts |
   | rule 3's coarse sites kicked by rule 2's `dv` (positions held) | L3, L1 | as staked. Every place is the unplanted run's until a refine; a refine returns `Σ ½ m RELV²` whatever its centre's velocity, `Σ m RELV` being zero, so L6 holds |
   | the impulse summed without `dt` | L4, L1 | as staked. Nothing reads `jg5` but `m_ground` |
   | the impulse summed over every site, fine and coarse | L4, L1 | as staked |
   | `m_set_rule(3)` stores 2 | L3, L1, L4; **L5, L6, L7** | rule 2's object moves and `jg5` stays 0.0. L5 where the ratio passes 1.0; L6 where `U′` leaves `U`'s bits or `\|m_work\|` passes `B`; L7 as in the first row |
   | the guard's widened box read as the box | L6, L1; **L4, L5** | `lone5`'s second molecule stands 3.6 Å and more from the centre in x: beyond the first frame's box (3.0) and inside its widened box (4.0). Read as the box it is handed up at step 1, and `m_ground(0)` after frame 1 is not 0.0. L5 where the ratio passes 1.0: every lone molecule beyond the face is at rest |
   | no molecule handed up alone | L6, L1, L7; **L3, L4** | L3 holds the guard's own reading; `lone5`: nothing is coarse in frame 2, so `m_ground(0)` does not change in it |
   | the widened box without its bound in y | L7, L1; **L3, L4, L6** | L3's guard reading is formed with the box's two bounds. `lone5`'s third frame stands 9.3 Å away in y alone: its first molecule is not handed up at step 17, two rows are absent, and `m_ground` changes in frame 4 |
   | a birth allowed in a cell that holds a coarse molecule | L1, L3; **L6, L7** | `lone5`: one element lives after the third close, which L6 counts. L7: a fine member of an element whose lowest member is coarse is never handed up, and stands within `R_MOL` of the far set |
   | the walk: a row whose first molecule is at rest visits nothing | L1, L6; **L5** | a fine molecule loses each partner at rest below it in the order. L5 where the ratio passes 1.0; L6 where a pair's Out and In fall on rows of two kinds |
   | the walk: "fine now or before" read as "fine now" | L6, L1 | as staked. An Out pair adds to no force, so every site is the unplanted run's |
   | the walk: a row at rest visits its partners from the second on | L1; **L5, L6** | the row above this one, for one partner a row |
   | scene 6's copy moved by `(t div 3, t mod 3)` | L1 | as staked. The scene is the same nine slabs under other indices, and nothing but the pins reads an index |
   | the partition of scene 6 read with 3 cells across | L1; **L5** | the middle slab is one cell a layer, whole inside the widened box. L5 where the ratio passes 1.0 |
   | the mesh module's `SITE_BYTES` left at S5's 10,368 | L1; **L3, L4, L5, L6, L7** | the forces of molecules 144 and above are never cleared: scene 6 runs away from its first steps, and where `free6` traps no run on scene 6 is made |
   | the mesh module's `$F5` at `$RELV5`'s base | L9, L1; **L4, L5, L6, L7** | the gate reads `F5` at the contract's base, which the module does not write: L4's sum is 0.0. A coarsen's `RELV` is cleared by the next force pass and a refine adds forces to velocities: `fence5m` ends with `m_work = q1`, and the liquid's runs part or halt |
   | the fine molecules of a rule-3 frame not moved | L5, L1 | as staked. Every oxygen keeps its first place, so the ratio is 1.0 by bits |
   | `m_init_m` not refused on S5's memory | L1 | as staked: `refuse6` on `kernel_s5.wasm` returns 1 or traps |
   | **a row at rest: the second lane reads the molecule next in memory** (added, item 4) | L1; L5, L6, L7 | the chain's next is taken or left on another molecule's distance. L7: that molecule can be of the far set, which `far6` moves |
   | **the pair row passes two molecules on the first lane's distance** (added, item 4) | L1; L3, L4, L5, L6, L7 | every scene loses the pairs whose second lane alone is inside `R_MOL`, unframed runs too; where `free5` or `free6` traps the runs that read it are not made |
   | **the travel's second lane travels again on its own turn** (added, item 4) | L1; L5, L6 | every second molecule that travels moves twice a step, unframed runs too |
   | **a composite's scan stops at its lowest member** (added, item 4) | L1; L3, L4, L5, L6, L7 | a coarsen turns one member coarse: on `fence5m` the pair is then one coarse and one fine, no Out row is written and `m_ground` is not 0.0; in the liquid the fine members of such elements are never handed up |

6. **L2's plants.** L2 inside `gate5m.mjs` is `gate5r.mjs --no-cost` on `kernel_s5.wasm`, which runs
   `gate5b.mjs` and `gate5.mjs`: 6 of 6, 6 of 6 and 8 of 8. "`plants5`, `plants5b` and `plants5r` whole on
   the new source" is read by running the three plant files apart, once each, on the text as it stands.
