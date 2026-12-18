# READ-1 code notes

The reading of each section where the stake (`READ1_STAKE.md`, frozen, 551 lines) left a choice, every stake item not implemented and why, and how to run each stage.
Files: `engine/crates/holon-closure/src/read.rs` (the instrument), `src/read_tests.rs` (unit tests), `src/held_charge.rs` (added `p_modes_strength`, `p_modes_read`, `strength_seen`),
`examples/read1.rs` and `examples/read1/{gates,plants,stages}.rs`, `tools/read1_inventory.mjs`. Every bar is the stake's; where a bar or formula cannot hold as written the code implements it as written and
the issue with its derived replacement is in RULING1 (`--ruling1` applies the replacements; off by default). Rust only; the one Node file is the inventory tool.

## Readings taken

- **Dilation and Kraus (A1).** Complex matrices of `2d x 2d` (`Cm`, no dependency). `reduce_dm` takes the Bloch map `M_ij = Tr(sigma_i Tr_R(U (sigma_j (x) rho_R) U^dag))/2`. A reader pair `(r_+, r_-)` uses
  `V r_+ = r_-` (`pair_unitary`); the reduced coherence is `<r_-|r_+>`, so the rotation read back is `-arg <r_+|r_->` (unit test `read_dilation_of_a_complex_overlap_rotates_by_minus_arg`; the gates compare `|rho|`).
- **Carrier.** `held_charge::p_modes_read` is a copy of the `p_one_mode` loop with `e = exp(-(h s))` and an optional rotation; with `s = 1` and no rotation it is `p_modes` bit for bit (G-R4a). `strength_seen` holds
  quirks 9 (`s x 1.0000001`) and 19 (place forced to 0), so G-PLACE measures what the carrier uses; quirk 8 is the Cayley `e`.
- **Partners.** The 84 non-edge held patterns of lattice `l`, in `drift::build` order, equal weights. `kv = k . v`, `omega` the beat's, `period` the beat period (3 or 6), `orbit` the sigma-orbit index.
- **C1.** The partner is prepared in `u_+` of the undriven beat started at the place of the read; each beat is the walk's beat at `k` scaled on the coupled axes by `1 +- lambda_t` (`drive_k`); `Z = <psi_+|psi_->`.
  C1P: ramp `tau = 16`, `N` beats after it, `N_eff = N + 8.5`; numbers at `N = 3, 5`; the matched scale at `N = 3`. C1F family: one read per fresh partner, `N` reads multiply, `gamma` between `N = 1, 4`,
  `e(N) = e(1)^N`. `S` over places `0..=14` of the ensemble factor. `Q` of the per-mode widths (identical for the C1 family: the partner ensemble does not depend on the system mode). `R6` from `e(N)`, `N = 0..8`.
  C1Fs weights `1/n + c (kv - m)`; C1Fz weights by Newton on `c` along `kv - m` for `Im Z = 0` (None when a weight goes negative).
  `a(g, k, p)` is `1 - |<u(+g)|u(-g)>|` from the quaternion-axis eigenvector, checked against a 2x2 diagonalisation (G-AG).
- **C2.** `band_read` at place 0 is `drift::r_k`; at another place the same construction on the beat started at that place. `gamma` is the least-squares slope of `ln R` on `ln tau` over `tau = 1, 2, 4, 8, 16`.
  Pairs: the 300 non-edge `(pattern, axis)` pairs of the 108 (RULING1 item 6). `S` of `-ln(1 - R)` over places 0..14, the largest over the pairs; `Q` the worst of the three `eps`.
- **C3.** Returning = the beat returns at `PERIOD_TOL` (`held_reads::period`); width `h0/P_b`; census on the 32-lattice integer modes; half-offset 16-lattice fraction under beat P printed.
- **C4.** `CoinSim` is a position-space coin walk, coin then shift, `C = [[a, b], [b, -a]]`; the chirality density summed over position; `A(t)` the larger half range of `Re`, `Im rho_chi,01` over frames `[t, 2t)`.
  The stake's `k = 0, pi` are the engine's `pi/2, 3 pi/2` (RULING1 item 9).
- **C5b.** `Z_A(N) = sum_B (1/n) |c_AB| e^{i N (omega_B - omega_A)}` over all `n` partners including `A`, aligned (`phi_B = 0`); random preparation by 100 draws of `Rng(1005)`. `c_AB` from the engine's `eig_plus` eigenvectors,
  checked against the closed form `sqrt((1 + n_A . n_B)/2)`. The matched `w` is the phase-only one (`0.0409`).
- **The third.** IPF from the uniform state to marginal error `1e-15` (200000 sweeps at most), `share = H(q) - H(p)`. T-a2: `record_whole` (system + three reader qubits, 16x16), `s0 = 5`, reads at places 5, 10, 15,
  `mu = sqrt(1 - e^2)` at `e = exp(-0.02)`, read axis `n_g`. T-a1: `projective_triple`. The word: 16 even-parity sign words, `S(5,3) = 25` groupings. T-q: the orbit charges `F_k(5)` of the 28 orbits and their pair correlations.
- **Dose line.** The 4096 half-offset modes through `p_modes_read` at `T = 256, 512, 1024`; per-rule `s(t, mode, place)` and `rho` as in RULING1 items 11 to 13; rent and decay rows from `rent_run_h` (RENT-CUT-1's run with the width `h = 0.02 x mean s`),
  node row the ratio of mean strengths. Bars: `F`: `max(2e-6, 10 rem)`; `D(15)`: `5e-9`; shares `5e-7`; rent `5e-4` (percent); half-life `0.5` beat; node `0.005`.
- **Deterministic.** Fixed seeds (`Rng(4242)` G-CAP, `777` G-IPF, `1005` C5b random phases, `28` plant 28); threads from `HELD_THREADS` (default 4), results independent of the count (every reduction is in index order).

## Stake items not implemented, and why

- DEC-TWO's "`a(g)` floor" and "`W` on the orbit" reads (undefined): RULING1 item 20.
- G-CELL, `qShareK` (the stake says they are owed and not part of it).
- The `walk.rs` header edit (outside the stake; `holon-baryo/src/walk.rs` is pinned).
- `drift::r_k` is used at place 0 (the merge has happened on this branch), so the restated form is only for places other than 0.
- The dependence matrix of section 16 ("which banked results are unchanged and the factor on each that changes") is the dose line's DOSE rows; no separate table is printed.
- The "recurrence number" of section 16 (first `N` after the fall with `e(N) >= 0.99`) is not printed.
- The baryogenesis row (shapes only) is not computed.
- Plants are run by `plants`, each against the gates the stake names; plants 01 and 02 are options of the inventory tool.

## How to run (one at a time, through the scheduler; the literal commands are in the run brief)

`read1 gates [NAME]`, `read1 plants [N|all]`, `read1 parta|cal|c1|c2|c3|c4|c5|third`, `read1 cheap`, `read1 full`, each with `--lattice 32` (staked; default), `--ruling1`, `--no-gates` (development only).
`node tools/read1_inventory.mjs [--ruling1] [--plant 01|02]`. Order of the staked run, cheapest first: inventory; `gates`; `cheap` (C4 `c4` last, no ladder); `plants all`; `full`.
Unit tests: `cargo test --release -p holon-closure read`.
