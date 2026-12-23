# Explorer "kinetic": the uniform walker gas from the exact two-body contact

Scratch: `conformance/unify/reader_explore/kinetic/`. Nothing in the worktree was written (`git status --short` empty after the runs). Every number below was printed by a script in that directory in this session (output files `out_*.txt`, `out_*.json`), or is quoted with its path.

## 0. Headline

1. Rate constant of the record's contact (theta = pi/24, q = -1/3, PAIR_B six pulses), two labelled walkers on the cell sublattice, spins and momenta maximally mixed, twist-averaged total momentum: one beat `gamma_out = 0.05538 +- 0.00017 cells^3/beat = 0.01846 cells^3/frame` (L = 12, 16, 20, 24 pooled; converged in L from L = 12); stationary from beat 4 at L = 24: `0.0214` (seed 777) and `0.0217` (seed 4242) `cells^3/frame`.
2. Under a named closure (molecular chaos + first Chapman-Enskog approximation) `nu = 2.06/n cells^2/frame`, `D_self = 3.10/n`, sound-like speed `0.2569 cells/frame`, `nu/c_s = 8.0/n cells`, Schmidt-like ratio `0.66` (stationary constants; one-beat constants: 2.40/n, 3.50/n, 9.35/n, 0.69).
3. That `nu` is not a hydrodynamic coefficient: the same contact relaxes the zone-folded total momentum at `gamma_P = 0.88 gamma_eta` (64 % of the scattered weight is Umklapp). The uniform walker gas has number diffusion and no Navier-Stokes window at any density. No tier reads both water's `nu` and water's sound: the sound-like speed is `7.7e7 m/s` at every tier, 52,004 times water's.

## 1. The kernel is driven correctly (item 1)

`k1_reproduce.mjs`, `k3_record.mjs` (own hosts; `kernel_contact_simd.wasm`, 13,807 B, sha256 `a426bb25...b3f1`).

| read, regime | this session | record |
|---|---|---|
| largest 2x2 spin minor, full mode L = 4, product state at coincidence, one beat | 0.021807283568078147 | 0.021807283568078147 (`conformance/unify/rca_gauge_cone1/contact.out`) |
| same with theta = 0 | 0 | 0 |
| relative mode, K = (4pi/L, 0, -4pi/L), record's seed: forward then inverse, L = 6, 12, 18, 24 | 6.9735e-17, 3.4564e-17, 2.7014e-17, 1.1309e-17 | equal to every printed digit |
| squared-norm change, same four boxes | 2.4425e-15, 7.4385e-15, 8.8818e-16, 9.7700e-15 | equal to every printed digit |
| full L = 3, record's links: omit contact; omit links | 0.00501485329794265; 0.03932012491277671 | equal |
| loss of the uniform mode, K = 0, kappa = 0, lane 00, even class, L = 12 (216 cells), one and two beats | 0.0001175379090936346; 0.0002851335857727566 | 0.00011753790909307948; 0.0002851335857718684 (`uniform.out`, run there on the walkers kernel) |

Conventions verified by run (`k3_debug.mjs`): a relative plane wave `exp(i kappa.r)` at total `K` evolves under theta = 0 as `U(K/2 + kappa) (x) U(K/2 - kappa)` with walker 0 the high lane bit, to 1.4e-15 (the three other sign and order choices differ by 1.18 to 1.45).

## 2. The free walk (item 2)

`k2_free.mjs`, `walk.mjs`. Momentum `k` in radians per kernel site (half cell); `p = 2k` in radians per cell.

