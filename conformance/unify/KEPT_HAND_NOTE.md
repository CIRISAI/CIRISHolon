# KEPT-HAND note: the hand with one reader kept across the beat

witness: `CIRISHolon.KeptLeak` (`lean/CIRISHolon/KeptLeak.lean`), `ReadStack.kept_three_thirds`,
`CompoundKeep.frame_read_count_log`, `ConeCount.share`, `OneSpeed.cone_share`, `OneSpeed.origin_pair_identity`,
`OneSpeed.exchange_placement`. Forms committed alone before each number: `conformance/unify/kept_hand/FORMS.md` (K1 to K6
b108edc8, K7 1a2f1c62, K8 a817c98e, K9 764b9506). Hosts and outputs: `kept_hand/kept_leak.mjs` (`KEPT_LEAK.txt`),
`kept_share.mjs` (`KEPT_SHARE.txt`), `kept_prices.mjs` (`KEPT_PRICES.txt`), `kept_vertices.mjs` (`KEPT_VERTICES.txt`).
Campaign 44. A derivation: no stake, no read.

## The finding

**The kept reader reads once a frame, and on that carrier light and the electron have one price at no strength.** The
record places the kept read once a frame (step 4, "a frame is a travel and then a read"; KEPT-READ-1 at each frame's
start; the two agree to `1.4e-15`), a third of the quarter turn each (`ReadStack.kept_three_thirds`). Its leak per beat
has the exact form at the origin `M = (4 + 2 sqrt 3)(1 - n n^t)`: `7.4641016` across colour in every direction, `0`
along it, alike on the three axes at every start. It is zero exactly at the eight corners `{0, pi}^3`, at every
strength, so the carrier keeps seven massless cones beside the origin, and light's price carries their logarithm
(`CompoundKeep.frame_read_count_log`,
share `-35556`), `-0.0150107 ln(1/q)` in the price with the words alone and `-0.0225161 ln(1/q)` with the partners.
The electron's price is finite. Their difference runs with the probe's scale.

Shared among the hops (by size, the lead's arithmetic, or equally, as `CompoundKeep`'s one strength at every hop) the
carrier is massless at the origin alone, and one price holds at isolated strengths, its sign at strength one a read.

## 1. The leak per beat (task 1)

**Smallest piece.** On the reader's branch `+-` the beat is `W = P X`: `P = exp(-+ (pi/4) n)` is the whole quarter
turn's read and `X` the fifteen hops, each with its axis turned about `n` by the reads before it. The leak is
`L = (1/2) sum_+- |n x v_+-|^2`.

- **The quarter turn's own read drops out exactly:** `|n x v|^2 = |x|^2 - (n.x)^2`, the part of the turned hops
  across the read's axis (`KeptLeak.leak_drops_P`; host `4.4e-16` at 500 modes). A branch leaks nothing exactly when
  its turned hops lie along `n` (`leak_zero_iff`).
- **The quadratic form at the origin, exact:** `M_ab = (1/6) cos(2 pi (a - b)/3) sum_{i in a, j in b} w_i w_j
  cos(2 (Theta_i - Theta_j))`, `Theta_i` the turn read before hop `i` (`pm_cos`; host `1.8e-15` against the product).

