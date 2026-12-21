# REPORT: explorer "shear-exact"

Question: on the exact many-walker kernel, what is the rent of a shear mode?

Kernel: `engine/kernel/kernel_walkers_simd.wasm`, sha256 `474fa987...1583`, through `engine/kernel/walkers.mjs` (every beat, every inverse beat, every contact pulse). Schedule of record: 15 hops a beat, contact after 0-based hops 2, 3, 7, 8, 12, 13; theta = pi/24, q = -1/3. Lattice unit: half a cell. A beat is 3 frames. Light is 6 half-cells a beat = 1 cell a frame.
Nothing was written in the repository. Scripts and outputs: `conformance/unify/reader_explore/shear-exact/` (`shear.mjs`, `analyse.mjs`, `linkcheck.mjs`, `kickcheck.mjs`, `pulse.mjs`, `linkjet.mjs`, `out/*.json`, `out/ANALYSIS.txt`, `out/RUNLOG.txt`). Node 22, nice 19, at most 2 worker threads, largest resident size seen 467 MB (ps, N = 2, L = 20 echo), longest run 99 s (N = 4, L = 6).

## 0. Answer in five lines

1. The joint walk charges no rent: after T beats with the contact on, the kernel's own inverse returns every amplitude (largest error 1.1e-17 to 5.0e-15 over 10 regimes) and the mode reads 1.000000000000 again.
2. The one-walker view pays a rent. Undoing the T beats with the one-walker (free) inverse leaves a loss R(T) that is linear in the number of partners and in 1/L^3: R(T)/T = gamma_2 (N-1)/L^3 per beat in the full box, with **gamma_2 = 0.055 to 0.057 half-cell^3 per beat at one beat for L = 8 to 20** (0.0547 +- 0.0010 at L = 20), = 2.3e-3 cell^3 per frame. It is 0.86 to 0.90 of six independent pulses (0.063574).
3. That rent does not depend on the wave number: the loss read at k = 0 and at k = 2 pi/L agree to 3 digits (L = 12, N = 2, T = 1: 2.6531e-4 against 2.6525e-4). So Gamma(k)/k^2 is not a viscosity: it grows as 1/k^2. The spin-current mode is a relaxing mode, not a diffusing one.
4. No rate exists for the mode as a whole in any box run. Contact off, the mode is a finite sum of V_class rotating terms: it recurs exactly at L = 4 (every beat) and L = 8 (every 2 or 4 beats) and wanders between -0.27 and 0.93 at L = 6, 10, 12, 16. Mean free path over box side is 1.6e2 to 4.4e4 in every run: Knudsen regime everywhere.
5. Even the contact rent is not a strict rate: R(T)/T rises 4 to 12 % from T = 1 to T = 4 at L = 10 to 20 (10.5 % by T = 8 at L = 12, 23.8 % at L = 10), doubles from T = 1 to T = 2 at L = 4 and rises 3.8 x by T = 12 at L = 8 (the boxes that recur exactly).

## 1. The mode, exactly

Walk: N labelled spin-1/2 walkers on the torus of L^3 half-cell sites. A hop of n half-cells along a is `S = T(+n e_a) U_a + T(-n e_a) D_a`, `U_a, D_a = (1 +- sigma_a)/2`. A pulse acts on walkers on one site: `exp[-i theta (P_singlet + q A (x) A)]`, `A = (X+Y+Z)/sqrt 3`.

Wave vector: `k = (2 pi m / L) e_t` per half-cell (`4 pi m / L` per cell), t different from a. Runs: a = x; t = y with m = 1 ("y1"), m = 0 ("q0", the uniform current). Reads at t = z, m = 2 and the longitudinal m = 1 are in the JSON files and not tabulated here.

**Kick (unitary).** A link pulse `A_a(x) = s cos(k x_t)` on one a-hop of weight n, on every label. On the kernel's hop this is the local spin rotation `K(s) = prod_j exp(i n s cos(k x_{j,t}) sigma_{j,a})` times the free hop: run, `kickcheck.mjs`, `nw_shift` with a link angle against `exp(i phi sigma_a)` x free hop, L = 6, random field, 3 axes, weights 1 and 2, phi in {0.3, -1.1}: worst difference 2.22e-16. The generator of the kick is the current mode `J_c = sum_j sigma_{j,a} cos(k x_{j,t})`. `channels.mjs` `current` holds this link on every a-hop.

