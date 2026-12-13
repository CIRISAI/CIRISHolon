# HAND-5: light's price and the electron's on one four-band beat, with the read's mass on the 35 slow cones

FROZEN 2026-12-13 after the restake's one adversarial review (`hand5_prefreeze/REVIEW2.md`: FIX-THEN-FREEZE, the
carrier standing; its 6 blockers and 8 faults applied in one pass, `hand5_prefreeze/RESPONSE2.md`). Restaked after the first draft's one adversarial review (`hand5_prefreeze/REVIEW.md`: RESTAKE, 5
blockers, 9 faults; the draft as reviewed `hand5_prefreeze/STAKE_DRAFT_as_reviewed.md`; answered item by item in
`hand5_prefreeze/RESPONSE.md`). No code for this stake exists. Campaigns 44 and 133, the first owed edge of `STEELMAN.md` ("the hand"). Records will
be `conformance/unify/hand5_runs/`. `HAND1_STAKE.md` with amendments 1 to 6 and `HAND1_STAGE1_RESULTS.md`,
`LORENTZ3C_ROUTE_R.md` and its amendments are used by reference where named.

## 0. The spine and the record, read first

- `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `beat_axes_alike`: on the beat the three directions are
  alike.
- `CIRISHolon.ConeCount.all_36`: light's whole-zone logarithm is `-1.845477`, all of it from the 35 cones slower
  than light. HAND-1 stage 1 read it on the massless beat: `L = -1.92640`, outcome RUNS, as derived.
- `CIRISHolon.ReadLaw.law_is_subs`, `law_zero_iff`: the turning law `G(k) = sum_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]`
  is the sum over the beat's fifteen hops of each hop's turn, a polynomial in the hops `T^(±1)`, zero only at the
  origin.
- `CIRISHolon.ReadLeak.beat_leak`: a width-zero read along the colour axis after each hop takes `G(k) / 3` a beat.
- `CIRISHolon.MirrorCarrier.node_carrier`, `mix_split`: the carrier of section 2 at a node of the beat (`U = ±1`)
  is `±` the mixing by its whole mass, two phases `2 m` apart. This is the theorem on the product carrier: the
  run constructs its hypothesis at all 36 nodes, where `U = ±1` (`NODES.md`), and gate G-W0 checks it there.
- `CIRISHolon.LinkRead.turnOp_dress`, `dress_conjTranspose`: the read's turn is built of the walk's hops, so a link
  enters it exactly as it enters the hop, and the adjoint of a dressed beat is the dressed adjoint.
  `LinkRead.spectrum_kept` covers a longitudinal link; that light stays massless with a transverse one is gate
  G-W2's read, not that theorem.

**What has been seen before this restake:** the records above; HAND-1 stage 1 in full; the first draft's review.
Checks by the drafter on the beat matrices only, with no integral, off the staked point at `λ = 0.5` and `0.25`
(`hand5_prefreeze/RESPONSE.md`): the carrier at the 36 nodes equals `node_carrier`'s form to `5e-16`; the origin's
speed is `1` on 26 directions to `1e-9`; the spectrum under the cyclic shift of the axes agrees to `9e-16`; the
smallest node gap is `0.283` at `λ = 0.5` and `0.583` at `λ = 0.25`; a bound `min |phase| >= min (m, ε) / 2` off the
nodes fails on 103 of 1,000 modes at `λ = 0.5` (the phases wrap) and is not used. No value of `E2`, `delta_gamma` or
`delta_f` exists on the four-band beat.

## 1. The question

**On one four-band beat, a thing and its mirror with the read's turn as the mass between them at the strength the
leak `G / 3` gives, do light's and the electron's one-loop deficits agree?** Light's logarithm from the 35 cones is
stopped by the masses or it is not; the electron's deficit is read on the same carrier.

## 2. Definitions

- **The beat.** `U(k)`, the matrix of `beat_list()` (`lorentz3.rs`, `walk_matrix` order), hops
  `X_s(k) = exp(-i α_s k_{a_s} σ_{a_s})`.
- **The mirror.** `U(k)†`, the thing's `-v·σ` partner: the same hops in the reverse order, each inverted, with the
  same link phases (the same charge; `dress_conjTranspose`); it equals `U_rev(-k)`, the reversed beat at `-k`
  (`NODES.md` item 5). At every node `U(k)† = U(k)`. It is not the
  antiparticle frame (`Locks.antiparticle_frame`); a Dirac mass between a thing and its antiparticle would break
  charge.
- **The mass.** `m(k) = λ G(k) / 3`, read once a beat: the leak of `ReadLeak.beat_leak` read as a mass (R-ONE, owed,
  section 7), linear in the turn as Wilson's term (`WilsonRead.wilson`). It is a polynomial in the hops.
- **The carrier.** `W(k) = E(k) · diag(U(k), U(k)†) · E(k)`, `E = mix (m / 2) = cos (m/2) - i sin (m/2) τ_x`
  (`MirrorCarrier.carrier`), `τ_x` exchanging the blocks and the identity on spin.
- **The strengths.** `λ = 1` (staked) and the ladder `λ = 1/4, 1/16, 1/64`. At every `λ` of the ladder no node's
  `m` is a multiple of `π` (smallest node gap at `λ = 1`: `0.566`, at the nodes `(±π/2)^3`, `m = 6`).
- **The wrapped masses.** At `λ = 1` the node orbits with `m > π` are seen by the beat at `dist (m, 2π Z)`: the
  corners `(±π/2)^3` `0.283`, `(π, π, 0)` `0.950`, `(π, π, π)` `1.717`; the ladder from `λ = 1/4` to `1` passes the
  closings at `λ = π/8, π/6, 3π/16, π/4`. The smallest node scale at `λ = 1` is `q* = min_n M_n / v_n`, `M_n` the
  node's half-gap and `v_n` its slowest cone speed per beat; at the corners `q* = 0.283`. The leak `G / 3` reaches
  `8` at `(π, π, π)`: as a once-a-beat probability it has no meaning, and the beat carries `dist (m, 2π Z)`.
- **Vacuum.** The two eigenvectors of `W(k)` whose eigenvalues `e^{iφ}` have `φ ∈ (0, π)` filled (quasi-energy
  `-φ ∈ (-π, 0)`): at `λ = 0` this is HAND-1's filled band `pl` (eigenvalue `e^{+iω}`) in each block. `W` is
  similar to `W†` (`τ_z W τ_z = τ_x W† τ_x`, from `τ_x E = E τ_x`, `τ_z E τ_z = E†`, and `τ_x D† τ_x = D` exactly
  when the mirror is `U†`), so its phases come in pairs `±φ` and the filled half is two of four.
- **The fields.** HAND-1's static link `A_a` of momentum `q e_j` enters every hop of both blocks and every hop turn
  of `m` as LinkRead's dressing (`turnOp_dress`; the mirror's hops are the adjoints of the dressed hops,
  `dress_conjTranspose`, the same charge). HAND-1's static scalar enters each block as HAND-1's per-frame phase
  `e^{-i φ}` with the **same** sign: the thing's frames in `U`'s order, the mirror's frames in `U†`'s order
  (`F_3† F_2† F_1†` in time), each frame followed by `e^{-i φ}`; the mirror's scalar coupling is not the adjoint of
  the thing's. `m` and `E` carry no scalar vertex. With `f(x) = exp (-i x τ_x / 2)`, the first-order vertex of `E`
  from `k` to `k + q` is `f[m(k), m(k + q)] m_1(k + q, k)`; its second-order (contact) vertex at `k` is
  `Σ_± f[m(k), m(k ± q), m(k)] m_1(k, k ± q) m_1(k ± q, k) + f'(m(k)) m_2(k, k)`, with `m_1`, `m_2` the first and
  second vertices of the hop turns; `f` is entire, and a divided difference at coincident arguments is the
  derivative.
