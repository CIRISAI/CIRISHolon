# KEPT-HAND note: the hand with one reader kept across the beat

witness: `CIRISHolon.KeptLeak` (`lean/CIRISHolon/KeptLeak.lean`), `ReadStack.kept_three_thirds`,
`CompoundKeep.frame_read_count_log`, `ConeCount.share`, `OneSpeed.cone_share`, `OneSpeed.origin_pair_identity`,
`OneSpeed.exchange_placement`. Forms committed alone before each number: `conformance/unify/kept_hand/FORMS.md` (K1 to K6
b108edc8, K7 1a2f1c62, K8 a817c98e, K9 764b9506). Hosts and outputs: `kept_hand/kept_leak.mjs` (`KEPT_LEAK.txt`),
`kept_share.mjs` (`KEPT_SHARE.txt`), `kept_prices.mjs` (`KEPT_PRICES.txt`), `kept_vertices.mjs` (`KEPT_VERTICES.txt`).
Campaign 44. A derivation: no stake, no read.

## The finding

**Ruled by the research lead, 2026-12-15: the read is one reader kept across the beat and turned at every hop, a third
of the quarter turn a frame; banked as forced until a read proves otherwise.** The read that tests it is HAND-9
(`HAND9_STAKE.md`). On that carrier (equal shares, `pi/60` a hop, as `CompoundKeep`'s one strength at every hop; by size
beside) the leak per beat is zero at the origin alone, its quadratic form at the origin `4.89026635, 4.87966006,
4.88765127` along `x, y, z` and `6.62e-5` along colour, alike on the three axes on the mean over the beat's three starts
(`7.32875575` across colour), and the prices are one at isolated strengths, the sign at full strength a read.

**One read a frame keeps eight massless corners, and on it light and the electron have one price at no strength.**
Read once a frame, a third of the quarter turn each, the leak's form at the origin is exactly
`M = (4 + 2 sqrt 3)(1 - n n^t)` and it is zero exactly at the eight corners `{0, pi}^3` at every strength; light's price
carries the seven corners' logarithm, `-0.0150107 ln(1/q)` with the words and `-0.0225161 ln(1/q)` with the partners,
the electron's is finite, and toward long scale light is the faster: `W(c) = -4 c + 4/(9 c)`, `W(1) = -32/9`, the
fixed point `c* = 1/3` repelling (section 6).

