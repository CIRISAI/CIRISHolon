# DRIFT-1 code notes

Instrument for `DRIFT1_STAKE.md` and `DRIFT1_AMEND1.md` (both frozen, not edited). Library: `engine/crates/holon-closure/src/drift.rs`
(added to `lib.rs`). Example: `engine/crates/holon-closure/examples/drift1.rs`. Reused unchanged: `held_reads`, `held_charge`
(`held_list`, `orbits`, `sigma_cyc`, `place_weights`, `x_exact`, `lattice_f`, `zfit_lattice_modes`), `walk3::Walk3`. Not touched:
`holon-baryo` (`walk.rs`, `lib.rs`), `period_speeds1.rs`, `held_charge1.rs`. No existing function's output changed.

Written, built and unit-tested. The staked campaign has not been run; no number below is a result.

## What each subcommand computes

- `gates [--lattice N] [--box L] [--set modes|packet|all]`: the 21 gates of section 8 and the amendment's G-TB (22 in all), each a line `GATE <name> green|RED` with
  its measured quantity next to the stake's bar; a gate that reads nothing is red (`read 0`). Prints the edge patterns, pairs and orbits
  first (G-A). Final line `BRANCH gates`. Any red: B0.
- `modes`: gates (set modes), then Part B for every (pattern, axis), edge pairs under both lifts (`PAIR`, `D`, `BOOKS`, `ODD`, `ORB`, `CORR` records),
  the lines D, Z, O, CH, CH2, SER, NA, LK, RAT (each ends in a `BRANCH` line), the reported quantities (`REPORT`, held-condition slopes,
  sudden turn-on, `v(k) + v(-k)`), and the block `VALUES` for section 14 (i) to (v).
- `packet`: gates (set packet), then section 7: the sizing (`Lambda_1`, `Lambda_2`, box, `sigma_k`, `sigma_tot`), then for the first non-edge pattern of
  the period-3, period-6 and three-place classes the reference run at `eps = 0` and axes 1 to 3 x (H at three strengths, S, R at 0.05),
  45 runs + 3 references; each `PKT` line has the walker's centre displacement, the prediction, the point-mode value, the packet average
  minus point mode, the drive part of both, norm, momentum change, shell weight, dressing weight. `BRANCH PKT`.
- `tb`: gates (set modes), then the amendment: `R_k(eps)` sudden, its lowest-order form, `R_k(eps, tau)` for tau = 1, 2, 4, 8, 16, 64, the tau at which
  R has fallen to a tenth (scan 1 to 64), the reflected velocity against minus the transmitted one; `BRANCH TB1`, `TB2`, `TB3`; `VALUES (amendment)`.
- `plants [n|all]`: each plant its own run of the named gate with the fault in; prints `PLANT n CONVICTED|NOT CONVICTED by <check>` and the
  check's detail line. The amendment's plants are `117` (printed `A1-17`) and `118` (`A1-18`).
- `--lattice 32` staked, `16` cross-check, `8` development (the 108 momenta are on the 8-lattice). `--box L` overrides the packet box
  (power of two, development only); a run with a box other than the rule's prints so and fails G-WRAP. Threads: `HELD_THREADS`.

## Readings taken

1. **Units.** The walker's sites are half-cells (`Walk3`'s); `L` cells per axis is `2L` half-cells. `k_a = 2 k_h` is conjugate to the cell
   coordinate, so the centre in cells is the half-cell centre over two. Light is 2 half-cells per frame.
2. **The band.** `u_+` is the eigenvector of `n . sigma` for `+1` (`n` the unit vector of the quaternion); with `q = u0 - i u . sigma` that is
   the eigenvalue `exp(-i omega)`. The sign is confirmed by a unit test (`<chi|U^dag i d_k U|chi> = +3 N v`) and by the walker's agreement
   with it; plant 21 (the `u_-` packet) moves the other way.