**Read.** `J_j(k) = sigma_{j,a} e^{i k x_{j,t}}`, the transverse mode of walker j's spin current; `J(k) = sum_j J_j(k)`.

**How the spin current and the link current of One walk Theorem 4.5 relate.** For an a-hop of n half-cells Theorem 4.5's current is `J_a(x) = sum_{k<n} (|U_a psi(x - k e_a)|^2 - |D_a psi(x + (k+1) e_a)|^2)`. A transverse wave does not depend on x_a, so the n shifted terms give the same sum: `sum_x cos(k x_t) J_a(x) = n sum_x cos(k x_t) psi^dag sigma_a psi(x)`. The transverse mode of the exact link current is n times the spin-current mode (n = 1 or 2 by hop). Run, `linkcheck.mjs`, the kernel's own `nw_shift`, N = 1, L = 6, random field, 3 axes x 2 weights: local law `rho_after - rho_before = -(J_a(x) - J_a(x - e_a))` residual 3.47e-18; total 1.56e-17; link mode against n x spin mode, m = 1 and 2, worst 8.67e-17. I read the spin current at beat ends; the link current's transverse mode is that number times the hop weight. For N walkers both are sums over labels; the pulse moves no position, so it adds no source to the number law (not separately run for N > 1).

**The state that puts nothing in, and what the kick does to it.** The uniform mixture `rho_0 = 1/D` (every position, every spin, D = (2V)^N) is fixed by the beat, by the contact and by every unitary. So the link pulse moves nothing in it: `K rho_0 K^dag = rho_0`, at every order in s. A unitary kick has zero response at this state. The mode is put in by the same generator at an imaginary angle: `rho_s = e^{s J_c/2} rho_0 e^{s J_c/2} / Z = (1 + s J_c)/D + O(s^2)`, a mixture of states of definite position and definite sigma_a whose weights follow the current wave (more walkers moving +a where the cosine is positive). To first order in s the read is `<J_c>(t) = <J_c>(0) x Re C_total(k,t)`; with the tilt on walker 0 alone and the read on walker 0 alone it is `Re C_self(k,t)`. Here

`C_{jl}(k,t) = Tr[J_j(k)^dag(t) J_l(k)] / D`,  `C_self = C_00` (the one-walker view), `C_total = C_00 + (N-1) C_10`.

**Sampling, stated.** By translation invariance the trace over walker 0's position is one position: `C_{j0} = (1/2) E_chi sum_{+-} (+-) <psi_{+-,chi}(t)| J_j(k)^dag |psi_{+-,chi}(t)>`, `psi_{+-,chi}(0) = |walker 0 at the origin, sigma_x = +-1> (x) |chi>`. `chi` is the state of the other N-1 walkers: either every product basis state (position x spin; "enum", exact) or random-phase states (every basis amplitude of modulus D_p^{-1/2}, phase uniform, mulberry32 with the seed in `out/RUNLOG.txt`; "phase"; the +- value is the standard error over the samples). Contact off, the self part does not depend on chi and the cross part cancels between + and -, so the free curve is exact from one N = 1 run.

**Parity class.** Runs use `evenSector: true`: all walkers on even sites, V_class = (L/2)^3. Walkers in different parity classes never meet. A partner shares the tagged walker's class with weight 1/8 in the full box. Run, N = 2, L = 4, all 64 sites, 128 partner states, 6 beats: contact-added self part of the full box = (1/8) x class value to 7 digits at every beat (-1.051296e-3 both at beat 1; -3.080861e-2 both at beat 6); cross likewise.

Checks of the instrument: contact off at N = 2 (L = 6, 54 partner states, 12 beats) equals the N = 1 curve to 9.99e-16 on all six mode reads, cross part <= 7.71e-19. Sampled against exact, N = 2, L = 8, 64 samples: contact-added self at beat 12: -3.991e-2 +- 1.9e-4 against -4.022e-2; at beat 2: -1.826e-3 +- 1.3e-5 against -1.846e-3 (1.5 to 1.7 standard errors at every even beat; the same 64 samples serve every beat, so this is one fluctuation). Norm drift in every correlation run <= 2.6e-12 (N = 4, L = 6; <= 9.4e-14 elsewhere).

