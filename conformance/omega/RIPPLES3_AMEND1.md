# RIPPLES-3 amendment 1: the host's gates as their bars are derived, the kernel and device protocol, bound before any gate or read

Committed alone, 2026-12-09, on branch `omega/ripples-reads`, after RIPPLES-3's freeze (`3b60525e`), `SPEC_S1X_AMEND9.md` (lane
D-W, frozen `71f3c7ad`) and D-W's steps 1 and 2 (`16edcdfc`, `abca08f7`: the referee, the joined kernel `4134a5bc...`, XW0, XW1,
XW2 green). Before any gate of RIPPLES-3 is run with its plant and before any read. Its draft (`7115552d`) had one blind review
(`RIPPLES3_AMEND1_REVIEW.md`, `1fca5de4`, FREEZE AFTER FIXES: 4 must-fix, 8 should-fix, 7 notes); every must-fix and should-fix is
applied here in one pass. FROZEN 2026-12-09. Two readings here are the lead session's and are reported to the research lead, who
may rule otherwise: item 1.2 (the wall clause printed, not a pass condition) and item 3 (W-SHARP gated against C-7's own `A_W`).

RIPPLES-3 prints its gates' figures from the drafter's scratch arithmetic and binds the instrument to "recompute each one before
any read". Recomputing them on the host shows six places where the frozen text prints a figure its own arithmetic does not give,
sets a bar the printed figure cannot meet, or leaves the procedure unwritten: G-H's `W_89` (item 1.1), G-H's wall clause (item
1.2), G-SLOPE's bar (item 2), W-SHARP's expected values in G-TONE and G-SLOPE (item 3), G-TONE's projection (item 4) and G-FIG's
raster file (item 5). This amendment fixes each as its bar is derived, binds the host's procedures, and binds the run's protocol on
lanes D-W, D and C (item 6). **No branch, edge, bar of a line, carrier, read set or prediction moves.** Three gate texts are read
here as their bars are derived. Each, read literally, is red whatever the lane does and would fire S2-RED and R2-RED: G-H's
printed `3.10e26` and its wall clause (item 1), G-SLOPE's `1e-6` on the cells printed to two or three figures (item 2), and
G-TONE's unwritten projection taken as a plain sum (item 4). One gate's expected value moves to the route the stake binds:
W-SHARP in G-TONE (item 3).

## What was already seen

- Lane D-W's certification so far (`SPEC_S1X_AMEND9.md`; `conformance/omega/ripples3_runs/step2/`): XW2, XW0, XW1 green; XW-P1,
  XW-P2, XW-P3a, XW-P3b caught; the device text built, its PTX gate green and XW-P4's PTX gate red. The pins of `pinsdw.json`
  carry the doubling history by the digests of `A_f` (`f <= 6`) and by the amplitudes, as hexadecimal bits, at 4,096 drawn sites
  per pinned `f` (`f = 6` and `7` at `r_0 = 0, 1, 2`; `f = 5` and `6` padded), as XW1 binds (`16edcdfc`). No host or agent decoded
  them, and no sum over sites was formed. No moment `E_k` of the doubling history, no `p_j` and no `P_f(s)` has been formed; the
  moments the pins carry are the tripling, unit, mover and off-point lists', which are no read of this stake.
- The host's arithmetic on the stake's own printed figures, taken by a fresh agent writing `ripples3_host.rs` (no run of the walk),
  and RIPPLES-2's gate records `gates1.txt` (the wall-held history), `gates1b.txt` and `p-h1.txt`:
  - G-H's table: `W_89 = 2^88 = 3.0949e26`, printed `3.10e26`; every other printed figure of the table reproduces.
  - G-H's wall clause: under the saturated front `m_n = 2^(n-1) sqrt(n)`, the sufficient wall distance `m_n + 2` exceeds the
    physical half-width `W_n sqrt(n) = m_n` by `2` cells at every turned frame.
  - The agent's arithmetic reproduced G-TIERS's and G-A's printed figures. Neither gate has been run with its plant through the
    host.
  - G-FIG's raster: the digest `e718b8f7...` is the sha256 of the drafter's PNG file of the crop (two IDAT chunks, 65,536 and
    16,835 bytes), whose decoded pixels equal the page render's crop byte for byte (raw RGB sha256 `ff3df415...`); no other byte
    form of the crop carries that digest (raw rows, a P6 of the crop `83a0f652...`, `pdftoppm -png` of the crop `155953d8...`).
  - G-SLOPE's bar, `1e-6` absolute, against cells printed to two to four significant figures (`-0.0062`).
  - G-TONE's printed W-SHARP figure (`0.0350`) and G-SLOPE's W-SHARP column come from the drafter's `32 x 32` octant rule with a
    linear profile and an exponential tail past `u = 9`; the stake binds W-SHARP to C-7 on amendment 2's range. The C-7 value
    `0.2859` (W-SHARP `A_1` at factor 3, against RIPPLES-1's printed `0.281`) is RIPPLES-2's committed G-WIN record
    (`gates1b.txt`). No C-7 value at `Omega_(2,1)`, no W-SHARP slope through C-7, and no projection of any tier sum was formed.
  - G-TONE's projection, unwritten: the leakage of a plain sum is of order `1 / (Delta Omega L)` of each neighbour. The largest is
    the mean (`Delta Omega = Omega`), of order `4 / (Omega L)` in A's units against tones of `0.0158` to `0.0564`, on every
    window. Over whole periods the mean's share vanishes, and W-SHARP's ring at `5.7192`, 8 times the tone, still leaks above the
    bar. The frozen projection as a plain sum is red whatever the lane does. The review's own check, off the staked point
    (`RIPPLES3_AMEND1_REVIEW.md`), gives the plain sum's worst relative error `1.5e-1` (`2.9e-2` to `1.5e-2` over whole periods)
    and the Hann taper's `4.6e-5` or below.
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
   at `a = 3.53`) and the table's printed figures; the plant keeps its sector (the `a = 3.53` frame count: the planted
   `K1 = 2.519e27` exceeds `2^91 - 1 = 2.476e27` and needs `92` frames against the staked `90`).
   Read literally as a pass condition, the clause is red, unplanted, at every turned frame. No history that holds it is the
   doubling. RIPPLES-2's wall-held history has fronts `floor(W_n sqrt(n) - 2)`, not `2^(n-1) sqrt(n)` (a reach of `345` cells at
   frame 10 against `1,023`), and the stake's closing frames and scales (`f_j = j`, `s_j = 1`) are derived for multipliers
   `2^(n-1)` only. The carrier therefore rests on P-SPREAD's saturation. `m_tick_slab_bulk`'s wall-distance hypothesis does not
   cover it (unmet by `2` cells at every turned frame), and `m_tick_slab_perm` does not forbid it (RIPPLES-2 item 4). That is
   recorded as a fact of the carrier. It moves no line: the read is the moments at `f <= 7`, and the pivot's frame count enters
   only A-SIZE's printed frames.