| the read | zero set of the leak | one price |
|---|---|---|
| a fresh reader after every hop (`CompoundKeep.Kb`; the record's carrier) | the origin alone (`CompoundKeep.Kb_zero_iff`) | at isolated strengths (HAND-6: `0.946455` on the first order; HAND-8 on the compounded forms) |
| one reader kept across the beat, turned at every hop, equal or by size (**ruled**) | the origin alone (`48^3` grid at `0.3, 0.6, 1`) | at isolated strengths; the sign at full strength is HAND-9's |
| one reader kept across the beat, once a frame | the eight corners `{0, pi}^3`, at every strength | at no strength: the difference runs with the scale |

`KeptLeak.cone_weight_zero_iff` is what one speed needs: a massless cone's weight in light's running vanishes only when
the cone moves at light's speed, so one price needs every massless cone at light's speed, which on the beat only the
origin's does. **What the record states about the place of the read:** step 4, "each frame is a travel and then a read"
(`StraightLine.lean`, the matter sector); HAND-5, "one read along colour after each hop, where floor 4 takes one a beat"
(section 7, owed as its own run), and `ReadLeak.beat_leak`, "a width-zero read along the colour axis after each hop";
`CompoundKeep`, one strength `lambda` at every hop; `ReadStack.kept_three_thirds`, three turns of `pi/12` on one reader
kept across the beat. Step 4 with the kept reader gives once a frame; the read after each hop with one strength gives the
equal share; the ruling takes the second.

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

The record fixes a frame's third (`ReadStack.kept_three_thirds`; the write in thirds, `RipplesWrite`). Step 4 puts a
read at each frame's end, KEPT-READ-1 at each frame's start (the two give one leak to `1.4e-15`); HAND-5 and
`ReadLeak.beat_leak` put one after each hop, and `CompoundKeep` gives every hop one strength, which on a kept reader is
the equal share, `pi/60` a hop. The ruling of 2026-12-15 takes the reader kept and turned at every hop.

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

## 4. The lead `(pi/4) cos(pi/12)` (task 4): killed

Killed: written through `lambda = 1 - cos 2 theta` the strength `(pi/4) cos(pi/12)` is `0.946502`, `4.7e-5` from
HAND-6's `0.946455`, but the root's own interpolation moves it by `6.7e-4` (linear in `d`, `0.946455`; the words' regular
part linear with the closing's logarithm exact, `0.945783`, `one_speed/RUN_HOLD.txt`), fourteen times the match, and
the root is the words' alone on the first-order carrier (the partners move it, `ONE_SPEED_NOTE.md` 5c).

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

## 6. Which way the running goes (forms K11, 2ea5872d; host `kept_hand/kept_flow.mjs`, `KEPT_FLOW.txt`)

**Smallest piece.** HAND1_AMEND1's derivation gives a massless cone of sign `s` (the beat's `U = s` at the node) and
velocity matrix `V` the weight `s (e - b)` in light's logarithm, `e = <G_jj>/|det V|`, `b = <G_jj G_aa - G_ja^2>/|det V|`.
With light at speed `c` (time rescaled by `c`) the weight is `s (c e - b/c)`; a cone with `V = v 1` gives `s (c/v - v/c)`,
zero exactly when it moves at light's speed (`KeptLeak.cone_weight_zero_iff`).

**The cones on the kept carrier, from the beat** (host, to `1e-9`): the origin, `s = +1`, speed `1`; the three
`pi e_a`, `s = -1`, speed `1` along their own axis and `1/3` across (`|det V| = 1/9`); the three `(pi, pi, 0)`, `s = +1`,
speed `1/3` (`1/27`); `(pi, pi, pi)`, `s = -1`, speed `1/3`. So (`kept_sums`)

`W(c) = -4 c + 4/(9 c)`, `W(1) = -32/9`.

**1. Which way.** Light's slowing runs as `e^2 W / (24 pi^2)` per factor of `e` in `1/q`, so light's speed runs as
`d c / d ln(1/q) = e^2 (4 c^2 - 4/9) / (24 pi^2)`: at `c = 1`, `+0.0150105 e^2` with the words and `+0.0225158 e^2` with
the partners. Toward long scale light's speed rises; the electron's price carries no logarithm; **light is the faster at
long scale, and the two run apart.** The cones of sign `-1` carry it: a cone of sign `+1` pulls light's speed toward its
own, a cone of sign `-1` (a cone at the frame's quasi-energy `pi`, whose sea is filled from the other side) pushes it
away, and on the kept carrier the sign `-1` corners outweigh the rest.

**2. The fixed point.** One speed, light and the electron both at `1`, is not a fixed point: `W(1) = -32/9`. The
coefficient vanishes when every massless cone moves at light's speed, and on the kept carrier it vanishes at
`c* = 1/3`, the slow corners' speed (`kept_fixed`); the flow `4 c^2 - 4/9` rises through zero there, so `c*` repels toward
long scale (`kept_repels`): below `1/3` light slows away from it, above it light speeds up away from it. The running is
driven by the corners' speeds, `1/3` (and `1` with `1/3` at `pi e_a`), against light's `1`.

**3. What the corners are.** `{0, pi}^3` are the frame's eight nodes, the walk's Weyl nodes, and the colour bits are
these corners (`Forced.lean`; SIXTEEN-FORCED-1). On the kept carrier the massless thing at a corner is the word field's
mode there: on the forced reading, the generation's member whose colour bits are that corner (the leptons at the origin,
the one-`pi` and two-`pi` corners the quarks' colours, the all-`pi` word). In light's loop as the record computes it the
link sits on every hop (`LinkRead.turnOp_dress`), so every corner mode carries the word field's one unit: that loop is
`W` above. The forced reading gives the word at a corner with `|n|` `pi`s and beat bit `b` the charge `b + |n|/3 - 1`
(`Forced.forced_charge`); summed over `b` the squared charges are `1, 5/9, 5/9, 1` (`forced_charges`). With those
weights `W_Q(c) = -(28/9) c - (4/81)/c`, `W_Q(1) = -256/81`, negative at every speed (`kept_WQ`, `kept_WQ_neg`): light
again the faster at long scale, and no fixed point. (K11 printed `17/9` and `149/81` for these: slips, corrected by the
host and in Lean.) Which charge light's link gives a corner's mode is the one statement the record does not hold.

## 7. One coefficient on both sides? (forms K12, 10b9e2bf; host `kept_hand/kept_axis.mjs`, `KEPT_AXIS.txt`)

**The number is one; the object is not, on the record.** With the partners light's running on the kept carrier is
`(3/2)(32/9)/(24 pi^2) ln(1/q) = 2/(9 pi^2) ln(1/q) = 0.022515819 ln(1/q)`, and campaign 128's form of the electron's
price is `(2/(9 pi^2)) ln 3 - 1/(24 pi^2) = 0.020514439`: the same `32/9`, in units the partners' `3/2` makes equal.
- **Different cones.** Light's `32/9` is the seven corners `{0, pi}^3`, exactly (`kept_sums`). The electron's `ln 3`
  comes from the six axis points of Route R, where the photon is soft and the word's matrix is `+1`
  (`LORENTZ3C_ROUTE_R.md`); band `F` holds no corner.
- **The 3.** The photon is read from the beat at half its momentum, the word at its own. At `l = (2 pi/3) e_a` the
  word's cone is the beat's node `(2 pi/3) e_a`, speeds `1` along and `1/2` across, and the photon's is the beat's node
  `(pi/3) e_a`, `1` along and `1/6` across: the word's cone is three times as wide across (host, to `1e-9`). The `3` is
  that ratio: not band `F`'s end and not the three-cell step.
- **Different status.** Light's `32/9` is exact. The electron's is the whole band integral over `ln 3` (`A =
  -2 PV_F / (pi ln 3)`), measured `3.5554758` at level 6; the axis points' own coefficient of `ln 3` is irrational,
  `(4 sqrt 3 - 9) 9/8` per point in `G_A`. Campaign 128's form stays a match, decided by PRICE-FORM-2 at `1e-6`.
- **Not the sixteen's charge.** Light's `32/9` comes with one unit of charge on every corner; with the forced charges
  the corners give `-256/81` (`kept_WQ`). The `16/3 = (3/2)(32/9)` here is the partners' `3/2` times the corners'
  geometry.

**`d` against the probe's scale.** On the kept carrier with the partners `d(q, lambda) = d_fin(lambda) -
(2/(9 pi^2)) ln(1/q)`. The logarithm's coefficient does not depend on the strength (the corners are massless at every
strength and their cones are the beat's), so `d` is zero at `q*(lambda) = exp(-(9 pi^2/2) d_fin(lambda))`, one scale at
every strength exactly when `d_fin` does not depend on it: a read of light's and the electron's finite parts on the
once-a-frame carrier at two strengths decides it. That carrier is not the banked position, and the read is named here,
not made.

## Proposed text (not entered)

**One top speed** (frame column), a clause after the partners': "the read is one reader kept across the beat and
turned at every hop, a third of the quarter turn a frame (ruled 2026-12-15, `KEPT_HAND_NOTE.md`): its leak is zero at
the origin alone, alike on the three axes over the beat's three starts, and one price holds at isolated strengths;
HAND-9 reads the sign at full strength. A massless cone moves light's speed unless it moves at light's speed
(`KeptLeak.cone_weight_zero_iff`): read once a frame the leak keeps eight massless corners and light runs faster than
the electron toward long scale, `W(1) = -32/9`, the fixed point `1/3` repelling (`KeptLeak.kept_fixed`,
`kept_repels`) (44)".

**CAMPAIGNS.md, 44** (a line): "KEPT-HAND (2026-12-15, `lean/CIRISHolon/KeptLeak.lean`, `conformance/unify/KEPT_HAND_NOTE.md`,
branch `unify/one-speed`): the kept reader's leak in closed form; ruled, the reader kept and turned at every hop; once a
frame the corners stay massless and light runs faster toward long scale (`W = -4c + 4/(9c)`, `c* = 1/3` repelling);
the `(pi/4) cos(pi/12)` lead killed; HAND-9 (`HAND9_STAKE.md`) reads `d` at full strength on the ruled carrier."

## Prior art and convergent findings

`PRIOR_ART.md` read for the dilation (the kept ancilla gives the even mixture of two unitaries: Nielsen and Chuang,
chapter 8, as KEPT-READ-1 credits). The record's own `CompoundKeep.frame_read_count_log` stated before this note that a
carrier massless at the corners carries light's logarithm: section 3 is that statement met on the kept carrier. The
quadratic form's `4 + 2 sqrt 3 = (1 + sqrt 3)^2` and the cosine sums are elementary.

Section 6 against the literature, searched with generic terms (velocity renormalization; emergent Lorentz invariance as
an infrared fixed point; Lorentz invariance as a low-energy phenomenon; lattice fermion doublers; Floquet pi modes):

| result here | match | relation |
|---|---|---|
| a cone's weight in light's running `s (c/v - v/c)`, zero at equal speeds; a cone of sign `+1` pulls light's speed to its own toward long scale | Chadha and Nielsen, "Lorentz invariance as a low energy phenomenon", Nucl. Phys. B 217, 125 (1983) (not opened; read through later citations); Anber and Donoghue, "The emergence of a universal limiting speed", Phys. Rev. D 83, 105027 (2011), arXiv:1102.0789 (abstract opened); Roy, Juricic and Herbut, JHEP 04 (2016) 018, arXiv:1510.07650 (abstract opened: "all three velocities ultimately flow to a common terminal velocity") | **Convergent finding** for the sign `+1` cones: speeds flow together toward long scale; credited by name |
| cones of sign `-1` (quasi-energy `pi`) push light's speed away; on the kept carrier they win, `W(1) = -32/9`, and the fixed point `c* = 1/3` repels | Floquet pi modes as time-discretization doublers: "Floquet insulators and lattice fermions", arXiv:2306.16463, and its follow-up arXiv:2311.05686 (search excerpts only, not opened) | **Close relative** on what the pi cones are; no source found on their sign in the vacuum polarization or in the running of speeds |
| the running of light's speed by many cones of different speeds | Gonzalez, Guinea and Vozmediano (graphene's Fermi velocity, logarithmic; search excerpts only) | close relative (a velocity running logarithmically) |

Proposed `PRIOR_ART.md` rows (not entered): next free: a cone's weight in light's running zero at equal speeds and
attracting for sign `+1` (`KeptLeak.cone_weight_zero_iff`) | Chadha and Nielsen (1983); Anber and Donoghue (2011);
Roy, Juricic and Herbut (2016) | CONVERGENT FINDING. Next free + 1: cones at quasi-energy `pi` repel; the kept carrier's
fixed point `1/3` repels (`kept_fixed`, `kept_repels`) | arXiv:2306.16463, 2311.05686 (pi modes as doublers) | CLOSE
RELATIVE (to be opened).
