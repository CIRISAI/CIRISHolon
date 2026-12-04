# Review of DRIFT1_STAKE_V2

11 blockers, 9 fixables. Checked and found correct: T1 (every sub-step angle is `c k[axis]`, so the rescale is exact), T3 (both derivatives re-derived), T4 (direction of the index shift re-derived), the T5 proof (the adiabatic sum is order-independent; a retraced path gives zero Berry term), the moments `5/18`, `sqrt2/18` and the ratio `5/9`, the `sigma_tot` minimisation, `Q(6.5) = 4.0e-11`, the 0.33 bound for n = 36, the counts 108, 36/60/12, 504, the class speed ranges, the function names. No numerical check was run on any staked point.

## Blockers

**B1. The drive is not a function of `k` mod 2pi, and the text never says which lift (sections 2, 3, 7, 8, 9).**
`S_a k` scales the number `k_a`, not the angle mod 2pi. `omega` has period 2pi in `k_a`; `omega(S_a k)` does not. In the walker the FFT runs on 2L half-cells, so `k_h` and `k_h + pi` carry the same undriven beat (the `A` pair and `C` give `+1`) and different driven beats (shift phase `(1+lambda) z k_h`). Each mode has two lifts per axis. At `j_a = 4` (`k_a = +-pi`) the multiplier is discontinuous, and `c1` changes the sign of its `k_a H_ab` term between the two representatives. Several of the 108 have `j_a = 4`. P1's arithmetic "`|k_a| <= pi`" silently assumes a centred lift. "Everything is a function of `k` alone, so both lattices give identical numbers" is false until a lift is fixed. G-T1 cannot see this, because both sides use the same `k`.
Fix: in section 2 define `k_a = 2 k_h`, with `k_h` in `(-pi/2, pi/2]`, so `k_a = pi j_a/4` with `j_a` in `{-3..4}`. Say the walker's packet lives in that sector and the walker's `k_h` grid uses the same representative. For `j_a = 4`, report both `k_a = +pi` and `k_a = -pi` as two columns. Choose the three packet patterns among those with no `j_a = 4`. Add to G-W3 that the walker's per-site `k_a` equals the mode-level `k_a`.

**B2. "D", the displacement per cycle, has two definitions (T5, C5a, C5d, G-0, G-RT, C-L, P8, (ii)).**
T5 defines `D = 3 sum_t v`, which contains the free drift `3 N_c v(k)`, about 100 cells. G-0 demands `D = 0` at `eps = 0`. C-L says the cycle displacement is `3 N_c`. P8 filters `|D_R| > 1e-6`, and with the total this filter is always true and the 5 % test cannot fail. The expansion `sum_n` has no start index. P8 does not say adiabatic or exact. "Odd part" is `eps`-odd in section 6, but section 9 and plant 8 sometimes read it as reversal-odd.
Fix: define `D := (displacement over one cycle) - 3 N_c v(k)`, the drive part, so `n` runs from 1. Define `D_tot = D + 3 N_c v`. Rewrite C-L as "`D = 0`, `D_tot = 3 N_c`". State that P8 reads the adiabatic `D_R` and its `eps`-odd part `(D(eps) - D(-eps))/2`, and that the reversal-odd quantity is only (iii).

**B3. "Pattern" and "+" are undefined, so the sign of `v` is not fixed (sections 2, 7).**
At each held `k` both eigenstates (Bloch vector `+n` and `-n`) are free under the read. They have velocities `+-grad omega/3`. The text says "the `+` eigenvector" and `v = grad omega/3` without saying which eigenvalue `+` is. Only G-PKT0 would expose a wrong sign, and it is not a named conviction.
Fix: define `u_+(k)` as the eigenvector of the beat whose group velocity is `+grad omega/3`, equivalently the one the walker moves with `x_c` increasing by `3 N v` at `eps = 0`. State that the `-` pattern is the sign mirror (`v, c1, D -> -v, -c1, -D`) and is not read.

