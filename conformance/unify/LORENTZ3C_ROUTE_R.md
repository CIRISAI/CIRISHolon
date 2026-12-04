# LORENTZ-3C, route R read: the band price

2026-12-03. Stake `LORENTZ3C_STAKE.md` with amendments 1 to 3. This is the reading of route R
(amendment 3) and of the gates run so far. The regulator ladder on the GPU lane (arms N, K, V, F, the
plants, S11 and S12) is not yet run; the campaign's outcome is read when it is.

## The result

With light in its first band, the one-loop electron on the beat differs in speed from light by one
number, the same along the three axes, with no regulator in it:

**the band price, `X_F = 0.02051`** (per unit of the coupling, at the stake's readout point).

| resolution | points | `X_0` | `X_1` | `X_2` |
|---|---|---|---|---|
| level 2 | 11,400,000 | `0.0204695950` | `0.0204696000` | `0.0204695958` |
| level 3 | 60,450,624 | `0.0205132497` | `0.0205132448` | `0.0205132440` |

`X = -[(2 pi)^{-3} PV Int_F g d^3 l + 1 / (24 pi^2)]`; the PV integral is `-6.13551`, the origin's constant
`1 / (24 pi^2) = 0.0042217`, the volume of `F` `4.959683181`. One setting of `-0.02051` times the coupling
cancels it. The setting and the readout point are put in; the region is not.

Rounded: `0.0204696` and `0.0205132`. In the record's units (`LORENTZ3_STAKE.md`: `kappa = 4 pi^2 (c_e - c_gamma) / e^2`,
`c_e - c_gamma = kappa alpha / pi`, a positive shift a slower electron): `kappa = -4 pi^2 X_F = -0.810`, and
`c_e - c_gamma = -2.45e-3` at `alpha = 1/105` before the setting. The single frame's electron alone is
`kappa = -3.063` (`LORENTZ1_RESULTS.md`), and with its partners `-6.5584` (`LORENTZ2_RESULTS.md`).

## Why it is one number

- **Where a logarithm can come from.** The beat's 36 nodes are solved exactly (`geometry/NODES.md`). A
  logarithm needs the photon soft and the walk matrix at `-l` equal to `+1`: the origin and the six axis
  points `+-(2 pi / 3) e_a`, nowhere else in the zone.
- **The six axis points carry it.** Each gives `G_A = (4 sqrt 3 - 9)(9 ln 3 - 4) / 8 = -1.5247157` and
  `G_delta = -(0.1056761, 1.2657300, 1.8032305)` in units of `1 / (16 pi^2)`, cycled with the axis
  (`geometry/RESIDUE1.md`); the sphere gate CG6 measured `-1.52471` and `-(0.10568, 1.26572, 1.80322)`.
  The electron's cone there is three times as wide across as the photon's: the `ln 3`.
- **The origin carries none.** There the two cones are one cone and the vertices are the Ward limit:
  the local integrand is a pure quadrupole and its angular average is zero. What is left is the constant
  `(2/3 + ln[kappa^2 / (xi^2 + (3 p)^2)]) / (16 pi^2)`; the stake's readout `3, 1.8, 0.8` makes the logarithm zero.
- **The first band holds only the origin.** The photon's phase reaches the top of its band on the fold
  `s = 0`; the region inside it is fixed by the photon alone (`geometry/REGION.md`, found by two
  agents and a reviewer independently). The six points `+-(pi / 3) e_a` on its boundary are integrable.
  For the single frame's photon the same rule gives the zone, LORENTZ-1Q's cut.
- **The axes agree.** Moving the beat's last frame to the front conjugates the self-energy and adds a
  term whose three cycled copies cancel point by point (`geometry/RESIDUE3.md`).

## Gates

