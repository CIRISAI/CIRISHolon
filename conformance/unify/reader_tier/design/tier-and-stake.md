# tier-and-stake: the reader tier's contract and the staked campaign

Architect "tier-and-stake". Design only: nothing in the worktree was written, deleted or built into (`git status --short` there printed 0 lines at the end of this session; commit `0aa4577b`, branch `worktree-water-cube-relational-kernel`). Every number below was printed by a program run in this session under `nice -n 19` (file named), or is quoted from a file with its path.

- `W` is the scratch work directory: `/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake`
- `R` is the worktree: `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel`

## 0. Result

1. **The tier exists as a prototype and meets its own gates.** `kernel_reader_simd.wasm`: 18,362 bytes, 0 imports, 59 exports (the family's 42 unchanged, then 17 `rd_`), 549 fixed pages, sha256 `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9` (wasm-tools 1.264.0; built in scratch by the script of B.2 from the family's three committed fragments, read in place, and two new fragments). The build's census and thirteen gates in the host: ALL GREEN, 7.0 s. 22 planted faults, each one exact replacement in a fragment: 22 caught, and the unplanted control GREEN, 18.3 s (Appendix P).
2. **Fifteen hops are one beat, bit for bit.** 36 cases (sides 6, 12, 18, 24; schedules 0, 1, 2; three twists): 0 differing bytes against `fd_beat(1)` forward, 0 backward against `fd_beat_inv(1)`, 0 against the explorer's hop reference after every hop, 0 family bytes moved on pages 0 to 47 with reader calls in between.
3. **The contract is enough to write the tier's numbers from.** A twin of every computing `rd_` export, written in the contract's operation order with the contract's own cosine and sine and taking nothing from kernel memory: 0 differing bytes in view, sync, hop, hop back, clocks, defect, mode, kick, read and tables on four stacks (side 18 with 3 tiers under a twist with origins; side 18 with every tier pulsed; side 12 with 2 tiers on schedule 2; side 54 with 4 tiers). Its negative control, one sum regrouped and one scale taken as a division: 108,698 differing view bytes. The twin is by the contract's author. The reference by a second author (gate G-RD3 proper) is a task of the build.
4. **The reader's phase has a number.** A reader that takes its view at a fine frame boundary and then walks its own coarse walk pays at third order in the wave number: `d / r^3` = 27.1913 on (1,1,0), 31.2935 on (1,1,1), 0.0000 along an axis (side 18 to 6, free walk, plane waves, `r = 0.0125` rad a site, after fifteen fine hops; the brief's 38.45 and 44.26 are these times `sqrt 2`: 38.4543, 44.2557). A reader that begins inside a frame pays at second order: `d / r^2` = 3.768, 5.867, 5.671, 4.305 for a start at fine hops 1 to 4 against 0.387 at hops 0 and 5 on (0.36, 0.48, 0.8); measured orders 2.998 and 3.000 at hop 0, 1.903 and 1.951 at hop 1. The reader page design's "first order inside a frame" is a different read (the gap between frame ends of a reader seated at a frame end); both stand.
5. **The read is in the tier, one branch an instance.** `rd_read` turns every site's spin about a stated axis. Two instances with opposite angles reproduce the read-walk explorer's independent program on a `28^3` box, free walk, a read of `pi/60` about (1,1,1) after every hop, one beat: the reader's record `0.885684 + 0.045337 i` and the spreads `1.280761 2.088295 1.253129`, to the six decimals that program printed (largest difference 4.42e-7).
6. **A mark's bytes are the drawer's.** Every mark is kind 7 (a sphere); the tag is the site's index plus one; the `flags` byte is the drawer's own (bit 1, its lighter sphere, when a call writes more than 512 marks); the box's twelve lines are appended by the host through the family's own `rs_put52` while the count is below the cap: 6 cases as stated, and the plant that closes the buffer is convicted in 5 of them while every other marks check stays GREEN.
7. **Two stakes, because the two reads do not share a carrier.** `TAGGED-RETURN-1` (campaign 148 (e), GANTT G9: two walkers, only the tagged one reversed; staked at L = 14, q = -1/3 and at L = 8, q = 0, +1/3, +2/3) and `TRIPLE-CELL-1` (three walkers started at one cell, read in the mirror sector d32 at L = 16). Both drafts: `ADMITTED` by `Audit/prereg_audit.py`, undated and with a freeze date; `PASSED` by `Audit/prereview_check.py` on a scratch mirror holding the files they cite. No staked point was run.
8. **One control replay for the stake, at a seen point.** N = 2, L = 8, T = 1, q = -1/3 on the committed walker kernel: `R(q0) = 8.796154e-4`, `g = 0.056295` (the shear-exact explorer printed 8.7962e-4 and 0.0563), joint inverse error 1.110e-16, 3.4 s. One walker's free curve on the tier (`rd_hop`, `rd_mode`) equals that explorer's printed walker-kernel curve on 130 entries to 4.950e-5, against four printed decimals.
9. **Not in the tier: the two pages' mixed-tier scene writer.** Both page designs ask for one allocator with seven arguments. This contract keeps the baseline's writer, one tier a call, heaviest first, built and gated; the allocator is cut, with its smallest change named (section 0.4). It is the first open question.

### 0.1 What was run for this design

All in `W`, Node v22.23.5, one thread; the longest single run was the plants host, 18.3 s.

| run | file | printed |
|---|---|---|
| build | `W/build_reader_simd.sh` | `size_bytes=18362 imports=0 exports=59 pages=549 max_side=54 max_tiers=4 mark_stride=52 max_marks=2048 sha256=7d533471…25d9` |
| gates | `W/t_reader.mjs` | ALL GREEN, 7.0 s; Appendix P, and the "Prototype:" sentences of A.8 |
| plants | `W/plants_reader_proto.mjs` | control every check GREEN; "every plant caught", 22 of 22, 18.3 s; Appendix P and A.9 |
| the twin of every computing export | `W/t_twin.mjs` (run inside G-RD3) | differing bytes: view 0, sync 0, hop 0, hopInv 0, clock 0, defect 0, mode 0, kick 0, read 0, tables 0 |
| the twin's negative control | the same file with `rho` regrouped as `(c0 + c1) + c2` and the view's scale as a division | view 108,698, sync 34,794, hop 50,307, hopInv 55,916, clock 0, defect 18, mode 132, kick 54,029, read 54,251, tables 0 |
| the twin of `cis`, `rot` and the tables | `W/t_cis.mjs` | 20,021 angles, 0 differing bytes; 2,000 twist triples, 0; 2,000 rotation rows, 0; wave tables of 5 sides, 0; 200 kick tables, 0; largest `abs(kernel - host Math)` 1.110e-16 |
| a host appends through `rs_put52` | `W/t_append.mjs` | written + appended: 216 + 12 (cap 228), 216 + 0 (cap 216), 216 + 4 (cap 220), 5 + 12 (cap 64), 5 + 9 (cap 14), 8 + 12 (cap 2048); 0 earlier bytes moved; 0 wrong line fields |
| the read against the read-walk explorer | `W/t_read.mjs` | record `0.885684 + i 0.045337` (spin up), `0.885684 - i 0.045337` (spin down); spreads `1.280761 2.088295 1.253129`; closed form to 3.469e-18; undone to 5.204e-18 |
| the free curve, two kernels | `W/t_free.mjs` | largest difference 4.950e-5 over 130 entries (L = 6, 8, 10, 12, 16; modes q0, y1; beats 0 to 12) |
| the echo control at a seen point | `W/stake/c_echo.mjs 2 8 1` | `R(q0) = 8.796154e-4`, `R(y1) = 8.810732e-4`, `R(y2) = 8.832199e-4`, `R(z1) = 8.426496e-4`, `R(x1) = 7.301048e-4` |
| cells and edges by hand | `W/stake/hand.mjs`, `W/stake/hand2.mjs` | one-pulse retention 0.9894043786, 0.9957224307, 0.9969884501, 0.9931928018 at q = -1/3, 0, +1/3, +2/3; ratios of loss 0.4037, 0.2842, 0.6425; mirror ratio -0.786 and -0.690 |
| audit | `python3 -B Audit/prereg_audit.py` | `ADMITTED` for both drafts, undated and dated |
| pre-review | `python3 -B Audit/prereview_check.py --root W/mirror` | `PASSED` for both drafts |

Not run: the reference by a second author; any staked point; any Lean file; any browser; the family's or any other build script that writes inside the worktree.

### 0.2 Where this design refines the lead's baseline, with the reason

