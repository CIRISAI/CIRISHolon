# SPEC_S1X, amendment 4: XR3(1)'s rows, MOVING-READ-1's record through lane R

Frozen 2026-12-07, committed alone before the kernel computes any value of a row. Amendment 2, section 8, XR3 (1): "The rows are written out
by an amendment committed alone, from `MOVING_READ1_RESULTS.md` (banked at `06285766` on `omega/moving-read1-run`), before the
kernel computes any value of a row." This is that amendment. `SPEC_S1X.md` (`10ac1d5f`) and amendments 1 (`d4e99e73`), 2
(`a8079d1a`) and 3 (`6f8d6801`) stand in every line this file does not replace. **No value of any row below has been computed
on the kernel or the device.** The build stands at step R5 (`92ef4c74`): XR1, XR2, XR3(0), XR4, XR0, XR0e, XR0r and XR6 are
green, every plant is caught, and XR5 is reported.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-FIRST-VIOLATION-ONLY. This amendment adds rows and their bars to
an existing gate, XR3 (1), and two plants, XR-P23 and XR-P24 (each read on the 1,296 modes of AS1 (iii)).
- XR-P23 is read on the rows' own carrier, AS1 (iii)'s 1,296 modes at `L = 12`. That carrier is nonzero in the sector the
  plant acts on: the read class's `Gamma_1 = 1.194707e-1`.
- The digests of section 1 name the bytes of files at a named commit. They say nothing of which build made them
  (M-PROVENANCE-OVERREACH); XR3(0) reads that separately.
- The gate prints every row with its value, its bar and its verdict, and every red row, not the first violation only
  (M-FIRST-VIOLATION-ONLY).

witness: none (a kernel contract: its gates compare numbers made by the kernel, the device lane and the banked record; no Lean
statement is cited or needed)

## 1. The record and its digests

| file at `06285766` | git blob | sha256 |
|---|---|---|
| `conformance/omega/MOVING_READ1_RESULTS.md` | `64c786d7…` | `c22659a6…4e5d79` |
| `conformance/omega/moving_read1_runs/read-a_L12.txt` | `536c4e14…` | `6a828143…52c908` |
| `conformance/omega/moving_read1_runs/read-b.txt.gz` | `506f7f4c…` | `4b07e3e9…f902c4` |

The rows are the lines of these files that amendment 2 names, and only those: AS1 (i) to (iii) at `L = 12`; line B's
`SUMMARY` lines at both places; and items 4 and 5 (the frozen triple and the fourth state). G0, G1, G5 and line C stay on the
referee, as amendment 2 says. So do line B's per-mode `# table` lines and the `L = 6` run, which are not rows.

## 2. The host: the frozen driver with `Block`'s five computations moved

`holon-kernel-ref/examples/mr1x.rs` is a copy of the frozen driver's `stage_read_a` and `stage_read_b`
(`kernel/frozen/moving_read1/examples/moving_read1.rs`). Every line is unchanged except where the driver calls one of these five:

| frozen call | through lane R |
|---|---|
| `blk.read(rho, Channel::A, sigma, h)` (AS1 (i)) | `sxr_rho_set` of `rho`, `sxr_read(0, sigma2, h)`, `RHO` read back |
| `blk.phi(sigma)` (AS1 (ii)) | `PHI` after an `sxr_read(0, sigma2, h)` |
| `rates(blk, psi, ch, plane, h)` | `fidelity_series` twice, at `h` and `h/2`; the fit and the Richardson combination stay the host's arithmetic |
| `fidelity_series(blk, psi, ch, plane, h, 512)` | `VEC <- psi`, `sxr_pure`; then for `b = 0 .. 511`: `sxr_read(ch, sigma2_b, h)`, `sxr_walk`, `sxr_fid` |
| `Block::new(l, k, subs, place, n_axis)` | `SUBS <- subs`, `sxr_subs`, `sxr_block(l, k, place, n_axis)` |

- `sigma2 = 2 sigma`, where `sigma` is the driver's own `plane.sigma(subs, place, b, l)`. Every sub-step size is an integer, so
  every front sum is a multiple of 1/2, and with `d = +3` `2 sigma` is an integer. The host checks `2 sigma == round(2 sigma)` at
  every call and refuses the row if it fails.