**B4. "Work per cycle" and `omega_0` are undefined (T6, (c), (iv)).**
`W = -2 omega_0 p_-` does not say whether `omega_0 = omega(k)` or `omega(S_a(eps c_0) k)`. At the cycle's end `lambda = eps c_0`, so the correct band half-width is the driven one. The two differ by `eps k_a d_a omega`, about 5 % at `eps = 0.05`. The `p_-` basis is also unnamed.
Fix: "`omega_0 := omega(S_a(eps c_0) k)`; `p_-` is the weight of the final state in the lower band of the beat at `lambda = eps c_0`; for H's ramp, at `lambda = eps`."

**B5. C3c's proof leans on an empirical bound (C3c, G-LIM).**
It cites PERIOD-SPEEDS-1 P1, a survey of 32-lattice modes read to `1 + 1e-6`, as if it held at every `k`. It is used at the off-lattice point `S_a k`. As written the "proof" has a gap.
Fix: replace with: "`omega` is the geodesic distance on `S^3` of the product of the 15 factors from the identity. It is 1-Lipschitz in each factor's angle. Axis `a`'s angles sum to `3 k_a` over the beat, so `|d omega/d k_a| <= 3` and `|v_a| <= 1`." Keep "`1 + lambda` is reached at `(k_a, 0, 0)`".

**B6. P4 and CH use `F_O^own` on 36 orbits, but it is defined only for 12 (section 6(f), P4, CH, section 9).**
HELD-CHARGE-1 (stake line 153) defines `F_O^own` with one place `p_j` per member. Only the 12 one-place size-3 orbits have it. For the other 24 orbits it is a two-reader quantity. The 0.33 bound is the n = 36 bound; for n = 12 it is 0.576.
Fix: use `C_O` (HELD-CHARGE-1, defined for every orbit from the weighted `C_k`) on the 36 orbits with bound 0.33. Add a second line for `F_O^own` on the 12, bound 0.576.

**B7. Plant 18's named check does not exist.**
It names "G-T1 against the walker", but G-T1 is mode-level. G-PKT0 is at `eps = 0`. G-K cannot see a rounded shift, since a rounded shift is still unitary. The only thing that would catch the plant is P9, a prediction; PKT-DIFF does not fire B0, and the plant would pass.
Fix: add gate **G-WK**. For a single plane wave (three patterns, three axes, `lambda` in `+-{0.0125, 0.025, 0.05}`), one beat of the walker with its transforms equals the 2x2 product `q_P(S_a k)` applied to the spinor, to `1e-12`. Name G-WK as the check for plant 18.

**B8. G-J: the truncation is stated as `e^4 c5` and is `4 e^4 c5` (section 8).**
Richardson `[4D(h) - D(2h)]/3` leaves `-4 h^4 c5`, not `h^4 c5`. At `h = 0.0125`, `|c5| = 10` that is `9.8e-7`, equal to the `1e-6` bar, so "at least 25 times the derived error" is false (about 1x for `c1`; the `c2` bar has about 12x). The bound `|c5| <= 10` is also "borne out by the printed estimate", which comes after the gate.
Also, the finite-difference `v(k; eps)` of G-J is unspecified. If it is the T1 formula `S v(S k)`, plant 3 (omit `S_a`) is in both the closed form and the check, and G-J passes it.
Fix: bars `1e-5` for `c1` and `2e-4` for `c2` (10x the derived error at `|c5|, |c6| = 10`). Define the check's `v(k; eps)` as `group_velocity` (step `1e-6`) of `beat_driven`, independent of T1.

**B9. G-K's derivation does not support its bar (section 8).**
"960 sub-steps, each a pair of transforms at `1e-15` per amplitude" sums to `9.6e-13` per amplitude, so `1.9e-12` in a weight. That is above the bar `1e-12`. The quoted `2e-13` is not derived from the stated numbers. An honest run can turn this gate red.
Fix: bar `1e-11`, or derive the random-walk figure (`sqrt(960) x 1e-15 x 2 = 6e-14`) and keep `1e-12`.