- `fd_beat` (`kernel_relational_simd.wasm`, `fd_init(L, 1, theta = 0, q = -1/3, mix = 0)`) on plane waves, L = 6, 12, 24, eight momenta each, against the product of the 15 hop matrices `exp(-i w k_a sigma_a)`: worst component difference 2.6e-15.
- `cos w = cos p1 cos p2 cos p3` is **per frame**, `p` per cell, `w` per frame: `|Tr U_frame / 2 - cos p1 cos p2 cos p3| <= 1.7e-16` for each of the three frames at those momenta. (Hand algebra for frame 0 gives the same identity.)
- The beat is **not** a frame cubed: the three frames have the same spectrum and different axes. `|cos 3w - Tr U_beat / 2|` reaches 1.156 on those momenta. Beat phase against `3w`: equal on an axis (p = (0.3, 0, 0): -2e-16), -3.3e-4 at (0.3, 0.3, 0), -1.7e-3 at (0.3, 0.3, 0.3), -0.29 at (1, 0.7, 0.4), -0.22 at (2, 1, 0.5). The long-time drift of a walker is the beat's: `v = (1/3) dOmega/dp` cells per frame.
- Uniform state over the zone (`p` uniform on `(-pi, pi]^3`, both bands, nothing put in), midpoint grids N = 24, 48, 96:

| quantity | frame formula | beat quasi-energy |
|---|---|---|
| `<v^2>` (cells/frame)^2 | 0.473832, 0.473842, 0.473842 | 0.199170, 0.198151, 0.197995 |
| `sqrt(<v^2>/3)` cells/frame | 0.39743 | 0.25690 (N = 96) |
| rms speed; mean speed (N = 96) | | 0.44497; 0.40981 |
| `<v_a v_b>` (N = 96) | | 0.065998 on the diagonal, -2.8e-19 off it |

  26 % of the zone moves at 0.30 to 0.35 cells/frame (N = 96 histogram). Light (`p -> 0`) is 1 cell/frame.
- Other zone moments used below (N = 96): `<p_x^2> = 3.28951` (exact `pi^2/3 = 3.28987`), `<p_a^2 v_b^2> = 0.141192` for all six `a != b`, `<v_x^2 v_y^2> = 0.003610`.
- **Sound-like speed, and what it is.** `c_s = sqrt(<v^2>/3) = 0.2569 cells/frame` is the telegraph speed of the first two moments of the kinetic equation (density and number current). It is not a thermodynamic sound speed: at the uniform state the two bands carry `+v` and `-v` at the same `p`, so `<p.v>` over both bands is zero (one band alone: -0.0011, -0.0018, -0.0020 at N = 24, 48, 96, not converged), and no `dP/d rho` exists. Dead end, section 7.

## 3. The collision (item 3)

