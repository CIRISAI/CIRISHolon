# KEY-BEAT-1 mend 1, design "schedule" (A1): SCHEDULE's unit, counts, shape, floor, PERM, twin

Designer "schedule" (A1 in DECISIONS.md). Holes: BA H4, BA H6, BA H7, BA H13 (b, c), RE H1, RE H2, RE H4, RE H5,
HO H6, HO H18, HO H23, SN N6. Decisions owned: D5, D6, D7, D10. Nothing in the worktree was edited.

Every check below ran on synthetic matrices and draws only, off every model, under `nice -n 19` with two threads.
Scripts, in `/tmp/claude-0/s/198441886345/scratchpad/keybeat/mend1/schedule/`:

| script | what it does |
|---|---|
| `kbsched.py` | parses frames from `lean/CIRISHolon/StraightLine.lean`, builds the synthetic schedules, keys (polar by SVD; `SO_POLAR` Kabsch sign), phases, SCHEDULE's read as mended (unit, repeat, shares, `P_w`, `V_w(5)`, `V^g_w(5)`, comparator bars), PERM (SplitMix64, Fisher-Yates), the reader plant, the twin |
| `t_first.py`, `t_shares.py` | first read of every schedule; BEAT's shares at every lag and their decomposition |
| `scan_noise.py` | four schedules over ten noise levels, two seeds (D = 48) |
| `t_ident.py` | the carrier's cross-term identity against direct accumulation |
| `standin.py` | stand-in states (anisotropy, heavy tails, own key stationary or random) and the additive carrier ladder |
| `t_outlier.py`, `t_kabsch.py` | the one stand-in read that failed, traced to a reflection key; the same read with SO(D) keys |
| `t_synth_comp.py` | mended rule on BEAT, SYN-MOVED, SYN-TWIST, SYN-13, SYN-SIGMA; PERM, plant, twin print (D = 48 and 192) |
| `t_more.py` | SYN-5, SYN-17, SYN-ONE, SYN-DRIFT, SYN-BEAT-DRIFT paper values |
| `t_count.py` | tallies the comparator ratios over every saved read |