3. **The displacement.** `exact_run` forms the beat matrix and its three `k` derivatives for every beat (`q_P(S_a(lambda_t) k)`, derivative
   `(1 + lambda delta_ab)` times the gradient at the scaled point) and returns `Re <chi0| U^dag i d_k U |chi0>`; `D = d_tot - 3 N_c v(k)`.
   For a steady drive it equals `3 N v(k; lambda)` exactly (unit test, `1e-9`).
4. **Leakage.** `p_-` is read as `|<u_-|psi>|^2` with `u_-` the explicit complement (not `1 - |<u_+|psi>|^2`, which floors at `1e-16`).
5. **Ramp and sudden.** `lambda_t = eps (t + 1)/tau`, so `tau = 1` is the sudden step; `tau = 0` in `r_k` is the sudden turn-on with no beat taken
   (band weights are unchanged by a beat). H's `W_ramp = Delta e - 2 omega_eps p_-` with the ramp starting from the undriven `u_+`.
6. **Edge pairs.** Only the driven component's lift matters (`with_minus_edge`); the other components' `+pi` and `-pi` give the same beat.
   Edge rows are printed with `lift=+pi` and `lift=-pi`, flagged `edge=true`, and are left out of every branch count and of VALUES.
7. **Branch sets.** Lines D, Z, SER over non-edge pairs (D over those with `k_a != 0`; none of the held patterns has a zero component, so
   that is all of them); O, CH over non-edge orbits; CH2 over the non-edge one-place orbits with `F_O^own = (1/3) sum x_{sigma^j k}(p_j)`;
   `s_O` and `tau` are read from the orbit's first member (G-ORB gates that this is member-independent).
8. **NA.** `M_res` is the largest over the non-edge pairs of `|D_exact - D_adiabatic|` (vector norm, `+eps`) taken over both the swing and
   the ratchet; `M_rt` is the largest `|D_rev-odd|` of the ratchet. The four ratios (nc 64 to 128 and 128 to 256 at eps 0.05; eps 0.05 to
   0.025 and 0.025 to 0.0125 at nc 64) are printed for each.
9. **LK.** P7 says "max over pairs at eps = 0.05 over eps = 0.025". Branched on the ratio of the two maxima over pairs; the largest per-pair
   ratio is printed beside it, not branched. This is a reading of a sentence, it does not change a measured number. (ruled: RULING1)
10. **RAT.** `D_rev-even`, `D_rev-odd` as in section 6 with the exact product at `eps = 0.05`, `nc = 256`; ratio of vector norms.
11. **G-0.** Adiabatic `D` is exactly zero (bar 1e-20 holds). The exact `D` at `eps = 0` is a 64-beat product minus `3 N v` from the jets and
    cannot reach `1e-20`: its rounding is about `1e-12`. Bar derived from the operation count: 2348 flops x 64 beats x 2^-53 x 192 = 3.2e-9 (see RULING1 item 3); leakage bar `1e-24` as staked. (ruled: RULING1)
12. **G-LIM.** The finite difference (step `1e-6`) of a phase of size 1 rounds at about `2e-11`, so the stake's `1e-12` at `k = (0.3, 0, 0)`
    is checked with the closed form (T3), and the 32-lattice maximum with the finite difference and the stake's `1e-6`.
13. **G-S1.** "The printed next term `eps^2 |c4/c2|`" is read as the empirical `eps^2` coefficient `B` of `D/eps^2` from the two smallest strengths;
    the bar is `1.5 eps_max^2 |B| + 1e-9 (1 + |A|)`.
14. **G-RT.** The `eps^2` coefficient is the even part of `D` over `eps^2`, Richardson-combined from the two smallest strengths (`(4 x_1 - x_2)/3`),
    compared as vectors with `5/9` of the swing's, relative bar `1e-3`.
15. **G-SUM.** Both sides come from the jets, so it is an algebra check (the right side uses `d_a d_b omega`); it cannot see a wrong jet.
    G-J and the unit tests are what see a wrong jet.
