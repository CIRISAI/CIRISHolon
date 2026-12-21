# tier-reader: how the object scales to the reader's acuity, on the kernel

Explorer report. Nothing in the worktree was written. Every number below was printed by a script in
`conformance/unify/reader_explore/tier-reader/` (outputs `out_*.txt` beside the scripts) or is quoted with its file and line.
Instrument: `engine/kernel/kernel_relational_simd.wasm`, sha256 `9bbe340a...6cdd` (printed by `01_check_kernel.mjs`). Node v22, one thread, every run under one second.

Units. The fd lattice site is half a cell. `r = |kappa|` is the wave number per site (radians per half-cell). "Free" means `fd_init(L, 1, theta = 0, q = -1/3, mix = 0.25)`: the encounter is the identity. "Kernel encounter" means `theta = pi/24, q = -1/3, mix = 0.25, schedule 1`. A twisted plane wave is `chi exp(i kappa.x)` with `fd_set_twist(kappa L)`: the twist is what lets a box of 18 sites hold a wave number below `2 pi / 18`. `chi` is a seeded random spin-copy vector.

## Findings, in order of weight

1. **The tier map is exactly closed for the driven frame, and closed to third order for the fine beat.** `reduce27` (27 sites to one, `a = sum / sqrt 27`) commutes exactly with a shift of three sites, so `reduce(X3 Y3 Z6 Y3 X3 psi) = F_c(reduce psi)` for every state: measured `4.4e-17` to `7.9e-17` on random states, L = 6, 12, 18, free and with the kernel encounter and a twist (`out_02C.txt`). This is Lemma 2.21 on the lattice: the coarse frame is the fine frame driven by whole steps of three. The fine beat (15 hops of one or two sites) moves the same 6 sites per axis in another order, and differs from the driven frame at third order in the wave number.
2. **The lead's r^3 law holds on the lattice, with the phase convention "coarse frame index = fine beat count mod 3".** Lattice and plane-wave algebra agree to `5.3e-15` over 60 points (L = 18 -> 6 and 12 -> 4, five directions, r = 0.4 ... 0.0125). Per fine beat the defect is `23.8` to `31.3 r^3` (per unit retained norm, operator norm; the lead's Frobenius numbers are these times sqrt 2). Over three fine beats the three coarse frames in turn give `29.9` to `33.9 r^3` in total; one coarse frame repeated three times gives `71.5` to `93.8 r^3`. In turn, the three-beat defect is exactly 24 times the fine beat's own third-order departure from the continuum (ratio `23.999, 24.002, 24.002, 24.087` at r = 0.00078): the coarse reader's walk is the same walk at three times the cell, and nothing else.
3. **The discarded norm is second order, the defect third order, and the discarded norm is a bound, not the price.** Discarded fraction of a plane wave `= 1 - prod_a ((1 + 2 cos kappa_a)/3)^2 -> (2/3) r^2` (lattice equals the formula at every point run). Along an axis the defect is `0` to rounding while the discarded fraction is `(2/3) r^2`. `P T Q != 0`: on the smallest box, L = 6 -> 2, free, one beat, the operator `R T Q` has singular values `1` (6 times), `0.942809` (18 times), `0` (24 times): its norm is 1.
4. **Mid-frame the tier map is open at first order.** Of the coarse frame's six hop ends, only the first and the last (fine hops 0 and 15) are reduce-images of a fine hop end. The four mid-frame coarse states are `0.72 r` to `1.31 r` away from every fine hop end (first order), against `31 r^3` at the frame end (`0.0048 r` at r = 0.0125).
5. **The kernel's boxes have no long-wave window without the twist.** The lowest untwisted mode off an axis has a defect of `1.60` (L = 18, mode (1,1,0)) and `0.94` (L = 24) per unit retained norm; the largest possible value is 2. Smooth Gaussian packets on L = 18 (sigma 1 to 3 sites) give defects `0.39` to `1.40` of a state of norm 1. On coarse sides 2 and 4 the three coarse frames coincide on every untwisted state (the frame is a rigid shift there).
6. **The fd_* encounter does not scale with the tier as it stands.** With the same angle on the coarse grid the uniform state already has a defect `0.2207` (schedule 0 or 1), `0.543` (schedule 2). With the coarse angle tripled the uniform state closes to `8e-16` only at `mix = 0`; at `mix = 0.25` it stays at `1.203e-2`; off the y axis the defect is first order in r (`1.09 r` along (0.36,0.48,0.8), `0.296 r` along x at mix 0).

## 1. The hop-level reference against the kernel

`fdref.mjs`: a Node reference of the fd_* field walk at hop level, 0-based schedule (hop h = shift, then the encounter if bit h of the mask is set), layout equal to the kernel's field memory. It follows the kernel's operation order lane by lane (`$project`, `$cmul` only at a boundary gather, the three shears of `$givens`, layer 0 then layer 1).

Run `01_check_kernel.mjs`: L in {6, 12, 18} x schedule {0, 1, 2} x twist {(0,0,0), (0.3,-0.7,1.1), (1.9,0.4,-2.2)} x {1, 3} beats, theta = pi/24, q = -1/3, mix = 0.25, seeded random states of norm 1: 54 cases.