Sizes: "D = 48" is 16 blocks of three axes with 256 windows a quarter (5.3 pairs per dimension, the stake's ratio);
"D = 192" is 64 blocks with 1,024 windows a quarter (the stake's own sizes). Synthetic states:
`x_(t+1) = c R_t x_t + (1 - c^2)^(1/2) e_t`, `x_0` and `e` Gaussian, 254 keys. Seeds: numpy `default_rng(s)` with `s`
named per line; PERM `0x4B45595045524D31` ("KEYPERM1"); SYN-TWIST's rotations `0x4B45595457535431` ("KEYTWST1") at
D = 192 and `s + 1000` at D = 48; `phi_b` from `default_rng(s)`.

## 0. Three findings that change D5, D6 and D7 (each with its evidence; the integrator rules)

**F1. A normal quantile on a median unit convicts BEAT on its own noise tails; the shape counts need the comparator's
own tail.** Draft 1's form (`V_w(5)` with bar `2 z_S s^e_w`) and the D7 count with bar `z_S s^g_w` read BEAT
PERIOD-15 at its own noise: on the synthetic grid at `c = 0.5` (D = 48, seeds 1 and 2) BEAT reads `V_w(5) = 1` and 2
(`scan_noise.py`); on the additive carrier at `a = 16` and `a = 256`, three of five stand-ins read BEAT `V^g = 1` or 3
(`standin.py` seed 1, first run): `max |omega_5| / s^g` reached 5.69 and the noise comparator's own
`max |omega_15| / s^g` reached 6.14, against `z_S = 5.33`. The phases near zero (a block rotation has one, the carrier
has 64) pass through `acos` near 1 and the read's tails are far from normal. The fix bars each shape count at twice the
largest value of a comparator that is noise only by construction (the shift by 15 against the shift by 30, or the shift
by 15 itself): over 40 BEAT reads with `P_w = 15` read in SO(D) or without a reflection (stand-ins at four rungs and two sample sizes, the synthetic grid at
five noise levels) the ratio of the largest test value to the largest comparator value is at most 1.568 (spectra) and
1.423 (pairwise distances), once the one reflection read of F2 is set aside; SYN-MOVED's spectral ratio is at least
7.775 and SYN-TWIST's distance ratio at least 2.294 wherever their carrier is at or above the floor (2.294 at
D = 192, `a = 1/4`, the floor rung). These bars carry
no normal quantile, so the shape counts leave `z_S`'s family: `N = 12 x 15,168 = 182,016`, `z_S = 5.3096` (D5 said the
count includes D7's tests; with z-bars it would be `N = 207,588`, `z_S = 5.3335`, and the gate fails as above).

**F2. Keys must be read in SO(D).** One stand-in read (anisotropy `alpha = 2`, own key stationary, `a = 4`) gave
`max (eps_t(5) - eps_t(15)) / max |eps_t(30) - eps_t(15)| = 6.53` at one position, BEAT PERIOD-15. Traced
(`t_outlier.py`): 32 of the 1,016 polar factors `U V^T` at that rung have determinant -1; a reflection adds a phase
`pi` to one key's sorted set and the cross-quarter phase distance jumps from 0.0005 to 0.076 at that `t` alone. With the
Kabsch sign, `R = U diag(1, .., 1, det(U V^T)) V^T` (Kabsch 1976), the same read gives 1.41, and all four carriers read
their words at `a = 16, 4, 1, 1/4` (`t_kabsch.py`); reflections reach 518 of 1,016 keys at `a = 1` there. This changes
the key of section 5, which designer "numerics" (D9) owns; SCHEDULE needs it.

**F3. The model's own key does not move the floor; the state's anisotropy and the sample size do.** The concern
that a stationary own cross-covariance `Gamma` makes the carrier key `polar(G_t + Gamma / (a^2 r^2))` non-covariant
was checked and does not bite at any rung of the ladder: with the comparator bars and the own key's cross-quarter
`m` from 0.054 to 0.835 (stationary, random per position; Gaussian or heavy tails), the floor is 1 at `alpha = 1` and
1/4 at `alpha = 2` (D = 48, 256 windows a quarter, seed 3), 1 at 1,024 windows a quarter (seed 4), where the read at
`a = 1/4` already finds periods (BEAT `P = 3`, SYN-MOVED 5, SYN-TWIST MIRROR-15) without all four words, and 1/4 at
the stake's own size (D = 192, 1,024 windows a quarter, `alpha = 1`, heavy tails, seed 5). The floor
falls as the carrier's share of the state's variance in the read directions grows (anisotropy) and as the windows
grow; the own key's strength does not enter, because the own states act on the carrier read as noise whatever their
dynamics.

## 1. The hole blocks

### BA H7: the unit measures `2^(1/2)` times delta's null spread

Hole: `s_w = 1.4826 median |nu_t|` is the spread of `nu`, and `nu`'s null variance is twice `delta`'s, so the bars
sit at 7.52 null units, not 5.31.

Checked: algebra (below) and simulation (`t_var.py`). On BEAT (D = 48, seeds 1 and 2, `c` = 0.9, 0.7, 0.5),
`sd(delta_t(15)) / sd(nu_t)` over the positions reads 0.677 to 0.778 against `2^(-1/2) = 0.707` (each ratio of two
spreads over 239 positions carries about 6.5 % draw error), and `sd(eps_t(15)) / sd(nu^e_t)` 0.670 to 0.851; the
mended unit `s_w` is 0.80 to 0.98 of `delta_t(15)`'s spread. The unequal and dip tests then sit at `z_S` and
`1.55 z_S` of their own null spreads. BEAT's shares below 15 rise with the corrected unit (the dips become reachable): largest below 15 is
0.671 at lag 11 (0.395 from equal sub-steps, 0.276 from dips) at `2^-8` noise, seed 1, against draft 1's 0.599.

Fix (section 6, SCHEDULE, replaces the Statistics bullet):

> - **Statistics, 1,024 windows a quarter.** `delta_t(p) = avg_q [ m(R_t^q, R_(t+p)^(q+2)) - (m(R_t^q, R_t^(q+1)) +
>   m(R_(t+p)^q, R_(t+p)^(q+1))) / 2 ]`, unbiased when the expected fits at `t` and `t + p` are equal. Null
>   `nu_t = delta_t(0)`. Unit `s_w = 1.4826 median_t |nu_t| / 2^(1/2)`. Why: write a key as `R + E^q` with `E^q` its
>   quarter's noise, independent across quarters. In `m(A, B) = 1 - tr(A^T B) / D` the terms linear in one quarter's
>   noise cancel in `delta` when the expected keys are equal and averaged over the four cyclic quarters, and what is
>   left is products of two quarters' noise: three distinct pairs in `delta_t(p)` for `p > 0` (one cross term and two
>   self terms at half weight), giving variance `3 c / (8 D^2)`, and twice that in `nu_t`, whose two keys are the same
>   `t` and share their noise, `3 c / (4 D^2)` (`c` the variance of `tr(E^q^T E^q')` for two quarters). So
>   `sd(nu) = 2^(1/2) sd(delta)` and the unit divides by `2^(1/2)`. The difference `delta_t(p - 1) - delta_t(p)`
>   has variance `5 c / (8 D^2)`, `(5/3)^(1/2) = 1.29` times delta's spread, so the dip bar `2 z_S s_w` sits at
>   `1.55 z_S` of the difference's own spread. `eps_t(p)`, `nu^e_t` and `s^e_w` the same with `d`.

Mend row: `| BA | SCHEDULE's unit is 2^(1/2) times delta's null spread | variance algebra; sd ratio 0.707 on BEAT, D = 48, seeds 1 and 2 | fixed in section 6: unit divided by 2^(1/2), algebra written |`

### BA H13 (b): "unbiased under equality"

Hole: equality of keys is not enough; the expected fits must be equal (equal true keys and equal noise law).

Checked: the algebra above; the linear terms cancel only when `E R_t = E R_(t+p)`.

Fix: in the Statistics bullet (text above) and in section 5's centring paragraph, "unbiased under equality" becomes
"unbiased when the expected fits are equal".

Mend row: `| BA | "unbiased under equality" names the wrong condition | algebra of delta | fixed in sections 5 and 6: "unbiased when the expected fits are equal" |`

### BA H13 (c) and HO H18: the counts, and the dip at `t = 254 - p`

Hole: 7,821 counts `p = 33`, which no rule takes; the dip at `t = 254 - p` reads `delta_t(p + 1)`, which does not exist.

