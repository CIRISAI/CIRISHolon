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
node conformance/unify/rca_gauge_cone1/run.mjs --bench
```

`kernel_contact_simd.wasm`: 13,807 bytes, 160 fixed pages, no imports.
SHA-256 `a426bb25c184e72cb7ef8ba1d5461177dbea5c932bc476deb026c683f5ebb3f1`.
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
* In relative mode `pair_ports(0)` evolves the interacting beat and records
  the change at each of the six encounters. `pair_ports_ptr()` locates 48
  interleaved doubles in pulse order, then spin order. `pair_ports(1)`
  replaces the collisions by adding those records during free travel.
  Start from a zero field for the injection map alone.

## The 24-component shortcut

At fixed total momentum write `U = F + J B`. Here `F` is the free beat,
`B` records the live changes, and `J` transports six injected changes to
the end. This is the low-rank idea from EFFECTIVE-CONE-2. Recording left
the ordinary output bit-identical on the four tested inputs. Reconstruction
error was at most `4.33e-17`; losing the sixth pulse raised it to at least
`7.14e-4`.

For `R = (zI-F)⁻¹`, solve `(I-BRJ)b = BR source` and return
`R source + RJb`. [resolvent.mjs](rca_gauge_cone1/resolvent.mjs) obtains
the free Fourier blocks from four kernel impulses. It factors the 24 by 24
system once per box, momentum, contact and z. At `z=1.2+0.3i`, eight known
solutions recovered from ordinary WASM right-hand sides on `L=6,12,18,24`
had worst error `3.38e-16`. Only the interacting solve is size 24; free
propagation and reconstruction still depend on volume. The benchmark below
times beats, not factorizations.

[`ContactEndToEnd.lean`](../../lean/CIRISHolon/ContactEndToEnd.lean) proves
the replay identity, forced solve and nonzero pole correspondence away
from free poles. It also proves the shifted phase identity of the original
field. `cone_iff_cross` reduces the existing `EffectiveCone` predicate to
`Z_x(s) Z_E = Z_B Z_t(s)` for each species given positive time and gauge
coefficients, the axis normalization, symmetry, cyclicity and reflection.
`contact_end_to_end` uses that result in `rca_end_to_end`. Physical pole
identification, those symmetries, the scalar equality and the physical
return algebra are obligations, not consequences of the numerical replay.

## Cost and scope

Translation reduction uses `4 L³` complex amplitudes instead of `4 L⁶`.
With unit links at `L=6` the median per beat was `0.16943 ms` reduced vs
`46.55836 ms` full (nine batches of forward/inverse pairs after warmup).
Reduced `L=24` took `10.56745 ms`. Local sources break translation symmetry;
use the full sector for them.

The [shared-memory tier](RCA_N_WALKER_RESULTS.md) extends the local generator
to equal-charge labelled walkers. The `pair_*` API is a two-particle restriction, independent of the old six-component
field. Density is `2/L³`. The links are external probes. Neither a dynamical
gauge field nor a many-body state follows from this restriction alone. The
next comparison needs the same local collision extended to the physical
occupied states and a self-consistent transverse response. See the
[five bridges](RCA_KERNEL_BRIDGES.md).