## 2. Free streaming and recurrences (contact off, exact)

`C_off(t)`, beats 0 to 12, one walker, even class (`out/free_N1_L*.json`):

```
L= 4 q0: 1 1 1 1 1 1 1 1 1 1 1 1 1
L= 4 y1: 1 -1 1 -1 1 -1 1 -1 1 -1 1 -1 1
L= 6 q0: 1.0000 0.1021 0.6224 0.1189 0.5604 0.3545 0.1651 0.6706 0.2868 0.8790 -0.0654 0.7215 0.1216
L= 6 y1: 1.0000 0.2104 -0.0850 0.0916 0.3857 0.3866 -0.0001 -0.0984 0.1718 0.9287 0.2704 -0.0358 0.1500
L= 8 q0: 1 0 1 0 1 0 1 0 1 0 1 0 1
L= 8 y1: 1 -0.25 0 -0.25 1 -0.25 0 -0.25 1 -0.25 0 -0.25 1
L=10 q0: 1.0000 -0.1895 0.3089 0.1058 0.4962 0.0785 0.3384 0.1981 0.3089 0.0585 0.3457 0.3767 0.1142
L=10 y1: 1.0000 -0.0336 0.2347 0.2381 -0.0725 0.0907 -0.1380 0.0152 0.0127 0.0438 0.0584 -0.1217 0.0213
L=12 q0: 1.0000 -0.0713 0.2587 0.4102 0.1670 0.4288 0.1898 0.5206 -0.0241 0.5177 0.3176 0.1400 0.4908
L=12 y1: 1.0000 -0.1172 0.1851 -0.0242 -0.0890 0.0095 0.0024 -0.1087 0.1354 -0.2658 0.0104 -0.0091 -0.1278
L=16 q0: 1.0000 -0.1445 0.2208 0.3223 0.4486 -0.0945 0.5597 -0.0614 0.4581 0.3264 0.1922 -0.0664 0.8768
L=16 y1: 1.0000 -0.1147 0.2399 0.1664 0.0029 -0.0278 -0.0151 0.1684 -0.0552 -0.1111 0.2360 -0.1748 -0.0086
```

- L = 4: exact recurrence, period 1 beat (q0) and 2 beats (y1). L = 8: exact recurrence, period 2 (q0) and 4 (y1). (Printed to 6 decimals as 1.000000, 0.000000, -0.250000.)
- L = 6, 10, 12, 16: no exact recurrence in 12 beats. The uniform current falls to -0.19 to 0.10 in one beat and then wanders (L = 6 beat 9: 0.879 and 0.929; L = 16 beat 12: 0.877). The hops rotate the spin by a different turn at each class momentum; the mode is the sum of V_class such terms. This is reversible rotation, not a decay. No rate.

## 3. What the contact adds

### 3a. Lab frame, beat by beat

Full tables: `out/ANALYSIS.txt` section B and `show.mjs`. Sample, N = 2, L = 8, exact (128 partner states), uniform current at the recurrence beats (C_off = 1): contact-added self part -1.846e-3, -4.786e-3, -1.127e-2, -1.865e-2, -2.916e-2, -4.022e-2 at beats 2, 4, 6, 8, 10, 12; cross (current found on the partner) +1.466e-4, 4.991e-4, 1.116e-3, 1.900e-3, 2.871e-3, 3.942e-3. N = 2, L = 12, 64 samples: self part -1.284e-4 +- 7.0e-6 (beat 2, C_off 0.2587), -1.024e-3 +- 1.1e-5 (beat 7, C_off 0.5206), -1.855e-3 +- 1.6e-5 (beat 12, C_off 0.4908).

Where C_off is not small the contact acts as a factor on the free curve. `g(t) = -ln(C_on/C_off) V_class / ((N-1) t)` in half-cell^3 per beat, beats with |C_off| >= 0.1:

