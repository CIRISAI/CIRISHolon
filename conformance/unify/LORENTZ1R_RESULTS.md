# LORENTZ-1R results: the logarithm in the electron's one-loop speed is a law of the vertex

Stake: `LORENTZ1R_STAKE.md`, frozen at `527badf0` after two adversarial reviews, before any blind list was
run. The scope of every blind image was committed at `46635165` before any of their coefficients was
computed. Records in `lorentz1r_runs/`. Tool: `engine/crates/holon-unify/examples/lorentz1r.rs`.

## The finding

On each image of the photon's momentum, the coefficient of `ln mu` in the electron's one-loop speed
shift along axis `j` is

`G_delta,j = 2 (1 - K_j)` in units of `1 / (16 pi^2)`,

where `K_j` is the strength of the photon's vertex on that axis and image as a fraction of the
derivative of the electron's step (out-vertex times in-vertex). With it, `G_A = 1 - sum_a K_a` and
`G_B,j = G_A - 2 (1 - K_j)`. The speed shift carries no logarithm on an image exactly where the vertex is
the derivative of the step.

**R1 MET.** The law was staked blind on six sub-step lists that had never been computed, and on `B_j` of
three equal frames: 56 images, 224 coefficients, every image in scope. Each coefficient agrees with the
law, computed from that image's own `K`, to `3.7e-7` of the unit against a bar of `2e-3`. The blind lists
are not copies of the seen ones: `control_list` has `K` of `1`, `4/9`, `1/9` and `0` on different axes of
different images, and coefficients such as `A = -5/9`, `B = (-7/3, -5/9, -5/3)`, each predicted.

**R4 MET.** At the seven other points of `{0, pi}^3`, on the single frame and beat P, every coefficient
is below `6.0e-3` at `s = 1e-3` (bar `1e-2`) and halves with `s`: no logarithm comes from them.

## What it says of the two lists that matter

| list | image | `K_0, K_1, K_2` | `G_delta` on axes 0, 1, 2 |
|---|---|---|---|
| single frame | unshifted, or shifted on axis 2 alone | `1, 1, 1` | `0, 0, 0` |
| single frame | shifted on axis 0 | `0, 1, 1` | `2, 0, 0` |
| single frame | shifted on axis 1 | `1, 0, 1` | `0, 2, 0` |
| single frame | shifted on axes 0 and 1 | `0, 0, 1` | `2, 2, 0` |
| beat P | unshifted | `1, 1, 1` | `0, 0, 0` |
| beat P | each of the seven shifted | `1/9, 1/9, 1/9` | `16/9, 16/9, 16/9` |

The beat makes the three directions alike on every image. It does not make the shifted images
harmless: with equal weight on all eight, the periodic zone, the speed shift on beat P runs as `14/9` of
the unit on every axis, and on the single frame as `1, 1, 0`, which is `LORENTZ1R_PREDICTION.md`'s last
row.

## The consequence, as staked in section 3

Every term of the logarithm is non-negative on these lists, so nothing cancels. The electron's speed
shift is free of the regulator if and only if the photon is read with no weight on the shifted images
at the point. The periodic zone is excluded. The readings that satisfy it include the photon limited to
its own cell zone (the centred cut), a cell photon interpolated linearly to the half-cell points, and a
photon on the half-cell links.

## Gates and plants

| | result |
|---|---|
| G0 the seen lists | PASS: 64 entries on the law to `3.6e-7`, every image in scope |
| G2 extrapolation | PASS: `2.7e-6`, `8.4e-6` (bar `2e-4`) |
| G3 the sphere | PASS: `5.2e-12`, `4.7e-12`, blind lists `9.6e-12` (bar `1e-6`) |
| G4 the regulator | PASS: `1.8e-7`, `3.3e-7` at `mu = 1e-8` (bar `2e-4`) |
| P1 a sub-step's vertex dropped from the strength | caught: the law off by `0.750`, as staked |
| P2 the contact term dropped | unchanged to `3.6e-7`, as staked |
| P3 the wrong law on the blind lists | MISSED by `1.00`, as it must be |

## What is next

The finite comparison. For each reading that gives the shifted images no weight, the electron's finite
speed shift on the beat against the photon's own, on all three axes. That is the test of the speed of
light on this frame, and it is its own stake.
