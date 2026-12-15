# RCA-GAUGE-CONE-1: Results

**Date:** 2026-12-15. **Stake:** `RCA_GAUGE_CONE1_STAKE.md` (frozen `f349de5c`). **Amendment 1:** `RCA_GAUGE_CONE1_AMENDMENT1.md` (`bd1a8673`, committed before the instrument; its ruling is the research lead's).
**Historical replay:** `rca_gauge_cone1/run.mjs all` or `run.mjs census` runs `legacy.mjs` and `engine/kernel/kernel_relational_simd.wasm` (sha256 `9bbe340a...d6cdd`). Outputs: `rca_gauge_cone1/run_2026-12-15.out`, `rca_gauge_cone1/census_2026-12-15.out`. With no arguments the host now checks the [contact kernel](RCA_CONTACT_TIER_RESULTS.md).

**`NOT-READ` under both the frozen stake and Amendment 1.** The test cannot compare light and matter on this field. The static response fails at `L = 6` and `18`. At `L = 12` and `24` the grid hits an exact zero, where rounding determines the sign count. The table below contains diagnostics only. Neither speed nor the gauge coupling was extracted.

**Why:** when all three copies agree, the encounter rotates spin about y. The rotation shifts the zero to `k_y = pi/288`. Near the origin the positive energy in this sector is `abs(pi/48 - 6 k_y)`, so the origin is not a massive rest point.

## 1. Gates and plants

| gate | number | bar | result |
|---|---|---|---|
| G-GC0, kernel against `U(k)`, 16 plane waves, `L = 6, 12, 18, 24`, with and without twist | worst `1.414e-14` | `< 1e-13` | GREEN |
| P-GC0, referee on `PAIR_A` | least `1.997e-2` | `> 1e-2` | CONVICTED |
| G-GC3 (A5), perturbative `E_2` against the whole `72 x 72` operator | `5.2024210771` against `5.2024210802`, diff `3.1e-9` | `< 1e-6` | GREEN |
| P-GC3, wrong sign on one `x` hop | diff `3.629` | `> 1e-3` | CONVICTED |
| G-GC1a, `K_xx(0, 0)` on the grid, `L = 6` | `-136.23` | `< 1e-11` | RED |
| G-GC1, axes alike, `L = 6` | `K(0,0)` on `x, y, z`: `-136.23, -19.46, -170.24` | `< 1e-10` | RED |
| G-GC1b (A4), Ward identity per `k`, `L = 6` | worst `0.561` | `< 1e-7` | RED on the grid; at three generic `k` the two sides agree to `2e-9` relative |
| P-GC1 | not taken, its gate is red | | |
| G-GC2, `Z_B > 0` and steps stable | `L = 18`: `Z_B` on `x, y, z` at `q = 0.001`: `5234, -6542, 14567`; at `q = 0.002`: `5281, -5982, 13848` (`y` moves `8.6 %`) | `> 0`, `< 1e-2` | RED |
| occupation at the cut | `L = 12, 24`: two exact zero modes at `(pi/2, pi/2, 0)` | | undefined by sign |

The first instrument run had G-GC3 red (`2.19`): the field's `sigma_x` was entered after the encounter on the two `x` hops that carry one (hops 7 and 13). It was moved beside the hop's own travel, G-GC3 went green at `3.1e-9`, and only then was the table run.

## 2. What the operator is

Bands of `U(k)` (`omega` per beat):

| `k` | six quasienergies |
|---|---|
| `0` | `-0.398093 -0.398093 -0.065450 0.065450 0.398093 0.398093` |
| `0.01 x` | `-0.427146 -0.376376 -0.088786 0.088786 0.376376 0.427146` |
| `0.01 y` | `-0.344796 -0.344796 -0.005450 0.005450 0.344796 0.344796` |
| `0.01 z` | `-0.403661 -0.401448 -0.088786 0.088786 0.401448 0.403661` |
| `(pi/288) y` | `-0.340065 -0.340065 0.000000 0.000000 0.340065 0.340065` |

- `omega_e(0) = pi/48 = 0.0654498`. Along `y` it falls linearly, `0.065450 - 6 (0.01) = 0.005450`, and reaches zero at `k_y = pi/288`. `omega^2 = m^2 + c^2 k^2` does not describe this band.
- `x` and `z` are alike (`0.088786` both at `0.01`); `y` is not. The encounter's two layers are both real rotations, so `sigma_y` is singled out and the beat's turn of the three directions is not a symmetry of this operator.
- The `48^3` sign census reported three negative values at 110,590 points and four at two. The least absolute energy was `1.4e-18`. The [exact replay](RCA_GAUGE_CONE1_OBSTRUCTION.md) verifies both zero and pi crossings without relying on signs at machine precision.

## 3. The run this opens

The dilute tests used a two-walker contact. The field uses a fixed one-body rotation. Changing its axes within the quarter-turn budget cannot open a gap everywhere. See [the kernel upgrade and five bridges](RCA_KERNEL_BRIDGES.md) for the joint test.
