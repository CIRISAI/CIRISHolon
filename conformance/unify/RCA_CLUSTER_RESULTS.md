# Tagged response at fixed density

This is the parity-only replay (`causal:false`). The [causal tier](RCA_CAUSAL_RESULTS.md)
gives the current digest, reduced box and source controls.

The linked calculation reproduces the full three-walker spin response
through two beats on `L=4` within `1.14e-13`. Third order runs on all four
boxes. At the illustrative density `N/L³=1/72` only `L=6` is within the
`1e-6` one-beat truncation budget. The larger boxes withhold the response.
This engineering profile is separate from the physical gauge-cone stake.

| L | Target N | Largest conditional kernel, MiB | Wall time, s | Probability beyond order 3 | One beat |
|---:|---:|---:|---:|---:|---|
| 6 | 3 | 14.56 | 0.104 | 0 | complete |
| 12 | 24 | 48.38 | 0.227 | 0.56190315 | NOT-READ |
| 18 | 81 | 405.31 | 1.396 | 0.99823529 | NOT-READ |
| 24 | 192 | 2212.44 | 6.978 | 0.9999999967 | NOT-READ |

One four-worker run per box including initialization and all three sectors,
not a timing of a full 192-walker tensor. Memory is the largest single
WASM allocation, excluding worker and host overhead. The bound measures
missing probability and extrapolation, not measured error. Its failure
does not establish a discrepancy between physical speeds.

## Reproduce

```sh
engine/kernel/build_relational_simd.sh --contact
engine/kernel/build_relational_simd.sh --walkers
node conformance/unify/rca_gauge_cone1/run.mjs clusters
node conformance/unify/rca_gauge_cone1/run.mjs clusters --bench
```

The second command with `--bench` enables the four-box profile with an
explicit 2560 MiB budget. The ordinary checks use the default 1024 MiB.
`kernel_walkers_simd.wasm` is 15,279 bytes; SHA-256
`f0929c725d8cc9f5462dfb01e6664aea7ca9fb8cf289e514ed596e6c9cd9d6f6`.
Node 20.20.2, wasm-tools 1.263.0. [Response checks](rca_gauge_cone1/clusters.out)
and [projector checks](rca_gauge_cone1/projector_check.out).

```js
import {cluster} from './engine/kernel/clusters.mjs';
const result = await cluster({L:6, populations:[2,3], order:3, beats:2,
  axis:0, workers:4, tolerance:1e-6});
const last = result.runs[1].series[1].orders.at(-1);
console.log(last.ok, last.estimate, last.bound);
```

## What is measured

The initial state is a homogeneous product of up spins. The walkers are
labelled and have the same contact charge. Coincident pairs use the
simultaneous sum from `ContactDensity.lean`. Apply a uniform phase
`exp(i w A sigma_a)` to the tagged walker on the selected axis. With
`jet:true` the nine outputs are the three components of its reduced Bloch
vector, then their first derivatives, then second derivatives with respect
to A. With `jet:false` return only the vector. These are not the transverse
vacuum polarization or an electron dispersion.

* **Translation.** Store `x_j - x_last` and normalize by the square root
  of the number of common translations. Moving the anchor shifts every
  relative digit with the opposite sign. This zero-total-momentum sector
  uses `2^r ((L/2)³)^(r-1)` amplitudes for r walkers in one parity class.
  At `L=24,r=3` this removes a further factor of 1,728. Lifting arbitrary
  amplitudes back to the absolute tensor on `L=4` gave `2.43e-17` error.
* **Analytic response.** After transporting all fields through a hop, add
  `i w sigma_a u` to the tangent and `2 i w sigma_a u' - w² u` to the
  second derivative, using the transported tangent before the update. The
  spin trace includes `2 Re <u'|sigma|u'>`. Dropping this term lost 72 in
  the free test. Richardson differences on all axes agreed to `3.30e-8`.
* **Connected terms.** Each spectator shares the tag's initial parity with
  probability `p=1/8`. Different classes never meet. They factor out under
  the partial trace; different initial parity assignments are orthogonal
  after a beat. By translation all eight common classes give the same
  response. If `f(m)` is the response with m same-class spectators, the
  answer is the binomial average over `m ~ Binomial(N-1,p)`. Equivalently
  sum `choose(N-1,k) p^k Δ^k f(0)`; order r includes k through r−1.
  This is a linked expansion of a tagged observable, not a stored many-body
  density matrix. Conditional evolutions are reused across populations.
* **Control.** Let S be the linked estimate, P the direct probability sum
  for sampled m, and T the remaining probability. The componentwise bound
  is `abs(S-P) + T B`. For derivative orders `d=0,1,2` take `B=(12t)^d`:
  the tag travels six units along the axis per beat, each differentiated
  travel contributes at most its weight in operator norm, and the trace has
  two state factors. `estimate` is null if any bound exceeds tolerance.
  This controls truncation in exact arithmetic; floating-point checks are
  separate. The observed held-out third contribution at `N=3,L=4` reached
  `0.002592` after one beat and `0.05108` after two. Free connected terms
  through order four were below `7.11e-15`.

## Exact first pulse and spectral replay

Before the first collision, homogeneous waves at zero source are unchanged.
The parallel spins are symmetric, so the singlet term kills this state.
Each other walker coincides with the tag with probability `1/L³`. The
interactions along n commute; tracing one spectator multiplies transverse
coherence by `z = cos(2 theta Q) + i sin(2 theta Q)/sqrt(3)` on coincidence.
Hence the all-population multiplier is `[1+(z-1)/L³]^(N-1)`. This agreed
with full tensors through five walkers to `2.23e-16`. At `N=192,L=24` the
first-pulse z-spin is `0.9999647898836601`. Subsequent motion entangles
spin and position; iterating the isolated multiplier would discard that.

`track` follows the tagged spin density projector by overlap and rejects
unresolved gaps or ties. Independently, `projectors.mjs` integrates the
interacting two-body resolvent around a contour using the 24-port solver.
On the known `L=2` triplets the rank-two branch followed across a charge
reversal had overlap 1 to rounding, while phase sorting gave `−5.89e-17`.
The eigen-equation residual was at most `1.72e-16`, and doubling quadrature
from 16 to 32 nodes changed entries by at most `3.03e-9`. A physical pole
search must independently establish an isolating contour and probe coverage.

[`ClusterResponse.lean`](../../lean/CIRISHolon/ClusterResponse.lean) proves
the finite-difference expansion, the weighted tail inequality and the
first-pulse binomial identity. The next control needed for larger boxes is
a bound on the influence of **connected encounters within the observation
time**: sharing parity alone is much more common than actually interacting.
