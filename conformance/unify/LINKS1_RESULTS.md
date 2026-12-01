# LINKS-1 results: the SU(2) and SU(3) link confines the Casimir way on the same chain

The strong force's kind of link, put on the walk, confines with the colour Casimir, exactly. Static fundamental charges on the chain are bound by a string whose tension per link is `C_F` in `W` units, to `4×10⁻⁶`: SU(2) slope `0.749997` against `3/4` (`L = 12`, `r = 1..6`), SU(3) slope `1.333328` against `4/3` (`L = 8`, `r = 1..5`), ratio `1.77778` against `16/9`. Every low state of the chain is a colour singlet: Casimir `≤ 2.9×10⁻¹⁵` in all 20 cells, eigenvalues independent of the singlet penalty to `5.8×10⁻¹²`. The U(1) case of the same code reproduces the dense spin reference to `2.7×10⁻¹³`. The meson masses are the part not settled: the SU(2) lightest singlet at `x = 4` sits `2.3 %` above the Bañuls et al. continuum value at `m/g = 1.6`, but the `L = 14` size check the stake required was not run and the three-point extrapolation from `x ≤ 16` leaves the bar (Section S4); the SU(3) meson is `1.6 %` above the Casimir-scaling prediction at `x = 4` and likewise unextrapolated into the bar.

Instrument: `engine/crates/holon-unify/src/links.rs`, tests `engine/crates/holon-unify/tests/links.rs` (16 fast tests, the arms are `#[ignore]`d `run_*`), stake `LINKS1_STAKE.md` (committed `3a50d919`, with its CORRECTION of the S5 arithmetic before any run). Raw lines: `links1_runs/*.log`, every arm through `grace-sched`, one at a time. Rust only, std only, zero dependencies.

| stake | verdict |
|---|---|
| S1 U(1) cross-check | MET |
| S2 singlets, exactly | MET (20 of 20 cells) |
| S3 Casimir scaling of the string | MET (SU(2) and SU(3)) |
| S4 SU(2) meson against Bañuls et al. | UNRESOLVED by the stake's own rule (the `L = 14` size check not run); extrapolated reading outside the bar |
| S5 SU(3) meson prediction | UNRESOLVED likewise (`L = 10` check not run); extrapolated reading outside the bar |
| Plants P1, P2, P3 | all FIRE |

## S1: the U(1) chain (MET)

`links1_runs/s1.log`. `N = 1` colour with the U(1) generator, against the dense Jacobi diagonalisation of the spin form written from the formula (not `q8-mps`). Lowest three `Q = 0` levels, nine in all: worst difference `2.74×10⁻¹³` (bar `1×10⁻⁹`). `L = 8, x = 4, μ = 0`: `ΔW = 3.762750`, `M/g = 0.940688` (a small open chain, the finite-size excess over the banked `0.553`/`1/√π` is the box).

## S2: singlets (MET)

SU(2) `L = 6, 8, 10`, SU(3) `L = 6, 8`, `x ∈ {1, 4}`, `μ ∈ {0, 1}`: 20 cells, all PASS. Lowest four eigenstates of `W + λ C_tot`: `⟨C_tot⟩ ≤ 2.9×10⁻¹⁵` (bar `1×10⁻⁹`); `λ = 10` against `20`: eigenvalues differ by `≤ 5.8×10⁻¹²` (bar `1×10⁻⁸`); `‖[W, C_tot]ψ‖/‖ψ‖ ≤ 8.6×10⁻¹⁴` (bar `1×10⁻⁹`). Logs `s2_su2.log`, `s2_su3_*.log` (the SU(3) `L = 8` cells ran across three jobs after the first exceeded the 600 s window; the `x = 1` cells are in `s2_su3_L6_and_partial.log`). The open chain leaves total colour free, which is why the penalty is needed; the point of S2 is that the physical low states are exact singlets and independent of the penalty.

## S3: the string (MET)

Heavy dynamical quarks (`x = 1, μ = 40`), singlet static fundamental pair at `s₁ = 1`, `s₂ = 1 + r`.

| group | `L` | `r` | slope of `E(r)` | `C_F` | slope/`C_F` | worst step deviation | dim at largest `r` |
|---|---|---|---|---|---|---|---|
| SU(2) | 12 | 1..6 | 0.74999712 | 0.75 | 0.999996 | `3.8×10⁻⁶` | 2 962 080 |
| SU(3) | 8 | 1..5 | 1.33332829 | 1.33333 | 0.999996 | `3.8×10⁻⁶` | 2 346 120 |

Bars were every step within `1 %` and the slope within `0.5 %`; the reading is `4×10⁻⁶` off, the second-order pair-creation shift the stake bounded at `≲ 10⁻³`. The ratio of slopes is `1.777776` against `16/9 = 1.777778`. Casimir scaling is the non-abelian signature: the abelianised plant below gives `1/3` and `1/4` of it. The statement is the textbook one for 1+1D (the string tension of a fundamental charge is `(g²/2) C_F`); here the chain, with its fermions and its Fierz colour algebra, reproduces it with no input of `C_F` beyond the generators. Not staked, not run: the `μ = 2` screening context (string breaking), left for a later arm.