| N, L (V_class), partner states | g self, uniform current | g total (self + cross) |
|---|---|---|
| 2, 4 (8), exact 16 | 0.0676 (t=1), 0.1344 (2), 0.2626 (4), 0.4699 (8), 0.5589 (12) | 0.0557, 0.1103, 0.2120, 0.3520, 0.3659 |
| 2, 6 (27), exact 54 | 0.0680 (1), 0.0679 (2), 0.0810 (4), 0.1061 (8), 0.1723 (12) | 0.0532, 0.0548, 0.0598, 0.0609, 0.0887 |
| 2, 8 (64), exact 128 | 0.0591 (2), 0.0768 (4), 0.1506 (8), 0.2190 (12) | 0.0544, 0.0687, 0.1352, 0.1971 |
| 2, 10 (125), 64 samples | 0.0552+-0.0032 (2), 0.0601+-0.0012 (4), 0.0643+-0.0013 (8), 0.0684+-0.0009 (11) | 0.0553, 0.0531, 0.0539, 0.0596 |
| 2, 12 (216), 64 samples | 0.0536+-0.0029 (2), 0.0599+-0.0009 (5), 0.0608+-0.0007 (7), 0.0656+-0.0006 (9), 0.0682+-0.0006 (12) | 0.0427, 0.0565, 0.0536, 0.0604, 0.0615 |
| 3, 4 (8), exact 256 | 0.0676 (1), 0.1343 (2), 0.2618 (4), 0.4526 (8), 0.4868 (12) | 0.0557, 0.1102, 0.2110, 0.3342, 0.3192 |
| 3, 6 (27), 32 samples | 0.0668+-0.0043 (1), 0.0681 (2), 0.0810 (4), 0.1054 (8), 0.1705 (12) | 0.0550, 0.0551, 0.0591, 0.0597, 0.0857 |
| 3, 8 (64), 6 samples | 0.0592 (2), 0.0770 (4), 0.1509 (8) | 0.0547, 0.0693, 0.1356 |
| 4, 4 (8), 64 samples | 0.0676 (1), 0.1344 (2), 0.2613 (4), 0.4372 (8), 0.4438 (12) | 0.0552, 0.1097, 0.2095, 0.3183, 0.2931 |
| 4, 6 (27), 3 samples | 0.0675+-0.0006 (1), 0.0678 (2), 0.0811 (4), 0.1101 (6) | 0.0585, 0.0548, 0.0595, 0.0719 |

Reads:
- **Linear in partners.** Per partner, N = 3 and N = 4 repeat N = 2 at the same L: L = 6, beats 1, 2, 4: 0.0680/0.0668/0.0675, 0.0679/0.0681/0.0678, 0.0810/0.0810/0.0811 (N = 2/3/4); L = 8, beats 2, 4, 8: 0.0591/0.0592, 0.0768/0.0770, 0.1506/0.1509 (N = 2/3). Ratio to N = 2 over all beats run: L = 6: 0.9824 to 1.0042 (N = 3), 0.9919 to 1.0007 (N = 4); L = 8: 1.0012 to 1.0027 (N = 3). At L = 4 (3 and 4 walkers on 8 class sites) the ratio is 1.0000 and 1.0008 at beat 1 and falls to 0.8710 and 0.7941 at beat 12.
- **The collective mode is not protected.** Summing the current over all walkers does not restore the mode: total/self = 0.921 at beat 2 and 0.896 to 0.900 at beats 4 to 12 (N = 2, L = 8, exact); 0.713 to 1.072 at L = 10 and 0.795 to 1.064 at L = 12 (sampled; the cross part there carries a standard error of 2e-5 to 6e-5). One pulse on a coincident pair, partner spin mixed (`pulse.mjs`, kernel `collide()`): self retention 0.9894043786 (loss 1.0596e-2), 8.0588e-3 handed to the partner, 2.5369e-3 lost to the pair (the q A (x) A term does not keep the total spin). Hand formula for the retention, `cos^2(theta/2)/3 + (2/3)[cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q)]` = 0.9894043786. Two pulses in a row at coincidence lose 4.1974e-2 (3.961 x one pulse: coherent), six lose 3.4053e-1 (32.139 x).
- **Same at k = 0 and at k = 2 pi/L**: y1 columns in `out/ANALYSIS.txt` B repeat the q0 columns (L = 12: 0.0561+-0.0031 at beat 2, 0.0653+-0.0010 at beat 9, 0.0680+-0.0018 at beat 12).

### 3b. Echo: the joint inverse returns, the one-walker inverse does not