16. **G-WRAP.** Read literally ("weight beyond `L/2` of its centre"), a periodic box has no such weight (the minimum image is at most `L/2`).
    Read as: the weight within one cell (2 half-cells) of the face, measured from the centre of the previous beat, largest over the beat
    reads. It also requires the box to be the rule's. The centre is read beat by beat and unwrapped by the minimum image about the previous
    centre (a packet drifting `3 N v` = 100 cells crosses a 256-half-cell box; a read about the start would fail); plant 15 is the raw centre.
17. **G-K, G-DRESS, G-WRAP** are read from the same nine runs (H, S, R at three strengths, first period-3 non-edge pattern, drive axis 1);
    **G-PKT0** from the three eps-0 runs. Under a plant only one run is made. `max |k_a|` of the support must not pass `pi` (printed; it fails
    G-PKT0) because the walker's lift wraps there and the mode rule does not.
18. **G-TB.** Walker against mode rule on a packet (L = 64 cells, `sigma_k` one grid step) of the first two non-edge patterns with every
    `|j| <= 2` (the support stays inside the zone); bar `5e-7` read as absolute on the weight (the stake's packet bar is in cells). The same
    gate reads TB3's velocities from `band_velocity` (`<u|i U^dag d_k U|u>`, gauge free) to `1e-9`.
19. **TB2** is read at every non-edge (pair, strength) with `R(tau = 1) > 1e-10`. TB-UNLISTED is read as: `R(16)` above `R(1)` (a rise).
20. **G-FL.** The share response is read through HELD-CHARGE-1's `lattice_f` and `zfit_lattice_modes` on one mode at a time (places 1 to 14,
    T ladder 256, 512, strength 0.05), three patterns, three axes; the walker half is two beats at 16 half-cells with and without the argument.
21. **Packet spinor and gauge.** `u_+` of the driven beat at `lambda_0`, gauge fixed by `<u_+(k0)|u_+(k)> > 0`. The prediction sums the exact
    product over the support with the grid weights; a unit test shows the walker agreeing at `1e-6` on a small box and across the box face.
22. **Plants.** 4: a real-space turn `rot(a, eps z cos(2 pi x/32)/2)` replaces the extra turn. 13: the packet gate with `--box 32`. 17: the walker
    reads the flavour argument as a spinor drive. 18: the extra turn is rounded to whole half-cells (so is zero at these strengths). 19: the
    stride is the wrong axis in both the hop and the transform (so G-W3 sees it at `eps = 0`). 20: the lift in `[0, 2 pi)`. 21: the packet
    is built from `u_-`. 117: the walker takes two beats. 118: the weight is read in the band `+`. The check is the stake's named gate.
23. **Held-condition slope.** `s(h)/h`, `h = 1e-6`, one-sided (the held condition is `s = 0` and `s >= 0`, so a central difference would read 0).

## Rulings applied (DRIFT1_RULING1.md, committed 97bda73b)

- **G-J** reads all 348 rows at `h = 0.003125` with the staked bars (1e-5, 2e-5). `GJ-STEP` prints the same check at the staked step, the three-step
  Richardson and the `|c5|` estimate; `GJ-DIAG` lists rows over the bar at the old step (for the record only).
- **G-C3a** reads the reference pattern `k = (0.3, 0, 0)` (two pairs); the line says `0 among the held patterns, 2 on the reference pattern`.
- **G-0** bar is `g0_bar()` = 2348 flops x 64 beats x 2^-53 x 192 = 3.203e-9; printed by the gate. Leakage bar 1e-24 unchanged.
- **LK** (reading 9) and **G-WRAP** (reading 16) stand as recorded in the ruling.
- **Box** 256 cells on every axis (`sizing`). The state is 32 B per half-cell site, 4.29 GB; see "Walker memory" below.
- **Gate sets (item 7).** `gates --set modes|packet|all` (plain `gates` = all). Set `modes` = every gate except the packet set; set `packet` =
  G-WRAP, G-PKT0, G-K, G-DRESS and G-W3 (the walker against `Walk3`). `modes` and `tb` run set `modes`, `packet` runs set `packet`; every arm
  prints `ARM <name>, read under gate set: <set>` and the gate block prints `GATE SET <set>` and `BRANCH gates (set <set>)`. `--no-gates`
  prints `none (--no-gates, development)` and is not a read. The line "tau at a tenth" prints `none` when `R = 0` (and in the pair rows when
  the sudden `R` is zero) instead of 1.

