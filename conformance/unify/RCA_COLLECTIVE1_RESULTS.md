# RCA-COLLECTIVE-1 — uniform occupation and excitation return

The digest below is the `ab3edb0a` replay. [Pair return](RCA_PAIR_RETURN1_RESULTS.md)
adds a SIMD travel-block export, with the new digest and transfer-depth profile.

The full symmetric-spectator calculation reproduced the labelled SIMD
reference through six walkers with maximum error `3.41e-13` across the nine
tagged components. At L=24 the 20 conditional populations leave probability
`3.577e-11` outside the calculation. Excitation rank one fails the `1e-6`
gate. [Controls](RCA_COLLECTIVE1_CHECK.md) · [output](rca_gauge_cone1/collective.out).

```sh
engine/kernel/build_relational_simd.sh --collective
node conformance/unify/rca_gauge_cone1/run.mjs collective --bench
```

The standalone [SIMD WAT](../../engine/kernel/src_collective_simd/collective.wat)
builds to 1,236 bytes, SHA-256
`6b0f028036d246aaef926c59629ab04d4a71f83ceceabd02c93e2a61ff91a289`.
It imports shared memory only. The [host](../../engine/kernel/collective.mjs)
enumerates occupations, compiles sparse maps, sets the polynomial degree,
reduces spin and evaluates the bounds. The WASM executes the two contact
contractions, travel and differentiated link insertions. [Workers](../../engine/kernel/collective_boxes.mjs)
divide the independent population jobs and reuse the causal cube for
different target volumes. Each job owns its memory. Reduction order is
fixed; one and three workers agreed exactly on the complete L=6 case.

## Fold and recursion

For the homogeneous labelled product every spectator permutation fixes the
initial state and commutes with each step: travel is identical on every
spectator, contacts are simultaneous pair sums, the source marks only the
tag or is common to all. Use the normalized sum over the orbit of each
spectator configuration. Moving one spectator from mode a to b has weight
`sqrt(n_a (n_b+1))` for distinct modes. This is a quotient of the labelled
calculation on this state; it does not impose new particle statistics.

In a parity cube of V sites an occupation lists two uniform spin counts and
a multiset of r nonzero (momentum, spin) modes. Total momentum fixes the
tag momentum. With n spectators the dimension through rank R is
`2 sum_{r=0..min(n,R)} (n-r+1) choose(2(V-1)+r-1,r)` for V>1.
Free shifts rotate spin without changing momentum. For repeated modes the
host expands each creation operator in the rotated basis, including the
square roots of the output and input multiplicities. The tag stays distinct.

Spin is quantized along the contact axis. At coincidence the spectator pair
spin is symmetric, so its singlet term vanishes. Removing two ordered
spectators gives a channel labelled by residual occupations, total pair
momentum and spins. Multiply by `Q s1 s2/(2V)` for spin signs ±1. The 2
removes double counting. Removing one spectator for a tag contact gives
the residual occupation and two spins; the tag momentum is implicit. Its
spin matrix is `[(I−swap)/2 + Q σz⊗σz]/V`. Thus the projected generator is
`B† D B` with B the removal map. Summing across incident momenta before
restoring the pair avoids a dense matrix. Omitting tag exchange lost 8.338
in the two-beat three-walker test.

Exponentiate the projected generator, not a projected exponential. Use
Horner recursion with scale subdivisions so `x=|theta| || |B†D| |B| ||∞ / slices ≤ 1`.
The Hermitian spectral remainder per slice is at most `x^(d+1)/(d+1)!`
by the integral remainder on real eigenvalues. The norm product on the two
branches gives `expm1(2 pulses slices remainder)`. The kernel propagates
value, tangent and Hessian through the same maps. Arithmetic roundoff is
tested separately. The host refuses dimensions over 200,000 or more than
2,000,000 travel edges per table before table generation; the WASM arena
has a 1 GiB ceiling per job. Host storage is additional.

## Excitation bound

Let j count nonuniform spectators and m=n−j. Each pair term changes j by
at most two. Bound the `j→j+1` and `j→j+2` blocks in norm by

```
A_j = sqrt(m(j+1)) [(1+|Q|) sqrt(V−1) + j |Q| sqrt(V−2)] / V
B_j = sqrt(m(m−1)(j+1)(j+2)) |Q| sqrt(V−1) / (2V).
```

For a fixed set of labelled excited spectators, the pair contact in relative
momentum has entries `1/V` at fixed total momentum. A tag–uniform pair has
one incident mode and V−1 outgoing transfers. One excited spectator and one
uniform spectator have V−2 ways to leave both excited; there are j choices
of excited partner. Two uniform spectators can leave only as an opposite
pair, with V−1 transfers. For this last process each incoming set connects
to `choose(m,2)` supersets and each outgoing set to `choose(j+2,2)` subsets;
for one new label those counts are m and j+1. Cauchy–Schwarz gives the
square root of the product of the two counts. This bound uses the labelled
extension with the spectator singlet removed, which agrees on the symmetric
subspace. Distinct labelled sets are orthogonal. No classical probabilities
are assigned to paths.