Forward T beats with the contact on. Then (a) the kernel's own inverse, T beats: the fine state; (b) the free inverse, T beats (the inverse a view holding one walker can run): `E_self(T)`, and the loss `R(T) = 1 - E_self(T)`. (b) removes free streaming and every recurrence exactly: contact off, R = 0. `g_echo = R V_class / ((N-1) T)`.

| N, L (V_class), partner states | (a) largest amplitude error; mode back | (b) g_echo at T = 1, 2, 4, 8, 12 [half-cell^3 per beat] |
|---|---|---|
| 2, 4 (8), exact 16 | 4.96e-15; 0.999999999999999 | 0.0673, 0.1322, 0.2461, 0.3749, 0.3784 |
| 2, 6 (27), exact 54 | 9.77e-16; 1.000000000000002 | 0.0611, 0.0679, 0.0813, 0.1092, 0.1519 |
| 2, 8 (64), exact 128 | 1.50e-15; 1.000000000000000 | 0.0563, 0.0591, 0.0766, 0.1492, 0.2145 |
| 2, 10 (125), 16 samples | 3.82e-17; 1.000000000000000 | 0.0554+-0.0013, 0.0566+-0.0007, 0.0622+-0.0005, 0.0686+-0.0003 |
| 2, 12 (216), 16 samples | 3.47e-17; 1.000000000000003 | 0.0573+-0.0015, 0.0575+-0.0009, 0.0597+-0.0006, 0.0633+-0.0004 |
| 2, 16 (512), 8 samples | 1.73e-17; 1.000000000000000 | 0.0555+-0.0018, 0.0565+-0.0010, 0.0606+-0.0006 |
| 2, 20 (1000), 4 samples | 1.14e-17; 1.000000000000001 | 0.0547+-0.0010, 0.0555+-0.0009, 0.0591+-0.0004 |
| 3, 4 (8), 64 samples | 5.90e-16; 0.999999999999999 | 0.0669, 0.1299, 0.2304, 0.2981 |
| 3, 6 (27), 8 samples | 5.03e-17; 0.999999999999987 | 0.0609, 0.0678, 0.0809, 0.1077 |
| 3, 8 (64), 3 samples | 1.21e-17; 1.000000000000000 | 0.0564, 0.0591, 0.0765 |

Raw losses, N = 2: L = 12: R = 2.6531e-4 +- 7.0e-6, 5.3274e-4, 1.1050e-3, 2.3444e-3 at T = 1, 2, 4, 8 (read at k = 2 pi/L: 2.6525e-4, 5.3269e-4, 1.1047e-3, 2.3427e-3). L = 20: 5.4653e-5 +- 1.0e-6, 1.1098e-4, 2.3654e-4 at T = 1, 2, 4. L = 8: 8.7962e-4, 1.8465e-3, 4.7862e-3, 1.8653e-2, 4.0223e-2 at T = 1, 2, 4, 8, 12. L = 4: 8.4104e-3, 3.3039e-2, 1.2304e-1, 3.7494e-1, 5.6757e-1.

Reads:
- (a) The fine state returns in every regime. The mode is held by the joint state.
- (b) The one-walker view does not hold it: R(T) > 0, linear in N-1 (N = 3 over N = 2 per partner: 0.9966, 0.9985, 0.9951, 0.9857 at L = 6, T = 1, 2, 4, 8; 1.0026, 1.0000, 0.9985 at L = 8, T = 1, 2, 4; 0.9947, 0.9826, 0.9363, 0.7951 at L = 4) and in 1/V_class (g at T = 1 flat from L = 8 to L = 20).
- At L = 8 the echo loss equals the lab-frame loss at the recurrence beats (1.8465e-3 against 1.846e-3 at beat 2; 4.0223e-2 against 4.022e-2 at beat 12): two readings of one number.
- R(T)/T is not constant. L = 4: g(T)/g(1) = 1.964, 2.859, 3.657 at T = 2, 3, 4 (the loss grows as T^2) and 5.624 at T = 12 (it saturates): the free beat brings the mode back every beat and the pulses add coherently. L = 8: g(12)/g(1) = 3.811. L = 6: 2.487. L = 10, 12, 16, 20: g(2)/g(1) = 1.021, 1.004, 1.018, 1.015 and g(4)/g(1) = 1.121, 1.041, 1.092, 1.082; g(8)/g(1) = 1.238 (L = 10), 1.105 (L = 12). The rise at T = 4 does not fall with V_class from L = 10 to L = 20, so it is not shown to be a finite-box effect.

