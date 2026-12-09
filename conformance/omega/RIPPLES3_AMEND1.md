# RIPPLES-3 amendment 1: the host's gates as their bars are derived, the kernel and device protocol, bound before any gate or read

Committed alone, 2026-12-09, on branch `omega/ripples-reads`, after RIPPLES-3's freeze, `SPEC_S1X_AMEND9.md` (lane D-W, frozen
`71f3c7ad`) and D-W's steps 1 and 2 (`16edcdfc`, `abca08f7`: the referee, the joined kernel `4134a5bc...`, XW0, XW1, XW2 green).
Before any gate of RIPPLES-3 is taken as read and before any read. Draft for its one blind review.

RIPPLES-3 prints its gates' figures from the drafter's scratch arithmetic and binds the instrument to "recompute each one before
any read". Recomputing them on the host shows four places where the frozen text either prints a figure its own arithmetic does
not give, or sets a bar the printed figure cannot meet, or leaves the procedure unwritten. This amendment fixes each as its bar is
derived, binds the host's procedures, and binds the run's protocol on lanes D-W, D and C. **No branch, edge, bar of a line, carrier,
read set or prediction moves.**

## What was already seen

- Lane D-W's certification so far (`SPEC_S1X_AMEND9.md`; `conformance/omega/ripples3_runs/step2/`): XW2, XW0, XW1 green; XW-P1,
  XW-P2, XW-P3a, XW-P3b caught; the device text built, its PTX gate green and XW-P4's PTX gate red. No moment `E_k` of the doubling
  history, no `p_j`, no `P_f(s)` has been formed by any host: the pins of `pinsdw.json` carry the doubling history by digests only,
  and the moments they carry are the tripling, unit, mover and off-point lists', which are no read of this stake.
- The host's arithmetic on the stake's own printed figures, taken by a fresh agent writing `ripples3_host.rs` (no run of the walk):
  - G-H's table: `W_89 = 2^88 = 3.0949e26`, printed `3.10e26`; every other printed figure of the table reproduces.
  - G-H's wall clause: under the saturated front `m_n = 2^(n-1) sqrt(n)`, the sufficient wall distance `m_n + 2` exceeds the
    physical half-width `W_n sqrt(n) = m_n` by `2` cells at every turned frame.
  - G-TIERS's and G-A's printed figures reproduce.
  - G-FIG's raster: the digest `e718b8f7...` is the sha256 of the drafter's PNG file of the crop (two IDAT chunks, 65,536 and 16,835
    bytes), whose decoded pixels equal the page render's crop byte for byte (raw RGB sha256 `ff3df415...`); no other byte form of
    the crop carries that digest (raw rows, a P6 of the crop `83a0f652...`, `pdftoppm -png` of the crop `155953d8...`).
  - G-SLOPE's bar, `1e-6` absolute, against cells printed to two to four significant figures (`-0.0062`).
  - G-TONE's printed W-SHARP figure (`0.0350`) and G-SLOPE's W-SHARP column come from the drafter's `32 x 32` octant rule with a
    linear profile and an exponential tail past `u = 9`; the stake binds W-SHARP to C-7 on amendment 2's range, where RIPPLES-1's
    C-7 gives `0.2859` at factor 3 against RIPPLES-1's printed `0.281`.
  - G-TONE's projection, unwritten: a plain trapezoid over 200 e-folds lets the tier sum's mean and the factor-3 ring leak into the
    tone; the leakage is of the order `1 / (Delta Omega L)` of each neighbour, which against the `1e-2` relative bar is not small
    for W-SHARP's ring at `5.7192` (its `A_W` is 8 times the tone's).
- No gate of RIPPLES-3 has been read as green or red; the host was written and not run.

## 1. G-H, the history

1. **The printed figure.** `W_89 = 2^88 = 3.09e26` at three figures; the table's `3.10e26` is the drafter's double rounding of
   `3.095e26`. G-H holds the table to `3.09e26`. Every other figure of the table is as printed.