## Not decided here

- **Known print limit (ruled by the lead: left as is for this run).** The reference-pattern lines of the amendment's VALUES loop over drive axes 1 and 2 only (`for a in 0..2`) and read `R = 0`; axis 3 is not printed.
- Readings 9 and 11 above are now ruled (items 4 and 3).

## Not implemented

- The `f64` path of HELD-CHARGE-1 for momenta that are not multiples of `2 pi/8` (the held list has none).
- The "fifth and sixth order terms printed after G-J" as such: the gate prints the change of the check on halving the step for 12 patterns.
- The branch "A structure not listed" is not decided by code: any table feature the lines do not name must be read from the records.
- The walker run for a ramp over `tau > 1` beats (the amendment's walker gate is the sudden step; the ramps are mode level).
- The sudden turn-on's window mean velocity is `(1 - 2 p_-) |v_+(eps)|` (norm) as a record, not a walker run.

## Not run

The staked campaign (lattice 32 and 16) has not been run. Development smokes at lattice 8, as crash checks only (values not read, not tuned on):
`gates --set modes` (17 of 17 green, 12 s), `modes`, `tb`, `plants 1 to 12` (CONVICTED), `packet --box 32`.
Unit tests (16, `cargo test -p holon-closure drift`): the driven beat, jets against finite differences, the exact product, the band sign, the
profiles, the walker against `Walk3` bit for bit, plane-wave beats, the extra turn against the kernel, a packet against its prediction
(including across the box face), plants 15 and 22.

## Walker memory: the lean walker (ruling 1, item 6)

- One state, 32 B per half-cell site, `f64`. The hop, the extra turn and the transforms run in place line by line (each thread loads its line into its
  own buffers, applies the pass, writes it back to the same sites; lines are disjoint). No scratch state. The hop is `Walk3`'s arithmetic on the
  loaded line, so G-W3 and the unit test `drift_walker_equals_walk3_undriven` still read 0 differing bits. A unit test shows the same bits on 1 and 3
  threads, the transform round trip exact to 1e-14, and the byte count at 512 half-cells under 4.4 GB.
- **Momentum weights on the support only.** `run_packet` does one forward transform in place, reads the total weight and the four numbers at each
  support site (`k_read`, no grid-sized array), transforms back in place (round trip 1e-16), runs the beats, then transforms forward at the end and
  reads again. G-DRESS reads its band from the start read. Reading (mine, a stricter bound, please confirm): **G-K's `kdev` was the largest change of
  a weight over the whole grid; it is now the larger of (a) the largest change over the support points and (b) the larger of the two outside-support
  totals**, which bounds the change at any single point outside (a non-negative weight changes by at most the larger of its two values, at most its
  total). So a green `kdev` here implies a green whole-grid `kdev`; a red one may be red only through the bound.
- `tb_packet` reads its weights the same way (one in-place forward transform, support sites).
- Bytes: `Walker::bytes()` (state, twiddles, line buffers) is in `PacketResult.peak_bytes`; every run ends with the process's peak resident memory
  (`PEAK resident memory of this run`, from `/proc/self/status`). `sizing` prints, per drive axis, the box, the sites, 32 B x sites (4.29 GB at 256
  cells), and "fits" under 6 GB. Check at lattice 8, box 32 (64 half-cells, state 8.4 MB): `gates --set packet` peak resident 26.6 MB, all of it
  the process; at 512 half-cells the state is 4.29 GB plus line buffers (under 1 MB at 6 threads) plus the packet's support arrays (a few MB).
  Not allocated at 256 here.