| reference coefficients | worst difference at beat ends | differing bytes |
|---|---|---|
| `Math.cos`, `Math.sin` | `0` | not counted (max difference 0) |
| the kernel's own tables (`$ROT` at `0x2e8040`, `$TW` at `0x2e8000`) | `0` | `0` over all 54 cases |

Free walk (theta 0, twist (0.11, 0.07, -0.05)), L = 6, 12, 18, one beat: 0 differing bytes. The reference's inverse returns its input to `6.2e-17` (not bit for bit). For these angles `Math.cos` and `Math.sin` give the kernel's table bit for bit (`01b_sanity.mjs`: "rot equal bitwise: true, tw equal bitwise: true").

The check is not empty (`01b_sanity.mjs`, L = 12, schedule 1, twist (0.3,-0.7,1.1)): the beat moves the state by `3.4e-2`; a 1-based schedule differs by `3.4e-3`, the two layer angles exchanged by `9.5e-3`, the twist sign flipped by `3.2e-2`. The kernel's inverse and the reference's inverse agree to `0`.

The digest's earlier reference agreed to `5.6e-16` (`digests/kernel-relational.md` section 7). This one is bit-identical because it keeps the kernel's operation order. The kernel has no hop or frame export: the comparison is at beat ends only, and every coarse *frame* below is run by the reference.

## 2. reduce27 on the field and the closure of the tier map

`reduce27(f, L)` in `fdref.mjs`: block of 3x3x3 sites `(3X+dx, 3Y+dy, 3Z+dz)` to coarse site `(X,Y,Z)`, per spin and copy component: `a = sum * 0.19245008972987526` (the constant `rs_reduce` uses, `20_encounter_simd.wat:608`), `W = sum |psi|^2`, `D = W - |a|^2`; children in raster order, x fastest. Block origin (0,0,0) in every run. `R R^dagger = 1`, so `P = R^dagger R` is a projection.

Defect: `d_c = |reduce(U_fine psi) - F_c(reduce psi)|`, `U_fine` = one fine beat on the kernel, `F_c` = coarse frame c (hops 5c .. 5c+4) on the grid of side L/3 with the same twist.

### 2a. Twisted plane waves, free walk (`02_tier_closure.mjs A`, `out_02A.txt`)

L = 18 -> 6 and L = 12 -> 4 give the same numbers to the digits shown. `d_c / r^3` per unit retained norm:

| direction | r | discarded / W | disc / r^2 | d0 / r^3 | d1 / r^3 | d2 / r^3 | (phase fine - phase coarse) / r^3 | 32 S |
|---|---|---|---|---|---|---|---|---|
| (1,0,0) | 0.4 ... 0.0125 | 1.025e-1 ... 1.042e-4 | 0.6405 ... 0.6666 | 0.0000 | 0.0000 | 0.0000 | 0.0000 | 0 |
| (1,1,0)/sqrt 2 | 0.4 | 1.018e-1 | 0.6364 | 17.2173 | 15.9054 | 17.2173 | 11.9336 | 8 |
| | 0.1 | 6.647e-3 | 0.6647 | 26.4665 | 28.0539 | 26.4665 | 8.2772 | 8 |
| | 0.0125 | 1.042e-4 | 0.6666 | 27.1913 | 29.1035 | 27.1913 | 8.0043 | 8 |
| (1,1,1)/sqrt 3 | 0.4 | 1.016e-1 | 0.6350 | 15.8813 | 13.6396 | 16.9441 | 11.2666 | 10.6667 |
| | 0.1 | 6.646e-3 | 0.6646 | 30.3264 | 29.2030 | 30.3466 | 10.8655 | 10.6667 |
| | 0.0125 | 1.042e-4 | 0.6666 | 31.2935 | 31.1587 | 31.2935 | 10.6699 | 10.6667 |
| (2,1,-1)/sqrt 6 | 0.4 | 1.018e-1 | 0.6364 | 13.5305 | 15.8621 | 13.7507 | 9.9784 | 8 |
| | 0.1 | 6.647e-3 | 0.6647 | 22.7455 | 30.0245 | 25.5859 | 8.1792 | 8 |
| | 0.0125 | 1.042e-4 | 0.6666 | 23.7702 | 30.8900 | 26.8462 | 8.0028 | 8 |
| (0.36,0.48,0.8) | 0.4 | 1.018e-1 | 0.6362 | 15.6212 | 12.8330 | 15.0177 | 10.1350 | 8.3283 |
| | 0.1 | 6.647e-3 | 0.6647 | 29.8749 | 26.1228 | 24.4629 | 8.5169 | 8.3283 |
| | 0.0125 | 1.042e-4 | 0.6666 | 30.9561 | 27.8007 | 25.1322 | 8.3313 | 8.3283 |

