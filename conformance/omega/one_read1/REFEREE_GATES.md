# ONE-READ-1, the referee's gates (stake `../ONE_READ1_STAKE.md`, frozen 2026-12-07)

Run 2026-12-07 on the CPU, through `grace-sched`. Code: `engine/crates/holon-closure/src/one_read.rs` (the shared path: `kraus`,
`bloch`, `bloch_minus_identity`, the carrier forms `apply_flavour` and `apply_sector`, `dilation`, `reduce`), `examples/one_read1.rs`, `holon-baryo/examples/one_read1_baryo.rs`.
`src/moving_read.rs` is MOVING-READ-1's instrument brought unchanged from `omega/moving-read1-run` (06285766) so that G0 (iii)
reads channel (a) as it stands.

| gate | read | file |
|---|---|---|
| G0 (i) | PASS: `bloch` against `read_matrix` `5.7e-16`; `bloch_minus_identity + I` against `read_matrix` `3.5e-16` (bar `1e-15`) | `g0.txt` |
| G0 (ii), flavour copies | PASS: `apply_flavour` equals `read_vec` in every bit; `read_vec` against `bloch` `4.4e-16`, `persists` `2.2e-16`, `predict_persists` `4.4e-16`; held_charge's three loops call `read_vec` (text) | `g0.txt` |
| G0 (ii), two-sector copies | PASS: `sector_walk`'s readop, frame_sixteen's and frame_words' reads (text-pinned) and walk.rs's rop (an extra copy, reported) equal `apply_sector` in every bit; against the Bloch round trip `3.3e-16` | `baryo_g0.txt` |
| G0 (iii) | PASS: channel (a) against `kraus(P_on s_n, 2 e^-h - 1)` `8.3e-17`; `Channel::Global` against `kraus(I (x) s_n, e^-h)` `5.6e-17` | `g0.txt` |
| G6 (a) | PASS, EXACT: the seven turning corners' orbit shares `0, 1/3, 2/3, 1` in `Q(sqrt 2)` | `g6.txt` |
| G6 (b) | PASS, EXACT: Forced's table; 1 of 65,536 assignments gives one generation's census, the forced one; squared charge `192, 36, 24`; `R_A = 16/3`, `N_A = 2/3` from the shares | `g6.txt` |
| G8 | PASS: worst `1.1e-14` relative over the six grid angles (bar `1e-13`); the values themselves are not printed | `g8.txt` |
| G9, the 35 nodes | `4.9e-15` relative worst over 6 angles x 3 widths (bar `1e-12`) | `g9.txt` |
| G9, N4 | **RED**: `5.8e-12` relative worst (bar `1e-12`); at `chi = 45°` to `90°` within `1.3e-12`, at `15°` and `30°` up to `5.8e-12` | `g9.txt` |

Plants' landing values (`plants.txt`, `baryo_plants.txt`): P1 the identity `0.097` to `0.406` over the 18 cases (clean `0`);
P2 `0.030459` per read (clean `1.1e-16`); P3 `0.01`; P5 `rho_ss` `0.106609703822` at `61°`, off by `7.1e-3`; P6 `F(6) = 0.399437`;
P7 `A_phys(10|01)` `+2.084197e-3` at `2 kappa`, off by `0.81` relative; P8 `-3.3882e-5` (clean `0`); P9 108 of 108 held modes
not shareable, all with `|D_k(15)|` above `1 %` of the mean, `D_k(15)` doubling with `T` (`-16.2, -32.2, -64.2, -128.3` against clean
`-0.331, -0.332, -0.333, -0.333`); P10 `98.857 %` (clean `0.107 %`). P4 is lane R's.

Harness faults found and fixed before the gates were read, first outputs kept:
- `g0_first_harness_fault.txt`: `predict_persists` was compared inside the quaternion rotation matrix, though it builds its own by
  Rodrigues (`2.7e-15`); compared inside its own rotation it reads `4.4e-16`.
- `g9_first_harness_fault.txt`: the walk's read was taken as `bloch(n, e) - I`, which loses digits far below the width (nodes
  `3.7e-13`, N4 `1.5e-9`); `bloch_minus_identity(n, 1 - e)`, the same Kraus form written for `R - I`, gives the numbers above.

Two facts for the tiers, found here:
- N4's residual is the rounding of the read's own matrix entries, not the axis's norm (a first reading here said the axis's norm;
  `amend1_g9diag.txt` corrects it): `n . n` rounds to exactly `1` in f64 at all six grid angles, and `D_R = -beta (I - n n^T)` carries
  a few `u beta` in each entry, which fixes the near-origin rate only to a few `u beta` (`|Gamma_walk - Gamma_exact|` up to `2.0e-18`
  where the rates are `6e-8` to `6e-5`). Amendment 1 (`../ONE_READ1_AMEND1.md`, drafted) sets N4's bar to
  `max(1e-12 Gamma, 16 u beta)` per rate.
- The EXACT rows on the two-sector carrier (G2's offset-1 equality, G3's A4, G7's `p` edges) hold bit for bit through the shared
  path's carrier form `apply_sector` (`baryo_exact.txt`: G2 `0` on the three rungs, A4 `0`, the `p` edges `0` in 108 of 108 cases).
  Through a Bloch round trip (`bloch`, then back to `(A, B, X)`) G2 and A4 still read `0`, and the `p` edges read nonzero in 94 of
  108, largest `8.0e-15`: the round trip rewrites the kept part's bits. So the carriers read through `apply_flavour` (bit for bit
  `read_vec`, 0 of 3000 components differ) and `apply_sector` (bit for bit `readop`, 0 of 6000), each checked against `bloch` within
  `1e-15`. P8's clean line now reads `0` exactly.

## After amendments 1 to 4 (2026-12-07, CPU, through `grace-sched`, at most 4 threads)

| gate | read | file |
|---|---|---|
| G9, the 35 nodes | PASS: worst `2.716e-14` relative over 6 angles x 3 widths (bar `1e-12`) | `g9_amend1.txt` |
| G9, N4 under amendment 1's bar `max(1e-12 Gamma, 16 u beta)` | PASS: largest read `0.226` of the bar; plant A1-P1 (axis mis-normalised by `1e-9`) at `2.252e6` times the bar, clean at most `0.135` (`chi = 60°`), `kraus` refuses the plant's axis | `g9_amend1.txt` |
| G0 (iii) at `L = 12` under amendment 4's `B(n, h) = E_K(n, h) + 4 u` (`168.2 u = 1.867e-14` at `h = 2/512`) | PASS: 200 draws (50 at `h = 2/512`), seed `0x0e_0e_ad_12`, every draw printed; `|Channel::A - kraus|_F / |rho|_F` over `B`: median `1.406e-2`, largest `1.740e-2`, smallest `1.19e-2` | `g0_l12.txt` |
| plant A4-P1 (`c0 + 1e-9` in the `kraus` copy only) | caught: every draw red, ratio `1.33e4` to `2.36e4` (median `1.90e4`), above the derived order of `3,000` | `g0_l12.txt` |
| `excess` harness on `bias_scan`'s `a_lim` (amendment 4, item 3), off the grid at `K = 17`, `p = 0.4`, `kappa = 0.7` | the harness's `2 f(512) - f(256)` equals `bias_scan`'s `a_lim` in every bit (`-2.8938457888e-3`, err `6.22e-7`); operator `-2.8938457897e-3`, dilated `-2.8938457889e-3`; carrier bits equal the instrument at all six rungs | `excess_offgrid_alim.txt` |

G0 (iii) at `L = 2` to `4` stands as read (`8.3e-17` against the frozen `1e-15`).
