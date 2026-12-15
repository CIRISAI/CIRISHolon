# Shared-state N-walker kernel

The worker tier advances one entangled state, not independent samples. It
uses periodic, labelled spin-half walkers of the same word charge and the
PAIR_B pulse schedule. The extension assumes the simultaneous sum of
coincident pair generators. It does not select a statistics sector or
introduce charge-changing reactions or dynamical gauge links.

## Results

One, two and four workers produced **byte-identical** forward states at
`(N,L)=(2,3),(3,3),(4,2),(5,2)` in the full box and `(3,6),(6,4)` in the
even sector. The six-walker test used 16,777,216 complex amplitudes. Worst
norm-squared drift was `6.67e-16`; maximum reversal error `4.23e-17`.
The two-walker restriction agreed with `pair_beat` to `2.20e-17` and the
triple collision with the Cartesian exponential to `3.35e-16`. Omitting
contact gave `0.14545`. Lifting the three-walker even sector to the full
`L=4` tensor gave zero component error after a beat.

| N, L and sector | One worker | Two workers | Four workers | Speedup |
|---|---:|---:|---:|---:|
| 3, 3 full | 41.20 ms | 21.73 ms | 12.05 ms | 3.42× |
| 5, 2 full | 538.33 ms | 287.70 ms | 150.91 ms | 3.57× |
| 3, 6 even | 41.84 ms | 21.90 ms | 12.32 ms | 3.39× |

Wall time per beat including barriers, median of five forward/inverse
pairs after warmup, excluding pool and table setup. [Raw run](rca_gauge_cone1/walkers.out),
Node 20.20.2, wasm-tools 1.263.0. `kernel_walkers_simd.wasm` is 14,604
bytes, SHA-256 `3e2e048b546dbaa383dcbdbc1154a1fc37af9af275ac28c4838305f2e61bde24`.

## Replay and use

```sh
engine/kernel/build_relational_simd.sh --walkers
node conformance/unify/rca_gauge_cone1/walkers.mjs --bench
```

The figures and digest above are for the original `c54f3b28` replay.
The [cluster extension](RCA_CLUSTER_RESULTS.md) gives the current digest and
adds translation reduction and response fields. The WASM imports one shared memory and no host functions. The Node host
checks the digest before instantiating the module in persistent workers.
Use it from an ES module in the repository root:

```js
import {walkers} from './engine/kernel/walkers.mjs';
const walk = await walkers({N:3, L:6, evenSector:true, workers:4});
try {
  walk.state[2] = 1; // all at the origin, spin bits 001
  await walk.beat();
  const after = walk.state.slice();
  await walk.beat(true); // adjoint
} finally { await walk.close(); }
```

`state` is an interleaved real/imaginary Float64 view. Reacquire it after
each beat; do not use a retained view during an operation. For side S the
complex index is `2^N * sum_j site_j (S³)^j + spin`, `site=x+S(y+Sz)`,
walker zero in the high spin bit. `collide()` applies a single local pulse.
`theta` defaults to `pi/24`, `q` to `-1/3`. Workers default to one; the
host accepts one through four. `layout(N,L,evenSector)` checks the default
1 GiB shared-memory budget before allocation. Worker overhead and host copies
are additional. The tier accepts 1–6 walkers subject to that ceiling.

## Exact reductions

* The full state has `(2 L³)^N` amplitudes. For even L and initial support
  entirely on even coordinates, set `evenSector:true`. A hop of odd weight
  toggles the parity of every walker's coordinate on that axis, independent
  of spin. The sum of weights per axis is six, so every beat ends on even
  coordinates. With `S=L/2` the two buffers shrink by `8^N`; the state is
  still exponential in N. Other initial states need the full box.
* Within each site the sum of pair generators has eigenvalue
  `(N-J)(N+J+2)/8 + Q(M²-N)/2`, using the **local** occupation N and
  doubled total spin J and projection M along `(1,1,1)/sqrt(3)`.
  `local_contact` phases a batch of coupled-spin amplitudes. The host
  converts those phases into small Cartesian matrices once, retaining every
  coupling path. The worker kernel applies sparse rows only to occupied
  groups. Distinct groups have disjoint walkers. The adjoint reverses
  travel and uses conjugate transposes.
* Every shift reads a shared immutable source and writes disjoint ranges
  of a second buffer. Collision stages own whole position tuples and use
  private scratch. An atomic generation barrier separates stages. No sum
  depends on worker count.

## Scope of the derivation

[`ContactDensity.lean`](../../lean/CIRISHolon/ContactDensity.lean) derives
the collective square and same-charge generator identity. `triple_invisible`
exhibits a possible extra term that vanishes on occupancies 0, 1, 2 and
is one at 3. Pair tests alone cannot establish uniqueness of the extension.
`conserved_iff` shows that a diagonal charge commutes with the evolution
exactly when every nonzero transition preserves that charge. A fixed-word
run therefore cannot measure baryon-number violation. The local check
compares all Cartesian columns through occupancy five with the independent
Taylor exponential in [contact.out](rca_gauge_cone1/contact.out); maximum
component error `4.52e-16`, omitted overlapping pair `0.09419`.
