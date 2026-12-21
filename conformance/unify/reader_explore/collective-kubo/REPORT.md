# collective-kubo: what transverse response the family computes, and whether a Kubo viscosity is readable from it

Explorer report for the session lead. Nothing in the worktree was written. Every number below was printed by a script in
`conformance/unify/reader_explore/collective-kubo/` in this session, or is quoted from a repository file with its path.
All runs: Node v22.23.5, `nice -n 19 taskset -c 0-1`, workers <= 2, pinned binaries
`kernel_collective_simd.wasm` sha256 `5c09dbb3...4bdd`, `kernel_walkers_simd.wasm` `474fa987...1583`, `kernel_contact_simd.wasm` `a426bb25...b3f1` (hashed here, equal to the hosts' pins).
Regime of every kernel number unless a line says otherwise: `theta = pi/24`, `q = -1/3` (host defaults), initial state = every label in the uniform spatial mode, spins up along z (the state of every committed read), kernel site = half cell, beat = 15 hops = 3 frames, a label moves 6 sites per axis per beat.

## 0. Answer in four lines

1. The family computes one finite-density transverse object: the second derivative of the evolution in a static link `A_axis = s cos(2 pi x_b / L)` on every label (`channels.mjs current`, exact tensor; `collective.mjs transverseReturn`, occupation recursion; the two agree to 5.6e-12 at N=3, L=4, one beat, run here). It is the time-summed correlator of the **velocity (spin) current** `J = sum_j w sigma_a^(j) cos(q x_b^(j))` at the one wave vector `q = 2 pi / L`, on a pure non-stationary product state, for N <= 3 labels (N <= 5 at L=2).
2. A Kubo shear viscosity is **not readable** from it. Five things are missing, each checked below: the operator (momentum flux `k_a sigma_b`, not `sigma_a`), the state (the aligned uniform state has every label at k = 0: momentum density and stress annihilate it), time resolution (the hosts return sums over the window), the order of limits (one q per box, q >= 0.2618 rad/site), and a collision-dominated regime (the measured loss puts the mean free path at 1.4e3 to 3.9e3 sites at density 1/72 against a largest box of 24).
3. What is readable now: a contact-added loss of the transverse velocity-current correlator, exactly proportional to the number of partners. Read here host-side on the exact tensor: `-ln R(t) = kappa(t) * t * (N-1)/L^3` with `kappa = 0.11 to 0.16 site^3/beat` at beat 1 (L = 3 to 12, current along x, wave vector along y), rising to 0.29 to 0.32 by beats 11 to 16 on L = 3, 4, 6, and nearly flat (0.112 to 0.128 over beats 1 to 6) on L = 12. It depends on orientation and its sign flips for the pair (y, z) in the first beats. It is a collisionless (Knudsen) damping, not `nu q^2`.
4. Bridges C10 to C12 ask the kernel for "Coarse-grained stress and its response". A new tier can supply, each with a bit-for-bit or 1e-12 reference in the existing pinned tensors: a beat-resolved transverse correlator of a named one-body operator (velocity current, lattice momentum density, kinetic stress `k_a sigma_b`), its response part (the imaginary part), and its block sum over a tier cell. It cannot supply the stationary state (A11) or the metric evolution ("The matter kernel alone supplies no metric evolution").

## 1. Hosts run, one number of each record reproduced

Script `reproduce.mjs`, output `reproduce.out` (20.0 s). Every line equals the committed record to the last printed digit (`diff: 0`).

| host | call (regime) | printed here | record (file) |
|---|---|---|---|
| `collective` | N=3, L=6, beats=2, axis=1, source=0.013, rank=2 (complete) | error against `sample` 1.1368683772161603e-13, dim 2970, mass[0] 0.9897266267489815 | same, `conformance/unify/rca_gauge_cone1/collective.out` line 3 |
| `pairReturn` | N=3, L=12, depth=1, one beat | delta 3.2025316158978967e-6, dim 2600, 3.25 MiB, norms[0] 0.12998738111876146 | same, `rca_gauge_cone1/pair_return.out` bench line |
| `transverseReturn` | N=2, L=6, 12, 18, 24, one beat, axis 0, transverse 1 | tangentNorm2 1.0008368192282722, 13.927636838109775, 23.80793370774066, 28.58014124283725 | same, `collective.out` last four lines |
| `addedReturn` against `addition`; `transverseReturn` against `current` | N=2, L=4, beats=2, k=0.17 | additionError 2.731148640577885e-14, linkError 9.783840404509192e-16 | same, `collective.out` axis-0 line |
| `cluster` (the clusters response) | L=6, populations [3], order 3, one beat | ok true, tail 0, estimate z 0.9996334997395512, dz/dA(y) 11.992524510463012, d2 -143.89904851662976 | same, `rca_gauge_cone1/clusters.out` bench L=6 |
| `addition` | N=2, L=4, k=0, beats 1, 2 | [0.9994601014048744, 0.0027178032107502375], [0.9978508830675852, 0.005384800258866374] | same, `rca_gauge_cone1/channels.out` |
| `current` | N=2, L=4, one beat, axis pairs (0,1), (1,2), (2,0) | tangentNorm2 3.9973086987878768, 4.014111093577957, 4.00015553072989; survival 0.9994674678732868 | same, `channels.out` |
| `boxes` | N/L^3 = 1/72, L = 12, 18, 24, one beat | rank 1 bound 1.108605, 1.235935, 1.268063; depth 1 bound 0.110938, 0.121210, 0.123791; all `ok:false` | same, `collective.out`, `pair_return.out` |

### Where the truncation bounds pass and fail (gate 1e-6, one beat, tagged uniform-link response, nine components)

Script `bounds.mjs` parts A, B, C; outputs `boundsA.out`, `boundsB.out`, `boundsC.out`. N grid {1,2,3,4,5,6,8,12,16,24,48,96,192}. Density = N/L^3 labels per site^3. Part B timed out at 115 s after the rank-2 rows and depth-2 at L = 12, 24; depth 2 at L >= 48 was not run.

| host and cut | box | passes (largest N on the grid; density) | first failure (N; density; largest bound) |
|---|---|---|---|
| `boxes` rank 0 | every L from 4 to 384 | N = 1 only | N = 2; e.g. L=24: 1.45e-4, bound 2.27e-2; L=384: 3.53e-8, bound 5.55e-6 |
| `boxes` rank 1 | L = 4 to 24 | N <= 2 (L=4: 3.13e-2; L=12: 1.16e-3; L=24: 1.45e-4) | N = 3 (L=4: 0.396; L=12: 3.34e-3; L=24: 5.21e-5) |
| `boxes` rank 1 | L = 48 | N <= 3 (2.71e-5) | N = 4 (3.62e-5; 2.44e-6) |
| `boxes` rank 1 | L = 96 | N <= 12 (1.36e-5) | N = 16 (1.81e-5; 1.34e-6) |
| `boxes` rank 1 | L = 192 | N <= 96 (1.36e-5) | N = 192 (2.71e-5; 3.61e-6) |
| `boxes` rank 1 | L = 384 | all N <= 192 (3.39e-6; bound 5.64e-8) | none on the grid |
| `boxes` depth 1 | L = 4 to 24 | N <= 2 | N = 3 (L=4: 0.272; L=12: 5.60e-4; L=24: 8.76e-6) |
| `boxes` depth 1 | L = 48 | N <= 5 (4.52e-5) | N = 6 (5.43e-5; 1.37e-6) |
| `boxes` depth 1 | L = 96 | N <= 24 (2.71e-5) | N = 48 (5.43e-5; 2.31e-6) |
| `boxes` depth 1 | L = 192, 384 | all N <= 192 (2.71e-5 at L=192, bound 6.05e-7) | none on the grid |
| `boxes` rank 2, limit 20 | L = 6 | N <= 3 (1.39e-2 = 1/72) | N = 4 (1.85e-2; 3.13e-3) |
| `boxes` rank 5, limit 6 | L = 4 | N <= 6 (9.38e-2), complete sectors | N = 8 (0.125; 3.43e-3) |
| `boxes` rank 2, limit 3 | L = 12, 24, 48 | N <= 3 (1.74e-3, 2.17e-4, 2.71e-5) | N = 4 (0.281, 5.49e-4, 1.07e-6) |
| `boxes` rank 2, limit 3 | L = 96 | N <= 16 (1.81e-5) | N = 24 (2.71e-5; 3.70e-6) |
| `boxes` rank 2, limit 3 | L = 192 | N <= 96 (1.36e-5) | N = 192 (2.71e-5; 4.66e-6) |
| `boxes` rank 2, limit 3 | L = 384 | all N <= 192 (3.39e-6; bound 9.13e-9) | none on the grid |
| `boxes` depth 2, limit 3 | L = 12, 24 | N <= 3 | N = 4 (0.281, 5.49e-4): the same numbers as rank 2 |
| `cluster` order 3 (exact tensor) | L = 6, 12, 24 | N <= 3 (1.39e-2, 1.74e-3, 2.17e-4) | N = 4 at L=12: 0.562; at L=24: 1.10e-3 |
| `cluster` order 4 | L = 6 | N = 4 (1.85e-2; 42.9 MiB) | N = 5: 6.99e-2 |
| `cluster` order 3 | L = 96 | N <= 8 (9.04e-6; bound 1.47e-7) | N = 16 (1.81e-5; 1.90e-6) |

Reading: a bound passes when the sampled conditional sectors are complete (every label of the tag's parity class inside its one-beat causal box of side 12 is kept exactly) or when the probability of one more such label, times 144, is under 1e-6. On boxes of side 48 and more the ceiling is a density of 1.4e-5 to 4.5e-5 per site^3, which is 0.003 to 0.01 same-class labels per causal box. At the record density 1/72 only L = 6, N = 3 passes (the record says the same: `RCA_COLLECTIVE1_RESULTS.md`, `RCA_PAIR_RETURN1_RESULTS.md`, `RCA_CAUSAL_RESULTS.md`). These bounds "concern the uniform tagged source only" (`RCA_COLLECTIVE1_RESULTS.md:108`): **no truncation bound exists for the transverse probe**, which runs on complete sectors only.

Sizes the two transverse hosts accept (complete sectors, no bound needed), from `boundsC.out`:
- `transverseReturn`: N=2 for even L from 4 to 24 (L=26 refused: "transverse probe requires complete full-momentum sectors, 4 <= L and dimension <= 60000"); N=3 at L=4 only (L=6 refused); N=4 at L=4 refused ("collective basis exceeds construction budget").
- `current` (exact tensor with jets, full coordinates, default 1024 MiB): N=2 to L=10 (384.1 MiB; L=12 needs 1118.9 MiB and `current` passes no budget), N=3 at L<=4 (207 MiB; L=5 needs 1452 MiB), N=4 at L<=3 (794.6 MiB, not run), N=5 at L=2 (110.1 MiB), N=6 at L=2 needs 1551 MiB.

## 2. What `channels.mjs current` returns, exactly

Code read: `engine/kernel/channels.mjs:39-60`, `engine/kernel/walkers.mjs:147,186-198`, `engine/kernel/src_contact_simd/walkers.wat:73-106` (`nw_jet`).
With `transverse = b`, after every hop of label j along `axis = a` of weight w (1 or 2) the kernel multiplies by `exp(i s w cos(2 pi x_b^(j)/L) sigma_a^(j))`, for all labels, and carries the first and second s-derivative at s = 0 with the state.

Write `J_h = w_h sum_j sigma_a^(j) cos(q x_b^(j))`, `q = 2 pi / L`, for each hop h along a (5 hops, total weight 6, per beat), and `J_h^H` for its Heisenberg form under the full beat (contacts included). `J_h = (J_a(q b^) + J_a(-q b^))/2` with `J_a(k) = sum_j w sigma_a^(j) exp(i k x^(j))`: the velocity current (the hop displaces a label by `w sigma_a`), transverse because a is perpendicular to b. Then, on `psi_0`:

- `first = (psi, psi') = i <sum_h J_h^H>`: the time-summed mean current. Zero by translation invariance (printed: |first| <= 2.5e-14 on every run).
- `tangentNorm2 = (psi', psi') = sum_{h,h'} <J_h^H J_h'^H> = sum_{h,h'} (1/2)<{J_h^H, J_h'^H}>`: the **symmetrised transverse current-current correlator at wave vector 2 pi/L, summed over the square of hop times of the first t beats**. A fluctuation, not a rate; not normalised by N or by volume. For L > 2 the state has total momentum zero, so only the pairs (q, -q) survive: `tangentNorm2 = (1/4) sum_{h,h'} [<J_q(h) J_-q(h')> + <J_-q(h) J_q(h')>]` with `J_q(h) = w_h sum_j sigma_a^(j) exp(i q x_b^(j))` in the Heisenberg picture.
- `second = (psi, psi'') = -<T (sum_h J_h^H)^2>` (time-ordered). `Re second = -tangentNorm2` identically, so `normHessian = 2 (Re second + tangentNorm2) = d^2/ds^2 <psi|psi> = 0`: a unitarity check, no physics (printed: |normHessian| <= 1.0e-9 on every `current` run, the largest at N=5, L=2, four beats; <= 5.2e-11 for N <= 3; <= 6.4e-12 on every `transverseReturn` run).
- `Im second = sum_{h > h'} i<[J_h^H, J_h'^H]>`: the **retarded (Kubo) current-current response summed over the triangle h > h'**. It is the time integral over the window of the current induced by a static transverse vector potential switched on at beat 0, per unit s.
- `survival = |<psi_0|psi_t>|^2`: return probability of the aligned uniform state; it does not involve the link.

Checks run here (`transverse.mjs`, outputs `transverse1.out`, `transverse3.out`):
- Free value. For one label `tangentNorm2 = (1/2)|sum_h w_h exp(i q W_h)|^2`, `W_h` = transverse weight travelled before hop h. Kernel against this formula at one label, beats 1 to 4: L=4: 2, 0, 2, 0 (kernel 2.000000, 1.3e-31, 2.000000, 6.5e-31); L=6: 0.5, 2, 4.5; L=3: 4.5, 18, 40.5, 72: equal to all printed digits. L=2: kernel 4, 16, 36, 64, twice the formula, because `cos^2(pi x) = 1` and +q equals -q there.
- `Im second` at one label: |value| <= 5.1e-16 (L=4, beats 1 to 4, three axis pairs). The free response part is zero; every nonzero `Im second` is made by the contact.
- The free transverse velocity correlator does not decay. Beat-stroboscopic free correlator (my host-side read, `corr.mjs f`, theta = 0, N=2, L=4, three axis pairs): `C(t) = (N/2) cos(6 q t)` to 8 digits, `Im C = 0`. It oscillates at 6q per beat (one cell a frame times q): the two velocity branches of one label of momentum q beating. It is a propagating one-body mode, not a diffusive shear mode.

### What Kubo's shear viscosity needs beyond it

1. **The operator.** Kubo: `eta = lim_{w->0} lim_{k->0} (1/w) Im G^R[Pi_ab, Pi_ab](k, w)` per volume, `Pi_ab` the momentum flux; or `rho nu = lim_{w->0} lim_{k->0} (w/k^2) Im chi[g_a, g_a](k b^, w)` with `g_a` the transverse momentum density. In this walk lattice momentum k and velocity sigma are separate variables: `g_a = sum_j k_a^(j) exp(i q x_b)`, `Pi_ab = sum_j k_a^(j) sigma_b^(j)` (the contact is on-site, so the flux has no collisional part), while `current` differentiates the link and so reads `sigma_a`. In a Galilean fluid `J = g/m` and the transverse link response is the shear response; here it is the transverse conductivity of the velocity current. Neither `g` nor `Pi` is coded anywhere (looked: the three WAT files and the hosts; the digest `kernel-contact-walkers-collective.md` section 5 says the same).
2. **The state.** On the aligned uniform state every label has k = 0, so `g_a psi_0 = 0` and `Pi_ab psi_0 = 0`: the momentum-density and stress correlators are identically zero at lag zero on the state of every committed read. Kubo needs a stationary state with a momentum spread (A11: "every read so far is on the product state"). The state is also not stationary: survival 0.99946747 after one beat at N=2, L=4; 0.879 after 24 beats (`corr_a.out`).
3. **Time resolution.** The hosts return sums over [0, t]^2 (`tangentNorm2`) and over the triangle (`Im second`). A rate needs `C(t)` at each lag, or the sum in a regime where it is linear in t. It is not: at L=4 the free sum alternates 2, 0, 2, 0 per label; at L=3 and 6 it grows as t^2.
4. **The order of limits.** Kubo takes k -> 0 at fixed w, then w -> 0, in the infinite volume. Each box gives the one wave vector 2 pi/L (0.2618 rad/site at L=24, the largest two-label box; `RCA_KERNEL_BRIDGES.md:65-66` already says "`q = 0.001` is not a periodic Fourier mode on any of the four boxes"), and w -> 0 needs times short of the box recurrence (at L=2 the correlator returns exactly at beat 12: `R(12) = 1.00000000`, N = 2 to 5).
5. **A collision-dominated regime.** Section 3: the loss per beat runs from 6.5e-5 (N=2, L=12, beat 2) to 2.2e-2 (N=3, L=3, beat 16) while `6 q` is 1.57 (L=24) to 9.42 (L=4) rad per beat: Knudsen number far above one at every size the hosts reach.

## 3. The transverse response against density, and the contact-added part

### 3a. Committed hosts only (one beat unless said)

Free reference = N times the one-label kernel value (checked against a theta = 0 kernel run through the stroboscopic correlator and against the formula above). `added = tangentNorm2(N) - N tangentNorm2(1)`.

Density series at fixed box, `transverseReturn` and `current`, one beat (`transverse3.out`, `transverse1.out`, `post.out` A and B):

| L (q) | axes (a,b) | N=2: added; Im second | N=3: added; Im second | ratio N=3/N=2 (pairs 3/1) |
|---|---|---|---|---|
| 4 (pi/2) | (0,1) | -2.691e-3; 7.755e-4 | -7.985e-3; 2.311e-3 | 2.9671; 2.9796 |
| 4 | (1,2) | 1.411e-2; 9.491e-5 | 4.236e-2; 2.930e-4 | 3.0017; 3.0876 |
| 4 | (2,0) | 1.555e-4; 1.232e-4 | 4.696e-4; 3.828e-4 | 3.0192; 3.1069 |

The contact-added one-beat response is pair-additive within 3.6 % (the six ratios above against 3): per label it is proportional to the number of partners N-1. Per label and per unit partner density, `added L^3 / (N(N-1))` in site^3, one beat (`post.out` B):
- L=2 (q = pi), N = 2, 3, 4, 5: (0,1): -0.8715, -0.8365, -0.8027, -0.7700; (1,2): +0.00833, +0.01162, +0.01517, +0.01898; (2,0): +0.5718, +0.5382, +0.5077, +0.4803.
- L=3 (q = 2 pi/3), N = 2, 3: (0,1): -0.2542, -0.2509; (1,2): +0.7790, +0.7825; (2,0): +0.04206, +0.03989.
- L=4, N=2: -0.08612, +0.4516, +0.004977. L=6, N=2: +0.09038, +0.2329, +0.08451.

Two labels over box size, one beat, `transverseReturn` (`transverse2.out`, `post.out` C): `added L^3/2` for (0,1): -0.0861 (L=4), +0.0904 (6), +0.0420 (8), -0.173 (10), -0.489 (12), -0.816 (14), -1.110 (16), -1.361 (18), -1.568 (20), -1.739 (22), -1.880 (24); for (1,2): +0.452, +0.233, +0.388, +0.742, +1.079, +1.351, +1.558, +1.717, +1.839, +1.934, +2.009; for (2,0): +0.00498, +0.0845, +0.0894, -0.178, -0.428, -0.578, -0.654, -0.685, -0.693, -0.688, -0.678. The three orientations do not agree in sign. Their sum runs +0.370 (L=4), +0.519 (8), +0.162 (12), -0.329 (18), -0.549 (24). `Im second L^3/2` for (0,1): 0.0248, 0.120, 0.235, 0.265, 0.250, 0.221, 0.191, 0.164, 0.141, 0.123, 0.108 (L = 4 to 24): it peaks at L=10 and falls as q falls. Relative size at L=24: `added/free` = -9.5e-6, +1.0e-5, -3.4e-6.

Several beats (`transverse1.out`, `post.out` D). On L=3 the free sum grows as t^2 (one-beat period), so a loss rate G would show as `added/free = -G (t - 1/t)/3`: (0,1), N=2: G = 1.39e-2, 1.31e-2, 1.28e-2 at t = 2, 3, 4; N=3: 2.71e-2, 2.52e-2, 2.45e-2 (twice N=2). For (1,2) the same expression is negative (-2.4e-2 to -1.8e-2): the contact adds current coherence there. On L=6, N=2 the cumulative `added` stays positive through three beats for all three pairs. The window sum is not a sign-definite damping.

### 3b. Time-resolved read on the exact tensor (my host-side read; not a committed host)

Script `corr.mjs`: two `walkers()` instances, `psi_0` and `J psi_0` with `J = sum_j sigma_a^(j) cos(q x_b^(j))`, both stepped with `beat()`, then `C(t) = <psi_0| U^-t J U^t J |psi_0>` contracted host-side. `Re C` is the symmetrised correlator, `Im C` the response part. Validation: theta = 0 gives `(N/2)(-1)^t` at L=4 to 8 digits on three axis pairs (`corr_f.out`). `R(t) = Re C(t) / C_free(t)`, loss `= -ln R`, `kappa(t) = loss L^3 / ((N-1) t)` in site^3 per beat (`post.out` E).

Axes (0,1) (current along x, wave vector along y, spins along z):

| box, labels (partner density) | kappa at t = 1, 2, 4, 8 | later | -ln survival at t = 1, 8 |
|---|---|---|---|
| L=3, N=2 (3.70e-2) | 0.1609, 0.1730, 0.1962, 0.2468 | 0.2875 (t=12), 0.3105 (t=16) | 1.24e-3, 5.55e-2 |
| L=3, N=3 (7.41e-2) | 0.1613, 0.1735, 0.1963, 0.2440 | 0.2792 (12), 0.2943 (16) | 3.84e-3, 0.1755 |
| L=4, N=2 (1.56e-2) | 0.1251, 0.1590, 0.2202, 0.3022 | 0.3211 (12), 0.2929 (16), 0.2146 (24) | 5.33e-4, 3.14e-2 |
| L=4, N=3 (3.13e-2) | 0.1252, 0.1592, 0.2202, 0.3014 | 0.3182 (t=10) | 1.62e-3, 9.53e-2 |
| L=6, N=2 (4.63e-3) | 0.1605, 0.1721, 0.1937, 0.2390 | 0.2719 (12), 0.2867 (16) | 1.56e-4, 6.91e-3 |
| L=8, N=2 (1.95e-3) | free value zero at odd t; 0.1106 (t=2), 0.1203 (4), 0.1495 (8) | | 1.35e-4 (t=2), 2.12e-3 |
| L=10, N=2 (1.00e-3) | 0.1157, 0.1269, 0.1208, (t=6) 0.1394 | | 2.60e-5, (t=6) 5.40e-4 |
| L=12, N=2 (5.79e-4) | 0.1119, 0.1115, 0.1211, (t=6) 0.1278 | | 1.49e-5, (t=6) 2.76e-4 |

- **Per unit density.** At fixed box `kappa(t)` is the same for two and three labels to 3 digits through beat 8 (L=4: 0.1251 against 0.1252 at t=1, 0.3022 against 0.3014 at t=8; L=3: 0.1609 against 0.1613, 0.2468 against 0.2440). The loss of the mode is `kappa(t) t` times the partner density `(N-1)/L^3`. Across boxes it stays within 0.11 to 0.16 at beat 1 while the density changes by a factor 64.
- **No settled rate on small boxes.** On L = 3, 4, 6 `kappa` doubles over 8 to 16 beats (the loss grows faster than t), then on L=4 the ratio levels off (R = 0.9250, 0.9227 at t = 20, 24). On L=12 it is nearly flat: loss per beat 6.48e-5, 6.45e-5, 6.73e-5, 7.01e-5, 7.20e-5, 7.40e-5 over beats 1 to 6.
- **Orientation.** L=4, N=2, t = 1, 4, 8: (2,0): 0.1358, 0.2674, 0.3960; (1,2): -0.1372, -0.0233, +0.1100 (R above one in beats 1 to 4). L=6, N=2: (2,0): 0.1494, 0.1969, 0.2666; (1,2): -0.1441, -0.1042, -0.0361. R above one is possible because the state is not stationary. The pairs (1,0), (2,1), (0,2) were not run.
- **Exact recurrence at L=2.** N = 2, 3, 4, 5: R(12) = 1.00000000; kappa(1) = 0.2602, 0.2608, 0.2611, 0.2612 (free value N, not N/2).
- **Response part.** `Im C / C(0)` at L=6, N=2, (0,1): 1.8e-4, 3.4e-4, 4.7e-4, 5.3e-4 at t = 1 to 4.

### 3c. What this says about viscosity (arithmetic on the run numbers, labelled as such)

Script `knudsen.mjs`, `knudsen.out`. If `kappa` were a rate, at the record density 1/72 per site^3 the loss per beat would be 1.5e-3 (kappa 0.11) to 4.2e-3 (kappa 0.30), the path between losses 3.9e3 to 1.4e3 sites, and `q x path` at L=24 would be 1028 to 377. A box with `q x path = 1` would have side 2.5e4 to 9.0e3 sites and hold 2.1e11 to 1.0e10 labels. At the densities where a truncation bound passes on large boxes (2.7e-5) the path is 2.0e6 to 7.4e5 sites. This multiplies a short-time coefficient measured at N <= 3 by densities at which nothing was run: it is a size estimate, not a read. A kinetic `nu` from it would be an inference with a formula for a thermal isotropic gas, which this state is not; none is given here.

## 4. Bridges C10 to C12

Their words (`conformance/unify/RCA_KERNEL_BRIDGES.md:82`): bridge "C10–C12 · Row 18"; what the shared kernel must expose: "**Coarse-grained stress and its response**"; what decides it: "Derive gravitational evolution, background, perturbations and transfer to observables. The matter kernel alone supplies no metric evolution." The assessment's C10 (`conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md:5294-5320`): "Construct a physical effective metric and stress-energy correspondence", with "Transport covariance, a causal graph or a curvature-compatible construction does not independently imply C10." C11 (5324-5342): derive `a(t), H(t), T(t)` and the primordial spectra from "the same microscopic state specification"; "This theorem must share its thermal history with C9." C12 (from 5346): the transfer map to `C_l^XY` with covariance. `ASTRA_REFRAME_SOLVE_2026-12-15.md:1895`: "A genuine derivation would require coarse stress-energy observables, conservation identities, an effective geometry and a dynamical account of expansion." In that file the words stress, viscosity, shear, Kubo occur only at line 5296 (stress-energy) and "diffusion" once at 1777 (grep run here); section 1.10 (lines 1250-1280) asks for `C_AB(k,t)` and `G^R_AB(k,t)` on "a stationary density operator" and says "The simulator must specify which object it estimates and how the initial operator insertion is represented."

Which exports a new tier can supply with a bit-for-bit reference:

| export | reference that exists today | status |
|---|---|---|
| beat-resolved `C_OO(q, t) = <O(t) O(0)>` for `O = sum_j sigma_a cos(q x_b)` (complex: fluctuation and response) | two pinned `walkers()` tensors and a host contraction (`corr.mjs`, run here: N=2 to L=12, N=3 at L=3, 4, N <= 5 at L=2); the free form `(N/2) cos(6qt)`; hop-resolved, its double sum is `tangentNorm2` and its triangle sum is `Im second` of `channels.mjs current` (reference to 1e-12 through `transverseReturn`) | suppliable now |
| the same for the lattice momentum density `O = sum_j p_a cos(q x_b)` (a difference of neighbouring amplitudes along a) and the kinetic stress `O = sum_j p_a sigma_b` at q = 0 and at 2 pi/L | the same exact tensor, host-side; at q = 0 the relative (translation-reduced) tensor and the occupation basis keep total momentum zero, so N=3 reaches L=12 (`collective` rank 2, 187,056 amplitudes, 388.9 MiB) | suppliable; not run here; identically zero at lag 0 on the aligned state |
| block sum of the stress over a tier cell (27 to 1) | host-side sum of the same one-body operator over the cell | suppliable; the tier map for the many-body state is not on record |
| co-evolution of a second field under the same beat with no jet update, and a deterministic compensated inner product across workers | `walkers` already steps `fields` 1 or 3 through one plan (`walkers.mjs:15-31`); today a second field is only reachable with the jet on | small WAT and host change |
| more than 6 labels | `insert` and the two sideband blocks of `transverseReturn` (complete sectors, dim <= 60000) | truncated sectors have no bound for the sidebands: owed |
| a stationary reference state with momentum spread | none (A11) | not suppliable by a tier; owed |
| metric evolution, background, perturbation transfer | none: "The matter kernel alone supplies no metric evolution" | outside the kernel |

## 4b. The read to stake

- Carrier: the exact labelled tensor (`kernel_walkers_simd.wasm`, N <= 6, full coordinates), two fields under one beat: `psi_0` and `O psi_0`.
- View: one transverse one-body mode at wave vector 2 pi/L, `O = sum_j o^(j) cos(q x_b^(j))`, `o` = `sigma_a` (run here), then the lattice momentum `p_a`, then the kinetic stress `p_a sigma_b` at q = 0. The reader keeps the mode amplitude and drops the rest of the joint state.
- Read: `R(t) = Re C(t)/C_free(t)`, `kappa(t) = -ln R(t) L^3/((N-1) t)`, and `Im C(t)`.
- Branches: (A) `kappa(t)` is flat in t on boxes of side 12 and more: a loss rate per unit partner density exists; the regime is collisionless at every reachable size and a viscosity would still need a kinetic derivation (owed). (B) `kappa(t)` keeps growing with t: no rate at these times. (C) recurrence rules (seen: exact return at beat 12 on L=2, levelling at beats 20 to 24 on L=4). (D) on the aligned state the momentum-density and stress modes are zero at lag 0; on a state with a momentum spread their behaviour is unknown.
- Points not looked at, free for a stake: two labels at L = 14, 16 (any beat) and L = 12 beyond beat 6, L = 10 beyond beat 6, L = 8 beyond beat 8; three labels at L = 4 beyond beat 10, at L = 3 and two labels at L = 6 beyond beat 16; four labels at L = 3; three labels at L = 6; odd boxes 5, 7, 9; the axis pairs (1,0), (2,1), (0,2); the pairs (1,2), (2,0) on every box except L = 4, 6 through beat 8; `q` = 0 and 2/3; every momentum-density and stress read; every state other than the aligned uniform one.

## 5. Dead ends and limits of this report

- `tangentNorm2` as a damping: dead. Its contact-added part changes sign with orientation and with box size (section 3a); it is a window sum on a non-stationary state.
- A stationary decay rate on L <= 6: not found. `kappa(t)` doubles in 8 to 16 beats, then the L=4 ratio levels off; L=2 recurs exactly at beat 12.
- Truncated hosts for the transverse probe: no bound exists; nothing run.
- Not run: momentum density and stress correlators; any state other than the aligned uniform one; `q` other than -1/3, `theta` other than pi/24 (theta = 0 only as the free check); axis pairs (1,0), (2,1), (0,2); diagonal wave vectors; N=3 at L=6 (2.5 GiB); N=4 at L=3; two labels beyond L=12 in the time-resolved read; beats beyond 6 at L=10, 12, beyond 8 at L=8, beyond 16 at L=3, 6; depth 2 on boxes of side 48 and more.
- `bounds.mjs A` ran 2.5 minutes in total (33 `boxes` calls, each under 11 s); `bounds.mjs B` was cut at 115 s.
- The scratch clock read 04:46 at the start and 05:04 at the last run.

## 6. Files

Scripts: `reproduce.mjs`, `bounds.mjs`, `transverse.mjs`, `corr.mjs`, `post.mjs`, `knudsen.mjs`.
Outputs: `reproduce.out`, `boundsA.out`, `boundsB.out`, `boundsC.out`, `transverse1.out`, `transverse2.out`, `transverse3.out`, `corr_a.out` to `corr_f.out`, `post.out`, `knudsen.out`.
All under `conformance/unify/reader_explore/collective-kubo/`.
