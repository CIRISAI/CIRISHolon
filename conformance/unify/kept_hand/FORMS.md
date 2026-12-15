# KEPT-HAND forms, task 1: the kept reader's leak per beat (committed alone, before any number)

The carrier the lead names (2026-12-15): one reader kept across the beat, the quarter turn shared among the fifteen
hops by their sizes, read along colour's axis `n = (1,1,1)/sqrt 3`. Hop `i` (`StraightLine.beat_list`, sizes `w_i` in
`1 1 2 1 1` half-cells a frame, `18` a beat) is the turn `R_i(k) = cos(w_i k_{a_i}/2) + sin(w_i k_{a_i}/2) e_{a_i}`
(unit quaternions, `OrderBlind.rot`, each later hop on the left); the read after it, on the reader's `sigma_x` branch
`+-`, is `E_i^+- = exp(-+ theta_i n)`, `theta_i = (pi/4) w_i / 18` (`KEPT_READ1_STAKE.md`, the even mixture; the reader
traced at the beat's end).

**K1. The closed form.** `W_+-(k) = E_15 R_15 E_14 R_14 ... E_1 R_1 = s_+- + v_+-` (a unit quaternion; `s - i v.sigma`
on the spin). The leak per beat is `L(k) = (1/2) sum_+- |n x v_+-|^2 = (1/2) sum_+- (1 - s_+-^2 - (n.v_+-)^2)`.

**K2. The zero set.** `L(k) = 0` exactly when both `W_+` and `W_-` turn about `n` alone.

**K3. The interaction form.** With `P_j = E_j ... E_1 = exp(-+ Theta_j n)`, `Theta_j = (pi/4) S_j / 18`, `S_j` the sizes
of the first `j` hops: `W = P_15 prod_{i = 15..1} (P_{i-1}^-1 R_i P_{i-1})`, each hop's axis turned about `n` by
`-+ 2 Theta_{i-1}`, and `P_15 = exp(-+ (pi/4) n)`.

**K4. The quadratic form at the origin.** To second order in `k`, `|n x v|^2 = |x_perp|^2` with
`x = sum_i (w_i k_{a_i} / 2) R_n(-+ 2 Theta_{i-1}) e_{a_i}` (the cross term `(n x x).x_perp` vanishes, and
`cos^2 + sin^2` of the quarter turn's half-angle is one). In the plane across `n`, `e_a` projects to
`sqrt(2/3) omega^a`, `omega = e^{2 pi i / 3}` (orientation fixed by the host against K1), so

`L(k) = (1/12) sum_+- |sum_a k_a Z_a^+-|^2 + O(k^3)`, `Z_a^+- = omega^a sum_{i: a_i = a} w_i e^{-+ i pi S_{i-1} / 36}`,

a quadratic form `M_ab = (1/12) sum_+- Re(Z_a^+- conj Z_b^+-)` with entries in `Q(cos(pi/36), sin(pi/36), sqrt 3)`.
Printed: `M`, its values along `x, y, z`, along `n` and across `n`, and its eigenvalues; against the record's first order
`(4/3) |k|^2` (`CompoundKeep.Kb`, `lambda G / 3`).

**K5. The axes turned and the beat's start.** Turning the axes one place (`(T k)_a = k_{a+1}`) maps the beat's frames
one place round, so `L(T k)` is the leak of the beat started one frame later with the same reader. The host prints `M`
for the three starts and checks `M_start(r+1) = T^t M_start(r) T`. The leak is alike on the three axes exactly when `M`
is the same for the three starts.

**K6. The ten orbits.** `L` at each of the 36 nodes (`NODES.md`), grouped by orbit, against the record's `K_b(1, k)`.

Checks: K4 against K1 by finite differences at `|k| = 1e-3` along 50 directions; the zero set on a `48^3` grid.

## K7. Task 2: the share of the quarter turn within the beat (added alone, before any number of it)

The forms K1 to K6 with the reads' turns `theta_i` (sum `pi/4` over the beat) placed four ways:
- **SIZE:** `theta_i = (pi/4) w_i / 18` after hop `i` (the lead's arithmetic);
- **STEP:** `theta_i = pi/60` after every hop, the read's strength the same at each hop (`CompoundKeep`'s carrier: one
  `lambda` for all fifteen hops, the hop's size entering only through its turn `w k_a`; "a beat is fifteen steps");
- **END:** `pi/12` after the fifth hop of each frame ("a frame is a travel and then a read", step 4), none between;
- **START:** `pi/12` before the first hop of each frame (KEPT-READ-1's order `W = F2 V2 F1 V1 F0 V0`).
For each: `M` (K4's cosine form with `Theta` the turns before each hop), its values along `x, y, z`, along `n`, its
eigenvalues, its average over the three starts, and `L` over the ten orbits.

## K8. Task 3: the prices on the kept carrier (added alone, before any number of it)

**The carrier.** HAND-6's four-band carrier with the record's mass replaced by the kept reader's leak per beat:
`m(k) = L_lambda(k)`, the strength `lambda` the share of the quarter turn a beat takes (`theta_frame = lambda pi/12`
for END/START, `theta_i = lambda (pi/4) w_i/18` for SIZE, `lambda pi/60` for STEP); `lambda = 1` the whole bit.

**The origin constants.** The origin is massless and its mass is `O(k^2)` on every placement (K4), as on the record's
carriers, so the origin's cone is the record's: `C_O = -1/(40 pi^2)`, `C_long = 1/(30 pi^2)` for light,
`1/(24 pi^2)` for the electron, and with the partners each price's origin constant cancels
(`OneSpeed.origin_pair_identity`, `exchange_placement`).

**The logarithms.** Light's price carries the logarithm of every cone that is massless on the carrier, with the weight
`ConeCount.share` of their orbits over `12 pi^2` (the words) and `3/2` of it with the partners (`OneSpeed.cone_share`,
section 5 of `ONE_SPEED_NOTE.md`); the electron's price carries none from a node outside band `F` (HAND-6 section 5).
- **END/START:** `m = 0` exactly at the eight corners `{0, pi}^3` at every `lambda` (checked on the host at
  `lambda = 0.3, 0.6, 0.946455, 1`): the count is orbits 0, 3, 4, 5, bit pattern 57, share `-35556` (units `1e-4`,
  `CompoundKeep.frame_read_count_log`), so light's price goes as `(-3.5556 / (12 pi^2)) ln(1/q) = -0.0300203 ln(1/q)`
  with the words alone and `-0.0450305 ln(1/q)` with the partners, `q` the probe's momentum, at every strength. The
  electron's price is finite. **Then light's price and the electron's are one at no strength**: their difference runs
  with the probe's scale.
- **SIZE and STEP:** `m = 0` at the origin alone for `0 < lambda <= 1` (the host checks a `48^3` grid at `lambda = 0.3,
  0.6, 1`) and `m < pi` everywhere, so no cone but the origin is massless and no gap closes in `(0, 1]`; as
  `lambda -> 0` all 36 cones close and the price goes as `(3/2)(-1.845477) ln(1/lambda)` with the partners. **Then one
  price holds at isolated strengths**, as on the compounded carrier (`OneSpeed.log_not_identity`), and its sign at
  strength one is a read (the zone integrals, as HAND-6 and line D).

## K9. Task 5: the kept form's `m`, `m1_a`, `m2_a` (added alone, before any number of it)

Hop `t` (list order, `t = 0 .. 14`) has the turn `phi_t = tw_t p_{a_t}` (`tw_t = 2 al_t`), `R_t = cos(phi_t/2) +
sin(phi_t/2) e_{a_t}`; on each branch `W_+- = A_t R_t B_t` (`A_t` the factors left of `R_t`, reads included, `B_t` those
right of it). Then `dR_t/dphi_t = (1/2) e_{a_t} R_t` and `d^2 R_t/dphi_t^2 = -(1/4) R_t`, so in closed form:
- `m(p) = L_lambda(p) = (1/2) sum_+- |n x v_+-|^2` (the strength inside the reads, not a multiplier);
- `d_t m = sum_+- (n x v_+-).(n x d_t v_+-)`, `d_t W = (1/2) A_t e_{a_t} R_t B_t`;
- `d_t d_s m = sum_+- [(n x d_s v).(n x d_t v) + (n x v).(n x d_t d_s v)]`, with `d_t d_s W` the product with
  `(1/2) e_{a_t}` inserted before `R_t` and `(1/2) e_{a_s}` before `R_s` (`t != s`), and `-(1/4) W` at `t = s`;
- at `l = 0` (exact, `LinkRead.turnOp_dress`: a uniform link shifts `p_a` in every hop on `a`):
  `m1_a(0, p) = -sum_{t: a_t = a} tw_t d_t m = -d_a m`, `m2_a(0, p) = sum_{t, s: a_t = a_s = a} tw_t tw_s d_t d_s m = d_a^2 m`.
Unlike F0, F3 and F5 the kept form is not a sum or product over hops, so `m2_a` holds cross terms between the hops on
one axis. At `l != 0` the one statement the instrument needs is where each hop's link sits in the product: HAND-5's
routing (the factors before the vertex at one line's momentum, those after at the other's, the hop at its midpoint)
gives `m1_a(l, p) = -sum_t D_t(l) d_t m [p_{<t} = p, p_t = p + l/2, p_{>t} = p + l]`, `D_t(l) = (2/tw_t) sin(tw_t l_a / 2)`.
Check: `-sum tw_t d_t m` and `sum tw_t tw_s d_t d_s m` against finite differences of `m` in `p_a` at 200 modes.

## K10. Task 3 on the once-a-frame carrier: the seven corners and the soft direction (added alone, before any number)

**Normalisation.** HAND-6 writes light's price `delta = D0 / 2` and a cone's logarithm in `delta` as
`(w / 24 pi^2) ln(1 / gap)` (section 5), `w` the cone's `ConeCount` share. K8's `-0.0300215` is the `D0` coefficient;
in `delta` it is half.

**K10.1 The seven corners.** At `{0, pi}^3` the beat is `U = s 1` (`NODES.md`; `s = (-1)^{#pi}`) and the kept leak is
`0` at every strength; near a corner `c` the leak is `delta^t M_c delta + O(delta^3)` (a smooth non-negative function at
its zero), so the carrier there is the beat's massless cone with the beat's velocity matrix and sign, and the mass is an
irrelevant term at the cone. Each corner orbit's logarithm in light's price is its `ConeCount` share: `pi e_a`
`W_3 = -8.8890`, `(pi, pi, 0)` `W_4 = +8.0001`, `(pi, pi, pi)` `W_5 = -2.6667`, sum `-3.5556` (units `1`):
`delta_gamma(q) = delta_gamma^fin + (-3.5556 / 24 pi^2) ln(1/q)` with the words, `(3/2)` that with the partners
(`OneSpeed.cone_share`; `PartnerTrace.partner_degenerate` holds for every mixing angle, so the selectrons are massless at
the corners too). The origin's own share is `0` (`origin_cancels`).

**K10.2 The soft direction.** Along colour the leak's quadratic form is `0`; the leak is positive on the line `t n`
for `0 < |t| < pi` (zero again only at the corner `(pi, pi, pi)`) and vanishes at the origin at an order `p > 2` in `t`.
The origin's cone is massless with or without it, and a mass of order `|k|^p`, `p >= 2`, enters the origin's integrand
at `|k| ~ q` as `O(q^{p-1})`: no logarithm and no change to `C_O`, `C_long`; the soft direction moves only the finite
part.

**K10.3 The electron.** Route R holds the photon in band `F` (the origin and `+-(pi/3) e_a`); no corner is in `F`, so an
internal word or selectron at a corner meets a hard photon or photino: integrable, no logarithm. `delta_f` and
`delta_f^Y` are finite.

**K10.4 The difference.** `d(q) = d^fin - (3/2)(3.5556 / 24 pi^2) ln(1/q)` with the partners: light's price falls
without bound as the probe's momentum falls, at every strength (LIGHT-FASTER in the infrared); one price at no
strength.

**K10.5 Where `4 + 2 sqrt 3` comes from.** `M`'s coefficient is `|sum_{f=0}^{2} e^{2 i theta f}|^2 = sin^2(3 theta) /
sin^2(theta)` at the frame's turn `theta = pi/12`; three frames make the quarter turn, `sin^2(3 theta) = 1/2`, so it is
`1 / (2 sin^2 theta) = 1 / (1 - cos 2 theta)`: the inverse of one frame's fresh-read strength `1 - cos(pi/6) =
0.1339746`, which equals `2 cot(pi/12)`.

Printed after this commit: each corner's `M_c` and its eigenvalues; the soft direction's order `p` from `L(t n)` at
`t = 0.02 .. 0.2`; the three corner orbits' logarithms in `delta`; the beat's `U` at the corners.

## K11. Which way it runs, and whether one speed is a fixed point (added alone, before any number)

**The cone at a different speed.** HAND1_AMEND1's derivation: a cone of sign `s` and velocity matrix `V` (per frame,
`G = V^t V`) gives light's `D0` the logarithm `s (<G_jj> - <G_jj G_aa - G_ja^2>) / (12 pi^2 |det V|)` per unit `e^2` and
per factor of `e` in `1/q` (averages over the six pairs `(j, a)`), light at speed one. With light at speed `c`, rescaling
time by `c` (`V -> V / c`) gives the cone's weight `w(c) = s [c e - b / c]`, `e = <G_jj> / |det V|`,
`b = <G_jj G_aa - G_ja^2> / |det V|`. A cone with `V = v 1` gives `s (c/v - v/c)`: zero exactly at `v = c`.

**The kept carrier, once a frame.** The massless cones are the origin and the seven corners, with HAND1_AMEND1's table:
origin `s = +1`, `e = b = 1`; `pi e_a` (three) `s = -1`, `e = 11/3`, `b = 19/27`; `(pi, pi, 0)` (three) `s = +1`, `e = 3`,
`b = 1/3`; `(pi, pi, pi)` `s = -1`, `e = 3`, `b = 1/3`. So
`W(c) = sum s e c - sum s b / c = -4 c + 4/(9 c)`, `W(1) = -32/9` (the share `-3.5556`).

**The flow.** Light's slowing grows as `d delta_gamma / d ln(1/q) = e^2 W / (24 pi^2)` (`(3/2)` of it with the partners),
so light's speed runs as `d c / d ln(1/q) = -c e^2 W(c) / (24 pi^2) = e^2 (4 c^2 - 4/9) / (24 pi^2)`.
- **Which way:** `W(1) < 0`: toward long scale light's speed rises above one, the electron's price has no logarithm, so
  light is the faster at long scale and the two run apart.
- **The fixed point:** `W(c*) = 0` at `c* = 1/3`, the slow corners' speed; `d/dc` of the flow at `c*` is
  `8 c* e^2/(24 pi^2) > 0`: repelling toward long scale. One speed (light and the electron at one) has `W = -32/9 != 0`:
  not a fixed point.
- **Each cone's pull:** near `v = c` a cone contributes `2 s (c - v)/v` to `W`: a cone of sign `+1` pulls light's speed to
  its own toward long scale (attracting), a cone of sign `-1` pushes it away (repelling). On the kept carrier the cones
  of sign `-1` (`pi e_a`, `(pi, pi, pi)`) carry `W`.

**The charge each corner carries (task 3).** The record's light loop gives every mode of the word field the link's one
unit (the link on every hop, `LinkRead.turnOp_dress`); `W` above is that loop. The forced reading gives the word at a
corner with `|n|` `pi`s and beat bit `b` the charge `b + |n|/3 - 1` (`Forced.forced_charge`). Printed beside, as a
statement the record does not hold: each corner's weight times `Q_0^2 + Q_1^2` (its two words), `1, 5/9, 5/9, 1` at
`|n| = 0, 1, 2, 3`: `W_Q(c) = (17/9) c - (4/81)/c`, `W_Q(1) = 149/81`, zero at `c = 2/sqrt 153`.

## K12. One coefficient on both sides? (added alone; what was seen before it is stated)

**Light's side (a theorem).** On the kept carrier the corners' cone shares are `-80/9` (`pi e_a`), `+8` (`(pi, pi, 0)`),
`-8/3` (`(pi, pi, pi)`), total `-32/9`, from HAND1_AMEND1's `e`, `b` (`KeptLeak.kept_sums`): light's price runs as
`(32/9)/(24 pi^2) ln(1/q)` (words), `(3/2)(32/9)/(24 pi^2) = (32/9)/(16 pi^2) = 2/(9 pi^2)` with the partners. The links
carry one unit on every mode; with the forced charges the total is `-256/81`, not `-32/9`.

**The electron's side (the record).** Route R: `16 pi^2 X_F = A ln 3 - 2/3`, `A = -2 PV_F / (pi ln 3)`, the band
integral over `F` rescaled; `A = 32/9` is campaign 128's hypothesis (PRICE-FORM-1: `3.5554758` at level 6, NOT-PINNED;
PRICE-FORM-2 decides at `1e-6`). `LORENTZ3C_ROUTE_R.md`: the logarithm needs the photon soft and the word's matrix
`+1`, which happens at the origin (no logarithm, the Ward limit) and the six axis points `l = +-(2 pi/3) e_a`; each axis
point gives `G_A = (4 sqrt 3 - 9)(9 ln 3 - 4)/8` (irrational coefficient of `ln 3`); "the electron's cone there is three
times as wide across as the photon's: the `ln 3`".

**The 3, from the instrument's definition.** The photon is read from the beat at half its momentum (`w_B` from
`U_beat(l/2)`), the word from the beat at `l`. At `l = (2 pi/3) e_a` the word's cone is the beat's node `(2 pi/3) e_a`
and the photon's is the beat's node `(pi/3) e_a`. The host prints both cones' speeds from the beat (seen in scratch
before this commit: `1` along and `1/2` across at `(2 pi/3) e_a`; `1` along and `1/6` across at `(pi/3) e_a`): the
ratio across is `3`. Not band `F`'s end and not the three-cell step.

**The forms.** (i) The two `32/9`s sit on different cones: light's on the seven corners `{0, pi}^3` of the kept
carrier; the electron's `ln 3` on the axis points of band `F`, which holds no corner. (ii) Light's `32/9` is exact; the
electron's is the whole band integral over `ln 3` with per-point coefficients irrational. (iii) The two are read on
different carriers (light: the kept carrier with the partners; the electron's `0.0205`: the beat, words only).
(iv) `d(q, lambda) = d_fin(lambda) - (2/(9 pi^2)) ln(1/q)` on the kept carrier with the partners, the logarithm's
coefficient independent of the strength (the corners massless at every strength, their cones the beat's): zero at
`q*(lambda) = exp(-(9 pi^2 / 2) d_fin(lambda))`, the same scale at every strength exactly when `d_fin` does not depend on
it.