**B10. The box has no margin for the driven curvature (section 7, G-WRAP).**
`Lambda` is taken from the undriven Jacobian of `v`. Under the drive it is `S H(S k) S`, up to `(1+eps)^2 = 1.1025` larger, so the spread is up to 1.05 times larger. At `Lambda = 0.5`, `6.5 sigma_tot = 63.7` against `L/2 = 64`, a 0.5 % margin. At 1.05 times, the weight beyond `L/2` is about `Q(6.19) x 6 = 3.7e-9`, above G-WRAP's `3e-10`. G-WRAP then fails on a correct run. G-WRAP's `3e-10` also sits within 1.25x of the derived `2.4e-10`.
Fix: compute `Lambda` as the maximum over `|lambda| <= 0.05` of the spectral norm of `S H(S k) S`, or multiply `sigma_tot` by `1.1025` in the box rule; set G-WRAP's bar to `1e-9`, and the tail-to-centre bound `6 Q(6.5) L` to match.

**B11. G-FL's second conjunct cannot fail (section 8).**
`omega_jets(k)` takes no `Drive`, and the walker has no flavour input, so "bit for bit" is true for any correct code. Plant 17 has no convicting gate either, because the walker has no `Drive` argument to misread.
Fix: give the walker an optional `FlavourDrive` parameter that must be ignored, and make G-FL assert equal bit patterns with it present and absent. Otherwise drop the conjunct and keep the share-moves check, and drop plant 17.

## Fixables

1. Section 7: `sigma_k = 1/sqrt(2 Lambda N)` is `0.0722` for `Lambda = 0.5` and `0.0510` for `Lambda = 1` (N = 192). The text gives `0.102` and `0.072`, which is `1/sqrt(Lambda N)`. `sigma_tot` (9.8, 13.9) is right. Grid steps are `2pi/128 = 0.0491` and `2pi/256 = 0.0245`, so the "nearest multiple" is 1 step at L = 128 and 2 steps at L = 256; the printed `sigma_tot` then differs from 9.8, and the box rule already takes care of it.
2. `Lambda` names two things: the Jacobian of `v` (sizing) and `d^2 v` (finite-width bias, "|grad^2 v| = Lambda"). The definition "`max |H_ab|` over the spectral norm of `d_a v_b`" is garbled. Use `Lambda_1 = max` over the 108 of the spectral norm of `H`, and `Lambda_2` for `d^2 v`.
3. Section 12 says "Gates 17"; section 8 lists 18 (G-A, G-X, G-V, G-W3, G-T1, G-J, G-0, G-K, G-S1, G-RT, G-ORB, G-SUM, G-LIM, G-C3a, G-FL, G-DRESS, G-WRAP, G-PKT0). It will be 19 with G-WK. "972 reads" is 108 x 3 x 3 for one sign; with `+-eps` it is 1,944.
4. G-W3: `Walk3` starts only from the centre delta and has no state setter, on a fixed 64 half-cell lattice (`walk3.rs` `new`, `L = 64`). Say "from the centre delta" (it exercises every `k`), or add a setter.
5. G-LIM over all 32,768 modes includes the cone modes (`|v_vec| < 1e-12`, `CONE_BAR`), where `omega_jets` divides by `s = 0`. Say G-LIM uses the finite-difference `group_velocity` of `beat_driven` and skips cone modes.
6. P3: by T4 the set `{|c1^a(sigma^j k)|}_j = {|c1^{a-j}(k)|}_j` is the same for every `a`, so `s_{O,a}` does not depend on `a` and "on some axis" is vacuous. It is each member's axis anisotropy. Say so; it changes no branch.
7. T6 swing: `Delta e_bar = (eps^2/2)<c^2> ... + O(eps^4)` holds for S only. For R there is an `eps^3 <c^3>/6 k_a^3 d_a^3 omega` term.
8. Section 3, R: "for `psi` not a multiple of `pi/2`" should be "not a multiple of `pi`" (`c(-th) = c(th + s)` needs `s = 0`, hence `psi = -psi`). The claim as written is true but stronger than needed.
9. Section 7 "Drift to read": `2.4 |c1|` cells at `eps = 0.0125` (192 x 0.0125) and the bar counts (2.4e7, 1.2e6) are correct; the smallest `|c1|` is `|v_a|` and may be far below 0.05 (period 6 along-axis minimum is `0.016510`, giving `0.4` cells, still 4e6 bars). Fine as stated; mention it.
