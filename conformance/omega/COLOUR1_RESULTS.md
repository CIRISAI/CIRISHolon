# COLOUR-1 results: colour as which frame comes before the read

Stake `COLOUR1_STAKE.md` (frozen after one adversarial review, committed alone). Instrument
`engine/crates/holon-closure/examples/colour1.rs`; full output `COLOUR1_RUN.txt`. Run 2026-12-02.

**Branch B5: K0 to K4 hold and both plants fail as they must. With colour read as the turn of
the beat, charge does not depend on colour while the three axes are alike; a drive on one axis
parts the colours; and a set with one of each colour keeps its charge under that drive.**

| | staked | got |
|---|---|---|
| K1, colours agree, undriven and under the even drive | `1e-9` | `8.2e-13`, `1.2e-12` |
| K2, largest `|z_c|`; largest difference between colours | above `0.0007` | `0.003690`; `0.005519` |
| K3, `|z_1 + z_2 + z_3|` over the largest | below `0.15` | `0.0090` |
| K3, proton with one of each colour, largest shift | below `0.0001` | `0.000032` |
| K3, three quarks of one colour, largest shift | above `0.002` | `0.010960` |
| K4, the same sum for two frames before the read | below `0.15` | `0.0095` |
| plant (i), the read turned, not the beat | K1 must fail | `2.0` |
| plant (ii), the drive turned with the beat | K2 must fail | `2.2e-12` |

Under the swinging drive on axis 1 (strength `0.05`, four cycles) the three colours' one-frame
shares shift by `z = (+0.001757, -0.000508)`, `(-0.003544, +0.001027)`, `(+0.001757, -0.000508)`: two colours
alike and the third at `-2` times them. A proton with one quark of each colour moves by `0.00003`,
340 times less than three quarks of one colour.

What it rests on: the three axes being alike and the response being linear (DIAL-1's even
drive, reached here by a second route). The run does not derive SU(3), gluons or confinement, and
it does not say why only one-of-each sets are seen. The colours here are three turns of the
beat, a reinterpretation of campaign 90's count of three.
