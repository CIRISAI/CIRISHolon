# HAND-9: light and the electron at full strength with one reader kept across the beat and turned at every hop

Draft 2026-12-15, committed alone before any code. Campaign 44, the first owed edge of `STEELMAN.md` ("the hand"). The
research lead's ruling of 2026-12-15: the read is one reader kept across the beat and turned at every hop, a third of
the quarter turn a frame, banked as forced until a read proves otherwise (`KEPT_HAND_NOTE.md`). This stake is that
read. `HAND8_STAKE.md` (frozen 1f8173c6, amendments 1, 2), `HAND6_STAKE.md` (amendments 1 to 5) and `HAND5_STAKE.md`
(amendments 1 to 3) are used by reference where named; every clause of theirs not changed here stands. Records will be
`conformance/unify/hand9_runs/`.

## 0. The spine and the record, read first

- `CIRISHolon.StraightLine` step 1 (one cell a frame) and step 2 (`step2_three_frames_one_beat`, `beat_axes_alike`;
  the price `0.0205139` computed on the beat): the beat and its alike directions, which this carrier must keep.
- `CIRISHolon.ReadStack.turn_step`, `kept_stack`, `kept_three_thirds`: on one reader kept across the beat, reads add
  their turns; three thirds of the quarter turn make one bit whole at the beat.
- `CIRISHolon.ReadLeak.hop_keep`, `beat_leak`; `CIRISHolon.CompoundKeep` (`Kb`, `Kb_zero_iff`, one strength at every
  hop): the record's read after each hop on a fresh reader, light alone massless.
- `CIRISHolon.KeptLeak.leak_drops_P` (the quarter turn's own read drops out of the leak), `leak_zero_iff`,
  `cone_weight_zero_iff` (a massless cone moves light's speed unless it moves at light's speed), `end_form`,
  `kept_sums`, `kept_fixed`, `kept_repels` (once a frame: eight massless corners, light faster toward long scale).
- `CIRISHolon.LinkRead.turnOp_dress`: a link enters each hop's turn; `CIRISHolon.MirrorCarrier.node_carrier`,
  `CIRISHolon.WilsonRead.gap_iff`: at a node the carrier is `s · mix(m)`, gapped exactly when `sin m != 0`;
  `CIRISHolon.ConeCount.origin_cancels`; `CIRISHolon.GappedNoLog.gapped_no_log`: a gapped cone has no logarithm.
- `CIRISHolon.OneSpeed.cone_share`, `origin_pair_identity`, `exchange_placement`: the partners' parts, printed beside.
- What no theorem fixes, and this stake reads: light's price and the electron's on this carrier at full strength.

## 1. The question

On the four-band carrier whose mass is the leak per beat of one reader kept across the beat and turned at every hop,
at full strength: do light and the electron have one one-loop price?

## 2. The carrier, settled before any read

**The read.** At each beat's start a reader bit in `|0>`; after each of the fifteen hops (`beat_list()`, list order,
the record's start) the read `exp(-i theta_t A (x) sigma_x)` with `A` the spin along colour's axis
`n = (1, 1, 1)/sqrt 3`, `theta_t = lambda pi / 60` at every hop (one strength at every hop, `CompoundKeep`), so the
beat's turns add to `lambda pi / 4` (`kept_three_thirds` at `lambda = 1`). The reader is traced at the beat's end and
the next beat starts with a fresh reader (KEPT-READ-1's carrier; the record holds the reader across one beat,
`ReadStack`). On the reader's branch `+-` the beat is `W_+-(k) = E_15 R_15 ... E_1 R_1`, `R_t` the hop's turn, `E_t` the
read's turn `-+ theta_t` about `n` (`KEPT_HAND_NOTE.md` K1, K3).

**The mass.** `m(k) = L_lambda(k) = (1/2) sum_+- |n x v_+-|^2`, `W_+- = s_+- - i v_+-.sigma`: the leak per beat, a weight
in `[0, 1)`, taken into HAND-5's carrier as F3 takes `K_b` (`E = mix(m/2)`, HAND-8 section 2's `mu = K`). The strength
sits inside the reads; the read is at `lambda = 1`. Beside, deciding nothing: the share by size, `theta_t = lambda
(pi/4) w_t / 18` (`f = 10`).

**The start.** The staked line reads the beat from `beat_list()`'s own start. Turning the axes one place is starting
the beat one frame later, exactly (`KEPT_HAND_NOTE.md` K5: `m(T k, start 0) = m(k, start 1)` to `8.9e-16`), so each
axis's price at one start is another axis's at another start, and **the axis mean is one number at every start**. The
read takes the axis mean (HAND-6 amendment 4; HAND-5 amendment 3) at the record's start and prints the three axes.