Let `F_j(t)` bound the norm above or at level j from an initially uniform
state over total contact angle t. Set `F_0=1`, negative indices zero. Split
at j and use unitary propagation inside the upper block. Duhamel's formula
gives the majorant

```
F_j(t) = integral_0^t [(A_{j−1}+B_{j−1}) F_{j−1}(s) + B_{j−2} F_{j−2}(s)] ds.
```

The same bound holds with the evolution restricted to retained levels.
Join the forward and backward branches of the spin expectation at the
Pauli insertion. The insertion, travel, and normalized source derivatives
are contractions preserving j. On this path of length `2T=12 beats |theta|`,
apply Duhamel once between the full and the cut evolution. For every
crossing `i≤R<k` bound the integrand by `F_i(s) ||H_ki|| F_{R+1}(2T−s)`:
the incoming branch is cut and the return branch is full. The integral
of `s^a/a! (2T−s)^b/b!` is `(2T)^(a+b+1)/(a+b+1)!`. Cap the sum at two.
The product rule on the two branches costs `(12 beats)^d` for derivative
order d. These bounds concern the uniform tagged source only.

## Profile and decision

At `N/L³=1/72`, one beat, the [causal fold](RCA_CAUSAL_RESULTS.md) samples
the number of spectators from `Bin(N−1, (side/L)^3/8)`. Use the direct
weighted sum through 19 spectators (all for L=6) and charge the full
unsampled probability times the derivative norm. No extrapolation.

| L | N | rank | population tail | largest bound | decision |
|---:|---:|---:|---:|---:|---|
|6|3|2|0|2.81e-17|within truncation budget|
|12|24|1|1.05e-15|1.109|NOT-READ|
|18|81|1|9.72e-12|1.236|NOT-READ|
|24|192|1|3.58e-11|1.268|NOT-READ|

The largest rank-one job used 16,380 amplitudes and 28.4375 MiB of WASM
memory. Complete three-label L=12 used 187,056 amplitudes and 388.875 MiB;
the labelled reference is cheaper for that job. For six labels on L=4
the complete occupation state has 31,008 amplitudes vs 2,097,152 labelled.
The measured excitation masses at ranks one and two were 0.01521 and
0.03085. Keeping just single departures misses direct pair creation.

**Resource calculation only:** evaluating the bound without a state at
L=24 gives `2.619e-6` at rank seven and `3.322e-7` at rank eight, including
the population tail and excluding polynomial and arithmetic errors. Rank
eight at n=19 has 757,237,125,728,830,320 amplitudes. Materializing that
table is outside the kernel budget. The next reduction needs to contract
the opposite-momentum pair returns without enumerating their full product,
or bound those returns more tightly. No rank-eight response was taken.

## Added label and collective transverse link

Use complete full-momentum sectors, without the tagged causal thinning.
For the added-label return, contract against a second evolution with the
added label decoupled and stationary. For a link `s cos(2πx_b/L)` along
axis a perpendicular to b, a single derivative shifts total momentum by
`±2π/L`. Only those two tangent blocks can return to the zero-momentum
bra in the second derivative. For each sign, write `K=iwG` for that
insertion on all labels. Update `v_new=v_old+Ku` and subtract
`K†(v_old+v_new)` from the Hessian. This includes the same-hop term.

On the aligned two-label background, L=4, two beats, three cyclic axis
choices, agreement with `channels.mjs` was `5.90e-14` for addition at
twist 0.17 and `8.09e-15` for transverse overlap curvature. The one-beat
two-label transverse probe reached L=24 with norm Hessian `5.06e-12` or
less across all four boxes. The fixed-density rank-one batch across the
three large targets took 1.330 s with four workers; it measured tagged
spin, not these two-label links. The aligned background fails stationarity
in the [earlier check](RCA_CAUSAL_RESULTS.md). No electron or dynamical
transverse pole or common-speed residual is inferred from these returns.

## Proof scope

[CollectiveResponse.lean](../../lean/CIRISHolon/CollectiveResponse.lean)
checks normalized orbit sums, reversed ladder weights, the equal-row-sum
intertwining criterion, its lift to polynomial pulses, the incidence
factorization, Hermiticity and the vanishing of one isolated crossing.
The identification of the microscopic rows, analytic Duhamel bound and
floating-point implementation are given here and tested numerically;
they are not a Lean proof of the compiled kernel or of a common speed.