- Lattice against the 2x2 algebra `|U_beat(kappa) - F_c(3 kappa)|`: worst `5.3e-15` over all 60 rows. The lead's `d/r^3 = 38.45` on (1,1,0) and `44.26` on (1,1,1) (BRIEF item 5, Frobenius norm) are `27.19` and `31.29` here times sqrt 2. The law is confirmed; it is exactly zero along an axis.
- The defect does not depend on the spin-copy vector: three random vectors give `0.0298748865089` each (L 18, r 0.1, (0.36,0.48,0.8)).
- The discarded fraction equals `1 - prod_a ((1 + 2 cos kappa_a)/3)^2` at every point and tends to `(2/3) r^2`. It is unchanged by the beat (a plane wave keeps its kappa).
- The eigenphase part of the defect tends to `32 S r^3`, `S = n1^2 n2^2 + n2^2 n3^2 + n1^2 n3^2`: the S of the paper's dispersion `omega(r n) = r - (S/6) r^3` (Prediction 5.12, `one_walk.tex:1402`), with the wave number counted per cell there and per half-cell site here. The rest of the defect is a tilt of the spin axis. The match of the limit to `32 S` is a run (four directions); the algebra behind the factor 32 is mine and unchecked by Lean.

### 2b. Which coarse frame follows which fine beat (`02_tier_closure.mjs D`, `out_02D.txt`; smaller r in `06_turn_limit.mjs`, `out_06.txt`)

Every fine beat is the same operator. Against one fine beat the three coarse frames give three different third-order defects, and no frame is best in every direction (at r = 0.00078: (1,1,0): 27.203, 29.120, 27.203; (1,1,1): 31.272, 31.264, 31.272; (2,1,-1): 23.821, 30.851, 26.897; (0.36,0.48,0.8): 30.956, 27.898, 25.122).

Three fine beats against three coarse frames in a stated order, `|reduce(U_fine^3 psi) - F_c3 F_c2 F_c1 reduce psi| / r^3`, plane-wave algebra at r = 0.00078125 (lattice run at r = 0.1 ... 0.0125 on L = 18 -> 6, with order 012 also run as one `fd_beat` on the kernel at L = 6: the same numbers):

| direction | 012 (the coarse beat) | 210 | 000 | 111 | 222 | fine beat vs continuum / r^3 | 012 / continuum |
|---|---|---|---|---|---|---|---|
| (1,1,0)/sqrt 2 | 33.940 | 33.940 | 81.607 | 87.359 | 81.607 | 1.4142 | 23.999 |
| (1,1,1)/sqrt 3 | 32.003 | 32.004 | 93.814 | 93.789 | 93.814 | 1.3333 | 24.002 |
| (2,1,-1)/sqrt 6 | 29.935 | 29.936 | 71.461 | 92.551 | 80.688 | 1.2472 | 24.002 |
| (0.36,0.48,0.8) | 32.296 | 31.954 | 92.867 | 83.691 | 75.365 | 1.3408 | 24.087 |