**Alike on the three directions, on this carrier.** The leak's quadratic form at the origin is
`4.89026635, 4.87966006, 4.88765127` along `x, y, z` at the record's start (spread `1.06e-2`, `0.22 %`), equal on the
mean over the three starts, `4.88585923` each (`7.32875575` across colour, `6.62e-5` along it). Light's axis spread is
printed (G-Z6); the staked line is on the axis mean.

**The link in the mass** (`turnOp_dress`). With a link of momentum `l` on axis `a`, each hop `t` on `a` takes the
link's phase at its midpoint (the frozen HAND-5 convention); the reads act on spin and reader only. The mass operator is
built from the beat's operator `W_+-^A`: `S_+- = (1/2) tr_spin W_+-^A`, `N_+- = (i/2) tr_spin(W_+-^A n.sigma)`,
`m^A = 1 - (1/4) sum_+- (S S^dag + S^dag S + N N^dag + N^dag N)`, which at a mode is `L`. Its vertices are its first and
second order in the link: `m1_a(l, p) = -sum_{t: a_t = a} D_t(l) d_t m [p_{<t} = p, p_t = p + l/2, p_{>t} = p + l]`,
`D_t(l) = (2/tw_t) sin(tw_t l_a / 2)`, and `m2_a(l, p)` its second-order companion with the cross terms between the hops
on `a` (`KEPT_HAND_NOTE.md` K9: `d_t W = (1/2) A_t e_{a_t} R_t B_t`, `d_t^2 W = -(1/4) W`); at `l = 0`,
`m1_a = -d_a m`, `m2_a = d_a^2 m`. The carrier's `E`, its divided differences and `E2` are HAND-8's, unchanged.

**The nodes, from the closed form.** At the 36 nodes the staked mass lies in `[3.604e-5, 0.2221]` over the three
starts: `(pi, pi, pi)` `3.604e-5`; `(pi/2)^3` with product positive `2.80e-3` to `5.94e-2`; `(pi - theta) eps`
`3.16e-3` to `1.95e-2`; `(pi, pi, 0)` `9.59e-3` to `9.88e-3`; `(pi/2)^3` with product negative `1.67e-2` to `2.12e-2`;
`theta eps` `1.89e-2` to `4.22e-2`; `pi e_a` `7.79e-2` to `8.49e-2`; `(2 pi/3) e_a` `7.44e-2` to `0.222`; `(pi/3) e_a`
`9.77e-2` to `0.151`; the origin `0`. Every node but the origin is gapped (`gap_iff`, `sin m != 0`), so no logarithm
(`gapped_no_log`); but many half-gaps are below G-Z0's bar `0.05`, and the grid alone cannot resolve them (section 3,
the node balls).

## 3. Instrument, gates and plants

**Kernel tier.** A fork of HAND-8's certified light and electron instruments (HAND-8's mass fork of `kernel_h5.wasm`
and `kernel_h5e.wasm`, SPEC_HAND8_MASS) onto pages of their own, the form selector gaining `f = 9` (the staked kept
form) and `f = 10` (by size, beside); nothing else changes. The new functions are specified in
`engine/kernel/SPEC_HAND9_MASS.md`, committed alone before code: per mode the two branches' fifteen-hop products, the
mass, and `m1_a`, `m2_a` by the closed forms above. The Rust referees (`holon_kernel_ref::hand5`, `holon_kernel_ref::h5e`,
`holon_unify::hand6`) take the same selector, bit for bit. Light on the card under the GPU lock, after HAND-8's chain;
the electron on the processor. Joined to the lanes by digest.

**The node balls (new instrument, specified before code).** Every node `n` whose half-gap `g_n` at `lambda = 1` is below
`0.05` gets its own ball of radius `R_n = min(0.25, half the distance to the nearest other node)`, integrated in
node-centred spherical coordinates as HAND-6 integrates the origin's ball: radial shells graded geometrically by `2`
from `r_0 = g_n / 32` to `R_n`, a `16`-point Gauss-Legendre rule in each shell, the inner core `r < r_0` by the
node-centred `48 x 96` angular rule at `8` radial points; the angular rule `48 x 96` (Gauss-Legendre in `cos`, trapezoid
in the azimuth). The exterior grid excludes the balls, and G-Z0's strip and grid are read on the exterior with the balls'
nodes removed. Each ball's own error is its change under the step-halved rule (shells graded by `sqrt 2`, `24`-point
rule, `64 x 128`).

**Gates by reference.** HAND-8's G-M0 and G-M1 (on `f = 9`, with the mass operator of section 2 in place of F3's),
HAND-6's G-ZT, G-Z0 to G-Z8 with amendments 1, 2, 4 and outcome 2's test on the exterior, HAND-5's electron gates G-W0 to
G-W9 with amendments 1 and 3 at levels 3 and 4; every plant of HAND-8, HAND-6 and HAND-5 stands on `f = 9`.