- **Light's read.** `E2`, `Z_E`, `Z_B`, `Delta`, the 6-point and 5-point fits, `delta_gamma(λ) = D0 / 2`, the two
  polarisations, `N_gamma`, HAND-1's (section 2) on `W`, `N_f = 3`, with `Z_E`, `Z_B` on `W` divided by `2 N_f`:
  the four-band light read is per block, so that at `λ = 0` it equals HAND-1's (G-W1 checks each block's integrand;
  the totals then agree with HAND-1's stage 1, `L = -1.92640`, within `N_L`). At `λ = 1` light's read uses the window
  `q = 0.035, 0.025, 0.0175, 0.0125, 0.00875, 0.00625` (all below `q* / 8`) and the basis
  `D0 + D2 q^2 + D4 q^4 + L ln (1 / q)` on all 6 and on the smallest 5; `q_min = 0.00625`. `N_L` as HAND-1's reader:
  `max over pairs of max (|L6 - L5|, |L6 - L6(T2)|)`.
- **The electron's read.** `delta_f(λ)`: Route R's one-loop deficit (`LORENTZ3C_STAKE.md` and amendment 3), light
  in its first band, readout `(κ, ξ, p) = (3, 1.8, 0.8) μ`, with the electron's line the 4 by 4 propagator
  `(Z - W)^{-1}` and the vertices of `W` (those of `U`, `U†`, `m` and `E`). The external state at `p = ±0.8 μ e_j` is
  the eigenprojector `P_ext(p)` of `W(p)` continuous in `λ` with the thing block's `pu(p)` at `λ = 0`;
  `A = (1/2) tr [P_ext Σ(Z, 0)] - (1/2) tr [P_ext Σ(1, 0)]`, `c_j(p)` the coefficient of `P_ext σ_j P_ext` in
  `P_ext Σ P_ext`, and `v_j` the group velocity of that band. At the origin `m = O(|p|^2)` (`G ≈ 4 |k|^2`), so the
  origin's constant `1/(24 π^2)` holds as `μ -> 0`. At `λ = 0` it is `X_F = 0.0205139`.
