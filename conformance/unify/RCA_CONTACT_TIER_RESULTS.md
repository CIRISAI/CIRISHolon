# Contact tier: two walkers interact only when they meet

The new WASM tier reproduces the two-spin contact of EFFECTIVE-CONE-1
Amendment 2. On a product state at `L=4`, the largest absolute determinant
of the two-spin amplitude at a fixed pair of sites rose from zero to
`0.0218073`. A product of independent walkers has rank at most one there.
Moving the second walker one site away put the pair in a parity sector
that cannot meet; the interacting and free outputs agreed exactly.

## Reproduce

```sh
engine/kernel/build_relational_simd.sh --contact
node conformance/unify/rca_gauge_cone1/contact.mjs --bench
```

`kernel_contact_simd.wasm`: 13,139 bytes, 160 fixed pages, no imports.
SHA-256 `db2bc67a8fa068a046341e31c186b28a1c5ed8458a42b94b6dd58fd5b2ac0bec`.
The default build still produces the original relational digest. Reference
output: [contact.out](rca_gauge_cone1/contact.out), Node 20.20.2, wasm-tools
1.263.0. Engineering checks under [71e852a4](RCA_CONTACT_TIER.md):

| Comparison | Worst absolute error |
|---|---:|
| Full `L=3` vs source scatter and Taylor exponential, free and `Q=0,-1/3,2/3` | `4.14e-17` |
| Independent site phases at the start and end of the beat | `4.74e-17` |
| Full vs lifted relative `L=6` at `K=(4pi/6,0,-4pi/6)` | `1.44e-17` |
| Forward then inverse, all tested sectors | `6.98e-17` |
| Squared norm change, relative `L=6,12,18,24` | `9.77e-15` |

Omitting contact, dropping links and reversing K gave discrepancies
`0.00501`, `0.03932`, `0.00737`. All exceeded the `1e-13` component bar.
These are floating-point comparisons with an independent JS referee, not
bitwise Rust certification or GPU timings.

## Interface

* `pair_init(L, relative, theta, Q)` clears the state and resets links.
  Full mode (`0`) supports sides 2–6, relative mode (`1`) sides 2–24.
  `pair_ptr()` and `pair_count()` give the byte address and number of sites
  or site pairs. Each entry is four complex doubles in `00,01,10,11` order,
  real then imaginary. Site index is `x+L(y+Lz)`; full index `x1+L³*x2`
  uses those flattened site indices. Relative coordinate is `r1-r2`.
* `pair_link(walker, site, axis, angle)` sets the full-sector forward link
  `exp(i angle)` for walker 0 or 1. Axes 0–2 are spatial; 3 is the final
  temporal link. Weight-two travels compose both links. Angles include any
  source charge. `Q` in the contact is independent of the probe angles.
* `pair_momentum(axis, K)` sets a relative-sector total momentum component.
  Each walker carries `K/2`. Use periodic `K/2` for comparison with the
  untwisted full box. Arbitrary K defines a continuous twisted sector.
* `pair_beat(0)` applies one PAIR_B beat; `pair_beat(1)` applies its adjoint
  for the same links. Mutating calls return zero for success. Contact is
  `exp[-i theta (P_singlet + Q A_n tensor A_n)]` at coincidence, with
  `n=(1,1,1)/sqrt(3)`. The implementation factors commuting terms and visits
  only the diagonal for collisions.

## Cost and scope

Translation reduction uses `4 L³` complex amplitudes instead of `4 L⁶`.
With unit links at `L=6` the median per beat was `0.17941 ms` reduced vs
`50.79245 ms` full (nine batches of forward/inverse pairs after warmup).
Reduced `L=24` took `11.64708 ms`. Local sources break translation symmetry;
use the full sector for them.

This is a two-particle restriction, independent of the old six-component
field. Density is `2/L³`. The links are external probes. Neither a dynamical
gauge field nor a many-body state follows from this restriction alone. The
next comparison needs the same local collision extended to the physical
occupied states and a self-consistent transverse response. See the
[five bridges](RCA_KERNEL_BRIDGES.md).
