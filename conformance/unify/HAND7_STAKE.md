# HAND-7: the read on every frame. Light's price and the electron's on the beat whose three frames each carry their own read

DRAFT 2026-12-14, for its one adversarial review. No code for this stake's read exists. Campaigns 44 and 133, the first
owed edge of `STEELMAN.md` ("the hand"). Records will be `conformance/unify/hand7_runs/`. `HAND5_STAKE.md` with
amendment 1, `HAND5_ELECTRON_RESULTS.md`, `HAND6_STAKE.md` (frozen at 5a26dd60), `engine/kernel/SPEC_HAND5_ELECTRON.md`
with its review, amendments 1 and 2 and addendum 1, and `LORENTZ3C_ROUTE_R.md` are used by reference where named.

## 0. The spine and the record, read first

Quoted from the spine, the object this stake reads:

- `CIRISHolon.StraightLine.step2_three_frames_one_beat` (`StraightLine.lean` step 2): "fifteen sub-steps; turning the
  axes one place carries each frame to the next and the beat to itself with its first frame moved to the end; one frame
  is not carried to itself; on the beat every axis gets the same hops". Its parts: `frame_turn`
  (`(frame r).map turn = frame (r + 1)`), `beat_turn` (`beat.map turn = frame 1 ++ frame 2 ++ frame 0`),
  `beat_axes_alike`.
- `CIRISHolon.StraightLine.step4_frame_read_backward` (step 4): "a frame is a travel and then a read"; "the inverse of
  travel-then-read is the mirror image of read-then-travel"; "for self-adjoint steps the adjoint of read after travel is
  travel after read". Its CPT form, `CIRISHolon.Locks.antiparticle_frame`: the antiparticle's frame is the same read
  taken before the travel.
- `CIRISHolon.ReadLeak.beat_leak`: "summed over the beat's fifteen sub-steps, the colour-axis leak is `G k / 3`"; each
  hop leaks `hopTurn / 3` (`colour_leak`), so a frame's own five hops leak `G_f(k) / 3`, and `sum_f G_f = G`.
- `CIRISHolon.MirrorCarrier`: `carrier U V θ = mix θ * fromBlocks U 0 0 V * mix θ`; `mix_add`, `mix_split`;
  `node_carrier` (at `U = V = s 1` the carrier is `s mix (2 θ)`).

The record that occasions this stake: HAND-5's electron at `lambda = 1`, the read once a beat at one boundary of the
beat, gave three axes `0.021411882, 0.020993026, 0.021704880` (spread `7.12e-4`, `107 b/3`; NOT READ), against
`5.72e-9` at `lambda = 0`. Addendum 1 of the electron's contract (0ce34db4): that carrier built on the beat started at
its second (third) frame equals the first with its axes turned one (two) places, to `1.6e-13` (`2.4e-13`) at 20 points;
the first start against itself turned differs pointwise by up to `6.4` at `lambda = 0.5`.

## 1. The question

**With every frame carrying its own read, the leak of its own five hops as the mass between a thing and its mirror, at
the walk's strength `lambda = 1`, do light's and the electron's one-loop prices agree?**

## 2. Definitions

- **The frames.** `beat_list()`'s three frame blocks; `F_f(k)` the frame's walk (five hops), `f = 1, 2, 3` in time
  (block 2 acts first). The beat `U = F_3 F_2 F_1`.