- **The bar.** `b = 2e-5`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** HAND-1's stage-A kernel forked onto pages of its own for light's read, and lane L2's Route R kernel
forked for the electron's, each given the four-band step and the vertices of `m` and `E`, certified bit for bit
against the Rust referee (`holon_unify::lorentz3`, `pol_integrand_w` and the four-band self-energy) before any staked
value is read. Rust is the referee.

- **G-W0, the carrier.** At the 36 nodes of `NODES.md`, at each `λ`: `W` equals `s · mix (m)` (`node_carrier`,
  `s = ±1` the node's sign) within `1e-12`, and the 35 nodes off the origin have phase gap `2 dist (m, π Z) > 0`. At
  the origin the smallest phase over `|k| = 1e-4, 2e-4` (Richardson) gives speed `1` per frame on the 26 directions
  `{-1, 0, 1}^3 \ 0` within `1e-8`. At each `λ`, `q*` computed from the 35 nodes' half-gaps and cone speeds is at
  least `8 q_max` of light's window at that `λ`; else NOT READ.
- **G-W1, the massless limit.** At `λ = 0`: the thing block's integrand at `(k, q)` equals
  `pol_integrand_l(beat_list(), field, q, k)`, and the mirror block's equals
  `pol_integrand_l(beat_rev_list(), field, -q, -k)`, each within `1e-12 (1 + |value|)` at 20 fixed `(k, q)` (numpy
  `default_rng(1)`, `k` uniform on `[-π, π)^3`, `q = 0.05 e_j`, `j` cycling); and
  `|delta_f(0) - 0.0205139| <= b / 3` (the six-resolution value on the GPU kernel).
- **G-W2, light stays massless.** At each `λ`, the 6-point fit `q^2 Z_B = m0 + c1 q^2 + c2 q^2 ln q + c3 q^4` gives
  `|m0| <= b q_min^2 = 3.1e-9`, `q_min = 0.0125`.
- **G-W3, Ward.** `ward_residual` of the four-band vertices, each hop with its `qhat_s`, each turn of `m` with
  `(2 / (2 α_s)) sin (α_s q_a)`, `E`'s vertices through the divided differences of section 2, below `1e-12` at 20
  fixed `(k, q)` (numpy `default_rng(3)`) on `beat_list()` and `beat_rev_list()`, at `λ = 1`.
- **G-W4, a longitudinal static link is pure gauge.** `|E2[A_a, q e_a]| / (N_f q^2) <= 1e-3 |Z_B|` at `q = 0.05` on
  each axis. The ratio between `q = 0.2` and `q = 0.1` is reported; it bars nothing.
- **G-W5, resolution.** `N_gamma <= b / 3` and `N_L <= b / (3 ln (1 / 0.00625)) = 1.31e-6`, on light's read at
  `λ = 1`; on the electron's, its Route R error below `b / 3`.
- **G-W6, the reversed carrier, an identity.** The carrier built on `beat_rev_list()` (its matrix for `U`, the
  adjoint for the mirror, the same `m`) is `τ_x W(-k) τ_x`; the instrument's `delta_gamma` on it agrees with the
  forward beat's within `1e-10`. It is an instrument check.
- **G-W7, the axes.** Within each polarisation the 3 values over `j` agree within `b / 3`; `delta_f` on the 3 axes
  within `b / 3`.
- **G-W8, the partner.** At 1,000 fixed `k` (numpy `default_rng(2)`, uniform on `[-π, π)^3`) and at each `λ`,
  `‖τ_z W τ_z - τ_x W† τ_x‖_max <= 1e-12`; it holds exactly when the mirror is `U†`, and it gives the pairing of
  phases `±φ`.
- **G-W9, the scalar's charge.** At each `λ`, at `q = 0` (uniform `φ`), the zone integral of the second-order shift
  of the filled phases is below `1e-12`.

## 4. Plants (each nonzero in the sector the plant acts on: the four-band carrier's two blocks and their mixing)

A plant fails when its gate stays green with the plant in, at the gate's number.

- **P-W1:** the mirror block copied (`U` for `U†`). G-W8 must fail (the residual above `1e-3`; `1.99` seen off the
  staked point).
- **P-W2:** the vertices of `m` left out (the mass undressed). G-W3 must fail (`> 1e-3`).
- **P-W3:** the first sum of `E`'s second-order vertex left out. G-W2 must fail (`|m0| > 10 b q_min^2`).
- **P-W4:** at `λ = 0` the mirror block's integrand taken as `pol_integrand_l(beat_list(), field, q, k)`. G-W1 must
  fail (`> 1e-6` at some point).
- **P-W5:** `m = λ (G(k) + 1) / 3`, nonzero at the origin. G-W0 must fail (the origin's speed off `1` by more than
  `1e-3`; `833` seen at `λ = 0.5`).
- **P-W6:** a synthetic `ln (1 / q) / (12 pi^2)` added to `Z_E` at `λ = 1`. Outcome 2 must fire.
- **P-W7:** `T2 = 1e-4`. G-W5 must fail.
- **P-W8:** the mirror's scalar taken as the adjoint (`U† e^{+i φ}`). G-W9 must fail (above `1e-3`).
- **P-W9:** `P_ext` taken as the mirror's band. G-W1's electron clause must fail.
- **P-W10:** the reversed carrier built with `beat_rev_list()`'s matrix in both blocks. G-W6 must fail.

## 5. Staked, before the read

- At `λ = 1` every one of the 35 cones is gapped by `node_carrier` (smallest phase gap `0.566`), so light's logarithm
  from them is cut at the cell's scale: `|L| / 2 <= b / ln (1 / 0.00625)` at `λ = 1`; along the ladder `|L|`
  returns toward the massless `1.926` as `λ -> 0`.
- No value of `delta_gamma` or `delta_f` is forecast.

## 6. Outcomes: exactly one, taken in this order, at `λ = 1`

1. **NOT READ.** A gate is red or a plant is not caught.
2. **RUNS.** `|L| / 2 > b / ln (1 / 0.00625)` on a pair: the masses do not stop light's running.
3. **TWO.** `|delta_plus - delta_minus| > b`.
4. Otherwise, with `d = delta_gamma - delta_f`:

| cell | name | reading |
|---|---|---|
| `d < -b` | **LIGHT-FASTER** | light's deficit is smaller than the electron's by `|d|` |
| `-b <= d <= b` | **ONE-SPEED** | light and the electron have one one-loop deficit on the carrier |
| `d > b` | **LIGHT-SLOWER** | light's deficit is larger than the electron's by `d` |

Reported with it, deciding nothing: `delta_gamma`, `delta_f`, `d` and `L` at each `λ` of the ladder, on HAND-1's
window where `q*` allows it; the `λ` at which `d` crosses zero, if it does, by interpolation in `ln λ`, with the
closings at `λ = π/8, π/6, 3π/16, π/4` named beside it (no interpolation across a closing is reported).

## 7. What each outcome states, and what is owed beside it

- ONE-SPEED: on the carrier with the read's mass at the leak's strength, the electron and light have one one-loop
  deficit. It is a hit on the carrier.
- LIGHT-FASTER or LIGHT-SLOWER: the gap as a number, and the ladder's `λ` that closes it, if one does.
- RUNS or TWO: the carrier does not give one price for light at one loop.
- **Owed, as runs of their own:** that the record's read is this one, one read along colour after each hop, where
  floor 4 takes one a beat; that a read's leak is a mass between a thing and its mirror (R-ONE), with
  `m = G / 3` among the forms that map a leak to a mass (`sin^2 μ = K`, `μ = K`, `Γ = -ln (1 - K)`); at `λ = 1`,
  `G / 3 > π` on 12 of the 35 nodes and the beat carries `dist (m, 2π Z)`; the partners on light's side beside
  `0.0103789`.
- No outcome moves a row of the fair table. A row moves by a derivation with its record.

The regime of every number read here: the beat of `beat_list()`; the read's strength `λ` on `1, 1/4, 1/16, 1/64`;
the mass `m = λ G / 3` read once a beat; at `λ = 1` the six `q` from `0.035` to `0.00625`, on the ladder HAND-1's six where `q*` allows; HAND-1's cubature tolerances; Route R's readout and
resolutions for the electron.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET,
M-BARE-CHARGE, M-DEVICE-CLASS.

- M-DEVICE-CLASS: the anchor `0.0205139` is the six-resolution value of the GPU kernel's run; the electron's
  read here is certified bit for bit against the Rust referee before it is read, so the device does not enter it.
- M-CONTROL-CANNOT-FAIL (G-W6): G-W6 is an identity and carries plant P-W10.
- M-PLANT-OBS, M-PLANT-SECTOR: each plant names its gate and its failing number, nonzero in the sector the plant
  acts on (section 4).
- M-LOOP-BLIND: no loop marginal is read; the reads are light's static response and the electron's deficit,
  gauge-invariant by G-W3 and G-W4.
- M-VOLUME-SCALE: the cubature is the continuum zone's; `N_gamma`, `N_L` and Route R's error hold the resolution.
- M-CONTROL-CANNOT-FAIL: each plant's failing outcome is stated with its number.
- M-BOUND-HYPOTHESIS-UNMET: `node_carrier` needs `U = s · 1`: constructed at the 36 nodes, checked by G-W0;
  `turnOp_dress` needs a longitudinal link: G-W4 constructs it, G-W2 and G-W3 read the transverse case.
- M-BARE-CHARGE: "dressed" is LinkRead's word for a hop carrying its link's phase; no bare charge is read.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`, `CIRISHolon.MirrorCarrier.node_carrier`,
`CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.LinkRead.turnOp_dress`.
