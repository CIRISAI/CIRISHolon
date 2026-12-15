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

## 3. The number

From the record's constants (the regime: the origin cone, the ball regulator, one zone remainder common to every field;
DR-bar at one loop, SO(10), `C_A = 8`):

- the walk: `c_f = ln 2`, `c_s = 1 + ln 2` (`partner_scale/ORIGIN_CONSTANTS.txt`, G-BALL);
- DR-bar: `c_f^DR = 5/6`, `c_s^DR = 4/3`, `c_V^DR = 14/33` (`MATCHING_CARRIER_RESULTS.md`).

| quantity | value | theorem |
|---|---|---|
| the carrier's walk constant `c_V` | `ln 2 + 3/11 = 0.965874` | `carrier_value` |
| `kappa_f - kappa_V`, `kappa_s - kappa_V`, `kappa_s - kappa_f` | `-15/22`, `-2/11`, `1/2` | `kappa_differences` |
| DR-bar's summed constant per `C_A` | `2` | `dr_bracket` |
| **`Delta(1/alpha_U)` at `M*`** | **`-8/pi = -2.54648`** | `matching_so10` |
| `1/alpha_U^DR(M*) = 8 pi - 8/pi` | `22.5863` | `coupling_dr` |

`-8/pi` lies between the lane's two forms, `-4/pi` (the carrier with the word's form) and `-56/(3 pi)` (the selectron's).
The lane's `kappa_s - kappa_f = 1/2` holds; the carrier's own constant is now the act's.

Handed to the spectrum lane (`pay-higgs-instrument`) to run with `1/alpha_U = 8 pi - 8/pi` at `M*`, HALF-1's common
scale and SPLIT-SPECTRUM-1's root. Not run here.

**The read** (the lane's SPLIT-SPECTRUM-2 amendment 1, line E-D, `1f407392`, `bef7f457` on `unify/split-spectrum-2`;
gates green, made twice with equal bytes): NO-ROOT. On SPLIT-1's grid (67 Ok, 30 Err) `1/alpha_em(M_Z) - 127.951` runs
`-6.34` to `-9.22`; at one common scale no root on `[300, 5000]` GeV. At `1/alpha_U^DR(M*) = 22.5863` no partner
scale gives the measured `alpha_em`.

## 4. The record behind each step

| step | premise | kind |
|---|---|---|
| the cell's coupling is the one-hop vertex | `ForceWhole.chance_exact`, `chain_first_order` | theorem on the record; holonomics ruled 2026-12-13 |
| the same coupling at `M*` | `GaugeCarryPaid.carry_paid` | theorem on the record |
| the walk's polarisation `(b_i / 2 pi)(L + c_i)` | `MATCHING_AT_THE_CELL.md` section 2 | the lane's definition |
| `c_f`, `c_s` | `ORIGIN_CONSTANTS.txt`, G-BALL `1e-8` | run |
| `c^DR` | static potential's `a_1`; Martin and Vaughn's DR-bar shift; the lane's scalar | from sources, as the lane opened them |

Lean: `CarrierResponse.lean`, 11 theorems, zero errors, no `sorry`, no `axiom`. Plant: `carrier_constant` with `/ 12`
in place of `/ 11`, namespace renamed, refused (exit status `1`).

## Prior art and convergent findings

`PRIOR_ART.md` read for each result: C70 (Terazawa, Chikashige and Akama) and the matching method credited in
`MATCHING_CARRIER_RESULTS.md`; no row for a carrier response fixed by the whole. Searched in generic terms: the
static-potential coupling scheme and its relation to MS-bar; induced gauge theory with no gauge kinetic term; matching a
lattice bare coupling to MS-bar as a sum of fermion and gluon finite parts. Each source below was opened (arXiv
abstract).

| result here | match | what they showed | relation |
|---|---|---|---|
| the walk's coupling has no polarisation from its reference, so the matching is DR-bar's own finite part of a static response (`matching_closed`) | Schroder, "The Two-Loop Static Potential", arXiv:hep-ph/9909520, Nucl. Phys. Proc. Suppl. 86, 525 (2000) | the static potential computed to two loops; the coupling defined by it carries `a_1 = (31/9) C_A - (20/9) T_F n_f` against MS-bar | **Convergent finding** on the form: a coupling defined by a static response converts to MS-bar by the static response's own finite part; credited |
| the carrier carried by the matter's loops (`carrier_carried`) | Terazawa, Chikashige and Akama, Phys. Rev. D 15, 480 (1977) (`PRIOR_ART.md` C70) | gauge couplings induced by the matter's loops, the carrier composite | **Convergent finding**, already credited; confirmed in `GAUGE_CARRY_PAID.md` |
| the same | Akama and Hattori, "Compositeness Condition for Dynamically Induced Gauge Theories", arXiv:hep-ph/9607331, Phys. Lett. B 392, 383 (1997) | the compositeness condition for the induced gauge boson holds beyond one loop | **Close relative**: the carrier's coupling fixed by the matter, at the next order |
| the same | Suzuki, "Composite gauge-bosons made of fermions", arXiv:1603.07670, Phys. Rev. D 94, 025010 (2016) | Abelian and non-Abelian gauge theories of fermions alone; massless spin-one bound states with the correct gauge coupling at leading `1/N` | **Close relative**: the non-Abelian carrier and its coupling from matter alone |
| the same | Kazakov, "D-dimensional Induced Gauge Theory as a Solvable Matrix Model", arXiv:hep-th/9212036 (1993) | a lattice gauge theory with no gauge kinetic term, its gauge terms induced by matter loops | **Close relative** on a lattice |
| the matching as a sum of field-by-field finite parts (`matching_lane_form`) | Adams, "Relation between bare lattice coupling and MSbar coupling at one loop with general lattice fermions", arXiv:hep-lat/0602023, Phys. Rev. D 78, 014512 (2008) | the fermions' share of the one-loop constant between a lattice coupling and MS-bar from one integral | **Close relative**: the same decomposition; here the carrier's share is fixed by the whole instead of a lattice action |

What the searches leave as ours: the carrier's walk constant fixed by the whole as `(8 c_f + 3 c_s)/11`, the walk's
polarisation zero at every scale. No match was found.

Proposed `PRIOR_ART.md` rows (not entered):

| C | ours | theirs | relation |
|---|---|---|---|
| new | the matching at `M*` as DR-bar's own summed static constant, `-8/pi` for SO(10) (`CarrierResponse.lean`, `conformance/unify/CARRIER_RESPONSE.md`) | Schroder, hep-ph/9909520 (the static potential's coupling and its `a_1` against MS-bar) | CONVERGENT FINDING on the form |
| new | the carrier's response carried by the matter's loops (`CarrierResponse.carrier_carried`) | Akama and Hattori, hep-ph/9607331; Suzuki, 1603.07670; Kazakov, hep-th/9212036; Adams, hep-lat/0602023 | CLOSE RELATIVES: induced gauge theory; field-by-field lattice matching |
