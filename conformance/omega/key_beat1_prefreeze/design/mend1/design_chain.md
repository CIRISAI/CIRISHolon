# KEY-BEAT-1 mend 1, designer "chain" (A2): CHAIN, JOINT, DEPTH, TEXT

Holes: BA H2, RE H3 (CHAIN, D8 in full), BA H8, HO H22, the DEPTH bullets of RE H8 (DEPTH), BA H9, HO H15 (TEXT).
Every check below is on synthetic matrices, synthetic states or synthetic text, seeds and sizes stated; no model, weight,
state of any model or staked quantity was computed. Scripts, all in
`/tmp/claude-0/s/198441886345/scratchpad/keybeat/mend1/chain/`, run under `nice -n 19`, 2 threads:

| script | what |
|---|---|
| `quantiles.py` | normal and Student t tails (own code: erfc; incomplete beta by Lentz's continued fraction), checked against table values `t_15(.025) = 2.131450`, `t_7(.025) = 2.364624`, `t_15(.005) = 2.946713`, `t_7(.005) = 3.499483`, `t_15(.0005) = 4.072765`, `t_7(.0005) = 5.407883` |
| `kb_chain.py`, `scan_ba_h2.py` | Lean's beat as synthetic states (D = 3 nb, blocks of three axes, frame 0 = `[(0,1),(1,1),(2,2),(1,1),(0,1)]`, turn `a+1 mod 3`, `StraightLine.lean:156-162, 426`), quarter polar fits, draft 1's `chi` and D8's `r_t` |
| `kb_chain_m.py`, `aniso_check.py`, `bound_check.py` | D8's `r_t` and two matrix variants under direction-dependent shrinkage |
| `kb_asym.py`, `asym_read2.py`, `unit_check.py` | the statistic staked below (`e_t`), its unit and the null replicates |
| `carrier_check.py` | `e_t` on D6's additive carrier, synthetic base states |
| `depth_check2.py` | DEPTH's group-pair test: null calibration and G13's depth cases |
| `text_check.py` | TEXT's group SE on synthetic story text, G13's text cases |

Outputs: `scan_D48_s101.txt`, `scan_D48_s202.txt`, `scan_D192_s303.txt`, `null_asym.txt`, `null2_lin.txt`,
`null2_aniso.txt`, `nl_scan.txt`, `asym_D192.txt`, same directory.

---

## BA H2

**Hole.** Draft 1's `chi` is biased by fit noise: a chain that holds reads CHAIN-BREAKS at moderate noise, and the reversed
plant reads no break at high noise.

**Checked.** `KEY_BEAT1_STAKE.md:309-314` (chi, mu, `s_C`), `:569-570` (S-CHAIN), `:394-401` (G12 at noise `2^-8` only).
Reproduced BA's scan with `scan_ba_h2.py`: `x_(t+1) = c R_t x_t + (1 - c^2)^(1/2) e_t`, `R_t` Lean's beat, 240 chains,
bar 4.4954, c = 1, .98, .95, .9, .8, .6, .4, .2.

- D = 48 (16 blocks), 256 windows a quarter, seed 101: draft 1's `chi` in order breaks 0, 0, 0, 236, 240, 0, 0, 0 of 240;
  reversed 240 at c >= 0.8 and 0 at c <= 0.6. Seed 202: in order 0, 0, 0, 240, 240, 0, 0, 0. BA H2 stands as written.
- D = 192 (64 blocks), 1,024 windows a quarter (the stake's sizes), seed 303: `chi` in order 0, 0, 0, 240, 240, 237, 0, 0;
  reversed 240 at c >= 0.8, 239 at 0.6, 0 at 0.4 and 0.2.
- Position keys' median cross-quarter `m` at D = 192: 0.0043 (c = .98), 0.0112 (.95), 0.0242 (.9), 0.0575 (.8), 0.1766
  (.6), 0.4751 (.4), 0.8560 (.2). BA's 0.024 at c = 0.9 is confirmed.

D8's replacement `r_t` (attenuation-corrected agreement, `a_CK / (a_CC a_KK)^(1/2)`) fixes the isotropic scan (in order
HOLDS at c = 1 to 0.9, VOID at 0.8 and below; reversed BREAKS 240 of 240 at c = 1 to 0.9, VOID below; D = 192 seed 303
and D = 48 seeds 101, 202), but it is false on direction-dependent noise (section "D8 found wrong" below): it breaks a
chain that holds in 198 to 240 of 240 positions. The statistic staked here, `e_t`, the antisymmetric share of `C^T M`,
holds in order and breaks reversed at every c where it is not VOID, isotropic, direction-dependent and nonlinear:

| case (D = 192, 1,024 a quarter, `asym_D192.txt`) | in order | reversed |
|---|---|---|
| c = 1, seed 901 | HOLDS, 240 read, max z 3.12 | BREAKS 240, median `e` 0.441 |
| c = 0.98 | HOLDS, max z 2.50 | BREAKS 240, median 0.441 |
| c = 0.9 | HOLDS, max z 2.11 | BREAKS 240, median 0.440, min z 46.6 |
| c = 0.8 | VOID (0 read) | VOID (0 read) |
| half the blocks c = 0.99, half 0.85, seed 902 | HOLDS, max z 2.06 | BREAKS 240, median 0.426 |
| 0.98 / 0.90, seed 903 | HOLDS, max z 2.33 | BREAKS 240, median 0.432 |
| NL-BEAT g = 1.2, sigma = 0.1, seed 904 | HOLDS, max z 2.50 | BREAKS 240, median 0.465 |
| NL-BEAT g = 1.2, sigma = 0.3, seed 904 | VOID (0 read) | VOID (0 read) |

At D = 48, 256 a quarter (same `D / n`, 0.1875, as the staked 192 / 1,024): c = 1, .98, .95, .9 HOLDS in order and
BREAKS reversed, .8 and .6 VOID (seed 101); half-block pairs 0.98/0.90, 0.99/0.85, 0.99/0.80, 0.995/0.90, 0.99/0.6 HOLD in
order and BREAK reversed (seeds 631 to 637). Family level: 36 in-order nulls (seeds 611 to 622 at c = .98, .95, .9) and 7
direction-dependent nulls all read HOLDS; largest in-order z 3.77 against 4.4954; smallest reversed z 12.49
(`null2_lin.txt`, `null2_aniso.txt`).

**Fix.** Rule CHAIN below (replaces section 6, rule CHAIN), the bar sentence (joins section 6, Bars from counts), G12's
CHAIN cases (replaces section 8, G12's CHAIN sentences) and S-CHAIN (replaces section 19's S-CHAIN).

| BA | chi biased by fit noise; reversed plant blind at high noise | BA's scan reproduced at D = 48 (seeds 101, 202) and at the staked D = 192, 1,024 a quarter (seed 303); new `e_t` over the same scan plus direction-dependent and nonlinear schedules, 43 null replicates | fixed: section 6 rule CHAIN (`e_t`, unit with matching correlation, floor, VOID), section 8 G12 CHAIN cases, section 19 S-CHAIN and S-CHAIN-READ |

## RE H3

**Hole.** CHAIN-HOLDS is not what the table says: on an exactly 15-periodic schedule a mild nonlinearity breaks draft 1's
chain at every position, so JOINT reads BEAT-SPLIT where the table wants BEAT-HELD.

**Checked.** `KEY_BEAT1_STAKE.md:94-103, 309-318, 569-570`. NL-BEAT `x_(t+1) = tanh(g R_t x_t) / g + sigma e_t`, R_t
Lean's beat (`asym_read2.py nl`, `nl_scan.txt`, D = 48, 256 a quarter, seed 801; D = 192 seed 904 above):

| g / sigma | in order | reversed |
|---|---|---|
| 0.5 / 0.1 | HOLDS, max z 2.96 | BREAKS 240 |
| 0.5 / 0.3 | HOLDS, max z 3.53 | BREAKS 240 |
| 1.2 / 0.1 | HOLDS, max z 3.19 | BREAKS 240 |
| 1.2 / 0.3 (RE H3's point) | VOID | VOID |
| 1.2 / 0.5, 2 / 0.3, 4 / 0.3 | VOID | VOID |
| 2 / 0.1 | VOID (6 read, none breaks) | BREAKS (5 of 5 read) |

RE H3's 26 of 26 breaks at g = 1.2, sigma = 0.3 are draft 1's noise bias (its own linear control at noise 2.5 reached
`chi / s_C` 4.12): with `e_t` the lag-15 cross-covariance there sits under its floor and CHAIN reads VOID, so JOINT reads
BEAT-CHAIN-VOID, never BEAT-SPLIT. At (1.2, 0.1) the nonlinear beat holds: with Gaussian states, Stein's lemma gives
`E[tanh(g R x) x^T] = E[g tanh'] R Sigma`, a multiple of the beat's key, so the composition holds to first order and the
test reads it. RE H3's second defect (`s_C` from K's noise alone) is fixed by the unit below, which is the spread of `e_t`
itself across matchings.

A finding RE H3 points toward and the carrier of record makes concrete: keys of a state that is a sum of a beat and other
dynamics do not compose. On D6's additive carrier (`carrier_check.py`, synthetic base `x_(t+1) = 0.9 Q x_t + 0.19^(1/2)
e_t`, Q one Haar rotation, D = 48, 256 a quarter, seeds 1201, 1202) the in-order `e_t` is significant at every position
but small, falling as `a^-4`: a = 16, `e` 2.09e-4 to 3.12e-4 (z 44 to 51); a = 8, 3.41e-3 to 4.26e-3; a = 4, median
0.057; reversed 0.250 to 0.554 at a = 16 and 8. So BREAKS needs a size as well as a z: `e_min = sin^2(0.1) = 0.009967`,
the antisymmetric share of a chain that misses the key by 0.1 rad in every plane. With it the carrier at a = 16 and 8
reads HOLDS in order and BREAKS reversed, and the carrier enters as a gate at each MIRROR-15 write
(M-JOINT-PASS-REGION).

**Fix.** NL-BEAT in G12 at (1.2, 0.1) and (1.2, 0.3), staked words below; the joint pass region on the carrier of record
(rule CHAIN, "Carrier"); JOINT's new line; hypothesis-table rows for the logic designer.

| RE | CHAIN-HOLDS fails on a mildly nonlinear 15 schedule; `s_C` misses the chain's noise | NL-BEAT scan, 10 (g, sigma) points at D = 48 and 2 at D = 192; carrier of record, synthetic, a = 16 to 1/4 | fixed: section 8 G12 NL-BEAT (HOLDS at 1.2/0.1, VOID at 1.2/0.3), section 6 CHAIN unit and `e_min`, carrier gate at MIRROR-15 writes, JOINT line with BEAT-CHAIN-VOID |

### Stake text: section 6, rule CHAIN (replaces draft 1's paragraph)

**Rule CHAIN (the joint, measured).** At the writes of `W` (the writes reading MIRROR-15 or PERIOD-15, else writes 1 to
12), for `t = 1..240`: the chain `C_t^q = R_(t+14)^q ... R_t^q` and `M_t^q`, quarter `q`'s centred cross-covariance of
`(x_(w,t), x_(w,t+15))` over its 1,024 windows (the matrix whose polar factor is `K_t^q`). The chain holds when `K_t`
equals `C_t` in the population, that is when `C_t^T M_t` is symmetric and positive: `C^T M = (M^T M)^(1/2)`.

- **Statistic.** `X^(q,q') = C_t^q^T M_t^q'` for `q != q'`; `asym Z = (Z - Z^T) / 2`; `<A, B> = tr(A^T B)`. For each
  matching `m` of the quarters into two pairs (`01|23`, `02|13`, `03|12`) and each of its 4 orientations (each pair in
  either order), `X` from one pair and `Y` from the other (disjoint quarters, so independent):
  `alpha_m = mean <asym X, asym Y>`, `beta_m = mean <X, Y>` over the 4. `e_t^m = alpha_m / beta_m`, `e_t` the mean of
  the three, `beta_t` the mean of the three `beta_m`. `alpha_m` estimates `||asym(E C^T M)||^2` without bias; when the
  chain holds `E C^T M = S_C (M^T M)^(1/2)` with `S_C` the shrinkage of the composed fits, so `E alpha = 0` for any
  shrinkage that is scalar or acts along `M`'s singular directions. `K`'s polar factor does not enter: a direction where
  the lag-15 fit is noise carries `M`'s small weight there, not a full unit.
- **Unit.** Per write, over the 240 positions and the three pairs of matchings (720 values), `nu = e_t^m - e_t^m'`,
  `d_w = 1.4826 median |nu| / 6^(1/2)`; `rho_w` the mean of the three correlations over `t` between the matchings'
  `e^m`, clipped to `[0, 1/2]`; the unit `u_w = d_w ((1 + 2 rho_w) / (1 - rho_w))^(1/2)` (the matchings share quarters;
  without the factor the family level on BEAT is 8 in 42, with it 0 in 43). `f_w` the same from `beta^m`.
- **Read and break.** Position `t` is read when `beta_t >= 10 f_w` (M-FLOOR-UNSTAKED's factor). A read `t` breaks when
  `e_t > z_C u_w + tau_E` and `e_t > e_min = sin^2(0.1) = 0.009967`. `tau_E` is G15's tolerance for `e_t`, derived from
  the polar route's orthogonality bound (D9) carried through 15 products. `B_w` counts breaks.
- **Per write.** 1. GATE-RED. 2. BREAKS when `B_w > 0` (the positions named). 3. HOLDS when all 240 positions are read.
  4. VOID (the unread positions counted).
- **Carrier.** At a MIRROR-15 write, CHAIN is also read on D6's BEAT carrier at `a = 16`, in order and with the
  composition reversed; the write's own CHAIN word stands only when the carrier reads HOLDS in order and BREAKS reversed,
  else the write reads VOID, named (M-JOINT-PASS-REGION).
- **Blind spot, once.** A chain that differs from the key by a half-turn on a plane `M^T M` leaves invariant gives a
  symmetric `C^T M`, and `e_t` does not see it.
- **The line.** 1. GATE-RED. 2. CHAIN-HOLDS: some write of `W` reads HOLDS (named). 3. CHAIN-BREAKS: some write of `W`
  reads BREAKS (named). 4. CHAIN-VOID.
- **Printed, deciding nothing.** Per write `u_w`, `rho_w`, `f_w`, the read count, median and largest `e_t`, and draft 1's
  `1 - tr(C_t^T K_t) / D`.

### Stake text: section 6, rule JOINT (replaces draft 1's paragraph)

**Rule JOINT (the beat as a set).** Per MIRROR-15 write, CHAIN's word there: BEAT-HELD (HOLDS), BEAT-SPLIT (BREAKS),
BEAT-CHAIN-VOID (VOID). The line: 1. GATE-RED. 2. ARCHITECTURE-15: every V6D write reading MIRROR-15 has DS reading
`P_w = 15` at the same write (D3; shared and unshared writes named). 3. BEAT-HELD: some MIRROR-15 write reads BEAT-HELD
(named). 4. BEAT-SPLIT: some MIRROR-15 write reads BEAT-SPLIT: the keys of the whole state at that write have the beat's
schedule and do not compose, which a beat carried beside other dynamics gives (section 16). 5. BEAT-CHAIN-VOID: every
MIRROR-15 write reads BEAT-CHAIN-VOID: the beat's schedule is read and the composition is under its floor. 6.
CONFOUNDED: some write reads CONFOUNDED(15). 7. UNRESOLVED. 8. NO-BEAT.

### Stake text: section 6, Bars from counts (the CHAIN, DEPTH and TEXT clauses replace draft 1's)

CHAIN `z_C = 4.4954`, the normal quantile at `1 - 0.01 / 2,880`, 2,880 = 12 writes x 240 positions (with `W` smaller the
bar stays: the count is the largest `W`). DEPTH `t_D = 6.1313`, Student t with 7 degrees of freedom at `1 - 0.01 / 42`,
42 = 7 values of `w` x 3 lags x 2 clauses. TEXT `t_T = 4.2896`, Student t with 15 degrees of freedom at `1 - 0.01 / 31`.

### Stake text: section 8, G12's CHAIN cases (replace "Plant P12-chain ... CHAIN-BREAKS" and BEAT's CHAIN words)

CHAIN's synthetic set (D = 192 as 64 blocks, 4,096 windows, its own seed, `R_t` Lean's beat): `x_(t+1) = c R_t x_t +
(1 - c^2)^(1/2) e_t` at c = 1, 0.98 and 0.9 must read HOLDS in order and BREAKS reversed (P12-chain), at c = 0.8 VOID both
ways; ANISO (32 blocks at c = 0.99, 32 at 0.85) HOLDS in order and BREAKS reversed; NL-BEAT (`x_(t+1) = tanh(1.2 R_t x_t)
/ 1.2 + 0.1 e_t`) HOLDS in order and BREAKS reversed, and at noise 0.3 VOID both ways. Each case fails if its word
differs. Nonzero in: every read position of each case.

---

## BA H8

**Hole.** DEPTH's unit is a median of 8 or 12 values, so its family level is 0.03 to 0.18, not 0.01.

**Checked.** `KEY_BEAT1_STAKE.md:254, 286-288`. The fix BA offers second is taken: each test's unit from the 16 group fits
ORDER already makes. My first form, `delta_j = <A^j - B^j, A^(j+8) - B^(j+8)> / (2D)`, has expectation `(s_A - s_B)^2 / 2`
under equality when the two keys' fits shrink by different factors (RE H8's second bullet): with group noise 0.3 against
1.0 it read `T > 6.1313` in 2,990 of 3,000 equal pairs (`depth_check.py`, D = 48, seed 9091). The form staked is the
agreement corrected for attenuation per group pair, which cancels each key's own shrinkage:

`l_j(A, B) = 1 - a_AB / (a_AA a_BB)^(1/2)`, `a_AB = (<A^j, B^(j+8)> + <A^(j+8), B^j>) / (2D)`, `a_AA = <A^j, A^(j+8)> / D`,
for `j = 0..7`; `T = mean_j l_j / (sd_j l_j / 8^(1/2))`, Student t with 7 degrees of freedom.

Null calibration (`depth_check2.py`, D = 48, Haar population key, 16 group fits `polar(R + sigma g / D^(1/2))`, 3,000
pairs each, seed 9091), share of `T` over the bar against the t_7 tail:

| group noise A / B | > 2.998 (t_7 0.01) | > 4.785 (0.001) | > 6.1313 (0.01/42 = 2.38e-4) |
|---|---|---|---|
| 0.5 / 0.5 | 0.0113 | 0.00133 | 0 |
| 0.3 / 1.0 | 0.0080 | 0.00100 | 0.00033 |
| 1.0 / 3.0 | 0.0073 | 0.00033 | 0 |
| 0.1 / 0.4 | 0.0140 | 0.00167 | 0.00033 |

Each tail matches t_7 within its Monte Carlo spread (at 2.38e-4, 3,000 draws expect 0.7 exceedances; 0 or 1 seen); the
family over 42 tests is 0.01.

**Fix.** Rule DEPTH below (replaces section 6, rule DEPTH), DEPTH's bar in Bars from counts (above).

| BA | DEPTH's median unit of 8 or 12 values puts the family at 0.03 to 0.18 | per-test unit from 8 disjoint group pairs; null calibration at four noise ratios, 3,000 pairs each, seed 9091; unequal-noise form shown biased and replaced | fixed: section 6 rule DEPTH (attenuation-corrected `l_j`, Student t 7 df, `t_D = 6.1313` over 42) |

## RE H8, the DEPTH bullets

**Hole.** DEPTH does not say which positions it pools; "unbiased under equality" fails under unequal shrinkage; DEPTH-2 is
a prediction on v6, not a control.

**Checked.** `KEY_BEAT1_STAKE.md:286-288, 293-294, 61`; D1 (depth keys `D_w`, `w = 1..11`); D2 (designer A4 rules the early
positions). The shrinkage bias is real (BA H8 above: 2,990 of 3,000 false "unequal" at noise 0.3 / 1.0 with the
difference form) and is removed by the attenuation-corrected `l_j`. Positions: a depth key `x_(w,t) -> x_(w+1,t)` is fitted
on states at one position, so position 0 (a function of one byte) gives a depth pair whose cross-covariance has the rank of
the bytes seen there, as SCHEDULE's position 0 does; the depth keys pool the positions SCHEDULE reads, `t = 1..255`
(position 255 has a depth pair though it has no lag-1 pair), less any early position A4 leaves out by rule before the
read.

**Fix.** In rule DEPTH below: the positions; the title "a prediction on v6" in place of "the real-data positive
control"; DEPTH-2's role in the BLIND clause left to the logic designer (D6 replaced BLIND's floor with the carrier).

| RE | DEPTH's positions unnamed; unequal shrinkage biases its delta; DEPTH-2 called a control | positions from D1, D2 and the fit's rank at position 0; bias shown on 3,000 equal pairs | fixed: rule DEPTH names `t = 1..255` less A4's rule, uses `l_j`, and is titled a prediction |

## HO H22

**Hole.** The depth keys' positions, their confound, DEPTH's unit range and the 48 behind `z_D` are unstated.

**Checked.** `KEY_BEAT1_STAKE.md:272-273, 286-288, 254, 259`. With 11 depth keys (D1) and lags up to 4, the values of `w`
with every lag defined are `w = 1..7` (`w + 4 <= 11`); tests: 7 values x lags 1, 2, 3 x 2 clauses (unequal; dip, counted
once for its two differences, since a false dip needs both) = 42, not 48. Confound: TEXT's and POSITION's lists are
periods along bytes, at one write; a depth key's period is along writes at fixed positions, pooled over positions, so no
byte list can carry it; a depth key reads no confound.

**Fix.** In rule DEPTH: positions, range of `w`, unit per test, "a depth key reads no confound", and `42 = 7 x 3 x 2`.

| HO | depth keys' positions, confound, unit range and the count behind `z_D` unstated | D1's 11 keys give `w = 1..7` at lags 1..4; count 7 x 3 x 2 = 42; confound argued from what each list indexes | fixed: section 6 rule DEPTH and Bars from counts |

### Stake text: section 6, rule DEPTH (replaces draft 1's paragraph)

**Rule DEPTH (a prediction on v6: the depth keys alternate).** The 11 depth keys `D_w: x_(w,t) -> x_(w+1,t)`, `w = 1..11`,
pooled over positions `t = 1..255` (less any early position designer A4's rule leaves out before the read), on the 16 group
fits ORDER makes. A depth key reads no confound: TEXT's and POSITION's lists are periods along bytes, a depth key's along
writes. For a pair of keys `A`, `B` and the 8 disjoint group pairs `(j, j + 8)`, `j = 0..7`:
`l_j(A, B) = 1 - a_AB / (a_AA a_BB)^(1/2)`, `a_AB = (<A^j, B^(j+8)> + <A^(j+8), B^j>) / (2D)`,
`a_AA = <A^j, A^(j+8)> / D`, `a_BB` likewise; `T(A, B)` is the Student t of the 8 values,
`mean / (sd / 8^(1/2))`. Each key's own shrinkage cancels in `l_j`; the unit is per test. `unequal(w, p)`:
`T(D_w, D_(w+p)) > t_D`. `repeat(w, p)`: not unequal, or the dip: the t of the 8 values `l_j(D_w, D_(w+p'')) -
l_j(D_w, D_(w+p))` exceeds `t_D` for `p'' = p - 1` and `p'' = p + 1` (at `p = 1` only `p + 1`; `l(D_w, D_w) = 0`). Shares
over `w = 1..7`; `P_D` the least `p` in 1..3 with at least 6 of 7 repeats, 0 for none. A key with `a_AA` under 10 times its
spread over the 8 pairs is refused (named; D2). 1. GATE-RED. 2. DEPTH-2 when `P_D = 2`. 3. DEPTH-NOT-2(`P_D`).

### Stake text: section 8, G13's DEPTH sentence (replaces "DEPTH: two keys alternating ...")

DEPTH on 11 synthetic depth keys, 16 group fits each (`polar(R_w + sigma g / D^(1/2))`, D = 192, its own seed, sigma 0.5
and 2): two keys alternating must read DEPTH-2; a Haar key per write DEPTH-NOT-2(0); a 3-cycle DEPTH-NOT-2(3); one key
throughout DEPTH-NOT-2(1).

Verified (`depth_check2.py`, D = 48, seed 9091, sigma 0.5 and 2.0): repeats of 7 at lags 1, 2, 3: alternating 0, 7, 0
(DEPTH-2); Haar per write 3, 0, 0 and 0, 0, 0 (NOT-2(0)); 3-cycle 0, 0, 7 (NOT-2(3)); one key 7, 7, 7 (NOT-2(1)).

---

## BA H9

**Hole.** TEXT's `SE_k` is binomial and ignores dependence between pairs and windows, so TEXT over-lists.

**Checked.** `KEY_BEAT1_STAKE.md:268-270, 259-260, 477-478`. `text_check.py`: synthetic story text (seed 31415; stories of
600 to 3,000 bytes, each with a 40-word vocabulary drawn from a 400-word Zipf lexicon of 2 to 7 letters, sentences of 4 to
12 words), 4,096 windows of 256 bytes, starts 410 bytes apart (the stake's layout), groups = 16 runs of 256 consecutive
windows; 200 replicates. Replicate sd of `L(k)` over the mean SE:

| k | group SE (staked) | binomial (draft 1) | window SE (HO H15) |
|---|---|---|---|
| 4 | 0.96 | 4.84 | 1.84 |
| 7 | 1.00 | 5.20 | 1.83 |
| 9 | 1.03 | 3.93 | 1.65 |
| 12 | 0.98 | 1.93 | 1.13 |
| 15 | 1.12 | 2.34 | 1.31 |
| 21 | 0.90 | 1.53 | 0.92 |
| 28 | 0.88 | 1.46 | 0.88 |

Story-level dependence (vocabulary shared across the windows of one story) is what the window SE misses and the group SE
carries. Family level, centred on the replicate mean of each `L(k)` (the text's own peaks removed): 0 of 200 replicates
have a lag over `4.2896` group SE; the largest centred z is 3.96. The text itself has peaks at 5, 8 and 16 (listed in at
least half the replicates): word-length structure, real in the text, and listed rightly.

**Fix.** Rule TEXT below; TEXT's bar in Bars from counts.

| BA | binomial `SE_k` ignores dependence; TEXT over-lists | 200 replicates of synthetic story text at the stake's layout: replicate sd / SE 0.88 to 1.12 for the group SE, 1.46 to 5.20 binomial, 0.88 to 1.84 window; centred family 0 of 200 | fixed: section 6 rule TEXT (SE over 16 groups, `t_15`, 4.2896) |

## HO H15

**Hole.** TEXT's SE treats overlapping byte pairs as independent; HO proposes the spread over the 4,096 windows.

**Checked.** Same run as BA H9: the window SE still understates the replicate spread 1.13 to 1.84 times at k = 4 to 15
(1.31 at 15), because windows of one story share vocabulary; the group SE (BA H9's fix) is within 0.88 to 1.12. HO H15's
convention for the neighbour is kept: `k'` the neighbour attaining the pooled maximum, the same `k'` in every group.

**Fix.** Rule TEXT below (BA H9's spread over 16 groups with HO H15's `k'`).

| HO | TEXT's SE counts overlapping pairs as independent | window SE measured against the replicate spread on story text: 1.13 to 1.84 too small at k = 4 to 15 | fixed with BA H9's group SE and HO H15's `k'`, section 6 rule TEXT |

### Stake text: section 6, rule TEXT (replaces draft 1's paragraph)

**Rule TEXT (run 0).** On the 4,096 windows' bytes: `A_j(k)`, window `j`'s share of pairs `(t, t + k)` with equal bytes,
`k = 1..33`, and `A(k)` their mean. For `k` in 2..32, `k'` is the neighbour (`k - 1` or `k + 1`) with the larger `A`,
`L(k) = A(k) - A(k')`, and per group `g` (windows `256 g .. 256 g + 255`) `L_g(k)` the same with the same `k'`.
`SE_k = sd_g L_g(k) / 16^(1/2)`. `k` is listed when `L(k) > t_T SE_k`, `t_T = 4.2896` (Student t, 15 degrees of freedom,
`1 - 0.01 / 31`). 1. GATE-RED: G2 or G13 red. 2. TEXT-PERIOD(list). 3. TEXT-NO-PERIOD.

### Stake text: section 8, G13's TEXT sentence (replaces "TEXT: a 7-byte word ...")

TEXT on synthetic bytes at the run's layout (4,096 windows of 256 bytes, starts 410 apart, its own seed): a 7-byte word
repeated with 10 % of bytes redrawn must read TEXT-PERIOD(7, 14, 21, 28) (HO H16); drawn bytes TEXT-NO-PERIOD.

Verified (`text_check.py`, seed 31415): `abcdef ` repeated, 10 % redrawn: listed 7, 14, 21, 28; drawn bytes: none.

---

## Pre-review entries (replace S-CHAIN, S-DEPTH and the CHAIN and JOINT branches in section 19; add the rest)

```prereview
{"kind": "stake", "id": "S-CHAIN", "quantity": "B_w, read positions where the antisymmetric share e_t of C^T M exceeds z_C u_w + tau_E and e_min", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "HOLDS", "hi": 0.5}, {"name": "BREAKS", "lo": 0.5}], "separates": [["beat", "reversed"], ["aniso", "aniso-rev"], ["nl", "nl-rev"], ["carrier", "carrier-rev"]], "table": [{"hypothesis": "beat", "label": "BEAT at c = 1, 0.98, 0.9, composed in order", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "reversed", "label": "BEAT composed reversed (median e 0.440 to 0.441)", "reads": 240, "expect": "BREAKS"}, {"hypothesis": "aniso", "label": "ANISO 0.99 / 0.85 in order", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "aniso-rev", "label": "ANISO reversed", "reads": 240, "expect": "BREAKS"}, {"hypothesis": "nl", "label": "NL-BEAT 1.2 / 0.1 in order", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "nl-rev", "label": "NL-BEAT 1.2 / 0.1 reversed", "reads": 240, "expect": "BREAKS"}, {"hypothesis": "carrier", "label": "BEAT carrier at a = 16, in order (e 2.1e-4 to 3.1e-4, under e_min)", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "carrier-rev", "label": "BEAT carrier at a = 16, reversed", "reads": 240, "expect": "BREAKS"}]},
{"kind": "plant", "id": "P12-chain", "stake": "S-CHAIN", "lands": 240, "must": "BREAKS"},
{"kind": "plant", "id": "G12-nl", "stake": "S-CHAIN", "lands": 0, "must": "HOLDS"},
{"kind": "stake", "id": "S-CHAIN-READ", "quantity": "positions read by CHAIN at a write (beta_t >= 10 f_w)", "margin": 0.4, "margin_reason": "a count; the bar sits at 239.5", "regions": [{"name": "VOID", "hi": 239.5}, {"name": "READ", "lo": 239.5}], "separates": [["c09", "c08"], ["nl01", "nl03"]], "table": [{"hypothesis": "c09", "label": "BEAT at c = 0.9", "reads": 240, "expect": "READ"}, {"hypothesis": "c08", "label": "BEAT at c = 0.8", "reads": 0, "expect": "VOID"}, {"hypothesis": "nl01", "label": "NL-BEAT 1.2 / 0.1", "reads": 240, "expect": "READ"}, {"hypothesis": "nl03", "label": "NL-BEAT 1.2 / 0.3", "reads": 0, "expect": "VOID"}]},
{"kind": "plant", "id": "G12-c08", "stake": "S-CHAIN-READ", "lands": 0, "must": "VOID"},
{"kind": "stake", "id": "S-DEPTH", "quantity": "P_D, the least repeat period of the depth keys (0 for none)", "margin": 0.4, "margin_reason": "a whole number; bars on half-integers", "regions": [{"name": "NOT-2-LOW", "hi": 1.5}, {"name": "DEPTH-2", "lo": 1.5, "hi": 2.5}, {"name": "NOT-2-HIGH", "lo": 2.5}], "separates": [["alt", "haar"], ["alt", "cycle3"], ["alt", "one"]], "table": [{"hypothesis": "alt", "label": "two keys alternating", "reads": 2, "expect": "DEPTH-2"}, {"hypothesis": "haar", "label": "a Haar key per write", "reads": 0, "expect": "NOT-2-LOW"}, {"hypothesis": "one", "label": "one key throughout", "reads": 1, "expect": "NOT-2-LOW"}, {"hypothesis": "cycle3", "label": "a 3-cycle", "reads": 3, "expect": "NOT-2-HIGH"}]},
{"kind": "plant", "id": "G13-alt", "stake": "S-DEPTH", "lands": 2, "must": "DEPTH-2"},
{"kind": "plant", "id": "G13-cycle3", "stake": "S-DEPTH", "lands": 3, "must": "NOT-2-HIGH"},
{"kind": "stake", "id": "S-TEXT", "quantity": "the number of lags TEXT lists", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "NO-PERIOD", "hi": 0.5}, {"name": "PERIOD", "lo": 0.5}], "separates": [["word7", "drawn"]], "table": [{"hypothesis": "word7", "label": "a 7-byte word, 10 % redrawn: 7, 14, 21, 28", "reads": 4, "expect": "PERIOD"}, {"hypothesis": "drawn", "label": "drawn bytes", "reads": 0, "expect": "NO-PERIOD"}]},
{"kind": "plant", "id": "G13-text7", "stake": "S-TEXT", "lands": 4, "must": "PERIOD"},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "CW": ["holds", "breaks", "void"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "CHAIN-HOLDS", "when": {"CW": ["holds"]}}, {"id": "CHAIN-BREAKS", "when": {"CW": ["breaks"]}}, {"id": "CHAIN-VOID", "when": {"CW": ["void"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "MW": ["mirror-shared", "mirror-held", "mirror-broken", "mirror-void", "none"], "OTHER": ["conf15", "unresolved", "clean"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"MW": ["mirror-shared"]}}, {"id": "BEAT-HELD", "when": {"MW": ["mirror-held"]}}, {"id": "BEAT-SPLIT", "when": {"MW": ["mirror-broken"]}}, {"id": "BEAT-CHAIN-VOID", "when": {"MW": ["mirror-void"]}}, {"id": "CONFOUNDED", "when": {"OTHER": ["conf15"]}}, {"id": "UNRESOLVED", "when": {"OTHER": ["unresolved"]}}, {"id": "NO-BEAT", "when": {"OTHER": ["clean"]}}]}
```

The DEPTH and TEXT branches of draft 1 stand. Numbers cited, to add to section 19's numbers entry:
`{"value": "6.1313", "source": "derived: Student t, 7 df, at 1 - 0.01 / 42"}`,
`{"value": "4.2896", "source": "derived: Student t, 15 df, at 1 - 0.01 / 31"}`,
`{"value": "0.009967", "source": "derived: sin^2(0.1)"}`; the entries for `3.5293` and `3.4119` are struck.

## Hypothesis table, proposed rows (the logic designer places them)

| hypothesis | SCHEDULE | CHAIN | JOINT |
|---|---|---|---|
| H0: no beat (expected) | NO-PERIOD | any | NO-BEAT |
| HM: v6's keys hold the beat | MIRROR-15 | CHAIN-HOLDS at that write | BEAT-HELD |
| HN: the beat's schedule, keys that do not compose (a beat beside other dynamics) | MIRROR-15 | CHAIN-BREAKS at that write | BEAT-SPLIT |
| HM or HN, composition under its floor | MIRROR-15 | CHAIN-VOID at that write | BEAT-CHAIN-VOID |
| HS: a 15 schedule, frames not turned copies | PERIOD-15 | any | NO-BEAT |

H0's CHAIN changes from CHAIN-BREAKS to any: with no MIRROR-15 or PERIOD-15 write, `W` is writes 1 to 12 and their
lag-15 covariance is expected under its floor (VOID), and nothing in H0 decides CHAIN.

## Every number derived here

| name | value | how |
|---|---|---|
| `z_C` | 4.4954 | normal quantile at `1 - 0.01 / 2,880`, 2,880 = 12 x 240 (`quantiles.py`) |
| `t_D` | 6.1313 | Student t, 7 df, at `1 - 0.01 / 42`, 42 = 7 x 3 x 2 (`quantiles.py`) |
| `t_T` | 4.2896 | Student t, 15 df, at `1 - 0.01 / 31`; tail 3.226e-4, x 31 = 0.0100 (`quantiles.py`) |
| `e_min` | 0.009967 | `sin^2(0.1)`: antisymmetric share of a 0.1 rad miss in every plane |
| CHAIN unit factor | 1 to 2 | `((1 + 2 rho)/(1 - rho))^(1/2)`, rho clipped to [0, 1/2]; measured rho 0.04 to 0.39 in order (`unit_check.py`, D = 48, 256/quarter, seeds 701 to 712); sd(e)/uncorrected unit 0.995 to 1.670 |
| CHAIN family, uncorrected unit | 8 of 42 replicates break | `kb_asym.py`, seeds 611 to 622 x c .98/.95/.9, 631 to 636 aniso; max z 5.40 |
| CHAIN family, corrected unit | 0 of 43 | `asym_read2.py`; largest z 3.77; reversed smallest z 12.49 |
| D8's `r_t` on direction-dependent noise | breaks 198, 240, 231, 240 of 240 | `aniso_check.py`, D = 48, 256/quarter, seed 404; half the blocks at 0.98/0.90, 0.99/0.85, 0.995/0.90, 0.99/0.80 |
| draft 1 `chi` at the staked sizes | 240 breaks in order at c = 0.9, 0.8; 237 at 0.6 | `scan_ba_h2.py`, D = 192, 1,024/quarter, seed 303 |
| carrier `e_t` in order | 2.09e-4 to 3.12e-4 at a = 16, 3.41e-3 to 4.26e-3 at a = 8 | `carrier_check.py`, D = 48, seeds 1201, 1202; falls as `a^-4` |
| DEPTH null tail at 6.1313 | 0 to 0.00033 (t_7: 0.00024) | `depth_check2.py`, D = 48, 3,000 pairs, four noise ratios, seed 9091 |
| DEPTH difference-form bias | 2,990 of 3,000 false at noise 0.3 / 1.0 | `depth_check.py`, same sizes |
| TEXT replicate sd / group SE | 0.88 to 1.12 (binomial 1.46 to 5.20, window 0.88 to 1.84) | `text_check.py`, 200 replicates, seed 31415 |
| CHAIN cost a write | 1.52e11 f64 multiply-adds | chains 4 x 240 x 14 x 192^3 = 9.51e10; `C^T M` products 12 x 240 x 192^3 = 2.04e10; `M` accumulation 4,096 x 240 x 192^2 = 3.62e10 (shared with `K`'s fits); inner products 240 x 24 x 192^2 = 2.1e8 |
| CHAIN cost, whole program | at most 8.7e12 | V6D and DS over 12 writes: 3.65e12; G12's 7 cases in order and reversed (reversed adds 1.15e11): 1.87e12; carrier gate at up to 12 MIRROR-15 writes x 2.67e11: 3.2e12; 8.7 % of D12h's 1.0e14 |
| DEPTH and TEXT cost | under 1e9 | inner products of 16 group fits; byte comparisons |

## What I assume of the other designers

- **"schedule" (A1):** MIRROR-15 is D7's: `P_w = 15`, `V_w(5) = 0` and `V^g_w(5) = 0`, per write; `W` and JOINT take MIRROR-15
  per write from it. D6's BEAT carrier at `a = 16` exists at every read write (CHAIN's carrier gate reuses its states).
  SCHEDULE's reading of NL-BEAT is A1's to stake if it is used there; CHAIN's words on NL-BEAT do not depend on it.
- **"logic":** JOINT's line above (BEAT-CHAIN-VOID between BEAT-SPLIT and CONFOUNDED) and the four hypothesis rows; the
  ARCHITECTURE-15 clause is D3's wording; whether DEPTH-NOT-2 still enters BLIND after D6 is the logic designer's.
- **"numerics":** G15 derives `tau_E`, the arithmetic tolerance of `e_t`, from D9's orthogonality bound carried through 15
  products (my synthetic runs used `16 x 16 x 192 x 2^-53 = 5.5e-12`, larger than any rounding seen: at c = 1 the unit is
  1.3e-31); G13's TEXT and DEPTH cases sit in G13 as written above.
- **A4:** the early positions left out by rule apply to the depth keys as well.

## What in DECISIONS.md I found wrong

1. **D8, "whatever the shrinkage of the fits".** `r_t` estimates `tr(S_C S_K) / (tr S_C^2 tr S_K^2)^(1/2)`, equal to 1 only
   when the two shrinkages are proportional. When the lag-15 fit is noise in some directions (they decay faster than the
   chain's lag-1 fits), `S_K` is near zero there and `S_C` is not: on states where the chain holds exactly, half the blocks
   at c = 0.99 and half at 0.85, `r_t` breaks 240 of 240 (seed 404; 198 at 0.98/0.90, 231 at 0.995/0.90, 240 at
   0.99/0.80). A matrix form (`tr(A_CK) / tr(A_CC^(1/2) A_KK^(1/2))`) still breaks 21 and 238 of 240 at 0.99/0.85 and
   0.99/0.80: with four quarters the cross products of noise directions have eigenvalues up to 2/3, and no square root
   of them is unbiased (`bound_check.py` shows the attenuation of a longer chain bounds nothing). Fix: the statistic `e_t`
   above, linear in `C` and `M`, which never takes `K`'s polar factor.
2. **D8, "a break when `1 - r_t` exceeds a bar whose unit comes from ... the split-half spread".** The split-half spread
   across matchings understates `e_t`'s sd 1.0 to 1.7 times (matchings share quarters): 8 of 42 null replicates broke.
   Fix: the factor `((1 + 2 rho)/(1 - rho))^(1/2)`, 0 of 43.
3. **D8 and D6 together.** A z-bar alone convicts the carrier of record at `a = 16` (z 44 to 51, `e` 2.1e-4 to 3.1e-4):
   the keys of a beat added to other dynamics do not compose. Fix: the size floor `e_min = sin^2(0.1)`; BEAT-SPLIT's words
   say what it covers.
4. **D8's table row for H0** (draft 1 line 96 expects CHAIN-BREAKS): under H0 CHAIN is expected VOID; the row reads any.
