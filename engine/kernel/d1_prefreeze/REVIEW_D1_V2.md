# REVIEW of SPEC_D1_V2 (one round, blockers only)

Checked clean (no finding): Walk3 layout, f64 types, every sub-step expression and order against walk3.rs:44-113 (no f32, no
fold/iterator sums, no fusing); scene1_marks emission order, counts (1632 max, 0x14B80), fields of cloud, shell box, line, corner 0 and 7,
rod, bead and holon recomputed against grid.rs:270-358; all decimal constants' bit patterns (python); sy = 0x3FE519ADE2333CBE,
cy = ...E5 (python port of loop1::sincos reproduces both; libm cos is ...E6); cell literal 1.616255 = 0x3FF9DC2E33EFF195 and equals
1.616255e-35/10^-35 in f64; 15 of 53 smoothstep values differ (PD12); memory map (603 + 1 + 128 + 128 + 2 = 862 pages, 8 MiB = 4*N*8,
nothing above 0x25B0000 exists; draw_test_two_tiles/acu_srcbad only refuse D1's region, harmless); 1632 records and 4 rows are far
under the 65536 / 64 caps; R4 kind order 2,5,7,8 right. Unary minus in `-sy * lat` binds first: spec right.

1. BLOCKER, section 10 PD18 (and PD1's "DD3" column, section 5 closing claim). The shared sincos route is not observable in the marks.
   Python: every one of the 1431 f32 coordinates of the 216 rods and 5 beads is identical whether sy/cy/sin come from libm or from the
   l1 routine (0 differ). So "certain: cy differs by one unit" is false: with grid.rs:164/177/178 reverted to libm, DD3 and DB1 stay
   green. PD1 is caught by DD2 only (kernel constant against the Rust twin), nothing gates that grid.rs actually calls the shared routine.
   Fix: add a gate on f64 values before p32: make `braid_pt` pub (or a pub `braid_pt_bits(dir,q,u)`), export `d1_braid_pt(dir,q,u,out)`
   from the kernel, and compare the three f64 bits at all 53 u values x 9 (dir,q) cells (Rust shipped path via an hl_ export, kernel,
   referee); PD18 then goes red there. Also reword section 5's last sentence ("the displayed picture moves by one ulp") to say marks do not move.

2. BLOCKER, section 10 PD14. As a one-edit plant it is a no-op: every caller passes q already reduced (rods q in 0..2, beads `cur`
   = last_frame % 3, grid.rs:316,334), so `q % 3` changes no bit and no gate can turn red. Fix: state the plant as two edits (the bead
   call passes `last_frame` unreduced AND z uses `q as f64`), or drop it and replace by "z uses `q + 1`".

3. BLOCKER, section 8 and last paragraph; item 6. The shipped page does not draw `scene1_marks`. `Grid::read` (grid.rs:699-711) calls
   `sections()` with a data-dependent display cull (`max(0.02, 1400th density / peak)` by select_nth), and `tiles_in` (784-813)
   then eases prev/cur, adds push_edges, push_vacuum and the clock ring, rewrites bead alpha (235/255/120) and scales the active
   bead by 1.3 even at glide 0, applies tile alpha and centre_shift. So "scene1_marks is what the page's picture is drawn from when the
   glide is zero" is false: extra marks and altered bead marks are always present. DB1 proves only that a NEW export agrees with the
   referee; KG1's "referee's marks equal the Rust scene's marks for the same clock" is met for the export, not the page, and KG2
   (<= 0.1 % pixels differ) cannot pass against the displayed page. Fix: say so, and give the harness one of two defined Rust
   sides: (a) a `?certified=1` mode of the shipped page whose tiles_in draws exactly `scene1_marks(walk, Scene1Params{cell, 1800,
   cull_of_read})` with no display layer (then KG2 is meaningful and the kernel's d1 cull is the page's `read()` cull, passed in);
   or (b) put the display layer in D1/D2 scope. Without this the pictures differ by construction.

4. BLOCKER, section 8 / KBENCH M3 fairness (item 8). (i) `hl_s1_marks(frames,cull)` rebuilds `Walk3::new()` (two 8 MB Vecs) and re-steps
   `frames` frames on every call; used for timing it charges Rust up to 15 frames per call against the kernel's one. It is a gate
   export only; the spec must say the timing export is incremental (a persistent walk: `hl_s1_step()` + `hl_s1_marks_now(cull)`), same
   frame count and same restart at RUN_FRAMES = 15 on both sides (the kernel's d1_frame does not wrap; at t > 15 the lattice wraps, nc
   stays above 1400, reach grows, so unrestarted timing is not the page's workload). (ii) The page steps the walk at 2 to 12 engine
   frames/s (`rate`, RATE_HI), i.e. under one step per 60 Hz rendered frame; "M3 reads d1_frame(1)" does a full 5 x 262144-site step
   every measured frame: define M3 for D1 as per engine frame (step + marks + build) for both engines, not per rendered frame.
   (iii) Rust's per-step work includes `Densities::of` (Vec alloc) and the select_nth cull; the kernel gets the cull as a parameter, so
   the cull computation must be inside the timed region for the kernel too (a kernel-side or harness-side selection) or excluded from
   both.

5. NOTE, section 9 DD3. "nc = min(1400, sites with v >= cull)" must be computed by the gate from the cells bytes (JS), not from
   `d1_nsites` (that counts r > 0, not v >= cull) or `d1_ncloud` (circular); DD8's `nsites_ge_cull` is not a header field. Say so.

6. NOTE, section 4 / DRAW_ABI amendment. R7 says "SPEC_D1 uses these ids" (0x4B07 and 0x4B08) and the section 3 D1 row names `state3`
   coarse for 0x4B07; the amendment changes both (one tile, constant 0). Nothing frozen is reinterpreted for an existing tier (D1 is
   unwritten, F-N4 marks it "not yet frozen"), so acceptable, but the amendment must also edit DRAW_ABI line 334-335 table row and the
   F-N4 line, and AG8-style "603" sites (A1's AG8, line 459) become 862 in A1's own gate: list that script in the 603 grep result.

4 blockers