Checked: `sum_(p=1..32) (254 - p) = 7,600`; `sum_(p=1..32) (253 - p) = 7,568`; `z` values by
`statistics.NormalDist().inv_cdf(1 - 0.01 / N)`: 187,380 gives 5.3149 (draft 1, reproduced), 184,728 gives 5.3123
(BA H13c), 187,752 gives 5.3152 (HO H18), 182,016 gives 5.3096, 207,588 gives 5.3335.

Fix (section 6, SCHEDULE, replaces the Repeat bullet):

> - **Repeat.** `unequal(t, p)`: `delta_t(p) > z_S s_w`, for `t` in `1..254-p`. `dip(t, p)`: `delta_t(p - 1) -
>   delta_t(p)` and `delta_t(p + 1) - delta_t(p)` both exceed `2 z_S s_w`, for `t` in `1..253-p` (at `t = 254 - p`
>   there is no `delta_t(p + 1)` and no dip). `repeat(t, p)`: not `unequal(t, p)`, or `dip(t, p)`. The share `S_w(p)`
>   is the share of `t` in `1..254-p` with `repeat(t, p)`. `P_w` is the least `p` in 1..32 with `S_w(p) >= 0.8`; none
>   gives `P_w = 0`. `U_w(5)`, the count of `unequal(t, 5)`, is printed.

Fix (section 5, Bars from counts, the SCHEDULE clause):

> SCHEDULE `z_S = 5.3096` (182,016 tests: 12 writes x (7,600 unequal + 7,568 dips); the two shape counts are barred
> on their comparators and carry no normal quantile).

Mend row: `| BA, HO | 7,821 counts p = 33; the dip at t = 254 - p reads a missing key; the shape tests are not counted | recount 7,600 and 7,568; quantiles by NormalDist | fixed in sections 5 and 6: counts restated, the dip defined on 1..253-p, z_S = 5.3096 |`

### RE H5: MIRROR-15 names turned copies and reads only spectra

Hole: per-key spectra cannot see whether the frames are one turn's copies; SYN-TWIST has equal lag-5 spectra.

Checked: on the Lean frames and turn, BEAT's keys satisfy `R_(t+5) = Q R_t Q^T` with the axis turn `Q` to 0.0 (exact);
one common `Q` keeps every pairwise distance, `m(R_a, R_b) = m(R_(a+5), R_(b+5))`. Pairwise-distance invariance is
necessary for one common turn and not sufficient (equal Gram matrices give an isometry of the matrix space, not a
conjugation), which is why the text below claims only what the read sees. Reads with the mended bars:

| set (D, windows/quarter, seed) | noise `c` | `P_w` | `V_w(5)` | `V^g_w(5)` | distance ratio | word |
|---|---|---|---|---|---|---|
| BEAT (48, 256, 11) | 0.99998 .. 0.3 | 15 | 0 | 0 | 0.92 .. 1.29 | MIRROR-15 |
| SYN-TWIST (48, 256, 11) | 0.99998 / 0.9 / 0.7 / 0.5 / 0.3 | 15 | 0 | 946 / 225 / 64 / 63 / 63 | 2,764 / 34.7 / 13.2 / 7.56 / 3.44 | PERIOD-15 |
| SYN-MOVED (48, 256, 11) | 0.99998 .. 0.3 | 15 | 64 | 425 .. 348 | 5,467 .. 7.07 | PERIOD-15 |
| BEAT (192, 1,024, 12) | 0.99998 / 0.7 / 0.3 | 15 | 0 | 0 | 0.999 / 1.086 / 1.005 | MIRROR-15 |
| SYN-TWIST (192, 1,024, 12) | 0.99998 / 0.7 | 15 | 0 | 924 / 147 | 10,040 / 67.6 | PERIOD-15 |
| SYN-MOVED (192, 1,024, 12) | 0.99998 / 0.7 | 15 | 64 | 425 | 21,169 / 145 | PERIOD-15 |

Fix (section 6, SCHEDULE, replaces the Spectra bullet; joins as a new Shape bullet):

> - **Spectra.** `V_w(5)` counts `t` in 1..239 with `eps_t(5) - eps_t(15) > 2 E_w`, where
>   `E_w = max |eps_t(30) - eps_t(15)|` over `t` in 1..224: the comparator sets two exact repeats of a period-15
>   schedule against each other, so it carries the read's own noise and nothing else, its tails included. The
>   composed beat key's distance from the identity, `1 - tr(C_t) / D`, is printed per write and decides nothing.
> - **Shape.** `G_a(k) = (1/12) sum over the 12 ordered pairs of distinct quarters (q, q') of m(R_a^q, R_(a+k)^q')`,
>   `k = 1..4`. `omega_t(k) = G_(t+5)(k) - G_t(k)` and the comparator `omega'_t(k) = G_(t+15)(k) - G_t(k)`, for `t` in
>   `1..239-k`: 946 pairs `(t, k)`. `V^g_w(5)` counts pairs with `|omega_t(k)| > 2 H_w`,
>   `H_w = max |omega'_t(k)|` over the same pairs. Under one turn `Q` with `R_(t+5) = Q R_t Q^T` every pairwise
>   distance repeats under the shift by 5, so `omega` has the comparator's law; SYN-TWIST, whose frames are
>   conjugated by a fresh rotation per key, keeps the lag-5 spectra and breaks the distances. The factor 2: over 40
>   BEAT reads the largest test value was at most 1.568 (spectra) and 1.423 (distances) times the largest comparator
>   value; SYN-MOVED's spectral ratio was at least 7.775 and SYN-TWIST's distance ratio at least 2.294 at every rung
>   at or above the floor.