## 4. The rent, stated

Per beat, tagged walker's current mode, contact-added, full box at density N/L^3 per half-cell^3 = 8N/L^3 per cell^3 (`out/ANALYSIS.txt` D, from the echo at T = 1):

| N, L | density / cell^3 | Gamma per beat | Gamma per frame | gamma_2 half-cell^3/beat | gamma_2 cell^3/frame | k per cell (y1) | Gamma/k^2 cells^2/frame | mean free path / L |
|---|---|---|---|---|---|---|---|---|
| 2, 4 | 2.500e-1 | 1.051e-3 | 3.504e-4 | 0.0673 | 2.803e-3 | 3.1416 | 3.551e-5 | 1.43e3 |
| 2, 6 | 7.407e-2 | 2.827e-4 | 9.423e-5 | 0.0611 | 2.544e-3 | 2.0944 | 2.148e-5 | 3.54e3 |
| 2, 8 | 3.125e-2 | 1.100e-4 | 3.665e-5 | 0.0563 | 2.346e-3 | 1.5708 | 1.485e-5 | 6.82e3 |
| 2, 10 | 1.600e-2 | 5.543e-5 | 1.848e-5 | 0.0554 | 2.310e-3 | 1.2566 | 1.170e-5 | 1.08e4 |
| 2, 12 | 9.259e-3 | 3.316e-5 | 1.105e-5 | 0.0573 | 2.388e-3 | 1.0472 | 1.008e-5 | 1.51e4 |
| 2, 16 | 3.906e-3 | 1.356e-5 | 4.520e-6 | 0.0555 | 2.314e-3 | 0.7854 | 7.328e-6 | 2.77e4 |
| 2, 20 | 2.000e-3 | 6.832e-6 | 2.277e-6 | 0.0547 | 2.277e-3 | 0.6283 | 5.768e-6 | 4.39e4 |
| 3, 4 | 3.750e-1 | 2.091e-3 | 6.971e-4 | 0.0669 | 2.789e-3 | 3.1416 | 7.063e-5 | 7.17e2 |
| 3, 6 | 1.111e-1 | 5.635e-4 | 1.878e-4 | 0.0609 | 2.536e-3 | 2.0944 | 4.282e-5 | 1.77e3 |

(Gamma = R(1)/8 with all walkers in one class; mean free path = 6 half-cells a beat / Gamma. In the class runs themselves Gamma is 8 times larger and the ratio 8 times smaller (717/8 at N = 3, L = 4). At the largest T the smallest full-box ratio is 1.61e2, N = 3, L = 4, T = 8.)

- **Gamma(k), contact part**: `Gamma_c = gamma_2 x (partners per half-cell^3)`, the same at k = 0 and k = 2 pi/L (echo loss read at y1 over read at q0, T = 1: 1.0017, 1.0028, 0.9998, 1.0006, 1.0018 at L = 8, 10, 12, 16, 20; 1.0149 at L = 6; 1.0743 at L = 4). It is a rate within 10.5 % over 8 beats at L = 12, within 23.8 % at L = 10, within 9.2 % over 4 beats at L = 16.
- **nu(k) = Gamma/k^2**: the column above, 5.8e-6 to 7.1e-5 cells^2 per frame at k = 2 pi/L. Because Gamma_c does not fall with k, this number is proportional to 1/k^2 and is not a viscosity. At k = 0 the rate is the same and nu is not defined.
- **No rate exists** (a) for the mode as a whole in any box run: contact off it rotates and recurs (section 2), and the contact changes it by 5.5e-5 (N = 2, L = 20) to 1.7e-2 (N = 3, L = 4) of itself in the first beat (class runs); (b) for the contact part at L = 4 and L = 8 (exact recurrence: the loss grows like T^2) and at L = 6 beyond about 4 beats; (c) for any hydrodynamic reading: the mean free path is 1.6e2 to 4.4e4 box sides. Mean free path below L/2 pi needs (partners per half-cell^3) x L above 12 pi / gamma_2 = 658 to 690 per half-cell^2 (L = 8 to 20 values), e.g. L near 700 half-cells at one partner per site, where pair additivity is itself untested. No exact tensor reaches it (N <= 6).