## 2. G-SLOPE, the bar at the printed figures

Each cell of G-SLOPE's table is held to its printed significant figures: the host's slope, rounded through the decimal formatter
to the cell's printed figures, equals the cell. A cell printed to `1e-6` or finer, meaning the place value of the cell's last
printed digit is at most `1e-6`, is held to `1e-6` absolute, as frozen. The cells whose value is below the bar's own scale (W-ROOT
factor 2, W-ROOT factor 3 at constant `Q`, W-POISSON factor 2) are printed with their bar and are not claimed in G-SLOPE-P's
sector; the plant is read on the W-GAUSS cells and the sawtooth row. The fit is the stake's: least squares of `ln Delta^2` against
`ln(k/k*)` on 400 equally spaced points from `-5.849` to `+1.282`, ends included, with
`Delta^2(k) = sum_(j >= 1) Q_j e^(3 t_j) |W(e^(t_j))|^2`, `t_j = ln(k b^j)`, `k` in inverse first-frame cells (`t <= 60` for the
Gamma windows, `[-10, 10]` for W-SHARP), and `k* = 1/K1` with `K1` RIPPLES-2 line H's (`1.3407e27` at `a = 1`, `7.136e26` at
`a = 3.53`). If the bound fit misses a printed cell, G-SLOPE is red. The spacing and the formula are not chosen again after a gate
is read, except by an amendment committed alone that says what was seen.

## 3. W-SHARP in G-TONE and G-SLOPE

The stake binds W-SHARP's `A_W` to C-7 on amendment 2's range (W-3); its printed W-SHARP figures in G-TONE (`0.0350`) and G-SLOPE
are the drafter's scratch rule, not C-7. G-TONE holds the projection of each window's tier sum against `0.05 A_W(Omega_(2,1))` at
`1e-2` relative. The Gamma windows' `A_W` are the closed forms, and those are checked against the printed `0.0564`, `0.0371`,
`0.0158` at three figures. W-SHARP's `A_W` is C-7's first harmonic at `Omega_(2,1)`: the profile `prof` on the `100 x 200` rule,
which decides, on amendment 2's range `t` in `[-10, 10]`, no tier outside it, with the `200 x 400` rule printed beside. The scratch
`0.0350` is printed beside and not gated. G-SLOPE's W-SHARP cells are computed through C-7 and printed beside the scratch figures,
not gated. G-SLOPE-P's sector is the Gamma windows' cells with teeth (item 2). W-SHARP's values in lines S2, S3, R2 and R3 are
C-7's, as the stake binds.