| baseline | this design | reason |
|---|---|---|
| a fork of fragments 00, 20, 50 | the three family fragments are read in place, pinned by sha256, and two new fragments are added (`60`, `70`); the build changes one family line, the memory's page count | the first 48 pages then keep the family's ABI by construction: one source, no drift. G-RD1 checks it on bytes. |
| hop-level stepping "of the field walk" | the tier has its own stack of up to four fields (sides L, L/3, L/9, L/27) on its own pages, side up to 54, each walking its own beat on its own clock; `fd_*` keeps its one field of side up to 24, untouched by `rd_hop` | a reader at tier j needs a walk of its own to be compared with its view (the price of the view), and the cube asks for a box wider than 12 cells. With one tier and equal seeds, fifteen `rd_hop` are `fd_beat(1)` on bits (G-RD2). |
| a shear kick "at one hop" | `rd_kick` acts at once on a tier's field; the host calls it between two `rd_hop(1)` | the hop at which it falls is then the host's loop, and the kernel carries no kick schedule to referee |
| "whatever the viscosity read and the three-walker read need" | nothing of the few-walker tensor is in this tier; both staked reads run on the committed `kernel_walkers_simd.wasm` | the explorers' reads need the labelled tensor, which that kernel is; the field tier supplies one walker's free curve as a second kernel for one gate (G-TR6) |
| one staked campaign | two stakes | two walkers in full coordinates under a uniform partner, and three walkers in relative coordinates from one site, are different carriers with different views (C.1) |
| marks "ranked by weight with the mark kinds written" | as asked: one tier a call, the heaviest `cap` lit sites first, every record kind 7; three kinds of weight (the tier's own field, its view, what its view drops) | the baseline's words. The pages' mixed-tier allocator is larger than this and is section 0.4. |
| (not in the baseline) | `rd_read`, the read on one reader branch; `rd_hopcode`; the count of lit sites in the header; `rd_shift` and `rd_encounter`, one bare operation | the reader page design asks for the read (its K1) and the table (K7), the cube design for the lit count; the bare operations are how G-RD4 walks the driven frame, and they stand in for the reader page's K3 and K4 |
| a reference by a second author who does not see the WAT | kept; and the contract states the family's `cis`, `shift` and pulse in full (A.3.1, Appendix R), so the reference needs no kernel memory | the family has no SPEC; without those three texts a second author cannot reach a bit-for-bit reference |

### 0.3 How the two page designs' asks meet this contract

`/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md` (B3) and `/tmp/claude-0/s/139123152730/scratchpad/design/world-model.md` (A.4, D.1) were written in parallel against the lead's small prototype (`proto.wasm`, 46 exports, which steps the `fd_*` field). Each keeps one adapter table for kernel names. The table is what each adapter line becomes under this contract; "host" means a few lines in the page's host module over kernel bytes, gated there.

| their ask | under this contract |
|---|---|
| `fd_init(L, 1, 0, -1/3, 0)` then `rd_hop` on the `fd_*` field | `rd_init(L, tiers, 0, 1, 0, -1/3, 0)`; `rd_hop` steps the tier's own stack. |
| several instances of one binary, one for each tier's own walk (reader page) | one instance holds the stack: `rd_sync()` seats every tier on its view, and `rd_hop` steps tier `t` exactly when the fine count becomes a multiple of `3^t`, which is that design's clock (its A.2) on bits of the header (G-RD10). An instance is 549 fixed pages, 35,979,264 bytes, whatever its side; the reader's two branches are two instances. |
| `fd_set_cell`, seeds | host: two f64 at `rd_field_ptr(0) + 96*site + 16*(3*spin + copy)`. `rd_field_ptr(0)` changes at every hop; ask again after every call that hops. |
| `fd_norm2` | `rd_mode(0, 0, 0, 0, 0)`, then res0 (header `+32`). |
| `rd_phase()`, `rd_beats()`, `rd_tiers()` | header: tier 0's hop, i32 at `rd_header_ptr() + 68` (also what `rd_hop` returns); beats at `+8`; tiers at `+4`. Three one-line exports if the lead wants names. |
| `rd_phase_reset()` | `rd_init` starts every clock at 0. |
| `rd_hopcode(p)` (K7) | present, the same meaning; -1 above 14. |
| `rd_view(t)`, `rd_view_ptr(t)`, `rd_view_side(t)` (K5) | `rd_view()` takes every tier's view; `rd_view_ptr(j)`; the side at header `+64 + 48*j`. A record is 192 bytes in a different order: six amplitudes (96 bytes, a field site), six `W` (48), six `D` (48). `D` is not clamped at 0: it is `W - sq(a)` on bits, and the host clamps where it draws. |
| the reader's read inside `rd_hop`: `rd_reader(eps, theta, every, order, n)` (K1) | `rd_read(0, nx, ny, nz, eps*theta)`, called by the host after or before each `rd_hop(1)`, or each fifth. The cadence and the order are the host's loop; the turn is the kernel's. |
| `rd_conj()` (K2) | host: on the field bytes `(u, d) <- (conj d, -conj u)` for each copy, and `fd_set_twist` with the three angles negated. |
| `rd_half`, `rd_half_inv`, `rd_weight` (K3); `rd_drive(m)` (K4) | `rd_shift(0, axis, 1, 0)` twice for a double step and `rd_shift(0, axis, 1, 1)` back; `rd_shift(0, axis, m*w, 0)` hop by hop from `rd_hopcode`. The tier keeps no clock for bare shifts; the host counts. |
| `rd_kick(a, b, m, s)` (cube) | `rd_kick(0, a, mx, my, mz, s, 0)` with `m` on axis `b`. The same sign: `exp(i phi sigma_a)`, `phi = s cos(2 pi m x_b / L)`. |
| `rd_mode(c, b, m) -> f64` (cube) | `rd_mode(0, mx, my, mz, c)`, then res2 (the cosine part of the spin mode); the density is res0. |
| `rd_marks(budget, tier, paint)` (cube); `rd_marks(cap, j, eps, mode, rho_ref, px_site, px)` with `rd_marks_info`, `rd_marks_cap`, `rd_aux_ptr` (reader page K6) | not met as written: section 0.4. |
| the box's twelve lines | host: after `rd_marks`, twelve calls of the family's `rs_put52(2, ...)` and one `rs_marks_end()`, when the cap passed leaves room (rule 9 of A.6; G-RD8 (e)). |
| the record's bytes | kind 7; tag = index plus one; `detail` = the tier; `flags` = 2 when more than 512 marks are written, the cube's rule (its row 10), else 0; `variant` 0. |
| the served copy and its digest | the pages' own (D.7). |

### 0.4 The scene writer: what was cut, and three ways forward

Both page designs draw through one export that is not in this contract: a mixed-tier allocator that starts from the widest tier, splits a block where what it drops is above a share of the whole and its children are wide enough on the screen, raises the tier when the count passes the cap, sizes a ball by binary order of magnitude, mixes its colour toward grey by the dropped share, and writes the box and the bubbles (reader page design A.2 steps 1 to 5 and K6; its table D.1 rows 1 to 13 join the cube's asks to it). That law is the page designs'. It changed while this contract was being written (the design file grew from 144,764 to 157,821 bytes during this session), no one of the three designs has run it in WebAssembly, and it is about four times the size of the writer built here.

| way | what is built | what the pages get | cost |
|---|---|---|---|
| (i) the contract as it stands | nothing more | one tier a call, heaviest first; the tier that fits a budget found by count-only calls (`rd_marks(0, j, ...)` and header `lit`); the dropped share as a second batch of spheres (`what = 2`); the box appended through `rs_put52`; the slot colour only | no mixed tiers, no grey mix, no phase hue, no heading colour, no bubbles drawn as one record list |
| (ii) a third fragment by amendment | `engine/kernel/src_reader_simd/80_reader_scene_simd.wat` with `rd_scene(cap, j, eps, mode, rho_ref, px_site, px) -> i32`, `rd_scene_info() -> i32`, `rd_aux_ptr() -> i32`; its own section in the contract, reference, gates and plants | K6 as the page designs wrote it, under the name `rd_scene` (one line in each adapter table) | it moves no byte and no export of this contract. Its second branch needs a second tier-0 field (15,116,544 bytes) and a second set of views (1,162,752 bytes): 249 pages more, 798 in all |
| (iii) K6 in place of `rd_marks` in the first freeze | the same allocator under the name `rd_marks`; the ranked writer and its heap are dropped | K6 | the tier's freeze waits on the lead's rulings on D.1 rows 1 to 13; the baseline's "ranked by weight" is given up |

This design is written to (ii), with the pages able to start on (i). The names are the lead's: if the allocator is to be called `rd_marks`, the built writer becomes `rd_rank` and one line changes in each adapter.

### 0.5 Open questions for the lead

1. The scene writer: way (i), (ii) or (iii) of section 0.4, and which export keeps the name `rd_marks`.
2. Two stakes, or one. If one, which read is dropped from this campaign.
3. The home of TRIPLE-CELL-1: a sixth deliverable (f) of campaign 148 with GANTT row G10 (text in D.4, D.5), or another item the lead names.
4. TAGGED-RETURN-1's gate G-TR6 names the reader tier's digest. Freeze the stake after the tier is pinned (this design), or freeze now and move G-TR6 to an amendment.
5. One schedule, one pair of rotation rows and one twist serve both `fd_*` and `rd_*` in an instance: `rd_init` sets what `fd_init` sets. Kept as designed (a page uses one walk an instance), or a set of its own for the reader, which costs 112 bytes of header and a save and a restore of the family's two tables around every reader call.
6. The read's cadence and order stay in the host's loop (`rd_hop(1)`, `rd_read`); `rd_conj` and `rd_drive` are host lines over `rd_shift` and field bytes. Kept out of the kernel as designed, or added as exports.
7. Where the served copy of the binary lives, and whether it is committed or made by the pages workflow (D.7).
8. Where the six explorer reports are banked (`conformance/unify/reader_explore/` is this design's proposal), and whether this design's prototype is banked beside them as provenance.
9. TAGGED-RETURN-1's RATE line is read at L = 14, between the explorers' L = 12 and L = 16 on the same read: a point no one ran, lying between points that were run. The first even side beyond every box the explorers ran on this read (L = 4 to 20) is L = 22; by the draft's own scaling of its one timing (the ninth power of the side) that run is 58.4 times the L = 14 run, 30,583 s on one thread (3.4 s times (22/8)^9). It is not in the draft. The lead rules whether RATE stays at L = 14.
10. Whether `M-RECORD-BYTE-REUSED` is registered (D.6).

### 0.6 Risks

1. **G-RD3 was not run.** No second author exists in this session. The twin that gives 0 differing bytes was written by the fragments' author, who knows the fragments' order.
2. **The family has no SPEC and no referee.** Appendix R's text and the explorer's `fdref.mjs` were written by agents who read the family's WAT. They agree with the family's binary on bits on 36 cases; they are not an independent statement of what the family's hop is for.
3. **The bars are rounding counts by the contract's author** (A.8, first order in `u`, worst case). The prototype's values sit at 0.0073 and 0.0348 of the two largest bars, so a count that is too generous by a factor of ten still convicts every plant shown; a count that is too tight turns a gate red on another machine's sums only where an operation order differs, which the contract fixes. The second author derives them again.
4. **The prototype's gate host was written by the fragments' author.** Its GREEN is consistency of one author's three texts (contract, fragments, host), checked against the family's binary, the explorer's hop reference and the read-walk explorer's program where those reach.
5. **G-RD12 is a timing on a shared machine.** Clean ratios 0.939, 0.953, 0.995, 0.978 on four runs; planted ratios 1.537 to 1.795 on six. The bar 1.24 is the geometric middle of 1 and the lowest planted ratio seen.
6. **The staked run at L = 14 is an estimate of 524 s from one timing** (C.5).
7. **The pre-review passed on a scratch mirror, not on the tree.** It passes in the tree after the six explorer reports are banked.
8. **The audit cannot catch 78 of 110 registered misfits**, by its own print.
9. **The page designs were written against a different prototype ABI.** Section 0.3 is this design's reading of their asks at their sizes of 63,225 bytes (`cube-port.md`) and 157,821 bytes (`world-model.md`); a later edit of either is not covered.
10. **Scratch is cleared by a reboot.** The prototype, the twins, the stake drafts and this document are in scratch only.

### 0.7 Map of this document

- **A**: the tier contract in `SPEC_LADDER.md`'s order: what it is for; what it rests on; 1 the regime; 2 memory; 3 the walk on a tier; 4 the view; 5 the reads and the turns; 6 marks; 7 exports; 8 gates; 9 plants; 10 what the tier states, what it does not, what was cut.
- **B**: the file layout, the build script whole, pins, the two hosts, the reference, the record, the prototype's files with digests, and which family functions each fragment calls.
- **C**: why two stakes; where each required part is; the audit as run; what was run; the freeze order; the two drafts whole.
- **D**: every new file in commit order; the text proposed for `engine/ci-gates.sh`, `CAMPAIGNS.md`, `GANTT.md`, `MISFITS.md`, `.github/workflows/pages.yml`; the build as a list of tasks.
- **Appendix R**: the family's hop and pulse, stated in full; part of the contract.
- **Appendix P**: the prototype's gate and plant outputs, as printed.

---

# A. The tier contract

This part is the draft of `engine/kernel/SPEC_READER.md`, in `SPEC_LADDER.md`'s order. It is written to be committed alone, before the fragments, the reference and the pins.

---

## The kernel, tier READER: the walk a hop at a time, the view 27 to 1, and what a reader at a tier and a phase is shown. The contract every fragment is written against

DRAFT, not frozen. A prototype written by this contract's author exists outside the repository (section B.6); every number marked "prototype" was printed by it. Names, offsets and operation order are binding once frozen: the gates compare bits.

**What it is for.** Two pages draw from marks this tier writes: the water cube (`docs/water-cube/`) and the reader page (`docs/reader/`). One staked campaign uses it as a second kernel (`TAGGED-RETURN-1`, gate G-TR6). The tier is one module, `engine/kernel/kernel_reader_simd.wasm`, built by `engine/kernel/build_reader_simd.sh` from the relational SIMD family's three fragments, read where they are (`engine/kernel/src_relational_simd/00_memory_simd.wat`, `20_encounter_simd.wat`, `50_marks_simd.wat`), and two of its own (`engine/kernel/src_reader_simd/60_reader_simd.wat`, `70_reader_marks_simd.wat`). The reference is `engine/kernel/reader_ref.mjs`, written from this text by a second author who does not read the fragments, bit for bit. A Rust referee (`engine/crates/holon-kernel-ref/src/reader.rs`) is owed and is not part of this contract's freeze.

The family's field walk steps a whole beat and holds one field. A reader has a place inside the beat (its phase) and a width it reads at (its tier). This tier adds exactly that: one hop at a time, forward and back; a stack of up to four fields of sides `L`, `L/3`, `L/9`, `L/27`, each walking its own beat at its own clock; the view of each tier from the one below, 27 sites to 1, with what the view keeps, what it summed and what it dropped; the price of a view over a walk; a density and spin read at a wave vector; a transverse kick; the read as one reader branch sees it; and marks of one tier, heaviest first.

**What it rests on.**

- One cell a frame, five hops a frame, three frames a beat: `StraightLine.step1_one_cell_per_frame`, `StraightLine.frame_length`, `StraightLine.beat_length`, `StraightLine.span_beat`, `StraightLine.beat_list`, `StraightLine.step2_three_frames_one_beat`; `CubeWalk.frame_in_cell`, `CubeWalk.beat_three_cells`.
- A hop of three cells keeps a site's class, and each class carries the walk: `ForcedThree.step_three_keeps_class`, `ForcedThree.step_three_is_the_walk_on_a_class`, `ForcedThree.frame_spans_three_cells`, `ForcedThree.three_copies`. A walk whose hops are three times as long is the walk at three times the mode: `ForcedThree.tripled_is_driven`, `DriveProgram.driven_frame_scaled_mode`. Gate G-RD4 is this statement on the kernel: the 27-to-1 view of the driven fine frame is the coarse frame.
- A stack of views is closed by composition: `Tiers.closed_comp`, `Tier.stack`, `Tier.rate_agree`.
- The six pulses of a beat: `RelationalEndToEnd.six_pulse_geometry` (the two schedules of section 3.2).
- What a view drops and what returns: `RelationalEndToEnd.closure_iff`, `RelationalEndToEnd.relational_closure_witness`. The dropped norm `D` and the defect of section 4 are the kernel's numbers for `Q` and for `P T Q`.
- The read and its reader: `ReadStack.kept_stack`, `ReadStack.kept_three_thirds`; the mirror of a hop and of a read: `WalkCPT.cpt_travel`, `WalkCPT.cpt_read`.

The fine law is the family's, used as it stands: the weighted conditional shift `$shift` and the two-layer pulse `$fd_encounter` of `20_encounter_simd.wat`. The family has no SPEC of its own (`GANTT.md` A14); Appendix R states the two operations in full, and they are part of this contract.

### 1. The regime

The family's SIMD regime as `build_relational_simd.sh` enforces it, in its unshared form:

- WebAssembly core with fixed-width SIMD. Validated with `--features=-relaxed-simd,-bulk-memory,-threads,-reference-types`.
- No imports, no start function, no table, no data segment, no element segment (prototype: 0 of each in the printed module).
- One memory, the module's own: `(memory (export "memory") 549 549)`, unshared, fixed.
- The printed module contains `f64x2.mul` and `f32x4.demote_f64x2_zero`, and none of `memory.copy`, `memory.fill`, `memory.init`, `data.drop`, `relaxed_`, `atomic.`.
- 59 exports: the family's 42, unchanged in name, order and signature, then 17 with the prefix `rd_` (section 7).

**Numbers.** All values are little-endian. A complex number is two f64, real then imaginary, and is carried as one `v128`. Every `f64x2` instruction is the f64 instruction of the same name on each lane, so a scalar reference gives the same bits. There is no fused multiply-add: a product then a sum are two rounded operations. A product binds before a sum; a bracket is taken first; every chain runs left to right as written; every sum over sites starts from `+0.0` and adds the first site first. Integers compare unsigned except where a rule says signed. f64 to f32 is one demotion, round to nearest even (`f32x4.demote_f64x2_zero`; `Math.fround`).

Five forms, used by name below, for complex `a = (ar, ai)`, `b = (br, bi)`:

| form | value |
|---|---|
| `sq(a)` | `ar*ar + ai*ai` |
| `dot(a, b)` | `ar*br + ai*bi` |
| `ti(a)` | `(ai * -1, ar)` (times `i`; exact) |
| `conj(a)` | `(ar, ai * -1)` (exact) |
| `cmul(a, b)` | `(ar*br + (ai * -1)*bi, ai*br + ar*bi)` |

**Refusals.** `bounded(x)` is `abs(x) <= 1e100` and `angle_ok(x)` is `abs(x) <= 1048576`; both are false for a NaN. An export that refuses returns its code and writes nothing, except where its own rule says otherwise (`rd_marks`).

### 2. Memory

Pages 0 to 47 are the family's and keep its map. The reader reads and writes these family regions and no other byte below `0x300000`:

| address | what | who writes it among the `rd_` exports |
|---|---|---|
| `16` | i32, count of marks | `rd_marks` (through the family's `$marks_begin`, `$put52`) |
| `20` | i32, the cap of the last marks call | `rd_marks` |
| `0x15000`, 208 bytes | the marks' staging rows | `rd_marks` |
| `0x20000`, 2,048 records of 52 bytes | the marks | `rd_marks` |
| `0x2e8000`, 48 bytes | `TW`: `[cos, sin]` of the box's twist for axes x, y, z | `rd_init` (sets all three to `[1, 0]`); a host sets a twist with the family's `fd_set_twist` |
| `0x2e8040`, 64 bytes | `ROT`: two rows `[tan(alpha/2), sin alpha, sign, 0]`, row 0 for `alpha = theta*q`, row 1 for `alpha = theta*mix` | `rd_init` |
| globals | the family's schedule, charge, theta and mix | `rd_init` |

The schedule, the two rotation rows and the twist are one set for the module. `fd_init` and `rd_init` both set them, and both walks read them. The family's field globals (side, volume, the two field pointers) are the `fd_` field's alone: every `rd_` export returns with them as it found them.

Pages 48 to 548 are the reader's:

| base | end | what | stride |
|---|---|---|---|
| `0x300000` | `0x300100` | `RDH`, the header | below |
| `0x301000` | `0x301360` | `RDTAB`, the phase table: up to 54 entries `[cos, sin]` | 16 |
| `0x302000` | `0x30a010` | `RDHEAP`, the marks' rank entries: 2,049 of them | 16 |
| `0x310000` | `0x310600` | view of tier 3 (side 2) | 192 |
| `0x310800` | `0x310b00` | field A of tier 3 | 96 |
| `0x310c00` | `0x310f00` | field B of tier 3 | 96 |
| `0x311000` | `0x31b200` | view of tier 2 (side up to 6) | 192 |
| `0x31c000` | `0x321100` | field A of tier 2 | 96 |
| `0x322000` | `0x327100` | field B of tier 2 | 96 |
| `0x330000` | `0x441600` | view of tier 1 (side up to 18) | 192 |
| `0x450000` | `0x4d8b00` | field A of tier 1 | 96 |
| `0x4e0000` | `0x568b00` | field B of tier 1 | 96 |
| `0x570000` | `0x13da900` | field A of tier 0 (side up to 54) | 96 |
| `0x13e0000` | `0x224a900` | field B of tier 0 | 96 |

The module ends at `0x2250000`, 549 pages, 35,979,264 bytes. A tier's bases are fixed whatever its side: tier `j` of a smaller stack uses the first bytes of tier `j`'s regions.

**A field site** is 96 bytes, twelve f64: component `c = 3*spin + copy` (spin 0 up, 1 down; copy 0, 1, 2) at offset `16*c`, real then imaginary. Site `(x, y, z)` of a tier of side `l` is at index `x + l*(y + l*z)`. This is the family's layout.

**A view record** is 192 bytes: the six kept amplitudes `a_c` at `16*c`, as a field site; `W_c` f64 at `96 + 8*c`; `D_c` f64 at `144 + 8*c`. The first 96 bytes of a view record are a field site.

**The header**, 256 bytes at `0x300000`:

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | magic | `0x31304452` (bytes `52 44 30 31`, "RD01") after a successful `rd_init`; `0` before |
| 4 | i32 | tiers | 1 to 4; `0` before the first `rd_init` |
| 8 | i32 | beats | whole beats of tier 0 since `rd_init`, signed |
| 12 | i32 | encmask | bit `j`: tier `j` takes the pulse on its scheduled hops |
| 16 | i32 | lit | sites above the floor at the last `rd_marks` |
| 20 | 12 bytes | 0 | |
| 32, 40, 48, 56 | f64 | res0 to res3 | the results of the last `rd_defect` or `rd_mode` |
| 64 + 48 j | 48 bytes | tier `j`'s record | below |

**A tier record**, 48 bytes at `0x300040 + 48*j`:

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | side | `L / 3^j` |
| 4 | i32 | hop | the tier's place in its own beat, 0 to 14: the hop it takes next |
| 8 | i32 | sub | fine hops since the tier's last hop, 0 to `3^j - 1` |
| 12 | i32 | period | `3^j` |
| 16 | i32 | src | the address of the tier's field now |
| 20 | i32 | dst | the address of its other buffer |
| 24 | i32 | view | the address of its view; `0` for tier 0 |
| 28, 32, 36 | i32 | ox, oy, oz | where its blocks begin in the tier below, each 0, 1 or 2 |
| 40 | i32 | volume | `side^3` |
| 44 | i32 | 0 | |

A hop exchanges `src` and `dst`. A host asks `rd_field_ptr(j)` again after every call that hops.

### 3. The walk on a tier

**3.1 The circle functions.** Every cosine and sine in the module is the family's `cis`, which returns `(cos x, sin x)`:

```
cis(x):
  n = nearest(x * 0.63661977236758134308)                  nearest: f64.nearest, ties to even
  r = (x - n * 1.57079632673412561417) - n * 6.07710050650619224932e-11
  q = trunc_s(n) and 3
  u = r * r;  c = 1;  s = 1
  for k = 12 down to 1:   d = 2 k   (as f64)
      c = 1 - (u * c) / (d * (d - 1))
      s = 1 - (u * s) / (d * (d + 1))
  v = (c, r * s)
  if q and 1:  v = ti(v)
  if q and 2:  v = (-v.re, -v.im)
  return v
```

The three decimal constants are the doubles nearest to the strings written. `cis` is called with arguments of modulus at most `1048576 + 7`.

A rotation row is `rot(alpha)`: `(c, s) = cis(alpha)`; `sign = 1`; if `c < 0` then `c = -c`, `s = -s`, `sign = -1`; the row is `[s / (1 + c), s, sign, 0]`.

Prototype: a Node twin of `cis` and `rot` written from these lines gives 0 differing bytes against the tier's tables over 20,021 angles (from `1e-300` to `1048576`), 2,000 twist triples, 2,000 rotation rows, 5 wave tables and 200 kick tables (`W/t_cis.mjs`). The largest difference between `cis` and the host's `Math.cos`, `Math.sin` over the 20,021 angles is 1.110e-16.

**3.2 The beat, the hop and the pulse (the family's).** The beat is fifteen hops. Hop `p` (0 to 14) moves along axis `a_p` by `w_p` sites:

| p | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| axis | 0 | 1 | 2 | 1 | 0 | 1 | 2 | 0 | 2 | 1 | 2 | 0 | 1 | 0 | 2 |
| weight | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 |
| code `4*axis + weight` | 1 | 5 | 10 | 5 | 1 | 5 | 9 | 2 | 9 | 5 | 9 | 1 | 6 | 1 | 9 |

A site is half a cell: a frame's five hops span six sites on the frame's long axis and two on each of the other two.

`hit(schedule, p)`: schedule 2: every hop. Schedule 0: bit `p` of `0x4a52` (hops 1, 4, 6, 9, 11, 14). Schedule 1: bit `p` of `0x318c` (hops 2, 3, 7, 8, 12, 13).

`shift(field, l, axis, w, TW, inv)` and `pulse(field, ROT, inv)` are the two operations of Appendix R. A shift writes the tier's other buffer and exchanges the two; a pulse works in place.

**3.3 `rd_init(side i32, tiers i32, encmask i32, schedule i32, theta f64, q f64, mix f64) -> i32`.** Tests in this order, returning the code of the first that fails:

| code | refused when |
|---|---|
| 1 | `side < 2`, or `side > 54`, or `side` odd |
| 2 | `tiers < 1`, or `tiers > 4`, or `side` not divisible by `3^(tiers-1)` |
| 3 | `encmask >> tiers` is not zero |
| 4 | `schedule > 2` |
| 5 | `theta`, `q` or `mix` not `bounded`, or `theta*q` or `theta*mix` not `angle_ok` |

Then: the family's schedule, charge, theta and mix are set; `TW` is set to `cis(0)` on the three axes; `ROT` row 0 is `rot(theta*q)` and row 1 is `rot(theta*mix)`; the 256 header bytes are zeroed and magic, tiers and encmask written; for `j = 0` to `tiers - 1` the tier record is written (side `side / 3^j`, hop 0, sub 0, period `3^j`, src = field A's base, dst = field B's base, view = the view's base or 0 for tier 0, origin 0, volume) and both of its field buffers and its view are zeroed over the tier's volume. Returns 0.

**3.4 `rd_hop(n i32) -> i32` and `rd_hop_inv(n i32) -> i32`.** With no stack both return 0 and do nothing. `n` is signed; `n <= 0` takes no hop. Both return tier 0's `hop` after the call.

`rd_hop`: for each of `n` fine hops, for `j = 0` up to `tiers - 1`: `s = sub_j + 1`; if `s = period_j` then `sub_j = 0` and `step(j)`, else `sub_j = s`.

`step(j)`, with `h = hop_j`: `shift(tier j, a_h, w_h, forward)`; then, if bit `j` of encmask is set and `hit(schedule, h)`, `pulse(tier j, forward)`; then `h = h + 1`; if `h = 15` then `h = 0` and, for `j = 0`, `beats = beats + 1`; `hop_j = h`.

`rd_hop_inv`: for each of `n` fine hops, for `j = tiers - 1` down to 0: if `sub_j = 0` then `sub_j = period_j - 1` and `unstep(j)`, else `sub_j = sub_j - 1`.

`unstep(j)`, with `h = hop_j`: if `h = 0` then `h = 14` and, for `j = 0`, `beats = beats - 1`; else `h = h - 1`. Then, if bit `j` of encmask is set and `hit(schedule, h)`, `pulse(tier j, inverse)`; then `shift(tier j, a_h, w_h, inverse)`; `hop_j = h`.

So tier `j` takes one hop of its own beat for every `3^j` fine hops, on the fine hop that completes the count; its beat is `15 * 3^j` fine hops. A tier's hop of weight `w` moves its field `w` of its own sites, which are `3^j` fine sites each.

**3.5 `rd_shift(j i32, axis i32, w i32, inv i32) -> i32` and `rd_encounter(j i32, inv i32) -> i32`.** One bare operation on tier `j`: no clock moves, no schedule is asked. `rd_shift` returns 1 and does nothing when `j >= tiers`, `axis > 2`, `inv > 1`, `w = 0` or `w > side_j`; else `shift(tier j, axis, w, inv)` and 0. `rd_encounter` returns 1 when `j >= tiers` or `inv > 1`; else `pulse(tier j, inv)` and 0. These are how a host takes a walk the beat does not hold: a frame with every hop three times as long (gate G-RD4), a double hop as two unit moves, a pulse at a hop of its choosing.

**3.6 Pointers.** `rd_header_ptr() -> i32` is `0x300000`. `rd_field_ptr(j) -> i32` is `src_j`, or 0 when `j >= tiers`. `rd_view_ptr(j) -> i32` is `view_j` (0 for tier 0), or 0 when `j >= tiers`. `rd_hopcode(p i32) -> i32` is the code of hop `p` in the table of 3.2, or `-1` when `p > 14` (unsigned).

### 4. The view: 27 sites to 1, stacked

**4.1 The view of tier `j` (1 to `tiers - 1`) from the tier below.** The source is tier 0's field (`src_0`, stride 96) for `j = 1`, and tier `j-1`'s view records (stride 192) for `j >= 2`. Let `lc = side_j`, `lf = 3*lc`, `(ox, oy, oz)` tier `j`'s origin. Coarse sites are taken in raster order, `X` fastest, then `Y`, then `Z`; at each, components `c = 0` to 5 in order:

```
sum = (0, 0);  total = 0
for dz = 0, 1, 2:   z = 3*Z + oz + dz;   wz = (z >= lf);   if wz: z = z - lf
  for dy = 0, 1, 2:   y = 3*Y + oy + dy;   wy = (y >= lf);   if wy: y = y - lf
    for dx = 0, 1, 2:   x = 3*X + ox + dx;   wx = (x >= lf);   if wx: x = x - lf
      v = the child's amplitude c at source site x + lf*(y + lf*z)
      total = total + (sq(v) when j = 1;  the child's W_c when j >= 2)
      if wx: v = cmul(v, TW_x);   if wy: v = cmul(v, TW_y);   if wz: v = cmul(v, TW_z)      in this order
      sum = sum + v
a_c = sum * 0.19245008972987526          each lane
W_c = total
D_c = total - sq(a_c)
```

`0.19245008972987526` is the family's `INVROOT27`. `total` takes the child before the twist turns it. `D_c` is the rounded difference and is not clamped: the identity `D_c = W_c - sq(a_c)` holds on bits, and a `D_c` of a block that drops nothing can be a rounding below zero.

In words a reader can retell: `a` is what a reader three times as wide holds of the 27 sites, `W` is everything that was there, `D` is what that reader cannot see. With origin 0 no child is past the box edge and no twist enters.

**4.2 `rd_view() -> i32`.** Returns 1 with no stack. Else takes the views of tiers 1, 2, ... in that order, each from the one below, and returns 0. No field and no clock changes.

**4.3 `rd_set_origin(j i32, ox i32, oy i32, oz i32) -> i32`.** Returns 1 when `j = 0`, `j >= tiers` or a value is above 2; else stores the three and returns 0. It takes effect at the next view.

**4.4 `rd_sync() -> i32`.** The readers begin. Returns 1 with no stack. Else: `rd_view`'s work; then for `j = 1` to `tiers - 1`, the six amplitudes of each view record are copied to the same site of tier `j`'s field (`src_j`), and `hop_j = 0`, `sub_j = 0`. Tier 0's field and clock are left as they are. A reader's phase is tier 0's `hop` at the call.

**4.5 `rd_defect(j i32) -> i32`.** The price of tier `j`'s view over the walk since the sync. Returns 1 when `j = 0` or `j >= tiers`. Else: `rd_view`'s work; then, over tier `j`'s sites in raster order and components 0 to 5 in order, with `a` the view's amplitude and `f` the tier's own field's:

```
res0 = res0 + sq(a - f)        the difference lane by lane, then sq
res1 = res1 + sq(a)
res2 = res2 + W_c
res3 = res3 + sq(f)
```

each from `+0.0`; the four are stored at header 32, 40, 48, 56. Returns 0. `sqrt(res0 / res1)` is the distance between what the tier sees of the fine walk and what its own walk made of what it saw, per unit of kept norm. `res1 / res2` is the kept share.

### 5. The reads and the turns

**5.1 The wave table.** `wave(l, chi)`: `step = 6.283185307179586 / l` (the f64 nearest to `2 pi`, bits `0x401921fb54442d18`, divided by `l` as f64); entry `t` (0 to `l - 1`) of `RDTAB` is `cis(t * step + chi)`. A mode number `m` (signed) is brought into `0 .. l-1` by `((m rem l) + l) rem l`, signed remainders. The phase index of site `(x, y, z)` is `(mx*x + my*y + mz*z) rem l`.

**5.2 `rd_mode(j i32, mx i32, my i32, mz i32, axis i32) -> i32`.** Returns 1 when `j >= tiers` or `axis > 2`. Else `wave(side_j, 0)`, and over tier `j`'s own field in raster order, with `u_k`, `d_k` the up and down amplitudes of copy `k` and `(co, si)` the site's table entry:

```
c_k = sq(u_k) + sq(d_k)                       k = 0, 1, 2
rho = c_0 + (c_1 + c_2)
s   = ((0 + t_0) + t_1) + t_2,   t_k = 2 * dot(u_k, d_k)          axis 0
                                  t_k = 2 * dot(ti(u_k), d_k)      axis 1
                                  t_k = sq(u_k) - sq(d_k)          axis 2
res0 = res0 + rho * co;   res1 = res1 - rho * si
res2 = res2 + s * co;     res3 = res3 - s * si
```

each from `+0.0`; stored at header 32 to 56; returns 0. So `res0 + i res1` is the density at the wave vector `2 pi (mx, my, mz) / l`, the sum of `rho(x) exp(-i k.x)`, and `res2 + i res3` is the same for the spin along the axis. No field and no clock changes; `RDTAB` is overwritten.

**5.3 `rd_kick(j i32, axis i32, mx i32, my i32, mz i32, s f64, chi f64) -> i32`.** Returns 1 when `j >= tiers` or `axis > 2`; then 2 when `s` or `chi` is not `angle_ok`. Else `wave(side_j, chi)`; then every entry `t` becomes `cis(s * (the entry's cosine))`; then at every site in raster order, for copies 0, 1, 2 in order, with `(co, si)` the site's entry and `u`, `d` the copy's old amplitudes:

```
axis 0:  u' = u*co + ti(d)*si          d' = ti(u)*si + d*co
axis 1:  u' = u*co + d*si              d' = d*co - u*si
axis 2:  u' = cmul(u, (co, si))        d' = cmul(d, (co, -si))
```

lane by lane, in place. Returns 0. This is `exp(i phi sigma_axis)` on the spin of every copy, with `phi = s cos(2 pi (mx x + my y + mz z) / l + chi)` at the site: a link pulse across the wave. It moves no clock. A host places it between two hops.

**5.4 `rd_read(j i32, nx f64, ny f64, nz f64, angle f64) -> i32`.** The read as one reader branch sees it. Returns 1 when `j >= tiers`; then 2 when a component is not `bounded`, the angle is not `angle_ok`, or `r = sqrt((nx*nx + ny*ny) + nz*nz)` is not above 0. Else `ax = nx / r`, `ay = ny / r`, `az = nz / r`, `(co, si) = cis(angle)`; these five are stored at `RDTAB + 0, 8, 16, 24, 32` (and `az` again at 40); then at every site in raster order, for copies 0, 1, 2 in order:

```
au = u*az + cmul(d, (ax, -ay))
ad = cmul(u, (ax, ay)) - d*az
u' = u*co - ti(au)*si
d' = d*co - ti(ad)*si
```

lane by lane, in place, both from the old `u` and `d`. Returns 0. This is `cos(angle) psi - i sin(angle) (n.sigma) psi`. A reader that reads with strength `theta` holds two branches, `eps = +1` and `-1`; an instance carries one, and the host passes `angle = eps * theta` after the hops it reads at. The cadence and the order of travel and read are the host's.

### 6. Marks

**`rd_marks(cap i32, j i32, what i32, scale f64) -> i32`** writes the marks of one tier into the family's buffer (`rs_marks_ptr()`, `rs_mark_count()`), heaviest first, and returns the count written.

1. The family's `$marks_begin(cap)`: the count is zeroed and the cap is clipped to 2,048 (unsigned). Header `lit` is zeroed.
2. Zero marks are written, and 0 returned, when `j >= tiers`, `what > 2`, or `j = 0` with `what` not 0.
3. `what = 0`: the tier's own field (`src_j`, stride 96). `what = 1` and `2`: the tier's view records (stride 192) as they were last taken; `rd_view`, `rd_sync` or `rd_defect` takes them.
4. The weight of a site, with `c_k = sq(u_k) + sq(d_k)` over its first 96 bytes: `what = 0, 1`: `w = c_0 + (c_1 + c_2)`. `what = 2`: `w = ((((D_0 + D_1) + D_2) + D_3) + D_4) + D_5`.
5. A site is lit when `w > 1e-8` (the family's floor). `lit` is the count of lit sites, whatever the cap.
6. The marks are the `min(cap, lit)` heaviest lit sites, heaviest first; of two sites with the same weight the lower raster index comes first. A cap of 0 writes nothing and still counts `lit`.
7. Each mark is one call of the family's `$put52`, the 52-byte record: f32 `pos` at 0, 4, 8; f32 `size` at 12, 16, 20; f32 `aux` at 24, 28, 32; f32 `angle` at 36; bytes R, G, B, A at 40 to 43; i32 `tag` at 44; u8 `kind` 48, `detail` 49, `flags` 50, `variant` 51. Every float is computed in f64 and demoted once.

| field | value |
|---|---|
| `kind` | 7, a sphere |
| `pos` | for each axis, with `X` the site's coordinate, `P = 3^j`, `O = sum over i = 1..j of 3^(i-1) * origin_i` on that axis, `inv = 1 / side_0`: `p = ((P*X + O) as f64 + 0.5*P) * inv - 0.5`; if `p >= 0.5` then `p - 1`. The box is the unit cube about the origin. |
| `size` | `(sqrt(w) * scale, P * inv, 0)`: the radius, and the block's edge in box units |
| `aux` | `(kept, fine, lost)`: `kept = c_0 + (c_1 + c_2)`; `fine` the six `W_c` summed left to right; `lost` the six `D_c` summed left to right; `fine = lost = 0` for `what = 0` |
| `angle` | 0 |
| R, G, B, A | `what = 2`: `f4 3f 5e ff`. Else by the heaviest copy: copy 0 when `c_0 >= c_1` and `c_0 >= c_2`: `38 bd f8 ff`; else copy 1 when `c_1 >= c_2`: `f5 9e 0b ff`; else copy 2: `34 d3 99 ff` |
| `tag` | the site's raster index plus one |
| `detail` | `j` |
| `flags` | `2` when this call writes more than 512 marks, else `0`. The byte is the drawer's (`engine/crates/holon-draw/web/draw.js`, the record's header): bit 1 asks for its lighter sphere, bit 0 is its pin and stays 0. The kind of weight is not in the record: the host passed it. |
| `variant` | 0 |

8. `lit` is stored at header 16. No field, view or clock changes. `RDHEAP` is scratch. `scale` is not tested: the host passes a finite number.
9. After the call the family's buffer stays open at the cap passed (clipped to 2,048). A host adds records of its own, such as the box's twelve lines, with the family's `rs_put52`, which writes one record and returns 1 while the count is below that cap, and returns 0 and writes nothing at the cap; then one `rs_marks_end()`, which returns the count. A host that wants `B` blocks and twelve lines finds a tier with `lit <= B` and calls `rd_marks(B + 12, j, what, scale)`.

A host finds the tier that fits a budget with count-only calls: for `j` from 0 up, `rd_marks(0, j, what, scale)` and header `lit`; the first tier with `lit <= budget` is drawn with a second call.

### 7. Exports, all of them

The family's 42, as in `kernel_relational_simd.wasm` (sha256 `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`), in this order: `memory rs_marks_ptr rs_cube_ptr rs_contacts_ptr rs_nodes_ptr rs_style_ptr rs_points_ptr rs_mark_count rs_events rs_turn rs_pulses rs_hit rs_completed rs_prefix_pulses rs_kept_turn rs_init rs_origin rs_amplitude rs_coincident rs_begin rs_step rs_beat rs_reduce fd_field_ptr fd_side fd_volume fd_field_bytes fd_set_twist fd_init fd_set_cell fd_get_re fd_get_im fd_beat fd_beat_inv fd_norm2 fd_copy_norm2 fd_charge_current rs_marks_begin rs_marks_end rs_put52 rs_scene_marks fd_scene_marks`.

Then the reader's 17, in this order:

| export | signature | codes | section |
|---|---|---|---|
| `rd_header_ptr` | `() -> i32` | | 3.6 |
| `rd_field_ptr` | `(j i32) -> i32` | 0: no such tier | 3.6 |
| `rd_view_ptr` | `(j i32) -> i32` | 0: no such tier, or tier 0 | 3.6 |
| `rd_init` | `(side i32, tiers i32, encmask i32, schedule i32, theta f64, q f64, mix f64) -> i32` | 1 side, 2 tiers, 3 mask, 4 schedule, 5 angles | 3.3 |
| `rd_set_origin` | `(j i32, ox i32, oy i32, oz i32) -> i32` | 1 | 4.3 |
| `rd_hop` | `(n i32) -> i32` | returns tier 0's place | 3.4 |
| `rd_hop_inv` | `(n i32) -> i32` | returns tier 0's place | 3.4 |
| `rd_shift` | `(j i32, axis i32, w i32, inv i32) -> i32` | 1 | 3.5 |
| `rd_encounter` | `(j i32, inv i32) -> i32` | 1 | 3.5 |
| `rd_view` | `() -> i32` | 1: no stack | 4.2 |
| `rd_sync` | `() -> i32` | 1: no stack | 4.4 |
| `rd_defect` | `(j i32) -> i32` | 1 | 4.5 |
| `rd_mode` | `(j i32, mx i32, my i32, mz i32, axis i32) -> i32` | 1 | 5.2 |
| `rd_kick` | `(j i32, axis i32, mx i32, my i32, mz i32, s f64, chi f64) -> i32` | 1 tier or axis, 2 angle | 5.3 |
| `rd_read` | `(j i32, nx f64, ny f64, nz f64, angle f64) -> i32` | 1 tier, 2 axis or angle | 5.4 |
| `rd_hopcode` | `(p i32) -> i32` | -1: no such hop | 3.6 |
| `rd_marks` | `(cap i32, j i32, what i32, scale f64) -> i32` | returns the count | 6 |

The fragments call these internal functions of the family and no others. From `00`: `$zero16 $complex $cis $cmul $conj $times_i $sqnorm $dot $angle_ok $bounded`. From `20`: `$hopcode $shift $fd_hit $fd_encounter $fd_set_twist $prepare_rotation`. From `50`: `$marks_begin $put52 $marks_end`. They read and set these globals of the family: `$L $L2 $V $FSIZE $SRC $DST` (kept and given back around every use), `$SCHEDULE $CHARGE $FDTHETA $MIX` (set by `rd_init`), `$TW $ROT $INVROOT27` (read).

### 8. Gates (each compares the kernel with the reference, with the family, or with a derived number)

`u = 2^-53`. A gate that throws or traps is that gate RED. A red gate means no pin is taken and nothing ships.

**The rounding count the bars are made of.** First order in `u`, worst case: every f64 sum, difference, product, quotient and root is the exact result times `1 + e` with `abs(e) <= u`; halving, negation and copying are exact; errors add in absolute value; a sum of moduli becomes a norm by Cauchy and Schwarz. Relative to the 2-norm of the field an operation acts on:

| operation | count | why |
|---|---|---|
| a hop, no twist, axes 0 and 1 | `2 u` | one rounded sum in the projection, one in the recombination; the two projections carry half the squared norm and the recombination has norm `sqrt 2` |
| a hop, no twist, axis 2 | 0 | a copy; and with a zero twist the table is exactly `(1, 0)` and the wrap product is exact |
| a hop under a twist | `5 u` | the wrap product is two products and a sum on each lane, `2 sqrt 2 u < 3 u` more |
| a pulse | `8 u` | two layers of three shears, each a product and a sum, with shear coefficients below 0.05 |
| a view at origin 0 | `27 u` of the norm below | 26 rounded sums and the scale |
| a view at an origin under a twist | `36 u` | up to three wrap products on a child |
| a sum of `n` terms of one sign | `(n - 1) u` relative | sequential sum |
| `sq` | `2 u` relative | two products and a sum |
| `cis` | `4 u` absolute on each of the two | the reduced angle within `u`; the nested series within `3 u`; measured `1.0 u` against the host at 20,021 angles |

These counts are this author's. The second author derives them again from the contract before the freeze; a count that comes out larger replaces the one here by an amendment committed before any pin.

- **G-RD0, the build and the census.** EXACT. `build_reader_simd.sh` exits 0 and prints `imports=0`, `exports=59`, `pages=549`; the 59 export names are those of section 7 in that order; `sha256sum -c pins_reader_simd.sha256` passes. Prototype: 18,362 bytes, sha256 `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`.
- **G-RD1, the family is unchanged.** EXACT. One script of family calls is run on the committed `kernel_relational_simd.wasm` and on this tier, the tier's run with reader calls in between: `rs_init(729, 1)`, `rs_beat(0)`, `rs_beat(1)`, `rs_reduce()`, `rs_scene_marks(2048, 0)`, `rs_mark_count()`, `rs_events()`, `rs_pulses()`, `rs_turn()`, `fd_init(12, 1, pi/24, -1/3, 0.25)`; [tier only: `rd_init(18, 3, 1, 1, pi/24, -1/3, 0.25)`, the random state of seed 8 written to tier 0, `rd_sync()`]; `fd_set_twist(0.3, -0.7, 1.1)`; the random state of seed 7 written to the `fd_` field; `fd_beat(1)`; [tier only: `rd_hop(7)`, `rd_view()`, `rd_defect(2)`, `rd_mode(0, 1, 2, 3, 1)`, `rd_kick(0, 2, 0, 1, 0, 0.3, 0.1)`, `rd_shift(1, 2, 2, 0)`, `rd_encounter(2, 1)`, `rd_hop_inv(3)`, `rd_set_origin(1, 1, 1, 1)`]; then `fd_side()`, `fd_volume()`, `fd_field_bytes()`, `fd_field_ptr()`, `fd_beat(1)`, `fd_beat_inv(1)`, `fd_norm2()`, `fd_copy_norm2(1)`, `fd_charge_current(0)`, `fd_charge_current(2)`, `fd_scene_marks(2048, 0.055)`. Every return is the same value on both, and pages 0 to 47 are the same bytes. Prototype: 0 differing bytes, 0 differing returns.
- **G-RD2, fifteen hops are one beat.** EXACT. For sides 6, 12, 18, 24, schedules 0, 1, 2 and twists `(0, 0, 0)`, `(0.3, -0.7, 1.1)`, `(1.9, 0.4, -2.2)` (36 cases): `fd_init(L, s, pi/24, -1/3, 0.25)`, `rd_init(L, 1, 1, s, pi/24, -1/3, 0.25)`, the twist, the random state of seed `100 + case` in both fields; fifteen `rd_hop(1)`, each returning `(h + 1) mod 15`; `fd_beat(1)`; the two fields are the same bytes; `fd_beat_inv(1)` and `rd_hop_inv(15)`; the same bytes again; `fd_side`, `fd_volume`, `fd_field_bytes` as before. Prototype: 0 forward, 0 backward, 0 against the hop reference of Appendix R after every hop (sides 6 and 12) and after the fifteenth (all), 0 family globals moved.
- **G-RD3, the reference, bit for bit.** EXACT. `reader_ref.mjs` and the kernel run the same script on four stacks and every byte the contract names is compared after every step: side 18 with 3 tiers, mask 5, schedule 1, twist `(0.3, -0.7, 1.1)`, origins `(1, 2, 0)` and `(2, 0, 1)`; side 18 with 3 tiers, mask 7, schedule 0, no twist; side 12 with 2 tiers, mask 1, schedule 2, twist `(1.9, 0.4, -2.2)`, origin `(2, 2, 2)`; side 54 with 4 tiers, mask 0, schedule 1, twist `(0.05, 0.02, -0.03)`, origins `(1, 0, 2)`, `(0, 1, 1)`, `(2, 2, 0)`. The script: `rd_init`, the twist, the origins, the random state of seed `4000 + stack`; `rd_view` (views); `rd_sync` (fields, views); `rd_hop(22)` (9 at side 54) (fields, clocks); `rd_defect(j)` for every `j >= 1` (the four results, views); `rd_mode(j, m, axis)` for every tier and `(m, axis)` in `((0,0,0), 0)`, `((1,-2,3), 1)`, `((0,1,0), 2)`, `((-5,7,40), 0)` (results); `rd_kick(j, a, 1, -2, 3, 0.37 - 0.1 a, 0.2 a)` for `j = 0, 1` and `a = 0, 1, 2` (fields); `rd_read(0, 0.3, -1.1, 0.7, 0.37)` and `rd_read(1, 1, 1, 1, -0.05)` (fields, the table); `rd_hop_inv(31)` (5 at side 54) (fields, clocks); `rd_marks` as in G-RD8 (the records, `lit`); the tables `TW` and `ROT`. Not run: no second author exists. Prototype: this contract's author's twin, which takes nothing from kernel memory, 0 differing bytes in view, sync, hop, hop back, clocks, defect, mode, kick, read and tables (`W/t_twin.mjs`); the same twin with one sum regrouped and the scale as a division shows 108,698 differing view bytes.
- **G-RD4, the driven frame closes.** For sides 6, 12, 18, each with (no pulse, no twist) and (pulse, twist `(0.3, -0.7, 1.1)`), and each of the beat's three frames `c` (18 cases): `rd_init(L, 2, 0, 1, pi/24, -1/3, 0.25)`, the twist, the random state of seed `300 + case`, `rd_sync()`; for the five hops `h = 5c .. 5c + 4`: `rd_shift(0, a_h, 3 w_h, 0)` and `rd_shift(1, a_h, w_h, 0)`, and in the pulsed cases `rd_encounter(0, 0)` and `rd_encounter(1, 0)` when `hit(1, h)`; `rd_defect(1)`. With `d = sqrt(res0 / res1)` and `kappa = sqrt(res2 / res1)`: `d <= (95 kappa + 41) u`. Count: the fine path is five hops and two pulses (`5*5 + 2*8 = 41`) and a view (27), all per unit of fine norm; the coarse path is a view (27) per unit of fine norm and 41 per unit of kept norm. Prototype: largest `d` 4.417e-16; largest `kappa` 5.695, bar there 6.462e-14; the largest value is 0.0073 of its bar.
- **G-RD5, the third-order law.** Side 18 to 6, free walk (mask 0). For the directions `(1,0,0)`, `(1,1,0)/sqrt 2`, `(1,1,1)/sqrt 3`, `(2,1,-1)/sqrt 6`, `(0.36, 0.48, 0.8)` and `r` in 0.4, 0.1, 0.0125 (15 cases), `kappa = r * direction`: `rd_init(18, 2, 0, 1, pi/24, -1/3, 0.25)`, `fd_set_twist(18 kappa)`, the plane wave of seed `500 + case`, `rd_sync()`, `rd_hop(15)`, `rd_defect(1)`, `d = sqrt(res0 / res1)`. The algebra: on a plane wave a hop along axis `a` by `w` sites is the 2 by 2 matrix `exp(-i kappa_a w sigma_a)`; `A` is the product of the fifteen hops of the beat, `B` the product of the first frame's five hops at three times the angle (in fifteen fine hops the coarse tier takes its first five, and one of its sites is three fine sites); `alg = norm_F(A - B) / sqrt 2`. Bar: `abs(d - alg) <= (560 + 1306 alg) u`. Count: the two lattice paths `(129 kappa_n + 25)` with `kappa_n <= 1.056` the fine norm over the kept norm (fifteen fine hops and a view, 102; a view, 27; five coarse hops, 25), 162; the host's plane wave 9; the twist table against the wave 55; the host's twenty matrix products 334; the two sums of 1,296 terms `1306 alg`. Prototype: largest difference 7.216e-15, 0.0348 of its bar (6.217e-14 at `alg = 0`, 2.219e-13 at the largest `alg`, 1.1019). Pinned with it, `d / r^3` at `r = 0.0125` to four decimals: `(1,0,0)` 0.0000, `(1,1,0)` 27.1913, `(1,1,1)` 31.2935, `(2,1,-1)` 23.7702, `(0.36, 0.48, 0.8)` 30.9561.
- **G-RD6, the view and its ledger.** (a) EXACT: at every record and component `D_c` is `W_c - sq(a_c)` on bits (inside G-RD3). (b) Side 18, 3 tiers, the random state of seed 900: `abs(sum W_j - 1)` and `abs(sum sq(a_j) + sum D_j - sum W_j)` for `j = 1, 2`, and for the plane wave `kappa = (0.036, 0.048, 0.08)` of seed 901 under its twist, `abs(sum D_1 - (1 - F(1)))` and `abs(sum D_2 - (1 - F(1) F(3)))` with `F(m) = product over axes of ((1 + 2 cos(m kappa_a)) / 3)^2`: each `<= (13 V + 124) u` with `V = 5832`, which is 8.431e-12 (the host's normalising sum of `12 V` squares and the ledger's sums; 124 for the wave and two views). (c) One site of amplitude 1 at `(9, 9, 9)`, component 0: the kept norm is `1/27` at tier 1 and `1/729` at tier 2 and the dropped `26/27` and `728/729`, each within `2 u`. (d) An origin is a translation: with twist `(0.3, -0.7, 1.1)` and origin `(1, 2, 0)`, the view of a field equals the view at origin 0 of the same field moved by the origin, the host turning the wrapped sites by `TW` with `cmul` in the order x, y, z: the amplitudes EXACT, and every `W_c` within `108 u W_c` (three wrap products at `17.1 u` on the squared modulus, the two `sq`, the two sums of 27). Prototype: (b) 1.565e-14; (c) 6.939e-18; (d) 0 differing bytes and 3.54 in units of `u W`.
- **G-RD7, the kick and the mode read.** Side 12. (a) For each axis, the random state of seed `40 + axis`, `rd_kick(0, axis, 1, -2, 3, 0.37, 0.2)`: the weight `sq(u) + sq(d)` of every site and copy is kept within 26 units of `u` times itself, and the field moved (largest change above 1e-3). (b) Then `rd_kick` with `-0.37`: every component is back within 20 units of `u` times its site and copy's amplitude. (c) Mode zero against the family: the same random state in `fd_` and tier 0; `rd_mode(0, 0, 0, 0, a)` gives `res0 = fd_norm2()` and `res2 = fd_charge_current(a)` within `2 (V + 6) u`, 3.850e-13 at `V = 1728`, and `res1 = res3 = 0`. (d) A density wave: one component with squared modulus `(1 + cos theta) / V`, `theta = 2 pi m.x / 12`, for `m = (1,0,0)`, `(1,1,-1)`, and `(1 + sin theta) / V` for `m = (0,2,0)`: `rd_mode(0, m, 2)` reads `1/2`, and `-i/2` for the sine, in density and in spin along z, within `(V + 45) u`, 1.968e-13. (e) The Bessel identity: a uniform spin along x, `rd_kick(0, 2, 0, 1, 0, s, 0)` for `s = 0.1, 0.4`; `rd_mode(0, 0, 1, 0, 1)` reads `res2 = -(J_1(2s) - J_11(2s) + J_13(2s))` (on a side of 12 the harmonics 11 and 13 fold onto 1), `res3 = res0 = res1 = 0`, and `rd_mode(0, 0, 0, 0, 0)` reads `res2 = J_0(2s) + 2 J_12(2s)`; the same about x (a spin along y, read along z, wave `(0,0,1)`) and about y (a spin along z, read along x, wave `(1,0,0)`) at `s = 0.3`; each within `(V + 45) u`. Prototype: (a) 5.28, (b) 2.90, (c) 9.992e-16, (d) 4.552e-15, (e) 4.330e-15 about z and 2.609e-15 about x and y.
- **G-RD8, the marks.** EXACT. Side 18, 3 tiers, the random state of seed 60 with four sites of one equal weight (sites 5, 700, 701, 4000: one component of 0.25) and a heavy site in each copy (site 3000 copy 0 at 0.5, site 3001 copy 2 at 0.4, site 17 copy 1 at 0.3), origins `(1, 0, 2)` and `(2, 1, 0)`, `rd_view()`. The records of `rd_marks(64, 0, 0, 0.055)`, `rd_marks(5000, 0, 0, 0.055)`, `rd_marks(512, 0, 0, 0.055)`, `rd_marks(513, 0, 0, 0.055)` (the edge of the lighter sphere: `flags` 0 on all 512, 2 on all 513), `rd_marks(2048, 1, 1, 0.1)`, `rd_marks(100, 1, 2, 0.1)`, `rd_marks(2048, 2, 1, 0.1)`, `rd_marks(3, 2, 2, 0.1)`, then after `rd_sync()` and `rd_hop(4)`, `rd_marks(2048, 1, 0, 0.1)`, `rd_marks(2048, 2, 0, 0.1)`, and `rd_marks(0, 0, 0, 0.055)`, are the rule of section 6 field by field, and `lit` is the rule's count; `rd_marks(10, 3, 0, 1)`, `rd_marks(10, 0, 1, 1)`, `rd_marks(10, 1, 3, 1)` write nothing and leave `lit` 0; an empty field writes nothing. (e) A host's records (rule 9): on a fresh stack of side 18 with 3 tiers, with the random state of seed 61 and `rd_view()`: `rd_marks(228, 1, 1, 0.1)`, `rd_marks(216, 1, 1, 0.1)`, `rd_marks(220, 1, 1, 0.1)`; with five sites lit (sites 5, 700, 701, 4000, 3000: component 0 at 0.4): `rd_marks(64, 0, 0, 0.055)`, `rd_marks(14, 0, 0, 0.055)`; with the random state again: `rd_marks(2048, 2, 1, 0.1)`. After each, twelve calls `rs_put52(2, -0.5 + 0.01 i, 0.5, -0.5, 0.004, 0, 0, 0.5, 0.5 - 0.02 i, -0.5, 0, 0xffc7b08f, 0, 0, 0, 0)` for `i = 0` to 11 and one `rs_marks_end()`. The marks written are 216, 216, 216, 5, 5, 8 and the records appended 12, 0, 4, 12, 9, 12; `rs_marks_end()` and `rs_mark_count()` return their sum; no byte of the marks written before moves; each appended record is the family's 52 bytes for those sixteen values (kind 2, colour bytes `8f b0 c7 ff`, tag 0). Prototype: written and lit 64 of 5832, 2048 of 5832, 512 of 5832, 513 of 5832, 216 of 216, 100 of 216, 8 of 8, 3 of 8, 216 of 216, 8 of 8, 0 of 5832; 0 wrong marks, 0 wrong counts, 0 of the six append cases off; the first seven tags 3001, 3002, 18, 6, 701, 702, 4001.
- **G-RD9, a read moves nothing.** EXACT. Side 18, 3 tiers, mask 1, after `rd_sync()` and `rd_hop(7)`, with a random `fd_` field of side 12 beside it. A hash of the walk (header bytes 0 to 15, 20 to 31 and 64 to 255, and both buffers of every tier), of the family's pages (`0x40000` to `0x300000`, and bytes 0 to 15 and 24 to `0x15000`), and of the views. `rd_view` leaves the walk and the family as they were; `rd_defect(1)`, `rd_defect(2)`, `rd_mode(0, 1, 2, 3, 0)`, `rd_mode(2, 1, 0, 0, 2)`, and `rd_marks` at the three tiers leave walk, family and views as they were. Then `rd_hop(8)`: the walk equals the walk of a fresh stack taken through `rd_sync()` and `rd_hop(15)` with no read between. Prototype: 0 reads moved something; the two walks are equal.
- **G-RD10, the clocks.** Side 18, 3 tiers, mask 1, the random state of seed 31, `rd_sync()`. After every one of 150 `rd_hop(1)`, after `rd_hop(75)`, and after every one of 225 `rd_hop_inv(1)`: `hop_j = floor(n / 3^j) mod 15`, `sub_j = n mod 3^j`, `beats = floor(n / 15)`, EXACT. Back at `n = 0` the three fields equal their start: tier 0 in 2-norm, and the largest component over the three, within `2040 u`, 2.265e-13 (30 beats of tier 0 at ten two-count hops and six pulses each). One more `rd_hop_inv(1)`: `beats = -1`, `hop_0 = 14`, `hop_1 = 14`, `sub_1 = 2`, `sub_2 = 8`, EXACT. Prototype: 0 wrong clock words; 1.437e-15 in 2-norm, 2.342e-17 largest component.
- **G-RD11, the refusals.** EXACT. `rd_init` with side 1, 56, 7; tiers 0, 5, and 3 at side 12; mask 4 at 2 tiers; schedule 3; theta 1e101; `theta*q = 1e7`; and `rd_init(54, 4, 15, 2, ...)` returns 1, 1, 1, 2, 2, 2, 3, 4, 5, 5, 0. On that largest stack the header reads magic, 4 tiers, tier 3 of side 2 and period 27, tier 0 of volume 157,464. Then: `rd_set_origin(0,..)`, `(4,..)`, `(1, 3, 0, 0)`, `(3, 2, 2, 2)` return 1, 1, 1, 0; `rd_shift(4, 0, 1, 0)`, `(0, 3, 1, 0)`, `(0, 0, 0, 0)`, `(3, 0, 3, 0)`, `(0, 0, 54, 2)` return 1 each; `rd_encounter(4, 0)`, `(0, 2)`; `rd_defect(0)`, `(4)`; `rd_mode(4, ..)`, `(0, 0, 0, 0, 3)`; `rd_kick(4, ..)`, `(0, 3, ..)` return 1 each; `rd_kick(0, 0, 0, 0, 0, 1e7, 0)` returns 2; `rd_field_ptr(4)`, `rd_view_ptr(4)`, `rd_view_ptr(0)` return 0; `rd_read(4, 1, 1, 1, 0.1)` returns 1; `rd_read` with the axis `(0, 0, 0)`, `(1e101, 0, 0)`, `(NaN, 0, 1)` and with the angle 1e7 returns 2; `rd_read(3, 1, 1, 1, 0.1)` returns 0; `rd_hopcode(15)` and `rd_hopcode(-1)` return -1; `rd_hopcode(0..14)` is the table of 3.2. Prototype: 0 wrong codes.
- **G-RD12, the cost.** On a quiet machine, best of 5; left out of CI by `--no-cost`. (a) At side 24, one tier, pulses on: 300 `rd_hop` cost at most 1.24 times 20 `fd_beat`. The two are the same shifts and pulses; 1.24 is the geometric middle of 1 and 1.537, the lowest ratio the plant P-RD12 showed. (b) The staked benchmark against the reference: fifteen hops at side 54 with four tiers, pulses on tier 0, are faster in the kernel than fifteen hops of tier 0 alone in the Node reference. Prototype: ratio 0.939, 0.953, 0.995 and 0.978 on four runs; reference over kernel 2.05, 2.38, 1.88 and 2.71 (on the last run 113.7 ms against 308.0 ms); the views of the largest stack 5.1 ms; 2,048 marks 7.1 ms.
- **G-RD13, the read.** (a) EXACT against the reference: side 12, the random state of seed 130, `rd_read(0, 0.3, -1.1, 0.7, 0.37)`: the field and the five table numbers. (b) The same field against the closed form `cos(angle) psi - i sin(angle) (n.sigma) psi` with the host's functions: every component within 23 units of `u` times the largest site amplitude `abs(u) + abs(d)` (the kernel 12.5, the host 10). (c) Then `rd_read` with `-0.37`: back within 44 units. Then four `rd_read(0, 1, 1, 1, pi/2)`: back within 72 units. (d) Against an independent program: side 28, one site lit at the middle in spin up and in spin down, fifteen times `rd_hop(1)` then `rd_read(0, 1, 1, 1, eps * pi/60)`, on two instances `eps = +1, -1`: the overlap of the two branches is `0.885684 + 0.045337 i` for spin up, and the spreads `<x^2>, <y^2>, <z^2>` in cells, averaged over the two spins and the two branches, are `1.280761 2.088295 1.253129`, each within 5e-7, half a unit of the last decimal printed by the read-walk explorer's `field_reader.mjs`. Prototype: (a) 0 and 0 bytes; (b) 0.96; (c) 0.96 and 4.82; (d) 4.42e-7.

The random state of seed `s` on side `L`: the stream `g` is mulberry32 (`a = a + 0x6D2B79F5`; `t = imul(a xor a >>> 15, 1 or a)`; `t = t + imul(t xor t >>> 7, 61 or t) xor t`; the value `((t xor t >>> 14) >>> 0) / 4294967296`); the `12 L^3` numbers `g() - 0.5` in memory order, then scaled by one over the root of their sum of squares taken in that order. The plane wave of seed `s`: twelve numbers `chi_i = g() - 0.5`; at a site, `ph = kappa_x x + kappa_y y + kappa_z z`, component `k` is `(chi_2k cos ph - chi_2k+1 sin ph, chi_2k sin ph + chi_2k+1 cos ph)`; then scaled the same way.

### 9. Plants (each must turn its gate red)

Each plant is one exact replacement of text that occurs once in its fragment (white space free), built into a copy. The unplanted copy is built and gated first and must be all GREEN: that is the control. `A` is `60_reader_simd.wat`, `M` is `70_reader_marks_simd.wat`. The last column is what the prototype printed.

| plant | fragment | the text | becomes | gate | shown |
|---|---|---|---|---|---|
| P-RD0 | A | `(call $zero16 (global.get $RDH) (i32.const 256))` | `(memory.fill (global.get $RDH) (i32.const 0) (i32.const 256))` | G-RD0 | the build stops: "bulk memory support is not enabled" |
| P-RD1 | A | `(global.set $SRC (global.get $rd_keep_src))` | `(global.set $SRC (global.get $rd_keep_dst))` | G-RD1 | 181,883 bytes, 5 returns |
| P-RD2 | A | `(if (call $fd_hit (local.get $h)) (then (call $fd_encounter (i32.const 0))))` | `(if (call $fd_hit (i32.add (local.get $h) (i32.const 1))) (then (call $fd_encounter (i32.const 0))))` | G-RD2 | 10,755,248 bytes forward |
| P-RD2b | A | `(call $fd_encounter (i32.const 1))` | `(call $fd_encounter (i32.const 0))` | G-RD2 | 0 forward, 16,392,581 backward |
| P-RD3 | A | `(f64x2.mul (local.get $sum) (f64x2.splat (global.get $INVROOT27)))` | `(f64x2.div (local.get $sum) (f64x2.splat (f64.const 5.196152422706632)))` | G-RD3 | 108,698 view bytes |
| P-RD4 | A | `(call $shift (local.get $axis) (local.get $w) (local.get $inv))` | `(call $shift (local.get $axis) (i32.const 1) (local.get $inv))` | G-RD4 | `d` = 1.501 |
| P-RD5 | A | `(i32.store offset=4 (local.get $t) (i32.const 0))` | `(i32.store offset=4 (local.get $t) (i32.const 5))` | G-RD5 | 1.784e-1 |
| P-RD6 | A | `(else (f64.load offset=96 (i32.add (local.get $p) (i32.shl (local.get $c) (i32.const 3)))))` | `(else (call $sqnorm (local.get $v)))` | G-RD6 | ledger 9.641e-1 |
| P-RD6b | A | `(call $cmul (local.get $v) (v128.load (global.get $TW)))` | `(call $cmul (local.get $v) (call $conj (v128.load (global.get $TW))))` | G-RD6 | 3,044 amplitude bytes |
| P-RD7 | A | `(call $cmul (local.get $d) (call $conj (local.get $rot)))` | `(call $cmul (local.get $d) (local.get $rot))` | G-RD7 | Bessel 3.688e-1 |
| P-RD7b | A | `(f64.sub (local.get $r1) (f64.mul (local.get $rho) (f64x2.extract_lane 1 (local.get $ph))))` | `(f64.add (local.get $r1) (f64.mul (local.get $rho) (f64x2.extract_lane 1 (local.get $ph))))` | G-RD7 | the sine wave 1.000 |
| P-RD8 | M | `(f64.lt (local.get $wa) (local.get $wb))` | `(f64.gt (local.get $wa) (local.get $wb))` | G-RD8 | 3,688 wrong marks |
| P-RD8b | M | `(call $put52 (i32.const 7)` | `(call $put52 (i32.load offset=12 (global.get $STYLE))` | G-RD8 | 3,688 wrong marks |
| P-RD8c | M | `(local.set $lit (i32.add (local.get $lit) (i32.const 1)))` | `(local.set $lit (local.get $n))` | G-RD8 | 11 wrong counts |
| P-RD8d | M | `(i32.store offset=16 (global.get $RDH) (local.get $lit))` | `(i32.store offset=16 (global.get $RDH) (local.get $lit)) (i32.store (i32.const 20) (local.get $lit))` | G-RD8 (e) | 5 of the six append cases off; every other marks check GREEN |
| P-RD8e | M | `(i32.gt_u (local.get $n) (i32.const 512))` | `(i32.ge_u (local.get $n) (i32.const 512))` | G-RD8 | 512 wrong marks |
| P-RD9 | A | `(f64.store offset=32 (global.get $RDH) (local.get $d0))` | `(f64.store offset=8 (global.get $RDH) (local.get $d0))` | G-RD9 | 3 reads moved the walk |
| P-RD10 | A | `(local.set $h (i32.const 14))` | `(local.set $h (i32.const 13))` | G-RD10 | 691 clock words, 1.416 |
| P-RD11 | A | `(i32.gt_u (local.get $side) (i32.const 54))` | `(i32.gt_u (local.get $side) (i32.const 56))` | G-RD11 | "memory access out of bounds" |
| P-RD11b | A | `(if (i32.gt_u (local.get $p) (i32.const 14))` | `(if (i32.gt_u (local.get $p) (i32.const 15))` | G-RD11 | 1 wrong code |
| P-RD12 | A | `(call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))` | `(call $fd_encounter (i32.const 0)) (call $fd_encounter (i32.const 1)) (call $rd_unbind (local.get $t)) (local.set $h (i32.add (local.get $h) (i32.const 1)))` | G-RD12 | ratio 1.537, 1.594, 1.626, 1.649, 1.736, 1.795 on six runs |
| P-RD13 | A | `(local.set $up (call $complex (local.get $ax) (f64.neg (local.get $ay))))` | `(local.set $up (call $complex (local.get $ax) (local.get $ay)))` | G-RD13 | 73,792 bytes |

Prototype: control all GREEN; 22 of 22 caught. Each plant names the gate it must turn and is nonzero in the sector the plant acts on.

### 10. What the tier states, and what it does not

**It states:**

1. The family's field walk taken one hop at a time is the family's beat, on bits, forward and back (G-RD2).
2. The 27-to-1 view of a frame whose hops are three times as long is the frame one tier up, to the rounding count (G-RD4). This is `ForcedThree.tripled_is_driven` on the kernel.
3. On the free walk a reader that begins at a frame boundary pays at third order in the wave number, and one that begins inside a frame pays at second order (G-RD5 and its pinned decimals). Regime: side 18 to 6, plane waves, `r` from 0.0125 to 0.4 radians a site.
4. The ledger: at every block and component what was there is what is kept plus what is dropped, on bits.
5. A view, a price, a mode read and a draw change no field and no clock (G-RD9).
6. The read on one branch is a unitary turn of every site's spin about the stated axis (G-RD13).

**It does not state:**

1. A viscosity, a rent or a return. Those are the stakes' reads, on the committed walker kernel (part C).
2. That the tier map closes under the present pulse. The tier-reader explorer measured that it does not off the y axis: 0.2207 at the same angle and 1.203e-2 tripled at mix 0.25 (`conformance/unify/reader_explore/tier-reader/REPORT.md`, to be banked). The mask lets a host pulse a coarse tier; what law a coarse tier's pulse obeys is campaign work, not this contract.
3. Water. No export names an atom or a molecule.
4. A kept reader inside the kernel. An instance is one branch; the reader's record is host arithmetic over two instances.
5. Anything about more than one walker. The field is one walker's amplitude.
6. A Rust referee, a GPU tier or a native tier. Each is owed after this one ships.

**What was cut, and the smallest change that brings each back:**

| cut | why | the change |
|---|---|---|
| a mixed-tier allocator with boxes, a phase hue, a heading colour, bubbles and an info record (reader page K6, water cube B3 and B5) | it is the two page designs' law, about four times the size of `rd_marks`, and none of the three designs has run it | a third fragment `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, by an amendment, after the lead rules on the reader design's D.1 rows 1 to 13; it moves no byte and no export of this contract. Its second branch needs a second field and a second set of views: 249 pages more, 798 in all |
| the reader's cadence and order inside `rd_hop` (reader page K1) | the turn is the kernel's; when it falls is a loop in the host, and one more clock in the kernel needs its own reference | none needed: `rd_hop(1)` and `rd_read` |
| `rd_conj` (K2) | the mirror is a byte rule on the field and a negated twist, both reachable | host: `(u, d) <- (conj d, -conj u)` on the bytes at `rd_field_ptr(0)`, and `fd_set_twist` negated |
| `rd_half`, `rd_drive` (K3, K4) | `rd_shift` is both | none needed |
| `rd_phase_reset`, `rd_set_phase` | a scene starts with `rd_init`; a reader begins with `rd_sync` | none needed |
| `rd_set_cell`, `rd_seed_*` | the field is in memory at a stated layout | host writes |
| `rd_tiers`, `rd_beats`, `rd_lit` as exports | header words 4, 8, 16 | three one-line exports if a page wants names |
| a clamp on `D` | it would break the ledger on bits | the host clamps where it draws |
| the few-walker tensor, a word or a reader bit on a walker | the committed `kernel_walkers_simd.wasm` is that instrument | none |
| a twist and rotation rows for each tier | no choice of the present pulse's angle and mix closes the tier map (above); the free walk needs none | campaign work |
| sides above 54 | 54 is the largest even side divisible by 27 whose two fields fit the pages asked | a tier of its own |
| action at a distance, a weight plane filled by the host | not needed by a read here | none |


---

# B. The build and the file layout

## B.1 The files of the tier

Every path is relative to the repository root. "Builder" is the agent that writes the tier in the worktree after the lead's word; "second author" is a fresh agent that is given part A and Appendix R of this document and nothing else of it (not this part, not the fragments, not the prototype's hosts).

| # | path | what it is | written by | committed |
|---|---|---|---|---|
| 1 | `engine/kernel/SPEC_READER.md` | the contract: part A and Appendix R of this document, as one file | builder, from this document | alone, first |
| 2 | `engine/kernel/reader_ref.mjs` | the reference: every `rd_` export on plain `Float64Array`s, in the contract's operation order, with the contract's `cis`; exports of B.5 | second author | second, before any fragment |
| 3 | `engine/kernel/src_reader_simd/60_reader_simd.wat` | the walk a hop at a time, the stack, the view, the price, the mode read, the kick, the read (prototype: 1,026 lines) | builder | third, with 4 to 6 |
| 4 | `engine/kernel/src_reader_simd/70_reader_marks_simd.wat` | the marks of one tier, heaviest first (prototype: 345 lines) | builder | with 3 |
| 5 | `engine/kernel/build_reader_simd.sh` | the build (B.2; prototype: 154 lines) | builder | with 3 |
| 6 | `engine/kernel/kernel_reader_simd.wasm` | the committed binary | the build | with 3 |
| 7 | `engine/kernel/gate_reader_simd.mjs` | the gate host: G-RD0 to G-RD13 (B.4) | builder | fourth, with 8 |
| 8 | `engine/kernel/plants_reader_simd.mjs` | the plants host: the 22 replacements of A.9, each built into a scratch copy and gated (B.4) | builder | with 7 |
| 9 | `engine/kernel/pins_reader_simd.json` | the pinned numbers (B.3) | the gate host, `--write-pins`, after ALL GREEN and every plant caught | fifth, with 10 and 11 |
| 10 | `engine/kernel/pins_reader_simd.sha256` | the digest file (B.3) | builder | with 9 |
| 11 | `engine/kernel/READER_RESULTS.md` | the record: the build line, every gate line, every plant line, the machine, `wasm-tools --version`, Node's version (B.6) | builder | with 9 |
| 12 | `engine/crates/holon-kernel-ref/src/reader.rs` | the Rust referee | owed; not built in this campaign | after the tier ships |

The family's files are read where they are and are not copied or edited: `engine/kernel/src_relational_simd/00_memory_simd.wat` (sha256 `15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4`), `20_encounter_simd.wat` (`a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0`), `50_marks_simd.wat` (`8ec34e43b19e119fedcd29587234b97d96540eebdbb69b4f8182a07ebac3d8cb`), `engine/kernel/kernel_relational_simd.wasm` (10,870 bytes, `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`) and `engine/kernel/build_relational_simd.sh` (`51f51f7e2f03b52e4f42cfb44fabb45499911aa913d366bc15876957552f39ff`). Digests printed by `sha256sum` in this session at worktree commit `0aa4577b`.

The lead's baseline says "a fork of the relational SIMD fragments". This design reads the three family fragments in place and pins them, and adds two fragments beside them. Reason: the first 48 pages then keep the family's ABI by construction, with one source and no drift; gate G-RD1 checks it on bytes. A change to a family fragment turns `pins_reader_simd.sha256` red before it turns a gate red, which is the order wanted.

## B.2 The build script

`engine/kernel/build_reader_simd.sh`, as run in this session (scratch copy `W/build_reader_simd.sh`, sha256 `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041`). It follows `build_relational_simd.sh`: the same `wasm-tools parse`, `validate --features=-relaxed-simd,-bulk-memory,-threads,-reference-types`, `print`, and the same greps on the printed module.

What it does, in order:

1. Takes the fragment directories and the output path from its three arguments, or the defaults beside itself. The joined text and the printed module go to `READER_BUILD_DIR` (default `engine/kernel/build/`, which git ignores).
2. Joins, inside one `(module ... )`, in this order: `00_memory_simd.wat`, `20_encounter_simd.wat`, `50_marks_simd.wat`, `60_reader_simd.wat`, `70_reader_marks_simd.wat`. Export order follows: the family's 42, then fragment 60's 16, then `rd_marks`.
3. The family's memory line `(memory (export "memory") 48 48)` must occur exactly once in the five fragments; it is replaced by `(memory (export "memory") 549 549)`. This one line is the only family text the build changes.
4. Parses, validates with the family's feature list, prints.
5. Refuses unless: 0 imports; the memory is 549 fixed pages; `f64x2.mul` and `f32x4.demote_f64x2_zero` are present; none of `memory.copy`, `memory.fill`, `memory.init`, `data.drop`, `relaxed_`, `atomic.` is present; 17 exports begin `rd_`; 59 exports in all.
6. Prints ten `key=value` lines and the `wasm-tools` version. The prototype's print:

```
kernel=reader_simd
size_bytes=18362
imports=0
exports=59
pages=549
max_side=54
max_tiers=4
mark_stride=52
max_marks=2048
sha256=7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9
wasm-tools 1.264.0 (9929c14cf 2026-12-02)
```

The script, whole:

```bash
#!/usr/bin/env bash
#
# Build the reader tier of the relational SIMD family.
#
# Usage:
#   ./build_reader_simd.sh
#   ./build_reader_simd.sh <family_fragments> <reader_fragments> <out.wasm>
#
# The family's three fragments are read where they are and are not
# copied: the first 48 pages and every rs_* and fd_* export are the
# family's. The reader's two fragments add pages 48 to 548.
#
# No relaxed SIMD. No bulk memory. No threads. No reference types.
# No imports. Memory is the module's own: 549 pages, fixed.
#
# READER_BUILD_DIR names where the joined text is written
# (default: build/ beside this script, which git ignores).
#
set -euo pipefail

export LC_ALL=C

abs() {
    realpath -m -- "$1"
}

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

pages=549
features=-relaxed-simd,-bulk-memory,-threads,-reference-types
family_exports=42
reader_exports=17

FAM="$(abs "${1:-$HERE/src_relational_simd}")"
SRC="$(abs "${2:-$HERE/src_reader_simd}")"
OUT="$(abs "${3:-$HERE/kernel_reader_simd.wasm}")"
BUILD="$(abs "${READER_BUILD_DIR:-$HERE/build}")"

for d in "$FAM" "$SRC"; do
    if [[ ! -d "$d" ]]; then
        echo "build_reader_simd.sh: no fragment directory: $d" >&2
        exit 2
    fi
done

command -v wasm-tools >/dev/null || {
    echo "build_reader_simd.sh: wasm-tools not found" >&2
    exit 2
}

mkdir -p "$BUILD" "$(dirname "$OUT")"

WAT="$BUILD/$(basename "$OUT" .wasm).wat"
PRINT="$BUILD/$(basename "$OUT" .wasm).printed.wat"

frags=(
    "$FAM/00_memory_simd.wat"
    "$FAM/20_encounter_simd.wat"
    "$FAM/50_marks_simd.wat"
    "$SRC/60_reader_simd.wat"
    "$SRC/70_reader_marks_simd.wat"
)

for f in "${frags[@]}"; do
    if [[ ! -f "$f" ]]; then
        echo "build_reader_simd.sh: missing fragment: $f" >&2
        exit 2
    fi
done

memline='(memory (export "memory") 48 48)'
found="$(cat "${frags[@]}" | grep -c -x -F "$memline" || true)"
if [[ "$found" != 1 ]]; then
    echo "FAIL: the family's memory line occurs $found times, not once" >&2
    exit 1
fi

{
    printf '(module\n'

    for f in "${frags[@]}"; do
        sed "s/^(memory (export \"memory\") 48 48)/(memory (export \"memory\") $pages $pages)/" "$f"
        printf '\n'
    done

    printf ')\n'
} > "$WAT"

wasm-tools parse "$WAT" -o "$OUT"

wasm-tools validate \
    --features="$features" \
    "$OUT"

wasm-tools print "$OUT" > "$PRINT"

imports="$(grep -c '(import' "$PRINT" || true)"

if [[ "$imports" != 0 ]]; then
    echo "FAIL: unexpected import count: $imports" >&2
    exit 1
fi

if ! grep -q "(memory (;0;) $pages $pages)" "$PRINT"; then
    echo "FAIL: memory is not $pages fixed pages" >&2
    exit 1
fi

if ! grep -q 'f64x2\.mul' "$PRINT"; then
    echo "FAIL: vector physics missing" >&2
    exit 1
fi

if ! grep -q 'f32x4\.demote_f64x2_zero' "$PRINT"; then
    echo "FAIL: vector mark conversion missing" >&2
    exit 1
fi

if grep -Eq \
    'memory\.copy|memory\.fill|memory\.init|data\.drop|relaxed_|atomic\.' \
    "$PRINT"
then
    echo "FAIL: forbidden instruction" >&2
    exit 1
fi

exports="$(grep -c '(export "' "$PRINT" || true)"
rd="$(grep -c '(export "rd_' "$PRINT" || true)"

if [[ "$rd" != "$reader_exports" ]]; then
    echo "FAIL: $rd rd_ exports, not $reader_exports" >&2
    exit 1
fi

if [[ "$exports" != $((family_exports + reader_exports)) ]]; then
    echo "FAIL: $exports exports, not $((family_exports + reader_exports))" >&2
    exit 1
fi

size="$(wc -c < "$OUT")"
digest="$(sha256sum "$OUT" | cut -d' ' -f1)"

printf 'kernel=reader_simd\n'
printf 'size_bytes=%s\n' "$size"
printf 'imports=%s\n' "$imports"
printf 'exports=%s\n' "$exports"
printf 'pages=%s\n' "$pages"
printf 'max_side=54\n'
printf 'max_tiers=4\n'
printf 'mark_stride=52\n'
printf 'max_marks=2048\n'
printf 'sha256=%s\n' "$digest"

wasm-tools --version
```

Run from `engine/kernel/`: `nice -n 19 ./build_reader_simd.sh`. It writes `kernel_reader_simd.wasm` beside itself and two text files under `build/`. It starts no thread of its own.

## B.3 Pins

`engine/kernel/pins_reader_simd.sha256`, the family's form (`sha256sum -c` reads it; two spaces), with the values of the build that ships:

```
<sha256>  kernel_reader_simd.wasm
<sha256>  pins_reader_simd.json
<sha256>  reader_ref.mjs
<sha256>  src_reader_simd/60_reader_simd.wat
<sha256>  src_reader_simd/70_reader_marks_simd.wat
15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4  src_relational_simd/00_memory_simd.wat
a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0  src_relational_simd/20_encounter_simd.wat
8ec34e43b19e119fedcd29587234b97d96540eebdbb69b4f8182a07ebac3d8cb  src_relational_simd/50_marks_simd.wat
9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd  kernel_relational_simd.wasm
```

The prototype's values for the first, fourth and fifth lines are `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`, `b1d3aaaa3197ed3ca5f6858566f8bb4891bcf69f8d0ed0b8f1a7034f810bdb79` and `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1`. They are the prototype's, not the tier's: the builder's fragments carry their own head comments and their digests differ.

`engine/kernel/pins_reader_simd.json`, written by `node gate_reader_simd.mjs --write-pins` and by nothing else. One object:

| key | value |
|---|---|
| `tier` | `"reader_simd"` |
| `spec` | the sha256 of `SPEC_READER.md` at the freeze |
| `wasm` | `{ "bytes": n, "sha256": "..." }` |
| `exports` | the 59 names in order |
| `G-RD2` | for each of the 36 cases: an FNV-1a 64 hash (hex) of the tier-0 field after the fifteenth hop |
| `G-RD3` | for each of the four stacks: a hash of every compared region after every step of the script, in the script's order |
| `G-RD5` | the five `d / r^3` values at `r = 0.0125`, as the 17-digit decimal of each f64 |
| `G-RD8` | for each of the eleven marks calls: the count, `lit`, and a hash of the records |
| `G-RD10` | the clock words after hop 150 and after the hop before zero |
| `G-RD11` | the two lists of codes |
| `G-RD13` | a hash of the field after the read; the record and the three spreads as 17-digit decimals |

The hash is FNV-1a 64 over the bytes (offset basis `0xcbf29ce484222325`, prime `0x100000001b3`), as the prototype's host computes it. A pin is a replay check: it says the bytes of a later run are the bytes of the run that was gated. It proves nothing about the read.

## B.4 The gate host and the plants host

`engine/kernel/gate_reader_simd.mjs`. Node, no dependency, one thread. Usage:

```
node gate_reader_simd.mjs [kernel.wasm] [--only=G-RD2,G-RD8] [--no-cost] [--write-pins]
```

- Default kernel: `kernel_reader_simd.wasm` beside the host. It instantiates with no imports and refuses a module that asks for one.
- It imports `./reader_ref.mjs` (the reference) and loads `kernel_relational_simd.wasm` beside itself for G-RD1 and G-RD2.
- G-RD0's census part (59 names in order, the three build numbers) is read from the module itself with `WebAssembly.Module.exports` and from `pins_reader_simd.json`; the build's own refusals are the script's.
- One line a gate: `G-RDn <what was compared>: GREEN|RED <numbers>`. A gate that throws prints RED with the message. Last line `ALL GREEN` or `RED: <ids>`. Exit code 0 only on ALL GREEN.
- With pins present, every pinned value is compared and a difference is that gate RED. `--write-pins` writes the file and is refused unless every gate is GREEN and `--only` and `--no-cost` are absent.
- `--no-cost` leaves out G-RD12 (the CI form; the family's speed gates are left out of CI the same way, `--no-speed`).
- The random state and the plane wave are the two generators stated at the end of A.8, written in the host.

`engine/kernel/plants_reader_simd.mjs`. Usage: `node plants_reader_simd.mjs [--only=P-RD3]`. For the control and for each plant: copy the two reader fragments to a fresh directory under `build/plants_reader/`, apply the one replacement (the text must occur exactly once after white space is collapsed; else the plant is refused as stale), run `build_reader_simd.sh` with that directory and an output under `build/plants_reader/`, then run `gate_reader_simd.mjs <that wasm> --only=<the plant's gate>` (for P-RD12 without `--no-cost`). The control must print ALL GREEN. A plant is CAUGHT when the build stops (P-RD0) or its gate is RED. One line a plant; last line `every plant caught` or the list that was not; exit code 0 only when the control is GREEN and every plant is caught. Deletions in the host use the `"${VAR:?}"` form in any shell it spawns, and it writes nowhere but `build/`.

The prototype's two hosts (`W/t_reader.mjs`, 360 lines; `W/plants_reader_proto.mjs`, 126 lines) are this author's, written beside the fragments, and are provenance for the numbers in part A. They are not the tier's hosts: the builder's gate host compares against the second author's reference, which the prototype's host does not have.

## B.5 The reference

`engine/kernel/reader_ref.mjs`, written by the second author from `SPEC_READER.md` (part A and Appendix R). It allocates its own arrays and never reads kernel memory. Exports the gate host uses:

```js
export function make()                      // -> a stack object S with no tiers
export function init(S, side, tiers, encmask, schedule, theta, q, mix)   // -> code; A.3.3
export function setTwist(S, px, py, pz)     // -> code; the family's fd_set_twist: TW = cis of each
export function setOrigin(S, j, ox, oy, oz) // -> code; A.4.3
export function hop(S, n)                   // -> tier 0's place; A.3.4
export function hopInv(S, n)
export function shift(S, j, axis, w, inv)   // -> code; A.3.5
export function encounter(S, j, inv)        // -> code
export function view(S)                     // -> code; A.4.2
export function sync(S)                     // -> code; A.4.4
export function defect(S, j)                // -> code; results in S.res[0..3]; A.4.5
export function mode(S, j, mx, my, mz, axis) // -> code; A.5.2
export function kick(S, j, axis, mx, my, mz, s, chi) // -> code; A.5.3
export function read(S, j, nx, ny, nz, angle) // -> code; A.5.4
export function hopcode(p)                  // A.3.6
export function marks(S, cap, j, what, scale) // -> { count, lit, records: Uint8Array(52 * count) }; A.6
export function cis(x)                      // -> [cos, sin]; A.3.1
```

`S` holds: `tiers`, `beats`, `encmask`, `schedule`, `TW` (6 f64), `ROT` (8 f64), `res` (4 f64), `table` (the phase table, 108 f64), and for each tier `{ side, hop, sub, period, ox, oy, oz, field: Float64Array(12 * side^3), view: Float64Array(24 * side^3) }`. A view record in the reference is the 24 f64 of A.2 in the same order, so a byte comparison is one loop.

The second author also re-derives the rounding counts of A.8 and writes them, with their reasoning, at the head of the file. A count that comes out larger than the contract's is reported before any pin is taken.

This session's stand-in for the reference is the author's own twin (`W/t_twin.mjs`, 116 lines, with `W/t_cis.mjs`): it follows the contract's order, uses the contract's `cis`, takes nothing from kernel memory, and gives 0 differing bytes on the four stacks of G-RD3. It was written by the fragments' author and is not the reference.

## B.6 The record and the prototype

`engine/kernel/READER_RESULTS.md` leads with the finding (the build line and "every gate GREEN, every plant caught", with the count), then: the machine and its load; `wasm-tools --version`; `node --version`; the build's print; every gate line as printed; every plant line as printed; the digests of every file of B.1; the pins' digest; what is owed (the Rust referee; the GPU tier). Misses are not written in it: a red run is fixed and the fix is in git history.

The prototype, in scratch (cleared by a reboot; the builder copies what it uses before that):

| file under `W` | lines or bytes | sha256 |
|---|---|---|
| `kernel_reader_simd.wasm` | 18,362 bytes | `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9` |
| `src_reader_simd/60_reader_simd.wat` | 1,026 lines | `b1d3aaaa3197ed3ca5f6858566f8bb4891bcf69f8d0ed0b8f1a7034f810bdb79` |
| `src_reader_simd/70_reader_marks_simd.wat` | 345 lines | `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1` |
| `build_reader_simd.sh` | 154 lines | `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041` |
| `t_reader.mjs` (the prototype's gates) | 360 lines | `bf559ca569602092334d8d0a27ae3ff9bc34347b0e0178ca4d913ef08bd7feee` |
| `plants_reader_proto.mjs` | 126 lines | `3e985bf9792d03a111db6595dd261afc835f1dea4aa34baa9d742f8574c34586` |
| `t_twin.mjs` (the twin of every computing export) | 116 lines | `93f7cb119d5fc71449e36d10d67187b41cb4c4ca04ba8d159fabb63be60f9a53` |
| `t_cis.mjs` (the twin of `cis`, `rot` and the tables) | | `2bc397e5d4e7174785d848e2144aa3ea5d99f0e01cdbf4a437c748a540d0bb11` |
| `t_append.mjs` (a host appends through `rs_put52`) | | `2f61e12d46551e8c216c23e1fc0146c1ff75b7528bcfb781a05533e4ee782843` |
| `t_free.mjs` (one walker's free curve on two kernels) | | `bbc82821de737346edea1f2c30d7544aef59dc80f589397811480e6fec70c14d` |
| `t_read.mjs` (the read against the read-walk explorer) | | `5931036ed7bf3d99b05b635d6023957b79e79acfdaa3e1a66c852640d4635d6e` |
| `build/gates_v6.txt`, `build/plants_v6.txt` (Appendix P) | | `d608d2085c67307f873d43ede0b5810f02897a0b045885dce9914fabc49ba2a9`, `25d072015388e6ef5632d95d1dc5057d5d1f8e27f9dcb4eec0cb660d712e7711` |

The hop reference the prototype's G-RD2 also compares against is the tier-reader explorer's `/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/fdref.mjs` (175 lines, sha256 `b192783fc401c442ff18bc596702628973bf33f8b719f5c11917817c4db2beb8`), whose `shift` and `encounter` are Appendix R.

Inside the fragments (for the builder; the contract does not bind internal names):

| fragment | internal functions | family functions it calls (count of call sites) |
|---|---|---|
| `60` | `$rd_tier(j) -> i32` (the tier record's address); `$rd_enter`, `$rd_leave` (keep and give back the family's six field globals `$L $L2 $V $FSIZE $SRC $DST`); `$rd_bind(t)`, `$rd_unbind(t)` (point those globals at a tier's field, and store its exchanged buffers back); `$rd_base(j, which) -> i32` (the fixed bases of A.2); `$rd_step(j)`, `$rd_unstep(j)`; `$rd_reduce(j)`; `$rd_views`; `$rd_wrap(m, l) -> i32`; `$rd_wave(l, chi)` | from `00`: `$zero16`(4) `$complex`(2) `$cis`(3) `$cmul`(7) `$conj`(1) `$times_i`(5) `$sqnorm`(13) `$dot`(2) `$angle_ok`(5) `$bounded`(6); from `20`: `$hopcode`(3) `$shift`(3) `$fd_hit`(2) `$fd_encounter`(3) `$fd_set_twist`(1) `$prepare_rotation`(2) |
| `70` | `$rd_entry(i) -> i32`, `$rd_after(a, b) -> i32`, `$rd_swap(a, b)`, `$rd_sift(i, n)`, `$rd_rise(i)` (a binary heap of `[weight f64, site i32]` entries of 16 bytes: the lightest of the kept at the root while sites are counted, then sorted in place); `$rd_copy(p) -> f64`, `$rd_six(p) -> f64` | from `00`: `$sqnorm`(2); from `50`: `$marks_begin`(1) `$put52`(1) `$marks_end`(2); from `60`: `$rd_tier`(3) |

The way the tier walks a field of its own with the family's `$shift` and `$fd_encounter`: those two read the family's globals `$L`, `$L2`, `$V`, `$FSIZE`, `$SRC`, `$DST`. `$rd_enter` keeps the six in six mutable globals of the reader (`$rd_keep_l` and its like), `$rd_bind` sets them to a tier's side, its square, its volume, `96 * volume` and its two buffers, the family function runs, `$rd_unbind` stores the exchanged `$SRC` and `$DST` back in the tier record, and `$rd_leave` gives the six back. Plant P-RD1 gives one back wrong and G-RD1 convicts it.

Each fragment's head comment follows `engine/kernel/WAT_STYLE.md` (what it is, why it exists, ladder and straight line, Lean, spec, referee, memory it owns, calls, called by, exports, certified, the contract a reviewer must not break, constants). The Lean names in it are those of "What it rests on" in part A.

---

# C. The stakes

## C.1 Two stakes, because the two reads do not share a carrier

The baseline asks for one staked campaign: "the rent of a shear mode on the many-walker kernel and the three-walker cell". The two reads are on different carriers with different views:

| | TAGGED-RETURN-1 | TRIPLE-CELL-1 |
|---|---|---|
| walkers | 2, labelled, full coordinates, the partner uniform over its class | 3, labelled, relative coordinates, all started at one site |
| box | L = 14 and L = 8 half-cells | L = 16 half-cells |
| the view | walker 0's mode after the tagged walker alone is reversed | the weight on tuples with all three at one site |
| the reader | kept across the echo, reading once at its end | kept across the beat, reading once at its end |
| what a red gate stops | five lines | two lines |

One stake holding both would let a red gate on one carrier stop the reads on the other, and its branch table would have two unrelated NOT-READ conditions on every line. Each draft is complete alone. Both run on the committed `engine/kernel/kernel_walkers_simd.wasm` (15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583`); the reader tier enters TAGGED-RETURN-1 through one gate, G-TR6, as a second kernel for the one-walker free curve, and does not enter TRIPLE-CELL-1.

What each is under: TAGGED-RETURN-1 is campaign 148's deliverable (e), GANTT G9, quoted in its header, and serves bridge C10–C12 · Row 18, campaign 27 and campaign 44. TRIPLE-CELL-1 has no deliverable of its own on record; its header names it a sixth deliverable (f) of campaign 148, whose text is shown in D.4 for the lead's word, and it serves GANTT A9b and campaign 27. If the lead rules against (f), the draft's header line changes to the item the lead names and nothing else in it moves.

## C.2 Where each required part is

| the task asks for | TAGGED-RETURN-1 | TRIPLE-CELL-1 |
|---|---|---|
| header: campaign, GANTT or bridge item, kernel tier with digest | lines 5 to 8 | lines 5 and 6 |
| the PROCESS stake block (`task`, `experiment`, `status`, `frozen_at`, a `rule.<LINE>.*` group for each line) | "The stake block" | "The stake block" |
| section 0, the spine and the record read first | section 0 | section 0 |
| carrier | section 2 | section 2 |
| views, and the three relational rows (one thing or the set, which reader, the joint) | section 3 | section 3 |
| gates, each with a number or EXACT, each with its planted fault | section 4: G-TR0 to G-TR7 | section 4: G-TC0 to G-TC5 |
| kills | section 5, "Kills." | section 5, "Kills." |
| the branch table, NOT-READ first, edges on cell edges, one branch a line | section 5: RATE, WAVE, C0, CP, C2 | section 5: CELL, MIRROR |
| the bar with its derivation | section 6 | section 6 |
| a forecast that counts zero | section 7 | section 7 |
| "Seen when this was written" | section 8 | section 8 |
| the staked parameter point, not one that was seen | section 9: N = 2, T = 1, PAIR_B, theta = pi/24; L = 14 at q = -1/3 (modes q0, y1); L = 8 at q = 0, +1/3, +2/3 (mode q0) | section 9: N = 3, sector d32, L = 16, 1 beat, PAIR_B, theta = pi/24, q = -1/3, contact on and off |
| lessons registered, each misfit with its row | section 10 | section 10 |
| what is not claimed | section 11 | section 11 |
| the second instrument, made separately | section 12 | section 12 |
| runs and cost | section 13 | section 13 |
| the pre-review block | section 14 | section 14 |
| `misfits:` line, ids from `conformance/gravity/MISFITS.md` | 26 ids | 24 ids |
| `witness:` lines, Lean names found by grep in this session | 9 lines: 8 names, one `none` with its reason | 7 lines: 6 names, one `none` |

The witness names, each found once in `lean/CIRISHolon/` by grep in this session: `RelationalEndToEnd.cyclic_reversible`, `RelationalEndToEnd.closure_iff`, `RelationalEndToEnd.six_pulse_geometry`, `RelationalEndToEnd.relational_closure_witness`, `LocalState.walker_N2`, `LocalState.site_pairs_blind_triple_sees`, `ContactDensity.collective_contact`, `ContactDensity.triple_invisible`, `StraightLine.step2_three_frames_one_beat`, `ReadStack.kept_three_thirds`, `WalkCPT.cpt_travel`, `LocalStateWords.sector_rank_words3`. No Lean file was checked with `lake` in this session; the names were read in the source.

## C.3 The audit and the pre-review, as run

From the worktree, read only (`python3 -B`, so no cache file is written there):

```
cd R
python3 -B Audit/prereg_audit.py W/stake/TAGGED_RETURN1_STAKE.md        -> ADMITTED TAGGED_RETURN1_STAKE.md
python3 -B Audit/prereg_audit.py W/stake/TRIPLE_CELL1_STAKE.md          -> ADMITTED TRIPLE_CELL1_STAKE.md
python3 -B Audit/prereg_audit.py W/stake/dated_TAGGED_RETURN1_STAKE.md  -> ADMITTED dated_TAGGED_RETURN1_STAKE.md
python3 -B Audit/prereg_audit.py W/stake/dated_TRIPLE_CELL1_STAKE.md    -> ADMITTED dated_TRIPLE_CELL1_STAKE.md
python3 -B Audit/prereview_check.py --root W/mirror W/stake/TAGGED_RETURN1_STAKE.md -> PASSED   TAGGED_RETURN1_STAKE.md  (its own arithmetic is consistent; this is not a review)
python3 -B Audit/prereview_check.py --root W/mirror W/stake/TRIPLE_CELL1_STAKE.md   -> PASSED   TRIPLE_CELL1_STAKE.md  (its own arithmetic is consistent; this is not a review)
```

- The `dated_` copies are the drafts with a freeze-date first line, which switches on the audit's rules for dated drafts (a fail statement, the hypothesis and construct words, the plant's sector). Both forms are admitted.
- The audit prints with every run: "78 of 110 registered misfits have NO contact keyword and cannot be caught by this audit". ADMITTED says the 32 it can test did not fire. It is not a review.
- The pre-review ran on a scratch mirror, `W/mirror`, holding copies of the tree files the drafts cite and the six explorer reports at the paths where D.3 banks them (`conformance/unify/reader_explore/<name>/REPORT.md`). In the tree the pre-review passes after those six reports are banked and not before: the drafts cite them as the source of every seen number.
- sha256 of the two drafts as audited: `964398843aabc13db49cca2b6c9626416f4d9268382fc47296c1446268cc2959` (TAGGED-RETURN-1, 29,839 bytes) and `a82936816e4ea01b623a24cb993348958cb71aa78431a4a744936c41b07179c9` (TRIPLE-CELL-1, 20,163 bytes).

## C.4 What was run for the stakes, and what was not

No staked point was run, by anyone, on the staked read. Run in this session, all at points the explorers had seen:

| run | file | printed |
|---|---|---|
| the echo control: N = 2, L = 8, T = 1, q = -1/3, PAIR_B, theta = pi/24 | `W/stake/c_echo.mjs 2 8 1` | `R(q0) = 8.796154e-4`, `g = 0.056295` (the shear-exact explorer printed 8.7962e-4 and 0.0563); `R(y1) = 8.810732e-4`, `R(y2) = 8.832199e-4`, `R(z1) = 8.426496e-4`, `R(x1) = 7.301048e-4`; joint inverse error 1.110e-16; 3.4 s |
| the cells and edges by hand | `W/stake/hand.mjs`, `W/stake/hand2.mjs` | one pulse on a coincident pair keeps 0.9894043786, 0.9957224307, 0.9969884501, 0.9931928018 of the tagged current at q = -1/3, 0, +1/3, +2/3; ratios of loss to q = -1/3: 0.4037, 0.2842, 0.6425; the mirror ratio by two estimates: -0.786 and -0.690 |
| one walker's free curve on two kernels (G-TR6's read, on the prototype) | `W/t_free.mjs` | largest difference between the reader tier (`rd_hop`, `rd_mode`) and the shear-exact explorer's printed walker-kernel curve: 4.950e-5 over 130 entries (L = 6, 8, 10, 12, 16; modes q0, y1; beats 0 to 12), against four printed decimals |

The formula for the count cell was checked against a run at q = -1/3 only (0.9894043786). At q = 0, +1/3 and +2/3 it is the derivation of the draft's section 6 and no run: those three are the staked charges.

## C.5 What is written at the freeze, and the order

1. The six explorer reports are banked (D.3) and committed. Both drafts cite them.
2. TRIPLE-CELL-1 has no other dependency. It is committed alone, reviewed once by a fresh agent whose numerical checks stay off sector d32, fixed in one pass, and frozen: the freeze line, the date, and the instrument's commit are written then.
3. TAGGED-RETURN-1 names the reader tier's digest in its header and in G-TR0 and G-TR6 (the placeholder `<the shipped reader tier's digest, written at the freeze>`). It freezes after the tier is pinned (B.1 rows 9 to 11). If the lead wants it frozen before the tier ships, G-TR6 moves out of the draft into an amendment committed alone before any staked run, and the draft's header loses its fourth line; nothing else in it names the tier.
4. The staked run of TAGGED-RETURN-1 at L = 14 is estimated in its section 13 at 524 s on one thread (from one timed 3.4 s replay at L = 8, scaled by the cube of the class volume). That is an estimate from one timing, and it is above this design phase's two-minute bound for a single run; it is a campaign run under the campaign's own rules (`nice -n 19`, one thread, one at a time).

## C.6 The draft of `conformance/unify/TAGGED_RETURN1_STAKE.md`, whole

Between the two fences, byte for byte (`W/stake/TAGGED_RETURN1_STAKE.md`).

`````markdown
# TAGGED-RETURN-1: what returns when only the tagged walker is reversed

Draft for the research lead. Not frozen. The freeze line, the date and both kernel digests are written at the freeze.

- Campaign: 148 (e), "Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control." (GANTT G9.)
- Serves: bridge C10–C12 · Row 18 of `conformance/unify/RCA_KERNEL_BRIDGES.md` ("Coarse-grained stress and its response"); campaign 27 (`eta(k -> 0)`); campaign 44 (the finite-density read).
- Kernel tier of the staked reads: `engine/kernel/kernel_walkers_simd.wasm`, 15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` (recorded in `conformance/unify/RCA_CAUSAL_RESULTS.md`), through `engine/kernel/walkers.mjs`.
- Kernel tier of gate G-TR6: `engine/kernel/kernel_reader_simd.wasm`, sha256 `<the shipped reader tier's digest, written at the freeze>`.

## The stake block

```
task: G9 (campaign 148 (e)); serves bridge C10–C12 · Row 18, campaign 27, campaign 44
experiment: kernel.g9.tagged_return
status: draft, not frozen
frozen_at: the commit that carries the freeze line (the freeze commit, committed alone)
rule.RATE.quantity: g = R V_class / T, R = 1 - E_self, at N = 2, L = 14, T = 1, q = -1/3, mode q0
rule.RATE.answers: NOT-READ | CLOSED | COUNT-RATE | AREA-RATE | HELD
rule.RATE.expected: COUNT-RATE
rule.RATE.chance: missing: the research lead rules no chances on this lane
rule.WAVE.quantity: w = R(q0) / (R(q0) + R(y1)) in the same run as RATE
rule.WAVE.answers: NOT-READ | VISCOUS | FLAT | INVERTED
rule.WAVE.expected: FLAT
rule.WAVE.chance: missing: the research lead rules no chances on this lane
rule.C0.quantity: c = g(q = 0) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.C0.answers: NOT-READ | ZERO | COUNT | BLIND
rule.C0.expected: COUNT
rule.C0.chance: missing: the research lead rules no chances on this lane
rule.CP.quantity: c = g(q = +1/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.CP.answers: NOT-READ | COUNT | BLIND
rule.CP.expected: COUNT
rule.CP.chance: missing: the research lead rules no chances on this lane
rule.C2.quantity: c = g(q = +2/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.C2.answers: NOT-READ | COUNT | BLIND | SQUARE
rule.C2.expected: COUNT
rule.C2.chance: missing: the research lead rules no chances on this lane
runs: 4 (one at L = 14, three at L = 8), each made twice and compared byte for byte
varied: the box side (14, 8), the contact's charge (-1/3, 0, +1/3, +2/3), the mode (q0, y1)
rerun: node conformance/unify/tagged_return1/tagged_return.mjs --gates ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=14,q=-1/3 ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=8,q=0 ; the same with q=+1/3 and q=+2/3
cost: every run under one hour by estimate, none timed at its staked point (section 13); a run that passes one hour stops and the line is NOT-READ
```

## 0. What is on record, read first

The spine. `lean/CIRISHolon/RelationalEndToEnd.lean` proves that a discarded state returning to view witnesses that the view is not closed (`relational_closure_witness`, `closure_iff`), that the minimal invariant hull is reversible when the step is injective (`cyclic_reversible`, hypothesis `Function.Injective T`), and that the six pulses of a beat fall on the two reflected interior pairs (`six_pulse_geometry`). `lean/CIRISHolon/ContactDensity.lean` gives the contact as the simultaneous sum of coincident pair generators (`collective_contact`, `contact_phase`). `lean/CIRISHolon/LocalState.lean` holds the labelled control at N = 2 (`walker_N2`: two different pairs of eigenvalues leave orthogonal joint records, at pi/12). `lean/CIRISHolon/StraightLine.lean` gives the beat (`step2_three_frames_one_beat`). `lean/CIRISHolon/ReadStack.lean` gives the kept reader (`kept_three_thirds`).

This stake does not test what the spine proves. The spine proves that the one-walker view of a pair in contact is not closed and that the joint step returns. The stake reads the size of what that view loses in one beat, on the object the spine names: the pair in contact, never the lone walker. The lone walker is a gate (G-TR6). The hypothesis `Function.Injective T` of `cyclic_reversible` marks the case the run looks at: the joint step is injective and returns (G-TR1, the control), and the tagged view of it does not.

The record. `conformance/unify/reader_explore/shear-exact/REPORT.md` reads this echo on seven boxes at the record's charge. `conformance/unify/reader_explore/kinetic/REPORT.md` concludes "The uniform walker gas has number diffusion and no Navier-Stokes window at any density". `conformance/unify/reader_explore/collective-kubo/REPORT.md` concludes that a Kubo shear viscosity is not readable from the family's transverse response and names five missing pieces. `conformance/unify/RCA_N_WALKER_CHECK.md` holds the walker kernel's component and norm bars. `conformance/unify/RCA_KERNEL_BRIDGES.md` holds the bridge row. The stationary reference state is GANTT A11's and is not used here.

## 1. The question

A reader keeps one walker's transverse current and lets the partner go. What does that reader pay in one beat, per unit partner density, and is the payment a relaxation, a viscosity, or nothing? Three lines answer: RATE (its size at a box no one has read), WAVE (its dependence on the wave number), and the three CHARGE lines (whether it is the pulse count of the contact at charges no one has read).

## 2. Carrier

Two labelled spin-1/2 walkers, N = 2, on the even class of a periodic box of side L half-cells (class side S = L/2, V_class = S^3 class sites), full coordinates, the committed walker kernel, contact angle theta = pi/24, schedule PAIR_B (hops 2, 3, 7, 8, 12, 13 of the beat, 0-based), contact `C = exp[-i theta (P_singlet + q A (x) A)]`, `A = n.sigma`, `n = (1,1,1)/sqrt 3`. Regime of every number below: this carrier, T = 1 beat, the uniform mixture over the partner.

- Start states: walker 0 at class site 0 with `sigma_x = +1` or `-1`; walker 1 in one product basis state chi (a class site and a spin along z), every chi in turn: 2 V_class states. Exact enumeration, no sampling.
- Out: T beats with the contact on. Back: T beats with the contact off, taken by walker 0 alone (its hops inverted, hop by hop, walker 1 untouched). With the contact off the two walkers do not act on each other, so this equals the free inverse of both on every read of walker 0 (G-TR3).
- Read: walker 0's spin-current mode `J_0(k) = sigma_{0,x} cos(k . u_0)` on the class grid, `k = 0` (mode q0) and `k = (0, 2 pi / S, 0)` (mode y1).
- `E_self(T; k) = (1 / (2 V_class)) sum over chi of (1/2) [<J_0(k)>_(+,chi) - <J_0(k)>_(-,chi)]`, `R = 1 - E_self`, `g = R V_class / T`.

## 3. The view, and the three relational rows

- One thing or the set: the set. The carrier is the pair in contact. The view is one walker's current mode. A lone walker's read is the free curve of G-TR6 and is not staked.
- Which reader: one reader, kept across the beat out and the beat back. It keeps `J_0(k)` and drops walker 1 and the pair's joint state, with their record. It is not refreshed inside the beat.
- The joint: measured. G-TR1 reverses both walkers with the contact on and reads the whole state back. G-TR7 reads where the tagged loss went: walker 1's mode and the remainder.

## 4. Gates, each with its planted fault

A gate that is red means no staked read is taken. Each plant below acts on one term, names the gate it must turn red, and is nonzero in the sector the plant acts on. A plant that leaves its gate green fails, and a failed plant voids the campaign before any read.

- **G-TR0** digests: the two kernels' sha256 equal the header's; `walkers.mjs` refuses any other walker binary. EXACT. Plant: one byte of a scratch copy flipped; the host must refuse it.
- **G-TR1** the control, both reversed: T = 1 out and back with the contact on at N = 2, L = 8, every chi: largest amplitude error at most `1e-13`, norm error at most `1e-11` (the bars of `conformance/unify/RCA_N_WALKER_CHECK.md`). Plant: the pulse of hop 13 left out of the inverse; the error must pass `1e-13`.
- **G-TR2** contact off: with theta = 0 out and back, `R` at most `1e-13` on both modes at L = 8. Plant: "off" built with theta = pi/2400; `R` must pass `1e-13`.
- **G-TR3** one walker reversed equals both reversed, contact off: the six mode reads of walker 0 after walker 0's own inverse against the same reads after the free inverse of both, L = 8, every chi: difference at most `1e-13`. Plant: walker 1 reversed in place of walker 0; the difference must pass `1e-13`.
- **G-TR4** replay of a seen point: N = 2, L = 8, T = 1, q = -1/3, mode q0 gives `R = 8.796154e-4` to the 7 digits printed, and one pulse on a coincident pair keeps `0.9894043786` of the tagged current against the hand formula of section 6 to 10 digits. Plant: PAIR_A in place of PAIR_B; `R` must differ in its first 7 digits.
- **G-TR5** the staked host against the committed host: the hop-by-hop host and `walkers.mjs` `beat()` leave the same state after 1 beat at N = 2, L = 8, contact on: 0 differing bytes. EXACT. Plant: the pulse taken before the hop it follows; the bytes must differ.
- **G-TR6** two kernels, one free curve: walker 0's mode after t = 1 to 12 free beats on the walker kernel at N = 1 against the reader tier's `rd_hop` and `rd_mode` on one walker's field, L = 8 and 12, modes q0 and y1: difference at most `1e-13`. Plant: mode number -1 in place of +1 on a sine read; the difference must pass `1e-13`.
- **G-TR7** where the loss went, L = 8, q = -1/3: the tagged loss `R`, the gain of walker 1's mode and the remainder are printed and sum to `R` within `1e-13`. Plant: walker 1's mode read with the sign of sigma_x turned; the sum must miss by more than `1e-13`.

## 5. The lines, their cells and their edges

Every edge is the geometric middle of two neighbouring cells, or a tenth of the lowest nonzero cell. One region holds every possible read on each line, so exactly one branch fires per line. NOT-READ comes first on every line: a red gate, a digest that differs, a run stopped on cost, or an instrument commit other than the one the freeze names.

| line | read | cells (hypothesis: value) | regions |
|---|---|---|---|
| RATE | `g` at L = 14, q = -1/3 | the view is closed: 0; six pulses at the uniform coincidence rate: 0.063574; a loss that grows as the side: 0.098516; the pair held at coincidence: 0.34053 | CLOSED `g < 0.0064`; COUNT-RATE `0.0064 <= g < 0.0791`; AREA-RATE `0.0791 <= g < 0.1832`; HELD `g >= 0.1832` |
| WAVE | `w` at L = 14, q = -1/3 | a rate `nu k^2`: 0; a relaxation flat in k: 0.5; a loss of the uniform part alone: 1 | VISCOUS `w < 0.25`; FLAT `0.25 <= w <= 0.75`; INVERTED `w > 0.75` |
| C0 | `c` at L = 8, q = 0 | the charge layer alone: 0; the pulse count: 0.4037; blind to the charge: 1 | ZERO `c < 0.0404`; COUNT `0.0404 <= c < 0.6354`; BLIND `c >= 0.6354` |
| CP | `c` at L = 8, q = +1/3 | the pulse count: 0.2842; blind to the charge, or to its sign: 1 | COUNT `c < 0.5331`; BLIND `c >= 0.5331` |
| C2 | `c` at L = 8, q = +2/3 | the pulse count: 0.6425; blind to the charge: 1; the square of the charge: 4 | COUNT `c < 0.8016`; BLIND `0.8016 <= c < 2`; SQUARE `c >= 2` |

Kills. CLOSED kills "this reader pays a rent on this carrier". AREA-RATE kills "the rent is a rate per unit partner density". HELD kills "the pair parts between pulses". VISCOUS kills "the rent is a relaxation" and reads `nu = R(y1) / (T k^2)` at `k = 2 pi / S`; FLAT kills "a viscosity `nu k^2` is readable from the tagged mode on this carrier". BLIND on any charge line kills "the rent is the contact's pulse count"; COUNT on CP kills "the rent sees the size of the charge and not its sign"; SQUARE or ZERO kills "the singlet part of the contact pays the rent".

Line plants, each with its paper value. On RATE: walker 1 started in the odd class, which never meets the even class: `g = 0`, CLOSED. On WAVE: no contact, and walker 0 moved 2 class sites along y before the read: `R(q0) = 0`, `w = 0`, VISCOUS. On C0, CP and C2: the numerator run made at q = -1/3: `c = 1`, BLIND.

## 6. The bars, each with its derivation

- The count. A beat has six pulses (`six_pulse_geometry`). Under a uniform partner a pulse finds the pair coincident with chance 1 / V_class. One pulse on a coincident pair, averaged over the partner's spin, keeps `keep(q) = cos^2(theta/2)/3 + (2/3)[cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q)]` of the tagged current. So `g_count(q) = 6 (1 - keep(q))`: 0.063574 at q = -1/3, 0.025665 at q = 0, 0.018069 at q = +1/3, 0.040843 at q = +2/3, and the ratios to q = -1/3 are 0.4037, 0.2842, 0.6425. The formula at q = -1/3 was checked against a run (0.9894043786); at the three other charges it is this derivation and no run.
- The loss that grows as the side: `g(14) = g(8) x 14/8 = 0.098516` from the replayed `g(8) = 0.056295` of G-TR4.
- The held pair: six pulses on a pair that stays coincident lose `3.4053e-1` of the tagged current (`conformance/unify/reader_explore/shear-exact/REPORT.md`).
- The blind cell is 1 and the square cell is `(2/3)^2 / (1/3)^2 = 4` by their own definitions.
- Arithmetic bars `1e-13` and `1e-11` are the walker kernel's own, from `conformance/unify/RCA_N_WALKER_CHECK.md`. No bar is taken from the staked reads.

## 7. Forecast (it counts zero)

COUNT-RATE with `g` near 0.056; FLAT; COUNT on C0, CP and C2.

## 8. Seen when this was written

By the explorers, on this echo, q = -1/3, PAIR_B (`conformance/unify/reader_explore/shear-exact/REPORT.md`): `g` at T = 1 on L = 4, 6, 8, 10, 12, 16, 20: 0.0673, 0.0611, 0.0563, 0.0554, 0.0573, 0.0555, 0.0547; `g` at T = 2, 4, 8, 12 on the same boxes (its tables); `R(y1)/R(q0)` at T = 1: 1.0743, 1.0149, 1.0017, 1.0028, 0.9998, 1.0006, 1.0018; N = 3 against N = 2 per partner on L = 4, 6, 8; one pulse keeps 0.9894043786; six pulses on a held pair lose 3.4053e-1; the run over the count: 1.058, 0.960, 0.886, 0.872, 0.901, 0.874, 0.860.

By the explorers, on other reads of the same carrier (`conformance/unify/reader_explore/collective-kubo/REPORT.md`): the window sum of the current response in a static link at N = 2, one beat, L = 4 to 24 in steps of 2, three orientations (its section 3a, which includes L = 14 and L = 8); the time-resolved correlator's `kappa` at L = 3, 4, 6, 8, 10, 12. Those are a different observable on a different start state (every label uniform over all eight classes); the window sum changes sign with orientation and does not give `E_self`.

By the explorers, at other charges, on a different read (`conformance/unify/reader_explore/triple-cell/REPORT.md`): three walkers' coincidence weights at q = 0 and q = 2/3, L = 16, beat 1.

By the author of this draft: the replay N = 2, L = 8, T = 1, q = -1/3: `R(q0) = 8.796154e-4`, `g = 0.056295`, `R(y1) = 8.810732e-4`, `R(y2) = 8.832199e-4`, `R(z1) = 8.426496e-4`, `R(x1) = 7.301048e-4`, joint inverse error 1.110e-16, 3.4 s; the free curve of G-TR6 on the reader tier's prototype against the explorer's printed curve, 130 entries, largest difference 4.950e-5 against four printed decimals.

Not seen by anyone: `E_self` at N = 2, L = 14; `E_self` at any charge other than -1/3.

## 9. The staked parameter point

N = 2, T = 1, PAIR_B, theta = pi/24: L = 14 at q = -1/3 (modes q0 and y1), and L = 8 at q = 0, +1/3 and +2/3 (mode q0). None of these was run by an explorer, by the lead or by the author of this draft on this read.

## 10. Lessons registered

| misfit | what this stake does about it |
|---|---|
| M-SPINE-UNREAD | Section 0 names the theorems; the read is on the pair, the object the spine names. |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT | Section 3: the set, the kept reader and what it drops, the joint measured by G-TR1 and G-TR7. |
| M-REGIME | Every number carries N, L, T, q and the mode. `g` is a price on this carrier at T = 1, not a transport coefficient. |
| M-BAR-FROM-THE-READ | Section 6: every cell is a derivation or a replayed gate value; no edge comes from a staked read. |
| M-SORTS-NOT-SEPARATES | Section 5 and the pre-review block: each line has rows under at least two hypotheses that land in different regions. |
| M-PLANT-OBS, M-PLANT-SECTOR | Each gate and each line has a plant with its paper value, acting in the even class on the term it names. |
| M-CONTROL-CANNOT-FAIL | G-TR1's plant shows the control turning red. RATE at L = 14 repeats, with a second author's host, what one host read on seven other boxes; the lines that carry new reads are the three charge lines. |
| M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM | The label "pulse count" is tested where it differs from "blind" and "square", at three charges; G-TR2 is the contact-off control. |
| M-BARE-CHARGE | q is the contact's charge parameter, a number in `C`. No physical charge of a dressed particle is read. The singlet projector's part is the q = 0 line. |
| M-HOMOG | The partner is uniform over the class by construction; the read is a rate per unit partner density on a uniform mixture and says nothing of a partner near the tagged walker (GANTT A11). |
| M-VOLUME-SCALE | RATE's AREA-RATE cell is the test that the read is per volume; one box is staked, and seven are seen. |
| M-PARITY-PROTECT | The two classes of the box never meet; the RATE plant uses that, and the carrier keeps both walkers in the even class. |
| M-COND-PROBE | The reader is outside the pair's step: it acts once, after the way back. |
| M-ONE-MODEL-DELTA | The count is one model; the read is compared with it and with three others on each charge line. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH | The freeze names the instrument's commit and both digests; a digest proves which bytes ran and nothing about the read. |
| M-DEVICE-CLASS | CPU WebAssembly under Node, one device class; each run is made twice and the outputs compared byte for byte. |
| M-PINNED-AT-A-CLAMP, M-LEGS-SHARE-A-FOOT | No clamp is used. The second instrument of section 12 shares the kernel and nothing else. |
| M-MAINTENANCE-LENS | "Rent" here is the loss of one view per beat. No upkeep or repair process is modelled. |
| M-FORMAT-FLOOR | Reads are printed with 15 digits; the gates compare numbers, not printed text, except G-TR4's stated digits. |
| M-IDLE-CALIBRATED-TIMEOUT | The cost cap is one hour a run against an estimate of 524 s for the longest; a stop is NOT-READ, never a read. |

## 11. Not claimed

No viscosity of water. No stationary state (GANTT A11). No statement at T above 1, at N above 2, or in a box the pair does not fill. No metric response: "The matter kernel alone supplies no metric evolution."

## 12. The second instrument, made separately

A second author writes `conformance/unify/tagged_return1/tagged_return_second.mjs` from sections 2 to 6 of this file alone, without the first host's source: the same kernel through `walkers.mjs` `beat()` and `beat(true)` (the free inverse of both, equal to the staked reversal by G-TR3). The two hosts' five reads agree to `1e-13`, or the lines are NOT-READ.

## 13. Runs and cost

Four runs, one thread each, under `nice -n 19`: L = 14 (686 partner states, 470,596 amplitudes), estimated 524 s from one timed 3.4 s replay at L = 8 scaled by the cube of V_class; three runs at L = 8, 3.4 s each by the same replay. Memory under 1 GiB. Surprises that stop the run: a gate red; a read outside every cell's neighbourhood is recorded as its branch and is not rerun with other parameters.

## 14. The pre-review block

```prereview
[
 {"kind": "stake", "id": "RATE", "quantity": "g = R V_class / T at N = 2, L = 14, T = 1, q = -1/3, mode q0",
  "margin": 1e-6, "margin_reason": "the read is an exact enumeration; G-TR1 bounds its arithmetic error by 1e-13 on an amplitude, far under 1e-6 on g at V_class = 343",
  "regions": [{"name": "CLOSED", "hi": 0.0063999}, {"name": "COUNT-RATE", "lo": 0.0064, "hi": 0.0790999}, {"name": "AREA-RATE", "lo": 0.0791, "hi": 0.1831999}, {"name": "HELD", "lo": 0.1832}],
  "separates": [["the view is closed", "six pulses at the uniform coincidence rate"], ["six pulses at the uniform coincidence rate", "a loss that grows as the side"], ["six pulses at the uniform coincidence rate", "the pair held at coincidence"]],
  "table": [{"hypothesis": "the view is closed", "label": "no rent", "reads": 0, "expect": "CLOSED"},
            {"hypothesis": "six pulses at the uniform coincidence rate", "label": "the count 6 (1 - keep)", "reads": 0.063574, "expect": "COUNT-RATE"},
            {"hypothesis": "six pulses at the uniform coincidence rate", "label": "the run over the count seen on L = 8 to 20, 0.860 to 0.901", "reads": [0.054674, 0.057280], "expect": "COUNT-RATE"},
            {"hypothesis": "a loss that grows as the side", "label": "g(8) x 14/8", "reads": 0.098516, "expect": "AREA-RATE"},
            {"hypothesis": "the pair held at coincidence", "label": "six pulses on a held pair", "reads": 0.34053, "expect": "HELD"}]},
 {"kind": "plant", "id": "P-RATE", "stake": "RATE", "lands": 0, "must": "CLOSED"},
 {"kind": "stake", "id": "WAVE", "quantity": "w = R(q0) / (R(q0) + R(y1)) at N = 2, L = 14, T = 1, q = -1/3",
  "margin": 1e-6, "margin_reason": "the same exact enumeration as RATE",
  "regions": [{"name": "VISCOUS", "hi": 0.2499999}, {"name": "FLAT", "lo": 0.25, "hi": 0.75}, {"name": "INVERTED", "lo": 0.7500001}],
  "separates": [["a rate nu k^2", "a relaxation flat in k"], ["a relaxation flat in k", "a loss of the uniform part alone"]],
  "table": [{"hypothesis": "a rate nu k^2", "label": "R(q0) = 0", "reads": 0, "expect": "VISCOUS"},
            {"hypothesis": "a relaxation flat in k", "label": "R(q0) = R(y1)", "reads": 0.5, "expect": "FLAT"},
            {"hypothesis": "a loss of the uniform part alone", "label": "R(y1) = 0", "reads": 1, "expect": "INVERTED"}]},
 {"kind": "plant", "id": "P-WAVE", "stake": "WAVE", "lands": 0, "must": "VISCOUS"},
 {"kind": "stake", "id": "C0", "quantity": "c = g(q = 0) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration, as RATE",
  "regions": [{"name": "ZERO", "hi": 0.0403999}, {"name": "COUNT", "lo": 0.0404, "hi": 0.6353999}, {"name": "BLIND", "lo": 0.6354}],
  "separates": [["the charge layer alone", "the pulse count"], ["the pulse count", "blind to the charge"]],
  "table": [{"hypothesis": "the charge layer alone", "label": "no charge, no rent", "reads": 0, "expect": "ZERO"},
            {"hypothesis": "the pulse count", "label": "(1 - keep(0)) / (1 - keep(-1/3))", "reads": 0.4037, "expect": "COUNT"},
            {"hypothesis": "blind to the charge", "label": "the same rent", "reads": 1, "expect": "BLIND"}]},
 {"kind": "plant", "id": "P-C0", "stake": "C0", "lands": 1, "must": "BLIND"},
 {"kind": "stake", "id": "CP", "quantity": "c = g(q = +1/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration, as RATE",
  "regions": [{"name": "COUNT", "hi": 0.5330999}, {"name": "BLIND", "lo": 0.5331}],
  "separates": [["the pulse count", "blind to the sign of the charge"]],
  "table": [{"hypothesis": "the pulse count", "label": "(1 - keep(+1/3)) / (1 - keep(-1/3))", "reads": 0.2842, "expect": "COUNT"},
            {"hypothesis": "blind to the sign of the charge", "label": "the same rent", "reads": 1, "expect": "BLIND"}]},
 {"kind": "plant", "id": "P-CP", "stake": "CP", "lands": 1, "must": "BLIND"},
 {"kind": "stake", "id": "C2", "quantity": "c = g(q = +2/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration, as RATE",
  "regions": [{"name": "COUNT", "hi": 0.8015999}, {"name": "BLIND", "lo": 0.8016, "hi": 1.9999999}, {"name": "SQUARE", "lo": 2}],
  "separates": [["the pulse count", "blind to the charge"], ["blind to the charge", "the square of the charge"]],
  "table": [{"hypothesis": "the pulse count", "label": "(1 - keep(+2/3)) / (1 - keep(-1/3))", "reads": 0.6425, "expect": "COUNT"},
            {"hypothesis": "blind to the charge", "label": "the same rent", "reads": 1, "expect": "BLIND"},
            {"hypothesis": "the square of the charge", "label": "(2/3)^2 / (1/3)^2", "reads": 4, "expect": "SQUARE"}]},
 {"kind": "plant", "id": "P-C2", "stake": "C2", "lands": 1, "must": "BLIND"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "rate": ["closed", "count", "area", "held"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "CLOSED", "when": {"rate": ["closed"]}}, {"id": "COUNT-RATE", "when": {"rate": ["count"]}}, {"id": "AREA-RATE", "when": {"rate": ["area"]}}, {"id": "HELD", "when": {"rate": ["held"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "wave": ["viscous", "flat", "inverted"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "VISCOUS", "when": {"wave": ["viscous"]}}, {"id": "FLAT", "when": {"wave": ["flat"]}}, {"id": "INVERTED", "when": {"wave": ["inverted"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "c0": ["zero", "count", "blind"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "ZERO", "when": {"c0": ["zero"]}}, {"id": "COUNT", "when": {"c0": ["count"]}}, {"id": "BLIND", "when": {"c0": ["blind"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "cp": ["count", "blind"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "COUNT", "when": {"cp": ["count"]}}, {"id": "BLIND", "when": {"cp": ["blind"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "c2": ["count", "blind", "square"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "COUNT", "when": {"c2": ["count"]}}, {"id": "BLIND", "when": {"c2": ["blind"]}}, {"id": "SQUARE", "when": {"c2": ["square"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583", "source": "conformance/unify/RCA_CAUSAL_RESULTS.md"},
   {"value": "1e-13", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "1e-11", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "0.9894043786", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "0.063574", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "3.4053e-1", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "8.7962e-4", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "0.4037", "source": "derived: (1 - keep(0)) / (1 - keep(-1/3)) with keep of section 6"},
   {"value": "0.2842", "source": "derived: (1 - keep(+1/3)) / (1 - keep(-1/3))"},
   {"value": "0.6425", "source": "derived: (1 - keep(+2/3)) / (1 - keep(-1/3))"},
   {"value": "0.098516", "source": "derived: 0.056295 x 14 / 8"},
   {"value": "0.0791", "source": "derived: sqrt(0.063574 x 0.098516)"},
   {"value": "0.1832", "source": "derived: sqrt(0.098516 x 0.34053)"},
   {"value": "0.6354", "source": "derived: sqrt(0.4037)"},
   {"value": "0.5331", "source": "derived: sqrt(0.2842)"},
   {"value": "0.8016", "source": "derived: sqrt(0.6425)"}
 ]},
 {"kind": "new_files", "paths": [
   "conformance/unify/reader_explore/shear-exact/REPORT.md",
   "conformance/unify/reader_explore/kinetic/REPORT.md",
   "conformance/unify/reader_explore/collective-kubo/REPORT.md",
   "conformance/unify/reader_explore/triple-cell/REPORT.md"
 ]}
]
```

misfits: M-SPINE-UNREAD, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-REGIME, M-BAR-FROM-THE-READ, M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-COND-PROBE, M-ONE-MODEL-DELTA, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-PINNED-AT-A-CLAMP, M-LEGS-SHARE-A-FOOT, M-MAINTENANCE-LENS, M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT (section 10 gives each its row)

plants: G-TR0's flipped byte; G-TR1's missing pulse; G-TR2's small angle in place of zero; G-TR3's wrong walker; G-TR4's PAIR_A; G-TR5's pulse before its hop; G-TR6's mode number; G-TR7's sign; RATE's odd class; WAVE's moved walker; the charge lines' numerator at q = -1/3. Each acts on one term and is nonzero in the sector the plant acts on; a plant that leaves its gate green or lands outside its region fails, and the campaign stops before any read.

The theorems named here are used with their hypotheses stated: `cyclic_reversible` needs `Function.Injective T`, which the joint step of this carrier meets by construction (it is unitary), and the stake's reads are on the view, where that hypothesis gives no return.

witness: `CIRISHolon.RelationalEndToEnd.cyclic_reversible` (G-TR1: the joint step returns)
witness: `CIRISHolon.RelationalEndToEnd.closure_iff` (G-TR2: with the contact off the view is closed)
witness: none (G-TR3: with the contact off the step is a product over the two walkers, so walker 1's step commutes with every read of walker 0; two lines of algebra, no Lean counterpart)
witness: `CIRISHolon.LocalState.walker_N2` (section 2: the labelled pair as a control, not a state of the set)
witness: `CIRISHolon.ContactDensity.collective_contact` (G-TR4: the contact of the hand formula)
witness: `CIRISHolon.RelationalEndToEnd.six_pulse_geometry` (G-TR5: the six pulses of PAIR_B)
witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat` (G-TR6: the beat both kernels walk)
witness: `CIRISHolon.RelationalEndToEnd.relational_closure_witness` (G-TR7 and the lines: what leaves the view)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (section 3: the kept reader)
`````

## C.7 The draft of `conformance/unify/TRIPLE_CELL1_STAKE.md`, whole

Between the two fences, byte for byte (`W/stake/TRIPLE_CELL1_STAKE.md`).

`````markdown
# TRIPLE-CELL-1: three walkers started at one cell, read in the mirror sector

Draft for the research lead. Not frozen. The freeze line and the date are written at the freeze.

- Campaign: 148, as a sixth deliverable (f) whose text is shown to the research lead in the same batch. It serves GANTT A9b ("the term at occupancy three and above that `triple_invisible` leaves open") and campaign 27 (the water observatory's open readouts).
- Kernel tier: `engine/kernel/kernel_walkers_simd.wasm`, 15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` (recorded in `conformance/unify/RCA_CAUSAL_RESULTS.md`), through a hop-by-hop host that keeps the stage order of `engine/kernel/walkers.mjs`.

## The stake block

```
task: campaign 148 (f), proposed; serves GANTT A9b and campaign 27
experiment: kernel.c148.triple_cell
status: draft, not frozen
frozen_at: the commit that carries the freeze line (the freeze commit, committed alone)
rule.CELL.quantity: W3, the weight on x0 = x1 = x2 after 1 beat, contact on, sector d32, N = 3, L = 16
rule.CELL.answers: NOT-READ | DISSOLVES | HOLDS
rule.CELL.expected: DISSOLVES
rule.CELL.chance: missing: the research lead rules no chances on this lane
rule.MIRROR.quantity: m = [W3(d32, on) - W3(d32, off)] / [W3(q32, on) - W3(q32, off)] after 1 beat at L = 16
rule.MIRROR.answers: NOT-READ | MIRROR | NONE | SAME
rule.MIRROR.expected: MIRROR
rule.MIRROR.chance: missing: the research lead rules no chances on this lane
runs: 2 (sector d32 with the contact on, and off), each made twice and compared byte for byte
varied: the sector (d32 staked, q32 replayed as a gate), the contact (on, off)
rerun: node conformance/unify/triple_cell1/triple_cell.mjs --gates ; node conformance/unify/triple_cell1/triple_cell.mjs --read sector=d32,L=16,beats=1
cost: every run under one hour by estimate, none timed at its staked point (section 13); a run that passes one hour stops and the line is NOT-READ
```

## 0. What is on record, read first

The spine. `lean/CIRISHolon/LocalState.lean`, `site_pairs_blind_triple_sees`: under the global flip of `(+,+,+)` to `(-,-,-)` each pair's own record is the same ray up to a sign, and the triple's records are orthogonal. `lean/CIRISHolon/ContactDensity.lean`, `triple_invisible`: a three-body term can agree on every zero-, one- and two-body test and differ at triple occupancy. `lean/CIRISHolon/WalkCPT.lean`, `cpt_travel` and `cpt_read`: the walk's own CPT map keeps the travel and every read. `lean/CIRISHolon/RelationalEndToEnd.lean`, `six_pulse_geometry` and `cyclic_reversible` (hypothesis `Function.Injective T`). `lean/CIRISHolon/LocalStateWords.lean`, `sector_rank_words3`: the sizes of the typed cells.

This stake does not test what the spine proves. The spine proves that the triple under the global flip carries what no pair carries. The stake reads, on the kernel, the object that theorem names: the set of three under the global flip, never a lone pair. The hypothesis `Function.Injective T` marks the case the run looks at: the joint step returns (G-TC2), and the cell's coincidence weight is a view of it.

The record. `conformance/unify/reader_explore/triple-cell/REPORT.md` reads the sectors q32, w32, q12s and q12a and finds that no typed sector of three walkers holds together on the committed kernel. `conformance/unify/RCA_N_WALKER_CHECK.md` holds the walker kernel's bars.

## 1. The question

The explorer's four sectors all have total spin along the contact's axis at or above +1/2. Is the mirror sector, all three spins down along that axis, the same cell seen through the walk's own mirror: does it dissolve alike, and does the contact's small effect on the coincidence change sign there?

## 2. Carrier

Three labelled spin-1/2 walkers, relative coordinates (total momentum zero), even class, box side L = 16 half-cells, all three started at one site, spins quantised along `n = (1,1,1)/sqrt 3`. Sector d32: all three down along n. Sector q32: all three up (the explorer's, replayed as a gate). Contact angle theta = pi/24, schedule PAIR_B, charge q = -1/3; "off" is theta = 0 in the same box from the same state. Regime of every number: this carrier, 1 beat, a box the walk has not filled (the explorer's free value is the same on L = 16, 20 and 24).

## 3. The view, and the three relational rows

- One thing or the set: the set of three. `W3` is the weight on tuples with all three at one site. No pair's own read is staked; the alike pair's coincidence is printed beside it.
- Which reader: one reader, kept across the beat, reading once at its end. It keeps where the three are relative to each other and drops the spins with their record.
- The joint: measured. G-TC2 reverses the whole state; G-TC5 reads the swap of walkers 0 and 1, which the step keeps.

## 4. Gates, each with its planted fault

A red gate means no staked read is taken. Each plant acts on one term, names the gate it must turn red, and is nonzero in the sector the plant acts on. A plant that leaves its gate green fails, and a failed plant voids the campaign before any read.

- **G-TC0** digest: the kernel's sha256 equals the header's. EXACT. Plant: one byte of a scratch copy flipped; the host must refuse it.
- **G-TC1** the staked host against the committed host: N = 3, L = 12, even class, relative coordinates, 1 beat, contact on: largest component difference at most `1e-13`, norm error at most `1e-11`. Plant: the pulse taken before the hop it follows; the difference must pass `1e-13`.
- **G-TC2** the step returns: 2 beats out and 2 back at L = 12, sector q12a: largest component error at most `1e-13`. Plant: the pulse of hop 13 left out of the inverse; the error must pass `1e-13`.
- **G-TC3** the mirror identity, off the staked point: at L = 12, 1 beat, sector q12a with angle +theta against its flipped image (every spin turned over along n) with angle -theta: `W3` and the alike pair's coincidence differ by at most `1e-13`. Plant: the image run made with +theta; the difference in `W3` must pass `1e-13` (on paper it is of the size of the contact's shift, 8.540e-6 by the explorer's two numbers for that sector).
- **G-TC4** replay of a seen point: sector q32, L = 16, 1 beat: `W3` is `2.6313e-3` with the contact on and `2.3542e-3` off, to the 5 digits printed. Plant: PAIR_A in place of PAIR_B; on paper the "on" value becomes `2.2619e-3` (the explorer's table), which differs in the first 5 digits.
- **G-TC5** the sector is kept: after the beat the swap of walkers 0 and 1 has expectation +1 within `1e-11` in d32 and in q32. Plant: the alike pair started in the spin singlet; the expectation must be -1.

## 5. The lines, their cells and their edges

NOT-READ comes first on both lines: a red gate, a digest that differs, a run stopped on cost, or an instrument commit other than the one the freeze names. Each edge is the middle of two neighbouring cells (geometric on CELL, arithmetic on MIRROR), and one region holds every possible read, so exactly one branch fires per line.

| line | read | cells (hypothesis: value) | regions |
|---|---|---|---|
| CELL | `W3(d32, on)` | the travel takes the cell apart: 2.3542e-3; the contact holds the cell: 1 | DISSOLVES `W3 < 0.0485`; HOLDS `W3 >= 0.0485` |
| MIRROR | `m` | the contact's shift is odd in the angle: -1 at first order, -0.786 and -0.690 by the two estimates of section 6; the contact is silent in this sector: 0; the shift is even in the angle: +1 | MIRROR `m < -0.345`; NONE `-0.345 <= m < 0.5`; SAME `m >= 0.5` |

Kills. HOLDS kills "no typed sector of three walkers holds together on this kernel". DISSOLVES kills "the mirror sector is the cell that binds". SAME kills "the contact's effect on the cell is an interference term, odd in the angle". MIRROR kills "the contact acts on the cell as a rate, even in the angle". NONE kills both and says the contact is silent in d32.

Line plants, each with its paper value. On CELL: every hop left out, the six pulses alone: the three stay at one site, `W3 = 1`, HOLDS. On MIRROR: the d32 runs made with angle -theta: by the identity of section 6 they are the q32 runs, `m = +1`, SAME.

## 6. The bars, each with its derivation

- The mirror identity. Let `P` send every site x to -x and let `Theta = i sigma_y K` turn every spin over. A hop is `sum over +,- of (1 +- sigma_a)/2 (x) T_a^(+-w)`; `Theta` exchanges the two projectors and `P` exchanges the two shifts, so the hop is unchanged. The contact is `exp[-i theta H]` with `H` the sum over coincident pairs of `P_singlet + q A (x) A`; `H` is unchanged by `P Theta` and `Theta` is antilinear, so the contact goes to `exp[+i theta H]`. The start state of d32 is the image of q32's, and coincidence weights are unchanged. So `W3(d32; theta) = W3(q32; -theta)`, exactly, at every beat. G-TC3 checks it on another sector and box.
- From it: the free values of the two sectors are equal (2.3542e-3, the explorer's), and the part of the contact's shift that is odd in theta changes sign. To first order `m = -1`.
- The even part, by arithmetic on three seen numbers (q32, L = 16, beat 1: on 2.6313e-3, off 2.3542e-3, on at six times the angle 4.9063e-3), two terms kept: odd part 2.4745e-4, even part 2.9650e-5, `m = -0.786`.
- A second estimate, from the explorer's q32 values at three charges (L = 16, beat 1: 2.6313e-3 at q = -1/3, 2.3542e-3 at q = 0, 2.0581e-3 at q = 2/3). In q32 the singlet projector acts on no pair, so the contact is `exp[-i theta q A (x) A]` and the angle -theta is the charge -q. A two-term form in q through those values gives the shift -1.9107e-4 at q = +1/3 and `m = -0.690`.
- CELL's edge is `sqrt(2.3542e-3 x 1) = 0.0485`. MIRROR's edges are the middle of -0.690 and 0, and of 0 and 1.
- Arithmetic bars `1e-13` and `1e-11` are the walker kernel's own (`conformance/unify/RCA_N_WALKER_CHECK.md`). No bar is taken from the staked reads.

## 7. Forecast (it counts zero)

DISSOLVES with `W3` between 2.14e-3 and 2.16e-3; MIRROR with `m` between -0.79 and -0.69.

## 8. Seen when this was written

By the explorer (`conformance/unify/reader_explore/triple-cell/REPORT.md`), N = 3, relative coordinates, even class, PAIR_B, q = -1/3 unless said: hop by hop at L = 16, sector q32, on and off: 5.0000e-1, 1.2500e-1, 3.1250e-2 alike after sub-steps 1 to 3, then 8.7541e-3 against 7.8125e-3 and 2.2316e-3 against 1.9531e-3; beat 1 on L = 16, 20, 24: q32 2.6313e-3 on against 2.3542e-3 off, q12a and q12s 2.0857e-5 against 1.2317e-5, w32 2.8951e-3 against 2.3542e-3; beats 2 and 3 at L = 24 (its table); PAIR_A, STEP, q = 0, q = 2/3 and four per-pair tables at L = 16, beat 1 (its table); six and twenty-four times the angle: 4.9063e-3 and 6.1982e-4 (q32); the free references on L = 240.

By the lead (the session's brief): three exact walkers on L = 4, contact on: 0.9866, 0.9474, 0.8857, 0.8066, 0.7164, 0.6216 over beats 1 to 6, where the free beat is a rigid translation; on L = 8 the weight at beats 4 and 8 is 0.9878, 0.9521, where the free walk returns every 4 beats. Those boxes are ruled by exact recurrences.

By the author of this draft: no run of three walkers.

Not seen by anyone: any read in a sector with total spin along n below +1/2; any run at a negative angle.

## 9. The staked parameter point

N = 3, sector d32, L = 16, 1 beat, PAIR_B, theta = pi/24, q = -1/3, contact on and off. The explorer lists the sectors with total spin -1/2 and -3/2 along n among the points not looked at.

## 10. Lessons registered

| misfit | what this stake does about it |
|---|---|
| M-SPINE-UNREAD | Section 0: the read is on the triple under the global flip, the object `site_pairs_blind_triple_sees` names. |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT | Section 3. |
| M-REGIME | Every number carries N, L, the beat, the sector, the schedule and q. |
| M-BAR-FROM-THE-READ | Section 6: the cells are a derivation and replayed gate values. |
| M-SORTS-NOT-SEPARATES | Each line has rows under different hypotheses that land in different regions (pre-review block). |
| M-PLANT-OBS, M-PLANT-SECTOR | Each gate and line has a plant with its paper value, in the sector it names. |
| M-CONTROL-CANNOT-FAIL | CELL repeats the explorer's finding in a sector it did not read; the line that carries a new derived number is MIRROR. |
| M-BARE-CHARGE | q is the contact's parameter; no physical charge is read. The singlet projector acts on no pair of a fully symmetric spin state. |
| M-HOMOG | All three start at one site; nothing is said of walkers started apart (the explorer lists that as not looked at). |
| M-VOLUME-SCALE | One box is staked; the explorer's beat-1 value is the same on three boxes, and G-TC4 replays one. |
| M-PARITY-PROTECT | The mirror uses the spatial reflection with the spin flip; G-TC3 is its control on another sector. |
| M-LOOP-BLIND, M-COND-PROBE | No closed path is read. The reader acts once, after the beat. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS | The freeze names the instrument's commit and the digest; CPU WebAssembly under Node; each run made twice. |
| M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM | "Off" is the control for every "on"; the label "interference term" is tested by the sign of `m`. |
| M-ONE-MODEL-DELTA | MIRROR sets three models side by side. |
| M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT | 15 digits printed; a run stopped on cost is NOT-READ. |

## 11. Not claimed

No bound state and no water molecule: the explorer's finding stands that no kernel read supports naming a three-walker cell water. No statement for walkers started apart, for N above 3, or for a box the walk has filled.

## 12. The second instrument, made separately

A second author writes `conformance/unify/triple_cell1/triple_cell_second.mjs` from sections 2 to 6 alone: the committed host's `beat()` on the same start states. The two hosts' reads agree to `1e-13`, or the lines are NOT-READ.

## 13. Runs and cost

Two runs at L = 16 (262,144 tuples, 8 spin lanes), 2 workers, under `nice -n 19`. The explorer timed 68.5 s for two sectors and three beats, on and off, at L = 24 (2,985,984 tuples); these runs are smaller. Memory under 1 GiB.

## 14. The pre-review block

```prereview
[
 {"kind": "stake", "id": "CELL", "quantity": "W3 after 1 beat, contact on, sector d32, N = 3, L = 16",
  "margin": 1e-6, "margin_reason": "the read is one exact run; G-TC2 bounds its arithmetic error by 1e-13 on a component",
  "regions": [{"name": "DISSOLVES", "hi": 0.0484999}, {"name": "HOLDS", "lo": 0.0485}],
  "separates": [["the travel takes the cell apart", "the contact holds the cell"]],
  "table": [{"hypothesis": "the travel takes the cell apart", "label": "the free value", "reads": 0.0023542, "expect": "DISSOLVES"},
            {"hypothesis": "the travel takes the cell apart", "label": "the free value with the contact's shift by the two estimates", "reads": [0.0021364, 0.0021631], "expect": "DISSOLVES"},
            {"hypothesis": "the contact holds the cell", "label": "all weight at one site", "reads": 1, "expect": "HOLDS"}]},
 {"kind": "plant", "id": "P-CELL", "stake": "CELL", "lands": 1, "must": "HOLDS"},
 {"kind": "stake", "id": "MIRROR", "quantity": "m = [W3(d32, on) - W3(d32, off)] / [W3(q32, on) - W3(q32, off)]",
  "margin": 1e-6, "margin_reason": "a ratio of differences of exact runs; the denominator is 2.771e-4 and the arithmetic error on each term is under 1e-13",
  "regions": [{"name": "MIRROR", "hi": -0.3450001}, {"name": "NONE", "lo": -0.345, "hi": 0.4999999}, {"name": "SAME", "lo": 0.5}],
  "separates": [["the shift is odd in the angle", "the contact is silent in this sector"], ["the shift is odd in the angle", "the shift is even in the angle"]],
  "table": [{"hypothesis": "the shift is odd in the angle", "label": "first order to the lower of the two estimates", "reads": [-1, -0.690], "expect": "MIRROR"},
            {"hypothesis": "the contact is silent in this sector", "label": "no shift", "reads": 0, "expect": "NONE"},
            {"hypothesis": "the shift is even in the angle", "label": "the same shift", "reads": 1, "expect": "SAME"}]},
 {"kind": "plant", "id": "P-MIRROR", "stake": "MIRROR", "lands": 1, "must": "SAME"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "cell": ["dissolves", "holds"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "DISSOLVES", "when": {"cell": ["dissolves"]}}, {"id": "HOLDS", "when": {"cell": ["holds"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "mirror": ["mirror", "none", "same"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "MIRROR", "when": {"mirror": ["mirror"]}}, {"id": "NONE", "when": {"mirror": ["none"]}}, {"id": "SAME", "when": {"mirror": ["same"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583", "source": "conformance/unify/RCA_CAUSAL_RESULTS.md"},
   {"value": "1e-13", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "1e-11", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "2.6313e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.3542e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "4.9063e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.2619e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.0857e-5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "1.2317e-5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "68.5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "8.540e-6", "source": "derived: 2.0857e-5 - 1.2317e-5"},
   {"value": "0.0485", "source": "derived: sqrt(2.3542e-3)"},
   {"value": "-0.786", "source": "derived: (-a + b)/(a + b) with a + b = 2.7710e-4, 6 a + 36 b = 2.5521e-3"},
   {"value": "-0.690", "source": "derived: the two-term form in q through 2.6313e-3, 2.3542e-3 and 2.0581e-3, read at q = +1/3"},
   {"value": "2.0581e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "-0.345", "source": "derived: -0.690 / 2"}
 ]},
 {"kind": "new_files", "paths": ["conformance/unify/reader_explore/triple-cell/REPORT.md"]}
]
```

misfits: M-SPINE-UNREAD, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-REGIME, M-BAR-FROM-THE-READ, M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-LOOP-BLIND, M-COND-PROBE, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM, M-ONE-MODEL-DELTA, M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT (section 10 gives each its row)

plants: G-TC0's flipped byte; G-TC1's pulse before its hop; G-TC2's missing pulse; G-TC3's image at the same angle; G-TC4's PAIR_A; G-TC5's singlet pair; CELL's missing hops; MIRROR's opposite angle. Each acts on one term and is nonzero in the sector the plant acts on; a plant that leaves its gate green or lands outside its region fails, and the campaign stops before any read.

The theorems named here are used with their hypotheses stated: `site_pairs_blind_triple_sees` is a statement at pi/12 on one fine site, a construction on records and not a run of this kernel; `cyclic_reversible` needs `Function.Injective T`, which the joint step meets by construction.

witness: `CIRISHolon.LocalState.site_pairs_blind_triple_sees` (the lines: the triple under the global flip)
witness: `CIRISHolon.WalkCPT.cpt_travel` (G-TC3: the walk's own mirror keeps the travel)
witness: `CIRISHolon.RelationalEndToEnd.six_pulse_geometry` (G-TC1, G-TC4: the six pulses of PAIR_B)
witness: `CIRISHolon.RelationalEndToEnd.cyclic_reversible` (G-TC2: the joint step returns)
witness: `CIRISHolon.ContactDensity.triple_invisible` (section 0: what pair tests leave open at three)
witness: `CIRISHolon.LocalStateWords.sector_rank_words3` (G-TC5: the sectors of the cell)
witness: none (G-TC0: a digest)
`````

---

# D. Where each file goes, and the text proposed for shared and root files

Nothing below was written. Every block of text is shown for the research lead's word.

## D.1 New files, in commit order

Each numbered line is one commit, alone where it says so. No file is pushed.

| # | commit | files | note |
|---|---|---|---|
| 1 | the explorers' reports, banked | `conformance/unify/reader_explore/collective-kubo/REPORT.md`, `kinetic/REPORT.md`, `read-walk/REPORT.md`, `shear-exact/REPORT.md`, `tier-reader/REPORT.md`, `triple-cell/REPORT.md`, with the Node programs each report names | D.3 |
| 2 | the tier's contract, alone | `engine/kernel/SPEC_READER.md` | part A and Appendix R |
| 3 | the reference | `engine/kernel/reader_ref.mjs` | second author; B.5 |
| 4 | the tier | `engine/kernel/src_reader_simd/60_reader_simd.wat`, `engine/kernel/src_reader_simd/70_reader_marks_simd.wat`, `engine/kernel/build_reader_simd.sh`, `engine/kernel/kernel_reader_simd.wasm` | B.1, B.2 |
| 5 | the hosts | `engine/kernel/gate_reader_simd.mjs`, `engine/kernel/plants_reader_simd.mjs` | B.4 |
| 6 | the pins and the record | `engine/kernel/pins_reader_simd.json`, `engine/kernel/pins_reader_simd.sha256`, `engine/kernel/READER_RESULTS.md`; the CI block of D.2; the `CAMPAIGNS.md` and `GANTT.md` text of D.4 and D.5 as ruled | after ALL GREEN and every plant caught |
| 7 | stake, alone | `conformance/unify/TRIPLE_CELL1_STAKE.md` | C.7; reviewed once, fixed in one pass, frozen |
| 8 | stake, alone | `conformance/unify/TAGGED_RETURN1_STAKE.md` | C.6; the tier's digest written in; reviewed once, frozen |
| 9 | instruments | `conformance/unify/triple_cell1/triple_cell.mjs`, `conformance/unify/triple_cell1/triple_cell_second.mjs`; `conformance/unify/tagged_return1/tagged_return.mjs`, `conformance/unify/tagged_return1/tagged_return_second.mjs` | Node hosts over `engine/kernel/walkers.mjs` and the committed walker kernel; each `_second` by a second author from sections 2 to 6 of its stake alone |
| 10 | gates, then plants, then reads | `conformance/unify/triple_cell1/out/`, `conformance/unify/tagged_return1/out/` (run outputs); `conformance/unify/TRIPLE_CELL1_RESULTS.md`, `conformance/unify/TAGGED_RETURN1_RESULTS.md` | a red gate means no staked read; every branch that fired is recorded |
| owed | the Rust referee | `engine/crates/holon-kernel-ref/src/reader.rs`, an example `pin_reader`, and its line in the kernel-pins block of `engine/ci-gates.sh` | after the tier ships; not part of this campaign |

No Python is added. No file under `docs/` is in this design: the two pages and the served copy of the kernel are the page designs' (`/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md`, `/tmp/claude-0/s/139123152730/scratchpad/design/world-model.md`).

## D.2 `engine/ci-gates.sh` (shared; one block)

Placed after the end pages' block (`engine/ci-gates.sh:1086-1093` at commit `0aa4577b`) and before the two pages' blocks, which load this tier. The form is the script's own node-gate form (as at its lines 1064 to 1071). The messages hold no double quote and no dollar sign.

```sh
# The reader tier (engine/kernel/kernel_reader_simd.wasm): the relational SIMD family's field walk taken
# a hop at a time, the 27-to-1 view stacked over tiers, the price of a view, the mode read, the kick,
# the read on one branch, and the marks of one tier. Its contract is engine/kernel/SPEC_READER.md. The
# pins name the binary, its two fragments, the family's three fragments read in place, the family's
# binary and the reference. The gate compares the kernel with the reference bit for bit and with the
# family's fd_beat; its bars are rounding counts written in the contract.
#   DEMONSTRATED FAILING CASES: engine/kernel/plants_reader_simd.mjs builds 22 copies, each with one
#   exact replacement in a fragment, and each turns its gate red (the pulse read a hop late; the view's
#   scale taken as a division; a bare hop always of weight 1; the twist turned the wrong way past the
#   box edge; the lightest ranked first; a side of 56 accepted). The unplanted copy is the control.
#   G-RD12, the cost, is a quiet-machine run and is left out here (--no-cost).
if command -v node >/dev/null 2>&1; then
  (cd kernel && sha256sum -c --quiet pins_reader_simd.sha256 >/dev/null 2>&1 && node gate_reader_simd.mjs --no-cost >/dev/null 2>&1) \
    && ok "the reader tier: kernel_reader_simd.wasm meets its pins and its gates G-RD0 to G-RD13 (fifteen hops are one beat on bits; the reference bit for bit; the cost gate is a quiet-machine run)" \
    || { (cd kernel && sha256sum -c pins_reader_simd.sha256 2>&1 | sed 's/^/    /'; node gate_reader_simd.mjs --no-cost 2>&1 | sed 's/^/    /'); \
         no "the reader tier: kernel_reader_simd.wasm meets its pins and its gates (cd engine/kernel; sha256sum -c pins_reader_simd.sha256; node gate_reader_simd.mjs --no-cost)"; }
else
  no "the reader tier's gate needs node, which is not on PATH (NOT skipped)"
fi
```

The plants host is not run in CI (it builds 23 modules with `wasm-tools`, which CI hosts do not all carry); it is run by hand before a pin is taken and its lines are in `READER_RESULTS.md`. The two stakes add no CI block: their gates are run by their own hosts and recorded in their results files.

## D.3 Banking the explorers' reports

Both stakes cite the six reports as the source of every number seen. They are in session scratch and a reboot clears it. Before the first stake commits, each is copied whole to `conformance/unify/reader_explore/<name>/REPORT.md` with the Node programs it names beside it. sha256 of the reports as cited (`sha256sum`, this session):

| report | bytes | sha256 |
|---|---|---|
| `explore/collective-kubo/REPORT.md` | 27,318 | `ae1daab9e2c2e8a2bb83b20da080dedaf7bb0d458c6a205ee6436b6e0df31a53` |
| `explore/kinetic/REPORT.md` | 19,610 | `76e6e2b2dae5aeb3475e8142a26ddc116ff9e5f3ca1f390c0e79c69936723620` |
| `explore/read-walk/REPORT.md` | 30,367 | `b9bfe3c60074ff65a575c42ceab90f83367067c73a72692ada1604c2f491f57a` |
| `explore/shear-exact/REPORT.md` | 21,873 | `e3f37bb3fd7354dae630aef5e28c567893e673ee9eb650f4d04d0d06956231e8` |
| `explore/tier-reader/REPORT.md` | 31,848 | `745e2340c620666685db88d9436799a94d6a4d18b5166b7a24cb05a0185ae864` |
| `explore/triple-cell/REPORT.md` | 21,373 | `0fe5a6df24904814a8f407ed81266bb35362c53a77af8b0a70245a7807c177de` |

(paths under `/tmp/claude-0/s/139123152730/scratchpad/`.) The reports hold 8 mentions of the scratch path in all. The CI gate forbids a session scratch path in committed `*.py`, `*.sh` and `*.rs` under `conformance/`; a Markdown report and a Node program pass it. A shell file among an explorer's programs (`explore/shear-exact/batch1.sh`, `batch2.sh`) is banked only with its scratch path replaced by a path relative to its own directory.

The prototype of this design (B.6) is banked the same way if the lead wants its provenance kept: `conformance/unify/reader_explore/tier-and-stake/` with the two fragments, the build script, the two hosts, the twins and the two saved outputs. It is provenance for part A's numbers and is not the tier.

## D.4 `CAMPAIGNS.md` (root document; shown, not edited)

Item 148, as it stands at line 1304 (commit `0aa4577b`), ends:

```
  staked before it is made:
  ...
  (e) A run: only the tagged walker reversed on the two-walker kernel, with both reversed as control.
  Records so far: none.
```

Proposed, three changes in the one item. First line of the list: "Five deliverables (GANTT G5–G9)" becomes "Six deliverables (GANTT G5–G10)". Then the end of the item becomes:

```
  (e) A run: only the tagged walker reversed on the two-walker kernel, with both reversed as control.
  (f) A run: three walkers started at one cell on the walker kernel, read in the mirror sector, all three spins down
  along the contact's axis: the weight left at one cell after a beat with the contact off as control, and the sign of
  the contact's shift against the all-up sector. It serves A9b's term at occupancy three.
  Records so far: (e) is staked as TAGGED-RETURN-1 (`conformance/unify/TAGGED_RETURN1_STAKE.md`), its run owed; (f) is
  staked as TRIPLE-CELL-1 (`conformance/unify/TRIPLE_CELL1_STAKE.md`), its run owed. The six explorer reports both
  stakes cite are in `conformance/unify/reader_explore/`. Branch: `worktree-water-cube-relational-kernel`.
```

Items 27 and 44: no change of text proposed. Both stakes name them under "Serves"; neither stake reads `eta(k -> 0)` of water or the electron's term. When a staked read is taken, the results file's first line and the branch that fired go into item 148's "Records so far" in the same batch.

If the kernel tier is to have a line of its own in `CAMPAIGNS.md` (the lead's choice; the brief places the work under existing items), the text proposed is one sentence appended to item 148's records: "The reader tier `engine/kernel/kernel_reader_simd.wasm` (contract `engine/kernel/SPEC_READER.md`, record `engine/kernel/READER_RESULTS.md`) is gate G-TR6's second kernel and the kernel of `docs/water-cube/` and `docs/reader/`."

## D.5 `GANTT.md` (root document, rewritten and not appended to; shown, not edited)

Rows as they stand (lines 247 to 251) end with G9:

```
| G9 | 148, for 112 | — | Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control. |
```

Proposed rows, G9 changed in its third and fourth columns and two rows added after it:

```
| G9 | 148, for 112 | G11 | Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control. Staked as TAGGED-RETURN-1; its gate G-TR6 reads one walker's free curve on the reader tier as a second kernel. |
| G10 | 148, for A9b and 27 | — | Start three walkers at one cell on the walker kernel and read the mirror sector, all three spins down along the contact's axis: the weight left at one cell after a beat with the contact off as control, and the sign of the contact's shift against the all-up sector. Staked as TRIPLE-CELL-1. |
| G11 | 148, 27 | — | Ship the reader tier `kernel_reader_simd.wasm` against `engine/kernel/SPEC_READER.md`: the family's field walk a hop at a time, the 27-to-1 view stacked over tiers with what it keeps and drops, the mode read, the kick, the read on one branch, and the marks of one tier; a reference by a second author, pins, fourteen gates and a plant for every gate. |
```

No change is proposed to A9b, A11 or A14. The tier pins the family's three fragments and its binary by digest for its own build; it fixes no `U_RCA` and states nothing about a stationary state.

## D.6 `conformance/gravity/MISFITS.md` (shared)

No new misfit is proposed. Two faults of this design session were caught before the document was written, and each is covered by a registered id the drafts already name: gate bars first written by hand in the prototype's host and then replaced by rounding counts (M-BAR-FROM-THE-READ's remedy: no bar from the read), and a mode read first compared with a family total whose sum is grouped differently (a comparison with a bar, not EXACT; A.8 G-RD7 (c)). A third, the mark record's `flags` byte first carrying the kind of weight where the drawer reads its pin and its lighter sphere, is a fault of a record format against its consumer's header; it was found by reading `engine/crates/holon-draw/web/draw.js` lines 10 to 15 and is fixed in the prototype (A.6, plant P-RD8e). If the lead wants it registered, the text proposed is: "M-RECORD-BYTE-REUSED: a field of a shared record written with a meaning its consumer does not read. Remedy: every byte of a record a tier writes is stated against the consumer's own header, and a gate compares it."

## D.7 `.github/workflows/pages.yml` (shared; the served copy is the page designs')

The tier's binary is added to the paths that start a deploy, after line 30:

```yaml
      - "engine/kernel/kernel_reader_simd.wasm"
```

Where the pages fetch the binary from is row 14 of the reader page design's table D.1 (one copy at `docs/holon-draw/kernel_reader_simd.wasm`) against the water cube design's `docs/water-cube/kernel_reader_simd.wasm`: the lead's ruling. Two precedents are in the tree: `docs/ladder/kernel_relational_simd.wasm` is a committed copy (`git ls-files`), and `docs/holon-draw/checks/kernel.wasm` is put beside its page by a step of this workflow ("Put the kernel next to its page"). Under a ruling for a committed copy, one more line in `engine/kernel/pins_reader_simd.sha256` makes the tier's CI block refuse a served copy that is not the gated binary:

```
<sha256 of kernel_reader_simd.wasm>  ../../docs/holon-draw/kernel_reader_simd.wasm
```

Under a ruling for a copy made by the workflow, the step proposed, after "Put the kernel next to its page":

```yaml
      # docs/water-cube/ and docs/reader/ draw the reader tier's own marks. The tier is the committed
      # engine/kernel/kernel_reader_simd.wasm (pinned in engine/kernel/pins_reader_simd.sha256); the
      # site serves docs/ only, so the same bytes are put where both pages fetch them.
      - name: Put the reader tier next to its pages
        run: |
          cp engine/kernel/kernel_reader_simd.wasm docs/holon-draw/kernel_reader_simd.wasm
          sha256sum docs/holon-draw/kernel_reader_simd.wasm
```

## D.8 The build, as a list of tasks

1. The lead rules on the open questions of section 0.5.
2. Bank the six explorer reports (D.3). Commit.
3. Write `engine/kernel/SPEC_READER.md` from part A and Appendix R. Commit alone.
4. A fresh agent, given that file alone, writes `engine/kernel/reader_ref.mjs` and re-derives the rounding counts. Commit.
5. The builder writes the two fragments (from the contract; the prototype is at hand), the build script, and builds. Commit with the binary.
6. The builder writes the gate host against the reference and the plants host. Run the gates: every gate GREEN. Run the plants: the control GREEN and 22 of 22 caught. A gate that is red is fixed in the fragment or, where the contract is at fault, by an amendment to the contract committed alone before the rerun, saying what was seen.
7. Write the pins, `READER_RESULTS.md` and the CI block. Run `engine/ci-gates.sh`'s new block. Commit.
8. One adversarial review of the tier by a fresh agent (contract against reference against fragments), fixes in one pass.
9. Freeze TRIPLE-CELL-1 (review once, fix once). Write its two hosts. Gates, plants, then the staked run. Record every branch that fired.
10. Freeze TAGGED-RETURN-1 with the tier's digest (review once, fix once). Write its two hosts. Gates, plants, then the four staked runs. Record every branch that fired.
11. Change `CAMPAIGNS.md` item 148 and `GANTT.md` in the batch that changes the campaign's state, on the lead's word.
12. The Rust referee `holon-kernel-ref/src/reader.rs`: owed, after the tier ships.
13. The page designs' builds (`cube-port.md` D8, `world-model.md` F.4) begin after task 7; the scene writer of section 0.4 is task 1's ruling.

---

# Appendix R. The inherited hop and pulse (part of the contract)

The family has no SPEC of its own (`GANTT.md` A14: "there is no one kernel to pin"). The reader tier calls the family's `$shift` and `$fd_encounter` as they stand in `engine/kernel/src_relational_simd/20_encounter_simd.wat` (sha256 `a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0`). This appendix states the two operations so that the reference can be written without that file. It goes into `SPEC_READER.md` with part A.

Evidence that the text below is the family's operation on bits: the JavaScript of R.3, run a hop at a time, gives 0 differing bytes against `fd_beat(1)` and against fifteen `rd_hop(1)` on 36 cases (sides 6, 12, 18, 24; schedules 0, 1, 2; twists `(0, 0, 0)`, `(0.3, -0.7, 1.1)`, `(1.9, 0.4, -2.2)`; after every hop at sides 6 and 12 and after the fifteenth at all four), forward and backward: the prototype's G-RD2, Appendix P.

Notation is part A's: a site holds, for each copy `k = 0, 1, 2`, an up amplitude `u_k` and a down amplitude `d_k`, each complex; `cmul`, `ti` as in A.1; every lane is one rounded f64 operation.

## R.1 `shift(field, l, axis, w, TW, inv)`

Reads the tier's field `src` and writes its other buffer `dst`; then the two are exchanged. `1 <= w <= l`.

```
stride = 1, l, l*l            for axis 0, 1, 2
delta  = stride * w
period = stride * l
(c, s) = TW[axis]             the box's twist on that axis, [cos, sin]
forward:  fp = (c, -s)   fm = (c,  s)
inverse:  fp = (c,  s)   fm = (c, -s)

for every site i in raster order, with coord its coordinate on the axis:
  lo = (coord < w)            hi = (coord + w >= l)
  pl = i - delta, plus period when lo
  ph = i + delta, minus period when hi
  forward:  pp = pl   pm = ph   wp = lo   wm = hi
  inverse:  pp = ph   pm = pl   wp = hi   wm = lo

  for k = 0, 1, 2, with u(x), d(x) copy k's amplitudes at site x of src:
    axis 2:   plus  = u(pp)
              minus = d(pm)
    axis 0:   plus  = 0.5 * (u(pp) + d(pp))
              minus = 0.5 * (u(pm) - d(pm))
    axis 1:   e(x)  = (d(x).im, -d(x).re)                      that is -i d(x); exact
              plus  = 0.5 * (u(pp) + e(pp))
              minus = 0.5 * (u(pm) - e(pm))
    if wp:    plus  = cmul(plus, fp)
    if wm:    minus = cmul(minus, fm)
    axis 2:   u'(i) = plus            d'(i) = minus
    axis 0:   u'(i) = plus + minus    d'(i) = plus - minus
    axis 1:   u'(i) = plus + minus    o = plus - minus    d'(i) = (-o.im, o.re)     that is i o; exact
```

Every sum and difference is lane by lane. `0.5 *` is exact. In words: the spin is split along the hop's axis; the part pointing forward arrives from `w` sites behind, the part pointing back from `w` sites ahead, and an amplitude that crossed the box edge is turned by the box's twist. The inverse takes each part back the way it came and turns it the other way.

## R.2 `pulse(field, ROT, inv)`

In place. `ROT` row `r` is `[t_r, s_r, sign_r, 0]` (A.3.1's `rot`): row 0 for the angle `theta*q`, row 1 for `theta*mix`.

```
layer(r):                                       r = 0 or 1
  t = t_r;  s = s_r;  if inv:  t = -t;  s = -s
  for every site in raster order:
    for k = 0, 1, 2:
      a = u_k                                   the up amplitude of copy k
      b = d_((k + r) mod 3)                     the down amplitude of copy k (r = 0) or of the next copy (r = 1)
      on each of the two lanes, in this order:
        a = a - t * b
        b = b + s * a
        a = a - t * b
        a = a * sign_r
        b = b * sign_r
      store a and b

forward:  layer(0) then layer(1)
inverse:  layer(1) then layer(0)
```

Each layer is a plane rotation by its angle, written as three shears, between a copy's up amplitude and a down amplitude: its own (row 0) or the next copy's (row 1). Within a site the three pairs of a layer share no amplitude.

## R.3 The same two operations as run (JavaScript)

From the tier-reader explorer's `fdref.mjs` (sha256 `b192783fc401c442ff18bc596702628973bf33f8b719f5c11917817c4db2beb8`), unchanged. Layout: twelve f64 a site, component `2*(3*spin + copy)`, real then imaginary. `tw` is `[cx, sx, cy, sy, cz, sz]`; `rot` is `[t0, s0, sign0, t1, s1, sign1]`. In the reference these two tables come from A.3.1's `cis` and `rot`, never from the host's `Math.cos` and `Math.sin`.

```js
export function shift(src, L, axis, w, tw, inv = false) {
  const V = L * L * L, dst = new Float64Array(12 * V);
  const stride = axis === 0 ? 1 : (axis === 1 ? L : L * L);
  const delta = stride * w, period = stride * L;
  const c = tw[2 * axis], s = tw[2 * axis + 1];
  const fpr = c, fpi = inv ? s : -s, fmr = c, fmi = inv ? -s : s; // forward: fp = conj(phase), fm = phase
  for (let i = 0; i < V; i++) {
    const coord = Math.floor(i / stride) % L;
    const lo = coord < w, hi = coord + w >= L;
    const pl = i - delta + (lo ? period : 0), ph = i + delta - (hi ? period : 0);
    const pp = inv ? ph : pl, pm = inv ? pl : ph, wp = inv ? hi : lo, wm = inv ? lo : hi;
    const bp = 12 * pp, bm = 12 * pm, o = 12 * i;
    for (let cpy = 0; cpy < 3; cpy++) {
      const up = 2 * cpy, dn = 6 + 2 * cpy;
      let plr, pli, mnr, mni;
      if (axis === 2) { plr = src[bp + up]; pli = src[bp + up + 1]; mnr = src[bm + dn]; mni = src[bm + dn + 1]; }
      else {
        let ur = src[bp + up], ui = src[bp + up + 1], dr = src[bp + dn], di = src[bp + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        plr = 0.5 * (ur + dr); pli = 0.5 * (ui + di);
        ur = src[bm + up]; ui = src[bm + up + 1]; dr = src[bm + dn]; di = src[bm + dn + 1];
        if (axis === 1) { const t = dr; dr = di; di = -t; }
        mnr = 0.5 * (ur - dr); mni = 0.5 * (ui - di);
      }
      if (wp) { const r = plr * fpr + (-pli) * fpi, im = pli * fpr + plr * fpi; plr = r; pli = im; }
      if (wm) { const r = mnr * fmr + (-mni) * fmi, im = mni * fmr + mnr * fmi; mnr = r; mni = im; }
      if (axis === 2) { dst[o + up] = plr; dst[o + up + 1] = pli; dst[o + dn] = mnr; dst[o + dn + 1] = mni; }
      else {
        dst[o + up] = plr + mnr; dst[o + up + 1] = pli + mni;
        let odr = plr - mnr, odi = pli - mni;
        if (axis === 1) { const t = odr; odr = -odi; odi = t; }
        dst[o + dn] = odr; dst[o + dn + 1] = odi;
      }
    }
  }
  return dst;
}

export function encounter(f, rot, inv = false) { // in place
  const n = f.length / 12;
  const layer = (cross) => {
    const k = cross ? 3 : 0; let t = rot[k], s = rot[k + 1]; const sg = rot[k + 2];
    if (inv) { t = -t; s = -s; }
    for (let i = 0; i < n; i++) {
      const b = 12 * i;
      for (let c = 0; c < 3; c++) {
        const pa = b + 2 * c, pb = b + 6 + 2 * ((c + cross) % 3);
        for (let l = 0; l < 2; l++) {
          let a = f[pa + l], bb = f[pb + l];
          a = a - t * bb; bb = bb + s * a; a = a - t * bb;
          f[pa + l] = a * sg; f[pb + l] = bb * sg;
        }
      }
    }
  };
  if (inv) { layer(1); layer(0); } else { layer(0); layer(1); }
}
```

---

# Appendix P. The prototype's outputs, as printed

The prototype is this author's (B.6). These two files are what the "Prototype:" sentences of part A quote. `u = 2^-53`.

## P.1 The gates (`node W/t_reader.mjs W/kernel_reader_simd.wasm`, 7.0 s; `W/build/gates_v6.txt`)

```
G-RD1 the family is unchanged with reader calls in between: differing bytes on pages 0 to 47, differing returns: GREEN 0 0
G-RD2 fifteen rd_hop equal fd_beat(1), 36 cases: differing bytes forward, backward, against the hop reference, family globals moved: GREEN 0 0 0 0
G-RD3 a twin written in the contract's order, trig included, nothing taken from kernel memory: 4 stacks (18x3 twisted with origins, 18x3 every tier pulsed, 12x2 schedule 2, 54x4): differing bytes view 0, sync 0, hop 0, hopInv 0, clock 0, defect 0, mode 0, kick 0, read 0, tables 0: GREEN 0
G-RD10 the clocks over 225 hops out and back: wrong clock words; the return error of tier 0 in 2-norm and the largest component over the three tiers (bar 2040 u = 2.265e-13); the step before zero: GREEN 0 1.437e-15 2.342e-17 ok
G-RD4 the driven frame closes, 18 cases: largest |view - coarse frame| per unit kept norm, and the largest value over its bar (95 kappa + 41) u, kappa the fine norm over the kept norm (largest kappa 5.695, bar there 6.462e-14): GREEN 4.417e-16 0.0073
G-RD5 the third-order law, 15 twisted plane waves on 18 -> 6: largest |lattice - algebra|, and the largest value over its bar (560 + 1306 d) u (6.217e-14 at d = 0, 2.219e-13 at the largest d 1.1019); d/r^3 at r 0.0125 100:0.0000 110:27.1913 111:31.2935 21-1:23.7702 .36.48.8:30.9561: GREEN 7.216e-15 0.0348
G-RD5 note three beats in turn d/r^3 at r 0.0125 110:33.55(6.691e-17) 111:32.94(1.040e-16); two tiers 18 -> 6 -> 2 on (0.36,0.48,0.8) d/r^3 0.02:844.24(6.852e-17) 0.01:853.20(4.868e-17) 0.005:855.44(2.767e-17)
G-RD5 note the reader's phase, d/r^2 at r 0.0125 on (0.36,0.48,0.8), sync at fine hop 0..14: 0.387 3.768 5.867 5.671 4.305 0.387 5.362 4.356 3.711 4.747 0.386 5.682 4.781 5.322 5.846
G-RD5 note the order of the defect in r (log2 of the ratio at r 0.025/0.0125, 0.0125/0.00625) by sync hop: 0:2.998,3.000 1:1.903,1.951 2:2.030,2.014 5:3.000,3.000 7:2.105,2.055
G-RD6 the view: differing bytes against reduce27 at tier 1; the whole-field ledger (bar (13 V + 124) u = 8.431e-12); one site keeps 1/27 then 1/729 (bar 2 u = 2.220e-16); an origin as a translation: differing amplitude bytes, and the largest W difference in units of u W (bar 108): GREEN 0 1.565e-14 6.939e-18 0 3.54
G-RD7 the kick and the mode read: the weight of a site and copy kept by a kick, in units of u times the weight (bar 26); a kick undone, in units of u times the site's amplitude (bar 20); mode zero against the family's totals (bar 2 (V + 6) u = 3.850e-13); density waves, the Bessel identity about z, about x and y (bar (V + 45) u = 1.968e-13 each): GREEN 5.28 2.90 9.992e-16 4.552e-15 4.330e-15 2.609e-15
G-RD8 the marks against the rule (written/lit: tier0:64/5832 tier0-cap:2048/5832 edge512:512/5832 edge513:513/5832 view1:216/216 price1:100/216 view2:8/8 price2:3/8 own1:216/216 own2:8/8 cap0:0/5832): wrong marks, wrong counts of lit sites, marks from a tier or a kind that does not exist, marks from an empty field, host appends through rs_put52 not as stated (written+appended 216+12 216+0 216+4 5+12 5+9 8+12); first tags 3001,3002,18,6,701,702,4001: GREEN 0 0 0 0 0
G-RD9 a read moves no field, no clock and no family byte: reads that moved something, walk with reads against walk without: GREEN 0 equal
G-RD11 the refusals and the header of the largest stack (54 -> 18 -> 6 -> 2): wrong codes, header: GREEN 0 ok [1,1,1,2,2,2,3,4,5,5,0] [1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,2,0,0,0,1,2,2,2,2,0,-1,-1]
G-RD13 the read: differing bytes of the field and of the table against the contract's order with the contract's cis; closed-form error, undo and four quarter turns in units of u times the largest amplitude (bars 23, 44, 72); the record 0.885684 + 0.045337 i and spreads 1.280761 2.088295 1.253129 against the explorer's six printed decimals (bar 5e-7); the table against the host's cosine and sine, in units of u, no bar: 1.00: GREEN 0 0 0.96 0.96 4.82 4.42e-7
G-RD12 cost, best of 5: 20 fd_beat at side 24 169.32 ms, 300 rd_hop 165.61 ms; at side 54 with four tiers: 15 hops 113.7 ms, the views 5.1 ms, 2,048 marks 7.1 ms; the hop reference in Node, tier 0 alone, 15 hops once: 308.0 ms; ratio rd_hop over fd_beat (bar 1.24), reference over kernel (bar: above 1): GREEN 0.978 2.71
ALL GREEN
```

The three lines marked "note" are reads printed beside G-RD5 and carry no bar. G-RD0 is the build script's own census (B.2).

## P.2 The plants (`node W/plants_reader_proto.mjs`, 18.3 s; `W/build/plants_v6.txt`)

```
control (unplanted): every check GREEN
P-RD0 (a bulk-memory instruction in rd_init) -> G-RD0: CAUGHT build exit 1:     0: bulk memory support is not enabled (at offset 0x2241)
P-RD1 (the family's field pointer given back wrong) -> G-RD1: CAUGHT 181883 5
P-RD2 (the schedule read one hop late (1-based)) -> G-RD2: CAUGHT 10755248 10719429 23665660 0
P-RD2b (the forward pulse in the backward hop) -> G-RD2: CAUGHT 0 16392581 0 0
P-RD3 (the view divided by root 27 in place of multiplied by its reciprocal (a last-bit change)) -> G-RD3: CAUGHT differs
P-RD4 (a bare hop always of weight 1) -> G-RD4: CAUGHT 1.501e+0 24743093577327.0508
P-RD5 (the coarse reader begins at its second frame) -> G-RD5: CAUGHT 1.784e-1 861513522145.2699
P-RD6 (a higher tier's fine norm taken from what the tier below kept) -> G-RD6: CAUGHT 0 9.641e-1 9.630e-1 0 3.54
P-RD6b (the twist turned the wrong way on a child past the x edge) -> G-RD6: CAUGHT 0 1.565e-14 6.939e-18 3044 3.54
P-RD7 (the kick about z turns up and down the same way) -> G-RD7: CAUGHT 5.28 2.88 9.992e-16 4.552e-15 3.688e-1 2.609e-15
P-RD7b (the mode read with the phase unconjugated in the density) -> G-RD7: CAUGHT 5.28 2.90 9.992e-16 1.000e+0 4.330e-15 2.609e-15
P-RD8 (the lightest ranked first) -> G-RD8: CAUGHT 3688 0 0 0 0
P-RD8b (the kind left to the family's style table) -> G-RD8: CAUGHT 3688 0 0 0 0
P-RD9 (the defect written over the beat count) -> G-RD9: CAUGHT 3 differ
P-RD10 (the backward clock wraps to hop 13) -> G-RD10: CAUGHT 691 1.416e+0 2.057e-2 wrong
P-RD11 (a side of 56 accepted) -> G-RD11: CAUGHT memory access out of bounds
P-RD12 (a wasted pulse out and back in every step) -> G-RD12: CAUGHT 1.795 1.07
P-RD8c (the count of lit sites stops at the cap) -> G-RD8: CAUGHT 0 11 0 0 0
P-RD11b (the hop table answers for a sixteenth hop) -> G-RD11: CAUGHT 1 ok [1,1,1,2,2,2,3,4,5,5,0] [1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,2,0,0,0,1,2,2,2,2,0,9,-1]
P-RD13 (the read's axis with y unconjugated on the upper row (not Hermitian)) -> G-RD13: CAUGHT 73792 0 1993030870634852.00 752821983313681.38 5463416804855242.00 1.42e-1
P-RD8d (the marks call closes the buffer at the count of lit sites) -> G-RD8: CAUGHT 0 0 0 0 5
P-RD8e (the lighter sphere taken one mark early) -> G-RD8: CAUGHT 512 0 0 0 0
every plant caught
```

The numbers after CAUGHT are the planted copy's gate line. P-RD4 and P-RD5 print the value and then the value over its bar. P-RD3 is convicted by the twin inside G-RD3; run alone on the planted build (`node W/t_twin.mjs W/build/plants_reader/P-RD3.wasm`) the twin prints differing bytes: view 108,698, sync 34,794, hop 50,307, hopInv 55,916, clock 0, defect 18, mode 110, kick 54,029, read 54,251, tables 0. P-RD8d's last number is the count of append cases off (5 of 6), with the four numbers before it at 0.
