# RCA-PAIR-RETURN-1 — count transfers instead of excited labels

One transfer now keeps the opposite spectator pair as well as the tag–spectator
pair. At L=24 the largest tagged-response bound falls from 1.26806 at one
excited spectator to 0.123791 at one transfer. The `1e-6` gate remains red.
At three same-parity labels on L=12, one transfer uses 2,600 amplitudes
and 3.25 MiB of kernel memory; its actual maximum discrepancy is
`3.203e-6`. Two transfers recover the labelled result to `2.27e-14`.

[Controls](RCA_PAIR_RETURN1_CHECK.md) · [Run](rca_gauge_cone1/pair_return.out)
· [Graph and bound](../../engine/kernel/pair_depth.mjs)

```sh
engine/kernel/build_relational_simd.sh --collective
node conformance/unify/rca_gauge_cone1/run.mjs pairs --bench
```

## The fold

The [collective kernel](RCA_COLLECTIVE1_RESULTS.md) gains one export,
`travel_blocks`. The 1,430-byte WASM is pinned to SHA-256
`5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd`.
The host changes the basis and the error calculation. Label
a vertex by the sorted multiset of nonzero spectator momenta on the parity
cube. The tag carries the negative sum. Keep both uniform spin counts and
all symmetric spin assignments at each occupied momentum. A free step or
uniform tagged derivative leaves the vertex fixed.

Start with no nonzero momenta. One generator action can replace a spectator
momentum `a` by `a+k` and let the tag absorb `−k`, or replace `(a,b)` by
`(a+k,b−k)`. Enumerate by breadth-first search, retaining each multiset once.
The depth is the minimum number of transfers, not a cap on how often the
state can revisit a vertex. The kernel exponentiates the projected generator
and keeps all returns inside the cut. Every vertex is at most n steps from
the origin for n spectators: transfer each required momentum from the tag.
This is why depth N−1 is complete for N labels.

On side S with `V=S³`, the first layer has V−1 single momenta and, for
at least two spectators, `(V−1+f)/2` opposite pairs, `f=7` for even S and
zero otherwise. A self-inverse nonzero momentum has three two-spin
occupations instead of four. The second layer includes re-scattering and
connected triples as well as two independent pairs. The implementation
does not replace the entangled state by a product of pair amplitudes.

## Bound on discarded returns

For a momentum multiset p let `m(p)` count its distinct labelled assignments,
including uniform spectators. On one assignment, sum the norms of transfers
into the next orbit y, then multiply by `sqrt(m(p)/m(y))`. This is the
normalized orbit matrix of the nonnegative labelled majorant: equivariance
makes the incidence counts constant across assignments and preserves the
spin-vector norm on each orbit. Each tag edge costs at most `(1+|Q|)/V`;
each spectator edge costs `|Q|/V` after removing the singlet term on the
symmetric spectator space. Count unordered pairs of labels and all nonzero
kicks, including both signs for equal starting momenta. This majorizes the
norm of each layer transition without assuming constructive interference.

If M is the resulting rectangular map, take the smallest of six upper bounds
`sqrt(max_i (Mᵀ M w)_i / w_i)` with positive w. Each trial bounds the norm
regardless of convergence. Call this upper bound `h_j` for layer j to j+1.
The generator can change depth by at most one because transfers reverse.
Splitting at each cut and integrating the incoming amplitude, the norm at
depth at least k is bounded by `t^k/k!` times `h_0 ... h_(k−1)`; this follows
inductively from unitary propagation within the upper block. The same
inequality holds for the cut evolution.

Join the two branches at the tagged Pauli insertion. Over total contact
angle `2T`, `T=6 beats |theta|`, compare the cut and full propagators by
Duhamel's identity at the first excluded edge d to d+1. The cut branch
reaches d and the full return branch reaches d+1 in reverse. Integrating
the product gives

`min(2, (2T)^(2d+2) (h_0 ... h_d)^2 / (2d+2)!)`.

This is zero when no outside layer exists. Normalized tagged derivatives
preserve the layers, so use the same product-rule multiplier `(12 beats)^r`
as before at derivative order r. Add the polynomial remainder and unsampled
population bound separately. These analytic bounds are in exact arithmetic;
the reference checks measure roundoff separately.

[PairReturn.lean](../../lean/CIRISHolon/PairReturn.lean) verifies the minimum
length of a returning path and the positive-weight quadratic-form bound.
The mapping of this kernel to those hypotheses and the Duhamel integration
are the arguments above, not a formal verification of the executable.

## Decisions and replay

Full depth through six labels agreed with the labelled calculation to
`1.14e-13` with norm drift below `1.12e-15`. Dropping the opposite pair
changed a component by `0.03184`; dropping the second transfer changed one
by `0.02096`. The free control and worker replay passed. At N=6, L=4,
the two-transfer approximation uses 3,904 amplitudes instead of 31,008,
and the held-out error drops from `9.18e-4` at depth one to `1.64e-5`.

| L | N | depth | population tail | maximum bound | one beat |
|---:|---:|---:|---:|---:|---|
| 6 | 3 | 2 | 0 | 2.81e-17 | within budget |
| 12 | 24 | 1 | 1.05e-15 | 0.11094 | NOT-READ |
| 18 | 81 | 1 | 9.72e-12 | 0.12121 | NOT-READ |
| 24 | 192 | 1 | 3.58e-11 | 0.12380 | NOT-READ |

These are tagged-spin bounds at density `1/72`; no physical pole or
common-speed conclusion follows. Run `boxes({targets:[{N:192,L:24}],
depth:1,workers:4})` from `engine/kernel/collective_boxes.mjs` for the
gated estimate. `pairReturn` supplies raw diagnostic components and their
bounds for one common-parity job, not a full-density estimate.

## Uniform-count reuse and second-layer size

For fixed nonzero modes, free travel is identical for every split of the
uniform occupation between the two spins. `travel_blocks` replays the two
tag rows at successive 96-byte displacements. The recorded numerical fields
matched the uncompressed replay exactly. Largest one-transfer WASM allocation
fell from 74.75 to 32.6875 MiB per job. The three large targets together
took 3.444 s with four workers versus 4.642 s before reuse, one run each.

`pairSizes(20,12,2)` enumerates the momentum boundary before allocating
spin tables. The second layer alone has 60,971 momentum multisets, 14,853,992
amplitudes and 260,045,312 travel edges per map. Reuse reduces the latter
to 15,569,856 stored entries. Even then six maps at 40 bytes per entry
exceed the 1 GiB arena. This is a sizing calculation, not a twenty-label
depth-two measurement. The next reduction is to apply the individual
spin rotations in sequence and stream the momentum blocks, rather than
store the expanded spin products. A bound across the next omitted layer
must also fit the graph budget.