**The survey, before any carrier integral.** As HAND-8 amendment 2: the referee reads `g_f`, the strip, the grid and the
counts on the exterior, lists the balled nodes with `g_n`, `R_n`, `r_0` and their point counts, and records them in an
amendment committed alone before any integral on `f = 9`. Every bar so set is this stake's rule applied to the survey.

**New gates.**

- **G-K0, the instrument against its referee.** As HAND-8's G-M0, on `f = 9` and `f = 10`: `m`, `m1_a`, `m2_a` and the
  point's output equal the referee's in every bit at HAND-6's 1,400 modes and HAND-5's 1,000 loop points; at `f = 0, 3,
  5` equal to HAND-8's instrument in every bit. Plant **P-K0**: the read's turn `pi/60 -> (1 + 1e-6) pi/60` in the kernel
  alone: bits differ.
- **G-K1, the referee against the hops.** As HAND-8's G-M1 on a lattice of `L = 16` with `m^A` built from the beat's
  operator `W^A` (section 2) by eigendecomposition, at 200 pairs `(p, l)`, 100 along `a` and 100 across: `m1_a` within
  `1e-7 (1 + |m1_a|)` and `m2_a` within `3e-6 (1 + |m2_a|)` (F3's bars, the same floor `n u max|g| / eps^2`). Plants:
  **P-K1a** the routing with every hop at `p` (no `l/2`, no `l` after): G-K1 fails on the pairs along `a`; **P-K1b** the
  cross terms between hops dropped from `m2_a`: G-K1 fails on the second order (the dropped term computed at the 200
  pairs and recorded beside the bar).
- **G-K2, the mass against the closed product.** At the 36 nodes and 1,000 LCG modes (seed `0x4839_2026`), three
  starts, the referee's `m` equals an independent evaluation of the fifteen-hop product with the reads (the Node host
  `kept_hand/kept_share.mjs`, placement STEP) within `1e-14`. Plant **P-K2**: the read's axis `n` set to `(1, 1, 0)/sqrt 2`
  in the referee: G-K2 fails.
- **G-K3, the axes turned (the start).** At 1,000 modes, `m(T k)` at the record's start equals `m(k)` started one
  frame later within `1e-15`; at 100 of HAND-6's fixed modes the light point `I_X(T k; q e_{a+1})` at the record's start
  equals `I_X(k; q e_a)` one frame later within `1e-13`. Plant **P-K3**: frames 1 and 2 swapped in the referee's beat:
  G-K3 fails.
