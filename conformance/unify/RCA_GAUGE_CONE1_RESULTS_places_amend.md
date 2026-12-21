# RCA-GAUGE-CONE-1 and its node check, rerun at Lean's places

**Made under:** `engine/kernel/SPEC_READER_AMEND1.md` (commit `baa0639e`), item 2.2: `$fd_hit(h)` reads bit `h + 1`, so the family pulses where Lean's strata are. Kernel `engine/kernel/kernel_relational_simd.wasm`, sha256 `c6195249a74e9d5a015b1837699f9e89bf76a647cb8d125647cbe3707d022aa4` (10,873 B), built from the amended fragments; the old schedule's kernel is `9bbe340a...6cdd` (10,870 B). Written 2026-12-21, Node v22.23.5, nice 19.

**Standing.** This is group 1's rerun (amendment item 3.2), a record beside `RCA_GAUGE_CONE1_RESULTS.md` and `RCA_GAUGE_CONE1_NODE_CHECK.md`. RCA-GAUGE-CONE-1's amendment 3 is not yet committed, so this rerun decides no verdict. The old schedule's records stand as that schedule's record and are not edited.

**The finding.** At Lean's places the kernel equals the referee algebra to `1.407e-14` (G-GC0, was `1.414e-14`), and G-GC3 holds to `5.601e-10` (was `3.121e-9`). The plant P-GC0 is not convicted: the PAIR_A referee differs from the kernel by `8.085e-3` at its closest case, under the bar `> 1e-2` (it was `1.997e-2`). The gates read RED, so NOT-READ fires and no staked read is taken (`RCA_GAUGE_CONE1_STAKE.md` line 45). On the `48^3` census the gaps at 0 and pi no longer close: least `|omega|` `2.182e-2`, least `pi - |omega|` `1.092e-2`, against `1.409e-18` and `0` on the old places. The zero at `k_y = pi/288` stays exact.

## Programs

| program | why it is a copy | sha256 |
|---|---|---|
| `rca_gauge_cone1/legacy_places_amend.mjs` | `legacy.mjs` puts the encounter after hop `h` on bit `h` (lines 141, 309); the copy reads bit `h + 1`: PAIR_B after the shift of 0-based hops 1, 2, 6, 7, 11, 12, PAIR_A after hops 0, 3, 5, 8, 10, 13 | `fe81be72` |
| `rca_gauge_cone1/run_places_amend.mjs` | imports the copy | `362c7053` |
| `rca_gauge_cone1/nodes_places_amend.mjs` | `nodes.mjs` pins `9bbe340a` (lines 7-8) and asserts identities at the old schedule's nodes; the copy pins `c6195249`, asserts the two placement-free checks, records the rest | `b700552c` |

Commands, from the repository root, one at a time:
- `nice -n 19 node conformance/unify/rca_gauge_cone1/run_places_amend.mjs all > conformance/unify/rca_gauge_cone1/run_places_amend.out` (21:21:29Z, load average 4.57, 1.8 s)
- `nice -n 19 node conformance/unify/rca_gauge_cone1/run_places_amend.mjs census > conformance/unify/rca_gauge_cone1/census_places_amend.out` (21:21:36Z, load average 5.00, 15.6 s)
- `nice -n 19 node conformance/unify/rca_gauge_cone1/nodes_places_amend.mjs > conformance/unify/rca_gauge_cone1/nodes_places_amend.out` (21:22:24Z, load average 5.69, 0.6 s)

The banked programs, run as they are on the amended kernel (outputs kept outside the repository):
- `run.mjs gates`: G-GC0 worst `1.228e-1` RED (its referee holds the old places), P-GC0 least `3.121e-3` NOT CONVICTED; G-GC3 and P-GC3 print the old numbers, because they read no kernel.
- `nodes.mjs`: stops at its pin, line 7: the kernel reads `c6195249...`, the pin `9bbe340a...`.

## 1. Gates and plants (`run_places_amend.out`)

Regime: `theta = pi/24`, `q = -1/3`, mix 0.25, schedule 1; G-GC0 on L 6, 12, 18, 24, four plane waves each, one beat; G-GC3 on `Ly = 12`, `kx = 0.3`, `kz = 0.7`.

| gate | bar | old places | Lean's places |
|---|---|---|---|
| G-GC0, kernel against `U(k)` (PAIR_B), worst | `< 1e-13` | `1.414e-14` GREEN | `1.407e-14` GREEN |
| P-GC0, PAIR_A referee, least | `> 1e-2` | `1.997e-2` CONVICTED (L 24, n (1,2,23)) | `8.085e-3` NOT CONVICTED (L 24, n (1,0,0)) |
| G-GC3, whole `E_2` against perturbative | `< 1e-6` | `5.2024210802` vs `5.2024210771`, `3.121e-9` GREEN | `5.2111800502` vs `5.2111800496`, `5.601e-10` GREEN |
| P-GC3, wrong-sign hop | `> 1e-3` | `3.629` CONVICTED | `3.717` CONVICTED |
| all | | GREEN | RED: NOT-READ, no volume table |