- Everything else stays the frozen crate's own arithmetic, unchanged: `band_plus`, `block_vec`, `cos_theta`, the momenta and their
  classes, `group_velocity`, the shift `F_d`, the norms, `rate_fit`, and the sums and extremes. The states handed to the kernel
  are therefore the referee's (amendment 2, section 0).
- **The table backend.** `--backend table:<T>` reads each call's result from a table. The table is written by the runner
  `mr1_run.mjs` on the WebAssembly kernel (one fresh instance a record, in worker threads), and by the device lane's
  `sxr calls`. As in lane M's step 6, the host runs, lists the records it lacks, the runner computes them, and the host runs
  again until it requests none.

## 3. The bars

Write `D_F(t) = 1.4e-14 t`. This is amendment 2's XR2 (b) bar on a fidelity after `t` periods: the kernel against platform
mode, which XR2 (a) makes equal to the frozen crate bit for bit. Over 1,256 reads it was met with its largest ratio `4.76e-2`.
From it:

- **A fit.** `rate_fit` over `t = 64 .. 512` (`n = 449`) is `G = -sum_t w_t ln F_t`, with
  `w_t = (n t - sum t) / (n sum t^2 - (sum t)^2)`. Its bar is `e_G = sum_t |w_t| D_F(t) / (F_t - D_F(t))`, formed from the kernel's
  own series `F_t`. The bound `|ln(F + d) - ln F| <= |d| / (F - |d|)` holds for `|d| < F`. The gate refuses a series with some
  `F_t <= D_F(t)`.