Two W-SHARP checks gate G-TONE. (a) C-7's `M(0)` for W-SHARP equals `2 pi^2` (Parseval, the unit cube; RIPPLES-1 amendment 2)
within the Porod tail `12 pi e^(-10) = 1.7e-3` plus the two rules' printed difference. (b) C-7's W-SHARP `A_1` at factor 3, on the
joined kernel, equals RIPPLES-2's `2.858971e-1` to its seven printed figures; and the factor-3, constant-`Q` W-SHARP tier sum built
for G-SLOPE gives that `A_1` over one period within `1e-4` absolute, G-WIN's derived bar. Beside W-SHARP's slopes the host prints
the bound on `s_*` from the Porod tail dropped past `t = 10`.

## 4. G-TONE's projection

The direct projection of the planted tier sum onto `Omega = Omega_(2,1) = 2.37392...` is taken on the grid `u_i = (I_0 + i) h`,
`h = ln 3 / 64`, `I_0 = -round(212 / h)`, `i = 0 .. N`, `N = round(200 / h)` (the frozen 200 e-folds), with every tier `j >= 1`
whose `t = u_i + j ln 3` lies in the window's range present at every point, and a Hann taper `w_i = (1 - cos(2 pi i / N)) / 2`:
`A = 2 |sum_i w_i D_i e^(-i Omega u_i)| / sum_i w_i D_i`, each sum the bound tree. The taper bounds every neighbour's leakage (the
mean, the ring `5.7192 n`, the other tones) to the third power of `1 / (Delta Omega L)`; the plain trapezoid is printed beside.
G-TONE's bar stays `1e-2` relative. The plant (`phi_j = frac(j log3 2)`) keeps its teeth: its nearest line to `Omega_(2,1)` is
`2.111`, about 8 bins away.

## 5. G-FIG's raster

The raster G-FIG regenerates from is the PNG file whose sha256 is the stake's `e718b8f7...`, committed with this amendment's draft
as `conformance/omega/RIPPLES3_FIG28_CROP.png` (Planck 2018 X, A&A 641, A10 (2020), arXiv:1807.06211v2, Fig. 28 left panel).
G-FIG checks, before the rule: the PDF's sha256 (`fa728dc0...`); the PNG's sha256; `pdftoppm -v` printed; the PNG decoded
(std-only inflate) equals the crop `x = 336 .. 1404`, `y = 4887 .. 5711` of `pdftoppm` 24.02.0's `-r 600` P6 render of page 37
byte for byte. Then the staked rule, nesting, spikes, frozen bars and the three plants, as staked.

## 6. The kernel and device protocol

- **Lane D-W on the kernel.** A new Node runner, `engine/kernel/gate_s1x/ripples3_run.mjs`, drives the joined kernel
  (`4134a5bc...`): per run the table, `r_0`, pad, multipliers, `sxdw_build(F)`, every `sxdw_mom` and `sxdw_mom_next` call and
  `sxdw_digest`, each logged with its inputs and outputs as bits. The Rust referee (`holon_unify::ripples_dw`) replays every call in
  kernel mode; one difference voids the run; the host reads the outputs only after the replay prints EQUAL. The host is in
  `holon-kernel-ref` (`examples/ripples3_host.rs`), as `SPEC_S1X_AMEND9.md` section 6 places it.
- **Lane D, G-TRIPLE.** `p_j` for `j = 1 .. 4` re-taken on the joined kernel through `sxd_batch` fn 2, first checked equal in bits
  to `raw_p.tsv` (`5768bf2f`); then compared with `1 - sum TL` from D-W at `l = 3^j`.
- **Lane C, W-SHARP.** C-7's `prof` and `mel` jobs on the joined kernel through `ripples_run.mjs`, replayed by `ripples_ref`.
- **G-KERNEL.** RIPPLES-2's G-KERNEL and its plant, its jobs alone, on the joined kernel.
- **The device, `f = 7`.** The moments at `f = 7` are taken on the device (`sxdw`, mode `mom` over `A_7`, `b = 10`) after XW6 and
  G-BIT are green and XW-P4, XW-P5 and G-BIT-P caught. In the same run the device's digests of `A_f`, `f <= 6`, are compared with
  the kernel's. The production run is audited as `SPEC_S1X` section 9: every block `s0 + 1009 i`, `s0` the FNV-1a of the bytes of
  the runner's job file for the production call, as committed, mod `1009`, recomputed on the kernel by `sxdw_mom_next` on the
  built `A_6` and compared in bits; one difference voids the run. `E_k(7)` and `sum U` at `f = 7` are the block trees combined by
  `sxc_pairsum`.
- **Waiting is not RED.** While XW6, G-BIT or their plants are not green and caught, no line is read; the lines wait (AMEND9
  section 9, letter (c)), and no RED branch fires on a gate not yet run.
