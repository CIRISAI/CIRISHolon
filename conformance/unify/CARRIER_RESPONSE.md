# CARRIER-RESPONSE: the gauge carrier's static electric constant on the walk, from the act

witness: `CIRISHolon.CarrierResponse.no_polarisation` (`lean/CIRISHolon/CarrierResponse.lean`). Spine:
`ForceWhole.chance_exact`, `ForceWholeJoin.chain_first_order`, `GaugeCarryPaid.carry_paid`. Campaigns 136, 130, 88.
Convention: the spectrum lane's (`MATCHING_AT_THE_CELL.md`, `MATCHING_CARRIER_OBJECT.md`), used as written. A
derivation: no stake, no read.

## 1. What the cell's `8 pi` is a coupling of

- **The act on one hop.** A hop's turn by `theta t` takes a word with chance `(1 - n_a^2) sin^2(theta t / 2)`
  (`ForceWhole.chance_exact`); its first-order coefficient per `t^2` is the coupling `g`, and the whole on the sixteen
  makes it `1/2`, `1 / alpha_U = 8 pi` (`chain_first_order`, holonomics ruled 2026-12-13). One hop holds no closed
  path: **the cell's `8 pi` is the vertex, with no loop on it.**
- **The carrier on the walk.** The record's carrier is the phase on the words' hops (`LinkRead.dress`, a site
  function, pure gauge: `ForceWholeJoin.link_is_pure_gauge`). It has no hop and no vertex of its own on the record.
- **The same coupling at every scale.** `GaugeCarryPaid.carry_paid`: from the cell down to `M*` the act's coupling is
  `1/2` at every scale. The coupling at a scale is the act there, with every loop between the cell and that scale on it.

## 2. The closed form (committed alone, before any number is compared)

In the convention, each field moves the walk's coupling from the cell (`L = ln(mu a) = 0`) by `(b_i / 2 pi)(L + c_i)`.
The act gives two equalities: at the cell the coupling is the vertex (`L = 0`), and at `M*` (`L = -6.70`) it is the
same. So the walk's polarisation is zero at two distinct scales, and

1. `sum_i b_i = 0` and `sum_i b_i c_i = 0` (`no_polarisation`).
2. Grouped per `C_A` (carrier `-11/3` at `c_V`, fermions `8/3` at `c_f`, scalars `1` at `c_s`; sum zero,
   `grouping_sums_zero`), the second equality is

       c_V = (8 c_f + 3 c_s) / 11          (carrier_constant)

   **The carrier's walk response is carried by the words' and partners' loops:** its log coefficient and constant
   cancel theirs at every scale (`carrier_carried`). It has no form of its own; the whole fixes it.
3. With it the matching is

       Delta = -(C_A / 2 pi) [ -(11/3) c_V^DR + (8/3) c_f^DR + c_s^DR ]          (matching_closed)

   The walk's constants drop out, and so does every shift common to all fields. In the lane's variables,
   `kappa_V = (8 c_f + 3 c_s)/11 - c_V^DR`, and the lane's `(C_A / 2 pi)[(8/3)(kappa_f - kappa_V) + (kappa_s - kappa_V)]`
   is the same sum (`matching_lane_form`).

Lean: `CarrierResponse.lean`, zero errors.
