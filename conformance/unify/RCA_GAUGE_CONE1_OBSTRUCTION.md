# Why the six-component field cannot open the required gap

With the fifteen travels fixed, **every continuous six-component pulse
schedule of total operator angle at most `pi/4` has a zero inside `|k| < 1/4`**.
Changing the pulse axes, copy mixing or timing within that budget cannot
produce the everywhere-gapped sea proposed after RCA-GAUGE-CONE-1. This is
a statement about three copies of the same two-component walk. It neither
rules out a collective pole in a gapless sea nor equates two pole speeds.

## Exact identities for the shipped kernel

In the equal-copy sector the cyclic copy permutation is the identity.
Both Givens layers there rotate spin about y, through a combined angle
`(pi/24)(-1/3 + 1/4) = -pi/288` per encounter. On the y axis the beat is
`exp[-i (6 k_y - pi/48) sigma_y]`. Thus there are two zero modes at
`k_y = pi/288`. Near the origin the squared positive energy has derivative
`-pi/4` in y, contradicting the frozen massive rest expansion. This does
not say the other copy sectors commute with y travel.

At `k_x = pi/2, k_z = 0` each weight-one x hop reverses the sign of
`sigma_y` under conjugation. In the travel interaction picture the six
PAIR_B rotations therefore have signs `--++-+` and cancel. At `k_y=0`
the three free frames each give `-I`; at `k_y=pi/2` each gives `+I` by
the palindrome. The equal-copy pair lies exactly on the pi and zero cuts,
respectively. Counting signs at machine precision cannot resolve occupations.

Replay `node conformance/unify/rca_gauge_cone1/nodes.mjs` from the root.
Under `RCA_GAUGE_CONE1_NODE_CHECK.md` (`3c4ca822`), `nodes.out` records
`IDENTITIES-VERIFIED`: worst component error `9.512e-15` on 24 waves,
least missing-layer residual `0.11263544` on eight plants.

## Bound for arbitrary pulse axes

Use the Euclidean momentum norm and operator norm on matrices. The travel
is the staked Pauli walk tensored with `I_3`. Insert unitaries `exp(-i H_j(k))`
with continuous Hermitian generators on the closed ball and pointwise
`sum_j ||H_j|| <= pi/4`. The shipped two layers cost at most
`6(pi/24)(1/3 + 1/4) = 7 pi/48`. The argument also covers noncommuting
spin-copy layers with the stated total bound.

Measure unitary path length by integrating `||U' U†||`. Multiplication by
fixed unitaries preserves length. For skew-Hermitian A,B the path
`exp((1-t)(A+B)) exp(tA) exp(tB)` joins the combined exponential to the
split pair. Its speed is `||exp(tA) B exp(-tA) - B|| <= t ||[A,B]||`
by differentiation. Thus splitting costs at most `||[A,B]||/2`.
Splitting into `exp(A/2) exp(B) exp(A/2)` costs the same bound: peel
off the left half, then the right half, paying a quarter commutator each.

For a frame in axis order a,b,c take `A=-2i k_a sigma_a`, and similarly
B,C. Split A around B+C, then B around C. The Pauli commutator gives cost

    4 |k_a| sqrt(k_b² + k_c²) + 4 |k_b k_c|
    <= 4 u v + 2 v² <= (1 + sqrt(5)) |k|²,

where `u=|k_a|`, `v²=k_b²+k_c²`; the last constant is the largest eigenvalue
of `[[0,2],[2,2]]`. Apply this to all three frames (`StraightLine.beat_list`),
then turn on the pulses one at a time. From `exp(-6i k.sigma) tensor I_3`
to the full beat the continuous deformation has length at most

    3 (1 + sqrt(5))/16 + pi/4 < 1.393.

On `|k|=1/4` the initial phases are `±1.5`. Neither cut can be reached:
if a deformed unitary had a unit eigenvector v at `+1` or `-1`, its path
acting on v would join the initial image to `±v` on the real unit sphere.
Their spherical distance is `1.5` or `pi-1.5`, since the real part of the
initial expectation is `cos(1.5)`. Both exceed the path length. The same
argument excludes `-1` throughout the ball (`pi-6|k| >= pi-1.5`).

## Why a zero must remain

The negative-quasienergy projector on the boundary varies continuously
through this deformation. Initially it is three copies of the negative
Pauli eigenline. In polar angles one north section is
`(-exp(-i phi) sin(theta/2), cos(theta/2))`; multiply by `exp(i phi)` for
a south section. The determinant transition function of the three copies
has winding of magnitude **3**. This integer is invariant under the gapped
boundary homotopy (the usual Weyl-node Chern number). If zero were also
absent throughout the ball, the negative projector would extend over the
contractible ball, giving a trivial bundle and winding **0**, a contradiction.

The finite-density question therefore needs a derivation beyond rotating
these six components. For a gapped carrier, derive from the encounter which
additional states cancel the boundary winding or which hypothesis of the
bound changes. For a nodal carrier, derive the occupation and response at
the cuts. In either case C4–C6 require an independently identified charged
pole and a dynamical transverse pole on the same state. Spatial isotropy
alone permits independent positive coefficients for the two speeds.
