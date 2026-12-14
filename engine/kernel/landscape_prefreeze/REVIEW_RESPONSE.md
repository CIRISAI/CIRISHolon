# SPEC_LANDSCAPE: the response to its one adversarial review

The review is `REVIEW.md` (fix-then-freeze: B 6, M 9, S 12, N 4). The lead accepted every finding and ruled on B6,
M5, M7 and B5. Every finding is answered in the one revision of `SPEC_LANDSCAPE.md`, committed with this file and the
review. No code was written, built or run.

## B: blocking

- **B1, MARKS inside the table.** Accepted. Section 4 is a new map on the tier's own 86 pages: the three arrays `S`,
  `VV`, `G` (stated as three arrays of 216,000 f64 each, in `t` order) at `0x10000`, `0x1C0000`, `0x370000`, and MARKS
  at `0x520000` to `0x554000`, below the memory's end `0x560000`. Nothing overlaps.
- **B2, the origin's cell.** Accepted. The origin's cell `(30, 30)` takes its minimum over `l != 30` (`0.314`, its
  line's points next to the origin); `hmin` runs over the face with that rule; `nclose` and the flashes count orbits 1
  to 9 only; the origin is row 0 of NODES, read as `h0`, and drawn as light's cone. G-LS3's ladder is `n = 1 .. 1000`.
- **B3, node gates on a line's minimum.** Accepted. NODES holds each row's own `k` (sections 6, 3), `ls_frame` writes
  each row's own `g` into NODEG, and G-LS2 and G-LS3 read NODEG. `nclose` counts rows. At `lambda = 0` the bar is the
  row's `B_node`, not "exactly zero". The 28 node points of orbits 0 to 7 fall in 16 face cells, stated.
- **B4, four floor basins.** Accepted. G-LS5 descends from the eight starts `0.52 pi (+-1, +-1, +-1)`, reads `0.11104`
  (product negative) and `0.11178` (positive) within `1e-4`, and each at `0.107 +- 0.01` Euclidean from its corner. The
  face's four basins are named by cell.
- **B5, G-LS6's numbers.** Accepted, and of the lead's two options this revision takes the second, with the first's
  qualitative bars: the floor's rule is stated in full (the eleven points `P_n` on the segment from `(pi/3, 0, 0)` to
  `(theta, -theta, theta)`, the least beat gap over a disc of radius `0.15` on a stated grid of step `0.005`), the
  referee records the eleven `F_n` on this tier's first run and pins them, and the gate is the kernel's bits at the
  pins plus the derived bounds: every `g(F_n)` below `0.1` at `lambda = 0` and above `1.0` at `lambda = 1`. HAND-6's
  survey numbers stand beside them at their own figures and decide nothing.
- **B6, slot 5 and the referee's reach.** Accepted, as the lead ruled. The tier is self-contained on COPIES' model:
  `kernel_landscape.wasm` from `src_landscape/`, its own 86 pages, carrying `ls_sincos`, `ls_atan2` and `ls_walk`
  token for token after `$l1_sincos`, `$h1_atan2` (`$b2_atan2`) and HAND-1's walk; the referee
  `holon-kernel-ref/src/landscape.rs` uses `std` and `holon_draw` only, so the page compiles it by `#[path]` (G-LS-P);
  G-LS7 checks the three carried routines bit for bit against `loop1::sincos`, `bk_trig::atan2_k` and
  `walk_matrix`/`vs_of` on the 216,000 table points. Slot 6, `SLOTS = 7`.

## M: major

- **M1, `B_node`.** Accepted. G-LS2's bound is the sum of its derived terms per row: `1.33e-14` (the fifteen hops),
  `(lam / 3) 1.07e-14` (`G` into `m`), `4.5e-16` (one sincos and one atan2), plus `3 ||k_row - k_n||_1`
  (`NodeGap.beat_lipschitz`); at most `1.9e-14` at `lambda = 1`. The grid offsets are stated in section 3.