- **A mode's rates.** `e_first = (4 e_G(h/2) + e_G(h)) / h` and `e_second = (2 e_G(h) + 4 e_G(h/2)) / h^2`.
- **Summaries.** A minimum or maximum over modes moves by at most the largest `e` it covers (`SPEC_S1X` XG3 (1)'s monotone rule).
  A ratio `p / q` carries `(e_p + |p / q| e_q) / |q|`; a square `q^2` carries `2 |q| e_q`.
- **The printed digit.** Every class-V test is `|kernel - printed| <= 0.5 u + e_row`, with `u` one unit of the last printed
  digit.

The gate computes every `e_row` from the kernel's own series and prints it beside the row. No bar here is set by hand.

## 4. The rows

| file, line | quantity | class | `e_row` or bar |
|---|---|---|---|
| `read-a_L12`, "modes off the cone" | 1296; the read class 0 | E | equal (host arithmetic) |
| AS1 (i) | max `||R(F rho F^dag) - F R(rho) F^dag|| / ||rho||` (printed `1.555e-18`) | R | `bar + e_row`: the zero bar `3.543e-13`, and `e_row = 2.8e-14` (two reads, each within XR2 (b)'s one-period bar `1.4e-14` relative to `||rho||`; the record sits five orders under the bar); "-> true" is E, decided by `bar + e_row` |
| AS1 (ii) | smallest `|phi_r phi_r'^*|` (printed `4.166667e-2`) | V | 16 ulp of `f`, `1.1e-16` (each factor's `l1_sincos` and libm within 1 ulp; four rounded products); "-> true" is E |
| AS1 (iii) | modes with `(Gamma, 0, 0)`: 1296 of 1296 | E | edge rule, per mode: `main > distinct + e_first` and each other class `<= zero + e_first` (the class-R rule) |
| AS1 (iii) | `Gamma_1` min, max (`1.194707e-1`) | V | max of `e_first` over the 1,296 modes |
| AS1 (iii) | largest `|Gamma_1|` of the other two classes (`3.248e-13`) | R | `bar + e_row`: the zero bar `3.543e-13` plus that mode's `e_first` |
| `read-b`, "returning modes off the cone" | 768 | E | equal (host) |
| SUMMARY, each place | `first/f` min, max | V | max `e_first / f` over the place's modes |
| | envelope `1 - f` | E | equal (host) |
| | max `|first/f - (1 - f cos^2)|` | V | max `e_first / f` (`cos^2` is the host's) |
| | spared | E | edge rule, per mode: `|first| <= zero + e_first` |
| | pattern dependence, first and second order | V | the ratio rule on `(max - min) / max`, with the `e` of `first` and of `second` |
| | distinct `g` values (50) | E | equal (host) |
| | largest spread inside one `g` value, first and second order | V | the ratio rule within each group; the largest over groups |
| | `Gamma_1 L` range | V | max `e_first` times `L` (`f L = 1/2`) |
| items 4 and 5, each class | mode count | E | equal (host) |
| | `first/f` range; `second` range | V | max over the class of `e_first / f`; of `e_second` |
| frozen triple, each order | `Gamma^2` ratio ranges rest/axis, (3/6 with)/axis | V | the square and ratio rules on each pair's bars; the extreme over pairs |
| | representative triples within 0.5 % of `1 : 4 : 22.3923` (0 and 0) | E | edge rule (decided by the pair ratios against the 0.5 % edges) |
| fourth state | smallest `|Gamma_1|` (`1.546489e-2`) | V | `e_first` of the mode it is found at; "above" is E, decided by it |

**Known anchors** (amendment 2): AS1 (iii) `Gamma_1 = 1.194707e-1` on 1296 of 1296 modes, the other classes `<= 3.248e-13`.

**The class-R rule.** MOVING-READ-1's zero bar is `100 phi`, with `phi = 3.543173e-15` the instrument's own G0 floor. It bounds
the instrument's residue of an exact zero. The kernel's residue differs from the instrument's by up to the row's derived bound
`e_row` (section 3), so a class-R row reads `|kernel| <= bar + e_row`. A bare bar could turn red with no fault: the record sits
at `3.248e-13` (92 % of the bar), and on the referee the same classes read through `kraus` came to `3.341e-13` (94 %), a
different operation order moving it 3 % toward the bar. Beside each class-R row the gate prints the kernel's value, the bare bar,
their ratio and `e_row`. The edge rows decided by a zero bar (the 1296-of-1296 count, "spared") use the same per-mode
`bar + e_row`.

**What that allowance is, in numbers.** For an unread class every `F_t` is `1` to rounding, so section 3 gives
`e_G = 1.4e-14 sum_t |w_t| t = 1.4e-14 x 1.9243 = 2.694e-14` and `e_first = 5 e_G / h = 3.448e-11` at the record's `h = 2/512`
(arithmetic on the fit's weights only; no row value enters it). That is 97 times the zero bar. So on the kernel the unread
classes' row is decided by `e_row`, the bound XR2 (b) certifies, and not by the campaign's bar; the campaign's bar keeps its
full force on the instrument's own read, which XR3(0) reproduces. The bare ratio `|kernel| / 3.543e-13` printed beside the row
is the number to set against the record's 92 %, and it is reported in every outcome.

## 5. The plant

**XR-P23:** in a copy of the host, the Richardson combination taken as `(2 G(h/2) - G(h)) / h` in place of
`(4 G(h/2) - G(h)) / h`. It must turn AS1 (iii)'s `Gamma_1` row red, through its class-V test. Its carrier is the 1,296 modes'
read class, where `Gamma_1 = 1.194707e-1` is nonzero.

**XR-P24:** in a copy of the host, the unread classes' `Gamma_1` lifted to twice `bar + e_row` on every mode. It must turn
AS1 (iii)'s class-R row and its 1296-of-1296 count red. Its carrier is the same 1,296 modes, whose unread classes are the row
it acts on.

## 6. Through the device

When the kernel's rows are green, the same records run on the device lane (`sxr calls`, one segment a record) must give the
kernel's results bit for bit (XR6's comparison). The host then prints the same lines from the device's table.

## 7. What was seen before this was written

The record's lines named in section 1, including AS1 (iii)'s `3.248e-13`; the referee's `3.341e-13` for the same classes read
through `kraus` (ONE-READ-1's `REFEREE_G1_G5.md`, `8188d444` on `omega/one-read1-run`). No kernel or device value of any row.