- **G-K4, not the once-a-frame carrier.** The staked mass at each of the seven corners `{0, pi}^3 \ {0}` is above
  `1e-6`. Plant **P-K4**: the read placed once a frame (`pi/12` after hops 5, 10, 15): the corners' masses fall to
  `1e-31` (`KeptLeak.end_form`'s carrier, the zero set of section 3 of `KEPT_HAND_NOTE.md`): G-K4 fails.
- **G-K5, not a fresh reader at every hop.** The staked mass at the six points `(pi/3) e_a` is below `0.5`. Plant
  **P-K5**: the selector set to F3 (`K_b`, the fresh reader after every hop): the mass there is `0.758873`: G-K5 fails.
- **G-BALL, each ball resolved.** For each balled node, the ball's integral under the step-halved rule moves by at most
  `b / (12 n_b)`, `n_b` the number of balls; the balls' errors and the exterior's `N_gamma` sum to at most `b/3`.
  Plant **P-BALL**: `r_0 = 4 g_n` (the core taken across the node's own scale): G-BALL fails on the node of smallest
  gap.

## 4. Outcomes, exactly one, in this order

With `d = delta_gamma - delta_f` at `lambda = 1` on `f = 9`, `delta_gamma` light's axis mean (HAND-6 amendment 4) with
the balls added to the exterior's principal value and `C_O`, `delta_f` the electron's axis mean at level 4 (HAND-5
amendment 3), `b = 2e-5` (HAND-6's bar), the error budget `N_gamma + sum of balls <= b/3` and `e_f <= b/3` as gates:

| order | name | reading |
|---|---|---|
| 1 | **NOT-READ** | a gate red, a plant not caught, HAND-6's outcome 2 fires, or the survey's amendment not committed before the integral |
| 2 | **TWO** | `|delta_plus - delta_minus| > b` on light's side |
| 3 | **LIGHT-FASTER** | `d < -b` |
| 4 | **ONE-SPEED** | `-b <= d <= b` |
| 5 | **LIGHT-SLOWER** | `d > b` |

**Beside, deciding nothing, each with its own error:** the three axes on each side; `f = 10` (by size) on both sides;
the partners' parts as PARTNER-SPEED-1 defines them (line L, light's selectrons; line E, the electron's
photino-selectron loop) on `f = 9`, and `d_tot = d + delta_gamma^phi - delta_f^Y`; the balled nodes' contributions one by
one, against the cone weights `s (e - b)` of HAND1_AMEND1 times `ln(R_n / g_n) / (24 pi^2)`.

## 5. What each outcome states

- **ONE-SPEED:** on the ruled carrier light and the electron have one price at full strength; the ruling stands as
  read. The row moves only with a derivation and its record.
- **LIGHT-FASTER or LIGHT-SLOWER:** the ruled carrier at full strength gives `d` as a number; one price lies at another
  strength (`OneSpeed.log_not_identity`: isolated strengths), and the ladder that finds it is the next stake.
- **TWO:** the carrier does not give light one price at one loop.
- **NOT-READ:** the gate and its number; the read is made again after the fault is fixed by an amendment.
- No outcome moves a row of the fair table by itself.

## 6. Forecast (counts zero)

**LIGHT-FASTER.** The gapped nodes of small mass carry near-logarithms `s (e - b) ln(R_n / g_n) / (24 pi^2)`, and the
smallest gap, `3.604e-5` at `(pi, pi, pi)`, sits on a cone of sign `-1` (`ConeCount` share `-8/3`); HAND-8's first pass
read light faster on both compounded forms.

## 7. Seen when this was written

- Everything `KEPT_HAND_NOTE.md` holds: the leak's closed forms and quadratic forms, the zero sets, the node values of
  section 1 (by size) and the mass at the 36 nodes for the staked placement over three starts (a scratch evaluation of
  `kept_share.mjs`'s STEP placement, section 2 above), the once-a-frame carrier's running.
- HAND-6's results; HAND-8's stake and amendments; HAND-8's first pass as the lead reported it: light faster on F3 and
  F5 (`0.0597`, `0.1151`).
- **Not seen:** any band structure off the nodes on `f = 9`, any value of the point, of `S` or of the electron's
  integrand on it, any carrier integral.

The regime of every number read: the beat of `beat_list()` from its own start; the four-band carrier of HAND-5 section 2
with the mass `L_1(k)` of section 2; zero external momentum as HAND-6 reads it, `C_O = -1/(40 pi^2)`, per block and per
frame; the electron by Route R at the readout `(3, 1.8, 0.8) mu`, levels 3 and 4; `b = 2e-5`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET, M-BAR-FROM-THE-READ,
M-SPINE-UNREAD, M-CHEAPER-THAN-ITS-PRICE

- M-PLANT-OBS, M-PLANT-SECTOR: each new gate carries a plant nonzero in the sector it acts on: P-K0 the kernel's mass,
  P-K1a and P-K1b the referee's vertices, P-K2 the read's axis, P-K3 the frames' order, P-K4 the read's place, P-K5 the
  reader kept or fresh, P-BALL the balls' core.
- M-CONTROL-CANNOT-FAIL: G-K0 at `f = 0, 3, 5` is an identity with HAND-8's instrument and carries P-K0; G-K4 and G-K5
  are controls on the carrier itself, each with the carrier it must refuse.
- M-BOUND-HYPOTHESIS-UNMET: `node_carrier` needs `U = s 1` at the nodes, which the beat gives; `gap_iff` needs
  `sin m != 0`, which section 2's node masses give; `origin_cancels` needs the origin's velocity matrix, which the
  mass, `O(k^2)`, leaves alone.
- M-BAR-FROM-THE-READ: `b` is HAND-6's; G-K1's bars are F3's; G-BALL's from `b`; no value of the read exists.
- M-SPINE-UNREAD: section 0.
- M-CHEAPER-THAN-ITS-PRICE: the survey's amendment prints the exterior grid's and the balls' counts before the read.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `CIRISHolon.ReadStack.kept_three_thirds`,
`CIRISHolon.ReadStack.turn_step`, `CIRISHolon.ReadLeak.hop_keep`, `CIRISHolon.CompoundKeep.Kb_zero_iff`,
`CIRISHolon.KeptLeak.leak_drops_P`, `CIRISHolon.KeptLeak.cone_weight_zero_iff`, `CIRISHolon.KeptLeak.end_form`,
`CIRISHolon.LinkRead.turnOp_dress`, `CIRISHolon.MirrorCarrier.node_carrier`, `CIRISHolon.WilsonRead.gap_iff`,
`CIRISHolon.ConeCount.origin_cancels`, `CIRISHolon.OneSpeed.cone_share`