| gate | reading |
|---|---|
| CG5 the cell | 1,000,000 points, 0 disagreements; volume `8.191859062888`, `0.033025` of the zone |
| CG6 the sphere | `G_delta = 0` at the origin, the four off-axis points and the eight corners; pass |
| CG7 Ward | `1.3e-15` on the three lists; pass |
| CG7b reversal | A, B `1.67`; mirrored links `1.7e-15`: S4's bar is `N` (amendment 1) |
| CG9 soft points | `w_B(2 k_n) <= 6e-8`; `w_B >= 0.508` on the cube away from `0`; pass |
| RG2 route R's resolution | `e_R = 4.4e-5`, bar `5e-4`; pass |
| RG3 route R's axes | agree to `6e-9`; pass |
| route R's rule on test functions | volume and `1/(r^2 + 0.01)` to `1e-9`, a `1/d^2` peak on the boundary to `2e-6` relative between the top levels |

RG1 holds by construction: the evaluator calls the Rust referee itself, not a port.

## The ordinary ladder, at regulators off the stake

The same rule, the stake's own definitions of `A` and `B_j`, on `F`:

| `mu` | `delta_0` | `delta_1` | `delta_2` |
|---|---|---|---|
| `0.1` | `-0.01060189` | `-0.01138422` | `-0.01143817` |
| `0.05` | `-0.00063620` | `-0.00099908` | `-0.00102463` |
| `0.025` | `0.00710591` | `0.00698529` | `0.00697457` |
| `0.0125` | `0.01250153` | `0.01246734` | `0.01246342` |

A fit `X + a mu ln(1 / mu) + c mu` gives `X = 0.02049` from the first three and `0.02094` from the last three
(`0.0205` to `0.0209`),
with `a = -0.16`. Amendment 3's S12 wrote the coefficient as `+0.60`; it stands as staked and is read on
the lane's ladder.

## Records

`lorentz3c_runs/gates`, `route_r`, `geometry` (the agents' reports), `reviews` (four rounds),
`set_aside` (the agent's unrequested cell rows, amendment 1). Evaluator:
`engine/crates/holon-unify/examples/lorentz3c_formula.rs`; referee tool: `lorentz3c.rs`.

## The price as counts of the beat

In units of `1 / (16 pi^2)` the band price at the third resolution is `3.23932`. With the origin's
share `2/3` added back and divided by `ln 3`, the coefficient is `3.54911` at the second resolution and
`3.55538` at the third. `2^5 / 3^2 = 32/9 = 3.55556`. The reading is

    16 pi^2 X_F = (2^5 / 3^2) ln 3 - 2/3,    X_F = (16 ln 3 - 3) / (72 pi^2) = 0.0205144,

that is, a band integral of `-(16/9) pi ln 3 = -6.135808`. It stands or falls on the fourth resolution
(the integral between `-6.1360` and `-6.1356`) and on a walk with a different count of sub-steps,
whose price is to be written down from its counts before it is run. Where the number is made: `91.5 %`
of the integral in the layer `r > 1` where the band ends, `35 %` beside the six points where the fold
meets the axes; the integral gives `0.024736` and the origin's share takes `0.004222`.

**The fourth resolution (2026-12-03, `lorentz3c_runs/route_r/routeR_L4.txt`, 95,551,488 points).** The band
integral is `-6.1356495`, `-6.1356483`, `-6.1356481` on the three axes: inside `-6.1360` to `-6.1356`. The
price is `0.0205137979`, `0.0205137930`, `0.0205137922`, and the coefficient of `ln 3` is `3.555463`, against
`32/9 = 3.555556`: a gap of `9.3e-5`, down from `1.7e-4` at the third resolution and `6.4e-3` at the second.
This rule approaches the reading from above (`-6.12468`, `-6.13551`, `-6.13565`); the second instrument's own
integral approaches it from below (`-6.14191`, `-6.13887`, `-6.13734` at its three angular levels). The
reading's `-6.135808` lies between the two. The last step of this rule (`1.4e-4`) is smaller than what is
left (`1.6e-4`), so the fourth resolution passes the test set for it and does not yet pin the coefficient
to `1e-5`.

The mirrored-links image of the reversed beat (amendment 4, gate RG4) at the second resolution:
`0.0204695949`, `0.0204695953`, `0.0204696006`, the forward beat's three values with two axes exchanged,
to `5e-9` against a bar of `1e-7`. Met.
