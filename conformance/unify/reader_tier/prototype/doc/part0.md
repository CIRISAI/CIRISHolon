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
9. TAGGED-RETURN-1's RATE line is read at L = 14, between the explorers' L = 12 and L = 16 on the same read: a point no one ran, lying between points that were run. The first even side beyond every box the explorers ran on this read (L = 4 to 20) is L = 22; by the draft's own scaling of its one timing (the ninth power of the side) that run is 58.4 times the L = 14 run, 30,522 s on one thread. It is not in the draft. The lead rules whether RATE stays at L = 14.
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