## 5. gamma_2

`gamma_2` = contact-added relaxation rate of one walker's current mode per unit density of partners (all partners, any parity class), from the echo:

| L | 4 | 6 | 8 | 10 | 12 | 16 | 20 |
|---|---|---|---|---|---|---|---|
| gamma_2 at T = 1, half-cell^3 per beat | 0.0673 | 0.0611 | 0.0563 | 0.0554+-0.0013 | 0.0573+-0.0015 | 0.0555+-0.0018 | 0.0547+-0.0010 |
| at T = 4 | 0.2461 | 0.0813 | 0.0766 | 0.0622+-0.0005 | 0.0597+-0.0006 | 0.0606+-0.0006 | 0.0591+-0.0004 |

- L-dependence: falls from 0.067 (L = 4) to a plateau 0.055 to 0.057 for L = 8 to 20 at one beat. In cells and frames: 0.0547/24 = 2.277e-3 cell^3 per frame at L = 20.
- Pair-additive: echo, N = 3 over N = 2 per partner 0.9857 to 1.0026 (L = 6 and 8, T = 1 to 8), 0.9947 at L = 4, T = 1; lab frame, N = 4 over N = 2 at L = 6: 0.9919 to 1.0007 (beats 1 to 6).
- Against a count: six independent pulses a beat, each meeting with probability 1/V_class and each losing 1.0596e-2, give 0.063574. The run value over it: 1.058 (L = 4), 0.960 (L = 6), 0.886, 0.872, 0.901, 0.874, 0.860 (L = 8, 10, 12, 16, 20).
- It rises with the number of beats (table). The many-beat limit in a box larger than the pair's reach (12 half-cells of relative travel a beat per axis) was not run: that needs L > 12 T.

## 6. Side read: the record's link jets on the record's state

`linkjet.mjs` = `channels.mjs` `current`: unitary link `A_x = s cos(2 pi y/L)` held on all labels, state = every label in k = 0 with spin up z (a state that carries a uniform z current), full coordinates, s-jets. First derivative of the overlap: 0 (<= 2.5e-14). `tangentNorm2` (time-summed current correlator), contact off / on:
N = 2, L = 4: 4, 0, 4, 0 / 3.99730870, 0.00510969, 3.98259850, 0.02026041 (beats 1 to 4). N = 2, L = 6: 1, 4, 9, 16 / 1.00083682, 4.00165041, 9.00028319, 15.99108189. N = 3, L = 4: 6, 0, 6, 0 / 5.99201477, 0.01582893, 5.94873732, 0.06221134. Survival of the aligned state, N = 2, L = 4: 0.99946747, 0.99787974, 0.99526619, 0.99167505.
This instrument returns a cumulative second moment that grows as t^2 (L = 6) or recurs (L = 4). It gives no decay rate. Dead end for a rent.

## 7. Not run, and inferences marked

- INFERENCE, not run: the uniform mixture has one additive conserved density (walker number). Lattice momentum is conserved only as a phase (modulo the reciprocal lattice) and a pair takes every momentum transfer with equal weight, so no additive transverse momentum density is protected there. On this reading the uniform mixture has number diffusion and no shear viscosity at any box size. The test: tilt and read `sum_j sin(2 k_{j,a}) cos(k x_{j,t})` (a momentum density) with the same instrument; not run.
- Not run: any state other than the uniform mixture (no cold or thermal reference state exists on record; campaign A11). A unitary link kick needs such a state to have any response.
- Not run: L >= 24, N >= 5, N = 3 at L >= 10, N = 4 at L >= 8, more than 12 beats, other theta or q, the other transverse axis pairs as kick axes (z1, y2, x1 reads are stored only).
- Not run: `kernel_contact_simd.wasm` (`pair_*`). The N = 2 walkers tier equals it by the record (2.20e-17, `RCA_N_WALKER_RESULTS.md`); the fixed-K relative sector with `pair_momentum` would give the same trace sector by sector and reach L = 24, but the K/2 twist convention was not worked through.
- The sampled numbers carry the stated standard errors; the exact ones (enum) carry none.