Fix (sections 1 and 2, one sentence each where MIRROR-15 is named):

> MIRROR-15 reads two things one common turn gives: the frames' keys have equal spectra five positions apart, and
> every pairwise distance between keys repeats under the shift by 5. The turn itself is not fitted.

Mend row: `| RE | MIRROR-15 reads only spectra and a repeat | V^g on Lean's frames: BEAT 0, SYN-TWIST 63 to 946, SYN-MOVED 348 to 425, D = 48 and 192 | fixed in sections 1, 2, 6: shape count V^g_w(5) against the shift by 15, comparator bars |`

### BA H4, RE H1, RE H4, HO H6: the floor on the carrier of record

Holes: no detection floor (BA H4); the multiplicative carrier's key is `G_(t+1) P G_t^T`, not `G_t` (RE H1); the
expected answer is also the noise answer (RE H4); NO-PERIOD and BLIND come out of noise and BLIND is gated on depth
keys (HO H6).

Checked: the cross-term identity against direct accumulation, relative error `8.5e-16`, and
`polar(B_(t+1) S_0 B_t^T) = G_t` to `5.6e-16` (`t_ident.py`, D = 12, 40 windows a quarter, seed 5). The ladder on
stand-ins (D = 48, `standin.py`; `alpha` the spectrum's exponent, `n` windows a quarter, own key's cross-quarter `m`):

| stand-in (seed) | own key `m` | `a = 64` | 16 | 4 | 1 | 1/4 | 1/16 | floor `a_w` |
|---|---|---|---|---|---|---|---|---|
| stationary `c = 0.99`, `alpha = 1`, heavy (3) | 0.068 | 4 words | 4 | 4 | 4 | none | none | 1 |
| stationary `c = 0.9`, `alpha = 1`, Gaussian (3) | 0.055 | 4 | 4 | 4 | 4 | none | none | 1 |
| stationary `c = 0.9`, `alpha = 1`, heavy (3) | 0.111 | 4 | 4 | 4 | 4 | none | none | 1 |
| stationary `c = 0.3`, `alpha = 1`, heavy (3) | 0.835 | 4 | 4 | 4 | 4 | none | none | 1 |
| random per position `c = 0.9`, heavy (3) | 0.113 | 4 | 4 | 4 | 4 | none | none | 1 |
| stationary `c = 0.9`, `alpha = 2`, heavy, SO(D) keys (3) | 0.224 | | 4 | 4 | 4 | 4 | | 1/4 |
| stationary `c = 0.9`, `alpha = 1`, heavy, `n = 1,024` (4) | 0.054 | 4 | 4 | 4 | 4 | 1 (SYN-TWIST reads MIRROR-15) | none | 1 |
| D = 192, stationary `c = 0.9`, `alpha = 1`, heavy, `n = 1,024` (5) | 0.131 | | 4 | 4 | 4 | 4 | | 1/4 |

"4 words": BEAT MIRROR-15, SYN-MOVED PERIOD-15, SYN-13 PERIOD-OTHER(13), SYN-TWIST PERIOD-15; "none": all four read
NO-PERIOD. Heavy tails: per-window scale `(3 / chi^2_3)^(1/2)` and Student-t(5) innovations. The gate at `a = 16`
holds on every stand-in, D = 192 included (`run_D192.txt`: SYN-TWIST's distance ratio 537, 93.0, 35.0, 2.29 at
`a` = 16, 4, 1, 1/4).