`k3_collide.mjs`, `k3b_fixedk.mjs`, `k3c_multibeat.mjs`. Regime of every row: `kernel_contact_simd.wasm`, relative mode, theta = pi/24, q = -1/3, six PAIR_B pulses a beat; both walkers on the cell sublattice (relative coordinate even: M = L/2 cells a side, one partner in M^3 cells; the odd classes never meet, measured leak 0); labelled walkers, no symmetrisation; initial state a relative plane wave `kappa` on the grid `(2pi/L) Z_M^3` at total momentum `K` uniform random in `[0, 2pi)^3` (the kernel's twisted sector), each walker in a band eigenstate of its own free beat, the four band pairs averaged (= maximally mixed spins); LCG seed 777 unless stated. Free control (theta = 0): the plane wave stays, error 9e-16.

Out-scattering: `P_out = 1 - (weight left at kappa, any spin)`. `gamma = P_out x cells` per beat, divided by 3 per frame. Transport weights per scattered final state (relative momentum, band pair), from the band velocities `v = +- (1/3) dOmega/dp` and the zone-folded momenta `p`:
- `gamma_v = <|Delta v_1|^2> / (2 <v^2>)` (tagged velocity, self-diffusion);
- `gamma_J = <|Delta (v_1 + v_2)|^2> / (4 <v^2>)` (total number current);
- `gamma_P = <(Delta (p_1 + p_2)_a)^2> / (4 <p_a^2>)` (zone-folded total momentum; the change is 0 or +-2pi: Umklapp);
- `gamma_eta = <(Delta (p_a v_b)_1+2)^2> / (4 <p_a^2 v_b^2>)`, `a != b` (off-diagonal kinetic stress); "normal" keeps only final states with no Umklapp on any axis.

One beat (cells^3 per frame except column 4):

| L | cells | states | `P_out x cells`, per beat | `gamma_out` | `gamma_v` | `gamma_J` | `gamma_P` | `gamma_eta` | `gamma_eta` normal | Umklapp share | band-change share |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 6 | 27 | 3200 | 0.05588 +- 0.00028 | 0.01863 | 0.01922 | 0.01621 | 0.01475 | 0.01708 | 0.00617 | 0.607 | 0.723 |
| 8 | 64 | 3200 | 0.05377 +- 0.00035 | 0.01792 | 0.01788 | 0.01467 | 0.01826 | 0.01545 | 0.00392 | 0.718 | 0.732 |
| 12 | 216 | 3200 | 0.05508 +- 0.00025 | 0.01836 | 0.01804 | 0.01616 | 0.01736 | 0.01740 | 0.00501 | 0.681 | 0.739 |
| 16 | 512 | 1600 | 0.05560 +- 0.00034 | 0.01853 | 0.01883 | 0.01739 | 0.01623 | 0.01803 | 0.00584 | 0.641 | 0.739 |
| 20 | 1000 | 960 | 0.05574 +- 0.00042 | 0.01858 | 0.01990 | 0.01760 | 0.01666 | 0.01773 | 0.00566 | 0.647 | 0.739 |
| 24 | 1728 | 640 | 0.05562 +- 0.00055 | 0.01854 | 0.01886 | 0.01705 | 0.01621 | 0.01787 | 0.00578 | 0.637 | 0.738 |

- **Convergence in L, one beat: yes.** L = 12 to 24 pooled: `0.05538 +- 0.00017 cells^3/beat = 0.01846 cells^3/frame`. L = 8 sits 3.7 standard errors below L = 16. Reason for L >= 12 (a count on the hop table, `out_derived.txt`): between the first and the last pulse of a beat the relative coordinate moves at most 10, 10, 6 sites on x, y, z, so no path wraps a box of 12 or more within one beat.
- Standard errors are printed for `P_out` only. The weighted constants differ between two seeds at L = 24, one beat, by 1 to 2.6 % (seed 777 / seed 4242: v 0.018864 / 0.018683, J 0.017050 / 0.016695, P 0.016215 / 0.016459, eta 0.017875 / 0.018332).
- **A walker at a fixed momentum** (`k3b_fixedk.mjs`, L = 12, every one of the 216 partner momenta, four lane states, one beat), `P_out x cells`: p = (0,0,0) 0.05641; (pi/2,0,0) 0.05567; (pi,0,0) 0.05397; (pi/2,pi/2,0) 0.05575; (pi/2,pi/2,pi/2) 0.05483; (1,0.7,0.4) 0.05508; (2,1,0.5) 0.05628; (3,2,1) 0.05521; (0.3,0.3,0.3) 0.05558; (pi,pi,pi) 0.05334. Range over single partners 0.042 to 0.069. Over these ten momenta the one-beat rate stays within -3.4 % and +2.2 % of its mean 0.05521.
- **Closed form it sits beside** (`k4_closure.mjs`): six pulses added incoherently on maximally mixed spins, `6 x (1/4) Tr|C - 1|^2 = 0.054143 cells^3/beat`; the kernel's one beat at L = 24 is 1.0274 times that. The 2.7 % is not derived here.
- **More beats, coherence kept** (cumulative `P_out x cells`; increments per beat):
  - L = 6: 0.0559, 0.0653, 0.0788, 0.0871; L = 8: 0.0538, 0.0578, 0.0885, 0.0911: superlinear, the small boxes recur (the lead's fact 3).
  - L = 12: 0.0551, 0.0570, 0.0649, 0.0662; L = 16: 0.0556, 0.0577, 0.0646, 0.0657; L = 20: 0.0557, 0.0578, 0.0631, 0.0640.
  - L = 24, seed 777, 640 states: 0.0556, 0.0575, 0.0629, 0.0640, 0.0642, 0.0642, 0.0644, 0.0645; seed 4242, 448 states: 0.0559, 0.0586, 0.0642, 0.0649, 0.0650, 0.0650, 0.0651, 0.0651.
  - Cumulative at beat 4 agrees from L = 12: 0.2431 +- 0.0013, 0.2436 +- 0.0018, 0.2406 +- 0.0023, 0.2401 +- 0.0029 (L = 12, 16, 20, 24).
  - **A stationary rate exists from beat 4** at L = 24: `0.06431 cells^3/beat = 0.02144 cells^3/frame` (seed 777, beats 4 to 8); 1.156 and 1.164 times the one-beat rate on the two seeds. A wrap of the L = 24 box is possible from beat 2; no box larger than 24 exists in the kernel to confirm beats 5 to 8 against (section 8).
  - The scattered weight moves onto the quasi-energy shell: share within pi/8 of `E_1' + E_2' = E_1 + E_2 (mod 2pi)` at beats 1 to 8: 0.144, 0.277, 0.391, 0.495, 0.588, 0.670, 0.738, 0.794 (seed 4242). At beat 1 the weight is nearly flat in the mismatch (eight bins of pi/8: 0.1425, 0.1322, 0.1208, 0.1134, 0.1144, 0.1204, 0.1256, 0.1307); the first bin is 1.140 of flat, beside the measured ratio 1.16. A golden-rule reading fits; it is not derived here.
- Stationary window, beats 4 to 8, L = 24, seed 4242, cells^3 per frame: `gamma_out 0.021684, gamma_v 0.021280, gamma_J 0.018053, gamma_P 0.018294, gamma_eta 0.020881, gamma_eta normal 0.007125`. Ratios to `gamma_out`: 0.981, 0.833, 0.844, 0.963, 0.329. Umklapp share 0.62 to 0.64 at every beat.

Reading: the on-site contact scatters to every relative momentum; every transport weight is within 17 % of the plain out-rate. Neither the walkers' total velocity nor their zone-folded total momentum survives a collision.

## 4. The closure (item 4)

**Closure, named:** molecular chaos (successive pair collisions independent, three-walker coincidences dropped) and the first Chapman-Enskog approximation (one trial moment per coefficient: `v` for self-diffusion, `p_a v_b` for the stress) of the linearised collision operator whose pair transition weights are the kernel's. It is a closure, not a kernel read of a gas. Formulas: `nu = <p_a^2 v_b^2> / (<p_a^2> n gamma_eta)`, `D_self = <v^2> / (3 n gamma_v)`, mean free path `v_rms / (n gamma_out)`, `n` in walkers per cell.

| constants | `n nu` | `n D_self` | `n x` mean free path (cells) | `n nu / c_s` (cells) | `nu / D_self` |
|---|---|---|---|---|---|
| one beat (coherence dropped each beat), L = 24 | 2.4010 | 3.4987 | 23.998 | 9.346 | 0.686 |
| stationary (beats 4 to 8), L = 24 | 2.0553 | 3.1014 | 20.520 | 8.000 | 0.663 |

With the lattice-gas form `nu = c_s^2 / (n gamma_eta)` instead: `n nu` = 3.6923 and 3.1606, ratio to `D_self` 1.055 and 1.019. The two forms differ because lattice momentum and velocity are different variables on this walk.

Stationary constants, by density (`k4_closure.mjs`):

| n per cell | `nu` cells^2/frame | `D_self` | `nu/c_s` cells | mean free path cells | mean free time frames | `(nu/c_s)` / spacing |
|---|---|---|---|---|---|---|
| 1/72 | 147.98 | 223.30 | 576.0 | 1477 | 3320 | 138.5 |
| 1/8 | 16.44 | 24.81 | 64.0 | 164.2 | 368.9 | 32.0 |
| 1 | 2.055 | 3.101 | 8.00 | 20.52 | 46.1 | 8.00 |
| 3 | 0.685 | 1.034 | 2.667 | 6.84 | 15.4 | 3.85 |

- `c_s = 0.2569 cells/frame` at every density (the closure has no density dependence in it).
- Water's `nu / (c_s a) = 2.2` (BRIEF N6) would need `n = 6.93` per cell (8.76 with one-beat constants): above the cell's three.
- Validity: the stationary rate takes four beats (12 frames) to form; the mean free time is 46 frames at n = 1 and 15.4 at n = 3. At n = 3 the closure is at its edge, and three walkers in a cell meet a term the pair rule does not fix (paper IV Prop 3.1).
- Schmidt-like ratio 0.66 to 1.06 at every density. Water: 435 to 500 (BRIEF N6; 501 with D = 2.0e-9). The FHP record: 0.108.

## 5. The reader (item 5), and the attack on N3

Units used: cell 1.794e-35 m, frame 5.98e-44 s (BRIEF), so `cell x c = 5.382e-27 m^2/s`; water 20 C: `nu = 1.003e-6 m^2/s`, `c_s = 1482 m/s`, `nu/c_s = 6.768e-10 m`.

**(a) Tier reader (Ruling 2.37 kept: cell and frame grow together).** `nu` reads as water's at tier `j = 41.83 + log_3 n` (stationary; 41.69 with one-beat constants): n = 1/72: 37.94; 1/8: 39.94; 1: 41.83 (cell 1.63e-15 m); 3: 42.83 (cell 4.88e-15 m). On whole tiers (`k5_tiers.mjs`, stationary): tier 38 (cell 2.42e-17 m) at n = 0.0149; 39 at 0.0447; 40 at 0.134; 41 (6.54e-16 m) at 0.402; 42 (1.96e-15 m, frame 6.54e-24 s) at n = 1.207; tier 43 would need 3.62, above three. Every one of these is the same gas: mean free path 3.34e-14 m, i.e. `nu = 0.100 x (mean free path) x c`. At tier 42 the gas holds 1.6e44 walkers per m^3 (water: 3.34e28 molecules per m^3) and its sound-like speed is 7.707e7 m/s, 52,004 times water's. **No tier reads both numbers.**

**(b) Similarity reader (N3 as written: cell `a` and tick `t` free).** `a = (nu_w/c_w) / (nu_lat/c_lat)`, `t = a c_lat / c_w`. Stationary constants: n = 1: `a = 8.46e-11 m`, `t = 1.47e-14 s`; n = 3: `a = 2.54e-10 m`, `t = 4.40e-14 s`; n = 1/72: `a = 1.18e-12 m`, `t = 2.04e-16 s`. `a/t = 5769 m/s` at every density. As a tier, `a` is 51.71 (n = 1), 52.71 (n = 3): not a whole tier. One tick is 52,004 frames of that tier.

**What the statement derives.** From the kernel's exact pair contact and the closure: the lattice numbers `n nu = 2.06`, `n D = 3.10`, `c_s = 0.2569`, hence `nu/c_s = 8.0/n` cells and a Schmidt-like ratio 0.66. **What it does not derive:** water's `nu` (it is the number that fixes the reader); the density `n` (free up to three; each `n` picks another reader); the reader; H2O; a liquid. `nu` falls as `1/n`: a dilute gas. In (b) the reader's own light, one cell a tick, is 5769 m/s: the similarity reader contradicts the walk's clock by 52,004. Reading once in 52,004 frames does not slow a wave.

**What breaks N3 (in order of severity).**
1. **No conserved momentum, so no viscosity to match.** In the closure a shear mode decays as `Gamma(q) = n gamma_P + nu q^2`. The viscous term beats the `q = 0` loss only for `q > 0.094 n` per cell; hydrodynamics needs `q << 1 / (mean free path) = 0.049 n` per cell. The ratio is 1.94 (1.97 one-beat): the Navier-Stokes window is empty at every density. `Gamma(q)/q^2` (BRIEF N1) diverges as `q -> 0`. Only a third of the stress relaxation is by momentum-keeping collisions (`gamma_eta` normal / `gamma_eta` = 0.34).
2. **No hydrodynamic sound.** The number current is not conserved either (`gamma_J = 0.83 gamma_out`). The density mode obeys `w^2 + i w n gamma_J - c_s^2 q^2 = 0`: it propagates only for wavelengths under `179/n` cells (8.7 mean free paths) and is diffusive beyond, `D_density = c_s^2 / (n gamma_J) = 3.66/n cells^2/frame`. An incompressible reader needs sound that is fast and present; here it is absent at long wavelength, and where it exists it runs at 0.26 of light.
3. **Mach.** Low-Mach flow is possible in lattice units (`u << 0.257` cells/frame), as in any lattice gas. Matching water's sound at a tier is not: factor 52,004.
4. **Schmidt.** 0.66 against 435 to 500. Dimensionless; no cell or tick changes it.
5. **Nothing to kick.** The uniform state is the maximally mixed state, `rho = 1/dim`. It is unchanged by every unitary, a link kick included, and `Tr(rho [A, B]) = 0`: zero linear response (one line of algebra, not a run). A shear mode on "nothing put in" must be put in.

## 6. For which reader is that water's? (the question, answered)

- A tier reader near tier 42 (cell 2 fm) at about 1.2 walkers a cell reads the number `1.0e-6 m^2/s` from the closure. It is water's `nu` by one equation in two unknowns (`j`, `n`), on a gas whose mean free path is 33 fm, whose sound-like speed is 0.26 c, and whose momentum is not conserved. It is water's in no other respect.
- A reader that drops pair coherence every beat reads `gamma_out = 0.0185`; one that keeps it reads `0.0214 to 0.0217 cells^3/frame` from beat 4. That 16 % is the only reader dependence found here.

## 7. Dead ends

- A sound speed from an equation of state at the uniform state: `<p.v>` over the two bands is zero and the one-band value does not converge on N <= 96; no pressure derivative exists. Replaced by the telegraph speed, with that name.
- "Beat = frame cubed": false by up to 1.156 in the cosine (section 2). A gas velocity from `cos w = cos p1 cos p2 cos p3` alone overstates `<v^2>` by 2.39 (0.4738 against 0.1980).
- A rate from L = 6 or 8 beyond one beat: increments grow 0.056 to 0.087 and 0.054 to 0.091 over four beats; recurrence, no rate.
- Pairs with odd total grid index in the untwisted box: the relative mode cannot hold them (the relative field is periodic); replaced by the twist average over `K`.

## 8. Owed, and what a kernel tier needs

Owed: (i) the same read with `q = 0` and `q = 2/3`, and theta other than pi/24 (not run); (ii) beats 9 and beyond, and a box over L = 24, to confirm the stationary window; (iii) standard errors on the weighted constants; (iv) the 2.7 % over six incoherent pulses and the 1.16 stationary ratio as derivations; (v) the rate for states held near the zone centre (cold start), where Umklapp could weaken: not run, and the lower band is open to scattering there; (vi) three walkers at a cell (density corrections; Prop 3.1); (vii) any statement about a gas beyond the closure: a finite-density stationary state is owed on the record (A11, campaign 44).

A new kernel tier needs: a momentum-space projection of the pair field on the even class (the host transforms 8 L^3 doubles per read now); the free beat's band data `Omega(k)`, axis and `dOmega/dk` as exports (host algebra here, checked against `fd_beat` to 2.6e-15); relative mode over L = 24 (48 or more) and on the even class only (7/8 of the pair field is unused); a twisted relative boundary; a per-beat read of the zone-folded momentum change and of `p_a v_b` (the Umklapp and stress counters of section 3); the PAIR_A schedule in `pair_*` (PAIR_B is compiled in); three or more walkers with the same momentum-resolved read.

## 9. Files

`walk.mjs` (hop algebra), `k1_reproduce.mjs`, `k2_free.mjs`, `k3_record.mjs`, `k3_debug.mjs`, `k3_collide.mjs`, `k3b_fixedk.mjs`, `k3c_multibeat.mjs`, `k4_closure.mjs`, `k5_tiers.mjs`; outputs `out_k1.txt`, `out_k2.txt`, `out_k3_record.txt`, `out_k3_L{6,8,12,16,20,24}.json`, `out_k3b_L12.txt`, `out_k3c_L24.txt`, `out_k4.txt`, `out_k5.txt`, `out_derived.txt`. Longest run 74 s, one thread, `nice -n 19`.
