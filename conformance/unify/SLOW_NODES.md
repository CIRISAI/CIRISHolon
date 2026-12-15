# SLOW-NODES: the beat's 35 slow nodes and the conversion of the act's share to DR-bar at `M*`

witness: `CIRISHolon.SlowNodes.heavy_drop_out` (`lean/CIRISHolon/SlowNodes.lean`). Spine: `CompoundKeep.Kb`,
`CompoundKeep.xs_sum` (from `ReadLeak.beat_leak`), `GaugeCarryPaid.carry_paid`, `CarrierResponse.matching_closed`.
Campaigns 136, 44, 88. A derivation: no stake.

## 1. The closed forms (committed alone, before any number is taken)

Smallest piece first.

1. **The read lifts every slow node.** The beat's leak is `K_b = 1 - Π_s (1 - λ p_s)` over its fifteen hops
   (`CompoundKeep.Kb`), and the hops' leaks sum to `λ G / 3` (`CompoundKeep.xs_sum`). A compounded leak is at least the
   mean of its parts (`count_le`), so `K_b >= λ G / 45` (`Kb_ge`).
2. **Above the meeting scale.** Off the origin `G >= 3.5` (NODES-READ-1, N1, at the six nodes `(+-pi/3) e_a`; the
   closed form `G = sum_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]` gives `3.5` there). So at every strength
   `1/20 <= λ <= 1` each slow node's leak per frame, `K_b / 3`, is at least `λ 3.5 / 135`, above
   `M* / M_cell = 1.3529e16 / 1.0999e19 = 0.00123` (`slow_above_meeting`). The 35 slow nodes are heavy: their
   thresholds lie between the cell and `M*`, within `ln(135 / (3.5 λ))` e-folds of the cell.
3. **They drop out of the conversion.** Below its threshold a lifted node leaves a frozen constant `H_j` in the walk's
   coupling, and the same constant in the DR-bar coupling of the theory at `M*`, which is the walk's light theory.
   The difference of the two couplings at `M*` is `-(1/2 pi) Σ_light b_i c_i^DR` (`heavy_drop_out`): no slow node
   enters, as a species or as a threshold.
4. **`hol` holds them.** `carry_paid`'s `hol` fixes the act's coupling at every scale of `[M*, cell]`. At two scales
   below every threshold the light coefficients sum to zero and the light walk constants cancel the frozen ones
   (`light_sum_zero`). The frozen constants change the carrier's walk constant
   (`CarrierResponse.carrier_constant` gains `Σ H` on its right side) and leave the conversion alone.

So the conversion at `M*` is `CarrierResponse`'s, unchanged:

    1/alpha_U^DR(M*) = 8 pi - (C_A / 2 pi) [ -(11/3) c_V^DR + (8/3) c_f^DR + c_s^DR ]  =  8 pi - 8/pi   (SO(10))

The statement it rests on, as before: the act's chance at `M*`, at one loop, is the static electric response of the
species light at `M*` (the origin's cone: words, partners, carrier, gauginos). The 35 slow nodes are not among them.

Lean: `SlowNodes.lean`, zero errors.

## 2. The window's edges as DR-bar starts (fixed before the number)

From the runs held (HALF-1's common-scale root; `matching_carrier_runs/SCHEMES.txt`; HALF-1's look-elsewhere table),
`1/alpha_U(M*)` against `ln m_E`, linear between neighbouring runs:

- **lower edge `832.79` GeV: start `25.1559`**, between `8 pi` (`796.62` GeV) and `101/4` (`997.9`), and the same to
  `1e-5` between `8 pi` and `25.2654` (`1027.88`);
- **upper edge `2764.39` GeV: start `25.7797`**, the slope `0.51992` per e-fold from `25.2654` (`1027.88`) and
  `25.3449` (`1197.88`), carried `0.836` e-fold past the highest run.

A start below `25.1559` puts the common-scale partners below the window; between the two, inside it; above `25.7797`,
above it.

## 3. The run's answer

At the start the closed form gives, `8 pi - 8/pi = 22.5863` (`CarrierResponse.coupling_dr`), `2.570` under the lower
edge's `25.1559`: below the window. The engine (`matching_scale --schemes`, instrument `430049a6`, through the
scheduler), made twice: `matching_carrier_runs/SLOW_NODES_READ.txt` and `SLOW_NODES_READ_again.txt`, bytes equal, and
equal to `SCHEMES.txt`: **no root on `[300, 5000]` GeV at one common scale; no root on SPLIT-1's grid (67 Ok, 30
Err).**

Lean: `SlowNodes.lean`, 6 theorems, zero errors, no `sorry`, no `axiom`. Plant: `slow_above_meeting` at `λ >= 1/50`
(where `λ 3.5 / 135 = 0.00052` lies under `0.00123`), namespace renamed, refused (exit status `1`).

## 4. Proposed owed clause (for the gauge-couplings row)

The carry of `1 / alpha_U = 8 pi` to the meeting scale is derived; the beat's 35 slow nodes are lifted by the read
above the meeting scale and drop out of its conversion (`SlowNodes.lean`). Owed: the act's chance at one loop in the
light theory at `M*`, against the engine's DR-bar coupling; at the static electric response it is `8 pi - 8/pi`, where
`alpha_em` sets no partner scale (136).

## Prior art and convergent findings

`PRIOR_ART.md` read: C70; the lattice-matching and static-potential credits in `CARRIER_RESPONSE.md`; NODES-READ-1
records `G` as Wilson's term. Searched (generic terms, `CARRIER_RESPONSE.md`): matching a lattice bare coupling to
MS-bar as a sum of fermion and gluon finite parts. Opened: Adams, arXiv:hep-lat/0602023, Phys. Rev. D 78, 014512
(2008), the fermions' share of the one-loop constant between a lattice coupling and MS-bar from one integral over the
zone. Relation: **close relative**. The doublers of a lattice fermion lifted to the cutoff by a Wilson-type term and
entering the lattice-to-MS-bar constant as part of the lattice side is the standard lattice result (the same
decomposition); here the lifted nodes' constants are fixed by the whole and cancel against the act's coupling at
`M*`. Decoupling of heavy species from the light theory's coupling: the standard one-loop matching across thresholds
(not opened here; no credit taken).