Answer: **yes, the coarse walk needs its frames in turn**, one coarse frame per fine beat, three fine beats to one coarse beat. In turn the per-frame tilts cancel and the coarse beat's defect is 24 times the fine beat's own third-order term (27 from the coarse beat's own term at three times the cell, less 3 from the three fine beats). One frame repeated accumulates the defect coherently, about three times one beat's. The orders 120 and 201 were run on the lattice only down to r = 0.0125 (34.9 and 34.9 on (1,1,0), 33.05 and 33.05 on (1,1,1), against 33.55 and 32.94 for 012): which frame comes first is not resolved at third order. The three-beat numbers converge slowly (a fourth-order term: on (0.36,0.48,0.8) the lattice 012 value is 69.8, 51.0, 40.1, 35.5 at r = 0.1, 0.05, 0.025, 0.0125).

### 2c. Two tiers stacked, L = 18 -> 6 -> 2 (`02_tier_closure.mjs E`, `out_02E.txt`)

Tier-2 frame on L = 2 against (i) three fine beats on L = 18 reduced twice, (ii) one kernel beat on L = 6 of the reduced state, free walk:

| state | kept tier 1 | kept tier 2 | (i) F0 | (ii) F0 | tier 1: one fine beat vs F0 on 6 | (i) F0 / r^3 |
|---|---|---|---|---|---|---|
| plane wave r 0.02 (0.36,0.48,0.8) | 0.999733 | 0.997337 | 6.745e-3 | 6.601e-3 | 2.475e-4 | 844.24 |
| plane wave r 0.01 | 0.999933 | 0.999334 | 8.529e-4 | 8.338e-4 | 3.096e-5 | 853.20 |
| plane wave r 0.005 | 0.999983 | 0.999833 | 1.069e-4 | 1.045e-4 | 3.870e-6 | 855.44 |
| gauss sigma 3, n (0,0,0) | 0.957297 | 0.555182 | 9.752e-2 | 7.577e-2 | 4.151e-1 | |
| gauss sigma 3, n (1,1,1) | 0.751809 | 0.074491 | 3.779e-1 | 2.660e-1 | 1.121e+0 | |
| one site (9,9,9) | 0.037037 | 0.001372 | 2.715e-2 | 2.605e-2 | 2.524e-1 | |

The tier-2 defect is `855 r^3` in fine wave numbers against `30.96 r^3` at tier 1: a factor 27.6, the cube of the tier's cell (27) and a share from the tier below. Each tier's price is third order in the wave number counted in the cells of the tier below it. On L = 2 the three frames give one number on untwisted states (the box is degenerate).

### 2d. Packets and one-site starts, untwisted (`02_tier_closure.mjs B`, `out_02B.txt`)

State of norm 1; `<k^2> = |2 pi n / L|^2 + 3/(4 sigma^2)` for an amplitude `exp(-x^2/(4 sigma^2))`.

L = 18 -> 6:

| state | <k^2> | discarded | disc after one beat | free d0 | free d1 | free d2 | kernel enc. d0 | coarse angle tripled d0 |
|---|---|---|---|---|---|---|---|---|
| gauss sigma 1, n (0,0,0) | 0.7500 | 0.441673 | 0.374609 | 0.9435 | 0.9241 | 0.9848 | 0.9464 | 0.9499 |
| gauss sigma 2, n (0,0,0) | 0.1875 | 0.114616 | 0.114518 | 0.8646 | 0.8072 | 0.8918 | 0.8806 | 0.8822 |
| gauss sigma 3, n (0,0,0) | 0.0833 | 0.042703 | 0.042703 | 0.4151 | 0.3856 | 0.4193 | 0.4739 | 0.4518 |
| gauss sigma 3, n (1,0,0) | 0.2052 | 0.116784 | 0.116784 | 0.7965 | 0.6870 | 0.7639 | 0.8171 | 0.8295 |
| gauss sigma 3, n (1,1,0) | 0.3270 | 0.185132 | 0.185132 | 1.285 | 1.124 | 1.308 | 1.230 | 1.161 |
| gauss sigma 3, n (1,1,1) | 0.4489 | 0.248191 | 0.248191 | 1.121 | 1.075 | 1.397 | 1.124 | 1.173 |
| one site (9,9,9), block corner | | 0.962963 | 0.961173 | 0.2524 | 0.2620 | 0.2631 | 0.2514 | 0.2514 |
| one site (10,10,10), block centre | | 0.962963 | 0.961227 | 0.2695 | 0.2695 | 0.2695 | 0.2694 | 0.2695 |
| one cell, 2x2x2 sites (8..9)^3 | | 0.962963 | 0.837900 | 0.4171 | 0.4260 | 0.4361 | 0.4182 | 0.4189 |
| page state (`live_simd.html`, two sites) | | 0.962963 | 0.959061 | 0.2610 | 0.2624 | 0.2676 | 0.2608 | 0.2610 |

(The sigma 1 and 2 rows with n != 0, and L = 12 -> 4, are in `out_02B.txt`.)

- No untwisted packet on these boxes is in the third-order regime: the defects are `0.39` to `1.40` of a state of norm 1. The discarded norm runs below `(2/3) <k^2>` (0.0427 against 0.0556 at sigma 3, n = 0).
- A one-site start keeps `1/27`: discarded `0.962963 = 26/27`. Its defect, `0.25` to `0.27`, is larger than its retained amplitude `sqrt(1/27) = 0.19`: the coarse law predicts nothing of it.
- The reader's place in space matters: the one cell of 2x2x2 sites at (8..9)^3 straddles eight blocks and keeps `1/27`; no other block origin was run.
- L = 12 -> 4: `d0 = d1 = d2` on every state (0.9024 three times for sigma 1, n = 0): on side 4 the three coarse frames are one operator on untwisted states.

Lowest untwisted modes of the kernel's boxes, free walk (`05_lowest_modes.mjs`, `out_05.txt`; lattice on the kernel equals the algebra to four digits):

| L | mode | r | discarded fraction | defect vs F0 | vs F1 | vs F2 |
|---|---|---|---|---|---|---|
| 18 | (1,0,0) | 0.3491 | 0.0788 | 0.0000 | 0.0000 | 0.0000 |
| 18 | (1,1,0) | 0.4937 | 0.1514 | 1.6010 | 1.3953 | 1.6010 |
| 18 | (1,1,1) | 0.6046 | 0.2182 | 1.2110 | 1.1559 | 1.6958 |
| 18 | (2,1,0) | 0.7805 | 0.3437 | 1.9855 | 1.0024 | 1.9855 |
| 24 | (1,0,0) | 0.2618 | 0.0449 | 0.0000 | 0.0000 | 0.0000 |
| 24 | (1,1,0) | 0.3702 | 0.0878 | 0.9354 | 0.8808 | 0.9354 |
| 24 | (1,1,1) | 0.4534 | 0.1288 | 1.1884 | 1.0163 | 1.3194 |
| 24 | (2,1,0) | 0.5854 | 0.2079 | 1.6352 | 1.1515 | 1.6352 |

With the third-order coefficient 27 to 31, a defect of 1e-2 needs r near 0.07 per site, a wavelength near 90 sites: beyond `fd_init`'s largest side, 24. On today's kernel the law is reachable only through the twist.

### 2e. The encounter under the tier map (`02F_encounter.mjs`, `out_02F.txt`)

reduce commutes with the encounter (one rotation at every site). The fine beat holds six pulses (schedule 0 or 1) and the coarse frame two. One fine beat, L = 18 -> 6, theta = pi/24, q = -1/3, random spin-copy vector, `d0` per unit retained norm:

| regime | state | coarse theta = theta | coarse theta = 3 theta |
|---|---|---|---|
| schedule 1, mix 0.25 | uniform (kappa 0) | 2.207e-1 | 1.203e-2 |
| schedule 1, mix 0.25 | r 0.0125 (0.36,0.48,0.8) | 2.207e-1 | 1.919e-2 |
| schedule 0, mix 0.25 | uniform | 2.207e-1 | 1.203e-2 |
| schedule 2, mix 0.25 | uniform | 5.433e-1 | 2.604e-2 |
| schedule 1, mix 0 | uniform | 1.743e-1 | 8.167e-16 |
| schedule 1, mix 0 | r 0.0125 (0,1,0) | 1.743e-1 | 3.648e-16 |
| schedule 1, mix 0 | r 0.0125 (1,0,0) | 1.740e-1 | 3.696e-3 |
| schedule 1, mix 0 | r 0.0125 (0.36,0.48,0.8) | 1.743e-1 | 1.363e-2 |
| schedule 2, mix 0 | uniform | 4.329e-1 | 4.104e-16 |

At mix 0 with the angle tripled, `d0 / r` is `1.1743, 1.0981, 1.0881, 1.0906` along (0.36,0.48,0.8) and `0.3433, 0.3080, 0.2982, 0.2957` along x at r = 0.1, 0.05, 0.025, 0.0125, and `4e-16` along y: first order in r off the y axis. So the encounter's angle must be tripled per tier, the copy-mixing layer breaks the closure at zeroth order (`1.2e-2`), and even at mix 0 the encounter costs a first-order term. The clean carrier for a tier read is the free walk. What the paper's own read (Def 1.11, a reader bit turned `pi/60` a step) does under the tier map was not run: fd_* has no reader bit.

## 3. The price

`P = R^dagger R`, `Q = 1 - P`, `T` = one fine beat. `03_price.mjs`, `out_03.txt`.

**Witness pair, the smallest example** (L = 6 -> 2, free, kernel beat). State 1: one site (0,0,0), spin up, copy 0. State 2: the site (1,0,0) of the same block. Before the beat the coarse reader calls them the same in all three numbers: `|a1 - a2| = 0`, `sum |W1 - W2| = 0`, discarded `0.962963` each. After one fine beat: `|a1 - a2| = 0.136713`, `sum |W1 - W2| = 0.529785`, `sum |D1 - D2| = 0.510905`. With the site (2,2,2) in place of (1,0,0): `|a1 - a2| = 0.246026`. With the kernel encounter: `0.145447` and `0.245029`. On L = 18 -> 6, free: `0.150442` and `0.247638`.

**The whole operator** on L = 6 -> 2 (1,296 fine components, 48 coarse; each column one kernel beat):

| regime | norm of R T Q | singular values of R T Q | singular values of R T R^dagger | Frobenius^2 of R T Q |
|---|---|---|---|---|
| free | 1.000000000 | 1 (x6), 0.942809 (x18), 0 (x24) | 1 (x24), 0.333333 (x18), 0 (x6) | 22.000000 of 48 |
| kernel encounter | 0.999998691 | 14 distinct values from 0.999999 to 0 (8 zeros) | from 1 (x8) to 0.001618 | 22.389269 of 48 |

`sigma(R T Q)^2 + sigma(R T R^dagger)^2 = 1` holds to `5.8e-15` (free), `8.4e-15` (encounter): the leak is what the compressed coarse dynamics loses. `|R T R^dagger - F_c|` has largest singular value `1.000000` for c = 0, 1, 2 (free), `0.999966` (encounter): the coarse frame is not the compression of the fine beat.

**Per coarse mode** (free, untwisted, plane-wave algebra; the L = 6 values equal the brute-force ones): the leak of coarse mode K is `sqrt(1 - |sum_n |g_n|^2 U_beat(kappa_n)|^2)` over the 27 fine modes that alias to K.

| L -> L/3 | largest leak, at | modes with leak below 1e-7 | mean leak^2 |
|---|---|---|---|
| 6 -> 2 | 1.000000000 at T = (1,1,1) | 4 of 8 | 0.458333 |
| 12 -> 4 | 1.000000000 at (2,2,2) | 10 of 64 | 0.637070 |
| 18 -> 6 | 1.000000000 at (3,3,3) | 16 of 216 | 0.644742 |
| 24 -> 8 | 1.000000000 at (4,4,4) | 22 of 512 | 0.644742 |

L = 6 sectors: (1,1,1): 1.000000; (1,1,0), (1,0,1), (0,1,1): 0.942809; (0,0,0), (1,0,0), (0,1,0), (0,0,1): 0. The modes with no leak are the axis modes (3 Lc - 2 of them): there the view is closed exactly.

**Is the discarded norm the right price?** No: it is a bound. The leak into view is at most `|R T Q| sqrt(D)` with `|R T Q| = 1` on every box run, and the bound is not met in any state measured:
- the witness pair's gap squared is `0.009345` of the discarded norm of the difference (2);
- a long plane wave discards `(2/3) r^2` and its defect squared is `(27 r^3)^2`;
- an axis mode discards `(2/3) r^2` and has no defect at all;
- under the driven frame the view is closed exactly whatever is discarded (finding 1).

The three numbers per coarse site (`a`, `W`, `D`) say how much the reader does not see. The price in the holon's sense (`OBJECT.md:36-40`, the witness gap) is a fourth number, the defect `|reduce(T psi) - h(reduce psi)|`, and it takes both tiers run side by side to read it.

## 4. The reader's phase on the tier map

`04_phase.mjs`, `out_04.txt`.

**Which fine hops.** One fine beat is one tier-1 frame. The mover (the forward piece) after n fine hops, started at a block corner:

| n | hop | p(n), fine sites | block floor(p/3) | odd(block) | coarse hop by the step clock |
|---|---|---|---|---|---|
| 0 | | 0,0,0 | 0,0,0 | 0 | |
| 1 | X1 | 1,0,0 | 0,0,0 | 0 | 1 (X1) |
| 2 | Y1 | 1,1,0 | 0,0,0 | 0 | 1 |
| 3 | Z2 | 1,1,2 | 0,0,0 | 0 | 1 |
| 4 | Y1 | 1,2,2 | 0,0,0 | 0 | 2 (Y1) |
| 5 | X1 | 2,2,2 | 0,0,0 | 0 | 2 |
| 6 | Y1 | 2,3,2 | 0,1,0 | 1 | 2 |
| 7 | Z1 | 2,3,3 | 0,1,1 | 2 | 3 (Z2) |
| 8 | X2 | 4,3,3 | 1,1,1 | 3 | 3 |
| 9 | Z1 | 4,3,4 | 1,1,1 | 3 | 3 |
| 10 | Y1 | 4,4,4 | 1,1,1 | 3 | 4 (Y1) |
| 11 | Z1 | 4,4,5 | 1,1,1 | 3 | 4 |
| 12 | X1 | 5,4,5 | 1,1,1 | 3 | 4 |
| 13 | Y2 | 5,6,5 | 1,2,1 | 2 | 5 (X1) |
| 14 | X1 | 6,6,5 | 2,2,1 | 1 | 5 |
| 15 | Z1 | 6,6,6 | 2,2,2 | 0 | 5 |

- By the step clock (the paper counts steps: five to a frame, fifteen to a beat) coarse hop m is fine hops 3m-2 .. 3m: X1 = (X1 Y1 Z2), Y1 = (Y1 X1 | Y1), Z2 = (Z1 X2 Z1), Y1 = (Y1 | Z1 X1), X1 = (Y2 X1 Z1). By the weight clock (half-cells travelled, 18 a beat) the coarse hops end at weights 3, 6, 12, 15, 18 and the fine frames at 6, 12, 18: the coarse double step Z2 is exactly the middle fine frame.
- The coarse frame's hop ends are (0,0,0), (3,0,0), (3,3,0), (3,3,6), (3,6,6), (6,6,6) in fine sites. Only the first and last lie on the fine path: `p(n) = 3 P(m)` holds for (n, m) = (0, 0) and (15, 5) alone. The nearest fine hop to coarse hop end 1, 2, 3, 4 misses by 2.000, 2.236, 1.732, 2.236 fine sites; at the step clock (n = 3m) by 3.000, 2.236, 2.236, 3.000.
- The block the mover sits in runs corner, edge middle, face middle, body centre, face middle, edge middle, corner (odd = 0, 1, 2, 3, 2, 1, 0, the sequence of Theorem 2.2), entered at fine hops 6, 7, 8, 13, 14, 15, along the path Y, Z, X, Y, X, Z: none of the three coarse frames' own paths. It sits five hop ends (8 to 12) at the coarse body centre.
- At the fine frame ends (hops 5, 10, 15) the fine state has moved (2,2,2), (4,4,4), (6,6,6) sites: 1/3, 2/3 and the whole of the coarse frame on every axis at once. A coarse reader that reads the tier below at its frame ends reads thirds.

**What a mid-frame coarse read sees** (L = 18 -> 6, free, twisted plane wave r = 0.0125; entry = `|reduce(fine after n hops) - coarse after m hops| / |reduce psi|`):

| coarse hop end m | nearest fine hop, (0.36,0.48,0.8) | distance | nearest fine hop, (1,1,1)/sqrt 3 | distance |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 1 | 1 | 0.7200 r | 1 | 1.1547 r |
| 2 | 2 | 1.2000 r | 6 | 1.3134 r |
| 3 | 11 | 0.9885 r | 11 | 0.9830 r |
| 4 | 13 | 1.0797 r | 13 | 1.2957 r |
| 5 | 15 | 0.0048 r = 30.96 r^3 | 15 | 0.0049 r = 31.29 r^3 |

The full 16 x 6 tables are in `out_04.txt`; each entry equals the first-order value `r |(p(n) - 3 P(m)) . n|` to the third digit. So: a coarse reader that reads at one of its own mid-frame hops holds a state that is the reduce of no fine hop end, wrong at first order in the wave number; only at its frame end, the fine beat's end, is it right to third order. This is Ruling 2.37 (d) seen on the kernel: "by the end of tier m's beat every tier below has ended its own" (`one_walk.tex:881-882`). The reader's phase on the tier map is therefore three numbers: the hop inside its frame (only hop 0 of 5 is closed), the frame index mod 3 (section 2b), and the block origin (27 places; one run, section 2d).

**The tiers the paper names.** `j = log_3(cells)`. The paper prints the cell as `4 sqrt(ln 2)/3 = 1.110` Planck lengths (Prediction 5.23, `one_walk.tex:1493`) and no metre or second anywhere; the metres use the Planck length `1.616255e-35 m` (CODATA, not in the paper), giving the cell `1.7942e-35 m` and the frame `5.9847e-44 s` (BRIEF: 1.794e-35 m, 5.98e-44 s).

| scale the paper states | cells | j | Planck lengths | metres | paper line |
|---|---|---|---|---|---|
| half-cell, the grid's unit (Def 1.1) | 0.5 | -0.631 | 0.555 | 8.971e-36 | 127 |
| the cell (Def 1.1, Prediction 5.23) | 1 | 0 | 1.110 | 1.794e-35 | 127, 1493 |
| a cell two Planck lengths wide, one nat (Lemma 2.18) | 1.8017 | 0.536 | 2 | 3.232e-35 | 570, 2229 |
| the step of three cells, one word of sixteen (Lemma 2.4, Ruling 2.35 c) | 3 | 1 | 3.330 | 5.382e-35 | 349, 814 |
| the first frame's holder, four cells across (Ruling 2.37 e) | 4 | 1.262 | 4.440 | 7.177e-35 | 884 |
| nine cells, named as not fitting the first frame (Ruling 2.37 e) | 9 | 2 | 9.991 | 1.615e-34 | 885 |
| the frame repeats every 32 cells (Lemma 2.4) | 32 | 3.155 | 35.52 | 5.741e-34 | 349, 2211 |
| `l_* = 5.2e7` Planck lengths, the cell the registered bounds reach (Prediction 5.12) | 4.684e7 | 16.077 | 5.2e7 | 8.404e-28 | 1405 |
| frames counted today, `n = N sqrt(0.685)` (Prediction 5.24) | 7.650e60 | 127.606 | 8.492e60 | 1.372e26 | 1501 |
| the horizon N (Prediction 5.24) | 9.243e60 | 127.778 | 1.026e61 | 1.658e26 | 1502 |

| time scale the paper states | frames | j | seconds | paper line |
|---|---|---|---|---|
| a frame | 1 | 0 | 5.985e-44 | 159 |
| a beat, tier 0's (Ruling 2.37 d) | 3 | 1 | 1.795e-43 | 881 |
| frame 9: tier one's beat ends, the fill is whole (Ruling 2.37) | 9 | 2 | 5.386e-43 | 892-894 |
| the longest return period of the frame (Prop 1.6) | 32 | 3.155 | 1.915e-42 | 174 |
| frame 21,330, the derived window (Lemma 2.23) | 21,330 | 9.073 | 1.277e-39 | 643 |
| frame 2.140e4, the read place's last move (after Lemma 2.23) | 21,400 | 9.076 | 1.281e-39 | 643 |

- **The value `N = 9.243e60` is not printed in `one_walk.tex`** (grep: no hit). The paper names "the horizon N in cells" as a given (line 1502) and states `(n/N)^2 = 0.685`; the number is from `OBJECT.md:73`.
- `3^127 = 3.930e60 <= N < 3^128 = 1.179e61`: the whole tiers under the horizon are j = 0 .. 127, 128 of them; N sits at j = 127.78. BRIEF N5's "3^128 = 1.2e61 against N" overshoots N: tier 128's cell is wider than the horizon.
- The paper's energies (meV, GeV, TeV) and its 0.70 K are not lengths; turning them into cells needs a constant the paper does not print, so they are left out.
- Arithmetic from Lemma 2.18 and Prediction 5.23, not stated in the paper: a width holding one bit is `2 sqrt(ln 2) = 1.665109` Planck lengths `= 1.500000` cells `= 3` half-cells, the side of one reduce27 block of the fd lattice. A coincidence of numbers with the block; no derivation on record.

## 5. What a kernel tier needs, and the gates

**Exports.**
1. Hop-level stepping of the field: `fd_hop()` returning the completed hop (1..15) as `rs_step` does, `fd_frame(c)`, and their inverses, with the hop counter and beat counter in the header. Today the smallest fd step is a beat, so a coarse *frame* cannot be run on the kernel at all.
2. The field reduce: `fd_reduce(ox, oy, oz)` from a field of side L to nodes of side L/3: per coarse site and per spin-copy component the complex `a`, `W`, `D` (4 f64 a component, 192 bytes a coarse site), children in raster order x fastest, `a = sum * 0.19245008972987526`, `D = W - (a_re^2 + a_im^2)`; the block origin as an argument, with the twist phase on blocks that wrap. Totals (retained, fine, discarded) as a second call.
3. Tiers stacked: several fields of sides L, L/3, L/9 in one memory, each with its own side, buffers, twist, rotation table, hop counter and frame index; one call that advances tier 0 by a beat and each tier j by one frame of index (beats done / 3^(j-1)) mod 3, in turn. Today one `$L` and one buffer pair exist; the runs here used the reference for coarse frames and a re-`fd_init` for coarse beats.
4. The defect read: `fd_tier_defect(j)` = `sum |reduce(tier j-1) - tier j|^2`, and the same per coarse site: the fourth number.
5. The coarse encounter angle per tier (`3^j theta`), or the free walk declared as the carrier (section 2e).
6. A side above 24: the third-order window needs r near 0.07, about 90 sites untwisted; L = 54 (-> 18 -> 6 -> 2) is 30 MB of field for two buffers against today's 48 fixed pages. Until then the twist is the only long-wave probe.
7. Physics independent of the read: reduce and the defect must write only nodes (the analogue of G-RS4c).

**Gates.**
- G-T0, bit for bit: the hop-level reference in the kernel's operation order equals the kernel after every hop, 0 differing bytes; 15 hops equal `fd_beat(1)`. Measured today at beat ends: 0 bytes in 54 cases. The inverse is held to a bar (`1e-15`), not to bits (`6.2e-17` measured).
- G-T1, bit for bit: `fd_reduce` equals `reduce27` of `fdref.mjs` (stated order of sums).
- G-T2, bar `1e-14`: the driven frame, `reduce(X3 Y3 Z6 Y3 X3 psi) = F_c(reduce psi)` on random states (measured `7.9e-17` worst). Not bit for bit: the sums run in another order.
- G-T3, bar `1e-13`: twisted plane waves: lattice defect against `|U_beat(kappa) - F_c(3 kappa)|` (measured `5.3e-15`), zero along an axis, discarded fraction against `1 - prod ((1 + 2 cos kappa_a)/3)^2`.
- G-T4, bar `1e-13`: on L = 6 -> 2, free, the singular values of `R T Q` are 1 (x6), `2 sqrt 2 / 3` (x18), 0 (x24), and `sigma(R T Q)^2 + sigma(R T R^dagger)^2 = 1` (measured `5.8e-15`).
- Plants that must fail: a 1-based schedule (`3.4e-3` at one beat); the layer angles exchanged (`9.5e-3`); the twist sign (`3.2e-2`); the coarse frame index off by one (29.10 against 27.19 on (1,1,0)); the reduce taken one hop early (`0.80 r` against `0.0048 r` at r = 0.0125, (0.36,0.48,0.8)); the coarse angle not tripled (`0.2207` on the uniform state).

## Dead ends and limits

- Untwisted smooth packets cannot show the third-order law on L <= 24: defects `0.39` to `1.40` at L = 18, sigma 1 to 3 (`out_02B.txt`).
- Coarse sides 2 and 4 are degenerate: the three coarse frames are one operator on untwisted states, so the frame convention cannot be read on 6 -> 2 or 12 -> 4 without the twist.
- The same encounter angle on both grids: defect `0.2207` on a uniform state. Tripled with mix 0.25: `1.2e-2`. No setting of the present encounter closes the tier map off the y axis.
- The three-beat ratio at the lead's wave numbers is not converged (fourth-order term); the limit 24 shows only below r = 0.003.
- Not run: any block origin but (0,0,0); L = 24 -> 8 and 6 -> 2 for the twisted plane-wave table; three stacked tiers; more than three beats; the inverse beat under the tier map; the closure of `W` (the nonlinear number) beyond the witness pair; the paper's kept reader under the tier map.

## Scripts

`fdref.mjs` (reference, reduce, kernel loader), `01_check_kernel.mjs`, `01b_sanity.mjs`, `02_tier_closure.mjs` (parts A to E), `02F_encounter.mjs`, `03_price.mjs`, `04_phase.mjs`, `05_lowest_modes.mjs`, `06_turn_limit.mjs`; outputs `out_01_check_kernel.txt`, `out_01b_sanity.txt`, `out_02A.txt` ... `out_02F.txt`, `out_03.txt`, `out_04.txt`, `out_05.txt`, `out_06.txt`, all under `conformance/unify/reader_explore/tier-reader/`.

## A negative for the lead's note N1 (rent from the coarse view)

On the free fd field the tier view takes no rent from a plane wave. Its retained fraction is the same before and after the beat at every point of section 2a (`out_02A.txt`, columns "discarded/W" and "disc after beat": equal to the four digits printed, 60 rows), because the beat keeps kappa and the block's form factor `prod ((1 + 2 cos kappa_a)/3)^2` depends on kappa alone. What the coarse reader gets wrong is a phase and a spin axis, of third order and reversible: a dispersion mismatch, not a decay. No rate `Gamma(k)` and no viscosity comes out of reduce27 on this one-body field; a damping needs a carrier in which modes exchange weight (the contact or walkers tiers, not run here).