- **M2, G-LS0.** Accepted. The minimal polynomial entry by entry (`1e-14` against the review's `2.2e-15`) and the trace.
  G-LS0 builds on `holon_unify::lorentz3::walk_matrix` and `vs_of`, which are on main, with the test's own 4 by 4
  products, so it needs no HAND-5 branch; `fd375d0c` is cited as the convergent factored form in section 1.
- **M3, plants the gates do not read.** Accepted. G-LS3 reads `nclose` and the flash marks at `lam_c +- 1e-3` and on the
  ladder, where P-LS3 is nonzero (`5.3e-3` to `8.0e-3`; `2.6e-4` at `n = 589`). The mirror-as-`U` plant is P-LS0,
  G-LS0's. G-LS6 takes P-LS6, `VV` without `v2 v2`, nonzero at `lambda = 0`. P-LS4 is now the origin's rule dropped
  (`l = 30` read in `(30, 30)`): `H(30, 30) = 0` in place of `0.314`, so G-LS4 is red. That is the review's fix, turned
  round to fit B2's rule.
- **M4, orbit 9's flashes and the node table's home.** Accepted. A flash is drawn for each NODES row of orbits 1 to 9
  whose own NODEG, read at its exact `k`, is under `CLOSE_EPS`, at the row's nearest cell, so all six closings flash.
  NODES is in the map at `0x0200`, 36 rows, a data segment the referee writes and the pin holds.
- **M5, the unit.** Accepted, as the lead ruled: unit `-19`, `12.3` px a cell, `738` px across the face at the home
  `-21.07`. Scene 14 starts at the new scene's top, `-20.9`, written as `-20.9`.
- **M6, the card.** Accepted. The review's three sentences replace sentences 1, 4 and 5. Sentences 2, 3 and 6 stay.
  Fifty-seven words, a `17.25` s hold, the shortest sentence's beat `2.56` s. Beat 1 names the 24 shadows (23 slow pits).
  The live line reads the closing orbit's own NODEG, never the origin.
- **M7, three kinds of statement.** Accepted, in the lead's words. *Forced by the geometry:* the landscape, its
  closings, and light alone massless at full strength, for HAND-5's carrier with `m = lambda G / 3`. *Named as owed:*
  R-ONE. *The needles:* none at `lambda = 1` until a value there is read. Beat 6 is two empty dials captioned "the run
  that tells whether they meet here". The fine print says that the electron's `0.0205` is its price with no mass, and
  it is not drawn as the full read's.
- **M8, pages and routines.** Cleared by B6: the tier has its own memory and carries its own routines, so neither
  HAND-5's page 500 nor `d0_hand1.wat` is touched.
- **M9, what the gates compare.** Accepted. G-LS-B is the build gate (parse, validate with the features off, 0 imports,
  86 pages, the 17 exports and no other). G-LS1 states its script draw call by call, and `ls_marks` is one of its calls.
  `ls_style` and `ls_paint` have signatures and index maps. Two guards: `ls_set_lambda` clamps to `[0, 1]`, so
  `m <= 8`, and `ls_gap_at` returns `-1.0` for `|k_a| > 4`, so every sincos argument stays below `16`.

## S: small

- **S1.** `L h_g = 0.746` at `lambda = 1`, with `L` derived.
- **S2.** `m <= 8 lambda`, stated in section 3.
- **S3.** "The value, not the bits", with both forms written out.
- **S4.** The referee's atan2 is `bk_trig::atan2_k`; the fragment's is `$h1_atan2`, which is `$b2_atan2` token for token.
- **S5.** Positivity off the nodes comes from the closed form with `massless_at_one`; the `0.1` is under HAND-6's
  survey figure; the grid's `0.14917` is stated.
- **S6.** "Euclidean" in G-LS5.
- **S7.** The ramp is `t = sqrt(clamp01(H / (pi/2)))`.
- **S8.** The record's unnamed fields are `0`. The header's `+44` is a reserved `0`, and `ls_digest` covers `[0, 48)`.
- **S9.** `theta = ls_atan2(gs, gc)`, with `gs` and `gc` from `sqrt`.
- **S10.** Scene 14 is COPIES in slot 5; the base kernels are slots 1 to 3. This tier is `5.6` MB, in slot 6.
- **S11.** The Lean identity is owed to `MirrorCarrier`, in the style of `WilsonRead.dirac_sq`. G-LS0 does its
  arithmetic until then.
- **S12.** HAND-6 is cited as a stake draft at `3661f1a1`. Sentence 6's timing is the research lead's. The scene's
  name is the lead's, and section 12 cites `GappedNoLog` with `NoLogAtOne`.

## N: notes

- **N1.** Noted. The revised card is counted in section 11. Scene 17 joins the reading gate's FRAME.md list.
- **N2.** The numbers are used in G-LS3's bars and its plant.
- **N3.** The placement after scene 4 is stated as the research lead's to confirm.
- **N4.** The 2026-12-07 ruling that lifted the speed gates is cited in "What it rests on".