Fix (section 12 / G12, replaces draft 1's write-0 carriers, after the return carriers):

> **The schedule carriers, on every read write of V6D and DS.** `x'_(w,t) = x_(w,t) + a r_w v_t`. `r_w` is the
> write's state rms: the root mean square of the states centred per position over the 4,096 windows, positions 1 to
> 255, printed after the states are written and before any rule is read. `v_0` is Gaussian per window, one draw shared
> by the four carriers (seed `0x4B45594341525231`, "KEYCARR1"); `v_(t+1) = G_t v_t`, `G_t` the carrier schedule's
> sub-step key (Lean's frames and turn, 64 blocks of three axes, angles `n phi_b`, `phi_b` in `[pi/8, 3 pi/8)`, seed
> `0x4B45594245415431`), so `v_t = B_t v_0`, `B_t = G_(t-1) ... G_0`. The carrier's centred cross-covariance is,
> exactly, `M'_t(a) = M_t + a r_w (Y_(t+1) B_t^T + B_(t+1) Y_t^T) + a^2 r_w^2 B_(t+1) S_0 B_t^T`, with
> `Y_t = sum_j x^c_(t,j) v^c_(0,j)^T` (one accumulation per position and quarter per write, shared by all carriers and
> rungs) and `S_0` the centred scatter of `v_0` in the quarter (centring commutes with `B_t`). The two `a`-free terms
> are formed once per key and carrier; each rung costs one polar factor and its phases. At large `a` the key is
> `polar(B_(t+1) S_0 B_t^T) = G_t` exactly. Four carriers: BEAT (expected MIRROR-15), SYN-MOVED (PERIOD-15), SYN-13
> (PERIOD-OTHER(13)), SYN-TWIST (PERIOD-15). Ladder `a` in {16, 4, 1, 1/4, 1/16}, read from the top: the read stops at
> the first rung where a carrier misses its word. **The gate:** at `a = 16` every read write of V6D and DS reads the
> four words, else GATE-RED. **The floor** `a_w` is the least rung at which all four read their words there and at
> every larger rung. Carriers are read with PERM and without the CONFOUNDED and ARCHITECTURE steps.

Fix (section 6, SCHEDULE, the per-write list; joins as BLIND):

> A write whose floor is above 1 reads BLIND: no beat component at or below the write's own state rms is read there.

Mend row: `| BA, RE, HO | no floor; the multiplicative carrier's key is G_(t+1) P G_t^T; NO-PERIOD and BLIND from noise | cross-term identity to 8.5e-16; ladder on eight stand-ins (D = 48 and 192), gate green on all, floors 1/4 and 1 | fixed in G12 and section 6: additive carriers on every read write, gate at a = 16, floor a_w, BLIND per write |`

### RE H2, BA H6, HO H23, SN N6: the twin, PERM, SYN-SIGMA

Holes: the twin cannot read a 15 (BA H6, RE H2a); it does not keep the pairing-free structure, and a covariance
schedule with a weak pairing is not separated (RE H2b); the twin's shift crosses quarters (HO H23); the twin is not in
G15's list (SN N6).

Checked: PERM (one fixed permutation of positions 1..254, the same in every quarter) reads `P_w = 0` on every set
and noise level run (BEAT, SYN-MOVED, SYN-TWIST, SYN-13, SYN-SIGMA, SYN-5, SYN-17, SYN-ONE, SYN-DRIFT, SYN-BEAT-DRIFT;
largest PERM share 0.096 to 0.457); the reader plant (`b = 1` added to every `delta_t(p)` where
`t mod 15 != (t + p) mod 15`) makes PERM read `P_w = 15` on every one of them. The beat, scrambled, has equal-key share
`sum freq^2 = 51/225 = 0.227` (six keys of 15 repeated three times, three once). The twin print: median cross-quarter
`m` of twin keys 0.996 to 1.004 at every noise; real keys 0.0235, 0.104, 0.288, 0.690 at `c` = 0.9, 0.7, 0.5, 0.3, so
the ratio twin over real is 42, 9.6, 3.5, 1.4 (D = 48, seed 11; 9.5 and 1.5 at D = 192, seed 12). SYN-SIGMA
(`x_t = S_(t mod 15) g_t`, `S_s = U_s Lambda^(1/2)`, `U_s` Haar, `lambda_k ~ 1/k`, `g_(t+1) = c g_t + (1 - c^2)^(1/2) e_t`):
PERIOD-15 at `c` = 0.99998, 0.9, 0.7, 0.5 (D = 48) and at 0.99998, 0.7 (D = 192); MIRROR-15 at `c = 0.3` (D = 48:
`P_w = 15`, ratios 1.21 and 1.21).

Fix (section 5, replaces the twin sentence and the "Every 15-answer needs its twin" sentence):

> **The twin** of a key takes its `y` from another window of the same fit: a quarter fit
> `j' = 1024 q + ((j - 1024 q + 512) mod 1024)`, a group fit `256 g + ((j - 256 g + 128) mod 256)`, the full fit
> `(j + 2048) mod 4096`. Each map is an involution inside its fit, so no two fits share a window pair. The twin is a
> noise reference: per write, at the 32 positions `t = 1 + 8 i`, the median cross-quarter `m` of the twin keys and of
> the real keys and their ratio are printed. Nothing decides on it. **PERM** is the null that can fail: each write's
> keys re-indexed by one fixed permutation `pi` of positions 1..254, the same in every quarter (Fisher-Yates from the
> last index, `j = (u (i + 1)) >> 64`, `u` the SplitMix64 output, seed `0x4B45595045524D31`, "KEYPERM1"), read
> through SCHEDULE. `nu` is permuted with the keys, so the unit is the write's own. A 15 answer stands only when PERM
> reads `P_w != 15`.

Fix (section 6, SCHEDULE per-write list): the clause "A 15 answer needs its twin to read NO-PERIOD, else UNRESOLVED" is
struck; item "UNRESOLVED when `P_w = 15` and PERM reads `P_w = 15`" joins (list below).

Fix (G12, joins after the carriers):

> **P12-perm.** A copy of the reader that adds `b = 1` to every `delta_t(p)` where `t mod 15 != (t + p) mod 15`;
> PERM on BEAT's keys must then read `P_w = 15`; G12 fails if it does not. Nonzero in: every `(t, p)` across a residue
> class. **SYN-TWIST**: frame 0's keys `G_s`; frames 1 and 2 `H_(r,s) G_s H_(r,s)^T`, a fresh Haar rotation per key
> (seed `0x4B45595457535431`, "KEYTWST1"); must read PERIOD-15 with `V_w(5) = 0` and `V^g_w(5) > 0`. **SYN-SIGMA**:
> `x_t = S_(t mod 15) g_t`, `S_s = U_s Lambda^(1/2)`, `U_s` Haar (seed `0x4B45595349474D31`, "KEYSIGM1"),
> `lambda_k` proportional to `1/k`, `g_(t+1) = 0.7 g_t + 0.51^(1/2) e_t`; must read PERIOD-15.

Fix (section 16, joins):

> A 15 answer does not separate keys driven by the pairing from keys driven by a covariance schedule with a weak
> pairing: SYN-SIGMA, whose keys `U_(s+1) U_s^T` come from a 15-step covariance schedule alone, reads PERIOD-15 at
> pairing `c` from 0.5 to 1 and MIRROR-15 at `c = 0.3` (D = 48, 256 windows a quarter).

Fix (G15, SN N6; the tolerance is designer "numerics"'s): "On V6D's keys at writes 1, 6, 12, their twin keys at the 32
printed positions, PERM's read, and G12's sets ...".

Mend row: `| BA, RE, HO, SN | the twin cannot fail; weak-pairing covariance schedules; the twin's shift crosses quarters; the twin not in G15 | PERM 0 on ten sets and all noise levels, plant 15 on all; twin ratio 42 to 1.4; SYN-SIGMA read at five pairings | fixed in sections 5, 6, 16, G12, G15: twin print-only with in-fit involutions, PERM and P12-perm, SYN-TWIST, SYN-SIGMA |`

### Shared fix: SCHEDULE per write and the line (section 6)

Assumed of designer "logic" (D11): first match; GATE-RED from K1 to K3; set-level ARCHITECTURE as D3 states; K5 needs
SCHEDULE NO-PERIOD with the floors named and no BLIND or UNRESOLVED. CONFOUNDED per set's own lists (D4).

> - **Per write.** 1. GATE-RED. 2. UNRESOLVED when a key is refused (D2). 3. BLIND when `P_w` is 0 or 1 and `a_w > 1`.
>   4. NO-PERIOD when `P_w` is 0 or 1; it names `a_w`. 5. CONFOUNDED(P_w) when `P_w` is in the set's own POSITION
>   list or in TEXT's list. 6. UNRESOLVED when `P_w = 15` and PERM reads `P_w = 15`. 7. MIRROR-15 when `P_w = 15`,
>   `V_w(5) = 0` and `V^g_w(5) = 0`. 8. PERIOD-15 when `P_w = 15`. 9. PERIOD-OTHER(P_w).
> - **The line.** 1. GATE-RED. 2. ARCHITECTURE-15: every write of V6D that reads MIRROR-15 or PERIOD-15 has DS's same
>   write at `P_w = 15`; when some do and some do not, the unshared word, the unshared writes named and the shared ones
>   listed. 3. MIRROR-15 (writes named). 4. PERIOD-15. 5. UNRESOLVED. 6. PERIOD-OTHER(p). 7. CONFOUNDED(p). 8. BLIND
>   (the BLIND writes named). 9. NO-PERIOD (every write's floor named).

Writes 1 to 12 are read; write 0 is not (D6 struck G11). BLIND no longer reads DEPTH.

## 2. Pre-review entries (replace S-SCH, S-SHARE, S-TURN; add S-SHAPE, S-FLOOR, S-PERM)

```
{"kind": "stake", "id": "S-SCH", "quantity": "P_w, the least repeat period of a schedule (0 for none)", "margin": 0.4, "margin_reason": "P_w is a whole number and the bars sit on half-integers", "regions": [{"name": "NO-PERIOD", "hi": 1.5}, {"name": "OTHER-LOW", "lo": 1.5, "hi": 14.5}, {"name": "FIFTEEN", "lo": 14.5, "hi": 15.5}, {"name": "OTHER-HIGH", "lo": 15.5}], "separates": [["beat", "syn13"], ["beat", "syn5"], ["beat", "syn17"], ["beat", "one"]], "table": [{"hypothesis": "beat", "label": "BEAT", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "twist", "label": "SYN-TWIST", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "sigma", "label": "SYN-SIGMA at c = 0.7", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "beatdrift", "label": "SYN-BEAT-DRIFT", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "syn13", "label": "SYN-13", "reads": 13, "expect": "OTHER-LOW"}, {"hypothesis": "syn5", "label": "SYN-5, unturned", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "syn17", "label": "SYN-17", "reads": 17, "expect": "OTHER-HIGH"}, {"hypothesis": "one", "label": "SYN-ONE", "reads": 0, "expect": "NO-PERIOD"}, {"hypothesis": "drift", "label": "SYN-DRIFT", "reads": 0, "expect": "NO-PERIOD"}]},
{"kind": "plant", "id": "G12-syn13", "stake": "S-SCH", "lands": 13, "must": "OTHER-LOW"},
{"kind": "plant", "id": "G12-syn5", "stake": "S-SCH", "lands": 5, "must": "OTHER-LOW"},
{"kind": "plant", "id": "G12-beat", "stake": "S-SCH", "lands": 15, "must": "FIFTEEN"},
{"kind": "stake", "id": "S-SHARE", "quantity": "a repeat share S_w(p)", "margin": 0.05, "margin_reason": "the paper shares nearest the bar, 0.724 below and 1.000 above", "regions": [{"name": "REPEAT", "lo": 0.8}, {"name": "NOT", "hi": 0.8}], "separates": [["at-period", "beat-below"], ["at-period", "one"]], "table": [{"hypothesis": "at-period", "label": "BEAT at 15, SYN-13 at 13", "reads": 1.0, "expect": "REPEAT"}, {"hypothesis": "beat-below", "label": "BEAT's largest share below 15", "reads": [0.6, 0.68], "expect": "NOT"}, {"hypothesis": "drift-below", "label": "SYN-BEAT-DRIFT's largest below 15", "reads": [0.59, 0.73], "expect": "NOT"}, {"hypothesis": "syn17-below", "label": "SYN-17's largest below 17", "reads": [0.69, 0.72], "expect": "NOT"}, {"hypothesis": "one", "label": "SYN-ONE's largest", "reads": [0.39, 0.4], "expect": "NOT"}]},
{"kind": "plant", "id": "G12-beat11", "stake": "S-SHARE", "lands": 0.671, "must": "NOT"},
{"kind": "stake", "id": "S-TURN", "quantity": "V_w(5), positions whose lag-5 spectra differ beyond twice the comparator's largest", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "TURNED", "hi": 0.5}, {"name": "NOT-TURNED", "lo": 0.5}], "separates": [["beat", "moved"], ["carrier-beat", "carrier-moved"]], "table": [{"hypothesis": "beat", "label": "BEAT", "reads": 0, "expect": "TURNED"}, {"hypothesis": "carrier-beat", "label": "beat carrier at a = 16", "reads": 0, "expect": "TURNED"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": 64, "expect": "NOT-TURNED"}, {"hypothesis": "carrier-moved", "label": "moved carrier at a = 16", "reads": 64, "expect": "NOT-TURNED"}]},
{"kind": "plant", "id": "G12-moved", "stake": "S-TURN", "lands": 64, "must": "NOT-TURNED"},
{"kind": "stake", "id": "S-SHAPE", "quantity": "V^g_w(5), pairs whose distance changes under the shift by 5 beyond twice the shift by 15's largest", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "ONE-TURN", "hi": 0.5}, {"name": "NOT-ONE-TURN", "lo": 0.5}], "separates": [["beat", "twist"], ["carrier-beat", "carrier-twist"]], "table": [{"hypothesis": "beat", "label": "BEAT", "reads": 0, "expect": "ONE-TURN"}, {"hypothesis": "carrier-beat", "label": "beat carrier at a = 16", "reads": 0, "expect": "ONE-TURN"}, {"hypothesis": "twist", "label": "SYN-TWIST", "reads": [63, 946], "expect": "NOT-ONE-TURN"}, {"hypothesis": "carrier-twist", "label": "twist carrier at a = 16", "reads": [722, 854], "expect": "NOT-ONE-TURN"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": [348, 425], "expect": "NOT-ONE-TURN"}]},
{"kind": "plant", "id": "G12-twist", "stake": "S-SHAPE", "lands": 63, "must": "NOT-ONE-TURN"},
{"kind": "stake", "id": "S-FLOOR", "quantity": "a_w, the least ladder rung at which the four carriers read their words there and above (64 when none)", "margin": 0.9, "margin_reason": "rungs are powers of 4; the bar sits at 2, between the rungs 1 and 4", "regions": [{"name": "SEES", "hi": 2}, {"name": "BLIND", "lo": 2}], "separates": [["standin", "underscaled"]], "table": [{"hypothesis": "standin", "label": "stand-in, alpha = 1, 256 windows a quarter", "reads": 1, "expect": "SEES"}, {"hypothesis": "aniso", "label": "stand-in, alpha = 2", "reads": 0.25, "expect": "SEES"}, {"hypothesis": "d192", "label": "stand-in at D = 192, 1,024 windows a quarter", "reads": 0.25, "expect": "SEES"}, {"hypothesis": "underscaled", "label": "carrier scaled by r_w / 64", "reads": 64, "expect": "BLIND"}]},
{"kind": "plant", "id": "P12-floor", "stake": "S-FLOOR", "lands": 64, "must": "BLIND"},
{"kind": "stake", "id": "S-PERM", "quantity": "P_w read on the keys permuted by PERM", "margin": 0.4, "margin_reason": "P_w is a whole number and the bars sit on half-integers", "regions": [{"name": "NONE", "hi": 1.5}, {"name": "OTHER-LOW", "lo": 1.5, "hi": 14.5}, {"name": "FIFTEEN", "lo": 14.5, "hi": 15.5}, {"name": "OTHER-HIGH", "lo": 15.5}], "separates": [["perm-beat", "planted"]], "table": [{"hypothesis": "perm-beat", "label": "PERM on BEAT", "reads": 0, "expect": "NONE"}, {"hypothesis": "perm-twist", "label": "PERM on SYN-TWIST and SYN-SIGMA", "reads": 0, "expect": "NONE"}, {"hypothesis": "planted", "label": "PERM with the reader plant b = 1", "reads": 15, "expect": "FIFTEEN"}]},
{"kind": "plant", "id": "P12-perm", "stake": "S-PERM", "lands": 15, "must": "FIFTEEN"},
```

P12-floor is the carrier with `r_w` replaced by `r_w / 64`: at `a = 16` it is the `a = 1/4` read, where every
`alpha = 1` stand-in reads NO-PERIOD on all four carriers, so no rung reads the four words (recorded as 64).

## 3. Section 12, item 6 (paper arithmetic): sentences for what this design simulated

> The mended SCHEDULE read, on synthetic keys only: with the unit divided by `2^(1/2)`, BEAT's largest share below 15
> is 0.600 to 0.679 (lag 11; seeds 1, 2, 11, 12; D = 48 and 192; `c` from `2^-8` noise to 0.3), SYN-17's largest below
> 17 is 0.697 and 0.710, SYN-BEAT-DRIFT's below 15 0.597 to 0.724, SYN-ONE's largest 0.395 and 0.397. `V_w(5)`: BEAT
> 0, SYN-MOVED 64. `V^g_w(5)`: BEAT 0, SYN-TWIST 63 to 946, SYN-MOVED 348 to 425. Over 40 BEAT reads the largest test
> value is at most 1.568 (spectra) and 1.423 (distances) times the comparator's largest. PERM reads `P_w = 0` on every
> set (largest share 0.096 to 0.457); with the reader plant it reads 15 on every set. The twin's median `m` is 0.996 to
> 1.004 at every noise. SYN-SIGMA reads PERIOD-15 at pairing 0.5 to 1 and MIRROR-15 at 0.3. The additive carriers on
> eight stand-ins (D = 48 and 192; anisotropy `k^-1` and `k^-2`; Gaussian and heavy tails; own keys stationary and random, own
> `m` 0.054 to 0.835) read their four words at `a = 16` on every one; the floor is 1 at D = 48 with `alpha = 1`, 1/4
> at `alpha = 2` and at D = 192 with 1,024 windows a quarter, and does not move with the own key's strength. Polar factors with determinant -1 reach 518 of 1,016
> keys at `a = 1`; read in SO(D) they leave every word in place.

## 4. Numbers (derivations above; all off every model)

| number | value | how |
|---|---|---|
| unequal tests a write | 7,600 | `sum_(p=1..32) (254 - p)` |
| dip tests a write | 7,568 | `sum_(p=1..32) (253 - p)` |
| SCHEDULE family | 182,016 | 12 x 15,168 |
| `z_S` | 5.3096 | `NormalDist().inv_cdf(1 - 0.01 / 182,016)` |
| `z_S` if shape counts kept z-bars | 5.3335 | N = 207,588 (adds 239 + 1,892 a write) |
| sd ratio delta / nu | `2^(-1/2) = 0.707` | variance algebra `3c/(8D^2)` against `3c/(4D^2)` |
| dip bar in the difference's own units | `1.55 z_S` | `2 / (5/3)^(1/2)` |
| BEAT largest share below 15 | 0.600 to 0.679 | `t_shares.py`, `scan_noise.py`, `t_synth_comp.py` |
| beat equal-key share under PERM | 0.227 | `51 / 225` |
| comparator ratio null maxima | 1.568 spectra, 1.423 distances | `t_count.py`, 41 BEAT reads (40 and the reflection read) |
| SYN-TWIST distance ratio minimum (at or above floor) | 2.294 | `run_D192.txt`, D = 192, `a = 1/4` |
| SYN-MOVED spectral ratio minimum | 7.775 | `t_count.py` |
| cross-term identity error | `8.5e-16` | `t_ident.py` |
| floor on stand-ins | 1 (D = 48, `alpha = 1`), 1/4 (D = 48, `alpha = 2`; D = 192, `alpha = 1`) | `standin.py` seeds 3, 4, 5 |
| reflections at `a = 1` | 518 of 1,016 | `t_kabsch.py` |
| twin / real median `m` | 42, 9.6, 3.5, 1.4 | `c` = 0.9, 0.7, 0.5, 0.3, D = 48 |

## 5. Cost (for designer A5)

Per write and set: `Y_t` accumulations `255 x 4 x 1,024 x 192^2 = 3.9e10` multiply-adds; the carrier terms
`Y B^T` and `B S_0 B^T` once per key and carrier (block-diagonal `B` for BEAT, SYN-MOVED, SYN-13: `O(D^2)`; SYN-TWIST's
full `B`: about `4 D^3 = 2.8e7` a key); then one polar factor and its phases per key, carrier and rung read:
`1,016 x 4 x` (rungs read, at most 5; with the top-down stop, the rungs at or above the floor plus one). Each read of
SCHEDULE (the write, PERM, each carrier rung) is about `2e9` multiply-adds of inner products. The twin: 32 positions x
4 quarters, one accumulation and one polar factor each.

## 6. Conflicts with DECISIONS.md (recommendations; the integrator rules)

1. D5 and D7: D5 counts D7's tests into `z_S`. F1 shows the shape counts need comparator bars, not normal quantiles
   (BEAT convicted on its own tails at `z_S`, three of five stand-ins at `a = 16`); recommended: comparator bars,
   `N = 182,016`, `z_S = 5.3096`.
2. Section 5's key (D9, designer "numerics"): read keys in SO(D) by the Kabsch sign (F2); with `U V^T` one stand-in
   read put BEAT at PERIOD-15 through 32 reflection keys. G15's tolerances and G10's route follow the sign.
3. D6's prediction of the floor: the floor does not track the own key (F3); it tracks anisotropy and windows. The
   ladder's spacing of 4 puts an `alpha = 1` write's floor at 1, the BLIND edge; the ladder is kept as D6 states it,
   read from the top with the stop at the first miss.
4. D10's SYN-SIGMA: its read depends on the pairing (PERIOD-15 at 0.5 and above, MIRROR-15 at 0.3); G12 stakes
   `c = 0.7` and section 16 states the weak-pairing read.
