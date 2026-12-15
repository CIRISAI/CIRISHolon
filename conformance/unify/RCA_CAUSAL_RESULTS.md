# Causal box and collective source controls

At L=24, order three took 0.195 s and 48.375 MiB of kernel memory
instead of 6.978 s and 2212.44 MiB in the earlier parity replay. These
are single four-worker runs. Direct checks of all nine components at two
and three labels on L=18,24 agreed with both L=14 and L=12 reweighting
within 2.85e-14. Omitting the reweighting lost at least 0.0389.

| L | N | one-beat side | omitted mass | 1e-6 truncation gate |
|---:|---:|---:|---:|---|
|6|3|6|0|pass|
|12|24|12|0.561903|NOT-READ|
|18|81|12|0.572587|NOT-READ|
|24|192|12|0.575047|NOT-READ|

## Why the box folds

Measure the tagged spin at one final site and sum by translation. Work
backwards on the local modes (vacuum or spin for each label at a site,
restricted globally to one particle per label). A collision is on-site:
even an indirect chain can change the label carrying influence but cannot
extend the support at that step. A conditional shift pulls the mode back
to the two directed predecessors. PAIR_B mask 0x318c first fires after
X1 Y1 Z2. Before that the product remains spatially constant even with a
uniform tagged source. Remaining path lengths after that prefix are
6t−1,6t−1,6t−2. At fixed parity the support therefore fits in
6t × 6t × (6t−1) sites. The original L=14 control allowed one extra site;
the implemented side is min(L,12t). No two distinct predecessors inside
the backward support are identified on that box.

Embed that smaller parity cube around the chosen output. Tracing out its
complement makes each spectator an independent vacuum or a **coherent**
uniform wave on the cube. No position inside the cube is measured. The
tag must be present; its volume fraction cancels against the ratio of final
site counts. The smaller torus has the same backwards circuit on the
support, so its global spin expectation gives the normalized local answer.
Thinning by parity and then volume gives p=(kernelL/L)^3/8.
`ClusterResponse.thinning` proves the composition of those averages; the
support argument above is separate. The same identity holds for uniform
source derivatives since the probabilities are source independent.
This does not compress an arbitrary nonuniform source. At L=24 even the
term 144 Pr[Bin(191,1/64) ≥ order] alone requires order 18 for 1e-6.

## Two response channels

`engine/kernel/channels.mjs` contracts an added up-spin plane wave after
evolution with the independently evolved background. The plane wave is
factored out as a tagged source −k. At L=4 with two background labels the
free phase exp(−6ikt) at twist 0.17 agreed through two beats to 7.09e-14.
The interacting k=0 return at one beat was 0.9994601 + 0.0027178i.

For the same aligned background apply a unit link source s cos(2πx_b/L)
along a perpendicular axis a to every label. The SIMD jet differentiates
the full ordered evolution including the second derivative of each shift.
At L=4 the wave has integral values; the overlap with the unsourced state
has Fourier degree ≤12 in s. Independent 25-point differentiation of the
pair kernel agreed on three cyclic probes to 1.04e-12. The norm Hessian
was below 7.11e-15; dropping the tangent product loses over 7.99. A periodic
gradient matched endpoint conjugation to 7.76e-18; one missing link lost
0.00244. The inverse Hessian test caught a non-Boolean spin mask during
development; the corrected kernel reverses to 1.42e-15.

The aligned background survival 0.9994674679 excludes a stationary pure
state here. These are finite-time returns, not physical pole energies.
`ContactEndToEnd.independent_stiffness` proves that if independent positive
electric and magnetic terms are allowed, any positive squared speed is
compatible with fixed matter contributions. The dynamical action must
therefore be derived or those terms excluded before applying `cone_iff_cross`.

## Global mode diagnostic (exploratory)

Inside one parity class let V=(L/2)^3. At zero source the aligned spin
product is symmetric at each occupied site. The singlet term vanishes and
the remaining phase is diagonal in the contact-axis basis. For two distinct
tag positions x,y, spectator-spectator phases cancel on tracing. A spectator
at x or y gives opposite phases ±θQ times the product of the two spin signs.
These alternatives have equal weight, giving the same cosine for either
spin sign. Diagonal positions retain unit weight. Thus the first-pulse
fraction outside the spatially uniform mode, keeping both spin states, is

`(1−1/V) [1−(1+2p(cos(θQ)−1)/V)^(N−1)]`,

where p=1 in a common class and 1/8 for the full population. At L=24,
N=192 it is 0.00002628503, or 0.005046725 labels in expectation. The
three direct checks agree within 6.5e-15. At L=12 with three same-class
labels the measured losses after one and two beats are 0.000235063 and
0.000570154. The first-pulse formula does not iterate.

Identical spectator travel and simultaneous symmetric contact commute with
spectator permutations. Keep the tag separate and store spectators by mode
occupations. At a spectator-only site doubled spin J=n, so the contact
phase uses Q(M²−n)/2; at the tag include J=n±1 for n≥1. Free travel preserves
the spatially uniform subspace. A candidate recursion keeps its occupation
exact and resolves nonuniform excitations in total-momentum blocks. It
needs a bound on discarded amplitudes at every pulse including their return
and both derivatives. Mean depletion is not that bound.

## Replay

`engine/kernel/build_relational_simd.sh --walkers` produces 15,279 bytes,
SHA-256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583`.
From `conformance/unify/rca_gauge_cone1` run `node run.mjs clusters`,
`node run.mjs channels --bench` (direct L=24 comparison uses 2560 MiB
budget), `node uniform.mjs`. Records: [boxes](rca_gauge_cone1/causal.out),
[channels](rca_gauge_cone1/channels.out), [uniform](rca_gauge_cone1/uniform.out).