The PAIR_A plant's other 15 cases lie at `1.258e-2` to `1.462e-1`. The volume table (G-GC1a, G-GC1, G-GC1b, G-GC2 `Z_B`, the band table) is not taken: a red gate means no staked read. The bar `1e-2` is the stake's; what P-GC0 needs on Lean's places is amendment 3's to state.

## 2. The census (`census_places_amend.out`)

Regime: the referee algebra, schedule 1 (PAIR_B), `theta = pi/24`, `q = -1/3`, mix 0.25; the six quasi-energies `omega`, sorted.

| `k` | old places | Lean's places |
|---|---|---|
| 0 | -0.398093 -0.398093 -0.065450 0.065450 0.398093 0.398093 | the same |
| 0.01 x | -0.427146 -0.376376 -0.088786 ... | -0.427151 -0.376382 -0.088787 ... |
| 0.01 y | -0.344796 -0.344796 -0.005450 ... | -0.344798 -0.344798 -0.005450 ... |
| 0.01 z | -0.403661 -0.401448 -0.088786 ... | -0.403667 -0.401455 -0.088787 ... |
| 0.05 x | -0.591538 -0.382035 -0.307027 ... | -0.591631 -0.382177 -0.307033 ... |
| 0.05 y | -0.234550 -0.180042 -0.180042 ... | -0.234550 -0.180108 -0.180108 ... |
| 0.05 z | -0.502260 -0.493315 -0.307027 ... | -0.502393 -0.493451 -0.307033 ... |
| `k_y = pi/288` | -0.340065 -0.340065 0.000000 0.000000 ... | -0.340067 -0.340067 0.000000 0.000000 ... |
| `48^3`: sea sizes | 3: 110,590; 4: 2 | 3: 110,592 |
| least `\|omega\|` | `1.409e-18` at n (12,12,0) | `2.182e-2` at n (24,36,12) |
| least `pi - \|omega\|` | `0` at n (12,0,0) | `1.092e-2` at n (0,0,28) |

Equal on the two schedules: the whole `k = 0` row, the zero pair at `k_y = pi/288`, and on the y rows the bands `0.005450` and `0.234550`. The y rows' other bands move: `0.344796` to `0.344798` at `k_y = 0.01`, `0.180042` to `0.180108` at `0.05`, and `0.340065` to `0.340067` at `pi/288`. At mix 0.25 the copy-mixing layer turns copy `c`'s up against copy `c + 1`'s down, which does not commute with the y hop on a state whose copies differ; only the equal-copy branch is free of the order of the hops. The brief listed the y rows as placement-free; on this run two of each y row's three band pairs are not.

## 3. The node check (`nodes_places_amend.out`)

Regime: kernel `c6195249`, `fd_init(L, 1, pi/24, -1/3, mix)`, one beat, the equal-copy plane wave on one spin; L 6, 12, 18, 24, both spins. Entry: `max |U psi - sign psi|`.

| point | sign | mix | old places (`nodes.out`) | Lean's places |
|---|---|---|---|---|
| `(0, pi/288, 0)` | +1 | 0.25 | `4.044e-16` worst | `3.331e-16` worst, asserted |
| `(pi/2, pi/2, 0)` | +1 | 0.25 | `9.512e-15` worst | `1.259e-2` on every L and spin |
| `(pi/2, 0, 0)` | -1 | 0.25 | `2.511e-15` worst | `1.259e-2` on every L and spin |
| census least `\|omega\|`, n (24,36,12)/48 | +1 | 0.25 | | `1.259e-2` |
| census least `pi - \|omega\|`, n (0,0,28)/48 | -1 | 0.25 | | `6.295e-3` |
| plant, `(0, pi/288, 0)` | +1 | 0 | `0.11263544993230` least | `0.11263544993230` least, asserted |

At the old nodes and the census points the equal-copy state is not an eigenvector of the beat: with `lambda = <psi|U psi>`, `max |U psi - lambda psi|` is `1.26e-2` at both old nodes and at n (24,36,12), and `6.30e-3` at n (0,0,28), where `-arg lambda = ±3.141077495`. The census's least gaps belong to other states. The old schedule's identities at `(pi/2, pi/2, 0)` and `(pi/2, 0, 0)` fail on Lean's places by `1.259e-2`, the number amendment item 3.2 names as already seen. The identity at `(0, pi/288, 0)` and its plant hold.

Old schedule's records, unchanged: `RCA_GAUGE_CONE1_RESULTS.md` (NOT-READ), `RCA_GAUGE_CONE1_NODE_CHECK.md` (IDENTITIES-VERIFIED), `run_2026-12-15.out`, `census_2026-12-15.out`, `nodes.out`.
