# SPEC_CELL_ON, amendment 1: the fork for chains of 192 sites

2026-12-12. Committed alone, before the fork, its pins or any sum at 192 sites. Campaign 38,
`conformance/unify/CELL_BEAT2_AMEND1.md`, section 4. `SPEC_CELL_ON.md` and `SPEC_CELL.md` stand in every sentence
this file does not replace, and the frozen tier `kernel_cell_on.wasm` is not changed.

## What has been seen

- The frozen tier holds chains to 96 sites and segments to 192: 90 pages, `NT` at `0x20000` with 24 bytes a point,
  `TAB` at `0x10000` with 16, `D` at `0x50000` and `E` at `0x52000` with 8 bytes for each of `4 L` values, `A` at
  `0x100000` with `(4 L)^2` values of 8 bytes.
- CELL-BEAT-2's gate G6 is red on both arms at the frozen sizes, and its amendment 1 takes chains of 192 sites,
  with segments of 384. At 384 sites `M = 8192` points, `4 L = 1536`: `TAB` needs `0x20000` bytes, `NT` `0x30000`,
  `D` and `E` `0x3000` each, `A` `0x1200000`. None fits the frozen layout.
- No sum at 192 sites has been taken.

## 1. The fork

The fork is `engine/kernel/kernel_cell_on192.wasm`, built from the one directory `engine/kernel/src_cell_on192/`:
the frozen `src_cell_on/00_cell.wat` and `src_cell_on/01_on.wat` with these changes and no other.

| what | frozen | fork |
|---|---|---|
| memory, pages | 90 | 306 |
| `NT` | `0x20000` | `0x30000` |
| `T` | `0x40000` | `0x60000` |
| `D` | `0x50000` | `0x70000` |
| `E` | `0x52000` | `0x74000` |
| `S_seg`'s `L`, the bound past which the kernel executes `unreachable` (`SPEC_CELL.md` sections 5 and 8) | 192 | 384 |
| `on_share`'s `L`, the same bound (`SPEC_CELL_ON.md` section 6, 2 places in `01_on.wat`) | 96 | 192 |

`PROG`, `NH`, `PAR`, `FV`, `TAB` at `0x10000` and `A` at `0x100000` stay. `A` ends at `0x1300000`, page 304. Every
operation, its order and every constant are the frozen tier's, so every export returns the frozen tier's bits
wherever the frozen tier returns.

## 2. The twin

`cell::seg` and `cell_on::share` take their bound from one value the caller sets, `(192, 96)` for the frozen
tiers by default and `(384, 192)` for the fork. Nothing else in the twin changes.

## 3. Certification (CELL-BEAT-2 amendment 1's "G1 again")

- The frozen fragment's 1,416 pins (`pins_cell_on.json`) and tier CELL's 4,628 (`pins_cell.json`) pass on the fork
  bit for bit, with the host writing `NT` at the fork's address.
- New pins, `pins_cell_on192.json` with its digest, written by `pin_cell_on --fork192` (seed 3): 256 or more, both
  arms' parameters, `on_scut` and `on_rows` with `lcap` at 192 at transverse points beside a node's projection (the
  length is the cap and the segments reach 384) and at drawn points with `lcap` in 48, 96, 144, 192, and `on_share`
  on drawn tables at `L` from 97 to 192. The fork matches every one bit for bit.
- 0 imports.
- *Plant P1 again:* one multiply dropped in the eigenvalue routine of the fork. The gate must fail on the new
  pins.

A red gate means no sum is taken on the fork.