2. **The wall clause.** RIPPLES-2 item 4 (P-SPREAD) states that `m_tick_slab_bulk` gives a *sufficient* wall distance and that the
   front no larger than the half-width is the premise's, not a theorem's. Under the saturated front the sufficient distance is
   exceeded by `2` cells at every turned frame, so the clause cannot be a pass condition on the stake's own carrier. G-H **prints**
   at every frame `n = 1 .. 91` the front `m_n`, the half-width, the wall distance `m_n + 2` and the excess, and beside it
   RIPPLES-2's wall-held history (the front `floor(W_n sqrt(n) - 2)`, which covers the pivot at frames `92` at `a = 1` and `91` at
   `a = 3.53`, as RIPPLES-2's G-H1 records). G-H's bar is the frame counts (`2^90 - 1 < K1 <= 2^91 - 1` at `a = 1`, `90` frames
   at `a = 3.53`) and the table's printed figures; the plant keeps its sector (the `a = 3.53` frame count).

## 2. G-SLOPE, the bar at the printed figures

Each cell of G-SLOPE's table is held to its printed significant figures: the host's slope, rounded through the decimal formatter
to the cell's printed figures, equals the cell. A cell printed to `1e-6` absolute or finer is held to `1e-6` absolute. The fit is
the stake's: least squares of `ln Delta^2` against `ln(k/k*)` on 400 equally spaced points from `-5.849` to `+1.282`, ends
included, every tier `j >= 1`, `k* = 1/K1` with `K1` RIPPLES-2 line H's (`1.3407e27` at `a = 1`, `7.136e26` at `a = 3.53`).

## 3. W-SHARP in G-TONE and G-SLOPE