## S4 and S5: the mesons (UNRESOLVED by the rule; numbers as read)

`M/g = ΔW/(2√x)`, lightest singlet excitation above the singlet ground state, penalty `λ = 50`; singlet character of the three lowest states checked at `x = 4` (`Casimir ≤ 4.4×10⁻¹²`).

| group, `L`, `m/g` | `x = 4` | `x = 9` | `x = 16` | 3-point quad. extrapolation `(a g → 0)` | linear from the two finest | referee / staked | bar |
|---|---|---|---|---|---|---|---|
| SU(2), 12, 1.6 | 3.59925 | 3.61246 | 3.63737 | 3.785 | 3.712 | 3.5196(11) | `3.3436 – 3.6956` |
| SU(2), 12, 0.8 | 2.02328 | 2.05258 | 2.09937 | 2.368 | 2.240 | 1.9329(28) | `1.7783 – 2.0875` |
| SU(2), 12, 0.4 (not staked) | 1.21760 | 1.27190 | 1.37537 | 1.991 | 1.686 | 1.1180(56) | – |
| SU(3), 8, 1.6 | 3.78245 | 3.80231 | 3.84673 | 4.118 | 3.980 | 3.7238 (prediction) | `3.462 – 3.982` |

Finite size at `x = 4`: SU(2) `L = 10` against `12`: `3.60801` against `3.59925` (`0.24 %`) at `m/g = 1.6`, `2.03785` against `2.02328` (`0.72 %`) at `0.8`. The stake's VALID condition used `L = 14` (`11.8 M` states, an estimated several hours of 600 s windows), which was not run, and for SU(3) `L = 10` (`16 M` states), not run. By the stake's rule the arms are therefore UNRESOLVED, reported not graded; had they been valid, the extrapolated readings (`3.785`, `2.368`, `4.118`) lie outside every bar.

What the numbers say. At `x = 4` the SU(2) masses are `2.3 %`, `4.7 %`, `8.9 %` above the Bañuls et al. continuum values at `m/g = 1.6, 0.8, 0.4` (with `L = 10 → 12` still falling `0.2 – 0.7 %`), and below the nonrelativistic string estimate `3.653` at `m/g = 1.6`, as typed in the stake's expectations; the SU(3) value `3.782` is `1.6 %` above the Casimir-scaling prediction `3.724`, and `5.3 %` above the SU(2) value, the `C_F` ordering the nonrelativistic estimate gives (`3.865` against `3.653`). The masses rise with `x` on these boxes, and the extrapolation in `a g` from `x ≤ 16` (`a g ≥ 0.25`, `L a g ≤ 3`) is unstable (quadratic and linear differ by `2 – 30 %`): at `x ≤ 16` and `L ≤ 12` the chain is not yet in the continuum regime the paper reaches (`x ≥ 50`, `N` up to `200`). So the lightest-meson comparison is the one thing this campaign did not settle: the lattice value at `x = 4` is close to the referee and ordered correctly in `N`, the continuum value is out of reach of exact diagonalisation. The matrix-product-state version (the later campaign) is the instrument for it.

## Plants (all FIRE)

| plant | reading | bar | verdict |
|---|---|---|---|
| P1 abelianised colour-electric term, S2 | commutator `1.9 – 16` (SU(2)), `≥ 3.57` (SU(3)) | `≥ 1e−2` | FIRE at every cell |
| P1, S3 SU(2) (`L = 8`, `r = 1..4`) | slope/`C_F = 0.333332` | `≤ 0.40` | FIRE (abelian value `1/3`) |
| P1, S3 SU(3) (`L = 8`, `r = 1..3`) | slope/`C_F = 0.249999` | `≤ 0.30` | FIRE (abelian value `1/4`) |
| P2 exchange sign flipped, S2 | commutator `3.8 – 16` | `≥ 1e−2` | FIRE |
| P2, S3 SU(2) | slope/`C_F = −1.666669` | further than `5 %` from 1 | FIRE |
| P2, S3 SU(3) | slope/`C_F = −2.000002` | likewise | FIRE |
| P3 `N = 1` with no colour charge | ground energy differs from the U(1) chain by `2.0138` | `≥ 0.1` | FIRE |

The plant S3 cells use smaller `L`/`r` than the live S3 cells (a plant needs only the slope), stated here. Nothing in the frozen stake was changed after the first run; the one amendment (S5's arithmetic) is dated and committed before any run.

## Provenance and credit

Hamiltonian, units and the `x → ∞` extrapolation protocol: Bañuls, Cichy, Cirac, Jansen, Kühn (PRX 7, 041046, Eqs. 1–4, Table III), whose SU(2) masses are the referee; Kogut–Susskind for the lattice theory; 't Hooft for the large-N picture; the Casimir scaling of the 1+1D string is the textbook result the runs reproduce (a convergent finding, theirs). No SU(3) lattice continuum values exist in the papers read (Silvi et al. arXiv:1901.04403 is Casimir-truncated, Sala et al. is U(1) and SU(2)), so the SU(3) meson stays a prediction. Not done: `L = 14` (SU(2)) and `L = 10` (SU(3)) size checks, the `μ = 2` screening arm, and the `m = 0` massless point (gapless for one flavour).