| placement of the quarter turn | along `x, y, z` | along colour | across colour (eigenvalues) | alike on the axes |
|---|---|---|---|---|
| by size, `(pi/4) w_i / 18` (the lead's) | `4.87225531, 4.94001370, 4.79106886` | `3.343643e-4` | `7.2370444, 7.3662448` | no; averaged over the three starts, `7.30150175` |
| equal, `pi/60` a hop | `4.89026635, 4.87966006, 4.88765127` | `6.618481e-5` | `7.3239954, 7.3335177` | no; averaged, `7.32875575` |
| **once a frame, `pi/12`** | **`4.97606774` each, `(2/3)(4 + 2 sqrt 3)`** | **`0`** | **`7.4641016 = 4 + 2 sqrt 3`, twice** | **yes, at every start** |
| the record's `K_b`, first order | `4/3` each | `4/3` | `4/3` | yes |

(`KeptLeak.frame_sum`, `end_form`: each axis carries size `2` in each frame and the frames' turns differ by `pi/6`, so
`sum_{f,g} cos(pi (f - g)/6) = 4 + 2 sqrt 3`.)

- **Turning the axes one place is starting the beat one frame later**, exactly (`8.9e-16` over 2,000 modes): the three
  starts give one `M` with the axes permuted. Pointwise the start moves `L` by up to `0.85` (by size) and `0.97` (once a
  frame); only once a frame is the quadratic form free of the start.
- **The zero set.** By size and equal: the origin alone on a `48^3` grid at strengths `0.3, 0.6, 1`. Once a frame: the
  eight corners `{0, pi}^3`, exactly (`1e-31`) at every strength.
- **The ten orbits** (by size, ranges over each orbit; record's `K_b(1)` beside): `(pi/3) e_a` `0.0938` to `0.1417`
  (`0.7589`); `(2 pi/3) e_a` `0.0709` to `0.2334` (`0.9688`); `pi e_a` `0.0963` to `0.1042` (`0.9877`); `(pi, pi, 0)`
  `0.00640` to `0.00690` (`0.99985`); `(pi, pi, pi)` `1.188e-4` (`0.999998`); `(pi/2)^3` with product positive `0.00530`
  to `0.0595`, negative `0.0119` to `0.0574` (`0.99972`); `theta eps` `0.0189` to `0.0386` (`0.8295`); `(pi - theta) eps`
  `0.00900` to `0.0152` (`0.99999`). Once a frame: `1/8` at `(pi/3) e_a` and `(2 pi/3) e_a`, `0` at the corners,
  `0.0569` at `(pi/2)^3`, `0.0207` and `0.0516` at the two off-axis orbits.

## 2. How the quarter turn is shared (task 2)

The record fixes a frame's third (`ReadStack.kept_three_thirds`; the write in thirds, `RipplesWrite`) and puts the read
at the frame's end (step 4) or start (KEPT-READ-1's `W = F2 V2 F1 V1 F0 V0`); the two give one leak to `1.4e-15`. No
statement on the record places a kept read between the hops of a frame. The record's per-hop reads (`CompoundKeep`) are
on a fresh reader, one strength at every hop: carried to a kept reader that is the equal share, `pi/60` a hop, not the
share by size. **Derived: once a frame.** The one statement that would make another share the carrier is a read
between hops on a kept reader, which the record does not hold.

## 3. The prices (task 3)

Forms K8 (a817c98e) and K10 (48d41a79), each committed alone before its numbers; hosts `kept_prices.mjs`,
`kept_corners.mjs` (`KEPT_PRICES.txt`, `KEPT_CORNERS.txt`). Normalisation: light's price is `delta = D0 / 2` and a cone
of `ConeCount` share `w` adds `(w / 24 pi^2) ln(1/gap)` to it (HAND-6 section 5); a massless cone puts the probe's
momentum `q` in the gap's place.

**Once a frame, the record's placement: one price at no strength.**
- **The seven other corners.** At `{0, pi}^3` the beat is `U = +-1` (to `1e-12`) and the kept leak is `0` at every
  strength (`1e-31` at `0.3, 0.6, 0.946455, 1`). Near each corner the leak is a non-negative quadratic `delta^t M_c
  delta`, so the carrier there is the beat's own massless cone and the leak is an irrelevant mass at it. The read does
  not give these cones the cube's symmetry: `M_c` has eigenvalues `0.133, 1.271, 5.263` at `(pi, 0, 0)` and
  `(0, pi, 0)`, `0.924, 1.333, 5.385` at `(0, 0, pi)`; at the three `(pi, pi, 0)` corners it has a zero eigenvalue
  (`0.536, 0.536` at `(pi, pi, 0)`, `2, 2` at the other two), and at `(pi, pi, pi)` `0.248, 1.333, 1.443`. Each corner
  orbit gives light its `ConeCount` share, unchanged by the shape of the mass:

  | orbit | share | in `delta`, words | with the partners |
  |---|---|---|---|
  | `pi e_a` | `-8.8890` | `-0.0375268 ln(1/q)` | `-0.0562903 ln(1/q)` |
  | `(pi, pi, 0)` | `+8.0001` | `+0.0337742 ln(1/q)` | `+0.0506612 ln(1/q)` |
  | `(pi, pi, pi)` | `-2.6667` | `-0.0112581 ln(1/q)` | `-0.0168871 ln(1/q)` |
  | the seven | `-3.5556` | **`-0.0150107 ln(1/q)`** | **`-0.0225161 ln(1/q)`** |

  (`D0`'s coefficient is twice: `-0.0300215`, the number K8 printed.) The selectrons are massless at the corners too
  (`PartnerTrace.partner_degenerate` holds at every mixing angle), hence the `3/2` (`OneSpeed.cone_share`). The origin's
  share is `0` (`ConeCount.origin_cancels`).
- **The soft direction.** Along colour the leak starts at the sixth order: `L(t n) = 9.74e-13, 6.68e-11, 4.95e-9` at
  `t = 0.02, 0.04, 0.08` (local order `6.10` to `6.64`), and the `(pi, pi, 0)` corners hold a soft direction of their own.
  A mass of order `|k|^p`, `p >= 2`, enters the cone's integrand at `|k| ~ q` as `O(q^{p-1})`: no logarithm, and the
  origin's `C_O`, `C_long` unchanged. The soft directions move only the finite part.
- **The electron.** Route R holds the photon in band `F` (the origin and `+-(pi/3) e_a`); no corner lies in `F`, so a
  word or selectron at a corner meets a hard photon or photino: `delta_f` and `delta_f^Y` are finite.
- **The difference** `d(q) = d^fin - 0.0225161 ln(1/q)` with the partners (`-0.0150107` with the words alone): light's
  price falls without bound as the probe's momentum falls, at every strength. Light and the electron share one price
  at no strength; their difference runs with the scale.
- **Origin constants** as the record's (`C_O = -1/(40 pi^2)`, `C_long = 1/(30 pi^2)`, the electron's `1/(24 pi^2)`),
  each cancelled in its own price by the partners (`OneSpeed.origin_pair_identity`, `exchange_placement`).

**By size, or equal shares, beside: isolated strengths.** The origin alone is massless for `0 < lambda <= 1` (`48^3`
grid at `0.3, 0.6, 1`), the leak stays under `1`, no gap closes in `(0, 1]`; as `lambda -> 0` all 36 cones close and
`D0` falls as `(3/2)(-1.845477) ln(1/lambda) = -2.768216 ln(1/lambda)` with the partners. `d_tot` rises from
`-infinity` and is zero at isolated strengths (`OneSpeed.log_not_identity`); its sign at strength one is the zone
integral's, a read.

**Where `4 + 2 sqrt 3` comes from.** `M`'s coefficient is `|sum_{f=0}^{2} e^{2 i theta f}|^2 = sin^2(3 theta) /
sin^2(theta)` at the frame's turn `theta = pi/12`; three frames make the quarter turn, `sin^2(3 theta) = 1/2`, so it is
`1/(1 - cos 2 theta) = 1/0.1339746`, the inverse of one frame's fresh-read strength (equal to `2 cot(pi/12)`). The
neutrino rule `2(1 + sin 2 theta)/(1 - cos 2 theta)` takes the same value at `theta = pi/6` because there
`2 cos^2 2 theta = 1 - cos 2 theta` (`cos(pi/3) = 1/2`); at `pi/12` the rule is `12 + 6 sqrt 3` and the frame sum `2`.
Two objects meeting at one angle.

## 4. The lead `(pi/4) cos(pi/12)` (task 4)

Written through channel A's `lambda = 1 - cos 2 theta`, the strength `(pi/4) cos(pi/12)` is `0.946502`, `4.7e-5` from
HAND-6's `0.946455`. The root `0.946455` is a linear interpolation of `d` between `0.90` and `0.95`; joining the words'
regular part linearly and keeping the closing's logarithm exact gives `0.945783` (`one_speed/RUN_HOLD.txt`): the
interpolation alone moves the root by `6.7e-4`, fourteen times the match's offset. And the root is the words' alone on
the first-order carrier: with the partners the zero moves (`ONE_SPEED_NOTE.md` 5c), and on the kept carrier once a
frame there is none. No statement on the record ties the first-order carrier's root to the kept reader's frame turn.
**Not derived; decided by a read:** HAND-6's owed reads between `0.90` and `0.95` locate the root; the lead is killed if
it lands outside `|lambda - 0.946502| <= 6.1e-5`.

## 5. What HAND-8's instrument needs (task 5)

The kept form is not a sum or product over hops, so it enters as `m = L_lambda(p)` with the strength inside the reads,
not as a multiplier, and its link vertices carry cross terms between hops on one axis. In closed form (K9; host
`6.0e-8` and `2.4e-7` against finite differences at step `1e-4`, 200 modes, both placements):
- `m(p) = (1/2) sum_+- |n x v_+-|^2`;
- `d_t m = sum_+- (n x v).(n x d_t v)`, `d_t W = (1/2) A_t e_{a_t} R_t B_t`; `d_t d_s m` from the product with
  `(1/2) e` inserted at both hops, `-(1/4) W` at `t = s`;
- `m1_a(0, p) = -sum_{t in a} tw_t d_t m = -d_a m`, `m2_a(0, p) = sum_{t, s in a} tw_t tw_s d_t d_s m = d_a^2 m`;
- at `l != 0`, with HAND-5's routing (hops before the vertex at one momentum, after it at the other, the hop at its
  midpoint): `m1_a(l, p) = -sum_t D_t(l) d_t m [p_{<t} = p, p_t = p + l/2, p_{>t} = p + l]`, `D_t = (2/tw_t)
  sin(tw_t l_a / 2)`, and `m2_a` its second-order companion with the cross terms. On the once-a-frame carrier the light
  instrument also needs the seven corner cones' logarithm subtracted or the probe's scale stated, since the price is not
  finite there.

## Proposed text (not entered)

**One top speed** (frame column), a clause after the partners': "with one reader kept across the beat, read once a
frame as step 4 places it, the carrier's leak is `(4 + 2 sqrt 3)|k_perp|^2` at the origin, alike on the three axes, and
zero at the eight corners at every strength, so light's price carries the seven corner cones' logarithm,
`-0.0225161 ln(1/q)` with the partners, and light and the electron share one price at no strength (`KeptLeak.end_form`, `CompoundKeep.frame_read_count_log`); the hand's
carrier is the fresh reader's (44)".

**CAMPAIGNS.md, 44** (a line): "KEPT-HAND (2026-12-15, `lean/CIRISHolon/KeptLeak.lean`, `conformance/unify/KEPT_HAND_NOTE.md`,
branch `unify/one-speed`): the kept reader's leak in closed form; once a frame the corners stay massless and light's
price runs with the scale; shared among hops, one price at isolated strengths; `(pi/4) cos(pi/12)` against `0.946455`
decided by HAND-6's owed reads between `0.90` and `0.95`."

## Prior art and convergent findings

`PRIOR_ART.md` read for the dilation (the kept ancilla gives the even mixture of two unitaries: Nielsen and Chuang,
chapter 8, as KEPT-READ-1 credits). The record's own `CompoundKeep.frame_read_count_log` stated before this note that a
carrier massless at the corners carries light's logarithm: section 3 is that statement met on the kept carrier. The
quadratic form's `4 + 2 sqrt 3 = (1 + sqrt 3)^2` and the cosine sums are elementary.