The stake binds W-SHARP's `A_W` to C-7 on amendment 2's range (W-3), and its printed W-SHARP figures in G-TONE (`0.0350`) and
G-SLOPE (the W-SHARP column) are the drafter's scratch rule, not C-7. G-TONE and G-SLOPE test the host's projection and fit: they
are held to the printed figures on the three Gamma windows (W-GAUSS, W-POISSON, W-ROOT), whose `A_W` are closed forms. For W-SHARP
the host computes the same quantities through C-7 (the profile `prof` on the `100 x 200` rule, which decides, and the `200 x 400`
rule printed beside; amendment 2's range `t` in `[-10, 10]`, no tier outside it) and prints them beside the scratch figure; they
are not gated against it. Line S2's and R2/R3's W-SHARP values are C-7's, as the stake binds.

## 4. G-TONE's projection

The direct projection of the planted tier sum onto `Omega = Omega_(2,1) = 2.37392...` is taken over `u = ln k` on the grid of
spacing `ln 3 / 64`, over the span nearest `200` e-folds that holds a whole number of the tone's periods, with a Hann taper
`w_i = (1 - cos(2 pi i / N)) / 2` on the `N + 1` grid points: `A = 2 |sum_i w_i D_i e^(-i Omega u_i)| / sum_i w_i D_i`, each sum
the bound tree. The taper bounds every neighbour's leakage (the mean, the ring `5.7192 n`, the other tones) to the third power of
`1 / (Delta Omega L)`; the plain trapezoid is printed beside. G-TONE's bar stays `1e-2` relative, on the Gamma windows (item 3).

## 5. G-FIG's raster

The raster G-FIG regenerates from is the PNG file whose sha256 is the stake's `e718b8f7...`, committed with this amendment as
`conformance/omega/RIPPLES3_FIG28_CROP.png`. G-FIG checks, before the rule: the PDF's sha256 (`fa728dc0...`); the PNG's sha256;
the PNG decoded (std-only inflate) equals the crop `x = 336 .. 1404`, `y = 4887 .. 5711` of `pdftoppm` 24.02.0's `-r 600` P6
render of page 37 byte for byte. Then the staked rule, nesting, spikes, frozen bars and the three plants, as staked.

## 6. The kernel and device protocol

- **Lane D-W on the kernel.** A Node runner drives the joined kernel (`4134a5bc...`): per run the table, `r_0`, pad, multipliers,
  `sxdw_build(F)`, every `sxdw_mom` and `sxdw_mom_next` call and `sxdw_digest`, each logged with its inputs and outputs as bits.
  The Rust referee (`holon_unify::ripples_dw`) replays every call in kernel mode; one difference voids the run; the host reads the
  outputs only after the replay prints EQUAL.
- **Lane D, G-TRIPLE.** `p_j` for `j = 1 .. 4` re-taken on the joined kernel through `sxd_batch` fn 2, first checked equal in bits
  to `raw_p.tsv` (`5768bf2f`); then compared with `1 - sum TL` from D-W at `l = 3^j`.
- **Lane C, W-SHARP.** C-7's `prof` and `mel` jobs on the joined kernel through `ripples_run.mjs`, replayed by `ripples_ref`.
- **G-KERNEL.** RIPPLES-2's G-KERNEL and its plant, its jobs alone, on the joined kernel.
- **The device, `f = 7`.** The moments at `f = 7` are taken on the device (`sxdw`, mode `mom` over `A_7`, `b = 10`) after XW6 and
  G-BIT are green and XW-P4, XW-P5 and G-BIT-P caught. The production run is audited as `SPEC_S1X` section 9: every block
  `s0 + 1009 i`, `s0` the FNV-1a of the run's spec text mod `1009`, recomputed on the kernel by `sxdw_mom_next` on the built `A_6`
  and compared in bits; one difference voids the run. `E_k(7)` and `sum U` at `f = 7` are the block trees combined by `sxc_pairsum`.
- **G-CONV** reads `dE_k(6) = E_k(7) - E_k(6)` and waits on the device's `f = 7`.
- **Step 5's order.** The gates (all of section "Gates", G-CONV and G-BIT included) with their plants; the moments `E_1, E_2, E_3`
  and `sum U` at `f = 1 .. 7` as raw bits, committed alone before any host reads them; then the host once, every branch in
  `RIPPLES3_RESULTS.md`.
- **Threads and the card.** Every run through the scheduler at low priority, `nice -n 19`, at most 4 threads and at most 2 while a
  device run holds or waits on the lock; device runs through `gpu_run.sh` only.

## The record after this amendment

| item | frozen | after amendment 1 |
|---|---|---|
| G-H | the table and the wall clause, to the printed figures | `W_89 = 3.09e26`; the wall clause printed beside RIPPLES-2's wall-held history; the bar on the frame counts and the table |
| G-SLOPE | `1e-6` absolute | each cell at its printed figures; `1e-6` where printed that fine |
| G-TONE, G-SLOPE on W-SHARP | the scratch figures | gated on the Gamma windows; W-SHARP through C-7, printed |
| G-TONE's projection | unwritten | a whole number of periods nearest 200 e-folds, Hann taper |
| G-FIG's raster | the digest | the committed PNG, decoded and equal to the render's crop |
| protocol | W-4 | the runner, every call replayed; `f = 7` on the device, audited; raw moments committed alone; then the host once |
| branches, edges, bars of the lines, read set, predictions | as frozen | as frozen |

witness: span_frame (the moments are the walk's law over the frame's move set, read per frame)
witness: none (items 1 to 6 are host arithmetic and the run's protocol; no Lean statement names a projection, a fit or a replay)

misfits: M-REFEREE-FIT-FORM (the fit, the projection and the taper are fixed here before any read), M-BAR-FROM-THE-READ (the lines'
bars are the stake's; the gate readings follow from the stake's own printed figures and its own premise text, never from a read),
M-PLANT-OBS (every plant fires on lane D-W, the carrier of record), M-PLANT-SECTOR (each plant keeps its stake's sector, nonzero in
it), M-CONTROL-CANNOT-FAIL (each plant's failing outcome is the stake's), M-DEVICE-CLASS (the device is held to the kernel's bits by
XW6 and G-BIT), M-PROVENANCE-OVERREACH (the figures above are host arithmetic on the stake's printed values and the raster; no run
of the walk is cited), M-FIRST-VIOLATION-ONLY (every red row is printed), M-OPTIMUM-AS-VALUE (four windows, two ladders, two
widths, each line reported with its count), M-VOLUME-SCALE (the support is the reach; no box is added), M-HOMOG (the tier grids'
homogeneity is the stake's own line, unchanged).