- **S3-RED and R3-RED** fire when a gate of S2's list, or G-CONV, G-FOURIER or G-TONE, or its plant, fails.
- **Step 5's order.**
  (i) The gates that form no moment of the doubling history, each with its plant: G-H, G-TIERS, G-KERNEL, G-MOVER, G-TRIPLE,
  G-CONE, G-FIG, G-FOURIER, G-TONE, G-SLOPE, G-A, and the device's XW6 with XW-P4 and XW-P5.
  (ii) G-BIT and G-BIT-P. They compare bits and print counts and file digests, never a sum. Their block-tree files are held for
  (iii).
  (iii) The doubling history's raw outputs, as hexadecimal bits with the kernel's digest and a `SHA256SUMS`, committed alone under
  `conformance/omega/ripples3_runs/reads/`: `sum U` and the three moment trees at `f = 1 .. 7` and `r_0 = 0, 1, 2` (`f <= 6` on
  the kernel through the runner, `f = 7` on the device after (ii) is green, audited), and G-BIT's block-tree files.
  (iv) G-UNITAL, G-SYM and G-CONV, each with its plant, on those committed bits.
  (v) The host once, every branch in `RIPPLES3_RESULTS.md`.
- **Threads and the card.** Every build and run by `SPEC_S1X_AMEND9.md` section 10's literal scheduler and `gpu_run.sh` commands,
  at low priority, `nice -n 19`, at most 4 threads and at most 2 while a device run holds or waits on the lock.

## The record after this amendment

| item | frozen | after amendment 1 |
|---|---|---|
| G-H | the table and the wall clause, to the printed figures | `W_89 = 3.09e26`; the wall clause printed beside RIPPLES-2's wall-held history; the bar on the frame counts and the table; the literal clause red on the stake's own carrier, stated; the carrier rests on P-SPREAD's saturation |
| G-SLOPE | `1e-6` absolute | each cell at its printed figures; `1e-6` where printed that fine; the plant read on the cells with teeth |
| G-TONE, G-SLOPE on W-SHARP | the scratch figures | G-TONE: W-SHARP against C-7's own `A_W`, with C-7's `M(0)` and factor-3 `A_1` gated; G-SLOPE: W-SHARP printed through C-7 |
| G-TONE's projection | unwritten | the frozen 200 e-folds on the `ln 3 / 64` grid, every tier present, Hann taper |
| G-FIG's raster | the digest | the committed PNG, decoded and equal to the render's crop |
| protocol | W-4 | the runner, every call replayed; gates without moments, G-BIT, raw moments committed alone, the moment gates, the host once; `f = 7` on the device, audited; waiting is not RED |
| branches, edges, bars of the lines, read set, predictions | as frozen | as frozen |

witness: span_frame (the moments are the walk's law over the frame's move set, read per frame)
witness: m_tick_slab_bulk (item 1: the wall clause, printed; its wall-distance hypothesis unmet by 2 cells on the saturated carrier)
witness: m_tick_slab_perm (item 1: why the clause is not a pass condition, per RIPPLES-2 item 4)
witness: none (items 2 to 6 are host arithmetic and the run's protocol; no Lean statement names a projection, a fit or a replay)

misfits: M-SPINE-UNREAD (item 1 reads step 10's slab theorems), M-BOUND-HYPOTHESIS-UNMET (the saturated carrier does not meet
`m_tick_slab_bulk`'s hypothesis; it rests on P-SPREAD), M-REFEREE-FIT-FORM (the fit, the projection and the taper are fixed here
before any read), M-BAR-FROM-THE-READ (the lines' bars are the stake's; the gate readings follow from the stake's own printed
figures and its own premise text, never from a read), M-VACUOUS-SUCCESS (the G-SLOPE cells below the bar's scale are printed and
not claimed), M-PLANT-OBS (every plant fires on lane D-W, the carrier of record), M-PLANT-SECTOR (each plant keeps its stake's
sector, nonzero in it; G-SLOPE-P is read on the Gamma windows' cells with teeth, item 2), M-CONTROL-CANNOT-FAIL (each plant's
failing outcome is the stake's), M-DEVICE-CLASS (the device is held to the kernel's bits by XW6 and G-BIT), M-IDLE-CALIBRATED-TIMEOUT
(`gpu_run.sh`'s timeout bounds a run's wall time and never decides a gate), M-PROVENANCE-OVERREACH (the figures above are host
arithmetic on the stake's printed values and the raster; no run of the walk is cited), M-FIRST-VIOLATION-ONLY (every red row is
printed), M-OPTIMUM-AS-VALUE (four windows, two ladders, two widths, each line reported with its count), M-VOLUME-SCALE (the support
is the reach; no box is added), M-HOMOG (the tier grids' homogeneity is the stake's own line, unchanged).