- **The frame's read.** `m_f(k) = lambda G_f(k) / 3`, `G_f = sum over the frame's hops of (1 - cos (2 al_s k_a))`;
  `E_f = mix (m_f / 2)`. At `lambda = 1`, `sum_f m_f = G / 3`, the beat's leak (`beat_leak`).
- **The frame's mirror.** By the frame's own CPT (`step4`, `antiparticle_frame`): the mirror's frame in the same slot is
  `F_f(k)^dagger` (each frame is a palindrome, so `F_f(k)^dagger = F_f(-k)`).
- **The carrier.** `W_f = E_f diag(F_f, F_f^dagger) E_f` (`MirrorCarrier.carrier (F_f) (F_f^dagger) (m_f / 2)`), and
  `W = W_3 W_2 W_1`. At `lambda = 0`, `W = diag(U(k), U(-k))`.
- **The turn, a theorem the run checks (G-V0).** With `R` the spin rotation `R sigma_b R^dagger = sigma_{b+1}` and
  `(T k)_a = k_{a+1}`: `R W(T k) R^dagger = W_1(k) W(k) W_1(k)^{-1}`. Proof: `frame_turn` carries `F_f` to `F_{f+1}` and
  `G_f` to `G_{f+1}` under the turn, so `R W_f(T k) R^dagger = W_{f+1}(k)` (indices mod 3), and the turned beat is
  `W_1 W_3 W_2 = W_1 (W_3 W_2 W_1) W_1^{-1}`. The carrier with its axes turned is the same carrier conjugated by one
  frame. Seen on the matrices: `1.39e-15` at `lambda = 1`, `1.26e-15` at `0.5`, 1,000 points (`points_gw8.txt`); the
  other seven forms of the identity fail at order one (`hand5e_checks turn7`).
- **Runs and time positions.** In matrix order `E_3 | Ph D_3 E_3 E_2 | Ph D_2 E_2 E_1 | Ph D_1 E_1`, `D_f =
  diag(F_f, F_f^dagger)` with the scalar's phase `Ph` on both blocks at the frame's end: four runs at times `3, 2, 1, 0`;
  each frame's right `E` in its own slot, its left `E` at the frame's edge, the next frame's slot (the last frame's at
  `N = 3`, wrapped as Route R's kind-R worlds and as the electron's amendment 1). Vertices at one time inside one `W` go
  to the contact; the cross-beat pair at time `N` stays a loop term.
- **The fields.** As HAND-5 section 2: the link dresses every hop and every turn of every `m_f`; the scalar enters each
  block as `e^{-i phi}` after each frame, the same sign on both blocks; `E_f` carries no scalar vertex.
- **The vacuum.** The two eigenvectors of `W(k)` whose eigenvalues have phase in `(0, pi)`.
- **The electron's readout `Q`.** `W` has no spin sector in common with `U` (the frames do not commute with `n.sigma`),
  so `Q(p)` is the sum of `W(p)`'s two eigenprojectors whose eigenvectors carry thing-block weight above `1/2` (the
  continuation of the thing block from `lambda = 0`, where it is the block itself). `a = (1/2) tr (Q Sigma)` is not used;
  `(a, c_j)` solve `Q Sigma Q = a Q + sum_j c_j Q sigma_j Q` by the 4 by 4 Gram system of `{Q, Q sigma_j Q}`.
- **The electron's read.** `delta_f(lambda)`: Route R as certified (`LORENTZ3C_ROUTE_R.md`, L2's point set on `P`), the
  line `(Z - W)^{-1}` by `W`'s four eigenprojectors and Route R's closed-form photon-time coefficients per band, the
  vertices of `W`, `Q` as above, the steps with `Phi` the phase of `Q`'s particle band at `-l` and `|v| -> sin Phi`,
  divisor `3`, readout `(3, 1.8, 0.8) mu`; at `lambda = 0` it is Route R's on `P` (G-V1).
- **Light's read.** `delta_gamma(lambda)`: HAND-6 sections 2 and 3 on this carrier (the coefficient of `q^2` at zero
  momentum, the principal value on spheres about the origin with `C_O = -1 / (40 pi^2)`, per block and per frame).
- **The strength.** `lambda = 1` (staked). **The bar** `b = 2e-5`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tiers.** Two forks, each committed as a contract alone before its code and certified bit for bit against its
Rust referee before any read: (i) the electron's, forked from `kernel_h5e.wasm` (`fce15ab3`) onto page 502, with the
three frame reads, the 4 by 4 eigenbands of `W` by a bound Jacobi order (as `hand5::bands4`), `Q` by thing-block weight,
the 4 by 4 Gram readout; its device layout by the electron's translator (`h5e/gpu`); (ii) light's point, forked from
`kernel_h5.wasm` (`3cb5be4c`) onto page 503 with the same carrier and the filled bands by the same eigen-order; HAND-6's
driver on it. Rust is the referee (`holon_unify::hand7`, generalising `hand5e` and `hand5`).

- **G-V0, the turn.** At the 1,000 points of `points_gw8.txt`, `lambda = 1`: `|| R W(T k) R^dagger - W_1 W W_1^{-1} ||_max
  <= 1e-12`.
- **G-V1, `lambda = 0`.** The electron's thing block against `sigma_total_band(beat_list(), Z, p, l)` and its mirror
  block against `sigma_total_band(beat_list(), Z, -p, -l)` (the mirror is `U(-k)`) within the arithmetic bar of the
  electron's amendment 2; `g_j` against `g_all` within `1e-12 (SA / hz + SB_j / (3 hp))`; light's integrand per block
  against `pol_integrand_l(beat_list(), field, q, k)` and its reflection within `1e-12 (1 + |value|)` at the 20 points of
  `points_gw1.txt`; and `|delta_f(0) - 0.0205139| <= b / 3` on the device at level 3.
- **G-V2, Ward.** The frame-resolved identity on the four runs, first order (every hop with `qhat_s`, every turn with
  `sin (al q_a) / al`, each `E_f` by its divided difference) and second order (the electron's G7w), below `1e-12` at the
  20 points of `points_gw3.txt`, `lambda = 1`.
- **G-V3, closed form against time domain.** `Sigma^W` against its beat-by-beat reference at 100 points within
  `1e-10 max(1, |value|)`.
- **G-V4, the origin.** Each `m_f = O(|k|^2)`; the origin's speed `1` per frame on the 26 directions within `1e-8`; the
  electron's G5 slope `>= -1.5`.
- **G-V5, the band structure, before any integral.** HAND-6's G-Z0 on this carrier: the gap's minima off the origin and
  the strip at `lambda = 1`, smallest gap at least `0.05`, else NOT READ; the closings in `(0, 1]` located (`m` at a node
  is no longer `lambda G / 3` on one mixing: the nodes' gaps are computed, not taken from `node_carrier`).
- **G-V6, `Q`'s continuation.** At every point the read evaluates, `Q`'s two bands have thing-block weight at least
  `0.55` and the other two at most `0.45`; else NOT READ.
- **G-V7, the axes.** The electron's three `delta_f` within `b / 3`; light's within each polarisation within `b / 3`.
  By G-V0 the axes are alike identically: G-V7 is a check of the instrument.
- **G-V8, resolution.** The electron's `|X_4 - X_3| < b / 3`; light's HAND-6 G-Z3 `N_gamma <= b / 3`.
- **G-V9, the device.** Each fork's pins bit for bit on the device; launch shapes equal in bits; L2G7's audit in every
  production run.

## 4. Plants (each nonzero in the sector it acts on)

- **P-V0:** the third frame's read left out (`m_3 = 0`). G-V0 must fail (above `1e-3`).
- **P-V1:** the mirror's frame taken as `F_f` in place of `F_f^dagger`. G-V1's mirror clause must fail.
- **P-V2:** one `E_f`'s first-order vertex left out. G-V2 must fail (above `1e-3`).
- **P-V3:** the last frame's left `E` placed at time `0` in place of `N`. G-V3 must fail (above `1e-6`).
- **P-V6:** `Q` by thing-block weight above `0.4`. G-V6 must fail where a band's weight lies in `(0.4, 0.55)`, or the
  read must move by more than `b / 3`; reported with its number.
- **P-V7:** `delta_f` on one axis moved by `1e-4` in the reader. G-V7 must fail.
- **P-V8:** level 3's totals handed to level 4. G-V8 must fail.
- **P-W9a, P-W9b** as the electron's amendment 1, at `lambda = 0`, level 3: G-V1's electron clause must fail.
- HAND-6's plants P-Z0 to P-Z9 on light's side, each on this carrier.

## 5. Staked, before the read

- G-V7 holds by G-V0; a red G-V7 is the instrument's fault.
- No value of `delta_gamma` or `delta_f` at `lambda > 0` on this carrier is forecast.

## 6. Outcomes: exactly one, taken in this order, at `lambda = 1`

1. **NOT READ.** A gate is red or a plant is not caught.
2. **RUNS.** HAND-6's outcome 2 on this carrier: a logarithm at the origin.
3. **TWO.** `|delta_plus - delta_minus| > b`.
4. Otherwise, with `d = delta_gamma - delta_f`:

| cell | name | reading |
|---|---|---|
| `d < -b` | **LIGHT-FASTER** | light's deficit is smaller than the electron's by `|d|` |
| `-b <= d <= b` | **ONE-SPEED** | light and the electron have one one-loop deficit with the read on every frame |
| `d > b` | **LIGHT-SLOWER** | light's deficit is larger than the electron's by `d` |

## 7. What each outcome states, and what is owed beside it

- ONE-SPEED: with each frame read by its own leak, light and the electron have one one-loop price at the walk's
  strength. A hit on the carrier.
- LIGHT-FASTER or LIGHT-SLOWER: the gap as a number.
- RUNS or TWO: the carrier does not give light one price at one loop.
- Owed, as runs of their own: that a read's leak is a mass between a thing and its mirror (R-ONE); the read's place
  inside the frame (after its last hop, as here, or after each hop); the ladder in `lambda`.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

The regime of every number read here: `beat_list()`'s three frames, each with its read `m_f = lambda G_f / 3` at its
boundaries, the mirror by the frame's own CPT; `lambda = 1`; the electron by Route R at levels 3 and 4 with `Q` by
thing-block weight; light at zero momentum on HAND-6's layout.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET, M-LOOP-BLIND, M-VOLUME-SCALE,
M-DEVICE-CLASS, M-BAR-FROM-THE-READ, M-SPINE-UNREAD, M-BARE-CHARGE, M-COND-PROBE

- M-PLANT-OBS, M-PLANT-SECTOR: each plant names its gate and its failing number.
- M-CONTROL-CANNOT-FAIL: G-V0 is a theorem's check and carries P-V0; G-V7 holds by G-V0 and carries P-V7.
- M-BOUND-HYPOTHESIS-UNMET: `node_carrier` needs `U = V = s 1`, which a single frame at a node does not satisfy; it is
  not cited for this carrier's gaps, which G-V5 computes.
- M-LOOP-BLIND: no loop marginal is read; the reads are gauge-checked by G-V2.
- M-VOLUME-SCALE: the electron's point set is L2's continuum rule; light's grid is judged by G-Z3.
- M-DEVICE-CLASS: each device layout is bit for bit with its referee.
- M-BAR-FROM-THE-READ: `b` is HAND-5's; every bar is set before any value of this carrier's read exists.
- M-SPINE-UNREAD: section 0 quotes steps 2 and 4, `beat_leak` and `MirrorCarrier`; the turn is proved from
  `frame_turn`, and the run reads the prices, which no theorem fixes.
- M-BARE-CHARGE: "dressed" is LinkRead's word; no bare charge is read.
- M-COND-PROBE: each frame's read is a factor of the carrier `W`, inside the step whose spectrum and vertices the
  prices are read from; no operator is applied to the walk after the step as a probe.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `CIRISHolon.StraightLine.step4_frame_read_backward`,
`CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.MirrorCarrier.node_carrier`
