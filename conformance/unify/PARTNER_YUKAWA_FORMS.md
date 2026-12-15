# PARTNER-SPEED-1, item 6: the four placements of the Yukawa step on the beat, in closed form (committed alone, before any number)

Method: RESIDUE2 1a and RESIDUE3 section 2 (`lorentz3c_runs/geometry/`), the gauge loop's local form at the origin on
region F. Time is counted in beats (Route R's `Z = e^{-kappa mu}`, `x = kappa mu`); the selectron's phase a beat is
`Om = 3|l - p|`, the photino's `3|l|`, `rho = 3(|l| + |l - p|)`.

**The local form of the Yukawa loop.** LORENTZ2's loop (`lorentz2::sigma_y_loop`, the vertex after the frame, the
contact), at the origin in the Ward limit: `Sigma_Y,loc = -2 V2 [ (1 - lhat.sigma)/2 c_u + (1 + lhat.sigma)/2 c_l ]`,
`c_u,l = N_phi / (-x +- i rho)`, `N_phi` the selectron's normalisation, `V2` the square of the block-summed Yukawa vertex.
Its identity part is `2 V2 N_phi x / (x^2 + rho^2)`, its sigma part `-2 i V2 N_phi rho lhat.sigma / (x^2 + rho^2)`.

**The four placements.** The photino is a fermion line, of unit residue in frames or in beats, so its time does not
scale the loop; the two choices that do are the Yukawa step's count in a beat and the time the selectron, the loop's
boson, is counted in:

| placement | `V2` | `N_phi` | `2 V2 N_phi` against Route R's gauge loop `9 / |l|` at `p = 0` | factor (smallest = 1) | coefficient of `ln[kappa^2/(xi^2 + (3p)^2)]`, units `1/(16 pi^2)` |
|---|---|---|---|---|---|
| step once a beat, selectron in beats | `1` | `1/(2 Om)` | `1 / (3|l|)` | `1` | `1/27` |
| step once a beat, selectron in frames | `1` | `3/(2 Om)` | `1 / |l|` | `3` | `1/9` |
| step in each frame, selectron in beats | `9` | `1/(2 Om)` | `3 / |l|` | `9` | `1/3` |
| step in each frame, selectron in frames | `9` | `3/(2 Om)` | `9 / |l|` | `27` | `1` |

(`V2 = 9` is the block sum of three frame vertices, as Route R's `Phi = -3i`; the selectron counted in frames carries
`1/(2 sin(Om/3))`, its beat phase spread over the beat's three frames, as Route R's photon carries `1/(4 sin(w_B/6))`.)

**The two targets (the bar: equal as closed forms).**
(a) Route R's gauge loop on the beat: `C_0 = 2/3 + ln[kappa^2/(xi^2 + (3p)^2)]`, coefficient `1` (RESIDUE3 section 2),
under LORENTZ2's equality, section 3: "In Feynman gauge in the continuum, `Sigma_Y = Sigma_gauge` for a Weyl fermion
(same integral, same sign, both reduce the residue)", read in LORENTZ2's regime (single frame, Feynman gauge, the
vertex after the frame; G-IR(i) measured the Yukawa loop's logarithm at `0.01274` against `1/(8 pi^2) = 0.01267`).
(b) LORENTZ2's single-frame Yukawa loop carried to three frames: a frame's `x/(om (x^2 + rho_f^2))` with `om = |l - p|`,
`rho_f = |l| + |l - p|`, summed over the beat's three frames and written in beat quantities (`x_b = 3x`, `Om = 3 om`,
`rho = 3 rho_f`) is `27 x_b / (Om (x_b^2 + rho^2))`: the factor `27`, coefficient `1`.
