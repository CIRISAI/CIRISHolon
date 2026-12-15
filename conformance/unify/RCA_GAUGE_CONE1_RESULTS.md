# RCA-GAUGE-CONE-1: Results

**Date:** 2026-12-15. **Stake:** `RCA_GAUGE_CONE1_STAKE.md` (frozen `f349de5c`). **Amendment 1:** `RCA_GAUGE_CONE1_AMENDMENT1.md` (`bd1a8673`, committed before the instrument; its ruling is the research lead's).
**Instrument:** `rca_gauge_cone1/run.mjs` (Node host; the referee's `6 x 6` algebra in double precision) and the kernel `engine/kernel/kernel_relational_simd.wasm` (sha256 `9bbe340a...d6cdd`). Outputs: `rca_gauge_cone1/run_2026-12-15.out`, `rca_gauge_cone1/census_2026-12-15.out`.

**Branch fired: `NOT-READ`, under the stake as frozen and under Amendment 1 alike.** G-GC1 and G-GC2 are red at `L = 6` and `L = 18`, and at `L = 12` and `L = 24` the staked sea does not exist: a grid point holds four states below zero. No `c_gamma`, `c_e` or `alpha_R^-1` is read. Row 1 and Row 8 stay where they were.

**Why, in one line:** on the kernel's field operator the encounter is a real rotation of spin, `exp(-i alpha sigma_y)`, which commutes with every `y` hop. It moves the walk's zero along `k_y`; it does not give a mass. The lowest band on the `y` axis is `omega = |pi/48 - 6 k_y|`, exactly zero at `k_y = pi/288`.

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
| sea of three states at every grid point | `L = 12`, `L = 24`: four states below zero at `k = (pi/2, pi/2, 0)` | | RED |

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
- Census on `48^3`: the sea has three states at 110,590 points and four at 2; the least `|omega|` is `1.4e-18` at `(pi/2, pi/2, 0)` and the least `pi - |omega|` is `0` at `(pi/2, 0, 0)`. The gaps at `0` and at `pi` both close. The half-filled sea of the stake is a sea with nodes, and its stiffnesses grow with the grid's distance to a node (`Z_E` on `x`: `22068` at `L = 6`, `822` at `L = 18`).

## 3. The run this opens

The cone measured by EFFECTIVE-CONE-1 and 2 is on the two-walker contact `G_loc = P_singlet + Q_w (A_n (x) A_n)`, which is alike on the three directions. The one-body field encounter of kernel `0fd14532` is a different object and carries none of that. The gauge-cone read needs a field encounter that the beat's turn of the directions leaves alone and that opens the gaps at `0` and `pi` everywhere: the stake names it, the census of section 2 is its first gate (three states below zero on `48^3`, both gaps open), and this host runs it unchanged.
